// Log file conversion: the frames of one or more open files, filtered, to another log format (plan "Convert", R11).
// Pure: it reads frames from the frame stores, writes them with the writers (writers.ts) and hands the bytes to a
// sink, in batches, so the output never has to sit whole in memory here. The caller (the worker) keeps the pieces as
// a Blob, which the browser may hold on disk.
//
// What goes in: the frames that pass the chosen channels, time range and identifier list, in time order on the shared
// time line (several files are merged by time, as the trace merges them: trace.ts buildView and mergeShifts). Data,
// remote and error frames go to the writer, which says what it wrote, left out and changed (WriteReport). Events
// (error details, controller states, statistics, comments) and J1939 transport sessions are not frames: they are
// counted here as not written. A session's own TP.CM and TP.DT frames are frames and are written like any other.
//
// Time zero of the output: one file keeps its own time zero and start time. Several files placed by their start times
// get the earliest start as time zero. Several files without start times keep each file's own zero (plus the offsets
// the user typed), and the output has no start time; the report says so.
import { buildView, defaultFilter, rowTime, isSess, sessOf } from "./trace.ts";
import type { FilterSpec, ViewFile } from "./trace.ts";
import type { FrameStore } from "./store.ts";
import type { FileInfo, FormatId } from "./frames.ts";
import { WRITERS } from "./writers.ts";
import type { WriteFrame, WriteReport } from "./writers.ts";

export interface ConvertFile {
  fileId: number;
  name: string;
  store: FrameStore;
  shift: number;
}

export interface ConvertSpec {
  format: FormatId;
  /** Channels to include, as "fileId:channel"; null = every channel. */
  channels: string[] | null;
  /** Output channel for an input channel ("fileId:channel" -> number); absent = same number. */
  channelMap: Record<string, number>;
  /** Seconds on the shared time line; null = open. */
  from: number | null;
  to: number | null;
  /** Identifier list as the trace's filter reads it (trace.ts parseIdRules); "" = every identifier. */
  ids: string;
  idMode: "include" | "exclude";
  /** BLF only: pack containers with zlib (default true). */
  compress?: boolean;
  /** candump only: 9 fraction digits (ns, as candump -N) instead of 6 (µs). Default false. */
  candumpNs?: boolean;
}

export interface ConvertResult {
  report: WriteReport;
  /** Frames that passed the filters and were given to the writer. */
  chosen: number;
  /** Events (error details, states, statistics, comments, markers) in the chosen range: not written, by kind. */
  events: Record<string, number>;
  /** J1939 transport sessions in the chosen range: not written as sessions (their frames are). */
  sessions: number;
  /** Time zero and start written, in words. */
  zero: string;
  cancelled: boolean;
}

/** The start time of the output and how time zero was chosen. */
export function outputStart(files: { name: string; info: FileInfo | null }[], byStart: boolean, ownZero = false): { start: FileInfo["start"]; zero: string } {
  if (files.length === 1) {
    const st = files[0].info?.start ?? null;
    return { start: st, zero: st ? `time zero of ${files[0].name} (${st.text})` : `time zero of ${files[0].name}; the file gives no start time` };
  }
  if (byStart) {
    let best = files[0];
    for (const f of files) if ((f.info!.start!.ms as number) < (best.info!.start!.ms as number)) best = f;
    return { start: best.info!.start, zero: `the earliest start time of the files (${best.name}: ${best.info!.start!.text}); the others are placed by their own start times` };
  }
  if (ownZero) return { start: null, zero: "each file's own time zero (plus any offset typed), because \"Start every file at zero\" was chosen; the output has no start time" };
  return { start: null, zero: "not every file gives a start time, so each file's times count from its own time zero (plus any offset typed); the output has no start time" };
}

/**
 * Writes the chosen frames of `files` (already shifted onto one time line) as `spec.format`, giving the bytes to
 * `sink` piece by piece. `pause` is awaited between batches (so the worker can hear "cancel"); `cancelled` is asked
 * then. BLF: after the last piece, `patchHead` receives the bytes that replace the start of the output.
 */
export async function convertLog(
  files: ConvertFile[], spec: ConvertSpec, start: FileInfo["start"],
  sink: (bytes: Uint8Array) => void, patchHead: (bytes: Uint8Array) => void,
  pause: (done: number, total: number) => Promise<void>, cancelled: () => boolean,
): Promise<Omit<ConvertResult, "zero">> {
  const filter: FilterSpec = { ...defaultFilter(), ids: spec.ids, idMode: spec.idMode, from: spec.from, to: spec.to };
  const vf: ViewFile[] = files.map((f) => ({ store: f.store, shift: f.shift }));
  const keep = spec.channels ? new Set(spec.channels) : null;
  // Sessions get rows (so they can be counted); their TP frames stay in (hideTp off).
  const view = buildView(vf, filter, undefined, { j1939: () => true, hideTp: false });
  const w = WRITERS[spec.format].create({ start, compress: spec.compress, candumpNs: spec.candumpNs });
  const events: Record<string, number> = {};
  let sessions = 0, chosen = 0;
  const BATCH = 4096;
  let batch: WriteFrame[] = [];
  const flush = () => { if (batch.length) { const b = w.push(batch); if (b.length) sink(b); batch = []; } };
  for (let r = 0; r < view.n; r++) {
    const slot = view.slot(r), i = view.row(r), f = files[slot], s = f.store;
    if (i < 0) {
      if (isSess(i)) {
        const x = s.sessions[sessOf(i)];
        if (!keep || keep.has(`${f.fileId}:${x.ch}`)) sessions++;
      } else {
        const e = s.events[-1 - i];
        if (!keep || e.ch === null || keep.has(`${f.fileId}:${e.ch}`)) events[e.kind] = (events[e.kind] ?? 0) + 1;
      }
      continue;
    }
    const ch = s.ch(i), ck = `${f.fileId}:${ch}`;
    if (keep && !keep.has(ck)) continue;
    const len = s.len(i);
    batch.push({ t: rowTime(vf, view, r), id: s.id(i), ch: spec.channelMap[ck] ?? ch, flags: s.flags(i), dlc: s.dlc(i), data: s.data(i), len });
    chosen++;
    if (batch.length >= BATCH) {
      flush();
      await pause(r + 1, view.n);
      if (cancelled()) return { report: w.report(), chosen, events, sessions, cancelled: true };
    }
  }
  flush();
  const tail = w.end();
  if (tail.length) sink(tail);
  const head = w.header();
  if (head) patchHead(head);
  return { report: w.report(), chosen, events, sessions, cancelled: false };
}
