// Axis arithmetic for the plots: linear scales (data <-> pixels), automatic limits, value ticks in steps of 1, 2 or 5
// times a power of ten, and time ticks as seconds from the start or as the recorded clock time. Pure.

/** A linear map between data values d and pixel positions p. Linear only (site rule: linear scales). */
export interface Scale {
  d0: number; d1: number; p0: number; p1: number;
  toPx(d: number): number;
  toData(p: number): number;
}

/** Linear scale with d0 at pixel p0 and d1 at pixel p1 (for a Y axis, p0 is the bottom edge). */
export function linearScale(d0: number, d1: number, p0: number, p1: number): Scale {
  const k = d1 === d0 ? 0 : (p1 - p0) / (d1 - d0);
  const ik = p1 === p0 ? 0 : (d1 - d0) / (p1 - p0);
  return {
    d0, d1, p0, p1,
    toPx: (d) => p0 + (d - d0) * k,
    toData: (p) => d0 + (p - p0) * ik,
  };
}

/** The smallest step of 1, 2 or 5 times a power of ten that splits span into at most maxTicks intervals. */
export function niceStep(span: number, maxTicks: number): number {
  if (!(span > 0) || !Number.isFinite(span)) return 1;
  const raw = span / Math.max(1, maxTicks);
  const e = Math.floor(Math.log10(raw));
  for (let k = e - 1; k <= e + 1; k++) {
    const p = Math.pow(10, k);
    for (const m of [1, 2, 5]) if (m * p >= raw * (1 - 1e-12)) return m * p;
  }
  return 10 * Math.pow(10, e + 1);
}

/** Number of decimals that shows every multiple of step exactly (step = 1, 2 or 5 × 10^k). */
export function stepDecimals(step: number): number {
  if (!(step > 0)) return 0;
  return Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}

/** Tick values: every multiple of a nice step inside [min, max]. */
export function linearTicks(min: number, max: number, maxTicks: number): { step: number; values: number[] } {
  if (!(max > min)) return { step: 1, values: Number.isFinite(min) ? [min] : [] };
  const step = niceStep(max - min, maxTicks);
  const values: number[] = [];
  const first = Math.ceil(min / step - 1e-9);
  for (let k = first; k * step <= max + step * 1e-9; k++) {
    // k * step (not repeated adding) keeps 0.1-type steps exact enough for labels.
    values.push(roundTo(k * step, step));
    if (values.length > 1000) break;
  }
  return { step, values };
}

function roundTo(x: number, step: number): number {
  const d = stepDecimals(step);
  return (d > 0 && d < 16 ? Number(x.toFixed(d)) : x) + 0; // + 0 turns -0 into 0
}

/** Tick label: enough decimals for the step; powers of ten for very large or very small numbers. */
export function formatTick(v: number, step: number): string {
  if (!Number.isFinite(v)) return "NA";
  const a = Math.abs(v);
  if (a > 0 && a >= 1e7 || (step < 1e-5 && a < 1e-3)) {
    const sig = Math.max(1, Math.min(15, Math.floor(Math.log10(a)) - Math.floor(Math.log10(step)) + 1));
    return v.toExponential(sig - 1).replace("e+", "e");
  }
  return noMinusZero(v.toFixed(Math.min(15, stepDecimals(step))));
}

const noMinusZero = (s: string) => (Number(s) === 0 ? s.replace("-", "") : s);

/**
 * Automatic axis limits around the data: lowest to highest value with 4 % space either side. A flat signal (one
 * value) gets ±1 around 0, or ±5 % of its value. Null when there is no data.
 */
export function autoLimits(min: number, max: number): { min: number; max: number } | null {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
  if (max < min) return null;
  if (max === min) {
    const d = min === 0 ? 1 : Math.abs(min) * 0.05;
    return { min: min - d, max: max + d };
  }
  const pad = (max - min) * 0.04;
  return { min: min - pad, max: max + pad };
}

// ---------------------------------------------------------------- time

/**
 * How the time axis is labelled. "relative": seconds from the timeline's zero. "absolute": the recorded clock time;
 * startMs is the clock time of the timeline's zero as milliseconds since 1970-01-01 read with UTC rules, so the
 * clock reading in the file is shown unchanged (log headers carry no time zone; none is applied). A double holds
 * today's dates in ms only to about 0.25 µs, so a start with finer detail gives whole ms in startMs and the rest, in
 * ns, in startNs.
 */
export type TimeMode = { kind: "relative" } | { kind: "absolute"; startMs: number; startNs?: number };

export interface TimeTick {
  /** Position on the timeline, ns. */
  t: number;
  /** Main label, e.g. "12.5" (seconds) or "14:03:20.250". */
  label: string;
  /** Date (YYYY-MM-DD), on the first tick and wherever the date changes; absolute mode only. */
  date?: string;
}

const NS = 1e9, MIN = 60 * NS, HOUR = 60 * MIN, DAY = 24 * HOUR;
// Clock steps (absolute mode) above one second: steps that land on whole clock readings.
const CLOCK_STEPS = [1, 2, 5, 10, 15, 30].map((s) => s * NS)
  .concat([1, 2, 5, 10, 15, 30].map((m) => m * MIN))
  .concat([1, 2, 3, 6, 12].map((h) => h * HOUR));

/** Tick step in ns: 1-2-5 seconds (or fractions) in relative mode; whole clock steps in absolute mode. */
export function timeStep(spanNs: number, maxTicks: number, mode: TimeMode): number {
  const raw = spanNs / Math.max(1, maxTicks);
  if (mode.kind === "relative" || raw <= NS) return niceStep(spanNs / NS, maxTicks) * NS;
  for (const s of CLOCK_STEPS) if (s >= raw) return s;
  return niceStep(spanNs / DAY, maxTicks) * DAY;
}

/** Time ticks for the view [t0, t1] (ns on the timeline). */
export function timeTicks(t0: number, t1: number, maxTicks: number, mode: TimeMode): { step: number; ticks: TimeTick[] } {
  if (!(t1 > t0)) return { step: NS, ticks: [] };
  const step = timeStep(t1 - t0, maxTicks, mode);
  const ticks: TimeTick[] = [];
  if (mode.kind === "relative") {
    const s = step / NS;
    const first = Math.ceil(t0 / step - 1e-9);
    for (let k = first; k * step <= t1 + step * 1e-9 && ticks.length < 1000; k++) {
      ticks.push({ t: k * step + 0, label: noMinusZero((k * s).toFixed(Math.min(9, stepDecimals(s)))) });
    }
    return { step, ticks };
  }
  // Absolute: count from midnight of the start's day so that big epoch numbers never meet sub-ms steps.
  const dayMs = Math.floor(mode.startMs / 86400000) * 86400000;
  const zero = (mode.startMs - dayMs) * 1e6 + (mode.startNs ?? 0); // ns from that midnight to the timeline's zero
  const first = Math.ceil((t0 + zero) / step - 1e-9);
  let lastDate = "";
  for (let k = first; k * step - zero <= t1 + step * 1e-9 && ticks.length < 1000; k++) {
    const fromMidnight = k * step;
    const t = fromMidnight - zero + 0;
    const date = dateOf(dayMs, fromMidnight);
    const tick: TimeTick = { t, label: clockLabel(fromMidnight, step) };
    if (date !== lastDate) { tick.date = date; lastDate = date; }
    ticks.push(tick);
  }
  return { step, ticks };
}

function dateOf(dayMs: number, fromMidnightNs: number): string {
  const d = new Date(dayMs + Math.floor(fromMidnightNs / DAY) * 86400000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}
const pad2 = (n: number) => String(n).padStart(2, "0");

// "hh:mm:ss" plus as many decimals of the second as the step needs (ns since a midnight).
function clockLabel(fromMidnightNs: number, step: number): string {
  const dec = step >= NS ? 0 : stepDecimals(step / NS);
  const unit = Math.pow(10, 9 - dec);
  let ns = Math.round(fromMidnightNs / unit) * unit;
  ns %= DAY;
  if (ns < 0) ns += DAY;
  const h = Math.floor(ns / HOUR), m = Math.floor((ns % HOUR) / MIN);
  const secNs = ns % MIN;
  const sec = Math.floor(secNs / NS);
  let s = `${pad2(h)}:${pad2(m)}:${pad2(sec)}`;
  if (dec > 0) s += "." + String(Math.round((secNs - sec * NS) / unit)).padStart(dec, "0");
  return s;
}

/** A time for cursors and tables: seconds with ns resolution, or the clock time with date (absolute mode). */
export function formatTime(t: number, mode: TimeMode, decimals = 6): string {
  if (!Number.isFinite(t)) return "NA";
  if (mode.kind === "relative") {
    return `${noMinusZero((t / NS).toFixed(Math.min(9, decimals)))} s`;
  }
  const dayMs = Math.floor(mode.startMs / 86400000) * 86400000;
  const fromMidnight = (mode.startMs - dayMs) * 1e6 + (mode.startNs ?? 0) + t;
  const dayOffset = Math.floor(fromMidnight / DAY);
  return `${dateOf(dayMs, fromMidnight)} ${clockLabel(fromMidnight - dayOffset * DAY, Math.pow(10, 9 - Math.min(9, decimals)))}`;
}

/** Signed time difference for cursor tables, in seconds. */
export function formatDuration(dt: number, decimals = 6): string {
  if (!Number.isFinite(dt)) return "NA";
  return `${(dt / NS).toFixed(Math.min(9, decimals))} s`;
}
