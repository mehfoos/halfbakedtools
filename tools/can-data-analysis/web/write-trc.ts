// Writer for PEAK CAN TRC trace files, version 2.1. "Not yet checked" against PEAK's tools (owner decision D2).
//
// Written from PEAK-System's specification "PEAK CAN TRC File Format", last update 2025-08-04 (the same document as the
// reader, fmt-trc.ts; "spec p.N" is the page number printed on the page). python-can's can/io/trc.py (commit 81c2712)
// was read as a second opinion only.
//
// File layout written
//  - Header: `;$FILEVERSION=2.1`, `;$STARTTIME=<days>` and `;$COLUMNS=N,O,T,B,I,d,R,L,D` (the column set of the 2.1
//    example, spec p.16), then comment lines starting with ';' (ignored when loading, p.16 "General").
//  - $STARTTIME: days since 30 December 1899, fraction = part of a 24-hour day, "resolution is 1 millisecond" (p.6). The
//    start is cut to the whole millisecond and written with 12 decimals (steps of 86.4 ns, so the millisecond is read
//    back exactly; PEAK's own example has 10, p.16); the rest of the start (below 1 ms) is added to every time offset.
//    With no start time, no $STARTTIME line is written. The specification gives no time zone.
//  - Lines end with CR LF ("Lines are terminated with CR/LF", p.16).
//  - Row: message number from 1 (N), time offset (O) in ms with 3 decimals ("Resolution: 1 microsecond. Milliseconds
//    before the decimal separator, microseconds (3 digits) after", p.17), type (T), bus (B, 1-16, p.17), identifier (I:
//    4 hex digits for 11-bit, 8 for 29-bit, p.17), direction (d: Rx or Tx, p.17), reserved (R: '-' for CAN busses,
//    p.18), data length code (L: CAN 0..8, CAN FD 0..15, p.17), data bytes in hex (D, empty for remote frames, p.17).
//    Spacing follows the example (p.16); columns are "separated with blanks" (p.16).
//  - Types (p.18): DT Classical CAN data frame; FD, FB (BRS), FE (ESI), BI (BRS and ESI) CAN FD data frames; RR remote
//    request.
//
// Not written, each counted: error frames (an ER row needs five bytes of error details, p.14-15, which a frame record
// does not carry), frames on channel 0 or above 16, and remote frames with no length code. Changed and counted: a
// Classical CAN length code of 9 to 15 (8 data bytes) is written as 8, the largest code a DT or RR row takes (p.17);
// a frame whose direction is not known is written as Rx; the part of a time below 1 µs is dropped.
import type { LogWriter, WriteFrame, WriteOptions, WriteReport, Start } from "./writers.ts";
import { ascii, dirOrRx, hexBytes, hexU, prepare, secUs, splitStart, Tally, WHY } from "./writers.ts";

const MS_PER_DAY = 86_400_000n;
const DAYS_1899_TO_1970 = 25569n;   // days from 1899-12-30 to 1970-01-01
const DECIMALS = 12;

/** $STARTTIME text for a time in whole ms since the Unix epoch (read as if UTC): days since 1899-12-30. */
export function startTimeText(ms: number): string {
  const total = BigInt(ms) + DAYS_1899_TO_1970 * MS_PER_DAY;
  const days = total / MS_PER_DAY;
  const scale = 10n ** BigInt(DECIMALS);
  // Fraction of the day, rounded half up to DECIMALS digits (it is below 1, so it never carries into the days).
  const frac = ((total % MS_PER_DAY) * scale * 2n + MS_PER_DAY) / (2n * MS_PER_DAY);
  return `${days}.${frac.toString().padStart(DECIMALS, "0")}`;
}

export class TrcWriter implements LogWriter {
  private opts: WriteOptions;
  private tally = new Tally();
  private start: Start | null;
  private headerDone = false;
  private ended = false;
  private n = 0;

  constructor(opts: WriteOptions) {
    this.opts = opts;
    this.start = splitStart(opts.start, this.tally, 1900);
  }

  private head(): string {
    if (this.headerDone) return "";
    this.headerDone = true;
    const lines = [";$FILEVERSION=2.1"];
    if (this.start) lines.push(`;$STARTTIME=${startTimeText(this.start.ms)}`);
    lines.push(";$COLUMNS=N,O,T,B,I,d,R,L,D", ";");
    if (this.start) {
      const iso = new Date(this.start.ms).toISOString();
      lines.push(`;   Start time: ${iso.slice(0, 10)} ${iso.slice(11, 23)} (no time zone)`);
    }
    lines.push(";   Written by the CAN data analysis tool of halfbakedtools.com",
      ";---+-- ------+------ +- +- --+----- +- +- +--- +- -- -- -- -- -- -- --");
    return lines.join("\r\n") + "\r\n";
  }

  private row(w: WriteFrame): string | null {
    const tally = this.tally;
    const f = prepare(w, this.opts, tally);
    if (!f) return null;
    if (f.err) return tally.skip(WHY.errorFrame);
    if (f.ch < 1 || f.ch > 16) return tally.skip("channel not 1 to 16 (TRC bus numbers)");
    if (f.rtr && f.dlc < 0) return tally.skip(WHY.remoteNoDlc);
    let dlc = f.dlc;
    if (!f.fd && dlc > 8) {
      tally.change("Classical CAN length code 9 to 15 written as 8");
      dlc = 8;
    }
    const { sec, us } = secUs(f.t + (this.start?.restNs ?? 0), tally);
    // Offset in ms with 3 decimals: whole ms = sec * 1000 + us / 1000.
    const ms = `${sec * 1000 + Math.floor(us / 1000)}.${String(us % 1000).padStart(3, "0")}`;
    const type = f.rtr ? "RR" : !f.fd ? "DT" : f.brs ? (f.esi ? "BI" : "FB") : f.esi ? "FE" : "FD";
    const dir = dirOrRx(f, tally);
    this.n++;
    tally.written++;
    const id = f.ext ? hexU(f.id, 8) : hexU(f.id, 4);
    const data = f.len ? hexBytes(f.data, f.len, " ") : "";
    return `${String(this.n).padStart(7)} ${ms.padStart(13)} ${type} ${String(f.ch).padStart(2)} ${id.padStart(8)} ${dir} - ` +
      `${String(dlc).padEnd(4)} ${data}`.trimEnd();
  }

  push(frames: WriteFrame[]): Uint8Array {
    if (this.ended) throw new Error("push() after end()");
    let s = this.head();
    for (const w of frames) {
      const r = this.row(w);
      if (r !== null) s += r + "\r\n";
    }
    return ascii(s);
  }

  end(): Uint8Array {
    if (this.ended) throw new Error("end() called twice");
    this.ended = true;
    return ascii(this.head());
  }

  header(): Uint8Array | null { return null; }

  report(): WriteReport { return this.tally.report(); }
}
