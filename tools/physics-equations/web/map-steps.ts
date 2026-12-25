// The map's "Step by step" view: a drill-down in discrete taps. Overview of groups, then one group, then its sections.
import type { MapData, MapEntry } from "./mapdata.ts";
import { esc, cardHtml, fitFormulas, groupsFor, has, shortSubject, stepName, GROUPINGS } from "./map-shared.ts";
import type { Api, Group, GroupingId, Mounted } from "./map-shared.ts";
import { isCase } from "./maplinks.ts";
import { layered } from "./map-layout.ts";
import type { LEdge } from "./map-layout.ts";

const NARROW = 700;          // under this stage width: group cards instead of boxes, lists instead of maps
const MAX_BOXES = 14;        // more groups than this are shown as cards
const LARGE = 40;            // sections with more equations than this start as a list
const BOX_W = 168, CARD_W = 190, GUTTER = 88;
const SVG_NS = "http://www.w3.org/2000/svg";

type Flow = { id: string; sub?: string; n: number };
type Model = {
  groups: Group[];
  byId: Map<string, Group>;
  groupOf: Map<string, string>;
  subOf: Map<string, string>;
  links: Map<string, Map<string, number>>;   // group -> group -> number of links, links inside a group left out
  into: Map<string, Flow[]>;
  out: Map<string, Flow[]>;
};
type Saved = { by: GroupingId; group: string | null; open: string[]; list: Record<string, boolean>; scroll: number };

const num = (n: number, one: string, many = one + "s"): string => `${n} ${n === 1 ? one : many}`;
/** How many rest on nothing here: the starting points, and those that only seem so because no link has been found. */
const starts = (es: MapEntry[]): string => {
  const ends = es.filter((e) => !e.from.length), gaps = ends.filter((e) => e.standing === "gap").length;
  return (ends.length > gaps || !gaps ? num(ends.length - gaps, "starting point") : "") + (gaps ? `${ends.length > gaps ? " · " : ""}${gaps} not connected yet` : "");
};
const counts = (es: MapEntry[]): string => `${num(es.length, "equation")} · ${starts(es)}`;

function buildModel(data: MapData, by: GroupingId): Model {
  const groups = groupsFor(data, by);
  const byId = new Map(groups.map((g) => [g.id, g]));
  const groupOf = new Map<string, string>(), subOf = new Map<string, string>();
  for (const g of groups) for (const s of g.sub) for (const e of s.entries) { groupOf.set(e.id, g.id); subOf.set(e.id, s.id); }
  const links = new Map<string, Map<string, number>>(groups.map((g) => [g.id, new Map()]));
  for (const e of data.entries) for (const f of e.from) {
    const a = groupOf.get(f)!, b = groupOf.get(e.id)!;
    if (a !== b) links.get(a)!.set(b, (links.get(a)!.get(b) ?? 0) + 1);
  }
  const strongest = (xs: Flow[]): Flow[] => xs.sort((p, q) => q.n - p.n);
  const into = new Map<string, Flow[]>(), out = new Map<string, Flow[]>();
  for (const g of groups) {
    out.set(g.id, strongest([...links.get(g.id)!].map(([id, n]) => ({ id, n }))));
    into.set(g.id, strongest(groups.filter((o) => links.get(o.id)!.has(g.id)).map((o) => ({ id: o.id, n: links.get(o.id)!.get(g.id)! }))));
  }
  return { groups, byId, groupOf, subOf, links, into, out };
}

/** The group-level graph for the overview: one direction for each pair, no loops, and a layer for each group. */
function groupGraph(m: Model, least: number): { edges: { from: string; to: string; n: number }[]; layer: Map<string, number> } {
  const ids = m.groups.filter((g) => !g.apart).map((g) => g.id);   // `least` = the fewest links that get an arrow
  const count = (a: string, b: string): number => m.links.get(a)!.get(b) ?? 0;
  let edges: { from: string; to: string; n: number }[] = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const ab = count(a, b), ba = count(b, a);
    const n = Math.max(ab, ba);
    if (n >= least) edges.push(ab >= ba ? { from: a, to: b, n } : { from: b, to: a, n });
  }));
  const findLoop = (): typeof edges | null => {
    const seen = new Set<string>(), stack: typeof edges = [], on: string[] = [];
    const walk = (x: string): typeof edges | null => {
      seen.add(x); on.push(x);
      for (const e of edges.filter((q) => q.from === x)) {
        const at = on.indexOf(e.to);
        if (at >= 0) return [...stack.slice(at), e];
        if (seen.has(e.to)) continue;
        stack.push(e);
        const r = walk(e.to);
        if (r) return r;
        stack.pop();
      }
      on.pop();
      return null;
    };
    for (const id of ids) if (!seen.has(id)) { const r = walk(id); if (r) return r; }
    return null;
  };
  for (let loop = findLoop(); loop; loop = findLoop()) {
    const weakest = loop.reduce((a, b) => (b.n < a.n ? b : a));
    edges = edges.filter((e) => e !== weakest);
  }
  const layer = new Map<string, number>();
  const depth = (id: string): number => {
    let d = layer.get(id);
    if (d === undefined) { d = Math.max(0, ...edges.filter((e) => e.to === id).map((e) => depth(e.from) + 1)); layer.set(id, d); }
    return d;
  };
  ids.forEach(depth);
  // A group with no arrow of its own (single links only) still goes under whatever it draws on, not at the top.
  const linked = new Set(edges.flatMap((e) => [e.from, e.to]));
  for (const b of ids) if (!linked.has(b)) {
    const above = ids.filter((a) => linked.has(a) && count(a, b) > count(b, a)).map((a) => layer.get(a)! + 1);
    layer.set(b, Math.max(0, ...above));
  }
  return { edges, layer };
}

export function mount(root: HTMLElement, data: MapData, api: Api, saved?: unknown): Mounted {
  const models = new Map<GroupingId, Model>();
  const model = (): Model => { let m = models.get(by); if (!m) { m = buildModel(data, by); models.set(by, m); } return m; };
  // What is open and which presentation is chosen, remembered for every group visited.
  const memory = new Map<string, { open: Set<string>; list: Record<string, boolean> }>();
  const fewest = data.entries.length < 100 ? 1 : 2;
  let by: GroupingId = "theory";
  let group: string | null = null;
  let overviewScroll = 0;
  let narrow = root.clientWidth < NARROW;
  let resizeTimer = 0, scrollTimer = 0;
  let focused: string | null = null;
  let aimUntil = 0;             // a card just brought into view is brought there again if fonts arrive before this time

  const view = (): { open: Set<string>; list: Record<string, boolean> } => {
    const key = `${by}|${group}`;
    let v = memory.get(key);
    if (!v) { v = { open: new Set([model().byId.get(group!)!.sub[0].id]), list: {} }; memory.set(key, v); }
    return v;
  };
  // A very large section would be a map many screens wide, so it opens as a list at any width.
  const isLarge = (sub: string): boolean => model().byId.get(group!)!.sub.find((x) => x.id === sub)!.entries.length > LARGE;
  const isList = (sub: string): boolean => view().list[sub] ?? (narrow || isLarge(sub));
  /** The entries with at least one link to or from another entry of the same set. Only these are drawn in a map. */
  function linkedOnly(es: MapEntry[]): MapEntry[] {
    const ids = new Set(es.map((e) => e.id));
    return es.filter((e) => e.from.some((f) => ids.has(f)) || data.children[e.id].some((c) => ids.has(c)));
  }

  root.innerHTML = `<div class="st-root">
    <div class="st-bar">
      <nav class="st-crumbs" aria-label="Where you are"></nav>
      <div class="st-grouping" role="group" aria-label="Group the equations">
        ${GROUPINGS.map((g) => `<button type="button" class="seg" data-st-by="${g.id}">${esc(g.name)}</button>`).join("")}
        <select class="st-select" aria-label="Group the equations">${GROUPINGS.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
      </div>
    </div>
    <div class="st-body"></div>
  </div>`;
  const wrap = root.querySelector<HTMLElement>(".st-root")!;
  const bar = wrap.querySelector<HTMLElement>(".st-bar")!;
  const crumbs = wrap.querySelector<HTMLElement>(".st-crumbs")!;
  const select = wrap.querySelector<HTMLSelectElement>(".st-select")!;
  const body = wrap.querySelector<HTMLElement>(".st-body")!;

  function renderBar(): void {
    const g = group === null ? null : model().byId.get(group)!;
    crumbs.innerHTML = g
      ? `<button type="button" class="linklike st-home" data-st-home>All groups</button><span aria-hidden="true">›</span><span class="st-here" aria-current="page">${esc(g.name)}</span>`
      : `<span class="st-here" aria-current="page">All groups</span>`;
    for (const b of wrap.querySelectorAll<HTMLButtonElement>("[data-st-by]")) { const on = b.dataset.stBy === by; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    select.value = by;
  }

  // ---------- chips ----------
  function chip(f: Flow, extraCls = ""): string {
    const g = model().byId.get(f.id)!;
    const s = f.sub === undefined ? undefined : g.sub.find((x) => x.id === f.sub)!;
    return `<button type="button" class="st-chip${extraCls}" data-st-group="${esc(f.id)}"${s ? ` data-st-sub="${esc(s.id)}"` : ""}${g.colour ? ` style="--subj:${g.colour}"` : ""}>${esc(g.name)}${s ? ` › ${esc(s.name)}` : ""} (${f.n})</button>`;
  }
  function chipLine(label: string, flows: Flow[], max: number, expandable: boolean): string {
    if (!flows.length) return "";
    const rest = flows.length - max;
    const more = rest <= 0 ? "" : expandable
      ? `<button type="button" class="st-chip st-more" data-st-more>+${rest} more</button>${flows.slice(max).map((f) => chip(f, " st-extra")).join("")}`
      : `<span class="st-moretext">+${rest} more</span>`;
    return `<div class="st-chips"><span class="st-chiplabel">${label}:</span>${flows.slice(0, max).map((f) => chip(f)).join("")}${more}</div>`;
  }

  // ---------- level 0 ----------
  const overviewTitle = (): string => ({ theory: "Theories", subject: "Subjects", topic: "Topics", level: "Levels", quantity: "Main quantities", steps: "Steps from the start" })[by];

  /** One group as an entry of a list, with the groups it is linked to. */
  const groupItem = (g: Group): string => `<li class="st-gcard${g.colour ? " st-coloured" : ""}${g.apart === "outside" ? " st-apart" : ""}"${g.colour ? ` style="--subj:${g.colour}"` : ""}>
          <button type="button" class="st-gmain" data-st-group="${esc(g.id)}"><span class="st-gname">${esc(g.name)}</span><span class="st-gcount">${counts(g.entries)}</span></button>
          ${chipLine("Draws on", model().into.get(g.id)!, 4, false)}${chipLine("Leads on to", model().out.get(g.id)!, 4, false)}
        </li>`;
  const apartHead = `<h3 class="st-aparthead">Beside the theories</h3><p class="st-help">These equations rest on something other than a foundation, at least in part. Many are used in the theories above, but that does not make the theories follow from them, so no arrows are drawn.</p>`;

  function renderOverview(): void {
    const m = model();
    const near = m.groups.filter((g) => !g.apart), apart = m.groups.filter((g) => g.apart);
    const aside = apart.length ? `${apartHead}<ul class="st-cards">${apart.map(groupItem).join("")}</ul>` : "";
    const boxes = m.groups.length <= MAX_BOXES && root.clientWidth >= NARROW;
    const head = `<h2 class="st-title" tabindex="-1">${esc(overviewTitle())}</h2>`;
    if (!boxes) {
      body.innerHTML = `${head}<p class="st-help">Choose a group to open it. The numbers in brackets count the links between two groups.</p>
        <ul class="st-cards">${near.map(groupItem).join("")}</ul>${aside}`;
      return;
    }
    body.innerHTML = `${head}<p class="st-help">Choose a group to open it. An arrow runs down from a group to one that draws on it, and a number on an arrow counts the links. Two groups get one arrow at most, for the direction with more links${fewest > 1 ? ", and only where there are at least 2" : ""}. An arrow that would close a loop is left out. Faint arrows skip over a row. Point at a group to pick out its arrows.</p>
      <div class="st-scroll"><div class="st-overfit"><div class="st-over"><svg class="st-lines" aria-hidden="true"></svg>
      ${near.map((g) => {
        const names = (xs: Flow[]): string => xs.map((f) => `${m.byId.get(f.id)!.name} (${f.n})`).join(", ") || "nothing";
        return `<button type="button" class="st-box${g.colour ? " st-coloured" : ""}" data-st-group="${esc(g.id)}"${g.colour ? ` style="--subj:${g.colour}"` : ""} title="${esc(`Draws on: ${names(m.into.get(g.id)!)}. Leads on to: ${names(m.out.get(g.id)!)}.`)}">
          <span class="st-gname">${esc(g.name)}</span><span class="st-gcount">${num(g.entries.length, "equation")}</span><span class="st-gcount">${starts(g.entries)}</span></button>`;
      }).join("")}</div></div></div>${aside}`;
    layoutOverview();
  }

  function layoutOverview(): void {
    const over = body.querySelector<HTMLElement>(".st-over");
    if (!over) return;
    const fit = over.parentElement!, scroller = fit.parentElement!;
    const m = model();
    const els = new Map([...over.querySelectorAll<HTMLElement>(".st-box")].map((el) => [el.dataset.stGroup!, el]));
    const g = groupGraph(m, fewest);
    for (const el of els.values()) el.style.height = "";
    const rowH = new Map<number, number>();
    for (const [id, el] of els) rowH.set(g.layer.get(id)!, Math.max(rowH.get(g.layer.get(id)!) ?? 0, el.offsetHeight));
    const res = layered(m.groups.filter((x) => !x.apart).map((x) => ({ id: x.id, layer: g.layer.get(x.id)!, w: BOX_W, h: rowH.get(g.layer.get(x.id)!)! })), g.edges, { gap: 26, rowGap: 76 });
    for (const [id, el] of els) { el.style.left = `${res.pos[id].x}px`; el.style.top = `${res.pos[id].y}px`; el.style.height = `${rowH.get(g.layer.get(id)!)}px`; }
    // Keyboard order follows the picture.
    [...els].sort(([a], [b]) => res.pos[a].y - res.pos[b].y || res.pos[a].x - res.pos[b].x).forEach(([, el]) => over.appendChild(el));

    const svg = over.querySelector<SVGSVGElement>(".st-lines")!;
    svg.setAttribute("width", String(res.width));
    svg.setAttribute("height", String(res.height));
    const nOf = new Map(g.edges.map((e) => [`${e.from}>${e.to}`, e.n]));
    const most = Math.max(2, ...g.edges.map((e) => e.n));
    const drawn = res.paths.map((p) => ({ ...p, n: nOf.get(`${p.from}>${p.to}`)! })).sort((a, b) => a.n - b.n);
    svg.innerHTML = drawn.map((p) => {
      const w = 1 + 5 * Math.sqrt(p.n / most);
      const nums = p.d.match(/-?[\d.]+/g)!.map(Number);
      const x = nums[nums.length - 2], y = nums[nums.length - 1], half = 3 + w * 0.8;
      const skips = g.layer.get(p.to)! - g.layer.get(p.from)! > 1;
      return `<g class="st-edge${skips ? " st-skip" : ""}" data-a="${esc(p.from)}" data-b="${esc(p.to)}"><path class="st-line" d="${p.d}" style="stroke-width:${w.toFixed(1)}px"/><path class="st-head" d="M${x - half} ${y - 4} L${x} ${y + 6} L${x + half} ${y - 4} Z"/></g>`;
    }).join("");

    // Count labels: put each near the middle of its arrow, but only where it touches no box, label or other arrow.
    const paths = [...svg.querySelectorAll<SVGPathElement>(".st-line")];
    const samples = paths.map((el) => { const len = el.getTotalLength(); const pts: DOMPoint[] = []; for (let s = 0; s <= len; s += 4) pts.push(el.getPointAtLength(s)); return pts; });
    type R = { x: number; y: number; w: number; h: number };
    const taken: R[] = m.groups.filter((x) => !x.apart).map((x) => ({ x: res.pos[x.id].x, y: res.pos[x.id].y - 8, w: BOX_W, h: rowH.get(g.layer.get(x.id)!)! + 12 }));
    const hits = (a: R, b: R): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (let i = drawn.length - 1; i >= 0; i--) {
      const el = paths[i], len = el.getTotalLength(), text = String(drawn[i].n);
      const w = 7 * text.length + 8, h = 16;
      for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78, 0.15, 0.85]) {
        const pt = el.getPointAtLength(len * t);
        const r: R = { x: pt.x - w / 2, y: pt.y - h / 2, w, h };
        if (taken.some((o) => hits(r, o))) continue;
        if (samples.some((pts, j) => j !== i && pts.some((q) => q.x > r.x - 1 && q.x < r.x + w + 1 && q.y > r.y - 1 && q.y < r.y + h + 1))) continue;
        taken.push(r);
        const label = document.createElementNS(SVG_NS, "g");
        label.setAttribute("class", "st-num");
        label.innerHTML = `<rect x="${r.x}" y="${r.y}" width="${w}" height="${h}" rx="8"/><text x="${pt.x}" y="${pt.y + 4}">${text}</text>`;
        el.parentElement!.appendChild(label);
        break;
      }
    }

    over.style.width = `${res.width}px`;
    over.style.height = `${res.height}px`;
    const s = Math.min(1, Math.max(0.6, scroller.clientWidth / res.width));
    over.style.transform = `scale(${s})`;
    fit.style.width = `${res.width * s}px`;
    fit.style.height = `${res.height * s}px`;
  }

  function pickArrows(id: string | null): void {
    const over = body.querySelector<HTMLElement>(".st-over");
    if (!over) return;
    over.classList.toggle("st-picking", id !== null);
    for (const el of over.querySelectorAll<SVGGElement>(".st-edge")) el.classList.toggle("st-on", el.dataset.a === id || el.dataset.b === id);
  }

  // ---------- level 1 ----------
  function renderGroup(): void {
    const m = model(), g = m.byId.get(group!)!, v = view();
    body.innerHTML = `
      <header class="st-head${g.colour ? " st-coloured" : ""}"${g.colour ? ` style="--subj:${g.colour}"` : ""}>
        <h2 class="st-title" tabindex="-1">${esc(g.name)}</h2>
        <p class="st-gcount">${counts(g.entries)}</p>
        ${chipLine("Draws on", m.into.get(g.id)!, 4, true)}${chipLine("Leads on to", m.out.get(g.id)!, 4, true)}
      </header>
      ${g.sub.map((s) => `<details class="st-section" data-sub="${esc(s.id)}"${v.open.has(s.id) ? " open" : ""}>
        <summary><span class="st-sname">${esc(s.name)}</span> <span class="st-scount">${num(s.entries.length, "equation")}</span></summary>
        <div class="st-sbody"></div></details>`).join("")}`;
    for (const d of body.querySelectorAll<HTMLDetailsElement>(".st-section")) {
      if (d.open) fillSection(d);
      d.addEventListener("toggle", () => {
        if (!d.isConnected) return;
        const sub = d.dataset.sub!;
        if (d.open === view().open.has(sub)) return;
        if (d.open) { view().open.add(sub); fillSection(d); } else view().open.delete(sub);
        api.changed();
      });
    }
  }

  function elsewhere(e: MapEntry, inside: Set<string>): string {
    const a = e.from.filter((f) => !inside.has(f)).length;
    const b = data.children[e.id].filter((c) => !inside.has(c)).length;
    const parts = [a ? `${a} from elsewhere` : "", b ? `${b} ${b === 1 ? "leads" : "lead"} elsewhere` : ""].filter(Boolean);
    return parts.length ? `<span class="st-else">${parts.join(" · ")}</span>` : "";
  }

  /** Links into or out of one sub-group, counted by the group and sub-group at the other end. */
  function leaving(entries: MapEntry[], inside: Set<string>, dir: "from" | "to"): Flow[] {
    const m = model(), tally = new Map<string, Flow>();
    for (const e of entries) for (const o of dir === "from" ? e.from : data.children[e.id]) {
      if (inside.has(o)) continue;
      const id = m.groupOf.get(o)!, sub = m.subOf.get(o)!, key = `${id}|${sub}`;
      const f = tally.get(key) ?? { id, sub, n: 0 };
      f.n++;
      tally.set(key, f);
    }
    return [...tally.values()].sort((a, b) => b.n - a.n);
  }

  function fillSection(d: HTMLDetailsElement): void {
    const sub = d.dataset.sub!;
    const s = model().byId.get(group!)!.sub.find((x) => x.id === sub)!;
    const inside = new Set(s.entries.map((e) => e.id));
    const list = isList(sub);
    const card = (e: MapEntry): string => cardHtml(e, data, { tag: "button", extra: elsewhere(e, inside) });
    const parentName = (id: string): string => {
      const p = data.byId[id];
      return esc(p.name) + (inside.has(id) ? "" : ` (${esc(shortSubject(data, p))})`);
    };
    let content: string;
    if (list) {
      const depths = [...new Set(s.entries.map((e) => e.depth))].sort((a, b) => a - b);
      content = (!narrow && isLarge(sub) ? `<p class="st-help">This section is large, so it opens as a list. Its map is several screens wide.</p>` : "") + depths.map((dp) => `<h3 class="st-step">${esc(stepName(dp))}</h3><ul class="st-list">${s.entries.filter((e) => e.depth === dp).map((e) =>
        `<li>${card(e)}${e.from.length ? `<p class="st-from">From: ${e.from.map(parentName).join("; ")}</p>` : ""}</li>`).join("")}</ul>`).join("");
    } else {
      const drawn = linkedOnly(s.entries);
      const shown = new Set(drawn.map((e) => e.id));
      const alone = s.entries.filter((e) => !shown.has(e.id));
      content = (drawn.length ? `<p class="st-help">Each row is one step further from the starting points. A dashed line leads to a special case or an approximation.<span class="st-wide" hidden> Scroll sideways to see the whole map.</span></p>
        <div class="st-scroll st-mapscroll"><div class="st-map"><svg class="st-lines" aria-hidden="true"></svg>${drawn.map(card).join("")}</div></div>` : "")
        + (alone.length ? `<h3 class="st-step">Not linked to others in this section</h3><ul class="st-list">${alone.map((e) => `<li>${card(e)}</li>`).join("")}</ul>` : "");
    }
    const from = leaving(s.entries, inside, "from"), to = leaving(s.entries, inside, "to");
    d.querySelector<HTMLElement>(".st-sbody")!.innerHTML = `
      <div class="st-switch" role="group" aria-label="${esc(`How to show ${s.name}`)}">
        <button type="button" class="seg${list ? "" : " on"}" aria-pressed="${!list}" data-st-mode="map">Map</button>
        <button type="button" class="seg${list ? " on" : ""}" aria-pressed="${list}" data-st-mode="list">List</button>
      </div>${content}
      <div class="st-summary">${chipLine("Comes from", from, 6, true)}${chipLine("Leads on to", to, 6, true)}</div>`;
    fitFormulas(d.querySelectorAll(".pcard-formula"));
    if (!list) layoutMap(d, true);
  }

  /**
   * `layered` spreads unrelated cards far apart, so each linked family is laid out on its own and the families are
   * then slid together, row by row. An empty box of no width in every row keeps the rows of all families level.
   */
  function compactMap(entries: MapEntry[], rowH: Map<number, number>): { width: number; height: number; pos: Record<string, { x: number; y: number }>; layerTop: number[]; drawing: string } {
    const inside = new Map(entries.map((e) => [e.id, e]));
    const root_ = new Map(entries.map((e) => [e.id, e.id]));
    const find = (x: string): string => { while (root_.get(x) !== x) x = root_.get(x)!; return x; };
    for (const e of entries) for (const f of e.from) if (inside.has(f)) root_.set(find(f), find(e.id));
    const families = new Map<string, MapEntry[]>();
    for (const e of entries) { const k = find(e.id); const list = families.get(k); if (list) list.push(e); else families.set(k, [e]); }
    const depths = [...rowH.keys()].sort((a, b) => a - b);
    const right: number[] = depths.map(() => GUTTER - 16);
    const pos: Record<string, { x: number; y: number }> = {};
    let drawing = "", width = 0, height = 0, layerTop: number[] = [];
    for (const family of [...families.values()].sort((a, b) => b.length - a.length)) {
      const edges: LEdge[] = family.flatMap((e) => e.from.map((f) => ({ from: f, to: e.id, kind: isCase(e, f) ? "approx" : undefined })));
      const res = layered([
        ...family.map((e) => ({ id: e.id, layer: e.depth, w: CARD_W, h: rowH.get(e.depth)! })),
        ...depths.map((d) => ({ id: `row ${d}`, layer: d, w: 0, h: rowH.get(d)! })),
      ], edges, { gap: 16, rowGap: 56 });
      layerTop = res.layerTop;
      height = res.height;
      // How far left and right this family reaches in each row, counting the links that pass through.
      const lo = depths.map(() => Infinity), hi = depths.map(() => -Infinity);
      const reach = (row: number, x1: number, x2: number): void => { lo[row] = Math.min(lo[row], x1); hi[row] = Math.max(hi[row], x2); };
      for (const e of family) reach(depths.indexOf(e.depth), res.pos[e.id].x, res.pos[e.id].x + CARD_W);
      for (const p of res.paths) {
        const n = p.d.match(/-?[\d.]+/g)!.map(Number);
        for (let i = 0; i < n.length; i += 2) {
          const row = res.layerTop.findIndex((top, r) => n[i + 1] >= top - 6 && n[i + 1] <= res.layerBottom[r] + 6);
          if (row >= 0) reach(row, n[i] - 6, n[i] + 6);
        }
      }
      const shift = Math.max(...depths.map((_, r) => (lo[r] === Infinity ? -Infinity : right[r] + 16 - lo[r])));
      hi.forEach((x, r) => { if (x > -Infinity) right[r] = Math.max(right[r], x + shift); });
      for (const e of family) pos[e.id] = { x: res.pos[e.id].x + shift, y: res.pos[e.id].y };
      drawing += `<g transform="translate(${shift.toFixed(1)} 0)">${res.paths.map((p) => `<path class="st-line${p.kind === "approx" ? " st-approx" : ""}" d="${p.d}"/><path class="st-head" d="${p.head}"/>`).join("")}</g>`;
    }
    width = Math.max(...right) + 4;
    return { width, height, pos, layerTop, drawing };
  }

  /** Places the cards of an open map. `fresh` also sets the keyboard order and where a wide map opens. */
  function layoutMap(d: HTMLDetailsElement, fresh: boolean): void {
    const map = d.querySelector<HTMLElement>(".st-map");
    if (!map || !d.open) return;
    const s = model().byId.get(group!)!.sub.find((x) => x.id === d.dataset.sub)!;
    const els = new Map([...map.querySelectorAll<HTMLElement>(".pcard")].map((el) => [el.dataset.id!, el]));
    const drawn = s.entries.filter((e) => els.has(e.id));
    for (const el of els.values()) el.style.height = "";
    fitFormulas(map.querySelectorAll(".pcard-formula"));
    const rowH = new Map<number, number>();
    for (const e of drawn) rowH.set(e.depth, Math.max(rowH.get(e.depth) ?? 0, els.get(e.id)!.offsetHeight));
    const res = compactMap(drawn, rowH);
    for (const e of drawn) {
      const el = els.get(e.id)!;
      el.style.left = `${res.pos[e.id].x}px`;
      el.style.top = `${res.pos[e.id].y}px`;
      el.style.height = `${rowH.get(e.depth)}px`;
    }
    // Keyboard order follows the picture: row by row, left to right.
    const ordered = [...drawn].sort((a, b) => a.depth - b.depth || res.pos[a.id].x - res.pos[b.id].x);
    if (fresh) for (const e of ordered) map.appendChild(els.get(e.id)!);
    const depths = [...rowH.keys()].sort((a, b) => a - b);
    const svg = map.querySelector<SVGSVGElement>(".st-lines")!;
    svg.setAttribute("width", String(res.width));
    svg.setAttribute("height", String(res.height));
    svg.innerHTML = res.drawing + depths.map((dp, i) => {
        const words = stepName(dp).split(" ");
        const cut = Math.ceil(words.length / 2);
        const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")].filter(Boolean);
        return `<text class="st-rowname" x="0" y="${res.layerTop[i] + 16}">${lines.map((l, k) => `<tspan x="0" dy="${k ? 16 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
      }).join("");
    map.style.width = `${res.width}px`;
    map.style.height = `${res.height}px`;
    const scroller = map.parentElement!;
    const wide = res.width > scroller.clientWidth + 1;
    d.querySelector<HTMLElement>(".st-wide")!.hidden = !wide;
    // A wide map opens where its first row is in view, so that cards are in view rather than empty space.
    if (fresh && wide) {
      const xs = ordered.filter((e) => e.depth === depths[0]).map((e) => res.pos[e.id].x);
      const lo = Math.min(...xs), hi = Math.max(...xs) + CARD_W;
      // Stay at the left, with the row names, if any of that row is visible there.
      scroller.scrollLeft = lo + CARD_W <= scroller.clientWidth ? 0 : lo - GUTTER;
    }
  }

  // ---------- navigation ----------
  function render(): void {
    renderBar();
    if (group === null) renderOverview();
    else renderGroup();
  }

  function sectionEl(sub: string): HTMLDetailsElement | undefined {
    return [...body.querySelectorAll<HTMLDetailsElement>(".st-section")].find((d) => d.dataset.sub === sub);
  }

  function openGroup(id: string, sub?: string): void {
    focused = null;
    if (group === null) overviewScroll = root.scrollTop;
    const same = group === id;
    group = id;
    if (sub) view().open.add(sub);
    if (!same) { render(); root.scrollTop = 0; }
    const d = sub ? sectionEl(sub) : undefined;
    if (d) {
      if (!d.open) { d.open = true; fillSection(d); }
      root.scrollTop += d.getBoundingClientRect().top - root.getBoundingClientRect().top - bar.offsetHeight - 6;
      d.querySelector<HTMLElement>("summary")!.focus({ preventScroll: true });
    } else {
      root.scrollTop = 0;
      body.querySelector<HTMLElement>(".st-title")!.focus({ preventScroll: true });
    }
    api.changed();
  }

  function goHome(): void {
    const was = group;
    focused = null;
    group = null;
    render();
    root.scrollTop = overviewScroll;
    [...body.querySelectorAll<HTMLElement>("[data-st-group]")].find((el) => el.dataset.stGroup === was && !el.classList.contains("st-chip"))?.focus({ preventScroll: true });
    api.changed();
  }

  function setGrouping(id: GroupingId): void {
    if (id === by && group === null) return;
    focused = null;
    by = id;
    group = null;
    overviewScroll = 0;
    render();
    root.scrollTop = 0;
    api.changed();
  }

  wrap.addEventListener("click", (ev) => {
    const t = ev.target as HTMLElement;
    const card = t.closest<HTMLElement>(".pcard");
    if (card) { focused = card.dataset.id!; api.openEntry(focused); api.changed(); return; }
    const b = t.closest<HTMLElement>("button");
    if (!b) return;
    if (b.dataset.stBy) setGrouping(b.dataset.stBy as GroupingId);
    else if (b.hasAttribute("data-st-home")) goHome();
    else if (b.dataset.stGroup !== undefined) openGroup(b.dataset.stGroup, b.dataset.stSub);
    else if (b.hasAttribute("data-st-more")) {
      const line = b.parentElement!;
      line.classList.add("st-all");
      line.querySelector<HTMLElement>(".st-extra")?.focus();
      b.remove();
    } else if (b.dataset.stMode) {
      const d = b.closest<HTMLDetailsElement>(".st-section")!;
      const mode = b.dataset.stMode;
      view().list[d.dataset.sub!] = mode === "list";
      fillSection(d);
      d.querySelector<HTMLElement>(`[data-st-mode="${mode}"]`)!.focus({ preventScroll: true });
      api.changed();
    }
  });
  select.addEventListener("change", () => setGrouping(select.value as GroupingId));
  const boxId = (t: EventTarget | null): string | null => (t as HTMLElement | null)?.closest?.<HTMLElement>(".st-box")?.dataset.stGroup ?? null;
  body.addEventListener("pointerover", (ev) => { if (ev.pointerType === "mouse") pickArrows(boxId(ev.target)); });
  body.addEventListener("pointerleave", () => pickArrows(null));
  body.addEventListener("focusin", (ev) => pickArrows((ev.target as HTMLElement).matches(".st-box:focus-visible") ? boxId(ev.target) : null));

  function bringIntoView(el: HTMLElement): void {
    const scroller = el.closest<HTMLElement>(".st-mapscroll");
    if (scroller) {
      const a = el.getBoundingClientRect(), b = scroller.getBoundingClientRect();
      scroller.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
    }
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    root.scrollTop += a.top + a.height / 2 - (b.top + bar.offsetHeight + (b.height - bar.offsetHeight) / 2);
  }

  const onResize = (): void => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nowNarrow = root.clientWidth < NARROW;
      const flipped = nowNarrow !== narrow;
      narrow = nowNarrow;
      if (group === null || flipped) { const y = root.scrollTop; render(); root.scrollTop = y; }
      else for (const d of body.querySelectorAll<HTMLDetailsElement>(".st-section")) layoutMap(d, false);
    }, 150);
  };
  let width = root.clientWidth;
  const watch = new ResizeObserver(() => { if (root.clientWidth !== width) { width = root.clientWidth; onResize(); } });
  watch.observe(root);
  root.onscroll = () => { clearTimeout(scrollTimer); scrollTimer = window.setTimeout(() => api.changed(), 250); };

  // Restore, checking everything: what was saved may be stale or nonsense.
  const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Saved>;
  if (GROUPINGS.some((g) => g.id === s.by)) by = s.by!;
  if (typeof s.group === "string" && model().byId.has(s.group)) {
    group = s.group;
    const subs = new Set(model().byId.get(group)!.sub.map((x) => x.id));
    const v = view();
    if (Array.isArray(s.open)) v.open = new Set(s.open.filter((x) => subs.has(x)));
    if (s.list && typeof s.list === "object") for (const [k, on] of Object.entries(s.list)) if (subs.has(k) && typeof on === "boolean") v.list[k] = on;
  }
  render();
  const savedScroll = typeof s.scroll === "number" ? s.scroll : 0;
  root.scrollTop = savedScroll;

  // Card heights change when the fonts arrive, so measure once more.
  const fonts = (): void => {
    if (group === null) { layoutOverview(); return; }
    for (const d of body.querySelectorAll<HTMLDetailsElement>(".st-section[open]")) { fitFormulas(d.querySelectorAll(".pcard-formula")); layoutMap(d, false); }
    const el = focused === null || performance.now() > aimUntil ? null : body.querySelector<HTMLElement>(`.pcard[data-id="${CSS.escape(focused)}"]`);
    if (el) bringIntoView(el);
  };
  document.fonts.addEventListener("loadingdone", fonts);

  return {
    focus(id) {
      if (!has(data, id)) return;
      const m = model();
      const sub = m.subOf.get(id)!;
      group = m.groupOf.get(id)!;
      view().open.add(sub);
      render();
      const el = sectionEl(sub)!.querySelector<HTMLElement>(`.pcard[data-id="${CSS.escape(id)}"]`)!;
      focused = id;
      aimUntil = performance.now() + 3000;
      el.classList.add("focus");
      bringIntoView(el);
      el.focus({ preventScroll: true });
      api.changed();
    },
    current: () => focused,
    snapshot(): Saved {
      const v = group === null ? null : view();
      return { by, group, open: v ? [...v.open] : [], list: v ? { ...v.list } : {}, scroll: root.scrollTop };
    },
    destroy() {
      document.fonts.removeEventListener("loadingdone", fonts);
      watch.disconnect();
      root.onscroll = null;
      clearTimeout(resizeTimer);
      clearTimeout(scrollTimer);
    },
  };
}
