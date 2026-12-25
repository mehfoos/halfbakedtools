import { test } from "node:test";
import assert from "node:assert/strict";
import { poisAtLeast, poisAtMost, poisPmf } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import count from "./count.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) <= 1e-12 * Math.abs(b), `${what}: ${a} is not ${b}`);
type Patch = NonNullable<Parameters<typeof stateOf>[1]>;

test("count: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number]> = { "count-cuts": [2, poisPmf(0, 2)], "count-flood": [0.3, poisAtLeast(1, 0.3)], "count-complaints": [4, poisAtLeast(12, 4)], "count-shop": [1.5, poisPmf(0, 1.5)] };
  checkExamples(count, (e, s, a) => {
    const v = count.compute(s), [mu, value] = want[e.id];
    near(v.mu, mu, e.id); near(v.value, value, e.id);
    assert.equal(a.big, chance(value));
  });
});

test("count: the chart names the likeliest count, and both when two tie", () => {
  const says = (rate: number) => { const d = checkAnswer(count, stateOf(count, { rate }), String(rate)).blocks[0]; return d.kind === "dist" ? d.text : ""; };
  assert.match(says(1000000), /The likeliest are 999,999 and 1,000,000, at 0\.04% each\./);
  assert.match(says(1000000 - 0.5), /The likeliest is 999,999, at 0\.04%\./);
  assert.match(says(20), /The likeliest are 19 and 20, at 8\.9% each\./);
});

test("count: every kind of question", () => {
  const value = (patch: Patch) => count.compute(stateOf(count, patch)).value;
  assert.equal(value({ ask: "any" }), poisAtLeast(1, 2));
  assert.equal(value({ ask: "number", k: 3, which: "exactly" }), poisPmf(3, 2));
  assert.equal(value({ ask: "number", k: 3, which: "least" }), poisAtLeast(3, 2));
  assert.equal(value({ ask: "number", k: 3, which: "most" }), poisAtMost(3, 2));
  near(value({}), Math.exp(-2));
});

test("count: the working names the numbers typed", () => {
  const working = (patch: Patch) => checkAnswer(count, stateOf(count, patch), JSON.stringify(patch)).working as string[];
  assert.equal(working({ rate: 3, per: 10, unit: "minute", t: 5 })[0], "The average for a 5-minute stretch is 3 × 5 ÷ 10 = 1.5.");
  assert.equal(working({ t: 8 })[0], "The average for an 8-year stretch is 2 × 8 ÷ 1 = 16.");
  assert.equal(working({ unit: " " })[0], "The average for a 1-unit stretch is 2 × 1 ÷ 1 = 2.");
  assert.match(working({})[2], /^For none that is e\^\(−2\) = 13\.5%\.$/);
  assert.match(working({ ask: "number", k: 0, which: "exactly" })[2], /^For none/);
  assert.match(working({ ask: "number", k: 3, which: "exactly" })[2], /^For j = 3: 18%\.$/);
  assert.match(working({ ask: "any" })[2], /^Adding that up for the counts asked for gives/);
});

test("count: an unsure rate gives the range between its ends, and the peak when it is inside", () => {
  const range = (patch: Patch) => { const u = count.compute(stateOf(count, patch)).unsure!; return [u.lo, u.hi]; }, rate = "2 (1 to 6)";
  assert.deepEqual(range({ rate }), [chance(poisPmf(0, 6)), chance(poisPmf(0, 1))]);
  assert.deepEqual(range({ rate, ask: "any" }), [chance(poisAtLeast(1, 1)), chance(poisAtLeast(1, 6))]);
  assert.deepEqual(range({ rate, ask: "number", k: 3, which: "most" }), [chance(poisAtMost(3, 6)), chance(poisAtMost(3, 1))]);
  assert.deepEqual(range({ rate, ask: "number", k: 3, which: "exactly" }), [chance(poisPmf(3, 1)), chance(poisPmf(3, 3))]);
  // The peak is at an average of 3 for the period, which here is a rate of 4 per 8 over 6.
  assert.equal(range({ rate: "2 (1 to 6)", per: 8, t: 6, ask: "number", k: 3, which: "exactly" })[1], chance(poisPmf(3, 3)));
  assert.equal(range({ rate: "2 (0 to 3)" })[1], "100%");
});

test("count: a rate of none, and the smallest and largest averages", () => {
  const big = (patch: Patch) => checkAnswer(count, stateOf(count, patch), JSON.stringify(patch)).big!;
  assert.equal(big({ rate: 0 }), "100%"); assert.equal(big({ rate: 0, ask: "any" }), "0%");
  assert.equal(big({ rate: 0, ask: "number", k: 0, which: "most" }), "100%");
  assert.equal(big({ ask: "number", k: 0, which: "least" }), "100%");
  assert.match(big({ rate: 1000, ask: "any" }), /^more than 99\.9/);
  assert.match(big({ rate: 1000 }), /^less than/);
  assert.equal(big({ rate: 1e-9, ask: "any" }), "0.0000001% (about 1 in 1,000,000,000)");
  for (const which of ["exactly", "least", "most"]) for (const k of [0, 1, 100000]) for (const rate of [1e-9, 1, 100000, 1000000]) big({ rate, ask: "number", k, which });
  assert.match(count.check!(stateOf(count, {}) && { ...stateOf(count), t: 1e9 }).rate, /more than 1,000,000/);
});

test("count: the name stands above the answer and not in the sentence", () => {
  const said = (patch: Patch) => { const a = count.results(stateOf(count, patch)); assert.equal(a.guess!.lead, a.lines[0]); return [a.say, a.lines[0]]; };
  assert.deepEqual(said({}), ["“Power cuts”", "Chance of none in a 1-year stretch."]);
  assert.deepEqual(said({ name: "Floods", t: 30, ask: "any" }), ["“Floods”", "Chance of at least one in a 30-year stretch."]);
  for (const [which, words] of [["exactly", "exactly"], ["least", "at least"], ["most", "at most"]]) assert.equal(said({ ask: "number", k: 3, which })[1], `Chance of ${words} 3 in a 1-year stretch.`);
});
