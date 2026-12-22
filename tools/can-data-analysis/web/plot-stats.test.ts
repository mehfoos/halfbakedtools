import { test } from "node:test";
import assert from "node:assert/strict";
import { rangeStats } from "./plot-stats.ts";
import type { Series } from "./series.ts";

const ser = (t: number[], v: number[]): Series => ({ key: "k", name: "s", unit: "", t: Float64Array.from(t), v: Float64Array.from(v) });

test("hand-worked example: counts, min, max, both means", () => {
  // Samples at 0, 1, 3, 4 s holding 10, 20, 40, 0 (ns times).
  const s = ser([0, 1e9, 3e9, 4e9], [10, 20, 40, 0]);
  const r = rangeStats(s, 0.5e9, 3.5e9);
  assert.equal(r.count, 2); // the samples at 1 s and 3 s
  assert.equal(r.na, 0);
  assert.equal(r.min, 20);
  assert.equal(r.max, 40);
  assert.equal(r.mean, 30);
  // Step line: 10 for 0.5 s (held into A), 20 for 2 s, 40 for 0.5 s; over 3 s: (5 + 40 + 20) / 3.
  assert.equal(r.twMean, 65 / 3);
  // Cursor order does not matter.
  assert.deepEqual(rangeStats(s, 3.5e9, 0.5e9), r);
});

test("both ends are included, and a range ending on the last sample is covered", () => {
  const s = ser([0, 1e9, 2e9], [1, 2, 3]);
  const r = rangeStats(s, 0, 2e9);
  assert.equal(r.count, 3);
  assert.equal(r.mean, 2);
  assert.equal(r.twMean, 1.5); // 1 for 1 s, 2 for 1 s; the last sample holds nowhere
  assert.equal(r.twGap, undefined);
});

test("NA: no samples between the cursors, before the first sample, past the last, an NA held, same time", () => {
  const s = ser([1e9, 2e9, 5e9, 6e9], [1, NaN, 3, 4]);
  const none = rangeStats(s, 1.2e9, 1.8e9);
  assert.equal(none.count, 0);
  assert.ok(Number.isNaN(none.min) && Number.isNaN(none.max) && Number.isNaN(none.mean));
  assert.equal(none.twMean, 1); // the step line holds 1 over the whole range
  assert.equal(rangeStats(s, 0, 1.5e9).twGap, "before-first");
  assert.equal(rangeStats(s, 5.5e9, 7e9).twGap, "after-last");
  const held = rangeStats(s, 1.5e9, 5.5e9);
  assert.equal(held.twGap, "na-held");
  assert.ok(Number.isNaN(held.twMean));
  assert.equal(held.count, 2);
  assert.equal(held.na, 1);
  assert.equal(held.mean, 3); // NA is left out, never taken as 0
  const same = rangeStats(s, 5e9, 5e9);
  assert.equal(same.twGap, "same-time");
  assert.equal(same.count, 1);
  assert.equal(same.max, 3);
});

test("an NA sample that holds for no time (a later sample at the same time) does not make the mean NA", () => {
  const s = ser([0, 1e9, 1e9, 2e9], [2, NaN, 4, 6]);
  const r = rangeStats(s, 0, 2e9);
  assert.equal(r.twMean, 3); // 2 for 1 s, 4 for 1 s
  assert.equal(r.na, 1);
});

// ---------------------------------------------------------------- against brute force

function rng(seed: number): () => number {
  let x = seed >>> 0;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; };
}

/** The step line's value at time m by a plain scan: the last sample at or before m, if a later sample exists. */
function heldBrute(t: number[], v: number[], m: number): number | undefined {
  let k = -1;
  for (let i = 0; i < t.length; i++) if (t[i] <= m) k = i;
  if (k < 0) return undefined;
  if (!t.some((x) => x > m)) return undefined; // the last sample of all holds nowhere
  return v[k];
}

function brute(t: number[], v: number[], ta: number, tb: number) {
  const lo = Math.min(ta, tb), hi = Math.max(ta, tb);
  const inR = t.map((x, i) => [x, v[i]]).filter(([x]) => x >= lo && x <= hi).map(([, y]) => y);
  const real = inR.filter((y) => !Number.isNaN(y));
  // Time-weighted: cut [lo, hi] at every sample time inside it and read the step line in the middle of each piece.
  const cuts = [...new Set([lo, hi, ...t.filter((x) => x > lo && x < hi)])].sort((a, b) => a - b);
  let area = 0, ok = hi > lo;
  for (let k = 0; ok && k + 1 < cuts.length; k++) {
    const h = heldBrute(t, v, (cuts[k] + cuts[k + 1]) / 2);
    if (h === undefined || Number.isNaN(h)) ok = false; else area += h * (cuts[k + 1] - cuts[k]);
  }
  return {
    count: inR.length, na: inR.length - real.length,
    min: real.length ? Math.min(...real) : NaN, max: real.length ? Math.max(...real) : NaN,
    mean: real.length ? real.reduce((a, b) => a + b, 0) / real.length : NaN,
    twMean: ok ? area / (hi - lo) : NaN,
  };
}

const close = (a: number, b: number) => (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

test("matches a brute-force count, min, max, sample mean and time-weighted mean on random signals", () => {
  const r = rng(42);
  for (let trial = 0; trial < 400; trial++) {
    const n = Math.floor(r() * 30);
    const t: number[] = [];
    let x = Math.floor(r() * 5);
    for (let i = 0; i < n; i++) { x += Math.floor(r() * 4); t.push(x); } // steps of 0 to 3: same-time samples too
    const v = t.map(() => (r() < 0.12 ? NaN : Math.round((r() - 0.5) * 2000) / 8));
    const span = (t.length ? t[t.length - 1] : 10) + 6;
    const ta = Math.floor(r() * span) - 3 + (r() < 0.5 ? 0.5 : 0), tb = Math.floor(r() * span) - 3;
    const got = rangeStats(ser(t, v), ta, tb), want = brute(t, v, ta, tb);
    const where = `trial ${trial}: t=${JSON.stringify(t)} v=${JSON.stringify(v)} A=${ta} B=${tb}`;
    assert.equal(got.count, want.count, where);
    assert.equal(got.na, want.na, where);
    for (const k of ["min", "max", "mean", "twMean"] as const) assert.ok(close(got[k], want[k]), `${where}: ${k} ${got[k]} vs ${want[k]}`);
    assert.equal(got.twGap === undefined, !Number.isNaN(want.twMean), where);
  }
});
