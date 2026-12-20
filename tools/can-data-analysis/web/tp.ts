// J1939 transport protocol (TP) reassembly: broadcast announce (BAM) and request to send / clear to send (RTS/CTS)
// sessions, rebuilt from the TP.CM and TP.DT frames of a log. Pure; fed frames in file order.
//
// Sources (none is the SAE standard J1939-21, which this project has not read; every rule is "Not yet checked against
// the SAE standard"):
// - [css] CSS Electronics, "J1939 Explained - A Simple Intro", read 20 Dec 2026: TP.CM = PGN 0xEC00, TP.DT = PGN
//   0xEB00; BAM control byte 0x20; RTS/CTS control bytes "0x10, 0x11, 0x13"; the receiver controls an RTS/CTS
//   session through CTS messages; TP.DT byte 1 is a sequence counter 1 to 255 and the other 7 bytes carry data; at
//   most 7 x 255 = 1785 bytes; "Unused bytes in the last packet are padded with 0xFF".
// - [pj] pretty_j1939 (Apache-2.0, Copyright (c) 2019-2026 National Motor Freight Traffic Association Inc.), commit
//   8dcd955, describe.py lines 1517-1590: control bytes 32 = BAM, 16 = RTS, 19 = end-of-message acknowledge,
//   255 = connection abort; total size in data bytes 2-3 (low byte first), packet count in byte 4, transported PGN
//   in bytes 6-8 (low byte first); TP.DT data placed at (sequence number - 1) x 7. Facts and the placing of packets
//   follow describe.py (changed: ported to TypeScript, own session rules below). Its licence, the Apache License 2.0, is shipped in full in tools/can-data-analysis/public/licenses/pretty_j1939-LICENSE.txt
//   (served at /tools/can-data-analysis/licenses/pretty_j1939-LICENSE.txt).
// - [kernel] Linux kernel Documentation/networking/j1939.rst, commit 1e61db4: TP carries up to 1785 bytes (line 90);
//   a duplicate sequence number is a protocol error (line 1106); retransmission requests exist (line 1128).
// - [ktp] Linux kernel net/can/j1939/transport.c, commit 1e61db4 (also master on 20 Dec 2026), sha256
//   08fa56bc2d84ef4575f6c0cd2468443e2211b4d6c8f3e9d0ab21942f8eeb8714. GPL-2.0: read for facts only, no code taken.
//   Control bytes RTS 0x10, CTS 0x11, end-of-message acknowledge 0x13, BAM 0x20, abort 0xFF (lines 23-27); every
//   TP.CM carries the PGN in bytes 6-8, low byte first, with the low byte ignored for a PDU1 PGN (lines 455-462;
//   j1939_pgn_is_pdu1 in [kpriv]); size in bytes 2-3 (lines 465-468); a CTS has the number of packets in byte 2 and
//   the next packet number in byte 3 (lines 951-953), and a CTS with 0 packets is a hold (lines 1497-1503); the
//   end-of-message acknowledgement has the size in bytes 2-3 and the packet count in byte 4 (lines 992-995); the
//   abort reason is byte 2 (lines 712-713); "abort packets may come in 2 directions" (line 1394); a CTS, end-of-message
//   acknowledgement or abort naming another PGN than the running session's is not used for it
//   (j1939_xtp_rx_cmd_bad_pgn, lines 1307-1361, called at 1375, 1410, 1460); a BAM not sent to 0xFF ("BAM to
//   unicast", line 2103), an RTS sent to 0xFF ("rts without destination", line 2113) and an abort sent to 0xFF
//   ("abort to broadcast", line 2170) are ignored; a TP.DT must have 8 bytes (line 1885).
//   Receive timers (j1939_tp_set_rxtimeout): 750 ms after a BAM (line 1818) and after each packet of a BAM (line
//   1971); for RTS/CTS 1250 ms after an RTS (line 1824), a CTS (lines 967, 1492) and the last packet of a block (line
//   1973), 750 ms between packets of a block (line 1977) and 550 ms after a hold (line 1502).
// - [kpriv] Linux kernel net/can/j1939/j1939-priv.h, master on 20 Dec 2026, sha256
//   26a6f08a295de01dbe95ff24bcddd31f23b0dbbdce040fbf9e1bb18c233dfa11 (GPL-2.0, facts only): J1939_MIN_TP_PACKET_SIZE
//   9 and J1939_MAX_TP_PACKET_SIZE 7 x 255 (lines 339-340); j1939_pgn_is_pdu1 (lines 120-124).
//
// TIMING. No source this project has read gives the standard's timeout values. The tool uses the Linux kernel J1939
// stack's receive timers [ktp] as its own rule, and says so wherever a session is closed by it: a BAM session in
// which more than 750 ms pass between two of its frames, or an RTS/CTS session in which more than 1250 ms pass (the
// longest of the kernel's RTS/CTS receive timers), is closed as "timed out" before the late frame, with the gap in
// the note; the late frame is then handled as if no session were open. At the end of the file, a session whose last
// frame is more than that before the last frame of the file is "timed out" too, not "incomplete at end of file".
//
// What this module does (the design in the plan's "Transport protocol" section):
// - Only 29-bit data frames of exactly PGN 0xEC00 / 0xEB00 (EDP and DP both 0) are used. 11-bit, remote, error and
//   CAN FD frames are ignored (J1939 on CAN FD and the extended transport protocol, PGNs 0xC800 / 0xC700, are out of
//   scope until phase 10: their frames stay in the trace as they are).
// - A session is keyed by channel, originator (source address of the BAM/RTS) and destination (0xFF for BAM).
//   TP.DT frames come from the originator; CTS and end-of-message acknowledge come from the receiver, so they are
//   matched with source and destination swapped. An abort may come from either side: it closes the session between
//   the two addresses (either direction) whose PGN it names; when neither or both do, it closes none and is listed.
//   A CTS or end-of-message acknowledgement that names another PGN is listed, not used, and noted on the session.
//   (Such frames are often a stray or wrong-direction frame of another session between the same two addresses.)
//   A BAM not sent to 0xFF, an RTS sent to 0xFF and an abort sent to 0xFF are listed with the reason; they open,
//   close and replace nothing. Different keys run in parallel.
// - Packets must arrive in order 1, 2, 3, ... with no gap. Any other number marks the session "out of sequence" for
//   good (its later frames still belong to it). The one exception: in an RTS/CTS session, the first packet after a
//   CTS may go back to any number already received, taken as a retransmission the receiver asked for; it and the
//   packets that follow it, which must again be consecutive, replace the earlier copies (as [pj], which writes each
//   packet at its number's place), and new packets must then carry on without a gap. The CTS's next packet number
//   is read: when the first packet after it is another one, or a packet follows a hold, the session gets a note
//   (the data rule above still decides). A resent packet whose bytes differ from the first copy gets a note. A repeated
//   packet with no CTS before its run is out of sequence ([kernel] line 1106).
// - BAM completes on its last packet; RTS/CTS completes on the receiver's end-of-message acknowledge after every
//   packet arrived. An acknowledgement whose size or packet count differs from the announce is listed, not used,
//   and noted on the session (stricter than [ktp], which only warns about the size, lines 1420-1425). Data is
//   reported only for complete sessions, cut to the announced size.
// - Every TP.CM or TP.DT frame that belongs to no session is listed by `orphans()` with the reason.

import { F_EXT, F_RTR, F_ERR, F_FD } from "./frames.ts";
import { splitId, PGN_TP_CM, PGN_TP_DT } from "./j1939.ts";
import type { TpSession } from "./j1939types.ts";

/** TP.CM control bytes. */
export const TP_BAM = 32;    // 0x20 [css], [pj], [ktp] line 26
export const TP_RTS = 16;    // 0x10 [pj], [ktp] line 23
export const TP_CTS = 17;    // 0x11 [ktp] line 24 ([css] lists 0x11 among the RTS/CTS control bytes without naming it)
export const TP_EOMA = 19;   // 0x13 [pj] "EOM (End of Message ACK)", [ktp] line 25
export const TP_ABORT = 255; // 0xFF [pj] "Connection Abort", [ktp] line 27

/**
 * The tool's time rule, in milliseconds: the Linux kernel J1939 stack's receive timers ([ktp], see the header), used
 * here as this tool's rule because no source read gives the standard's values. Not the SAE standard's values.
 */
export const BAM_TIMEOUT_MS = 750;   // [ktp] lines 1818, 1971
export const RTS_TIMEOUT_MS = 1250;  // [ktp] lines 967, 1009, 1492, 1824, 1973: the longest RTS/CTS receive timer
/** Smallest size the Linux stack accepts in an announce ([kpriv] J1939_MIN_TP_PACKET_SIZE); smaller is only noted. */
export const MIN_TP_SIZE = 9;

/** A TP.CM or TP.DT frame that belongs to no session. */
export interface TpOrphan { index: number; reason: string }

interface Open {
  s: TpSession;
  buf: Uint8Array;        // packets x 7 bytes
  expected: number;       // lowest packet number not yet received (all below it arrived, in order)
  /** Packet number the current run of packets must continue with; 0 just after a CTS, when a run may start again
   *  at any number up to `expected` (a retransmission when lower). */
  run: number;
  /** What the last CTS asked for: its next packet number, or "hold" for a CTS with 0 packets; null before any CTS. */
  ctsNext: number | "hold" | null;
  broken: string | null;  // why the session is out of sequence
  notes: string[];
  limitMs: number;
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
const pgnHex = (p: number) => "0x" + p.toString(16).toUpperCase().padStart(4, "0");
/** A PGN as the kernel compares it: the low byte of a PDU1 PGN ignored ([ktp] lines 455-462, [kpriv] 120-124). */
const pgnKey = (p: number) => ((p & 0xff00) < 0xf000 ? p & 0xffff00 : p);
/** A gap in seconds, in words. */
const gapWords = (ns: number) => `${(ns / 1e9).toFixed(3)} s`;

export class TpAssembler {
  private onSession: (s: TpSession) => void;
  private open = new Map<string, Open>();
  private lastEnded = new Map<string, string>();
  private lost: TpOrphan[] = [];
  /** Time of the latest frame passed in (any frame, J1939 or not), for the end-of-file time rule. */
  private lastT = -Infinity;

  constructor(onSession: (s: TpSession) => void) {
    this.onSession = onSession;
  }

  /** Frames not in any session, with the reason, in file order. */
  orphans(): TpOrphan[] {
    return this.lost;
  }

  /** Every frame of the file may be passed in (others are ignored); their times feed the end-of-file time rule. */
  frame(index: number, t: number, ch: number, id: number, flags: number, data: Uint8Array, off: number, len: number): void {
    if (t > this.lastT) this.lastT = t;
    if (!(flags & F_EXT) || flags & (F_RTR | F_ERR | F_FD)) return;
    const j = splitId(id);
    if (j.pgn !== PGN_TP_CM && j.pgn !== PGN_TP_DT) return;
    const da = j.da as number; // both PGNs are PDU1 (PF 0xEC / 0xEB < 240), so da is never null
    const sa = j.sa;
    const cm = j.pgn === PGN_TP_CM;
    if (len < 8) {
      // [css]: a TP.DT is a sequence byte plus 7 data bytes, the last one padded; [pj] reads TP.CM bytes 1-8;
      // [ktp] line 1885: a TP.DT that is not 8 bytes ends the session in the kernel.
      this.orphan(index, `${cm ? "TP.CM" : "TP.DT"} with ${len} data bytes, not 8`);
      return;
    }
    if (cm) this.cm(index, t, ch, sa, da, data, off);
    else this.dt(index, t, ch, sa, da, data, off);
  }

  /** End of file: every session still open is reported. */
  end(): void {
    for (const [key, o] of this.open) {
      const gap = this.lastT - o.s.end;
      if (gap > o.limitMs * 1e6) {
        o.notes.push(`no frame of this session in the last ${gapWords(gap)} of the file; this tool closes ` +
          `${o.s.kind === "bam" ? "a BAM" : "an RTS/CTS"} session after ${o.limitMs} ms without one (the Linux kernel J1939 stack's receive timer, used as the rule)`);
        this.close(key, o, "timed out");
      } else if (o.broken) {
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

  /**
   * The open session for `key`, unless the time rule closes it first: a frame at `t` that comes more than the
   * session's limit after its last frame closes it as "timed out" (the frame itself is then not part of it).
   */
  private live(key: string, t: number, index: number): Open | undefined {
    const o = this.open.get(key);
    if (!o) return undefined;
    const gap = t - o.s.end;
    if (gap > o.limitMs * 1e6) {
      o.notes.push(`${gapWords(gap)} passed after its last frame before the next frame between these addresses (frame ${index + 1}); ` +
        `this tool closes ${o.s.kind === "bam" ? "a BAM" : "an RTS/CTS"} session after ${o.limitMs} ms without a frame (the Linux kernel J1939 stack's receive timer, used as the rule)`);
      this.close(key, o, "timed out");
      return undefined;
    }
    return o;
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
    const pgn = d[off + 5] | (d[off + 6] << 8) | (d[off + 7] << 16);
    if (control === TP_BAM || control === TP_RTS) {
      const size = d[off + 1] | (d[off + 2] << 8);
      const packets = d[off + 3];
      const name = control === TP_BAM ? "BAM" : "RTS";
      if (control === TP_BAM && da !== 0xff) {
        this.orphan(index, `BAM sent to ${addr(da)}, not to the global address 0xFF: not used (the Linux kernel J1939 stack ignores it)`);
        return;
      }
      if (control === TP_RTS && da === 0xff) {
        this.orphan(index, "RTS sent to the global address 0xFF: not used (an RTS needs one destination; the Linux kernel J1939 stack ignores it)");
        return;
      }
      if (packets === 0 || size === 0 || size > packets * 7) {
        this.orphan(index, `${name} announcing ${size} bytes in ${packets} packets of 7 bytes, which cannot hold them`);
        return;
      }
      const key = `${ch}:${sa}:${da}`;
      const prev = this.live(key, t, index);
      if (prev) {
        if (prev.broken) {
          prev.notes.push(`a new announce followed (frame ${index + 1})`);
          this.close(key, prev, "out of sequence");
        } else {
          prev.notes.push(`${prev.expected - 1} of ${prev.s.packets} packets had arrived when a new announce came (frame ${index + 1})`);
          this.close(key, prev, "replaced by a new announce");
        }
      }
      const notes: string[] = [];
      if (size < MIN_TP_SIZE) notes.push(`only ${size} bytes announced: the Linux kernel J1939 stack refuses announces of fewer than ${MIN_TP_SIZE} bytes (it sends 8 or fewer in one frame)`);
      if (packets > Math.ceil(size / 7)) notes.push(`${packets} packets announced; ${Math.ceil(size / 7)} would hold ${size} bytes`);
      this.open.set(key, {
        s: {
          ch, sa, da, pgn, kind: control === TP_BAM ? "bam" : "rts", size, packets, start: t, end: t,
          status: "incomplete at end of file", data: null, frames: [index],
        },
        buf: new Uint8Array(packets * 7), expected: 1, run: 1, ctsNext: null, broken: null, notes,
        limitMs: control === TP_BAM ? BAM_TIMEOUT_MS : RTS_TIMEOUT_MS,
      });
      return;
    }
    if (control === TP_CTS || control === TP_EOMA) {
      // Sent by the receiver (da of the RTS) to the originator: the session is keyed the other way round.
      const key = `${ch}:${da}:${sa}`;
      const o = this.live(key, t, index);
      const what = control === TP_CTS ? "clear to send (17)" : "end-of-message acknowledgement (19)";
      if (!o || o.s.kind !== "rts") {
        this.noSession(index, what, key, da, sa);
        return;
      }
      if (pgnKey(pgn) !== pgnKey(o.s.pgn)) {
        // [ktp] j1939_xtp_rx_cmd_bad_pgn: not used for the running session.
        this.orphan(index, `${what} from ${addr(sa)} to ${addr(da)} names PGN ${pgnHex(pgn)}, but the open session between them carries PGN ${pgnHex(o.s.pgn)}: not used`);
        o.notes.push(`${control === TP_CTS ? "a clear to send" : "an end-of-message acknowledgement"} naming PGN ${pgnHex(pgn)} (frame ${index + 1}) was not used`);
        return;
      }
      if (control === TP_EOMA) {
        const size = d[off + 1] | (d[off + 2] << 8);
        const packets = d[off + 3];
        if (size !== o.s.size || packets !== o.s.packets) {
          // Stricter than [ktp] (lines 1420-1425 only warn about the size): an acknowledgement for another size or
          // packet count does not close the session.
          this.orphan(index, `end-of-message acknowledgement (19) from ${addr(sa)} to ${addr(da)} gives ${size} bytes in ${packets} packets, ` +
            `but the open session between them announced ${o.s.size} bytes in ${o.s.packets}: not used`);
          o.notes.push(`an end-of-message acknowledgement for ${size} bytes in ${packets} packets (frame ${index + 1}) was not used`);
          return;
        }
      }
      o.s.frames.push(index);
      o.s.end = t;
      if (control === TP_CTS) {
        o.run = 0;
        o.ctsNext = d[off + 1] === 0 ? "hold" : d[off + 2];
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
      if (da === 0xff) {
        this.orphan(index, `connection abort (255) from ${addr(sa)} sent to the global address 0xFF: not used (the Linux kernel J1939 stack ignores it)`);
        return;
      }
      // Either side may abort ([ktp] line 1394): the session between the two addresses, in either direction, whose
      // PGN the abort names.
      const keys = [`${ch}:${sa}:${da}`, `${ch}:${da}:${sa}`];
      const open = keys.map((k) => this.live(k, t, index));
      const match = keys.filter((k, n) => open[n] && pgnKey(open[n]!.s.pgn) === pgnKey(pgn));
      if (!open[0] && !open[1]) {
        this.orphan(index, `connection abort (255) from ${addr(sa)} to ${addr(da)} with no open session between them`);
        return;
      }
      if (match.length !== 1) {
        this.orphan(index, `connection abort (255) from ${addr(sa)} to ${addr(da)} names PGN ${pgnHex(pgn)}; ` +
          (match.length ? "both open sessions between them carry it, so it cannot tell which session" : "no open session between them carries it") + ": not used");
        return;
      }
      const key = match[0];
      const o = this.open.get(key)!;
      o.s.frames.push(index);
      o.s.end = t;
      // The abort reason is byte 2 [ktp]; the whole frame is kept raw (the reasons' meanings are not taken from any source).
      o.notes.push(`connection abort from ${addr(sa)}, reason byte ${d[off + 1]}, bytes ${hexBytes(d, off, 8)}`);
      this.close(key, o, "aborted");
      return;
    }
    this.orphan(index, `TP.CM control byte ${control} is not handled`);
  }

  private dt(index: number, t: number, ch: number, sa: number, da: number, d: Uint8Array, off: number): void {
    const key = `${ch}:${sa}:${da}`;
    const o = this.live(key, t, index);
    if (!o) {
      this.noSession(index, `TP.DT packet ${d[off]}`, key, sa, da);
      return;
    }
    o.s.frames.push(index);
    o.s.end = t;
    const seq = d[off];
    const n = o.s.packets;
    if (!o.broken) {
      if (o.run === 0 && o.ctsNext !== null) {
        if (o.ctsNext === "hold") o.notes.push(`packet ${seq} came after a clear to send that asked for no packets (a hold)`);
        else if (seq !== o.ctsNext) o.notes.push(`the clear to send asked for packet ${o.ctsNext}; packet ${seq} came`);
      }
      if (seq === 0 || seq > n) {
        o.broken = `packet number ${seq} is outside 1 to ${n}`;
      } else if (seq === o.run || (o.run === 0 && seq <= o.expected)) {
        // In order, or the first packet after a CTS, starting at or before the next new packet.
        const at = (seq - 1) * 7;
        if (o.run === 0 && seq < o.expected) o.notes.push(`sent again from packet ${seq} after a clear to send`);
        if (seq < o.expected) {
          let same = true;
          for (let k = 0; k < 7; k++) if (o.buf[at + k] !== d[off + 1 + k]) same = false;
          if (!same) o.notes.push(`packet ${seq} was sent again with different bytes; the later copy is used`);
        }
        o.buf.set(d.subarray(off + 1, off + 8), at);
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
