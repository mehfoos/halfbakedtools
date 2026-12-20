// The background worker: reads log files into frame stores, builds the trace's filtered views and answers the page's
// requests for rows. Started by the page from memory (Vite "?worker&inline"), so the page's security policy binds it.
// It talks only to the page that started it, by postMessage; it has no route to the network.

import { FrameStore, Budget, readBlob, splitKey, DEFAULT_BUDGET } from "./store.ts";
import type { SkipKind } from "./store.ts";
import { FORMATS, formatById, detectFormat } from "./formats.ts";
import { F_EXT } from "./frames.ts";
import type { FileInfo, FormatId } from "./frames.ts";
import {
  buildView, mergeShifts, rowTime, rowKey, findKey, rowAtTime, FixedTracker, changedBytes, frameType, frameDir,
  fmtBytes, SLOT_SPAN,
} from "./trace.ts";
import type { FilterSpec, View, ViewFile, FrameType, Dir } from "./trace.ts";

// ---------------------------------------------------------------- messages

export type ToWorker =
  | { type: "open"; fileId: number; file: File; format?: FormatId }
  | { type: "reread"; fileId: number; format: FormatId }
  | { type: "cancel"; fileId: number }
  | { type: "remove"; fileId: number }
  | { type: "budget"; bytes: number }
  | { type: "view"; qid: number; fileIds: number[]; filter: FilterSpec; offsets: Record<number, number> }
  | { type: "rows"; qid: number; from: number; to: number }
  | { type: "fixed"; qid: number; pos: number }
  | { type: "find"; qid: number; from: number; dir: 1 | -1; key: number }
  | { type: "findTime"; qid: number; t: number };

export type FileStatus = "reading" | "done" | "cancelled" | "budget" | "error" | "unknown";

export interface FileSummary {
  fileId: number;
  name: string;
  size: number;
  bytesRead: number;
  status: FileStatus;
  message: string;
  format: FormatId | null;
  detected: FormatId | null;
  info: FileInfo | null;
  frames: number;
  tMin: number | null;
  tMax: number | null;
  channels: number[];
  events: [string, number][];
  skippedTotal: number;
  skips: SkipKind[];
  identifiers: number;
  backwards: number;
  /** Frames with the error flag (error frame records). */
  errorFrames: number;
  stoppedAt: { t: number | null; frames: number } | null;
  bytes: number;
}

export interface RowOut {
  r: number;
  slot: number;
  ev: boolean;
  /** Time on the view's time line, ns. */
  t: number;
  /** Time in the file's own count, ns (for date and time). */
  ft: number;
  /** Time since the row before in this view, ns; null for the first row. */
  dt: number | null;
  ch: number | null;
  key: number;
  id: number;
  ext: boolean;
  type: FrameType | null;
  dir: Dir | null;
  dlc: number;
  len: number;
  data: string;
  kind: string;
  text: string;
  /** The event's fields, for an error frame that has an attached error event (else null). */
  fields: Record<string, string | number> | null;
}

export interface FixedRow {
  key: number;
  slot: number;
  ch: number;
  id: number;
  ext: boolean;
  err: boolean;
  count: number;
  /** View row of the latest frame. */
  row: number;
  t: number;
  ft: number;
  /** Time since the previous occurrence, ns; null after one occurrence. */
  since: number | null;
  /** Mean time between occurrences up to here, ns; null after one occurrence. */
  mean: number | null;
  type: FrameType;
  dir: Dir;
  dlc: number;
  data: number[];
  changed: boolean[] | null;
}

export type FromWorker =
  | { type: "formats"; list: { id: FormatId; label: string }[]; budget: number }
  | { type: "file"; summary: FileSummary; budgetUsed: number; budgetLimit: number }
  | { type: "removed"; fileId: number; budgetUsed: number }
  | { type: "view"; qid: number; n: number; byStart: boolean; slots: { fileId: number; startMs: number | null; utc: boolean; offsetNs: number }[]; error?: string }
  | { type: "rows"; qid: number; from: number; rows: RowOut[] }
  | { type: "fixed"; qid: number; pos: number; rows: FixedRow[]; at: RowOut | null }
  | { type: "found"; qid: number; row: number };

// ---------------------------------------------------------------- state

interface OpenFile {
  fileId: number;
  file: File;
  store: FrameStore;
  format: FormatId | null;
  detected: FormatId | null;
  status: FileStatus;
  message: string;
  bytesRead: number;
  cancel: boolean;
  lastSent: number;
}

const budget = new Budget(DEFAULT_BUDGET);
const files = new Map<number, OpenFile>();
let cur: { qid: number; fileIds: number[]; files: ViewFile[]; view: View; tracker: FixedTracker | null } | null = null;

const post = (m: FromWorker) => (self as unknown as Worker).postMessage(m);

function summary(f: OpenFile): FileSummary {
  const s = f.store;
  return {
    fileId: f.fileId, name: f.file.name, size: f.file.size, bytesRead: f.bytesRead, status: f.status, message: f.message,
    format: f.format, detected: f.detected, info: s.fileInfo, frames: s.count,
    tMin: Number.isFinite(s.tMin) ? s.tMin : null, tMax: Number.isFinite(s.tMax) ? s.tMax : null,
    channels: [...s.channels].sort((a, b) => a - b), events: [...s.eventCounts], skippedTotal: s.skippedTotal,
    skips: [...s.skips.values()].map((k) => ({ ...k, samples: k.samples.slice() })), identifiers: s.ids.size,
    backwards: s.backwards, errorFrames: [...s.ids.values()].reduce((n, x) => n + (x.err ? x.count : 0), 0), stoppedAt: s.stoppedAt, bytes: s.bytes,
  };
}

function send(f: OpenFile): void {
  f.lastSent = Date.now();
  post({ type: "file", summary: summary(f), budgetUsed: budget.used, budgetLimit: budget.limit });
}

async function read(f: OpenFile): Promise<void> {
  if (!f.format) {
    f.status = "unknown";
    f.message = "The format was not recognised. Choose it from the list to read the file.";
    send(f);
    return;
  }
  const entry = formatById(f.format);
  if (!entry) { f.status = "error"; f.message = `No reader for ${f.format}.`; send(f); return; }
  f.status = "reading";
  f.message = "";
  f.bytesRead = 0;
  send(f);
  const store = f.store;
  try {
    const out = await readBlob(f.file, entry.read, store, {
      piece: 1 << 20,
      isCancelled: () => f.cancel || f.store !== store,
      onProgress: (b) => { f.bytesRead = b; if (Date.now() - f.lastSent > 200) send(f); },
    });
    if (f.store !== store || !files.has(f.fileId)) return; // read again with another format, or removed, meanwhile
    f.status = out;
    if (out === "cancelled") f.message = "Reading was cancelled. The frames read so far are shown.";
  } catch (e) {
    if (f.store !== store || !files.has(f.fileId)) return;
    f.status = "error";
    f.message = `The reader stopped with an error: ${(e as Error).message}. The frames read before it are shown.`;
  }
  send(f);
}

// ---------------------------------------------------------------- requests

/** `offsets`: seconds the user typed per file id; they apply only when more than one file is in the view. */
function setView(qid: number, fileIds: number[], filter: FilterSpec, offsets: Record<number, number>): void {
  const open = fileIds.map((id) => files.get(id)).filter((f): f is OpenFile => !!f);
  const starts = open.map((f) => f.store.fileInfo?.start?.ms ?? null);
  const offNs = open.map((f) => (open.length > 1 && Number.isFinite(offsets[f.fileId]) ? offsets[f.fileId] * 1e9 : 0));
  const { shifts, byStart } = mergeShifts(starts, offNs);
  const vf: ViewFile[] = open.map((f, k) => ({ store: f.store, shift: open.length > 1 ? shifts[k] : 0 }));
  let view: View = { n: 0, file: new Uint16Array(0), idx: new Int32Array(0) };
  let error: string | undefined;
  try { view = buildView(vf, filter); } catch (e) { error = (e as Error).message; }
  cur = { qid, fileIds: open.map((f) => f.fileId), files: vf, view, tracker: null };
  post({
    type: "view", qid, n: view.n, byStart: open.length > 1 && byStart, error,
    slots: open.map((f, k) => ({ fileId: f.fileId, startMs: f.store.fileInfo?.start?.ms ?? null, utc: f.store.fileInfo?.start?.utc ?? false, offsetNs: offNs[k] })),
  });
}

function rowOut(r: number): RowOut {
  const c = cur!, v = c.view, slot = v.file[r], f = c.files[slot], s = f.store, i = v.idx[r];
  const t = rowTime(c.files, v, r);
  const dt = r > 0 ? t - rowTime(c.files, v, r - 1) : null;
  if (i < 0) {
    const e = s.events[-1 - i];
    return { r, slot, ev: true, t, ft: t - f.shift, dt, ch: e.ch, key: -1, id: 0, ext: false, type: null, dir: null, dlc: 0, len: 0, data: "", kind: e.kind, text: e.text + (e.t === null ? " (no time in the file; placed after the frame before it)" : ""), fields: null };
  }
  const flags = s.flags(i);
  const ej = s.errorEventOf.get(i);
  const ee = ej === undefined ? null : s.events[ej];
  return {
    r, slot, ev: false, t, ft: s.t(i), dt, ch: s.ch(i), key: rowKey(c.files, v, r), id: s.id(i), ext: (flags & F_EXT) !== 0,
    type: frameType(flags), dir: frameDir(flags), dlc: s.dlc(i), len: s.len(i), data: fmtBytes(s.data(i)), kind: ee ? ee.kind : "", text: ee ? ee.text : "", fields: ee?.fields ?? null,
  };
}

function fixedRows(pos: number): FixedRow[] {
  const c = cur!, v = c.view;
  if (!c.tracker) c.tracker = new FixedTracker({ n: v.n, keyAt: (r) => rowKey(c.files, v, r) });
  const state = c.tracker.at(pos);
  const out: FixedRow[] = [];
  for (const [key, st] of state) {
    const slot = Math.floor(key / SLOT_SPAN);
    const k = splitKey(key - slot * SLOT_SPAN);
    const s = c.files[slot].store, i = v.idx[st.last];
    const t = rowTime(c.files, v, st.last);
    const data = s.data(i);
    const prev = st.prev >= 0 ? s.data(v.idx[st.prev]) : null;
    out.push({
      key, slot, ch: k.ch, id: k.id, ext: k.ext, err: k.err, count: st.count, row: st.last, t, ft: s.t(i),
      since: st.prev >= 0 ? t - rowTime(c.files, v, st.prev) : null,
      mean: st.count > 1 ? (t - rowTime(c.files, v, st.first)) / (st.count - 1) : null,
      type: frameType(s.flags(i)), dir: frameDir(s.flags(i)), dlc: s.dlc(i), data: [...data], changed: changedBytes(prev, data),
    });
  }
  out.sort((a, b) => a.slot - b.slot || a.ch - b.ch || Number(a.err) - Number(b.err) || Number(a.ext) - Number(b.ext) || a.id - b.id);
  return out;
}

self.onmessage = (ev: MessageEvent<ToWorker>) => {
  const m = ev.data;
  switch (m.type) {
    case "open": {
      let detected: FormatId | null = null;
      const f: OpenFile = { fileId: m.fileId, file: m.file, store: new FrameStore({ budget }), format: null, detected, status: "reading", message: "", bytesRead: 0, cancel: false, lastSent: 0 };
      files.set(m.fileId, f);
      m.file.slice(0, 4096).arrayBuffer().then((buf) => {
        try { detected = detectFormat(new Uint8Array(buf), m.file.name); } catch { detected = null; }
        f.detected = detected;
        f.format = m.format ?? detected;
        return read(f);
      }).catch((e) => { f.status = "error"; f.message = `The file could not be read: ${(e as Error).message}`; send(f); });
      break;
    }
    case "reread": {
      const f = files.get(m.fileId);
      if (!f) break;
      f.store.release();
      f.store = new FrameStore({ budget });
      f.format = m.format;
      f.cancel = false;
      if (cur?.fileIds.includes(f.fileId)) cur = null;
      void read(f);
      break;
    }
    case "cancel": {
      const f = files.get(m.fileId);
      if (f) f.cancel = true;
      break;
    }
    case "remove": {
      const f = files.get(m.fileId);
      if (!f) break;
      f.cancel = true;
      f.store.release();
      files.delete(m.fileId);
      if (cur?.fileIds.includes(m.fileId)) cur = null;
      post({ type: "removed", fileId: m.fileId, budgetUsed: budget.used });
      break;
    }
    case "budget":
      budget.limit = m.bytes;
      for (const f of files.values()) send(f);
      break;
    case "view":
      setView(m.qid, m.fileIds, m.filter, m.offsets);
      break;
    case "rows": {
      if (!cur || cur.qid !== m.qid) break;
      const to = Math.min(m.to, cur.view.n), rows: RowOut[] = [];
      for (let r = Math.max(0, m.from); r < to; r++) rows.push(rowOut(r));
      post({ type: "rows", qid: m.qid, from: m.from, rows });
      break;
    }
    case "fixed":
      if (!cur || cur.qid !== m.qid) break;
      post({ type: "fixed", qid: m.qid, pos: m.pos, rows: fixedRows(m.pos), at: m.pos >= 0 && m.pos < cur.view.n ? rowOut(m.pos) : null });
      break;
    case "find":
      if (!cur || cur.qid !== m.qid) break;
      post({ type: "found", qid: m.qid, row: findKey(cur.files, cur.view, m.from, m.dir, m.key) });
      break;
    case "findTime":
      if (!cur || cur.qid !== m.qid) break;
      post({ type: "found", qid: m.qid, row: Math.min(cur.view.n - 1, rowAtTime(cur.files, cur.view, m.t)) });
      break;
  }
};

post({ type: "formats", list: FORMATS.map((f) => ({ id: f.id, label: f.label })), budget: budget.limit });
