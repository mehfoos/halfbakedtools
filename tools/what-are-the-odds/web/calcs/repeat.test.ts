import { test } from "node:test";
import assert from "node:assert/strict";
import { atLeastOnce, binomAllow, binomAtLeast, binomAtMost, binomBetween, binomBetweenPeak, binomPmf, chanceForAtLeast, triesFor, triesForAtLeast } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import repeat from "./repeat.ts";

test("repeat: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, number> = {
    "repeat-1pc": atLeastOnce(0.01, 100), "repeat-flood": atLeastOnce(0.01, 25), "repeat-checks": atLeastOnce(0.05, 20), "repeat-six": atLeastOnce(1 / 6, 4),
    "repeat-penalties": binomAtLeast(8, 10, 0.7), "repeat-heads": binomPmf(5, 10, 0.5), "repeat-packs": triesFor(0.9, 0.05),
    "repeat-lottery": atLeastOnce(1 / 45057474, 2600), "repeat-series": binomAtLeast(4, 7, 0.6),
    "repeat-between": binomBetween(45, 55, 100, 0.5), "repeat-all20": chanceForAtLeast(20, 20, 0.95), "repeat-seats": binomAllow(0.95, 200, 0.9),
  };
  checkExamples(repeat, (e, s, a) => {
    assert.equal(repeat.compute(s).value, want[e.id], e.id);
    assert.equal(a.big, e.id === "repeat-packs" ? `${want[e.id]} tries` : e.id === "repeat-seats" ? "Allow for 187" : e.id === "repeat-all20" ? "99.75%" : chance(want[e.id]));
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

test("repeat: between two counts", () => {
  const run = (patch: Parameters<typeof stateOf>[1]) => { const s = stateOf(repeat, { name: "Heads", p: "50%", n: 100, ask: "number", which: "between", ...patch }); return { v: repeat.compute(s), a: checkAnswer(repeat, s, JSON.stringify(patch)) }; };
  const { v, a } = run({ lo: 45, hi: 55 });
  assert.equal(v.value.toFixed(4), "0.7287"); assert.equal(v.value, binomBetween(45, 55, 100, 0.5));
  assert.deepEqual(a.lines, ["Chance that “Heads” happens between 45 and 55 times in 100 tries.", "Both 45 and 55 are included.", "On average it would happen 50 times."]);
  assert.equal(a.working[1], "Adding that up for j from 45 to 55 gives 72.9%.");
  const d = a.blocks[0]; assert.ok(d.kind === "dist"); assert.deepEqual(d.ask, [45, 55]);
  // The same count twice is "exactly" that count, and every count is certain.
  const same = run({ lo: 45, hi: 45 }).a, exactly = run({ which: "exactly", k: 45 }).a; assert.deepEqual([same.big, same.lines, same.working], [exactly.big, exactly.lines, exactly.working]);
  assert.equal(run({ lo: 0, hi: 100 }).a.big, "100%"); assert.match(run({ lo: 1, hi: 100 }).a.big!, /^more than 99\.9/);
  assert.equal(run({ p: "0%", lo: 1, hi: 3 }).a.big, "0%"); assert.equal(run({ p: "100%", lo: 1, hi: 100 }).a.big, "100%");
  // Both ends are brought into view when they are out in a tail.
  const far = run({ n: 1000, lo: 600, hi: 620 }).a.blocks[0]; assert.ok(far.kind === "dist" && far.points.at(-1)![0] === 620);
  for (const [lo, hi] of [[0, 1], [499000, 501000], [999999, 1000000]]) run({ n: 1000000, lo, hi });
});

test("repeat: an unsure chance and \"between\", with the peak inside the range and outside it", () => {
  const range = (p: string, lo: number, hi: number) => { const u = repeat.compute(stateOf(repeat, { p, n: 100, ask: "number", which: "between", lo, hi })).unsure!; return [u.lo, u.hi]; };
  assert.deepEqual(range("1% (0.5 to 10)", 1, 3), [chance(binomBetween(1, 3, 100, 0.1)), chance(binomBetween(1, 3, 100, binomBetweenPeak(1, 3, 100)))]);
  assert.deepEqual(range("10% (5 to 20)", 1, 3), [chance(binomBetween(1, 3, 100, 0.2)), chance(binomBetween(1, 3, 100, 0.05))]);
  assert.deepEqual(range("1% (0 to 10)", 0, 3), [chance(binomBetween(0, 3, 100, 0.1)), "100%"]);
});

test("repeat: the chance needed each time", () => {
  const run = (patch: Parameters<typeof stateOf>[1]) => { const s = stateOf(repeat, { ask: "needed", ...patch }); return { v: repeat.compute(s), a: checkAnswer(repeat, s, JSON.stringify(patch)) }; };
  const all = run({ name: "A part works", n: 20, need: 20 });
  assert.equal(all.a.big, "99.75%"); assert.ok(Math.abs(all.v.value - 0.95 ** 0.05) < 1e-13);
  assert.deepEqual(all.a.lines, ["The chance each time has to be at least this, for a 95% chance that “A part works” happens at least 20 times in 20 tries.", "That is every one of the 20 tries."]);
  assert.deepEqual(all.a.working, ["The chance of at least 20 in 20 tries rises as the chance each time rises.",
    "For all 20 tries it is the chance each time multiplied by itself 20 times, so the chance each time must be the 20th root of 95%: 99.744%.",
    "Check: with 99.744% each time, the chance of at least 20 in 20 tries is 95%.",
    "The answer above is rounded up in its last figure, to 99.75%, so that the printed chance is still enough."]);
  // Whatever is asked, the printed chance is never below the one that is needed.
  for (const n of [2, 7, 20, 365]) for (const need of [1, 2, n]) for (const target of ["50%", "95%", "99.9%"]) {
    const { v, a } = run({ n, need, target }), shown = Number(/^([\d.]+)%/.exec(a.big!)![1]) / 100;
    assert.ok(shown >= v.value - 1e-15 && shown - v.value < 0.01, `${need} of ${n} at ${target}: ${a.big} against ${v.value}`);
  }
  assert.equal(run({ target: "80%" }).a.working[1], "The chance of none in 100 tries must be no more than 100% − 80%, so the chance of a miss each time must be no more than the 100th root of that: 98.4%. The chance each time is 100% minus that.");
  assert.equal(run({ need: 3, target: "80%" }).a.working[1], "The calculator searches for the chance each time at which it is exactly 80%: 4.23%.");
  assert.match(run({ need: 3, target: "80%" }).a.lines[0], /for an 80% chance/);
  const one = run({ n: 1 }).a; assert.equal(one.big, "95%"); assert.equal(one.lines.length, 1);
  for (const x of [run({ n: 1000000, target: "0.0001%" }), run({ n: 1000, need: 1000, target: "99.9999999%" }), run({ n: 1000000, need: 1000 })]) { assert.equal(x.a.guess, null); assert.doesNotMatch(x.a.big!, /^(0|100)%/); }
  assert.deepEqual(repeat.check!({ ...stateOf(repeat), ask: "needed", n: 5, need: 6 }), { need: "This can't be more than the number of tries, 5." });
  // The chance box is not on the page, so what is in it doesn't matter.
  assert.deepEqual(repeat.check!({ ...stateOf(repeat, { p: "0%" }), ask: "needed" }), {});
});

test("repeat: how many to allow for", () => {
  const run = (patch: Parameters<typeof stateOf>[1]) => { const s = stateOf(repeat, { name: "A guest turns up", p: "90%", n: 200, ask: "allow", ...patch }); return { v: repeat.compute(s), a: checkAnswer(repeat, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  assert.deepEqual([v.value, v.at!.toFixed(4), v.below!.toFixed(4)], [187, "0.9680", "0.9434"]);
  assert.deepEqual([v.at, v.below], [binomAtMost(187, 200, 0.9), binomAtMost(186, 200, 0.9)]);
  assert.deepEqual(a.lines, ["“A guest turns up” happens no more than 187 times in 200 tries with a chance of 96.8%.", "That is the smallest number that covers you at least 95% of the time.", "Allowing for one fewer, 186, would cover 94.34%.", "On average it would happen 180 times.",
    "This treats every try as separate. If tries go together, as when guests come in pairs or families, the count swings more than this, so allow for more."]);
  assert.equal(a.working[1], "Adding these up from j = 0, the running total first reaches 95% at j = 187, where it is 96.8%.");
  const d = a.blocks[0]; assert.ok(d.kind === "dist"); assert.deepEqual(d.ask, [0, 187]);
  const none = run({ p: "0%" }); assert.equal(none.v.value, 0); assert.equal(none.a.lines.length, 3); assert.match(none.a.lines[0], /a chance of 100%\.$/);
  assert.match(run({ p: "100%" }).a.lines[2], /199, would cover 0%\.$/);
  assert.match(run({ target: "99.99999%", n: 1000000 }).a.lines[0], /a chance of 99\.99999\d*%\.$/);
  assert.match(run({ target: "1 in 20" }).a.lines[1], /at least 5% of the time/);
  assert.deepEqual([run({ p: "1% (0.5 to 5)", n: 100 }).v.unsure!.lo, run({ p: "1% (0.5 to 5)", n: 100 }).v.unsure!.hi], [0.005, 0.05].map((p) => String(binomAllow(0.95, 100, p))));
});

test("repeat: an upper end below the lower one, too many, and targets of 0% and 100%, are refused", () => {
  const wrong = (patch: object) => repeat.check!({ ...stateOf(repeat), n: 10, ask: "number", which: "between", ...patch });
  assert.deepEqual(wrong({ lo: 4, hi: 3 }), { hi: "This can't be less than the \"from\" figure, 4." });
  assert.deepEqual(wrong({ lo: 4, hi: 11 }), { hi: "This can't be more than the number of tries, 10." });
  assert.deepEqual(wrong({ lo: 4, hi: 4, k: 99 }), {}); assert.deepEqual(wrong({ lo: 4, hi: 3, which: "least" }), {}); assert.deepEqual(wrong({ lo: 4, hi: 3, ask: "once" }), {});
  for (const target of ["0%", "100%"]) assert.equal(problems(repeat.fields, { ...stateOf(repeat, { target }) }).target, "Enter a number above 0 and below 100.");
});
