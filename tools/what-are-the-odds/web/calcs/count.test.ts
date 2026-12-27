import { test } from "node:test";
import assert from "node:assert/strict";
import { meanForAtLeast, poisAllow, poisAtLeast, poisAtMost, poisBetween, poisBetweenPeak, poisPmf } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import count from "./count.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) <= 1e-12 * Math.abs(b), `${what}: ${a} is not ${b}`);
type Patch = NonNullable<Parameters<typeof stateOf>[1]>;

test("count: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number]> = { "count-cuts": [2, poisPmf(0, 2)], "count-flood": [0.3, poisAtLeast(1, 0.3)], "count-complaints": [4, poisAtLeast(12, 4)], "count-shop": [1.5, poisPmf(0, 1.5)],
    "count-between": [2, poisBetween(1, 3, 2)], "count-spares": [4, 8], "count-howlong": [Math.log(10), Math.log(10) / 2] };
  const other: Record<string, string> = { "count-spares": "Allow for 8", "count-howlong": "1.16 years" };
  checkExamples(count, (e, s, a) => {
    const v = count.compute(s), [mu, value] = want[e.id];
    near(v.mu, mu, e.id); near(v.value, value, e.id);
    assert.equal(a.big, other[e.id] ?? chance(value));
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

test("count: between two counts", () => {
  const run = (patch: Patch) => { const s = stateOf(count, { ask: "number", which: "between", ...patch }); return { v: count.compute(s), a: checkAnswer(count, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  near(v.value, Math.exp(-2) * (2 + 2 + 8 / 6)); assert.equal(v.value.toFixed(4), "0.7218");
  assert.deepEqual(a.lines, ["Chance of between 1 and 3 in a 1-year stretch.", "Both 1 and 3 are included.", "The average for a 1-year stretch is 2."]);
  assert.equal(a.working[2], "Adding that up for j from 1 to 3 gives 72.2%.");
  const d = a.blocks[0]; assert.ok(d.kind === "dist"); assert.deepEqual(d.ask, [1, 3]);
  const same = run({ lo: 3, hi: 3 }).a, exactly = run({ which: "exactly", k: 3 }).a;
  assert.deepEqual([same.big, same.lines, same.working], [exactly.big, exactly.lines, exactly.working]);
  assert.equal(run({ rate: 0, lo: 0, hi: 3 }).a.big, "100%"); assert.equal(run({ rate: 0 }).a.big, "0%");
  assert.match(run({ lo: 0, hi: 100000 }).a.big!, /^more than 99\.9/);   // no count is the most there can be
  for (const rate of [1e-9, 1000000]) run({ rate, lo: 0, hi: 100000 });
  // The likeliest average is 6^(1/3) for the period, whatever the period.
  const u = run({ rate: "2 (1 to 6)", per: 8, t: 6 }).v.unsure!; assert.equal(u.hi, chance(poisBetween(1, 3, poisBetweenPeak(1, 3))));
  assert.equal(u.lo, chance(Math.min(poisBetween(1, 3, 0.75), poisBetween(1, 3, 4.5))));
  assert.deepEqual(count.check!({ ...stateOf(count), ask: "number", which: "between", lo: 3, hi: 2 }), { hi: "This can't be less than the \"from\" figure, 3." });
});

test("count: how many to allow for", () => {
  const run = (patch: Patch) => { const s = stateOf(count, { rate: 4, ask: "allow", ...patch }); return { v: count.compute(s), a: checkAnswer(count, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  assert.deepEqual([v.value, v.covered!.toFixed(4), v.oneFewer!.toFixed(4)], [8, "0.9786", "0.9489"]); assert.equal(v.value, poisAllow(0.95, 4));
  assert.deepEqual(a.lines, ["No more than 8 in a 1-year stretch with a chance of 97.86%.", "That is the smallest number that covers you at least 95% of the time.", "Allowing for one fewer, 7, would cover 94.89%.", "The average for a 1-year stretch is 4."]);
  assert.equal(a.working[2], "Adding these up from j = 0, the running total first reaches 95% at j = 8, where it is 97.86%.");
  assert.equal(a.guess, null);
  const none = run({ rate: 0 }); assert.equal(none.v.value, 0); assert.match(none.a.lines[0], /a chance of 100%\.$/); assert.equal(none.a.lines.length, 3);
  const u = run({ rate: "4 (0 to 6)" }).v.unsure!; assert.deepEqual([u.lo, u.hi], ["0", String(poisAllow(0.95, 6))]);
  run({ rate: 1000000, target: "99.9999%" }); run({ rate: 1e-9, target: "0.0001%" });
  for (const target of ["0%", "100%"]) assert.equal(problems(count.fields, stateOf(count, { target })).target, "Enter a number above 0 and below 100.");
});

test("count: how long until it's likely", () => {
  const run = (patch: Patch) => { const s = stateOf(count, { ask: "long", target: "90%", ...patch }); return { v: count.compute(s), a: checkAnswer(count, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  near(v.value, Math.log(10) / 2); assert.equal(a.big, "1.16 years");
  assert.deepEqual(a.lines, ["The length of time that gives a 90% chance of at least 1.", "At 2 per year, the average in that time is 2.3.", "However long it has been since the last one, the chance in the next stretch is the same."]);
  assert.deepEqual(a.working, ["At an average of μ in the period, the chance of at least 1 rises as the period grows.", "The chance of none is e^(−μ). For that to be 100% − 90%, μ must be 2.30259.", "A period with that average is 2.30259 ÷ 2 × 1 = 1.16 years, rounded up in its last figure so that it is long enough."]);
  const three = run({ need: 3, rate: "3 (1 to 4)", per: 10, unit: "minute", target: "80%" });
  near(three.v.value, meanForAtLeast(3, 0.8) * 10 / 3); near(poisAtLeast(3, three.v.value * 3 / 10), 0.8);
  assert.deepEqual([three.v.unsure!.lo, three.v.unsure!.hi], ["10.7 minutes", "42.8 minutes"]);   // the higher the rate, the shorter the wait
  assert.equal(three.a.lines.length, 2); assert.match(three.a.lines[1], /^At 3 per 10 minutes, /);
  assert.match(three.a.working[1] as string, /^The calculator searches for the average at which it is exactly 80%: 4\.27903\.$/);
  assert.match(run({ rate: 1e-300 }).a.big!, /^more than 1,000,000,000,000,000 years$/); run({ rate: 1e300, need: 1000, target: "99.9999%" }); run({ unit: "" });
  const wrong = (rate: string) => count.check!({ ...stateOf(count, { rate }), ask: "long" });
  for (const rate of ["0", "2 (0 to 3)"]) assert.deepEqual(wrong(rate), { rate: "Enter a number above 0." });
  // The period isn't on the page, so a long one stops nothing.
  assert.deepEqual(count.check!({ ...stateOf(count), ask: "long", t: 1e9 }), {});
});
