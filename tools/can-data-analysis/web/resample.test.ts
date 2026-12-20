// Tests for resampling onto a common time base. Every expected value below was worked out by hand (shown in the
// comments), in ns on small whole numbers so the arithmetic is easy to repeat.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  resample, resolveFill, allowedMethods, previousOnlyReason, makeSampler, fixedStepBase, updateInstantsBase, nsText, lowerBound,
} from "./resample.ts";
import type { Series } from "./series.ts";

function S(t: number[], v: number[], extra: Partial<Series> = {}): Series {
  return { key: "1/M/" + (extra.name ?? "x"), name: "x", unit: "", t: Float64Array.from(t), v: Float64Array.from(v), ...extra };
}
const N = NaN;
const same = (got: Float64Array, want: number[]) => assert.deepEqual(Array.from(got), want);
const P = { method: "previous", maxAgeNs: null } as const;
const NR = { method: "nearest", maxAgeNs: null } as const;
const L = { method: "linear", maxAgeNs: null } as const;

test("previous: latest sample at or before, empty before the first, held after the last", () => {
  const s = S([10, 20, 30], [1, 2, 3]);
  same(resample(s, [5, 10, 15, 20, 25, 30, 35], P), [N, 1, 1, 2, 2, 3, 3]);
});

test("previous: maximum age (equal is kept, older is empty)", () => {
  const s = S([10, 20, 30], [1, 2, 3]);
  // ages at 10,15,20,25,30,35: 0,5,0,5,0,5
  same(resample(s, [5, 10, 15, 20, 25, 30, 35], { method: "previous", maxAgeNs: 5 }), [N, 1, 1, 2, 2, 3, 3]);
  same(resample(s, [5, 10, 15, 20, 25, 30, 35], { method: "previous", maxAgeNs: 4 }), [N, 1, N, 2, N, 3, N]);
  same(resample(s, [10, 11], { method: "previous", maxAgeNs: 0 }), [1, N]);
});

test("previous: a held NA stays NA until the next sample", () => {
  const s = S([10, 20, 30], [1, N, 3]);
  same(resample(s, [15, 20, 25, 30], P), [1, N, N, 3]);
});

test("nearest: tie goes to the earlier sample; never fills before the first sample", () => {
  const s = S([10, 20], [1, 2]);
  // 14: |4| vs |6| -> 1; 15: 5 vs 5 tie -> earlier 1; 16: 6 vs 4 -> 2; 5: before the first sample -> empty
  same(resample(s, [5, 10, 14, 15, 16, 20, 40], NR), [N, 1, 1, 1, 2, 2, 2]);
});

test("nearest: maximum age is the distance to the chosen sample", () => {
  const s = S([10, 20], [1, 2]);
  // 10: d0 -> 1; 13: d3 -> 1; 14: d4 > 3 -> empty; 15: d5 -> empty; 17: d3 to 20 -> 2; 23: d3 -> 2; 24: d4 -> empty
  same(resample(s, [10, 13, 14, 15, 17, 23, 24], { method: "nearest", maxAgeNs: 3 }), [1, 1, N, N, 2, 2, N]);
});

test("nearest: an NA nearest sample gives NA (not skipped to a further sample)", () => {
  const s = S([10, 20, 30], [1, N, 3]);
  // 12 -> 10 (1); 16 -> 20 (NA); 24 -> 20 (NA); 26 -> 30 (3)
  same(resample(s, [12, 16, 24, 26], NR), [1, N, N, 3]);
});

test("linear: between the samples either side, never extrapolated", () => {
  const s = S([10, 20, 30], [0, 10, 40]);
  // 13: 0 + 10*3/10 = 3; 25: 10 + 30*5/10 = 25; 31: after the last sample -> empty; 5: before the first -> empty
  same(resample(s, [5, 10, 13, 20, 25, 30, 31], L), [N, 0, 3, 10, 25, 40, N]);
});

test("linear: an NA neighbour gives NA; an exact sample time gives that sample", () => {
  const s = S([10, 20, 30], [0, N, 40]);
  same(resample(s, [10, 15, 20, 25, 30], L), [0, N, N, N, 40]);
});

test("linear: maximum age applies to both neighbours", () => {
  const s = S([10, 20], [0, 10]);
  // 12: distances 2 and 8; 15: 5 and 5; 17: 7 and 3
  same(resample(s, [12, 15, 17], { method: "linear", maxAgeNs: 4 }), [N, N, N]);
  same(resample(s, [12, 15, 17], { method: "linear", maxAgeNs: 5 }), [N, 5, N]);
  same(resample(s, [12, 15, 17], { method: "linear", maxAgeNs: 8 }), [2, 5, 7]);
});

test("several samples at one instant: the last one stands for that instant, for every method", () => {
  const a = S([10, 10, 20], [1, 2, 5]);
  same(resample(a, [10, 15], P), [2, 2]);
  same(resample(a, [10, 14], NR), [2, 2]);
  same(resample(a, [15], L), [3.5]); // 2 + (5 - 2) * 5/10
  const b = S([10, 20, 20], [0, 4, 8]);
  same(resample(b, [15], L), [4]); // 0 + (8 - 0) * 5/10
  same(resample(b, [16], NR), [8]);
  same(resample(b, [20], P), [8]);
});

test("fixed step not aligned to the samples", () => {
  const base = fixedStepBase(3, 30, 7); // 3, 10, 17, 24 (31 > 30)
  assert.equal(base.count, 4);
  const times: number[] = [];
  base.forEach((t) => times.push(t));
  assert.deepEqual(times, [3, 10, 17, 24]);
  const s = S([10, 20], [0, 10]);
  same(resample(s, times, P), [N, 0, 0, 10]);
  same(resample(s, times, NR), [N, 0, 10, 10]); // 17: 7 vs 3 -> 20
  same(resample(s, times, L), [N, 0, 7, N]);
  assert.equal(fixedStepBase(0, 30, 10).count, 4); // end included when it falls on a step
  assert.equal(fixedStepBase(5, 4, 1).count, 0);
});

test("fixed step: exact near 2^53 and refuses fractional or unsafe inputs", () => {
  const big = 2 ** 53 - 1;
  const b = fixedStepBase(big - 6, big, 3);
  const got: number[] = [];
  b.forEach((t) => got.push(t));
  assert.deepEqual(got, [big - 6, big - 3, big]);
  assert.throws(() => fixedStepBase(0, 10, 0.5));
  assert.throws(() => fixedStepBase(0, 2 ** 53 + 2, 1));
  assert.throws(() => fixedStepBase(0, 10, 0));
});

test("update instants: every instant of any signal once, optionally limited", () => {
  const a = S([1, 5, 5, 9], [0, 0, 0, 0]), b = S([2, 5, 10], [0, 0, 0]);
  const all: number[] = [];
  const u = updateInstantsBase([a, b]);
  u.forEach((t) => all.push(t));
  assert.deepEqual(all, [1, 2, 5, 9, 10]);
  assert.equal(u.count, 5);
  const part: number[] = [];
  updateInstantsBase([a, b], 2, 9).forEach((t) => part.push(t));
  assert.deepEqual(part, [2, 5, 9]);
});

test("which signals allow only previous value, and resolveFill enforces it", () => {
  const plain = S([0], [0], { name: "speed", unit: "km/h" });
  const table = S([0], [0], { name: "gear", values: [["0", "Park"]] });
  const bit = S([0], [0], { name: "brake", bits: 1 });
  const int = S([0], [0], { name: "count", integer: true });
  assert.deepEqual(allowedMethods(plain), ["previous", "nearest", "linear"]);
  for (const s of [table, bit, int]) {
    assert.deepEqual(allowedMethods(s), ["previous"]);
    assert.ok(previousOnlyReason(s));
    const f = resolveFill(s, [], { method: "linear", maxAgeNs: null });
    assert.equal(f.method, "previous");
    assert.equal(f.requested, "linear");
    assert.match(f.note, /allows previous value only/);
  }
  assert.equal(previousOnlyReason(plain), "");
});

test("resolveFill: a signal rule wins over a unit rule, which wins over the default", () => {
  const s = S([0], [0], { name: "speed", unit: "km/h" });
  const rules = [
    { unit: "km/h", method: "nearest" as const, maxAgeNs: 100 },
    { key: s.key, method: "linear" as const, maxAgeNs: null },
  ];
  assert.deepEqual(resolveFill(s, rules, P), { method: "linear", requested: "linear", maxAgeNs: null, from: "signal", note: "" });
  assert.deepEqual(resolveFill(s, rules.slice(0, 1), P), { method: "nearest", requested: "nearest", maxAgeNs: 100, from: "unit", note: "" });
  assert.deepEqual(resolveFill(s, [], P), { method: "previous", requested: "previous", maxAgeNs: null, from: "default", note: "" });
  assert.throws(() => resolveFill(s, [], { method: "previous", maxAgeNs: -1 }));
});

test("a sampler refuses row times that go backwards", () => {
  const f = makeSampler(S([1], [1]), P);
  f(5);
  assert.throws(() => f(4));
});

test("nsText: exact decimal seconds", () => {
  assert.equal(nsText(0), "0");
  assert.equal(nsText(1_500_000_000), "1.5");
  assert.equal(nsText(-1000), "-0.000001");
  assert.equal(nsText(12_000_010_000), "12.00001");
  assert.equal(nsText(2 ** 53 - 1), "9007199.254740991");
  assert.equal(lowerBound(Float64Array.from([1, 2, 2, 3]), 2), 1);
});
