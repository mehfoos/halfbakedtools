// The Plots tab: signal picker, stacked plots sharing the time axis, per-plot axes, cursors A and B with their table,
// zoom and pan, and XY plots. The worker decodes each signal and builds its lowest/highest index (plot-decimate.ts);
// this file draws with the plot engine (plot.ts) on a canvas sized for the screen's pixel ratio. Browser only.
import type { FromWorker } from "./worker.ts";
import type { SigRef } from "./signals.ts";
import { refKey, msgLabel } from "./signals.ts";
import type { Series } from "./series.ts";
import type { App } from "./ui-common.ts";
import { $, esc, nf } from "./ui-common.ts";
import {
  renderStack, renderXY, drawCursors, cursorTable, hitTest, hitTestXY, zoomView, panView, boxView, fitAll, defaultStyle, valueText, fmtNum,
} from "./plot.ts";
import type { AxisSpec, PanelSpec, PlotOptions, SignalStyle, StackState, View, XYState, Cursors, LineMode } from "./plot.ts";
import { formatTime, formatDuration, linearScale } from "./plot-axes.ts";
import type { TimeMode } from "./plot-axes.ts";
import { adoptPyramid } from "./plot-decimate.ts";
import { renderPicker, onCatalogue, timelineOf, setTimeline, entryOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";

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
}

const PANEL_H = 230, TIME_AXIS_H = 48, XY_H = 440;

export function initPlots(app: App, requestCatalogue: () => void): PlotsUi {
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

  // ---------------------------------------------------------------- panels and signals

  function addSignal(e: SigEntry, panelId: number | null): void {
    let p = panelId === null ? undefined : panels.find((x) => x.id === panelId);
    if (!p) { p = { id: nextPanel++, sigs: [], axes: new Map(), grid: true }; panels.push(p); }
    if (p.sigs.some((s) => s.rk === e.rk)) { status(`${e.label} is already in that plot.`); return; }
    const sig: PSig = {
      ref: e.ref, rk: e.rk, label: `${msgLabel(e.msg)} · ${e.sig.longName ?? e.sig.name}`, unit: e.sig.unit, states: e.sig.states, series: null, state: "loading", note: "",
      style: defaultStyle(styleIndex++), line: "step", markers: false,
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

  /** Settings under the plot: per plot its signals (line, markers, move, remove) and its axes (side, limits). */
  function renderPanels(): void {
    const box = $("panelList");
    box.innerHTML = panels.map((p, k) => {
      const sigs = p.sigs.map((s) => `
        <li data-rk="${esc(s.rk)}"><span class="swatch" style="border-top: 3px ${s.style.dash.length ? "dashed" : "solid"} ${s.style.colour}"></span>
          <span class="pname" title="${esc(s.ref.signal)}">${esc(s.label)}${s.unit ? ` (${esc(s.unit)})` : ""}</span>
          <span class="muted">${s.state === "loading" ? "decoding…" : s.state === "none" ? esc(s.note || "no samples") : `${nf(s.series!.t.length)} samples${s.note ? "; " + esc(s.note) : ""}`}</span>
          <label>Line <select data-act="line"><option value="step"${s.line === "step" ? " selected" : ""}>steps</option><option value="straight"${s.line === "straight" ? " selected" : ""}>straight</option></select></label>
          <label><input type="checkbox" data-act="markers"${s.markers ? " checked" : ""} /> sample markers</label>
          <label>Move to <select data-act="move"><option value="">—</option>${panels.filter((q) => q !== p).map((q) => `<option value="${q.id}">Plot ${panels.indexOf(q) + 1}</option>`).join("")}<option value="new">a new plot</option></select></label>
          <button type="button" data-act="remove" aria-label="Remove ${esc(s.label)}">Remove</button></li>`).join("");
      const axes = [...p.axes.entries()].map(([ak, a]) => `
        <li data-ax="${esc(ak)}"><strong>${esc(ak)}</strong>
          <label>Side <select data-act="side"><option value="left"${a.side === "left" ? " selected" : ""}>left</option><option value="right"${a.side === "right" ? " selected" : ""}>right</option></select></label>
          <label><input type="checkbox" data-act="auto"${a.auto ? " checked" : ""} /> automatic limits</label>
          <label>lowest <input type="number" step="any" data-act="min" value="${esc(a.min)}"${a.auto ? " disabled" : ""} /></label>
          <label>highest <input type="number" step="any" data-act="max" value="${esc(a.max)}"${a.auto ? " disabled" : ""} /></label></li>`).join("");
      return `<div class="pset" data-p="${p.id}"><h3 class="small">Plot ${k + 1} <label class="small"><input type="checkbox" data-act="grid"${p.grid ? " checked" : ""} /> grid</label></h3>
        <ul class="psigs">${sigs}</ul><p class="muted">Axes (signals with the same unit share one; fixed limits that hide samples say so on the plot)</p><ul class="paxes">${axes}</ul></div>`;
    }).join("");
    box.querySelectorAll<HTMLElement>(".pset").forEach((el) => {
      const p = panels.find((x) => x.id === Number(el.dataset.p))!;
      el.querySelector<HTMLInputElement>('[data-act="grid"]')!.addEventListener("change", (ev) => { p.grid = (ev.target as HTMLInputElement).checked; draw(); });
      el.querySelectorAll<HTMLElement>("li[data-rk]").forEach((li) => {
        const rk = li.dataset.rk!;
        const s = p.sigs.find((x) => x.rk === rk)!;
        li.querySelector('[data-act="line"]')!.addEventListener("change", (ev) => { s.line = (ev.target as HTMLSelectElement).value as LineMode; draw(); });
        li.querySelector('[data-act="markers"]')!.addEventListener("change", (ev) => { s.markers = (ev.target as HTMLInputElement).checked; draw(); });
        li.querySelector('[data-act="move"]')!.addEventListener("change", (ev) => { const v = (ev.target as HTMLSelectElement).value; if (v) moveSignal(p, rk, v === "new" ? null : Number(v)); });
        li.querySelector('[data-act="remove"]')!.addEventListener("click", () => removeSignal(p, rk));
      });
      el.querySelectorAll<HTMLElement>("li[data-ax]").forEach((li) => {
        const a = p.axes.get(li.dataset.ax!)!;
        li.querySelector('[data-act="side"]')!.addEventListener("change", (ev) => { a.side = (ev.target as HTMLSelectElement).value as "left" | "right"; draw(); });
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
        for (const which of ["min", "max"] as const) li.querySelector(`[data-act="${which}"]`)!.addEventListener("change", (ev) => { a[which] = (ev.target as HTMLInputElement).value; draw(); });
      });
    });
  }

  function specs(): PanelSpec[] {
    return panels.map((p) => ({
      grid: p.grid,
      axes: [...p.axes.entries()].map(([ak, a]): AxisSpec => ({
        id: ak, label: p.sigs.filter((s) => !s.states && axisKey(s.unit) === ak).map((s) => s.series?.name ?? s.ref.signal).join(", "), unit: a.unit, side: a.side,
        limits: a.auto ? "auto" : { min: a.min === "" ? NaN : Number(a.min), max: a.max === "" ? NaN : Number(a.max) },
      })),
      signals: p.sigs.filter((s) => s.series).map((s) => ({ series: s.series!, axis: axisKey(s.unit), style: s.style, line: s.line, markers: s.markers })),
    }));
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
    abs.textContent = tl.zeroMs === null ? "Clock as recorded (no start time in the files)" : "Clock as recorded";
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
      const xs = sigs.find((s) => s.rk === xSel.value)?.series, ys = sigs.find((s) => s.rk === ySel.value)?.series;
      if (xs && ys) {
        const age = ($("xyAge") as HTMLInputElement).value;
        xyState = renderXY(ctx, {
          x: xs, y: ys, grid: true, lines: ($("xyLines") as HTMLInputElement).checked,
          xAxis: { id: "x", label: xs.name, unit: xs.unit, side: "left", limits: "auto" },
          yAxis: { id: "y", label: ys.name, unit: ys.unit, side: "left", limits: "auto" },
          pairing: { base: ($("xyBase") as HTMLSelectElement).value as "x" | "y", rule: ($("xyRule") as HTMLSelectElement).value as "previous" | "nearest", ...(age !== "" && Number(age) >= 0 ? { maxAgeNs: Number(age) * 1e9 } : {}) },
          style: sigs.find((s) => s.rk === ySel.value)!.style,
        }, rect, view, o);
        msgs.push(`XY plot of the samples between ${formatTime(view.t0, o.time, 3)} and ${formatTime(view.t1, o.time, 3)} (the time view of the plots). ${xyState.pairs.count} points.`);
      } else {
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cssW, cssH);
        msgs.push("Choose an X and a Y signal that have been decoded.");
      }
    } else {
      st = renderStack(ctx, specs(), rect, view, o, cursors);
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

  function renderCursorTable(): void {
    const tbl = $("cursorTable");
    const sigs = allSigs().filter((s) => s.series);
    if (!sigs.length || (cursors.a === undefined && cursors.b === undefined)) {
      tbl.innerHTML = sigs.length ? `<caption>Click the plot to place cursor A (and B: choose it above) to see values here.</caption>` : "";
      return;
    }
    const o = opts();
    const rows = cursorTable(sigs.map((s) => s.series!), cursors.a, cursors.b);
    const t = (x: number | undefined) => (x === undefined ? "not placed" : formatTime(x, o.time, 6));
    const cell = (r: (typeof rows)[number]["a"], s: Series) => (r ? `${esc(valueText(s, r.v))} <span class="muted">at ${esc(formatTime(r.t, o.time, 6))}</span>` : `<span class="muted">no sample yet</span>`);
    tbl.innerHTML = `<caption>Values at the cursors: each the last real sample at or before the cursor (what the step line shows there). A at ${esc(t(cursors.a))}; B at ${esc(t(cursors.b))}${cursors.a !== undefined && cursors.b !== undefined ? `; B − A = ${esc(formatDuration(cursors.b - cursors.a))}` : ""}.</caption>
      <thead><tr><th scope="col">Signal</th><th scope="col">A</th><th scope="col">B</th><th scope="col">B − A</th><th scope="col">Time between the samples</th></tr></thead>
      <tbody>${rows.map((r, k) => {
        const s = sigs[k].series!;
        const dv = Number.isNaN(r.dv) ? "NA" : fmtNum(r.dv) + (s.unit ? " " + s.unit : "");
        return `<tr><th scope="row" title="${esc(s.key)}">${esc(sigs[k].label)}</th><td>${cell(r.a, s)}</td><td>${cell(r.b, s)}</td><td>${s.values?.length ? '<span class="muted">states</span>' : esc(dv)}</td><td>${Number.isNaN(r.dt) ? "NA" : esc(formatDuration(r.dt))}</td></tr>`;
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

  canvas.addEventListener("wheel", (ev) => {
    const ts = timeScale();
    if (!ts || !view || kind === "xy") return;
    ev.preventDefault();
    setView(zoomView(view, ts, localXY(ev).x, ev.deltaY > 0 ? 1.25 : 0.8));
  }, { passive: false });

  let drag: { x: number; view: View; box: boolean; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (ev) => {
    if (!view || ev.button !== 0) return;
    canvas.focus();
    const box = ev.shiftKey || (document.querySelector('input[name="plotDrag"]:checked') as HTMLInputElement).value === "box";
    drag = { x: localXY(ev).x, view: { ...view }, box, moved: false };
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    const p = localXY(ev);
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
  canvas.addEventListener("pointerup", (ev) => {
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

  canvas.addEventListener("keydown", (ev) => {
    if (!view) return;
    const span = view.t1 - view.t0;
    const mid = (view.t0 + view.t1) / 2;
    let done = true;
    switch (ev.key) {
      case "ArrowLeft": setView({ t0: view.t0 - span * 0.1, t1: view.t1 - span * 0.1 }); break;
      case "ArrowRight": setView({ t0: view.t0 + span * 0.1, t1: view.t1 + span * 0.1 }); break;
      case "+": case "=": setView({ t0: mid - span * 0.4, t1: mid + span * 0.4 }); break;
      case "-": case "_": setView({ t0: mid - span * 0.625, t1: mid + span * 0.625 }); break;
      case "0": case "Home": fit(); break;
      case "a": case "A": cursors = { ...cursors, a: mid }; draw(); break;
      case "b": case "B": cursors = { ...cursors, b: mid }; draw(); break;
      default: done = false;
    }
    if (done) ev.preventDefault();
  });

  function fit(): void {
    userView = false;
    view = fitAll(allSigs().filter((s) => s.series).map((s) => s.series!));
    draw();
  }
  $("plotFit").addEventListener("click", fit);
  $("plotIn").addEventListener("click", () => { if (view) { const s = view.t1 - view.t0, m = (view.t0 + view.t1) / 2; setView({ t0: m - s * 0.4, t1: m + s * 0.4 }); } });
  $("plotOut").addEventListener("click", () => { if (view) { const s = view.t1 - view.t0, m = (view.t0 + view.t1) / 2; setView({ t0: m - s * 0.625, t1: m + s * 0.625 }); } });
  $("plotClearCur").addEventListener("click", () => { cursors = {}; draw(); });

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
    if (sigs.length) request(sigs);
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
  };
}
