// Reader for candump log files ("candump -L"): one frame per line, `(sec.fraction) interface frame [R|T]`.
//
// Facts used, all from can-utils at commit 23e29e5 (read for facts only; this code is written from them, in its own
// structure: one pattern per frame kind, then field conversion):
//  - Time stamp: candump.c:234-244 writes "(%010llu.%06llu) " (or "%09llu" nanoseconds with -N) for times since the
//    Unix epoch; with "-tz" (the only other mode allowed for log files, candump.c:369, 376-378) it writes times since
//    the first frame as "(%03llu.%06llu) " or "%09llu" (candump.c:264-283). So a seconds field with fewer than 10
//    digits cannot be a time since the epoch: such a file is read as counting from its first frame, with no calendar
//    time. can-utils' own log readers accept only 6 or 9 fraction digits and refuse anything else, "to catch 3rd
//    party or handcrafted logfiles that treat the timestamp as float" (canplayer.c:456-468, log2asc.c:420-433): so
//    does this reader, counting such lines as skipped.
//  - Then the interface name, right-aligned with spaces, then the frame text (candump.c:864-870).
//  - Direction marker: candump.c:854-858 appends " T" (MSG_DONTROUTE: sent by this host) or " R" (received) only when
//    candump was run with -x (candump.c:433-435). Without it there is no marker and the direction is not known.
//  - Lost frames: candump writes "DROPCOUNT: dropped <n> CAN frame[s] on '<interface>' socket (total drops <m>)" into
//    the log (candump.c:843-845); passed on as an event.
//  - Frame text grammar, documented in lib.h:140-181 and written by snprintf_canframe (lib.c:318-440):
//      3 hex digits then '#' = 11-bit identifier; 8 hex digits then '#' = 29-bit identifier, or an error frame when
//      CAN_ERR_FLAG (0x20000000, include/linux/can.h:58) is set (lib.c:211-212). An error frame is never remote.
//      `R`, `R<0-8>`, `R8_<9-F>` = remote frame: requested length, optional raw length code (lib.h:150-154). `R`
//      alone is length 0: the writer leaves the digit out only when the length is 0 (lib.c:390-395).
//      `#<flags><data>` after the '#' = CAN FD; flags is one hex digit (include/linux/can.h:160-162: BRS 0x01,
//      ESI 0x02, FDF 0x04; 0x08 is not defined, so a line with it is skipped).
//      Data = hex byte pairs, each optionally preceded by '.'; Classical CAN with exactly 8 bytes may end `_<9-F>`
//      (raw length code 9 to 15, lib.c:307-313).
//      CAN XL lines (5 digits, '#', 2 digits ':' 2 digits ':' 8 digits '#', lib.c:184-199) are skipped.
//    This reader is stricter than lib.c in a few places, and counts what it refuses: a remote length above 8, more
//    bytes than the frame kind holds, anything after the data, an identifier with bits lib.c would mask off.
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN, lenToDlc } from "./frames.ts";
import type { FileInfo, ReaderFactory, ReadSink } from "./frames.ts";
import { LineSplitter } from "./lines.ts";
import type { FastLine } from "./lines.ts";
import { HEX, num, digits, spaces, word } from "./fast-scan.ts";

const CAN_ERR_FLAG = 0x20000000;
const CAN_ERR_MASK = 0x1fffffff;
const FD_FLAG_UNDEFINED = 0x08;

// One pattern for the identifier, then one per frame kind for the text after its '#'.
const XL_SHAPE = /^[^#]{5}#.{14}#/;
const ID_HEAD = /^([0-9A-Fa-f]{3}|[0-9A-Fa-f]{8})#([^]*)$/;
const ID_SHAPE = /^(?:.{3}|.{8})#/;
const REMOTE_BODY = /^[Rr](?:([0-8])|8_([9A-Fa-f]))?$/;
const FD_BODY = /^#([^]?)([^]*)$/;
// Byte pairs, a '.' allowed before each and once at the end, then (Classical CAN only) `_` and the raw code.
const DATA_BODY = /^((?:\.?[0-9A-Fa-f]{2})*)(\.?)(?:_([^]*))?$/;
const LEADING_BYTES = /^(?:\.?[0-9A-Fa-f]{2})*/;

interface Parsed { id: number; flags: number; dlc: number; data: number[]; error: boolean }
type ParseResult = Parsed | { skip: string };

const bad = (skip: string): { skip: string } => ({ skip });

/** Hex byte pairs, dots removed, to numbers. */
function bytesOf(pairs: string): number[] {
  const hexText = pairs.replace(/\./g, "");
  const out: number[] = [];
  for (let k = 0; k < hexText.length; k += 2) out.push(parseInt(hexText.slice(k, k + 2), 16));
  return out;
}

/** Data part of a Classical CAN or CAN FD frame: the bytes, and the raw length code (Classical CAN only). */
function readData(text: string, max: number, fd: boolean): { data: number[]; raw: number | null } | { skip: string } {
  const m = DATA_BODY.exec(text);
  if (!m || (fd && m[3] !== undefined)) {
    const lead = (LEADING_BYTES.exec(text)?.[0] ?? "").replace(/\./g, "").length / 2;
    return bad(lead >= max ? "too many data bytes" : "bad data");
  }
  const data = bytesOf(m[1]);
  if (data.length > max || (data.length === max && m[2] === ".")) return bad("too many data bytes");
  if (m[3] === undefined) return { data, raw: null };
  if (data.length !== 8 || m[2] === ".") return bad(data.length === 8 ? "too many data bytes" : "bad data");
  if (!/^[9A-Fa-f]$/.test(m[3])) return bad("bad raw length code");
  return { data, raw: parseInt(m[3], 16) };
}

/** Parses the frame text of one line (the part after the interface name). */
export function parseCanText(cs: string): ParseResult {
  if (XL_SHAPE.test(cs)) return bad("CAN XL frame");
  const head = ID_HEAD.exec(cs);
  if (!head) return bad(ID_SHAPE.test(cs) ? "bad identifier" : "frame text not recognised");
  const [, idText, body] = head;
  const raw = parseInt(idText, 16);

  // Identifier: 3 digits are 11-bit; 8 digits are 29-bit, or an error frame's class bits.
  let id: number, flags: number;
  const error = idText.length === 8 && (raw & CAN_ERR_FLAG) !== 0;
  if (idText.length === 3) {
    if (raw > 0x7ff) return bad("bad identifier");
    id = raw; flags = 0;
  } else if (raw > (error ? CAN_ERR_FLAG | CAN_ERR_MASK : CAN_ERR_MASK)) {
    return bad("bad identifier");
  } else {
    id = raw & CAN_ERR_MASK; flags = error ? F_ERR : F_EXT;
  }

  if (body[0] === "R" || body[0] === "r") {
    if (error) return bad("error frame marked remote");
    const m = REMOTE_BODY.exec(body);
    if (!m) return bad("bad remote frame");
    const dlc = m[1] !== undefined ? Number(m[1]) : m[2] !== undefined ? parseInt(m[2], 16) : 0;
    return { id, flags: flags | F_RTR, dlc, data: [], error };
  }

  const fd = FD_BODY.exec(body);
  if (fd) {
    if (!/^[0-9A-Fa-f]$/.test(fd[1])) return bad("bad CAN FD flags");
    const fdFlags = parseInt(fd[1], 16);
    if (fdFlags & FD_FLAG_UNDEFINED) return bad("unknown CAN FD flag bit");
    const d = readData(fd[2], 64, true);
    if ("skip" in d) return d;
    if (!(DLC_TO_LEN as readonly number[]).includes(d.data.length)) return bad("CAN FD length not valid");
    flags |= F_FD | (fdFlags & 0x01 ? F_BRS : 0) | (fdFlags & 0x02 ? F_ESI : 0);
    return { id, flags, dlc: lenToDlc(d.data.length), data: d.data, error };
  }

  const d = readData(body, 8, false);
  if ("skip" in d) return d;
  return { id, flags, dlc: d.raw ?? d.data.length, data: d.data, error };
}

const hex = (v: number, w: number) => v.toString(16).toUpperCase().padStart(w, "0");
const TIME_STAMP = /^\((\d+)\.(\d+)\)$/;
const DROPCOUNT = /^DROPCOUNT: dropped (\d+) CAN frames? on '(.*)' socket \(total drops (\d+)\)$/;
const BOM = "\u00ef\u00bb\u00bf"; // UTF-8 byte-order mark, read one byte per character

function candumpReader(sink: ReadSink, useFast: boolean) {
  // Frames reported and bytes read so far, for save().
  let frames = 0, bytesIn = 0;
  const report = sink;
  sink = {
    info: (i) => report.info(i), event: (e) => report.event(e), skipped: (k, w, s) => report.skipped(k, w, s),
    frame: (t, id, ch, flags, dlc, data, off, len) => { frames++; report.frame(t, id, ch, flags, dlc, data, off, len); },
  };
  const names: string[] = [];
  const chOf = new Map<string, number>();
  let baseSec: number | null = null;
  let fromFirstFrame = false;
  let maxDigits = 0;
  let infoSent = false;
  const buf = new Uint8Array(64);

  const sendInfo = () => {
    const notes: [string, string][] = names.map((nm, k): [string, string] => [`Channel ${k + 1}`, nm]);
    if (fromFirstFrame) {
      notes.push(["Time stamps", "times as written, counting from the first frame candump recorded; no calendar time in the file (its seconds have " +
        "fewer than 10 digits; candump writes 10 for times since the Unix epoch, candump.c:234-244, 264-283)"]);
    }
    const info: FileInfo = {
      format: "candump",
      version: "",
      // Seconds in a candump line count from the Unix epoch. A 64-bit float holds nanoseconds exactly only up to
      // 2^53 (about 104 days), so t counts from the whole second of the first frame instead, and start says which.
      start: baseSec === null || fromFirstFrame ? null : { text: `Unix epoch + ${baseSec} s`, ms: baseSec * 1000, utc: true },
      resolutionNs: maxDigits ? 10 ** (9 - maxDigits) : 0,
      notes,
    };
    sink.info(info);
    infoSent = true;
  };

  const onLine = (raw: string, lineNo: number) => {
    const line = lineNo === 1 && raw.startsWith(BOM) ? raw.slice(BOM.length) : raw;
    if (line.trim() === "") return;
    const skip = (kind: string) => sink.skipped(kind, lineNo, line.slice(0, 120));
    const drop = DROPCOUNT.exec(line.trim());
    if (drop) {
      return sink.event({
        t: null, ch: chOf.get(drop[2]) ?? null, kind: "other", text: line.trim(),
        fields: { dropped: Number(drop[1]), total: Number(drop[3]), interface: drop[2] },
      });
    }
    const tok = line.trim().split(/\s+/);
    if (tok.length < 3 || tok.length > 4) return skip("unknown line");
    const m = TIME_STAMP.exec(tok[0]);
    if (!m) return skip("time stamp not (seconds.fraction)");
    if (m[2].length !== 6 && m[2].length !== 9) return skip("time stamp fraction not 6 or 9 digits");
    if (m[1].length > 15) return skip("time stamp too large");
    let dirFlags = 0;
    if (tok.length === 4) {
      if (tok[3] !== "R" && tok[3] !== "T") return skip("unknown line");
      dirFlags = F_DIR_KNOWN | (tok[3] === "T" ? F_TX : 0);
    }
    const p = parseCanText(tok[2]);
    if ("skip" in p) return skip(p.skip);

    const sec = Number(m[1]);
    // Times since the epoch count from the whole second of the first frame (see sendInfo). A -tz file's times already
    // count from candump's first frame, so they are kept as written (time zero = 0 s): a file cut from a longer
    // -tz log, whose first line says 13.2 s, keeps 13.2 s.
    if (baseSec === null) { fromFirstFrame = m[1].length < 10; baseSec = fromFirstFrame ? 0 : sec; }
    const t = (sec - baseSec) * 1e9 + Number(m[2].padEnd(9, "0"));
    if (!Number.isSafeInteger(t)) return skip("time more than 104 days from the file's time zero");
    let changed = !infoSent;
    if (m[2].length > maxDigits) { maxDigits = m[2].length; changed = true; }
    let ch = chOf.get(tok[1]);
    if (ch === undefined) { names.push(tok[1]); ch = names.length; chOf.set(tok[1], ch); changed = true; }
    if (changed) sendInfo();
    for (let k = 0; k < p.data.length; k++) buf[k] = p.data[k];
    // An error frame's identifier field holds error class bits, not an identifier: the frame gets id 0 (shown as
    // "none") and the raw value goes in the error's details below.
    sink.frame(t, p.error ? 0 : p.id, ch, p.flags | dirFlags, p.dlc, buf, 0, p.data.length);
    if (p.error) {
      const dataHex = p.data.map((b) => hex(b, 2)).join(" ");
      const idHex = "0x" + hex(p.id | CAN_ERR_FLAG, 8);
      sink.event({ t, ch, kind: "error", text: `error frame, id ${idHex}, data ${dataHex || "(none)"}`, fields: { id: idHex, data: dataHex } });
    }
  };

  /** True when b[s..e) is the name of channel k + 1. */
  const isName = (k: number, b: Uint8Array, s: number, e: number): boolean => {
    const name = names[k];
    if (name.length !== e - s) return false;
    for (let i = 0; i < name.length; i++) if (name.charCodeAt(i) !== b[s + i]) return false;
    return true;
  };

  // Fast path for `(sec.fraction) name ID#DATA` and `ID##<flags>DATA`, with or without ` R` / ` T`. Anything else,
  // and anything that would change what info says, is declined before the sink is called.
  const fastLine: FastLine = (b, s, e) => {
    if (baseSec === null || !infoSent || e - s < 16 || b[s] !== 40 /* ( */) return false;
    let i = digits(b, s + 1, e);
    const secLen = i - s - 1, sec = num;
    if (secLen < 1 || secLen > 15 || i >= e || b[i] !== 46 /* . */) return false;
    const f = i + 1;
    i = digits(b, f, e);
    const fracLen = i - f;
    if ((fracLen !== 6 && fracLen !== 9) || fracLen > maxDigits || i >= e || b[i] !== 41 /* ) */) return false;
    const t = (sec - baseSec) * 1e9 + (fracLen === 6 ? num * 1000 : num);
    if (!Number.isSafeInteger(t)) return false;

    const nameAt = spaces(b, i + 1, e);
    if (nameAt === i + 1) return false;
    const nameEnd = word(b, nameAt, e);
    let ch = 0;
    for (let k = 0; k < names.length; k++) if (isName(k, b, nameAt, nameEnd)) { ch = k + 1; break; }
    if (ch === 0) return false;
    i = spaces(b, nameEnd, e);
    if (i === nameEnd) return false;

    let id = 0, k = i;
    while (k < e && k - i < 9 && HEX[b[k]] >= 0) id = id * 16 + HEX[b[k++]];
    const idLen = k - i;
    if ((idLen !== 3 && idLen !== 8) || k >= e || b[k] !== 35 /* # */) return false;
    if (id > (idLen === 3 ? 0x7ff : CAN_ERR_MASK)) return false; // error frames take the slow path
    let flags = idLen === 8 ? F_EXT : 0;
    i = k + 1;

    let max = 8;
    if (i < e && b[i] === 35) {
      if (i + 1 >= e) return false;
      const v = HEX[b[i + 1]];
      if (v < 0 || v & FD_FLAG_UNDEFINED) return false;
      flags |= F_FD | (v & 0x01 ? F_BRS : 0) | (v & 0x02 ? F_ESI : 0);
      max = 64;
      i += 2;
    }
    let len = 0;
    while (i + 1 < e && len < max) {
      const hi = HEX[b[i]], lo = HEX[b[i + 1]];
      if (hi < 0 || lo < 0) break;
      buf[len++] = hi * 16 + lo;
      i += 2;
    }
    if (i < e) {
      if (i + 2 !== e || b[i] !== 32 || (b[i + 1] !== 82 /* R */ && b[i + 1] !== 84 /* T */)) return false;
      flags |= F_DIR_KNOWN | (b[i + 1] === 84 ? F_TX : 0);
    }
    let dlc = len;
    if (flags & F_FD) {
      dlc = lenToDlc(len);
      if (DLC_TO_LEN[dlc] !== len) return false;
    }
    sink.frame(t, id, ch, flags, dlc, buf, 0, len);
    return true;
  };

  const splitter = new LineSplitter(onLine, useFast ? fastLine : null);
  return {
    push(bytes: Uint8Array) { bytesIn += bytes.length; splitter.push(bytes); },
    save: () => ({ from: bytesIn, frames, state: { bytesIn, frames, names: names.slice(), baseSec, fromFirstFrame, maxDigits, infoSent, lines: splitter.save() } }),
    restore(state: unknown) {
      const s = state as { bytesIn: number; frames: number; names: string[]; baseSec: number | null; fromFirstFrame: boolean; maxDigits: number; infoSent: boolean; lines: unknown };
      ({ bytesIn, frames, baseSec, fromFirstFrame, maxDigits, infoSent } = s);
      s.names.forEach((nm, k) => { names[k] = nm; chOf.set(nm, k + 1); });
      splitter.restore(s.lines);
    },
    end() { splitter.end(); if (!infoSent) sendInfo(); },
  };
}

export const readCandump: ReaderFactory = (sink) => candumpReader(sink, true);
/** Without the byte-level fast path: the reference that the fast reader is tested against. */
export const readCandumpSlow: ReaderFactory = (sink) => candumpReader(sink, false);
