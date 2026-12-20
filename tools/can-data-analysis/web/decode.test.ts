import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeMessage, extractRaw } from "./decode.ts";
import type { DbMessage, DbSignal } from "./dbtypes.ts";

// Signals and messages are typed by hand here (the decoder is tested on its own, without the DBC parser).
type SigOpts = Partial<DbSignal> & { name: string; startBit: number; length: number };
function sig(o: SigOpts): DbSignal {
  const factor = o.factor ?? 1;
  const offset = o.offset ?? 0;
  return {
    byteOrder: "intel", signed: false, valueType: "int", factor, offset,
    factorText: o.factorText ?? String(factor), offsetText: o.offsetText ?? String(offset),
    min: 0, max: 0, unit: "", receivers: [], mux: { selector: false, when: null }, attrs: {}, line: 1,
    ...o,
  };
}
function msg(signals: DbSignal[], length = 8): DbMessage {
  return { id: 0x123, ext: false, name: "M", length, sender: "", signals, attrs: {}, line: 1 };
}
const bytes = (...b: number[]) => new Uint8Array(b);
/** Decode one signal alone in an 8-byte (or longer) message. */
function one(s: DbSignal, data: Uint8Array, len = data.length) {
  const r = decodeMessage(msg([s], Math.max(8, len)), data, len);
  assert.equal(r.length, 1);
  return r[0];
}

test("decode: Intel signal crossing a byte boundary, worked bit by bit", () => {
  // SG_ S : 4|12@1+ (1,0). Intel: start bit 4 is the least significant bit = byte 0, bit 4.
  // Bits 4..7 of byte 0 are the 4 low bits, bits 8..15 (byte 1, bits 0..7) the 8 high bits.
  // data = AB CD: byte 0 = 1010 1011, its bits 7..4 = 1010 = 0xA (low nibble of the value);
  // byte 1 = 1100 1101 = 0xCD (high 8 bits). Value = 0xCD << 4 | 0xA = 0xCDA = 3290.
  const s = sig({ name: "S", startBit: 4, length: 12 });
  assert.equal(extractRaw(s, bytes(0xab, 0xcd, 0, 0, 0, 0, 0, 0), 8), 3290n);
  const d = one(s, bytes(0xab, 0xcd, 0, 0, 0, 0, 0, 0));
  assert.deepEqual(d, { name: "S", raw: "3290", phys: 3290, unit: "" });
});

test("decode: Motorola signal crossing a byte boundary, worked bit by bit (sawtooth start bit)", () => {
  // SG_ S : 3|10@0+ (1,0). Motorola: start bit 3 is the most significant bit = byte 0, bit 3.
  // The signal then runs down: byte 0 bits 3,2,1,0 (4 bits), then byte 1 bits 7..2 (6 bits) = 10 bits.
  // data = AB CD: byte 0 = 1010 1011, bits 3..0 = 1011; byte 1 = 1100 1101, bits 7..2 = 110011.
  // Value = 1011 110011 (binary) = 0b1011110011 = 512+128+64+32+16+2+1 = 755.
  const s = sig({ name: "S", startBit: 3, length: 10, byteOrder: "motorola" });
  assert.equal(extractRaw(s, bytes(0xab, 0xcd, 0, 0, 0, 0, 0, 0), 8), 755n);
  assert.equal(one(s, bytes(0xab, 0xcd, 0, 0, 0, 0, 0, 0)).raw, "755");
});

test("decode: Motorola start bit 7 of byte 1 spans bytes 1..2; Intel 16-bit at byte 6", () => {
  // Motorola 15|16@0+: the MSB is sawtooth bit 15 = byte 1 bit 7, so the signal is bytes 1 and 2 whole, big-endian:
  // 0x12 0x34 -> 0x1234.
  const m = sig({ name: "M", startBit: 15, length: 16, byteOrder: "motorola" });
  assert.equal(extractRaw(m, bytes(0, 0x12, 0x34, 0, 0, 0, 0, 0), 8), 0x1234n);
  // Intel 48|16@1+: bytes 6 (low) and 7 (high), little-endian: 0x7856.
  const i = sig({ name: "I", startBit: 48, length: 16 });
  assert.equal(extractRaw(i, bytes(0, 0, 0, 0, 0, 0, 0x56, 0x78), 8), 0x7856n);
});

test("decode: physical = raw x factor + offset; signed two's complement", () => {
  // 8-bit signed Intel at bit 0: 0xFE = 254 unsigned = 254 - 256 = -2. Physical = -2 x 0.5 + 10 = 9.
  const s = sig({ name: "T", startBit: 0, length: 8, signed: true, factor: 0.5, offset: 10, unit: "degC" });
  assert.deepEqual(one(s, bytes(0xfe, 0, 0, 0, 0, 0, 0, 0)), { name: "T", raw: "-2", phys: 9, unit: "degC" });
  // 1-bit signed: the only bit is the sign bit, so 1 = -1.
  const b = sig({ name: "B", startBit: 9, length: 1, signed: true });
  assert.equal(one(b, bytes(0, 0x02, 0, 0, 0, 0, 0, 0)).raw, "-1");
  // 12-bit signed Motorola 7|12@0-: byte 0 whole, then byte 1 bits 7..4. Bytes 80 0F -> 1000 0000 0000 = 0x800
  // = 2048 unsigned = 2048 - 4096 = -2048 (the most negative).
  const m = sig({ name: "Mo", startBit: 7, length: 12, byteOrder: "motorola", signed: true });
  assert.equal(one(m, bytes(0x80, 0x0f, 0, 0, 0, 0, 0, 0)).raw, "-2048");
  // Bytes 7F F0 -> 0111 1111 1111 = 0x7FF = 2047 (the largest positive).
  assert.equal(one(m, bytes(0x7f, 0xf0, 0, 0, 0, 0, 0, 0)).raw, "2047");
});

test("decode: 64-bit float arithmetic as cantools (raw 3 x 0.1 = 0.30000000000000004, not 0.3)", () => {
  // cantools LinearConversion computes raw * scale + offset in 64-bit floats; 3 * 0.1 rounds to 0.30000000000000004.
  const s = sig({ name: "F", startBit: 0, length: 8, factor: 0.1, factorText: "0.1" });
  assert.equal(one(s, bytes(3, 0, 0, 0, 0, 0, 0, 0)).phys, 0.30000000000000004);
  // A whole-number offset with a fractional factor: 200 x 0.25 - 40 = 10 exactly.
  const t = sig({ name: "G", startBit: 0, length: 8, factor: 0.25, offset: -40, factorText: "0.25", offsetText: "-40" });
  assert.equal(one(t, bytes(200, 0, 0, 0, 0, 0, 0, 0)).phys, 10);
});

test("decode: 64-bit unsigned all ones keeps every bit in the raw text; physical rounded with a note", () => {
  const s = sig({ name: "U64", startBit: 0, length: 64 });
  const all = bytes(255, 255, 255, 255, 255, 255, 255, 255);
  assert.equal(extractRaw(s, all, 8), 18446744073709551615n);
  const d = one(s, all);
  assert.equal(d.raw, "18446744073709551615");
  assert.equal(d.phys, 18446744073709551616); // 2^64, the nearest 64-bit float
  assert.equal(d.note, "raw value above 2^53: physical value rounded");
  // Signed 64-bit all ones = -1, exact, no note.
  const s2 = sig({ name: "S64", startBit: 0, length: 64, signed: true });
  assert.deepEqual(one(s2, all), { name: "S64", raw: "-1", phys: -1, unit: "" });
  // Signed 64-bit sign bit only (byte 7 = 0x80, Intel): -2^63 = -9223372036854775808 (a power of two, exact as a
  // float, but above 2^53 in size, so noted).
  const d3 = one(s2, bytes(0, 0, 0, 0, 0, 0, 0, 0x80));
  assert.equal(d3.raw, "-9223372036854775808");
  assert.equal(d3.phys, -9223372036854775808);
  assert.equal(d3.note, "raw value above 2^53: physical value rounded");
});

test("decode: 2^53 + 1 is kept exactly in the raw text", () => {
  // Intel 0|54@1+: 2^53 + 1 = bit 53 and bit 0 set: byte 0 = 0x01, byte 6 = 0x20 (bit 53 = byte 6 bit 5).
  const s = sig({ name: "X", startBit: 0, length: 54 });
  const d = one(s, bytes(1, 0, 0, 0, 0, 0, 0x20, 0));
  assert.equal(d.raw, "9007199254740993");
  assert.equal(d.phys, 9007199254740992);
  assert.equal(d.note, "raw value above 2^53: physical value rounded");
});

test("decode: whole-number factor gives an exact integer, noted when it passes 2^53", () => {
  // 40-bit raw 0xFFFFFFFFFF = 1099511627775. cantools multiplies whole-number factors as exact Python integers.
  // x 100001 = 109952262289127775: above 2^53 and odd, so no 64-bit float holds it: rounded, with a note.
  // x 100000 = 109951162777500000: also above 2^53, but a multiple of 16, the float spacing between 2^56 and 2^57
  // (109951162777500000 / 16 = 6871947673593750), so the float is exact and there is no note.
  const s = sig({ name: "W", startBit: 0, length: 40, factor: 100001 });
  const d = one(s, bytes(255, 255, 255, 255, 255, 0, 0, 0));
  assert.equal(d.raw, "1099511627775");
  assert.equal(d.phys, Number(109952262289127775n));
  assert.equal(d.note, "physical value above 2^53: rounded");
  const s2 = sig({ name: "W2", startBit: 0, length: 40, factor: 100000 });
  const d2 = one(s2, bytes(255, 255, 255, 255, 255, 0, 0, 0));
  assert.equal(d2.phys, 109951162777500000);
  assert.equal(d2.note, undefined);
});

test("decode: IEEE 754 float32 and float64 signals (SIG_VALTYPE_ 1 and 2)", () => {
  // 1.5 as a single = 0x3FC00000. Intel at 0: bytes little-endian 00 00 C0 3F.
  const f = sig({ name: "F32", startBit: 0, length: 32, valueType: "float32" });
  assert.deepEqual(one(f, bytes(0, 0, 0xc0, 0x3f, 0, 0, 0, 0)), { name: "F32", raw: "1.5", phys: 1.5, unit: "" });
  // Motorola 7|32@0: bytes big-endian 3F C0 00 00 = 1.5; scaled x 2 + 1 = 4.
  const fm = sig({ name: "F32M", startBit: 7, length: 32, valueType: "float32", byteOrder: "motorola", factor: 2, offset: 1 });
  assert.equal(one(fm, bytes(0x3f, 0xc0, 0, 0, 0, 0, 0, 0)).phys, 4);
  // 0.1 as a single is 0.100000001490116119384765625; shortest text of that value as a double: 0.10000000149011612
  // (cantools gives the same Python float). 0.1f = 0x3DCCCCCD.
  assert.equal(one(f, bytes(0xcd, 0xcc, 0xcc, 0x3d, 0, 0, 0, 0)).raw, "0.10000000149011612");
  // -2.5 as a double = 0xC004000000000000. Intel at 0: 00 00 00 00 00 00 04 C0.
  const d = sig({ name: "F64", startBit: 0, length: 64, valueType: "float64" });
  assert.deepEqual(one(d, bytes(0, 0, 0, 0, 0, 0, 0x04, 0xc0)), { name: "F64", raw: "-2.5", phys: -2.5, unit: "" });
  // NaN (0x7FC00000) and infinity (0x7F800000): no physical value, a note says why.
  const n = one(f, bytes(0, 0, 0xc0, 0x7f, 0, 0, 0, 0));
  assert.equal(n.raw, "NaN");
  assert.equal(n.phys, null);
  assert.match(n.note ?? "", /not a number/);
  const inf = one(f, bytes(0, 0, 0x80, 0x7f, 0, 0, 0, 0));
  assert.equal(inf.raw, "Infinity");
  assert.equal(inf.phys, null);
  // extractRaw gives the bit pattern for a float signal.
  assert.equal(extractRaw(f, bytes(0, 0, 0xc0, 0x3f), 4), 0x3fc00000n);
  // A float marked 32 bits but 16 long: not decoded.
  const bad = sig({ name: "Bad", startBit: 0, length: 16, valueType: "float32" });
  assert.equal(one(bad, bytes(0, 0, 0, 0, 0, 0, 0, 0)).phys, null);
});

test("decode: value table text by raw value", () => {
  const s = sig({ name: "Gear", startBit: 0, length: 4, values: [["0", "Park"], ["1", "Reverse"], ["15", "Error"]] });
  assert.deepEqual(one(s, bytes(0x01, 0, 0, 0, 0, 0, 0, 0)), { name: "Gear", raw: "1", phys: 1, unit: "", text: "Reverse" });
  assert.equal(one(s, bytes(0x0f, 0, 0, 0, 0, 0, 0, 0)).text, "Error");
  assert.equal(one(s, bytes(0x05, 0, 0, 0, 0, 0, 0, 0)).text, undefined);
  // Signed raw -1 matches "-1".
  const t = sig({ name: "St", startBit: 0, length: 4, signed: true, values: [["-1", "Not available"]] });
  assert.equal(one(t, bytes(0x0f, 0, 0, 0, 0, 0, 0, 0)).text, "Not available");
});

test("decode: frame shorter than the signal gives no value (never 0)", () => {
  // DBC length 8, frame of 2 bytes. Intel 8|16 needs bytes 1 and 2: missing byte 2.
  const a = sig({ name: "A", startBit: 8, length: 16 });
  const b = sig({ name: "B", startBit: 0, length: 8 });
  const m = msg([b, a]);
  const r = decodeMessage(m, bytes(0x11, 0x22, 0x33, 0x44, 0, 0, 0, 0), 2);
  assert.deepEqual(r, [
    { name: "B", raw: "17", phys: 17, unit: "" },
    { name: "A", raw: "", phys: null, unit: "", note: "frame shorter than the signal" },
  ]);
  assert.equal(extractRaw(a, bytes(0x11, 0x22, 0x33), 2), null);
  // Motorola 23|8@0 = byte 2 alone; frame of 2 bytes -> null; 3 bytes -> 0x33.
  const c = sig({ name: "C", startBit: 23, length: 8, byteOrder: "motorola" });
  assert.equal(extractRaw(c, bytes(0x11, 0x22, 0x33), 2), null);
  assert.equal(extractRaw(c, bytes(0x11, 0x22, 0x33), 3), 0x33n);
  // A Motorola signal whose MSB is in byte 0 but which runs into byte 1: 3|8@0 needs 2 bytes.
  const d = sig({ name: "D", startBit: 3, length: 8, byteOrder: "motorola" });
  assert.equal(extractRaw(d, bytes(0xff), 1), null);
  // len above data.length: only the bytes that exist count.
  assert.equal(extractRaw(c, bytes(0x11, 0x22), 8), null);
});

test("decode: simple multiplexing (M / m<k>)", () => {
  // SG_ Mux M : 0|8@1+ ; SG_ A m0 : 8|8@1+ ; SG_ B m1 : 8|16@1+ ; SG_ C : 56|8@1+
  const m = msg([
    sig({ name: "Mux", startBit: 0, length: 8, mux: { selector: true, when: null } }),
    sig({ name: "A", startBit: 8, length: 8, mux: { selector: false, when: 0 } }),
    sig({ name: "B", startBit: 8, length: 16, mux: { selector: false, when: 1 } }),
    sig({ name: "C", startBit: 56, length: 8 }),
  ]);
  const names = (d: Uint8Array) => decodeMessage(m, d, 8).map((s) => `${s.name}=${s.raw}`);
  assert.deepEqual(names(bytes(0, 5, 6, 0, 0, 0, 0, 9)), ["Mux=0", "A=5", "C=9"]);
  // B = bytes 1..2 little-endian = 0x0605 = 1541.
  assert.deepEqual(names(bytes(1, 5, 6, 0, 0, 0, 0, 9)), ["Mux=1", "B=1541", "C=9"]);
  // An undefined selector value: only the multiplexor and the plain signals.
  assert.deepEqual(names(bytes(7, 5, 6, 0, 0, 0, 0, 9)), ["Mux=7", "C=9"]);
  // A frame too short for the multiplexor: it is listed with no value; its signals are left out.
  const m2 = msg([
    sig({ name: "Mux", startBit: 8, length: 8, mux: { selector: true, when: null } }),
    sig({ name: "A", startBit: 0, length: 8, mux: { selector: false, when: 0 } }),
  ]);
  assert.deepEqual(decodeMessage(m2, bytes(0), 1), [{ name: "Mux", raw: "", phys: null, unit: "", note: "frame shorter than the signal" }]);
});

test("decode: extended multiplexing (m<k>M, SG_MUL_VAL_ ranges decide)", () => {
  // Cascade: Mux1 M at byte 0; Mux2 m1M at byte 1 (present when Mux1 = 1); S m3 under Mux2 with
  // SG_MUL_VAL_ S Mux2 3-5 ; and T m0 with SG_MUL_VAL_ T Mux1 2-4, 9-9 (ranges decide, not m0).
  const m = msg([
    sig({ name: "Mux1", startBit: 0, length: 8, mux: { selector: true, when: null } }),
    sig({ name: "Mux2", startBit: 8, length: 8, mux: { selector: true, when: 1 }, muxRanges: [{ selector: "Mux1", ranges: [[1, 1]] }] }),
    sig({ name: "S", startBit: 16, length: 8, mux: { selector: false, when: 3 }, muxRanges: [{ selector: "Mux2", ranges: [[3, 5]] }] }),
    sig({ name: "T", startBit: 24, length: 8, mux: { selector: false, when: 0 }, muxRanges: [{ selector: "Mux1", ranges: [[2, 4], [9, 9]] }] }),
  ]);
  const names = (d: Uint8Array) => decodeMessage(m, d, 8).map((s) => s.name).join(",");
  assert.equal(names(bytes(1, 3, 0, 0, 0, 0, 0, 0)), "Mux1,Mux2,S");
  assert.equal(names(bytes(1, 5, 0, 0, 0, 0, 0, 0)), "Mux1,Mux2,S");
  assert.equal(names(bytes(1, 6, 0, 0, 0, 0, 0, 0)), "Mux1,Mux2");
  // Mux1 = 0: Mux2 absent, so S absent even though byte 1 holds 3; T needs Mux1 in 2-4 or 9: absent (m0 ignored).
  assert.equal(names(bytes(0, 3, 0, 0, 0, 0, 0, 0)), "Mux1");
  assert.equal(names(bytes(3, 3, 0, 0, 0, 0, 0, 0)), "Mux1,T");
  assert.equal(names(bytes(9, 3, 0, 0, 0, 0, 0, 0)), "Mux1,T");
  assert.equal(names(bytes(5, 3, 0, 0, 0, 0, 0, 0)), "Mux1");
});

test("decode: two multiplexors and no SG_MUL_VAL_: m<k> signals decoded in every frame, with a note (as cantools)", () => {
  const m = msg([
    sig({ name: "M1", startBit: 0, length: 8, mux: { selector: true, when: null } }),
    sig({ name: "M2", startBit: 8, length: 8, mux: { selector: true, when: null } }),
    sig({ name: "A", startBit: 16, length: 8, mux: { selector: false, when: 2 } }),
  ]);
  const r = decodeMessage(m, bytes(0, 0, 7, 0, 0, 0, 0, 0), 8);
  assert.equal(r.length, 3);
  assert.match(r[2].note ?? "", /no single multiplexor/);
});

test("decode: CAN FD 64-byte frame and a 1785-byte transport payload", () => {
  const fd = new Uint8Array(64);
  // Intel 500|12@1+: start bit 500 = byte 62 bit 4; 4 low bits from byte 62 bits 4..7, 8 high from byte 63.
  // byte 62 = 0xA0 (bits 7..4 = 1010 = 0xA), byte 63 = 0xBC -> 0xBCA = 3018.
  fd[62] = 0xa0; fd[63] = 0xbc;
  const i = sig({ name: "I", startBit: 500, length: 12 });
  assert.equal(extractRaw(i, fd, 64), 3018n);
  // Motorola 503|12@0+: MSB = byte 62 bit 7 -> network bits of byte 62 then high nibble of byte 63: 0xA0B = 2571.
  const mo = sig({ name: "Mo", startBit: 503, length: 12, byteOrder: "motorola" });
  assert.equal(extractRaw(mo, fd, 64), 0xa0bn);
  // Same frame cut to 48 bytes: both out of reach.
  assert.equal(extractRaw(i, fd, 48), null);
  // Intel 64-bit at an odd shift across 9 bytes: 4|64@1+ over bytes 0..8. Set bytes 0..8 to F0 FF .. FF 0F:
  // bits 4..7 of byte 0 (1111), bytes 1..7 all ones, bits 0..3 of byte 8 (1111) -> all 64 bits set.
  const w = new Uint8Array(12);
  w.set([0xf0, 255, 255, 255, 255, 255, 255, 255, 0x0f]);
  const s64 = sig({ name: "W", startBit: 4, length: 64 });
  assert.equal(extractRaw(s64, w, 12), 0xffffffffffffffffn);
  w[8] = 0x07; // clear the top bit (byte 8 bit 3 = bit 67 = value bit 63)
  assert.equal(extractRaw(s64, w, 12), 0x7fffffffffffffffn);
  // A long transport payload (J1939 up to 1785 bytes, indexes 0..1784): Intel 14272|16@1+ starts at byte 1784
  // bit 0 (14272 = 8 x 1784) and needs bytes 1784 and 1785: one byte past the end, so no value.
  const tp = new Uint8Array(1785);
  tp[1783] = 0x34; tp[1784] = 0x12;
  assert.equal(extractRaw(sig({ name: "L", startBit: 14272, length: 16 }), tp, 1785), null);
  // 14264|16@1+ = byte 1783 bit 0: bytes 1783 (low) and 1784 (high) = 0x1234.
  assert.equal(extractRaw(sig({ name: "L2", startBit: 14264, length: 16 }), tp, 1785), 0x1234n);
});

test("decode: bytes after len are never used", () => {
  const s = sig({ name: "S", startBit: 0, length: 16 });
  assert.equal(extractRaw(s, bytes(1, 2, 3, 4), 1), null);
  assert.equal(extractRaw(s, bytes(1, 2, 3, 4), 2), 0x0201n);
});

test("decode: whole-number factor written as a decimal (cantools: exact integer arithmetic either way)", () => {
  // cantools' factory picks exact integer scaling when factor and offset are whole numbers, even "2.0".
  const s = sig({ name: "S", startBit: 0, length: 8, factor: 2, offset: -100, factorText: "2.0", offsetText: "-100" });
  assert.equal(one(s, bytes(77, 0, 0, 0, 0, 0, 0, 0)).phys, 54);
});

test("decode: a multiplexor marked plain M is tied to its parent by SG_MUL_VAL_ (as in cantools-written files)", () => {
  // SG_ MUX_A M : 0|8 ; SG_ MUX_B M : 8|8 with SG_MUL_VAL_ MUX_B MUX_A 2-2 ; SG_ X m0 : 16|8 with SG_MUL_VAL_ X MUX_B 0-0.
  const m = msg([
    sig({ name: "X", startBit: 16, length: 8, mux: { selector: false, when: 0 }, muxRanges: [{ selector: "MUX_B", ranges: [[0, 0]] }] }),
    sig({ name: "MUX_B", startBit: 8, length: 8, mux: { selector: true, when: null }, muxRanges: [{ selector: "MUX_A", ranges: [[2, 2]] }] }),
    sig({ name: "MUX_A", startBit: 0, length: 8, mux: { selector: true, when: null } }),
  ]);
  const names = (d: Uint8Array) => decodeMessage(m, d, 8).map((s) => s.name).join(",");
  assert.equal(names(bytes(2, 0, 0, 0, 0, 0, 0, 0)), "X,MUX_B,MUX_A");
  assert.equal(names(bytes(1, 0, 0, 0, 0, 0, 0, 0)), "MUX_A");
  assert.equal(names(bytes(2, 1, 0, 0, 0, 0, 0, 0)), "MUX_B,MUX_A");
});

test("decode: a physical value beyond the 64-bit float range is not shown", () => {
  // float64 1e300 (0x7E37E43C8800759C) x factor 1e10 = 1e310, past the largest double (about 1.8e308).
  const s = sig({ name: "Big", startBit: 7, length: 64, byteOrder: "motorola", valueType: "float64", factor: 1e10, factorText: "1e10" });
  const d = one(s, bytes(0x7e, 0x37, 0xe4, 0x3c, 0x88, 0x00, 0x75, 0x9c));
  assert.equal(d.raw, "1e+300");
  assert.equal(d.phys, null);
  assert.match(d.note ?? "", /beyond the 64-bit float range/);
});

test("decode: a whole-number factor whose product is beyond the float range is not shown, and does not throw", () => {
  // Found by the independent check of the DBC writer (O1): SG_ S : 0|32@1+ (1e300,0), raw 4294967295. The exact
  // product 4294967295 x 10^300 is beyond the largest double; it used to throw on BigInt(Infinity).
  const s = sig({ name: "S", startBit: 0, length: 32, factor: 1e300, factorText: "1e300" });
  const d = one(s, bytes(0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0));
  assert.equal(d.raw, "4294967295");
  assert.equal(d.phys, null);
  assert.match(d.note ?? "", /beyond the 64-bit float range/);
  // The same through the other paths: a 64-bit raw value (bigint), and a factor with an offset that is not whole.
  const s64 = sig({ name: "S64", startBit: 0, length: 64, factor: 1e300, factorText: "1e300" });
  assert.equal(one(s64, bytes(0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff)).phys, null);
  const sOff = sig({ name: "SOff", startBit: 0, length: 32, factor: 1e300, factorText: "1e300", offset: 0.5, offsetText: "0.5" });
  assert.equal(one(sOff, bytes(0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0)).phys, null);
  const s64Off = sig({ name: "S64Off", startBit: 0, length: 64, factor: 1e300, factorText: "1e300", offset: 0.5, offsetText: "0.5" });
  assert.equal(one(s64Off, bytes(0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff)).phys, null);
});

// ---- Independent check of the database parts, 20 Dec 2026 ---------------------------------------------------------

test("decode F3: a start bit of 2^31 or more is not cut to 32 bits", () => {
  // 4294967296 = 2^32: with 32-bit >> and & it became bit 0 and read byte 0 (0x11 = 17). It needs byte 2^29.
  const data = bytes(0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88);
  for (const s of [
    sig({ name: "a", startBit: 4294967296, length: 8 }),
    sig({ name: "b", startBit: 2147483656, length: 8 }),
    sig({ name: "c", startBit: 4294967303, length: 8, byteOrder: "motorola" }),
  ]) {
    assert.equal(extractRaw(s, data, 8), null, s.name);
    const d = decodeMessage(msg([s], 8), data, 8)[0];
    assert.equal(d.raw, "");
    assert.equal(d.phys, null);
    assert.match(d.note ?? "", /^frame shorter than the signal/);
  }
});

test("decode F8: a whole-number result above 2^53 from a non-integer factor carries a note", () => {
  // SG_ S : 7|56@0- (1.5,0). Motorola from byte 0 bit 7 for 56 bits = bytes 0..6 big-endian: 0x18D55CCBFB0A6A =
  // 6989993976990314 (top bit 0: positive). Exact physical value 6989993976990314 x 1.5 = 10484990965485471; the
  // nearest 64-bit float is 10484990965485472, as cantools gives.
  const s = sig({ name: "S", startBit: 7, length: 56, byteOrder: "motorola", signed: true, factor: 1.5, factorText: "1.5" });
  const d = one(s, bytes(0x18, 0xd5, 0x5c, 0xcb, 0xfb, 0x0a, 0x6a, 0));
  assert.deepEqual(d, { name: "S", raw: "6989993976990314", phys: 10484990965485472, unit: "", note: "physical value above 2^53: may be rounded" });
  // Below 2^53 there is no note.
  assert.equal(one(s, bytes(0, 0, 0, 0, 0, 0, 3, 0)).note, undefined);
});

test("decode F2: a signal whose multiplexor is missing is listed with no value and a note; so are the signals under it", () => {
  // X is selected by S2 (not in the message), Y by X, Z by S1 = 1; W names itself.
  const m = msg([
    sig({ name: "S1", startBit: 0, length: 4, mux: { selector: true, when: null } }),
    sig({ name: "X", startBit: 8, length: 8, mux: { selector: true, when: 1 }, muxRanges: [{ selector: "S2", ranges: [[1, 1]] }] }),
    sig({ name: "Y", startBit: 16, length: 8, mux: { selector: false, when: 2 }, muxRanges: [{ selector: "X", ranges: [[2, 2]] }] }),
    sig({ name: "Z", startBit: 24, length: 8, mux: { selector: false, when: 1 }, muxRanges: [{ selector: "S1", ranges: [[1, 1]] }] }),
    sig({ name: "W", startBit: 32, length: 8, mux: { selector: false, when: 1 }, muxRanges: [{ selector: "W", ranges: [[1, 1]] }] }),
  ]);
  const r = decodeMessage(m, bytes(1, 2, 3, 4, 5, 0, 0, 0), 8);
  assert.deepEqual(r.map((v) => [v.name, v.raw, v.phys, v.note]), [
    ["S1", "1", 1, undefined],
    ["X", "", null, "its multiplexor S2 is not in the database: presence not known"],
    ["Y", "", null, "the presence of its multiplexor X is not known, so neither is its own"],
    ["Z", "4", 4, undefined],
    ["W", "", null, "named as its own multiplexor: presence not known"],
  ]);
  // A condition known to fail wins over one that is not known: with S1 = 0, a signal needing S1 = 1 and S2 is absent.
  const m2 = msg([
    sig({ name: "S1", startBit: 0, length: 4, mux: { selector: true, when: null } }),
    sig({ name: "V", startBit: 8, length: 8, mux: { selector: false, when: 1 }, muxRanges: [{ selector: "S2", ranges: [[1, 1]] }, { selector: "S1", ranges: [[1, 1]] }] }),
  ]);
  assert.deepEqual(decodeMessage(m2, bytes(0, 9), 2).map((v) => v.name), ["S1"]);
  assert.deepEqual(decodeMessage(m2, bytes(1, 9), 2).map((v) => [v.name, v.raw]), [["S1", "1"], ["V", ""]]);
});
