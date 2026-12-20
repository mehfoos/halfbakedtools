// Tests for building export tables, the size check, the record of what was done and the CSV / XLSX output.
// Every expected table below was worked out by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import {
  groupByMessage, ownTables, commonTable, planExport, addTextColumns, aboutRows, aboutCsv, writeCsvTable, writeCsvZip, writeXlsx, fileName,
  type ExportTable, type TimeSpec,
} from "./export.ts";
import { openXlsx } from "./xlsx.ts";
import type { Series } from "./series.ts";

function S(key: string, t: number[], v: number[], extra: Partial<Series> = {}): Series {
  const name = key.slice(key.lastIndexOf("/") + 1);
  return { key, name, unit: "", t: Float64Array.from(t), v: Float64Array.from(v), ...extra };
}
const SEC: TimeSpec = { kind: "seconds", originNs: 0, originText: "the log's time zero" };
const META = {
  toolVersion: "test", exportedAt: "2026-12-20 12:00",
  sources: [{ name: "run1.asc", sha256: "ab".repeat(32) }],
  databases: [{ name: "car.dbc", sha256: null }],
};

function rows(t: ExportTable): [number, number[]][] {
  const out: [number, number[]][] = [];
  t.forEachRow((tt, cells) => out.push([tt, Array.from(cells)]));
  return out;
}
function csv(t: ExportTable, time: TimeSpec = SEC): string {
  const parts: Uint8Array[] = [];
  writeCsvTable(t, time, (b) => parts.push(b));
  return Buffer.concat(parts).toString("utf8");
}

test("groupByMessage splits on the last '/' of the key, keeping first-seen order", () => {
  const g = groupByMessage([S("1/A/x", [], []), S("2/B/y", [], []), S("1/A/z", [], [])]);
  assert.deepEqual(g.map((x) => [x.name, x.series.map((s) => s.name)]), [["1/A", ["x", "z"]], ["2/B", ["y"]]]);
});

test("own time stamps: every sample kept, repeated instants get extra rows, absent signals are empty", () => {
  const a = S("1/M/a", [10, 20, 20, 30], [1, 2, 3, 4]);
  const b = S("1/M/b", [10, 20, 40], [5, NaN, 7]);
  const [t] = ownTables([{ name: "1/M", series: [a, b] }]);
  assert.equal(t.rowCount, 5);
  const N = NaN;
  assert.deepEqual(rows(t), [[10, [1, 5]], [20, [2, N]], [20, [3, N]], [30, [4, N]], [40, [N, 7]]]);
  assert.equal(t.columns[0].fill, null);
  assert.equal(csv(t), "time [s],a,b\r\n0.00000001,1,5\r\n0.00000002,2,\r\n0.00000002,3,\r\n0.00000003,4,\r\n0.00000004,,7\r\n");
});

test("headers: unit in brackets, the key where two signals share a name", () => {
  const [t] = ownTables([{ name: "x", series: [S("1/A/v", [1], [1], { unit: "V" }), S("2/A/v", [1], [2], { unit: "V" }), S("1/A/w", [1], [3])] }]);
  assert.deepEqual(t.columns.map((c) => c.header), ["1/A/v [V]", "2/A/v [V]", "w"]);
});

test("common time base: fill per column, value-table signal forced to previous and recorded", () => {
  const speed = S("1/M/speed", [0, 1e9, 2e9], [0, 10, 20], { unit: "km/h" });
  const gear = S("1/G/gear", [0.5e9, 1.5e9], [1, 2], { values: [["1", "First"], ["2", "Second"]] });
  const t = commonTable("all", [speed, gear], { kind: "step", startNs: 0, endNs: 2e9, stepNs: 0.5e9 }, { method: "linear", maxAgeNs: null });
  assert.equal(t.rowCount, 5);
  const N = NaN;
  // speed linear: 0, 5, 10, 15, 20; gear previous only: empty before 0.5 s, then 1, 1, 2, 2
  assert.deepEqual(rows(t), [[0, [0, N]], [0.5e9, [5, 1]], [1e9, [10, 1]], [1.5e9, [15, 2]], [2e9, [20, 2]]]);
  assert.deepEqual(t.columns.map((c) => c.header), ["speed [km/h] (linear)", "gear (previous value)"]);
  assert.equal(csv(t), "time [s],speed [km/h] (linear),gear (previous value)\r\n0,0,\r\n0.5,5,1\r\n1,10,1\r\n1.5,15,2\r\n2,20,2\r\n");
  const about = aboutRows(META, [t], "common", SEC);
  const gearRow = about.find((r) => r[2] === "1/G/gear")!;
  assert.match(gearRow[4], /^previous value/);
  assert.match(gearRow[7], /linear was asked for, but gear allows previous value only because it has a value table/);
  const speedRow = about.find((r) => r[2] === "1/M/speed")!;
  assert.match(speedRow[4], /^linear/);
  assert.equal(speedRow[5], "none");
  assert.ok(about.some((r) => r[0] === "Source file" && r[1] === "run1.asc" && r[3] === "ab".repeat(32)));
  assert.ok(about.some((r) => r[0] === "Database" && r[1] === "car.dbc" && r[3] === "not computed"));
  assert.ok(about.some((r) => r[0] === "Layout" && /FILLED/.test(r[1])));
});

test("common time base on update instants, with a unit rule and maximum age", () => {
  const a = S("1/M/a", [0, 10], [1, 2], { unit: "V" });
  const b = S("1/M/b", [5], [9]);
  const t = commonTable("c", [a, b], { kind: "updates" }, { method: "previous", maxAgeNs: null }, [{ unit: "V", method: "nearest", maxAgeNs: 4 }]);
  // instants 0, 5, 10. a nearest (max 4): 0 -> 1; 5 -> tie 5/5 -> earlier, but 5 > 4 -> empty; 10 -> 2. b previous: empty, 9, 9
  assert.deepEqual(rows(t), [[0, [1, NaN]], [5, [NaN, 9]], [10, [2, 9]]]);
  assert.equal(t.columns[0].fill!.from, "unit");
  assert.equal(aboutRows(META, [t], "common", SEC).find((r) => r[2] === "1/M/a")![5], "0.000000004");
});

test("date and time column: text, no time zone suffix when the log has none", () => {
  const [t] = ownTables([{ name: "m", series: [S("1/m/x", [0, 1_500_000_000], [1, 2])] }]);
  const time: TimeSpec = { kind: "datetime", zero: { ms: Date.UTC(2026, 11, 20, 8, 0, 0, 0), utc: false } };
  assert.equal(csv(t, time), "date and time (no time zone recorded),x\r\n2026-12-20T08:00:00.000000000,1\r\n2026-12-20T08:00:01.500000000,2\r\n");
});

/** A small RFC 4180 reader for the tests (quoted fields, doubled quotes, CRLF record ends). */
function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let rec: string[] = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { rec.push(f); f = ""; }
    else if (c === "\r" && text[i + 1] === "\n") { rec.push(f); out.push(rec); rec = []; f = ""; i++; }
    else f += c;
  }
  return out;
}

function seven(): ExportTable {
  return ownTables([{ name: "T", series: [S("1/T/x", [1, 2, 3, 4, 5, 6, 7], [10, 20, 30, 40, 50, 60, 70])] }])[0];
}

test("size check: splits across sheets at the limit, or stops; never cuts", () => {
  const t = seven();
  const split = planExport([t], "xlsx", SEC, { tooManyRows: "split", maxRows: 4 }); // 3 data rows per sheet
  assert.deepEqual(split.problems, []);
  assert.equal(split.totalRows, 7);
  assert.deepEqual(split.sheets, [
    { table: 0, sheet: "T (1 of 3)", firstRow: 0, rows: 3 },
    { table: 0, sheet: "T (2 of 3)", firstRow: 3, rows: 3 },
    { table: 0, sheet: "T (3 of 3)", firstRow: 6, rows: 1 },
  ]);
  const exact = planExport([t], "xlsx", SEC, { tooManyRows: "stop", maxRows: 8 }); // 7 data rows fit exactly
  assert.deepEqual(exact.problems, []);
  assert.equal(exact.sheets.length, 1);
  const stop = planExport([t], "xlsx", SEC, { tooManyRows: "stop", maxRows: 7 });
  assert.equal(stop.problems.length, 1);
  assert.match(stop.problems[0], /7 rows; an Excel sheet holds 6 below its header/);
  const cols = planExport([t], "xlsx", SEC, { tooManyRows: "split", maxCols: 1 });
  assert.match(cols.problems[0], /2 columns/);
  assert.deepEqual(planExport([t], "csv", SEC, { tooManyRows: "stop", maxRows: 2 }).problems, []);
  assert.throws(() => writeXlsx([t], stop, SEC, [], () => {}));
});

test("size check warns when seconds need more than 15 significant digits in Excel", () => {
  const far = ownTables([{ name: "f", series: [S("1/f/x", [1e15], [1])] }]);
  assert.equal(planExport(far, "xlsx", SEC, { tooManyRows: "stop" }).warnings.length, 1);
  assert.equal(planExport([seven()], "xlsx", SEC, { tooManyRows: "stop" }).warnings.length, 0);
});

test("XLSX: About sheet first, data split over sheets with a header each, every row once and in order", () => {
  const t = seven();
  const plan = planExport([t], "xlsx", SEC, { tooManyRows: "split", maxRows: 4 });
  const about = aboutRows(META, [t], "own", SEC, plan);
  const parts: Uint8Array[] = [];
  writeXlsx([t], plan, SEC, about, (c) => parts.push(c), { maxRows: 4, mtime: new Date(2026, 0, 1) });
  const bytes = new Uint8Array(Buffer.concat(parts));
  const book = openXlsx(bytes);
  assert.deepEqual(book.sheets, ["About", "T (1 of 3)", "T (2 of 3)", "T (3 of 3)"]);
  const seen: [string, number][] = [];
  for (const sh of book.sheets.slice(1)) {
    book.forEachRow(sh, (r, cells) => {
      if (r === 1) { assert.deepEqual(cells.map((c) => c && c.v), ["time [s]", "x"]); return; }
      seen.push([(cells[0] as { raw: string }).raw, cells[1]!.v as number]);
    });
  }
  assert.deepEqual(seen, [["0.000000001", 10], ["0.000000002", 20], ["0.000000003", 30], ["0.000000004", 40], ["0.000000005", 50], ["0.000000006", 60], ["0.000000007", 70]]);
  const aboutText: string[] = [];
  book.forEachRow("About", (_r, cells) => { aboutText.push(cells.map((c) => (c ? String(c.v) : "")).join("|")); });
  assert.ok(aboutText.includes("Sheet|Table|First data row of the table|Rows"));
  assert.ok(aboutText.includes("T (3 of 3)|T|7|1"));
  assert.ok(aboutText.some((l) => l.startsWith("Source file|run1.asc|SHA-256|abab")));
  const ws = strFromU8(unzipSync(bytes)["xl/worksheets/sheet2.xml"]);
  assert.match(ws, /<c r="A2" s="1"><v>0.000000001<\/v><\/c>/); // seconds as a number with the nine-decimal format
});

test("CSV zip: about.csv first (rows padded to one width) and one file per table", () => {
  const tables = ownTables(groupByMessage([S("1/A/x", [0], [1]), S("1/B/y", [0], [2]), S("2/A/x", [0], [3])]));
  const about = aboutRows(META, tables, "own", SEC);
  const parts: Uint8Array[] = [];
  const names = writeCsvZip(tables, SEC, about, (c) => parts.push(c), { mtime: new Date(2026, 0, 1) });
  assert.deepEqual(names, ["about.csv", "1_A.csv", "1_B.csv", "2_A.csv"]);
  const files = unzipSync(new Uint8Array(Buffer.concat(parts)));
  assert.equal(strFromU8(files["1_B.csv"]), "time [s],y\r\n0,2\r\n");
  const recs = parseCsv(strFromU8(files["about.csv"]));
  assert.equal(new Set(recs.map((r) => r.length)).size, 1);
  assert.deepEqual(recs[0], ["Export from", "CAN data analysis, halfbakedtools.com", "", "", "", "", "", ""]);
  assert.equal(aboutCsv([["a"], ["b", "c"]]), "a,\r\nb,c\r\n");
  assert.equal(fileName('a/b:c*"d"', ".csv"), "a_b_c__d_.csv");
});

test("CSV with the about block as comment lines, when asked", () => {
  const [t] = ownTables([{ name: "m", series: [S("1/m/x", [0], [1])] }]);
  const parts: Uint8Array[] = [];
  writeCsvTable(t, SEC, (b) => parts.push(b), { aboutComment: [["Tool version", "test"]] });
  assert.equal(Buffer.concat(parts).toString("utf8"), "# Tool version,test\r\ntime [s],x\r\n0,1\r\n");
});

test("text columns: after each value-table signal, its text through the signal's scaling; numbers kept", () => {
  // Raw 0 "Off", 1 "On" with factor 2 and offset -1: physical -1 and 1. A value with no text (3) and NA stay empty.
  const mode = S("1/M/Mode", [10, 20, 30, 40], [-1, 1, 3, NaN], { values: [["0", "Off"], ["1", "On"]], factor: 2, offset: -1 });
  const sp = S("1/M/Speed", [10, 40], [5, 6]);
  const [t] = addTextColumns(ownTables([{ name: "1/M", series: [mode, sp] }]));
  assert.deepEqual(t.columns.map((c) => [c.header, !!c.text]), [["Mode", false], ["Mode (text)", true], ["Speed", false]]);
  assert.equal(csv(t), "time [s],Mode,Mode (text),Speed\r\n0.00000001,-1,Off,5\r\n0.00000002,1,On,\r\n0.00000003,3,,\r\n0.00000004,,,6\r\n");
  const about = aboutRows(META, [t], "own", SEC);
  assert.ok(about.some((r) => r[1] === "Mode (text)" && /value-table text/.test(r[7])));
  // A table with no value-table signal is returned as it was.
  const [u] = ownTables([{ name: "1/N", series: [sp] }]);
  assert.equal(addTextColumns([u])[0], u);
});

test("own time stamps: frames sharing a time stamp get a row each, samples kept with their own frame (E2)", () => {
  // Frames A (number 4) and B (number 7) of one message at t = 5: Z is in both, X (multiplexed) only in B.
  const z = S("1/M/Z", [5, 5], [1, 2]);
  const x = S("1/M/X", [5], [10]);
  const N = NaN;
  const [t] = ownTables([{ name: "1/M", series: [z, x], frames: [Float64Array.from([4, 7]), Float64Array.from([7])] }]);
  assert.equal(t.rowCount, 2);
  assert.deepEqual(rows(t), [[5, [1, N]], [5, [2, 10]]]);
  // One sample each, from different frames: two rows, not one.
  const [u] = ownTables([{ name: "1/M", series: [S("1/M/P", [5], [1]), S("1/M/Q", [5], [2])], frames: [Float64Array.from([1]), Float64Array.from([2])] }]);
  assert.deepEqual(rows(u), [[5, [1, N]], [5, [N, 2]]]);
  // Same frame: one row.
  const [w] = ownTables([{ name: "1/M", series: [S("1/M/P", [5, 6], [1, 3]), S("1/M/Q", [5], [2])], frames: [Float64Array.from([1, 2]), Float64Array.from([1])] }]);
  assert.deepEqual(rows(w), [[5, [1, 2]], [6, [3, N]]]);
});

test("about.csv: a text cell starting with =, +, - or @ gets an apostrophe and a note; numbers and data unchanged (E6)", () => {
  const meta = { ...META, sources: [{ name: "=cmd|' /C calc'!A0.asc", sha256: null }] };
  const [t] = ownTables([{ name: "m", series: [S("1/m/x", [0], [-1])] }]);
  const text = aboutCsv(aboutRows(meta, [t], "own", SEC));
  const recs = parseCsv(text);
  assert.ok(recs.some((r) => r[0] === "Source file" && r[1] === "'=cmd|' /C calc'!A0.asc"));
  assert.ok(recs.some((r) => r[0] === "Note" && /apostrophe/.test(r[1])));
  assert.equal(aboutCsv([["-0.5", "+x", "@y", "-Infinity", "plain"]]), "-0.5,'+x,'@y,-Infinity,plain\r\nNote,\"A text cell above that starts with =, +, - or @ has an apostrophe put before it, so that spreadsheet programs show it as text and do not run it as a formula.\",,,\r\n");
  assert.equal(aboutCsv([["a", "b"]]), "a,b\r\n"); // nothing changed: no note
  assert.equal(csv(t), "time [s],x\r\n0,-1\r\n");   // data cells written exactly
});

test("Excel digits warning looks at a fixed-step base's row times too, not only the samples (E7)", () => {
  const s = S("1/m/x", [1e9, 2e9], [1, 2]);
  const t = commonTable("all", [s], { kind: "step", startNs: 0, endNs: 1.2e15, stepNs: 1e14 });
  assert.deepEqual(t.rowSpan, [0, 1.2e15]);
  assert.equal(planExport([t], "xlsx", SEC, { tooManyRows: "stop" }).warnings.length, 1);
  const near = commonTable("all", [s], { kind: "step", startNs: 0, endNs: 3e9, stepNs: 1e9 });
  assert.equal(planExport([near], "xlsx", SEC, { tooManyRows: "stop" }).warnings.length, 0);
  // Kept through addTextColumns.
  assert.deepEqual(addTextColumns([t])[0].rowSpan, [0, 1.2e15]);
});
