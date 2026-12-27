import { test } from "node:test";
import assert from "node:assert/strict";
import * as calc from "./calc.ts";

const near = (got: number, want: number, rel: number, what = "") => assert.ok(got === want || Math.abs(got - want) <= rel * Math.abs(want), `${what}: got ${got}, want ${want}`);
const total = (a: number, b: number, pmf: (j: number) => number) => { let s = 0; for (let j = a; j <= b; j++) s += pmf(j); return s; };

test("between: the same as adding up the single counts, for every pair of ends", () => {
  for (const p of [0.001, 0.3, 0.5, 0.97]) for (let a = 0; a <= 15; a++) for (let b = a; b <= 15; b++) near(calc.binomBetween(a, b, 15, p), total(a, b, (j) => calc.binomPmf(j, 15, p)), 1e-12, `binom ${a} ${b} ${p}`);
  for (const mu of [0.01, 2.5, 30]) for (let a = 0; a <= 40; a += 3) for (let b = a; b <= 60; b += 4) near(calc.poisBetween(a, b, mu), total(a, b, (j) => calc.poisPmf(j, mu)), 1e-12, `pois ${a} ${b} ${mu}`);
  for (const [N, K, n] of [[52, 13, 7], [30, 25, 12], [40, 3, 20]]) for (let a = 0; a <= 12; a++) for (let b = a; b <= 12; b++) near(calc.hyperBetween(a, b, N, K, n), total(a, b, (j) => calc.hyperPmf(j, N, K, n)), 1e-12, `hyper ${N} ${K} ${n} ${a} ${b}`);
});

test("between: ends outside the possible counts, every count, none, and certain or impossible chances", () => {
  assert.equal(calc.binomBetween(-3, 99, 10, 0.3), 1); assert.equal(calc.binomBetween(11, 20, 10, 0.3), 0); assert.equal(calc.binomBetween(4, 3, 10, 0.3), 0);
  assert.equal(calc.binomBetween(0, 3, 10, 0), 1); assert.equal(calc.binomBetween(1, 3, 10, 0), 0); assert.equal(calc.binomBetween(3, 10, 10, 1), 1); assert.equal(calc.binomBetween(3, 9, 10, 1), 0);
  assert.equal(calc.poisBetween(0, 3, 0), 1); assert.equal(calc.poisBetween(1, 3, 0), 0);
  assert.equal(calc.hyperBetween(0, 5, 10, 5, 8), 1);   // at least 3 are certain
  assert.equal(calc.hyperBetween(0, 2, 10, 5, 8), 0);
});

test("between: small answers and large sizes keep their digits", () => {
  near(calc.binomBetween(520, 1000, 1000, 0.4), calc.binomAtLeast(520, 1000, 0.4), 1e-12);
  near(calc.poisBetween(200, 100000, 100), calc.poisAtLeast(200, 100), 1e-12);
  near(calc.hyperBetween(30, 50, 1e6, 1000, 5000), calc.hyperAtLeast(30, 1e6, 1000, 5000), 1e-12);
  near(calc.binomBetween(500000, 500000, 1e6, 0.5), calc.binomPmf(500000, 1e6, 0.5), 1e-12);
  // The two halves on either side of the middle, and the middle itself, make up everything.
  near(2 * calc.binomBetween(0, 499999, 1e6, 0.5) + calc.binomPmf(500000, 1e6, 0.5), 1, 1e-12);
  assert.equal(calc.binomBetween(600000, 700000, 1e6, 0.5), 0);   // too small for the computer to hold
});

test("between: the peak is where the chance stops rising", () => {
  for (const [a, b, n] of [[3, 6, 10], [1, 3, 100], [45, 55, 100], [90, 99, 100]]) {
    const x = calc.binomBetweenPeak(a, b, n), at = (p: number) => calc.binomBetween(a, b, n, p);
    assert.ok(at(x) > at(x * 0.999) && at(x) > at(x + 0.001 * Math.min(x, 1 - x)), `${a} ${b} ${n}`);
  }
  for (const [a, b] of [[1, 3], [4, 20], [95, 105]]) {
    const x = calc.poisBetweenPeak(a, b);
    assert.ok(calc.poisBetween(a, b, x) > calc.poisBetween(a, b, x * 0.999) && calc.poisBetween(a, b, x) > calc.poisBetween(a, b, x * 1.001), `${a} ${b}`);
  }
  near(calc.poisBetweenPeak(1, 3), 6 ** (1 / 3), 1e-14);
});

test("sumRange adds the listed chances, and only those", () => {
  const dist = [0.1, 0.2, 0.3, 0.4];
  near(calc.sumRange(dist, 1, 2), 0.5, 1e-15); near(calc.sumRange(dist, 3, 9), 0.4, 1e-15); assert.equal(calc.sumRange(dist, 2, 1), 0); assert.equal(calc.sumRange(dist, -2, -1), 0);
  assert.ok(calc.sumRange(Array(10).fill(0.1), 0, 9) <= 1);
});

test("backwards: the chance or average found gives back the target", () => {
  for (const target of [0.001, 0.5, 0.95, 0.99999]) {
    for (const [k, n] of [[1, 1], [1, 100], [20, 20], [3, 50], [1000, 1000000]]) near(calc.binomAtLeast(k, n, calc.chanceForAtLeast(k, n, target)), target, 1e-10, `${k} of ${n}`);
    for (const k of [1, 4, 1000]) near(calc.poisAtLeast(k, calc.meanForAtLeast(k, target)), target, 1e-10, `${k}`);
  }
  near(calc.chanceForAtLeast(20, 20, 0.95), 0.95 ** (1 / 20), 1e-13); near(calc.meanForAtLeast(1, 0.9), Math.log(10), 1e-14);
  for (const x of [calc.chanceForAtLeast(0, 5, 0.5), calc.chanceForAtLeast(6, 5, 0.5), calc.meanForAtLeast(0, 0.5)]) assert.ok(Number.isNaN(x));
  assert.equal(calc.timeForMean(3, 2, 10), 15);   // 2 every 10: an average of 3 takes 15
});

test("how many to allow for: the first count that reaches the target, also when it equals it exactly", () => {
  for (const [n, p] of [[200, 0.9], [37, 0.2], [1000000, 0.3]]) for (const target of [0.01, 0.5, 0.95, 0.9999]) {
    const m = calc.binomAllow(target, n, p);
    assert.ok(calc.binomAtMost(m, n, p) >= target && calc.binomAtMost(m - 1, n, p) < target, `${n} ${p} ${target}`);
  }
  for (const n of [1, 11, 101, 9999, 999999]) assert.equal(calc.binomAllow(0.5, n, 0.5), (n - 1) / 2, `half of ${n}`);
  for (const mu of [0.3, 4, 1000000]) { const m = calc.poisAllow(0.95, mu); assert.ok(calc.poisAtMost(m, mu) >= 0.95 && calc.poisAtMost(m - 1, mu) < 0.95); }
  assert.equal(calc.poisAllow(Math.exp(-2), 2), 0);
  assert.equal(calc.binomAllow(1, 10, 0.5), 10); assert.equal(calc.poisAllow(1, 2), Infinity); assert.equal(calc.poisAllow(1, 0), 0);
});

test("how many to draw: the same as trying one by one, and quick in a pool of 1,000,000,000", () => {
  for (const [N, K] of [[52, 4], [30, 12], [10, 10]]) for (const k of [1, 2, 4]) for (const target of [0.05, 0.5, 0.99]) {
    let m = 0; while (calc.hyperAtLeast(k, N, K, m) < target * (1 - 1e-12)) m++;
    assert.equal(calc.drawsForAtLeast(k, target, N, K), m, `${N} ${K} ${k} ${target}`);
  }
  assert.equal(calc.drawsForAtLeast(1, 0.5, 1e9, 1), 5e8);       // one marked: the chance is the share drawn
  assert.equal(calc.drawsForAtLeast(1, 0.5, 2, 1), 1);
  assert.equal(calc.drawsForAtLeast(1e6, 0.5, 1e9, 1e9), 1e6);   // all of them are marked
  for (const [k, target, K] of [[1, 0.95, 1000], [1000000, 0.95, 5e8], [1000000, 0.5, 31000000], [100000, 0.9, 1000000]]) {
    const m = calc.drawsForAtLeast(k, target, 1e9, K);
    assert.ok(calc.hyperAtLeast(k, 1e9, K, m) >= target && calc.hyperAtLeast(k, 1e9, K, m - 1) < target, `${k} ${target} ${K}`);
  }
});

test("tries for a streak: agrees with `streak` at the answer and one try earlier, for both kinds", () => {
  for (const kind of ["success", "either"] as const) for (const p of [0.01, 0.2, 0.5, 0.9, 0.999]) for (const r of [1, 2, 3, 6, 25]) for (const target of [0.001, 0.5, 0.99]) {
    const { tries, at, below } = calc.streakSearch(target, r, p, kind);
    if (tries > 20000) continue;
    near(at, calc.streak(tries, r, p, kind), 1e-12, `${kind} ${p} ${r}`); near(below, calc.streak(tries - 1, r, p, kind), 1e-12, `${kind} ${p} ${r}, one earlier`);
    assert.ok(at >= target * (1 - 1e-12) && below < target);
    assert.equal(calc.triesForStreak(target, r, p, kind), tries);
  }
  // Longer than `streak` itself can be asked for a quick answer: 260,981 tries of either kind with streaks of 100.
  assert.equal(calc.triesForStreak(0.5, 100, 0.9, "either"), 260981);
  assert.ok(calc.streak(260980, 100, 0.9, "either") < 0.5 && calc.streak(260981, 100, 0.9, "either") >= 0.5);
});

test("tries for a streak: Infinity past 1,000,000 tries, and targets met exactly", () => {
  for (const kind of ["success", "either"] as const) assert.equal(calc.triesForStreak(0.5, 40, 0.5, kind), Infinity);
  assert.equal(calc.triesForStreak(0.5, 1, 0.5, "success"), 1); assert.equal(calc.triesForStreak(0.75, 1, 0.5, "success"), 2);
  assert.equal(calc.triesForStreak(0.19, 1, 0.1, "success"), 2);
  assert.equal(calc.triesForStreak(0.375, 2, 0.5, "success"), 3);   // HHH, HHT, THH: 3 of 8
  assert.equal(calc.triesForStreak(0.75, 2, 0.5, "either"), 3);     // all but HTH and THT
});

test("counts that would be unusual: the nearest ones to the average that qualify", () => {
  for (const [n, p] of [[100, 0.5], [40, 0.1], [1000000, 0.5], [50, 0.9]]) for (const level of [0.025, 0.005, 0.0005]) {
    const high = calc.binomRareHigh(n, p, level), low = calc.binomRareLow(n, p, level);
    assert.ok(calc.binomAtLeast(high, n, p) <= level && calc.binomAtLeast(high - 1, n, p) > level, `high ${n} ${p}`);
    assert.ok(calc.binomAtMost(low, n, p) <= level && calc.binomAtMost(low + 1, n, p) > level, `low ${n} ${p}`);
    if (p === 0.5) assert.equal(high + low, n);
  }
  assert.equal(calc.binomRareHigh(1, 0.025, 0.025), 1);   // exactly the level counts
  assert.equal(calc.binomRareHigh(5, 0.5, 0.025), 6); assert.equal(calc.binomRareLow(5, 0.5, 0.025), -1);
});
