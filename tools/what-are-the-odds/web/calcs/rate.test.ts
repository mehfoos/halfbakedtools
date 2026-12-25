import { test } from "node:test";
import assert from "node:assert/strict";
import { complement, nextTriesAtLeast, nextTriesPmf, noneLimit, rateAbove, rateFromCount, wilson } from "../calc.ts";
import { pct } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import rate from "./rate.ts";

test("rate: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number | null, number | null]> = { "rate-parts": [3, 40, 0.1, 10], "rate-none": [0, 20, null, 10], "rate-reviews": [12, 12, 0.9, null], "rate-more": [48, 640, 0.1, 10], "rate-two": [2, 2, null, null], "rate-poll": [520, 1000, 0.5, null] };
  checkExamples(rate, (e, s, a) => {
    const [k, n, limit, m] = want[e.id], v = rate.compute(s), r = rateFromCount(k, n, 95);
    for (const x of ["lo", "hi", "mean", "observed", "a", "b"] as const) assert.equal(v[x], r[x], `${e.id} ${x}`);
    assert.deepEqual([v.wilson, v.classical], k === 0 ? [undefined, noneLimit(n, 95)] : k === n ? [undefined, complement(noneLimit(n, 95))] : [wilson(k, n, 95), undefined]);
    assert.equal(v.above, limit === null ? undefined : rateAbove(k, n, limit));
    assert.equal(v.atLeastOne, m === null ? undefined : nextTriesAtLeast(1, m, k, n));
    assert.equal(a.big, `${pct(r.lo)} to ${pct(r.hi)}`);
    assert.equal(a.blocks.some((b) => b.kind === "dist"), m !== null);
  });
});

test("rate: more counts are added to the first ones", () => {
  const v = rate.compute(stateOf(rate, { more: true, k2: 2, n2: 100 }));
  assert.deepEqual([v.k, v.n, v.lo], [5, 140, rateFromCount(5, 140, 95).lo]);
  assert.equal(rate.compute(stateOf(rate, { k2: 2, n2: 100 })).n, 40);
});

test("rate: none and every time are worded as one-sided ranges", () => {
  const none = rate.results(stateOf(rate, { k: 0, n: 20 })), all = rate.results(stateOf(rate, { k: 12, n: 12, level: "99" }));
  assert.match(none.lines[0], /^You saw none in 20\. .* 95% likely to be below 13%\.$/);
  assert.match(all.lines[0], /99% likely to be above/);
  assert.equal(none.lines[1], "The classical exact method, which doesn't need a starting view of the rate, puts the limit at 14%.");   // 1 - 0.05^(1/20) = 13.9%
  assert.equal(all.lines[1], "The classical exact method, which doesn't need a starting view of the rate, puts the limit at 68%.");    // 0.01^(1/12) = 68.1%
  assert.match(rate.results(stateOf(rate)).lines[1], /^A standard method that doesn't need a starting view of the rate \(Wilson's interval\) gives /);
  assert.match(all.working[2] as string, /least plausible 1% at the other end/);
  assert.match(rate.results(stateOf(rate, { level: "99" })).working[2] as string, /least plausible 0\.5% at each end/);
});

test("rate: the next-tries chart shows every count when there are few, and says what it leaves out when there are many", () => {
  const dist = (patch: Parameters<typeof stateOf>[1]) => checkAnswer(rate, stateOf(rate, patch), JSON.stringify(patch)).blocks.find((b) => b.kind === "dist")!;
  const few = dist({}); assert.ok(few.kind === "dist");
  assert.equal(few.points.length, 11); assert.equal(few.caption, "");
  for (const [j, p] of few.points) assert.equal(p, nextTriesPmf(j, 10, 3, 40));
  const many = dist({ m: 100000 }); assert.ok(many.kind === "dist" && many.area);
  assert.match(many.caption, /^Counts from [\d,]+ to [\d,]+ shown; the rest are too unlikely to see\.$/);
});

test("rate: ends that would read the same get more figures, and what was seen has three", () => {
  const half = checkAnswer(rate, stateOf(rate, { k: 500000, n: 1000000 }), "half a million");
  assert.equal(half.big, "49.9% to 50.1%");
  assert.match(half.lines[0], /which is 50%\. .* between 49\.9% and 50\.1%\.$/); assert.match(half.lines[1], /gives 49\.9% to 50\.1%\.$/);
  const lines = checkAnswer(rate, stateOf(rate, { k: 50500, n: 100000 }), "50.5%").lines;
  assert.match(lines[0], /^You saw 50,500 in 100,000, which is 50\.5%\. .* between 50\.2% and 50\.8%\.$/);
  assert.equal(checkAnswer(rate, stateOf(rate, { k: 0, n: 1000 }), "none").big, "0% to 0.299%");
});

test("rate: what comes next says what it starts from", () => {
  const next = checkAnswer(rate, stateOf(rate, { k: 0, n: 20, m: 10 }), "next").blocks.filter((b) => b.kind === "p").map((b) => b.kind === "p" && b.text);
  assert.deepEqual(next, ["These figures start from every rate being equally plausible before you counted. That puts the chance on the next try at 4.55%, where you saw 0%. The smaller the count, the more this starting point matters.", "In the next 10 tries: a 32% chance of at least one."]);
  // Where the two figures read the same, it says so instead of setting them against each other.
  assert.match(textOf(rate.results(stateOf(rate, { k: 520, n: 1000, m: 10 }))), /before you counted\. With a count this size it makes almost no difference: the chance on the next try rounds to the 52% you saw\./);
});

test("rate: large and lopsided counts", () => {
  for (const [k, n] of [[0, 1], [1, 1], [500000, 1000000], [1, 1000000], [0, 1000000], [999999, 1000000]]) checkAnswer(rate, stateOf(rate, { k, n }), `${k} of ${n}`);
  assert.deepEqual(Object.keys(rate.check!({ ...stateOf(rate), k: 41 })), ["k"]);
  assert.match(textOf(rate.results(stateOf(rate, { m: 1 }))), /In the next 1 try: a/);
});
