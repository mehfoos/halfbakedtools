// Fault code history from DM1 (active codes) and DM2 (previously active codes). Pure and incremental: feed one decoded
// DM1 or DM2 message at a time, in file order, then read the result at any point.
//
// Input: one DmResult (dm.ts) per DM1/DM2 message, single frame or reassembled transport message, with its time,
// channel and source address. A transport message that did not complete never reaches here (tp.ts gives no bytes), so
// it shows as a missing DM1, never as a list.
//
// Rules (none checked against the SAE standard J1939-73, which this project has not read):
// - [css73] CSS Electronics, "J1939-73 Diagnostics Explained" (read 20 Dec 2026, through an automated page reader;
//   wording to be re-read by a person): DM1 is sent every second and also when a code becomes active or inactive;
//   with no active code it is still sent every second, with zero codes; DM2 has DM1's layout and lists previously
//   active codes (the page reader returned "DM2 is structured exactly like DM1, but lists all previously active DTCs
//   (since the last clearing event)"; it returned no sentence on when DM2 is sent, so this tool assumes no timing for
//   DM2: it never opens or ends a period); the occurrence count goes up by one each time a code goes from inactive to active, stops at
//   126, and 127 means not available. The plan's "DM1 and DM2" section gives the same timing from the same page.
// - Active periods (the tool's rule, from the timing above): a code is active from the first DM1 of a source
//   address that lists it until the first later DM1 from the same address that does not. Both ends are the times of
//   those DM1 messages; the real change happened at or before them. A code listed in the first DM1 of an address, or
//   in the first DM1 after a silence, may have been active earlier: its period says the start is not known.
// - Silence: when the time between two DM1 messages of the same address is longer than `gapNs` (DEFAULT_DM1_GAP_NS
//   unless the user sets another), nothing is known in between. Open periods end there as "no DM1 for x s", never as
//   inactive, and the silence is listed for the address. The default is the tool's own choice: three times the 1 s
//   period [css73], so that one late or lost message does not end the knowledge. finish(end of log) does the same for
//   an address whose last DM1 is more than `gapNs` before the end of the log ("no DM1 for x s to the end of the log").
//   A silence also ends a run of equal lamp values: the run after it is a new one, as nothing is known in between.
// - Occurrence counts are kept as sent (only the changes, with their times); they are never interpreted or
//   compared with the active periods.
// - Lamps are kept as the raw 2-bit values (dm.ts), as changes over time, for DM1 and DM2 separately.
// - Conversion method 1: dm.ts gives no SPN, FMI or count, so such a code is tracked by its four bytes as sent.
//   Because those bytes may include a count, a change in them shows as a different code.
// - Filler (dm.ts dtcFiller): a group of four 0xFF bytes, which dm.ts does not read as a fault code, and a group of
//   four zero bytes among other codes (the no-fault filler) are not fault codes: they open no period, end none and
//   are not listed as codes. They are counted per address (SaTrack.filler).
// - A message that lists the same SPN and FMI more than once counts as listing it once; the first occurrence count
//   is used, and when a later one differs the code gets a note saying so.
//
// Out of scope: a source address that changes hands (a different NAME claims it) part way through the log. Codes are
// tracked by channel and source address only; the address claim table (j1939log.ts) shows such changes.

import type { DmLamps, DmResult } from "./j1939types.ts";
import { dtcFiller } from "./dm.ts";

/** Note on a code that one message listed more than once with different occurrence counts. */
export const TWICE_NOTE = "listed more than once in one message with different occurrence counts; the first count in each message is used";

/** Default silence (ns) after which nothing is known about an address's active codes: see the header. */
export const DEFAULT_DM1_GAP_NS = 3e9;

/** One DM1 or DM2 message, decoded. */
export interface DmInput {
  t: number;              // ns, file time
  ch: number;
  sa: number;
  dm: 1 | 2;
  result: DmResult;
  via: "single" | "transport";
}

export interface ActivePeriod {
  /** Time of the first DM1 of this period that lists the code. */
  start: number;
  /** False when the code may have been active before `start`: first DM1 of the address, or first after a silence. */
  startKnown: boolean;
  /** Time of the last DM1 that listed it in this period. */
  lastListed: number;
  /** "not listed": a later DM1 of the address left it out at `end`. "no DM1": the address fell silent for `gapNs`
   *  after `lastListed`. "open": still listed in the last DM1 read. */
  endKind: "not listed" | "no DM1" | "open";
  /** Time of the DM1 that no longer listed it (endKind "not listed" only). */
  end: number | null;
  /** Length of the silence, from `lastListed`'s DM1 to the next DM1 of the address, or to the end of the log when
   *  `toEnd` (endKind "no DM1" only). Without finish(), an address that sends no more DM1 leaves its periods "open". */
  gapNs?: number;
  /** The silence runs to the end of the log (set by finish()). */
  toEnd?: boolean;
}

export interface OcPoint { t: number; oc: number }

export interface CodeInDm {
  first: number;
  last: number;
  /** Messages that listed the code. */
  count: number;
  /** Occurrence count as sent: the first value and every change, with its time. Empty when none is known (CM = 1). */
  oc: OcPoint[];
}

export interface FaultCode {
  key: string;
  ch: number;
  sa: number;
  spn: number | null;
  fmi: number | null;
  cm: number;
  /** The four bytes as sent, the last time the code was seen. */
  raw: string;
  dm1: (CodeInDm & { periods: ActivePeriod[] }) | null;
  dm2: CodeInDm | null;
  /** Distinct notes dm.ts gave for this code. */
  notes: string[];
}

export interface LampChange {
  /** First and last message with these lamp values, and how many. */
  first: number;
  last: number;
  count: number;
  lamps: DmLamps;
}

export interface Dm2List {
  first: number;
  last: number;
  /** Messages with exactly this list. */
  count: number;
  /** Keys of the codes listed (FaultCode.key), in the order of the first such message. */
  codes: string[];
  note?: string;
}

export interface SaTrack {
  ch: number;
  sa: number;
  dm1: number;
  dm2: number;
  /** Messages that came by transport protocol. */
  transported: number;
  firstDm1: number | null;
  lastDm1: number | null;
  /** Silences longer than gapNs between two DM1 messages (from = last DM1 before, to = first after), and, after
   *  finish(), from the last DM1 to the end of the log (toEnd). */
  gaps: { from: number; to: number; toEnd?: boolean }[];
  /** Groups of four bytes that are filler, not fault codes (dm.ts dtcFiller), by kind, DM1 and DM2 together. */
  filler: { ff: number; zero: number };
  lamps1: LampChange[];
  lamps2: LampChange[];
  dm2Lists: Dm2List[];
  /** Messages too short for the lamp bytes: counted and listed, but they change nothing. */
  unreadable: { t: number; dm: 1 | 2; note: string }[];
  /** Messages whose time was earlier than the previous one of the same kind from the address: listed, not used. */
  backwards: { t: number; dm: 1 | 2 }[];
}

function codeKey(ch: number, sa: number, spn: number | null, fmi: number | null, raw: string): string {
  return spn !== null && fmi !== null ? `${ch}:${sa}:${spn}:${fmi}` : `${ch}:${sa}:raw:${raw}`;
}

function sameLamps(a: DmLamps, b: DmLamps): boolean {
  return a.mil === b.mil && a.rsl === b.rsl && a.awl === b.awl && a.pl === b.pl &&
    a.milFlash === b.milFlash && a.rslFlash === b.rslFlash && a.awlFlash === b.awlFlash && a.plFlash === b.plFlash;
}

interface SaState {
  track: SaTrack;
  last1: number;          // time of the last DM1 used (-Infinity: none)
  last2: number;
  /** Codes with an open period (key -> code). */
  open: Map<string, FaultCode>;
}

export class FaultTracker {
  readonly gapNs: number;
  private readonly codes = new Map<string, FaultCode>();
  private readonly sas = new Map<number, SaState>();
  private finished = false;

  constructor(gapNs: number = DEFAULT_DM1_GAP_NS) {
    if (!(gapNs > 0)) throw new Error("the DM1 silence threshold must be above zero");
    this.gapNs = gapNs;
  }

  add(x: DmInput): void {
    if (this.finished) throw new Error("add() after finish()");
    const sk = x.ch * 256 + x.sa;
    let s = this.sas.get(sk);
    if (!s) {
      s = {
        track: { ch: x.ch, sa: x.sa, dm1: 0, dm2: 0, transported: 0, firstDm1: null, lastDm1: null, gaps: [], filler: { ff: 0, zero: 0 }, lamps1: [], lamps2: [], dm2Lists: [], unreadable: [], backwards: [] },
        last1: -Infinity, last2: -Infinity, open: new Map(),
      };
      this.sas.set(sk, s);
    }
    const tr = s.track;
    if (x.t < (x.dm === 1 ? s.last1 : s.last2)) { tr.backwards.push({ t: x.t, dm: x.dm }); return; }
    if (x.dm === 1) tr.dm1++; else tr.dm2++;
    if (x.via === "transport") tr.transported++;
    const r = x.result;
    if (!r.lamps) { tr.unreadable.push({ t: x.t, dm: x.dm, note: r.note ?? "no lamp bytes" }); return; }

    // DM1: a silence first, so that it ends both the open periods and the lamp run.
    let known = x.dm === 1 && s.last1 !== -Infinity;
    if (known && x.t - s.last1 > this.gapNs) {
      this.silence(s, x.t, false);
      known = false;
    }

    // Lamps: one entry per run of equal values; a DM1 silence starts a new run.
    const lamps = x.dm === 1 ? tr.lamps1 : tr.lamps2;
    const lc = lamps[lamps.length - 1];
    const afterSilence = x.dm === 1 && !known && s.last1 !== -Infinity;
    if (lc && !afterSilence && sameLamps(lc.lamps, r.lamps)) { lc.last = x.t; lc.count++; }
    else lamps.push({ first: x.t, last: x.t, count: 1, lamps: { ...r.lamps } });

    // The codes this message lists, once each; filler groups are counted, not listed.
    const listed = new Map<string, FaultCode>();
    const ocSeen = new Map<string, number | null>();
    let fillers = 0;
    for (const d of r.dtcs) {
      const fill = dtcFiller(d);
      if (fill) { tr.filler[fill]++; fillers++; continue; }
      const key = codeKey(x.ch, x.sa, d.spn, d.fmi, d.raw);
      let c = this.codes.get(key);
      if (!c) {
        c = { key, ch: x.ch, sa: x.sa, spn: d.spn, fmi: d.fmi, cm: d.cm, raw: d.raw, dm1: null, dm2: null, notes: [] };
        this.codes.set(key, c);
      }
      c.raw = d.raw;
      if (d.note && !c.notes.includes(d.note)) c.notes.push(d.note);
      if (listed.has(key)) {
        if (ocSeen.get(key) !== d.oc && !c.notes.includes(TWICE_NOTE)) c.notes.push(TWICE_NOTE);
        continue;
      }
      listed.set(key, c);
      ocSeen.set(key, d.oc);
      let u: CodeInDm;
      if (x.dm === 1) u = c.dm1 ??= { first: x.t, last: x.t, count: 0, oc: [], periods: [] };
      else u = c.dm2 ??= { first: x.t, last: x.t, count: 0, oc: [] };
      u.last = x.t;
      u.count++;
      if (d.oc !== null && (u.oc.length === 0 || u.oc[u.oc.length - 1].oc !== d.oc)) u.oc.push({ t: x.t, oc: d.oc });
    }

    if (x.dm === 2) {
      s.last2 = x.t;
      const keys = [...listed.keys()];
      const id = keys.slice().sort().join("|");
      const last = tr.dm2Lists[tr.dm2Lists.length - 1];
      if (last && last.codes.slice().sort().join("|") === id) { last.last = x.t; last.count++; }
      else {
        const l: Dm2List = { first: x.t, last: x.t, count: 1, codes: keys };
        const words = [r.note, !keys.length && fillers ? "only filler groups, no fault code" : ""].filter(Boolean);
        if (words.length) l.note = words.join("; ");
        tr.dm2Lists.push(l);
      }
      return;
    }

    // DM1: ends and starts of active periods (a silence was handled above).
    for (const [key, c] of s.open) {
      if (listed.has(key)) continue;
      const p = c.dm1!.periods[c.dm1!.periods.length - 1];
      p.endKind = "not listed";
      p.end = x.t;
      s.open.delete(key);
    }
    for (const [key, c] of listed) {
      const ps = c.dm1!.periods;
      if (s.open.has(key)) { ps[ps.length - 1].lastListed = x.t; continue; }
      ps.push({ start: x.t, startKnown: known, lastListed: x.t, endKind: "open", end: null });
      s.open.set(key, c);
    }
    s.last1 = x.t;
    if (tr.firstDm1 === null) tr.firstDm1 = x.t;
    tr.lastDm1 = x.t;
  }

  /** A DM1 silence of address `s` from its last DM1 to `to`: listed, and its open periods end "no DM1". */
  private silence(s: SaState, to: number, toEnd: boolean): void {
    const g: SaTrack["gaps"][number] = { from: s.last1, to };
    if (toEnd) g.toEnd = true;
    s.track.gaps.push(g);
    for (const c of s.open.values()) {
      const p = c.dm1!.periods[c.dm1!.periods.length - 1];
      p.endKind = "no DM1";
      p.gapNs = to - s.last1;
      if (toEnd) p.toEnd = true;
    }
    s.open.clear();
  }

  /**
   * The end of the log (ns, file time; the latest frame time): every address whose last DM1 is more than `gapNs`
   * before it gets a silence to the end of the log, and its open periods end "no DM1 for x s to the end of the log".
   * Call once, after the last add().
   */
  finish(endNs: number): void {
    if (this.finished) throw new Error("finish() called twice");
    this.finished = true;
    for (const s of this.sas.values()) {
      if (s.last1 !== -Infinity && endNs - s.last1 > this.gapNs) this.silence(s, endNs, true);
    }
  }

  /** Every code, by channel, source address, then SPN and FMI (codes without them last, by their bytes). Live
   *  objects: read them, don't change them. */
  faultCodes(): FaultCode[] {
    return [...this.codes.values()].sort((a, b) =>
      a.ch - b.ch || a.sa - b.sa ||
      (a.spn === null ? 1 : 0) - (b.spn === null ? 1 : 0) ||
      (a.spn ?? 0) - (b.spn ?? 0) || (a.fmi ?? 0) - (b.fmi ?? 0) || (a.raw < b.raw ? -1 : a.raw > b.raw ? 1 : 0));
  }

  /** Every source address that sent DM1 or DM2, by channel then address. Live objects. */
  addresses(): SaTrack[] {
    return [...this.sas.values()].map((s) => s.track).sort((a, b) => a.ch - b.ch || a.sa - b.sa);
  }

  code(key: string): FaultCode | undefined { return this.codes.get(key); }
}

/** Words for how a period ended, for the table. */
export function periodEndText(p: ActivePeriod): string {
  if (p.endKind === "not listed") return "no longer listed";
  if (p.endKind === "no DM1") return `no DM1 for ${((p.gapNs ?? 0) / 1e9).toFixed(1)} s${p.toEnd ? " until the end of the log" : ""}`;
  return "still listed in the last DM1 read";
}
