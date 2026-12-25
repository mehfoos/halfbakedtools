import { test } from "node:test";
import assert from "node:assert/strict";
import { binomAtLeast, binomPmf, hyperAtLeast, hyperAtMost, hyperPmf } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import draw from "./draw.ts";

type Patch = NonNullable<Parameters<typeof stateOf>[1]>;

test("draw: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [value: number, putBack: number, mean: number]> = {
    "draw-batch": [hyperPmf(0, 200, 10, 20), binomPmf(0, 20, 0.05), 1], "draw-lottery": [hyperPmf(6, 59, 6, 6), binomPmf(6, 6, 6 / 59), 36 / 59], "draw-lottery3": [hyperPmf(3, 59, 6, 6), binomPmf(3, 6, 6 / 59), 36 / 59],
    "draw-ace": [hyperAtLeast(1, 52, 4, 5), binomAtLeast(1, 5, 4 / 52), 20 / 52], "draw-raffle": [hyperAtLeast(1, 200, 5, 3), binomAtLeast(1, 3, 0.025), 0.075],
  };
  checkExamples(draw, (e, s, a) => {
    const v = draw.compute(s);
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
