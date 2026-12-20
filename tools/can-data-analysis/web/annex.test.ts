// Tests for the Digital Annex reader. Every workbook here is MADE UP: invented PGNs, SPNs and labels ("Made-up ..."),
// using only the sheet and column names that pretty_j1939's converter looks for. No SAE content is used anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import {
  readDigitalAnnex, readPosition, readLength, readResolution, readOffset, readDataRange, prettyStartBits, prettyBits,
  justNumericExpr, pyEval, pyFloatRepr, cellText, cleanText,
} from "./annex.ts";
import type { AnnexResult } from "./annex.ts";

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const RELNS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const T = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";

/** A cell: text (shared string), number (written as given), { raw } (number written exactly so), null (no cell). */
type V = string | number | { raw: string } | null;

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function workbook(sheets: { name: string; rows: V[][] }[]): Uint8Array {
  const sst: string[] = [];
  const sIndex = new Map<string, number>();
  const files: Record<string, Uint8Array> = {};
  sheets.forEach((sh, k) => {
    let xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet ${NS}><sheetData>`;
    sh.rows.forEach((row, r) => {
      xml += `<row r="${r + 1}">`;
      row.forEach((v, c) => {
        if (v === null) return;
        const ref = String.fromCharCode(65 + c) + (r + 1);
        if (typeof v === "string") {
          let i = sIndex.get(v);
          if (i === undefined) { i = sst.length; sst.push(v); sIndex.set(v, i); }
          xml += `<c r="${ref}" t="s"><v>${i}</v></c>`;
        } else {
          xml += `<c r="${ref}"><v>${typeof v === "number" ? String(v) : v.raw}</v></c>`;
        }
      });
      xml += "</row>";
    });
    files[`xl/worksheets/sheet${k + 1}.xml`] = strToU8(xml + "</sheetData></worksheet>");
  });
  files["_rels/.rels"] = strToU8(`<Relationships ${RELNS}><Relationship Id="rId1" Type="${T}officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  files["xl/workbook.xml"] = strToU8(`<workbook ${NS}><sheets>${sheets.map((s, k) => `<sheet name="${esc(s.name)}" sheetId="${k + 1}" r:id="rId${k + 1}"/>`).join("")}</sheets></workbook>`);
  files["xl/_rels/workbook.xml.rels"] = strToU8(`<Relationships ${RELNS}>${sheets.map((_, k) => `<Relationship Id="rId${k + 1}" Type="${T}worksheet" Target="worksheets/sheet${k + 1}.xml"/>`).join("")}<Relationship Id="rIdS" Type="${T}sharedStrings" Target="sharedStrings.xml"/></Relationships>`);
  files["xl/sharedStrings.xml"] = strToU8(`<sst ${NS}>${sst.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("")}</sst>`);
  return zipSync(files);
}

// ---------------------------------------------------------------------------------------------------------------
// Cell-level rules

test("pretty_j1939's text cleaning and Python's str() of numbers", () => {
  assert.equal(cleanText("  Made-up_x000D_\r\nlabel \t  two  "), "Made-up\nlabel two");
  assert.equal(pyFloatRepr(4), "4.0");
  assert.equal(pyFloatRepr(2.1), "2.1");
  assert.equal(pyFloatRepr(0.0001), "0.0001");
  assert.equal(pyFloatRepr(0.00001), "1e-05");
  assert.equal(pyFloatRepr(1.5e16), "1.5e+16");
  assert.equal(pyFloatRepr(123456789012345.6), "123456789012345.6");
  assert.equal(pyFloatRepr(-0.125), "-0.125");
  assert.equal(cellText({ t: "n", v: 4, raw: "4" }), "4");
  assert.equal(cellText({ t: "n", v: 4, raw: "4.0" }), "4.0");
  assert.equal(cellText({ t: "n", v: 7, raw: "007" }), "7");
  assert.equal(cellText({ t: "b", v: true }), "True");
  assert.equal(cellText(null), "");
});

test("pretty_j1939's number reading and a Python-like evaluator", () => {
  assert.equal(justNumericExpr("0.125 rpm/bit"), "0.125");
  assert.equal(justNumericExpr("1/128 km/bit"), "1/128");
  assert.equal(justNumericExpr("0.5 m/s2 per bit"), "0.5/2");
  assert.equal(justNumericExpr("-40 deg C"), "-40");
  assert.equal(pyEval("1/128"), 0.0078125);
  assert.equal(pyEval("-40"), -40);
  assert.equal(pyEval("--5"), 5);
  assert.equal(pyEval("10-5"), 5);
  assert.equal(pyEval("-1/4"), -0.25);
  assert.equal(pyEval("007"), null);  // Python: leading zeros not allowed in an integer
  assert.equal(pyEval("007.5"), 7.5);
  assert.equal(pyEval("1.2.3"), null);
  assert.equal(pyEval("1/0"), null);
  assert.equal(pyEval(""), null);
  assert.equal(pyEval("1//2"), null);
});

test("positions: every form pretty_j1939 reads, and the agreement rule", () => {
  // pretty_j1939's own reading (da_parsers.py get_spn_start_bit).
  assert.deepEqual(prettyStartBits("1"), [0]);
  assert.deepEqual(prettyStartBits("2.1"), [8]);
  assert.deepEqual(prettyStartBits("1.5"), [4]);
  assert.deepEqual(prettyStartBits("4-5"), [24]);
  assert.deepEqual(prettyStartBits("4,5"), [24]);
  assert.deepEqual(prettyStartBits("4 to 5"), [24]);
  assert.deepEqual(prettyStartBits("1-3"), [0, 16]);
  assert.deepEqual(prettyStartBits("1.5,2"), [4, 8]);
  assert.deepEqual(prettyStartBits(""), [0]);
  assert.deepEqual(prettyStartBits("N/A"), [-1]);
  assert.deepEqual(prettyStartBits("0x00;2"), [-1]);
  assert.deepEqual(prettyStartBits("a+1"), [-1]);
  assert.equal(prettyStartBits("1.2.3"), "error");
  assert.deepEqual(prettyBits([4, 8], 8), [4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(prettyBits([12, 16], 12), [12, 13, 14, 15, 16, 17, 16, 17, 18, 19, 20, 21]);

  // Accepted: both readings give one field.
  assert.deepEqual(readPosition("1", 8), { start: 0 });
  assert.deepEqual(readPosition("3", 4), { start: 16 });
  assert.deepEqual(readPosition("2.1", 2), { start: 8 });
  assert.deepEqual(readPosition("1.5", 4), { start: 4 });
  assert.deepEqual(readPosition("8.7", 2), { start: 62 });
  assert.deepEqual(readPosition("4-5", 16), { start: 24 });
  assert.deepEqual(readPosition("4 - 5", 16), { start: 24 });
  assert.deepEqual(readPosition("4,5", 16), { start: 24 });
  assert.deepEqual(readPosition("5 to 6", 16), { start: 32 });
  assert.deepEqual(readPosition("1,2,3", 24), { start: 0 });
  assert.deepEqual(readPosition("1.5,2", 8), { start: 4 });
  assert.deepEqual(readPosition("3.3,4", 12), { start: 18 });
  // Refused, with the reason.
  const err = (t: string, len: number): string => {
    const r = readPosition(t, len);
    assert.ok("error" in r, `${t} should be refused`);
    return (r as { error: string }).error;
  };
  assert.match(err("", 8), /no position given/);
  assert.match(err("N/A", 8), /not a byte or byte\.bit number/);
  assert.match(err("a+1", 8), /not a byte or byte\.bit number/);
  assert.match(err("1.9", 2), /bit numbers run from 1 to 8/);
  assert.match(err("0", 8), /byte numbers start at 1/);
  assert.match(err("4.0", 8), /bit numbers run from 1 to 8/);         // a number cell 4.0, as Python's str() writes it
  assert.match(err("4-5", 8), /covers 2 bytes \(16 bits\) but the length is 8 bits/);
  // Whole-byte ranges matching the length: one field (pretty_j1939's stated reading; its code reads two halves).
  assert.deepEqual(prettyStartBits("5 to 8"), [32, 56]);
  assert.deepEqual(readPosition("1-3", 24), { start: 0 });
  assert.deepEqual(readPosition("5 to 8", 32), { start: 32 });
  assert.match(err("1-3", 16), /covers 3 bytes \(24 bits\) but the length is 16 bits/);
  assert.match(err("2.5,3", 12), /pretty_j1939 reads it as two parts/);
  assert.match(err("1.5,3", 8), /second part does not start at the byte after/);
  assert.match(err("1.1,2", 4), /fit in the first byte/);
  assert.match(err("6-7,8.6", 24), /mixes separators/);
  assert.match(err("1,3,4", 24), /not one after another/);
  assert.match(err("1,3", 16), /not one after another/);   // a comma lists start positions, not a range
  assert.match(err("1.5,2,3", 20), /more than two parts/);
});

test("lengths", () => {
  assert.deepEqual(readLength({ t: "s", v: "1 byte" }), { bits: 8 });
  assert.deepEqual(readLength({ t: "s", v: "2 bytes" }), { bits: 16 });
  assert.deepEqual(readLength({ t: "s", v: "2 bits" }), { bits: 2 });
  assert.deepEqual(readLength({ t: "s", v: "1 bit" }), { bits: 1 });
  assert.deepEqual(readLength({ t: "s", v: "16" }), { bits: 16 });
  assert.deepEqual(readLength({ t: "n", v: 8, raw: "8" }), { bits: 8 });
  assert.deepEqual(readLength({ t: "n", v: 8, raw: "8.0" }), { bits: 8 });
  assert.deepEqual(readLength({ t: "s", v: "Variable" }), { variable: true });
  assert.deepEqual(readLength({ t: "s", v: "max 200 bytes" }), { variable: true });
  assert.deepEqual(readLength({ t: "s", v: "1 to 8 bytes" }), { variable: true });
  assert.deepEqual(readLength(null), { variable: true });
  assert.match((readLength({ t: "s", v: "2bits" }) as { error: string }).error, /not understood/);
  assert.match((readLength({ t: "n", v: 8.5, raw: "8.5" }) as { error: string }).error, /not understood/);
  assert.match((readLength({ t: "s", v: "4 bytes (made-up note)" }) as { error: string }).error, /not understood/);
  assert.match((readLength({ t: "s", v: "0 bits" }) as { error: string }).error, /not a positive/);
});

test("resolutions", () => {
  assert.deepEqual(readResolution("0.125 rpm/bit"), { factor: 0.125, raw: false });
  assert.deepEqual(readResolution("1/128 km/bit"), { factor: 1 / 128, raw: false });
  assert.deepEqual(readResolution("10 kPa per bit"), { factor: 10, raw: false });
  assert.deepEqual(readResolution("0.05 kPa/bit gage"), { factor: 0.05, raw: false });
  assert.deepEqual(readResolution("1,000 m/bit"), { factor: 1000, raw: false });
  assert.deepEqual(readResolution("1 count/2 bits"), { factor: 0.5, raw: false });
  assert.deepEqual(readResolution("5 microsiemens/mm"), { factor: 5, raw: false });
  assert.deepEqual(readResolution("0.1 kW/s"), { factor: 0.1, raw: false });
  assert.deepEqual(readResolution("4 states/2 bit"), { factor: 1, raw: true });
  assert.deepEqual(readResolution("0 to 255 per byte"), { factor: 1, raw: true });
  assert.deepEqual(readResolution("Binary"), { factor: 1, raw: true });
  assert.deepEqual(readResolution("Bit-mapped"), { factor: 1, raw: true });
  const err = (t: string): string => (readResolution(t) as { error: string }).error;
  assert.match(err("ASCII"), /text field/);
  assert.match(err("7 bit ISO Latin 1 characters"), /text field/);
  assert.match(err("Not defined"), /no scaling given/);
  assert.match(err("Variant determined"), /no scaling given/);
  assert.match(err("Data Specific"), /depends on the data/);
  assert.equal(err(""), "no resolution given");
  assert.match(err("0.5 m/s2 per bit"), /not understood/);          // pretty_j1939 would read 0.5/2
  assert.match(err("-1 %/bit"), /not a positive number/);
  assert.match(err("0.5"), /not understood/);                       // a bare number: pretty_j1939 raises
  assert.match(err("2 ½ rpm/bit"), /character this reader does not interpret/);
  assert.match(err("0 rpm/bit"), /not a positive number/);
});

test("offsets and data ranges", () => {
  assert.deepEqual(readOffset("-40 deg C"), { offset: -40, given: true });
  assert.deepEqual(readOffset("-40 °C"), { offset: -40, given: true });
  assert.deepEqual(readOffset("0"), { offset: 0, given: true });
  assert.deepEqual(readOffset("-125 %"), { offset: -125, given: true });
  assert.deepEqual(readOffset("-1,000 m"), { offset: -1000, given: true });
  assert.deepEqual(readOffset("-0.5 kPa"), { offset: -0.5, given: true });
  assert.deepEqual(readOffset("Manufacturer defined"), { offset: 0, given: false });
  assert.deepEqual(readOffset("Not defined"), { offset: 0, given: false });
  assert.deepEqual(readOffset(""), { offset: 0, given: false });
  assert.match((readOffset("-40 deg C (x 2)") as { error: string }).error, /not understood/);
  assert.match((readOffset("minus forty") as { error: string }).error, /not understood/);
  assert.deepEqual(readDataRange("0 to 8031.875 rpm", "rpm"), [0, 8031.875]);
  assert.deepEqual(readDataRange("-125 to 125 %", "%"), [-125, 125]);
  assert.deepEqual(readDataRange("0 to 3", ""), [0, 3]);
  assert.deepEqual(readDataRange("0 to 1,000 m", "m"), [0, 1000]);
  assert.equal(readDataRange("0 to 64 km", "m"), null);   // pretty_j1939 converts km to m; not done here
  assert.equal(readDataRange("Not defined", ""), null);
  assert.equal(readDataRange("0 to 250 kPa (made-up)", "kPa"), null);
});

// ---------------------------------------------------------------------------------------------------------------
// Whole workbooks

const OLD_HEADER = ["PGN", "SPN", "Acronym", "Parameter Group Label", "PGN Data Length", "Transmission Rate",
  "SPN Position in PGN", "SPN Name", "SPN Length", "Resolution", "Offset", "Data Range", "Units", "Operational Range",
  "SPN Description"];
const NEW_HEADER = ["PGN", "SPN", "PG Acronym", "PG Label", "PG Data Length", "Transmission Rate",
  "SP Position in PG", "SP Label", "SP Length", "Scaling", "Offset", "Data Range", "Unit", "Operational Range",
  "SP Description"];

/** One SPN row: pgn, spn, position, length, resolution, offset, data range, units, label (PG columns filled in). */
function row(pgn: V, spn: V, pos: V, len: V, res: V, off: V, range: V, units: V, label: V, pg: { acr?: V; lbl?: V; dl?: V; rate?: V } = {}): V[] {
  return [pgn, spn, pg.acr ?? "MUE", pg.lbl ?? "Made-up engine data", pg.dl ?? "8 bytes", pg.rate ?? "100 ms", pos, label,
    len, res, off, range, units, null, "Made-up description"];
}

function oldBook(): Uint8Array {
  const rows: V[][] = [
    ["Made-up Digital Annex for tests"],
    [],
    OLD_HEADER,
    // PGN 65280: the first row gives the PG's details.
    row(65280, 520001, "4-5", "2 bytes", "0.125 rpm/bit", "0", "0 to 8031.875 rpm", "rpm", "Made-up engine speed"),
    row(65280, 520002, "1", "1 byte", "1 %/bit", "-125 %", "-125 to 125 %", "%", "Made-up torque", { acr: "IGNORED", lbl: "Ignored label" }),
    row(65280, 520003, "2.1", "2 bits", "4 states/2 bit", null, null, null, "Made-up switch"),
    row(65280, 520004, { raw: "2.3" }, "2 bits", "Binary", null, null, null, "Made-up flag"),
    row(65280, 520005, "2.5,3", "12 bits", "1 count/bit", "0", null, "count", "Made-up split value"),
    row(65280, 520006, "6", 8, "1/128 km/bit", "-40 deg C", null, "deg C", "Made-up temperature"),
    row(65280, 520007, "8-9", "2 bytes", "1 km/bit", "0", null, "km", "Made-up past the end"),
    row(65280, 520001, "4-5", "2 bytes", "0.125 rpm/bit", "0", null, "rpm", "Made-up engine speed again"),
    // PGN 65281: variable PG length; more formats.
    row(65281, 520010, "1.5,2", "8 bits", "10 kPa per bit", "0", null, "kPa", "Made-up split byte", { acr: "", lbl: "Made-up variable PG", dl: "Variable", rate: "On request" }),
    row(65281, 520011, "3", "Variable", "ASCII", null, null, null, "Made-up text"),
    row(65281, 520012, "4", "1 byte", "Not defined", null, null, null, "Made-up undefined"),
    row(65281, 520013, "5", "1 byte", "0.5 m/s2 per bit", "0", null, "m/s2", "Made-up odd unit"),
    row(65281, 520014, "6", "1 byte", "1 bar/bit", "Manufacturer defined", null, "bar", "Made-up no offset"),
    row(65281, 520015, "", "1 byte", "1 bar/bit", "0", null, "bar", "Made-up no position"),
    row(65281, 520016, "a+1", "1 byte", "1 bar/bit", "0", null, "bar", "Made-up after previous"),
    row(65281, 520017, "3-5", "3 bytes", "1 bar/bit", "0", null, "bar", "Made-up three bytes"),
    row(65281, 520018, { raw: "4.0" }, "1 byte", "1 bar/bit", "0", null, "bar", "Made-up number cell 4.0"),
    row(65281, 520019, 7, "1 byte", "0 to 255 per byte", null, null, null, "Made-up number cell 7"),
    row(65281, 520020, "8", "72 bits", "1 bar/bit", "0", null, "bar", "Made-up too long"),
    row(65281, 520021, "8", "2bits", "1 bar/bit", "0", null, "bar", "Made-up bad length"),
    // A PG row with no SPN; a transport PGN; no PGN; a bad PGN; an SPN pretty_j1939 corrects by hand.
    row(65282, null, null, null, null, null, null, null, null, { acr: "MUP", lbl: "Made-up PG with no SPN", dl: "8 bytes", rate: "1000 ms" }),
    row(60416, 520030, "1", "1 byte", "Binary", null, null, null, "Made-up transport byte", { acr: "TPX", lbl: "Made-up transport", dl: "8 bytes" }),
    row("N/A", 520031, "1", "1 byte", "Binary", null, null, null, "Made-up orphan"),
    row("abc", 520032, "1", "1 byte", "Binary", null, null, null, "Made-up bad PGN"),
    row(65283, 5998, "4.4", "2 bits", "4 states/2 bit", null, null, null, "Made-up corrected", { acr: "MUC", lbl: "Made-up corrections" }),
    [],
    ["Made-up footnote with no PGN"],
  ];
  return workbook([{ name: "Made-up cover", rows: [["Nothing here"]] }, { name: "SPNs & PGNs", rows }]);
}

function sig(r: AnnexResult, pgn: number, spn: number) {
  const m = r.db.messages.find((x) => x.attrs.PGN === pgn);
  return m?.signals.find((s) => s.attrs.SPN === spn);
}
function why(r: AnnexResult, spn: number): string {
  return r.notDecodable.filter((x) => x.spn === spn).map((x) => x.reason).join(" | ");
}

test("older layout: sheet, header row, columns", () => {
  const r = readDigitalAnnex(oldBook(), "made-up.xlsx");
  assert.equal(r.sheet, "SPNs & PGNs");
  assert.equal(r.headerRow, 3);
  assert.deepEqual(r.columns, [
    ["PGN", "PGN"], ["SPN", "SPN"], ["Acronym", "Acronym"], ["PG label", "Parameter Group Label"],
    ["PG data length", "PGN Data Length"], ["Transmission rate", "Transmission Rate"],
    ["SP position in PG", "SPN Position in PGN"], ["SP label", "SPN Name"], ["SP length", "SPN Length"],
    ["Resolution", "Resolution"], ["Offset", "Offset"], ["Data range", "Data Range"], ["Units", "Units"],
    ["Operational range", "Operational Range"], ["SP description", "SPN Description"],
  ]);
  assert.equal(r.db.fileName, "made-up.xlsx");
});

test("older layout: messages", () => {
  const r = readDigitalAnnex(oldBook(), "made-up.xlsx");
  assert.deepEqual(r.db.messages.map((m) => [m.attrs.PGN, m.id.toString(16), m.name, m.longName ?? null, m.length, m.cycleTimeMs ?? null, m.frameFormat, m.ext, m.line]), [
    [65280, "ff00fe", "MUE", "Made-up engine data", 8, 100, "J1939PG", true, 4],
    [65281, "ff01fe", "PGN 65281", "Made-up variable PG", 7, null, "J1939PG", true, 12],
    [65282, "ff02fe", "MUP", "Made-up PG with no SPN", 8, 1000, "J1939PG", true, 24],
    [60416, "ec00fe", "TPX", "Made-up transport", 8, 100, "J1939PG", true, 25],
    [65283, "ff03fe", "MUC", "Made-up corrections", 8, 100, "J1939PG", true, 28],
  ]);
  assert.equal(r.db.messages[1].attrs.PGDataLength, "Variable");
  assert.equal(r.db.messages[1].attrs.TransmissionRate, "On request");
});

test("older layout: signals placed exactly, in bit order", () => {
  const r = readDigitalAnnex(oldBook(), "made-up.xlsx");
  const m = r.db.messages[0];
  assert.deepEqual(m.signals.map((s) => [s.name, s.startBit, s.length, s.factor, s.offset, s.factorText, s.offsetText, s.unit, s.min, s.max, s.line]), [
    ["SPN 520002 Made-up torque", 0, 8, 1, -125, "1", "-125", "%", -125, 125, 5],
    ["SPN 520003 Made-up switch", 8, 2, 1, 0, "1", "0", "", 0, 0, 6],
    ["SPN 520004 Made-up flag", 10, 2, 1, 0, "1", "0", "", 0, 0, 7],
    ["SPN 520001 Made-up engine speed", 24, 16, 0.125, 0, "0.125", "0", "rpm", 0, 8031.875, 4],
    ["SPN 520006 Made-up temperature", 40, 8, 0.0078125, -40, "0.0078125", "-40", "deg C", 0, 0, 9],
  ]);
  const s = m.signals[3];
  assert.equal(s.byteOrder, "intel");
  assert.equal(s.signed, false);
  assert.equal(s.valueType, "int");
  assert.deepEqual(s.mux, { selector: false, when: null });
  assert.deepEqual(s.attrs, { SPN: 520001, Position: "4-5", Length: "2 bytes", Resolution: "0.125 rpm/bit", Offset: "0", DataRange: "0 to 8031.875 rpm" });
  assert.equal(s.comment, "Made-up description");
  const m2 = r.db.messages[1];
  assert.deepEqual(m2.signals.map((x) => [x.attrs.SPN, x.startBit, x.length, x.factor, x.offset]), [
    [520010, 4, 8, 10, 0],
    [520017, 16, 24, 1, 0],
    [520019, 48, 8, 1, 0],
  ]);
  assert.equal(r.db.messages[2].signals.length, 0);
});

test("older layout: every SPN that can't be placed exactly is listed with its reason", () => {
  const r = readDigitalAnnex(oldBook(), "made-up.xlsx");
  assert.match(why(r, 520005), /position "2\.5,3": pretty_j1939 reads it as two parts/);
  assert.match(why(r, 520007), /go past the PG data length \(8 bytes\)/);
  assert.match(why(r, 520001), /listed more than once in this PGN/);
  assert.match(why(r, 520011), /variable length/);
  assert.match(why(r, 520012), /no scaling given/);
  assert.match(why(r, 520013), /not understood/);
  assert.match(why(r, 520014), /no offset given for a scaled value/);
  assert.match(why(r, 520015), /no position given/);
  assert.match(why(r, 520016), /not a byte or byte\.bit number/);
  assert.match(why(r, 520018), /bit numbers run from 1 to 8/);
  assert.match(why(r, 520020), /longer than 64 bits/);
  assert.match(why(r, 520021), /length "2bits" not understood/);
  assert.match(why(r, 520030), /transport protocol/);
  assert.match(why(r, 520031), /no PGN given/);
  assert.match(why(r, 520032), /PGN "abc" is not a whole number/);
  assert.match(why(r, 5998), /pretty_j1939 corrects or drops this SPN/);
  // The footnote row has text where the PGN goes: listed too (pretty_j1939 would stop with an error there).
  assert.deepEqual(r.notDecodable.at(-1), { pgn: null, spn: null, reason: 'PGN "Made-up footnote with no PGN" is not a whole number from 0 to 262143' });
  assert.equal(r.notDecodable.length, 17);
  assert.deepEqual(r.notDecodable.find((x) => x.spn === 520031), { pgn: null, spn: 520031, reason: "no PGN given for this SPN" });
  assert.equal(r.notDecodable.find((x) => x.spn === 520005)!.pgn, 65280);
  // The same list, with sheet rows, as the database's problems (shown by the database panel).
  assert.equal(r.db.problems.length, 17);
  assert.deepEqual(r.db.problems.find((p) => p.line === 26), { line: 26, kind: "no PGN", text: "SPN 520031: no PGN given for this SPN" });
  // Every SPN row is either a signal or listed: none is dropped silently.
  const signals = r.db.messages.reduce((n, m) => n + m.signals.length, 0);
  assert.equal(signals + r.notDecodable.filter((x) => x.spn !== null).length, 24);
});

test("newer layout: \"SPs & PGs\" with the newer column names", () => {
  const rows: V[][] = [
    NEW_HEADER,
    row(65300, 520101, "1-2", "2 bytes", "0.5 km/h per bit", "0", "0 to 32127.5 km/h", "km/h", "Made-up speed", { acr: "MUS", lbl: "Made-up speeds" }),
    row(65300, 520102, "3.1", "4 bits", "16 states/4 bit", null, null, null, "Made-up mode"),
  ];
  const r = readDigitalAnnex(workbook([{ name: "SPs & PGs", rows }]), "new.xlsx");
  assert.equal(r.sheet, "SPs & PGs");
  assert.equal(r.headerRow, 1);
  assert.deepEqual(r.columns.map((c) => c[1]), ["PGN", "SPN", "PG Acronym", "PG Label", "PG Data Length", "Transmission Rate",
    "SP Position in PG", "SP Label", "SP Length", "Scaling", "Offset", "Data Range", "Unit", "Operational Range", "SP Description"]);
  assert.deepEqual(r.db.messages[0].signals.map((s) => [s.name, s.startBit, s.length, s.factor, s.offset, s.unit, s.min, s.max]), [
    ["SPN 520101 Made-up speed", 0, 16, 0.5, 0, "km/h", 0, 32127.5],
    ["SPN 520102 Made-up mode", 16, 4, 1, 0, "", 0, 0],
  ]);
  assert.equal(r.notDecodable.length, 0);
});

test("the older sheet name wins when both exist; missing optional columns are reported", () => {
  const minimal: V[][] = [["PGN", "SPN", "SP Position in PG", "SP Length", "Resolution", "Offset"], [65400, 520201, "1", "1 byte", "1 L/bit", "0"]];
  const r = readDigitalAnnex(workbook([{ name: "SPs & PGs", rows: [["PGN", "SPN"]] }, { name: "SPNs & PGNs", rows: minimal }]), "m.xlsx");
  assert.equal(r.sheet, "SPNs & PGNs");
  assert.deepEqual(r.columns.filter((c) => c[1] === "").map((c) => c[0]),
    ["Acronym", "PG label", "PG data length", "Transmission rate", "SP label", "Data range", "Units", "Operational range", "SP description"]);
  assert.deepEqual(r.db.messages.map((m) => [m.name, m.length, m.signals.map((s) => s.name)]), [["PGN 65400", 1, ["SPN 520201"]]]);
  // A sheet with no position column: each SPN is listed.
  const noPos: V[][] = [["PGN", "SPN", "SP Length", "Resolution", "Offset"], [65400, 520202, "1 byte", "1 L/bit", "0"]];
  const r2 = readDigitalAnnex(workbook([{ name: "SPs & PGs", rows: noPos }]), "m.xlsx");
  assert.deepEqual(r2.notDecodable, [{ pgn: 65400, spn: 520202, reason: "no column for position" }]);
});

test("clear errors: no main sheet, no header row, old .xls", () => {
  assert.throws(() => readDigitalAnnex(workbook([{ name: "Made-up", rows: [["x"]] }]), "a.xlsx"),
    /No sheet named "SPNs & PGNs" or "SPs & PGs".*"Made-up"/);
  const late: V[][] = Array.from({ length: 10 }, () => ["filler", "filler"]);
  late.push(["PGN", "SPN"]);
  assert.throws(() => readDigitalAnnex(workbook([{ name: "SPs & PGs", rows: late }]), "a.xlsx"), /No header row found in the first 10 rows/);
  assert.throws(() => readDigitalAnnex(workbook([{ name: "SPs & PGs", rows: [["Made-up", "Source Address"]] }]), "a.xlsx"), /no "PGN" or no "SPN" column/);
  const xls = new Uint8Array(512);
  xls.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  assert.throws(() => readDigitalAnnex(xls, "annex.xls"), /Save it as \.xlsx in Excel first/);
});
