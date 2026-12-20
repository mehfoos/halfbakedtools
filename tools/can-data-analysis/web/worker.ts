// The background worker: reads log files into frame stores, reads databases (DBC files), builds the trace's filtered
// views and answers the page's requests for rows. Signals are decoded here only for what the page asks to see: the
// rows on screen, an expanded row, the details of one frame, and the message name filter. Started by the page from memory (Vite "?worker&inline"), so the page's security policy binds it.
// It talks only to the page that started it, by postMessage; it has no route to the network.

import { FrameStore, Budget, readBlob, splitKey, idKey, DEFAULT_BUDGET } from "./store.ts";
import type { SkipKind } from "./store.ts";
import { FORMATS, formatById, detectFormat } from "./formats.ts";
import { F_EXT, F_ERR, F_RTR } from "./frames.ts";
import type { FileInfo, FormatId } from "./frames.ts";
import {
  buildView, mergeShifts, rowTime, rowKey, findKey, rowAtTime, FixedTracker, changedBytes, frameType, frameDir,
  fmtBytes, SLOT_SPAN,
} from "./trace.ts";
import type { FilterSpec, View, ViewFile, FrameType, Dir, NameTest } from "./trace.ts";
import { parseDbc } from "./dbc.ts";
import { decodeMessage } from "./decode.ts";
import { buildDbSet, dbKey, decodeResolution, nameMatches, signalBits, emptyChoices } from "./dbset.ts";
import type { Choices, DbRef, DbSet, DecodedPart, Resolution, Same, NameClash } from "./dbset.ts";
import type { Database, DbProblem, DecodedSignal } from "./dbtypes.ts";
import { Sha256, sha256Hex } from "./project.ts";

// ---------------------------------------------------------------- messages

export type ToWorker =
  | { type: "open"; fileId: number; file: File; format?: FormatId }
  | { type: "reread"; fileId: number; format: FormatId }
  | { type: "cancel"; fileId: number }
  | { type: "remove"; fileId: number }
  | { type: "budget"; bytes: number }
  | { type: "view"; qid: number; fileIds: number[]; filter: FilterSpec; offsets: Record<number, number> }
  | { type: "rows"; qid: number; from: number; to: number }
  | { type: "fixed"; qid: number; pos: number; expanded: number[] }
  | { type: "find"; qid: number; from: number; dir: 1 | -1; key: number }
  | { type: "findTime"; qid: number; t: number }
  | { type: "dbAdd"; dbId: number; name: string; bytes: Uint8Array; encoding: string }
  | { type: "dbEncoding"; dbId: number; encoding: string }
  | { type: "dbRemove"; dbId: number }
  /** Channel keys are "fileId:channel". A channel not in `assign` gets every database. */
  | { type: "dbConfig"; assign: Record<string, string[]>; choices: Choices }
  | { type: "decode"; qid: number; r: number }
  | { type: "layout"; qid: number; r: number };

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
  /** Message name from the databases, or null when none defines this identifier on this channel. */
  msg: string | null;
  /** True when databases clash on this identifier and no choice has been made: nothing is decoded. */
  clash: boolean;
}

/** One frame decoded, for an expanded row. */
export interface DecodeOut {
  /** none: no message; clash: waiting for a choice; remote: no data to decode; error: an error frame or event; ok. */
  state: "none" | "clash" | "remote" | "error" | "ok" | "failed";
  label: string | null;
  parts: DecodedPart[];
  /** Words for "failed". */
  text?: string;
}

export interface LayoutSignal {
  name: string; longName?: string; line: number; startBit: number; length: number; byteOrder: "intel" | "motorola";
  signed: boolean; valueType: string; factorText: string; offsetText: string; unit: string; mux: string;
  /** Bits it occupies, most significant first (byte x 8 + bit, 0 = least significant). */
  bits: number[];
  /** Present in this frame (multiplexing), as the decoder says. */
  present: boolean;
  /** The decoded value in this frame, when present: raw text, physical value at full precision, text and note. */
  value?: { raw: string; phys: number | null; text?: string; note?: string };
}

/** The details of one frame: its bytes and every definition that applies. */
export interface LayoutOut {
  state: DecodeOut["state"];
  ch: number | null; id: number; ext: boolean; len: number; data: number[];
  label: string | null;
  /** Each definition: one normally; several for "decode with both" or an unresolved clash. */
  defs: { dbName: string; line: number; name: string; longName?: string; length: number; sender: string; comment?: string; frameFormat?: string; cycleTimeMs?: number; signals: LayoutSignal[] }[];
}

export interface DbSummary {
  dbId: number;
  name: string;
  size: number;
  /** Key = SHA-256 and file name (dbset.dbKey); empty until the checksum is known. */
  key: string;
  sha256: string;
  encoding: string;
  status: "reading" | "done" | "error";
  message: string;
  messages: number;
  signals: number;
  nodes: number;
  problems: DbProblem[];
}

export interface GroupReport {
  key: string;
  dbs: { key: string; name: string }[];
  channels: string[];
  identical: Same[];
  different: { key: string; id: number; ext: boolean; parties: { pid: string; dbName: string; name: string; line: number; signals: number; length: number }[]; choice: string | null; state: string }[];
  names: NameClash[];
  unresolved: number;
  priority: string[] | null;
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
  msg: string | null;
  clash: boolean;
  /** Current values, for identifiers the page has expanded. */
  sigs?: DecodeOut;
}

export type FromWorker =
  | { type: "formats"; list: { id: FormatId; label: string }[]; budget: number }
  | { type: "file"; summary: FileSummary; budgetUsed: number; budgetLimit: number }
  | { type: "removed"; fileId: number; budgetUsed: number }
  | { type: "view"; qid: number; n: number; byStart: boolean; slots: { fileId: number; startMs: number | null; utc: boolean; offsetNs: number }[]; error?: string }
  | { type: "rows"; qid: number; from: number; rows: RowOut[] }
  | { type: "fixed"; qid: number; pos: number; rows: FixedRow[]; at: RowOut | null }
  | { type: "found"; qid: number; row: number }
  | { type: "db"; summary: DbSummary }
  | { type: "dbRemoved"; dbId: number }
  | { type: "dbset"; groups: GroupReport[]; unresolved: number }
  | { type: "hash"; fileId: number; sha256: string }
  | { type: "decoded"; qid: number; r: number; out: DecodeOut }
  | { type: "layout"; qid: number; r: number; out: LayoutOut };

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

interface OpenDb { dbId: number; name: string; bytes: Uint8Array; sha256: string; key: string; encoding: string; db: Database | null; status: DbSummary["status"]; message: string }
const dbs = new Map<number, OpenDb>();
let dbAssign: Record<string, string[]> = {};
let dbChoices: Choices = emptyChoices();
let dbset: DbSet | null = null;
let dbChannels = "";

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
  channelsMaybeChanged();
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

/** SHA-256 of a log file, for the project file. Small files in one go (the browser's own code); large ones in pieces. */
async function hashFile(f: OpenFile): Promise<void> {
  try {
    let hex: string;
    if (f.file.size <= 64 * 1024 * 1024) hex = await sha256Hex(new Uint8Array(await f.file.arrayBuffer()));
    else {
      const h = new Sha256();
      for (let p = 0; p < f.file.size; p += 4 << 20) {
        if (!files.has(f.fileId)) return;
        h.update(new Uint8Array(await f.file.slice(p, Math.min(f.file.size, p + (4 << 20))).arrayBuffer()));
      }
      hex = h.hex();
    }
    if (files.has(f.fileId)) post({ type: "hash", fileId: f.fileId, sha256: hex });
  } catch { /* no checksum: the project file then cannot name this file, and the page says so */ }
}

// ---------------------------------------------------------------- databases

function dbSummary(d: OpenDb): DbSummary {
  const db = d.db;
  return {
    dbId: d.dbId, name: d.name, size: d.bytes.length, key: d.key, sha256: d.sha256, encoding: d.encoding, status: d.status, message: d.message,
    messages: db ? db.messages.length : 0, signals: db ? db.messages.reduce((n, m) => n + m.signals.length, 0) : 0, nodes: db ? db.nodes.length : 0,
    problems: db ? db.problems : [],
  };
}

function parseInto(d: OpenDb): void {
  try {
    d.db = parseDbc(d.bytes, d.name, d.encoding);
    d.status = "done";
    d.message = "";
  } catch (e) {
    d.db = null;
    d.status = "error";
    d.message = `The file could not be read as a DBC file: ${(e as Error).message}`;
  }
}

function channelKeys(): string[] {
  const out: string[] = [];
  for (const f of files.values()) for (const ch of [...f.store.channels].sort((a, b) => a - b)) out.push(`${f.fileId}:${ch}`);
  return out;
}

/** Builds the database set again and tells the page (which then asks for its rows again). */
function rebuildDbSet(): void {
  const refs: DbRef[] = [...dbs.values()].filter((d) => d.db && d.key).map((d) => ({ key: d.key, name: d.name, sha256: d.sha256, db: d.db! }));
  const chans = channelKeys();
  dbChannels = chans.join(",");
  dbset = refs.length ? buildDbSet(refs, chans, dbAssign, dbChoices) : null;
  const names = new Map(refs.map((r) => [r.key, r.name]));
  const groups: GroupReport[] = (dbset?.groups ?? []).map((g) => ({
    key: g.key, dbs: g.dbs.map((k) => ({ key: k, name: names.get(k) ?? k })), channels: g.channels, identical: g.identical, names: g.names,
    unresolved: g.unresolved, priority: g.priority,
    different: g.different.map((c) => {
      const res = g.lookup.get(c.mk)!;
      const ch = dbChoices.messages[c.key];
      return {
        key: c.key, id: c.id, ext: c.ext, choice: ch ? ("pick" in ch ? ch.pick : "both") : null,
        state: res.kind === "clash" ? "waiting" : res.kind === "both" ? "both" : res.by === "priority" ? `priority: ${res.party.dbName}` : `chosen: ${res.party.dbName}`,
        parties: c.parties.map((p) => ({ pid: p.pid, dbName: p.dbName, name: p.msg.name, line: p.msg.line, signals: p.msg.signals.length, length: p.msg.length })),
      };
    }),
  }));
  post({ type: "dbset", groups, unresolved: dbset?.unresolved ?? 0 });
}

/** Called when a file's channels may have grown: the set is rebuilt only when the list of channels changed. */
function channelsMaybeChanged(): void {
  if (dbs.size && channelKeys().join(",") !== dbChannels) rebuildDbSet();
}

function resolveFrame(fileId: number, ch: number, id: number, flags: number): Resolution | null {
  if (!dbset || flags & F_ERR) return null;
  return dbset.resolve(`${fileId}:${ch}`, id, (flags & F_EXT) !== 0);
}

function decodeFrame(s: FrameStore, fileId: number, i: number): DecodeOut {
  const flags = s.flags(i);
  if (flags & F_ERR) return { state: "error", label: null, parts: [] };
  const res = resolveFrame(fileId, s.ch(i), s.id(i), flags);
  if (!res) return { state: "none", label: null, parts: [] };
  if (res.kind === "clash") return { state: "clash", label: res.label, parts: [] };
  if (flags & F_RTR) return { state: "remote", label: res.label, parts: [] };
  try {
    const data = s.data(i);
    return { state: "ok", label: res.label, parts: decodeResolution(res, data, data.length, decodeMessage)! };
  } catch (e) {
    return { state: "failed", label: res.label, parts: [], text: (e as Error).message };
  }
}

function layoutFrame(s: FrameStore, fileId: number, i: number): LayoutOut {
  const flags = s.flags(i), data = s.data(i);
  const d = decodeFrame(s, fileId, i);
  const res = resolveFrame(fileId, s.ch(i), s.id(i), flags);
  const out: LayoutOut = { state: d.state, ch: s.ch(i), id: s.id(i), ext: (flags & F_EXT) !== 0, len: data.length, data: [...data], label: d.label, defs: [] };
  if (!res) return out;
  const parties = res.kind === "one" ? [res.party] : res.kind === "both" ? res.parties : res.clash.parties;
  for (const p of parties) {
    // Present signals: as decoded for this frame (multiplexing); for a clash nothing is decoded, so all are listed.
    let present: Map<string, DecodedSignal> | null = null;
    if (d.state === "ok") { try { present = new Map(decodeMessage(p.msg, data, data.length).map((x) => [x.name, x])); } catch { present = null; } }
    out.defs.push({
      dbName: p.dbName, line: p.msg.line, name: p.msg.name, longName: p.msg.longName, length: p.msg.length, sender: p.msg.sender, comment: p.msg.comment,
      frameFormat: p.msg.frameFormat, cycleTimeMs: p.msg.cycleTimeMs,
      signals: p.msg.signals.map((g) => ({
        name: g.name, longName: g.longName, line: g.line, startBit: g.startBit, length: g.length, byteOrder: g.byteOrder, signed: g.signed,
        valueType: g.valueType, factorText: g.factorText, offsetText: g.offsetText, unit: g.unit,
        mux: g.mux.selector ? (g.mux.when !== null ? `selector, selected by ${g.mux.when}` : "selector") : g.mux.when !== null ? `when the selector is ${g.mux.when}` : g.muxRanges ? "selected by ranges (SG_MUL_VAL_)" : "",
        bits: signalBits(g), present: present ? present.has(g.name) : true,
        value: present?.get(g.name),
      })),
    });
  }
  return out;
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
  // The name test looks each identifier up once per file and channel.
  const memo = new Map<number, boolean>();
  const text = filter.name ?? "";
  const nameTest: NameTest = (slot, id, flags, ch) => {
    const k = slot * SLOT_SPAN + idKey(ch, id, flags);
    let v = memo.get(k);
    if (v === undefined) memo.set(k, (v = nameMatches(resolveFrame(open[slot].fileId, ch, id, flags), text)));
    return v;
  };
  try { view = buildView(vf, filter, nameTest); } catch (e) { error = (e as Error).message; }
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
    return { r, slot, ev: true, t, ft: t - f.shift, dt, ch: e.ch, key: -1, id: 0, ext: false, type: null, dir: null, dlc: 0, len: 0, data: "", kind: e.kind, text: e.text + (e.t === null ? " (no time in the file; placed after the frame before it)" : ""), fields: null, msg: null, clash: false };
  }
  const flags = s.flags(i);
  const ej = s.errorEventOf.get(i);
  const ee = ej === undefined ? null : s.events[ej];
  const res = resolveFrame(c.fileIds[slot], s.ch(i), s.id(i), flags);
  return {
    r, slot, ev: false, t, ft: s.t(i), dt, ch: s.ch(i), key: rowKey(c.files, v, r), id: s.id(i), ext: (flags & F_EXT) !== 0,
    type: frameType(flags), dir: frameDir(flags), dlc: s.dlc(i), len: s.len(i), data: fmtBytes(s.data(i)), kind: ee ? ee.kind : "", text: ee ? ee.text : "", fields: ee?.fields ?? null,
    msg: res ? res.label : null, clash: res?.kind === "clash",
  };
}

function fixedRows(pos: number, expanded: Set<number>): FixedRow[] {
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
    const flags = s.flags(i);
    const res = resolveFrame(c.fileIds[slot], k.ch, k.id, flags);
    out.push({
      msg: res ? res.label : null, clash: res?.kind === "clash", sigs: expanded.has(key) ? decodeFrame(s, c.fileIds[slot], i) : undefined,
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
        void hashFile(f);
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
      channelsMaybeChanged();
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
      post({ type: "fixed", qid: m.qid, pos: m.pos, rows: fixedRows(m.pos, new Set(m.expanded ?? [])), at: m.pos >= 0 && m.pos < cur.view.n ? rowOut(m.pos) : null });
      break;
    case "find":
      if (!cur || cur.qid !== m.qid) break;
      post({ type: "found", qid: m.qid, row: findKey(cur.files, cur.view, m.from, m.dir, m.key) });
      break;
    case "findTime":
      if (!cur || cur.qid !== m.qid) break;
      post({ type: "found", qid: m.qid, row: Math.min(cur.view.n - 1, rowAtTime(cur.files, cur.view, m.t)) });
      break;
    case "decode":
    case "layout": {
      if (!cur || cur.qid !== m.qid || m.r < 0 || m.r >= cur.view.n) break;
      const slot = cur.view.file[m.r], i = cur.view.idx[m.r], s = cur.files[slot].store, fileId = cur.fileIds[slot];
      if (m.type === "decode") post({ type: "decoded", qid: m.qid, r: m.r, out: i < 0 ? { state: "error", label: null, parts: [] } : decodeFrame(s, fileId, i) });
      else if (i >= 0) post({ type: "layout", qid: m.qid, r: m.r, out: layoutFrame(s, fileId, i) });
      break;
    }
    case "dbAdd": {
      const d: OpenDb = { dbId: m.dbId, name: m.name, bytes: m.bytes, sha256: "", key: "", encoding: m.encoding, db: null, status: "reading", message: "" };
      dbs.set(m.dbId, d);
      post({ type: "db", summary: dbSummary(d) });
      sha256Hex(m.bytes).then((hex) => {
        if (dbs.get(m.dbId) !== d) return;
        d.sha256 = hex;
        d.key = dbKey(d.name, hex);
        parseInto(d);
        post({ type: "db", summary: dbSummary(d) });
        rebuildDbSet();
      }).catch((e) => { d.status = "error"; d.message = `The checksum could not be computed: ${(e as Error).message}`; post({ type: "db", summary: dbSummary(d) }); });
      break;
    }
    case "dbEncoding": {
      const d = dbs.get(m.dbId);
      if (!d || !d.key) break;
      d.encoding = m.encoding;
      parseInto(d);
      post({ type: "db", summary: dbSummary(d) });
      rebuildDbSet();
      break;
    }
    case "dbRemove":
      if (dbs.delete(m.dbId)) { post({ type: "dbRemoved", dbId: m.dbId }); rebuildDbSet(); }
      break;
    case "dbConfig":
      dbAssign = m.assign;
      dbChoices = m.choices;
      rebuildDbSet();
      break;
  }
};

post({ type: "formats", list: FORMATS.map((f) => ({ id: f.id, label: f.label })), budget: budget.limit });
