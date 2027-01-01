// The trace's logic: filters, the list of rows a view shows (one file or several merged by time), the
// fixed-position state (one row per identifier, as of a chosen row), changed-byte marking and display formats.
// Pure: it works on FrameStore objects and plain numbers, so it runs in the worker and in tests alike.

import { F_EXT, F_FD, F_BRS, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FrameStore } from "./store.ts";

// ---------------------------------------------------------------- frame types and directions

export type FrameType = "data" | "remote" | "fd" | "fdbrs" | "error";
export const TYPE_WORD: Record<FrameType, string> = { data: "Data", remote: "Remote", fd: "FD", fdbrs: "FD+BRS", error: "Error frame" };

export function frameType(flags: number): FrameType {
  if (flags & F_ERR) return "error";
  if (flags & F_RTR) return "remote";
  if (flags & F_FD) return flags & F_BRS ? "fdbrs" : "fd";
  return "data";
}

export type Dir = "rx" | "tx" | "unknown";
export function frameDir(flags: number): Dir {
  if (flags & F_TX) return "tx";
  return flags & F_DIR_KNOWN ? "rx" : "unknown";
}

// ---------------------------------------------------------------- identifier rules

/** One identifier rule typed by the user. `ext` says which identifiers it matches: 29-bit (true) or 11-bit. */
export type IdRule =
  | { kind: "one"; ext: boolean; id: number }
  | { kind: "range"; ext: boolean; lo: number; hi: number }
  | { kind: "mask"; ext: boolean; value: number; mask: number };

const HEX = /^(?:0x)?([0-9a-f]{1,8})$/i;

/** Digits typed decide the identifier size: up to 3 hex digits = 11-bit, 4 to 8 = 29-bit. */
function hexToken(s: string): { v: number; ext: boolean } | null {
  const m = HEX.exec(s.trim());
  if (!m) return null;
  const v = parseInt(m[1], 16);
  const ext = m[1].length > 3;
  if (!ext && v > 0x7ff) return null;
  if (ext && v > 0x1fffffff) return null;
  return { v, ext };
}

/**
 * Parses an identifier list: hex identifiers separated by commas or spaces; `lo-hi` for a range;
 * `value/mask` for a mask (an identifier matches when identifier AND mask equals value AND mask).
 */
export function parseIdRules(text: string): { rules: IdRule[]; errors: string[] } {
  const rules: IdRule[] = [];
  const errors: string[] = [];
  for (const tok of text.split(/[\s,;]+/).filter(Boolean)) {
    let m: RegExpExecArray | null;
    if ((m = /^([^-/]+)-([^-/]+)$/.exec(tok))) {
      const a = hexToken(m[1]), b = hexToken(m[2]);
      if (!a || !b) { errors.push(tok); continue; }
      const ext = a.ext || b.ext;
      if (ext && Math.max(a.v, b.v) > 0x1fffffff) { errors.push(tok); continue; }
      rules.push({ kind: "range", ext, lo: Math.min(a.v, b.v), hi: Math.max(a.v, b.v) });
    } else if ((m = /^([^-/]+)\/([^-/]+)$/.exec(tok))) {
      const a = hexToken(m[1]), b = hexToken(m[2]);
      if (!a || !b) { errors.push(tok); continue; }
      rules.push({ kind: "mask", ext: a.ext || b.ext, value: a.v, mask: b.v });
    } else {
      const a = hexToken(tok);
      if (!a) { errors.push(tok); continue; }
      rules.push({ kind: "one", ext: a.ext, id: a.v });
    }
  }
  return { rules, errors };
}

export function matchId(rules: IdRule[], id: number, ext: boolean): boolean {
  for (const r of rules) {
    if (r.ext !== ext) continue;
    if (r.kind === "one" ? id === r.id : r.kind === "range" ? id >= r.lo && id <= r.hi : ((id & r.mask) >>> 0) === ((r.value & r.mask) >>> 0)) return true;
  }
  return false;
}

/** A list of numbers typed by the user (PGN, source or destination addresses): inclusive ranges. */
export type NumRule = [number, number];

/**
 * Parses a list of numbers: decimal (65226), or hexadecimal with 0x in front (0xFECA), separated by commas or spaces;
 * `lo-hi` is a range. Numbers above `max` are errors.
 */
export function parseNumRules(text: string, max: number): { rules: NumRule[]; errors: string[] } {
  const rules: NumRule[] = [];
  const errors: string[] = [];
  const num = (t: string): number | null => {
    const m = /^(?:0x([0-9a-f]{1,8})|([0-9]{1,9}))$/i.exec(t.trim());
    if (!m) return null;
    const v = m[1] !== undefined ? parseInt(m[1], 16) : parseInt(m[2], 10);
    return v <= max ? v : null;
  };
  for (const tok of text.split(/[\s,;]+/).filter(Boolean)) {
    const m = /^([^-]+)-([^-]+)$/.exec(tok);
    if (m) {
      const a = num(m[1]), b = num(m[2]);
      if (a === null || b === null) { errors.push(tok); continue; }
      rules.push([Math.min(a, b), Math.max(a, b)]);
    } else {
      const a = num(tok);
      if (a === null) { errors.push(tok); continue; }
      rules.push([a, a]);
    }
  }
  return { rules, errors };
}

function inRules(rules: NumRule[], v: number): boolean {
  for (const [lo, hi] of rules) if (v >= lo && v <= hi) return true;
  return false;
}

/** PGN, source and destination of a 29-bit identifier, without building an object (the view's hot loop). */
export function idPgn(id: number): number {
  const pgn = (id >>> 8) & 0x3ffff;
  return ((id >>> 16) & 0xff) < 240 ? pgn & 0x3ff00 : pgn;
}
export function idDa(id: number): number | null {
  return ((id >>> 16) & 0xff) < 240 ? (id >>> 8) & 0xff : null;
}

// ---------------------------------------------------------------- filters

export interface FilterSpec {
  /** Identifier list as typed (see parseIdRules). Empty = every identifier. */
  ids: string;
  idMode: "include" | "exclude";
  /** Channels to show; null = all. */
  channels: number[] | null;
  /** "session": J1939 transport sessions (one row each). */
  types: Record<FrameType | "event" | "session", boolean>;
  dirs: Record<Dir, boolean>;
  /** Time range in seconds on the view's time line; null = open. */
  from: number | null;
  to: number | null;
  /**
   * Text to find in the message name from the databases (any case). Empty = no test. When set, only frames whose
   * message name contains it are shown; frames with no message, error frames and events are hidden.
   */
  name: string;
  /**
   * J1939 lists (see parseNumRules): PGN, source address, destination address, each shown only or hidden. They test
   * 29-bit frames and transport sessions (a session's PGN is the one it carries). With "Show only these", 11-bit
   * frames, error frames and events are hidden, and so are PDU2 frames for a destination list (they have no
   * destination address).
   */
  pgns: string;
  pgnMode: "include" | "exclude";
  sas: string;
  saMode: "include" | "exclude";
  das: string;
  daMode: "include" | "exclude";
}

/** Tells whether the frame (file slot in the view, identifier, flags, channel) has a message name holding the text. */
export type NameTest = (slot: number, id: number, flags: number, ch: number) => boolean;

export function defaultFilter(): FilterSpec {
  return {
    ids: "", idMode: "include", channels: null,
    types: { data: true, remote: true, fd: true, fdbrs: true, error: true, event: true, session: true },
    dirs: { rx: true, tx: true, unknown: true },
    from: null, to: null, name: "",
    pgns: "", pgnMode: "include", sas: "", saMode: "include", das: "", daMode: "include",
  };
}

/** What the filter needs to know about a transport session row. */
export interface SessionFacts { pgn: number; sa: number; da: number; ch: number }

/** Tells whether transport session `k` of file `slot` has a message name holding the text. */
export type SessionNameTest = (slot: number, k: number) => boolean;

export interface CompiledFilter {
  frame(id: number, flags: number, ch: number, tNs: number, slot?: number): boolean;
  /** The same test without the time: its answer is the same for every frame with these fields. */
  kind(id: number, flags: number, ch: number, slot: number): boolean;
  /** The time range, ns on the view's time line. */
  lo: number;
  hi: number;
  event(ch: number | null, tNs: number): boolean;
  /** A transport session row: its facts, time (view line), the flags of its last frame (direction), file and index. */
  session(s: SessionFacts, tNs: number, flags: number, slot: number, k: number): boolean;
  /** True when it lets everything through (the view can skip testing). */
  all: boolean;
  errors: string[];
}

/**
 * Builds the row test. Rules:
 *  - Identifier rules apply to data, remote and FD frames. With "include" rules, only matching frames are shown
 *    (error frames and events have no identifier to match, so they are hidden); with "exclude" rules, matching frames
 *    are hidden and everything else is shown.
 *  - Channel, direction (frames only) and time apply to every row; an event with no channel passes the channel test.
 *  - Message name text applies to data, remote and FD frames through `nameTest` (the worker's database lookup); with
 *    it set, error frames and events are hidden (they have no message), and so is everything when no test is given.
 */
export function compileFilter(spec: FilterSpec, nameTest?: NameTest, sessName?: SessionNameTest): CompiledFilter {
  const { rules, errors } = parseIdRules(spec.ids);
  const pg = parseNumRules(spec.pgns ?? "", 0x3ffff), sa = parseNumRules(spec.sas ?? "", 255), da = parseNumRules(spec.das ?? "", 255);
  errors.push(...pg.errors, ...sa.errors, ...da.errors);
  const pgIn = spec.pgnMode !== "exclude", saIn = spec.saMode !== "exclude", daIn = spec.daMode !== "exclude";
  const jAny = pg.rules.length > 0 || sa.rules.length > 0 || da.rules.length > 0;
  /** A J1939 "show only these" list is set: rows with no J1939 fields are hidden. */
  const jInclude = (pg.rules.length > 0 && pgIn) || (sa.rules.length > 0 && saIn) || (da.rules.length > 0 && daIn);
  const jTest = (p: number, s: number, d: number | null): boolean => {
    if (pg.rules.length && inRules(pg.rules, p) !== pgIn) return false;
    if (sa.rules.length && inRules(sa.rules, s) !== saIn) return false;
    if (da.rules.length) {
      const hit = d !== null && inRules(da.rules, d);
      if (hit !== daIn) return false;
    }
    return true;
  };
  const chans = spec.channels ? new Set(spec.channels) : null;
  const lo = spec.from === null ? -Infinity : spec.from * 1e9;
  const hi = spec.to === null ? Infinity : spec.to * 1e9;
  const include = spec.idMode === "include" && rules.length > 0;
  const exclude = spec.idMode === "exclude" && rules.length > 0;
  const allTypes = Object.values(spec.types).every(Boolean);
  const allDirs = spec.dirs.rx && spec.dirs.tx && spec.dirs.unknown;
  const byName = !!(spec.name ?? "").trim();
  const all = rules.length === 0 && !chans && allTypes && allDirs && lo === -Infinity && hi === Infinity && !byName && !jAny;
  return {
    all, errors, lo, hi,
    frame(id, flags, ch, t, slot = 0) { return t >= lo && t <= hi && this.kind(id, flags, ch, slot); },
    kind(id, flags, ch, slot) {
      if (chans && !chans.has(ch)) return false;
      const type = frameType(flags);
      if (!spec.types[type]) return false;
      if (!spec.dirs[frameDir(flags)]) return false;
      if (type === "error") return !include && !byName && !jInclude;
      if (jAny) {
        if (flags & F_EXT) { if (!jTest(idPgn(id), id & 0xff, idDa(id))) return false; }
        else if (jInclude) return false;
      }
      if (byName && !(nameTest && nameTest(slot, id, flags, ch))) return false;
      if (include) return matchId(rules, id, (flags & F_EXT) !== 0);
      if (exclude) return !matchId(rules, id, (flags & F_EXT) !== 0);
      return true;
    },
    event(ch, t) {
      if (!spec.types.event || include || byName || jInclude) return false;
      if (t < lo || t > hi) return false;
      if (chans && ch !== null && !chans.has(ch)) return false;
      return true;
    },
    session(s, t, flags, slot, k) {
      // A session has no identifier of its own: "Show only these" identifiers hides it, as it hides events.
      if (spec.types.session === false || include) return false;
      if (t < lo || t > hi) return false;
      if (chans && !chans.has(s.ch)) return false;
      if (!spec.dirs[frameDir(flags)]) return false;
      // The destination of a PDU2 PGN carried by a broadcast announce is the global address; the PGN says broadcast.
      if (jAny && !jTest(s.pgn, s.sa, ((s.pgn >>> 8) & 0xff) < 240 ? s.da : null)) return false;
      if (byName && !(sessName && sessName(slot, k))) return false;
      return true;
    },
  };
}

// ---------------------------------------------------------------- views

/** A file in a view: its store and the shift (ns) that puts its times on the view's time line. */
export interface ViewFile { store: FrameStore; shift: number }

/**
 * The rows a view shows, in order. Row r is frame `row(r)` of file `slot(r)`; event `-1 - row(r)` when negative and
 * above -SESS_BASE; transport session `sessOf(row(r))` below that. The lists are left out when they say nothing: no
 * file list for one file, and no row list when row r is frame r (one file, nothing filtered), so that a view of a very
 * large file takes no memory.
 */
export class View {
  readonly n: number;
  private readonly file: Uint16Array | null;
  private readonly idx: Int32Array | null;
  constructor(n: number, file: Uint16Array | null, idx: Int32Array | null) { this.n = n; this.file = file; this.idx = idx; }
  slot(r: number): number { return this.file === null ? 0 : this.file[r]; }
  row(r: number): number { return this.idx === null ? r : this.idx[r]; }
}

/** Row indices below -SESS_BASE name transport sessions (events stay above: a store never holds 2^30 events). */
export const SESS_BASE = 0x40000000;
export const sessIdx = (k: number): number => -SESS_BASE - 1 - k;
export const sessOf = (idx: number): number => -SESS_BASE - 1 - idx;
export const isSess = (idx: number): boolean => idx < -SESS_BASE;

/**
 * What a view needs beyond the filter. `j1939(slot, ch)`: the channel is read as J1939, so its transport sessions get
 * rows; `hideTp`: on those channels, the TP.CM and TP.DT frames that belong to a session are left out (orphans stay).
 */
export interface ViewOpts { j1939?: (slot: number, ch: number) => boolean; hideTp?: boolean; sessName?: SessionNameTest }

/**
 * Shifts that merge files onto one time line. When every file states a calendar start time, files are placed by it
 * (the earliest start is time zero); otherwise, or when the visitor chose it (`ownZero`), each file's own time zero is
 * used. `offsets` (ns, one per file, from
 * the user; zero for now) is added on top. Returns the shifts and which rule was used.
 */
export function mergeShifts(starts: (number | null)[], offsets?: number[], ownZero = false): { shifts: number[]; byStart: boolean } {
  const byStart = !ownZero && starts.length > 0 && starts.every((s) => s !== null);
  const base = byStart ? Math.min(...(starts as number[])) : 0;
  const shifts = starts.map((s, f) => (byStart ? ((s as number) - base) * 1e6 : 0) + (offsets?.[f] ?? 0));
  return { shifts, byStart };
}

/** A growing list of rows of one file; `most` is the number it can never pass. */
class Rows {
  idx: Int32Array;
  n = 0;
  private readonly most: number;
  constructor(most: number) { this.most = most; this.idx = new Int32Array(Math.min(most, 1024)); }
  push(i: number): void {
    if (this.n === this.idx.length) this.room(1);
    this.idx[this.n++] = i;
  }
  /** Makes room for k more rows. */
  room(k: number): void {
    if (this.n + k <= this.idx.length) return;
    const ni = new Int32Array(Math.min(this.most, Math.max(this.n + k, this.idx.length * 2)));
    ni.set(this.idx.subarray(0, this.n));
    this.idx = ni;
  }
  done(): Int32Array { return this.idx.subarray(0, this.n); }
}

/**
 * The rows of one file that pass the filter, frames and events in file order (an event goes before frame `seq`); a
 * transport session goes right after its last frame, on channels read as J1939. Null: every frame and nothing else.
 */
function fileRows(f: ViewFile, filt: CompiledFilter, slot: number, opts: ViewOpts): Int32Array | null {
  const s = f.store, ev = s.events, ss = s.sessions;
  const isJ = opts.j1939 ?? (() => false);
  const hideTp = !!opts.hideTp && ss.length > 0;
  if (filt.all && !ss.some((x) => isJ(slot, x.ch)) && ev.every((e) => e.attached >= 0)) return null;
  const out = new Rows(s.count + ev.length + ss.length);
  // Whether each combination of identifier, channel, flags and length passes: 1 yes, 0 no, -1 not asked yet.
  const pass = new Int8Array(s.comboId.length).fill(-1);
  const test = (q: number) => (pass[q] = filt.kind(s.comboId[q], s.comboFlags[q], s.comboCh[q], slot) ? 1 : 0);
  const { lo, hi } = filt, shift = f.shift;
  let j = 0, q = 0;
  const event = () => {
    // An event attached to an error frame is shown on that frame's row, not as a row of its own.
    if (ev[j].attached < 0 && filt.event(ev[j].ch, s.eventTime(j) + shift)) out.push(-1 - j);
    j++;
  };
  const session = () => {
    const x = ss[q];
    if (isJ(slot, x.ch) && filt.session(x, x.end + shift, s.flags(x.after), slot, q)) out.push(sessIdx(q));
    q++;
  };
  for (let c = 0, base = 0; c < s.chunks.length; c++, base += s.chunkFrames) {
    const ch = s.chunks[c], n = ch.n, k = ch.k;
    const tp = hideTp ? ch.tp : null;
    if (ch.tMin + shift > hi || ch.tMax + shift < lo) {
      // No frame of this chunk is in the time range: only its events and sessions are looked at, in their order.
      for (;;) {
        const e = j < ev.length && ev[j].seq < base + n, x = q < ss.length && ss[q].after < base + n;
        if (e && (!x || ev[j].seq <= ss[q].after)) event(); else if (x) session(); else break;
      }
      continue;
    }
    const timed = ch.tMin + shift < lo || ch.tMax + shift > hi;
    out.room(n);
    for (let i = 0; i < n;) {
      // Up to `stop` no event or session comes between the frames.
      while (j < ev.length && ev[j].seq <= base + i) event();
      const stop = Math.min(n, j < ev.length ? ev[j].seq - base : n, q < ss.length ? Math.max(i, ss[q].after - base) + 1 : n);
      out.room(stop - i);
      for (; i < stop; i++) {
        const c1 = k[i], p = pass[c1];
        if (p === 0 || (p < 0 && test(c1) === 0)) continue;
        if (timed) { const t = ch.t(i) + shift; if (t < lo || t > hi) continue; }
        if (tp !== null && (tp[i >> 3] & (1 << (i & 7))) !== 0 && isJ(slot, s.comboCh[c1])) continue;
        out.idx[out.n++] = base + i;
      }
      while (q < ss.length && ss[q].after < base + i) session();
    }
  }
  while (j < ev.length) event();
  return out.done();
}

/** Time of row r of a view on the view's time line, ns. */
export function rowTime(files: ViewFile[], v: View, r: number): number {
  return fileRowTime(files[v.slot(r)], v.row(r));
}
function fileRowTime(f: ViewFile, i: number): number {
  return (i >= 0 ? f.store.t(i) : i < -SESS_BASE ? f.store.sessions[sessOf(i)].end : f.store.eventTime(-1 - i)) + f.shift;
}

/**
 * Builds a view. One file: its rows in file order. Several: each file's rows merged by time on the shared time line
 * (each file's own order is kept; on equal times the earlier file in the list comes first).
 */
export function buildView(files: ViewFile[], spec: FilterSpec, nameTest?: NameTest, opts: ViewOpts = {}): View {
  if (files.length > MAX_VIEW_FILES) throw new Error(`A view holds at most ${MAX_VIEW_FILES} files`);
  const filt = compileFilter(spec, nameTest, opts.sessName);
  if (files.length === 1) {
    const rows = fileRows(files[0], filt, 0, opts);
    return rows ? new View(rows.length, null, rows) : new View(files[0].store.count, null, null);
  }
  // One entry per file with rows left: the rows, how many are taken, and the time of the next one.
  const all = files.map((f, slot) => {
    const rows = fileRows(f, filt, slot, opts);
    return { slot, f, rows, n: rows ? rows.length : f.store.count, pos: 0, t: 0 };
  });
  const next = (p: (typeof all)[number]) => fileRowTime(p.f, p.rows ? p.rows[p.pos] : p.pos);
  const total = all.reduce((n, p) => n + p.n, 0);
  const file = new Uint16Array(total), idx = new Int32Array(total);
  // A heap with the earliest next row on top; on equal times the file earlier in the list.
  const heap = all.filter((p) => p.n > 0);
  const before = (a: number, b: number) => heap[a].t < heap[b].t || (heap[a].t === heap[b].t && heap[a].slot < heap[b].slot);
  const sink = (i: number) => {
    for (;;) {
      let m = i;
      if (2 * i + 1 < heap.length && before(2 * i + 1, m)) m = 2 * i + 1;
      if (2 * i + 2 < heap.length && before(2 * i + 2, m)) m = 2 * i + 2;
      if (m === i) return;
      const x = heap[i]; heap[i] = heap[m]; heap[m] = x;
      i = m;
    }
  };
  for (const p of heap) p.t = next(p);
  for (let i = (heap.length >> 1) - 1; i >= 0; i--) sink(i);
  for (let o = 0; heap.length;) {
    const p = heap[0];
    // Rows are taken from this file for as long as they come before the next row of every other file.
    let limit = Infinity, first = true;
    for (let c = 1; c <= 2 && c < heap.length; c++) {
      const x = heap[c];
      if (x.t < limit || (x.t === limit && x.slot < p.slot)) { limit = x.t; first = p.slot < x.slot; }
      else if (x.t === limit) first = first && p.slot < x.slot;
    }
    do {
      file[o] = p.slot;
      idx[o++] = p.rows ? p.rows[p.pos] : p.pos;
      if (++p.pos === p.n) break;
      p.t = next(p);
    } while (p.t < limit || (first && p.t === limit));
    if (p.pos === p.n) { const e = heap.pop()!; if (heap.length) heap[0] = e; }
    if (heap.length) sink(0);
  }
  return new View(total, file, idx);
}

/** Room for every store.idKey value (they are below 2^47); a view key adds the file's place in the view above it. */
export const SLOT_SPAN = 2 ** 47;
/** Files a view can hold so that view keys stay exact integers (64 * 2^47 = 2^53). */
export const MAX_VIEW_FILES = 64;

/** Identifier key of row r: file slot and store.idKey, so equal identifiers in two files stay apart; -1 for an event. */
export function rowKey(files: ViewFile[], v: View, r: number): number {
  const i = v.row(r), slot = v.slot(r);
  return i >= 0 ? slot * SLOT_SPAN + files[slot].store.key(i) : -1;
}

/** The next row after `from` (dir 1) or before it (dir -1) with this identifier key, or -1. */
export function findKey(files: ViewFile[], v: View, from: number, dir: 1 | -1, key: number): number {
  for (let r = from + dir; r >= 0 && r < v.n; r += dir) if (rowKey(files, v, r) === key) return r;
  return -1;
}

/** The first row at or after time tNs (view time line), or v.n. Rows are assumed to be in time order. */
export function rowAtTime(files: ViewFile[], v: View, tNs: number): number {
  let lo = 0, hi = v.n;
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (rowTime(files, v, mid) < tNs) lo = mid + 1; else hi = mid; }
  return lo;
}

// ---------------------------------------------------------------- fixed position

/** State of one identifier as of a position: rows are row numbers in the view. */
export interface IdState { count: number; first: number; prev: number; last: number }

/** Anything with rows and an identifier key per row (-1 = not a frame). */
export interface KeySource { n: number; keyAt(r: number): number }

/**
 * Per-identifier state as of a row, for the fixed-position trace. Moving forward is incremental; moving back
 * restarts from the nearest saved checkpoint (one every `every` rows), so stepping and dragging the slider stay quick
 * on long recordings.
 */
export class FixedTracker {
  private src: KeySource;
  private every: number;
  private done = 0; // rows processed: state covers rows [0, done)
  private state = new Map<number, IdState>();
  private checkpoints: { done: number; state: Map<number, IdState> }[] = [];
  constructor(src: KeySource, every = Math.max(65536, Math.ceil(src.n / 64))) {
    this.src = src;
    this.every = every;
  }
  private static copy(m: Map<number, IdState>): Map<number, IdState> {
    const c = new Map<number, IdState>();
    for (const [k, v] of m) c.set(k, { ...v });
    return c;
  }
  /** State including row `pos` (pos = -1 gives the empty state). */
  at(pos: number): Map<number, IdState> {
    const target = Math.max(0, Math.min(this.src.n, pos + 1));
    if (target < this.done) {
      let cp: { done: number; state: Map<number, IdState> } | null = null;
      for (const c of this.checkpoints) if (c.done <= target && (!cp || c.done > cp.done)) cp = c;
      this.done = cp ? cp.done : 0;
      this.state = cp ? FixedTracker.copy(cp.state) : new Map();
    }
    while (this.done < target) {
      const r = this.done;
      const key = this.src.keyAt(r);
      if (key >= 0) {
        const s = this.state.get(key);
        if (s) { s.count++; s.prev = s.last; s.last = r; }
        else this.state.set(key, { count: 1, first: r, prev: -1, last: r });
      }
      this.done++;
      if (this.done % this.every === 0 && !this.checkpoints.some((c) => c.done === this.done)) {
        this.checkpoints.push({ done: this.done, state: FixedTracker.copy(this.state) });
      }
    }
    return this.state;
  }
}

/**
 * Which bytes of `cur` differ from `prev`, the identifier's previous frame. A byte present in only one of them counts
 * as changed. Null when there is no previous frame (nothing to compare with).
 */
export function changedBytes(prev: Uint8Array | null, cur: Uint8Array): boolean[] | null {
  if (!prev) return null;
  const out: boolean[] = [];
  for (let k = 0; k < cur.length; k++) out.push(k >= prev.length || prev[k] !== cur[k]);
  return out;
}

// ---------------------------------------------------------------- display

/** Identifier in hex: 3 digits for 11-bit, 8 for 29-bit. */
export function fmtId(id: number, ext: boolean): string {
  return id.toString(16).toUpperCase().padStart(ext ? 8 : 3, "0");
}

export function fmtBytes(b: ArrayLike<number>): string {
  let s = "";
  for (let k = 0; k < b.length; k++) s += (k ? " " : "") + (b[k] < 16 ? "0" : "") + b[k].toString(16).toUpperCase();
  return s;
}

/** Seconds with 6 decimals (µs) from ns; "NA" for null. */
export function fmtSeconds(ns: number | null, digits = 6): string {
  if (ns === null || !Number.isFinite(ns)) return "NA";
  return (ns / 1e9).toFixed(digits);
}

/**
 * Calendar time as "YYYY-MM-DD hh:mm:ss.ffffff" from the file's start (ms, read as UTC as FileInfo.start says) plus
 * t ns. The text has no time zone unless the file gives one (candump: UTC).
 */
export function fmtDateTime(startMs: number, tNs: number, utc: boolean): string {
  const totalUs = Math.round(startMs * 1000 + tNs / 1000);
  const sec = Math.floor(totalUs / 1e6);
  const us = totalUs - sec * 1e6;
  const d = new Date(sec * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}.${p(us, 6)}${utc ? " UTC" : ""}`;
}

/**
 * A physical value as the trace shows it: 15 significant digits with trailing zeros trimmed, so the last-digit noise
 * of 64-bit float arithmetic is hidden (1.64 x 150 - 7 is 238.99999999999997 as a float; shown "239"). Whole
 * numbers up to 2^53 are exact in a 64-bit float and shown in full. This is display only: the value is not changed,
 * and fmtPhysFull gives it in full (details panel, tooltip). "NA" for null.
 */
export function fmtPhys(v: number | null): string {
  if (v === null) return "NA";
  if (Number.isSafeInteger(v)) return String(v);
  const t = v.toPrecision(15);
  const e = t.indexOf("e");
  let m = e < 0 ? t : t.slice(0, e);
  if (m.includes(".")) m = m.replace(/0+$/, "").replace(/\.$/, "");
  return e < 0 ? m : m + t.slice(e);
}

/** A physical value in full: the shortest text that gives back the same 64-bit float. "NA" for null. */
export function fmtPhysFull(v: number | null): string {
  return v === null ? "NA" : String(v);
}
