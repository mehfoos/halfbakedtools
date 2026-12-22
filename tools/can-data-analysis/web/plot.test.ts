import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COLOUR_SCHEME, defaultStyle, layoutStack, renderPanel, renderStack, readAt, cursorTable, hitTest, pairXY, renderXY,
  stateBands, zoomView, panView, boxView, fitAll, valueText, tableText, hitTestXY,
} from "./plot.ts";
import type { Ctx2D, PanelSpec, PlotOptions, SignalStyle, PanelState } from "./plot.ts";
import { linearScale } from "./plot-axes.ts";
import type { Series } from "./series.ts";

// ---------------------------------------------------------------- a tiny fake 2D context that records calls

type Op = { op: string; args: (number | string)[]; stroke: unknown; fill: unknown; width: number; dash: number[] };
function fakeCtx(): Ctx2D & { ops: Op[] } {
  const ops: Op[] = [];
  const stack: unknown[][] = [];
  const c = {
    ops, strokeStyle: "#000" as unknown, fillStyle: "#000" as unknown, lineWidth: 1, lineJoin: "miter", font: "10px sans-serif",
    textAlign: "start", textBaseline: "alphabetic", globalAlpha: 1, dash: [] as number[],
    rec(op: string, args: (number | string)[]) { ops.push({ op, args, stroke: c.strokeStyle, fill: c.fillStyle, width: c.lineWidth, dash: c.dash }); },
    save() { stack.push([c.strokeStyle, c.fillStyle, c.lineWidth, c.font, c.textAlign, c.textBaseline, c.globalAlpha, c.dash]); c.rec("save", []); },
    restore() { const s = stack.pop()!; [c.strokeStyle, c.fillStyle, c.lineWidth, c.font, c.textAlign, c.textBaseline, c.globalAlpha] = s as [unknown, unknown, number, string, string, string, number]; c.dash = s[7] as number[]; c.rec("restore", []); },
    beginPath() { c.rec("beginPath", []); }, closePath() { c.rec("closePath", []); },
    moveTo(x: number, y: number) { c.rec("moveTo", [x, y]); }, lineTo(x: number, y: number) { c.rec("lineTo", [x, y]); },
    rect(x: number, y: number, w: number, h: number) { c.rec("rect", [x, y, w, h]); },
    arc(x: number, y: number, r: number) { c.rec("arc", [x, y, r]); },
    stroke() { c.rec("stroke", []); }, fill() { c.rec("fill", []); }, clip() { c.rec("clip", []); },
    fillRect(x: number, y: number, w: number, h: number) { c.rec("fillRect", [x, y, w, h]); },
    fillText(t: string, x: number, y: number) { c.rec("fillText", [t, x, y]); },
    strokeText(t: string, x: number, y: number) { c.rec("strokeText", [t, x, y]); },
    measureText(t: string) { return { width: t.length * 6 }; },
    setLineDash(d: number[]) { c.dash = [...d]; },
    translate(x: number, y: number) { c.rec("translate", [x, y]); }, rotate(a: number) { c.rec("rotate", [a]); },
  };
  return c as unknown as Ctx2D & { ops: Op[] };
}

/** The path ops (moveTo/lineTo) of each stroke drawn in this colour at line width 1.5 (signal lines). */
function linePaths(ops: Op[], colour: string): (string | number)[][][] {
  const paths: (string | number)[][][] = [];
  let cur: (string | number)[][] = [];
  for (const o of ops) {
    if (o.op === "beginPath") cur = [];
    else if (o.op === "moveTo" || o.op === "lineTo") cur.push([o.op === "moveTo" ? "M" : "L", ...o.args]);
    else if (o.op === "stroke" && o.stroke === colour && o.width === 1.5) paths.push(cur);
  }
  return paths;
}
const texts = (ops: Op[]) => ops.filter((o) => o.op === "fillText").map((o) => String(o.args[0]));

const S = (name: string, tSec: number[], v: number[], extra: Partial<Series> = {}): Series => ({
  key: "ch1/M/" + name, name, unit: extra.unit ?? "", t: Float64Array.from(tSec.map((x) => x * 1e9)), v: Float64Array.from(v), ...extra,
});
const OPTS: PlotOptions = { time: { kind: "relative" } };

/** One panel; returns the state and the recorded ops. */
function draw(spec: PanelSpec, view = { t0: 0, t1: 4e9 }, width = 462, height = 300, opts = OPTS) {
  const ctx = fakeCtx();
  const lay = layoutStack(ctx, [spec], { x: 0, y: 0, w: width, h: height }, opts);
  const st = renderPanel(ctx, spec, lay.panels[0], view, opts);
  return { st, ops: ctx.ops, ctx };
}
const blue: SignalStyle = { colour: "#0072B2", dash: [], marker: "circle" };

// ---------------------------------------------------------------- styles

test("colour scheme is Okabe-Ito and the first 28 signals all look different without colour too", () => {
  assert.equal(COLOUR_SCHEME.name, "Okabe-Ito");
  assert.equal(COLOUR_SCHEME.colours.length, 7);
  const seen = new Set<string>(), shapes = new Set<string>();
  for (let i = 0; i < 28; i++) {
    const s = defaultStyle(i);
    seen.add(`${s.colour}|${s.dash.join(",")}|${s.marker}`);
    shapes.add(`${s.dash.join(",")}|${s.marker}`);
  }
  assert.equal(seen.size, 28);
  assert.equal(shapes.size, 28); // dash + marker alone tell all 28 apart
  assert.equal(defaultStyle(0).colour, "#0072B2");
});

// ---------------------------------------------------------------- lines

test("step line: each value holds until the next sample; an NA breaks the line and is never drawn as 0", () => {
  const sig = S("Speed", [0, 1, 2, 3, 4], [1, 2, NaN, 4, 5], { unit: "km/h" });
  const spec: PanelSpec = { axes: [{ id: "y", label: "Speed", unit: "km/h", side: "left", limits: { min: 0, max: 10 } }], signals: [{ series: sig, axis: "y", style: blue }] };
  const { st, ops } = draw(spec);
  const num = st.layout.numeric, X = (s: number) => st.time.toPx(s * 1e9), Y = (v: number) => st.axes[0].scale.toPx(v);
  assert.equal(num.x, 62);
  const [path] = linePaths(ops, blue.colour);
  assert.deepEqual(path, [
    ["M", X(0), Y(1)], ["L", X(1), Y(1)], ["L", X(1), Y(2)], ["L", X(2), Y(2)], // 2 holds until the NA sample at 2 s
    ["M", X(3), Y(4)], ["L", X(4), Y(4)], ["L", X(4), Y(5)], // the last sample holds nowhere
  ]);
  for (const p of path) assert.notEqual(p[2], Y(0));
});

test("straight lines between samples, clipped exactly where they leave the plot", () => {
  const sig = S("Temp", [-2, 2], [0, 8]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "T", unit: "", side: "left", limits: { min: 0, max: 8 } }], signals: [{ series: sig, axis: "y", style: blue, line: "straight" }] };
  const { st, ops } = draw(spec, { t0: 0, t1: 2e9 });
  const [path] = linePaths(ops, blue.colour);
  const box = st.layout.numeric;
  // The segment (-2 s, 0) to (2 s, 8) enters at the clip box's left edge (2 px outside the plot) on the true line.
  const x0 = box.x - 2, slope = (st.axes[0].scale.toPx(8) - st.axes[0].scale.toPx(0)) / (st.time.toPx(2e9) - st.time.toPx(-2e9));
  assert.equal(path[0][0], "M");
  assert.ok(Math.abs((path[0][1] as number) - x0) < 1e-9);
  assert.ok(Math.abs((path[0][2] as number) - (st.axes[0].scale.toPx(0) + slope * (x0 - st.time.toPx(-2e9)))) < 1e-9);
  assert.deepEqual(path[1], ["L", st.time.toPx(2e9), st.axes[0].scale.toPx(8)]);
});

test("a sample alone between NAs gets a dot", () => {
  const sig = S("X", [0, 1, 2], [NaN, 3, NaN]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "X", unit: "", side: "left", limits: "auto" }], signals: [{ series: sig, axis: "y", style: blue, line: "straight" }] };
  const { st, ops } = draw(spec, { t0: 0, t1: 2e9 });
  const dot = ops.find((o) => o.op === "fillRect" && o.fill === blue.colour && o.args[2] === 3);
  assert.ok(dot);
  assert.equal(dot.args[0], st.time.toPx(1e9) - 1.5);
});

test("fixed limits that hide samples say how many, above and below", () => {
  const sig = S("Rpm", [0, 1, 2, 3, 4], [1, 5, 10, 20, -3]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "Rpm", unit: "rpm", side: "left", limits: { min: 0, max: 8 } }], signals: [{ series: sig, axis: "y", style: blue }] };
  const { st, ops } = draw(spec);
  assert.equal(st.signals[0].above, 2);
  assert.equal(st.signals[0].below, 1);
  assert.ok(st.notices.some((n) => n.includes("2 samples above and 1 sample below")));
  assert.ok(texts(ops).some((t) => t.includes("2 samples above")));
  // With automatic limits nothing is hidden.
  const auto = draw({ ...spec, axes: [{ ...spec.axes[0], limits: "auto" }] });
  assert.equal(auto.st.notices.length, 0);
  assert.ok(auto.st.axes[0].min <= -3 && auto.st.axes[0].max >= 20);
});

test("a step line held into the view from an earlier sample counts toward hidden samples", () => {
  const sig = S("Held", [0, 10], [50, 1]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: { min: 0, max: 10 } }], signals: [{ series: sig, axis: "y", style: blue }] };
  const { st } = draw(spec, { t0: 2e9, t1: 8e9 });
  assert.equal(st.signals[0].above, 1);
  assert.equal(st.signals[0].inView, 0);
});

test("limit lines: drawn dashed with a label; out of range ones are reported", () => {
  const sig = S("V", [0, 4], [0, 10]);
  const spec: PanelSpec = {
    axes: [{ id: "y", label: "Volts", unit: "V", side: "left", limits: { min: 0, max: 10 }, limitLines: [{ value: 5, label: "warn" }, { value: 12, label: "max" }] }],
    signals: [{ series: sig, axis: "y", style: blue }],
  };
  const { st, ops } = draw(spec);
  assert.ok(texts(ops).includes("warn 5"));
  assert.ok(st.notices.some((n) => n.includes('"max"') && n.includes("above the axis")));
  const y = Math.round(st.axes[0].scale.toPx(5)) + 0.5;
  const k = ops.findIndex((o) => o.op === "stroke" && o.dash.join() === "5,4");
  assert.ok(k > 0);
  assert.deepEqual(ops[k - 1].args, [st.layout.numeric.x + st.layout.numeric.w, y]);
});

test("legend, axis title with unit, and the name next to the line", () => {
  const a = S("Speed", [0, 4], [1, 2], { unit: "km/h" }), b = S("Torque", [0, 4], [5, 6], { unit: "Nm" });
  const spec: PanelSpec = {
    axes: [{ id: "s", label: "Speed", unit: "km/h", side: "left", limits: "auto" }, { id: "t", label: "Torque", unit: "Nm", side: "right", limits: "auto" }],
    signals: [{ series: a, axis: "s" }, { series: b, axis: "t" }], grid: true,
  };
  const { st, ops } = draw(spec);
  const tx = texts(ops);
  assert.ok(tx.includes("Speed (km/h) [Speed]"));
  assert.ok(tx.includes("Torque (Nm) [Torque]"));
  assert.ok(tx.includes("Speed (km/h)")); // axis title
  assert.ok(tx.filter((t) => t === "Torque").length >= 1); // direct label
  assert.equal(st.signals[1].style.colour, defaultStyle(1).colour);
  assert.equal(st.axes[1].x, st.layout.numeric.x + st.layout.numeric.w);
});

test("value-table signal: labelled state bands, gaps at NA, several states in a pixel marked as mixed", () => {
  const values: [string, string][] = [["0", "Off"], ["1", "On"]];
  const sig = S("Lamp", [0, 1, 2, 3], [0, 1, NaN, 1], { values });
  const time = linearScale(0, 4e9, 100, 500);
  const { bands } = stateBands(sig, { t0: 0, t1: 4e9 }, time, 400);
  assert.deepEqual(bands, [
    { x0: 100, x1: 200, v: 0, mixed: false },
    { x0: 200, x1: 300, v: 1, mixed: false },
    { x0: 400, x1: 401, v: 1, mixed: false }, // the last sample marks only its own time
  ]);
  const spec: PanelSpec = { axes: [], signals: [{ series: sig, axis: "" , style: blue }] };
  const { ops, st } = draw(spec);
  assert.ok(st.signals[0].lane);
  const tx = texts(ops);
  assert.ok(tx.includes("Off") && tx.includes("On"));
  // Dense toggling: per-pixel columns; a column with two states is mixed.
  const n = 10000, t = new Float64Array(n), v = new Float64Array(n);
  for (let i = 0; i < n; i++) { t[i] = i * 1e6; v[i] = i < 5000 ? i % 2 : 1; }
  const dense: Series = { key: "k", name: "Toggle", unit: "", t, v, values };
  const r = stateBands(dense, { t0: 0, t1: n * 1e6 }, linearScale(0, n * 1e6, 0, 100), 100);
  assert.ok(r.bands[0].mixed && Math.abs(r.bands[0].x1 - 50) < 1e-9);
  assert.equal(r.bands[1].v, 1);
  assert.equal(r.bands[1].mixed, false);
});

test("value table on a scaled signal: entries are keyed by raw value and matched to physical values", () => {
  // Hand-made: raw 0, 1, 2 with factor 0.5 and offset 10 give physical 10, 10.5, 11.
  const values: [string, string][] = [["0", "Low"], ["1", "Mid"], ["2", "High"]];
  const sig = S("Level", [0, 1, 2], [10, 10.5, 11], { values, factor: 0.5, offset: 10 });
  assert.equal(tableText(sig, 10.5), "Mid");
  assert.equal(valueText(sig, 11), "High (11)");
  assert.equal(tableText(sig, 1), undefined); // the raw value itself is not a physical value of this signal
  const spec: PanelSpec = { axes: [], signals: [{ series: sig, axis: "", style: blue }] };
  const tx = texts(draw(spec).ops);
  assert.ok(tx.includes("Low") && tx.includes("Mid")); // the last sample marks only its own time: too narrow for a label
  // Factor 2, offset -1 (whole numbers): raw 3 is physical 5.
  const g = S("Gear", [0], [5], { values: [["3", "Third"]], factor: 2, offset: -1 });
  assert.equal(valueText(g, 5), "Third (5)");
});

// ---------------------------------------------------------------- cursors and hits

test("cursor reads the real sample: previous (step) or nearest, with its own time; NA stays NA", () => {
  const s = S("V", [1, 2, 3], [10, NaN, 30]);
  assert.equal(readAt(s, 0.5e9), null); // nothing before the first sample
  assert.deepEqual(readAt(s, 1.9e9), { rule: "previous", index: 0, t: 1e9, v: 10, text: "10" });
  assert.equal(readAt(s, 2.5e9)!.text, "NA");
  assert.equal(readAt(s, 2.6e9, "nearest")!.index, 2);
  assert.equal(readAt(s, 2.5e9, "nearest")!.index, 1); // tie: the earlier one
  assert.equal(readAt(s, 0.5e9, "nearest")!.index, 0);
  const rows = cursorTable([s], 1.5e9, 3.5e9);
  assert.equal(rows[0].dv, 20);
  assert.equal(rows[0].dt, 2e9);
  assert.ok(Number.isNaN(cursorTable([s], 1.5e9, 2.5e9)[0].dv));
  const st = S("Gear", [0], [2], { values: [["2", "Second"]] });
  assert.equal(valueText(st, 2), "Second (2)");
});

test("hit test finds the nearest sample within the radius", () => {
  const sig = S("A", [0, 1, 2, 3, 4], [0, 5, 2, 8, 1]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: { min: 0, max: 10 } }], signals: [{ series: sig, axis: "y", style: blue }] };
  const { st } = draw(spec);
  const px = st.time.toPx(3e9), py = st.axes[0].scale.toPx(8);
  const h = hitTest(st as PanelState, px + 2, py - 3);
  assert.equal(h!.index, 3);
  assert.equal(h!.v, 8);
  assert.equal(hitTest(st, px + 50, py), null);
});

test("zoom, pan, box and fit-all transforms", () => {
  const time = linearScale(0, 10e9, 0, 1000);
  assert.deepEqual(zoomView({ t0: 0, t1: 10e9 }, time, 500, 0.5), { t0: 2.5e9, t1: 7.5e9 });
  assert.deepEqual(panView({ t0: 0, t1: 10e9 }, time, 100), { t0: -1e9, t1: 9e9 });
  assert.deepEqual(boxView(time, 300, 200), { t0: 2e9, t1: 3e9 });
  assert.deepEqual(fitAll([S("a", [1, 2], [0, 0]), S("b", [0.5, 1.5], [0, 0])]), { t0: 0.5e9, t1: 2e9 });
  assert.equal(fitAll([]), null);
});

test("stacked panels share the time scale even with different axis counts", () => {
  const a = S("a", [0, 4], [0, 1]);
  const p1: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: "auto" }], signals: [{ series: a, axis: "y" }] };
  const p2: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: "auto" }, { id: "z", label: "", unit: "", side: "left", limits: "auto" }, { id: "r", label: "", unit: "", side: "right", limits: "auto" }], signals: [{ series: a, axis: "z" }] };
  const ctx = fakeCtx();
  const st = renderStack(ctx, [p1, p2], { x: 0, y: 0, w: 800, h: 500 }, { t0: 0, t1: 4e9 }, OPTS, { a: 1e9, b: 3e9 });
  assert.equal(st.panels[0].layout.plot.x, st.panels[1].layout.plot.x);
  assert.equal(st.panels[0].layout.plot.w, st.panels[1].layout.plot.w);
  assert.equal(st.panels[0].layout.plot.x, 124);
  const tx = texts(ctx.ops);
  assert.ok(tx.includes("A") && tx.includes("B"));
  assert.ok(tx.includes("Time (s from the start)"));
});

test("markers are left out (and said so) when samples are too dense, drawn when sparse", () => {
  const n = 2000, t = new Float64Array(n), v = new Float64Array(n);
  for (let i = 0; i < n; i++) { t[i] = i * 2e6; v[i] = i % 7; }
  const dense: Series = { key: "d", name: "Dense", unit: "", t, v };
  const spec: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: "auto" }], signals: [{ series: dense, axis: "y", style: blue, markers: true }] };
  const { st } = draw(spec);
  assert.equal(st.signals[0].markersShown, false);
  assert.ok(st.messages.some((m) => m.includes("markers are left out")));
  const sparse = draw({ ...spec, signals: [{ series: S("s", [0, 2, 4], [1, 2, 3]), axis: "y", style: blue, markers: true }] });
  assert.equal(sparse.st.signals[0].markersShown, true);
  assert.equal(sparse.ops.filter((o) => o.op === "arc" && o.fill === blue.colour).length >= 3, true);
});

// ---------------------------------------------------------------- XY

test("XY pairing by previous value at the X signal's times; nearest by choice; nothing interpolated", () => {
  const xs = S("Speed", [1, 2, 3, 4], [10, 20, NaN, 40]);
  const ys = S("Rpm", [0.5, 2.5, 3.9], [100, 300, 500]);
  const p = pairXY(xs, ys, { base: "x", rule: "previous" }, 0, 10e9);
  assert.deepEqual([...p.x.subarray(0, p.count)], [10, 20, 40]);
  assert.deepEqual([...p.y.subarray(0, p.count)], [100, 100, 500]);
  assert.equal(p.na, 1);
  assert.ok(p.note.includes("last sample at or before") && p.note.includes("Nothing is interpolated"));
  const q = pairXY(xs, ys, { base: "x", rule: "nearest" }, 0, 10e9);
  assert.deepEqual([...q.y.subarray(0, q.count)], [100, 300, 500]); // 2 s: 2.5 s is nearer than 0.5 s
  const r = pairXY(xs, ys, { base: "y", rule: "previous" }, 0, 10e9);
  assert.equal(r.noPartner, 1); // 0.5 s: no Speed sample yet
  assert.deepEqual([...r.x.subarray(0, r.count)], [20]); // 2.5 s reads Speed at 2 s
  assert.equal(r.na, 1); // 3.9 s reads Speed at 3 s, which is NA
  const old = pairXY(xs, ys, { base: "x", rule: "previous", maxAgeNs: 1e9 }, 0, 10e9);
  assert.equal(old.noPartner, 1); // 2 s pairs with 0.5 s: 1.5 s old
});

test("XY plot: fixed limits count hidden points; dense clouds fill each occupied pixel once", () => {
  const n = 50000, t = new Float64Array(n), a = new Float64Array(n), b = new Float64Array(n);
  for (let i = 0; i < n; i++) { t[i] = i * 1e6; a[i] = i % 100; b[i] = (i * 7) % 50; }
  const xs: Series = { key: "x", name: "A", unit: "", t, v: a }, ys: Series = { key: "y", name: "B", unit: "", t, v: b };
  const ctx = fakeCtx();
  const st = renderXY(ctx, {
    x: xs, y: ys, pairing: { base: "x", rule: "previous" },
    xAxis: { id: "x", label: "A", unit: "", side: "left", limits: { min: 0, max: 89.5 } },
    yAxis: { id: "y", label: "B", unit: "", side: "left", limits: "auto" },
  }, { x: 0, y: 0, w: 400, h: 300 }, { t0: 0, t1: n * 1e6 }, OPTS);
  assert.equal(st.pixelMode, true);
  assert.equal(st.outside.right, 5000); // values 90..99, 500 each
  assert.ok(st.notices.some((m) => m.includes("5000 points outside the X axis")));
  const px = ctx.ops.filter((o) => o.op === "fillRect" && o.fill === defaultStyle(0).colour);
  assert.ok(px.length > 0 && px.every((o) => o.args[3] === 1));
  const h = hitTestXY(st, st.xScale.toPx(10), st.yScale.toPx(20), 3);
  assert.ok(h && Math.abs(h.x - 10) < 2);
});

test("auto limits come from the points that show: a view of only NA says so and borrows no range from outside", () => {
  const sig = S("Torque", [0, 1, 2, 3, 4], [344, NaN, NaN, NaN, 10]);
  const spec: PanelSpec = { axes: [{ id: "y", label: "", unit: "", side: "left", limits: "auto" }], signals: [{ series: sig, axis: "y", style: blue, line: "straight" }] };
  const { st, ops } = draw(spec, { t0: 1.5e9, t1: 3.5e9 });
  assert.equal(st.axes[0].empty, true);
  assert.deepEqual([st.axes[0].min, st.axes[0].max], [0, 1]);
  assert.ok(st.messages.some((m) => m.includes("every sample in view is NA")));
  assert.equal(texts(ops).filter((t) => t === "Torque").length, 1); // the legend only; no name next to a line that does not show
  // A step line holds 344 into the view until the NA sample at 1 s: that does show, so it sets the range.
  const held = draw({ ...spec, signals: [{ series: sig, axis: "y", style: blue }] }, { t0: 0.5e9, t1: 3.5e9 });
  assert.equal(held.st.axes[0].empty, false);
  assert.ok(held.st.axes[0].min < 344 && held.st.axes[0].max > 344);
});

test("legend note (values at the cursors) is drawn after the name, on the next row when the plot is narrow", () => {
  const sig = S("Speed", [0, 1, 2], [1, 2, 3], { unit: "km/h" });
  const spec: PanelSpec = { axes: [{ id: "a", label: "Speed", unit: "km/h", side: "left", limits: "auto" }], signals: [{ series: sig, axis: "a", legendNote: "A 2 km/h   B 3 km/h   B−A 1 km/h" }] };
  const wide = draw(spec, { t0: 0, t1: 4e9 }, 600);
  const t = texts(wide.ctx.ops);
  assert.ok(t.includes("Speed (km/h)") && t.includes("A 2 km/h   B 3 km/h   B−A 1 km/h"));
  // The legend's texts: those drawn above the plot area (the axis title is drawn at y 0 after a rotation).
  const ys = (d: ReturnType<typeof draw>) => d.ops.filter((o) => o.op === "fillText" && Number(o.args[2]) > 0 && Number(o.args[2]) < d.st.layout.plot.y && (o.args[0] === "Speed (km/h)" || String(o.args[0]).startsWith("A 2"))).map((o) => o.args[2]);
  const [y1, y2] = ys(wide);
  assert.equal(y1, y2, "same row when it fits");
  const narrow = draw(spec, { t0: 0, t1: 4e9 }, 300);
  const [n1, n2] = ys(narrow);
  assert.ok(Number(n2) > Number(n1), "the note goes on to the next row");
});

test("the trace's selected row is a dotted line labelled T, with no reading ring", () => {
  const ctx = fakeCtx();
  const spec: PanelSpec = { axes: [{ id: "a", label: "x", unit: "", side: "left", limits: "auto" }], signals: [{ series: S("x", [0, 1, 2], [1, 2, 3]), axis: "a" }] };
  renderStack(ctx, [spec], { x: 0, y: 0, w: 462, h: 300 }, { t0: 0, t1: 4e9 }, OPTS, { trace: 1.5e9 });
  assert.ok(texts(ctx.ops).includes("T"));
  assert.ok(ctx.ops.some((o) => o.op === "stroke" && o.dash.length === 2 && o.dash[0] === 1.5));
  assert.ok(!ctx.ops.some((o) => o.op === "arc" && o.args[2] === 5), "no ring: the mark reads no value");
});
