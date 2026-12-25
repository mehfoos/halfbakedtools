import { test } from "node:test";
import assert from "node:assert/strict";
import { expectedPairs, peopleFor, shared, sharedMine } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import match from "./match.ts";

test("match: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, boolean]> = { "match-birthday": [23, 365, true], "match-70": [70, 365, false], "match-pin": [120, 10000, true], "match-million": [30, 1e6, false] };
  checkExamples(match, (e, s, a) => {
    const [n, d, target] = want[e.id], v = match.compute(s);
    assert.equal(v.any, shared(n, d)); assert.equal(v.none, 1 - shared(n, d)); assert.equal(v.mine, sharedMine(n - 1, d));
    assert.equal(v.pairs, n * (n - 1) / 2); assert.equal(v.matching, expectedPairs(n, d));
    assert.equal(v.needed, target ? peopleFor(0.5, d) : undefined);
    assert.equal(a.big, chance(shared(n, d)));
  });
});

test("match: hand-worked answers and wording", () => {
  const a = match.results(stateOf(match));
  assert.equal(a.big, "51%");
  assert.equal(a.lines[1], "There are 253 different pairs among 23, and each pair is a chance of a match. On average there would be 0.693 matching pairs.");
  assert.match(a.lines[2], /^The chance that any of the other 22 has one particular birthday, such as yours, is only 5\.9%\.$/);
  assert.match(a.lines[3], /^For a 50% chance of a match, the group needs 23 or more\.$/);
  assert.match(a.working[0] as string, /\(365 − 1\) \/ 365\..*\(365 − 2\) \/ 365\. And so on, up to the 23rd\.$/);
  assert.equal(match.results(stateOf(match, { n: 2, d: 2 })).big, "50%");
  assert.equal(match.results(stateOf(match, { n: 3, d: 2 })).big, "100%");
  assert.equal(match.results(stateOf(match, { n: 1 })).big, "0%");
});

test("match: 'only' is left out when it would be false", () => {
  const mine = (n: number, d: number) => match.results(stateOf(match, { n, d })).lines[2];
  assert.doesNotMatch(mine(1, 365), /one particular/); assert.doesNotMatch(mine(2, 365), /only/); assert.doesNotMatch(mine(1e6, 10), /only/); assert.match(mine(4, 10), /only/);
});

test("match: the smallest and largest inputs, quickly and with a curve that never jumps", () => {
  for (const n of [1, 2, 3, 4, 111, 1e6]) for (const d of [1, 2, 365, 1e6, 1e9, 1e12]) {
    const start = performance.now(), s = stateOf(match, { n, d, target: "99.9999%" }), v = match.compute(s);
    checkAnswer(match, s, `${n} of ${d}`);
    assert.ok(performance.now() - start < 500); assert.ok(v.line.length <= 2000);
    assert.equal(v.line[0][0], 0); assert.equal(v.line.at(-1)![0], v.xMax);
    if (d >= 365) for (let i = 1; i < v.line.length; i++) assert.ok(v.line[i][1] >= v.line[i - 1][1] - 1e-9 && v.line[i][1] - v.line[i - 1][1] < 0.05);
  }
});

test("match: a group of two", () => {
  assert.equal(checkAnswer(match, stateOf(match, { n: 2 }), "two").lines[2], `The chance that the other one has one particular birthday, such as yours, is ${chance(sharedMine(1, 365))}.`);
});
