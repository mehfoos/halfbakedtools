// The "I'm not sure" ranges: how far the answer could move, and which number matters most. No DOM.
import { span } from "./calc.ts";
import { frac, rangeOf, type Chance } from "./state.ts";
import type { UnsureReport } from "./calcs/types.ts";

export interface UnsureInput {
  /** The input's own label, for the "most worth finding out" bars. */
  label: string;
  best: number; range: [number, number];
  /** Whether the answer rises (true) or falls (false) as this number rises. Needed when there can be more than 6. */
  rises?: boolean;
  /** Where the answer turns round, if it does ("exactly k of n" peaks at k/n). */
  turn?: number;
}

/** An input from a chance or amount field, or null when the visitor is sure of it. */
export const unsureInput = (label: string, c: Chance, more: Pick<UnsureInput, "rises" | "turn"> = {}): UnsureInput | null =>
  c.unsure ? { label, best: frac(c), range: rangeOf(c), ...more } : null;

function spread(fn: (values: number[]) => number, inputs: UnsureInput[]): { lo: number; hi: number } {
  if (inputs.length > 6) {
    if (inputs.some((x) => x.rises === undefined)) throw new Error("More than 6 unsure inputs: each needs `rises`");
    // Every input pushes the answer steadily one way, so the extremes are all-down and all-up.
    const all = (up: number) => inputs.map((x) => x.range[(up === 1) === x.rises ? 1 : 0]);
    return span(([up]) => fn(all(up)), [[0, 1]]);
  }
  let turns: number[][] = [];
  if (inputs.some((x) => x.turn !== undefined && x.turn > x.range[0] && x.turn < x.range[1])) {
    turns = [[]];
    for (const x of inputs) {
      const at = x.turn !== undefined && x.turn > x.range[0] && x.turn < x.range[1] ? [...x.range, x.turn] : x.range;
      turns = turns.flatMap((t) => at.map((v) => [...t, v]));
    }
  }
  return span(fn, inputs.map((x) => x.range), turns);
}

/**
 * `fn` gets one value per entry of `inputs` (sure ones included as null are left out: pass only the unsure ones, in
 * order) and returns the answer. Returns undefined when nothing is unsure or the ranges don't move the answer.
 * `format` writes one end of a range; it is also given the other end, to tell the two apart.
 * `max` is the end of the bars' scale: 1 for a chance, left out for other answers.
 */
export function unsureReport(inputs: UnsureInput[], fn: (values: number[]) => number, format: (x: number, other: number) => string, max?: number): UnsureReport | undefined {
  if (!inputs.length) return undefined;
  const { lo, hi } = spread(fn, inputs);
  if (!(hi - lo > 1e-12 * Math.abs(hi))) return undefined;
  const bars = inputs.length < 2 ? [] : inputs.map((x, i) => {
    const one = spread(([v]) => fn(inputs.map((y, j) => (j === i ? v : y.best))), [x]);
    return { label: x.label, from: one.lo, to: one.hi, text: `${format(one.lo, one.hi)} to ${format(one.hi, one.lo)}` };
  }).sort((a, b) => (b.to - b.from) - (a.to - a.from));
  return { inputs: inputs.length, lo: format(lo, hi), hi: format(hi, lo), bars, max: max ?? hi };
}
