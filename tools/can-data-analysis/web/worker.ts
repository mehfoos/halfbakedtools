// The background worker: reads log files into frame stores (and, as it reads, gathers J1939 transport sessions and
// address claims, j1939log.ts), reads databases (DBC files and the visitor's J1939 Digital Annex), builds the trace's filtered
// views and answers the page's requests for rows. Signals are decoded here only for what the page asks to see: the
// rows on screen, an expanded row, the details of one frame, and the message name filter. Started by the page from memory (Vite "?worker&inline"), so the page's security policy binds it.
// It talks only to the page that started it, by postMessage; it has no route to the network.

import { FrameStore, Budget, readBlob, splitKey, idKey, DEFAULT_BUDGET } from "./store.ts";
import type { SkipKind } from "./store.ts";
import { FORMATS, formatById, detectFormat } from "./formats.ts";
import { F_EXT, F_ERR, F_RTR, F_FD } from "./frames.ts";
import type { FileInfo, FormatId } from "./frames.ts";
import {
  buildView, mergeShifts, rowTime, rowKey, findKey, rowAtTime, FixedTracker, changedBytes, frameType, frameDir,
  fmtBytes, SLOT_SPAN, isSess, sessOf,
} from "./trace.ts";
import type { FilterSpec, View, ViewFile, FrameType, Dir, NameTest } from "./trace.ts";
import { parseDbc } from "./dbc.ts";
import { decodeMessage } from "./decode.ts";
import { buildDbSet, dbKey, decodeResolution, nameMatches, signalBits, emptyChoices, proposeMode } from "./dbset.ts";
import type { Choices, DbRef, DbSet, DecodedPart, Resolution, Same, NameClash, MatchMode } from "./dbset.ts";
import type { Database, DbProblem, DecodedSignal } from "./dbtypes.ts";
import { Sha256, sha256Hex } from "./project.ts";
import { readDigitalAnnex } from "./annex.ts";
import type { AnnexResult } from "./annex.ts";
import { J1939Log } from "./j1939log.ts";
import { splitId, decodeName, decodeRequest, PGN_DM1, PGN_DM2, PGN_REQUEST, PGN_ADDRESS_CLAIM, PGN_TP_CM, PGN_TP_DT } from "./j1939.ts";
import { decodeDm } from "./dm.ts";
import { TP_BAM, TP_RTS, TP_CTS, TP_EOMA, TP_ABORT } from "./tp.ts";
import type { DmResult, J1939Name, TpSession } from "./j1939types.ts";
import type { StoredSession } from "./store.ts";

// ---------------------------------------------------------------- messages

export type ToWorker =
  | { type: "open"; fileId: number; file: File; format?: FormatId }
  | { type: "reread"; fileId: number; format: FormatId }
  | { type: "cancel"; fileId: number }
  | { type: "remove"; fileId: number }
  | { type: "budget"; bytes: number }
  /**
   * `j1939`: channels read as J1939 ("fileId:channel"), or all; their transport sessions get rows and their frames J1939
   * words. `hideTp`: leave out the TP.CM and TP.DT frames that belong to a session.
   */
  | { type: "view"; qid: number; fileIds: number[]; filter: FilterSpec; offsets: Record<number, number>; j1939: { all: boolean; chans: string[] }; hideTp: boolean }
  | { type: "rows"; qid: number; from: number; to: number }
  | { type: "fixed"; qid: number; pos: number; expanded: number[] }
  | { type: "find"; qid: number; from: number; dir: 1 | -1; key: number }
  | { type: "findTime"; qid: number; t: number }
  | { type: "dbAdd"; dbId: number; name: string; bytes: Uint8Array; encoding: string }
  | { type: "dbEncoding"; dbId: number; encoding: string }
  | { type: "dbRemove"; dbId: number }
  /**
   * Channel keys are "fileId:channel". A channel not in `assign` gets every database. `modes`: matching mode chosen
   * per channel (absent = automatic); `dbModes`: per channel, per database key, an override.
   */
  | { type: "dbConfig"; assign: Record<string, string[]>; choices: Choices; modes: Record<string, MatchMode>; dbModes: Record<string, Record<string, MatchMode>> }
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
  j1939: J1939Summary;
}

/** What the J1939 collector found in a file (shown for channels read as J1939). */
export interface J1939Summary {
  sessions: number;
  byStatus: [string, number][];
  /** TP.CM and TP.DT frames that belong to no session: the total and the first ORPHANS_SHOWN with the reason. */
  orphans: number;
  orphanList: { index: number; t: number; ch: number; reason: string }[];
  claims: { ch: number; sa: number; segs: { name: J1939Name; first: number; last: number; count: number }[] }[];
  claimsDropped: number;
  shortClaims: number;
  /** The file was read to its end (or as far as it was read): sessions still open were closed as incomplete. */
  ended: boolean;
}

const ORPHANS_SHOWN = 50;

/** A transport session for the page (its data as hex when complete). */
export interface SessOut {
  k: number; ch: number; sa: number; da: number; pgn: number; kind: "bam" | "rts"; size: number; packets: number;
  start: number; end: number; status: TpSession["status"]; note?: string; frames: number; data: string | null;
}

/** J1939 meaning of a frame or a reassembled message: DM1/DM2, a request, an address claim, a transport frame. */
export interface J1939Out {
  pgn: number;
  dm?: { which: 1 | 2; res: DmResult };
  /** The requested PGN, or null when the request has fewer than 3 data bytes. */
  request?: number | null;
  /** The claimed NAME, or null when the frame has fewer than 8 data bytes. */
  claim?: J1939Name | null;
  /** Words for a TP.CM or TP.DT frame. */
  tp?: string;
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
  /** A J1939 transport session row (`sess` holds it). */
  ss: boolean;
  sess?: SessOut;
  /** Short J1939 words for the row (DM1 fault count, requested PGN, address claim, TP.CM kind), on J1939 channels. */
  jn: string | null;
}

/** One frame decoded, for an expanded row. */
export interface DecodeOut {
  /**
   * none: no message; clash: waiting for a choice; remote: no data to decode; error: an error frame or event; ok;
   * incomplete: a transport session that did not complete (never decoded).
   */
  state: "none" | "clash" | "remote" | "error" | "ok" | "failed" | "incomplete";
  label: string | null;
  parts: DecodedPart[];
  /** Words for "failed". */
  text?: string;
  /** J1939 meaning (J1939 channels only). */
  j?: J1939Out;
  /** For a transport session row: the session and its member frames. */
  sess?: SessOut & { members: { t: number; id: number; data: string; what: string }[] };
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
  /** "annex": the visitor's J1939 Digital Annex (.xlsx); else a DBC file. */
  kind: "dbc" | "annex";
  annex?: AnnexSummary;
}

export interface AnnexSummary {
  sheet: string;
  headerRow: number;
  columns: [string, string][];
  pgns: number;
  /** PGNs with at least one decodable SPN. */
  pgnsWithSignals: number;
  spns: number;
  /** Every SPN (or row) that cannot be decoded, with its sheet row and the reason. */
  notDecodable: { row: number; pgn: number | null; spn: number | null; reason: string }[];
}

export interface GroupReport {
  key: string;
  dbs: { key: string; name: string; mode: MatchMode }[];
  mode: MatchMode;
  channels: string[];
  identical: Same[];
  different: {
    key: string; kind: "id" | "sa"; id: number; ext: boolean; pgn: number | null;
    parties: { pid: string; dbName: string; name: string; line: number; signals: number; length: number; id: number; ext: boolean; mode: MatchMode }[];
    choice: string | null; state: string;
  }[];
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

/** The matching mode in force on a channel and why. */
export interface ChanReport {
  key: string;
  mode: MatchMode;
  /** True when the visitor has not chosen a mode: the proposed one (or whole identifier) applies. */
  auto: boolean;
  /** Why PGN matching is proposed, when it is. */
  why: string | null;
  /** Mode in force for each database on the channel (overrides and the Annex's PGN mode included). */
  dbModes: Record<string, MatchMode>;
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
  | { type: "dbset"; groups: GroupReport[]; unresolved: number; chans: ChanReport[] }
  | { type: "hash"; fileId: number; sha256: string }
  | { type: "decoded"; qid: number; r: number; out: DecodeOut }
  | { type: "layout"; qid: number; r: number; out: LayoutOut };

// ---------------------------------------------------------------- state

interface OpenFile {
  fileId: number;
  file: File;
  store: FrameStore;
  jlog: J1939Log;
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
let cur: { qid: number; fileIds: number[]; files: ViewFile[]; view: View; tracker: FixedTracker | null; isJ: (fileId: number, ch: number) => boolean } | null = null;

interface OpenDb {
  dbId: number; name: string; bytes: Uint8Array; sha256: string; key: string; encoding: string; db: Database | null; status: DbSummary["status"]; message: string;
  kind: "dbc" | "annex"; annex: AnnexResult | null;
}
const dbs = new Map<number, OpenDb>();
let dbAssign: Record<string, string[]> = {};
let dbChoices: Choices = emptyChoices();
let userModes: Record<string, MatchMode> = {};
let userDbModes: Record<string, Record<string, MatchMode>> = {};
let dbset: DbSet | null = null;
let dbChannels = "";

/** A new frame store with the J1939 collector listening to it. */
function newStore(): { store: FrameStore; jlog: J1939Log } {
  const store = new FrameStore({ budget });
  const jlog = new J1939Log(store);
  store.tap = (i, t, ch, id, flags, data, off, len) => jlog.frame(i, t, ch, id, flags, data, off, len);
  return { store, jlog };
}

function j1939Summary(f: OpenFile): J1939Summary {
  const j = f.jlog;
  const orphans = j.orphans();
  const s = f.store;
  return {
    sessions: j.sessions, byStatus: [...j.byStatus], orphans: orphans.length,
    orphanList: orphans.slice(0, ORPHANS_SHOWN).map((o) => ({ index: o.index, t: o.index < s.count ? s.t(o.index) : 0, ch: o.index < s.count ? s.ch(o.index) : 0, reason: o.reason })),
    claims: [...j.claims.values()].sort((a, b) => a.ch - b.ch || a.sa - b.sa).map((c) => ({ ch: c.ch, sa: c.sa, segs: c.segs.map((g) => ({ ...g })) })),
    claimsDropped: j.segsDropped, shortClaims: j.shortClaims, ended: j.ended,
  };
}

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
    j1939: j1939Summary(f),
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
    f.jlog.end();
    f.status = out;
    if (out === "cancelled") f.message = "Reading was cancelled. The frames read so far are shown.";
  } catch (e) {
    if (f.store !== store || !files.has(f.fileId)) return;
    f.jlog.end();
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
  const out: DbSummary = {
    dbId: d.dbId, name: d.name, size: d.bytes.length, key: d.key, sha256: d.sha256, encoding: d.encoding, status: d.status, message: d.message,
    messages: db ? db.messages.length : 0, signals: db ? db.messages.reduce((n, m) => n + m.signals.length, 0) : 0, nodes: db ? db.nodes.length : 0,
    problems: db && d.kind === "dbc" ? db.problems : [], kind: d.kind,
  };
  const a = d.annex;
  if (a) {
    // annex.ts pushes each not-decodable entry and its problem (with the sheet row) together, so they line up.
    out.annex = {
      sheet: a.sheet, headerRow: a.headerRow, columns: a.columns, pgns: a.db.messages.length,
      pgnsWithSignals: a.db.messages.filter((m) => m.signals.length > 0).length, spns: out.signals,
      notDecodable: a.notDecodable.map((x, k) => ({ row: a.db.problems[k]?.line ?? 0, ...x })),
    };
  }
  return out;
}

/** A Digital Annex is recognised by its name (.xlsx, .xls) or its first bytes (a zip package or an old Excel file). */
function isAnnex(name: string, b: Uint8Array): boolean {
  if (/\.xlsx?$/i.test(name)) return true;
  if (b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4) return true;
  return b.length >= 8 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;
}

function parseInto(d: OpenDb): void {
  if (d.kind === "annex") {
    try {
      d.annex = readDigitalAnnex(d.bytes, d.name);
      d.db = d.annex.db;
      d.status = "done";
      d.message = "";
    } catch (e) {
      d.db = null;
      d.annex = null;
      d.status = "error";
      d.message = `The file could not be read as a J1939 Digital Annex: ${(e as Error).message}`;
    }
    return;
  }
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
  const refs: DbRef[] = [...dbs.values()].filter((d) => d.db && d.key).map((d) => ({ key: d.key, name: d.name, sha256: d.sha256, db: d.db!, pgnOnly: d.kind === "annex" }));
  const chans = channelKeys();
  dbChannels = chans.join(",");
  // The mode of each channel: the visitor's choice, else PGN when a database on it proposes it, else whole identifier.
  const auto = new Map<string, { mode: MatchMode; why: string } | null>();
  for (const c of chans) {
    const wanted = dbAssign[c] ? new Set(dbAssign[c]) : null;
    auto.set(c, proposeMode(refs.filter((r) => !wanted || wanted.has(r.key))));
  }
  const modeOf = (c: string): MatchMode => userModes[c] ?? auto.get(c)?.mode ?? "id";
  dbset = refs.length ? buildDbSet(refs, chans, dbAssign, dbChoices, modeOf, (c, k) => userDbModes[c]?.[k]) : null;
  const names = new Map(refs.map((r) => [r.key, r.name]));
  const groups: GroupReport[] = (dbset?.groups ?? []).map((g) => ({
    key: g.key, mode: g.mode, dbs: g.dbs.map((k) => ({ key: k, name: names.get(k) ?? k, mode: g.modes[k] })), channels: g.channels, identical: g.identical, names: g.names,
    unresolved: g.unresolved, priority: g.priority,
    different: g.different.map((c) => {
      const res = c.res;
      const ch = dbChoices.messages[c.key];
      return {
        key: c.key, kind: c.kind, id: c.id, ext: c.ext, pgn: c.pgn, choice: ch ? ("pick" in ch ? ch.pick : "both" in ch ? "both" : "bySa") : null,
        state: res.kind === "clash" ? "waiting" : res.kind === "both" ? "both" : res.by === "priority" ? `priority: ${res.party.dbName}` : `chosen: ${res.party.dbName}`,
        parties: c.parties.map((p) => ({ pid: p.pid, dbName: p.dbName, name: p.msg.name, line: p.msg.line, signals: p.msg.signals.length, length: p.msg.length, id: p.msg.id, ext: p.msg.ext, mode: p.mode })),
      };
    }),
  }));
  const chanReports: ChanReport[] = chans.map((c) => ({
    key: c, mode: modeOf(c), auto: userModes[c] === undefined, why: auto.get(c)?.why ?? null, dbModes: dbset?.byChannel.get(c)?.modes ?? {},
  }));
  post({ type: "dbset", groups, unresolved: dbset?.unresolved ?? 0, chans: chanReports });
}

/** Called when a file's channels may have grown: the set is rebuilt only when the list of channels changed. */
function channelsMaybeChanged(): void {
  if (channelKeys().join(",") !== dbChannels) rebuildDbSet();
}

function resolveFrame(fileId: number, ch: number, id: number, flags: number): Resolution | null {
  if (!dbset || flags & F_ERR) return null;
  return dbset.resolve(`${fileId}:${ch}`, id, (flags & F_EXT) !== 0);
}

function hex2(b: number): string { return (b < 16 ? "0" : "") + b.toString(16).toUpperCase(); }
const pgnText = (p: number) => `${p} (0x${p.toString(16).toUpperCase().padStart(4, "0")})`;

/** The J1939 meaning of a PGN's bytes: DM1/DM2, request, address claim, TP.CM / TP.DT words. Null for others. */
function j1939Of(pgn: number, data: Uint8Array, len: number): J1939Out | null {
  if (pgn === PGN_DM1 || pgn === PGN_DM2) {
    const res = decodeDm(data, len);
    if (pgn === PGN_DM2 && res.note) res.note = dmNote(2, res.note);
    return { pgn, dm: { which: pgn === PGN_DM1 ? 1 : 2, res } };
  }
  if (pgn === PGN_REQUEST) return { pgn, request: decodeRequest(data, len) };
  if (pgn === PGN_ADDRESS_CLAIM) return { pgn, claim: len >= 8 ? decodeName(data, 0) : null };
  if (pgn === PGN_TP_CM) {
    if (len < 1) return { pgn, tp: "TP.CM with no data" };
    const c = data[0];
    const words = c === TP_BAM ? "broadcast announce (BAM)" : c === TP_RTS ? "request to send (RTS)" : c === TP_CTS ? "clear to send (CTS; control byte 17 not confirmed by the sources)"
      : c === TP_EOMA ? "end-of-message acknowledgement" : c === TP_ABORT ? "connection abort" : `control byte ${c}`;
    const what = (c === TP_BAM || c === TP_RTS) && len >= 8 ? `, ${data[1] | (data[2] << 8)} bytes in ${data[3]} packets, PGN ${pgnText(data[5] | (data[6] << 8) | (data[7] << 16))}` : "";
    return { pgn, tp: `TP.CM ${words}${what}` };
  }
  if (pgn === PGN_TP_DT) return { pgn, tp: len >= 1 ? `TP.DT packet ${data[0]}` : "TP.DT with no data" };
  return null;
}

/** "no active fault codes" is the module's words; for DM2 the page says "no previously active fault codes". */
function dmNote(which: 1 | 2, note: string): string {
  return which === 2 ? note.replace("no active fault codes", "no previously active fault codes") : note;
}

/** Short words for the trace's message column. */
function jWords(j: J1939Out): string {
  if (j.dm) {
    const n = j.dm.res.dtcs.length;
    return `DM${j.dm.which}: ${n ? `${n} fault code${n > 1 ? "s" : ""}` : j.dm.res.note ?? ""}`;
  }
  if (j.request !== undefined) return j.request === null ? "request with fewer than 3 data bytes" : `request for PGN ${pgnText(j.request)}`;
  if (j.claim !== undefined) return j.claim ? `address claim, NAME ${j.claim.hex}` : "address claim with fewer than 8 data bytes";
  return j.tp ?? "";
}

function isJ1939Frame(fileId: number, ch: number, flags: number): boolean {
  return !!cur && (flags & F_EXT) !== 0 && !(flags & (F_ERR | F_RTR | F_FD)) && cur.isJ(fileId, ch);
}

function decodeFrame(s: FrameStore, fileId: number, i: number): DecodeOut {
  const flags = s.flags(i);
  if (flags & F_ERR) return { state: "error", label: null, parts: [] };
  const data = s.data(i);
  const j = isJ1939Frame(fileId, s.ch(i), flags) ? j1939Of(splitId(s.id(i)).pgn, data, data.length) : null;
  const res = resolveFrame(fileId, s.ch(i), s.id(i), flags);
  const out = (o: DecodeOut): DecodeOut => (j ? { ...o, j } : o);
  if (!res) return out({ state: "none", label: null, parts: [] });
  if (res.kind === "clash") return out({ state: "clash", label: res.label, parts: [] });
  if (flags & F_RTR) return { state: "remote", label: res.label, parts: [] };
  try {
    return out({ state: "ok", label: res.label, parts: decodeResolution(res, data, data.length, decodeMessage)! });
  } catch (e) {
    return out({ state: "failed", label: res.label, parts: [], text: (e as Error).message });
  }
}

function sessOut(x: StoredSession, k: number): SessOut {
  const o: SessOut = {
    k, ch: x.ch, sa: x.sa, da: x.da, pgn: x.pgn, kind: x.kind, size: x.size, packets: x.packets, start: x.start, end: x.end, status: x.status,
    frames: x.frames.length, data: x.data ? fmtBytes(x.data) : null,
  };
  if (x.note) o.note = x.note;
  return o;
}

/** The message a session carries, looked up with its PGN, source and (PDU1) destination; no priority. */
function resolveSession(fileId: number, x: StoredSession): Resolution | null {
  if (!dbset) return null;
  const pdu1 = ((x.pgn >>> 8) & 0xff) < 240;
  return dbset.resolveFields(`${fileId}:${x.ch}`, { ext: true, id: 0, prio: null, pgn: x.pgn, sa: x.sa, da: pdu1 ? x.da : null });
}

function decodeSession(s: FrameStore, fileId: number, k: number): DecodeOut {
  const x = s.sessions[k];
  const members = x.frames.map((i) => {
    const d = s.data(i);
    const j = j1939Of(splitId(s.id(i)).pgn, d, d.length);
    return { t: s.t(i), id: s.id(i), data: fmtBytes(d), what: j?.tp ?? "" };
  });
  const sess = { ...sessOut(x, k), members };
  const res = resolveSession(fileId, x);
  const label = res ? res.label : null;
  if (x.status !== "complete" || !x.data) return { state: "incomplete", label, parts: [], sess };
  const j = j1939Of(x.pgn, x.data, x.data.length);
  const base = { label, sess, ...(j ? { j } : {}) };
  if (!res) return { state: "none", parts: [], ...base };
  if (res.kind === "clash") return { state: "clash", parts: [], ...base };
  try {
    return { state: "ok", parts: decodeResolution(res, x.data, x.data.length, decodeMessage)!, ...base };
  } catch (e) {
    return { state: "failed", parts: [], text: (e as Error).message, ...base };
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
function setView(qid: number, fileIds: number[], filter: FilterSpec, offsets: Record<number, number>, j1939: { all: boolean; chans: string[] }, hideTp: boolean): void {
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
  const jset = new Set(j1939.chans);
  const isJ = (fileId: number, ch: number) => j1939.all || jset.has(`${fileId}:${ch}`);
  const sessName = (slot: number, k: number) => nameMatches(resolveSession(open[slot].fileId, open[slot].store.sessions[k]), text);
  // The view's J1939 test must be in place before the rows are built (decodeFrame and rowOut use it too).
  cur = { qid, fileIds: open.map((f) => f.fileId), files: vf, view, tracker: null, isJ };
  try { view = buildView(vf, filter, nameTest, { j1939: (slot, ch) => isJ(open[slot].fileId, ch), hideTp, sessName }); } catch (e) { error = (e as Error).message; }
  cur.view = view;
  post({
    type: "view", qid, n: view.n, byStart: open.length > 1 && byStart, error,
    slots: open.map((f, k) => ({ fileId: f.fileId, startMs: f.store.fileInfo?.start?.ms ?? null, utc: f.store.fileInfo?.start?.utc ?? false, offsetNs: offNs[k] })),
  });
}

function rowOut(r: number): RowOut {
  const c = cur!, v = c.view, slot = v.file[r], f = c.files[slot], s = f.store, i = v.idx[r];
  const t = rowTime(c.files, v, r);
  const dt = r > 0 ? t - rowTime(c.files, v, r - 1) : null;
  if (isSess(i)) {
    const k = sessOf(i), x = s.sessions[k];
    const res = resolveSession(c.fileIds[slot], x);
    const j = x.status === "complete" && x.data ? j1939Of(x.pgn, x.data, x.data.length) : null;
    return {
      r, slot, ev: false, ss: true, sess: sessOut(x, k), t, ft: x.end, dt, ch: x.ch, key: -1, id: 0, ext: true, type: null, dir: frameDir(s.flags(x.after)), dlc: -1, len: x.size,
      data: x.data ? fmtBytes(x.data.subarray(0, 64)) + (x.data.length > 64 ? " …" : "") : "", kind: "session", text: "", fields: null,
      msg: res ? res.label : null, clash: res?.kind === "clash", jn: j ? jWords(j) : null,
    };
  }
  if (i < 0) {
    const e = s.events[-1 - i];
    return { r, slot, ev: true, ss: false, t, ft: t - f.shift, dt, ch: e.ch, key: -1, id: 0, ext: false, type: null, dir: null, dlc: 0, len: 0, data: "", kind: e.kind, text: e.text + (e.t === null ? " (no time in the file; placed after the frame before it)" : ""), fields: null, msg: null, clash: false, jn: null };
  }
  const flags = s.flags(i);
  const ej = s.errorEventOf.get(i);
  const ee = ej === undefined ? null : s.events[ej];
  const res = resolveFrame(c.fileIds[slot], s.ch(i), s.id(i), flags);
  let jn: string | null = null;
  if (isJ1939Frame(c.fileIds[slot], s.ch(i), flags)) {
    const d = s.data(i);
    const j = j1939Of(splitId(s.id(i)).pgn, d, d.length);
    if (j) jn = jWords(j);
  }
  return {
    r, slot, ev: false, ss: false, t, ft: s.t(i), dt, ch: s.ch(i), key: rowKey(c.files, v, r), id: s.id(i), ext: (flags & F_EXT) !== 0,
    type: frameType(flags), dir: frameDir(flags), dlc: s.dlc(i), len: s.len(i), data: fmtBytes(s.data(i)), kind: ee ? ee.kind : "", text: ee ? ee.text : "", fields: ee?.fields ?? null,
    msg: res ? res.label : null, clash: res?.kind === "clash", jn,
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
      const f: OpenFile = { fileId: m.fileId, file: m.file, ...newStore(), format: null, detected, status: "reading", message: "", bytesRead: 0, cancel: false, lastSent: 0 };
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
      Object.assign(f, newStore());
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
      setView(m.qid, m.fileIds, m.filter, m.offsets, m.j1939 ?? { all: false, chans: [] }, !!m.hideTp);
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
      if (m.type === "decode") post({ type: "decoded", qid: m.qid, r: m.r, out: isSess(i) ? decodeSession(s, fileId, sessOf(i)) : i < 0 ? { state: "error", label: null, parts: [] } : decodeFrame(s, fileId, i) });
      else if (i >= 0) post({ type: "layout", qid: m.qid, r: m.r, out: layoutFrame(s, fileId, i) });
      break;
    }
    case "dbAdd": {
      const annex = isAnnex(m.name, m.bytes);
      const d: OpenDb = { dbId: m.dbId, name: m.name, bytes: m.bytes, sha256: "", key: "", encoding: annex ? "utf-8" : m.encoding, db: null, status: "reading", message: "", kind: annex ? "annex" : "dbc", annex: null };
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
      if (!d || !d.key || d.kind === "annex") break;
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
      userModes = m.modes ?? {};
      userDbModes = m.dbModes ?? {};
      rebuildDbSet();
      break;
  }
};

post({ type: "formats", list: FORMATS.map((f) => ({ id: f.id, label: f.label })), budget: budget.limit });
