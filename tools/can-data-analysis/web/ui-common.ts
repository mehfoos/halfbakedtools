// Small helpers shared by the page's scripts (main.ts, ui-db.ts, ui-project.ts), and the interface through which the
// Databases and Project panels reach the rest of the page. Browser only.
import type { ToWorker, DbSummary, ChanReport } from "./worker.ts";
import type { FilterSpec } from "./trace.ts";
import type { Choices, MatchMode } from "./dbset.ts";
import type { CalcDef } from "./calc.ts";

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
  addLogs(files: File[]): void;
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
}
