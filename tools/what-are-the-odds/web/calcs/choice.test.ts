import { test } from "node:test";
import assert from "node:assert/strict";
import { breakEvenChance, expected } from "../calc.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import { decode, encode, queryText } from "../state.ts";
import choice from "./choice.ts";

const two = (a: object[], b: object[]) => ({ options: [{ name: "A", outcomes: a }, { name: "B", outcomes: b }] }) as Parameters<typeof stateOf>[1];
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

test("choice: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, { lists: [number, number][][]; big: string; level: number | null }> = {
    "choice-warranty": { lists: [[[-80, 1]], [[-400, 0.15], [0, 0.85]]], big: "“Go without” comes out ahead by £20 on average", level: breakEvenChance(-400, 0, -80) },
    "choice-lottery": { lists: [[[999998, 1e-6], [-2, 1 - 1e-6]], [[0, 1]]], big: "“Don't” comes out ahead by £1 on average", level: breakEvenChance(999998, -2, 0) },
    "choice-phone": { lists: [[[-95, 1]], [[-1200, 0.02], [-150, 0.2], [0, 0.78]]], big: "“Don't insure” comes out ahead by £41 on average", level: null },
  };
  checkExamples(choice, (e, s, a) => {
    const w = want[e.id], v = choice.compute(s);
    w.lists.forEach((l, i) => { const x = expected(l); near(v.options[i].mean, x.mean); assert.equal(v.options[i].worst.value, x.min); assert.equal(v.options[i].best.value, x.max); });
    assert.equal(a.big, w.big);
    assert.equal(v.breakEvens.length, w.level === null ? 0 : 1);
    if (w.level !== null) near(v.breakEvens[0].chance, w.level);
  });
});

test("choice: the sentences of the default", () => {
  const a = choice.results(stateOf(choice)), all = textOf(a);
  assert.match(all, /With “Go without” there is a 15% chance of −£400\. The average doesn't show that\./);
  assert.match(all, /“Go without” and “Buy the warranty” come out level when the chance of “It needs a repair” is 20%\. You entered 15%\./);
  const bars = a.blocks.filter((b) => b.kind === "bars");
  assert.deepEqual(bars.map((b) => b.rows.map((r) => r.label)), [["For certain: −£80"], ["It needs a repair: −£400", "Otherwise: £0"]]);
  assert.deepEqual(a.working, ["“Buy the warranty”: −£80 × 100% = −£80.", "“Go without”: −£400 × 15% + £0 × 85% = −£60."]);
});

test("choice: what is left over, and chances that pass 100%", () => {
  const s = stateOf(choice, two([{ value: 1, chance: "10%" }, { value: 2, chance: "20%" }, { value: 3, chance: "70%" }, { value: -9 }], [{ value: 0 }])), v = choice.compute(s);
  assert.equal(v.options[0].chances[3], 0); assert.equal(v.options[0].worst.value, 1);   // "Otherwise" can't happen here
  near(v.options[0].mean, 2.6);
  s.options[0].outcomes[2].chance.v = 70.1;
  assert.deepEqual(choice.check!(s), { "options.0.outcomes.2.chance": "These chances add up to more than 100%." });
  s.options[0].outcomes[2].chance.v = 70; s.options[1].outcomes[0].value = 1e13;
  assert.deepEqual(Object.keys(choice.check!(s)), ["options.1.outcomes.0.value"]);
});

test("choice: level options, equal worst cases, small differences and units", () => {
  const big = (patch: Parameters<typeof stateOf>[1]) => checkAnswer(choice, stateOf(choice, patch), JSON.stringify(patch)).big;
  assert.equal(big(two([{ value: 3 }], [{ value: 30, chance: "10%" }, { value: 0 }])), "The options come out the same on average");
  assert.equal(big({ options: [3, 3, 1].map((value, i) => ({ name: "ABC"[i], outcomes: [{ value }] })) }), "“A” and “B” come out the same on average, ahead by £2");
  assert.equal(big(two([{ value: 0.001 }], [{ value: 0 }])), "“A” comes out ahead by less than £0.01 on average");
  assert.equal(big({ unit: "hours", ...two([{ value: 5 }], [{ value: 2.5 }]) }), "“A” comes out ahead by 2.5 hours on average");
  assert.equal(big({ unit: "", options: [{ outcomes: [{ value: 5 }] }, { outcomes: [{ value: 7 }] }] }), "“Option 2” comes out ahead by 2 on average");
  // Two outcomes with the same worst value count together.
  near(choice.compute(stateOf(choice, two([{ value: -5, chance: "10%" }, { value: -5, chance: "15%" }, { value: 1 }], [{ value: 0 }]))).options[0].worst.chance, 0.25);
  // A certain loss is its own average, so there is nothing the average hides.
  assert.deepEqual(choice.compute(stateOf(choice, two([{ value: -5 }], [{ value: 0 }]))).risky, []);
  checkAnswer(choice, stateOf(choice, { options: Array.from({ length: 4 }, () => ({ outcomes: Array.from({ length: 6 }, (_, j) => ({ value: j % 2 ? 1e12 : -1e12, chance: "10%" })) })) }), "largest");
});

test("choice: 'Otherwise' stays last, and an edited state survives the page address", () => {
  const s = stateOf(choice, { options: [{ name: "X", outcomes: [{ value: -3 }] }, { name: "Y", outcomes: [{ value: 7 }] }, { name: "Z", outcomes: [{ label: "Rain", value: 1, chance: "1 in 3" }, { value: 4 }] }] });
  assert.ok(s.options.every((o: { outcomes: { label: string }[] }) => o.outcomes.at(-1)!.label === "Otherwise"));
  const check = (x: typeof s) => { choice.fix!(x); return choice.check!(x); };
  assert.deepEqual(decode(choice.fields, queryText(encode(choice.fields, s)), check), s);
});

test("choice: the worst case is pointed out only when its chance is below 50%", () => {
  const says = (percent: string) => textOf(choice.results(stateOf(choice, two([{ value: -80 }], [{ label: "Loss", value: -400, chance: percent }, { value: 0 }])))).includes("The average doesn't show that.");
  assert.ok(says("49.9%")); assert.ok(!says("50%")); assert.ok(!says("80%"));
  checkExamples(choice, (e, _s, a) => { if (e.id === "choice-lottery") assert.ok(!textOf(a).includes("The average doesn't show that.")); });
});
