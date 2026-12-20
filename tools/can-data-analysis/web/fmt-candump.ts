// Reader for candump log files ("candump -L"): one frame per line, `(sec.fraction) interface frame [R|T]`.
//
// Facts used, all from can-utils at commit 23e29e5 (read for facts only; this code is written from them):
//  - Line layout and time stamp: candump.c:233-263 (sprint_timestamp: "(%010llu.%06llu) " or, with -N, "%09llu"
//    nanoseconds), candump.c:864-866 (time stamp, then the interface name, then the frame text). A log made with
//    "-tz" holds times since the first frame instead of since the Unix epoch (candump.c:311, 376); the file itself
//    does not say which, so the epoch is assumed (see the note in FileInfo.start below).
//  - Direction marker: candump.c:854-858 appends " T" (MSG_DONTROUTE: sent by this host) or " R" (received) only when
//    candump was run with -x (candump.c:433-435). Without it there is no marker and the direction is not known.
//  - Frame text: lib.c:158-316 (parse_canframe) and lib.c:318-440 (snprintf_canframe), documented in lib.h:140-181.
//      3 hex digits then '#' = 11-bit identifier; 8 hex digits then '#' = 29-bit identifier.
//      `#R`, `#R<0-8>`, `#R8_<9-F>` = remote frame (requested length, optional raw length code).
//      `##<flags><data>` = CAN FD; flags is one hex digit (include/linux/can.h:160-162: BRS 0x01, ESI 0x02, FDF 0x04).
//      Data = hex byte pairs, each optionally preceded by '.'; Classic CAN with exactly 8 bytes may end `_<9-F>`
//      (raw length code 9 to 15, lib.c:299-308).
//      8 digits with CAN_ERR_FLAG (0x20000000, include/linux/can.h:58) set = error frame (lib.c:206-209).
//      CAN XL lines (5 digits, '#', 2 digits ':' 2 digits ':' 8 digits '#', lib.c:177-193) are skipped.
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN, lenToDlc } from "./frames.ts";
import type { FileInfo, ReaderFactory, ReadSink } from "./frames.ts";
import { LineSplitter } from "./lines.ts";

const CAN_ERR_FLAG = 0x20000000;
const CAN_ERR_MASK = 0x1fffffff;

function nib(c: string | undefined): number {
  if (c === undefined || c.length !== 1) return 16;
  const v = c.charCodeAt(0);
  if (v >= 48 && v <= 57) return v - 48;
  if (v >= 65 && v <= 70) return v - 55;
  if (v >= 97 && v <= 102) return v - 87;
  return 16;
}

interface Parsed { id: number; flags: number; dlc: number; data: number[]; error: boolean }
type ParseResult = Parsed | { skip: string };

const bad = (skip: string): { skip: string } => ({ skip });

/** Parses the frame text of one line (the part after the interface name). */
export function parseCanText(cs: string): ParseResult {
  const n = cs.length;
  let idx: number;
  let raw = 0;
  let digits: number;
  if (n >= 4 && cs[3] === "#") { digits = 3; idx = 4; }
  else if (n >= 21 && cs[5] === "#" && cs[20] === "#") return bad("CAN XL frame");
  else if (n >= 9 && cs[8] === "#") { digits = 8; idx = 9; }
  else return bad("frame text not recognised");
  for (let i = 0; i < digits; i++) {
    const v = nib(cs[i]);
    if (v > 15) return bad("bad identifier");
    raw = raw * 16 + v;
  }
  let flags = 0;
  const error = digits === 8 && (raw & CAN_ERR_FLAG) !== 0;
  let id: number;
  if (digits === 3) {
    if (raw > 0x7ff) return bad("bad identifier");
    id = raw;
  } else if (error) {
    if ((raw & 0xc0000000) !== 0) return bad("bad identifier");
    id = raw & CAN_ERR_MASK;
    flags |= F_ERR;
  } else {
    if (raw > CAN_ERR_MASK) return bad("bad identifier");
    id = raw;
    flags |= F_EXT;
  }

  if (cs[idx] === "R" || cs[idx] === "r") {
    if (error) return bad("error frame marked remote");
    const rest = cs.slice(idx + 1);
    let dlc = 0;
    if (rest.length === 0) dlc = 0;
    else if (rest.length === 1 && nib(rest) <= 8) dlc = nib(rest);
    else if (rest.length === 3 && rest[0] === "8" && rest[1] === "_" && nib(rest[2]) >= 9 && nib(rest[2]) <= 15) dlc = nib(rest[2]);
    else return bad("bad remote frame");
    return { id, flags: flags | F_RTR, dlc, data: [], error };
  }

  let maxLen = 8;
  let fd = false;
  if (cs[idx] === "#") {
    const f = nib(cs[idx + 1]);
    if (f > 15) return bad("bad CAN FD flags");
    if (f & 8) return bad("unknown CAN FD flag bit");
    fd = true;
    maxLen = 64;
    flags |= F_FD | (f & 1 ? F_BRS : 0) | (f & 2 ? F_ESI : 0);
    idx += 2;
  }

  const data: number[] = [];
  let i = idx;
  while (data.length < maxLen) {
    if (cs[i] === ".") i++;
    if (i >= n) break;
    const hi = nib(cs[i]), lo = nib(cs[i + 1]);
    if (hi > 15 || lo > 15) return bad("bad data");
    data.push(hi * 16 + lo);
    i += 2;
  }
  let dlc: number;
  if (!fd && data.length === 8 && cs[i] === "_") {
    const d = nib(cs[i + 1]);
    if (i + 2 !== n || d < 9 || d > 15) return bad("bad raw length code");
    dlc = d;
    i = n;
  } else dlc = data.length;
  if (i < n) return bad(data.length >= maxLen ? "too many data bytes" : "bad data");
  if (fd) {
    if (!(DLC_TO_LEN as readonly number[]).includes(data.length)) return bad("CAN FD length not valid");
    dlc = lenToDlc(data.length);
  }
  return { id, flags, dlc, data, error };
}

const hex = (v: number, w: number) => v.toString(16).toUpperCase().padStart(w, "0");

export const readCandump: ReaderFactory = (sink: ReadSink) => {
  const names: string[] = [];
  const chOf = new Map<string, number>();
  let baseSec: number | null = null;
  let maxDigits = 0;
  let infoSent = false;
  const buf = new Uint8Array(64);

  const sendInfo = () => {
    const info: FileInfo = {
      format: "candump",
      version: "",
      // Seconds in a candump line count from the Unix epoch. A 64-bit float holds nanoseconds exactly only up to
      // 2^53 (about 104 days), so t counts from the whole second of the first frame instead, and start says which.
      start: baseSec === null ? null : { text: `Unix epoch + ${baseSec} s`, ms: baseSec * 1000, utc: true },
      resolutionNs: maxDigits ? 10 ** (9 - maxDigits) : 0,
      notes: names.map((nm, k): [string, string] => [`Channel ${k + 1}`, nm]),
    };
    sink.info(info);
    infoSent = true;
  };

  const onLine = (line: string, lineNo: number) => {
    if (line.trim() === "") return;
    const skip = (kind: string) => sink.skipped(kind, lineNo, line.slice(0, 120));
    const tok = line.trim().split(/\s+/);
    if (tok.length < 3 || tok.length > 4) return skip("unknown line");
    const m = /^\((\d+)\.(\d+)\)$/.exec(tok[0]);
    if (!m) return skip("time stamp not (seconds.fraction)");
    if (m[2].length > 9 || m[1].length > 15) return skip("time stamp too precise or too large");
    let dirFlags = 0;
    if (tok.length === 4) {
      if (tok[3] !== "R" && tok[3] !== "T") return skip("unknown line");
      dirFlags = F_DIR_KNOWN | (tok[3] === "T" ? F_TX : 0);
    }
    const p = parseCanText(tok[2]);
    if ("skip" in p) return skip(p.skip);

    const sec = Number(m[1]);
    const frac = Number(m[2].padEnd(9, "0"));
    let changed = !infoSent;
    if (baseSec === null) baseSec = sec;
    if (m[2].length > maxDigits) { maxDigits = m[2].length; changed = true; }
    let ch = chOf.get(tok[1]);
    if (ch === undefined) { names.push(tok[1]); ch = names.length; chOf.set(tok[1], ch); changed = true; }
    if (changed) sendInfo();
    const t = (sec - baseSec) * 1e9 + frac;
    const flags = p.flags | dirFlags;
    for (let k = 0; k < p.data.length; k++) buf[k] = p.data[k];
    if (p.error) {
      const dataHex = p.data.map((b) => hex(b, 2)).join(" ");
      const idHex = "0x" + hex(p.id | CAN_ERR_FLAG, 8);
      sink.frame(t, p.id, ch, flags, p.dlc, buf, 0, p.data.length);
      sink.event({
        t, ch, kind: "error",
        text: `error frame, id ${idHex}, data ${dataHex || "(none)"}`,
        fields: { id: idHex, data: dataHex },
      });
    } else {
      sink.frame(t, p.id, ch, flags, p.dlc, buf, 0, p.data.length);
    }
  };

  const splitter = new LineSplitter(onLine);
  return {
    push(bytes) { splitter.push(bytes); },
    end() { splitter.end(); if (!infoSent) sendInfo(); },
  };
};
