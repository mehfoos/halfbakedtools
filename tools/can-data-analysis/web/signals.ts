// Decoded signals for plots and export: the list of signals a log can give (from the messages its frames match in
// the loaded databases) and the decoding of chosen signals into Series (series.ts). Pure: it reads frames through
// FrameStore's accessors and finds messages through a lookup the caller gives (the worker passes the database set,
// so each channel's matching mode, clash choices and channel assignment apply exactly as in the trace).
//
// Which frames make one signal's samples:
//  - The signal belongs to one definition of a message (database and line: Party.pid). On a channel matched by the
//    whole identifier, the samples come from the frames of one identifier. On a channel matched by PGN (J1939), one
//    definition can match frames from several source addresses, which are different senders: each source address is
//    its own entry, so values from two senders are never mixed in one line.
//  - Remote frames carry no data and give no sample. Error frames give none. A frame whose definitions clash and wait
//    for a choice gives none (the list says how many messages wait).
//  - J1939 transport sessions that completed are decoded like frames, at the time of their last frame; sessions that
//    did not complete give no sample (their bytes are not known).
//  - A multiplexed signal that a frame does not carry gives no sample there. A signal the decoder cannot compute
//    (frame too short, raw value out of range) gives an NA sample: the frame was there, its value is not known.
//  - Times are the file's own plus the shift that places the file on the shared time line (as the trace merges
//    files). A file whose times go backwards gives its samples sorted by time (stable), and says how many moved.
import { F_ERR, F_EXT, F_RTR } from "./frames.ts";
import type { DbMessage, DbSignal, DecodedSignal } from "./dbtypes.ts";
import { decodeMessage } from "./decode.ts";
import type { Party, Resolution, MatchFields } from "./dbset.ts";
import type { TpSession } from "./j1939types.ts";
import type { Series } from "./series.ts";

/** What the decoding needs from a file's frame store (FrameStore has all of it). */
export interface SignalFrames {
  count: number;
  t(i: number): number;
  id(i: number): number;
  ch(i: number): number;
  flags(i: number): number;
  data(i: number): Uint8Array;
  ids: Map<number, { ch: number; id: number; ext: boolean; err: boolean; count: number }>;
  sessions: readonly (TpSession & { after: number })[];
}

/** One open file as the signal code sees it. */
export interface SignalFile {
  fileId: number;
  name: string;
  store: SignalFrames;
  /** ns added to the file's times to place it on the shared time line. */
  shift: number;
  /** The message lookup for a frame on a channel of this file (null: none), and for a transport session. */
  resolve(ch: number, id: number, ext: boolean): Resolution | null;
  resolveSession(s: TpSession): Resolution | null;
}

/** Names one signal: the file, the channel, the definition (pid), the sender (J1939) or identifier, the signal. */
export interface SigRef {
  file: number;
  ch: number;
  pid: string;
  /** J1939 matching: the source address; null on channels matched by the whole identifier. */
  sa: number | null;
  /** Whole-identifier matching: the identifier and its length; null on J1939 matching. */
  id: number | null;
  ext: boolean;
  signal: string;
}

export interface CatSignal {
  name: string;
  longName?: string;
  unit: string;
  bits: number;
  /** Has a value table: shown as states, exported by previous value only. */
  states: boolean;
  /** Present only under multiplexing. */
  mux: boolean;
  comment?: string;
  /** J1939 suspect parameter number, from the signal's SPN attribute (DBC) or the Digital Annex; for the pickers' search. */
  spn?: number;
}

/** One message as a source of signals: a definition, matched on one channel of one file, from one sender. */
export interface CatMessage {
  /** Stable text naming this entry (file, channel, definition, sender), for the page's lists. */
  key: string;
  file: number;
  fileName: string;
  ch: number;
  pid: string;
  dbName: string;
  msgName: string;
  /** The message's name when `msgName` is its long name (formula references accept both). */
  msgShort?: string;
  sa: number | null;
  id: number | null;
  ext: boolean;
  /** Frames matched (data and remote), and complete transport sessions matched. */
  frames: number;
  sessions: number;
  signals: CatSignal[];
}

export interface Catalogue {
  messages: CatMessage[];
  /** Identifiers (per file and channel) whose definitions clash and wait for a choice: nothing decoded for them. */
  waiting: number;
}

const partiesOf = (r: Resolution | null): Party[] => (!r || r.kind === "clash" ? [] : r.kind === "one" ? [r.party] : r.parties);
const isPgnMode = (p: Party) => p.mode !== "id";

export function refKey(r: SigRef): string { return `${r.file}|${r.ch}|${r.pid}|${r.sa ?? ""}|${r.id ?? ""}|${r.ext ? 1 : 0}|${r.signal}`; }
function msgKey(file: number, ch: number, pid: string, sa: number | null, id: number | null, ext: boolean): string {
  return `${file}|${ch}|${pid}|${sa ?? ""}|${id ?? ""}|${ext ? 1 : 0}`;
}

function catSignal(s: DbSignal): CatSignal {
  const c: CatSignal = { name: s.name, unit: s.unit, bits: s.length, states: !!s.values && s.values.length > 0, mux: s.mux.when !== null || !!s.muxRanges };
  if (s.longName) c.longName = s.longName;
  if (s.comment) c.comment = s.comment;
  const spn = Number(s.attrs?.SPN);
  // Only an SPN the file gives for this signal (not an attribute's default value, which every signal would share).
  const given = !s.attrsInFile || s.attrsInFile.includes("SPN");
  if (given && s.attrs?.SPN !== undefined && s.attrs.SPN !== "" && Number.isInteger(spn) && spn >= 0) c.spn = spn;
  return c;
}

/** Every message the frames of these files match, each with its signals. */
export function catalogue(files: SignalFile[]): Catalogue {
  const out = new Map<string, CatMessage>();
  let waiting = 0;
  const add = (f: SignalFile, ch: number, p: Party, sa: number | null, id: number | null, ext: boolean, frames: number, sessions: number) => {
    const k = msgKey(f.fileId, ch, p.pid, sa, id, ext);
    let m = out.get(k);
    if (!m) {
      m = { key: k, file: f.fileId, fileName: f.name, ch, pid: p.pid, dbName: p.dbName, msgName: p.msg.longName ?? p.msg.name, sa, id, ext, frames: 0, sessions: 0, signals: p.msg.signals.map(catSignal) };
      if (p.msg.longName && p.msg.longName !== p.msg.name) m.msgShort = p.msg.name;
      out.set(k, m);
    }
    m.frames += frames;
    m.sessions += sessions;
  };
  for (const f of files) {
    for (const x of f.store.ids.values()) {
      if (x.err) continue;
      const r = f.resolve(x.ch, x.id, x.ext);
      if (r?.kind === "clash") { waiting++; continue; }
      for (const p of partiesOf(r)) {
        const j = isPgnMode(p) && x.ext;
        add(f, x.ch, p, j ? x.id & 0xff : null, j ? null : x.id, x.ext, x.count, 0);
      }
    }
    for (const s of f.store.sessions) {
      if (s.status !== "complete" || !s.data) continue;
      const r = f.resolveSession(s);
      for (const p of partiesOf(r)) add(f, s.ch, p, s.sa, null, true, 0, 1);
    }
  }
  const list = [...out.values()].sort((a, b) => a.file - b.file || a.ch - b.ch || a.msgName.localeCompare(b.msgName) || (a.sa ?? a.id ?? 0) - (b.sa ?? b.id ?? 0));
  return { messages: list, waiting };
}

/** The decoded value of a signal, as a sample value: NaN (NA) when the decoder gives none. */
function sampleOf(d: DecodedSignal): number { return d.phys === null ? NaN : d.phys; }

export interface SeriesOut {
  ref: SigRef;
  series: Series | null;
  /** Why there is no series (the definition is no longer loaded, ...), or a note on the samples. */
  note?: string;
  /** Samples moved because the file's times go backwards. */
  reordered: number;
  /**
   * For each sample of `series`, in the same order, the frame (or transport session) it came from: a number unique
   * within the file (frames by their place in the file, transport sessions numbered after them). The export's "own" layout uses it to put samples of one frame in one
   * row when several frames of a message share a time stamp.
   */
  frames?: Float64Array;
}

/** Text used in a Series key: "/" separates its parts, so it is replaced inside them. */
const part = (s: string) => s.replace(/\//g, "∕");

/** The label of a message entry: name, and the sender on J1939 channels or the identifier otherwise. */
export function msgLabel(m: { msgName: string; sa: number | null; id: number | null; ext: boolean }): string {
  if (m.sa !== null) return `${m.msgName} SA 0x${m.sa.toString(16).toUpperCase().padStart(2, "0")}`;
  if (m.id !== null) return `${m.msgName} 0x${m.id.toString(16).toUpperCase().padStart(m.ext ? 8 : 3, "0")}`;
  return m.msgName;
}

/** Frames between two steps of a long run (the caller can then show progress, or stop). */
export const STEP_FRAMES = 1 << 16;

/** Runs steps to their end in one go. */
export function runSteps<T>(steps: Generator<number, T>): T {
  for (;;) { const r = steps.next(); if (r.done) return r.value; }
}

/**
 * Decodes the chosen signals of one file in one pass over its frames: each matched frame is decoded once for every
 * signal asked of its message. Refs for other files are ignored (the caller groups them by file).
 */
export function decodeSeries(f: SignalFile, refs: SigRef[], shortName = false): SeriesOut[] { return runSteps(decodeSeriesSteps(f, refs, shortName)); }

/** The same in steps, each giving the number of frames gone through. */
export function* decodeSeriesSteps(f: SignalFile, refs: SigRef[], shortName = false): Generator<number, SeriesOut[]> {
  const s = f.store;
  // Requests grouped by message entry.
  interface Want { ref: SigRef; sig: DbSignal | null; t: Grow; v: Grow; fr: Grow; msg: DbMessage | null }
  const byMsg = new Map<string, Want[]>();
  const wants: Want[] = [];
  for (const r of refs) {
    if (r.file !== f.fileId) continue;
    const w: Want = { ref: r, sig: null, t: new Grow(), v: new Grow(), fr: new Grow(), msg: null };
    wants.push(w);
    const k = msgKey(r.file, r.ch, r.pid, r.sa, r.id, r.ext);
    let l = byMsg.get(k);
    if (!l) byMsg.set(k, (l = []));
    l.push(w);
  }
  if (!wants.length) return [];
  // Per identifier key: the wants it feeds and the party to decode with (memoised: one lookup per identifier).
  interface Hit { party: Party; list: Want[] }
  const memo = new Map<number, Hit[]>();
  // sa given: a transport session, always listed by its sender (catalogue does the same).
  const hitsFor = (ch: number, id: number, ext: boolean, res: () => Resolution | null, sa: number | null): Hit[] => {
    const out: Hit[] = [];
    for (const p of partiesOf(res())) {
      const j = sa !== null || (isPgnMode(p) && ext);
      const k = msgKey(f.fileId, ch, p.pid, j ? sa ?? (id & 0xff) : null, j ? null : id, ext);
      const list = byMsg.get(k);
      if (!list) continue;
      for (const w of list) {
        if (!w.msg) { w.msg = p.msg; w.sig = p.msg.signals.find((g) => g.name === w.ref.signal) ?? null; }
      }
      out.push({ party: p, list });
    }
    return out;
  };
  // fi: the frame's index in the store, or (count + session index) for a transport session.
  const feed = (hits: Hit[], t: number, data: Uint8Array, fi: number) => {
    for (const h of hits) {
      let dec: DecodedSignal[] | null;
      try { dec = decodeMessage(h.party.msg, data, data.length); } catch { dec = null; }
      for (const w of h.list) {
        if (!w.sig) continue;
        if (dec === null) { w.t.push(t); w.v.push(NaN); w.fr.push(fi); continue; }
        const d = dec.find((x) => x.name === w.ref.signal);
        if (!d) continue; // not carried in this frame (multiplexing)
        w.t.push(t); w.v.push(sampleOf(d)); w.fr.push(fi);
      }
    }
  };
  // As they are now: while the file is still read, frames are added between steps, and sessions in the middle of the list.
  const ses = s.sessions.slice(), n = s.count;
  let q = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0 && i % STEP_FRAMES === 0) yield i;
    const flags = s.flags(i);
    if (!(flags & (F_ERR | F_RTR))) {
      const ch = s.ch(i), id = s.id(i), ext = (flags & F_EXT) !== 0;
      const mk = (ch * 2 + (ext ? 1 : 0)) * 0x20000000 + id;
      let hits = memo.get(mk);
      if (!hits) memo.set(mk, (hits = hitsFor(ch, id, ext, () => f.resolve(ch, id, ext), null)));
      if (hits.length) feed(hits, s.t(i) + f.shift, s.data(i), i);
    }
    while (q < ses.length && ses[q].after <= i) {
      const x = ses[q++];
      if (x.status !== "complete" || !x.data) continue;
      const hits = hitsFor(x.ch, 0, true, () => f.resolveSession(x), x.sa);
      if (hits.length) feed(hits, x.end + f.shift, x.data, n + q - 1);
    }
  }
  while (q < ses.length) {
    const x = ses[q++];
    if (x.status !== "complete" || !x.data) continue;
    const hits = hitsFor(x.ch, 0, true, () => f.resolveSession(x), x.sa);
    if (hits.length) feed(hits, x.end + f.shift, x.data, n + q - 1);
  }
  return wants.map((w) => {
    if (!w.sig || !w.msg) {
      return { ref: w.ref, series: null, reordered: 0, note: w.msg ? `no signal "${w.ref.signal}" in ${w.msg.name}` : "no frame of this file matches this message with the databases as they are now" };
    }
    const { t, v, frames, reordered } = sorted(w.t.done(), w.v.done(), w.fr.done());
    const g = w.sig;
    const label = msgLabel({ msgName: w.msg.longName ?? w.msg.name, sa: w.ref.sa, id: w.ref.id, ext: w.ref.ext });
    const series: Series = {
      key: `${part(f.name)}:${w.ref.ch}/${part(label)}/${part(g.name)}`,
      name: shortName ? g.name : g.longName ?? g.name,
      unit: g.unit, t, v, bits: g.length,
    };
    if (g.values && g.values.length) series.values = g.values;
    if (g.factor !== 1) series.factor = g.factor;
    if (g.offset !== 0) series.offset = g.offset;
    if (g.valueType === "int" && g.factor === 1 && g.offset === 0) series.integer = true;
    const out: SeriesOut = { ref: w.ref, series, reordered, frames };
    if (reordered) out.note = `${reordered} samples were put in time order (the file's times go backwards)`;
    return out;
  });
}

/** A growing array of doubles (decoded samples), handed over as an exact-length Float64Array. */
class Grow {
  a = new Float64Array(1024);
  n = 0;
  push(x: number): void {
    if (this.n === this.a.length) { const b = new Float64Array(this.a.length * 2); b.set(this.a); this.a = b; }
    this.a[this.n++] = x;
  }
  done(): Float64Array { return this.a.length === this.n ? this.a : this.a.slice(0, this.n); }
}

/** Times, values and frame numbers sorted by time (stable) when they are not already in order. */
function sorted(t: Float64Array, v: Float64Array, fr: Float64Array): { t: Float64Array; v: Float64Array; frames: Float64Array; reordered: number } {
  let ok = true;
  for (let k = 1; k < t.length; k++) if (t[k] < t[k - 1]) { ok = false; break; }
  if (ok) return { t, v, frames: fr, reordered: 0 };
  const idx = Array.from(t, (_, k) => k).sort((a, b) => t[a] - t[b] || a - b);
  let moved = 0;
  idx.forEach((k, j) => { if (k !== j) moved++; });
  return { t: Float64Array.from(idx, (k) => t[k]), v: Float64Array.from(idx, (k) => v[k]), frames: Float64Array.from(idx, (k) => fr[k]), reordered: moved };
}

/** Sessions' match fields: the PGN, source and (PDU1) destination, no priority (as the worker's trace does). */
export function sessionFields(x: TpSession): MatchFields {
  const pdu1 = ((x.pgn >>> 8) & 0xff) < 240;
  return { ext: true, id: 0, prio: null, pgn: x.pgn, sa: x.sa, da: pdu1 ? x.da : null };
}
