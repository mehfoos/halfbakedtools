import { test } from "node:test";
import assert from "node:assert/strict";
import { detectFormat } from "./detect.ts";

const b = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

test("detect: BLF magic", () => {
  assert.equal(detectFormat(b("LOGG\x90\x00\x00\x00"), "x.bin"), "blf");
  assert.equal(detectFormat(b("LOG"), "x.blf"), null);
});

test("detect: TRC with and without a file version line", () => {
  assert.equal(detectFormat(b(";$FILEVERSION=2.1\n;$STARTTIME=43008.9\n;$COLUMNS=N,O,T,B,I,d,R,L,D\n;\n"), "a"), "trc");
  assert.equal(detectFormat(b(";##########\r\n;   C:\\x.trc\r\n;\r\n;    Start time: 18.12.2021 14:28:07.062\r\n"), "a"), "trc");
  assert.equal(detectFormat(b("\n;$FILEVERSION=1.1\n"), "a.txt"), "trc");
});

test("detect: ASC", () => {
  assert.equal(detectFormat(b("date Sam Sep 30 15:06:13.191 2017\nbase hex  timestamps absolute\ninternal events logged\n// version 9.0.0\n"), "a"), "asc");
  assert.equal(detectFormat(b("Begin TriggerBlock Thu Apr 28 10:44:52.480 am 2022\n"), "a"), "asc");
  assert.equal(detectFormat(b("base dec  timestamps relative\n"), "a"), "asc");
});

test("detect: candump", () => {
  assert.equal(detectFormat(b("(1700000000.000001) can0 123#1122\n(1700000000.000002) can0 12345678#R\n"), "a"), "candump");
  assert.equal(detectFormat(b("(1700000000.000001) can0 123##1AA"), "a.txt"), "candump");
  // head cut in the middle of a line: that line is not judged
  assert.equal(detectFormat(b("(1.000000) can0 123#11\n(2.000000) ca".padEnd(4096, " ")), "a"), "candump");
});

test("detect: extension is only a tie-break, and unsure gives null", () => {
  assert.equal(detectFormat(b("date Sam Sep 30 15:06:13.191 2017\n"), "x.asc"), "asc");
  assert.equal(detectFormat(b("date Sam Sep 30 15:06:13.191 2017\n"), "x.trc"), null);
  assert.equal(detectFormat(b("// just a comment\n"), "x.asc"), "asc");
  assert.equal(detectFormat(b("// just a comment\n"), "x.log"), null);
  assert.equal(detectFormat(b(";comment\nBegin Triggerblock x\n"), "x.asc"), "asc");
  assert.equal(detectFormat(b(";comment\nBegin Triggerblock x\n"), "x.log"), null);
  assert.equal(detectFormat(b("hello\n"), "x.blf"), null);
  assert.equal(detectFormat(b(""), "x.asc"), null);
  assert.equal(detectFormat(b("a,b,c\n1,2,3\n"), "x.csv"), null);
  assert.equal(detectFormat(Uint8Array.from([0x1f, 0x8b, 8, 0, 0]), "x.asc.gz"), null);
});
