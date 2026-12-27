// A starting view added to a count, how many to check or how long to watch, and two counts over time compared.
// Pure code like calc.ts, which passes these on. The two files import each other, so nothing from calc.ts may be used
// while this file loads, only inside functions.
import { betaCdf, betaInv, betaLower, binomAtMost, firstWhole, gammaInv, logBinom, reaches, sumTail } from "./calc.ts";

const SAME = 1e-12;   // two chances closer than this (as a share) count as equal
const MOST_CHECKS = 1e9;

export interface Range { lo: number; hi: number }
export interface BetaCurve { a: number; b: number }
export interface GammaCurve { shape: number; rate: number }

// ---------------------------------------------------------------- the curves

/** The curve for a rate: the flat start, an expected rate r0 counted as w0 observations, and k seen in n. */
export const startingBeta = (r0: number, w0: number, k = 0, n = 0): BetaCurve => ({ a: 1 + r0 * w0 + k, b: 1 + (1 - r0) * w0 + (n - k) });
/** The curve for a rate over time: the flat start, an expected rate r0 counted as a record of length w0, and k seen in T. */
export const startingGamma = (r0: number, w0: number, k = 0, T = 0): GammaCurve => ({ shape: 1 + r0 * w0 + k, rate: w0 + T });

/** The height of the Beta(a, b) curve at x as a share of its peak, for a and b of at least 1 and not both 1. */
export function betaHeight(x: number, a: number, b: number): number {
  const at = (x: number) => (a === 1 ? 0 : (a - 1) * Math.log(x)) + (b === 1 ? 0 : (b - 1) * Math.log1p(-x));
  return Math.min(1, Math.exp(at(x) - at((a - 1) / (a + b - 2))));
}

/** The average of Beta(a, b), which is also the chance on the next try. */
export const betaMean = (a: number, b: number): number => a / (a + b);
/** The average of Gamma(shape, rate). */
export const gammaMean = (shape: number, rate: number): number => shape / rate;

/**
 * The level% range of Beta(a, b): from 0 when a <= 1 < b, up to 1 when b <= 1 < a, otherwise equal tails.
 * `ends` asks for a one-sided range whatever the curve: "below" from 0 (none were seen), "above" up to 1 (every one was).
 */
export function betaRange(a: number, b: number, level: number, ends?: "below" | "above"): Range {
  if (ends === "below" || (!ends && a <= 1 && b > 1)) return { lo: 0, hi: betaInv(level / 100, a, b) };
  if (ends === "above" || (!ends && b <= 1 && a > 1)) return { lo: betaInv(1 - level / 100, a, b), hi: 1 };
  const tail = (1 - level / 100) / 2;
  return { lo: betaInv(tail, a, b), hi: betaInv(1 - tail, a, b) };
}
/** Chance that a Beta(a, b) rate is above x. */
export const betaAbove = (x: number, a: number, b: number): number => betaLower(1 - x, x, b, a);

/** The level% range of Gamma(shape, rate): from 0 when the shape is 1 or less or `ends` is "below" (none were seen), otherwise equal tails. */
export function gammaRange(shape: number, rate: number, level: number, ends?: "below"): Range {
  if (ends === "below" || shape <= 1) return { lo: 0, hi: gammaInv(level / 100, shape, rate) };
  const tail = (1 - level / 100) / 2;
  return { lo: gammaInv(tail, shape, rate), hi: gammaInv(1 - tail, shape, rate) };
}

// ---------------------------------------------------------------- what comes next

/** Chance of exactly j in the next m tries when the rate is Beta(a, b). */
export function betaBinomPmf(j: number, m: number, a: number, b: number): number {
  if (j < 0 || j > m) return 0;
  if (m === 0) return 1;
  // C(m, j) B(a + j, b + m - j) / B(a, b), with each beta function written as a binomial term at the same rate, so that
  // the powers of the rate cancel and no digits are lost at large counts.
  const all = a + b + m, p = (a + j) / all, q = (b + m - j) / all;
  return (((a * b) / (a + b)) * all) / ((a + j) * (b + m - j)) * Math.exp(logBinom(j, m, p, q) + logBinom(a, a + b, p, q) - logBinom(a + j, all, p, q));
}
/** Chance of at least j in the next m tries when the rate is Beta(a, b). */
export function betaBinomAtLeast(j: number, m: number, a: number, b: number): number {
  if (j <= 0) return 1;
  if (j > m) return 0;
  if (j > (m * a) / (a + b)) return sumTail(betaBinomPmf(j, m, a, b), j, m, (i) => ((m - i) / (i + 1)) * ((a + i) / (b + m - i - 1)));
  return 1 - sumTail(betaBinomPmf(j - 1, m, a, b), j - 1, 0, (i) => (i / (m - i + 1)) * ((b + m - i) / (a + i - 1)));
}

/** A count with a single peak: j is likelier than j - 1 while j < turn. Both counts when `turn` is a whole number. */
function peak(turn: number, max = Infinity): number[] {
  const near = Math.round(turn);
  if (near >= 1 && near <= max && Math.abs(turn - near) <= SAME * near) return [near - 1, near];
  return [Math.min(max, Math.max(0, Math.floor(turn)))];
}
/** Every likeliest number in the next m tries when the rate is Beta(a, b), lowest first. */
export function likeliestBetaBinom(m: number, a: number, b: number): number[] {
  if (a === 1 && b === 1) return Array.from({ length: m + 1 }, (_, j) => j);
  if (a + b > 2) return peak(((m + 1) * (a - 1)) / (a + b - 2), m);
  // With a + b of 2 or less there is no peak inside: the likeliest is at one end, or both.
  const none = betaBinomPmf(0, m, a, b), every = betaBinomPmf(m, m, a, b);
  if (m > 0 && Math.abs(none - every) <= SAME * Math.max(none, every)) return [0, m];
  return [none > every ? 0 : m];
}

/** Chance of exactly j events in a coming stretch t when the rate is Gamma(shape, rate). */
export const gammaPoisPmf = (j: number, shape: number, rate: number, t: number): number =>
  j < 0 ? 0 : (shape / (j + shape)) * Math.exp(logBinom(shape, j + shape, rate / (rate + t), t / (rate + t)));
/** Chance of at least j events in a coming stretch t when the rate is Gamma(shape, rate). */
export const gammaPoisAtLeast = (j: number, shape: number, rate: number, t: number): number =>
  j <= 0 ? 1 : betaLower(t / (rate + t), rate / (rate + t), j, shape);
/** The average number of events in a coming stretch t when the rate is Gamma(shape, rate). */
export const gammaPoisMean = (shape: number, rate: number, t: number): number => (shape * t) / rate;
/** The likely range [lo, hi] for the number of events in a coming stretch t when the rate is Gamma(shape, rate). */
export function gammaPoisRange(shape: number, rate: number, t: number, level: number): [number, number] {
  const tail = (1 - level / 100) / 2;
  const atMost = (j: number) => betaLower(rate / (rate + t), t / (rate + t), shape, j + 1);
  return [firstWhole(0, (j) => reaches(atMost(j), tail, 1e-13)), firstWhole(0, (j) => reaches(atMost(j), 1 - tail, 1e-13))];
}
/** Every likeliest number of events in a coming stretch t when the rate is Gamma(shape, rate), lowest first. */
export const likeliestGammaPois = (shape: number, rate: number, t: number): number[] => (shape <= 1 ? [0] : peak(((shape - 1) * t) / rate));

// ---------------------------------------------------------------- planning ahead

/** firstWhole, giving up (Infinity) above MOST_CHECKS. */
const firstCheck = (from: number, ok: (n: number) => boolean): number => (ok(MOST_CHECKS) ? firstWhole(from, (n) => n >= MOST_CHECKS || ok(n)) : Infinity);

/** After c in n, the chance that the rate is at or below the limit, starting from Beta(a0, b0). */
export const chanceBelow = (limit: number, c: number, n: number, a0: number, b0: number): number => betaCdf(limit, a0 + c, b0 + (n - c));
/** Whether the starting view alone already makes the rate level% likely to be at or below the limit. */
export const alreadyBelow = (limit: number, level: number, a0: number, b0: number): boolean => reaches(betaCdf(limit, a0, b0), level / 100, 1e-13);

/** Fewest tries (at least 1 and at least c) so that, after c in them, the rate is level% likely to be at or below the limit, starting from Beta(a0, b0). */
export const checksNeeded = (limit: number, c: number, level: number, a0: number, b0: number): number =>
  firstCheck(Math.max(1, c), (n) => reaches(chanceBelow(limit, c, n, a0, b0), level / 100, 1e-13));
/** Fewest tries at which c or fewer would have a chance of at most 100% - level if the rate were the limit. */
export const checksNeededClassical = (limit: number, c: number, level: number): number =>
  firstCheck(Math.max(1, c), (n) => reaches(1 - level / 100, binomAtMost(c, n, limit), 1e-13));

/** How long to watch so that, with c events, the rate is level% likely to be at or below the limit, starting from Gamma(shape0, rate0). */
export const watchNeeded = (limit: number, c: number, level: number, shape0: number, rate0: number): number =>
  Math.max(0, gammaInv(level / 100, shape0 + c, 1) / limit - rate0);

// ---------------------------------------------------------------- two counts over time

/**
 * Chance that A's rate is above B's, after kA events in TA and kB in TB. `start` is what the starting point adds to
 * each count: 1 for the flat start, 0 for the second opinion that shows how much the answer leans on the start.
 * With nothing added, a side that saw none has a rate of zero: its chance of being the higher one is 0, the other's
 * is 1, and with none on both sides there is no answer (NaN).
 */
export function rateHigher(kA: number, TA: number, kB: number, TB: number, start = 1): number {
  const a = kA + start, b = kB + start;
  if (a === 0 || b === 0) return a === 0 && b === 0 ? NaN : a === 0 ? 0 : 1;
  return betaLower(TB / (TA + TB), TA / (TA + TB), b, a);
}

/** The level% range of A's rate divided by B's. From 0 when A saw none; no upper end (Infinity) when B saw none. */
export function rateRatio(kA: number, TA: number, kB: number, TB: number, level: number): Range {
  const at = (q: number) => {
    const v = betaInv(q, kA + 1, kB + 1);
    if (v <= 0.5) return ((TB / TA) * v) / (1 - v);
    // Near 1 the distance from 1 is what counts, so it is worked out directly.
    const rest = betaInv(1 - q, kB + 1, kA + 1);
    return ((TB / TA) * (1 - rest)) / rest;
  };
  const tail = (1 - level / 100) / 2;
  return {
    lo: kA === 0 ? 0 : at(kB === 0 ? 1 - level / 100 : tail),
    hi: kB === 0 ? Infinity : at(kA === 0 ? level / 100 : 1 - tail),
  };
}
