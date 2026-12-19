// The recipes in a suggested option (see ../recipes.ts): shown when "Only combinations that include a recipe" is ticked.
import { describeAmount } from "../solver.ts";
import { perServing, type Recipe } from "../recipes.ts";
import { caveat } from "@site/lib/caveats.ts";
import { fnMark, fnSym } from "@site/lib/footnotes.ts";
import { cite, type App, type Item } from "./app.ts";
import { esc, fmt } from "./dom.ts";

const KCAL = (n: number | null | undefined) => (n == null ? "NA" : `${Math.round(n)} kcal`);
/** Cooking losses: one footnote under the recipes, marked on each recipe's values (DECISIONS.md, 2026-12-10). */
// Marked with the site's footnote style (site/src/lib/footnotes.ts): a tap on * shows the note in place.
let cookingNotes = 0;
const COOKING_MARK = (id: string) => fnMark(id, "*", "foods counted as the recipe weighs them; cooking losses not taken off");
const COOKING_NOTE = (id: string) => caveat("assumption", `${fnSym("*")} Each food is counted as the recipe weighs it: cooked or tinned where the recipe names it so, otherwise raw or dry, or the closest food the tables hold. Vitamins lost in cooking are not taken off, so a cooked dish's values for some vitamins can be off. More on the methods page, under "Recipes".`, { id });
const GRAMS = (n: number | null | undefined) => (n == null ? "NA" : `${fmt(n)} g`);

export const recipeById = (app: App, id: string): Recipe | undefined => app.usableRecipes.get(id);

/** A published recipe's assumptions (sizes not given, foods the tables lack) and the ingredients not counted. */
function publishedNotes(r: Recipe): string {
  if (r.source.kind !== "published") return "";
  const assumed = r.ingredients.filter((i) => i.measure?.assume).map((i) => `${esc(i.measure!.text)}: ${esc(i.measure!.assume!)}`);
  const usesPortion = r.ingredients.some((i) => i.measure?.portionGrams);
  const parts = [];
  if (usesPortion) parts.push(`Spoons and counts are turned into grams with USDA portion weights ${cite("usda-sr")} and standard measures ${cite("nist-hb44-c")}.`);
  // Amounts given without a size, each counted with a cited weight (DECISIONS.md, 2026-12-10).
  const rules = new Set(r.ingredients.flatMap((i) => [i.measure?.rule, i.measure?.tin?.unsized ? "tin" : undefined]).filter(Boolean));
  if (rules.has("handful")) parts.push(`A handful is counted as 40 g, the low end of one published guide's “2 handfuls of … chopped vegetables” = 80–100 g ${cite("ec-k4p-fbdg-fv")}.`);
  if (rules.has("tin")) parts.push(`A tin with no size given is counted as 400 g, a standard can ${cite("bnf-find-your-balance")}.`);
  if (assumed.length) parts.push(`Assumed: ${assumed.join("; ")}.`);
  if (r.notCounted?.length) parts.push(`Not counted: ${r.notCounted.map((n) => `${esc(n.text)} (${esc(n.why)})`).join("; ")}.`);
  return parts.length ? `<p class="small sans muted">${parts.join(" ")}</p>` : "";
}

/** The recipes an option includes, each for the servings the option uses, with its steps and values per serving. */
export function includedRecipesHtml(app: App, items: Item[]): string {
  const chosen = items.filter((i) => i.food.recipeId);
  if (!chosen.length) return "";
  const noteId = `fn-cooking-${++cookingNotes}`;
  const cards = chosen.map((it) => {
    const r = recipeById(app, it.food.recipeId!)!;
    const servings = it.grams / it.food.unitGrams;
    const v = perServing(r, (id) => app.foodById.get(id)?.per100g);
    const list = r.ingredients.map((i) => { const f = app.foodById.get(i.food); const g = (i.grams / r.servings) * servings; const from = f && f.table !== "blend" && !/, [A-Z]+$/.test(i.name) ? `, ${f.table.toUpperCase()}` : ""; return `${esc(i.name)}${esc(from)} (${esc(f ? describeAmount(f, g) : `${Math.round(g)} g`)})`; });
    return `<li class="recipe">
      <p><b>${esc(r.title)}</b> <span class="tag">${esc(describeAmount(it.food, it.grams).replace(/ \(.*$/, ""))}</span> <span class="tag">${esc(r.diet)}</span></p>
      <p class="small sans">${list.join(", ")}.</p>
      <p class="small sans muted">Per serving${COOKING_MARK(noteId)}: ${KCAL(v.energy)} · ${GRAMS(v.protein)} protein · ${GRAMS(v.fat)} fat · ${GRAMS(v.carbohydrate)} carbohydrate · ${GRAMS(v.fibre)} fibre</p>
      <p class="small sans">${r.steps.map(esc).join(" ")}${r.source.url ? ` <a href="${esc(r.source.url)}" target="_blank" rel="noopener">Full recipe</a> ${cite(r.source.ref!)}` : ""}</p>
      ${r.safety?.length ? `<p class="small sans"><b>Food safety:</b> ${r.safety.map((s) => `${esc(s.text)} ${cite(s.ref)}`).join(" ")}</p>` : ""}
      ${publishedNotes(r)}
      <p class="small sans muted">${esc(r.source.note)}</p></li>`;
  }).join("");
  return `<details class="recipe-ideas"><summary>Recipes in this option (${chosen.length})</summary><ul class="recipes">${cards}</ul>${COOKING_NOTE(noteId)}</details>`;
}
