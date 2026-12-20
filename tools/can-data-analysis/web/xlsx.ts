// A small reader for Excel workbooks (.xlsx, Office Open XML), enough to read the cells of one sheet. Used for the
// user's own copy of the SAE J1939 Digital Annex (annex.ts). Pure code: runs in a Web Worker (no DOMParser there),
// so the XML is read by the small scanner below.
//
// Where the facts come from. ECMA-376 (Office Open XML) is the standard, but its site could not be reached from the
// build machine on 20 Dec 2026, so nothing here was checked against its text ("Not yet checked" against ECMA-376).
// The facts were read in openpyxl 3.1.5 (MIT; sdist from PyPI, files named below), the reader pretty_j1939 itself uses
// to read the Digital Annex, and checked against workbooks openpyxl writes (see /tmp/work/verify-annex.md):
//  - The workbook part is the target of the package relationship of type .../officeDocument in _rels/.rels, normally
//    xl/workbook.xml (openpyxl finds it through [Content_Types].xml, reader/excel.py:99-112; both name the same part).
//  - Sheets: <sheet name=... sheetId=... r:id=...> in the workbook part; r:id names a <Relationship Id Target> in the
//    part's relationships file, <folder>/_rels/<file>.rels (packaging/relationship.py:94-103). A Target that starts
//    with "/" is from the package root; otherwise it is relative to the workbook part's folder (relationship.py:
//    106-130). reader/workbook.py:73-86.
//  - Shared strings (xl/sharedStrings.xml): one <si> per string; its text is the <t> directly inside it plus the <t>
//    of each rich-text run <r>; phonetic runs <rPh> are not part of the text (cell/text.py:146-184). openpyxl then
//    removes "x005F_" (reader/strings.py:19), which turns the escaped underscore "_x005F_" into "_"; other _xHHHH_
//    escapes are left as written, so they are left here too (annex.ts cleans them as pretty_j1939 does).
//  - Rows: <row r="n"> (1-based); a row with no r follows the previous one (worksheet/_reader.py:282-304).
//  - Cells: <c r="B3" t=...>; with no r the cell follows the previous one in the row (_reader.py:201-206). Column
//    letters are base 26, A = 1 (utils/cell.py:115-140, 206-215). Types (_reader.py:189-244): t absent or "n" =
//    number in <v> (a whole number when the text has no ".", "e" or "E", _reader.py:80-84); "s" = index into the
//    shared strings; "b" = boolean ("0"/"1"); "str" = text result of a formula; "inlineStr" = text in <is> (same
//    rule as <si>); "e" = error text such as "#N/A"; "d" = ISO 8601 date text. A formula's <f> is ignored and its
//    stored result <v> used, as openpyxl does with data_only=True (the way pretty_j1939 opens the file). A cell with
//    no <v>, or an empty <v/> in a number cell (openpyxl writes <v /> for a formula with no stored result), is empty;
//    forEachRow counts the formula cells read as empty this way. Number formats (dates shown from serial numbers) are not read: numbers stay numbers.
//  - XML: entities &amp; &lt; &gt; &quot; &apos; and character references; line ends CR LF and CR read as LF
//    (XML 1.0, section 2.11); CDATA sections; comments and processing instructions skipped. Namespace prefixes are
//    ignored (local names are matched).
// Old binary workbooks (.xls, a Compound File starting D0 CF 11 E0 A1 B1 1A E1) are not read: the message asks for
// .xlsx.

import { unzipSync } from "fflate";

/** One cell. `raw` keeps a number exactly as written in the file, so callers can tell 4 from 4.0. */
export type XCell =
  | null
  | { t: "n"; v: number; raw: string }
  | { t: "s"; v: string }
  | { t: "b"; v: boolean }
  | { t: "e"; v: string }
  | { t: "d"; v: string };

export interface XlsxBook {
  /** Sheet names in workbook order. */
  sheets: string[];
  /**
   * Calls `onRow` for every row that has at least one element in the file, in file order, with the 1-based row
   * number and its cells (index 0 = column A; missing cells are null). Return false from onRow to stop early.
   * Returns how many formula cells were met that hold no stored result (read as empty cells), up to where it stopped.
   */
  forEachRow(sheet: string, onRow: (row: number, cells: XCell[]) => boolean | void): { formulasWithoutResult: number };
}

export class XlsxError extends Error {}

const MAX_PART = 400 * 1024 * 1024; // largest XML part read (bytes, unpacked): far above any Digital Annex sheet

const CFB_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];

// ---------------------------------------------------------------------------------------------------------------
// XML scanner

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Replaces entities and character references. Unknown entities are kept as written. */
export function xmlUnescape(s: string): string {
  if (s.indexOf("&") < 0) return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);/g, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return ENT[e] ?? m;
  });
}

function localName(qname: string): string {
  const k = qname.indexOf(":");
  return k < 0 ? qname : qname.slice(k + 1);
}

export interface XmlHandler {
  open(name: string, attrs: Record<string, string>, selfClosing: boolean): void;
  close(name: string): void;
  /** Text between tags, unescaped. Only called when wantText() is true at that point. */
  text(s: string): void;
  wantText(): boolean;
}

/** Scans XML text and calls the handler. Element and attribute names are given as local names (prefix removed). */
export function scanXml(xml: string, h: XmlHandler): void {
  const n = xml.length;
  let i = 0;
  while (i < n) {
    const lt = xml.indexOf("<", i);
    const end = lt < 0 ? n : lt;
    if (end > i && h.wantText()) h.text(xmlUnescape(xml.slice(i, end)));
    if (lt < 0) break;
    const c = xml.charCodeAt(lt + 1);
    if (c === 0x3f /* ? */) {
      const e = xml.indexOf("?>", lt + 2);
      if (e < 0) throw new XlsxError("XML: unfinished processing instruction");
      i = e + 2;
    } else if (c === 0x21 /* ! */) {
      if (xml.startsWith("<!--", lt)) {
        const e = xml.indexOf("-->", lt + 4);
        if (e < 0) throw new XlsxError("XML: unfinished comment");
        i = e + 3;
      } else if (xml.startsWith("<![CDATA[", lt)) {
        const e = xml.indexOf("]]>", lt + 9);
        if (e < 0) throw new XlsxError("XML: unfinished CDATA section");
        if (h.wantText()) h.text(xml.slice(lt + 9, e));
        i = e + 3;
      } else {
        const e = xml.indexOf(">", lt + 2);
        if (e < 0) throw new XlsxError("XML: unfinished declaration");
        i = e + 1;
      }
    } else if (c === 0x2f /* / */) {
      const e = xml.indexOf(">", lt + 2);
      if (e < 0) throw new XlsxError("XML: unfinished end tag");
      h.close(localName(xml.slice(lt + 2, e).trim()));
      i = e + 1;
    } else {
      // Start tag: name, attributes (values may hold ">"), then ">" or "/>".
      let j = lt + 1;
      while (j < n) {
        const d = xml.charCodeAt(j);
        if (d === 0x20 || d === 0x09 || d === 0x0a || d === 0x0d || d === 0x3e || d === 0x2f) break;
        j++;
      }
      const name = localName(xml.slice(lt + 1, j));
      const attrs: Record<string, string> = {};
      let self = false;
      for (;;) {
        while (j < n) {
          const d = xml.charCodeAt(j);
          if (d !== 0x20 && d !== 0x09 && d !== 0x0a && d !== 0x0d) break;
          j++;
        }
        if (j >= n) throw new XlsxError("XML: unfinished start tag");
        const d = xml.charCodeAt(j);
        if (d === 0x3e) { j++; break; }
        if (d === 0x2f) {
          if (xml.charCodeAt(j + 1) !== 0x3e) throw new XlsxError("XML: bad start tag");
          self = true; j += 2; break;
        }
        const eq = xml.indexOf("=", j);
        if (eq < 0) throw new XlsxError("XML: bad attribute");
        const an = localName(xml.slice(j, eq).trim());
        let q = eq + 1;
        while (q < n && (xml[q] === " " || xml[q] === "\t" || xml[q] === "\n" || xml[q] === "\r")) q++;
        const quote = xml[q];
        if (quote !== '"' && quote !== "'") throw new XlsxError("XML: attribute value not quoted");
        const qe = xml.indexOf(quote, q + 1);
        if (qe < 0) throw new XlsxError("XML: unfinished attribute value");
        // Attribute-value normalisation (XML 1.0, 3.3.3): tab and line end read as a space.
        attrs[an] = xmlUnescape(xml.slice(q + 1, qe).replace(/[\t\n]/g, " "));
        j = qe + 1;
      }
      h.open(name, attrs, self);
      if (self) h.close(name);
      i = j;
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Package

function decodeXml(bytes: Uint8Array): string {
  // OOXML parts are UTF-8 or UTF-16 (byte order mark). Line ends normalised to LF (XML 1.0, section 2.11).
  let enc = "utf-8";
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) enc = "utf-16le";
  else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) enc = "utf-16be";
  const s = new TextDecoder(enc).decode(bytes);
  return s.indexOf("\r") < 0 ? s : s.replace(/\r\n?/g, "\n");
}

function dirOf(path: string): string {
  const k = path.lastIndexOf("/");
  return k < 0 ? "" : path.slice(0, k);
}

function normPath(p: string): string {
  const out: string[] = [];
  for (const seg of p.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") out.pop(); else out.push(seg);
  }
  return out.join("/");
}

/** Relationships of a part: Id -> { target (resolved to a package path), type }. */
function readRels(xml: string, partPath: string): Map<string, { target: string; type: string }> {
  const rels = new Map<string, { target: string; type: string }>();
  scanXml(xml, {
    open(name, a) {
      if (name !== "Relationship" || a.Id === undefined || a.Target === undefined) return;
      if (a.TargetMode === "External") return;
      const t = a.Target.startsWith("/") ? normPath(a.Target) : normPath(dirOf(partPath) + "/" + a.Target);
      rels.set(a.Id, { target: t, type: a.Type ?? "" });
    },
    close() {}, text() {}, wantText: () => false,
  });
  return rels;
}

function relsPathOf(part: string): string {
  const d = dirOf(part);
  const f = part.slice(d.length ? d.length + 1 : 0);
  return (d ? d + "/" : "") + "_rels/" + f + ".rels";
}

/** Reads the text of <si> or <is>: the <t> directly inside, plus the <t> of each <r>; never <rPh>. */
class RichTextCollector {
  depthInRPh = 0;
  inT = false;
  parts: string[] = [];
  open(name: string): void {
    if (name === "rPh") this.depthInRPh++;
    else if (name === "t" && this.depthInRPh === 0) this.inT = true;
  }
  close(name: string): void {
    if (name === "rPh") this.depthInRPh--;
    else if (name === "t") this.inT = false;
  }
  take(): string { const s = this.parts.join(""); this.parts = []; return s; }
}

function readSharedStrings(xml: string): string[] {
  const out: string[] = [];
  const rt = new RichTextCollector();
  let inSi = false;
  scanXml(xml, {
    open(name) {
      if (name === "si") { inSi = true; rt.take(); }
      else if (inSi) rt.open(name);
    },
    close(name) {
      if (name === "si") { out.push(rt.take().replace(/x005F_/g, "")); inSi = false; }
      else if (inSi) rt.close(name);
    },
    text(s) { rt.parts.push(s); },
    wantText: () => inSi && rt.inT,
  });
  return out;
}

/** "AB12" -> column index (0-based), or -1 when the reference has no letters. */
export function colIndex(ref: string): number {
  let c = 0;
  let k = 0;
  for (; k < ref.length; k++) {
    const d = ref.charCodeAt(k);
    const u = d >= 0x61 && d <= 0x7a ? d - 32 : d;
    if (u < 0x41 || u > 0x5a) break;
    c = c * 26 + (u - 0x40);
  }
  return k === 0 ? -1 : c - 1;
}

export function openXlsx(bytes: Uint8Array): XlsxBook {
  if (bytes.length >= 8 && CFB_MAGIC.every((b, k) => bytes[k] === b)) {
    throw new XlsxError("This is an old-style Excel file (.xls). Save it as .xlsx in Excel first, then open that.");
  }
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new XlsxError("This is not an Excel workbook (.xlsx): it is not a zip package.");
  }
  const names: string[] = [];
  const readParts = (want: (name: string) => boolean): Record<string, Uint8Array> => {
    try {
      return unzipSync(bytes, {
        filter: (f) => {
          if (!want(f.name)) return false;
          if (f.originalSize > MAX_PART) throw new XlsxError(`Part ${f.name} is too large to read (${f.originalSize} bytes).`);
          return true;
        },
      });
    } catch (e) {
      if (e instanceof XlsxError) throw e;
      throw new XlsxError(`The workbook could not be unpacked: ${(e as Error).message}`);
    }
  };
  // First pass: list the names and read the small parts that describe the workbook.
  const small = readParts((nm) => { names.push(nm); return nm === "_rels/.rels"; });
  let wbPath = "xl/workbook.xml";
  if (small["_rels/.rels"]) {
    for (const r of readRels(decodeXml(small["_rels/.rels"]), "").values()) {
      if (r.type.endsWith("/officeDocument")) { wbPath = r.target; break; }
    }
  }
  const wbRels = relsPathOf(wbPath);
  const meta = readParts((nm) => nm === wbPath || nm === wbRels);
  if (!meta[wbPath]) throw new XlsxError("This is not an Excel workbook (.xlsx): the workbook part is missing.");
  const rels = meta[wbRels] ? readRels(decodeXml(meta[wbRels]), wbPath) : new Map();
  const sheetList: { name: string; path: string | null }[] = [];
  let sstPath: string | null = null;
  for (const r of rels.values()) if (r.type.endsWith("/sharedStrings")) sstPath = r.target;
  if (sstPath === null && names.includes("xl/sharedStrings.xml")) sstPath = "xl/sharedStrings.xml";
  scanXml(decodeXml(meta[wbPath]), {
    open(name, a) {
      if (name !== "sheet" || a.name === undefined) return;
      const rid = a.id;
      const r = rid !== undefined ? rels.get(rid) : undefined;
      sheetList.push({ name: a.name, path: r ? r.target : null });
    },
    close() {}, text() {}, wantText: () => false,
  });
  let shared: string[] | null = null;
  const sharedStrings = (): string[] => {
    if (shared) return shared;
    if (sstPath === null) return (shared = []);
    const p = readParts((nm) => nm === sstPath);
    shared = p[sstPath] ? readSharedStrings(decodeXml(p[sstPath])) : [];
    return shared;
  };
  return {
    sheets: sheetList.map((s) => s.name),
    forEachRow(sheet, onRow) {
      const s = sheetList.find((x) => x.name === sheet);
      if (!s) throw new XlsxError(`There is no sheet named "${sheet}".`);
      if (s.path === null || !names.includes(s.path)) throw new XlsxError(`The sheet "${sheet}" has no data part in the file.`);
      const path = s.path;
      const xml = decodeXml(readParts((nm) => nm === path)[path]);
      const sst = sharedStrings();
      return readSheet(xml, sst, onRow);
    },
  };
}

class StopScan extends Error {}

/** A number as Excel writes it in <v>: decimal, optional fraction and exponent. */
const NUM_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

function readSheet(xml: string, sst: string[], onRow: (row: number, cells: XCell[]) => boolean | void): { formulasWithoutResult: number } {
  let rowNum = 0;
  let hasF = false;
  let noResult = 0;
  let cells: XCell[] = [];
  let inRow = false;
  let inCell = false;
  let col = -1;
  let type = "n";
  let inV = false;
  let v: string | null = null;
  let inIs = false;
  const rt = new RichTextCollector();
  let isText: string | null = null;
  try {
    scanXml(xml, {
      open(name, a) {
        if (name === "row") {
          inRow = true;
          cells = [];
          col = -1;
          rowNum = a.r !== undefined ? Math.trunc(Number(a.r)) : rowNum + 1;
          if (!Number.isFinite(rowNum) || rowNum < 1) throw new XlsxError(`Row number "${a.r}" is not valid.`);
        } else if (name === "c" && inRow) {
          inCell = true;
          const k = a.r !== undefined ? colIndex(a.r) : -1;
          col = k >= 0 ? k : col + 1;
          type = a.t ?? "n";
          v = null;
          isText = null;
          hasF = false;
        } else if (inCell) {
          if (name === "v" && !inIs) { inV = true; v = ""; }
          else if (name === "f") hasF = true;
          else if (name === "is") { inIs = true; rt.take(); }
          else if (inIs) rt.open(name);
        }
      },
      close(name) {
        if (name === "row") {
          inRow = false;
          if (onRow(rowNum, cells) === false) throw new StopScan();
        } else if (name === "c" && inCell) {
          inCell = false;
          while (cells.length < col) cells.push(null);
          const c = makeCell(type, v, isText, sst);
          if (hasF && c === null) noResult++;
          cells[col] = c;
        } else if (inCell) {
          if (name === "v") inV = false;
          else if (name === "is") { inIs = false; isText = rt.take(); }
          else if (inIs) rt.close(name);
        }
      },
      text(s) { if (inV) v += s; else rt.parts.push(s); },
      wantText: () => inV || (inIs && rt.inT),
    });
  } catch (e) {
    if (!(e instanceof StopScan)) throw e;
  }
  return { formulasWithoutResult: noResult };
}

function makeCell(type: string, v: string | null, isText: string | null, sst: string[]): XCell {
  if (type === "inlineStr") return isText === null ? null : { t: "s", v: isText };
  if (v === null) return null;
  switch (type) {
    case "s": {
      const k = Number(v);
      if (!Number.isInteger(k) || k < 0 || k >= sst.length) throw new XlsxError(`Shared string ${v} does not exist.`);
      return { t: "s", v: sst[k] };
    }
    case "str": return { t: "s", v };
    case "b": return { t: "b", v: Number(v) !== 0 };
    case "e": return { t: "e", v };
    case "d": return { t: "d", v };
    default: {
      const raw = v.trim();
      // An empty <v/> (openpyxl writes one for a formula with no stored result) is an empty cell, as openpyxl reads it.
      if (raw === "") return null;
      if (!NUM_RE.test(raw)) throw new XlsxError(`A number cell holds "${raw.slice(0, 40)}", which is not a number.`);
      return { t: "n", v: Number(raw), raw };
    }
  }
}
