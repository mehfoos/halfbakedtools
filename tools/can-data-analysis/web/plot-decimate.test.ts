import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lowerBound, upperBound, buildPyramid, pyramidFor, PYRAMID_FROM, firstFinite, lastFinite, nanCount, hasNaN, argMinMax,
  countOutside, valueRange, decimate, adoptPyramid,
} from "./plot-decimate.ts";
import type { Pyramid } from "./plot-decimate.ts";

const F = (a: number[]) => Float64Array.from(a);

// Small seeded generator so failures repeat.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function randomSeries(n: number, seed: number, nanShare = 0.05) {
  const r = rng(seed);
  const t = new Float64Array(n), v = new Float64Array(n);
  let tt = 0, x = 0;
  for (let i = 0; i < n; i++) {
    tt += r() < 0.1 ? 0 : Math.floor(r() * 1000); // repeated times too
    t[i] = tt;
    x += r() - 0.5;
    v[i] = r() < nanShare ? NaN : r() < 0.02 ? x + 50 * (r() - 0.5) : Math.round(x * 4) / 4; // spikes and ties
  }
  // a long NA run
  for (let i = Math.floor(n / 3); i < Math.min(n, Math.floor(n / 3) + 300); i++) v[i] = NaN;
  return { t, v };
}

test("lowerBound and upperBound on repeated times", () => {
  const t = F([1, 2, 2, 2, 5]);
  assert.equal(lowerBound(t, 2), 1);
  assert.equal(upperBound(t, 2), 4);
  assert.equal(lowerBound(t, 0), 0);
  assert.equal(upperBound(t, 9), 5);
  assert.equal(lowerBound(t, 3), 4);
  assert.equal(upperBound(t, 1), 1);
});

test("pyramid queries equal plain scans (several fans, random ranges, NA runs)", () => {
  const { v } = randomSeries(5000, 7);
  for (const fan of [2, 4, 32]) {
    const p = buildPyramid(v, fan);
    assert.ok(p.levels.length >= 1);
    const r = rng(fan);
    for (let k = 0; k < 400; k++) {
      const a = Math.floor(r() * v.length), b = a + Math.floor(r() * (v.length - a + 1));
      assert.deepEqual(argMinMax(v, p, a, b), argMinMax(v, null, a, b), `argMinMax ${a}-${b} fan ${fan}`);
      assert.equal(nanCount(v, p, a, b), nanCount(v, null, a, b));
      assert.equal(hasNaN(v, p, a, b), nanCount(v, null, a, b) > 0);
      assert.equal(firstFinite(v, p, a, b), firstFinite(v, null, a, b));
      assert.equal(lastFinite(v, p, a, b), lastFinite(v, null, a, b));
      const lo = r() * 4 - 2, hi = lo + r() * 3;
      assert.deepEqual(countOutside(v, p, a, b, lo, hi), countOutside(v, null, a, b, lo, hi));
    }
  }
});

test("plain scans: hand-typed values", () => {
  const v = F([3, NaN, -1, 7, 7, NaN, -1]);
  assert.deepEqual(argMinMax(v, null, 0, 7), [2, 3]); // earliest index on ties
  assert.equal(nanCount(v, null, 0, 7), 2);
  assert.equal(firstFinite(v, null, 1, 2), -1);
  assert.equal(lastFinite(v, null, 0, 7), 6);
  assert.deepEqual(countOutside(v, null, 0, 7, 0, 5), { above: 2, below: 2 });
  assert.deepEqual(valueRange(v, null, 0, 7), { min: -1, max: 7 });
  assert.equal(valueRange(F([NaN, NaN]), null, 0, 2), null);
});

test("pyramidFor caches long series only", () => {
  assert.equal(pyramidFor(new Float64Array(10)), null);
  const v = new Float64Array(PYRAMID_FROM);
  const p = pyramidFor(v);
  assert.ok(p);
  assert.equal(pyramidFor(v), p);
});

test("adoptPyramid uses a pyramid built elsewhere (the worker) only when it fits", () => {
  const v = new Float64Array(PYRAMID_FROM).map((_, i) => i % 7);
  const built = buildPyramid(v);
  const copy = new Float64Array(v);
  adoptPyramid(copy, built);
  assert.equal(pyramidFor(copy), built);
  const short = new Float64Array(PYRAMID_FROM + 1);
  adoptPyramid(short, built); // wrong length: ignored, a fresh one is built
  const own = pyramidFor(short);
  assert.ok(own);
  assert.notEqual(own, built);
  assert.equal(own.n, short.length);
});

test("decimate: hand-typed example", () => {
  // 10 samples at 0..9 s; 2 columns of 5 s: [0,5) holds samples 0-4, [5,9] holds 5-9.
  const t = F([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => s * 1e9));
  const v = F([5, 9, 1, 4, 6, 2, NaN, 8, 3, 7]);
  const d = decimate(t, v, null, 0, 9e9, 2);
  // Column 1: first 0 (5), max 1 (9), min 2 (1), last 4 (6). Column 2: first 5 (2), min 5, max 7 (8), last 9 (7).
  assert.deepEqual([...d.idx.subarray(0, d.count)], [0, 1, 2, 4, 5, 7, 9]);
  // The NA at index 6 lies between drawn points 5 and 7: the line breaks before 7.
  assert.deepEqual([...d.brk.subarray(0, d.count)], [0, 0, 0, 0, 0, 1, 0]);
  assert.equal(d.inView, 10);
  assert.equal(d.first, 0);
});

test("decimate: sample just before and just after the view are added so lines reach the edges", () => {
  const t = F([0, 10, 20, 30]), v = F([1, 2, 3, 4]);
  const d = decimate(t, v, null, 12, 25, 100);
  assert.deepEqual([...d.idx.subarray(0, d.count)], [1, 2, 3]);
  assert.equal(d.inView, 1);
  const e = decimate(t, F([NaN, 2, 3, NaN]), null, 12, 25, 100);
  assert.deepEqual([...e.idx.subarray(0, e.count)], [1, 2]); // NA neighbours are not drawn
});

// The exactness check: compare with a brute-force pass over every sample.
function checkExact(t: Float64Array, v: Float64Array, p: Pyramid | null, t0: number, t1: number, cols: number) {
  const d = decimate(t, v, p, t0, t1, cols);
  const idx = [...d.idx.subarray(0, d.count)];
  const start = lowerBound(t, t0), end = upperBound(t, t1);
  assert.ok(d.count <= 4 * cols + 2);
  for (let k = 0; k < idx.length; k++) {
    assert.ok(Number.isFinite(v[idx[k]]), "only finite samples are drawn");
    if (k) assert.ok(idx[k] > idx[k - 1], "ascending");
    assert.ok(idx[k] >= start - 1 && idx[k] <= end, "only the view and its two neighbours");
    // Break flag = an NA between this point and the previous drawn one.
    if (k) {
      let nan = false;
      for (let i = idx[k - 1] + 1; i < idx[k]; i++) if (v[i] !== v[i]) nan = true;
      assert.equal(d.brk[k], nan ? 1 : 0, `break flag at ${idx[k]}`);
    }
  }
  const set = new Set(idx);
  const dt = (t1 - t0) / cols;
  // Each column: its first and last finite sample are drawn, and its lowest and highest value are drawn (exactly
  // those values); every drawn sample of the column lies within the column's real lowest..highest.
  const colOf = (i: number) => Math.min(cols - 1, Math.floor((t[i] - t0) / dt));
  const byCol = new Map<number, number[]>(), total = new Map<number, number>();
  for (let i = start; i < end; i++) {
    // Use the same boundary rule as decimate (lowerBound of t0 + c*dt).
    let c = colOf(i);
    while (c > 0 && t[i] < t0 + c * dt) c--;
    while (c < cols - 1 && t[i] >= t0 + (c + 1) * dt) c++;
    total.set(c, (total.get(c) ?? 0) + 1);
    if (v[i] !== v[i]) continue;
    if (!byCol.has(c)) byCol.set(c, []);
    byCol.get(c)!.push(i);
  }
  for (const [c, members] of byCol) {
    const vals = members.map((i) => v[i]);
    const mn = Math.min(...vals), mx = Math.max(...vals);
    const drawn = members.filter((i) => set.has(i));
    assert.ok(set.has(members[0]) && set.has(members[members.length - 1]), `column ${c}: first and last drawn`);
    assert.ok(drawn.some((i) => v[i] === mn), `column ${c}: lowest drawn`);
    assert.ok(drawn.some((i) => v[i] === mx), `column ${c}: highest drawn`);
    for (const i of drawn) assert.ok(v[i] >= mn && v[i] <= mx, `column ${c}: nothing outside the real range`);
    if (total.get(c)! <= 4) assert.equal(drawn.length, members.length, `column ${c}: 4 or fewer samples are all drawn`);
  }
  // Nothing drawn in view that is not a member of some column.
  for (const i of idx) if (i >= start && i < end) assert.ok([...byCol.values()].some((m) => m.includes(i)));
  return d;
}

test("decimate is exact against brute force (random data, NA, ties, spikes; with and without pyramid)", () => {
  const { t, v } = randomSeries(20000, 3);
  const p = buildPyramid(v, 8);
  const T = t[t.length - 1];
  const r = rng(11);
  for (let k = 0; k < 25; k++) {
    const a = r() * T, b = a + r() * (T - a) + 1;
    const cols = 1 + Math.floor(r() * 300);
    const d1 = checkExact(t, v, null, a, b, cols);
    const d2 = checkExact(t, v, p, a, b, cols);
    assert.deepEqual([...d1.idx.subarray(0, d1.count)], [...d2.idx.subarray(0, d2.count)]);
    assert.deepEqual([...d1.brk.subarray(0, d1.count)], [...d2.brk.subarray(0, d2.count)]);
  }
  checkExact(t, v, p, t[0], T, 500);
  checkExact(t, v, p, -1e9, 2 * T, 7);
});

test("decimate reuses an output buffer", () => {
  const { t, v } = randomSeries(3000, 5);
  const d = decimate(t, v, null, 0, t[t.length - 1], 50);
  const same = decimate(t, v, null, 0, t[t.length - 1] / 2, 50, d);
  assert.equal(same, d);
});
