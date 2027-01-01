import { test } from "node:test";
import assert from "node:assert/strict";
import { allStart, byName, farApart, offsetToMatch, oneAfterAnother, places, roughly, type AlignFile } from "./align.ts";
import { mergeShifts } from "./trace.ts";

const f = (id: number, name: string, startMs: number | null, tMin: number, tMax: number, offset = 0): AlignFile => ({ id, name, startMs, tMin, tMax, offset });

/** Places a time with the trace's own rule (mergeShifts), so the two cannot drift apart. */
function placed(files: AlignFile[], k: number, t: number): number {
  const { shifts } = mergeShifts(files.map((x) => x.startMs), files.map((x) => x.offset * 1e9));
  return t + shifts[k];
}

test("line up on an event: both rows get the same time, by the trace's own merge rule", () => {
  // Hand check: A starts 10:00:00.000, B 10:00:05.000 by its own clock. The event is at 12.5 s in A and 3 s in B, so B
  // stands at 8 s and must move by +4.5 s.
  const a = f(1, "a", 36_000_000, 0, 60e9), b = f(2, "b", 36_005_000, 0, 60e9);
  assert.equal(offsetToMatch([a, b], a, 12.5e9, b, 3e9), 4.5);
  // Without start times in every file, the files' own time zeros are used: +9.5 s.
  const c = { ...b, startMs: null };
  assert.equal(offsetToMatch([a, c], a, 12.5e9, c, 3e9), 9.5);
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let r = 0; r < 300; r++) {
    const states = rnd() < 0.5;
    const files = [0, 1, 2].map((k) => f(k, `f${k}`, states || (k && rnd() < 0.5) ? 1_700_000_000_000 + Math.floor(rnd() * 1e8) : null, 0, 1e12, Math.round((rnd() - 0.5) * 1e6) / 1000));
    const ta = Math.floor(rnd() * 1e12), tb = Math.floor(rnd() * 1e12);
    files[2].offset = offsetToMatch(files, files[0], ta, files[2], tb);
    const d = placed(files, 0, ta) - placed(files, 2, tb);
    assert.ok(Math.abs(d) <= 32, `difference ${d} ns`);
  }
});

test("one after another: natural name order, each file starts where the one before ends", () => {
  const files = [f(1, "log 10.asc", null, 0, 5e9), f(2, "log 2.asc", null, 1e9, 4e9), f(3, "Log 1.asc", null, 0.5e9, 2e9)];
  const order = byName(files);
  assert.deepEqual(order.map((x) => x.id), [3, 2, 1]);
  const off = oneAfterAnother(order);
  assert.deepEqual([...off], [[3, 0], [2, 1], [1, 5]]);
  const p = places(order.map((x) => ({ ...x, offset: off.get(x.id)! })))!;
  assert.deepEqual(p, [{ from: 0.5e9, to: 2e9 }, { from: 2e9, to: 5e9 }, { from: 5e9, to: 10e9 }]);
});

test("same names keep the order they were opened in; files without times get offset 0", () => {
  assert.deepEqual(byName([f(5, "x", null, 0, 1), f(4, "x", null, 0, 1)]).map((x) => x.id), [5, 4]);
  const none: AlignFile = { id: 9, name: "y", startMs: null, tMin: null, tMax: null, offset: 0 };
  assert.deepEqual([...oneAfterAnother([f(1, "x", null, 0, 3e9), none, f(2, "z", null, 0, 1e9)])], [[1, 0], [9, 0], [2, 3]]);
  assert.equal(places([none]), null);
  assert.equal(allStart([]), false);
});

test("far apart: a long pause between recordings is found, by the stated start times and the offsets", () => {
  const day = 86_400_000, s = 1e9;
  // 10 s recorded, then 20 s starting two days later: the pause is two days less 10 s, and the line ends 20 s after it.
  const a = f(1, "a", 1_700_000_000_000, 0, 10 * s), b = f(2, "b", 1_700_000_000_000 + 2 * day, 0, 20 * s);
  assert.deepEqual(farApart([b, a]), { gapNs: (172_800 - 10) * s, endNs: (172_800 + 20) * s });
  // An offset that brings them together ends it; so does a file without a start time, or one file alone.
  assert.equal(farApart([a, { ...b, offset: -172_790 }]), null);
  assert.equal(farApart([a, { ...b, startMs: null }]), null);
  assert.equal(farApart([a]), null);
  // Not far: an hour's pause between two recordings of an hour; a pause of 59 s between short ones.
  assert.equal(farApart([f(1, "a", 0, 0, 3600 * s), f(2, "b", 7_200_000, 0, 3600 * s)]), null);
  assert.equal(farApart([f(1, "a", 0, 0, 1 * s), f(2, "b", 60_000, 0, 1 * s)]), null);
  // Just over the ratio: 2 s recorded, a pause of 61 s. Files over the same stretch count once.
  assert.equal(farApart([f(1, "a", 0, 0, 1 * s), f(2, "b", 62_000, 0, 1 * s)])!.gapNs, 61 * s);
  assert.equal(farApart([f(1, "a", 0, 0, 7 * s), f(3, "c", 0, 1 * s, 6 * s), f(2, "b", 77_000, 0, 0)]), null);
  assert.equal(farApart([f(1, "a", 0, 0, 7 * s), f(3, "c", 0, 1 * s, 6 * s), f(2, "b", 77_001, 0, 0)])!.gapNs, 70.001 * s);
});

test("start every file at zero: the stated start times are left out everywhere, by the trace's own rule", () => {
  const a = f(1, "a", 36_000_000, 0, 60e9), b = f(2, "b", 90_000_000, 1e9, 50e9, 2);
  assert.deepEqual(mergeShifts([a.startMs, b.startMs], [0, 2e9], true), { shifts: [0, 2e9], byStart: false });
  assert.deepEqual(places([a, b], true), [{ from: 0, to: 60e9 }, { from: 3e9, to: 52e9 }]);
  assert.equal(offsetToMatch([a, b], a, 12.5e9, b, 3e9, true), 9.5);
});

test("a length of time in words", () => {
  assert.deepEqual([1, 61, 119, 300, 7199, 7200, 86_400, 172_800, 31_527_320].map((s) => roughly(s * 1e9)),
    ["1 second", "61 seconds", "119 seconds", "5 minutes", "120 minutes", "2 hours", "24 hours", "2 days", "365 days"]);
});
