// Diagnostics for one open file: fault code history from DM1 and DM2 (faults.ts) and bus health (health.ts). Pure:
// reads the frame store, so the worker runs it and sends the result to the page.
//
// DM1 and DM2 messages are taken, in file order, from:
//  - single frames with PGN 65226 (DM1) or 65227 (DM2) on channels read as J1939 (29-bit data frames only; remote,
//    error and CAN FD frames are not J1939 messages here, as in the trace);
//  - J1939 transport sessions carrying those PGNs that completed. A session that did not complete has no bytes: it
//    gives no message, so it shows as a missing DM1, never as a list.
// Each is decoded with dm.ts decodeDm(data, len, which); DM2 is decoded as DM2 so that "no codes" reads "no previously
// active fault codes". The end of the log, for an address that falls silent before it, is the latest frame time.
import { F_ERR, F_EXT, F_FD, F_RTR } from "./frames.ts";
import { splitId, PGN_DM1, PGN_DM2 } from "./j1939.ts";
import { decodeDm } from "./dm.ts";
import { FaultTracker } from "./faults.ts";
import type { FaultCode, SaTrack } from "./faults.ts";
import { computeHealthSteps } from "./health.ts";
import type { Health, HealthFrames, HealthOptions } from "./health.ts";
import type { TpSession } from "./j1939types.ts";
import { runSteps, STEP_FRAMES } from "./signals.ts";

export interface DiagFrames extends HealthFrames {
  data(i: number): Uint8Array;
  sessions: readonly (TpSession & { after: number })[];
}

/** A transport session without its bytes and frame list, for the page. */
export interface SessionRow {
  ch: number; sa: number; da: number; pgn: number; kind: TpSession["kind"]; size: number; packets: number;
  start: number; end: number; status: TpSession["status"]; note?: string; frames: number;
}

export interface FileDiag {
  fileId: number;
  name: string;
  /** ns added to this file's times to place them on the shared time line (the page adds it when showing times). */
  shift: number;
  j1939Channels: number[];
  dm1: number;
  dm2: number;
  codes: FaultCode[];
  addresses: SaTrack[];
  health: Omit<Health, "incompleteSessions" | "errorFrames"> & { incompleteSessions: SessionRow[]; errorFrames: [number, number][] };
}

/** Feeds every DM1 and DM2 message of the file, in file order, to a new tracker. */
export function trackFaults(s: DiagFrames, isJ: (ch: number) => boolean, gapNs: number): FaultRun { return runSteps(trackFaultsSteps(s, isJ, gapNs, s.count, s.sessions)); }

interface FaultRun { tracker: FaultTracker; dm1: number; dm2: number }

/** The same in steps, each giving the number of frames gone through: the first `count` frames, and these sessions. */
function* trackFaultsSteps(s: DiagFrames, isJ: (ch: number) => boolean, gapNs: number, count: number, ses: DiagFrames["sessions"]): Generator<number, FaultRun> {
  const tracker = new FaultTracker(gapNs);
  let dm1 = 0, dm2 = 0;
  let q = 0;
  let end = -Infinity; // the end of the log: the latest frame time
  const session = (x: TpSession) => {
    if (x.status !== "complete" || !x.data || !isJ(x.ch)) return;
    if (x.pgn !== PGN_DM1 && x.pgn !== PGN_DM2) return;
    const which = x.pgn === PGN_DM1 ? 1 : 2;
    if (which === 1) dm1++; else dm2++;
    tracker.add({ t: x.end, ch: x.ch, sa: x.sa, dm: which, result: decodeDm(x.data, x.data.length, which), via: "transport" });
  };
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % STEP_FRAMES === 0) yield i;
    const ti = s.t(i);
    if (ti > end) end = ti;
    // The low 16 bits of the PGN first: a quick test that nearly every frame fails.
    const pf = (s.id(i) >>> 8) & 0xffff;
    const flags = pf === (PGN_DM1 & 0xffff) || pf === (PGN_DM2 & 0xffff) ? s.flags(i) : 0;
    if ((flags & F_EXT) && !(flags & (F_ERR | F_RTR | F_FD))) {
      const ch = s.ch(i);
      if (isJ(ch)) {
        const j = splitId(s.id(i));
        if (j.pgn === PGN_DM1 || j.pgn === PGN_DM2) {
          const which = j.pgn === PGN_DM1 ? 1 : 2;
          if (which === 1) dm1++; else dm2++;
          const d = s.data(i);
          tracker.add({ t: s.t(i), ch, sa: j.sa, dm: which, result: decodeDm(d, d.length, which), via: "single" });
        }
      }
    }
    while (q < ses.length && ses[q].after <= i) session(ses[q++]);
  }
  while (q < ses.length) session(ses[q++]);
  // An address silent from its last DM1 to the end of the log: its open periods end "no DM1 ... until the end of the log".
  if (end > -Infinity) tracker.finish(end);
  return { tracker, dm1, dm2 };
}

export interface DiagOptions extends Omit<HealthOptions, "j1939Channels" | "sessions"> {
  dm1GapNs: number;
  isJ: (ch: number) => boolean;
  channels: number[];
}

export function diagnose(fileId: number, name: string, shift: number, s: DiagFrames, opts: DiagOptions): FileDiag { return runSteps(diagnoseSteps(fileId, name, shift, s, opts)); }

/** The same in steps, each giving the number of frames gone through, twice the file's frames in all. */
export function* diagnoseSteps(fileId: number, name: string, shift: number, s: DiagFrames, opts: DiagOptions): Generator<number, FileDiag> {
  // Both passes over the frames and sessions there are now: more can come between steps while the file is still read.
  const count = s.count, sessions = s.sessions.slice();
  const { tracker, dm1, dm2 } = yield* trackFaultsSteps(s, opts.isJ, opts.dm1GapNs, count, sessions);
  const jch = opts.channels.filter((c) => opts.isJ(c));
  const h = yield* computeHealthSteps(s, { ...opts, j1939Channels: new Set(jch), sessions, count });
  const slim = (x: TpSession): SessionRow => {
    const o: SessionRow = { ch: x.ch, sa: x.sa, da: x.da, pgn: x.pgn, kind: x.kind, size: x.size, packets: x.packets, start: x.start, end: x.end, status: x.status, frames: x.frames.length };
    if (x.note) o.note = x.note;
    return o;
  };
  return {
    fileId, name, shift, j1939Channels: jch, dm1, dm2,
    codes: tracker.faultCodes(), addresses: tracker.addresses(),
    health: { ...h, incompleteSessions: h.incompleteSessions.map(slim), errorFrames: [...h.errorFrames.entries()].sort((a, b) => a[0] - b[0]) },
  };
}
