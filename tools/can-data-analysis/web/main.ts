// The tool page: Files panel and trace. All reading, filtering and row building happens in the worker (worker.ts);
// this file only asks it for the rows on screen and draws them.
import CanWorker from "./worker.ts?worker&inline";
import type { ToWorker, FromWorker, FileSummary, RowOut, FixedRow } from "./worker.ts";
import type { FormatId } from "./frames.ts";
import type { FilterSpec, FrameType, Dir } from "./trace.ts";
import { defaultFilter, parseIdRules, fmtId, fmtSeconds, fmtDateTime, TYPE_WORD, MAX_VIEW_FILES } from "./trace.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nf = (n: number) => n.toLocaleString("en-GB");
const mb = (b: number) => (b / (1024 * 1024)).toLocaleString("en-GB", { maximumFractionDigits: 1 });
const size = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toLocaleString("en-GB", { maximumFractionDigits: 1 })} kB` : `${mb(b)} MB`);

const worker: Worker = new CanWorker();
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
}

let formats: { id: FormatId; label: string }[] = [];
const fileUis = new Map<number, FileUi>();
let nextFileId = 1;
let budgetUsed = 0, budgetLimit = 0;

const EVENT_WORD: Record<string, string> = { error: "Error", status: "Status", stats: "Statistics", marker: "Marker", comment: "Comment", j1939tp: "J1939 transport", other: "Other" };
const FORMAT_SHORT: Record<string, string> = { asc: "ASC", blf: "BLF", trc: "TRC", candump: "candump" };

function addFiles(list: FileList | File[]): void {
  for (const file of Array.from(list)) {
    if (fileUis.size >= MAX_VIEW_FILES) { alertFiles(`At most ${MAX_VIEW_FILES} files can be open at once.`); break; }
    const id = nextFileId++;
    const el = document.createElement("li");
    el.className = "file";
    el.innerHTML = `
      <div class="fhead"><span class="fname"></span><span class="muted small fsize"></span><span class="grow"></span>
        <button type="button" class="small fremove">Remove</button></div>
      <div class="frow"><label>Format <select class="ffmt"></select></label><span class="small muted fdet"></span></div>
      <div class="frow fprog"><progress max="1" value="0"></progress><span class="small fpct"></span>
        <button type="button" class="small fcancel">Cancel</button></div>
      <div class="frow foffset" hidden><label>Time offset (s) <input class="foff" type="number" step="any" value="0" /></label>
        <span class="small muted">Added to this file's times in the merged view and in the date and time display. It does not change the file's own times, and has no effect when only this file is shown.</span></div>
      <p class="status"></p>
      <dl class="facts"></dl>
      <div class="fskip"></div>
      <details class="fnotes" hidden><summary>Header facts <span class="summary-note"></span></summary><div class="details-body"><dl class="facts"></dl></div></details>`;
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    q(".fname").textContent = file.name;
    q(".fsize").textContent = size(file.size);
    const ui: FileUi = { id, file, s: null, el, q, skipKey: "", notesKey: "", offset: 0 };
    fileUis.set(id, ui);
    q(".fremove").addEventListener("click", () => {
      send({ type: "remove", fileId: id });
      fileUis.delete(id);
      el.remove();
      filesChanged(true);
    });
    q(".foff").addEventListener("change", (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      ui.offset = Number.isFinite(v) ? v : 0;
      if (!Number.isFinite(v)) (e.target as HTMLInputElement).value = "0";
      filesChanged(true);
    });
    q(".fcancel").addEventListener("click", () => send({ type: "cancel", fileId: id }));
    q(".ffmt").addEventListener("change", (e) => {
      const v = (e.target as HTMLSelectElement).value as FormatId;
      if (v) send({ type: "reread", fileId: id, format: v });
    });
    fillFormatSelect(ui);
    $("fileList").append(el);
    send({ type: "open", fileId: id, file });
  }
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
  if (s.status === "budget" && s.stoppedAt) msg = `Stopped at ${fmtSeconds(s.stoppedAt.t)} s, ${nf(s.stoppedAt.frames)} frames: the memory budget is full. The rest of the file was not read; the frames read are shown. A larger budget is under Memory below.`;
  st.textContent = msg;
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
  facts.push(["Memory", size(s.bytes)]);
  q(".facts").innerHTML = facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");

  const skipKey = `${s.skippedTotal}`;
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
  const framesChanged = !before || before.frames !== s.frames || before.events.length !== s.events.length || before.status !== s.status;
  if (framesChanged) filesChanged(s.status !== "reading");
}

function updateMemLine(): void {
  $("memLine").textContent = fileUis.size ? `Memory used by frames: ${mb(budgetUsed)} MB of the ${mb(budgetLimit)} MB budget.` : "";
  $("memNote").textContent = `Budget ${mb(budgetLimit)} MB`;
}

// ---------------------------------------------------------------- view of the trace

type Mode = "chrono" | "fixed";
type TimeMode = "start" | "abs" | "delta";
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

const grid = $("grid"), gbody = $("gbody"), rowsEl = $("rows"), spacer = $("spacer");

function viewFileIds(): number[] {
  const v = ($("viewFiles") as HTMLSelectElement).value;
  const ready = [...fileUis.values()].filter((u) => u.s && (u.s.frames > 0 || u.s.events.length > 0)).map((u) => u.id);
  if (v === "all" || !v) return ready;
  return ready.includes(Number(v)) ? [Number(v)] : ready;
}

let refreshTimer = 0, lastRefresh = 0;
let viewChosen = false; // until the visitor picks a file to show, the trace shows all files
function filesChanged(now: boolean): void {
  // File choice list and channel filter.
  const sel = $("viewFiles") as HTMLSelectElement;
  const old = sel.value;
  const ready = [...fileUis.values()].filter((u) => u.s && (u.s.frames > 0 || u.s.events.length > 0));
  sel.innerHTML = (ready.length > 1 ? `<option value="all">All files, merged by time</option>` : "") + ready.map((u) => `<option value="${u.id}">${esc(u.file.name)}</option>`).join("");
  if (viewChosen && [...sel.options].some((o) => o.value === old)) sel.value = old;
  $("tracePanel").hidden = ready.length === 0;
  for (const u of fileUis.values()) u.q(".foffset").hidden = ready.length < 2;
  updateChannelFilter();
  updateMemLine();
  clearTimeout(refreshTimer);
  const wait = now ? 30 : Math.max(30, 1500 - (Date.now() - lastRefresh));
  refreshTimer = window.setTimeout(refreshView, wait);
}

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
  if (!ids.length) { viewN = 0; setCount(); return; }
  const offsets: Record<number, number> = {};
  for (const id of ids) offsets[id] = fileUis.get(id)?.offset ?? 0;
  send({ type: "view", qid, fileIds: ids, filter, offsets });
}

function setGridClasses(): void {
  grid.className = `grid ${mode}${slots.length > 1 ? " merged" : ""}${timeMode === "abs" ? " abs" : ""}`;
  const merged = slots.length > 1;
  const H = (cells: [string, string, string?][]) => cells.map(([c, t, title]) => `<span role="columnheader" class="${c}"${title ? ` title="${esc(title)}"` : ""}>${t}</span>`).join("");
  const tHead = timeMode === "abs" ? "Date and time" : timeMode === "delta" ? "Since previous (s)" : "Time (s)";
  $("ghead").innerHTML = mode === "chrono"
    ? H([["c-t", tHead], ...(merged ? [["c-f", "File"] as [string, string]] : []), ["c-ch", "Ch"], ["c-id", "Identifier"], ["c-dir", "Dir", "Rx or Tx; NA when the file does not say"], ["c-type", "Type"], ["c-dlc", "DLC", "Length code as in the file"], ["c-len", "Len", "Number of data bytes"], ["c-data", "Data (hex)"]])
    : H([...(merged ? [["c-f", "File"] as [string, string]] : []), ["c-ch", "Ch"], ["c-id", "Identifier"], ["c-type", "Type"], ["c-dir", "Dir"], ["c-n num", "Count"], ["c-t", timeMode === "abs" ? "Latest (date and time)" : "Latest (s)"], ["c-since num", "Since previous (s)"], ["c-mean num", "Mean cycle (s)"], ["c-dlc", "DLC"], ["c-data", "Data (hex)"]]);
  $("legend").hidden = mode !== "fixed";
  $("posBar").hidden = mode !== "fixed";
}

function listCount(): number { return mode === "chrono" ? viewN : fixedRows.length; }

/** Plain notice above the trace when files with a stated UTC start and files with a local clock start are merged. */
function updateTzNote(): void {
  const known = slots.filter((s) => s.startMs !== null);
  const mixed = slots.length > 1 && known.some((s) => s.utc) && known.some((s) => !s.utc);
  const el = $("tzNote");
  el.hidden = !mixed;
  if (mixed) el.textContent = "These files recorded their start times differently: ASC, TRC and BLF files give the local clock time with no time zone, while candump gives UTC. When they are merged, files may be out by the time-zone difference. Use \"Time offset (s)\" for each file in the Files panel to line them up by hand.";
}

function setCount(): void {
  updateTzNote();
  grid.setAttribute("aria-rowcount", String(listCount() + 1));
  const merged = slots.length > 1;
  const mergeNote = merged ? (byStart ? " Files are lined up by the start time each file states." : " Not every file states a start time, so each file's own time zero is used; times between files may not line up.") : "";
  const filtered = filterActive() ? " after filters" : "";
  $("countLine").textContent = mode === "chrono"
    ? `${nf(viewN)} rows${filtered}.${mergeNote}`
    : `${nf(fixedRows.length)} identifiers, as of row ${nf(pos + 1)} of ${nf(viewN)}${filtered}.${mergeNote}`;
  layout();
}

// ---------------------------------------------------------------- virtual list

const ROWH = 24;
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
  const maxH = Math.min(640, Math.round(window.innerHeight * 0.62));
  gbody.style.height = `${Math.max(120, Math.min(maxH, listCount() * ROWH + 2))}px`;
  spacer.style.height = `${geom().spacerH}px`;
  draw();
}

function topExact(): number {
  const g = geom();
  return g.range > 0 ? (gbody.scrollTop / g.range) * g.maxTop : 0;
}

function scrollToRow(r: number): void {
  const g = geom();
  const top = topExact();
  let want = top;
  if (r < top) want = r;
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
const dirWord = (d: Dir | null) => (d === "rx" ? "Rx" : d === "tx" ? "Tx" : "NA");
const typeWord = (t: FrameType | null) => (t ? TYPE_WORD[t] : "");
const cell = (c: string, html: string, title?: string) => `<span role="gridcell" class="${c}"${title ? ` title="${title}"` : ""}>${html}</span>`;

function chronoRowHtml(r: number, row: RowOut | undefined): string {
  if (!row) return cell("c-t", "…") ;
  const merged = slots.length > 1;
  const t = cell("c-t", timeText(row.t, row.ft, row.dt, row.slot, true));
  const f = merged ? cell("c-f", fileName(row.slot)) : "";
  const ch = cell("c-ch num", row.ch === null ? "NA" : String(row.ch));
  if (row.ev) return t + f + ch + cell("c-ev", `<span class="kw">Event: ${esc(EVENT_WORD[row.kind] ?? row.kind)}</span>${esc(row.text)}`, esc(row.text));
  return t + f + ch + cell("c-id", row.type === "error" ? "<span class=\"muted\">none</span>" : fmtId(row.id, row.ext)) + cell("c-dir", dirWord(row.dir)) + cell("c-type", typeWord(row.type)) +
    cell("c-dlc num", row.dlc < 0 ? "NA" : String(row.dlc)) + cell("c-len num", String(row.len)) + cell("c-data", row.type === "remote" ? "<span class=\"muted\">no data (remote)</span>" : row.type === "error" && row.text ? esc(row.text) : row.data);
}

function dataHtml(data: number[], changed: boolean[] | null): string {
  return data.map((b, k) => {
    const h = (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
    return changed?.[k] ? `<span class="chg">${h}<span class="sr-only"> (changed)</span></span>` : h;
  }).join(" ");
}

function fixedRowHtml(x: FixedRow): string {
  const merged = slots.length > 1;
  const now = x.row === pos;
  return (merged ? cell("c-f", fileName(x.slot)) : "") + cell("c-ch num", String(x.ch)) +
    cell("c-id", (now ? "▸ " : "") + (x.err ? "error" : fmtId(x.id, x.ext)), now ? "The frame at the current position" : undefined) +
    cell("c-type", TYPE_WORD[x.type]) + cell("c-dir", dirWord(x.dir)) + cell("c-n num", nf(x.count)) +
    cell("c-t", timeText(x.t, x.ft, null, x.slot, false)) + cell("c-since num", fmtSeconds(x.since)) + cell("c-mean num", fmtSeconds(x.mean)) +
    cell("c-dlc num", x.dlc < 0 ? "NA" : String(x.dlc)) + cell("c-data", x.type === "remote" ? `<span class="muted">no data (remote)</span>` : dataHtml(x.data, x.changed));
}

function draw(): void {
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
    const r = first + k;
    const el = rowsEl.children[k] as HTMLElement;
    el.id = `row-${r}`;
    el.dataset.r = String(r);
    el.setAttribute("aria-rowindex", String(r + 2));
    el.setAttribute("aria-selected", r === selected ? "true" : "false");
    if (mode === "chrono") {
      const row = cache.get(r);
      if (!row) missing.push(r);
      el.className = `grow${r === selected ? " sel" : ""}${row?.ev ? " ev" : ""}${row?.type === "error" ? " err" : ""}`;
      el.innerHTML = chronoRowHtml(r, row);
    } else {
      const x = fixedRows[r];
      el.className = `grow${r === selected ? " sel" : ""}${x.err ? " err" : ""}`;
      el.innerHTML = fixedRowHtml(x);
    }
  }
  if (selected >= first && selected < first + count) gbody.setAttribute("aria-activedescendant", `row-${selected}`);
  else gbody.removeAttribute("aria-activedescendant");
  if (!g.n) rowsEl.innerHTML = `<div class="empty">${mode === "fixed" && viewN ? "No frames up to this position." : "No rows match the filters."}</div>`;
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

function showDetail(): void {
  const d = $("detail");
  if (mode === "chrono") {
    const row = sel >= 0 ? cache.get(sel) : undefined;
    if (!row) { if (sel < 0) d.innerHTML = `<p class="muted">Select a row to see all of it here. Arrow keys move the selection; Page Up and Page Down move by a screen.</p>`; return; }
    const s = slots[row.slot];
    const abs = s && s.startMs !== null ? fmtDateTime(s.startMs, row.ft + s.offsetNs, s.utc) : "NA (the file gives no start time)";
    const head = `<p><strong>Row ${nf(sel + 1)} of ${nf(viewN)}</strong>${slots.length > 1 ? `, ${fileName(row.slot)}` : ""}: ${fmtSeconds(row.t)} s from start; ${esc(abs)}; ${row.dt === null ? "first row" : `${fmtSeconds(row.dt)} s after the row before`}.</p>`;
    d.innerHTML = row.ev
      ? `${head}<p>Event (${esc(EVENT_WORD[row.kind] ?? row.kind)}), channel ${row.ch ?? "NA"}: <code>${esc(row.text)}</code></p>`
      : row.type === "error"
        ? `${head}<p>Channel ${row.ch}, ${typeWord(row.type)}, direction ${dirWord(row.dir)}.</p>${row.text ? `<p><code>${esc(row.text)}</code></p>` : `<p class="muted">The file gives no details for this error frame.</p>`}${row.fields ? `<dl class="facts">${Object.entries(row.fields).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(String(v))}</dd>`).join("")}</dl>` : ""}`
        : `${head}<p>Channel ${row.ch}, ${row.type === "error" ? "no identifier (error frame)" : `identifier ${fmtId(row.id, row.ext)} (${row.ext ? "29" : "11"}-bit)`}, ${typeWord(row.type)}, direction ${dirWord(row.dir)}, length code ${row.dlc < 0 ? "NA (not in the file)" : row.dlc}, ${row.len} data bytes${row.len ? `: <code>${row.data}</code>` : ""}.</p>`;
  } else {
    const x = fixedRows[fixedSel];
    const at = fixedAt ? `Position: row ${nf(pos + 1)} of ${nf(viewN)}, ${fmtSeconds(fixedAt.t)} s from start.` : "";
    if (!x) { d.innerHTML = `<p>${at}</p><p class="muted">Select an identifier; Next and Previous of this identifier then jump between its frames. Left and right arrow keys step one frame.</p>`; return; }
    d.innerHTML = `<p>${at}</p><p><strong>${x.err ? "Error frames" : `Identifier ${fmtId(x.id, x.ext)}`}</strong>, channel ${x.ch}${slots.length > 1 ? `, ${fileName(x.slot)}` : ""}: ${nf(x.count)} frames so far; latest ${fmtSeconds(x.t)} s, ${x.data.length} data bytes${x.data.length ? `: <code>${dataHtml(x.data, x.changed)}</code>` : ""}${x.changed === null ? " (first frame, nothing to compare)" : ""}.</p>`;
  }
}

function select(r: number): void {
  const n = listCount();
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
  send({ type: "fixed", qid, pos });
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
  return !!f.ids.trim() || !!f.channels || f.from !== null || f.to !== null || !Object.values(f.types).every(Boolean) || !Object.values(f.dirs).every(Boolean);
}

function readFilter(): FilterSpec | string {
  const f = defaultFilter();
  f.ids = ($("fIds") as HTMLInputElement).value.trim();
  const errs = parseIdRules(f.ids).errors;
  if (errs.length) return `Not understood: ${errs.join(", ")}`;
  f.idMode = (document.querySelector('input[name="fIdMode"]:checked') as HTMLInputElement).value as "include" | "exclude";
  const boxes = [...document.querySelectorAll<HTMLInputElement>("#fChannels input[data-ch]")];
  if (boxes.length && !boxes.every((b) => b.checked)) f.channels = boxes.filter((b) => b.checked).map((b) => Number(b.dataset.ch));
  for (const b of document.querySelectorAll<HTMLInputElement>("input[data-type]")) f.types[b.dataset.type as FrameType | "event"] = b.checked;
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
  const parts: string[] = [];
  if (f.ids) parts.push(`${f.idMode === "include" ? "only" : "not"} ${f.ids}`);
  if (f.channels) parts.push(`channels ${f.channels.join(", ") || "none"}`);
  if (!Object.values(f.types).every(Boolean)) parts.push("some types hidden");
  if (!Object.values(f.dirs).every(Boolean)) parts.push("some directions hidden");
  if (f.from !== null || f.to !== null) parts.push(`time ${f.from ?? "start"} to ${f.to ?? "end"} s`);
  $("filterNote").textContent = parts.length ? parts.join("; ") : "none";
  sel = -1;
  pos = -1;
  followEnd = true;
  refreshView();
}

function clearFilter(): void {
  ($("fIds") as HTMLInputElement).value = "";
  (document.querySelector('input[name="fIdMode"][value="include"]') as HTMLInputElement).checked = true;
  for (const b of document.querySelectorAll<HTMLInputElement>("#filters input[type=checkbox]")) b.checked = true;
  ($("fFrom") as HTMLInputElement).value = "";
  ($("fTo") as HTMLInputElement).value = "";
  applyFilter();
}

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
      viewN = m.n;
      slots = m.slots;
      byStart = m.byStart;
      if (m.error) $("countLine").textContent = m.error;
      setGridClasses();
      if (mode === "chrono") { if (sel >= viewN) sel = viewN - 1; setCount(); }
      else {
        ($("pos") as HTMLInputElement).max = String(Math.max(0, viewN - 1));
        if (followEnd || pos < 0 || pos >= viewN) pos = viewN - 1;
        ($("pos") as HTMLInputElement).value = String(pos);
        fixedBusy = false;
        if (viewN) requestFixed(); else { fixedRows = []; setCount(); }
      }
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
      $("posText").textContent = fixedAt ? `Row ${nf(pos + 1)} of ${nf(viewN)}, ${fmtSeconds(fixedAt.t)} s` : "";
      setCount();
      if (fixedWant >= 0 && fixedWant !== m.pos) requestFixed();
      break;
    case "found":
      if (m.qid !== qid) break;
      found(m.row);
      break;
  }
});
worker.addEventListener("error", (e) => {
  alertFiles(`The background reader failed to start or stopped: ${e.message || "no details given by the browser"}.`);
});

// ---------------------------------------------------------------- controls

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
$("prevFrame").addEventListener("click", () => stepFrame(-1));
$("nextFrame").addEventListener("click", () => stepFrame(1));
$("prevSame").addEventListener("click", () => stepSame(-1));
$("nextSame").addEventListener("click", () => stepSame(1));
$("gotoTime").addEventListener("change", (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  if (!Number.isFinite(v) || !viewN) return;
  findCtx = mode;
  send({ type: "findTime", qid, t: v * 1e9 });
});
$("pos").addEventListener("input", (e) => setPos(Number((e.target as HTMLInputElement).value)));
$("fApply").addEventListener("click", applyFilter);
$("fClear").addEventListener("click", clearFilter);
for (const id of ["fIds", "fFrom", "fTo"]) $(id).addEventListener("keydown", (e) => { if (e.key === "Enter") applyFilter(); });

gbody.addEventListener("scroll", queueDraw, { passive: true });
window.addEventListener("resize", () => layout());
rowsEl.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest(".grow") as HTMLElement | null;
  if (el?.dataset.r) { select(Number(el.dataset.r)); gbody.focus({ preventScroll: true }); }
});
gbody.addEventListener("keydown", (e) => {
  const cur = mode === "chrono" ? sel : fixedSel;
  const page = Math.max(1, Math.floor(geom().visN) - 1);
  const keys: Record<string, () => void> = {
    ArrowDown: () => select(cur + 1),
    ArrowUp: () => select(cur < 0 ? 0 : cur - 1),
    PageDown: () => select(cur + page),
    PageUp: () => select(cur - page),
    Home: () => select(0),
    End: () => select(listCount() - 1),
  };
  if (mode === "fixed") { keys.ArrowRight = () => setPos(pos + 1); keys.ArrowLeft = () => setPos(pos - 1); }
  const k = keys[e.key];
  if (k) { e.preventDefault(); k(); }
});

setGridClasses();
updateMemLine();
