// Bus health: checks the tool computes from the log itself (plan, "Checks the tool computes itself"). Pure: it reads
// frames back through a small interface that FrameStore (store.ts) fulfils, so the user can change a threshold or the
// bit rate and run it again without reading the file again.
//
// What it gives:
// - Per identifier on each channel, and per PGN and source address on channels read as J1939 (j1939.ts splitId): the
//   frame count, the smallest, mean and largest time between frames (intervals that go backwards, where the file's
//   times do, are counted in `backwards` and left out of these three), and gaps longer than a threshold. The threshold
//   is the user's, or the database cycle time (GenMsgCycleTime, dbc.ts) times `cycleMultiple`; each row says which.
//   A message that stops before the end of the log, or starts after its beginning, gets a gap from its last frame to
//   the end of the log (`toEnd`), or from the beginning of the log to its first frame (`fromStart`), when that is
//   longer than the threshold. The log's beginning and end are the earliest and latest frame times in the file.
//   The default multiple (DEFAULT_CYCLE_MULTIPLE = 2) is the tool's own choice, to leave room for timing jitter; the
//   user can set 1 to flag every interval longer than the cycle time.
// - Frames whose length differs from the database message's length, and identifiers with no database entry (only when
//   a lookup is given). Remote frames carry no data and are not compared. A database length above what one frame
//   holds (8 bytes classic, 64 bytes CAN FD) is a message sent by transport: such frames are counted as "not compared".
// - Transport sessions that did not complete (tp.ts statuses), error records and controller states from the reader's
//   events. A file with no error records says so in those words; it never says "no errors" (plan, "What the tool can
//   and cannot say").
// - Bus load per channel:
//   1. From the file's own statistics records when the channel has any with a load figure: ASC "Statistic:" lines,
//      field B as written (for example "0.04%"; fmt-asc.ts; read as the logger's bus load per the plan's "Low-level
//      events by format" table; no format source defines the field: Not yet checked), and BLF object 4, "bus load
//      (1/100 %)" (fmt-blf.ts). These are shown as given, with their times.
//   2. Otherwise, with a bit rate the user enters, a LOWER BOUND ("at least") from frame lengths without stuff bits.
//      Bits per classic data frame, from Robert Bosch GmbH, "CAN Specification Version 2.0" (September 1991), Part B,
//      "Data Frame" (pages 43-49) and "Interframe Space" (page 53), read on 20 Dec 2026 in the copy at
//      https://acoustics.sabanciuniv.edu/ee308/doc/can2spec.pdf through an automated page reader (to be re-read by a
//      person: Not yet checked). Since 23 Dec 2026 the cited copy is https://customdesignspros.github.io/wp-content/uploads/CAN-specification.pdf
//      (same edition, 73 pages; pages 43, 49, 53 and 58 hold the same sections), and the same counts in the Wikipedia article "CAN bus" (frame format tables, read
//      20 Dec 2026); not checked against ISO 11898-1:
//        start of frame 1; arbitration field 12 (standard: 11-bit identifier, RTR) or 32 (extended: 11-bit identifier,
//        SRR, IDE, 18-bit identifier, RTR); control field 6; data field 8 per byte (0 for a remote frame); CRC sequence
//        15 and CRC delimiter 1; ACK slot and delimiter 2; end of frame 7; intermission 3 (part of the interframe space,
//        which the bus spends between frames).
//      So a standard frame is at least 47 + 8n bits and an extended frame 67 + 8n bits for n data bytes. Stuff bits
//      (inserted after five equal bits in the stuffed fields, Bosch Part B, "Bit Stream Coding", page 58) only add to this.
//      Why the result is a lower bound: frames on one bus do not overlap, so whatever instant in a frame the logger
//      stamps, every frame between the first and the last counted frame of a stretch lies wholly inside the time from
//      the first stamp to the last. The first and the last frame are therefore left out of the bits, and the stretch is
//      widened by the file's time resolution at each end when it is known. This assumes the time stamps are in order
//      and accurate to that resolution; a channel whose times go backwards is not computed. Error frames (no length
//      known) and CAN FD frames are left out, which only lowers the figure.
//   3. CAN FD frames: no source for the CAN FD frame layout and bit rate switch timing has been read, so their bits
//      are not computed ("not computed for CAN FD frames"); a channel with only CAN FD frames gets no figure.

import { F_EXT, F_FD, F_RTR, F_ERR } from "./frames.ts";
import type { LogEvent } from "./frames.ts";
import type { DbMessage } from "./dbtypes.ts";
import type { TpSession } from "./j1939types.ts";
import { splitId } from "./j1939.ts";
import { runSteps, STEP_FRAMES } from "./signals.ts";

/** What health needs from the frame store (FrameStore has all of it). */
export interface HealthFrames {
  count: number;
  t(i: number): number;
  id(i: number): number;
  ch(i: number): number;
  flags(i: number): number;
  len(i: number): number;
  events: readonly (LogEvent & { attached?: number })[];
}

export const DEFAULT_CYCLE_MULTIPLE = 2;
/** Note on an "at least" figure when the file's time resolution is not known. */
export const RES_UNKNOWN = "the file does not state its time resolution, so the stretch is not widened for it: " +
  "if the time stamps are coarse (for example cut to the ms), the figure can be higher than the true load";
/** Note on an "at least" figure (whole or a window) above 100 %. */
export const OVER_100 = "a figure above 100 % is not possible: the bit rate entered is lower than the bus's, " +
  "or the time stamps are coarser than the file states";
/** Gaps kept per row; any more are counted, not kept. */
export const MAX_GAPS_PER_ROW = 1000;
/** Error and state events kept in the lists; any more are counted, not kept. */
export const MAX_EVENTS_LISTED = 10000;
/** Frames listed as examples of a length that differs from the database. */
export const LENGTH_EXAMPLES = 5;

/** Bits of a classic CAN frame without stuff bits, intermission included (see the header). */
export function classicFrameBits(ext: boolean, remote: boolean, len: number): number {
  return (ext ? 67 : 47) + (remote ? 0 : 8 * len);
}

export interface HealthOptions {
  /** The user's gap threshold in ns, or null/undefined: none. */
  gapNs?: number | null;
  /** True: the user's threshold applies even where the database gives a cycle time. */
  userOverCycle?: boolean;
  cycleMultiple?: number;
  /** Finds the database message for a frame (the page's matching rules); none given: no database checks. */
  findMessage?: ((ch: number, id: number, ext: boolean) => DbMessage | null) | null;
  /** Channels read as J1939: their 29-bit frames also get rows per PGN and source address. */
  j1939Channels?: ReadonlySet<number>;
  /** Only the first so many frames; none given: all there are at the start. */
  count?: number;
  /** Transport sessions (FrameStore.sessions). */
  sessions?: readonly TpSession[];
  /** Bit rate in bit/s, the same for every channel or per channel. */
  bitRate?: number | ReadonlyMap<number, number> | null;
  /** Length of the windows for bus load over time, in ns (windows start at the file's time zero); none: no windows. */
  windowNs?: number | null;
  /** The file's time resolution in ns (FileInfo.resolutionNs); 0 or none: not known, no widening. */
  resolutionNs?: number;
}

export interface RateRow {
  ch: number;
  kind: "id" | "pgn-sa";
  /** "id" rows: the identifier. "pgn-sa" rows: the first identifier seen. */
  id: number;
  ext: boolean;
  pgn: number | null;
  sa: number | null;
  /** "pgn-sa" rows: the distinct identifiers seen (priority and destination differ), at most 16. */
  ids: number[];
  count: number;
  remote: number;
  first: number;
  last: number;
  /** Time between consecutive frames of the row, in ns; null with fewer than 2 frames. */
  minNs: number | null;
  meanNs: number | null;
  maxNs: number | null;
  /** Intervals that were negative (the file's times went backwards). */
  backwards: number;
  /** The database message, when a lookup was given and found one (for "pgn-sa" rows: that of the first identifier). */
  msg: { name: string; length: number; cycleTimeMs: number | null } | null;
  threshold: { ns: number; from: "user" | "cycle time" } | null;
  /** Gaps between two frames, and (flagged) from the beginning of the log to the first frame and from the last frame
   *  to the end of the log. */
  gaps: { from: number; to: number; fromStart?: boolean; toEnd?: boolean }[];
  gapCount: number;
  /** Frames whose data length differs from the database message's length. */
  lengthDiffers: number;
  lengthExamples: number[];
  /** Data frames not compared because the database length is more than one frame holds (sent by transport). */
  lengthNotCompared: number;
  /** Distinct data lengths seen (remote frames left out), ascending. */
  lengths: number[];
}

export interface StatsRecord { t: number | null; text: string; value: string | null; percent: number | null }

export interface BusLoad {
  ch: number;
  method: "file" | "at least" | "not computed";
  why?: string;
  /** The file's own statistics records for this channel (all of them, with or without a load figure). */
  file: StatsRecord[];
  bitRate: number | null;
  /** "at least" only. */
  atLeastPct?: number | null;
  /** Classic frames counted, their bits (first and last of the stretch left out), and the stretch's time. */
  frames?: number;
  bits?: number;
  spanNs?: number;
  fdLeftOut: number;
  errorLeftOut: number;
  windows?: { start: number; frames: number; atLeastPct: number }[];
  note?: string;
}

export interface Health {
  rows: RateRow[];
  /** "id" rows with no database entry (only when a lookup was given). */
  noDbEntry: RateRow[];
  dbChecked: boolean;
  incompleteSessions: TpSession[];
  sessionsByStatus: [TpSession["status"], number][];
  errorFrames: Map<number, number>;
  errorEvents: { t: number | null; ch: number | null; text: string; attachedToFrame: boolean }[];
  errorEventCount: number;
  stateEvents: { t: number | null; ch: number | null; text: string }[];
  stateEventCount: number;
  /** "this file holds no error records" when there are none; null otherwise. */
  errorWords: string | null;
  busLoad: BusLoad[];
  /** Statistics records with no channel (kept here, as no channel's bus load can use them). */
  statsNoChannel: StatsRecord[];
}

interface RowWork { row: RateRow; lastT: number; sum: number; intervals: number; minT: number; maxT: number; dbLen: number | null }

interface LoadWork {
  n: number; bits: number; firstBits: number; lastBits: number; firstT: number; lastT: number; unordered: boolean;
  fd: number; err: number;
  win: Map<number, { n: number; bits: number; firstBits: number; lastBits: number }>;
}

function parsePercent(s: string): number | null {
  const m = /^\s*([0-9]+(?:\.[0-9]+)?)\s*%?\s*$/.exec(s);
  return m ? Number(m[1]) : null;
}

/** The bus load figure of a statistics event, as written and as a percentage, or null. */
export function statsLoad(e: LogEvent): { value: string; percent: number | null } | null {
  const f = e.fields;
  if (!f) return null;
  if (f["BLF type"] === 4 && typeof f["bus load (1/100 %)"] === "number") {
    const v = f["bus load (1/100 %)"] as number;
    return { value: `${v} (1/100 %)`, percent: v / 100 };
  }
  if (typeof f.B === "string") return { value: f.B, percent: parsePercent(f.B) };
  return null;
}

export function computeHealth(src: HealthFrames, opts: HealthOptions = {}): Health { return runSteps(computeHealthSteps(src, opts)); }

/** The same in steps, each giving the source's frames plus the number gone through (the second pass of diag.ts). */
export function* computeHealthSteps(src: HealthFrames, opts: HealthOptions = {}): Generator<number, Health> {
  const mult = opts.cycleMultiple ?? DEFAULT_CYCLE_MULTIPLE;
  const userGap = opts.gapNs && opts.gapNs > 0 ? opts.gapNs : null;
  const find = opts.findMessage ?? null;
  const j1939 = opts.j1939Channels ?? new Set<number>();
  const res = opts.resolutionNs && opts.resolutionNs > 0 ? opts.resolutionNs : 0;
  const W = opts.windowNs && opts.windowNs > 0 ? opts.windowNs : null;
  const rows = new Map<string, RowWork>();
  const loads = new Map<number, LoadWork>();
  const errorFrames = new Map<number, number>();

  const newRow = (key: string, kind: RateRow["kind"], ch: number, id: number, ext: boolean, t: number): RowWork => {
    const msg = find ? find(ch, id, ext) : null;
    const cyc = msg && msg.cycleTimeMs !== undefined && msg.cycleTimeMs > 0 ? msg.cycleTimeMs : null;
    let threshold: RateRow["threshold"] = null;
    if (userGap !== null && (opts.userOverCycle || cyc === null)) threshold = { ns: userGap, from: "user" };
    else if (cyc !== null) threshold = { ns: cyc * 1e6 * mult, from: "cycle time" };
    let pgn: number | null = null, sa: number | null = null;
    if (kind === "pgn-sa") { const j = splitId(id); pgn = j.pgn; sa = j.sa; }
    const row: RateRow = {
      ch, kind, id, ext, pgn, sa, ids: kind === "pgn-sa" ? [id] : [], count: 0, remote: 0, first: t, last: t,
      minNs: null, meanNs: null, maxNs: null, backwards: 0,
      msg: msg ? { name: msg.name, length: msg.length, cycleTimeMs: cyc } : null,
      threshold, gaps: [], gapCount: 0, lengthDiffers: 0, lengthExamples: [], lengthNotCompared: 0, lengths: [],
    };
    const w: RowWork = { row, lastT: t, sum: 0, intervals: 0, minT: t, maxT: t, dbLen: msg ? msg.length : null };
    rows.set(key, w);
    return w;
  };

  const step = (w: RowWork, i: number, t: number, id: number, flags: number, len: number) => {
    const r = w.row;
    if (r.count > 0) {
      const d = t - w.lastT;
      if (d < 0) r.backwards++;
      else {
        r.minNs = r.minNs === null ? d : Math.min(r.minNs, d);
        r.maxNs = r.maxNs === null ? d : Math.max(r.maxNs, d);
        w.sum += d;
        w.intervals++;
      }
      if (r.threshold && d > r.threshold.ns) {
        r.gapCount++;
        if (r.gaps.length < MAX_GAPS_PER_ROW) r.gaps.push({ from: w.lastT, to: t });
      }
    }
    r.count++;
    r.last = t;
    w.lastT = t;
    if (t < w.minT) w.minT = t;
    if (t > w.maxT) w.maxT = t;
    if (r.kind === "pgn-sa" && r.ids.length < 16 && !r.ids.includes(id)) r.ids.push(id);
    if (flags & F_RTR) { r.remote++; return; }
    if (!r.lengths.includes(len)) { r.lengths.push(len); r.lengths.sort((a, b) => a - b); }
    if (w.dbLen === null) return;
    if (w.dbLen > (flags & F_FD ? 64 : 8)) { r.lengthNotCompared++; return; }
    if (len !== w.dbLen) {
      r.lengthDiffers++;
      if (r.lengthExamples.length < LENGTH_EXAMPLES) r.lengthExamples.push(i);
    }
  };

  // The rows an identifier feeds, found once per identifier: by channel, size and identifier.
  const feeds = new Map<number, { id: RowWork; pgn: RowWork | null }>();
  const feedOf = (key: number, ch: number, id: number, ext: boolean, t: number) => {
    const own = newRow(`${ch}:${ext ? "x" : "s"}:${id}`, "id", ch, id, ext, t);
    let pgn: RowWork | null = null;
    if (ext && j1939.has(ch)) {
      const j = splitId(id), kp = `${ch}:p:${j.pgn}:${j.sa}`;
      pgn = rows.get(kp) ?? newRow(kp, "pgn-sa", ch, id, ext, t);
    }
    const f = { id: own, pgn };
    feeds.set(key, f);
    return f;
  };

  let logFirst = Infinity, logLast = -Infinity;
  const count = opts.count ?? src.count;
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % STEP_FRAMES === 0) yield count + i;
    const t = src.t(i), id = src.id(i), ch = src.ch(i), flags = src.flags(i), len = src.len(i);
    if (t < logFirst) logFirst = t;
    if (t > logLast) logLast = t;
    let lw = loads.get(ch);
    if (!lw) loads.set(ch, (lw = { n: 0, bits: 0, firstBits: 0, lastBits: 0, firstT: 0, lastT: 0, unordered: false, fd: 0, err: 0, win: new Map() }));
    if (flags & F_ERR) { errorFrames.set(ch, (errorFrames.get(ch) ?? 0) + 1); lw.err++; continue; }
    const ext = (flags & F_EXT) !== 0;
    const key = (ch * 2 + (ext ? 1 : 0)) * 2 ** 32 + id;
    const to = feeds.get(key) ?? feedOf(key, ch, id, ext, t);
    step(to.id, i, t, id, flags, len);
    if (to.pgn) step(to.pgn, i, t, id, flags, len);
    // Bus load.
    if (flags & F_FD) { lw.fd++; continue; }
    const bits = classicFrameBits(ext, (flags & F_RTR) !== 0, len);
    if (lw.n === 0) { lw.firstT = t; lw.firstBits = bits; }
    else if (t < lw.lastT) lw.unordered = true;
    lw.n++; lw.bits += bits; lw.lastBits = bits; lw.lastT = t;
    if (W !== null) {
      const k = Math.floor(t / W);
      const x = lw.win.get(k);
      if (!x) lw.win.set(k, { n: 1, bits, firstBits: bits, lastBits: bits });
      else { x.n++; x.bits += bits; x.lastBits = bits; }
    }
  }

  const out: RateRow[] = [];
  for (const w of rows.values()) {
    const r = w.row;
    if (w.intervals > 0) r.meanNs = w.sum / w.intervals;
    if (r.threshold) {
      // A message that starts late or stops early: gaps from the beginning of the log and to its end.
      if (w.minT - logFirst > r.threshold.ns) {
        r.gapCount++;
        r.gaps.unshift({ from: logFirst, to: w.minT, fromStart: true });
        if (r.gaps.length > MAX_GAPS_PER_ROW) r.gaps.pop();
      }
      if (logLast - w.maxT > r.threshold.ns) {
        r.gapCount++;
        if (r.gaps.length < MAX_GAPS_PER_ROW) r.gaps.push({ from: w.maxT, to: logLast, toEnd: true });
      }
    }
    out.push(r);
  }
  out.sort((a, b) => a.ch - b.ch || (a.kind === b.kind ? 0 : a.kind === "id" ? -1 : 1) ||
    (a.kind === "id" ? (a.ext === b.ext ? a.id - b.id : a.ext ? 1 : -1) : (a.pgn! - b.pgn! || a.sa! - b.sa!)));

  // Events.
  const errorEvents: Health["errorEvents"] = [];
  const stateEvents: Health["stateEvents"] = [];
  const stats = new Map<number, StatsRecord[]>();
  const statsNoChannel: StatsRecord[] = [];
  let errorEventCount = 0, stateEventCount = 0, unattachedErrors = 0;
  for (const e of src.events) {
    if (e.kind === "error") {
      errorEventCount++;
      const attachedToFrame = e.attached !== undefined && e.attached >= 0;
      if (!attachedToFrame) unattachedErrors++;
      if (errorEvents.length < MAX_EVENTS_LISTED) errorEvents.push({ t: e.t, ch: e.ch, text: e.text, attachedToFrame });
    } else if (e.kind === "status") {
      stateEventCount++;
      if (stateEvents.length < MAX_EVENTS_LISTED) stateEvents.push({ t: e.t, ch: e.ch, text: e.text });
    } else if (e.kind === "stats") {
      const l = statsLoad(e);
      const rec: StatsRecord = { t: e.t, text: e.text, value: l ? l.value : null, percent: l ? l.percent : null };
      if (e.ch === null) { statsNoChannel.push(rec); continue; }
      let list = stats.get(e.ch);
      if (!list) stats.set(e.ch, (list = []));
      list.push(rec);
    }
  }
  let errorFrameTotal = 0;
  for (const n of errorFrames.values()) errorFrameTotal += n;
  const errorWords = errorFrameTotal + unattachedErrors === 0 ? "this file holds no error records" : null;

  // Bus load.
  const rate = (ch: number): number | null => {
    const b = opts.bitRate;
    if (b === null || b === undefined) return null;
    const v = typeof b === "number" ? b : b.get(ch);
    return v !== undefined && v > 0 ? v : null;
  };
  const busLoad: BusLoad[] = [];
  const chans = [...new Set([...loads.keys(), ...stats.keys()])].sort((a, b) => a - b);
  for (const ch of chans) {
    const lw = loads.get(ch);
    const file = stats.get(ch) ?? [];
    const br = rate(ch);
    const b: BusLoad = { ch, method: "not computed", file, bitRate: br, fdLeftOut: lw?.fd ?? 0, errorLeftOut: lw?.err ?? 0 };
    if (file.some((s) => s.value !== null)) { b.method = "file"; busLoad.push(b); continue; }
    if (!lw || lw.n === 0) b.why = lw && lw.fd ? "not computed for CAN FD frames" : "no frames to count";
    else if (br === null) b.why = "no bit rate entered";
    else if (lw.unordered) b.why = "time stamps go backwards on this channel";
    else {
      const counted = lw.n >= 3 ? lw.bits - lw.firstBits - lw.lastBits : 0;
      const span = lw.lastT - lw.firstT + 2 * res;
      b.method = "at least";
      b.frames = lw.n;
      b.bits = counted;
      b.spanNs = span;
      b.atLeastPct = span > 0 ? (counted / (span / 1e9 * br)) * 100 : null;
      if (b.atLeastPct === null) b.why = "all counted frames have the same time stamp";
      if (W !== null) {
        b.windows = [...lw.win.entries()].sort((x, y) => x[0] - y[0]).map(([k, x]) => ({
          start: k * W, frames: x.n,
          atLeastPct: ((x.n >= 3 ? x.bits - x.firstBits - x.lastBits : 0) / ((W + 2 * res) / 1e9 * br)) * 100,
        }));
      }
      const notes: string[] = [];
      if (lw.fd) notes.push("not computed for CAN FD frames: they are left out, so the figure is lower than it could be");
      if (res === 0) notes.push(RES_UNKNOWN);
      if ((b.atLeastPct ?? 0) > 100 || (b.windows ?? []).some((x) => x.atLeastPct > 100)) notes.push(OVER_100);
      if (notes.length) b.note = notes.join("; ");
    }
    busLoad.push(b);
  }

  // Transport sessions.
  const sessions = opts.sessions ?? [];
  const byStatus = new Map<TpSession["status"], number>();
  for (const s of sessions) byStatus.set(s.status, (byStatus.get(s.status) ?? 0) + 1);

  return {
    rows: out,
    noDbEntry: find ? out.filter((r) => r.kind === "id" && r.msg === null) : [],
    dbChecked: find !== null,
    incompleteSessions: sessions.filter((s) => s.status !== "complete"),
    sessionsByStatus: [...byStatus.entries()],
    errorFrames,
    errorEvents, errorEventCount,
    stateEvents, stateEventCount,
    errorWords,
    busLoad,
    statsNoChannel,
  };
}
