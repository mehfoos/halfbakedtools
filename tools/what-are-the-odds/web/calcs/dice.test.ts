import { test } from "node:test";
import assert from "node:assert/strict";
import { binomPmf, diceDist, diceHighDist, diceLowDist, diceMean, diceSd, distBetween, type DiceGroup, type WholeDist } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import dice from "./dice.ts";

type Patch = Parameters<typeof stateOf>[1];
const answer = (patch: Patch) => checkAnswer(dice, stateOf(dice, patch), JSON.stringify(patch));
const near = (got: number, want: number, rel = 1e-12) => assert.ok(Math.abs(got - want) <= rel * Math.max(1e-300, Math.abs(want)), `got ${got}, want ${want}`);
const total = (d: WholeDist) => d.dist.reduce((s, x) => s + x, 0);

test("dice: the defaults and every example agree with calc.ts and with the counts by hand", () => {
  const want: Record<string, [value: number, by: number, big: string]> = {
    "dice-seven": [6 / 36, distBetween(diceDist([[2, 6]]), 7, 7), "17%"], "dice-ten": [135 / 216, distBetween(diceDist([[3, 6]]), 10, Infinity), "63%"],
    "dice-six": [1 - (5 / 6) ** 4, diceHighDist([[4, 6]]).dist[5], "52%"], "dice-twenty": [1 - (14 / 20) ** 2, distBetween(diceHighDist([[2, 20]]), 15, Infinity), "51%"],
    "dice-mixed": [6 / 24, distBetween(diceDist([[1, 6], [1, 4]]), 8, Infinity), "25%"], "dice-ten-dice": [0.687, distBetween(diceDist([[10, 6]]), 30, 40), "69%"],
  };
  checkExamples(dice, (e, s, a) => {
    const [value, by, big] = want[e.id], got = dice.compute(s).value;
    assert.equal(got, by, e.id); near(got, value, e.id === "dice-ten-dice" ? 1e-4 : 1e-12); assert.equal(a.big, big, e.id);
  });
});

test("dice: every total and every highest and lowest roll, against a count of all the ways", () => {
  for (const groups of [[[2, 6]], [[3, 4]], [[2, 6], [1, 4]], [[1, 2], [1, 3], [2, 5]]] as DiceGroup[][]) {
    let rolls: number[][] = [[]];
    for (const [count, sides] of groups) for (let c = 0; c < count; c++) rolls = rolls.flatMap((r) => Array.from({ length: sides }, (_, f) => [...r, f + 1]));
    for (const [d, of] of [[diceDist(groups), (r: number[]) => r.reduce((a, b) => a + b)], [diceHighDist(groups), (r: number[]) => Math.max(...r)], [diceLowDist(groups), (r: number[]) => Math.min(...r)]] as const) {
      d.dist.forEach((p, i) => near(p, rolls.filter((r) => of(r) === d.min + i).length / rolls.length));
      near(total(d), 1);
    }
  }
});

test("dice: two-sided dice are coins, and the average and spread match the chances", () => {
  diceDist([[20, 2]]).dist.forEach((p, heads) => near(p, binomPmf(heads, 20, 0.5)));
  for (const groups of [[[1, 100]], [[5, 10], [2, 3]], [[50, 100]]] as DiceGroup[][]) {
    const d = diceDist(groups), mean = d.dist.reduce((s, p, i) => s + p * (d.min + i), 0);
    near(mean, diceMean(groups)); near(Math.sqrt(d.dist.reduce((s, p, i) => s + p * (d.min + i - mean) ** 2, 0)), diceSd(groups), 1e-10);
  }
});

test("dice: each thing to look at, each way of asking", () => {
  const f = (x: number) => (x / 6) ** 3, g = (x: number) => ((7 - x) / 6) ** 3, three: Patch = { dice: [{ count: 3 }], k: 4, lo: 3, hi: 4 };
  const value = (look: string, which: string) => dice.compute(stateOf(dice, { ...three, look, which })).value;
  near(value("high", "exactly"), f(4) - f(3)); near(value("high", "least"), 1 - f(3)); near(value("high", "most"), f(4)); near(value("high", "between"), f(4) - f(2));
  near(value("low", "exactly"), g(4) - g(5)); near(value("low", "least"), g(4)); near(value("low", "most"), 1 - g(5)); near(value("low", "between"), g(3) - g(5));
  near(value("total", "exactly"), 3 / 216); near(value("total", "least"), 215 / 216); near(value("total", "most"), 4 / 216); near(value("total", "between"), 4 / 216);
  const line = (look: string, which: string) => answer({ ...three, look, which }).lines[0];
  assert.equal(line("total", "exactly"), "Chance that the total is exactly 4.");
  assert.equal(line("high", "least"), "Chance that the highest single roll is at least 4.");
  assert.equal(line("low", "most"), "Chance that the lowest single roll is at most 4.");
  assert.equal(line("total", "between"), "Chance that the total is between 3 and 4.");
  assert.equal(new Set(["total", "high", "low"].map((look) => answer({ look }).guess!.trap)).size, 3);
});

test("dice: the sentences", () => {
  assert.deepEqual(answer({}).lines, ["Chance that the total is exactly 7.", "The total can be anything from 2 to 12. The average is 7 and the likeliest is 7.", "Of the 36 equally likely ways the dice can land, 6 give this."]);
  assert.equal(answer({ k: 12 }).lines[2], "Of the 36 equally likely ways the dice can land, 1 gives this.");
  assert.match(answer({ dice: [{ count: 3 }] }).lines[1], /average is 10\.5 and the likeliest are 10 and 11\.$/);
  assert.match(answer({ dice: [{}, { sides: 4 }] }).lines[1], /average is 6 and the likeliest are 5 to 7, all equally likely\.$/);
  assert.match(answer({ dice: [{ sides: 20 }] }).lines[1], /average is 10\.5 and every total is equally likely\.$/);
  assert.equal(answer({ dice: [{}], look: "high", k: 3 }).lines[1], "Every value is equally likely.");
  assert.equal(answer({ look: "low", which: "between", lo: 1, hi: 2 }).lines[1], "Both 1 and 2 are included.");
  assert.equal(answer({ dice: [{ count: 2 }, { sides: 4 }] }).say, "2 dice with 6 sides and 1 dice with 4 sides");
  assert.equal(answer({ dice: [{ count: 2 }, { sides: 4 }, { count: 3, sides: 8 }] }).say, "2 dice with 6 sides, 1 dice with 4 sides and 3 dice with 8 sides");
  assert.equal(answer({}).working.at(-1), "Adding up the totals asked for gives 16.7%.");
  // The number of ways is left out once it passes a thousand million: 6^11 is under it, 6^12 is over.
  assert.match(textOf(answer({ dice: [{ count: 11 }], k: 40 })), /equally likely ways the dice can land/);
  assert.doesNotMatch(textOf(answer({ dice: [{ count: 12 }], k: 40 })), /equally likely ways the dice can land/);
});

test("dice: a number the dice can't show, or always show, is exactly 0% or 100%", () => {
  for (const look of ["total", "high", "low"]) {
    assert.equal(answer({ look, k: 500 }).big, "0%"); assert.equal(answer({ look, k: 0 }).big, "0%");
    assert.equal(answer({ look, which: "least", k: 0 }).big, "100%"); assert.equal(answer({ look, which: "least", k: 13 }).big, "0%");
    assert.equal(answer({ look, which: "most", k: 5000 }).big, "100%"); assert.equal(answer({ look, which: "between", lo: 0, hi: 5000 }).big, "100%");
    assert.equal(answer({ look, which: "between", lo: 20, hi: 30 }).big, "0%");
  }
  assert.equal(answer({ k: 500 }).lines[2], "Of the 36 equally likely ways the dice can land, 0 give this.");
});

test("dice: the largest case, and chances too close to 0% or 100% to write", () => {
  const most: Patch = { dice: [{ count: 50, sides: 100 }] }, all: DiceGroup[] = [[50, 100]];
  for (const d of [diceDist(all), diceHighDist(all), diceLowDist(all)]) near(total(d), 1);
  assert.equal(diceDist(all).dist.length, 4951); near(diceDist(all).dist[0], 100 ** -50);
  assert.equal(answer({ ...most, k: 50 }).big, "less than 0.0000000001%");
  assert.equal(answer({ ...most, which: "least", k: 51 }).big, "more than 99.9999%");
  assert.equal(answer({ ...most, which: "least", k: 50 }).big, "100%");
  assert.equal(answer({ ...most, k: 2525 }).big, chance(diceDist(all).dist[2475]));
  for (const look of ["total", "high", "low"]) for (const which of ["exactly", "least", "most", "between"]) for (const k of [0, 50, 2000, 5000]) answer({ ...most, look, which, k, lo: k, hi: 5000 });
  answer({ dice: [{ sides: 2 }], k: 1 });
});

test("dice: the chart starts at the smallest total and never runs past what the dice can show", () => {
  for (const [patch, from, to] of [[{}, 2, 12], [{ k: 500 }, 2, 12], [{ dice: [{ count: 10 }] }, 10, 60], [{ look: "high" }, 1, 6]] as [Patch, number, number][]) {
    const b = answer(patch).blocks[0]; assert.ok(b.kind === "dist");
    assert.deepEqual([b.points[0][0], b.points.at(-1)![0], b.caption], [from, to, ""]);
  }
  const wide = answer({ dice: [{ count: 50, sides: 100 }], which: "least", k: 5000 }).blocks[0]; assert.ok(wide.kind === "dist");
  // The highest roll of dice of different kinds can have two peaks, so all of it is shown.
  const two = answer({ dice: [{ count: 5, sides: 98 }, { count: 45, sides: 24 }], look: "high", k: 24 }).blocks[0]; assert.ok(two.kind === "dist");
  assert.deepEqual([two.points.length, two.caption], [98, ""]);
  assert.ok(wide.points[0][0] >= 50 && wide.points.at(-1)![0] <= 5000 && wide.caption);
});

test("dice: refusals", () => {
  const bad = (patch: Record<string, unknown>) => dice.check!({ ...stateOf(dice), ...patch });
  assert.deepEqual(bad({ dice: [{ count: 30, sides: 6 }, { count: 21, sides: 4 }] }), { "dice.1.count": "No more than 50 dice in all." });
  assert.deepEqual(bad({ dice: [{ count: 30, sides: 6 }, { count: 20, sides: 4 }] }), {});
  assert.deepEqual(bad({ which: "between", lo: 9, hi: 8 }), { hi: 'This can\'t be less than the "from" figure, 9.' });
  assert.deepEqual(bad({ which: "between", lo: 8, hi: 8 }), {});
  assert.deepEqual(bad({ which: "exactly", lo: 9, hi: 8 }), {});
});

test("dice: between a number and itself reads as exactly, and a number can be as large as the largest total", () => {
  const a = answer({ which: "between", lo: 7, hi: 7 }), b = answer({ which: "exactly", k: 7 });
  assert.equal(a.lines[0], "Chance that the total is exactly 7."); assert.equal(a.big, b.big); assert.doesNotMatch(textOf(a), /between 7 and 7|Both 7 and 7/);
  assert.match(textOf(answer({ which: "between", lo: 6, hi: 8 })), /Both 6 and 8 are included\./);
  // No more than 50 dice in all, with up to 100 sides each, so the largest total there can be is 5,000: the most a number can be.
  const most = { dice: [{ count: 50, sides: 100 }], which: "least", k: 5000 };
  assert.deepEqual(dice.check!(stateOf(dice, most)), {}); assert.equal(dice.fields.k.type === "number" && dice.fields.k.max, 5000);
  assert.deepEqual(Object.keys(dice.check!({ ...stateOf(dice), dice: [{ count: 50, sides: 100 }, { count: 1, sides: 100 }] })), ["dice.1.count"]);
  assert.match(answer(most).big!, /^less than /);
});
