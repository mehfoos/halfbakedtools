// Tests for the optimiser. The foods below are SYNTHETIC test fixtures with
// made-up values chosen so the correct answer is obvious; they are not real
// nutrient data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { plan, resolveTargets, splitAssessable, buildLp, relaxLp, describeAmount, meetsEveryTarget, DIVERSITY, SHORTLIST, type Food, type Solver } from "./solver.ts";
import type { SolveOptions } from "./solver.ts";
import { makeSolver } from "./highsSolver.ts";

const require = createRequire(import.meta.url);
const highs = await require("highs")();
const solve = makeSolver(highs);

const food = (id: string, per100g: Record<string, number>, extra: Partial<Food> = {}): Food => ({
  id, name: id, group: "test", diet: "vegan", unit: "g", unitGrams: 1, step: 10, maxGrams: 500, per100g, ...extra,
});
// Fixture: A is a "protein food", B a "vitamin C food", C is filler, D is salty protein.
const A = food("A", { energy: 100, protein: 20, vitaminC: 0, salt: 0.1 });
const B = food("B", { energy: 50, protein: 1, vitaminC: 50, salt: 0 });
const C = food("C", { energy: 200, protein: 0, vitaminC: 0, salt: 0 });
const D = food("D", { energy: 100, protein: 25, vitaminC: 0, salt: 5 });
const nutrients = [
  { key: "energy", label: "Energy", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "vitaminC", label: "Vitamin C", unit: "mg" },
  { key: "salt", label: "Salt", unit: "g" },
  { key: "fat", label: "Fat", unit: "g" },
  { key: "lysine", label: "Lysine", unit: "g" },
];
const keys = nutrients.map((n) => n.key);
const targets = [
  { key: "protein", label: "Protein", unit: "g", min: 50 },
  { key: "vitaminC", label: "Vitamin C", unit: "mg", min: 40 },
  { key: "salt", label: "Salt", unit: "g", max: 6 },
];

test("resolveTargets converts energy percentages and per-kg values", () => {
  const r = resolveTargets(
    { fat: { max: { value: 35, basis: "pctEnergy", source: "x" } }, lysine: { min: { value: 30, basis: "perKg", source: "x" } } },
    nutrients, 2000, 70, "uk",
  );
  assert.equal(Math.round(r.find((t) => t.key === "fat")!.max!), 78); // 2000*0.35/9
  assert.equal(r.find((t) => t.key === "lysine")!.min, 2.1);         // 30 mg/kg * 70 kg = 2.1 g
});

test("overrides replace official values and are flagged custom", () => {
  const r = resolveTargets({ protein: { min: { value: 50, basis: "abs", source: "x" } } }, nutrients, 2000, 70, "uk",
    { protein: { min: 80 } });
  assert.equal(r[0].min, 80);
  assert.equal(r[0].custom, true);
});

test("finds a plan meeting every target with two ingredients", async () => {
  const plans = await plan({ foods: [A, B, C], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1 }, solve, keys);
  assert.equal(plans.length, 1);
  assert.deepEqual(plans[0].items.map((i) => i.id).sort(), ["A", "B"]);
  assert.ok(plans[0].score < 1e-9, `score ${plans[0].score}`);
  assert.ok(plans[0].totals.protein >= 50 && plans[0].totals.vitaminC >= 40);
});

test("respects the ingredient cap (one ingredient cannot meet both targets)", async () => {
  const plans = await plan({ foods: [A, B, C], targets, energyLow: 0, energyHigh: 3000, maxIngredients: 1, options: 1 }, solve, keys);
  assert.equal(plans[0].items.length, 1);
  assert.ok(plans[0].score > 0);
});

test("never exceeds an upper limit (salty D is capped)", async () => {
  const plans = await plan({ foods: [D, B], targets, energyLow: 0, energyHigh: 3000, maxIngredients: 2, options: 1 }, solve, keys);
  assert.ok(plans[0].totals.salt <= 6 + 1e-9, `salt ${plans[0].totals.salt}`);
});

test("returns distinct options", async () => {
  const plans = await plan({ foods: [A, B, C, D], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 3 }, solve, keys);
  const sets = plans.map((p) => p.items.map((i) => i.id).sort().join(","));
  assert.equal(new Set(sets).size, sets.length);
  assert.ok(plans.length >= 2);
});

test("one more option differs from the options already shown, and none repeats", async () => {
  const input = { foods: [A, B, C, D], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1 };
  const shown: string[][] = [];
  for (let i = 0; i < 2; i++) {
    const next = await plan({ ...input, previous: shown, previousBest: shown.length ? 0 : undefined }, solve, keys);
    assert.equal(next.length, 1);
    const ids = next[0].items.map((x) => x.id).sort();
    assert.ok(!shown.some((s) => s.join() === ids.join()));
    shown.push(ids);
  }
});

test("returns no plan when the calorie band is impossible", async () => {
  const plans = await plan({ foods: [B], targets, energyLow: 5000, energyHigh: 6000, maxIngredients: 1, options: 1 }, solve, keys);
  assert.equal(plans.length, 0);
});

test("amounts follow each food's step and unit", async () => {
  const egg = food("egg", { energy: 143, protein: 12.6, vitaminC: 0 }, { unit: "egg", unitGrams: 50, step: 0.5, maxGrams: 200 });
  const plans = await plan({ foods: [egg, B], targets, energyLow: 0, energyHigh: 3000, maxIngredients: 2, options: 1 }, solve, keys);
  const e = plans[0].items.find((i) => i.id === "egg")!;
  assert.equal(e.grams % 25, 0);
  assert.match(describeAmount(egg, 75), /^1\.5 eggs \(75 g\)$/);
});

test("nutrients missing from most foods are reported, not optimised", () => {
  const t = [{ key: "iodine", label: "Iodine", unit: "µg", min: 140 }, ...targets];
  const { assessable, notAssessed } = splitAssessable(t, [A, B, C]);
  assert.deepEqual(notAssessed.map((x) => x.key), ["iodine"]);
  assert.equal(assessable.length, 3);
});

test("LP text has no exponent notation", () => {
  const tiny = food("T", { energy: 1, protein: 0.0000001, vitaminC: 0 });
  assert.doesNotMatch(buildLp({ foods: [tiny, A], targets, energyLow: 0, energyHigh: 10, maxIngredients: 1, options: 1 }), /\de[-+]\d/);
});

test("targets set as a share of energy follow the plan's own calories", async () => {
  // Fixture: FAT is pure fat (900 kcal/100 g), CARB is fat-free (400 kcal/100 g). Limit: fat at most 35% of energy.
  const FAT = food("FAT", { energy: 900, fat: 100, protein: 0 });
  const CARB = food("CARB", { energy: 400, fat: 0, protein: 5 });
  const [fat] = resolveTargets({ fat: { max: { value: 35, basis: "pctEnergy", source: "x" } } }, nutrients, 2000, 70, "uk");
  assert.ok(Math.abs(fat.maxPerKcal! - 0.35 / 9) < 1e-12);
  // Protein can only come from CARB; the calorie band is wide. Whatever calories the plan lands on,
  // fat must stay within 35% of *those* calories.
  for (const [lo, hi] of [[1000, 3000], [1500, 1600], [2400, 2600]]) {
    const [p] = await plan({ foods: [FAT, CARB], targets: [fat, { key: "protein", label: "Protein", unit: "g", min: 10 }],
      energyLow: lo, energyHigh: hi, maxIngredients: 2, options: 1 }, solve, keys);
    assert.ok(p, `a plan exists for ${lo}-${hi}`);
    assert.ok(p.totals.fat * 9 <= 0.35 * p.energy + 1e-6, `fat ${p.totals.fat} g in ${p.energy} kcal`);
  }
});

test("a minimum set as a share of energy is measured against the plan's calories", async () => {
  const CARB = food("CARB", { energy: 400, carbohydrate: 100 });
  const OIL = food("OIL", { energy: 900, carbohydrate: 0 });
  const [carb] = resolveTargets({ carbohydrate: { min: { value: 50, basis: "pctEnergy", source: "x" } } }, [...nutrients, { key: "carbohydrate", label: "Carbohydrate", unit: "g" }], 2000, 70, "eu");
  const [p] = await plan({ foods: [CARB, OIL], targets: [carb], energyLow: 1800, energyHigh: 2200, maxIngredients: 2, options: 1 }, solve, [...keys, "carbohydrate"]);
  assert.ok(p.totals.carbohydrate * 4 >= 0.5 * p.energy - 1e-6);
  assert.equal(p.score, 0);
});

test("a custom target is an absolute amount", () => {
  const [fat] = resolveTargets({ fat: { max: { value: 35, basis: "pctEnergy", source: "x" } } }, nutrients, 2000, 70, "uk", { fat: { max: 60 } });
  assert.equal(fat.max, 60);
  assert.equal(fat.maxPerKcal, undefined);
});

test("foods in a cap group share one daily cap", async () => {
  // Fixture: two "fish" each supply protein; together they may not exceed 140 g, so the rest must come from BEAN.
  const F1 = food("F1", { energy: 100, protein: 20 }, { capGroup: "oily-fish" });
  const F2 = food("F2", { energy: 100, protein: 20 }, { capGroup: "oily-fish" });
  const BEAN = food("BEAN", { energy: 300, protein: 10 });
  const [p] = await plan({ foods: [F1, F2, BEAN], targets: [{ key: "protein", label: "Protein", unit: "g", min: 60 }],
    energyLow: 0, energyHigh: 5000, maxIngredients: 3, options: 1, groupCaps: { "oily-fish": 140 } }, solve, keys);
  const fish = p.items.filter((i) => i.id !== "BEAN").reduce((a, i) => a + i.grams, 0);
  assert.ok(fish <= 140, `fish ${fish} g`);
  assert.ok(p.totals.protein >= 60 - 1e-6);
});

test("a plan found when the search hit its time limit is marked", async () => {
  const stopped: typeof solve = async (lp) => ({ ...(await solve(lp)), status: "Time limit reached" });
  const [p] = await plan({ foods: [A, B, C, D], targets, energyLow: 0, energyHigh: 5000, maxIngredients: 3, options: 1 }, stopped, keys);
  assert.equal(p.timedOut, true);
  const [q] = await plan({ foods: [A, B, C, D], targets, energyLow: 0, energyHigh: 5000, maxIngredients: 3, options: 1 }, solve, keys);
  assert.equal(q.timedOut, undefined);
});

test("a food's penalty breaks near-ties but never outweighs a real shortfall", async () => {
  // Fixture: PLAIN and ODD are identical except ODD carries a penalty; RARE is the only source of vitamin C.
  const PLAIN = food("PLAIN", { energy: 100, protein: 20 });
  const ODD = food("ODD", { energy: 100, protein: 20 }, { penalty: 0.005 });
  const RARE = food("RARE", { energy: 50, vitaminC: 50 }, { penalty: 0.005 });
  const t = [{ key: "protein", label: "Protein", unit: "g", min: 40 }, { key: "vitaminC", label: "Vitamin C", unit: "mg", min: 40 }];
  const [p] = await plan({ foods: [ODD, PLAIN, RARE], targets: t, energyLow: 0, energyHigh: 5000, maxIngredients: 2, options: 1 }, solve, keys);
  assert.deepEqual(p.items.map((i) => i.id).sort(), ["PLAIN", "RARE"]);   // PLAIN preferred to ODD; RARE still used
  assert.equal(p.score, 0);
});

test("if the full search runs out of time, the quick list is searched too and the better plan is kept", async () => {
  // A stand-in solver: "times out" with a poor plan on the long list, solves the short list properly.
  const GOOD = food("GOOD", { energy: 100, protein: 20, vitaminC: 20 });
  const POOR = food("POOR", { energy: 100, protein: 1, vitaminC: 0 });
  const t = [{ key: "protein", label: "Protein", unit: "g", min: 40 }];
  const input = { foods: [POOR, GOOD], quickFoods: [GOOD], targets: t, energyLow: 0, energyHigh: 5000, maxIngredients: 1, options: 1 };
  const stuck: typeof solve = async (lp) => (lp.includes("n1") ? { status: "Time limit reached", values: { n0: 1 } } : solve(lp));
  const [p] = await plan(input, stuck, keys);
  assert.deepEqual(p.items.map((i) => i.id), ["GOOD"]);
  assert.equal(p.timedOut, true);    // the full list was never searched to the end
  const [q] = await plan(input, solve, keys);
  assert.equal(q.timedOut, undefined);
});

// Fixture: N interchangeable foods, each 25 g protein and 500 kcal per 100 g step; any four meet 100 g protein.
const same = (n: number) => Array.from({ length: n }, (_, i) => food(`F${i}`, { energy: 500, protein: 25 }, { step: 100, maxGrams: 100 }));
const protein100 = [{ key: "protein", label: "Protein", unit: "g", min: 100 }] as any;

test("options are varied: fewer than half of either option's foods shared; no food in more than half the options", async () => {
  const input = { foods: same(16), targets: protein100, energyLow: 2000, energyHigh: 2500, maxIngredients: 5, options: 4 };
  const plans = await plan(input, solve, ["protein"]);
  assert.equal(plans.length, 4);
  const sets = plans.map((p) => p.items.map((i) => i.id));
  for (let a = 0; a < sets.length; a++) for (let b = a + 1; b < sets.length; b++) {
    const shared = sets[b].filter((x) => sets[a].includes(x)).length;
    assert.ok(2 * shared < Math.min(sets[a].length, sets[b].length), `options ${a + 1} and ${b + 1} share ${shared}`);
  }
  const uses: Record<string, number> = {};
  sets.flat().forEach((id) => (uses[id] = (uses[id] ?? 0) + 1));
  assert.ok(Math.max(...Object.values(uses)) <= DIVERSITY.maxUses(4));
  assert.ok(plans.every((p) => p.score === 0 && !p.relaxed));
  assert.doesNotMatch(buildLp(input, [["F0", "F1", "F2"]], { rule: "loose" }), /half0/);
  assert.match(buildLp(input, [["F0", "F1", "F2"]], { rule: "loose" }), /cut0: y0 \+ y1 \+ y2 <= 2/);
});

test("options repeat foods, and say so, when the list is too short to vary", async () => {
  // Four foods: the first option uses all four, so a later one can't avoid sharing half of them.
  const plans = await plan({ foods: same(4), targets: protein100, energyLow: 1000, energyHigh: 2500, maxIngredients: 4, options: 3 }, solve, ["protein"]);
  assert.equal(plans.length, 3);
  assert.equal(plans[0].score, 0);
  assert.ok(!plans[0].relaxed && plans.slice(1).every((p) => p.relaxed));
});

// "Recipes only": a recipe is a food in servings (halves, up to three), and the plan must hold at least one serving.
const dish = (id: string, per100g: Record<string, number>) =>
  food(id, per100g, { recipeId: id, unit: "serving", unitGrams: 100, step: 0.5, maxGrams: 200, minSteps: 2 });

test("requireRecipe: the plan includes a recipe even when the other foods would do better", async () => {
  const R = dish("R", { energy: 150, protein: 1, vitaminC: 0, salt: 3 });   // a poor food: salty, little protein
  const input = { foods: [A, B, C, R], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 4, options: 1 };
  const free = await plan(input, solve, keys);
  assert.ok(!free[0].items.some((i) => i.id === "R"), "without the rule the recipe isn't needed");
  const forced = await plan({ ...input, requireRecipe: true }, solve, keys);
  assert.equal(forced.length, 1);
  const r = forced[0].items.find((i) => i.id === "R");
  assert.ok(r && r.grams >= 100, "with the rule it is included, at least one serving");
  assert.equal(r!.grams % 50, 0);   // in halves of a serving
});

test("requireRecipe: several recipes can share a day, and the rule is one row over all recipes", () => {
  const a = dish("a", { energy: 150, protein: 5 }), b = dish("b", { energy: 150, protein: 5 });
  const lp = buildLp({ foods: [A, a, b], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 4, options: 1, requireRecipe: true });
  assert.match(lp, /needrecipe: 0\.5 n1 \+ 0\.5 n2 >= 1/);
});

test("without requireRecipe the model has no recipe rows", () => {
  const R = dish("R", { energy: 150, protein: 5 });
  const lp = buildLp({ foods: [A, R], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1 });
  assert.ok(!lp.includes("needrecipe"));
});

test("a recipe is used as at least one serving or not at all, and at most two", async () => {
  const R = dish("R", { energy: 150, protein: 1, vitaminC: 0, salt: 3 });
  const lp = buildLp({ foods: [A, R], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1, requireRecipe: true });
  assert.match(lp, /low1: n1 - 2 y1 >= 0/);
  assert.match(lp, /link1: n1 - 4 y1 <= 0/);
});

test("a recipe's oily fish counts toward the oily-fish cap along with the fish itself", async () => {
  const fish = food("fish", { energy: 200, protein: 22, vitaminC: 0 }, { capGroup: "oily-fish", step: 10, maxGrams: 300 });
  const dishWithFish = dish("D", { energy: 150, protein: 10, vitaminC: 0 });
  dishWithFish.capShares = { "oily-fish": 0.4 };   // 40 g of every 100 g is oily fish
  const lp = buildLp({ foods: [fish, dishWithFish], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1, groupCaps: { "oily-fish": 140 } });
  assert.match(lp, /group0: 10 n0 \+ 20 n1 <= 140/);   // a step of a dish is half a serving (50 g), 40% of it fish
});

test("every target is met from 99.5% of its minimum, the rule the report uses, and not below", () => {
  const r = resolveTargets({ protein: { min: { value: 50, basis: "abs", source: "x" } }, vitaminC: { min: { value: 40, basis: "abs", source: "x" } } },
    nutrients, 2000, 70, "uk");
  assert.equal(meetsEveryTarget(r, { energy: 2000, protein: 50, vitaminC: 40 }), true);
  assert.equal(meetsEveryTarget(r, { energy: 2000, protein: 49.76, vitaminC: 40 }), true);   // amounts are rounded
  assert.equal(meetsEveryTarget(r, { energy: 2000, protein: 49.7, vitaminC: 40 }), false);
  assert.equal(meetsEveryTarget(r, { energy: 2000, protein: 50 }), false);                   // nothing for vitamin C
});

test("a minimum set as a share of energy with a floor: the larger applies, in the targets and in the search", async () => {
  const carbNutrients = [{ key: "energy", label: "Energy", unit: "kcal" }, { key: "carbohydrate", label: "Carbohydrate", unit: "g" }];
  const spec = { carbohydrate: { min: { value: 45, basis: "pctEnergy" as const, source: "x", floor: 130 }, max: { value: 65, basis: "pctEnergy" as const, source: "x" } } };
  // 1000 kcal: 45% is 112.5 g, so the 130 g floor applies; 2000 kcal: 45% is 225 g.
  const [low] = resolveTargets(spec, carbNutrients, 1000, 70, "us");
  assert.equal(low.min, 130);
  assert.equal(low.minFloor, 130);
  const [high] = resolveTargets(spec, carbNutrients, 2000, 70, "us");
  assert.ok(Math.abs(high.min! - 225) < 1e-9);
  // A custom minimum drops the floor and the share of energy.
  const [custom] = resolveTargets(spec, carbNutrients, 2000, 70, "us", { carbohydrate: { min: 100 } });
  assert.equal(custom.minFloor, undefined);
  assert.equal(custom.min, 100);
  // Search at about 1000 kcal: a sugar food (100% carbohydrate energy) and a fat food (0%). 45% alone would allow
  // 113 g of carbohydrate; the floor needs 130 g, and 65% caps carbohydrate at 162 g.
  const sugar = food("S", { energy: 400, carbohydrate: 100 });
  const oil = food("O", { energy: 900, carbohydrate: 0 });
  const [plan1] = await plan({ foods: [sugar, oil], targets: [low], energyLow: 950, energyHigh: 1050, maxIngredients: 2, options: 1 }, solve, ["carbohydrate"]);
  assert.ok(plan1.totals.carbohydrate >= 130 - 1e-6, `carbohydrate ${plan1.totals.carbohydrate}`);
  assert.ok(plan1.totals.carbohydrate <= 0.65 * plan1.energy / 4 + 1e-6);
  assert.ok(meetsEveryTarget([low], plan1.totals));
  assert.ok(!meetsEveryTarget([low], { energy: 1000, carbohydrate: 120 }), "120 g is over 45% of 1000 kcal but under the floor");
});

test("closest option: when no combination keeps within the limits, the one that goes over them least is returned and marked", async () => {
  // Only a salty food: 400 kcal needs 400 g, so 20 g of salt against a 6 g limit.
  const input = { foods: [D], targets, energyLow: 400, energyHigh: 450, maxIngredients: 3, options: 1 };
  assert.deepEqual(await plan(input, solve, keys), [], "without closest, nothing");
  const [p] = await plan({ ...input, closest: true }, solve, keys);
  assert.equal(p.closest, "limits");
  assert.ok(p.energy >= 400 - 1e-6 && p.energy <= 450 + 1e-6, `energy ${p.energy}`);
});

test("closest option: when every different enough option has been shown, one that changes at least one food is returned", async () => {
  // Five foods of 100 kcal at most each; 400 kcal needs four of them. After A, B, C, D, the usual rules allow only two
  // of those four again (with E, three foods: too few); changing one food (A, B, C + E) is the closest.
  const f = (id: string) => food(id, { energy: 100, protein: 10 }, { maxGrams: 100 });
  const foods = ["A", "B", "C", "D", "E"].map(f);
  const input = { foods, targets: [{ key: "protein", label: "Protein", unit: "g", min: 40 }], energyLow: 400, energyHigh: 400, maxIngredients: 4, options: 1, previous: [["A", "B", "C", "D"]] };
  assert.deepEqual(await plan(input, solve, keys), []);
  const [p] = await plan({ ...input, closest: true }, solve, keys);
  assert.equal(p.closest, "repeat");
  const ids = p.items.map((i) => i.id);
  assert.equal(ids.length, 4);
  assert.ok(ids.includes("E"));
});

// The quick first pass on a shortlist (solver.ts SHORTLIST). The fixtures are small, so the shortlist size is lowered.
test("relaxLp drops the whole-number rules and nothing else", () => {
  const lp = buildLp({ foods: [A, B, C], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1 });
  const r = relaxLp(lp);
  assert.ok(!r.includes("General") && !r.includes("Binary"));
  assert.equal(r, lp.replace(/\nGeneral\n.*\nBinary\n.*/, ""));
});

test("both routes on a long list: a quick calculation, a search of the shortlist, then the full search from its plan; cover rows only on the new route; same plan", async () => {
  // Fixture: 12 foods; only P (protein) and V (vitamin C) together meet both targets.
  const P = food("P", { energy: 100, protein: 25 });
  const V = food("V", { energy: 50, vitaminC: 40 });
  const others = Array.from({ length: 10 }, (_, i) => food(`X${i}`, { energy: 100, protein: 2, vitaminC: 2 }));
  const input = { foods: [...others.slice(0, 5), P, ...others.slice(5), V], targets, energyLow: 0, energyHigh: 3000, maxIngredients: 2, options: 1 };
  const [plain] = await plan(input, solve, keys);
  const calls: string[] = [];
  const covers: boolean[] = [];
  const logged: Solver = async (lp, opts) => {
    calls.push(opts?.start ? "full from a start" : opts?.share ? "shortlist" : lp.includes("General") ? "full" : "fractional");
    covers.push(lp.includes(" cover"));
    if (opts?.share) assert.ok(!lp.includes("n11"), "the shortlist search has only the shortlist's foods");
    return solve(lp, opts);
  };
  const size = SHORTLIST.size;
  SHORTLIST.size = 4;
  try {
    const [p] = await plan({ ...input, shortlist: true }, logged, keys);
    assert.deepEqual(calls, ["fractional", "shortlist", "full from a start"]);
    assert.deepEqual(covers, [false, false, false]);   // the route as before
    assert.deepEqual(p.items, plain.items);
    assert.equal(p.timedOut, undefined);
    calls.length = 0; covers.length = 0;
    const [q] = await plan(input, logged, keys);   // the new route
    assert.deepEqual(calls, ["fractional", "shortlist", "full from a start"]);
    assert.deepEqual(covers, [true, true, true]);
    assert.deepEqual(q.items, plain.items);
    calls.length = 0;
    await plan({ ...input, start: plain.items.map((i) => ({ id: i.id, grams: i.grams })) }, logged, keys);   // new route with a plan in hand: no shortlist
    assert.deepEqual(calls, ["full from a start"]);
  } finally {
    SHORTLIST.size = size;
  }
});

test("searching longer starts from the plan found so far, and returns a plan at least as good", async () => {
  const input = { foods: [A, B, C, D], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1 };
  const [plain] = await plan(input, solve, keys);
  const starts: Record<string, number>[] = [];
  const [p] = await plan({ ...input, start: [{ id: "C", grams: 500 }, { id: "A", grams: 100 }] },
    async (lp, opts) => { if (opts?.start) starts.push(opts.start); return solve(lp, opts); }, keys);
  assert.equal(starts.length, 1);
  assert.equal(starts[0].n2, 50);   // C: 500 g in steps of 10 g
  assert.equal(starts[0].y2, 1);
  assert.equal(starts[0].y1, 0);
  assert.deepEqual(p.items, plain.items);
});

test("a starting plan that breaks a rule is ignored by the solver, not an error", async () => {
  const lp = buildLp({ foods: [A, B], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 1, options: 1 });
  const r = await solve(lp, { start: { n0: 50, y0: 1, n1: 50, y1: 1 } });   // two foods where one is allowed
  assert.equal(r.status, "Optimal");
  assert.equal((r.values.y0 ?? 0) + (r.values.y1 ?? 0), 1);
});

test("a first pass gets its share of the time limit, and the search after it what is left", async () => {
  const limits: number[] = [];
  const fake = { solve: (_lp: string, o?: Record<string, unknown>) => { limits.push(o!.time_limit as number); return { Status: "Optimal", Columns: {} }; } };
  const s = makeSolver(fake, 10);
  await s("x", { share: 0.3 });
  await s("x", { spent: 4 });
  await s("x");
  await s("x", { spent: 20 });
  assert.deepEqual(limits, [3, 6, 10, 0.5]);
});

// Fixture for LAYERS: a recipe R (no penalty) is the only good protein source besides L2; L1 is the only vitamin C
// source; every food outside a recipe costs 0.04, as with "Only combinations that include a recipe".
const R = food("R", { energy: 100, protein: 20, vitaminC: 0 }, { recipeId: "r" });
const L1 = food("L1", { energy: 50, protein: 0, vitaminC: 50 }, { penalty: 0.04 });
const L2 = food("L2", { energy: 100, protein: 25, vitaminC: 0 }, { penalty: 0.04 });
const L3 = food("L3", { energy: 80, protein: 5, vitaminC: 10 }, { penalty: 0.04 });
const L4 = food("L4", { energy: 200, protein: 0, vitaminC: 0 }, { penalty: 0.04 });
const layered = { foods: [L2, L3, L4, R, L1], targets: targets.slice(0, 2), energyLow: 300, energyHigh: 1500, maxIngredients: 4, options: 1 };

test("cover rows leave every plan's objective unchanged and only raise the fractional bound", async () => {
  const objective = async (lp: string) => (await solve(lp)).objective!;
  const plain = buildLp(layered), covered = buildLp(layered, [], { rule: "loose" }, false, { cover: true });
  assert.doesNotMatch(plain, /cover/);
  assert.match(covered, /cover0: .* \+ s0 >= 50/);
  assert.ok(Math.abs((await objective(plain)) - (await objective(covered))) < 1e-9);
  assert.ok((await objective(relaxLp(covered))) >= (await objective(relaxLp(plain))) - 1e-12);
});

test("LAYERS: from a plan with three penalised foods the search looks only at plans with two or fewer, below its cost, and finds the same best plan", async () => {
  const [best] = await plan(layered, solve, keys);
  assert.deepEqual(best.items.map((i) => i.id).sort(), ["L1", "R"]);
  const calls: { lp: string; opts?: SolveOptions }[] = [];
  const logged: Solver = async (lp, opts) => { calls.push({ lp, opts }); return solve(lp, opts); };
  const start = [{ id: "L2", grams: 250 }, { id: "L1", grams: 80 }, { id: "L3", grams: 50 }];   // 330 kcal, every target met, cost 0.12
  const [p] = await plan({ ...layered, start }, logged, keys);
  const last = calls[calls.length - 1];
  assert.match(last.lp, /loose: y0 \+ y1 \+ y2 \+ y4 <= 2/);
  assert.ok(last.opts?.cutoff !== undefined && last.opts.cutoff > 0.12 && last.opts.cutoff < 0.13);
  assert.deepEqual(p.items, best.items);
  assert.equal(p.timedOut, undefined);
});

test("LAYERS: when nothing better exists, the plan in hand is returned as the best, not as timed out", async () => {
  const [best] = await plan(layered, solve, keys);
  const statuses: string[] = [];
  const logged: Solver = async (lp, opts) => { const r = await solve(lp, opts); if (opts?.cutoff !== undefined) statuses.push(r.status); return r; };
  const [p] = await plan({ ...layered, start: best.items.map((i) => ({ id: i.id, grams: i.grams })) }, logged, keys);
  assert.equal(statuses.length, 1);   // one penalised food: kmax 0, so the search looks at recipe-only plans below its cost
  assert.ok(statuses[0] === "Infeasible" || statuses[0] === "Optimal");
  assert.deepEqual(p.items, best.items);
  assert.equal(p.timedOut, undefined);
});

test("LAYERS is not used without penalties, or when it would rule nothing out", async () => {
  const cutoffs: number[] = [];
  const logged: Solver = async (lp, opts) => { if (opts?.cutoff !== undefined) cutoffs.push(opts.cutoff); return solve(lp, opts); };
  await plan({ foods: [A, B, C, D], targets, energyLow: 300, energyHigh: 1500, maxIngredients: 2, options: 1, start: [{ id: "C", grams: 500 }, { id: "A", grams: 100 }] }, logged, keys);
  // a plan missing both targets costs about 2, more than any plan with up to 4 penalised foods could: nothing to rule out
  await plan({ ...layered, start: [{ id: "L4", grams: 200 }] }, logged, keys);
  assert.deepEqual(cutoffs, []);
});

test("FLOOR: the first finished option reports its objective; a later option holding a plan that cheap stops without proving it again", async () => {
  const [first] = await plan(layered, solve, keys);
  assert.ok(typeof first.objective === "number" && first.objective > 0);
  const previous = [first.items.map((i) => i.id)];
  const [plain] = await plan({ ...layered, previous }, solve, keys);
  const start = plain.items.map((i) => ({ id: i.id, grams: i.grams }));
  // whole-number searches run for the second option from its own plan, without and with a floor at least as high as its cost
  const count = async (extra: object) => {
    let n = 0;
    const logged: Solver = async (lp, opts) => { if (/General/.test(lp) && !opts?.share) n++; return solve(lp, opts); };
    const [p] = await plan({ ...layered, previous, start, ...extra }, logged, keys);
    assert.deepEqual(p.items, plain.items);
    assert.equal(p.timedOut, undefined);
    assert.equal(p.objective, undefined);   // only the first option's objective is a floor
    return n;
  };
  const without = await count({}), withFloor = await count({ floor: 10 }), below = await count({ floor: 0 });
  assert.ok(withFloor < without, `${withFloor} < ${without}`);
  assert.equal(below, without);   // a floor below the plan in hand changes nothing
});

test("variety steps are compared in cost, penalties included: a varied option within the slack of the first ends the search", async () => {
  // two recipes and two foods for vitamin C, each loose food costing 0.04 as with recipes on (more than the slack)
  const R2 = food("R2", { energy: 100, protein: 20, vitaminC: 0 }, { recipeId: "r2" });
  const L5 = food("L5", { energy: 50, protein: 0, vitaminC: 50 }, { penalty: 0.04 });
  const input = { foods: [R, R2, L1, L5], targets: targets.slice(0, 2), energyLow: 300, energyHigh: 1500, maxIngredients: 4, options: 1 };
  const costOf = (p: { score: number; items: { id: string }[] }) => p.score + p.items.reduce((s, i) => s + (input.foods.find((f) => f.id === i.id)!.penalty ?? 0), 0);
  const [first] = await plan(input, solve, keys);
  assert.ok(costOf(first) > DIVERSITY.slack);
  const rules: string[] = [];
  const logged: Solver = async (lp, opts) => { if (/General/.test(lp)) rules.push(/ half\d+:/.test(lp) ? "varied" : "loose"); return solve(lp, opts); };
  const [second] = await plan({ ...input, previous: [first.items.map((i) => i.id)], previousBest: costOf(first) }, logged, keys);
  assert.ok(costOf(second) <= costOf(first) + DIVERSITY.slack);
  assert.deepEqual(new Set(second.items.map((i) => i.id)).size, second.items.length);
  assert.ok(!second.items.some((i) => first.items.some((j) => j.id === i.id)), "a varied option shares no food here");
  assert.ok(rules.length > 0 && !rules.includes("loose"), rules.join());   // the loose step isn't needed
  assert.equal(second.relaxed, undefined);
});
