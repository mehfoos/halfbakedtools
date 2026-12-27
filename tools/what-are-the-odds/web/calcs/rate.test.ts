import { test } from "node:test";
import assert from "node:assert/strict";
import { betaAbove, betaBinomAtLeast, betaBinomPmf, betaRange, chanceBelow, checksNeeded, checksNeededClassical, complement, likeliestBetaBinom, nextTriesAtLeast, nextTriesPmf, noneLimit, rateAbove, rateFromCount, wilson } from "../calc.ts";
import { EXAMPLES } from "../content.ts";
import { pct } from "../format.ts";
import { frac, withPatch } from "../state.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import rate, { type RatePlan, type RateValues } from "./rate.ts";

test("rate: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number | null, number | null]> = { "rate-parts": [3, 40, 0.1, 10], "rate-none": [0, 20, null, 10], "rate-reviews": [12, 12, 0.9, null], "rate-more": [48, 640, 0.1, 10], "rate-two": [2, 2, null, null], "rate-poll": [520, 1000, 0.5, null] };
  checkExamples(rate, (e, s, a) => {
    if (!want[e.id]) return;   // a starting view or a plan: tested below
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

const near = (got: number, want: number, rel: number, what = "") => assert.ok(Math.abs(got - want) <= rel * Math.abs(want), `${what} got ${got}, want ${want}`);
const example = (id: string) => stateOf(rate, EXAMPLES.find((e) => e.id === id)!.state);
const counted = (patch: Parameters<typeof stateOf>[1]) => rate.compute(stateOf(rate, patch)) as RateValues;
const plan = (patch: Parameters<typeof stateOf>[1]) => rate.compute(stateOf(rate, { ask: "plan", ...patch })) as RatePlan;

test("rate, starting view: none in 30 when similar parts fail 4% of the time", () => {
  const s = example("rate-earlier"), v = rate.compute(s) as RateValues, a = checkAnswer(rate, s, "earlier");
  assert.deepEqual([v.a, v.b], [5, 127]);
  // None seen, so the range is "below", like the one from the count alone beside it. The next try lies between the 0% seen and the 4% view.
  assert.equal(a.big, "0% to 6.9%"); assert.equal(v.lo, 0); assert.equal(v.hi, betaRange(5, 127, 95, "below").hi); near(v.hi, 0.0685, 0.002); near(v.mean, 5 / 132, 1e-12); near(v.flat!.hi, 0.0921, 0.001);
  assert.deepEqual(a.lines, [
    "You saw 0 in 30, which is 0%. Together with your starting view (4%, counted as 100 observations), the true rate is 95% likely to be below 6.9%.",
    "On its own, this start averages 4.9%, not 4%. Your 4% is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.",
    "From the count alone, with no starting view, it would be below 9.2%.",
    "The classical exact method, which doesn't need a starting view of the rate, puts the limit at 9.5%.",
    "Your starting view moved the answer. If it was wrong, or came from a different setting, so is this range. The more you count, the less it matters.",
  ]);
  assert.deepEqual(a.working, [
    "You saw 0 in 30: 0%.",
    "Start with every rate equally plausible, then add your starting view as if it were 100 earlier observations at 4%: 4 times it happened and 96 times it didn't.",
    "Adding what you counted, the plausible rates follow a beta curve with the two numbers 1 + 4 + 0 = 5 and 1 + 96 + 30 = 127.",
    "The range runs from the end you saw and leaves out the least plausible 5% at the other end.",
    "The chance on the next try is the curve's average: 5 / (5 + 127) = 3.79%.",
  ]);
  assert.doesNotMatch(a.assumption!, /any other/);
});

test("rate, starting view: every figure comes from the one curve", () => {
  const s = stateOf(rate, { start: "earlier", r0: "7%", w0: 33.5, more: true, level: "90" }), v = rate.compute(s) as RateValues, a = checkAnswer(rate, s, "mixed");
  const A = 1 + 0.07 * 33.5 + 5, B = 1 + 0.93 * 33.5 + 135, r = betaRange(A, B, 90);
  near(v.a, A, 1e-14); near(v.b, B, 1e-14); near(v.lo, r.lo, 1e-12); near(v.hi, r.hi, 1e-12);
  near(v.above!, betaAbove(0.1, A, B), 1e-12); near(v.atLeastOne!, betaBinomAtLeast(1, 10, A, B), 1e-12);
  assert.deepEqual(v.flat, { lo: rateFromCount(5, 140, 90).lo, hi: rateFromCount(5, 140, 90).hi }); assert.deepEqual(v.wilson, wilson(5, 140, 90));
  const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist"); for (const [j, p] of d.points) near(p, betaBinomPmf(j, 10, A, B), 1e-12);
  assert.match(textOf(a), /1 \+ 2\.345 \+ 5 = 8\.345 and 1 \+ 31\.155 \+ 135 = 167\.155\./);
  assert.match(textOf(a), /These figures start from every rate being equally plausible, add your starting view as if it were earlier results, then add what you counted\. That puts the chance on the next try at /);
  assert.equal(likeliestBetaBinom(10, A, B).length, 1);
  const c = a.blocks[0]; assert.ok(c.kind === "density" && Math.max(...c.points.map((p) => p[1])) > 0.99);
});

test("rate, starting view: a light one changes almost nothing, a heavy one takes over", () => {
  for (const [k, n] of [[3, 40], [1, 2], [500, 1000]]) {
    const flat = rateFromCount(k, n, 95), light = counted({ k, n, start: "earlier", r0: "5%", w0: 0.001 }), heavy = counted({ k, n, start: "earlier", r0: "5%", w0: 1e6 });
    near(light.lo, flat.lo, 2e-3); near(light.hi, flat.hi, 2e-3); near(light.mean, flat.mean, 2e-3);
    near(heavy.lo, 0.05, 0.02); near(heavy.hi, 0.05, 0.02); near(heavy.mean, 0.05, 0.01);
  }
  assert.equal(rate.results(stateOf(rate, { k: 5000, n: 1e5, start: "earlier", w0: 10 })).lines.at(-1), "Next to a count this size, your starting view makes almost no difference.");
  for (const patch of [{ k: 0, n: 1e6 }, { k: 1e6, n: 1e6 }, { k: 0, n: 1 }, { k: 1, n: 1, m: 1e5 }]) for (const r0 of ["0%", "5%", "1 in 3", "100%"]) for (const w0 of [1e-6, 1, 1e6]) checkAnswer(rate, stateOf(rate, { ...patch, start: "earlier", r0, w0 }), JSON.stringify([patch, r0, w0]));
});

test("rate, starting view: the mode's own numbers put the next try between the view and the count, and say what the start averages", () => {
  const s = stateOf(rate, { start: "earlier" }), v = rate.compute(s) as RateValues, a = checkAnswer(rate, s, "default view");
  assert.deepEqual([v.a, v.b], [6, 56]); assert.ok(v.mean > 3 / 40 && v.mean < 0.1);
  assert.equal(a.lines[1], "On its own, this start averages 13.6%, not 10%. Your 10% is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.");
  // A view of 50% is the one start whose average is the view itself, so nothing is added.
  assert.doesNotMatch(textOf(checkAnswer(rate, stateOf(rate, { start: "earlier", r0: "50%" }), "half")), /On its own, this start averages/);
  assert.match(textOf(checkAnswer(rate, stateOf(rate, { start: "earlier", r0: "1 in 50", w0: 50 }), "one in")), /On its own, this start averages 3\.85%, not 1 in 50\. Your 1 in 50 is taken/);
});

test("rate, starting view: the form of the range follows the count, however little the view is worth", () => {
  // None in 40 is "below 7%". A view worth one observation must not turn that into a two-ended range.
  const tiny = checkAnswer(rate, stateOf(rate, { k: 0, n: 40, start: "earlier", r0: "0.1%", w0: 1 }), "tiny"), w = rate.compute(stateOf(rate, { k: 0, n: 40, start: "earlier", r0: "0.1%", w0: 1 })) as RateValues;
  assert.equal(w.lo, 0); assert.equal(w.hi, betaRange(1.001, 41.999, 95, "below").hi); assert.match(tiny.lines[0], /the true rate is 95% likely to be below 6\.9%\.$/); assert.equal(tiny.lines[2], "From the count alone, with no starting view, it would be below 7%.");
  for (const r0 of ["0%", "0.1%", "30%", "100%"]) for (const w0 of [1e-6, 1, 50, 1e4]) {
    const none = rate.compute(stateOf(rate, { k: 0, n: 25, start: "earlier", r0, w0 })) as RateValues, all = rate.compute(stateOf(rate, { k: 25, n: 25, start: "earlier", r0, w0 })) as RateValues, some = rate.compute(stateOf(rate, { k: 5, n: 25, start: "earlier", r0, w0 })) as RateValues;
    assert.equal(none.lo, 0); assert.ok(none.hi < 1); assert.equal(all.hi, 1); assert.ok(all.lo > 0); assert.ok(some.lo > 0 && some.hi < 1);
    near(betaAbove(none.hi, none.a, none.b), 0.05, 1e-9); near(betaAbove(all.lo, all.a, all.b), 0.95, 1e-9);
  }
});

test("rate, starting view: 0% with none seen and 100% with all seen are one-sided", () => {
  const none = checkAnswer(rate, stateOf(rate, { k: 0, n: 20, start: "earlier", r0: "0%", w0: 1 }), "none"), all = checkAnswer(rate, stateOf(rate, { k: 20, n: 20, start: "earlier", r0: "100%", w0: 10 }), "all");
  assert.match(none.lines[0], /^You saw 0 in 20, which is 0%\. .*\(0%, counted as 1 observation\), the true rate is 95% likely to be below 13%\.$/);
  assert.match(all.lines[0], /the true rate is 95% likely to be above 90\.8%\.$/); assert.match(all.lines[2], /it would be above 87%\.$/);
  assert.match(all.working[3] as string, /^The range runs from the end you saw/);
});

test("rate, plan: how many to test to show that under 1% fail", () => {
  const s = example("rate-plan"), v = rate.compute(s) as RatePlan, a = checkAnswer(rate, s, "plan");
  assert.deepEqual([v.n, v.classical, a.big, a.guess], [298, 299, "298 checks", null]);
  assert.deepEqual(a.lines, [
    "If it doesn't happen once in 298 tries, the true rate is 95% likely to be below 1%.",
    "This starts from every rate being equally plausible before the check.",
    "The classical method, which doesn't need a starting view, asks for 299: if the rate were 1%, so few in that many tries would happen no more than 5% of the time.",
    "If it happens at all during the check, this plan gives no such assurance. Put what you saw into \"The true rate, from a count\" instead.",
  ]);
  assert.deepEqual(a.working, [
    "After 0 in n tries the plausible rates follow a beta curve with the two numbers 1 + 0 and 1 + n − 0.",
    "The chance that the rate is below 1% rises as n grows. 298 is the first n at which it reaches 95%: with 297 it is 94.996%, with 298 it is 95.05%.",
    "With none seen this has a short form: the chance that the rate is at or above 1% is (1 − 1%) multiplied by itself n + 1 times.",
  ]);
  const t = a.blocks[0]; assert.ok(t.kind === "table" && t.own === 0); assert.deepEqual(t.rows.map((r) => r[0]), ["0", "1", "2", "3"]); assert.equal(t.rows[0][1], "298");
});

test("rate, plan: with none allowed, against the short forms, and each answer is the first that will do", () => {
  for (const level of [90, 95, 99]) for (const limit of [0.001, 0.007, 0.01, 0.1, 0.3, 0.5]) {
    const target = 1 - level / 100, first = (ok: (n: number) => boolean) => { let n = 1; while (!ok(n)) n++; return n; }, v = plan({ limit: `${Number((100 * limit).toPrecision(6))}%`, level: String(level) });
    assert.equal(v.n, first((n) => (1 - limit) ** (n + 1) <= target * (1 + 1e-13)), `flat ${limit} ${level}`);
    assert.equal(v.classical, first((n) => (1 - limit) ** n <= target * (1 + 1e-13)), `classical ${limit} ${level}`);
  }
  assert.equal(checksNeededClassical(0.9, 0, 90), 1);   // 0.1 once is exactly 10%
  for (const c of [0, 4, 1000]) { const v = plan({ c, limit: "2%", start: "earlier", r0: "1%", w0: 60 }); assert.ok(v.at >= 0.95 && v.before! < 0.95); near(v.a0, 1.6, 1e-14); assert.equal(v.flat, checksNeeded(0.02, c, 95, 1, 1)); }
});

test("rate, plan: an earlier view, several allowed, and answers at the ends", () => {
  const a = checkAnswer(rate, stateOf(rate, { ask: "plan", limit: "2%", c: 5, start: "earlier", r0: "1%", w0: 100 }), "view");
  const n = checksNeeded(0.02, 5, 95, 2, 100), flat = checksNeeded(0.02, 5, 95, 1, 1);
  assert.equal(a.lines[0], `If it happens no more than 5 times in ${n} tries, the true rate is 95% likely to be below 2%.`);
  assert.equal(a.lines[1], `This starts from your starting view (1%, counted as 100 observations). With no starting view it would take ${flat}.`);
  const t = a.blocks[0]; assert.ok(t.kind === "table" && t.own === 2); assert.deepEqual(t.rows.map((r) => r[0]), ["0", "4", "5", "6"]);
  assert.equal(a.lines[2], "On its own, this start averages 1.96%, not 1%. Your 1% is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.");
  // A starting view that is already enough: no checks, as "How long to watch" says "No watching needed".
  const state = { ask: "plan", limit: "10%", start: "earlier", r0: "1%", w0: 1000 }, already = checkAnswer(rate, stateOf(rate, state), "already"), v0 = rate.compute(stateOf(rate, state)) as RatePlan;
  assert.deepEqual([v0.n, v0.already, already.big], [0, true, "No checks needed"]);
  assert.equal(already.lines[0], "On your starting view alone (1%, counted as 1,000 observations), the true rate is already 95% likely to be below 10%.");
  assert.equal(already.lines[2], "With no starting view it would take 28. The classical method, which doesn't need a starting view, asks for 29."); assert.equal(already.lines.at(-1), "If your starting view was wrong, or came from a different setting, so is this.");
  assert.match(already.working[1] as string, /Before any check it is already .*, so no checks are needed\.$/);
  const t0 = already.blocks[0]; assert.ok(t0.kind === "table"); assert.deepEqual(t0.rows.map((r) => r[1]), ["None", "None", "None", "None"]);
  assert.match(checkAnswer(rate, stateOf(rate, { ...state, c: 2 }), "already, 2 allowed").lines[0], /below 10%, even if it happens 2 more times straight away\.$/);
  // Each row of the table says "None" exactly when the view is enough for that many allowed.
  for (const limit of ["3%", "4%", "6%"]) for (const r of (rate.compute(stateOf(rate, { ask: "plan", limit, start: "earlier", r0: "1%", w0: 100 })) as RatePlan).rows) assert.equal(r.n === 0, chanceBelow(frac(stateOf(rate, { limit }).limit), r.c, r.c, 2, 100) >= 0.95, `${limit}, row ${r.c}`);
  // A flat start never says "no checks": it knows nothing yet.
  assert.equal(checkAnswer(rate, stateOf(rate, { ask: "plan", limit: "99%" }), "flat, easy").big, "1 check");
  assert.doesNotMatch(textOf(checkAnswer(rate, stateOf(rate, { ask: "plan", limit: "99%" }), "easy")), /Your starting view/);
  const never = checkAnswer(rate, stateOf(rate, { ask: "plan", limit: "0.0000001%" }), "never"); assert.equal(never.none, "That would take more than 1,000,000,000 checks.");
  // The starting view can bring the plan within reach when a flat start, or more allowed, would not be.
  const part = textOf(rate.results(stateOf(rate, { ask: "plan", limit: "0.0000002995%", start: "earlier", r0: "0%", w0: 1e6 }))); assert.match(part, /With no starting view it would take more than 1,000,000,000\./);
});

test("rate, plan: an empty limit starts at 1%, and 0% and 100% are refused", () => {
  assert.equal(frac(stateOf(rate, { ask: "plan", limit: "" }).limit), 0.01);
  for (const limit of ["0%", "100%", "1 in 1", ""]) assert.deepEqual(Object.keys(rate.check!(withPatch(rate.fields, { ask: "plan", limit }))), ["limit"], limit);
  assert.deepEqual(rate.check!(withPatch(rate.fields, { limit: "" })), {});
  assert.deepEqual(rate.check!(withPatch(rate.fields, { ask: "plan", k: 50 })), {});   // the count isn't used
});
