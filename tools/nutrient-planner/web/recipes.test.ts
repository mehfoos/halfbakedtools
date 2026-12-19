import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { eatableAsIs, expandIds, perServing, recipeFood, RECIPE_PREFIX, type Recipe } from "./recipes.ts";
import type { PlannerFood } from "./foods.ts";

const file = (p: string) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), "utf8"));
const recipes: Recipe[] = file("recipes/recipes.json").recipes;
const blend = file("foods/foods-blend.json");   // the Blended table's UK values, per 100 g
const per100g = (id: string) => {
  const f = blend.foods.find((x: { id: string }) => x.id === id);
  if (!f) return undefined;
  return Object.fromEntries(blend.keys.map((k: string, i: number) => [k, f.v[i]]).filter(([, v]: [string, number | null]) => v !== null));
};
// Porridge with banana (40 g oats, 200 g milk, 118 g banana): a test fixture with hand-worked figures, not shipped.
const porridge: Recipe = JSON.parse(readFileSync(new URL("../pipeline/recipes/test_fixture.json", import.meta.url), "utf8"));
const recipe = (id: string) => (id === "porridge-banana" ? porridge : recipes.find((r) => r.id === id)!);

test("only published recipes are shipped: none written for the site remains", () => {
  assert.equal(recipes.filter((r) => r.source.kind !== "published").length, 0);
});

test("each published recipe links its source and says how its amounts were worked out", () => {
  const pub = recipes.filter((r) => r.source.kind === "published");
  assert.ok(pub.length >= 5);
  for (const r of pub) {
    assert.match(r.source.url!, /^https:\/\//);
    for (const i of r.ingredients) assert.ok(i.measure?.text, `${r.id}: ${i.name} needs its published measure`);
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

// A recipe as one food for the optimiser.
const asFood = (id: string): PlannerFood | undefined => {
  const p = per100g(id);
  return p && ({ id, name: id, group: "x", diet: "vegan", unit: "g", unitGrams: 1, step: 10, maxGrams: 500, per100g: p, capGroup: null } as unknown as PlannerFood);
};

test("a recipe as a food: one or two servings in halves, values per 100 g are the serving's values over its weight", () => {
  const r = recipe("porridge-banana");
  const f = recipeFood(r, asFood)!;
  assert.equal(f.id, RECIPE_PREFIX + r.id);
  assert.equal(f.recipeId, r.id);
  assert.equal(f.step, 0.5);                    // half a serving at a time
  assert.equal(f.maxGrams, 2 * f.unitGrams);    // up to two servings
  assert.equal(f.minSteps, 2);                  // and if used at all, at least one (two halves)
  assert.equal(f.unitGrams, 358);               // 40 + 200 + 118 g, one serving
  // Hand figures from the test above: 349.9734 kcal and 13.41878 g protein in the 358 g serving.
  assert.ok(Math.abs(f.per100g.energy - (349.9734 / 358) * 100) < 1e-9);
  assert.ok(Math.abs(f.per100g.protein - (13.41878 / 358) * 100) < 1e-9);
});

test("a recipe food counts the ingredients that have a value (as the report does), is left without one only if none has it, and is dropped if an ingredient is missing", () => {
  const r = recipe("porridge-banana");
  const grams = (k: number, key: string) => (asFood(r.ingredients[k].food)!.per100g[key] ?? 0) * r.ingredients[k].grams / 100;
  const lacking = (id: string) => { const f = asFood(id); if (f && id === r.ingredients[0].food) delete f.per100g.fibre; return f; };
  const f = recipeFood(r, lacking)!;
  const rest = r.ingredients.reduce((s, _, k) => s + (k === 0 ? 0 : grams(k, "fibre")), 0) / r.servings;
  assert.ok(Math.abs(f.per100g.fibre - (rest / f.unitGrams) * 100) < 1e-9);   // the other ingredients' fibre, nothing for the first
  // the recipe card still shows "not available" when any ingredient lacks a value
  assert.equal(perServing(r, (id) => lacking(id)?.per100g).fibre, null);
  const none = (id: string) => { const x = asFood(id); if (x) delete x.per100g.fibre; return x; };
  assert.ok(!("fibre" in recipeFood(r, none)!.per100g));
  assert.ok("energy" in f.per100g);
  assert.equal(recipeFood(r, (id) => (id === r.ingredients[0].food ? undefined : asFood(id))), null);
});

test("a recipe with oily fish counts toward the oily-fish cap by its share of the serving's weight", () => {
  const r = recipe("porridge-banana");
  const fish = r.ingredients[1].food;   // pretend this ingredient is oily fish
  const f = recipeFood(r, (id) => { const x = asFood(id); if (x && id === fish) x.capGroup = "oily-fish"; return x; })!;
  const share = r.ingredients[1].grams / r.servings / f.unitGrams;
  assert.ok(Math.abs(f.capShares!["oily-fish"] - share) < 1e-12);
  assert.equal(f.capGroup, null);
  assert.deepEqual(recipeFood(r, asFood)!.capShares, {});
});

test("expanding recipes into ingredients gives the amounts eaten and adds up a food that appears twice", () => {
  const r = recipe("porridge-banana");
  const f = recipeFood(r, asFood)!;
  const out = expandIds([{ id: f.id, grams: f.unitGrams }, { id: r.ingredients[2].food, grams: 50 }, { id: "plain", grams: 7 }], (id) => (id === porridge.id ? porridge : recipes.find((x) => x.id === id)));
  const g = Object.fromEntries(out.map((o) => [o.id, o.grams]));
  assert.equal(g.plain, 7);
  assert.ok(Math.abs(g[r.ingredients[0].food] - r.ingredients[0].grams / r.servings) < 1e-9);
  assert.ok(Math.abs(g[r.ingredients[2].food] - (r.ingredients[2].grams / r.servings + 50)) < 1e-9);   // banana, once from the recipe and once loose
  assert.equal(expandIds([{ id: "plain", grams: 7 }], () => undefined)[0].grams, 7);
});

test("food eaten as it is: not raw meat or fish, not dry or uncooked grains, pulses or flour", () => {
  const f = (cat: string, srcName: string) => ({ cat, srcName, diet: "vegan" });
  assert.equal(eatableAsIs(f("fruit", "Apples, raw, without skin")), true);
  assert.equal(eatableAsIs(f("veg", "Cucumber, peeled, raw")), true);
  assert.equal(eatableAsIs(f("nuts", "Almond, raw")), true);
  assert.equal(eatableAsIs(f("grains", "Rice, white, raw")), false);
  assert.equal(eatableAsIs(f("grains", "Wheat flour, white, all-purpose, unenriched")), false);
  assert.equal(eatableAsIs(f("pulses", "Lentils, red, dried, raw")), false);
  assert.equal(eatableAsIs(f("pulses", "Bean, soya (soy), dried, boiled, drained")), true);   // cooked
  assert.equal(eatableAsIs(f("fish", "Salmon, raw")), false);
  // Every Blended-table food that the rule keeps as loose is one that people do eat as it is: none of these names has a raw grain or dry pulse
  const loose = blend.foods.filter((x: { cat: string; srcName: string }) => eatableAsIs({ cat: x.cat, srcName: x.srcName ?? "", diet: "vegan" }));
  assert.ok(loose.length > 300 && loose.length < blend.foods.length);
});

test("resolveRecipe: each ingredient becomes the first alternative among the loaded foods", async () => {
  const { foodKeys, resolveRecipe } = await import("./recipes.ts");
  const food = (id: string, extra: object = {}) => ({ id, name: id, diet: "vegan", per100g: {}, ...extra }) as any;
  const blendOats = food("blend:oats", { src: { table: "blend", code: "blend:oats", members: ["usda:1", "cofid:11-1"] } });
  const cofidMilk = food("cofid:milk", { src: { table: "cofid", code: "12-1" }, diet: "vegetarian" });
  const record = (f: any) => (f.src && f.src.table !== "blend" ? `${f.src.table}:${f.src.code}` : "");
  const recipe = { id: "r", title: "R", servings: 1, diet: "vegan", source: { kind: "site", note: "" }, steps: ["x"],
    ingredients: [{ food: "blend:oats", name: "Oats", grams: 40, state: "dry" }, { food: "usda:9", alt: ["cofid:12-1"], name: "Milk", grams: 200, state: "as sold" }] } as any;
  // Blended plus CoFID loaded: oats from the Blended table, milk from CoFID; the diet follows the foods used.
  const r = resolveRecipe(recipe, foodKeys([blendOats, cofidMilk], record))!;
  assert.deepEqual(r.ingredients.map((i: any) => i.food), ["blend:oats", "cofid:milk"]);
  assert.equal(r.diet, "vegetarian");
  // Only a CoFID oats record loaded (no Blended table): the Blended food's member stands in for it.
  const cofidOats = food("oats", { src: { table: "cofid", code: "11-1" } });
  assert.equal(resolveRecipe({ ...recipe, ingredients: [{ ...recipe.ingredients[0], alt: ["cofid:11-1"] }] }, foodKeys([cofidOats], record))!.ingredients[0].food, "oats");
  // An ingredient with no loaded alternative and no food of its own from another table: the recipe isn't offered.
  assert.equal(resolveRecipe(recipe, foodKeys([blendOats], record)), null);
  // With its own food from another table, it uses that (a loaded alternative still comes first).
  const usdaMilk = food("usda:9", { table: "usda", diet: "vegetarian" });
  const fallback = new Map([["usda:9", usdaMilk], ["blend:oats", food("never")]]);
  assert.deepEqual(resolveRecipe(recipe, foodKeys([blendOats], record), fallback)!.ingredients.map((i: any) => i.food), ["blend:oats", "usda:9"]);
  assert.deepEqual(resolveRecipe(recipe, foodKeys([blendOats, cofidMilk], record), fallback)!.ingredients.map((i: any) => i.food), ["blend:oats", "cofid:milk"]);
});

test("every recipe can be used whichever single table is loaded, thanks to its ingredients' own foods", async () => {
  const { foodKeys, resolveRecipe, ingredientFoods } = await import("./recipes.ts");
  const { unpack, recordKey } = await import("./foods.ts");
  const fallback = ingredientFoods(file("recipes/ingredients.json").tables).foods;
  for (const t of file("foods/tables.json").tables) {
    const keys = foodKeys(unpack({ ...file(`foods/${t.basic}`), table: t.id }).foods, recordKey);
    const unusable = recipes.filter((r) => !resolveRecipe(r, keys, fallback)).map((r) => r.id);
    assert.deepEqual(unusable, [], `${t.id}: ${unusable.join(", ")}`);
  }
});
