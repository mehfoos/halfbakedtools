// Writer for candump log files (the "candump -L" format). "Not yet checked" against can-utils' own tools (canplayer,
// log2asc) on a Linux machine (owner decision D2 covers the writers).
//
// Facts used, all from can-utils at commit 23e29e5 (read for facts only, as for the reader fmt-candump.ts; this code
// is the tool's own):
//  - Line: `(<seconds>.<fraction>) <interface> <frame text>`, then " R" or " T" when the direction is known
//    (candump.c:854-858, 864-870: candump writes the marker only with -x, received "R", sent "T"); LF line ends
//    (candump.c:870 "%s%s\n").
//  - Time stamp: when the start time is known in UTC (a candump source), seconds since the Unix epoch with at least
//    10 digits, "(%010llu.%06llu)" (candump.c:236-242). Otherwise as candump -tz writes them: times since the first
//    frame, at least 3 digits, "(%03llu.%06llu)" (candump.c:262-283); the first frame written is at 0, its time in the
//    source is given in the report's notes, and a later frame with an earlier time is not written (candump -tz would
//    write 0 for it, candump.c:277-278). Fractions have 6 digits by default, as candump writes them without -N (it
//    divides the ns by 1000, candump.c:240-242): the part below 1 µs is dropped and each frame where that loses
//    something is counted. With the option candumpNs, fractions have 9 digits, as candump -N writes them
//    ("(%010llu.%09llu)" and "(%03llu.%09llu)", candump.c:235-238, 276-279; option -N, candump.c:135, 385-386), and
//    nothing is cut; this tool's reader and can-utils' log readers accept 6 or 9 digits (fmt-candump.ts). A start
//    time that is not UTC (ASC, TRC and BLF give none) is not written: candump has no place for it.
//  - Frame text (lib.c:318-440, lib.h:140-181): identifier as 3 upper-case hex digits (11-bit) or 8 (29-bit), then
//    '#'. Remote frame: `R`, then the length digit when it is 1 to 8, then `_<raw length code>` when the length is 8
//    and the code 9 to 15 (lib.c:390-405). CAN FD: a second '#', one hex digit of flags (BRS 0x01, ESI 0x02, FDF 0x04:
//    include/linux/can.h:160-162; candump sets FDF on every CAN FD frame, candump.c:797-800, and prints the flags,
//    lib.c:410-415), then the data. Data: upper-case hex pairs with no separator (lib.c:418-423); a Classical CAN frame
//    with 8 bytes and a length code of 9 to 15 ends `_<code>` (lib.c:425-432).
//  - Interface names: given by the caller (WriteOptions.channelNames); otherwise "can" + (channel - 1), the name
//    python-can's writer gives a 0-based channel number (can/io/canutils.py:167 at 81c2712, "can{channel}"). A name must
//    be printable ASCII with no spaces (the reader splits a line at spaces). Names are right-aligned to the longest
//    given name, as candump aligns them (candump.c:866 "%*s"). The reader takes each name as one channel, so two
//    channels must never share a name: the same name given twice is refused, and a frame on a channel with no name
//    given whose default name is a name given to another channel is not written (counted).
//
// Not written, each counted: error frames (candump writes the error class bits in the identifier, lib.c:376-379, and a
// frame record keeps no class), and remote frames with no length code (`R` alone means length 0, lib.c:390-395).
import type { LogWriter, WriteFrame, WriteOptions, WriteReport } from "./writers.ts";
import { ascii, hexBytes, hexU, prepare, secUs, Tally, WHY } from "./writers.ts";

const NAME_RE = /^[\x21-\x7e]+$/;

export class CandumpWriter implements LogWriter {
  private opts: WriteOptions;
  private tally = new Tally();
  private epoch: { sec: number; restNs: number } | null = null;
  private width = 0;
  private zeroNs: number | null = null;   // -tz layout: time of the first frame written
  private ended = false;
  private given: Set<string>;

  constructor(opts: WriteOptions) {
    this.opts = opts;
    const seen = new Map<string, string>();
    for (const [k, name] of Object.entries(opts.channelNames ?? {})) {
      if (!NAME_RE.test(name)) throw new Error(`candump interface name for channel ${k} is not printable ASCII without spaces`);
      if (seen.has(name)) throw new Error(`candump interface name "${name}" is given to channels ${seen.get(name)} and ${k}; a reader would join them`);
      seen.set(name, k);
      this.width = Math.max(this.width, name.length);
    }
    this.given = new Set(seen.keys());
    const s = opts.start;
    if (s && s.utc && s.ms !== null && Number.isFinite(s.ms) && s.ms >= 0) {
      const wholeMs = Math.floor(s.ms);
      this.epoch = { sec: Math.floor(wholeMs / 1000), restNs: (wholeMs % 1000) * 1_000_000 + Math.round((s.ms - wholeMs) * 1000) * 1000 };
    } else if (s) {
      this.tally.notes.push(`Start time not written (candump holds only times since the Unix epoch in UTC): ${s.text}`);
    }
  }

  private name(ch: number): string {
    const n = this.opts.channelNames?.[ch] ?? `can${ch - 1}`;
    return n.padStart(this.width);
  }

  /** True when the channel has no name given and its default name is the name given to another channel. */
  private clash(ch: number): boolean {
    return this.opts.channelNames?.[ch] === undefined && this.given.has(`can${ch - 1}`);
  }

  private line(w: WriteFrame): string | null {
    const tally = this.tally;
    const f = prepare(w, this.opts, tally);
    if (!f) return null;
    if (f.err) return tally.skip(WHY.errorFrame);
    if (f.rtr && f.dlc < 0) return tally.skip(WHY.remoteNoDlc);
    if (!this.opts.channelNames?.[f.ch] && f.ch < 1) return tally.skip("channel 0 with no interface name given");
    if (this.clash(f.ch)) return tally.skip("no interface name given and the default name (can + channel - 1) is the name given to another channel");
    let ns: number;
    if (this.epoch) ns = f.t + this.epoch.restNs;
    else {
      if (this.zeroNs === null) {
        this.zeroNs = f.t;
        tally.notes.push(`Times count from the first frame written, as candump -tz writes them; that frame is at ${f.t / 1e9} s from the source's time zero`);
      }
      ns = f.t - this.zeroNs;
      if (ns < 0) return tally.skip("time before the first frame written (candump -tz counts from it)");
    }
    let sec: number, frac: string;
    if (this.opts.candumpNs) {
      sec = Math.floor(ns / 1e9);
      frac = String(ns - sec * 1e9).padStart(9, "0");
    } else {
      const su = secUs(ns, tally);
      sec = su.sec;
      frac = String(su.us).padStart(6, "0");
    }
    const secText = this.epoch ? String(this.epoch.sec + sec).padStart(10, "0") : String(sec).padStart(3, "0");
    let text = (f.ext ? hexU(f.id, 8) : hexU(f.id, 3)) + "#";
    if (f.rtr) {
      const len = Math.min(f.dlc, 8);
      text += "R" + (len > 0 ? String(len) : "") + (f.dlc > 8 ? "_" + hexU(f.dlc, 1) : "");
    } else if (f.fd) {
      text += "#" + hexU(0x04 | (f.brs ? 0x01 : 0) | (f.esi ? 0x02 : 0), 1) + hexBytes(f.data, f.len, "");
    } else {
      text += hexBytes(f.data, f.len, "") + (f.dlc > 8 ? "_" + hexU(f.dlc, 1) : "");
    }
    tally.written++;
    return `(${secText}.${frac}) ${this.name(f.ch)} ${text}${f.dir ? (f.dir === "Tx" ? " T" : " R") : ""}`;
  }

  push(frames: WriteFrame[]): Uint8Array {
    if (this.ended) throw new Error("push() after end()");
    let s = "";
    for (const w of frames) {
      const l = this.line(w);
      if (l !== null) s += l + "\n";
    }
    return ascii(s);
  }

  end(): Uint8Array {
    if (this.ended) throw new Error("end() called twice");
    this.ended = true;
    return new Uint8Array(0);
  }

  header(): Uint8Array | null { return null; }

  report(): WriteReport { return this.tally.report(); }
}
