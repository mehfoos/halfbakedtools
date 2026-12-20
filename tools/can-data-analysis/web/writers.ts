// Log writers: the shared contract, shared helpers and the registry of the four formats.
//
// Every writer is the tool's own code (owner decision D6), written from the same format facts the readers use; the
// facts and their sources are in each writer's header comment. Every writer is "Not yet checked" against the vendors'
// own tools until the owner has opened its output in them (owner decision D2, from about January 2027).
//
// Streaming: a writer is fed frames in batches with push(), each call returning the bytes to append to the output,
// and end() returns the last bytes. So an export of any size never sits whole in memory. BLF is the one format whose
// file header holds totals (sizes, object count, last time) known only at the end: after end(), header() returns the
// bytes that replace the start of the output (the first header().length bytes, which push() wrote as a placeholder of
// the same length). Text writers return null from header(). writeAll() does all of this for a list held in memory.
//
// What is written: data frames and remote frames. Error frames only where the format has a record for them that
// needs nothing the frame lacks (ASC `ErrorFrame` lines and BLF type 2 objects); elsewhere they are left out and
// counted. Events (status, statistics, comments, markers) and J1939 sessions are not passed to writers at all: the
// caller says how many were not written. Nothing is left out silently: report() counts every frame not written by
// reason, every frame written with something lost or assumed by reason, and header facts not written.
//
// Times: `t` is ns from the file's time zero, as the readers give it (frames.ts); start says which calendar time that
// zero is. A format whose header holds the start only to the millisecond (ASC date, TRC $STARTTIME by the
// specification, BLF SYSTEMTIME) gets the start cut to the whole millisecond, and the rest is added to every frame's
// time, so that start + time is unchanged.
import { DLC_TO_LEN, F_BRS, F_DIR_KNOWN, F_ERR, F_ESI, F_EXT, F_FD, F_RTR, F_TX, lenToDlc } from "./frames.ts";
import type { FileInfo, FormatId } from "./frames.ts";
import { AscWriter } from "./write-asc.ts";
import { TrcWriter } from "./write-trc.ts";
import { BlfWriter } from "./write-blf.ts";
import { CandumpWriter } from "./write-candump.ts";

/** One frame to write. Fields as in ReadSink.frame (frames.ts), with the data starting at 0. */
export interface WriteFrame {
  t: number;          // ns from the file's time zero
  id: number;
  ch: number;         // channel as the tool numbers it (1-based for ASC, TRC, BLF; candump: index of the name)
  flags: number;      // F_* bits from frames.ts
  dlc: number;        // length code 0 to 15, or -1 when the source gave none
  data: Uint8Array;   // at least `len` bytes
  len: number;        // data bytes present (0 for remote frames)
}

export interface WriteOptions {
  /** Calendar time of the time zero, as FileInfo.start; null when not known. */
  start: FileInfo["start"];
  /** Channel number in the output for a channel of the input; channels not listed keep their number. */
  channelMap?: Record<number, number>;
  /** candump only: interface name for each output channel; default "can" + (channel - 1), as python-can names them. */
  channelNames?: Record<number, string>;
  /** candump only: write 9 fraction digits (ns), as candump -N does, instead of 6 (µs, candump's default). */
  candumpNs?: boolean;
  /** BLF only: pack the containers with zlib (default true); false stores them unpacked. */
  compress?: boolean;
}

export interface WriteReport {
  /** Frames written. */
  written: number;
  /** Frames left out, by reason. */
  notWritten: Record<string, number>;
  /** Frames written with something lost or assumed, by reason. */
  changed: Record<string, number>;
  /** Facts about the whole file that could not be written as given (for example the start time). */
  notes: string[];
}

export interface LogWriter {
  /** Bytes to append for these frames (may be empty). */
  push(frames: WriteFrame[]): Uint8Array;
  /** The last bytes. Call once. */
  end(): Uint8Array;
  /** After end(): bytes that replace the start of the output (BLF file header), or null for text formats. */
  header(): Uint8Array | null;
  report(): WriteReport;
}

export interface WriterInfo {
  format: FormatId;
  label: string;
  extension: string;
  create(opts: WriteOptions): LogWriter;
}

/** The writers, by format. Factories are functions so that this table can be read while the modules load. */
export const WRITERS: Record<FormatId, WriterInfo> = {
  asc: { format: "asc", label: "Vector ASC", extension: ".asc", create: (o) => new AscWriter(o) },
  trc: { format: "trc", label: "PEAK TRC 2.1", extension: ".trc", create: (o) => new TrcWriter(o) },
  blf: { format: "blf", label: "Vector BLF", extension: ".blf", create: (o) => new BlfWriter(o) },
  candump: { format: "candump", label: "candump log", extension: ".log", create: (o) => new CandumpWriter(o) },
};

/** Writes a whole list of frames to one array (tests and small exports). Returns the bytes and the report. */
export function writeAll(format: FormatId, frames: WriteFrame[], opts: WriteOptions, batch = 1000):
  { bytes: Uint8Array; report: WriteReport } {
  const w = WRITERS[format].create(opts);
  const parts: Uint8Array[] = [];
  for (let i = 0; i < frames.length; i += batch) parts.push(w.push(frames.slice(i, i + batch)));
  parts.push(w.end());
  const bytes = concat(parts);
  const head = w.header();
  if (head) bytes.set(head, 0);
  return { bytes, report: w.report() };
}

// ---------------------------------------------------------------------------------------------------------------
// Shared helpers for the writer modules. They are used only inside functions, never while a module loads, because the
// writer modules and this one import each other.

export function concat(parts: Uint8Array[]): Uint8Array {
  let n = 0;
  for (const p of parts) n += p.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

/** ASCII text to bytes (the writers only produce ASCII; anything else would be a bug, so it is refused). */
export function ascii(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c > 0x7f) throw new Error("writer produced a character that is not ASCII");
    out[i] = c;
  }
  return out;
}

export const hexU = (v: number, w: number) => v.toString(16).toUpperCase().padStart(w, "0");

/** Data bytes as upper-case hex pairs joined by `sep`. */
export function hexBytes(data: Uint8Array, len: number, sep: string): string {
  let s = "";
  for (let i = 0; i < len; i++) s += (i ? sep : "") + hexU(data[i], 2);
  return s;
}

/** Counts and notes kept by every writer. */
export class Tally {
  written = 0;
  notWritten: Record<string, number> = {};
  changed: Record<string, number> = {};
  notes: string[] = [];
  skip(reason: string): null { this.notWritten[reason] = (this.notWritten[reason] ?? 0) + 1; return null; }
  change(reason: string): void { this.changed[reason] = (this.changed[reason] ?? 0) + 1; }
  report(): WriteReport {
    return { written: this.written, notWritten: { ...this.notWritten }, changed: { ...this.changed }, notes: this.notes.slice() };
  }
}

/** A frame checked and taken apart, ready for a writer. */
export interface Frame {
  t: number;            // whole ns, 0 or more
  id: number;
  ch: number;           // output channel
  ext: boolean;
  fd: boolean;
  brs: boolean;
  esi: boolean;
  rtr: boolean;
  err: boolean;
  dir: "Rx" | "Tx" | null;
  dlc: number;          // 0 to 15; -1 only on remote and error frames whose source gave none
  len: number;
  data: Uint8Array;
}

/** Labels for frames that cannot be written, used by every writer (shown to the user). */
export const WHY = {
  time: "time before the file's time zero, or not a number",
  channel: "channel not a whole number",
  id: "identifier out of range",
  fdRemote: "CAN FD frame marked remote (CAN FD has no remote frames)",
  classicFdBits: "BRS or ESI set on a Classical CAN frame",
  dlc: "length code not 0 to 15",
  length: "data length does not match the length code",
  remoteData: "remote frame with data bytes",
  short: "fewer data bytes than the stated length",
  remoteNoDlc: "remote frame without a length code",
  errorFrame: "error frame (this format has no error frame record this tool can fill)",
} as const;

/**
 * Checks a frame against what every format needs and takes it apart. Returns null (counted in `tally`) for a frame
 * no format can hold as given. A data frame with no length code gets the one its length implies (Classical CAN: the
 * length; CAN FD: the code of that exact length), which is not a guess. `fdFewerBytes`: the format can hold a CAN FD
 * frame with fewer data bytes than its length code says (BLF type 101, whose valid data bytes "can differ from DLC
 * value"); otherwise such a frame is not written. A CAN FD frame with no length code and a byte count that is not a
 * CAN FD length (9, for example) has no exact code and is not written, in every format.
 */
export function prepare(f: WriteFrame, opts: WriteOptions, tally: Tally, fdFewerBytes = false): Frame | null {
  if (!Number.isFinite(f.t) || f.t < 0) return tally.skip(WHY.time);
  const t = Math.round(f.t);
  if (!Number.isSafeInteger(t)) return tally.skip(WHY.time);
  const ch = opts.channelMap?.[f.ch] ?? f.ch;
  if (!Number.isSafeInteger(ch) || ch < 0) return tally.skip(WHY.channel);
  const ext = (f.flags & F_EXT) !== 0;
  if (!Number.isInteger(f.id) || f.id < 0 || f.id > (ext ? 0x1fffffff : 0x7ff)) return tally.skip(WHY.id);
  const fd = (f.flags & F_FD) !== 0, rtr = (f.flags & F_RTR) !== 0, err = (f.flags & F_ERR) !== 0;
  const brs = (f.flags & F_BRS) !== 0, esi = (f.flags & F_ESI) !== 0;
  const dir: Frame["dir"] = f.flags & F_DIR_KNOWN ? (f.flags & F_TX ? "Tx" : "Rx") : null;
  if (!Number.isInteger(f.dlc) || f.dlc < -1 || f.dlc > 15) return tally.skip(WHY.dlc);
  if (!Number.isInteger(f.len) || f.len < 0 || f.len > 64) return tally.skip(WHY.length);
  if (f.data.length < f.len) return tally.skip(WHY.short);
  const base = { t, id: f.id, ch, ext, fd, brs, esi, rtr, err, dir, data: f.data };
  if (err) return { ...base, dlc: f.dlc, len: f.len };
  if (fd && rtr) return tally.skip(WHY.fdRemote);
  if (!fd && (brs || esi)) return tally.skip(WHY.classicFdBits);
  if (rtr) {
    if (f.len !== 0) return tally.skip(WHY.remoteData);
    return { ...base, dlc: f.dlc, len: 0 };
  }
  let dlc = f.dlc;
  if (fd) {
    if (dlc === -1) {
      // Only a length that is itself a CAN FD length implies a code; for any other (9, 13, ...) the code would be a guess.
      dlc = lenToDlc(f.len);
      if (DLC_TO_LEN[dlc] !== f.len) return tally.skip(WHY.length);
    }
    if (DLC_TO_LEN[dlc] !== f.len && !(fdFewerBytes && f.len < DLC_TO_LEN[dlc])) return tally.skip(WHY.length);
  } else {
    if (dlc === -1) dlc = f.len;
    if (Math.min(dlc, 8) !== f.len) return tally.skip(WHY.length);
  }
  return { ...base, dlc, len: f.len };
}

/** Direction text for formats that must state one: unknown is written as Rx and counted. */
export function dirOrRx(f: Frame, tally: Tally): "Rx" | "Tx" {
  if (f.dir) return f.dir;
  tally.change("direction not known: written as Rx");
  return "Rx";
}

/** A start time cut to the whole millisecond, and the rest in ns (to be added to every frame's time). */
export interface Start { ms: number; restNs: number; text: string }

/**
 * Splits FileInfo.start for a format whose header holds whole milliseconds. The rest is taken to the whole µs, which
 * is all the readers give (fmt-trc.ts rounds $STARTTIME to the µs; ASC dates hold at most 6 decimals). Returns null,
 * with a note, when the start is not known or has no readable value.
 */
export function splitStart(start: WriteOptions["start"], tally: Tally, minYear: number): Start | null {
  if (!start) return null;
  if (start.ms === null || !Number.isFinite(start.ms)) {
    tally.notes.push(`Start time not written: "${start.text}" has no readable value`);
    return null;
  }
  let ms = Math.floor(start.ms);
  let restUs = Math.round((start.ms - ms) * 1000);
  if (restUs >= 1000) { ms += 1; restUs -= 1000; }
  const y = new Date(ms).getUTCFullYear();
  if (y < minYear || y > 9999) {
    tally.notes.push(`Start time not written: the year ${y} is outside what this format holds`);
    return null;
  }
  return { ms, restNs: restUs * 1000, text: start.text };
}

/** Wall-clock fields of a time read as if it were UTC (the start times carry no time zone, frames.ts). */
export function clock(ms: number) {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay(),
    hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds(), ms: d.getUTCMilliseconds(),
  };
}

/**
 * A time in ns as whole seconds and µs, for text formats with 6 decimals. The part below 1 µs is dropped (cut, not
 * rounded, as candump itself does: candump.c:240-242 divides the ns by 1000), and each frame where that loses
 * something is counted.
 */
export function secUs(ns: number, tally: Tally): { sec: number; us: number } {
  if (ns % 1000 !== 0) tally.change("time cut to the whole µs");
  const usTotal = Math.floor(ns / 1000);
  return { sec: Math.floor(usTotal / 1_000_000), us: usTotal % 1_000_000 };
}
