import { test } from "node:test";
import assert from "node:assert/strict";
import { FaultTextTable, splitCsv, readWhole, spnNames, faultWords, checkRow } from "./faulttext.ts";
import type { Database, DbMessage, DbSignal } from "./dbtypes.ts";

test("faulttext: CSV splitting: quotes, doubled quotes, separators and line breaks inside quotes, any line end", () => {
  const rows = splitCsv("a,b,c\r\n\"x, y\",\"say \"\"hi\"\"\",\"two\nlines\"\n1,2,3\r4,,\n", ",");
  assert.deepEqual(rows, [
    { line: 1, fields: ["a", "b", "c"] },
    { line: 2, fields: ["x, y", "say \"hi\"", "two\nlines"] },
    { line: 4, fields: ["1", "2", "3"] },
    { line: 5, fields: ["4", "", ""] },
  ]);
  assert.deepEqual(splitCsv("a;b\n", ";"), [{ line: 1, fields: ["a", "b"] }]);
  assert.deepEqual(splitCsv("", ","), []);
  assert.deepEqual(splitCsv("last,no,newline", ","), [{ line: 1, fields: ["last", "no", "newline"] }]);
});

test("faulttext: whole numbers, decimal or 0x", () => {
  assert.equal(readWhole(" 42 "), 42);
  assert.equal(readWhole("0x1F"), 31);
  assert.equal(readWhole("1.5"), null);
  assert.equal(readWhole("-1"), null);
  assert.equal(readWhole(""), null);
});

test("faulttext: parse a table: columns by name in any order, optional address, problems listed", () => {
  const csv = "\uFEFFFMI,spn,Text,Source Address,Note\r\n" +
    "13,2791,Calibration fault on the dosing unit,,from the service manual\r\n" +
    "13,2791,Dosing unit calibration (engine ECU),0x00,\r\n" +
    "3,100,\"Oil pressure sensor, short high\",,\r\n" +
    "32,100,too big FMI,,\r\n" +
    "1,524288,too big SPN,,\r\n" +
    "1,abc,bad SPN,,\r\n" +
    "1,100,,,\r\n" +
    "1,100,ok,256,\r\n" +
    "1,100,ok,x,\r\n" +
    ",,,,\r\n" +
    "13,2791,repeat,,\r\n";
  const { table, problems } = FaultTextTable.parse(csv);
  assert.deepEqual(table.rows, [
    { sa: null, spn: 2791, fmi: 13, text: "Calibration fault on the dosing unit", note: "from the service manual" },
    { sa: 0, spn: 2791, fmi: 13, text: "Dosing unit calibration (engine ECU)", note: "" },
    { sa: null, spn: 100, fmi: 3, text: "Oil pressure sensor, short high", note: "" },
  ]);
  assert.deepEqual(problems, [
    { line: 5, reason: "FMI must be a whole number from 0 to 31" },
    { line: 6, reason: "SPN must be a whole number from 0 to 524287" },
    { line: 7, reason: "SPN \"abc\" is not a whole number" },
    { line: 8, reason: "no text" },
    { line: 9, reason: "source address must be 0 to 255, or empty" },
    { line: 10, reason: "source address \"x\" is not a whole number" },
    { line: 12, reason: "same source address, SPN and FMI as line 2; the first is used" },
  ]);
});

test("faulttext: semicolon files; header without the address and note columns; missing columns throw", () => {
  const { table } = FaultTextTable.parse("SPN;FMI;text\n100;1;Low oil pressure\n");
  assert.deepEqual(table.rows, [{ sa: null, spn: 100, fmi: 1, text: "Low oil pressure", note: "" }]);
  assert.throws(() => FaultTextTable.parse("SPN,text\n1,a\n"), /not found: FMI/);
  assert.equal(FaultTextTable.parse("").table.rows.length, 0);
});

test("faulttext: edit in memory and save as CSV; saved CSV reads back the same", () => {
  const t = new FaultTextTable();
  assert.equal(t.add({ sa: null, spn: 100, fmi: 1, text: " Low oil, \"very\" low ", note: "line1\nline2" }), null);
  assert.equal(t.add({ sa: 3, spn: 100, fmi: 1, text: "Transmission's view", note: "" }), null);
  assert.equal(t.add({ sa: null, spn: 100, fmi: 1, text: "again", note: "" }), "a row with this source address, SPN and FMI already exists");
  assert.equal(t.add({ sa: null, spn: 100, fmi: 40, text: "x", note: "" }), "FMI must be a whole number from 0 to 31");
  assert.equal(t.update(1, { sa: null, spn: 100, fmi: 1, text: "clash", note: "" }), "a row with this source address, SPN and FMI already exists");
  assert.equal(t.update(1, { sa: 3, spn: 100, fmi: 2, text: "Changed", note: "n" }), null);
  assert.equal(t.update(5, { sa: 3, spn: 100, fmi: 2, text: "x", note: "" }), "no such row");
  const csv = t.toCsv();
  assert.equal(csv,
    "source address,SPN,FMI,text,note\r\n" +
    ",100,1,\"Low oil, \"\"very\"\" low\",\"line1\nline2\"\r\n" +
    "3,100,2,Changed,n\r\n");
  const back = FaultTextTable.parse(csv);
  assert.deepEqual(back.problems, []);
  assert.deepEqual(back.table.rows, t.rows);
  t.remove(0);
  assert.deepEqual(t.rows.map((r) => r.text), ["Changed"]);
  assert.equal(checkRow({ sa: 1.5, spn: 1, fmi: 1, text: "x", note: "" }), "source address must be 0 to 255, or empty");
});

function sig(name: string, attrs: Record<string, string | number>, longName?: string): DbSignal {
  const s: DbSignal = { name, startBit: 0, length: 8, byteOrder: "intel", signed: false, valueType: "int", factor: 1, offset: 0,
    factorText: "1", offsetText: "0", min: 0, max: 0, unit: "", receivers: [], mux: { selector: false, when: null }, attrs, line: 1 };
  if (longName) s.longName = longName;
  return s;
}
function db(fileName: string, signals: DbSignal[]): Database {
  const m: DbMessage = { id: 1, ext: true, name: "MSG", length: 8, sender: "", signals, attrs: {}, line: 1 };
  return { fileName, encoding: "windows-1252", version: "", nodes: [], messages: [m], unassigned: [], valueTables: {}, attrDefs: {}, attrs: {}, problems: [] };
}

test("faulttext: SPN names from the databases' SPN attribute (number or text), every database kept in order", () => {
  const names = spnNames([
    db("a.dbc", [sig("EngOilPress", { SPN: 100 }), sig("NoSpn", {}), sig("Bad", { SPN: "x" }), sig("Short", { SPN: "190" }, "EngineSpeedLongName")]),
    db("b.dbc", [sig("OilPressure", { SPN: 100 }), sig("Huge", { SPN: 600000 })]),
  ]);
  assert.deepEqual([...names.keys()], [100, 190]);
  assert.deepEqual(names.get(100), [
    { name: "EngOilPress", db: "a.dbc", message: "MSG" },
    { name: "OilPressure", db: "b.dbc", message: "MSG" },
  ]);
  assert.equal(names.get(190)![0].name, "EngineSpeedLongName");
});

test("faulttext: lookup order: user row for the address, user row for any address, database SPN name + built-in FMI", () => {
  const { table } = FaultTextTable.parse("source address,SPN,FMI,text,note\n" +
    ",100,1,Any-address text,n1\n" +
    "0,100,1,Engine ECU text,n2\n");
  const names = spnNames([db("a.dbc", [sig("EngOilPress", { SPN: 100 })])]);
  assert.deepEqual(faultWords(0, 100, 1, table, names), { user: { text: "Engine ECU text", note: "n2", anyAddress: false }, spn: [], fmi: null, text: "Engine ECU text" });
  assert.deepEqual(faultWords(3, 100, 1, table, names), { user: { text: "Any-address text", note: "n1", anyAddress: true }, spn: [], fmi: null, text: "Any-address text" });
  // No user row for FMI 3: database name and built-in FMI text (fmi.ts, FMI 3).
  assert.deepEqual(faultWords(3, 100, 3, table, names), {
    user: null, spn: [{ name: "EngOilPress", db: "a.dbc", message: "MSG" }],
    fmi: "Voltage too high, or short circuit to a higher voltage",
    text: "EngOilPress: Voltage too high, or short circuit to a higher voltage",
  });
  // No database name; FMI 25 has no built-in text.
  assert.equal(faultWords(3, 4000, 25, null, null)!.text, "SPN 4000: FMI 25 (no built-in text)");
  assert.equal(faultWords(3, 4000, 25, null, null)!.fmi, null);
  // Conversion method 1: no SPN or FMI, no words.
  assert.equal(faultWords(3, null, null, table, names), null);
});

test("fault text CSV: more fields than columns are listed, not cut; spaces before a quote are ignored (D4)", () => {
  const { table, problems } = FaultTextTable.parse("SPN,FMI,text\n100,1,Oil pressure, low\n110,2, \"a, b\"\n120,3,ok,\n");
  assert.deepEqual(table.rows.map((r) => [r.spn, r.text]), [[110, "a, b"], [120, "ok"]]);
  assert.deepEqual(problems, [{ line: 2, reason: "4 fields but the header names 3 columns; this row is not used (put text with commas in double quotes)" }]);
});

test("fault text CSV: a quote never closed is listed with the line where it opened (D5)", () => {
  const { table, problems } = FaultTextTable.parse("SPN,FMI,text\n100,1,\"Bad text\n200,2,Other\n300,3,Third\n");
  assert.deepEqual(table.rows, []);
  assert.deepEqual(problems, [{ line: 2, reason: "a double quote opened on line 2 is never closed, so the rest of the file (lines 2 to 4) was read as one field; this row is not used" }]);
  const rows = splitCsv("a,\"b", ",");
  assert.deepEqual(rows, [{ line: 1, fields: ["a", "b"], unclosedQuote: 1, lastLine: 1 }]);
});
