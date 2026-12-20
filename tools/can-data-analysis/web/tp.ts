// J1939 transport protocol (TP) reassembly: broadcast announce (BAM) and request to send / clear to send (RTS/CTS)
// sessions, rebuilt from the TP.CM and TP.DT frames of a log. Pure; fed frames in file order.
//
// Sources (none is the SAE standard J1939-21, which this project has not read; every rule is "Not yet checked against
// the SAE standard"):
// - [css] CSS Electronics, "J1939 Explained - A Simple Intro", read 20 Dec 2026: TP.CM = PGN 0xEC00, TP.DT = PGN
//   0xEB00; BAM control byte 0x20; RTS/CTS control bytes "0x10, 0x11, 0x13" (the page does not say which is which);
//   the receiver controls an RTS/CTS session through CTS messages; TP.DT byte 1 is a sequence counter 1 to 255 and
//   the other 7 bytes carry data; at most 7 x 255 = 1785 bytes; "Unused bytes in the last packet are padded with 0xFF".
// - [pj] pretty_j1939 (Apache-2.0, Copyright (c) 2019-2026 National Motor Freight Traffic Association Inc.), commit
//   8dcd955, describe.py lines 1517-1590: control bytes 32 = BAM, 16 = RTS, 19 = end-of-message acknowledge,
//   255 = connection abort; total size in data bytes 2-3 (low byte first), packet count in byte 4, transported PGN
//   in bytes 6-8 (low byte first); TP.DT data placed at (sequence number - 1) x 7.
// - [kernel] Linux kernel Documentation/networking/j1939.rst, commit 1e61db4: TP carries up to 1785 bytes (line 90);
//   a duplicate sequence number is a protocol error (line 1106); retransmission requests exist (line 1128).
// Control byte 17 = clear to send is NOT confirmed by any of these: [css] lists 0x11 without naming it.
// No source read gives timeout values, so no session is ever reported "timed out".
//
// What this module does (the design in the plan's "Transport protocol" section):
// - Only 29-bit data frames of exactly PGN 0xEC00 / 0xEB00 (EDP and DP both 0) are used. 11-bit, remote, error and
//   CAN FD frames are ignored (J1939 on CAN FD and the extended transport protocol, PGNs 0xC800 / 0xC700, are out of
//   scope until phase 10: their frames stay in the trace as they are).
// - A session is keyed by channel, originator (source address of the BAM/RTS) and destination (0xFF for BAM).
//   TP.DT frames come from the originator; CTS and end-of-message acknowledge come from the receiver, so they are
//   matched with source and destination swapped. An abort may come from either side: both directions are tried.
//   Different keys run in parallel.
// - Packets must arrive in order 1, 2, 3, ... with no gap. Any other number marks the session "out of sequence" for
//   good (its later frames still belong to it). The one exception: in an RTS/CTS session, the first packet after a
//   CTS may go back to any number already received, taken as a retransmission the receiver asked for; it and the
//   packets that follow it, which must again be consecutive, replace the earlier copies (as [pj], which writes each
//   packet at its number's place), and new packets must then carry on without a gap. The CTS bytes themselves are not
//   read (no source read gives their layout). A repeated packet with no CTS before its run is out of sequence
//   ([kernel] line 1106 counts a duplicate sequence number as a protocol error).
// - BAM completes on its last packet; RTS/CTS completes on the receiver's end-of-message acknowledge after every
//   packet arrived. Data is reported only for complete sessions, cut to the announced size.
// - Every TP.CM or TP.DT frame that belongs to no session is listed by `orphans()` with the reason.

import { F_EXT, F_RTR, F_ERR, F_FD } from "./frames.ts";
import { splitId, PGN_TP_CM, PGN_TP_DT } from "./j1939.ts";
import type { TpSession } from "./j1939types.ts";

/** TP.CM control bytes. */
export const TP_BAM = 32;    // [css] 0x20, [pj]
export const TP_RTS = 16;    // [pj]
export const TP_CTS = 17;    // UNCONFIRMED: [css] lists 0x11 among the RTS/CTS control bytes without naming it
export const TP_EOMA = 19;   // [pj] "EOM (End of Message ACK)"
export const TP_ABORT = 255; // [pj] "Connection Abort"

/** A TP.CM or TP.DT frame that belongs to no session. */
export interface TpOrphan { index: number; reason: string }

interface Open {
  s: TpSession;
  buf: Uint8Array;        // packets x 7 bytes
  expected: number;       // lowest packet number not yet received (all below it arrived, in order)
  /** Packet number the current run of packets must continue with; 0 just after a CTS, when a run may start again
   *  at any number up to `expected` (a retransmission when lower). */
  run: number;
  broken: string | null;  // why the session is out of sequence
  notes: string[];
}

function hex2(b: number): string {
  return (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
}
function hexBytes(d: Uint8Array, off: number, n: number): string {
  let s = "";
  for (let k = 0; k < n; k++) s += (k ? " " : "") + hex2(d[off + k]);
  return s;
}
const addr = (a: number) => "0x" + hex2(a);

export class TpAssembler {
  private onSession: (s: TpSession) => void;
  private open = new Map<string, Open>();
  private lastEnded = new Map<string, string>();
  private lost: TpOrphan[] = [];

  constructor(onSession: (s: TpSession) => void) {
    this.onSession = onSession;
  }

  /** Frames not in any session, with the reason, in file order. */
  orphans(): TpOrphan[] {
    return this.lost;
  }

  frame(index: number, t: number, ch: number, id: number, flags: number, data: Uint8Array, off: number, len: number): void {
    if (!(flags & F_EXT) || flags & (F_RTR | F_ERR | F_FD)) return;
    const j = splitId(id);
    if (j.pgn !== PGN_TP_CM && j.pgn !== PGN_TP_DT) return;
    const da = j.da as number; // both PGNs are PDU1 (PF 0xEC / 0xEB < 240), so da is never null
    const sa = j.sa;
    const cm = j.pgn === PGN_TP_CM;
    if (len < 8) {
      // [css]: a TP.DT is a sequence byte plus 7 data bytes, the last one padded; [pj] reads TP.CM bytes 1-8.
      this.orphan(index, `${cm ? "TP.CM" : "TP.DT"} with ${len} data bytes, not 8`);
      return;
    }
    if (cm) this.cm(index, t, ch, sa, da, data, off);
    else this.dt(index, t, ch, sa, da, data, off);
  }

  /** End of file: every session still open is reported. */
  end(): void {
    for (const [key, o] of this.open) {
      if (o.broken) {
        o.notes.push("the file ended before the session closed");
        this.close(key, o, "out of sequence");
      } else {
        if (o.s.kind === "rts" && o.expected > o.s.packets) {
          o.notes.push(`all ${o.s.packets} packets arrived but no end-of-message acknowledgement was seen`);
        } else {
          o.notes.push(`${o.expected - 1} of ${o.s.packets} packets arrived`);
        }
        this.close(key, o, "incomplete at end of file");
      }
    }
  }

  private orphan(index: number, reason: string): void {
    this.lost.push({ index, reason });
  }

  private noSession(index: number, what: string, key: string, from: number, to: number): void {
    const ended = this.lastEnded.get(key);
    this.orphan(index, `${what} with no open session from ${addr(from)} to ${addr(to)}` +
      (ended ? ` (the last one ended: ${ended})` : ""));
  }

  private close(key: string, o: Open, status: TpSession["status"]): void {
    this.open.delete(key);
    o.s.status = status;
    if (o.broken && status !== "complete") o.notes.unshift(o.broken);
    if (status === "complete") {
      o.s.data = o.buf.slice(0, o.s.size);
      let pad = true;
      for (let k = o.s.size; k < o.buf.length; k++) if (o.buf[k] !== 0xff) pad = false;
      if (!pad) o.notes.push("the bytes after the announced size in the last packet are not all 0xFF");
    }
    if (o.notes.length) o.s.note = o.notes.join("; ");
    this.lastEnded.set(key, status);
    this.onSession(o.s);
  }

  private cm(index: number, t: number, ch: number, sa: number, da: number, d: Uint8Array, off: number): void {
    const control = d[off];
    if (control === TP_BAM || control === TP_RTS) {
      const size = d[off + 1] | (d[off + 2] << 8);
      const packets = d[off + 3];
      const pgn = d[off + 5] | (d[off + 6] << 8) | (d[off + 7] << 16);
      const name = control === TP_BAM ? "BAM" : "RTS";
      if (packets === 0 || size === 0 || size > packets * 7) {
        this.orphan(index, `${name} announcing ${size} bytes in ${packets} packets of 7 bytes, which cannot hold them`);
        return;
      }
      const key = `${ch}:${sa}:${da}`;
      const prev = this.open.get(key);
      if (prev) {
        if (prev.broken) {
          prev.notes.push(`a new announce followed (frame ${index})`);
          this.close(key, prev, "out of sequence");
        } else {
          prev.notes.push(`${prev.expected - 1} of ${prev.s.packets} packets had arrived when a new announce came (frame ${index})`);
          this.close(key, prev, "replaced by a new announce");
        }
      }
      const notes: string[] = [];
      if (control === TP_BAM && da !== 0xff) notes.push(`BAM sent to ${addr(da)}, not to the global address 0xFF`);
      if (control === TP_RTS && da === 0xff) notes.push("RTS sent to the global address 0xFF");
      if (packets > Math.ceil(size / 7)) notes.push(`${packets} packets announced; ${Math.ceil(size / 7)} would hold ${size} bytes`);
      this.open.set(key, {
        s: {
          ch, sa, da, pgn, kind: control === TP_BAM ? "bam" : "rts", size, packets, start: t, end: t,
          status: "incomplete at end of file", data: null, frames: [index],
        },
        buf: new Uint8Array(packets * 7), expected: 1, run: 1, broken: null, notes,
      });
      return;
    }
    if (control === TP_CTS || control === TP_EOMA) {
      // Sent by the receiver (da of the RTS) to the originator: the session is keyed the other way round.
      const key = `${ch}:${da}:${sa}`;
      const o = this.open.get(key);
      const what = control === TP_CTS ? "clear to send (17)" : "end-of-message acknowledgement (19)";
      if (!o || o.s.kind !== "rts") {
        this.noSession(index, what, key, da, sa);
        return;
      }
      o.s.frames.push(index);
      o.s.end = t;
      if (control === TP_CTS) {
        o.run = 0;
        return;
      }
      if (o.broken) this.close(key, o, "out of sequence");
      else if (o.expected > o.s.packets) this.close(key, o, "complete");
      else {
        o.broken = `end-of-message acknowledgement came when packet ${o.expected} of ${o.s.packets} was expected`;
        this.close(key, o, "out of sequence");
      }
      return;
    }
    if (control === TP_ABORT) {
      // Either side may abort: try originator -> destination, then the reverse.
      let key = `${ch}:${sa}:${da}`;
      let o = this.open.get(key);
      if (!o) {
        key = `${ch}:${da}:${sa}`;
        o = this.open.get(key);
      }
      if (!o) {
        this.orphan(index, `connection abort (255) from ${addr(sa)} to ${addr(da)} with no open session between them`);
        return;
      }
      o.s.frames.push(index);
      o.s.end = t;
      // The abort reason is kept raw: the whole frame as sent (no source read gives its byte layout).
      o.notes.push(`connection abort from ${addr(sa)}, bytes ${hexBytes(d, off, 8)}`);
      this.close(key, o, "aborted");
      return;
    }
    this.orphan(index, `TP.CM control byte ${control} is not handled`);
  }

  private dt(index: number, t: number, ch: number, sa: number, da: number, d: Uint8Array, off: number): void {
    const key = `${ch}:${sa}:${da}`;
    const o = this.open.get(key);
    if (!o) {
      this.noSession(index, `TP.DT packet ${d[off]}`, key, sa, da);
      return;
    }
    o.s.frames.push(index);
    o.s.end = t;
    const seq = d[off];
    const n = o.s.packets;
    if (!o.broken) {
      if (seq === 0 || seq > n) {
        o.broken = `packet number ${seq} is outside 1 to ${n}`;
      } else if (seq === o.run || (o.run === 0 && seq <= o.expected)) {
        // In order, or the first packet after a CTS, starting at or before the next new packet.
        o.buf.set(d.subarray(off + 1, off + 8), (seq - 1) * 7);
        if (o.run === 0 && seq < o.expected) o.notes.push(`sent again from packet ${seq} after a clear to send`);
        if (seq >= o.expected) o.expected = seq + 1;
        o.run = seq + 1;
      } else {
        o.broken = `packet ${seq} came when packet ${o.run === 0 ? o.expected : o.run} was expected`;
      }
    }
    if (o.s.kind === "bam" && seq === n) {
      if (o.broken) this.close(key, o, "out of sequence");
      else this.close(key, o, "complete");
    }
  }
}
