// The normal distribution (calcs/unusual.ts) and two events that can overlap (calcs/overlap.ts). Pure sums, no DOM.
// Exported through calc.ts and checked against reference-vectors.json.

const HALF_LOG_2PI = 0.9189385332046727;

// ---------------------------------------------------------------- the normal distribution

/** Height of the standard bell curve at z. */
export const normalDensity = (z: number): number => Math.exp(-0.5 * z * z - HALF_LOG_2PI);

/** The share between the average and z, for 0 <= z < 2: the density times z + z^3/3 + z^5/(3 x 5) + ... */
function fromAverage(z: number): number {
  let sum = z;
  let term = z;
  for (let n = 3; term > 1e-18 * sum; n += 2) {
    term *= (z * z) / n;
    sum += term;
  }
  return normalDensity(z) * sum;
}

/** The upper tail divided by the density, for z >= 2, from the continued fraction 1/(z + 1/(z + 2/(z + 3/(z + ...)))). */
function tailOverDensity(z: number): number {
  let below = z;
  for (let n = 200; n >= 1; n--) below = z + n / below;
  return 1 / below;
}

/** Chance that a standard normal quantity is above z. Worked out as a tail, so it keeps its figures however small it is. */
export function normalUpper(z: number): number {
  if (Number.isNaN(z)) return NaN;
  if (z < 0) return 1 - normalUpper(-z);
  if (z === Infinity) return 0;
  return z < 2 ? 0.5 - fromAverage(z) : normalDensity(z) * tailOverDensity(z);
}

/** Chance that a standard normal quantity is at or below z. */
export const normalCdf = (z: number): number => normalUpper(-z);

/** Chance that a standard normal quantity is at least as far from 0 as z, in either direction. */
export const normalBeyond = (z: number): number => 2 * normalUpper(Math.abs(z));

/** The z that a standard normal quantity has chance p of being at or below; NaN unless 0 < p < 1. */
export function normalInv(p: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  if (p === 0.5) return 0;
  const tail = p < 0.5 ? p : 1 - p;
  // Newton's method on ln(upper tail), in logs so that the smallest numbers a computer holds still work. That curve only
  // ever bends downwards, so from 0 the first step lands at or past the answer and the rest close in from that side.
  let z = 0;
  for (let i = 0; i < 100; i++) {
    const over = z < 2 ? normalUpper(z) / normalDensity(z) : tailOverDensity(z);
    const step = (Math.log(over) - 0.5 * z * z - HALF_LOG_2PI - Math.log(tail)) * over;
    z += step;
    if (Math.abs(step) <= 1e-15 * z) break;
  }
  return p < 0.5 ? -z : z;
}

/** The share between two standard scores, zLo <= zHi, worked out from the side where small answers keep their figures. */
export function normalBetween(zLo: number, zHi: number): number {
  if (zLo === zHi) return 0;
  if (zLo > 0) return normalUpper(zLo) - normalUpper(zHi);
  if (zHi < 0) return normalUpper(-zHi) - normalUpper(-zLo);
  // 1 - (above zHi) - (below zLo), with the 1 split at the average.
  const side = (z: number) => (z < 2 ? fromAverage(z) : 0.5 - normalUpper(z));
  return side(zHi) + side(-zLo);
}

/** How many decimal places a number is written with. */
function places(x: number): number {
  const [digits, power = "0"] = String(x).split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(power));
}
/** a + k b for a whole number k, without the stray last digits a computer leaves (10.02 - 0.04 is 9.98, not 9.979999999999999). */
export function plusSteps(a: number, b: number, k: number): number {
  const sum = a + k * b;
  const dp = Math.max(places(a), places(b));
  return dp > 100 ? sum : Number(sum.toFixed(dp));
}
/** How many standard deviations x is above the average (below, when negative). */
export const standardScore = (x: number, mean: number, sd: number): number => plusSteps(x, mean, -1) / sd;
/** The value a number of standard deviations above the average. */
export const atScore = (mean: number, sd: number, z: number): number => mean + sd * z;

// ---------------------------------------------------------------- two events that can overlap

export interface Overlap {
  either: number; neither: number; onlyA: number; onlyB: number;
  aGivenB: number; bGivenA: number; aGivenNotB: number; bGivenNotA: number;
  ifIndependent: number; lift: number;
}

/**
 * Everything that follows from the chance of A, of B and of both. NaN where the condition never happens. A part that is
 * 0 apart from the computer's rounding comes out as exactly 0.
 */
export function overlap(pA: number, pB: number, pBoth: number): Overlap {
  const notA = 1 - pA;
  const notB = 1 - pB;
  const ifIndependent = pA * pB;
  // Each part is what it would be if the two were independent, plus or minus this. When they are, it is exactly 0, so
  // products of tiny chances keep their figures.
  const extra = pBoth - ifIndependent;
  const part = (product: number, change: number, scale: number) => {
    const x = product + change;
    return change !== 0 && x < 5e-16 * scale && x > -1e-9 ? 0 : x;
  };
  const onlyA = part(pA * notB, -extra, pA);
  const onlyB = part(pB * notA, -extra, pB);
  const neither = part(notA * notB, extra, 1);
  /** top out of top + rest, where the two together are `all`. */
  const given = (top: number, rest: number, all: number) => (all === 0 ? NaN : rest === 0 ? 1 : Math.min(1, top / all));
  return {
    either: neither === 0 ? 1 : pA + pB - pBoth,
    neither, onlyA, onlyB,
    aGivenB: given(pBoth, onlyB, pB),
    bGivenA: given(pBoth, onlyA, pA),
    aGivenNotB: given(onlyA, neither, notB),
    bGivenNotA: given(onlyB, neither, notA),
    ifIndependent,
    lift: ifIndependent === 0 ? NaN : pBoth / ifIndependent,
  };
}

/** The chance of both, from the chance of A and of B when A happens. */
export const bothFromGiven = (pA: number, bGivenA: number): number => pA * bGivenA;
/** The least the chance of both can be: the two can only avoid each other while their chances fit into 100%. */
export const leastBoth = (pA: number, pB: number): number => Math.max(0, pA + pB - 1);
/** Whether two chances are the same apart from the computer's rounding. */
export const sameChance = (p: number, q: number): boolean => Math.abs(p - q) <= 1e-12 * Math.max(p, q);

/** The three chances from a tally of how often both, only A, only B and neither happened. */
export function overlapCounts(nBoth: number, nA: number, nB: number, nNone: number): { total: number; timesA: number; timesB: number; pA: number; pB: number; pBoth: number } {
  const total = nBoth + nA + nB + nNone;
  const timesA = nBoth + nA;
  const timesB = nBoth + nB;
  return { total, timesA, timesB, pA: timesA / total, pB: timesB / total, pBoth: nBoth / total };
}
