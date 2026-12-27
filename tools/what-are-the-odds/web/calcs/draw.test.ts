import { test } from "node:test";
import assert from "node:assert/strict";
import { binomAtLeast, binomBetween, binomPmf, hyperAtLeast, hyperAtMost, hyperBetween, hyperPmf } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import draw from "./draw.ts";

type Patch = NonNullable<Parameters<typeof stateOf>[1]>;

test("draw: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [value: number, putBack: number, mean: number]> = {
    "draw-batch": [hyperPmf(0, 200, 10, 20), binomPmf(0, 20, 0.05), 1], "draw-lottery": [hyperPmf(6, 59, 6, 6), binomPmf(6, 6, 6 / 59), 36 / 59], "draw-lottery3": [hyperPmf(3, 59, 6, 6), binomPmf(3, 6, 6 / 59), 36 / 59],
    "draw-ace": [hyperAtLeast(1, 52, 4, 5), binomAtLeast(1, 5, 4 / 52), 20 / 52], "draw-raffle": [hyperAtLeast(1, 200, 5, 3), binomAtLeast(1, 3, 0.025), 0.075],
    "draw-between": [hyperBetween(1, 2, 52, 4, 5), binomBetween(1, 2, 5, 4 / 52), 20 / 52],
  };
  checkExamples(draw, (e, s, a) => {
    const v = draw.compute(s);
    if (e.id === "draw-sample") { assert.equal(v.value, 51); assert.equal(a.big, "51 draws"); return; }
    assert.deepEqual([v.value, v.putBack, v.mean], want[e.id], e.id);
    assert.equal(a.big, chance(want[e.id][0]));
  });
  assert.match(draw.results(stateOf(draw, { name: "Your numbers", N: 59, K: 6, n: 6, ask: "number", k: 6, which: "exactly" })).big!, /\(1 in 45,057,474\)$/);
});

test("draw: hand-worked answers", () => {
  // Two drawn from two red and two blue: none red 1 of 6, one 4 of 6, both 1 of 6.
  const value = (patch: Patch) => draw.results(stateOf(draw, { N: 4, K: 2, n: 2, ...patch })).big;
  assert.equal(value({ ask: "none" }), "17%"); assert.equal(value({ ask: "any" }), "83%");
  assert.equal(value({ ask: "number", k: 1, which: "exactly" }), "67%");
  assert.equal(value({ ask: "number", k: 1, which: "most" }), "83%");
  assert.equal(value({ ask: "number", k: 2, which: "least" }), "17%");
});

test("draw: certain and impossible draws are written as exactly that", () => {
  const big = (patch: Patch) => checkAnswer(draw, stateOf(draw, patch), JSON.stringify(patch)).big;
  assert.equal(big({ K: 0 }), "100%"); assert.equal(big({ K: 0, ask: "any" }), "0%");
  assert.equal(big({ K: 200 }), "0%"); assert.equal(big({ K: 200, ask: "any" }), "100%");
  assert.equal(big({ n: 200, ask: "number", k: 10, which: "exactly" }), "100%");      // the whole pool is drawn
  assert.equal(big({ n: 195, ask: "number", k: 5, which: "least" }), "100%");         // only 5 are left behind
  assert.equal(big({ n: 20, ask: "number", k: 11, which: "least" }), "0%");           // there are only 10
  assert.equal(big({ N: 1, K: 1, n: 1, ask: "any" }), "100%");
  const back = draw.results(stateOf(draw, { n: 200, ask: "any" })).lines[2];
  assert.match(back, /the answer would be 99\.99\d*%\.$/);                            // with putting back it isn't certain
});

test("draw: the largest pools and draws", () => {
  for (const [N, K, n] of [[1e9, 5e8, 1e6], [1e9, 1, 1], [1e9, 1e9, 1e6], [1e9, 1, 1e6], [1e6, 1e6 - 1, 1e6]])
    for (const patch of [{ ask: "none" }, { ask: "any" }, ...["exactly", "least", "most"].flatMap((which) => [0, 1, Math.floor(n / 2), n].map((k) => ({ ask: "number", k, which })))]) checkAnswer(draw, stateOf(draw, { N, K, n, ...patch }), `${N} ${K} ${n} ${JSON.stringify(patch)}`);
  assert.equal(draw.compute(stateOf(draw, { N: 1e9, K: 5e8, n: 1e6, ask: "number", k: 499000, which: "most" })).value, hyperAtMost(499000, 1e9, 5e8, 1e6));
});

test("draw: no more can be marked, drawn or asked for than there are", () => {
  const wrong = (patch: Patch) => Object.keys(draw.check!({ ...stateOf(draw), ...patch }));
  assert.deepEqual(wrong({ K: 201 }), ["K"]); assert.deepEqual(wrong({ n: 201 }), ["n"]);
  assert.deepEqual(wrong({ ask: "number", k: 21 }), ["k"]); assert.deepEqual(wrong({ k: 21 }), []);
});

test("draw: between two counts", () => {
  const run = (patch: Patch) => { const s = stateOf(draw, { name: "Aces", N: 52, K: 4, n: 5, ask: "number", which: "between", ...patch }); return { v: draw.compute(s), a: checkAnswer(draw, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  assert.equal(v.value.toFixed(4), "0.3394"); assert.ok(Math.abs(v.value - hyperPmf(1, 52, 4, 5) - hyperPmf(2, 52, 4, 5)) < 1e-15);
  assert.deepEqual(a.lines.slice(0, 2), ["Chance that between 1 and 2 of the 5 drawn are among the 4 “Aces”.", "Both 1 and 2 are included."]);
  assert.equal(a.working[2], "Dividing gives the chance for each j; adding those for j from 1 to 2 gives 33.9%.");
  const d = a.blocks[0]; assert.ok(d.kind === "dist"); assert.deepEqual(d.ask, [1, 2]);
  const same = run({ lo: 1, hi: 1 }).a, exactly = run({ which: "exactly", k: 1 }).a; assert.deepEqual([same.big, same.lines, same.working], [exactly.big, exactly.lines, exactly.working]);
  assert.equal(run({ lo: 0, hi: 5 }).a.big, "100%"); assert.equal(run({ lo: 0, hi: 4 }).a.big, "100%"); assert.equal(run({ K: 0, lo: 1, hi: 5 }).a.big, "0%");
  run({ N: 1e9, K: 5e8, n: 1e6, lo: 499000, hi: 501000 }); run({ N: 1e9, K: 5e8, n: 1e6, lo: 0, hi: 1 });
  const wrong = (patch: object) => draw.check!({ ...stateOf(draw), ask: "number", which: "between", ...patch });
  assert.deepEqual(wrong({ lo: 3, hi: 2 }), { hi: "This can't be less than the \"from\" figure, 3." }); assert.deepEqual(wrong({ lo: 3, hi: 21 }), { hi: "This can't be more than the number drawn, 20." });
});

test("draw: how many to draw", () => {
  const run = (patch: Patch) => { const s = stateOf(draw, { ask: "draws", ...patch }); return { v: draw.compute(s), a: checkAnswer(draw, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  assert.deepEqual([v.value, v.draws!.at.toFixed(4), v.draws!.below.toFixed(4)], [51, "0.9514", "0.9479"]);
  assert.deepEqual(a.lines, ["For a 95% chance of at least 1 of “Faulty parts” from a pool of 200 holding 10.", "Drawing 51 gives 95.14%. Drawing 50 gives 94.79%."]);
  assert.deepEqual(a.working, ["The chance of at least 1 rises with every extra draw.", "51 is the first number of draws where it reaches 95%: with 50 draws it is 94.79%, with 51 it is 95.14%."]);
  assert.equal(a.guess, null);
  assert.deepEqual(run({ N: 10, K: 10 }).a.lines[1], "Drawing 1 gives 100%."); assert.equal(run({ N: 10, K: 10 }).a.big, "1 draw");
  const whole = run({ N: 20, K: 4, need: 4 }).a; assert.deepEqual([whole.big, whole.lines[1], whole.lines[2]], ["20 draws", "Drawing 20 gives 100%. Drawing 19 gives 80%.", "That is the whole pool."]);
  assert.equal(run({ N: 1e9, K: 1, target: "50%" }).v.value, 5e8); run({ N: 1e9, K: 5e8, need: 1e6 }); run({ N: 1e9, K: 1e9, need: 1e6, target: "99.9999%" }); run({ name: "" });
  assert.deepEqual(draw.check!({ ...stateOf(draw), ask: "draws", need: 11 }), { need: "The pool only holds 10 of them." });
  // The number drawn isn't on the page, so one larger than the pool stops nothing.
  assert.deepEqual(draw.check!({ ...stateOf(draw), ask: "draws", N: 15 }), {});
  for (const target of ["0%", "100%"]) assert.equal(problems(draw.fields, stateOf(draw, { target })).target, "Enter a number above 0 and below 100.");
});
