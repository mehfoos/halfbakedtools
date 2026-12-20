import { test } from "node:test";
import assert from "node:assert/strict";
import { writeAll, WHY } from "./writers.ts";
import type { WriteFrame } from "./writers.ts";
import { startTimeText } from "./write-trc.ts";
import { readTrc, startTime } from "./fmt-trc.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo } from "./frames.ts";

const RX = F_DIR_KNOWN, TX = F_DIR_KNOWN | F_TX;
const text = (b: Uint8Array) => new TextDecoder().decode(b);
const fr = (t: number, id: number, ch: number, flags: number, dlc: number, data: number[]): WriteFrame =>
  ({ t, id, ch, flags, dlc, data: Uint8Array.from(data), len: data.length });

function read(b: Uint8Array) {
  const frames: unknown[] = [];
  const skipped: string[] = [];
  let info: FileInfo | null = null;
  const r = readTrc({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => frames.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: () => {},
    skipped: (k) => skipped.push(k),
  });
  r.push(b);
  r.end();
  return { frames, skipped, info: info as FileInfo | null };
}

// 7 May 2015 11:09:27.047, the start time of the specification's 2.1 example (p.16).
const START = { text: "x", ms: Date.UTC(2015, 4, 7, 11, 9, 27, 47), utc: false };

test("TRC: the file as written, row by row, CR LF line ends", () => {
  const frames = [
    fr(1_059_900_000, 0x300, 1, RX, 7, [0, 0, 0, 0, 4, 0, 0]),
    fr(1_298_945_000, 0x400, 1, TX, 2, [0, 0]),
    fr(1_334_416_001, 0x500, 2, TX | F_FD, 9, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    fr(1_335_156_000, 0x18efc034, 1, TX | F_EXT, 8, [1, 2, 3, 4, 5, 6, 7, 8]),
    fr(1_336_543_000, 0x100, 16, RX | F_RTR, 3, []),
    fr(1_400_000_000, 0x1, 3, RX | F_FD | F_BRS, 0, []),
    fr(1_400_001_000, 0x2, 3, RX | F_FD | F_ESI, 1, [0xff]),
    fr(1_400_002_000, 0x1fffffff, 3, RX | F_EXT | F_FD | F_BRS | F_ESI, 1, [0xab]),
  ];
  const { bytes, report } = writeAll("trc", frames, { start: START });
  assert.equal(text(bytes), [
    ";$FILEVERSION=2.1",
    ";$STARTTIME=42131.464896377315",
    ";$COLUMNS=N,O,T,B,I,d,R,L,D",
    ";",
    ";   Start time: 2015-05-07 11:09:27.047 (no time zone)",
    ";   Written by the CAN data analysis tool of halfbakedtools.com",
    ";---+-- ------+------ +- +- --+----- +- +- +--- +- -- -- -- -- -- -- --",
    "      1      1059.900 DT  1     0300 Rx - 7    00 00 00 00 04 00 00",
    "      2      1298.945 DT  1     0400 Tx - 2    00 00",
    "      3      1334.416 FD  2     0500 Tx - 9    01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "      4      1335.156 DT  1 18EFC034 Tx - 8    01 02 03 04 05 06 07 08",
    "      5      1336.543 RR 16     0100 Rx - 3",
    "      6      1400.000 FB  3     0001 Rx - 0",
    "      7      1400.001 FE  3     0002 Rx - 1    FF",
    "      8      1400.002 BI  3 1FFFFFFF Rx - 1    AB",
    "",
  ].join("\r\n"));
  assert.deepEqual(report, { written: 8, notWritten: {}, changed: { "time cut to the whole µs": 1 }, notes: [] });
  const back = read(bytes);
  assert.deepEqual(back.skipped, []);
  assert.equal(back.info!.start!.ms, START.ms);
  assert.equal(back.info!.version, "2.1");
  assert.equal(back.info!.resolutionNs, 1000);
  assert.deepEqual(back.frames, frames.map((f) => ({
    t: Math.floor(f.t / 1000) * 1000, id: f.id, ch: f.ch, flags: f.flags, dlc: f.dlc, data: Array.from(f.data),
  })));
});

test("TRC: $STARTTIME has 12 decimals and is read back to the exact millisecond", () => {
  assert.equal(startTimeText(0), "25569.000000000000");
  assert.equal(startTimeText(Date.UTC(1899, 11, 31)), "1.000000000000");
  assert.equal(startTimeText(Date.UTC(1970, 0, 1, 12)), "25569.500000000000");
  for (const ms of [0, 1, 999, 86_399_999, START.ms, Date.UTC(2026, 11, 20, 23, 59, 59, 999), Date.UTC(9999, 11, 31, 23, 59, 59, 999)]) {
    assert.equal(startTime(startTimeText(ms))!.ms, ms, `ms ${ms}`);
  }
});

test("TRC: no start time: no $STARTTIME line, no start read back", () => {
  const { bytes } = writeAll("trc", [fr(0, 1, 1, RX, 0, [])], { start: null });
  assert.doesNotMatch(text(bytes), /STARTTIME|Start time/);
  const back = read(bytes);
  assert.equal(back.info!.start, null);
  assert.equal(back.frames.length, 1);
});

test("TRC: what is changed or left out is counted", () => {
  const frames = [
    fr(0, 0x10, 1, RX, 12, [1, 2, 3, 4, 5, 6, 7, 8]),  // length code 12 written as 8
    fr(1000, 0x11, 1, RX | F_RTR, 15, []),             // remote, length code 15 written as 8
    fr(2000, 0x12, 1, 0, 0, []),                       // direction not known
    fr(3000, 0, 1, F_ERR, -1, []),                     // error frame
    fr(4000, 0x13, 17, RX, 0, []),                     // bus 17
    fr(5000, 0x14, 0, RX, 0, []),                      // bus 0
    fr(6000, 0x15, 1, RX | F_RTR, -1, []),             // remote with no length code
  ];
  const { bytes, report } = writeAll("trc", frames, { start: null });
  assert.deepEqual(report, {
    written: 3,
    notWritten: { [WHY.errorFrame]: 1, "channel not 1 to 16 (TRC bus numbers)": 2, [WHY.remoteNoDlc]: 1 },
    changed: { "Classical CAN length code 9 to 15 written as 8": 2, "direction not known: written as Rx": 1 },
    notes: [],
  });
  assert.deepEqual(read(bytes).frames, [
    { t: 0, id: 0x10, ch: 1, flags: RX, dlc: 8, data: [1, 2, 3, 4, 5, 6, 7, 8] },
    { t: 1000, id: 0x11, ch: 1, flags: RX | F_RTR, dlc: 8, data: [] },
    { t: 2000, id: 0x12, ch: 1, flags: RX, dlc: 0, data: [] },
  ]);
});

test("TRC: a start before 1900 is not written, and noted", () => {
  const { bytes, report } = writeAll("trc", [], { start: { text: "old", ms: Date.UTC(1899, 0, 1), utc: false } });
  assert.deepEqual(report.notes, ["Start time not written: the year 1899 is outside what this format holds"]);
  assert.doesNotMatch(text(bytes), /STARTTIME/);
});
