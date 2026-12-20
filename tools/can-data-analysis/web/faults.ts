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
//   with no active code it is still sent every second, with zero codes; DM2 lists previously active codes and is
//   sent only on request; the occurrence count goes up by one each time a code goes from inactive to active, stops at
//   126, and 127 means not available. The plan's "DM1 and DM2" section gives the same timing from the same page.
// - Active periods (the tool's rule, from the timing above): a code is active from the first DM1 of a source
//   address that lists it until the first later DM1 from the same address that does not. Both ends are the times of
//   those DM1 messages; the real change happened at or before them. A code listed in the first DM1 of an address, or
//   in the first DM1 after a silence, may have been active earlier: its period says the start is not known.
// - Silence: when the time between two DM1 messages of the same address is longer than `gapNs` (DEFAULT_DM1_GAP_NS
//   unless the user sets another), nothing is known in between. Open periods end there as "no DM1 for x s", never as
//   inactive, and the silence is listed for the address. The default is the tool's own choice: three times the 1 s
//   period [css73], so that one late or lost message does not end the knowledge.
// - Occurrence counts are kept as sent (only the changes, with their times); they are never interpreted or
//   compared with the active periods.
// - Lamps are kept as the raw 2-bit values (dm.ts), as changes over time, for DM1 and DM2 separately.
// - Conversion method 1 (and four 0xFF bytes): dm.ts gives no SPN, FMI or count, so such a code is tracked by its four
//   bytes as sent. Because those bytes may include a count, a change in them shows as a different code.
//
// Out of scope: a source address that changes hands (a different NAME claims it) part way through the log. Codes are
// tracked by channel and source address only; the address claim table (j1939log.ts) shows such changes.

import type { DmLamps, DmResult } from "./j1939types.ts";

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
  /** Length of the silence, from `lastListed`'s DM1 to the next DM1 of the address (endKind "no DM1" only). An
   *  address that sends no more DM1 before the end of the file leaves its periods "open". */
  gapNs?: number;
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
  /** Silences longer than gapNs between two DM1 messages (from = last DM1 before, to = first after). */
  gaps: { from: number; to: number }[];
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

  constructor(gapNs: number = DEFAULT_DM1_GAP_NS) {
    if (!(gapNs > 0)) throw new Error("the DM1 silence threshold must be above zero");
    this.gapNs = gapNs;
  }

  add(x: DmInput): void {
    const sk = x.ch * 256 + x.sa;
    let s = this.sas.get(sk);
    if (!s) {
      s = {
        track: { ch: x.ch, sa: x.sa, dm1: 0, dm2: 0, transported: 0, firstDm1: null, lastDm1: null, gaps: [], lamps1: [], lamps2: [], dm2Lists: [], unreadable: [], backwards: [] },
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

    // Lamps: one entry per run of equal values.
    const lamps = x.dm === 1 ? tr.lamps1 : tr.lamps2;
    const lc = lamps[lamps.length - 1];
    if (lc && sameLamps(lc.lamps, r.lamps)) { lc.last = x.t; lc.count++; }
    else lamps.push({ first: x.t, last: x.t, count: 1, lamps: { ...r.lamps } });

    // The codes this message lists, once each.
    const listed = new Map<string, FaultCode>();
    for (const d of r.dtcs) {
      const key = codeKey(x.ch, x.sa, d.spn, d.fmi, d.raw);
      let c = this.codes.get(key);
      if (!c) {
        c = { key, ch: x.ch, sa: x.sa, spn: d.spn, fmi: d.fmi, cm: d.cm, raw: d.raw, dm1: null, dm2: null, notes: [] };
        this.codes.set(key, c);
      }
      c.raw = d.raw;
      if (d.note && !c.notes.includes(d.note)) c.notes.push(d.note);
      if (listed.has(key)) continue;
      listed.set(key, c);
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
        if (r.note) l.note = r.note;
        tr.dm2Lists.push(l);
      }
      return;
    }

    // DM1: silence, then ends and starts of active periods.
    let known = s.last1 !== -Infinity;
    if (known && x.t - s.last1 > this.gapNs) {
      tr.gaps.push({ from: s.last1, to: x.t });
      for (const c of s.open.values()) {
        const p = c.dm1!.periods[c.dm1!.periods.length - 1];
        p.endKind = "no DM1";
        p.gapNs = x.t - s.last1;
      }
      s.open.clear();
      known = false;
    }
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
  if (p.endKind === "no DM1") return `no DM1 for ${((p.gapNs ?? 0) / 1e9).toFixed(1)} s`;
  return "still listed in the last DM1 read";
}
