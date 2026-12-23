// Small helpers shared by the page's scripts (main.ts, ui-db.ts, ui-project.ts), and the interface through which the
// Databases and Project panels reach the rest of the page. Browser only.
import type { ToWorker, DbSummary, ChanReport } from "./worker.ts";
import type { FilterSpec } from "./trace.ts";
import type { Choices, MatchMode } from "./dbset.ts";
import type { CalcDef } from "./calc.ts";
import type { RefMap, Settings, TabName } from "./config.ts";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const nf = (n: number) => n.toLocaleString("en-GB");
export const mb = (b: number) => (b / (1024 * 1024)).toLocaleString("en-GB", { maximumFractionDigits: 1 });
export const size = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toLocaleString("en-GB", { maximumFractionDigits: 1 })} kB` : `${mb(b)} MB`);

/** An open log file as the panels see it. */
export interface LogFileView {
  id: number;
  name: string;
  size: number;
  /** SHA-256 in hex, or "" until the worker has computed it. */
  sha256: string;
  format: string | null;
  offset: number;
  channels: number[];
  /** Still being read (or not started): its frames and channels may change. */
  reading: boolean;
}

/** An open database as the panels see it; `bytes` are kept for "include the database text". */
export interface DbView { s: DbSummary; bytes: Uint8Array }

export type Mode = "chrono" | "fixed";
export type TimeMode = "start" | "abs" | "delta";

/** What the panels may ask of the page. */
export interface App {
  send(m: ToWorker): void;
  logs(): LogFileView[];
  dbs(): DbView[];
  assign: Record<string, string[]>;
  choices: Choices;
  /** Matching mode the visitor chose per channel key (absent = automatic). */
  modes: Record<string, MatchMode>;
  /** Per channel key, per database key: a matching mode that overrides the channel's. */
  dbModes: Record<string, Record<string, MatchMode>>;
  /** The mode in force on each channel, as the worker last reported it. */
  chanModes: Map<string, ChanReport>;
  /** Sends channel assignment and choices to the worker. */
  configChanged(): void;
  /** Opens log files, in the order given; returns the page's number for each. */
  addLogs(files: File[]): number[];
  /** Closes a log file, as its remove button does. */
  removeLog(fileId: number): void;
  addDbBytes(name: string, bytes: Uint8Array, encoding: string): void;
  rereadAs(fileId: number, format: string): void;
  setOffset(fileId: number, seconds: number): void;
  getFilter(): FilterSpec;
  setFilter(f: FilterSpec): void;
  getView(): { mode: Mode; timeMode: TimeMode; show: number | "all"; j1939: boolean; hideTp: boolean; compact: boolean };
  setView(v: { mode?: Mode; timeMode?: TimeMode; show?: number | "all"; j1939?: boolean; hideTp?: boolean; compact?: boolean }): void;
  openClashes(): void;
  /** Something the Setup tab's status line counts changed (files, databases, clashes). */
  setupChanged(): void;
  /** The calculated signals (Calculated tab), and replacing them (a loaded project). */
  getCalc(): CalcDef[];
  setCalc(defs: CalcDef[]): void;
  /** A log file's or database's entry folded to its heading, and folding it (configuration file). */
  folded(kind: "log" | "db", id: number): boolean;
  setFolded(kind: "log" | "db", id: number, folded: boolean): void;
  /** A database's "Save as DBC" encoding is UTF-8 (the default is Windows-1252), and setting it. */
  dbcUtf8(dbId: number): boolean;
  setDbcUtf8(dbId: number, on: boolean): void;
  /**
   * The settings of every tab for the configuration file (config.ts). `map` turns the page's file numbers into the
   * file list's indices; `dbIds` lists the page's numbers of the databases in the file's order.
   */
  getSettings(map: RefMap, dbIds: number[]): Settings;
  /**
   * Puts saved settings back: phase "early" what names no file (as soon as the file is loaded), phase "files" the rest
   * (once its files are open and read). Anything that cannot be put back is passed to `report`, now or later.
   */
  setSettings(s: Settings, map: RefMap, phase: "early" | "files", report: (text: string) => void): void;
  /** Asks the worker for the list of signals again and calls `fn` once it has answered. */
  whenCatalogue(fn: () => void): void;
  /** Opens a tab (when it can be used). */
  openTab(name: TabName): void;
}
