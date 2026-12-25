import { test } from "node:test";
import assert from "node:assert/strict";
import { convertChance, fromDecimal, fromFractional, fromMoneyline, fromOddsAgainst, fromOddsFor, fromOneIn } from "../calc.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import type { Block } from "./types.ts";
import convert from "./convert.ts";

type P = Parameters<typeof stateOf>[1];
const cells = (patch: P): string[] => { const t: Block = checkAnswer(convert, stateOf(convert, patch), JSON.stringify(patch)).blocks[0]; if (t.kind !== "table") throw new Error("no table"); return t.rows.map((r) => r[1] as string); };

test("convert: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, number> = { "convert-4to1": fromOddsAgainst(4, 1), "convert-evens": fromOddsAgainst(1, 1), "convert-decimal": fromDecimal(1.5), "convert-half": 0.005 };
  checkExamples(convert, (e, s) => assert.deepEqual(convert.compute(s), { p: want[e.id], ...convertChance(want[e.id]) }));
});

test("convert: the same chance from every form gives the same table", () => {
  const fifth = ["20%", "1 in 5", "4 to 1", "1 to 4", "5", "4/1", "+400"];
  const forms: [P, number][] = [[{ from: "percent", a: 20 }, 0.2], [{ from: "onein", a: 5 }, fromOneIn(5)], [{ from: "against", a: 4, b: 1 }, 0.2], [{ from: "for", a: 1, b: 4 }, fromOddsFor(1, 4)],
    [{ from: "decimal", a: 5 }, 0.2], [{ from: "fractional", a: 4, b: 1 }, fromFractional(4, 1)], [{ from: "moneyline", a: 400 }, fromMoneyline(400)]];
  for (const [patch, p] of forms) { assert.deepEqual(cells(patch), fifth); assert.equal(convert.compute(stateOf(convert, patch)).p, p); }
  assert.deepEqual(cells({ from: "moneyline", a: -200 }), ["66.7%", "2 in 3", "2 to 1 on", "2 to 1", "1.5", "1/2", "−200"]);
  assert.deepEqual(cells({ from: "against", a: 5, b: 1 }).slice(0, 2), ["16.7%", "1 in 6"]);
  assert.equal(cells({ a: 1, b: 1 })[6], "+100");
  assert.deepEqual(cells({ from: "percent", a: 99.5 }), ["99.5%", "1 in 1.005", "199 to 1 on", "199 to 1", "1.005", "0.00503/1", "−19,900"]);
});

test("convert: ratios in whole numbers where there are any, and the visitor's own form as typed", () => {
  assert.deepEqual(cells({ from: "fractional", a: 11, b: 4 }), ["26.7%", "4 in 15", "11 to 4", "4 to 11", "3.75", "11/4", "+275"]);
  assert.deepEqual(cells({ from: "decimal", a: 3.75 }).slice(2, 6), ["11 to 4", "4 to 11", "3.75", "11/4"]);
  assert.equal(cells({ from: "against", a: 1, b: 4 })[2], "1 to 4"); assert.equal(cells({ from: "for", a: 4, b: 1 })[2], "4 to 1 on");
  assert.equal(cells({ from: "for", a: 10, b: 4 })[3], "10 to 4"); assert.equal(cells({ from: "for", a: 10, b: 4 })[2], "5 to 2 on"); assert.equal(cells({ from: "fractional", a: 2, b: 4 })[5], "2/4");
  assert.equal(cells({ from: "onein", a: 1.5 })[1], "1 in 1.5"); assert.equal(cells({ from: "percent", a: 12.3 })[2], "7.13 to 1"); assert.equal(cells({ from: "percent", a: 12.3 })[1], "1 in 8.13");
  assert.deepEqual(cells({ from: "decimal", a: 2 }).slice(1, 4), ["1 in 2", "1 to 1", "1 to 1"]);
});

test("convert: the working and the note on betting odds", () => {
  const work = (patch: P) => convert.results(stateOf(convert, patch)).working[0];
  assert.equal(work({}), "4 to 1 against: 1 ÷ (4 + 1) = 20%.");
  assert.equal(work({ from: "for" }), "4 to 1 in favour: 4 ÷ (4 + 1) = 80%.");
  assert.equal(work({ from: "percent", a: 0.5 }), "0.5%: 100 ÷ 0.5 = 200, so 1 in 200.");
  assert.equal(work({ from: "onein", a: 8 }), "1 in 8: 1 ÷ 8 = 12.5%.");
  assert.equal(work({ from: "decimal", a: 1.5 }), "Decimal odds of 1.5: 1 ÷ 1.5 = 66.7%.");
  assert.equal(work({ from: "fractional", a: 9, b: 2 }), "9/2: 2 ÷ (9 + 2) = 18.2%.");
  assert.equal(work({ from: "moneyline", a: 400 }), "+400: 100 ÷ (400 + 100) = 20%.");
  assert.equal(work({ from: "moneyline", a: -200 }), "−200: 200 ÷ (200 + 100) = 66.7%.");
  for (const [from, a, n] of [["percent", 20, 2], ["onein", 5, 2], ["against", 4, 2], ["for", 4, 2], ["decimal", 5, 3], ["fractional", 4, 3], ["moneyline", 400, 3]] as const) assert.equal(convert.results(stateOf(convert, { from, a })).blocks.length, n);
});

test("convert: numbers a form can't take are reported, and replaced only when the form changes", () => {
  const problem = (from: string, a: number, b = 1) => convert.check!({ from, a, b }).a ?? "";
  for (const [from, a] of [["percent", 0], ["percent", 100], ["onein", 1]] as const) assert.match(problem(from, a), /exactly 0% or 100%/);
  for (const [from, a] of [["percent", -1], ["percent", 101], ["onein", 0.5], ["decimal", 1], ["moneyline", 99], ["moneyline", -99.9], ["against", 0], ["for", -1], ["fractional", 0], ["against", 1e300], ["onein", 1e13]] as const) assert.ok(problem(from, a), `${from} ${a}`);
  for (const [from, a] of [["percent", 1e-9], ["percent", 99.9999], ["onein", 1.0001], ["onein", 1e11], ["decimal", 1.0001], ["moneyline", 100], ["moneyline", -100], ["moneyline", -1e6], ["for", 1e6], ["fractional", 1e-6]] as const) { assert.equal(problem(from, a), "", `${from} ${a}`); cells({ from, a }); }
  const s = { from: "moneyline", a: 4, b: 1 }; convert.fix!(s); assert.equal(s.a, 400);
});
