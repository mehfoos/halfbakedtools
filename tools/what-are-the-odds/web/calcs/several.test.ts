import { test } from "node:test";
import assert from "node:assert/strict";
import { complement, several as combine } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { chance, pct } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import several from "./several.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1e-12, Math.abs(b)), `${what}: ${a} is not ${b}`);
type Patch = NonNullable<Parameters<typeof stateOf>[1]>;
const items = (...ps: string[]) => ps.map((p, i) => ({ name: `Item ${i + 1}`, p }));

test("several: the defaults and every example agree with calc.ts", () => {
  const plan = combine([0.9, 0.8, 0.85, 0.95]), risks = combine([0.3, 0.2, 0.02, 0.1]), trains = combine([0.9, 0.8, 0.7]);
  const want: Record<string, number> = {
    "several-plan": plan.all, "several-six": combine(Array(6).fill(0.95)).all, "several-backups": combine([0.01, 0.02, 0.03]).all,
    "several-risks": risks.any, "several-rain": 1 - 0.7 * 0.6 * 0.8, "several-trains": trains.dist[2] + trains.dist[3],
    "several-between": plan.dist[2] + plan.dist[3],
  };
  checkExamples(several, (e, s, a) => {
    near(several.compute(s).value, want[e.id], e.id);
    assert.equal(a.big, chance(want[e.id]));
    const d = a.blocks[0];
    assert.equal(d.kind === "dist" && d.points.length, s.items.length + 1);
  });
});

test("several: hand-worked answers", () => {
  const value = (patch: Patch) => several.compute(stateOf(several, patch)).value, two = items("50%", "20%");
  near(value({ items: two }), 0.1); near(value({ items: two, ask: "any" }), 0.6); near(value({ items: two, ask: "none" }), 0.4);
  near(value({ items: two, ask: "number", k: 1, which: "exactly" }), 0.5);
  near(value({ items: two, ask: "number", k: 1, which: "most" }), 0.9);
  near(value({ items: two, ask: "number", k: 1, which: "least" }), 0.6);
});

test("several: the limits that hold whatever the link", () => {
  const line = (patch: Patch) => checkAnswer(several, stateOf(several, patch), JSON.stringify(patch)).lines[1];
  const v = combine([0.9, 0.8, 0.85, 0.95]), says = (lo: number, hi: number) => `If they aren't independent, it could be anywhere from ${chance(lo)} to ${chance(hi)}.`;
  assert.equal(line({}), says(v.allLo, v.allHi));
  assert.equal(line({ ask: "any" }), says(v.anyLo, v.anyHi));
  assert.equal(line({ ask: "none" }), says(complement(v.anyHi), complement(v.anyLo)));
  assert.equal(line({ ask: "number" }), "This figure needs the items to be independent.");
  // 0.7 + 0.2 + 0.1 isn't quite 1 in the computer, but the limits are exactly 0% and 100%.
  assert.match(line({ items: items("70%", "20%", "10%"), ask: "any" }), /from 70% to 100%\.$/);
  assert.match(line({ items: items("70%", "20%", "10%"), ask: "none" }), /from 0% to 30%\.$/);
  assert.match(line({ items: items("30%", "80%", "90%") }), /from 0% to 30%\.$/);
  // Nothing to say when the link can't matter.
  assert.doesNotMatch(textOf(several.results(stateOf(several, { items: items("100%", "40%") }))), /anywhere from/);
  assert.match(several.results(stateOf(several)).working.map((w) => (typeof w === "string" ? w : "text" in w ? w.text : "")).join(" "), new RegExp(`least likely item \\(${pct(v.allHi)}\\), .* most likely item \\(${pct(v.anyLo)}\\)`));
});

test("several: unsure chances move all, any and none, and at least or at most a number of them, but not exactly", () => {
  const list = items("90% (80 to 95)", "50% (40 to 70)", "30%"), run = (ask: string) => several.compute(stateOf(several, { items: list, ask, k: 1 })).unsure;
  const lo = combine([0.8, 0.4, 0.3]), hi = combine([0.95, 0.7, 0.3]);
  for (const ask of ["all", "any"] as const) assert.deepEqual([run(ask)!.lo, run(ask)!.hi, run(ask)!.bars.length], [chance(lo[ask]), chance(hi[ask]), 2]);
  assert.deepEqual([run("none")!.lo, run("none")!.hi], [chance(hi.none), chance(lo.none)]);
  const some = (which: string, k: number, items = list) => several.results(stateOf(several, { items, ask: "number", which, k }));
  const from = (d: number[], k: number) => d.slice(k).reduce((x, y) => x + y, 0), upTo = (d: number[], k: number) => d.slice(0, k + 1).reduce((x, y) => x + y, 0);
  for (const k of [1, 2, 3]) assert.deepEqual([some("least", k).unsure!.lo, some("least", k).unsure!.hi], [chance(from(lo.dist, k)), chance(from(hi.dist, k))]);
  for (const k of [0, 1, 2]) assert.deepEqual([some("most", k).unsure!.lo, some("most", k).unsure!.hi], [chance(upTo(hi.dist, k)), chance(upTo(lo.dist, k))]);
  assert.equal(some("least", 0).unsure, undefined);                                   // certain, whatever the chances
  const no = "A range isn't worked out for “exactly”. Choose “at least” or “at most” to see one.";
  assert.equal(some("exactly", 1).unsure, undefined); assert.ok(some("exactly", 1).lines.includes(no));
  assert.ok(!some("exactly", 1, items("90%", "50%")).lines.includes(no)); assert.ok(!some("least", 1).lines.includes(no));
  assert.match(some("least", 1).lines[1], /^This figure needs/);
  assert.match(several.results(stateOf(several, { items: list, ask: "all" })).lines[1], / \(using your best guesses\)\.$/);
  assert.equal(run("all")!.bars[0].label, "Item 2");   // widest first
  // Twenty at once, more than can be tried in every combination.
  for (const ask of ["all", "any", "none"]) {
    const s = stateOf(several, { items: items(...Array(20).fill("50% (40 to 100)")), ask }), a = checkAnswer(several, s, ask), low = combine(Array(20).fill(0.4));
    assert.equal(a.unsure!.bars.length, 20);
    assert.deepEqual([a.unsure!.lo, a.unsure!.hi], ask === "all" ? [chance(low.all), "100%"] : ask === "any" ? [chance(low.any), "100%"] : ["0%", chance(low.none)]);
  }
});

test("several: certain and impossible items", () => {
  const big = (patch: Patch) => checkAnswer(several, stateOf(several, patch), JSON.stringify(patch)).big;
  const mixed = items("100%", "0%", "30%");
  for (const [ask, want] of [["all", "0%"], ["any", "100%"], ["none", "0%"]]) assert.equal(big({ items: mixed, ask }), want);
  for (const [k, which, want] of [[0, "exactly", "0%"], [1, "least", "100%"], [3, "least", "0%"], [2, "most", "100%"], [2, "exactly", "30%"], [0, "least", "100%"]]) assert.equal(big({ items: mixed, ask: "number", k, which }), want, `${which} ${k}`);
  assert.equal(big({ items: items("100%", "100%") }), "100%");
  assert.equal(big({ items: items("0%", "0%"), ask: "none" }), "100%");
  // Twenty very likely ones: nearly certain, never written as 100%, and twenty very unlikely ones never as 0%.
  const twenty = Array(20).fill("99%"), rare = Array(20).fill("1 in 1000000");
  assert.match(big({ items: items(...twenty), ask: "any" })!, /^more than 99\.9/);
  assert.match(big({ items: items(...twenty), ask: "number", k: 1, which: "least" })!, /^more than 99\.9/);
  assert.match(big({ items: items(...rare) })!, /^less than/);
});

test("several: the count can't be more than the number of items, and each kind of question has its trap", () => {
  assert.equal(several.check!({ ...stateOf(several), ask: "number", k: 5 }).k, "This can't be more than the number of items, 4.");
  assert.deepEqual(several.check!({ ...stateOf(several), k: 5 }), {});
  const traps = calculatorText("several").guess!.traps;
  for (const ask of ["all", "any", "none", "number"]) assert.equal(several.results(stateOf(several, { ask })).guess!.trap, traps[ask === "none" ? "any" : ask]);
});

test("several: between two counts", () => {
  const run = (patch: Patch) => { const s = stateOf(several, { ask: "number", which: "between", ...patch }); return { v: several.compute(s), a: checkAnswer(several, s, JSON.stringify(patch)) }; };
  const plan = combine([0.9, 0.8, 0.85, 0.95]), { v, a } = run({});
  near(v.value, plan.dist[2] + plan.dist[3]);
  assert.deepEqual(a.lines.slice(0, 3), ["Chance that between 2 and 3 of the 4 happen.", "Both 2 and 3 are included.", "This figure needs the items to be independent."]);
  assert.equal(a.working[1], "Adding those up for counts from 2 to 3 gives 41.3%.");
  const d = a.blocks[0]; assert.ok(d.kind === "dist"); assert.deepEqual(d.ask, [2, 3]);
  const same = run({ lo: 2, hi: 2 }).a, exactly = run({ which: "exactly", k: 2 }).a; assert.deepEqual([same.big, same.lines, same.working], [exactly.big, exactly.lines, exactly.working]);
  assert.equal(run({ lo: 0, hi: 4 }).a.big, "100%"); assert.equal(run({ items: items("100%", "0%", "30%"), lo: 1, hi: 2 }).a.big, "100%"); assert.equal(run({ items: items("0%", "0%", "30%"), lo: 2, hi: 3 }).a.big, "0%");
  const wrong = (patch: object) => several.check!({ ...stateOf(several), ask: "number", which: "between", ...patch });
  assert.deepEqual(wrong({ lo: 3, hi: 2 }), { hi: "This can't be less than the \"from\" figure, 3." }); assert.deepEqual(wrong({ lo: 3, hi: 5 }), { hi: "This can't be more than the number of items, 4." });
});

test("several: between, with unsure chances: the extremes are at the ends of the ranges, up to six of them", () => {
  const range = (n: number) => several.results(stateOf(several, { items: items(...Array(n).fill("50% (20 to 90)")), ask: "number", which: "between", lo: 1, hi: 2 }));
  // Every mixture of low, middle and high chances stays within the range given.
  const u = range(3).unsure!, tried = [0.2, 0.5, 0.9].flatMap((a) => [0.2, 0.4, 0.9].flatMap((b) => [0.2, 0.7, 0.9].map((c) => { const { dist } = combine([a, b, c]); return dist[1] + dist[2]; })));
  assert.deepEqual([u.lo, u.hi], [chance(Math.min(...tried)), chance(Math.max(...tried))]);
  assert.equal(range(6).unsure!.bars.length, 6);
  const seven = range(7); assert.equal(seven.unsure, undefined);
  assert.equal(seven.lines.at(-1), "A range isn't worked out for “between” when you're not sure of more than 6 numbers. Choose “at least” or “at most” to see one.");
});
