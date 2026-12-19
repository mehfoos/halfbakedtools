// Nutrient planner: the page's entry point. It loads the data, then wires the sections together.
// Everything runs in the browser; the only network requests are for the site's own data files.
//
// Map of the code (see ../README.md for more):
//   solver.ts, highsSolver.ts, worker.ts   the optimiser
//   profiles.ts, person.ts                 who the person is -> which targets apply
//   foods.ts, plan-input.ts                the food list and the rules applied before a search
//   analysis.ts, chart-axes.ts, bars.ts    measuring a day against the targets, and drawing it
//   state.ts                               settings: defaults, link, file, remembered
//   ui/                                    the page itself, one file per section (ui/boot.ts: shared start-up)
import type { Settings } from "./state.ts";
import { boot, loadBlend, loadRecipes, loadTable } from "./ui/boot.ts";
import { mergeTables } from "./foods.ts";
import { setupYou } from "./ui/you.ts";
import { setupFoodList } from "./ui/food-list.ts";
import { setupSuggest } from "./ui/suggest.ts";
import { setupBuilder } from "./ui/builder.ts";
import { setupShare } from "./ui/share.ts";
import { $, $$ } from "./ui/dom.ts";

export async function start(root: HTMLElement) {
  const booted = await boot(root);
  if (!booted) return;
  const { app, charts } = booted;
  // A search waits for this: the food data for the current settings, loaded and applied (see setupSuggest).
  let ready: Promise<unknown> = Promise.resolve();
  const recipesLoaded = loadRecipes(root).then((r) => app.setRecipes(r.recipes, r.tables));   // optional; shown under suggested options once loaded

  // Section 3 has two modes: "Suggest foods for me" and "Build my own".
  function setMode(mode: Settings["mode"]) {
    app.s.mode = mode;
    $$<HTMLInputElement>(root, 'input[name="mode"]').forEach((r) => (r.checked = r.value === mode));
    $(root, "#suggestPane").hidden = mode !== "suggest";
    $(root, "#buildPane").hidden = mode !== "build";
    if (mode === "build") builder.render();
    app.save();
  }

  // Food data: a table (the Blended table also needs its values per standard). Each is loaded the first time it's chosen.
  const sourceStatus = $(root, "#sourceStatus");
  const tag = (id: string) => app.tables.find((x) => x.id === id)?.tag.split(",")[0] ?? id;
  const dataKey = (d: { table?: string; extra?: string[] }) => [d.table, ...(d.extra ?? [])].join("+");
  async function ensureSource() {
    if (!app.tables.some((t) => t.id === app.tableId())) app.s.source = "";   // a link to a table not offered: the default
    const t = app.table()!;
    try {
      if (dataKey(app.data) !== app.dataKey()) {
        sourceStatus.textContent = `Loading ${t.tag}…`;
        const own = await loadTable(root, t, false);
        const extra = await Promise.all(app.extraIds().map((id) => loadTable(root, app.tables.find((x) => x.id === id)!, false)));
        app.setData(extra.length ? mergeTables(own, extra, tag) : own);
      }
      if (app.tableId() === "blend" && !app.blend) {
        sourceStatus.textContent = "Loading the blended values…";
        app.blend = await loadBlend(root);
      }
      sourceStatus.textContent = "";
    } catch {
      app.s.source = "usda";
      app.s.extra = [];
      app.setData(await loadTable(root, app.table()!, false));
      sourceStatus.textContent = "Sorry, that food data couldn't be loaded, so the USDA data is in use.";
    }
  }
  function renderSource() {
    const on = new Set([app.tableId(), ...app.extraIds()]);
    $$<HTMLInputElement>(root, 'input[name="source"]').forEach((c) => (c.checked = on.has(c.value)));
    $(root, "#blendNote").hidden = !on.has("blend");
    const t = app.table()!;
    $(root, "#sourceName").textContent = t.title;
    $(root, "#sourceCount").textContent = on.size > 1 ? `with ${app.extraIds().map(tag).join(", ")}` : "";
    const lines = app.tables.filter((x) => on.has(x.id)).map((x) =>
      `${x.title}, ${x.country}: ${x.basicFoods.toLocaleString("en-GB")} foods here (${x.foods.toLocaleString("en-GB")} in Food Finder). Licence: ${x.licence}.`);
    $(root, "#tableNote").textContent = lines.join(" ") + (app.s.source ? "" : ` These are the default tables for your standard.`);
    // The FSANZ licence asks for credit where AFCD values are used: the AFCD table itself and the Blended table.
    $(root, "#afcdCredit").hidden = !on.has("afcd") && !on.has("blend");
    app.applySource();
  }
  // Any combination of tables can be ticked (at least one). The others are added to one of them: the Blended table when
  // it is ticked, so a food it holds isn't repeated from its source tables; otherwise the same table as before while it
  // stays ticked, so its foods keep their ids (and any switched on or off by hand stay so); otherwise the first shown.
  $$<HTMLInputElement>(root, 'input[name="source"]').forEach((c) => c.addEventListener("change", async () => {
    const ticked = $$<HTMLInputElement>(root, 'input[name="source"]:checked').map((x) => x.value);
    if (!ticked.length) {
      c.checked = true;
      sourceStatus.textContent = "At least one table is needed.";
      return;
    }
    const first = ticked.includes("blend") ? "blend" : ticked.includes(app.tableId()) ? app.tableId() : ticked[0];
    app.s.source = first as Settings["source"];
    app.s.extra = ticked.filter((id) => id !== first);
    ready = ensureSource().then(() => changed({ foods: true }));
    await ready;
  }));

  // A food was switched on or off: nothing about the person changed, so only the count and the stale flag update.
  function foodsToggled() {
    app.save();
    foodList.renderSummary();
    suggest.markStale();
  }
  // Any other setting changed: redraw what depends on it. Suggestions are flagged, not recalculated.
  function changed(opts: { foods?: boolean } = {}) {
    // With no table picked, the table follows the standard: a new standard may need another table loaded first.
    if (dataKey(app.data) !== app.dataKey()) { ready = ensureSource().then(() => changed({ foods: true })); return; }
    renderSource();   // the standard may have changed, and the blend's values depend on it
    app.save();
    you.render();
    foodList.renderSummary();
    if (opts.foods) foodList.refresh();
    suggest.markStale();
    if (app.s.mode === "build") builder.render();
  }

  const you = setupYou(app, changed);
  const foodList = setupFoodList(app, foodsToggled, () => changed({ foods: true }));
  const builder = setupBuilder(app, charts, () => suggest.exportEverything());
  const suggest = setupSuggest(app, charts, (plan) => {
    app.s.builder = plan.items.map((i) => ({ id: i.id, grams: i.grams }));
    setMode("build");
    $(root, "#h-plan").scrollIntoView({ behavior: "smooth", block: "start" });
  }, () => builder.ownDay(), () => Promise.all([ready, recipesLoaded]));
  $$<HTMLInputElement>(root, 'input[name="mode"]').forEach((r) => r.addEventListener("change", () => setMode(r.value as Settings["mode"])));

  // Draw everything from the settings: at start-up, and again after settings are imported from a file.
  async function showAll() {
    await ensureSource();
    renderSource();
    root.classList.toggle("no-compare", !app.s.compare);
    you.render();
    foodList.renderSummary();
    foodList.redrawIfBuilt();
    suggest.reset();
    setMode(app.s.mode);
  }
  setupShare(app, () => void (ready = showAll()));
  ready = showAll();
  await ready;
  // A day built from a link may hold recipe ingredients from tables not loaded: they are known once the recipes are.
  void recipesLoaded.then(() => { if (app.s.mode === "build") builder.render(); });
}
