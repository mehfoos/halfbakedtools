// The project file: the tool's whole set-up saved as one .json file the visitor downloads, and read back. Pure.
// Files are named, not stored: logs by name, size and SHA-256; databases by name, SHA-256 and text encoding. A
// browser cannot reopen a file by path, so loading a project lists the files it needs and the visitor drops them in
// again; they are matched by SHA-256. The database text can be put in the file on request (off by default, owner
// decision D14). The SAE J1939 Digital Annex is never put in it, even when the visitor asks for the database text: it is
// the visitor's licensed copy (plan, "Saving and loading"). Nothing here touches the network.
//
// Version 2 (phase 4, J1939) adds: matching modes per channel and per database on a channel, the database kind
// ("annex"), the PGN, source and destination filters, the "J1939 transport sessions" row type, the J1939 view
// settings, and the clash choice "match on source address". Version 1 files are read as before. Phase 8 adds the
// optional field `calculated` (calculated signals) without a new version number.
//
// Version 3 (22 Dec 2026; the page calls the file a "configuration") adds `settings`: everything else the visitor set
// in each tab (plots, cursors and zoom, find and go to, the selected row, Diagnostics and Convert settings, the fault
// text table, folded sections; config.ts). The version number changed so that an older page refuses the file rather
// than quietly leaving most of it out. Versions 1 and 2 are read as before, with no settings.

import type { FilterSpec } from "./trace.ts";
import type { Choices, MessageChoice } from "./dbset.ts";
import type { MatchMode } from "./j1939types.ts";
import { defaultFilter } from "./trace.ts";
import type { CalcDef } from "./calc.ts";
import { readCalcDefs } from "./calc.ts";
import type { Settings } from "./config.ts";
import { readSettings } from "./config.ts";

export const PROJECT_KIND = "halfbakedtools.com/can-data-analysis project";
/** Version of the project file layout. A reader refuses a newer one it does not know. */
export const PROJECT_VERSION = 3;

const MODES: MatchMode[] = ["id", "pgn", "pgn-sa", "pgn-sa-da"];
const isMode = (x: unknown): x is MatchMode => MODES.includes(x as MatchMode);

export interface ProjectLog {
  name: string;
  size: number;
  sha256: string;
  /** Format the file was read as (detected or chosen), e.g. "asc". */
  format: string | null;
  /** Time offset in seconds the visitor typed (merged view). */
  offset: number;
}

export interface ProjectDb {
  name: string;
  size: number;
  sha256: string;
  encoding: string;
  /** The file's bytes in base64, only when the visitor asked for the text to be included (never for an Annex). */
  base64?: string;
  /** "annex": the visitor's J1939 Digital Annex (.xlsx); absent: a DBC file. */
  kind?: "annex";
}

/**
 * Settings of one channel of one log that differ from the defaults: the databases that apply (absent = all), the
 * matching mode (absent = automatic) and per-database modes (index into `databases`).
 */
export interface ProjectChannel { file: number; ch: number; databases?: number[]; mode?: MatchMode; dbModes?: { db: number; mode: MatchMode }[] }

export interface ProjectView {
  mode: "chrono" | "fixed";
  timeMode: "start" | "abs" | "delta";
  /** Which file the trace shows: index into `files`, or "all" (merged). */
  show: number | "all";
  /** "Show J1939 columns" on every channel, whatever its matching mode. */
  j1939: boolean;
  /** "Hide transport packets" (TP.CM and TP.DT frames that belong to a session). */
  hideTp: boolean;
  /**
   * "Compact" (smaller rows and toolbars, large screens). Optional, added 22 Dec 2026 without a new version: left out
   * when off, and an older page ignores it.
   */
  compact?: boolean;
}

export interface Project {
  kind: typeof PROJECT_KIND;
  version: number;
  saved: string;
  files: ProjectLog[];
  databases: ProjectDb[];
  channels: ProjectChannel[];
  /** Clash choices, keyed by database file name and SHA-256 (dbset.ts). */
  choices: Choices;
  filter: FilterSpec;
  view: ProjectView;
  /**
   * Calculated signals (phase 8; calc.ts). Optional, so the version stays 2: a page that does not know the field reads
   * the rest of the file as before and leaves the calculated signals out.
   */
  calculated?: CalcDef[];
  /** Version 3: the settings of each tab (config.ts). Absent in older files. */
  settings?: Settings;
}

// ---------------------------------------------------------------- SHA-256

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
  0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
  0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
  0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/**
 * SHA-256 fed in pieces, for files too large to hold at once (the browser's own crypto.subtle.digest needs the whole
 * file in memory). Written from the algorithm in FIPS 180-4, section 6.2; checked against crypto.subtle in tests.
 */
export class Sha256 {
  private h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  private w = new Uint32Array(64);
  private buf = new Uint8Array(64);
  private used = 0;
  private total = 0;

  update(bytes: Uint8Array): this {
    let p = 0;
    this.total += bytes.length;
    if (this.used) {
      const n = Math.min(64 - this.used, bytes.length);
      this.buf.set(bytes.subarray(0, n), this.used);
      this.used += n;
      p = n;
      if (this.used < 64) return this;
      this.block(this.buf, 0);
      this.used = 0;
    }
    for (; p + 64 <= bytes.length; p += 64) this.block(bytes, p);
    if (p < bytes.length) { this.buf.set(bytes.subarray(p), 0); this.used = bytes.length - p; }
    return this;
  }

  /** The digest in lower-case hex. The object cannot be used after this. */
  hex(): string {
    const bits = this.total * 8;
    const pad = new Uint8Array(((this.used < 56 ? 56 : 120) - this.used) + 8);
    pad[0] = 0x80;
    const hi = Math.floor(bits / 0x100000000), lo = bits >>> 0;
    const e = pad.length;
    pad[e - 8] = hi >>> 24; pad[e - 7] = hi >>> 16; pad[e - 6] = hi >>> 8; pad[e - 5] = hi;
    pad[e - 4] = lo >>> 24; pad[e - 3] = lo >>> 16; pad[e - 2] = lo >>> 8; pad[e - 1] = lo;
    const total = this.total;
    this.update(pad);
    this.total = total;
    return [...this.h].map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  private block(b: Uint8Array, p: number): void {
    const w = this.w, h = this.h;
    for (let t = 0; t < 16; t++) w[t] = (b[p + 4 * t] << 24) | (b[p + 4 * t + 1] << 16) | (b[p + 4 * t + 2] << 8) | b[p + 4 * t + 3];
    for (let t = 16; t < 64; t++) {
      const x = w[t - 15], y = w[t - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let a = h[0], bb = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let t = 0; t < 64; t++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const t1 = (hh + S1 + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t2 = (S0 + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += bb; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
}

/** SHA-256 of bytes in hex, with the platform's crypto.subtle (browser and Node alike). */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>));
  return [...d].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------- base64 (embedded database text)

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
  return btoa(s);
}
export function fromBase64(text: string): Uint8Array {
  const s = atob(text);
  const out = new Uint8Array(s.length);
  for (let k = 0; k < s.length; k++) out[k] = s.charCodeAt(k);
  return out;
}

// ---------------------------------------------------------------- writing and reading

export function serialiseProject(p: Project): string { return JSON.stringify(p, null, 1) + "\n"; }

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isSha = (x: unknown): x is string => isStr(x) && /^[0-9a-f]{64}$/.test(x);

/**
 * Reads a project file's text. Anything it cannot use is listed in `errors`, in words, and left out; a file of
 * another kind or a newer version is refused (project null).
 */
export function parseProject(text: string): { project: Project | null; errors: string[] } {
  const errors: string[] = [];
  let j: unknown;
  try { j = JSON.parse(text); } catch (e) { return { project: null, errors: [`Not a JSON file: ${(e as Error).message}`] }; }
  if (!isObj(j) || j.kind !== PROJECT_KIND) return { project: null, errors: ["This is not a configuration (or project) file of this tool."] };
  if (!isNum(j.version) || j.version < 1) return { project: null, errors: ["The configuration file has no valid version number."] };
  if (j.version > PROJECT_VERSION) return { project: null, errors: [`The configuration file is version ${j.version}; this page reads up to version ${PROJECT_VERSION}. A newer version of the tool wrote it.`] };

  const files: ProjectLog[] = [];
  (Array.isArray(j.files) ? j.files : []).forEach((f: unknown, k: number) => {
    if (isObj(f) && isStr(f.name) && isNum(f.size) && isSha(f.sha256)) {
      files.push({ name: f.name, size: f.size, sha256: f.sha256, format: isStr(f.format) ? f.format : null, offset: isNum(f.offset) ? f.offset : 0 });
    } else { errors.push(`Log file entry ${k + 1} is incomplete and was left out.`); files.push(null as unknown as ProjectLog); }
  });
  const databases: ProjectDb[] = [];
  (Array.isArray(j.databases) ? j.databases : []).forEach((d: unknown, k: number) => {
    if (isObj(d) && isStr(d.name) && isSha(d.sha256)) {
      const e: ProjectDb = { name: d.name, size: isNum(d.size) ? d.size : -1, sha256: d.sha256, encoding: d.encoding === "utf-8" ? "utf-8" : "windows-1252" };
      if (d.kind === "annex") e.kind = "annex";
      else if (isStr(d.base64)) e.base64 = d.base64;
      databases.push(e);
    } else { errors.push(`Database entry ${k + 1} is incomplete and was left out.`); databases.push(null as unknown as ProjectDb); }
  });
  const channels: ProjectChannel[] = [];
  for (const c of Array.isArray(j.channels) ? j.channels : []) {
    const dbsOk = c && isObj(c) && (c.databases === undefined || (Array.isArray(c.databases) && c.databases.every(isNum) && (c.databases as number[]).every((d) => !!databases[d])));
    if (isObj(c) && isNum(c.file) && isNum(c.ch) && files[c.file] && dbsOk) {
      const e: ProjectChannel = { file: c.file, ch: c.ch };
      if (Array.isArray(c.databases)) e.databases = c.databases as number[];
      if (c.mode !== undefined) { if (isMode(c.mode)) e.mode = c.mode; else errors.push(`A channel's matching mode "${String(c.mode)}" is not known and was left out.`); }
      if (Array.isArray(c.dbModes)) {
        const ok = c.dbModes.filter((x: unknown) => isObj(x) && isNum(x.db) && !!databases[x.db as number] && isMode(x.mode)) as { db: number; mode: MatchMode }[];
        if (ok.length < c.dbModes.length) errors.push("A channel's database matching mode names a database that is not in the project, or an unknown mode, and was left out.");
        if (ok.length) e.dbModes = ok.map((x) => ({ db: x.db, mode: x.mode }));
      }
      channels.push(e);
    } else errors.push("A channel's database list names a file that is not in the project and was left out.");
  }
  const choices: Choices = { messages: {}, priority: {} };
  if (isObj(j.choices)) {
    if (isObj(j.choices.messages)) for (const [k, v] of Object.entries(j.choices.messages)) {
      if (isObj(v) && isStr(v.pick)) choices.messages[k] = { pick: v.pick } as MessageChoice;
      else if (isObj(v) && v.both === true) choices.messages[k] = { both: true };
      else if (isObj(v) && v.bySa === true) choices.messages[k] = { bySa: true };
    }
    if (isObj(j.choices.priority)) for (const [k, v] of Object.entries(j.choices.priority)) if (Array.isArray(v) && v.every(isStr)) choices.priority[k] = v;
  }
  const filter = defaultFilter();
  if (isObj(j.filter)) {
    const f = j.filter;
    if (isStr(f.ids)) filter.ids = f.ids;
    if (f.idMode === "exclude") filter.idMode = "exclude";
    if (Array.isArray(f.channels) && f.channels.every(isNum)) filter.channels = f.channels;
    if (isObj(f.types)) for (const k of Object.keys(filter.types) as (keyof FilterSpec["types"])[]) if (typeof f.types[k] === "boolean") filter.types[k] = f.types[k] as boolean;
    if (isObj(f.dirs)) for (const k of Object.keys(filter.dirs) as (keyof FilterSpec["dirs"])[]) if (typeof f.dirs[k] === "boolean") filter.dirs[k] = f.dirs[k] as boolean;
    if (isNum(f.from)) filter.from = f.from;
    if (isNum(f.to)) filter.to = f.to;
    if (isStr(f.name)) filter.name = f.name;
    for (const [k, m] of [["pgns", "pgnMode"], ["sas", "saMode"], ["das", "daMode"]] as const) {
      if (isStr(f[k])) filter[k] = f[k] as string;
      if (f[m] === "exclude") filter[m] = "exclude";
    }
  }
  const view: ProjectView = { mode: "chrono", timeMode: "start", show: "all", j1939: false, hideTp: true };
  if (isObj(j.view)) {
    if (j.view.mode === "fixed") view.mode = "fixed";
    if (j.view.j1939 === true) view.j1939 = true;
    if (j.view.hideTp === false) view.hideTp = false;
    if (j.view.compact === true) view.compact = true;
    if (j.view.timeMode === "abs" || j.view.timeMode === "delta") view.timeMode = j.view.timeMode;
    if (isNum(j.view.show) && files[j.view.show]) view.show = j.view.show;
  }
  // Entries left out above were kept as holes so indices stayed right; channels and view were checked against them.
  // Holes now become entries that can never match (no file has an empty SHA-256), keeping every index valid.
  const hole = { name: "", size: -1, sha256: "", format: null, offset: 0, encoding: "windows-1252" };
  return {
    project: {
      kind: PROJECT_KIND, version: j.version, saved: isStr(j.saved) ? j.saved : "",
      files: files.map((f) => f ?? { ...hole }), databases: databases.map((d) => d ?? { ...hole }), channels, choices, filter, view,
      ...(j.calculated !== undefined ? { calculated: readCalcDefs(j.calculated, errors) } : {}),
      ...(j.settings !== undefined && j.version >= 3 ? { settings: readSettings(j.settings, files.length, databases.length, errors) } : {}),
    },
    errors,
  };
}

// ---------------------------------------------------------------- matching files offered again

export interface Offered { name: string; size: number; sha256: string }

export type NeedState =
  | { state: "found"; offered: number }
  | { state: "wrong"; offered: number; sha256: string }   // same name, different SHA-256: not used
  | { state: "missing" };

/**
 * Which needed files the offered files supply. Matching is by SHA-256 only (equal content, whatever the name);
 * a file with the same name but a different SHA-256 is reported, not used. Each offered file supplies one need.
 */
export function matchFiles(needed: { name: string; sha256: string }[], offered: Offered[]): NeedState[] {
  const used = new Set<number>();
  const out: NeedState[] = needed.map((n) => {
    if (!n.sha256) return { state: "missing" };
    let k = offered.findIndex((o, i) => !used.has(i) && o.sha256 === n.sha256 && o.name === n.name);
    if (k < 0) k = offered.findIndex((o, i) => !used.has(i) && o.sha256 === n.sha256);
    if (k >= 0) { used.add(k); return { state: "found", offered: k }; }
    return { state: "missing" };
  });
  needed.forEach((n, i) => {
    if (out[i].state !== "missing") return;
    const k = offered.findIndex((o, j) => !used.has(j) && o.name === n.name && o.sha256 && o.sha256 !== n.sha256);
    if (k >= 0) out[i] = { state: "wrong", offered: k, sha256: offered[k].sha256 };
  });
  return out;
}
