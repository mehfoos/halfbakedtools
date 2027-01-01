import { test } from "node:test";
import assert from "node:assert/strict";
import { overviewOf, overviewSteps, findingsOf, lengthText, readStretch, ERROR_GAP_NS, LANE_BINS, ROW_BINS } from "./overview.ts";
import type { NameOf, OverviewFrames } from "./overview.ts";
import { diagnose } from "./diag.ts";
import type { DiagFrames } from "./diag.ts";
import { F_ERR, F_EXT, F_RTR } from "./frames.ts";
import type { LogEvent } from "./frames.ts";
import { STEP_FRAMES } from "./signals.ts";
import { exampleLog, exampleDatabases } from "./example.ts";
import { FrameStore, readBlob } from "./store.ts";
import { readAsc } from "./fmt-asc.ts";
import { parseDbc } from "./dbc.ts";

const MS = 1e6, S = 1e9;
type F = [t: number, ch: number, id: number, flags: number, data: number[]];
function src(frames: F[], events: (LogEvent & { attached?: number })[] = []): OverviewFrames & DiagFrames {
  return {
    count: frames.length, t: (i) => frames[i][0], ch: (i) => frames[i][1], id: (i) => frames[i][2], flags: (i) => frames[i][3],
    len: (i) => frames[i][4].length, data: (i) => Uint8Array.from(frames[i][4]), channels: new Set(frames.map((f) => f[1])), events, sessions: [],
  };
}
const none: NameOf = () => null;
const err = (t: number | null, attached = -1): LogEvent & { attached: number } => ({ t, ch: 1, kind: "error", text: "error", attached });
const idText = (id: number) => `0x${id.toString(16)}`;

test("overview: counts, mean time and changed bytes per channel and identifier; 11-bit and 29-bit kept apart", () => {
  const o = overviewOf(7, "a.asc", 5, src([
    [0, 1, 0x100, 0, [1, 2, 3]], [10 * MS, 1, 0x100, 0, [1, 9, 3]], [30 * MS, 1, 0x100, 0, [1, 8, 3, 4]],
    [5 * MS, 1, 0x100, F_EXT, [0]], [6 * MS, 2, 0x100, 0, [0]], [40 * MS, 1, 0x100, F_RTR, []],
  ]), (ch, id, flags) => (ch === 2 ? { label: "M", clash: true, pids: [] } : null));
  assert.deepEqual([o.fileId, o.shift, o.t0, o.t1, o.frames], [7, 5, 0, 40 * MS, 6]);
  assert.deepEqual(o.channels, [1, 2]);
  assert.deepEqual(o.rows.map((r) => [r.ch, r.id, r.ext, r.count, r.msg, r.clash]), [[1, 0x100, false, 4, null, false], [1, 0x100, true, 1, null, false], [2, 0x100, false, 1, "M", true]]);
  // A byte that was not in the frame before has not "changed"; a remote frame has no data to compare.
  assert.deepEqual(o.rows[0].changes, [0, 2, 0, 0]);
  assert.equal(o.rows[0].meanNs, (40 * MS) / 3);
  assert.equal(o.rows[1].meanNs, null);
  assert.equal(o.bins.length, LANE_BINS);
  assert.equal(o.bins.reduce((a, b) => a + b), 6);
  assert.equal(o.rows[0].bins.length, ROW_BINS);
  assert.equal(o.bins[LANE_BINS - 1], 1); // the last frame falls in the last step
});

test("overview: intervals that go backwards are left out of the mean, as in Diagnostics", () => {
  const s = src([[0, 1, 1, 0, []], [20 * MS, 1, 1, 0, []], [10 * MS, 1, 1, 0, []], [40 * MS, 1, 1, 0, []]]);
  const o = overviewOf(1, "a", 0, s, none), d = diagnose(1, "a", 0, s, { dm1GapNs: 3 * S, isJ: () => false, channels: [1] });
  assert.equal(o.rows[0].meanNs, 25 * MS);
  assert.equal(o.rows[0].meanNs, d.health.rows[0].meanNs);
});

test("overview: error frames and error events as runs; an event that describes a frame is not counted twice", () => {
  const o = overviewOf(1, "a", 0, src([[0, 1, 1, 0, []], [S, 1, 0, F_ERR, []], [S + ERROR_GAP_NS, 1, 0, F_ERR, []], [5 * S, 1, 0, F_ERR, []]],
    [err(S, 1), err(4.8 * S), err(9 * S), err(null)]), none);
  assert.deepEqual(o.errors, [{ from: S, to: 1.5 * S, n: 2 }, { from: 4.8 * S, to: 5 * S, n: 2 }, { from: 9 * S, to: 9 * S, n: 1 }]);
  assert.equal(o.errorCount, 5);
  assert.equal(o.t1, 9 * S); // a timed event counts for the file's length
  assert.deepEqual(o.rows.map((r) => r.id), [1]); // error frames have no identifier
});

test("overview: an empty file, and steps on a longer one", () => {
  const e = overviewOf(1, "a", 0, src([]), none);
  assert.deepEqual([e.t0, e.t1, e.frames, e.rows.length, e.errors.length], [0, 0, 0, 0, 0]);
  const n = STEP_FRAMES + 10;
  const long: OverviewFrames = { count: n, t: (i) => i, id: () => 1, ch: () => 1, flags: () => 0, data: () => new Uint8Array(1), channels: [1], events: [] };
  const seen: number[] = [], g = overviewSteps(1, "a", 0, long, none);
  for (;;) { const r = g.next(); if (r.done) break; seen.push(r.value); }
  assert.deepEqual(seen, [STEP_FRAMES, n + STEP_FRAMES]);
});

test("findings: a gap needs a limit, and says which one and how long", () => {
  const frames: F[] = [0, 10, 20, 90, 100, 130].map((t) => [t * MS, 1, 0x10, 0, []]);
  frames.push([300 * MS, 1, 0x11, 0, []]);
  const s = src(frames), o = overviewOf(1, "a", 0, s, none), base = { dm1GapNs: 3 * S, isJ: () => false, channels: [1] };
  assert.deepEqual(findingsOf(o, diagnose(1, "a", 0, s, base), idText), []);
  assert.deepEqual(findingsOf(o, null, idText), []);
  const user = findingsOf(o, diagnose(1, "a", 0, s, { ...base, gapNs: 25 * MS }), idText);
  const ten = user.find((x) => x.text.startsWith("0x10"))!;
  assert.equal(ten.text, "0x10: 3 gaps, the longest for 170 ms, until the end of the log (your limit is 25 ms)");
  assert.equal(ten.t, 130 * MS);
  assert.deepEqual(ten.spans, [{ from: 20 * MS, to: 90 * MS }, { from: 100 * MS, to: 130 * MS }, { from: 130 * MS, to: 300 * MS }]);
  const msg = { id: 0x10, ext: false, name: "Engine", length: 0, sender: "", signals: [], attrs: {}, line: 1, cycleTimeMs: 20 };
  const db = findingsOf(o, diagnose(1, "a", 0, s, { ...base, findMessage: (_c, id) => (id === 0x10 ? msg : null) }), idText);
  assert.deepEqual(db.map((x) => x.text), ["Engine: 2 gaps, the longest for 170 ms, until the end of the log (the database expects one every 20 ms)"]);
});

test("lengthText and readStretch", () => {
  assert.equal(lengthText(1.25 * MS), "1.25 ms");
  assert.equal(lengthText(20.04 * MS), "20 ms");
  assert.equal(lengthText(2 * S), "2 s");
  const f = { t0: S, t1: 10 * S };
  assert.deepEqual(readStretch("2", "3.5", f), { t0: 2 * S, t1: 3.5 * S });
  assert.deepEqual(readStretch("3.5", "2", f), { t0: 2 * S, t1: 3.5 * S });
  assert.deepEqual(readStretch("", "4", f), { t0: S, t1: 4 * S });
  assert.deepEqual(readStretch("0", "99", f), { t0: S, t1: 10 * S });
  assert.equal(typeof readStretch("x", "4", f), "string");
  assert.equal(typeof readStretch("20", "30", f), "string");
});

test("the made-up example: reads without skipped lines, says it is made up, and holds its three findings", async () => {
  const log = exampleLog(), dbs = exampleDatabases();
  for (const f of [log, ...dbs]) { assert.match(f.name, /^made-up-/); assert.match(f.text, /Made-up data: an example/); }
  const store = new FrameStore();
  await readBlob(new Blob([log.text]), readAsc, store);
  assert.equal(store.skips.size, 0);
  const engine = parseDbc(new TextEncoder().encode(dbs[0].text), dbs[0].name);
  const find = (_c: number, id: number, ext: boolean) => engine.messages.find((m) => m.id === id && m.ext === ext) ?? null;
  const o = overviewOf(1, log.name, 0, store, none);
  const d = diagnose(1, log.name, 0, store, { dm1GapNs: 3 * S, isJ: (ch) => ch === 2, channels: [1, 2], findMessage: find });
  const got = findingsOf(o, d, idText).map((x) => [x.kind, x.text]);
  assert.deepEqual(got, [
    ["gap", "DemoVehicle: no frame for 2.1 s (the database expects one every 50 ms)"],
    ["error", "3 error records within 12 ms"],
    ["fault", "Fault code SPN 520201, FMI 0 from address 0, listed for 14 s"],
  ]);
});
