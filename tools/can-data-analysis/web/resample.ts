// Putting decoded signals on a common time base for export (owner decision D5). Pure code, no DOM.
//
// The default export does none of this: each message keeps its own time stamps (export.ts, layout "own"). This file
// is used only when the user asks for one table on a common time base. The rules, as the owner set them (D5):
//  - Fill methods: "previous" (the default), "nearest" and "linear", per signal or by rule (for example by unit).
//  - previous: the latest sample at or before the row time. Never a later sample.
//  - nearest: the sample closest in time, before or after. A tie (the row exactly halfway between two samples) goes
//    to the EARLIER sample, in line with D5's preference for earlier values.
//  - linear: a straight line between the sample at or before the row time and the first sample after it. Never
//    extrapolated: no value after a signal's last sample (unless a sample is exactly at the row time).
//  - Signals with a value table and one-bit signals allow previous only (D5): a value halfway between two states would
//    be a value the signal cannot take, and nearest would pick a state from a later frame by distance alone.
//    Integer-coded signals allow previous and nearest (nearest gives a value the signal actually took) but not
//    linear: a straight line between two whole numbers gives values the signal cannot take (lead decision on the
//    checker's finding E3). resolveFill enforces this, uses previous instead, and says why in its `note`.
//  - Rows before a signal's first sample are empty for every method (nearest never reaches forward to fill them).
//  - An optional maximum age empties a value when a sample it uses is more than that far from the row time (previous:
//    the held sample's age; nearest: the distance to the chosen sample; linear: the distance to either neighbour).
//    A distance exactly equal to the maximum age is kept.
//  - NA samples (NaN: the frame was there but the signal had no value) are never turned into numbers: when the sample
//    a method would use is NA, the row is NA. previous holds an NA as NA until the next sample; nearest gives NA when
//    the nearest sample is NA (it does not skip past it to a further one); linear gives NA when either neighbour is NA.
//  - Several samples at the same time: the last one (in file order) is the value at that instant, for every method.
//
// Time arithmetic: times are whole nanoseconds held in doubles. Every whole number up to 2^53 (about 104 days in ns)
// is exact in a double (ECMA-262 Number type), and sums, differences and comparisons of such numbers are exact, so no
// time is rounded here. Only the linear value v0 + (v1 - v0) * f, f = (t - t0) / (t1 - t0), is a rounded double. The
// fraction f is formed first, so (v1 - v0) * (t - t0) cannot overflow for finite values whose result is finite; when
// v1 - v0 itself overflows (values beyond about 9e307 of opposite sign), v0 * (1 - f) + v1 * f is used.

import type { Series } from "./series.ts";

export type FillMethod = "previous" | "nearest" | "linear";

export const FILL_METHODS: readonly FillMethod[] = ["previous", "nearest", "linear"];

/** Plain-words name of each method, for headers and the record of what was done. */
export const FILL_LABEL: Record<FillMethod, string> = {
  previous: "previous value (latest sample at or before the row time)",
  nearest: "nearest value (closest sample; a tie goes to the earlier one)",
  linear: "linear (straight line between the samples either side; never extrapolated)",
};

/** A user's fill choice: the default, or a rule for one signal (key) or for every signal with a unit. */
export interface FillRule {
  /** Series.key this rule is for. Wins over a unit rule. */
  key?: string;
  /** Series.unit this rule is for (exact text). Wins over the default. */
  unit?: string;
  method: FillMethod;
  /** Maximum age in ns, or null for none. */
  maxAgeNs: number | null;
}

/** The method actually used for one column, and why it differs from the one asked for, if it does. */
export interface ResolvedFill {
  method: FillMethod;
  requested: FillMethod;
  maxAgeNs: number | null;
  /** Which rule chose it: "signal", "unit" or "default". */
  from: "signal" | "unit" | "default";
  /** Empty, or the reason the requested method was replaced by previous. */
  note: string;
}

/** Why a signal allows only previous-value fill, or "" when it allows more. */
export function previousOnlyReason(s: Series): string {
  if (s.values && s.values.length > 0) return "it has a value table (states, not a scale)";
  if (s.bits === 1) return "it is a one-bit signal";
  return "";
}

/** Why a signal does not allow linear fill, or "" when it does. */
export function noLinearReason(s: Series): string {
  const why = previousOnlyReason(s);
  if (why) return why;
  if (s.integer) return "it is integer-coded: a straight line between two whole numbers gives values the signal cannot take";
  return "";
}

/** The fill methods a signal allows. */
export function allowedMethods(s: Series): FillMethod[] {
  if (previousOnlyReason(s)) return ["previous"];
  if (noLinearReason(s)) return ["previous", "nearest"];
  return [...FILL_METHODS];
}

/**
 * The fill for one signal: the first rule naming its key, else the first rule naming its unit, else the default.
 * A method the signal does not allow is replaced by previous, with the reason in `note`.
 */
export function resolveFill(s: Series, rules: FillRule[], def: { method: FillMethod; maxAgeNs: number | null }): ResolvedFill {
  let chosen: { method: FillMethod; maxAgeNs: number | null } = def;
  let from: ResolvedFill["from"] = "default";
  const byKey = rules.find((r) => r.key !== undefined && r.key === s.key);
  const byUnit = byKey ? undefined : rules.find((r) => r.key === undefined && r.unit !== undefined && r.unit === s.unit);
  if (byKey) { chosen = byKey; from = "signal"; } else if (byUnit) { chosen = byUnit; from = "unit"; }
  checkMaxAge(chosen.maxAgeNs);
  const only = previousOnlyReason(s);
  if (chosen.method !== "previous" && only) {
    return { method: "previous", requested: chosen.method, maxAgeNs: chosen.maxAgeNs, from,
      note: `${chosen.method} was asked for, but ${s.name} allows previous value only because ${only}; previous value used.` };
  }
  const noLin = noLinearReason(s);
  if (chosen.method === "linear" && noLin) {
    return { method: "previous", requested: "linear", maxAgeNs: chosen.maxAgeNs, from,
      note: `linear was asked for, but ${s.name} allows previous or nearest value only because ${noLin}; previous value used.` };
  }
  return { method: chosen.method, requested: chosen.method, maxAgeNs: chosen.maxAgeNs, from, note: "" };
}

function checkMaxAge(a: number | null): void {
  if (a !== null && !(Number.isFinite(a) && a >= 0)) throw new RangeError("The maximum age must be zero or more.");
}

/**
 * A reader of one signal at row times that never go backwards (each call's time >= the previous call's).
 * Each call costs O(1) on average, so a whole table costs O(rows + samples) per column.
 */
export function makeSampler(s: Series, fill: { method: FillMethod; maxAgeNs: number | null }): (tNs: number) => number {
  const t = s.t, v = s.v, n = t.length;
  const maxAge = fill.maxAgeNs;
  checkMaxAge(maxAge);
  let i = -1; // last index with t[i] <= row time (so the last of several equal times)
  let last = -Infinity;
  const advance = (T: number): void => {
    if (T < last) throw new RangeError("Row times must not go backwards.");
    last = T;
    while (i + 1 < n && t[i + 1] <= T) i++;
  };
  const tooOld = (d: number): boolean => maxAge !== null && d > maxAge;
  // The sample that stands for the instant of sample j: the last of the samples sharing its time.
  const lastAt = (j: number): number => { while (j + 1 < n && t[j + 1] === t[j]) j++; return j; };
  if (fill.method === "previous") {
    return (T) => {
      advance(T);
      if (i < 0 || tooOld(T - t[i])) return NaN;
      return v[i];
    };
  }
  if (fill.method === "nearest") {
    return (T) => {
      advance(T);
      if (i < 0) return NaN; // before the first sample: never filled from a later one
      let k = i;
      if (i + 1 < n && t[i + 1] - T < T - t[i]) k = lastAt(i + 1); // strictly closer later sample; a tie keeps the earlier
      if (tooOld(Math.abs(T - t[k]))) return NaN;
      return v[k];
    };
  }
  return (T) => {
    advance(T);
    if (i < 0) return NaN;
    const t0 = t[i];
    if (t0 === T) return tooOld(0) ? NaN : v[i];
    if (i + 1 >= n) return NaN; // after the last sample: never extrapolated
    const t1 = t[i + 1];
    if (tooOld(T - t0) || tooOld(t1 - T)) return NaN;
    const v0 = v[i], v1 = v[lastAt(i + 1)];
    if (Number.isNaN(v0) || Number.isNaN(v1)) return NaN;
    const f = (T - t0) / (t1 - t0);
    const d = v1 - v0;
    if (Number.isFinite(d) || !Number.isFinite(v0) || !Number.isFinite(v1)) return v0 + d * f;
    return v0 * (1 - f) + v1 * f; // v1 - v0 overflowed: both finite, of opposite sign
  };
}

/** One signal on the given row times (ascending), as an array. NaN = empty / NA. */
export function resample(s: Series, times: ArrayLike<number>, fill: { method: FillMethod; maxAgeNs: number | null }): Float64Array {
  const f = makeSampler(s, fill);
  const out = new Float64Array(times.length);
  for (let r = 0; r < times.length; r++) out[r] = f(times[r]);
  return out;
}

/** A common time base: a row count and the time of each row, produced in ascending order. */
export interface TimeBase {
  /** Plain-words description for the record of what was done. */
  describe: string;
  count: number;
  /** Calls fn with each row time in order. */
  forEach(fn: (tNs: number, row: number) => void): void;
}

/**
 * A fixed step: startNs, startNs + stepNs, ... up to and including endNs. All three must be whole ns, step >= 1.
 * Times are startNs + k * stepNs computed exactly (each is a whole number below 2^53, checked).
 */
export function fixedStepBase(startNs: number, endNs: number, stepNs: number): TimeBase {
  for (const [name, x] of [["start", startNs], ["end", endNs], ["step", stepNs]] as const) {
    if (!Number.isSafeInteger(x)) throw new RangeError(`The ${name} time must be a whole number of nanoseconds within ±2^53.`);
  }
  if (stepNs < 1) throw new RangeError("The time step must be at least 1 ns.");
  const count = endNs < startNs ? 0 : Math.floor((endNs - startNs) / stepNs) + 1;
  // The division above is of whole numbers below 2^53; a quotient within 1 of a whole number could round across it,
  // so the count is corrected with exact integer checks.
  let c = count;
  while (c > 0 && startNs + (c - 1) * stepNs > endNs) c--;
  while (endNs >= startNs && startNs + c * stepNs <= endNs) c++;
  return {
    describe: `fixed step of ${nsText(stepNs)} s from ${nsText(startNs)} s to ${nsText(endNs)} s`,
    count: c,
    forEach(fn) { for (let k = 0; k < c; k++) fn(startNs + k * stepNs, k); },
  };
}

/**
 * Every instant at which any of the signals has a sample (each instant once), optionally limited to [fromNs, toNs].
 * Built by merging the signals' sorted time arrays, so nothing is copied.
 */
export function updateInstantsBase(series: Series[], fromNs = -Infinity, toNs = Infinity): TimeBase {
  const walk = (fn: (tNs: number, row: number) => void): number => {
    const pos = series.map((s) => lowerBound(s.t, fromNs));
    let row = 0;
    for (;;) {
      let m = Infinity;
      for (let k = 0; k < series.length; k++) if (pos[k] < series[k].t.length && series[k].t[pos[k]] < m) m = series[k].t[pos[k]];
      if (m === Infinity || m > toNs) break;
      for (let k = 0; k < series.length; k++) { const tk = series[k].t; while (pos[k] < tk.length && tk[pos[k]] === m) pos[k]++; }
      fn(m, row++);
    }
    return row;
  };
  const count = walk(() => {});
  const range = fromNs === -Infinity && toNs === Infinity ? "" : ` from ${nsText(fromNs)} s to ${nsText(toNs)} s`;
  return { describe: `every instant at which any exported signal has a sample${range}`, count, forEach(fn) { walk(fn); } };
}

/** First index with t[i] >= x. */
export function lowerBound(t: ArrayLike<number>, x: number): number {
  let lo = 0, hi = t.length;
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (t[mid] < x) lo = mid + 1; else hi = mid; }
  return lo;
}

/**
 * A whole number of ns as exact decimal seconds, trailing zeros removed ("1.5", "-0.000001", "12"). A value that is
 * not a whole number is rounded to the nearest ns first (Math.round); every time this tool makes is whole.
 */
export function nsText(ns: number): string {
  if (!Number.isFinite(ns)) return ns > 0 ? "end" : "start";
  let x = Math.round(ns);
  const neg = x < 0;
  if (neg) x = -x;
  const frac = x % 1e9; // exact for whole numbers (IEEE 754 remainder is exact)
  const whole = (x - frac) / 1e9; // exact: x - frac is a whole multiple of 1e9
  let s = String(whole);
  if (frac !== 0) s += "." + String(frac).padStart(9, "0").replace(/0+$/, "");
  return (neg && x !== 0 ? "-" : "") + s;
}
