import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameStore, idKey } from "./store.ts";
import { F_EXT, F_FD, F_BRS, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import {
  parseIdRules, matchId, compileFilter, defaultFilter, buildView, mergeShifts, rowTime, rowKey, findKey, rowAtTime,
  FixedTracker, changedBytes, SLOT_SPAN, TYPE_WORD, frameType, frameDir, fmtId, fmtBytes, fmtSeconds, fmtDateTime,
  parseNumRules, idPgn, idDa, isSess, sessOf,
} from "./trace.ts";
import type { FilterSpec, ViewFile, ViewOpts } from "./trace.ts";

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
  return Array.from({ length: v.n }, (_, r) => (v.row(r) < 0 ? "E" : rowTime(files, v, r) / ms));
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
  assert.deepEqual(Array.from({ length: v.n }, (_, r) => `${v.slot(r)}:${rowTime(files, v, r) / ms}`), ["0:0", "1:5", "0:10", "1:10", "1:15", "0:20"]);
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
  assert.equal(v.row(2), -2, "the remaining event row is event 1");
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
  assert.deepEqual(Array.from({ length: v.n }, (_, r) => v.row(r)), [0]);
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

// ---- J1939 (phase 4) ------------------------------------------------------------------------------------------------

test("number lists for PGN, source and destination: decimal, 0x hexadecimal, ranges; others are errors", () => {
  assert.deepEqual(parseNumRules("65226, 0xFECA 0xF000-0xF0FF 300", 0x3ffff), { rules: [[65226, 65226], [0xfeca, 0xfeca], [0xf000, 0xf0ff], [300, 300]], errors: [] });
  assert.deepEqual(parseNumRules("FECA 256 0x1FF 7", 255), { rules: [[7, 7]], errors: ["FECA", "256", "0x1FF"] }, "hex needs 0x; above the limit is an error");
  assert.deepEqual(parseNumRules("20-10", 255).rules, [[10, 20]]);
  assert.equal(idPgn(0x18feca00), 0xfeca);
  assert.equal(idPgn(0x18ef2103), 0xef00, "PDU1: the destination is not part of the PGN");
  assert.equal(idPgn(0x19ef2103), 0x1ef00, "data page bit");
  assert.equal(idDa(0x18ef2103), 0x21);
  assert.equal(idDa(0x18feca00), null);
});

const J1 = () => store([
  [0, 0x18feca00, 1, F_EXT, [0, 0, 0, 0, 0, 0, 0xff, 0xff]],   // DM1 from 0x00 (PDU2)
  [1, 0x18ef2103, 1, F_EXT, [1]],                              // PGN 0xEF00 from 0x03 to 0x21
  [2, 0x123, 1, 0, [1]],                                       // 11-bit
  [3, 0x18eaff03, 1, F_EXT, [0xca, 0xfe, 0]],                  // request from 0x03 to global
  [4, 0, 1, F_ERR, []],
]);

test("filters by PGN, source and destination: show only or hide; 11-bit and error frames have no J1939 fields", () => {
  const f = [{ store: J1(), shift: 0 }];
  assert.deepEqual(rowsOf(f, { pgns: "65226" }), [0]);
  assert.deepEqual(rowsOf(f, { pgns: "0xFECA", pgnMode: "exclude" }), [1, 2, 3, 4], "hiding a PGN keeps everything else");
  assert.deepEqual(rowsOf(f, { sas: "3" }), [1, 3]);
  assert.deepEqual(rowsOf(f, { sas: "0x03", saMode: "exclude" }), [0, 2, 4]);
  assert.deepEqual(rowsOf(f, { das: "0x21" }), [1], "PDU2 frames have no destination address");
  assert.deepEqual(rowsOf(f, { das: "255" }), [3]);
  assert.deepEqual(rowsOf(f, { das: "0x21", daMode: "exclude" }), [0, 2, 3, 4], "PDU2 frames are not hidden by a destination list");
  assert.deepEqual(rowsOf(f, { pgns: "0xEA00", sas: "3" }), [3], "lists combine");
  assert.deepEqual(compileFilter(spec({ pgns: "xyz", das: "300" })).errors, ["xyz", "300"]);
});

/** A store with one transport session (frames 1-3) and one orphan TP.DT (frame 5). */
function J2() {
  const s = new FrameStore({ chunkFrames: 4 });
  const fr: [number, number, number[]][] = [
    [0, 0x18feca00, [0, 0, 0, 0, 0, 0, 0xff, 0xff]],
    [1, 0x1cecff00, [32, 10, 0, 2, 0xff, 0xca, 0xfe, 0]],    // BAM, 10 bytes, 2 packets, PGN 0xFECA
    [2, 0x1cebff00, [1, 1, 2, 3, 4, 5, 6, 7]],
    [3, 0x1cebff00, [2, 8, 9, 10, 0xff, 0xff, 0xff, 0xff]],
    [4, 0x123, [1]],
    [5, 0x1cebff07, [1, 0, 0, 0, 0, 0, 0, 0]],
  ];
  for (const [t, id, d] of fr) s.frame(t * ms, id, 1, id > 0x7ff ? F_EXT : 0, 8, new Uint8Array(d), 0, d.length);
  s.addSession({ ch: 1, sa: 0, da: 0xff, pgn: 0xfeca, kind: "bam", size: 10, packets: 2, start: 1 * ms, end: 3 * ms, status: "complete", data: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), frames: [1, 2, 3] });
  return s;
}

test("transport sessions: one row after the session's last frame, only on J1939 channels; member frames can be hidden", () => {
  const s = J2();
  const f = [{ store: s, shift: 0 }];
  const show = (over: Partial<FilterSpec>, opts: ViewOpts) => {
    const v = buildView(f, spec(over), undefined, opts);
    return Array.from({ length: v.n }, (_, r) => (isSess(v.row(r)) ? `S${sessOf(v.row(r))}@${rowTime(f, v, r) / ms}` : v.row(r) < 0 ? "E" : rowTime(f, v, r) / ms));
  };
  assert.deepEqual(show({}, {}), [0, 1, 2, 3, 4, 5], "not J1939: no session rows, nothing hidden");
  const J = { j1939: () => true };
  assert.deepEqual(show({}, J), [0, 1, 2, 3, "S0@3", 4, 5]);
  assert.deepEqual(show({}, { ...J, hideTp: true }), [0, "S0@3", 4, 5], "member frames hidden; the orphan TP.DT (5) stays");
  assert.deepEqual(show({}, { j1939: (_s, ch) => ch === 2 }), [0, 1, 2, 3, 4, 5], "another channel");
  // Filters: the session's PGN is the one it carries; its source and destination are the session's.
  assert.deepEqual(show({ pgns: "65226" }, { ...J, hideTp: true }), [0, "S0@3"]);
  assert.deepEqual(show({ pgns: "0xEB00" }, J), [2, 3, 5]);
  assert.deepEqual(show({ das: "255" }, { ...J, hideTp: true }), [5], "PGN 0xFECA is PDU2: no destination, even sent by BAM");
  assert.deepEqual(show({ types: { ...defaultFilter().types, session: false } }, J), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(show({ ids: "123" }, J), [4], "identifier lists hide sessions (no identifier of their own)");
  assert.deepEqual(show({ from: 0.0029 }, J), [3, "S0@3", 4, 5], "time of a session = its last frame");
  assert.deepEqual(show({ name: "x" }, { ...J, sessName: (_slot, k) => k === 0 }), ["S0@3"]);
  assert.equal(rowKey(f, buildView(f, spec({}), undefined, J), 4), -1, "a session has no identifier key");
});

test("transport sessions closing out of order are kept in order of their last frame", () => {
  const s = J2();
  const base = { ch: 1, sa: 9, da: 0xff, pgn: 1, kind: "bam" as const, size: 9, packets: 2, start: 0, end: 0, status: "aborted" as const, data: null };
  s.addSession({ ...base, frames: [5] });
  s.addSession({ ...base, frames: [0] });
  assert.deepEqual(s.sessions.map((x) => x.after), [0, 3, 5]);
  assert.ok(s.isTp(0) && s.isTp(2) && !s.isTp(4));
});
