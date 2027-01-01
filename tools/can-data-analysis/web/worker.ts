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
  buildView, mergeShifts, rowTime, rowKey, findKey, FixedTracker, changedBytes, frameType, frameDir,
  fmtBytes, fmtId, fmtPhys, idPgn, idDa, SLOT_SPAN, isSess, sessOf, View,
} from "./trace.ts";
import type { FilterSpec, ViewFile, FrameType, Dir, NameTest } from "./trace.ts";
import { parseDbc } from "./dbc.ts";
import { decodeMessage } from "./decode.ts";
import { buildDbSet, dbKey, decodeResolution, nameMatches, signalBits, emptyChoices, proposeMode } from "./dbset.ts";
import type { Choices, DbRef, DbSet, DecodedPart, Resolution, Same, NameClash, MatchMode } from "./dbset.ts";
import type { Database, DbProblem, DecodedSignal } from "./dbtypes.ts";
import { Sha256, sha256Hex } from "./project.ts";
import { readDigitalAnnex } from "./annex.ts";
import { writeDbcReport, encodeDbc, reportText } from "./dbc-write.ts";
import type { DbcEncoding, DbcReport } from "./dbc-write.ts";
import type { AnnexResult } from "./annex.ts";
import { J1939Log } from "./j1939log.ts";
import { splitId, decodeName, decodeRequest, requestNote, PGN_DM1, PGN_DM2, PGN_REQUEST, PGN_ADDRESS_CLAIM, PGN_TP_CM, PGN_TP_DT } from "./j1939.ts";
import { decodeDm } from "./dm.ts";
import { TP_BAM, TP_RTS, TP_CTS, TP_EOMA, TP_ABORT } from "./tp.ts";
import type { DmResult, J1939Name, TpSession } from "./j1939types.ts";
import type { StoredSession } from "./store.ts";
import { catalogue, decodeSeriesSteps, sessionFields, refKey } from "./signals.ts";
import type { Catalogue, SigRef, SeriesOut, SignalFile } from "./signals.ts";
import { buildPyramid, PYRAMID_FROM } from "./plot-decimate.ts";
import type { Pyramid } from "./plot-decimate.ts";
import { convertLog, outputStart } from "./convert.ts";
import type { ConvertSpec, ConvertResult } from "./convert.ts";
import { diagnoseSteps } from "./diag.ts";
import type { FileDiag } from "./diag.ts";
import { overviewSteps } from "./overview.ts";
import type { FileOverview } from "./overview.ts";
import { spnNames } from "./faulttext.ts";
import type { SpnName } from "./faulttext.ts";
import { WRITERS } from "./writers.ts";
import {
  groupByMessage, ownTables, commonTable, addTextColumns, planExport, aboutRows, writeCsvZip, writeXlsx,
} from "./export.ts";
import type { ExportPlan, ExportTable, TimeSpec, ExportMeta } from "./export.ts";
import type { FillMethod } from "./resample.ts";
import type { Series } from "./series.ts";
import { TOOL_VERSION } from "./version.ts";
import { compileSearch, searchRange, EVENT_WORD } from "./search.ts";
import type { CompiledSearch, SearchSpec } from "./search.ts";
import { lastAtOrBefore } from "./goto.ts";
import { Resolver, compileList, evaluateCalcs, decodedNeeds, calcNeeds, calcMessage, isCalcRef, targetText } from "./calc.ts";
import type { CalcDef, CalcError, CalcOut, Compiled, Decoded } from "./calc.ts";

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
  /** Go to a time (ns on the view's time line): the last row at or before it. */
  | { type: "goto"; qid: number; t: number }
  /**
   * Search the view from row `from` (exclusive) in direction `dir`; -1 or n = from the first or the last row. With
   * `count`, every row of the view is tested and the matches counted.
   */
  | { type: "search"; job: number; qid: number; spec: SearchSpec; from: number; dir: 1 | -1; count: boolean }
  | { type: "searchCancel"; job: number }
  | { type: "dbAdd"; dbId: number; name: string; bytes: Uint8Array; encoding: string }
  | { type: "dbEncoding"; dbId: number; encoding: string }
  | { type: "dbRemove"; dbId: number }
  /** "Save as DBC": writes the database (a DBC file or a Digital Annex) as DBC text in the chosen encoding. */
  | { type: "dbcWrite"; job: number; dbId: number; encoding: DbcEncoding }
  /**
   * Channel keys are "fileId:channel". A channel not in `assign` gets every database. `modes`: matching mode chosen
   * per channel (absent = automatic); `dbModes`: per channel, per database key, an override.
   */
  | { type: "dbConfig"; assign: Record<string, string[]>; choices: Choices; modes: Record<string, MatchMode>; dbModes: Record<string, Record<string, MatchMode>> }
  | { type: "decode"; qid: number; r: number }
  | { type: "layout"; qid: number; r: number }
  /** "Start every file at zero": from now on, several files are placed by their own time zeros, not their start times. */
  | { type: "ownZero"; on: boolean }
  /** Plots, Convert and Diagnostics place every open file on one time line; `offsets`: seconds typed per file id. */
  | { type: "catalogue"; qid: number; offsets: Record<number, number> }
  | { type: "series"; qid: number; refs: SigRef[]; offsets: Record<number, number> }
  /** The calculated signals (calc.ts), whenever the page's list changes. */
  | { type: "calcDefs"; defs: CalcDef[] }
  /** Works out one definition (new or edited; the others as sent with calcDefs) for the page's preview. */
  | { type: "calcTest"; qid: number; def: CalcDef; replaces: string | null; offsets: Record<number, number> }
  | { type: "convert"; job: number; fileIds: number[]; spec: ConvertSpec; offsets: Record<number, number> }
  | { type: "exportPlan"; job: number; refs: SigRef[]; spec: SigExportSpec; offsets: Record<number, number> }
  | { type: "export"; job: number; refs: SigRef[]; spec: SigExportSpec; offsets: Record<number, number>; exportedAt: string }
  | { type: "cancelJob"; job: number }
  /** Stops the long tasks of this kind that wait or run; `tell`: the visitor asked, so each is answered as cancelled. */
  | { type: "stop"; kind: TaskKind; tell: boolean }
  | { type: "diag"; qid: number; fileIds: number[]; offsets: Record<number, number>; j1939: { all: boolean; chans: string[] }; opts: DiagRequest }
  /** The Overview tab: answered twice, first with what the files hold, then again with the Diagnostics results (`opts`). */
  | { type: "overview"; qid: number; fileIds: number[]; offsets: Record<number, number>; j1939: { all: boolean; chans: string[] }; opts: DiagRequest };

/** Work that can take long on a large log; done one at a time, with "busy" messages while it runs. */
export type TaskKind = "series" | "calcTest" | "diag" | "overview";

/** Signal export settings (export.ts does the work). */
export interface SigExportSpec {
  format: "csv" | "xlsx";
  layout: "own" | "common";
  /** Common time base: every instant a chosen signal has a sample, or a fixed step in seconds. */
  base: { kind: "updates" } | { kind: "step"; stepS: number };
  fill: FillMethod;
  /** Maximum age in seconds, or null: none. */
  maxAgeS: number | null;
  time: "seconds" | "datetime";
  tooManyRows: "split" | "stop";
  textColumns: boolean;
}

export interface DiagRequest {
  dm1GapS: number;
  cycleMultiple: number;
  /** The user's gap threshold in seconds, or null. */
  gapS: number | null;
  userOverCycle: boolean;
  /** Bit rate in bit/s, or null. */
  bitRate: number | null;
}

/** How each calculated signal compiled against the open files and databases. */
export interface CalcStatus { name: string; error: CalcError | null; trigger: string; inputs: string[] }

/** The preview of one calculated signal: its first values, how many samples, how many NA and why. */
export interface CalcTestOut {
  name: string;
  error: CalcError | null;
  note?: string;
  trigger: string;
  inputs: string[];
  n: number;
  na: [number, number][];
  /** The first samples as [t ns, value (NaN = NA), NA reason]; then the first ones with a value, if those were all NA. */
  first: [number, number, number][];
  firstKnown: [number, number][];
  min: number | null;
  max: number | null;
  ms: number;
  timeline: Timeline;
}

/** The shared time line of Plots, Convert and Diagnostics: what its 0 ns is as a calendar time. */
export interface Timeline {
  /** Calendar time of 0 ns (wall clock read as UTC, as FileInfo.start.ms), or null when not known. */
  zeroMs: number | null;
  utc: boolean;
  byStart: boolean;
  /** Each file counts from its own time zero because the visitor chose it. */
  ownZero: boolean;
  files: { fileId: number; name: string; shift: number }[];
}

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
  /** Chunks of frames whose data bytes are not kept in memory, and all chunks: those bytes are read from the file when needed. */
  gone: number;
  chunks: number;
  /** Stopped by the memory budget: about how large the budget must be for the whole file (with the files open now). */
  needBytes: number | null;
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
  defs: { dbName: string; /** Names the definition (Party.pid). */ pid: string; line: number; name: string; longName?: string; length: number; sender: string; comment?: string; frameFormat?: string; cycleTimeMs?: number; signals: LayoutSignal[] }[];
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
  /** `ms`: how long it took to build. `tLast`: time of the view's last row (ns on its time line), null when it has none. */
  | { type: "view"; qid: number; n: number; ms: number; byStart: boolean; slots: { fileId: number; startMs: number | null; utc: boolean; offsetNs: number }[]; tLast: number | null; error?: string }
  | { type: "rows"; qid: number; from: number; rows: RowOut[] }
  | { type: "fixed"; qid: number; pos: number; rows: FixedRow[]; at: RowOut | null }
  | { type: "found"; qid: number; row: number }
  /** The last row at or before the time asked (-1: before the first row), its time, and the view's first and last times. */
  | { type: "gotoRow"; qid: number; row: number; t: number | null; first: number | null; last: number | null }
  | { type: "searchProgress"; job: number; done: number; total: number }
  /**
   * A search's answer: the row found (-1 = none) with its identifier key (-1 = not a frame), time and where it matched
   * (words); for a count, the number of rows that match. `error`: it could not run, or was cancelled.
   */
  | { type: "searched"; job: number; qid: number; row: number; key: number; t: number | null; where: string; count: number | null; scanned: number; error?: string }
  | { type: "db"; summary: DbSummary }
  | { type: "dbRemoved"; dbId: number }
  | { type: "dbcWritten"; job: number; dbId: number; blob: Blob | null; name: string; report: DbcReport | null; text: string; error?: string }
  | { type: "dbset"; groups: GroupReport[]; unresolved: number; chans: ChanReport[] }
  | { type: "hash"; fileId: number; sha256: string }
  | { type: "decoded"; qid: number; r: number; out: DecodeOut }
  | { type: "layout"; qid: number; r: number; out: LayoutOut }
  | { type: "catalogue"; qid: number; cat: Catalogue; timeline: Timeline; calc: CalcStatus[] }
  | { type: "calcTest"; qid: number; out: CalcTestOut }
  | { type: "series"; qid: number; out: (SeriesOut & { pyr: Pyramid | null })[]; timeline: Timeline }
  | { type: "progress"; job: number; done: number; total: number }
  /** A long task runs: frames gone through; `total` 0 when it has ended. `again`: data bytes are being read from the file again. */
  | { type: "busy"; kind: TaskKind; done: number; total: number; again: boolean }
  /** Something asked for could not be given (a file can no longer be read). */
  | { type: "failed"; text: string }
  | { type: "converted"; job: number; blob: Blob | null; name: string; result: (ConvertResult & { format: string }) | null; error?: string }
  | { type: "exportPlan"; job: number; plan: ExportPlan | null; signals: number; skipped: string[]; error?: string }
  | { type: "exported"; job: number; blob: Blob | null; name: string; plan: ExportPlan | null; skipped: string[]; error?: string }
  | { type: "diag"; qid: number; files: FileDiag[]; spn: [number, SpnName[]][]; timeline: Timeline; error?: string }
  /** `diag`: null in the first answer, while the checks still run. */
  | { type: "overview"; qid: number; files: FileOverview[]; diag: FileDiag[] | null; error?: string };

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
  /** SHA-256 in hex once computed (for the record that goes with exports), else "". */
  sha256: string;
  /** Waiting for the files before it to be read. */
  queued: boolean;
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

/** About the budget a file needs that did not fit: what its frames take without their data bytes, for the whole file. */
function budgetFor(f: OpenFile): number | null {
  const s = f.store;
  if (!s.full || !f.bytesRead) return null;
  let data = 0;
  for (const c of s.chunks) data += c.data.length;
  const rest = (s.bytes - data) * Math.max(0, f.file.size / f.bytesRead - 1);
  // One part in ten more, as the rest of the file may hold shorter frames, and room for some data bytes.
  return Math.ceil((budget.used + rest * 1.1 + (64 << 20)) / (64 << 20)) * (64 << 20);
}

function summary(f: OpenFile): FileSummary {
  const s = f.store;
  return {
    fileId: f.fileId, name: f.file.name, size: f.file.size, bytesRead: f.bytesRead, status: f.status, message: f.message,
    format: f.format, detected: f.detected, info: s.fileInfo, frames: s.count,
    tMin: Number.isFinite(s.tMin) ? s.tMin : null, tMax: Number.isFinite(s.tMax) ? s.tMax : null,
    channels: [...s.channels].sort((a, b) => a - b), events: [...s.eventCounts], skippedTotal: s.skippedTotal,
    skips: [...s.skips.values()].map((k) => ({ ...k, samples: k.samples.slice() })), identifiers: s.ids.size,
    backwards: s.backwards, errorFrames: [...s.ids.values()].reduce((n, x) => n + (x.err ? x.count : 0), 0), stoppedAt: s.stoppedAt, bytes: s.bytes,
    gone: s.goneChunks, chunks: s.chunks.length, needBytes: budgetFor(f),
    j1939: j1939Summary(f),
  };
}

function send(f: OpenFile): void {
  f.lastSent = Date.now();
  post({ type: "file", summary: summary(f), budgetUsed: budget.used, budgetLimit: budget.limit });
  channelsMaybeChanged();
}

/** Part of a file at once: only a worker has this. */
declare class FileReaderSync { readAsArrayBuffer(b: Blob): ArrayBuffer }

// Files are read one after another, in the order opened: the first is ready soonest, and only one chunk fills at a
// time. Checksums are worked out once nothing waits to be read.
let reading: Promise<void> = Promise.resolve();
let waiting = 0;
const toHash: OpenFile[] = [];
function queueRead(f: OpenFile): void {
  const store = f.store;
  f.queued = true;
  if (waiting > 0 && f.format) { f.status = "reading"; f.message = "Waiting for the files before it to be read."; send(f); }
  waiting++;
  reading = reading.then(async () => {
    try {
      // Skipped when it was closed, cancelled or asked to be read another way (queued again) while it waited.
      if (files.get(f.fileId) === f && f.store === store && f.queued) { f.queued = false; await read(f); }
    } finally { waiting--; }
    if (!f.sha256 && !toHash.includes(f)) toHash.push(f);
    while (waiting === 0 && toHash.length) await hashFile(toHash.shift()!);
  });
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
      readAgain: (from, to) => new Uint8Array(new FileReaderSync().readAsArrayBuffer(f.file.slice(from, to))),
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
    if (!files.has(f.fileId)) return;
    if (f.file.size <= 64 * 1024 * 1024) hex = await sha256Hex(new Uint8Array(await f.file.arrayBuffer()));
    else {
      const h = new Sha256();
      for (let p = 0; p < f.file.size; p += 4 << 20) {
        // Another file waits to be read: that comes first, and this checksum starts over later.
        if (waiting > 0) { toHash.push(f); return; }
        if (!files.has(f.fileId)) return;
        h.update(new Uint8Array(await f.file.slice(p, Math.min(f.file.size, p + (4 << 20))).arrayBuffer()));
      }
      hex = h.hex();
    }
    if (files.has(f.fileId)) { f.sha256 = hex; post({ type: "hash", fileId: f.fileId, sha256: hex }); }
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
    const which = pgn === PGN_DM1 ? 1 : 2;
    return { pgn, dm: { which, res: decodeDm(data, len, which) } };
  }
  if (pgn === PGN_REQUEST) return { pgn, request: decodeRequest(data, len) };
  if (pgn === PGN_ADDRESS_CLAIM) return { pgn, claim: len >= 8 ? decodeName(data, 0) : null };
  if (pgn === PGN_TP_CM) {
    if (len < 1) return { pgn, tp: "TP.CM with no data" };
    const c = data[0];
    const words = c === TP_BAM ? "broadcast announce (BAM)" : c === TP_RTS ? "request to send (RTS)" : c === TP_CTS ? "clear to send (CTS)"
      : c === TP_EOMA ? "end-of-message acknowledgement" : c === TP_ABORT ? "connection abort" : `control byte ${c}`;
    const what = (c === TP_BAM || c === TP_RTS) && len >= 8 ? `, ${data[1] | (data[2] << 8)} bytes in ${data[3]} packets, PGN ${pgnText(data[5] | (data[6] << 8) | (data[7] << 16))}` : "";
    return { pgn, tp: `TP.CM ${words}${what}` };
  }
  if (pgn === PGN_TP_DT) return { pgn, tp: len >= 1 ? `TP.DT packet ${data[0]}` : "TP.DT with no data" };
  return null;
}

/** "no active fault codes" is the module's words; for DM2 the page says "no previously active fault codes". */
/** Short words for the trace's message column. */
function jWords(j: J1939Out): string {
  if (j.dm) {
    const n = j.dm.res.dtcs.length;
    return `DM${j.dm.which}: ${n ? `${n} fault code${n > 1 ? "s" : ""}` : j.dm.res.note ?? ""}`;
  }
  if (j.request !== undefined) return j.request === null ? "request with fewer than 3 data bytes" : requestNote(j.request) ? "request for a value above the PGN range" : `request for PGN ${pgnText(j.request)}`;
  if (j.claim !== undefined) return j.claim ? `address claim, NAME ${j.claim.hex}` : "address claim with fewer than 8 data bytes";
  return j.tp ?? "";
}

function isJ1939Frame(fileId: number, ch: number, flags: number): boolean {
  return !!cur && (flags & F_EXT) !== 0 && !(flags & (F_ERR | F_RTR | F_FD)) && cur.isJ(fileId, ch);
}

function decodeFrame(s: FrameStore, fileId: number, i: number): DecodeOut {
  const flags = s.flags(i);
  if (flags & F_ERR) return { state: "error", label: null, parts: [] };
  let data: Uint8Array;
  try { data = s.data(i); } catch (e) { return { state: "failed", label: null, parts: [], text: (e as Error).message }; }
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
      dbName: p.dbName, pid: p.pid, line: p.msg.line, name: p.msg.name, longName: p.msg.longName, length: p.msg.length, sender: p.msg.sender, comment: p.msg.comment,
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

/** "Start every file at zero" is on (the page says so before it asks for anything again). */
let ownZero = false;

/** `offsets`: seconds the user typed per file id; they apply only when more than one file is in the view. */
function setView(qid: number, fileIds: number[], filter: FilterSpec, offsets: Record<number, number>, j1939: { all: boolean; chans: string[] }, hideTp: boolean): void {
  const t0 = Date.now();
  const open = fileIds.map((id) => files.get(id)).filter((f): f is OpenFile => !!f);
  const starts = open.map((f) => f.store.fileInfo?.start?.ms ?? null);
  const offNs = open.map((f) => (open.length > 1 && Number.isFinite(offsets[f.fileId]) ? Math.round(offsets[f.fileId] * 1e9) : 0));
  const { shifts, byStart } = mergeShifts(starts, offNs, ownZero);
  const vf: ViewFile[] = open.map((f, k) => ({ store: f.store, shift: open.length > 1 ? shifts[k] : 0 }));
  let view = new View(0, null, null);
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
    type: "view", qid, n: view.n, ms: Date.now() - t0, byStart: open.length > 1 && byStart, error, tLast: view.n ? rowTime(vf, view, view.n - 1) : null,
    slots: open.map((f, k) => ({ fileId: f.fileId, startMs: f.store.fileInfo?.start?.ms ?? null, utc: f.store.fileInfo?.start?.utc ?? false, offsetNs: offNs[k] })),
  });
}

let toldUnread = "";
/** A frame's data bytes for a row, or null when the file can no longer be read; the page is told once. */
function rowData(s: FrameStore, i: number): Uint8Array | null {
  try { return s.data(i); } catch (e) {
    const text = (e as Error).message;
    if (text !== toldUnread) { toldUnread = text; post({ type: "failed", text }); }
    return null;
  }
}
const UNREAD = "NA (the file could not be read again)";

function rowOut(r: number): RowOut {
  const c = cur!, v = c.view, slot = v.slot(r), f = c.files[slot], s = f.store, i = v.row(r);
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
  const d = rowData(s, i);
  if (d && isJ1939Frame(c.fileIds[slot], s.ch(i), flags)) {
    const j = j1939Of(splitId(s.id(i)).pgn, d, d.length);
    if (j) jn = jWords(j);
  }
  return {
    r, slot, ev: false, ss: false, t, ft: s.t(i), dt, ch: s.ch(i), key: rowKey(c.files, v, r), id: s.id(i), ext: (flags & F_EXT) !== 0,
    type: frameType(flags), dir: frameDir(flags), dlc: s.dlc(i), len: s.len(i), data: d ? fmtBytes(d) : UNREAD, kind: ee ? ee.kind : "", text: ee ? ee.text : "", fields: ee?.fields ?? null,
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
    const s = c.files[slot].store, i = v.row(st.last);
    const t = rowTime(c.files, v, st.last);
    const data = rowData(s, i) ?? new Uint8Array(0);
    const prev = st.prev >= 0 ? rowData(s, v.row(st.prev)) : null;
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


// ---------------------------------------------------------------- search

const pgnHex = (p: number) => p.toString(16).toUpperCase().padStart(4, "0");

/** The messages a resolution names (a clash names every party's message). */
function resMsgs(res: Resolution) {
  return res.kind === "one" ? [res.party.msg] : res.kind === "both" ? res.parties.map((p) => p.msg) : res.clash.parties.map((p) => p.msg);
}

/** What is known about one identifier of one file and channel, worked out once per search. */
interface KeyFacts {
  /** The identifier, message name or J1939 fields matched: words for where. */
  hit: string | null;
  /** Some signal of its message may match by name (decode to check which are present in the frame). */
  sig: boolean;
  /** Its message has signals (values need decoding). */
  val: boolean;
  /** 29-bit on a J1939 channel: the J1939 words (DM1, request, claim, TP) may match. */
  jw: boolean;
}

/**
 * The search test for each row of view `c`: words for where the row matches, or null. Only what the trace shows is
 * tested; signals are decoded only when signal names or values are ticked, and only for frames whose message could
 * match. Identifier, message name and J1939 fields are worked out once per identifier.
 */
function rowSearcher(c: NonNullable<typeof cur>, cs: CompiledSearch): (r: number) => string | null {
  const sc = cs.scopes, v = c.view;
  const memo = new Map<number, KeyFacts>();
  const msgHit = (res: Resolution | null): boolean => !!res && (cs.text(res.label) || resMsgs(res).some((m) => cs.text(m.name) || (!!m.longName && cs.text(m.longName))));
  const sigCand = (res: Resolution | null): boolean => !!res && res.kind !== "clash" && (res.kind === "both" || resMsgs(res).some((m) => m.signals.some((g) => cs.text(g.name) || (!!g.longName && cs.text(g.longName)))));
  const valCand = (res: Resolution | null): boolean => !!res && res.kind !== "clash" && resMsgs(res).some((m) => m.signals.length > 0);
  const jFields = (pgn: number, sa: number, da: number | null): string | null =>
    cs.hex(pgnHex(pgn)) || cs.value(String(pgn)) ? `J1939 PGN ${pgnHex(pgn)} (${pgn})`
      : cs.hex(hex2(sa)) ? `J1939 source address ${hex2(sa)}`
        : da !== null && (cs.hex(hex2(da)) || (da === 0xff && cs.text("global"))) ? `J1939 destination address ${hex2(da)}${da === 0xff ? " (global)" : ""}` : null;
  const sigHit = (d: DecodeOut): string | null => {
    for (const p of d.parts) for (const x of p.signals) {
      const shown = x.longName ?? x.name;
      if (sc.sig && (cs.text(x.name) || (!!x.longName && cs.text(x.longName)))) return `signal name ${shown}`;
      if (sc.val && (cs.value(fmtPhys(x.phys)) || (!!x.text && cs.text(x.text)))) return `value of ${shown}: ${fmtPhys(x.phys)}${x.unit ? ` ${x.unit}` : ""}${x.text ? ` (${x.text})` : ""}`;
    }
    return null;
  };
  return (r: number): string | null => {
    const slot = v.slot(r), s = c.files[slot].store, i = v.row(r), fileId = c.fileIds[slot];
    if (isSess(i)) {
      const k = sessOf(i), x = s.sessions[k];
      const complete = x.status === "complete" && !!x.data;
      if (sc.data && complete && cs.bytes(x.data!)) return "data bytes";
      const res = sc.msg || cs.needDecode ? resolveSession(fileId, x) : null;
      if (sc.msg && msgHit(res)) return "message name";
      if (sc.j1939) {
        const jf = jFields(x.pgn, x.sa, ((x.pgn >>> 8) & 0xff) < 240 ? x.da : null);
        if (jf) return jf;
        const j = complete ? j1939Of(x.pgn, x.data!, x.data!.length) : null;
        if (j && cs.text(jWords(j))) return `J1939 words "${jWords(j)}"`;
      }
      if (complete && ((sc.sig && sigCand(res)) || (sc.val && valCand(res)))) return sigHit(decodeSession(s, fileId, k));
      return null;
    }
    if (i < 0) {
      if (!sc.text) return null;
      const e = s.events[-1 - i];
      return cs.text(e.text) || cs.text(EVENT_WORD[e.kind] ?? e.kind) ? `event text (${(EVENT_WORD[e.kind] ?? e.kind).toLowerCase()})` : null;
    }
    const flags = s.flags(i);
    if (flags & F_ERR) {
      if (!sc.text) return null;
      const ej = s.errorEventOf.get(i);
      return cs.text("Error frame") || (ej !== undefined && cs.text(s.events[ej].text)) ? "error frame text" : null;
    }
    const key = slot * SLOT_SPAN + s.key(i);
    let kf = memo.get(key);
    if (!kf) {
      const id = s.id(i), ext = (flags & F_EXT) !== 0, ch = s.ch(i);
      const res = sc.msg || cs.needDecode ? resolveFrame(fileId, ch, id, flags) : null;
      const isJ = ext && c.isJ(fileId, ch);
      const hit = sc.id && cs.hex(fmtId(id, ext)) ? "identifier"
        : sc.msg && msgHit(res) ? "message name"
          : sc.j1939 && isJ ? jFields(idPgn(id), id & 0xff, idDa(id)) : null;
      kf = { hit, sig: sc.sig && sigCand(res), val: sc.val && valCand(res), jw: sc.j1939 && isJ };
      memo.set(key, kf);
    }
    if (kf.hit) return kf.hit;
    if (flags & F_RTR) return null;   // a remote frame has no data and no signals
    if (sc.data && cs.bytes(s.data(i))) return "data bytes";
    if (kf.jw && !(flags & F_FD)) {
      const d = s.data(i);
      const j = j1939Of(splitId(s.id(i)).pgn, d, d.length);
      if (j && cs.text(jWords(j))) return `J1939 words "${jWords(j)}"`;
    }
    if (kf.sig || kf.val) return sigHit(decodeFrame(s, fileId, i));
    return null;
  };
}

/** Searches running, so the page can cancel one. */
const searchJobs = new Map<number, { cancel: boolean }>();

/** Runs a search over the current view in steps, so the page's other requests (and Cancel) get through. */
async function runSearch(m: Extract<ToWorker, { type: "search" }>): Promise<void> {
  const job = { cancel: false };
  searchJobs.set(m.job, job);
  const c = cur;
  const answer = (o: Partial<Extract<FromWorker, { type: "searched" }>>) =>
    post({ type: "searched", job: m.job, qid: m.qid, row: -1, key: -1, t: null, where: "", count: null, scanned: 0, ...o });
  try {
    if (!c || c.qid !== m.qid) { answer({ error: "The view changed: search again." }); return; }
    const cs = compileSearch(m.spec);
    if (typeof cs === "string") { answer({ error: cs }); return; }
    const test = rowSearcher(c, cs);
    const n = c.view.n;
    const { start, count: total } = m.count ? { start: 0, count: n } : searchRange(n, m.from, m.dir);
    const dir = m.count ? 1 : m.dir;
    let found = -1, where = "", hits = 0, done = 0, last = Date.now();
    for (let r = start; done < total; r += dir) {
      if ((done & 1023) === 0 && Date.now() - last > 100) {
        post({ type: "searchProgress", job: m.job, done, total });
        await pause();
        last = Date.now();
        if (job.cancel) { answer({ error: "Cancelled.", scanned: done, count: m.count ? hits : null }); return; }
        if (cur !== c) { answer({ error: "The view changed while searching: search again.", scanned: done }); return; }
      }
      const w = test(r);
      done++;
      if (!w) continue;
      if (m.count) hits++;
      else { found = r; where = w; break; }
    }
    answer({ row: found, key: found >= 0 ? rowKey(c.files, c.view, found) : -1, t: found >= 0 ? rowTime(c.files, c.view, found) : null, where, count: m.count ? hits : null, scanned: done });
  } catch (e) {
    answer({ error: `The search stopped: ${(e as Error).message}` });
  } finally {
    searchJobs.delete(m.job);
  }
}

// ---------------------------------------------------------------- long tasks

class Stopped extends Error {}
interface Task { kind: TaskKind | null; stop: boolean; tell: boolean; job?: number }
const pause = () => new Promise<void>((r) => setTimeout(r, 0));

/**
 * Runs steps (each gives the frames gone through) without holding up the worker: the page's other requests get
 * through about every 80 ms, and the page is told how far it is. Throws Stopped when the task is stopped, and an error
 * when a file it reads is closed.
 */
async function drive<T>(steps: Generator<number, T>, stores: FrameStore[], before: number, total: number, task: Task): Promise<T> {
  const open = new Set([...files.values()].map((f) => f.store));
  let last = Date.now();
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
    if (Date.now() - last < 80) continue;
    if (task.kind) post({ type: "busy", kind: task.kind, done: before + r.value, total, again: stores.some((s) => s.goneChunks > 0) });
    else if (task.job !== undefined) post({ type: "progress", job: task.job, done: before + r.value, total });
    await pause();
    last = Date.now();
    if (task.stop) throw new Stopped("Cancelled.");
    if (stores.some((s) => open.has(s) && ![...files.values()].some((f) => f.store === s))) throw new Error("A log file it was reading was closed.");
  }
}

const tasks: { task: Task; run: (t: Task) => Promise<void>; failed: (words: string) => void }[] = [];
let pumping = false;

/** Queues a long task. A newer calcTest, diag or overview replaces an older one, whose answer the page no longer waits for. */
function enqueue(kind: TaskKind, run: (t: Task) => Promise<void>, failed: (words: string) => void): void {
  if (kind !== "series") stopTasks(kind, false);
  tasks.push({ task: { kind, stop: false, tell: false }, run, failed });
  void pump();
}

function stopTasks(kind: TaskKind, tell: boolean): void {
  for (const x of tasks) if (x.task.kind === kind && !x.task.stop) { x.task.stop = true; x.task.tell = tell; }
}

async function pump(): Promise<void> {
  if (pumping) return;
  pumping = true;
  while (tasks.length) {
    const x = tasks[0];
    try {
      if (x.task.stop) throw new Stopped("Cancelled.");
      await x.run(x.task);
    } catch (e) {
      if (!(e instanceof Stopped)) x.failed((e as Error).message);
      else if (x.task.tell) x.failed("cancelled");
    }
    tasks.shift();
    post({ type: "busy", kind: x.task.kind!, done: 0, total: 0, again: false });
  }
  pumping = false;
}

// ---------------------------------------------------------------- plots, convert, diagnostics

/** Every open file with frames, placed on one time line as the trace merges files (offsets apply with several). */
function timeline(offsets: Record<number, number>, only?: number[]): { list: OpenFile[]; shifts: number[]; tl: Timeline } {
  const list = [...files.values()].filter((f) => f.store.count > 0 || f.store.events.length > 0).filter((f) => !only || only.includes(f.fileId));
  const starts = list.map((f) => f.store.fileInfo?.start?.ms ?? null);
  const off = list.map((f) => (list.length > 1 && Number.isFinite(offsets[f.fileId]) ? Math.round(offsets[f.fileId] * 1e9) : 0));
  const { shifts, byStart } = mergeShifts(starts, off, ownZero);
  let zeroMs: number | null = null, utc = false;
  if (list.length === 1) { zeroMs = starts[0]; utc = list[0].store.fileInfo?.start?.utc ?? false; }
  else if (list.length > 1 && byStart) { zeroMs = Math.min(...(starts as number[])); utc = list.every((f) => f.store.fileInfo?.start?.utc); }
  // With offsets and no common start, 0 ns is each file's own zero: no single calendar time.
  if (list.length > 1 && !byStart) zeroMs = null;
  return { list, shifts, tl: { zeroMs, utc, byStart: list.length > 1 && byStart, ownZero: list.length > 1 && ownZero, files: list.map((f, k) => ({ fileId: f.fileId, name: f.file.name, shift: shifts[k] })) } };
}

function signalFiles(list: OpenFile[], shifts: number[]): SignalFile[] {
  return list.map((f, k) => ({
    fileId: f.fileId, name: f.file.name, store: f.store, shift: shifts[k],
    resolve: (ch: number, id: number, ext: boolean) => resolveFrame(f.fileId, ch, id, ext ? F_EXT : 0),
    resolveSession: (x: TpSession) => (dbset ? dbset.resolveFields(`${f.fileId}:${x.ch}`, sessionFields(x)) : null),
  }));
}

// ---------------------------------------------------------------- calculated signals

let calcDefs: CalcDef[] = [];

/** The definitions compiled against what the open files' frames match now. */
function compileCalcs(sf: SignalFile[], defs = calcDefs, cat = catalogue(sf)): { byName: Map<string, Compiled>; list: Compiled[] } {
  return compileList(defs, new Resolver(cat.messages, defs.map((d) => d.name.trim()), sf.map((f) => ({ fileId: f.fileId, name: f.name }))));
}

/** One status per definition, in the list's order (the page matches them by place and name). */
function calcStatus(list: Compiled[]): CalcStatus[] {
  return list.map((c) => ({
    name: c.name, error: c.error, trigger: c.trigger ? targetText(c.trigger) : "", inputs: c.inputs.map(targetText),
  }));
}

/** Decodes the refs of every file they name, one pass per file. */
async function decodeAll(sf: SignalFile[], refs: SigRef[], task: Task): Promise<SeriesOut[]> {
  const used = sf.filter((f) => refs.some((r) => r.file === f.fileId));
  const stores = used.map((f) => f.store as FrameStore), total = stores.reduce((n, s) => n + s.count, 0);
  const out: SeriesOut[] = [];
  let before = 0;
  for (const f of used) {
    const n = f.store.count;
    out.push(...await drive(decodeSeriesSteps(f, refs), stores, before, total, task));
    before += n;
  }
  return out;
}

/** Works out calculated signals: decodes every decoded signal they need (one pass per file), then each in order. */
async function runCalcs(names: string[], compiled: Map<string, Compiled>, sf: SignalFile[], task: Task): Promise<Map<string, CalcOut>> {
  const need = decodedNeeds(names, compiled);
  const decoded = new Map<string, Decoded>();
  const got = new Map<SigRef, SeriesOut>();
  for (const o of await decodeAll(sf, need, task)) got.set(o.ref, o);
  for (const r of need) {
    const o = got.get(r);
    decoded.set(refKey(r), o ? { series: o.series, note: o.note, frames: o.frames } : { series: null, note: "the file is no longer open" });
  }
  return evaluateCalcs(names, compiled, decoded);
}

/** Decodes the refs, file by file, and works out the calculated ones. */
async function seriesFor(refs: SigRef[], offsets: Record<number, number>, task: Task): Promise<{ out: SeriesOut[]; tl: Timeline; compiled: Map<string, Compiled> | null; calcs: Map<string, CalcOut> | null }> {
  const { list, shifts, tl } = timeline(offsets);
  const sf = signalFiles(list, shifts);
  const out: SeriesOut[] = [];
  const byKey = new Map<SigRef, SeriesOut>();
  const plain = refs.filter((r) => !isCalcRef(r));
  for (const o of await decodeAll(sf, plain, task)) byKey.set(o.ref, o);
  const calcRefs = refs.filter(isCalcRef);
  let compiled: Map<string, Compiled> | null = null, calcs: Map<string, CalcOut> | null = null;
  if (calcRefs.length) {
    compiled = compileCalcs(sf).byName;
    calcs = await runCalcs(calcRefs.map((r) => r.signal), compiled, sf, task);
    for (const r of calcRefs) {
      const c = calcs.get(r.signal);
      const o: SeriesOut = { ref: r, series: c?.series ?? null, reordered: 0 };
      // Each output gets its own copy of the values: the same signal may be asked for twice, and buffers are transferred.
      if (o.series && refs.filter((x) => x === r || (isCalcRef(x) && x.signal === r.signal)).length > 1) o.series = { ...o.series, t: o.series.t.slice(), v: o.series.v.slice() };
      const note = c?.note ?? (c ? undefined : `no calculated signal is called "${r.signal}"`);
      if (note) o.note = note;
      byKey.set(r, o);
    }
  }
  for (const r of refs) out.push(byKey.get(r) ?? { ref: r, series: null, reordered: 0, note: "the file is no longer open" });
  return { out, tl, compiled, calcs };
}

async function runCalcTest(m: Extract<ToWorker, { type: "calcTest" }>, task: Task): Promise<CalcTestOut> {
  const { list, shifts, tl } = timeline(m.offsets);
  const sf = signalFiles(list, shifts);
  const defs = calcDefs.filter((d) => d.name.trim() !== (m.replaces ?? "").trim() && d.name.trim() !== m.def.name.trim());
  defs.push(m.def);
  const compiled = compileCalcs(sf, defs).byName;
  const name = m.def.name.trim();
  const c = compiled.get(name);
  const base: CalcTestOut = { name, error: c?.error ?? null, trigger: c?.trigger ? targetText(c.trigger) : "", inputs: c?.inputs.map(targetText) ?? [], n: 0, na: [], first: [], firstKnown: [], min: null, max: null, ms: 0, timeline: tl };
  if (!c || c.error) return base;
  const t0 = Date.now();
  const out = (await runCalcs([name], compiled, sf, task)).get(name)!;
  base.ms = Date.now() - t0;
  if (out.note) base.note = out.note;
  const s = out.series;
  if (!s) return base;
  base.n = s.t.length;
  base.na = out.na;
  const r = out.reasons!;
  for (let i = 0; i < Math.min(12, s.t.length); i++) base.first.push([s.t[i], s.v[i], r[i]]);
  if (base.first.some((x) => x[2])) {
    for (let i = 0; i < s.t.length && base.firstKnown.length < 5; i++) if (!r[i]) base.firstKnown.push([s.t[i], s.v[i]]);
  }
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < s.v.length; i++) { const x = s.v[i]; if (x < lo) lo = x; if (x > hi) hi = x; }
  if (lo <= hi) { base.min = lo; base.max = hi; }
  return base;
}

/** Running jobs (conversion, export) that the page may cancel. */
const jobs = new Map<number, Task>();

/** Gathers output pieces into a Blob as they come, so the bytes leave this worker's own memory in steps. */
class BlobSink {
  private blob: Blob;
  private pending: Uint8Array[] = [];
  private size = 0;
  private readonly type: string;
  constructor(type: string) { this.type = type; this.blob = new Blob([], { type }); }
  push(b: Uint8Array): void {
    if (!b.length) return;
    this.pending.push(b);
    this.size += b.length;
    if (this.size >= 8 << 20) this.flush();
  }
  private flush(): void {
    if (!this.pending.length) return;
    this.blob = new Blob([this.blob, ...(this.pending as BlobPart[])], { type: this.type });
    this.pending = [];
    this.size = 0;
  }
  /** The whole output; `head`, when given, replaces its first bytes (BLF file header). */
  done(head?: Uint8Array): Blob {
    this.flush();
    if (head) this.blob = new Blob([head as BlobPart, this.blob.slice(head.length)], { type: this.type });
    return this.blob;
  }
}

const stem = (name: string) => { const k = name.lastIndexOf("."); return k > 0 ? name.slice(0, k) : name; };

/** A file saved from a log that is only partly read would look whole. */
const STILL_READING = "A log file is still being read: try again once every file has been read. Nothing was saved.";
async function runConvert(m: Extract<ToWorker, { type: "convert" }>): Promise<void> {
  const job: Task = { kind: null, stop: false, tell: true, job: m.job };
  jobs.set(m.job, job);
  try {
    const { list, shifts, tl } = timeline(m.offsets, m.fileIds);
    const stores = list.map((f) => f.store);
    if (!list.length) throw new Error("No open file with frames was chosen.");
    if (list.some((f) => f.status === "reading")) throw new Error(STILL_READING);
    const info = WRITERS[m.spec.format];
    const { start, zero } = outputStart(list.map((f) => ({ name: f.file.name, info: f.store.fileInfo })), tl.byStart, tl.ownZero);
    const sink = new BlobSink("application/octet-stream");
    let head: Uint8Array | undefined;
    let last = Date.now(), told = 0;
    const res = await convertLog(
      list.map((f, k) => ({ fileId: f.fileId, name: f.file.name, store: f.store, shift: shifts[k] })), m.spec, start,
      (b) => sink.push(b), (h) => { head = h; },
      async (done, total) => {
        // A pause costs about 4 ms (the browser's shortest timer), so not after every batch.
        if (Date.now() - last < 50) return;
        if (Date.now() - told > 150) { told = Date.now(); post({ type: "progress", job: m.job, done, total }); }
        await pause();
        last = Date.now();
        if (list.some((f, k) => files.get(f.fileId)?.store !== stores[k])) throw new Error("A log file it was reading was closed: nothing was saved.");
      },
      () => job.stop,
    );
    const name = (list.length === 1 ? stem(list[0].file.name) : "merged") + "-converted" + info.extension;
    if (res.cancelled) { post({ type: "converted", job: m.job, blob: null, name, result: { ...res, zero, format: info.label }, error: "Cancelled: nothing was saved." }); return; }
    post({ type: "converted", job: m.job, blob: sink.done(head), name, result: { ...res, zero, format: info.label } });
  } catch (e) {
    post({ type: "converted", job: m.job, blob: null, name: "", result: null, error: (e as Error).message });
  } finally {
    jobs.delete(m.job);
  }
}

/** The export's tables, time column and the signals left out (no samples, or no longer decodable). */
async function exportTables(refs: SigRef[], spec: SigExportSpec, offsets: Record<number, number>, task: Task): Promise<{ tables: ExportTable[]; time: TimeSpec; series: Series[]; skipped: string[]; tl: Timeline; notes: string[]; calc: ExportMeta["calculated"]; calcFiles: number[] }> {
  const { out, tl, compiled, calcs } = await seriesFor(refs, offsets, task);
  const skipped: string[] = [];
  const notes: string[] = [];
  const series: Series[] = [];
  const frameOf = new Map<Series, Float64Array | undefined>();
  for (const o of out) {
    if (!o.series) { skipped.push(`${o.ref.signal}: ${o.note ?? "not decoded"}`); continue; }
    if (!o.series.t.length) { skipped.push(`${o.series.key}: no samples in the open files`); continue; }
    if (o.note) notes.push(`${o.series.key}: ${o.note}`);
    series.push(o.series);
    // Frame numbers are unique within a file; the file's number makes them unique across files (two open files may
    // share a name, and so a message group).
    frameOf.set(o.series, o.frames && o.frames.map((x) => o.ref.file * 2 ** 32 + x));
  }
  if (!series.length) throw new Error("None of the chosen signals has a sample.");
  let time: TimeSpec;
  if (spec.time === "datetime") {
    if (tl.zeroMs === null) throw new Error(`Date and time cannot be written: ${tl.ownZero ? "every file is set to start at zero" : "the open files give no common start time"}. Choose seconds from the start.`);
    time = { kind: "datetime", zero: { ms: tl.zeroMs, utc: tl.utc } };
  } else {
    time = { kind: "seconds", originNs: 0, originText: tl.files.length > 1 ? (tl.byStart ? "the earliest start time of the open files" : tl.ownZero ? "each file's own time zero (\"Start every file at zero\" was chosen)" : "each file's own time zero (no common start time)") : "the start of the recording (the file's time zero)" };
  }
  let tables: ExportTable[];
  if (spec.layout === "own") tables = ownTables(groupByMessage(series).map((g) => ({ ...g, frames: g.series.map((x) => frameOf.get(x)) })));
  else {
    const maxAgeNs = spec.maxAgeS === null ? null : Math.round(spec.maxAgeS * 1e9);
    let base: Parameters<typeof commonTable>[2];
    if (spec.base.kind === "step") {
      if (!(spec.base.stepS > 0)) throw new Error("The time step must be above zero.");
      let a = Infinity, b = -Infinity;
      for (const s of series) { a = Math.min(a, s.t[0]); b = Math.max(b, s.t[s.t.length - 1]); }
      base = { kind: "step", startNs: a, endNs: b, stepNs: Math.round(spec.base.stepS * 1e9) };
    } else base = { kind: "updates" };
    tables = [commonTable("signals", series, base, { method: spec.fill, maxAgeNs })];
  }
  if (spec.textColumns) tables = addTextColumns(tables);
  // Every calculated signal written, and every one they use, with its formula, trigger and inputs.
  const calc: NonNullable<ExportMeta["calculated"]> = [];
  const calcFiles = new Set<number>();
  if (compiled && calcs) {
    const names = calcNeeds(refs.filter(isCalcRef).map((r) => r.signal).filter((n) => calcs.get(n)?.series), compiled);
    for (const n of names) {
      const c = compiled.get(n);
      if (!c || c.error || !c.trigger) continue;
      for (const t of [...c.inputs, c.trigger]) if (t.kind === "sig") calcFiles.add(t.ref.file);
      const o = calcs.get(n);
      const na = o ? o.na.reduce((a, [, k]) => a + k, 0) : 0;
      calc.push({
        name: c.def.name, unit: c.def.unit, formula: c.def.formula, trigger: targetText(c.trigger),
        inputs: c.inputs.map((t, k) => `[${c.inputTexts[k]}] = ${targetText(t)}`),
        samples: o?.series ? `${o.series.t.length} samples, ${na} NA` : "",
        written: refs.some((r) => isCalcRef(r) && r.signal === n),
      });
    }
  }
  return { tables, time, series, skipped, tl, notes, calc, calcFiles: [...calcFiles] };
}

function exportMeta(refs: SigRef[], exportedAt: string, notes: string[], calc: ExportMeta["calculated"] = [], calcFiles: number[] = []): ExportMeta {
  const used = new Set([...refs.filter((r) => !isCalcRef(r)).map((r) => r.file), ...calcFiles]);
  return {
    toolVersion: TOOL_VERSION, exportedAt,
    sources: [...files.values()].filter((f) => used.has(f.fileId)).map((f) => ({ name: f.file.name, sha256: f.sha256 || null, ...(f.sha256 ? {} : { note: "checksum not computed yet" }) })),
    databases: [...dbs.values()].filter((d) => d.db).map((d) => ({ name: d.name, sha256: d.sha256 || null })),
    notes: [
      "Signals are decoded with the databases, channel assignments, matching modes and clash choices in force at export time.",
      "On channels matched by PGN (J1939), each source address is its own signal; nothing from two senders is mixed.",
      ...notes,
    ],
    ...(calc && calc.length ? { calculated: calc } : {}),
  };
}

async function runExport(m: Extract<ToWorker, { type: "export" | "exportPlan" }>): Promise<void> {
  const job: Task = { kind: null, stop: false, tell: true, job: m.job };
  jobs.set(m.job, job);
  let plan: ExportPlan | null = null, skipped: string[] = [];
  try {
    const x = await exportTables(m.refs, m.spec, m.offsets, job);
    skipped = x.skipped;
    plan = planExport(x.tables, m.spec.format, x.time, { tooManyRows: m.spec.tooManyRows });
    if (m.type === "exportPlan") { post({ type: "exportPlan", job: m.job, plan, signals: x.series.length, skipped }); return; }
    if ([...files.values()].some((f) => f.status === "reading")) throw new Error(STILL_READING);
    if (plan.problems.length) throw new Error(plan.problems.join(" "));
    const about = aboutRows(exportMeta(m.refs, m.exportedAt, x.notes, x.calc, x.calcFiles), x.tables, m.spec.layout, x.time, plan);
    const type = m.spec.format === "csv" ? "application/zip" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const sink = new BlobSink(type);
    post({ type: "progress", job: m.job, done: 0, total: plan.totalRows });
    await pause();
    if (job.stop) throw new Error("Cancelled: nothing was saved.");
    if (m.spec.format === "csv") writeCsvZip(x.tables, x.time, about, (c) => sink.push(c), { bom: true });
    else writeXlsx(x.tables, plan, x.time, about, (c) => sink.push(c));
    const base = x.tl.files.length === 1 ? stem(x.tl.files[0].name) : "signals";
    post({ type: "exported", job: m.job, blob: sink.done(), name: `${base}-signals${m.spec.format === "csv" ? ".zip" : ".xlsx"}`, plan, skipped });
  } catch (e) {
    const msg = (e as Error).message;
    if (m.type === "exportPlan") post({ type: "exportPlan", job: m.job, plan, signals: 0, skipped, error: msg });
    else post({ type: "exported", job: m.job, blob: null, name: "", plan, skipped, error: msg });
  } finally {
    jobs.delete(m.job);
  }
}

/** Diagnostics of every file, in steps; `before` of `total`: the frames the task has gone through already. */
async function diagnoseFiles(m: Extract<ToWorker, { type: "diag" | "overview" }>, { list, shifts }: { list: OpenFile[]; shifts: number[] }, before: number, total: number, task: Task): Promise<FileDiag[]> {
  const jset = new Set(m.j1939.chans);
  const o = m.opts;
  const out: FileDiag[] = [];
  const stores = list.map((f) => f.store);
  for (const [k, f] of list.entries()) {
    const n = f.store.count;
    out.push(await drive(diagnoseSteps(f.fileId, f.file.name, shifts[k], f.store, {
    dm1GapNs: o.dm1GapS * 1e9, cycleMultiple: o.cycleMultiple, gapNs: o.gapS === null ? null : o.gapS * 1e9, userOverCycle: o.userOverCycle,
    bitRate: o.bitRate, resolutionNs: f.store.fileInfo?.resolutionNs ?? 0,
    isJ: (ch) => m.j1939.all || jset.has(`${f.fileId}:${ch}`),
    channels: [...f.store.channels].sort((a, b) => a - b),
    findMessage: (ch, id, ext) => {
      const r = resolveFrame(f.fileId, ch, id, ext ? F_EXT : 0);
      if (!r) return null;
      return r.kind === "one" ? r.party.msg : r.kind === "both" ? r.parties[0].msg : r.clash.parties[0].msg;
    },
    }), stores, before, total, task));
    before += 2 * n;
  }
  return out;
}

async function runDiag(m: Extract<ToWorker, { type: "diag" }>, task: Task): Promise<void> {
  const at = timeline(m.offsets, m.fileIds), { tl } = at;
  const out = await diagnoseFiles(m, at, 0, 2 * at.list.reduce((n, f) => n + f.store.count, 0), task);
  const names = spnNames([...dbs.values()].filter((d) => d.db).map((d) => d.db!));
  post({ type: "diag", qid: m.qid, files: out, spn: [...names.entries()], timeline: tl });
}

/** The Overview tab: two passes over the frames for what each file holds, then the two of Diagnostics. */
async function runOverview(m: Extract<ToWorker, { type: "overview" }>, task: Task): Promise<void> {
  const at = timeline(m.offsets, m.fileIds), { list, shifts } = at;
  const stores = list.map((f) => f.store), all = stores.reduce((n, s) => n + s.count, 0);
  const out: FileOverview[] = [];
  let before = 0;
  for (const [k, f] of list.entries()) {
    const n = f.store.count;
    out.push(await drive(overviewSteps(f.fileId, f.file.name, shifts[k], f.store, (ch, id, flags) => {
      const r = resolveFrame(f.fileId, ch, id, flags);
      return r ? { label: r.label, clash: r.kind === "clash", pids: r.kind === "clash" ? [] : (r.kind === "one" ? [r.party] : r.parties).map((p) => p.pid) } : null;
    }), stores, before, 4 * all, task));
    before += 2 * n;
  }
  post({ type: "overview", qid: m.qid, files: out, diag: null });
  post({ type: "overview", qid: m.qid, files: out, diag: await diagnoseFiles(m, at, before, 4 * all, task) });
}

self.onmessage = (ev: MessageEvent<ToWorker>) => {
  // For example a file that was moved, so that the bytes asked for can't be read again.
  try { handle(ev.data); } catch (e) { post({ type: "failed", text: (e as Error).message }); }
};

function handle(m: ToWorker): void {
  switch (m.type) {
    case "open": {
      let detected: FormatId | null = null;
      const f: OpenFile = { fileId: m.fileId, file: m.file, ...newStore(), format: null, detected, status: "reading", message: "", bytesRead: 0, cancel: false, lastSent: 0, sha256: "", queued: false };
      files.set(m.fileId, f);
      budget.keepFor(files.size);
      m.file.slice(0, 4096).arrayBuffer().then((buf) => {
        try { detected = detectFormat(new Uint8Array(buf), m.file.name); } catch { detected = null; }
        f.detected = detected;
        f.format = m.format ?? detected;
        queueRead(f);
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
      queueRead(f);
      break;
    }
    case "cancel": {
      const f = files.get(m.fileId);
      if (!f) break;
      f.cancel = true;
      if (f.queued) { f.queued = false; f.status = "cancelled"; f.message = "Reading was cancelled before it began."; send(f); }
      break;
    }
    case "remove": {
      const f = files.get(m.fileId);
      if (!f) break;
      f.cancel = true;
      f.store.release();
      files.delete(m.fileId);
      budget.keepFor(files.size);
      if (cur?.fileIds.includes(m.fileId)) cur = null;
      post({ type: "removed", fileId: m.fileId, budgetUsed: budget.used });
      channelsMaybeChanged();
      break;
    }
    case "budget":
      budget.limit = m.bytes;
      budget.makeRoom(0);
      for (const f of files.values()) send(f);
      break;
    case "ownZero":
      ownZero = m.on;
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
    case "goto": {
      if (!cur || cur.qid !== m.qid) break;
      const c = cur, n = c.view.n;
      const at = (r: number) => rowTime(c.files, c.view, r);
      // Rows are in time order unless a file has frames out of time order; then the rows are read in order.
      const sorted = c.files.every((f) => f.store.backwards === 0);
      const row = lastAtOrBefore(n, at, m.t, sorted);
      post({ type: "gotoRow", qid: m.qid, row, t: row >= 0 ? at(row) : null, first: n ? at(0) : null, last: n ? at(n - 1) : null });
      break;
    }
    case "search":
      void runSearch(m);
      break;
    case "searchCancel": {
      const j = searchJobs.get(m.job);
      if (j) j.cancel = true;
      break;
    }
    case "decode":
    case "layout": {
      if (!cur || cur.qid !== m.qid || m.r < 0 || m.r >= cur.view.n) break;
      const slot = cur.view.slot(m.r), i = cur.view.row(m.r), s = cur.files[slot].store, fileId = cur.fileIds[slot];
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
    case "dbcWrite": {
      const d = dbs.get(m.dbId);
      const stem = (d?.name ?? "database").replace(/\.(dbc|xlsx?)$/i, "");
      const name = d?.kind === "annex" ? `${stem}.dbc` : `${stem}-written.dbc`;
      if (!d || !d.db) { post({ type: "dbcWritten", job: m.job, dbId: m.dbId, blob: null, name, report: null, text: "", error: "The database has not been read." }); break; }
      try {
        const source = d.kind;
        const w = writeDbcReport(d.db, { encoding: m.encoding, source });
        const blob = new Blob([encodeDbc(w.text, m.encoding) as BlobPart], { type: "application/octet-stream" });
        post({ type: "dbcWritten", job: m.job, dbId: m.dbId, blob, name, report: w.report, text: reportText(d.db, w.report, source) });
      } catch (e) {
        post({ type: "dbcWritten", job: m.job, dbId: m.dbId, blob: null, name, report: null, text: "", error: (e as Error).message });
      }
      break;
    }
    case "catalogue": {
      const { list, shifts, tl } = timeline(m.offsets);
      const sf = signalFiles(list, shifts);
      const cat = catalogue(sf);
      // One definition that cannot be checked must never keep the signal lists from updating.
      let calc: CalcStatus[];
      try { calc = calcStatus(compileCalcs(sf, calcDefs, cat).list); } catch (e) {
        calc = calcDefs.map((d) => ({ name: d.name.trim(), error: { message: `The calculated signals could not be checked: ${(e as Error)?.message ?? String(e)}`, where: "formula" }, trigger: "", inputs: [] }));
      }
      if (calcDefs.length) cat.messages.push(calcMessage(calcDefs));
      post({ type: "catalogue", qid: m.qid, cat, timeline: tl, calc });
      break;
    }
    case "calcDefs":
      calcDefs = m.defs;
      break;
    case "calcTest":
      enqueue("calcTest", async (task) => post({ type: "calcTest", qid: m.qid, out: await runCalcTest(m, task) }), (words) => post({
        type: "calcTest", qid: m.qid,
        out: { name: m.def.name, error: { message: `The working out stopped: ${words}`, where: "formula" }, trigger: "", inputs: [], n: 0, na: [], first: [], firstKnown: [], min: null, max: null, ms: 0, timeline: timeline(m.offsets).tl },
      }));
      break;
    case "series":
      enqueue("series", async (task) => {
        const { out, tl } = await seriesFor(m.refs, m.offsets, task);
        const transfer: ArrayBuffer[] = [];
        const list = out.map((o) => {
          let pyr: Pyramid | null = null;
          if (o.series) {
            // The plot's lowest/highest index is built here, next to the decoding, so the page's first draw is quick.
            if (o.series.v.length >= PYRAMID_FROM) {
              pyr = buildPyramid(o.series.v);
              for (const L of pyr.levels) transfer.push(L.lo.buffer as ArrayBuffer, L.hi.buffer as ArrayBuffer, L.nan.buffer as ArrayBuffer);
            }
            transfer.push(o.series.t.buffer as ArrayBuffer, o.series.v.buffer as ArrayBuffer);
          }
          return { ...o, pyr };
        });
        (self as unknown as Worker).postMessage({ type: "series", qid: m.qid, out: list, timeline: tl } as FromWorker, transfer);
      }, (words) => post({ type: "series", qid: m.qid, out: m.refs.map((ref) => ({ ref, series: null, reordered: 0, note: `not decoded: ${words}`, pyr: null })), timeline: timeline(m.offsets).tl }));
      break;
    case "stop":
      stopTasks(m.kind, m.tell);
      break;
    case "convert":
      void runConvert(m);
      break;
    case "exportPlan":
    case "export":
      void runExport(m);
      break;
    case "cancelJob": {
      const j = jobs.get(m.job);
      if (j) j.stop = true;
      break;
    }
    case "overview":
      enqueue("overview", (task) => runOverview(m, task), (words) => post({ type: "overview", qid: m.qid, files: [], diag: null, error: words }));
      break;
    case "diag":
      enqueue("diag", (task) => runDiag(m, task), (words) => post({ type: "diag", qid: m.qid, files: [], spn: [], timeline: timeline(m.offsets).tl, error: words }));
      break;
    case "dbConfig":
      dbAssign = m.assign;
      dbChoices = m.choices;
      userModes = m.modes ?? {};
      userDbModes = m.dbModes ?? {};
      rebuildDbSet();
      break;
  }
}

post({ type: "formats", list: FORMATS.map((f) => ({ id: f.id, label: f.label })), budget: budget.limit });
