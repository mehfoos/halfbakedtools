import { test } from "node:test";
import assert from "node:assert/strict";
import { writeAll, WHY, WRITERS } from "./writers.ts";
import type { WriteFrame } from "./writers.ts";
import { readCandump } from "./fmt-candump.ts";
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
  const r = readCandump({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => frames.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: () => {},
    skipped: (k) => skipped.push(k),
  });
  r.push(b);
  r.end();
  return { frames, skipped, info: info as FileInfo | null };
}

const UTC = { text: "Unix epoch + 1700000000 s", ms: 1_700_000_000_000, utc: true };

test("candump: lines as written, seconds since the epoch when the start is UTC", () => {
  const frames = [
    fr(1_000, 0x123, 1, 0, 8, [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88]),
    fr(500_000_000, 0x12345678, 2, F_EXT | RX, 2, [0xab, 0xcd]),
    fr(1_000_000_000, 0x7a1, 1, F_RTR, 0, []),
    fr(1_000_100_000, 0x7a1, 1, F_RTR | TX, 5, []),
    fr(1_000_150_000, 0x7a2, 1, F_RTR, 11, []),
    fr(1_000_200_000, 0x123, 1, TX, 14, [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88]),
    fr(2_000_000_000, 0x1abcde12, 2, F_EXT | F_FD | F_BRS | F_ESI | RX, 9, [0, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb]),
    fr(2_000_100_000, 0x123, 1, F_FD, 0, []),
    fr(2_000_200_000, 0x124, 1, F_FD | F_BRS, 1, [0x01]),
    fr(2_000_300_000, 0x125, 1, F_FD | F_ESI, 0, []),
    fr(3_000_000_000, 0x000, 1, 0, 0, []),
  ];
  const { bytes, report } = writeAll("candump", frames, { start: UTC });
  assert.equal(text(bytes), [
    "(1700000000.000001) can0 123#1122334455667788",
    "(1700000000.500000) can1 12345678#ABCD R",
    "(1700000001.000000) can0 7A1#R",
    "(1700000001.000100) can0 7A1#R5 T",
    "(1700000001.000150) can0 7A2#R8_B",
    "(1700000001.000200) can0 123#1122334455667788_E T",
    "(1700000002.000000) can1 1ABCDE12##700112233445566778899AABB R",
    "(1700000002.000100) can0 123##4",
    "(1700000002.000200) can0 124##501",
    "(1700000002.000300) can0 125##6",
    "(1700000003.000000) can0 000#",
    "",
  ].join("\n"));
  assert.deepEqual(report, { written: 11, notWritten: {}, changed: {}, notes: [] });
  const back = read(bytes);
  assert.deepEqual(back.skipped, []);
  assert.deepEqual(back.info!.start, UTC);
  assert.deepEqual(back.frames, frames.map((f) => ({ t: f.t, id: f.id, ch: f.ch, flags: f.flags, dlc: f.dlc, data: Array.from(f.data) })));
});

test("candump: with no UTC start, times count from the first frame written, as candump -tz writes them", () => {
  const frames = [fr(2_500_000_000, 1, 1, RX, 1, [1]), fr(14_845_678_999, 2, 1, RX, 0, []), fr(2_000_000_000, 3, 1, RX, 0, [])];
  const local = { text: "2026-12-20 10:00:00.000", ms: Date.UTC(2026, 11, 20, 10), utc: false };
  const { bytes, report } = writeAll("candump", frames, { start: local });
  assert.equal(text(bytes), "(000.000000) can0 001#01 R\n(012.345678) can0 002# R\n");
  assert.deepEqual(report.changed, { "time cut to the whole µs": 1 });
  assert.deepEqual(report.notWritten, { "time before the first frame written (candump -tz counts from it)": 1 });
  assert.deepEqual(report.notes, [
    "Start time not written (candump holds only times since the Unix epoch in UTC): 2026-12-20 10:00:00.000",
    "Times count from the first frame written, as candump -tz writes them; that frame is at 2.5 s from the source's time zero",
  ]);
  const back = read(bytes);
  assert.equal(back.info!.start, null);
  assert.deepEqual(back.frames.map((f) => (f as { t: number }).t), [0, 12_345_678_000]);
});

test("candump: a UTC start with a part below 1 s is kept exactly", () => {
  const start = { text: "x", ms: 1_700_000_000_250.5, utc: true };
  const { bytes } = writeAll("candump", [fr(1_000, 1, 1, RX, 0, [])], { start });
  assert.equal(text(bytes), "(1700000000.250501) can0 001# R\n");
});

test("candump: interface names given by the caller, right-aligned; bad names refused", () => {
  const frames = [fr(0, 1, 1, RX, 0, []), fr(1000, 2, 2, RX, 0, []), fr(2000, 3, 3, RX, 0, [])];
  const { bytes } = writeAll("candump", frames, { start: null, channelNames: { 1: "vcan0", 2: "can_long1" } });
  assert.equal(text(bytes), "(000.000000)     vcan0 001# R\n(000.000001) can_long1 002# R\n(000.000002)      can2 003# R\n");
  const back = read(bytes);
  assert.deepEqual(back.info!.notes.slice(0, 3), [["Channel 1", "vcan0"], ["Channel 2", "can_long1"], ["Channel 3", "can2"]]);
  assert.throws(() => WRITERS.candump.create({ start: null, channelNames: { 1: "can 0" } }), /not printable ASCII/);
  assert.throws(() => WRITERS.candump.create({ start: null, channelNames: { 1: "cän0" } }), /not printable ASCII/);
});

test("candump: error frames, remote frames with no length code and channel 0 with no name are counted, not written", () => {
  const frames = [
    fr(0, 0, 1, F_ERR, 8, [0, 0, 0, 0, 0, 0, 0, 0]),
    fr(0, 5, 1, F_RTR | RX, -1, []),
    fr(0, 6, 0, RX, 0, []),
  ];
  const { bytes, report } = writeAll("candump", frames, { start: null });
  assert.equal(text(bytes), "");
  assert.deepEqual(report.notWritten, { [WHY.errorFrame]: 1, [WHY.remoteNoDlc]: 1, "channel 0 with no interface name given": 1 });
  const named = writeAll("candump", [frames[2]], { start: null, channelNames: { 0: "can9" } });
  assert.equal(text(named.bytes), "(000.000000) can9 006# R\n");
});

test("candump: a channel with no name whose default name is given to another channel is counted, not joined to it (W1)", () => {
  const frames = [fr(0, 1, 1, RX, 0, []), fr(1000, 3, 3, RX, 0, [])];
  const { bytes, report } = writeAll("candump", frames, { start: null, channelNames: { 3: "can0" } });
  assert.equal(text(bytes), "(000.000000) can0 003# R\n");
  assert.equal(report.written, 1);
  assert.deepEqual(report.notWritten, { "no interface name given and the default name (can + channel - 1) is the name given to another channel": 1 });
  assert.throws(() => WRITERS.candump.create({ start: null, channelNames: { 1: "vcan0", 2: "vcan0" } }), /given to channels 1 and 2/);
});

test("candump: with candumpNs, 9 fraction digits as candump -N writes them, nothing cut; default 6 digits, cut counted (W2)", () => {
  const frames = [fr(1_234_567_891, 1, 1, RX, 0, []), fr(2_000_000_000, 2, 1, RX, 0, [])];
  const us = writeAll("candump", frames, { start: UTC });
  assert.equal(text(us.bytes), "(1700000001.234567) can0 001# R\n(1700000002.000000) can0 002# R\n");
  assert.deepEqual(us.report.changed, { "time cut to the whole µs": 1 });
  const ns = writeAll("candump", frames, { start: UTC, candumpNs: true });
  assert.equal(text(ns.bytes), "(1700000001.234567891) can0 001# R\n(1700000002.000000000) can0 002# R\n");
  assert.deepEqual(ns.report.changed, {});
  const back = read(ns.bytes);
  // The reader counts from the first frame's whole second (1700000001 s): every ns digit is back.
  assert.deepEqual(back.frames.map((f) => (f as { t: number }).t), [234_567_891, 1_000_000_000]);
  const tz = writeAll("candump", frames, { start: null, candumpNs: true });
  assert.equal(text(tz.bytes), "(000.000000000) can0 001# R\n(000.765432109) can0 002# R\n");
});
