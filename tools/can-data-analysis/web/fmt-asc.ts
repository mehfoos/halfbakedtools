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
//    the `date` line, when the two differ, as in test/data/test_CanMessage.asc:1 and 5). `End TriggerBlock`
//    (asc.py:516). `<time> Start of measurement` (asc.py:369-372, 546).
//  - Dates: month names jan..dec and the German mär, mai, okt, dez, any case (asc.py:132-149); then day, time with
//    1 to 6 fraction digits or none, an optional am/pm, and the year (asc.py:151-158, the strptime formats). With
//    am/pm and an hour of 1 to 12 the hour is on the 12-hour clock; with any other hour the am/pm word is ignored
//    (the formats "%H ... %p", asc.py:156-157; test logformats_test.py:1059-1066: "15:06:13.191 am" is 15:06).
//  - `timestamps relative`: each time is the gap since the previous event, so the times are added up. Source: the
//    writer writes "deltas from the preceding event" (asc.py:555-557), and the reader adds each time to the last one
//    and restarts at each trigger block (asc.py:366, 382-384); tests logformats_test.py:961-1003. Here
//    every line that starts with a time counts as an event in that sum. That part is not settled by any source:
//    python-can's reader adds up only the lines it takes for frames, and its writer writes only frames and
//    "Start of measurement". Not yet checked against a file from a Vector tool.
//
// Frame lines (all fields separated by spaces; tokens are numbered from the time stamp)
//  - Classic: `<time> <channel> <id>[x] Rx|Tx d <dlc> <data bytes> [trailing fields]` (asc.py:30-33, 214-247;
//    samples test/data/logfile.asc:18-25). An `x` (either case) ends a 29-bit identifier (asc.py:190-196). The
//    identifier, length code and data bytes are in the `base` (asc.py:193-196, 211, 245). A length code of 9 to 15
//    still carries 8 bytes (asc.py:244-245; test/data/issue_1299.asc:9 "d D" with 8 bytes). Trailing fields such as
//    `Length = 273910 BitCount = 141 ID = 418119424x` follow the data (test/data/logfile.asc:18).
//  - Remote: `... Rx|Tx r [<dlc>] [trailing fields]` (asc.py:226-233; test/data/test_CanRemoteMessage.asc:7-9). The
//    length code is written only by newer versions ("New after v8.5", asc.py:575).
//  - CAN FD record: `<time> CANFD <channel> Rx|Tx <id>[x] [<symbolic name>] <brs> <esi> <dlc> <data length>
//    <data bytes> <duration> <bit count> <flags> <crc> <bit timing x4>` (writer layout asc.py:424-443; reader
//    asc.py:289-346; samples test/data/test_CanFdMessage.asc:7-9, test_CanFdMessage64.asc:7-8). The name is present
//    when the token after the identifier is not all digits (asc.py:304-310). The length code is in the `base`
//    (asc.py:313), the data length is decimal (asc.py:314), the flags are hex (asc.py:319). Flags bit 0x1000 marks a
//    CAN FD frame and 0x10 a remote frame (asc.py:23-24, 326-327); a data length over 8 is always CAN FD
//    (asc.py:325-326). Without FD the record holds a Classical CAN frame and the BRS and ESI columns are not used
//    (asc.py:316-330). With no flags field the record is read as CAN FD (asc.py:320-323).
//  - Error frames: `<time> <channel> ErrorFrame [details]` (asc.py:217-220; test/data/logfile.asc:13-15) and
//    `<time> CANFD <channel> Rx|Tx ErrorFrame [details]` (asc.py:294-298; test/data/logfile.asc:37). No source says
//    what the details mean, so they are passed on as text.
//  - Not frames (python-can skips them, asc.py:374-377, 393-395): `<time> CAN <channel> Status:<text>` (chip status,
//    test/data/logfile.asc:8-9), `<time> <channel> Statistic: D 0 R 0 ...` (logfile.asc:10),
//    `<time> <channel> J1939TP ...` (logfile.asc:26), an already reassembled transport message.
//  - The CANoe 7.x column order `CANFD <channel> <id> <direction> ...` (asc.py:253-287) is known only from python-can
//    test strings (logformats_test.py:572-608) whose length codes are written in two different bases, so it is not
//    read: such lines are counted as skipped.

import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN } from "./frames.ts";
import type { FileInfo, LogEvent, ReaderFactory, ReadSink } from "./frames.ts";
import { LineSplitter } from "./lines.ts";

const FLAG_REMOTE = 0x10;   // asc.py:23
const FLAG_FD = 0x1000;     // asc.py:24

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
  "m\u00e4r": 3, mai: 5, okt: 10, dez: 12,
};

const TIME_RE = /^(\d+)\.(\d+)$/;
const HEX_RE = /^[0-9A-Fa-f]+$/;
const DEC_RE = /^[0-9]+$/;

/**
 * Reads an ASC date such as "Sat Sep 30 10:06:13.191 PM 2017" (weekday first, as on the `date` and
 * `Begin Triggerblock` lines). Returns the wall-clock time read as if it were UTC, in ms, or null when the month name
 * or the layout is not one python-can's reader accepts. The weekday word is not checked.
 */
export function parseAscDate(text: string): number | null {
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
  const frac = tm[4] ? Number(tm[4].padEnd(6, "0")) / 1000 : 0;
  return ms + frac;
}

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

export const readAsc: ReaderFactory = (sink: ReadSink) => {
  const info: FileInfo = { format: "asc", version: "", start: null, resolutionNs: 0, notes: [] };
  let infoDirty = true;
  let infoSent = false;
  let base = 16;
  let baseSeen = false;
  let relative = false;
  let defaultsNoted = false;
  let haveTrigger = false;
  let dateText: string | null = null;
  let accNs = 0;               // running sum for `timestamps relative`
  let remoteNoDlc = 0;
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

  const num = (s: string, b: number): number => {
    if (!(b === 16 ? HEX_RE : DEC_RE).test(s)) return NaN;
    return parseInt(s, b);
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
    if (defaultsNoted) return;
    defaultsNoted = true;
    if (!baseSeen) {
      note("Number base", "hex (the file has no base line; read as hex, as python-can does)");
      note("Time stamps", "absolute (the file has no base line; read as absolute, as python-can does)");
    }
  };

  const classic = (t: number, ch: number, tok: string[], lineNo: number, line: string) => {
    // tok: [time, channel, id, dir, d|r, ...]
    const id = parseId(tok[2]);
    if (!id) return skip("identifier not understood", lineNo, line);
    let flags = id[1] | dirFlags(tok[3]);
    const kind = tok[4];
    if (kind === "r") {
      flags |= F_RTR;
      let dlc = 0;
      // A length code, when present, is the next token and is a single digit in the base (writer: "r {dlc:x}").
      const next = tok[5];
      if (next !== undefined && !Number.isNaN(num(next, base)) && num(next, base) <= 15 && next.length <= 2) dlc = num(next, base);
      else remoteNoDlc++;
      flushInfo();
      sink.frame(t, id[0], ch, flags, dlc, data, 0, 0);
      return;
    }
    if (kind !== "d" || tok.length < 6) return skip("frame line not understood", lineNo, line);
    const dlc = num(tok[5], base);
    if (Number.isNaN(dlc)) return skip("frame line not understood", lineNo, line);
    if (dlc > 15) return skip("length code over 15", lineNo, line);
    const len = Math.min(dlc, 8);
    if (!readBytes(tok, 6, len)) return skip("fewer data bytes than the length code", lineNo, line);
    flushInfo();
    sink.frame(t, id[0], ch, flags, dlc, data, 0, len);
  };

  const canfd = (t: number, tok: string[], afterTime: string, lineNo: number, line: string) => {
    // tok: [time, "CANFD", channel, dir, id | ErrorFrame, ...]
    if (tok.length < 5 || !DEC_RE.test(tok[2])) return skip("frame line not understood", lineNo, line);
    const ch = Number(tok[2]);
    const dir = tok[3];
    // A transmit request: python-can reads it as a sent frame (logformats_test.py:581, 607-608), but no source says
    // what it records, and a frame that is then sent has its own Tx line, so it is passed on as an event.
    if (dir === "TxRq") return event({ t, ch, kind: "other", text: afterTime });
    if (dir !== "Rx" && dir !== "Tx") {
      if (tok.length >= 5 && (tok[4] === "Rx" || tok[4] === "Tx" || tok[4] === "TxRq")) {
        return skip("CANFD line in CANoe 7 column order", lineNo, line);
      }
      return skip("frame line not understood", lineNo, line);
    }
    if (tok[4] === "ErrorFrame") {
      flushInfo();
      sink.frame(t, 0, ch, F_ERR | F_FD | dirFlags(dir), 0, data, 0, 0);
      return event({ t, ch, kind: "error", text: afterTime });
    }
    const id = parseId(tok[4]);
    if (!id) return skip("identifier not understood", lineNo, line);
    let i = 5;
    if (tok[i] !== undefined && !DEC_RE.test(tok[i])) i++; // symbolic message name
    if (tok.length < i + 4) return skip("fewer fields than a CANFD line has", lineNo, line);
    const brs = tok[i], esi = tok[i + 1];
    if ((brs !== "0" && brs !== "1") || (esi !== "0" && esi !== "1")) return skip("frame line not understood", lineNo, line);
    const dlc = num(tok[i + 2], base);
    if (Number.isNaN(dlc)) return skip("frame line not understood", lineNo, line);
    if (dlc > 15) return skip("length code over 15", lineNo, line);
    if (!DEC_RE.test(tok[i + 3])) return skip("frame line not understood", lineNo, line);
    const len = Number(tok[i + 3]);
    if (len > 64) return skip("data length over 64", lineNo, line);
    const d0 = i + 4;
    if (!readBytes(tok, d0, len)) return skip("fewer data bytes than the data length", lineNo, line);
    const flagTok = tok[d0 + len + 2];
    let fd: boolean;
    let remote = false;
    if (flagTok !== undefined && HEX_RE.test(flagTok)) {
      const f = parseInt(flagTok, 16);
      fd = (f & FLAG_FD) !== 0 || len > 8;
      remote = !fd && (f & FLAG_REMOTE) !== 0;
    } else {
      if (len === 0) return skip("CANFD line with no flags field and no data", lineNo, line);
      fd = true;
    }
    let flags = id[1] | dirFlags(dir);
    if (fd) {
      flags |= F_FD;
      if (brs === "1") flags |= F_BRS;
      if (esi === "1") flags |= F_ESI;
    }
    if (remote) {
      if (len !== 0) return skip("remote frame with data", lineNo, line);
      flags |= F_RTR;
    }
    flushInfo();
    sink.frame(t, id[0], ch, flags, dlc, data, 0, len);
  };

  const timed = (line: string, tok: string[], lineNo: number) => {
    const m = TIME_RE.exec(tok[0])!;
    let t = secondsToNs(m);
    if (relative) { accNs += t; t = accNs; }
    noteDefaults();
    // The text after the time stamp, as written.
    const afterTime = line.slice(line.indexOf(tok[0]) + tok[0].length).trim();
    if (tok.length < 2) return skip("unknown line", lineNo, line);
    if (/^Start\s+of\s+measurement$/.test(afterTime)) return event({ t, ch: null, kind: "marker", text: "Start of measurement" });
    if (tok[1] === "CANFD") return canfd(t, tok, afterTime, lineNo, line);
    if (tok[1] === "CAN" && tok.length >= 4 && DEC_RE.test(tok[2]) && tok[3].startsWith("Status:")) {
      const ch = Number(tok[2]);
      const text = afterTime.slice(afterTime.indexOf("Status:") + 7).trim();
      const e: LogEvent = { t, ch, kind: "status", text };
      const fields: Record<string, string> = {};
      let n = 0;
      for (const fm of text.matchAll(/([A-Za-z]\w*):\s+(\S+)/g)) { fields[fm[1]] = fm[2]; n++; }
      if (n) e.fields = fields;
      return event(e);
    }
    if (!DEC_RE.test(tok[1]) || tok.length < 3) return skip("unknown line", lineNo, line);
    const ch = Number(tok[1]);
    const afterCh = afterTime.slice(afterTime.indexOf(tok[1]) + tok[1].length).trim();
    if (tok[2] === "ErrorFrame") {
      flushInfo();
      sink.frame(t, 0, ch, F_ERR, 0, data, 0, 0);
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

  const onLine = (raw: string, lineNo: number) => {
    const line = raw.trim();
    if (line === "") return; // blank lines hold nothing
    const tok = line.split(/\s+/);
    if (TIME_RE.test(tok[0])) return timed(line, tok, lineNo);

    let m: RegExpExecArray | null;
    if (/^date\b/i.test(line)) {
      dateText = line.slice(4).trim();
      note("Date", dateText);
      if (!haveTrigger) info.start = { text: dateText, ms: parseAscDate(dateText), utc: false };
      return;
    }
    if ((m = /^base\s+(hex|dec)\b(?:\s+timestamps\s+(absolute|relative)\b)?/i.exec(line))) {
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
    if ((m = /^begin\s+triggerblock\b\s*(.*)$/i.exec(line))) {
      const text = m[1];
      accNs = 0;
      if (!haveTrigger) {
        haveTrigger = true;
        if (text) info.start = { text, ms: parseAscDate(text), utc: false };
        else if (dateText === null) info.start = null;
      }
      note("Trigger block", text || "(no date)");
      return event({ t: null, ch: null, kind: "marker", text: line });
    }
    if (/^end\s+triggerblock\s*$/i.test(line)) return event({ t: null, ch: null, kind: "marker", text: line });
    return skip("unknown line", lineNo, line);
  };

  const splitter = new LineSplitter(onLine);
  return {
    push(bytes: Uint8Array) { splitter.push(bytes); },
    end() {
      splitter.end();
      if (remoteNoDlc > 0) note("Remote frames without a length code", `${remoteNoDlc} (the file does not give the length code; shown as 0)`);
      if (!infoSent) infoDirty = true;
      flushInfo();
    },
  };
};
