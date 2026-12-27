import { test } from "node:test";
import assert from "node:assert/strict";
import { atScore, normalBetween, normalBeyond, normalCdf, normalDensity, normalInv, normalUpper, plusSteps, standardScore } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import unusual from "./unusual.ts";

type P = Parameters<typeof stateOf>[1];
const near = (got: number, want: number, rel = 1e-9) => assert.ok(Math.abs(got - want) <= rel * Math.abs(want), `got ${got}, want ${want}`);
const run = (patch: P, name = JSON.stringify(patch)) => checkAnswer(unusual, stateOf(unusual, patch), name);

test("normalBetween: symmetric shares, far tails, both sides and nothing at all", () => {
  near(normalBetween(-1, 1), 0.6826894921); near(normalBetween(-2, 2), 0.9544997361); near(normalBetween(-3, 3), 0.9973002039);
  near(normalBetween(5, 6), normalUpper(5) - normalUpper(6), 1e-14); near(normalBetween(5, 6), 2.866515718791939e-7 - 9.86587645037698e-10);
  assert.equal(normalBetween(-6, -5), normalBetween(5, 6));
  for (const z of [-9, -1, 0, 2.5]) assert.equal(normalBetween(z, z), 0);
  near(normalBetween(0, 1), 0.5 - normalUpper(1), 1e-14); near(normalBetween(-1, 2.5), 1 - normalUpper(2.5) - normalUpper(1), 1e-14); near(normalBetween(-40, 40), 1);
  near(normalBetween(-1e-12, 1e-12), 2e-12 * normalDensity(0), 1e-12);
});

test("the normal functions: the two ways of working out a tail meet, and the inverse undoes it", () => {
  near(normalUpper(2 - 1e-13), normalUpper(2), 1e-11);
  for (const z of [0.3, 1.99, 2, 2.01, 7, 30]) {   // the slope of the tail is minus the density
    const h = 1e-5; near((normalUpper(z - h) - normalUpper(z + h)) / (2 * h), normalDensity(z), 1e-6);
    near(normalUpper(z) + normalUpper(-z), 1, 1e-15); near(normalBeyond(-z), 2 * normalUpper(z), 1e-15);
  }
  for (const p of [1e-300, 1e-20, 1e-7, 0.01, 0.4999, 0.5001, 0.7, 0.999]) near(normalCdf(normalInv(p)), p, 1e-11);
  for (const p of [0, 1, -0.1, 1.1, NaN]) assert.ok(Number.isNaN(normalInv(p)));
  assert.equal(normalInv(0.5), 0); assert.equal(normalUpper(Infinity), 0); assert.equal(normalUpper(-Infinity), 1);
});

test("sums of typed numbers have no stray digits", () => {
  for (const [a, b, k, want] of [[10.02, 0.04, -1, 9.98], [0, 0.1, 3, 0.3], [1005.1, 1005, -1, 0.1], [-5, 2.5, 2, 0], [1e-7, 1e-7, 2, 3e-7], [1e12, 1, 1, 1e12 + 1]]) assert.equal(plusSteps(a, b, k), want);
  assert.equal(standardScore(1.4, 1, 0.1), 0.4 / 0.1);
});

test("unusual: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, string]> = {
    "unusual-flour": [normalUpper(1.25), "10.56"], "unusual-test": [normalUpper(2), "2.28"],
    "unusual-bolts": [normalBetween(-3, 2), "97.59"], "unusual-top": [atScore(62, 9, normalInv(0.9)), "73.53"],
  };
  checkExamples(unusual, (e, s, a) => {
    const v = unusual.compute(s), got = v.tail ?? v.value!;
    near(got, want[e.id][0], 1e-12);
    assert.equal((e.id === "unusual-top" ? got : 100 * got).toFixed(2), want[e.id][1], e.id);
    assert.equal(a.big, e.id === "unusual-top" ? "73.53 marks" : chance(got, false));
  });
});

test("unusual: one value, sentence by sentence", () => {
  const a = run({});
  assert.equal(a.say, "“Weight of a bag of flour”: 1,000 g");
  assert.deepEqual(a.lines, ["1,000 g is 1.25 standard deviations below the average. This share of values is that low or lower.", "Counting both directions, 21% of values are at least this far from the average.", "11% of values are below 1,000 g."]);
  assert.deepEqual(a.working, ["1,000 − 1,005 = −5, and −5 ÷ 4 = −1.25: the value is 1.25 standard deviations below the average.", "On a bell curve, the share of values more than 1.25 standard deviations below the average is 10.6%. It depends only on that number, whatever is being measured."]);
  const t = a.blocks.find((b) => b.kind === "table"); assert.ok(t?.kind === "table");
  assert.deepEqual(t.rows, [["1 standard deviation", "1,001 to 1,009", "16%"], ["2 standard deviations", "997 to 1,013", "2.3%"], ["3 standard deviations", "993 to 1,017", "0.13% (about 1 in 740)"]]);
  assert.match(run({ x: 1009 }).lines[0], /^1,009 g is 1 standard deviation above the average\. This share of values is that high or higher\.$/);
  assert.match(run({ x: 1005.01 }).lines[0], /^1,005\.01 g is 0\.0025 standard deviations above/);
});

test("unusual: the average itself", () => {
  const a = run({ x: 1005 });
  assert.equal(a.big, "50%"); assert.equal(a.guess, null);
  assert.deepEqual(a.lines, ["1,005 g is the average: half of values are higher and half are lower.", "50% of values are below 1,005 g."]);
  assert.equal(a.working[0], "1,005 − 1,005 = 0, and 0 ÷ 4 = 0: the value is the average.");
});

test("unusual: far out is never 0% or 100%, and says how to read it", () => {
  const warns = (x: number) => run({ x }).lines.some((l) => l.startsWith("This far from the average"));
  for (const [x, z] of [[1037, 8], [973, -8]]) {
    const a = run({ x }); assert.equal(unusual.compute(stateOf(unusual, { x })).z, z);
    assert.equal(a.big, "less than 0.0000000001%"); assert.ok(warns(x));
    assert.ok(a.lines.includes(z > 0 ? "More than 99.9999% of values are below 1,037 g." : "Less than 0.0000000001% of values are below 973 g."), a.lines.join());
  }
  assert.ok(!warns(1021) && !warns(989) && warns(1021.1));
  for (const [mean, sd, x] of [[0, 1e-12, 1e12], [-1e12, 1e12, 1e12], [1e12, 1e-12, 1e12], [1e12, 1, 1e12 + -1]]) run({ mean, sd, x });
});

test("unusual: the curve runs four standard deviations each way, further to take in a value, and shades the value's side", () => {
  const curve = (patch: P) => { const b = run(patch).blocks[0]; return b.kind === "density" ? b : null; };
  const a = curve({})!; assert.deepEqual([a.xMin, a.xMax, a.range, a.seen], [989, 1021, [989, 1000], { x: 1000, text: "1,000 g" }]);
  assert.ok(a.points.some(([x]) => x === 1000)); assert.equal(a.points[0][0], 989); assert.equal(a.points.at(-1)![0], 1021);
  assert.equal(a.tip!(1005), "Above 1,005 g: 50% of values");
  const far = curve({ x: 1037 })!; assert.deepEqual([far.xMin, far.xMax, far.range], [989, 1039, [1037, 1039]]);
  assert.equal(curve({ x: 1200 }), null); assert.equal(curve({ mean: 1e12, sd: 1e-3, x: 1e12 }), null);
});

test("unusual: a negative average, no unit and no name", () => {
  const a = run({ name: " ", unit: "", mean: -5, sd: 2.5, x: 0 });
  assert.equal(a.say, "“The measurement”: 0"); assert.match(a.lines[0], /^0 is 2 standard deviations above the average\./);
  assert.match(a.working[0] as string, /^0 − \(−5\) = 5, and 5 ÷ 2\.5 = 2: /);
  const t = a.blocks.find((b) => b.kind === "table"); assert.ok(t?.kind === "table"); assert.equal(t.rows[0][1], "−7.5 to −2.5");
});

test("unusual: the share between two values", () => {
  const a = run({ ask: "between" });
  assert.equal(a.say, "“Weight of a bag of flour”: 1,000 to 1,010 g"); assert.equal(a.big, chance(normalBetween(-1.25, 1.25)));
  assert.deepEqual(a.lines, ["Share of values between 1,000 g and 1,010 g.", "11% are below 1,000 g and 11% are above 1,010 g."]);
  assert.deepEqual(a.working, ["1,000 is 1.25 standard deviations below the average and 1,010 is 1.25 above.", "Taking the share below 1,000 and the share above 1,010 from 100% leaves 78.9%."]);
  assert.equal(a.guess, null);
  assert.equal(run({ ask: "between", lo: 1001, hi: 1001 }).big, "0%");
  assert.equal(run({ ask: "between", lo: 1005, hi: 1009 }).working[0], "1,005 is the average and 1,009 is 1 standard deviation above the average.");
  assert.equal(run({ ask: "between", lo: 1001, hi: 1005 }).working[0], "1,001 is 1 standard deviation below the average and 1,005 is the average.");
  assert.match(run({ ask: "between", lo: 900, hi: 1100 }).big!, /^more than 99\.9999%$/); assert.match(run({ ask: "between", lo: 1090, hi: 1100 }).big!, /^less than/);
});

test("unusual: the value that cuts off a share", () => {
  const a = run({ ask: "cut" });
  assert.equal(a.big, "1,011.58 g");   // 1005 + 4 x 1.644854
  assert.deepEqual(a.lines, ["95% of values are below this and 5% are above.", "It is 1.64 standard deviations above the average."]);
  assert.deepEqual(a.working, ["On a bell curve, 95% of values lie below 1.64 standard deviations above the average.", "1,005 + 1.6449 × 4 = 1,011.58."]);
  const half = run({ ask: "cut", share: "50%" }); assert.equal(half.big, "1,005 g"); assert.equal(half.lines[1], "It is the average.");
  const low = run({ ask: "cut", share: "1 in 20", unit: "" }); assert.equal(low.big, "998.42"); assert.equal(low.lines[0], "5% of values are below this and 95% are above."); assert.equal(low.working[1], "1,005 − 1.6449 × 4 = 998.42.");
  assert.equal(run({ ask: "cut", share: "99.95%" }).lines[0], "99.95% of values are below this and 0.05% are above.");
  assert.equal(run({ ask: "cut", mean: 0, sd: 1, share: "2.5%", unit: "" }).big, "−1.96");
  for (const share of ["0.0000000001%", "99.9999999999%", "1 in 1000000000000"]) run({ ask: "cut", share });
});

test("unusual: refusals", () => {
  const said = (patch: Record<string, unknown>) => { const s = { ...stateOf(unusual), ...patch }; return { ...unusual.check!(s), ...problems(unusual.fields, s) }; };
  assert.deepEqual(said({ ask: "between", lo: 1011 }), { hi: "This can't be less than the \"from\" figure, 1,011." });
  assert.deepEqual(said({ lo: 1011 }), {});
  assert.deepEqual(said({ sd: 0 }), { sd: "Enter a number above 0." }); assert.deepEqual(said({ sd: -1 }), { sd: "Enter a number above 0." });
  for (const v of [0, 100]) assert.deepEqual(said({ ask: "cut", share: { v, unit: "%", unsure: false, lo: null, hi: null } }), { share: "Enter a number above 0 and below 100." });
  assert.deepEqual(said({ x: 1e13 }), { x: "Enter a number from −1,000,000,000,000 to 1,000,000,000,000." });
  assert.deepEqual(said({ sd: 1e-13 }), { sd: "Enter a number from 0.000000000001 to 1,000,000,000,000." });
});

test("unusual: a cut-off more than four standard deviations out carries the same warning as a value that far out", () => {
  const far = run({ ask: "cut", share: "99.9999%" }), near4 = run({ ask: "cut", share: "99%" });
  assert.equal(far.lines.at(-1), "This far from the average the value is very sensitive to the exact shape of the curve. Read it as “a long way out”, not as an exact figure.");
  assert.doesNotMatch(near4.lines.join(" "), /very sensitive/);
  assert.match(run({ ask: "cut", share: "0.0001%" }).lines.at(-1)!, /very sensitive/);
});
