import { test } from "node:test";
import assert from "node:assert/strict";
import { gammaCdf, gammaPoisAtLeast, gammaPoisPmf, gammaPoisRange, gammaRange, nextPeriodAtLeast, nextPeriodPmf, nextPeriodRange, rateOverTime, watchNeeded } from "../calc.ts";
import { EXAMPLES } from "../content.ts";
import { num, roundedUp } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import period, { type PeriodPlan, type PeriodValues } from "./period.ts";

test("period: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number]> = { "period-breakdowns": [7, 1, 12], "period-none": [0, 5, 1], "period-cuts": [3, 2, 4] };
  checkExamples(period, (e, s, a) => {
    if (!want[e.id]) return;   // a starting view or a plan: tested below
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

const near = (got: number, want: number, rel: number, what = "") => assert.ok(Math.abs(got - want) <= rel * Math.abs(want), `${what} got ${got}, want ${want}`);
const example = (id: string) => stateOf(period, EXAMPLES.find((e) => e.id === id)!.state);
const plan = (patch: Parameters<typeof stateOf>[1]) => period.compute(stateOf(period, { ask: "plan", ...patch })) as PeriodPlan;

test("period, starting view: 7 this year after two years at about 5", () => {
  const s = example("period-earlier"), v = period.compute(s) as PeriodValues, a = checkAnswer(period, s, "earlier"), r = gammaRange(18, 3, 95);
  assert.deepEqual([v.curve, v.mean, v.lo, v.hi], [{ shape: 18, rate: 3 }, 6, r.lo, r.hi]);
  assert.deepEqual([v.none, v.orMore, v.range], [gammaPoisPmf(0, 18, 3, 1), gammaPoisAtLeast(12, 18, 3, 1), gammaPoisRange(18, 3, 1, 95)]);
  assert.equal(a.big, "3.56 to 9.07 per year");
  assert.deepEqual(a.lines, [
    "You saw 7 in a 1-year stretch, which is 7 per year. Together with your starting view (5 per year, counted as a 2-year record), the true rate is 95% likely to be between 3.56 and 9.07 per year.",
    "On its own, this start averages 5.5 per year, not 5. Your 5 is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.",
    "From the count alone, with no starting view, it would be 3.45 to 14.4 per year.",
    "The classical exact method, which doesn't need a starting view of the rate, gives 2.81 to 14.4.",
    "Your starting view moved the answer. If it was wrong, or came from a different setting, so is this range. The more you count, the less it matters.",
  ]);
  assert.deepEqual(a.working.slice(0, 4), [
    "You saw 7 in a 1-year stretch: 7 per year.",
    "Start with every rate equally plausible, then add your starting view as if it were a 2-year record at 5 per year: 10 events.",
    "Adding what you counted, the plausible rates follow a gamma curve with shape 1 + 10 + 7 = 18 and rate 2 + 1 = 3.",
    "The range leaves out the least plausible 2.5% at each end.",
  ]);
  assert.match(textOf(a), /These figures start from every rate being equally plausible, add your starting view as if it were earlier results, then add what you counted\. That puts the average rate at 6 per year, where you saw 7 per year\./);
  const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist"); for (const [j, p] of d.points) assert.equal(p, gammaPoisPmf(j, 18, 3, 1));
});

test("period, starting view: a light one changes almost nothing, a heavy one takes over, and none at a rate of 0 is one-sided", () => {
  for (const [k, T] of [[7, 1], [1, 3], [400, 20]]) {
    const flat = rateOverTime(k, T, 95), at = (w0: number) => period.compute(stateOf(period, { k, T, start: "earlier", w0 })) as PeriodValues, light = at(0.001), heavy = at(1e6);
    for (const x of ["lo", "hi", "mean"] as const) { near(light[x], flat[x], 1e-2, x); near(heavy[x], 5, 1e-3, x); }
  }
  const a = checkAnswer(period, stateOf(period, { k: 0, T: 3, start: "earlier", r0: 0, w0: 2 }), "none");
  assert.match(a.lines[0], /the true rate is 95% likely to be below 0\.599 per year\.$/); assert.equal(a.lines[1], "On its own, this start averages 0.5 per year, not 0. Your 0 is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more."); assert.equal(a.lines[2], "From the count alone, with no starting view, it would be below 0.999 per year.");
  assert.equal(a.lines[3], "The classical exact method, which doesn't need a starting view of the rate, gives the same limit.");
  // The form of the range follows the count, however little the view is worth: none in 5 years stays "below", close to the 0.599 without a view.
  const tiny = stateOf(period, { k: 0, T: 5, start: "earlier", r0: 5, w0: 0.001 }), w = period.compute(tiny) as PeriodValues;
  assert.equal(w.lo, 0); assert.equal(w.hi, gammaRange(1.005, 5.001, 95, "below").hi); assert.match(checkAnswer(period, tiny, "tiny").lines[0], /the true rate is 95% likely to be below 0\.601 per year\.$/);
  for (const r0 of [0, 0.3, 40]) for (const w0 of [1e-6, 1, 500]) { const x = period.compute(stateOf(period, { k: 0, T: 2, start: "earlier", r0, w0 })) as PeriodValues, y = period.compute(stateOf(period, { k: 3, T: 2, start: "earlier", r0, w0 })) as PeriodValues; assert.equal(x.lo, 0); assert.ok(y.lo > 0); near(gammaCdf(x.hi, x.curve!.shape, x.curve!.rate), 0.95, 1e-9); }
  assert.equal(period.results(stateOf(period, { k: 5000, T: 1000, start: "earlier", w0: 0.01 })).lines.at(-1), "Next to a count this size, your starting view makes almost no difference.");
  for (const patch of [{ k: 1e6, r0: 0.3, w0: 1e6 }, { k: 0, T: 1e9, t: 1e-6, w0: 1e-6 }, { k: 3, r0: 1e3, w0: 1e6 }]) checkAnswer(period, stateOf(period, { start: "earlier", ...patch }), JSON.stringify(patch));
  assert.deepEqual(Object.keys(period.check!({ ...stateOf(period), start: "earlier", r0: 1e6, w0: 1e6 })), ["r0"]);
  assert.deepEqual(period.check!({ ...stateOf(period), r0: 1e6, w0: 1e6 }), {});   // not used without a starting view
});

test("period, plan: how long with none to show it's under 1 a year", () => {
  const s = example("period-plan"), a = checkAnswer(period, s, "plan");
  near((period.compute(s) as PeriodPlan).time, 2.9957, 1e-4); assert.equal(a.big, "3 years"); assert.equal(period.results({ ...s, level: "90" }).big, "2.31 years");   // 2.3026, rounded up so that the printed time is still enough
  assert.deepEqual(a.lines, [
    "If none happens in that time, the true rate is 95% likely to be below 1 per year.",
    "This starts from every rate being equally plausible before you watch. The classical method, which doesn't need a starting view, gives the same length.",
    "If any happens while you watch, this plan gives no such assurance. Put what you saw into \"The true rate, from a count\" instead.",
  ]);
  assert.deepEqual(a.working, [
    "After 0 in a time T the plausible rates follow a gamma curve with shape 1 + 0 and rate T.",
    "The chance that the rate is below 1 rises as T grows, and reaches 95% when T × 1 = 2.996. That number is the value which a gamma curve with that shape, and rate 1, has 95% of its weight below.",
    "So T = 2.996 ÷ 1 = 2.996 years, rounded up in its last figure so that it is long enough.",
  ]);
  // Times that are needed are rounded up at the last figure shown: 4.7439 years with one allowed reads 4.75, never 4.74.
  const t = a.blocks[0]; assert.ok(t.kind === "table"); assert.deepEqual(t.rows.map((r) => r[1]), ["3 years", "4.75 years", "6.3 years", "7.76 years"]);
  for (const r of (period.compute(s) as PeriodPlan).rows) assert.ok(roundedUp(r.time) >= r.time && roundedUp(r.time) < r.time * 1.01);
  for (const level of [90, 95, 99]) for (const limit of [1e-6, 0.25, 1, 40, 1e9]) near(plan({ level: String(level), limit }).time, -Math.log(1 - level / 100) / limit, 1e-12, `${limit} at ${level}%`);
});

test("period, plan: an earlier view, several allowed, no watching needed, and units", () => {
  const v = plan({ c: 5, limit: 2, start: "earlier", r0: 1, w0: 3 }), a = checkAnswer(period, stateOf(period, { ask: "plan", c: 5, limit: 2, start: "earlier", r0: 1, w0: 3, unit: "month" }), "view");
  assert.deepEqual([v.time, v.flat], [watchNeeded(2, 5, 95, 4, 3), watchNeeded(2, 5, 95, 1, 0)]);
  near((period.compute(stateOf(period, { k: 5, T: v.time, start: "earlier", r0: 1, w0: 3, level: "90" })) as PeriodValues).hi, 2, 1e-9);   // 95% below 2 is the top of the 90% range
  assert.equal(a.lines[0], "If no more than 5 happen in that time, the true rate is 95% likely to be below 2 per month.");
  assert.match(a.lines[1], /^This starts from your starting view \(1 per month, counted as a 3-month record\)\. With no starting view, and by the classical method, it would take 5\.26 months\.$/); assert.equal(a.lines[2], "On its own, this start averages 1.33 per month, not 1. Your 1 is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.");
  const t = a.blocks[0]; assert.ok(t.kind === "table" && t.own === 2); assert.deepEqual(t.rows.map((r) => r[0]), ["0", "4", "5", "6"]);
  const none = checkAnswer(period, stateOf(period, { ask: "plan", limit: 2, start: "earlier", r0: 1, w0: 80 }), "no watching");
  assert.equal(none.big, "No watching needed"); assert.equal(none.lines.at(-1), "If your starting view was wrong, or came from a different setting, so is this."); assert.match(none.lines[0], /^On your starting view alone \(.*\), the true rate is already \d+% likely to be below /); assert.match(none.working[2] as string, /is not above 0, so no watching is needed\.$/);
  const big = (unit: string, limit = 1) => period.results(stateOf(period, { ask: "plan", unit, limit })).big;
  assert.deepEqual([big("day"), big("century"), big("shift of the night crew"), big(""), big("hours"), big("h"), big("year", 2.995732273553991)], ["3 days", "3 centuries", "3 shifts of the night crew", "3 units", "3 hours", "3 h", "1 year"]);
  for (const patch of [{ c: 1000, limit: 1e-6 }, { c: 1, level: "99" }, { c: 1000, start: "earlier", r0: 1000, w0: 1e6 }]) checkAnswer(period, stateOf(period, { ask: "plan", ...patch }), JSON.stringify(patch));
});
