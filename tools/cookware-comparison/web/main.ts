// The page: a choice of list (pans, or dishes and containers) and three tabs. "Find one" takes wishes and puts the
// materials in order (rank.ts); "Compare" shows up to three side by side; "What gets into food" shows every material for
// the conditions ticked. All wording about materials comes from data.ts.
import references from "../references.json";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { BANDS, CONDITIONS, CONDITION_IDS, HEALTH, LISTS, MISSED, SUBSTANCES, USES, WORDS, inList, nameOf, passes, passesFor, usesFor, wishesFor, type Cell, type ConditionId, type ListId, type MaterialId, type Remark, type Wish } from "./data.ts";
import { LEVELS, rank, type Level, type Ranked } from "./rank.ts";
import { MAX_COMPARE, TABS, emptyState, read, write, type State, type Tab } from "./state.ts";

const { cite } = referencesFor(references as ReferenceFile);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const refs = (ids: readonly string[]) => (ids.length ? ` <span class="refs">${cite(...ids)}</span>` : "");
const said = (r: Remark) => esc(r.text) + refs(r.refs);
const TAB_NAMES: Record<Tab, string> = { find: "Find one", compare: "Compare", food: "What gets into food" };
const EXAMPLE: Record<ListId, string> = { pan: "?nonstick=2&oven=1&dishwasher=1&acid=2", box: "?microwave=3&freezer=2&hot=2" };

export function start(root: HTMLElement) {
  let state: State = read(location.search);
  root.innerHTML = `
    <div class="lists" role="group" aria-label="What are you looking for?">${LISTS.map((l) => `<button type="button" data-list="${l.id}">${l.name}</button>`).join("")}</div>
    <div class="tabs" role="tablist" aria-label="Three ways to use this tool">${TABS.map((t) => `<button type="button" role="tab" id="tab-${t}" aria-controls="panel-${t}" data-tab="${t}">${TAB_NAMES[t]}</button>`).join("")}</div>
    <div role="tabpanel" id="panel-find" aria-labelledby="tab-find">
      <div class="find"><div class="wishes"></div><div class="results" id="suggestions" tabindex="-1"></div></div>
      <p class="jump"><a class="button" href="#suggestions">See the suggestions</a></p>
    </div>
    <div role="tabpanel" id="panel-compare" aria-labelledby="tab-compare"></div>
    <div role="tabpanel" id="panel-food" aria-labelledby="tab-food"></div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const wishes = $(".wishes"), results = $(".results"), jump = $(".jump"), compare = $("#panel-compare"), food = $("#panel-food");
  new IntersectionObserver(([e]) => jump.classList.toggle("off", e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -120px 0px" }).observe(results);

  const save = () => {
    // Some browsers limit how often the address may change; the page must still be drawn.
    try { history.replaceState(null, "", location.pathname + write(state) + location.hash); } catch { /* keep the old address */ }
  };
  const drawTab = () => {
    for (const t of TABS) {
      const on = state.tab === t, button = $(`#tab-${t}`);
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
      $(`#panel-${t}`).hidden = !on;
    }
    for (const b of root.querySelectorAll<HTMLElement>("[data-list]")) b.setAttribute("aria-pressed", String(b.dataset.list === state.list));
  };
  const drawResults = () => {
    const open = new Set([...results.querySelectorAll<HTMLDetailsElement>("details[open]")].map((d) => d.dataset.key));
    results.innerHTML = resultsHtml(state);
    for (const d of results.querySelectorAll<HTMLDetailsElement>("details")) d.open = open.has(d.dataset.key);
    jump.classList.toggle("none", !wishesFor(state.list).some((w) => state.levels[w.id]));
  };
  const drawAll = () => { wishes.innerHTML = wishesHtml(state); drawResults(); compare.innerHTML = compareHtml(state); food.innerHTML = foodHtml(state); drawTab(); };
  const go = (tab: Tab) => { state.tab = tab; save(); drawTab(); };

  wishes.addEventListener("change", (e) => {
    const t = e.target as HTMLSelectElement;
    if (t.dataset.wish) state.levels[t.dataset.wish] = Number(t.value) as Level;
    save(); drawResults();
  });
  compare.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement, id = t.dataset.material as MaterialId | undefined;
    if (!id) return;
    const now = state.compare[state.list], next = inList(state.list).filter((m) => (m === id ? t.checked : now.includes(m)));
    const note = compare.querySelector(".pick-note")!;
    if (!next.length || next.length > MAX_COMPARE) {
      t.checked = !t.checked;
      note.textContent = next.length ? "That's three already. Untick one first." : "Keep at least one ticked.";
      return;
    }
    state.compare[state.list] = next; save();
    note.textContent = "";
    compare.querySelector(".tables")!.innerHTML = tablesHtml(state);
  });
  food.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement, id = t.dataset.condition as ConditionId | undefined;
    if (!id) return;
    state.touch = CONDITION_IDS.filter((x) => (x === id ? t.checked : state.touch.includes(x)));
    save();
    food.querySelector(".passes")!.innerHTML = passesHtml(state);
  });
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!b) return;
    if (b.dataset.tab) go(b.dataset.tab as Tab);
    else if (b.dataset.list) { state.list = b.dataset.list as ListId; save(); drawAll(); }
    else if (b.dataset.act === "clear" || b.dataset.act === "example") {
      state.levels = b.dataset.act === "clear" ? emptyState().levels : read(EXAMPLE[state.list]).levels;
      save(); drawAll();
      wishes.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
    } else if (b.dataset.act === "compare") {
      state.compare[state.list] = inList(state.list).filter((m) => b.dataset.materials!.split(",").includes(m));
      compare.innerHTML = compareHtml(state);
      go("compare");
      $("#tab-compare").focus({ preventScroll: true });
      root.scrollIntoView({ block: "start" });
    }
  });
  root.querySelector(".tabs")!.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[(e as KeyboardEvent).key];
    if (!step) return;
    go(TABS[(TABS.indexOf(state.tab) + step + TABS.length) % TABS.length]);
    $(`#tab-${state.tab}`).focus();
  });
  drawAll();
}

// ---- Shared pieces --------------------------------------------------------------------------------------------------

const badge = (c?: Cell) => `<span class="badge ${!c ? "none" : c.rating > 0 ? "good" : c.rating < 0 ? "poor" : "mixed"}">${!c ? "No data" : c.band ? BANDS[c.band].label : WORDS[c.rating]}</span>`;
const missed = (m: MaterialId) => `<p class="missed"><b>Easily missed:</b> ${said(MISSED[m])}</p>`;
const noFatty = (list: ListId) => (passesFor(list).some((w) => w.condition === "fatty") ? "" : `<p class="small sans">Fatty food can't be chosen here, because we found data on too few materials. What there is, is under “What gets into food”.</p>`);

// ---- Find one -------------------------------------------------------------------------------------------------------

function wishesHtml(s: State): string {
  const row = (w: Wish) => `<div class="wish"><label for="w-${w.id}">${esc(w.label)}${w.hint ? `<small>${esc(w.hint)}</small>` : ""}</label>
    <select id="w-${w.id}" data-wish="${w.id}">${LEVELS.map((l) => `<option value="${l.id}"${(s.levels[w.id] ?? 0) === l.id ? " selected" : ""}>${l.label}</option>`).join("")}</select></div>`;
  const group = (title: string, list: Wish[]) => `<fieldset><legend>${title}</legend>${list.map(row).join("")}</fieldset>`;
  return `<h2 tabindex="-1">What matters to you?</h2>
    <p class="buttons"><button type="button" class="small" data-act="example">Try an example</button> <button type="button" class="small" data-act="clear">Clear all</button></p>
    ${group("Everyday use", usesFor(s.list))}${group("Little gets into food, with…", passesFor(s.list))}${noFatty(s.list)}`;
}

function cardHtml(r: Ranked, place = "", heading: "h3" | "h4" = "h3"): string {
  const known = r.reasons.filter((x) => x.cell).length, all = r.reasons.length, health = HEALTH[r.material];
  return `<li class="material"><${heading}>${place ? `<span class="place">${place}</span> ` : ""}${esc(nameOf(r.material))}</${heading}>
    ${known < all ? `<p class="hint">Based on ${known} of your ${all} choices. We have no data on the rest.</p>` : ""}
    <ul class="reasons">${r.reasons.map((x) => `<li>${badge(x.cell)} <span>${esc(x.wish.label)}</span></li>`).join("")}</ul>
    ${missed(r.material)}
    <details data-key="${r.material}"><summary>Why</summary><div class="details-body"><dl>${r.reasons.map((x) => `<dt>${esc(x.wish.label)}</dt><dd>${x.cell ? said(x.cell) : "No data found"}</dd>`).join("")}${health ? `<dt>Health note (not part of the order)</dt><dd>${said(health)}</dd>` : ""}</dl></div></details></li>`;
}

/** Materials that tie go in one box under one place, so that none of them looks ahead of the others. */
function placesHtml(ranked: Ranked[]): string {
  return [...new Set(ranked.map((r) => r.place))].map((place) => {
    const tied = ranked.filter((r) => r.place === place);
    if (tied.length === 1) return cardHtml(tied[0], `${place}.`);
    return `<li class="tie"><h3><span class="place">Joint ${place}.</span> ${tied.length} materials with the same score</h3><p class="hint">In alphabetical order</p><ul class="materials">${tied.map((r) => cardHtml(r, "", "h4")).join("")}</ul></li>`;
  }).join("");
}

function resultsHtml(s: State): string {
  const { ranked, unplaced, ruledOut } = rank(s.list, s.levels);
  if (!ranked.length && !unplaced.length && !ruledOut.length) return `<div class="answer"><h2>Suggestions</h2><p>Set one or more things that matter to you, and the materials will appear here with the best match first.</p>
    <details data-key="missed"><summary>Easily missed, for each material</summary><div class="details-body"><dl>${inList(s.list).map((m) => `<dt>${esc(nameOf(m))}</dt><dd>${said(MISSED[m])}</dd>`).join("")}</dl></div></details></div>`;
  const top = ranked.slice(0, MAX_COMPARE).map((r) => r.material);
  const part = (title: string, note: string, items: Ranked[]) => (items.length ? `<section><h2>${title}</h2><p class="small sans">${note}</p><ul class="materials">${items.map((r) => cardHtml(r)).join("")}</ul></section>` : "");
  return `<div class="answer" aria-live="polite"><h2>Best match first</h2>
    ${ranked.length ? `<ol class="materials">${placesHtml(ranked)}</ol>` : "<p>Nothing fits, or there isn't enough data. Try changing a “Must have”.</p>"}
    ${top.length > 1 ? `<p><button type="button" data-act="compare" data-materials="${top.join(",")}">Compare ${top.map((m) => nameOf(m).replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()).replace(/ \(.*/, "")).join(", ").replace(/, ([^,]*)$/, " and $1")}</button></p>` : ""}</div>
    ${part("Not enough data to place", "We have data on less than half of what you chose, or none on something that matters a lot. That doesn't mean it is unsafe or unsuitable.", unplaced)}
    ${part("Ruled out", "Doesn't suit, or is advised against for, one of your “Must haves”.", ruledOut)}`;
}

// ---- Compare --------------------------------------------------------------------------------------------------------

function compareHtml(s: State): string {
  return `<fieldset class="pick"><legend>Pick up to three</legend><div>${inList(s.list).map((m) => `<label class="tick"><input type="checkbox" data-material="${m}"${s.compare[s.list].includes(m) ? " checked" : ""}> ${esc(nameOf(m))}</label>`).join("")}</div></fieldset>
    <p class="pick-note small sans" role="status"></p>
    <div class="tables">${tablesHtml(s)}</div>`;
}

function tablesHtml(s: State): string {
  const picked = s.compare[s.list];
  const row = (title: string, hint: string | undefined, value: (m: MaterialId) => string) => `<section class="measure"><div class="about"><h3>${esc(title)}</h3>${hint ? `<p class="small sans">${esc(hint)}</p>` : ""}</div>
    <dl class="values">${picked.map((m) => `<div><dt>${esc(nameOf(m))}</dt><dd>${value(m)}</dd></div>`).join("")}</dl></section>`;
  const cell = (c?: Cell) => (c ? `${badge(c)} ${said(c)}` : `<span class="na">No data found</span>`);
  return `<h2>Easily missed</h2>${row("Watch out for", undefined, (m) => said(MISSED[m]))}
    <h2>Everyday use</h2>${USES.filter((u) => u.lists.includes(s.list)).map((u) => row(u.label, u.hint, (m) => cell(u.cells[m]))).join("")}
    <h2>What gets into food</h2>${CONDITIONS.map((x) => row(x.label, undefined, (m) => cell(passes(m, x.id, [])))).join("")}
    ${row("Health note", undefined, (m) => (HEALTH[m] ? said(HEALTH[m]!) : `<span class="na">Nothing found</span>`))}`;
}

// ---- What gets into food --------------------------------------------------------------------------------------------

function foodHtml(s: State): string {
  return `<fieldset class="pick"><legend>How will the food touch it?</legend><p class="small sans">Tick all that apply. Some advice only applies when two of them meet, such as oily food kept in plastic for a long time.</p>
    <div>${CONDITIONS.map((x) => `<label class="tick"><input type="checkbox" data-condition="${x.id}"${s.touch.includes(x.id) ? " checked" : ""}> ${esc(x.label)}</label>`).join("")}</div></fieldset>
    <div class="passes" aria-live="polite">${passesHtml(s)}</div>
    <h2>What it could mean for health</h2><dl class="substances">${SUBSTANCES.map((x) => `<dt>${esc(x.name)}</dt><dd>${said(x)}</dd>`).join("")}</dl>`;
}

function passesHtml(s: State): string {
  if (!s.touch.length) return "<p>Tick at least one.</p>";
  return `<ul class="materials">${inList(s.list).map((m) => `<li class="material"><h3>${esc(nameOf(m))}</h3><dl>${s.touch.map((t) => {
    const c = passes(m, t, s.touch);
    return `<dt>${esc(CONDITIONS.find((x) => x.id === t)!.label)} ${badge(c)}</dt><dd>${c ? said(c) : ""}</dd>`;
  }).join("")}</dl></li>`).join("")}</ul>`;
}
