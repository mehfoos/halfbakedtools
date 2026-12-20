import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildDbSet, dbKey, splitDbKey, emptyChoices, signalBits, decodeResolution, nameMatches, matchKey, defKey, dbStem, idFits,
  frameFields, proposeMode,
} from "./dbset.ts";
import type { DbRef, Choices, Decoder } from "./dbset.ts";
import type { Database, DbMessage, DbSignal } from "./dbtypes.ts";

// Hand-built databases (no DBC text needed: the set works on parsed databases).
function sig(name: string, startBit: number, length: number, over: Partial<DbSignal> = {}): DbSignal {
  return {
    name, startBit, length, byteOrder: "intel", signed: false, valueType: "int", factor: 1, offset: 0, factorText: "1", offsetText: "0",
    min: 0, max: 0, unit: "", receivers: [], mux: { selector: false, when: null }, attrs: {}, line: 0, ...over,
  };
}
function msg(id: number, name: string, signals: DbSignal[], line: number, ext = false): DbMessage {
  return { id, ext, name, length: 8, sender: "ECU", signals: signals.map((s, k) => ({ ...s, line: line + 1 + k })), attrs: {}, line };
}
function db(name: string, sha: string, messages: DbMessage[]): DbRef {
  const d: Database = { fileName: name, encoding: "windows-1252", version: "", nodes: [], messages, unassigned: [], valueTables: {}, attrDefs: {}, attrs: {}, problems: [] };
  const sha256 = sha.repeat(64).slice(0, 64);
  return { key: dbKey(name, sha256), name, sha256, db: d };
}

const A = db("powertrain.dbc", "a", [
  msg(0x100, "EngineData", [sig("Speed", 0, 16, { factor: 0.25, factorText: "0.25", unit: "rpm" })], 10),
  msg(0x200, "Gear", [sig("Gear", 0, 4)], 20),
  msg(0x18fef100, "CCVS", [sig("WheelSpeed", 8, 16)], 30, true),
  msg(0x300, "Status", [sig("Mode", 0, 2)], 40),
]);
const B = db("body.dbc", "b", [
  msg(0x100, "EngineData", [sig("Speed", 0, 16, { factor: 0.5, factorText: "0.5", unit: "rpm" })], 5),   // different scaling
  msg(0x200, "Gear", [sig("Gear", 0, 4)], 50),                                                             // identical
  msg(0x400, "Status", [sig("Door", 0, 1)], 60),                                                           // name used by A for 0x300
  msg(0x100, "Other11", [sig("X", 0, 8)], 70, true),                                                       // 29-bit 0x100: not 0x100
]);

test("database keys hold SHA-256 and file name; stems drop the extension", () => {
  const k = dbKey("my file.dbc", "AB".repeat(32));
  assert.deepEqual(splitDbKey(k), { sha256: "ab".repeat(32), name: "my file.dbc" });
  assert.equal(dbStem("powertrain.dbc"), "powertrain");
  assert.equal(dbStem(".dbc"), ".dbc");
});

test("default: every database on every channel, one group; all three clash kinds found", () => {
  const set = buildDbSet([A, B], ["f1:1", "f1:2"], {}, emptyChoices());
  assert.equal(set.groups.length, 1);
  const g = set.groups[0];
  assert.deepEqual(g.channels, ["f1:1", "f1:2"]);
  // Same identifier, identical definition: counted and listed, decoded with the first.
  assert.deepEqual(g.identical.map((s) => [s.id, s.name, s.dbNames]), [[0x200, "Gear", ["powertrain.dbc", "body.dbc"]]]);
  const gear = set.resolve("f1:2", 0x200, false)!;
  assert.equal(gear.kind, "one");
  assert.equal(gear.kind === "one" && gear.by, "identical");
  // Same identifier, different definition: waits for a choice.
  assert.equal(g.different.length, 1);
  assert.equal(g.different[0].id, 0x100);
  assert.deepEqual(g.different[0].parties.map((p) => p.dbName), ["powertrain.dbc", "body.dbc"]);
  assert.equal(g.unresolved, 1);
  assert.equal(set.unresolved, 1);
  const r = set.resolve("f1:1", 0x100, false)!;
  assert.equal(r.kind, "clash");
  assert.equal(decodeResolution(r, new Uint8Array(8), 8, () => { throw new Error("must not decode"); }), null, "nothing decoded with a clash");
  // 11-bit and 29-bit 0x100 are different identifiers.
  const x = set.resolve("f1:1", 0x100, true)!;
  assert.equal(x.kind === "one" && x.party.msg.name, "Other11");
  // Same name, different identifier: both kept; the name is shown with the database name.
  assert.deepEqual(g.names.map((n) => [n.name, n.where.map((w) => [w.dbName, w.id])]), [["Status", [["powertrain.dbc", 0x300], ["body.dbc", 0x400]]]]);
  assert.equal(set.resolve("f1:1", 0x300, false)!.label, "Status (powertrain.dbc)");
  assert.equal(set.resolve("f1:1", 0x400, false)!.label, "Status (body.dbc)");
  assert.equal(set.resolve("f1:1", 0x18fef100, true)!.label, "CCVS");
  assert.equal(set.resolve("f1:1", 0x555, false), null, "no database defines it");
  assert.equal(set.resolve("f9:1", 0x200, false), null, "unknown channel");
});

test("channel assignment: groups by database set; a channel with no databases has none", () => {
  const set = buildDbSet([A, B], ["f1:1", "f1:2", "f2:1"], { "f1:2": [B.key], "f2:1": [] }, emptyChoices());
  assert.equal(set.groups.length, 1 + 1);
  assert.equal(set.byChannel.get("f2:1"), undefined);
  assert.equal(set.resolve("f2:1", 0x200, false), null);
  const onlyB = set.resolve("f1:2", 0x100, false)!;
  assert.equal(onlyB.kind === "one" && onlyB.party.dbName, "body.dbc", "only body.dbc on channel 2: no clash there");
  assert.equal(onlyB.label, "EngineData", "no name clash inside body.dbc alone");
  assert.equal(set.resolve("f1:1", 0x100, false)!.kind, "clash");
  assert.equal(set.unresolved, 1);
  // A stale key (a database no longer loaded) is ignored.
  const s2 = buildDbSet([A], ["c"], { c: [A.key, B.key] }, emptyChoices());
  assert.equal(s2.groups[0].dbs.length, 1);
});

test("choice: pick one database for a message, keyed by file name and SHA-256", () => {
  const g0 = buildDbSet([A, B], ["c"], {}, emptyChoices()).groups[0];
  const clash = g0.different[0];
  assert.ok(clash.key.includes(A.key) && clash.key.includes(B.key), "the clash key names both files by SHA-256 and name");
  const choices: Choices = { messages: { [clash.key]: { pick: clash.parties[1].pid } }, priority: {} };
  const set = buildDbSet([A, B], ["c"], {}, choices);
  const r = set.resolve("c", 0x100, false)!;
  assert.equal(r.kind === "one" && r.party.dbName, "body.dbc");
  assert.equal(r.kind === "one" && r.by, "pick");
  assert.equal(set.unresolved, 0);
  // Loading the same files in the other order, on other channels, keeps the choice.
  const again = buildDbSet([B, A], ["x:7"], {}, choices);
  const r2 = again.resolve("x:7", 0x100, false)!;
  assert.equal(r2.kind === "one" && r2.party.dbName, "body.dbc");
  // A file with the same name but other content (other SHA-256) is asked again.
  const B2 = db("body.dbc", "c", B.db.messages);
  assert.equal(buildDbSet([A, B2], ["c"], {}, choices).resolve("c", 0x100, false)!.kind, "clash");
});

test("choice: priority order of databases for the channel group", () => {
  const g0 = buildDbSet([A, B], ["c"], {}, emptyChoices()).groups[0];
  const set = buildDbSet([A, B], ["c"], {}, { messages: {}, priority: { [g0.key]: [B.key, A.key] } });
  const r = set.resolve("c", 0x100, false)!;
  assert.equal(r.kind === "one" && r.party.dbName, "body.dbc");
  assert.equal(r.kind === "one" && r.by, "priority");
  assert.deepEqual(set.groups[0].priority, [B.key, A.key]);
  const set2 = buildDbSet([A, B], ["c"], {}, { messages: {}, priority: { [g0.key]: [A.key] } });
  const r2 = set2.resolve("c", 0x100, false)!;
  assert.equal(r2.kind === "one" && r2.party.dbName, "powertrain.dbc", "a partial order puts the rest after, in load order");
  assert.deepEqual(set2.groups[0].priority, [A.key, B.key]);
  // A per-message choice wins over the order.
  const pick = { [g0.different[0].key]: { pick: g0.different[0].parties[1].pid } };
  const r3 = buildDbSet([A, B], ["c"], {}, { messages: pick, priority: { [g0.key]: [A.key, B.key] } }).resolve("c", 0x100, false)!;
  assert.equal(r3.kind === "one" && r3.party.dbName, "body.dbc");
  // The order of another group of databases does not apply.
  assert.equal(buildDbSet([A, B, db("z.dbc", "d", [])], ["c"], {}, { messages: {}, priority: { [g0.key]: [B.key] } }).resolve("c", 0x100, false)!.kind, "clash");
});

test("choice: decode with both, signal names prefixed with the database name", () => {
  const g0 = buildDbSet([A, B], ["c"], {}, emptyChoices()).groups[0];
  const set = buildDbSet([A, B], ["c"], {}, { messages: { [g0.different[0].key]: { both: true } }, priority: {} });
  const r = set.resolve("c", 0x100, false)!;
  assert.equal(r.kind, "both");
  assert.equal(set.unresolved, 0);
  // A stand-in decoder: raw = first two bytes little-endian, phys = raw x factor.
  const decode: Decoder = (m, data) => m.signals.map((s) => { const raw = data[0] | (data[1] << 8); return { name: s.name, raw: String(raw), phys: raw * s.factor, unit: s.unit }; });
  const parts = decodeResolution(r, new Uint8Array([8, 0]), 2, decode)!;
  assert.deepEqual(parts.map((p) => [p.dbName, p.msgName, p.line, p.signals.map((s) => [s.name, s.phys, s.line])]), [
    ["powertrain.dbc", "EngineData", 10, [["powertrain.Speed", 2, 11]]],
    ["body.dbc", "EngineData", 5, [["body.Speed", 4, 6]]],
  ]);
  // A single definition keeps the plain names.
  const one = decodeResolution(set.resolve("c", 0x200, false)!, new Uint8Array([1, 0]), 2, decode)!;
  assert.deepEqual(one.map((p) => p.signals.map((s) => s.name)), [["Gear"]]);
});

test("two different definitions of one identifier inside one file: a clash the priority order cannot settle", () => {
  const D = db("dup.dbc", "e", [msg(0x10, "M1", [sig("a", 0, 8)], 3), msg(0x10, "M2", [sig("b", 0, 8)], 9)]);
  const g0 = buildDbSet([D], ["c"], {}, emptyChoices()).groups[0];
  assert.equal(g0.unresolved, 1);
  assert.notEqual(g0.different[0].parties[0].pid, g0.different[0].parties[1].pid, "each definition has its own id (file and line)");
  assert.equal(buildDbSet([D], ["c"], {}, { messages: {}, priority: { [g0.key]: [D.key] } }).unresolved, 1);
  const set = buildDbSet([D], ["c"], {}, { messages: { [g0.different[0].key]: { both: true } }, priority: {} });
  const parts = decodeResolution(set.resolve("c", 0x10, false)!, new Uint8Array([1]), 1, (m) => m.signals.map((s) => ({ name: s.name, raw: "1", phys: 1, unit: "" })))!;
  assert.deepEqual(parts.map((p) => p.signals[0].name), ["dup@3.a", "dup@9.b"]);
});

test("identical definition ignores comments, attributes and line numbers but not scaling", () => {
  const m1 = msg(0x1, "M", [sig("s", 0, 8)], 1);
  const m2 = { ...msg(0x1, "M", [sig("s", 0, 8, { comment: "other words", attrs: { GenSigStartValue: 3 } })], 99), comment: "x" };
  assert.equal(defKey(m1), defKey(m2));
  assert.notEqual(defKey(m1), defKey(msg(0x1, "M", [sig("s", 0, 8, { offset: 1 })], 1)));
  assert.notEqual(defKey(m1), defKey(msg(0x1, "M", [sig("s", 0, 8, { values: [["0", "Off"]] })], 1)));
});

test("signal bits: Intel and Motorola (sawtooth) layouts, most significant bit first", () => {
  assert.deepEqual(signalBits({ startBit: 0, length: 4, byteOrder: "intel" }), [3, 2, 1, 0]);
  assert.deepEqual(signalBits({ startBit: 6, length: 4, byteOrder: "intel" }), [9, 8, 7, 6], "crosses into byte 1");
  assert.deepEqual(signalBits({ startBit: 7, length: 12, byteOrder: "motorola" }), [7, 6, 5, 4, 3, 2, 1, 0, 15, 14, 13, 12]);
  assert.deepEqual(signalBits({ startBit: 1, length: 4, byteOrder: "motorola" }), [1, 0, 15, 14], "from bit 0 of byte 0 to bit 7 of byte 1");
});

test("message name filter test", () => {
  const set = buildDbSet([A, B], ["c"], {}, emptyChoices());
  assert.ok(nameMatches(set.resolve("c", 0x18fef100, true), "ccv"));
  assert.ok(!nameMatches(set.resolve("c", 0x18fef100, true), "gear"));
  assert.ok(nameMatches(set.resolve("c", 0x300, false), "powertrain"), "the database name shown with a clashing name counts");
  assert.ok(nameMatches(set.resolve("c", 0x100, false), "enginedata"), "a clash matches on its definitions' names");
  assert.ok(!nameMatches(null, "x"));
  assert.equal(matchKey("id", 0x100, true) !== matchKey("id", 0x100, false), true);
});

// ---- Independent check of the database parts, 20 Dec 2026 ---------------------------------------------------------

test("F1: a message whose identifier is too wide for its frame type is never matched to a frame", () => {
  // 0x40000001 (29-bit) would match frame 0x1 once cut to 29 bits; 0x20000100 (11-bit) would match 29-bit 0x100.
  const W = db("wide.dbc", "f", [msg(0x40000001, "Wide", [sig("w", 0, 8)], 3, true), msg(0x20000100, "Wide11", [sig("v", 0, 8)], 5), msg(0x7ff, "Ok", [sig("o", 0, 8)], 7)]);
  const set = buildDbSet([W], ["c"], {}, emptyChoices());
  assert.equal(set.groups[0].outOfRange, 2);
  assert.equal(set.resolve("c", 0x1, true), null);
  assert.equal(set.resolve("c", 0x100, true), null);
  assert.equal(set.resolve("c", 0x40000001, true), null, "a frame identifier that cannot exist finds nothing either");
  assert.equal(set.resolve("c", 0x7ff, false)!.label, "Ok");
  assert.ok(idFits(0x1fffffff, true) && !idFits(0x20000000, true) && idFits(0x7ff, false) && !idFits(0x800, false));
});

test("F12: decode with both, two different files of the same name: the SHA-256 keeps their names apart", () => {
  const B1 = db("b.dbc", "c", [msg(0x10, "Msg", [sig("x", 0, 8)], 3)]);
  const B2 = db("b.dbc", "d", [msg(0x10, "Msg", [sig("x", 0, 8, { factor: 2, factorText: "2" })], 3)]);
  const g0 = buildDbSet([B1, B2], ["c"], {}, emptyChoices()).groups[0];
  const set = buildDbSet([B1, B2], ["c"], {}, { messages: { [g0.different[0].key]: { both: true } }, priority: {} });
  const parts = decodeResolution(set.resolve("c", 0x10, false)!, new Uint8Array([1]), 1, (m) => m.signals.map((s) => ({ name: s.name, raw: "1", phys: s.factor, unit: "" })))!;
  assert.deepEqual(parts.map((p) => p.signals.map((s) => [s.name, s.phys])), [[["b#cccccccc.x", 1]], [["b#dddddddd.x", 2]]]);
});

test("F13: a priority list naming none of the group's databases sets no order", () => {
  const g0 = buildDbSet([A, B], ["c"], {}, emptyChoices()).groups[0];
  const set = buildDbSet([A, B], ["c"], {}, { messages: {}, priority: { [g0.key]: ["0".repeat(64) + " gone.dbc"] } });
  assert.equal(set.groups[0].priority, null);
  assert.equal(set.resolve("c", 0x100, false)!.kind, "clash");
  assert.equal(set.unresolved, 1);
});

test("F15: definitions that differ in a long name or frame format are not identical", () => {
  const m1 = msg(0x1, "M", [sig("s", 0, 8)], 1);
  assert.notEqual(defKey(m1), defKey(msg(0x1, "M", [sig("s", 0, 8, { longName: "Signal_s_long" })], 1)));
  assert.notEqual(defKey(m1), defKey({ ...m1, frameFormat: "ExtendedCAN" }));
  assert.notEqual(defKey(m1), defKey({ ...m1, longName: "Message_M_long" }));
  assert.equal(defKey(m1), defKey({ ...m1 }));
});

test("long message names: the trace shows SystemMessageLongSymbol, the filter finds both names", () => {
  const L = db("long.dbc", "a", [{ ...msg(0x10, "Short_cut_name", [sig("x", 0, 8)], 3), longName: "A_message_name_longer_than_32_characters" }]);
  const set = buildDbSet([L], ["c"], {}, emptyChoices());
  const r = set.resolve("c", 0x10, false)!;
  assert.equal(r.label, "A_message_name_longer_than_32_characters");
  assert.ok(nameMatches(r, "short_cut") && nameMatches(r, "longer_than"));
  const parts = decodeResolution(r, new Uint8Array([1]), 1, (m) => m.signals.map((s) => ({ name: s.name, raw: "1", phys: 1, unit: "" })))!;
  assert.deepEqual([parts[0].msgName, parts[0].msgLongName], ["Short_cut_name", "A_message_name_longer_than_32_characters"]);
});

// ---- J1939 matching modes (phase 4) ---------------------------------------------------------------------------------

// Made-up J1939 messages. 0x18FECA00: priority 6, PGN 0xFECA (PDU2), source 0x00. 0x18EF2103: priority 6, PGN 0xEF00
// (PDU1), destination 0x21, source 0x03.
function jmsg(id: number, name: string, line: number, factor = 1, frameFormat = "J1939PG"): DbMessage {
  return { ...msg(id, name, [sig("v", 0, 8, { factor, factorText: String(factor) })], line, true), frameFormat };
}

test("matching modes: which bits a message pins (keys)", () => {
  assert.equal(matchKey("id", 0x18feca00, true), `x${0x800 + 0xfeca}:6:0:*`);
  assert.equal(matchKey("pgn", 0x18feca00, true), `x${0x800 + 0xfeca}:*:*:*`);
  assert.equal(matchKey("pgn-sa", 0x18feca00, true), `x${0x800 + 0xfeca}:*:0:*`);
  assert.equal(matchKey("pgn-sa-da", 0x18feca00, true), `x${0x800 + 0xfeca}:*:0:*`, "PDU2 has no destination");
  assert.equal(matchKey("pgn-sa-da", 0x18ef2103, true), `x${0x800 + 0xef00}:*:3:33`, "PDU1: destination 0x21 = 33");
  assert.equal(matchKey("pgn", 0x18ef2103, true), `x${0x800 + 0xef00}:*:*:*`, "PDU1: the destination is not part of the PGN");
  assert.equal(matchKey("pgn", 0x123, false), "s291:*:*:*", "11-bit identifiers are matched whole in every mode");
  const f = frameFields(0x0cfeca17, true);
  assert.deepEqual([f.prio, f.pgn, f.sa, f.da], [3, 0xfeca, 0x17, null]);
});

test("matching modes: a frame from another source address or priority matches by PGN, not by whole identifier", () => {
  const J = db("j.dbc", "1", [jmsg(0x18feca00, "DM1", 10), jmsg(0x18ef2103, "PropA", 20), msg(0x123, "Plain", [sig("p", 0, 8)], 30)]);
  const byId = buildDbSet([J], ["c"], {}, emptyChoices(), () => "id");
  assert.equal(byId.resolve("c", 0x18feca00, true)!.label, "DM1");
  assert.equal(byId.resolve("c", 0x18feca17, true), null, "other source address");
  assert.equal(byId.resolve("c", 0x0cfeca00, true), null, "other priority");
  const byPgn = buildDbSet([J], ["c"], {}, emptyChoices(), () => "pgn");
  assert.equal(byPgn.resolve("c", 0x0cfeca17, true)!.label, "DM1");
  assert.equal(byPgn.resolve("c", 0x18ef9903, true)!.label, "PropA", "PDU1: any destination");
  assert.equal(byPgn.resolve("c", 0x123, false)!.label, "Plain");
  assert.equal(byPgn.resolve("c", 0x18fecb00, true), null, "other PGN");
  const bySa = buildDbSet([J], ["c"], {}, emptyChoices(), () => "pgn-sa");
  assert.equal(bySa.resolve("c", 0x0cfeca00, true)!.label, "DM1", "priority ignored");
  assert.equal(bySa.resolve("c", 0x18feca17, true), null, "source address tested");
  assert.equal(bySa.resolve("c", 0x18ef9903, true)!.label, "PropA", "destination ignored");
  const bySaDa = buildDbSet([J], ["c"], {}, emptyChoices(), () => "pgn-sa-da");
  assert.equal(bySaDa.resolve("c", 0x18ef9903, true), null, "destination tested for PDU1");
  assert.equal(bySaDa.resolve("c", 0x14ef2103, true)!.label, "PropA");
  // A transported message has no priority: fields with prio null skip the priority test, even in whole-identifier mode.
  const fields = { ext: true, id: 0, prio: null, pgn: 0xfeca, sa: 0, da: null };
  assert.equal(byId.resolveFields("c", fields)!.label, "DM1");
  assert.equal(byId.resolveFields("c", { ...fields, sa: 5 }), null);
});

test("matching modes: per-database override on a channel, and an Annex is always matched by PGN", () => {
  const J = db("j.dbc", "1", [jmsg(0x18feca00, "DM1", 10)]);
  const X: DbRef = { ...db("annex.xlsx", "2", [{ ...jmsg(0x00fecafe, "DM1A", 3) }]), pgnOnly: true };
  // Channel in whole-identifier mode; J overridden to PGN.
  const set = buildDbSet([J], ["c"], {}, emptyChoices(), () => "id", (_c, k) => (k === J.key ? "pgn" : undefined));
  assert.equal(set.groups[0].modes[J.key], "pgn");
  assert.equal(set.resolve("c", 0x18feca33, true)!.label, "DM1");
  // The Annex's placeholder priority 0 and source 0xFE are never tested.
  const ax = buildDbSet([X], ["c"], {}, emptyChoices(), () => "id");
  assert.equal(ax.groups[0].modes[X.key], "pgn");
  assert.equal(ax.resolve("c", 0x18feca00, true)!.label, "DM1A");
  // Both on one channel, J in whole-identifier mode: a frame from J's exact identifier matches both (a clash); from
  // another source only the Annex.
  const both = buildDbSet([J, X], ["c"], {}, emptyChoices(), () => "id");
  assert.equal(both.resolve("c", 0x18feca00, true)!.kind, "clash");
  assert.equal(both.resolve("c", 0x18feca44, true)!.label, "DM1A");
  assert.equal(both.groups[0].different.length, 1);
  assert.equal(both.groups[0].different[0].kind, "id");
  assert.match(both.groups[0].key, /^mixed\n/);
});

test("proposed mode: PGN when a DBC marks messages J1939PG or an Annex is assigned", () => {
  const J = db("j.dbc", "1", [jmsg(0x18feca00, "DM1", 10), msg(0x123, "Plain", [sig("p", 0, 8)], 30)]);
  assert.deepEqual(proposeMode([A]), null);
  const p = proposeMode([A, J])!;
  assert.equal(p.mode, "pgn");
  assert.match(p.why, /j\.dbc marks 1 of its 2 messages as J1939 parameter groups/);
  const X: DbRef = { ...db("annex.xlsx", "2", []), pgnOnly: true };
  assert.match(proposeMode([X])!.why, /annex\.xlsx is a J1939 Digital Annex/);
});

test("source address clash: same PGN from two sources, found once the mode ignores the source address", () => {
  // The same PGN (0xFF10, proprietary B) from source 0x10 and 0x20, laid out differently.
  const P = db("prop.dbc", "3", [jmsg(0x18ff1010, "FromTen", 10, 1), jmsg(0x18ff1020, "FromTwenty", 20, 2)]);
  // Whole identifier and PGN + source: no clash.
  assert.equal(buildDbSet([P], ["c"], {}, emptyChoices(), () => "pgn-sa").unresolved, 0);
  assert.equal(buildDbSet([P], ["c"], {}, emptyChoices(), () => "id").unresolved, 0);
  const g0 = buildDbSet([P], ["c"], {}, emptyChoices(), () => "pgn").groups[0];
  assert.equal(g0.unresolved, 1);
  const c = g0.different[0];
  assert.equal(c.kind, "sa");
  assert.equal(c.pgn, 0xff10);
  assert.deepEqual(c.parties.map((p) => p.msg.name), ["FromTen", "FromTwenty"]);
  // Choice: match on the source address for this PGN.
  const set = buildDbSet([P], ["c"], {}, { messages: { [c.key]: { bySa: true } }, priority: {} }, () => "pgn");
  assert.equal(set.unresolved, 0);
  assert.equal(set.groups[0].different.length, 0, "the clash is settled by splitting it");
  assert.equal(set.resolve("c", 0x0cff1010, true)!.label, "FromTen", "priority still ignored");
  assert.equal(set.resolve("c", 0x18ff1020, true)!.label, "FromTwenty");
  assert.equal(set.resolve("c", 0x18ff1030, true), null, "a source neither definition names");
  // Or pick one for every source.
  const pick = buildDbSet([P], ["c"], {}, { messages: { [c.key]: { pick: c.parties[1].pid } }, priority: {} }, () => "pgn");
  assert.equal(pick.resolve("c", 0x18ff1010, true)!.label, "FromTwenty");
  assert.equal(pick.resolve("c", 0x18ff1077, true)!.label, "FromTwenty");
  // Identical definitions from two sources: nothing to choose.
  const Q = db("q.dbc", "4", [jmsg(0x18ff1010, "Same", 10), jmsg(0x18ff1020, "Same", 20)]);
  const gq = buildDbSet([Q], ["c"], {}, emptyChoices(), () => "pgn").groups[0];
  assert.equal(gq.unresolved, 0);
  assert.equal(gq.identical.length, 1);
});

test("source address clash: matching on source leaves a clash between two definitions from the same source", () => {
  const P = db("p.dbc", "5", [jmsg(0x18ff1010, "A10", 10, 1), jmsg(0x18ff1020, "A20", 20, 2)]);
  const Q = db("q.dbc", "6", [jmsg(0x18ff1010, "B10", 10, 3)]);
  const g0 = buildDbSet([P, Q], ["c"], {}, emptyChoices(), () => "pgn").groups[0];
  assert.equal(g0.different.length, 1);
  const set = buildDbSet([P, Q], ["c"], {}, { messages: { [g0.different[0].key]: { bySa: true } }, priority: {} }, () => "pgn");
  assert.equal(set.unresolved, 1);
  const left = set.groups[0].different[0];
  assert.equal(left.kind, "id");
  assert.deepEqual(left.parties.map((p) => p.msg.name), ["A10", "B10"]);
  assert.equal(set.resolve("c", 0x18ff1020, true)!.label, "A20");
  assert.equal(set.resolve("c", 0x18ff1010, true)!.kind, "clash");
});

test("choices saved in phase 3 (whole-identifier keys) still apply", () => {
  const g0 = buildDbSet([A, B], ["c"], {}, emptyChoices()).groups[0];
  assert.equal(g0.key.startsWith("whole\n"), true, "group key unchanged for whole-identifier mode");
  const old = `whole:${0x100}|${g0.different[0].key}`;
  const set = buildDbSet([A, B], ["c"], {}, { messages: { [old]: { pick: g0.different[0].parties[1].pid } }, priority: {} });
  const r = set.resolve("c", 0x100, false)!;
  assert.equal(r.kind === "one" && r.party.dbName, "body.dbc");
});
