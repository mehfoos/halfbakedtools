// The map page: the switch between the four views, how much of the set they show, the details sheet, "Fill the window", and the
// address (?view=&at=&show=).
import type { MapData, MapFile } from "./mapdata.ts";
import { SHOWN, ancestors, condition, descendants, homesOf, isCase, linkUp, onlyRank } from "./maplinks.ts";
import { STANDINGS, bandOf, standingHtml, startText } from "./standing.ts";
import type { ShownId } from "./maplinks.ts";
import { VIEW_NAMES, cardHtml, esc, has, sheetOpen, shortSubject } from "./map-shared.ts";
import type { Api, Mount, Mounted, ViewId } from "./map-shared.ts";
import { mount as mountAtlas } from "./map-atlas.ts";
import { mount as mountSteps } from "./map-steps.ts";
import { mount as mountOne } from "./map-one.ts";
import { mount as mountKey } from "./map-key.ts";

const VIEWS: Record<ViewId, Mount> = { atlas: mountAtlas, steps: mountSteps, one: mountOne, key: mountKey };

const FIRST: ViewId = VIEW_NAMES[0][0];
/** What is shown if the address does not say: the key laws, or everything round one entry that was asked for. */
const usual = (at: string | null): ShownId => (at ? "all" : "laws");
/** Whether an entry is among those shown. */
const among = (data: MapData, id: string, shown: ShownId): boolean => data.byId[id].rank <= SHOWN.findIndex((s) => s.id === shown);

/** The view, the entry and the amount an address asks for. Anything unknown is ignored; an entry that would be left out brings everything. */
export function readAddress(search: string, data: MapData): { view: ViewId; at: string | null; shown: ShownId } {
  const q = new URLSearchParams(search), view = q.get("view") ?? "", asked = q.get("at"), at = has(data, asked) ? asked : null;
  const shown = SHOWN.find((s) => s.id === q.get("show"))?.id ?? usual(at);
  return { view: Object.hasOwn(VIEWS, view) ? (view as ViewId) : FIRST, at, shown: at && !among(data, at, shown) ? "all" : shown };
}
/** The address's query for a view, an entry and an amount; empty for the page as it first opens. */
export function addressOf(view: ViewId, at: string | null, shown: ShownId): string {
  const q = [...(view === FIRST && !at ? [] : [`view=${view}`]), ...(at ? [`at=${encodeURIComponent(at)}`] : []), ...(shown === usual(at) ? [] : [`show=${shown}`])];
  return q.length ? `?${q.join("&")}` : "";
}

/** Starts the page. `frame` holds the switch, the stage and the sheet, and names the tool's own address in data-tool. */
export function start(frame: HTMLElement, file: MapFile): void {
  // The sheet always tells of the whole set; a view draws the part that is shown.
  const data = linkUp(file), homes = homesOf(data), tool = frame.dataset.tool!, parts = new Map<ShownId, MapData>([["all", data]]);
  const part = (s: ShownId): MapData => parts.get(s) ?? parts.set(s, linkUp(onlyRank(file, s))).get(s)!;
  const stage = frame.querySelector<HTMLElement>(".mp-stage")!, sheet = frame.querySelector<HTMLDialogElement>(".mp-sheet")!, fill = frame.querySelector<HTMLButtonElement>("[data-fill]")!;
  let kept: Partial<Record<ViewId, unknown>> = {};
  let view: ViewId = FIRST, shown: ShownId = "laws", mounted: Mounted | null = null, opener: Element | null = null;

  const api: Api = {
    tool,
    openEntry: openSheet,
    changed() {
      if (!mounted) return;
      kept[view] = mounted.snapshot();
      const to = addressOf(view, mounted.current(), shown);
      if (to !== location.search) history.replaceState(history.state, "", location.pathname + to + location.hash);
    },
  };
  function show(to: ViewId, at?: string | null, amount: ShownId = shown): void {
    if (mounted) { kept[view] = mounted.snapshot(); mounted.destroy(); mounted = null; }
    if (at && !among(data, at, amount)) amount = "all";
    // A view's place in one part of the set says nothing about another part.
    if (amount !== shown) kept = {};
    view = to; shown = amount;
    stage.innerHTML = "";
    stage.className = `mp-stage mp-stage-${to}`;
    stage.scrollTop = 0;
    for (const b of frame.querySelectorAll<HTMLElement>("[data-view]")) { const on = b.dataset.view === to; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    for (const b of frame.querySelectorAll<HTMLElement>("[data-shown]")) { const on = b.dataset.shown === shown; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    mounted = VIEWS[to](stage, part(shown), api, kept[to]);
    if (at) mounted.focus(at);
    api.changed();
  }

  // ---------- details sheet ----------
  function openSheet(id: string): void {
    const e = data.byId[id], h = homes[id], kids = [...data.children[id]].sort((a, b) => Number(isCase(data.byId[b], id)) - Number(isCase(data.byId[a], id)));
    const lower = (t: string): string => t.replace(/^(When|It)\b/, (w) => w.toLowerCase());
    /** How a linked entry stands to this one, where one is the deeper law of the other. */
    const note = (x: string): string => {
      const k = data.byId[x], down = k.cases?.find((c) => c.of === id), up = e.cases?.find((c) => c.of === x);
      const by = (to: string, from: string): string | undefined => { const l = data.byId[to].links; return l?.of.includes(from) ? l.when : undefined; }, led = by(x, id), leads = by(id, x);
      return down ? `, a special case: ${esc(lower(condition(down.when)))}` : up ? `, the deeper law: ${esc(lower(condition(up.when)))}` : k.approxOf === id ? ", as an approximation" : e.approxOf === x ? ", its general form" : led ?? leads ? `, ${esc(lower(condition((led ?? leads)!)))}` : "";
    };
    const theories = data.theories.filter((t) => [...t.equations, ...(t.also ?? [])].some((q) => q === id || ancestors(data, id).has(q)));
    const way: string[] = [];
    for (let x: string | null = id; x; x = homes[x].up) way.unshift(data.byId[x].name);
    const list = (ids: string[], none: string): string => ids.length
      ? `<ul class="mp-list">${ids.map((x) => `<li><button type="button" class="linklike" data-open="${x}">${esc(data.byId[x].name)}</button> <span class="muted">${esc(shortSubject(data, data.byId[x]))}${note(x)}</span></li>`).join("")}</ul>`
      : `<p class="muted">${none}</p>`;
    sheet.innerHTML = `
      <div class="mp-sheet-head"><h2>Details</h2><button type="button" class="mp-close" data-close aria-label="Close">×</button></div>
      ${cardHtml(e, data, { tag: "div" })}
      <p class="mp-main"><a class="btn" href="${esc(tool + e.id)}/">Open the equation's page</a></p>
      <div class="mp-go"><span class="muted">Show it in:</span>${VIEW_NAMES.filter(([v]) => v !== view).map(([v, name]) => `<button type="button" class="btn btn-quiet" data-show="${v}" data-id="${id}">${esc(name)}</button>`).join("")}</div>
      <dl class="facts"><dt>Subject</dt><dd>${esc(data.subjects.find((s) => s.id === e.subject)!.name)} › ${esc(data.topics[e.topic].name)}</dd>
      <dt>Level</dt><dd>${esc(data.levels.find((l) => l.id === e.level)!.name)}</dd>
      <dt>Standing</dt><dd>${standingHtml(e.standing)}<br>${esc(STANDINGS[e.standing].says)}</dd>
      <dt>Rests on</dt><dd>${theories.length ? theories.map((t) => `<a href="${esc(tool)}theory-${t.id}/">${esc(t.name)}</a>`).join(", ") + (["foundation", "principle"].includes(bandOf(e.standing)) ? "" : ", in part") : "None of the theories"}</dd>
      <dt>Shortest way</dt><dd>${way.length > 1 ? way.map(esc).join(" › ") : `None: ${startText(e.standing)}`}</dd>
      <dt>Links</dt><dd>rests on ${ancestors(data, id).size} · ${descendants(data, id).size} rest on it</dd>
      <dt>Quantities</dt><dd>${e.quantities.map((q) => esc(data.quantities.find((x) => x.id === q)!.name)).join(", ")}</dd></dl>
      <h3>Follows from</h3>${list(e.from, `Nothing here: ${startText(e.standing)}.`)}
      <h3>Leads to</h3>${list(kids.slice(0, 12), "Nothing here yet.")}${kids.length > 12 ? `<p class="muted">and ${kids.length - 12} more</p>` : ""}`;
    if (!sheet.open) { opener = document.activeElement; sheet.showModal(); }
    sheet.scrollTop = 0;
    sheet.focus({ preventScroll: true });
  }
  sheet.addEventListener("close", () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }); opener = null; });
  sheet.addEventListener("click", (ev) => {
    const t = ev.target as HTMLElement, open = t.closest<HTMLElement>("[data-open]"), to = t.closest<HTMLElement>("[data-show]");
    // A press on the dimmed page around the sheet lands on the dialog itself, outside its box.
    const box = sheet.getBoundingClientRect(), outside = t === sheet && (ev.clientX < box.left || ev.clientX > box.right || ev.clientY < box.top || ev.clientY > box.bottom);
    if (t.closest("[data-close]") || outside) sheet.close();
    else if (open) openSheet(open.dataset.open!);
    else if (to) { opener = null; sheet.close(); show(to.dataset.show as ViewId, to.dataset.id); }
  });

  // ---------- fill the window ----------
  const setFill = (on: boolean): void => {
    frame.classList.toggle("mp-filled", on);
    document.documentElement.classList.toggle("mp-behind", on);
    fill.textContent = on ? "Leave full window" : "Fill the window";
    // What lies behind the filled window must not take the Tab key.
    for (let x: HTMLElement = frame; x !== document.body; x = x.parentElement!) for (const s of x.parentElement!.children) if (s !== x && s instanceof HTMLElement) s.inert = on;
    if (!on) frame.scrollIntoView({ block: "nearest" });
  };
  fill.addEventListener("click", () => setFill(!frame.classList.contains("mp-filled")));
  // A view that uses Escape itself (to clear a selection or close its search) marks the key as dealt with.
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !ev.defaultPrevented && !sheetOpen() && frame.classList.contains("mp-filled")) { setFill(false); fill.focus({ preventScroll: true }); } });
  frame.querySelector(".mp-switch")!.addEventListener("click", (ev) => { const b = (ev.target as Element).closest<HTMLElement>("[data-view]"); if (b && b.dataset.view !== view) show(b.dataset.view as ViewId); });

  frame.querySelector(".mp-shown")!.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-shown]"), to = b?.dataset.shown as ShownId | undefined;
    // The entry the view is about stays, if the new part still holds it.
    if (to && to !== shown) { const at = mounted?.current() ?? null; show(view, at && among(data, at, to) ? at : null, to); }
  });

  const asked = readAddress(location.search, data);
  // A link to one entry shows it: the page scrolls down to the map, whose foot would otherwise be below a laptop's window.
  if (asked.at) frame.scrollIntoView({ block: "nearest" });
  show(asked.view, asked.at, asked.shown);
}
