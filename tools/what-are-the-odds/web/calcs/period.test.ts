import { test } from "node:test";
import assert from "node:assert/strict";
import { nextPeriodAtLeast, nextPeriodPmf, nextPeriodRange, rateOverTime } from "../calc.ts";
import { num } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import period from "./period.ts";

test("period: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number]> = { "period-breakdowns": [7, 1, 12], "period-none": [0, 5, 1], "period-cuts": [3, 2, 4] };
  checkExamples(period, (e, s, a) => {
    const [k, T, m] = want[e.id], v = period.compute(s), r = rateOverTime(k, T, 95);
    for (const x of ["lo", "hi", "mean", "observed", "exactLo", "exactHi"] as const) assert.equal(v[x], r[x], `${e.id} ${x}`);
    assert.deepEqual([v.none, v.orMore, v.range], [nextPeriodPmf(0, k, T, 1), nextPeriodAtLeast(m, k, T, 1), nextPeriodRange(k, T, 1, 95)]);
    assert.equal(a.big, `${num(r.lo)} to ${num(r.hi)} per year`);
    const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist");
    assert.deepEqual(d.ask, [m, Infinity]);
    for (const [j, p] of d.points) assert.equal(p, nextPeriodPmf(j, k, T, 1));
  });
});

test("period: ends that would read the same get more figures, and what comes next says what it starts from", () => {
  const a = checkAnswer(period, stateOf(period, { k: 1000000, T: 998000 }), "close");
  assert.equal(a.big, "1 to 1.004 per year"); assert.doesNotMatch(a.lines[1], /gives (\S+) to \1\.$/);
  assert.equal(checkAnswer(period, stateOf(period, { k: 500000, T: 1000000 }), "half").big, "0.499 to 0.501 per year");
  assert.deepEqual(checkAnswer(period, stateOf(period), "next").blocks[1], { kind: "p", text: "These figures start from every rate being equally plausible before you counted. That puts the average rate at 8 per year, where you saw 7 per year. The smaller the count, the more this starting point matters." });
  assert.match(textOf(period.results(stateOf(period, { k: 500000, T: 1000000 }))), /With a count this size it makes almost no difference: the average rate rounds to the 0\.5 per year you saw\./);
});

test("period: none seen is worded as a one-sided range", () => {
  const a = checkAnswer(period, stateOf(period, { k: 0, T: 5, level: "99" }), "none");
  assert.match(a.lines[0], /^You saw none in a 5-year stretch\. That doesn't make it impossible: the true rate is 99% likely to be below 0\.921 per year\.$/);
  assert.equal(a.lines[1], "The classical exact method, which doesn't need a starting view of the rate, gives the same limit.");
  assert.match(a.big!, /^0 to /);
  assert.equal(a.working[2], "The range runs from zero and leaves out the least plausible 1% at the top.");
  assert.equal(period.results(stateOf(period, { level: "90" })).working[2], "The range leaves out the least plausible 5% at each end.");
});

test("period: the coming stretch, as a range or as one number, and one event", () => {
  const all = (patch: Parameters<typeof stateOf>[1]) => textOf(checkAnswer(period, stateOf(period, patch), JSON.stringify(patch)));
  assert.match(all({}), /In the coming 1-year stretch: between 2 and 17, with a chance of at least 95%\./);
  assert.match(all({ k: 0, T: 1000 }), /In the coming 1-year stretch: 0, with a chance of at least 95%\./);
  assert.match(all({ k: 1, T: 8 }), /You saw 1 in an 8-year stretch, .*After 1 event in an 8-year stretch/s);
});

test("period: the unit is written as typed, and the chance of m or more is optional", () => {
  const s = stateOf(period, { unit: "shift", T: 2.5, t: 0.5, m: null }), a = checkAnswer(period, s, "shifts"), all = textOf(a);
  assert.match(all, /in a 2\.5-shift stretch, which is 2\.8 per shift\./); assert.match(all, /In the coming 0\.5-shift stretch: /);
  assert.equal(period.compute(s).orMore, undefined); assert.doesNotMatch(all, /or more:/);
  const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist" && d.ask === null);
  assert.match(textOf(period.results(stateOf(period, { m: 0 }))), /Chance of 0 or more: 100%\./);
  assert.match(textOf(checkAnswer(period, stateOf(period, { m: 1e6 }), "far")), /Chance of 1,000,000 or more: less than 0\.0000000001%\.(?! \()/);
});

test("period: large, small and out-of-reach inputs", () => {
  for (const patch of [{ k: 1e6 }, { k: 1e6, t: 900 }, { k: 0, T: 1e9, t: 1e-6 }, { k: 0, T: 1e-6, t: 1e3 }, { k: 0, t: 0.001 }, { k: 1e6, T: 1e-6, t: 1e-6 }]) checkAnswer(period, stateOf(period, patch), JSON.stringify(patch));
  const wrong = (patch: object) => Object.keys(period.check!({ ...stateOf(period), ...patch }));
  assert.deepEqual([wrong({ T: 1e-7 }), wrong({ T: 1e10 }), wrong({ t: 1e-300 }), wrong({ k: 1e6, t: 1e4 }), wrong({ T: 0 }), wrong({ T: null, t: null })], [["T"], ["T"], ["t"], ["t"], [], []]);
});
