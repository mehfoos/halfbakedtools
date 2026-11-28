// Section 3a, "Suggest foods for me": runs the optimiser in a Web Worker and shows each option as it arrives.
import { describeAmount, type Plan } from "../solver.ts";
import { ORDER } from "../analysis.ts";
import { planInput } from "../plan-input.ts";
import { DEFAULTS, MAX_OPTIONS } from "../state.ts";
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
  const optIn = $<HTMLInputElement>(root, "#options");
  const vitdBox = $<HTMLInputElement>(root, "#vitd");
  const recipesBox = $<HTMLInputElement>(root, "#recipesOnly");
  let plans: Plan[] = [];
  let worker: Worker | null = null;

  const show = (html: string) => results.insertAdjacentHTML("beforeend", html);
  const bad = (text: string) => `<p class="notice bad">${text}</p>`;
  const aside = (text: string) => `<p class="small muted sans">${text}</p>`;

  /** Flag the suggestions on show as out of date; they are not recalculated until the person asks. */
  function markStale() {
    if (results.childElementCount && !results.querySelector(".stale")) {
      results.insertAdjacentHTML("afterbegin", `<p class="notice info stale">Settings changed. Press "Find combinations" to update these suggestions.</p>`);
    }
  }

  function optionHtml(plan: Plan, k: number) {
    const items = app.items(plan.items);
    const ex = app.expand(items);   // recipes replaced by their ingredients, so values, ranges and notes are worked out food by food
    return `<article class="result">
          <h3><span>Option ${k}</span><span class="result-actions"><button type="button" class="small" data-edit="${k - 1}">Adjust in builder</button></span></h3>
          <p class="small muted sans day-note">Amounts are totals for the whole day, to spread across meals and snacks as you like.</p>
          <ul class="ingredients">${items.map((i) => `<li><b>${esc(i.food.name)}</b>${i.food.recipeId ? ' <span class="tag">recipe</span>' : ""} · ${esc(describeAmount(i.food, i.grams))} · <span class="kcal">${int(Math.round(((i.food.per100g.energy ?? 0) * i.grams) / 100))} kcal</span></li>`).join("")}</ul>
          ${includedRecipesHtml(app, items)}
          ${plan.relaxed ? `<p class="notice info small">This option repeats more of the earlier options' foods than usual, because with the foods switched on a more varied combination would meet the targets less well. Switching more foods on gives more variety.</p>` : ""}
          ${plan.timedOut ? `<p class="notice info small">The search for this option was stopped at its 5-second limit, so this is the best combination found in that time; a better one may exist. Switching fewer foods on makes the search faster.</p>` : ""}
          ${reportHtml(app, charts, app.report(ex), ex, true)}
          ${(() => { const n = foodNotes(app, ex); return n ? `<details class="more"><summary>About these foods <span class="summary-note">sources, estimates and caveats</span></summary><div class="details-body">${n}</div></details>` : ""; })()}
        </article>`;
  }

  // What to say when the search ends with fewer options than asked for.
  function endMessage(timedOut: boolean) {
    const want = app.s.options, got = plans.length;
    if (!got && timedOut) return bad(`The search ran out of time (5 seconds) before finding a combination. That doesn't mean none exists. Try switching fewer foods on, or allowing more different foods.`);
    if (!got && app.s.recipesOnly) return bad(`No set of recipes meets every target. There are not enough recipes yet to cover a whole day, so try a wider calorie range or more foods switched on, or untick "Only combinations that include a recipe".`);
    if (!got) return bad(`No combination fits all the limits. Try allowing more foods, widening the calorie range, or switching more foods on.`);
    if (got < want && timedOut) return aside(`The search for further options ran out of time.`);
    if (got < want) return aside(`Only ${got} distinct option${got > 1 ? "s" : ""} could be found with these settings.`);
    return "";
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
    plans = [];
    results.innerHTML = dataCaveat(app);
    status.textContent = `Finding option 1 of ${s.options}…`;
    worker.onmessage = ({ data: d }) => {
      if (d.type === "plan") {
        // "Only combinations that include a recipe": an option that falls short of a target, or that has no recipe, isn't shown.
        if (app.s.recipesOnly && (d.plan.score > 1e-6 || !d.plan.items.some((i: { id: string }) => app.recipeFoods.has(i.id)))) return;
        plans.push(d.plan);
        show(optionHtml(d.plan, plans.length));
        status.textContent = plans.length < app.s.options ? `Finding option ${plans.length + 1} of ${app.s.options}…` : "";
        return;
      }
      // "done" or "error"
      finish();
      show(d.type === "error" ? bad(`Something went wrong: ${esc(d.message)}`) : endMessage(d.timedOut));
      worker?.terminate(); worker = null;
    };

    const { input, avoided } = planInput(selected, app.targets(true), s, person);
    if (s.recipesOnly) {
      input.requireRecipe = true;
      for (const f of input.foods) if (!f.recipeId) f.penalty = (f.penalty ?? 0) + LOOSE_FOOD_COST;
      if (input.quickFoods) for (const f of input.quickFoods) if (!f.recipeId) f.penalty = (f.penalty ?? 0) + LOOSE_FOOD_COST;
    }
    if (avoided.length) show(aside(`Left out of these suggestions: ${avoided.map((r) => `${esc(r.text)} ${cite(r.ref)}`).join(" ")}`));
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
    show(aside(`Search stopped after ${plans.length} option${plans.length === 1 ? "" : "s"}.`));
  });
  nIn.addEventListener("change", () => { app.s.n = clampInt(nIn.value, 1, 15, DEFAULTS.n); nIn.value = String(app.s.n); app.save(); markStale(); });
  recipesBox.addEventListener("change", () => { app.s.recipesOnly = recipesBox.checked; app.save(); markStale(); });
  vitdBox.addEventListener("change", () => { app.s.vitaminD = vitdBox.checked; app.save(); markStale(); });
  optIn.addEventListener("change", () => { app.s.options = clampInt(optIn.value, 1, MAX_OPTIONS, DEFAULTS.options); optIn.value = String(app.s.options); app.save(); });
  results.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const btn = target.closest("button[data-edit]") as HTMLButtonElement | null;
    if (btn) {
      const plan = plans[Number(btn.dataset.edit)];
      // A recipe in the option becomes its ingredients in the builder (the builder holds foods, not recipes).
      const items = expandIds(plan.items, (id) => app.recipes.find((r) => r.id === id)).map(({ id, grams }) => ({ id, name: app.foodById.get(id)?.name ?? id, grams, amountLabel: "" }));
      onAdjust({ items });
    }
  });

  return {
    markStale,
    /** Show the settings in the controls and clear any results (start-up and after importing settings). */
    reset() {
      nIn.value = String(app.s.n);
      optIn.value = String(app.s.options);
      vitdBox.checked = app.s.vitaminD;
      recipesBox.checked = app.s.recipesOnly;
      results.innerHTML = "";
    },
  };
}
