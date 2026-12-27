// Pure calculation code: no DOM, so it can be tested with node --test.
// Chances are fractions from 0 to 1 everywhere. Answers are checked against reference-vectors.json, which comes from
// a separate exact-fraction calculation (pipeline/reference.py).
//
// Counts here go up to a million and pools to a thousand million. Subtracting log-gamma values of that size loses
// about nine of the sixteen digits, so the chances below are built from Stirling's formula with its correction term
// (`stirlingError`) and `deviance`, following C. Loader, "Fast and accurate computation of binomial probabilities".

const HALF_LOG_2PI = 0.9189385332046727;
const TWO_PI = 2 * Math.PI;

// ---------------------------------------------------------------- building blocks

/** What Stirling's formula leaves out: lgamma(x) - ((x - 1/2) ln x - x + ln(2 pi) / 2), for x > 0. */
function stirlingError(x: number): number {
  let shift = 0;
  while (x < 16) {
    shift += (x + 0.5) * Math.log1p(1 / x) - 1;
    x++;
  }
  const s = 1 / (x * x);
  return shift + (1 / 12 - s * (1 / 360 - s * (1 / 1260 - s * (1 / 1680 - s * (1 / 1188 - (s * 691) / 360360))))) / x;
}

/** x ln(x / m) + m - x, without losing digits when x is close to m. For x >= 0, m > 0. */
function deviance(x: number, m: number): number {
  if (x === 0) return m;
  if (Math.abs(x - m) >= 0.1 * (x + m)) return x * Math.log(x / m) + m - x;
  const v = (x - m) / (x + m);
  let sum = (x - m) * v;
  let term = 2 * x * v;
  for (let j = 3; j < 200; j += 2) {
    term *= v * v;
    const next = sum + term / j;
    if (next === sum) break;
    sum = next;
  }
  return sum;
}

/** Natural log of the gamma function, for x > 0: lgamma(n + 1) = ln(n!). */
export function lgamma(x: number): number {
  if (!(x > 0)) return NaN;
  if (x === 1 || x === 2) return 0;
  if (x <= 20 && Number.isInteger(x)) {
    let f = 1;
    for (let i = 2; i < x; i++) f *= i;
    return Math.log(f);
  }
  return (x - 0.5) * Math.log(x) - x + HALF_LOG_2PI + stirlingError(x);
}

/** Natural log of the number of ways to choose k things from n (-Infinity when there are none). */
export function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  const small = Math.min(k, n - k);
  const big = n - small;
  if (small === 0) return 0;
  return (
    small * Math.log(n / small) -
    big * Math.log1p(-small / n) +
    0.5 * Math.log(n / (TWO_PI * small * big)) +
    (stirlingError(n) - stirlingError(small) - stirlingError(big))
  );
}

/** ln of C(n, k) p^k q^(n-k), where q = 1 - p is passed separately so that it keeps its digits. */
export function logBinom(k: number, n: number, p: number, q: number): number {
  if (k < 0 || k > n) return -Infinity;
  if (n === 0) return 0;
  if (k === 0) return n * (p < 0.5 ? Math.log1p(-p) : Math.log(q));
  if (k === n) return n * (q < 0.5 ? Math.log1p(-q) : Math.log(p));
  if (p <= 0 || q <= 0) return -Infinity;
  return (
    stirlingError(n) - stirlingError(k) - stirlingError(n - k) -
    deviance(k, n * p) - deviance(n - k, n * q) +
    0.5 * Math.log(n / (TWO_PI * k * (n - k)))
  );
}

/** ln of e^-mu mu^k / k!, for k > 0 (not only whole numbers) and mu > 0. */
const logPoisson = (k: number, mu: number): number =>
  -stirlingError(k) - deviance(k, mu) - 0.5 * Math.log(TWO_PI * k);

/** Two tails of a distribution, as logs, with the log of x times its density at x. */
interface Tails { logLower: number; logUpper: number; logDensity: number }

/** A tail from its log and the log of the other one, exact at both ends. */
const fromLog = (own: number, other: number): number => (own < -0.6 ? Math.exp(own) : -Math.expm1(other));

/**
 * Lower tail of Beta(a, b) at x divided by x^a y^b / B(a, b), where y = 1 - x, for x at or below the average a / (a + b).
 * This is the continued fraction of A. R. DiDonato and A. H. Morris, "Algorithm 708". Unlike the better-known form, it
 * works from the distance to the average, so it keeps its digits when one parameter is huge and the other small.
 */
function betaFraction(x: number, y: number, a: number, b: number): number {
  const c = 1 + (a > b ? (a + b) * y - b : a - (a + b) * x);
  const c1 = 1 + 1 / a;
  let p = 1;
  let s = a + 1;
  let top0 = 0;
  let bottom0 = 1;
  let top = 1;
  let bottom = c / c1;
  let value = c1 / c;
  // The number of steps grows like the square root of the larger parameter: a few thousand at a million.
  for (let n = 1; n <= 1_000_000; n++) {
    const t = n / a;
    const w = n * (b - n) * x;
    const alpha = p * (p + b / a) * (a / s) ** 2 * w * x;
    const beta = n + w / s + ((t + 1) / (c1 + 2 * t)) * (c + n * (y + 1));
    p = t + 1;
    s += 2;
    const nextTop = alpha * top0 + beta * top;
    const nextBottom = alpha * bottom0 + beta * bottom;
    const before = value;
    value = nextTop / nextBottom;
    if (Math.abs(value - before) <= 2e-16 * value) return value;
    // Dividing everything by the newest denominator keeps the numbers from overflowing.
    top0 = top / nextBottom;
    bottom0 = bottom / nextBottom;
    top = value;
    bottom = 1;
  }
  return NaN;
}

/** Both tails of the Beta(a, b) distribution at x, with y = 1 - x, for 0 < x < 1. */
function betaTails(x: number, y: number, a: number, b: number): Tails {
  const logFront = logBinom(a, a + b, x, y) + Math.log((a * b) / (a + b)); // ln of x^a y^b / B(a, b)
  const logDensity = logFront - Math.log(y);
  if (a > b ? (a + b) * y >= b : (a + b) * x <= a) {
    const logLower = logFront + Math.log(betaFraction(x, y, a, b));
    return { logLower, logUpper: Math.log1p(-Math.exp(logLower)), logDensity };
  }
  const logUpper = logFront + Math.log(betaFraction(y, x, b, a));
  return { logLower: Math.log1p(-Math.exp(logUpper)), logUpper, logDensity };
}

/** Chance that a Beta(a, b) quantity is at most x (y = 1 - x). */
export function betaLower(x: number, y: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (y <= 0) return 1;
  const t = betaTails(x, y, a, b);
  return fromLog(t.logLower, t.logUpper);
}

/** Chance that a Beta(a, b) quantity is at most x: the regularised incomplete beta function. */
export const betaCdf = (x: number, a: number, b: number): number => betaLower(x, 1 - x, a, b);

/**
 * The x at which the lower (or upper) tail has the given log. Newton's method on ln(tail) against ln(x): for these
 * distributions that curve only ever bends one way, so after at most one overshoot the steps close in from one side.
 */
function solveTail(tails: (x: number) => Tails, start: number, max: number, logTarget: number, lower: boolean): number {
  let x = start;
  for (let i = 0; i < 500; i++) {
    const t = tails(x);
    const own = lower ? t.logLower : t.logUpper;
    const slope = Math.exp(t.logDensity - own) * (lower ? 1 : -1);
    const step = (logTarget - own) / slope;
    let next = x * Math.exp(step);
    if (!(next < max)) next = (x + max) / 2;
    if (next === 0 || next === x || next === max) return next;
    x = next;
    if (Math.abs(step) < 1e-14) break;
  }
  return x;
}

/** The x that cuts off a given lower or upper tail (as a log) of Beta(a, b), accurate also when x is tiny. */
function betaTailInv(logTarget: number, lower: boolean, a: number, b: number): number {
  let start = a / (a + b);
  if (a > b) {
    // The answer is probably near 1, where its distance from 1 is the easier thing to find.
    const x = 1 - betaTailInv(logTarget, !lower, b, a);
    if (x > 0.5) return x;
    if (x > 0) start = x;
  }
  return solveTail((x) => betaTails(x, 1 - x, a, b), start, 1, logTarget, lower);
}

/** The value a Beta(a, b) quantity has chance p of being at or below. */
export function betaInv(p: number, a: number, b: number): number {
  if (!(p >= 0 && p <= 1)) return NaN;
  if (p === 0 || p === 1) return p;
  return p <= 0.5 ? betaTailInv(Math.log(p), true, a, b) : betaTailInv(Math.log1p(-p), false, a, b);
}

/** Both tails at z > 0 of the gamma distribution with the given shape and rate 1. */
function gammaTails(z: number, shape: number): Tails {
  const logFront = logPoisson(shape, z); // ln of z^shape e^-z / Gamma(shape + 1)
  const logDensity = logFront + Math.log(shape);
  if (z < shape + 1) {
    let sum = 1;
    let term = 1;
    for (let n = 1; n < 10_000_000; n++) {
      term *= z / (shape + n);
      sum += term;
      if (term < 1e-18 * sum) break;
    }
    const logLower = logFront + Math.log(sum);
    return { logLower, logUpper: Math.log1p(-Math.exp(logLower)), logDensity };
  }
  // Continued fraction for the upper tail (modified Lentz).
  const tiny = 1e-300;
  let b = z + 1 - shape;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 10_000_000; i++) {
    const an = -i * (i - shape);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const change = d * c;
    h *= change;
    if (Math.abs(change - 1) < 4e-16) break;
  }
  const logUpper = logDensity + Math.log(h);
  return { logLower: Math.log1p(-Math.exp(logUpper)), logUpper, logDensity };
}

/** Chance that a gamma quantity (shape, rate) is at most x: the regularised lower incomplete gamma of rate * x. */
export function gammaCdf(x: number, shape: number, rate: number): number {
  const z = rate * x;
  if (z <= 0) return 0;
  if (z === Infinity) return 1;
  const t = gammaTails(z, shape);
  return fromLog(t.logLower, t.logUpper);
}

/** The value a gamma quantity (shape, rate) has chance p of being at or below. */
export function gammaInv(p: number, shape: number, rate: number): number {
  if (!(p >= 0 && p <= 1)) return NaN;
  if (p === 0) return 0;
  if (p === 1) return Infinity;
  const lower = p <= 0.5;
  const logTarget = lower ? Math.log(p) : Math.log1p(-p);
  return solveTail((z) => gammaTails(z, shape), shape, Infinity, logTarget, lower) / rate;
}

/**
 * Adds up neighbouring chances of a single-peaked distribution: `first` is the chance at `from`, `ratio(i)` the
 * chance one step further on divided by the chance at i. Stops once everything left is too small to matter.
 */
export function sumTail(first: number, from: number, to: number, ratio: (i: number) => number): number {
  if (first === 0) return 0; // too small for the computer to hold, and everything further out is smaller still
  const step = to >= from ? 1 : -1;
  let sum = first;
  let term = first;
  for (let i = from; i !== to; i += step) {
    const r = ratio(i);
    term *= r;
    sum += term;
    if (r < 1 && term * Math.abs(to - i) < 1e-17 * sum) break;
  }
  return Math.min(1, sum);
}

/** Whether a chance meets a target, forgiving only the last digits lost to rounding (so 19% from 10% twice counts). */
export const reaches = (chance: number, target: number, slack = 2e-15): boolean => chance >= target * (1 - slack);

/** Smallest whole number from `from` up at which `ok` holds, for a condition that stays true once it is true. */
export function firstWhole(from: number, ok: (n: number) => boolean): number {
  if (ok(from)) return from;
  let below = from;
  let above = Math.max(1, 2 * from);
  while (!ok(above)) {
    if (above > 1e300) return Infinity;
    below = above;
    above *= 2;
  }
  for (;;) {
    const mid = Math.floor((below + above) / 2);
    if (mid <= below || mid >= above) return above;
    if (ok(mid)) above = mid;
    else below = mid;
  }
}

// ---------------------------------------------------------------- evidence

/** The chance something is true after seeing clues. Each clue is [chance of it if true, chance of it if not]. */
export function bayes(prior: number, clues: [number, number][]): { t: number; f: number; post: number } {
  let t = prior;
  let f = 1 - prior;
  for (const [ifTrue, ifNot] of clues) {
    t *= ifTrue;
    f *= ifNot;
  }
  return { t, f, post: t / (t + f) };
}

/** The false-alarm rate at which one clue brings the answer to exactly `target` (it may be above 1). */
export const breakEvenFalseAlarm = (prior: number, hit: number, target: number): number =>
  (prior * hit * (1 - target)) / (target * (1 - prior));

/** The share of the blame each cause gets, from how common each is and how well it explains each clue. */
export function causes(weights: number[], likes: number[][]): number[] {
  const all = weights.reduce((s, w) => s + w, 0);
  const joint = weights.map((w, i) => likes.reduce((x, clue) => x * clue[i], w / all));
  const total = joint.reduce((s, x) => s + x, 0);
  return joint.map((x) => (total > 0 ? x / total : NaN));
}

// ---------------------------------------------------------------- repeated tries

/** Chance of exactly k successes in n independent tries with chance p each. */
export const binomPmf = (k: number, n: number, p: number): number => Math.exp(logBinom(k, n, p, 1 - p));

/** Chance of at least k successes in n independent tries with chance p each. */
export function binomAtLeast(k: number, n: number, p: number): number {
  if (k <= 0) return 1;
  if (k > n) return 0;
  return betaLower(p, 1 - p, k, n - k + 1);
}

/** Chance of at most k successes in n independent tries with chance p each. */
export function binomAtMost(k: number, n: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  return betaLower(1 - p, p, n - k, k + 1);
}

/**
 * Chance of a count at least as far from the average n p as k is, in either direction: the two tails together.
 * Distances within 1e-9 of each other count as equal, so that a tie isn't lost to rounding.
 */
export function binomAsFar(k: number, n: number, p: number): number {
  const mean = n * p;
  const far = Math.abs(k - mean) - 1e-9;
  const low = Math.floor(mean - far); // the highest count far enough below the average
  const high = Math.ceil(mean + far); // the lowest count far enough above it
  if (high <= low + 1) return 1; // nothing lies between them
  return Math.min(1, binomAtMost(low, n, p) + binomAtLeast(high, n, p));
}

/** Chance of at least one success in n independent tries with chance p each. */
export function atLeastOnce(p: number, n: number): number {
  if (n <= 0) return 0;
  return p >= 1 ? 1 : -Math.expm1(n * Math.log1p(-p));
}

/** Fewest tries (at least 1) for the chance of one success or more to reach `target`; Infinity if it never does. */
export function triesFor(target: number, p: number): number {
  if (p >= 1 || target <= 0) return 1;
  if (p <= 0 || target >= 1) return Infinity;
  let n = Math.max(1, Math.ceil(Math.log1p(-target) / Math.log1p(-p)));
  if (n > 1e14) return n; // beyond this, single steps are lost to rounding
  while (n > 1 && reaches(atLeastOnce(p, n - 1), target)) n--;
  while (!reaches(atLeastOnce(p, n), target)) n++;
  return n;
}

/** Fewest tries for the chance of k successes or more to reach `target`; Infinity if it never does. */
export function triesForAtLeast(k: number, target: number, p: number): number {
  if (k <= 0 || target <= 0 || p >= 1) return Math.max(0, k);
  if (p <= 0 || target >= 1) return Infinity;
  return firstWhole(k, (n) => reaches(binomAtLeast(k, n, p), target, 1e-13));
}

// ---------------------------------------------------------------- a rate from a count

export interface RateFromCount { a: number; b: number; mean: number; observed: number; lo: number; hi: number }

/** What k out of n says about the underlying rate, starting from every rate being equally plausible. */
export function rateFromCount(k: number, n: number, level: number): RateFromCount {
  const a = k + 1;
  const b = n - k + 1;
  const tail = (1 - level / 100) / 2;
  let lo: number;
  let hi: number;
  if (k === 0) {
    lo = 0;
    hi = betaInv(level / 100, a, b);
  } else if (k === n) {
    lo = betaInv(1 - level / 100, a, b);
    hi = 1;
  } else {
    lo = betaInv(tail, a, b);
    hi = betaInv(1 - tail, a, b);
  }
  return { a, b, mean: a / (a + b), observed: k / n, lo, hi };
}

/**
 * The classical one-sided limit on the rate after seeing none in n: the rate at which seeing none would have a chance of
 * only (100 - level)%.
 */
export const noneLimit = (n: number, level: number): number => -Math.expm1(Math.log1p(-level / 100) / n);

const Z: Record<number, number> = { 90: 1.6448536269514722, 95: 1.959963984540054, 99: 2.5758293035489004 };

/** Wilson's score interval [lo, hi] for a rate, from k out of n. `level` is 90, 95 or 99. */
export function wilson(k: number, n: number, level: number): [number, number] {
  const z = Z[level] ?? NaN;
  const p = k / n;
  const shrink = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / shrink;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / shrink;
  return [k === 0 ? 0 : Math.max(0, centre - half), k === n ? 1 : Math.min(1, centre + half)];
}

/** Chance that the underlying rate is above x, after seeing k out of n. */
export const rateAbove = (k: number, n: number, x: number): number => betaLower(1 - x, x, n - k + 1, k + 1);

/** After k out of n, the chance of exactly j in the next m tries, allowing for the rate being uncertain. */
export function nextTriesPmf(j: number, m: number, k: number, n: number): number {
  if (j < 0 || j > m) return 0;
  if (m === 0) return 1;
  // C(k + j, j) C(n - k + m - j, m - j) / C(n + m + 1, m): the same sum as the beta-function form, in whole numbers.
  const all = n + m + 1;
  const p = m / all;
  const q = (n + 1) / all;
  return q * Math.exp(
    logBinom(j, k + j, p, q) + logBinom(m - j, n - k + m - j, p, q) - logBinom(m, all, p, q),
  );
}

/** After k out of n, the chance of at least j in the next m tries, allowing for the rate being uncertain. */
export function nextTriesAtLeast(j: number, m: number, k: number, n: number): number {
  if (j <= 0) return 1;
  if (j > m) return 0;
  const a = k + 1;
  const b = n - k + 1;
  if (j > (m * a) / (a + b)) {
    return sumTail(nextTriesPmf(j, m, k, n), j, m, (i) => ((m - i) / (i + 1)) * ((a + i) / (b + m - i - 1)));
  }
  return 1 - sumTail(nextTriesPmf(j - 1, m, k, n), j - 1, 0, (i) => (i / (m - i + 1)) * ((b + m - i) / (a + i - 1)));
}

// ---------------------------------------------------------------- comparing two groups

/** Points and weights of 12-point Gauss-Legendre integration on -1 to 1. */
const GAUSS: [number, number][] = (() => {
  const n = 12;
  return Array.from({ length: n }, (_, i): [number, number] => {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5));
    let slope = 1;
    for (let pass = 0; pass < 20; pass++) {
      let before = 1;
      let now = x;
      for (let j = 2; j <= n; j++) [before, now] = [now, ((2 * j - 1) * x * now - (j - 1) * before) / j];
      slope = (n * (x * now - before)) / (x * x - 1);
      x -= now / slope;
    }
    return [x, 2 / ((1 - x * x) * slope * slope)];
  });
})();
const PANELS = 20;

/** For X ~ Beta(a, b) and Y ~ Beta(c, e), Y the narrower: the range of Y that holds all but 1e-17 at each end. */
interface Difference { a: number; b: number; c: number; e: number; from: number; to: number }

function difference(k1: number, n1: number, k2: number, n2: number): Difference {
  const variance = (a: number, b: number) => (a * b) / ((a + b) ** 2 * (a + b + 1));
  let a = k1 + 1;
  let b = n1 - k1 + 1;
  let c = k2 + 1;
  let e = n2 - k2 + 1;
  // A - B = (1 - B) - (1 - A), so the two can trade places when A is the narrower.
  if (variance(a, b) < variance(c, e)) [a, b, c, e] = [e, c, b, a];
  const logTail = Math.log(1e-17);
  return { a, b, c, e, from: betaTailInv(logTail, true, c, e), to: betaTailInv(logTail, false, c, e) };
}

/** Chance that X - Y <= d, and the density of X - Y at d. */
function differenceAt(s: Difference, d: number): { chance: number; density: number } {
  if (d <= -1) return { chance: 0, density: 0 };
  if (d >= 1) return { chance: 1, density: 0 };
  const { a, b, c, e } = s;
  // Below y = -d, X would have to be negative; above y = 1 - d, X is certain to be low enough.
  const from = Math.max(s.from, -d);
  const to = Math.min(s.to, 1 - d);
  let chance = d > 0 ? betaLower(d, 1 - d, e, c) : 0;
  let density = 0;
  const half = (to - from) / PANELS / 2;
  if (half > 0) {
    const logC = Math.log((c * e) / (c + e));
    for (let i = 0; i < PANELS; i++) {
      const middle = from + (2 * i + 1) * half;
      for (const [node, weight] of GAUSS) {
        const y = middle + half * node;
        const x = y + d;
        const restX = 1 - y - d;
        if (!(y > 0 && y < 1 && x > 0 && restX > 0)) continue;
        const mass = (weight * half * Math.exp(logBinom(c, c + e, y, 1 - y) + logC)) / (y * (1 - y));
        if (mass === 0) continue;
        const t = betaTails(x, restX, a, b);
        chance += mass * fromLog(t.logLower, t.logUpper);
        density += (mass * Math.exp(t.logDensity)) / x;
      }
    }
  }
  return { chance: Math.min(1, chance), density };
}

/** Chance that group A's rate is above group B's, after k1 of n1 in A and k2 of n2 in B. */
export function probAHigher(k1: number, n1: number, k2: number, n2: number): number {
  // With a flat start, A's rate behaves like the (k1 + 1)th smallest of n1 + 1 random numbers from 0 to 1, and B's
  // like the (k2 + 1)th smallest of n2 + 1. Pool them: A's is the higher exactly when at least k2 + 1 of the smallest
  // k1 + k2 + 1 are B's, which is a draw without putting back. This equals the integral of A's density times B's
  // cumulative distribution, with no integration error; the tests check it against that integral.
  return hyperAtLeast(k2 + 1, n1 + n2 + 2, n2 + 1, k1 + k2 + 1);
}

/** Chance that (rate A - rate B) is at most d, after k1 of n1 in A and k2 of n2 in B. */
export const diffCdf = (d: number, k1: number, n1: number, k2: number, n2: number): number =>
  differenceAt(difference(k1, n1, k2, n2), d).chance;

/** The d at which the chance that the difference is at most d equals p. */
function differenceInv(s: Difference, p: number, start: number): number {
  let lo = -1;
  let hi = 1;
  let d = start;
  for (let i = 0; i < 100; i++) {
    const { chance, density } = differenceAt(s, d);
    if (chance < p) lo = d;
    else hi = d;
    let next = d - (chance - p) / density;
    if (!(next > lo && next < hi)) next = (lo + hi) / 2;
    const moved = Math.abs(next - d);
    d = next;
    if (moved < 1e-14 || hi - lo < 1e-15) break;
  }
  return d;
}

export interface Comparison { pAHigher: number; diffMean: number; diffLo: number; diffHi: number }

/** How two groups' rates compare: chance A's is higher, the average difference (A - B) and its likely range. */
export function compareGroups(k1: number, n1: number, k2: number, n2: number, level: number): Comparison {
  const s = difference(k1, n1, k2, n2);
  const tail = (1 - level / 100) / 2;
  const diffMean = (k1 + 1) / (n1 + 2) - (k2 + 1) / (n2 + 2);
  return {
    pAHigher: probAHigher(k1, n1, k2, n2),
    diffMean,
    diffLo: differenceInv(s, tail, diffMean),
    diffHi: differenceInv(s, 1 - tail, diffMean),
  };
}

// ---------------------------------------------------------------- events over time

export interface RateOverTime {
  mean: number; observed: number; lo: number; hi: number; exactLo: number; exactHi: number;
}

/** What k events in a stretch of length T says about the underlying rate per unit of time. */
export function rateOverTime(k: number, T: number, level: number): RateOverTime {
  const tail = (1 - level / 100) / 2;
  const exactHi = gammaInv(1 - tail, k + 1, T);
  return {
    mean: (k + 1) / T,
    observed: k / T,
    lo: k === 0 ? 0 : gammaInv(tail, k + 1, T),
    hi: k === 0 ? gammaInv(level / 100, 1, T) : exactHi,
    exactLo: k === 0 ? 0 : gammaInv(tail, k, T),
    exactHi,
  };
}

/** After k events in a stretch T, the chance of exactly j in a coming stretch t. */
export function nextPeriodPmf(j: number, k: number, T: number, t: number): number {
  if (j < 0) return 0;
  const r = k + 1;
  return (r / (j + r)) * Math.exp(logBinom(r, j + r, T / (T + t), t / (T + t)));
}

/** After k events in a stretch T, the chance of at least j in a coming stretch t. */
export const nextPeriodAtLeast = (j: number, k: number, T: number, t: number): number =>
  j <= 0 ? 1 : betaLower(t / (T + t), T / (T + t), j, k + 1);

/** After k events in a stretch T, the average number to expect in a coming stretch t. */
export const nextPeriodMean = (k: number, T: number, t: number): number => ((k + 1) * t) / T;

/** After k events in a stretch T, the likely range [lo, hi] for the number in a coming stretch t. */
export function nextPeriodRange(k: number, T: number, t: number, level: number): [number, number] {
  const tail = (1 - level / 100) / 2;
  const atMost = (j: number) => betaLower(T / (T + t), t / (T + t), k + 1, j + 1);
  return [
    firstWhole(0, (j) => reaches(atMost(j), tail, 1e-13)),
    firstWhole(0, (j) => reaches(atMost(j), 1 - tail, 1e-13)),
  ];
}

/** Chance of exactly k events when mu are expected on average. */
export function poisPmf(k: number, mu: number): number {
  if (k < 0) return 0;
  if (k === 0) return Math.exp(-mu);
  return mu <= 0 ? 0 : Math.exp(logPoisson(k, mu));
}

/** Chance of at least k events when mu are expected on average. */
export const poisAtLeast = (k: number, mu: number): number => (k <= 0 ? 1 : gammaCdf(mu, k, 1));

/** Chance of at most k events when mu are expected on average. */
export function poisAtMost(k: number, mu: number): number {
  if (k < 0) return 0;
  if (mu <= 0) return 1;
  const t = gammaTails(mu, k + 1);
  return fromLog(t.logUpper, t.logLower);
}

// ---------------------------------------------------------------- streaks

/** Chance of at least one run of r or more in a row within n tries: of successes, or of either kind. */
export function streak(n: number, r: number, p: number, kind: "success" | "either"): number {
  if (r > n) return 0;
  if (kind === "success") {
    // seen[i] is the chance of such a run within i tries. Building up the chance itself, not the chance of no run,
    // keeps the digits when it is tiny.
    const run = p ** r;
    const seen = new Float64Array(n + 1);
    seen[r] = run;
    for (let i = r + 1; i <= n; i++) seen[i] = seen[i - 1] + (1 - p) * run * (1 - seen[i - r - 1]);
    return Math.min(1, seen[n]);
  }
  if (r <= 1) return 1;
  const q = 1 - p;
  // wins[i], losses[i]: chance that no run has reached r yet and the current run is i long, of that kind.
  const wins = new Float64Array(r);
  const losses = new Float64Array(r);
  wins[1] = p;
  losses[1] = q;
  let done = 0;
  for (let i = 2; i <= n; i++) {
    done += wins[r - 1] * p + losses[r - 1] * q;
    let anyWins = wins[r - 1];
    let anyLosses = losses[r - 1];
    for (let j = r - 1; j > 1; j--) {
      anyWins += wins[j - 1];
      anyLosses += losses[j - 1];
      wins[j] = wins[j - 1] * p;
      losses[j] = losses[j - 1] * q;
    }
    wins[1] = anyLosses * p;
    losses[1] = anyWins * q;
    if (anyWins + anyLosses < 1e-30) break; // a run is all but certain, and nothing left can change the answer
  }
  return Math.min(1, done);
}

/** Average number of tries until the first run of r successes in a row. */
export const streakWait = (r: number, p: number): number =>
  p >= 1 ? r : Math.expm1(-r * Math.log(p)) / (1 - p);

// ---------------------------------------------------------------- several different chances

export interface Several {
  all: number; none: number; any: number; mean: number; dist: number[];
  allLo: number; allHi: number; anyLo: number; anyHi: number;
}

/** Several different chances: all, none, any and exactly j if independent, and limits that hold whatever the link. */
export function several(ps: number[]): Several {
  let dist = [1];
  for (const p of ps) {
    dist = Array.from({ length: dist.length + 1 }, (_, j) => (dist[j] ?? 0) * (1 - p) + (dist[j - 1] ?? 0) * p);
  }
  const mean = ps.reduce((s, p) => s + p, 0);
  return {
    all: ps.reduce((x, p) => x * p, 1),
    none: ps.reduce((x, p) => x * (1 - p), 1),
    any: -Math.expm1(ps.reduce((s, p) => s + Math.log1p(-p), 0)),
    mean,
    dist,
    allLo: Math.max(0, mean - (ps.length - 1)),
    allHi: Math.min(...ps),
    anyLo: Math.max(...ps),
    anyHi: Math.min(1, mean),
  };
}

// ---------------------------------------------------------------- draws without putting back

/** Chance of exactly k marked among n drawn, without putting back, from N with K marked. */
export function hyperPmf(k: number, N: number, K: number, n: number): number {
  if (k < Math.max(0, n - (N - K)) || k > Math.min(n, K)) return 0;
  if (N === 0) return 1;
  const p = n / N;
  const q = (N - n) / N;
  return Math.exp(logBinom(k, K, p, q) + logBinom(n - k, N - K, p, q) - logBinom(n, N, p, q));
}

/** Chance of k or more (going up) or k or fewer (going down) marked, by adding up from k. */
function hyperSum(k: number, N: number, K: number, n: number, up: boolean): number {
  const lo = Math.max(0, n - (N - K));
  const hi = Math.min(n, K);
  if (up ? k > hi : k < lo) return 0;
  if (up ? k <= lo : k >= hi) return 1;
  const others = N - K - n;
  return up
    ? sumTail(hyperPmf(k, N, K, n), k, hi, (i) => ((K - i) / (i + 1)) * ((n - i) / (others + i + 1)))
    : sumTail(hyperPmf(k, N, K, n), k, lo, (i) => (i / (K - i + 1)) * ((others + i) / (n - i + 1)));
}

/** Chance of at least k marked among n drawn, without putting back, from N with K marked. */
export const hyperAtLeast = (k: number, N: number, K: number, n: number): number =>
  k > hyperMean(N, K, n) ? hyperSum(k, N, K, n, true) : 1 - hyperSum(k - 1, N, K, n, false);

/** Chance of at most k marked among n drawn, without putting back, from N with K marked. */
export const hyperAtMost = (k: number, N: number, K: number, n: number): number =>
  k < hyperMean(N, K, n) ? hyperSum(k, N, K, n, false) : 1 - hyperSum(k + 1, N, K, n, true);

// ---------------------------------------------------------------- shared values

/** ln of the chance that n people all have different values out of d, for n <= d. */
function logAllDifferent(n: number, d: number): number {
  if (n > 100) {
    // d! / ((d - n)! d^n) by Stirling's formula, so that millions of people take no longer than a hundred.
    if (n === d) return logAllDifferent(n - 1, d) - Math.log(d);
    return stirlingError(d) - stirlingError(d - n) - deviance(d - n, d) - 0.5 * Math.log1p(-n / d);
  }
  let sum = 0;
  for (let i = 1; i < n; i++) sum += Math.log1p(-i / d);
  return sum;
}

/** Chance that at least two of n share a value, when each has one of d equally likely values. */
export const shared = (n: number, d: number): number => {
  if (n <= 1) return 0;
  return n > d ? 1 : -Math.expm1(logAllDifferent(n, d));
};

/** Chance that at least one of n others has one particular value out of d equally likely ones. */
export const sharedMine = (n: number, d: number): number => atLeastOnce(1 / d, n);

/** Fewest people for the chance that two share a value to reach `target`. */
export const peopleFor = (target: number, d: number): number =>
  target >= 1 ? d + 1 : firstWhole(0, (n) => reaches(shared(n, d), target));

/** Average number of matching pairs among n, with d equally likely values. */
export const expectedPairs = (n: number, d: number): number => pairs(n) / d;

// ---------------------------------------------------------------- the likeliest count

/**
 * The likeliest count when each count j is at least as likely as j - 1 exactly while j <= turn: the whole part of
 * `turn`, and the one below as well when `turn` is a whole number (allowing for its last digits being rounded).
 */
function peakAt(turn: number, max = Infinity): number[] {
  const near = Math.round(turn);
  if (near < 1 || near > max || Math.abs(turn - near) > 1e-15 * near) return [Math.min(max, Math.floor(turn))];
  return [near - 1, near];
}

/** The likeliest number of successes in n tries with chance p each (two when they tie). */
export const likeliestBinom = (n: number, p: number): number[] => peakAt((n + 1) * p, n);
/** The likeliest number of events when mu are expected on average. */
export const likeliestPois = (mu: number): number[] => peakAt(mu);
/** The likeliest number of marked items among n drawn from N with K marked. */
export const likeliestHyper = (N: number, K: number, n: number): number[] => peakAt(((n + 1) * (K + 1)) / (N + 2), Math.min(n, K));
/** After k out of n, the likeliest number in the next m tries. */
export const likeliestNextTries = (m: number, k: number, n: number): number[] => peakAt(((m + 1) * k) / n, m);
/** After k events in a stretch T, the likeliest number in a coming stretch t. */
export const likeliestNextPeriod = (k: number, T: number, t: number): number[] => peakAt((k * t) / T);
/** The likeliest place in a list of chances, and any others that differ from it only by rounding. */
export function likeliestIn(dist: number[]): number[] {
  const top = Math.max(...dist);
  return dist.flatMap((p, j) => (p >= top * (1 - 1e-12) ? [j] : []));
}

// ---------------------------------------------------------------- choices and risks

/** Average, spread (standard deviation), smallest and largest of a list of outcomes [value, chance]. */
export function expected(outcomes: [number, number][]): { mean: number; sd: number; min: number; max: number } {
  const mean = outcomes.reduce((s, [v, p]) => s + v * p, 0);
  const values = outcomes.map(([v]) => v);
  return {
    mean,
    sd: Math.sqrt(outcomes.reduce((s, [v, p]) => s + p * (v - mean) ** 2, 0)),
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

/** The chance of v1 (against v2) at which a two-outcome option averages `other`; outside 0 to 1 means there is none. */
export const breakEvenChance = (v1: number, v2: number, other: number): number => (other - v2) / (v1 - v2);

export interface RiskChange { risk: number; difference: number; numberFor1: number; relative: number }

/** A starting risk multiplied by `times`: the new risk, the change, and how many people for one case more or fewer. */
export function riskChange(r0: number, times: number): RiskChange {
  const relative = times - 1;
  const difference = r0 * relative;
  return { risk: r0 * times, difference, numberFor1: difference === 0 ? NaN : 1 / Math.abs(difference), relative };
}

/** The new risk when the odds of a starting risk are multiplied by an odds ratio. */
export const riskFromOddsRatio = (r0: number, oddsRatio: number): number =>
  (oddsRatio * r0) / (1 - r0 + oddsRatio * r0);

export interface RiskComparison {
  times: number; relative: number; difference: number; numberFor1: number; oddsRatio: number;
}

/** How a new risk r1 compares with a starting risk r0 (numberFor1 is NaN when they are equal). */
export function compareRisks(r0: number, r1: number): RiskComparison {
  const difference = r1 - r0;
  return {
    times: r1 / r0,
    relative: difference / r0,
    difference,
    numberFor1: difference === 0 ? NaN : 1 / Math.abs(difference),
    oddsRatio: r1 / (1 - r1) / (r0 / (1 - r0)),
  };
}

// ---------------------------------------------------------------- ways of writing a chance

export interface ConvertedChance {
  percent: number; oneIn: number; oddsFor: number; oddsAgainst: number;
  decimal: number; fractional: number; moneyline: number;
}

/** The same chance written as a percentage, "1 in N", odds for and against, and the three styles of betting odds. */
export function convertChance(p: number): ConvertedChance {
  const against = (1 - p) / p;
  return {
    percent: 100 * p,
    oneIn: 1 / p,
    oddsFor: p / (1 - p),
    oddsAgainst: against,
    decimal: 1 / p,
    fractional: against,
    moneyline: p > 0.5 ? (-100 * p) / (1 - p) : 100 * against,
  };
}

/** The chance meant by "1 in n". */
export const fromOneIn = (n: number): number => 1 / n;
/** The chance meant by odds of a to b for. */
export const fromOddsFor = (a: number, b: number): number => a / (a + b);
/** The chance meant by odds of a to b against. */
export const fromOddsAgainst = (a: number, b: number): number => b / (a + b);
/** The chance at which decimal odds of d break even. */
export const fromDecimal = (d: number): number => 1 / d;
/** The chance at which fractional odds of a/b break even. */
export const fromFractional = (a: number, b: number): number => b / (a + b);
/** The chance at which moneyline odds of m break even. */
export const fromMoneyline = (m: number): number => (m < 0 ? -m / (-m + 100) : 100 / (m + 100));

// ---------------------------------------------------------------- small helpers

/** Average number of successes in n tries with chance p each. */
export const binomMean = (n: number, p: number): number => n * p;
/** Average number of marked items among n drawn from N with K marked. */
export const hyperMean = (N: number, K: number, n: number): number => (N === 0 ? 0 : (n * K) / N);
/** Average number of events in a stretch t, at `rate` events per stretch of `per`. */
export const poisMean = (rate: number, per: number, t: number): number => (rate * t) / per;
/** Number of different pairs among n. */
export const pairs = (n: number): number => (n * (n - 1)) / 2;
/** The share K out of N. */
export const share = (K: number, N: number): number => K / N;
/** The chance of something with chance p happening r times out of r. */
export const power = (p: number, r: number): number => p ** r;
/** The chance of something not happening. */
export const complement = (p: number): number => 1 - p;

/**
 * Smallest and largest answer when some inputs are only known as ranges [lo, hi]. Tries every combination of range
 * ends, and any `interior` points (each a full list of input values), ignoring NaN. Exact when the answer rises or
 * falls steadily with each input, or when `interior` holds the turning points.
 */
export function span(
  fn: (values: number[]) => number,
  ranges: [number, number][],
  interior: number[][] = [],
): { lo: number; hi: number } {
  let points: number[][] = [[]];
  for (const [lo, hi] of ranges) points = points.flatMap((start) => [[...start, lo], [...start, hi]]);
  const answers = [...points, ...interior].map(fn).filter((x) => !Number.isNaN(x));
  if (answers.length === 0) return { lo: NaN, hi: NaN };
  return { lo: Math.min(...answers), hi: Math.max(...answers) };
}

export * from "./calc-flex.ts";
export * from "./calc-start.ts";
export * from "./calc-dice-set.ts";
export * from "./calc-normal-overlap.ts";
