import { test } from "node:test";
import assert from "node:assert/strict";
import { readCandump, parseCanText } from "./fmt-candump.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo, LogEvent } from "./frames.ts";

function run(chunks: string[]) {
  const out: unknown[] = [];
  let info: FileInfo | null = null;
  const r = readCandump({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => out.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: (e: LogEvent) => out.push({ event: e }),
    skipped: (kind, where, sample) => out.push({ skipped: kind, where, sample }),
  });
  for (const c of chunks) r.push(Uint8Array.from(c, (x) => x.charCodeAt(0)));
  r.end();
  return { out, info: info as FileInfo | null };
}

const TEXT = [
  "(1700000000.000001) can0 123#1122334455667788",
  "(1700000000.500000000) can1 12345678#AB.CD",
  "(1700000001.000000) can0 7A1#R",
  "(1700000001.000100) can0 7A1#R5",
  "(1700000001.000200) can0 123#1122334455667788_E T",
  "(1700000002.000000) can1 1ABCDE12##3.00.11.22.33.44.55.66.77.88.99.AA.BB R",
  "(1700000002.000100) can0 123##1",
  "(1700000003.000000) can0 20000080#0000000000000000",
  "(1700000003.000001) can0 45123#81:00:12345678#11223344",
  "# a comment",
  "",
  "(1700000004.000000) can0 123#112",
].join("\n") + "\n";

const same = (a: unknown, b: unknown) => assert.deepEqual(a, b);

test("candump: classic, extended, remote, FD, error, skipped lines", () => {
  const { out, info } = run([TEXT]);
  same(info, {
    format: "candump", version: "",
    start: { text: "Unix epoch + 1700000000 s", ms: 1700000000000, utc: true },
    resolutionNs: 1, notes: [["Channel 1", "can0"], ["Channel 2", "can1"]],
  });
  const d = (f: number[]) => f;
  same(out[0], { t: 1000, id: 0x123, ch: 1, flags: 0, dlc: 8, data: d([0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88]) });
  same(out[1], { t: 500000000, id: 0x12345678, ch: 2, flags: F_EXT, dlc: 2, data: [0xab, 0xcd] });
  same(out[2], { t: 1e9, id: 0x7a1, ch: 1, flags: F_RTR, dlc: 0, data: [] });
  same(out[3], { t: 1e9 + 100000, id: 0x7a1, ch: 1, flags: F_RTR, dlc: 5, data: [] });
  same(out[4], { t: 1e9 + 200000, id: 0x123, ch: 1, flags: F_TX | F_DIR_KNOWN, dlc: 14, data: [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88] });
  same(out[5], { t: 2e9, id: 0x1abcde12, ch: 2, flags: F_EXT | F_FD | F_BRS | F_ESI | F_DIR_KNOWN, dlc: 9, data: [0, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb] });
  same(out[6], { t: 2e9 + 100000, id: 0x123, ch: 1, flags: F_FD | F_BRS, dlc: 0, data: [] });
  same(out[7], { t: 3e9, id: 0, ch: 1, flags: F_ERR, dlc: 8, data: [0, 0, 0, 0, 0, 0, 0, 0] });
  const ev = (out[8] as { event: LogEvent }).event;
  same([ev.kind, ev.t, ev.ch, ev.fields], ["error", 3e9, 1, { id: "0x20000080", data: "00 00 00 00 00 00 00 00" }]);
  same(out[9], { skipped: "CAN XL frame", where: 9, sample: "(1700000003.000001) can0 45123#81:00:12345678#11223344" });
  same(out[10], { skipped: "time stamp not (seconds.fraction)", where: 10, sample: "# a comment" });
  same(out[11], { skipped: "bad data", where: 12, sample: "(1700000004.000000) can0 123#112" });
  assert.equal(out.length, 12);
});

test("candump: same result in one piece, byte by byte and split at every position", () => {
  const want = run([TEXT]);
  same(run([...TEXT]), want);
  for (let i = 0; i <= TEXT.length; i += 1) same(run([TEXT.slice(0, i), TEXT.slice(i)]), want);
});

test("candump: CRLF line ends and no final line break", () => {
  const { out } = run(["(1.000000) vcan0 001#8D00\r\n(2.000000) vcan0 002#"]);
  same(out, [
    // Relative (-tz) times are kept as written.
    { t: 1e9, id: 1, ch: 1, flags: 0, dlc: 2, data: [0x8d, 0] },
    { t: 2e9, id: 2, ch: 1, flags: 0, dlc: 0, data: [] },
  ]);
});

test("candump: parseCanText accepts and rejects as lib.c does", () => {
  same(parseCanText("123#R8_9"), { id: 0x123, flags: F_RTR, dlc: 9, data: [], error: false });
  same(parseCanText("123#R0"), { id: 0x123, flags: F_RTR, dlc: 0, data: [], error: false });
  same(parseCanText("123#11.2233.44556677.88"), { id: 0x123, flags: 0, dlc: 8, data: [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88], error: false });
  same(parseCanText("123##2112233"), { id: 0x123, flags: F_FD | F_ESI, dlc: 3, data: [0x11, 0x22, 0x33], error: false });
  assert.ok("skip" in parseCanText("123#R9"));          // remote length digit above 8
  assert.ok("skip" in parseCanText("123#1122334455667788_8")); // raw length code must be 9 to F
  assert.ok("skip" in parseCanText("123#112233445566778899")); // nine classic bytes
  assert.ok("skip" in parseCanText("123##1112233445566778899")); // 9 bytes is not a CAN FD length
  assert.ok("skip" in parseCanText("123#1"));              // odd digit count
  assert.ok("skip" in parseCanText("800#"));               // above 11 bits
  assert.ok("skip" in parseCanText("123##8"));             // flag bit not defined in can.h
  assert.ok("skip" in parseCanText("20000080#R"));         // error frames are never remote
  assert.ok("skip" in parseCanText("C0000001#"));          // 8 digits with the extended/remote bits set
});

test("candump: no frames still reports header info; 6-digit times give 1 us", () => {
  const e = run([""]);
  same(e.info?.start, null);
  const r = run(["(5.000100) can0 001#\n"]);
  assert.equal(r.info?.resolutionNs, 1000);
});

/** Reads the text whole, byte by byte and split in two at every position; all must give the same result. */
function readAll(text: string) {
  const want = run([text]);
  same(run([...text]), want);
  for (let i = 0; i <= text.length; i++) same(run([text.slice(0, i), text.slice(i)]), want);
  return want;
}

test("candump: only 6 or 9 fraction digits, as can-utils' own readers require", () => {
  const { out } = readAll("(1700000000.5) can0 123#\n(1700000000.0000001) can0 123#\n(1700000000.000000001) can0 123#\n");
  same(out, [
    { skipped: "time stamp fraction not 6 or 9 digits", where: 1, sample: "(1700000000.5) can0 123#" },
    { skipped: "time stamp fraction not 6 or 9 digits", where: 2, sample: "(1700000000.0000001) can0 123#" },
    { t: 1, id: 0x123, ch: 1, flags: 0, dlc: 0, data: [] },
  ]);
});

test("candump: a log made with -tz (seconds under 10 digits) counts from its first frame, with no calendar time", () => {
  const { out, info } = readAll("(000.000000) can0 123#11\n(001.500000000) can0 124#\n(1234.000001) can0 125#\n");
  same(info, {
    format: "candump", version: "", start: null, resolutionNs: 1,
    notes: [["Channel 1", "can0"], ["Time stamps", "times as written, counting from the first frame candump recorded; no calendar time in the file (its seconds have " +
      "fewer than 10 digits; candump writes 10 for times since the Unix epoch, candump.c:234-244, 264-283)"]],
  });
  same(out.map((o) => (o as { t: number }).t), [0, 1.5e9, 1234000001000]);
  // 10 digits, even at 1970 (a device whose clock was not set): a time since the epoch
  same(readAll("(0000000012.000001) can0 123#\n").info?.start, { text: "Unix epoch + 12 s", ms: 12000, utc: true });
});

test("candump: a -tz file whose first frame is not at 0 s keeps its times as written", () => {
  // Hand-typed: a piece cut from a longer -tz log. Its first frame is 13.2 s after candump started, not 0.2 s.
  const { out, info } = readAll("(013.200000) can0 123#11\n(014.000001) can0 124#\n");
  same(info?.start, null);
  same(out.map((o) => (o as { t: number }).t), [13.2e9, 14000001000]);
  // A file with epoch times still counts from the whole second of its first frame (start says which second).
  const e = readAll("(1700000013.200000) can0 123#11\n");
  same(e.out.map((o) => (o as { t: number }).t), [0.2e9]);
  same(e.info?.start, { text: "Unix epoch + 1700000013 s", ms: 1700000013000, utc: true });
});

test("candump: times beyond 2^53 ns from the first whole second are skipped and counted", () => {
  const { out } = readAll("(0000000012.000001) can0 123#\n(1700000000.000001) can0 123#\n(0009007211.254740) can0 124#\n");
  same(out, [
    { t: 1000, id: 0x123, ch: 1, flags: 0, dlc: 0, data: [] },
    { skipped: "time more than 104 days from the file's time zero", where: 2, sample: "(1700000000.000001) can0 123#" },
    { t: 9007199254740000, id: 0x124, ch: 1, flags: 0, dlc: 0, data: [] },
  ]);
});

test("candump: DROPCOUNT lines say frames are missing", () => {
  const { out } = readAll([
    "\u00ef\u00bb\u00bf(1700000000.000001) can0 123#",
    "DROPCOUNT: dropped 3 CAN frames on 'can0' socket (total drops 5)",
    "DROPCOUNT: dropped 1 CAN frame on 'can9' socket (total drops 1)",
  ].join("\n"));
  same(out, [
    { t: 1000, id: 0x123, ch: 1, flags: 0, dlc: 0, data: [] },
    { event: { t: null, ch: 1, kind: "other", text: "DROPCOUNT: dropped 3 CAN frames on 'can0' socket (total drops 5)", fields: { dropped: 3, total: 5, interface: "can0" } } },
    { event: { t: null, ch: null, kind: "other", text: "DROPCOUNT: dropped 1 CAN frame on 'can9' socket (total drops 1)", fields: { dropped: 1, total: 1, interface: "can9" } } },
  ]);
});

test("candump: the FDF flag bit 0x04 that current kernels write", () => {
  same(parseCanText("123##4"), { id: 0x123, flags: F_FD, dlc: 0, data: [], error: false });
  same(parseCanText("123##5AA"), { id: 0x123, flags: F_FD | F_BRS, dlc: 1, data: [0xaa], error: false });
  same(parseCanText("123##7AA"), { id: 0x123, flags: F_FD | F_BRS | F_ESI, dlc: 1, data: [0xaa], error: false });
  same(parseCanText("123##0" + "11".repeat(12)), { id: 0x123, flags: F_FD, dlc: 9, data: Array(12).fill(0x11), error: false });
  same(parseCanText("123#11."), { id: 0x123, flags: 0, dlc: 1, data: [0x11], error: false });
  same(parseCanText("123#1122334455667788."), { skip: "too many data bytes" });
  same(parseCanText("123#11_9"), { skip: "bad data" });
  same(parseCanText("123##"), { skip: "bad CAN FD flags" });
  same(parseCanText("12#"), { skip: "frame text not recognised" });
  same(parseCanText("12G#"), { skip: "bad identifier" });
});
