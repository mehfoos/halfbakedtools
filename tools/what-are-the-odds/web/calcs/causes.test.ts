import { test } from "node:test";
import assert from "node:assert/strict";
import { causes as shareOut } from "../calc.ts";
import { pct } from "../format.ts";
import { decode, encode, queryText, type State } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import causes from "./causes.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1e-3, Math.abs(b)), `${what}: ${a} is not ${b}`);
const two = (a: [number, ...string[]], b: [number, ...string[]]) => [a, b].map(([common, ...fit], i) => ({ name: "AB"[i], common, fit }));

test("causes: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number[], number[], RegExp]> = {
    "causes-car": [[50, 15, 25, 10], [0.95, 0.8, 0.02, 0.3], /^Most likely: A flat battery, 75%$/],
    "causes-monty": [[1, 1, 1], [0.5, 1, 0], /^Most likely: The car is behind door 2, 67%$/],
    "causes-monty-random": [[1, 1, 1], [0.5, 0.5, 0], /^Equally likely: “The car is behind door 1, your pick” and “The car is behind door 2”, 50% each$/],
    "causes-machines": [[60, 30, 10], [0.01, 0.02, 0.05], /^Equally likely: “Machine A .*” and “Machine B .*”, 35% each$/],
  };
  checkExamples(causes, (e, s, a) => {
    const [weights, fits, big] = want[e.id], v = causes.compute(s), all = weights.reduce((x, y) => x + y), products = weights.map((w, i) => (w / all) * fits[i]);
    shareOut(weights, [fits]).forEach((x, i) => near(v.after[i], x, `${e.id} after`));
    weights.forEach((w, i) => { near(v.before[i], w / all, `${e.id} before`); near(v.products[i], products[i], `${e.id} product`); });
    near(v.total, products.reduce((x, y) => x + y), `${e.id} total`);
    assert.match(a.big!, big);
    const t = a.blocks[0]; assert.ok(t.kind === "table");
    const bars = t.rows.map((r) => (r[2] as { bar: number }).bar);
    assert.deepEqual(bars, [...bars].sort((x, y) => y - x), "largest first");
  });
});

test("causes: the front runner is named only when what was seen moves the lead to another", () => {
  const said = (patch: Parameters<typeof stateOf>[1]) => causes.results(stateOf(causes, patch)).blocks.flatMap((b) => (b.kind === "p" ? [b.text] : []));
  assert.deepEqual(said({}), []);
  assert.deepEqual(said({ causes: two([80, "1%"], [20, "90%"]) }), ["Before what you saw, “A” was the front runner at 80%."]);
  assert.deepEqual(said({ causes: two([50, "1%"], [50, "90%"]) }), []);        // level beforehand: there was no front runner
  assert.deepEqual(said({ causes: two([80, "10%"], [20, "40%"]) }), []);       // level afterwards: it still shares the lead
  assert.match(causes.results(stateOf(causes, { causes: two([80, "10%"], [20, "40%"]) })).big!, /^Equally likely: “A” and “B”, 50% each$/);
});

test("causes: several things seen multiply together", () => {
  const s = stateOf(causes, { saw: ["x", "y", "z"], causes: two([3, "50%", "1 in 5", "100%"], [1, "90%", "40%", "10%"]) }), v = causes.compute(s), a = checkAnswer(causes, s, "three");
  shareOut([3, 1], [[0.5, 0.9], [0.2, 0.4], [1, 0.1]]).forEach((x, i) => near(v.after[i], x));
  const t = a.working[0]; assert.ok(typeof t !== "string" && t.kind === "table");
  assert.equal(t.rows[0][2], "50% × 20% × 100%");
  assert.equal(a.guess!.lead, "“x”, “y” and “z”");
});

test("causes: figures of 0", () => {
  const none = causes.results(stateOf(causes, { causes: two([1, "0%"], [1, "0%"]) }));
  assert.equal(none.none, "None of the explanations could produce what you saw. Check the figures, or add an explanation.");
  assert.equal(checkAnswer(causes, stateOf(causes, { causes: two([1, "0%"], [5, "3%"]) }), "only one").big, "Most likely: B, 100%");
  const close = checkAnswer(causes, stateOf(causes, { causes: two([1e-9, "0.0000001%"], [1e9, "100%"]) }), "nearly");
  assert.equal(close.big, "Most likely: B, more than 99.9999%");
  assert.deepEqual(Object.keys(causes.check!(stateOf(causes, {}))), []);
  const zero = stateOf(causes); for (const c of zero.causes) c.common = 0;
  assert.deepEqual(Object.keys(causes.check!(zero)), ["causes.0.common"]);
});

test("causes: every explanation has one figure for each thing seen, and the address keeps them", () => {
  const s: State = stateOf(causes); s.saw.push("It clicks"); causes.fix!(s);
  assert.deepEqual(s.causes.map((c: { fit: { v: number | null }[] }) => c.fit.map((f) => f.v)), [[95, null], [80, null], [2, null], [30, null]]);
  for (const c of s.causes) c.fit[1].v = 0;
  assert.deepEqual(decode(causes.fields, queryText(encode(causes.fields, s))), s);
  s.saw.pop(); causes.fix!(s);
  assert.deepEqual(s, stateOf(causes));
});

test("causes: eight explanations, no names", () => {
  const a = checkAnswer(causes, stateOf(causes, { saw: [""], causes: Array.from({ length: 8 }, (_, i) => ({ common: i + 1, fit: ["10%"] })) }), "eight");
  assert.equal(a.big, `Most likely: Explanation 8, ${pct(8 / 36)}`);
  assert.equal(a.guess!.lead, undefined);
});
