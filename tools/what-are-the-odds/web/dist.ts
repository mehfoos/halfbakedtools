// Helpers that turn calc.ts functions into chart data: which counts to show, and where to sample a curve. No DOM.
import { pct, whole } from "./format.ts";
import type { DistBlock } from "./calcs/types.ts";

const MAX_BARS = 60;        // more than this and the bars become one filled shape
const SEEN = 0.004;         // a bar under this share of the tallest is too short to see

/** The largest whole x in [a, b] for which `ok` holds, given that it holds at a and stops holding at most once. */
function lastOk(a: number, b: number, ok: (x: number) => boolean): number {
  let step = 1, lo = a;
  while (lo + step <= b && ok(lo + step)) { lo += step; step *= 2; }
  let hi = Math.min(b + 1, lo + step);
  while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (ok(m)) lo = m; else hi = m; }
  return lo;
}

export interface DistOptions {
  /** Chance of exactly j, from calc.ts. It must rise to one peak and fall again. */
  pmf: (j: number) => number;
  /** The likeliest count, or the two that tie, from calc.ts. */
  likeliest: number[];
  /** Smallest possible count, when it isn't 0. */
  min?: number;
  /** Largest possible count, when there is one. */
  max?: number;
  /** Show every count from `min` to `max`, for chances that can rise to more than one peak. */
  all?: boolean;
  /** The counts asked for, both ends included; null when none in particular. Infinity is allowed. */
  ask: [number, number] | null;
  /** A count, or several, that should be in view if it reasonably can be (the visitor's own). */
  own?: number | number[];
  xLabel: string;
  /** What is counted along the bottom, when "count" isn't the word for it: "total". */
  what?: string;
  /** Whether a chance of 0 or 100% at a count is really that, such as a count that can't happen. Without it, 0 reads "less than ...". */
  exact?: (j: number) => boolean;
}

/** A bar chart of how likely each count is. Shows every count up to 60 of them, otherwise the stretch that is visible. */
export function distribution({ pmf, likeliest, min = 0, max = Infinity, all = false, ask, own, xLabel, what = "count", exact = () => false }: DistOptions): DistBlock {
  let from = min, to = max;
  if (!all && max - min > MAX_BARS) {
    const peak = likeliest[0], visible = (j: number) => pmf(j) >= SEEN * pmf(peak);
    to = lastOk(peak, Number.isFinite(max) ? max : Number.MAX_SAFE_INTEGER / 4, visible);
    from = peak - lastOk(0, peak - min, (d) => visible(peak - d));
    // The nearest first, so that one far out can't keep the others from view.
    for (const x of [own ?? []].flat().sort((p, q) => Math.abs(p - peak) - Math.abs(q - peak))) {
      const a = Math.min(from, x), b = Math.max(to, x);
      if (b - a < Math.max(MAX_BARS, 2 * (to - from + 1))) { from = a; to = b; }
    }
  }
  const n = to - from + 1, area = n > MAX_BARS, at = new Set<number>();
  if (area) {
    for (const j of likeliest) at.add(j);
    for (let i = 0; i <= 240; i++) at.add(from + Math.round((n - 1) * i / 240));
    for (const j of ask ?? []) for (const x of [j - 1, j, j + 1]) if (x >= from && x <= to) at.add(x);
  } else for (let j = from; j <= to; j++) at.add(j);
  const points = [...at].sort((a, b) => a - b).map((j): [number, number] => [j, pmf(j)]);
  const top = pct(pmf(likeliest[0]), exact(likeliest[0])), cut = from > min || to < max, Whats = `${what[0].toUpperCase()}${what.slice(1)}s`;
  return {
    kind: "dist", points, area, ask, xLabel, exact,
    caption: cut ? `${Whats} from ${whole(from)} to ${whole(to)} shown; the rest are too unlikely to see.` : "",
    text: `Chart of the chance of each ${what}. ${points.length <= 12 ? points.map(([j, p]) => `${j}: ${pct(p, exact(j))}`).join("; ") : `${likeliest.length > 4 ? `${likeliest.length} ${what}s tie as the likeliest, at ${top} each` : likeliest.length > 1 ? `The likeliest are ${likeliest.map(whole).join(" and ")}, at ${top} each` : `The likeliest is ${whole(likeliest[0])}, at ${top}`}. ${Whats} from ${whole(from)} to ${whole(to)} are shown`}.`,
  };
}

/** x values from 0 to `end` for drawing a curve: even steps, plus closer ones across [lo, hi] where it is steep or narrow. */
export function sample(end: number, lo = 0, hi = end, steps = 160): number[] {
  const at = new Set<number>([0, end, lo, hi]), wide = hi - lo;
  for (let i = 1; i < steps; i++) at.add(end * i / steps);
  if (wide > 0 && wide < end) for (let i = 0; i <= steps; i++) { const x = lo - wide + 3 * wide * i / steps; if (x > 0 && x < end) at.add(x); }
  return [...at].filter((x) => x >= 0 && x <= end).sort((a, b) => a - b);
}

/** Up to `steps` whole numbers from `a` to `b`, both included. */
export const wholeSteps = (a: number, b: number, steps = 160): number[] =>
  [...new Set(Array.from({ length: Math.min(steps, b - a) + 1 }, (_, i) => a + Math.round((b - a) * i / Math.max(1, Math.min(steps, b - a)))))];

/** The next round figure at or above x, for the end of an axis. `steps`: which multiples of a power of ten count as round. */
export function roundUp(x: number, steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]): number {
  if (!(x > 0)) return 1;
  const e = 10 ** Math.floor(Math.log10(x));
  return steps.map((m) => Number((m * e).toPrecision(12))).find((m) => m >= x * (1 - 1e-12))!;
}
