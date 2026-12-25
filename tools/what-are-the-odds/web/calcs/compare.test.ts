import { test } from "node:test";
import assert from "node:assert/strict";
import { compareGroups, probAHigher, rateFromCount } from "../calc.ts";
import { pct } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import compare from "./compare.ts";

test("compare: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number, number, string]> = {
    "compare-sellers": [49, 50, 1900, 2000, "Seller A"], "compare-parts": [3, 40, 1, 50, "Old supplier"],
    "compare-routes": [6, 25, 3, 20, "The main road"], "compare-pages": [30, 100, 20, 100, "New page"],
  };
  checkExamples(compare, (e, s, a) => {
    const [kA, nA, kB, nB, name] = want[e.id], v = compare.compute(s), c = compareGroups(kA, nA, kB, nB, 95);
    for (const x of ["pAHigher", "diffMean", "diffLo", "diffHi"] as const) assert.equal(v[x], c[x], `${e.id} ${x}`);
    assert.deepEqual([v.A, v.B], [rateFromCount(kA, nA, 95), rateFromCount(kB, nB, 95)]);
    assert.equal(a.big, `${pct(probAHigher(kA, nA, kB, nB))} likely that “${name}” has the higher rate`);
    assert.equal(a.lines.at(-1), "That range includes zero: no real difference, or one the other way, is still plausible.");
    const b = a.blocks[0]; assert.ok(b.kind === "bars");
    assert.deepEqual(b.rows.map((r) => [r.from, r.to, r.mark]), [v.A, v.B].map((r) => [r.lo, r.hi, r.observed]));
  });
});

test("compare: the headline names whichever group is likelier to be higher", () => {
  const s = stateOf(compare, { kA: 10, nA: 100, kB: 30, nB: 100 }), v = compare.compute(s), a = checkAnswer(compare, s, "B higher");
  assert.equal(v.higher, "B"); assert.ok(Math.abs(v.chance - probAHigher(30, 100, 10, 100)) < 1e-12);
  assert.match(a.big!, /likely that “Seller B” has the higher rate$/);
  assert.equal(a.lines[0], `So the chance that “Seller A” has the higher rate is ${pct(probAHigher(10, 100, 30, 100))}.`);
  assert.match(a.lines[3], /^The gap \(“Seller A” minus “Seller B”\) is 95% likely to be between −30 and −8\.\d percentage points\.$/);
  assert.equal(a.lines.length, 4);   // the range is all on one side of zero
});

test("compare: equal counts are 50%, named for the first group", () => {
  for (const [k, n] of [[0, 1], [1, 1], [7, 19], [50000, 100000], [0, 100000], [100000, 100000]]) {
    const a = checkAnswer(compare, stateOf(compare, { kA: k, nA: n, kB: k, nB: n }), `${k} of ${n}`);
    assert.equal(a.big, "50% likely that “Seller A” has the higher rate");
  }
});

test("compare: the largest and most lopsided counts keep the ends of a range apart", () => {
  for (const [kA, nA, kB, nB] of [[1e5, 1e5, 0, 1e5], [0, 1e5, 1e5, 1e5], [1, 1, 5, 1e5], [50000, 1e5, 49000, 1e5], [2, 3, 40000, 70000]]) for (const level of ["90", "95", "99"]) {
    const a = checkAnswer(compare, stateOf(compare, { kA, nA, kB, nB, level }), `${kA} of ${nA}, ${kB} of ${nB}`);
    for (const line of a.lines.filter((x) => / between /.test(x))) { const m = /between (\S+) and (\S+?)\.?( percentage points\.)?$/.exec(line)!; assert.notEqual(m[1], m[2], line); }
    assert.doesNotMatch(a.big!, /^100%/);
  }
});

test("compare: the line after the guess fits the sizes of the groups", () => {
  const trap = (kA: number, nA: number, kB: number, nB: number) => compare.results(stateOf(compare, { kA, nA, kB, nB })).guess!.trap;
  for (const x of [[49, 50, 1900, 2000], [1900, 2000, 49, 50]] as const) assert.match(trap(...x), /^The bigger percentage/);
  for (const x of [[30, 100, 20, 100], [49, 100, 80, 200], [90, 100, 1, 10], [5, 10, 50, 100], [1, 50, 90, 100]] as const) assert.match(trap(...x), /^Two counts rarely come out equal/);
});

test("compare: a range under 2 points apart, and what was seen, have three figures", () => {
  const lines = checkAnswer(compare, stateOf(compare, { kA: 50500, nA: 100000, kB: 50000, nB: 100000 }), "close").lines;
  assert.match(lines[0], /which is 50\.5%\. .* between 50\.2% and 50\.8%\.$/); assert.match(lines[1], /which is 50%\. .* between 49\.7% and 50\.3%\.$/);
  assert.match(lines[2], /between 0\.0\d+ and 0\.9\d+ percentage points\.$/);
});

test("compare: more hits than tries is a problem", () => {
  assert.deepEqual(Object.keys(compare.check!({ ...stateOf(compare), kA: 51, kB: 2001 })), ["kA", "kB"]);
});
