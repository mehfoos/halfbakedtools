// The map's "From the foundations" view: a radial tree. The foundations sit on the inmost ring, grouped by theory, with the starting
// principles beside them; each ring further out is one step on. What does not rest on these alone (definitions, measured laws, models and what is not
// connected yet) stands apart: after a wide gap, further out, with marks of its own. Which entry hangs under which is homesOf() in maplinks.ts.
// The tree is laid out once. Pan and zoom change one transform on the drawing; the names that keep a constant size are
// a small HTML layer on top, moved with it.
import type { MapData, MapEntry } from "./mapdata.ts";
import { ancestors, descendants, homesOf, isCase } from "./maplinks.ts";
import { esc, formulaHtml, has, kindTag, partOf, partsOf, seenBottom, sheetOpen, shortSubject, stepName, wheelGuard } from "./map-shared.ts";
import type { Api, Mounted } from "./map-shared.ts";
import { BAND_COLOURS, OUTSIDE, SHAPES_OF, standingHtml } from "./standing.ts";
import type { Band } from "./standing.ts";

type Pt = { x: number; y: number };
type Box = { l: number; t: number; r: number; b: number };
type Node = Pt & {
  e: MapEntry; band: Band; out: boolean; part: string; step: number; n: number; // out = it rests on something other than foundations and principles; n = how many entries rest on it
  base: number; high: number;            // radius of the mark at full size; height it asks for on its ring
  ring: number; angle: number;           // ring radius; angle clockwise from 12 o'clock
  need: number; main: Node | null; kids: Node[];
  laws: Set<string>;                     // the starting points it rests on, without the definitions (one of these holds itself)
  label: string; len: number;            // the cut name and its estimated length in world px
};
type Wedge = { id: string; name: string; short: string; colour: string; out: boolean; from: number; to: number };
type Tree = { nodes: Node[]; at: Record<string, Node>; rings: number[]; outRings: number[]; outer: number; wedges: Wedge[] };

// ---------- layout (pure) ----------
const ARC = 16, SPACING = 145, TYPE = 11;                // arc for one node, ring spacing, label size, in world px
const FEW = 60;                                          // a map this small can name every entry at once
const GAP = 0.37, SPLIT = 0.014;                         // angle kept free at the top, and between two groups
const ASIDE = 0.05, BREAK = 0.2, LEAST = 0.13;           // angle before the starting principles, before what stands apart, and the least of any group
const WHOLE = 2 * Math.PI;

const polar = (angle: number, r: number): Pt => ({ x: Math.sin(angle) * r, y: -Math.cos(angle) * r });

export function buildTree(data: MapData): Tree {
  const topicOrder = data.subjects.flatMap((s) => s.topics.map((t) => t.id)), subjOrder = data.subjects.map((s) => s.id);
  const at: Record<string, Node> = {}, homes = homesOf(data), parts = partsOf(data);
  const nodes = [...data.entries].sort((a, b) => a.depth - b.depth).map((e): Node => {
    const n = descendants(data, e.id).size, home = homes[e.id];
    const band = home.sort, out = band !== "foundation" && band !== "principle";
    const base = Math.min(21, 4 + 1.6 * Math.sqrt(n)), main = home.up ? at[home.up] : null;
    const most = Math.min(24, Math.floor((SPACING - base - 15) / (TYPE * 0.46)));
    const label = e.name.length > most ? e.name.slice(0, most - 1).trimEnd() + "…" : e.name;
    const laws = new Set<string>(home.up || band === "definition" ? [] : [e.id]);
    if (home.up || band !== "definition") for (const f of e.from) for (const l of at[f].laws) laws.add(l);
    const node: Node = { e, band, out, part: partOf(data, home), step: home.steps, n, base, high: Math.max(ARC, 2 * base + 5), ring: 0, angle: 0, need: 0, main, kids: [], laws, label, len: label.length * TYPE * 0.46, x: 0, y: 0 };
    at[e.id] = node;
    main?.kids.push(node);
    return node;
  });
  const place = (a: Node, b: Node): number => subjOrder.indexOf(a.e.subject) - subjOrder.indexOf(b.e.subject) || topicOrder.indexOf(a.e.topic) - topicOrder.indexOf(b.e.topic) || b.n - a.n;
  for (const n of nodes) n.kids.sort(place);
  const few = nodes.length <= FEW, off = few ? 1.5 : 2.5;     // off = how many rings further out the groups that stand apart start
  const starts = nodes.filter((n) => !n.main).sort(place), deepest = (out: boolean): number => Math.max(-1, ...nodes.filter((n) => n.out === out).map((n) => n.step));
  // Clockwise from the top: the theories, the principles and, after the break, the other groups, small ones first, so that their names have room at the side.
  const filled = parts.map((p) => ({ ...p, starts: starts.filter((n) => n.part === p.id) })).filter((p) => p.starts.length), apart = filled.filter((p) => p.starts[0].out);
  const shown = [...filled.filter((p) => !p.starts[0].out), ...apart.reverse()];
  const before = (i: number): number => { const [a, b] = [shown[i - 1]?.starts[0], shown[i].starts[0]]; return !a ? 0 : b.out && !a.out ? BREAK : a.band !== b.band && b.band === "principle" ? ASIDE : SPLIT; };
  const room = WHOLE - GAP - shown.reduce((s, _, i) => s + before(i), 0);
  const ringOf = (n: Node, r0: number): number => r0 + (n.step + (n.out ? off : 0)) * SPACING;
  const asked = (l: Node[]): number => Math.max(LEAST, l.reduce((s, n) => s + n.need, 0));
  // The smallest inmost ring at which every node gets its arc.
  const ask = (r0: number): number => {
    for (let i = nodes.length - 1; i >= 0; i--) { const n = nodes[i]; n.need = Math.max(n.high / ringOf(n, r0), n.kids.reduce((s, c) => s + c.need, 0)) * (few && !n.main && n.out ? 0.55 : 1); }
    return shown.reduce((s, p) => s + asked(p.starts), 0);
  };
  // It never gets so small that the count in the middle has no room when the whole map is in view. In a map that names every entry,
  // the names of the starting points go in the middle and the others outside, so the middle is wide.
  let lo = (few && deepest(false) ? 4.4 : 1.6) * SPACING, hi = 12000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (ask(mid) > room) lo = mid; else hi = mid; }
  const r0 = Math.ceil(hi / 10) * 10, slack = room / ask(r0);
  const set = (n: Node, from: number, width: number): void => {
    n.ring = ringOf(n, r0); n.angle = from + width / 2;
    Object.assign(n, polar(n.angle, n.ring));
    const sum = n.kids.reduce((s, c) => s + c.need, 0);
    let a = from;
    for (const c of n.kids) { const w = (c.need / sum) * width; set(c, a, w); a += w; }
  };
  let a = GAP / 2;
  const wedges = shown.map((s, i): Wedge => {
    const out = s.starts[0].out, sum = s.starts.reduce((t, n) => t + n.need, 0), width = asked(s.starts) * slack;
    a += before(i);
    const from = a;
    for (const n of s.starts) { const w = (n.need / sum) * width; set(n, a, w); a += w; }
    return { id: s.id, name: s.name, short: s.short, colour: s.colour, out, from, to: a };
  });
  const ringsTo = (last: number, first: number): number[] => Array.from({ length: last + 1 }, (_, d) => first + d * SPACING);
  const rings = ringsTo(deepest(false), r0), outRings = ringsTo(deepest(true), r0 + off * SPACING);
  return { nodes, at, rings, outRings, outer: Math.max(...rings, ...outRings) + 60, wedges };
}

const n1 = (v: number): string => v.toFixed(1);
const xy = (p: Pt): string => `${n1(p.x)} ${n1(p.y)}`;
/** A tree link, leaving and arriving along the radius. */
const treeLink = (a: Node, b: Node): string => {
  const mid = (a.ring + b.ring) / 2;
  return `M${xy(a)}C${xy(polar(a.angle, mid))} ${xy(polar(b.angle, mid))} ${xy(b)}`;
};
/** Any other link: a bow that leans towards the middle, more so the further round it has to go. */
const otherLink = (a: Node, b: Node): string => {
  let turn = b.angle - a.angle;
  if (turn > Math.PI) turn -= WHOLE; else if (turn < -Math.PI) turn += WHOLE;
  const pull = Math.max(0.12, 1 - Math.abs(turn) / 2.2), r = ((a.ring + b.ring) / 2) * pull;
  return `M${xy(a)}Q${xy(polar(a.angle + turn / 2, r))} ${xy(b)}`;
};
const sector = (w: Wedge, r1: number, r2: number): string => {
  const big = w.to - w.from > Math.PI ? 1 : 0;
  return `M${xy(polar(w.from, r1))}L${xy(polar(w.from, r2))}A${r2} ${r2} 0 ${big} 1 ${xy(polar(w.to, r2))}L${xy(polar(w.to, r1))}A${r1} ${r1} 0 ${big} 0 ${xy(polar(w.from, r1))}Z`;
};
const arc = (w: { from: number; to: number }, r: number): string => `M${xy(polar(w.from, r))}A${r} ${r} 0 ${w.to - w.from > Math.PI ? 1 : 0} 1 ${xy(polar(w.to, r))}`;
const clash = (a: Box, b: Box, pad = 0): boolean => a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad;

// ---------- the view ----------
const K_MAX = 2.4, LABELS_AT = 8 / TYPE;                 // names along the radius show once they are 8 px high
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
/** "Gauss's law (Maxwell's first equation)" is "Maxwell's first equation" where there is little room, since Gauss's law stands beside it. */
const shorter = (name: string): string => /\((Maxwell's [^)]+)\)/.exec(name)?.[1] ?? name;
const restOn = (n: number): string => (n === 1 ? "1 rests on it" : `${n} rest on it`);

export function mount(root: HTMLElement, data: MapData, api: Api, saved?: unknown): Mounted {
  const s = (saved && typeof saved === "object" ? saved : {}) as { ticked?: unknown; selected?: unknown; others?: unknown; panel?: unknown; k?: unknown; x?: unknown; y?: unknown };
  const tree = buildTree(data), { nodes, at } = tree;
  const few = nodes.length <= FEW, tiny = nodes.length <= 14;   // tiny: every name fits a phone, and has room for its formula on a wider screen
  const starts = nodes.filter((n) => !n.main), used = [...starts].sort((a, b) => b.n - a.n);
  const laws = used.filter((n) => n.band !== "definition"), rest = nodes.filter((n) => n.main);
  const founds = data.theories.flatMap((t) => t.equations.map((id) => at[id])), principles = data.principles.equations.map((id) => at[id]), firsts = [...founds, ...principles];
  const linked = tree.wedges.filter((w) => !w.out), apart = tree.wedges.filter((w) => w.out), round = { from: 0, to: linked.at(-1)!.to };
  const onDefs = rest.filter((n) => !n.laws.size).length;
  const others = nodes.flatMap((n) => n.e.from.filter((f) => f !== n.main?.e.id).map((f) => ({ a: at[f], b: n })));

  const asideAt = apart.length ? (apart[0].from + apart.at(-1)!.to) / 2 : 0, asideR = tree.outRings[0] ?? 0;

  const narrow = matchMedia("(max-width: 700px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const isLaw = (id: unknown): id is string => typeof id === "string" && has(data, id) && !at[id].main && at[id].band !== "definition";
  let ticked = new Set<string>(Array.isArray(s.ticked) ? s.ticked.filter(isLaw) : []);
  let selected: string | null = has(data, s.selected) ? s.selected : null;
  let showOthers = s.others === true, panelOpen = typeof s.panel === "boolean" ? s.panel : !narrow.matches;
  let up = new Set<string>(), down = new Set<string>();

  const colour = new Map(partsOf(data).map((p) => [p.id, p.colour]));
  const markOf = (band: Band, start: boolean, fill: string, more = ""): string => `<g class="rt-node${start && (band === "foundation" || band === "principle") ? " rt-first" : ""}${band === "gap" ? " rt-gap" : ""}"${more}><path class="rt-shape" d="${SHAPES_OF[band]}" fill="${fill}"/></g>`;
  const mark = (n: Node): string => markOf(n.band, !n.main, colour.get(n.part)!);
  const label = (n: Node): string => {
    const deg = (n.angle * 180) / Math.PI - 90, left = Math.sin(n.angle) < 0, off = n.base + 5;
    return `<text class="rt-label" transform="translate(${xy(n)}) rotate(${n1(left ? deg + 180 : deg)})" x="${n1(left ? -off : off)}" dy="0.32em"${left ? ` text-anchor="end"` : ""}>${esc(n.label)}</text>`;
  };
  /** The equations of a theory that are parts of one statement share one count. */
  const amount = (n: Node): { n: number; words: string } => {
    const t = data.theories.find((x) => x.joint && x.equations.includes(n.e.id));
    if (!t) return { n: n.n, words: restOn(n.n) };
    const under = new Set(t.equations.flatMap((id) => [...descendants(data, id)]).filter((id) => !t.equations.includes(id))).size;
    return { n: under, words: `${under} rest on the ${t.equations.length === 2 ? "two" : t.equations.length}` };
  };
  const row = (n: Node, tick: boolean): string => `<li class="rt-row">${tick ? `<label class="rt-tick"><input type="checkbox" data-tick="${n.e.id}" aria-label="Tick ${esc(n.e.name)}"></label>` : ""}`
    + `<button type="button" class="rt-pick" data-pick="${n.e.id}"><span class="rt-pick-name">${esc(n.e.name)}</span><span class="rt-pick-sub">${esc(shortSubject(data, n.e))}</span>${rest.length ? `<span class="rt-pick-n">${amount(n).words}</span>` : ""}${rest.length ? `<i style="width:${n1((amount(n).n / Math.max(1, used[0].n)) * 100)}%"></i>` : ""}</button></li>`;
  const key = (cls: string, words: string, always = true): string => `<li${always ? "" : ` class="rt-untick"`}><svg viewBox="-14 -9 28 18" width="28" height="18" aria-hidden="true">${cls}</svg><span>${words}</span></li>`;
  const line = (cls: string): string => `<path class="rt-link ${cls}" d="M-13 0H13"/>`;
  const dot = (cls: string, r: number, extra = ""): string => `<g class="rt-node ${cls}" transform="scale(${r})"><circle class="rt-shape" r="1" fill="#d9d9d9"/>${extra}</g>`;
  const markKey = (band: Band, start: boolean, words: string): string => key(markOf(band, start, band === "foundation" ? "#d9d9d9" : BAND_COLOURS[band], ` transform="scale(${start ? 6 : 4.5})"`), words);
  const holds = (band: Band): boolean => nodes.some((n) => n.band === band);
  const groupRows = (w: Wedge, of: Node[], extra = ""): string => `<h3 class="rt-theory" style="--subj:${w.colour}"><label><input type="checkbox" data-theory="${w.id}">${esc(w.name)}</label></h3>${extra}<ul>${of.map((n) => row(n, true)).join("")}</ul>`;

  root.innerHTML = `<div class="rt-root">
    <section class="rt-panel" id="rt-panel" aria-label="Foundations">
      <div class="rt-head"><h2>Foundations</h2><button type="button" class="rt-close" data-panel="close" aria-label="Close the foundations panel">×</button></div>
      <p class="rt-intro">${plural(founds.length, "equation", "equations")} of ${data.theories.length} theories. Tick some to see how far they reach${holds("definition") ? "; definitions are counted as given" : ""}.</p>
      <div class="rt-quick" role="group" aria-label="Tick several at once"><button type="button" class="seg" data-ticks="all" aria-pressed="false">All ${founds.length}</button><button type="button" class="seg" data-ticks="none">None</button></div>
      <p class="rt-reach" role="status"></p>
      <div class="rt-lists${starts.length > 8 ? " rt-long" : ""}">${linked.map((w) => groupRows(w, firsts.filter((n) => n.part === w.id), w.id === data.principles.id ? `<p class="rt-note">Not foundations: laws that the sources take as given. <a href="${esc(api.tool)}principles/">Why they stand apart</a></p>` : "")).join("")}
        ${apart.length ? `<p class="rt-note rt-apart">Not from the foundations alone:</p>` : ""}
        ${[...apart].reverse().map((w) => { const of = used.filter((n) => n.part === w.id); return `<details class="rt-defs"><summary>${esc(w.name)} (${of.length})</summary><p>${esc(OUTSIDE.find((o) => o.id === w.id)!.text)}</p><ul>${of.map((n) => row(n, w.id !== "definition")).join("")}</ul></details>`; }).join("")}</div>
      <details class="rt-about"><summary>About this view</summary>
        <p>The foundations are in the middle, and each ring is one step further from them, by the shortest way. The colour shows the theory.</p>
        ${apart.length ? `<p>What rests on anything else as well stands apart, past the wide gap and further out: its place says nothing about how deep it is.</p>` : ""}
        <p>An entry that rests on several others is drawn under one of them, and "Other links" shows the rest. So this is a web drawn as a tree, not a true tree.</p>
        <p>Which equations count as foundations is this tool's own choice. <a href="${esc(api.tool)}methods/#foundations">How they were chosen</a>.</p></details>
    </section>
    <div class="rt-map">
      <div class="rt-view" tabindex="0" role="group" aria-label="Map of all the entries, growing outwards from the starting points. Arrow keys move, plus and minus zoom, 0 shows the whole map, Escape clears the selection. The foundations panel lists the starting points.">
        <svg class="rt-svg" aria-hidden="true"><g class="rt-world">
          <g class="rt-sectors">${tree.wedges.map((w) => `<path d="${sector(w, (w.out ? tree.outRings : tree.rings)[0] - (w.out ? 30 : 0), tree.outer)}" fill="${w.colour}"/>`).join("")}</g>
          <g class="rt-rings">${tree.rings.map((r) => `<path d="${arc(round, r)}"/>`).join("")}${apart.length ? tree.outRings.map((r) => `<path class="rt-ring-out" d="${arc({ from: apart[0].from, to: apart.at(-1)!.to }, r)}"/>`).join("") : ""}</g>
          <g class="rt-arcs">${tree.wedges.map((w) => `<path class="rt-arc-edge${w.out ? " rt-arc-out" : ""}" d="${arc(w, tree.outer)}"/><path class="rt-arc${w.out ? " rt-arc-out" : ""}" stroke="${w.colour}" d="${arc(w, tree.outer)}"/>`).join("")}</g>
          <g class="rt-links"></g><g class="rt-nodes">${nodes.map(mark).join("")}</g><g class="rt-halos"></g><g class="rt-labels">${nodes.map(label).join("")}</g>
        </g><g class="rt-leads"></g></svg>
        <div class="rt-over" aria-hidden="true"><div class="rt-centre"><b>${founds.length}</b><span>foundations</span><i>and ${principles.length} starting principles</i></div>${apart.length ? `<div class="rt-aside">Not from<br>these alone</div>` : ""}
          ${tree.rings.map((_, d) => `<div class="rt-ringname" data-ring="${d}"></div>`).join("")}
          ${tree.wedges.map((w) => `<div class="rt-subject"><span class="rt-full">${esc(w.name)}</span><span class="rt-short">${esc(w.short)}</span></div>`).join("")}
          <div class="rt-names"></div><div class="rt-tip" hidden></div></div>
      </div>
      <div class="rt-tools"><button type="button" class="seg rt-open" data-panel="open" aria-controls="rt-panel">Foundations</button>
        <div class="rt-zoom"><button type="button" class="seg" data-zoom="out" aria-label="Zoom out">−</button><button type="button" class="seg" data-zoom="in" aria-label="Zoom in">+</button><button type="button" class="seg" data-zoom="fit">Whole map</button></div>
        <label class="rt-others"${others.length ? "" : " hidden"}><input type="checkbox"${showOthers ? " checked" : ""}> Other links (${others.length})</label></div>
      <div class="rt-foot"><div class="rt-where" hidden></div><details class="rt-legend"${root.clientWidth < 1500 ? "" : " open"}><summary>What the marks mean</summary><ul>
        ${markKey("foundation", true, "Foundation")}${holds("principle") ? markKey("principle", true, "Starting principle") : ""}
        ${rest.length ? key(dot("", 4.5), "Rests on foundations alone", false) : ""}
        ${OUTSIDE.filter((o) => holds(o.id)).map((o) => markKey(o.id, false, o.name)).join("")}${rest.length ? key("", "Larger: more rests on it") : ""}
        ${key(line(""), "Solid: link in the tree")}${key(line("rt-approx"), "Dashed: special case or approximation")}${key(line("rt-other"), "Dotted: other link")}</ul>
        <ul class="rt-tickkey">${key(dot("rt-first", 5, `<circle class="rt-ring2" r="1.6"/>`), "Ticked")}${key(dot("", 5), "Full strength: reached")}${key(dot("rt-s-part", 5), "Hollow: needs more laws")}${key(dot("rt-s-off", 5), "Faint: not reached")}</ul></details></div>
      <div class="mp-low"><div class="rt-bar" role="status" hidden></div></div>
    </div></div>`;
  const q = <T extends Element>(sel: string): T => root.querySelector<T>(sel)!;
  const el = q<HTMLElement>(".rt-root"), view = q<HTMLElement>(".rt-view"), worldEl = q<SVGGElement>(".rt-world"), panel = q<HTMLElement>(".rt-panel"), tools = q<HTMLElement>(".rt-tools"),
    bar = q<HTMLElement>(".rt-bar"), where = q<HTMLElement>(".rt-where"), linksEl = q<SVGGElement>(".rt-links"), halosEl = q<SVGGElement>(".rt-halos"), leadsEl = q<SVGGElement>(".rt-leads"),
    namesEl = q<HTMLElement>(".rt-names"), tip = q<HTMLElement>(".rt-tip"), centreEl = q<HTMLElement>(".rt-centre"), asideEl = root.querySelector<HTMLElement>(".rt-aside"), reachEl = q<HTMLElement>(".rt-reach"), foot = q<HTMLElement>(".rt-foot");
  const nodeEls = [...root.querySelectorAll<SVGGElement>(".rt-nodes > g")], labelEls = [...root.querySelectorAll<SVGTextElement>(".rt-labels > text")];
  const ringEls = [...root.querySelectorAll<HTMLElement>(".rt-ringname")], subjectEls = [...root.querySelectorAll<HTMLElement>(".rt-subject")];
  const tickEls = [...root.querySelectorAll<HTMLInputElement>("[data-tick]")], theoryEls = [...root.querySelectorAll<HTMLInputElement>("[data-theory]")];

  /** Whether the names along the radius show. A small map uses the other kind, which keep their size, at every zoom. */
  const along = (): boolean => !few && k >= LABELS_AT;
  let vw = 1, vh = 1, rect = view.getBoundingClientRect();
  let k = 0.2, tx = 0, ty = 0, fitK = 0.2, fitAt: Pt = { x: 0, y: 0 }, sizeK = 0;
  let raf = 0, anim = 0, settleT = 0;
  let subjectWidths: number[] = [], subjectHeights: number[] = [], short = false;
  let names: { n: Node; el: HTMLElement; dx: number; dy: number; w: number; h: number; lead: boolean }[] = [];

  const measure = (): void => { rect = view.getBoundingClientRect(); vw = Math.max(1, rect.width); vh = Math.max(1, rect.height); };
  /** The scale and centre at which the whole drawing, with its subject names, fits what the controls leave free. */
  const limits = (): void => {
    const phone = narrow.matches, top = phone ? tools.offsetTop + tools.offsetHeight : 0, bottom = !phone || panelOpen ? 0 : bar.hidden ? 42 : bar.offsetHeight + 12;
    const mx = phone ? 58 : Math.min(130, vw * 0.14), my = phone ? 24 : 44;
    fitK = Math.max(0.02, Math.min((vw - 2 * mx) / (2 * tree.outer), (vh - top - bottom - 2 * my) / (2 * tree.outer)));
    // On a laptop the drawing sits a little to the right, clear of the controls and the legend in the left corners.
    const spare = vw / 2 - mx - tree.outer * fitK;
    fitAt = { x: phone ? 0 : -Math.min(62, Math.max(0, spare)) / fitK, y: (bottom - top) / 2 / fitK };
  };
  const clampK = (v: number): number => Math.min(K_MAX, Math.max(fitK * 0.8, v));
  const centre = (): Pt => ({ x: (vw / 2 - tx) / k, y: (vh / 2 - ty) / k });
  /** Puts world point p at the middle of the stage, keeping some of the drawing in view. */
  const place = (p: Pt, scale: number): void => {
    k = clampK(scale);
    const far = Math.hypot(p.x, p.y), f = Math.min(1, tree.outer / (far || 1));
    tx = vw / 2 - p.x * f * k; ty = vh / 2 - p.y * f * k;
  };
  const screen = (p: Pt): Pt => ({ x: p.x * k + tx, y: p.y * k + ty });

  // ---------- drawing the current pan and zoom ----------
  /** Radius of a mark on the screen at scale z. Small marks have a floor, a higher one for starting points and the highest for foundations and principles. */
  const radius = (n: Node, z: number): number => {
    const f = narrow.matches && z < 0.2 ? 0.8 : 1;
    if (!n.main && !n.out) return Math.max(n.base * 1.15 * z, f * (3 + 0.3 * Math.sqrt(n.n)));
    if (!n.main) return Math.max(n.base * z, f * (1.9 + 0.2 * Math.sqrt(n.n)));
    return Math.max(n.base * z, f * (1.8 + 0.06 * Math.sqrt(n.n)));
  };
  const shown = (n: Node): number => radius(n, sizeK) / sizeK;       // its present radius in world px
  /** Marks are resized when the zoom crosses a step, not on every frame. */
  const resize = (): void => {
    const z = Math.pow(1.22, Math.round(Math.log(k) / Math.log(1.22)));
    if (z === sizeK) return;
    sizeK = z;
    nodes.forEach((n, i) => nodeEls[i].setAttribute("transform", `translate(${xy(n)}) scale(${shown(n).toFixed(2)})`));
    el.classList.toggle("rt-far", z < 0.42);
    drawHalos();
  };
  const move = (e: HTMLElement, x: number, y: number, ax: number, ay: number): void => { e.style.transform = `translate(${n1(x)}px,${n1(y)}px) translate(${n1(ax)}%,${n1(ay)}%)`; };
  const apply = (): void => {
    raf = 0;
    worldEl.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(5)})`);
    resize();
    el.classList.toggle("rt-near", along());
    const nowShort = narrow.matches && k < fitK * 1.6;
    if (nowShort !== short || !subjectWidths.length) { short = nowShort; el.classList.toggle("rt-shorts", short); subjectWidths = subjectEls.map((e) => e.offsetWidth); subjectHeights = subjectEls.map((e) => e.offsetHeight); }
    el.classList.toggle("rt-tiny", tree.rings[0] * k < 58);
    const big = Math.min(1.8, Math.max(1, k / fitK));
    centreEl.style.fontSize = `${n1((narrow.matches ? 11.5 : 15) * big)}px`;
    move(centreEl, tx, ty, -50, -50);
    if (asideEl) {     // inside the groups that stand apart, facing them
      asideEl.hidden = asideR * k < 135 || k > fitK * 3;
      const p = polar(asideAt, asideR * k - 12);
      move(asideEl, tx + p.x, ty + p.y, 50 * -Math.sin(asideAt) - 50, 50 * Math.cos(asideAt) - 50);
    }
    const fits = (d: number): boolean => tree.rings[d] * GAP * k > stepName(d).length * 4.8 + 5, inWords = [1, 2, 3].every((d) => !tree.rings[d] || fits(d)), each = tree.rings.length > 1 && (tree.rings[1] - tree.rings[0]) * k < 11 ? 2 : 1;
    tree.rings.forEach((r, d) => {
      // Where the rings are too close for a line of words each, every second one is named.
      const text = inWords ? (d % each === 0 && (d || fits(d)) ? stepName(d) : "") : r * GAP * k > 11 && SPACING * k > 9.5 ? String(d) : "";
      if (ringEls[d].textContent !== text) ringEls[d].textContent = text;
      move(ringEls[d], tx, ty - r * k, -50, -50);
    });
    let last: Box | undefined;
    tree.wedges.forEach((w, i) => {
      const a = (w.from + w.to) / 2, p = polar(a, tree.outer * k + 8 + (narrow.matches ? 3 : 13) * Math.abs(Math.sin(2 * a)));
      // On a phone a name beside the drawing may run into the edge: it is held inside.
      const wide = subjectWidths[i], x = tx + p.x + wide * (0.5 * Math.sin(a) - 0.5), held = k < fitK * 1.6 ? Math.max(2, Math.min(vw - wide - 2, x)) : x;
      // Two narrow groups side by side at the bottom: the second name goes below the first.
      const high = subjectHeights[i], top = ty + p.y - high * (0.5 + 0.5 * Math.cos(a)), hit = last && Math.cos(a) < 0 && clash({ l: held, t: top, r: held + wide, b: top + high }, last, 2) ? last.b + 2 - top : 0;
      last = { l: held, t: top + hit, r: held + wide, b: top + hit + high };
      move(subjectEls[i], held, ty + p.y + hit, 0, -50 - 50 * Math.cos(a));
    });
    placeNames();
    tip.hidden = true;
    el.classList.add("rt-moving");
    clearTimeout(settleT);
    settleT = window.setTimeout(settle, 140);
  };
  const draw = (): void => { if (!raf) raf = requestAnimationFrame(apply); };
  const settle = (): void => {
    settleT = 0;
    if (pointers.size || anim) { settleT = window.setTimeout(settle, 140); return; }
    el.classList.remove("rt-moving");
    chooseNames();
    const c = centre(), r = Math.hypot(c.x, c.y), a = (Math.atan2(c.x, -c.y) + WHOLE) % WHOLE;
    const w = k > fitK * 1.6 && r > tree.rings[0] - SPACING / 2 ? tree.wedges.find((x) => a >= x.from && a <= x.to) : undefined;
    where.hidden = !w;
    where.textContent = w ? `In view: ${w.name}` : "";
    api.changed();
  };
  const placeNames = (): void => {
    let leads = "";
    for (const m of names) {
      const p = screen(m.n), x = p.x + m.dx, y = p.y + m.dy;
      m.el.style.transform = `translate(${n1(x)}px,${n1(y)}px)`;
      if (m.lead) { const { w, h } = m; leads += `<path d="M${xy(p)}L${xy({ x: Math.min(x + w, Math.max(x, p.x)), y: Math.min(y + h, Math.max(y, p.y)) })}"/>`; }
    }
    leadsEl.innerHTML = leads;
  };
  /** Constant-size names for the most-used starting points in view (for every entry if there are few), while the names on the map are too small to read. */
  const chooseNames = (): void => {
    names = [];
    if (along()) { namesEl.innerHTML = ""; leadsEl.innerHTML = ""; return; }
    let want = firsts;
    if (few) want = [...used, ...[...rest].sort((a, b) => b.n - a.n)];
    if (selected) want = [at[selected], ...(few ? nodes.filter((n) => up.has(n.e.id) || down.has(n.e.id)) : used.filter((n) => up.has(n.e.id)))];
    else if (ticked.size) want = [...laws.filter((n) => ticked.has(n.e.id)), ...(few ? rest.filter((n) => reachOf(n) === "reach") : [])];
    // With the drawer open on a phone the names are in the list just below.
    const most = narrow.matches ? (panelOpen ? 0 : tiny ? 14 : few ? 9 : 6) : few ? FEW : 16;
    const seen = want.filter((n) => { const p = screen(n); return p.x > 4 && p.y > 4 && p.x < vw - 4 && p.y < vh - 4; }).slice(0, most);
    namesEl.innerHTML = seen.map((n) => `<div class="rt-name ${n.main || n.out ? "" : "rt-name-first"}${n.e.id === selected ? " rt-name-sel" : ""}" data-name="${n.e.id}">${esc(few ? shorter(n.e.name) : n.e.name)}${tiny && !narrow.matches ? `<span class="rt-name-formula">${formulaHtml(n.e)}</span>` : ""}</div>`).join("");
    const base = view.getBoundingClientRect();
    const boxOf = (e: Element): Box => { const b = e.getBoundingClientRect(); return { l: b.left - base.left, t: b.top - base.top, r: b.right - base.left, b: b.bottom - base.top }; };
    const taken: Box[] = [boxOf(centreEl), ...ringEls.filter((e) => e.textContent).map(boxOf), ...subjectEls.map(boxOf), boxOf(tools), boxOf(foot), ...(bar.hidden ? [] : [boxOf(bar)]), ...(asideEl && !asideEl.hidden ? [boxOf(asideEl)] : [])];
    const near = starts.map((n) => ({ n, p: screen(n), r: radius(n, k) })).filter(({ p }) => p.x > -20 && p.y > -20 && p.x < vw + 20 && p.y < vh + 20);
    const apart = (b: Box, p: Pt, r: number): number => Math.hypot(Math.max(b.l - p.x, p.x - b.r, 0), Math.max(b.t - p.y, p.y - b.b, 0)) - r;
    const sizes = [...namesEl.children].map((e) => ({ el: e as HTMLElement, w: (e as HTMLElement).offsetWidth, h: (e as HTMLElement).offsetHeight }));
    const inner = tree.rings[0] * k, dots = seen.map(screen), dear = narrow.matches ? 6 : 8, marks = nodes.map(screen).filter((p) => p.x > 0 && p.y > 0 && p.x < vw && p.y < vh);
    seen.forEach((n, i) => {
      const p = dots[i], { el: e, w, h } = sizes[i], r = radius(n, k) + 4;
      let best: { l: number; t: number; cost: number; far: number } | undefined;
      // Tried in turn round the mark, nearest first. The middle of the drawing is empty, so names go there if they can.
      for (const far of [0, 12, 24, 38, 54, 72, 92]) for (let j = 0; j < 16; j++) {
        const a = (j / 16) * WHOLE, d = polar(a, r + far), l = p.x + d.x - w / 2 + (Math.sin(a) * w) / 2, t = p.y + d.y - h / 2 - (Math.cos(a) * h) / 2;
        const b: Box = { l, t, r: l + w, b: t + h };
        if (b.l < 3 || b.t < 3 || b.r > vw - 3 || b.b > vh - 3 || taken.some((x) => clash(b, x, 2)) || dots.some((x, m) => m !== i && x.x > b.l - 3 && x.x < b.r + 3 && x.y > b.t - 3 && x.y < b.b + 3)) continue;
        // Without a line to its mark, a name must be nearer to that mark than to any other starting point.
        const own = apart(b, p, r - 4);
        if (own < 0.5 || (!far && near.some((o) => o.n !== n && apart(b, o.p, o.r) < own + 2.5))) continue;
        const reach = Math.max(...[[b.l, b.t], [b.r, b.t], [b.l, b.b], [b.r, b.b]].map(([x, y]) => Math.hypot(x - tx, y - ty)));
        const mid = Math.hypot((b.l + b.r) / 2 - tx, (b.t + b.b) / 2 - ty), astray = few && (n.main || n.out) ? Math.max(0, n.ring * k + 10 - mid) : Math.max(0, Math.min(70, reach - inner));
        const cost = far * (narrow.matches ? 2 : 1) + astray * 0.4 + marks.reduce((m, x) => m + (x.x > b.l - 2 && x.x < b.r + 2 && x.y > b.t - 2 && x.y < b.b + 2 ? dear : 0), 0);
        if (!best || cost < best.cost) best = { l, t, cost, far };
      }
      if (!best) { e.remove(); return; }
      taken.push({ l: best.l, t: best.t, r: best.l + w, b: best.t + h });
      names.push({ n, el: e, dx: best.l - p.x, dy: best.t - p.y, w, h, lead: best.far > 0 });
    });
    placeNames();
  };

  // ---------- moving ----------
  const stop = (): void => { cancelAnimationFrame(anim); anim = 0; };
  /** Moves to a new centre and scale. The centre follows 1/k, which keeps the fixed point of a zoom fixed throughout. */
  const go = (to: Pt, scale: number, animate = true): void => {
    stop();
    const from = centre(), k0 = k;
    place(to, scale);
    const end = centre(), k1 = k;
    if (!animate || calm.matches) { draw(); return; }
    place(from, k0);
    const t0 = performance.now(), ms = 380;
    const step = (now: number): void => {
      const t = Math.min(1, Math.max(0, (now - t0) / ms)), u = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      const kk = k0 * Math.pow(k1 / k0, u), v = Math.abs(k1 / k0 - 1) < 0.01 ? u : (1 / kk - 1 / k0) / (1 / k1 - 1 / k0);
      place({ x: from.x + (end.x - from.x) * v, y: from.y + (end.y - from.y) * v }, kk);
      anim = t < 1 ? requestAnimationFrame(step) : 0;
      if (raf) cancelAnimationFrame(raf);
      apply();
    };
    anim = requestAnimationFrame(step);
  };
  const fitAll = (animate = true): void => go(fitAt, fitK, animate);
  const zoomAt = (px: number, py: number, factor: number, animate = false): void => {
    const z = clampK(k * factor), wx = (px - tx) / k, wy = (py - ty) / k;
    const to = { x: wx + (vw / 2 - px) / z, y: wy + (vh / 2 - py) / z };
    if (animate) go(to, z); else { stop(); place(to, z); draw(); }
  };
  const pan = (dx: number, dy: number): void => { stop(); const c = centre(); place({ x: c.x - dx / k, y: c.y - dy / k }, k); draw(); };

  // ---------- links, marks and the reach of the ticked laws ----------
  type Reach = "reach" | "part" | "off";
  const reachOf = (n: Node): Reach => {
    let inside = 0;
    for (const l of n.laws) if (ticked.has(l)) inside++;
    return inside === n.laws.size ? "reach" : inside ? "part" : "off";
  };
  const drawLinks = (): void => {
    const paths = new Map<string, string>();
    const add = (tone: string, a: Node, b: Node): void => {
      const isTree = b.main === a, cls = `${tone} ${isCase(b.e, a.e.id) ? "rt-approx" : isTree ? "" : "rt-other"}`;
      paths.set(cls, (paths.get(cls) ?? "") + (isTree ? treeLink(a, b) : otherLink(a, b)));
    };
    const all = [...rest.map((b) => ({ a: b.main!, b })), ...others];
    for (const { a, b } of all) {
      const isTree = b.main === a;
      if (selected) {
        const inUp = (b.e.id === selected || up.has(b.e.id)), inDown = a.e.id === selected || down.has(a.e.id);
        if (inUp) add("rt-l3 rt-up", a, b); else if (inDown) add("rt-l2 rt-down", a, b); else if (isTree || showOthers) add("rt-l0 rt-off", a, b);
      } else if (isTree || showOthers) {
        const r = ticked.size ? reachOf(b) : "";
        add(r === "reach" ? "rt-l2 rt-reached" : r === "part" ? "rt-l1 rt-partly" : r === "off" ? "rt-l0 rt-off" : isTree ? "rt-l1" : "rt-l2 rt-extra", a, b);
      }
    }
    linksEl.innerHTML = [...paths].sort(([a], [b]) => (a < b ? -1 : 1)).map(([cls, d]) => `<path class="rt-link ${cls}" d="${d}"/>`).join("");
  };
  function drawHalos(): void {
    if (!sizeK) return;                 // resize() comes first and calls this again
    let h = "";
    for (const id of ticked) if (id !== selected) { const n = at[id]; h += `<circle class="rt-ring2${selected && !up.has(id) && !down.has(id) ? " rt-dim" : ""}" cx="${n1(n.x)}" cy="${n1(n.y)}" r="${n1(shown(n) + 3.5 / sizeK)}"/>`; }
    if (selected) { const n = at[selected]; h += `<circle class="rt-halo" cx="${n1(n.x)}" cy="${n1(n.y)}" r="${n1(shown(n) + 4 / sizeK)}"/>`; }
    halosEl.innerHTML = h;
  }
  /** Redraws everything that depends on the selection, the ticks and the "Other links" box. */
  const paint = (): void => {
    up = selected ? ancestors(data, selected) : new Set(); down = selected ? descendants(data, selected) : new Set();
    let x = 0, y = 0, z = 0;
    nodes.forEach((n, i) => {
      const id = n.e.id, r = reachOf(n);
      if (n.main) { if (r === "reach") x++; else if (r === "part") y++; else z++; }
      const state = selected ? (id === selected ? "sel" : up.has(id) ? "up" : down.has(id) ? "down" : "off") : ticked.size ? r : "";
      const cls = ["sel", "up", "down", "off", "reach", "part"];
      for (const g of [nodeEls[i], labelEls[i]]) for (const c of cls) g.classList.toggle("rt-s-" + c, c === state);
    });
    drawLinks(); drawHalos();
    el.classList.toggle("rt-ticking", ticked.size > 0 && !selected);
    reachEl.innerHTML = ticked.size
      ? `<b>${x} of the ${rest.length}</b> entries that are not starting points follow from the ${ticked.size === 1 ? "one ticked equation" : `${ticked.size} ticked equations`}${holds("definition") ? " and the definitions" : ""}${onDefs ? `: ${onDefs} from definitions alone and <b>${x - onDefs}</b> that need a ticked one` : ""}. A further <b>${y}</b> also ${y === 1 ? "needs" : "need"} a law that is not ticked. <b>${z}</b> ${z === 1 ? "does" : "do"} not rest on what is ticked.`
      : !rest.length ? "Choose Key laws above the map to see what follows from them." : `<b>${rest.filter((n) => n.band === "foundation").length} of the ${rest.length}</b> entries that are not starting points rest on foundations alone, and ${rest.filter((n) => n.band === "principle").length} on a starting principle.${onDefs ? ` ${onDefs} follow from definitions alone.` : ""}`;
    for (const t of tickEls) t.checked = ticked.has(t.dataset.tick!);
    for (const t of theoryEls) { const of = firsts.filter((n) => n.part === t.dataset.theory), n = of.filter((x) => ticked.has(x.e.id)).length; t.checked = n === of.length; t.indeterminate = n > 0 && n < of.length; }
    const all = ticked.size === founds.length && founds.every((n) => ticked.has(n.e.id)), allButton = q<HTMLElement>('[data-ticks="all"]');
    allButton.classList.toggle("on", all); allButton.setAttribute("aria-pressed", String(all));
    for (const b of panel.querySelectorAll<HTMLElement>("[data-pick]")) b.classList.toggle("on", b.dataset.pick === selected);
    bar.hidden = !selected;
    el.classList.toggle("rt-has-sel", !!selected);
    if (selected) {
      const e = data.byId[selected], ends = [...up].filter((id) => !at[id].main).length;
      bar.innerHTML = `<div class="rt-bar-text"><span class="rt-bar-top"><b>${esc(e.name)}</b>${kindTag(e)}${standingHtml(e.standing, e.tag.label)}<span class="rt-bar-formula">${formulaHtml(e)}</span></span>
        <span class="rt-bar-line"><span>${up.size ? `<i class="rt-key-up"></i>Rests on ${plural(up.size, "entry", "entries")}, ${ends} of them ${ends === 1 ? "a starting point" : "starting points"}.` : e.standing === "gap" ? "What it rests on is not in this set, or has not been found yet." : "A starting point: it rests on nothing else here."}</span> <span>${down.size ? `<i class="rt-key-down"></i>${down.size === 1 ? "1 entry rests" : `${down.size} entries rest`} on it.` : "Nothing rests on it."}</span></span></div>
        <div class="rt-bar-go"><button type="button" class="btn" data-details>Details</button><button type="button" class="btn btn-quiet" data-clear>Clear</button></div>`;
    }
    chooseNames();
  };
  const choose = (id: string | null, reveal = true): void => {
    const c0 = centre(), whole = narrow.matches && Math.abs(k / fitK - 1) < 0.01 && Math.hypot(c0.x - fitAt.x, c0.y - fitAt.y) * k < 2;
    selected = id;
    paint();
    if (narrow.matches) limits();       // the bar takes room from the whole map on a phone
    if (whole) fitAll(reveal);
    else if (id && reveal) {
      // Moves the map only when the chosen mark is hidden, for example behind the bar.
      const p = screen(at[id]), r = view.getBoundingClientRect(), low = seenBottom(r) - r.top - bar.offsetHeight - 40, high = tools.offsetTop + tools.offsetHeight + 16;
      const dx = Math.max(0, 40 - p.x) || Math.min(0, vw - 40 - p.x), dy = Math.max(0, (narrow.matches || p.x < tools.offsetWidth + 20 ? high : 20) - p.y) || Math.min(0, low - p.y);
      if (dx || dy) { const c = centre(); go({ x: c.x - dx / k, y: c.y - dy / k }, k); }
    }
    api.changed();
  };
  const tick = (ids: string[]): void => { ticked = new Set(ids.filter(isLaw)); selected = null; paint(); api.changed(); };
  const setPanel = (open: boolean): void => {
    panelOpen = open;
    el.classList.toggle("rt-panel-open", open);
    q(".rt-open").setAttribute("aria-expanded", String(open));
    api.changed();
  };

  // ---------- gestures ----------
  const pointers = new Map<number, Pt>();
  let press: { x: number; y: number; target: Element; touch: boolean } | null = null, moved = false, lastTap = { t: 0, x: 0, y: 0 };
  const local = (ev: PointerEvent | WheelEvent): Pt => ({ x: ev.clientX - rect.left, y: ev.clientY - rect.top });
  /** The entry at a point of the stage: the nearest mark within reach, or a name written along the radius. */
  const find = (p: Pt, reach: number): Node | null => {
    let best: Node | null = null, least = reach;
    const w = { x: (p.x - tx) / k, y: (p.y - ty) / k };
    for (const n of nodes) {
      const dx = w.x - n.x, dy = w.y - n.y;
      let d = Math.hypot(dx, dy) * k - radius(n, sizeK);
      if (along()) {
        const out = dx * Math.sin(n.angle) - dy * Math.cos(n.angle), side = Math.abs(dx * Math.cos(n.angle) + dy * Math.sin(n.angle));
        if (out > 0 && out < n.base + 5 + n.len && side < ARC / 2) d = Math.min(d, side * k * 0.2);
      }
      if (d < least) { least = d; best = n; }
    }
    return best;
  };
  const onDown = (ev: PointerEvent): void => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (!pointers.size) rect = view.getBoundingClientRect();
    stop();
    tip.hidden = true;
    pointers.set(ev.pointerId, local(ev));
    try { view.setPointerCapture(ev.pointerId); } catch { /* synthetic pointers cannot be captured */ }
    if (pointers.size === 1) { press = { ...local(ev), target: ev.target as Element, touch: ev.pointerType !== "mouse" }; moved = false; } else moved = true;
  };
  const hover = (ev: PointerEvent): void => {
    if (ev.pointerType !== "mouse" || anim) return;
    const p = local(ev), named = (ev.target as Element).closest<HTMLElement>("[data-name]"), n = named ? null : find(p, 6);
    view.classList.toggle("rt-over-node", !!(n || named));
    tip.hidden = !n || along();
    if (tip.hidden || !n) return;
    if (tip.textContent !== n.e.name) tip.textContent = n.e.name;
    const c = screen(n);
    tip.style.transform = `translate(${n1(Math.max(4, Math.min(vw - tip.offsetWidth - 4, c.x - tip.offsetWidth / 2)))}px,${n1(c.y > 40 ? c.y - tip.offsetHeight - 10 : c.y + 14)}px)`;
  };
  const onMove = (ev: PointerEvent): void => {
    const was = pointers.get(ev.pointerId);
    if (!was) { if (!pointers.size) hover(ev); return; }
    const now = local(ev);
    if (pointers.size === 1) {
      if (!moved && press && Math.hypot(now.x - press.x, now.y - press.y) < 6) return;
      moved = true;
      pointers.set(ev.pointerId, now);
      pan(now.x - was.x, now.y - was.y);
    } else if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== ev.pointerId)![1];
      const d0 = Math.hypot(was.x - other.x, was.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y);
      pointers.set(ev.pointerId, now);
      pan((now.x - was.x) / 2, (now.y - was.y) / 2);
      if (d0 > 4 && d1 > 4) zoomAt((now.x + other.x) / 2, (now.y + other.y) / 2, d1 / d0);
    }
  };
  const tap = (p: Pt, target: Element, touch: boolean): void => {
    const t = performance.now(), again = t - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30;
    lastTap = { t: again ? 0 : t, x: p.x, y: p.y };
    if (again) { zoomAt(p.x, p.y, 1.8, true); return; }
    const id = target.closest<HTMLElement>("[data-name]")?.dataset.name ?? find(p, touch ? 18 : 8)?.e.id ?? null;
    if (id !== selected) choose(id);
  };
  const onUp = (ev: PointerEvent): void => {
    if (!pointers.delete(ev.pointerId)) return;
    if (!pointers.size && !moved && press && ev.type === "pointerup") { tap(press, press.target, press.touch); view.focus({ preventScroll: true }); }
    if (!pointers.size) press = null;
  };
  const wheel = wheelGuard(view);
  const onWheel = (ev: WheelEvent): void => {
    if (!wheel.mine(ev)) return;
    ev.preventDefault();
    rect = view.getBoundingClientRect();
    const dy = Math.max(-240, Math.min(240, ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 200 : 1)));
    const p = local(ev);
    zoomAt(p.x, p.y, Math.exp(-dy * (ev.ctrlKey ? 0.01 : 0.0016)));
  };
  const onKey = (ev: KeyboardEvent): void => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const step = 90, moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[ev.key]) pan(...moves[ev.key]);
    else if (ev.key === "+" || ev.key === "=") zoomAt(vw / 2, vh / 2, 1.3, true);
    else if (ev.key === "-" || ev.key === "_") zoomAt(vw / 2, vh / 2, 1 / 1.3, true);
    else if (ev.key === "0") fitAll();
    else return;
    ev.preventDefault();
  };
  // Escape clears the selection, unless it is closing the details sheet. This runs before the page's own handler.
  const onEscape = (ev: KeyboardEvent): void => {
    if (ev.key === "Escape" && selected && !sheetOpen()) { ev.preventDefault(); choose(null); view.focus({ preventScroll: true }); }
  };
  view.addEventListener("pointerdown", onDown);
  view.addEventListener("pointermove", onMove);
  view.addEventListener("pointerup", onUp);
  view.addEventListener("pointercancel", onUp);
  view.addEventListener("pointerleave", () => { tip.hidden = true; });
  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("keydown", onKey);
  const unscroll = (): void => { root.scrollTop = 0; root.scrollLeft = 0; };
  root.addEventListener("scroll", unscroll);
  tools.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    if (b.dataset.panel) { setPanel(!panelOpen); if (panelOpen) q<HTMLElement>(".rt-close").focus({ preventScroll: true }); }
    else if (b.dataset.zoom === "fit") fitAll();
    else if (b.dataset.zoom) zoomAt(vw / 2, vh / 2, b.dataset.zoom === "in" ? 1.5 : 1 / 1.5, true);
  });
  q<HTMLInputElement>(".rt-others input").addEventListener("change", (ev) => { showOthers = (ev.target as HTMLInputElement).checked; drawLinks(); api.changed(); });
  panel.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    if (b.dataset.panel) { setPanel(false); q<HTMLElement>(".rt-open").focus({ preventScroll: true }); }
    else if (b.dataset.ticks) tick(b.dataset.ticks === "all" ? founds.map((n) => n.e.id) : []);
    else if (b.dataset.pick) {
      if (narrow.matches) { setPanel(false); onResize(); view.focus({ preventScroll: true }); }
      choose(b.dataset.pick);
    }
  });
  panel.addEventListener("change", (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.dataset.tick) tick(t.checked ? [...ticked, t.dataset.tick] : [...ticked].filter((id) => id !== t.dataset.tick));
    else if (t.dataset.theory) { const of = firsts.filter((n) => n.part === t.dataset.theory).map((n) => n.e.id); tick([...[...ticked].filter((id) => !of.includes(id)), ...(t.checked ? of : [])]); }
  });
  bar.addEventListener("click", (ev) => {
    const t = ev.target as Element;
    if (t.closest("[data-details]") && selected) api.openEntry(selected);
    else if (t.closest("[data-clear]")) { choose(null); view.focus({ preventScroll: true }); }
  });
  window.addEventListener("keydown", onEscape, true);

  const onResize = (): void => {
    const c = centre(), fitted = Math.abs(k / fitK - 1) < 0.01, oldW = vw, oldH = vh;
    measure();
    if (vw === oldW && vh === oldH) return;
    limits();
    sizeK = 0;
    if (fitted) fitAll(false); else go(c, k, false);
  };
  const watch = new ResizeObserver(onResize);

  el.classList.toggle("rt-panel-open", panelOpen);
  q(".rt-open").setAttribute("aria-expanded", String(panelOpen));
  measure(); limits();
  if (typeof s.k === "number" && typeof s.x === "number" && typeof s.y === "number" && [s.k, s.x, s.y].every(Number.isFinite)) place({ x: s.x, y: s.y }, s.k);
  else place(fitAt, fitK);
  apply(); paint();
  watch.observe(view);
  // Names are placed by their measured size, so they are placed again once the typeface is in.
  let gone = false;
  void document.fonts.ready.then(() => { if (!gone) { subjectWidths = []; apply(); chooseNames(); } });

  const mounted: Mounted = {
    focus(id) {
      if (!has(data, id)) return;
      if (narrow.matches && panelOpen) setPanel(false);
      measure(); limits();
      choose(id, false);
      if (few) { fitAll(false); apply(); return; }       // every name can be read with the whole map in view
      const n = at[id], z = 1.35, p = polar(n.angle, n.ring + (n.base + n.len) / 2);
      go({ x: p.x, y: p.y + bar.offsetHeight / 2 / z }, z, false);
      if (raf) cancelAnimationFrame(raf);
      apply();
    },
    current: () => selected,
    /** x and y are the world point in the middle of the stage, so the place survives a change of window size. */
    snapshot() { const c = centre(); return { ticked: [...ticked], selected, others: showOthers, panel: panelOpen, k, x: c.x, y: c.y }; },
    destroy() {
      gone = true;
      stop(); cancelAnimationFrame(raf); clearTimeout(settleT); watch.disconnect(); wheel.destroy();
      window.removeEventListener("keydown", onEscape, true); root.removeEventListener("scroll", unscroll);
    },
  };
  return mounted;
}
