// DBC writer: turns a Database (dbtypes.ts) back into the text of a .dbc file, with a report of everything it could
// not write or had to change. Used for "Save as DBC": a DBC file the visitor opened, or the Database this tool reads
// from the visitor's own J1939 Digital Annex (annex.ts). The text is made here, in the page, from the visitor's file;
// nothing from SAE is part of this code.
//
// It follows the DBC writer of cantools (MIT licence), read at commit 0d07870c353312d8bbb9d7b0fc271c1e999ac286:
//   src/cantools/database/can/formats/dbc/dbc_writer.py: the file layout DBC_FMT (lines 34-90), names
//   (get_dbc_name 198-206, _make_unique_dbc_names 209-241, LongNamesConverter 181-195, make_*_names_unique 432-533),
//   the statements (_dump_value_tables 587-598, _dump_messages 625-678, _dump_senders 681-691, _dump_comments
//   694-742, _dump_signal_types 745-756, _dump_attribute_definitions 827-899, _dump_attribute_definition_defaults
//   926-944, _dump_attributes 1010-1221, _dump_choices 1254-1277, _dump_signal_mux_values 1349-1373), the attribute
//   definitions it adds (GenMsgCycleTime 150-156, SPN 172-178, System*LongSymbol 111-127; VFrameFormat from
//   dbc_loader.py:168-180), the default encoding cp1252 with "?" for characters it cannot hold
//   (src/cantools/database/__init__.py:57-64 and 256) and Windows line ends (__init__.py:227-229).
//   Parts of this file are a close port of that code (the layout, the name rules, the statement formats), so
//   cantools' copyright and permission notice apply to them:
//     Copyright (c) 2015-2019 Erik Moqvist
//     Licensed under the MIT License; the full licence text, as in cantools' LICENSE file at that commit, is in
//     tools/can-data-analysis/public/licenses/cantools-LICENSE.txt (served with the site at
//     /tools/can-data-analysis/licenses/cantools-LICENSE.txt and linked from the methods page).
//
// Where this writer departs from cantools, and why:
//  - Signals are written in the Database's order (the file's order), not sorted by start bit, so a file read and
//    written again keeps its order; the decoder lists signals in that order.
//  - A valid name that repeats another name in the same scope also gets a suffix (cantools keeps exact repeats), so
//    every comment, attribute and value table points at one item. The name before is kept as the long name.
//  - The name before any change is kept in the System*LongSymbol attribute (cantools keeps only the cleaned name
//    there); a name that is a DBC keyword ("BO_", "VERSION", ...) gets "_" in front, since a reader would take it
//    for the keyword.
//  - Attribute values equal to their definition's default are not written (the Database holds values after
//    defaults, so it cannot tell a value written in the file from one taken from the default; reading the file gives
//    the same values either way).
//  - The receivers of a signal follow the unit after one space (cantools writes two).
//  - Anything this file cannot hold is listed in a report: returned with the text and written as the first CM_
//    comment of the file.
//
// Pure module: no DOM, no I/O.

import type { Database, DbMessage, DbSignal } from "./dbtypes.ts";

export type DbcEncoding = "windows-1252" | "utf-8";

export interface DbcWriteOptions {
  /** Text encoding the bytes will be written in; only used to count characters it cannot hold. Default
   *  "windows-1252", as cantools writes DBC files (database/__init__.py:57-64). */
  encoding?: DbcEncoding;
  /** Write the report as the first CM_ comment of the file. Default true. */
  reportComment?: boolean;
  /** "annex": the Database was read from the visitor's J1939 Digital Annex (annex.ts); its problems are SPNs not
   *  decodable. Default "dbc". */
  source?: "dbc" | "annex";
}

/** One line of the report: what kind of item, how many, and what happened to them, in words. */
export interface ReportItem {
  /** The kind of item, as a plural heading: "Cycle times that are not a whole number of milliseconds". */
  what: string;
  count: number;
  /** What was done: "Not written: ...", "Written as ...". */
  outcome: string;
  /** Up to 5 examples. */
  examples: string[];
}

export interface DbcReport {
  messages: number;
  signals: number;
  /** Names changed to fit the DBC rules, with the name before (kept as a long-name attribute). */
  renamed: { kind: "message" | "signal" | "node" | "value table"; from: string; to: string }[];
  /** Things from the source that are not in the file, or are written differently. */
  notHeld: ReportItem[];
  /** Notes that are not losses (how something is written). */
  notes: string[];
}

export interface DbcWritten { text: string; report: DbcReport }

// ---------------------------------------------------------------------------------------------------------------
// Names

/** Every keyword of cantools' DBC tokeniser (dbc_loader.py:209-245); a name equal to one cannot be read as a name. */
const KEYWORDS = new Set([
  "BA_", "BA_DEF_", "BA_DEF_DEF_", "BA_DEF_DEF_REL_", "BA_DEF_REL_", "BA_DEF_SGTYPE_", "BA_REL_", "BA_SGTYPE_",
  "BO_", "BO_TX_BU_", "BS_", "BU_", "BU_BO_REL_", "BU_EV_REL_", "BU_SG_REL_", "CAT_", "CAT_DEF_", "CM_",
  "ENVVAR_DATA_", "EV_", "EV_DATA_", "FILTER", "NS_", "NS_DESC_", "SG_", "SG_MUL_VAL_", "SGTYPE_", "SGTYPE_VAL_",
  "SIG_GROUP_", "SIG_TYPE_REF_", "SIG_VALTYPE_", "SIGTYPE_VALTYPE_", "VAL_", "VAL_TABLE_", "VERSION",
]);

/** Longest name written; longer names are cut, the full name kept as a long-name attribute (dbc_writer.py:188). */
export const MAX_NAME = 32;

/**
 * cantools get_dbc_name (dbc_writer.py:198-206): every character other than ASCII letters, digits and "_" becomes
 * "_"; "_" goes in front of an empty name or one that starts with a digit. Here also in front of a DBC keyword.
 */
export function dbcName(name: string): string {
  let out = "";
  for (const ch of name) out += /^[A-Za-z0-9_]$/.test(ch) ? ch : "_";
  if (out === "" || /^[0-9]/.test(out) || KEYWORDS.has(out)) out = "_" + out;
  return out;
}

/**
 * Names for one scope (messages of the file; signals of one message; nodes; value tables), in order: cleaned
 * (dbcName), made unique with _2, _3, ... (dbc_writer.py:209-241: names already valid are kept first; here a valid
 * name that repeats one before it gets a suffix too), then cut to 32 characters, a clash of cut names getting
 * _0000, _0001, ... after 27 characters (LongNamesConverter, dbc_writer.py:181-195).
 */
export function dbcNames(names: string[]): string[] {
  const clean = names.map(dbcName);
  const used = new Set<string>();
  const uniq: (string | undefined)[] = new Array(names.length);
  names.forEach((n, i) => { if (n === clean[i] && !used.has(n)) { used.add(n); uniq[i] = n; } });
  names.forEach((_, i) => {
    if (uniq[i] !== undefined) return;
    let cand = clean[i];
    let k = 1;
    while (used.has(cand)) { k++; cand = `${clean[i]}_${k}`; }
    used.add(cand);
    uniq[i] = cand;
  });
  const u = uniq as string[];
  const toShort = new Map<string, string>();
  const shorts = new Set<string>();
  for (const long of [...new Set(u)].sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0))) {
    let s = long.slice(0, MAX_NAME);
    let index = -1;
    while (shorts.has(s)) { index++; s = `${s.slice(0, 27)}_${String(index).padStart(4, "0")}`; }
    toShort.set(long, s);
    shorts.add(s);
  }
  return u.map((n) => toShort.get(n)!);
}

// ---------------------------------------------------------------------------------------------------------------
// Numbers and texts

/** cantools' NUMBER token (dbc_loader.py:262): what a reader accepts as a number. */
const NUMBER_RE = /^[-+]?\d+\.?\d*([eE][-+]?\d+)?$/;

/**
 * A number as DBC text: JavaScript's shortest decimal that reads back as the same 64-bit number ("0.1", "1e-7",
 * "1e+21"), which NUMBER accepts. A whole number beyond 2^53 is written with all its digits, as the exact value held
 * ("18446744073709551616", not "18446744073709552000"), so readers that keep whole numbers exactly (cantools) read
 * the same number.
 */
function numText(x: number): string | null {
  if (!Number.isFinite(x)) return null;
  if (Object.is(x, -0)) return "0";
  if (Number.isInteger(x) && !Number.isSafeInteger(x) && Math.abs(x) < 1e21) return BigInt(x).toString();
  return String(x);
}

/** Whether a number may not be the one the source file wrote: a whole number beyond 2^53 is held rounded. */
const beyond53 = (x: number): boolean => Number.isFinite(x) && Math.abs(x) > Number.MAX_SAFE_INTEGER;

/** Text as written between quotes: " becomes \" (dbc_writer.py:583-584); the reader undoes only that. */
function quote(s: string): string {
  return `"${s.replace(/"/g, '\\"')}"`;
}

/** The Windows-1252 characters (from the platform's own decoder, the one dbc.ts reads with). */
let CP1252: Map<number, number> | null = null;
function cp1252Map(): Map<number, number> {
  if (CP1252) return CP1252;
  const all = new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i));
  CP1252 = new Map();
  for (let i = 0; i < 256; i++) CP1252.set(all.charCodeAt(i), i);
  return CP1252;
}

/**
 * The bytes of the file. Windows-1252: a character it has no byte for becomes "?" (cantools writes with
 * errors="replace", database/__init__.py:256). UTF-8: no byte order mark.
 */
export function encodeDbc(text: string, encoding: DbcEncoding = "windows-1252"): Uint8Array {
  if (encoding === "utf-8") return new TextEncoder().encode(text);
  const map = cp1252Map();
  const out: number[] = [];
  for (const ch of text) {
    const b = map.get(ch.codePointAt(0)!);
    out.push(b === undefined ? 0x3f : b);
  }
  return Uint8Array.from(out);
}

// ---------------------------------------------------------------------------------------------------------------
// Attribute definitions cantools adds when they are needed (dbc_writer.py:111-178; VFrameFormat dbc_loader.py:168-180)

type AttrDef = Database["attrDefs"][string];

const VFRAMEFORMAT_CHOICES = [
  "StandardCAN", "ExtendedCAN", "reserved", "J1939PG", "reserved", "reserved", "reserved", "reserved",
  "reserved", "reserved", "reserved", "reserved", "reserved", "reserved", "StandardCAN_FD", "ExtendedCAN_FD",
];
const KNOWN_DEFS: Record<string, AttrDef> = {
  GenMsgCycleTime: { object: "BO_", type: "INT", range: ["0", "65535"], default: 0 },
  SPN: { object: "SG_", type: "INT", range: ["0", "524287"], default: 0 },
  VFrameFormat: { object: "BO_", type: "ENUM", enumValues: VFRAMEFORMAT_CHOICES, default: "StandardCAN" },
  SystemSignalLongSymbol: { object: "SG_", type: "STRING", default: "" },
  SystemMessageLongSymbol: { object: "BO_", type: "STRING", default: "" },
  SystemNodeLongSymbol: { object: "BU_", type: "STRING", default: "" },
};

const LONG_ATTR = { message: "SystemMessageLongSymbol", signal: "SystemSignalLongSymbol", node: "SystemNodeLongSymbol" } as const;

/** Vector's pseudo-message for signals that are in no message, with the identifier CANdb++ gives it (0xC0000000). */
const PSEUDO_NAME = "VECTOR__INDEPENDENT_SIG_MSG";
const PSEUDO_ID = 0xc0000000;
const NO_NODE = "Vector__XXX";

/**
 * Problem kinds of dbc.ts that are warnings: the item is in the Database all the same, and is written as read.
 * Every other kind means a line or statement that is not in the Database.
 */
const KEPT_KINDS = new Set([
  "duplicate message identifier", "signal outside the message length", "duplicate signal name", "enum default not in its list",
  "float signal with the wrong length", "SG_MUL_VAL_ names an unknown multiplexor", "VFrameFormat value out of range",
  "multiplexed signal without a multiplexor", "an unreadable SG_ line may be a multiplexor: m<k> signals may follow the wrong one",
  "m<k> value outside its SG_MUL_VAL_ ranges", "unknown text encoding", "more problems not listed",
]);

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function has(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

// ---------------------------------------------------------------------------------------------------------------

/** Writes a Database as DBC text (lines end in CR LF, as cantools writes them). */
export function writeDbc(db: Database, opts: DbcWriteOptions = {}): string {
  return writeDbcReport(db, opts).text;
}

/** Writes a Database as DBC text and says what could not be written. */
export function writeDbcReport(db: Database, opts: DbcWriteOptions = {}): DbcWritten {
  const encoding = opts.encoding ?? "windows-1252";
  const source = opts.source ?? "dbc";
  const withReport = opts.reportComment ?? true;

  // ---- report bookkeeping
  const items = new Map<string, ReportItem>();
  const lose = (key: string, what: string, outcome: string, example: string): void => {
    let it = items.get(key);
    if (!it) { it = { what, count: 0, outcome, examples: [] }; items.set(key, it); }
    it.count++;
    if (it.examples.length < 5) it.examples.push(example);
  };
  const notes: string[] = [];
  const renamed: DbcReport["renamed"] = [];

  /** A text that is not a comment: a line break would make readers stop at the next line, so it becomes a space. */
  const flat = (s: string, where: string): string => {
    if (!/[\r\n]/.test(s)) return s;
    lose("linebreak", "Line breaks in a unit, value text or attribute text", "Written as spaces (only comments may run over lines).", where);
    return s.replace(/\r\n|\r|\n/g, " ");
  };
  /** A text the reader would run past: one that ends in a backslash ("\" then the closing quote reads as \"). */
  const safe = (s: string, where: string): string => {
    if (!/\\$/.test(s)) return s;
    lose("backslash", "Texts that end in a backslash", "Written with a space after the backslash, since \\\" before the closing quote would be read as a quote.", where);
    return s + " ";
  };
  const str = (s: string, where: string): string => quote(safe(flat(s, where), where));
  const comment = (s: string, where: string): string => quote(safe(s.replace(/\r\n|\r|\n/g, "\r\n"), where));

  // ---- names
  const nodeNames = [...new Set(db.nodes)];
  if (nodeNames.length < db.nodes.length) lose("dupnode", "Node names listed more than once", "Written once.", `${db.nodes.length - nodeNames.length} repeats`);
  for (const m of db.messages) {
    if (m.sender && !nodeNames.includes(m.sender)) nodeNames.push(m.sender);
    const tx = m.attrs["BO_TX_BU_"];
    if (typeof tx === "string" && tx) for (const n of tx.split(",")) if (!nodeNames.includes(n)) nodeNames.push(n);
    for (const s of m.signals) for (const r of s.receivers) if (!nodeNames.includes(r)) nodeNames.push(r);
  }
  for (const s of db.unassigned) for (const r of s.receivers) if (!nodeNames.includes(r)) nodeNames.push(r);
  const nodeNew = dbcNames(nodeNames);
  const nodeMap = new Map(nodeNames.map((n, i) => [n, nodeNew[i]]));
  const node = (n: string): string => nodeMap.get(n) ?? dbcName(n);
  nodeNames.forEach((n, i) => {
    if (nodeNew[i] === n) return;
    renamed.push({ kind: "node", from: n, to: nodeNew[i] });
    // A node's long name is a node attribute; a sender or receiver that is not in the node list has no place for it.
    if (!db.nodes.includes(n)) lose("nodelong", "Sender or receiver names that are not in the node list and had to change", "The name before is not kept.", `${n} -> ${nodeNew[i]}`);
  });

  const msgNew = dbcNames(db.messages.map((m) => m.name));
  const tableNames = Object.keys(db.valueTables);
  const tableNew = dbcNames(tableNames);
  tableNames.forEach((n, i) => { if (tableNew[i] !== n) renamed.push({ kind: "value table", from: n, to: tableNew[i] }); });

  interface Out { msg: DbMessage | null; id: number; name: string; signals: DbSignal[]; sigNames: string[]; sigMap: Map<string, string> }
  const outs: Out[] = db.messages.map((m, i) => {
    const sigNames = dbcNames(m.signals.map((s) => s.name));
    if (msgNew[i] !== m.name) renamed.push({ kind: "message", from: m.name, to: msgNew[i] });
    m.signals.forEach((s, k) => { if (sigNames[k] !== s.name) renamed.push({ kind: "signal", from: `${m.name}.${s.name}`, to: `${msgNew[i]}.${sigNames[k]}` }); });
    const sigMap = new Map<string, string>();
    m.signals.forEach((s, k) => { if (!sigMap.has(s.name)) sigMap.set(s.name, sigNames[k]); });
    return { msg: m, id: m.ext ? (m.id | 0x80000000) >>> 0 : m.id, name: msgNew[i], signals: m.signals, sigNames, sigMap };
  });
  if (db.unassigned.length) {
    const sigNames = dbcNames(db.unassigned.map((s) => s.name));
    db.unassigned.forEach((s, k) => { if (sigNames[k] !== s.name) renamed.push({ kind: "signal", from: `${PSEUDO_NAME}.${s.name}`, to: `${PSEUDO_NAME}.${sigNames[k]}` }); });
    const sigMap = new Map<string, string>();
    db.unassigned.forEach((s, k) => { if (!sigMap.has(s.name)) sigMap.set(s.name, sigNames[k]); });
    outs.push({ msg: null, id: PSEUDO_ID, name: PSEUDO_NAME, signals: db.unassigned, sigNames, sigMap });
    notes.push(`${db.unassigned.length} signal${db.unassigned.length === 1 ? "" : "s"} in no message: written in Vector's pseudo-message ${PSEUDO_NAME}.`);
  }

  // Identifiers used twice: written as they are.
  const seenId = new Map<number, string>();
  for (const o of outs) {
    if (!o.msg) continue;
    const prev = seenId.get(o.id);
    if (prev !== undefined) lose("dupid", "Messages with the same identifier as another message", "Both written; other programs may refuse the file or keep only one.", `${o.name} and ${prev} (${o.id})`);
    else seenId.set(o.id, o.name);
  }

  // ---- attribute definitions: the Database's own, then any this file needs
  const defs: Record<string, AttrDef> = {};
  const defOrder: string[] = [];
  const created = new Set<string>();
  for (const name of Object.keys(db.attrDefs)) { defs[name] = db.attrDefs[name]; defOrder.push(name); }
  const need = (name: string): AttrDef => {
    if (!has(defs, name)) {
      defs[name] = KNOWN_DEFS[name];
      defOrder.push(name);
      created.add(name);
    }
    return defs[name];
  };

  /** Attribute values to write per object, by kind; filled below, then checked against the definitions. */
  interface Obj { kind: "" | "BO_" | "SG_" | "BU_"; ref: string; where: string; attrs: [string, string | number][] }
  const objs: Obj[] = [];

  // Database attributes.
  objs.push({ kind: "", ref: "", where: "database", attrs: Object.entries(db.attrs) });

  // Nodes: only their long names (the Database holds no other node attributes).
  nodeNames.forEach((n, i) => {
    if (nodeNew[i] === n || !db.nodes.includes(n)) return;
    need(LONG_ATTR.node);
    objs.push({ kind: "BU_", ref: nodeNew[i], where: `node ${n}`, attrs: [[LONG_ATTR.node, n]] });
  });

  for (const o of outs) {
    const m = o.msg;
    if (m) {
      const attrs: [string, string | number][] = [];
      for (const [k, v] of Object.entries(m.attrs)) if (k !== "BO_TX_BU_" && k !== LONG_ATTR.message) attrs.push([k, v]);
      const long = m.longName ?? (o.name !== m.name ? m.name : undefined);
      if (long !== undefined) { need(LONG_ATTR.message); attrs.push([LONG_ATTR.message, long]); }
      if (m.cycleTimeMs !== undefined && !has(m.attrs, "GenMsgCycleTime")) {
        const c = m.cycleTimeMs;
        if (Number.isInteger(c) && c >= 0 && c <= 65535) { need("GenMsgCycleTime"); attrs.push(["GenMsgCycleTime", c]); }
        else lose("cycle", "Cycle times that are not a whole number of milliseconds from 0 to 65535", "Not written as GenMsgCycleTime, which is a whole number (cantools' definition INT 0 65535); a Digital Annex's rate text stays in TransmissionRate.", `${o.name}: ${c} ms`);
      }
      if (m.frameFormat !== undefined && !has(m.attrs, "VFrameFormat")) {
        need("VFrameFormat");
        attrs.push(["VFrameFormat", m.frameFormat]);
      }
      objs.push({ kind: "BO_", ref: String(o.id), where: o.name, attrs });
    }
    o.signals.forEach((s, k) => {
      const attrs: [string, string | number][] = [];
      for (const [a, v] of Object.entries(s.attrs)) if (a !== LONG_ATTR.signal) attrs.push([a, v]);
      const long = s.longName ?? (o.sigNames[k] !== s.name ? s.name : undefined);
      if (long !== undefined) { need(LONG_ATTR.signal); attrs.push([LONG_ATTR.signal, long]); }
      if (has(s.attrs, "SPN")) need("SPN");
      objs.push({ kind: "SG_", ref: `${o.id} ${o.sigNames[k]}`, where: `${o.name}.${o.sigNames[k]}`, attrs });
    });
  }

  // A definition this writer adds gets cantools' default only where the default means "none" (an empty long name,
  // cycle time 0) or where every object of its kind has its own value; otherwise readers would give the default
  // (VFrameFormat "StandardCAN", SPN 0) to objects the Database says nothing about.
  for (const name of created) {
    const d = defs[name];
    if (d.default === undefined || d.default === "" || name === "GenMsgCycleTime") continue;
    const all = objs.filter((ob) => ob.kind === d.object && (ob.kind !== "BO_" || ob.ref !== String(PSEUDO_ID)));
    if (!all.every((ob) => ob.attrs.some(([a]) => a === name))) {
      const { default: _, ...rest } = d;
      defs[name] = rest;
    }
  }

  // Attributes with no definition (a Digital Annex, or a Database made in code): a definition is made from the
  // values: STRING when any value is text, else INT when all are whole numbers, else FLOAT. No range is written
  // (none is known); a STRING definition gets the default "" (no text).
  const undefKind = new Map<string, Obj["kind"]>();
  const undefNum = new Map<string, boolean>();
  const undefInt = new Map<string, boolean>();
  for (const ob of objs) {
    for (const [a, v] of ob.attrs) {
      if (has(defs, a)) continue;
      if (!undefKind.has(a)) undefKind.set(a, ob.kind);
      undefNum.set(a, (undefNum.get(a) ?? true) && typeof v === "number");
      undefInt.set(a, (undefInt.get(a) ?? true) && typeof v === "number" && Number.isSafeInteger(v));
    }
  }
  for (const [a, kind] of undefKind) {
    const type = !undefNum.get(a) ? "STRING" : undefInt.get(a) ? "INT" : "FLOAT";
    defs[a] = type === "STRING" ? { object: kind, type, default: "" } : { object: kind, type };
    defOrder.push(a);
    created.add(a);
  }

  // ---- format each attribute value
  const BA: string[] = [];
  for (const ob of objs) {
    for (const [a, v] of ob.attrs) {
      const d = defs[a];
      if (d.object !== ob.kind && created.has(a)) {
        lose("attrkind", "Attribute values on a different kind of object than the attribute's first use (a DBC attribute belongs to one kind)", "Not written.", `${a} on ${ob.where}`);
        continue;
      }
      if (d.default !== undefined && v === d.default) continue;
      let val: string | null;
      if (d.type === "ENUM") {
        const i = typeof v === "number" ? v : (d.enumValues ?? []).indexOf(v);
        if (i < 0 || (typeof v === "number" && (!Number.isInteger(v) || v >= (d.enumValues ?? []).length))) {
          lose("enum", "Attribute values that are not in their definition's list", "Not written.", `${a} = ${v} on ${ob.where}`);
          continue;
        }
        val = String(i);
      } else if (d.type === "STRING") {
        val = str(String(v), `attribute ${a} on ${ob.where}`);
      } else {
        // INT, HEX, FLOAT (and any other type word): a number.
        val = typeof v === "number" ? numText(v) : NUMBER_RE.test(v) ? v : null;
        if (typeof v === "number" && beyond53(v)) lose("bigattr", "Attribute values beyond 2^53", "Written as the value held (64-bit floating point), which may differ from the source in the last digits.", `${a} on ${ob.where}`);
        if (val === null) {
          lose("attrnum", "Attribute values that are not numbers for a number attribute", "Not written.", `${a} = ${v} on ${ob.where}`);
          continue;
        }
      }
      if (typeof v === "number" && created.has(a) && d.type === "STRING") {
        lose("attrmix", "Attributes with both numbers and text as values", "Written as text (STRING).", `${a} = ${v} on ${ob.where}`);
      }
      const q = quote(a);
      BA.push(ob.kind === "" ? `BA_ ${q} ${val};` : `BA_ ${q} ${ob.kind} ${ob.ref} ${val};`);
    }
  }

  // ---- definitions and defaults (dbc_writer.py:887-899, 926-944)
  const BA_DEF: string[] = [];
  const BA_DEF_DEF: string[] = [];
  for (const name of defOrder) {
    const d = defs[name];
    const kind = d.object ? `${d.object} ` : "";
    const q = quote(name);
    if (d.type === "ENUM") {
      BA_DEF.push(`BA_DEF_ ${kind} ${q} ENUM  ${(d.enumValues ?? []).map((c) => str(c, `attribute ${name}`)).join(",")};`);
    } else if (d.type === "STRING") {
      BA_DEF.push(`BA_DEF_ ${kind} ${q} STRING ;`);
    } else {
      const r = d.range && NUMBER_RE.test(d.range[0]) && NUMBER_RE.test(d.range[1]) ? ` ${d.range[0]} ${d.range[1]}` : "";
      BA_DEF.push(`BA_DEF_ ${kind} ${q} ${dbcName(d.type)}${r};`);
    }
    if (d.default !== undefined) {
      if (d.type === "STRING" || d.type === "ENUM") BA_DEF_DEF.push(`BA_DEF_DEF_  ${q} ${str(String(d.default), `default of ${name}`)};`);
      else {
        const t = typeof d.default === "number" ? numText(d.default) : NUMBER_RE.test(d.default) ? d.default : null;
        if (t === null) lose("defdef", "Attribute defaults that are not numbers for a number attribute", "Not written.", `${name}: ${d.default}`);
        else BA_DEF_DEF.push(`BA_DEF_DEF_  ${q} ${t};`);
      }
    }
  }

  // ---- messages and signals (dbc_writer.py:625-678)
  const muxText = (s: DbSignal): string => {
    if (s.mux.when !== null) return ` m${s.mux.when}${s.mux.selector ? "M" : ""}`;
    return s.mux.selector ? " M" : "";
  };
  const BO: string[] = [];
  const CM: string[] = [];
  const VAL: string[] = [];
  const SIGTYPE: string[] = [];
  const MULVAL: string[] = [];
  const TXBU: string[] = [];
  let nSignals = 0;
  for (const o of outs) {
    const m = o.msg;
    const lines = [`BO_ ${o.id} ${o.name}: ${m ? m.length : 0} ${m && m.sender ? node(m.sender) : NO_NODE}`];
    // Comments: the message's, then its signals' (dbc_writer.py:716-733).
    if (m && m.comment !== undefined) CM.push(`CM_ BO_ ${o.id} ${comment(m.comment, `comment of ${o.name}`)};`);
    o.signals.forEach((s, k) => {
      const where = `${o.name}.${o.sigNames[k]}`;
      const factor = NUMBER_RE.test(s.factorText) ? s.factorText : numText(s.factor);
      const offset = NUMBER_RE.test(s.offsetText) ? s.offsetText : numText(s.offset);
      if (factor === null || offset === null) {
        lose("scale", "Signals whose factor or offset is not a finite number", "Not written.", where);
        return;
      }
      if (source === "dbc" && (beyond53(s.min) || beyond53(s.max))) {
        lose("big", "Signal ranges beyond 2^53", "This tool holds numbers as 64-bit floating point, so they are written as the value held, which may differ from the source in the last digits.", where);
      }
      let min = numText(s.min), max = numText(s.max);
      if (min === null || max === null) {
        lose("range", "Signal ranges that are not finite numbers", "Written as [0|0], which readers take as no range given (cantools dbc_loader.py:963-973).", where);
        min = max = "0";
      }
      if (o.msg) nSignals++;
      const rx = s.receivers.length ? s.receivers.map(node).join(",") : NO_NODE;
      lines.push(` SG_ ${o.sigNames[k]}${muxText(s)} : ${s.startBit}|${s.length}@${s.byteOrder === "intel" ? 1 : 0}${s.signed ? "-" : "+"} (${factor},${offset}) [${min}|${max}] ${str(s.unit, `unit of ${where}`)} ${rx}`);
      if (s.comment !== undefined) CM.push(`CM_ SG_ ${o.id} ${o.sigNames[k]} ${comment(s.comment, `comment of ${where}`)};`);
      if (s.values && s.values.length) VAL.push(`VAL_ ${o.id} ${o.sigNames[k]} ${s.values.map(([v, t]) => `${v} ${str(t, `value text of ${where}`)}`).join(" ")} ;`);
      if (s.valueType !== "int") SIGTYPE.push(`SIG_VALTYPE_ ${o.id} ${o.sigNames[k]} : ${s.valueType === "float32" ? 1 : 2};`);
      for (const r of s.muxRanges ?? []) {
        MULVAL.push(`SG_MUL_VAL_ ${o.id} ${o.sigNames[k]} ${o.sigMap.get(r.selector) ?? dbcName(r.selector)} ${r.ranges.map(([a, b]) => `${a}-${b}`).join(", ")};`);
      }
    });
    BO.push(lines.join("\r\n"));
    if (m) {
      const tx = m.attrs["BO_TX_BU_"];
      if (typeof tx === "string" && tx) TXBU.push(`BO_TX_BU_ ${o.id} : ${tx.split(",").map(node).join(",")};`);
    }
  }

  // ---- value tables (dbc_writer.py:587-598)
  const VALTABLE = tableNames.map((n, i) => `VAL_TABLE_ ${tableNew[i]} ${db.valueTables[n].map(([v, t]) => `${v} ${str(t, `value table ${n}`)}`).join(" ")} ;`);

  // ---- what the Database does not hold, from the source's own list of problems
  const probKinds = new Map<string, { count: number; examples: string[] }>();
  for (const p of db.problems) {
    let e = probKinds.get(p.kind);
    if (!e) { e = { count: 0, examples: [] }; probKinds.set(p.kind, e); }
    e.count++;
    if (e.examples.length < 3) e.examples.push(`${source === "annex" ? "row" : "line"} ${p.line}: ${p.text}`);
  }
  const fromSource: ReportItem[] = [];
  for (const [kind, e] of probKinds) {
    if (source === "dbc" && KEPT_KINDS.has(kind)) {
      notes.push(`${plural(e.count, "warning")} from reading the source (${kind}): written as read.`);
      continue;
    }
    fromSource.push({
      what: source === "annex"
        ? `Rows or SPNs of the Digital Annex this tool does not decode (${kind})`
        : kind.startsWith("not used:")
          ? `Statements of the source file this tool does not keep (${kind.slice(9).trim()})`
          : `Lines of the source file the reader could not use (${kind})`,
      count: e.count,
      outcome: "Not in this file.",
      examples: e.examples,
    });
  }

  if (source === "annex") {
    const noRange = db.messages.reduce((n, m) => n + m.signals.filter((s) => s.min === 0 && s.max === 0).length, 0);
    if (noRange) notes.push(`${noRange} signal${noRange === 1 ? "" : "s"} whose data range could not be read exactly: written as [0|0], which cantools also writes when a range is not known and reads back as no range (dbc_writer.py:601-622, dbc_loader.py:963-973). The sheet's text is kept in the DataRange attribute.`);
    notes.push("Identifiers are the PGN with priority 0 and source address 0xFE as placeholders, as this tool reads the Digital Annex; every message is marked J1939PG (VFrameFormat), so tools that match J1939 messages by PGN do not use them.");
  }

  // Characters the chosen encoding cannot hold (counted on the text without the report, which is plain ASCII).
  const body = [VALTABLE, BO, TXBU, CM, BA_DEF, BA_DEF_DEF, BA, VAL, SIGTYPE, MULVAL, nodeNew, [db.version, db.comment ?? ""]].flat().join("\n");
  if (encoding === "windows-1252") {
    const map = cp1252Map();
    let bad = 0;
    const ex = new Set<string>();
    for (const ch of body) if (!map.has(ch.codePointAt(0)!)) { bad++; if (ex.size < 5) ex.add(`U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")} ${ch}`); }
    if (bad) items.set("cp1252", { what: "Characters that Windows-1252 cannot hold", count: bad, outcome: "Written as \"?\" (choose UTF-8 to keep them).", examples: [...ex] });
  }

  const notHeld = [...fromSource, ...items.values()];
  const report: DbcReport = { messages: db.messages.length, signals: nSignals, renamed, notHeld, notes };

  const cmTop: string[] = [];
  if (withReport) cmTop.push(`CM_ ${comment(reportText(db, report, source), "report")};`);
  if (db.comment !== undefined) cmTop.push(`CM_ ${comment(db.comment, "database comment")};`);

  // Layout of cantools DBC_FMT (dbc_writer.py:34-90).
  const NS = ["NS_DESC_", "CM_", "BA_DEF_", "BA_", "VAL_", "CAT_DEF_", "CAT_", "FILTER", "BA_DEF_DEF_", "EV_DATA_",
    "ENVVAR_DATA_", "SGTYPE_", "SGTYPE_VAL_", "BA_DEF_SGTYPE_", "BA_SGTYPE_", "SIG_TYPE_REF_", "VAL_TABLE_", "SIG_GROUP_",
    "SIG_VALTYPE_", "SIGTYPE_VALTYPE_", "BO_TX_BU_", "BA_DEF_REL_", "BA_REL_", "BA_DEF_DEF_REL_", "BU_SG_REL_",
    "BU_EV_REL_", "BU_BO_REL_", "SG_MUL_VAL_"];
  const N = "\r\n";
  const text =
    `VERSION ${str(db.version, "version")}${N}${N}${N}` +
    `NS_ : ${N}${NS.map((k) => `\t${k}${N}`).join("")}${N}` +
    `BS_:${N}${N}` +
    `BU_: ${nodeNames.filter((n) => db.nodes.includes(n)).map(node).join(" ")}${N}` +
    [...VALTABLE, ""].join(N) + `${N}${N}` +
    BO.join(N + N) + `${N}${N}` +
    TXBU.join(N) + `${N}` +
    `${N}${N}` +
    [...cmTop, ...CM].join(N) + `${N}` +
    BA_DEF.join(N) + `${N}` +
    BA_DEF_DEF.join(N) + `${N}` +
    BA.join(N) + `${N}` +
    VAL.join(N) + `${N}` +
    SIGTYPE.join(N) + `${N}` +
    `${N}` +
    MULVAL.join(N) + `${N}`;
  return { text, report };
}

/** The report in words, as written in the file's first CM_ comment and shown with the download. Plain ASCII. */
export function reportText(db: Database, r: DbcReport, source: "dbc" | "annex"): string {
  const L: string[] = [];
  L.push(`Written by the CAN data analysis tool of halfbakedtools.com from ${asciiOnly(db.fileName)}.`);
  if (source === "annex") {
    L.push("This file holds content from your own copy of the SAE J1939 Digital Annex; it is covered by your SAE licence terms.");
  }
  L.push(`Messages: ${r.messages}. Signals: ${r.signals}.`);
  if (r.renamed.length) {
    L.push(`Names changed to fit DBC names (ASCII letters, digits and _, not starting with a digit, at most ${MAX_NAME} characters, unique): ${r.renamed.length}. The name before is kept in the attributes SystemMessageLongSymbol, SystemSignalLongSymbol and SystemNodeLongSymbol (value tables have no such attribute).`);
  }
  if (r.notHeld.length) {
    L.push("Not in this file, or written differently:");
    for (const it of r.notHeld) L.push(`- ${it.what}: ${it.count}. ${it.outcome}`);
  } else L.push("Everything the tool read is in this file.");
  for (const n of r.notes) L.push(n);
  return asciiOnly(L.join("\n")) + "\n";
}

/** Characters outside ASCII become "?" so the report reads the same in any encoding. */
function asciiOnly(s: string): string {
  let out = "";
  for (const ch of s) out += ch.codePointAt(0)! < 0x80 ? ch : "?";
  return out;
}
