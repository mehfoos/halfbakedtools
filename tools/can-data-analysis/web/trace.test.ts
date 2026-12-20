import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameStore, idKey } from "./store.ts";
import { F_EXT, F_FD, F_BRS, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import {
  parseIdRules, matchId, compileFilter, defaultFilter, buildView, mergeShifts, rowTime, rowKey, findKey, rowAtTime,
  FixedTracker, changedBytes, SLOT_SPAN, TYPE_WORD, frameType, frameDir, fmtId, fmtBytes, fmtSeconds, fmtDateTime,
} from "./trace.ts";
import type { FilterSpec, ViewFile } from "./trace.ts";

const ms = 1e6;
function store(rows: [number, number, number, number, number[]][], chunkFrames = 4): FrameStore {
  const s = new FrameStore({ chunkFrames });
  for (const [t, id, ch, flags, data] of rows) s.frame(t * ms, id, ch, flags, data.length, new Uint8Array(data), 0, data.length);
  return s;
}
const spec = (over: Partial<FilterSpec>): FilterSpec => ({ ...defaultFilter(), ...over });

test("identifier rules: lists, ranges, masks; 3 digits = 11-bit, 4 or more = 29-bit", () => {
  const { rules, errors } = parseIdRules("123, 18FEF100 100-1FF 18FF0000/1FFF0000 xyz 800");
  assert.deepEqual(errors, ["xyz", "800"], "800 has 3 digits but is above 7FF");
  assert.equal(rules.length, 4);
  assert.ok(matchId(rules, 0x123, false));
  assert.ok(!matchId(rules, 0x123, true), "an 11-bit rule does not match a 29-bit identifier");
  assert.ok(matchId(rules, 0x18fef100, true));
  assert.ok(matchId(rules, 0x150, false));
  assert.ok(!matchId(rules, 0x200, false));
  assert.ok(matchId(rules, 0x18ff1234, true), "mask: 18FF1234 AND 1FFF0000 = 18FF0000");
  assert.ok(!matchId(rules, 0x18fe1234, true));
  assert.deepEqual(parseIdRules("0x7DF").rules, [{ kind: "one", ext: false, id: 0x7df }]);
  assert.deepEqual(parseIdRules("00000100").rules, [{ kind: "one", ext: true, id: 0x100 }]);
});

test("frame types and directions", () => {
  assert.equal(frameType(0), "data");
  assert.equal(frameType(F_RTR), "remote");
  assert.equal(frameType(F_FD), "fd");
  assert.equal(frameType(F_FD | F_BRS), "fdbrs");
  assert.equal(frameType(F_ERR | F_EXT), "error");
  assert.equal(frameDir(0), "unknown");
  assert.equal(frameDir(F_DIR_KNOWN), "rx");
  assert.equal(frameDir(F_TX | F_DIR_KNOWN), "tx");
});

const S1 = () => {
  const s = store([
    [0, 0x100, 1, F_DIR_KNOWN, [1, 2]],
    [1, 0x200, 1, F_DIR_KNOWN | F_TX, [0]],
    [2, 0x100, 2, F_DIR_KNOWN, [1, 3]],
    [3, 0x18fef100, 1, F_EXT | F_FD | F_BRS, [5]],
    [4, 0, 1, F_ERR, []],
  ]);
  s.event({ t: 4.5 * ms, ch: 1, kind: "status", text: "Chip status" });
  s.frame(5 * ms, 0x100, 1, F_RTR, 2, new Uint8Array(0), 0, 0);
  s.frame(6 * ms, 0x100, 1, F_DIR_KNOWN, 2, new Uint8Array([1, 2]), 0, 2);
  return s;
};
const rowsOf = (files: ViewFile[], over: Partial<FilterSpec>) => {
  const v = buildView(files, spec(over));
  return Array.from({ length: v.n }, (_, r) => (v.idx[r] < 0 ? "E" : rowTime(files, v, r) / ms));
};

test("view: every row in file order, events placed before the next frame", () => {
  const s = S1();
  assert.deepEqual(rowsOf([{ store: s, shift: 0 }], {}), [0, 1, 2, 3, 4, "E", 5, 6]);
});

test("filters: include and exclude identifiers, channel, type, direction, time", () => {
  const f = [{ store: S1(), shift: 0 }];
  assert.deepEqual(rowsOf(f, { ids: "100" }), [0, 2, 5, 6], "include hides error frames and events");
  assert.deepEqual(rowsOf(f, { ids: "100", idMode: "exclude" }), [1, 3, 4, "E"]);
  assert.deepEqual(rowsOf(f, { ids: "18FEF100" }), [3]);
  assert.deepEqual(rowsOf(f, { ids: "100", channels: [1] }), [0, 5, 6]);
  assert.deepEqual(rowsOf(f, { types: { data: false, remote: true, fd: true, fdbrs: false, error: true, event: false } }), [4, 5]);
  assert.deepEqual(rowsOf(f, { dirs: { rx: false, tx: true, unknown: false } }), [1, "E"]);
  assert.deepEqual(rowsOf(f, { from: 0.002, to: 0.0045 }), [2, 3, 4, "E"]);
  assert.deepEqual(compileFilter(spec({ ids: "zz 100" })).errors, ["zz"]);
});

test("view: several files merged by time, keeping each file's order", () => {
  const a = store([[0, 1, 1, 0, []], [10, 1, 1, 0, []], [20, 1, 1, 0, []]]);
  const b = store([[5, 2, 1, 0, []], [10, 2, 1, 0, []], [15, 2, 1, 0, []]]);
  const files = [{ store: a, shift: 0 }, { store: b, shift: 0 }];
  const v = buildView(files, defaultFilter());
  assert.deepEqual(Array.from({ length: v.n }, (_, r) => `${v.file[r]}:${rowTime(files, v, r) / ms}`), ["0:0", "1:5", "0:10", "1:10", "1:15", "0:20"]);
  // b started 12 ms after a: shift it.
  const { shifts, byStart } = mergeShifts([1000, 1012]);
  assert.equal(byStart, true);
  assert.deepEqual(shifts, [0, 12 * ms]);
  const files2 = [{ store: a, shift: shifts[0] }, { store: b, shift: shifts[1] }];
  const v2 = buildView(files2, defaultFilter());
  assert.deepEqual(Array.from({ length: v2.n }, (_, r) => rowTime(files2, v2, r) / ms), [0, 10, 17, 20, 22, 27]);
  // Equal identifiers in two files are different rows of the fixed view.
  assert.notEqual(rowKey(files, v, 0), rowKey(files, v, 1) - idKey(1, 2, 0) + idKey(1, 1, 0));
  assert.equal(rowKey(files, v, 1), SLOT_SPAN + idKey(1, 2, 0));
  // One file without a start time: every file's own zero is used.
  assert.deepEqual(mergeShifts([1000, null]), { shifts: [0, 0], byStart: false });
  assert.deepEqual(mergeShifts([1000, null], [0, 5]).shifts, [0, 5]);
});

test("stepping: next occurrence of an identifier, row at a time", () => {
  const files = [{ store: S1(), shift: 0 }];
  const v = buildView(files, defaultFilter());
  const k = idKey(1, 0x100, 0);
  assert.equal(rowKey(files, v, 0), k);
  assert.equal(findKey(files, v, 0, 1, k), 6, "the remote frame of 0x100 is the same identifier");
  assert.equal(findKey(files, v, 6, 1, k), 7);
  assert.equal(findKey(files, v, 7, 1, k), -1);
  assert.equal(findKey(files, v, 7, -1, k), 6);
  assert.equal(rowKey(files, v, 5), -1, "event row");
  assert.equal(rowAtTime(files, v, 2.5 * ms), 3);
});

test("fixed position: state of each identifier as of a row, forward and back", () => {
  const files = [{ store: S1(), shift: 0 }];
  const v = buildView(files, defaultFilter());
  const src = { n: v.n, keyAt: (r: number) => rowKey(files, v, r) };
  const fx = new FixedTracker(src, 2); // checkpoint every 2 rows
  const k = idKey(1, 0x100, 0);
  let st = fx.at(0);
  assert.deepEqual(st.get(k), { count: 1, first: 0, prev: -1, last: 0 });
  assert.equal(st.size, 1);
  st = fx.at(7);
  assert.deepEqual(st.get(k), { count: 3, first: 0, prev: 6, last: 7 });
  assert.equal(st.size, 5, "100 ch1, 200, 100 ch2, 18FEF100, error frame ch1");
  st = fx.at(3);
  assert.deepEqual(st.get(k), { count: 1, first: 0, prev: -1, last: 0 });
  assert.equal(st.size, 4);
  assert.equal(fx.at(-1).size, 0);
  st = fx.at(6);
  assert.deepEqual(st.get(k), { count: 2, first: 0, prev: 0, last: 6 });
  // Same answers when computed straight from the start.
  const fresh = new FixedTracker(src, 1000).at(6);
  assert.deepEqual([...fresh.entries()], [...fx.at(6).entries()]);
});

test("changed bytes: compared with the identifier's previous frame", () => {
  assert.equal(changedBytes(null, new Uint8Array([1])), null);
  assert.deepEqual(changedBytes(new Uint8Array([1, 2, 3]), new Uint8Array([1, 9, 3])), [false, true, false]);
  assert.deepEqual(changedBytes(new Uint8Array([1]), new Uint8Array([1, 2])), [false, true], "a new byte counts as changed");
  assert.deepEqual(changedBytes(new Uint8Array([1, 2]), new Uint8Array([])), []);
});

test("display formats", () => {
  assert.equal(fmtId(0x7f, false), "07F");
  assert.equal(fmtId(0x18fef100, true), "18FEF100");
  assert.equal(fmtId(0x100, true), "00000100");
  assert.equal(fmtBytes([0, 0xab, 0x5]), "00 AB 05");
  assert.equal(fmtSeconds(1234567890), "1.234568");
  assert.equal(fmtSeconds(null), "NA");
  assert.equal(fmtDateTime(Date.UTC(2026, 11, 20, 10, 15, 30, 250), 1_000_500, false), "2026-12-20 10:15:30.251001");
  assert.equal(fmtDateTime(Date.UTC(2026, 0, 1), 0, true), "2026-01-01 00:00:00.000000 UTC");
});

test("view: an error event attached to its error frame is not a row of its own", () => {
  const s = new FrameStore({ chunkFrames: 4 });
  const nodata = new Uint8Array(0);
  s.frame(1 * ms, 0x100, 1, 0, 0, nodata, 0, 0);
  s.frame(2 * ms, 0, 1, F_ERR, 0, nodata, 0, 0);
  s.event({ t: 2 * ms, ch: 1, kind: "error", text: "Error frame: bit error" });
  s.event({ t: 3 * ms, ch: 1, kind: "error", text: "Error notification" });
  s.frame(4 * ms, 0x100, 1, 0, 0, nodata, 0, 0);
  const f = [{ store: s, shift: 0 }];
  assert.deepEqual(rowsOf(f, {}), [1, 2, "E", 4], "one row for the error frame, one for the unmatched event");
  const v = buildView(f, spec({}));
  assert.equal(v.idx[2], -2, "the remaining event row is event 1");
  assert.equal(s.events[0].attached, 1);
  assert.deepEqual(rowsOf(f, { types: { ...defaultFilter().types, error: false } }), [1, "E", 4], "hiding error frames hides the attached text too");
  assert.deepEqual(rowsOf(f, { types: { ...defaultFilter().types, event: false } }), [1, 2, 4]);
  assert.equal(TYPE_WORD.error, "Error frame");
});

test("message name filter: only frames whose name test passes; error frames and events hidden", () => {
  const s = store([[0, 0x100, 1, 0, [1]], [1, 0x200, 1, 0, [2]], [2, 0, 1, F_ERR, []], [3, 0x100, 2, 0, [3]]]);
  s.event({ kind: "marker", t: 4 * ms, ch: null, text: "m" });
  const files: ViewFile[] = [{ store: s, shift: 0 }];
  const seen: [number, number, number][] = [];
  const test = (slot: number, id: number, _flags: number, ch: number) => { seen.push([slot, id, ch]); return id === 0x100 && ch === 1; };
  const v = buildView(files, spec({ name: "speed" }), test);
  assert.deepEqual([...v.idx], [0]);
  assert.deepEqual(seen, [[0, 0x100, 1], [0, 0x200, 1], [0, 0x100, 2]], "the test is asked for data frames only, with the file slot");
  assert.equal(buildView(files, spec({ name: "speed" })).n, 0, "no test given (no databases): nothing matches");
  assert.equal(buildView(files, spec({ name: "  " }), test).n, 5, "blank text is no filter");
});

test("F9: physical values shown to 15 significant digits, trailing zeros trimmed; full value kept", async () => {
  const { fmtPhys, fmtPhysFull } = await import("./trace.ts");
  // J1939 EngCoolantPumpDiffPress: raw 150 x 1.64 - 7 = 239 exactly; as 64-bit floats 238.99999999999997.
  const v = 150 * 1.64 - 7;
  assert.equal(v, 238.99999999999997);
  assert.equal(fmtPhys(v), "239");
  assert.equal(fmtPhysFull(v), "238.99999999999997");
  assert.equal(fmtPhys(0.1 + 0.2), "0.3");
  assert.equal(fmtPhys(-0.0049999999999954525), "-0.00499999999999545");
  assert.equal(fmtPhys(106.08000000000001), "106.08");
  assert.equal(fmtPhys(123.456), "123.456");
  assert.equal(fmtPhys(9007199254740991), "9007199254740991", "whole numbers up to 2^53 are exact and shown in full");
  assert.equal(fmtPhys(10484990965485472), "1.04849909654855e+16");
  assert.equal(fmtPhys(1e-7), "1e-7");
  assert.equal(fmtPhys(2.5e-300), "2.5e-300");
  assert.equal(fmtPhys(null), "NA");
  assert.equal(fmtPhysFull(null), "NA");
});
