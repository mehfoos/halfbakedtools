// DBC database parser: turns the bytes of a .dbc file into a Database (see dbtypes.ts).
//
// It follows the DBC loader of cantools (MIT licence), read at commit 0d07870c353312d8bbb9d7b0fc271c1e999ac286:
//   src/cantools/database/can/formats/dbc/dbc_loader.py  (tokeniser: lines 208-301, grammar: 303-427,
//   loading: 453-1511) and src/cantools/database/can/formats/utils.py (num, parse_int);
//   default text encoding cp1252 from src/cantools/database/__init__.py:51-66.
//   Parts of this file are a close port of that code (the tokeniser, the grammar, the keyword list, the VFrameFormat
//   table), so cantools' copyright and permission notice apply to them:
//     Copyright (c) 2015-2019 Erik Moqvist
//     Licensed under the MIT License; the full licence text, as in cantools' LICENSE file at that commit, is in
//     tools/can-data-analysis/public/licenses/cantools-LICENSE.txt (served with the site at
//     /tools/can-data-analysis/licenses/cantools-LICENSE.txt and linked from the methods page).
//
// Like cantools, the whole file is cut into tokens first (statements may span lines) and each statement is matched
// against the same grammar. Unlike cantools, which refuses the whole file at the first statement it cannot match,
// this parser records the statement in Database.problems and carries on at the next line that starts with a DBC
// keyword. Statements that are valid but have no place in the Database (environment variables, node attributes,
// relation attributes, signal groups, signal types, ...) are counted in problems under kinds that start with
// "not used:", so nothing is dropped silently.
//
// Pure module: no DOM, no I/O.

import type { Database, DbMessage, DbProblem, DbSignal } from "./dbtypes.ts";

// ---------------------------------------------------------------------------------------------------------------
// Tokeniser (cantools dbc_loader.py:208-301)

/** Every keyword cantools' tokeniser knows (dbc_loader.py:209-245). A keyword is never a WORD. */
const KEYWORDS = new Set([
  "BA_", "BA_DEF_", "BA_DEF_DEF_", "BA_DEF_DEF_REL_", "BA_DEF_REL_", "BA_DEF_SGTYPE_", "BA_REL_", "BA_SGTYPE_",
  "BO_", "BO_TX_BU_", "BS_", "BU_", "BU_BO_REL_", "BU_EV_REL_", "BU_SG_REL_", "CAT_", "CAT_DEF_", "CM_",
  "ENVVAR_DATA_", "EV_", "EV_DATA_", "FILTER", "NS_", "NS_DESC_", "SG_", "SG_MUL_VAL_", "SGTYPE_", "SGTYPE_VAL_",
  "SIG_GROUP_", "SIG_TYPE_REF_", "SIG_VALTYPE_", "SIGTYPE_VALTYPE_", "VAL_", "VAL_TABLE_", "VERSION",
]);

// Token kinds.
const T_NUM = 1;   // [-+]?\d+\.?\d*([eE][+-]?\d+)?
const T_WORD = 2;  // [A-Za-z0-9_]+ that is not a keyword
const T_STR = 3;   // "..." with \" for a quote inside; value without the quotes, \" turned into "
const T_KW = 4;    // a keyword
const T_PUNCT = 5; // ( ) [ ] , | @ ; : + -
const T_BAD = 6;   // any other character (cantools: TokenizeError for the whole file)
const T_EOF = 7;
/**
 * The opening quote of a text in quotes that would run over a line starting with a DBC keyword (outside a CM_
 * comment): its closing quote is most likely missing. The text is not taken; reading goes on after the quote, so
 * the lines after it are read as they stand (cantools takes the text up to the next quote, swallowing those lines).
 */
const T_OPENQ = 8;

/** Problem label for a T_OPENQ. */
const OPEN_QUOTE = "text in quotes runs over a keyword line: closing quote may be missing";

/** Whether a DBC keyword, as a whole word, starts at s[i] after spaces or tabs. */
function keywordAt(s: string, i: number): boolean {
  while (s.charCodeAt(i) === 32 || s.charCodeAt(i) === 9 || s.charCodeAt(i) === 13) i++;
  let j = i;
  while (j < s.length && isWordChar(s.charCodeAt(j))) j++;
  return j > i && KEYWORDS.has(s.slice(i, j));
}

interface Tokens {
  n: number;
  kind: Uint8Array;
  value: string[];
  line: Int32Array;
  /** 1 when the token is the first one on its line. */
  first: Uint8Array;
}

function isDigit(c: number): boolean {
  return c >= 48 && c <= 57;
}

function isWordChar(c: number): boolean {
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;
}

function countNewlines(s: string, from: number, to: number): number {
  let k = 0;
  for (let i = from; i < to; i++) if (s.charCodeAt(i) === 10) k++;
  return k;
}

function tokenize(s: string): Tokens {
  const n = s.length;
  let cap = 1024;
  let kind = new Uint8Array(cap);
  let line = new Int32Array(cap);
  let first = new Uint8Array(cap);
  const value: string[] = [];
  let count = 0;
  let ln = 1;
  let lastEndLine = 0;
  // Index of the last CM_ token while its statement can still be reading the comment text; -1 otherwise. Comments
  // may hold lines that start with keywords; other texts in quotes may not (see T_OPENQ).
  let cmAt = -1;

  const push = (k: number, v: string, startLine: number, endLine: number) => {
    if (count === cap) {
      cap *= 2;
      const k2 = new Uint8Array(cap); k2.set(kind); kind = k2;
      const l2 = new Int32Array(cap); l2.set(line); line = l2;
      const f2 = new Uint8Array(cap); f2.set(first); first = f2;
    }
    kind[count] = k;
    line[count] = startLine;
    first[count] = startLine > lastEndLine ? 1 : 0;
    value.push(v);
    count++;
    lastEndLine = endLine;
  };

  let i = 0;
  while (i < n) {
    const c = s.charCodeAt(i);
    // SKIP: [ \r\n\t]+ | //.*?\n
    if (c === 32 || c === 9 || c === 13) { i++; continue; }
    if (c === 10) { ln++; i++; continue; }
    if (c === 47 && s.charCodeAt(i + 1) === 47) {
      // cantools needs the newline after a // comment; at the very end of the file it fails. Here the comment
      // simply runs to the end of the file.
      const j = s.indexOf("\n", i);
      i = j < 0 ? n : j;
      continue;
    }
    // NUMBER (tried before WORD, as in cantools, so "2abc" is NUMBER "2" then WORD "abc").
    if (isDigit(c) || ((c === 43 || c === 45) && isDigit(s.charCodeAt(i + 1)))) {
      let j = i + 1;
      while (j < n && isDigit(s.charCodeAt(j))) j++;
      if (s.charCodeAt(j) === 46) { j++; while (j < n && isDigit(s.charCodeAt(j))) j++; }
      const e = s.charCodeAt(j);
      if (e === 69 || e === 101) {
        let k = j + 1;
        const sg = s.charCodeAt(k);
        if (sg === 43 || sg === 45) k++;
        if (isDigit(s.charCodeAt(k))) {
          while (k < n && isDigit(s.charCodeAt(k))) k++;
          j = k;
        }
      }
      push(T_NUM, s.slice(i, j), ln, ln);
      i = j;
      continue;
    }
    if (isWordChar(c)) {
      let j = i + 1;
      while (j < n && isWordChar(s.charCodeAt(j))) j++;
      const w = s.slice(i, j);
      if (KEYWORDS.has(w)) {
        if (w === "CM_") cmAt = count;
        else if (!(cmAt === count - 1 && (w === "SG_" || w === "BO_" || w === "EV_" || w === "BU_"))) cmAt = -1;
        push(T_KW, w, ln, ln);
      } else push(T_WORD, w, ln, ln);
      i = j;
      continue;
    }
    if (c === 34) {
      // STRING: "(\\"|[^"])*?" . A \" never ends the string. If no closing quote follows, the regular expression
      // backtracks and ends the string at the last \" instead (its backslash becomes part of the text).
      let j = i + 1;
      let lastEsc = -1;
      let end = -1;
      let runsOver = false;
      while (j < n) {
        const d = s.charCodeAt(j);
        if (d === 92 && s.charCodeAt(j + 1) === 34) { lastEsc = j; j += 2; continue; }
        if (d === 34) { end = j; break; }
        if (d === 10 && cmAt < 0 && keywordAt(s, j + 1)) { runsOver = true; break; }
        j++;
      }
      if (runsOver) {
        push(T_OPENQ, '"', ln, ln);
        i++;
        continue;
      }
      if (end < 0 && lastEsc >= 0) end = lastEsc + 1;
      if (end < 0) {
        push(T_BAD, '"', ln, ln);
        i++;
        continue;
      }
      const raw = s.slice(i + 1, end);
      const nl = countNewlines(s, i + 1, end);
      push(T_STR, raw.indexOf('\\"') >= 0 ? raw.replace(/\\"/g, '"') : raw, ln, ln + nl);
      ln += nl;
      i = end + 1;
      continue;
    }
    if (c === 40 || c === 41 || c === 91 || c === 93 || c === 44 || c === 124 || c === 64 || c === 59 ||
        c === 58 || c === 43 || c === 45) {
      push(T_PUNCT, s[i], ln, ln);
      i++;
      continue;
    }
    push(T_BAD, s[i], ln, ln);
    i++;
  }
  push(T_EOF, "", ln + 1, ln + 1);
  return { n: count - 1, kind, value, line, first };
}

// ---------------------------------------------------------------------------------------------------------------
// Statement parser: the grammar of dbc_loader.py:303-427, one statement at a time.

/** Thrown when a statement does not match the grammar; caught by the statement loop. */
class Mismatch {
  at: number;
  constructor(at: number) { this.at = at; }
}

interface RawSignal {
  name: string;
  mux: string | null;
  startText: string; lengthText: string; orderText: string; signText: string;
  factorText: string; offsetText: string; minText: string; maxText: string;
  unit: string;
  receivers: string[];
  line: number;
}

interface RawMessage {
  idText: string;
  name: string;
  lengthText: string;
  sender: string;
  line: number;
  signals: RawSignal[];
  /** An SG_ line of this message could not be read and may have been a multiplexor (M or m<k>M). */
  lostMux: boolean;
}

/** A statement kept for the second pass: its tokens' values and the line it starts on. */
interface Stmt { line: number; v: string[]; }

const INT_RE = /^[-+]?\d+$/;
const DECIMAL_RE = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

/** cantools VFrameFormat list used when the file defines VFrameFormat as INT (dbc_loader.py:168-180). */
const VFRAMEFORMAT_INT_CHOICES = [
  "StandardCAN", "ExtendedCAN", "reserved", "J1939PG", "reserved", "reserved", "reserved", "reserved",
  "reserved", "reserved", "reserved", "reserved", "reserved", "reserved", "StandardCAN_FD", "ExtendedCAN_FD",
];

const PSEUDO_MESSAGE = "VECTOR__INDEPENDENT_SIG_MSG";

/**
 * The last byte a signal touches, as the decoder reads it (decode.ts makePlan): Intel up to bit start + length - 1;
 * Motorola from the start bit's place in network order (cantools utils.py start_bit()) on for length bits.
 */
function lastByteOf(start: number, len: number, order: "intel" | "motorola"): number {
  if (order === "intel") return Math.floor((start + len - 1) / 8);
  const msbNet = 8 * Math.floor(start / 8) + 7 - (start % 8);
  return Math.floor((msbNet + len - 1) / 8);
}
const NO_NODE = "Vector__XXX";
const MAX_PROBLEMS = 5000;

/** Sets obj[key] without ever touching the prototype (a DBC name may be "__proto__"). */
function setKey<T>(obj: Record<string, T>, key: string, val: T): void {
  if (key === "__proto__") Object.defineProperty(obj, key, { value: val, enumerable: true, writable: true, configurable: true });
  else obj[key] = val;
}

function hasKey(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * Parses a DBC file. Never throws: anything it cannot use is listed in `problems`.
 * @param encoding text encoding label for TextDecoder; "windows-1252" by default, as cantools.
 */
export function parseDbc(bytes: Uint8Array, fileName: string, encoding = "windows-1252"): Database {
  const problems: DbProblem[] = [];
  let extraProblems = 0;

  let decoder: TextDecoder | null = null;
  let usedEncoding = encoding;
  try {
    decoder = new TextDecoder(encoding);
  } catch {
    usedEncoding = "windows-1252";
    decoder = new TextDecoder(usedEncoding);
    problems.push({ line: 0, kind: "unknown text encoding", text: `"${encoding}" is not known; read as windows-1252` });
  }
  // A UTF-8 byte order mark is skipped whatever the encoding (cantools would refuse the file).
  let start = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) start = 3;
  // Python reads text files with universal newlines: CR LF and lone CR both become LF.
  let text = decoder.decode(start ? bytes.subarray(start) : bytes);
  if (text.indexOf("\r") >= 0) text = text.replace(/\r\n?/g, "\n");

  let lineStarts: number[] | null = null;
  const lineText = (ln: number): string => {
    if (lineStarts === null) {
      lineStarts = [0];
      for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) lineStarts.push(i + 1);
    }
    if (ln < 1 || ln > lineStarts.length) return "";
    const a = lineStarts[ln - 1];
    const b = ln < lineStarts.length ? lineStarts[ln] - 1 : text.length;
    return text.slice(a, Math.min(b, a + 120));
  };
  const problem = (ln: number, kind: string, detail?: string) => {
    if (problems.length >= MAX_PROBLEMS) { extraProblems++; return; }
    problems.push({ line: ln, kind, text: detail ?? lineText(ln) });
  };

  const tk = tokenize(text);
  const { kind, value, line, first } = tk;
  const N = tk.n;

  // ---- token helpers (each returns the token's value and moves on, or throws Mismatch) ----
  let p = 0;
  const isKw = (q: number, kw: string) => kind[q] === T_KW && value[q] === kw;
  const isP = (q: number, ch: string) => kind[q] === T_PUNCT && value[q] === ch;
  const take = (k: number): string => {
    if (kind[p] !== k) throw new Mismatch(p);
    return value[p++];
  };
  const punct = (ch: string) => {
    if (!isP(p, ch)) throw new Mismatch(p);
    p++;
  };
  const kw = (k: string) => {
    if (!isKw(p, k)) throw new Mismatch(p);
    p++;
  };
  /** Next line-start keyword after q (where parsing carries on after an unreadable statement). */
  const resync = (q: number): number => {
    q++;
    while (q < N && !(kind[q] === T_KW && first[q] === 1)) q++;
    return q;
  };
  /** Whether an opening quote with no closing quote (T_OPENQ) lies in tokens a .. b-1. */
  const openQuoteIn = (a: number, b: number): boolean => {
    for (let q = a; q < b; q++) if (kind[q] === T_OPENQ) return true;
    return false;
  };
  /** Skips an unsupported statement: up to and including the next ';', but not past a line-start keyword. */
  const skipStatement = (q: number): number => {
    q++;
    while (q < N) {
      if (kind[q] === T_KW && first[q] === 1) return q;
      if (isP(q, ";")) return q + 1;
      q++;
    }
    return q;
  };

  // ---- first pass: collect statements ----
  let version: string | null = null;
  let nodes: string[] = [];
  let sawNodes = false;
  const messages: RawMessage[] = [];
  const cm: Stmt[] = [];
  const baDef: Stmt[] = [];       // v = [object, name, type, ...enum values]
  const baDefDef: Stmt[] = [];    // v = [name, value]
  const ba: Stmt[] = [];          // v = [name, objKind, a, b, value]
  const valTable: Stmt[] = [];    // v = [name, n1, s1, n2, s2, ...]
  const val: Stmt[] = [];         // v = [id, signal, n1, s1, ...]
  const sigValType: Stmt[] = [];  // v = [id, signal, type]
  const sgMulVal: Stmt[] = [];    // v = [id, signal, selector, lo1, hi1, ...]
  const boTxBu: Stmt[] = [];      // v = [id, node...]

  const parseSignal = (): RawSignal => {
    const ln = line[p];
    kw("SG_");
    const name = take(T_WORD);
    let mux: string | null = null;
    if (kind[p] === T_WORD) mux = value[p++];
    punct(":");
    const startText = take(T_NUM); punct("|");
    const lengthText = take(T_NUM); punct("@");
    const orderText = take(T_NUM);
    if (!(isP(p, "+") || isP(p, "-"))) throw new Mismatch(p);
    const signText = value[p++];
    punct("("); const factorText = take(T_NUM); punct(","); const offsetText = take(T_NUM); punct(")");
    punct("["); const minText = take(T_NUM); punct("|"); const maxText = take(T_NUM); punct("]");
    const unit = take(T_STR);
    const receivers: string[] = [];
    // cantools requires at least one receiver; here none is accepted too.
    if (kind[p] === T_WORD) {
      receivers.push(value[p++]);
      while (isP(p, ",") && kind[p + 1] === T_WORD) { receivers.push(value[p + 1]); p += 2; }
    }
    return { name, mux, startText, lengthText, orderText, signText, factorText, offsetText, minText, maxText,
      unit, receivers, line: ln };
  };

  // Each handler parses one statement starting at p (a keyword) and leaves p after it.
  const handlers: Record<string, (ln: number) => void> = {
    VERSION: (ln) => {
      p++;
      const v = take(T_STR);
      if (version === null) version = v;
      else problem(ln, "repeated VERSION statement (the first one is used)");
    },
    NS_: () => {
      p++;
      punct(":");
      // AnyUntil(Sequence(Any(), ':')): skip until a token that is followed by ':' (normally "BS_ :").
      while (p < N && !isP(p + 1, ":")) p++;
    },
    BS_: () => {
      p++;
      punct(":");
    },
    BU_: (ln) => {
      p++;
      punct(":");
      const list: string[] = [];
      while (kind[p] === T_WORD) list.push(value[p++]);
      if (sawNodes) problem(ln, "repeated BU_ statement (the last one is used)");
      sawNodes = true;
      nodes = list;
    },
    BO_: (ln) => {
      p++;
      const idText = take(T_NUM);
      const name = take(T_WORD);
      punct(":");
      const lengthText = take(T_NUM);
      const sender = take(T_WORD);
      const msg: RawMessage = { idText, name, lengthText, sender, line: ln, signals: [], lostMux: false };
      messages.push(msg);
      while (isKw(p, "SG_")) {
        const at = p;
        try {
          const sig = parseSignal();
          // More text on the same line after the receivers is not part of the grammar: the line is bad, but the
          // message goes on with its next SG_ line. (A line that starts with something else ends the message and
          // is reported by the statement loop.)
          if (kind[p] !== T_KW && kind[p] !== T_EOF && first[p] !== 1) throw new Mismatch(p);
          msg.signals.push(sig);
        } catch (e) {
          if (!(e instanceof Mismatch)) throw e;
          const next = resync(at);
          problem(line[at], openQuoteIn(at, next) ? OPEN_QUOTE : "bad SG_ line");
          // Unknown what the line was; if its second token is a marker word ending in M, it was a multiplexor.
          if (!(kind[at + 2] === T_WORD && !value[at + 2].endsWith("M") && isP(at + 3, ":")) && !isP(at + 2, ":")) msg.lostMux = true;
          p = next;
        }
      }
    },
    CM_: (ln) => {
      p++;
      let v: string[];
      if (isKw(p, "SG_")) { p++; const id = take(T_NUM); const sig = take(T_WORD); v = ["SG_", id, sig, take(T_STR)]; }
      else if (isKw(p, "BO_")) { p++; const id = take(T_NUM); v = ["BO_", id, take(T_STR)]; }
      else if (isKw(p, "EV_")) { p++; const ev = take(T_WORD); v = ["EV_", ev, take(T_STR)]; }
      else if (isKw(p, "BU_")) { p++; const bu = take(T_WORD); v = ["BU_", bu, take(T_STR)]; }
      else v = ["", take(T_STR)];
      punct(";");
      cm.push({ line: ln, v });
    },
    BA_DEF_: (ln) => {
      p++;
      let obj = "";
      if (isKw(p, "SG_") || isKw(p, "BO_") || isKw(p, "EV_") || isKw(p, "BU_")) obj = value[p++];
      const name = take(T_STR);
      const type = take(T_WORD);
      const extra: string[] = [];
      if (kind[p] === T_STR) {
        extra.push(value[p++]);
        while (isP(p, ",") && kind[p + 1] === T_STR) { extra.push(value[p + 1]); p += 2; }
      } else {
        while (kind[p] === T_NUM) extra.push(value[p++]);
      }
      punct(";");
      baDef.push({ line: ln, v: [obj, name, type, ...extra] });
    },
    BA_DEF_DEF_: (ln) => {
      p++;
      const name = take(T_STR);
      if (kind[p] !== T_NUM && kind[p] !== T_STR) throw new Mismatch(p);
      const v = value[p++];
      punct(";");
      baDefDef.push({ line: ln, v: [name, v] });
    },
    BA_: (ln) => {
      p++;
      const name = take(T_STR);
      const objs: string[][] = [];
      for (;;) {
        if (isKw(p, "BO_") && kind[p + 1] === T_NUM) { objs.push(["BO_", value[p + 1], ""]); p += 2; }
        else if (isKw(p, "SG_") && kind[p + 1] === T_NUM && kind[p + 2] === T_WORD) {
          objs.push(["SG_", value[p + 1], value[p + 2]]); p += 3;
        } else if (isKw(p, "BU_") && kind[p + 1] === T_WORD) { objs.push(["BU_", value[p + 1], ""]); p += 2; }
        else if (isKw(p, "EV_") && kind[p + 1] === T_WORD) { objs.push(["EV_", value[p + 1], ""]); p += 2; }
        else break;
      }
      if (kind[p] !== T_NUM && kind[p] !== T_WORD && kind[p] !== T_STR) throw new Mismatch(p);
      const v = value[p++];
      punct(";");
      // cantools uses the first object when several are given.
      if (objs.length > 1) problem(ln, "BA_ with more than one object (only the first is used)");
      const o = objs[0] ?? ["", "", ""];
      ba.push({ line: ln, v: [name, o[0], o[1], o[2], v] });
    },
    BA_DEF_REL_: (ln) => {
      p++;
      if (isKw(p, "BU_SG_REL_") || isKw(p, "BU_BO_REL_") || isKw(p, "BU_EV_REL_")) p++;
      take(T_STR);
      take(T_WORD);
      if (kind[p] === T_STR) {
        p++;
        while (isP(p, ",") && kind[p + 1] === T_STR) p += 2;
      } else {
        while (kind[p] === T_NUM) p++;
      }
      punct(";");
      problem(ln, "not used: relation attribute");
    },
    BA_DEF_DEF_REL_: (ln) => {
      p++;
      take(T_STR);
      if (kind[p] !== T_NUM && kind[p] !== T_STR) throw new Mismatch(p);
      p++;
      punct(";");
      problem(ln, "not used: relation attribute");
    },
    BA_REL_: (ln) => {
      p++;
      take(T_STR);
      if (isKw(p, "BU_SG_REL_")) {
        p++; take(T_WORD); kw("SG_"); take(T_NUM); take(T_WORD);
      } else if (isKw(p, "BU_BO_REL_")) {
        p++; take(T_WORD); take(T_NUM);
      } else throw new Mismatch(p);
      if (kind[p] !== T_NUM && kind[p] !== T_STR) throw new Mismatch(p);
      p++;
      punct(";");
      problem(ln, "not used: relation attribute");
    },
    VAL_TABLE_: (ln) => {
      p++;
      const v = [take(T_WORD)];
      while (kind[p] === T_NUM && kind[p + 1] === T_STR) { v.push(value[p], value[p + 1]); p += 2; }
      punct(";");
      valTable.push({ line: ln, v });
    },
    VAL_: (ln) => {
      p++;
      let id: string | null = null;
      if (kind[p] === T_NUM) id = value[p++];
      const sig = take(T_WORD);
      const v = [id ?? "", sig];
      while (kind[p] === T_NUM && kind[p + 1] === T_STR) { v.push(value[p], value[p + 1]); p += 2; }
      punct(";");
      if (id === null) problem(ln, "not used: environment variable");
      else val.push({ line: ln, v });
    },
    SIG_VALTYPE_: (ln) => {
      p++;
      const id = take(T_NUM);
      const sig = take(T_WORD);
      if (isP(p, ":")) p++; // cantools requires the colon; here it may be left out.
      const t = take(T_NUM);
      punct(";");
      sigValType.push({ line: ln, v: [id, sig, t] });
    },
    SG_MUL_VAL_: (ln) => {
      p++;
      const v = [take(T_NUM), take(T_WORD), take(T_WORD)];
      v.push(take(T_NUM), take(T_NUM));
      while (isP(p, ",") && kind[p + 1] === T_NUM && kind[p + 2] === T_NUM) { v.push(value[p + 1], value[p + 2]); p += 3; }
      punct(";");
      sgMulVal.push({ line: ln, v });
    },
    BO_TX_BU_: (ln) => {
      p++;
      const v = [take(T_NUM)];
      punct(":");
      v.push(take(T_WORD));
      while (isP(p, ",") && kind[p + 1] === T_WORD) { v.push(value[p + 1]); p += 2; }
      punct(";");
      boTxBu.push({ line: ln, v });
    },
    SIG_GROUP_: (ln) => {
      p++;
      take(T_NUM); take(T_WORD); take(T_NUM);
      punct(":");
      while (kind[p] === T_WORD) p++;
      punct(";");
      problem(ln, "not used: signal group");
    },
    EV_: (ln) => {
      p++;
      take(T_WORD); punct(":"); take(T_NUM);
      punct("["); take(T_NUM); punct("|"); take(T_NUM); punct("]");
      take(T_STR); take(T_NUM); take(T_NUM); take(T_WORD);
      take(T_WORD);
      while (isP(p, ",") && kind[p + 1] === T_WORD) p += 2;
      punct(";");
      problem(ln, "not used: environment variable");
    },
    ENVVAR_DATA_: (ln) => {
      p++;
      take(T_WORD); punct(":"); take(T_NUM); punct(";");
      problem(ln, "not used: environment variable");
    },
  };

  let lastMessageUnreadable = false;
  while (p < N) {
    const at = p;
    const ln = line[p];
    if (kind[p] !== T_KW) {
      problem(ln, kind[p] === T_WORD ? "unknown keyword" : kind[p] === T_OPENQ ? OPEN_QUOTE : "unexpected text");
      p = resync(at);
      continue;
    }
    const k = value[p];
    if (k === "SG_") {
      problem(ln, lastMessageUnreadable ? "SG_ of an unreadable BO_ line" : "SG_ outside a message");
      p = resync(at);
      continue;
    }
    const h = handlers[k];
    if (h === undefined) {
      // Keywords cantools knows but has no grammar for (it refuses files that use them).
      problem(ln, `not used: ${k}`);
      p = skipStatement(at);
      continue;
    }
    try {
      h(ln);
      lastMessageUnreadable = false;
    } catch (e) {
      if (!(e instanceof Mismatch)) throw e;
      const next = resync(at);
      problem(ln, openQuoteIn(at, next) ? OPEN_QUOTE : k === "BO_" ? "bad BO_ line" : `bad ${k} statement`);
      if (k === "BO_") lastMessageUnreadable = true;
      p = next;
    }
  }

  // ---- second pass: build the database (cantools load_string, dbc_loader.py:1453-1511) ----

  // Attribute definitions and defaults (get_attribute_definitions_dict, dbc_loader.py:1339-1380).
  const attrDefs: Database["attrDefs"] = {};
  for (const s of baDef) {
    const [obj, name, type, ...extra] = s.v;
    const def: Database["attrDefs"][string] = { object: obj, type };
    if (type === "ENUM") def.enumValues = extra;
    // INT, HEX, FLOAT: "min max" as written (kept for the DBC writer; cantools reads the first two, dbc_loader.py:1362-1371).
    else if (extra.length >= 2) def.range = [extra[0], extra[1]];
    if (type !== "ENUM" && extra.length !== 0 && extra.length !== 2) {
      problem(s.line, extra.length === 1 ? "attribute range with one number (not used)" : "attribute range with more than two numbers (the first two are used)");
    }
    setKey(attrDefs, name, def);
  }
  /** Converts an attribute value as written to the definition's type, or returns undefined (and records why). */
  const convert = (def: Database["attrDefs"][string], text: string, ln: number, isIndex: boolean, what: string):
      string | number | undefined => {
    if (def.type === "INT" || def.type === "HEX" || (def.type === "ENUM" && isIndex)) {
      // An enum value written as its text instead of its index (cantools refuses this) is taken as it is.
      if (def.type === "ENUM" && !DECIMAL_RE.test(text) && (def.enumValues ?? []).includes(text)) return text;
      // cantools: int(Decimal(text)), which drops any fraction.
      if (!DECIMAL_RE.test(text)) { problem(ln, `bad ${what} value`); return undefined; }
      const n = Math.trunc(Number(text));
      if (n !== Number(text)) problem(ln, `${what} value with a fraction for a whole-number attribute (the fraction is dropped, as cantools does)`);
      if (def.type !== "ENUM") return n;
      const ev = def.enumValues ?? [];
      if (n < 0 || n >= ev.length) { problem(ln, "enum attribute value out of range"); return undefined; }
      return ev[n];
    }
    if (def.type === "FLOAT") {
      if (!DECIMAL_RE.test(text)) { problem(ln, `bad ${what} value`); return undefined; }
      return Number(text);
    }
    return text;
  };
  for (const s of baDefDef) {
    const [name, text] = s.v;
    if (!hasKey(attrDefs, name)) { problem(s.line, "default for an undefined attribute"); continue; }
    const def = attrDefs[name];
    // Enum defaults are written as the text (cantools keeps them unconverted).
    const v = convert(def, text, s.line, false, "attribute default");
    if (v === undefined) continue;
    // CANdb++ writes "" for an enum without a default; that is not reported.
    if (def.type === "ENUM" && v !== "" && !(def.enumValues ?? []).includes(String(v))) {
      problem(s.line, "enum default not in its list");
    }
    def.default = v;
  }

  // Messages.
  interface Built {
    msg: DbMessage; dbcId: number; pseudo: boolean; byName: Map<string, DbSignal[]>; explicit: Record<string, string | number>;
    /** Identifier too wide for its frame type: read (so later lines find it) but left out of the messages. */
    outOfRange: boolean;
  }
  const byId = new Map<number, Built[]>();
  const built: Built[] = [];
  const unassigned: DbSignal[] = [];
  const sigExplicit = new Map<DbSignal, Record<string, string | number>>();
  const lostMux = new Set<Built>();

  const toInt = (t: string): number | null => (INT_RE.test(t) ? Number(t) : null);

  for (const rm of messages) {
    const dbcId = toInt(rm.idText);
    const length = toInt(rm.lengthText);
    if (dbcId === null || dbcId < 0 || dbcId > 0xffffffff || length === null || length < 0) {
      problem(rm.line, "bad BO_ line");
      for (const rs of rm.signals) problem(rs.line, "SG_ of an unreadable BO_ line");
      continue;
    }
    const pseudo = rm.name === PSEUDO_MESSAGE;
    const ext = dbcId >= 0x80000000;
    const id = dbcId % 0x80000000;
    // cantools refuses such a file. Kept, it would be matched to another frame (the extra bits cut off), so it is
    // left out of the messages and reported.
    const outOfRange = !pseudo && (ext ? id > 0x1fffffff : id > 0x7ff);
    if (outOfRange) problem(rm.line, "identifier out of range: message not used");
    const msg: DbMessage = {
      id, ext, name: rm.name, length, sender: rm.sender === NO_NODE ? "" : rm.sender, signals: [], attrs: {},
      line: rm.line,
    };
    const b: Built = { msg, dbcId, pseudo, byName: new Map(), explicit: {}, outOfRange };
    const dup = byId.get(dbcId);
    if (dup) {
      if (!pseudo) problem(rm.line, "duplicate message identifier");
      dup.push(b);
    } else byId.set(dbcId, [b]);
    built.push(b);

    for (const rs of rm.signals) {
      const startBit = toInt(rs.startText);
      const len = toInt(rs.lengthText);
      const order = rs.orderText === "0" ? "motorola" : rs.orderText === "1" ? "intel" : null;
      let mux: DbSignal["mux"] | null = { selector: false, when: null };
      if (rs.mux !== null) {
        const m = /^(?:M|m(\d+)(M?))$/.exec(rs.mux);
        if (!m) mux = null;
        else if (m[1] === undefined) mux = { selector: true, when: null };
        else mux = { selector: m[2] === "M", when: Number(m[1]) };
      }
      if (startBit === null || len === null || len < 1 || order === null || mux === null) {
        problem(rs.line, "bad SG_ line");
        if (rs.mux !== null && rs.mux.endsWith("M")) rm.lostMux = true;
        continue;
      }
      // A multiplexor value must be exact as a number to be compared with the selector's raw value.
      if (mux.when !== null && !Number.isSafeInteger(mux.when)) {
        problem(rs.line, "multiplexor value above 2^53: signal not used");
        if (mux.selector) rm.lostMux = true;
        continue;
      }
      const sig: DbSignal = {
        name: rs.name, startBit, length: len, byteOrder: order, signed: rs.signText === "-", valueType: "int",
        factor: Number(rs.factorText), offset: Number(rs.offsetText), factorText: rs.factorText,
        offsetText: rs.offsetText, min: Number(rs.minText), max: Number(rs.maxText), unit: rs.unit,
        receivers: rs.receivers.length === 1 && rs.receivers[0] === NO_NODE ? [] : rs.receivers,
        mux, attrs: {}, line: rs.line,
      };
      if (!pseudo && startBit >= 0 && lastByteOf(startBit, len, order) >= length) {
        problem(rs.line, "signal outside the message length");
      }
      const same = b.byName.get(rs.name);
      if (same) { problem(rs.line, "duplicate signal name"); same.push(sig); }
      else b.byName.set(rs.name, [sig]);
      msg.signals.push(sig);
      sigExplicit.set(sig, {});
    }
    if (rm.lostMux) lostMux.add(b);
  }

  const findMessages = (idText: string): Built[] | undefined => {
    const id = toInt(idText);
    return id === null ? undefined : byId.get(id);
  };
  const findSignals = (idText: string, name: string): DbSignal[] | undefined => {
    const ms = findMessages(idText);
    if (!ms) return undefined;
    const out: DbSignal[] = [];
    for (const b of ms) { const s = b.byName.get(name); if (s) out.push(...s); }
    return out.length ? out : undefined;
  };

  // Comments (_load_comments, dbc_loader.py:453-492). Unqualified ones are joined, as cantools does.
  let dbComment: string | undefined;
  for (const s of cm) {
    const v = s.v;
    if (v[0] === "") dbComment = (dbComment ?? "") + v[1];
    else if (v[0] === "BO_") {
      const ms = findMessages(v[1]);
      if (!ms) problem(s.line, "CM_ for unknown message");
      else for (const b of ms) b.msg.comment = v[2];
    } else if (v[0] === "SG_") {
      const ss = findSignals(v[1], v[2]);
      if (!ss) problem(s.line, "CM_ for unknown signal");
      else for (const sig of ss) sig.comment = v[3];
    } else if (v[0] === "BU_") problem(s.line, "not used: node comment");
    else problem(s.line, "not used: environment variable");
  }

  // Attribute values (_load_attributes, dbc_loader.py:523-598).
  const dbExplicit: Record<string, string | number> = {};
  const nodeLong = new Map<string, string>();
  const nodeName = (n: string): string => nodeLong.get(n) ?? n;
  for (const s of ba) {
    const [name, obj, a, b2, text] = s.v;
    if (!hasKey(attrDefs, name)) { problem(s.line, "attribute not defined"); continue; }
    if (obj === "BU_") {
      // Node long names (SystemNodeLongSymbol) replace the short names, as in cantools _get_node_long_name
      // (dbc_loader.py:439-443). Other node attributes have no place in the Database.
      if (name === "SystemNodeLongSymbol") nodeLong.set(a, text);
      else problem(s.line, "not used: node attribute");
      continue;
    }
    if (obj === "EV_") { problem(s.line, "not used: environment variable"); continue; }
    let targets: Record<string, string | number>[];
    if (obj === "") targets = [dbExplicit];
    else if (obj === "BO_") {
      const ms = findMessages(a);
      if (!ms) { problem(s.line, "BA_ for unknown message"); continue; }
      targets = ms.map((m) => m.explicit);
    } else {
      const ss = findSignals(a, b2);
      if (!ss) { problem(s.line, "BA_ for unknown signal"); continue; }
      targets = ss.map((sig) => sigExplicit.get(sig)!);
    }
    const v = convert(attrDefs[name], text, s.line, true, "attribute");
    if (v === undefined) continue;
    for (const t of targets) setKey(t, name, v);
  }

  // Value tables (_load_value_tables, dbc_loader.py:653-672) and signal value descriptions (_load_choices, 715-740).
  const readPairs = (v: string[], from: number, ln: number): [string, string][] => {
    const m = new Map<string, string>();
    for (let i = from; i + 1 < v.length; i += 2) {
      if (!INT_RE.test(v[i])) { problem(ln, "value description with a non-integer value"); continue; }
      const key = BigInt(v[i]).toString();
      if (m.has(key)) problem(ln, "value description repeated for one value (the last one is used)");
      m.set(key, v[i + 1]);
    }
    return [...m];
  };
  const valueTables: Record<string, [string, string][]> = {};
  for (const s of valTable) setKey(valueTables, s.v[0], readPairs(s.v, 1, s.line));
  for (const s of val) {
    const pairs = readPairs(s.v, 2, s.line);
    const ss = findSignals(s.v[0], s.v[1]);
    if (!ss) { problem(s.line, "VAL_ for unknown signal"); continue; }
    if (pairs.length === 0) continue; // cantools ignores an empty VAL_
    for (const sig of ss) sig.values = pairs;
  }

  // Float signals (_load_signal_types, dbc_loader.py:760-776; FLOAT_SIGNAL_TYPES 159-166).
  for (const s of sigValType) {
    const ss = findSignals(s.v[0], s.v[1]);
    if (!ss) { problem(s.line, "SIG_VALTYPE_ for unknown signal"); continue; }
    const t = s.v[2];
    const vt = t === "1" ? "float32" : t === "2" ? "float64" : t === "0" ? "int" : null;
    if (vt === null) { problem(s.line, "unknown SIG_VALTYPE_ type"); continue; }
    for (const sig of ss) {
      sig.valueType = vt;
      if ((vt === "float32" && sig.length !== 32) || (vt === "float64" && sig.length !== 64)) {
        problem(s.line, "float signal with the wrong length");
      }
    }
  }

  // Extended multiplexing (_load_signal_multiplexer_values, dbc_loader.py:779-806).
  for (const s of sgMulVal) {
    const [idText, sigName, selName] = s.v;
    const ranges: [number, number][] = [];
    let bad = false;
    for (let i = 3; i + 1 < s.v.length; i += 2) {
      const lo = s.v[i];
      const hi = s.v[i + 1];
      // The upper bound is read as a NUMBER that starts with "-" ("0-5" is "0" then "-5").
      if (!INT_RE.test(lo) || !/^-\d+$/.test(hi)) { bad = true; break; }
      ranges.push([Number(lo), Number(hi.slice(1))]);
    }
    if (bad) { problem(s.line, "bad SG_MUL_VAL_ statement"); continue; }
    // Bounds must be exact as numbers to be compared with the selector's raw value.
    if (ranges.some(([a, z]) => !Number.isSafeInteger(a) || !Number.isSafeInteger(z))) {
      problem(s.line, "SG_MUL_VAL_ value above 2^53: not used");
      continue;
    }
    // A range that is upside down never matches; a signal cannot select itself (cantools ignores that line and
    // decodes the signal in every frame). Either way the line is not used, and the m<k> value decides instead.
    if (ranges.some(([a, z]) => a > z)) { problem(s.line, "SG_MUL_VAL_ range upside down: not used"); continue; }
    if (sigName === selName) { problem(s.line, "SG_MUL_VAL_ names the signal itself: not used"); continue; }
    const ss = findSignals(idText, sigName);
    if (!ss) { problem(s.line, "SG_MUL_VAL_ for unknown signal"); continue; }
    // The range is kept even when the multiplexor is unknown (its SG_ line may be damaged): the decoder then shows
    // the signal with no value and says why, instead of tying it to another multiplexor.
    if (!findSignals(idText, selName)) problem(s.line, "SG_MUL_VAL_ names an unknown multiplexor");
    let replaced = false;
    for (const sig of ss) {
      const list = sig.muxRanges ?? (sig.muxRanges = []);
      const at = list.findIndex((r) => r.selector === selName);
      if (at >= 0) { list[at] = { selector: selName, ranges }; replaced = true; }
      else list.push({ selector: selName, ranges });
    }
    if (replaced) problem(s.line, "SG_MUL_VAL_ repeated for one signal and multiplexor (the last one is used)");
  }

  // Extra senders (_load_message_senders, dbc_loader.py:742-757): kept as the attribute "BO_TX_BU_".
  for (const s of boTxBu) {
    const ms = findMessages(s.v[0]);
    if (!ms) { problem(s.line, "BO_TX_BU_ for unknown message"); continue; }
    for (const b of ms) {
      const prev = b.explicit["BO_TX_BU_"];
      const list = typeof prev === "string" && prev !== "" ? prev.split(",") : [];
      for (const n of s.v.slice(1)) if (!list.includes(nodeName(n))) list.push(nodeName(n));
      b.explicit["BO_TX_BU_"] = list.join(",");
    }
  }

  // Defaults, then explicit values (the contract wants attributes after defaults).
  const withDefaults = (object: string, explicit: Record<string, string | number>): Record<string, string | number> => {
    const out: Record<string, string | number> = {};
    for (const name of Object.keys(attrDefs)) {
      const d = attrDefs[name];
      if (d.object === object && d.default !== undefined) setKey(out, name, d.default);
    }
    for (const name of Object.keys(explicit)) setKey(out, name, explicit[name]);
    return out;
  };

  const vff = hasKey(attrDefs, "VFrameFormat") ? attrDefs["VFrameFormat"] : undefined;
  const cyc = hasKey(attrDefs, "GenMsgCycleTime") ? attrDefs["GenMsgCycleTime"] : undefined;
  const outMessages: DbMessage[] = [];
  // The file's own short name of each node that has a long name, so the DBC writer can write it again.
  const nodeShortNames: [string, string][] = nodes.filter((n) => nodeLong.has(n) && nodeLong.get(n) !== n).map((n) => [nodeLong.get(n)!, n]);
  nodes = nodes.map(nodeName);
  for (const b of built) {
    const msg = b.msg;
    msg.sender = nodeName(msg.sender);
    for (const sig of msg.signals) {
      sig.receivers = sig.receivers.map(nodeName);
      const ex = sigExplicit.get(sig)!;
      sig.attrs = withDefaults("SG_", ex);
      if (Object.keys(ex).length) sig.attrsInFile = Object.keys(ex);
      if (hasKey(ex, "SystemSignalLongSymbol")) sig.longName = String(ex["SystemSignalLongSymbol"]);
    }
    if (hasKey(b.explicit, "SystemMessageLongSymbol")) msg.longName = String(b.explicit["SystemMessageLongSymbol"]);
    if (b.pseudo) {
      unassigned.push(...msg.signals);
      if (Object.keys(b.explicit).length > 0 || msg.comment !== undefined) {
        problem(msg.line, `not used: attribute or comment of ${PSEUDO_MESSAGE}`);
      }
      continue;
    }
    msg.attrs = withDefaults("BO_", b.explicit);
    if (Object.keys(b.explicit).length) msg.attrsInFile = Object.keys(b.explicit);
    // Frame format (get_message_frame_format, dbc_loader.py:1169-1186; INT form 1060-1085).
    if (vff !== undefined && hasKey(msg.attrs, "VFrameFormat")) {
      const v = msg.attrs["VFrameFormat"];
      if (vff.type === "INT" && typeof v === "number") {
        if (v >= 0 && v < VFRAMEFORMAT_INT_CHOICES.length) msg.frameFormat = VFRAMEFORMAT_INT_CHOICES[v];
        else problem(msg.line, "VFrameFormat value out of range");
      } else if (typeof v === "string" && v !== "") msg.frameFormat = v;
    }
    // Cycle time (get_message_cycle_time, dbc_loader.py:1151-1166): 0 means none.
    if (cyc !== undefined && hasKey(msg.attrs, "GenMsgCycleTime")) {
      const v = msg.attrs["GenMsgCycleTime"];
      if (typeof v === "number" && v !== 0) msg.cycleTimeMs = v;
    }
    // m<k> signals need SG_MUL_VAL_ lines, or a message with exactly one multiplexor (M or m<k>M) other than
    // themselves (cantools dbc_loader.py:1242-1253). When SG_MUL_VAL_ lines decide, m<k> should be inside them.
    const selectors = msg.signals.filter((s) => s.mux.selector);
    let warned = false;
    for (const sig of msg.signals) {
      if (sig.mux.when === null) continue;
      if (sig.muxRanges === undefined) {
        if (!(selectors.length === 1 && selectors[0] !== sig)) problem(sig.line, "multiplexed signal without a multiplexor");
        else if (lostMux.has(b) && !warned) {
          // The single multiplexor left may not be the one the file meant.
          problem(msg.line, "an unreadable SG_ line may be a multiplexor: m<k> signals may follow the wrong one");
          warned = true;
        }
      } else if (!sig.muxRanges.some((r) => r.ranges.some(([a, z]) => sig.mux.when! >= a && sig.mux.when! <= z))) {
        problem(sig.line, "m<k> value outside its SG_MUL_VAL_ ranges");
      }
    }
    if (b.outOfRange) continue;
    outMessages.push(msg);
  }

  problems.sort((a, b) => a.line - b.line);
  if (extraProblems > 0) {
    problems.push({ line: 0, kind: "more problems not listed", text: `${extraProblems} more problems not listed` });
  }

  return {
    fileName,
    encoding: usedEncoding,
    version: version ?? "",
    nodes,
    messages: outMessages,
    unassigned,
    valueTables,
    attrDefs,
    attrs: withDefaults("", dbExplicit),
    ...(Object.keys(dbExplicit).length ? { attrsInFile: Object.keys(dbExplicit) } : {}),
    ...(nodeShortNames.length ? { nodeShortNames } : {}),
    ...(dbComment !== undefined ? { comment: dbComment } : {}),
    problems,
  };
}
