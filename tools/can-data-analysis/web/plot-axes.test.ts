import { test } from "node:test";
import assert from "node:assert/strict";
import { linearScale, niceStep, stepDecimals, linearTicks, formatTick, autoLimits, timeStep, timeTicks, formatTime, formatDuration } from "./plot-axes.ts";

test("linear scale: data to pixels and back (Y axis upside down)", () => {
  const s = linearScale(0, 100, 300, 100); // 0 at the bottom (y 300), 100 at the top (y 100)
  assert.equal(s.toPx(0), 300);
  assert.equal(s.toPx(100), 100);
  assert.equal(s.toPx(25), 250);
  assert.equal(s.toData(200), 50);
  for (const d of [-7.5, 0.1, 33.3, 1e3]) assert.ok(Math.abs(s.toData(s.toPx(d)) - d) < 1e-9);
  const ns = linearScale(1e9, 3e9, 0, 400); // time in ns to x
  assert.equal(ns.toPx(2e9), 200);
  assert.equal(ns.toData(100), 1.5e9);
});

test("nice steps are 1, 2 or 5 times a power of ten", () => {
  assert.equal(niceStep(10, 5), 2);
  assert.equal(niceStep(10, 10), 1);
  assert.equal(niceStep(7, 5), 2);
  assert.equal(niceStep(100, 5), 20);
  assert.equal(niceStep(1, 10), 0.1);
  assert.equal(niceStep(0.003, 3), 0.001);
  assert.equal(niceStep(24, 5), 5);
  assert.equal(niceStep(2.6e6, 4), 1e6);
  assert.equal(stepDecimals(0.1), 1);
  assert.equal(stepDecimals(0.05), 2);
  assert.equal(stepDecimals(5), 0);
});

test("value ticks: multiples of the step inside the range, without float noise", () => {
  assert.deepEqual(linearTicks(0, 1, 5), { step: 0.2, values: [0, 0.2, 0.4, 0.6, 0.8, 1] });
  assert.deepEqual(linearTicks(-3.7, 12.1, 5).values, [0, 5, 10]);
  assert.deepEqual(linearTicks(0.1, 0.45, 4).values, [0.1, 0.2, 0.3, 0.4]);
  assert.deepEqual(linearTicks(5, 5, 4).values, [5]);
});

test("tick labels", () => {
  assert.equal(formatTick(0.30000000000000004, 0.1), "0.3");
  assert.equal(formatTick(1500, 500), "1500");
  assert.equal(formatTick(-0.0000001, 0.5), "0.0");
  assert.equal(formatTick(0, 0.1), "0.0");
  assert.equal(formatTick(0, 5), "0");
  assert.equal(formatTick(2.5e7, 5e6), "2.5e7");
  assert.equal(formatTick(NaN, 1), "NA");
});

test("automatic limits: 4 % space either side; flat signals; no data", () => {
  assert.deepEqual(autoLimits(0, 100), { min: -4, max: 104 });
  assert.deepEqual(autoLimits(0, 0), { min: -1, max: 1 });
  assert.deepEqual(autoLimits(20, 20), { min: 19, max: 21 });
  assert.equal(autoLimits(Infinity, -Infinity), null);
});

test("relative time ticks: seconds from the start in 1-2-5 steps", () => {
  const r = timeTicks(0, 10e9, 5, { kind: "relative" });
  assert.equal(r.step, 2e9);
  assert.deepEqual(r.ticks.map((x) => x.label), ["0", "2", "4", "6", "8", "10"]);
  assert.deepEqual(r.ticks.map((x) => x.t), [0, 2e9, 4e9, 6e9, 8e9, 10e9]);
  const m = timeTicks(0.5e9, 1.5e9, 5, { kind: "relative" });
  assert.deepEqual(m.ticks.map((x) => x.label), ["0.6", "0.8", "1.0", "1.2", "1.4"]);
  const u = timeTicks(1000, 1010, 5, { kind: "relative" }); // 10 ns wide
  assert.equal(u.step, 2);
  assert.equal(u.ticks[0].label, "0.000001000");
  assert.equal(u.ticks[1].label, "0.000001002");
});

test("absolute time ticks: whole clock steps, date on the first tick and where the date changes", () => {
  const startMs = Date.UTC(2026, 11, 20, 23, 59, 50); // the file's clock read with UTC rules: 2026-12-20 23:59:50
  const r = timeTicks(0, 20e9, 4, { kind: "absolute", startMs });
  assert.equal(r.step, 5e9);
  assert.deepEqual(r.ticks.map((x) => x.label), ["23:59:50", "23:59:55", "00:00:00", "00:00:05", "00:00:10"]);
  assert.deepEqual(r.ticks.map((x) => x.date), ["2026-12-20", undefined, "2026-12-21", undefined, undefined]);
  // A start at 12:00:00.123456 (123 ms + 456,000 ns) and a 2 ms view: ticks on whole 0.5 ms clock readings.
  const q = timeTicks(0, 2e6, 4, { kind: "absolute", startMs: Date.UTC(2026, 0, 1, 12, 0, 0) + 123, startNs: 456000 });
  assert.equal(q.step, 0.5e6);
  assert.deepEqual(q.ticks.map((x) => x.label), ["12:00:00.1235", "12:00:00.1240", "12:00:00.1245", "12:00:00.1250"]);
  assert.equal(q.ticks[0].t, 44000); // 0.1235 s - 0.123456 s = 44 µs after the start
  // Long views use clock steps: 3 hours of view with 4 ticks -> 1 h.
  assert.equal(timeStep(3 * 3600e9, 4, { kind: "absolute", startMs: 0 }), 3600e9);
  assert.equal(timeStep(10 * 86400e9, 5, { kind: "absolute", startMs: 0 }), 2 * 86400e9);
});

test("times and durations for cursor tables", () => {
  assert.equal(formatTime(1.5e9, { kind: "relative" }), "1.500000 s");
  assert.equal(formatTime(-1e-9, { kind: "relative" }, 3), "0.000 s");
  assert.equal(formatTime(2.000123e9, { kind: "absolute", startMs: Date.UTC(2026, 11, 20, 8, 0, 0) }), "2026-12-20 08:00:02.000123");
  assert.equal(formatDuration(-2.5e8, 3), "-0.250 s");
  assert.equal(formatTime(NaN, { kind: "relative" }), "NA");
});
