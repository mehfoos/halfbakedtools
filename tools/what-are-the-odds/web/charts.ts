// The pictures, as inline SVG from the plain data in calcs/types.ts. Linear scales from 0 (a density can start elsewhere), nothing cut off without saying
// so, a text alternative on each, and shapes, outlines or labels as well as colour.
import { given, num, pct, whole } from "./format.ts";
import { roundUp } from "./dist.ts";
import type { Axis, BarsBlock, ChartBlock, DensityBlock, DistBlock, DotsBlock, DotShape, LineBlock } from "./calcs/types.ts";

type Attrs = Record<string, string | number | boolean | undefined | null | ((e: Event) => void)>;
type Kid = Node | string | null | undefined | false;

/** Makes an HTML element: el("p", { class: "small" }, "text"). Attributes starting "on" are event handlers. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Attrs = {}, ...kids: (Kid | Kid[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (typeof v === "function") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  e.append(...kids.flat().filter((x): x is Node | string => x !== null && x !== undefined && x !== false));
  return e;
}
function svg(tag: string, props: Record<string, string | number> = {}, text?: string): SVGElement {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in props) e.setAttribute(k, String(props[k]));
  if (text !== undefined) e.textContent = text;
  return e;
}

export interface Chart { node: HTMLElement; /** Draws to fit; call once the node is on the page, and again when its width changes. */ draw: () => void }

const POINT = "Touch or point at the chart to read it.";
const tick = (x: number, axis: Axis) => (axis === "pct" ? `${num(100 * x, 6)}%` : given(Number(x.toPrecision(12))).replace("-", "−"));
/** Round steps along an axis from 0, or from `a`. */
function ticks(a: number, b: number, about: number, wholeOnly = false): number[] {
  let step = roundUp((b - a) / about, [1, 2, 2.5, 5, 10]); if (wholeOnly) step = Math.max(1, step === 2.5 ? 5 : Math.round(step));
  const out: number[] = [];
  for (let i = Math.ceil(a / step - 1e-9); i * step <= b + 1e-9 * step; i++) out.push(i * step + 0);   // + 0 turns -0 into 0
  return out;
}
const DIGIT = 7.6;   // width of a figure in the charts' 13px type, rounded up
/** Where a label starts and ends. */
const extent = (x: number, text: string, anchor: string): [number, number] => { const w = text.length * DIGIT; return anchor === "end" ? [x - w, x] : anchor === "start" ? [x, x + w] : [x - w / 2, x + w / 2]; };
/** Labels for an axis: at most `most` steps, fewer when the labels are too long to stand side by side. */
function labels(a: number, b: number, most: number, wholeOnly: boolean, place: (t: number) => { x: number; text: string; anchor: string }) {
  for (let about = most; ; about--) {
    const out = ticks(a, b, about, wholeOnly).map(place);
    if (about <= 1 || out.every((t, i) => !i || extent(t.x, t.text, t.anchor)[0] - extent(out[i - 1].x, out[i - 1].text, out[i - 1].anchor)[1] >= 8)) return out;
  }
}
const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const line = (x1: number, y1: number, x2: number, y2: number, more: Record<string, string | number> = {}) => svg("line", { x1, y1, x2, y2, stroke: "var(--line)", ...more });

/** An SVG that is redrawn at its own width, with an optional line under it that says what the pointer is on. */
function plot(height: number, text: string, xLabel: string, draw: (box: SVGElement, width: number) => void, reads = false) {
  const box = svg("svg", { role: "img", "aria-label": text, height });
  const read = reads ? el("p", { class: "read muted", "aria-hidden": "true" }, POINT) : null;
  const node = el("div", { class: "chart" }, box, el("p", { class: "axis-label", "aria-hidden": "true" }, xLabel), read);
  return { node, read, draw: () => { const w = Math.max(240, box.clientWidth); box.setAttribute("viewBox", `0 0 ${w} ${height}`); box.replaceChildren(); draw(box, w); } };
}
function onPoint(box: SVGElement, left: number, right: number, move: (share: number) => void) {
  const at = (e: PointerEvent) => { const r = box.getBoundingClientRect(); move(Math.min(1, Math.max(0, (e.clientX - r.left - left) / (right - left)))); };
  (box as unknown as HTMLElement).onpointermove = at; (box as unknown as HTMLElement).onpointerdown = at;
}

function dist(b: DistBlock): Chart {
  const H = 190, first = b.points[0][0], last = b.points.at(-1)![0], top = roundUp(Math.max(...b.points.map((p) => p[1])));
  const asked = (j: number) => !!b.ask && j >= b.ask[0] && j <= b.ask[1];
  const c = plot(H, b.text, b.xLabel, (box, W) => {
    const L = Math.max(46, ...[top / 2, top].map((y) => tick(y, "pct").length * DIGIT + 8)), R = W - 8, T = 10, B = H - 22, n = last - first + 1, w = (R - L) / n, X = (j: number) => L + (j - first) * w, Y = (p: number) => B - (B - T) * p / top;
    for (const y of [0, top / 2, top]) box.append(line(L, Y(y), R, Y(y), { stroke: y ? "var(--line-soft)" : "var(--line)" }), svg("text", { x: L - 6, y: Y(y) + 4, "text-anchor": "end", class: "dim" }, tick(y, "pct")));
    if (b.area) {
      const shape = (pts: [number, number][], more: Record<string, string | number>) => {
        if (pts.length) box.append(svg("path", { d: `M${X(pts[0][0]).toFixed(1)} ${B}` + pts.map(([j, p]) => `L${X(j).toFixed(1)} ${Y(p).toFixed(1)}`).join("") + `L${(X(pts.at(-1)![0]) + w).toFixed(1)} ${Y(pts.at(-1)![1]).toFixed(1)}V${B}Z`, ...more }));
      };
      shape(b.points, b.ask ? { fill: "#fff", stroke: "var(--muted)", "stroke-width": 1.5 } : { fill: "var(--navy)", "fill-opacity": 0.2, stroke: "var(--navy)", "stroke-width": 1.5 });
      shape(b.points.filter(([j]) => asked(j)), { fill: "var(--navy)", stroke: "var(--navy)" });
    } else {
      const gap = w > 6 ? 2 : w > 3 ? 1 : 0;
      for (const [j, p] of b.points) {
        const h = B - Y(p), on = asked(j) || !b.ask;
        if (h > 0) box.append(svg("rect", { x: X(j) + gap / 2 + 0.5, y: B - Math.max(h, 0.75), width: Math.max(1, w - gap - 1), height: Math.max(h, 0.75), fill: on ? "var(--navy)" : "#fff", stroke: on ? "var(--navy)" : "var(--muted)", "stroke-width": 1 }));
      }
    }
    for (const t of labels(first, last, Math.min(W > 460 ? 10 : 6, Math.max(1, n - 1)), true, (j) => {
      const x = X(j) + w / 2, text = whole(j), over = x + text.length * DIGIT / 2 > W;
      return { x: over ? W - 1 : x, text, anchor: over ? "end" : "middle" };
    })) box.append(svg("text", { x: t.x, y: B + 17, "text-anchor": t.anchor, class: "dim" }, t.text));
    onPoint(box, L, R, (s) => {
      const j = Math.min(last, first + Math.floor(s * n)), near = b.points.reduce((a, q) => (Math.abs(q[0] - j) < Math.abs(a[0] - j) ? q : a));
      c.read!.textContent = `${whole(near[0])}: ${pct(near[1], b.exact(near[0]))}`;
    });
  }, true);
  if (b.ask) c.node.append(el("ul", { class: "key inline-key", "aria-hidden": "true" }, el("li", {}, el("i", { class: "swatch on" }), "asked for"), el("li", {}, el("i", { class: "swatch" }), "the rest")));
  if (b.caption) c.node.append(el("p", { class: "small muted sans caption" }, b.caption));
  return c;
}

/** Bottom axis shared by the line and density charts. */
function xAxis(box: SVGElement, X: (x: number) => number, xMax: number, axis: Axis, B: number, W: number, xMin = 0) {
  for (const t of labels(xMin, xMax, W > 460 ? 6 : 4, axis === "num" && xMax - xMin >= 4, (v) => {
    const x = X(v), text = tick(v, axis), half = text.length * DIGIT / 2;
    return { x, text, anchor: x + half > W ? "end" : x - half < 0 ? "start" : "middle" };
  })) box.append(line(t.x, B, t.x, B + 4), svg("text", { x: t.x, y: B + 17, "text-anchor": t.anchor, class: "dim" }, t.text));
}
function crosshair(box: SVGElement, T: number, B: number) {
  const c = line(0, T, 0, B, { stroke: "var(--navy)", visibility: "hidden" });
  box.append(c);
  return (x: number) => { c.setAttribute("x1", String(x)); c.setAttribute("x2", String(x)); c.setAttribute("visibility", "visible"); };
}

function lines(b: LineBlock): Chart {
  const H = 230;
  const c = plot(H, b.text, b.xLabel, (box, W) => {
    const L = 46, R = W - 12, T = 26, B = H - 22, X = (x: number) => L + (R - L) * x / b.xMax, Y = (y: number) => B - (B - T) * y;
    box.append(svg("text", { x: 0, y: 12, class: "dim" }, b.yLabel));
    for (const y of [0, 0.25, 0.5, 0.75, 1]) box.append(line(L, Y(y), R, Y(y), { stroke: y ? "var(--line-soft)" : "var(--line)" }), svg("text", { x: L - 6, y: Y(y) + 4, "text-anchor": "end", class: "dim" }, tick(y, "pct")));
    xAxis(box, X, b.xMax, b.axis, B, W);
    if (b.band) box.append(svg("path", { d: `${path(b.band.map(([x, , hi]) => [X(x), Y(hi)]))}${path(b.band.map(([x, lo]): [number, number] => [X(x), Y(lo)]).reverse()).replace("M", "L")}Z`, fill: "var(--navy)", "fill-opacity": 0.14 }));
    box.append(svg("path", { d: path(b.points.map(([x, y]) => [X(x), Y(y)])), fill: "none", stroke: "var(--navy)", "stroke-width": 2, "stroke-linejoin": "round" }));
    const cross = crosshair(box, T, B);
    if (b.mark) {
      // The label goes to the side that the curve leaves clear: above it when it falls to the right, for a label on the right, and so on.
      const x = X(b.mark.x), y = Y(b.mark.y), falls = b.points[0][1] > b.points.at(-1)![1];
      // High on a rising curve, the clear side is below and to the right, if the label fits there.
      const end = x > (L + R) / 2 && !(!falls && b.mark.y > 0.85 && x + 10 + b.mark.text.length * DIGIT <= R);
      box.append(line(x, y, x, B, { stroke: "var(--navy)", "stroke-dasharray": "3 3" }), svg("circle", { cx: x, cy: y, r: 6, fill: "var(--navy)", stroke: "var(--beige)", "stroke-width": 2 }),
        svg("text", { x: x + (end ? -10 : 10), y: falls && !end && b.mark.y > 0.85 ? Math.max(T + 2, y - 8) : b.mark.y > 0.85 ? y + 22 : b.mark.y < 0.15 ? y - 12 : y + (end !== falls ? -8 : 20), "text-anchor": end ? "end" : "start", class: "own" }, b.mark.text));
    }
    if (b.tip) onPoint(box, L, R, (s) => { cross(L + s * (R - L)); c.read!.textContent = b.tip!(s * b.xMax); });
  }, !!b.tip);
  return c;
}

function density(b: DensityBlock): Chart {
  const H = 180, top = Math.max(...b.points.map((p) => p[1])), xMin = b.xMin ?? 0, span = b.xMax - xMin;
  const c = plot(H, b.text, b.xLabel, (box, W) => {
    const L = 8, R = W - 12, T = 28, B = H - 22, X = (x: number) => L + (R - L) * (x - xMin) / span, Y = (h: number) => B - (B - T) * h / top;
    const pts = b.points.map(([x, h]): [number, number] => [X(x), Y(h)]), [lo, hi] = b.range;
    const inside = b.points.filter(([x]) => x >= lo && x <= hi).map(([x, h]): [number, number] => [X(x), Y(h)]);
    if (inside.length) box.append(svg("path", { d: `${path(inside)}V${B}H${inside[0][0].toFixed(1)}Z`, fill: "var(--navy)", "fill-opacity": 0.2 }));
    box.append(line(L, B, R, B), svg("path", { d: path(pts), fill: "none", stroke: "var(--navy)", "stroke-width": 2, "stroke-linejoin": "round" }));
    xAxis(box, X, b.xMax, b.axis, B, W, xMin);
    const x = X(b.seen.x), side = x < 90 ? "start" : x > W - 90 ? "end" : "middle";
    box.append(line(x, 18, x, B, { stroke: "var(--text)", "stroke-dasharray": "3 3" }), svg("text", { x: side === "start" ? Math.max(L, x - 6) : side === "end" ? Math.min(R, x + 6) : x, y: 12, "text-anchor": side }, b.seen.text));
    const cross = crosshair(box, T, B);
    if (b.tip) onPoint(box, L, R, (s) => { cross(L + s * (R - L)); c.read!.textContent = b.tip!(xMin + s * span); });
  }, !!b.tip);
  return c;
}

function bars(b: BarsBlock): Chart {
  const at = (x: number) => `${(100 * Math.min(1, x / b.max)).toFixed(3)}%`;
  const node = el("div", { class: "bars" }, b.rows.map((r) => el("div", { class: r.own ? "r own" : "r" }, el("span", {}, r.label), el("span", {}, r.text, r.own && " ◂"),
    el("div", { class: "t", "aria-hidden": "true" }, r.to > 0 && el("i", { style: `left:${at(r.from ?? 0)};width:${at(r.to - (r.from ?? 0))}` }), r.mark !== undefined && el("b", { style: `left:${at(r.mark)}` })),
    r.markText && el("span", { class: "mark-text" }, r.markText))));
  if (b.axis) node.append(el("div", { class: "scale", "aria-hidden": "true" }, [0, 0.25, 0.5, 0.75, 1].map((x) => el("span", {}, tick(x * b.max, b.axis!)))));
  return { node, draw: () => {} };
}

const SHAPES: Record<DotShape, [string, Record<string, string | number>]> = {
  "yes-seen": ["circle", { cx: 5, cy: 5, r: 4.2, fill: "var(--navy)" }],
  "no-seen": ["rect", { x: 1.2, y: 1.2, width: 7.6, height: 7.6, fill: "var(--accent)" }],
  "yes-missed": ["circle", { cx: 5, cy: 5, r: 3.2, fill: "none", stroke: "var(--navy)", "stroke-width": 1.5 }],
  "no-missed": ["circle", { cx: 5, cy: 5, r: 1.7, fill: "#a9a48a" }],
};
function dots(b: DotsBlock): Chart {
  const total = b.groups.reduce((n, g) => n + g.n, 0), box = svg("svg", { role: "img", "aria-label": b.groups.map((g) => `${whole(g.n)}: ${g.label}`).join("; ") });
  const node = el("div", { class: "chart dots" }, box, el("ul", { class: "key" }, b.groups.map((g) => {
    const i = svg("svg", { viewBox: "0 0 10 10", "aria-hidden": "true" }); i.append(svg(...SHAPES[g.shape]));
    return el("li", {}, i, el("b", {}, whole(g.n)), g.label);
  })));
  return { node, draw: () => {
    const cols = box.clientWidth > 460 ? 50 : 40, rows = Math.ceil(total / cols);
    box.setAttribute("viewBox", `0 0 ${cols * 10} ${rows * 10}`); box.replaceChildren();
    let i = 0;
    for (const g of b.groups) for (let j = 0; j < g.n; j++, i++) { const d = svg("g", { transform: `translate(${(i % cols) * 10} ${Math.floor(i / cols) * 10})` }); d.append(svg(...SHAPES[g.shape])); box.append(d); }
  } };
}

export function chart(b: ChartBlock): Chart {
  switch (b.kind) {
    case "dist": return dist(b);
    case "line": return lines(b);
    case "density": return density(b);
    case "bars": return bars(b);
    case "dots": return dots(b);
  }
}
