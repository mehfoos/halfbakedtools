import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeDm } from "./dm.ts";

const bytes = (...b: number[]) => new Uint8Array(b);
const dm = (...b: number[]) => decodeDm(bytes(...b), b.length);

test("dm: CSS example with no active DTC (lamp bytes 00 FF, all-zero DTC, 2 bytes 0xFF)", () => {
  const r = dm(0x00, 0xff, 0x00, 0x00, 0x00, 0x00, 0xff, 0xff);
  // 0x00: every status field 00 = 0. 0xFF: every flash field 11 = 3.
  assert.deepEqual(r, {
    lamps: { mil: 0, rsl: 0, awl: 0, pl: 0, milFlash: 3, rslFlash: 3, awlFlash: 3, plFlash: 3 },
    dtcs: [],
    note: "no active fault codes",
  });
});

test("dm: CSS example with one DTC (lamp byte 0xC7, DTC E7 0A 0D 02)", () => {
  // Lamp byte 0xC7 = 11 00 01 11: MIL (bits 7-6) 3, red stop (5-4) 0, amber (3-2) 1, protect (1-0) 3.
  // Flash byte 0xFF (not given on the page; chosen here): all 3.
  // SPN = 0xE7 | 0x0A << 8 | (0x0D & 0xE0 = 0) << 11 = 0x0AE7 = 2791. FMI = 0x0D & 0x1F = 13.
  // Byte 6 = 0x02: CM = bit 7 = 0, OC = 0x02 & 0x7F = 2. The page gives SPN 2791, FMI 13, OC 2.
  const r = dm(0xc7, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0xff, 0xff);
  assert.deepEqual(r, {
    lamps: { mil: 3, rsl: 0, awl: 1, pl: 3, milFlash: 3, rslFlash: 3, awlFlash: 3, plFlash: 3 },
    dtcs: [{ spn: 2791, fmi: 13, cm: 0, oc: 2, raw: "E7 0A 0D 02" }],
  });
});

test("dm: every lamp and flash field a different value", () => {
  // Status 0x1B = 00 01 10 11: MIL 0, red stop 1, amber 2, protect 3. Flash 0xE4 = 11 10 01 00: 3, 2, 1, 0.
  const r = dm(0x1b, 0xe4, 0, 0, 0, 0, 0xff, 0xff);
  assert.deepEqual(r.lamps, { mil: 0, rsl: 1, awl: 2, pl: 3, milFlash: 3, rslFlash: 2, awlFlash: 1, plFlash: 0 });
});

test("dm: the top 3 SPN bits in byte 5 and the largest SPN", () => {
  // 34 12 A5 05: SPN low 16 bits = 0x1234; byte 5 = 0xA5 = 101 00101: top 3 bits 101 -> (0xA0 << 11) = 0x50000;
  // SPN = 0x51234 = 332340; FMI = 00101 = 5. Byte 6 = 0x05: CM 0, OC 5.
  assert.deepEqual(dm(0, 0, 0x34, 0x12, 0xa5, 0x05).dtcs, [{ spn: 332340, fmi: 5, cm: 0, oc: 5, raw: "34 12 A5 05" }]);
  // FF FF E0 7E: SPN = 0xFFFF | 0xE0 << 11 = 0x7FFFF = 524287; FMI 0; CM 0; OC 0x7E = 126.
  assert.deepEqual(dm(0, 0, 0xff, 0xff, 0xe0, 0x7e).dtcs, [{ spn: 524287, fmi: 0, cm: 0, oc: 126, raw: "FF FF E0 7E" }]);
  // FMI 31 alone: 00 00 1F 00 (the code bytes are not all zero, so it is a DTC with SPN 0).
  assert.deepEqual(dm(0, 0, 0, 0, 0x1f, 0).dtcs, [{ spn: 0, fmi: 31, cm: 0, oc: 0, raw: "00 00 1F 00" }]);
});

test("dm: occurrence count 127 is shown as given", () => {
  // Byte 6 = 0x7F: CM 0, OC 127.
  assert.equal(dm(0, 0, 0x64, 0, 0x03, 0x7f).dtcs[0].oc, 127);
});

test("dm (F8): conversion method 1 -> no SPN, FMI or occurrence count; the 4 bytes as sent, with a note", () => {
  // 10 00 03 81: byte 6 = 0x81: CM (bit 7) = 1. No source read gives the FMI and OC places under CM = 1.
  const r = dm(0x04, 0xff, 0x10, 0x00, 0x03, 0x81, 0xff, 0xff);
  assert.deepEqual(r.dtcs, [{
    spn: null, fmi: null, cm: 1, oc: null, raw: "10 00 03 81",
    note: "conversion method 1: the SPN uses an older layout that the message does not identify, so it is not shown; " +
      "no source read gives the places of the FMI and occurrence count under it, so they are not shown either",
  }]);
});

test("dm: a transported DM1 with three DTCs (14 bytes = 2 + 3 x 4)", () => {
  // DTC 1: 6E 00 03 01 -> SPN 0x006E = 110, FMI 3, OC 1.
  // DTC 2: BE 00 64 02 -> SPN 0x00BE | (0x64 & 0xE0 = 0x60) << 11 = 0xBE + 0x30000 = 196798, FMI 0x64 & 0x1F = 4, OC 2.
  // DTC 3: 5B 02 1F 81 -> CM 1: SPN, FMI and OC not shown.
  const r = dm(0x04, 0xff, 0x6e, 0x00, 0x03, 0x01, 0xbe, 0x00, 0x64, 0x02, 0x5b, 0x02, 0x1f, 0x81);
  assert.equal(r.note, undefined);
  assert.equal(r.dtcs.length, 3);
  assert.deepEqual(r.dtcs.slice(0, 2), [
    { spn: 110, fmi: 3, cm: 0, oc: 1, raw: "6E 00 03 01" },
    { spn: 196798, fmi: 4, cm: 0, oc: 2, raw: "BE 00 64 02" },
  ]);
  assert.deepEqual([r.dtcs[2].spn, r.dtcs[2].fmi, r.dtcs[2].oc, r.dtcs[2].raw], [null, null, null, "5B 02 1F 81"]);
});

test("dm: lengths that are not 2 + 4n", () => {
  // 11 bytes: 2 lamp bytes, 2 DTCs (8 bytes), 1 byte left over.
  const r = dm(0, 0, 0x6e, 0, 0x03, 0x01, 0x6f, 0, 0x03, 0x01, 0xaa);
  assert.equal(r.dtcs.length, 2);
  assert.equal(r.note, "11 bytes is not 2 + 4 × a whole number; the last 1 byte (AA) is not decoded");
  // A single frame whose last 2 bytes are not 0xFF.
  const s = dm(0, 0, 0x6e, 0, 0x03, 0x01, 0x00, 0x00);
  assert.equal(s.dtcs.length, 1);
  assert.match(s.note ?? "", /last 2 bytes of the single frame are 00 00/);
  // Shorter than the lamp bytes.
  assert.deepEqual(dm(0x40), { lamps: null, dtcs: [], note: "1 byte: too short for the two lamp bytes" });
  // Lamp bytes only.
  assert.equal(dm(0x40, 0xff).note, "no fault code bytes");
  // 5 bytes: lamps and 3 bytes that make no whole DTC.
  const f = dm(0x40, 0xff, 1, 2, 3);
  assert.deepEqual(f.dtcs, []);
  assert.match(f.note ?? "", /last 3 bytes \(01 02 03\) are not decoded; no fault code bytes/);
});

test("dm: an all-zero code among real ones is kept, with a note; 0xFF codes are kept as sent", () => {
  const r = dm(0, 0, 0x6e, 0, 0x03, 0x01, 0, 0, 0, 0);
  assert.equal(r.dtcs.length, 2);
  assert.match(r.dtcs[1].note ?? "", /all four bytes are zero/);
  const f = dm(0, 0, 0x6e, 0, 0x03, 0x01, 0xff, 0xff, 0xff, 0xff);
  assert.equal(f.dtcs.length, 2);
  // FF FF FF FF (F7b): nothing read from it, and no claim that an older layout is in use.
  assert.deepEqual(f.dtcs[1], { spn: null, fmi: null, cm: 1, oc: null, raw: "FF FF FF FF",
    note: "all four bytes are 0xFF: not read as a fault code (SPN, FMI and occurrence count not shown)" });
  assert.doesNotMatch(f.dtcs[1].note!, /older|layout|conversion/);
});

test("dm: len shorter than the array is respected", () => {
  const r = decodeDm(bytes(0, 0xff, 0x6e, 0, 0x03, 0x01, 0xbe, 0x00, 0x64, 0x02), 6);
  assert.equal(r.dtcs.length, 1);
  assert.equal(r.dtcs[0].spn, 110);
});

test("dm (F7a): the no-fault note of a DM2 does not say active", () => {
  const z = bytes(0x00, 0xff, 0, 0, 0, 0, 0xff, 0xff);
  assert.equal(decodeDm(z, 8).note, "no active fault codes");
  assert.equal(decodeDm(z, 8, 1).note, "no active fault codes");
  assert.equal(decodeDm(z, 8, 2).note, "no previously active fault codes");
});
