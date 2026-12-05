// The recipes in a suggested option (see ../recipes.ts): shown when "Only combinations that include a recipe" is ticked.
import { describeAmount } from "../solver.ts";
import { perServing, type Recipe } from "../recipes.ts";
import { cite, type App, type Item } from "./app.ts";
import { esc, fmt } from "./dom.ts";

const KCAL = (n: number | null | undefined) => (n == null ? "NA" : `${Math.round(n)} kcal`);
const GRAMS = (n: number | null | undefined) => (n == null ? "NA" : `${fmt(n)} g`);

export const recipeById = (app: App, id: string): Recipe | undefined => app.usableRecipes.get(id);

/** The recipes an option includes, each for the servings the option uses, with its steps and values per serving. */
export function includedRecipesHtml(app: App, items: Item[]): string {
  const chosen = items.filter((i) => i.food.recipeId);
  if (!chosen.length) return "";
  const cards = chosen.map((it) => {
    const r = recipeById(app, it.food.recipeId!)!;
    const servings = it.grams / it.food.unitGrams;
    const v = perServing(r, (id) => app.foodById.get(id)?.per100g);
    const list = r.ingredients.map((i) => { const f = app.foodById.get(i.food); const g = (i.grams / r.servings) * servings; const from = f && f.table !== "blend" && !/, [A-Z]+$/.test(i.name) ? `, ${f.table.toUpperCase()}` : ""; return `${esc(i.name)}${esc(from)} (${esc(f ? describeAmount(f, g) : `${Math.round(g)} g`)})`; });
    return `<li class="recipe">
      <p><b>${esc(r.title)}</b> <span class="tag">${esc(describeAmount(it.food, it.grams).replace(/ \(.*$/, ""))}</span> <span class="tag">${esc(r.diet)}</span></p>
      <p class="small sans">${list.join(", ")}.</p>
      <p class="small sans muted">Per serving: ${KCAL(v.energy)} · ${GRAMS(v.protein)} protein · ${GRAMS(v.fat)} fat · ${GRAMS(v.carbohydrate)} carbohydrate · ${GRAMS(v.fibre)} fibre</p>
      <p class="small sans">${r.steps.map(esc).join(" ")}</p>
      ${r.safety?.length ? `<p class="small sans"><b>Food safety:</b> ${r.safety.map((s) => `${esc(s.text)} ${cite(s.ref)}`).join(" ")}</p>` : ""}
      <p class="small sans muted">${esc(r.source.note)}</p></li>`;
  }).join("");
  return `<details class="recipe-ideas"><summary>Recipes in this option (${chosen.length})</summary><ul class="recipes">${cards}</ul></details>`;
}
