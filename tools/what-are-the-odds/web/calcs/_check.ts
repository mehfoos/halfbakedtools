// For the tests of a calculator (calcs/<id>.test.ts): runs its defaults and every one of its examples without a page.
import assert from "node:assert/strict";
import { EXAMPLES, type Example } from "../content.ts";
import { withPatch, type Patch, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

/** A valid state from a patch such as { p: "5%", n: 20 }. */
export function stateOf(calc: Calculator, patch: Record<string, Patch> = {}): State {
  const s = withPatch(calc.fields, patch);
  calc.fix?.(s);
  assert.deepEqual(calc.check?.(s) ?? {}, {}, "the state breaks the calculator's own check");
  return s;
}
/** Every piece of text in a value, however deep. */
function strings(x: unknown): string[] {
  if (typeof x === "string") return [x];
  return x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];
}
function numbers(x: unknown, path = ""): [string, number][] {
  if (typeof x === "number") return [[path, x]];
  return x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => numbers(v, `${path}.${k}`)) : [];
}
/** All the text of an answer, for looking for a sentence or a number in it. */
export const textOf = (a: Answer): string => strings(a).join("\n");

export function checkAnswer(calc: Calculator, state: State, name: string): Answer {
  const a = calc.results(state), all = textOf(a);
  // With no answer to give (`none`), compute() may hold NaN.
  if (!a.none) for (const [path, x] of numbers(calc.compute(state))) assert.ok(Number.isFinite(x), `${name}: compute()${path} is ${x}`);
  assert.doesNotMatch(all, /NaN|undefined|Infinity|\bNA\b|TODO|[{}]|\[object/, name);
  assert.ok(a.none || a.big || a.blocks.length, `${name}: says nothing`);
  for (const b of a.blocks) {
    if (b.kind === "dist" || b.kind === "line") for (const [x, y] of b.points) assert.ok(Number.isFinite(x) && y >= 0 && y <= 1, `${name}: ${b.kind} chart at ${x}: ${y}`);
    if (b.kind === "bars") for (const r of b.rows) assert.ok((r.from ?? 0) >= 0 && r.to <= b.max * (1 + 1e-9), `${name}: bar "${r.label}" runs off its scale`);
    if (b.kind === "dist" || b.kind === "line" || b.kind === "density") { assert.ok(b.text, `${name}: ${b.kind} chart needs a text alternative`); if ("tip" in b) for (const x of [0, b.xMax / 3, b.xMax]) assert.doesNotMatch(b.tip?.(x) ?? "", /NaN|undefined|\bNA\b/, name); }
  }
  return a;
}
/** Checks the defaults and every example, and hands each to `more` for comparison with calc.ts. */
export function checkExamples(calc: Calculator, more?: (e: Example, state: State, answer: Answer) => void) {
  checkAnswer(calc, stateOf(calc), "defaults");
  const all = EXAMPLES.filter((e) => e.calculator === calc.id);
  assert.ok(all.length > 0);
  for (const e of all) { const s = stateOf(calc, e.state); more?.(e, s, checkAnswer(calc, s, e.id)); }
}
