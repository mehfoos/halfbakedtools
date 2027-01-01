// The Overview tab: what is worth a look in the open logs, when it happened, and what is on the bus; each entry leads
// to the trace or to a plot. The worker works it out (overview.ts); nothing is asked again while nothing changed.
// Browser only.
import type { App } from "./ui-common.ts";
import { $, esc, nf } from "./ui-common.ts";
import type { DiagRequest, FromWorker } from "./worker.ts";
import type { FileDiag } from "./diag.ts";
import { findingsOf, lengthText, LANE_BINS, readStretch } from "./overview.ts";
import type { FileOverview, Finding, IdRow } from "./overview.ts";
import { fmtId } from "./trace.ts";
import type { FilterSpec } from "./trace.ts";
import { entriesOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";
import { timeLink, toast } from "./toast.ts";
import type { OverviewState, RefMap } from "./config.ts";
import { OVERVIEW_SORTS } from "./config.ts";

export interface OverviewHooks {
  j1939(): { all: boolean; chans: string[] };
  /** The Diagnostics settings, so that both tabs say the same; words when one of them cannot be used. */
  diagOptions(): DiagRequest | string;
  clashes(): number;
  /** Shows the trace of one file, or of all, with only this filter on. */
  trace(file: number | "all", filter: Partial<FilterSpec>): void;
  addSignals(list: SigEntry[]): void;
  /** Sets the plots' time range; false when nothing is plotted yet. */
  plotRange(t0: number, t1: number): boolean;
}
export interface OverviewUi {
  shown(): void;
  hidden(): void;
  dataChanged(): void;
  onMessage(m: FromWorker): void;
  getState(map: RefMap): OverviewState;
  setState(s: OverviewState, map: RefMap, report: (text: string) => void): void;
}

const SHAPE = { error: "▲", gap: "▬", fault: "◆" } as const, LANE_ROW = { error: 0, gap: 13, fault: 26 } as const;
/** Entries listed before "Show all"; identifiers listed per file before "Show all"; marks drawn per file; signals added at once. */
const LIST_SHORT = 8, IDS_SHOWN = 200, MARKS_DRAWN = 500, PLOT_AT_ONCE = 4;
const sec = (ns: number) => (ns / 1e9).toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3, useGrouping: false });
const changed = (r: IdRow) => r.changes.filter((n) => n > 0).length;

export function initOverview(app: App, h: OverviewHooks): OverviewUi {
  const body = $("overBody");
  let qid = 0, visible = false, stale = true, asked = "";
  let files: FileOverview[] = [], diag: FileDiag[] | null = null, error = "", found = new Map<number, Finding[]>();
  let sort: OverviewState["sort"] = "id", all = false, allIds = false;
  /** The chosen stretch, in its file's own time (ns). */
  let range: { file: number; t0: number; t1: number } | null = null;

  const fileOf = (id: number) => files.find((f) => f.fileId === id);

  function ask(): void {
    const ids = app.logs().filter((f) => f.channels.length > 0).map((f) => f.id);
    const o = h.diagOptions();
    const opts: DiagRequest = typeof o === "string" ? { dm1GapS: 3, cycleMultiple: 2, gapS: null, userOverCycle: false, bitRate: null } : o;
    const now = JSON.stringify(opts);
    if (!stale && asked === now) return;
    stale = false;
    asked = now;
    error = "";
    files = []; diag = null;
    const offsets: Record<number, number> = {};
    for (const f of app.logs()) offsets[f.id] = f.offset;
    app.whenCatalogue(() => { if (files.length) draw(); });
    app.send({ type: "overview", qid: ++qid, fileIds: ids, offsets, j1939: h.j1939(), opts });
    draw();
  }

  // ---------------------------------------------------------------- drawing

  function draw(): void {
    if (error) { body.innerHTML = `<p>${error === "cancelled" ? "Stopped before it was finished." : esc(error)} <button type="button" class="small" data-go="again">Work it out again</button></p>`; return; }
    if (!files.length) { body.innerHTML = `<p class="muted">Going through the log…</p>`; return; }
    const rows = files.reduce((n, f) => n + f.rows.length, 0), named = files.reduce((n, f) => n + f.rows.filter((r) => r.msg).length, 0);
    body.innerHTML = `<div class="osum">
      <section aria-labelledby="oLook"><h3 id="oLook">Worth a look</h3><div id="oFound">${foundHtml(rows, named)}</div></section>
      <section aria-labelledby="oTime"><h3 id="oTime">When</h3><p class="muted small">Frames over time. Drag across a chart, or type the times, to choose a stretch.</p>
        ${files.map(laneHtml).join("")}
        <p class="okey small"><span class="k-error">${SHAPE.error} error record</span> <span class="k-gap">${SHAPE.gap} message missing</span> <span class="k-fault">${SHAPE.fault} fault code listed</span></p>
        <div class="orange small">${files.length > 1 ? `<label>Log <select id="oFile">${files.map((f) => `<option value="${f.fileId}">${esc(f.name)}</option>`).join("")}</select></label>` : ""}
          <label>From <input id="oFrom" type="text" inputmode="decimal" size="8" autocomplete="off" /></label> <label>to <input id="oTo" type="text" inputmode="decimal" size="8" autocomplete="off" /> s</label>
          <span class="obtns"><button type="button" class="small" data-go="rtrace" disabled>Trace of this stretch</button> <button type="button" class="small" data-go="rplot" disabled>Plots of this stretch</button> <button type="button" class="small" data-go="rclear" disabled>Clear</button></span>
          <span id="oRangeMsg" role="status"></span></div></section></div>
      <section aria-labelledby="oWhat"><div class="ohead"><h3 id="oWhat">What is on the bus <span class="n">${nf(rows)} identifier${rows === 1 ? "" : "s"}, ${nf(named)} named</span></h3><label class="small">Sort by <select id="oSort"><option value="id">identifier</option><option value="count">most frames</option><option value="changes">most changing bytes</option></select></label></div>
        <p class="muted small">"Bytes": a filled square is a byte that changed during the log, an outlined one stayed the same.</p>
        <div class="twrap"><table class="otable"><thead><tr><th scope="col">Message</th><th scope="col">Identifier</th><th scope="col" class="num">Frames</th><th scope="col" class="num">Mean time between</th><th scope="col">Over time</th><th scope="col">Bytes</th><th scope="col"><span class="sr-only">Show</span></th></tr></thead>${files.map(idsHtml).join("")}</table></div>
        ${files.some((f) => f.rows.length > IDS_SHOWN) ? `<p class="small">${allIds ? "" : `The first ${IDS_SHOWN} identifiers of each log are listed. `}<button type="button" class="small" data-go="ids">${allIds ? `List the first ${IDS_SHOWN}` : "List them all"}</button></p>` : ""}</section>`;
    ($("oSort") as HTMLSelectElement).value = sort;
    drawRange(true);
  }

  function foundHtml(rows: number, named: number): string {
    const list = files.flatMap((f) => (found.get(f.fileId) ?? []).map((x) => ({ f, x })));
    const clashes = h.clashes(), several = files.length > 1;
    const todo = (clashes ? `<li class="k-todo"><span class="shape" aria-hidden="true">!</span><button type="button" class="tlink" data-go="clash">Choose</button><span>${nf(clashes)} identifier${clashes === 1 ? " is" : "s are"} defined differently by two databases, so nothing is decoded for ${clashes === 1 ? "it" : "them"}</span></li>` : "")
      + (rows && !named ? `<li class="k-todo"><span class="shape" aria-hidden="true">!</span><button type="button" class="tlink" data-go="setup">Add a database</button><span>No identifier has a name yet: open a DBC file to see signals</span></li>` : "");
    const items = list.slice(0, all ? 500 : LIST_SHORT).map(({ f, x }) => `<li class="k-${x.kind}"><span class="shape" aria-hidden="true">${SHAPE[x.kind]}</span>${timeLink(x.t + f.shift, `${sec(x.t)} s`)}<span>${several ? `<span class="muted">${esc(f.name)}: </span>` : ""}${esc(x.text)}</span></li>`).join("");
    const note = typeof h.diagOptions() === "string" ? " A Diagnostics setting cannot be used, so the default limits apply here." : "";
    return (todo || items ? `<ul class="olist">${todo}${items}</ul>` : "")
      + (list.length > LIST_SHORT ? `<p class="small">${all && list.length > 500 ? `The first 500 of ${nf(list.length)} are listed; Diagnostics has the rest. ` : ""}<button type="button" class="small" data-go="all">${all ? "Show fewer" : `Show all ${nf(list.length)}`}</button></p>` : "")
      + (!diag ? `<p class="muted small" role="status">Checking for missing messages and fault codes…</p>`
        : `<p class="muted small">${list.length ? "" : "No error record, missing message or DM1 fault code was found. "}Only messages with a cycle time in a database are checked for gaps, and many loggers do not record errors.${note}</p>`);
  }

  function laneHtml(f: FileOverview): string {
    const span = Math.max(1, f.t1 - f.t0), top = Math.max(1, ...f.bins), H = 46, w = 600 / LANE_BINS;
    const bars = f.bins.map((n, k) => (n ? `<rect x="${k * w}" y="${(H - (H * n) / top).toFixed(1)}" width="${w + 0.2}" height="${((H * n) / top).toFixed(1)}"/>` : "")).join("");
    const marks = (found.get(f.fileId) ?? []).flatMap((x) => x.spans.map((s) => ({ x, s })));
    const mk = marks.slice(0, MARKS_DRAWN).map(({ x, s }) => {
      const a = (100 * (s.from - f.t0)) / span, b = (100 * (s.to - f.t0)) / span;
      return `<span class="mk k-${x.kind}" style="left:${Math.min(99.5, a).toFixed(2)}%;width:${Math.max(0, b - a).toFixed(2)}%;top:${LANE_ROW[x.kind]}px" title="${esc(`${sec(s.from)} s: ${x.text}`)}">${x.kind === "gap" ? "" : `<i>${SHAPE[x.kind]}</i>`}</span>`;
    }).join("");
    return `<figure class="olane" data-file="${f.fileId}"><figcaption>${esc(f.name)} <span class="muted">${lengthText(f.t1 - f.t0)}, ${nf(f.frames)} frames, channel${f.channels.length > 1 ? "s" : ""} ${f.channels.join(", ")}</span></figcaption>
      <div class="obox"><svg viewBox="0 0 600 ${H}" preserveAspectRatio="none" role="img" aria-label="Frames over time in ${esc(f.name)}, in ${LANE_BINS} equal steps; the fullest holds ${nf(top)}"><g>${bars}</g></svg><div class="brush" hidden></div></div>
      <div class="mks" aria-hidden="true">${mk}</div><div class="oax"><span>${sec(f.t0)} s</span><span>${sec(f.t1)} s</span></div>${marks.length > MARKS_DRAWN ? `<p class="small muted">The first ${MARKS_DRAWN} of ${nf(marks.length)} marks are drawn.</p>` : ""}</figure>`;
  }

  const signalsOf = (f: FileOverview, r: IdRow) => entriesOf().filter((e) => e.ref.file === f.fileId && e.ref.ch === r.ch && e.ref.ext === r.ext && r.pids.includes(e.ref.pid) && (e.ref.id !== null ? e.ref.id === r.id : e.ref.sa === (r.id & 0xff)));

  function idsHtml(f: FileOverview): string {
    const rows = f.rows.slice().sort((a, b) => (sort === "count" ? b.count - a.count : sort === "changes" ? changed(b) - changed(a) : 0) || a.ch - b.ch || Number(a.ext) - Number(b.ext) || a.id - b.id);
    const plottable = new Set(entriesOf().filter((e) => e.ref.file === f.fileId).map((e) => `${e.ref.ch}/${e.ref.pid}`));
    return `<tbody>${files.length > 1 ? `<tr class="ofile"><th colspan="7" scope="rowgroup">${esc(f.name)}</th></tr>` : ""}${rows.slice(0, allIds ? undefined : IDS_SHOWN).map((r) => {
      const top = Math.max(1, ...r.bins), w = 120 / r.bins.length, name = r.msg ?? fmtId(r.id, r.ext);
      const spark = `<svg viewBox="0 0 120 16" width="120" height="16" aria-hidden="true">${r.bins.map((n, k) => { const y = Math.max(2, (16 * n) / top); return n ? `<rect x="${k * w}" y="${(16 - y).toFixed(1)}" width="${w - 0.4}" height="${y.toFixed(1)}"/>` : ""; }).join("")}</svg>`;
      const bytes = r.changes.map((n, k) => `<i${n ? ` class="c"` : ""} title="Byte ${k}: ${n ? `changed ${nf(n)} time${n === 1 ? "" : "s"}` : "did not change"}"></i>`).join("");
      return `<tr data-f="${f.fileId}" data-ch="${r.ch}" data-id="${r.id}" data-ext="${r.ext ? 1 : 0}"><th scope="row">${r.clash ? `<span class="muted">databases differ</span>` : r.msg ? esc(r.msg) : `<span class="muted">no name</span>`}</th><td class="mono">${fmtId(r.id, r.ext)} <span class="muted">ch ${r.ch}</span></td><td class="num">${nf(r.count)}<span class="onphone"> frame${r.count === 1 ? "" : "s"}</span></td><td class="num">${r.meanNs === null ? "NA" : lengthText(r.meanNs)}<span class="onphone"> between, on average</span></td><td>${spark}</td><td class="bytes">${bytes}<span class="sr-only">${changed(r)} of ${r.changes.length} changed</span></td><td class="act"><button type="button" class="small" data-go="trace" aria-label="Trace of ${esc(name)}">Trace</button>${r.pids.some((p) => plottable.has(`${r.ch}/${p}`)) ? `<button type="button" class="small" data-go="plot" aria-label="Plot ${esc(name)}">Plot</button>` : ""}</td></tr>`;
    }).join("")}</tbody>`;
  }

  // ---------------------------------------------------------------- choosing a stretch

  function drawRange(fields: boolean): void {
    body.querySelectorAll<HTMLElement>(".olane").forEach((l) => {
      const f = fileOf(Number(l.dataset.file)), b = l.querySelector<HTMLElement>(".brush")!;
      b.hidden = !f || range?.file !== f.fileId;
      if (!f || !range || b.hidden) return;
      const span = Math.max(1, f.t1 - f.t0);
      b.style.left = `${(100 * (range.t0 - f.t0)) / span}%`;
      b.style.width = `${(100 * (range.t1 - range.t0)) / span}%`;
    });
    for (const b of body.querySelectorAll<HTMLButtonElement>(".obtns button")) b.disabled = !range;
    if (!fields) return;
    ($("oFrom") as HTMLInputElement).value = range ? sec(range.t0) : "";
    ($("oTo") as HTMLInputElement).value = range ? sec(range.t1) : "";
    if (range && files.length > 1) ($("oFile") as HTMLSelectElement).value = String(range.file);
  }
  function typed(): void {
    const from = ($("oFrom") as HTMLInputElement).value, to = ($("oTo") as HTMLInputElement).value;
    const f = files.length > 1 ? fileOf(Number(($("oFile") as HTMLSelectElement).value))! : files[0];
    const r = from.trim() === "" && to.trim() === "" ? null : readStretch(from, to, f);
    $("oRangeMsg").textContent = typeof r === "string" ? r : "";
    range = r && typeof r !== "string" ? { file: f.fileId, ...r } : null;
    drawRange(false);
  }
  let drag: { f: FileOverview; box: DOMRect; a: number } | null = null;
  body.addEventListener("pointerdown", (e) => {
    const box = (e.target as HTMLElement).closest<HTMLElement>(".obox");
    const f = box && fileOf(Number(box.closest<HTMLElement>(".olane")!.dataset.file));
    if (!box || !f || e.button !== 0) return;
    drag = { f, box: box.getBoundingClientRect(), a: e.clientX };
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  body.addEventListener("pointermove", (e) => {
    if (!drag || Math.abs(e.clientX - drag.a) < 4) return;
    const { f, box, a } = drag;
    const at = (x: number) => f.t0 + Math.min(1, Math.max(0, (x - box.left) / box.width)) * (f.t1 - f.t0);
    range = { file: f.fileId, t0: at(Math.min(e.clientX, a)), t1: at(Math.max(e.clientX, a)) };
    $("oRangeMsg").textContent = "";
    drawRange(true);
  });
  for (const ev of ["pointerup", "pointercancel"]) body.addEventListener(ev, () => { drag = null; });

  // ---------------------------------------------------------------- controls

  body.addEventListener("change", (e) => {
    const t = e.target as HTMLElement;
    if (t.id === "oSort") { sort = (t as HTMLSelectElement).value as OverviewState["sort"]; draw(); $("oSort").focus(); }
    else if (t.id === "oFrom" || t.id === "oTo" || t.id === "oFile") typed();
  });
  const back = (text: string) => toast(text, [["Back to Overview", () => app.openTab("overview")]]);
  body.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-go]");
    if (!b) return;
    const go = b.dataset.go!, again = (sel: string) => body.querySelector<HTMLElement>(sel)?.focus();
    if (go === "again") { stale = true; ask(); }
    else if (go === "clash") { app.openTab("setup"); app.openClashes(); }
    else if (go === "setup") app.openTab("setup");
    else if (go === "all") { all = !all; draw(); again('[data-go="all"]'); }
    else if (go === "ids") { allIds = !allIds; draw(); again('[data-go="ids"]'); }
    else if (go === "rclear") { range = null; $("oRangeMsg").textContent = ""; drawRange(true); $("oFrom").focus(); }
    else if (range && (go === "rtrace" || go === "rplot")) {
      const f = fileOf(range.file)!, words = `${sec(range.t0)} to ${sec(range.t1)} s${files.length > 1 ? ` of ${f.name}` : ""}`;
      // The trace of one file shows that file's own times, as here.
      if (go === "rtrace") { h.trace(f.fileId, { from: Math.floor(range.t0 / 1e6) / 1e3, to: Math.ceil(range.t1 / 1e6) / 1e3 }); back(`Only ${words} is shown.`); }
      else { const any = h.plotRange(range.t0 + f.shift, range.t1 + f.shift); app.openTab("plots"); back(any ? `The plots show ${words}.` : `Nothing is plotted yet: add signals, and the plots show ${words}.`); }
    } else if (go === "trace" || go === "plot") {
      const d = b.closest<HTMLElement>("tr")!.dataset, f = fileOf(Number(d.f))!;
      const r = f.rows.find((x) => x.id === Number(d.id) && x.ext === (d.ext === "1") && x.ch === Number(d.ch))!;
      if (go === "trace") { h.trace(f.fileId, { ids: fmtId(r.id, r.ext), channels: [r.ch] }); back(`Only ${fmtId(r.id, r.ext)} on channel ${r.ch} is shown.`); return; }
      const sigs = signalsOf(f, r);
      h.addSignals(sigs.slice(0, PLOT_AT_ONCE));
      app.openTab("plots");
      back(sigs.length > PLOT_AT_ONCE ? `The first ${PLOT_AT_ONCE} of ${nf(sigs.length)} signals of ${r.msg} are plotted.` : `${r.msg}: ${sigs.length} signal${sigs.length === 1 ? "" : "s"} plotted.`);
    }
  });

  return {
    shown() { if (!visible || stale) { visible = true; ask(); } },
    hidden() { visible = false; drag = null; },
    dataChanged() { stale = true; if (visible) ask(); },
    onMessage(m) {
      if (m.type !== "overview" || m.qid !== qid) return;
      if (m.error) { error = m.error; files = []; draw(); return; }
      files = m.files; diag = m.diag;
      found = new Map(files.map((f) => [f.fileId, findingsOf(f, diag?.find((d) => d.fileId === f.fileId) ?? null, fmtId)]));
      if (range && !fileOf(range.file)) range = null;
      draw();
    },
    getState(map) {
      const file = range && map.fileOut(range.file);
      return { sort, all, range: range && file !== null ? { file: file as number, t0: range.t0, t1: range.t1 } : null };
    },
    setState(s, map, report) {
      sort = OVERVIEW_SORTS.includes(s.sort) ? s.sort : "id";
      all = s.all;
      const file = s.range ? map.fileIn(s.range.file) : null;
      if (s.range && file === null) report(`Overview: the chosen stretch is in ${map.name(s.range.file)}, which is not open, and was left out.`);
      range = s.range && file !== null ? { file, t0: s.range.t0, t1: s.range.t1 } : null;
      if (visible && files.length) draw();
    },
  };
}
