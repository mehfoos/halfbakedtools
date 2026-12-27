// Dice totals and collecting a full set: pure calculation code, exported through calc.ts.
// `reaches` is only used when a function is called, so importing it from calc.ts (which exports this file) is safe.
import { reaches } from "./calc.ts";

// ---------------------------------------------------------------- dice

/** Dice as [how many, sides]. */
export type DiceGroup = [count: number, sides: number];
/** The chance of each whole number from `min` up. */
export interface WholeDist { min: number; dist: number[] }

/** Chance of each total: `dist[i]` is for the total `min + i`, `min` being the number of dice. Adds one dice at a time. */
export function diceDist(groups: DiceGroup[]): WholeDist {
  let dist = [1];
  let min = 0;
  for (const [count, sides] of groups) {
    for (let c = 0; c < count; c++) {
      const next = new Array<number>(dist.length + sides - 1).fill(0);
      for (let i = 0; i < dist.length; i++) for (let f = 0; f < sides; f++) next[i + f] += dist[i];
      dist = next.map((x) => x / sides);
      min++;
    }
  }
  return { min, dist };
}

const facesOf = (groups: DiceGroup[]) => groups.map(([, sides]) => sides);

/** Chance that the highest single roll is x, for x from 1 to the most sides. */
export function diceHighDist(groups: DiceGroup[]): WholeDist {
  const atMost = (x: number) => groups.reduce((p, [count, sides]) => p * (Math.min(x, sides) / sides) ** count, 1);
  return { min: 1, dist: Array.from({ length: Math.max(...facesOf(groups)) }, (_, i) => atMost(i + 1) - atMost(i)) };
}

/** Chance that the lowest single roll is x, for x from 1 to the fewest sides. */
export function diceLowDist(groups: DiceGroup[]): WholeDist {
  const atLeast = (x: number) => groups.reduce((p, [count, sides]) => p * (Math.max(0, sides - x + 1) / sides) ** count, 1);
  return { min: 1, dist: Array.from({ length: Math.min(...facesOf(groups)) }, (_, i) => atLeast(i + 1) - atLeast(i + 2)) };
}

/** Average total. */
export const diceMean = (groups: DiceGroup[]): number => groups.reduce((s, [count, sides]) => s + (count * (sides + 1)) / 2, 0);
/** Standard deviation of the total. */
export const diceSd = (groups: DiceGroup[]): number => Math.sqrt(groups.reduce((s, [count, sides]) => s + (count * (sides * sides - 1)) / 12, 0));
/** How many equally likely ways the dice can land. */
export const diceWays = (groups: DiceGroup[]): number => groups.reduce((w, [count, sides]) => w * sides ** count, 1);
/** How many of `ways` equally likely ways have this chance between them. */
export const waysWith = (chance: number, ways: number): number => Math.round(chance * ways);

/**
 * Chance of a number from lo to hi, both included. Exactly 0 or 1 when none, or all, of the possible numbers are in the
 * range; a chance above a half is taken from what lies outside it, so that it keeps its digits close to 1.
 */
export function distBetween({ min, dist }: WholeDist, lo: number, hi: number): number {
  let inside = 0;
  let outside = 0;
  dist.forEach((p, i) => { if (min + i >= lo && min + i <= hi) inside += p; else outside += p; });
  return inside > 0.5 ? 1 - outside : inside;
}

// ---------------------------------------------------------------- collecting a set

const MOST_PICKS = 2_000_000;
const TINY = 1e-300;   // a state less likely than this is dropped: it can't matter, and such numbers are very slow to work with

/** Chance of holding 0, 1, ..., m different kinds after n picks, each equally likely to be any of m kinds. */
export function distinctDist(n: number, m: number): number[] {
  const p = new Array<number>(m + 1).fill(0);
  p[0] = 1;
  let low = 0;
  for (let i = 1; i <= n; i++) {
    for (let j = Math.min(i, m); j > low; j--) p[j] = (p[j] * j) / m + (p[j - 1] * (m - j + 1)) / m;
    p[low] *= low / m;
    while (low < m && p[low] < TINY) p[low++] = 0;
    if (p[m] > 0.5 && p[m - 1] < 1e-16) break;   // the whole set is held, as near as a number can say
  }
  return p;
}

/** Average number of different kinds held, from `distinctDist`. */
export const distinctMean = (dist: number[]): number => dist.reduce((s, p, j) => s + j * p, 0);

/** The chance of having what is wanted after each number of picks, worked out one pick at a time and only as far as asked. */
export interface SetCurve { at(n: number): number; /** Fewest picks for the chance to reach the target. */ picks(target: number): number }

/** `step` makes one more pick and returns the chance after it. `sure`: one pick is always enough. */
function curveOf(step: () => number, sure: boolean): SetCurve {
  const chances = [0];
  let done = false;
  const at = (n: number): number => {
    while (!done && chances.length <= n) {
      const x = step();
      chances.push(x);
      done = x >= 1 - 1e-15;
    }
    return chances[Math.min(n, chances.length - 1)];
  };
  return {
    at,
    picks(target) {
      if (target >= 1) return sure ? 1 : Infinity;
      for (let n = 0; n <= MOST_PICKS; n++) if (reaches(at(n), target)) return n;
      return Infinity;
    },
  };
}
/** A chance from the running sum of what has got there and the sum of what hasn't: whichever is smaller has the digits. */
const chanceFrom = (got: number, rest: number): number => (rest < 0.5 ? 1 - rest : got);

/** Having at least k different kinds of m, all equally likely. */
export function setCurve(m: number, k: number): SetCurve {
  const p = new Float64Array(k);   // the chance of holding j kinds, for j below k
  p[0] = 1;
  let got = 0;
  let low = 0;
  let n = 0;
  return curveOf(() => {
    n++;
    got += (p[k - 1] * (m - k + 1)) / m;
    let rest = 0;
    for (let j = Math.min(n, k - 1); j > low; j--) rest += p[j] = (p[j] * j + p[j - 1] * (m - j + 1)) / m;
    rest += p[low] *= low / m;
    while (low < k - 1 && p[low] < TINY) p[low++] = 0;
    return chanceFrom(got, rest);
  }, k === 1);
}

/** Chance per pick of one particular common kind and of one particular rare kind. */
export function rareChances(m1: number, m2: number, ratio: number): { common: number; rare: number } {
  const common = 1 / (m1 + m2 * ratio);
  return { common, rare: ratio * common };
}

/** Having the whole set of m1 common and m2 rare kinds, each rare kind turning up `ratio` times as often as a common one. */
export function setCurveRare(m1: number, m2: number, ratio: number): SetCurve {
  const { common: p1, rare: p2 } = rareChances(m1, m2, ratio);
  const wide = m2 + 1;
  const p = new Float64Array((m1 + 1) * wide);   // the chance of holding i common and j rare kinds is at i * wide + j
  p[0] = 1;
  const last = p.length - 1;
  let row = 0;   // rows below this one are empty for good
  return curveOf(() => {
    let rest = 0;
    let used = false;   // whether the lowest row still holds anything
    for (let i = m1; i >= row; i--) {
      used = false;
      for (let j = m2; j >= 0; j--) {
        const at = i * wide + j;
        let x = at === last ? p[at] : p[at] * (i * p1 + j * p2);
        if (i > 0) x += p[at - wide] * (m1 - i + 1) * p1;
        if (j > 0) x += p[at - 1] * (m2 - j + 1) * p2;
        if (x < TINY) x = 0;
        else used = true;
        p[at] = x;
        if (at !== last) rest += x;
      }
    }
    if (!used && row < m1) row++;
    return chanceFrom(p[last], rest);
  }, m1 + m2 === 1);
}

/** Chance of at least k different kinds of m after n picks. */
export const setChance = (n: number, m: number, k: number): number => setCurve(m, k).at(n);
/** Fewest picks for the chance of at least k kinds of m to reach `target`; Infinity past 2,000,000. */
export const setPicksFor = (target: number, m: number, k: number): number => setCurve(m, k).picks(target);
/** Chance of the whole set of m1 common and m2 rare kinds after n picks. */
export const setChanceRare = (n: number, m1: number, m2: number, ratio: number): number => setCurveRare(m1, m2, ratio).at(n);
/** Fewest picks for the chance of that whole set to reach `target`; Infinity past 2,000,000. */
export const setPicksForRare = (target: number, m1: number, m2: number, ratio: number): number => setCurveRare(m1, m2, ratio).picks(target);

/** Average number of picks to hold k different kinds of m. */
export function setMean(m: number, k: number): number {
  let sum = 0;
  for (let i = 1; i <= k; i++) sum += m / (m - i + 1);
  return sum;
}
/** Standard deviation of that number. */
export function setSd(m: number, k: number): number {
  let sum = 0;
  for (let i = 1; i <= k; i++) sum += ((i - 1) * m) / (m - i + 1) ** 2;
  return Math.sqrt(sum);
}
/** Average number of picks for the whole set of m1 common and m2 rare kinds, working back from the full set. */
export function setMeanRare(m1: number, m2: number, ratio: number): number {
  const { common, rare } = rareChances(m1, m2, ratio);
  let above: number[] = [];   // the averages with one more common kind in hand
  for (let i = m1; i >= 0; i--) {
    const now = new Array<number>(m2 + 1).fill(0);
    for (let j = m2; j >= 0; j--) {
      const a = (m1 - i) * common;
      const b = (m2 - j) * rare;
      if (a + b > 0) now[j] = (1 + (a > 0 ? a * above[j] : 0) + (b > 0 ? b * now[j + 1] : 0)) / (a + b);
    }
    above = now;
  }
  return above[0];
}
