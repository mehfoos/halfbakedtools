import { test } from "node:test";
import assert from "node:assert/strict";
import { computeHealth, classicFrameBits, statsLoad, DEFAULT_CYCLE_MULTIPLE } from "./health.ts";
import type { HealthFrames } from "./health.ts";
import { F_EXT, F_FD, F_RTR, F_ERR } from "./frames.ts";
import type { LogEvent } from "./frames.ts";
import type { DbMessage } from "./dbtypes.ts";
import type { TpSession } from "./j1939types.ts";
import { FrameStore } from "./store.ts";

const MS = 1e6;
type F = [t: number, ch: number, id: number, flags: number, len: number];

function src(frames: F[], events: (LogEvent & { attached?: number })[] = []): HealthFrames {
  return {
    count: frames.length,
    t: (i) => frames[i][0], ch: (i) => frames[i][1], id: (i) => frames[i][2], flags: (i) => frames[i][3], len: (i) => frames[i][4],
    events,
  };
}
function msg(name: string, length: number, cycleTimeMs?: number): DbMessage {
  const m: DbMessage = { id: 0, ext: false, name, length, sender: "", signals: [], attrs: {}, line: 1 };
  if (cycleTimeMs !== undefined) m.cycleTimeMs = cycleTimeMs;
  return m;
}

test("health: frame bits without stuffing (Bosch CAN 2.0 field counts, see health.ts)", () => {
  // Standard: 1 + 12 + 6 + 8n + 15 + 1 + 2 + 7 + 3 = 47 + 8n. Extended: 1 + 32 + 6 + 8n + 15 + 1 + 2 + 7 + 3 = 67 + 8n.
  assert.equal(classicFrameBits(false, false, 0), 47);
  assert.equal(classicFrameBits(false, false, 8), 111);
  assert.equal(classicFrameBits(true, false, 8), 131);
  assert.equal(classicFrameBits(true, true, 8), 67); // a remote frame has no data field
});

test("health: intervals and gaps against the user's threshold", () => {
  const h = computeHealth(src([[0, 1, 0x100, 0, 8], [10 * MS, 1, 0x100, 0, 8], [20 * MS, 1, 0x100, 0, 8], [50 * MS, 1, 0x100, 0, 8], [5 * MS, 1, 0x200, 0, 8]]), { gapNs: 25 * MS });
  const [r, r2] = h.rows;
  assert.deepEqual([r.ch, r.kind, r.id, r.ext, r.count, r.first, r.last], [1, "id", 0x100, false, 4, 0, 50 * MS]);
  assert.deepEqual([r.minNs, r.meanNs, r.maxNs], [10 * MS, 50 * MS / 3, 30 * MS]);
  assert.deepEqual(r.threshold, { ns: 25 * MS, from: "user" });
  assert.deepEqual(r.gaps, [{ from: 20 * MS, to: 50 * MS }]);
  assert.equal(r.gapCount, 1);
  assert.deepEqual([r2.id, r2.count, r2.minNs, r2.meanNs, r2.maxNs], [0x200, 1, null, null, null]);
  assert.equal(h.dbChecked, false);
  assert.deepEqual(h.noDbEntry, []);
});

test("health: no threshold -> no gaps; times going backwards are counted", () => {
  const h = computeHealth(src([[10 * MS, 1, 0x100, 0, 8], [5 * MS, 1, 0x100, 0, 8], [100 * MS, 1, 0x100, 0, 8]]));
  const r = h.rows[0];
  assert.equal(r.threshold, null);
  assert.equal(r.gapCount, 0);
  assert.equal(r.backwards, 1);
  assert.equal(r.minNs, -5 * MS);
});

test("health: database cycle time x multiple is the threshold, unless the user's is set to override it", () => {
  assert.equal(DEFAULT_CYCLE_MULTIPLE, 2);
  const frames: F[] = [[0, 1, 0x100, 0, 8], [10 * MS, 1, 0x100, 0, 8], [35 * MS, 1, 0x100, 0, 8], [0, 1, 0x300, 0, 8], [100 * MS, 1, 0x300, 0, 8]];
  const find = (_ch: number, id: number) => (id === 0x100 ? msg("Cyclic", 8, 10) : null);
  let h = computeHealth(src(frames), { findMessage: find, gapNs: 50 * MS });
  assert.deepEqual(h.rows[0].threshold, { ns: 20 * MS, from: "cycle time" });
  assert.deepEqual(h.rows[0].gaps, [{ from: 10 * MS, to: 35 * MS }]);
  assert.deepEqual(h.rows[0].msg, { name: "Cyclic", length: 8, cycleTimeMs: 10 });
  // 0x300 has no database entry: the user's threshold applies to it.
  assert.deepEqual(h.rows[1].threshold, { ns: 50 * MS, from: "user" });
  assert.equal(h.rows[1].gapCount, 1);
  assert.deepEqual(h.noDbEntry.map((r) => r.id), [0x300]);
  h = computeHealth(src(frames), { findMessage: find, gapNs: 50 * MS, userOverCycle: true });
  assert.deepEqual(h.rows[0].threshold, { ns: 50 * MS, from: "user" });
  assert.equal(h.rows[0].gapCount, 0);
  h = computeHealth(src(frames), { findMessage: find, cycleMultiple: 1 });
  assert.deepEqual(h.rows[0].threshold, { ns: 10 * MS, from: "cycle time" });
  assert.equal(h.rows[0].gapCount, 1); // 25 ms > 10 ms; 10 ms is not more than 10 ms
});

test("health: lengths that differ from the database; remote frames and transported lengths not compared", () => {
  const find = (_ch: number, id: number) => (id === 0x100 ? msg("Eight", 8) : id === 0x101 ? msg("Long", 20) : null);
  const h = computeHealth(src([
    [0, 1, 0x100, 0, 8], [1, 1, 0x100, 0, 6], [2, 1, 0x100, F_RTR, 0], [3, 1, 0x100, 0, 6],
    [4, 1, 0x101, 0, 8], [5, 1, 0x101, F_FD, 20], [6, 1, 0x101, F_FD, 24],
  ]), { findMessage: find });
  const [a, b] = h.rows;
  assert.deepEqual([a.lengthDiffers, a.lengthExamples, a.remote, a.lengths, a.lengthNotCompared], [2, [1, 3], 1, [6, 8], 0]);
  // 20 bytes: more than a classic frame holds (not compared), within what a CAN FD frame holds (compared).
  assert.deepEqual([b.lengthNotCompared, b.lengthDiffers, b.lengthExamples, b.lengths], [1, 1, [6], [8, 20, 24]]);
});

test("health: J1939 channels also get rows per PGN and source address", () => {
  const h = computeHealth(src([
    [0, 1, 0x18feca00, F_EXT, 8], [1000 * MS, 1, 0x1cfeca00, F_EXT, 8],   // DM1 from SA 0, priority 6 then 7
    [0, 1, 0x18ea00f9, F_EXT, 3], [1 * MS, 1, 0x18ea01f9, F_EXT, 3],       // requests from SA 0xF9 to DA 0 and 1 (PDU1)
    [0, 2, 0x18feca00, F_EXT, 8],                                          // channel 2 not read as J1939
  ]), { j1939Channels: new Set([1]) });
  const p = h.rows.filter((r) => r.kind === "pgn-sa");
  assert.deepEqual(p.map((r) => [r.ch, r.pgn, r.sa, r.count, r.ids]), [
    [1, 0xea00, 0xf9, 2, [0x18ea00f9, 0x18ea01f9]],
    [1, 0xfeca, 0x00, 2, [0x18feca00, 0x1cfeca00]],
  ]);
  assert.equal(h.rows.filter((r) => r.kind === "id").length, 5);
  // Order: channel, identifier rows first (standard, then extended), then PGN rows.
  assert.deepEqual(h.rows.map((r) => r.kind), ["id", "id", "id", "id", "pgn-sa", "pgn-sa", "id"]);
});

test("health: no error records -> said in those words", () => {
  const h = computeHealth(src([[0, 1, 0x100, 0, 8]]));
  assert.equal(h.errorWords, "this file holds no error records");
  assert.equal(h.errorEventCount, 0);
});

test("health: error frames, error events (attached or not) and controller states", () => {
  const h = computeHealth(src([[0, 1, 0, F_ERR, 0], [1, 1, 0x100, 0, 8], [2, 2, 0, F_ERR, 0]], [
    { t: 0, ch: 1, kind: "error", text: "ErrorFrame", attached: 0 },
    { t: 3, ch: 1, kind: "error", text: "Error notification" },
    { t: 4, ch: 1, kind: "status", text: "chip status error passive - TxErr: 132 RxErr: 0" },
    { t: 5, ch: null, kind: "marker", text: "Start of measurement" },
  ]));
  assert.equal(h.errorWords, null);
  assert.deepEqual([...h.errorFrames], [[1, 1], [2, 1]]);
  assert.deepEqual(h.errorEvents, [
    { t: 0, ch: 1, text: "ErrorFrame", attachedToFrame: true },
    { t: 3, ch: 1, text: "Error notification", attachedToFrame: false },
  ]);
  assert.equal(h.errorEventCount, 2);
  assert.deepEqual(h.stateEvents, [{ t: 4, ch: 1, text: "chip status error passive - TxErr: 132 RxErr: 0" }]);
  // Error frames are not rows.
  assert.deepEqual(h.rows.map((r) => r.id), [0x100]);
  // An error event alone (no frame) is an error record too.
  assert.equal(computeHealth(src([], [{ t: 0, ch: 1, kind: "error", text: "x" }])).errorWords, null);
});

test("health: bus load lower bound: first and last frame left out, divided by the stretch", () => {
  // Four standard 8-byte frames (111 bits each) 1 ms apart at 250 kbit/s. Counted: 4 x 111 - 111 - 111 = 222 bits.
  // Stretch 3 ms = 750 bit times. At least 222 / 750 = 29.6 %.
  const frames: F[] = [[0, 1, 0x100, 0, 8], [1 * MS, 1, 0x100, 0, 8], [2 * MS, 1, 0x100, 0, 8], [3 * MS, 1, 0x100, 0, 8]];
  let h = computeHealth(src(frames), { bitRate: 250000 });
  const b = h.busLoad[0];
  assert.deepEqual([b.ch, b.method, b.frames, b.bits, b.spanNs, b.bitRate, b.fdLeftOut, b.errorLeftOut], [1, "at least", 4, 222, 3 * MS, 250000, 0, 0]);
  assert.ok(Math.abs(b.atLeastPct! - 29.6) < 1e-9);
  // Time resolution 1 ms (TRC 1.0): the stretch widens by 1 ms at each end: 5 ms = 1250 bit times; 222 / 1250 = 17.76 %.
  h = computeHealth(src(frames), { bitRate: new Map([[1, 250000]]), resolutionNs: 1 * MS });
  assert.ok(Math.abs(h.busLoad[0].atLeastPct! - 17.76) < 1e-9);
  // Two frames: nothing between them is known to be inside the stretch: at least 0 %.
  h = computeHealth(src(frames.slice(0, 2)), { bitRate: 250000 });
  assert.equal(h.busLoad[0].atLeastPct, 0);
  // One frame (or frames all at one time): no stretch, no figure.
  h = computeHealth(src(frames.slice(0, 1)), { bitRate: 250000 });
  assert.deepEqual([h.busLoad[0].method, h.busLoad[0].atLeastPct, h.busLoad[0].why], ["at least", null, "all counted frames have the same time stamp"]);
});

test("health: bus load windows (from the file's time zero)", () => {
  // Window 10 ms at 125 kbit/s = 1250 bit times. Window 0: three extended 0-byte frames (67 bits) -> 67 counted.
  // Window 1: one frame -> 0. Window 2: none (not listed).
  const frames: F[] = [[1 * MS, 1, 1, F_EXT, 0], [2 * MS, 1, 1, F_EXT, 0], [3 * MS, 1, 1, F_EXT, 0], [15 * MS, 1, 1, F_EXT, 0], [31 * MS, 1, 1, F_EXT, 0]];
  const h = computeHealth(src(frames), { bitRate: 125000, windowNs: 10 * MS });
  const w = h.busLoad[0].windows!;
  assert.deepEqual(w.map((x) => [x.start, x.frames]), [[0, 3], [10 * MS, 1], [30 * MS, 1]]);
  assert.ok(Math.abs(w[0].atLeastPct - 67 / 1250 * 100) < 1e-9);
  assert.equal(w[1].atLeastPct, 0);
});

test("health: bus load not computed: no bit rate, backwards times, CAN FD only; FD and error frames left out", () => {
  const std: F[] = [[0, 1, 1, 0, 8], [1 * MS, 1, 1, 0, 8], [2 * MS, 1, 1, 0, 8]];
  assert.deepEqual([computeHealth(src(std)).busLoad[0].method, computeHealth(src(std)).busLoad[0].why], ["not computed", "no bit rate entered"]);
  const back: F[] = [[2 * MS, 1, 1, 0, 8], [1 * MS, 1, 1, 0, 8], [3 * MS, 1, 1, 0, 8]];
  assert.equal(computeHealth(src(back), { bitRate: 500000 }).busLoad[0].why, "time stamps go backwards on this channel");
  const fd: F[] = [[0, 1, 1, F_FD, 64], [1 * MS, 1, 1, F_FD, 64]];
  const f = computeHealth(src(fd), { bitRate: 500000 }).busLoad[0];
  assert.deepEqual([f.method, f.why, f.fdLeftOut], ["not computed", "not computed for CAN FD frames", 2]);
  const mixed = computeHealth(src([...std, [2.5 * MS, 1, 1, F_FD, 64], [2.6 * MS, 1, 0, F_ERR, 0]]), { bitRate: 500000 }).busLoad[0];
  assert.deepEqual([mixed.method, mixed.frames, mixed.fdLeftOut, mixed.errorLeftOut], ["at least", 3, 1, 1]);
  assert.match(mixed.note!, /not computed for CAN FD frames/);
});

test("health: bus load from the file's own statistics records (ASC field B, BLF object 4)", () => {
  const asc: LogEvent = { t: 1e9, ch: 1, kind: "stats", text: "Statistic: D 2 R 0 XD 0 XR 0 E 0 O 0 B 0.04%", fields: { D: "2", R: "0", XD: "0", XR: "0", E: "0", O: "0", B: "0.04%" } };
  const blf: LogEvent = { t: 2e9, ch: 2, kind: "stats", text: "Driver statistics: ...", fields: { "BLF type": 4, "bus load (1/100 %)": 1234 } };
  const noLoad: LogEvent = { t: 3e9, ch: 3, kind: "stats", text: "Statistic: odd" };
  assert.deepEqual(statsLoad(asc), { value: "0.04%", percent: 0.04 });
  assert.deepEqual(statsLoad(blf), { value: "1234 (1/100 %)", percent: 12.34 });
  assert.equal(statsLoad(noLoad), null);
  const h = computeHealth(src([[0, 1, 1, 0, 8], [1 * MS, 1, 1, 0, 8], [2 * MS, 1, 1, 0, 8]], [asc, blf, noLoad]), { bitRate: 500000 });
  assert.deepEqual(h.busLoad.map((b) => [b.ch, b.method]), [[1, "file"], [2, "file"], [3, "not computed"]]);
  assert.deepEqual(h.busLoad[0].file, [{ t: 1e9, text: asc.text, value: "0.04%", percent: 0.04 }]);
  assert.equal(h.busLoad[0].atLeastPct, undefined);
  assert.deepEqual(h.busLoad[2].file, [{ t: 3e9, text: "Statistic: odd", value: null, percent: null }]);
});

test("health: transport sessions that did not complete", () => {
  const s = (status: TpSession["status"]): TpSession => ({ ch: 1, sa: 0, da: 255, pgn: 0xfeca, kind: "bam", size: 10, packets: 2, start: 0, end: 1, status, data: null, frames: [0] });
  const h = computeHealth(src([]), { sessions: [s("complete"), s("timed out"), s("aborted"), s("timed out")] });
  assert.deepEqual(h.incompleteSessions.map((x) => x.status), ["timed out", "aborted", "timed out"]);
  assert.deepEqual(h.sessionsByStatus, [["complete", 1], ["timed out", 2], ["aborted", 1]]);
});

test("health: runs on a FrameStore (the page's store)", () => {
  const st = new FrameStore({ chunkFrames: 4 });
  const d = new Uint8Array(8);
  for (let k = 0; k < 6; k++) st.frame(k * 10 * MS, 0x123, 1, 0, 8, d, 0, 8);
  st.frame(60 * MS, 0, 1, F_ERR, -1, d, 0, 0);
  st.event({ t: 60 * MS, ch: 1, kind: "error", text: "ErrorFrame" });
  const h = computeHealth(st, { gapNs: 5 * MS });
  assert.deepEqual([h.rows.length, h.rows[0].count, h.rows[0].gapCount, h.rows[0].meanNs], [1, 6, 5, 10 * MS]);
  assert.deepEqual(h.errorEvents, [{ t: 60 * MS, ch: 1, text: "ErrorFrame", attachedToFrame: true }]);
  assert.equal(h.errorWords, null);
});
