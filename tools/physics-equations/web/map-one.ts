// The map's "Around one equation" view: a local map that grows from one chosen entry, and mountPath(), the picture of one
// entry's whole path for its own page. Classes start "fo-".
import type { MapData, MapEntry } from "./mapdata.ts";
import { ancestors, descendants, isCase } from "./maplinks.ts";
import { startText } from "./standing.ts";
import { esc, cardHtml, fitFormulas, has, seenBottom, shortSubject, stepName } from "./map-shared.ts";
import type { Api, Mounted } from "./map-shared.ts";
import { layered } from "./map-layout.ts";

type Mode = "near" | "path";
type Saved = { centre: string; mode: Mode; expandedUp: string[]; expandedDown: string[]; showAll: string[]; alsoDown: boolean; list: boolean | null; trail: string[]; history: string[] };
/** One shown entry in "Neighbours": its row, its side (-1 above, 0 centre, 1 below) and what expanding it added. */
type Near = { id: string; row: number; dir: number; kids: Record<"up" | "down", string[]>; seen: Record<"up" | "down", string[]> };
type Link = { from: string; to: string };

const W = 190, W_CENTRE = 240, FEW = 8, CAP = 60, MIN_SCALE = 0.6;

// ---------- map drawing ----------
type Box = { id: string; layer: number; html: string };
/** Writes the boxes into `holder` and returns the function that places them and draws the links. Call that again when the
 *  width or the typeface changes; it leaves the boxes themselves, and so the keyboard focus, alone. */
function drawMap(holder: HTMLElement, data: MapData, centre: string, boxes: Box[], links: Link[], label: (layer: number) => string): () => { wide: boolean } {
  holder.innerHTML = `<div class="fo-labels" aria-hidden="true"></div><div class="fo-scroll"><div class="fo-sizer"><div class="fo-canvas"><svg class="fo-svg" aria-hidden="true"></svg>`
    + boxes.map((b) => `<div class="fo-node" data-node="${b.id}" style="width:${b.id === centre ? W_CENTRE : W}px">${b.html}</div>`).join("")
    + `</div></div></div>`;
  const q = <T extends Element>(sel: string): T => holder.querySelector<T>(sel)!;
  const canvas = q<HTMLElement>(".fo-canvas"), sizer = q<HTMLElement>(".fo-sizer"), scroll = q<HTMLElement>(".fo-scroll"), svg = q<SVGSVGElement>(".fo-svg");
  const els = [...canvas.querySelectorAll<HTMLElement>(".fo-node")];
  return () => {
    fitFormulas(canvas.querySelectorAll(".pcard-formula"));
    const heights = els.map((e) => e.offsetHeight), rowH = new Map<number, number>();
    boxes.forEach((b, i) => rowH.set(b.layer, Math.max(rowH.get(b.layer) ?? 0, heights[i])));
    const res = layered(boxes.map((b) => ({ id: b.id, layer: b.layer, w: b.id === centre ? W_CENTRE : W, h: rowH.get(b.layer)! })), links, { rowGap: 56 });
    els.forEach((e, i) => { const p = res.pos[boxes[i].id]; e.style.left = p.x + "px"; e.style.top = p.y + "px"; });
    const own = new Map(boxes.map((b, i) => [b.id, { layer: b.layer, h: heights[i] }]));
    svg.innerHTML = res.paths.map((p) => {
      // Rows are laid out at the height of their tallest box, so a shorter box first drops straight to the row's foot.
      const a = own.get(p.from)!, short = rowH.get(a.layer)! - a.h;
      const d = p.d.replace(/^M(\S+) (\S+)/, (_, x: string, y: string) => `M${x} ${(Number(y) - short).toFixed(1)} L${x} ${y}`);
      return `<path class="fo-link${isCase(data.byId[p.to], p.from) ? " fo-dashed" : ""}" d="${d}"/><path class="fo-head" d="${p.head}"/>`;
    }).join("");
    svg.setAttribute("width", String(res.width)); svg.setAttribute("height", String(res.height));
    canvas.style.width = res.width + "px"; canvas.style.height = res.height + "px";
    const scale = Math.max(MIN_SCALE, Math.min(1, scroll.clientWidth / res.width));
    canvas.style.transform = `scale(${scale})`;
    sizer.style.width = Math.floor(res.width * scale) + "px"; sizer.style.height = Math.ceil(res.height * scale) + "px";
    q<HTMLElement>(".fo-labels").innerHTML = [...rowH.keys()].sort((a, b) => a - b).map((l, i) => label(l) ? `<span style="top:${res.layerTop[i] * scale}px">${esc(label(l))}</span>` : "").join("");
    return { wide: scroll.scrollWidth > scroll.clientWidth + 1 };
  };
}
const linksAmong = (data: MapData, ids: string[]): Link[] => {
  const inSet = new Set(ids);
  return ids.flatMap((to) => data.byId[to].from.filter((f) => inSet.has(f)).map((from) => ({ from, to })));
};

/** Only the picture of one entry's whole path to the starting points, for a section of its own page: the cards are links, and
 *  there is no search or toolbar. It scrolls sideways if it is wide. Needs map.css and KaTeX's stylesheet. Returns a
 *  function that clears it away. */
export function mountPath(root: HTMLElement, data: MapData, id: string, hrefOf: (id: string) => string): () => void {
  const ids = [...ancestors(data, id), id];
  root.classList.add("mp");
  root.innerHTML = `<div class="fo-map"></div>`;
  const lay = drawMap(root.querySelector<HTMLElement>(".fo-map")!, data, id, ids.map((x) => ({
    id: x, layer: data.byId[x].depth,
    html: x === id ? cardHtml(data.byId[x], data, { tag: "div", cls: "fo-centre" }) : cardHtml(data.byId[x], data, { tag: "a", href: hrefOf(x) }),
  })), linksAmong(data, ids), stepName);
  /** A wide picture opens with the entry itself in the middle. */
  const show = (): void => {
    lay();
    const scroll = root.querySelector<HTMLElement>(".fo-scroll")!, node = root.querySelector<HTMLElement>(`[data-node="${id}"]`)!.getBoundingClientRect();
    scroll.scrollLeft += node.left + node.width / 2 - (scroll.getBoundingClientRect().left + scroll.clientWidth / 2);
  };
  let width = root.clientWidth;
  const watch = new ResizeObserver(() => { if (root.clientWidth !== width) { width = root.clientWidth; show(); } });
  show();
  watch.observe(root);
  const fonts = (): void => show();
  document.fonts.addEventListener("loadingdone", fonts);
  return () => { watch.disconnect(); document.fonts.removeEventListener("loadingdone", fonts); root.innerHTML = ""; root.classList.remove("mp"); };
}

/** The picture of one part of the map, such as a topic, in the rows its entries' depths give. Entries that are linked to nothing in the
 *  part are left out and counted. Otherwise as mountPath(). */
export function mountPart(root: HTMLElement, data: MapData, hrefOf: (id: string) => string): void {
  const joined = data.entries.filter((e) => e.from.length || data.children[e.id].length).map((e) => e.id), alone = data.entries.length - joined.length;
  root.classList.add("mp");
  root.innerHTML = `<div class="fo-map"></div>${alone ? `<p class="muted">${alone === 1 ? "One more equation here is" : `${alone} more equations here are`} not linked to another one.</p>` : ""}`;
  const lay = drawMap(root.querySelector<HTMLElement>(".fo-map")!, data, "", joined.map((x) => ({ id: x, layer: data.byId[x].depth, html: cardHtml(data.byId[x], data, { tag: "a", href: hrefOf(x) }) })), linksAmong(data, joined), () => "");
  let width = root.clientWidth;
  new ResizeObserver(() => { if (root.clientWidth !== width) { width = root.clientWidth; lay(); } }).observe(root);
  lay();
  document.fonts.addEventListener("loadingdone", () => lay());
}

// ---------- the view ----------
export function mount(root: HTMLElement, data: MapData, api: Api, saved?: unknown): Mounted {
  // ---------- state ----------
  const ids = (x: unknown): string[] => Array.isArray(x) ? x.filter((i): i is string => has(data, i)) : [];
  const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof Saved, unknown>>;
  const linksOf = (e: MapEntry): number => e.from.length + data.children[e.id].length;
  let centre = ids([s.centre])[0] ?? data.entries.reduce((a, b) => (linksOf(b) > linksOf(a) ? b : a)).id;
  let mode: Mode = s.mode === "path" ? "path" : "near";
  const up = new Set(ids(s.expandedUp)), down = new Set(ids(s.expandedDown)), showAll = new Set(ids(s.showAll));
  let alsoDown = s.alsoDown === true;
  let list: boolean | null = typeof s.list === "boolean" ? s.list : null;
  let trail = ids(s.trail).slice(-6);
  let history = ids(s.history).slice(-100);
  if (trail[trail.length - 1] !== centre) trail = [...trail.filter((i) => i !== centre), centre].slice(-6);
  const isList = (): boolean => list ?? window.innerWidth < 700;

  const counts = new Map<string, number>();
  const restOn = (id: string): number => { let n = counts.get(id); if (n === undefined) counts.set(id, (n = descendants(data, id).size)); return n; };
  const byName = (a: MapEntry, b: MapEntry): number => a.name.localeCompare(b.name, "en-GB", { numeric: true });
  const name = (id: string): string => data.byId[id].name;
  const plural = (n: number, one: string, many = one + "s"): string => `${n} ${n === 1 ? one : many}`;

  // ---------- fixed frame ----------
  root.innerHTML = `<div class="fo">
    <div class="fo-bar">
      <div class="fo-search">
        <label for="fo-q">Find an equation</label>
        <input id="fo-q" type="search" autocomplete="off" spellcheck="false" placeholder="Type part of a name">
        <div class="fo-results" hidden></div>
      </div>
      <div class="fo-tools">
        <button type="button" class="btn btn-quiet" data-act="random">Pick one at random</button>
        <button type="button" class="btn btn-quiet" data-act="back">Back</button>
      </div>
      <div class="fo-switches">
        <div class="fo-switch" role="group" aria-label="What to show">
          <button type="button" class="seg" data-mode="near">Neighbours</button>
          <button type="button" class="seg" data-mode="path">Whole path to the starting points</button>
        </div>
        <div class="fo-switch" role="group" aria-label="Presentation">
          <button type="button" class="seg" data-list="0">Map</button>
          <button type="button" class="seg" data-list="1">List</button>
        </div>
      </div>
    </div>
    <nav class="fo-trail" aria-label="Recently at the centre"></nav>
    <div class="fo-view"></div>
  </div>`;
  const $ = <T extends HTMLElement>(sel: string): T => root.querySelector<T>(sel)!;
  const input = $<HTMLInputElement>("#fo-q"), results = $(".fo-results"), view = $(".fo-view");

  function renderBar(): void {
    $<HTMLButtonElement>('[data-act="back"]').disabled = !history.length;
    for (const b of root.querySelectorAll<HTMLElement>("[data-mode]")) { const on = b.dataset.mode === mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    for (const b of root.querySelectorAll<HTMLElement>("[data-list]")) { const on = (b.dataset.list === "1") === isList(); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    $(".fo-trail").innerHTML = `<span class="muted small">Trail:</span>` + trail.map((i) => i === centre
      ? `<span class="fo-chip fo-chip-now" aria-current="true">${esc(name(i))}</span>`
      : `<button type="button" class="fo-chip" data-go="${i}">${esc(name(i))}</button>`).join("");
  }

  // ---------- pieces of a node ----------
  const centreCard = (mark: boolean): string =>
    cardHtml(data.byId[centre], data, { tag: "div", cls: "fo-centre", extra: mark ? `<span class="fo-mark">Chosen entry</span>` : "" })
    + `<span class="fo-under"><button type="button" class="btn fo-details" data-details="${centre}">Details</button>`
    + `<span class="small muted">Rests on ${ancestors(data, centre).size} in all · ${restOn(centre)} ${restOn(centre) === 1 ? "rests" : "rest"} on it</span></span>`;
  const card = (id: string, extra = ""): string => cardHtml(data.byId[id], data, { cls: "fo-card", extra });
  const childrenOf = (id: string): string[] => [...data.children[id]].sort((a, b) => restOn(b) - restOn(a) || byName(data.byId[a], data.byId[b]));

  function moreButton(n: Near): string {
    if (n.dir < 0 || (n.dir > 0 && !down.has(n.id))) return "";
    const total = data.children[n.id].length;
    if (total <= FEW) return "";
    const all = showAll.has(n.id);
    return `<button type="button" class="fo-more" data-act="all" data-id="${n.id}" aria-expanded="${all}">${all ? `Show only ${FEW}` : `Show all ${total}`}</button>`
      + (all ? "" : `<span class="small muted fo-shown">${FEW} of ${total} shown</span>`);
  }
  function toggleButton(n: Near): string {
    if (!n.dir) return "";
    const isUp = n.dir < 0, count = (isUp ? data.byId[n.id].from : data.children[n.id]).length;
    if (!count) return "";
    const open = (isUp ? up : down).has(n.id), side = isUp ? "above" : "below";
    const label = open ? `Hide what ${isUp ? "it follows from" : "it leads to"}: ${name(n.id)}` : `Show ${count} ${side}: ${name(n.id)}`;
    return `<button type="button" class="fo-toggle" data-act="${isUp ? "up" : "down"}" data-id="${n.id}" aria-expanded="${open}" aria-label="${esc(label)}">${open ? "Hide" : `+${count} ${side}`}</button>`;
  }

  // ---------- "Neighbours": which entries are shown ----------
  function near(): { nodes: Map<string, Near>; links: Link[] } {
    const nodes = new Map<string, Near>(), links: Link[] = [];
    const make = (id: string, row: number, dir: number): Near => { const n: Near = { id, row, dir, kids: { up: [], down: [] }, seen: { up: [], down: [] } }; nodes.set(id, n); return n; };
    const queue: Near[] = [make(centre, 0, 0)];
    const linked = new Set<string>();
    const grow = (n: Near, side: "up" | "down"): void => {
      const isUp = side === "up";
      const next = isUp ? data.byId[n.id].from : showAll.has(n.id) ? childrenOf(n.id) : childrenOf(n.id).slice(0, FEW);
      for (const id of next) {
        const link = isUp ? { from: id, to: n.id } : { from: n.id, to: id };
        const key = link.from + " " + link.to;
        if (!linked.has(key)) { linked.add(key); links.push(link); }
        if (nodes.has(id)) n.seen[side].push(id);
        else { n.kids[side].push(id); queue.push(make(id, n.row + (isUp ? -1 : 1), isUp ? -1 : 1)); }
      }
    };
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i];
      if (n.dir === 0 || (n.dir < 0 && up.has(n.id))) grow(n, "up");
      if (n.dir === 0 || (n.dir > 0 && down.has(n.id))) grow(n, "down");
    }
    // An extra link between two cards in the same row moves one of them a row further out, so it can be drawn.
    for (let moved = true; moved;) {
      moved = false;
      for (const l of links) {
        const a = nodes.get(l.from)!, b = nodes.get(l.to)!;
        if (a.row < b.row) continue;
        if (a.dir < 0) a.row = b.row - 1; else b.row = a.row + 1;
        moved = true;
      }
    }
    return { nodes, links };
  }

  const showMap = (boxes: Box[], links: Link[], label: (layer: number) => string): void => {
    const { wide } = drawMap(view.querySelector<HTMLElement>(".fo-map")!, data, centre, boxes, links, label)();
    view.querySelector<HTMLElement>(".fo-wide")!.hidden = !wide;
  };

  // ---------- rendering ----------
  const mapShell = `<p class="fo-wide small muted" hidden>The map is wider than the screen. Scroll or swipe sideways to see the rest.</p><div class="fo-map"></div>`;

  function renderNear(): void {
    const { nodes, links } = near();
    const c = data.byId[centre];
    const none = (c.from.length ? "" : `<p class="fo-note">${esc(c.name)} follows from nothing here: ${startText(c.standing)}.</p>`);
    const end = (data.children[centre].length ? "" : `<p class="fo-note">Nothing here follows from ${esc(c.name)} yet.</p>`);
    if (!isList()) {
      view.innerHTML = none + mapShell + end;
      const boxes = [...nodes.values()].map((n) => ({ id: n.id, layer: n.row, html: n.dir === 0 ? centreCard(false) + moreButton(n) : card(n.id) + toggleButton(n) + moreButton(n) }));
      showMap(boxes, links, (l) => l === -1 ? "Follows from" : l === 1 ? "Leads to" : l < -1 ? "Further back" : l > 1 ? "Further on" : "");
      return;
    }
    const items = (n: Near, side: "up" | "down"): string => {
      const kids = n.kids[side].map((id) => { const k = nodes.get(id)!; const open = (side === "up" ? up : down).has(id); return `<li data-node="${id}">${card(id)}${toggleButton(k)}${open ? items(k, side) + moreButton(k) : ""}</li>`; });
      const seen = n.dir ? n.seen[side].map((id) => `<li class="fo-seen small">Also ${side === "up" ? "follows from" : "leads to"} ${esc(name(id))}, already shown.</li>`) : [];
      return `<ul class="fo-list">${kids.join("")}${seen.join("")}</ul>`;
    };
    const top = nodes.get(centre)!;
    view.innerHTML = `<div class="fo-column">
      <h3 class="fo-h">Follows from</h3>${none || items(top, "up")}
      <div class="fo-here" data-node="${centre}">${centreCard(false)}</div>
      <h3 class="fo-h">Leads to</h3>${end || items(top, "down") + moreButton(top)}
    </div>`;
    fitFormulas(view.querySelectorAll(".pcard-formula"));
  }

  function renderPath(): void {
    const c = data.byId[centre];
    const anc = [...ancestors(data, centre)];
    const desc = [...descendants(data, centre)].sort((a, b) => data.byId[a].depth - data.byId[b].depth || byName(data.byId[a], data.byId[b]));
    const shownDown = alsoDown ? desc.slice(0, CAP) : [];
    const set = [...anc, centre, ...shownDown];
    const subjects = new Set(anc.map((i) => data.byId[i].subject)).size;
    const starts = anc.filter((i) => !data.byId[i].from.length).length;
    let sentence = !anc.length ? `${c.name} rests on nothing here: ${startText(c.standing)}.`
      : `${c.name} rests on ${plural(anc.length, "equation")} in ${plural(subjects, "subject")}. `
        + (anc.length === 1 ? "" : `${starts} of them ${starts === 1 ? "is a starting point" : "are starting points"}.`);
    if (alsoDown && desc.length > CAP) sentence += ` It leads to ${desc.length} equations in all; only the ${CAP} nearest to the starting points are shown.`;
    const head = `<p class="fo-sentence">${esc(sentence)}</p>
      <label class="fo-check"><input type="checkbox" data-act="also"${alsoDown ? " checked" : ""}${desc.length ? "" : " disabled"}> Also show what it leads to (${desc.length})</label>`;
    const links = linksAmong(data, set);
    if (!isList()) {
      view.innerHTML = head + mapShell;
      showMap(set.map((id) => ({ id, layer: data.byId[id].depth, html: id === centre ? centreCard(true) : card(id) })), links, stepName);
      return;
    }
    const depths = [...new Set(set.map((i) => data.byId[i].depth))].sort((a, b) => a - b);
    view.innerHTML = head + `<div class="fo-column">` + depths.map((d) => `<h3 class="fo-h">${esc(stepName(d))}</h3><ul class="fo-list">`
      + set.filter((i) => data.byId[i].depth === d).sort((a, b) => byName(data.byId[a], data.byId[b])).map((id) => {
        const from = data.byId[id].from;
        return `<li data-node="${id}">${id === centre ? centreCard(true) : card(id)}`
          + (from.length ? `<p class="fo-from small">From: ${from.map((f) => esc(name(f)) + (data.byId[id].approxOf === f ? " (as an approximation)" : isCase(data.byId[id], f) ? " (as a special case)" : "")).join("; ")}</p>` : "") + `</li>`;
      }).join("") + `</ul>`).join("") + `</div>`;
    fitFormulas(view.querySelectorAll(".pcard-formula"));
  }

  function render(): void {
    renderBar();
    if (mode === "near") renderNear(); else renderPath();
  }

  /** Redraws but keeps one node, and the keyboard focus, where they were on screen. */
  function redrawKeeping(id: string): void {
    const at = (): DOMRect | undefined => view.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();
    const active = document.activeElement instanceof HTMLElement && view.contains(document.activeElement) ? document.activeElement : null;
    const sel = active?.dataset.act ? `[data-act="${active.dataset.act}"]` + (active.dataset.id ? `[data-id="${active.dataset.id}"]` : "") : null;
    const before = at(), left = view.querySelector(".fo-scroll")?.scrollLeft ?? 0, topWas = root.scrollTop;
    render();
    const scroll = view.querySelector<HTMLElement>(".fo-scroll");
    root.scrollTop = topWas;
    if (scroll) scroll.scrollLeft = left;
    const after = at();
    if (before && after) { root.scrollTop += after.top - before.top; if (scroll) scroll.scrollLeft += after.left - before.left; }
    if (sel) view.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true });
  }

  /** After opening a row, scrolls towards the new cards without pushing the pressed one off the screen. */
  function showNew(id: string, side: "up" | "down"): void {
    const rects = (side === "up" ? data.byId[id].from : data.children[id])
      .map((i) => view.querySelector(`[data-node="${i}"]`)?.getBoundingClientRect()).filter((r): r is DOMRect => !!r);
    const from = view.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();
    if (!rects.length || !from) return;
    const box = root.getBoundingClientRect(), low = seenBottom(box);
    if (side === "up") root.scrollTop -= Math.max(0, Math.min(box.top + 30 - Math.min(...rects.map((r) => r.top)), low - 8 - from.bottom));
    else root.scrollTop += Math.max(0, Math.min(Math.max(...rects.map((r) => r.bottom)) - low + 8, from.top - box.top - 8));
  }

  /** Puts the centre card in view. */
  function reveal(): void {
    root.scrollTop = 0;
    const node = view.querySelector<HTMLElement>(`[data-node="${centre}"]`);
    if (!node) return;
    const scroll = view.querySelector<HTMLElement>(".fo-scroll");
    const r = node.getBoundingClientRect(), box = root.getBoundingClientRect();
    if (scroll) scroll.scrollLeft += r.left + r.width / 2 - (scroll.getBoundingClientRect().left + scroll.clientWidth / 2);
    const low = seenBottom(box);
    if (r.bottom > low - 8) root.scrollTop += r.top - box.top - Math.max(8, (low - box.top - r.height) / 2);
  }

  // ---------- actions ----------
  function setCentre(id: string, record = true): void {
    if (id === centre) return;
    if (record) history = [...history, centre].slice(-100);
    centre = id;
    trail = [...trail.filter((i) => i !== id), id].slice(-6);
    up.clear(); down.clear(); showAll.clear();
    const hadFocus = root.contains(document.activeElement);
    render(); reveal();
    if (hadFocus) {
      const c = view.querySelector<HTMLElement>(".fo-centre");
      if (c) { c.tabIndex = -1; c.focus({ preventScroll: true }); }
    }
    api.changed();
  }
  function closeResults(): void { results.hidden = true; }
  const matches = (): MapEntry[] => {
    const q = input.value.trim().toLowerCase();
    return q ? data.entries.filter((e) => e.name.toLowerCase().includes(q)).sort(byName) : [];
  };
  function search(): void {
    const q = input.value.trim(), found = matches();
    results.hidden = !q;
    results.innerHTML = found.slice(0, 8).map((e) => `<button type="button" class="fo-result" data-pick="${e.id}"><span>${esc(e.name)}</span><span class="small muted">${esc(shortSubject(data, e))}</span></button>`).join("")
      + `<p class="small muted" role="status">${!found.length ? "No name contains that." : found.length > 8 ? `Showing 8 of ${found.length} matches. Type more to narrow them.` : plural(found.length, "match", "matches") + "."}</p>`;
  }
  function pick(id: string): void {
    input.value = ""; closeResults(); input.blur();
    if (id === centre) reveal(); else setCentre(id);
  }

  input.addEventListener("input", search);
  input.addEventListener("focus", search);
  $(".fo-search").addEventListener("keydown", (ev) => {
    const buttons = [...results.querySelectorAll<HTMLButtonElement>(".fo-result")];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (ev.key === "Enter" && ev.target === input) { ev.preventDefault(); const first = matches()[0]; if (first) pick(first.id); }
    else if (ev.key === "Escape" && !results.hidden) { ev.preventDefault(); input.focus(); closeResults(); }
    else if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && !results.hidden && buttons.length) {
      ev.preventDefault();
      const j = i + (ev.key === "ArrowDown" ? 1 : -1);
      if (j < 0) input.focus(); else buttons[Math.min(j, buttons.length - 1)].focus();
    }
  });
  $(".fo-search").addEventListener("focusout", (ev) => { const to = ev.relatedTarget as Node | null; if (to && !$(".fo-search").contains(to)) closeResults(); });
  const outside = (ev: Event): void => { if (!$(".fo-search").contains(ev.target as Node)) closeResults(); };
  window.addEventListener("pointerdown", outside);

  const wrap = $(".fo");
  wrap.addEventListener("click", (ev) => {
    const t = ev.target as HTMLElement;
    const b = t.closest<HTMLElement>("button, .fo-card");
    if (!b) return;
    const d = b.dataset;
    if (d.pick) pick(d.pick);
    else if (d.details) api.openEntry(d.details);
    else if (b.classList.contains("fo-card")) setCentre(d.id!);
    else if (d.go) setCentre(d.go);
    else if (d.act === "back") { const prev = history.pop(); if (prev) setCentre(prev, false); }
    else if (d.act === "random" && data.entries.length > 1) { let id = centre; while (id === centre) id = data.entries[Math.floor(Math.random() * data.entries.length)].id; setCentre(id); }
    else if (d.act === "up" || d.act === "down") { const set = d.act === "up" ? up : down; const opening = !set.delete(d.id!); if (opening) set.add(d.id!); redrawKeeping(d.id!); if (opening) showNew(d.id!, d.act); api.changed(); }
    else if (d.act === "all") { if (!showAll.delete(d.id!)) showAll.add(d.id!); redrawKeeping(d.id!); api.changed(); }
    else if (d.mode) { mode = d.mode as Mode; render(); reveal(); api.changed(); }
    else if (d.list) { list = d.list === "1"; render(); reveal(); api.changed(); }
  });
  wrap.addEventListener("change", (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.dataset.act !== "also") return;
    alsoDown = t.checked;
    redrawKeeping(centre); api.changed();
  });

  let timer = 0, width = root.clientWidth;
  const resize = (): void => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { if (root.clientWidth !== width) { width = root.clientWidth; redrawKeeping(centre); } }, 150);
  };
  const watch = new ResizeObserver(resize);
  watch.observe(root);
  // Heights are measured, so draw again once any late font has arrived.
  const fonts = (): void => redrawKeeping(centre);
  document.fonts.addEventListener("loadingdone", fonts);

  // It opens at the top, with the search in view; a chosen entry is brought into view by focus().
  render(); reveal();
  root.scrollTop = 0;

  return {
    focus(id) { if (!has(data, id)) return; if (id === centre) reveal(); else setCentre(id); },
    current: () => centre,
    snapshot(): Saved { return { centre, mode, expandedUp: [...up], expandedDown: [...down], showAll: [...showAll], alsoDown, list, trail: [...trail], history: [...history] }; },
    destroy() {
      clearTimeout(timer);
      watch.disconnect();
      window.removeEventListener("pointerdown", outside);
      document.fonts.removeEventListener("loadingdone", fonts);
    },
  };
}
