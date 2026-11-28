// Section 3a, "Suggest foods for me": runs the optimiser in a Web Worker and shows each option as it arrives.
import { describeAmount, type Plan } from "../solver.ts";
import { ORDER } from "../analysis.ts";
import { planInput } from "../plan-input.ts";
import { DEFAULTS } from "../state.ts";
import type { App } from "./app.ts";
import { cite } from "./app.ts";
import type { Charts } from "./charts.ts";
import { dataCaveat, foodNotes } from "./notices.ts";
import { eatableAsIs, expandIds } from "../recipes.ts";
import { dietOk, avoidReason, portionFactor } from "../foods.ts";
import { includedRecipesHtml } from "./recipes.ts";
import { reportHtml } from "./report.ts";
import { $, clampInt, esc, int } from "./dom.ts";

/** `onAdjust(plan)` is called when the person presses "Adjust in builder" on an option. */
/** What a food outside any recipe costs the search: about 2% of one target, so recipes come first and a loose food is used only where it clearly helps. */
const LOOSE_FOOD_COST = 0.02;

export function setupSuggest(app: App, charts: Charts, onAdjust: (plan: Pick<Plan, "items">) => void) {
  const { root } = app;
  const results = $(root, "#results");
  const status = $(root, "#status");
  const runBtn = $<HTMLButtonElement>(root, "#run");
  const stopBtn = $<HTMLButtonElement>(root, "#stop");
  const nIn = $<HTMLInputElement>(root, "#n");
  const vitdBox = $<HTMLInputElement>(root, "#vitd");
  const recipesBox = $<HTMLInputElement>(root, "#recipesOnly");
  const keptBox = $(root, "#keptBox"), keptList = $(root, "#kept"), compare = $(root, "#compare");
  type Summary = { name: string; foods: string[]; kcal: number; met: number; of: number; short: string[]; over: string[] };
  let seq = 0;                                              // option numbers keep counting while the page is open, so kept ones never clash
  const shown = new Map<number, Plan>();                    // options on show that are not kept
  const kept = new Map<number, { plan: Plan; summary: Summary }>();
  let added = 0;                                            // options added by the current search
  let worker: Worker | null = null;

  const show = (html: string) => results.insertAdjacentHTML("beforeend", html);
  const bad = (text: string) => `<p class="notice bad">${text}</p>`;
  const aside = (text: string) => `<p class="small muted sans">${text}</p>`;

  /** Flag the suggestions on show as out of date; they are not recalculated until the person asks. */
  function markStale() {
    if (results.childElementCount && !results.querySelector(".stale")) {
      results.insertAdjacentHTML("afterbegin", `<p class="notice info stale">Settings changed. Press "Suggest a combination" to start again with them (kept options stay).</p>`);
      label();
    }
  }

  function optionHtml(plan: Plan, k: number) {
    const items = app.items(plan.items);
    const ex = app.expand(items);   // recipes replaced by their ingredients, so values, ranges and notes are worked out food by food
    return `<article class="result" data-plan="${k}">
          <h3><span>Option ${k}</span><span class="result-actions"><button type="button" class="small" data-edit="${k}">Adjust in builder</button> <button type="button" class="small" data-keep="${k}">Keep</button></span></h3>
          <p class="small muted sans day-note">Amounts are totals for the whole day, to spread across meals and snacks as you like.</p>
          <ul class="ingredients">${items.map((i) => `<li><b>${esc(i.food.name)}</b>${i.food.recipeId ? ' <span class="tag">recipe</span>' : ""} · ${esc(describeAmount(i.food, i.grams))} · <span class="kcal">${int(Math.round(((i.food.per100g.energy ?? 0) * i.grams) / 100))} kcal</span></li>`).join("")}</ul>
          ${includedRecipesHtml(app, items)}
          ${plan.relaxed ? `<p class="notice info small">This option repeats more of the earlier options' foods than usual, because with the foods switched on a more varied combination would meet the targets less well. Switching more foods on gives more variety.</p>` : ""}
          ${plan.timedOut ? `<p class="notice info small">The search for this option was stopped at its 5-second limit, so this is the best combination found in that time; a better one may exist. Switching fewer foods on makes the search faster.</p>` : ""}
          ${reportHtml(app, charts, app.report(ex), ex, true)}
          ${(() => { const n = foodNotes(app, ex); return n ? `<details class="more"><summary>About these foods <span class="summary-note">sources, estimates and caveats</span></summary><div class="details-body">${n}</div></details>` : ""; })()}
        </article>`;
  }

  // What to say when a search ends. A search adds one option; `more` says whether options are already on show or kept.
  function endMessage(timedOut: boolean, more: boolean) {
    if (added) return "";
    if (timedOut) return bad(`The search ran out of time (5 seconds) before finding ${more ? "another combination" : "a combination"}. That doesn't mean none exists. Try switching fewer foods on, or allowing more different foods.`);
    if (more) return aside(`No further different option could be found with these settings.`);
    if (app.s.recipesOnly) return bad(`No set of recipes meets every target. There are not enough recipes yet to cover a whole day, so try a wider calorie range or more foods switched on, or untick "Only combinations that include a recipe".`);
    return bad(`No combination fits all the limits. Try allowing more foods, widening the calorie range, or switching more foods on.`);
  }

  /** The button offers another option while options are on show, and a first one otherwise (or after the settings changed). */
  function label() {
    runBtn.textContent = results.querySelector("article.result") && !results.querySelector(".stale") ? "Suggest another" : "Suggest a combination";
  }

  function summaryOf(plan: Plan, k: number): Summary {
    const items = app.items(plan.items);
    const rep = app.report(app.expand(items));
    return {
      name: `Option ${k}`, foods: items.map((i) => `${i.food.name}, ${describeAmount(i.food, i.grams)}`),
      kcal: rep.energy, met: rep.metCount, of: rep.minCount,
      short: rep.shortfalls.slice(0, 3).map((r) => `${r.label} (${Math.round(r.pctOfMin!)}%)`),
      over: rep.rows.filter((r) => r.status === "over").map((r) => r.label),
    };
  }
  /** Kept options side by side (two or more). */
  function renderCompare() {
    keptBox.hidden = !kept.size;
    const list = [...kept.values()].map((k) => k.summary);
    compare.innerHTML = list.length < 2 ? "" : `<div class="table-scroll"><table class="compare"><thead><tr><th></th>${list.map((x) => `<th>${esc(x.name)}</th>`).join("")}</tr></thead><tbody>
      <tr><th>Foods</th>${list.map((x) => `<td><ul class="plain">${x.foods.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></td>`).join("")}</tr>
      <tr><th>Energy</th>${list.map((x) => `<td class="num">${int(Math.round(x.kcal))} kcal</td>`).join("")}</tr>
      <tr><th>Checked targets met</th>${list.map((x) => `<td class="num">${x.met} of ${x.of}</td>`).join("")}</tr>
      <tr><th>Short on</th>${list.map((x) => `<td>${x.short.length ? esc(x.short.join(", ")) : "–"}</td>`).join("")}</tr>
      <tr><th>Over a limit</th>${list.map((x) => `<td>${x.over.length ? esc(x.over.join(", ")) : "–"}</td>`).join("")}</tr>
      </tbody></table></div>`;
  }

  function run() {
    worker?.terminate();
    const s = app.s;
    const person = app.person();
    // Foods nobody eats as they are (dry grains and pulses, flour, raw meat and fish) aren't suggested, whether or not recipes are used.
    let selected = app.selectedFoods().filter((f) => eatableAsIs(f));
    const recipeOf = (id: string) => app.recipes.find((r) => r.id === id);
    if (s.recipesOnly) {
      // Recipes join the foods the optimiser may use; every option must include a recipe and meet every target. Other
      // foods stay available if they can be eaten as they are, at a small cost, so recipes come first.
      if (app.data.table !== "blend") { results.innerHTML = bad(`Recipes are used with the Blended table. Choose it under "Food data", or untick "Only combinations that include a recipe".`); return; }
      if (portionFactor(s.age, person.midKcal) < 1) { results.innerHTML = bad(`The recipes are written for adult portions, so "Only combinations that include a recipe" isn't offered for children yet. Untick it to get suggestions.`); return; }
      app.refreshRecipeFoods();
      const on = new Set(selected.map((f) => f.id));
      const who = { age: s.age, life: person.life };
      const usable = [...app.recipeFoods.values()].filter((f) => recipeOf(f.recipeId!)!.ingredients.every((i) => on.has(i.food) && !avoidReason(app.foodById.get(i.food)!, who)) && dietOk(f, s.diet));
      if (!usable.length) { results.innerHTML = bad(`No recipe uses only foods that are switched on and fit your diet and age, so there is nothing to suggest. Switch more foods on, or untick "Only combinations that include a recipe".`); return; }
      selected = [...selected, ...usable];
    }
    if (!selected.length) { results.innerHTML = bad(`No foods that can be eaten as they are are switched on. Open "Choose foods" above to pick some.`); return; }
    if (person.band.low > person.band.high) { results.innerHTML = bad(`The lower calorie value is higher than the upper one.`); return; }

    worker = new Worker(new URL("../worker.ts", import.meta.url), { type: "module" });
    runBtn.disabled = true;
    stopBtn.hidden = false;
    // After a change of settings the options on show are cleared (kept ones stay); otherwise one more is added to them.
    const fresh = !results.querySelector("article.result") || !!results.querySelector(".stale");
    if (fresh) { results.innerHTML = dataCaveat(app); shown.clear(); }
    else results.querySelectorAll(".run-msg").forEach((x) => x.remove());
    const previous = [...[...kept.values()].map((k) => k.plan), ...shown.values()];
    added = 0;
    status.textContent = "Finding an option…";
    worker.onmessage = ({ data: d }) => {
      if (d.type === "plan") {
        // "Only combinations that include a recipe": an option that falls short of a target, or that has no recipe, isn't shown.
        if (app.s.recipesOnly && (d.plan.score > 1e-6 || !d.plan.items.some((i: { id: string }) => app.recipeFoods.has(i.id)))) return;
        const k = ++seq;
        shown.set(k, d.plan);
        added++;
        show(optionHtml(d.plan, k));
        return;
      }
      // "done" or "error"
      finish();
      const msg = d.type === "error" ? bad(`Something went wrong: ${esc(d.message)}`) : endMessage(d.timedOut, previous.length > 0);
      if (msg) show(`<div class="run-msg">${msg}</div>`);
      label();
      worker?.terminate(); worker = null;
    };

    const { input, avoided } = planInput(selected, app.targets(true), s, person);
    if (s.recipesOnly) {
      input.requireRecipe = true;
      for (const f of input.foods) if (!f.recipeId) f.penalty = (f.penalty ?? 0) + LOOSE_FOOD_COST;
      if (input.quickFoods) for (const f of input.quickFoods) if (!f.recipeId) f.penalty = (f.penalty ?? 0) + LOOSE_FOOD_COST;
    }
    if (avoided.length) show(aside(`Left out of these suggestions: ${avoided.map((r) => `${esc(r.text)} ${cite(r.ref)}`).join(" ")}`));
    input.options = 1;
    input.previous = previous.map((p) => p.items.map((i) => i.id));
    if (previous.length) input.previousBest = Math.min(...previous.map((p) => p.score));
    worker.postMessage({ input, keys: ORDER });
  }

  function finish() {
    runBtn.disabled = false;
    stopBtn.hidden = true;
    status.textContent = "";
  }

  runBtn.addEventListener("click", run);
  stopBtn.addEventListener("click", () => {
    if (!worker) return;
    worker.terminate(); worker = null;
    finish();
    show(`<div class="run-msg">${aside("Search stopped.")}</div>`);
    label();
  });
  nIn.addEventListener("change", () => { app.s.n = clampInt(nIn.value, 1, 15, DEFAULTS.n); nIn.value = String(app.s.n); app.save(); markStale(); });
  recipesBox.addEventListener("change", () => { app.s.recipesOnly = recipesBox.checked; app.save(); markStale(); });
  vitdBox.addEventListener("change", () => { app.s.vitaminD = vitdBox.checked; app.save(); markStale(); });
  const onClick = (e: Event) => {
    const target = e.target as HTMLElement;
    const article = target.closest("article.result") as HTMLElement | null;
    const edit = target.closest("button[data-edit]") as HTMLButtonElement | null;
    if (edit) {
      const plan = shown.get(Number(edit.dataset.edit)) ?? kept.get(Number(edit.dataset.edit))?.plan;
      if (!plan) return;
      // A recipe in the option becomes its ingredients in the builder (the builder holds foods, not recipes).
      const items = expandIds(plan.items, (id) => app.recipes.find((r) => r.id === id)).map(({ id, grams }) => ({ id, name: app.foodById.get(id)?.name ?? id, grams, amountLabel: "" }));
      onAdjust({ items });
    }
    const keep = target.closest("button[data-keep]") as HTMLButtonElement | null;
    if (keep && article) {
      const k = Number(keep.dataset.keep), plan = shown.get(k);
      if (!plan) return;
      shown.delete(k);
      kept.set(k, { plan, summary: summaryOf(plan, k) });
      keep.outerHTML = `<button type="button" class="small" data-unkeep="${k}">Remove</button>`;
      keptList.append(article);
      renderCompare(); label();
    }
    const unkeep = target.closest("button[data-unkeep]") as HTMLButtonElement | null;
    if (unkeep && article) { kept.delete(Number(unkeep.dataset.unkeep)); article.remove(); renderCompare(); label(); }
  };
  results.addEventListener("click", onClick);
  keptList.addEventListener("click", onClick);

  return {
    markStale,
    /** Show the settings in the controls and clear any results (start-up and after importing settings). */
    reset() {
      nIn.value = String(app.s.n);
      vitdBox.checked = app.s.vitaminD;
      recipesBox.checked = app.s.recipesOnly;
      results.innerHTML = "";
      shown.clear(); kept.clear(); keptList.innerHTML = ""; renderCompare(); label();
    },
  };
}
