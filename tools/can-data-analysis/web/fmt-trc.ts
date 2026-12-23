// Reader for PEAK CAN TRC trace files, versions 1.0, 1.1, 1.2, 1.3, 2.0, 2.1 and the classic CAN and CAN FD rows of 3.0.
//
// Written from PEAK-System's own specification, "PEAK CAN TRC File Format", last update 2025-08-04 (cited below as
// "spec p.N", N being the page number printed on the page). python-can's can/io/trc.py (commit 81c2712) was read only
// as a second opinion; no code was taken from it.
//
// What the reader reports (the spec's own words are in quotes):
//  - Lines starting with ';' are comments, "except $-keywords" (spec p.3, 6). Header keywords: $FILEVERSION
//    (Major.Minor, p.6), $STARTTIME (p.6), $COLUMNS (2.0 and later, p.12). Any other $-keyword goes to FileInfo.notes.
//    Version 1.0 has no $FILEVERSION (it was added in 1.1, p.6), so a file without one is read as 1.0.
//  - $STARTTIME: "Integral part = Number of days that have passed since 30. December 1899. Fractional Part = Fraction
//    of a 24-hour day that has elapsed, resolution is 1 millisecond" (p.6). Read exactly from its digits and rounded
//    to the microsecond; the text says how fine its decimals of a day are (10 decimals: steps of 8.64 µs), so that
//    the microseconds shown are not taken for more than the file holds. The spec gives no time zone. Values past
//    the year 9999 are not read.
//  - Time offset column, in milliseconds: resolution 1 ms in 1.0 (p.3), 0.1 ms in 1.1 (p.7), 1 µs from 1.2 (p.8, 10,
//    13, 17, 21). Converted to ns exactly from its digits.
//  - Identifier: 4 hex digits = 11-bit, 8 = 29-bit (p.3, 7, 9, 11, 13, 17); in 3.0, 3 digits = 11-bit (p.20, 21).
//  - Rows that are not data frames become events: error frames (kind "error", plus an F_ERR frame), error warnings
//    and hardware status / error counter changes (kind "status"), EV text (kind "comment"), 3.0 protocol exceptions and
//    error notifications (kind "error", no frame), 3.0 overload frames (kind "other").
//  - J1939 long messages (version 1.3 and 2.1+, data length 9 to 1785, p.11, 17-18) are reported as events of kind
//    "j1939tp" with the data as hex text, not as frames: the tool reassembles J1939 transport itself.
//  - Anything else (CAN XL rows, unknown types, malformed rows) goes to sink.skipped with a stable kind.
//  - A UTF-8 byte-order mark at the start of the file is ignored.
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN } from "./frames.ts";
import type { FileInfo, LogEvent, ReaderFactory, ReadSink } from "./frames.ts";
import { LineSplitter } from "./lines.ts";
import type { FastLine } from "./lines.ts";
import { HEX, num, digits, spaces, word } from "./fast-scan.ts";

// Resolution of the time offset column, in ns (spec p.3, 7, 8, 10, 13, 17, 21).
const RESOLUTION_NS: Record<string, number> = {
  "1.0": 1_000_000, "1.1": 100_000, "1.2": 1000, "1.3": 1000, "2.0": 1000, "2.1": 1000, "3.0": 1000,
};

// Days from 1899-12-30 to 1970-01-01, times µs per day: the offset between the $STARTTIME origin and the Unix epoch.
const US_1899_TO_1970 = 25569n * 86_400_000_000n;
// 10000-01-01T00:00 in ms since the Unix epoch: $STARTTIME values from there on are not read.
const MS_YEAR_10000 = 253402300800000n;
const BOM = "\u00ef\u00bb\u00bf"; // UTF-8 byte-order mark, read one byte per character

// Error frame fields (v1 p.4-5, v2 p.14-15, v3 additions p.22).
const ERROR_TYPE: Record<number, string> = { 1: "bit error", 2: "form error", 4: "stuff error", 8: "other error" };
const DIRECTION: Record<number, string> = { 0: "while sending", 1: "while receiving" };
const POSITION: Record<number, string> = {
  2: "ID.28 to ID.21", 3: "start of frame", 4: "bit SRTR", 5: "bit IDE", 6: "ID.20 to ID.18", 7: "ID.17 to ID.13",
  8: "CRC sequence", 9: "reserved bit 0", 10: "data field", 11: "data length code", 12: "bit RTR",
  13: "reserved bit 1", 14: "ID.4 to ID.0", 15: "ID.12 to ID.5", 17: "active error flag", 18: "intermission",
  19: "tolerate dominant bits", 23: "error delimiter", 24: "CRC delimiter", 25: "acknowledge slot",
  26: "end of frame", 27: "acknowledge limiter", 28: "overload flag",
};
// Positions added in version 3.0 (p.22-23).
const POSITION_V3: Record<number, string> = {
  29: "ESI bit", 38: "XLF bit", 39: "resXL bit", 40: "ADH bit", 41: "DHx DL1 bit", 42: "SDT field", 43: "SEC bit",
  44: "XL DLC field", 45: "SBC", 46: "PCRC", 47: "VCID", 48: "AF", 49: "XL data field", 50: "XL CRC field",
  51: "FCP", 52: "DAS",
};
const ERROR_SOURCE: Record<number, string> = { 0: "CAN bus", 1: "error generator" }; // p.24
// Error warning flags, versions 1.x (p.4); hardware status flags, versions 2.0 and later (p.14).
const WARNING_FLAGS: [number, string][] = [[0x2, "OVERRUN"], [0x4, "BUSLIGHT"], [0x8, "BUSHEAVY"], [0x10, "BUSOFF"]];
const STATUS_FLAGS: [number, string][] = [[0x2, "OVERRUN"], [0x8, "BUSWARNING"], [0x10, "BUSOFF"], [0x40000, "BUSPASSIVE"]];

// $COLUMNS: allowed column order per version (p.12, 17, 20). Each slot lists the letters it accepts; "?" = optional.
// "lL" is the l/L slot: either the data length (l) or the data length code (L). The 3.0 order on p.20 shows only L,
// but its column table on p.21 says either may be given, as in 2.x. A $COLUMNS line with both is not read: the
// order lines (p.12, 17, 20) show one slot for the two, and nothing says what a row with both looks like.
type Slot = [string, boolean];
const COLUMN_ORDER: Record<string, Slot[]> = {
  "2.0": [["N", true], ["O", false], ["T", false], ["I", false], ["d", false], ["lL", false], ["D", false]],
  "2.1": [["N", true], ["O", false], ["T", false], ["B", true], ["I", false], ["d", false], ["R", true], ["lL", false], ["D", false]],
  "3.0": [["N", true], ["O", false], ["T", false], ["B", true], ["I", false], ["d", false], ["R", true], ["V", true],
    ["S", true], ["A", true], ["r", true], ["s", true], ["lL", false], ["D", false]],
};

// Message types per version (p.13-14, 18, 22): EV added in 2.1 (p.16); PE, OF, EN (and XL, skipped) in 3.0 (p.20).
const TYPES_2_0 = ["DT", "FD", "FB", "FE", "BI", "RR", "ST", "ER", "EC"];
const TYPES: Record<string, Set<string>> = {
  "2.0": new Set(TYPES_2_0), "2.1": new Set([...TYPES_2_0, "EV"]), "3.0": new Set([...TYPES_2_0, "EV", "PE", "OF", "EN"]),
};

function columnsValid(cols: string[], version: string): boolean {
  const order = COLUMN_ORDER[version];
  let i = 0;
  for (const [letters, optional] of order) {
    if (i < cols.length && cols[i].length === 1 && letters.includes(cols[i])) i++;
    else if (!optional) return false;
  }
  return i === cols.length;
}

const HEX2 = /^[0-9A-Fa-f]{2}$/;
const hex = (v: number, w: number) => v.toString(16).toUpperCase().padStart(w, "0");

/** Time offset text in ms ("1059.900") to ns, exactly, or null if it is not a plain decimal number. */
export function msTextToNs(s: string): number | null {
  const m = /^(\d{1,10})(?:\.(\d{1,6}))?$/.exec(s);
  if (!m) return null;
  // The fraction holds at most 6 digits, which are ns once padded to 6: both parts are whole numbers, so the sum is
  // exact while it stays below 2^53.
  const ns = Number(m[1]) * 1_000_000 + Number((m[2] ?? "").padEnd(6, "0"));
  return Number.isSafeInteger(ns) ? ns : null;
}

/** $STARTTIME text (days since 1899-12-30) to { readable, ms }, or null if it is not a plain decimal number or is
 *  past the year 9999. */
export function startTime(raw: string): { readable: string; ms: number } | null {
  const m = /^(\d{1,7})(?:\.(\d{1,30}))?$/.exec(raw);
  if (!m) return null;
  const frac = m[2] ?? "";
  const scale = 10n ** BigInt(frac.length);
  // µs since 1899-12-30T00:00, rounded half up from the exact decimal value.
  const us = (BigInt(m[1] + frac) * 86_400_000_000n * 2n + scale) / (2n * scale);
  const epochUs = us - US_1899_TO_1970;
  let msWhole = epochUs / 1000n;
  let usRest = epochUs % 1000n;
  if (usRest < 0n) { usRest += 1000n; msWhole -= 1n; }
  if (msWhole >= MS_YEAR_10000) return null;
  const iso = new Date(Number(msWhole)).toISOString(); // only used to spell the date; the value is not UTC
  const readable = `${iso.slice(0, 10)} ${iso.slice(11, 23)}${usRest.toString().padStart(3, "0")}`;
  return { readable, ms: Number(epochUs) / 1000 };
}

function flagNames(code: number, table: [number, string][]): string {
  const names: string[] = [];
  let rest = code >>> 0;
  for (const [bit, name] of table) if (rest & bit) { names.push(name); rest = (rest & ~bit) >>> 0; }
  if (rest) names.push(`other bits 0x${hex(rest, 8)}`);
  return names.join(", ");
}

/** How fine a $STARTTIME with this many decimals of a day is, in words; "" when finer than the µs shown. */
export function startStep(decimals: number): string {
  const s = 86400 / 10 ** decimals;
  if (s >= 1) return `${Math.round(s)} s`;
  if (s >= 1e-3) return `${Math.round(s * 1e3)} ms`;
  if (s >= 1e-6) return `${Math.round(s * 1e6)} µs`;
  return "";
}

const named = (v: number, table: Record<number, string>) => (table[v] ? `${table[v]} (${v})` : `${v}`);

function errorText(what: string, type: number, dir: number, pos: number, rx: number, tx: number, v3: boolean): string {
  const posName = POSITION[pos] ?? (v3 ? POSITION_V3[pos] : undefined);
  return `${what}: ${ERROR_TYPE[type] ?? "type"} (${type}), ${DIRECTION[dir] ?? "direction"} (${dir}), ` +
    `bit position ${pos}${posName ? ` (${posName})` : ""}, RX error counter ${rx}, TX error counter ${tx}`;
}

/** Splits a line at blanks, keeping where each piece starts (EV text runs to the end of the line). */
function split(line: string): { s: string[]; at: number[] } {
  const s: string[] = [];
  const at: number[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) { s.push(m[0]); at.push(m.index); }
  return { s, at };
}

/** How rows are laid out, fixed when the first row arrives (after the header). */
interface Layout {
  version: string;
  mode: "v1" | "v2" | "unsupported" | "no-columns" | "bad-columns" | "two-lengths";
  cols: string[];
}

function trcReader(sink: ReadSink, useFast: boolean) {
  // Frames reported and bytes read so far, for save().
  let frames = 0, bytesIn = 0;
  const report = sink;
  sink = {
    info: (i) => report.info(i), event: (e) => report.event(e), skipped: (k, w, s) => report.skipped(k, w, s),
    frame: (t, id, ch, flags, dlc, data, off, len) => { frames++; report.frame(t, id, ch, flags, dlc, data, off, len); },
  };
  let version: string | null = null;
  let columns: string[] | null = null;
  let start: FileInfo["start"] = null;
  const notes: [string, string][] = [];
  let startComment: string | null = null;
  let layout: Layout | null = null;
  const buf = new Uint8Array(64);

  const decideLayout = (): Layout => {
    const v = version ?? "1.0";
    if (version === null) notes.push(["File version", "No $FILEVERSION line, so read as version 1.0 (the keyword was added in 1.1)"]);
    let lay: Layout;
    if (!(v in RESOLUTION_NS)) lay = { version: v, mode: "unsupported", cols: [] };
    else if (v.startsWith("1.")) lay = { version: v, mode: "v1", cols: [] };
    else if (!columns) lay = { version: v, mode: "no-columns", cols: [] };
    else if (columns.includes("l") && columns.includes("L")) lay = { version: v, mode: "two-lengths", cols: columns };
    else if (!columnsValid(columns, v)) lay = { version: v, mode: "bad-columns", cols: columns };
    else lay = { version: v, mode: "v2", cols: columns };
    const hasBus = lay.mode === "v1" ? v === "1.2" || v === "1.3" : lay.cols.includes("B");
    if ((lay.mode === "v1" || lay.mode === "v2") && !hasBus) {
      notes.push(["Channel", "The file has no bus column, so every row is reported on channel 1"]);
    }
    if (!start && startComment !== null) notes.push(["Start time (header comment)", startComment]);
    const info: FileInfo = {
      format: "trc", version: version ?? "", start, resolutionNs: RESOLUTION_NS[v] ?? 0, notes: notes.slice(),
    };
    sink.info(info);
    return lay;
  };

  const onHeader = (text: string, lineNo: number, line: string) => {
    // text is the line from ';' on.
    const m = /^;\$([A-Za-z_]+)\s*(?:=(.*))?$/.exec(text);
    if (!m) {
      const c = /^;\s*Start time:\s*(.*\S)\s*$/.exec(text);
      if (c && startComment === null) startComment = c[1];
      return; // a comment: ignored, as the spec says (p.3, 6)
    }
    if (layout) return sink.skipped("header keyword after the first row", lineNo, line.slice(0, 120));
    const key = m[1];
    // The 1.2 example (p.8) ends its $STARTTIME line with ';': a trailing ';' is not part of the value.
    const value = (m[2] ?? "").trim().replace(/;$/, "").trim();
    if (key === "FILEVERSION" && version === null) version = value;
    else if (key === "STARTTIME" && !start) {
      const st = startTime(value);
      const step = st ? startStep((value.split(".")[1] ?? "").length) : "";
      if (st) {
        start = {
          text: `${value} days since 1899-12-30 = ${st.readable} (clock of the recording PC; no time zone given` +
            `${step ? `; as written, exact to about ${step}` : ""})`,
          ms: st.ms, utc: false,
        };
      } else notes.push(["$STARTTIME", `${value} (not read: not a decimal number up to the year 9999)`]);
    } else if (key === "COLUMNS" && columns === null) {
      columns = value.split(",").map((c) => c.trim());
      notes.push(["Columns", value]);
    } else notes.push([`$${key}`, value]);
  };

  const onLine = (raw: string, lineNo: number) => {
    const line = lineNo === 1 && raw.startsWith(BOM) ? raw.slice(BOM.length) : raw;
    const text = line.trimStart();
    if (text === "") return;
    if (text[0] === ";") return onHeader(text, lineNo, line);
    if (!layout) layout = decideLayout();
    const skip = (kind: string) => sink.skipped(kind, lineNo, line.slice(0, 120));
    switch (layout.mode) {
      case "unsupported": return skip("TRC version not supported");
      case "no-columns": return skip("TRC 2.x or 3.0 row without a $COLUMNS line");
      case "bad-columns": return skip("$COLUMNS not in an order the specification allows");
      case "two-lengths": return skip("$COLUMNS has both l and L (the specification shows one or the other)");
      case "v1": return rowV1(line, layout.version, skip);
      case "v2": return rowV2(line, layout, skip);
    }
  };

  // Versions 1.0 to 1.3 (p.3-11). Columns: number ")", time, [bus 1.2+], [type 1.1+], ID, [reserved 1.3], DLC, data.
  const rowV1 = (line: string, v: string, skip: (k: string) => void) => {
    const tok = split(line).s;
    const hasType = v !== "1.0", hasBus = v === "1.2" || v === "1.3", hasRes = v === "1.3";
    const iId = 2 + (hasBus ? 1 : 0) + (hasType ? 1 : 0);
    const iLen = iId + 1 + (hasRes ? 1 : 0);
    if (tok.length <= iLen || !/^\d+\)$/.test(tok[0])) return skip("unknown line");
    const t = msTextToNs(tok[1]);
    if (t === null) return skip("time offset not readable");
    let ch = 1;
    if (hasBus) {
      if (!/^\d+$/.test(tok[2]) || Number(tok[2]) < 1) return skip("bus number not readable");
      ch = Number(tok[2]);
    }
    const idText = tok[iId];
    if (!/^\d{1,4}$/.test(tok[iLen])) return skip("length not readable");
    const len = Number(tok[iLen]);
    const rest = tok.slice(iLen + 1);
    // Type: 1.1+ has a column (p.7: Rx, Tx, Warng, Error); 1.0 marks error warnings with ID FFFFFFFF and error
    // frames with 'ERROR' before the data (p.3-4).
    let type: string;
    if (hasType) type = tok[2 + (hasBus ? 1 : 0)];
    else if (idText === "FFFFFFFF") type = "Warng";
    else if (rest[0] === "ERROR") { type = "Error"; rest.shift(); }
    else type = "";
    let dirFlags = 0;
    if (type === "Rx") dirFlags = F_DIR_KNOWN;
    else if (type === "Tx") dirFlags = F_DIR_KNOWN | F_TX;
    else if (type === "Warng") return warningV1(t, ch, len, rest, v, skip);
    else if (type === "Error") return errorV1(t, ch, idText, len, rest, skip);
    else if (type !== "") return skip("unknown message type");

    const id = parseId(idText, v);
    if (id === null) return skip("identifier not readable");
    if (rest.length === 1 && rest[0] === "RTR") {
      if (len > 8) return skip("length out of range");
      return sink.frame(t, id.id, ch, id.flags | dirFlags | F_RTR, len, buf, 0, 0);
    }
    // 1.3: "Data Length Code (0-1785)" for J1939 (p.11); 1.0-1.2: 0-8 (p.3, 7, 9).
    if (len > 8 && (v !== "1.3" || len > 1785)) return skip("length out of range");
    if (rest.length !== len) return skip("data bytes do not match the length");
    if (len > 8) return j1939(t, ch, id, dirFlags, tok[iId + 1], rest, skip);
    for (let i = 0; i < len; i++) {
      if (!HEX2.test(rest[i])) return skip("data bytes not readable");
      buf[i] = parseInt(rest[i], 16);
    }
    sink.frame(t, id.id, ch, id.flags | dirFlags, len, buf, 0, len);
  };

  // Error warning: the code in the data bytes, most significant first: "2-byte or 4-byte" in 1.0 (p.4), "4-byte" in
  // 1.1 to 1.3 (p.7, 9, 11); unused bytes '--'; optionally the flags' short names at the end of the line (ignored by
  // PEAK when loading; kept here as given).
  const warningV1 = (t: number, ch: number, len: number, rest: string[], v: string, skip: (k: string) => void) => {
    if (len !== 4 && !(v === "1.0" && len === 2)) return skip(v === "1.0" ? "error warning length not 2 or 4" : "error warning length not 4");
    if (rest.length < len) return skip("data bytes do not match the length");
    let code = 0;
    for (let i = 0; i < len; i++) {
      if (!HEX2.test(rest[i])) return skip("data bytes not readable");
      code = code * 256 + parseInt(rest[i], 16);
    }
    let i = len;
    while (i < rest.length && rest[i] === "--") i++;
    const names = rest.slice(i).join(" ");
    const fields: Record<string, string | number> = { code };
    if (names) fields.names = names;
    sink.event({
      t, ch, kind: "status", fields,
      text: `Error warning 0x${hex(code, len * 2)}${code ? `: ${flagNames(code, WARNING_FLAGS)}` : ""}`,
    });
  };

  // Error frame, versions 1.x (p.4-5): ID = type of error; data bytes: direction, position, RX and TX error counters.
  const errorV1 = (t: number, ch: number, idText: string, len: number, rest: string[], skip: (k: string) => void) => {
    if (!/^[0-9A-Fa-f]{1,8}$/.test(idText)) return skip("identifier not readable");
    if (len !== 4 || rest.length !== 4) return skip("error frame not 4 data bytes");
    if (!rest.every((b) => HEX2.test(b))) return skip("data bytes not readable");
    const type = parseInt(idText, 16);
    const [dir, pos, rx, tx] = rest.map((b) => parseInt(b, 16));
    sink.frame(t, 0, ch, F_ERR, -1, buf, 0, 0);
    sink.event({
      t, ch, kind: "error", text: errorText("Error frame", type, dir, pos, rx, tx, false),
      fields: { type, direction: dir, position: pos, rxErrors: rx, txErrors: tx },
    });
  };

  const j1939 = (t: number, ch: number, id: { id: number; flags: number }, dirFlags: number, dest: string | undefined,
    data: string[], skip: (k: string) => void) => {
    if (!data.every((b) => HEX2.test(b))) return skip("data bytes not readable");
    const fields: Record<string, string | number> = {
      id: id.id, len: data.length, data: data.join(" ").toUpperCase(),
    };
    if (dirFlags & F_DIR_KNOWN) fields.dir = dirFlags & F_TX ? "Tx" : "Rx";
    if (dest !== undefined) fields.dest = dest;
    const idHex = hex(id.id, id.flags & F_EXT ? 8 : 3);
    sink.event({
      t, ch, kind: "j1939tp", fields,
      text: `J1939 long message ${idHex}, ${data.length} bytes${dest !== undefined && dest !== "-" ? `, destination ${dest}` : ""}`,
    });
  };

  // Versions 2.0, 2.1, 3.0 (p.12-24): columns named by $COLUMNS.
  const rowV2 = (line: string, lay: Layout, skip: (k: string) => void) => {
    const { s: tok, at } = split(line);
    const v = lay.version;
    const iT = lay.cols.indexOf("T");
    if (tok.length <= iT) return skip("unknown line");
    if (lay.cols[0] === "N" && !/^\d+$/.test(tok[0])) return skip("unknown line");
    const t = msTextToNs(tok[lay.cols.indexOf("O")]);
    if (t === null) return skip("time offset not readable");
    const type = tok[iT];
    const v3 = v === "3.0";
    if (v3 && type === "XL") return skip("CAN XL row (not supported)");
    if (!TYPES[v].has(type)) return skip(/^[A-Z]{2}$/.test(type) ? `message type ${type} not known in TRC ${v}` : "unknown line");

    // Bus (2.1+, optional): "for events the Bus number can be specified as '-'" (p.17, 20).
    const iB = lay.cols.indexOf("B");
    let ch: number | null = 1;
    if (iB >= 0) {
      const b = tok[iB];
      if (b === "-") ch = null;
      else if (b !== undefined && /^\d+$/.test(b) && Number(b) >= 1) ch = Number(b);
      else return skip("bus number not readable");
    }

    // EV: "User-defined text, begins directly after bus specifier" (p.18, 22).
    if (type === "EV") {
      const after = iB >= 0 ? iB : iT;
      const textStart = at[after] + tok[after].length;
      return sink.event({ t, ch, kind: "comment", text: line.slice(textStart).trim() });
    }

    // In 2.0, the ID and length columns are empty for ST, ER and EC (p.13); from 2.1 the ID holds '-' and the length
    // column is filled (p.16-17).
    const cols = v === "2.0" && (type === "ST" || type === "ER" || type === "EC")
      ? lay.cols.filter((c) => c !== "I" && c !== "l" && c !== "L") : lay.cols;
    const nFixed = cols.length - 1; // D is last and takes the rest of the line
    if (tok.length < nFixed) return skip("row has fewer columns than $COLUMNS");
    const col = (c: string): string | undefined => { const i = cols.indexOf(c); return i >= 0 ? tok[i] : undefined; };
    const data = tok.slice(nFixed);
    const d = col("d");
    if (d !== "Rx" && d !== "Tx") {
      // A 2.1-style row (ID '-', length filled) in a 2.0 file puts something else where 2.0 has the direction.
      return skip(cols !== lay.cols ? `${type} row not laid out as TRC 2.0 says (ID and length empty)` : "direction not Rx or Tx");
    }
    const dirFlags = F_DIR_KNOWN | (d === "Tx" ? F_TX : 0);
    const lText = col("l"), LText = col("L");
    const lenText = lText ?? LText;
    if (lenText !== undefined && !/^\d{1,4}$/.test(lenText)) return skip("length not readable");
    const lenVal = lenText === undefined ? null : Number(lenText);
    if (!data.every((b) => HEX2.test(b))) return skip("data bytes not readable");
    const bytes = data.map((b) => parseInt(b, 16));

    if (type === "ST" || type === "ER" || type === "EC" || type === "PE" || type === "OF" || type === "EN") {
      const want = { ST: 4, ER: 5, EC: 2, PE: 6, OF: 3, EN: 5 }[type];
      if (bytes.length !== want || (lenVal !== null && lenVal !== want)) return skip(`${type} row not ${want} data bytes`);
      return eventRow(t, ch, type, bytes, d, v3);
    }

    const id = parseId(col("I") ?? "", v);
    if (id === null) return skip("identifier not readable");
    if (ch === null) return skip("bus '-' on a frame");
    if (lenVal === null) return skip("length not readable");

    if (type === "RR") {
      // "Empty for Remote Request frames" (p.13); the length column gives the requested length.
      if (bytes.length !== 0) return skip("remote frame with data bytes");
      if (lenVal > 8) return skip("length out of range");
      return sink.frame(t, id.id, ch, id.flags | dirFlags | F_RTR, lenVal, buf, 0, 0);
    }

    if (type === "DT") {
      // J1939 is supported from 2.1 (p.16): DT holds "CAN 2.0A, 2.0B, or J1939 data frame", length up to 1785 (p.17).
      if (lenVal > 8 && (v === "2.0" || lenVal > 1785)) return skip("length out of range");
      if (bytes.length !== lenVal) return skip("data bytes do not match the length");
      if (lenVal > 8) return j1939(t, ch, id, dirFlags, col("R"), data, skip);
      buf.set(bytes);
      return sink.frame(t, id.id, ch, id.flags | dirFlags, lenVal, buf, 0, lenVal);
    }

    // FD, FB, FE, BI (p.13-14, 18, 22). 'L' is the length code 0..15; 'l' is the byte count (p.13, 17, 21).
    let dlc: number, len: number;
    if (LText !== undefined) {
      if (lenVal > 15) return skip("length out of range");
      dlc = lenVal; len = DLC_TO_LEN[dlc];
    } else {
      dlc = (DLC_TO_LEN as readonly number[]).indexOf(lenVal);
      if (dlc < 0) return skip("CAN FD length not valid");
      len = lenVal;
    }
    if (bytes.length !== len) return skip("data bytes do not match the length");
    const fdFlags = F_FD | (type === "FB" || type === "BI" ? F_BRS : 0) | (type === "FE" || type === "BI" ? F_ESI : 0);
    buf.set(bytes);
    sink.frame(t, id.id, ch, id.flags | dirFlags | fdFlags, dlc, buf, 0, len);
  };

  const eventRow = (t: number, ch: number | null, type: string, b: number[], d: string, v3: boolean) => {
    let e: LogEvent;
    if (type === "ST") {
      // Hardware status (p.14): 32-bit code, most significant byte first.
      const code = ((b[0] << 24) >>> 0) + (b[1] << 16) + (b[2] << 8) + b[3];
      e = { t, ch, kind: "status", fields: { code }, text: `Hardware status 0x${hex(code, 8)}: ${code ? flagNames(code, STATUS_FLAGS) : "OK"}` };
    } else if (type === "EC") {
      // Error counter change (p.15): RX error counter, TX error counter.
      e = { t, ch, kind: "status", fields: { rxErrors: b[0], txErrors: b[1] }, text: `Error counters changed: RX ${b[0]}, TX ${b[1]}` };
    } else if (type === "ER" || type === "EN") {
      // Error frame (p.14-15, 22) and error notification (p.24-25): type, direction, position, RX and TX counters.
      if (type === "ER" && ch !== null) sink.frame(t, 0, ch, F_ERR, -1, buf, 0, 0);
      e = {
        t, ch, kind: "error", text: errorText(type === "ER" ? "Error frame" : "Error notification", b[0], b[1], b[2], b[3], b[4], v3),
        fields: { type: b[0], direction: b[1], position: b[2], rxErrors: b[3], txErrors: b[4], dirColumn: d },
      };
    } else if (type === "PE") {
      // Protocol exception (p.23-24): as an error frame, plus byte 5 = error source.
      e = {
        t, ch, kind: "error",
        text: `${errorText("Protocol exception", b[0], b[1], b[2], b[3], b[4], v3)}, source ${named(b[5], ERROR_SOURCE)}`,
        fields: { type: b[0], direction: b[1], position: b[2], rxErrors: b[3], txErrors: b[4], source: b[5], dirColumn: d },
      };
    } else {
      // Overload frame (p.24): direction, position code, error source.
      e = {
        t, ch, kind: "other",
        text: `Overload frame: ${DIRECTION[b[0]] ?? "direction"} (${b[0]}), position code ${b[1]}, source ${named(b[2], ERROR_SOURCE)}`,
        fields: { direction: b[0], position: b[1], source: b[2], dirColumn: d },
      };
    }
    sink.event(e);
  };

  // Fast paths for data rows: versions 1.1 to 1.3 and 2.0, 2.1, 3.0 (classic data and CAN FD), fields set apart by
  // spaces. Error, status, remote, J1939 and anything unusual is declined before the sink is called.

  // Set by the field readers below.
  let at = 0, ms = 0, id = 0, idFlags = 0;
  /** Time offset in ms, as msTextToNs: false if the word at b[i..] is not one. Sets ms (in ns) and at. */
  const fastTime = (b: Uint8Array, i: number, e: number): boolean => {
    let k = digits(b, i, e);
    if (k === i || k - i > 10) return false;
    let ns = num * 1_000_000;
    if (k < e && b[k] === 46 /* . */) {
      const f = k + 1;
      k = digits(b, f, e);
      if (k === f || k - f > 6) return false;
      let frac = num;
      for (let p = k - f; p < 6; p++) frac *= 10;
      ns += frac;
    }
    if (!Number.isSafeInteger(ns)) return false;
    ms = ns;
    at = k;
    return true;
  };
  /** Identifier, as parseId. Sets id, idFlags and at. */
  const fastId = (b: Uint8Array, i: number, e: number, shortLen: number): boolean => {
    let v = 0, k = i;
    while (k < e && k - i < 9 && HEX[b[k]] >= 0) v = v * 16 + HEX[b[k++]];
    if (k - i === 8 ? v > 0x1fffffff : k - i !== shortLen || v > 0x7ff) return false;
    id = v;
    idFlags = k - i === 8 ? F_EXT : 0;
    at = k;
    return true;
  };
  /** Exactly `len` two-digit bytes to the end of the line (blanks may follow). */
  const fastData = (b: Uint8Array, i: number, e: number, len: number): boolean => {
    for (let n = 0; n < len; n++) {
      const s = spaces(b, i, e);
      if (s === i || s + 2 > e) return false;
      const hi = HEX[b[s]], lo = HEX[b[s + 1]];
      if (hi < 0 || lo < 0) return false;
      buf[n] = hi * 16 + lo;
      i = s + 2;
    }
    return spaces(b, i, e) === e;
  };
  /** `Rx` or `Tx`: flags, or 0. */
  const fastDir = (b: Uint8Array, i: number, end: number): number =>
    end - i !== 2 || b[i + 1] !== 120 /* x */ ? 0 : b[i] === 82 ? F_DIR_KNOWN : b[i] === 84 ? F_DIR_KNOWN | F_TX : 0;

  /** `<n>) <time> [bus] Rx|Tx <id> [reserved] <len> <data>` */
  const fastV1 = (b: Uint8Array, s: number, e: number, v: string): boolean => {
    if (v !== "1.1" && v !== "1.3" && v !== "1.2") return false;
    let i = spaces(b, s, e);
    let k = digits(b, i, e);
    if (k === i || k + 1 >= e || b[k] !== 41 /* ) */ || b[k + 1] !== 32) return false;
    if (!fastTime(b, spaces(b, k + 1, e), e)) return false;
    k = at;
    i = spaces(b, k, e);
    if (i === k) return false;
    let ch = 1;
    if (v !== "1.1") {
      k = digits(b, i, e);
      ch = num;
      if (k === i || k - i > 15 || ch < 1) return false;
      i = spaces(b, k, e);
      if (i === k) return false;
    }
    k = word(b, i, e);
    const dir = fastDir(b, i, k);
    i = spaces(b, k, e);
    if (i === k || !dir || !fastId(b, i, e, 4)) return false;
    k = at;
    i = spaces(b, k, e);
    if (i === k) return false;
    if (v === "1.3") {
      k = word(b, i, e);
      i = spaces(b, k, e);
      if (i === k) return false;
    }
    k = digits(b, i, e);
    const len = num;
    if (k === i || k - i > 4 || len > 8 || !fastData(b, k, e, len)) return false;
    sink.frame(ms, id, ch, idFlags | dir, len, buf, 0, len);
    return true;
  };

  /** One word for each column of $COLUMNS; D, the data, is last. */
  const fastV2 = (b: Uint8Array, s: number, e: number, lay: Layout): boolean => {
    const cols = lay.cols, last = cols.length - 1;
    let i = spaces(b, s, e);
    let ch = 1, dir = 0, fdFlags = -1, lenVal = 0, isCode = false;
    for (let c = 0; c < last; c++) {
      const end = word(b, i, e);
      if (end === i || end >= e || b[end] !== 32) return false;
      switch (cols[c]) {
        case "N": if (digits(b, i, end) !== end) return false; break;
        case "O": if (!fastTime(b, i, end) || at !== end) return false; break;
        case "T": {
          if (end - i !== 2) return false;
          const x = b[i], y = b[i + 1];
          if (x === 68 && y === 84) fdFlags = -1; // DT
          else if (x === 70 && y === 68) fdFlags = F_FD; // FD
          else if (x === 70 && y === 66) fdFlags = F_FD | F_BRS; // FB
          else if (x === 70 && y === 69) fdFlags = F_FD | F_ESI; // FE
          else if (x === 66 && y === 73) fdFlags = F_FD | F_BRS | F_ESI; // BI
          else return false;
          break;
        }
        case "B": if (digits(b, i, end) !== end || end - i > 15 || num < 1) return false; ch = num; break;
        case "I": if (!fastId(b, i, end, lay.version === "3.0" ? 3 : 4) || at !== end) return false; break;
        case "d": if (!(dir = fastDir(b, i, end))) return false; break;
        case "l": case "L":
          if (digits(b, i, end) !== end || end - i > 4) return false;
          lenVal = num;
          isCode = cols[c] === "L";
          break;
        case "R": break;
        default: return false;
      }
      i = spaces(b, end, e);
    }
    // columnsValid has made sure O, T, I, d and l or L are all there.
    let dlc = lenVal, len = lenVal;
    if (fdFlags < 0) {
      if (lenVal > 8) return false;
    } else if (isCode) {
      if (lenVal > 15) return false;
      len = DLC_TO_LEN[lenVal];
    } else {
      dlc = (DLC_TO_LEN as readonly number[]).indexOf(lenVal);
      if (dlc < 0) return false;
    }
    // fastData wants the blank before each byte, which the loop above has passed.
    if (!fastData(b, len ? i - 1 : i, e, len)) return false;
    sink.frame(ms, id, ch, idFlags | dir | (fdFlags < 0 ? 0 : fdFlags), dlc, buf, 0, len);
    return true;
  };

  const fastLine: FastLine = (b, s, e) => {
    if (layout === null) return false; // the header is not finished until the first row
    if (layout.mode === "v1") return fastV1(b, s, e, layout.version);
    return layout.mode === "v2" && fastV2(b, s, e, layout);
  };

  const splitter = new LineSplitter(onLine, useFast ? fastLine : null);
  return {
    push(bytes: Uint8Array) { bytesIn += bytes.length; splitter.push(bytes); },
    save: () => ({ from: bytesIn, frames, state: { bytesIn, frames, version, columns, start, startComment, layout, lines: splitter.save() } }),
    restore(state: unknown) {
      const s = state as { bytesIn: number; frames: number; version: string | null; columns: string[] | null; start: FileInfo["start"]; startComment: string | null; layout: Layout | null; lines: unknown };
      ({ bytesIn, frames, version, columns, start, startComment, layout } = s);
      splitter.restore(s.lines);
    },
    end() {
      splitter.end();
      if (!layout) layout = decideLayout(); // header only, or an empty file: still report what the header says
    },
  };
}

export const readTrc: ReaderFactory = (sink) => trcReader(sink, true);
/** Without the byte-level fast path: the reference that the fast reader is tested against. */
export const readTrcSlow: ReaderFactory = (sink) => trcReader(sink, false);

/** Identifier text to value and F_EXT, by digit count: 4 (3 in version 3.0) = 11-bit, 8 = 29-bit. */
function parseId(s: string, version: string): { id: number; flags: number } | null {
  if (!/^[0-9A-Fa-f]+$/.test(s)) return null;
  const v = parseInt(s, 16);
  if (s.length === 8) return v <= 0x1fffffff ? { id: v, flags: F_EXT } : null;
  if (s.length === (version === "3.0" ? 3 : 4)) return v <= 0x7ff ? { id: v, flags: 0 } : null;
  return null;
}
