// What one open file holds, for the Overview tab: frames over time, each identifier with its frame count, mean time
// between frames and the bytes that changed, and the error records; and the list "Worth a look" made from that and
// from the Diagnostics results (diag.ts). Pure: the worker runs the first part in steps, the page the second.
//
// Times are in the file's own count (ns), as read; the page adds `shift` to place them on the shared time line.
// Nothing here is estimated: a byte "changed" when it differs from the byte at the same place in that identifier's
// frame before (the trace's rule for underlined bytes), and the mean time leaves out intervals that go backwards, as
// the Diagnostics tab does (health.ts).
import { F_ERR, F_EXT, F_RTR } from "./frames.ts";
import type { LogEvent } from "./frames.ts";
import type { FileDiag } from "./diag.ts";
import { runSteps, STEP_FRAMES } from "./signals.ts";

/** What the overview needs from the frame store (FrameStore has all of it). */
export interface OverviewFrames {
  count: number;
  t(i: number): number;
  id(i: number): number;
  ch(i: number): number;
  flags(i: number): number;
  data(i: number): Uint8Array;
  channels: Iterable<number>;
  events: readonly (LogEvent & { attached?: number })[];
}

export interface IdRow {
  ch: number; id: number; ext: boolean;
  /** Message name from the databases, or null; `clash`: the databases differ and no choice has been made. */
  msg: string | null; clash: boolean;
  /** The definitions that decode it (Party.pid, dbset.ts), to find its signals in the list of signals. */
  pids: string[];
  count: number;
  /** Mean time between frames, ns; null with fewer than two frames in time order. */
  meanNs: number | null;
  /** Frames in each of ROW_BINS equal parts of the file's time. */
  bins: number[];
  /** Per byte place: how often it differed from this identifier's frame before. Remote frames are left out. */
  changes: number[];
}

/** Error records no more than ERROR_GAP_NS apart, as one entry. */
export interface ErrorRun { from: number; to: number; n: number }

export interface FileOverview {
  fileId: number; name: string; shift: number;
  /** Earliest and latest time of a frame or a timed event. */
  t0: number; t1: number;
  frames: number; channels: number[];
  /** Frames (error frames included) in each of LANE_BINS equal parts of the time. */
  bins: number[];
  errors: ErrorRun[]; errorCount: number;
  rows: IdRow[];
}

export const LANE_BINS = 150, ROW_BINS = 40;
export const ERROR_GAP_NS = 5e8;

export type NameOf = (ch: number, id: number, flags: number) => { label: string; clash: boolean; pids: string[] } | null;
interface Work { row: IdRow; last: number; sum: number; n: number; prev: Uint8Array; prevLen: number }

export function overviewOf(fileId: number, name: string, shift: number, s: OverviewFrames, nameOf: NameOf): FileOverview {
  return runSteps(overviewSteps(fileId, name, shift, s, nameOf));
}

/** In steps, each giving the number of frames gone through, twice the file's frames in all. */
export function* overviewSteps(fileId: number, name: string, shift: number, s: OverviewFrames, nameOf: NameOf): Generator<number, FileOverview> {
  const count = s.count, events = s.events.slice();
  let t0 = Infinity, t1 = -Infinity;
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % STEP_FRAMES === 0) yield i;
    const t = s.t(i);
    if (t < t0) t0 = t;
    if (t > t1) t1 = t;
  }
  for (const e of events) if (e.t !== null) { if (e.t < t0) t0 = e.t; if (e.t > t1) t1 = e.t; }
  if (t0 > t1) t0 = t1 = 0;
  const span = Math.max(1, t1 - t0);
  const bins = new Array<number>(LANE_BINS).fill(0), runs: ErrorRun[] = [];
  const error = (t: number) => {
    const r = runs[runs.length - 1];
    if (r && t >= r.from && t - r.to <= ERROR_GAP_NS) { r.n++; if (t > r.to) r.to = t; } else runs.push({ from: t, to: t, n: 1 });
  };
  const rows = new Map<number, Work>();
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % STEP_FRAMES === 0) yield count + i;
    const t = s.t(i), flags = s.flags(i), at = (t - t0) / span;
    bins[Math.min(LANE_BINS - 1, Math.floor(LANE_BINS * at))]++;
    if (flags & F_ERR) { error(t); continue; }
    const ch = s.ch(i), id = s.id(i), ext = (flags & F_EXT) !== 0;
    // One number per channel, identifier length and identifier (29 bits + 1 + the channel: exact below 2^53).
    const key = ch * 0x40000000 + (ext ? 0x20000000 : 0) + id;
    let w = rows.get(key);
    if (!w) {
      const nm = nameOf(ch, id, flags);
      w = { row: { ch, id, ext, msg: nm?.label ?? null, clash: nm?.clash ?? false, pids: nm?.pids ?? [], count: 0, meanNs: null, bins: new Array<number>(ROW_BINS).fill(0), changes: [] }, last: t, sum: 0, n: 0, prev: new Uint8Array(64), prevLen: -1 };
      rows.set(key, w);
    } else if (t >= w.last) { w.sum += t - w.last; w.n++; }
    w.last = t;
    w.row.count++;
    w.row.bins[Math.min(ROW_BINS - 1, Math.floor(ROW_BINS * at))]++;
    if (flags & F_RTR) continue;
    const d = s.data(i), c = w.row.changes;
    if (d.length > w.prev.length) { const p = new Uint8Array(d.length); p.set(w.prev); w.prev = p; }
    for (let j = 0; j < d.length; j++) {
      if (j >= c.length) c.push(0);
      if (j < w.prevLen && w.prev[j] !== d[j]) c[j]++;
      w.prev[j] = d[j];
    }
    w.prevLen = d.length;
  }
  // Error events that describe an error frame are that frame; the others are records of their own.
  for (const e of events) if (e.kind === "error" && e.t !== null && !((e.attached ?? -1) >= 0)) error(e.t);
  const errors = joinRuns(runs);
  return {
    fileId, name, shift, t0, t1, frames: count, channels: [...s.channels].sort((a, b) => a - b), bins,
    errors, errorCount: errors.reduce((n, r) => n + r.n, 0),
    rows: [...rows.values()].map((w) => ({ ...w.row, meanNs: w.n ? w.sum / w.n : null })),
  };
}

function joinRuns(runs: ErrorRun[]): ErrorRun[] {
  const out: ErrorRun[] = [];
  for (const r of runs.slice().sort((a, b) => a.from - b.from)) {
    const p = out[out.length - 1];
    if (p && r.from - p.to <= ERROR_GAP_NS) { p.n += r.n; p.to = Math.max(p.to, r.to); } else out.push({ ...r });
  }
  return out;
}

// ---------------------------------------------------------------- worth a look

export type FindingKind = "error" | "gap" | "fault";
/** One entry of "Worth a look". Times in the file's own count, ns: `t` is where its link leads. */
export interface Finding { kind: FindingKind; t: number; text: string; spans: { from: number; to: number }[] }

const num = (v: number, digits: number) => v.toLocaleString("en-GB", { maximumFractionDigits: digits, useGrouping: false });
/** A length of time in words: ms below a second, seconds above. */
export function lengthText(ns: number): string { return ns < 1e9 ? `${num(ns / 1e6, ns < 1e7 ? 2 : 1)} ms` : `${num(ns / 1e9, 1)} s`; }
const plural = (n: number, one: string) => `${n.toLocaleString("en-GB")} ${one}${n === 1 ? "" : "s"}`;

/**
 * Error records, messages missing for longer than their limit (one entry per message, at its longest gap) and DM1
 * fault codes (one entry per code, at its first period), by time. A message without a limit (no cycle time in a
 * database, none set under Diagnostics) cannot be checked and is not listed.
 */
export function findingsOf(f: FileOverview, d: FileDiag | null, idText: (id: number, ext: boolean) => string): Finding[] {
  const out: Finding[] = f.errors.map((e) => ({
    kind: "error", t: e.from, spans: [{ from: e.from, to: e.to }], text: `${plural(e.n, "error record")}${e.to > e.from ? ` within ${lengthText(e.to - e.from)}` : ""}`,
  }));
  if (d) {
    const jch = new Set(d.j1939Channels);
    for (const r of d.health.rows) {
      // On J1939 channels a 29-bit message is followed by PGN and source address, as its identifier can vary.
      if (!r.gapCount || !r.threshold || (r.kind === "id" && r.ext && jch.has(r.ch))) continue;
      const long = r.gaps.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));
      const who = r.msg?.name ?? (r.kind === "pgn-sa" ? `PGN ${r.pgn} from address ${r.sa}` : idText(r.id, r.ext));
      const limit = r.threshold.from === "user" ? `your limit is ${lengthText(r.threshold.ns)}` : `the database expects one every ${lengthText(r.msg!.cycleTimeMs! * 1e6)}`;
      const where = long.toEnd ? ", until the end of the log" : long.fromStart ? ", from the start of the log" : "";
      out.push({
        kind: "gap", t: long.from, spans: r.gaps.map((g) => ({ from: g.from, to: g.to })),
        text: `${who}: ${r.gapCount === 1 ? "no frame" : `${plural(r.gapCount, "gap")}, the longest`} for ${lengthText(long.to - long.from)}${where} (${limit})`,
      });
    }
    for (const c of d.codes) {
      const ps = c.dm1?.periods ?? [];
      if (!ps.length) continue;
      const end = (p: (typeof ps)[number]) => p.end ?? p.lastListed, total = ps.reduce((n, p) => n + end(p) - p.start, 0);
      const code = c.spn === null || c.fmi === null ? `Fault code ${c.raw} (number not read)` : `Fault code SPN ${c.spn}, FMI ${c.fmi}`;
      out.push({
        kind: "fault", t: ps[0].start, spans: ps.map((p) => ({ from: p.start, to: end(p) })),
        text: `${code} from address ${c.sa}, ${total > 0 ? `listed for ${lengthText(total)}${ps.length > 1 ? ` in ${ps.length} periods` : ""}` : "listed once"}`,
      });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/** From and to (seconds as typed, in the file's own time) as ns inside the file, or words saying what is wrong. */
export function readStretch(from: string, to: string, f: { t0: number; t1: number }): { t0: number; t1: number } | string {
  const a = from.trim() === "" ? f.t0 : Number(from) * 1e9, b = to.trim() === "" ? f.t1 : Number(to) * 1e9;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "From and to must be numbers of seconds.";
  const t0 = Math.max(f.t0, Math.min(a, b)), t1 = Math.min(f.t1, Math.max(a, b));
  return t1 > t0 ? { t0, t1 } : "This stretch holds no time inside the log.";
}
