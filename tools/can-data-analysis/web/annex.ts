// Reader for the user's own copy of the SAE J1939 Digital Annex spreadsheet (.xlsx). Nothing from SAE is shipped,
// embedded or copied by this tool: this code only knows the sheet and column names, and how the text cells are
// written, as an open-source converter reads them. It turns the main sheet into a Database (dbtypes.ts): one message
// per PGN, one signal per SPN whose place and scaling can be read exactly; every other SPN is listed in notDecodable
// with the reason (AGENTS.md principle 2: never guessed).
//
// Source: pretty_j1939 (github.com/nmfta-repo/pretty_j1939) at commit 8dcd955, files
// pretty_j1939/create_j1939db_json.py [C] and pretty_j1939/da_parsers.py [D], parse.py [P]. Parts of this file follow
// that code closely (ported to TypeScript and changed: stricter, see "Agreement rule"); its notice applies to them:
//   Copyright (c) 2019-2026 National Motor Freight Traffic Association Inc. All Rights Reserved.
//   Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance
//   with the License. A copy of the License, verbatim from pretty_j1939 at that commit, is in
//   tools/can-data-analysis/public/licenses/pretty_j1939-LICENSE.txt (served with the site at
//   /tools/can-data-analysis/licenses/pretty_j1939-LICENSE.txt). Distributed on an "AS IS" BASIS, WITHOUT WARRANTIES
//   OR CONDITIONS OF ANY KIND. Changes: ported to TypeScript; stricter (see "Agreement rule" and the departures below).
// pretty_j1939's J1939db.json (which may hold SAE content) was never read. None of these rules has been checked against
// the SAE standards or a real Digital Annex file: "Not yet checked against the SAE standard".
//
// What is read, and from where
//  - Sheet: the first of "SPNs & PGNs", "SPs & PGs" that exists, by exact name [C 784-788].
//  - Header row: the first of sheet rows 1-10 with at least 2 filled cells whose texts (spaces as "_", upper case)
//    include "PGN" and "SPN" or "SP" [C 462-512]. pretty_j1939 also takes a row holding one of the other sheets' key
//    names (such as "FUNCTION"); this reader reads only the main sheet, so such a row is passed over. pretty_j1939
//    falls back to row 1 when none is found; here that is an error.
//  - Cell text: as pretty_j1939 cleans it [C 64-78]: _xHHHH_ escapes become a space, line ends LF, trailing spaces of
//    each line removed, runs of spaces and tabs become one space, then trimmed. Numbers are turned to text as Python's
//    str() does (4 -> "4", 4.0 -> "4.0", 2.1 -> "2.1"), since pretty_j1939 parses str(cell) [C 250-277, 372].
//  - Columns, by the cleaned header text with spaces as "_" in upper case, first name in each list that is present
//    [C 157-194, 425-442]: see COLS below.
//  - Rows: a row with no PGN, or PGN "N/A", is not a PGN row [C 350-352]; the PGN's details come from its first row
//    [C 196-200]; SPNs of the transport PGNs 0xEB00, 0xEC00 and 0xE800 are not signals [C 356-357, P 26-28, 145-159].
//  - Position ("SP position in PG") [D 316-385]: "B" = byte B (1-based), "B.b" = byte B bit b (1 = least significant
//    bit); start bit = (B-1)*8 + (b-1). Two or more values separated by "-", "," or " to " ("-" wins over ",") are
//    a list of start positions; a list of whole bytes one after another (for example "4-5") is one field starting at
//    the first; otherwise the field is in two parts: its low L//2 bits at the first start, the other bits at the
//    second (describe.py 1422-1445, "For now, we assume a two-part split"). "", "n/a", text with ";", and
//    "a+1"-style texts give no position.
//    Byte ranges of three or more bytes ("1-3", "5 to 8"): pretty_j1939's comment says a byte range "is often just a
//    contiguous multi-byte field" and "if bit_index is 1 for all parts of a range, it's byte-aligned contiguous"
//    [D 370-374], but its code makes that one field only when the listed bytes step by one ("4-5", "1,2,3"); "1-3"
//    becomes starts [0, 16] and is read in two halves (checked by decoding a made-up frame with its describer; see
//    VERIFICATION.md). Here a whole-byte range is one field when the bytes it covers match the length
//    exactly ("1-3" with 24 bits); otherwise it is not decodable.
//    A two-part position must name the byte the field ends in: the field's last bit is in the last byte given
//    ("4.1-5" with 64 bits is refused). A single position for a field that does not fit in its byte ("1" with 16 bits,
//    "7.5" with 8 bits) is refused: pretty_j1939's own comment [D 335-340] says such fields are written with two values,
//    so the row contradicts the notation.
//    The bits of a field run from the least significant up (Intel order; describe.py 1384-1418). Values are unsigned.
//  - Length ("SP length") [D 92-122]: a number of bits; "N byte(s)" = 8N bits; "N bit(s)"; "Variable", "max N bytes",
//    any text with "to", or empty = variable length.
//  - Resolution [D 191-231]: "... states" and "0 to 255 per byte": 1 (raw value); "bit-mapped", "binary": raw value;
//    "x unit/bit" or "x unit per bit", x a number or a fraction a/b, followed by nothing or by plain words ("gage");
//    words about the sign, two's complement or an offset, brackets and other marks after "bit" are refused (a field
//    is read unsigned); "x unit/N bits": pretty_j1939 reads x/N, but the text can equally mean x per count
//    of an N-bit field, so here only N = 1 is decoded until checked against a real sheet; "microsiemens/mm",
//    "kW/s": the first word is the number. Not decoded here (pretty_j1939 takes 1): "ASCII" and "7 bit ISO Latin 1
//    characters" (text fields), "Not defined", "Variant determined", "Data Specific" and an empty cell. A resolution
//    of 0 or below is not decoded (pretty_j1939 takes 1, describe.py 842-843).
//  - Offset [D 251-269]: the number at the start, for example "-40 deg C" = -40; "manufacturer defined",
//    "not defined" and empty give no offset.
//  - Data range [D 273-311]: "lo to hi unit" fills the signal's min and max.
//  - Numbers: a comma between digits is read as a thousands separator ("1,125" = 1125), as pretty_j1939 does (it
//    deletes commas); a sheet that writes decimal commas would be misread. Only a comma followed by exactly three digits
//    is accepted, so "1,5" is refused.
//  - pretty_j1939 also corrects the position of some SPNs by hand and drops others [C 306-319, 384-385]. Those
//    corrections are about the content of SAE's sheet, so this tool does not carry them: every row is read by the
//    general rules above and below. A wrong position in the sheet shows as an overlap with another SPN (below).
//  - Rows that disagree: an SPN listed more than once in a PGN with different position, length, resolution, offset or
//    units is not decoded from any of its rows (all are listed); an identical repeat is listed and the SPN used once.
//    SPNs of one PGN whose bits overlap are none of them decoded (each is listed, naming the others). A PG data length
//    that differs between rows of a PGN is treated as not given (listed). Formula cells with no stored result are
//    read as empty and counted in one listed line.
//
// Agreement rule (this tool's own, stricter than pretty_j1939; whole-byte ranges excepted, above). pretty_j1939 reads
// numbers by deleting every character other than digits, ".", "-" and "/" and evaluating what is left [D 147-161]
// (asteval; pyEval below does the same for those characters); for some texts that gives a
// different number than the text says ("0.5 m/s2 per bit" -> 0.5/2). Here each cell is also read strictly (the whole
// text must have the expected shape, with no other digits), and an SPN becomes a signal only when both readings give
// the same position, length, resolution and offset. pretty_j1939 also fills in what the sheet leaves out (a start
// bit after the previous SPN [D 684-739], a length up to the next SPN [D 623-669], an empty position as bit 0, an
// empty resolution as 1, an empty offset as 0); none of that is done here.
//
// Database layout: one DbMessage per PGN, frame format "J1939PG", identifier = PGN << 8 with priority 0 and source
// address 0xFE as placeholders (the tool matches J1939 messages by PGN, so they are not used); one DbSignal per
// decodable SPN, named "SPN <n> <label>", Intel byte order, unsigned, attrs.SPN = the number. A message's length is
// the PG data length when it is given as "N bytes"; otherwise the end of its last signal (attrs.PGDataLength keeps
// the text). min and max are 0 and 0 when the data range can't be read exactly (attrs.DataRange keeps the text); a
// range whose unit differs from the units column is not used (pretty_j1939 turns km into m, [D 307-308]). The SP
// description becomes the signal's comment. Each notDecodable entry is also a DbProblem (line = sheet row), so the
// database panel lists it.

import type { Database, DbMessage, DbSignal } from "./dbtypes.ts";
import { openXlsx, XlsxError } from "./xlsx.ts";
import type { XCell } from "./xlsx.ts";

export interface AnnexResult {
  db: Database;
  /** The sheet read. */
  sheet: string;
  /** 1-based sheet row of the header. */
  headerRow: number;
  /** [what the column is for, the header text found in the sheet, or "" when no column matched]. */
  columns: [string, string][];
  notDecodable: { pgn: number | null; spn: number | null; reason: string }[];
}

export const MAIN_SHEETS = ["SPNs & PGNs", "SPs & PGs"];

type ColKey =
  | "pgn" | "spn" | "acronym" | "pgLabel" | "pgDataLength" | "rate" | "position" | "spLabel" | "length"
  | "resolution" | "offset" | "dataRange" | "units" | "opRange" | "description";

/** Column names per field, in pretty_j1939's order of preference [C 157-194]. */
export const COLS: [ColKey, string, string[]][] = [
  ["pgn", "PGN", ["PGN"]],
  ["spn", "SPN", ["SPN"]],
  ["acronym", "Acronym", ["ACRONYM", "PG_ACRONYM"]],
  ["pgLabel", "PG label", ["PARAMETER_GROUP_LABEL", "PG_LABEL"]],
  ["pgDataLength", "PG data length", ["PGN_DATA_LENGTH", "PG_DATA_LENGTH"]],
  ["rate", "Transmission rate", ["TRANSMISSION_RATE"]],
  ["position", "SP position in PG", ["SPN_POSITION_IN_PGN", "SP_POSITION_IN_PG"]],
  ["spLabel", "SP label", ["SPN_NAME", "SP_LABEL"]],
  ["length", "SP length", ["SPN_LENGTH", "SP_LENGTH"]],
  ["resolution", "Resolution", ["RESOLUTION", "SCALING"]],
  ["offset", "Offset", ["OFFSET"]],
  ["dataRange", "Data range", ["DATA_RANGE"]],
  ["units", "Units", ["UNITS", "UNIT"]],
  ["opRange", "Operational range", ["OPERATIONAL_RANGE"]],
  ["description", "SP description", ["SPN_DESCRIPTION", "SP_DESCRIPTION"]],
];

/** Transport protocol PGNs: TP.DT, TP.CM, acknowledgement [P 26-28]. */
const TRANSPORT_PGNS = new Set([0xeb00, 0xec00, 0xe800]);

// ---------------------------------------------------------------------------------------------------------------
// Cell text

/** pretty_j1939's _clean_value [C 64-78], for text cells. */
export function cleanText(v: string): string {
  v = v.replace(/_x[0-9a-fA-F]{4}_/g, " ");
  v = v.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  v = v.split("\n").map((l) => l.replace(/[ \t]+$/, "")).join("\n");
  v = v.replace(/[ \t]+/g, " ");
  return v.trim();
}

/** Python repr() of a float (shortest round-trip digits; exponent form below 1e-4 and from 1e16). */
export function pyFloatRepr(x: number): string {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const [m, e] = x.toExponential().split("e");
  const exp = Number(e);
  const neg = m.startsWith("-");
  const digits = m.replace("-", "").replace(".", "");
  let s: string;
  if (exp >= -4 && exp < 16) {
    if (exp >= 0) {
      const ip = digits.length > exp + 1 ? digits.slice(0, exp + 1) : digits + "0".repeat(exp + 1 - digits.length);
      const fp = digits.length > exp + 1 ? digits.slice(exp + 1) : "0";
      s = ip + "." + fp;
    } else {
      s = "0." + "0".repeat(-exp - 1) + digits;
    }
  } else {
    const mm = digits.length > 1 ? digits[0] + "." + digits.slice(1) : digits;
    s = mm + "e" + (exp < 0 ? "-" : "+") + String(Math.abs(exp)).padStart(2, "0");
  }
  return (neg ? "-" : "") + s;
}

/** The text pretty_j1939 sees for a cell: str() of openpyxl's value after _clean_value; empty for an empty cell. */
export function cellText(c: XCell | undefined): string {
  if (c === null || c === undefined) return "";
  switch (c.t) {
    case "s": case "e": case "d": return cleanText(c.v);
    case "b": return c.v ? "True" : "False";
    case "n": {
      if (/[.eE]/.test(c.raw)) return pyFloatRepr(c.v);
      return BigInt(c.raw).toString(); // Python int(): "007" -> 7
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// pretty_j1939's number reading [D 147-161] and a small evaluator for what it leaves (asteval in pretty_j1939)

/** just_numeric_expr [D 147-161]: keep digits . - /; drop a trailing run of / and -. */
export function justNumericExpr(s: string): string {
  return s.replace(/[^0-9.\-/]/g, "").replace(/[/-]+[ ]*$/, "");
}

/**
 * Evaluates a Python expression made only of numbers, unary or binary "-", and "/" (true division), as Python would;
 * null when Python would raise an error (syntax, division by zero) or for an empty text.
 */
export function pyEval(expr: string): number | null {
  let i = 0;
  const n = expr.length;
  const num = (): number | null => {
    const m = /^(\d+\.?\d*|\.\d+)/.exec(expr.slice(i));
    if (!m) return null;
    const t = m[1];
    // Python rejects leading zeros in an integer literal ("007"), but not in "00" or a float ("007.5").
    if (!t.includes(".") && /^0\d/.test(t) && /[1-9]/.test(t)) return null;
    i += t.length;
    if (expr[i] === ".") return null; // "1.2.3"
    return Number(t);
  };
  const unary = (): number | null => {
    if (expr[i] === "-") { i++; const v = unary(); return v === null ? null : -v; }
    return num();
  };
  const term = (): number | null => {
    let v = unary();
    while (v !== null && expr[i] === "/") {
      if (expr[i + 1] === "/") return null; // floor division: not handled
      i++;
      const r = unary();
      if (r === null || r === 0) return null;
      v = v / r;
    }
    return v;
  };
  const sum = (): number | null => {
    let v = term();
    while (v !== null && expr[i] === "-") {
      i++;
      const r = term();
      if (r === null) return null;
      v = v - r;
    }
    return v;
  };
  if (n === 0) return null;
  const v = sum();
  return v !== null && i === n ? v : null;
}

/** A number as text, optionally with thousands commas: the strict reading. */
const NUM = String.raw`[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|[+-]?\.\d+`;
const toNum = (s: string): number => Number(s.replace(/,/g, ""));

/** Characters outside ASCII that pretty_j1939's unidecode step could turn into digits or signs. */
function hasOddChar(s: string): boolean {
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x80) continue;
    if (/\p{L}/u.test(ch) || ch === "°") continue;
    return true;
  }
  return false;
}

/** Python str.lower() for our purposes, with micro signs as "u" (what unidecode makes of them). */
function lowerU(s: string): string {
  return s.toLowerCase().replace(/[\u00b5\u03bc]/g, "u");
}

// ---------------------------------------------------------------------------------------------------------------
// Length [D 92-122]

export type LenRead = { bits: number } | { variable: true } | { error: string };

/** pretty_j1939's reading of the length cell; "error" where it would raise. */
export function prettyLength(c: XCell | undefined): number | "Variable" | "error" {
  if (c && c.t === "n") return Math.trunc(c.v);
  const s = cellText(c);
  const lo = s.toLowerCase();
  if (lo.includes("to") || s.trim() === "" || lo.includes("variable")) return "Variable";
  if (/^max [0-9]+ bytes/.test(s)) return "Variable";
  const first = s.split(" ")[0];
  const asInt = (t: string): number | null => (/^\s*[+-]?\d+\s*$/.test(t) ? parseInt(t, 10) : null);
  if (lo.includes("byte")) { const k = asInt(first); return k === null ? "error" : k * 8; }
  if (lo.includes("bit")) { const k = asInt(first); return k === null ? "error" : k; }
  if (/^[0-9]+$/.test(s)) return parseInt(s, 10);
  return "error";
}

export function readLength(c: XCell | undefined): LenRead {
  const s = cellText(c);
  const p = prettyLength(c);
  if (p === "Variable") return { variable: true };
  let strict: number | null = null;
  if (c && c.t === "n") strict = Number.isInteger(c.v) ? c.v : null;
  else {
    const m = /^(\d+) (bytes?|bits?)$/i.exec(s) ?? /^(\d+)()$/.exec(s);
    if (m) strict = Number(m[1]) * (m[2].toLowerCase().startsWith("byte") ? 8 : 1);
  }
  if (strict === null || p === "error" || p !== strict) return { error: `length "${s}" not understood` };
  if (strict < 1) return { error: `length "${s}" is not a positive number of bits` };
  return { bits: strict };
}

// ---------------------------------------------------------------------------------------------------------------
// Position [D 316-385]

/** pretty_j1939's start-bit list: [-1] = unknown; "error" where it raises ValueError. */
export function prettyStartBits(text: string): number[] | "error" {
  const norm = text.toLowerCase().trim();
  if (norm === "") return [0];
  if (norm === "n/a" || norm.includes(";")) return [-1];
  let delim = "";
  if (norm.includes(",")) delim = ",";
  if (norm.includes("-")) delim = "-";
  else if (norm.includes(" to ")) delim = " to ";
  let firsts = delim ? norm.split(delim) : [norm];
  if (firsts.some((f) => /^[a-z]\+[0-9]/.test(f))) return [-1];
  firsts = firsts.map(justNumericExpr);
  if (firsts.some((f) => f.trim() === "")) return [-1];
  const pyInt = (t: string): number | null => (/^\s*[+-]?\d+\s*$/.test(t) ? parseInt(t, 10) : null);
  const pos: number[] = [];
  for (const f of firsts) {
    let byte: number | null;
    let bit: number | null;
    if (f.includes(".")) {
      const parts = f.split(".");
      if (parts.length !== 2) return "error";
      byte = pyInt(parts[0]);
      bit = pyInt(parts[1]);
    } else {
      bit = 1;
      byte = pyInt(f);
    }
    if (byte === null || bit === null) return "error";
    pos.push((byte - 1) * 8 + (bit - 1));
  }
  if (pos.length > 1) {
    let simple = true;
    for (let k = 0; k < pos.length - 1; k++) if (pos[k + 1] !== pos[k] + 8) { simple = false; break; }
    if (simple) return [pos[0]];
  }
  return pos;
}

/** The bits, least significant first, that pretty_j1939 reads for a start list and a length (describe.py 1384-1445). */
export function prettyBits(starts: number[], len: number): number[] {
  const out: number[] = [];
  if (starts.length === 1) {
    for (let k = 0; k < len; k++) out.push(starts[0] + k);
    return out;
  }
  const lsplit = Math.floor(len / 2);
  const rsplit = len - lsplit;
  for (let k = 0; k < lsplit; k++) out.push(starts[0] + k);
  for (let k = 0; k < rsplit; k++) out.push(starts[1] + k);
  return out;
}

export type PosRead = { start: number } | { error: string };

/** Strict reading of the position for a field of `len` bits, checked against pretty_j1939's reading. */
export function readPosition(text: string, len: number): PosRead {
  const t = text.trim();
  if (t === "") return { error: "no position given" };
  const bad = (why: string): PosRead => ({ error: `position "${t}": ${why}` });
  const seps = [t.includes(","), /\d\s*-\s*\d/.test(t), / to /i.test(t)].filter(Boolean).length;
  if (seps > 1) return bad("mixes separators; not understood");
  const parts = t.split(/\s*,\s*|\s*-\s*|\s+to\s+/i);
  const pieces: { byte: number; bit: number | null }[] = [];
  for (const p of parts) {
    const m = /^(\d+)(?:\.(\d+))?$/.exec(p);
    if (!m) return bad("not a byte or byte.bit number");
    const byte = Number(m[1]);
    const bit = m[2] === undefined ? null : Number(m[2]);
    if (byte < 1) return bad("byte numbers start at 1");
    if (bit !== null && (bit < 1 || bit > 8)) return bad("bit numbers run from 1 to 8");
    pieces.push({ byte, bit });
  }
  const sb = (p: { byte: number; bit: number | null }): number => (p.byte - 1) * 8 + ((p.bit ?? 1) - 1);
  let start: number;
  if (pieces.length === 1) {
    start = sb(pieces[0]);
    if ((start % 8) + len > 8) {
      return bad(`one position for a field of ${len} bits that does not fit in byte ${pieces[0].byte}; such fields are written with two values (pretty_j1939's comment, da_parsers.py 335-340), so the row contradicts the notation`);
    }
  } else if (pieces.every((p) => p.bit === null)) {
    for (let k = 1; k < pieces.length; k++) {
      if (pieces[k].byte !== pieces[k - 1].byte + 1) {
        if (pieces.length === 2 && !t.includes(",") && pieces[1].byte > pieces[0].byte) continue; // "B1-B2", "B1 to B2"
        return bad("the bytes listed are not one after another");
      }
    }
    const nBytes = pieces[pieces.length - 1].byte - pieces[0].byte + 1;
    if (nBytes * 8 !== len) return bad(`covers ${nBytes} bytes (${nBytes * 8} bits) but the length is ${len} bits`);
    // Whole bytes from the first to the last, matching the length: one field (pretty_j1939's stated reading of a
    // byte range, da_parsers.py 370-374; its code does so only for lists that step by one byte, see the header).
    return { start: sb(pieces[0]) };
  } else if (pieces.length === 2) {
    const s1 = sb(pieces[0]);
    const s2 = sb(pieces[1]);
    const firstPart = 8 - (s1 % 8);
    if (s2 !== s1 - (s1 % 8) + 8) return bad("the second part does not start at the byte after the first part");
    if (len <= firstPart) return bad(`two parts given, but ${len} bits fit in the first byte`);
    const last = pieces[1].byte;
    if (s1 + len > 8 * last) return bad(`the field of ${len} bits from bit ${s1} goes past byte ${last}, the last byte named`);
    start = s1;
  } else {
    return bad("more than two parts; not understood");
  }
  // Agreement with pretty_j1939's reading.
  const pj = prettyStartBits(t);
  if (pj === "error" || pj.includes(-1)) return bad("this reader's copy of pretty_j1939's rule cannot read it");
  const a = prettyBits(pj, len);
  for (let k = 0; k < len; k++) {
    if (a[k] !== start + k) {
      return bad(`this reader's copy of pretty_j1939's rule reads it as ${pj.length > 1 ? `two parts (low ${Math.floor(len / 2)} bits from bit ${pj[0]}, the rest from bit ${pj[1]})` : `starting at bit ${pj[0]}`}, `
        + `which differs from one field of ${len} bits from bit ${start}; not decoded`);
    }
  }
  return { start };
}

// ---------------------------------------------------------------------------------------------------------------
// Resolution [D 191-231]

export type ResRead = { factor: number; raw: boolean } | { error: string };

/** pretty_j1939's resolution: a number (0 = none), or "error" where it raises. This reader's copy leaves out
 *  pretty_j1939's unidecode step (only micro signs are mapped), so for texts with other characters outside ASCII it can
 *  differ from pretty_j1939; readResolution refuses such texts before using it. */
export function prettyResolution(text: string): number | "error" {
  const norm = lowerU(text);
  if (norm.includes("0 to 255 per byte") || norm.includes(" states") || norm === "data specific") return 1.0;
  if (["bit-mapped", "binary", "ascii", "not defined", "variant determined", "7 bit iso latin 1 characters"]
    .some((k) => norm.includes(k)) || norm.trim() === "") return 0;
  if (norm.includes("per bit") || norm.includes("/bit")) return pyEval(justNumericExpr(norm)) ?? "error";
  if (norm.includes("bit") && norm.includes("/")) {
    const sides = text.split("/");
    if (sides.length !== 2) return "error";
    return evalRatio(justNumericExpr(sides[0]), justNumericExpr(sides[1])); // asteval("(left)/(right)")
  }
  if (norm.includes("microsiemens/mm") || norm.includes("usiemens/mm") || norm.includes("kw/s")) {
    const first = text.split(" ")[0];
    return /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(first) ? Number(first) : "error";
  }
  return "error";
}

function evalRatio(a: string, b: string): number | "error" {
  const x = pyEval(a);
  const y = pyEval(b);
  if (x === null || y === null || y === 0) return "error";
  return x / y;
}

export function readResolution(text: string): ResRead {
  const t = text.trim();
  const norm = lowerU(t);
  const bad = (why: string): ResRead => ({ error: `resolution "${t}": ${why}` });
  if (hasOddChar(t)) return bad("has a character this reader does not interpret");
  // Kinds that carry no scaling.
  if (norm.includes("0 to 255 per byte") || norm.includes(" states")) return { factor: 1, raw: true };
  if (norm === "data specific") return bad("the scaling depends on the data; not decoded");
  if (norm.includes("ascii") || norm.includes("7 bit iso latin 1 characters")) return bad("text field; not decoded as a number");
  if (norm.includes("not defined") || norm.includes("variant determined")) return bad("no scaling given");
  if (norm.includes("bit-mapped") || norm.includes("binary")) return { factor: 1, raw: true };
  if (norm === "") return { error: "no resolution given" };
  const pj = prettyResolution(t);
  let strict: number | null = null;
  let m: RegExpExecArray | null;
  if (norm.includes("per bit") || norm.includes("/bit")) {
    m = new RegExp(String.raw`^(${NUM})(?:\s*/\s*(${NUM}))?\s*([^\d]*?)\s*(?:per bit|/bit)((?: [a-z]+)*)\s*$`, "i").exec(t);
    // Words after "bit" are accepted ("gage"), but not ones about the sign or an offset, nor brackets or other marks.
    if (m && /sign|complement|offset/i.test(m[4])) return bad(`"${m[4].trim()}" after "bit" changes how the value is read; not interpreted here`);
    if (m) strict = m[2] === undefined ? toNum(m[1]) : toNum(m[1]) / toNum(m[2]);
    else if (/(?:per bit|\/bit)\s*\S/i.test(t)) return bad("text after \"bit\" that this reader does not interpret");
  } else if (norm.includes("bit") && norm.includes("/")) {
    m = new RegExp(String.raw`^(${NUM})\s*([^\d/]*)/\s*(${NUM})\s*bits?$`, "i").exec(t);
    if (m && toNum(m[3]) !== 1) {
      return bad(`"x/${m[3]} bits" can mean x divided by ${m[3]} or x per count of a field of ${m[3]} bits; not decoded until the form is checked against a real sheet`);
    }
    if (m) strict = toNum(m[1]) / toNum(m[3]);
  } else if (norm.includes("microsiemens/mm") || norm.includes("usiemens/mm") || norm.includes("kw/s")) {
    m = new RegExp(String.raw`^(${NUM}) ([^\d]*)$`, "i").exec(t);
    if (m) strict = toNum(m[1]);
  }
  if (strict === null || !Number.isFinite(strict)) return bad("not understood");
  if (pj === "error") return bad("this reader's copy of pretty_j1939's rule cannot read it");
  if (pj !== strict) return bad(`this reader's copy of pretty_j1939's rule reads ${pj}, the text says ${strict}; not decoded`);
  if (strict <= 0) return bad("not a positive number");
  return { factor: strict, raw: false };
}

// ---------------------------------------------------------------------------------------------------------------
// Offset [D 251-269]

export type OffRead = { offset: number; given: boolean } | { error: string };

/** pretty_j1939's offset; as prettyResolution, without its unidecode step (readOffset refuses such texts first). */
export function prettyOffset(text: string): number | "error" {
  const norm = lowerU(text);
  if (norm.includes("manufacturer defined") || norm.includes("not defined") || norm.trim() === "") return 0;
  return pyEval(justNumericExpr(text)) ?? "error";
}

export function readOffset(text: string): OffRead {
  const t = text.trim();
  const norm = lowerU(t);
  if (norm.includes("manufacturer defined") || norm.includes("not defined") || t === "") return { offset: 0, given: false };
  const bad = (why: string): OffRead => ({ error: `offset "${t}": ${why}` });
  if (hasOddChar(t)) return bad("has a character this reader does not interpret");
  const m = new RegExp(String.raw`^(${NUM})\s*([^\d]*)$`).exec(t);
  if (!m) return bad("not understood");
  const strict = toNum(m[1]);
  const pj = prettyOffset(t);
  if (pj === "error") return bad("this reader's copy of pretty_j1939's rule cannot read it");
  if (pj !== strict) return bad(`this reader's copy of pretty_j1939's rule reads ${pj}, the text says ${strict}; not decoded`);
  return { offset: strict, given: true };
}

// ---------------------------------------------------------------------------------------------------------------
// Data range [D 273-311]

/** Strict "lo to hi [unit]" (unit, if any, the same as the units column); null when not read exactly. */
export function readDataRange(text: string, units: string): [number, number] | null {
  const t = text.trim();
  if (hasOddChar(t)) return null;
  const m = new RegExp(String.raw`^(${NUM})\s*([^\d]*?)\s+to\s+(${NUM})\s*([^\d]*)$`, "i").exec(t);
  if (!m) return null;
  const u1 = m[2].trim().toLowerCase();
  const u2 = m[4].trim().toLowerCase();
  const u = units.trim().toLowerCase();
  if ((u1 && u1 !== u2) || (u2 && u2 !== u)) return null;
  const lo = toNum(m[1]);
  const hi = toNum(m[3]);
  // pretty_j1939's reading of the same text must agree.
  const [l, r] = t.toLowerCase().split(" to ");
  if (pyEval(justNumericExpr(l)) !== lo || pyEval(justNumericExpr(r)) !== hi) return null;
  return [lo, hi];
}

// ---------------------------------------------------------------------------------------------------------------
// Whole numbers (PGN, SPN)

function readWhole(c: XCell | undefined): number | null {
  if (!c) return null;
  if (c.t === "n") return Number.isInteger(c.v) && c.v >= 0 ? c.v : null;
  if (c.t === "s") { const s = cleanText(c.v); return /^\d+$/.test(s) ? Number(s) : null; }
  return null;
}

/** The decimal text of a factor or offset, as the DBC writer and the details views show it. */
function numText(x: number): string {
  return String(x);
}

// ---------------------------------------------------------------------------------------------------------------

export function readDigitalAnnex(bytes: Uint8Array, fileName: string): AnnexResult {
  try {
    return readAnnex(bytes, fileName);
  } catch (e) {
    // Every problem with the package or its XML reaches the caller as a plain Error with the reader's words.
    if (e instanceof XlsxError) throw new Error(e.message);
    throw e;
  }
}

function readAnnex(bytes: Uint8Array, fileName: string): AnnexResult {
  const book = openXlsx(bytes);
  const sheet = MAIN_SHEETS.find((s) => book.sheets.includes(s));
  if (sheet === undefined) {
    throw new Error(`No sheet named "${MAIN_SHEETS.join('" or "')}" in this workbook (sheets: ${book.sheets.map((s) => `"${s}"`).join(", ")}). `
      + "This reader knows only the Digital Annex layouts that pretty_j1939 reads.");
  }

  const db: Database = {
    fileName, encoding: "utf-8", version: "", nodes: [], messages: [], unassigned: [], valueTables: {}, attrDefs: {},
    attrs: { Source: "SAE J1939 Digital Annex (your own copy)", Sheet: sheet }, problems: [],
  };
  const notDecodable: AnnexResult["notDecodable"] = [];
  let headerRow = 0;
  let col: Partial<Record<ColKey, number>> = {};
  const columns: [string, string][] = [];
  const msgs = new Map<number, DbMessage>();
  const pgBytes = new Map<number, number | null>();

  const nd = (row: number, pgn: number | null, spn: number | null, kind: string, reason: string): void => {
    notDecodable.push({ pgn, spn, reason });
    db.problems.push({ line: row, kind, text: ((spn !== null ? `SPN ${spn}: ` : "") + reason).slice(0, 120) });
  };
  /** Each SPN met so far in each PGN ("pgn:spn"): its first row, the cells that decide decoding, its signal if
   *  placed, and whether its rows were found to differ. */
  const seen = new Map<string, { row: number; cells: string; sig: DbSignal | null; differs: boolean }>();
  /** The PG data length text of each PGN's first row, and whether a later row differed. */
  const pgLenText = new Map<number, { row: number; text: string; differs: boolean }>();

  const stats = book.forEachRow(sheet, (rowNum, cells) => {
    if (!headerRow) {
      if (rowNum > 10) return false;
      const texts = cells.map((c) => cellText(c ?? undefined));
      const filled = texts.filter((x) => x.trim() !== "").length;
      if (filled < 2) return;
      const keys = texts.map((x) => x.replace(/ /g, "_").toUpperCase());
      const has = (k: string): boolean => keys.includes(k);
      if (!(has("PGN") && (has("SPN") || has("SP")))) return;
      headerRow = rowNum;
      for (const [key, label, names] of COLS) {
        let found = -1;
        for (const nm of names) { found = keys.indexOf(nm); if (found >= 0) break; }
        if (found >= 0) col[key] = found;
        columns.push([label, found >= 0 ? texts[found] : ""]);
      }
      if (col.pgn === undefined || col.spn === undefined) {
        throw new Error(`The header row (sheet row ${rowNum}) has no "PGN" or no "SPN" column.`);
      }
      return;
    }
    const cell = (k: ColKey): XCell | undefined => (col[k] === undefined ? undefined : cells[col[k]!] ?? undefined);
    const text = (k: ColKey): string => cellText(cell(k));
    const pgnText = text("pgn");
    const spnText = text("spn");
    const spnNa = spnText === "" || spnText.toUpperCase() === "N/A";
    if (pgnText === "" || pgnText.toUpperCase() === "N/A") {
      if (!spnNa) nd(rowNum, null, readWhole(cell("spn")), "no PGN", "no PGN given for this SPN");
      return;
    }
    const pgn = readWhole(cell("pgn"));
    if (pgn === null || pgn > 0x3ffff) {
      nd(rowNum, null, spnNa ? null : readWhole(cell("spn")), "bad PGN", `PGN "${pgnText}" is not a whole number from 0 to 262143`);
      return;
    }
    let msg = msgs.get(pgn);
    if (!msg) {
      const acronym = text("acronym");
      const label = text("pgLabel");
      const lenText = text("pgDataLength");
      const lm = /^(\d+) bytes?$/i.exec(lenText);
      pgBytes.set(pgn, lm ? Number(lm[1]) : null);
      const rate = text("rate");
      const attrs: Record<string, string | number> = { PGN: pgn };
      if (acronym) attrs.Acronym = acronym;
      if (label) attrs.Label = label;
      if (lenText) attrs.PGDataLength = lenText;
      if (rate) attrs.TransmissionRate = rate;
      msg = {
        id: ((pgn << 8) | 0xfe) >>> 0, ext: true, name: acronym || `PGN ${pgn}`, sender: "", signals: [], attrs,
        length: lm ? Number(lm[1]) : 0, frameFormat: "J1939PG", line: rowNum,
      };
      if (label) msg.longName = label;
      const rm = /^(\d+(?:\.\d+)?) ?ms$/i.exec(rate);
      if (rm) msg.cycleTimeMs = Number(rm[1]);
      msgs.set(pgn, msg);
      db.messages.push(msg);
      pgLenText.set(pgn, { row: rowNum, text: lenText, differs: false });
    } else {
      const first = pgLenText.get(pgn)!;
      const lenText = text("pgDataLength");
      if (lenText && first.text && lenText !== first.text && !first.differs) {
        first.differs = true;
        pgBytes.set(pgn, null);
        msg.attrs.PGDataLength = `${first.text} (row ${first.row}); ${lenText} (row ${rowNum})`;
        nd(rowNum, pgn, null, "PG data length", `PG data length "${lenText}" differs from "${first.text}" in row ${first.row}; taken as not given`);
      }
    }
    if (spnNa) return;
    const spn = readWhole(cell("spn"));
    if (spn === null) { nd(rowNum, pgn, null, "bad SPN", `SPN "${spnText}" is not a whole number`); return; }
    if (TRANSPORT_PGNS.has(pgn)) {
      nd(rowNum, pgn, spn, "transport PGN", "part of a transport protocol message; shown by the transport view, not as a signal");
      return;
    }
    const posText = text("position");
    const missing = (["position", "length", "resolution", "offset"] as ColKey[]).filter((k) => col[k] === undefined);
    if (missing.length) { nd(rowNum, pgn, spn, "column missing", `no column for ${missing.join(", ")}`); return; }
    const decisive = JSON.stringify([posText, text("length"), text("resolution"), text("offset"), text("units")]);
    const prev = seen.get(`${pgn}:${spn}`);
    if (prev) {
      if (prev.cells === decisive && !prev.differs) {
        nd(rowNum, pgn, spn, "SPN repeated", `listed again in this PGN with the same cells as row ${prev.row}; used once`);
        return;
      }
      nd(rowNum, pgn, spn, "SPN repeated", `listed more than once in this PGN with different cells (first in row ${prev.row}); none of its rows is used`);
      if (prev.sig) {
        msg.signals.splice(msg.signals.indexOf(prev.sig), 1);
        nd(prev.row, pgn, spn, "SPN repeated", `listed again in this PGN with different cells (row ${rowNum}); none of its rows is used`);
        prev.sig = null;
      }
      prev.differs = true;
      return;
    }
    const entry = { row: rowNum, cells: decisive, sig: null as DbSignal | null, differs: false };
    seen.set(`${pgn}:${spn}`, entry);
    const lenR = readLength(cell("length"));
    if ("variable" in lenR) { nd(rowNum, pgn, spn, "variable length", "variable length; not decoded as a number"); return; }
    if ("error" in lenR) { nd(rowNum, pgn, spn, "length", lenR.error); return; }
    const len = lenR.bits;
    if (len > 64) { nd(rowNum, pgn, spn, "length", `${len} bits: longer than 64 bits; not decoded as a number`); return; }
    const posR = readPosition(posText, len);
    if ("error" in posR) { nd(rowNum, pgn, spn, "position", posR.error); return; }
    const pb = pgBytes.get(pgn);
    if (pb != null && posR.start + len > pb * 8) {
      nd(rowNum, pgn, spn, "position", `position "${posText}" and length ${len} bits go past the PG data length (${pb} bytes)`);
      return;
    }
    const resText = text("resolution");
    const resR = readResolution(resText);
    if ("error" in resR) { nd(rowNum, pgn, spn, "resolution", resR.error); return; }
    const offText = text("offset");
    const offR = readOffset(offText);
    if ("error" in offR) { nd(rowNum, pgn, spn, "offset", offR.error); return; }
    if (!offR.given && !resR.raw) { nd(rowNum, pgn, spn, "offset", `offset "${offText}": no offset given for a scaled value`); return; }
    const units = text("units");
    const label = text("spLabel");
    const drText = text("dataRange");
    const range = readDataRange(drText, units);
    const attrs: Record<string, string | number> = { SPN: spn, Position: posText, Length: text("length"), Resolution: resText };
    if (offText) attrs.Offset = offText;
    if (drText) attrs.DataRange = drText;
    const op = text("opRange");
    if (op) attrs.OperationalRange = op;
    const sig: DbSignal = {
      name: label ? `SPN ${spn} ${label}` : `SPN ${spn}`,
      startBit: posR.start, length: len, byteOrder: "intel", signed: false, valueType: "int",
      factor: resR.factor, offset: offR.offset, factorText: numText(resR.factor), offsetText: numText(offR.offset),
      min: range ? range[0] : 0, max: range ? range[1] : 0, unit: units, receivers: [],
      mux: { selector: false, when: null }, attrs, line: rowNum,
    };
    const desc = text("description");
    if (desc) sig.comment = desc;
    msg.signals.push(sig);
    entry.sig = sig;
  });

  if (!headerRow) {
    throw new Error(`No header row found in the first 10 rows of the sheet "${sheet}" (looked for columns named "PGN" and "SPN").`);
  }
  if (stats.formulasWithoutResult) {
    nd(0, null, null, "formula without result", `${stats.formulasWithoutResult} formula cell${stats.formulasWithoutResult === 1 ? " holds" : "s hold"} no stored result; read as empty`);
  }
  for (const m of db.messages) {
    // SPNs whose bits overlap: the sheet contradicts itself, so none of them is decoded; each is listed.
    const sigs = m.signals;
    const clash = new Map<DbSignal, DbSignal[]>();
    for (let a = 0; a < sigs.length; a++) {
      for (let b = a + 1; b < sigs.length; b++) {
        const x = sigs[a], y = sigs[b];
        if (x.startBit < y.startBit + y.length && y.startBit < x.startBit + x.length) {
          if (!clash.has(x)) clash.set(x, []);
          if (!clash.has(y)) clash.set(y, []);
          clash.get(x)!.push(y);
          clash.get(y)!.push(x);
        }
      }
    }
    if (clash.size) {
      const pgn = Number(m.attrs.PGN);
      for (const x of sigs) {
        const others = clash.get(x);
        if (!others) continue;
        nd(x.line, pgn, Number(x.attrs.SPN), "overlap",
          `bits ${x.startBit}-${x.startBit + x.length - 1} overlap ${others.map((o) => `SPN ${o.attrs.SPN} (row ${o.line}, bits ${o.startBit}-${o.startBit + o.length - 1})`).join(", ")} in this PGN; none of them is decoded`);
      }
      m.signals = sigs.filter((x) => !clash.has(x));
    }
    m.signals.sort((a, b) => a.startBit - b.startBit);
    if (pgBytes.get(Number(m.attrs.PGN)) == null) {
      let end = 0;
      for (const s of m.signals) end = Math.max(end, Math.ceil((s.startBit + s.length) / 8));
      m.length = end;
    }
  }
  return { db, sheet, headerRow, columns, notDecodable };
}
