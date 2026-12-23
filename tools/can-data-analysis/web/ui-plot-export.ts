// "Export plots" on the Plots tab: pictures (PNG or SVG) of one plot or the whole stack, a set of pictures (one PNG per
// plot, in a zip file), a report (one HTML file that prints to PDF) and an interactive page (one HTML file with the
// plotted samples and a viewer built from this tool's plot engine). The pure parts are in plot-export.ts,
// plot-pack.ts and plot-svg.ts; this file reads what the plots show (through the snapshot ui-plots.ts gives), draws
// and saves. Browser only. Nothing leaves the page: every file is made here and offered as a download.
import { zipSync } from "fflate";
import type { App } from "./ui-common.ts";
import { $, esc, nf, size } from "./ui-common.ts";
import type { SigRef } from "./signals.ts";
import type { Series } from "./series.ts";
import { renderStack, renderXY, LIGHT_THEME } from "./plot.ts";
import type { PanelSpec, XYSpec, View, SignalStyle, LineMode, StackState, Ctx2D } from "./plot.ts";
import type { TimeMode } from "./plot-axes.ts";
import { SvgCtx } from "./plot-svg.ts";
import { packSeries, rawSize, toBase64Parts } from "./plot-pack.ts";
import {
  footerLines, wrapText, fileStem, localStamp, sliceSeries, cursorReport, exportCaveats, reportHtml, viewerHtmlParts, partsSize, BIG_FILE,
} from "./plot-export.ts";
import type { ReportPlot, ViewerCfg, CalcUsed } from "./plot-export.ts";
import { TOOL_VERSION } from "./version.ts";
import { timelineOf, catalogueOf } from "./ui-signals.ts";
import { isCalcRef, Resolver, compileAll, calcNeeds } from "./calc.ts";
import { icon } from "./icons.ts";

export interface PlotSigSnap {
  label: string; unit: string; ref: SigRef; series: Series | null; style: SignalStyle; line: LineMode; markers: boolean;
  hidden: boolean; states: boolean; axis: string; note: string;
}
/** What the Plots tab shows now, as ui-plots.ts gives it. */
export interface PlotSnapshot {
  kind: "time" | "xy";
  /** The panels as drawn: shown signals only, with the values at the cursors in their legend. */
  specs: PanelSpec[];
  /** The XY plot, when the XY view is chosen and both signals are decoded. */
  xy: XYSpec | null;
  view: View | null;
  cursors: { a?: number; b?: number };
  time: TimeMode;
  /** Width of the plots on screen (CSS px), and the heights the page uses. */
  cssWidth: number;
  sizes: { panel: number; timeAxis: number; xy: number };
  panels: { grid: boolean; axes: { id: string; unit: string; side: "left" | "right"; limits: "auto" | { min: number; max: number } }[]; sigs: PlotSigSnap[] }[];
}

type Kind = "png" | "svg" | "zip" | "report" | "html";
const MAX_SIDE = 16384, MAX_AREA = 16384 * 16384 / 2;
const FOOT_LINE = 15;

/** The viewer script carried by the page as data (viewer-build.ts, put in by index.astro). */
function viewerScript(): { code: string; sha256: string; licences: [string, string][] } | null {
  const el = document.getElementById("plotViewerCode");
  try { return el?.textContent ? JSON.parse(el.textContent) : null; } catch { return null; }
}

function save(blob: Blob, name: string, box: HTMLElement): void {
  const old = box.querySelector<HTMLAnchorElement>("a[download]");
  if (old) URL.revokeObjectURL(old.href);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.className = "button primary";
  a.textContent = `Save ${name} (${size(blob.size)})`;
  box.replaceChildren(a);
}

export function initPlotExport(app: App, snap: () => PlotSnapshot, status: (t: string) => void): void {
  const dlg = document.createElement("dialog");
  dlg.className = "clashdlg pexpdlg";
  dlg.setAttribute("aria-labelledby", "pexpH");
  dlg.innerHTML = `
    <div class="dhead"><h2 id="pexpH">Export plots</h2><button type="button" id="pexpClose">Close</button></div>
    <fieldset class="pexpkind"><legend>What to save</legend>
      <label><input type="radio" name="pexpKind" value="png" checked /> A picture (PNG)</label>
      <label><input type="radio" name="pexpKind" value="svg" /> A picture as lines and text (SVG), for editing or printing large</label>
      <label><input type="radio" name="pexpKind" value="zip" /> A set of pictures: each plot as a PNG, in a zip file</label>
      <label><input type="radio" name="pexpKind" value="report" /> A report: one HTML file with the plots, the sources, the values at the cursors and how the plots are drawn; print it to PDF from the browser</label>
      <label><input type="radio" name="pexpKind" value="html" /> An interactive page: one HTML file with the plotted samples, to zoom, pan and read values in a browser, offline</label>
    </fieldset>
    <div class="pexpopts">
      <label data-for="png svg">Plots <select id="pexpWhich"></select></label>
      <label data-for="png svg zip report">Width <input id="pexpW" type="number" min="320" max="8000" step="10" /> px</label>
      <span data-for="png zip report" class="pexpscale" role="radiogroup" aria-label="Scale">Scale
        <label><input type="radio" name="pexpScale" value="1" /> ×1</label>
        <label><input type="radio" name="pexpScale" value="2" checked /> ×2 (sharper; twice the pixels)</label></span>
      <label data-for="report html" class="wide">Title <input id="pexpTitle" type="text" maxlength="200" /></label>
      <span data-for="html" role="radiogroup" aria-label="Samples to include">Samples
        <label><input type="radio" name="pexpRange" value="view" checked /> the time in view now</label>
        <label><input type="radio" name="pexpRange" value="whole" /> the whole log</label></span>
      <label data-for="html"><input type="checkbox" id="pexpHidden" /> include signals hidden from the plot (switched off)</label>
    </div>
    <p class="small" id="pexpNote"></p>
    <div class="row"><button type="button" class="primary" id="pexpMake">Make the file</button> <span id="pexpOut"></span></div>
    <p class="small" id="pexpMsg" role="status"></p>`;
  document.body.append(dlg);
  const q = <T extends HTMLElement>(sel: string) => dlg.querySelector(sel) as T;
  const kindOf = () => (q<HTMLInputElement>('input[name="pexpKind"]:checked').value as Kind);
  const out = q<HTMLElement>("#pexpOut"), msg = q<HTMLElement>("#pexpMsg");
  q<HTMLButtonElement>("#pexpClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });

  const NOTES: Record<Kind, string> = {
    png: "The plots as they are now: legend with the values at the cursors, axes, cursors A and B, and the notes drawn on the plot (such as hidden samples), with a footer naming the files, the time shown and this tool. Light colours.",
    svg: "As the PNG, drawn as lines and text, so it stays sharp at any size. Very dense plots make large files.",
    zip: "One PNG for each plot, each with its own time axis and footer, in one zip file.",
    report: "One HTML file: your title, the date, the log files and databases with their SHA-256, each plot as a picture, the signals in each, the values at the cursors and the statistics from A to B, the formulas of calculated signals, how the plots are drawn and the caveats that apply. It loads nothing and runs no script; print it to PDF from the browser.",
    html: "One HTML file with the samples of the plotted signals, exact (times to the nanosecond, NA kept as NA), and a viewer made from this tool's plot engine: zoom, pan, fit, signals on and off, cursors A and B with their values. It opens from your disk in a current browser, loads nothing and blocks every connection. Anyone you give it to can read the samples in it. XY plots are not included.",
  };
  function refresh(): void {
    const k = kindOf();
    dlg.querySelectorAll<HTMLElement>("[data-for]").forEach((el) => { el.hidden = !el.dataset.for!.split(" ").includes(k); });
    q<HTMLElement>("#pexpNote").textContent = NOTES[k];
    out.replaceChildren(); msg.textContent = "";
  }
  dlg.querySelectorAll("input, select").forEach((el) => el.addEventListener("change", refresh));

  function open(k: Kind): void {
    const s = snap();
    if (!s.view || !s.specs.some((p) => p.signals.length) && !s.xy) { status("Add signals to the plots, and wait for them to be decoded, before exporting them."); return; }
    const which = q<HTMLSelectElement>("#pexpWhich");
    const old = which.value;
    which.innerHTML = s.kind === "xy" ? `<option value="all">The XY plot</option>` : `<option value="all">All plots, stacked</option>` + s.specs.map((_, i) => `<option value="${i}">Plot ${i + 1}</option>`).join("");
    if ([...which.options].some((o) => o.value === old)) which.value = old;
    const w = q<HTMLInputElement>("#pexpW");
    if (!w.value) w.value = String(Math.round(s.cssWidth));
    w.title = `On screen now: ${Math.round(s.cssWidth)} px`;
    const title = q<HTMLInputElement>("#pexpTitle");
    if (!title.value) title.value = `CAN plots: ${app.logs().map((f) => f.name).join(", ") || "no files"}`.slice(0, 200);
    q<HTMLInputElement>(`input[name="pexpKind"][value="${k}"]`).checked = true;
    refresh();
    if (!dlg.open) dlg.showModal();
  }

  // ------------------------------------------------------------ drawing

  const scaleOf = () => Number(q<HTMLInputElement>('input[name="pexpScale"]:checked').value);
  function widthOf(s: PlotSnapshot): number {
    const v = Number(q<HTMLInputElement>("#pexpW").value);
    return Number.isFinite(v) && v >= 320 ? Math.min(8000, Math.round(v)) : Math.round(s.cssWidth);
  }
  const measureCtx = document.createElement("canvas").getContext("2d")!;
  const measure = (t: string, font: string) => { measureCtx.font = font; return measureCtx.measureText(t).width; };

  function footer(s: PlotSnapshot, w: number): string[] {
    const lines = footerLines({ files: app.logs().map((f) => f.name), view: s.view!, time: s.time, cursors: s.cursors, toolVersion: TOOL_VERSION, madeAt: localStamp(new Date()) });
    return lines.flatMap((l) => wrapText(l, w - 16, (x) => measure(x, LIGHT_THEME.smallFont)));
  }

  /** Draws panels (or the XY plot) and the footer into ctx; returns the plot's state. */
  function paint(ctx: Ctx2D, s: PlotSnapshot, panels: PanelSpec[] | "xy", w: number, plotH: number, foot: string[], ratio: number): StackState | null {
    ctx.save(); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, plotH + (foot.length ? foot.length * FOOT_LINE + 12 : 0)); ctx.restore();
    const o = { time: s.time, pixelRatio: ratio };
    let st: StackState | null = null;
    if (panels === "xy") renderXY(ctx, s.xy!, { x: 0, y: 0, w, h: plotH }, s.view!, o);
    else st = renderStack(ctx, panels, { x: 0, y: 0, w, h: plotH }, s.view!, o, s.cursors);
    if (foot.length) {
      ctx.save();
      ctx.strokeStyle = LIGHT_THEME.grid; ctx.lineWidth = 1; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(8, plotH + 4.5); ctx.lineTo(w - 8, plotH + 4.5); ctx.stroke();
      ctx.font = LIGHT_THEME.smallFont; ctx.fillStyle = LIGHT_THEME.muted; ctx.textAlign = "left"; ctx.textBaseline = "top";
      foot.forEach((l, k) => ctx.fillText(l, 8, plotH + 9 + k * FOOT_LINE));
      ctx.restore();
    }
    return st;
  }
  function heightOf(s: PlotSnapshot, panels: PanelSpec[] | "xy"): number {
    return panels === "xy" ? s.sizes.xy : panels.length * s.sizes.panel + s.sizes.timeAxis;
  }
  function chosen(s: PlotSnapshot): PanelSpec[] | "xy" {
    if (s.kind === "xy") return "xy";
    const v = q<HTMLSelectElement>("#pexpWhich").value;
    return v === "all" ? s.specs : [s.specs[Number(v)]].filter(Boolean);
  }

  async function png(s: PlotSnapshot, panels: PanelSpec[] | "xy", w: number, scale: number, withFoot: boolean): Promise<{ blob: Blob; st: StackState | null; w: number; h: number }> {
    const foot = withFoot ? footer(s, w) : [];
    const plotH = heightOf(s, panels), h = plotH + (foot.length ? foot.length * FOOT_LINE + 12 : 0);
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    if (pw > MAX_SIDE || ph > MAX_SIDE || pw * ph > MAX_AREA) throw new Error(`The picture would be ${nf(pw)} × ${nf(ph)} pixels, more than browsers can draw. Choose a smaller width or ×1, or one plot at a time.`);
    const c = document.createElement("canvas");
    c.width = pw; c.height = ph;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("This browser could not make a picture.");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const st = paint(ctx, s, panels, w, plotH, foot, scale);
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
    if (!blob) throw new Error("This browser could not make the PNG file.");
    return { blob, st, w, h };
  }

  function svg(s: PlotSnapshot, panels: PanelSpec[] | "xy", w: number): Blob {
    const foot = footer(s, w);
    const plotH = heightOf(s, panels), h = plotH + foot.length * FOOT_LINE + 12;
    const ctx = new SvgCtx(w, h, measure);
    paint(ctx, s, panels, w, plotH, foot, 1);
    return new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${ctx.toString()}\n`], { type: "image/svg+xml" });
  }

  // ------------------------------------------------------------ report and interactive page

  const stamp = () => localStamp(new Date()).replace(/[-: ]/g, "").replace(/^(\d{8})(\d{4})$/, "$1-$2");
  const dataUrl = async (b: Blob) => `data:${b.type};base64,${toBase64Parts(new Uint8Array(await b.arrayBuffer())).join("")}`;
  function caveatsFor(s: PlotSnapshot): string[] {
    const sigs = s.panels.flatMap((p) => p.sigs);
    return exportCaveats({ j1939: sigs.some((x) => x.ref.sa !== null), annex: app.dbs().some((d) => d.s.kind === "annex") });
  }
  function calcUsed(s: PlotSnapshot): CalcUsed[] {
    const names = [...new Set(s.panels.flatMap((p) => p.sigs).filter((x) => isCalcRef(x.ref)).map((x) => x.ref.signal))];
    if (!names.length) return [];
    const defs = app.getCalc();
    let all = names;
    let triggers = new Map<string, string>();
    try {
      const compiled = compileAll(defs, new Resolver(catalogueOf().messages, defs.map((d) => d.name.trim()), timelineOf().files));
      all = calcNeeds(names, compiled);
      triggers = new Map([...compiled].map(([n, c]) => [n, c.triggerRef]));
    } catch { /* the plotted ones only */ }
    return all.map((n) => defs.find((d) => d.name.trim() === n)).filter((d): d is NonNullable<typeof d> => !!d)
      .map((d) => ({ name: d.name.trim(), unit: d.unit, formula: d.formula, trigger: d.trigger || triggers.get(d.name.trim()) || "" }));
  }
  const files = () => app.logs().map((f) => ({ name: f.name, size: f.size, format: f.format, sha256: f.sha256, offsetS: f.offset }));
  const dbs = () => app.dbs().map((d) => ({ name: d.s.name, kind: d.s.kind, sha256: d.s.sha256 }));

  async function report(s: PlotSnapshot): Promise<Blob> {
    const w = widthOf(s), scale = scaleOf();
    const plots: ReportPlot[] = [];
    {
      for (let k = 0; k < s.specs.length; k++) {
        const r = await png(s, [s.specs[k]], w, scale, false);
        const ps = r.st?.panels[0];
        const p = s.panels[k];
        plots.push({
          png: await dataUrl(r.blob), width: r.w, height: r.h,
          signals: p.sigs.map((x) => ({ label: x.label, unit: x.unit, samples: x.series?.t.length ?? 0, line: x.line, markers: x.markers, hidden: x.hidden, states: x.states, note: x.series ? "" : x.note || "no samples" })),
          notes: ps ? [...ps.notices, ...ps.messages] : [],
        });
      }
    }
    let xy: { png: string; width: number; height: number; note: string } | undefined;
    if (s.kind === "xy" && s.xy) {
      const r = await png(s, "xy", w, scale, false);
      xy = { png: await dataUrl(r.blob), width: r.w, height: r.h, note: `${s.xy.y.name} against ${s.xy.x.name}, samples in the time shown.` };
    }
    const shown = s.panels.flatMap((p) => p.sigs).filter((x) => x.series && !x.hidden);
    const html = reportHtml({
      title: q<HTMLInputElement>("#pexpTitle").value.trim() || "CAN plots", madeAt: localStamp(new Date()), toolVersion: TOOL_VERSION,
      time: s.time, view: s.view!, files: files(), databases: dbs(), plots, xy,
      cursors: cursorReport(shown.map((x) => ({ label: x.label, series: x.series! })), s.cursors.a, s.cursors.b, s.time),
      calculated: calcUsed(s), caveats: caveatsFor(s),
    });
    return new Blob([html], { type: "text/html" });
  }

  function interactive(s: PlotSnapshot): { parts: string[]; samples: number; raw: number; data: number } {
    const v = viewerScript();
    if (!v) throw new Error("The viewer for interactive pages is missing from this page; reload the page and try again.");
    const whole = q<HTMLInputElement>('input[name="pexpRange"]:checked').value === "whole";
    const withHidden = q<HTMLInputElement>("#pexpHidden").checked;
    const list: Series[] = [], index = new Map<Series, number>();
    const panels: ViewerCfg["panels"] = [];
    for (const p of s.panels) {
      const sigs = p.sigs.filter((x) => x.series && (withHidden || !x.hidden));
      if (!sigs.length) continue;
      panels.push({
        grid: p.grid,
        axes: p.axes.map((a) => ({ id: a.id, unit: a.unit, side: a.side, limits: a.limits === "auto" ? "auto" : { min: Number.isFinite(a.limits.min) ? a.limits.min : null, max: Number.isFinite(a.limits.max) ? a.limits.max : null } })),
        sigs: sigs.map((x) => {
          let i = index.get(x.series!);
          if (i === undefined) { i = list.length; index.set(x.series!, i); list.push(whole ? x.series! : sliceSeries(x.series!, s.view!.t0, s.view!.t1)); }
          return { series: i, label: x.label, axis: x.axis, style: x.style, line: x.line, markers: x.markers, hidden: x.hidden };
        }),
      });
    }
    if (!list.length) throw new Error("No decoded signal to include.");
    const tl = timelineOf();
    const cfg: ViewerCfg = {
      kind: "halfbakedtools.com/can-data-analysis plot page", version: 1,
      title: q<HTMLInputElement>("#pexpTitle").value.trim() || "CAN plots", madeAt: localStamp(new Date()), toolVersion: TOOL_VERSION,
      files: app.logs().map((f) => ({ name: f.name, sha256: f.sha256 })), databases: app.dbs().map((d) => ({ name: d.s.name, sha256: d.s.sha256 })),
      time: { zeroMs: tl.zeroMs, absolute: s.time.kind === "absolute" },
      range: { whole, t0: s.view!.t0, t1: s.view!.t1 }, view: { ...s.view! }, cursors: { ...s.cursors }, panels,
    };
    const raw = rawSize(list);
    const packed = packSeries(list, 6);
    const icons: Record<string, string> = {};
    for (const n of ["zoomIn", "zoomOut", "prev", "next", "fitAll", "fitY", "pan", "boxZoom", "clearCursors"]) icons[n] = icon(n);
    const data = toBase64Parts(packed);
    const parts = viewerHtmlParts({ cfg, data, script: v.code, scriptSha256: v.sha256, licences: v.licences, icons, caveats: caveatsFor(s) });
    return { parts, samples: list.reduce((n, x) => n + x.t.length, 0), raw, data: data.reduce((n, x) => n + x.length, 0) };
  }

  // ------------------------------------------------------------ making the file

  let busy = false;
  q<HTMLButtonElement>("#pexpMake").addEventListener("click", async () => {
    if (busy) return;
    const s = snap();
    if (!s.view) { msg.textContent = "Nothing is plotted."; return; }
    busy = true; out.replaceChildren(); msg.textContent = "Making the file…";
    await new Promise((r) => setTimeout(r, 30));
    const k = kindOf(), stem = `can-plots-${stamp()}`;
    try {
      if (k === "png") {
        const r = await png(s, chosen(s), widthOf(s), scaleOf(), true);
        save(r.blob, `${stem}.png`, out); msg.textContent = `${nf(Math.round(r.w * scaleOf()))} × ${nf(Math.round(r.h * scaleOf()))} pixels.`;
      } else if (k === "svg") {
        const b = svg(s, chosen(s), widthOf(s));
        save(b, `${stem}.svg`, out); msg.textContent = "";
      } else if (k === "zip") {
        if (s.kind === "xy") throw new Error("A set of pictures is made of the plots against time; choose \"Against time\", or save the XY plot as one picture.");
        const entries: Record<string, Uint8Array> = {};
        for (let i = 0; i < s.specs.length; i++) {
          const r = await png(s, [s.specs[i]], widthOf(s), scaleOf(), true);
          entries[`plot-${String(i + 1).padStart(2, "0")}.png`] = new Uint8Array(await r.blob.arrayBuffer());
        }
        const zip = zipSync(entries, { level: 0, mtime: new Date() });
        save(new Blob([zip], { type: "application/zip" }), `${stem}.zip`, out);
        msg.textContent = `${nf(s.specs.length)} picture${s.specs.length === 1 ? "" : "s"}.`;
      } else if (k === "report") {
        const b = await report(s);
        save(b, `${fileStem(q<HTMLInputElement>("#pexpTitle").value)}-report.html`, out);
        msg.textContent = "Open it in a browser; to make a PDF, use the browser's Print and choose \"Save as PDF\".";
      } else {
        const r = interactive(s);
        const bytes = partsSize(r.parts);
        save(new Blob(r.parts, { type: "text/html" }), `${fileStem(q<HTMLInputElement>("#pexpTitle").value)}.html`, out);
        msg.innerHTML = `${esc(nf(r.samples))} samples (${esc(size(r.raw))} as numbers). The file is ${esc(size(bytes))}: ${esc(size(r.data))} of packed samples, the rest the viewer, its licence texts and the page.` +
          (bytes > BIG_FILE ? ` <strong>This is a large file (${esc(size(bytes))}): it may open slowly, and many e-mail systems refuse files this big. Include less: the time in view, or fewer signals.</strong>` : "");
      }
    } catch (e) {
      out.replaceChildren();
      msg.textContent = `Not made: ${(e as Error).message ?? e}`;
    } finally { busy = false; }
  });

  // The Export menu in the plot toolbar: its first item ("Signals to CSV or Excel…") is handled by ui-plots.ts.
  document.querySelectorAll<HTMLButtonElement>("#plotSaveMenu .menubody button").forEach((b) => b.addEventListener("click", () => {
    (b.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open");
    if (b.dataset.pexp) open(b.dataset.pexp as Kind);
  }));
}
