// Decoded signals to CSV or XLSX: builds the tables in one of the two layouts (plan "Convert", owner decision D5),
// checks their size before anything is written, makes the record of what was done, and drives the writers.
// Pure code, no DOM: the page or worker gives the chosen Series, the settings and the file facts.
//
// Layouts:
//  - "own" (the default): one table per message, each on its own time stamps. Nothing is resampled. A row is one
//    instant at which a signal of the message has a sample; a signal with no sample at that instant (for example a
//    multiplexed signal) has an empty cell. When several frames of the message share a time stamp, that instant gets
//    one row per frame, in file order, each holding only that frame's samples, so no sample is lost and no value is
//    shown beside another frame's. This needs each sample's frame (the `frames` given with a group, from
//    signals.ts decodeSeries); a group given without them pairs the samples at such an instant by their order instead
//    (as many rows as the most samples any signal has there).
//  - "common": one table on a common time base (a fixed step, or every instant at which any chosen signal has a
//    sample), each column filled by its method (resample.ts), recorded per column.
// An empty cell always means "no value" (no sample, NA, before the first sample or past the maximum age); never 0.

import { Zip, ZipDeflate } from "fflate";
import type { Series } from "./series.ts";
import {
  FILL_LABEL, makeSampler, resolveFill, fixedStepBase, updateInstantsBase, nsText,
  type FillMethod, type FillRule, type ResolvedFill, type TimeBase,
} from "./resample.ts";
import { CsvWriter, aboutLines, aboutSafe, csvRecord, numberText, secondsText, dateTimeText, type CalendarZero } from "./export-csv.ts";
import { tableText } from "./plot.ts";
import { XlsxWriter, sheetName, K_EMPTY, K_NUM, K_STR, EXCEL_MAX_ROWS, EXCEL_MAX_COLS, type XlsxSheet } from "./xlsx-write.ts";

export type Layout = "own" | "common";

export type TimeSpec =
  /** Seconds from originNs (a time on the view's timeline), as exact decimals. originText says what that is. */
  | { kind: "seconds"; originNs: number; originText: string }
  /** Date and time text, from the calendar time of the timeline's 0 ns (FileInfo.start). */
  | { kind: "datetime"; zero: CalendarZero };

export type BaseSpec =
  | { kind: "step"; startNs: number; endNs: number; stepNs: number }
  | { kind: "updates"; fromNs?: number; toNs?: number };

export interface ExportColumn {
  header: string;
  series: Series;
  /** Null in the "own" layout (nothing filled). */
  fill: ResolvedFill | null;
  /**
   * A text column (addTextColumns): the value table's text for the number in the column before it, empty where the
   * value has no text or there is no value. The number column is always kept.
   */
  text?: boolean;
}

export interface ExportTable {
  name: string;
  columns: ExportColumn[];
  rowCount: number;
  /** How the rows' times were chosen, in plain words. */
  rowsText: string;
  /** Calls fn for each row in time order; `cells` (one per column, NaN = empty) is reused between calls. */
  forEachRow(fn: (tNs: number, cells: Float64Array) => void): void;
  /**
   * The first and last row time when rows can lie outside the samples' own times (a fixed-step time base); absent
   * when every row time is a sample time.
   */
  rowSpan?: [number, number];
}

/** Splits chosen signals into one group per message, using the key "<channel>/<message>/<signal>" (text before the last "/"). */
export function groupByMessage(series: Series[]): { name: string; series: Series[] }[] {
  const groups = new Map<string, Series[]>();
  for (const s of series) {
    const cut = s.key.lastIndexOf("/");
    const g = cut > 0 ? s.key.slice(0, cut) : s.key;
    let list = groups.get(g);
    if (!list) groups.set(g, (list = []));
    list.push(s);
  }
  return [...groups].map(([name, list]) => ({ name, series: list }));
}

/** Column headers "name [unit]", using the key instead of the name where two columns would share a name. */
function headers(series: Series[], fills: (ResolvedFill | null)[]): string[] {
  const count = new Map<string, number>();
  for (const s of series) count.set(s.name, (count.get(s.name) ?? 0) + 1);
  return series.map((s, i) => {
    let h = (count.get(s.name)! > 1 ? s.key : s.name) + (s.unit ? ` [${s.unit}]` : "");
    const f = fills[i];
    if (f) h += ` (${f.method === "previous" ? "previous value" : f.method})`;
    return h;
  });
}

/**
 * One table on each group's own time stamps. Groups default to groupByMessage. `frames` (optional, one per series, in
 * the same order) gives each sample's frame number (signals.ts SeriesOut.frames), so that samples sharing a time stamp
 * are put in rows by frame; without it they are paired by their order at that instant.
 */
export function ownTables(groups: { name: string; series: Series[]; frames?: (Float64Array | undefined)[] }[]): ExportTable[] {
  return groups.map(({ name, series, frames }) => {
    const n = series.length;
    const byFrame = !!frames && frames.length === n && frames.every((f, k) => f !== undefined && f.length === series[k].t.length);
    const walk = (fn: (tNs: number, cells: Float64Array) => void): number => {
      const pos = new Array<number>(n).fill(0);
      const cnt = new Array<number>(n).fill(0);
      const cells = new Float64Array(n);
      let rows = 0;
      for (;;) {
        let m = Infinity;
        for (let k = 0; k < n; k++) if (pos[k] < series[k].t.length && series[k].t[pos[k]] < m) m = series[k].t[pos[k]];
        if (m === Infinity) break;
        let most = 0;
        for (let k = 0; k < n; k++) {
          const t = series[k].t;
          let c = 0;
          while (pos[k] + c < t.length && t[pos[k] + c] === m) c++;
          cnt[k] = c;
          if (c > most) most = c;
        }
        let oneFrame = most <= 1;
        if (byFrame && oneFrame) {
          let id = NaN;
          for (let k = 0; k < n && oneFrame; k++) {
            if (!cnt[k]) continue;
            const f = frames![k]![pos[k]];
            if (Number.isNaN(id)) id = f; else if (f !== id) oneFrame = false;
          }
        }
        if (byFrame && !oneFrame) {
          // One row per frame at this instant (frame numbers in ascending order); a frame that gave one signal two
          // samples (it cannot from one decoding, but nothing is assumed) gets a row per sample.
          const ids = new Set<number>();
          for (let k = 0; k < n; k++) for (let c = 0; c < cnt[k]; c++) ids.add(frames![k]![pos[k] + c]);
          for (const id of [...ids].sort((x, y) => x - y)) {
            const used = new Array<number>(n).fill(0);
            for (;;) {
              let any = false;
              for (let k = 0; k < n; k++) {
                cells[k] = NaN;
                let seen = 0;
                for (let c = 0; c < cnt[k]; c++) {
                  if (frames![k]![pos[k] + c] !== id) continue;
                  if (seen++ === used[k]) { cells[k] = series[k].v[pos[k] + c]; used[k]++; any = true; break; }
                }
              }
              if (!any) break;
              fn(m, cells);
              rows++;
            }
          }
        } else {
          for (let r = 0; r < most; r++) {
            for (let k = 0; k < n; k++) cells[k] = r < cnt[k] ? series[k].v[pos[k] + r] : NaN;
            fn(m, cells);
            rows++;
          }
        }
        for (let k = 0; k < n; k++) pos[k] += cnt[k];
      }
      return rows;
    };
    const rowCount = walk(() => {});
    const hs = headers(series, series.map(() => null));
    return {
      name, rowCount,
      rowsText: "own time stamps: one row per instant at which a signal of this message has a sample (one per frame where frames share a time stamp); nothing resampled",
      columns: series.map((s, i) => ({ header: hs[i], series: s, fill: null })),
      forEachRow(fn) { walk(fn); },
    };
  });
}

/** One table on a common time base, each column filled as its rule says (resolveFill). */
export function commonTable(
  name: string, series: Series[], base: BaseSpec,
  fillDefault: { method: FillMethod; maxAgeNs: number | null } = { method: "previous", maxAgeNs: null },
  rules: FillRule[] = [],
): ExportTable {
  const tb: TimeBase = base.kind === "step"
    ? fixedStepBase(base.startNs, base.endNs, base.stepNs)
    : updateInstantsBase(series, base.fromNs, base.toNs);
  const fills = series.map((s) => resolveFill(s, rules, fillDefault));
  const hs = headers(series, fills);
  const rowSpan: [number, number] | undefined = base.kind === "step" && tb.count > 0
    ? [base.startNs, base.startNs + (tb.count - 1) * base.stepNs] : undefined;
  return {
    name, rowCount: tb.count, rowsText: "common time base: " + tb.describe, rowSpan,
    columns: series.map((s, i) => ({ header: hs[i], series: s, fill: fills[i] })),
    forEachRow(fn) {
      const samplers = series.map((s, i) => makeSampler(s, fills[i]));
      const cells = new Float64Array(series.length);
      tb.forEach((t) => { for (let k = 0; k < samplers.length; k++) cells[k] = samplers[k](t); fn(t, cells); });
    },
  };
}

/**
 * Adds, after each column of a signal with a value table, a column with the table's text for its value (optional;
 * the numbers stay). The text is looked up from the raw-keyed table through the signal's scaling (plot.ts tableText).
 */
export function addTextColumns(tables: ExportTable[]): ExportTable[] {
  return tables.map((tb) => {
    const map: number[] = [];
    const columns: ExportColumn[] = [];
    tb.columns.forEach((c, k) => {
      columns.push(c); map.push(k);
      if (c.series.values && c.series.values.length) {
        columns.push({ header: c.header.replace(/ \(previous value\)$/, "") + " (text)", series: c.series, fill: c.fill, text: true });
        map.push(k);
      }
    });
    if (columns.length === tb.columns.length) return tb;
    const cells = new Float64Array(columns.length);
    return {
      name: tb.name, rowCount: tb.rowCount, rowsText: tb.rowsText, rowSpan: tb.rowSpan, columns,
      forEachRow(fn) { tb.forEachRow((t, inner) => { for (let k = 0; k < map.length; k++) cells[k] = inner[map[k]]; fn(t, cells); }); },
    };
  });
}

/** A cell of a text column: the value table's text, or empty. */
function textCell(c: ExportColumn, v: number): string {
  return Number.isNaN(v) ? "" : tableText(c.series, v) ?? "";
}

// ---- Size check ------------------------------------------------------------------------------------------------

export interface SheetPart { table: number; sheet: string; firstRow: number; rows: number }

export interface ExportPlan {
  /** Data rows (header not counted) and columns (time column included) of each table. */
  tables: { name: string; rows: number; columns: number }[];
  totalRows: number;
  /** XLSX only: data sheets in order (the About sheet comes first and is not listed). */
  sheets: SheetPart[];
  /** Reasons the export cannot be written as asked. Empty = it can. */
  problems: string[];
  /** Things the user should know, that do not stop the export. */
  warnings: string[];
}

export interface PlanOptions {
  /** What to do when a table has more rows than a sheet holds: put the rest on further sheets, or stop. */
  tooManyRows: "split" | "stop";
  /** Test-only smaller limits. */
  maxRows?: number;
  maxCols?: number;
}

/** Counts rows and sheets before anything is written. Nothing is ever cut: too big means split or stop. */
export function planExport(tables: ExportTable[], format: "csv" | "xlsx", time: TimeSpec, opts: PlanOptions): ExportPlan {
  const maxRows = opts.maxRows ?? EXCEL_MAX_ROWS, maxCols = opts.maxCols ?? EXCEL_MAX_COLS;
  const plan: ExportPlan = { tables: [], totalRows: 0, sheets: [], problems: [], warnings: [] };
  const used = new Set<string>(["about"]);
  let far = 0; // largest distance of a sample or a row time from the time origin, ns
  tables.forEach((tb, i) => {
    const cols = tb.columns.length + 1;
    plan.tables.push({ name: tb.name, rows: tb.rowCount, columns: cols });
    plan.totalRows += tb.rowCount;
    if (time.kind === "seconds") {
      for (const c of tb.columns) {
        const t = c.series.t;
        if (t.length) far = Math.max(far, Math.abs(t[0] - time.originNs), Math.abs(t[t.length - 1] - time.originNs));
      }
      if (tb.rowSpan) far = Math.max(far, Math.abs(tb.rowSpan[0] - time.originNs), Math.abs(tb.rowSpan[1] - time.originNs));
    }
    if (format !== "xlsx") return;
    if (cols > maxCols) {
      plan.problems.push(`"${tb.name}" has ${cols} columns; an Excel sheet holds ${maxCols}. Choose fewer signals, or export CSV.`);
      return;
    }
    const per = maxRows - 1; // one row is the header
    const parts = Math.max(1, Math.ceil(tb.rowCount / per));
    if (parts > 1 && opts.tooManyRows === "stop") {
      plan.problems.push(`"${tb.name}" has ${tb.rowCount} rows; an Excel sheet holds ${per} below its header. Nothing was written.`);
      return;
    }
    for (let p = 0; p < parts; p++) {
      const want = parts > 1 ? `${tb.name} (${p + 1} of ${parts})` : tb.name;
      plan.sheets.push({ table: i, sheet: sheetName(want, used), firstRow: p * per, rows: Math.min(per, tb.rowCount - p * per) });
    }
  });
  if (format === "xlsx" && far >= 1e15) {
    plan.warnings.push("Some times are 1,000,000 s or more from the start: with nine decimals they need more than 15 " +
      "significant digits, and Excel keeps 15, so their last digits may be lost in Excel. The CSV keeps them all.");
  }
  return plan;
}

// ---- Record of what was done -----------------------------------------------------------------------------------

export interface ExportMeta {
  toolVersion: string;
  /** When the export was made, as text (the page's clock). */
  exportedAt: string;
  sources: { name: string; sha256: string | null; note?: string }[];
  databases: { name: string; sha256: string | null; note?: string }[];
  notes?: string[];
  /**
   * Calculated signals written (and those they use): name, unit, formula as typed, the trigger and each input as the
   * export names them, and the sample and NA counts.
   */
  calculated?: { name: string; unit: string; formula: string; trigger: string; inputs: string[]; samples: string; written: boolean }[];
}

function timeText(time: TimeSpec): string {
  if (time.kind === "seconds") {
    return `seconds from ${time.originText}: exact to the nanosecond in CSV (decimal text); in XLSX a number, of which ` +
      "Excel keeps 15 significant digits";
  }
  return time.zero.utc
    ? "date and time in UTC (ISO 8601, ending Z), to the nanosecond; the start time is taken to the whole µs"
    : "date and time as the log recorded it, to the nanosecond; the start time is taken to the whole µs; the log records no time zone, so none is given (ISO 8601 local time)";
}

/** The header of the time column. */
export function timeHeader(time: TimeSpec): string {
  return time.kind === "seconds" ? "time [s]" : time.zero.utc ? "date and time (UTC)" : "date and time (no time zone recorded)";
}

/** The rows of the about block / sheet / file (ragged; the CSV about file pads them). */
export function aboutRows(meta: ExportMeta, tables: ExportTable[], layout: Layout, time: TimeSpec, plan?: ExportPlan): string[][] {
  const rows: string[][] = [
    ["Export from", "CAN data analysis, halfbakedtools.com"],
    ["Tool version", meta.toolVersion],
    ["Exported at", meta.exportedAt],
    ["Layout", layout === "own"
      ? "one table per message, each on its own time stamps; nothing resampled"
      : "one table on a common time base; values between samples are FILLED as each column says, not measured"],
    ["Time column", timeText(time)],
    ["Empty cell", "no value: no sample at that time, NA in the log, before the signal's first sample, or past the maximum age. Never zero."],
  ];
  for (const s of meta.sources) rows.push(["Source file", s.name, "SHA-256", s.sha256 ?? "not computed", ...(s.note ? [s.note] : [])]);
  if (!meta.sources.length) rows.push(["Source file", "none listed"]);
  for (const d of meta.databases) rows.push(["Database", d.name, "SHA-256", d.sha256 ?? "not computed", ...(d.note ? [d.note] : [])]);
  if (!meta.databases.length) rows.push(["Database", "none"]);
  for (const n of meta.notes ?? []) rows.push(["Note", n]);
  if (meta.calculated?.length) {
    rows.push(["Calculated signals", "worked out by this tool at each sample of the trigger signal; every other input at its latest sample at or before that time (never a later one); empty (NA) before an input's first sample and where the formula has no value (division by zero, NA inputs and others: see the methods page)"]);
    for (const c of meta.calculated) {
      rows.push(["Calculated signal", c.name, "Unit", c.unit, "Formula", c.formula, "Trigger", c.trigger, "Inputs", c.inputs.join("; ") || "none", "Samples", c.samples, ...(c.written ? [] : ["Not written: used by another calculated signal"])]);
    }
  }
  if (plan) for (const w of plan.warnings) rows.push(["Warning", w]);
  rows.push([]);
  rows.push(["Table", "Rows", "How the rows were chosen"]);
  tables.forEach((t) => rows.push([t.name, String(t.rowCount), t.rowsText]));
  if (plan && plan.sheets.length) {
    rows.push([]);
    rows.push(["Sheet", "Table", "First data row of the table", "Rows"]);
    for (const p of plan.sheets) rows.push([p.sheet, tables[p.table].name, String(p.firstRow + 1), String(p.rows)]);
  }
  rows.push([]);
  rows.push(["Table", "Column header", "Signal", "Unit", "Fill method", "Maximum age [s]", "Fill chosen by", "Note"]);
  for (const t of tables) {
    for (const c of t.columns) {
      const f = c.fill;
      rows.push([
        t.name, c.header, c.series.key, c.series.unit,
        f ? FILL_LABEL[f.method] : "none: own time stamps",
        f && f.maxAgeNs !== null ? nsText(f.maxAgeNs) : f ? "none" : "",
        f ? (f.from === "signal" ? "rule for this signal" : f.from === "unit" ? `rule for unit "${c.series.unit}"` : "default") : "",
        (c.series.formula !== undefined ? `calculated: ${c.series.formula}` + (c.text || f?.note ? "; " : "") : "") +
          (c.text ? "value-table text for the value in the column before; empty where that value has no text" + (f?.note ? "; " + f.note : "") : f ? f.note : ""),
      ]);
    }
  }
  return rows;
}

function pad(rows: string[][]): string[][] {
  const w = Math.max(1, ...rows.map((r) => r.length));
  return rows.map((r) => [...r, ...new Array<string>(w - r.length).fill("")]);
}

// ---- Writers -----------------------------------------------------------------------------------------------------

function timeCell(t: number, time: TimeSpec): string {
  return time.kind === "seconds" ? secondsText(t, time.originNs) : dateTimeText(t, time.zero);
}

/** The about block as its own RFC 4180 file (rows padded to one width; text cells kept from being read as formulas). */
export function aboutCsv(rows: string[][]): string {
  return pad(aboutSafe(rows)).map((r) => csvRecord(r) + "\r\n").join("");
}

/**
 * One table as CSV to `sink`. With `aboutComment`, the about rows go first as "# " lines (off by default: see
 * export-csv.ts). Returns the data rows written.
 */
export function writeCsvTable(
  table: ExportTable, time: TimeSpec, sink: (bytes: Uint8Array) => void,
  opts: { bom?: boolean; aboutComment?: string[][] } = {},
): number {
  const w = new CsvWriter(sink, { bom: opts.bom });
  if (opts.aboutComment) w.raw(aboutLines(opts.aboutComment));
  w.record([timeHeader(time), ...table.columns.map((c) => c.header)]);
  const fields = new Array<string>(table.columns.length + 1);
  let rows = 0;
  table.forEachRow((t, cells) => {
    fields[0] = timeCell(t, time);
    for (let k = 0; k < cells.length; k++) fields[k + 1] = table.columns[k].text ? textCell(table.columns[k], cells[k]) : numberText(cells[k]);
    w.record(fields);
    rows++;
  });
  w.end();
  return rows;
}

/** A file name from a table name: characters that file systems refuse become "_". */
export function fileName(name: string, ext: string): string {
  return (name.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").trim() || "table") + ext;
}

/**
 * Several CSV files (one per table) and the about file "about.csv", streamed as one zip to `sink`.
 * Returns the file names in the zip.
 */
export function writeCsvZip(
  tables: ExportTable[], time: TimeSpec, about: string[][], sink: (chunk: Uint8Array, final: boolean) => void,
  opts: { bom?: boolean; mtime?: Date } = {},
): string[] {
  let failed: Error | null = null;
  const zip = new Zip((err, data, final) => { if (err) failed = err; else sink(data, final); });
  const names: string[] = [];
  const used = new Set<string>();
  const add = (want: string): ZipDeflate => {
    let n = want, k = 2;
    while (used.has(n.toLowerCase())) n = want.replace(/(\.csv)$/, ` (${k++})$1`);
    used.add(n.toLowerCase());
    names.push(n);
    const f = new ZipDeflate(n, { level: 6 });
    if (opts.mtime) f.mtime = opts.mtime;
    zip.add(f);
    return f;
  };
  const enc = new TextEncoder();
  add("about.csv").push(enc.encode((opts.bom ? "\uFEFF" : "") + aboutCsv(about)), true);
  for (const t of tables) {
    const f = add(fileName(t.name, ".csv"));
    writeCsvTable(t, time, (b) => f.push(b), { bom: opts.bom });
    f.push(new Uint8Array(0), true);
    if (failed) throw failed;
  }
  zip.end();
  if (failed) throw failed;
  return names;
}

/**
 * The workbook: an "About" sheet first, then the data sheets the plan lists (planExport with format "xlsx"; it must
 * have no problems). Time as seconds are number cells (nine-decimal format); date and time are text cells.
 */
export function writeXlsx(
  tables: ExportTable[], plan: ExportPlan, time: TimeSpec, about: string[][],
  sink: (chunk: Uint8Array, final: boolean) => void,
  opts: { maxRows?: number; maxCols?: number; mtime?: Date } = {},
): void {
  if (plan.problems.length) throw new RangeError("The export cannot be written: " + plan.problems.join(" "));
  if (about.length > EXCEL_MAX_ROWS) throw new RangeError(`The record of what was done has ${about.length} rows; a sheet holds ${EXCEL_MAX_ROWS}.`);
  const sheets: XlsxSheet[] = [{ name: "About", widths: [[0, 22], [1, 40]], maxRows: EXCEL_MAX_ROWS }];
  for (const p of plan.sheets) {
    sheets.push({
      name: p.sheet, freezeHeader: true, maxRows: opts.maxRows,
      secondsColumns: time.kind === "seconds" ? [0] : [],
      widths: [[0, time.kind === "seconds" ? 18 : 31]],
    });
  }
  const w = new XlsxWriter(sheets, sink, { maxCols: opts.maxCols, mtime: opts.mtime });
  w.beginSheet(0);
  for (const r of about) w.rowValues(r);
  plan.sheets.forEach((p, si) => {
    const tb = tables[p.table];
    w.beginSheet(si + 1);
    w.rowValues([timeHeader(time), ...tb.columns.map((c) => c.header)]);
    const n = tb.columns.length + 1;
    const texts = new Array<string>(n), kinds = new Array<number>(n);
    kinds[0] = time.kind === "seconds" ? K_NUM : K_STR;
    let r = -1;
    const end = p.firstRow + p.rows;
    // A table is walked once per sheet it spans; rows outside this sheet's range are passed over.
    tb.forEachRow((t, cells) => {
      r++;
      if (r < p.firstRow || r >= end) return;
      texts[0] = timeCell(t, time);
      for (let k = 0; k < cells.length; k++) {
        const v = cells[k];
        if (tb.columns[k].text) { texts[k + 1] = textCell(tb.columns[k], v); kinds[k + 1] = texts[k + 1] ? K_STR : K_EMPTY; }
        else if (Number.isNaN(v)) { texts[k + 1] = ""; kinds[k + 1] = K_EMPTY; }
        else if (Number.isFinite(v)) { texts[k + 1] = String(v); kinds[k + 1] = K_NUM; }
        else { texts[k + 1] = numberText(v); kinds[k + 1] = K_STR; }
      }
      w.row(texts, kinds);
    });
    if (r + 1 !== tb.rowCount) throw new Error(`Table "${tb.name}" gave ${r + 1} rows; ${tb.rowCount} were counted.`);
  });
  w.end();
}
