// The database set: which databases (DBC files) apply to each channel, one lookup per channel from identifier to
// message, and every clash between databases found before anything is decoded. Pure: no browser objects, so all of
// it runs in tests. This is design, not sourced fact (plan, "Several DBCs and conflicts").
//
// Clashes, per group of channels that share the same databases:
//  - same identifier, identical definition: nothing to choose; counted and listed;
//  - same identifier, different definition: nothing is decoded until the user picks one database for the message,
//    sets a priority order of the databases for these channels, or chooses to decode with both (signal names then get
//    the database name in front);
//  - same message name, different identifier: both kept; names are shown with the database name;
//  - J1939 only, same PGN from definitions that differ by source address, found when the mode ignores the source
//    address ("pgn"): keep every definition and match these on the source address in their identifiers, or pick one
//    (or the choices above).
// Matching modes (plan R7), per channel and overridable per database on it: whole identifier ("id"), PGN, PGN and
// source address, PGN with source and destination address. A frame and a message match when the bits the message's
// mode pins are equal (constraintOf). Databases with different modes on one channel can both match a frame; every set
// of definitions that can match one frame together is found up front (cellSets) and treated as a clash.
// Every choice is keyed by database file name and SHA-256 (see dbKey), so the same files never ask again.

import type { Database, DbMessage, DbSignal, DecodedSignal } from "./dbtypes.ts";
import type { MatchMode } from "./j1939types.ts";
import { splitId } from "./j1939.ts";

/**
 * A loaded database: its key (file name and SHA-256), file name, SHA-256 in hex and the parsed content. `pgnOnly`: its
 * messages carry placeholder priority and source address (the J1939 Digital Annex, annex.ts), so they are always
 * matched by PGN, whatever the channel's mode.
 */
export interface DbRef { key: string; name: string; sha256: string; db: Database; pgnOnly?: boolean }

/** The key that names one database file in choices and saved projects: SHA-256 (64 hex digits), a space, file name. */
export function dbKey(name: string, sha256: string): string { return `${sha256.toLowerCase()} ${name}`; }
export function splitDbKey(key: string): { sha256: string; name: string } { return { sha256: key.slice(0, 64), name: key.slice(65) }; }

export type { MatchMode };
export const MATCH_MODES: MatchMode[] = ["id", "pgn", "pgn-sa", "pgn-sa-da"];
/** The modes in words, for the page. */
export const MODE_WORD: Record<MatchMode, string> = {
  id: "Whole identifier",
  pgn: "PGN",
  "pgn-sa": "PGN and source address",
  "pgn-sa-da": "PGN, source and destination address",
};

const ID29 = 0x20000000;

/** Whether an identifier fits its frame type (11 or 29 bits). */
export function idFits(id: number, ext: boolean): boolean {
  return Number.isInteger(id) && id >= 0 && id <= (ext ? 0x1fffffff : 0x7ff);
}

/**
 * What a frame (or a reassembled transport message) offers for matching. 11-bit frames are never J1939: they are
 * matched by their whole identifier in every mode. `prio` is null when it is not known: a message rebuilt from
 * transport packets has no priority of its own, so a database's priority is then not tested (stated on the page).
 */
export interface MatchFields { ext: boolean; id: number; prio: number | null; pgn: number; sa: number; da: number | null }

/** The fields of a frame's identifier. */
export function frameFields(id: number, ext: boolean): MatchFields {
  if (!ext) return { ext, id, prio: null, pgn: -1, sa: -1, da: null };
  const j = splitId(id);
  return { ext, id, prio: j.priority, pgn: j.pgn, sa: j.sa, da: j.da };
}

/**
 * What a message's identifier pins down under a mode: the bucket (11-bit identifier, or the PGN of a 29-bit one) and
 * which of priority, source and destination address must be equal (null = any). Whole identifier on a 29-bit message
 * pins all three (with the PGN, that is every bit); "pgn" none; "pgn-sa" the source; "pgn-sa-da" the source and, for
 * PDU1, the destination (PDU2 has none: its PS byte is part of the PGN).
 */
export interface Constraint { bucket: number; prio: number | null; sa: number | null; da: number | null }

export function constraintOf(mode: MatchMode, id: number, ext: boolean): Constraint {
  if (!ext) return { bucket: id, prio: null, sa: null, da: null };
  const j = splitId(id);
  const bucket = 0x800 + j.pgn;
  if (mode === "id") return { bucket, prio: j.priority, sa: j.sa, da: j.da };
  if (mode === "pgn") return { bucket, prio: null, sa: null, da: null };
  if (mode === "pgn-sa") return { bucket, prio: null, sa: j.sa, da: null };
  return { bucket, prio: null, sa: j.sa, da: j.da };
}

/** The lookup key of a message under a mode, as text (equal keys = the same frames match). */
export function matchKey(mode: MatchMode, id: number, ext: boolean): string {
  const c = constraintOf(mode, id, ext);
  return `${ext ? "x" : "s"}${c.bucket}:${c.prio ?? "*"}:${c.sa ?? "*"}:${c.da ?? "*"}`;
}

/** The legacy (phase 3) whole-identifier key, kept so choices saved then still apply. */
function legacyKey(id: number, ext: boolean): number { return (ext ? ID29 : 0) + id; }

/**
 * Proposes PGN matching for a channel when one of its databases is a Digital Annex or a DBC file marks messages as
 * J1939 parameter groups (VFrameFormat J1939PG); null otherwise. The words say why, for the page.
 */
export function proposeMode(dbs: DbRef[]): { mode: MatchMode; why: string } | null {
  const annex = dbs.find((d) => d.pgnOnly);
  if (annex) return { mode: "pgn", why: `${annex.name} is a J1939 Digital Annex` };
  for (const d of dbs) {
    const n = d.db.messages.filter((m) => m.frameFormat === "J1939PG").length;
    if (n) return { mode: "pgn", why: `${d.name} marks ${n} of its ${d.db.messages.length} messages as J1939 parameter groups (VFrameFormat J1939PG)` };
  }
  return null;
}

/** One definition of a message: the database it is in and where. `pid` names it in choices. */
export interface Party { db: string; dbName: string; msg: DbMessage; pid: string; mode: MatchMode }

/**
 * Different definitions that match the same frames. `key` names it in choices. kind "sa": J1939 definitions of one
 * PGN that differ by source address, found because the mode ignores the source address; "id": any other.
 */
export interface Clash { key: string; kind: "id" | "sa"; id: number; ext: boolean; pgn: number | null; parties: Party[]; res: Resolution }

/** Same frames matched, identical definitions in several places. */
export interface Same { id: number; ext: boolean; pgn: number | null; name: string; dbNames: string[] }

/** Same message name, different identifiers (keys). */
export interface NameClash { name: string; where: { dbName: string; id: number; ext: boolean }[] }

/**
 * A choice for one clash. pick: one definition; both: decode with every definition; bySa (clash kind "sa" only):
 * keep every definition and match these on the source address in their identifiers.
 */
export type MessageChoice = { pick: string } | { both: true } | { bySa: true };

/** The user's choices. `messages`: per clash key. `priority`: per group key (the set of databases), database keys in order. */
export interface Choices { messages: Record<string, MessageChoice>; priority: Record<string, string[]> }

export function emptyChoices(): Choices { return { messages: {}, priority: {} }; }

/** What a frame's identifier means on a channel. `label` is the name the trace shows. */
export type Resolution =
  | { kind: "one"; party: Party; label: string; by: "only" | "identical" | "pick" | "priority" }
  | { kind: "both"; parties: Party[]; label: string }
  | { kind: "clash"; clash: Clash; label: string };

interface Cand { party: Party; c: Constraint; msgSa: number | null; def: string }
interface Bucket { cands: Cand[]; memo: Map<string, Resolution | null> }

export interface Group {
  /** Database keys of this group with their modes: names the group in `priority`. */
  key: string;
  /** The channel's mode. */
  mode: MatchMode;
  /** Mode in force for each database of the group (the channel's, a per-database override, or PGN for an Annex). */
  modes: Record<string, MatchMode>;
  /** Database keys in load order. */
  dbs: string[];
  /** Channel keys (as the caller names channels) that use these databases. */
  channels: string[];
  identical: Same[];
  different: Clash[];
  /** Clashes still waiting for a choice. */
  unresolved: number;
  names: NameClash[];
  /** Priority order in force for this group, or null. */
  priority: string[] | null;
  /**
   * Messages left out because their identifier does not fit their frame type (the parser already leaves them out
   * and lists a problem; this guards any other source of messages).
   */
  outOfRange: number;
  /** The message for a frame's fields, or null. */
  resolve(f: MatchFields): Resolution | null;
}

export interface DbSet {
  groups: Group[];
  /** Channel key to its group; a channel with no databases has none. */
  byChannel: Map<string, Group>;
  /** The message for a frame on a channel, or null when no database on that channel defines it. */
  resolve(chan: string, id: number, ext: boolean): Resolution | null;
  /** The same for fields given one by one (a reassembled transport message: PGN, source, destination, no priority). */
  resolveFields(chan: string, f: MatchFields): Resolution | null;
  /** Clashes waiting for a choice, over every group. */
  unresolved: number;
}

/** File name without its last extension: used in front of signal names when decoding with several definitions. */
export function dbStem(name: string): string {
  const k = name.lastIndexOf(".");
  return k > 0 ? name.slice(0, k) : name;
}

/**
 * Text that is equal for two messages exactly when they decode the same frame to the same names, values, units and
 * value-table texts: message name, long name, length and frame format, and for each signal in order its name, long
 * name, layout, type, scaling, unit, multiplexing and value table. Comments, other attributes, senders, receivers,
 * limits and line numbers are left out.
 */
export function defKey(m: DbMessage): string {
  return JSON.stringify([m.name, m.longName ?? null, m.length, m.frameFormat ?? null, m.signals.map((s: DbSignal) => [
    s.name, s.longName ?? null, s.startBit, s.length, s.byteOrder, s.signed, s.valueType, s.factor, s.offset, s.unit,
    s.mux.selector, s.mux.when, s.muxRanges ?? null, s.values ?? null,
  ])]);
}

/** The name the trace shows for a message: its long name when the file gives one, else its name. */
export function shownName(m: DbMessage): string {
  return m.longName ?? m.name;
}

/** Bits a signal occupies, most significant first. A bit is numbered byte x 8 + bit in byte (0 = least significant). */
export function signalBits(sig: Pick<DbSignal, "startBit" | "length" | "byteOrder">): number[] {
  const out: number[] = [];
  if (sig.byteOrder === "intel") {
    for (let k = sig.length - 1; k >= 0; k--) out.push(sig.startBit + k);
  } else {
    // Motorola: the start bit is the most significant; the next bit is the one below it in the same byte, and after
    // bit 0 of a byte comes bit 7 of the next byte (the DBC's "sawtooth" numbering, as cantools does).
    let b = sig.startBit;
    for (let k = 0; k < sig.length; k++) { out.push(b); b = b % 8 === 0 ? b + 15 : b - 1; }
  }
  return out;
}

function sortedUnique(a: string[]): string[] { return [...new Set(a)].sort(); }

/** The group key: database keys with their modes. All in whole-identifier mode keeps the phase 3 form ("whole"). */
function groupKey(list: string[], modes: Record<string, MatchMode>): string {
  const ms = new Set(list.map((k) => modes[k]));
  if (ms.size === 1) {
    const m = [...ms][0];
    return `${m === "id" ? "whole" : m}\n${sortedUnique(list).join("\n")}`;
  }
  return `mixed\n${sortedUnique(list.map((k) => `${modes[k]} ${k}`)).join("\n")}`;
}

/**
 * Builds the set.
 * - `dbs`: databases in load order.
 * - `channels`: every channel key there is.
 * - `assign`: channel key to the database keys that apply to it; a channel not listed gets every database.
 * - `choices`: the user's choices (stale ones, naming databases no longer loaded, are ignored).
 * - `modeOf`: matching mode per channel (default whole identifier).
 * - `dbModeOf`: a per-database override on a channel, or undefined. An Annex (pgnOnly) is always matched by PGN.
 */
export function buildDbSet(
  dbs: DbRef[], channels: string[], assign: Record<string, string[]>, choices: Choices,
  modeOf: (chan: string) => MatchMode = () => "id", dbModeOf: (chan: string, db: string) => MatchMode | undefined = () => undefined,
): DbSet {
  const byKey = new Map(dbs.map((d) => [d.key, d]));
  const groupsByKey = new Map<string, Group>();
  const byChannel = new Map<string, Group>();
  for (const chan of channels) {
    const wanted = assign[chan] ? new Set(assign[chan]) : null;
    const list = dbs.filter((d) => !wanted || wanted.has(d.key)).map((d) => d.key);
    if (!list.length) continue;
    const mode = modeOf(chan);
    const modes: Record<string, MatchMode> = {};
    for (const k of list) modes[k] = byKey.get(k)!.pgnOnly ? "pgn" : dbModeOf(chan, k) ?? mode;
    const key = groupKey(list, modes);
    let g = groupsByKey.get(key);
    if (!g) {
      g = makeGroup(key, mode, modes, list.map((k) => byKey.get(k)!), choices);
      groupsByKey.set(key, g);
    }
    g.channels.push(chan);
    byChannel.set(chan, g);
  }
  const groups = [...groupsByKey.values()];
  return {
    groups, byChannel,
    unresolved: groups.reduce((n, g) => n + g.unresolved, 0),
    resolve(chan, id, ext) {
      const g = byChannel.get(chan);
      return g && idFits(id, ext) ? g.resolve(frameFields(id, ext)) : null;
    },
    resolveFields(chan, f) {
      const g = byChannel.get(chan);
      return g ? g.resolve(f) : null;
    },
  };
}

/** Whether a candidate matches a frame's fields (`fb` = its bucket). Unknown priority (null) is not tested. */
function fits(c: Constraint, prio: number | null, sa: number, da: number | null): boolean {
  return (c.prio === null || prio === null || c.prio === prio) && (c.sa === null || c.sa === sa) && (c.da === null || c.da === da);
}

function makeGroup(key: string, mode: MatchMode, modes: Record<string, MatchMode>, dbs: DbRef[], choices: Choices): Group {
  const buckets = new Map<number, Bucket>();
  const g: Group = {
    key, mode, modes, dbs: dbs.map((d) => d.key), channels: [], identical: [], different: [], unresolved: 0, names: [], priority: null, outOfRange: 0,
    resolve(f) {
      const bk = f.ext ? (f.pgn >= 0 ? 0x800 + f.pgn : -1) : f.id;
      const b = buckets.get(bk);
      if (!b) return null;
      const hit: number[] = [];
      b.cands.forEach((c, k) => { if (!f.ext || fits(c.c, f.prio, f.sa, f.da)) hit.push(k); });
      if (!hit.length) return null;
      const sig = hit.join(",");
      let r = b.memo.get(sig);
      if (r === undefined) b.memo.set(sig, (r = settle(hit.map((k) => b.cands[k]), null)));
      return r;
    },
  };
  // Every definition per bucket, in load order (and file order within a database).
  const nameWhere = new Map<string, Map<string, { dbName: string; id: number; ext: boolean }[]>>();
  for (const d of dbs) {
    const m = modes[d.key];
    for (const msg of d.db.messages) {
      if (!idFits(msg.id, msg.ext)) { g.outOfRange++; continue; }
      const c = constraintOf(m, msg.id, msg.ext);
      let b = buckets.get(c.bucket);
      if (!b) buckets.set(c.bucket, (b = { cands: [], memo: new Map() }));
      b.cands.push({ party: { db: d.key, dbName: d.name, msg, pid: `${d.key}@${msg.line}`, mode: m }, c, msgSa: msg.ext && !d.pgnOnly ? msg.id & 0xff : null, def: defKey(msg) });
      const mk = matchKey(m, msg.id, msg.ext);
      let byMk = nameWhere.get(msg.name);
      if (!byMk) nameWhere.set(msg.name, (byMk = new Map()));
      let w = byMk.get(mk);
      if (!w) byMk.set(mk, (w = []));
      w.push({ dbName: d.name, id: msg.id, ext: msg.ext });
    }
  }
  // Names used for more than one identifier.
  const clashedNames = new Set<string>();
  for (const [name, byMk] of nameWhere) {
    if (byMk.size < 2) continue;
    clashedNames.add(name);
    g.names.push({ name, where: [...byMk.values()].flat() });
  }
  g.names.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  // The trace shows a message's long name (SystemMessageLongSymbol) when the file gives one; clashes are by short name.
  const label = (p: Party) => (clashedNames.has(p.msg.name) ? `${shownName(p.msg)} (${p.dbName})` : shownName(p.msg));

  // Priority order for this group: only databases of the group, each once; others keep load order after them.
  const pr = choices.priority[key];
  if (pr && pr.length) {
    const inGroup = new Set(g.dbs);
    const order = [...new Set(pr.filter((k) => inGroup.has(k)))];
    // A list that names none of this group's databases (all stale) sets no order: load order must not decide.
    if (order.length) {
      for (const k of g.dbs) if (!order.includes(k)) order.push(k);
      g.priority = order;
    }
  }

  const choiceFor = (keyNew: string, list: Cand[]): MessageChoice | undefined => {
    const ch = choices.messages[keyNew];
    if (ch) return ch;
    const m0 = list[0].party.msg;
    if (list.every((c) => c.party.mode === "id" && c.party.msg.id === m0.id && c.party.msg.ext === m0.ext)) {
      return choices.messages[`whole:${legacyKey(m0.id, m0.ext)}|${keyNew}`];
    }
    return undefined;
  };

  /** The resolution of a set of candidates that match the same frames; `report` collects clashes and identical sets. */
  function settle(list: Cand[], report: { same: Same[]; diff: Clash[] } | null): Resolution {
    const first = list[0].party;
    if (list.length === 1) return { kind: "one", party: first, label: label(first), by: "only" };
    const m0 = first.msg;
    const pgn = m0.ext ? splitId(m0.id).pgn : null;
    if (list.every((c) => c.def === list[0].def)) {
      report?.same.push({ id: m0.id, ext: m0.ext, pgn, name: m0.name, dbNames: list.map((c) => c.party.dbName) });
      return { kind: "one", party: first, label: label(first), by: "identical" };
    }
    const sas = new Set(list.map((c) => c.msgSa).filter((x) => x !== null));
    const kind = m0.ext && sas.size > 1 && list.every((c) => c.c.sa === null) ? "sa" : "id";
    const ckey = list.map((c) => c.party.pid).sort().join("|");
    const clash: Clash = { key: ckey, kind, id: m0.id, ext: m0.ext, pgn, parties: list.map((c) => c.party), res: null as unknown as Resolution };
    const done = (r: Resolution): Resolution => { clash.res = r; report?.diff.push(clash); return r; };
    const names = sortedUnique(list.map((c) => shownName(c.party.msg))).join(" / ");
    const choice = choiceFor(ckey, list);
    if (choice && "pick" in choice) {
      const p = list.find((x) => x.party.pid === choice.pick);
      if (p) return done({ kind: "one", party: p.party, label: label(p.party), by: "pick" });
    } else if (choice && "both" in choice) {
      // One decode per distinct definition (identical copies would only repeat the same values).
      const seen = new Set<string>();
      const distinct = list.filter((c) => (seen.has(c.def) ? false : (seen.add(c.def), true))).map((c) => c.party);
      return done({ kind: "both", parties: distinct, label: names });
    }
    if (g.priority) {
      const rank = (c: Cand) => g.priority!.indexOf(c.party.db);
      const best = Math.min(...list.map(rank));
      const top = list.filter((c) => rank(c) === best);
      // Two different definitions inside the top database itself: the order cannot decide between them.
      if (new Set(top.map((c) => c.def)).size === 1) return done({ kind: "one", party: top[0].party, label: label(top[0].party), by: "priority" });
    }
    if (report) g.unresolved++;
    const r: Resolution = { kind: "clash", clash, label: names };
    return done(r);
  }

  for (const b of buckets.values()) {
    if (b.cands.length < 2) continue;
    // A choice "match on source address" adds the source address to those candidates, which can split the set into
    // new ones; repeat until nothing changes (each pass only adds constraints, so it ends).
    for (let pass = 0; ; pass++) {
      const sets = cellSets(b.cands);
      let changed = false;
      if (pass < 16) {
        for (const set of sets) {
          const list = set.map((k) => b.cands[k]);
          if (list.every((c) => c.def === list[0].def)) continue;
          const ch = choiceFor(list.map((c) => c.party.pid).sort().join("|"), list);
          const sas = new Set(list.map((c) => c.msgSa).filter((x) => x !== null));
          if (ch && "bySa" in ch && list[0].party.msg.ext && sas.size > 1) {
            for (const c of list) if (c.c.sa === null && c.msgSa !== null) { c.c = { ...c.c, sa: c.msgSa }; changed = true; }
          }
        }
      }
      if (changed) continue;
      const report = { same: [] as Same[], diff: [] as Clash[] };
      for (const set of sets) {
        const r = settle(set.map((k) => b.cands[k]), report);
        b.memo.set(set.join(","), r);
      }
      g.identical.push(...report.same);
      g.different.push(...report.diff);
      break;
    }
  }
  const order = (a: { ext: boolean; id: number; pgn: number | null }, b: { ext: boolean; id: number; pgn: number | null }) =>
    Number(a.ext) - Number(b.ext) || (a.pgn ?? a.id) - (b.pgn ?? b.id) || a.id - b.id;
  g.identical.sort(order);
  g.different.sort(order);
  return g;
}

/**
 * Every distinct set of two or more candidates that some frame can match at once. A frame's priority, source and
 * destination are tried at each value a candidate pins, at "unknown" (priority only) and at a value no candidate pins.
 */
function cellSets(cands: Cand[]): number[][] {
  const vals = (f: "prio" | "sa" | "da", unknown: boolean): (number | null)[] => {
    const s = new Set<number>();
    for (const c of cands) if (c.c[f] !== null) s.add(c.c[f]!);
    if (!s.size) return [-1];
    return [...s, -1, ...(unknown ? [null] : [])];
  };
  const out = new Map<string, number[]>();
  for (const p of vals("prio", true)) for (const sa of vals("sa", false)) for (const da of vals("da", false)) {
    const hit: number[] = [];
    cands.forEach((c, k) => { if (fits(c.c, p, sa as number, da)) hit.push(k); });
    if (hit.length > 1) out.set(hit.join(","), hit);
  }
  return [...out.values()];
}

/** A decoded signal with where it came from. `name` has the database name in front when decoding with several definitions. */
export interface SignalValue extends DecodedSignal { longName?: string; line: number }

export interface DecodedPart { dbName: string; msgName: string; msgLongName?: string; line: number; signals: SignalValue[] }

export type Decoder = (msg: DbMessage, data: Uint8Array, len: number) => DecodedSignal[];

/**
 * Decodes a frame's bytes as a resolution says. Null for a clash still waiting for a choice: nothing is decoded then.
 * With "both", each signal name gets the database file name (without extension) and a dot in front.
 */
export function decodeResolution(res: Resolution, data: Uint8Array, len: number, decode: Decoder): DecodedPart[] | null {
  if (res.kind === "clash") return null;
  const parts = res.kind === "one" ? [res.party] : res.parties;
  const prefix = res.kind === "both";
  const stems = parts.map((p) => dbStem(p.dbName));
  return parts.map((p, k) => {
    // Two different files with the same name get the first 8 hex digits of their SHA-256; two definitions in one
    // file get the line number too, so their names stay apart.
    let stem = stems[k];
    if (parts.some((q, j) => stems[j] === stems[k] && q.db !== p.db)) stem += `#${splitDbKey(p.db).sha256.slice(0, 8)}`;
    if (parts.some((q, j) => j !== k && stems[j] === stems[k] && q.db === p.db)) stem += `@${p.msg.line}`;
    const byName = new Map(p.msg.signals.map((s) => [s.name, s]));
    const signals: SignalValue[] = decode(p.msg, data, len).map((v) => {
      const s = byName.get(v.name);
      const out: SignalValue = { ...v, name: prefix ? `${stem}.${v.name}` : v.name, line: s ? s.line : 0 };
      if (s?.longName) out.longName = prefix ? `${stem}.${s.longName}` : s.longName;
      return out;
    });
    const part: DecodedPart = { dbName: p.dbName, msgName: p.msg.name, line: p.msg.line, signals };
    if (p.msg.longName) part.msgLongName = p.msg.longName;
    return part;
  });
}

/** Whether a resolution's names (short or long) contain the text (any case): the trace's message name filter. */
export function nameMatches(res: Resolution | null, text: string): boolean {
  if (!res) return false;
  const t = text.trim().toLowerCase();
  if (!t) return true;
  const msgs = res.kind === "one" ? [res.party.msg] : res.kind === "both" ? res.parties.map((p) => p.msg) : res.clash.parties.map((p) => p.msg);
  const names = msgs.flatMap((m) => (m.longName ? [m.name, m.longName] : [m.name]));
  return names.some((n) => n.toLowerCase().includes(t)) || res.label.toLowerCase().includes(t);
}
