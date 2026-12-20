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
//  - J1939 only, same PGN from definitions that differ by source address: comes with the J1939 matching modes
//    (phase 4). The hook is `MatchMode` and `matchKey`: each channel gets a mode, and the lookup is keyed by it.
// Every choice is keyed by database file name and SHA-256 (see dbKey), so the same files never ask again.

import type { Database, DbMessage, DbSignal, DecodedSignal } from "./dbtypes.ts";

/** A loaded database: its key (file name and SHA-256), file name, SHA-256 in hex and the parsed content. */
export interface DbRef { key: string; name: string; sha256: string; db: Database }

/** The key that names one database file in choices and saved projects: SHA-256 (64 hex digits), a space, file name. */
export function dbKey(name: string, sha256: string): string { return `${sha256.toLowerCase()} ${name}`; }
export function splitDbKey(key: string): { sha256: string; name: string } { return { sha256: key.slice(0, 64), name: key.slice(65) }; }

/** How a frame is matched to a database message. Phase 3 has whole-identifier matching only; J1939 PGN modes come in phase 4. */
export type MatchMode = "whole";

const ID29 = 0x20000000;

/** Whether an identifier fits its frame type (11 or 29 bits). */
export function idFits(id: number, ext: boolean): boolean {
  return Number.isInteger(id) && id >= 0 && id <= (ext ? 0x1fffffff : 0x7ff);
}

/**
 * The lookup key of a frame or a message under a matching mode. Whole identifier: the 29-bit flag and all bits. Only
 * for identifiers that fit their frame type (idFits): nothing is cut off, so a key never stands for another frame.
 */
export function matchKey(_mode: MatchMode, id: number, ext: boolean): number {
  return (ext ? ID29 : 0) + id;
}

/** One definition of a message: the database it is in and where. `pid` names it in choices. */
export interface Party { db: string; dbName: string; msg: DbMessage; pid: string }

/** Same identifier, different definitions. `key` names it in choices. */
export interface Clash { key: string; mk: number; id: number; ext: boolean; parties: Party[] }

/** Same identifier, identical definitions in several databases. */
export interface Same { mk: number; id: number; ext: boolean; name: string; dbNames: string[] }

/** Same message name, different identifiers. */
export interface NameClash { name: string; where: { dbName: string; id: number; ext: boolean }[] }

export type MessageChoice = { pick: string } | { both: true };

/** The user's choices. `messages`: per clash key. `priority`: per group key (the set of databases), database keys in order. */
export interface Choices { messages: Record<string, MessageChoice>; priority: Record<string, string[]> }

export function emptyChoices(): Choices { return { messages: {}, priority: {} }; }

/** What a frame's identifier means on a channel. `label` is the name the trace shows. */
export type Resolution =
  | { kind: "one"; party: Party; label: string; by: "only" | "identical" | "pick" | "priority" }
  | { kind: "both"; parties: Party[]; label: string }
  | { kind: "clash"; clash: Clash; label: string };

export interface Group {
  /** Database keys of this group, sorted, joined by a line break, plus the mode: names the group in `priority`. */
  key: string;
  mode: MatchMode;
  /** Database keys in load order. */
  dbs: string[];
  /** Channel keys (as the caller names channels) that use these databases. */
  channels: string[];
  lookup: Map<number, Resolution>;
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
}

export interface DbSet {
  groups: Group[];
  /** Channel key to its group; a channel with no databases has none. */
  byChannel: Map<string, Group>;
  /** The message for a frame on a channel, or null when no database on that channel defines it. */
  resolve(chan: string, id: number, ext: boolean): Resolution | null;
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

/**
 * Builds the set.
 * - `dbs`: databases in load order.
 * - `channels`: every channel key there is.
 * - `assign`: channel key to the database keys that apply to it; a channel not listed gets every database.
 * - `choices`: the user's choices (stale ones, naming databases no longer loaded, are ignored).
 * - `modeOf`: matching mode per channel (whole identifier for now).
 */
export function buildDbSet(dbs: DbRef[], channels: string[], assign: Record<string, string[]>, choices: Choices, modeOf: (chan: string) => MatchMode = () => "whole"): DbSet {
  const byKey = new Map(dbs.map((d) => [d.key, d]));
  const groupsByKey = new Map<string, Group>();
  const byChannel = new Map<string, Group>();
  for (const chan of channels) {
    const wanted = assign[chan] ? new Set(assign[chan]) : null;
    const list = dbs.filter((d) => !wanted || wanted.has(d.key)).map((d) => d.key);
    if (!list.length) continue;
    const mode = modeOf(chan);
    const key = `${mode}\n${sortedUnique(list).join("\n")}`;
    let g = groupsByKey.get(key);
    if (!g) {
      g = makeGroup(key, mode, list.map((k) => byKey.get(k)!), choices);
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
      return g && idFits(id, ext) ? g.lookup.get(matchKey(g.mode, id, ext)) ?? null : null;
    },
  };
}

function makeGroup(key: string, mode: MatchMode, dbs: DbRef[], choices: Choices): Group {
  const g: Group = { key, mode, dbs: dbs.map((d) => d.key), channels: [], lookup: new Map(), identical: [], different: [], unresolved: 0, names: [], priority: null, outOfRange: 0 };
  // Every definition per lookup key, in load order (and file order within a database).
  const parties = new Map<number, Party[]>();
  const nameWhere = new Map<string, Map<number, { dbName: string; id: number; ext: boolean }[]>>();
  for (const d of dbs) {
    for (const msg of d.db.messages) {
      if (!idFits(msg.id, msg.ext)) { g.outOfRange++; continue; }
      const mk = matchKey(mode, msg.id, msg.ext);
      let list = parties.get(mk);
      if (!list) parties.set(mk, (list = []));
      list.push({ db: d.key, dbName: d.name, msg, pid: `${d.key}@${msg.line}` });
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

  for (const [mk, list] of parties) {
    const first = list[0];
    if (list.length === 1) { g.lookup.set(mk, { kind: "one", party: first, label: label(first), by: "only" }); continue; }
    const defs = list.map((p) => defKey(p.msg));
    if (defs.every((x) => x === defs[0])) {
      g.identical.push({ mk, id: first.msg.id, ext: first.msg.ext, name: first.msg.name, dbNames: list.map((p) => p.dbName) });
      g.lookup.set(mk, { kind: "one", party: first, label: label(first), by: "identical" });
      continue;
    }
    const clash: Clash = { key: `${mode}:${mk}|${list.map((p) => p.pid).sort().join("|")}`, mk, id: first.msg.id, ext: first.msg.ext, parties: list };
    g.different.push(clash);
    const choice = choices.messages[clash.key];
    const names = sortedUnique(list.map((p) => shownName(p.msg))).join(" / ");
    if (choice && "pick" in choice) {
      const p = list.find((x) => x.pid === choice.pick);
      if (p) { g.lookup.set(mk, { kind: "one", party: p, label: label(p), by: "pick" }); continue; }
    } else if (choice && "both" in choice) {
      // One decode per distinct definition (identical copies would only repeat the same values).
      const seen = new Set<string>();
      const distinct = list.filter((p, k) => (seen.has(defs[k]) ? false : (seen.add(defs[k]), true)));
      g.lookup.set(mk, { kind: "both", parties: distinct, label: names });
      continue;
    }
    if (g.priority) {
      const rank = (p: Party) => g.priority!.indexOf(p.db);
      const best = Math.min(...list.map(rank));
      const top = list.filter((p) => rank(p) === best);
      // Two different definitions inside the top database itself: the order cannot decide between them.
      const topDefs = new Set(top.map((p) => defKey(p.msg)));
      if (topDefs.size === 1) { g.lookup.set(mk, { kind: "one", party: top[0], label: label(top[0]), by: "priority" }); continue; }
    }
    g.unresolved++;
    g.lookup.set(mk, { kind: "clash", clash, label: names });
  }
  g.identical.sort((a, b) => a.mk - b.mk);
  g.different.sort((a, b) => a.mk - b.mk);
  return g;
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
