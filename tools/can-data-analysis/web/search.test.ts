import { test } from "node:test";
import assert from "node:assert/strict";
import { compileSearch, bytesMatch, dataNibbles, hexDigits, scopesText, searchRange, DEFAULT_SCOPES, SCOPES } from "./search.ts";
import type { CompiledSearch, Scope, SearchSpec } from "./search.ts";

const all = (on: boolean) => Object.fromEntries(SCOPES.map((s) => [s, on])) as Record<Scope, boolean>;
const only = (...s: Scope[]) => ({ ...all(false), ...Object.fromEntries(s.map((x) => [x, true])) });
function c(query: string, over: Partial<SearchSpec> = {}): CompiledSearch {
  const r = compileSearch({ query, scopes: all(true), matchCase: false, wholeWord: false, ...over });
  if (typeof r === "string") throw new Error(r);
  return r;
}
const bytes = (hex: string) => new Uint8Array(hex.split(" ").filter(Boolean).map((b) => parseInt(b, 16)));

test("data bytes: spaces in the query are optional, and a match may run across bytes", () => {
  const d = bytes("01 DE AD BE EF");
  for (const q of ["DE AD", "dead", "de ad", "DEAD", "ADBE", "ad be ef", "01DEADBEEF", "EF"]) assert.equal(c(q).bytes(d), true, q);
  // A match starts at the start of a byte: "EA" sits across D-E and A-D, not on a byte.
  for (const q of ["EA", "1D", "DB", "EF00"]) assert.equal(c(q).bytes(d), false, q);
  // An odd number of digits matches the first digit of the last byte.
  assert.equal(c("DEA").bytes(d), true);
  assert.equal(c("DEB").bytes(d), false);
  // Only the frame's own bytes: len cuts the array.
  assert.equal(c("BE EF").bytes(d, 4), false);
  assert.equal(c("BE").bytes(d, 4), true);
  // No data, no match.
  assert.equal(c("00").bytes(new Uint8Array(0)), false);
});

test("data bytes with whole word: the match must cover whole bytes", () => {
  const d = bytes("01 DE AD");
  assert.equal(c("DE AD", { wholeWord: true }).bytes(d), true);
  assert.equal(c("DEA", { wholeWord: true }).bytes(d), false);
  assert.equal(c("dead", { wholeWord: true }).bytes(d), true);
});

test("dataNibbles and hexDigits: what counts as hexadecimal", () => {
  assert.deepEqual(dataNibbles("De a"), [13, 14, 10]);
  assert.equal(dataNibbles("0x12"), null, "data: 0x is not taken out (x is not a hex digit)");
  assert.equal(dataNibbles("GG"), null);
  assert.equal(hexDigits("0x18feF100"), "18FEF100");
  assert.equal(hexDigits(" 1 23 "), "123");
  assert.equal(hexDigits("speed"), null);
});

test("identifiers: hex digits as shown, any case; whole word compares the value", () => {
  assert.equal(c("fef1").hex("18FEF100"), true);
  assert.equal(c("0x18FEF1").hex("18FEF100"), true);
  assert.equal(c("123").hex("123"), true);
  assert.equal(c("23").hex("123"), true);
  assert.equal(c("23", { wholeWord: true }).hex("123"), false);
  assert.equal(c("0123", { wholeWord: true }).hex("123"), true, "leading zeros do not matter with whole word");
  assert.equal(c("18FEF100", { wholeWord: true }).hex("18FEF100"), true);
  // Hex scopes ignore match case.
  assert.equal(c("fef1", { matchCase: true }).hex("18FEF100"), true);
});

test("text: any case by default, match case and whole word when asked", () => {
  assert.equal(c("speed").text("MadeUpSpeed"), true);
  assert.equal(c("speed", { matchCase: true }).text("MadeUpSpeed"), false);
  assert.equal(c("Speed", { matchCase: true }).text("MadeUpSpeed"), true);
  assert.equal(c("speed", { wholeWord: true }).text("MadeUpSpeed"), false);
  assert.equal(c("speed", { wholeWord: true }).text("Engine speed (rpm)"), true);
  assert.equal(c("speed", { wholeWord: true }).text("db.Speed"), true, "a dot is not a word character");
  assert.equal(c("speed", { wholeWord: true }).text("Speed_2"), false, "_ is a word character");
  assert.equal(c("speed", { wholeWord: true }).text("speedo speed"), true, "a later whole-word match is found");
  assert.equal(c("Grüße", { wholeWord: true }).text("xGrüße"), false, "letters beyond ASCII count as word characters");
});

test("values: shown text; whole word means the whole value", () => {
  assert.equal(c("12").value("12.5"), true);
  assert.equal(c("12", { wholeWord: true }).value("12.5"), false);
  assert.equal(c("12.5", { wholeWord: true }).value("12.5"), true);
  assert.equal(c("na", { wholeWord: true }).value("NA"), true, "a missing value is shown and found as NA");
  assert.equal(c("NA", { matchCase: true }).value("NA"), true);
});

test("scopes: the query decides which can match; at least one must be possible", () => {
  // "speed" is not hex: identifiers and data drop out, the rest stay.
  const r = c("speed");
  assert.equal(r.scopes.id, false);
  assert.equal(r.scopes.data, false);
  assert.equal(r.scopes.sig, true);
  assert.equal(r.isHex, false);
  assert.equal(r.hex("5BEED"), false, "a non-hex query never matches a number");
  assert.equal(r.bytes(bytes("5E ED")), false);
  // "0x12" is hex for identifiers, not for data.
  const x = c("0x12");
  assert.equal(x.scopes.id, true);
  assert.equal(x.scopes.data, false);
  assert.match(compileSearch({ query: "speed", scopes: only("id", "data"), matchCase: false, wholeWord: false }) as string, /not hexadecimal/);
  assert.match(compileSearch({ query: "12", scopes: all(false), matchCase: false, wholeWord: false }) as string, /Tick at least one/);
  assert.match(compileSearch({ query: "   ", scopes: all(true), matchCase: false, wholeWord: false }) as string, /Type what to find/);
  // Decoding only when signal names or values are ticked.
  assert.equal(c("12", { scopes: only("id", "data", "msg") }).needDecode, false);
  assert.equal(c("12", { scopes: only("sig") }).needDecode, true);
  assert.equal(c("12", { scopes: only("val") }).needDecode, true);
  assert.equal(DEFAULT_SCOPES.val, false);
});

test("scopesText and searchRange", () => {
  assert.equal(scopesText(all(true)), "everywhere");
  assert.equal(scopesText(only("id")), "identifiers");
  assert.equal(scopesText(only("id", "data", "sig")), "identifiers, data bytes and signal names");
  assert.equal(scopesText(all(false)), "nothing ticked");
  assert.deepEqual(searchRange(10, 3, 1), { start: 4, count: 6 });
  assert.deepEqual(searchRange(10, 3, -1), { start: 2, count: 3 });
  assert.deepEqual(searchRange(10, -1, 1), { start: 0, count: 10 }, "from -1: the whole view, from the first row");
  assert.deepEqual(searchRange(10, 10, -1), { start: 9, count: 10 }, "from n: the whole view, from the last row");
  assert.deepEqual(searchRange(10, 9, 1).count, 0, "nothing after the last row");
  assert.deepEqual(searchRange(10, 0, -1).count, 0, "nothing before the first row");
});

test("bytesMatch: direct", () => {
  assert.equal(bytesMatch([0xd, 0xe], [0xde], 1, true), true);
  assert.equal(bytesMatch([], [0xde], 1, false), false);
});
