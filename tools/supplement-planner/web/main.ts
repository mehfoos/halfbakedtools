// The page: what someone takes on the left, the day and the reasons on the right. All wording about supplements comes
// from data.ts and medicines.ts; the sorting is in plan.ts.
import references from "../references.json";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { basis } from "./basis.ts";
import { byId, CONDITIONS, EVIDENCE_LABEL, EVIDENCE_MEANING, nameOf, pairOf, PAIRS, PRESETS, RANK_LABEL, shortName, SUPPLEMENTS,
  type Condition, type Fact, type Pair, type SuppId } from "./data.ts";
import { MEDICINES, type Medicine } from "./medicines.ts";
import { makePlan, mustSplit, sittingTitle, type Plan, type Product } from "./plan.ts";
import { emptyState, MAX_COMBINED, products, read, write, type State } from "./state.ts";

const { cite } = referencesFor(references as ReferenceFile);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const refs = (ids: string[]) => (ids.length ? ` ${cite(...ids)}` : "");
const fact = (f: Fact) => `${esc(f.text)}${refs(f.refs)}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
const pairName = (p: Pair) => cap(`${shortName(p.a)} and ${shortName(p.b)}`);

/** Medicines ticked. Kept out of the address, so a shared link never shows them. */
const medicines = new Set<string>();

export function start(root: HTMLElement) {
  let state: State = read(location.search);
  root.innerHTML = `<div class="inputs"></div><div class="results" id="plan" tabindex="-1"></div>
    <p class="jump" hidden><a class="button" href="#plan"></a></p>`;
  const inputs = root.querySelector<HTMLElement>(".inputs")!, results = root.querySelector<HTMLElement>(".results")!;

  const jump = root.querySelector<HTMLElement>(".jump")!;
  new IntersectionObserver(([e]) => jump.classList.toggle("off", e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -120px 0px" }).observe(results);

  const renderInputs = () => { inputs.innerHTML = inputsHtml(state); };
  const renderResults = () => {
    // Keep whatever the person had opened, open.
    const open = new Set([...results.querySelectorAll<HTMLDetailsElement>("details[open][data-key]")].map((d) => d.dataset.key));
    results.innerHTML = resultsHtml(state);
    // On a phone the plan is below the ticks, so a bar at the bottom says how many sittings there are until it is in view.
    const count = results.querySelector(".count")?.textContent;
    jump.hidden = !count;
    jump.querySelector("a")!.textContent = `${count}: see the plan`;
    for (const d of results.querySelectorAll<HTMLDetailsElement>("details[data-key]")) if (open.has(d.dataset.key)) d.open = true;
  };
  const save = () => {
    // Some browsers limit how often the address may change; the plan must still be drawn.
    try { history.replaceState(null, "", location.pathname + write(state) + location.hash); } catch { /* keep the old address */ }
  };

  inputs.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement, { role, i, id } = t.dataset;
    const on = (t as HTMLInputElement).checked, o = state.options;
    let redraw = false;
    if (role === "take") { state.take = SUPPLEMENTS.map((s) => s.id).filter((s) => (s === id ? on : state.take.includes(s))); redraw = true; }
    else if (role === "part") {
      const c = state.combined[Number(i)];
      c.parts = SUPPLEMENTS.map((s) => s.id).filter((s) => (s === id ? on : c.parts.includes(s)));
      redraw = true;
    } else if (role === "add" && t.value) {
      state.combined.push({ preset: t.value, parts: [...PRESETS.find((p) => p.id === t.value)!.parts] });
      redraw = true;
    } else if (role === "medicine") on ? medicines.add(id!) : medicines.delete(id!);
    else if (role === "mode") o.mode = t.value as typeof o.mode;
    else if (role === "ironWithFood") o.ironWithFood = on;
    else if (role === "calcium") o.calcium = t.value as typeof o.calcium;
    else if (role === "selenium") o.selenium = t.value as typeof o.selenium;
    save();
    if (redraw) {
      const opened = [...inputs.querySelectorAll<HTMLDetailsElement>("details[data-key]")].filter((d) => d.open).map((d) => d.dataset.key!);
      if (role === "add") opened.push(`tablet-${state.combined.length - 1}`);
      const focus = role === "add" ? `[data-key="tablet-${state.combined.length - 1}"] summary` : `[data-role="${role}"][data-id="${id}"]${i ? `[data-i="${i}"]` : ""}`;
      renderInputs();
      for (const d of inputs.querySelectorAll<HTMLDetailsElement>("details[data-key]")) d.open = opened.includes(d.dataset.key!);
      inputs.querySelector<HTMLElement>(focus)?.focus();
    }
    renderResults();
  });

  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "all") state.take = SUPPLEMENTS.map((s) => s.id);
    else if (act === "clear") { state = emptyState(); medicines.clear(); }
    else if (act === "remove") state.combined.splice(Number(b.dataset.i), 1);
    else if (act === "example") state = read(b.dataset.query!);
    save(); renderInputs(); renderResults();
    (act === "remove" ? inputs.querySelector<HTMLElement>('[data-role="add"]') : inputs.querySelector<HTMLElement>("h2"))?.focus({ preventScroll: true });
  });

  renderInputs(); renderResults();
}

// ---- Inputs ---------------------------------------------------------------------------------------------------------

function ticks(role: string, chosen: SuppId[], i?: number): string {
  return `<div class="ticks">${SUPPLEMENTS.map((s) => `<label class="tick"><input type="checkbox" data-role="${role}" data-id="${s.id}"${i === undefined ? "" : ` data-i="${i}"`}${chosen.includes(s.id) ? " checked" : ""}> ${esc(s.id === "omega-3" ? "Omega-3" : s.id === "folate" ? "Folic acid" : s.name)}</label>`).join("")}</div>`;
}

const select = (role: string, label: string, value: string, options: [string, string][]) =>
  `<label class="field"><span>${label}</span><select data-role="${role}">${options.map(([v, t]) => `<option value="${v}"${v === value ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;

function inputsHtml(s: State): string {
  const has = (id: SuppId) => s.take.includes(id) || s.combined.some((c) => c.parts.includes(id));
  const o = s.options;
  const tablets = s.combined.map((c, i) => `
    <details class="tablet" data-key="tablet-${i}"><summary>${esc(PRESETS.find((p) => p.id === c.preset)!.name)}
      <span class="summary-note">${c.parts.length ? `${c.parts.length} ticked. Match it to your label` : "Tick what it holds"}</span></summary>
      <div class="details-body"><p class="small sans">Tick what your label lists. We've made a guess to start from.</p>
      ${ticks("part", c.parts, i)}<button type="button" class="small" data-act="remove" data-i="${i}">Remove this tablet</button></div></details>`).join("");
  const about = [
    has("iron") ? `<label class="tick wide"><input type="checkbox" data-role="ironWithFood"${o.ironWithFood ? " checked" : ""}> Iron upsets my stomach</label>` : "",
    has("calcium") ? select("calcium", "Which calcium is it?", o.calcium, [["unsure", "Not sure"], ["carbonate", "Calcium carbonate"], ["citrate", "Calcium citrate"]]) : "",
    has("selenium") && has("vitamin-c") ? select("selenium", "Which selenium is it?", o.selenium, [["unsure", "Not sure"], ["selenite", "Sodium selenite"], ["other", "Any other form"]]) : "",
  ].join("");
  return `
    <h2 tabindex="-1">What do you take?</h2>
    <fieldset><legend class="sr">Supplements taken on their own</legend>${ticks("take", s.take)}</fieldset>
    <p class="buttons"><button type="button" class="small" data-act="all">Tick all</button> <button type="button" class="small" data-act="clear">Clear</button></p>
    <h3>Tablets that hold several</h3>
    ${tablets}
    ${s.combined.length < MAX_COMBINED ? `<label class="field"><span class="sr">Add a combined tablet</span><select data-role="add"><option value="">Add a multivitamin or other combined tablet</option>${PRESETS.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></label>` : ""}
    ${about ? `<h3>About yours</h3>${about}` : ""}
    <fieldset class="mode"><legend>How strict should the plan be?</legend>
      ${([["few", "Fewest sittings", "Separates only pairs the NIH or NHS flags"], ["best", "Best absorption", "Also separates where only studies suggest it"]] as const).map(([v, t, h]) =>
        `<label><input type="radio" name="mode" data-role="mode" value="${v}"${o.mode === v ? " checked" : ""}><span><b>${t}</b> ${h}</span></label>`).join("")}
    </fieldset>
    <details class="medicines" data-key="medicines"><summary>Do you take any medicines?</summary><div class="details-body">
      <p class="small sans">These are the ones our sources name. If yours isn't here, it may still matter, so ask a pharmacist. Your ticks stay on this page and aren't put in its address.</p>
      <div class="ticks one">${MEDICINES.map((m) => `<label class="tick"><input type="checkbox" data-role="medicine" data-id="${m.id}"${medicines.has(m.id) ? " checked" : ""}> <span>${esc(m.name)}${m.examples ? ` <small>${esc(m.examples)}</small>` : ""}</span></label>`).join("")}</div>
    </div></details>`;
}

// ---- Results --------------------------------------------------------------------------------------------------------

const EXAMPLES: [string, string][] = [
  ["Iron, calcium and vitamin D", "?take=vitamin-d,calcium,iron"],
  ["Zinc, magnesium, vitamin C and omega-3", "?take=vitamin-c,magnesium,zinc,omega-3"],
  ["A multivitamin, plus iron", `?take=iron&tablet=multi:${PRESETS[0].parts.join(",")}`],
];

function pairDetails(p: Pair): string {
  return `<details data-key="pair-${p.a}-${p.b}"><summary><span class="pair">${esc(pairName(p))}</span> <span class="say">${esc(p.head)}</span> <span class="ev ev-${p.evidence}" title="${EVIDENCE_MEANING[p.evidence]}">${EVIDENCE_LABEL[p.evidence]}</span></summary>
    <div class="details-body"><ul>${p.facts.map((f) => `<li>${fact(f)}</li>`).join("")}</ul></div></details>`;
}

function medicineHtml(m: Medicine, taking: SuppId[]): string {
  const hits = m.notes.filter((n) => n.with.some((w) => taking.includes(w))), others = m.notes.filter((n) => n.other);
  const none = hits.length ? "" : ": our sources don't name anything you've ticked. That doesn't mean it is safe to combine, so ask a pharmacist.";
  if (none && !others.length) return `<li><b>${esc(m.name)}</b>${none}</li>`;
  return `<li><b>${esc(m.name)}</b>${none}<ul>${[...hits, ...others].map((n) =>
    `<li><b>With ${n.other ?? list(n.with.filter((w) => taking.includes(w)).map(shortName))}:</b> ${n.gap ? `<strong class="gap">${esc(n.gap)}</strong> ` : ""}${fact(n)}</li>`).join("")}</ul></li>`;
}

/** Kept together under this setting, but separated under "Best absorption". */
const couldSplit = (p: Pair, o: State["options"]) => !mustSplit(p, o) && mustSplit(p, { ...o, mode: "best" });

function sittingsHtml(plan: Plan, s: State, taken: Product[]): string {
  const n = plan.sittings.length, morning = list(MEDICINES.filter((m) => medicines.has(m.id) && m.morning).map((m) => m.morning!));
  const cards = plan.sittings.map((sit) => {
    const { title, hint } = sittingTitle(sit, plan.sittings, morning);
    const iron = sit.products.some((p) => p.parts.includes("iron"));
    const nutrients = new Set(sit.products.flatMap((p) => p.parts));
    const water = iron && sit.food === "empty" ? "Take it with water or orange juice. " : "";
    return `<li class="sitting"><h3>${title}</h3>${hint ? `<p class="hint">${hint}</p>` : ""}
      <ul class="chips">${sit.products.map((p) => `<li>${esc(p.name)}${p.parts.length > 1 ? ` <small>${p.parts.length} in one</small>` : ""}</li>`).join("")}</ul>
      ${iron ? `<p class="small sans">${water}Not with tea, coffee, dairy or eggs.${refs(["nhs-ferrous-sulfate"])}</p>` : ""}
      ${nutrients.has("calcium") && s.options.calcium !== "citrate" && sit.food === "meal" ? `<p class="small sans">Calcium carbonate needs food.${refs(["ods-calcium"])}</p>` : ""}
      ${sit.products.some((p) => p.parts.includes("calcium") && p.parts.length < 3) ? `<p class="small sans">More than 500 mg of calcium a day? Split it between two times.${refs(["ods-calcium"])}</p>` : ""}</li>`;
  }).join("");
  const gap = plan.apart.length
    ? `<p class="small sans">How far apart? Our sources say “different times” but give no number of hours between supplements. Using different meals is our way of doing that.</p>` : "";
  const basisText = basis(taken, s.options);
  return `<h2 class="count" role="status">${["", "One", "Two", "Three", "Four", "Five", "Six"][n] ?? n} sitting${n === 1 ? "" : "s"}${basisText ? ", as far as we checked" : ""}</h2>${basisText ? `<p class="basis">${basisText}</p>` : ""}
    <ol class="sittings">${cards}</ol>${gap}`;
}

/** The conditions that matter for what is ticked. The reasons are with each supplement's warnings. */
function checkFirst(taking: SuppId[]): string {
  const rows = (Object.keys(CONDITIONS) as Condition[]).flatMap((c) => {
    const hits = taking.flatMap((id) => byId.get(id)!.warnings.filter((w) => w.who?.includes(c)).map((w) => ({ id, w })));
    if (!hits.length) return [];
    const names = (never: boolean) => hits.filter((h) => !!h.w.never === never).map((h) => h.w.as ?? shortName(h.id));
    const never = names(true), ask = names(false);
    const also = hits.flatMap((h) => h.w.also ?? []).map((t) => ` ${esc(t)}`).join("");
    return [`<li><b>${esc(CONDITIONS[c])}:</b> ${never.length ? `advised against ${list(never)}. ` : ""}${ask.length ? `Ask about ${list(ask)}.`.replace(/^A/, never.length ? "A" : "a") : ""}${also}</li>`];
  });
  const rest = "This isn't every condition that matters. If you have any other, or you're not sure, ask a pharmacist.";
  return rows.length ? `<section class="first"><h2>Check first if any of these is you</h2><ul class="plain">${rows.join("")}</ul><p class="small sans">${rest} The reasons and sources are under “Food, amounts and warnings”.</p></section>`
    : `<section class="first"><h2>Do you have a health condition?</h2><p>Our sources name none for what you've ticked. ${rest}</p></section>`;
}

function resultsHtml(s: State): string {
  const taken: Product[] = products(s, nameOf).filter((p) => p.parts.length);
  const taking = SUPPLEMENTS.map((x) => x.id).filter((id) => taken.some((p) => p.parts.includes(id)));
  if (!taken.length) {
    return `<div class="answer"><h2>Tick what you take to see your day</h2><p>Or start from an example:</p>
      <ul class="examples">${EXAMPLES.map(([t, q]) => `<li><button type="button" data-act="example" data-query="${q}">${t}</button></li>`).join("")}</ul></div>`;
  }
  const o = s.options, plan = makePlan(taken, o);
  const out: string[] = [];

  // Every pair of different supplements, whether they are in separate products or one.
  const all = taking.flatMap((a, i) => taking.slice(i + 1).map((b) => ({ a, b, pair: pairOf(a, b) })));
  const found = PAIRS.filter((p) => all.some((x) => x.pair === p));
  out.push(`<div class="answer">${sittingsHtml(plan, s, taken)}</div>`);

  const ticked = MEDICINES.filter((m) => medicines.has(m.id));
  if (ticked.length) out.push(`<section class="notice bad med"><h3>Check with a pharmacist or doctor first</h3>
    <p>The plan above doesn't allow for your medicines. Our sources say:</p><ul>${ticked.map((m) => medicineHtml(m, taking)).join("")}</ul></section>`);

  out.push(checkFirst(taking));

  for (const { product, pairs } of plan.inside) out.push(`<p class="notice info"><b>${esc(product.name)}:</b> it holds ${list(pairs.map((p) => `${shortName(p.a)} with ${shortName(p.b)}`))}, which we'd keep apart if they were separate. You can't split a tablet, so you may absorb less of some of them.${pairs.some((p) => p.b === "iron" || p.a === "iron") ? refs(["prenatal-tablets"]) : ""}</p>`);
  for (const r of plan.repeated) out.push(`<p class="notice info"><b>${cap(shortName(r.id))} is in ${r.products.length} of your products.</b> Add the amounts on the labels together. ${fact(byId.get(r.id)!.amount)}</p>`);

  const split = found.filter((p) => mustSplit(p, o)), rest = found.filter((p) => !mustSplit(p, o));
  const maybe = rest.filter((p) => couldSplit(p, o)), unclear = rest.filter((p) => p.verdict === "unclear");
  const fine = rest.filter((p) => !maybe.includes(p) && p.verdict !== "unclear"), none = all.filter((x) => !x.pair);
  if (split.length) out.push(`<section><h2>Keep apart</h2>${split.map(pairDetails).join("")}</section>`);
  if (maybe.length) out.push(`<section><h2>Apart if you want to be careful</h2><p class="small sans">Only studies suggest this. “Best absorption” separates them, unless they're in the same tablet.</p>${maybe.map(pairDetails).join("")}</section>`);
  if (none.length) out.push(`<section><h2>No study found</h2><details data-key="none"><summary><span class="pair">${none.length} pair${none.length > 1 ? "s" : ""}</span> <span class="say">We don't know whether ${none.length > 1 ? "these clash" : "this clashes"}</span></summary><div class="details-body">
    <p>We searched PubMed and found no study in people that tested one with the other. The NIH and NHS pages we read name no clash either. That isn't proof that there is none.</p><p class="small sans">${none.map((x) => cap(`${shortName(x.a)} and ${shortName(x.b)}`)).join("; ")}.</p></div></details></section>`);
  if (unclear.length) out.push(`<section><h2>Not settled</h2><p class="small sans">The evidence is thin or mixed, so the plan doesn't separate these.</p>${unclear.map(pairDetails).join("")}</section>`);
  if (fine.length) out.push(`<section><h2>No reason found to separate</h2>${fine.map(pairDetails).join("")}</section>`);

  const adds = PAIRS.flatMap((p) => ([[p.a, p.b], [p.b, p.a]] as const).flatMap(([have, other]) => {
    const add = p.add?.[have];
    return add && taking.includes(have) && !taking.includes(other) ? [{ have, other, add }] : [];
  }));
  if (adds.length) out.push(`<section><h2>Worth adding?</h2><ul class="plain">${adds.map(({ have, other, add }) =>
    `<li><b>${cap(shortName(other))}, with ${shortName(have)}: ${esc(add.head[0].toLowerCase() + add.head.slice(1))}.</b> ${fact(add)}</li>`).join("")}</ul></section>`);

  out.push(`<section><h2>Which form is better?</h2>${taking.map((id) => {
    const x = byId.get(id)!;
    return `<details data-key="form-${id}"><summary><span class="pair">${esc(x.name)}</span> <span class="say">${esc(x.formLine)}</span></summary><div class="details-body"><ul>${x.forms.map((f) =>
      `<li><b>${esc(f.name)}</b> <span class="rank rank-${f.rank}">${RANK_LABEL[f.rank]}</span><br>${fact(f)}</li>`).join("")}</ul></div></details>`;
  }).join("")}</section>`);

  out.push(`<section><h2>Food, amounts and warnings</h2>${taking.map((id) => {
    const x = byId.get(id)!, w = x.warnings.length;
    return `<details data-key="care-${id}"><summary><span class="pair">${esc(x.name)}</span> <span class="say">${x.food === "meal" ? "With food" : x.food === "empty" ? "Without food" : "With or without food"}${w ? `, ${w} warning${w > 1 ? "s" : ""}` : ""}</span></summary>
      <div class="details-body"><ul><li><b>Food:</b> ${fact(x.foodWhy)}</li>${x.avoid ? `<li><b>Keep away from it:</b> ${fact(x.avoid)}</li>` : ""}<li><b>Amount:</b> ${fact(x.amount)}</li>${x.tip ? `<li><b>${x.tip.label}:</b> ${fact(x.tip)}</li>` : ""}${x.warnings.map((f) => `<li><b>Warning:</b> ${fact(f)}</li>`).join("")}</ul></div></details>`;
  }).join("")}</section>`);
  return out.join("");
}
