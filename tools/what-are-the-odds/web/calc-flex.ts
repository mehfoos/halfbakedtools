// "Between" for the counting calculators, and the same calculators run backwards: from a target chance to the number that
// reaches it. Exported through calc.ts. calc.ts and this file import each other, so nothing here may run on loading.
import {
  betaInv, binomAtLeast, binomAtMost, binomPmf, firstWhole, gammaInv, hyperAtLeast, hyperAtMost, hyperPmf, lgamma,
  likeliestBinom, likeliestHyper, likeliestPois, logChoose, poisAtLeast, poisAtMost, poisPmf, reaches, sumTail,
} from "./calc.ts";

/** What `reaches` forgives where the chance comes out of a series or a long sum, as in `triesForAtLeast`. */
const SLACK = 1e-13;

// ---------------------------------------------------------------- from a to b

/**
 * Chance of from a to b, given the chance of falling outside. That is taken from 1 only while it is the smaller part;
 * otherwise the counts asked for are added up from the likeliest of them, so that a small answer keeps its digits.
 * `up(i)` and `down(i)` are the chances at i + 1 and at i - 1, divided by the chance at i.
 */
function within(
  a: number, b: number, outside: number, likeliest: number,
  pmf: (j: number) => number, up: (i: number) => number, down: (i: number) => number,
): number {
  if (outside < 0.5) return 1 - outside;
  const top = Math.min(b, Math.max(a, likeliest));
  const above = sumTail(pmf(top), top, b, up);
  return Math.min(1, top > a ? above + sumTail(pmf(top - 1), top - 1, a, down) : above);
}

/** Chance of from a to b successes (both included) in n independent tries with chance p each. */
export function binomBetween(a: number, b: number, n: number, p: number): number {
  const from = Math.max(0, a);
  const to = Math.min(n, b);
  if (from > to) return 0;
  if (from === 0 && to === n) return 1;
  if (p <= 0) return from === 0 ? 1 : 0;
  if (p >= 1) return to === n ? 1 : 0;
  const odds = p / (1 - p);
  return within(
    from, to, binomAtMost(from - 1, n, p) + binomAtLeast(to + 1, n, p), likeliestBinom(n, p)[0],
    (j) => binomPmf(j, n, p), (i) => ((n - i) / (i + 1)) * odds, (i) => i / (n - i + 1) / odds,
  );
}

/** Chance of from a to b events (both included) when mu are expected on average. */
export function poisBetween(a: number, b: number, mu: number): number {
  const from = Math.max(0, a);
  if (from > b) return 0;
  if (mu <= 0) return from === 0 ? 1 : 0;
  return within(
    from, b, poisAtMost(from - 1, mu) + poisAtLeast(b + 1, mu), likeliestPois(mu)[0],
    (j) => poisPmf(j, mu), (i) => mu / (i + 1), (i) => i / mu,
  );
}

/** Chance of from a to b marked (both included) among n drawn, without putting back, from N with K marked. */
export function hyperBetween(a: number, b: number, N: number, K: number, n: number): number {
  const least = Math.max(0, n - (N - K));
  const most = Math.min(n, K);
  const from = Math.max(least, a);
  const to = Math.min(most, b);
  if (from > to) return 0;
  if (from === least && to === most) return 1;
  const others = N - K - n;
  return within(
    from, to, hyperAtMost(from - 1, N, K, n) + hyperAtLeast(to + 1, N, K, n), likeliestHyper(N, K, n)[0],
    (j) => hyperPmf(j, N, K, n),
    (i) => ((K - i) / (i + 1)) * ((n - i) / (others + i + 1)), (i) => (i / (K - i + 1)) * ((others + i) / (n - i + 1)),
  );
}

/** Chance of from lo to hi (both included), from a list of the chances of 0, 1, 2 and so on. */
export const sumRange = (dist: number[], lo: number, hi: number): number =>
  Math.min(1, dist.slice(Math.max(0, lo), Math.max(0, hi + 1)).reduce((sum, p) => sum + p, 0));

/**
 * The chance each time at which "from a to b of n" is likeliest: where losing a - 1 from below and b from above balance.
 * 0 when a is 0, 1 when b is n, and NaN when every count is included and there is no peak.
 */
export function binomBetweenPeak(a: number, b: number, n: number): number {
  if (a <= 0) return b >= n ? NaN : 0;
  if (b >= n) return 1;
  return 1 / (1 + Math.exp((logChoose(n - 1, b) - logChoose(n - 1, a - 1)) / (b - a + 1)));
}

/** The average at which "from a to b events" is likeliest; 0 when a is 0. */
export const poisBetweenPeak = (a: number, b: number): number =>
  a <= 0 ? 0 : Math.exp((lgamma(b + 1) - lgamma(a)) / (b - a + 1));

// ---------------------------------------------------------------- backwards, from a target chance above 0 and below 1

/** The chance each time at which "at least k in n" has exactly the target chance; NaN unless k is from 1 to n. */
export const chanceForAtLeast = (k: number, n: number, target: number): number =>
  k >= 1 && k <= n ? betaInv(target, k, n - k + 1) : NaN;

/** The average at which "at least k events" has exactly the target chance, for k of 1 or more. */
export const meanForAtLeast = (k: number, target: number): number => (k >= 1 ? gammaInv(target, k, 1) : NaN);

/** How long it takes to reach a given average, at `rate` events per stretch of `per`. */
export const timeForMean = (mean: number, rate: number, per: number): number => (mean * per) / rate;

/** Smallest m for which the chance of no more than m successes in n tries reaches the target. */
export const binomAllow = (target: number, n: number, p: number): number =>
  target >= 1 ? (p <= 0 ? 0 : n) : firstWhole(0, (m) => reaches(binomAtMost(m, n, p), target, SLACK));

/** Smallest m for which the chance of no more than m events reaches the target, when mu are expected on average. */
export const poisAllow = (target: number, mu: number): number =>
  target >= 1 ? (mu <= 0 ? 0 : Infinity) : firstWhole(0, (m) => reaches(poisAtMost(m, mu), target, SLACK));

/** Fewest to draw, without putting back, for the chance of at least k marked to reach the target; NaN when K < k. */
export function drawsForAtLeast(k: number, target: number, N: number, K: number): number {
  if (K < k) return NaN;
  if (k <= 0) return 0;
  // Fewer than k draws can't hold k. Once only N - K + k are drawn, so few are left behind that k are certain.
  let below = k - 1;
  let enough = N - K + k;
  while (enough - below > 1) {
    const mid = Math.floor((below + enough) / 2);
    if (reaches(hyperAtLeast(k, N, K, mid), target, SLACK)) enough = mid;
    else below = mid;
  }
  return enough;
}

const MOST_TRIES = 1_000_000;

export interface StreakTries {
  /** Fewest tries for the chance of a streak to reach the target; Infinity when it takes more than 1,000,000. */
  tries: number;
  /** The chance of a streak in that many tries, and in one fewer. */
  at: number; below: number;
}

/**
 * Steps a series of tries forward, once, until the chance of a run of r (of successes, or of either kind) reaches the
 * target. Each step takes the same time however long the run is, so a million tries of either kind are no problem.
 */
export function streakSearch(target: number, r: number, p: number, kind: "success" | "either"): StreakTries {
  if (kind === "either" && r <= 1) return { tries: 1, at: 1, below: 0 };
  let seen = 0; // the chance of a run of r within the tries so far
  const step = kind === "success" ? successStep(r, p) : eitherStep(r, p);
  for (let i = 1; i <= MOST_TRIES; i++) {
    const below = seen;
    seen = Math.min(1, seen + step(i, seen));
    if (i >= r && reaches(seen, target, SLACK)) return { tries: i, at: seen, below };
  }
  return { tries: Infinity, at: seen, below: seen };
}

/** The chance that the first run of r successes ends exactly at try i: none before, then a miss, then r successes. */
function successStep(r: number, p: number): (i: number, seen: number) => number {
  const run = p ** r;
  const past = new Float64Array(r + 1); // past[i % (r + 1)]: the chance of a run within i tries
  return (i, seen) => {
    const slot = i % (r + 1);
    past[(i - 1) % (r + 1)] = seen;
    // i - r - 1 falls in the same slot as i, which still holds the value from one round earlier.
    return i < r ? 0 : i === r ? run : (1 - p) * run * (1 - past[slot]);
  };
}

/** The chance that the first run of r alike, of either kind and r of 2 or more, ends exactly at try i. */
function eitherStep(r: number, p: number): (i: number) => number {
  const q = 1 - p;
  const longWin = p ** (r - 1); // the chance that a run just begun goes on to reach r
  const longLoss = q ** (r - 1);
  // The chance that no run has reached r yet and one of that kind began at try i, kept for the last r - 1 tries.
  const winsBegun = new Float64Array(r - 1);
  const lossesBegun = new Float64Array(r - 1);
  let winning = 0; // the chance that no run has reached r yet and the last try was a success
  let losing = 0;
  return (i) => {
    const slot = i % (r - 1);
    // A run that began r - 1 tries ago reaches r now if this try is the same again.
    const wonNow = winsBegun[slot] * longWin;
    const lostNow = lossesBegun[slot] * longLoss;
    const winBegins = i === 1 ? p : losing * p;
    const lossBegins = i === 1 ? q : winning * q;
    winsBegun[slot] = winBegins;
    lossesBegun[slot] = lossBegins;
    winning = Math.max(0, winning * p - wonNow) + winBegins;
    losing = Math.max(0, losing * q - lostNow) + lossBegins;
    return wonNow + lostNow;
  };
}

/** Fewest tries for the chance of a streak of r to reach the target; Infinity when it takes more than 1,000,000. */
export const triesForStreak = (target: number, r: number, p: number, kind: "success" | "either"): number =>
  streakSearch(target, r, p, kind).tries;

// ---------------------------------------------------------------- what count would be unusual

/** Smallest count k for which "k or more" in n tries has a chance of `level` or less; n + 1 when there is none. */
export const binomRareHigh = (n: number, p: number, level: number): number =>
  firstWhole(0, (k) => reaches(level, binomAtLeast(k, n, p), SLACK));

/** Largest count k for which "k or fewer" in n tries has a chance of `level` or less; -1 when there is none. */
export const binomRareLow = (n: number, p: number, level: number): number =>
  firstWhole(0, (k) => !reaches(level, binomAtMost(k, n, p), SLACK)) - 1;
