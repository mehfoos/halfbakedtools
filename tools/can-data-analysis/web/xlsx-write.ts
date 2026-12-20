// A small streaming writer for Excel workbooks (.xlsx, Office Open XML): text and number cells only, one optional
// number format for a time column. Rows go into the zip as they are written (fflate's streaming Zip and ZipDeflate),
// so a large sheet is never held as one string. Pure code: runs in a Web Worker.
//
// Where the facts come from. ECMA-376 (Office Open XML) could not be read from the build machine (see xlsx.ts), so
// the parts below are "Not yet checked" against ECMA-376 and, by owner decision D2, against Excel itself until the
// owner opens a written file there. They follow what openpyxl 3.1.5 (MIT) writes, read in its installed source:
//  - Package parts and names: [Content_Types].xml, _rels/.rels, xl/workbook.xml, xl/_rels/workbook.xml.rels,
//    xl/styles.xml, xl/worksheets/sheetN.xml (openpyxl/xml/constants.py:26-36).
//  - Content types: Default "rels" = application/vnd.openxmlformats-package.relationships+xml and "xml" =
//    application/xml (packaging/manifest.py:58-61); workbook application/vnd.openxmlformats-officedocument.
//    spreadsheetml.sheet.main+xml, worksheet ...spreadsheetml.worksheet+xml, styles ...spreadsheetml.styles+xml
//    (xml/constants.py:91-108).
//  - Relationship types are REL_NS + "/officeDocument", "/worksheet", "/styles", REL_NS = http://schemas.
//    openxmlformats.org/officeDocument/2006/relationships; the .rels root namespace is PKG_REL_NS = http://schemas.
//    openxmlformats.org/package/2006/relationships (xml/constants.py:47-63, packaging/relationship.py:88-90).
//  - Text cells are written inline: <c r="A1" t="inlineStr"><is><t>text</t></is></c>, with xml:space="preserve" when
//    the text has leading or trailing white space (cell/_writer.py:21-22, 113-123). No shared-strings part is needed.
//  - Sheet names: no \ * ? : / [ ] (workbook/child.py:12) and at most 31 characters (child.py:98-99 warns that some
//    applications cannot read longer ones). Excel also refuses two sheets whose names differ only in letter case and
//    a name starting or ending with an apostrophe: that is Excel's behaviour as commonly reported, "Not yet checked"
//    against a Microsoft source, but the writer avoids both, which costs nothing.
//  - Characters XML 1.0 does not allow (U+0000-0008, 000B, 000C, 000E-001F, lone surrogates, FFFE, FFFF) are written
//    as OOXML escapes _xHHHH_, and a literal "_xHHHH_" in the text is protected as "_x005F_xHHHH_" (openpyxl
//    utils/escape.py:10-23 writes such escapes; reader/strings.py:19 undoes "_x005F_"). A CR is written as &#13; so
//    XML line-end handling (XML 1.0 section 2.11) does not turn it into LF.
// Limits, from Microsoft's "Excel specifications and limits" page (https://support.microsoft.com/en-us/office/
// excel-specifications-and-limits-1672b34d-7043-467e-8e27-269d656771c3, read 20 Dec 2026): worksheet size 1,048,576
// rows by 16,384 columns; number precision 15 digits; 32,767 characters in a cell. The writer refuses (throws) rather
// than cutting anything: the caller plans sheets with these limits first (export.ts).

import { Zip, ZipDeflate } from "fflate";

export const EXCEL_MAX_ROWS = 1048576;
export const EXCEL_MAX_COLS = 16384;
export const EXCEL_MAX_CELL_CHARS = 32767;
export const EXCEL_MAX_SHEET_NAME = 31;

/** Cell kinds for XlsxWriter.row. */
export const K_EMPTY = 0;
export const K_NUM = 1;
export const K_STR = 2;

const MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const CT_NS = "http://schemas.openxmlformats.org/package/2006/content-types";
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/** Column letters for a 0-based column index: 0 -> A, 25 -> Z, 26 -> AA (base 26 with no zero digit). */
export function colName(i: number): string {
  let s = "";
  let n = i + 1;
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - 1 - r) / 26; }
  return s;
}

/** XML text for element content or a double-quoted attribute, with OOXML _xHHHH_ escapes for disallowed characters. */
export function xmlText(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x26) out += "&amp;";
    else if (c === 0x3c) out += "&lt;";
    else if (c === 0x3e) out += "&gt;";
    else if (c === 0x22) out += "&quot;";
    else if (c === 0x0d) out += "&#13;";
    else if (c === 0x5f && /^_x[0-9A-Fa-f]{4}_/.test(s.slice(i, i + 7))) out += "_x005F_";
    else if ((c < 0x20 && c !== 0x09 && c !== 0x0a) || c === 0xfffe || c === 0xffff) out += esc(c);
    else if (c >= 0xd800 && c <= 0xdbff) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) { out += s[i] + s[i + 1]; i++; } else out += esc(c);
    } else if (c >= 0xdc00 && c <= 0xdfff) out += esc(c);
    else out += s[i];
  }
  return out;
}

function esc(c: number): string { return "_x" + c.toString(16).toUpperCase().padStart(4, "0") + "_"; }

/**
 * A sheet name Excel accepts, unique among `used` (compared ignoring letter case): disallowed characters become "_",
 * leading and trailing apostrophes are dropped, the name is cut to 31 characters, and " (2)", " (3)" ... is added
 * (cutting the name further) when it is taken. An empty name becomes "Sheet". `used` gets the result added.
 * Also made "_": control characters (below U+0020, and U+007F), which a name in workbook.xml's attribute would carry
 * only as literal "_xHHHH_" text or, for tab and line breaks, as a space (XML attribute rules); U+FFFE, U+FFFF and
 * unpaired surrogates, which XML does not allow. The 31 characters are counted in UTF-16 units, the stricter count
 * (whether Excel counts units or code points is not checked), never splitting a surrogate pair. "History" is avoided
 * (commonly reported as a name Excel reserves; not checked against a Microsoft source).
 */
export function sheetName(want: string, used: Set<string>): string {
  let base = want.replace(/[\\*?:/[\]\x00-\x1f\x7f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "_")
    .replace(/^'+|'+$/g, "").trim();
  if (!base) base = "Sheet";
  base = cutTo(base, EXCEL_MAX_SHEET_NAME);
  let name = base;
  const taken = (x: string) => used.has(x.toLowerCase()) || x.toLowerCase() === "history";
  for (let k = 2; taken(name); k++) {
    const tail = ` (${k})`;
    name = cutTo(base, EXCEL_MAX_SHEET_NAME - tail.length).replace(/'+$/, "") + tail;
  }
  used.add(name.toLowerCase());
  return name;
}

/** The longest start of `s` with at most n UTF-16 units that does not split a surrogate pair. */
function cutTo(s: string, n: number): string {
  if (s.length <= n) return s;
  let k = n;
  const c = s.charCodeAt(k - 1);
  if (c >= 0xd800 && c <= 0xdbff) k--; // the cut would fall inside a pair
  return s.slice(0, k);
}

export interface XlsxSheet {
  /** Already made valid and unique with sheetName(). */
  name: string;
  /** Freeze the first row (the header) when scrolling. */
  freezeHeader?: boolean;
  /** 0-based columns whose number cells get the time format "0.000000000" (seconds with nine decimals). */
  secondsColumns?: number[];
  /** Column widths in characters, [0-based column, width]. */
  widths?: [number, number][];
  /** Row limit for this sheet, when it differs from the writer's (only tests use a smaller one). */
  maxRows?: number;
}

export interface XlsxOptions {
  /** Row and column limits; only tests change these. */
  maxRows?: number;
  maxCols?: number;
  /** Modification time stored in the zip entries. Default: now. */
  mtime?: Date;
  /** Deflate level 0-9 (fflate). Default 6. */
  level?: number;
}

/**
 * Writes a workbook as a stream of zip bytes to `sink` (chunk, final). The sheets are fixed up front; then for each
 * sheet in order: beginSheet(i), row(...) for every row (header included), and finally end().
 */
export class XlsxWriter {
  private zip: Zip;
  private sheets: XlsxSheet[];
  private maxRows: number;
  private maxCols: number;
  private mtime: Date;
  private level: number;
  private cur = -1;
  private file: ZipDeflate | null = null;
  private buf: string[] = [];
  private bufLen = 0;
  private rowNo = 0;
  private secStyle: Uint8Array = new Uint8Array(0);
  private cols: string[] = [];
  private enc = new TextEncoder();
  private failed: Error | null = null;
  /** Rows written per sheet (header included). */
  rows: number[];

  constructor(sheets: XlsxSheet[], sink: (chunk: Uint8Array, final: boolean) => void, opts: XlsxOptions = {}) {
    if (!sheets.length) throw new RangeError("A workbook needs at least one sheet.");
    const seen = new Set<string>();
    for (const s of sheets) {
      if (!s.name || Array.from(s.name).length > EXCEL_MAX_SHEET_NAME || /[\\*?:/[\]]/.test(s.name) || seen.has(s.name.toLowerCase())) {
        throw new RangeError(`Sheet name not allowed or not unique: ${JSON.stringify(s.name)} (use sheetName()).`);
      }
      seen.add(s.name.toLowerCase());
    }
    this.sheets = sheets;
    this.rows = sheets.map(() => 0);
    this.maxRows = Math.min(opts.maxRows ?? EXCEL_MAX_ROWS, EXCEL_MAX_ROWS);
    this.maxCols = opts.maxCols ?? EXCEL_MAX_COLS;
    this.mtime = opts.mtime ?? new Date();
    this.level = opts.level ?? 6;
    this.zip = new Zip((err, data, final) => {
      if (err) { this.failed = err; return; }
      sink(data, final);
    });
    this.whole("[Content_Types].xml", contentTypes(sheets.length));
    this.whole("_rels/.rels", XML_HEAD + `<Relationships xmlns="${PKG_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    this.whole("xl/workbook.xml", workbookXml(sheets));
    this.whole("xl/_rels/workbook.xml.rels", workbookRels(sheets.length));
    this.whole("xl/styles.xml", STYLES);
  }

  private entry(name: string): ZipDeflate {
    const f = new ZipDeflate(name, { level: this.level as 6 });
    f.mtime = this.mtime;
    this.zip.add(f);
    return f;
  }

  private whole(name: string, xml: string): void {
    this.entry(name).push(this.enc.encode(xml), true);
    this.check();
  }

  private check(): void { if (this.failed) throw this.failed; }

  beginSheet(i: number): void {
    if (i !== this.cur + 1 || i >= this.sheets.length) throw new RangeError("Sheets must be written in order, each once.");
    if (this.file) this.closeSheet();
    this.cur = i;
    this.rowNo = 0;
    const s = this.sheets[i];
    this.secStyle = new Uint8Array(this.maxCols < 1 ? 0 : Math.min(this.maxCols, EXCEL_MAX_COLS));
    for (const c of s.secondsColumns ?? []) if (c >= 0 && c < this.secStyle.length) this.secStyle[c] = 1;
    this.file = this.entry(`xl/worksheets/sheet${i + 1}.xml`);
    let head = XML_HEAD + `<worksheet xmlns="${MAIN_NS}" xmlns:r="${REL_NS}">`;
    head += `<sheetViews><sheetView workbookViewId="0"${i === 0 ? ' tabSelected="1"' : ""}>`;
    if (s.freezeHeader) head += '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>';
    head += "</sheetView></sheetViews>";
    if (s.widths && s.widths.length) {
      head += "<cols>";
      for (const [c, w] of [...s.widths].sort((a, b) => a[0] - b[0])) head += `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`;
      head += "</cols>";
    }
    head += "<sheetData>";
    this.put(head);
  }

  /**
   * One row. `texts[c]` is the cell's text and `kinds[c]` says what it is: K_NUM (a decimal number as xsd:double
   * text, for example from numberText or secondsText), K_STR (text) or K_EMPTY (no cell written).
   */
  row(texts: ArrayLike<string>, kinds: ArrayLike<number>): void {
    if (!this.file) throw new RangeError("beginSheet first.");
    if (texts.length > this.maxCols) throw new RangeError(`A row has ${texts.length} columns; a sheet holds at most ${this.maxCols}.`);
    const limit = Math.min(this.sheets[this.cur].maxRows ?? this.maxRows, EXCEL_MAX_ROWS);
    if (this.rowNo >= limit) throw new RangeError(`Sheet "${this.sheets[this.cur].name}" is full (${limit} rows); nothing was cut, the export stopped.`);
    const r = ++this.rowNo;
    this.rows[this.cur] = r;
    while (this.cols.length < texts.length) this.cols.push(colName(this.cols.length));
    let x = `<row r="${r}">`;
    for (let c = 0; c < texts.length; c++) {
      const k = kinds[c];
      if (k === K_EMPTY) continue;
      const ref = this.cols[c] + r;
      const t = texts[c];
      if (k === K_NUM) {
        if (!/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) throw new RangeError(`Not a number for cell ${ref}: ${JSON.stringify(t)}`);
        x += `<c r="${ref}"${this.secStyle[c] ? ' s="1"' : ""}><v>${t}</v></c>`;
      } else {
        if (t.length > EXCEL_MAX_CELL_CHARS) throw new RangeError(`Cell ${ref} has ${t.length} characters; Excel holds at most ${EXCEL_MAX_CELL_CHARS}.`);
        const sp = /^\s|\s$/.test(t) ? ' xml:space="preserve"' : "";
        x += `<c r="${ref}" t="inlineStr"><is><t${sp}>${xmlText(t)}</t></is></c>`;
      }
    }
    this.put(x + "</row>");
  }

  /** Convenience: numbers become number cells (NaN: empty; infinities: text), strings text cells, null empty. */
  rowValues(cells: (string | number | null)[]): void {
    const texts: string[] = [], kinds: number[] = [];
    for (const v of cells) {
      if (v === null || (typeof v === "number" && Number.isNaN(v))) { texts.push(""); kinds.push(K_EMPTY); }
      else if (typeof v === "number") {
        if (Number.isFinite(v)) { texts.push(String(v)); kinds.push(K_NUM); }
        else { texts.push(v > 0 ? "Infinity" : "-Infinity"); kinds.push(K_STR); }
      } else { texts.push(v); kinds.push(K_STR); }
    }
    this.row(texts, kinds);
  }

  private put(s: string): void {
    this.buf.push(s);
    this.bufLen += s.length;
    if (this.bufLen >= 65536) this.drain(false);
  }

  private drain(final: boolean): void {
    if (!this.file) return;
    const b = this.enc.encode(this.buf.join(""));
    this.buf = [];
    this.bufLen = 0;
    this.file.push(b, final);
    this.check();
  }

  private closeSheet(): void {
    this.put("</sheetData></worksheet>");
    this.drain(true);
    this.file = null;
  }

  /** Finishes the last sheet and the zip. Every sheet must have been begun. */
  end(): void {
    if (this.cur !== this.sheets.length - 1) throw new RangeError(`Only ${this.cur + 1} of ${this.sheets.length} sheets were written.`);
    if (this.file) this.closeSheet();
    this.zip.end();
    this.check();
  }
}

function contentTypes(n: number): string {
  let x = XML_HEAD + `<Types xmlns="${CT_NS}">`;
  x += '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>';
  x += '<Default Extension="xml" ContentType="application/xml"/>';
  x += '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>';
  x += '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
  for (let i = 1; i <= n; i++) {
    x += `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`;
  }
  return x + "</Types>";
}

function workbookXml(sheets: XlsxSheet[]): string {
  let x = XML_HEAD + `<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>`;
  sheets.forEach((s, i) => { x += `<sheet name="${xmlText(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`; });
  return x + "</sheets></workbook>";
}

function workbookRels(n: number): string {
  let x = XML_HEAD + `<Relationships xmlns="${PKG_REL_NS}">`;
  for (let i = 1; i <= n; i++) x += `<Relationship Id="rId${i}" Type="${REL_NS}/worksheet" Target="worksheets/sheet${i}.xml"/>`;
  x += `<Relationship Id="rId${n + 1}" Type="${REL_NS}/styles" Target="styles.xml"/>`;
  return x + "</Relationships>";
}

// Style 0 is the default; style 1 shows a number with nine decimals (custom format id 164: ids below 164 are
// built-in formats, which is why openpyxl numbers custom formats from 164, styles/numbers.py BUILTIN_FORMATS_MAX_SIZE).
const STYLES = XML_HEAD + `<styleSheet xmlns="${MAIN_NS}">` +
  '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.000000000"/></numFmts>' +
  '<fonts count="1"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts>' +
  '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  "</styleSheet>";
