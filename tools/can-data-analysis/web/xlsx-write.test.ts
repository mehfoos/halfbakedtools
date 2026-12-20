// Tests for the streaming .xlsx writer: the package is unzipped and its XML checked by hand, and read back with the
// tool's own reader (xlsx.ts), which was checked against openpyxl separately.
import { test } from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { XlsxWriter, colName, xmlText, sheetName, K_EMPTY, K_NUM, K_STR, EXCEL_MAX_COLS } from "./xlsx-write.ts";
import type { XlsxSheet } from "./xlsx-write.ts";
import { openXlsx } from "./xlsx.ts";
import type { XCell } from "./xlsx.ts";

function build(fn: (w: XlsxWriter) => void, sheets: XlsxSheet[] = [{ name: "Data", freezeHeader: true, secondsColumns: [0] }], opts = {}): Uint8Array {
  const parts: Uint8Array[] = [];
  let finals = 0;
  const w = new XlsxWriter(sheets, (c, final) => { parts.push(c); if (final) finals++; }, { mtime: new Date(2026, 0, 1), ...opts });
  fn(w);
  assert.equal(finals, 1);
  return new Uint8Array(Buffer.concat(parts));
}

function rowsOf(bytes: Uint8Array, sheet: string): [number, XCell[]][] {
  const out: [number, XCell[]][] = [];
  openXlsx(bytes).forEachRow(sheet, (r, cells) => { out.push([r, cells]); });
  return out;
}

test("column letters: base 26 with no zero digit; the last Excel column is XFD", () => {
  assert.deepEqual([0, 25, 26, 51, 52, 701, 702].map(colName), ["A", "Z", "AA", "AZ", "BA", "ZZ", "AAA"]);
  assert.equal(colName(EXCEL_MAX_COLS - 1), "XFD");
});

test("XML text: entities, CR kept, disallowed characters and literal escapes protected", () => {
  assert.equal(xmlText(`a&b<c>"d"`), "a&amp;b&lt;c&gt;&quot;d&quot;");
  assert.equal(xmlText("x\ry\nz\tw"), "x&#13;y\nz\tw");
  assert.equal(xmlText("bell\u0007"), "bell_x0007_");
  assert.equal(xmlText("_x0041_"), "_x005F_x0041_"); // the first "_" written as _x005F_
  assert.equal(xmlText("_xZZ_"), "_xZZ_");
  assert.equal(xmlText("\ud83d\ude00"), "\ud83d\ude00");
  assert.equal(xmlText("lone\ud83d"), "lone_xD83D_");
});

test("sheet names: disallowed characters, 31 characters, unique ignoring case", () => {
  const used = new Set<string>();
  assert.equal(sheetName("1/EEC1", used), "1_EEC1");
  assert.equal(sheetName("1/eec1", used), "1_eec1 (2)");
  assert.equal(sheetName("'quoted'", used), "quoted");
  assert.equal(sheetName("[*?:]", used), "_____");
  assert.equal(sheetName("", used), "Sheet");
  const long = "A".repeat(40);
  assert.equal(sheetName(long, used), "A".repeat(31));
  assert.equal(sheetName(long, used), "A".repeat(27) + " (2)");
  assert.throws(() => new XlsxWriter([{ name: "a/b" }], () => {}));
  assert.throws(() => new XlsxWriter([{ name: "X" }, { name: "x" }], () => {}));
});

test("package structure: the parts, content types, relationships and a styled time column", () => {
  const bytes = build((w) => {
    w.beginSheet(0);
    w.rowValues(["time [s]", "speed [km/h]", "note"]);
    w.row(["0.000000001", "12.5", " lead"], [K_NUM, K_NUM, K_STR]);
    w.row(["1.5", "", "a&b"], [K_NUM, K_EMPTY, K_STR]);
    w.end();
  });
  const files = unzipSync(bytes);
  assert.deepEqual(Object.keys(files).sort(), [
    "[Content_Types].xml", "_rels/.rels", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml",
  ]);
  const ct = strFromU8(files["[Content_Types].xml"]);
  assert.match(ct, /<Override PartName="\/xl\/worksheets\/sheet1.xml" ContentType="application\/vnd.openxmlformats-officedocument.spreadsheetml.worksheet\+xml"\/>/);
  assert.match(ct, /PartName="\/xl\/workbook.xml" ContentType="application\/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main\+xml"/);
  assert.match(strFromU8(files["_rels/.rels"]), /Type="http:\/\/schemas.openxmlformats.org\/officeDocument\/2006\/relationships\/officeDocument" Target="xl\/workbook.xml"/);
  assert.match(strFromU8(files["xl/workbook.xml"]), /<sheet name="Data" sheetId="1" r:id="rId1"\/>/);
  const rels = strFromU8(files["xl/_rels/workbook.xml.rels"]);
  assert.match(rels, /Id="rId1" Type="[^"]+\/worksheet" Target="worksheets\/sheet1.xml"/);
  assert.match(rels, /Id="rId2" Type="[^"]+\/styles" Target="styles.xml"/);
  assert.match(strFromU8(files["xl/styles.xml"]), /<numFmt numFmtId="164" formatCode="0.000000000"\/>/);
  const ws = strFromU8(files["xl/worksheets/sheet1.xml"]);
  assert.match(ws, /<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"\/>/);
  assert.match(ws, /<row r="2"><c r="A2" s="1"><v>0.000000001<\/v><\/c><c r="B2"><v>12.5<\/v><\/c><c r="C2" t="inlineStr"><is><t xml:space="preserve"> lead<\/t><\/is><\/c><\/row>/);
  assert.match(ws, /<row r="3"><c r="A3" s="1"><v>1.5<\/v><\/c><c r="C3" t="inlineStr"><is><t>a&amp;b<\/t><\/is><\/c><\/row>/);
  assert.ok(ws.endsWith("</sheetData></worksheet>"));
  // read back with the tool's own reader
  const rows = rowsOf(bytes, "Data");
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[1], [2, [{ t: "n", v: 1e-9, raw: "0.000000001" }, { t: "n", v: 12.5, raw: "12.5" }, { t: "s", v: " lead" }]]);
  assert.deepEqual(rows[2][1][1], null);
});

test("rowValues: NaN is an empty cell, infinities are text, numbers keep every digit", () => {
  const bytes = build((w) => {
    w.beginSheet(0);
    w.rowValues([0.1 + 0.2, NaN, Infinity, null, "x"]);
    w.end();
  }, [{ name: "S" }]);
  const [[, cells]] = rowsOf(bytes, "S");
  assert.deepEqual(cells, [{ t: "n", v: 0.30000000000000004, raw: "0.30000000000000004" }, null, { t: "s", v: "Infinity" }, null, { t: "s", v: "x" }]);
});

test("several sheets are written in order, and every sheet must be written", () => {
  const sheets = [{ name: "About" }, { name: "One" }, { name: "Two" }];
  const bytes = build((w) => {
    w.beginSheet(0); w.rowValues(["about"]);
    w.beginSheet(1); w.rowValues([1]);
    w.beginSheet(2); w.rowValues([2]);
    w.end();
  }, sheets);
  assert.deepEqual(openXlsx(bytes).sheets, ["About", "One", "Two"]);
  assert.equal(rowsOf(bytes, "Two")[0][1][0]!.t, "n");
  const w = new XlsxWriter(sheets, () => {});
  w.beginSheet(0);
  assert.throws(() => w.beginSheet(2));
  assert.throws(() => w.end());
});

test("limits: a full sheet refuses the next row, too many columns and too long text are refused", () => {
  const w = new XlsxWriter([{ name: "S" }], () => {}, { maxRows: 3, maxCols: 2 });
  w.beginSheet(0);
  w.rowValues([1, 2]); w.rowValues([1, 2]); w.rowValues([1, 2]);
  assert.throws(() => w.rowValues([1]), /full \(3 rows\)/);
  const v = new XlsxWriter([{ name: "S" }], () => {}, { maxCols: 2 });
  v.beginSheet(0);
  assert.throws(() => v.rowValues([1, 2, 3]), /at most 2/);
  assert.throws(() => v.rowValues(["x".repeat(32768)]), /32767/);
  assert.throws(() => v.row(["1,5"], [K_NUM]), /Not a number/);
});

test("sheet names: control characters and characters XML refuses become _, 31 UTF-16 units, History avoided (E5)", () => {
  const used = new Set<string>();
  assert.equal(sheetName("2\u0001Ctl\u0008\ufffe<&>", used), "2_Ctl__<&>");
  assert.equal(sheetName("a\tb\nc\rd\u007f", used), "a_b_c_d_");
  assert.equal(sheetName("x\ud800y\udc00z", used), "x_y_z"); // unpaired surrogates
  // 31 emoji are 62 UTF-16 units: cut to 15 whole pairs (30 units), never half a pair.
  const emoji = "\u{1F697}".repeat(31);
  const e = sheetName(emoji, used);
  assert.equal(e, "\u{1F697}".repeat(15));
  assert.equal(e.length, 30);
  assert.equal(sheetName("A".repeat(30) + "\u{1F697}", used), "A".repeat(30)); // the pair would end at unit 32
  assert.equal(sheetName("History", used), "History (2)");
  assert.equal(sheetName("history", used), "history (3)");
  assert.equal(sheetName("Histories", used), "Histories");
});
