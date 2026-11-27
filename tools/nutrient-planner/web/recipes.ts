// Recipe ideas: which recipes a set of foods makes up, and a recipe's values per serving.
// A recipe's nutrients are never stored: they are its ingredients' values (the page's own food table, under the
// chosen standard) added up, so they always equal what the Planner shows for the same foods.
// The recipes are built by pipeline/recipes/build_recipes.py into data/recipes/recipes.json.

export type RecipeIngredient = { food: string; name: string; grams: number; state: string };
export type Recipe = {
  id: string; title: string; meal: string; servings: number;
  diet: "meat" | "vegetarian" | "vegan";
  source: { kind: string; note: string };
  ingredients: RecipeIngredient[]; steps: string[];
};
export type Idea = { recipe: Recipe; coverage: number; have: RecipeIngredient[]; need: RecipeIngredient[] };

/** The nutrients shown for a recipe per serving. */
export const SUMMARY_KEYS = ["energy", "protein", "fat", "carbohydrate", "fibre"] as const;
/** A recipe is offered when the plan's foods make up at least this share of its ingredients by weight. */
export const MIN_COVERAGE = 0.5;
export const MAX_IDEAS = 3;

/**
 * The recipes that use the plan's foods, best first: the larger the share (by weight) of a recipe's ingredients the
 * plan holds, the better, then the fewer foods left to add. Only the foods are compared, not the amounts. A recipe
 * with any ingredient the person can't have (`allowed` is false: another diet, a food to avoid, a food the table
 * in use doesn't hold) is left out.
 */
export function ideasFor(recipes: Recipe[], inPlan: Set<string>, allowed: (foodId: string) => boolean, max = MAX_IDEAS, minCoverage = MIN_COVERAGE): Idea[] {
  const out: Idea[] = [];
  for (const recipe of recipes) {
    if (!recipe.ingredients.every((i) => allowed(i.food))) continue;
    const have = recipe.ingredients.filter((i) => inPlan.has(i.food));
    if (!have.length) continue;
    const grams = (list: RecipeIngredient[]) => list.reduce((s, i) => s + i.grams, 0);
    const coverage = grams(have) / grams(recipe.ingredients);
    if (coverage < minCoverage) continue;
    out.push({ recipe, coverage, have, need: recipe.ingredients.filter((i) => !inPlan.has(i.food)) });
  }
  out.sort((a, b) => b.coverage - a.coverage || a.need.length - b.need.length || a.recipe.id.localeCompare(b.recipe.id));
  return out.slice(0, max);
}

/**
 * A recipe's values per serving: the sum over its ingredients of (value per 100 g × grams ÷ 100), ÷ servings.
 * A nutrient is null (not available, never zero) if any ingredient has no value for it.
 */
export function perServing(recipe: Recipe, per100g: (foodId: string) => Record<string, number> | undefined, keys: readonly string[] = SUMMARY_KEYS): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const key of keys) {
    let sum = 0;
    out[key] = recipe.ingredients.every((i) => {
      const v = per100g(i.food)?.[key];
      if (v === undefined) return false;
      sum += (v * i.grams) / 100;
      return true;
    }) ? sum / recipe.servings : null;
  }
  return out;
}
