import { test } from "node:test";
import assert from "node:assert/strict";
import { unzlibSync } from "fflate";
import { writeAll, WHY, WRITERS, concat } from "./writers.ts";
import type { WriteFrame } from "./writers.ts";
import { readBlf } from "./fmt-blf.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo } from "./frames.ts";

const RX = F_DIR_KNOWN, TX = F_DIR_KNOWN | F_TX;
const fr = (t: number, id: number, ch: number, flags: number, dlc: number, data: number[]): WriteFrame =>
  ({ t, id, ch, flags, dlc, data: Uint8Array.from(data), len: data.length });

function read(b: Uint8Array) {
  const frames: { t: number; id: number; ch: number; flags: number; dlc: number; data: number[] }[] = [];
  const skipped: string[] = [];
  let info: FileInfo | null = null;
  const r = readBlf({
    info: (i) => { info = i; },
    frame: (t, id, ch, flags, dlc, data, off, len) => frames.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: () => {},
    skipped: (k, w, s) => skipped.push(`${k} @${w} ${s}`),
  });
  r.push(b);
  r.end();
  return { frames, skipped, info: info as FileInfo | null };
}

/** The file's containers and the objects in their joined, unpacked data. */
function parse(b: Uint8Array) {
  const dv = new DataView(b.buffer, b.byteOffset, b.length);
  const containers: { size: number; method: number; unpacked: number; headerSize: number }[] = [];
  const parts: Uint8Array[] = [];
  let o = dv.getUint32(4, true);
  while (o < b.length) {
    assert.equal(String.fromCharCode(...b.subarray(o, o + 4)), "LOBJ");
    const size = dv.getUint32(o + 8, true);
    const c = { size, method: dv.getUint16(o + 16, true), unpacked: dv.getUint32(o + 24, true), headerSize: dv.getUint16(o + 4, true) };
    assert.equal(dv.getUint32(o + 12, true), 10);
    containers.push(c);
    const packed = b.subarray(o + 32, o + size);
    parts.push(c.method === 2 ? unzlibSync(packed) : packed);
    o += size + (size % 4);
  }
  assert.equal(o, b.length);
  const s = concat(parts);
  const sv = new DataView(s.buffer, s.byteOffset, s.length);
  const objects: { type: number; size: number; headerSize: number; version: number; flags: number; ts: number; body: number[] }[] = [];
  for (let p = 0; p < s.length;) {
    const size = sv.getUint32(p + 8, true);
    objects.push({
      type: sv.getUint32(p + 12, true), size, headerSize: sv.getUint16(p + 4, true), version: sv.getUint16(p + 6, true),
      flags: sv.getUint32(p + 16, true), ts: sv.getUint32(p + 24, true) + sv.getUint32(p + 28, true) * 2 ** 32,
      body: Array.from(s.subarray(p + 32, p + size)),
    });
    p += size;
  }
  return { containers, objects, unpackedTotal: s.length };
}

const START = { text: "x", ms: Date.UTC(2026, 11, 20, 10, 6, 13, 191), utc: false };

test("BLF: file header, container and objects, byte by byte", () => {
  const frames = [
    fr(1_000, 0x123, 2, TX, 3, [0xaa, 0xbb, 0xcc]),
    fr(2_000, 0x1abcdef0, 1, F_EXT | RX | F_RTR, 5, []),
    fr(3_000, 0x7ff, 200, RX | F_FD | F_BRS, 9, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    fr(5_000, 0, 7, F_ERR, -1, []),
    fr(3_000_000_123, 0x10, 255, F_EXT | TX | F_FD | F_ESI, 1, [0x5a]),
  ];
  const { bytes, report } = writeAll("blf", frames, { start: START });
  assert.deepEqual(report, { written: 5, notWritten: {}, changed: {}, notes: [] });
  const dv = new DataView(bytes.buffer);
  assert.equal(String.fromCharCode(...bytes.subarray(0, 4)), "LOGG");
  assert.equal(dv.getUint32(4, true), 144);
  assert.deepEqual(Array.from(bytes.subarray(8, 16)), [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(dv.getUint32(16, true), bytes.length);
  assert.equal(dv.getUint32(32, true), 5);
  assert.equal(dv.getUint32(36, true), 0);
  const st = (o: number) => Array.from({ length: 8 }, (_, i) => dv.getUint16(o + 2 * i, true));
  assert.deepEqual(st(40), [2026, 12, 0, 20, 10, 6, 13, 191]);      // 20 Dec 2026 is a Sunday (0)
  assert.deepEqual(st(56), [2026, 12, 0, 20, 10, 6, 16, 191]);      // last object: 3.000000123 s after the start
  assert.ok(bytes.subarray(72, 144).every((x) => x === 0));
  const p = parse(bytes);
  assert.equal(p.containers.length, 1);
  assert.deepEqual(p.containers[0].headerSize, 16);
  assert.equal(p.containers[0].method, 2);
  assert.equal(dv.getUint32(24, true), 144 + 32 + p.unpackedTotal);
  assert.deepEqual(p.objects.map((o) => [o.type, o.size, o.headerSize, o.version, o.flags, o.ts]), [
    [86, 56, 32, 1, 2, 1_000], [86, 56, 32, 1, 2, 2_000], [101, 84, 32, 1, 2, 3_000], [2, 36, 32, 1, 2, 5_000],
    [101, 73, 32, 1, 2, 3_000_000_123],
  ]);
  assert.deepEqual(p.objects[0].body, [2, 0, 0x01, 3, 0x23, 0x01, 0, 0, 0xaa, 0xbb, 0xcc, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(p.objects[1].body, [1, 0, 0x80, 5, 0xf0, 0xde, 0xbc, 0x9a, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(p.objects[2].body.slice(0, 40), [
    200, 9, 12, 0, 0xff, 0x07, 0, 0, 0, 0, 0, 0, 0x00, 0x30, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
  ]);
  assert.deepEqual(p.objects[2].body.slice(40), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(p.objects[3].body, [7, 0, 0, 0]);
  assert.deepEqual(p.objects[4].body.slice(0, 16), [255, 1, 1, 0, 0x10, 0, 0, 0x80, 0, 0, 0, 0, 0x00, 0x50, 0, 0]);
  assert.equal(p.objects[4].body[34], 1); // Tx
  const back = read(bytes);
  assert.deepEqual(back.skipped, []);
  assert.deepEqual(back.info!.start, { text: "2026-12-20 10:06:13.191", ms: START.ms, utc: false });
  assert.equal(back.info!.resolutionNs, 1);
  assert.deepEqual(back.frames, frames.map((f) => ({ t: f.t, id: f.id, ch: f.ch, flags: f.flags, dlc: f.dlc, data: Array.from(f.data) })));
});

test("BLF: Classical CAN with a length code of 9 to 15 goes in type 101 without the CAN FD bit", () => {
  const f = fr(0, 0x100, 1, RX, 14, [1, 2, 3, 4, 5, 6, 7, 8]);
  const r = fr(1, 0x101, 1, TX | F_RTR, 9, []);
  const { bytes } = writeAll("blf", [f, r], { start: null });
  const p = parse(bytes);
  assert.deepEqual(p.objects.map((o) => [o.type, o.body[1], o.body[2], o.body[12] | (o.body[13] << 8)]), [[101, 14, 8, 0], [101, 9, 0, 0x10]]);
  assert.deepEqual(read(bytes).frames, [
    { t: 0, id: 0x100, ch: 1, flags: RX, dlc: 14, data: [1, 2, 3, 4, 5, 6, 7, 8] },
    { t: 1, id: 0x101, ch: 1, flags: TX | F_RTR, dlc: 9, data: [] },
  ]);
});

test("BLF: large exports are cut into containers of 128 KiB, packed or not, objects running across", () => {
  const frames: WriteFrame[] = [];
  for (let i = 0; i < 5000; i++) {
    const n = i % 3 === 0 ? 64 : i % 3 === 1 ? 8 : 0;
    const flags = n === 64 ? F_FD | F_BRS | RX : TX;
    frames.push({ t: i * 1000 + (i % 7), id: i % 0x800, ch: 1 + (i % 4), flags, dlc: n === 64 ? 15 : n, data: Uint8Array.from({ length: n }, (_, k) => (i + k) & 255), len: n });
  }
  for (const compress of [true, false]) {
    const { bytes, report } = writeAll("blf", frames, { start: START, compress }, 333);
    assert.equal(report.written, 5000);
    const p = parse(bytes);
    const sizes = p.containers.map((c) => c.unpacked);
    assert.ok(sizes.length >= 3);
    assert.ok(sizes.slice(0, -1).every((s) => s === 0x20000));
    assert.equal(sizes.reduce((a, b) => a + b, 0), p.unpackedTotal);
    assert.ok(p.containers.every((c) => c.method === (compress ? 2 : 0)));
    const dv = new DataView(bytes.buffer);
    assert.equal(dv.getUint32(16, true), bytes.length);
    assert.equal(dv.getUint32(24, true), 144 + 32 * sizes.length + p.unpackedTotal);
    assert.equal(dv.getUint32(32, true), 5000);
    const back = read(bytes);
    assert.deepEqual(back.skipped, []);
    assert.deepEqual(back.frames, frames.map((f) => ({ t: f.t, id: f.id, ch: f.ch, flags: f.flags, dlc: f.dlc, data: Array.from(f.data) })));
  }
});

test("BLF: streaming: placeholder header first, the real one from header() after end()", () => {
  const w = WRITERS.blf.create({ start: START });
  const a = w.push([fr(0, 1, 1, RX, 1, [1])]);
  assert.throws(() => w.header(), /before end/);
  const b = w.end();
  const h = w.header()!;
  assert.equal(h.length, 144);
  assert.deepEqual(Array.from(a.subarray(0, 8)), [0x4c, 0x4f, 0x47, 0x47, 144, 0, 0, 0]);
  assert.ok(a.subarray(8, 144).every((x) => x === 0));
  const file = concat([a, b]);
  file.set(h, 0);
  assert.equal(read(file).frames.length, 1);
  assert.throws(() => w.push([]), /after end/);
});

test("BLF: what is changed or left out is counted", () => {
  const frames = [
    fr(0, 1, 70000, RX, 1, [1]),               // channel above 65535
    fr(0, 1, 256, RX | F_FD, 1, [1]),          // channel above 255 for type 101
    fr(0, 1, 1, RX | F_RTR, -1, []),           // remote with no length code
    fr(0, 1, 1, 0, 1, [1]),                    // direction not known
    fr(0, 0x77, 1, F_ERR | F_EXT, 8, [1, 2, 3, 4, 5, 6, 7, 8]), // error frame with details
  ];
  const { report } = writeAll("blf", frames, { start: null });
  assert.deepEqual(report, {
    written: 2,
    notWritten: { "channel above 65535 (BLF)": 1, "channel above 255 (BLF type 101)": 1, [WHY.remoteNoDlc]: 1 },
    changed: { "direction not known: written as Rx": 1, "error frame written without its identifier, length code, data or direction": 1 },
    notes: [],
  });
});

test("BLF: no start time: SYSTEMTIME fields are 0 and no start is read back", () => {
  const { bytes } = writeAll("blf", [fr(10, 1, 1, RX, 0, [])], { start: null });
  assert.ok(bytes.subarray(40, 72).every((x) => x === 0));
  assert.equal(read(bytes).info!.start, null);
});

test("BLF: a CAN FD frame with fewer data bytes than its length code is written as read (type 101 valid bytes)", () => {
  const data = Array.from({ length: 48 }, (_, i) => i);
  const f = fr(1_000, 0x6a9, 7, RX | F_FD | F_BRS, 15, data);
  const { bytes, report } = writeAll("blf", [f], { start: null });
  assert.equal(report.written, 1);
  const p = parse(bytes);
  assert.deepEqual([p.objects[0].type, p.objects[0].body[1], p.objects[0].body[2], p.objects[0].size], [101, 15, 48, 32 + 40 + 48]);
  assert.deepEqual(read(bytes).frames, [{ t: 1_000, id: 0x6a9, ch: 7, flags: RX | F_FD | F_BRS, dlc: 15, data }]);
  // The text formats have no way to say this, so they leave it out.
  for (const format of ["asc", "trc", "candump"] as const) {
    assert.deepEqual(writeAll(format, [f], { start: null }).report.notWritten, { [WHY.length]: 1 });
  }
});

test("BLF: the header's last object time is the latest time written, also when frames are out of order (W3)", () => {
  const frames = [fr(0, 1, 1, RX, 0, []), fr(5_000_000_000, 2, 1, RX, 0, []), fr(1_000_000_000, 3, 1, RX, 0, [])];
  const { bytes } = writeAll("blf", frames, { start: START });
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  // SYSTEMTIME at 56: year, month, day of week, day, hour, minute, second, ms. Start 10:06:13.191, latest + 5 s.
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => dv.getUint16(56 + 2 * i, true)), [2026, 12, 0, 20, 10, 6, 18, 191]);
});

test("BLF: a CAN FD frame with no length code and a byte count that is no CAN FD length is not written (W4)", () => {
  const f = fr(0, 1, 1, RX | F_FD, -1, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const format of ["blf", "asc", "trc", "candump"] as const) {
    const { report } = writeAll(format, [f], { start: null });
    assert.equal(report.written, 0, format);
    assert.deepEqual(report.notWritten, { [WHY.length]: 1 }, format);
  }
  // A CAN FD length with no code still gets the exact code (12 bytes: code 9).
  const ok = writeAll("blf", [fr(0, 1, 1, RX | F_FD, -1, Array(12).fill(0))], { start: null });
  assert.deepEqual(read(ok.bytes).frames.map((x) => x.dlc), [9]);
});
