// Tests for the DBC writer. Every database and workbook here is written by hand and MADE UP (invented names,
// identifiers, PGNs and SPNs); expected texts are typed by hand. No SAE content is used anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { writeDbc, writeDbcReport, encodeDbc, dbcName, dbcNames, reportText, NAME_ATTR } from "./dbc-write.ts";
import { parseDbc } from "./dbc.ts";
import { decodeMessage } from "./decode.ts";
import { readDigitalAnnex } from "./annex.ts";
import type { Database, DbMessage, DbSignal } from "./dbtypes.ts";

const sig = (o: Partial<DbSignal> & { name: string; startBit: number; length: number }): DbSignal => ({
  byteOrder: "intel", signed: false, valueType: "int", factor: 1, offset: 0, factorText: "1", offsetText: "0", min: 0, max: 0,
  unit: "", receivers: [], mux: { selector: false, when: null }, attrs: {}, line: 0, ...o,
});

const dbOf = (o: Partial<Database>): Database => ({
  fileName: "made-up.dbc", encoding: "windows-1252", version: "", nodes: [], messages: [], unassigned: [], valueTables: {},
  attrDefs: {}, attrs: {}, problems: [], ...o,
});

/** The name an item had before writing: the writer's *NameInSource attribute, else its long name, else its name. A
 *  Digital Annex message's long name is its group label, which the writer keeps only in the Label attribute. */
const nameOf = (x: { name: string; longName?: string; attrs?: Record<string, string | number> }, useLong = true): string => {
  const before = x.attrs?.[NAME_ATTR.signal] ?? x.attrs?.[NAME_ATTR.message];
  return before !== undefined && before !== "" ? String(before) : (useLong ? x.longName : undefined) ?? x.name;
};

/** Everything a DBC file holds, in a form two Databases can be compared in: names as before writing (nameOf),
 *  attribute values equal to their default left out (the Database holds values after defaults), line numbers left
 *  out. */
function held(db: Database, reportPrefix = "", source: "dbc" | "annex" = "dbc") {
  const LONG = new Set(["SystemSignalLongSymbol", "SystemMessageLongSymbol", "SystemNodeLongSymbol", NAME_ATTR.signal, NAME_ATTR.message]);
  const attrs = (a: Record<string, string | number>, drop: string[] = []) => Object.fromEntries(Object.keys(a).sort()
    .filter((k) => !LONG.has(k) && !drop.includes(k) && !(db.attrDefs[k]?.default !== undefined && a[k] === db.attrDefs[k].default))
    .map((k) => [k, a[k]]));
  const nm = (x: { name: string; longName?: string; attrs?: Record<string, string | number> }) => nameOf(x);
  const sg = (m: { signals: DbSignal[] }, s: DbSignal) => ({
    name: nm(s), startBit: s.startBit, length: s.length, byteOrder: s.byteOrder, signed: s.signed, valueType: s.valueType,
    factor: s.factor, offset: s.offset, min: s.min, max: s.max, unit: s.unit, receivers: s.receivers, mux: s.mux,
    muxRanges: s.muxRanges?.map((r) => ({ selector: nm(m.signals.find((g) => g.name === r.selector) ?? { name: r.selector }), ranges: r.ranges })),
    values: s.values, comment: s.comment, attrs: attrs(s.attrs),
  });
  let comment = db.comment;
  if (reportPrefix && comment?.startsWith(reportPrefix)) comment = comment.slice(reportPrefix.length) || undefined;
  return JSON.parse(JSON.stringify({
    version: db.version, nodes: db.nodes, valueTables: Object.values(db.valueTables), attrs: attrs(db.attrs), comment,
    messages: db.messages.map((m: DbMessage) => ({
      id: m.id, ext: m.ext, name: nameOf(m, source !== "annex"), length: m.length, sender: m.sender, comment: m.comment, frameFormat: m.frameFormat,
      cycleTimeMs: m.cycleTimeMs, attrs: attrs(m.attrs, ["VFrameFormat", "GenMsgCycleTime"]), signals: m.signals.map((s) => sg(m, s)),
    })),
    unassigned: db.unassigned.map((s) => sg({ signals: db.unassigned }, s)),
  }));
}

/** Writes, reads back with dbc.ts and checks that everything DBC holds is the same, and that no line is refused. */
function roundTrip(db: Database, source: "dbc" | "annex" = "dbc", notHeld?: (h: ReturnType<typeof held>) => void): Database {
  const w = writeDbcReport(db, { source });
  const back = parseDbc(encodeDbc(w.text), "back.dbc");
  assert.deepEqual(back.problems, [], "the written file reads back without problems");
  const want = held(db, "", source);
  notHeld?.(want);
  assert.deepEqual(held(back, reportText(db, w.report, source), source), want);
  return back;
}

/** Made-up frames: every byte pattern from a fixed generator, decoded with both databases. */
function sameDecoding(a: Database, b: Database): number {
  let seed = 7, n = 0;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed >> 8 & 0xff; };
  a.messages.forEach((m, i) => {
    for (let k = 0; k < 50; k++) {
      const data = new Uint8Array(Math.max(m.length, 1)).map(rnd);
      // Signals by their name before any change.
      const named = (msg: DbMessage, out: ReturnType<typeof decodeMessage>) => out.map((d) => {
        const g = msg.signals.find((x) => x.name === d.name);
        return { ...d, name: g ? nameOf(g) : d.name };
      });
      assert.deepEqual(named(b.messages[i], decodeMessage(b.messages[i], data, m.length)), named(m, decodeMessage(m, data, m.length)), `${m.name} ${data}`);
      n++;
    }
  });
  return n;
}

// ---------------------------------------------------------------------------------------------------------------
// Names

test("DBC names: cantools' cleaning, a _ before a digit or a keyword", () => {
  assert.equal(dbcName("SPN 600190 Made-up speed"), "SPN_600190_Made_up_speed");
  assert.equal(dbcName("2nd"), "_2nd");
  assert.equal(dbcName(""), "_");
  assert.equal(dbcName("BO_"), "_BO_");
  assert.equal(dbcName("Temp °C"), "Temp__C");
  assert.equal(dbcName("Valid_Name_1"), "Valid_Name_1");
});

test("DBC names: unique in their scope, then cut to 32 characters", () => {
  const x40 = "x".repeat(40), x33 = "x".repeat(33);
  assert.deepEqual(dbcNames(["A", "A", "a b", "a_b", x40, x33]),
    ["A", "A_2", "a_b_2", "a_b", "x".repeat(27) + "_0000", "x".repeat(32)]);
});

// ---------------------------------------------------------------------------------------------------------------
// A small Database written exactly

const SMALL = dbOf({
  fileName: "small.dbc", version: "1.0", nodes: ["Engine ECU", "Dash"],
  messages: [
    { id: 0x123, ext: false, name: "Engine status", length: 8, sender: "Engine ECU", line: 0, comment: 'Made-up "status"', attrs: { GenMsgCycleTime: 100 }, cycleTimeMs: 100,
      signals: [
        sig({ name: "Mode", startBit: 0, length: 4, mux: { selector: true, when: null }, values: [["0", "Off"], ["1", "On"]] }),
        sig({ name: "Speed", startBit: 8, length: 16, factor: 0.01, factorText: "0.01", max: 655.35, unit: "km/h", receivers: ["Dash"], mux: { selector: false, when: 1 }, comment: "Two\nlines" }),
        sig({ name: "Temp", startBit: 31, length: 8, byteOrder: "motorola", signed: true, offset: -40, offsetText: "-40", min: -40, max: 87, unit: "°C" }),
      ] },
    { id: 0x18ff1000, ext: true, name: "Cruise", length: 8, sender: "", line: 0, attrs: {}, frameFormat: "J1939PG",
      signals: [sig({ name: "Ratio", startBit: 0, length: 32, valueType: "float32", attrs: { SPN: 500084 } })] },
  ],
  valueTables: { "On off": [["1", "On"], ["0", "Off"]] },
  attrDefs: { GenMsgCycleTime: { object: "BO_", type: "INT", range: ["0", "65535"], default: 0 } },
});

const SMALL_TEXT = [
  'VERSION "1.0"', "", "", "NS_ : ",
  ...["NS_DESC_", "CM_", "BA_DEF_", "BA_", "VAL_", "CAT_DEF_", "CAT_", "FILTER", "BA_DEF_DEF_", "EV_DATA_", "ENVVAR_DATA_",
    "SGTYPE_", "SGTYPE_VAL_", "BA_DEF_SGTYPE_", "BA_SGTYPE_", "SIG_TYPE_REF_", "VAL_TABLE_", "SIG_GROUP_", "SIG_VALTYPE_",
    "SIGTYPE_VALTYPE_", "BO_TX_BU_", "BA_DEF_REL_", "BA_REL_", "BA_DEF_DEF_REL_", "BU_SG_REL_", "BU_EV_REL_", "BU_BO_REL_",
    "SG_MUL_VAL_"].map((k) => "\t" + k),
  "", "BS_:", "",
  "BU_: Engine_ECU Dash",
  'VAL_TABLE_ On_off 1 "On" 0 "Off" ;',
  "", "",
  "BO_ 291 Engine_status: 8 Engine_ECU",
  ' SG_ Mode M : 0|4@1+ (1,0) [0|0] "" Vector__XXX',
  ' SG_ Speed m1 : 8|16@1+ (0.01,0) [0|655.35] "km/h" Dash',
  ' SG_ Temp : 31|8@0- (1,-40) [-40|87] "°C" Vector__XXX',
  "",
  "BO_ 2566852608 Cruise: 8 Vector__XXX",
  ' SG_ Ratio : 0|32@1+ (1,0) [0|0] "" Vector__XXX',
  "", "", "", "",
  'CM_ "Written by the CAN data analysis tool of halfbakedtools.com from small.dbc.',
  "Messages: 2. Signals: 4.",
  "Names changed to fit DBC names (ASCII letters, digits and _, not starting with a digit, at most 32 characters, unique): 3. A name cut to 32 characters keeps its full DBC name in SystemMessageLongSymbol or SystemSignalLongSymbol (not a multiplexor); a message or signal name that changed otherwise is kept as it was in MessageNameInSource or SignalNameInSource; a node's name before is kept in SystemNodeLongSymbol; value tables have no such attribute.",
  "Everything the tool kept from the source is in this file.",
  "End of the report of the CAN data analysis tool.",
  '";',
  'CM_ BO_ 291 "Made-up \\"status\\"";',
  'CM_ SG_ 291 Speed "Two',
  'lines";',
  'BA_DEF_ BO_  "GenMsgCycleTime" INT 0 65535;',
  'BA_DEF_ BU_  "SystemNodeLongSymbol" STRING ;',
  'BA_DEF_ BO_  "MessageNameInSource" STRING ;',
  'BA_DEF_ BO_  "VFrameFormat" ENUM  "StandardCAN","ExtendedCAN","reserved","J1939PG","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","StandardCAN_FD","ExtendedCAN_FD";',
  'BA_DEF_ SG_  "SPN" INT 0 524287;',
  'BA_DEF_DEF_  "GenMsgCycleTime" 0;',
  'BA_DEF_DEF_  "SystemNodeLongSymbol" "";',
  'BA_DEF_DEF_  "MessageNameInSource" "";',
  'BA_ "SystemNodeLongSymbol" BU_ Engine_ECU "Engine ECU";',
  'BA_ "GenMsgCycleTime" BO_ 291 100;',
  'BA_ "MessageNameInSource" BO_ 291 "Engine status";',
  'BA_ "VFrameFormat" BO_ 2566852608 3;',
  'BA_ "SPN" SG_ 2566852608 Ratio 500084;',
  'VAL_ 291 Mode 0 "Off" 1 "On" ;',
  "SIG_VALTYPE_ 2566852608 Ratio : 1;",
  "", "", "",
].join("\r\n");

test("writer: a small made-up Database gives exactly the text typed here", () => {
  assert.equal(writeDbc(SMALL), SMALL_TEXT);
});

test("writer: the small Database reads back the same (names as before writing)", () => {
  const back = roundTrip(SMALL);
  assert.equal(back.messages[0].name, "Engine_status");
  assert.equal(back.messages[0].longName, undefined, "text that is not a DBC name is never a long symbol");
  assert.equal(back.messages[0].attrs[NAME_ATTR.message], "Engine status");
  assert.deepEqual(back.nodes, ["Engine ECU", "Dash"]); // node long names replace the short ones when read
  assert.equal(back.messages[1].frameFormat, "J1939PG");
  assert.equal(back.messages[0].frameFormat, undefined, "no frame format is made up for a message that had none");
  assert.equal(back.messages[0].signals[0].attrs.SPN, undefined, "no SPN is made up for a signal that had none");
  sameDecoding(SMALL, back);
});

test("writer: no report comment on request; the database comment is then the only one", () => {
  const text = writeDbc(dbOf({ comment: "Made-up database" }), { reportComment: false });
  assert.match(text, /\r\nCM_ "Made-up database";\r\n/);
  assert.equal(parseDbc(encodeDbc(text), "x").comment, "Made-up database");
});

// ---------------------------------------------------------------------------------------------------------------
// A DBC with most statements: read, write, read again

const RICH = String.raw`VERSION "made-up 2"

NS_ :
	CM_

BS_:

BU_: Gateway Body Engine

VAL_TABLE_ Gears 0 "Neutral" 1 "First" 2 "Second" ;

BO_ 256 Engine: 8 Engine
 SG_ Speed : 0|16@1+ (0.125,0) [0|8031.875] "rpm" Gateway,Body
 SG_ Temp : 23|8@0- (1E-001,-40) [-40|215] "degC" Gateway
 SG_ Big : 32|32@1+ (1,0) [0|4294967295] "" Vector__XXX

BO_ 2566852862 J1939Msg: 8 Body
 SG_ Mux M : 0|8@1+ (1,0) [0|255] "" Vector__XXX
 SG_ A m0 : 8|16@1- (2,-1) [-65537|65533] "m" Vector__XXX
 SG_ B m1 : 8|32@1- (1,0) [0|0] "" Vector__XXX
 SG_ Inner m2M : 8|8@1+ (1,0) [0|0] "" Vector__XXX
 SG_ Deep m3 : 16|8@1+ (1,0) [0|0] "" Vector__XXX

BO_ 1024 Doubles: 16 Gateway
 SG_ D : 0|64@1- (1,0) [0|0] "" Vector__XXX
 SG_ F : 64|32@1- (1,0) [0|0] "" Vector__XXX

BO_ 3221225472 VECTOR__INDEPENDENT_SIG_MSG: 0 Vector__XXX
 SG_ Loose : 0|8@1+ (1,0) [0|0] "" Vector__XXX

BO_TX_BU_ 256 : Engine,Gateway;

CM_ "Made-up database comment";
CM_ BO_ 256 "Made-up engine message";
CM_ SG_ 256 Speed "Made-up speed, with a \"quote\"";
CM_ SG_ 3221225472 Loose "Made-up loose signal";
BA_DEF_ BO_ "GenMsgCycleTime" INT 0 65535;
BA_DEF_ BO_ "VFrameFormat" ENUM "StandardCAN","ExtendedCAN","reserved","J1939PG";
BA_DEF_ SG_ "GenSigStartValue" FLOAT 0 100;
BA_DEF_ SG_ "SigType" ENUM "Default","Range";
BA_DEF_ "BusType" STRING ;
BA_DEF_ BU_ "NmStationAddress" HEX 0 255;
BA_DEF_ SG_ "SPN" INT 0 524287;
BA_DEF_DEF_ "GenMsgCycleTime" 0;
BA_DEF_DEF_ "VFrameFormat" "StandardCAN";
BA_DEF_DEF_ "GenSigStartValue" 0;
BA_DEF_DEF_ "SigType" "Default";
BA_DEF_DEF_ "BusType" "CAN";
BA_DEF_DEF_ "SPN" 0;
BA_ "BusType" "CAN FD";
BA_ "GenMsgCycleTime" BO_ 256 100;
BA_ "VFrameFormat" BO_ 2566852862 3;
BA_ "GenSigStartValue" SG_ 256 Speed 2.5;
BA_ "SigType" SG_ 256 Temp 1;
BA_ "SPN" SG_ 2566852862 A 520000;
VAL_ 2566852862 Mux 0 "Made-up A" 1 "Made-up B" ;
VAL_ 3221225472 Loose 1 "One" ;
SIG_VALTYPE_ 1024 D : 2;
SIG_VALTYPE_ 1024 F : 1;
SG_MUL_VAL_ 2566852862 A Mux 0-0;
SG_MUL_VAL_ 2566852862 B Mux 1-1;
SG_MUL_VAL_ 2566852862 Deep Inner 3-3;
SG_MUL_VAL_ 2566852862 Inner Mux 2-2;
`;

test("writer: a made-up DBC with most statements reads back the same and decodes the same", () => {
  const db = parseDbc(strToU8(RICH), "rich.dbc");
  assert.deepEqual(db.problems, []);
  const back = roundTrip(db);
  assert.ok(sameDecoding(db, back) > 0);
  // Without the report, written again from what was read back: the same text (the writer is stable).
  const w1 = writeDbc(db, { reportComment: false });
  assert.equal(writeDbc(parseDbc(encodeDbc(w1), "rich.dbc"), { reportComment: false }), w1);
  assert.match(w1, /\r\nBO_TX_BU_ 256 : Engine,Gateway;\r\n/);
  assert.match(w1, /\r\nSG_MUL_VAL_ 2566852862 Inner Mux 2-2;\r\n/);
  assert.match(w1, /\r\nBO_ 3221225472 VECTOR__INDEPENDENT_SIG_MSG: 0 Vector__XXX\r\n SG_ Loose : 0\|8@1\+ \(1,0\) \[0\|0\] "" Vector__XXX\r\n/);
  assert.match(w1, /\r\nBA_ "SigType" SG_ 256 Temp 1;\r\n/, "enum values are written as their index");
  assert.doesNotMatch(w1, /BA_ "SigType" SG_ 256 Speed/, "a value equal to the default is not written");
  assert.match(w1, / SG_ Temp : 23\|8@0- \(1E-001,-40\)/, "factor and offset exactly as read");
});

test("writer: names that need changing keep the name before, and references follow them", () => {
  const db = dbOf({
    nodes: ["ECU"],
    messages: [{ id: 1, ext: false, name: "Two words", length: 8, sender: "ECU", line: 0, attrs: {}, signals: [
      sig({ name: "Sel ector", startBit: 0, length: 8, mux: { selector: true, when: null } }),
      sig({ name: "Dup", startBit: 8, length: 8, mux: { selector: false, when: 1 }, muxRanges: [{ selector: "Sel ector", ranges: [[1, 2]] }] }),
      sig({ name: "Dup", startBit: 16, length: 8, comment: "second of the same name" }),
      sig({ name: "a".repeat(40), startBit: 24, length: 8, values: [["1", "x"]] }),
    ] }],
  });
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.renamed.map((r) => r.to), ["Two_words", "Two_words.Sel_ector", "Two_words.Dup_2", "Two_words." + "a".repeat(32)]);
  assert.match(w.text, /\r\nSG_MUL_VAL_ 1 Dup Sel_ector 1-2;\r\n/);
  assert.match(w.text, /\r\nCM_ SG_ 1 Dup_2 "second of the same name";\r\n/);
  const back = roundTrip(db);
  assert.deepEqual(back.messages[0].signals.map((s) => [s.name, s.longName, s.attrs[NAME_ATTR.signal] || undefined]),
    [["Sel_ector", undefined, "Sel ector"], ["Dup", undefined, undefined], ["Dup_2", undefined, "Dup"], ["a".repeat(32), "a".repeat(40), undefined]]);
});

// ---------------------------------------------------------------------------------------------------------------
// What a DBC cannot hold: the report

test("report: characters Windows-1252 cannot hold become ? and are counted; UTF-8 keeps them", () => {
  const db = dbOf({ messages: [{ id: 2, ext: false, name: "M", length: 1, sender: "", line: 0, attrs: {}, signals: [sig({ name: "S", startBit: 0, length: 8, unit: "Ω€" })] }] });
  const w = writeDbcReport(db);
  const item = w.report.notHeld.find((x) => x.what === "Characters that Windows-1252 cannot hold");
  assert.equal(item?.count, 1);
  assert.deepEqual(item?.examples, ["U+03A9 Ω"]);
  const bytes = encodeDbc(w.text, "windows-1252");
  assert.equal(parseDbc(bytes, "x").messages[0].signals[0].unit, "?€");
  const w8 = writeDbcReport(db, { encoding: "utf-8" });
  assert.equal(w8.report.notHeld.length, 0);
  assert.equal(parseDbc(encodeDbc(w8.text, "utf-8"), "x", "utf-8").messages[0].signals[0].unit, "Ω€");
  assert.deepEqual([...encodeDbc("€Ω", "windows-1252")], [0x80, 0x3f]);
});

test("report: line breaks outside comments, a text ending in a backslash, a cycle time with a fraction", () => {
  const db = dbOf({ messages: [{ id: 3, ext: false, name: "M", length: 1, sender: "", line: 0, attrs: {}, cycleTimeMs: 12.5,
    signals: [sig({ name: "S", startBit: 0, length: 8, unit: "a\nb", values: [["1", "ends\\"]] })] }] });
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.notHeld.map((x) => `${x.what}: ${x.count}`), [
    "Cycle times that are not a whole number of milliseconds from 0 to 65535: 1",
    "Line breaks in a unit, value text or attribute text: 1",
    "Texts that end in a backslash: 1",
  ]);
  const back = parseDbc(encodeDbc(w.text), "x");
  assert.deepEqual(back.problems, []);
  assert.equal(back.messages[0].signals[0].unit, "a b");
  assert.deepEqual(back.messages[0].signals[0].values, [["1", "ends\\ "]]);
  assert.equal(back.messages[0].cycleTimeMs, undefined, "never rounded to a value the source did not give");
  // The report is also the first comment of the file.
  assert.match(back.comment ?? "", /^Written by the CAN data analysis tool[\s\S]*\n- Cycle times that are not a whole number of milliseconds from 0 to 65535: 1\. Not written/);
});

test("report: lines the reader could not use are listed as not in the file; warnings as written as read", () => {
  const db = parseDbc(strToU8(`VERSION ""
BU_: A
BO_ 5 M: 1 A
 SG_ S : 0|16@1+ (1,0) [0|0] "" A
CM_ BU_ A "a node comment";
SIG_GROUP_ 5 G 1 : S;
BA_ "Nope" BO_ 5 1;
`), "warn.dbc");
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.notHeld.map((x) => `${x.what}: ${x.count}. ${x.outcome}`), [
    "Statements of the source file this tool does not keep (node comment): 1. Not in this file.",
    "Statements of the source file this tool does not keep (signal group): 1. Not in this file.",
    "Lines of the source file the reader could not use (attribute not defined): 1. Not in this file.",
  ]);
  assert.deepEqual(w.report.notes, ["1 warning from reading the source (signal outside the message length): written as read."]);
});

test("report: an unknown range stays [0|0], never a value made up from the raw range", () => {
  const db = dbOf({ messages: [{ id: 6, ext: false, name: "M", length: 8, sender: "", line: 0, attrs: {}, signals: [sig({ name: "S", startBit: 0, length: 8, min: 0, max: 0 })] }] });
  assert.match(writeDbc(db), / SG_ S : 0\|8@1\+ \(1,0\) \[0\|0\] "" Vector__XXX/);
});

// ---------------------------------------------------------------------------------------------------------------
// A made-up Digital Annex: annex.ts -> DBC -> dbc.ts decodes the same

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const RELNS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const T = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A one-sheet workbook with text cells only (shared strings), as in annex.test.ts. */
function workbook(name: string, rows: (string | null)[][]): Uint8Array {
  const sst: string[] = [];
  let xml = `<worksheet ${NS}><sheetData>`;
  rows.forEach((row, r) => {
    xml += `<row r="${r + 1}">`;
    row.forEach((v, c) => {
      if (v === null) return;
      sst.push(v);
      xml += `<c r="${String.fromCharCode(65 + c)}${r + 1}" t="s"><v>${sst.length - 1}</v></c>`;
    });
    xml += "</row>";
  });
  return zipSync({
    "_rels/.rels": strToU8(`<Relationships ${RELNS}><Relationship Id="rId1" Type="${T}officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    "xl/workbook.xml": strToU8(`<workbook ${NS}><sheets><sheet name="${esc(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8(`<Relationships ${RELNS}><Relationship Id="rId1" Type="${T}worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rIdS" Type="${T}sharedStrings" Target="sharedStrings.xml"/></Relationships>`),
    "xl/worksheets/sheet1.xml": strToU8(xml + "</sheetData></worksheet>"),
    "xl/sharedStrings.xml": strToU8(`<sst ${NS}>${sst.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("")}</sst>`),
  });
}

const HEAD = ["PGN", "Acronym", "Parameter Group Label", "PGN Data Length", "Transmission Rate", "SPN", "SPN Position in PGN", "SPN Name", "SPN Length", "Resolution", "Offset", "Data Range", "Units", "SPN Description"];
const ANNEX = workbook("SPNs & PGNs", [
  HEAD,
  ["65300", "MUA", "Made-up alpha group", "8 bytes", "100 ms", "600001", "1-2", "Made-up alpha speed (front)", "2 bytes", "0.125 rpm/bit", "0", "0 to 8031.875 rpm", "rpm", "Made-up.\nTwo lines."],
  ["65300", "MUA", "Made-up alpha group", "8 bytes", "100 ms", "600002", "3", "Made-up alpha temperature", "1 byte", "1 deg C/bit", "-40 deg C", "-40 to 210 deg C", "deg C", ""],
  ["65300", "MUA", "Made-up alpha group", "8 bytes", "100 ms", "600003", "4.1", "Made-up alpha switch", "2 bits", "4 states/2 bit", "0", "0 to 3", "", ""],
  ["65300", "MUA", "Made-up alpha group", "8 bytes", "100 ms", "600004", "5", "Made-up alpha text", "Variable", "ASCII", "", "", "", ""],
  ["65301", "", "", "8 bytes", "12.5 ms", "600011", "1", "Made-up beta level", "1 byte", "0.4 %/bit", "0", "0 to 100 %", "%", ""],
]);

test("annex: a made-up Digital Annex becomes a DBC that decodes the same; the report names the SAE licence", () => {
  const a = readDigitalAnnex(ANNEX, "made-up-annex.xlsx");
  assert.equal(a.notDecodable.length, 1);
  const w = writeDbcReport(a.db, { source: "annex" });
  // The 12.5 ms cycle time cannot be GenMsgCycleTime (a whole number): the only difference, and it is reported.
  const back = roundTrip(a.db, "annex", (h) => { delete h.messages[1].cycleTimeMs; });
  assert.ok(sameDecoding(a.db, back) > 0);
  const top = reportText(a.db, w.report, "annex");
  assert.match(top, /holds content from your own copy of the SAE J1939 Digital Annex; it is covered by your SAE licence terms/);
  assert.deepEqual(w.report.notHeld.map((x) => `${x.what}: ${x.count}`), [
    "Rows or SPNs of the Digital Annex this tool does not decode (variable length): 1",
    "Cycle times that are not a whole number of milliseconds from 0 to 65535: 1",
    // The made-up SPNs are above cantools' SPN range (INT 0 524287), so none can be taken for a real one.
    "Attribute values outside their definition's range: 4",
  ]);
  // J1939 frame format and SPN numbers are written; every message is J1939PG, so VFrameFormat may have its default.
  assert.match(w.text, /\r\nBA_ "VFrameFormat" BO_ 2164200702 3;\r\n/);
  assert.match(w.text, /\r\nBA_ "SPN" SG_ 2164200702 SPN_600001_Made_up_alpha_speed__ 600001;\r\n/);
  // The long symbol holds the full DBC name (cut to 32 above); the sheet's own text is in SignalNameInSource.
  assert.match(w.text, /\r\nBA_ "SystemSignalLongSymbol" SG_ 2164200702 SPN_600001_Made_up_alpha_speed__ "SPN_600001_Made_up_alpha_speed__front_";\r\n/);
  assert.match(w.text, /\r\nBA_ "SignalNameInSource" SG_ 2164200702 SPN_600001_Made_up_alpha_speed__ "SPN 600001 Made-up alpha speed \(front\)";\r\n/);
  assert.match(w.text, /\r\nBA_ "GenMsgCycleTime" BO_ 2164200702 100;\r\n/);
  assert.doesNotMatch(w.text, /BA_ "SystemMessageLongSymbol"/, "the group label is not a name: it is only in Label");
  assert.match(w.text, /\r\nBA_ "Label" BO_ 2164200702 "Made-up alpha group";\r\n/);
  assert.equal(back.messages[0].signals[0].longName, "SPN_600001_Made_up_alpha_speed__front_");
  assert.equal(back.messages[0].signals[0].attrs[NAME_ATTR.signal], "SPN 600001 Made-up alpha speed (front)");
  assert.equal(back.messages[0].signals[0].comment, "Made-up.\nTwo lines.");
  assert.equal(back.messages[0].signals[0].attrs.SPN, 600001);
  assert.equal(back.messages[0].frameFormat, "J1939PG");
  assert.equal(back.messages[0].name, "MUA");
  assert.equal(back.messages[0].longName, undefined);
  assert.equal(back.messages[1].name, "PGN_65301");
  assert.equal(back.messages[1].longName, undefined);
  assert.equal(back.messages[1].attrs[NAME_ATTR.message], "PGN 65301");
  assert.equal(back.messages[1].cycleTimeMs, undefined);
});

// ---------------------------------------------------------------------------------------------------------------
// Findings of the independent check of the writer (20 Dec 2026, B1 to B13): each test failed before its fix.

const LINES = (text: string): string[] => text.split("\r\n");

test("B1: attribute values the file gives are written even when equal to the default (cantools reads some only from BA_)", () => {
  const db = parseDbc(strToU8(`VERSION ""
BU_: A
BO_ 5 M: 8 A
 SG_ S : 0|8@1+ (1,0) [0|0] "" A
 SG_ T : 8|8@1+ (1,0) [0|0] "" A
BA_DEF_ "Baudrate" INT 0 1000000;
BA_DEF_ SG_ "GenSigStartValue" INT 0 255;
BA_DEF_ BO_ "VFrameFormat" ENUM "StandardCAN","ExtendedCAN";
BA_DEF_DEF_ "Baudrate" 500000;
BA_DEF_DEF_ "GenSigStartValue" 0;
BA_DEF_DEF_ "VFrameFormat" "StandardCAN";
BA_ "Baudrate" 500000;
BA_ "GenSigStartValue" SG_ 5 S 0;
BA_ "VFrameFormat" BO_ 5 0;
`), "b1.dbc");
  assert.deepEqual(db.problems, []);
  const text = writeDbc(db);
  const ba = LINES(text).filter((l) => l.startsWith("BA_ "));
  assert.deepEqual(ba, ['BA_ "Baudrate" 500000;', 'BA_ "VFrameFormat" BO_ 5 0;', 'BA_ "GenSigStartValue" SG_ 5 S 0;'],
    "the three values the file gives; T's start value only came from the default and is not written");
  const back = parseDbc(encodeDbc(text), "back.dbc");
  assert.deepEqual(back.attrsInFile, ["Baudrate"]);
  assert.deepEqual(back.messages[0].signals.map((s) => s.attrsInFile), [["GenSigStartValue"], undefined]);
  assert.equal(writeDbc(back, { reportComment: false }), writeDbc(db, { reportComment: false }), "stable when written again");
});

test("B2: a Digital Annex's group label is not written as a long symbol, and no long symbol holds text that is not a name", () => {
  const book = workbook("SPNs & PGNs", [
    HEAD,
    ["65310", "", "Made-up shared label", "8 bytes", "", "600101", "1", "Made-up one", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65311", "", "Made-up shared label", "8 bytes", "", "600102", "1", "Made-up two", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65312", "MUSAME", "First", "8 bytes", "", "600103", "1", "Made-up three", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65313", "MUSAME", "First", "8 bytes", "", "600104", "1", "Made-up four with a name longer than thirty-two", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
  ]);
  const a = readDigitalAnnex(book, "made-up-b2.xlsx");
  const w = writeDbcReport(a.db, { source: "annex" });
  const longs = LINES(w.text).filter((l) => /^BA_ "System\w+LongSymbol"/.test(l)).map((l) => /"([^"]*)";$/.exec(l)![1]);
  assert.ok(longs.length > 0);
  for (const t of longs) assert.match(t, /^[A-Za-z_][A-Za-z0-9_]*$/, `long symbol ${t} is a DBC name`);
  assert.deepEqual(LINES(w.text).filter((l) => l.startsWith("BO_ ")).map((l) => l.split(" ")[2]),
    ["PGN_65310:", "PGN_65311:", "MUSAME:", "MUSAME_2:"], "four different names");
  assert.equal(LINES(w.text).filter((l) => l.startsWith('BA_ "Label" BO_')).length, 4);
  const back = roundTrip(a.db, "annex");
  // Read back, every message has a different name and long name, and the sheet's names are kept as plain text.
  const shown = back.messages.map((m) => m.longName ?? m.name);
  assert.equal(new Set(shown).size, 4);
  assert.deepEqual(back.messages.map((m) => m.attrs[NAME_ATTR.message] || null), ["PGN 65310", "PGN 65311", null, "MUSAME"]);
  assert.equal(back.messages[3].signals[0].attrs[NAME_ATTR.signal], "SPN 600104 Made-up four with a name longer than thirty-two");
});

const LONGMUX = `VERSION ""
BU_: A
BO_ 1 M: 8 A
 SG_ Selector_with_a_name_longer_than_32_chars M : 0|8@1+ (1,0) [0|0] "" A
 SG_ First m0 : 8|16@1+ (1,0) [0|0] "" A
 SG_ Second m1 : 8|16@1+ (1,0) [0|0] "" A
`;

test("B3: a multiplexor cut to 32 characters gets no long symbol (cantools would lose its signals) and is reported", () => {
  const db = parseDbc(strToU8(LONGMUX), "longmux.dbc");
  const w = writeDbcReport(db);
  assert.doesNotMatch(w.text, /BA_ "SystemSignalLongSymbol"/);
  assert.match(w.text, /\r\nBA_ "SignalNameInSource" SG_ 1 Selector_with_a_name_longer_than "Selector_with_a_name_longer_than_32_chars";\r\n/);
  const item = w.report.notHeld.find((x) => x.what === "Multiplexor names cut to 32 characters");
  assert.equal(item?.count, 1);
  const back = roundTrip(db);
  sameDecoding(db, back);
  // A multiplexor that has a long name in the source keeps it (the file is written as read), with a note.
  const withLong = parseDbc(strToU8(LONGMUX.replace("BO_ 1 M: 8 A", "BO_ 1 M: 8 A") + `BA_DEF_ SG_ "SystemSignalLongSymbol" STRING;
BA_DEF_DEF_ "SystemSignalLongSymbol" "";
BA_ "SystemSignalLongSymbol" SG_ 1 Selector_with_a_name_longer_than_32_chars "Selector_long";
`), "x.dbc");
  const w2 = writeDbcReport(withLong);
  assert.match(w2.text, /\r\nBA_ "SystemSignalLongSymbol" SG_ 1 Selector_with_a_name_longer_than "Selector_long";\r\n/);
  assert.ok(w2.report.notes.some((n) => /^1 multiplexor with a long name in SystemSignalLongSymbol, as in the source: cantools/.test(n)));
});

test("B4: a range or factor beyond 2^53 is reported whatever the source, a Digital Annex too", () => {
  const db = dbOf({ messages: [{ id: 0x18fe00fe, ext: true, name: "M", length: 8, sender: "", line: 0, attrs: {}, signals: [
    sig({ name: "S", startBit: 0, length: 64, max: 2 ** 64 }),
    sig({ name: "T", startBit: 0, length: 8, factor: 2 ** 60, factorText: String(2 ** 60) }),
  ] }] });
  const w = writeDbcReport(db, { source: "annex" });
  assert.deepEqual(w.report.notHeld.map((x) => `${x.what}: ${x.count}`), ["Signal ranges beyond 2^53: 1", "Signal factors or offsets beyond 2^53: 1"]);
  // From a DBC file the factor is written as its own text, so only the range is counted.
  assert.deepEqual(writeDbcReport(db).report.notHeld.map((x) => `${x.what}: ${x.count}`), ["Signal ranges beyond 2^53: 1"]);
});

test("B5: problems the reader did not list are counted with their number, not as one warning written as read", () => {
  const bad = "BO_ x M: 8 A\n".repeat(5000);
  const unknown = Array.from({ length: 40 }, (_, i) => `CM_ SG_ 9 Nope${i} "made-up";\n`).join("");
  const db = parseDbc(strToU8(`VERSION ""\n${bad}${unknown}`), "cap.dbc");
  const w = writeDbcReport(db);
  const item = w.report.notHeld.find((x) => x.what.startsWith("Problems the reader found but did not list"));
  assert.equal(item?.count, 40);
  assert.ok(!w.report.notes.some((n) => n.includes("more problems not listed")));
});

test("B6: Digital Annex rows that are in the file are notes, not rows left out", () => {
  const book = workbook("SPNs & PGNs", [
    HEAD,
    ["65320", "MUREP", "Made-up", "8 bytes", "", "600201", "1", "Made-up kept", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65320", "MUREP", "Made-up", "8 bytes", "", "600201", "1", "Made-up kept", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65320", "MUREP", "Made-up", "6 bytes", "", "600202", "2", "Made-up other", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65321", "MUDIF", "Made-up", "8 bytes", "", "600203", "1", "Made-up differs", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
    ["65321", "MUDIF", "Made-up", "8 bytes", "", "600203", "2", "Made-up differs", "1 byte", "1 count/bit", "0", "0 to 250 count", "count", ""],
  ]);
  const a = readDigitalAnnex(book, "made-up-b6.xlsx");
  const w = writeDbcReport(a.db, { source: "annex" });
  assert.match(w.text, / SG_ SPN_600201_Made_up_kept : /, "the repeated SPN is in the file");
  assert.deepEqual(w.report.notHeld.filter((x) => x.what.startsWith("Rows or SPNs")).map((x) => `${x.what}: ${x.count}`), [
    "Rows or SPNs of the Digital Annex this tool does not decode (SPN repeated with different cells): 2",
  ]);
  assert.ok(w.report.notes.includes("1 row repeating an SPN of the same PGN with the same cells: the SPN is in this file once."));
  assert.ok(w.report.notes.some((n) => n.startsWith("1 PGN whose rows give different PG data lengths")));
});

test("B7: the report of an earlier save is replaced, not added to, when a written file is saved again", () => {
  const db = parseDbc(strToU8(`VERSION ""\nBO_ 5 M: 1 Vector__XXX\nCM_ "my comment";\n`), "a.dbc");
  const once = parseDbc(encodeDbc(writeDbc(db)), "a-written.dbc");
  const w2 = writeDbcReport(once);
  const twice = parseDbc(encodeDbc(w2.text), "a-written-written.dbc");
  assert.equal(twice.comment, reportText(once, w2.report, "dbc") + "my comment");
  assert.equal(twice.comment!.split("Written by the CAN data analysis tool").length, 2, "one report");
  assert.ok(w2.report.notes.some((n) => n.startsWith("The report of an earlier save by this tool")));
  // Without the report the comment is the source's own again.
  assert.equal(parseDbc(encodeDbc(writeDbc(once, { reportComment: false })), "x").comment, "my comment");
});

test("B8: an attribute named __proto__ keeps its range and default and is defined once", () => {
  const db = parseDbc(strToU8(`VERSION ""\nBA_DEF_ "__proto__" INT 0 10;\nBA_DEF_DEF_ "__proto__" 3;\n`), "proto.dbc");
  const lines = LINES(writeDbc(db));
  assert.deepEqual(lines.filter((l) => l.includes('"__proto__"')), ['BA_DEF_  "__proto__" INT 0 10;', 'BA_DEF_DEF_  "__proto__" 3;']);
});

test("B9: a message named like Vector's pseudo-message gets _ in front, so readers do not drop it", () => {
  const db = dbOf({ messages: [{ id: 0x10, ext: false, name: "VECTOR__INDEPENDENT_SIG_MSG", length: 1, sender: "", line: 0, attrs: {}, signals: [sig({ name: "S", startBit: 0, length: 8 })] }] });
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.renamed, [{ kind: "message", from: "VECTOR__INDEPENDENT_SIG_MSG", to: "_VECTOR__INDEPENDENT_SIG_MSG" }]);
  const back = roundTrip(db);
  assert.equal(back.messages.length, 1);
  assert.equal(back.unassigned.length, 0);
});

test("B10: nodes with long names are written under the source's own short names, not counted as changed", () => {
  const long0 = "N12345678901234567890123456789_long_zero", long1 = "N12345678901234567890123456789_long_one";
  const db = parseDbc(strToU8(`VERSION ""
BU_: N12345678901234567890123456_0000 N12345678901234567890123456_0001
BO_ 5 M: 1 N12345678901234567890123456_0000
 SG_ S : 0|8@1+ (1,0) [0|0] "" N12345678901234567890123456_0001
BA_DEF_ BU_ "SystemNodeLongSymbol" STRING;
BA_DEF_DEF_ "SystemNodeLongSymbol" "";
BA_ "SystemNodeLongSymbol" BU_ N12345678901234567890123456_0000 "${long0}";
BA_ "SystemNodeLongSymbol" BU_ N12345678901234567890123456_0001 "${long1}";
`), "nodes.dbc");
  assert.deepEqual(db.nodes, [long0, long1]);
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.renamed, []);
  assert.match(w.text, /\r\nBU_: N12345678901234567890123456_0000 N12345678901234567890123456_0001\r\n/);
  assert.match(w.text, /\r\nBA_ "SystemNodeLongSymbol" BU_ N12345678901234567890123456_0000 "N12345678901234567890123456789_long_zero";\r\n/);
  assert.match(w.text, /\r\nBO_ 5 M: 1 N12345678901234567890123456_0000\r\n SG_ S : 0\|8@1\+ \(1,0\) \[0\|0\] "" N12345678901234567890123456_0001\r\n/);
  roundTrip(db);
});

test("B11: a UTF-8 file with characters outside ASCII says to open it as UTF-8", () => {
  const db = dbOf({ messages: [{ id: 2, ext: false, name: "M", length: 1, sender: "", line: 0, attrs: {}, signals: [sig({ name: "S", startBit: 0, length: 8, unit: "°C" })] }] });
  const note = (enc: "utf-8" | "windows-1252") => writeDbcReport(db, { encoding: enc }).report.notes.some((n) => n.includes("open it as UTF-8"));
  assert.equal(note("utf-8"), true);
  assert.equal(note("windows-1252"), false);
  assert.equal(writeDbcReport(dbOf({}), { encoding: "utf-8" }).report.notes.length, 0, "a plain ASCII file reads the same either way");
});

test("B12: values the reader drops are counted, and the report claims only what the tool kept", () => {
  const db = parseDbc(strToU8(`VERSION "one"
VERSION "two"
BU_: A
BO_ 5 M: 8 A
 SG_ Sel M : 0|8@1+ (1,0) [0|0] "" A
 SG_ S m1 : 8|8@1+ (1,0) [0|0] "" A
 SG_ T : 16|8@1+ (1,0) [0|0] "" A
BA_DEF_ SG_ "X" INT 0 10;
BA_DEF_ BO_ "Three" INT 3;
BA_DEF_ BO_ "Frac" INT 0 10;
BA_ "X" SG_ 5 S SG_ 5 T 4;
BA_ "Frac" BO_ 5 5.7;
VAL_ 5 T 1 "first" 1 "second" ;
SG_MUL_VAL_ 5 S Sel 1-1;
SG_MUL_VAL_ 5 S Sel 1-2;
`), "silent.dbc");
  const w = writeDbcReport(db);
  assert.deepEqual(w.report.notHeld.map((x) => `${x.what}: ${x.count}`), [
    "Lines of the source file the reader could not use (repeated VERSION statement (the first one is used)): 1",
    "Lines of the source file the reader could not use (attribute range with one number (not used)): 1",
    "Lines of the source file the reader could not use (BA_ with more than one object (only the first is used)): 1",
    "Lines of the source file the reader could not use (attribute value with a fraction for a whole-number attribute (the fraction is dropped, as cantools does)): 1",
    "Lines of the source file the reader could not use (value description repeated for one value (the last one is used)): 1",
    "Lines of the source file the reader could not use (SG_MUL_VAL_ repeated for one signal and multiplexor (the last one is used)): 1",
  ]);
  assert.match(reportText(dbOf({}), writeDbcReport(dbOf({})).report, "dbc"), /\nEverything the tool kept from the source is in this file\.\n/);
});

test("B13: attribute values outside their definition's range are reported", () => {
  const db = dbOf({
    attrDefs: { Level: { object: "BO_", type: "INT", range: ["0", "10"] } },
    messages: [
      { id: 1, ext: false, name: "In", length: 1, sender: "", line: 0, attrs: { Level: 10 }, signals: [sig({ name: "S", startBit: 0, length: 8, attrs: { SPN: 524287 } })] },
      { id: 2, ext: false, name: "Out", length: 1, sender: "", line: 0, attrs: { Level: 11 }, signals: [sig({ name: "S", startBit: 0, length: 8, attrs: { SPN: 524288 } })] },
    ],
  });
  const item = writeDbcReport(db).report.notHeld.find((x) => x.what === "Attribute values outside their definition's range");
  assert.equal(item?.count, 2);
  assert.deepEqual(item?.examples, ["Level = 11 on Out (range 0 to 10)", "SPN = 524288 on Out.S (range 0 to 524287)"]);
  // A range of 0 to 0 is taken as no range (cantools writes INT 0 0 for GenMsgCycleTime with other values).
  const none = dbOf({ attrDefs: { GenMsgCycleTime: { object: "BO_", type: "INT", range: ["0", "0"] } },
    messages: [{ id: 1, ext: false, name: "M", length: 1, sender: "", line: 0, attrs: { GenMsgCycleTime: 100 }, signals: [] }] });
  assert.deepEqual(writeDbcReport(none).report.notHeld, []);
});
