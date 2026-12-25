// The map's "Atlas" view: every entry on one large plane. Zooming out turns cards into named groups with arrows between
// them; zooming in shows names, then full cards. The world is laid out once for each grouping; pan and zoom only change a
// transform. Only the cards in or near the view are on the page; one drawing of plain boxes stands in for the rest.
import type { MapData, MapEntry } from "./mapdata.ts";
import { ancestors, descendants } from "./maplinks.ts";
import { GROUPINGS, cardHtml, esc, fitFormulas, formulaHtml, groupsFor, has, seenBottom, sheetOpen, wheelGuard } from "./map-shared.ts";
import type { Api, Group, GroupingId, Mounted } from "./map-shared.ts";

type Rect = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };
type Band = "far" | "mid" | "near";
type SubBox = Rect & { name: string; cols: number; entries: MapEntry[] };
type Region = Rect & { group: Group; subs: SubBox[] };
export type World = { w: number; h: number; gut: number; regions: Region[]; cards: Record<string, Rect>; regionOf: Record<string, number>; subOf: Record<string, string> };

// ---------- layout (pure) ----------
const CW = 210, CH = 96, GAP = 12;                     // one card and the gap between cards, in world px
const SPAD = 14, SHEAD = 56, SGAP = 22;                // a sub-group's box
const RPAD = 26, RHEAD = 100;                          // a region
const GUTTER = 80;                                     // between regions
type Placed = { i: number; shape: number } & Rect;
type Shape = { w: number; h: number; cols?: number; rows?: Placed[] };

/** Fills rows in order. Each item takes its narrowest shape no taller than rowH; a row is as tall as its tallest item. */
function pack(items: Shape[][], maxW: number, rowH: number, gap: number): { w: number; h: number; placed: Placed[] } {
  const placed: Placed[] = [];
  let x = 0, y = 0, tall = 0, wide = 0, row: Placed[] = [];
  const close = (): void => { for (const p of row) p.h = tall; y += tall + gap; x = 0; tall = 0; row = []; };
  items.forEach((shapes, i) => {
    let shape = shapes.findIndex((s) => s.h <= rowH);
    if (shape < 0) shape = shapes.length - 1;
    const s = shapes[shape];
    if (row.length && x + s.w > maxW) close();
    const p = { i, shape, x, y, w: s.w, h: s.h };
    placed.push(p); row.push(p);
    x += s.w + gap; tall = Math.max(tall, s.h); wide = Math.max(wide, x - gap);
  });
  if (row.length) close();
  return { w: wide, h: y - gap, placed };
}
/** Narrow and tall first, wide and low last; shapes that are beaten on both counts are dropped. */
function pareto(shapes: Shape[]): Shape[] {
  const out: Shape[] = [];
  for (const s of [...shapes].sort((a, b) => a.w - b.w || a.h - b.h)) if (!out.length || s.h < out[out.length - 1].h) out.push(s);
  return out;
}
const subShapes = (n: number): Shape[] => {
  const out: Shape[] = [];
  for (let c = n > 1 ? 2 : 1; c <= Math.min(n, Math.max(9, Math.ceil(1.6 * Math.sqrt(n)))); c++) out.push({ cols: c, w: 2 * SPAD + c * (CW + GAP) - GAP, h: SHEAD + SPAD + Math.ceil(n / c) * (CH + GAP) - GAP });
  return pareto(out);
};
function regionShapes(g: Group, minW: number, minH: number): Shape[] {
  const items = g.sub.map((s) => subShapes(s.entries.length)), out: Shape[] = [];
  const side = Math.sqrt(g.entries.length), wide = Math.max(20, 2 * side), tall = Math.max(9, 1.4 * side);
  for (let c = 1; c <= wide; c += Math.ceil(wide / 40)) for (let r = 1; r <= tall; r += Math.ceil(tall / 20)) {
    const p = pack(items, c * (CW + GAP) + 2 * SPAD, SHEAD + SPAD + r * (CH + GAP), SGAP);
    out.push({ w: Math.max(minW, p.w + 2 * RPAD), h: Math.max(minH, p.h + RHEAD + RPAD), rows: p.placed });
  }
  return pareto(out);
}
/** The arrangement that shows largest in a view of vw x vh. */
export function buildWorld(groups: Group[], vw: number, vh: number): World {
  const area = groups.reduce((s, g) => s + g.entries.length, 0) * CW * CH * 2.1, tallest = Math.max(6000, 1.2 * Math.sqrt(area));
  let k = Math.sqrt((vw * vh) / area);
  let best: { p: ReturnType<typeof pack>; shapes: Shape[][]; gut: number; k: number } | undefined;
  for (let pass = 0; pass < 2; pass++) {
    // Small groups still need room for their name when the whole world is in view.
    const gut = Math.min(300, Math.max(GUTTER, (vw < 500 ? 14 : 18) / k));
    const shapes = groups.map((g) => regionShapes(g, 96 / k, 58 / k));
    best = undefined;
    for (let h = 500; h <= tallest; h += tallest / 55) for (let i = 0; i < 26; i++) {
      const w = (vw / k) * (0.6 + i * 0.04);
      const p = pack(shapes, w, h, gut);
      const fit = Math.min(vw / (p.w + 1.5 * gut), vh / (p.h + 1.5 * gut));
      if (!best || fit > best.k) best = { p, shapes, gut, k: fit };
    }
    k = best!.k;
  }
  const b = best!, regions: Region[] = [], cards: World["cards"] = {}, regionOf: World["regionOf"] = {}, subOf: World["subOf"] = {};
  // Rows are stretched to one width, so the edges line up.
  const rows = new Map<number, Placed[]>();
  for (const p of b.p.placed) rows.set(p.y, [...(rows.get(p.y) ?? []), p]);
  for (const row of rows.values()) {
    const last = row[row.length - 1], extra = (b.p.w - (last.x + last.w)) / row.length;
    row.forEach((p, j) => { p.x += extra * j; p.w += extra; });
  }
  for (const p of b.p.placed) {
    const g = groups[p.i];
    const subs = b.shapes[p.i][p.shape].rows!.map((q): SubBox => {
      const s = g.sub[q.i], cols = subShapes(s.entries.length)[q.shape].cols!;
      const box = { x: p.x + RPAD + q.x, y: p.y + RHEAD + q.y, w: q.w, h: q.h, name: s.name, cols, entries: s.entries };
      s.entries.forEach((e, n) => {
        cards[e.id] = { x: box.x + SPAD + (n % cols) * (CW + GAP), y: box.y + SHEAD + Math.floor(n / cols) * (CH + GAP), w: CW, h: CH };
        regionOf[e.id] = p.i; subOf[e.id] = s.name;
      });
      return box;
    });
    regions.push({ x: p.x, y: p.y, w: p.w, h: p.h, group: g, subs });
  }
  return { w: b.p.w, h: b.p.h, gut: b.gut, regions, cards, regionOf, subOf };
}

/** Largest type size (up to max) at which words fit a box; an estimate from the typeface's average letter width. */
function fitType(text: string, w: number, h: number, max: number, spareLines = 0): number {
  const words = text.split(" ");
  for (let s = max; s > 8; s *= 0.96) {
    let lines = 1, len = 0, ok = true;
    for (const word of words) {
      if (word.length * s * 0.56 > w) { ok = false; break; }
      if (len && (len + 1 + word.length) * s * 0.52 > w) { lines++; len = word.length; } else len += (len ? 1 : 0) + word.length;
    }
    if (ok && (lines + spareLines) * s * 1.12 <= h) return s;
  }
  return 8;
}

const n1 = (v: number): string => v.toFixed(1);
/** A link between two cards: from an edge of the parent to the facing edge of the child, with an arrowhead there. */
function link(a: Rect, b: Rect, shift: number, head: number): { d: string; head: string } {
  let x1 = a.x + a.w / 2, y1 = a.y + a.h / 2, x2 = b.x + b.w / 2, y2 = b.y + b.h / 2, dx = 0, dy = 0;
  if (Math.abs(b.y - a.y) < 1) { dx = b.x > a.x ? 1 : -1; x1 += (dx * a.w) / 2; x2 -= (dx * b.w) / 2; y1 += shift / 2; y2 += shift / 2; }
  else { dy = b.y > a.y ? 1 : -1; y1 += (dy * a.h) / 2; y2 -= (dy * b.h) / 2; x2 += shift; }
  const bend = Math.min(160, Math.max(4, Math.abs(dx ? x2 - x1 : y2 - y1) * 0.4)), w = head * 0.55;
  return {
    d: `M${n1(x1)} ${n1(y1)}C${n1(x1 + dx * bend)} ${n1(y1 + dy * bend)} ${n1(x2 - dx * bend)} ${n1(y2 - dy * bend)} ${n1(x2)} ${n1(y2)}`,
    head: `M${n1(x2)} ${n1(y2)}L${n1(x2 - dx * head - dy * w)} ${n1(y2 - dy * head - dx * w)}L${n1(x2 - dx * head + dy * w)} ${n1(y2 - dy * head + dx * w)}Z`,
  };
}

const inside = (p: Pt, r: Rect, pad = 0): boolean => p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
const steps = (pts: Pt[], by: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / by)); for (let j = 0; j < n; j++) out.push({ x: p.x + ((q.x - p.x) * j) / n, y: p.y + ((q.y - p.y) * j) / n }); }
  out.push(pts[pts.length - 1]);
  return out;
};
/** The shortest way from one region to another that stays in the gutters. `lane` shifts it sideways, so arrows can share a gutter. */
function route(world: World, a: Region, b: Region, lane: number): Pt[] {
  const half = world.gut / 2, tops = [...new Set(world.regions.map((r) => r.y))];
  const rows = tops.map((y) => world.regions.filter((r) => r.y === y).sort((p, q) => p.x - q.x));
  const ia = tops.indexOf(a.y), ib = tops.indexOf(b.y);
  if (ia === ib && Math.abs(rows[ia].indexOf(a) - rows[ib].indexOf(b)) === 1) {
    const y = a.y + a.h * 0.5 + lane * 5, right = b.x > a.x;
    return [{ x: right ? a.x + a.w : a.x, y }, { x: right ? b.x : b.x + b.w, y }];
  }
  if (Math.abs(ia - ib) === 1) {
    const l = Math.max(a.x, b.x), r = Math.min(a.x + a.w, b.x + b.w), x = (l + r) / 2 + lane * 5;
    if (x > l + half * 0.7 && x < r - half * 0.7) return [{ x, y: ib > ia ? a.y + a.h : a.y }, { x, y: ib > ia ? b.y : b.y + b.h }];
  }
  // Level gutters are numbered 0 (above the first row) to rows.length (below the last); upright ones join two of them.
  const level = (j: number): number => (j < rows.length ? tops[j] - half : world.h + half) + lane;
  const upright = rows.map((row) => [-half, ...row.map((r) => r.x + r.w + half)].map((x) => x + lane));
  const port = (r: Region, to: Region): number => Math.min(r.x + r.w - half, Math.max(r.x + half, to.x + to.w / 2)) + lane;
  const xa = port(a, b), xb = port(b, a);
  const xs = tops.concat(0).map((_, j) => [...new Set([...(upright[j - 1] ?? []), ...(upright[j] ?? []), ...(j === ia || j === ia + 1 ? [xa] : []), ...(j === ib || j === ib + 1 ? [xb] : [])])].sort((p, q) => p - q));
  type Node = { j: number; x: number; cost: number; prev?: Node; done?: boolean };
  const nodes = new Map<string, Node>();
  xs.forEach((l, j) => l.forEach((x) => nodes.set(`${j}|${x}`, { j, x, cost: Infinity })));
  const outer = (j: number): number => (j === 0 || j === rows.length ? 1.6 : 1);    // the outside edges are a last resort
  for (const j of [ia, ia + 1]) nodes.get(`${j}|${xa}`)!.cost = half;
  let end: Node | undefined;
  for (;;) {
    let n: Node | undefined;
    for (const m of nodes.values()) if (!m.done && m.cost < (n?.cost ?? Infinity)) n = m;
    if (!n) break;
    n.done = true;
    if (n.x === xb && (n.j === ib || n.j === ib + 1)) { end = n; break; }
    const at = xs[n.j].indexOf(n.x), next: [number, number, number][] = [];
    for (const i of [at - 1, at + 1]) if (xs[n.j][i] !== undefined) next.push([n.j, xs[n.j][i], Math.abs(xs[n.j][i] - n.x) * outer(n.j)]);
    if (upright[n.j]?.includes(n.x)) next.push([n.j + 1, n.x, level(n.j + 1) - level(n.j)]);
    if (upright[n.j - 1]?.includes(n.x)) next.push([n.j - 1, n.x, level(n.j) - level(n.j - 1)]);
    for (const [j, x, c] of next) { const m = nodes.get(`${j}|${x}`)!; if (n.cost + c < m.cost) { m.cost = n.cost + c; m.prev = n; } }
  }
  const mids: Pt[] = [];
  let first = end!;
  for (let n = end; n; n = n.prev) { mids.unshift({ x: n.x, y: level(n.j) }); first = n; }
  const pts = [{ x: xa, y: first.j === ia ? a.y : a.y + a.h }, ...mids, { x: xb, y: end!.j === ib ? b.y : b.y + b.h }];
  return pts.filter((p, i) => i === 0 || i === pts.length - 1 || !((pts[i - 1].x === p.x && p.x === pts[i + 1].x) || (pts[i - 1].y === p.y && p.y === pts[i + 1].y)));
}
/** Arrows between groups, as SVG. They keep to the gutters, so none crosses a group. */
function groupArrows(world: World, data: MapData, fitK: number, most: number): { svg: string; shown: number; all: number } {
  const counts = new Map<string, number>();
  for (const e of data.entries) for (const f of e.from) {
    const a = world.regionOf[f], b = world.regionOf[e.id];
    if (a !== b) counts.set(`${a}>${b}`, (counts.get(`${a}>${b}`) ?? 0) + 1);
  }
  const few = data.entries.length < 100 ? 1 : 3;           // in a large set, a link or two between groups is left out
  const all = [...counts].filter(([, n]) => n >= few).sort((p, q) => q[1] - p[1]);
  const pairs = all.slice(0, most), max = pairs[0]?.[1] ?? 1, px = 1 / fitK, slim = most < 12 ? 0.75 : 1;
  const drawn: { pts: Pt[]; fine: Pt[]; n: number; tip: Pt }[] = [];
  const lanes = [0, -4.5, 4.5].map((l) => l * px * (world.gut * fitK < 16 ? 0.75 : 1));
  for (const [key, n] of pairs) {
    const [a, b] = key.split(">").map((i) => world.regions[Number(i)]);
    let best: { pts: Pt[]; fine: Pt[]; bad: number } | undefined;
    for (const lane of lanes) {
      const pts = route(world, a, b, lane), fine = steps(pts, 6 * px);
      const bad = fine.reduce((sum, p) => sum + (drawn.some((d) => d.fine.some((q) => Math.abs(p.x - q.x) < 3.4 * px && Math.abs(p.y - q.y) < 3.4 * px)) ? 1 : 0), 0) + (lane ? 0.5 : 0);
      if (!best || bad < best.bad) best = { pts, fine, bad };
    }
    drawn.push({ pts: best!.pts, fine: best!.fine, n, tip: best!.pts[best!.pts.length - 1] });
  }
  let lines = "", tags = "";
  const placed: Pt[] = [];
  for (const { pts, fine, n, tip } of drawn) {
    const width = (1.4 + 3.4 * Math.sqrt(n / max)) * slim, size = (0.75 + width * 0.09) * slim;
    const back = pts[pts.length - 2], dir = { x: Math.sign(Math.round(tip.x - back.x)), y: Math.sign(Math.round(tip.y - back.y)) };
    // Corners are rounded, and the line stops inside the arrowhead rather than poking out of it.
    let d = `M${n1(pts[0].x)} ${n1(pts[0].y)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], o = pts[i - 1], q = pts[i + 1], lo = Math.hypot(p.x - o.x, p.y - o.y), lq = Math.hypot(q.x - p.x, q.y - p.y), r = Math.min(5 * px, lo / 2, lq / 2);
      d += `L${n1(p.x + ((o.x - p.x) * r) / (lo || 1))} ${n1(p.y + ((o.y - p.y) * r) / (lo || 1))}Q${n1(p.x)} ${n1(p.y)} ${n1(p.x + ((q.x - p.x) * r) / (lq || 1))} ${n1(p.y + ((q.y - p.y) * r) / (lq || 1))}`;
    }
    d += `L${n1(tip.x - dir.x * 6 * size * px)} ${n1(tip.y - dir.y * 6 * size * px)}`;
    lines += `<path class="at-agg-line" style="--w:${width.toFixed(2)}" d="${d}"/>`
      + `<path class="at-agg-head" style="transform:translate(${n1(tip.x)}px,${n1(tip.y)}px) rotate(${(Math.atan2(dir.y, dir.x) * 180) / Math.PI}deg) scale(calc(${size.toFixed(2)} / var(--k)))" d="M0 0L-9 -5.5L-9 5.5Z"/>`;
    // The count sits on or beside its arrow: in a gutter, clear of arrowheads, other counts and other arrows.
    let spot: Pt | undefined, least = 60;
    for (const p of fine) for (const [ox, oy] of [[0, 0], [15, 0], [-15, 0], [0, 12], [0, -12]]) {
      const c = { x: p.x + ox * px, y: p.y + oy * px };
      if (world.regions.some((r) => inside(c, r, 5 * px))) continue;
      const near = (q: Pt, w: number, h: number): boolean => Math.abs(q.x - c.x) < w * px && Math.abs(q.y - c.y) < h * px;
      if (placed.some((q) => near(q, 25, 17)) || drawn.some((o) => near({ x: o.tip.x, y: o.tip.y }, 15, 11))) continue;
      const cost = (ox || oy ? 4 : 0) + drawn.reduce((sum, o) => sum + (o.tip === tip ? 0 : o.fine.filter((q) => near(q, 13, 9)).length * 3), 0);
      if (cost < least) { least = cost; spot = c; }
    }
    if (spot) { placed.push(spot); tags += `<g style="transform:translate(${n1(spot.x)}px,${n1(spot.y)}px) scale(calc(1 / var(--k)))"><rect x="-11" y="-7" width="22" height="14" rx="7"/><text y="4">${n}</text></g>`; }
  }
  return { svg: `<g>${lines}</g><g class="at-agg-tags">${tags}</g>`, shown: pairs.length, all: all.length };
}

// ---------- the view ----------
const SVG = `xmlns="http://www.w3.org/2000/svg" width="1" height="1" aria-hidden="true"`;
const K_MAX = 1.4, NAMES_AT = 0.42;
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

export function mount(root: HTMLElement, data: MapData, api: Api, saved?: unknown): Mounted {
  const s = (saved && typeof saved === "object" ? saved : {}) as { by?: unknown; k?: unknown; x?: unknown; y?: unknown; selected?: unknown };
  let by: GroupingId = GROUPINGS.find((g) => g.id === s.by)?.id ?? "theory";
  let selected: string | null = has(data, s.selected) ? s.selected : null;
  let line: { up: Set<string>; down: Set<string> } = { up: new Set(), down: new Set() };

  root.innerHTML = `<div class="at-root at-far">
    <div class="at-view" tabindex="0" role="group" aria-label="Map of all the equations. Arrow keys move, plus and minus zoom, 0 fits all, Escape clears the selection."><div class="at-world"></div></div>
    <div class="at-panel">
      <div class="at-by" role="group" aria-label="Grouping">${GROUPINGS.map((g) => `<button type="button" class="seg" data-by="${g.id}">${esc(g.name)}</button>`).join("")}</div>
      <select class="at-select" aria-label="Grouping">${GROUPINGS.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
      <div class="at-zoom"><button type="button" class="seg" data-zoom="out" aria-label="Zoom out">−</button><button type="button" class="seg" data-zoom="in" aria-label="Zoom in">+</button><button type="button" class="seg" data-zoom="fit">Fit all</button></div>
      <div class="at-bands" role="group" aria-label="What to show">${(["far", "mid", "near"] as Band[]).map((b, i) => `<button type="button" class="seg" data-band="${b}">${["Groups", "Names", "Full cards"][i]}</button>`).join("")}</div>
    </div>
    <div class="at-hint"><b class="at-where"></b><span class="at-few"></span><span class="at-how">Drag to move. Pinch or scroll to zoom.</span></div>
    <div class="mp-low"><div class="at-bar" role="status" hidden></div></div>
  </div>`;
  const q = <T extends Element>(sel: string): T => root.querySelector<T>(sel)!;
  const el = q<HTMLElement>(".at-root"), view = q<HTMLElement>(".at-view"), worldEl = q<HTMLElement>(".at-world"), panel = q<HTMLElement>(".at-panel"),
    bar = q<HTMLElement>(".at-bar"), where = q<HTMLElement>(".at-where"), select = q<HTMLSelectElement>(".at-select");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let world: World, order: MapEntry[] = [], cardEls = new Map<string, HTMLElement>(), covered: Rect | null = null, formulas = false, layerEls: HTMLElement[] = [], labelEls: HTMLElement[] = [];
  let sized: (HTMLElement | SVGElement)[] = [];
  let inPath = new Set<string>();                         // the selected entry with everything above and below it
  let linksSvg: SVGSVGElement, lineSvg: SVGSVGElement, cardsEl: HTMLElement, layersEl: HTMLElement;
  let vw = 1, vh = 1, rect: DOMRect, top = 0, builtFor = 1;     // stage size; room taken by the controls; aspect the world was built for
  const BOTTOM = 34;
  let k = 0.2, tx = 0, ty = 0, fitK = 0.2, farT = 0.22, nearT = 0.55, band: Band | "" = "", kSet = 0;
  let raf = 0, anim = 0, settleT = 0, tapT = 0;

  const measure = (): void => {
    rect = view.getBoundingClientRect(); vw = Math.max(1, rect.width); vh = Math.max(1, rect.height);
    top = panel.offsetTop + panel.offsetHeight + 4;
  };
  /** How far down the stage can be seen: the page may be scrolled so that its foot is below the window. */
  const seenHeight = (): number => { const r = view.getBoundingClientRect(); return seenBottom(r) - r.top; };
  const limits = (): void => {
    fitK = Math.min(vw / (world.w + 1.5 * world.gut), (vh - top - BOTTOM) / (world.h + 1.5 * world.gut))   // with room for arrows along the outside;
    // On a large window, or with few entries, everything fits at a big scale, so the bands move up with it. Where the
    // names can already be read with everything in view, the map opens on them and the groups come one step further out.
    farT = fitK >= NAMES_AT ? fitK * 0.93 : Math.max(0.22, fitK * 1.25); nearT = Math.max(0.55, farT * 1.6);
  };
  const clampK = (v: number): number => Math.min(K_MAX, Math.max(fitK * 0.8, v));
  const centre = (): Pt => ({ x: (vw / 2 - tx) / k, y: (vh / 2 - ty) / k });
  /** Puts world point p at the middle of the stage, keeping some of the world in view. */
  const place = (p: Pt, scale: number): void => {
    k = clampK(scale);
    tx = vw / 2 - Math.min(world.w, Math.max(0, p.x)) * k; ty = vh / 2 - Math.min(world.h, Math.max(0, p.y)) * k;
  };

  // ---------- drawing the current pan and zoom ----------
  // --k goes on the few parts that use it, not on the root: there, every card would be restyled each time.
  const setK = (force = false): void => {
    if (kSet === k && !force) return;
    kSet = k;
    for (const part of [...sized, cardEls.get(selected ?? ""), worldEl.querySelector<HTMLElement>(".at-card:focus")]) part?.style.setProperty("--k", k.toFixed(4));
  };
  const apply = (): void => {
    raf = 0;
    worldEl.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
    if (!kSet || Math.abs(Math.log(k / kSet)) > 0.08) setK();   // labels are resized in small steps, not on every frame
    const now: Band = k < farT ? "far" : k < nearT ? "mid" : "near";
    if (now !== band) {
      band = now;
      for (const b of ["far", "mid", "near"]) el.classList.toggle("at-" + b, b === band);
      cardsEl.inert = band === "far"; layersEl.inert = band !== "far";
      for (const b of panel.querySelectorAll<HTMLElement>("[data-band]")) { const on = b.dataset.band === band; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    }
    showCards();
    el.classList.add("at-moving");
    clearTimeout(settleT);
    settleT = window.setTimeout(settle, 140);
  };
  /** Puts the cards in and near the view on the page and takes the others off; formulas come with the full cards. It does
   *  nothing until the view leaves the area already covered. A card with the keyboard focus stays. */
  const showCards = (force = false): void => {
    if (band === "far") return;
    const v: Rect = { x: -tx / k, y: -ty / k, w: vw / k, h: vh / k }, full = band === "near";
    if (!force && covered && full <= formulas && v.x >= covered.x && v.y >= covered.y && v.x + v.w <= covered.x + covered.w && v.y + v.h <= covered.y + covered.h) return;
    const mx = Math.min(v.w * 0.25, 1500), my = Math.min(v.h * 0.25, 1500), c = (covered = { x: v.x - mx, y: v.y - my, w: v.w + 2 * mx, h: v.h + 2 * my });
    formulas = full;
    let next: HTMLElement | null = null;
    for (let i = order.length - 1; i >= 0; i--) {
      const e = order[i], r = world.cards[e.id], old = cardEls.get(e.id);
      if (!(r.x < c.x + c.w && r.x + r.w > c.x && r.y < c.y + c.h && r.y + r.h > c.y) && old !== document.activeElement) { if (old) { old.remove(); cardEls.delete(e.id); } continue; }
      let card = old;
      if (!card) {
        const holder = document.createElement("template");
        holder.innerHTML = cardHtml(e, data, { cls: "at-card", formula: false, extra: `<span class="at-big" aria-hidden="true" style="font-size:${n1(fitType(e.name, CW - 26, CH - 8, 30))}px">${esc(e.name)}</span>` });
        card = holder.content.firstElementChild as HTMLElement;
        card.style.left = r.x + "px"; card.style.top = r.y + "px";
        cardEls.set(e.id, card);
        markCard(e.id, card);
        cardsEl.insertBefore(card, next);      // in the order of the layout, which is also the order of the Tab key
      }
      next = card;
    }
    if (full) {
      const empty = [...cardEls].map(([id, card]) => ({ id, f: card.querySelector<HTMLElement>(".pcard-formula")! })).filter(({ f }) => !f.hasChildNodes());
      for (const { id, f } of empty) f.innerHTML = formulaHtml(data.byId[id]);
      fitFormulas(empty.map(({ f }) => f));
    }
  };
  const markCard = (id: string, c: HTMLElement): void => { c.classList.toggle("at-in", inPath.has(id)); c.classList.toggle("at-sel", id === selected); if (id === selected) c.style.setProperty("--k", k.toFixed(4)); };
  const draw = (): void => { if (!raf) raf = requestAnimationFrame(apply); };
  const settle = (): void => {
    settleT = 0;
    if (pointers.size || anim) { settleT = window.setTimeout(settle, 140); return; }
    setK();
    el.classList.remove("at-moving");
    if (band === "far") { covered = null; for (const [id, c] of cardEls) if (c !== document.activeElement) { c.remove(); cardEls.delete(id); } }
    drawLinks(); drawLine();
    const c = centre(), r = band === "far" ? undefined : world.regions.find((x) => inside(c, x));
    const sub = r?.subs.find((b) => inside(c, b));
    where.textContent = r ? r.group.name + (sub ? " › " + sub.name : "") : "";
    api.changed();
  };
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
  /** Shows a rectangle of the world, centred in the part of the stage that the controls leave free. */
  const show = (r: Rect, scale: number, animate = true): void => {
    const z = clampK(scale);
    go({ x: r.x + r.w / 2, y: r.y + r.h / 2 - (top - BOTTOM) / 2 / z }, z, animate);
  };
  const fitAll = (animate = true): void => show({ x: 0, y: 0, w: world.w, h: world.h }, fitK, animate);
  const openRegion = (i: number): void => {
    const r = world.regions[i], free = vh - top - BOTTOM - 10, z = Math.min(1, (vw - 20) / r.w, free / r.h);
    if (z > farT * 1.04) { show(r, z); return; }
    // Too big to fit with its names readable (on a phone): open its top-left corner instead.
    const zz = Math.max(0.32, farT * 1.1), w = Math.min(r.w, (vw - 20) / zz), h = Math.min(r.h, free / zz);
    show({ x: r.x, y: r.y, w, h }, zz);
  };
  const zoomAt = (px: number, py: number, factor: number, animate = false): void => {
    const z = clampK(k * factor), wx = (px - tx) / k, wy = (py - ty) / k;
    const to = { x: wx + (vw / 2 - px) / z, y: wy + (vh / 2 - py) / z };
    if (animate) go(to, z); else { stop(); place(to, z); draw(); }
  };
  const pan = (dx: number, dy: number): void => { stop(); const c = centre(); place({ x: c.x - dx / k, y: c.y - dy / k }, k); draw(); };
  const bandScale = (b: Band): number => (b === "far" ? (fitK < farT ? Math.max(fitK, farT * 0.73) : fitK * 0.84) : b === "mid" ? Math.max(0.36, farT * 1.35) : Math.min(K_MAX, Math.max(1, nearT * 1.2)));

  // ---------- links ----------
  const shiftOf = (e: MapEntry, i: number): number => (i - (e.from.length - 1) / 2) * 26;
  /** Faint links between cards in view (full cards only). Lines run behind the cards. */
  const drawLinks = (): void => {
    let d = "", heads = "";
    if (band === "near") {
      const v: Rect = { x: -tx / k, y: -ty / k, w: vw / k, h: vh / k };
      const seen = (r: Rect): boolean => r.x < v.x + v.w && r.x + r.w > v.x && r.y < v.y + v.h && r.y + r.h > v.y;
      for (const e of data.entries) if (seen(world.cards[e.id])) e.from.forEach((f, i) => {
        if (!seen(world.cards[f])) return;
        const l = link(world.cards[f], world.cards[e.id], shiftOf(e, i), 9);
        d += l.d; heads += l.head;
      });
    }
    linksSvg.innerHTML = d ? `<path class="at-link" d="${d}"/><path class="at-head" d="${heads}"/>` : "";
  };
  /** Every link in the selected entry's path, at any zoom, with arrowheads sized for the current scale. */
  const drawLine = (): void => {
    if (!selected) { lineSvg.innerHTML = ""; return; }
    const sel = selected, size = Math.max(8, 8 / k), out = { up: ["", ""], down: ["", ""] };
    const add = (e: MapEntry, f: string, i: number, o: string[]): void => { const l = link(world.cards[f], world.cards[e.id], shiftOf(e, i), size); o[0] += l.d; o[1] += l.head; };
    for (const id of [sel, ...line.up]) data.byId[id].from.forEach((f, i) => add(data.byId[id], f, i, out.up));
    for (const id of line.down) data.byId[id].from.forEach((f, i) => { if (f === sel || line.down.has(f)) add(data.byId[id], f, i, out.down); });
    const spot = (id: string, cls: string): string => { const c = world.cards[id]; return `<rect class="at-spot ${cls}" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="14"/>`; };
    const thin = line.down.size > 60 ? " at-many" : "";
    lineSvg.innerHTML = `<g class="at-down${thin}"><path class="at-link" d="${out.down[0]}"/><path class="at-head" d="${out.down[1]}"/></g><g class="at-up"><path class="at-link" d="${out.up[0]}"/><path class="at-head" d="${out.up[1]}"/></g>`
      + `<g class="at-spots">${[...line.down].map((x) => spot(x, "at-spot-down")).join("")}${[...line.up].map((x) => spot(x, "at-spot-up")).join("")}${spot(sel, "at-spot-sel")}</g>`;
  };

  // ---------- selection ----------
  const mark = (): void => {
    line = selected ? { up: ancestors(data, selected), down: descendants(data, selected) } : { up: new Set(), down: new Set() };
    inPath = new Set(selected ? [selected, ...line.up, ...line.down] : []);
    el.classList.toggle("at-has-sel", !!selected);
    for (const [id, c] of cardEls) markCard(id, c);
    const counts = world.regions.map(() => 0);
    for (const id of inPath) counts[world.regionOf[id]]++;
    world.regions.forEach((_, i) => {
      layerEls[i].classList.toggle("at-held", counts[i] > 0);
      labelEls[i].querySelector(".at-badge")!.textContent = counts[i] ? `${counts[i]} in its path` : "";
    });
    setK(true);
    bar.hidden = !selected;
    if (selected) bar.innerHTML = `<div class="at-bar-text"><b>${esc(data.byId[selected].name)}</b><span class="at-key"><i class="at-key-up"></i>rests on ${line.up.size}</span><span class="at-key"><i class="at-key-down"></i>${line.down.size === 1 ? "1 rests on it" : line.down.size + " rest on it"}</span></div>
      <div class="at-bar-go"><button type="button" class="btn" data-details>Details</button><button type="button" class="btn btn-quiet" data-clear>Clear</button></div>`;
    drawLine();
  };
  const choose = (id: string | null, reveal = true): void => {
    selected = id;
    mark();
    if (id && reveal) {
      // Moves the map only when the chosen card is partly hidden, for example behind the bar.
      const c = world.cards[id], x = c.x * k + tx, y = c.y * k + ty, foot = seenHeight() - bar.offsetHeight - 20;
      const dx = Math.max(0, 8 - x) || Math.min(0, vw - 8 - (x + c.w * k)), dy = Math.max(0, top + 4 - y) || Math.min(0, foot - (y + c.h * k));
      if (dx || dy) { const m = centre(); go({ x: m.x - dx / k, y: m.y - dy / k }, k); }
    }
    api.changed();
  };

  // ---------- building the world for one grouping ----------
  const box = (r: Rect): string => `left:${n1(r.x)}px;top:${n1(r.y)}px;width:${n1(r.w)}px;height:${n1(r.h)}px`;
  const build = (): void => {
    measure();
    world = buildWorld(groupsFor(data, by), vw, Math.max(200, vh - top - BOTTOM));
    builtFor = vw / vh;
    order = world.regions.flatMap((r) => r.subs.flatMap((b) => b.entries));
    limits();
    el.classList.remove("at-used");
    const arrows = groupArrows(world, data, fitK, vw < 500 ? 10 : 14);
    q<HTMLElement>(".at-few").textContent = arrows.all > arrows.shown ? `Arrows: the ${arrows.shown} strongest of ${arrows.all}.` : "";
    const tint = (g: Group): string => g.colour ?? "#ebe6bd";
    const shortOf = (name: string, cols: number): string => (cols === 1 ? data.subjects.find((x) => x.name === name)?.short ?? name : name);
    const head = (r: Region): string => {
      const name = r.group.name, count = plural(r.group.entries.length, "equation", "equations"), w = r.w - 2 * RPAD;
      const line = w / (name.length * 0.54), wraps = line < 46, cap = wraps ? fitType(name, w, RHEAD * 0.92, 46) : Math.min(74, line), both = w / ((name.length + count.length + 3) * 0.54) >= 60;
      return `<div class="at-title${wraps ? " at-wraps" : ""}" style="${box({ x: r.x + RPAD, y: r.y, w, h: RHEAD })};--cap:${n1(both ? 74 : cap)}px"><b>${esc(name)}</b>${both ? `<span>${count}</span>` : ""}</div>`;
    };
    worldEl.style.width = world.w + "px"; worldEl.style.height = world.h + "px";
    worldEl.innerHTML = `<div class="at-grounds">${world.regions.map((r) => `<div class="at-ground${r.group.apart === "outside" ? " at-apart" : ""}" style="${box(r)};--tint:${tint(r.group)}"></div>${head(r)}${r.subs.map((b) => {
        const name = shortOf(b.name, b.cols);
        return `<div class="at-sub" style="${box(b)}"><span style="--cap:${n1(Math.min(44, (b.w - 2 * SPAD) / (name.length * 0.53)))}px">${esc(name)}</span></div>`;
      }).join("")}`).join("")}</div>
      <svg class="at-links" ${SVG}></svg><svg class="at-line" ${SVG}></svg>
      <svg class="at-boxes" ${SVG}><path d="${order.map((e) => { const c = world.cards[e.id]; return `M${n1(c.x + 2)} ${n1(c.y + 2)}h${CW - 4}v${CH - 4}h${4 - CW}z`; }).join("")}"/></svg>
      <div class="at-cards"></div>
      <svg class="at-agg" ${SVG}>${arrows.svg}</svg>
      <div class="at-layers">${world.regions.map((r, i) => `<button type="button" class="at-layer" data-region="${i}" style="${box(r)};--tint:${tint(r.group)}" aria-label="${esc(r.group.name)}, ${plural(r.group.entries.length, "equation", "equations")}. Zoom to this group."></button>`).join("")}</div>
      <div class="at-labels" aria-hidden="true">${world.regions.map((r) => `<div class="at-label" style="${box(r)};--cap:${n1(Math.min((r.w * 0.94) / 5.2, fitType(r.group.name, r.w * 0.88, r.h * 0.94, 400, 1)))}px"><b>${esc(r.group.name)}</b><span>${plural(r.group.entries.length, "equation", "equations")}</span><em class="at-badge"></em></div>`).join("")}</div>`;
    cardsEl = q(".at-cards"); layersEl = q(".at-layers"); linksSvg = q(".at-links"); lineSvg = q(".at-line");
    layerEls = [...root.querySelectorAll<HTMLElement>(".at-layer")]; labelEls = [...root.querySelectorAll<HTMLElement>(".at-label")];
    cardEls = new Map(); covered = null; formulas = false;
    sized = [q<HTMLElement>(".at-grounds"), q<HTMLElement>(".at-labels"), q<SVGElement>(".at-agg"), layersEl, lineSvg];
    band = ""; setK(true);
    for (const b of panel.querySelectorAll<HTMLElement>("[data-by]")) { const on = b.dataset.by === by; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    select.value = by;
    mark();
  };
  const regroup = (to: GroupingId): void => {
    if (to === by) return;
    stop(); by = to;
    const keep = selected && band !== "far" ? selected : null, z = k;
    build();
    if (keep) show(world.cards[keep], z, false); else fitAll(false);
  };

  // ---------- gestures ----------
  const pointers = new Map<number, Pt>();
  let down: { x: number; y: number; target: Element } | null = null, moved = false, lastTap = { t: 0, x: 0, y: 0 };
  const local = (ev: PointerEvent | WheelEvent): Pt => ({ x: ev.clientX - rect.left, y: ev.clientY - rect.top });
  const onDown = (ev: PointerEvent): void => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (!pointers.size) rect = view.getBoundingClientRect();
    stop();
    pointers.set(ev.pointerId, local(ev));
    try { view.setPointerCapture(ev.pointerId); } catch { /* synthetic pointers cannot be captured */ }
    if (pointers.size === 1) { down = { ...local(ev), target: ev.target as Element }; moved = false; } else moved = true;
  };
  const onMove = (ev: PointerEvent): void => {
    const was = pointers.get(ev.pointerId);
    if (!was) return;
    const now = local(ev);
    if (pointers.size === 1) {
      if (!moved && down && Math.hypot(now.x - down.x, now.y - down.y) < 6) return;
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
    el.classList.add("at-used");
  };
  const tap = (p: Pt, target: Element): void => {
    const t = performance.now(), again = t - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30;
    lastTap = { t: again ? 0 : t, x: p.x, y: p.y };
    clearTimeout(tapT);
    if (again) { zoomAt(p.x, p.y, 1.8, true); return; }
    const region = target.closest<HTMLElement>("[data-region]"), card = target.closest<HTMLElement>(".at-card");
    // A group waits a moment before it opens, in case this is the first half of a double tap.
    if (region) tapT = window.setTimeout(() => openRegion(Number(region.dataset.region)), 260);
    else if (card) choose(card.dataset.id!);
  };
  const onUp = (ev: PointerEvent): void => {
    if (!pointers.delete(ev.pointerId)) return;
    if (!pointers.size && !moved && down && ev.type === "pointerup") { tap(down, down.target); view.focus({ preventScroll: true }); }
    if (!pointers.size) down = null;
  };
  const wheel = wheelGuard(view);
  const onWheel = (ev: WheelEvent): void => {
    if (!wheel.mine(ev)) return;
    ev.preventDefault();
    rect = view.getBoundingClientRect();
    const dy = Math.max(-240, Math.min(240, ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 200 : 1)));
    const p = local(ev);
    zoomAt(p.x, p.y, Math.exp(-dy * (ev.ctrlKey ? 0.01 : 0.0016)));
    el.classList.add("at-used");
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
  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("keydown", onKey);
  // Clicks made by a pointer are handled as taps above; what is left here comes from the keyboard or a screen reader.
  view.addEventListener("click", (ev) => {
    if (ev.detail > 0) return;
    const t = ev.target as Element, region = t.closest<HTMLElement>("[data-region]"), card = t.closest<HTMLElement>(".at-card");
    if (region) { openRegion(Number(region.dataset.region)); view.focus({ preventScroll: true }); } else if (card) choose(card.dataset.id!);
  });
  // A card reached with the Tab key is brought into view by moving the map, never by scrolling the stage.
  view.addEventListener("focusin", (ev) => {
    const t = ev.target as HTMLElement;
    if (!t.matches(".at-card:focus-visible")) return;
    setK(true);
    const c = world.cards[t.dataset.id!], x = c.x * k + tx, y = c.y * k + ty;
    if (x < 0 || y < top || x + c.w * k > vw || y + c.h * k > seenHeight() - 80) go({ x: c.x + c.w / 2, y: c.y + c.h / 2 }, k);
  });
  const unscroll = (): void => { root.scrollTop = 0; root.scrollLeft = 0; };
  root.addEventListener("scroll", unscroll);
  panel.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    if (b.dataset.by) regroup(b.dataset.by as GroupingId);
    else if (b.dataset.zoom === "fit") fitAll();
    else if (b.dataset.zoom) zoomAt(vw / 2, vh / 2, b.dataset.zoom === "in" ? 1.5 : 1 / 1.5, true);
    else if (b.dataset.band) { const z = bandScale(b.dataset.band as Band); if (z <= fitK) show({ x: 0, y: 0, w: world.w, h: world.h }, z); else go(centre(), z); }
  });
  select.addEventListener("change", () => regroup(select.value as GroupingId));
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
    const turned = Math.abs(Math.log(vw / vh / builtFor)) > 0.5;
    if (turned) {
      // The window changed shape (a phone was turned): lay the world out again, keeping the nearest entry in the middle.
      let near = "", d = Infinity;
      for (const [id, r] of Object.entries(world.cards)) { const m = Math.hypot(r.x + r.w / 2 - c.x, r.y + r.h / 2 - c.y); if (m < d) { d = m; near = id; } }
      build();
      if (fitted) fitAll(false); else { const r = world.cards[near]; go({ x: r.x + r.w / 2, y: r.y + r.h / 2 }, k, false); }
    } else { limits(); if (fitted) fitAll(false); else go(c, k, false); }
  };
  const watch = new ResizeObserver(onResize);

  build();
  if (typeof s.k === "number" && typeof s.x === "number" && typeof s.y === "number" && [s.k, s.x, s.y].every(Number.isFinite)) go({ x: s.x, y: s.y }, s.k, false);
  else fitAll(false);
  apply();
  watch.observe(view);
  // The formulas' typefaces are fetched when the first one is drawn, so their widths are read again once they are in.
  const refit = (): void => fitFormulas([...cardEls.values()].map((c) => c.querySelector<HTMLElement>(".pcard-formula")!));
  document.fonts.addEventListener("loadingdone", refit);

  const mounted: Mounted = {
    focus(id) {
      if (!has(data, id)) return;
      choose(id, false);
      show(world.cards[id], bandScale("near"), false);
      apply();
    },
    current: () => selected,
    /** x and y are the world point in the middle of the stage, so the place survives a change of window size. */
    snapshot() { const c = centre(); return { by, k, x: c.x, y: c.y, selected }; },
    destroy() {
      stop(); cancelAnimationFrame(raf); clearTimeout(settleT); clearTimeout(tapT); watch.disconnect(); wheel.destroy(); document.fonts.removeEventListener("loadingdone", refit);
      window.removeEventListener("keydown", onEscape, true); root.removeEventListener("scroll", unscroll);
    },
  };
  return mounted;
}
