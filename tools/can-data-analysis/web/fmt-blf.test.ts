import { test } from "node:test";
import assert from "node:assert/strict";
import { zlibSync } from "fflate";
import { readBlf } from "./fmt-blf.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo, LogEvent } from "./frames.ts";

// ---- a small BLF builder (layout as described at the top of fmt-blf.ts) ----

type Bytes = number[];
const u8 = (n: number): Bytes => [n & 0xff];
const u16 = (n: number): Bytes => [n & 0xff, (n >>> 8) & 0xff];
const u32 = (n: number): Bytes => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff];
const u64 = (n: number): Bytes => [...u32(n % 4294967296), ...u32(Math.floor(n / 4294967296))];
const zeros = (n: number): Bytes => new Array(n).fill(0);
const ascii = (s: string): Bytes => Array.from(s, (c) => c.charCodeAt(0));
const LOBJ = ascii("LOBJ");
const cat = (...parts: (Bytes | Uint8Array)[]): Bytes => parts.flatMap((p) => Array.from(p));

/** One object. unit: 1 = 10 µs, 2 = ns (the object flags). ver: object header version 1 or 2. */
function obj(type: number, ts: number, payload: Bytes, unit = 2, ver = 1): Bytes {
  const hs = ver === 1 ? 32 : 40;
  const rest = ver === 1 ? cat(u32(unit), u16(0), u16(0), u64(ts)) : cat(u32(unit), u8(0), u8(0), u16(0), u64(ts), u64(0));
  return cat(LOBJ, u16(hs), u16(ver), u32(hs + payload.length), u32(type), rest, payload);
}
const pad = (o: Bytes): Bytes => cat(o, zeros(o.length % 4));

/** A log container. method 2 = zlib, 0 = none. */
function container(data: Bytes, method = 2): Bytes {
  const body = method === 2 ? Array.from(zlibSync(Uint8Array.from(data))) : data;
  return pad(cat(LOBJ, u16(16), u16(1), u32(32 + body.length), u32(10), u16(method), u16(0), u32(0), u32(data.length), u32(0), body));
}

const systemtime = (y: number, mo: number, dow: number, d: number, h: number, mi: number, s: number, ms: number) =>
  cat(u16(y), u16(mo), u16(dow), u16(d), u16(h), u16(mi), u16(s), u16(ms));

function fileHeader(start: Bytes, stop: Bytes, count = 16): Bytes {
  return cat(ascii("LOGG"), u32(144), zeros(8), u64(1000), u64(2000), u32(count), u32(0), start, stop, zeros(144 - 72));
}

const START = systemtime(2024, 12, 2, 31, 14, 9, 40, 222);
const STOP = systemtime(2024, 12, 2, 31, 14, 11, 28, 492);

// ---- the objects of the main fixture ----

const seq = (n: number, f: (i: number) => number): Bytes => Array.from({ length: n }, (_, i) => f(i) & 0xff);
const D8 = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];

const o1 = obj(1, 12345, cat(u16(1), u8(0), u8(8), u32(0x123), D8), 1);                   // classic, 10 µs unit
const o2 = obj(1, 200000000, cat(u16(2), u8(0x81), u8(4), u32(0x80000000 + 0x1abcdef0), zeros(8))); // Tx remote ext
const o3 = obj(86, 300000000, cat(u16(1), u8(0), u8(3), u32(0x7ff), [1, 2, 3, 0, 0, 0, 0, 0], u32(1000), u8(50), zeros(3)), 2, 2);
const o4 = obj(100, 400000000, cat(u16(1), u8(0x01), u8(9), u32(0x100), u32(0), u8(0), u8(0x03), u8(12), u8(0), u32(0),
  seq(12, (i) => i), zeros(52), u32(0)));
const o5 = obj(96, 500000000, cat(u32(0), u32(0), u32(0), u8(0), zeros(3), u32(3), u32(2), u32(4), zeros(12), ascii("grpmkdesc")));
const o6 = obj(101, 600000000, cat(u8(3), u8(13), u8(32), u8(0), u32(0x80000000 + 0x18ff1234), u32(0), u32(0x5000),
  zeros(16), u16(0), u8(1), u8(0), u32(0), seq(32, (i) => i * 3)));
const o7 = obj(73, 70000, cat(u16(1), u16(0), u32(2), u8(0xa2), u8(17), u8(2), u8(0), u32(5000), u32(0x456), u16(0x0820), u16(0),
  [0xde, 0xad, 0, 0, 0, 0, 0, 0]), 1);
const o8 = obj(104, 800000000, cat(u8(2), u8(10), u8(16), u8(0x11), u16(3), u16(0x45), u16(1), u8(0), u8(0), u32(0x321),
  u32(0), zeros(16), u32(0x1234), u16(33), u16(0), seq(16, (i) => 0xa0 + i)));
const o9 = obj(2, 900000000, cat(u16(1), u16(0), u32(0)));
const o10 = obj(4, 1000000000, cat(u16(1), u16(1234), u32(10), u32(20), u32(30), u32(40), u32(5), u32(6), u32(0)));
const o11 = obj(31, 1100000000, cat(u16(1), u8(3), u8(4), u32(0x10)));
const o12 = obj(74, 1200000000, cat(u16(2), u8(1), u8(2), u32(0x20), u32(5), u8(6), u8(0), u16(0), zeros(16)));
const o13 = obj(3, 1300000000, cat(u16(1), u16(0), u32(0)));
const o14 = obj(65, 1400000000, cat(u32(0), u32(0), u32(5), u32(0), ascii("hello")));
const o15 = obj(92, 1500000000, cat(u32(1), u32(2), u64(0), ascii("hi")));
const o16 = obj(115, 1600000000, zeros(8));

const SPLIT = 50; // o6 starts in the zlib container and ends in the next one
const cA = container(cat(o1, o2, o3, o4, pad(o5), o6.slice(0, SPLIT)), 2);
const cB = container(cat(o6.slice(SPLIT), o7, o8, o9, o10, o11, o12, o13, pad(o14), pad(o15), o16), 0);
const FILE = Uint8Array.from(cat(fileHeader(START, STOP), cA, cB));
const AT_A = 144;
const AT_B = 144 + cA.length;

// ---- running the reader ----

interface Out { infos: FileInfo[]; out: unknown[] }

function run(pieces: Uint8Array[]): Out {
  const infos: FileInfo[] = [];
  const out: unknown[] = [];
  const r = readBlf({
    info: (i) => { infos.push(i); },
    frame: (t, id, ch, flags, dlc, data, off, len) => out.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: (e: LogEvent) => out.push({ event: e }),
    skipped: (kind, where, sample) => out.push({ skipped: kind, where, sample }),
  });
  for (const p of pieces) r.push(p);
  r.end();
  return { infos, out };
}

const whole = (b: Uint8Array) => run([b]);

/** The fixture in one piece, byte by byte, and split in two at every position must give the same output. */
function assertSplitInvariant(b: Uint8Array, want: Out) {
  assert.deepEqual(run(Array.from(b, (_, i) => b.subarray(i, i + 1))), want, "byte by byte");
  for (let i = 0; i <= b.length; i++) assert.deepEqual(run([b.subarray(0, i), b.subarray(i)]), want, `split at ${i}`);
}

const RX = F_DIR_KNOWN;
const TX = F_DIR_KNOWN | F_TX;

const WANT_INFO: FileInfo = {
  format: "blf", version: "",
  start: { text: "2024-12-31 14:09:40.222", ms: Date.UTC(2024, 11, 31, 14, 9, 40, 222), utc: false },
  resolutionNs: 0,
  notes: [
    ["Header size", "144 bytes"], ["File size (stated in the header)", "1000 bytes"],
    ["Unpacked size (stated in the header)", "2000 bytes"], ["Object count (stated in the header)", "16"],
    ["Last object time", "2024-12-31 14:11:28.492"],
  ],
};

const ev = (t: number, ch: number | null, kind: LogEvent["kind"], text: string, fields: Record<string, string | number>) =>
  ({ event: { t, ch, kind, text, fields } });

test("blf: every read object type, zlib and plain containers, an object across containers, both time units", () => {
  const got = whole(FILE);
  assert.deepEqual(got.infos, [WANT_INFO]); // both units used, so no single resolution is reported
  const o = got.out;
  assert.deepEqual(o[0], { t: 123450000, id: 0x123, ch: 1, flags: RX, dlc: 8, data: D8 });
  assert.deepEqual(o[1], { t: 200000000, id: 0x1abcdef0, ch: 2, flags: TX | F_RTR | F_EXT, dlc: 4, data: [] });
  assert.deepEqual(o[2], { t: 300000000, id: 0x7ff, ch: 1, flags: RX, dlc: 3, data: [1, 2, 3] });
  assert.deepEqual(o[3], { t: 400000000, id: 0x100, ch: 1, flags: TX | F_FD | F_BRS, dlc: 9, data: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] });
  assert.deepEqual(o[4], ev(500000000, null, "marker", "Marker: grp / mk / desc",
    { "BLF type": 96, group: "grp", marker: "mk", description: "desc", "commented event type": 0 }));
  assert.deepEqual(o[5], { t: 600000000, id: 0x18ff1234, ch: 3, flags: TX | F_EXT | F_FD | F_ESI, dlc: 13,
    data: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93] });
  // type 73: no identifier, length code or data on the frame record; the raw values are in the event (F1)
  assert.deepEqual(o[6], { t: 700000000, id: 0, ch: 1, flags: F_ERR, dlc: -1, data: [] });
  assert.deepEqual(o[7], ev(700000000, 1, "error",
    "Error frame (BLF type 73): flags 0x2, ecc 0xa2, position 17, dlc byte 2, frame length 5000 ns, id 0x456, ext flags 0x0820, data (8 bytes) de ad 00 00 00 00 00 00",
    { "BLF type": 73, length: 0, flags: "0x2", ecc: "0xa2", position: 17, dlc: 2, "frame length ns": 5000, id: "0x456", "ext flags": "0x0820",
      data: "de ad 00 00 00 00 00 00" }));
  assert.deepEqual(o[8], { t: 800000000, id: 0x321, ch: 2, flags: F_ERR | F_FD, dlc: 10,
    data: [0xa0, 0xa1, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xab, 0xac, 0xad, 0xae, 0xaf] });
  assert.deepEqual(o[9], ev(800000000, 2, "error",
    "Error frame (BLF type 104): ecc 0x11, flags 0x0003, error code ext 0x0045, FD flags 0x0001, id 0x321, frame length 0 ns, CRC 0x1234, error position 33",
    { "BLF type": 104, dlc: 10, "valid data bytes": 16, ecc: "0x11", flags: "0x0003", "error code ext": "0x0045", "FD flags": "0x0001",
      id: "0x321", "frame length ns": 0, crc: "0x1234", "error position": 33 }));
  assert.deepEqual(o[10], { t: 900000000, id: 0, ch: 1, flags: F_ERR, dlc: -1, data: [] });
  assert.deepEqual(o[11], ev(900000000, 1, "error", "Error frame (BLF type 2), length 0", { "BLF type": 2, length: 0 }));
  assert.deepEqual(o[12], ev(1000000000, 1, "stats",
    "Driver statistics: bus load (1/100 %) 1234, standard data frames 10, extended data frames 20, standard remote frames 30, extended remote frames 40, error frames 5, overload frames 6",
    { "BLF type": 4, "bus load (1/100 %)": 1234, "standard data frames": 10, "extended data frames": 20, "standard remote frames": 30,
      "extended remote frames": 40, "error frames": 5, "overload frames": 6 }));
  assert.deepEqual(o[13], ev(1100000000, 1, "status", "Driver error: Tx errors 3, Rx errors 4, error code 0x10",
    { "BLF type": 31, "Tx errors": 3, "Rx errors": 4, "error code": "0x10" }));
  assert.deepEqual(o[14], ev(1200000000, 2, "status", "Driver error: Tx errors 1, Rx errors 2, error code 0x20, flags 0x5, state 0x06",
    { "BLF type": 74, "Tx errors": 1, "Rx errors": 2, "error code": "0x20", flags: "0x5", state: "0x06" }));
  assert.deepEqual(o[15], ev(1300000000, 1, "other", "Overload frame", { "BLF type": 3 }));
  assert.deepEqual(o[16], ev(1400000000, null, "comment", "Text (source 0): hello", { "BLF type": 65, source: 0, text: "hello" }));
  assert.deepEqual(o[17], ev(1500000000, null, "comment", "Comment: hi", { "BLF type": 92, "commented event type": 1, text: "hi" }));
  const s = o[18] as { skipped: string; where: number; sample: string };
  assert.equal(s.skipped, "BLF object type 115");
  assert.equal(s.where, AT_B);
  assert.match(s.sample, /^40 bytes: 4c 4f 42 4a 20 00 01 00 28 00 00 00 73 00 00 00/);
  assert.equal(o.length, 19);
});

test("blf: identical output in one piece, byte by byte and split at every position", () => {
  assertSplitInvariant(FILE, whole(FILE));
});

test("blf: one time stamp unit in the whole file is reported as the resolution", () => {
  const f = Uint8Array.from(cat(fileHeader(zeros(16), zeros(16)), container(cat(o2, o3))));
  const got = whole(f);
  assert.equal(got.infos.length, 2);
  assert.equal(got.infos[0].start, null); // an all-zero SYSTEMTIME is no start time
  assert.deepEqual(got.infos[0].notes.map((n) => n[0]), ["Header size", "File size (stated in the header)",
    "Unpacked size (stated in the header)", "Object count (stated in the header)"]);
  assert.equal(got.infos[1].resolutionNs, 1);
  const f10 = Uint8Array.from(cat(fileHeader(START, STOP), container(o1)));
  assert.equal(whole(f10).infos[1].resolutionNs, 10000);
});

test("blf: a file cut short at any length never throws and keeps everything before the cut", () => {
  const full = whole(FILE).out;
  for (let n = 0; n < FILE.length; n++) {
    const got = whole(FILE.subarray(0, n));
    const out = got.out;
    // everything reported before the first problem matches the full read
    const firstSkip = out.findIndex((x) => (x as { skipped?: string }).skipped !== undefined);
    const okPart = firstSkip < 0 ? out : out.slice(0, firstSkip);
    assert.deepEqual(okPart, full.slice(0, okPart.length), `cut at ${n}`);
    const kinds = out.map((x) => (x as { skipped?: string }).skipped).filter(Boolean);
    if (n < 72) assert.deepEqual(got.infos, []);
    if (n > 0 && n < AT_A) assert.deepEqual(kinds, ["BLF file cut short"], `cut at ${n}`);
    if (n > AT_A) assert.ok(kinds.includes("BLF file cut short") || kinds.includes("BLF object cut short"), `cut at ${n}: ${kinds}`);
  }
  // cut inside the second (plain) container, just after o7: everything up to o7 is read, then the cut is reported
  const cutAt = AT_B + 32 + (o6.length - SPLIT) + o7.length;
  const got = whole(FILE.subarray(0, cutAt));
  assert.deepEqual(got.out.slice(0, 8), full.slice(0, 8));
  assert.deepEqual(got.out.slice(8), [{ skipped: "BLF file cut short", where: AT_B, sample: `${cB.length - 32 - (cutAt - AT_B - 32)} bytes missing from the last container` }]);
  // cut inside o8 in the same container: one entry for the one cut, naming the object cut short (F11)
  const got2 = whole(FILE.subarray(0, cutAt + 20));
  assert.deepEqual(got2.out.slice(8), [{ skipped: "BLF file cut short", where: AT_B,
    sample: `${cB.length - 32 - (cutAt + 20 - AT_B - 32)} bytes missing from the last container; object type 104: 20 of ${o8.length} bytes` }]);
});

test("blf: not a BLF file, and a header size too small", () => {
  assert.deepEqual(whole(Uint8Array.from(cat(ascii("LOGX"), zeros(100)))).out,
    [{ skipped: "BLF file does not start with LOGG", where: 0, sample: "4c 4f 47 58 00 00 00 00 00 00 00 00 00 00 00 00" }]);
  const h = fileHeader(START, STOP);
  h.splice(4, 4, ...u32(20));
  assert.deepEqual(whole(Uint8Array.from(h)).out, [{ skipped: "BLF bad file header", where: 0, sample: "header size 20" }]);
});

test("blf: damaged containers and objects are reported and reading goes on", () => {
  const badZ = cat(LOBJ, u16(16), u16(1), u32(32 + 8), u32(10), u16(2), u16(0), u32(0), u32(100), u32(0), [1, 2, 3, 4, 5, 6, 7, 8]);
  const method5 = pad(cat(LOBJ, u16(16), u16(1), u32(32 + 3), u32(10), u16(5), u16(0), u32(0), u32(3), u32(0), [1, 2, 3]));
  const outside = obj(1, 0, cat(u16(1), u8(0), u8(1), u32(1), zeros(8)));
  const ver3 = cat(LOBJ, u16(32), u16(3), u32(48), u32(1), zeros(32));
  const unit0 = obj(1, 5, cat(u16(1), u8(0), u8(1), u32(1), zeros(8)), 0);
  const dlc20 = obj(1, 5, cat(u16(1), u8(0), u8(20), u32(1), zeros(8)));
  const shortObj = obj(100, 5, zeros(10));
  const tooBig = cat(LOBJ, u16(32), u16(1), u32(0x7ffffff0), u32(1), zeros(16));
  const sizeBad = cat(LOBJ, u16(32), u16(1), u32(8), u32(1));
  const fdShort = obj(101, 7, cat(u8(1), u8(15), u8(64), u8(0), u32(0x10), u32(0), u32(0x1000), zeros(16), u16(0), u8(0), u8(0), u32(0),
    seq(8, () => 0xff)));
  const fileBytes = cat(fileHeader(START, STOP), badZ, method5, outside, [9, 9, 9, 9, 9],
    container(cat(ver3, unit0, [7, 7, 7, 7, 7, 7], dlc20, shortObj, sizeBad, fdShort, o1)), container(tooBig, 0));
  const f = Uint8Array.from(fileBytes);
  const atM5 = 144 + badZ.length;
  const atOut = atM5 + method5.length;
  const atC = atOut + outside.length + 5;
  const atBig = atC + container(cat(ver3, unit0, [7, 7, 7, 7, 7, 7], dlc20, shortObj, sizeBad, fdShort, o1)).length;
  const got = whole(f);
  const kinds = got.out.map((x) => {
    const s = x as { skipped?: string; where?: number };
    return s.skipped ? `${s.skipped} @${s.where}` : "frame";
  });
  assert.deepEqual(kinds, [
    `BLF container could not be unpacked @144`,
    `BLF container compression method 5 @${atM5}`,
    `BLF object type 1 outside a container @${atOut}`,
    `BLF unreadable bytes @${atOut + outside.length}`,
    `BLF object header version 3 @${atC}`,
    `BLF unknown time stamp unit @${atC}`,
    `BLF unreadable bytes @${atC}`,
    `BLF length code above 15 @${atC}`,
    `BLF object type 100 too short @${atC}`,
    `BLF bad object size @${atC}`,
    `BLF unreadable bytes @${atC}`, // the 12 bytes after the bad object's "LOBJ"
    "frame", // fdShort keeps its 8 bytes
    "frame", // o1
    `BLF object too large @${atBig}`,
    `BLF object cut short @${atBig}`, // the file ends inside it (F5)
    `BLF data shorter than stated @${atC}`, // once per file, at the end (F11)
  ]);
  const fd = got.out[11] as { data: number[]; dlc: number; flags: number };
  assert.deepEqual([fd.dlc, fd.data.length, fd.flags], [15, 8, F_FD | RX]);
  assert.deepEqual(got.out[12], { t: 123450000, id: 0x123, ch: 1, flags: RX, dlc: 8, data: D8 });
  assert.deepEqual(got.out[14], { skipped: "BLF object cut short", where: atBig,
    sample: `skipped object type 1: its last ${0x7ffffff0 - 32} bytes missing` });
  assert.deepEqual(got.out[15], { skipped: "BLF data shorter than stated", where: atC,
    sample: "object type 101: 64 data bytes stated, 8 present; frames keep the bytes present" });
  assertSplitInvariant(f, got);
});

test("blf: random damage never throws or hangs", () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let k = 0; k < 300; k++) {
    const f = FILE.slice();
    const flips = 1 + Math.floor(rnd() * 6);
    for (let j = 0; j < flips; j++) f[Math.floor(rnd() * f.length)] = Math.floor(rnd() * 256);
    const cut = rnd() < 0.3 ? Math.floor(rnd() * f.length) : f.length;
    const got = whole(f.subarray(0, cut));
    assert.ok(Array.isArray(got.out));
  }
});

// ---- every field at its own place: distinct, non-symmetric values, so a field read from the wrong offset or bit
// changes the result (hand-built from the layouts cited in fmt-blf.ts; no bytes from other projects' files) ----

const ramp = (n: number, from: number, step = 1): Bytes => Array.from({ length: n }, (_, i) => (from + i * step) & 0xff);
const fileHeaderBig = () => { const h = fileHeader(zeros(16), zeros(16)); h.splice(16, 8, ...u64(2 ** 32 + 5)); return h; };

// type 1: time stamp above 2^32 ns; channel 0x0203; flags Tx + NERR + WU; classic length code 12; id bits 31, 30, 29 set
const g1 = obj(1, 3 * 2 ** 32 + 0x01020304, cat(u16(0x0203), u8(0x61), u8(12), u32(0xe1234567), ramp(8, 0xa1)));
// type 86: length code 12 with 10 data bytes (8 are used), then frame length, bit count, reserved
const g2 = obj(86, 0x0a0b0c0d, cat(u16(4), u8(0), u8(12), u32(0x7a5), ramp(10, 0xb0), u32(0x11223344), u8(0x55), [0x66, 0x77, 0x88]));
// type 86: length code 8 with 3 data bytes
const g3 = obj(86, 0x0a0b0c0e, cat(u16(5), u8(1), u8(8), u32(0x80000000 + 0x1bcdef01), [0xc1, 0xc2, 0xc3], u32(0x99aabbcc), u8(0xdd), [0xee, 0xef, 0xf0]));
// type 100: remote, Tx, length code 5, valid 5
const g4 = obj(100, 0x0a0b0c0f, cat(u16(6), u8(0x81), u8(5), u32(0x123), u32(0x01020304), u8(0x21), u8(0), u8(5), ramp(5, 0x31),
  ramp(64, 0x40), u32(0xdeadbeef)));
// type 100: EDL + ESI (no BRS), valid 72 (more than the 64-byte field holds)
const g5 = obj(100, 0x0a0b0c10, cat(u16(7), u8(0), u8(15), u32(0x80000000 + 0x0abcdef), u32(0x0a0b0c0d), u8(0x42), u8(0x05), u8(72),
  ramp(5, 0x11), ramp(64, 0xff, -1), u32(0x0badcafe)));
// type 101: channel 254, EDL + BRS, Tx (direction 1), 48 bytes, every other field distinct
const g6 = obj(101, 0x0a0b0c11, cat(u8(0xfe), u8(14), u8(48), u8(9), u32(0x80000000 + 0x1a2b3c4d), u32(0x01020304), u32(0x3000),
  u32(0xa1a2a3a4), u32(0xb1b2b3b4), u32(0xc1c2c3c4), u32(0xd1d2d3d4), u16(0x0e0f), u8(1), u8(0), u32(0xe1e2e3e4), ramp(48, 1, 5)));
// type 101: remote, direction 2 (not known)
const g7 = obj(101, 0x0a0b0c12, cat(u8(3), u8(8), u8(8), u8(0), u32(0x456), u32(0), u32(0x0010), zeros(16), u16(0), u8(2), u8(0), u32(0),
  ramp(8, 0x70)));
// type 101: ext data offset inside the data (byte 88 of the object = 16 data bytes), 64 data bytes and 8 more after them
const g8 = obj(101, 0x0a0b0c13, cat(u8(2), u8(15), u8(64), u8(0), u32(0x99), u32(0), u32(0x1000), zeros(16), u16(0), u8(0), u8(32 + 40 + 16),
  u32(0), ramp(64, 0x80), ramp(8, 0x10)));
// type 73: every field distinct
const g9 = obj(73, 0x0a0b0c14, cat(u16(0x0102), u16(0x0304), u32(0x05060708), u8(0x09), u8(0x0a), u8(0x6b), u8(0x0c), u32(0x0d0e0f10),
  u32(0x91121314), u16(0x1516), u16(0x1718), [0x21, 0x22, 0x23, 0x24, 0x25]));
// type 104: 29-bit id, ext data offset inside the data (byte 80 = 4 data bytes), 16 data bytes
const g10 = obj(104, 0x0a0b0c15, cat(u8(9), u8(10), u8(16), u8(0x3c), u16(0x4142), u16(0x4344), u16(0x0045), u8(32 + 44 + 4), u8(0),
  u32(0x80000000 + 0x15a5a5a5), u32(0x46474849), zeros(16), u32(0x4a4b4c4d), u16(0x4e4f), u16(0), ramp(16, 0x60)));
// type 104: length code 0x22 (not 0 to 15): the error is kept, without length code or data (F7)
const g11 = obj(104, 0x0a0b0c16, cat(u8(1), u8(0x22), u8(8), u8(0), u16(0), u16(0), u16(0), u8(0), u8(0), u32(0x77), zeros(28), ramp(8, 0x90)));
// header version 2 with a header size of 36 (less than 40)
const g12 = cat(LOBJ, u16(36), u16(2), u32(36 + 16), u32(1), u32(2), zeros(16), cat(u16(1), u8(0), u8(1), u32(1), zeros(8)));
// texts: NUL-padded comment; app text stated longer than the object; marker with its description cut by the object's end
const g13 = obj(92, 0x0a0b0c17, cat(u32(0x1234), u32(8), u64(0), ascii("abc"), [0, 0xff, 0xff, 0, 0x41]));
const g14 = obj(65, 0x0a0b0c18, cat(u32(2), u32(0), u32(20), u32(0), ascii("hello!")));
const g15 = obj(96, 0x0a0b0c19, cat(u32(0x1234), u32(0x00a0b0c0), u32(0x00ffffff), [0x50, 0xb0, 0x36, 0x01], u32(5), u32(3), u32(10), zeros(12),
  ascii("grp"), [0, 0x78], ascii("mk"), [0], ascii("dsc!")));

const FIELDS = Uint8Array.from(cat(fileHeaderBig(), container(cat(
  g1, g2, zeros(2), g3, g4, g5, [0, 0, 0], g6, g7, zeros(4), g8, g9, g10, g11, g12, [0x00, 0x09], g13, pad(g14), pad(g15)), 0)));
const AT_F = 144;

test("blf: every field read from its own place (distinct values in every field)", () => {
  const got = whole(FIELDS);
  assert.equal(got.infos[0].notes[1][1], "4294967301 bytes"); // file size: both 32-bit halves
  assert.deepEqual(got.out, [
    { t: 12901810948, id: 0x01234567, ch: 0x0203, flags: TX | F_EXT, dlc: 12, data: ramp(8, 0xa1) },
    { t: 168496141, id: 0x7a5, ch: 4, flags: RX, dlc: 12, data: ramp(8, 0xb0) },
    { t: 168496142, id: 0x1bcdef01, ch: 5, flags: TX | F_EXT, dlc: 8, data: [0xc1, 0xc2, 0xc3] },
    { t: 168496143, id: 0x123, ch: 6, flags: TX | F_RTR, dlc: 5, data: [] },
    { t: 168496144, id: 0x0abcdef, ch: 7, flags: RX | F_EXT | F_FD | F_ESI, dlc: 15, data: ramp(64, 0xff, -1) },
    { t: 168496145, id: 0x1a2b3c4d, ch: 254, flags: TX | F_EXT | F_FD | F_BRS, dlc: 14, data: ramp(48, 1, 5) },
    { t: 168496146, id: 0x456, ch: 3, flags: F_RTR, dlc: 8, data: [] },
    { skipped: "BLF unreadable bytes", where: AT_F, sample: "4 bytes that are not a BLF object" },
    { t: 168496147, id: 0x99, ch: 2, flags: RX | F_FD, dlc: 15, data: ramp(64, 0x80) },
    { t: 168496148, id: 0, ch: 258, flags: F_ERR, dlc: -1, data: [] },
    ev(168496148, 258, "error",
      "Error frame (BLF type 73): flags 0x5060708, ecc 0x09, position 10, dlc byte 107, frame length 219025168 ns, id 0x91121314, ext flags 0x1516, data (5 bytes) 21 22 23 24 25",
      { "BLF type": 73, length: 772, flags: "0x5060708", ecc: "0x09", position: 10, dlc: 107, "frame length ns": 219025168, id: "0x91121314",
        "ext flags": "0x1516", data: "21 22 23 24 25" }),
    { t: 168496149, id: 0x15a5a5a5, ch: 9, flags: F_ERR | F_EXT | F_FD, dlc: 10, data: ramp(16, 0x60) },
    ev(168496149, 9, "error",
      "Error frame (BLF type 104): ecc 0x3c, flags 0x4142, error code ext 0x4344, FD flags 0x0045, id 0x95a5a5a5, frame length 1179076681 ns, CRC 0x4a4b4c4d, error position 20047",
      { "BLF type": 104, dlc: 10, "valid data bytes": 16, ecc: "0x3c", flags: "0x4142", "error code ext": "0x4344", "FD flags": "0x0045",
        id: "0x95a5a5a5", "frame length ns": 1179076681, crc: "0x4a4b4c4d", "error position": 20047 }),
    { skipped: "BLF error frame length code above 15", where: AT_F, sample: "object type 104, length code 34: error frame kept without length code or data" },
    { t: 168496150, id: 0x77, ch: 1, flags: F_ERR, dlc: -1, data: [] },
    ev(168496150, 1, "error",
      "Error frame (BLF type 104): ecc 0x00, flags 0x0000, error code ext 0x0000, FD flags 0x0000, id 0x77, frame length 0 ns, CRC 0x0, error position 0",
      { "BLF type": 104, dlc: 34, "valid data bytes": 8, ecc: "0x00", flags: "0x0000", "error code ext": "0x0000", "FD flags": "0x0000",
        id: "0x77", "frame length ns": 0, crc: "0x0", "error position": 0 }),
    { skipped: "BLF bad object header size", where: AT_F, sample: "object type 1, header 36, size 52" },
    { skipped: "BLF unreadable bytes", where: AT_F, sample: "2 bytes that are not a BLF object" },
    ev(168496151, null, "comment", "Comment: abc", { "BLF type": 92, "commented event type": 4660, text: "abc" }),
    ev(168496152, null, "comment", "Text (source 2): hello!", { "BLF type": 65, source: 2, text: "hello!" }),
    ev(168496153, null, "marker", "Marker: grp / mk / dsc!", { "BLF type": 96, group: "grp", marker: "mk", description: "dsc!", "commented event type": 4660 }),
    // counted once per file, at the end
    { skipped: "BLF data shorter than stated", where: AT_F, sample: "2 objects; first: object type 86: 8 data bytes stated, 3 present; frames keep the bytes present" },
    { skipped: "BLF FD 64: data length differs between sources (valid bytes used)", where: AT_F,
      sample: "2 objects; first: object type 101: 64 valid bytes, ext data offset 88: python-can 16, kept 64" },
    { skipped: "BLF text shorter than stated", where: AT_F,
      sample: "2 objects; first: object type 65: 20 text bytes stated, 6 in the object; text read to its end" },
  ]);
  assertSplitInvariant(FIELDS, got);
});

test("blf: a time stamp above 2^53 ns is counted once per file; an object of a read type over 1 MiB is skipped unread", () => {
  const f = Uint8Array.from(cat(fileHeader(START, STOP), container(cat(obj(1, 2 ** 53 + 2, cat(u16(1), u8(0), u8(0), u32(1), zeros(8))),
    cat(LOBJ, u16(32), u16(1), u32((1 << 20) + 8), u32(1), zeros(16))), 0)));
  const got = whole(f).out;
  assert.equal((got[0] as { t: number }).t, 2 ** 53 + 2);
  assert.deepEqual(got.slice(1), [
    { skipped: "BLF object too large", where: 144, sample: "1048584 bytes: 4c 4f 42 4a 20 00 01 00 08 00 10 00 01 00 00 00 ..." },
    { skipped: "BLF object cut short", where: 144, sample: `skipped object type 1: its last ${(1 << 20) + 8 - 32} bytes missing` },
    { skipped: "BLF time stamp above 2^53 ns (rounded)", where: 144, sample: "object type 1: time stamp 0x0020000000000002 in ns units" },
  ]);
});

test("blf: an object of an unread type that runs past the end of the file is reported as cut short (F5)", () => {
  const big = cat(LOBJ, u16(32), u16(1), u32(100000), u32(200), zeros(16));
  const f = Uint8Array.from(cat(fileHeader(START, STOP), container(cat(o1, big, o2), 0), container(o3, 2)));
  const got = whole(f).out;
  assert.deepEqual(got.map((x) => (x as { skipped?: string }).skipped ?? "frame"),
    ["frame", "BLF object type 200", "BLF object cut short"]);
  assert.equal((got[2] as { sample: string }).sample, `skipped object type 200: its last ${100000 - big.length - o2.length - o3.length} bytes missing`);
});

/** A zlib container with its stated unpacked size and its packed bytes given by hand. */
function zcontainer(packed: Bytes | Uint8Array, stated: number): Bytes {
  return pad(cat(LOBJ, u16(16), u16(1), u32(32 + packed.length), u32(10), u16(2), u16(0), u32(0), u32(stated), u32(0), packed));
}

test("blf: a zlib container larger or smaller than stated, or with bytes after the packed data, is reported (F8)", () => {
  const data = cat(o1, o2);
  const z = Array.from(zlibSync(Uint8Array.from(data)));
  const after = container(o3, 0);
  const atNext = (c: Bytes) => 144 + c.length;
  const kinds = (c: Bytes) => whole(Uint8Array.from(cat(fileHeader(START, STOP), c, after))).out;
  const f1 = { t: 123450000, id: 0x123, ch: 1, flags: RX, dlc: 8, data: D8 };
  const f2 = { t: 200000000, id: 0x1abcdef0, ch: 2, flags: TX | F_RTR | F_EXT, dlc: 4, data: [] };
  const f3 = { t: 300000000, id: 0x7ff, ch: 1, flags: RX, dlc: 3, data: [1, 2, 3] };
  // larger: only the stated bytes are read (o1), the rest of the container is not
  const larger = zcontainer(z, o1.length);
  assert.deepEqual(kinds(larger), [f1,
    { skipped: "BLF container larger than stated", where: 144, sample: `unpacks to more than the ${o1.length} bytes stated; the rest is not read` }, f3]);
  // smaller: everything is read, and the difference is reported
  const smaller = zcontainer(z, data.length + 10);
  assert.deepEqual(kinds(smaller), [f1, f2,
    { skipped: "BLF container smaller than stated", where: 144, sample: `unpacks to ${data.length} bytes, ${data.length + 10} stated` }, f3]);
  // bytes after the packed data: the last 4 bytes are then not the check value
  const extra = zcontainer(cat(z, [1, 2, 3, 4, 5]), data.length);
  const got = kinds(extra);
  assert.deepEqual(got.slice(0, 2), [f1, f2]);
  assert.equal((got[2] as { skipped: string }).skipped, "BLF container check value wrong");
  assert.match((got[2] as { sample: string }).sample, /^zlib check value 0x02030405, unpacked data gives 0x[0-9a-f]{8} \(damaged data/);
  assert.deepEqual(got.slice(3), [f3]);
  // the right check value and size: nothing reported
  assert.deepEqual(kinds(zcontainer(z, data.length)), [f1, f2, f3]);
  assert.equal(atNext(larger) > 0, true);
});

test("blf: a damaged zlib container gives the same output however the file is cut into pieces (F8)", () => {
  // 5000 objects with varied data, so the packed container spans several of the reader's unpacking slices
  let seed = 4242;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) >>> 8;
  const objs: Bytes[] = [];
  for (let i = 0; i < 5000; i++) objs.push(obj(1, 1000 * i, cat(u16(1 + (i % 3)), u8(0), u8(8), u32(rnd() & 0x7ff), seq(8, () => rnd()))));
  const data = cat(...objs);
  const packed = zlibSync(Uint8Array.from(data));
  assert.ok(packed.length > 3 * 16384, `${packed.length} packed bytes`);
  for (const at of [0.3, 0.6]) {
    // the first damaged byte from here on that makes the unpacker fail (not just give wrong bytes)
    let f = new Uint8Array(0);
    let want: Out = { infos: [], out: [] };
    const failed = () => want.out.some((x) => (x as { skipped?: string }).skipped === "BLF container could not be unpacked");
    const from = Math.floor(packed.length * at);
    for (let i = from; i < from + 500 && !failed(); i++) {
      const p = packed.slice();
      p[i] ^= 0xff;
      f = Uint8Array.from(cat(fileHeader(START, STOP), zcontainer(p, data.length), container(o3, 0)));
      want = whole(f);
    }
    assert.ok(failed(), "a damaged byte that makes unpacking fail");
    const frames = want.out.filter((x) => (x as { skipped?: string }).skipped === undefined).length;
    assert.ok(frames > 1 && frames < 5001, `${frames} frames`);
    assert.notDeepEqual(want.out, whole(Uint8Array.from(cat(fileHeader(START, STOP), zcontainer(packed, data.length), container(o3, 0)))).out);
    for (const n of [1, 7, 1000, 16384, 65536]) {
      const pieces: Uint8Array[] = [];
      for (let i = 0; i < f.length; i += n) pieces.push(f.subarray(i, i + n));
      assert.deepEqual(run(pieces), want, `pieces of ${n}`);
    }
    for (let k = 0; k < 40; k++) {
      const i = Math.floor((k / 40) * f.length);
      assert.deepEqual(run([f.subarray(0, i), f.subarray(i)]), want, `split at ${i}`);
    }
  }
});

test("blf: padding between containers: up to 3 zero bytes pass, 4 or any non-zero byte are reported", () => {
  const c1 = container(o1, 0), c2 = container(o2, 0); // 80 bytes each: no padding of their own
  assert.equal(c1.length % 4, 0);
  const kinds = (gap: Bytes) => whole(Uint8Array.from(cat(fileHeader(START, STOP), c1, gap, c2))).out
    .map((x) => (x as { skipped?: string }).skipped ?? "frame");
  assert.deepEqual(kinds(zeros(3)), ["frame", "frame"]);
  assert.deepEqual(kinds(zeros(4)), ["frame", "BLF unreadable bytes", "frame"]);
  assert.deepEqual(kinds([0, 0, 7]), ["frame", "BLF unreadable bytes", "frame"]);
  assert.deepEqual(kinds([0, 0, 0]).length, 2);
  assert.deepEqual(whole(Uint8Array.from(cat(fileHeader(START, STOP), c1, [0, 5]))).out.slice(1),
    [{ skipped: "BLF unreadable bytes", where: 144 + c1.length, sample: "2 bytes that are not a BLF object" }]);
});

test("blf: a file cut inside a zlib container keeps what can be unpacked from the bytes that arrived", () => {
  const zEnd = AT_A + (cA[8] | (cA[9] << 8) | (cA[10] << 16)); // the container's end, before its padding
  const full = whole(FILE).out;
  for (const back of [1, 2, 3]) {
    // only the 4-byte zlib check value is cut: every packed byte of o1 to o5 and the start of o6 has arrived
    const got = whole(FILE.subarray(0, zEnd - back)).out;
    assert.deepEqual(got.slice(0, 5), full.slice(0, 5), `cut ${back} bytes before the end of the container`);
    assert.deepEqual(got.slice(5), [{ skipped: "BLF file cut short", where: AT_A,
      sample: `${back} bytes missing from the last container; object type 101: ${SPLIT} of ${o6.length} bytes` }]);
  }
});
