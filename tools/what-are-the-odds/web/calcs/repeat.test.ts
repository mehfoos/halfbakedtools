import { test } from "node:test";
import assert from "node:assert/strict";
import { atLeastOnce, binomAtLeast, binomAtMost, binomPmf, triesFor, triesForAtLeast } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import repeat from "./repeat.ts";

test("repeat: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, number> = {
    "repeat-1pc": atLeastOnce(0.01, 100), "repeat-flood": atLeastOnce(0.01, 25), "repeat-checks": atLeastOnce(0.05, 20), "repeat-six": atLeastOnce(1 / 6, 4),
    "repeat-penalties": binomAtLeast(8, 10, 0.7), "repeat-heads": binomPmf(5, 10, 0.5), "repeat-packs": triesFor(0.9, 0.05),
    "repeat-lottery": atLeastOnce(1 / 45057474, 2600), "repeat-series": binomAtLeast(4, 7, 0.6),
  };
  checkExamples(repeat, (e, s, a) => {
    assert.equal(repeat.compute(s).value, want[e.id], e.id);
    assert.equal(a.big, e.id === "repeat-packs" ? `${want[e.id]} tries` : chance(want[e.id]));
  });
});

test("repeat: hand-worked answers", () => {
  const big = (patch: Parameters<typeof stateOf>[1]) => repeat.results(stateOf(repeat, patch)).big;
  assert.equal(big({ p: "50%", n: 2 }), "75%");
  assert.equal(big({ p: "50%", n: 10, ask: "number", k: 5, which: "exactly" }), "25%");   // 252 / 1024
  assert.equal(big({ p: "50%", n: 2, ask: "number", k: 1, which: "most" }), "75%");
  assert.equal(big({ p: "100%", ask: "tries" }), "1 try");
  // A best-of-seven won in 4, 5, 6 or 7 games: the last game is a win, and 3 of those before it are.
  const series = [1, 4, 10, 20].reduce((sum, ways, lost) => sum + ways * 0.6 ** 4 * 0.4 ** lost, 0);
  assert.ok(Math.abs(repeat.compute(stateOf(repeat, { p: "60%", n: 7, ask: "number", k: 4, which: "least" })).value - series) < 1e-12);
});

test("repeat: how many tries, just short of the target and just past it", () => {
  for (const [p, target, need] of [["1%", 0.95, 1], ["1 in 20", 0.9, 1], ["3%", 0.5, 4], ["70%", 0.999, 10]] as const) {
    const s = stateOf(repeat, { p, ask: "tries", target: `${100 * target}%`, need }), v = repeat.compute(s), a = checkAnswer(repeat, s, p);
    assert.equal(v.value, triesForAtLeast(need, target, v.p));
    assert.ok(v.below! < target && v.at! >= target);
    assert.equal(a.guess, null);
    assert.equal(a.blocks.length, need === 1 ? 2 : 1);
  }
  const step = repeat.results(stateOf(repeat, { ask: "tries" })).working[1];
  assert.equal(step, "299 is the first n where it reaches 95%: with 298 tries it is 94.996%, with 299 it is 95.05%.");
  assert.ok(repeat.check!({ ...stateOf(repeat, { p: "0%" }), ask: "tries" }).p);
});

test("repeat: an unsure chance gives the range between its ends, and the peak when it is inside", () => {
  const range = (patch: Parameters<typeof stateOf>[1]) => { const u = repeat.compute(stateOf(repeat, patch)).unsure!; return [u.lo, u.hi]; };
  assert.deepEqual(range({ p: "1% (0.5 to 2)" }), [chance(atLeastOnce(0.005, 100)), chance(atLeastOnce(0.02, 100))]);
  assert.deepEqual(range({ p: "50% (30 to 60)", n: 10, ask: "number", k: 2, which: "most" }), [chance(binomAtMost(2, 10, 0.6)), chance(binomAtMost(2, 10, 0.3))]);
  assert.deepEqual(range({ p: "40% (30 to 80)", n: 10, ask: "number", k: 5, which: "exactly" }), [chance(binomPmf(5, 10, 0.8)), chance(binomPmf(5, 10, 0.5))]);
  assert.deepEqual(range({ p: "1% (0.5 to 2)", ask: "tries" }), ["149 tries", "598 tries"]);
});

test("repeat: near-certain and tiny chances are never rounded to 100% or 0%", () => {
  assert.match(checkAnswer(repeat, stateOf(repeat, { p: "50%", n: 1000 }), "certain").big!, /^more than 99\.9/);
  assert.equal(checkAnswer(repeat, stateOf(repeat, { p: "100%", n: 3 }), "sure").big, "100%");
  assert.equal(checkAnswer(repeat, stateOf(repeat, { p: "0%", n: 3 }), "never").big, "0%");
  checkAnswer(repeat, stateOf(repeat, { p: "1 in 1000000000", n: 1 }), "tiny");
  for (const which of ["exactly", "least", "most"]) for (const k of [0, 400, 1000000]) checkAnswer(repeat, stateOf(repeat, { p: "50%", n: 1000000, ask: "number", k, which }), `${which} ${k}`);
});

test("repeat: the second step of the working", () => {
  const step = (patch: Parameters<typeof stateOf>[1]) => repeat.results(stateOf(repeat, patch)).working[1];
  assert.equal(step({}), "The chance it doesn't happen on any of 100 tries is 99% multiplied together 100 times: 36.6%.");
  assert.equal(step({ p: "50%", n: 10, ask: "number", k: 5, which: "exactly" }), "For j = 5: 24.6%.");
  assert.equal(step({ p: "50%", n: 10, ask: "number", k: 5, which: "least" }), "Adding that up for the counts asked for gives 62.3%.");
});
