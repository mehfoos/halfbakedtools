import { test } from "node:test";
import assert from "node:assert/strict";
import { WRITERS, writeAll, prepare, splitStart, secUs, Tally, WHY } from "./writers.ts";
import type { WriteFrame, WriteOptions } from "./writers.ts";
import { readAsc } from "./fmt-asc.ts";
import { readTrc } from "./fmt-trc.ts";
import { readBlf } from "./fmt-blf.ts";
import { readCandump } from "./fmt-candump.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN, DLC_TO_LEN } from "./frames.ts";
import type { FileInfo, FormatId, ReaderFactory } from "./frames.ts";

const READERS: Record<FormatId, ReaderFactory> = { asc: readAsc, trc: readTrc, blf: readBlf, candump: readCandump };

interface Got { t: number; id: number; ch: number; flags: number; dlc: number; data: number[] }

/** Reads bytes back with the tool's own reader. */
function readBack(format: FormatId, bytes: Uint8Array) {
  const frames: Got[] = [];
  const skipped: string[] = [];
  let info: FileInfo | null = null;
  const r = READERS[format]({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => frames.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: () => {},
    skipped: (kind, where, sample) => skipped.push(`${kind} @${where}: ${sample}`),
  });
  r.push(bytes);
  r.end();
  return { frames, skipped, info: info as FileInfo | null };
}

const bytes = (n: number, seed: number) => Uint8Array.from({ length: n }, (_, i) => (i * 37 + seed * 11 + 5) & 255);
const RX = F_DIR_KNOWN, TX = F_DIR_KNOWN | F_TX;

/**
 * Hand-made frames (all times whole µs, channels 1 to 16): 11- and 29-bit identifiers including the extremes, data
 * frames of 0 to 8 bytes, a Classical CAN length code of 9 to 15, remote frames, CAN FD of every length with each BRS
 * and ESI combination, an empty CAN FD frame, direction Rx, Tx and not known.
 */
function fixture(): WriteFrame[] {
  const out: WriteFrame[] = [];
  let t = 0;
  const add = (id: number, ch: number, flags: number, dlc: number, len: number) => {
    out.push({ t, id, ch, flags, dlc, data: bytes(len, out.length), len });
    t += 1_234_000; // 1.234 ms
  };
  for (let len = 0; len <= 8; len++) add(0x100 + len, 1 + (len % 16), len % 2 ? TX : RX, len, len);
  add(0x000, 2, RX, 0, 0);
  add(0x7ff, 3, TX, 8, 8);
  add(0x00000000, 4, F_EXT | RX, 1, 1);
  add(0x1fffffff, 5, F_EXT | TX, 8, 8);
  add(0x18feef00, 6, F_EXT, 3, 3); // direction not known
  add(0x321, 7, RX | F_RTR, 0, 0);
  add(0x322, 8, TX | F_RTR, 4, 0);
  add(0x1abcde01, 9, F_EXT | RX | F_RTR, 8, 0);
  for (let dlc = 0; dlc <= 15; dlc++) {
    const fd = [F_FD, F_FD | F_BRS, F_FD | F_ESI, F_FD | F_BRS | F_ESI][dlc % 4];
    add(dlc % 2 ? 0x1234567 + dlc : 0x400 + dlc, 1 + (dlc % 16), fd | (F_EXT * (dlc % 2)) | (dlc % 3 ? RX : TX), dlc, DLC_TO_LEN[dlc]);
  }
  for (let ch = 1; ch <= 16; ch++) add(0x500 + ch, ch, RX, 2, 2);
  return out;
}

/** The frame as each reader gives it back, by the rules in each writer's header comment. */
function expected(f: WriteFrame, format: FormatId): Got {
  let flags = f.flags;
  if (format !== "candump" && !(flags & F_DIR_KNOWN)) flags |= F_DIR_KNOWN; // written as Rx
  let dlc = f.dlc;
  if (format === "trc" && !(flags & F_FD) && dlc > 8) dlc = 8;
  return { t: f.t, id: f.id, ch: f.ch, flags, dlc, data: Array.from(f.data.subarray(0, f.len)) };
}

const START: WriteOptions["start"] = { text: "2026-12-20 10:11:12.345", ms: Date.UTC(2026, 11, 20, 10, 11, 12, 345), utc: false };
const UTC_START: WriteOptions["start"] = { text: "Unix epoch + 1766225472 s", ms: 1766225472000, utc: true };

for (const format of ["asc", "trc", "blf", "candump"] as FormatId[]) {
  test(`${format}: write then read back gives the same frames`, () => {
    const frames = fixture();
    const start = format === "candump" ? UTC_START : START;
    const { bytes: out, report } = writeAll(format, frames, { start });
    const back = readBack(format, out);
    assert.deepEqual(back.skipped, []);
    assert.equal(report.written, frames.length);
    assert.deepEqual(report.notWritten, {});
    // One frame has no direction; the fixture has no Classical CAN length code above 8 (each writer's tests have it).
    assert.deepEqual(report.changed, format === "candump" ? {} : { "direction not known: written as Rx": 1 });
    // candump counts from the whole second of the first frame; the others from the written start.
    const shift = format === "candump" ? (UTC_START!.ms! / 1000 - Number(back.info!.start!.ms! / 1000)) * 1e9 : 0;
    assert.equal(back.info!.start!.ms, format === "candump" ? UTC_START!.ms : START!.ms);
    assert.deepEqual(back.frames.map((g) => ({ ...g, t: g.t - shift })), frames.map((f) => expected(f, format)));
  });

  test(`${format}: output does not depend on how the frames are batched`, () => {
    const frames = fixture();
    const a = writeAll(format, frames, { start: START }, 1).bytes;
    const b = writeAll(format, frames, { start: START }, 7).bytes;
    const c = writeAll(format, frames, { start: START }, 1e9).bytes;
    assert.deepEqual(a, c);
    assert.deepEqual(b, c);
  });

  test(`${format}: an empty export is a valid file`, () => {
    const { bytes: out, report } = writeAll(format, [], { start: null });
    const back = readBack(format, out);
    assert.deepEqual(back.frames, []);
    assert.deepEqual(back.skipped, []);
    assert.equal(report.written, 0);
  });

  test(`${format}: a start below 1 ms moves into the frame times`, () => {
    if (format === "candump") return; // candump: see write-candump.test.ts
    const frames = [{ t: 5_000, id: 1, ch: 1, flags: RX, dlc: 1, data: bytes(1, 0), len: 1 }];
    const start = { text: "x", ms: START!.ms! + 0.25, utc: false };
    const back = readBack(format, writeAll(format, frames, { start }).bytes);
    assert.equal(back.info!.start!.ms, START!.ms);
    assert.equal(back.frames[0].t, 255_000);
  });

  test(`${format}: frames no format can hold are counted, not written`, () => {
    const d = bytes(8, 1);
    const bad: WriteFrame[] = [
      { t: -1, id: 1, ch: 1, flags: RX, dlc: 1, data: d, len: 1 },
      { t: Number.NaN, id: 1, ch: 1, flags: RX, dlc: 1, data: d, len: 1 },
      { t: 0, id: 0x800, ch: 1, flags: RX, dlc: 1, data: d, len: 1 },
      { t: 0, id: 0x20000000, ch: 1, flags: RX | F_EXT, dlc: 1, data: d, len: 1 },
      { t: 0, id: 1, ch: 1, flags: RX | F_FD | F_RTR, dlc: 1, data: d, len: 0 },
      { t: 0, id: 1, ch: 1, flags: RX | F_BRS, dlc: 1, data: d, len: 1 },
      { t: 0, id: 1, ch: 1, flags: RX, dlc: 16, data: d, len: 8 },
      { t: 0, id: 1, ch: 1, flags: RX, dlc: 3, data: d, len: 2 },
      { t: 0, id: 1, ch: 1, flags: RX | F_FD, dlc: 1, data: d, len: 2 },
      { t: 0, id: 1, ch: 1, flags: RX | F_RTR, dlc: 2, data: d, len: 2 },
      { t: 0, id: 1, ch: 1, flags: RX, dlc: 8, data: d.subarray(0, 4), len: 8 },
      { t: 0, id: 1, ch: 1.5, flags: RX, dlc: 1, data: d, len: 1 },
    ];
    const { bytes: out, report } = writeAll(format, bad, { start: null });
    assert.equal(report.written, 0);
    assert.deepEqual(report.notWritten, {
      [WHY.time]: 2, [WHY.id]: 2, [WHY.fdRemote]: 1, [WHY.classicFdBits]: 1, [WHY.dlc]: 1, [WHY.length]: 2,
      [WHY.remoteData]: 1, [WHY.short]: 1, [WHY.channel]: 1,
    });
    assert.deepEqual(readBack(format, out).frames, []);
  });
}

test("registry: every format has a writer, label and extension", () => {
  assert.deepEqual(Object.keys(WRITERS).sort(), ["asc", "blf", "candump", "trc"]);
  for (const [k, w] of Object.entries(WRITERS)) {
    assert.equal(w.format, k);
    assert.match(w.extension, /^\.[a-z]+$/);
    const inst = w.create({ start: null });
    inst.push([]);
    inst.end();
    assert.equal(inst.header() === null, k !== "blf");
  }
});

test("prepare: a data frame with no length code gets the one its length implies", () => {
  const tally = new Tally();
  const d = bytes(12, 0);
  assert.equal(prepare({ t: 0, id: 1, ch: 1, flags: 0, dlc: -1, data: d, len: 5 }, { start: null }, tally)!.dlc, 5);
  assert.equal(prepare({ t: 0, id: 1, ch: 1, flags: F_FD, dlc: -1, data: d, len: 12 }, { start: null }, tally)!.dlc, 9);
  assert.equal(prepare({ t: 0, id: 1, ch: 1, flags: F_FD, dlc: -1, data: d, len: 11 }, { start: null }, tally), null);
  assert.equal(prepare({ t: 0, id: 1, ch: 1, flags: F_RTR, dlc: -1, data: d, len: 0 }, { start: null }, tally)!.dlc, -1);
  assert.deepEqual(tally.notWritten, { [WHY.length]: 1 });
});

test("prepare: the channel map renumbers channels, others keep theirs", () => {
  const tally = new Tally();
  const f = (ch: number) => prepare({ t: 0, id: 1, ch, flags: 0, dlc: 0, data: new Uint8Array(0), len: 0 },
    { start: null, channelMap: { 1: 5, 2: 1 } }, tally)!.ch;
  assert.deepEqual([f(1), f(2), f(3)], [5, 1, 3]);
});

test("prepare: error frames pass through with what they carry", () => {
  const tally = new Tally();
  const e = prepare({ t: 7, id: 0x123, ch: 2, flags: F_ERR | F_EXT, dlc: -1, data: new Uint8Array(0), len: 0 }, { start: null }, tally)!;
  assert.deepEqual([e.err, e.id, e.ext, e.dlc, e.len], [true, 0x123, true, -1, 0]);
});

test("splitStart: whole ms and the rest in whole µs; unreadable and out-of-range starts are noted", () => {
  const tally = new Tally();
  assert.deepEqual(splitStart({ text: "a", ms: 1000.0004, utc: false }, tally, 1000), { ms: 1000, restNs: 0, text: "a" });
  assert.deepEqual(splitStart({ text: "b", ms: 1000.9996, utc: false }, tally, 1000), { ms: 1001, restNs: 0, text: "b" });
  assert.deepEqual(splitStart({ text: "c", ms: 1000.123, utc: false }, tally, 1000), { ms: 1000, restNs: 123_000, text: "c" });
  assert.equal(splitStart(null, tally, 1000), null);
  assert.equal(splitStart({ text: "d", ms: null, utc: false }, tally, 1000), null);
  assert.equal(splitStart({ text: "e", ms: Date.UTC(1850, 0, 1), utc: false }, tally, 1900), null);
  assert.equal(tally.notes.length, 2);
});

test("secUs: the part below 1 µs is cut and counted", () => {
  const tally = new Tally();
  assert.deepEqual(secUs(1_234_567_999, tally), { sec: 1, us: 234_567 });
  assert.deepEqual(secUs(2_000_000_000, tally), { sec: 2, us: 0 });
  assert.deepEqual(tally.changed, { "time cut to the whole µs": 1 });
});
