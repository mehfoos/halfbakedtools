// Writer for Vector ASC text logs. "Not yet checked" against Vector's tools (owner decision D2).
//
// No public specification of ASC exists. Every fact below comes from the same sources as the reader (fmt-asc.ts):
// python-can's can/io/asc.py at commit 81c2712 (its writer, read for facts only; no code taken) and python-can's
// sample files test/data/*.asc, some written by Vector tools (`// version 9.0.0`). The output is read back by this
// tool's reader in the tests.
//
// File layout written
//  - `date <weekday> <month> <day> <hh:mm:ss.mmm> <year>` (asc.py:444, 495, 505-511: English names, milliseconds with 3
//    digits because "CANoe requires that the microsecond field only have 3 digits"; samples test/data/logfile.asc:1),
//    then `base hex  timestamps absolute` (asc.py:496; logfile.asc:2), then `no internal events logged` (the exact line
//    can-utils' log2asc writes, log2asc.c:443@23e29e5; the opposite form `internal events logged` is in logfile.asc:3;
//    this file holds no internal events), then `Begin Triggerblock`
//    with the same date (asc.py:544; logfile.asc:6), then `0.000000 Start of measurement` (asc.py:546; logfile.asc:7),
//    the frames, and `End TriggerBlock` (asc.py:516). The date is the start time cut to the whole millisecond; frame
//    times are offsets from it, so the rest of the start (below 1 ms) is added to every time, as python-can's writer
//    does (asc.py:537-541).
//  - With no start time, the `date` line is left out and `Begin Triggerblock` has no date: the reader then reports no
//    start, and python-can's reader counts from 0. Whether a Vector tool opens such a file is not known.
//  - Times: seconds with 6 decimals (asc.py:445 "{timestamp: 9.6f}"; every sample), right-aligned in 11 characters as
//    in the Vector-written samples (logfile.asc:7-25). The part of a time below 1 µs is dropped and counted.
//  - Lines end with LF, as in python-can's samples. Whether Vector tools write CR LF is not known; both readers accept
//    either.
//  - Channels are numbered from 1 (asc.py:564-569 adds 1 to python-can's 0-based channel because 0 "is invalid"):
//    a frame on channel 0 is not written.
//
// Frame lines
//  - Classical CAN data and remote frames: `<time> <channel>  <id>[x]  Rx|Tx  d <dlc> <data>` or `... r [<dlc>]`
//    (asc.py:423, 573-579, 609-615; logfile.asc:18-25; test/data/test_CanRemoteMessage.asc:7-9). Identifier and data
//    upper-case hex, `x` after a 29-bit identifier; length code in hex; a length code of 9 to 15 with 8 data bytes is
//    written as is (test/data/issue_1299.asc:9 "d D"). A remote frame with no length code (dlc -1) is written `r`
//    alone, the older form (asc.py:575 "New after v8.5").
//  - CAN FD frames: `<time> CANFD <channel> Rx|Tx <id>[x] <name> <brs> <esi> <dlc> <data length> <data>
//    <duration> <bit count> <flags> <crc> <bit timing x4>` (asc.py:424-443, 582-607; test/data/test_CanFdMessage.asc:7-9).
//    The symbolic name is left empty (spaces). Flags: 0x1000 CAN FD (asc.py:24), 0x2000 BRS and 0x4000 ESI
//    (asc.py:584-588, python-can's writer; the BRS and ESI columns say the same). Duration, bit count, CRC and the
//    four bit timing fields are not known to this tool and are written as 0, as python-can's writer does
//    (asc.py:597-606).
//  - Error frames: `<time> <channel> ErrorFrame` (asc.py:572; test/data/test_CanErrorFrames.asc:7). The line holds no
//    identifier, length code, data or direction: an error frame that had any of these is counted as changed.
//  - Direction: a frame whose direction is not known is written as Rx and counted.
import type { LogWriter, WriteFrame, WriteOptions, WriteReport, Start } from "./writers.ts";
import { ascii, clock, dirOrRx, hexBytes, hexU, prepare, secUs, splitStart, Tally } from "./writers.ts";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const p2 = (n: number) => String(n).padStart(2, "0");

/** An ASC date for a time in ms read as if it were UTC: "Sun Dec 20 10:06:13.191 2026". */
export function ascDateText(ms: number): string {
  const c = clock(ms);
  return `${WEEKDAYS[c.weekday]} ${MONTHS[c.month - 1]} ${p2(c.day)} ${p2(c.hour)}:${p2(c.minute)}:${p2(c.second)}.` +
    `${String(c.ms).padStart(3, "0")} ${c.year}`;
}

export class AscWriter implements LogWriter {
  private opts: WriteOptions;
  private tally = new Tally();
  private start: Start | null;
  private headerDone = false;
  private ended = false;

  constructor(opts: WriteOptions) {
    this.opts = opts;
    this.start = splitStart(opts.start, this.tally, 1000);
  }

  private head(): string {
    if (this.headerDone) return "";
    this.headerDone = true;
    const date = this.start ? ascDateText(this.start.ms) : null;
    return (date ? `date ${date}\n` : "") + "base hex  timestamps absolute\nno internal events logged\n" +
      (date ? `Begin Triggerblock ${date}\n` : "Begin Triggerblock\n") + `${"0.000000".padStart(11)} Start of measurement\n`;
  }

  private line(w: WriteFrame): string | null {
    const tally = this.tally;
    const f = prepare(w, this.opts, tally);
    if (!f) return null;
    if (f.ch < 1) return tally.skip("channel 0 (ASC numbers channels from 1)");
    const { sec, us } = secUs(f.t + (this.start?.restNs ?? 0), tally);
    const time = `${sec}.${String(us).padStart(6, "0")}`.padStart(11);
    if (f.err) {
      if (f.id !== 0 || f.len > 0 || f.dlc >= 0 || f.fd || f.ext || f.dir) {
        tally.change("error frame written without its identifier, length code, data or direction");
      }
      tally.written++;
      return `${time} ${f.ch}  ErrorFrame`;
    }
    const dir = dirOrRx(f, tally);
    const id = hexU(f.id, 1) + (f.ext ? "x" : "");
    tally.written++;
    if (f.fd) {
      const flags = 0x1000 | (f.brs ? 0x2000 : 0) | (f.esi ? 0x4000 : 0);
      const data = f.len ? ` ${hexBytes(f.data, f.len, " ")}` : "";
      return `${time} CANFD ${String(f.ch).padStart(3)} ${dir.padEnd(4)} ${id.padStart(8)}  ${"".padStart(32)} ` +
        `${f.brs ? 1 : 0} ${f.esi ? 1 : 0} ${f.dlc.toString(16)} ${String(f.len).padStart(2)}${data} ` +
        `${"0".padStart(8)} ${"0".padStart(4)} ${hexU(flags, 1).padStart(8)} ${"0".padStart(8)} ` +
        `${"0".padStart(8)} ${"0".padStart(8)} ${"0".padStart(8)} ${"0".padStart(8)}`;
    }
    const what = f.rtr ? (f.dlc >= 0 ? `r ${f.dlc.toString(16)}` : "r")
      : `d ${f.dlc.toString(16)}${f.len ? " " + hexBytes(f.data, f.len, " ") : ""}`;
    return `${time} ${f.ch}  ${id.padEnd(15)} ${dir.padEnd(4)} ${what}`;
  }

  push(frames: WriteFrame[]): Uint8Array {
    if (this.ended) throw new Error("push() after end()");
    let s = this.head();
    for (const w of frames) {
      const l = this.line(w);
      if (l !== null) s += l + "\n";
    }
    return ascii(s);
  }

  end(): Uint8Array {
    if (this.ended) throw new Error("end() called twice");
    this.ended = true;
    return ascii(this.head() + "End TriggerBlock\n");
  }

  header(): Uint8Array | null { return null; }

  report(): WriteReport { return this.tally.report(); }
}
