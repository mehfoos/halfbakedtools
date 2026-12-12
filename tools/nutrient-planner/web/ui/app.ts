// The planner's shared state: the loaded data, the person's settings, and the values derived
// from them that every part of the page needs. One `App` is created per page and passed to
// each section (see main.ts).
import { splitAssessable, type ResolvedTarget } from "../solver.ts";
import type { Standard } from "../profiles.ts";
import { expandIds, foodKeys, ingredientFoods, recipeFood, resolveRecipe, type IngredientTables, type Recipe } from "../recipes.ts";
import { applySource, dietOk, foodRange, isOn, type Base, type BlendData, type FoodsData, type PlannerFood, type TableInfo, defaultTable, recordKey } from "../foods.ts";
import { ORDER, analyse, dayBounds, gapsOf, totals, useRangeEnergy, type Report } from "../analysis.ts";
import { personFrom, targetsFor, type Person } from "../person.ts";
import { decode, encode, fresh, loadRemembered, remember, type PageKind, type Settings } from "../state.ts";
import { referencesFor } from "@site/lib/references.ts";
import references from "../../references.json";
import { $ } from "./dom.ts";

/** In-text citation of one of this tool's references, e.g. cite("nhs-fish") -> [12]. */
export const { cite, sources, number } = referencesFor(references as Parameters<typeof referencesFor>[0]);

/**
 * Which calories a target set as a share of energy (fat, saturates, carbohydrate; EU thiamin and niacin) is worked
 * out for. Official advice is a share of the whole day's intake, so:
 *  - "day": the foods' own calories (suggestions, which are always inside the person's calorie range);
 *  - "range": the middle of the person's calorie range (Food Finder: one food is only part of a day);
 *  - "hybrid": "range" while the day is below the person's calorie range, then "day" ("Build my own").
 */
export type EnergyBasis = "day" | "range" | "hybrid";

/** A food and how much of it, in grams. */
export type Item = { food: PlannerFood; grams: number };

export type App = {
  root: HTMLElement;
  kind: PageKind;                   // "planner" (combinations of foods) or "finder" (one food at a time)
  data: FoodsData;                  // the foods of the table in use
  tables: TableInfo[];              // every food table on offer
  blend: BlendData | null;          // the Blended table's values per standard, once loaded
  recipes: Recipe[];                // the recipes (data/recipes/recipes.json); empty if they could not be loaded
  /** Recipe ingredients' own foods, for when the loaded tables have none of an ingredient's alternatives (by id). */
  ingredientFoods: Map<string, PlannerFood>;
  ingredientTables: { labels: Record<string, Record<string, string>>; definitions: Record<string, Record<string, string>> };
  setRecipes(recipes: Recipe[], tables: IngredientTables): void;
  usableRecipes: Map<string, Recipe>;   // the recipes whose every ingredient is among the loaded foods, with those foods' ids
  recipeFoods: Map<string, PlannerFood>;   // the recipes as foods for the table and standard in use (see refreshRecipeFoods)
  refreshRecipeFoods(): void;       // rebuild recipeFoods from the foods' current values (call after the standard or table changes)
  expand(items: Item[]): Item[];    // a day's items with each recipe replaced by its ingredients
  standards: Standard[];
  s: Settings;                      // the settings; the single source of truth for what the page shows
  toggled: Set<string>;             // food ids switched away from the preset (kept as a set for speed)
  foodById: Map<string, PlannerFood>;
  nutrientMeta: Map<string, { label: string; unit: string }>;
  categoryName: Map<string, string>;

  person(): Person;                               // standard, age band, calories, weight
  targets(withOverrides: boolean): ResolvedTarget[];
  base(): Base;                                   // the preset in effect: a table with no common foods uses "all"
  dietFoods(): PlannerFood[];                     // foods allowed by the diet setting
  selectedFoods(): PlannerFood[];                 // ... of those, the ones switched on
  items(list: { id: string; grams: number }[]): Item[];
  report(items: Item[], basis?: EnergyBasis): Report;  // a day's foods measured against the targets

  /** The table whose foods are in use. */
  tableId(): string;
  extraIds(): string[];             // the other tables ticked, added to the first one
  dataKey(): string;                // what the loaded foods should be: the table, plus any added tables
  table(): TableInfo | undefined;
  /** Use another table's foods (already loaded; see boot.ts loadTable). */
  setData(data: FoodsData): void;
  /** Put the values of the chosen food source (and, for the blend, standard) on the foods. */
  applySource(): void;
  save(): void;                                   // write the settings to the page address (and device, if opted in)
  load(s: Settings): void;                        // replace the settings (import)
};

export function createApp(root: HTMLElement, data: FoodsData, standards: Standard[], kind: PageKind = "planner", tables: TableInfo[] = []): App {
  // Settings come from the page address first, then opt-in remembered settings, then defaults.
  const rememberBox = $<HTMLInputElement>(root, "#rememberBox");
  const remembered = loadRemembered(kind);
  rememberBox.checked = !!remembered;
  const s = location.search.length > 1 ? decode(location.search) : remembered ?? fresh();

  const app: App = {
    root, kind, data, tables, standards, s, blend: null, recipes: [], usableRecipes: new Map(), recipeFoods: new Map(),
    ingredientFoods: new Map(), ingredientTables: { labels: {}, definitions: {} },
    toggled: new Set(s.toggled),
    foodById: new Map(data.foods.map((f) => [f.id, f])),
    nutrientMeta: new Map(data.nutrients.map((n) => [n.key, { label: n.label, unit: n.unit }])),
    categoryName: new Map(data.categories.map((c) => [c.id, c.name])),

    person: () => personFrom(app.s, standards),
    targets: (withOverrides) => targetsFor(app.person(), app.s, app.data.nutrients, withOverrides),
    dietFoods: () => app.data.foods.filter((f) => dietOk(f, app.s.diet)),
    base: () => app.s.base,
    selectedFoods: () => app.dietFoods().filter((f) => isOn(f, app.base(), app.toggled)),
    items: (list) => list.map((b) => ({ food: app.foodById.get(b.id) ?? app.recipeFoods.get(b.id), grams: b.grams })).filter((x): x is Item => !!x.food),
    setRecipes(recipes, tables) {
      app.recipes = recipes;
      const ing = ingredientFoods(tables);
      app.ingredientFoods = ing.foods;
      app.ingredientTables = { labels: ing.labels, definitions: ing.definitions };
      for (const [id, f] of ing.foods) if (!app.foodById.has(id)) app.foodById.set(id, f);
    },
    refreshRecipeFoods() {
      // Each ingredient becomes the first of its alternatives among the loaded foods (Blended or a single table), or
      // else its own food from another table: recipes don't depend on the tables picked.
      app.recipeFoods = new Map(); app.usableRecipes = new Map();
      const keys = foodKeys(app.data.foods, recordKey);
      for (const raw of app.recipes) {
        const r = resolveRecipe(raw, keys, app.ingredientFoods);
        const f = r && recipeFood(r, (id) => app.foodById.get(id));
        if (r && f) { app.usableRecipes.set(r.id, r); app.recipeFoods.set(f.id, f); }
      }
    },
    expand: (list) => app.items(expandIds(list.map((i) => ({ id: i.food.id, grams: i.grams })), (id) => app.usableRecipes.get(id))),

    report(items, basis = app.kind === "finder" ? "range" : "day") {
      // Targets set as a share of energy: see EnergyBasis. Dropping minPerKcal/maxPerKcal leaves each target at its
      // value for the middle of the calorie range (resolveTargets works it out there), as the targets table shows it.
      const all = app.targets(true);
      const perKcal = new Set(all.filter((t) => t.minPerKcal !== undefined || t.maxPerKcal !== undefined).map((t) => t.key));
      const sums = totals(items, ORDER);
      const p = app.person();
      const useRange = useRangeEnergy(basis, sums.energy ?? 0, p.band.low);
      const targets = useRange ? all.map((t) => ({ ...t, minPerKcal: undefined, maxPerKcal: undefined })) : all;
      // A nutrient is "not checked" if too few of the foods in play have data for it. In Food Finder every food in
      // the list is in play (there are no presets).
      const selected = app.kind === "finder" ? app.dietFoods() : app.selectedFoods();
      const { notAssessed } = splitAssessable(targets, selected.length ? selected : app.dietFoods());
      // In the Planner, vitamin D is reported on its own line unless the person has asked for it to be planned from
      // food. Food Finder plans nothing, so vitamin D is an ordinary row there.
      const aside = new Set(app.s.vitaminD || app.kind === "finder" ? [] : ["vitaminD"]);
      const rep = analyse(sums, targets, new Set(notAssessed.map((t) => t.key)), app.nutrientMeta, aside, gapsOf(items, ORDER));
      if (useRange) {
        for (const r of rep.rows) if (perKcal.has(r.key)) r.ofEnergy = true;
        if (perKcal.size) rep.energyBasis = { kcal: p.midKcal, why: basis === "range" ? "food" : "partial" };
      }
      // With blended foods, the day's total also has a lowest and highest possible value (see dayBounds).
      if (app.blend && items.some((i) => i.food.blend)) {
        const std = app.person().standard.id;
        const bounds = dayBounds(items, ORDER, (f, k) => foodRange(f, k, app.blend!.keys, std));
        for (const r of rep.rows) if (bounds[r.key]) { r.low = bounds[r.key].low; r.high = bounds[r.key].high; }
      }
      return rep;
    },

    tableId: () => app.s.source || defaultTable(app.tables, app.person().standard.id),
    table: () => app.tables.find((t) => t.id === app.tableId()),
    // By default the Blended table comes with one other table: the one for the intake standard's geography (USDA for US, CoFID for UK, BLS for EU).
    // Any other table can be added to any first table (since 12 Dec 2026; before, only to the Blended table).
    extraIds: () => {
      const first = app.tableId();
      const std = app.person().standard.id;
      const own = app.tables.filter((t) => t.id !== "blend" && t.standards?.includes(std)).map((t) => t.id);
      const list = app.s.extra ?? (first === "blend" ? (own.length ? own.slice(0, 1) : ["usda"]) : []);
      return [...new Set(list)].filter((id) => id !== "blend" && id !== first && app.tables.some((t) => t.id === id));
    },
    dataKey: () => [app.tableId(), ...app.extraIds()].join("+"),
    setData(next) {
      // Nutrient definitions and categories are the same in every table file; only the foods change.
      app.data = { ...next, nutrients: next.nutrients.length ? next.nutrients : app.data.nutrients };
      app.foodById = new Map(app.data.foods.map((f) => [f.id, f]));
      // Recipe ingredients from other tables stay findable by id (they are never in the food list itself).
      for (const [id, f] of app.ingredientFoods) if (!app.foodById.has(id)) app.foodById.set(id, f);
      app.categoryName = new Map(app.data.categories.map((c) => [c.id, c.name]));
    },
    applySource() {
      if (app.data.table === "blend") applySource(app.data, app.blend, app.blend ? "blend" : "", app.person().standard.id);
    },

    save() {
      app.s.toggled = [...app.toggled];
      history.replaceState(null, "", `?${encode(app.s)}`);
      if (rememberBox.checked) remember(app.s, kind);
    },
    load(next) {
      app.s = next;
      app.toggled = new Set(next.toggled);
    },
  };
  return app;
}
