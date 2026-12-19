// Section 3a, "Suggest foods for me": runs the optimiser in a Web Worker and shows each option as it arrives.
import { describeAmount, meetsEveryTarget, SHORTLIST, type Plan, type PlanInput } from "../solver.ts";
import { GROUPS, ORDER, type Report, type Row } from "../analysis.ts";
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
import { exportAll, exportContext, exportOption, type ExportContext, type ExportPart } from "./export.ts";

/** `onAdjust(plan)` is called when the person presses "Adjust in builder" on an option. */
/** What a food outside any recipe costs the search: about 2% of one target, so recipes come first and a loose food is used only where it clearly helps. */
const LOOSE_FOOD_COST = 0.02;

/** `ownDay()` gives the day in "Build my own" for "Export all", or null when it has no foods. */
/**
 * `whenReady`: resolves once the food data for the current settings (and the recipes) has loaded. A search started
 * sooner would run on foods whose values aren't there yet (19 Dec 2026: a click straight after the page loaded gave
 * a wrong plan and recipe cards with no values), so the search waits for it.
 */
export function setupSuggest(app: App, charts: Charts, onAdjust: (plan: Pick<Plan, "items">) => void, ownDay: () => ExportPart | null, whenReady: () => Promise<unknown> = () => Promise.resolve()) {
  const { root } = app;
  const results = $(root, "#results");
  // The search can be started from the top row or from the row below the options ("Suggest more"), so the person
  // needn't scroll back up; both rows show the search's state, and the time-limit prompt moves to the row used.
  const runBtns = [$<HTMLButtonElement>(root, "#run"), $<HTMLButtonElement>(root, "#runMore")];
  const stopBtns = [$<HTMLButtonElement>(root, "#stop"), $<HTMLButtonElement>(root, "#stopMore")];
  const moreRow = $(root, "#moreRow");
  const statuses = [$(root, "#status"), $(root, "#statusMore")], elapseds = [$(root, "#elapsed"), $(root, "#elapsedMore")];
  const setStatus = (text: string) => statuses.forEach((x) => (x.textContent = text));
  const nIn = $<HTMLInputElement>(root, "#n");
  const vitdBox = $<HTMLInputElement>(root, "#vitd");
  const recipesBox = $<HTMLInputElement>(root, "#recipesOnly");
  const notes = $(root, "#runNotes"), prompt = $(root, "#timePrompt");
  const compareBox = $(root, "#compareBox"), compareTicks = $(root, "#compareTicks"), compareGrid = $(root, "#compareGrid"), compareTable = $(root, "#compareTable");
  /** An option on show: its plan, the report worked out when it was found, and the settings round it was found in. */
  type Option = { plan: Plan; rep: Report; foods: { id: string; name: string; amount: string }[]; gen: number; ctx: ExportContext };
  let seq = 0;                                              // option numbers keep counting while the page is open
  let gen = 0;                                              // goes up each time a setting changes
  const options = new Map<number, Option>();
  const hidden = new Set<number>();                         // options unticked in "Compare options"
  const names = new Map<number, string>();                  // names the person gave options ("More" > "Rename"); kept only while the page is open
  const nameOf = (k: number) => names.get(k) ?? `Option ${k}`;
  let added = 0;                                            // options added by the current search
  let workers: Worker[] = [];
  const stopWorkers = () => { workers.forEach((w) => w.terminate()); workers = []; };
  let recipesUsed = false;                                  // whether the current search uses recipes (not for children)

  const bad = (text: string) => `<p class="notice bad">${text}</p>`;
  const aside = (text: string) => `<p class="small muted sans">${text}</p>`;

  /** A setting changed: options already listed stay, marked as found with earlier settings; the next one uses the new settings. */
  function markStale() {
    gen++;
    for (const [k, o] of options) if (o.gen !== gen) {
      const h = results.querySelector(`article[data-plan="${k}"] .earlier`) as HTMLElement | null;
      if (h) h.hidden = false;
    }
    if (options.size) renderCompare();
  }

  function optionHtml(plan: Plan, k: number, items: ReturnType<App["items"]>, ex: ReturnType<App["items"]>, rep: Report) {
    return `<article class="result" data-plan="${k}">
          <h3><span class="opt-name">${esc(nameOf(k))}</span><span class="result-actions"><button type="button" class="small" data-edit="${k}">Adjust in builder</button> <details class="more-menu"><summary class="small">More</summary><div class="more-menu-list"><button type="button" class="small" data-rename="${k}">Rename</button><button type="button" class="small" data-export="${k}">Export plan as HTML</button><p class="small muted sans">One file you can keep and open offline: the foods, results, ${recipesUsed ? "recipes, " : ""}notes and references.</p></div></details> <button type="button" class="small icon-btn" data-remove="${k}" aria-label="Delete option ${k}" title="Delete this option"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg></button></span></h3>
          <p class="small muted sans earlier" hidden>Found with earlier settings; its values are as worked out then.</p>
          <p class="small muted sans day-note">Amounts are totals for the whole day, to spread across meals and snacks as you like.</p>
          <ul class="ingredients">${items.map((i) => `<li><b>${esc(i.food.name)}</b>${i.food.recipeId ? ' <span class="tag">recipe</span>' : ""} · ${esc(describeAmount(i.food, i.grams))} · <span class="kcal">${int(Math.round(((i.food.per100g.energy ?? 0) * i.grams) / 100))} kcal</span></li>`).join("")}</ul>
          ${includedRecipesHtml(app, items)}
          ${plan.closest ? closestNote(plan.closest, !!plan.timedOut) : ""}
          ${plan.relaxed ? `<p class="notice info small">This option repeats more of the earlier options' foods than usual, because with the foods switched on a more varied combination would meet the targets less well. Switching more foods on gives more variety.</p>` : ""}
          ${plan.timedOut ? `<p class="notice info small">The search for this option ended at its time limit, so a better combination may exist. Switching fewer foods on makes the search faster.</p>` : ""}
          ${reportHtml(app, charts, rep, ex, true)}
          ${(() => { const n = foodNotes(app, ex); return n ? `<details class="more"><summary>About these foods <span class="summary-note">sources, estimates and caveats</span></summary><div class="details-body">${n}</div></details>` : ""; })()}
        </article>`;
  }

  // An option offered because none met the usual rules (solver.ts CLOSEST).
  function closestNote(kind: NonNullable<Plan["closest"]>, timedOut: boolean) {
    const text = {
      short: `${timedOut ? "the search ran out of time before finding a combination that includes a recipe and meets every target" : "no combination that includes a recipe meets every target with these settings"}, so this is the one that comes closest. The results below show what it falls short on. Unticking "Only combinations that include a recipe", or switching more foods on, may find one that meets every target.`,
      limits: `no combination keeps within every upper limit and your calorie range with these settings, so this is the one that goes over them least. The results below show which limit it breaks. Allowing more foods or widening the calorie range may find one that keeps within them.`,
      repeat: `every combination that differs enough from the options above has already been suggested, so this one changes at least one food from each of them. Switching more foods on gives more variety.`,
    }[kind];
    return `<p class="notice info small"><b>Closest option:</b> ${text}</p>`;
  }

  // What to say when a search ends without a new option; `more` says whether options are already listed.
  function endMessage(more: boolean) {
    if (more) return aside(`No further different option could be found with these settings.`);
    if (recipesUsed) return bad(`No set of recipes meets every target. There are not enough recipes yet to cover a whole day, so try a wider calorie range or more foods switched on, or untick "Only combinations that include a recipe".`);
    return bad(`No combination fits all the limits. Try allowing more foods, widening the calorie range, or switching more foods on.`);
  }

  /** "Suggest a combination" until there is an option, then "Suggest more" (also shown below the list). */
  function label() { runBtns[0].textContent = options.size ? "Suggest more" : "Suggest a combination"; moreRow.hidden = !options.size; }

  // "Compare options": tick boxes, a grid of every target by option, then a table. Values are those worked out when each option was found.
  const pct = (x?: number) => (x === undefined ? "" : `${Math.round(x)}%`);
  function cell(r: Row | undefined) {
    if (!r || r.status === "na") return `<td class="c-na" title="No data (NA)">NA</td>`;
    const tip = `${r.label}: ${r.missing ? "at least " : ""}${Math.round(r.value * 10) / 10} ${r.unit}${r.min !== undefined ? `, target ${r.min}` : ""}${r.max !== undefined ? `, limit ${r.max}` : ""}`;
    const t = (cls: string, sym: string, text: string, word: string) => `<td class="${cls}" title="${esc(tip)}"><span aria-hidden="true">${sym}</span> ${text}<span class="sr-only"> ${word}</span></td>`;
    if (r.status === "over") return t("c-over", "▲", pct(r.pctOfMax), "over the limit");
    if (r.status === "short" || r.status === "low") return t("c-short", "↓", pct(r.pctOfMin), "short");
    if (r.status === "unclear") return t("c-unclear", "?", `≥${pct(r.pctOfMin ?? r.pctOfMax)}`, "can't confirm: some foods have no data");
    if (r.status === "met") return t("c-ok", "✓", pct(r.pctOfMin), "met");
    if (r.status === "within") return t("c-ok", "✓", pct(r.pctOfMax), "within the limit");
    return t("c-info", "", pct(r.pctOfMin ?? r.pctOfMax), "");
  }
  function renderCompare() {
    compareBox.hidden = !options.size;
    const all = [...options.entries()];
    compareTicks.innerHTML = all.map(([k]) => `<label><input type="checkbox" value="${k}" ${hidden.has(k) ? "" : "checked"} /><span>${esc(nameOf(k))}</span></label>`).join("");
    const list = all.filter(([k]) => !hidden.has(k));
    if (!list.length) { compareGrid.innerHTML = `<p class="small muted sans">Tick an option above to compare it.</p>`; compareTable.innerHTML = ""; return; }
    const c = compareHtml(list);
    compareGrid.innerHTML = c.grid;
    compareTable.innerHTML = c.table;
  }
  /** The grid of every target by option, and the table of foods and totals, for the options in `list`. */
  function compareHtml(list: [number, Option][]) {
    const head = `<thead><tr><th scope="col"><span class="sr-only">Target</span></th>${list.map(([k, o]) => `<th scope="col">${esc(nameOf(k))}${o.gen !== gen ? '<br><span class="summary-note">earlier settings</span>' : ""}</th>`).join("")}</tr></thead>`;
    const keys = ORDER.filter((key) => list.some(([, o]) => { const r = o.rep.byKey.get(key); return r && (r.min !== undefined || r.max !== undefined) && r.status !== "unassessed"; }));
    const groupOf = (key: string) => GROUPS.find((g) => g.keys.includes(key))?.title ?? "Energy and main nutrients";
    let lastGroup = "";
    const rows = keys.map((key) => {
      const any = list.map(([, o]) => o.rep.byKey.get(key)).find(Boolean)!;
      const g = groupOf(key);
      const sep = g !== lastGroup ? `<tr class="c-group"><th colspan="${list.length + 1}" scope="rowgroup">${esc(g)}</th></tr>` : "";
      lastGroup = g;
      const sign = any.min !== undefined ? "≥" : "≤";
      return `${sep}<tr><th scope="row">${esc(any.label)} <span class="summary-note">${sign}</span></th>${list.map(([, o]) => cell(o.rep.byKey.get(key))).join("")}</tr>`;
    }).join("");
    const grid = `<p class="small muted sans">Share of each target (≥, minimums) or limit (≤, upper limits): <span class="c-ok key">✓ met</span> <span class="c-short key">↓ short</span> <span class="c-over key">▲ over a limit</span> <span class="c-unclear key">? can't confirm</span> <span class="c-na key">NA no data</span>. Tap or hover a cell for the amount.</p>
      <div class="table-scroll"><table class="compare-grid">${head}<tbody>${rows}</tbody></table></div>`;
    const tr = (name: string, f: (o: Option) => string, cls = "") => `<tr><th scope="row">${name}</th>${list.map(([, o]) => `<td class="${cls}">${f(o)}</td>`).join("")}</tr>`;
    const table = `<div class="table-scroll"><table class="compare">${head}<tbody>
      ${foodRows(list)}
      ${tr("Energy", (o) => `${int(Math.round(o.rep.energy))} kcal`, "num")}
      ${tr("Checked targets met", (o) => `${o.rep.metCount} of ${o.rep.minCount}`, "num")}
      ${tr("Short on", (o) => (o.rep.shortfalls.length ? esc(o.rep.shortfalls.map((r) => `${r.label} (${pct(r.pctOfMin)})`).join(", ")) : "–"))}
      ${tr("Over a limit", (o) => { const x = o.rep.rows.filter((r) => r.status === "over"); return x.length ? esc(x.map((r) => r.label).join(", ")) : "–"; })}
      ${tr("Can't confirm (some foods have no data)", (o) => (o.rep.unclear.length ? esc(o.rep.unclear.map((r) => r.label).join(", ")) : "–"))}
      </tbody></table></div>`;
    return { grid, table };
  }

  /** A one-line summary of a report, for the exported file's contents list. */
  const summaryOf = (rep: Report) => `${rep.metCount} of ${rep.minCount} checked targets met · ${int(Math.round(rep.energy))} kcal`;

  /** "Export all as HTML": every option listed (in the order shown), then the day in "Build my own" if it has foods, then the comparison of all the options. */
  function exportEverything() {
    const parts: ExportPart[] = [];
    for (const [k, o] of options) {
      const article = results.querySelector(`article[data-plan="${k}"]`) as HTMLElement | null;
      if (!article) continue;
      const found = `${nameOf(k)}: found on ${o.ctx.when.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}${o.gen !== gen ? ", with settings that have since changed" : ""}.`;
      parts.push({ anchor: `option-${k}`, name: nameOf(k), summary: summaryOf(o.rep), article, ctx: o.ctx, found });
    }
    const own = ownDay();
    if (own) parts.push(own);
    const all = [...options.entries()];
    const c = all.length > 1 ? compareHtml(all) : null;
    exportAll(app, charts, parts, c ? `<p class="small muted sans">Values are as worked out when each option was found.${own ? ` ${esc(own.name)} is not in this comparison.` : ""}</p>${c.grid}${c.table}` : "");
  }

  /** One row per food, so a food in several options sits on the same line: foods in the most options first, then by name. */
  function foodRows(list: [number, Option][]) {
    const names = new Map<string, string>(), count = new Map<string, number>();
    for (const [, o] of list) for (const f of o.foods) { names.set(f.id, f.name); count.set(f.id, (count.get(f.id) ?? 0) + 1); }
    const ids = [...names.keys()].sort((a, b) => count.get(b)! - count.get(a)! || names.get(a)!.localeCompare(names.get(b)!));
    return `<tr class="c-group"><th colspan="${list.length + 1}" scope="rowgroup">Foods (amount for the day)</th></tr>` + ids.map((id) =>
      `<tr><th scope="row">${esc(names.get(id)!)}</th>${list.map(([, o]) => { const f = o.foods.find((x) => x.id === id); return f ? `<td>${esc(f.amount)}</td>` : `<td class="c-none"><span aria-hidden="true">–</span><span class="sr-only">not in this option</span></td>`; }).join("")}</tr>`).join("")
      + `<tr class="c-group"><th colspan="${list.length + 1}" scope="rowgroup">Summary</th></tr>`;
  }

  /** Add an option to the list and to "Compare options". */
  function addOption(plan: Plan) {
    const k = ++seq;
    const items = app.items(plan.items);
    const ex = app.expand(items);   // recipes replaced by their ingredients, so values, ranges and notes are worked out food by food
    const rep = app.report(ex);
    options.set(k, { plan, rep, gen, ctx: exportContext(app, notes), foods: items.map((i) => ({ id: i.food.id, name: i.food.name, amount: describeAmount(i.food, i.grams) })) });
    results.insertAdjacentHTML("beforeend", optionHtml(plan, k, items, ex, rep));
    added++;
    renderCompare(); label();
  }

  // Each search is given a time limit; when it runs out the person chooses whether to search longer or use what was found.
  const LIMITS = [10, 30, 90];
  let timer = 0, started = 0;
  function tick() { elapseds.forEach((x) => (x.textContent = `${Math.round((Date.now() - started) / 1000)} s`)); }

  function run() {
    stopWorkers();
    const s = app.s;
    const person = app.person();
    // Foods nobody eats as they are (dry grains and pulses, flour, raw meat and fish) aren't suggested, whether or not recipes are used.
    let selected = app.selectedFoods().filter((f) => eatableAsIs(f));
    const recipeOf = (id: string) => app.usableRecipes.get(id);
    // The recipes are written for adult portions, so a child's suggestions don't use them, whether or not the box is
    // ticked (it is ticked by default), and the notes say so.
    const childSkip = s.recipesOnly && portionFactor(s.age, person.midKcal) < 1;
    recipesUsed = s.recipesOnly && !childSkip;
    if (recipesUsed) {
      // Recipes join the foods the optimiser may use; every option must include a recipe and meet every target. Other
      // foods stay available if they can be eaten as they are, at a small cost, so recipes come first.
      app.refreshRecipeFoods();
      // A recipe may use foods that aren't in the food list (raw onion, oats, dry pasta); only a food the person has
      // switched off leaves its recipes out.
      const on = new Set(app.selectedFoods().map((f) => f.id));
      const allowed = (id: string) => on.has(id) || !app.toggled.has(id);
      const who = { age: s.age, life: person.life };
      const usable = [...app.recipeFoods.values()].filter((f) => recipeOf(f.recipeId!)!.ingredients.every((i) => allowed(i.food) && !avoidReason(app.foodById.get(i.food)!, who)) && dietOk(f, s.diet));
      if (!usable.length) { notes.innerHTML = bad(`No recipe fits your diet and age without a food you have switched off, so there is nothing to suggest. Switch more foods on, or untick "Only combinations that include a recipe".`); return; }
      selected = [...selected, ...usable];
    }
    if (!selected.length) { notes.innerHTML = bad(`No foods that can be eaten as they are are switched on. Open "Choose foods and sources" above to pick some.`); return; }
    if (person.band.low > person.band.high) { notes.innerHTML = bad(`The lower calorie value is higher than the upper one.`); return; }

    const previous = [...options.values()].filter((o) => o.gen === gen).map((o) => o.plan);
    const { input, avoided } = planInput(selected, app.targets(true), s, person);
    if (recipesUsed) {
      input.requireRecipe = true;
      // once per food: the common foods are the same objects in both lists (before 13 Dec 2026 they were charged twice)
      for (const f of new Set([...input.foods, ...(input.quickFoods ?? [])])) if (!f.recipeId) f.penalty = (f.penalty ?? 0) + LOOSE_FOOD_COST;
    }
    notes.innerHTML = dataCaveat(app)
      + (childSkip ? aside(`The recipes are written for adult portions, so suggestions for children don't use recipes, even with "Only combinations that include a recipe" ticked.`) : "")
      + (avoided.length ? aside(`Left out of these suggestions: ${avoided.map((r) => `${esc(r.text)} ${cite(r.ref)}`).join(" ")}`) : "");
    input.options = 1;
    input.previous = previous.map((p) => p.items.map((i) => i.id));
    // judged in cost, as the solver compares plans: shortfalls plus each loose food's small cost
    const penalty = new Map(input.foods.map((f) => [f.id, f.penalty ?? 0]));
    if (previous.length) input.previousBest = Math.min(...previous.map((p) => p.score + p.items.reduce((t, i) => t + (penalty.get(i.id) ?? 0), 0)));
    // the first option's proven cost: a later option that matches it needn't prove it again (solver.ts FLOOR)
    const floor = previous.find((p) => p.objective !== undefined)?.objective;
    if (floor !== undefined) input.floor = floor;
    search(input, 0, null, previous.length > 0);
  }

  /**
   * One search with the time limit LIMITS[step]; `fallback` is the option found by a shorter search, if any.
   * With a long food list two searches run side by side, one plain and one that starts from a shortlist of foods
   * (solver.ts SHORTLIST), because which is faster varies from one setting to another. Both follow the same rules and
   * stop at the same point, so the first to finish is used and the other is stopped. If both run out of time, the
   * better of their plans is kept.
   */
  function search(input: PlanInput, step: number, fallback: Plan | null, more: boolean) {
    stopWorkers();
    const ways: PlanInput[] = input.foods.length > SHORTLIST.size ? [input, { ...input, shortlist: true }] : [input];
    runBtns.forEach((b) => (b.disabled = true));
    stopBtns.forEach((b) => (b.hidden = false));
    prompt.hidden = true;
    notes.querySelectorAll(".run-msg").forEach((x) => x.remove());
    added = 0;
    setStatus(step ? "Searching longer…" : "Searching…");
    started = Date.now(); tick(); clearInterval(timer); timer = window.setInterval(tick, 1000);
    // What the optimiser minimises (shortfalls plus each food's small cost), to pick the better of two plans.
    const penalty = new Map(input.foods.map((f) => [f.id, f.penalty ?? 0]));
    const cost = (p: Plan) => p.score + p.items.reduce((s, i) => s + (penalty.get(i.id) ?? 0), 0);
    const better = (a: Plan | null, b: Plan | null) => (!a ? b : !b ? a : cost(b) < cost(a) ? b : a);
    const runs = ways.map(() => ({ found: null as Plan | null, done: false, timedOut: false, error: "" }));
    const mine = ways.map(() => new Worker(new URL("../worker.ts", import.meta.url), { type: "module" }));
    workers = mine;
    mine.forEach((w, k) => (w.onmessage = ({ data: d }) => {
      if (workers !== mine) return;   // a newer search has started
      const me = runs[k];
      if (d.type === "plan") {
        // "Only combinations that include a recipe": an option needs a recipe. One that falls short of a target is
        // shown only as the closest option, when no option meets every target (solver.ts CLOSEST "short").
        if (input.requireRecipe && !d.plan.items.some((i: { id: string }) => app.recipeFoods.has(i.id))) return;
        me.found = input.requireRecipe && !d.plan.closest && !meetsEveryTarget(input.targets, d.plan.totals) ? { ...d.plan, closest: "short" } : d.plan;
        return;
      }
      me.done = true;
      w.terminate();
      if (d.type === "error") me.error = String(d.message);
      // A search can time out on the full food list and still finish on the common foods; that plan is marked timedOut too.
      else me.timedOut = d.timedOut || !!me.found?.timedOut;
      const winner = runs.find((r) => r.done && !r.error && !r.timedOut);
      if (!winner && !runs.every((r) => r.done)) return;   // wait for the other search
      stopWorkers();
      finish();
      if (!winner && runs.every((r) => r.error)) { notes.insertAdjacentHTML("beforeend", `<div class="run-msg">${bad(`Something went wrong: ${esc(me.error)}`)}</div>`); return; }
      const timedOut = !winner;
      const best: Plan | null = winner ? winner.found ?? fallback : runs.reduce((b, r) => better(b, r.found), fallback);
      if (timedOut && step + 1 < LIMITS.length) {
        // Not finished: ask rather than decide.
        prompt.hidden = false;
        prompt.innerHTML = `<p>${best ? "A combination was found, but the search ran out of time before it could check whether a better one exists" : "The search ran out of time before finding a combination"} (limit ${LIMITS[step]} seconds). More searching may help.</p>
          <p class="prompt-actions"><button type="button" class="primary small" data-longer>Search longer (up to ${LIMITS[step + 1]} seconds)</button>
          ${best ? `<button type="button" class="small" data-use>Use what was found (may not be the best)</button>` : `<button type="button" class="small" data-cancel>Stop here</button>`}</p>`;
        prompt.onclick = (e) => {
          const t = e.target as HTMLElement;
          // the longer search starts from the plan found so far, so the time already spent isn't lost
          if (t.closest("[data-longer]")) search(best ? { ...input, start: best.items.map((i) => ({ id: i.id, grams: i.grams })) } : input, step + 1, best, more);
          else if (t.closest("[data-use]")) { prompt.hidden = true; addOption({ ...best!, timedOut: true }); }
          else if (t.closest("[data-cancel]")) prompt.hidden = true;
        };
        return;
      }
      if (best) addOption(timedOut ? { ...best, timedOut: true } : best);
      else notes.insertAdjacentHTML("beforeend", `<div class="run-msg">${timedOut ? bad(`The search ran out of time (${LIMITS[step]} seconds) without finding a combination. That doesn't mean none exists: try switching fewer foods on.`) : endMessage(more)}</div>`);
    }));
    mine.forEach((w, k) => w.postMessage({ input: ways[k], keys: ORDER, timeLimit: LIMITS[step] }));
  }

  function finish() {
    runBtns.forEach((b) => (b.disabled = false));
    stopBtns.forEach((b) => (b.hidden = true));
    setStatus("");
    clearInterval(timer); elapseds.forEach((x) => (x.textContent = ""));
  }

  // The time-limit prompt sits under the row whose button was pressed.
  // Wait for the food data first (see whenReady); the buttons stay disabled meanwhile.
  async function start() {
    runBtns.forEach((b) => (b.disabled = true));
    setStatus("Loading the food data…");
    try { await whenReady(); } finally { runBtns.forEach((b) => (b.disabled = false)); setStatus(""); }
    run();
  }
  runBtns[0].addEventListener("click", () => { results.before(prompt); void start(); });
  runBtns[1].addEventListener("click", () => { moreRow.after(prompt); void start(); });
  stopBtns.forEach((b) => b.addEventListener("click", () => {
    if (!workers.length) return;
    stopWorkers();
    finish();
    notes.insertAdjacentHTML("beforeend", `<div class="run-msg">${aside("Search stopped.")}</div>`);
  }));
  nIn.addEventListener("change", () => { app.s.n = clampInt(nIn.value, 1, 15, DEFAULTS.n); nIn.value = String(app.s.n); app.save(); markStale(); });
  recipesBox.addEventListener("change", () => { app.s.recipesOnly = recipesBox.checked; app.save(); markStale(); });
  vitdBox.addEventListener("change", () => { app.s.vitaminD = vitdBox.checked; app.save(); markStale(); });
  results.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const edit = target.closest("button[data-edit]") as HTMLButtonElement | null;
    if (edit) {
      const plan = options.get(Number(edit.dataset.edit))?.plan;
      if (!plan) return;
      // A recipe in the option becomes its ingredients in the builder (the builder holds foods, not recipes).
      const items = expandIds(plan.items, (id) => app.usableRecipes.get(id)).map(({ id, grams }) => ({ id, name: app.foodById.get(id)?.name ?? id, grams, amountLabel: "" }));
      onAdjust({ items });
    }
    const exp = target.closest("button[data-export]") as HTMLButtonElement | null;
    if (exp) {
      const k = Number(exp.dataset.export);
      const o = options.get(k), article = exp.closest("article.result") as HTMLElement | null;
      exp.closest("details")?.removeAttribute("open");
      if (o && article) exportOption(app, charts, k, article, o.ctx, names.get(k));
    }
    const ren = target.closest("button[data-rename]") as HTMLButtonElement | null;
    if (ren) {
      ren.closest("details")?.removeAttribute("open");
      startRename(Number(ren.dataset.rename));
    }
    const remove = target.closest("button[data-remove]") as HTMLButtonElement | null;
    if (remove) {
      const k = Number(remove.dataset.remove);
      options.delete(k); hidden.delete(k); names.delete(k);
      target.closest("article.result")?.remove();
      renderCompare(); label();
    }
  });
  /** "Rename": the option's name becomes a text box; Enter or leaving the box keeps the new name, Escape keeps the old one. An empty name goes back to "Option k". */
  function startRename(k: number) {
    const span = results.querySelector(`article[data-plan="${k}"] .opt-name`) as HTMLElement | null;
    if (!span || span.querySelector("input")) return;
    const input = document.createElement("input");
    input.type = "text"; input.maxLength = 40; input.value = nameOf(k); input.className = "opt-rename";
    input.setAttribute("aria-label", `New name for ${nameOf(k)}`);
    span.replaceChildren(input);
    input.focus(); input.select();
    let done = false;
    const end = (keep: boolean) => {
      if (done) return;
      done = true;
      const v = input.value.replace(/\s+/g, " ").trim();
      if (keep) { if (v && v !== `Option ${k}`) names.set(k, v); else names.delete(k); }
      span.textContent = nameOf(k);
      results.querySelector<HTMLButtonElement>(`article[data-plan="${k}"] button[data-remove]`)?.setAttribute("aria-label", `Delete ${nameOf(k)}`);
      renderCompare();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); end(true); }
      else if (e.key === "Escape") { e.preventDefault(); end(false); }
    });
    input.addEventListener("blur", () => end(true));
  }
  compareTicks.addEventListener("change", (e) => {
    const box = e.target as HTMLInputElement;
    if (box.checked) hidden.delete(Number(box.value)); else hidden.add(Number(box.value));
    renderCompare();
  });

  $(root, "#exportAll").addEventListener("click", exportEverything);

  return {
    markStale,
    exportEverything,
    /** How many suggested options are listed. */
    count: () => options.size,
    /** Show the settings in the controls and clear any results (start-up and after importing settings). */
    reset() {
      nIn.value = String(app.s.n);
      vitdBox.checked = app.s.vitaminD;
      recipesBox.checked = app.s.recipesOnly;
      results.innerHTML = ""; notes.innerHTML = ""; prompt.hidden = true;
      options.clear(); hidden.clear(); names.clear(); renderCompare(); label();
    },
  };
}
