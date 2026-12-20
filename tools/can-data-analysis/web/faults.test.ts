import { test } from "node:test";
import assert from "node:assert/strict";
import { FaultTracker, DEFAULT_DM1_GAP_NS, periodEndText, TWICE_NOTE } from "./faults.ts";
import type { DmInput } from "./faults.ts";
import { decodeDm, dtcFiller } from "./dm.ts";

const S = 1e9; // one second in ns
const dm = (...b: number[]) => { const u = new Uint8Array(b); return decodeDm(u, u.length); };
// Lamp bytes used below: 0x04 = amber warning 1, others 0; 0xFF = every flash field 3; 0x00 = all 0.
// DTC bytes (hand-worked, dm.ts layout): E7 0A 0D 02 = SPN 2791, FMI 13, OC 2 (the CSS example);
// E7 0A 0D 03 = same code, OC 3; 64 00 03 01 = SPN 100, FMI 3, OC 1; 6E 00 01 7F = SPN 110, FMI 1, OC 127.
const NONE = dm(0x00, 0xff, 0, 0, 0, 0, 0xff, 0xff);           // no active code
const A = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0xff, 0xff);  // SPN 2791 FMI 13 OC 2
const A3 = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x03, 0xff, 0xff); // SPN 2791 FMI 13 OC 3
const AB = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0x64, 0x00, 0x03, 0x01); // two codes: 10 bytes, by transport
const B = dm(0x04, 0xff, 0x64, 0x00, 0x03, 0x01, 0xff, 0xff);  // SPN 100 FMI 3 OC 1

function run(seq: [number, ReturnType<typeof dm>, Partial<DmInput>?][], gap?: number): FaultTracker {
  const f = new FaultTracker(gap);
  for (const [t, result, more] of seq) f.add({ t, ch: 1, sa: 0, dm: 1, result, via: "single", ...more });
  return f;
}

test("faults: a code is active from the first DM1 that lists it to the first later DM1 that does not", () => {
  const f = run([[0, NONE], [1 * S, A], [2 * S, A], [3 * S, NONE], [4 * S, NONE]]);
  const [c] = f.faultCodes();
  assert.equal(c.key, "1:0:2791:13");
  assert.equal(c.spn, 2791); assert.equal(c.fmi, 13); assert.equal(c.cm, 0);
  assert.deepEqual(c.dm1, {
    first: 1 * S, last: 2 * S, count: 2, oc: [{ t: 1 * S, oc: 2 }],
    // Started after a DM1 (t = 0) that did not list it, so the start is known to lie after 0 and at or before 1 s.
    periods: [{ start: 1 * S, startKnown: true, lastListed: 2 * S, endKind: "not listed", end: 3 * S }],
  });
  assert.equal(c.dm2, null);
  assert.equal(periodEndText(c.dm1!.periods[0]), "no longer listed");
});

test("faults: listed in the first DM1 of the address -> start not known; lamp-only DM1 ends it", () => {
  // A DM1 that has only lamp bytes (2 bytes, no code bytes) lists no code: dm.ts says "no fault code bytes".
  const lampsOnly = dm(0x00, 0xff);
  assert.equal(lampsOnly.note, "no fault code bytes");
  const f = run([[5 * S, A], [6 * S, lampsOnly]]);
  const p = f.faultCodes()[0].dm1!.periods;
  assert.deepEqual(p, [{ start: 5 * S, startKnown: false, lastListed: 5 * S, endKind: "not listed", end: 6 * S }]);
  const a = f.addresses()[0];
  assert.equal(a.lamps1.length, 2);
  assert.deepEqual(a.lamps1[0], { first: 5 * S, last: 5 * S, count: 1, lamps: { mil: 0, rsl: 0, awl: 1, pl: 0, milFlash: 3, rslFlash: 3, awlFlash: 3, plFlash: 3 } });
  assert.equal(a.lamps1[1].lamps.awl, 0);
});

test("faults: a code that comes back gets a second period; occurrence count changes are kept as sent", () => {
  const f = run([[0, A], [1 * S, A], [2 * S, NONE], [3 * S, A3], [4 * S, A3], [5 * S, A]]);
  const c = f.faultCodes()[0];
  assert.deepEqual(c.dm1!.periods, [
    { start: 0, startKnown: false, lastListed: 1 * S, endKind: "not listed", end: 2 * S },
    { start: 3 * S, startKnown: true, lastListed: 5 * S, endKind: "open", end: null },
  ]);
  // OC 2, then 3, then 2 again: every change is kept, never "corrected" (a fall in the count is shown as sent).
  assert.deepEqual(c.dm1!.oc, [{ t: 0, oc: 2 }, { t: 3 * S, oc: 3 }, { t: 5 * S, oc: 2 }]);
  assert.equal(c.dm1!.count, 5);
  assert.equal(c.raw, "E7 0A 0D 02");
  assert.equal(periodEndText(c.dm1!.periods[1]), "still listed in the last DM1 read");
});

test("faults: lamp runs collapse; equal lamps in a row count as one entry", () => {
  const f = run([[0, A], [1 * S, A], [2 * S, A3], [3 * S, NONE]]);
  const l = f.addresses()[0].lamps1;
  assert.equal(l.length, 2);
  assert.deepEqual([l[0].first, l[0].last, l[0].count], [0, 2 * S, 3]);
  assert.deepEqual([l[1].first, l[1].last, l[1].count], [3 * S, 3 * S, 1]);
});

test("faults: a DM1 silence longer than the threshold ends the knowledge, not the code", () => {
  // Default threshold 3 s. 1 s -> 5 s is a 4 s silence.
  assert.equal(DEFAULT_DM1_GAP_NS, 3 * S);
  const f = run([[0, A], [1 * S, A], [5 * S, A], [6 * S, NONE]]);
  const c = f.faultCodes()[0];
  assert.deepEqual(c.dm1!.periods, [
    { start: 0, startKnown: false, lastListed: 1 * S, endKind: "no DM1", end: null, gapNs: 4 * S },
    { start: 5 * S, startKnown: false, lastListed: 5 * S, endKind: "not listed", end: 6 * S },
  ]);
  assert.equal(periodEndText(c.dm1!.periods[0]), "no DM1 for 4.0 s");
  assert.deepEqual(f.addresses()[0].gaps, [{ from: 1 * S, to: 5 * S }]);
});

test("faults: a silence of exactly the threshold is not a silence; the threshold can be set", () => {
  const f = run([[0, A], [3 * S, A]]);
  assert.equal(f.faultCodes()[0].dm1!.periods.length, 1);
  assert.deepEqual(f.addresses()[0].gaps, []);
  const g = run([[0, A], [3 * S, A]], 2 * S);
  assert.equal(g.faultCodes()[0].dm1!.periods.length, 2);
  assert.throws(() => new FaultTracker(0));
});

test("faults: a silence also ends knowledge of a code that was cleared during it (it is not shown as inactive)", () => {
  const f = run([[0, A], [10 * S, NONE]]);
  const p = f.faultCodes()[0].dm1!.periods;
  assert.deepEqual(p, [{ start: 0, startKnown: false, lastListed: 0, endKind: "no DM1", end: null, gapNs: 10 * S }]);
});

test("faults: two codes by transport; one drops out while the other stays", () => {
  const f = run([[0, AB, { via: "transport" }], [1 * S, B], [2 * S, B]]);
  const [b, a] = f.faultCodes(); // sorted by SPN: 100, then 2791
  assert.equal(b.spn, 100); assert.equal(a.spn, 2791);
  assert.deepEqual(a.dm1!.periods, [{ start: 0, startKnown: false, lastListed: 0, endKind: "not listed", end: 1 * S }]);
  assert.deepEqual(b.dm1!.periods, [{ start: 0, startKnown: false, lastListed: 2 * S, endKind: "open", end: null }]);
  assert.equal(f.addresses()[0].transported, 1);
});

test("faults: a code listed twice in one DM1 is counted once", () => {
  const twice = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0xe7, 0x0a, 0x0d, 0x02);
  const f = run([[0, twice]]);
  assert.equal(f.faultCodes().length, 1);
  assert.equal(f.faultCodes()[0].dm1!.count, 1);
});

test("faults: conversion method 1 codes keep their bytes and no SPN; changed bytes are another code", () => {
  // Byte 6 = 0x82: CM bit 7 = 1. dm.ts gives no SPN, FMI or OC.
  const cm1 = dm(0x00, 0xff, 0x11, 0x22, 0x33, 0x82, 0xff, 0xff);
  const cm1b = dm(0x00, 0xff, 0x11, 0x22, 0x33, 0x83, 0xff, 0xff);
  const f = run([[0, cm1], [1 * S, cm1b]]);
  const cs = f.faultCodes();
  assert.equal(cs.length, 2);
  assert.deepEqual([cs[0].key, cs[0].spn, cs[0].fmi, cs[0].cm, cs[0].raw], ["1:0:raw:11 22 33 82", null, null, 1, "11 22 33 82"]);
  assert.deepEqual(cs[0].dm1!.oc, []);
  assert.match(cs[0].notes[0], /conversion method 1/);
  assert.equal(cs[0].dm1!.periods[0].endKind, "not listed");
  assert.equal(cs[1].dm1!.periods[0].endKind, "open");
});

test("faults: codes are sorted with SPN codes first, then byte-only codes", () => {
  const cm1 = dm(0x00, 0xff, 0x11, 0x22, 0x33, 0x82, 0x64, 0x00, 0x03, 0x01);
  const cs = run([[0, cm1]]).faultCodes();
  assert.deepEqual(cs.map((c) => c.spn), [100, null]);
});

test("faults: DM2 lists over time: repeats collapse, a change starts a new entry", () => {
  const f = run([
    [0, A, { dm: 2 }], [1 * S, A3, { dm: 2 }], [2 * S, AB, { dm: 2, via: "transport" }], [3 * S, NONE, { dm: 2 }],
  ]);
  const a = f.addresses()[0];
  assert.equal(a.dm2, 4); assert.equal(a.dm1, 0);
  // A and A3 hold the same code (only its count differs): one list entry, seen twice.
  assert.deepEqual(a.dm2Lists.map((l) => [l.first, l.last, l.count, l.codes]), [
    [0, 1 * S, 2, ["1:0:2791:13"]],
    [2 * S, 2 * S, 1, ["1:0:2791:13", "1:0:100:3"]],
    [3 * S, 3 * S, 1, []],
  ]);
  // NONE decoded as DM1 says "no active fault codes" (decodeDm's default); the note is kept as given.
  assert.equal(a.dm2Lists[2].note, "no active fault codes");
  const c = f.code("1:0:2791:13")!;
  assert.equal(c.dm1, null);
  assert.deepEqual(c.dm2, { first: 0, last: 2 * S, count: 3, oc: [{ t: 0, oc: 2 }, { t: 1 * S, oc: 3 }, { t: 2 * S, oc: 2 }] });
  assert.equal(a.lamps2.length, 2);
  assert.deepEqual(a.lamps1, []);
});

test("faults: DM2 does not end DM1 periods, and DM1 does not change DM2 lists", () => {
  const f = run([[0, A], [0.5 * S, NONE, { dm: 2 }], [1 * S, A]]);
  const c = f.faultCodes()[0];
  assert.equal(c.dm1!.periods.length, 1);
  assert.equal(c.dm1!.periods[0].endKind, "open");
  assert.equal(f.addresses()[0].dm2Lists.length, 1);
});

test("faults: a DM1 too short for the lamp bytes is listed and changes nothing", () => {
  const short = dm(0x04);
  const f = run([[0, A], [1 * S, short], [2 * S, A]]);
  const a = f.addresses()[0];
  assert.deepEqual(a.unreadable, [{ t: 1 * S, dm: 1, note: "1 byte: too short for the two lamp bytes" }]);
  assert.equal(a.dm1, 3);
  assert.deepEqual(f.faultCodes()[0].dm1!.periods, [{ start: 0, startKnown: false, lastListed: 2 * S, endKind: "open", end: null }]);
});

test("faults: a message earlier than the previous one of the same kind is listed and not used", () => {
  const f = run([[2 * S, A], [1 * S, NONE], [1.5 * S, NONE, { dm: 2 }]]);
  const a = f.addresses()[0];
  assert.deepEqual(a.backwards, [{ t: 1 * S, dm: 1 }]);
  assert.equal(a.dm1, 1);
  assert.equal(a.dm2, 1);
  assert.equal(f.faultCodes()[0].dm1!.periods[0].endKind, "open");
});

test("faults: addresses and channels are tracked apart", () => {
  const f = new FaultTracker();
  f.add({ t: 0, ch: 1, sa: 0, dm: 1, result: A, via: "single" });
  f.add({ t: 0, ch: 1, sa: 3, dm: 1, result: A, via: "single" });
  f.add({ t: 0, ch: 2, sa: 0, dm: 1, result: A, via: "single" });
  f.add({ t: 1 * S, ch: 1, sa: 3, dm: 1, result: NONE, via: "single" });
  const cs = f.faultCodes();
  assert.deepEqual(cs.map((c) => [c.key, c.dm1!.periods[0].endKind]), [
    ["1:0:2791:13", "open"], ["1:3:2791:13", "not listed"], ["2:0:2791:13", "open"],
  ]);
  assert.deepEqual(f.addresses().map((a) => [a.ch, a.sa, a.dm1]), [[1, 0, 1], [1, 3, 2], [2, 0, 1]]);
});

test("faults: incremental: the result can be read part way and keeps growing", () => {
  const f = new FaultTracker();
  f.add({ t: 0, ch: 1, sa: 0, dm: 1, result: A, via: "single" });
  assert.equal(f.faultCodes()[0].dm1!.periods[0].endKind, "open");
  f.add({ t: 1 * S, ch: 1, sa: 0, dm: 1, result: NONE, via: "single" });
  assert.equal(f.faultCodes()[0].dm1!.periods[0].endKind, "not listed");
  assert.equal(f.addresses()[0].lastDm1, 1 * S);
  assert.equal(f.addresses()[0].firstDm1, 0);
});

test("faults: OC 127 (not available, per the sources) is kept as sent", () => {
  const f = run([[0, dm(0x00, 0xff, 0x6e, 0x00, 0x01, 0x7f, 0xff, 0xff)]]);
  const c = f.faultCodes()[0];
  assert.deepEqual([c.spn, c.fmi, c.dm1!.oc], [110, 1, [{ t: 0, oc: 127 }]]);
});

test("faults: a DM1 silence ends the lamp run as it ends code periods (D1)", () => {
  const f = run([[0, A], [1 * S, A], [3601 * S, A], [3602 * S, A]]);
  const a = f.addresses()[0];
  assert.deepEqual(a.gaps, [{ from: 1 * S, to: 3601 * S }]);
  assert.deepEqual(a.lamps1.map((l) => [l.first, l.last, l.count]), [[0, 1 * S, 2], [3601 * S, 3602 * S, 2]]);
  const [c] = f.faultCodes();
  assert.equal(periodEndText(c.dm1!.periods[0]), "no DM1 for 3600.0 s");
  // DM2 has no silence rule: its lamp runs are not cut.
  const g = run([[0, A, { dm: 2 }], [3600 * S, A, { dm: 2 }]]);
  assert.deepEqual(g.addresses()[0].lamps2.map((l) => l.count), [2]);
});

test("faults: filler groups (four 0xFF, four zero among codes) are counted, never codes or periods (D2)", () => {
  const ff = dm(0x00, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff);
  const withZero = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0x00, 0x00, 0x00, 0x00);
  assert.deepEqual(ff.dtcs.map(dtcFiller), ["ff"]);
  assert.deepEqual(withZero.dtcs.map(dtcFiller), [null, "zero"]);
  const f = run([[0, ff], [1 * S, ff], [2 * S, withZero], [3 * S, withZero], [4 * S, ff]]);
  const cs = f.faultCodes();
  assert.deepEqual(cs.map((c) => c.key), ["1:0:2791:13"]);
  assert.deepEqual(cs[0].dm1!.periods, [{ start: 2 * S, startKnown: true, lastListed: 3 * S, endKind: "not listed", end: 4 * S }]);
  assert.deepEqual(f.addresses()[0].filler, { ff: 3, zero: 2 });
  // A DM2 holding only filler: no code, and the list says why.
  const g = run([[0, ff, { dm: 2 }]]);
  assert.deepEqual(g.faultCodes(), []);
  assert.deepEqual(g.addresses()[0].dm2Lists.map((l) => [l.codes, l.note]), [[[], "only filler groups, no fault code"]]);
});

test("faults: the same code twice in one message with different counts gets a note (D6)", () => {
  const twice = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x05, 0xe7, 0x0a, 0x0d, 0x09);
  const [c] = run([[0, twice]]).faultCodes();
  assert.deepEqual(c.dm1!.oc, [{ t: 0, oc: 5 }]);
  assert.deepEqual(c.notes, [TWICE_NOTE]);
  const same = dm(0x04, 0xff, 0xe7, 0x0a, 0x0d, 0x02, 0xe7, 0x0a, 0x0d, 0x02);
  assert.deepEqual(run([[0, same]]).faultCodes()[0].notes, []);
});

test("faults: finish() ends periods of an address silent until the end of the log (D10)", () => {
  const f = run([[0, A], [1 * S, A]]);
  f.finish(10 * S);
  const [c] = f.faultCodes();
  assert.deepEqual(c.dm1!.periods, [{ start: 0, startKnown: false, lastListed: 1 * S, endKind: "no DM1", end: null, gapNs: 9 * S, toEnd: true }]);
  assert.equal(periodEndText(c.dm1!.periods[0]), "no DM1 for 9.0 s until the end of the log");
  assert.deepEqual(f.addresses()[0].gaps, [{ from: 1 * S, to: 10 * S, toEnd: true }]);
  // Within the threshold of the end: still open.
  const g = run([[0, A], [1 * S, A]]);
  g.finish(1 * S + DEFAULT_DM1_GAP_NS);
  assert.equal(g.faultCodes()[0].dm1!.periods[0].endKind, "open");
  assert.throws(() => g.add({ t: 5 * S, ch: 1, sa: 0, dm: 1, result: A, via: "single" }), /after finish/);
});
