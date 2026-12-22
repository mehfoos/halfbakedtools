// The plot engine: draws stacked plots that share the time axis (and XY plots) into any 2D canvas context, so the
// page and a worker's OffscreenCanvas can both use it, and gives the page what it needs for zoom, pan, cursors and
// pointer hits (scales, nearest sample, values at the cursors). No page access, no timers, no globals.
//
// Rules it keeps (AGENTS.md principle 5, plan "Plots"): linear scales only; a named colour scheme (Okabe-Ito); never
// colour alone (each signal also has a marker shape and dash pattern, and its name next to the line and in the
// legend); NA samples break the line and are never drawn as 0; fixed limits that hide samples say how many; lines are
// steps by default (a value holds until the next sample); for each pixel column the first, lowest, highest and last
// real sample are drawn (plot-decimate.ts), so peaks show and nothing is made up.

import type { Series } from "./series.ts";
import { lowerBound, upperBound, pyramidFor, decimate, argMinMax, countOutside } from "./plot-decimate.ts";
import type { Decimated } from "./plot-decimate.ts";
import { linearScale, linearTicks, formatTick, autoLimits, timeTicks } from "./plot-axes.ts";
import type { Scale, TimeMode } from "./plot-axes.ts";

// ---------------------------------------------------------------- canvas context

/** The part of CanvasRenderingContext2D / OffscreenCanvasRenderingContext2D the engine uses. */
export interface Ctx2D {
  save(): void;
  restore(): void;
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  arc(x: number, y: number, r: number, a0: number, a1: number): void;
  stroke(): void;
  fill(): void;
  clip(): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  strokeText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
  setLineDash(segments: number[]): void;
  translate(x: number, y: number): void;
  rotate(a: number): void;
  strokeStyle: unknown;
  fillStyle: unknown;
  lineWidth: number;
  lineJoin: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  globalAlpha: number;
}

export interface Rect { x: number; y: number; w: number; h: number }

// ---------------------------------------------------------------- colours, markers, dashes

/**
 * Okabe-Ito colour scheme: Okabe M. and Ito K., "Color Universal Design (CUD): how to make figures and presentations
 * that are friendly to colorblind people", J*FLY, https://jfly.uni-koeln.de/color/ (first published at
 * jfly.iam.u-tokyo.ac.jp/color/). Hex values as R's grDevices::palette.colors("Okabe-Ito") gives them
 * (wch/r-source, src/library/grDevices/R/colorstuff.R lines 277-281 at commit 03fb944, read 20 Dec 2026); not yet
 * checked against the original page. Yellow (#F0E442, contrast 1.3:1 on white) is left out of the line colours; the
 * order was chosen so neighbouring colours stay apart for red-green colour blindness (checked with a CVD simulation).
 */
export const COLOUR_SCHEME = {
  name: "Okabe-Ito",
  source: "Okabe M., Ito K., Color Universal Design (CUD), https://jfly.uni-koeln.de/color/",
  colours: [
    { name: "blue", hex: "#0072B2" },
    { name: "orange", hex: "#E69F00" },
    { name: "bluish green", hex: "#009E73" },
    { name: "vermillion", hex: "#D55E00" },
    { name: "sky blue", hex: "#56B4E9" },
    { name: "reddish purple", hex: "#CC79A7" },
    { name: "black", hex: "#000000" },
  ],
} as const;

export type MarkerShape = "circle" | "square" | "triangle" | "diamond" | "triangle-down" | "cross" | "plus";
export const MARKERS: readonly MarkerShape[] = ["circle", "square", "triangle", "diamond", "triangle-down", "cross", "plus"];
/** Dash patterns (px on, px off …): solid, dashed, dotted, dash-dot. */
export const DASHES: readonly (readonly number[])[] = [[], [7, 4], [2, 3], [9, 3, 2, 3]];

export interface SignalStyle { colour: string; dash: number[]; marker: MarkerShape }

/**
 * Style for the i-th signal (0-based). Colours follow the scheme's order; every signal also gets its own marker
 * shape, and from the 8th signal on the colours repeat with another dash pattern and marker, so no two of the first
 * 28 signals look alike even without colour. The page should give each signal its style once and keep it.
 */
export function defaultStyle(i: number): SignalStyle {
  const nc = COLOUR_SCHEME.colours.length;
  const round = Math.floor(i / nc);
  return {
    colour: COLOUR_SCHEME.colours[i % nc].hex,
    dash: [...DASHES[round % DASHES.length]],
    marker: MARKERS[(i + round) % MARKERS.length],
  };
}

export interface PlotTheme {
  background: string;
  text: string;
  muted: string;
  grid: string;
  axis: string;
  limit: string;
  cursor: string;
  font: string;
  smallFont: string;
}
export const LIGHT_THEME: PlotTheme = {
  background: "#ffffff", text: "#1a1a1a", muted: "#5a5a5a", grid: "#e2e2e2", axis: "#4a4a4a",
  limit: "#333333", cursor: "#111111", font: "12px system-ui, sans-serif", smallFont: "11px system-ui, sans-serif",
};

// ---------------------------------------------------------------- specs

export type LineMode = "step" | "straight";
export interface LimitLine { value: number; label?: string }
export interface AxisSpec {
  id: string;
  label: string;
  unit: string;
  side: "left" | "right";
  /** "auto": fit the samples in view (and the axis's limit lines). Fixed: as given; hidden samples are counted. */
  limits: "auto" | { min: number; max: number };
  limitLines?: LimitLine[];
}
export interface SignalSpec {
  series: Series;
  /** Axis id. Ignored for signals with a value table: they are drawn as state bands in a lane of their own. */
  axis: string;
  style?: SignalStyle;
  /** "step" (default): each value holds until the next sample. "straight": straight lines between samples. */
  line?: LineMode;
  markers?: boolean;
  /** Words after the signal's name in the legend (the page puts the values at the cursors here). */
  legendNote?: string;
}
export interface PanelSpec { axes: AxisSpec[]; signals: SignalSpec[]; grid?: boolean; /** relative height, default 1 */ weight?: number }
/** The visible time range, ns on the timeline. */
export interface View { t0: number; t1: number }

export interface PlotOptions {
  time: TimeMode;
  theme?: PlotTheme;
  /** Width of each Y axis, px (default 62). */
  axisWidth?: number;
  /** Height of each state-band lane, px (default 22). */
  laneHeight?: number;
  /** Height of the shared time axis below the last plot, px (default 48). */
  timeAxisHeight?: number;
  /** Device pixels per CSS pixel: decimation uses that many columns per CSS pixel (default 1). */
  pixelRatio?: number;
  /** Names next to the lines (default true). */
  directLabels?: boolean;
  /** Markers are drawn only where samples are at least this many px apart on average (default 4). */
  markerSpacing?: number;
}

const isStates = (s: Series) => !!s.values && s.values.length > 0;
const themeOf = (o: PlotOptions) => o.theme ?? LIGHT_THEME;

// ---------------------------------------------------------------- layout

export interface PanelLayout {
  rect: Rect;
  /** Legend strip above the plot. */
  legend: Rect;
  /** The whole plot area (numeric part plus lanes). */
  plot: Rect;
  /** Area for numeric signals (top of the plot). */
  numeric: Rect;
  /** One lane per value-table signal, in signal order (bottom of the plot). */
  lanes: Rect[];
}
export interface StackLayout { panels: PanelLayout[]; time: Rect; plotX0: number; plotX1: number }

const LEGEND_ROW = 17, SWATCH = 24;

function legendText(sig: SignalSpec, spec: PanelSpec): string {
  const s = sig.series;
  if (isStates(s)) return `${s.name} (states)`;
  const unit = s.unit ? ` (${s.unit})` : "";
  const ax = spec.axes.length > 1 ? spec.axes.find((a) => a.id === sig.axis) : undefined;
  return `${s.name}${unit}${ax ? ` [${ax.label || ax.id}]` : ""}`;
}

/** The legend's pieces: each signal's swatch and name, then its note (if any) as a piece of its own, so that on a
 * narrow plot the note goes on to the next row rather than being cut off. */
interface LegendItem { text: string; signal: number; swatch: boolean }
function legendItems(spec: PanelSpec): LegendItem[] {
  const out: LegendItem[] = [];
  spec.signals.forEach((sig, i) => {
    out.push({ text: legendText(sig, spec), signal: i, swatch: true });
    if (sig.legendNote) out.push({ text: sig.legendNote, signal: i, swatch: false });
  });
  return out;
}
const itemWidth = (ctx: Ctx2D, it: LegendItem) => (it.swatch ? SWATCH + 4 : 0) + ctx.measureText(it.text).width + 14;

function legendRows(ctx: Ctx2D, spec: PanelSpec, width: number): number {
  let rows = spec.signals.length ? 1 : 0, x = 0;
  for (const it of legendItems(spec)) {
    const w = itemWidth(ctx, it);
    if (x > 0 && x + w > width) { rows++; x = 0; }
    x += w;
  }
  return rows;
}

/**
 * Splits rect into stacked panels (by weight) and the shared time axis. All panels get the same left and right
 * margins (the most Y axes on either side in any panel), so their time scales line up. Uses ctx only to measure the
 * legend text.
 */
export function layoutStack(ctx: Ctx2D, panels: PanelSpec[], rect: Rect, opts: PlotOptions): StackLayout {
  const th = themeOf(opts), aw = opts.axisWidth ?? 62, lh = opts.laneHeight ?? 22, tah = opts.timeAxisHeight ?? 48;
  let nl = 1, nr = 0;
  for (const p of panels) {
    nl = Math.max(nl, p.axes.filter((a) => a.side === "left").length);
    nr = Math.max(nr, p.axes.filter((a) => a.side === "right").length);
  }
  const plotX0 = rect.x + nl * aw, plotX1 = rect.x + rect.w - Math.max(nr * aw, 12);
  const pw = Math.max(1, plotX1 - plotX0);
  const total = panels.reduce((s, p) => s + (p.weight ?? 1), 0) || 1;
  const avail = Math.max(0, rect.h - tah);
  ctx.save();
  ctx.font = th.smallFont;
  const out: PanelLayout[] = [];
  let y = rect.y;
  for (const p of panels) {
    const h = (avail * (p.weight ?? 1)) / total;
    const lgH = legendRows(ctx, p, pw) * LEGEND_ROW + 4;
    const plot = { x: plotX0, y: y + lgH, w: pw, h: Math.max(1, h - lgH - 6) };
    const nLanes = p.signals.filter((s) => isStates(s.series)).length;
    const lanesH = Math.min(plot.h, nLanes * lh);
    const numeric = { x: plot.x, y: plot.y, w: plot.w, h: plot.h - lanesH };
    const lanes: Rect[] = [];
    for (let k = 0; k < nLanes; k++) lanes.push({ x: plot.x, y: numeric.y + numeric.h + k * (lanesH / nLanes), w: plot.w, h: lanesH / nLanes });
    out.push({ rect: { x: rect.x, y, w: rect.w, h }, legend: { x: plotX0, y: y + 2, w: pw, h: lgH - 2 }, plot, numeric, lanes });
    y += h;
  }
  ctx.restore();
  return { panels: out, time: { x: rect.x, y: rect.y + avail, w: rect.w, h: tah }, plotX0, plotX1 };
}

// ---------------------------------------------------------------- state returned to the page

export interface AxisState {
  spec: AxisSpec;
  scale: Scale;
  min: number;
  max: number;
  /** True when the axis uses fixed limits (as given, and valid). */
  fixed: boolean;
  /** True when no signal on the axis has a sample in view (auto limits then default to 0..1). */
  empty: boolean;
  ticks: { step: number; values: number[] };
  /** x of the axis line. */
  x: number;
}
export interface SignalState {
  spec: SignalSpec;
  style: SignalStyle;
  axis: AxisState | null;
  lane: Rect | null;
  /** The points drawn (numeric signals). */
  dec: Decimated | null;
  /** Samples (NA included) in [t0, t1]. */
  inView: number;
  /** Finite samples above / below a fixed-limit axis (in view, plus the earlier sample a step line holds into view). */
  above: number;
  below: number;
  markersShown: boolean;
}
export interface PanelState {
  layout: PanelLayout;
  view: View;
  time: Scale;
  axes: AxisState[];
  signals: SignalState[];
  /** Drawn on the plot: hidden samples, limit lines out of range, invalid limits. */
  notices: string[];
  /** Not drawn; for the page to show if it wants (e.g. markers left out because samples are too dense). */
  messages: string[];
}

// ---------------------------------------------------------------- panel rendering

/** Draws one panel (legend, axes, grid, limit lines, state lanes, signals, labels, notices). */
export function renderPanel(ctx: Ctx2D, spec: PanelSpec, lay: PanelLayout, view: View, opts: PlotOptions): PanelState {
  const th = themeOf(opts), aw = opts.axisWidth ?? 62;
  const time = linearScale(view.t0, view.t1, lay.plot.x, lay.plot.x + lay.plot.w);
  const notices: string[] = [], messages: string[] = [];
  const num = lay.numeric;

  // Signals and their styles.
  const signals: SignalState[] = spec.signals.map((sig, i) => ({
    spec: sig, style: sig.style ?? defaultStyle(i), axis: null, lane: null, dec: null, inView: 0, above: 0, below: 0, markersShown: false,
  }));
  let lane = 0;
  for (const s of signals) if (isStates(s.spec.series)) s.lane = lay.lanes[lane++] ?? null;

  // Reduce each numeric signal to the points to draw (they hold every column's lowest and highest sample).
  const cols = Math.max(1, Math.round(num.w * (opts.pixelRatio ?? 1)));
  const shown = new Map<SignalState, Shown>();
  for (const s of signals) {
    if (s.lane) continue;
    const se = s.spec.series;
    s.dec = decimate(se.t, se.v, pyramidFor(se.v), view.t0, view.t1, cols);
    s.inView = s.dec.inView;
    shown.set(s, visiblePoints(se, s.dec, view, (s.spec.line ?? "step") === "step"));
  }

  // Axes: limits, scales, ticks.
  let nLeft = 0, nRight = 0;
  const axes: AxisState[] = spec.axes.map((a) => {
    const mine = signals.filter((s) => !s.lane && s.spec.axis === a.id);
    let lo = Infinity, hi = -Infinity;
    for (const s of mine) {
      const r = shown.get(s)!;
      if (r.last >= 0) { lo = Math.min(lo, r.min); hi = Math.max(hi, r.max); }
    }
    const empty = lo > hi;
    let min: number, max: number, fixed = false;
    if (a.limits !== "auto" && Number.isFinite(a.limits.min) && Number.isFinite(a.limits.max) && a.limits.max > a.limits.min) {
      min = a.limits.min; max = a.limits.max; fixed = true;
    } else {
      if (a.limits !== "auto") notices.push(`Axis ${axisName(a)}: the fixed limits are not valid (lowest must be below highest), so automatic limits are used.`);
      for (const l of a.limitLines ?? []) if (Number.isFinite(l.value)) { lo = Math.min(lo, l.value); hi = Math.max(hi, l.value); }
      const r = autoLimits(lo, hi) ?? { min: 0, max: 1 };
      min = r.min; max = r.max;
    }
    const x = a.side === "left" ? num.x - aw * nLeft++ : num.x + num.w + aw * nRight++;
    const scale = linearScale(min, max, num.y + num.h, num.y);
    const ticks = linearTicks(min, max, Math.max(2, Math.floor(num.h / 38)));
    const st: AxisState = { spec: a, scale, min, max, fixed, empty, ticks, x };
    for (const s of mine) s.axis = st;
    return st;
  });
  for (const s of signals) if (!s.lane && !s.axis) messages.push(`${s.spec.series.name}: its axis "${s.spec.axis}" is not in this plot, so it is not drawn.`);

  // Background and grid.
  ctx.save();
  ctx.fillStyle = th.background;
  ctx.fillRect(lay.plot.x, lay.plot.y, lay.plot.w, lay.plot.h);
  const tticks = timeTicks(view.t0, view.t1, Math.max(2, Math.floor(lay.plot.w / 90)), opts.time).ticks;
  if (spec.grid) {
    ctx.strokeStyle = th.grid; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.beginPath();
    for (const tk of tticks) { const x = snap(time.toPx(tk.t)); ctx.moveTo(x, lay.plot.y); ctx.lineTo(x, lay.plot.y + lay.plot.h); }
    const prim = axes[0];
    if (prim && num.h > 0) for (const v of prim.ticks.values) { const y = snap(prim.scale.toPx(v)); ctx.moveTo(num.x, y); ctx.lineTo(num.x + num.w, y); }
    ctx.stroke();
  }

  // State lanes.
  for (const s of signals) if (s.lane) {
    const r = drawStates(ctx, s.spec.series, s.style, s.lane, view, time, opts);
    s.inView = r.inView;
    if (r.mixed) messages.push(`${s.spec.series.name}: darker stretches hold several states within one pixel; zoom in to see them.`);
  }

  // Limit lines.
  for (const a of axes) for (const l of a.spec.limitLines ?? []) {
    if (!Number.isFinite(l.value)) continue;
    const what = `Limit line ${l.label ? `"${l.label}" ` : ""}(${fmtNum(l.value)}${a.spec.unit ? " " + a.spec.unit : ""}) on axis ${axisName(a.spec)}`;
    if (l.value > a.max) { notices.push(`${what} is above the axis.`); continue; }
    if (l.value < a.min) { notices.push(`${what} is below the axis.`); continue; }
    const y = snap(a.scale.toPx(l.value));
    ctx.strokeStyle = th.limit; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(num.x, y); ctx.lineTo(num.x + num.w, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = th.smallFont; ctx.fillStyle = th.text; ctx.textAlign = "left"; ctx.textBaseline = "top";
    haloText(ctx, `${l.label ? l.label + " " : ""}${fmtNum(l.value)}`, num.x + 4, y + 2, th);
  }

  // Numeric signals.
  const box = { x: num.x, y: num.y, w: num.w, h: num.h };
  for (const s of signals) {
    if (s.lane || !s.axis || !s.dec || num.h <= 0) continue;
    const se = s.spec.series, step = (s.spec.line ?? "step") === "step";
    const p = pyramidFor(se.v);
    if (s.axis.fixed) {
      const a = Math.max(0, s.dec.first - (step ? 1 : 0)), b = s.dec.first + s.dec.inView;
      const c = countOutside(se.v, p, a, b, s.axis.min, s.axis.max);
      s.above = c.above; s.below = c.below;
      if (c.above || c.below) {
        const parts = [c.above ? `${c.above} ${plural(c.above, "sample")} above` : "", c.below ? `${c.below} ${plural(c.below, "sample")} below` : ""].filter(Boolean);
        notices.push(`${se.name}: ${parts.join(" and ")} the axis limits (fixed limits; not drawn).`);
      }
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    drawLine(ctx, se, s.dec, time, s.axis.scale, box, step, s.style);
    const spacing = opts.markerSpacing ?? 4;
    if (s.spec.markers) {
      if (s.dec.inView * spacing <= num.w) { s.markersShown = true; drawMarkers(ctx, se, s.dec, time, s.axis.scale, box, s.style, th); }
      else messages.push(`${se.name}: markers are left out at this zoom (samples closer than ${spacing} px); zoom in to see them.`);
    }
    ctx.restore();
    if (s.dec.inView > 0 && shown.get(s)!.last < 0) messages.push(`${se.name}: every sample in view is NA (no data, not zero).`);
  }

  // Axes.
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  for (const a of axes) drawYAxis(ctx, a, num, aw, th, signals.filter((s) => s.axis === a));

  // Lane names in the left margin.
  for (const s of signals) if (s.lane) {
    ctx.font = th.smallFont; ctx.fillStyle = th.text; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    const name = fitText(ctx, s.spec.series.name, aw * Math.max(1, nLeft) - 22);
    ctx.fillText(name, s.lane.x - 18, s.lane.y + s.lane.h / 2);
    drawMarker(ctx, s.style.marker, s.lane.x - 9, s.lane.y + s.lane.h / 2, 3.5, s.style.colour, th);
  }

  // Frame around the plot.
  ctx.strokeStyle = th.axis; ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.beginPath(); ctx.rect(snap(lay.plot.x), snap(lay.plot.y), Math.round(lay.plot.w), Math.round(lay.plot.h)); ctx.stroke();

  drawLegend(ctx, spec, signals, lay.legend, th);
  if (opts.directLabels !== false) drawDirectLabels(ctx, signals, shown, time, box, th);
  drawNotices(ctx, notices, lay.plot, th);
  ctx.restore();
  return { layout: lay, view, time, axes, signals, notices, messages };
}

/** Draws the shared time axis under the plots. */
export function renderTimeAxis(ctx: Ctx2D, layout: StackLayout, view: View, opts: PlotOptions): void {
  const th = themeOf(opts), r = layout.time, x0 = layout.plotX0, x1 = layout.plotX1;
  const time = linearScale(view.t0, view.t1, x0, x1);
  const { ticks } = timeTicks(view.t0, view.t1, Math.max(2, Math.floor((x1 - x0) / 90)), opts.time);
  ctx.save();
  ctx.strokeStyle = th.axis; ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x0, snap(r.y)); ctx.lineTo(x1, snap(r.y));
  for (const tk of ticks) { const x = snap(time.toPx(tk.t)); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + 4); }
  ctx.stroke();
  ctx.font = th.smallFont; ctx.fillStyle = th.text; ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const tk of ticks) {
    const x = time.toPx(tk.t);
    ctx.fillText(tk.label, x, r.y + 6);
    if (tk.date) ctx.fillText(tk.date, x, r.y + 20);
  }
  ctx.textAlign = "right"; ctx.fillStyle = th.muted;
  const title = opts.time.kind === "relative" ? "Time (s from the start)" : "Time (clock as recorded; no time zone)";
  ctx.fillText(title, x1, r.y + 33);
  ctx.restore();
}

export interface StackState { layout: StackLayout; panels: PanelState[] }

/** Lays out and draws all panels and the time axis, then the cursors (if any). */
export function renderStack(ctx: Ctx2D, panels: PanelSpec[], rect: Rect, view: View, opts: PlotOptions, cursors?: Cursors): StackState {
  const th = themeOf(opts);
  ctx.save();
  ctx.fillStyle = th.background;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  const layout = layoutStack(ctx, panels, rect, opts);
  const states = panels.map((p, i) => renderPanel(ctx, p, layout.panels[i], view, opts));
  renderTimeAxis(ctx, layout, view, opts);
  const st = { layout, panels: states };
  if (cursors) drawCursors(ctx, st, cursors, opts);
  return st;
}

// ---------------------------------------------------------------- cursors

/** Cursor times, ns on the time line; `trace`: the time of the row selected in the trace (a mark only, no values). */
export interface Cursors { a?: number; b?: number; trace?: number }
/** "previous": the last sample at or before the cursor (what a step line shows there). "nearest": closest in time (earlier on a tie). */
export type ReadRule = "previous" | "nearest";
export interface CursorSample {
  rule: ReadRule;
  index: number;
  /** Time of the sample read (not the cursor's time). */
  t: number;
  /** NaN = NA. */
  v: number;
  /** Value as text: the value-table text, the number, or "NA". */
  text: string;
}

/** The real sample a cursor at time t reads, or null when there is none (before the first sample with "previous"). */
export function readAt(s: Series, t: number, rule: ReadRule = "previous"): CursorSample | null {
  const n = s.t.length;
  if (n === 0 || !Number.isFinite(t)) return null;
  let i = upperBound(s.t, t) - 1;
  if (rule === "nearest") {
    const j = i + 1;
    if (i < 0) i = 0;
    else if (j < n && s.t[j] - t < t - s.t[i]) i = j;
  }
  if (i < 0) return null;
  return { rule, index: i, t: s.t[i], v: s.v[i], text: valueText(s, s.v[i]) };
}

export interface CursorRow {
  key: string;
  name: string;
  unit: string;
  a: CursorSample | null;
  b: CursorSample | null;
  /** b.v - a.v; NaN (show "NA") when either is missing or NA, or for value-table signals. */
  dv: number;
  /** b.t - a.t (times of the samples read), ns; NaN when either is missing. */
  dt: number;
}

/** One row per signal: the samples at cursors A and B and their difference. */
export function cursorTable(series: Series[], ta: number | undefined, tb: number | undefined, rule: ReadRule = "previous"): CursorRow[] {
  return series.map((s) => {
    const a = ta === undefined ? null : readAt(s, ta, rule);
    const b = tb === undefined ? null : readAt(s, tb, rule);
    const both = a && b;
    return {
      key: s.key, name: s.name, unit: s.unit, a, b,
      dv: both && !isStates(s) ? b.v - a.v : NaN,
      dt: both ? b.t - a.t : NaN,
    };
  });
}

/**
 * Draws cursor lines A (solid) and B (dashed), labelled, across every panel, with a ring on the sample each reads;
 * and the trace's selected row as a dotted line labelled T (no ring: it is a mark, not a reading).
 */
export function drawCursors(ctx: Ctx2D, st: StackState, cursors: Cursors, opts: PlotOptions, rule: ReadRule = "previous"): void {
  const th = themeOf(opts);
  ctx.save();
  if (cursors.trace !== undefined && Number.isFinite(cursors.trace)) {
    for (const p of st.panels) {
      const x = p.time.toPx(cursors.trace), pl = p.layout.plot;
      if (x < pl.x - 0.5 || x > pl.x + pl.w + 0.5) continue;
      ctx.strokeStyle = th.muted; ctx.lineWidth = 1.5; ctx.setLineDash([1.5, 3]);
      ctx.beginPath(); ctx.moveTo(snap(x), pl.y); ctx.lineTo(snap(x), pl.y + pl.h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = th.smallFont; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
      ctx.fillStyle = th.background; ctx.fillRect(x - 7, pl.y + pl.h - 14, 14, 14);
      ctx.strokeStyle = th.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(snap(x - 7), snap(pl.y + pl.h - 14), 14, 14); ctx.stroke();
      ctx.fillStyle = th.text; ctx.fillText("T", x, pl.y + pl.h - 1);
    }
  }
  const marks: [string, number | undefined, number[]][] = [["A", cursors.a, []], ["B", cursors.b, [6, 4]]];
  for (const [name, t, dash] of marks) {
    if (t === undefined || !Number.isFinite(t)) continue;
    for (const p of st.panels) {
      const x = p.time.toPx(t), pl = p.layout.plot;
      if (x < pl.x - 0.5 || x > pl.x + pl.w + 0.5) continue;
      ctx.strokeStyle = th.cursor; ctx.lineWidth = 1; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(snap(x), pl.y); ctx.lineTo(snap(x), pl.y + pl.h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = th.smallFont; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillStyle = th.cursor; ctx.fillRect(x - 7, pl.y, 14, 14);
      ctx.fillStyle = th.background; ctx.fillText(name, x, pl.y + 1);
      for (const s of p.signals) {
        if (!s.axis || s.lane) continue;
        const r = readAt(s.spec.series, t, rule);
        if (!r || r.v !== r.v) continue;
        const sx = p.time.toPx(r.t), sy = s.axis.scale.toPx(r.v);
        if (sx < pl.x || sx > pl.x + pl.w || sy < p.layout.numeric.y || sy > p.layout.numeric.y + p.layout.numeric.h) continue;
        ctx.strokeStyle = th.cursor; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- pointer hits

export interface Hit { signal: number; index: number; t: number; v: number; text: string; /** px */ dist: number }

/**
 * The sample nearest to the pointer (px, py) within radius px, over the panel's numeric signals; in a state lane,
 * the state shown under the pointer (the last sample at or before that time).
 */
export function hitTest(st: PanelState, px: number, py: number, radius = 8): Hit | null {
  for (let k = 0; k < st.signals.length; k++) {
    const s = st.signals[k], ln = s.lane;
    if (ln && px >= ln.x && px <= ln.x + ln.w && py >= ln.y && py <= ln.y + ln.h) {
      const r = readAt(s.spec.series, st.time.toData(px), "previous");
      return r ? { signal: k, index: r.index, t: r.t, v: r.v, text: r.text, dist: 0 } : null;
    }
  }
  let best: Hit | null = null;
  const ta = st.time.toData(px - radius), tb = st.time.toData(px + radius);
  for (let k = 0; k < st.signals.length; k++) {
    const s = st.signals[k];
    if (!s.axis || s.lane) continue;
    const { t, v } = s.spec.series;
    const a = lowerBound(t, Math.min(ta, tb)), b = upperBound(t, Math.max(ta, tb), a);
    for (let i = a; i < b; i++) {
      const y = v[i];
      if (y !== y) continue;
      const dx = st.time.toPx(t[i]) - px, dy = s.axis.scale.toPx(y) - py;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= radius && (!best || d < best.dist)) best = { signal: k, index: i, t: t[i], v: y, text: valueText(s.spec.series, y), dist: d };
    }
  }
  return best;
}

/** View after zooming the time range by factor about pointer x (factor < 1 zooms in). */
export function zoomView(view: View, time: Scale, px: number, factor: number): View {
  const c = time.toData(px);
  return { t0: c - (c - view.t0) * factor, t1: c + (view.t1 - c) * factor };
}
/** View after dragging the plot by dx px. */
export function panView(view: View, time: Scale, dx: number): View {
  const d = time.toData(time.p0 + dx) - time.toData(time.p0);
  return { t0: view.t0 - d, t1: view.t1 - d };
}
/** Time range of a zoom box from pointer x positions x0..x1. */
export function boxView(time: Scale, x0: number, x1: number): View {
  const a = time.toData(Math.min(x0, x1)), b = time.toData(Math.max(x0, x1));
  return { t0: a, t1: b };
}
/** First to last sample over the given series (null when none has a sample). */
export function fitAll(series: Series[]): View | null {
  let a = Infinity, b = -Infinity;
  for (const s of series) if (s.t.length) { a = Math.min(a, s.t[0]); b = Math.max(b, s.t[s.t.length - 1]); }
  if (!(b >= a)) return null;
  if (b === a) return { t0: a - 5e8, t1: b + 5e8 };
  return { t0: a, t1: b };
}

// ---------------------------------------------------------------- XY plots

/**
 * How XY points are formed. base "x": one point per sample of the X signal, paired with a sample of the Y signal;
 * base "y" the other way round. rule "previous": the partner is the last sample at or before that time (the value
 * the bus last carried); "nearest": the closest in time. Values are never interpolated. maxAgeNs: a partner further
 * than this in time gives no point (counted as no partner).
 */
export interface Pairing { base: "x" | "y"; rule: ReadRule; maxAgeNs?: number }

export interface XYPairs {
  x: Float64Array;
  y: Float64Array;
  /** Time of the base sample of each point. */
  t: Float64Array;
  count: number;
  /** Base samples in range that have no partner (none yet, or too old). */
  noPartner: number;
  /** Base samples in range where either value is NA. */
  na: number;
  /** Plain-words statement of the pairing, for the plot. */
  note: string;
}

export function pairingNote(xs: Series, ys: Series, p: Pairing): string {
  const [b, o] = p.base === "x" ? [xs, ys] : [ys, xs];
  const how = p.rule === "previous" ? "the last sample at or before that time" : "the sample nearest in time (the earlier one on a tie)";
  const age = p.maxAgeNs !== undefined ? `, if no more than ${p.maxAgeNs / 1e9} s away` : "";
  return `One point per sample of ${b.name}, paired with ${how} of ${o.name}${age}. Nothing is interpolated.`;
}

/** Pairs samples of xs and ys whose base sample lies in [t0, t1]. */
export function pairXY(xs: Series, ys: Series, p: Pairing, t0: number, t1: number): XYPairs {
  const [b, o] = p.base === "x" ? [xs, ys] : [ys, xs];
  const a = lowerBound(b.t, t0), e = upperBound(b.t, t1, a);
  const n = e - a;
  const bx = new Float64Array(n), by = new Float64Array(n), bt = new Float64Array(n);
  let count = 0, noPartner = 0, na = 0, j = 0;
  const on = o.t.length;
  for (let i = a; i < e; i++) {
    const t = b.t[i];
    while (j < on && o.t[j] <= t) j++; // o.t[j-1] <= t < o.t[j]
    let k = j - 1;
    if (p.rule === "nearest") {
      if (k < 0) k = j < on ? j : -1;
      else if (j < on && o.t[j] - t < t - o.t[k]) k = j;
    }
    if (k < 0 || (p.maxAgeNs !== undefined && Math.abs(o.t[k] - t) > p.maxAgeNs)) { noPartner++; continue; }
    const vb = b.v[i], vo = o.v[k];
    if (vb !== vb || vo !== vo) { na++; continue; }
    bx[count] = p.base === "x" ? vb : vo;
    by[count] = p.base === "x" ? vo : vb;
    bt[count++] = t;
  }
  return { x: bx, y: by, t: bt, count, noPartner, na, note: pairingNote(xs, ys, p) };
}

export interface XYSpec {
  x: Series;
  y: Series;
  xAxis: AxisSpec;
  yAxis: AxisSpec;
  pairing: Pairing;
  style?: SignalStyle;
  /** Join points in time order (default false: points only). */
  lines?: boolean;
  grid?: boolean;
}
export interface XYState {
  plot: Rect;
  xScale: Scale;
  yScale: Scale;
  xAxis: AxisState;
  yAxis: AxisState;
  pairs: XYPairs;
  /** Points outside fixed limits (not drawn). */
  outside: { left: number; right: number; above: number; below: number };
  /** True when there were too many points to draw one by one: each occupied pixel is filled instead. */
  pixelMode: boolean;
  notices: string[];
}

/** Draws an XY plot of the samples in the time view. */
export function renderXY(ctx: Ctx2D, spec: XYSpec, rect: Rect, view: View, opts: PlotOptions): XYState {
  const th = themeOf(opts), aw = opts.axisWidth ?? 62, style = spec.style ?? defaultStyle(0);
  const pairs = pairXY(spec.x, spec.y, spec.pairing, view.t0, view.t1);
  const plot: Rect = { x: rect.x + aw, y: rect.y + 4 + LEGEND_ROW * 2, w: Math.max(1, rect.w - aw - 12), h: Math.max(1, rect.h - 4 - LEGEND_ROW * 2 - 40) };
  const notices: string[] = [];
  const lim = (a: AxisSpec, arr: Float64Array) => {
    if (a.limits !== "auto" && Number.isFinite(a.limits.min) && Number.isFinite(a.limits.max) && a.limits.max > a.limits.min) return { min: a.limits.min, max: a.limits.max, fixed: true, empty: pairs.count === 0 };
    if (a.limits !== "auto") notices.push(`Axis ${axisName(a)}: the fixed limits are not valid (lowest must be below highest), so automatic limits are used.`);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pairs.count; i++) { const q = arr[i]; if (q < lo) lo = q; if (q > hi) hi = q; }
    for (const l of a.limitLines ?? []) if (Number.isFinite(l.value)) { lo = Math.min(lo, l.value); hi = Math.max(hi, l.value); }
    const r = autoLimits(lo, hi) ?? { min: 0, max: 1 };
    return { min: r.min, max: r.max, fixed: false, empty: pairs.count === 0 };
  };
  const lx = lim(spec.xAxis, pairs.x), ly = lim(spec.yAxis, pairs.y);
  const xScale = linearScale(lx.min, lx.max, plot.x, plot.x + plot.w);
  const yScale = linearScale(ly.min, ly.max, plot.y + plot.h, plot.y);
  const xAxis: AxisState = { spec: spec.xAxis, scale: xScale, ...lx, ticks: linearTicks(lx.min, lx.max, Math.max(2, Math.floor(plot.w / 80))), x: plot.y + plot.h };
  const yAxis: AxisState = { spec: spec.yAxis, scale: yScale, ...ly, ticks: linearTicks(ly.min, ly.max, Math.max(2, Math.floor(plot.h / 38))), x: plot.x };

  ctx.save();
  ctx.fillStyle = th.background; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  if (spec.grid) {
    ctx.strokeStyle = th.grid; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.beginPath();
    for (const v of xAxis.ticks.values) { const x = snap(xScale.toPx(v)); ctx.moveTo(x, plot.y); ctx.lineTo(x, plot.y + plot.h); }
    for (const v of yAxis.ticks.values) { const y = snap(yScale.toPx(v)); ctx.moveTo(plot.x, y); ctx.lineTo(plot.x + plot.w, y); }
    ctx.stroke();
  }
  // Limit lines on both axes.
  for (const [a, sc, vertical] of [[spec.xAxis, xScale, true], [spec.yAxis, yScale, false]] as const) {
    const st = vertical ? lx : ly;
    for (const l of a.limitLines ?? []) {
      if (!Number.isFinite(l.value)) continue;
      const what = `Limit line ${l.label ? `"${l.label}" ` : ""}(${fmtNum(l.value)}${a.unit ? " " + a.unit : ""}) on axis ${axisName(a)}`;
      if (l.value > st.max) { notices.push(`${what} is ${vertical ? "right of" : "above"} the axis.`); continue; }
      if (l.value < st.min) { notices.push(`${what} is ${vertical ? "left of" : "below"} the axis.`); continue; }
      const p = snap(sc.toPx(l.value));
      ctx.strokeStyle = th.limit; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath();
      if (vertical) { ctx.moveTo(p, plot.y); ctx.lineTo(p, plot.y + plot.h); } else { ctx.moveTo(plot.x, p); ctx.lineTo(plot.x + plot.w, p); }
      ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // Points outside fixed limits are counted, never drawn at the edge.
  const outside = { left: 0, right: 0, above: 0, below: 0 };
  for (let i = 0; i < pairs.count; i++) {
    const x = pairs.x[i], y = pairs.y[i];
    if (x < lx.min) outside.left++; else if (x > lx.max) outside.right++;
    if (y < ly.min) outside.below++; else if (y > ly.max) outside.above++;
  }
  const o = outside;
  if (o.left || o.right) notices.push(`${o.left + o.right} ${plural(o.left + o.right, "point")} outside the X axis limits (${o.left} left, ${o.right} right; not drawn).`);
  if (o.above || o.below) notices.push(`${o.above + o.below} ${plural(o.above + o.below, "point")} outside the Y axis limits (${o.above} above, ${o.below} below; not drawn).`);
  if (pairs.noPartner) notices.push(`${pairs.noPartner} ${plural(pairs.noPartner, "sample")} of ${spec.pairing.base === "x" ? spec.x.name : spec.y.name} had no partner sample and give no point.`);
  if (pairs.na) notices.push(`${pairs.na} ${plural(pairs.na, "pair")} with an NA value give no point.`);

  ctx.save();
  ctx.beginPath(); ctx.rect(plot.x, plot.y, plot.w, plot.h); ctx.clip();
  const pixelMode = pairs.count > plot.w * plot.h / 16 || pairs.count > 20000;
  const inside = (i: number) => pairs.x[i] >= lx.min && pairs.x[i] <= lx.max && pairs.y[i] >= ly.min && pairs.y[i] <= ly.max;
  if (pixelMode) {
    // Each pixel that holds at least one point is filled once: dense clouds stay fast and exact to the pixel.
    const W = Math.max(1, Math.ceil(plot.w)), H = Math.max(1, Math.ceil(plot.h));
    const occ = new Uint8Array(W * H);
    for (let i = 0; i < pairs.count; i++) {
      if (!inside(i)) continue;
      const cx = Math.min(W - 1, Math.floor(xScale.toPx(pairs.x[i]) - plot.x)), cy = Math.min(H - 1, Math.floor(yScale.toPx(pairs.y[i]) - plot.y));
      occ[cy * W + cx] = 1;
    }
    ctx.fillStyle = style.colour;
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        if (!occ[y * W + x]) { x++; continue; }
        const s = x;
        while (x < W && occ[y * W + x]) x++;
        ctx.fillRect(plot.x + s, plot.y + y, x - s, 1);
      }
    }
    if (spec.lines) notices.push("Too many points to join with lines at this zoom: drawn as points (each filled pixel holds at least one).");
  } else {
    if (spec.lines && pairs.count > 1) {
      ctx.strokeStyle = style.colour; ctx.lineWidth = 1.5; ctx.setLineDash(style.dash); ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < pairs.count; i++) {
        const x = xScale.toPx(pairs.x[i]), y = yScale.toPx(pairs.y[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
    for (let i = 0; i < pairs.count; i++) if (inside(i)) drawMarker(ctx, style.marker, xScale.toPx(pairs.x[i]), yScale.toPx(pairs.y[i]), 3, style.colour, th);
  }
  ctx.restore();

  // Axes and titles.
  ctx.strokeStyle = th.axis; ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.beginPath(); ctx.rect(snap(plot.x), snap(plot.y), Math.round(plot.w), Math.round(plot.h)); ctx.stroke();
  ctx.font = th.smallFont; ctx.fillStyle = th.text;
  ctx.beginPath();
  for (const v of xAxis.ticks.values) { const x = snap(xScale.toPx(v)); ctx.moveTo(x, plot.y + plot.h); ctx.lineTo(x, plot.y + plot.h + 4); }
  for (const v of yAxis.ticks.values) { const y = snap(yScale.toPx(v)); ctx.moveTo(plot.x, y); ctx.lineTo(plot.x - 4, y); }
  ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const v of xAxis.ticks.values) ctx.fillText(formatTick(v, xAxis.ticks.step), xScale.toPx(v), plot.y + plot.h + 6);
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  for (const v of yAxis.ticks.values) ctx.fillText(formatTick(v, yAxis.ticks.step), plot.x - 6, yScale.toPx(v));
  ctx.font = th.font; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.fillText(axisTitle(spec.xAxis, spec.x), plot.x + plot.w / 2, plot.y + plot.h + 22);
  ctx.save(); ctx.translate(rect.x + 12, plot.y + plot.h / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText(axisTitle(spec.yAxis, spec.y), 0, -8); ctx.restore();
  // Statement of the pairing, and the legend.
  ctx.font = th.smallFont; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = th.muted;
  ctx.fillText(fitText(ctx, pairs.note, rect.w - 8), rect.x + 4, rect.y + 4);
  drawSwatch(ctx, rect.x + 4, rect.y + 4 + LEGEND_ROW + 6, style, th);
  ctx.fillStyle = th.text;
  ctx.fillText(`${spec.y.name} against ${spec.x.name}`, rect.x + 4 + SWATCH + 4, rect.y + 4 + LEGEND_ROW);
  drawNotices(ctx, notices, plot, th);
  ctx.restore();
  return { plot, xScale, yScale, xAxis, yAxis, pairs, outside, pixelMode, notices };
}

/** The XY point nearest the pointer within radius px (index into pairs), or null. */
export function hitTestXY(st: XYState, px: number, py: number, radius = 8): { index: number; t: number; x: number; y: number; dist: number } | null {
  let best = -1, bd = radius;
  const p = st.pairs;
  for (let i = 0; i < p.count; i++) {
    const dx = st.xScale.toPx(p.x[i]) - px;
    if (dx > radius || dx < -radius) continue;
    const dy = st.yScale.toPx(p.y[i]) - py, d = Math.sqrt(dx * dx + dy * dy);
    if (d <= bd) { bd = d; best = i; }
  }
  return best < 0 ? null : { index: best, t: p.t[best], x: p.x[best], y: p.y[best], dist: bd };
}

// ---------------------------------------------------------------- drawing helpers

const snap = (v: number) => Math.round(v) + 0.5;
const plural = (n: number, w: string) => (n === 1 ? w : w + "s");
const axisName = (a: AxisSpec) => `"${a.label || a.id}"`;
const axisTitle = (a: AxisSpec, s?: Series) => {
  const label = a.label || s?.name || a.id, unit = a.unit || s?.unit || "";
  return unit ? `${label} (${unit})` : label;
};

/** A number as text without float noise (12 significant digits at most). */
export function fmtNum(v: number): string {
  if (v !== v) return "NA";
  if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
  return String(Number(v.toPrecision(12)));
}

const valueMaps = new WeakMap<object, Map<number, string>>();
/**
 * The value table's text for a sample value, if it has one. The table is keyed by raw value and the series holds
 * physical values, so each entry is turned into its physical value, raw x factor + offset (Series.factor and offset;
 * 1 and 0 when absent), with the same 64-bit arithmetic the decoder uses for a plain scaled signal (decode.ts), so a
 * decoded value and its table entry are the same number.
 */
export function tableText(s: Series, v: number): string | undefined {
  if (!s.values || !s.values.length || v !== v) return undefined;
  let m = valueMaps.get(s);
  if (!m) {
    const f = s.factor ?? 1, o = s.offset ?? 0;
    m = new Map(s.values.map(([raw, text]) => [f === 1 && o === 0 ? Number(raw) : Number(raw) * f + o, text]));
    valueMaps.set(s, m);
  }
  return m.get(v);
}

/** A sample value as text: the value table's text for that value (with the number), the number, or "NA". */
export function valueText(s: Series, v: number): string {
  if (v !== v) return "NA";
  const text = tableText(s, v);
  if (text !== undefined) return `${text} (${fmtNum(v)})`;
  return fmtNum(v) + (s.unit ? " " + s.unit : "");
}

/** Lowest and highest of the drawn points that show in the view, and the last of them (-1 when none shows). */
interface Shown { min: number; max: number; last: number }

/**
 * Which decimated points show in the view: those inside it; the one before it when a step holds it into the view or
 * a straight line joins it to a point in the view; the one after it when a straight line joins it.
 */
function visiblePoints(s: Series, d: Decimated, view: View, step: boolean): Shown {
  let min = Infinity, max = -Infinity, last = -1;
  for (let k = 0; k < d.count; k++) {
    const i = d.idx[k], t = s.t[i];
    let vis: boolean;
    if (t < view.t0) vis = step ? i + 1 < s.t.length && s.t[i + 1] > view.t0 : k + 1 < d.count && d.brk[k + 1] === 0;
    else if (t > view.t1) vis = !step && k > 0 && d.brk[k] === 0;
    else vis = true;
    if (!vis) continue;
    const v = s.v[i];
    if (v < min) min = v;
    if (v > max) max = v;
    if (t <= view.t1) last = k;
  }
  return { min, max, last };
}

// Liang-Barsky clipping of segments to a box, writing one path.
class Pen {
  ctx: Ctx2D; x0: number; y0: number; x1: number; y1: number; cx = NaN; cy = NaN; s0 = 0; s1 = 1;
  constructor(ctx: Ctx2D, box: Rect, margin: number) {
    this.ctx = ctx; this.x0 = box.x - margin; this.y0 = box.y - margin; this.x1 = box.x + box.w + margin; this.y1 = box.y + box.h + margin;
  }
  private edge(p: number, q: number): boolean {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > this.s1) return false; if (r > this.s0) this.s0 = r; }
    else { if (r < this.s0) return false; if (r < this.s1) this.s1 = r; }
    return true;
  }
  seg(ax: number, ay: number, bx: number, by: number): void {
    const dx = bx - ax, dy = by - ay;
    this.s0 = 0; this.s1 = 1;
    if (!this.edge(-dx, ax - this.x0) || !this.edge(dx, this.x1 - ax) || !this.edge(-dy, ay - this.y0) || !this.edge(dy, this.y1 - ay)) return;
    const sx = ax + this.s0 * dx, sy = ay + this.s0 * dy, ex = ax + this.s1 * dx, ey = ay + this.s1 * dy;
    if (sx !== this.cx || sy !== this.cy) this.ctx.moveTo(sx, sy);
    this.ctx.lineTo(ex, ey);
    this.cx = ex; this.cy = ey;
  }
}

const FAR = 1e7;
const clampPx = (v: number, lo: number, hi: number) => (v < lo - FAR ? lo - FAR : v > hi + FAR ? hi + FAR : v);

/** Draws the decimated points as steps or straight lines, broken at NA; a point alone between breaks gets a dot. */
function drawLine(ctx: Ctx2D, s: Series, d: Decimated, time: Scale, y: Scale, box: Rect, step: boolean, style: SignalStyle): void {
  const { t, v } = s, n = t.length;
  const pen = new Pen(ctx, box, 2);
  const X = (i: number) => clampPx(time.toPx(t[i]), box.x, box.x + box.w);
  const Y = (i: number) => clampPx(y.toPx(v[i]), box.y, box.y + box.h);
  const dots: number[] = [];
  ctx.strokeStyle = style.colour; ctx.lineWidth = 1.5; ctx.setLineDash(style.dash); ctx.lineJoin = "round";
  ctx.beginPath();
  let px = 0, py = 0, pi = -1, run = 0;
  const endRun = () => {
    // A step value holds until the next sample, even when that sample is NA; the last sample of all holds nowhere.
    if (step && pi + 1 < n) pen.seg(px, py, X(pi + 1), py);
    if (run === 1) dots.push(px, py);
  };
  for (let k = 0; k < d.count; k++) {
    const i = d.idx[k], x = X(i), yy = Y(i);
    if (k === 0 || d.brk[k]) {
      if (k > 0) endRun();
      run = 1;
    } else {
      if (step) { pen.seg(px, py, x, py); pen.seg(x, py, x, yy); } else pen.seg(px, py, x, yy);
      run++;
    }
    px = x; py = yy; pi = i;
  }
  if (d.count > 0) endRun();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = style.colour;
  for (let k = 0; k < dots.length; k += 2) {
    const x = dots[k], yy = dots[k + 1];
    if (x >= box.x - 2 && x <= box.x + box.w + 2 && yy >= box.y - 2 && yy <= box.y + box.h + 2) ctx.fillRect(x - 1.5, yy - 1.5, 3, 3);
  }
}

function drawMarkers(ctx: Ctx2D, s: Series, d: Decimated, time: Scale, y: Scale, box: Rect, style: SignalStyle, th: PlotTheme): void {
  for (let k = 0; k < d.count; k++) {
    const i = d.idx[k], x = time.toPx(s.t[i]), yy = y.toPx(s.v[i]);
    if (x < box.x - 4 || x > box.x + box.w + 4 || yy < box.y - 4 || yy > box.y + box.h + 4) continue;
    drawMarker(ctx, style.marker, x, yy, 3.5, style.colour, th);
  }
}

/** One marker shape at (x, y), radius r, filled with colour and ringed with the background so it stands out. */
export function drawMarker(ctx: Ctx2D, shape: MarkerShape, x: number, y: number, r: number, colour: string, th: PlotTheme): void {
  ctx.setLineDash([]);
  ctx.beginPath();
  switch (shape) {
    case "circle": ctx.arc(x, y, r, 0, Math.PI * 2); break;
    case "square": ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7); break;
    case "triangle": ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); break;
    case "triangle-down": ctx.moveTo(x, y + r * 1.1); ctx.lineTo(x + r, y - r * 0.8); ctx.lineTo(x - r, y - r * 0.8); ctx.closePath(); break;
    case "diamond": ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.2); ctx.lineTo(x - r, y); ctx.closePath(); break;
    case "cross": ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); break;
    case "plus": ctx.moveTo(x - r * 1.2, y); ctx.lineTo(x + r * 1.2, y); ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x, y + r * 1.2); break;
  }
  if (shape === "cross" || shape === "plus") {
    ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.stroke();
  } else {
    ctx.fillStyle = colour; ctx.fill();
    ctx.strokeStyle = th.background; ctx.lineWidth = 1; ctx.stroke();
  }
}

function drawSwatch(ctx: Ctx2D, x: number, y: number, style: SignalStyle, th: PlotTheme): void {
  ctx.strokeStyle = style.colour; ctx.lineWidth = 2; ctx.setLineDash(style.dash);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + SWATCH, y); ctx.stroke();
  ctx.setLineDash([]);
  drawMarker(ctx, style.marker, x + SWATCH / 2, y, 3.5, style.colour, th);
}

function drawLegend(ctx: Ctx2D, spec: PanelSpec, signals: SignalState[], r: Rect, th: PlotTheme): void {
  ctx.font = th.smallFont; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  let x = 0, row = 0;
  for (const it of legendItems(spec)) {
    const w = itemWidth(ctx, it);
    if (x > 0 && x + w > r.w) { row++; x = 0; }
    const yy = r.y + row * LEGEND_ROW + LEGEND_ROW / 2;
    const tx = it.swatch ? SWATCH + 4 : 0;
    if (it.swatch) drawSwatch(ctx, r.x + x, yy, signals[it.signal].style, th);
    ctx.fillStyle = th.text;
    ctx.fillText(fitText(ctx, it.text, r.w - tx), r.x + x + tx, yy);
    x += w;
  }
}

function drawYAxis(ctx: Ctx2D, a: AxisState, num: Rect, aw: number, th: PlotTheme, sigs: SignalState[]): void {
  if (num.h <= 0) return;
  const left = a.spec.side === "left", x = snap(a.x), dir = left ? -1 : 1;
  ctx.strokeStyle = th.axis;
  ctx.beginPath(); ctx.moveTo(x, num.y); ctx.lineTo(x, num.y + num.h);
  for (const v of a.ticks.values) { const y = snap(a.scale.toPx(v)); ctx.moveTo(x, y); ctx.lineTo(x + dir * 4, y); }
  ctx.stroke();
  ctx.font = th.smallFont; ctx.fillStyle = th.text; ctx.textAlign = left ? "right" : "left"; ctx.textBaseline = "middle";
  for (const v of a.ticks.values) ctx.fillText(formatTick(v, a.ticks.step), x + dir * 6, a.scale.toPx(v));
  // Title, turned to run along the axis, at the axis column's outer edge; the markers of its signals beside it.
  const title = axisTitle(a.spec) + (a.fixed ? " · fixed" : "") + (a.empty ? " · no data in view" : "");
  ctx.save();
  ctx.font = th.smallFont; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = th.text;
  const tx = a.x + dir * (aw - 9), ty = num.y + num.h / 2;
  ctx.translate(tx, ty); ctx.rotate(left ? -Math.PI / 2 : Math.PI / 2);
  ctx.fillText(fitText(ctx, title, Math.max(20, num.h - 14 * sigs.length - 4)), 0, 0);
  ctx.restore();
  let my = num.y + 7;
  for (const s of sigs) { drawMarker(ctx, s.style.marker, tx, my, 3.2, s.style.colour, th); my += 12; }
}

function drawDirectLabels(ctx: Ctx2D, signals: SignalState[], shown: Map<SignalState, Shown>, time: Scale, box: Rect, th: PlotTheme): void {
  ctx.font = th.smallFont;
  const labels: { y: number; text: string; w: number; s: SignalState; x: number }[] = [];
  for (const s of signals) {
    const k = shown.get(s)?.last ?? -1;
    if (!s.dec || !s.axis || k < 0) continue;
    const se = s.spec.series;
    const i = s.dec.idx[k];
    const y = s.axis.scale.toPx(se.v[i]);
    if (y < box.y || y > box.y + box.h) continue;
    const text = se.name, w = ctx.measureText(text).width + 12;
    const x = Math.min(Math.max(time.toPx(se.t[i]), box.x) + 6, box.x + box.w - w - 2);
    labels.push({ y, text, w, s, x });
  }
  labels.sort((a, b) => a.y - b.y);
  for (let k = 1; k < labels.length; k++) if (labels[k].y - labels[k - 1].y < 13) labels[k].y = labels[k - 1].y + 13;
  const over = labels.length ? labels[labels.length - 1].y - (box.y + box.h - 7) : 0;
  if (over > 0) for (const l of labels) l.y -= over;
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  for (const l of labels) {
    drawMarker(ctx, l.s.style.marker, l.x + 4, l.y, 3, l.s.style.colour, th);
    ctx.fillStyle = th.text;
    haloText(ctx, l.text, l.x + 11, l.y, th);
  }
}

function drawNotices(ctx: Ctx2D, notices: string[], plot: Rect, th: PlotTheme): void {
  if (!notices.length) return;
  ctx.font = th.smallFont; ctx.textAlign = "left"; ctx.textBaseline = "top";
  const lines = notices.map((n) => fitText(ctx, n, plot.w - 12));
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 8, h = lines.length * 14 + 4;
  ctx.globalAlpha = 0.88; ctx.fillStyle = th.background; ctx.fillRect(plot.x + 2, plot.y + 2, w, h); ctx.globalAlpha = 1;
  ctx.strokeStyle = th.axis; ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.beginPath(); ctx.rect(plot.x + 2.5, plot.y + 2.5, w, h); ctx.stroke();
  ctx.fillStyle = th.text;
  lines.forEach((l, k) => ctx.fillText(l, plot.x + 6, plot.y + 4 + k * 14));
}

function haloText(ctx: Ctx2D, text: string, x: number, y: number, th: PlotTheme): void {
  const fill = ctx.fillStyle;
  ctx.strokeStyle = th.background; ctx.lineWidth = 3; ctx.lineJoin = "round";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** Shortens text with "…" to fit width px. */
function fitText(ctx: Ctx2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let lo = 0, hi = text.length;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ctx.measureText(text.slice(0, m) + "…").width <= width) lo = m; else hi = m - 1; }
  return text.slice(0, lo) + "…";
}

// ---------------------------------------------------------------- state bands

/** One band of a value-table signal: a state held from t0 to t1, or MIXED for several states within a pixel. */
export interface Band { x0: number; x1: number; v: number; mixed: boolean }

/**
 * The bands a value-table signal shows in [x0, x1) of the time scale. Each sample's state holds until the next
 * sample; an NA sample leaves a gap; the last sample of all marks only its own time. Exact per sample when the view
 * holds at most 2 samples per pixel; otherwise per pixel column, where a column with more than one state is "mixed".
 */
export function stateBands(s: Series, view: View, time: Scale, columns: number): { bands: Band[]; inView: number } {
  const { t, v } = s, n = t.length;
  const start = lowerBound(t, view.t0), end = upperBound(t, view.t1, start), inView = end - start;
  const bands: Band[] = [];
  const add = (x0: number, x1: number, val: number, mixed: boolean) => {
    const last = bands[bands.length - 1];
    if (last && Math.abs(last.x1 - x0) < 1e-9 && last.mixed === mixed && (mixed || last.v === val)) last.x1 = x1;
    else bands.push({ x0, x1, v: val, mixed });
  };
  const L = time.toPx(view.t0), R = time.toPx(view.t1);
  if (inView <= columns * 2) {
    for (let i = Math.max(0, start - 1); i < end; i++) {
      const val = v[i];
      if (val !== val) continue;
      const a = Math.max(L, time.toPx(t[i]));
      const b = i + 1 < n ? Math.min(R, time.toPx(t[i + 1])) : Math.min(R, time.toPx(t[i]) + 1);
      if (b > a) add(a, b, val, false);
    }
    return { bands, inView };
  }
  const p = pyramidFor(v);
  const cols = Math.max(1, Math.floor(columns)), dt = (view.t1 - view.t0) / cols, w = (R - L) / cols;
  let a = start;
  for (let c = 0; c < cols; c++) {
    const b = c === cols - 1 ? end : lowerBound(t, view.t0 + (c + 1) * dt, a, end);
    const held = a > 0 ? v[a - 1] : NaN;
    let val = NaN, mixed = false;
    if (b === a) val = held;
    else {
      const [mn, mx] = argMinMax(v, p, a, b);
      if (mn < 0) val = held;
      else if (v[mn] === v[mx] && (held !== held || held === v[mn])) val = v[mn];
      else mixed = true;
    }
    if (mixed) add(L + c * w, L + (c + 1) * w, NaN, true);
    else if (val === val) add(L + c * w, L + (c + 1) * w, val, false);
    a = b;
  }
  return { bands, inView };
}

function drawStates(ctx: Ctx2D, s: Series, style: SignalStyle, lane: Rect, view: View, time: Scale, opts: PlotOptions): { inView: number; mixed: boolean } {
  const th = themeOf(opts);
  const cols = Math.max(1, Math.round(lane.w * (opts.pixelRatio ?? 1)));
  const { bands, inView } = stateBands(s, view, time, cols);
  const y = lane.y + 2, h = Math.max(1, lane.h - 4);
  let mixed = false, alt = 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(lane.x, lane.y, lane.w, lane.h); ctx.clip();
  ctx.font = th.smallFont; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const b of bands) {
    ctx.fillStyle = style.colour;
    if (b.mixed) { mixed = true; ctx.globalAlpha = 0.75; ctx.fillRect(b.x0, y, b.x1 - b.x0, h); ctx.globalAlpha = 1; continue; }
    ctx.globalAlpha = alt++ % 2 ? 0.32 : 0.14;
    ctx.fillRect(b.x0, y, b.x1 - b.x0, h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.colour; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(snap(b.x0), y); ctx.lineTo(snap(b.x0), y + h); ctx.stroke();
    const label = tableText(s, b.v) ?? valueText(s, b.v);
    const tw = ctx.measureText(label).width;
    if (tw + 6 <= b.x1 - b.x0) { ctx.fillStyle = th.text; ctx.fillText(label, (b.x0 + b.x1) / 2, y + h / 2); }
  }
  for (const b of bands) if (b.mixed && b.x1 - b.x0 >= 70) {
    ctx.fillStyle = th.background; ctx.fillText("many changes", (b.x0 + b.x1) / 2, y + h / 2);
  }
  ctx.restore();
  return { inView, mixed };
}
