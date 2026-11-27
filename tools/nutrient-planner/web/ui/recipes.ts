// "Recipe ideas": under each suggested option, recipes made from the option's foods (see ../recipes.ts).
import { dietOk, avoidReason } from "../foods.ts";
import { describeAmount } from "../solver.ts";
import { ideasFor, perServing, type Idea, type Recipe } from "../recipes.ts";
import type { App, Item } from "./app.ts";
import { esc, fmt } from "./dom.ts";
import { caveat } from "../../../../site/src/lib/caveats.ts";

const KCAL = (n: number | null | undefined) => (n == null ? "NA" : `${Math.round(n)} kcal`);
const GRAMS = (n: number | null | undefined) => (n == null ? "NA" : `${fmt(n)} g`);

/** Where the foods come from: a suggested option (with a button that moves the recipe into the builder) or the builder itself. */
export type Where = "option" | "day";

function ideaHtml(app: App, idea: Idea, where: Where) {
  const r = idea.recipe;
  const amount = (i: { food: string; grams: number; name: string }) => {
    const f = app.foodById.get(i.food);
    return `${esc(i.name)} (${esc(f ? describeAmount(f, i.grams) : `${Math.round(i.grams)} g`)})`;
  };
  const v = perServing(r, (id) => app.foodById.get(id)?.per100g);
  const per = r.servings === 1 ? "1 serving" : `${r.servings} servings`;
  return `<li class="recipe">
      <p><b>${esc(r.title)}</b> <span class="tag">${esc(r.meal)}</span> <span class="tag">${esc(r.diet)}</span></p>
      <p class="small sans">In ${where === "option" ? "this option" : "your day"}: ${idea.have.map(amount).join(", ")}.${idea.need.length ? ` Also needs: ${idea.need.map(amount).join(", ")}.` : ""}</p>
      <p class="small sans muted">Per serving (the recipe makes ${per}): ${KCAL(v.energy)} · ${GRAMS(v.protein)} protein · ${GRAMS(v.fat)} fat · ${GRAMS(v.carbohydrate)} carbohydrate · ${GRAMS(v.fibre)} fibre</p>
      <p class="small sans">${r.steps.map(esc).join(" ")}</p>
      <p class="small sans">${where === "option" ? `<button type="button" class="small" data-recipe="${esc(r.id)}">Use in builder</button> ` : ""}<span class="muted">${esc(r.source.note)}</span></p>
    </li>`;
}

/** The recipe ideas for one option's foods, or "" when there is nothing to show. */
export function recipeIdeasHtml(app: App, items: Item[], where: Where = "option", exclude: Set<string> = new Set()): string {
  if (!app.recipes.length) return "";
  if (app.data.table !== "blend") return `<p class="small muted sans">Recipe ideas are shown when the Blended table is in use.</p>`;
  const who = { age: app.s.age, life: app.person().life };
  const allowed = (id: string) => {
    const f = app.foodById.get(id);
    return !!f && dietOk(f, app.s.diet) && !avoidReason(f, who);
  };
  const ideas = ideasFor(app.recipes.filter((r) => !exclude.has(r.id)), new Set(items.map((i) => i.food.id)), allowed);
  if (!ideas.length) return "";
  return `<details class="recipe-ideas"><summary>Recipe ideas using these foods (${ideas.length})</summary>
      <p class="small muted sans">Each recipe uses foods from ${where === "option" ? "this option" : "your day"}; its amounts are the recipe's own, not ${where === "option" ? "the option's" : "yours"}. They are ideas for one meal, not a plan${where === "option" ? ": the option's amounts are the day's totals" : ""}.</p>
      ${caveat("assumption", `A recipe's values are its ingredients' values added up, using the amounts and states listed (cooked, raw or as sold). Cooking changes some nutrients, such as vitamin C, and that isn't allowed for. Allergens: check each ingredient, and the packet for bread and other made-up foods.`)}
      <ul class="recipes">${ideas.map((i) => ideaHtml(app, i, where)).join("")}</ul></details>`;
}

/** The recipe with this id, for the "Use in builder" button. */
export const recipeById = (app: App, id: string): Recipe | undefined => app.recipes.find((r) => r.id === id);

/** The recipes an option includes (its recipe items, before they are expanded): ingredients, values per serving and steps. */
export function includedRecipesHtml(app: App, items: Item[]): string {
  const chosen = items.filter((i) => i.food.recipeId);
  if (!chosen.length) return "";
  const cards = chosen.map((it) => {
    const r = recipeById(app, it.food.recipeId!)!;
    const v = perServing(r, (id) => app.foodById.get(id)?.per100g);
    const list = r.ingredients.map((i) => { const f = app.foodById.get(i.food); return `${esc(i.name)} (${esc(f ? describeAmount(f, i.grams / r.servings) : `${Math.round(i.grams / r.servings)} g`)})`; });
    return `<li class="recipe">
      <p><b>${esc(r.title)}</b> <span class="tag">${esc(r.meal)}</span> <span class="tag">${esc(r.diet)}</span></p>
      <p class="small sans">One serving: ${list.join(", ")}.</p>
      <p class="small sans muted">Per serving: ${KCAL(v.energy)} · ${GRAMS(v.protein)} protein · ${GRAMS(v.fat)} fat · ${GRAMS(v.carbohydrate)} carbohydrate · ${GRAMS(v.fibre)} fibre</p>
      <p class="small sans">${r.steps.map(esc).join(" ")}</p>
      <p class="small sans muted">${esc(r.source.note)}</p></li>`;
  }).join("");
  return `<details class="recipe-ideas" open><summary>Recipes in this option (${chosen.length})</summary><ul class="recipes">${cards}</ul></details>`;
}
