import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildDbSet, dbKey, splitDbKey, emptyChoices, signalBits, decodeResolution, nameMatches, matchKey, defKey, dbStem, idFits,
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
  assert.equal(matchKey("whole", 0x100, true) !== matchKey("whole", 0x100, false), true);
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
