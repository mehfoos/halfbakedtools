import { test } from "node:test";
import assert from "node:assert/strict";
import { splitId, decodeName, decodeRequest, PGN_DM1, PGN_DM2, PGN_TP_CM, PGN_TP_DT, PGN_REQUEST, PGN_ADDRESS_CLAIM } from "./j1939.ts";

test("j1939: protocol numbers (hex = decimal, worked by hand)", () => {
  assert.equal(PGN_TP_CM, 60416);         // 0xEC00 = 236 x 256 = 60416
  assert.equal(PGN_TP_DT, 60160);         // 0xEB00 = 235 x 256 = 60160
  assert.equal(PGN_REQUEST, 59904);       // 0xEA00 = 234 x 256 = 59904
  assert.equal(PGN_ADDRESS_CLAIM, 60928); // 0xEE00 = 238 x 256 = 60928
  assert.equal(PGN_DM1, 0xfeca);          // 254 x 256 + 202 = 65226
  assert.equal(PGN_DM2, 0xfecb);          // 65227
});

test("j1939: splitId on a PDU2 identifier (the DM1 identifier 0x18FECA0B from the CSS DM1 example)", () => {
  // 0x18FECA0B: top byte 0x18 = 0b0001_1000 holds bits 31-24; bits 28-26 = 110 = 6; bit 25 = 0; bit 24 = 0.
  // PF = 0xFE = 254 >= 240: PDU2, so PS 0xCA is a group extension and part of the PGN: 0xFECA = 65226.
  assert.deepEqual(splitId(0x18feca0b), { priority: 6, edp: 0, dp: 0, pf: 0xfe, ps: 0xca, sa: 0x0b, pgn: 65226, da: null });
});

test("j1939: splitId on a PDU1 identifier (a request to the global address)", () => {
  // 0x18EAFF00: priority 6, PF 0xEA = 234 < 240: PDU1, PS 0xFF is the destination; PGN = 0xEA00 = 59904.
  assert.deepEqual(splitId(0x18eaff00), { priority: 6, edp: 0, dp: 0, pf: 0xea, ps: 0xff, sa: 0x00, pgn: 0xea00, da: 0xff });
});

test("j1939: splitId with the EDP and DP bits set", () => {
  // priority 3 (011 << 26 = 0x0C000000) + EDP (1 << 25 = 0x02000000) + DP (1 << 24 = 0x01000000) = 0x0F000000;
  // PF 0x12 (PDU1), PS 0x34, SA 0x56 -> 0x0F123456. PGN = 1 << 17 | 1 << 16 | 0x12 << 8 = 0x20000 + 0x10000 + 0x1200.
  assert.deepEqual(splitId(0x0f123456), { priority: 3, edp: 1, dp: 1, pf: 0x12, ps: 0x34, sa: 0x56, pgn: 0x31200, da: 0x34 });
  // PDU2 on data page 1: 0x19F00410: 0x19 = 0b0001_1001: priority 110 = 6, EDP 0, DP 1; PF 0xF0, PS 0x04 in the PGN.
  assert.deepEqual(splitId(0x19f00410), { priority: 6, edp: 0, dp: 1, pf: 0xf0, ps: 0x04, sa: 0x10, pgn: 0x1f004, da: null });
  // PF 239 is the last PDU1 value, 240 the first PDU2 value.
  assert.equal(splitId(0x00ef1200).da, 0x12);
  assert.equal(splitId(0x00ef1200).pgn, 0xef00);
  assert.equal(splitId(0x00f01200).da, null);
  assert.equal(splitId(0x00f01200).pgn, 0xf012);
});

test("j1939: splitId ignores bits above bit 28", () => {
  assert.deepEqual(splitId(0x98feca0b), splitId(0x18feca0b));
  assert.deepEqual(splitId(0xe0000000), { priority: 0, edp: 0, dp: 0, pf: 0, ps: 0, sa: 0, pgn: 0, da: 0 });
});

test("j1939: decodeName, every field a different value, worked by hand", () => {
  // Chosen fields: identity 0x12345, manufacturer 0x2AB, ECU instance 5, function instance 0x13, function 0x81,
  // reserved 0, vehicle system 0x55, vehicle system instance 0xA, industry group 3, arbitrary address capable 1.
  // Low 32 bits:  identity 0x12345 | manufacturer 0x2AB << 21 (= 0x55600000)                      = 0x55612345
  // High 32 bits (bit 32 of the NAME = bit 0 here): 5 | 0x13 << 3 (0x98) | 0x81 << 8 (0x8100) | 0 << 16
  //   | 0x55 << 17 (0xAA0000) | 0xA << 24 (0x0A000000) | 3 << 28 (0x30000000) | 1 << 31 (0x80000000) = 0xBAAA819D
  // Sent least significant byte first: 45 23 61 55 9D 81 AA BA.
  const data = new Uint8Array([0x45, 0x23, 0x61, 0x55, 0x9d, 0x81, 0xaa, 0xba]);
  const want = {
    identity: 0x12345, manufacturer: 0x2ab, ecuInstance: 5, functionInstance: 0x13, func: 0x81,
    vehicleSystem: 0x55, vehicleSystemInstance: 0xa, industryGroup: 3, arbitraryAddressCapable: 1,
    hex: "BAAA819D55612345",
  };
  assert.deepEqual(decodeName(data, 0), want);
  // The same NAME at an offset.
  const shifted = new Uint8Array(11);
  shifted.set(data, 3);
  assert.deepEqual(decodeName(shifted, 3), want);
});

test("j1939: decodeName on all-ones and all-zero NAMEs (field widths add up to 64 bits with the reserved bit)", () => {
  // All ones: every field at its maximum: 2^21-1, 2^11-1, 7, 31, 255, 127, 15, 7, 1.
  assert.deepEqual(decodeName(new Uint8Array(8).fill(0xff), 0), {
    identity: 0x1fffff, manufacturer: 0x7ff, ecuInstance: 7, functionInstance: 31, func: 255,
    vehicleSystem: 127, vehicleSystemInstance: 15, industryGroup: 7, arbitraryAddressCapable: 1, hex: "FFFFFFFFFFFFFFFF",
  });
  // Only the reserved bit (bit 48 = byte 7 of the 8, bit 0): every reported field is 0.
  const r = decodeName(new Uint8Array([0, 0, 0, 0, 0, 0, 0x01, 0]), 0);
  assert.equal(r.vehicleSystem, 0);
  assert.equal(r.func, 0);
  assert.equal(r.hex, "0001000000000000");
});

test("j1939: decodeName needs 8 bytes", () => {
  assert.throws(() => decodeName(new Uint8Array(7), 0), RangeError);
  assert.throws(() => decodeName(new Uint8Array(8), 1), RangeError);
});

test("j1939: decodeRequest (CSS example payload E5 FE 00)", () => {
  // Low byte first: 0xE5 + 0xFE << 8 + 0x00 << 16 = 0xFEE5 = 65253.
  assert.equal(decodeRequest(new Uint8Array([0xe5, 0xfe, 0x00]), 3), 65253);
  // Padded to 8 bytes: the extra bytes are ignored.
  assert.equal(decodeRequest(new Uint8Array([0x00, 0xee, 0x00, 0xff, 0xff, 0xff, 0xff, 0xff]), 8), 0xee00);
  // A requested PGN on data page 1 with EDP: 0x03 in the third byte -> 0x3FEE5 (value as sent).
  assert.equal(decodeRequest(new Uint8Array([0xe5, 0xfe, 0x03]), 3), 0x3fee5);
  assert.equal(decodeRequest(new Uint8Array([0xe5, 0xfe]), 2), null);
  assert.equal(decodeRequest(new Uint8Array([0xe5, 0xfe, 0x00]), 2), null);
});

test("j1939 (F9): values outside the PGN range and the reserved bit are marked", async () => {
  const { MAX_PGN, requestNote, reservedBitSet, RESERVED_BIT_NOTE } = await import("./j1939.ts");
  assert.equal(MAX_PGN, 0x3ffff);
  assert.equal(decodeRequest(new Uint8Array([0xe5, 0xfe, 0xff]), 3), 16776933);
  assert.equal(requestNote(16776933), "the value asked for, 16776933 (0xFFFEE5), is above 0x3FFFF, the largest 18-bit PGN, so it is not a PGN");
  assert.equal(requestNote(0x3ffff), null);
  assert.equal(requestNote(0xfee5), null);
  assert.equal(reservedBitSet(0x1af00400), true);
  assert.equal(reservedBitSet(0x19f00400), false);
  assert.equal(reservedBitSet(0x18fef100), false);
  assert.equal(RESERVED_BIT_NOTE, "reserved bit (bit 25) set; J1939 reading not confirmed");
});

test("(F15) pretty_j1939's licence is shipped in full and named in every file that follows pretty_j1939", async () => {
  const { readFileSync } = await import("node:fs");
  const lic = readFileSync(new URL("../public/licenses/pretty_j1939-LICENSE.txt", import.meta.url), "utf8");
  assert.match(lic, /^\s+Apache License\n\s+Version 2\.0, January 2004\n/);
  assert.match(lic, /4\. Redistribution\./);
  assert.match(lic, /END OF TERMS AND CONDITIONS/);
  assert.equal(lic.split("\n").length, 202); // 201 lines, as in pretty_j1939 at commit 8dcd955
  for (const f of ["j1939.ts", "tp.ts", "dm.ts", "annex.ts"]) {
    const head = readFileSync(new URL(`./${f}`, import.meta.url), "utf8").slice(0, 4000);
    assert.match(head, /Copyright \(c\) 2019-2026 National Motor Freight Traffic Association Inc\./, f);
    assert.match(head, /public\/licenses\/pretty_j1939-LICENSE\.txt/, f);
  }
});
