import { test } from "node:test";
import assert from "node:assert/strict";
import * as calc from "./calc.ts";

const near = (got: number, want: number, rel: number, what = "") => assert.ok(got === want || Math.abs(got - want) <= rel * Math.abs(want), `${what} got ${got}, want ${want}`);

test("a starting view of nothing gives the flat start's own answers", () => {
  for (const [k, n] of [[3, 40], [0, 20], [12, 12], [700, 90000]]) {
    const { a, b } = calc.startingBeta(0.3, 0, k, n), r = calc.rateFromCount(k, n, 95);
    assert.deepEqual([a, b, calc.betaRange(a, b, 95)], [r.a, r.b, { lo: r.lo, hi: r.hi }]);
    for (const j of [0, 1, 4, 10]) { near(calc.betaBinomPmf(j, 10, a, b), calc.nextTriesPmf(j, 10, k, n), 1e-11); near(calc.betaBinomAtLeast(j, 10, a, b), calc.nextTriesAtLeast(j, 10, k, n), 1e-11); }
    assert.deepEqual(calc.likeliestBetaBinom(10, a, b), calc.likeliestNextTries(10, k, n)); assert.equal(calc.betaAbove(0.1, a, b), calc.rateAbove(k, n, 0.1));
  }
  for (const [k, T] of [[7, 1], [0, 5], [40, 0.3]]) {
    const { shape, rate } = calc.startingGamma(2, 0, k, T), r = calc.rateOverTime(k, T, 90);
    assert.deepEqual(calc.gammaRange(shape, rate, 90), { lo: r.lo, hi: r.hi }); assert.deepEqual(calc.gammaPoisRange(shape, rate, 2, 90), calc.nextPeriodRange(k, T, 2, 90)); assert.deepEqual(calc.likeliestGammaPois(shape, rate, 2), calc.likeliestNextPeriod(k, T, 2));
    for (const j of [0, 1, 9]) near(calc.gammaPoisPmf(j, shape, rate, 2), calc.nextPeriodPmf(j, k, T, 2), 1e-13);
  }
});

test("parameters below 1: the ranges cut off the tails they should, and the forecasts add up to 1", () => {
  for (const a of [0.05, 0.3, 0.9]) {
    for (const b of [0.05, 0.95, 20]) {
      for (const p of [0.005, 0.05, 0.5, 0.95]) {
        const x = calc.betaInv(p, a, b);
        if (x < 1 - 1e-6) near(calc.betaCdf(x, a, b), p, 1e-9, `Beta(${a}, ${b}) at ${p}`);   // closer to 1 than this, the computer can't write x down finely enough to check it this way
      }
      let all = 0; for (let j = 0; j <= 50; j++) all += calc.betaBinomPmf(j, 50, a, b); near(all, 1, 1e-11, `Beta(${a}, ${b})`);
    }
    for (const p of [0.005, 0.05, 0.5, 0.95]) near(calc.gammaCdf(calc.gammaInv(p, a, 7), a, 7), p, 1e-11, `Gamma(${a}) at ${p}`);
  }
});

test("the likeliest counts, against every count", () => {
  for (const a of [0.5, 1, 1.4, 2, 3, 7.25]) for (const b of [0.5, 1, 1.4, 2, 3, 40]) for (const m of [1, 2, 9, 10]) {
    const p = Array.from({ length: m + 1 }, (_, j) => calc.betaBinomPmf(j, m, a, b)), top = Math.max(...p);
    assert.deepEqual(calc.likeliestBetaBinom(m, a, b), p.flatMap((x, j) => (x >= top * (1 - 1e-12) ? [j] : [])), `Beta(${a}, ${b}), ${m} tries`);
  }
});

test("the drawn curve has its peak at 1 and the shape of the density", () => {
  near(calc.betaHeight(1 / 80, 2, 80), 1, 1e-14); near(calc.betaHeight(0.1, 2, 80), (0.1 * 80 * 0.9 ** 79) / (79 / 80) ** 79, 1e-11);
  assert.deepEqual([calc.betaHeight(0, 1, 31), calc.betaHeight(0, 2, 80), calc.betaHeight(1, 31, 1), calc.betaHeight(1, 2, 80)], [1, 0, 1, 0]);
  assert.ok(calc.betaHeight(0.05, 5e4, 9.5e5) > 0.99);
});
