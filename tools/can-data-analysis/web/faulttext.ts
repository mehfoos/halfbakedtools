// Fault texts: the user's own table (CSV: source address (optional), SPN, FMI, text, note), edited in memory and saved
// as CSV, and the order in which a fault code's words are looked up. Pure.
//
// Lookup order (plan, "Diagnostics", and owner decision D9):
//   1. the user's table, a row for this source address;
//   2. the user's table, a row with no source address (any address);
//   3. otherwise the SPN's name from a loaded database (a signal whose attribute "SPN" is this number: CSS shows J1939
//      DBCs storing the SPN number as a signal attribute (plan, "DM1 and DM2"); the Digital Annex import, annex.ts,
//      sets the same attribute), and the built-in text of the FMI (fmi.ts). Either can be missing; neither is guessed.
// A row of the user's table gives the whole text for that SPN and FMI, so it replaces both the SPN name and the FMI text.
//
// CSV: comma-separated (semicolon when the header row has semicolons and no commas, as some spreadsheet programs save),
// fields in double quotes may hold commas, quotes (doubled) and line breaks (RFC 4180). The first row is the header;
// columns are found by name, in any order, ignoring case: "source address" (or "SA"), "SPN", "FMI", "text", "note".
// Source address, SPN and FMI are whole numbers, decimal or hexadecimal with 0x. Rows that cannot be used are listed
// with their line and the reason, never dropped silently. Among them: a row with more (non-empty) fields than the
// header has columns is NOT used (its text would be cut at a comma: put text with commas in double quotes), and a
// double quote that is never closed takes the rest of the file into one field, so that row is not used and the
// problem names the line where the quote opened. Spaces before an opening quote are ignored (`100,1, "a, b"` reads
// the text a, b).

import type { Database } from "./dbtypes.ts";
import { fmiText } from "./fmi.ts";

export interface FaultTextRow {
  /** Source address 0-255, or null: any address. */
  sa: number | null;
  spn: number;   // 0 to 524287 (19 bits)
  fmi: number;   // 0 to 31 (5 bits)
  text: string;
  note: string;
}

export interface FaultTextProblem { line: number; reason: string }

export const MAX_SPN = 0x7ffff;
export const CSV_HEADER = ["source address", "SPN", "FMI", "text", "note"];

/** Why a row cannot be used, or null when it can. */
export function checkRow(r: FaultTextRow): string | null {
  if (r.sa !== null && !(Number.isInteger(r.sa) && r.sa >= 0 && r.sa <= 255)) return "source address must be 0 to 255, or empty";
  if (!(Number.isInteger(r.spn) && r.spn >= 0 && r.spn <= MAX_SPN)) return `SPN must be a whole number from 0 to ${MAX_SPN}`;
  if (!(Number.isInteger(r.fmi) && r.fmi >= 0 && r.fmi <= 31)) return "FMI must be a whole number from 0 to 31";
  if (!r.text.trim()) return "no text";
  return null;
}

function rowKey(sa: number | null, spn: number, fmi: number): string { return `${sa ?? "*"}:${spn}:${fmi}`; }

/** Reads a whole number: decimal, or hexadecimal with 0x. Null when it is not one. */
export function readWhole(s: string): number | null {
  const t = s.trim();
  if (/^[0-9]+$/.test(t)) return Number(t);
  if (/^0[xX][0-9a-fA-F]+$/.test(t)) return parseInt(t.slice(2), 16);
  return null;
}

/**
 * Splits CSV text into rows of fields, with the 1-based line each row starts on. A row whose last field is inside a
 * double quote that is never closed has `unclosedQuote` (the line where that quote opened) and `lastLine`.
 */
export function splitCsv(text: string, sep: string): { line: number; fields: string[]; unclosedQuote?: number; lastLine?: number }[] {
  const rows: { line: number; fields: string[]; unclosedQuote?: number; lastLine?: number }[] = [];
  let line = 1, rowLine = 1, quoteLine = 0;
  let field = "", fields: string[] = [];
  let quoted = false, any = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === "\"") {
        if (text[i + 1] === "\"") { field += "\""; i++; } else quoted = false;
      } else {
        if (c === "\n" || (c === "\r" && text[i + 1] !== "\n")) line++;
        field += c;
      }
      continue;
    }
    if (c === "\"" && field.trim() === "") { quoted = true; any = true; field = ""; quoteLine = line; continue; }
    if (c === sep) { fields.push(field); field = ""; any = true; continue; }
    if (c === "\r" || c === "\n") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      if (any || field !== "") { fields.push(field); rows.push({ line: rowLine, fields }); }
      fields = []; field = ""; any = false;
      line++; rowLine = line;
      continue;
    }
    field += c;
    any = true;
  }
  if (any || field !== "") {
    fields.push(field);
    rows.push(quoted ? { line: rowLine, fields, unclosedQuote: quoteLine, lastLine: /[\r\n]$/.test(text) ? line - 1 : line } : { line: rowLine, fields });
  }
  return rows;
}

const NAMES: Record<string, keyof FaultTextRow> = {
  "source address": "sa", "sa": "sa", "spn": "spn", "fmi": "fmi", "text": "text", "note": "note",
};

export class FaultTextTable {
  rows: FaultTextRow[] = [];

  /** Reads a CSV file's text. Problems (rows not used) are returned with the table; a missing header column throws. */
  static parse(csv: string): { table: FaultTextTable; problems: FaultTextProblem[] } {
    const text = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
    const firstLine = text.split(/\r\n|\r|\n/, 1)[0];
    const sep = !firstLine.includes(",") && firstLine.includes(";") ? ";" : ",";
    const rows = splitCsv(text, sep);
    const table = new FaultTextTable();
    const problems: FaultTextProblem[] = [];
    if (!rows.length) return { table, problems };
    const col: Partial<Record<keyof FaultTextRow, number>> = {};
    rows[0].fields.forEach((h, k) => {
      const name = NAMES[h.trim().toLowerCase()];
      if (name && col[name] === undefined) col[name] = k;
    });
    const missing = (["spn", "fmi", "text"] as const).filter((n) => col[n] === undefined);
    if (missing.length) {
      throw new Error(`The first row must name the columns; not found: ${missing.map((m) => m === "spn" || m === "fmi" ? m.toUpperCase() : m).join(", ")} (expected ${CSV_HEADER.join(", ")}).`);
    }
    const seen = new Map<string, number>();
    const width = rows[0].fields.length;
    for (const r of rows.slice(1)) {
      const get = (n: keyof FaultTextRow) => (col[n] === undefined ? "" : r.fields[col[n]!] ?? "");
      if (r.unclosedQuote !== undefined) {
        const span = r.lastLine! > r.unclosedQuote ? `lines ${r.unclosedQuote} to ${r.lastLine}` : `line ${r.unclosedQuote}`;
        problems.push({ line: r.unclosedQuote, reason: `a double quote opened on line ${r.unclosedQuote} is never closed, so the rest of the file (${span}) was read as one field; this row is not used` });
        continue;
      }
      if (r.fields.every((f) => f.trim() === "")) continue;
      if (r.fields.length > width && r.fields.slice(width).some((f) => f.trim() !== "")) {
        problems.push({ line: r.line, reason: `${r.fields.length} fields but the header names ${width} columns; this row is not used (put text with commas in double quotes)` });
        continue;
      }
      const saText = get("sa").trim();
      const sa = saText === "" ? null : readWhole(saText);
      const spn = readWhole(get("spn"));
      const fmi = readWhole(get("fmi"));
      if (saText !== "" && sa === null) { problems.push({ line: r.line, reason: `source address "${saText}" is not a whole number` }); continue; }
      if (spn === null) { problems.push({ line: r.line, reason: `SPN "${get("spn").trim()}" is not a whole number` }); continue; }
      if (fmi === null) { problems.push({ line: r.line, reason: `FMI "${get("fmi").trim()}" is not a whole number` }); continue; }
      const row: FaultTextRow = { sa, spn, fmi, text: get("text").trim(), note: get("note").trim() };
      const bad = checkRow(row);
      if (bad) { problems.push({ line: r.line, reason: bad }); continue; }
      const k = rowKey(sa, spn, fmi);
      const prev = seen.get(k);
      if (prev !== undefined) { problems.push({ line: r.line, reason: `same source address, SPN and FMI as line ${prev}; the first is used` }); continue; }
      seen.set(k, r.line);
      table.rows.push(row);
    }
    return { table, problems };
  }

  /** The row for this address, SPN and FMI exactly (sa null = the any-address row), or -1. */
  indexOf(sa: number | null, spn: number, fmi: number): number {
    return this.rows.findIndex((r) => r.sa === sa && r.spn === spn && r.fmi === fmi);
  }

  /** Adds a row; returns the reason it was refused, or null. */
  add(r: FaultTextRow): string | null {
    const bad = checkRow(r);
    if (bad) return bad;
    if (this.indexOf(r.sa, r.spn, r.fmi) >= 0) return "a row with this source address, SPN and FMI already exists";
    this.rows.push({ ...r, text: r.text.trim(), note: r.note.trim() });
    return null;
  }

  /** Replaces row i; returns the reason it was refused, or null. */
  update(i: number, r: FaultTextRow): string | null {
    if (!(i >= 0 && i < this.rows.length)) return "no such row";
    const bad = checkRow(r);
    if (bad) return bad;
    const j = this.indexOf(r.sa, r.spn, r.fmi);
    if (j >= 0 && j !== i) return "a row with this source address, SPN and FMI already exists";
    this.rows[i] = { ...r, text: r.text.trim(), note: r.note.trim() };
    return null;
  }

  remove(i: number): void { if (i >= 0 && i < this.rows.length) this.rows.splice(i, 1); }

  /** The table as CSV (comma-separated, CRLF line ends, header first; numbers in decimal). */
  toCsv(): string {
    const q = (s: string) => (/[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, "\"\"")}"` : s);
    const lines = [CSV_HEADER.join(",")];
    for (const r of this.rows) lines.push([r.sa === null ? "" : String(r.sa), String(r.spn), String(r.fmi), q(r.text), q(r.note)].join(","));
    return lines.join("\r\n") + "\r\n";
  }
}

/** One database's name for an SPN. */
export interface SpnName { name: string; db: string; message: string }

/**
 * SPN names from loaded databases: every signal with an "SPN" attribute that is a whole number (written as a number
 * or as text). Databases are searched in the order given, signals in file order; every name is kept, so the page can
 * show when databases disagree. The signal's full name (SystemSignalLongSymbol) is used when the file gives one.
 */
export function spnNames(dbs: readonly Database[]): Map<number, SpnName[]> {
  const out = new Map<number, SpnName[]>();
  for (const db of dbs) {
    for (const m of db.messages) {
      for (const s of m.signals) {
        const v = s.attrs.SPN;
        const n = typeof v === "number" ? v : typeof v === "string" ? readWhole(v) : null;
        if (n === null || !Number.isInteger(n) || n < 0 || n > MAX_SPN) continue;
        const name = s.longName ?? s.name;
        let list = out.get(n);
        if (!list) out.set(n, (list = []));
        if (!list.some((x) => x.name === name && x.db === db.fileName)) list.push({ name, db: db.fileName, message: m.longName ?? m.name });
      }
    }
  }
  return out;
}

export interface FaultWords {
  /** The user's row, when one applies: its text replaces everything below. */
  user: { text: string; note: string; anyAddress: boolean } | null;
  /** SPN names from the databases (first = used), when no user row applies. */
  spn: SpnName[];
  /** Built-in FMI text, when no user row applies; null = no built-in text. */
  fmi: string | null;
  /** The words to show: user text, or "<SPN name or 'SPN n'>: <FMI text or 'FMI n (no built-in text)'>". */
  text: string;
}

/** The words for one fault code, in the lookup order above. `spn` and `fmi` null (conversion method 1): no words. */
export function faultWords(sa: number, spn: number | null, fmi: number | null, table: FaultTextTable | null, names: Map<number, SpnName[]> | null): FaultWords | null {
  if (spn === null || fmi === null) return null;
  if (table) {
    for (const anyAddress of [false, true]) {
      const i = table.indexOf(anyAddress ? null : sa, spn, fmi);
      if (i >= 0) {
        const r = table.rows[i];
        return { user: { text: r.text, note: r.note, anyAddress }, spn: [], fmi: null, text: r.text };
      }
    }
  }
  const spnList = names?.get(spn) ?? [];
  const ft = fmiText(fmi);
  const text = `${spnList.length ? spnList[0].name : `SPN ${spn}`}: ${ft ?? `FMI ${fmi} (no built-in text)`}`;
  return { user: null, spn: spnList, fmi: ft, text };
}
