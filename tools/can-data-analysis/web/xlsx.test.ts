// Tests for the small .xlsx reader. Every workbook here is typed by hand (XML strings zipped with fflate).
import { test } from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { openXlsx, colIndex, xmlUnescape, XlsxError } from "./xlsx.ts";
import type { XCell } from "./xlsx.ts";

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const RELNS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const T_DOC = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
const T_WS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet";
const T_SST = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings";

function pkg(parts: Record<string, string>): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  for (const [k, v] of Object.entries(parts)) files[k] = strToU8(v);
  return zipSync(files);
}

function basicBook(sheetXml: string, sst = "", opts: { wbTarget?: string; sheetTarget?: string; sheetName?: string } = {}): Uint8Array {
  const wbTarget = opts.wbTarget ?? "xl/workbook.xml";
  const parts: Record<string, string> = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships ${RELNS}><Relationship Id="rId1" Type="${T_DOC}" Target="${wbTarget}"/></Relationships>`,
  };
  const wbDir = wbTarget.slice(0, wbTarget.lastIndexOf("/"));
  parts[wbTarget] = `<?xml version="1.0"?><workbook ${NS}><sheets><sheet name="Notes" sheetId="1" r:id="rId9"/><sheet name="${opts.sheetName ?? "Data"}" sheetId="2" r:id="rId2"/></sheets></workbook>`;
  parts[`${wbDir}/_rels/${wbTarget.slice(wbDir.length + 1)}.rels`] = `<Relationships ${RELNS}>
    <Relationship Id="rId9" Type="${T_WS}" Target="worksheets/sheet1.xml"/>
    <Relationship Id="rId2" Type="${T_WS}" Target="${opts.sheetTarget ?? "worksheets/sheet2.xml"}"/>
    <Relationship Id="rId3" Type="${T_SST}" Target="sharedStrings.xml"/></Relationships>`;
  parts[`${wbDir}/worksheets/sheet1.xml`] = `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>other sheet</t></is></c></row></sheetData></worksheet>`;
  const sheetPath = opts.sheetTarget?.startsWith("/") ? opts.sheetTarget.slice(1) : `${wbDir}/${opts.sheetTarget ?? "worksheets/sheet2.xml"}`;
  parts[sheetPath] = sheetXml;
  if (sst) parts[`${wbDir}/sharedStrings.xml`] = sst;
  return pkg(parts);
}

function rows(bytes: Uint8Array, sheet = "Data"): [number, XCell[]][] {
  const out: [number, XCell[]][] = [];
  openXlsx(bytes).forEachRow(sheet, (r, c) => { out.push([r, c]); });
  return out;
}

test("column letters to indices", () => {
  assert.equal(colIndex("A1"), 0);
  assert.equal(colIndex("Z9"), 25);
  assert.equal(colIndex("AA3"), 26);
  assert.equal(colIndex("AZ3"), 51);
  assert.equal(colIndex("BA3"), 52);
  assert.equal(colIndex("XFD1048576"), 16383);
  assert.equal(colIndex("ab2"), 27);
  assert.equal(colIndex("12"), -1);
});

test("XML entities and character references", () => {
  assert.equal(xmlUnescape("a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos; &#65;&#x42;&#x1F600;"), `a & b <c> "d" 'e' AB\u{1F600}`);
  assert.equal(xmlUnescape("&unknown; &amp"), "&unknown; &amp");
});

test("sheet names, shared strings, numbers, booleans, inline strings, empty cells", () => {
  const sst = `<?xml version="1.0" encoding="UTF-8"?><sst ${NS} count="4" uniqueCount="4">
    <si><t>Made-up label</t></si>
    <si><t xml:space="preserve">  spaced  </t></si>
    <si><r><rPr><b/></rPr><t>Rich </t></r><r><t>text</t></r><rPh sb="0" eb="1"><t>PHONETIC</t></rPh></si>
    <si><t>a_x005F_x000D_b &amp; c</t></si>
    <si/>
  </sst>`;
  const sheet = `<?xml version="1.0" encoding="UTF-8"?><worksheet ${NS}><dimension ref="A1:AB4"/><sheetData>
    <row r="1" spans="1:3"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row>
    <row r="2"><c r="A2"><v>42</v></c><c r="B2" s="3"><v>4.0</v></c><c r="C2" t="n"><v>-1.5E-3</v></c><c r="E2" t="b"><v>1</v></c><c r="F2" t="b"><v>0</v></c></row>
    <row r="4"><c r="AB4" t="inlineStr"><is><t>inline &lt;x&gt;</t></is></c><c r="AA4"/><c r="D4" t="s"><v>3</v></c><c r="E4" t="s"><v>4</v></c></row>
  </sheetData></worksheet>`;
  const book = openXlsx(basicBook(sheet, sst));
  assert.deepEqual(book.sheets, ["Notes", "Data"]);
  const r = rows(basicBook(sheet, sst));
  assert.equal(r.length, 3);
  assert.deepEqual(r[0], [1, [{ t: "s", v: "Made-up label" }, { t: "s", v: "  spaced  " }, { t: "s", v: "Rich text" }]]);
  assert.deepEqual(r[1], [2, [{ t: "n", v: 42, raw: "42" }, { t: "n", v: 4, raw: "4.0" }, { t: "n", v: -0.0015, raw: "-1.5E-3" }, null,
    { t: "b", v: true }, { t: "b", v: false }]]);
  // Row 3 is absent from the file; row 4's cells are out of order in the file and placed by their reference.
  assert.equal(r[2][0], 4);
  const c4 = r[2][1];
  assert.equal(c4.length, 28);
  assert.deepEqual(c4[27], { t: "s", v: "inline <x>" });
  assert.equal(c4[26], null); // <c r="AA4"/>: no value
  assert.deepEqual(c4[3], { t: "s", v: "a_x000D_b & c" }); // "x005F_" removed, as openpyxl does
  assert.deepEqual(c4[4], { t: "s", v: "" });
  assert.equal(c4[0], null);
});

test("cells and rows without references follow the previous one", () => {
  const sheet = `<worksheet ${NS}><sheetData>
    <row><c t="inlineStr"><is><t>a</t></is></c><c><v>1</v></c></row>
    <row r="5"><c r="C5"><v>2</v></c><c><v>3</v></c></row>
    <row><c><v>4</v></c></row>
  </sheetData></worksheet>`;
  const r = rows(basicBook(sheet));
  assert.deepEqual(r.map((x) => x[0]), [1, 5, 6]);
  assert.deepEqual(r[0][1], [{ t: "s", v: "a" }, { t: "n", v: 1, raw: "1" }]);
  assert.deepEqual(r[1][1], [null, null, { t: "n", v: 2, raw: "2" }, { t: "n", v: 3, raw: "3" }]);
  assert.deepEqual(r[2][1], [{ t: "n", v: 4, raw: "4" }]);
});

test("formulas: the stored result is used; text results, errors and dates", () => {
  const sheet = `<worksheet ${NS}><sheetData><row r="1">
    <c r="A1"><f>1+1</f><v>2</v></c>
    <c r="B1" t="str"><f>"made"&amp;"-up"</f><v>made-up</v></c>
    <c r="C1" t="e"><f>1/0</f><v>#DIV/0!</v></c>
    <c r="D1" t="d"><v>2026-12-20T00:00:00</v></c>
    <c r="E1"><f>NOW()</f></c>
  </row></sheetData></worksheet>`;
  const r = rows(basicBook(sheet));
  assert.deepEqual(r[0][1], [{ t: "n", v: 2, raw: "2" }, { t: "s", v: "made-up" }, { t: "e", v: "#DIV/0!" },
    { t: "d", v: "2026-12-20T00:00:00" }, null]);
});

test("line ends, CDATA, comments, processing instructions, namespace prefixes", () => {
  const sheet = `<?xml version="1.0"?>\r\n<!-- a comment with <row> inside -->\r\n<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:sheetData>
    <x:row x:r="1"><x:c x:r="A1" x:t="inlineStr"><x:is><x:t>line1\r\nline2\rline3</x:t></x:is></x:c>
    <x:c r='B1' t='inlineStr'><x:is><x:t><![CDATA[<raw> & text]]></x:t></x:is></x:c></x:row>
  </x:sheetData></x:worksheet>`;
  const r = rows(basicBook(sheet));
  assert.deepEqual(r[0][1], [{ t: "s", v: "line1\nline2\nline3" }, { t: "s", v: "<raw> & text" }]);
});

test("workbook part found through _rels/.rels; absolute targets; entity in the sheet name", () => {
  const sheet = `<worksheet ${NS}><sheetData><row r="1"><c r="A1"><v>7</v></c></row></sheetData></worksheet>`;
  const bytes = basicBook(sheet, "", { wbTarget: "book/main.xml", sheetTarget: "/book/data/s.xml", sheetName: "SPs &amp; PGs" });
  const book = openXlsx(bytes);
  assert.deepEqual(book.sheets, ["Notes", "SPs & PGs"]);
  assert.deepEqual(rows(bytes, "SPs & PGs"), [[1, [{ t: "n", v: 7, raw: "7" }]]]);
  assert.throws(() => book.forEachRow("Missing", () => {}), /no sheet named "Missing"/);
});

test("stopping early", () => {
  const sheet = `<worksheet ${NS}><sheetData>${Array.from({ length: 50 }, (_, k) => `<row r="${k + 1}"><c r="A${k + 1}"><v>${k}</v></c></row>`).join("")}</sheetData></worksheet>`;
  const seen: number[] = [];
  openXlsx(basicBook(sheet)).forEachRow("Data", (r) => { seen.push(r); return r < 3; });
  assert.deepEqual(seen, [1, 2, 3]);
});

test("old .xls files and other files get a clear message", () => {
  const xls = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0]);
  assert.throws(() => openXlsx(xls), (e: unknown) => e instanceof XlsxError && /Save it as \.xlsx in Excel first/.test((e as Error).message));
  assert.throws(() => openXlsx(strToU8("PGN,SPN\n1,2\n")), /not an Excel workbook/);
  assert.throws(() => openXlsx(zipSync({ "a.txt": strToU8("x") })), /workbook part is missing/);
  const badNum = `<worksheet ${NS}><sheetData><row r="1"><c r="A1"><v>0x1A</v></c></row></sheetData></worksheet>`;
  assert.throws(() => rows(basicBook(badNum)), /not a number/);
  const badSst = `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="s"><v>5</v></c></row></sheetData></worksheet>`;
  assert.throws(() => rows(basicBook(badSst, `<sst ${NS}><si><t>x</t></si></sst>`)), /Shared string 5 does not exist/);
});

test("a big sheet: 40,000 rows of 12 cells", () => {
  const N = 40000;
  const parts: string[] = [];
  for (let k = 1; k <= N; k++) {
    let row = `<row r="${k}">`;
    for (let c = 0; c < 12; c++) {
      const ref = String.fromCharCode(65 + c) + k;
      row += c % 3 === 0 ? `<c r="${ref}" t="s"><v>${(k + c) % 3}</v></c>` : `<c r="${ref}"><v>${k * 12 + c}</v></c>`;
    }
    parts.push(row + "</row>");
  }
  const sheet = `<worksheet ${NS}><sheetData>${parts.join("")}</sheetData></worksheet>`;
  const sst = `<sst ${NS}><si><t>zero</t></si><si><t>one</t></si><si><t>two</t></si></sst>`;
  const t0 = Date.now();
  let count = 0;
  let last: XCell[] = [];
  openXlsx(basicBook(sheet, sst)).forEachRow("Data", (r, c) => { count++; last = c; assert.equal(c.length, 12); void r; });
  const ms = Date.now() - t0;
  assert.equal(count, N);
  assert.deepEqual(last[0], { t: "s", v: ["zero", "one", "two"][N % 3] });
  assert.deepEqual(last[11], { t: "n", v: N * 12 + 11, raw: String(N * 12 + 11) });
  assert.ok(ms < 10000, `took ${ms} ms`);
});

test("(F14) an empty <v/> in a number cell is an empty cell; formula cells with no stored result are counted", () => {
  // openpyxl writes <c r="A2"><f>1+1</f><v /></c> for a formula whose result was never stored.
  const sheet = `<worksheet ${NS}><sheetData><row r="1"><c r="A1"><v>4</v></c><c r="B1"><f>1+1</f><v /></c><c r="C1"><f>2+2</f></c><c r="D1"><v></v></c></row></sheetData></worksheet>`;
  const book = openXlsx(basicBook(sheet));
  const got: [number, XCell[]][] = [];
  const stats = book.forEachRow("Data", (r, c) => { got.push([r, c]); });
  assert.deepEqual(got, [[1, [{ t: "n", v: 4, raw: "4" }, null, null, null]]]);
  assert.deepEqual(stats, { formulasWithoutResult: 2 });
  // Text that is not a number still stops the reading.
  const bad = `<worksheet ${NS}><sheetData><row r="1"><c r="A1"><v>x</v></c></row></sheetData></worksheet>`;
  assert.throws(() => openXlsx(basicBook(bad)).forEachRow("Data", () => {}), /A number cell holds "x"/);
});
