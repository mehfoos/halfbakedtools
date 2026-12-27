import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as calc from "./calc.ts";

// ---------------------------------------------------------------- reference answers

interface Vector { fn: string; args: unknown[]; want: unknown; rel: number; abs: number; note?: string }
const { vectors } = JSON.parse(readFileSync(new URL("./reference-vectors.json", import.meta.url), "utf8")) as {
  vectors: Vector[];
};

/** Compares every number in `got` with `want`; null means NaN (every entry NaN, for a list). */
function check(got: unknown, want: unknown, rel: number, abs: number, where: string): void {
  if (want === null) {
    for (const x of Array.isArray(got) ? got : [got]) assert.ok(Number.isNaN(x), `${where}: got ${x}, want NaN`);
    if (Array.isArray(got)) assert.ok(got.length > 0, `${where}: empty list`);
  } else if (typeof want === "number") {
    assert.equal(typeof got, "number", where);
    const off = Math.abs((got as number) - want);
    assert.ok(off <= Math.max(abs, rel * Math.abs(want)), `${where}: got ${got}, want ${want}`);
  } else {
    const g = got as Record<string, unknown>;
    const w = want as Record<string, unknown>;
    assert.deepEqual(Object.keys(g).sort(), Object.keys(w).sort(), `${where}: different fields`);
    for (const key of Object.keys(w)) check(g[key], w[key], rel, abs, `${where}.${key}`);
  }
}

const functions = calc as unknown as Record<string, (...args: unknown[]) => unknown>;
test("there are 1233 reference answers", () => assert.equal(vectors.length, 1233));
for (const fn of new Set(vectors.map((v) => v.fn))) {
  const mine = vectors.filter((v) => v.fn === fn);
  test(`${fn} matches its ${mine.length} reference answers`, () => {
    for (const v of mine) {
      check(functions[fn](...v.args), v.want, v.rel, v.abs, `${fn}(${JSON.stringify(v.args).slice(1, -1)})`);
    }
  });
}

// ---------------------------------------------------------------- helpers

function near(got: number, want: number, rel: number, abs = 0, message = ""): void {
  const ok = got === want || Math.abs(got - want) <= Math.max(abs, rel * Math.abs(want));
  assert.ok(ok, `${message} got ${got}, want ${want}`);
}
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** top / bottom for whole numbers of any size, to about 17 figures. */
function ratio(top: bigint, bottom: bigint): number {
  if (top === 0n) return 0;
  const shift = BigInt(Math.max(0, bottom.toString(2).length - top.toString(2).length + 70));
  let q = (top << shift) / bottom;
  let back = Number(shift);
  const spare = q.toString(2).length - 64;
  if (spare > 0) {
    q >>= BigInt(spare);
    back -= spare;
  }
  return back > 1000 ? (Number(q) / 2 ** 1000) * 2 ** (1000 - back) : Number(q) / 2 ** back;
}
function choose(n: number, k: number): bigint {
  let c = 1n;
  for (let i = 1; i <= k; i++) c = (c * BigInt(n - k + i)) / BigInt(i);
  return c;
}

// ---------------------------------------------------------------- building blocks

test("lgamma: exact factorials, known values and the step rule", () => {
  let f = 1n;
  for (let n = 1; n <= 170; n++) {
    f *= BigInt(n);
    near(calc.lgamma(n + 1), Math.log(Number(f)), 1e-14, 1e-15, `lgamma(${n + 1})`);
  }
  near(calc.lgamma(0.5), Math.log(Math.PI) / 2, 1e-14);
  near(calc.lgamma(2.5), Math.log(0.75 * Math.sqrt(Math.PI)), 1e-14);
  for (const x of [0.01, 0.7, 3.3, 15.5, 1234.5, 1e6]) {
    near(calc.lgamma(x + 1) - calc.lgamma(x), Math.log(x), 1e-9, 1e-13, `step at ${x}`);
  }
  let logs = 0; // ln(200000!) added up directly
  for (let i = 2; i <= 200_000; i++) logs += Math.log(i);
  near(calc.lgamma(200_001), logs, 1e-12);
});

test("logChoose: against whole-number arithmetic", () => {
  for (const [n, k] of [[5, 2], [52, 5], [59, 6], [1000, 500], [1000, 3]] as const) {
    near(calc.logChoose(n, k), Math.log(Number(choose(n, k))), 1e-14, 0, `C(${n}, ${k})`);
  }
  near(calc.logChoose(1e9, 2), Math.log(499_999_999_500_000_000), 1e-14);
  assert.equal(calc.logChoose(5, 0), 0);
  assert.equal(calc.logChoose(5, 5), 0);
  assert.equal(calc.logChoose(5, 6), -Infinity);
  assert.equal(calc.logChoose(5, -1), -Infinity);
});

test("betaCdf: closed forms, and the two tails add up", () => {
  for (const x of [1e-9, 0.001, 0.3, 0.77, 0.999]) {
    for (const n of [1, 7, 1000, 1e6]) {
      near(calc.betaCdf(x, n, 1), Math.exp(n * Math.log(x)), 1e-12, 1e-300, `x^${n} at ${x}`);
      near(calc.betaCdf(x, 1, n), -Math.expm1(n * Math.log1p(-x)), 1e-12, 0, `1-(1-x)^${n} at ${x}`);
    }
    for (const [a, b] of [[2, 3], [40, 2], [500, 700], [1e6, 1e6], [1e6, 3]] as const) {
      near(calc.betaCdf(x, a, b) + calc.betaCdf(1 - x, b, a), 1, 1e-10, 0, `tails (${a}, ${b}) at ${x}`);
    }
  }
  assert.equal(calc.betaCdf(0, 3, 4), 0);
  assert.equal(calc.betaCdf(1, 3, 4), 1);
  near(calc.betaCdf(0.5, 1e6, 1e6), 0.5, 1e-10);
  // One small and one huge parameter: the binomial is then Poisson, to about one part in n.
  for (const mu of [0.01, 1.2, 3, 9]) {
    near(calc.binomAtLeast(1, 1e12, mu / 1e12), -Math.expm1(-mu), 1e-11, 0, `1 or more, mean ${mu}`);
    near(calc.binomAtLeast(2, 1e12, mu / 1e12), -Math.expm1(-mu) - mu * Math.exp(-mu), 2e-11, 0, `2 or more, mean ${mu}`);
  }
});

const PS = [1e-12, 1e-5, 0.005, 0.025, 0.1, 0.5, 0.9, 0.975, 0.995, 1 - 1e-6];
test("betaCdf(betaInv(p)) = p up to a million", () => {
  const sizes = [1, 2, 7, 50, 1234, 1e5, 1e6];
  for (const a of sizes) {
    for (const b of sizes) {
      for (const p of PS) {
        const x = calc.betaInv(p, a, b);
        // One unit in the last digit of x can itself move the answer when x is close to 1.
        const step = Math.abs(calc.betaCdf(Math.min(1, x + 2 ** -53), a, b) - calc.betaCdf(x - 2 ** -53, a, b));
        near(calc.betaCdf(x, a, b), p, 1e-11, 2 * step, `a ${a}, b ${b}, p ${p}:`);
      }
    }
  }
  assert.equal(calc.betaInv(0, 2, 3), 0);
  assert.equal(calc.betaInv(1, 2, 3), 1);
  near(calc.betaInv(0.95, 1, 1e6), -Math.expm1(Math.log(0.05) / 1e6), 1e-13);
  near(calc.betaInv(1e-12, 2, 1), 1e-6, 1e-14);
  near(calc.betaInv(0.05, 1e6, 1), Math.exp(Math.log(0.05) / 1e6), 1e-15);
});

test("gammaCdf(gammaInv(p)) = p up to a million, and closed forms", () => {
  for (const shape of [1, 2, 7, 50, 1234, 1e5, 1e6]) {
    for (const rate of [0.01, 1, 365]) {
      for (const p of PS) near(calc.gammaCdf(calc.gammaInv(p, shape, rate), shape, rate), p, 1e-11, 0, `${shape}, ${rate}:`);
    }
  }
  for (const x of [1e-10, 0.2, 1.9, 2.1, 30]) {
    near(calc.gammaCdf(x, 1, 1), -Math.expm1(-x), 1e-14);
    if (x > 0.1) near(calc.gammaCdf(x, 2, 1), 1 - Math.exp(-x) * (1 + x), 1e-13);
  }
  assert.equal(calc.gammaCdf(0, 3, 1), 0);
  assert.equal(calc.gammaInv(0, 3, 1), 0);
});

// ---------------------------------------------------------------- chances add up to 1

test("chances of every possible count add up to 1", () => {
  for (const [n, p] of [[10, 0.3], [400, 0.02], [5000, 0.77]]) {
    near(sum(range(0, n).map((k) => calc.binomPmf(k, n, p))), 1, 1e-12, 0, `binomial ${n}`);
  }
  for (const mu of [0.3, 40, 2000]) {
    near(sum(range(0, 4000).map((k) => calc.poisPmf(k, mu))), 1, 1e-12, 0, `Poisson ${mu}`);
  }
  for (const [N, K, n] of [[52, 13, 13], [1000, 400, 700], [1e9, 5e8, 1000]]) {
    near(sum(range(0, n).map((k) => calc.hyperPmf(k, N, K, n))), 1, 1e-12, 0, `pool ${N}`);
  }
  for (const [m, k, n] of [[10, 3, 40], [500, 0, 20], [500, 20, 20], [3000, 700, 1000]]) {
    near(sum(range(0, m).map((j) => calc.nextTriesPmf(j, m, k, n))), 1, 1e-12, 0, `next tries ${m}`);
  }
  near(sum(range(0, 3000).map((j) => calc.nextPeriodPmf(j, 12, 3, 40))), 1, 1e-12, 0, "next period");
  near(sum(calc.several([0.1, 0.9, 0.35, 0.02]).dist), 1, 1e-14);
});

test("tails equal their chances added up, and at least k with fewer than k makes 1", () => {
  for (const [n, p] of [[12, 0.25], [300, 0.04], [300, 0.96], [2000, 0.5]]) {
    const pmf = range(0, n).map((k) => calc.binomPmf(k, n, p));
    for (const k of [0, 1, Math.floor(n * p), Math.ceil(n * p) + 5, n].filter((x) => x <= n)) {
      near(calc.binomAtLeast(k, n, p), sum(pmf.slice(k).reverse()), 1e-11, 0, `at least ${k} of ${n}`);
      near(calc.binomAtMost(k, n, p), sum(pmf.slice(0, k + 1)), 1e-11, 0, `at most ${k} of ${n}`);
      near(calc.binomAtLeast(k, n, p) + calc.binomAtMost(k - 1, n, p), 1, 1e-13);
    }
  }
  for (const mu of [0.4, 9, 700]) {
    const pmf = range(0, 1500).map((k) => calc.poisPmf(k, mu));
    for (const k of [0, 1, 5, Math.round(mu), Math.round(mu * 1.2) + 3]) {
      near(calc.poisAtLeast(k, mu), sum(pmf.slice(k).reverse()), 1e-11, 0, `Poisson at least ${k}, ${mu}`);
      near(calc.poisAtMost(k, mu), sum(pmf.slice(0, k + 1)), 1e-11, 0, `Poisson at most ${k}, ${mu}`);
    }
  }
  for (const [N, K, n] of [[60, 20, 15], [60, 50, 40], [10_000, 700, 900]]) {
    const pmf = range(0, n).map((k) => calc.hyperPmf(k, N, K, n));
    for (const k of range(0, Math.min(n, 100))) {
      near(calc.hyperAtLeast(k, N, K, n), sum(pmf.slice(k).reverse()), 1e-11, 1e-300, `pool at least ${k}`);
      near(calc.hyperAtMost(k, N, K, n), sum(pmf.slice(0, k + 1)), 1e-11, 1e-300, `pool at most ${k}`);
    }
  }
  for (const [m, k, n] of [[30, 3, 40], [30, 0, 5], [30, 5, 5], [900, 12, 100]]) {
    const pmf = range(0, m).map((j) => calc.nextTriesPmf(j, m, k, n));
    for (const j of range(0, Math.min(m, 200))) {
      near(calc.nextTriesAtLeast(j, m, k, n), sum(pmf.slice(j).reverse()), 1e-11, 0, `next ${m}, at least ${j}`);
    }
  }
  const period = range(0, 3000).map((j) => calc.nextPeriodPmf(j, 12, 3, 40));
  for (const j of [0, 1, 50, 170, 400]) {
    near(calc.nextPeriodAtLeast(j, 12, 3, 40), sum(period.slice(j).reverse()), 1e-11, 0, `next period ${j}`);
  }
});

// ---------------------------------------------------------------- comparing groups

const PAIRS = [
  [3, 40, 1, 50], [2, 3, 400, 700], [0, 10, 0, 10], [1, 1, 0, 1], [0, 0, 5, 9], [0, 5000, 3, 900],
  [48, 50, 940, 1000], [700, 700, 30, 31], [0, 1, 1e6, 1e6], [500_300, 1e6, 499_800, 1e6], [2, 1e6, 0, 40_000],
];

test("probAHigher against the integral, and swapped groups add up to 1", () => {
  for (const [k1, n1, k2, n2] of PAIRS) {
    const where = `${k1}/${n1} against ${k2}/${n2}`;
    const p = calc.probAHigher(k1, n1, k2, n2);
    near(p + calc.probAHigher(k2, n2, k1, n1), 1, 1e-12, 0, where);
    near(calc.diffCdf(0, k1, n1, k2, n2), 1 - p, 1e-8, 1e-11, where);
    near(calc.diffCdf(0, k2, n2, k1, n1), p, 1e-8, 1e-11, where);
  }
});

test("diffCdf against closed forms", () => {
  // Two flat starts with no data: the difference of two uniform numbers has a triangular distribution.
  for (const d of [-0.9, -0.4, -0.01, 0, 0.2, 0.75, 0.999]) {
    near(calc.diffCdf(d, 0, 0, 0, 0), d < 0 ? (1 + d) ** 2 / 2 : 1 - (1 - d) ** 2 / 2, 1e-13);
    // A ~ Beta(2, 1), B ~ Beta(1, 2), so A - B = X + Y - 1 with both X and Y having density 2x.
    const s = 1 + d;
    near(calc.diffCdf(d, 1, 1, 0, 1), s <= 1 ? s ** 4 / 6 : sumDensity(s), 1e-10, 0, `d = ${d}`);
  }
  assert.equal(calc.diffCdf(-1, 3, 4, 3, 4), 0);
  assert.equal(calc.diffCdf(1, 3, 4, 3, 4), 1);
});

/** Chance that X + Y <= s for 1 < s < 2, X and Y having density 2x on 0 to 1. */
function sumDensity(s: number): number {
  // Integral of 2x min(1, (s - x)^2): x^2 up to s - 1, then a quartic from s - 1 to 1.
  const part = (x: number) => s * s * x * x - (4 * s * x ** 3) / 3 + x ** 4 / 2;
  return (s - 1) ** 2 + part(1) - part(s - 1);
}

test("compareGroups: the range has the right chance outside it, and swapping groups mirrors it", () => {
  for (const [k1, n1, k2, n2] of PAIRS) {
    const where = `${k1}/${n1} against ${k2}/${n2}`;
    const c = calc.compareGroups(k1, n1, k2, n2, 95);
    const mirror = calc.compareGroups(k2, n2, k1, n1, 95);
    near(calc.diffCdf(c.diffLo, k1, n1, k2, n2), 0.025, 1e-7, 0, where);
    near(calc.diffCdf(c.diffHi, k1, n1, k2, n2), 0.975, 1e-7, 0, where);
    near(mirror.diffLo, -c.diffHi, 1e-9, 1e-12, where);
    near(mirror.diffHi, -c.diffLo, 1e-9, 1e-12, where);
  }
});

// ---------------------------------------------------------------- brute force

/** Adds up the chances of all 2^n sequences that `keep` accepts. */
function enumerate(ps: number[], keep: (hits: boolean[]) => boolean): number {
  let total = 0;
  for (let bits = 0; bits < 2 ** ps.length; bits++) {
    const hits = ps.map((_, i) => ((bits >> i) & 1) === 1);
    if (keep(hits)) total += ps.reduce((x, p, i) => x * (hits[i] ? p : 1 - p), 1);
  }
  return total;
}
function longest(hits: boolean[], either: boolean): number {
  let best = 0;
  let run = 0;
  hits.forEach((hit, i) => {
    run = i > 0 && hit === hits[i - 1] ? run + 1 : 1;
    if (hit || either) best = Math.max(best, run);
  });
  return best;
}

test("streak against every possible sequence", () => {
  for (const [n, p] of [[1, 0.5], [2, 0.5], [5, 0.5], [9, 0.5], [14, 0.5], [6, 0.3], [11, 0.3], [12, 0.85]]) {
    const ps = Array<number>(n).fill(p);
    for (const r of [1, 2, 3, 5, n].filter((x) => x <= n)) {
      near(calc.streak(n, r, p, "success"), enumerate(ps, (h) => longest(h, false) >= r), 1e-12, 0, `${n}, ${r}, ${p}`);
      near(calc.streak(n, r, p, "either"), enumerate(ps, (h) => longest(h, true) >= r), 1e-12, 0, `${n}, ${r}, ${p}`);
    }
  }
});

test("streak: certain and impossible cases, and tiny chances keep their digits", () => {
  for (const kind of ["success", "either"] as const) {
    assert.equal(calc.streak(10, 3, 1, kind), 1);
    assert.equal(calc.streak(3, 4, 0.5, kind), 0);
  }
  assert.equal(calc.streak(10, 3, 0, "success"), 0);
  assert.equal(calc.streak(10, 3, 0, "either"), 1);
  near(calc.streak(1000, 20, 0.05, "success"), 0.05 ** 20 * (1 + 980 * 0.95), 1e-12);
  near(calc.streak(1e6, 40, 0.5, "either"), calc.streak(999_999, 39, 0.5, "success"), 1e-9);
  assert.equal(calc.streak(1e6, 5, 0.9, "either"), 1);
});

test("streakWait: the average of the first-run time", () => {
  // Average wait = sum over n >= 0 of the chance there has been no such run in n tries.
  let wait = 0;
  for (let n = 0; n < 1200; n++) wait += 1 - calc.streak(n, 3, 0.4, "success");
  near(calc.streakWait(3, 0.4), wait, 1e-10);
  assert.equal(calc.streakWait(4, 1), 4);
  near(calc.streakWait(4, 1 - 1e-12), 4, 1e-10);
});

test("several against every possible combination", () => {
  const ps = [0.1, 0.95, 0.4, 0.02, 0.7, 0.33, 0.5, 0.88];
  const got = calc.several(ps);
  const count = (h: boolean[]) => h.filter(Boolean).length;
  for (const j of range(0, ps.length)) near(got.dist[j], enumerate(ps, (h) => count(h) === j), 1e-12, 0, `exactly ${j}`);
  near(got.all, enumerate(ps, (h) => count(h) === ps.length), 1e-12);
  near(got.none, enumerate(ps, (h) => count(h) === 0), 1e-12);
  near(got.any, enumerate(ps, (h) => count(h) > 0), 1e-12);
  assert.ok(got.allLo <= got.all && got.all <= got.allHi && got.anyLo <= got.any && got.any <= got.anyHi);
  near(calc.several([1e-18, 2e-18]).any, 3e-18, 1e-12);
});

test("shared and hyper against small full counts", () => {
  let matches = 0;
  for (let code = 0; code < 7 ** 5; code++) {
    const values = range(0, 4).map((i) => Math.floor(code / 7 ** i) % 7);
    if (new Set(values).size < 5) matches++;
  }
  near(calc.shared(5, 7), matches / 7 ** 5, 1e-13);
  let hands = 0;
  let twoOrMore = 0;
  for (let bits = 0; bits < 2 ** 12; bits++) {
    const held = range(0, 11).filter((i) => (bits >> i) & 1);
    if (held.length !== 5) continue;
    hands++;
    if (held.filter((i) => i < 4).length >= 2) twoOrMore++;
  }
  near(calc.hyperAtLeast(2, 12, 4, 5), twoOrMore / hands, 1e-13);
});

// ---------------------------------------------------------------- large inputs

test("binomial with thousands of tries, against whole-number arithmetic", () => {
  const n = 6000;
  const whole = 1n << BigInt(n);
  let c = 1n;
  let below = 0n;
  for (let k = 0; k <= 3000; k++) {
    below += c; // the sum of C(n, 0..k)
    if ([2500, 2800, 2950, 3000].includes(k)) {
      near(calc.binomPmf(k, n, 0.5), ratio(c, whole), 1e-12, 0, `exactly ${k}`);
      near(calc.binomAtMost(k, n, 0.5), ratio(below, whole), 1e-12, 0, `at most ${k}`);
      near(calc.binomAtLeast(n - k, n, 0.5), ratio(below, whole), 1e-12, 0, `at least ${n - k}`);
    }
    c = (c * BigInt(n - k)) / BigInt(k + 1);
  }
});

test("binomial with a million tries: tails two ways", () => {
  const n = 1e6;
  // Central term, from its known expansion in 1/n.
  near(calc.binomPmf(n / 2, n, 0.5), Math.sqrt(2 / (Math.PI * n)) * (1 - 1 / (4 * n) + 1 / (32 * n * n)), 1e-13);
  for (const [k, p] of [[501_000, 0.5], [500_000, 0.5], [2100, 0.002], [3, 1e-6], [999_990, 0.99998], [700_900, 0.7]]) {
    let term = calc.binomPmf(k, n, p);
    let total = 0;
    for (let i = k; i <= n && term > 1e-30 * total; i++) {
      total += term;
      term *= ((n - i) / (i + 1)) * (p / (1 - p));
    }
    near(calc.binomAtLeast(k, n, p), total, 1e-10, 0, `at least ${k}`);
    near(calc.binomAtLeast(k, n, p), calc.betaCdf(p, k, n - k + 1), 1e-12);
    near(calc.binomAtMost(k - 1, n, p) + total, 1, 1e-10);
  }
  // A bell-curve estimate cannot replace these, but should agree to its own accuracy.
  near(calc.binomAtLeast(501_000, n, 0.5), 0.0228, 0.01);
  near(calc.binomAtLeast(1, n, 1e-12), 1e-6, 1e-6);
});

test("Poisson with a million expected: tails two ways", () => {
  for (const [k, mu] of [[1_000_000, 1e6], [1_002_000, 1e6], [998_000, 1e6], [50, 20]]) {
    let term = calc.poisPmf(k, mu);
    let total = 0;
    for (let i = k; term > 1e-30 * total; i++) {
      total += term;
      term *= mu / (i + 1);
    }
    near(calc.poisAtLeast(k, mu), total, 1e-10, 0, `at least ${k}`);
    near(calc.poisAtMost(k - 1, mu) + total, 1, 1e-10, 0, `at most ${k - 1}`);
  }
  near(calc.poisPmf(1e6, 1e6), Math.exp(-1 / 12e6) / Math.sqrt(2 * Math.PI * 1e6), 1e-13);
});

test("pools of a thousand million, against whole-number arithmetic", () => {
  for (const [k, N, K, n] of [[3, 1e9, 1e6, 2000], [0, 1e9, 1e6, 1000], [60, 1e9, 5e8, 100], [200, 1e6, 900_000, 230]]) {
    const want = ratio(choose(K, k) * choose(N - K, n - k), choose(N, n));
    near(calc.hyperPmf(k, N, K, n), want, 1e-12, 0, `${k} from ${N}`);
  }
  near(calc.hyperAtLeast(1000, 1e9, 1e6, 1e6) + calc.hyperAtMost(999, 1e9, 1e6, 1e6), 1, 1e-13);
  for (const p of [calc.nextTriesAtLeast(500_000, 1e6, 500_000, 1e6), calc.nextTriesAtLeast(500_001, 1e6, 500_000, 1e6)]) {
    near(p, 0.5, 1e-3);
  }
});

test("shared with huge numbers of values", () => {
  // Added up term by term, as the definition has it.
  const slow = (n: number, d: number) => {
    let s = 0;
    for (let i = 1; i < n; i++) s += Math.log1p(-i / d);
    return -Math.expm1(s);
  };
  for (const [n, d] of [[1e5, 1e12], [1e6, 1e12], [101, 1e12], [101, 101], [102, 103], [150, 365], [5000, 1e6], [2, 1e12]]) {
    near(calc.shared(n, d), slow(n, d), 1e-11, 0, `${n}, ${d}`);
  }
  assert.equal(calc.shared(2, 1), 1);
  near(calc.sharedMine(1e6, 1e12), 9.999995000006667e-7, 1e-12);
});

// ---------------------------------------------------------------- fewest tries

test("fewest tries and fewest people are neither one too many nor one too few", () => {
  for (const p of [1e-9, 1e-4, 0.03, 0.2, 0.61]) {
    for (const target of [0.1, 0.5, 0.95, 0.9999]) {
      const n = calc.triesFor(target, p);
      assert.ok(calc.atLeastOnce(p, n) >= target * (1 - 1e-14), `${target}, ${p}`);
      assert.ok(n === 1 || calc.atLeastOnce(p, n - 1) < target, `${target}, ${p}`);
    }
  }
  for (const [target, p, n] of [[0.99, 0.9, 2], [0.999, 0.9, 3], [0.999999, 0.9, 6], [0.36, 0.2, 2], [0.2, 0.2, 1]]) {
    assert.equal(calc.triesFor(target, p), n, `${target} at ${p} is exactly ${n}`);
  }
  assert.equal(calc.triesFor(0.5, 1), 1);
  assert.equal(calc.triesFor(0.5, 0), Infinity);
  assert.equal(calc.triesFor(1, 0.5), Infinity);
  for (const [k, target, p] of [[1, 0.5, 0.5], [4, 0.9, 0.01], [300, 0.99, 0.3], [2, 0.5, 1e-8]]) {
    const n = calc.triesForAtLeast(k, target, p);
    assert.ok(calc.binomAtLeast(k, n, p) >= target * (1 - 1e-12) && calc.binomAtLeast(k, n - 1, p) < target);
  }
  assert.equal(calc.triesForAtLeast(3, 0.5, 1), 3);
  assert.equal(calc.triesForAtLeast(3, 0.125, 0.5), 3);
  for (const d of [1, 2, 12, 365, 1e6, 1e12]) {
    for (const target of [0.01, 0.5, 0.999]) {
      const n = calc.peopleFor(target, d);
      assert.ok(calc.shared(n, d) >= target * (1 - 1e-14) && calc.shared(n - 1, d) < target, `${target}, ${d}`);
    }
  }
  assert.deepEqual(calc.nextPeriodRange(0, 39, 1, 95), [0, 0]); // the chance of none is exactly 97.5%
});

// ---------------------------------------------------------------- small helpers

test("small helpers, by hand", () => {
  const cases: [number, number][] = [
    [calc.binomMean(20, 0.25), 5], [calc.binomMean(0, 0.7), 0],
    [calc.hyperMean(52, 13, 4), 1], [calc.hyperMean(200, 10, 20), 1],
    [calc.poisMean(3, 7, 14), 6], [calc.poisMean(12, 1, 0.5), 6],
    [calc.pairs(23), 253], [calc.pairs(2), 1],
    [calc.share(13, 52), 0.25], [calc.share(3, 4), 0.75],
    [calc.power(0.5, 3), 0.125], [calc.power(0.1, 0), 1],
    [calc.complement(0.25), 0.75], [calc.complement(1), 0],
    [calc.fromOneIn(4), 0.25], [calc.fromOneIn(1), 1],
    [calc.fromOddsFor(3, 1), 0.75], [calc.fromOddsFor(1, 4), 0.2],
    [calc.fromOddsAgainst(3, 1), 0.25], [calc.fromOddsAgainst(1, 4), 0.8],
    [calc.fromDecimal(4), 0.25], [calc.fromDecimal(1.25), 0.8],
    [calc.fromFractional(4, 1), 0.2], [calc.fromFractional(1, 4), 0.8],
    [calc.fromMoneyline(300), 0.25], [calc.fromMoneyline(-300), 0.75],
  ];
  cases.forEach(([got, want], i) => near(got, want, 1e-15, 0, `case ${i}`));
});

test("every way of writing a chance converts back", () => {
  for (const p of [0.001, 0.2, 0.5, 0.51, 0.97]) {
    const c = calc.convertChance(p);
    for (const back of [
      calc.fromOneIn(c.oneIn), calc.fromOddsFor(c.oddsFor, 1), calc.fromOddsAgainst(c.oddsAgainst, 1),
      calc.fromDecimal(c.decimal), calc.fromFractional(c.fractional, 1), calc.fromMoneyline(c.moneyline),
    ]) near(back, p, 1e-14);
  }
});

test("compareRisks undoes riskChange and riskFromOddsRatio", () => {
  near(calc.compareRisks(0.04, calc.riskChange(0.04, 1.7).risk).times, 1.7, 1e-14);
  near(calc.compareRisks(0.3, calc.riskFromOddsRatio(0.3, 2.5)).oddsRatio, 2.5, 1e-14);
  assert.ok(Number.isNaN(calc.compareRisks(0.1, 0.1).numberFor1));
});

test("span: corners, turning points and NaN", () => {
  assert.deepEqual(calc.span(([a, b]) => a - b, [[1, 2], [10, 30]]), { lo: -29, hi: -8 });
  assert.deepEqual(calc.span(([x]) => x * (1 - x), [[0.25, 1]]), { lo: 0, hi: 0.1875 });
  assert.deepEqual(calc.span(([x]) => x * (1 - x), [[0.25, 1]], [[0.5]]), { lo: 0, hi: 0.25 });
  assert.deepEqual(calc.span(([x]) => (x === 0 ? NaN : 1 / x), [[0, 4]]), { lo: 0.25, hi: 0.25 });
  assert.deepEqual(calc.span(() => NaN, [[0, 1]]), { lo: NaN, hi: NaN });
  assert.deepEqual(calc.span(() => 7, []), { lo: 7, hi: 7 });
});

// ---------------------------------------------------------------- both directions, and the limit after none

test("binomAsFar: adding up every count that is far enough, one by one", () => {
  for (const n of [1, 2, 3, 10, 25, 60]) for (const p of [1e-6, 0.05, 0.2, 1 / 3, 0.5, 0.55, 0.9]) for (let k = 0; k <= n; k++) {
    const far = range(0, n).filter((j) => Math.abs(j - n * p) >= Math.abs(k - n * p) - 1e-9);
    near(calc.binomAsFar(k, n, p), sum(far.map((j) => calc.binomPmf(j, n, p))), 1e-11, 1e-300, `${k} of ${n} at ${p}`);
  }
  near(calc.binomAsFar(8, 10, 0.5), 112 / 1024, 1e-14);      // 0, 1, 2, 8, 9 and 10 heads
  assert.equal(calc.binomAsFar(5, 10, 0.5), 1);
  assert.equal(calc.binomAsFar(55, 100, 0.55), 1);           // 100 x 0.55 isn't quite 55 in the computer
  near(calc.binomAsFar(500_500, 1e6, 0.5), 2 * calc.binomAtLeast(500_500, 1e6, 0.5), 1e-12);
});

test("noneLimit: at that rate, none in n has a chance of exactly what the level leaves out", () => {
  for (const n of [1, 5, 20, 1000, 1e6]) for (const level of [90, 95, 99]) {
    near(Math.exp(n * Math.log1p(-calc.noneLimit(n, level))), 1 - level / 100, 1e-9, 0, `none in ${n}, ${level}%`);
  }
  near(calc.noneLimit(1, 95), 0.95, 1e-14);
  near(calc.noneLimit(2, 99), 0.9, 1e-14);
});

test("after none in a stretch, the flat start and the classical limit agree: -ln(1 - level) / T", () => {
  for (const T of [1e-6, 0.5, 1, 5, 1e9]) for (const level of [90, 95, 99]) {
    near(calc.rateOverTime(0, T, level).hi, -Math.log(1 - level / 100) / T, 1e-12, 0, `T ${T}, ${level}%`);
  }
});

// ---------------------------------------------------------------- the likeliest count

/** The places of the largest whole number in a list: exact, so a tie is a real tie. */
const largest = (xs: bigint[]): number[] => { const top = xs.reduce((a, b) => (b > a ? b : a)); return xs.flatMap((x, j) => (x === top ? [j] : [])); };
const ways = (n: number, k: number): bigint => { if (k < 0 || k > n) return 0n; let c = 1n; for (let i = 1; i <= k; i++) c = (c * BigInt(n - k + i)) / BigInt(i); return c; };

test("the likeliest count, against every count weighed in whole numbers", () => {
  for (const n of [1, 2, 9, 20, 99]) for (const pc of [0, 1, 10, 29, 37, 50, 58, 90, 99, 100]) {
    const want = largest(range(0, n).map((j) => ways(n, j) * BigInt(pc) ** BigInt(j) * BigInt(100 - pc) ** BigInt(n - j)));
    assert.deepEqual(calc.likeliestBinom(n, pc / 100), want, `${n} tries at ${pc}%`);
  }
  for (const tenths of [0, 3, 10, 15, 20, 47, 110, 123]) {
    // mu^j / j! with mu in tenths, times 10^60 60!.
    let weight = 10n ** 60n; for (let i = 1n; i <= 60n; i++) weight *= i;
    const list = [weight]; for (let j = 1; j <= 60; j++) list.push((list[j - 1] * BigInt(tenths)) / (10n * BigInt(j)));
    assert.deepEqual(calc.likeliestPois(tenths / 10), largest(list), `an average of ${tenths / 10}`);
  }
  for (const N of [1, 2, 7, 18, 40]) for (let K = 0; K <= N; K += 1 + Math.floor(N / 9)) for (let n = 1; n <= N; n += 1 + Math.floor(N / 9))
    assert.deepEqual(calc.likeliestHyper(N, K, n), largest(range(0, Math.min(n, K)).map((j) => ways(K, j) * ways(N - K, n - j))), `${n} drawn from ${N} with ${K}`);
  for (const n of [1, 2, 5, 40]) for (let k = 0; k <= n; k += 1 + Math.floor(n / 9)) for (const m of [1, 2, 9, 10, 41])
    assert.deepEqual(calc.likeliestNextTries(m, k, n), largest(range(0, m).map((j) => ways(k + j, j) * ways(n - k + m - j, m - j))), `the next ${m} after ${k} of ${n}`);
  for (const k of [0, 1, 3, 7]) for (const T of [1, 2, 3, 5]) for (const t of [1, 2, 6])
    assert.deepEqual(calc.likeliestNextPeriod(k, T, t), largest(range(0, 60).map((j) => ways(j + k, j) * BigInt(t) ** BigInt(j) * BigInt(T + t) ** BigInt(60 - j))), `${t} after ${k} in ${T}`);
  assert.deepEqual([calc.likeliestPois(1e6), calc.likeliestPois(1e6 - 0.001), calc.likeliestBinom(999999, 0.5), calc.likeliestBinom(1e6, 0.5)], [[999999, 1e6], [999999], [499999, 500000], [500000]]);
  assert.deepEqual([calc.likeliestIn(calc.several([0.5, 0.5, 0.5]).dist), calc.likeliestIn(calc.several([1 / 3, 1 / 3]).dist), calc.likeliestIn(calc.several([0.9, 0.8]).dist)], [[1, 2], [0, 1], [2]]);
});
