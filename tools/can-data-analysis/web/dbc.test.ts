import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDbc } from "./dbc.ts";
import { decodeMessage } from "./decode.ts";
import { readFileSync } from "node:fs";
import type { Database, DbSignal } from "./dbtypes.ts";

// All fixtures are written by hand here. Expected values are typed by hand from the DBC text.

/** Encodes text as Windows-1252 bytes (only characters that exist in Windows-1252 are used). */
const cp1252 = (s: string): Uint8Array => {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    out[i] = c === 0x20ac ? 0x80 : c; // the euro sign is 0x80 in Windows-1252; the rest used here is Latin-1
  }
  return out;
};

const MAIN = String.raw`VERSION "1.2 test"

NS_ :
	NS_DESC_
	CM_
	BA_DEF_
	SIG_VALTYPE_
	SG_MUL_VAL_

BS_:

BU_: ECU1 ECU2 Gateway

VAL_TABLE_ OnOff 1 "On" 0 "Off" 1 "On again" ;

BO_ 256 Engine: 8 ECU1
 SG_ Speed : 0|16@1+ (0.01,0) [0|655.35] "km/h" ECU2,Gateway
 SG_ Temp : 23|8@0- (1E-001,-40) [-40|215] "°C" Vector__XXX
 SG_ Tiny : 32|8@1+ (1E-005,+0) [0|0.00255] "€" ECU2

BO_ 2566844926 J1939Msg: 8 Vector__XXX
 SG_ Mode M : 0|8@1+ (1,0) [0|0] "" ECU2
 SG_ A m0 : 8|8@1+ (1,0) [0|0] "" ECU2
 SG_ B m1 : 8|16@1+ (1,0) [0|0] "" ECU2

BO_ 300 FloatMsg: 8 ECU2
 SG_ F32 : 0|32@1- (1,0) [0|0] "" ECU1
 SG_ F64 : 0|64@1- (1,0) [0|0] "" ECU1

BO_ 400 ExtMux: 8 ECU1
 SG_ S0 M : 0|4@1+ (1,0) [0|0] "" ECU2
 SG_ S1 m0M : 4|4@1+ (1,0) [0|0] "" ECU2
 SG_ S2 m1 : 8|8@1+ (1,0) [0|0] "" ECU2
 SG_ S3 m2 : 8|8@1+ (1,0) [0|0] "" ECU2

BO_ 3221225472 VECTOR__INDEPENDENT_SIG_MSG: 0 Vector__XXX
 SG_ Orphan : 0|8@1+ (1,0) [0|0] "" Vector__XXX

BO_TX_BU_ 256 : ECU2,Gateway;

EV_ EnvVar: 0 [0|1] "" 0 1 DUMMY_NODE_VECTOR0 Vector__XXX;

ENVVAR_DATA_ EnvVar: 4;

CM_ "Database
comment";
CM_ " part two";
CM_ BU_ ECU1 "A node";
CM_ BO_ 256 "Engine data";
CM_ SG_ 256 Speed "Vehicle speed with a \"quoted\" word
and a second line";
CM_ SG_ 3221225472 Orphan "Not in any message";
CM_ EV_ EnvVar "An environment variable";
BA_DEF_ BO_ "GenMsgCycleTime" INT 0 65535;
BA_DEF_ BO_ "VFrameFormat" ENUM "StandardCAN","ExtendedCAN","reserved","J1939PG";
BA_DEF_ SG_ "SystemSignalLongSymbol" STRING ;
BA_DEF_ BO_ "SystemMessageLongSymbol" STRING ;
BA_DEF_ SG_ "GenSigStartValue" FLOAT 0 100;
BA_DEF_ SG_ "SigType" ENUM "Default","Range";
BA_DEF_ "BusType" STRING ;
BA_DEF_ BU_ "NmStationAddress" HEX 0 255;
BA_DEF_ EV_ "EvAttr" INT 0 1;
BA_DEF_REL_ BU_SG_REL_ "RelAttr" INT 0 10;
BA_DEF_DEF_ "GenMsgCycleTime" 0;
BA_DEF_DEF_ "VFrameFormat" "StandardCAN";
BA_DEF_DEF_ "SystemSignalLongSymbol" "";
BA_DEF_DEF_ "SystemMessageLongSymbol" "";
BA_DEF_DEF_ "GenSigStartValue" 2.5;
BA_DEF_DEF_ "SigType" "Default";
BA_DEF_DEF_ "BusType" "CAN";
BA_DEF_DEF_REL_ "RelAttr" 0;
BA_ "BusType" "CAN FD";
BA_ "GenMsgCycleTime" BO_ 256 100;
BA_ "VFrameFormat" BO_ 2566844926 3;
BA_ "SigType" SG_ 256 Temp 1;
BA_ "SystemSignalLongSymbol" SG_ 256 Speed "Vehicle_speed_with_a_name_longer_than_32";
BA_ "SystemMessageLongSymbol" BO_ 300 "Float_message_with_a_long_name";
BA_ "NmStationAddress" BU_ ECU1 5;
BA_ "EvAttr" EV_ EnvVar 1;
BA_REL_ "RelAttr" BU_SG_REL_ ECU2 SG_ 256 Speed 3;
VAL_ 256 Speed 0 "Stopped" 65535 "Invalid" ;
VAL_ 2566844926 Mode 0 "A" 1 "B";
VAL_ EnvVar 0 "Off" ;
SIG_GROUP_ 256 Grp 1 : Speed Temp;
SIG_VALTYPE_ 300 F32 : 1;
SIG_VALTYPE_ 300 F64 : 2;
SG_MUL_VAL_ 400 S1 S0 0-0;
SG_MUL_VAL_ 400 S2 S1 1-1, 3-5;
SG_MUL_VAL_ 400 S3 S1 2-2;
`;

const lineOf = (text: string, needle: string) => text.slice(0, text.indexOf(needle)).split("\n").length;
const sig = (db: Database, msg: string, name: string): DbSignal => {
  const m = db.messages.find((x) => x.name === msg);
  assert.ok(m, `message ${msg}`);
  const s = m.signals.find((x) => x.name === name);
  assert.ok(s, `signal ${name}`);
  return s;
};
const kinds = (db: Database) => db.problems.map((p) => `${p.line} ${p.kind}`);

test("dbc: database-level items (VERSION, BU_, VAL_TABLE_, CM_, BA_DEF_, BA_DEF_DEF_, BA_)", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  assert.equal(db.fileName, "main.dbc");
  assert.equal(db.encoding, "windows-1252");
  assert.equal(db.version, "1.2 test");
  assert.deepEqual(db.nodes, ["ECU1", "ECU2", "Gateway"]);
  // A repeated value keeps its first place and takes the last text (as a Python dict does in cantools).
  assert.deepEqual(db.valueTables, { OnOff: [["1", "On again"], ["0", "Off"]] });
  // Unqualified comments are joined, as cantools does.
  assert.equal(db.comment, "Database\ncomment part two");
  assert.deepEqual(db.attrs, { BusType: "CAN FD" });
  assert.deepEqual(db.attrDefs["VFrameFormat"],
    { object: "BO_", type: "ENUM", enumValues: ["StandardCAN", "ExtendedCAN", "reserved", "J1939PG"], default: "StandardCAN" });
  assert.deepEqual(db.attrDefs["GenMsgCycleTime"], { object: "BO_", type: "INT", range: ["0", "65535"], default: 0 });
  assert.deepEqual(db.attrDefs["GenSigStartValue"], { object: "SG_", type: "FLOAT", range: ["0", "100"], default: 2.5 });
  assert.deepEqual(db.attrDefs["BusType"], { object: "", type: "STRING", default: "CAN" });
  assert.deepEqual(db.attrDefs["NmStationAddress"], { object: "BU_", type: "HEX", range: ["0", "255"] });
  assert.equal(db.attrDefs["RelAttr"], undefined);
});

test("dbc: messages, identifiers, senders, frame format, cycle time, long names", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  assert.deepEqual(db.messages.map((m) => m.name), ["Engine", "J1939Msg", "FloatMsg", "ExtMux"]);
  const [eng, j, fl, ext] = db.messages;
  assert.equal(eng.id, 256);
  assert.equal(eng.ext, false);
  assert.equal(eng.length, 8);
  assert.equal(eng.sender, "ECU1");
  assert.equal(eng.comment, "Engine data");
  assert.equal(eng.line, lineOf(MAIN, "BO_ 256 Engine"));
  assert.equal(eng.frameFormat, "StandardCAN");
  assert.equal(eng.cycleTimeMs, 100);
  assert.deepEqual(eng.attrs,
    { GenMsgCycleTime: 100, VFrameFormat: "StandardCAN", SystemMessageLongSymbol: "", BO_TX_BU_: "ECU2,Gateway" });
  // Bit 31 marks an extended identifier.
  assert.equal(j.id, 0x18fef1fe);
  assert.equal(j.ext, true);
  assert.equal(j.sender, ""); // Vector__XXX = no node
  assert.equal(j.frameFormat, "J1939PG");
  assert.equal(j.cycleTimeMs, undefined); // default 0 = none (cantools)
  assert.equal(fl.attrs["SystemMessageLongSymbol"], "Float_message_with_a_long_name");
  assert.equal(fl.name, "FloatMsg");
  assert.equal(ext.id, 400);
});

test("dbc: signals: every field of an SG_ line, comments, value tables, attributes, long names", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  assert.deepEqual(sig(db, "Engine", "Speed"), {
    name: "Speed", longName: "Vehicle_speed_with_a_name_longer_than_32", startBit: 0, length: 16, byteOrder: "intel",
    signed: false, valueType: "int", factor: 0.01, offset: 0, factorText: "0.01", offsetText: "0", min: 0,
    max: 655.35, unit: "km/h", receivers: ["ECU2", "Gateway"], mux: { selector: false, when: null },
    values: [["0", "Stopped"], ["65535", "Invalid"]],
    comment: 'Vehicle speed with a "quoted" word\nand a second line',
    attrs: { SystemSignalLongSymbol: "Vehicle_speed_with_a_name_longer_than_32", GenSigStartValue: 2.5, SigType: "Default" },
    attrsInFile: ["SystemSignalLongSymbol"],
    line: lineOf(MAIN, " SG_ Speed"),
  });
  const temp = sig(db, "Engine", "Temp");
  assert.equal(temp.startBit, 23);
  assert.equal(temp.byteOrder, "motorola");
  assert.equal(temp.signed, true);
  assert.equal(temp.factor, 0.1);
  assert.equal(temp.factorText, "1E-001");
  assert.equal(temp.offset, -40);
  assert.equal(temp.min, -40);
  assert.equal(temp.max, 215);
  assert.equal(temp.unit, "°C");
  assert.deepEqual(temp.receivers, []); // Vector__XXX = none
  assert.equal(temp.attrs["SigType"], "Range"); // enum attribute given as index 1
  assert.equal(temp.longName, undefined);
  const tiny = sig(db, "Engine", "Tiny");
  assert.equal(tiny.factor, 0.00001);
  assert.equal(tiny.factorText, "1E-005");
  assert.equal(tiny.offsetText, "+0");
  assert.equal(tiny.unit, "€");
  assert.equal(sig(db, "FloatMsg", "F32").valueType, "float32");
  assert.equal(sig(db, "FloatMsg", "F64").valueType, "float64");
  assert.deepEqual(sig(db, "J1939Msg", "Mode").values, [["0", "A"], ["1", "B"]]);
});

test("dbc: simple and extended multiplexing", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  assert.deepEqual(sig(db, "J1939Msg", "Mode").mux, { selector: true, when: null });
  assert.deepEqual(sig(db, "J1939Msg", "A").mux, { selector: false, when: 0 });
  assert.deepEqual(sig(db, "J1939Msg", "B").mux, { selector: false, when: 1 });
  assert.equal(sig(db, "J1939Msg", "B").muxRanges, undefined);
  assert.deepEqual(sig(db, "ExtMux", "S1").mux, { selector: true, when: 0 });
  assert.deepEqual(sig(db, "ExtMux", "S1").muxRanges, [{ selector: "S0", ranges: [[0, 0]] }]);
  assert.deepEqual(sig(db, "ExtMux", "S2").muxRanges, [{ selector: "S1", ranges: [[1, 1], [3, 5]] }]);
  assert.deepEqual(sig(db, "ExtMux", "S3").muxRanges, [{ selector: "S1", ranges: [[2, 2]] }]);
  assert.equal(sig(db, "ExtMux", "S0").muxRanges, undefined);
});

test("dbc: VECTOR__INDEPENDENT_SIG_MSG signals go to unassigned", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  assert.equal(db.messages.some((m) => m.name === "VECTOR__INDEPENDENT_SIG_MSG"), false);
  assert.deepEqual(db.unassigned.map((s) => [s.name, s.comment]), [["Orphan", "Not in any message"]]);
});

test("dbc: statements without a place in the Database are counted, not dropped", () => {
  const db = parseDbc(cp1252(MAIN), "main.dbc");
  const l = (needle: string) => lineOf(MAIN, needle);
  assert.deepEqual(kinds(db), [
    `${l("VAL_TABLE_ OnOff")} value description repeated for one value (the last one is used)`,
    `${l("EV_ EnvVar:")} not used: environment variable`,
    `${l("ENVVAR_DATA_")} not used: environment variable`,
    `${l("CM_ BU_ ECU1")} not used: node comment`,
    `${l("CM_ EV_")} not used: environment variable`,
    `${l("BA_DEF_REL_")} not used: relation attribute`,
    `${l("BA_DEF_DEF_REL_")} not used: relation attribute`,
    `${l('BA_ "NmStationAddress"')} not used: node attribute`,
    `${l('BA_ "EvAttr"')} not used: environment variable`,
    `${l("BA_REL_")} not used: relation attribute`,
    `${l("VAL_ EnvVar")} not used: environment variable`,
    `${l("SIG_GROUP_")} not used: signal group`,
  ]);
  for (const p of db.problems) assert.ok(p.text.length <= 120);
  assert.equal(db.problems[1].text, "EV_ EnvVar: 0 [0|1] \"\" 0 1 DUMMY_NODE_VECTOR0 Vector__XXX;");
});

test("dbc: CRLF and LF files give the same result, CR inside comments becomes LF", () => {
  const lf = parseDbc(cp1252(MAIN), "x.dbc");
  const crlf = parseDbc(cp1252(MAIN.replace(/\n/g, "\r\n")), "x.dbc");
  assert.deepEqual(crlf, lf);
  const cr = parseDbc(cp1252(MAIN.replace(/\n/g, "\r")), "x.dbc");
  assert.deepEqual(cr, lf);
});

test("dbc: Windows-1252 by default, UTF-8 by choice", () => {
  const text = 'BO_ 1 M: 8 N\n SG_ T : 0|8@1+ (1,0) [0|0] "°C" N\nCM_ SG_ 1 T "Grüße €";\n';
  // Windows-1252 bytes: ° = 0xB0, ü = 0xFC, ß = 0xDF, € = 0x80.
  const win = cp1252(text);
  assert.equal(win[win.indexOf(0xb0)], 0xb0);
  let db = parseDbc(win, "w.dbc");
  assert.equal(db.messages[0].signals[0].unit, "°C");
  assert.equal(db.messages[0].signals[0].comment, "Grüße €");
  // The same text saved as UTF-8 and read with the UTF-8 choice.
  const utf8 = new TextEncoder().encode(text);
  db = parseDbc(utf8, "u.dbc", "utf-8");
  assert.equal(db.encoding, "utf-8");
  assert.equal(db.messages[0].signals[0].unit, "°C");
  assert.equal(db.messages[0].signals[0].comment, "Grüße €");
  // UTF-8 bytes read as Windows-1252 (the default) come out wrong, exactly as cantools reads them.
  db = parseDbc(utf8, "u.dbc");
  assert.equal(db.messages[0].signals[0].unit, "Â°C");
  // A UTF-8 byte order mark is skipped.
  db = parseDbc(new Uint8Array([0xef, 0xbb, 0xbf, ...utf8]), "bom.dbc", "utf-8");
  assert.deepEqual(db.problems, []);
  assert.equal(db.messages[0].line, 1);
  // An unknown encoding label falls back to Windows-1252 and says so.
  db = parseDbc(win, "w.dbc", "no-such-encoding");
  assert.equal(db.encoding, "windows-1252");
  assert.deepEqual(kinds(db), ["0 unknown text encoding"]);
  assert.equal(db.messages[0].signals[0].unit, "°C");
});

test("dbc: statements may span lines; lines of BO_ and SG_ are where they start", () => {
  const text = 'BO_ 5\nM: 8\nN SG_ A : 0|8@1+\n(1,0) [0|0] "" N\n\n SG_ B : 8|8@1+ (1,0)\n [0|0] "" N\nCM_ SG_ 5 B\n"x";\n';
  const db = parseDbc(cp1252(text), "s.dbc");
  assert.deepEqual(db.problems, []);
  const m = db.messages[0];
  assert.equal(m.line, 1);
  assert.deepEqual(m.signals.map((s) => [s.name, s.line]), [["A", 3], ["B", 6]]);
  assert.equal(m.signals[1].comment, "x");
});

test("dbc: // comments are skipped, also on the last line without a newline", () => {
  const db = parseDbc(cp1252('// header\nVERSION "v" // note\nBU_: A // end'), "c.dbc");
  assert.deepEqual(db.problems, []);
  assert.equal(db.version, "v");
  assert.deepEqual(db.nodes, ["A"]);
});

test("dbc: broken lines are reported and the rest is still read", () => {
  const text = [
    'VERSION ""',                                          // 1
    "BO_ 100 M1: 8 N",                                     // 2
    ' SG_ Good : 0|8@1+ (1,0) [0|0] "" N',                 // 3
    ' SG_ Bad : 8|8@1+ (1,0 [0|0] "" N',                  // 4  missing ")"
    ' SG_ Good2 : 16|8@1+ (1,0) [0|0] "" N',               // 5
    "FOO bar baz",                                         // 6
    "BO_ 200 : 8 N",                                       // 7  no name
    ' SG_ Lost : 0|8@1+ (1,0) [0|0] "" N',                 // 8
    'CM_ SG_ 100 Nope "x";',                               // 9
    'VAL_ 999 X 1 "a";',                                   // 10
    'BA_ "Undefined" BO_ 100 1;',                          // 11
    ' SG_ Mux2 : 0|8@2+ (1,0) [0|0] "" N',                 // 12 SG_ after other statements
    "BO_ 300 M3: 8 N",                                     // 13
    ' SG_ W m1 : 0|8@1+ (1,0) [0|0] "" N',                 // 14 m1 without a multiplexor
    ' SG_ Odd x1 : 8|8@1+ (1,0) [0|0] "" N',               // 15 bad marker
    ' SG_ Order : 16|8@2+ (1,0) [0|0] "" N',               // 16 byte order 2
    "BO_ 300 M3b: 8 N",                                    // 17 same identifier
    'VAL_ 100 Good 1.5 "half" 2 "two";',                   // 18 non-integer value
    'BA_DEF_ BO_ "E" ENUM "a","b";',                       // 19
    'BA_ "E" BO_ 100 7;',                                  // 20 index out of range
    'BA_ "E" BO_ 300 "b";',                                // 21 text instead of index: accepted
    "SGTYPE_ T : 8@1+ (1,0) [0|0] \"\" 0 , X;",            // 22 not used
    'CM_ "unterminated',                                   // 23 no closing quote
  ].join("\n");
  const db = parseDbc(cp1252(text), "b.dbc");
  assert.deepEqual(kinds(db), [
    "4 bad SG_ line",
    "6 unknown keyword",
    "7 bad BO_ line",
    "8 SG_ of an unreadable BO_ line",
    "9 CM_ for unknown signal",
    "10 VAL_ for unknown signal",
    "11 attribute not defined",
    "12 SG_ outside a message",
    "14 multiplexed signal without a multiplexor",
    "15 bad SG_ line",
    "16 bad SG_ line",
    "17 duplicate message identifier",
    "18 value description with a non-integer value",
    "20 enum attribute value out of range",
    "22 not used: SGTYPE_",
    "23 bad CM_ statement",
  ]);
  assert.equal(db.problems[0].text, ' SG_ Bad : 8|8@1+ (1,0 [0|0] "" N');
  assert.deepEqual(db.messages.map((m) => [m.name, m.signals.map((s) => s.name)]),
    [["M1", ["Good", "Good2"]], ["M3", ["W"]], ["M3b", []]]);
  assert.deepEqual(db.messages[0].signals[0].values, [["2", "two"]]);
  assert.equal(db.messages[0].attrs["E"], undefined);
  assert.equal(db.messages[1].attrs["E"], "b");
  assert.equal(db.messages[2].attrs["E"], "b"); // same identifier: both get it, as in cantools
});

test("dbc: identifiers out of range are reported and left out (check F1)", () => {
  // 2048 needs 12 bits (11-bit frame); 4294967295 = 0x80000000 + 0x7FFFFFFF needs 31 bits (29-bit frame);
  // 3221225473 = 0x80000000 + 0x40000001. Kept, they would be matched to frames 0x000, 0x1FFFFFFF and 0x1 once the
  // extra bits were cut off. A CM_ for one of them is not "for an unknown message".
  const db = parseDbc(cp1252('BO_ 2048 Std: 8 N\nBO_ 4294967295 Ext: 8 N\nBO_ 2047 Ok: 8 N\nBO_ 3221225473 W: 8 N\nCM_ BO_ 2048 "x";\n'), "r.dbc");
  assert.deepEqual(kinds(db), [
    "1 identifier out of range: message not used",
    "2 identifier out of range: message not used",
    "4 identifier out of range: message not used",
  ]);
  assert.deepEqual(db.messages.map((m) => [m.id, m.ext]), [[2047, false]]);
});

test("dbc: node long names replace short names (SystemNodeLongSymbol), VFrameFormat as INT", () => {
  const text = [
    "BU_: N1 N2",
    "BO_ 1 M: 64 N1",
    ' SG_ S : 0|8@1+ (1,0) [0|0] "" N2,N1',
    "BO_TX_BU_ 1 : N2;",
    'BA_DEF_ BU_ "SystemNodeLongSymbol" STRING ;',
    'BA_DEF_ BO_ "VFrameFormat" INT 0 15;',
    'BA_DEF_ BO_ "GenMsgCycleTime" INT 0 1000;',
    'BA_DEF_DEF_ "VFrameFormat" 14;',
    'BA_ "SystemNodeLongSymbol" BU_ N1 "Node_one_with_a_very_long_name_here";',
    'BA_ "GenMsgCycleTime" BO_ 1 0;',
  ].join("\n");
  const db = parseDbc(cp1252(text), "n.dbc");
  assert.deepEqual(db.problems, []);
  assert.deepEqual(db.nodes, ["Node_one_with_a_very_long_name_here", "N2"]);
  const m = db.messages[0];
  assert.equal(m.sender, "Node_one_with_a_very_long_name_here");
  assert.equal(m.attrs["BO_TX_BU_"], "N2");
  assert.deepEqual(m.signals[0].receivers, ["N2", "Node_one_with_a_very_long_name_here"]);
  // INT VFrameFormat is read with cantools' fixed list: 14 = StandardCAN_FD.
  assert.equal(m.frameFormat, "StandardCAN_FD");
  assert.equal(m.attrs["VFrameFormat"], 14);
  assert.equal(m.cycleTimeMs, undefined); // GenMsgCycleTime 0 = none
  assert.equal(m.attrs["GenMsgCycleTime"], 0);
});

test("dbc: numbers in every form the tokeniser takes; names starting with digits split as in cantools", () => {
  const db = parseDbc(cp1252('BO_ 7 M: 8 N\n SG_ S : 0|8@1- (2.,-1.5E+2) [-1e3|+1E3] "" N\n'), "n.dbc");
  const s = db.messages[0].signals[0];
  assert.deepEqual([s.factor, s.offset, s.min, s.max, s.factorText, s.offsetText], [2, -150, -1000, 1000, "2.", "-1.5E+2"]);
  const bad = parseDbc(cp1252('BO_ 7 2M: 8 N\n'), "d.dbc");
  assert.deepEqual(kinds(bad), ["1 bad BO_ line"]);
});

test("dbc: a VAL_ for a 64-bit value keeps it exactly; a name __proto__ is just a name", () => {
  const db = parseDbc(cp1252('BO_ 1 M: 8 N\n SG_ S : 0|64@1+ (1,0) [0|0] "" N\nVAL_ 1 S 18446744073709551615 "all ones" -1 "minus" ;\nVAL_TABLE_ __proto__ 1 "x";\n'), "v.dbc");
  assert.deepEqual(db.messages[0].signals[0].values, [["18446744073709551615", "all ones"], ["-1", "minus"]]);
  assert.deepEqual(Object.keys(db.valueTables), ["__proto__"]);
  assert.equal(Object.getPrototypeOf(db.valueTables), Object.prototype);
});

test("dbc: never throws on any cut of the file, and an empty file gives an empty database", () => {
  const bytes = cp1252(MAIN);
  for (let i = 0; i <= bytes.length; i += 3) {
    const db = parseDbc(bytes.subarray(0, i), "cut.dbc");
    assert.ok(Array.isArray(db.problems));
  }
  const empty = parseDbc(new Uint8Array(0), "e.dbc");
  assert.deepEqual(empty, {
    fileName: "e.dbc", encoding: "windows-1252", version: "", nodes: [], messages: [], unassigned: [],
    valueTables: {}, attrDefs: {}, attrs: {}, problems: [],
  });
});

test("dbc: garbage gives problems, not a hang; problems are capped with a count of the rest", () => {
  const junk = new Uint8Array(200_000);
  for (let i = 0; i < junk.length; i++) junk[i] = (i * 7919) % 256;
  const db = parseDbc(junk, "junk.bin");
  assert.equal(db.messages.length, 0);
  assert.ok(db.problems.length >= 1);
  const many = parseDbc(cp1252('SG_ x : 1|2@1+ (1,0) [0|0] "" X\n'.repeat(6000)), "many.dbc");
  assert.equal(many.problems.length, 5001);
  assert.deepEqual(many.problems[5000], { line: 0, kind: "more problems not listed", text: "1000 more problems not listed" });
});

// ---- Independent check of the database parts, 20 Dec 2026 (findings F1 to F17): one test per finding ----------

const H = 'VERSION ""\nBU_: A\n';
const parse = (body: string) => parseDbc(cp1252(H + body), "t.dbc");
/** Decodes hex bytes with message k: "name=raw" or "name=NA [note]" per signal. */
const show = (db: Database, hex: string, k = 0) => {
  const d = new Uint8Array(hex.length / 2).map((_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16));
  return decodeMessage(db.messages[k], d, d.length).map((v) => `${v.name}=${v.raw === "" ? "NA" : v.raw}${v.note ? ` [${v.note}]` : ""}`);
};

test("dbc F2: a damaged multiplexor line leaves its SG_MUL_VAL_ signals with no value and a note, never tied to another", () => {
  // S2's line has no sign after @1, so it cannot be read. X belongs to S2 (SG_MUL_VAL_); without the fix it fell back
  // to m1 of the only multiplexor left, S1, and was decoded when S1 = 1.
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ S1 M : 0|4@1+ (1,0) [0|0] "" A',                 // 4
    ' SG_ S2 M : 4|4@1 (1,0) [0|0] "" A',                  // 5 damaged
    ' SG_ X m1 : 8|8@1+ (1,0) [0|0] "" A',                 // 6
    "SG_MUL_VAL_ 1 X S2 1-1;",                             // 7
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["5 bad SG_ line", "7 SG_MUL_VAL_ names an unknown multiplexor"]);
  assert.deepEqual(sig(db, "M", "X").muxRanges, [{ selector: "S2", ranges: [[1, 1]] }]);
  // Byte 0 = 0x01: S1 = 1 (low nibble). X is listed with no value either way.
  const note = "its multiplexor S2 is not in the database: presence not known";
  assert.deepEqual(show(db, "01ee"), ["S1=1", `X=NA [${note}]`]);
  assert.deepEqual(show(db, "10ee"), ["S1=0", `X=NA [${note}]`]);
});

test("dbc F4: m<k>M with no SG_MUL_VAL_ in a message with two multiplexors is reported and noted", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ Top M : 0|8@1+ (1,0) [0|0] "" A',                // 4
    ' SG_ Mid m1M : 8|8@1+ (1,0) [0|0] "" A',              // 5
    ' SG_ Leaf m2 : 16|8@1+ (1,0) [0|0] "" A',             // 6
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["5 multiplexed signal without a multiplexor", "6 multiplexed signal without a multiplexor"]);
  const note = "marked as multiplexed, but the message has no single multiplexor: decoded in every frame";
  assert.deepEqual(show(db, "010200"), ["Top=1", `Mid=2 [${note}]`, `Leaf=0 [${note}]`]);
});

test("dbc F5: SG_MUL_VAL_ naming the signal itself, or with a range upside down, is reported and not used", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ Sel M : 0|8@1+ (1,0) [0|0] "" A',                // 4
    ' SG_ X m1 : 8|8@1+ (1,0) [0|0] "" A',                 // 5
    "SG_MUL_VAL_ 1 Sel Sel 0-3;",                          // 6
    "SG_MUL_VAL_ 1 X Sel 7-3;",                            // 7
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["6 SG_MUL_VAL_ names the signal itself: not used", "7 SG_MUL_VAL_ range upside down: not used"]);
  assert.equal(sig(db, "M", "Sel").muxRanges, undefined);
  assert.equal(sig(db, "M", "X").muxRanges, undefined);
  // Sel is in every frame (as cantools); X follows its m1.
  assert.deepEqual(show(db, "0122"), ["Sel=1", "X=34"]);
  assert.deepEqual(show(db, "0522"), ["Sel=5"]);
});

test("dbc F6: an m<k> value outside the signal's own SG_MUL_VAL_ ranges is reported", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ Sel M : 0|8@1+ (1,0) [0|0] "" A',                // 4
    ' SG_ X m3 : 8|8@1+ (1,0) [0|0] "" A',                 // 5
    ' SG_ Y m6 : 16|8@1+ (1,0) [0|0] "" A',                // 6 inside its range: no problem
    "SG_MUL_VAL_ 1 X Sel 5-7;",
    "SG_MUL_VAL_ 1 Y Sel 5-7;",
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["5 m<k> value outside its SG_MUL_VAL_ ranges"]);
  // The ranges decide (stated difference from cantools, which would also show X at 3).
  assert.deepEqual(show(db, "03aabb"), ["Sel=3"]);
  assert.deepEqual(show(db, "05aabb"), ["Sel=5", "X=170", "Y=187"]);
});

test("dbc F7: a signal outside the message's length is reported; its values say so", () => {
  // Message of 1 byte. a: Intel 8|8 needs byte 1. b: Intel 4|8 needs bytes 0..1. m: Motorola 7|8 is byte 0 (fits).
  // c: Motorola 6|8 runs from byte 0 bit 6 into byte 1 bit 7.
  const db = parse([
    "BO_ 1 M: 1 A",                                        // 3
    ' SG_ a : 8|8@1+ (1,0) [0|0] "" A',                    // 4
    ' SG_ b : 4|8@1+ (1,0) [0|0] "" A',                    // 5
    ' SG_ m : 7|8@0+ (1,0) [0|0] "" A',                    // 6
    ' SG_ c : 6|8@0+ (1,0) [0|0] "" A',                    // 7
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["4 signal outside the message length", "5 signal outside the message length", "7 signal outside the message length"]);
  const beyond = "beyond the message's length in the database (1 bytes)";
  // A 2-byte frame: 11 22. b = bits 4..11 = 0x2 << 4 | 0x1 = 0x21 = 33; c = byte 0 bits 6..0 then byte 1 bit 7:
  // 0010001 then 0 = 0x22 = 34.
  assert.deepEqual(show(db, "1122"), ["a=34 [" + beyond + "]", "b=33 [" + beyond + "]", "m=17", "c=34 [" + beyond + "]"]);
  assert.deepEqual(show(db, "11"), [`a=NA [frame shorter than the signal; ${beyond}]`, `b=NA [frame shorter than the signal; ${beyond}]`, "m=17", `c=NA [frame shorter than the signal; ${beyond}]`]);
});

test("dbc F10: a text in quotes with no closing quote does not swallow the lines after it", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ a : 0|8@1+ (1,0) [0|0] "km/h A',                 // 4 closing quote missing
    ' SG_ b : 8|8@1+ (1,0) [0|0] "rpm" A',                 // 5
    ' SG_ c : 16|8@1+ (1,0) [0|0] "V" A',                  // 6
    "BO_ 2 N: 8 A",                                        // 7
    ' SG_ d : 0|8@1+ (1,0) [0|0] "x" A',                   // 8
    'VAL_ 2 d 0 "zero 1 "one";',                           // 9 closing quote missing in a value text
    "BO_ 3 O: 8 A",                                        // 10
    'CM_ BO_ 3 "a comment over two lines,',                // 11 comments may hold keyword lines
    'BO_ 4 is still the comment";',                        // 12
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), [
    "4 text in quotes runs over a keyword line: closing quote may be missing",
    "9 text in quotes runs over a keyword line: closing quote may be missing",
  ]);
  assert.deepEqual(db.messages.map((m) => [m.name, m.signals.map((s) => `${s.name} ${s.unit}`)]),
    [["M", ["b rpm", "c V"]], ["N", ["d x"]], ["O", []]]);
  assert.equal(db.messages[2].comment, "a comment over two lines,\nBO_ 4 is still the comment");
});

test("dbc F11: more text after an SG_ line's receivers spoils that line only, not the message's later signals", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ s : 0|8@1+ (1,0) [0|0] "" A B C D,',             // 4 extra words
    ' SG_ t : 8|8@1+ (1,0) [0|0] "" A',                    // 5
    ' SG_ u : 16|8@1+ (1,0) [0|0] "" A,B',                 // 6 a proper list
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["4 bad SG_ line"]);
  assert.deepEqual(db.messages[0].signals.map((s) => [s.name, s.receivers]), [["t", ["A"]], ["u", ["A", "B"]]]);
});

test("dbc F14: multiplexor values above 2^53 are reported, as they cannot be compared exactly", () => {
  const db = parse([
    "BO_ 1 M: 16 A",                                       // 3
    ' SG_ S1 M : 0|64@1+ (1,0) [0|0] "" A',                // 4
    ' SG_ X m9007199254740993 : 64|8@1+ (1,0) [0|0] "" A', // 5 2^53 + 1
    ' SG_ Y m1 : 72|8@1+ (1,0) [0|0] "" A',                // 6
    "SG_MUL_VAL_ 1 Y S1 1-9007199254740993;",              // 7
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["5 multiplexor value above 2^53: signal not used", "7 SG_MUL_VAL_ value above 2^53: not used"]);
  assert.deepEqual(db.messages[0].signals.map((s) => s.name), ["S1", "Y"]);
  // S1 = 2^53 (bytes 0..7 little-endian: 00 00 00 00 00 00 20 00): X is not there to be shown wrongly; Y follows m1.
  assert.deepEqual(show(db, "000000000000200022"), ["S1=9007199254740992"]);
  assert.deepEqual(show(db, "0100000000000000aabb"), ["S1=1", "Y=187"]);
});

test("dbc F17: where the reader is stricter than cantools: byte order other than 0 or 1, marker words other than M, m<k>, m<k>M", () => {
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ a : 0|8@2+ (1,0) [0|0] "" A',                    // 4 cantools: Intel
    ' SG_ b xM : 8|8@1+ (1,0) [0|0] "" A',                 // 5 cantools: a multiplexor
    ' SG_ c : 16|8@1+ (1,0) [0|0] "" A',                   // 6
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), ["4 bad SG_ line", "5 bad SG_ line"]);
  assert.deepEqual(db.messages[0].signals.map((s) => s.name), ["c"]);
  const methods = readFileSync(new URL("../pages/methods.astro", import.meta.url), "utf8");
  assert.match(methods, /Where it is stricter: [^\n]*<code>@2<\/code>[^\n]*<code>xM<\/code>/);
  assert.match(methods, /<code>xM<\/code>/);
});

test("dbc F16: cantools' licence is shipped in full and named in the files that follow cantools", () => {
  const lic = readFileSync(new URL("../public/licenses/cantools-LICENSE.txt", import.meta.url), "utf8");
  assert.match(lic, /^The MIT License \(MIT\)\n\nCopyright \(c\) 2015-2019 Erik Moqvist\n/);
  assert.match(lic, /The above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software\./);
  assert.match(lic, /THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND/);
  for (const f of ["dbc.ts", "decode.ts"]) {
    const head = readFileSync(new URL(`./${f}`, import.meta.url), "utf8").slice(0, 3000);
    assert.match(head, /Copyright \(c\) 2015-2019 Erik Moqvist\n/, f);
    assert.match(head, /public\/licenses\/cantools-LICENSE\.txt/, f);
  }
  const methods = readFileSync(new URL("../pages/methods.astro", import.meta.url), "utf8");
  assert.match(methods, /tools\/can-data-analysis\/licenses\/cantools-LICENSE\.txt/);
});

test("dbc: an unreadable SG_ line that may be a multiplexor is reported when m<k> signals follow the single one left", () => {
  // Sel2's byte order @3 makes its line unreadable. Without it, Sel is the only multiplexor and Y (meant for Sel2,
  // perhaps) follows Sel: the file cannot say, so the message gets a problem.
  const db = parse([
    "BO_ 1 M: 8 A",                                        // 3
    ' SG_ Sel M : 0|8@1+ (1,0) [0|0] "" A',                // 4
    ' SG_ X m1 : 8|8@1+ (1,0) [0|0] "" A',                 // 5
    ' SG_ Sel2 M : 16|8@3+ (1,0) [0|0] "" A',              // 6
    ' SG_ Y m2 : 24|8@1+ (1,0) [0|0] "" A',                // 7
    "BO_ 2 N: 8 A",                                        // 8
    ' SG_ Sel M : 0|8@1+ (1,0) [0|0] "" A',                // 9
    ' SG_ Z m1 : 8|8@1+ (1,0) [0|0] "" A',                 // 10
    ' SG_ W : 16|8@1+ (1,0 [0|0] "" A',                    // 11 unreadable, but it had no marker
  ].join("\n") + "\n");
  assert.deepEqual(kinds(db), [
    "3 an unreadable SG_ line may be a multiplexor: m<k> signals may follow the wrong one",
    "6 bad SG_ line",
    "11 bad SG_ line",
  ]);
});
