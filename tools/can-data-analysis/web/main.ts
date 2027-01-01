// The tool page, as tabs in the order of the work (shown by this file; pure rules in tabs.ts): Set-up (the Files,
// Databases, Channels and Project panels), then the views: the trace here, and the Plots, Diagnostics, Convert and
// Calculated tabs in ui-plots.ts, ui-diag.ts, ui-convert.ts and ui-calc.ts. All reading, filtering, database
// lookup and decoding happens in the worker (worker.ts); this file only asks it for what is on screen and draws it.
// The Databases and Channels panels and the clash dialog are in ui-db.ts, the Project panel in ui-project.ts, the
// J1939 parts of the trace (fields, sessions, DM1/DM2, address claims) in ui-j1939.ts.
import CanWorker from "./worker.ts?worker&inline";
import type { ToWorker, FromWorker, FileSummary, RowOut, FixedRow, DecodeOut, LayoutOut, DbSummary, ChanReport, TaskKind } from "./worker.ts";
import type { FormatId } from "./frames.ts";
import type { FilterSpec, FrameType, Dir } from "./trace.ts";
import { defaultFilter, parseIdRules, parseNumRules, fmtId, fmtSeconds, fmtDateTime, fmtBytes, fmtPhys, fmtPhysFull, TYPE_WORD, MAX_VIEW_FILES } from "./trace.ts";
import { $, esc, nf, mb, size } from "./ui-common.ts";
import type { App, Mode, TimeMode } from "./ui-common.ts";
import { emptyChoices } from "./dbset.ts";
import { initDbPanel } from "./ui-db.ts";
import { initProjectPanel } from "./ui-project.ts";
import { initPlots } from "./ui-plots.ts";
import { initConvert } from "./ui-convert.ts";
import { initDiag } from "./ui-diag.ts";
import { initAlign } from "./ui-align.ts";
import { setCatalogue, timelineOf } from "./ui-signals.ts";
import { initCalc } from "./ui-calc.ts";
import type { CalcUi } from "./ui-calc.ts";
import { jCellsFrame, jCellsSession, jLines, sessLines, sessSummary, sessDetail, renderClaims, fileJ1939Facts, fileOrphansHtml, SESSION_TYPE } from "./ui-j1939.ts";
import { initCollapse, setExpanded } from "./ui-collapse.ts";
import { initTips } from "./tip.ts";
import { icon } from "./icons.ts";
import { compileSearch, scopesText, SCOPES, EVENT_WORD } from "./search.ts";
import type { Scope, SearchSpec } from "./search.ts";
import { parseRowNumber, parseSeconds, parseClock } from "./goto.ts";
import type { GotoKind } from "./goto.ts";
import { stepTab, shownTabs, splitShare, clampShare, setupStatus } from "./tabs.ts";
import { filterChips, withoutChip } from "./chips.ts";
import type { ChipKey } from "./chips.ts";
import { toast } from "./toast.ts";
import { initOverview } from "./ui-overview.ts";
import type { OverviewUi } from "./ui-overview.ts";
import { initInspect } from "./ui-inspect.ts";
import type { InspectUi } from "./ui-inspect.ts";
import { exampleLog, exampleDatabases } from "./example.ts";
import { TAB_NAMES } from "./config.ts";
import type { RefMap, Settings, SetupState, TraceState } from "./config.ts";

const worker: Worker = new CanWorker();
/** The tabs' order: Set-up, Overview, Trace, Plots, Diagnostics, Convert, Calculated (see "tabs" below). */
const OVERVIEW = 1, TRACE = 2, PLOTS = 3;
/** The Databases panel's counts for the Set-up status line; set once the panel is made. */
let dbFacts = () => ({ databases: 0, dbsReading: 0, dbsFailed: 0, dbsUnread: 0, clashes: 0 });
const send = (m: ToWorker) => worker.postMessage(m);

// ---------------------------------------------------------------- files

interface FileUi {
  id: number;
  file: File;
  s: FileSummary | null;
  el: HTMLLIElement;
  q: (sel: string) => HTMLElement;
  skipKey: string;
  notesKey: string;
  /** Time offset the user typed, seconds (merged view only). */
  offset: number;
  /** SHA-256 of the file in hex, "" until the worker has computed it (for the project file). */
  sha256: string;
}

let formats: { id: FormatId; label: string }[] = [];
const fileUis = new Map<number, FileUi>();
let nextFileId = 1;
let budgetUsed = 0, budgetLimit = 0;

const FORMAT_SHORT: Record<string, string> = { asc: "ASC", blf: "BLF", trc: "TRC", candump: "candump" };

/** Sends each dropped or chosen file where it belongs: .dbc and .xlsx/.xls (Digital Annex) to Databases, .json to Project, the rest to Files. */
function addFiles(list: FileList | File[]): void {
  const all = Array.from(list);
  const isDb = (f: File) => /\.(dbc|xlsx|xls)$/i.test(f.name);
  const isProject = (f: File) => /\.json$/i.test(f.name);
  const dbFiles = all.filter(isDb);
  if (dbFiles.length) dbPanel.addFiles(dbFiles);
  for (const f of all.filter(isProject)) projectPanel.load(f);
  addLogs(all.filter((f) => !isDb(f) && !isProject(f)));
}

/** `as`: the number and format of a file put back by Undo, so that plots, Convert and filters that name it work again. */
function addLogs(list: File[], as?: { id: number; format?: FormatId }): number[] {
  const ids: number[] = [];
  for (const file of list) {
    if (fileUis.size >= MAX_VIEW_FILES) { alertFiles(`At most ${MAX_VIEW_FILES} files can be open at once.`); break; }
    const id = as?.id ?? nextFileId++;
    ids.push(id);
    const el = document.createElement("li");
    el.className = "file";
    el.innerHTML = `
      <div class="fhead"><button type="button" class="ftoggle" aria-expanded="true" aria-controls="fbody-${id}" data-tip="Show or hide this file's details"><span class="tri" aria-hidden="true">${icon("chevron")}</span><span class="fname"></span></button><span class="muted small fsize"></span><span class="small fbrief"></span><span class="grow"></span>
        <button type="button" class="ibtn fremove" data-tip="Remove this file">${icon("close")}</button></div>
      <div class="fbody" id="fbody-${id}">
      <div class="frow"><label>Format <select class="ffmt"></select></label><span class="small muted fdet"></span></div>
      <div class="frow fprog"><progress max="1" value="0"></progress><span class="small fpct"></span>
        <button type="button" class="small fcancel">Cancel</button></div>
      <div class="frow foffset" hidden><label>Time offset (s) <input class="foff" type="number" step="any" value="0" /></label>
        <span class="small muted">Added to this file's times in the merged view and in the date and time display. It does not change the file's own times, and has no effect when only this file is shown.</span></div>
      <p class="status"></p>
      <dl class="facts"></dl>
      <div class="fskip"></div>
      <details class="fnotes" hidden><summary>Header facts <span class="summary-note"></span></summary><div class="details-body"><dl class="facts"></dl></div></details>
      </div>`;
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    q(".fname").textContent = file.name;
    q(".fsize").textContent = size(file.size);
    const ui: FileUi = { id, file, s: null, el, q, skipKey: "", notesKey: "", offset: 0, sha256: "" };
    fileUis.set(id, ui);
    (q(".fremove") as HTMLButtonElement).setAttribute("aria-label", `Remove ${file.name}`);
    q(".fremove").addEventListener("click", () => removeLog(id, true));
    q(".foff").addEventListener("change", (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      ui.offset = Number.isFinite(v) ? v : 0;
      if (!Number.isFinite(v)) (e.target as HTMLInputElement).value = "0";
      filesChanged(true);
      viewsChanged();
    });
    q(".fcancel").addEventListener("click", () => send({ type: "cancel", fileId: id }));
    q(".ffmt").addEventListener("change", (e) => {
      const v = (e.target as HTMLSelectElement).value as FormatId;
      if (v) send({ type: "reread", fileId: id, format: v });
    });
    fillFormatSelect(ui);
    $("fileList").append(el);
    send({ type: "open", fileId: id, file, ...(as?.format ? { format: as.format } : {}) });
  }
  updateFilesNote();
  return ids;
}

/** Removes a file. `undo`: the visitor asked, so a message offers to put it back (read again, with its settings). */
function removeLog(id: number, undo = false): void {
  const ui = fileUis.get(id);
  if (!ui) return;
  if (undo) {
    const assign = Object.entries(app.assign).filter(([k]) => k.startsWith(`${id}:`)), { offset } = ui, format = ui.s?.format ?? undefined;
    const shown = ($("viewFiles") as HTMLSelectElement).value === String(id), folded = app.folded("log", id);
    toast(`${ui.file.name} removed.`, [["Undo", () => {
      if (!addLogs([ui.file], { id, format }).length) return;
      for (const [k, v] of assign) app.assign[k] = v;
      if (assign.length) app.configChanged();
      if (offset) app.setOffset(id, offset);
      app.setFolded("log", id, folded);
      if (shown) wantShow = id;
    }]]);
  }
  send({ type: "remove", fileId: id });
  fileUis.delete(id);
  ui.el.remove();
  updateFilesNote();
  for (const k of Object.keys(app.assign)) if (k.startsWith(`${id}:`)) delete app.assign[k];
  filesChanged(true);
  viewsChanged();
  dbPanel.channelsChanged();
  projectPanel.update();
}

/** The Files heading's summary (shown also when the section is collapsed) and the "every file" buttons. */
function updateFilesNote(): void {
  const list = [...fileUis.values()];
  const frames = list.reduce((n, u) => n + (u.s?.frames ?? 0), 0);
  const reading = list.filter((u) => u.s?.status === "reading" || !u.s).length;
  const bad = list.filter((u) => u.s && stoppedEarly(u.s)).length;
  // A file that stopped early (or whose format is not known) shows a warning mark in the heading, so the section can be
  // collapsed without hiding it.
  const warn = bad ? `${nf(bad)} not read to the end or needing a format` : "";
  $("filesNote").innerHTML = list.length
    ? `${nf(list.length)} file${list.length > 1 ? "s" : ""}, ${nf(frames)} frames${reading ? `, ${nf(reading)} being read` : ""}${warn ? `, <span class="warnmark">${icon("warn")}${esc(warn)}</span>` : ""}`
    : "";
  $("fileListBar").hidden = list.length < 2;
  updateSetupStatus();
}

/** The file was not read to its end, or its format is not known: its entry and the Files heading say so. */
function stoppedEarly(s: FileSummary): boolean {
  return s.status === "error" || s.status === "budget" || s.status === "cancelled" || s.status === "unknown";
}

/** One line for a file's collapsed entry: format, frames, and anything that needs attention. */
function fileBrief(s: FileSummary): string {
  if (s.status === "reading") return `reading: ${s.size ? Math.floor((100 * s.bytesRead) / s.size) : 100}%, ${nf(s.frames)} frames`;
  const parts = [s.format ? FORMAT_SHORT[s.format] ?? s.format : "format not recognised", `${nf(s.frames)} frames`];
  if (s.tMin !== null && s.tMax !== null) parts.push(`${fmtSeconds(s.tMax - s.tMin, 3)} s`);
  if (s.status === "budget") parts.push("stopped: memory budget full");
  else if (s.status === "error") parts.push("the reader stopped with an error");
  else if (s.status === "cancelled") parts.push("reading cancelled");
  else if (s.status === "unknown") parts.push("choose the format");
  if (s.skippedTotal) parts.push(`${nf(s.skippedTotal)} lines or objects not used`);
  return parts.join(", ");
}

function alertFiles(text: string): void {
  const p = document.createElement("li");
  p.className = "notice";
  p.textContent = text;
  $("fileList").append(p);
}

function fillFormatSelect(ui: FileUi): void {
  const sel = ui.q(".ffmt") as HTMLSelectElement;
  const cur = ui.s?.format ?? "";
  sel.innerHTML = (cur ? "" : `<option value="">Choose…</option>`) + formats.map((f) => `<option value="${f.id}">${esc(f.label)}</option>`).join("");
  sel.value = cur;
}

function fileUpdate(s: FileSummary): void {
  const ui = fileUis.get(s.fileId);
  if (!ui) return;
  const before = ui.s;
  ui.s = s;
  const q = ui.q;
  if (before?.format !== s.format) fillFormatSelect(ui);
  q(".fdet").textContent = s.detected ? `detected from the file: ${FORMAT_SHORT[s.detected]}${s.format && s.format !== s.detected ? " (overridden)" : ""}` : "not recognised from the file";
  const reading = s.status === "reading";
  q(".fprog").hidden = !reading;
  const prog = q(".fprog progress") as HTMLProgressElement;
  prog.max = Math.max(1, s.size);
  prog.value = s.bytesRead;
  q(".fpct").textContent = `Reading: ${s.size ? Math.floor((100 * s.bytesRead) / s.size) : 100}%, ${nf(s.frames)} frames`;
  const st = q(".status");
  let msg = s.message;
  if (s.status === "budget" && s.stoppedAt) msg = `Stopped at ${fmtSeconds(s.stoppedAt.t)} s, ${nf(s.stoppedAt.frames)} frames: the memory budget is full. The rest of the file was not read; the frames read are shown.`;
  st.textContent = msg;
  if (s.status === "budget" && s.needBytes && s.format) {
    // Once other files are closed the same budget may do, so it is never set lower than it is.
    const need = Math.max(s.needBytes, budgetLimit), format = s.format;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "small";
    b.textContent = `Read it again with a budget of ${mb(need)} MB`;
    b.addEventListener("click", () => { setBudget(need); send({ type: "reread", fileId: s.fileId, format }); });
    st.append(` The whole file needs a budget of about ${mb(need)} MB. If this device has less memory free than that, the page may stop working. `, b);
  }
  st.className = `status${msg ? (s.status === "error" || s.status === "budget" ? " notice bad" : " notice") : ""}`;

  const facts: [string, string][] = [];
  const info = s.info;
  if (info) {
    facts.push(["Format version", info.version || "not stated in the file"]);
    facts.push(["Start", info.start ? info.start.text + (info.start.utc ? " (UTC)" : " (no time zone in the file)") : "not stated in the file"]);
    if (info.resolutionNs) facts.push(["Time resolution", info.resolutionNs >= 1e6 ? `${info.resolutionNs / 1e6} ms` : info.resolutionNs >= 1e3 ? `${info.resolutionNs / 1e3} µs` : `${info.resolutionNs} ns`]);
  }
  facts.push(["Frames", nf(s.frames) + (s.identifiers ? `, ${nf(s.identifiers)} identifiers` : "")]);
  if (s.tMin !== null && s.tMax !== null) facts.push(["Time span", `${fmtSeconds(s.tMin)} s to ${fmtSeconds(s.tMax)} s (${fmtSeconds(s.tMax - s.tMin)} s)`]);
  facts.push(["Channels", s.channels.length ? s.channels.join(", ") : "none found"]);
  const evTotal = s.events.reduce((n, [, c]) => n + c, 0);
  facts.push(["Events", evTotal ? `${nf(evTotal)} (${s.events.map(([k, c]) => `${(EVENT_WORD[k] ?? k).toLowerCase()} ${nf(c)}`).join(", ")})` : "none"]);
  const errEvents = s.events.find(([k]) => k === "error")?.[1] ?? 0;
  if (s.status !== "reading") facts.push(["Error records", s.errorFrames || errEvents ? `${nf(s.errorFrames)} error frames, ${nf(errEvents)} error events` : "This file holds no error records. That does not mean the bus had no errors: many loggers do not record them."]);
  if (s.backwards) facts.push(["Time order", `${nf(s.backwards)} frames have an earlier time than the frame before them. The trace keeps the file's order.`]);
  facts.push(...fileJ1939Facts(s));
  facts.push(["Memory", size(s.bytes) + (s.gone ? `. The data bytes of ${nf(s.gone)} of the file's ${nf(s.chunks)} parts do not fit in the budget: they are read from the file again when needed, so keep the file where it is` : "")]);
  q(".facts").innerHTML = facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");

  const skipKey = `${s.skippedTotal}/${s.j1939.orphans}`;
  if (skipKey !== ui.skipKey) {
    ui.skipKey = skipKey;
    const where = s.format === "blf" ? "byte" : "line";
    const box = q(".fskip");
    if (!s.skippedTotal) box.innerHTML = `<p class="small">Lines or objects the reader could not use: none</p>`;
    else {
      const open = box.querySelector("details")?.open ?? false;
      box.innerHTML = `<details${open ? " open" : ""}><summary>Lines or objects the reader could not use: ${nf(s.skippedTotal)}</summary><div class="details-body">${
        s.skips.map((k) => `<p><strong>${esc(k.kind)}</strong>: ${nf(k.count)}${k.count > k.samples.length ? `, the first ${k.samples.length} shown` : ""}</p><ul class="samples">${
          k.samples.map((x) => `<li>${where} ${nf(x.where)}: <code>${esc(x.sample)}</code></li>`).join("")}</ul>`).join("")}</div></details>`;
    }
    box.insertAdjacentHTML("beforeend", fileOrphansHtml(s));
  }
  const notes = info?.notes ?? [];
  const notesKey = JSON.stringify(notes);
  if (notesKey !== ui.notesKey) {
    ui.notesKey = notesKey;
    const d = q(".fnotes") as HTMLDetailsElement;
    d.hidden = notes.length === 0;
    (d.querySelector(".summary-note") as HTMLElement).textContent = `${notes.length}`;
    (d.querySelector(".facts") as HTMLElement).innerHTML = notes.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  }
  q(".fbrief").innerHTML = stoppedEarly(s) ? `<span class="warnmark">${icon("warn")}<span class="sr-only">Needs attention: </span></span>${esc(fileBrief(s))}` : esc(fileBrief(s));
  updateFilesNote();
  if (!before || before.channels.join() !== s.channels.join() || before.format !== s.format) { dbPanel.channelsChanged(); projectPanel.update(); }
  const framesChanged = !before || before.frames !== s.frames || before.events.length !== s.events.length || before.status !== s.status || before.j1939.sessions !== s.j1939.sessions;
  if (framesChanged) filesChanged(s.status !== "reading");
  if (s.status !== "reading" && (!before || before.status !== s.status || before.frames !== s.frames)) { viewsChanged(); if (before?.status !== s.status) projectPanel.update(); }
  updateClaims();
}

/** Sets the memory budget, as if typed under Memory. */
function setBudget(bytes: number): void {
  const b = $("budget") as HTMLInputElement;
  b.value = String(Math.ceil(bytes / (1024 * 1024)));
  b.dispatchEvent(new Event("change"));
}

function updateMemLine(): void {
  $("memLine").textContent = fileUis.size ? `Memory used by frames: ${mb(budgetUsed)} MB of the ${mb(budgetLimit)} MB budget.` : "";
  $("memNote").textContent = `Budget ${mb(budgetLimit)} MB`;
}

// ---------------------------------------------------------------- view of the trace

let mode: Mode = "chrono";
let timeMode: TimeMode = "start";
let filter: FilterSpec = defaultFilter();
let qid = 0;
let viewN = 0;
let slots: { fileId: number; startMs: number | null; utc: boolean; offsetNs: number }[] = [];
let byStart = false;
const cache = new Map<number, RowOut>();
const pending = new Set<number>();
const BLOCK = 128;
let sel = -1;                // chrono: selected view row
let pos = -1;                // fixed: position (view row)
let followEnd = true;        // fixed: stay on the last row as more frames arrive
let fixedRows: FixedRow[] = [];
let fixedAt: RowOut | null = null;
let fixedSel = -1;           // fixed: selected index in fixedRows
let fixedSelKey = -1;
let fixedBusy = false, fixedWant = -1;
let findCtx: Mode = "chrono";
// Expanded rows. Each expanded frame adds sub-rows (one per signal, plus headings) under it in the list, all of the
// same height, so the virtual list stays simple: list item = frame row or one of its sub-rows.
const expanded = new Map<number, string[]>();   // chrono: view row -> sub-row html
let expKeys: number[] = [];                      // chrono: expanded rows, sorted
const fixedExp = new Set<number>();              // fixed: identifier keys expanded
let fixedItems: { r: number; sub: number }[] = [];
let fixedLines = new Map<number, string[]>();
let keepExpanded = false;                        // the next view keeps expanded rows (same rows, new database set)
let layoutOpen = false, layoutWant = -1;         // "Details" panel and the view row it shows
let wantShow: number | "all" | null = null;      // file to show once it is open (from a project)
let dbOpen = 0;                                  // databases open, for wording
// J1939: the matching mode in force on each channel ("fileId:channel"), from the worker; "Show J1939 columns" on every
// channel; "Hide transport packets".
const chanModes = new Map<string, ChanReport>();
let j1939All = false;
let hideTp = true;
let jCols = false;                               // the J1939 columns are shown (some channel in the view is J1939)

const grid = $("grid"), gbody = $("gbody"), rowsEl = $("rows"), spacer = $("spacer");

function viewFileIds(): number[] {
  const v = ($("viewFiles") as HTMLSelectElement).value;
  const ready = [...fileUis.values()].filter((u) => u.s && (u.s.frames > 0 || u.s.events.length > 0)).map((u) => u.id);
  if (v === "all" || !v) return ready;
  return ready.includes(Number(v)) ? [Number(v)] : ready;
}

let refreshTimer = 0, lastRefresh = 0;
let viewCost = 0;       // ms the last view took: while files are read, views take at most about a tenth of the time
let viewChosen = false; // until the visitor picks a file to show, the trace shows all files
function filesChanged(now: boolean): void {
  // File choice list and channel filter.
  const sel = $("viewFiles") as HTMLSelectElement;
  const old = sel.value;
  const ready = [...fileUis.values()].filter((u) => u.s && (u.s.frames > 0 || u.s.events.length > 0));
  sel.innerHTML = (ready.length > 1 ? `<option value="all">All files, merged by time</option>` : "") + ready.map((u) => `<option value="${u.id}">${esc(u.file.name)}</option>`).join("");
  if (wantShow !== null && [...sel.options].some((o) => o.value === String(wantShow))) { sel.value = String(wantShow); viewChosen = true; wantShow = null; }
  else if (viewChosen && [...sel.options].some((o) => o.value === old)) sel.value = old;
  setReady(ready.length > 0);
  for (const u of fileUis.values()) u.q(".foffset").hidden = ready.length < 2;
  align.update();
  updateChannelFilter();
  updateMemLine();
  clearTimeout(refreshTimer);
  const wait = now ? 30 : Math.max(30, Math.max(1500, 10 * viewCost) - (Date.now() - lastRefresh));
  refreshTimer = window.setTimeout(() => { refreshTimer = 0; refreshView(); }, wait);
}

const align = initAlign({
  files: () => [...fileUis.values()].filter((u) => u.s && (u.s.frames > 0 || u.s.events.length > 0)).map((u) => ({
    id: u.id, name: u.file.name, startMs: u.s!.info?.start?.ms ?? null, utc: u.s!.info?.start?.utc ?? false, tMin: u.s!.tMin, tMax: u.s!.tMax,
    offset: u.offset, reading: u.s!.status === "reading", whole: u.s!.status === "done",
  })),
  setOffsets: (m) => {
    for (const [id, v] of m) {
      const u = fileUis.get(id);
      if (!u) continue;
      u.offset = v;
      (u.q(".foff") as HTMLInputElement).value = String(v);
    }
    filesChanged(true);
    viewsChanged();
  },
  redraw: () => showDetail(),
  zeroChanged: (byHand) => {
    send({ type: "ownZero", on: align.ownZero() });
    if (!byHand) { filesChanged(true); viewsChanged(); return; }
    // Times named on the old line mean other moments on the new one.
    const lost: string[] = [];
    if (plots.timesChanged()) lost.push("the plots' zoom and cursors");
    if (convert.clearTimes()) lost.push("Convert's time range");
    sel = -1; pos = -1; followEnd = true; fixedSelKey = -1;
    if (filter.from !== null || filter.to !== null) { lost.push("the trace's time filter"); setFilter({ ...filter, from: null, to: null }); }
    filesChanged(true);
    viewsChanged();
    if (lost.length) toast(`Cleared, because the times changed: ${lost.join(", ")}.`);
  },
});

function updateChannelFilter(): void {
  const box = $("fChannels");
  const ids = viewFileIds();
  const chans = new Set<number>();
  for (const id of ids) for (const c of fileUis.get(id)?.s?.channels ?? []) chans.add(c);
  const list = [...chans].sort((a, b) => a - b);
  const key = list.join(",");
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.innerHTML = list.length ? list.map((c) => `<label><input type="checkbox" data-ch="${c}" ${!filter.channels || filter.channels.includes(c) ? "checked" : ""} /> ${c}</label>`).join("") : `<span class="muted small">None found</span>`;
}

function refreshView(): void {
  lastRefresh = Date.now();
  const ids = viewFileIds();
  qid++;
  cache.clear();
  pending.clear();
  if (!keepExpanded) { expanded.clear(); expKeys = []; layoutOpen = false; layoutWant = -1; $("layoutBox").hidden = true; }
  // Row numbers change with the view: an earlier search or go-to answer no longer applies.
  noMore = null;
  if (searchJob) { send({ type: "searchCancel", job: searchJob }); searchJob = 0; searchBusy(false); }
  findStatus("");
  gotoMsg("");
  if (!ids.length) { viewN = 0; setCount(); return; }
  const offsets: Record<number, number> = {};
  for (const id of ids) offsets[id] = fileUis.get(id)?.offset ?? 0;
  const chans = jChans(ids);
  jCols = j1939All || chans.length > 0;
  send({ type: "view", qid, fileIds: ids, filter, offsets, j1939: { all: j1939All, chans }, hideTp: jCols && hideTp });
}

/** Channels of these files read as J1939: their matching mode is not the whole identifier. */
function jChans(ids: number[]): string[] {
  const out: string[] = [];
  for (const id of ids) for (const c of fileUis.get(id)?.s?.channels ?? []) {
    const k = `${id}:${c}`;
    const m = chanModes.get(k);
    if (m && m.mode !== "id") out.push(k);
  }
  return out;
}

/** Whether a row of the view (file slot, channel) is read as J1939. */
function isJRow(slot: number, ch: number | null): boolean {
  if (j1939All) return true;
  const f = slots[slot];
  if (!f || ch === null) return false;
  const m = chanModes.get(`${f.fileId}:${ch}`);
  return !!m && m.mode !== "id";
}

function updateJ1939Bar(): void {
  $("hideTpWrap").hidden = !jCols;
  $("jCaveat").hidden = !jCols;
}

function updateClaims(): void {
  const list = [...fileUis.values()].filter((u) => u.s).map((u) => ({ id: u.id, name: u.file.name, s: u.s! }));
  const isJ = (fileId: number, ch: number) => j1939All || (chanModes.get(`${fileId}:${ch}`)?.mode ?? "id") !== "id";
  const r = renderClaims(list, isJ);
  const box = $("claims") as HTMLDetailsElement;
  box.hidden = !r.any;
  $("claimsNote").textContent = r.note;
  if ($("claimsBody").dataset.key !== r.key) { $("claimsBody").dataset.key = r.key; $("claimsBody").innerHTML = r.html; }
}

/** One trace column: class, heading, tooltip, width on a wide screen and on a phone (null = not shown there). */
type Col = [cls: string, head: string, title: string | undefined, w: string, wPhone: string | null];
const phone = window.matchMedia("(max-width: 640px)");

let chPxCache = 0;
/** Width of one character of the trace rows' monospace font, in pixels. */
function monoCh(): number {
  if (chPxCache) return chPxCache;
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;width:100ch;height:1px";
  rowsEl.append(probe);
  const w = probe.getBoundingClientRect().width / 100;
  probe.remove();
  if (w > 0) chPxCache = w;
  return w > 0 ? w : 7.7;
}

/** Columns shown now; a row with fewer cells than this has one that spans the rest. */
let colCount = 1;
/** aria-colspan for a cell that runs from column `from` (counted from 0) to the last one. */
const spanFrom = (from: number) => ` aria-colspan="${Math.max(1, colCount - from)}"`;

function setGridClasses(): void {
  grid.className = `grid ${mode}${slots.length > 1 ? " merged" : ""}${timeMode === "abs" ? " abs" : ""}${jCols ? " j1939" : ""}`;
  const merged = slots.length > 1;
  const tHead = timeMode === "abs" ? "Date and time" : timeMode === "delta" ? "Δt (s)" : "Time (s)";
  const tTip = timeMode === "abs" ? "Date and time of the row, on the log's clock" : timeMode === "delta" ? "Since previous row: the time from the row before in this view" : "Time from the start of the recording";
  const abs = timeMode === "abs";
  const X: Col = ["c-x", `<span class="sr-only">Signals</span>`, undefined, "3ch", "3ch"];
  const F: Col[] = merged ? [["c-f", "File", "The file the row comes from; point at a name to read it in full", "12ch", "10ch"]] : [];
  const J: Col[] = jCols ? [
    ["c-pri num", "Pri", "J1939 priority (bits 28 to 26)", "3ch", null],
    ["c-pgn", "PGN", "J1939 parameter group number in hexadecimal; point at a value for its decimal form. * after it: the reserved bit (bit 25) is set, and how to read such a frame is not confirmed", "6ch", "6ch"],
    ["c-da", "DA", "J1939 destination address (PDU1) in hexadecimal; FF is the global address (all); – for PDU2, which has none", "3ch", "3ch"],
    ["c-sa", "SA", "J1939 source address", "3ch", "3ch"],
  ] : [];
  const M: Col = ["c-msg", "Message", "Message name from the databases; blank when no database defines it" + (jCols ? ". On J1939 channels, the J1939 meaning follows (DM1/DM2, requests, address claims, transport)" : ""), jCols ? "30ch" : "18ch", "14ch"];
  const cols: Col[] = mode === "chrono"
    ? [X, ["c-t", tHead, tTip, abs ? "30ch" : "13ch", abs ? "28ch" : "11ch"], ...F, ["c-ch", "Ch", "Channel", "4ch", "3ch"], ["c-id", "Identifier", "CAN identifier in hexadecimal: 3 digits for 11-bit, 8 for 29-bit", "9ch", "9ch"], ...J, M,
      ["c-dir", "Dir", "Rx or Tx; NA when the file does not say", "3ch", null], ["c-type", "Type", undefined, jCols ? "8ch" : "7ch", "6ch"],
      ["c-dlc", "DLC", "Length code as in the file", "3ch", null], ["c-len", "Len", "Number of data bytes", jCols ? "4ch" : "3ch", null], ["c-data", "Data (hex)", undefined, "minmax(24ch, 1fr)", "minmax(24ch, 1fr)"]]
    : [X, fixedTimeCol(), ...F, ["c-ch", "Ch", undefined, "4ch", "3ch"], ["c-id", "Identifier", undefined, "9ch", "9ch"], ...J, M, ["c-type", "Type", undefined, "7ch", "6ch"], ["c-dir", "Dir", undefined, "3ch", null],
      ["c-n num", "Count", undefined, "9ch", "7ch"],
      // With "Since previous row" chosen, the first column already is the time since the identifier's previous frame.
      ...(timeMode === "delta" ? [] : [["c-since num", "Δt (s)", "Since previous: the time from this identifier's previous frame to its latest", "11ch", "10ch"] as Col]),
      ["c-mean num", "Mean cycle (s)", "The mean time between this identifier's frames up to the position", "11ch", "10ch"], ["c-dlc", "DLC", undefined, "3ch", null], ["c-data", "Data (hex)", undefined, "minmax(24ch, 1fr)", "minmax(24ch, 1fr)"]];
  const small = phone.matches;
  const shown = cols.filter((c) => (small ? c[4] : c[3]) !== null);
  // Widths are written in characters of the rows' monospace font and set in pixels, so that the heading (in the
  // page's text font, where "ch" is narrower) lines up with the rows.
  const chPx = monoCh();
  const widths = shown.map((c) => (small ? c[4] : c[3])!.replace(/(\d+)ch/g, (_, n) => `${(Number(n) * chPx).toFixed(1)}px`));
  const chSum = shown.reduce((n, c) => n + Number(/^(?:minmax\()?(\d+)ch/.exec((small ? c[4] : c[3])!)?.[1] ?? 0), 0);
  grid.style.setProperty("--cols", widths.join(" "));
  grid.style.setProperty("--minw", `${Math.ceil((chSum + 4) * chPx + (shown.length - 1) * 10 + 16)}px`);
  $("ghead").innerHTML = cols.map(([c, t, title]) => `<span role="columnheader" class="${c}"${title ? ` data-tip="${esc(title)}"` : ""}>${t}</span>`).join("");
  $("legend").hidden = mode !== "fixed";
  $("posSlider").hidden = mode !== "fixed";
  $("posBar").hidden = mode !== "fixed";
  colCount = shown.length;
  grid.setAttribute("aria-colcount", String(colCount));
  updateJ1939Bar();
}

/**
 * The first column of "One row per identifier": the time of each identifier's last frame at or before the position,
 * in the chosen time format; with "Since previous row", the time from that identifier's previous frame to it.
 */
function fixedTimeCol(): Col {
  if (timeMode === "abs") return ["c-t", "Latest (date and time)", "Date and time of this identifier's last frame at or before the position", "30ch", "28ch"];
  if (timeMode === "delta") return ["c-t num", "Δt (s)", "Since previous: the time from this identifier's previous frame to its last frame at or before the position", "13ch", "11ch"];
  return ["c-t", "Latest (s)", "Time of this identifier's last frame at or before the position", "13ch", "11ch"];
}

/** Items in the list: frame rows plus the sub-rows of expanded ones. */
function listCount(): number {
  if (mode === "fixed") return fixedItems.length;
  let n = viewN;
  for (const r of expKeys) n += expanded.get(r)!.length;
  return n;
}

/** The frame row (view row, or index in fixedRows) and sub-row (-1 = the frame row itself) of list item li. */
function itemAt(li: number): { r: number; sub: number } {
  if (mode === "fixed") return fixedItems[li] ?? { r: -1, sub: -1 };
  let off = 0;
  for (const e of expKeys) {
    const c = expanded.get(e)!.length;
    if (li <= e + off) return { r: li - off, sub: -1 };
    if (li <= e + off + c) return { r: e, sub: li - (e + off) - 1 };
    off += c;
  }
  return { r: li - off, sub: -1 };
}

/** List item of frame row r. */
function itemOf(r: number): number {
  if (mode === "fixed") { const k = fixedItems.findIndex((x) => x.r === r && x.sub < 0); return k < 0 ? r : k; }
  let off = 0;
  for (const e of expKeys) { if (e >= r) break; off += expanded.get(e)!.length; }
  return r + off;
}

function buildFixedItems(): void {
  fixedItems = [];
  fixedLines = new Map();
  fixedRows.forEach((x, i) => {
    fixedItems.push({ r: i, sub: -1 });
    if (!fixedExp.has(x.key)) return;
    const lines = x.sigs ? subLines(x.sigs) : [subAll(`<span class="muted">Decoding…</span>`)];
    fixedLines.set(i, lines);
    for (let k = 0; k < lines.length; k++) fixedItems.push({ r: i, sub: k });
  });
}

/** Plain notice above the trace when files with a stated UTC start and files with a local clock start are merged. */
function updateTzNote(): void {
  const known = slots.filter((s) => s.startMs !== null);
  const mixed = slots.length > 1 && known.some((s) => s.utc) && known.some((s) => !s.utc);
  $("tzNote").hidden = !mixed || !byStart;
}

function setCount(): void {
  updateTzNote();
  grid.setAttribute("aria-rowcount", String(listCount() + 1));
  const merged = slots.length > 1;
  const mergeNote = merged ? (byStart ? " Files are lined up by the start time each file states." : align.ownZero() && slots.every((s) => s.startMs !== null) ? " Every file starts at zero, as you chose." : " Not every file states a start time, so each file's own time zero is used; times between files may not line up.") + (slots.some((s) => s.offsetNs !== 0) ? " The time offsets you set are added." : "") : "";
  const filtered = filterActive() ? " after filters" : "";
  $("countLine").textContent = mode === "chrono"
    ? `${nf(viewN)} rows${filtered}.${mergeNote}`
    : `${nf(fixedRows.length)} identifiers, as of row ${nf(pos + 1)} of ${nf(viewN)}${filtered}.${mergeNote}`;
  layout();
}

// ---------------------------------------------------------------- virtual list

// Rows are taller on touch screens, so that the show-signals button in each is an easy target; "Compact" (large
// screens with a mouse only) makes them 20 px.
const coarse = window.matchMedia("(pointer: coarse)").matches;
const compactRoom = window.matchMedia("(min-width: 761px)");
let compact = false;
let ROWH = coarse ? 28 : 24;
grid.style.setProperty("--rowh", `${ROWH}px`);

/** Turns "Compact" on or off (smaller rows, fonts and toolbars), keeping the trace's top row in view. */
function setCompact(on: boolean): void {
  compact = on;
  const active = on && compactRoom.matches && !coarse;
  document.body.classList.toggle("can-compact", active);
  const b = $("compactBtn");
  b.setAttribute("aria-pressed", String(on));
  const h = coarse ? 28 : active ? 20 : 24;
  if (h === ROWH) return;
  const top = topExact();
  ROWH = h;
  grid.style.setProperty("--rowh", `${ROWH}px`);
  chPxCache = 0;
  setGridClasses();
  layout();
  const g = geom();
  if (g.maxTop > 0) gbody.scrollTop = (Math.min(top, g.maxTop) / g.maxTop) * g.range;
}
const MAXH = 8_000_000; // keep the scroll height well under browsers' element-size limits; scrolling is scaled above it

function geom() {
  const vpH = gbody.clientHeight || 400;
  const n = listCount();
  const visN = vpH / ROWH;
  const spacerH = Math.min(n * ROWH, MAXH);
  const range = Math.max(0, spacerH - vpH);
  const maxTop = Math.max(0, n - visN);
  return { vpH, n, visN, spacerH, range, maxTop };
}

function layout(): void {
  // The list is as tall as its rows, up to about two thirds of the window.
  // taller where the page heading is folded and the details stand beside the rows (style.css, same widths).
  const tall = anyReady && window.innerWidth > 1000 && !document.body.classList.contains("can-split") && !document.body.classList.contains("can-head");
  const maxH = tall ? Math.max(300, window.innerHeight - 365) : Math.min(640, Math.round(window.innerHeight * 0.62));
  gbody.style.height = `${Math.max(120, Math.min(maxH, listCount() * ROWH + 2))}px`;
  spacer.style.height = `${geom().spacerH}px`;
  draw();
}

function topExact(): number {
  const g = geom();
  return g.range > 0 ? (gbody.scrollTop / g.range) * g.maxTop : 0;
}

function scrollToRow(row: number): void {
  const r = itemOf(row);
  const g = geom();
  const top = topExact();
  let want = top;
  // A jump puts the row in the middle, with its neighbours; a step only brings it into view.
  if (r < top - 1.5 || r > top + g.visN + 0.5) want = Math.max(0, Math.min(g.maxTop, r - Math.floor(g.visN / 2)));
  else if (r < top) want = r;
  else if (r + 1 > top + g.visN) want = r + 1 - g.visN;
  if (want !== top && g.maxTop > 0) gbody.scrollTop = (want / g.maxTop) * g.range;
}

let drawQueued = false;
function queueDraw(): void {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => { drawQueued = false; draw(); });
}

function timeText(t: number, ft: number, dt: number | null, slot: number, delta: boolean): string {
  if (timeMode === "abs") {
    const s = slots[slot];
    return s && s.startMs !== null ? fmtDateTime(s.startMs, ft + s.offsetNs, s.utc) : "NA";
  }
  if (timeMode === "delta" && delta) return dt === null ? "first row" : fmtSeconds(dt);
  return fmtSeconds(t);
}
const fileName = (slot: number) => esc(fileUis.get(slots[slot]?.fileId)?.file.name ?? "");
/** The File column's cell: the name, cut to fit, with the full name on pointing. */
const fileCell = (slot: number) => cell("c-f", fileName(slot), fileName(slot));
const dirWord = (d: Dir | null) => (d === "rx" ? "Rx" : d === "tx" ? "Tx" : "NA");
const typeWord = (t: FrameType | null) => (t ? TYPE_WORD[t] : "");
const cell = (c: string, html: string, title?: string, more = "") => `<span role="gridcell" class="${c}"${more}${title ? ` title="${title}"` : ""}>${html}</span>`;

function discHtml(r: number, open: boolean, what: string): string {
  return cell("c-x", `<button type="button" class="disc" data-disc="${r}" aria-expanded="${open}" aria-label="${open ? "Hide" : "Show"} the signals of ${what}">${open ? "▾" : "▸"}</button>`);
}

function msgHtml(msg: string | null, clash: boolean, jn: string | null = null): string {
  const jt = jn ? `<span class="jn">${msg || clash ? " · " : ""}${esc(jn)}</span>` : "";
  if (clash) return cell("c-msg", `<button type="button" class="clashbtn" data-clash="1" title="Databases define this identifier differently: choose which to use">clash: choose</button>${jt}`);
  const all = [msg, jn].filter(Boolean).join(" · ");
  return cell("c-msg", (msg ? esc(msg) : "") + jt, all ? esc(all) : undefined);
}

function chronoRowHtml(r: number, row: RowOut | undefined): string {
  if (!row) return cell("c-x", "") + cell("c-t", "…", undefined, spanFrom(1));
  const merged = slots.length > 1;
  const x = row.ev ? cell("c-x", "") : discHtml(r, expanded.has(r), `row ${nf(r + 1)}`);
  const t = cell("c-t", timeText(row.t, row.ft, row.dt, row.slot, true));
  const f = merged ? fileCell(row.slot) : "";
  const ch = cell("c-ch num", row.ch === null ? "NA" : String(row.ch));
  if (row.ev) return x + t + f + ch + cell("c-ev", `<span class="kw">Event: ${esc(EVENT_WORD[row.kind] ?? row.kind)}</span>${esc(row.text)}`, esc(row.text), spanFrom(merged ? 4 : 3));
  if (row.ss && row.sess) {
    const sum = sessSummary(row.sess);
    return x + t + f + ch + cell("c-id", `<span class="muted">none</span>`, "A transport session has no identifier of its own; its frames are listed when the row is expanded") + (jCols ? jCellsSession(row.sess) : "") +
      msgHtml(row.msg, row.clash, row.jn) + cell("c-dir", dirWord(row.dir)) + cell("c-type", `<strong>${SESSION_TYPE}</strong>`) + cell("c-dlc num", "–") + cell("c-len num", String(row.len)) +
      cell("c-data", `<span class="sstat">${esc(sum)}</span>${row.data ? ` ${row.data}` : ""}`, esc(sum));
  }
  const j = jCols ? jCellsFrame(row.id, row.ext && row.type !== "error", isJRow(row.slot, row.ch)) : "";
  return x + t + f + ch + cell("c-id", row.type === "error" ? "<span class=\"muted\">none</span>" : fmtId(row.id, row.ext)) + j + msgHtml(row.msg, row.clash, row.jn) + cell("c-dir", dirWord(row.dir)) + cell("c-type", typeWord(row.type)) +
    cell("c-dlc num", row.dlc < 0 ? "NA" : String(row.dlc)) + cell("c-len num", String(row.len)) + cell("c-data", row.type === "remote" ? "<span class=\"muted\">no data (remote)</span>" : row.type === "error" && row.text ? esc(row.text) : row.data);
}

function dataHtml(data: number[], changed: boolean[] | null): string {
  return data.map((b, k) => {
    const h = (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
    return changed?.[k] ? `<span class="chg">${h}<span class="sr-only"> (changed)</span></span>` : h;
  }).join(" ");
}

function fixedRowHtml(x: FixedRow, i: number): string {
  const merged = slots.length > 1;
  const now = x.row === pos;
  const t = timeMode === "delta" ? cell("c-t num", x.since === null ? "first frame" : fmtSeconds(x.since)) : cell("c-t", timeText(x.t, x.ft, null, x.slot, false));
  return (x.err ? cell("c-x", "") : discHtml(i, fixedExp.has(x.key), `identifier ${fmtId(x.id, x.ext)}`)) + t + (merged ? fileCell(x.slot) : "") + cell("c-ch num", String(x.ch)) +
    cell("c-id", (now ? "• " : "") + (x.err ? "error" : fmtId(x.id, x.ext)), now ? "The frame at the current position" : undefined) + (jCols ? jCellsFrame(x.id, x.ext && !x.err, isJRow(x.slot, x.ch)) : "") + msgHtml(x.msg, x.clash) +
    cell("c-type", TYPE_WORD[x.type]) + cell("c-dir", dirWord(x.dir)) + cell("c-n num", nf(x.count)) +
    (timeMode === "delta" ? "" : cell("c-since num", fmtSeconds(x.since))) + cell("c-mean num", fmtSeconds(x.mean)) +
    cell("c-dlc num", x.dlc < 0 ? "NA" : String(x.dlc)) + cell("c-data", x.type === "remote" ? `<span class="muted">no data (remote)</span>` : dataHtml(x.data, x.changed));
}

/**
 * Part of a sub-row that fills it. A sub-row is one cell over all the trace's columns (draw), because its parts
 * (signal, raw value, unit) are not values of those columns; so none of its parts has a cell role of its own.
 */
function subAll(html: string): string { return `<span class="s-all">${html}</span>`; }

/** A physical value cell: 15 significant digits; the full value in the tooltip when it has more. */
function physCell(v: number | null): string {
  const shown = fmtPhys(v);
  const full = fmtPhysFull(v);
  return `<span class="num"${full !== shown ? ` title="Full value: ${esc(full)}"` : ""}>${esc(shown)}</span>`;
}

/** Sub-rows of an expanded frame or transport session: J1939 meaning, then one line per decoded signal. */
function subLines(d: DecodeOut): string[] {
  const head = [...(d.sess ? sessLines(d.sess, subAll) : []), ...(d.j ? jLines(d.j, subAll) : [])];
  const tail = d.sess ? sessMembers(d) : [];
  return [...head, ...signalLines(d), ...tail];
}

function sessMembers(d: DecodeOut): string[] {
  const s = d.sess!;
  return [subAll(`<span class="s-part">Frames of this session (${nf(s.members.length)}), in file order:</span>`),
    ...s.members.map((m) => subAll(`<span class="mono">${fmtSeconds(m.t)} s · ${fmtId(m.id, true)} · ${esc(m.what)} · ${m.data}</span>`))];
}

function signalLines(d: DecodeOut): string[] {
  const what = d.sess ? "the PGN this session carries" : "this identifier";
  switch (d.state) {
    case "none": return [subAll(dbOpen ? `<span class="muted">No open database defines ${what} on this channel.</span>` : `<span class="muted">No database is open. Add a DBC file or a J1939 Digital Annex under Databases to see signals.</span>`)];
    case "clash": return [subAll(`Databases define ${what} differently (${esc(d.label ?? "")}): nothing is decoded until you choose. <button type="button" class="clashbtn" data-clash="1">Choose</button>`)];
    case "remote": return [subAll(`${esc(d.label ?? "")}: a remote frame carries no data, so there is nothing to decode.`)];
    case "error": return [subAll(`<span class="muted">Error frame: nothing to decode.</span>`)];
    case "failed": return [subAll(`<span class="bad">The decoder stopped: ${esc(d.text ?? "no details")}</span>`)];
    case "incomplete": return [subAll(`<strong>Not decoded:</strong> the session did not complete, so its bytes are not a whole message.`)];
  }
  const out: string[] = [];
  const total = d.parts.reduce((n, p) => n + p.signals.length, 0);
  if (!total) return [subAll(`${esc(d.label ?? "")}: no signal of this message is present in this frame.`)];
  const header = `<span class="s-h">Signal</span><span class="s-h num">Raw</span><span class="s-h num">Physical</span><span class="s-h">Unit</span><span class="s-h">Value text</span><span class="s-h">Note</span>`;
  for (const p of d.parts) {
    if (d.parts.length > 1) out.push(subAll(`<span class="s-part">${esc(p.msgLongName ?? p.msgName)} from ${esc(p.dbName)}, line ${nf(p.line)}</span>`));
    if (d.parts.length > 1 || p === d.parts[0]) out.push(header);
    for (const v of p.signals) {
      const shown = v.longName ?? v.name;
      const title = `${v.longName ? `Name in the file: ${v.name}. ` : ""}Defined on line ${v.line}.`;
      out.push(`<span class="s-name" title="${esc(title)}">${esc(shown)}</span><span class="num">${v.raw === "" ? "NA" : esc(v.raw)}</span>` +
        `${physCell(v.phys)}<span>${esc(v.unit)}</span><span>${esc(v.text ?? "")}</span>` +
        `<span class="s-note" title="${esc(v.note ?? "")}">${esc(v.note ?? "")}</span>`);
    }
  }
  return out;
}

function draw(): void {
  const focusDisc = (document.activeElement as HTMLElement | null)?.dataset?.disc;
  const g = geom();
  const top = topExact();
  const first = Math.max(0, Math.floor(top));
  const frac = top - first;
  const count = Math.min(g.n - first, Math.ceil(g.visN) + 2);
  rowsEl.style.transform = `translateY(${gbody.scrollTop - frac * ROWH}px)`;
  while (rowsEl.children.length < Math.max(0, count)) {
    const d = document.createElement("div");
    d.setAttribute("role", "row");
    rowsEl.append(d);
  }
  while (rowsEl.children.length > Math.max(0, count)) rowsEl.lastElementChild!.remove();
  const missing: number[] = [];
  const selected = mode === "chrono" ? sel : fixedSel;
  for (let k = 0; k < count; k++) {
    const li = first + k;
    const { r, sub } = itemAt(li);
    const el = rowsEl.children[k] as HTMLElement;
    el.dataset.r = String(r);
    el.setAttribute("aria-rowindex", String(li + 2));
    if (sub >= 0) {
      el.id = `row-${r}-s${sub}`;
      el.removeAttribute("aria-selected");
      el.className = "grow sub";
      el.innerHTML = `<div role="gridcell" class="subcell"${spanFrom(0)}>${(mode === "chrono" ? expanded.get(r) : fixedLines.get(r))?.[sub] ?? ""}</div>`;
      continue;
    }
    el.id = `row-${r}`;
    el.setAttribute("aria-selected", r === selected ? "true" : "false");
    if (mode === "chrono") {
      const row = cache.get(r);
      if (!row) missing.push(r);
      el.className = `grow${r === selected ? " sel" : ""}${row?.ev ? " ev" : ""}${row?.ss ? " ss" : ""}${row?.type === "error" ? " err" : ""}`;
      el.innerHTML = chronoRowHtml(r, row);
    } else {
      const x = fixedRows[r];
      el.className = `grow${r === selected ? " sel" : ""}${x.err ? " err" : ""}`;
      el.innerHTML = fixedRowHtml(x, r);
    }
  }
  if (focusDisc !== undefined) (rowsEl.querySelector(`button[data-disc="${focusDisc}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
  if (selected >= 0 && rowsEl.querySelector(`#row-${selected}`)) grid.setAttribute("aria-activedescendant", `row-${selected}`);
  else grid.removeAttribute("aria-activedescendant");
  if (!g.n) rowsEl.innerHTML = `<div role="row" class="empty"><span role="gridcell"${spanFrom(0)}>${mode === "fixed" && viewN ? "No frames up to this position." : "No rows match the filters."}</span></div>`;
  for (const r of missing) {
    const b = Math.floor(r / BLOCK);
    if (pending.has(b)) continue;
    pending.add(b);
    send({ type: "rows", qid, from: b * BLOCK, to: (b + 1) * BLOCK });
  }
  if (cache.size > 6000) for (const r of cache.keys()) if (Math.abs(r - first) > 3000) cache.delete(r);
  showDetail();
}

// ---------------------------------------------------------------- selection, detail, stepping

let inspect: InspectUi | null = null;
function showDetail(): void {
  const d = $("detail");
  if (mode === "chrono") {
    const row = sel >= 0 ? cache.get(sel) : undefined;
    const isFrame = row && !row.ev && !row.ss && row.type !== "error" && row.ch !== null && slots[row.slot];
    if (row || sel < 0) inspect?.select(isFrame ? { row: sel, fileId: slots[row.slot].fileId, ch: row.ch!, id: row.id, ext: row.ext } : null, qid);
    if (!row) { if (sel < 0) { d.innerHTML = `<p class="muted">Select a row to see all of it here. Keys are listed under the help button (?).</p>`; traceMark(null); } return; }
    traceMark(slots[row.slot] ? { fileId: slots[row.slot].fileId, ft: row.ft } : null);
    const s = slots[row.slot];
    const abs = s && s.startMs !== null ? fmtDateTime(s.startMs, row.ft + s.offsetNs, s.utc) : "NA (the file gives no start time)";
    const buttons = s ? align.buttons(s.fileId) : "";
    const lineUp = buttons ? `<p>${buttons}</p>` : "";
    const head = `<p><strong>Row ${nf(sel + 1)} of ${nf(viewN)}</strong>${slots.length > 1 ? `, ${fileName(row.slot)}` : ""}: ${fmtSeconds(row.t)} s from start; ${esc(abs)}; ${row.dt === null ? "first row" : `${fmtSeconds(row.dt)} s after the row before`}.</p>`;
    if (row.ss && row.sess) { d.innerHTML = head + sessDetail(row.sess, row.msg, row.clash) + `<p class="small muted">Expand the row (Enter) to see its frames${row.sess.status === "complete" ? ", its signals and its full bytes" : ""}.</p>` + lineUp; followLayout(-1); return; }
    d.innerHTML = row.ev
      ? `${head}<p>Event (${esc(EVENT_WORD[row.kind] ?? row.kind)}), channel ${row.ch ?? "NA"}: <code>${esc(row.text)}</code></p>`
      : row.type === "error"
        ? `${head}<p>Channel ${row.ch}, ${typeWord(row.type)}, direction ${dirWord(row.dir)}.</p>${row.text ? `<p><code>${esc(row.text)}</code></p>` : `<p class="muted">The file gives no details for this error frame.</p>`}${row.fields ? `<dl class="facts">${Object.entries(row.fields).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(String(v))}</dd>`).join("")}</dl>` : ""}`
        : `${head}<p>Channel ${row.ch}, ${row.type === "error" ? "no identifier (error frame)" : `identifier ${fmtId(row.id, row.ext)} (${row.ext ? "29" : "11"}-bit)`}${row.clash ? `, databases define it differently (${esc(row.msg ?? "")}): nothing decoded until you choose` : row.msg ? `, message ${esc(row.msg)}` : ""}${jDetail(row)}, ${typeWord(row.type)}, direction ${dirWord(row.dir)}, length code ${row.dlc < 0 ? "NA (not in the file)" : row.dlc}, ${row.len} data bytes${row.len ? `: <code>${row.data}</code>` : ""}.</p>${detailButtons(sel)}`;
    if (lineUp) d.insertAdjacentHTML("beforeend", lineUp);
    followLayout(row.ev || row.type === "error" ? -1 : sel);
  } else {
    const x = fixedRows[fixedSel];
    inspect?.select(x && !x.err && slots[x.slot] ? { row: x.row, fileId: slots[x.slot].fileId, ch: x.ch, id: x.id, ext: x.ext } : null, qid);
    const at = fixedAt ? `Position: row ${nf(pos + 1)} of ${nf(viewN)}, ${fmtSeconds(fixedAt.t)} s from start.` : "";
    traceMark(fixedAt && slots[fixedAt.slot] ? { fileId: slots[fixedAt.slot].fileId, ft: fixedAt.ft } : null);
    if (!x) { d.innerHTML = `<p>${at}</p><p class="muted">Select an identifier; the Same ID buttons then jump between its frames. Keys are listed under the help button (?).</p>`; return; }
    d.innerHTML = `<p>${at}</p><p><strong>${x.err ? "Error frames" : `Identifier ${fmtId(x.id, x.ext)}`}</strong>${x.clash ? " (databases define it differently: nothing decoded until you choose)" : x.msg ? ` (${esc(x.msg)})` : ""}, channel ${x.ch}${slots.length > 1 ? `, ${fileName(x.slot)}` : ""}: ${nf(x.count)} frames so far; latest ${fmtSeconds(x.t)} s, ${x.data.length} data bytes${x.data.length ? `: <code>${dataHtml(x.data, x.changed)}</code>` : ""}${x.changed === null ? " (first frame, nothing to compare)" : ""}.</p>${x.err ? "" : detailButtons(x.row)}`;
    followLayout(x.err ? -1 : x.row);
  }
}

/** J1939 fields of a frame row on a J1939 channel, for the detail box. */
function jDetail(row: RowOut): string {
  if (!row.ext || row.type === "error" || !isJRow(row.slot, row.ch)) return "";
  const id = row.id, pf = (id >>> 16) & 0xff;
  const pgn = pf < 240 ? (id >>> 8) & 0x3ff00 : (id >>> 8) & 0x3ffff;
  const h = (b: number) => "0x" + b.toString(16).toUpperCase().padStart(2, "0");
  return ` (J1939: priority ${(id >>> 26) & 7}, PGN ${pgn} = 0x${pgn.toString(16).toUpperCase().padStart(4, "0")}, source ${h(id & 0xff)}, ${pf < 240 ? `destination ${h((id >>> 8) & 0xff)}${((id >>> 8) & 0xff) === 0xff ? " (global)" : ""}` : "no destination (PDU2)"}${row.jn ? `; ${esc(row.jn)}` : ""})`;
}

function frameCount(): number { return mode === "chrono" ? viewN : fixedRows.length; }

function detailButtons(r: number): string {
  return `<p><button type="button" class="small" data-details="${r}" aria-controls="layoutBox">Details: bit layout and where it is defined</button></p>`;
}

/** While the Details panel is open, it follows the selected frame. */
function followLayout(r: number): void {
  if (!layoutOpen || r === layoutWant) return;
  layoutWant = r;
  if (r < 0) { $("layoutBox").hidden = true; return; }
  send({ type: "layout", qid, r });
}

function openLayout(r: number): void {
  layoutOpen = true;
  layoutWant = -1;
  followLayout(r);
}

const SIG_TINTS = ["#dbe4ff", "#ffe3c4", "#d3f0d8", "#f6d5e6", "#fff1a8", "#d5eef2", "#e8dcf5", "#f2e0cf"];

/** The Details panel: the frame's bytes, which signal owns each bit, and the file and line of every definition. */
function renderLayout(r: number, o: LayoutOut): void {
  const box = $("layoutBox");
  box.hidden = false;
  const head = `<div class="lhead"><h3 id="layoutH">Details of row ${nf(r + 1)}: identifier ${fmtId(o.id, o.ext)} (${o.ext ? "29" : "11"}-bit), channel ${o.ch ?? "NA"}, ${o.len} data bytes</h3><button type="button" class="small" id="layoutClose">Close details</button></div>`;
  if (!o.defs.length) {
    box.innerHTML = head + `<p>${dbOpen ? "No open database defines this identifier on this channel." : "No database is open."} Bytes: <code>${fmtBytes(o.data) || "none"}</code></p>`;
    return;
  }
  const intro = o.state === "clash" ? `<p class="notice bad">The databases define this identifier differently, and no choice has been made: nothing is decoded. Every definition is shown. <button type="button" class="clashbtn" data-clash="1">Choose</button></p>`
    : o.defs.length > 1 ? `<p>Decoded with every definition, as chosen; signal names in the trace have the database name in front.</p>` : "";
  box.innerHTML = head + intro + o.defs.map((d) => {
    const present = d.signals.filter((s) => s.present);
    const owners = new Map<number, { n: number; pos: number; of: number }[]>();
    present.forEach((s, k) => s.bits.forEach((b, j) => { if (!owners.has(b)) owners.set(b, []); owners.get(b)!.push({ n: k, pos: s.length - 1 - j, of: s.length }); }));
    const bytes = Math.min(64, Math.max(o.len, d.length, ...present.flatMap((s) => s.bits).map((b) => (b >> 3) + 1)));
    let rows = "";
    for (let B = 0; B < bytes; B++) {
      const have = B < o.len;
      let cells = "";
      for (let bit = 7; bit >= 0; bit--) {
        const b = B * 8 + bit;
        const own = owners.get(b) ?? [];
        const v = have ? (o.data[B] >> bit) & 1 : null;
        const who = own.map((w) => `${present[w.n].name} bit ${w.pos} of ${w.of}${w.pos === w.of - 1 ? " (most significant)" : w.pos === 0 ? " (least significant)" : ""}`).join("; ");
        const title = `Byte ${B} bit ${bit} (bit ${b}): ${v === null ? "not in this frame" : `value ${v}`}${who ? `; ${who}` : "; no signal"}`;
        const tint = own.length === 1 ? ` style="background:${SIG_TINTS[own[0].n % SIG_TINTS.length]}"` : own.length > 1 ? ` class="overlap"` : "";
        cells += `<td${tint} title="${esc(title)}"><span class="bv">${v === null ? "–" : v}</span><span class="bo">${own.map((w) => w.n + 1).join("/") || ""}${own.some((w) => w.pos === w.of - 1) ? "M" : own.some((w) => w.pos === 0) ? "L" : ""}</span></td>`;
      }
      rows += `<tr${have ? "" : ' class="missing"'}><th scope="row">${B}</th><td class="hexv">${have ? fmtBytes([o.data[B]]) : "NA"}</td>${cells}</tr>`;
    }
    const legend = d.signals.map((s) => {
      const k = present.indexOf(s);
      return `<tr${k < 0 ? ' class="muted"' : ""}><td>${k < 0 ? "–" : `<span class="swatch" style="background:${SIG_TINTS[k % SIG_TINTS.length]}"></span>${k + 1}`}</td><td>${esc(s.name)}${s.longName ? `<br><span class="small">${esc(s.longName)}</span>` : ""}</td><td class="num">${s.startBit}</td><td class="num">${s.length}</td><td>${s.byteOrder === "intel" ? "Intel (little-endian, @1)" : "Motorola (big-endian, @0)"}</td><td>${s.valueType === "int" ? (s.signed ? "signed" : "unsigned") : s.valueType === "float32" ? "IEEE float (32 bits)" : "IEEE double (64 bits)"}</td><td class="mono">${esc(s.factorText)}</td><td class="mono">${esc(s.offsetText)}</td><td>${esc(s.unit)}</td><td>${esc(s.mux)}${k < 0 ? `${s.mux ? "; " : ""}not in this frame` : ""}</td><td class="num">${s.value ? (s.value.raw === "" ? "NA" : esc(s.value.raw)) : ""}</td><td class="num">${s.value ? esc(fmtPhysFull(s.value.phys)) : ""}</td><td class="num">${nf(s.line)}</td></tr>`;
    }).join("");
    const facts = [`defined in ${esc(d.dbName)}, line ${nf(d.line)}`, `${nf(d.length)} bytes in the database`, d.sender ? `sender ${esc(d.sender)}` : "", d.frameFormat ? `frame format ${esc(d.frameFormat)}` : "", d.cycleTimeMs !== undefined ? `cycle time ${d.cycleTimeMs} ms` : ""].filter(Boolean).join("; ");
    return `<section class="ldef"><h4>${esc(d.longName ?? d.name)}${d.longName ? ` <span class="small">(name in the file: ${esc(d.name)})</span>` : ""}</h4><p class="small">${facts}.${d.length !== o.len ? ` <strong>This frame has ${o.len} bytes, the database says ${d.length}.</strong>` : ""}</p>${d.comment ? `<p class="small">Comment in the file: ${esc(d.comment)}</p>` : ""}
      <div class="twrap"><table class="bits"><caption class="sr-only">Bits of each byte, 7 (most significant) to 0; the number under each bit names the signal that owns it (M = its most significant bit, L = its least significant bit)</caption><thead><tr><th scope="col">Byte</th><th scope="col">Hex</th>${[7, 6, 5, 4, 3, 2, 1, 0].map((b) => `<th scope="col">bit ${b}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small muted">Each cell shows the bit's value and the number of the signal that owns it; M marks a signal's most significant bit and L its least significant bit. A dash means the frame has no such byte.</p>
      <div class="twrap"><table class="ctable legend"><thead><tr><th scope="col">#</th><th scope="col">Signal</th><th scope="col">Start bit</th><th scope="col">Bits</th><th scope="col">Byte order</th><th scope="col">Type</th><th scope="col">Factor</th><th scope="col">Offset</th><th scope="col">Unit</th><th scope="col">Multiplexing</th><th scope="col">Raw</th><th scope="col">Physical (full value)</th><th scope="col">Line</th></tr></thead><tbody>${legend}</tbody></table></div>
      <p class="small muted">Physical values are 64-bit floats, as cantools gives them. The trace rounds them to 15 significant digits for reading (238.99999999999997 is shown as 239); this table shows each one in full.</p></section>`;
  }).join("");
}

/** Shows or hides the signals of a frame row (chrono: view row; fixed: index in fixedRows). */
function toggleExpand(r: number): void {
  if (mode === "chrono") {
    const row = cache.get(r);
    if (!row || row.ev) return;
    if (expanded.has(r)) expanded.delete(r);
    else { expanded.set(r, [subAll(`<span class="muted">Decoding…</span>`)]); send({ type: "decode", qid, r }); }
    expKeys = [...expanded.keys()].sort((a, b) => a - b);
    layout();
  } else {
    const x = fixedRows[r];
    if (!x || x.err) return;
    if (fixedExp.has(x.key)) fixedExp.delete(x.key); else fixedExp.add(x.key);
    buildFixedItems();
    layout();
    requestFixed();
  }
}

function toggleSelected(): void {
  const r = mode === "chrono" ? sel : fixedSel;
  if (r >= 0) toggleExpand(r);
}

function select(r: number): void {
  const n = frameCount();
  if (!n) return;
  r = Math.max(0, Math.min(n - 1, r));
  if (mode === "chrono") sel = r;
  else { fixedSel = r; fixedSelKey = fixedRows[r].key; }
  scrollToRow(r);
  draw();
}

function setPos(p: number): void {
  if (!viewN) return;
  pos = Math.max(0, Math.min(viewN - 1, p));
  followEnd = pos === viewN - 1;
  ($("pos") as HTMLInputElement).value = String(pos);
  requestFixed();
}

function requestFixed(): void {
  if (fixedBusy) { fixedWant = pos; return; }
  fixedBusy = true;
  fixedWant = -1;
  send({ type: "fixed", qid, pos, expanded: [...fixedExp] });
}

function stepFrame(d: 1 | -1): void {
  if (mode === "chrono") select(sel < 0 ? 0 : sel + d);
  else setPos(pos + d);
}

function stepSame(d: 1 | -1): void {
  const key = mode === "chrono" ? cache.get(sel)?.key : fixedRows[fixedSel]?.key;
  if (key === undefined || key < 0) { $("countLine").textContent = "Select a frame first (an event row has no identifier)."; return; }
  findCtx = mode;
  send({ type: "find", qid, from: mode === "chrono" ? sel : pos, dir: d, key });
}

function found(row: number): void {
  if (row < 0) { $("countLine").textContent = "No further frame with that identifier in this view."; return; }
  if (findCtx === "chrono" && mode === "chrono") select(row);
  else if (mode === "fixed") setPos(row);
}

// ---------------------------------------------------------------- filters

function filterActive(): boolean {
  const f = filter;
  return !!f.ids.trim() || !!f.name.trim() || !!f.pgns.trim() || !!f.sas.trim() || !!f.das.trim() || !!f.channels || f.from !== null || f.to !== null || !Object.values(f.types).every(Boolean) || !Object.values(f.dirs).every(Boolean);
}

const J_LISTS = [["pgns", "pgnMode", "fPgn", 0x3ffff], ["sas", "saMode", "fSa", 255], ["das", "daMode", "fDa", 255]] as const;

function readFilter(): FilterSpec | string {
  const f = defaultFilter();
  f.ids = ($("fIds") as HTMLInputElement).value.trim();
  f.name = ($("fName") as HTMLInputElement).value.trim();
  const errs = parseIdRules(f.ids).errors;
  for (const [k, m, id, max] of J_LISTS) {
    f[k] = ($(id) as HTMLInputElement).value.trim();
    f[m] = ($(`${id}Mode`) as HTMLSelectElement).value === "exclude" ? "exclude" : "include";
    errs.push(...parseNumRules(f[k], max).errors);
  }
  if (errs.length) return `Not understood: ${errs.join(", ")}`;
  f.idMode = (document.querySelector('input[name="fIdMode"]:checked') as HTMLInputElement).value as "include" | "exclude";
  const boxes = [...document.querySelectorAll<HTMLInputElement>("#fChannels input[data-ch]")];
  if (boxes.length && !boxes.every((b) => b.checked)) f.channels = boxes.filter((b) => b.checked).map((b) => Number(b.dataset.ch));
  for (const b of document.querySelectorAll<HTMLInputElement>("input[data-type]")) f.types[b.dataset.type as FrameType | "event" | "session"] = b.checked;
  for (const b of document.querySelectorAll<HTMLInputElement>("input[data-dir]")) f.dirs[b.dataset.dir as Dir] = b.checked;
  const num = (id: string) => { const v = ($(id) as HTMLInputElement).value.trim(); return v === "" ? null : Number(v); };
  f.from = num("fFrom");
  f.to = num("fTo");
  if ((f.from !== null && !Number.isFinite(f.from)) || (f.to !== null && !Number.isFinite(f.to))) return "Times must be numbers of seconds.";
  if (f.from !== null && f.to !== null && f.from > f.to) return "The time range ends before it starts.";
  return f;
}

function applyFilter(): void {
  const f = readFilter();
  if (typeof f === "string") { $("fErr").textContent = f; return; }
  $("fErr").textContent = "";
  filter = f;
  filterNote();
  sel = -1;
  pos = -1;
  followEnd = true;
  refreshView();
}

/** The Filters heading's note and the chips beside it: one per active part of the filter, each with a remove button. */
function filterNote(): void {
  const chips = filterChips(filter);
  $("filterNote").textContent = chips.length ? `${nf(chips.length)} active` : "none";
  const box = $("filterChips");
  box.hidden = !chips.length;
  box.innerHTML = chips.map((c) => `<li class="chip"><span class="clab">${esc(c.label)}</span><button type="button" class="chipx" data-chip="${c.key}" aria-label="Remove filter: ${esc(c.full)}" data-tip="Remove: ${esc(c.full)}">${icon("close")}</button></li>`).join("")
    + (chips.length > 1 ? `<li><button type="button" class="tb chipclear" data-chip="all">Clear all</button></li>` : "");
}
$("filterChips").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button[data-chip]") as HTMLElement | null;
  if (!b) return;
  const key = b.dataset.chip as ChipKey | "all";
  if (key === "all") { clearFilter(); $("filters").querySelector("summary")?.focus(); return; }
  // Focus goes to the next chip (or the Filters heading when none is left), so a keyboard user is not dropped.
  const idx = [...$("filterChips").querySelectorAll("button.chipx")].indexOf(b);
  setFilter(withoutChip(filter, key));
  const rest = $("filterChips").querySelectorAll<HTMLElement>("button.chipx");
  (rest[Math.min(idx, rest.length - 1)] ?? $("filters").querySelector("summary"))?.focus();
});

/** Puts a saved filter (from a project file) into the form and applies it. */
function setFilter(f: FilterSpec): void {
  filter = JSON.parse(JSON.stringify(f));
  ($("fIds") as HTMLInputElement).value = f.ids;
  ($("fName") as HTMLInputElement).value = f.name;
  for (const [k, m, id] of J_LISTS) { ($(id) as HTMLInputElement).value = f[k]; ($(`${id}Mode`) as HTMLSelectElement).value = f[m]; }
  (document.querySelector(`input[name="fIdMode"][value="${f.idMode}"]`) as HTMLInputElement).checked = true;
  for (const b of document.querySelectorAll<HTMLInputElement>("input[data-type]")) b.checked = f.types[b.dataset.type as FrameType | "event" | "session"] !== false;
  for (const b of document.querySelectorAll<HTMLInputElement>("input[data-dir]")) b.checked = f.dirs[b.dataset.dir as Dir];
  ($("fFrom") as HTMLInputElement).value = f.from === null ? "" : String(f.from);
  ($("fTo") as HTMLInputElement).value = f.to === null ? "" : String(f.to);
  delete $("fChannels").dataset.key;
  updateChannelFilter();
  filterNote();
  sel = -1;
  pos = -1;
  followEnd = true;
  refreshView();
}

function clearFilter(): void {
  ($("fIds") as HTMLInputElement).value = "";
  ($("fName") as HTMLInputElement).value = "";
  for (const [, , id] of J_LISTS) { ($(id) as HTMLInputElement).value = ""; ($(`${id}Mode`) as HTMLSelectElement).value = "include"; }
  (document.querySelector('input[name="fIdMode"][value="include"]') as HTMLInputElement).checked = true;
  for (const b of document.querySelectorAll<HTMLInputElement>("#filters input[type=checkbox]")) b.checked = true;
  ($("fFrom") as HTMLInputElement).value = "";
  ($("fTo") as HTMLInputElement).value = "";
  applyFilter();
}

// ---------------------------------------------------------------- find and go to

/** The plots mark the trace's selected row (or the position); set once the Plots tab is set up. */
let traceMarkTo: (m: { fileId: number; ft: number } | null) => void = () => {};
function traceMark(m: { fileId: number; ft: number } | null): void { traceMarkTo(m); }

/**
 * From the plots: goes to the last row at or before time t of the plots' time line (all open files merged, as the
 * trace's "All files, merged by time"). With one file shown alone, the trace uses that file's own times, so t is
 * moved back by the shift that placed the file on the plots' line.
 */
function showInTrace(t: number): void {
  selectTab(TRACE);
  toPanelTop();
  if (!viewN) { gotoMsg("There are no rows in this view.", true); return; }
  let tv = t;
  if (slots.length === 1) {
    const f = timelineOf().files.find((x) => x.fileId === slots[0].fileId);
    if (!f) { gotoMsg("The file shown is not on the plots' time line.", true); return; }
    tv = t - f.shift;
  }
  gotoCtx = { kind: "time", text: `${fmtSeconds(tv)} s (the time chosen)` };
  send({ type: "goto", qid, t: tv });
  grid.focus({ preventScroll: true });
}

/** The selected row's time on the line the open files share (ns), or null. */
function selectedTime(): number | null {
  const row = mode === "chrono" ? cache.get(sel) : undefined, t = row ? row.t : mode === "fixed" ? fixedAt?.t : undefined;
  if (t === undefined) return null;
  const f = slots.length === 1 ? timelineOf().files.find((x) => x.fileId === slots[0].fileId) : undefined;
  return t + (f?.shift ?? 0);
}

/** A time to go to once the view asked for has arrived. */
let wantGoto: number | null = null;

/** On a small window the middle of the rows, where a jump puts its row, is below the edge or under the message: scrolls the page to it. */
function rowsIntoWindow(): void {
  const r = gbody.getBoundingClientRect(), mid = (r.top + r.bottom) / 2;
  if (mid > innerHeight - 140) window.scrollBy({ top: mid - innerHeight * 0.45 });
}

/** Opens the trace with one file, or all, and this filter; with `t` (ns on the shared time line) also goes to that moment. */
function showTrace(show: string, f: FilterSpec, t: number | null): void {
  const pick = $("viewFiles") as HTMLSelectElement;
  if (pick.value !== show && [...pick.options].some((o) => o.value === show)) { pick.value = show; viewChosen = true; }
  sel = -1; pos = -1; followEnd = true; fixedSelKey = -1;
  selectTab(TRACE);
  toPanelTop();
  wantGoto = t;
  setFilter(f);
}

/** A time in Overview or Diagnostics: that moment in the trace of every open file, without filters, and a way back. */
function jumpTo(t: number, words: string): void {
  const from = activeTab, y = scrollY, show = ($("viewFiles") as HTMLSelectElement).value, was = filter, active = filterActive();
  showTrace("all", defaultFilter(), t);
  toast(`The trace at ${words}${active ? ", with the filters off" : ""}.`, [[`Back to ${$(TABS[from].tab).textContent!.trim()}`, () => {
    if (active || ($("viewFiles") as HTMLSelectElement).value !== show) showTrace(show, was, null);
    selectTab(from, true);
    window.scrollTo({ top: y });
  }]]);
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>(".tlink[data-t]");
  if (b) jumpTo(Number(b.dataset.t), b.textContent!);
});

/** Moves to a row: selects it (in time order) or makes it the position (one row per identifier). */
function goRow(row: number, key = -1): void {
  if (mode === "chrono") { select(row); return; }
  if (key >= 0) { fixedSelKey = key; fixedScroll = true; }
  setPos(row);
}
let fixedScroll = false;   // fixed: scroll to the selected identifier once the rows for the new position arrive

let searchSeq = 0;
let searchJob = 0;         // the running search, 0 = none
let searchCtx: { dir: 1 | -1; count: boolean; key: string; at: number; wrapped: boolean; query: string } | null = null;
/** After "no more matches", the same search again from the same row goes round from the other end. */
let noMore: { key: string; dir: 1 | -1; at: number } | null = null;

function readSearch(): SearchSpec {
  const scopes = {} as Record<Scope, boolean>;
  for (const b of document.querySelectorAll<HTMLInputElement>("#findOpts input[data-scope]")) scopes[b.dataset.scope as Scope] = b.checked;
  for (const k of SCOPES) scopes[k] ??= false;
  return { query: ($("findText") as HTMLInputElement).value, scopes, matchCase: ($("findCase") as HTMLInputElement).checked, wholeWord: ($("findWord") as HTMLInputElement).checked };
}

function findNote(): void {
  const s = readSearch();
  $("findNote").textContent = scopesText(s.scopes) + (s.matchCase ? "; match case" : "") + (s.wholeWord ? "; whole word" : "");
}

function findStatus(html: string, bad = false): void {
  const el = $("findStatus");
  el.innerHTML = html;
  el.classList.toggle("bad", bad);
}

function searchBusy(on: boolean): void {
  $("findCancel").hidden = !on;
  if (!on) $("findProg").hidden = true;
}

/** Find next (dir 1) or previous (-1) from the selected row, or count every match; `wrap`: from the other end. */
function runFind(dir: 1 | -1, count = false, wrap = false): void {
  const spec = readSearch();
  const ok = compileSearch(spec);
  if (typeof ok === "string") { findStatus(esc(ok), true); return; }
  if (!viewN) { findStatus("There are no rows to search in this view.", true); return; }
  if (searchJob) send({ type: "searchCancel", job: searchJob });
  const key = JSON.stringify(spec);
  const at = mode === "chrono" ? sel : pos;
  let from = at < 0 ? (dir > 0 ? -1 : viewN) : at;
  const wrapped = !count && (wrap || (!!noMore && noMore.key === key && noMore.dir === dir && noMore.at === at));
  if (wrapped) from = dir > 0 ? -1 : viewN;
  noMore = null;
  searchJob = ++searchSeq;
  searchCtx = { dir, count, key, at, wrapped, query: spec.query.trim() };
  findStatus(count ? "Counting…" : "Searching…");
  searchBusy(true);
  send({ type: "search", job: searchJob, qid, spec, from: count ? -1 : from, dir: count ? 1 : dir, count });
}

function onSearched(m: Extract<FromWorker, { type: "searched" }>): void {
  if (m.job !== searchJob || !searchCtx) return;
  const c = searchCtx;
  searchJob = 0;
  searchBusy(false);
  const q = `"${esc(c.query)}"`;
  if (m.error) { findStatus(esc(m.error), m.error !== "Cancelled."); return; }
  if (m.qid !== qid) { findStatus("The view changed: search again.", true); return; }
  if (c.count) { findStatus(`${nf(m.count ?? 0)} of the ${nf(viewN)} rows in this view match ${q}.`); return; }
  if (m.row >= 0) {
    goRow(m.row, m.key);
    const where = c.wrapped ? ` Searched from the ${c.dir > 0 ? "first" : "last"} row.` : "";
    const only = c.wrapped && m.row === c.at ? " It is the only match." : "";
    findStatus(`Match at row ${nf(m.row + 1)} of ${nf(viewN)} (time ${fmtSeconds(m.t)} s): ${esc(m.where)}.${where}${only}`);
    return;
  }
  if (c.wrapped || c.at < 0) { findStatus(`No match for ${q} in the ${nf(viewN)} rows of this view.`); return; }
  noMore = { key: c.key, dir: c.dir, at: c.at };
  const next = c.dir > 0 ? "Find next" : "Find previous";
  findStatus(`No more matches for ${q} ${c.dir > 0 ? "after" : "before"} row ${nf(c.at + 1)}. <button type="button" class="small" data-wrap="${c.dir}">Search from the ${c.dir > 0 ? "first" : "last"} row</button> or press ${next} again.`);
}

/** Where 0 ns of the view's time line is on the log's clock, or why there is no clock. */
function viewClock(): { ms: number; utc: boolean } | { why: string } {
  if (!slots.length) return { why: "no rows" };
  if (slots.length === 1) return slots[0].startMs !== null ? { ms: slots[0].startMs, utc: slots[0].utc } : { why: "the log gives no date and time" };
  if (byStart) return { ms: Math.min(...slots.map((s) => s.startMs as number)), utc: slots.every((s) => s.utc) };
  if (slots.every((s) => s.startMs !== null)) return { why: "every file is set to start at zero, so the merged view has no single clock" };
  return { why: "not every file gives a start time, so the merged view has no single clock" };
}

const GOTO_HINT: Record<GotoKind, string> = { row: "e.g. 1234", time: "e.g. 12.5", clock: "" };
let viewTLast: number | null = null;
let gotoCtx: { kind: GotoKind; text: string } | null = null;

function updateGoto(): void {
  const k = $("gotoKind") as HTMLSelectElement;
  const clock = viewClock();
  const opt = k.querySelector('option[value="clock"]') as HTMLOptionElement;
  opt.disabled = "why" in clock;
  opt.textContent = "why" in clock ? `date and time (not available: ${clock.why})` : "date and time";
  if (opt.disabled && k.value === "clock") k.value = "time";
  const inp = $("gotoVal") as HTMLInputElement;
  inp.placeholder = k.value === "clock" && "ms" in clock ? `e.g. ${fmtDateTime(clock.ms, 0, clock.utc)}` : GOTO_HINT[k.value as GotoKind];
}

function gotoMsg(text: string, bad = false): void {
  const el = $("gotoMsg");
  el.textContent = text;
  el.classList.toggle("bad", bad);
}

function goTo(): void {
  const kind = ($("gotoKind") as HTMLSelectElement).value as GotoKind;
  const text = ($("gotoVal") as HTMLInputElement).value;
  if (!viewN) { gotoMsg("There are no rows in this view.", true); return; }
  if (kind === "row") {
    const r = parseRowNumber(text, viewN);
    if ("error" in r) { gotoMsg(r.error, true); return; }
    goRow(r.row);
    gotoMsg(`Row ${nf(r.row + 1)} of ${nf(viewN)}.`);
    return;
  }
  let ns: number;
  if (kind === "time") {
    const r = parseSeconds(text);
    if ("error" in r) { gotoMsg(r.error, true); return; }
    ns = r.ns;
  } else {
    const clock = viewClock();
    if ("why" in clock) { gotoMsg(`Date and time cannot be used: ${clock.why}.`, true); return; }
    const r = parseClock(text, clock.ms, viewTLast ?? 0);
    if ("error" in r) { gotoMsg(r.error, true); return; }
    ns = r.ns;
  }
  gotoCtx = { kind, text: text.trim() };
  send({ type: "goto", qid, t: ns });
}

function onGotoRow(m: Extract<FromWorker, { type: "gotoRow" }>): void {
  if (m.qid !== qid || !gotoCtx) return;
  const clock = viewClock();
  const when = (t: number | null) => `${fmtSeconds(t)} s${gotoCtx!.kind === "clock" && "ms" in clock && t !== null ? `, ${fmtDateTime(clock.ms, t, clock.utc)}` : ""}`;
  if (m.row < 0) { gotoMsg(`${gotoCtx.text} is before the first row, which is at ${when(m.first)}: nothing moved.`, true); return; }
  goRow(m.row);
  const after = m.last !== null && m.row === viewN - 1 && m.t !== null && m.last === m.t ? " (the last row of the view)" : "";
  gotoMsg(`Row ${nf(m.row + 1)} of ${nf(viewN)}, at ${when(m.t)}: the last row at or before ${gotoCtx.text}${after}.`);
}

// ---------------------------------------------------------------- configuration file: Set-up and Trace settings

/** Trace settings from a configuration, put back once the next view of the trace has arrived. */
let wantTrace: { t: TraceState; report: (text: string) => void } | null = null;

const toggleOf = (panel: string) => $(panel).querySelector<HTMLElement>("button.ptoggle")!;
const isOpen = (panel: string) => toggleOf(panel).getAttribute("aria-expanded") === "true";
const detailsEl = (id: string) => $(id) as HTMLDetailsElement;

function getSetup(map: RefMap, dbIds: number[]): SetupState {
  const logs = [...fileUis.values()];
  return {
    budget: ($("budget") as HTMLInputElement).value,
    ownZero: align.ownZero(),
    open: { files: isOpen("filesPanel"), databases: isOpen("dbPanel"), channels: detailsEl("channels").open, memory: detailsEl("memory").open },
    foldedFiles: logs.filter((u) => u.el.classList.contains("collapsed")).map((u) => map.fileOut(u.id)).filter((k): k is number => k !== null),
    foldedDbs: dbIds.flatMap((id, k) => (dbViews.get(id)?.el.classList.contains("collapsed") ? [k] : [])),
    dbcUtf8: dbIds.flatMap((id, k) => (app.dbcUtf8(id) ? [k] : [])),
  };
}

/** Set-up settings that name no file: the memory budget (for files opened after it), open sections. */
function setSetupEarly(s: SetupState): void {
  const b = $("budget") as HTMLInputElement;
  if (b.value !== s.budget) { b.value = s.budget; b.dispatchEvent(new Event("change")); }
  align.setZero(s.ownZero, false);
  setExpanded(toggleOf("filesPanel"), s.open.files);
  setExpanded(toggleOf("dbPanel"), s.open.databases);
  detailsEl("channels").open = s.open.channels;
  detailsEl("memory").open = s.open.memory;
}

function getTrace(): TraceState {
  const f = readSearch();
  return {
    tab: TAB_NAMES[activeTab || lastView], beside, split: splitShareNow,
    open: { filters: detailsEl("filters").open, claims: detailsEl("claims").open },
    find: { query: f.query, scopes: { ...f.scopes }, matchCase: f.matchCase, wholeWord: f.wholeWord },
    goto: { kind: ($("gotoKind") as HTMLSelectElement).value as GotoKind, text: ($("gotoVal") as HTMLInputElement).value },
    sel, expanded: [...expKeys], pos, followEnd, fixedSel: fixedSelKey, fixedExpanded: [...fixedExp],
    details: layoutOpen ? layoutWant : -1,
  };
}

function setGotoKind(t: TraceState, report?: (text: string) => void): void {
  const k = $("gotoKind") as HTMLSelectElement;
  k.value = t.goto.kind;
  updateGoto();
  if (report && k.value !== t.goto.kind) report(`Trace, go to: "date and time" is not available with the files open now; "time" is chosen instead.`);
}

/** Trace settings that name no row: find, go to, open sections, "Trace beside plot" and its share. */
function setTraceEarly(t: TraceState): void {
  ($("findText") as HTMLInputElement).value = t.find.query;
  for (const b of document.querySelectorAll<HTMLInputElement>("#findOpts input[data-scope]")) b.checked = t.find.scopes[b.dataset.scope as Scope] === true;
  ($("findCase") as HTMLInputElement).checked = t.find.matchCase;
  ($("findWord") as HTMLInputElement).checked = t.find.wholeWord;
  findNote();
  findStatus("");
  setGotoKind(t);
  ($("gotoVal") as HTMLInputElement).value = t.goto.text;
  detailsEl("filters").open = t.open.filters;
  detailsEl("claims").open = t.open.claims;
  beside = t.beside;
  splitShareNow = clampShare(t.split);
  renderTabs();
}

/** The open tab now, and the selected row, position and expanded rows once the trace's view has arrived. */
function setTraceFiles(t: TraceState, report: (text: string) => void): void {
  setTraceEarly(t);
  setGotoKind(t, report);
  // The page does not change tab by itself: the configuration panel offers to open the saved tab.
  const k = TAB_NAMES.indexOf(t.tab);
  if (k > 0 && enabledTabs()[k]) lastView = k;
  else if (k > 0) report(`The ${t.tab} tab cannot be opened: no log file with frames is open.`);
  wantTrace = { t, report };
  refreshView();
}

/** Called with each new view of the trace (current qid) while trace settings wait. */
function applyWantTrace(): void {
  if (!wantTrace) return;
  const { t, report } = wantTrace;
  wantTrace = null;
  if (mode === "chrono") {
    expanded.clear();
    const lost = t.expanded.filter((r) => r >= viewN);
    for (const r of t.expanded) if (r < viewN) { expanded.set(r, [subAll(`<span class="muted">Decoding…</span>`)]); send({ type: "decode", qid, r }); }
    expKeys = [...expanded.keys()].sort((a, b) => a - b);
    if (lost.length) report(`Trace: ${nf(lost.length)} expanded ${lost.length === 1 ? "row is" : "rows are"} past the last of the ${nf(viewN)} rows now in the view and ${lost.length === 1 ? "was" : "were"} not expanded.`);
    if (t.sel >= viewN) report(`Trace: the selected row ${nf(t.sel + 1)} is past the last of the ${nf(viewN)} rows now in the view; no row is selected.`);
    sel = t.sel < viewN ? t.sel : -1;
    if (sel >= 0) scrollToRow(sel);
    if (t.details >= 0 && t.details < viewN) openLayout(t.details);
    else { layoutOpen = false; layoutWant = -1; $("layoutBox").hidden = true; }
  } else {
    fixedSelKey = t.fixedSel;
    fixedExp.clear();
    for (const key of t.fixedExpanded) fixedExp.add(key);
    fixedScroll = t.fixedSel >= 0;
    if (!t.followEnd && t.pos >= viewN) report(`Trace: the position, row ${nf(t.pos + 1)}, is past the last of the ${nf(viewN)} rows now in the view; the last row is used.`);
    pos = t.followEnd || t.pos < 0 ? viewN - 1 : Math.min(t.pos, viewN - 1);
    followEnd = pos === viewN - 1;
    fixedWantSel = t.fixedSel >= 0 ? report : null;
  }
}
/** One row per identifier: report it if the saved selected identifier is not among the rows. */
let fixedWantSel: ((text: string) => void) | null = null;

/** Callers waiting for the next list of signals (catalogue). */
const catWaiters: (() => void)[] = [];

// ---------------------------------------------------------------- worker messages

worker.addEventListener("message", (ev: MessageEvent<FromWorker>) => {
  const m = ev.data;
  switch (m.type) {
    case "formats":
      formats = m.list;
      budgetLimit = m.budget;
      for (const ui of fileUis.values()) fillFormatSelect(ui);
      updateMemLine();
      break;
    case "file":
      budgetUsed = m.budgetUsed;
      budgetLimit = m.budgetLimit;
      fileUpdate(m.summary);
      updateMemLine();
      break;
    case "removed":
      budgetUsed = m.budgetUsed;
      updateMemLine();
      break;
    case "view":
      if (m.qid !== qid) break;
      viewCost = m.ms;
      viewN = m.n;
      slots = m.slots;
      byStart = m.byStart;
      viewTLast = m.tLast;
      noMore = null;
      updateGoto();
      if (m.error) $("countLine").textContent = m.error;
      setGridClasses();
      if (keepExpanded) {
        // Same rows, new database set: ask again for every expanded row's signals.
        keepExpanded = false;
        for (const r of expKeys) if (r < viewN) send({ type: "decode", qid, r }); else expanded.delete(r);
        expKeys = [...expanded.keys()].sort((a, b) => a - b);
        if (layoutOpen && layoutWant >= 0) { const r = layoutWant; layoutWant = -1; followLayout(r); }
      }
      // Trace settings wait for the last refresh already planned (files just read), which would clear expanded rows.
      if (wantTrace && !refreshTimer) applyWantTrace();
      if (mode === "chrono") { if (sel >= viewN) sel = viewN - 1; setCount(); }
      else {
        ($("pos") as HTMLInputElement).max = String(Math.max(0, viewN - 1));
        if (followEnd || pos < 0 || pos >= viewN) pos = viewN - 1;
        ($("pos") as HTMLInputElement).value = String(pos);
        fixedBusy = false;
        if (viewN) requestFixed(); else { fixedRows = []; buildFixedItems(); setCount(); }
      }
      if (wantGoto !== null) { const t = wantGoto; wantGoto = null; showInTrace(t); rowsIntoWindow(); }
      break;
    case "rows":
      if (m.qid !== qid) break;
      pending.delete(Math.floor(m.from / BLOCK));
      for (const r of m.rows) cache.set(r.r, r);
      queueDraw();
      break;
    case "fixed":
      if (m.qid !== qid) break;
      fixedBusy = false;
      if (mode !== "fixed") break;
      fixedRows = m.rows;
      fixedAt = m.at;
      fixedSel = fixedSelKey >= 0 ? fixedRows.findIndex((x) => x.key === fixedSelKey) : -1;
      if (fixedWantSel && m.pos === pos) { if (fixedSel < 0) fixedWantSel("Trace: the selected identifier is not among the identifiers up to the position; none is selected."); fixedWantSel = null; }
      buildFixedItems();
      $("posText").textContent = fixedAt ? `Row ${nf(pos + 1)} of ${nf(viewN)}, ${fmtSeconds(fixedAt.t)} s` : "";
      setCount();
      if (fixedScroll && m.pos === pos) { fixedScroll = false; if (fixedSel >= 0) { scrollToRow(fixedSel); draw(); } }
      if (fixedWant >= 0 && fixedWant !== m.pos) requestFixed();
      break;
    case "found":
      if (m.qid !== qid) break;
      found(m.row);
      break;
    case "gotoRow":
      onGotoRow(m);
      break;
    case "searchProgress":
      if (m.job !== searchJob) break;
      ($("findProg") as HTMLProgressElement).hidden = false;
      ($("findProg") as HTMLProgressElement).value = m.total ? m.done / m.total : 0;
      findStatus(`${searchCtx?.count ? "Counting" : "Searching"}: ${m.total ? Math.floor((100 * m.done) / m.total) : 0}% of ${nf(m.total)} rows…`);
      break;
    case "searched":
      onSearched(m);
      break;
    case "decoded":
      if (m.qid !== qid || !expanded.has(m.r)) break;
      expanded.set(m.r, subLines(m.out));
      layout();
      break;
    case "layout":
      if (m.qid !== qid) break;
      inspect?.onLayout(m.r, m.out);
      if (!layoutOpen || m.r !== layoutWant) break;
      renderLayout(m.r, m.out);
      break;
    case "hash": {
      const ui = fileUis.get(m.fileId);
      if (ui) { ui.sha256 = m.sha256; projectPanel.update(); }
      break;
    }
    case "db":
      dbPanel.onDb(m.summary);
      dbOpen = [...dbViews.values()].filter((d) => d.s.status === "done").length;
      projectPanel.update();
      break;
    case "dbcWritten":
      dbPanel.onDbcWritten(m);
      break;
    case "dbRemoved":
      dbPanel.onDbRemoved(m.dbId);
      dbOpen = [...dbViews.values()].filter((d) => d.s.status === "done").length;
      break;
    case "dbset": {
      const beforeJ = [...chanModes.values()].map((c) => `${c.key}=${c.mode}`).join();
      chanModes.clear();
      for (const c of m.chans) chanModes.set(c.key, c);
      app.chanModes = chanModes;
      dbPanel.onDbSet(m.groups, m.unresolved);
      // The rows stay the same unless a channel's J1939 reading changed (sessions and hidden packets) or the name filter is on.
      const afterJ = m.chans.map((c) => `${c.key}=${c.mode}`).join();
      keepExpanded = !filter.name && beforeJ === afterJ;
      refreshView();
      updateClaims();
      viewsChanged();
      break;
    }
    case "catalogue":
      if (m.qid !== catQid) break;
      setCatalogue(m.cat, m.timeline);
      plots.onMessage(m);
      calc.onMessage(m);
      for (const fn of catWaiters.splice(0)) fn();
      break;
    case "busy":
      showBusy(m);
      break;
    case "failed":
      $("failText").textContent = m.text;
      $("failNote").hidden = false;
      break;
    default:
      plots.onMessage(m);
      convert.onMessage(m);
      diag.onMessage(m);
      overview?.onMessage(m);
      calc.onMessage(m);
  }
});
worker.addEventListener("error", (e) => {
  alertFiles(`The background reader failed to start or stopped: ${e.message || "no details given by the browser"}.`);
});

// ---------------------------------------------------------------- controls

// Long work in the background (worker.ts, "Long tasks"): what runs, how far it is, and Cancel, whatever tab is open.
const BUSY_WORDS: Record<TaskKind, string> = { series: "Decoding signals", calcTest: "Working out the calculated signal", diag: "Computing diagnostics", overview: "Working out the overview" };
let busyKind: TaskKind | null = null;
function showBusy(m: Extract<FromWorker, { type: "busy" }>): void {
  busyKind = m.total ? m.kind : null;
  $("busy").hidden = busyKind === null;
  if (busyKind === null) return;
  $("busyText").textContent = `${BUSY_WORDS[m.kind]}: ${Math.floor((100 * m.done) / m.total)}%${m.again ? " (reading the log file again, as it is larger than the memory budget)" : ""}`;
}
$("busyCancel").addEventListener("click", () => { if (busyKind) send({ type: "stop", kind: busyKind, tell: true }); });
$("failClose").addEventListener("click", () => { $("failNote").hidden = true; });

// "About this tool" in the strip: unfolds the page's heading, notes and site menu, which fold away once a log is open.
$("aboutBtn").addEventListener("click", () => {
  const open = document.body.classList.toggle("can-head");
  $("aboutBtn").setAttribute("aria-expanded", String(open));
  $("aboutBtn").textContent = open ? "Fold the page heading" : "About this tool";
  layout();
});

// The example: made up here (example.ts), then opened like any other files.
$("exampleBtn").addEventListener("click", () => {
  for (const d of exampleDatabases()) if (![...dbViews.values()].some((v) => v.s.name === d.name)) app.addDbBytes(d.name, new TextEncoder().encode(d.text), "windows-1252");
  const f = exampleLog();
  if ([...fileUis.values()].some((u) => u.file.name === f.name)) { alertFiles(`${f.name} is already open.`); return; }
  addLogs([new File([f.text], f.name, { type: "text/plain" })]);
});

const drop = $("drop");
$("pick").addEventListener("change", (e) => {
  const inp = e.target as HTMLInputElement;
  if (inp.files) addFiles(inp.files);
  inp.value = "";
});
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  e.stopPropagation();   // the page-wide handler below would add the same files again
  drop.classList.remove("over");
  if (e.dataTransfer?.files.length) addFiles(e.dataTransfer.files);
});
// A file dropped beside the drop zone must not make the browser open it in place of the page.
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => {
  e.preventDefault();
  if (e.dataTransfer?.files.length) addFiles(e.dataTransfer.files);
});

$("budget").addEventListener("change", (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  if (Number.isFinite(v) && v >= 16) send({ type: "budget", bytes: Math.round(v * 1024 * 1024) });
});

$("viewFiles").addEventListener("change", () => { viewChosen = true; sel = -1; pos = -1; followEnd = true; fixedSelKey = -1; updateChannelFilter(); refreshView(); });
for (const r of document.querySelectorAll<HTMLInputElement>('input[name="mode"]')) {
  r.addEventListener("change", () => {
    if (!r.checked) return;
    const was = mode;
    mode = r.value as Mode;
    if (was === mode) return;
    if (mode === "fixed") {
      if (sel >= 0) { pos = sel; followEnd = pos === viewN - 1; } else { pos = viewN - 1; followEnd = true; }
      fixedRows = [];
      fixedSel = -1;
      gbody.scrollTop = 0;
      setGridClasses();
      ($("pos") as HTMLInputElement).max = String(Math.max(0, viewN - 1));
      ($("pos") as HTMLInputElement).value = String(pos);
      fixedBusy = false;
      if (viewN) requestFixed();
      setCount();
    } else {
      setGridClasses();
      setCount();
      if (pos >= 0) select(pos);
    }
  });
}
$("timeMode").addEventListener("change", (e) => { timeMode = (e.target as HTMLSelectElement).value as TimeMode; setGridClasses(); draw(); });
$("j1939All").addEventListener("change", (e) => { j1939All = (e.target as HTMLInputElement).checked; sel = -1; refreshView(); updateClaims(); viewsChanged(); });
$("hideTp").addEventListener("change", (e) => { hideTp = (e.target as HTMLInputElement).checked; sel = -1; refreshView(); });
phone.addEventListener("change", () => { setGridClasses(); layout(); });
$("prevFrame").addEventListener("click", () => stepFrame(-1));
$("nextFrame").addEventListener("click", () => stepFrame(1));
$("prevSame").addEventListener("click", () => stepSame(-1));
$("nextSame").addEventListener("click", () => stepSame(1));
$("gotoBtn").addEventListener("click", goTo);
$("gotoVal").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); goTo(); } });
$("gotoKind").addEventListener("change", () => { updateGoto(); gotoMsg(""); });
$("findNext").addEventListener("click", () => runFind(1));
$("findPrev").addEventListener("click", () => runFind(-1));
$("findCount").addEventListener("click", () => runFind(1, true));
$("findCancel").addEventListener("click", () => { if (searchJob) send({ type: "searchCancel", job: searchJob }); });
$("findText").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); runFind(e.shiftKey ? -1 : 1); } });
$("findOpts").addEventListener("change", findNote);
$("findStatus").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button[data-wrap]") as HTMLElement | null;
  if (b) runFind(Number(b.dataset.wrap) > 0 ? 1 : -1, false, true);
});
// F3 and Shift+F3 repeat the search while the trace has the focus (or nothing has). Ctrl+G is left to the browser,
// whose own "find next" it is.
document.addEventListener("keydown", (e) => {
  if (e.key !== "F3" || $("tracePanel").hidden) return;
  const a = document.activeElement;
  if (a && a !== document.body && !$("tracePanel").contains(a)) return;
  e.preventDefault();
  if (!($("findText") as HTMLInputElement).value.trim()) { openFindBar(true); $("findText").focus(); findStatus("Type what to find, then press Enter."); return; }
  runFind(e.shiftKey ? -1 : 1);
});
initCollapse([$("filesPanel"), $("dbPanel"), $("projPanel")]);
initTips();
// On a phone, Find, the step buttons and Go to are behind one button, so that the rows start near the top (style.css).
function openFindBar(on: boolean): void {
  $("tracePanel").classList.toggle("find-open", on);
  $("findToggle").setAttribute("aria-expanded", String(on));
}
$("findToggle").addEventListener("click", () => {
  const on = $("findToggle").getAttribute("aria-expanded") !== "true";
  openFindBar(on);
  // A bar that closes does not leave an old answer standing under nothing.
  if (!on && !searchJob) { findStatus(""); gotoMsg(""); }
});
// "/" goes to the Find box while the trace has the focus (or nothing has), as in many viewers; Ctrl+F stays the
// browser's own find.
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || $("tracePanel").hidden) return;
  const a = document.activeElement as HTMLElement | null;
  if (a && a !== document.body && (!$("tracePanel").contains(a) || a.matches("input, select, textarea, [contenteditable]"))) return;
  e.preventDefault();
  openFindBar(true);
  const f = $("findText") as HTMLInputElement;
  f.focus();
  f.select();
});
$("pos").addEventListener("input", (e) => setPos(Number((e.target as HTMLInputElement).value)));
$("fApply").addEventListener("click", applyFilter);
$("fClear").addEventListener("click", clearFilter);
for (const id of ["fIds", "fName", "fFrom", "fTo", "fPgn", "fSa", "fDa"]) $(id).addEventListener("keydown", (e) => { if (e.key === "Enter") applyFilter(); });

gbody.addEventListener("scroll", queueDraw, { passive: true });
window.addEventListener("resize", () => layout());
rowsEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const disc = t.closest("button[data-disc]") as HTMLElement | null;
  if (disc) { const r = Number(disc.dataset.disc); select(r); toggleExpand(r); return; }
  if (t.closest("button[data-clash]")) { dbPanel.openDialog(); return; }
  const el = t.closest(".grow") as HTMLElement | null;
  if (el?.dataset.r) { select(Number(el.dataset.r)); grid.focus({ preventScroll: true }); }
});
$("detail").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button[data-details]") as HTMLElement | null;
  if (b) openLayout(Number(b.dataset.details));
  const a = (e.target as HTMLElement).closest("button[data-align]") as HTMLElement | null;
  const row = sel >= 0 ? cache.get(sel) : undefined;
  if (a && row && slots[row.slot]) align.press(a.dataset.align ?? "", slots[row.slot].fileId, row.ft);
});
$("layoutBox").addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (t.id === "layoutClose") { layoutOpen = false; layoutWant = -1; $("layoutBox").hidden = true; return; }
  if (t.closest("button[data-clash]")) dbPanel.openDialog();
});
grid.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;  // the button's own click
  const cur = mode === "chrono" ? sel : fixedSel;
  const page = Math.max(1, Math.floor(geom().visN) - 1);
  const keys: Record<string, () => void> = {
    ArrowDown: () => select(cur + 1),
    ArrowUp: () => select(cur < 0 ? 0 : cur - 1),
    PageDown: () => select(cur + page),
    PageUp: () => select(cur - page),
    Home: () => select(0),
    End: () => select(frameCount() - 1),
    Enter: () => toggleSelected(),
  };
  if (mode === "fixed") { keys.ArrowRight = () => setPos(pos + 1); keys.ArrowLeft = () => setPos(pos - 1); }
  const k = keys[e.key];
  if (k) { e.preventDefault(); k(); }
});

// ---------------------------------------------------------------- databases and project

const dbViews = new Map<number, { s: DbSummary; bytes: Uint8Array; el: HTMLLIElement }>();
const app: App = {
  send,
  logs: () => [...fileUis.values()].map((u) => ({ id: u.id, name: u.file.name, size: u.file.size, sha256: u.sha256, format: u.s?.format ?? null, offset: u.offset, channels: u.s?.channels ?? [], reading: !u.s || u.s.status === "reading" })),
  dbs: () => [...dbViews.values()].map((d) => ({ s: d.s, bytes: d.bytes })),
  assign: {},
  choices: emptyChoices(),
  modes: {},
  dbModes: {},
  chanModes,
  configChanged: () => { send({ type: "dbConfig", assign: app.assign, choices: app.choices, modes: app.modes, dbModes: app.dbModes }); dbPanel.channelsChanged(); },
  addLogs: (files) => addLogs(files),
  removeLog: (fileId) => removeLog(fileId),
  addDbBytes: (name, bytes, encoding) => dbPanel.addBytes(name, bytes, encoding),
  rereadAs: (fileId, format) => send({ type: "reread", fileId, format: format as FormatId }),
  setOffset: (fileId, seconds) => {
    const ui = fileUis.get(fileId);
    if (!ui) return;
    ui.offset = seconds;
    (ui.q(".foff") as HTMLInputElement).value = String(seconds);
    filesChanged(true);
  },
  getFilter: () => JSON.parse(JSON.stringify(filter)),
  setFilter,
  getView: () => {
    const v = ($("viewFiles") as HTMLSelectElement).value;
    return { mode, timeMode, show: !v || v === "all" ? "all" : Number(v), j1939: j1939All, hideTp, compact };
  },
  setView: (v) => {
    if (v.j1939 !== undefined && v.j1939 !== j1939All) { const b = $("j1939All") as HTMLInputElement; b.checked = v.j1939; b.dispatchEvent(new Event("change")); }
    if (v.hideTp !== undefined && v.hideTp !== hideTp) { const b = $("hideTp") as HTMLInputElement; b.checked = v.hideTp; b.dispatchEvent(new Event("change")); }
    if (v.timeMode && v.timeMode !== timeMode) { const t = $("timeMode") as HTMLSelectElement; t.value = v.timeMode; t.dispatchEvent(new Event("change")); }
    if (v.mode && v.mode !== mode) { const r = document.querySelector(`input[name="mode"][value="${v.mode}"]`) as HTMLInputElement; r.checked = true; r.dispatchEvent(new Event("change")); }
    if (v.compact !== undefined) setCompact(v.compact);
    if (v.show !== undefined) { wantShow = v.show; filesChanged(true); }
  },
  openClashes: () => dbPanel.openDialog(),
  setupChanged: () => updateSetupStatus(),
  getCalc: () => calcUi?.get() ?? [],
  setCalc: (defs) => calcUi?.set(defs),
  folded: (kind, id) => !!(kind === "log" ? fileUis.get(id)?.el : dbViews.get(id)?.el)?.classList.contains("collapsed"),
  setFolded: (kind, id, folded) => {
    const btn = (kind === "log" ? fileUis.get(id)?.el : dbViews.get(id)?.el)?.querySelector<HTMLElement>(":scope > .fhead > button.ftoggle");
    if (btn) setExpanded(btn, !folded);
  },
  dbcUtf8: (dbId) => (dbViews.get(dbId)?.el.querySelector<HTMLSelectElement>(".dsaveenc")?.value ?? "") === "utf-8",
  setDbcUtf8: (dbId, on) => { const sel = dbViews.get(dbId)?.el.querySelector<HTMLSelectElement>(".dsaveenc"); if (sel) sel.value = on ? "utf-8" : "windows-1252"; },
  getSettings: (map, dbIds): Settings => ({ setup: getSetup(map, dbIds), overview: overview!.getState(map), trace: getTrace(), plots: plots.getState(map), diag: diag.getState(), convert: convert.getState(map) }),
  setSettings: (s, map, phase, report) => {
    if (phase === "early") {
      if (s.setup) setSetupEarly(s.setup);
      if (s.trace) setTraceEarly(s.trace);
      if (s.diag) diag.setState(s.diag);
      return;
    }
    if (s.overview) overview!.setState(s.overview, map, report);
    if (s.plots) plots.setState(s.plots, map, report);
    if (s.convert) convert.setState(s.convert, map, report);
    if (s.trace) setTraceFiles(s.trace, report);
  },
  whenCatalogue: (fn) => { catWaiters.push(fn); requestCatalogue(); },
  openTab: (name) => { const k = TAB_NAMES.indexOf(name); if (k >= 0 && enabledTabs()[k]) { selectTab(k, true); toPanelTop(); } },
};
let calcUi: CalcUi | null = null;
let overview: OverviewUi | null = null;
const dbPanel = initDbPanel(app, dbViews);
dbFacts = () => dbPanel.facts();
const projectPanel = initProjectPanel(app);

// ---------------------------------------------------------------- tabs: Set-up, Overview, Trace, Plots, Diagnostics, Convert, Calculated

let catQid = 0;
function requestCatalogue(): void {
  const offsets: Record<number, number> = {};
  for (const u of fileUis.values()) offsets[u.id] = u.offset;
  send({ type: "catalogue", qid: ++catQid, offsets });
}
const plots = initPlots(app, requestCatalogue, showInTrace);
traceMarkTo = (m) => plots.setTraceMark(m);
const convert = initConvert(app, () => plots.plotted(), requestCatalogue);
const diag = initDiag(app, () => {
  const ids = [...fileUis.values()].map((u) => u.id);
  return { all: j1939All, chans: jChans(ids) };
}, (v) => app.setView({ j1939: v }));
const calc = initCalc(app, requestCatalogue, () => viewsChanged());
calcUi = calc;

overview = initOverview(app, {
  j1939: () => ({ all: j1939All, chans: jChans([...fileUis.keys()]) }),
  diagOptions: () => diag.options(),
  clashes: () => dbFacts().clashes,
  trace: (file, f) => showTrace(String(file), { ...defaultFilter(), ...f }, null),
  addSignals: (list) => plots.add(list),
  plotRange: (t0, t1) => plots.showRange(t0, t1),
});
inspect = initInspect(app, {
  ask: (r) => send({ type: "layout", qid, r }),
  only: (id, ext, ch) => {
    const was = filter, at = selectedTime();
    setFilter({ ...defaultFilter(), ids: fmtId(id, ext), channels: [ch] });
    wantGoto = at;
    toast(`Only ${fmtId(id, ext)} on channel ${ch} is shown.`, [["Undo", () => { const t = selectedTime(); setFilter(was); wantGoto = t; }]]);
  },
  addSignal: (e) => plots.add([e]),
});

// Set-up (Files, Databases, Project) comes first; the views open once a log file has been read, and the page never
// switches tab by itself: "Next: Overview" at the foot of Set-up, or the tabs, move on.
const TABS = [
  { tab: "tab-setup", panel: "setupPanel", ui: null },
  { tab: "tab-over", panel: "overPanel", ui: overview },
  { tab: "tab-trace", panel: "tracePanel", ui: null },
  { tab: "tab-plots", panel: "plotsPanel", ui: plots },
  { tab: "tab-diag", panel: "diagPanel", ui: diag },
  { tab: "tab-conv", panel: "convPanel", ui: convert },
  { tab: "tab-calc", panel: "calcPanel", ui: calc },
] as const;
let activeTab = 0;
/** The last tab opened after Set-up (saved in the configuration: Save is on Set-up, so the open tab is always that one). */
let lastView = 0;
let anyReady = false;
/** "Trace beside plot": chosen by the visitor; shown only on a window at least 1400 px wide. */
let beside = false;
const besideRoom = window.matchMedia("(min-width: 1400px)");
let shownNow = new Set<number>([0]);
let splitShareNow = 0.5;
let wasBoth = false;

const enabledTabs = () => TABS.map((_, k) => k === 0 || anyReady);

/** Shows the panels of the chosen tab (both Trace and Plots when side by side) and marks which tabs can be used. */
function renderTabs(): void {
  const split = beside && anyReady && besideRoom.matches;
  const want = new Set(shownTabs(activeTab, split, [TRACE, PLOTS]));
  const both = want.has(TRACE) && want.has(PLOTS);
  TABS.forEach((t, k) => {
    const b = $(t.tab);
    const on = enabledTabs()[k];
    b.setAttribute("aria-selected", String(k === activeTab));
    b.tabIndex = k === activeTab ? 0 : -1;
    if (k) {
      if (on) { b.removeAttribute("aria-disabled"); delete b.dataset.tip; }
      else { b.setAttribute("aria-disabled", "true"); b.dataset.tip = "Open a log file first"; }
    }
    b.classList.toggle("alsoshown", both && k !== activeTab && want.has(k));
    $(t.panel).hidden = !want.has(k);
  });
  $("splitBox").classList.toggle("split", both);
  document.body.classList.toggle("can-split", both);
  $("splitter").hidden = !both;
  if (both) applyShare();
  const bb = $("besideBtn");
  bb.hidden = !anyReady || !besideRoom.matches;
  bb.setAttribute("aria-pressed", String(beside));
  $("nextTrace").hidden = !anyReady;
  $("nextNone").hidden = anyReady;
  // The views' own scripts hear when their panel is shown (asked on every change, as before) or hidden.
  TABS.forEach((t, k) => {
    if (!t.ui) return;
    if (want.has(k)) t.ui.shown();
    else if (shownNow.has(k)) t.ui.hidden();
  });
  const traceNew = want.has(TRACE) && !shownNow.has(TRACE);
  shownNow = want;
  if (traceNew || both !== wasBoth) layout();
  wasBoth = both;
}

function setReady(ready: boolean): void {
  if (ready === anyReady) { if (ready) renderTabs(); return; }
  anyReady = ready;
  // Folding the page heading moves everything up: start at the top again rather than somewhere down the page.
  const down = scrollY > 0;
  document.body.classList.toggle("can-ready", ready);
  if (ready && down) window.scrollTo({ top: 0 });
  if (!ready) activeTab = 0;
  renderTabs();
}
function selectTab(k: number, focus = false): void {
  if (!enabledTabs()[k]) return;
  if (k) lastView = k;
  if (k !== activeTab) { activeTab = k; renderTabs(); toPanelTop(); }
  if (focus) $(TABS[k].tab).focus({ preventScroll: true });
}
/**
 * When the tab bar is stuck at the top of the window (the page scrolled past it), scrolls so the chosen panel starts
 * just under it, so a new tab opens at its top rather than somewhere in its middle.
 */
function toPanelTop(): void {
  const bar = $("tabs").getBoundingClientRect();
  const panel = $(TABS[activeTab].panel).getBoundingClientRect();
  if (panel.top < bar.bottom - 1) window.scrollTo({ top: Math.max(0, scrollY + panel.top - bar.height) });
}
TABS.forEach((t, k) => {
  const b = $(t.tab);
  b.addEventListener("click", () => selectTab(k));
  b.addEventListener("keydown", (ev) => {
    const to = stepTab(k, ev.key, enabledTabs());
    if (to >= 0) { ev.preventDefault(); selectTab(to, true); }
  });
});
$("nextTrace").addEventListener("click", () => {
  selectTab(OVERVIEW, true);
  toPanelTop();
});

// "Trace beside plot" and the split between them: drag the bar, or use the arrow keys on it.
function applyShare(): void {
  $("splitBox").style.gridTemplateColumns = `minmax(0, ${splitShareNow}fr) 12px minmax(0, ${1 - splitShareNow}fr)`;
  $("splitter").setAttribute("aria-valuenow", String(Math.round(splitShareNow * 100)));
  $("splitter").setAttribute("aria-valuetext", `Trace ${Math.round(splitShareNow * 100)} %, plots ${Math.round((1 - splitShareNow) * 100)} %`);
}
$("besideBtn").addEventListener("click", () => {
  beside = !beside;
  if (beside && activeTab !== TRACE && activeTab !== PLOTS) activeTab = TRACE;
  renderTabs();
});
besideRoom.addEventListener("change", () => renderTabs());
{
  const sp = $("splitter");
  let dragging = false;
  sp.addEventListener("pointerdown", (e) => { dragging = true; sp.setPointerCapture(e.pointerId); e.preventDefault(); });
  sp.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const r = $("splitBox").getBoundingClientRect();
    splitShareNow = splitShare(e.clientX, r.left, r.width);
    applyShare();
  });
  const end = () => { if (dragging) { dragging = false; layout(); } };
  sp.addEventListener("pointerup", end);
  sp.addEventListener("pointercancel", end);
  sp.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowLeft" ? -0.05 : e.key === "ArrowRight" ? 0.05 : 0;
    const v = e.key === "Home" ? 0.3 : e.key === "End" ? 0.7 : d ? clampShare(splitShareNow + d) : null;
    if (v === null) return;
    e.preventDefault();
    splitShareNow = v;
    applyShare();
    layout();
  });
}
$("compactBtn").addEventListener("click", () => setCompact(!compact));
compactRoom.addEventListener("change", () => setCompact(compact));

// The status line of Set-up, in the tab bar, and the warning mark on its tab.
function updateSetupStatus(): void {
  const list = [...fileUis.values()];
  const st = setupStatus({
    files: list.length,
    frames: list.reduce((n, u) => n + (u.s?.frames ?? 0), 0),
    filesReading: list.filter((u) => u.s?.status === "reading" || !u.s).length,
    filesStopped: list.filter((u) => u.s && stoppedEarly(u.s)).length,
    ...dbFacts(),
  });
  $("setupStatus").textContent = st.text;
  $("setupWarn").hidden = !st.warn;
  $("tab-setup").dataset.tip = st.warn ? `Needs attention: ${st.warn}` : "Files, databases, channels and the configuration file";
}

/** Files, databases, offsets or J1939 reading changed: the open tab asks the worker again (others when shown). */
let viewsTimer = 0;
function viewsChanged(): void {
  clearTimeout(viewsTimer);
  viewsTimer = window.setTimeout(() => { plots.dataChanged(); convert.dataChanged(); diag.dataChanged(); calc.dataChanged(); overview?.dataChanged(); }, 250);
}

setGridClasses();
renderTabs();
updateSetupStatus();
updateMemLine();
findNote();
updateGoto();
dbPanel.channelsChanged();
// The column widths depend on the monospace font: measure again once the page's fonts have loaded.
document.fonts?.ready.then(() => { chPxCache = 0; setGridClasses(); layout(); }).catch(() => {});
