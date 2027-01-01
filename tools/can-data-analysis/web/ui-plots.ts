// The Plots tab: signal picker, stacked plots sharing the time axis, per-plot axes, cursors A and B with their values
// in the legend and in a table with statistics from A to B (plot-stats.ts), the trace's selected row as a mark (T), zoom,
// pan, fit and keys, wheel and touch gestures (plot-gesture.ts: the wheel scrolls the page unless Ctrl or ⌘ is held),
// "Add signal" as a sheet on narrow screens, "Export…" to Convert, and XY plots. The worker decodes each signal and builds its lowest/highest index (plot-decimate.ts);
// this file draws with the plot engine (plot.ts) on a canvas sized for the screen's pixel ratio. Browser only.
import type { FromWorker } from "./worker.ts";
import type { SigRef } from "./signals.ts";
import { refKey, msgLabel } from "./signals.ts";
import type { Series } from "./series.ts";
import { toast } from "./toast.ts";
import type { App } from "./ui-common.ts";
import { $, esc, nf } from "./ui-common.ts";
import {
  renderStack, renderXY, cursorTable, hitTest, hitTestXY, zoomView, panView, boxView, fitAll, defaultStyle, valueText, fmtNum, readAt,
} from "./plot.ts";
import type { AxisSpec, PanelSpec, PlotOptions, SignalStyle, StackState, View, XYState, XYSpec, Cursors, LineMode, MarkerShape } from "./plot.ts";
import { formatTime, formatDuration, linearScale } from "./plot-axes.ts";
import type { TimeMode } from "./plot-axes.ts";
import { adoptPyramid } from "./plot-decimate.ts";
import { renderPicker, onCatalogue, timelineOf, setTimeline, entryOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";
import { icon } from "./icons.ts";
import { rangeStats, TW_GAP_TEXT } from "./plot-stats.ts";
import type { RangeStats } from "./plot-stats.ts";
import { wheelAction, pinchView, shiftView } from "./plot-gesture.ts";
import { initPlotExport } from "./ui-plot-export.ts";
import type { RefMap, PlotsState, PlotPanelState } from "./config.ts";

interface PSig {
  ref: SigRef;
  rk: string;
  label: string;
  unit: string;
  /** Has a value table: drawn as labelled state bands in a lane of its own, with no Y axis. */
  states: boolean;
  series: Series | null;
  state: "loading" | "ok" | "none";
  note: string;
  style: SignalStyle;
  line: LineMode;
  markers: boolean;
  /** Hidden from the plot (eye button); it stays in the list. */
  hidden: boolean;
}
interface PAxis { unit: string; side: "left" | "right"; auto: boolean; min: string; max: string }
interface PPanel { id: number; sigs: PSig[]; axes: Map<string, PAxis>; grid: boolean }

export interface PlotsUi {
  onMessage(m: FromWorker): void;
  shown(): void;
  hidden(): void;
  dataChanged(): void;
  /** Signals now in the plots (for "Add the plotted signals" in Convert). */
  plotted(): SigRef[];
  /** Adds signals from the other tabs, each to the first plot that has its unit, or to a new one; those already plotted stay as they are. */
  add(list: SigEntry[]): void;
  /** Shows this time range (ns on the plots' time line); false when nothing is plotted yet. */
  showRange(t0: number, t1: number): boolean;
  /** The time line was laid out anew: the zoom and the cursors, which name times on the old one, are dropped. */
  timesChanged(): boolean;
  /** The trace's selected row (its file and time in the file's own count, ns), marked T on the plots; null: none. */
  setTraceMark(m: { fileId: number; ft: number } | null): void;
  /** Everything set in the tab, for the configuration file (config.ts). */
  getState(map: RefMap): PlotsState;
  /** Replaces the plots with saved ones; signals the open files do not give are passed to `report` and left out. */
  setState(s: PlotsState, map: RefMap, report: (text: string) => void): void;
}

/** A small picture of a signal's line (colour and dash) and marker shape, for its row under the plot. */
function swatchSvg(st: SignalStyle): string {
  const shapes: Record<MarkerShape, string> = {
    circle: `<circle cx="17" cy="7" r="3.5"/>`,
    square: `<rect x="14" y="4" width="6" height="6"/>`,
    triangle: `<path d="M17 3 20.5 10h-7z"/>`,
    "triangle-down": `<path d="M17 11 20.5 4h-7z"/>`,
    diamond: `<path d="M17 2.5 20.5 7 17 11.5 13.5 7z"/>`,
    cross: `<path d="M14 4l6 6M20 4l-6 6" fill="none" stroke-width="2"/>`,
    plus: `<path d="M13.5 7h7M17 3.5v7" fill="none" stroke-width="2"/>`,
  };
  return `<svg class="sw" viewBox="0 0 34 14" aria-hidden="true" focusable="false"><path d="M1 7h32" stroke="${st.colour}" stroke-width="2.5" fill="none"${st.dash.length ? ` stroke-dasharray="${st.dash.join(" ")}"` : ""}/><g fill="${st.colour}" stroke="${st.colour}">${shapes[st.marker]}</g></svg>`;
}

const PANEL_H = 230, TIME_AXIS_H = 48, XY_H = 440;

export function initPlots(app: App, requestCatalogue: () => void, showInTrace: (t: number) => void): PlotsUi {
  const canvas = $("plotCanvas") as HTMLCanvasElement;
  const wrap = $("plotWrap");
  const panels: PPanel[] = [];
  let nextPanel = 1, styleIndex = 0, qid = 0;
  let view: View | null = null;
  let userView = false;
  let cursors: Cursors = {};
  let st: StackState | null = null;
  let xyState: XYState | null = null;
  let visible = false, stale = true;
  let kind: "time" | "xy" = "time";
  let traceMark: { fileId: number; ft: number } | null = null;
  const waiting = new Map<number, string[]>();

  const allSigs = () => panels.flatMap((p) => p.sigs);
  const axisKey = (unit: string) => unit || "(no unit)";

  // ---------------------------------------------------------------- picker

  const search = $("sigSearch") as HTMLInputElement;
  const target = $("sigTarget") as HTMLSelectElement;
  function fillTargets(): void {
    const old = target.value;
    target.innerHTML = panels.map((p, k) => `<option value="${p.id}">Plot ${k + 1}</option>`).join("") + `<option value="new">A new plot</option>`;
    target.value = [...target.options].some((o) => o.value === old) ? old : panels.length ? String(panels[panels.length - 1].id) : "new";
  }
  function renderList(): void {
    const on = new Set(allSigs().map((s) => s.rk));
    $("sigNote").textContent = renderPicker($("sigList"), search.value, (e) => addSignal(e, target.value === "new" ? null : Number(target.value)), (rk) => on.has(rk));
  }
  search.addEventListener("input", renderList);
  onCatalogue(() => { renderList(); fillXY(); });

  // On a narrow screen the picker is not above the plot: "+ Add signal" opens it as a sheet (a modal dialog), and
  // closing the sheet puts it back where it was. The same element and its handlers serve both.
  const picker = $("plotPicker"), sheet = $("sigSheet") as HTMLDialogElement;
  const pickerHome = picker.parentElement!, pickerNext = picker.nextSibling;
  const narrow = window.matchMedia("(max-width: 760px)");
  const closeSheet = () => { if (sheet.open) sheet.close(); };
  $("sigSheetOpen").addEventListener("click", () => {
    if (sheet.open) return;
    sheet.querySelector(".sheetbox")!.append(picker);
    sheet.showModal();
    renderList();
  });
  sheet.addEventListener("close", () => { pickerHome.insertBefore(picker, pickerNext); });
  // A click on the dimmed backdrop (the dialog itself, outside its box) closes it too.
  sheet.addEventListener("click", (ev) => { if (ev.target === sheet) closeSheet(); });
  $("sigSheetClose").addEventListener("click", closeSheet);
  narrow.addEventListener("change", () => { if (!narrow.matches) closeSheet(); });

  // ---------------------------------------------------------------- panels and signals

  function addSignal(e: SigEntry, panelId: number | null): void {
    let p = panelId === null ? undefined : panels.find((x) => x.id === panelId);
    if (!p) { p = { id: nextPanel++, sigs: [], axes: new Map(), grid: true }; panels.push(p); }
    if (p.sigs.some((s) => s.rk === e.rk)) { status(`${e.label} is already in that plot.`); return; }
    const sig: PSig = {
      ref: e.ref, rk: e.rk, label: `${msgLabel(e.msg)} · ${e.sig.longName ?? e.sig.name}`, unit: e.sig.unit, states: e.sig.states, series: null, state: "loading", note: "",
      style: defaultStyle(styleIndex++), line: "step", markers: false, hidden: false,
    };
    p.sigs.push(sig);
    const ak = axisKey(e.sig.unit);
    if (!sig.states && !p.axes.has(ak)) p.axes.set(ak, { unit: e.sig.unit, side: p.axes.size % 2 ? "right" : "left", auto: true, min: "", max: "" });
    request([sig]);
    fillTargets();
    target.value = String(p.id);
    renderList();
    renderPanels();
    fillXY();
    draw();
    status(`${sig.label} added to plot ${panels.indexOf(p) + 1}; decoding…`);
  }

  function status(t: string): void { $("plotHover").textContent = t; }

  function request(list: PSig[]): void {
    if (!list.length) return;
    const q = ++qid;
    waiting.set(q, list.map((s) => s.rk));
    app.send({ type: "series", qid: q, refs: list.map((s) => s.ref), offsets: offsets() });
  }
  function offsets(): Record<number, number> {
    const o: Record<number, number> = {};
    for (const f of app.logs()) o[f.id] = f.offset;
    return o;
  }

  function removeSignal(p: PPanel, rk: string): void {
    const at = panels.indexOf(p), k = p.sigs.findIndex((s) => s.rk === rk), gone = p.sigs[k];
    if (!gone) return;
    const ak = axisKey(gone.unit), axis = p.axes.get(ak);
    toast(`${gone.label} removed from the plot.`, [["Undo", () => {
      // Back in its place; the plot itself too, if it was the last one in it. Signals added since stay.
      if (!panels.includes(p)) { if (panels.some((x) => x.id === p.id)) p.id = nextPanel++; panels.splice(Math.min(at, panels.length), 0, p); }
      if (!p.sigs.some((s) => s.rk === rk)) p.sigs.splice(Math.min(k, p.sigs.length), 0, gone);
      if (!gone.states && axis && !p.axes.has(ak)) p.axes.set(ak, axis);
      request([gone]);
      fillTargets(); renderList(); renderPanels(); fillXY(); draw();
    }]]);
    p.sigs = p.sigs.filter((s) => s.rk !== rk);
    const units = new Set(p.sigs.filter((s) => !s.states).map((s) => axisKey(s.unit)));
    for (const k of [...p.axes.keys()]) if (!units.has(k)) p.axes.delete(k);
    if (!p.sigs.length) panels.splice(panels.indexOf(p), 1);
    fillTargets(); renderList(); renderPanels(); fillXY(); draw();
  }

  function moveSignal(from: PPanel, rk: string, toId: number | null): void {
    const s = from.sigs.find((x) => x.rk === rk);
    if (!s) return;
    let to = toId === null ? undefined : panels.find((x) => x.id === toId);
    if (to === from) return;
    if (!to) { to = { id: nextPanel++, sigs: [], axes: new Map(), grid: true }; panels.push(to); }
    if (to.sigs.some((x) => x.rk === rk)) return;
    from.sigs = from.sigs.filter((x) => x !== s);
    to.sigs.push(s);
    const ak = axisKey(s.unit);
    if (!s.states && !to.axes.has(ak)) to.axes.set(ak, { ...(from.axes.get(ak) ?? { unit: s.unit, side: "left", auto: true, min: "", max: "" }) });
    const units = new Set(from.sigs.filter((x) => !x.states).map((x) => axisKey(x.unit)));
    for (const k of [...from.axes.keys()]) if (!units.has(k)) from.axes.delete(k);
    if (!from.sigs.length) panels.splice(panels.indexOf(from), 1);
    fillTargets(); renderPanels(); draw();
  }

  /**
   * Under the plot, per plot: one compact row per signal (line and marker swatch, name, samples, hide or show, a
   * menu for line, markers and moving it, remove), the grid button and the axes (folded; side and limits).
   */
  function renderPanels(): void {
    const box = $("panelList");
    // Keep what was open and where the focus was across the redraw.
    const openAxes = new Set([...box.querySelectorAll<HTMLDetailsElement>("details.axes[open]")].map((d) => d.closest<HTMLElement>(".pset")?.dataset.p));
    const openMenu = (box.querySelector("details.rowmenu[open]")?.closest("li") as HTMLElement | null)?.dataset.rk;
    const act = document.activeElement as HTMLElement | null;
    const focus = act && box.contains(act) ? { p: act.closest<HTMLElement>(".pset")?.dataset.p, rk: act.closest<HTMLElement>("li")?.dataset.rk ?? act.closest<HTMLElement>("li")?.dataset.ax, act: act.dataset.act ?? (act.tagName === "SUMMARY" ? "menu" : "") } : null;
    box.innerHTML = panels.map((p, k) => {
      const sigs = p.sigs.map((s) => {
        const name = `${s.label}${s.unit ? ` (${s.unit})` : ""}`;
        const state = s.state === "loading" ? "decoding…" : s.state === "none" ? s.note || "no samples" : `${nf(s.series!.t.length)} samples${s.note ? "; " + s.note : ""}`;
        return `
        <li class="psig${s.hidden ? " off" : ""}" data-rk="${esc(s.rk)}">${swatchSvg(s.style)}
          <span class="pname" title="${esc(s.ref.signal)}">${esc(name)}</span>
          <span class="pstate">${esc(state)}${s.hidden ? ", hidden" : ""}</span>
          <button type="button" class="ibtn" data-act="hide" aria-pressed="${s.hidden}" aria-label="Hide ${esc(s.label)}" data-tip="${s.hidden ? "Show on the plot" : "Hide from the plot"}">${icon(s.hidden ? "eyeOff" : "eye")}</button>
          <details class="menu rowmenu"${openMenu === s.rk ? " open" : ""}><summary aria-label="Line, markers and plot for ${esc(s.label)}" data-tip="Line, markers, move to another plot">${icon("more")}</summary><div class="menubody">
            <label>Line <select data-act="line"><option value="step"${s.line === "step" ? " selected" : ""}>steps (hold each value)</option><option value="straight"${s.line === "straight" ? " selected" : ""}>straight between samples</option></select></label>
            <label><input type="checkbox" data-act="markers"${s.markers ? " checked" : ""} /> Sample markers</label>
            <label>Move to <select data-act="move"><option value="">—</option>${panels.filter((q) => q !== p).map((q) => `<option value="${q.id}">Plot ${panels.indexOf(q) + 1}</option>`).join("")}<option value="new">a new plot</option></select></label>
          </div></details>
          <button type="button" class="ibtn" data-act="remove" aria-label="Remove ${esc(s.label)}" data-tip="Remove from the plot">${icon("close")}</button></li>`;
      }).join("");
      const axes = [...p.axes.entries()].map(([ak, a]) => `
        <li data-ax="${esc(ak)}"><strong>${esc(ak)}</strong>
          <label>Side <select data-act="side"><option value="left"${a.side === "left" ? " selected" : ""}>left</option><option value="right"${a.side === "right" ? " selected" : ""}>right</option></select></label>
          <label><input type="checkbox" data-act="auto"${a.auto ? " checked" : ""} /> automatic limits</label>
          <label>lowest <input type="number" step="any" data-act="min" value="${esc(a.min)}"${a.auto ? " disabled" : ""} /></label>
          <label>highest <input type="number" step="any" data-act="max" value="${esc(a.max)}"${a.auto ? " disabled" : ""} /></label></li>`).join("");
      const axNote = [...p.axes.entries()].map(([ak, a]) => `${ak} ${a.side}, ${a.auto ? "automatic" : `fixed ${a.min || "NA"} to ${a.max || "NA"}`}`).join("; ");
      return `<div class="pset" data-p="${p.id}"><h3 class="small">Plot ${k + 1} <button type="button" class="ibtn" data-act="grid" aria-pressed="${p.grid}" aria-label="Grid on plot ${k + 1}" data-tip="Grid on or off (G: every plot)">${icon("grid")}</button></h3>
        <ul class="psigs">${sigs}</ul>${axes ? `<details class="axes"${openAxes.has(String(p.id)) ? " open" : ""}><summary>Axes <span class="summary-note">${esc(axNote)}</span></summary><div class="details-body"><p class="muted">Signals with the same unit share one axis; fixed limits that hide samples say so on the plot.</p><ul class="paxes">${axes}</ul></div></details>` : ""}</div>`;
    }).join("");
    box.querySelectorAll<HTMLElement>(".pset").forEach((el) => {
      const p = panels.find((x) => x.id === Number(el.dataset.p))!;
      el.querySelector<HTMLElement>('[data-act="grid"]')!.addEventListener("click", () => { p.grid = !p.grid; renderPanels(); draw(); });
      el.querySelectorAll<HTMLElement>("li[data-rk]").forEach((li) => {
        const rk = li.dataset.rk!;
        const s = p.sigs.find((x) => x.rk === rk)!;
        li.querySelector('[data-act="hide"]')!.addEventListener("click", () => { s.hidden = !s.hidden; renderPanels(); draw(); status(`${s.label} ${s.hidden ? "hidden from" : "shown on"} the plot.`); });
        li.querySelector('[data-act="line"]')!.addEventListener("change", (ev) => { s.line = (ev.target as HTMLSelectElement).value as LineMode; draw(); });
        li.querySelector('[data-act="markers"]')!.addEventListener("change", (ev) => { s.markers = (ev.target as HTMLInputElement).checked; draw(); });
        li.querySelector('[data-act="move"]')!.addEventListener("change", (ev) => { const v = (ev.target as HTMLSelectElement).value; if (v) moveSignal(p, rk, v === "new" ? null : Number(v)); });
        li.querySelector('[data-act="remove"]')!.addEventListener("click", () => { removeSignal(p, rk); status(`${s.label} removed.`); });
      });
      el.querySelectorAll<HTMLElement>("li[data-ax]").forEach((li) => {
        const a = p.axes.get(li.dataset.ax!)!;
        li.querySelector('[data-act="side"]')!.addEventListener("change", (ev) => { a.side = (ev.target as HTMLSelectElement).value as "left" | "right"; renderPanels(); draw(); });
        li.querySelector('[data-act="auto"]')!.addEventListener("change", (ev) => {
          a.auto = (ev.target as HTMLInputElement).checked;
          if (!a.auto && st) {
            // Start fixed limits from what the axis shows now.
            const ps = st.panels[panels.indexOf(p)];
            const ax = ps?.axes.find((x) => x.spec.id === li.dataset.ax);
            if (ax && a.min === "" && a.max === "") { a.min = fmtNum(ax.min); a.max = fmtNum(ax.max); }
          }
          renderPanels(); draw();
        });
        for (const which of ["min", "max"] as const) li.querySelector(`[data-act="${which}"]`)!.addEventListener("change", (ev) => { a[which] = (ev.target as HTMLInputElement).value; renderPanels(); draw(); });
      });
    });
    if (focus) {
      const ps = box.querySelector<HTMLElement>(`.pset[data-p="${focus.p}"]`);
      const row = focus.rk ? ps?.querySelector<HTMLElement>(`li[data-rk="${CSS.escape(focus.rk)}"], li[data-ax="${CSS.escape(focus.rk)}"]`) : ps;
      const el = focus.act === "menu" ? row?.querySelector<HTMLElement>("summary") : focus.act ? row?.querySelector<HTMLElement>(`[data-act="${focus.act}"]`) : null;
      (el ?? ps?.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });
    }
  }

  /** Each shown signal's values at the cursors, for its legend line: "A 12.5  B 14  B−A 1.5". */
  function legendNote(s: Series): string | undefined {
    if (cursors.a === undefined && cursors.b === undefined) return undefined;
    const at = (t: number | undefined) => { if (t === undefined) return null; const r = readAt(s, t); return r ? r : undefined; };
    const a = at(cursors.a), b = at(cursors.b);
    const txt = (r: ReturnType<typeof at>) => (r === undefined ? "no sample" : r ? valueText(s, r.v) : "");
    const parts: string[] = [];
    if (cursors.a !== undefined) parts.push(`A ${txt(a)}`);
    if (cursors.b !== undefined) parts.push(`B ${txt(b)}`);
    if (a && b && !s.values?.length) { const d = b.v - a.v; parts.push(`B−A ${Number.isNaN(d) ? "NA" : fmtNum(d) + (s.unit ? ` ${s.unit}` : "")}`); }
    return parts.join("   ");
  }

  function specs(): PanelSpec[] {
    return panels.map((p) => {
      const shown = p.sigs.filter((s) => s.series && !s.hidden);
      return {
        grid: p.grid,
        axes: [...p.axes.entries()].filter(([ak]) => shown.some((s) => !s.states && axisKey(s.unit) === ak)).map(([ak, a]): AxisSpec => ({
          id: ak, label: shown.filter((s) => !s.states && axisKey(s.unit) === ak).map((s) => s.series?.name ?? s.ref.signal).join(", "), unit: a.unit, side: a.side,
          limits: a.auto ? "auto" : { min: a.min === "" ? NaN : Number(a.min), max: a.max === "" ? NaN : Number(a.max) },
        })),
        signals: shown.map((s) => ({ series: s.series!, axis: axisKey(s.unit), style: s.style, line: s.line, markers: s.markers, legendNote: legendNote(s.series!) })),
      };
    });
  }

  // ---------------------------------------------------------------- XY

  const xSel = $("xySel") as HTMLSelectElement, ySel = $("ySel") as HTMLSelectElement;
  function fillXY(): void {
    const list = allSigs();
    for (const [sel, pick] of [[xSel, 0], [ySel, 1]] as const) {
      const old = sel.value;
      sel.innerHTML = list.length ? list.map((s) => `<option value="${esc(s.rk)}">${esc(s.label)}</option>`).join("") : `<option value="">Add signals to the plots first</option>`;
      if ([...sel.options].some((o) => o.value === old)) sel.value = old;
      else if (list[pick]) sel.value = list[pick].rk;
    }
    // X and Y start as two different signals, numeric ones first.
    if (xSel.value === ySel.value && list.length > 1) {
      const other = list.find((s) => s.rk !== xSel.value && !s.states) ?? list.find((s) => s.rk !== xSel.value);
      if (other) ySel.value = other.rk;
    }
  }
  for (const id of ["xySel", "ySel", "xyBase", "xyRule", "xyAge", "xyLines"]) $(id).addEventListener("change", () => draw());
  document.querySelectorAll<HTMLInputElement>('input[name="plotKind"]').forEach((r) => r.addEventListener("change", () => {
    kind = r.value as "time" | "xy";
    $("xyBar").hidden = kind !== "xy";
    draw();
  }));

  // ---------------------------------------------------------------- drawing

  function timeMode(): TimeMode {
    const tl = timelineOf();
    const sel = $("plotTime") as HTMLSelectElement;
    const abs = sel.querySelector('option[value="abs"]') as HTMLOptionElement;
    abs.disabled = tl.zeroMs === null;
    abs.textContent = tl.zeroMs === null ? tl.ownZero ? "Clock as recorded (not while every file starts at zero)" : "Clock as recorded (no start time in the files)" : "Clock as recorded";
    if (sel.value === "abs" && tl.zeroMs !== null) return { kind: "absolute", startMs: tl.zeroMs };
    if (sel.value === "abs") sel.value = "rel";
    return { kind: "relative" };
  }
  $("plotTime").addEventListener("change", () => { draw(); });

  function opts(): PlotOptions {
    return { time: timeMode(), pixelRatio: window.devicePixelRatio || 1 };
  }

  let drawQueued = false;
  function draw(): void {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(() => { drawQueued = false; drawNow(); });
  }

  let boxSel: { x0: number; x1: number } | null = null;

  /** The XY plot as chosen in its toolbar, or null until both signals are decoded. */
  function xySpec(): XYSpec | null {
    const sigs = allSigs();
    const xs = sigs.find((s) => s.rk === xSel.value)?.series, ys = sigs.find((s) => s.rk === ySel.value)?.series;
    if (!xs || !ys) return null;
    const age = ($("xyAge") as HTMLInputElement).value;
    return {
      x: xs, y: ys, grid: true, lines: ($("xyLines") as HTMLInputElement).checked,
      xAxis: { id: "x", label: xs.name, unit: xs.unit, side: "left", limits: "auto" },
      yAxis: { id: "y", label: ys.name, unit: ys.unit, side: "left", limits: "auto" },
      pairing: { base: ($("xyBase") as HTMLSelectElement).value as "x" | "y", rule: ($("xyRule") as HTMLSelectElement).value as "previous" | "nearest", ...(age !== "" && Number(age) >= 0 ? { maxAgeNs: Number(age) * 1e9 } : {}) },
      style: sigs.find((s) => s.rk === ySel.value)!.style,
    };
  }

  function drawNow(): void {
    if (!visible) return;
    const sigs = allSigs();
    $("plotEmpty").hidden = sigs.length > 0;
    const loaded = sigs.filter((s) => s.series);
    if (!view || !userView) { const f = fitAll(loaded.map((s) => s.series!)); if (f) view = f; }
    const cssW = Math.max(320, wrap.clientWidth);
    const cssH = kind === "xy" ? XY_H : panels.length ? panels.length * PANEL_H + TIME_AXIS_H : 0;
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    st = null; xyState = null;
    const msgs: string[] = [];
    if (!ctx || !cssH || !view) { renderCursorTable(); $("plotMsgs").innerHTML = ""; return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const o = opts();
    const rect = { x: 0, y: 0, w: cssW, h: cssH };
    if (kind === "xy") {
      const xy = xySpec();
      if (xy) {
        xyState = renderXY(ctx, xy, rect, view, o);
        msgs.push(`XY plot of the samples between ${formatTime(view.t0, o.time, 3)} and ${formatTime(view.t1, o.time, 3)} (the time view of the plots). ${xyState.pairs.count} points.`);
      } else {
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cssW, cssH);
        msgs.push("Choose an X and a Y signal that have been decoded.");
      }
    } else {
      st = renderStack(ctx, specs(), rect, view, o, { ...cursors, trace: traceTime() });
      st.panels.forEach((ps, k) => { for (const n of ps.notices) msgs.push(`Plot ${k + 1}: ${n}`); for (const n of ps.messages) msgs.push(`Plot ${k + 1}: ${n}`); });
      if (boxSel && st.panels[0]) {
        const pl = st.layout;
        ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = "#0072B2";
        ctx.fillRect(Math.min(boxSel.x0, boxSel.x1), 0, Math.abs(boxSel.x1 - boxSel.x0), pl.time.y);
        ctx.restore();
      }
    }
    for (const s of sigs) if (s.state === "none") msgs.push(`${s.label}: ${s.note || "no samples"}.`);
    $("plotMsgs").innerHTML = msgs.map((m) => `<li>${esc(m)}</li>`).join("");
    renderCursorTable();
  }

  /** Statistics between A and B, kept per series while the cursors stay put (a redraw while panning reuses them). */
  const statsMemo = new WeakMap<Series, { a: number; b: number; r: RangeStats }>();
  function statsOf(s: Series, a: number, b: number): RangeStats {
    const m = statsMemo.get(s);
    if (m && m.a === a && m.b === b) return m.r;
    const r = rangeStats(s, a, b);
    statsMemo.set(s, { a, b, r });
    return r;
  }

  function renderCursorTable(): void {
    const tbl = $("cursorTable");
    const sigs = allSigs().filter((s) => s.series && !s.hidden);
    if (!sigs.length || (cursors.a === undefined && cursors.b === undefined)) {
      tbl.innerHTML = sigs.length ? `<caption>Click the plot to place cursor A (and B: choose it in the toolbar) to see values here and in the legend. With both placed, the table also gives statistics from A to B.</caption>` : "";
      return;
    }
    const o = opts();
    const rows = cursorTable(sigs.map((s) => s.series!), cursors.a, cursors.b);
    const both = cursors.a !== undefined && cursors.b !== undefined;
    const t = (x: number | undefined) => (x === undefined ? "not placed" : formatTime(x, o.time, 6));
    const cell = (r: (typeof rows)[number]["a"], s: Series) => (r ? `${esc(valueText(s, r.v))} <span class="muted">at ${esc(formatTime(r.t, o.time, 6))}</span>` : `<span class="muted">no sample yet</span>`);
    const na = `<abbr title="no data, not zero">NA</abbr>`;
    const num = (v: number, s: Series) => (Number.isNaN(v) ? na : esc(fmtNum(v) + (s.unit ? " " + s.unit : "")));
    const statCells = (s: Series): string => {
      if (!both) return "";
      const r = statsOf(s, cursors.a!, cursors.b!);
      const count = `${nf(r.count)}${r.na ? ` <span class="muted">(${nf(r.na)} NA)</span>` : ""}`;
      if (s.values?.length) return `<td class="num">${count}</td><td colspan="4" class="muted">states: no minimum or mean</td>`;
      const tw = r.twGap ? `${na} <span class="muted">(${esc(TW_GAP_TEXT[r.twGap])})</span>` : num(r.twMean, s);
      return `<td class="num">${count}</td><td class="num">${num(r.min, s)}</td><td class="num">${num(r.max, s)}</td><td class="num">${num(r.mean, s)}</td><td class="num">${tw}</td>`;
    };
    const statHead = both ? `<th scope="col" class="num">Samples</th><th scope="col">Min</th><th scope="col">Max</th><th scope="col" data-tip="The plain average of the real samples from A to B">Mean of samples</th><th scope="col" data-tip="The area under the step line from A to B, divided by B − A">Time-weighted mean</th>` : "";
    tbl.innerHTML = `<caption>Values at the cursors, each the last real sample at or before the cursor (what the step line shows there). A at ${esc(t(cursors.a))}; B at ${esc(t(cursors.b))}${both ? `; B − A = ${esc(formatDuration(cursors.b! - cursors.a!))}` : ""}.${both ? ` From A to B: the samples with times from A to B (both included), their lowest, highest and plain mean (NA samples left out), and the time-weighted mean of the step line, which also counts the value held into A; NA where the step line does not cover all of A to B.` : " Place cursor B too for statistics from A to B."}</caption>
      <thead>${both ? `<tr><td></td><th scope="colgroup" colspan="4">At the cursors</th><th scope="colgroup" colspan="5">From A to B</th></tr>` : ""}<tr><th scope="col">Signal</th><th scope="col">A</th><th scope="col">B</th><th scope="col">B − A</th><th scope="col">Time between the samples</th>${statHead}</tr></thead>
      <tbody>${rows.map((r, k) => {
        const s = sigs[k].series!;
        const dv = Number.isNaN(r.dv) ? "NA" : fmtNum(r.dv) + (s.unit ? " " + s.unit : "");
        return `<tr><th scope="row" title="${esc(s.key)}">${esc(sigs[k].label)}</th><td>${cell(r.a, s)}</td><td>${cell(r.b, s)}</td><td>${s.values?.length ? '<span class="muted">states</span>' : esc(dv)}</td><td>${Number.isNaN(r.dt) ? "NA" : esc(formatDuration(r.dt))}</td>${statCells(s)}</tr>`;
      }).join("")}</tbody>`;
  }

  // ---------------------------------------------------------------- pointer and keys

  const timeScale = () => {
    if (st && st.panels[0]) return st.panels[0].time;
    if (view && st) return linearScale(view.t0, view.t1, st.layout.plotX0, st.layout.plotX1);
    return null;
  };
  const localXY = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const setView = (v: View) => { if (v.t1 > v.t0 && Number.isFinite(v.t0) && Number.isFinite(v.t1)) { view = v; userView = true; draw(); } };

  // The wheel scrolls the page; Ctrl or ⌘ with it (or a trackpad pinch) zooms, Shift or a sideways swipe pans
  // (plot-gesture.ts). A plain wheel over the plot shows a short hint, as map widgets do.
  const hintEl = $("plotWheelHint");
  let hintTimer = 0;
  function wheelHint(y: number): void {
    // At the pointer's height: a stack of plots can be taller than the window.
    hintEl.style.top = `${Math.max(24, Math.min(wrap.clientHeight - 24, y))}px`;
    hintEl.hidden = false;
    hintEl.classList.add("on");
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => { hintEl.classList.remove("on"); hintTimer = window.setTimeout(() => { hintEl.hidden = true; }, 250); }, 1500);
  }
  canvas.addEventListener("wheel", (ev) => {
    if (!view || kind === "xy" || !st) return;
    const a = wheelAction(ev, window.innerHeight);
    if (a.kind === "page") { if (ev.deltaY !== 0) wheelHint(localXY(ev).y); return; }
    const ts = timeScale();
    if (!ts) return;
    ev.preventDefault();
    if (a.kind === "zoom") setView(zoomView(view, ts, localXY(ev).x, a.factor));
    else setView(panView(view, ts, -a.px));
  }, { passive: false });

  // Pointers: a mouse drag or a sideways one-finger drag pans (or zooms to a box); a click or tap places a cursor;
  // two fingers zoom the time axis. A vertical finger drag is left to the browser (touch-action: pan-y), which
  // scrolls the page and cancels the pointer.
  let drag: { x: number; view: View; box: boolean; moved: boolean } | null = null;
  const touches = new Map<number, { x: number; y: number }>();
  let pinch: { v0: View; mid0: number; d0: number } | null = null;
  /** A pinch ended: ignore the fingers left on the screen until they all lift (no pan, no cursor). */
  let afterPinch = false;
  const fingers = () => { const [p, q] = [...touches.values()]; return { mid: (p.x + q.x) / 2, d: Math.hypot(p.x - q.x, p.y - q.y) }; };

  canvas.addEventListener("pointerdown", (ev) => {
    if (!view) return;
    if (ev.pointerType === "touch") {
      touches.set(ev.pointerId, localXY(ev));
      if (touches.size >= 2) {
        if (touches.size === 2 && kind === "time" && st) {
          // Start from the view before any one-finger pan this gesture began.
          const f = fingers();
          pinch = { v0: drag?.view ?? { ...view }, mid0: f.mid, d0: f.d };
          if (drag?.moved) view = { ...drag.view };
        }
        drag = null; boxSel = null;
        return;
      }
      if (afterPinch) return;
    }
    if (ev.button !== 0) return;
    canvas.focus({ preventScroll: true });
    const box = ev.shiftKey || (document.querySelector('input[name="plotDrag"]:checked') as HTMLInputElement).value === "box";
    drag = { x: localXY(ev).x, view: { ...view }, box, moved: false };
    if (ev.pointerType !== "touch") canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    const p = localXY(ev);
    if (ev.pointerType === "touch" && touches.has(ev.pointerId)) {
      touches.set(ev.pointerId, p);
      if (pinch && touches.size >= 2) {
        const ts = timeScale(), f = fingers();
        if (ts) setView(pinchView(pinch.v0, ts.p0, ts.p1, pinch.mid0, pinch.d0, f.mid, f.d));
        return;
      }
      if (afterPinch) return;
    }
    if (drag && kind === "time") {
      const ts = timeScale();
      if (!ts) return;
      if (Math.abs(p.x - drag.x) > 3) drag.moved = true;
      if (!drag.moved) return;
      if (drag.box) { boxSel = { x0: drag.x, x1: p.x }; draw(); }
      else { view = panView(drag.view, linearScale(drag.view.t0, drag.view.t1, ts.p0, ts.p1), p.x - drag.x); userView = true; draw(); }
      return;
    }
    hover(p.x, p.y);
  });
  function fingerUp(ev: PointerEvent): boolean {
    if (ev.pointerType !== "touch") return false;
    touches.delete(ev.pointerId);
    if (pinch && touches.size < 2) { pinch = null; afterPinch = true; }
    if (!touches.size && afterPinch) { afterPinch = false; drag = null; return true; }
    return afterPinch;
  }
  canvas.addEventListener("pointercancel", (ev) => {
    // The browser took the gesture (a vertical drag scrolls the page): drop the drag; no cursor is placed.
    fingerUp(ev);
    drag = null;
    if (boxSel) { boxSel = null; draw(); }
  });
  canvas.addEventListener("pointerup", (ev) => {
    if (fingerUp(ev)) return;
    if (!drag) return;
    const p = localXY(ev), d = drag;
    drag = null;
    const ts = timeScale();
    if (!ts || kind === "xy") return;
    if (d.moved && d.box) { boxSel = null; if (Math.abs(p.x - d.x) > 3) setView(boxView(ts, d.x, p.x)); else draw(); return; }
    if (d.moved) return;
    // A click: place a cursor at that time.
    const which = (document.querySelector('input[name="plotCur"]:checked') as HTMLInputElement).value as "a" | "b";
    cursors = { ...cursors, [which]: ts.toData(p.x) };
    draw();
  });

  function hover(x: number, y: number): void {
    const o = opts();
    if (kind === "xy" && xyState) {
      const h = hitTestXY(xyState, x, y);
      $("plotHover").textContent = h ? `Point at ${formatTime(h.t, o.time, 6)}: X ${fmtNum(h.x)}, Y ${fmtNum(h.y)}` : "";
      return;
    }
    if (!st) return;
    const k = st.layout.panels.findIndex((p) => y >= p.rect.y && y < p.rect.y + p.rect.h);
    if (k < 0) return;
    const h = hitTest(st.panels[k], x, y);
    if (h) {
      const s = st.panels[k].signals[h.signal].spec.series;
      $("plotHover").textContent = `${s.name}: ${h.text} at ${formatTime(h.t, o.time, 6)}`;
    }
  }

  /** The time of the trace's selected row on the plots' time line, or undefined. */
  function traceTime(): number | undefined {
    if (!traceMark) return undefined;
    const f = timelineOf().files.find((x) => x.fileId === traceMark!.fileId);
    return f ? traceMark.ft + f.shift : undefined;
  }

  const zoomBy = (f: number) => { if (view) { const s = view.t1 - view.t0, m = (view.t0 + view.t1) / 2; setView({ t0: m - s * f / 2, t1: m + s * f / 2 }); } };
  /** Fit Y: every value axis back to automatic limits, which fit the samples in view; the time range stays. */
  function fitY(): void {
    let fixed = 0;
    for (const p of panels) for (const a of p.axes.values()) { if (!a.auto) fixed++; a.auto = true; }
    renderPanels(); draw();
    status(`Value axes fitted to the samples in view${fixed ? ` (${nf(fixed)} fixed ${fixed === 1 ? "axis" : "axes"} set back to automatic limits)` : ""}; the time range is kept.`);
  }
  /** Moves the chosen cursor to the previous or next sample time of any shown signal. */
  function stepCursor(dir: 1 | -1): void {
    const which = (document.querySelector('input[name="plotCur"]:checked') as HTMLInputElement).value as "a" | "b";
    const at = cursors[which] ?? (view ? (view.t0 + view.t1) / 2 : undefined);
    if (at === undefined) return;
    let best: number | undefined;
    for (const s of allSigs()) {
      if (!s.series || s.hidden) continue;
      const t = s.series.t;
      // Binary search for the first sample after (or the last before) the cursor.
      let lo = 0, hi = t.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (dir > 0 ? t[m] <= at : t[m] < at) lo = m + 1; else hi = m; }
      const i = dir > 0 ? lo : lo - 1;
      if (i < 0 || i >= t.length) continue;
      if (best === undefined || (dir > 0 ? t[i] < best : t[i] > best)) best = t[i];
    }
    if (best === undefined) { status(`No sample ${dir > 0 ? "after" : "before"} cursor ${which.toUpperCase()}.`); return; }
    cursors = { ...cursors, [which]: best };
    if (view && (best < view.t0 || best > view.t1)) { const span = view.t1 - view.t0; view = { t0: best - span / 2, t1: best + span / 2 }; userView = true; }
    draw();
  }

  canvas.addEventListener("keydown", (ev) => {
    if (!view || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const span = view.t1 - view.t0;
    const mid = (view.t0 + view.t1) / 2;
    let done = true;
    switch (ev.key) {
      case "ArrowLeft": if (ev.shiftKey) stepCursor(-1); else setView({ t0: view.t0 - span * 0.1, t1: view.t1 - span * 0.1 }); break;
      case "ArrowRight": if (ev.shiftKey) stepCursor(1); else setView({ t0: view.t0 + span * 0.1, t1: view.t1 + span * 0.1 }); break;
      case "+": case "=": case "i": case "I": zoomBy(0.8); break;
      case "-": case "_": case "o": case "O": zoomBy(1.25); break;
      case "0": case "Home": case "w": case "W": fit(); break;
      case "f": case "F": fitY(); break;
      case "g": case "G": { const on = !panels.every((p) => p.grid); for (const p of panels) p.grid = on; renderPanels(); draw(); status(`Grid ${on ? "on" : "off"} on every plot.`); break; }
      case ".": { const shown = allSigs().filter((x) => !x.hidden); const on = !shown.every((x) => x.markers); for (const x of shown) x.markers = on; renderPanels(); draw(); status(`Sample markers ${on ? "on" : "off"}.`); break; }
      case "a": case "A": cursors = { ...cursors, a: mid }; draw(); break;
      case "b": case "B": cursors = { ...cursors, b: mid }; draw(); break;
      default: done = false;
    }
    if (done) ev.preventDefault();
  });

  function fit(): void {
    userView = false;
    view = fitAll(allSigs().filter((s) => s.series).map((s) => s.series!));
    for (const p of panels) for (const a of p.axes.values()) a.auto = true;
    renderPanels();
    draw();
  }
  $("plotFit").addEventListener("click", fit);
  $("plotFitY").addEventListener("click", fitY);
  $("plotIn").addEventListener("click", () => zoomBy(0.8));
  $("plotOut").addEventListener("click", () => zoomBy(1.25));
  $("plotPanL").addEventListener("click", () => { if (view) setView(shiftView(view, -0.25)); });
  $("plotPanR").addEventListener("click", () => { if (view) setView(shiftView(view, 0.25)); });
  // Export plotted signals: the Convert tab opens on its signal export with these signals chosen (ui-convert.ts).
  $("plotExport").addEventListener("click", () => {
    if (!allSigs().length) { status("Add signals to the plots first; Export then opens with them chosen."); return; }
    document.dispatchEvent(new CustomEvent("can-export-plotted"));
  });
  // Export plots as pictures, a report or an interactive page (ui-plot-export.ts), from what the plots show now.
  initPlotExport(app, () => ({
    kind, specs: specs(), xy: kind === "xy" ? xySpec() : null, view: view && { ...view }, cursors: { a: cursors.a, b: cursors.b }, time: timeMode(),
    cssWidth: Math.max(320, wrap.clientWidth), sizes: { panel: PANEL_H, timeAxis: TIME_AXIS_H, xy: XY_H },
    panels: panels.map((p) => ({
      grid: p.grid,
      axes: [...p.axes.entries()].map(([ak, a]) => ({ id: ak, unit: a.unit, side: a.side, limits: a.auto ? "auto" as const : { min: a.min === "" ? NaN : Number(a.min), max: a.max === "" ? NaN : Number(a.max) } })),
      sigs: p.sigs.map((s) => ({ label: s.label, unit: s.unit, ref: s.ref, series: s.series, style: s.style, line: s.line, markers: s.markers, hidden: s.hidden, states: s.states, axis: axisKey(s.unit), note: s.note })),
    })),
  }), status);
  $("plotClearCur").addEventListener("click", () => { cursors = {}; draw(); });
  $("plotToTrace").addEventListener("click", () => {
    if (cursors.a === undefined) { status("Place cursor A first: click the plot (with A chosen), or press A with the plot selected."); return; }
    showInTrace(cursors.a);
  });
  // A double-click shows that time in the trace (the two clicks also place the chosen cursor there).
  canvas.addEventListener("dblclick", (ev) => {
    const ts = timeScale();
    if (!ts || kind === "xy") return;
    showInTrace(ts.toData(localXY(ev).x));
  });

  // Drag a signal from the list onto a plot, or onto "new plot".
  const rkOf = (ev: DragEvent) => ev.dataTransfer?.getData("text/plain") ?? "";
  for (const el of [canvas, $("newPanelDrop"), wrap]) {
    el.addEventListener("dragover", (ev) => { ev.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", () => el.classList.remove("over"));
  }
  wrap.addEventListener("drop", (ev) => {
    ev.preventDefault();
    wrap.classList.remove("over"); canvas.classList.remove("over");
    const e = entryOf(rkOf(ev));
    if (!e) return;
    let pid: number | null = null;
    if (st && kind === "time") {
      const y = localXY(ev).y;
      const k = st.layout.panels.findIndex((p) => y >= p.rect.y && y < p.rect.y + p.rect.h);
      if (k >= 0) pid = panels[k].id;
    }
    addSignal(e, pid);
  });
  $("newPanelDrop").addEventListener("drop", (ev) => {
    ev.preventDefault();
    $("newPanelDrop").classList.remove("over");
    const e = entryOf(rkOf(ev));
    if (e) addSignal(e, null);
  });

  new ResizeObserver(() => draw()).observe(wrap);
  window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener?.("change", () => draw());

  // ---------------------------------------------------------------- worker

  function refreshAll(): void {
    stale = false;
    requestCatalogue();
    const sigs = allSigs();
    // Decoding still under way would be out of date.
    if (waiting.size) app.send({ type: "stop", kind: "series", tell: false });
    waiting.clear();
    if (sigs.length) request(sigs);
  }

  // ---------------------------------------------------------------- configuration file

  function radioValue(name: string): string { return (document.querySelector(`input[name="${name}"]:checked`) as HTMLInputElement).value; }
  function setRadio(name: string, value: string): void {
    const r = document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
    if (r) r.checked = true;
  }

  function getState(map: RefMap): PlotsState {
    const refOf = (rk: string) => { const s = allSigs().find((x) => x.rk === rk); return s ? map.refOut(s.ref) : null; };
    return {
      kind, time: ($("plotTime") as HTMLSelectElement).value === "abs" ? "abs" : "rel",
      drag: radioValue("plotDrag") === "box" ? "box" : "pan", cursor: radioValue("plotCur") === "b" ? "b" : "a",
      view: userView && view ? { t0: view.t0, t1: view.t1 } : null,
      cursors: { a: cursors.a ?? null, b: cursors.b ?? null },
      search: search.value, styleNext: styleIndex,
      panels: panels.map((p): PlotPanelState => ({
        grid: p.grid,
        signals: p.sigs.flatMap((s) => {
          const ref = map.refOut(s.ref);
          return ref ? [{ ref, style: { colour: s.style.colour, dash: [...s.style.dash], marker: s.style.marker }, line: s.line, markers: s.markers, hidden: s.hidden }] : [];
        }),
        axes: [...p.axes.entries()].map(([key, a]) => ({ key, unit: a.unit, side: a.side, auto: a.auto, min: a.min, max: a.max })),
        axesOpen: !!$("panelList").querySelector<HTMLDetailsElement>(`.pset[data-p="${p.id}"] details.axes`)?.open,
      })),
      xy: {
        x: refOf(xSel.value), y: refOf(ySel.value),
        base: ($("xyBase") as HTMLSelectElement).value === "y" ? "y" : "x", rule: ($("xyRule") as HTMLSelectElement).value === "nearest" ? "nearest" : "previous",
        age: ($("xyAge") as HTMLInputElement).value, lines: ($("xyLines") as HTMLInputElement).checked,
      },
    };
  }

  /** Replaces every plot and plot setting; the same state given twice gives the same plots. */
  function setState(s: PlotsState, map: RefMap, report: (text: string) => void): void {
    panels.length = 0;
    nextPanel = 1;
    const axesOpen = new Set<number>();
    s.panels.forEach((sp, k) => {
      const p: PPanel = { id: nextPanel++, sigs: [], axes: new Map(), grid: sp.grid };
      for (const ss of sp.signals) {
        const ref = map.refIn(ss.ref);
        const e = ref ? entryOf(refKey(ref)) : undefined;
        if (!e) { report(`Plot ${k + 1}: ${map.words(ss.ref)} is not among the signals of the open files and databases, and was left out.`); continue; }
        if (p.sigs.some((x) => x.rk === e.rk)) continue;
        p.sigs.push({
          ref: e.ref, rk: e.rk, label: `${msgLabel(e.msg)} · ${e.sig.longName ?? e.sig.name}`, unit: e.sig.unit, states: e.sig.states, series: null, state: "loading", note: "",
          style: { colour: ss.style.colour, dash: [...ss.style.dash], marker: ss.style.marker }, line: ss.line, markers: ss.markers, hidden: ss.hidden,
        });
      }
      if (!p.sigs.length) { if (sp.signals.length) report(`Plot ${k + 1} was left out: none of its signals is available.`); return; }
      const units = p.sigs.filter((x) => !x.states).map((x) => axisKey(x.unit));
      for (const a of sp.axes) if (units.includes(a.key)) p.axes.set(a.key, { unit: a.unit, side: a.side, auto: a.auto, min: a.min, max: a.max });
      for (const x of p.sigs) if (!x.states && !p.axes.has(axisKey(x.unit))) p.axes.set(axisKey(x.unit), { unit: x.unit, side: p.axes.size % 2 ? "right" : "left", auto: true, min: "", max: "" });
      panels.push(p);
      if (sp.axesOpen) axesOpen.add(p.id);
    });
    styleIndex = s.styleNext;
    kind = s.kind;
    setRadio("plotKind", kind);
    $("xyBar").hidden = kind !== "xy";
    const time = $("plotTime") as HTMLSelectElement;
    time.value = s.time;
    if (s.time === "abs" && timelineOf().zeroMs === null) report("Plots: \"Clock as recorded\" is not available (the open files give no common start time); seconds from the start are shown.");
    setRadio("plotDrag", s.drag);
    setRadio("plotCur", s.cursor);
    view = s.view ? { t0: s.view.t0, t1: s.view.t1 } : null;
    userView = s.view !== null;
    cursors = {};
    if (s.cursors.a !== null) cursors.a = s.cursors.a;
    if (s.cursors.b !== null) cursors.b = s.cursors.b;
    search.value = s.search;
    fillTargets();
    if (panels.length) target.value = String(panels[panels.length - 1].id);
    renderList();
    renderPanels();
    for (const id of axesOpen) { const d = $("panelList").querySelector<HTMLDetailsElement>(`.pset[data-p="${id}"] details.axes`); if (d) d.open = true; }
    fillXY();
    for (const [sel, ref, which] of [[xSel, s.xy.x, "X"], [ySel, s.xy.y, "Y"]] as const) {
      if (!ref) continue;
      const r = map.refIn(ref);
      const rk = r ? refKey(r) : "";
      if (allSigs().some((x) => x.rk === rk)) sel.value = rk;
      else report(`XY plot: the ${which} signal, ${map.words(ref)}, is not in the plots, so another is chosen.`);
    }
    ($("xyBase") as HTMLSelectElement).value = s.xy.base;
    ($("xyRule") as HTMLSelectElement).value = s.xy.rule;
    ($("xyAge") as HTMLInputElement).value = s.xy.age;
    ($("xyLines") as HTMLInputElement).checked = s.xy.lines;
    request(allSigs());
    draw();
  }
  fillTargets();

  return {
    onMessage(m) {
      if (m.type === "catalogue") { draw(); return; }
      if (m.type !== "series") return;
      const wanted = waiting.get(m.qid);
      if (!wanted) return;
      waiting.delete(m.qid);
      setTimeline(m.timeline);
      for (const o of m.out) {
        const rk = refKey(o.ref);
        for (const s of allSigs()) {
          if (s.rk !== rk) continue;
          if (o.series && o.series.t.length) {
            if (o.pyr) adoptPyramid(o.series.v, o.pyr);
            s.series = o.series; s.state = "ok"; s.note = o.note ?? "";
          } else {
            s.series = null; s.state = "none";
            s.note = o.series ? "no samples in the open files" : o.note ?? "not decoded";
          }
        }
      }
      renderPanels();
      fillXY();
      const n = allSigs().filter((s) => s.state === "loading").length;
      status(n ? `Decoding ${n} more…` : "");
      draw();
    },
    shown() {
      visible = true;
      if (stale) refreshAll();
      renderList();
      draw();
    },
    dataChanged() {
      stale = true;
      if (visible) refreshAll();
    },
    hidden() { visible = false; },
    plotted: () => allSigs().map((s) => s.ref),
    add(list) {
      const have = new Set(allSigs().map((s) => s.rk));
      for (const e of list) if (!have.has(e.rk)) addSignal(e, panels.find((p) => p.sigs.some((s) => !s.states && !e.sig.states && axisKey(s.unit) === axisKey(e.sig.unit)))?.id ?? null);
    },
    showRange(t0, t1) { view = { t0, t1 }; userView = true; draw(); return allSigs().length > 0; },
    timesChanged() {
      const had = allSigs().length > 0 && (userView || cursors.a !== undefined || cursors.b !== undefined);
      userView = false; view = null; cursors = {};
      return had;
    },
    setTraceMark(m) {
      if (m?.fileId === traceMark?.fileId && m?.ft === traceMark?.ft) return;
      traceMark = m;
      if (visible) draw();
    },
    getState,
    setState,
  };
}
