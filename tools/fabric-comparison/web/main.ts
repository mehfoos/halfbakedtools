// The page: two tabs. "Find a fabric" takes wishes and puts the fibres in order (rank.ts); "Compare" shows up to three
// side by side. All wording about fibres comes from data.ts.
import references from "../references.json";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { BLENDS, FIBRES, GROUPS, OVERALL, UNCLEAR, WATERPROOF, WISH_GROUPS, WORDS, measure, nameOf, type Cell, type FibreId, type Measure, type Remark } from "./data.ts";
import { LEVELS, rank, type Level, type Ranked, type Reason } from "./rank.ts";
import { emptyState, MAX_COMPARE, read, write, type State, type Tab } from "./state.ts";

const { cite } = referencesFor(references as ReferenceFile);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const refs = (ids: readonly string[]) => (ids.length ? ` <span class="refs">${cite(...ids)}</span>` : "");
const EXAMPLE = "?skin=1&odour=2&moisture=2&washing=3&breathable=2";

export function start(root: HTMLElement) {
  let state: State = read(location.search);
  root.innerHTML = `
    <div class="tabs" role="tablist" aria-label="Two ways to use this tool">
      <button type="button" role="tab" id="tab-find" aria-controls="panel-find" data-tab="find">Find a fabric</button>
      <button type="button" role="tab" id="tab-compare" aria-controls="panel-compare" data-tab="compare">Compare</button>
    </div>
    <div role="tabpanel" id="panel-find" aria-labelledby="tab-find">
      <div class="find"><div class="wishes"></div><div class="results" id="suggestions" tabindex="-1"></div></div>
      <p class="jump"><a class="button" href="#suggestions"></a></p>
    </div>
    <div role="tabpanel" id="panel-compare" aria-labelledby="tab-compare"></div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const wishes = $(".wishes"), results = $(".results"), jump = $(".jump"), compare = $("#panel-compare");
  new IntersectionObserver(([e]) => jump.classList.toggle("off", e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -120px 0px" }).observe(results);

  const save = () => {
    // Some browsers limit how often the address may change; the page must still be drawn.
    try { history.replaceState(null, "", location.pathname + write(state) + location.hash); } catch { /* keep the old address */ }
  };
  const drawTab = () => {
    for (const t of ["find", "compare"] as Tab[]) {
      const on = state.tab === t, button = $(`#tab-${t}`);
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
      $(`#panel-${t}`).hidden = !on;
    }
  };
  const drawResults = () => {
    const open = new Set([...results.querySelectorAll<HTMLDetailsElement>("details[open]")].map((d) => d.dataset.key));
    results.innerHTML = resultsHtml(state);
    for (const d of results.querySelectorAll<HTMLDetailsElement>("details")) d.open = open.has(d.dataset.key);
    const any = Object.values(state.levels).some(Boolean);
    jump.classList.toggle("none", !any);
    jump.querySelector("a")!.textContent = "See the suggestions";
  };
  const drawAll = () => { wishes.innerHTML = wishesHtml(state); drawResults(); compare.innerHTML = compareHtml(state); drawTab(); };
  const go = (tab: Tab) => { state.tab = tab; save(); drawTab(); };

  wishes.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.dataset.wish) state.levels[t.dataset.wish] = Number(t.value) as Level;
    save(); drawResults();
  });
  compare.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement, id = t.dataset.fibre as FibreId | undefined;
    if (!id) return;
    const next = FIBRES.map((f) => f.id).filter((f) => (f === id ? t.checked : state.compare.includes(f)));
    if (!next.length || next.length > MAX_COMPARE) {
      t.checked = !t.checked;
      compare.querySelector(".pick-note")!.textContent = next.length ? "That's three already. Untick one first." : "Keep at least one ticked.";
      return;
    }
    state.compare = next; save();
    compare.querySelector(".pick-note")!.textContent = "";
    compare.querySelector(".tables")!.innerHTML = tablesHtml(state.compare);
  });
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!b) return;
    if (b.dataset.tab) go(b.dataset.tab as Tab);
    else if (b.dataset.act === "clear" || b.dataset.act === "example") {
      const old = state;
      state = { ...(b.dataset.act === "clear" ? emptyState() : read(EXAMPLE)), compare: old.compare };
      save(); drawAll();
      wishes.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
    } else if (b.dataset.act === "compare") {
      state.compare = FIBRES.map((f) => f.id).filter((f) => b.dataset.fibres!.split(",").includes(f));
      compare.innerHTML = compareHtml(state);
      go("compare");
      $("#tab-compare").focus({ preventScroll: true });
      root.scrollIntoView({ block: "start" });
    }
  });
  root.querySelector(".tabs")!.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes((e as KeyboardEvent).key)) return;
    go(state.tab === "find" ? "compare" : "find");
    $(`#tab-${state.tab}`).focus();
  });
  drawAll();
}

// ---- Find a fabric --------------------------------------------------------------------------------------------------

function wishesHtml(s: State): string {
  const row = (id: string, label: string, hint?: string) => `<div class="wish"><label for="w-${id}">${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ""}</label>
    <select id="w-${id}" data-wish="${id}">${LEVELS.map((l) => `<option value="${l.id}"${(s.levels[id] ?? 0) === l.id ? " selected" : ""}>${l.label}</option>`).join("")}</select></div>`;
  return `<h2 tabindex="-1">What matters to you?</h2>
    <p class="buttons"><button type="button" class="small" data-act="example">Try an example</button> <button type="button" class="small" data-act="clear">Clear all</button></p>
    ${WISH_GROUPS.map((g) => `<fieldset><legend>${esc(g.title)}</legend>${g.wishes.map((w) => row(w.id, w.label, w.hint)).join("")}</fieldset>`).join("")}`;
}

const kind = (r: Reason["rating"]) => (r === null ? "none" : r > 0 ? "good" : r < 0 ? "poor" : "mixed");
// Being a plastic or from an animal is a fact, not a matter of degree.
const badge = (r: Reason["rating"], yesNo = false) => `<span class="badge ${kind(r)}">${r === null ? "No data" : yesNo ? (r > 0 ? "Yes" : "No") : WORDS[r]}</span>`;

function cardHtml(r: Ranked, place = "", heading: "h3" | "h4" = "h3"): string {
  const known = r.reasons.filter((x) => x.rating !== null).length, all = r.reasons.length;
  const concern = measure("concerns").cells[r.fibre];
  return `<li class="fibre"><${heading}>${place ? `<span class="place">${place}</span> ` : ""}${esc(nameOf(r.fibre))}</${heading}>
    ${known < all ? `<p class="hint">Based on ${known} of your ${all} choices. We have no data on the rest.</p>` : ""}
    <ul class="reasons">${r.reasons.map((x) => `<li>${badge(x.rating, x.wish.id === "plastic" || x.wish.id === "animal")} <span>${esc(x.wish.label)}</span></li>`).join("")}</ul>
    <details data-key="${r.fibre}"><summary>Why</summary><div class="details-body"><dl>${r.reasons.map((x) => {
      const cell = x.wish.cell(r.fibre);
      return `<dt>${esc(x.wish.label)}</dt><dd>${cell ? cellText(cell) : "No data found"}</dd>`;
    }).join("")}${concern ? `<dt>Known concerns (not part of the ranking)</dt><dd>${cellText(concern)}</dd>` : ""}<dt>Less clear cut (not part of the ranking)</dt><dd>${unclear(r.fibre)}</dd></dl></div></details></li>`;
}
const remarks = (list: Remark[]) => `<ul class="remarks">${list.map((r) => `<li>${esc(r.text)}${refs(r.refs)}</li>`).join("")}</ul>`;
const unclear = (f: FibreId) => UNCLEAR[f].map((r) => esc(r.text) + refs(r.refs)).join(" ");
const cellText = (c: Cell) => esc(c.text) + refs(c.refs);

const overall = () => `<details class="rain" data-key="overall"><summary>Which fibre is best for the environment overall?</summary><div class="details-body">${remarks(OVERALL)}</div></details>`;

/** Fibres that tie go in one box under one place, so that none of them looks ahead of the others. */
function placesHtml(ranked: Ranked[]): string {
  return [...new Set(ranked.map((r) => r.place))].map((place) => {
    const tied = ranked.filter((r) => r.place === place);
    if (tied.length === 1) return cardHtml(tied[0], `${place}.`);
    return `<li class="tie"><h3><span class="place">Joint ${place}.</span> ${tied.length} fibres with the same score</h3><p class="hint">In alphabetical order</p><ul class="fibres">${tied.map((r) => cardHtml(r, "", "h4")).join("")}</ul></li>`;
  }).join("");
}

function resultsHtml(s: State): string {
  const { ranked, unplaced, ruledOut } = rank(s.levels);
  const chosen = ranked.length + unplaced.length + ruledOut.length > 0;
  const rain = `<details class="rain" data-key="rain"><summary>Waterproof fabrics and Gore-Tex</summary><div class="details-body">${remarks(WATERPROOF)}</div></details>`;
  if (!chosen) return `<div class="answer"><h2>Suggestions</h2><p>Set one or more things that matter to you, and the fibres will appear here with the best match first.</p></div>${rain}`;
  const top = ranked.slice(0, MAX_COMPARE).map((r) => r.fibre);
  // Three of a longer tie aren't "the first three".
  const cut = ranked.length > MAX_COMPARE && ranked[MAX_COMPARE].place === ranked[MAX_COMPARE - 1].place;
  const part = (title: string, note: string, items: Ranked[]) => (items.length ? `<section><h2>${title}</h2><p class="small sans">${note}</p><ul class="fibres">${items.map((r) => cardHtml(r)).join("")}</ul></section>` : "");
  return `<div class="answer" aria-live="polite"><h2>Best match first</h2>
    ${s.levels.waterproof ? `<p class="small sans">No plain fibre keeps rain out, so also check how the garment is made.</p>` : ""}
    ${rain}
    ${s.levels.plastic || s.levels.breakdown ? overall() : ""}
    ${ranked.length ? `<ol class="fibres">${placesHtml(ranked)}</ol>` : "<p>No fibre fits, or there isn't enough data. Try changing a “Must have”.</p>"}
    ${top.length > 1 ? `<p><button type="button" data-act="compare" data-fibres="${top.join(",")}">Compare ${cut ? `${top.map((f, i) => (i ? nameOf(f).toLowerCase() : nameOf(f))).join(", ").replace(/, ([^,]*)$/, " and $1")}` : `the first ${top.length === 3 ? "three" : "two"}`}</button></p>` : ""}</div>
    ${part("Not enough data to place", "We have data on less than half of what you chose, or none on a “Must have”.", unplaced)}
    ${part("Ruled out", "Rated Poor or Very poor on one of your “Must haves”.", ruledOut)}`;
}

// ---- Compare --------------------------------------------------------------------------------------------------------

function compareHtml(s: State): string {
  return `<fieldset class="pick"><legend>Pick up to three</legend><div>${FIBRES.map((f) => `<label class="tick"><input type="checkbox" data-fibre="${f.id}"${s.compare.includes(f.id) ? " checked" : ""}> ${esc(f.name)}</label>`).join("")}</div></fieldset>
    <p class="pick-note small sans" role="status"></p>
    <div class="tables">${tablesHtml(s.compare)}</div>
    <h2>About blends</h2>
    ${remarks(BLENDS)}`;
}

const tablesHtml = (fibres: FibreId[]) => GROUPS.map((g) => `<h2>${esc(g.title)}</h2>${g.measures.map((m) => measureHtml(m, fibres)).join("")}`).join("");

function measureHtml(m: Measure, fibres: FibreId[]): string {
  const value = (f: FibreId) => {
    const c = m.cells[f];
    if (m.id === "concerns") return `${c ? cellText(c) : `<span class="na">Nothing clear cut found</span>`}<details class="unclear"><summary>Less clear cut</summary><div class="details-body">${remarks(UNCLEAR[f])}</div></details>`;
    if (!c) return `<span class="na">No data found</span>`;
    if (!m.bar) return cellText(c);
    return `<span class="bar"><span class="track"><i style="width:${(c.value! / m.bar.max) * 100}%"></i></span><b>${esc(c.text)}</b></span>`;
  };
  // A bar chart's figures all come from one source, so it is cited once, under the title.
  const once = m.bar ? refs(Object.values(m.cells)[0]!.refs) : "";
  const note = [m.note ? esc(m.note) : "", m.bar ? `Bars run from ${esc(m.bar.axis)}.` : ""].filter(Boolean).join(" ");
  return `<section class="measure"><div class="about"><h3>${esc(m.title)}</h3>${note || once ? `<p class="small sans">${note}${once}</p>` : ""}${(m.cloth ?? []).map((r) => `<p class="small sans">${esc(r.text)}${refs(r.refs)}</p>`).join("")}</div>
    <dl class="${m.bar ? "bars" : "values"}">${fibres.map((f) => `<div><dt>${esc(nameOf(f))}</dt><dd>${value(f)}</dd></div>`).join("")}</dl></section>${m.id === "waterproof" ? `<section class="measure rain"><h3>Waterproof fabrics and Gore-Tex</h3>${remarks(WATERPROOF)}</section>` : ""}${m.id === "concerns" ? overall() : ""}`;
}
