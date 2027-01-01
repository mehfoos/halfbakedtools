// The settings part of the configuration file (version 3): what the visitor set in each tab, beyond the file list,
// channel map, clash choices, filters and view of version 2 (project.ts). Pure: types, a reader that checks every
// field and lists what it leaves out, and the mapping between the page's file numbers and the file's own indices.
//
// Each section is written whole (every field, defaults included), so saving, loading and saving again gives the same
// text. A field the reader cannot use is listed in `errors` and replaced by its default; a section that is missing
// stays missing (an older file), and the page then leaves that part of itself as it is.
//
// Signals are named as the page names them (SigRef, signals.ts), with the page's file number replaced by the index of
// the file in the configuration's file list (-1 = a calculated signal). The rest of a reference (channel, definition
// "SHA-256 name@line", sender or identifier, signal name) does not depend on the order files were opened in.

import type { SigRef } from "./signals.ts";
import type { Scope } from "./search.ts";
import { SCOPES } from "./search.ts";
import type { GotoKind } from "./goto.ts";
import type { SignalStyle, LineMode, MarkerShape } from "./plot.ts";
import { MARKERS } from "./plot.ts";
import type { FaultTextRow } from "./faulttext.ts";
import { checkRow } from "./faulttext.ts";
import { CALC_FILE } from "./calc.ts";
import { DEFAULT_BUDGET } from "./store.ts";
import { DEFAULT_DM1_GAP_NS } from "./faults.ts";
import { DEFAULT_CYCLE_MULTIPLE } from "./health.ts";

/** A signal reference with the file given as its index in the configuration's file list (-1: calculated). */
export interface SavedRef { file: number; ch: number; pid: string; sa: number | null; id: number | null; ext: boolean; signal: string }

export type TabName = "setup" | "overview" | "trace" | "plots" | "diag" | "convert" | "calc";
export const TAB_NAMES: TabName[] = ["setup", "overview", "trace", "plots", "diag", "convert", "calc"];

export interface SetupState {
  /** Memory budget in MB as typed. */
  budget: string;
  /** "Start every file at zero" is chosen (files from before version 0.11.0 do not hold it: off). */
  ownZero: boolean;
  /** Sections and folded parts that are open. */
  open: { files: boolean; databases: boolean; channels: boolean; memory: boolean };
  /** Log files (indices into the file list) folded to their heading. */
  foldedFiles: number[];
  /** Databases (indices into the database list) folded to their heading. */
  foldedDbs: number[];
  /** Databases whose "Save as DBC" encoding is UTF-8 (the default is Windows-1252). */
  dbcUtf8: number[];
}

export interface TraceState {
  /** The last tab opened after Set-up ("setup" if none), "Trace beside plot", and the trace's share of the width when side by side. */
  tab: TabName;
  beside: boolean;
  split: number;
  open: { filters: boolean; claims: boolean };
  find: { query: string; scopes: Record<Scope, boolean>; matchCase: boolean; wholeWord: boolean };
  goto: { kind: GotoKind; text: string };
  /** Time order: the selected row (from 0; -1 none) and the rows shown with their signals. */
  sel: number;
  expanded: number[];
  /** One row per identifier: the position (a row of the view), whether it stays on the last row, the selected identifier and those expanded (the page's identifier keys). */
  pos: number;
  followEnd: boolean;
  fixedSel: number;
  fixedExpanded: number[];
  /** The row whose "Details" panel is open, or -1. */
  details: number;
}

export interface PlotSignalState { ref: SavedRef; style: SignalStyle; line: LineMode; markers: boolean; hidden: boolean }
export interface PlotAxisState { key: string; unit: string; side: "left" | "right"; auto: boolean; min: string; max: string }
export interface PlotPanelState { grid: boolean; signals: PlotSignalState[]; axes: PlotAxisState[]; axesOpen: boolean }
export interface PlotsState {
  kind: "time" | "xy";
  time: "rel" | "abs";
  drag: "pan" | "box";
  cursor: "a" | "b";
  /** The time range shown (ns on the plots' time line), or null: fit to all samples. */
  view: { t0: number; t1: number } | null;
  cursors: { a: number | null; b: number | null };
  search: string;
  /** The next new signal's place in the colour and marker order. */
  styleNext: number;
  panels: PlotPanelState[];
  xy: { x: SavedRef | null; y: SavedRef | null; base: "x" | "y"; rule: "previous" | "nearest"; age: string; lines: boolean };
}

export interface DiagState {
  gap: string;
  mult: string;
  userGap: string;
  userOver: boolean;
  rate: string;
  open: { settings: boolean; faultText: boolean };
  gapsOnly: boolean;
  /** The per-identifier tables that are open, by file name. */
  openTables: string[];
  faultText: FaultTextRow[];
}

export interface ConvertChannel { file: number; ch: number; write: boolean; as: string }
export interface ConvertState {
  part: "log" | "signals";
  log: {
    /** Files (indices) not ticked; every other file with frames is. */
    skipFiles: number[];
    format: "asc" | "trc" | "blf" | "candump";
    compress: boolean;
    ns: boolean;
    from: string;
    to: string;
    ids: string;
    idMode: "include" | "exclude";
    channels: ConvertChannel[];
  };
  signals: {
    chosen: SavedRef[];
    search: string;
    format: "csv" | "xlsx";
    layout: "own" | "common";
    base: "updates" | "step";
    step: string;
    fill: "previous" | "nearest" | "linear";
    age: string;
    time: "seconds" | "datetime";
    many: "split" | "stop";
    text: boolean;
  };
}

export type OverviewSort = "id" | "count" | "changes";
export const OVERVIEW_SORTS: OverviewSort[] = ["id", "count", "changes"];
export interface OverviewState {
  sort: OverviewSort;
  /** Every entry of "Worth a look" is listed. */
  all: boolean;
  /** The chosen stretch: the file's index and its own times in ns. */
  range: { file: number; t0: number; t1: number } | null;
}

export interface Settings { setup?: SetupState; overview?: OverviewState; trace?: TraceState; plots?: PlotsState; diag?: DiagState; convert?: ConvertState }

// ---------------------------------------------------------------- file numbers

/**
 * Between the page's file numbers and the configuration's indices. `fileIds[i]` is the page's number of the file at
 * index i, or null while that file is not open.
 */
export interface RefMap {
  fileOut(id: number): number | null;
  fileIn(i: number): number | null;
  refOut(r: SigRef): SavedRef | null;
  refIn(s: SavedRef): SigRef | null;
  /** Words for a saved signal, for reports. */
  words(s: SavedRef): string;
  /** The name of the file at index i, or "file i+1" when it is not known. */
  name(i: number): string;
}
export function refMap(fileIds: (number | null)[], names: string[] = []): RefMap {
  const fileOut = (id: number) => { const k = fileIds.indexOf(id); return k < 0 ? null : k; };
  const fileIn = (i: number) => fileIds[i] ?? null;
  return {
    fileOut,
    fileIn,
    refOut(r) {
      const file = r.file === CALC_FILE ? -1 : fileOut(r.file);
      return file === null ? null : { file, ch: r.ch, pid: r.pid, sa: r.sa, id: r.id, ext: r.ext, signal: r.signal };
    },
    refIn(s) {
      const file = s.file === -1 ? CALC_FILE : fileIn(s.file);
      return file === null ? null : { file, ch: s.ch, pid: s.pid, sa: s.sa, id: s.id, ext: s.ext, signal: s.signal };
    },
    words: (s) => refWords(s, (i) => names[i] ?? ""),
    name: (i) => names[i] || `file ${i + 1}`,
  };
}

// ---------------------------------------------------------------- defaults

export function defaultSetup(): SetupState {
  return { budget: String(DEFAULT_BUDGET / (1024 * 1024)), ownZero: false, open: { files: true, databases: true, channels: false, memory: false }, foldedFiles: [], foldedDbs: [], dbcUtf8: [] };
}
export function defaultOverview(): OverviewState { return { sort: "id", all: false, range: null }; }
export function defaultTrace(): TraceState {
  const scopes = {} as Record<Scope, boolean>;
  for (const s of SCOPES) scopes[s] = s !== "val";
  return {
    tab: "setup", beside: false, split: 0.5, open: { filters: false, claims: false },
    find: { query: "", scopes, matchCase: false, wholeWord: false }, goto: { kind: "row", text: "" },
    sel: -1, expanded: [], pos: -1, followEnd: true, fixedSel: -1, fixedExpanded: [], details: -1,
  };
}
export function defaultPlots(): PlotsState {
  return {
    kind: "time", time: "rel", drag: "pan", cursor: "a", view: null, cursors: { a: null, b: null }, search: "", styleNext: 0, panels: [],
    xy: { x: null, y: null, base: "x", rule: "previous", age: "", lines: false },
  };
}
export function defaultDiag(): DiagState {
  return { gap: String(DEFAULT_DM1_GAP_NS / 1e9), mult: String(DEFAULT_CYCLE_MULTIPLE), userGap: "", userOver: false, rate: "", open: { settings: false, faultText: false }, gapsOnly: false, openTables: [], faultText: [] };
}
export function defaultConvert(): ConvertState {
  return {
    part: "log",
    log: { skipFiles: [], format: "asc", compress: true, ns: false, from: "", to: "", ids: "", idMode: "include", channels: [] },
    signals: { chosen: [], search: "", format: "csv", layout: "own", base: "updates", step: "0.1", fill: "previous", age: "", time: "seconds", many: "split", text: false },
  };
}

// ---------------------------------------------------------------- reading

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isInt = (x: unknown): x is number => Number.isInteger(x);
const isBool = (x: unknown): x is boolean => typeof x === "boolean";
const oneOf = <T extends string>(list: readonly T[]) => (x: unknown): x is T => list.includes(x as T);
/** Longest text field read (a typed value or a search), so a damaged file cannot fill the page. */
const MAX_TEXT = 10_000;
const isText = (x: unknown): x is string => isStr(x) && x.length <= MAX_TEXT;

/**
 * Copies the fields of `src` that pass their check into `out` (which holds the defaults); each field present but not
 * usable is listed in `errors`. A field that is absent keeps its default silently only when `quiet` lists it.
 */
function fields<T extends object>(where: string, src: Record<string, unknown>, out: T, checks: { [K in keyof T]?: (x: unknown) => boolean }, errors: string[]): T {
  for (const k of Object.keys(checks) as (keyof T & string)[]) {
    if (!(k in src)) { errors.push(`${where}: "${k}" is missing; the default is used.`); continue; }
    const v = src[k];
    if (checks[k]!(v)) (out as Record<string, unknown>)[k] = v;
    else errors.push(`${where}: "${k}" is not usable (${short(v)}); the default is used.`);
  }
  return out;
}
const short = (v: unknown) => { const s = JSON.stringify(v) ?? String(v); return s.length > 40 ? s.slice(0, 40) + "…" : s; };

function readOpen<T extends Record<string, boolean>>(where: string, src: unknown, def: T, errors: string[]): T {
  const out = { ...def };
  if (!isObj(src)) { errors.push(`${where}: which parts are open is not usable; the defaults are used.`); return out; }
  return fields(where, src, out, Object.fromEntries(Object.keys(def).map((k) => [k, isBool])) as unknown as { [K in keyof T]?: (x: unknown) => boolean }, errors);
}

/** Indices below n, each once, in the order given; others are listed and left out. */
function readIndices(where: string, src: unknown, n: number, errors: string[]): number[] {
  if (!Array.isArray(src)) { errors.push(`${where} is not a list; it was left out.`); return []; }
  const out: number[] = [];
  for (const x of src) {
    if (isInt(x) && x >= 0 && x < n && !out.includes(x)) out.push(x);
    else errors.push(`${where}: ${short(x)} names no file or database of this configuration and was left out.`);
  }
  return out;
}

function readInts(where: string, src: unknown, min: number, errors: string[]): number[] {
  if (!Array.isArray(src)) { errors.push(`${where} is not a list; it was left out.`); return []; }
  const ok = src.filter((x) => isInt(x) && x >= min) as number[];
  if (ok.length < src.length) errors.push(`${where}: ${src.length - ok.length} entries are not whole numbers and were left out.`);
  return ok;
}

/** A saved signal reference, or null (listed in `errors`). */
export function readRef(where: string, x: unknown, nFiles: number, errors: string[]): SavedRef | null {
  const ok = isObj(x) && isInt(x.file) && (x.file === -1 || ((x.file as number) >= 0 && (x.file as number) < nFiles)) && isInt(x.ch) && isText(x.pid) && isText(x.signal)
    && (x.sa === null || (isInt(x.sa) && (x.sa as number) >= 0 && (x.sa as number) <= 255)) && (x.id === null || (isInt(x.id) && (x.id as number) >= 0)) && isBool(x.ext);
  if (!ok) { errors.push(`${where}: a signal reference is incomplete or names a file that is not in the configuration (${short(x)}); it was left out.`); return null; }
  return { file: x.file as number, ch: x.ch as number, pid: x.pid as string, sa: x.sa as number | null, id: x.id as number | null, ext: x.ext as boolean, signal: x.signal as string };
}

function readStyle(x: unknown): SignalStyle | null {
  if (!isObj(x) || !isStr(x.colour) || !/^#[0-9a-fA-F]{6}$/.test(x.colour) || !Array.isArray(x.dash) || x.dash.length > 8 || !x.dash.every((d) => isNum(d) && d >= 0 && d <= 100) || !MARKERS.includes(x.marker as MarkerShape)) return null;
  return { colour: x.colour, dash: [...(x.dash as number[])], marker: x.marker as MarkerShape };
}

function readSetup(src: unknown, nFiles: number, nDbs: number, errors: string[]): SetupState {
  const out = defaultSetup();
  if (!isObj(src)) { errors.push("Set-up settings are not usable and were left out."); return out; }
  fields("Set-up", src, out, { budget: isText, ...("ownZero" in src ? { ownZero: isBool } : {}) }, errors);
  out.open = readOpen("Set-up", src.open, out.open, errors);
  out.foldedFiles = readIndices("Set-up, folded files", src.foldedFiles, nFiles, errors);
  out.foldedDbs = readIndices("Set-up, folded databases", src.foldedDbs, nDbs, errors);
  out.dbcUtf8 = readIndices("Set-up, \"Save as DBC\" encodings", src.dbcUtf8, nDbs, errors);
  return out;
}

function readOverview(src: unknown, nFiles: number, errors: string[]): OverviewState {
  const out = defaultOverview();
  if (!isObj(src)) { errors.push("Overview settings are not usable and were left out."); return out; }
  fields("Overview", src, out, {
    sort: oneOf(OVERVIEW_SORTS), all: isBool,
    range: (x) => x === null || (isObj(x) && isInt(x.file) && (x.file as number) >= 0 && (x.file as number) < nFiles && isNum(x.t0) && isNum(x.t1) && x.t1 > x.t0),
  }, errors);
  if (out.range) out.range = { file: out.range.file, t0: out.range.t0, t1: out.range.t1 };
  return out;
}

function readTrace(src: unknown, errors: string[]): TraceState {
  const out = defaultTrace();
  if (!isObj(src)) { errors.push("Trace settings are not usable and were left out."); return out; }
  fields("Trace", src, out, {
    tab: oneOf(TAB_NAMES), beside: isBool, split: (x) => isNum(x) && x >= 0.3 && x <= 0.7,
    sel: (x) => isInt(x) && x >= -1, pos: (x) => isInt(x) && x >= -1, followEnd: isBool, fixedSel: isInt, details: (x) => isInt(x) && x >= -1,
  }, errors);
  out.open = readOpen("Trace", src.open, out.open, errors);
  out.expanded = readInts("Trace, rows shown with their signals", src.expanded, 0, errors);
  out.fixedExpanded = readInts("Trace, identifiers shown with their signals", src.fixedExpanded, 0, errors);
  if (isObj(src.find)) {
    const f = src.find;
    fields("Trace, find", f, out.find, { query: isText, matchCase: isBool, wholeWord: isBool }, errors);
    out.find.scopes = readOpen("Trace, find (where to search)", f.scopes, out.find.scopes, errors);
  } else errors.push("Trace: the find settings are not usable; the defaults are used.");
  if (isObj(src.goto)) fields("Trace, go to", src.goto, out.goto, { kind: oneOf(["row", "time", "clock"] as const), text: isText }, errors);
  else errors.push("Trace: the go-to settings are not usable; the defaults are used.");
  return out;
}

function readPlots(src: unknown, nFiles: number, errors: string[]): PlotsState {
  const out = defaultPlots();
  if (!isObj(src)) { errors.push("Plot settings are not usable and were left out."); return out; }
  fields("Plots", src, out, {
    kind: oneOf(["time", "xy"] as const), time: oneOf(["rel", "abs"] as const), drag: oneOf(["pan", "box"] as const), cursor: oneOf(["a", "b"] as const),
    search: isText, styleNext: (x) => isInt(x) && x >= 0,
    view: (x) => x === null || (isObj(x) && isNum(x.t0) && isNum(x.t1) && x.t1 > x.t0),
  }, errors);
  if (out.view) out.view = { t0: out.view.t0, t1: out.view.t1 };
  if (isObj(src.cursors)) {
    for (const k of ["a", "b"] as const) {
      const v = src.cursors[k];
      if (v === null || isNum(v)) out.cursors[k] = v;
      else errors.push(`Plots: cursor ${k.toUpperCase()} is not a time (${short(v)}); it was left out.`);
    }
  } else errors.push("Plots: the cursors are not usable and were left out.");
  if (Array.isArray(src.panels)) {
    src.panels.forEach((p: unknown, k: number) => {
      const where = `Plots, plot ${k + 1}`;
      if (!isObj(p) || !Array.isArray(p.signals) || !Array.isArray(p.axes)) { errors.push(`${where} is not usable and was left out.`); return; }
      const panel: PlotPanelState = { grid: true, signals: [], axes: [], axesOpen: false };
      fields(where, p, panel, { grid: isBool, axesOpen: isBool }, errors);
      for (const s of p.signals) {
        const ref = isObj(s) ? readRef(where, s.ref, nFiles, errors) : null;
        if (!isObj(s) || !ref) { if (!isObj(s)) errors.push(`${where}: a signal entry is not usable and was left out.`); continue; }
        const style = readStyle(s.style);
        if (!style) { errors.push(`${where}: the line style of ${ref.signal} is not usable and was left out.`); continue; }
        const sig: PlotSignalState = { ref, style, line: "step", markers: false, hidden: false };
        fields(`${where}, ${ref.signal}`, s, sig, { line: oneOf(["step", "straight"] as const), markers: isBool, hidden: isBool }, errors);
        panel.signals.push(sig);
      }
      for (const a of p.axes) {
        if (!isObj(a) || !isText(a.key) || !isText(a.unit)) { errors.push(`${where}: an axis entry is not usable and was left out.`); continue; }
        const ax: PlotAxisState = { key: a.key, unit: a.unit, side: "left", auto: true, min: "", max: "" };
        fields(`${where}, axis ${a.key}`, a, ax, { side: oneOf(["left", "right"] as const), auto: isBool, min: isText, max: isText }, errors);
        panel.axes.push(ax);
      }
      out.panels.push(panel);
    });
  } else errors.push("Plots: the list of plots is not usable and was left out.");
  if (isObj(src.xy)) {
    const x = src.xy;
    fields("Plots, XY", x, out.xy, { base: oneOf(["x", "y"] as const), rule: oneOf(["previous", "nearest"] as const), age: isText, lines: isBool }, errors);
    for (const k of ["x", "y"] as const) out.xy[k] = x[k] === null || x[k] === undefined ? null : readRef(`Plots, XY ${k.toUpperCase()}`, x[k], nFiles, errors);
  } else errors.push("Plots: the XY settings are not usable; the defaults are used.");
  return out;
}

function readDiag(src: unknown, errors: string[]): DiagState {
  const out = defaultDiag();
  if (!isObj(src)) { errors.push("Diagnostics settings are not usable and were left out."); return out; }
  fields("Diagnostics", src, out, { gap: isText, mult: isText, userGap: isText, userOver: isBool, rate: isText, gapsOnly: isBool }, errors);
  out.open = readOpen("Diagnostics", src.open, out.open, errors);
  if (Array.isArray(src.openTables) && src.openTables.every(isText)) out.openTables = [...new Set(src.openTables as string[])];
  else errors.push("Diagnostics: the list of open tables is not usable and was left out.");
  if (Array.isArray(src.faultText)) {
    const seen = new Set<string>();
    src.faultText.forEach((r: unknown, k: number) => {
      const row = isObj(r) && (r.sa === null || isNum(r.sa)) && isNum(r.spn) && isNum(r.fmi) && isText(r.text) && isText(r.note)
        ? { sa: r.sa as number | null, spn: r.spn as number, fmi: r.fmi as number, text: r.text as string, note: r.note as string } : null;
      const why = row ? checkRow(row) : "incomplete";
      const key = row ? `${row.sa ?? "*"}:${row.spn}:${row.fmi}` : "";
      if (!row || why) errors.push(`Fault texts: row ${k + 1} is not usable (${why}) and was left out.`);
      else if (seen.has(key)) errors.push(`Fault texts: row ${k + 1} repeats an earlier source address, SPN and FMI and was left out.`);
      else { seen.add(key); out.faultText.push(row); }
    });
  } else errors.push("Diagnostics: the fault text table is not usable and was left out.");
  return out;
}

function readConvert(src: unknown, nFiles: number, errors: string[]): ConvertState {
  const out = defaultConvert();
  if (!isObj(src)) { errors.push("Convert settings are not usable and were left out."); return out; }
  fields("Convert", src, out, { part: oneOf(["log", "signals"] as const) }, errors);
  if (isObj(src.log)) {
    const l = src.log;
    fields("Convert, log files", l, out.log, {
      format: oneOf(["asc", "trc", "blf", "candump"] as const), compress: isBool, ns: isBool, from: isText, to: isText, ids: isText, idMode: oneOf(["include", "exclude"] as const),
    }, errors);
    out.log.skipFiles = readIndices("Convert, files not ticked", l.skipFiles, nFiles, errors);
    if (Array.isArray(l.channels)) {
      for (const c of l.channels) {
        if (isObj(c) && isInt(c.file) && (c.file as number) >= 0 && (c.file as number) < nFiles && isInt(c.ch) && isBool(c.write) && isText(c.as)) out.log.channels.push({ file: c.file as number, ch: c.ch as number, write: c.write, as: c.as });
        else errors.push(`Convert, channels: an entry is not usable or names a file that is not in the configuration (${short(c)}); it was left out.`);
      }
    } else errors.push("Convert: the channel list is not usable and was left out.");
  } else errors.push("Convert: the log file settings are not usable; the defaults are used.");
  if (isObj(src.signals)) {
    const s = src.signals;
    fields("Convert, signals", s, out.signals, {
      search: isText, format: oneOf(["csv", "xlsx"] as const), layout: oneOf(["own", "common"] as const), base: oneOf(["updates", "step"] as const), step: isText,
      fill: oneOf(["previous", "nearest", "linear"] as const), age: isText, time: oneOf(["seconds", "datetime"] as const), many: oneOf(["split", "stop"] as const), text: isBool,
    }, errors);
    if (Array.isArray(s.chosen)) for (const r of s.chosen) { const ref = readRef("Convert, chosen signals", r, nFiles, errors); if (ref) out.signals.chosen.push(ref); }
    else errors.push("Convert: the chosen signals are not usable and were left out.");
  } else errors.push("Convert: the signal export settings are not usable; the defaults are used.");
  return out;
}

/** Reads the `settings` field of a configuration file. `nFiles`, `nDbs`: lengths of its file and database lists. */
export function readSettings(src: unknown, nFiles: number, nDbs: number, errors: string[]): Settings {
  const out: Settings = {};
  if (!isObj(src)) { errors.push("The settings part of the file is not usable and was left out."); return out; }
  if (src.setup !== undefined) out.setup = readSetup(src.setup, nFiles, nDbs, errors);
  if (src.overview !== undefined) out.overview = readOverview(src.overview, nFiles, errors);
  if (src.trace !== undefined) out.trace = readTrace(src.trace, errors);
  if (src.plots !== undefined) out.plots = readPlots(src.plots, nFiles, errors);
  if (src.diag !== undefined) out.diag = readDiag(src.diag, errors);
  if (src.convert !== undefined) out.convert = readConvert(src.convert, nFiles, errors);
  return out;
}

/** Words for a saved signal, for a report: "EngineSpeed (channel 1 of drive.asc, pt.dbc)". */
export function refWords(r: SavedRef, fileName: (i: number) => string): string {
  if (r.file === -1) return `${r.signal} (calculated)`;
  const at = r.pid.lastIndexOf("@");
  const db = at > 65 ? r.pid.slice(65, at) : r.pid;
  return `${r.signal} (channel ${r.ch} of ${fileName(r.file) || `file ${r.file + 1}`}, ${db})`;
}
