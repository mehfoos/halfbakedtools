import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRisks, riskChange, riskFromOddsRatio } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import risk from "./risk.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.abs(b), `${a} is not ${b}`);
type P = Parameters<typeof stateOf>[1];
const answer = (patch: P) => checkAnswer(risk, stateOf(risk, patch), JSON.stringify(patch));

test("risk: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number]> = {
    "risk-doubles": [1e-4, riskChange(1e-4, 2).risk, 1e4], "risk-18": [0.05, riskChange(0.05, 1.18).risk, 1e3], "risk-halves": [0.2, riskChange(0.2, 0.5).risk, 100],
    "risk-or": [0.5, riskFromOddsRatio(0.5, 2), 100], "risk-both": [0.05, 0.059, 1e3] };
  checkExamples(risk, (e, s, a) => {
    const [r0, r1, N] = want[e.id], v = risk.compute(s), c = compareRisks(r0, r1);
    assert.equal(v.r0, r0); near(v.r1, r1); near(v.difference, c.difference); near(v.times!, c.times); near(v.relative!, c.relative); near(v.numberFor1!, c.numberFor1); near(v.oddsRatio!, c.oddsRatio);
    assert.equal(v.people!.N, N); near(v.people!.with, N * r1);
    assert.equal(a.big, `${chance(r0)} becomes ${chance(r1)}`);
  });
});

test("risk: the wording, up and down", () => {
  assert.deepEqual(answer({}).lines, [
    "Out of 10,000 people: 1 without the change, 2 with it. That is 1 more in every 10,000.", "Put another way: one extra case for about every 10,000 people.",
    "In relative terms: 2 times the risk (+100%). In absolute terms: +0.01 percentage points.", "As an odds ratio this change would be 2."]);
  const half = answer({ r0: "20%", times: 0.5 });
  assert.deepEqual(half.lines.slice(0, 3), [
    "Out of 100 people: 20 without the change, 10 with it. That is 10 fewer in every 100.", "Put another way: one fewer case for about every 10 people.",
    "In relative terms: 0.5 times the risk (−50%). In absolute terms: −10 percentage points."]);
  assert.deepEqual(half.working, ["New risk = starting risk × 0.5 = 10%.", "Absolute change = 10% − 20% = −10 percentage points.", "People for one fewer case = 1 ÷ 0.1 = 10."]);
  const or = answer({ r0: "50%", how: "or" });
  assert.equal(or.big, "50% becomes 67%");
  assert.equal(or.lines[3], "An odds ratio of 2 here means 1.33 times the risk. The two are close only when the risk is small.");
  assert.equal(or.working[0], "Starting odds = 50% ÷ (100% − 50%) = 1. New odds = 1 × 2 = 2. New risk = 2 ÷ (1 + 2) = 66.7%.");
});

test("risk: the counts of people are whole numbers", () => {
  // 0.4% to 0.55%: 4, 5.5 and 1.5 in 1,000, so count out of 10,000.
  assert.equal(answer({ r0: "0.4%", how: "both", r1: "0.55%" }).lines[0], "Out of 10,000 people: 40 without the change, 55 with it. That is 15 more in every 10,000.");
  // 0.25% to 0.375%: whole only at a hundred times the first size.
  assert.equal(answer({ r0: "0.25%", how: "both", r1: "0.375%" }).lines[0], "Out of 100,000 people: 250 without the change, 375 with it. That is 125 more in every 100,000.");
  // No round number makes two thirds of it whole: stay at 100 and say "about".
  assert.equal(answer({ r0: "50%", how: "or" }).lines[0], "Out of 100 people: 50 without the change, about 67 with it. That is about 17 more in every 100.");
  // A count below one keeps its decimals.
  assert.equal(answer({ r0: "1 in 300", times: 6 }).lines[0], "Out of 100 people: 0.333 without the change, 2 with it. That is about 2 more in every 100.");
});

test("risk: no change, no risk, and more than 100%", () => {
  for (const p of [{ times: 1 }, { how: "percent", pc: 0 }, { how: "both", r1: "1 in 10000" }, { how: "or", or: 1 }, { r0: "0%" }, { r0: "0%", how: "or" }] as P[]) assert.deepEqual(answer(p).lines, ["The risk doesn't change."]);
  for (const p of [{ r0: "60%", times: 2 }, { r0: "90%", how: "percent", pc: 12 }] as P[]) assert.match(answer(p).none!, /above 100%/);
  assert.equal(answer({ r0: "50%", times: 2 }).big, "50% becomes 100%");
  assert.equal(answer({ r0: "1 in 3", times: 3 }).big, "33% becomes 100%");
  assert.equal(answer({ r0: "20%", how: "percent", dir: "down", pc: 100 }).big, "20% becomes 0%");
  assert.doesNotMatch(textOf(answer({ r0: "0%", how: "both", r1: "5%" })), /relative|odds ratio/);
  answer({ r0: "100%", how: "both", r1: "5%" });
  assert.ok(risk.check!({ ...stateOf(risk), how: "percent", dir: "down", pc: 101 }).pc);
  assert.ok(risk.check!({ ...stateOf(risk, { r0: "100%", how: "both" }), how: "or" }).r0);
});

test("risk: when only part of the range passes 100%, the answer stays and says so", () => {
  const s = stateOf(risk, { r0: "40% (10 to 60)", times: 2 }), a = checkAnswer(risk, s, "part");
  assert.equal(a.big, "40% becomes 80%"); assert.deepEqual(a.unsure!.bars, []);
  assert.equal(a.unsure!.sentence, "Part of your range would take the risk above 100%, which can't be. Check the range or the change.");
  assert.match(answer({ r0: "40% (10 to 50)", times: 2 }).unsure!.sentence!, /from 20% to 100% with the change/);
});

test("risk: the number of people for one case has two figures, or is a whole number from 100 up", () => {
  const says = (r0: string, r1: string) => { const a = answer({ r0, how: "both", r1 }); return [/for about every (.*)\.$/.exec(a.lines[1])![1], / = (\S+)\.$/.exec(a.working.at(-1) as string)![1]]; };
  assert.deepEqual(says("10%", "43.1%"), ["3 people", "3.02"]); assert.deepEqual(says("5%", "7.4%"), ["42 people", "41.7"]);
  assert.deepEqual(says("10%", "90%"), ["1.3 people", "1.25"]); assert.deepEqual(says("10%", "16.17%"), ["16 people", "16.2"]);
  assert.deepEqual(says("5%", "5.3%"), ["333 people", "333"]); assert.deepEqual(says("0%", "100%"), ["1 person", "1"]);
});

test("risk: a small change is still visible, and the group is big enough to show it", () => {
  assert.equal(answer({ r0: "20%", how: "both", r1: "20.2%" }).big, "20% becomes 20.2%");
  assert.match(textOf(answer({ r0: "20%", times: 1.0001 })), /1\.0001 times the risk \(\+0\.01%\)/);
  const tiny = risk.compute(stateOf(risk, { r0: "1 in 1000000000" }));
  assert.equal(tiny.people!.N, 1e9);   // 1 and 2 in 1,000,000,000: a hundred times the largest starting size, where the counts are whole
  assert.equal(risk.compute(stateOf(risk, { r0: "1 in 3000000000" })).people!.N, 1e7);
  for (const r0 of ["1 in 1000000000", "0.3%", "1.25%", "33%"]) for (const p of [{ times: 2 }, { times: 1.000001 }, { how: "or", or: 1000000 }, { how: "or", or: 0.000001 }] as P[]) answer({ r0, ...p });
});

test("risk: an unsure starting risk moves the new risk and the change", () => {
  const u = (p: P) => { const x = risk.compute(stateOf(risk, p)).unsure; return x?.sentence; };
  assert.equal(u({ r0: "5% (2 to 10)", times: 1.5 }), "Because you're not sure of one number, it could be anywhere from 3% to 15% with the change. The absolute change could be anywhere from +1 percentage point to +5 percentage points.");
  assert.equal(u({ r0: "5% (2 to 10)", times: 0.5 }), "Because you're not sure of one number, it could be anywhere from 1% to 5% with the change. The absolute change could be anywhere from −5 percentage points to −1 percentage point.");
  assert.equal(u({ r0: "5% (2 to 10)", how: "both", r1: "6%" }), "Because you're not sure of one number, it could be anywhere from −4 percentage points to +4 percentage points in absolute terms.");
  // With an odds ratio of 4 the change is largest at a starting risk of 1/3 (from 33.3% to 66.7%), inside the range.
  assert.match(u({ r0: "50% (10 to 90)", how: "or", or: 4 })!, /from \+7\.3 percentage points to \+33\.3 percentage points\.$/);
});
