// Recipe ideas: which recipes a set of foods makes up, and a recipe's values per serving.
// A recipe's nutrients are never stored: they are its ingredients' values (the page's own food table, under the
// chosen standard) added up, so they always equal what the Planner shows for the same foods.
// The recipes are built by pipeline/recipes/build_recipes.py into data/recipes/recipes.json.

import { unpack, type PlannerFood, type RawFoods } from "./foods.ts";

/** `food` and `alt`: the same food in several tables, in order of preference (see build_recipes.py for the keys). */
/** `measure`: a published recipe's own words for the amount, and how they became grams (a USDA portion weight). */
/** `rule`: an amount given without a size ("a handful", "a tin"), counted with a cited weight (build_recipes.py RULE_GRAMS). */
export type RecipeMeasure = { text: string; count?: number; usda?: number; portion?: string; portionGrams?: number; ml?: number; assume?: string; rule?: "handful" | "tin"; tin?: { grams: number; unsized?: boolean } };
export type RecipeIngredient = { food: string; alt?: string[]; name: string; grams: number; state: string; measure?: RecipeMeasure };
export type Recipe = {
  id: string; title: string; servings: number;
  diet: "meat" | "vegetarian" | "vegan";
  source: { kind: string; note: string; ref?: string; url?: string };
  /** Ingredients of a published recipe left out of the values, each with the reason. */
  notCounted?: { text: string; why: string }[];
  ingredients: RecipeIngredient[]; steps: string[];
  /** Food-safety steps from cited rules (pipeline/recipes/safety.json), by the kinds of food in the recipe. */
  safety?: { id: string; text: string; ref: string }[];
};
/**
 * Lowercased keys for the loaded foods: each food's id, its own record ("usda:172421", "cofid:13-661"), and, for a
 * Blended food, each of its member records (a table's food that is part of a Blended food is shown as that food).
 */
export function foodKeys(foods: PlannerFood[], record: (f: PlannerFood) => string): Map<string, PlannerFood> {
  const m = new Map<string, PlannerFood>();
  const put = (k: string, f: PlannerFood) => { if (k && !m.has(k)) m.set(k, f); };
  for (const f of foods) { put(f.id.toLowerCase(), f); put(record(f), f); }
  for (const f of foods) for (const k of f.src?.members ?? []) put(k.toLowerCase(), f);
  return m;
}

/**
 * Each ingredient's own food from a single table (data/recipes/ingredients.json, built by build_recipes.py), for when
 * none of its alternatives is among the loaded foods: recipes don't depend on the tables picked (owner, 10 Dec 2026).
 * Each table's records keep that table's value keys, labels and definitions; a food's id is its recipe key.
 */
export type IngredientTables = Record<string, RawFoods & { labels?: Record<string, string>; definitions?: Record<string, string> }>;
export function ingredientFoods(tables: IngredientTables): { foods: Map<string, PlannerFood>; labels: Record<string, Record<string, string>>; definitions: Record<string, Record<string, string>> } {
  const foods = new Map<string, PlannerFood>(), labels: Record<string, Record<string, string>> = {}, definitions: Record<string, Record<string, string>> = {};
  for (const [table, raw] of Object.entries(tables)) {
    for (const f of unpack({ ...raw, table }).foods) foods.set(f.id.toLowerCase(), f);
    labels[table] = raw.labels ?? {};
    definitions[table] = raw.definitions ?? {};
  }
  return { foods, labels, definitions };
}

/**
 * The recipe with each ingredient's `food` set to the first of its alternatives that is loaded, or else to its own food
 * from another table (`fallback`, see ingredientFoods); null if an ingredient has neither.
 */
export function resolveRecipe(recipe: Recipe, keys: Map<string, PlannerFood>, fallback: Map<string, PlannerFood> = new Map()): Recipe | null {
  const ingredients: RecipeIngredient[] = [];
  const diets: string[] = [];
  for (const i of recipe.ingredients) {
    const all = [i.food, ...(i.alt ?? [])].map((k) => k.toLowerCase());
    const f = all.map((k) => keys.get(k)).find(Boolean) ?? all.map((k) => fallback.get(k)).find(Boolean);
    if (!f) return null;
    ingredients.push({ ...i, food: f.id, name: f.name });
    diets.push(f.diet);
  }
  // The diet of the foods actually used (another table's alternative may differ, e.g. bread made with milk).
  // A food whose table gives no diet ("unknown") counts as meat, as in the build.
  const diet = diets.includes("meat") || diets.includes("unknown") ? "meat" : diets.includes("vegetarian") ? "vegetarian" : "vegan";
  return { ...recipe, diet, ingredients };
}

/** The nutrients shown for a recipe per serving. */
export const SUMMARY_KEYS = ["energy", "protein", "fat", "carbohydrate", "fibre"] as const;
/**
 * A recipe's values per serving: the sum over its ingredients of (value per 100 g × grams ÷ 100), ÷ servings.
 * A nutrient is null (not available, never zero) if any ingredient has no value for it; with `known`, it is the sum
 * over the ingredients that have a value (null only if none has), as the day's report adds up ingredients (see recipeFood).
 */
export function perServing(recipe: Recipe, per100g: (foodId: string) => Record<string, number> | undefined, keys: readonly string[] = SUMMARY_KEYS, known = false): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const key of keys) {
    let sum = 0, have = 0;
    for (const i of recipe.ingredients) {
      const v = per100g(i.food)?.[key];
      if (v === undefined) continue;
      sum += (v * i.grams) / 100;
      have++;
    }
    out[key] = have === recipe.ingredients.length || (known && have > 0) ? sum / recipe.servings : null;
  }
  return out;
}

/**
 * Whether a food can be eaten as it is, so it may sit in a day next to the recipes. Raw meat and fish, and dry or
 * uncooked grains, pulses and flours, can't; cooked foods, fruit, dairy, bread, nuts and salad vegetables can. (The
 * table's raw meat, fish, eggs and unusual raw vegetables are already left out of the Planner's food list.)
 */
export const eatableAsIs = (f: { cat: string; srcName: string; diet: string }) => {
  const uncooked = /\b(raw|uncooked|dry|dried|flour)\b/i.test(f.srcName) && !/\b(boiled|cooked|roasted)\b/i.test(f.srcName);
  if (f.cat === "grains" || f.cat === "pulses" || f.cat === "cereals") return !uncooked;
  if (f.cat === "meat" || f.cat === "fish") return !/\b(raw|uncooked)\b/i.test(f.srcName);
  return true;
};

/** Ids of recipes offered to the optimiser as foods. */
export const RECIPE_PREFIX = "recipe:";

/** Servings of one recipe in a day: in halves, from one to two (never half a serving, never three portions of one dish). */
export const RECIPE_STEP = 0.5, RECIPE_MIN_SERVINGS = 1, RECIPE_MAX_SERVINGS = 2;

/**
 * A recipe as one food for the optimiser: a serving is its unit (one or two servings, in halves), and its values per 100 g
 * are its ingredients' values added up for a serving, then divided by the serving's weight. An ingredient with no value
 * for a nutrient adds nothing to it, as in the day's report, which adds up a recipe ingredient by ingredient and says
 * where a value is missing (19 Dec 2026; before, the recipe then had no value at all for the search, so the search
 * counted less than the report showed, and with mixed tables most recipes gave no biotin, chloride or amino acids and
 * loose foods had to make up for them). Null if an ingredient isn't in the table in use, or has a
 * daily cap of its own (such as oily fish): its weight in the capped group is carried in capShares, so it counts toward
 * that cap like the food would.
 */
export function recipeFood(recipe: Recipe, get: (id: string) => PlannerFood | undefined): PlannerFood | null {
  const ingredients = recipe.ingredients.map((i) => get(i.food));
  if (ingredients.some((f) => !f)) return null;
  const servingGrams = recipe.ingredients.reduce((s, i) => s + i.grams, 0) / recipe.servings;
  const capShares: Record<string, number> = {};
  recipe.ingredients.forEach((i, k) => {
    const g = ingredients[k]!.capGroup;
    if (g) capShares[g] = (capShares[g] ?? 0) + i.grams / recipe.servings / servingGrams;
  });
  const keys = [...new Set(ingredients.flatMap((f) => Object.keys(f!.per100g)))];
  const per = perServing(recipe, (id) => get(id)?.per100g, keys, true);
  const per100g: Record<string, number> = {};
  for (const k of keys) if (per[k] !== null) per100g[k] = (per[k]! / servingGrams) * 100;
  return {
    id: RECIPE_PREFIX + recipe.id, name: recipe.title, group: "Recipes", diet: recipe.diet,
    unit: "serving", unitGrams: servingGrams, step: RECIPE_STEP, maxGrams: servingGrams * RECIPE_MAX_SERVINGS, capShares, minSteps: RECIPE_MIN_SERVINGS / RECIPE_STEP, notes: null, capGroup: null,
    per100g, cat: "dishes", label: "recipe", common: true, table: "recipe", srcName: recipe.title, basic: true, q: null,
    recipeId: recipe.id,
  };
}

/**
 * Replace each recipe in a list of foods and grams by its ingredients (for the amount of servings), adding up a food
 * that appears twice. The day's values, ranges and notes are then worked out food by food, as for any other day.
 */
export function expandIds(list: { id: string; grams: number }[], recipeOf: (id: string) => Recipe | undefined): { id: string; grams: number }[] {
  const out = new Map<string, number>();
  const add = (id: string, grams: number) => out.set(id, (out.get(id) ?? 0) + grams);
  for (const { id, grams } of list) {
    const r = id.startsWith(RECIPE_PREFIX) ? recipeOf(id.slice(RECIPE_PREFIX.length)) : undefined;
    if (!r) { add(id, grams); continue; }
    const servingGrams = r.ingredients.reduce((s, i) => s + i.grams, 0) / r.servings;
    const servings = grams / servingGrams;
    for (const i of r.ingredients) add(i.food, (i.grams / r.servings) * servings);
  }
  return [...out].map(([id, grams]) => ({ id, grams }));
}
