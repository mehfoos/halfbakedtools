// Tests for the DBC writer. Every database and workbook here is written by hand and MADE UP (invented names,
// identifiers, PGNs and SPNs); expected texts are typed by hand. No SAE content is used anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { writeDbc, writeDbcReport, encodeDbc, dbcName, dbcNames, reportText } from "./dbc-write.ts";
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

/** Everything a DBC file holds, in a form two Databases can be compared in: names by their long name, attribute
 *  values equal to their default left out (the Database holds values after defaults), line numbers left out. */
function held(db: Database, reportPrefix = "") {
  const LONG = new Set(["SystemSignalLongSymbol", "SystemMessageLongSymbol", "SystemNodeLongSymbol"]);
  const attrs = (a: Record<string, string | number>, drop: string[] = []) => Object.fromEntries(Object.keys(a).sort()
    .filter((k) => !LONG.has(k) && !drop.includes(k) && !(db.attrDefs[k]?.default !== undefined && a[k] === db.attrDefs[k].default))
    .map((k) => [k, a[k]]));
  const nm = (x: { name: string; longName?: string }) => x.longName ?? x.name;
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
      id: m.id, ext: m.ext, name: nm(m), length: m.length, sender: m.sender, comment: m.comment, frameFormat: m.frameFormat,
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
  const want = held(db);
  notHeld?.(want);
  assert.deepEqual(held(back, reportText(db, w.report, source)), want);
  return back;
}

/** Made-up frames: every byte pattern from a fixed generator, decoded with both databases. */
function sameDecoding(a: Database, b: Database): number {
  let seed = 7, n = 0;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed >> 8 & 0xff; };
  a.messages.forEach((m, i) => {
    for (let k = 0; k < 50; k++) {
      const data = new Uint8Array(Math.max(m.length, 1)).map(rnd);
      // Signals by their long name (the name before any change), as the tool shows them.
      const named = (msg: DbMessage, out: ReturnType<typeof decodeMessage>) => out.map((d) => {
        const g = msg.signals.find((x) => x.name === d.name);
        return { ...d, name: g?.longName ?? d.name };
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
      signals: [sig({ name: "Ratio", startBit: 0, length: 32, valueType: "float32", attrs: { SPN: 600084 } })] },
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
  "Names changed to fit DBC names (ASCII letters, digits and _, not starting with a digit, at most 32 characters, unique): 3. The name before is kept in the attributes SystemMessageLongSymbol, SystemSignalLongSymbol and SystemNodeLongSymbol (value tables have no such attribute).",
  "Everything the tool read is in this file.",
  '";',
  'CM_ BO_ 291 "Made-up \\"status\\"";',
  'CM_ SG_ 291 Speed "Two',
  'lines";',
  'BA_DEF_ BO_  "GenMsgCycleTime" INT 0 65535;',
  'BA_DEF_ BU_  "SystemNodeLongSymbol" STRING ;',
  'BA_DEF_ BO_  "SystemMessageLongSymbol" STRING ;',
  'BA_DEF_ BO_  "VFrameFormat" ENUM  "StandardCAN","ExtendedCAN","reserved","J1939PG","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","reserved","StandardCAN_FD","ExtendedCAN_FD";',
  'BA_DEF_ SG_  "SPN" INT 0 524287;',
  'BA_DEF_DEF_  "GenMsgCycleTime" 0;',
  'BA_DEF_DEF_  "SystemNodeLongSymbol" "";',
  'BA_DEF_DEF_  "SystemMessageLongSymbol" "";',
  'BA_ "SystemNodeLongSymbol" BU_ Engine_ECU "Engine ECU";',
  'BA_ "GenMsgCycleTime" BO_ 291 100;',
  'BA_ "SystemMessageLongSymbol" BO_ 291 "Engine status";',
  'BA_ "VFrameFormat" BO_ 2566852608 3;',
  'BA_ "SPN" SG_ 2566852608 Ratio 600084;',
  'VAL_ 291 Mode 0 "Off" 1 "On" ;',
  "SIG_VALTYPE_ 2566852608 Ratio : 1;",
  "", "", "",
].join("\r\n");

test("writer: a small made-up Database gives exactly the text typed here", () => {
  assert.equal(writeDbc(SMALL), SMALL_TEXT);
});

test("writer: the small Database reads back the same (names by their long name)", () => {
  const back = roundTrip(SMALL);
  assert.equal(back.messages[0].name, "Engine_status");
  assert.equal(back.messages[0].longName, "Engine status");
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

test("writer: names that need changing keep the name before as the long name, and references follow them", () => {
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
  assert.deepEqual(back.messages[0].signals.map((s) => [s.name, s.longName]),
    [["Sel_ector", "Sel ector"], ["Dup", undefined], ["Dup_2", "Dup"], ["a".repeat(32), "a".repeat(40)]]);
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
  ]);
  // J1939 frame format and SPN numbers are written; every message is J1939PG, so VFrameFormat may have its default.
  assert.match(w.text, /\r\nBA_ "VFrameFormat" BO_ 2164200702 3;\r\n/);
  assert.match(w.text, /\r\nBA_ "SPN" SG_ 2164200702 SPN_600001_Made_up_alpha_speed__ 600001;\r\n/);
  assert.match(w.text, /\r\nBA_ "SystemSignalLongSymbol" SG_ 2164200702 SPN_600001_Made_up_alpha_speed__ "SPN 600001 Made-up alpha speed \(front\)";\r\n/);
  assert.match(w.text, /\r\nBA_ "GenMsgCycleTime" BO_ 2164200702 100;\r\n/);
  assert.equal(back.messages[0].signals[0].longName, "SPN 600001 Made-up alpha speed (front)");
  assert.equal(back.messages[0].signals[0].comment, "Made-up.\nTwo lines.");
  assert.equal(back.messages[0].signals[0].attrs.SPN, 600001);
  assert.equal(back.messages[0].frameFormat, "J1939PG");
  assert.equal(back.messages[0].longName, "Made-up alpha group");
  assert.equal(back.messages[1].name, "PGN_65301");
  assert.equal(back.messages[1].longName, "PGN 65301");
  assert.equal(back.messages[1].cycleTimeMs, undefined);
});
