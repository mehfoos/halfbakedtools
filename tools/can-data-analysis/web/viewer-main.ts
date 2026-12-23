// The viewer inside an exported interactive page (plot-export.ts viewerHtmlParts): it reads the samples packed into
// the page (plot-pack.ts) and draws them with this tool's own plot engine (plot.ts), with zoom, pan, fit, signals on
// and off, and cursors A and B with their values. Built into one script when the site is built (viewer-build.ts) and
// written into each exported page. Browser only; it uses nothing outside the page it is in.
import { renderStack, hitTest, zoomView, panView, boxView, fitAll, fmtNum, readAt, valueText } from "./plot.ts";
import type { AxisSpec, PanelSpec, StackState, View, Cursors, MarkerShape, SignalStyle } from "./plot.ts";
import { formatTime, linearScale } from "./plot-axes.ts";
import type { TimeMode } from "./plot-axes.ts";
import { wheelAction, pinchView, shiftView } from "./plot-gesture.ts";
import { unpackSeries, fromBase64 } from "./plot-pack.ts";
import { cursorReport } from "./plot-export.ts";
import type { ViewerCfg } from "./plot-export.ts";
import type { Series } from "./series.ts";

const PANEL_H = 230, TIME_AXIS_H = 48;
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function swatch(st: SignalStyle): string {
  const shapes: Record<MarkerShape, string> = {
    circle: `<circle cx="17" cy="7" r="3.5"/>`, square: `<rect x="14" y="4" width="6" height="6"/>`, triangle: `<path d="M17 3 20.5 10h-7z"/>`,
    "triangle-down": `<path d="M17 11 20.5 4h-7z"/>`, diamond: `<path d="M17 2.5 20.5 7 17 11.5 13.5 7z"/>`,
    cross: `<path d="M14 4l6 6M20 4l-6 6" fill="none" stroke-width="2"/>`, plus: `<path d="M13.5 7h7M17 3.5v7" fill="none" stroke-width="2"/>`,
  };
  return `<svg class="sw" viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7h32" stroke="${st.colour}" stroke-width="2.5" fill="none"${st.dash.length ? ` stroke-dasharray="${st.dash.join(" ")}"` : ""}/><g fill="${st.colour}" stroke="${st.colour}">${shapes[st.marker]}</g></svg>`;
}

function start(): void {
  const cfg = JSON.parse($("cfg").textContent ?? "") as ViewerCfg;
  let series: Series[];
  try { series = unpackSeries(fromBase64($("data").textContent ?? "")); }
  catch (e) { $("msgs").innerHTML = `<li>The samples in this file could not be read: ${esc(String((e as Error).message ?? e))}</li>`; return; }
  const canvas = $("cv") as HTMLCanvasElement, wrap = $("wrap");
  let view: View = { ...cfg.view };
  let cursors: Cursors = { ...cfg.cursors };
  let st: StackState | null = null;
  const panels = cfg.panels.map((p) => ({ grid: p.grid, axes: p.axes.map((a) => ({ ...a, auto: a.limits === "auto" })), sigs: p.sigs.map((s) => ({ ...s })) }));
  const tsel = $("tmode") as HTMLSelectElement;
  const absOpt = tsel.querySelector('option[value="abs"]') as HTMLOptionElement;
  if (cfg.time.zeroMs === null) { absOpt.disabled = true; absOpt.textContent = "Clock as recorded (no start time in the files)"; }
  else if (cfg.time.absolute) tsel.value = "abs";
  const timeMode = (): TimeMode => (tsel.value === "abs" && cfg.time.zeroMs !== null ? { kind: "absolute", startMs: cfg.time.zeroMs } : { kind: "relative" });
  const shownSigs = () => panels.flatMap((p) => p.sigs.filter((s) => !s.hidden));

  function legendNote(s: Series): string | undefined {
    if (cursors.a === undefined && cursors.b === undefined) return undefined;
    const at = (t: number | undefined) => (t === undefined ? undefined : readAt(s, t));
    const a = at(cursors.a), b = at(cursors.b);
    const txt = (r: ReturnType<typeof at>) => (r ? valueText(s, r.v) : "no sample");
    const parts: string[] = [];
    if (cursors.a !== undefined) parts.push(`A ${txt(a)}`);
    if (cursors.b !== undefined) parts.push(`B ${txt(b)}`);
    if (a && b && !s.values?.length) { const d = b.v - a.v; parts.push(`B−A ${Number.isNaN(d) ? "NA" : fmtNum(d) + (s.unit ? ` ${s.unit}` : "")}`); }
    return parts.join("   ");
  }

  function specs(): PanelSpec[] {
    return panels.map((p) => {
      const shown = p.sigs.filter((s) => !s.hidden);
      return {
        grid: p.grid,
        axes: p.axes.filter((a) => shown.some((s) => s.axis === a.id && !series[s.series].values?.length)).map((a): AxisSpec => ({
          id: a.id, unit: a.unit, side: a.side,
          label: shown.filter((s) => s.axis === a.id && !series[s.series].values?.length).map((s) => series[s.series].name).join(", "),
          limits: a.auto || a.limits === "auto" ? "auto" : { min: a.limits.min ?? NaN, max: a.limits.max ?? NaN },
        })),
        signals: shown.map((s) => ({ series: series[s.series], axis: s.axis, style: s.style, line: s.line, markers: s.markers, legendNote: legendNote(series[s.series]) })),
      };
    });
  }

  let queued = false;
  const draw = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; drawNow(); }); } };
  let boxSel: { x0: number; x1: number } | null = null;

  function drawNow(): void {
    const cssW = Math.max(320, wrap.clientWidth), cssH = panels.length * PANEL_H + TIME_AXIS_H, dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${cssW}px`; canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const time = timeMode();
    st = renderStack(ctx, specs(), { x: 0, y: 0, w: cssW, h: cssH }, view, { time, pixelRatio: dpr }, cursors);
    if (boxSel) {
      ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = "#0072B2";
      ctx.fillRect(Math.min(boxSel.x0, boxSel.x1), 0, Math.abs(boxSel.x1 - boxSel.x0), st.layout.time.y);
      ctx.restore();
    }
    const msgs: string[] = [];
    st.panels.forEach((ps, k) => { for (const n of [...ps.notices, ...ps.messages]) msgs.push(`Plot ${k + 1}: ${n}`); });
    if (!cfg.range.whole && (view.t0 < cfg.range.t0 || view.t1 > cfg.range.t1)) msgs.push(`This file holds the samples from ${formatTime(cfg.range.t0, time, 6)} to ${formatTime(cfg.range.t1, time, 6)} only (and each signal's last sample before that); nothing is drawn outside them.`);
    $("msgs").innerHTML = msgs.map((m) => `<li>${esc(m)}</li>`).join("");
    table();
  }

  function table(): void {
    const tbl = $("ctab");
    const rep = cursorReport(shownSigs().map((s) => ({ label: s.label, series: series[s.series] })), cursors.a, cursors.b, timeMode());
    if (!rep) { tbl.innerHTML = `<caption>Click the plot to place cursor A (and B: choose it in the toolbar) to see values here and in the legend; with both placed, statistics from A to B.</caption>`; return; }
    tbl.innerHTML = `<caption>${esc(rep.caption)}</caption><thead>${rep.groups.length ? `<tr>${rep.groups.map(([l, n]) => (l ? `<th scope="colgroup" colspan="${n}">${esc(l)}</th>` : `<td colspan="${n}"></td>`)).join("")}</tr>` : ""}<tr>${rep.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rep.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  function sigList(): void {
    $("sigs").innerHTML = panels.map((p, k) => `<fieldset><legend>Plot ${k + 1}</legend>${p.sigs.map((s, j) => {
      const se = series[s.series];
      return `<label><input type="checkbox" data-p="${k}" data-s="${j}"${s.hidden ? "" : " checked"}>${swatch(s.style)}<span>${esc(s.label)}${se.unit ? ` (${esc(se.unit)})` : ""} <span class="small">${se.t.length.toLocaleString("en-GB")} samples</span></span></label>`;
    }).join("")}</fieldset>`).join("");
    $("sigs").querySelectorAll<HTMLInputElement>("input[type=checkbox]").forEach((cb) => cb.addEventListener("change", () => {
      panels[Number(cb.dataset.p)].sigs[Number(cb.dataset.s)].hidden = !cb.checked;
      draw();
    }));
  }

  const timeScale = () => (st && st.panels[0] ? st.panels[0].time : null);
  const local = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const setView = (v: View) => { if (v.t1 > v.t0 && Number.isFinite(v.t0) && Number.isFinite(v.t1)) { view = v; draw(); } };
  const zoomBy = (f: number) => { const s = view.t1 - view.t0, m = (view.t0 + view.t1) / 2; setView({ t0: m - s * f / 2, t1: m + s * f / 2 }); };
  const fitY = () => { for (const p of panels) for (const a of p.axes) a.auto = true; draw(); };
  const fit = () => { const f = fitAll(shownSigs().map((s) => series[s.series])) ?? fitAll(series); if (f) view = f; fitY(); };

  let hintTimer = 0;
  canvas.addEventListener("wheel", (ev) => {
    const a = wheelAction(ev, window.innerHeight), ts = timeScale();
    if (a.kind === "page") {
      if (ev.deltaY !== 0) {
        const h = $("hint");
        h.style.top = `${Math.max(24, Math.min(wrap.clientHeight - 24, local(ev).y))}px`; h.hidden = false;
        clearTimeout(hintTimer); hintTimer = window.setTimeout(() => { h.hidden = true; }, 1500);
      }
      return;
    }
    if (!ts) return;
    ev.preventDefault();
    if (a.kind === "zoom") setView(zoomView(view, ts, local(ev).x, a.factor));
    else setView(panView(view, ts, -a.px));
  }, { passive: false });

  let drag: { x: number; view: View; box: boolean; moved: boolean } | null = null;
  const touches = new Map<number, { x: number; y: number }>();
  let pinch: { v0: View; mid0: number; d0: number } | null = null;
  const fingers = () => { const p = [...touches.values()]; return { mid: (p[0].x + p[1].x) / 2, d: Math.abs(p[0].x - p[1].x) }; };
  canvas.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "touch") {
      touches.set(ev.pointerId, local(ev));
      if (touches.size === 2) { const f = fingers(); pinch = { v0: { ...view }, mid0: f.mid, d0: f.d }; drag = null; return; }
    }
    if (ev.button !== 0) return;
    canvas.focus({ preventScroll: true });
    const box = ev.shiftKey || (document.querySelector('input[name="drag"]:checked') as HTMLInputElement).value === "box";
    drag = { x: local(ev).x, view: { ...view }, box, moved: false };
    if (ev.pointerType !== "touch") canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    const p = local(ev);
    if (ev.pointerType === "touch" && touches.has(ev.pointerId)) {
      touches.set(ev.pointerId, p);
      const ts = timeScale();
      if (pinch && touches.size >= 2 && ts) { const f = fingers(); setView(pinchView(pinch.v0, ts.p0, ts.p1, pinch.mid0, pinch.d0, f.mid, f.d)); return; }
    }
    const ts = timeScale();
    if (drag && ts) {
      if (Math.abs(p.x - drag.x) > 3) drag.moved = true;
      if (!drag.moved) return;
      if (drag.box) { boxSel = { x0: drag.x, x1: p.x }; draw(); }
      else setView(panView(drag.view, linearScale(drag.view.t0, drag.view.t1, ts.p0, ts.p1), p.x - drag.x));
      return;
    }
    if (!st) return;
    const k = st.layout.panels.findIndex((q) => p.y >= q.rect.y && p.y < q.rect.y + q.rect.h);
    if (k < 0) return;
    const h = hitTest(st.panels[k], p.x, p.y);
    if (h) $("hover").textContent = `${st.panels[k].signals[h.signal].spec.series.name}: ${h.text} at ${formatTime(h.t, timeMode(), 6)}`;
  });
  const up = (ev: PointerEvent, cancel: boolean) => {
    if (ev.pointerType === "touch") { touches.delete(ev.pointerId); if (pinch) { if (touches.size < 2) pinch = null; drag = null; return; } }
    const d = drag, ts = timeScale();
    drag = null;
    if (!d || !ts) return;
    if (cancel) { if (boxSel) { boxSel = null; draw(); } return; }
    const p = local(ev);
    if (d.moved && d.box) { boxSel = null; if (Math.abs(p.x - d.x) > 3) setView(boxView(ts, d.x, p.x)); else draw(); return; }
    if (d.moved) return;
    const which = (document.querySelector('input[name="cur"]:checked') as HTMLInputElement).value as "a" | "b";
    cursors = { ...cursors, [which]: ts.toData(p.x) };
    draw();
  };
  canvas.addEventListener("pointerup", (ev) => up(ev, false));
  canvas.addEventListener("pointercancel", (ev) => up(ev, true));
  canvas.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const span = view.t1 - view.t0, mid = (view.t0 + view.t1) / 2;
    let done = true;
    switch (ev.key) {
      case "ArrowLeft": setView({ t0: view.t0 - span * 0.1, t1: view.t1 - span * 0.1 }); break;
      case "ArrowRight": setView({ t0: view.t0 + span * 0.1, t1: view.t1 + span * 0.1 }); break;
      case "+": case "=": case "i": case "I": zoomBy(0.8); break;
      case "-": case "_": case "o": case "O": zoomBy(1.25); break;
      case "0": case "Home": case "w": case "W": fit(); break;
      case "f": case "F": fitY(); break;
      case "a": case "A": cursors = { ...cursors, a: mid }; draw(); break;
      case "b": case "B": cursors = { ...cursors, b: mid }; draw(); break;
      default: done = false;
    }
    if (done) ev.preventDefault();
  });
  $("zin").addEventListener("click", () => zoomBy(0.8));
  $("zout").addEventListener("click", () => zoomBy(1.25));
  $("panl").addEventListener("click", () => setView(shiftView(view, -0.25)));
  $("panr").addEventListener("click", () => setView(shiftView(view, 0.25)));
  $("fit").addEventListener("click", fit);
  $("fity").addEventListener("click", fitY);
  $("clr").addEventListener("click", () => { cursors = {}; draw(); });
  tsel.addEventListener("change", draw);
  new ResizeObserver(() => draw()).observe(wrap);

  sigList();
  draw();
}

start();
