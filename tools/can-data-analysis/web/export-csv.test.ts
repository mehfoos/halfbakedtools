// Tests for the CSV writer and the shared cell texts. Expected texts are typed by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { csvField, csvRecord, aboutLines, numberText, secondsText, dateTimeText, CsvWriter } from "./export-csv.ts";

test("RFC 4180 quoting: only comma, double quote, CR and LF force quotes; quotes are doubled", () => {
  assert.equal(csvField("plain"), "plain");
  assert.equal(csvField(" spaced "), " spaced ");
  assert.equal(csvField(""), "");
  assert.equal(csvField("a,b"), '"a,b"');
  assert.equal(csvField('say "hi"'), '"say ""hi"""');
  assert.equal(csvField("two\nlines"), '"two\nlines"');
  assert.equal(csvField("cr\r"), '"cr\r"');
  assert.equal(csvField("°C"), "°C");
  assert.equal(csvRecord(["t", "a,b", ""]), 't,"a,b",');
  assert.equal(aboutLines([["Tool", "x,y"], ["A"]]), '# Tool,"x,y"\r\n# A\r\n');
});

test("number text: shortest round trip, empty for NA, words for infinities", () => {
  assert.equal(numberText(NaN), "");
  assert.equal(numberText(0.1 + 0.2), "0.30000000000000004");
  assert.equal(numberText(-0), "0");
  assert.equal(numberText(1e-7), "1e-7");
  assert.equal(numberText(1.5e21), "1.5e+21");
  assert.equal(numberText(Infinity), "Infinity");
  assert.equal(numberText(-Infinity), "-Infinity");
  assert.equal(numberText(1234.5), "1234.5");
});

test("seconds text is exact decimal from whole ns", () => {
  assert.equal(secondsText(1_500_000_000, 0), "1.5");
  assert.equal(secondsText(100, 0), "0.0000001");
  assert.equal(secondsText(5_000_000_000, 5_000_000_000), "0");
  assert.equal(secondsText(1_000, 2_000), "-0.000001");
  // String(3 / 1e9) would give "3e-9"; the text is always plain decimal
  assert.equal(secondsText(3, 0), "0.000000003");
  assert.equal(secondsText(300_000_000_000_001, 0), "300000.000000001");
  assert.equal(secondsText(2 ** 53 - 1, 0), "9007199.254740991");
});

test("date and time text: ISO 8601, nine decimals, Z only for UTC, exact across second boundaries", () => {
  const ms = Date.UTC(2026, 11, 20, 13, 45, 1, 123);
  assert.equal(dateTimeText(456_789, { ms, utc: false }), "2026-12-20T13:45:01.123456789");
  assert.equal(dateTimeText(456_789, { ms, utc: true }), "2026-12-20T13:45:01.123456789Z");
  // 01.123000000 - 0.123456789 = 00.999543211
  assert.equal(dateTimeText(-123_456_789, { ms, utc: false }), "2026-12-20T13:45:00.999543211");
  // 24 h later crosses into the next day; 2028 is a leap year (29 Feb)
  assert.equal(dateTimeText(86_400e9, { ms, utc: false }), "2026-12-21T13:45:01.123000000");
  assert.equal(dateTimeText(0, { ms: Date.UTC(2028, 1, 28, 23, 59, 59, 999), utc: false }), "2028-02-28T23:59:59.999000000");
  assert.equal(dateTimeText(1_000_000, { ms: Date.UTC(2028, 1, 28, 23, 59, 59, 999), utc: false }), "2028-02-29T00:00:00.000000000");
  // a start time with a fraction of a ms (0.5 ms = 500000 ns)
  assert.equal(dateTimeText(1, { ms: 0.5, utc: true }), "1970-01-01T00:00:00.000500001Z");
});

test("CsvWriter streams in pieces, ends every record with CRLF, adds a BOM only when asked", () => {
  const pieces: Uint8Array[] = [];
  const w = new CsvWriter((b) => pieces.push(b), { chunkChars: 8 });
  w.record(["time [s]", "a,b"]);
  w.record(["0", ""]);
  w.record(["1.5", "-2"]);
  w.end();
  assert.ok(pieces.length > 1);
  const all = Buffer.concat(pieces).toString("utf8");
  assert.equal(all, 'time [s],"a,b"\r\n0,\r\n1.5,-2\r\n');
  assert.equal(w.records, 3);
  const withBom: Uint8Array[] = [];
  const b = new CsvWriter((x) => withBom.push(x), { bom: true });
  b.record(["°C"]);
  b.end();
  assert.deepEqual([...Buffer.concat(withBom)], [0xef, 0xbb, 0xbf, 0xc2, 0xb0, 0x43, 0x0d, 0x0a]);
});

test("CsvWriter refuses a record with a different number of fields (RFC 4180 rule 4)", () => {
  const w = new CsvWriter(() => {});
  w.record(["a", "b"]);
  assert.throws(() => w.record(["a"]));
});

test("date and time text: a start with a part below 1 ms is taken to the whole µs, no invented digits (E1)", () => {
  // A TRC start as fmt-trc.ts gives it; as a double this is 1766224573012.199951... ms.
  assert.equal(dateTimeText(0, { ms: 1766224573012.2, utc: false }), "2025-12-20T09:56:13.012200000");
  assert.equal(dateTimeText(0, { ms: 1766224573191.457, utc: false }), "2025-12-20T09:56:13.191457000");
  assert.equal(dateTimeText(5, { ms: 1766224573191.457, utc: false }), "2025-12-20T09:56:13.191457005");
  // A part that rounds up to a whole ms carries into the next ms.
  assert.equal(dateTimeText(0, { ms: 1766224573191.9999, utc: true }), "2025-12-20T09:56:13.192000000Z");
});
