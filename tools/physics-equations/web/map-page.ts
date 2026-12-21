// The map page: the switch between the four views, the details sheet, "Fill the window", and the address (?view=&at=).
import type { MapData, MapFile } from "./mapdata.ts";
import { ancestors, descendants, linkUp } from "./maplinks.ts";
import { cardHtml, esc, has, sheetOpen, shortSubject, stepName } from "./map-shared.ts";
import type { Api, Mount, Mounted, ViewId } from "./map-shared.ts";
import { mount as mountAtlas } from "./map-atlas.ts";
import { mount as mountSteps } from "./map-steps.ts";
import { mount as mountOne } from "./map-one.ts";
import { mount as mountKey } from "./map-key.ts";

const VIEWS: Record<ViewId, { name: string; mount: Mount }> = {
  atlas: { name: "Atlas", mount: mountAtlas },
  steps: { name: "Step by step", mount: mountSteps },
  one: { name: "From one equation", mount: mountOne },
  key: { name: "From the key equations", mount: mountKey },
};

/** The view and entry an address asks for. Anything unknown is ignored. */
export function readAddress(search: string, data: MapData): { view: ViewId; at: string | null } {
  const q = new URLSearchParams(search), view = q.get("view") ?? "", at = q.get("at");
  return { view: Object.hasOwn(VIEWS, view) ? (view as ViewId) : "atlas", at: has(data, at) ? at : null };
}
/** The address's query for a view and entry; empty for the page as it first opens. */
export const addressOf = (view: ViewId, at: string | null): string => (view === "atlas" && !at ? "" : `?view=${view}${at ? `&at=${encodeURIComponent(at)}` : ""}`);

/** Starts the page. `frame` holds the switch, the stage and the sheet, and names the tool's own address in data-tool. */
export function start(frame: HTMLElement, file: MapFile): void {
  const data = linkUp(file), tool = frame.dataset.tool!;
  const stage = frame.querySelector<HTMLElement>(".mp-stage")!, sheet = frame.querySelector<HTMLDialogElement>(".mp-sheet")!, fill = frame.querySelector<HTMLButtonElement>("[data-fill]")!;
  const kept: Partial<Record<ViewId, unknown>> = {};
  let view: ViewId = "atlas", mounted: Mounted | null = null, opener: Element | null = null;

  const api: Api = {
    openEntry: openSheet,
    changed() {
      if (!mounted) return;
      kept[view] = mounted.snapshot();
      const to = addressOf(view, mounted.current());
      if (to !== location.search) history.replaceState(history.state, "", location.pathname + to + location.hash);
    },
  };
  function show(to: ViewId, at?: string | null): void {
    if (mounted) { kept[view] = mounted.snapshot(); mounted.destroy(); mounted = null; }
    view = to;
    stage.innerHTML = "";
    stage.className = `mp-stage mp-stage-${to}`;
    stage.scrollTop = 0;
    for (const b of frame.querySelectorAll<HTMLElement>("[data-view]")) { const on = b.dataset.view === to; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    mounted = VIEWS[to].mount(stage, data, api, kept[to]);
    if (at) mounted.focus(at);
    api.changed();
  }

  // ---------- details sheet ----------
  function openSheet(id: string): void {
    const e = data.byId[id], kids = data.children[id];
    const list = (ids: string[], none: string): string => ids.length
      ? `<ul class="mp-list">${ids.map((x) => `<li><button type="button" class="linklike" data-open="${x}">${esc(data.byId[x].name)}</button> <span class="muted">${esc(shortSubject(data, data.byId[x]))}${data.byId[x].approxOf === id ? ", as an approximation" : e.approxOf === x ? ", its general form" : ""}</span></li>`).join("")}</ul>`
      : `<p class="muted">${none}</p>`;
    sheet.innerHTML = `
      <div class="mp-sheet-head"><h2>Details</h2><button type="button" class="mp-close" data-close aria-label="Close">×</button></div>
      ${cardHtml(e, data, { tag: "div" })}
      <p class="mp-main"><a class="btn" href="${esc(tool + e.id)}/">Open the equation's page</a></p>
      <div class="mp-go"><span class="muted">Show it in:</span>${(Object.keys(VIEWS) as ViewId[]).filter((v) => v !== view).map((v) => `<button type="button" class="btn btn-quiet" data-show="${v}" data-id="${id}">${esc(VIEWS[v].name)}</button>`).join("")}</div>
      <dl class="facts"><dt>Subject</dt><dd>${esc(data.subjects.find((s) => s.id === e.subject)!.name)} › ${esc(data.topics[e.topic].name)}</dd>
      <dt>Level</dt><dd>${esc(data.levels.find((l) => l.id === e.level)!.name)}</dd>
      <dt>Position</dt><dd>${esc(stepName(e.depth))} · rests on ${ancestors(data, id).size} · ${descendants(data, id).size} rest on it</dd>
      <dt>Quantities</dt><dd>${e.quantities.map((q) => esc(data.quantities.find((x) => x.id === q)!.name)).join(", ")}</dd></dl>
      <h3>Follows from</h3>${list(e.from, "Nothing here: it is a starting point.")}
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

  const asked = readAddress(location.search, data);
  show(asked.view, asked.at);
}
