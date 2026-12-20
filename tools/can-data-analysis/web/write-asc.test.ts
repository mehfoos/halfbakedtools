import { test } from "node:test";
import assert from "node:assert/strict";
import { writeAll } from "./writers.ts";
import type { WriteFrame } from "./writers.ts";
import { ascDateText } from "./write-asc.ts";
import { readAsc } from "./fmt-asc.ts";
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
  const r = readAsc({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => frames.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: () => {},
    skipped: (k) => skipped.push(k),
  });
  r.push(b);
  r.end();
  return { frames, skipped, info: info as FileInfo | null };
}

const START = { text: "Sun Dec 20 10:06:13.191 2026", ms: Date.UTC(2026, 11, 20, 10, 6, 13, 191), utc: false };

test("ASC: the file as written, line by line", () => {
  const frames = [
    fr(2_501_000_000, 0xc8, 2, TX, 8, [9, 8, 7, 6, 5, 4, 3, 2]),
    fr(17_876_708_000, 0x1c4d80a7, 1, F_EXT | RX, 2, [0x05, 0x0c]),
    fr(18_000_000_000, 0x100, 3, RX | F_RTR, 8, []),
    fr(18_100_000_000, 0x101, 3, TX | F_RTR, -1, []),
    fr(30_005_021_000, 0x300, 1, RX | F_FD | F_BRS, 9, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    fr(30_005_041_000, 0x1c4d80a7, 2, F_EXT | TX | F_FD | F_ESI, 0, []),
    fr(31_000_000_000, 0, 1, F_ERR, -1, []),
    fr(1_234_567_891_000, 0x7ff, 4, RX, 0, []),
  ];
  const { bytes, report } = writeAll("asc", frames, { start: START });
  assert.equal(text(bytes), [
    "date Sun Dec 20 10:06:13.191 2026",
    "base hex  timestamps absolute",
    "no internal events logged",
    "Begin Triggerblock Sun Dec 20 10:06:13.191 2026",
    "   0.000000 Start of measurement",
    "   2.501000 2  C8              Tx   d 8 09 08 07 06 05 04 03 02",
    "  17.876708 1  1C4D80A7x       Rx   d 2 05 0C",
    "  18.000000 3  100             Rx   r 8",
    "  18.100000 3  101             Tx   r",
    "  30.005021 CANFD   1 Rx        300                                   1 0 9 12 01 02 03 04 05 06 07 08 09 0A 0B 0C" +
      "        0    0     3000        0        0        0        0        0",
    "  30.005041 CANFD   2 Tx   1C4D80A7x                                   0 1 0  0        0    0     5000        0" +
      "        0        0        0        0",
    "  31.000000 1  ErrorFrame",
    "1234.567891 4  7FF             Rx   d 0",
    "End TriggerBlock",
    "",
  ].join("\n"));
  assert.deepEqual(report, { written: 8, notWritten: {}, changed: {}, notes: [] });
  const back = read(bytes);
  assert.deepEqual(back.skipped, []);
  assert.deepEqual(back.info!.start, { text: START.text, ms: START.ms, utc: false });
  assert.deepEqual(back.frames, frames.map((f) => ({ t: f.t, id: f.id, ch: f.ch, flags: f.flags, dlc: f.dlc, data: Array.from(f.data) })));
});

test("ASC: no start time: no date line, a trigger block with no date, no start read back", () => {
  const { bytes } = writeAll("asc", [fr(1000, 1, 1, RX, 1, [1])], { start: null });
  assert.equal(text(bytes), "base hex  timestamps absolute\nno internal events logged\nBegin Triggerblock\n" +
    "   0.000000 Start of measurement\n   0.000001 1  1               Rx   d 1 01\nEnd TriggerBlock\n");
  const back = read(bytes);
  assert.equal(back.info!.start, null);
  assert.deepEqual(back.skipped, []);
});

test("ASC: Classical CAN length code 9 to 15 with 8 bytes is written as given", () => {
  const f = fr(0, 0x123, 1, RX, 13, [1, 2, 3, 4, 5, 6, 7, 8]);
  const { bytes } = writeAll("asc", [f], { start: null });
  assert.match(text(bytes), /\n {3}0\.000000 1 {2}123 {13}Rx {3}d d 01 02 03 04 05 06 07 08\n/);
  assert.deepEqual(read(bytes).frames, [{ t: 0, id: 0x123, ch: 1, flags: RX, dlc: 13, data: [1, 2, 3, 4, 5, 6, 7, 8] }]);
});

test("ASC: what is changed or left out is counted", () => {
  const frames = [
    fr(1_999, 1, 1, 0, 1, [1]),                       // time cut to 1 µs, direction not known
    fr(5_000, 1, 0, RX, 1, [1]),                       // channel 0
    fr(6_000, 0x55, 2, F_ERR | TX, 2, [1, 2]),         // error frame with details
  ];
  const { bytes, report } = writeAll("asc", frames, { start: null });
  assert.deepEqual(report, {
    written: 2,
    notWritten: { "channel 0 (ASC numbers channels from 1)": 1 },
    changed: {
      "time cut to the whole µs": 1, "direction not known: written as Rx": 1,
      "error frame written without its identifier, length code, data or direction": 1,
    },
    notes: [],
  });
  assert.deepEqual(read(bytes).frames, [
    { t: 1000, id: 1, ch: 1, flags: RX, dlc: 1, data: [1] },
    { t: 6000, id: 0, ch: 2, flags: F_ERR, dlc: -1, data: [] },
  ]);
});

test("ASC: a start with no readable value is noted and not written", () => {
  const { bytes, report } = writeAll("asc", [], { start: { text: "sometime", ms: null, utc: false } });
  assert.deepEqual(report.notes, ['Start time not written: "sometime" has no readable value']);
  assert.doesNotMatch(text(bytes), /^date/);
});

test("ASC: dates: English names, two-digit day, three-digit milliseconds", () => {
  assert.equal(ascDateText(Date.UTC(2017, 8, 30, 15, 6, 13, 191)), "Sat Sep 30 15:06:13.191 2017");
  assert.equal(ascDateText(Date.UTC(2027, 0, 4, 0, 0, 0, 5)), "Mon Jan 04 00:00:00.005 2027");
});
