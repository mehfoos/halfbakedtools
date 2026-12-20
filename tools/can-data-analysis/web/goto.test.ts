import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRowNumber, parseSeconds, parseClock, lastAtOrBefore } from "./goto.ts";

const ok = <T>(r: T | { error: string }): T => { if (r && typeof r === "object" && "error" in r) throw new Error((r as { error: string }).error); return r as T; };
const err = (r: object): string => ("error" in r ? (r as { error: string }).error : "");

test("row numbers: from 1, commas and spaces allowed, out of range said", () => {
  assert.deepEqual(parseRowNumber("1", 10), { row: 0 });
  assert.deepEqual(parseRowNumber(" 1,234 ", 5000), { row: 1233 });
  assert.match(err(parseRowNumber("0", 10)), /out of range: this view has rows 1 to 10/);
  assert.match(err(parseRowNumber("11", 10)), /out of range/);
  assert.match(err(parseRowNumber("1.5", 10)), /not a row number/);
  assert.match(err(parseRowNumber("", 10)), /Type a row number/);
  assert.match(err(parseRowNumber("1", 0)), /no rows/);
});

test("seconds: a point for decimals, negative allowed, to the nanosecond", () => {
  assert.deepEqual(parseSeconds("12.5"), { ns: 12_500_000_000 });
  assert.deepEqual(parseSeconds("0.000001"), { ns: 1000 });
  assert.deepEqual(parseSeconds("-1"), { ns: -1e9 });
  assert.deepEqual(parseSeconds(".5"), { ns: 5e8 });
  assert.match(err(parseSeconds("12,5")), /use a point/);
  assert.match(err(parseSeconds("abc")), /not a number/);
  assert.match(err(parseSeconds("")), /Type a time/);
});

test("date and time: full form, to the nanosecond, on the log's clock", () => {
  // The log starts 2026-12-20 10:15:30.123 (wall clock held as if UTC).
  const zero = Date.UTC(2026, 11, 20, 10, 15, 30, 123);
  assert.deepEqual(parseClock("2026-12-20 10:15:30.123", zero, 0), { ns: 0 });
  assert.deepEqual(parseClock("2026-12-20 10:15:31.123456", zero, 0), { ns: 1_000_456_000 });
  assert.deepEqual(parseClock("2026-12-20T10:15:30.123000001", zero, 0), { ns: 1 });
  assert.deepEqual(parseClock("2026-12-20 10:15:30,5 UTC", zero, 0), { ns: 377_000_000 }, "comma for the point and UTC as the trace shows it");
  assert.deepEqual(parseClock("2026-12-20 10:16", zero, 0), { ns: 29_877_000_000 }, "seconds may be left out");
  assert.deepEqual(parseClock("2026-12-20 10:15:29", zero, 0), { ns: -1_123_000_000 }, "before the start gives a negative time (the page says it is out of range)");
  // A start with a fraction of a millisecond (BLF and TRC starts are to the ms or µs).
  const zf = Date.UTC(2026, 0, 1, 0, 0, 0, 0) + 0.25;
  assert.deepEqual(parseClock("2026-01-01 00:00:00.000250", zf, 0), { ns: 0 });
});

test("date and time: a time alone is on the log's date, or the next day past midnight", () => {
  const zero = Date.UTC(2026, 11, 20, 23, 59, 0);
  assert.deepEqual(parseClock("23:59:30", zero, 0), { ns: 30e9 });
  // The log lasts 2 minutes, past midnight: 00:00:30 is the next day.
  assert.deepEqual(parseClock("00:00:30", zero, 120e9), { ns: 90e9 });
  // A short log that does not reach midnight: 00:00:30 stays on the start's date (before the start).
  assert.ok(ok(parseClock("00:00:30", zero, 10e9)).ns < 0);
  assert.deepEqual(parseClock("23:59:00.5", zero, 0), { ns: 5e8 });
});

test("date and time: bad input says so", () => {
  const zero = Date.UTC(2026, 11, 20);
  assert.match(err(parseClock("2026-02-30 10:00:00", zero, 0)), /not a date/);
  assert.match(err(parseClock("2026-13-01 10:00:00", zero, 0)), /not a valid/);
  assert.match(err(parseClock("25:00:00", zero, 0)), /not a valid/);
  assert.match(err(parseClock("10:00:00.1234567890", zero, 0)), /At most 9 digits/);
  assert.match(err(parseClock("yesterday", zero, 0)), /not a date and time/);
  assert.match(err(parseClock("", zero, 0)), /Type a date and time/);
});

test("lastAtOrBefore: the last row at or before a time", () => {
  const t = [0, 10, 10, 20, 30];
  const at = (r: number) => t[r];
  assert.equal(lastAtOrBefore(5, at, -1), -1, "before the first row");
  assert.equal(lastAtOrBefore(5, at, 0), 0);
  assert.equal(lastAtOrBefore(5, at, 5), 0);
  assert.equal(lastAtOrBefore(5, at, 10), 2, "the last of equal times");
  assert.equal(lastAtOrBefore(5, at, 29), 3);
  assert.equal(lastAtOrBefore(5, at, 99), 4, "after the last row: the last row");
  assert.equal(lastAtOrBefore(0, at, 5), -1);
  // Out of time order: the row before the first one later than t.
  const u = [0, 10, 5, 20, 7];
  const au = (r: number) => u[r];
  assert.equal(lastAtOrBefore(5, au, 8, false), 0);
  assert.equal(lastAtOrBefore(5, au, 15, false), 2);
  assert.equal(lastAtOrBefore(5, au, 99, false), 4);
  assert.equal(lastAtOrBefore(5, au, -1, false), -1);
  // Sorted and unsorted agree on rows in time order.
  for (const x of [-1, 0, 5, 10, 15, 30, 31]) assert.equal(lastAtOrBefore(5, at, x, false), lastAtOrBefore(5, at, x), String(x));
});
