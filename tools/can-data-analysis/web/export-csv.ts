// CSV text for exports: an RFC 4180 writer that streams, and the cell texts shared by the CSV and XLSX writers
// (numbers, times). Pure code, no DOM.
//
// RFC 4180 ("Common Format and MIME Type for Comma-Separated Values (CSV) Files", October 2005), section 2, read at
// https://www.rfc-editor.org/rfc/rfc4180 on 20 Dec 2026:
//  - rule 1: each record is on its own line, ended by CRLF; rule 2: the last record may or may not end with one
//    (this writer always ends it);
//  - rule 3: an optional header line in the same format as the records (this writer always writes one);
//  - rule 4: every line has the same number of fields; no comma after the last field;
//  - rules 5-7: a field holding a line break (CR or LF), a double quote or a comma is enclosed in double quotes, and a
//    double quote inside it is written twice. The ABNF's TEXTDATA is only %x20-21 / %x23-2B / %x2D-7E, so a strict
//    reader accepts nothing outside printable ASCII; this writer writes UTF-8 (the usual extension) and quotes only
//    what rule 6 names. Spaces are part of a field (rule 4), so they are left as they are.
//
// Record of what was done (the "about" block). Many programs do not accept comment lines in a CSV file: RFC 4180 has
// none, and spreadsheet programs show them as data rows, so a reader expecting a header in line 1 would break. The
// default is therefore a separate about file (itself RFC 4180 CSV, two or more columns) beside the data files. A
// caller may instead put it at the top of the data file as lines starting "# " (aboutLines), for readers that can
// skip comments (for example pandas.read_csv(comment="#")).
//
// Text encoding: UTF-8 with no byte order mark by default. Some readers keep a BOM as part of the first header name;
// Excel needs one to read UTF-8 rather than the local code page, so `bom: true` adds it for files meant for Excel.

/** Calendar time of the timeline's 0 ns: wall-clock ms read as if UTC (FileInfo.start.ms), and whether it is UTC. */
export interface CalendarZero { ms: number; utc: boolean }

/** A field as RFC 4180 allows it: quoted when it holds a comma, a double quote, CR or LF. */
export function csvField(s: string): string {
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One record, without its line end. */
export function csvRecord(fields: string[]): string {
  let out = "";
  for (let i = 0; i < fields.length; i++) out += (i ? "," : "") + csvField(fields[i]);
  return out;
}

/**
 * Text for a cell of the about record that a spreadsheet program must not read as a formula. RFC 4180 has no rule for
 * this; spreadsheet programs read a cell starting with "=", "+", "-" or "@" (and some a tab or CR first) as a formula,
 * so such a text gets an apostrophe put before it, the usual mark for "text" in those programs. Text that reads as a
 * number ("-0.5", "-Infinity") is left as it is. Used for the about record only (it holds file names, which a visitor
 * does not choose for safety); data cells and headers are written exactly.
 */
export function aboutField(s: string): string {
  return /^[=+\-@\t\r]/.test(s) && Number.isNaN(Number(s)) ? "'" + s : s;
}

/** The note added to an about record in which aboutField changed a cell. */
export const ABOUT_FIELD_NOTE =
  "A text cell above that starts with =, +, - or @ has an apostrophe put before it, so that spreadsheet programs show it as text and do not run it as a formula.";

/** The about rows with aboutField applied, and the note added when anything was changed. */
export function aboutSafe(rows: string[][]): string[][] {
  let changed = false;
  const out = rows.map((r) => r.map((f) => { const g = aboutField(f); if (g !== f) changed = true; return g; }));
  if (changed) out.push(["Note", ABOUT_FIELD_NOTE]);
  return out;
}

/** The about rows as comment lines ("# " then the RFC 4180 record), each ended by CRLF. */
export function aboutLines(rows: string[][]): string {
  return aboutSafe(rows).map((r) => "# " + csvRecord(r) + "\r\n").join("");
}

/**
 * A number as cell text: shortest decimal that reads back as the same double (ECMA-262 Number::toString), "" for
 * NaN (NA: an empty cell, never 0), "Infinity" / "-Infinity" for the infinities (an IEEE 754 float signal can hold
 * them). Exponent form ("1e-7", "1.5e+21") is used by toString for very small and very large values; spreadsheet
 * programs and pandas read it as a number.
 */
export function numberText(v: number): string {
  if (Number.isNaN(v)) return "";
  if (v === Infinity) return "Infinity";
  if (v === -Infinity) return "-Infinity";
  return String(v);
}

/**
 * A time as exact decimal seconds from an origin, both whole ns: "12.00001", "-0.5", "0". No rounding happens:
 * the text is built from the whole number of ns (see nsText in resample.ts, which this re-implements to keep this
 * file free of imports). Trailing zeros after the point are dropped.
 */
export function secondsText(tNs: number, originNs: number): string {
  let x = Math.round(tNs) - Math.round(originNs);
  const neg = x < 0;
  if (neg) x = -x;
  const frac = x % 1e9;
  const whole = (x - frac) / 1e9;
  let s = String(whole);
  if (frac !== 0) s += "." + String(frac).padStart(9, "0").replace(/0+$/, "");
  return (neg ? "-" : "") + s;
}

/**
 * A time as ISO 8601 date and time text with nine decimals, "2026-12-20T13:45:01.000010000". With `zero.utc` the text
 * ends in "Z"; otherwise it carries no time-zone suffix, because the log did not record one (ISO 8601 local time).
 * The start's part below 1 ms is taken to the whole µs, as writers.ts splitStart does: no reader gives a start finer
 * than 1 µs (fmt-trc.ts rounds $STARTTIME to the µs; ASC dates hold at most 6 decimals), and a double of about
 * 1.8e12 ms has steps of about 244 ns, so digits below the µs taken from it would be invented. The digits below the
 * µs come from the frame time only. The sum is done in BigInt ns. Dates use the proleptic Gregorian calendar of
 * ECMA-262 Date.
 */
export function dateTimeText(tNs: number, zero: CalendarZero): string {
  const msInt = Math.floor(zero.ms);
  const subNs = Math.round((zero.ms - msInt) * 1000) * 1000;   // 0 to 1,000,000 (a carry into the next ms is fine)
  const total = BigInt(msInt) * 1000000n + BigInt(subNs) + BigInt(Math.round(tNs));
  let sec = total / 1000000000n;
  let frac = total % 1000000000n;
  if (frac < 0n) { frac += 1000000000n; sec -= 1n; }
  const iso = new Date(Number(sec) * 1000).toISOString(); // "YYYY-MM-DDTHH:MM:SS.000Z"
  const dot = iso.lastIndexOf(".");
  return iso.slice(0, dot) + "." + frac.toString().padStart(9, "0") + (zero.utc ? "Z" : "");
}

export interface CsvOptions {
  /** Write a UTF-8 byte order mark first (for Excel). Default false. */
  bom?: boolean;
  /** Characters to gather before encoding and handing a piece to the sink. Default 65536. */
  chunkChars?: number;
}

/** Streams RFC 4180 records as UTF-8 bytes to `sink`, in pieces. Call end() once at the end. */
export class CsvWriter {
  private sink: (bytes: Uint8Array) => void;
  private parts: string[] = [];
  private size = 0;
  private limit: number;
  private width = -1;
  private enc = new TextEncoder();
  records = 0;
  bytes = 0;

  constructor(sink: (bytes: Uint8Array) => void, opts: CsvOptions = {}) {
    this.sink = sink;
    this.limit = opts.chunkChars ?? 65536;
    if (opts.bom) this.raw("\uFEFF");
  }

  /** Text written as it is (for comment lines); it must end with CRLF if more records follow. */
  raw(text: string): void {
    this.parts.push(text);
    this.size += text.length;
    if (this.size >= this.limit) this.flush();
  }

  /** One record. Every record must have as many fields as the first (RFC 4180 rule 4). */
  record(fields: string[]): void {
    if (this.width < 0) this.width = fields.length;
    else if (fields.length !== this.width) throw new RangeError(`A CSV record has ${fields.length} fields; the first had ${this.width}.`);
    this.records++;
    this.raw(csvRecord(fields) + "\r\n");
  }

  private flush(): void {
    if (!this.parts.length) return;
    const b = this.enc.encode(this.parts.join(""));
    this.parts = [];
    this.size = 0;
    this.bytes += b.length;
    this.sink(b);
  }

  end(): void { this.flush(); }
}
