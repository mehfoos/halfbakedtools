import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { expandIds, ideasFor, perServing, recipeFood, RECIPE_PREFIX, type Recipe } from "./recipes.ts";
import type { PlannerFood } from "./foods.ts";

const file = (p: string) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), "utf8"));
const recipes: Recipe[] = file("recipes/recipes.json").recipes;
const blend = file("foods/foods-blend.json");   // the Blended table's UK values, per 100 g
const per100g = (id: string) => {
  const f = blend.foods.find((x: { id: string }) => x.id === id);
  if (!f) return undefined;
  return Object.fromEntries(blend.keys.map((k: string, i: number) => [k, f.v[i]]).filter(([, v]: [string, number | null]) => v !== null));
};
const recipe = (id: string) => recipes.find((r) => r.id === id)!;
const all = () => true;

test("ten breakfast recipes, each with ingredients in the Blended table", () => {
  assert.equal(recipes.length, 10);
  for (const r of recipes) {
    assert.equal(r.meal, "breakfast");
    for (const i of r.ingredients) assert.ok(per100g(i.food), `${r.id}: ${i.food}`);
  }
});

test("per-serving values are the ingredients' values added up (porridge with banana, worked out by hand)", () => {
  // 40 g rolled oats + 200 g semi-skimmed milk + 118 g banana (one), UK values per 100 g from the Blended table:
  // energy 361.3, 48.96, 91.13 kcal; protein 13.24, 3.4, 1.121 g; fat 6.88, 1.84, 0.2056 g; carbohydrate 56.64, 4.7, 20.3 g; fibre 9.939, 0, 1.8 g.
  const v = perServing(recipe("porridge-banana"), per100g);
  // energy 0.4×361.3 + 2×48.96 + 1.18×91.13 = 349.9734; protein 5.296 + 6.8 + 1.32278 = 13.41878; fat 2.752 + 3.68 + 0.242608 = 6.674608;
  // carbohydrate 22.656 + 9.4 + 23.954 = 56.01; fibre 3.9756 + 0 + 2.124 = 6.0996
  assert.ok(Math.abs(v.energy! - 349.9734) < 1e-6);
  assert.ok(Math.abs(v.protein! - 13.41878) < 1e-6);
  assert.ok(Math.abs(v.fat! - 6.674608) < 1e-6);
  assert.ok(Math.abs(v.carbohydrate! - 56.01) < 1e-6);
  assert.ok(Math.abs(v.fibre! - 6.0996) < 1e-6);
});

test("a nutrient any ingredient lacks is not available, never zero or a partial sum", () => {
  const r = recipe("porridge-banana");
  const withGap = (id: string) => (id === "blend:banana" ? { energy: 91.13 } : per100g(id));
  const v = perServing(r, withGap);
  assert.ok(v.energy !== null);
  assert.equal(v.protein, null);
  assert.equal(perServing(r, (id) => (id === "blend:milk" ? undefined : per100g(id))).energy, null);   // a food the table doesn't hold
});

test("servings divide the totals", () => {
  const r = { ...recipe("porridge-banana"), servings: 2 };
  assert.ok(Math.abs(perServing(r, per100g).energy! - 349.9734 / 2) < 1e-6);
});

test("ideas: a recipe needs at least half its ingredients' weight in the plan, and best coverage comes first", () => {
  const porridge = new Set(["blend:frida-59", "blend:milk", "blend:banana"]);
  const top = ideasFor(recipes, porridge, all);
  assert.equal(top[0].recipe.id, "porridge-banana");
  assert.equal(top[0].coverage, 1);
  assert.deepEqual(top[0].need, []);
  assert.ok(top.length <= 3);
  for (const t of top) assert.ok(t.coverage >= 0.5);
  // Only the banana: peanut butter and banana on toast has 118 of 198 g (60%) so it still qualifies, with the rest listed.
  const onlyBanana = ideasFor(recipes, new Set(["blend:banana"]), all, 10);
  const pbt = onlyBanana.find((i) => i.recipe.id === "peanut-butter-banana-toast");
  assert.ok(pbt && Math.abs(pbt.coverage - 118 / 198) < 1e-9);
  assert.deepEqual(pbt.need.map((i) => i.food), ["blend:u174913", "blend:frida-1162"]);
  assert.equal(ideasFor(recipes, new Set(["blend:olive-oil"]), all).length, 0);
});

test("ideas: a recipe with any ingredient the person can't have is left out", () => {
  const plan = new Set(["blend:frida-59", "blend:milk", "blend:banana"]);
  const noMilk = ideasFor(recipes, plan, (id) => id !== "blend:milk", 10);
  assert.ok(!noMilk.some((i) => i.recipe.id === "porridge-banana"));
  // A vegan person: only foods the Blended table marks vegan.
  const vegan = (id: string) => blend.foods.find((x: { id: string }) => x.id === id)?.diet === "vegan";
  const veganIdeas = ideasFor(recipes, plan, vegan, 10);
  assert.ok(veganIdeas.length > 0);
  assert.ok(veganIdeas.every((i) => i.recipe.diet === "vegan"));
  assert.ok(veganIdeas.some((i) => i.recipe.id === "oats-peanut-butter-banana-vegan"));
});

// A recipe as one food for the optimiser.
const asFood = (id: string): PlannerFood | undefined => {
  const p = per100g(id);
  return p && ({ id, name: id, group: "x", diet: "vegan", unit: "g", unitGrams: 1, step: 10, maxGrams: 500, per100g: p, capGroup: null } as unknown as PlannerFood);
};

test("a recipe as a food: a serving is one step, values per 100 g are the serving's values over its weight", () => {
  const r = recipe("porridge-banana");
  const f = recipeFood(r, asFood)!;
  assert.equal(f.id, RECIPE_PREFIX + r.id);
  assert.equal(f.recipeId, r.id);
  assert.equal(f.meal, "breakfast");
  assert.equal(f.step, 1);
  assert.equal(f.maxGrams, f.unitGrams);        // at most one serving
  assert.equal(f.unitGrams, 358);               // 40 + 200 + 118 g, one serving
  // Hand figures from the test above: 349.9734 kcal and 13.41878 g protein in the 358 g serving.
  assert.ok(Math.abs(f.per100g.energy - (349.9734 / 358) * 100) < 1e-9);
  assert.ok(Math.abs(f.per100g.protein - (13.41878 / 358) * 100) < 1e-9);
});

test("a recipe food leaves out a nutrient an ingredient lacks (never zero), and is dropped if an ingredient is missing or capped", () => {
  const r = recipe("porridge-banana");
  const lacking = (id: string) => { const f = asFood(id); if (f && id === r.ingredients[0].food) delete f.per100g.fibre; return f; };
  const f = recipeFood(r, lacking)!;
  assert.ok(!("fibre" in f.per100g));
  assert.ok("energy" in f.per100g);
  assert.equal(recipeFood(r, (id) => (id === r.ingredients[0].food ? undefined : asFood(id))), null);
  assert.equal(recipeFood(r, (id) => { const x = asFood(id); if (x) x.capGroup = "oily-fish"; return x; }), null);
});

test("expanding recipes into ingredients gives the amounts eaten and adds up a food that appears twice", () => {
  const r = recipe("porridge-banana");
  const f = recipeFood(r, asFood)!;
  const out = expandIds([{ id: f.id, grams: f.unitGrams }, { id: r.ingredients[2].food, grams: 50 }, { id: "plain", grams: 7 }], (id) => recipes.find((x) => x.id === id));
  const g = Object.fromEntries(out.map((o) => [o.id, o.grams]));
  assert.equal(g.plain, 7);
  assert.ok(Math.abs(g[r.ingredients[0].food] - r.ingredients[0].grams / r.servings) < 1e-9);
  assert.ok(Math.abs(g[r.ingredients[2].food] - (r.ingredients[2].grams / r.servings + 50)) < 1e-9);   // banana, once from the recipe and once loose
  assert.equal(expandIds([{ id: "plain", grams: 7 }], () => undefined)[0].grams, 7);
});
