// The advice and caveats shown with a day's results. Each statement of fact carries its reference.
import type { Report } from "../analysis.ts";
import { avoidReasons, blendValues, valueLabels, type PlannerFood } from "../foods.ts";
import type { App, Item } from "./app.ts";
import { cite } from "./app.ts";
import { esc, fmt } from "./dom.ts";
import { caveat, KINDS, type CaveatKind } from "../../../../site/src/lib/caveats.ts";

/** Shown above every set of results: which table the values come from, and how it defines nutrients differently. */
export function dataCaveat(app: App) {
  const t = app.table();
  const ticked = app.tables.filter((x) => x.id === app.tableId() || app.extraIds().includes(x.id));
  const one = (x: typeof t & {}) => x.id === "blend"
    ? `the alpha blend of the food tables (${app.tables.filter((y) => y.id !== "blend").map((y) => `${esc(y.tag)} ${y.refs[0] ? cite(y.refs[0]) : ""}`).join(", ")})`
    : `${esc(x.title)} ${x.refs[0] ? cite(x.refs[0]) : ""}`;
  const from = !ticked.length ? "food composition tables" : ticked.map(one).join(ticked.length > 1 ? "; " : "");
  const est = caveat("estimate", `Results use average food composition from ${from}, so real foods vary with brand, variety and cooking. Nutrients the table doesn't give are shown as not available, never as zero. They also don't yet allow for how well the body absorbs each nutrient (for example, iron from plants is absorbed less well than iron from meat).`);
  // A table other than USDA: say where its definitions differ, because the targets may define a nutrient another way.
  // (Added tables' definitions are given with their foods, in foodNotes.)
  const defs = app.data.definitions ?? {};
  const keys = app.tableId() === "blend" || app.data.table === "usda" ? [] : Object.keys(defs).filter((k) => app.nutrientMeta.has(k));
  const tr = ticked.filter((x) => x.translated).map((x) =>
    caveat("translated", `The English food names in ${esc(x.tag)} were translated by this site from the Japanese names (MEXT's English name of the food source, then a glossary for the other terms); any term not yet in the glossary is left in Japanese.`)).join("");
  const lic = ticked.filter((x) => x.notice).map((x) => `<p class="small muted sans">${esc(x.notice!)}${x.noticeUrl ? ` (<a href="${esc(x.noticeUrl)}" target="_blank" rel="noopener">licence</a>)` : ""}.</p>`).join("");
  if (!keys.length) return est + tr + lic;
  return est + tr + lic + caveat("assumption", `${esc(t?.tag ?? "This table")}'s values are shown as the table publishes them, and compared with the targets without conversion. Where the table defines a nutrient differently from the target's definition, the comparison is approximate. The table's definitions: ${keys.map((k) => `${esc(app.nutrientMeta.get(k)!.label)}: ${esc(defs[k])}`).join("; ")}.`);
}

/** Notices about nutrients that food data or food alone handles poorly: vitamin D, B12, EPA/DHA, iodine. */
export function nutrientNotices(app: App, rep: Report) {
  const s = app.s;
  const short = (k: string) => { const r = rep.byKey.get(k); return r ? ["short", "low", "unclear", "na"].includes(r.status) : false; };
  const out: string[] = [];
  if (short("vitaminD")) out.push(`<b>Vitamin D:</b> few foods contain much${s.vitaminD || app.kind === "finder" ? "" : ", so suggestions don't try to reach this target from food and it isn't counted above, unless you ask (tick the box under “Suggest foods for me”)"}. UK advice is that everyone should consider a 10 µg daily supplement in autumn and winter, and some groups all year round (NHS ${cite("nhs-vitd")}).`);
  if (short("vitaminB12")) out.push(`<b>Vitamin B12:</b> comes almost only from animal foods and fortified products${s.diet === "none" ? "" : ", so a fortified food or supplement may be needed"} (NHS ${cite("nhs-vegan")}).`);
  // Shown when the standard sets no EPA+DHA target (UK, US) and the day provides less than EFSA's 250 mg.
  if ((rep.byKey.get("epaDha")?.value ?? 0) < 250 && rep.byKey.get("epaDha")?.min === undefined) out.push(s.diet === "none"
    ? `<b>Omega-3 EPA and DHA:</b> found mainly in oily fish such as salmon, mackerel and sardines; the NHS advises at least one portion (about 140 g) of oily fish a week ${cite("nhs-fish")}. Plant omega-3 (ALA) converts to them poorly.`
    : `<b>Omega-3 EPA and DHA:</b> found mainly in oily fish; plant omega-3 (ALA) converts to them poorly. The UK and US set no target; EFSA (EU) advises 250 mg a day ${cite("efsa-2017")}. An algae-based supplement is the vegetarian and vegan source.`);
  if (rep.unassessed.some((r) => r.key === "iodine")) out.push(`<b>Iodine</b> isn't in the food database, so it isn't checked. Milk and yoghurt are the main UK sources; if you use plant drinks, choose one with added iodine (NHS ${cite("nhs-iodine")}).`);
  return out.length ? `<div class="notice small">${out.map((x) => `<p>${x}</p>`).join("")}</div>` : "";
}

/** Notes attached to the foods in a day: warnings for foods this person is advised to avoid, then advice and data caveats. */
export function foodNotes(app: App, items: Item[]) {
  const seen = new Set<string>();
  const notes = items.filter((i) => i.food.notes && !seen.has(i.food.notes) && seen.add(i.food.notes))
    .map((i) => esc(i.food.notes) + (i.food.noteRef ? ` ${cite(i.food.noteRef)}` : ""));
  if (items.some((i) => i.food.fortified)) notes.push("Includes a US product with added nutrients (marked US-fortified in the food list); the UK version may contain different amounts, so check the label.");
  // Suggestions leave such foods out, so these warnings matter in the builder.
  const warnings = avoidReasons(items.map((i) => i.food), { age: app.s.age, life: app.person().life })
    .map((r) => `<p class="notice bad small"><b>Advised to avoid:</b> ${esc(r.text)} ${cite(r.ref)}</p>`).join("");
  return warnings + (notes.length ? `<p class="small muted sans">${notes.join(" ")}</p>` : "") + labelNotes(app, items) + addedNotes(app, items) + ingredientNotes(app, items) + blendNotes(app, items);
}

/** Where each of some foods' tables defines a nutrient differently from the target (USDA is the reference). */
function definitionNotes(app: App, foods: Item["food"][], byTable: Record<string, Record<string, string>>) {
  const title = (id: string) => app.tables.find((t) => t.id === id)?.title ?? id;
  const defs = [...new Set(foods.map((f) => f.table))].map((t) => {
    // USDA is the reference the other tables are described against, but its US definitions differ from UK and EU targets.
    const d = t === "usda" && app.person().standard.id !== "us"
      ? { vitaminA: "Retinol activity equivalents (the US definition; UK and EU targets use retinol equivalents, which read higher for foods with carotenes)", folate: "Dietary folate equivalents (the US definition; reads higher than total folate for foods with added folic acid)" }
      : byTable[t] ?? {};
    const keys = Object.keys(d).filter((k) => app.nutrientMeta.has(k));
    return keys.length ? `${esc(title(t))}: ${keys.map((k) => `${esc(app.nutrientMeta.get(k)!.label)}: ${esc(d[k])}`).join("; ")}.` : "";
  }).filter(Boolean);
  return defs.length ? caveat("assumption", `These values are compared with the targets without conversion, so where the table defines a nutrient differently from the target, the comparison is approximate. Tables also differ by more than 10% for about half the foods they share, which is as much as these definitions do. Where the definitions differ: ${defs.join(" ")}`) : "";
}
const tableTitle = (app: App, id: string) => app.tables.find((t) => t.id === id)?.title ?? id;
const recordCode = (f: Item["food"]) => (f.table === "usda" ? f.fdcId : f.src?.code) ?? "";
const loadedTables = (app: App) => new Set([app.data.table ?? "usda", ...(app.data.extra ?? [])]);

/** With other tables added to the first one: which table each of the day's other foods comes from (collapsed). */
function addedNotes(app: App, items: Item[]) {
  if (!app.data.extra?.length) return "";
  const loaded = loadedTables(app);
  const foods = [...new Map(items.filter((i) => i.food.table !== app.data.table && loaded.has(i.food.table)).map((i) => [i.food.id, i.food])).values()];
  if (!foods.length) return "";
  // Their values are as published, under their table's definitions: say where those differ (USDA is the reference).
  const lead = app.data.table === "blend" ? "Not in the Blended table, so these use one table's values as published"
    : `From the tables added to ${esc(tableTitle(app, app.data.table ?? "usda"))}, with each table's values as published`;
  return `<details class="small sans"><summary>${foods.length} food${foods.length === 1 ? "" : "s"} from ${app.data.table === "blend" ? "a single table" : "an added table"}</summary><div class="details-body"><p>${lead}: ${
    foods.map((f) => `<b>${esc(f.name)}</b>: ${esc(tableTitle(app, f.table))} ${esc(recordCode(f))}, “${esc(f.srcName)}”`).join("; ")}.</p>${
    definitionNotes(app, foods, app.data.definitionsByTable ?? {})}</div></details>`;
}

/** Recipe ingredients that none of the picked tables holds, so they come from another table (collapsed). */
function ingredientNotes(app: App, items: Item[]) {
  const loaded = loadedTables(app);
  const foods = [...new Map(items.filter((i) => !loaded.has(i.food.table) && app.ingredientFoods.has(i.food.id)).map((i) => [i.food.id, i.food])).values()];
  if (!foods.length) return "";
  return `<details class="small sans"><summary>${foods.length} recipe ingredient${foods.length === 1 ? "" : "s"} from another table</summary><div class="details-body"><p>The food tables you picked don't hold ${foods.length === 1 ? "this ingredient" : "these ingredients"}, so the recipe uses another table's values as published: ${
    foods.map((f) => `<b>${esc(f.name)}</b>: ${esc(tableTitle(app, f.table))} ${esc(recordCode(f))}, “${esc(f.srcName)}”`).join("; ")}.</p>${
    definitionNotes(app, foods, app.ingredientTables.definitions)}</div></details>`;
}

/** The values the food table labels for the foods in a day (estimated, recipe, borrowed, trace, below a limit). */
export function labelNotes(app: App, items: Item[]) {
  const foods = [...new Map(items.filter((i) => i.food.q).map((i) => [i.food.id, i.food])).values()];
  // Each table labels its values in its own words: with added tables, each food is read with its own table's labels.
  const loaded = loadedTables(app);
  const fromOther = foods.some((f) => !loaded.has(f.table));
  const byTable = app.data.labelsByTable || fromOther ? { ...app.ingredientTables.labels, ...(app.data.labelsByTable ?? { [app.data.table ?? "usda"]: app.data.labels ?? {} }) } : undefined;
  const rows = byTable
    ? [...new Set(foods.map((f) => f.table))].flatMap((t) => valueLabels(foods.filter((f) => f.table === t), byTable[t] ?? {}, (k) => app.nutrientMeta.has(k), (k) => app.nutrientMeta.get(k)!.label))
    : valueLabels(foods, app.data.labels ?? {}, (k) => app.nutrientMeta.has(k), (k) => app.nutrientMeta.get(k)!.label);
  if (!rows.length) return "";
  const n = rows.reduce((a, r) => a + r.groups.reduce((b, g) => b + g.nutrients.length, 0), 0);
  return `<details class="value-labels small sans"><summary>${n} value${n === 1 ? "" : "s"} labelled by the food table</summary><div class="details-body">${
    caveat("estimate", "The food table marks these values as estimated, calculated, borrowed from another food or table, a trace or below a limit. They are used as published; a trace or a value below a limit is shown as not available.")
  }${rows.map((r) => `<p><b>${esc(r.food)}:</b> ${r.groups.map((g) => `${esc(g.nutrients.join(", "))}: ${esc(g.text)}`).join("; ")}.</p>`).join("")}</div></details>`;
}

/**
 * For blended foods in a day (alpha source only): where each value came from, its range across the tables, the
 * definition used under the chosen standard, and its caveats, each in the site's one caveat style.
 */
/** One blended food: its sources, the match, and each nutrient's median, range, per-table values and caveats. */
export function blendFoodHtml(app: App, f: PlannerFood, open = false) {
  const blend = app.blend;
  const b = f.blend;
  if (!blend || !b) return "";
  const std = app.person().standard.id;
  const kind = (k: string): CaveatKind => (k in KINDS ? (k as CaveatKind) : "assumption");
  const used = new Map<string, number>();   // caveat id -> its number in this food's list
  const mark = (ids: string[]) => ids.map((id) => {
    if (!used.has(id)) used.set(id, used.size + 1);
    return `<sup>${used.get(id)}</sup>`;
  }).join("");
  b.caveats.forEach((id) => mark([id]));
  const rows = blendValues(blend, b, std).filter((v) => v.value !== null && app.nutrientMeta.has(v.key)).map((v) => {
    const meta = app.nutrientMeta.get(v.key)!;
    const name = v.definition ? (blend.definitions[v.definition] ?? meta.label).replace(/, calculated:.*$/, "") : meta.label;
    const range = v.range && v.range[0] !== v.range[1] ? `${fmt(v.range[0])}–${fmt(v.range[1])}` : "";
    const from = v.definition === null ? "USDA only (CoFID doesn't give it)" : b.s[v.definition] ?? "";
    const how = v.definition && blend.definitions[v.definition]?.includes("calculated:") ? `${blend.definitions[v.definition].replace(/^.*?calculated: /, "Calculated: ")}. ` : "";
    const detail = `${esc(how)}${esc(from).replace(/\. Flagged: (.*)$/, ". <b>Flagged: $1</b>")}`;
    return `<tr><td>${esc(name)}${mark(v.caveats)}<br /><span class="muted">${detail}</span></td><td class="num">${fmt(v.value!)} ${esc(meta.unit)}</td><td class="num">${range}</td></tr>`;
  }).join("");
  const records = b.records.map((r) => `${esc(r.table)} ${esc(r.code)}, “${esc(r.name)}”${r.borrowedFrom ? ` (cites ${esc(r.borrowedFrom)})` : ""}`).join("; ");
  const notes = [...used].map(([id, n]) => {
    const c = blend.caveats[id];
    return c ? caveat(kind(c.kind), `<sup>${n}</sup> ${esc(c.text)}`) : "";
  }).join("");
  return `<details${open ? " open" : ""}><summary>${esc(f.name)}</summary>
    <p class="small">Sources: ${records}.<br />Match: ${esc(b.match.reason)} (${esc(b.match.by)}, ${esc(b.match.date)})</p>
    <div class="table-scroll"><table class="small"><thead><tr><th>Nutrient (definition), per 100 g; each table's value</th><th class="num">Value (median)</th><th class="num">Range</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${notes}</details>`;
}

export function blendNotes(app: App, items: Item[]) {
  const foods = [...new Map(items.filter((i) => i.food.blend).map((i) => [i.food.id, i.food])).values()];
  if (!app.blend || !foods.length) return "";
  return `<div class="blend-notes sans">${caveat("alpha", `${foods.length === 1 ? "One food in this day uses" : `${foods.length} foods in this day use`} blended values (the median of the independent food tables that give it, under the definition your standard uses), matched and combined by automated steps without manual human verification. Open a food to see each value's range, sources and caveats.`)}${foods.map((f) => blendFoodHtml(app, f)).join("")}</div>`;
}
