// Reader for Vector ASC text logs.
//
// No public specification of ASC exists (python-can's documentation says so). Every fact below comes from
// python-can's reader and writer, can/io/asc.py at commit 81c2712 (identical to the released python-can 4.7.0), its
// tests in test/logformats_test.py, and its sample files in test/data/*.asc. They were read for facts only; this
// code is written from those facts, not from python-can's code.
//
// Header and markers
//  - `date <weekday> <date>` (asc.py:89-90; the weekday word is not used), `base hex|dec [timestamps
//    absolute|relative]` (asc.py:92-96; with no `timestamps` part the times are absolute, asc.py:117; with no `base`
//    line the numbers are hex, asc.py:49 and 75), `internal events logged` or `no internal events logged`
//    (asc.py:99-101), `//` comments (asc.py:98), the version comment `// version 9.0.0` (test/data/logfile.asc:4).
//  - `Begin Triggerblock <weekday> <date>` (asc.py:27-29, both "Triggerblock" and "TriggerBlock" in the samples,
//    test/data/issue_1299.asc:5). Its date is the time zero of the offsets that follow: the writer writes the time of
//    the first frame there and measures every offset from it (asc.py:532-544, 552-554), and the reader adds the
//    offsets to that date (asc.py:359-366, 386; test logformats_test.py:470-496 uses the trigger block's date, not
//    the `date` line, when the two differ, as in test/data/test_CanMessage.asc:1 and 5). The first block's date is
//    the file's time zero. python-can's reader moves the origin to each block's own date (asc.py:359-366), so the
//    times of a later block are placed after the first block's date by the difference of the two dates. Whether a
//    Vector tool restarts its offsets at each block is not in any source read. `End TriggerBlock` (asc.py:516).
//    `<time> Start of measurement` (asc.py:369-372, 546).
//  - Header lines (`date`, `base`) are read before the first timed line only: python-can reads the header once and
//    stops at the first other line (asc.py:85-128). Later ones are counted as skipped.
//  - Dates: month names jan..dec and the German mär, mai, okt, dez, any case (asc.py:132-149); then day, time with
//    1 to 6 fraction digits or none, an optional am/pm, and the year (asc.py:151-158, the strptime formats). With
//    am/pm and an hour of 1 to 12 the hour is on the 12-hour clock; with any other hour the am/pm word is ignored
//    (the formats "%H ... %p", asc.py:156-157; test logformats_test.py:1059-1066: "15:06:13.191 am" is 15:06).
//  - `timestamps relative`: each time is the gap since the previous event, so the times are added up and the sum
//    restarts at each trigger block (asc.py:366, 382-384; tests logformats_test.py:961-1003). Which lines count:
//    python-can's writer gives every timed line it writes, frame or not (its log_event writes any text), the gap since
//    the line before (asc.py:519-561, "deltas from the preceding event" 555-557); its reader adds up frame lines only
//    (asc.py:382-384) and so misreads such a file. This reader follows the writer: every line that starts with a time
//    counts. Not yet checked against a file from a Vector tool.
//
// Frame lines (all fields separated by spaces; tokens are numbered from the time stamp)
//  - Classic: `<time> <channel> <id>[x] Rx|Tx d <dlc> <data bytes> [trailing fields]` (asc.py:30-33, 214-247;
//    samples test/data/logfile.asc:18-25). An `x` (either case) ends a 29-bit identifier (asc.py:190-196). The
//    identifier, length code and data bytes are in the `base` (asc.py:193-196, 211, 245). A length code of 9 to 15
//    still carries 8 bytes (asc.py:244-245; test/data/issue_1299.asc:9 "d D" with 8 bytes). Trailing fields such as
//    `Length = 273910 BitCount = 141 ID = 418119424x` follow the data (test/data/logfile.asc:18).
//  - Remote: `... Rx|Tx r [<dlc>] [trailing fields]` (asc.py:226-233; test/data/test_CanRemoteMessage.asc:7-9). The
//    length code is written only by newer versions ("New after v8.5", asc.py:575); without it the frame's dlc is -1
//    (not given). A token is taken as the length code only when no `=` follows it (`r D = 5` has none).
//  - CAN FD record: `<time> CANFD <channel> Rx|Tx <id>[x] [<symbolic name>] <brs> <esi> <dlc> <data length>
//    <data bytes> <duration> <bit count> <flags> <crc> <bit timing x4>` (writer layout asc.py:424-443; reader
//    asc.py:289-346; samples test/data/test_CanFdMessage.asc:7-9, test_CanFdMessage64.asc:7-8). The name is present
//    when the token after the identifier is not all digits (asc.py:304-310). The length code is in the `base`
//    (asc.py:313), the data length is decimal (asc.py:314), the flags are hex (asc.py:319). Flags bit 0x1000 marks a
//    CAN FD frame and 0x10 a remote frame (asc.py:23-24, 326-327); a data length over 8 is always CAN FD
//    (asc.py:325-326). Without FD the record holds a Classical CAN frame and the BRS and ESI columns are not used
//    (asc.py:316-330). python-can reads a record with no flags field as CAN FD (asc.py:320-323, "preserve the
//    existing interpretation"), which no file shows: here such a record is kept only when it carries more than 8
//    bytes, which only CAN FD can; otherwise it is counted as skipped. A record whose length code and data length
//    disagree (python-can warns and keeps it, asc.py:335-341) is counted as skipped: no source says which is right.
//  - Error frames: `<time> <channel> ErrorFrame [details]` (asc.py:217-220; test/data/logfile.asc:13-15) and
//    `<time> CANFD <channel> Rx|Tx ErrorFrame [details]` (asc.py:294-298; test/data/logfile.asc:37). No source says
//    what the details mean, so they are passed on as text. A CANFD record also holds Classical CAN frames, so an error
//    frame in one is not marked CAN FD.
//  - Channels are numbered from 1: the writer adds 1 to python-can's 0-based channel because channel 0 "is invalid"
//    (asc.py:564-569), and the reader takes 1 away (asc.py:390-392). A channel that is not a whole number from 1 up
//    is counted as skipped.
//  - Times are whole ns in a 64-bit float, exact to 2^53 ns (about 104 days); a line whose time is further from the
//    file's time zero is counted as skipped rather than shown inexact.
//  - A UTF-8 byte-order mark at the start of the file is ignored, and the month "mär" is also recognised as UTF-8
//    bytes (the file is read one byte per character).
//  - Not frames (python-can skips them, asc.py:374-377, 393-395): `<time> CAN <channel> Status:<text>` (chip status,
//    test/data/logfile.asc:8-9), `<time> <channel> Statistic: D 0 R 0 ...` (logfile.asc:10),
//    `<time> <channel> J1939TP ...` (logfile.asc:26), an already reassembled transport message.
//  - The CANoe 7.x column order `CANFD <channel> <id> <direction> ...` (asc.py:253-287) is known only from python-can
//    test strings (logformats_test.py:572-608) whose length codes are written in two different bases, so it is not
//    read: such lines are counted as skipped.

import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN } from "./frames.ts";
import type { FileInfo, LogEvent, ReaderFactory, ReadSink } from "./frames.ts";
import { LineSplitter } from "./lines.ts";
import type { FastLine } from "./lines.ts";
import { HEX, num as scanned, digits, spaces, word, wordIs } from "./fast-scan.ts";

const FLAG_REMOTE = 0x10;   // asc.py:23
const FLAG_FD = 0x1000;     // asc.py:24

// English month abbreviations, then the German ones that differ (asc.py:132-149), alphabetically. "mär" appears in
// three spellings: Latin-1 / Windows-1252 bytes, and UTF-8 bytes read one per character (lower-cased ä and Ä).
const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
  dez: 12, mai: 5, "m\u00e4r": 3, "m\u00e3\u00a4r": 3, "m\u00e3\u0084r": 3, okt: 10,
};
const BOM = "\u00ef\u00bb\u00bf"; // UTF-8 byte-order mark, read one byte per character
const TOO_FAR = "time more than 104 days from the file's time zero";

const TIME_RE = /^(\d+)\.(\d+)$/;
const HEX_RE = /^[0-9A-Fa-f]+$/;
const DEC_RE = /^[0-9]+$/;

/**
 * Reads an ASC date such as "Sat Sep 30 10:06:13.191 PM 2017" (weekday first, as on the `date` and
 * `Begin Triggerblock` lines). Returns the wall-clock time read as if it were UTC, in ms, or null when the month name
 * or the layout is not one python-can's reader accepts. The weekday word is not checked.
 */
export function parseAscDate(text: string): number | null {
  const d = ascDate(text);
  return d === null ? null : d.ms + d.us / 1000;
}

/** The same date as the whole second in ms plus the fraction in µs, so that differences between dates are exact. */
function ascDate(text: string): { ms: number; us: number } | null {
  const p = text.trim().split(/\s+/);
  if (p.length !== 5 && p.length !== 6) return null;
  const month = MONTHS[p[1].toLowerCase()];
  if (month === undefined) return null;
  if (!/^\d{1,2}$/.test(p[2])) return null;
  const day = Number(p[2]);
  const tm = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:\.(\d{1,6}))?$/.exec(p[3]);
  if (!tm) return null;
  let ampm: string | null = null;
  let yearText: string;
  if (p.length === 6) {
    ampm = p[4].toLowerCase();
    if (ampm !== "am" && ampm !== "pm") return null;
    yearText = p[5];
  } else yearText = p[4];
  if (!/^\d{4}$/.test(yearText)) return null;
  const year = Number(yearText);
  let hour = Number(tm[1]);
  const minute = Number(tm[2]);
  const second = Number(tm[3]);
  if (ampm !== null && hour >= 1 && hour <= 12) hour = (hour % 12) + (ampm === "pm" ? 12 : 0);
  if (hour > 23 || minute > 59 || second > 61) return null;
  if (second > 59) return null; // Date.UTC would roll a leap second into the next minute; none of the sources shows one
  const ms = Date.UTC(year, month - 1, day, hour, minute, second);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  const fracUs = tm[4] ? Number(tm[4].padEnd(6, "0")) : 0;
  return { ms, us: fracUs };
}

/** ns between two dates read by ascDate, exactly (or not a safe integer when too far apart). */
const dateDiffNs = (a: { ms: number; us: number }, b: { ms: number; us: number }) =>
  (a.ms - b.ms) * 1_000_000 + (a.us - b.us) * 1000;

/** Decimal seconds text ("2.501000") to whole nanoseconds, without going through binary fractions. */
function secondsToNs(m: RegExpExecArray): number {
  const whole = Number(m[1]);
  const f = m[2];
  let ns = f.length >= 9 ? Number(f.slice(0, 9)) : Number(f.padEnd(9, "0"));
  if (f.length > 9 && f.charCodeAt(9) >= 53) ns += 1; // round to the nearest ns on a 10th digit of 5 or more
  return whole * 1e9 + ns;
}

/** Splits "Key = value Key2 = value2" or "Key: value" sequences into fields; null if the text is not only that. */
function pairFields(text: string): Record<string, string> | null {
  const re = /\s*([A-Za-z][\w.]*)\s*(?:=\s*|:\s+)(\S+)/y;
  const out: Record<string, string> = {};
  let n = 0;
  re.lastIndex = 0;
  while (re.lastIndex < text.length) {
    const m = re.exec(text);
    if (!m) return /^\s*$/.test(text.slice(re.lastIndex)) && n > 0 ? out : null;
    out[m[1]] = m[2];
    n++;
  }
  return n > 0 ? out : null;
}

function ascReader(sink: ReadSink, useFast: boolean) {
  // Frames reported and bytes read so far, for save().
  let frames = 0, bytesIn = 0;
  const report = sink;
  sink = {
    info: (i) => report.info(i), event: (e) => report.event(e), skipped: (k, w, s) => report.skipped(k, w, s),
    frame: (t, id, ch, flags, dlc, data, off, len) => { frames++; report.frame(t, id, ch, flags, dlc, data, off, len); },
  };
  const info: FileInfo = { format: "asc", version: "", start: null, resolutionNs: 0, notes: [] };
  let infoDirty = true;
  let infoSent = false;
  let base = 16;
  let baseSeen = false;
  let relative = false;
  let inRecords = false;       // a timed line has been read: header lines are no longer obeyed
  let blocks = 0;              // trigger blocks so far
  let firstBlockDate: { ms: number; us: number } | null = null;
  let blockNs = 0;             // added to every time of the current trigger block: its date less the first block's
  let dateText: string | null = null;
  let accNs = 0;               // running sum for `timestamps relative`
  const data = new Uint8Array(64);

  const flushInfo = () => {
    if (!infoDirty) return;
    infoDirty = false;
    infoSent = true;
    sink.info({ ...info, start: info.start ? { ...info.start } : null, notes: info.notes.map((n) => [n[0], n[1]] as [string, string]) });
  };
  const note = (k: string, v: string) => { info.notes.push([k, v]); infoDirty = true; };
  const setNote = (k: string, v: string) => {
    const n = info.notes.find((x) => x[0] === k);
    if (n) n[1] = v; else info.notes.push([k, v]);
    infoDirty = true;
  };
  const event = (e: LogEvent) => { flushInfo(); sink.event(e); };
  const skip = (kind: string, lineNo: number, line: string) => sink.skipped(kind, lineNo, line.slice(0, 120));
  const frame = (t: number, id: number, ch: number, flags: number, dlc: number, len: number) => {
    flushInfo();
    sink.frame(t, id, ch, flags, dlc, data, 0, len);
  };

  const num = (s: string, b: number): number => {
    if (!(b === 16 ? HEX_RE : DEC_RE).test(s)) return NaN;
    return parseInt(s, b);
  };
  /** Channel number text: a whole number from 1 up, or null. */
  const channel = (s: string): number | null => {
    const v = Number(s);
    return DEC_RE.test(s) && Number.isSafeInteger(v) && v >= 1 ? v : null;
  };
  /** Identifier text with optional x suffix; returns [id, flags] or null. */
  const parseId = (s: string): [number, number] | null => {
    const ext = s.length > 1 && (s.endsWith("x") || s.endsWith("X"));
    const v = num(ext ? s.slice(0, -1) : s, base);
    if (Number.isNaN(v)) return null;
    if (v > (ext ? 0x1fffffff : 0x7ff)) return null;
    return [v, ext ? F_EXT : 0];
  };
  /** Reads `n` data bytes from tok[from..]; false if any is missing or not a byte. */
  const readBytes = (tok: string[], from: number, n: number): boolean => {
    if (tok.length < from + n) return false;
    for (let i = 0; i < n; i++) {
      const v = num(tok[from + i], base);
      if (Number.isNaN(v) || v > 255 || tok[from + i].length > (base === 16 ? 2 : 3)) return false;
      data[i] = v;
    }
    return true;
  };
  const dirFlags = (d: string): number => (d === "Tx" ? F_TX | F_DIR_KNOWN : F_DIR_KNOWN);

  const noteDefaults = () => {
    if (!baseSeen) {
      note("Number base", "hex (the file has no base line; read as hex, as python-can does)");
      note("Time stamps", "absolute (the file has no base line; read as absolute, as python-can does)");
    }
  };

  const classic = (t: number, ch: number, tok: string[], lineNo: number, line: string) => {
    // tok: [time, channel, id, dir, d|r, ...]
    const id = parseId(tok[2]);
    if (!id) return skip("identifier not understood", lineNo, line);
    const flags = id[1] | dirFlags(tok[3]);
    if (tok[4] === "r") {
      // The length code, when written, is the token after `r` ("r {dlc:x}", asc.py:575); a token followed by `=`
      // is the name of a trailing field instead.
      const code = tok[5];
      const v = code === undefined || code.length > 2 || tok[6] === "=" ? NaN : num(code, base);
      return frame(t, id[0], ch, flags | F_RTR, Number.isNaN(v) || v > 15 ? -1 : v, 0);
    }
    if (tok[4] !== "d" || tok.length < 6) return skip("frame line not understood", lineNo, line);
    const dlc = num(tok[5], base);
    if (Number.isNaN(dlc)) return skip("frame line not understood", lineNo, line);
    if (dlc > 15) return skip("length code over 15", lineNo, line);
    const len = Math.min(dlc, 8);
    if (!readBytes(tok, 6, len)) return skip("fewer data bytes than the length code", lineNo, line);
    frame(t, id[0], ch, flags, dlc, len);
  };

  const canfd = (t: number, tok: string[], afterTime: string, lineNo: number, line: string) => {
    // tok: [time, "CANFD", channel, dir, id | ErrorFrame, ...]
    if (tok.length < 5 || !DEC_RE.test(tok[2])) return skip("frame line not understood", lineNo, line);
    const ch = channel(tok[2]);
    if (ch === null) return skip("channel not understood", lineNo, line);
    const dir = tok[3];
    // A transmit request: python-can reads it as a sent frame (logformats_test.py:581, 607-608), but no source says
    // what it records, and a frame that is then sent has its own Tx line, so it is passed on as an event.
    if (dir === "TxRq") return event({ t, ch, kind: "other", text: afterTime });
    if (dir !== "Rx" && dir !== "Tx") {
      if (tok[4] === "Rx" || tok[4] === "Tx" || tok[4] === "TxRq") return skip("CANFD line in CANoe 7 column order", lineNo, line);
      return skip("frame line not understood", lineNo, line);
    }
    if (tok[4] === "ErrorFrame") {
      frame(t, 0, ch, F_ERR | dirFlags(dir), -1, 0);
      return event({ t, ch, kind: "error", text: afterTime });
    }
    const id = parseId(tok[4]);
    if (!id) return skip("identifier not understood", lineNo, line);
    // Columns after the identifier: [symbolic name] brs esi dlc data-length data... then the tail.
    const at = tok[5] !== undefined && !DEC_RE.test(tok[5]) ? 6 : 5;
    if (tok.length < at + 4) return skip("fewer fields than a CANFD line has", lineNo, line);
    const [brs, esi, dlcText, lenText] = tok.slice(at, at + 4);
    if ((brs !== "0" && brs !== "1") || (esi !== "0" && esi !== "1")) return skip("frame line not understood", lineNo, line);
    const dlc = num(dlcText, base);
    if (Number.isNaN(dlc)) return skip("frame line not understood", lineNo, line);
    if (dlc > 15) return skip("length code over 15", lineNo, line);
    if (!DEC_RE.test(lenText)) return skip("frame line not understood", lineNo, line);
    const len = Number(lenText);
    if (len > 64) return skip("data length over 64", lineNo, line);
    if (!readBytes(tok, at + 4, len)) return skip("fewer data bytes than the data length", lineNo, line);
    // The tail after the data, in the writer's layout: duration, bit count, flags, crc, bit timing (asc.py:424-443).
    const tail = tok.slice(at + 4 + len);
    const flagText = tail[2];
    let kind: "fd" | "classic" | "remote";
    if (flagText === undefined || !HEX_RE.test(flagText)) {
      // No flags: only CAN FD carries more than 8 bytes; with 8 or fewer the frame type is not known.
      if (len <= 8) return skip("CANFD line without a flags field", lineNo, line);
      kind = "fd";
    } else {
      const bits = parseInt(flagText, 16);
      kind = len > 8 || (bits & FLAG_FD) !== 0 ? "fd" : (bits & FLAG_REMOTE) !== 0 ? "remote" : "classic";
    }
    let flags = id[1] | dirFlags(dir);
    if (kind === "remote") {
      if (len !== 0) return skip("remote frame with data", lineNo, line);
      return frame(t, id[0], ch, flags | F_RTR, dlc, 0);
    }
    if ((kind === "fd" ? DLC_TO_LEN[dlc] : Math.min(dlc, 8)) !== len) return skip("length code and data length disagree", lineNo, line);
    if (kind === "fd") flags |= F_FD | (brs === "1" ? F_BRS : 0) | (esi === "1" ? F_ESI : 0);
    frame(t, id[0], ch, flags, dlc, len);
  };

  const timed = (line: string, tok: string[], lineNo: number) => {
    if (!inRecords) { inRecords = true; noteDefaults(); }
    let t = secondsToNs(TIME_RE.exec(tok[0])!);
    if (relative) { accNs += t; t = accNs; }
    t += blockNs;
    if (!Number.isSafeInteger(t) || !Number.isSafeInteger(accNs)) return skip(TOO_FAR, lineNo, line);
    // The text after the time stamp, as written.
    const afterTime = line.slice(line.indexOf(tok[0]) + tok[0].length).trim();
    if (tok.length < 2) return skip("unknown line", lineNo, line);
    if (/^Start\s+of\s+measurement$/.test(afterTime)) return event({ t, ch: null, kind: "marker", text: "Start of measurement" });
    if (tok[1] === "CANFD") return canfd(t, tok, afterTime, lineNo, line);
    if (tok[1] === "CAN" && tok.length >= 4 && DEC_RE.test(tok[2]) && tok[3].startsWith("Status:")) {
      const ch = channel(tok[2]);
      if (ch === null) return skip("channel not understood", lineNo, line);
      const text = afterTime.slice(afterTime.indexOf("Status:") + 7).trim();
      const e: LogEvent = { t, ch, kind: "status", text };
      const fields: Record<string, string> = {};
      let n = 0;
      for (const fm of text.matchAll(/([A-Za-z]\w*):\s+(\S+)/g)) { fields[fm[1]] = fm[2]; n++; }
      if (n) e.fields = fields;
      return event(e);
    }
    if (!DEC_RE.test(tok[1]) || tok.length < 3) return skip("unknown line", lineNo, line);
    const ch = channel(tok[1]);
    if (ch === null) return skip("channel not understood", lineNo, line);
    const afterCh = afterTime.slice(afterTime.indexOf(tok[1]) + tok[1].length).trim();
    if (tok[2] === "ErrorFrame") {
      frame(t, 0, ch, F_ERR, -1, 0);
      const e: LogEvent = { t, ch, kind: "error", text: afterCh };
      const f = pairFields(afterCh.slice(10));
      if (f) e.fields = f;
      return event(e);
    }
    if (tok[2] === "Statistic:") {
      const e: LogEvent = { t, ch, kind: "stats", text: afterCh };
      const p = tok.slice(3);
      if (p.length > 0 && p.length % 2 === 0) {
        const f: Record<string, string> = {};
        let ok = true;
        for (let k = 0; k < p.length; k += 2) { if (!/^[A-Za-z]+$/.test(p[k])) { ok = false; break; } f[p[k]] = p[k + 1]; }
        if (ok) e.fields = f;
      }
      return event(e);
    }
    if (tok[2] === "J1939TP") return event({ t, ch, kind: "j1939tp", text: afterCh });
    if (tok.length >= 5 && (tok[3] === "Rx" || tok[3] === "Tx")) return classic(t, ch, tok, lineNo, line);
    if (tok.length >= 4 && tok[3] === "TxRq") return event({ t, ch, kind: "other", text: afterTime });
    return skip("unknown line", lineNo, line);
  };

  const triggerBlock = (line: string, text: string) => {
    blocks++;
    accNs = 0;
    const date = text ? ascDate(text) : null;
    if (blocks === 1) {
      firstBlockDate = date;
      if (text) info.start = { text, ms: parseAscDate(text), utc: false };
      else if (dateText === null) info.start = null;
    } else if (date !== null && firstBlockDate !== null) {
      blockNs = dateDiffNs(date, firstBlockDate);
    } else {
      blockNs = 0;
      note(`Trigger block ${blocks}`, `${date === null ? "its date" : "the first block's date"} could not be read, so its times are not placed relative to block 1`);
    }
    note("Trigger block", text || "(no date)");
    event({ t: null, ch: null, kind: "marker", text: line });
  };

  const onLine = (raw: string, lineNo: number) => {
    const line = (lineNo === 1 && raw.startsWith(BOM) ? raw.slice(BOM.length) : raw).trim();
    if (line === "") return; // blank lines hold nothing
    const tok = line.split(/\s+/);
    if (TIME_RE.test(tok[0])) return timed(line, tok, lineNo);

    let m: RegExpExecArray | null;
    const isDate = /^date\b/i.test(line);
    m = isDate ? null : /^base\s+(hex|dec)\b(?:\s+timestamps\s+(absolute|relative)\b)?/i.exec(line);
    if ((isDate || m) && inRecords) return skip("header line after the first record", lineNo, line);
    if (isDate) {
      dateText = line.slice(4).trim();
      note("Date", dateText);
      if (blocks === 0) info.start = { text: dateText, ms: parseAscDate(dateText), utc: false };
      return;
    }
    if (m) {
      baseSeen = true;
      base = m[1].toLowerCase() === "dec" ? 10 : 16;
      const ts = m[2] ? m[2].toLowerCase() : null;
      relative = ts === "relative";
      setNote("Number base", base === 10 ? "dec" : "hex");
      setNote("Time stamps", ts === null ? "absolute (not stated; read as absolute, as python-can does)"
        : ts === "relative" ? "relative (each time is the gap since the line before; added up here)" : "absolute");
      return;
    }
    if ((m = /^(no\s+)?internal\s+events\s+logged\b/i.exec(line))) {
      setNote("Internal events", m[1] ? "not logged" : "logged");
      return;
    }
    if (line.startsWith("//")) {
      const body = line.slice(2).trim();
      const v = /^version\s+(\S+)/i.exec(body);
      if (v && info.version === "") { info.version = v[1]; infoDirty = true; return; }
      return event({ t: null, ch: null, kind: "comment", text: body });
    }
    if ((m = /^begin\s+triggerblock\b\s*(.*)$/i.exec(line))) return triggerBlock(line, m[1]);
    if (/^end\s+triggerblock\s*$/i.test(line)) return event({ t: null, ch: null, kind: "marker", text: line });
    return skip("unknown line", lineNo, line);
  };

  // Fast paths, for hex base and absolute times after the first record, with nothing left to say in info. They take
  // only fields set apart by spaces, and decline everything else before the sink is called.

  /** Reads `n` hex data bytes of 1 or 2 digits from b[i..e): where the last one ends, or -1. */
  const fastBytes = (b: Uint8Array, i: number, e: number, n: number): number => {
    for (let k = 0; k < n; k++) {
      const s = spaces(b, i, e);
      if (s === i || s >= e) return -1;
      let v = HEX[b[s]];
      if (v < 0) return -1;
      i = s + 1;
      if (i < e && HEX[b[i]] >= 0) v = v * 16 + HEX[b[i++]];
      if (i < e && b[i] !== 32) return -1;
      data[k] = v;
    }
    return i;
  };

  // Set by fastId and fastCode.
  let id = 0, idFlags = 0, code = 0;
  /** Identifier with optional x suffix: where it ends, or -1. */
  const fastId = (b: Uint8Array, i: number, e: number): number => {
    let v = 0, k = i;
    while (k < e && k - i < 9 && HEX[b[k]] >= 0) v = v * 16 + HEX[b[k++]];
    if (k === i || k - i > 8) return -1;
    const ext = k < e && (b[k] === 120 /* x */ || b[k] === 88 /* X */);
    if (ext) k++;
    if ((k < e && b[k] !== 32) || v > (ext ? 0x1fffffff : 0x7ff)) return -1;
    id = v;
    idFlags = ext ? F_EXT : 0;
    return k;
  };
  /** A length code of 1 or 2 hex digits, 0 to 15: where it ends, or -1. */
  const fastCode = (b: Uint8Array, i: number, e: number): number => {
    let v = 0, k = i;
    while (k < e && k - i < 3 && HEX[b[k]] >= 0) v = v * 16 + HEX[b[k++]];
    if (k === i || k - i > 2 || v > 15 || (k < e && b[k] !== 32)) return -1;
    code = v;
    return k;
  };
  /** `Rx` or `Tx` at b[i..]: its flags, or 0. */
  const fastDir = (b: Uint8Array, i: number, e: number): number => {
    if (i + 2 > e || b[i + 1] !== 120 /* x */ || (i + 2 < e && b[i + 2] !== 32)) return 0;
    return b[i] === 82 /* R */ ? F_DIR_KNOWN : b[i] === 84 /* T */ ? F_TX | F_DIR_KNOWN : 0;
  };

  /** `CANFD <channel> Rx|Tx <id> [name] <brs> <esi> <dlc> <length> <data> <duration> <bits> <flags> ...` from i on. */
  const fastFd = (t: number, b: Uint8Array, i: number, e: number): boolean => {
    let s = spaces(b, i, e);
    i = digits(b, s, e);
    const ch = scanned;
    if (i === s || i - s > 15 || ch < 1) return false;
    s = spaces(b, i, e);
    const dir = fastDir(b, s, e);
    if (s === i || !dir) return false;
    i = s + 2;
    s = spaces(b, i, e);
    if (s === i) return false;
    i = fastId(b, s, e);
    if (i < 0) return false;
    s = spaces(b, i, e);
    if (s === i) return false;
    let w = word(b, s, e);
    if (digits(b, s, e) !== w) { // the symbolic name
      i = w;
      s = spaces(b, i, e);
      if (s === i) return false;
      w = word(b, s, e);
    }
    if (w !== s + 1 || (b[s] !== 48 && b[s] !== 49) || w >= e || b[w] !== 32) return false;
    const brs = b[s] === 49;
    s = spaces(b, w, e);
    if (s >= e || (b[s] !== 48 && b[s] !== 49) || s + 1 >= e || b[s + 1] !== 32) return false;
    const esi = b[s] === 49;
    i = s + 1;
    s = spaces(b, i, e);
    i = fastCode(b, s, e);
    if (i < 0) return false;
    const dlc = code;
    s = spaces(b, i, e);
    i = digits(b, s, e);
    const len = scanned;
    if (s >= e || i === s || i - s > 2 || len > 64 || (i < e && b[i] !== 32)) return false;
    i = fastBytes(b, i, e, len);
    if (i < 0) return false;
    // Duration and bit count, then the flags.
    for (let k = 0; k < 2; k++) {
      s = spaces(b, i, e);
      i = word(b, s, e);
      if (s >= e || i === s || (i < e && b[i] !== 32)) return false;
    }
    s = spaces(b, i, e);
    let bits = 0;
    for (i = s; i < e && HEX[b[i]] >= 0; i++) bits = bits * 16 + HEX[b[i]];
    if (i === s || i - s > 8 || (i < e && b[i] !== 32)) return false;
    const fd = len > 8 || (bits & FLAG_FD) !== 0;
    if (!fd && (bits & FLAG_REMOTE) !== 0) return false;
    if ((fd ? DLC_TO_LEN[dlc] : Math.min(dlc, 8)) !== len) return false;
    sink.frame(t, id, ch, idFlags | dir | (fd ? F_FD | (brs ? F_BRS : 0) | (esi ? F_ESI : 0) : 0), dlc, data, 0, len);
    return true;
  };

  /** `<time> <channel> <id>[x] Rx|Tx d <dlc> <data> [anything]`, or a CANFD record. */
  const fastLine: FastLine = (b, s, e) => {
    if (!inRecords || relative || base !== 16 || infoDirty) return false;
    let i = spaces(b, s, e);
    let k = digits(b, i, e);
    const whole = scanned;
    if (k === i || k - i > 15 || k >= e || b[k] !== 46 /* . */) return false;
    i = k + 1;
    k = digits(b, i, e);
    const places = k - i;
    if (places === 0 || k >= e || b[k] !== 32) return false;
    let ns = 0;
    for (let p = 0; p < 9; p++) ns = ns * 10 + (p < places ? b[i + p] - 48 : 0);
    if (places > 9 && b[i + 9] >= 53) ns += 1; // as secondsToNs rounds
    const t = whole * 1e9 + ns + blockNs;
    if (!Number.isSafeInteger(t)) return false;

    i = spaces(b, k, e);
    if (i < e && b[i] === 67 /* C */) return wordIs(b, i, e, "CANFD") && fastFd(t, b, i + 5, e);
    k = digits(b, i, e);
    const ch = scanned;
    if (k === i || k - i > 15 || ch < 1) return false;
    i = spaces(b, k, e);
    if (i === k) return false;
    k = fastId(b, i, e);
    if (k < 0) return false;
    i = spaces(b, k, e);
    const dir = fastDir(b, i, e);
    if (i === k || !dir) return false;
    k = spaces(b, i + 2, e);
    if (k >= e || b[k] !== 100 /* d */ || k + 1 >= e || b[k + 1] !== 32) return false;
    i = fastCode(b, spaces(b, k + 1, e), e);
    if (i < 0) return false;
    const len = Math.min(code, 8);
    // Whatever follows the data (Length = ..., BitCount = ...) is not used, as in classic().
    if (fastBytes(b, i, e, len) < 0) return false;
    sink.frame(t, id, ch, idFlags | dir, code, data, 0, len);
    return true;
  };

  const splitter = new LineSplitter(onLine, useFast ? fastLine : null);
  return {
    push(bytes: Uint8Array) { bytesIn += bytes.length; splitter.push(bytes); },
    save: () => ({ from: bytesIn, frames, state: { bytesIn, frames, infoDirty, infoSent, base, baseSeen, relative, inRecords, blocks, firstBlockDate, blockNs, dateText, accNs, lines: splitter.save() } }),
    restore(state: unknown) {
      const s = state as {
        bytesIn: number; frames: number; infoDirty: boolean; infoSent: boolean; base: number; baseSeen: boolean; relative: boolean; inRecords: boolean; blocks: number;
        firstBlockDate: { ms: number; us: number } | null; blockNs: number; dateText: string | null; accNs: number; lines: unknown;
      };
      ({ bytesIn, frames, infoDirty, infoSent, base, baseSeen, relative, inRecords, blocks, firstBlockDate, blockNs, dateText, accNs } = s);
      splitter.restore(s.lines);
    },
    end() {
      splitter.end();
      if (!infoSent) infoDirty = true;
      flushInfo();
    },
  };
}

export const readAsc: ReaderFactory = (sink) => ascReader(sink, true);
/** Without the byte-level fast path: the reference that the fast reader is tested against. */
export const readAscSlow: ReaderFactory = (sink) => ascReader(sink, false);
