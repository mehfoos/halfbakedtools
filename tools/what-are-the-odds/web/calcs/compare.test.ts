import { test } from "node:test";
import assert from "node:assert/strict";
import { compareGroups, probAHigher, rateFromCount, rateHigher, rateOverTime, rateRatio } from "../calc.ts";
import { EXAMPLES } from "../content.ts";
import { pct } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import compare, { type CompareOverTime } from "./compare.ts";

test("compare: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number, number, string]> = {
    "compare-sellers": [49, 50, 1900, 2000, "Seller A"], "compare-parts": [3, 40, 1, 50, "Old supplier"],
    "compare-routes": [6, 25, 3, 20, "The main road"], "compare-pages": [30, 100, 20, 100, "New page"],
  };
  checkExamples(compare, (e, s, a) => {
    if (!want[e.id]) return;   // counts over time: tested below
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

const example = (id: string) => stateOf(compare, EXAMPLES.find((e) => e.id === id)!.state);
const timed = (kA: number, TA: number, kB: number, TB: number, level = "95") => stateOf(compare, { kind: "time", eA: kA, TA, eB: kB, TB, level });

test("compare, over time: two machines, and complaints before and after", () => {
  const s = example("compare-machines"), v = compare.compute(s) as CompareOverTime, a = checkAnswer(compare, s, "machines");
  assert.equal(v.chance.toFixed(4), "0.8867"); assert.deepEqual([v.pAHigher, v.ratio], [rateHigher(7, 1, 3, 1), rateRatio(7, 1, 3, 1, 95)]); assert.deepEqual([v.A, v.B], [rateOverTime(7, 1, 95), rateOverTime(3, 1, 95)]);
  assert.equal(a.big, "89% likely that “Machine A” has the higher rate");
  assert.deepEqual(a.lines, [
    "Machine A: 7 in a 1-year stretch, which is 7 per year. Its true rate is 95% likely to be between 3.45 and 14.4 per year.",
    "Machine B: 3 in a 1-year stretch, which is 3 per year. Its true rate is 95% likely to be between 1.09 and 8.77 per year.",
    "“Machine A”'s true rate is 95% likely to be between 0.64 and 8.15 times “Machine B”'s.",
    "That range includes 1: no real difference, or one the other way, is still plausible.",
  ]);
  assert.equal(v.other, rateHigher(7, 1, 3, 1, 0)); assert.ok(Math.abs(v.other! - 0.91015625) < 1e-12);   // 466 of the 512 ways for nine fair coins assert.equal(v.unsettled, false);
  assert.equal(a.working[3], "As a check on the starting point: it counts as one extra event on each side. Leaving the extra event out, a beta curve with the two numbers 7 and 3, read at the same place, gives 91.02% for “Machine A”. The two agree to within 5 percentage points, so the figure is given.");
  const b = a.blocks[0]; assert.ok(b.kind === "bars" && b.max === 15); assert.deepEqual(b.rows.map((r) => [r.from, r.to, r.mark]), [v.A, v.B].map((r) => [r.lo, r.hi, r.observed]));
  assert.match(a.working[1] as string, /the two numbers 7 \+ 1 and 3 \+ 1, read at 1 ÷ \(1 \+ 1\)\.$/); assert.match(a.guess!.trap, /^Two counts rarely come out equal/);
  // The time boxes keep their own counts: the defaults of the other kind (49 of 50 and 1,900 of 2,000) don't leak in.
  const first = stateOf(compare, { kind: "time" }), d = compare.compute(first) as CompareOverTime; assert.equal(d.pAHigher, rateHigher(7, 1, 3, 1));
  // So do the names, while they are the ones the form started with: reviews of two sellers are not counts over time.
  assert.deepEqual([first.what, first.nameA, first.nameB], ["Breakdowns", "Machine A", "Machine B"]); assert.deepEqual(compare.results(first), a);
  const back = { ...first, kind: "share" }; compare.fix!(back); assert.deepEqual([back.what, back.nameA, back.nameB], ["Good reviews", "Seller A", "Seller B"]);
  const own = stateOf(compare, { kind: "time", nameA: "Night shift" }); assert.deepEqual([own.what, own.nameA, own.nameB], ["Good reviews", "Night shift", "Seller B"]);
  const m = checkAnswer(compare, example("compare-months"), "months"), w = compare.compute(example("compare-months")) as CompareOverTime;
  assert.equal(w.chance.toFixed(4), "0.9991"); assert.match(m.lines[0], /^First 3 months: 12 in a 3-month stretch, which is 4 per month\./);
  assert.equal(m.lines[2], "“First 3 months”'s true rate is 95% likely to be between 1.74 and 13 times “Next 6 months”'s."); assert.equal(m.lines.length, 3);
});

test("compare, over time: equal counts and times are 50%, and swapping the two swaps the answer", () => {
  for (const [k, T] of [[1, 0.001], [12, 3.5], [100000, 1e6]]) assert.equal(checkAnswer(compare, timed(k, T, k, T), `${k} in ${T}`).big, "50% likely that “Machine A” has the higher rate");
  const v = compare.compute(timed(2, 5, 9, 4)) as CompareOverTime, w = compare.compute(timed(9, 4, 2, 5)) as CompareOverTime, near = (x: number, y: number) => assert.ok(Math.abs(x / y - 1) < 1e-10, `${x} and ${y}`);
  assert.deepEqual([v.higher, w.higher, v.chance], ["B", "A", w.chance]); near(v.pAHigher + w.pAHigher, 1); near(v.ratio.lo, 1 / w.ratio.hi!); near(v.ratio.hi!, 1 / w.ratio.lo);
  assert.match(compare.results(timed(2, 5, 9, 4)).lines[0], /^So the chance that “Machine A” has the higher rate is /);
});

test("compare, over time: none seen in one or both", () => {
  const range = (a: { lines: string[] }) => a.lines.filter((x) => /^(“.*times|That range|With none)/.test(x));
  const at = (q: number) => q ** (1 / 5);   // with none in the other and 4 here, over equal times, the beta curve is x^5
  const a0 = compare.compute(timed(0, 1, 4, 1)) as CompareOverTime, b0 = compare.compute(timed(4, 1, 0, 1)) as CompareOverTime;
  const share = 1 - at(0.05); assert.ok(Math.abs(a0.ratio.hi! - share / (1 - share)) < 1e-9 && a0.ratio.lo === 0); assert.ok(Math.abs(b0.ratio.lo - at(0.05) / (1 - at(0.05))) < 1e-9 && b0.ratio.hi === null);
  const none = checkAnswer(compare, timed(0, 1, 4, 1), "A none");
  assert.equal(none.lines[1], "Machine A: none in a 1-year stretch. Its true rate is 95% likely to be below 3 per year.");
  assert.deepEqual(range(none), ["“Machine A”'s true rate is 95% likely to be below 0.821 times “Machine B”'s."]);
  assert.deepEqual(range(checkAnswer(compare, timed(4, 1, 0, 1), "B none")), ["“Machine A”'s true rate is 95% likely to be more than 1.22 times “Machine B”'s."]);
  assert.deepEqual(rateRatio(0, 2, 0, 3, 95), { lo: 0, hi: Infinity });
});

test("compare, over time: no figure when the starting point would decide it", () => {
  const TOO_FEW = "Too few events to say which rate is higher";
  // None in 1 year against 3 in 10 years: the flat start says 68% that the first is higher. With nothing added to the counts it is 0%.
  const s = timed(0, 1, 3, 10), v = compare.compute(s) as CompareOverTime, a = checkAnswer(compare, s, "new machine");
  assert.deepEqual([v.pAHigher.toFixed(4), v.other, v.unsettled], ["0.6830", 0, true]);
  assert.equal(a.big, TOO_FEW); assert.equal(a.guess, null);
  assert.deepEqual(a.lines, [
    "Machine A: none in a 1-year stretch. Its true rate is 95% likely to be below 3 per year.",
    "Machine B: 3 in a 10-year stretch, which is 0.3 per year. Its true rate is 95% likely to be between 0.109 and 0.877 per year.",
    "Here the answer depends more on what is assumed before counting than on the counts. The chance that “Machine A” has the higher rate comes out at 68% when every rate starts out equally plausible, which counts as one extra event on each side, and at 0% with no extra event.",
    "A short stretch with few events, or none, says little about the rate. The two ranges above are the most these counts can tell you.",
  ]);
  assert.match(a.working[1] as string, /0 \+ 1 and 3 \+ 1, read at 1 ÷ \(1 \+ 10\): 68\.3%\.$/); assert.match(a.working[2] as string, /Leaving the extra event out, a side that saw none then has a rate of zero, so the chance is 0%\.$/);
  // The cases the review's re-read found: an hour with nothing against 3 in a year was "99.954% likely" that the idle hour has the higher rate,
  // and 1 in a month against 7 in 31.6 months was 97%. A second sum with half an event agreed with both; one with no extra event does not.
  const hour = timed(0, 0.000114, 3, 1), h = compare.compute(hour) as CompareOverTime; assert.ok(h.pAHigher > 0.9995 && h.other === 0 && h.unsettled); assert.equal(checkAnswer(compare, hour, "an hour").big, TOO_FEW);
  const month = timed(1, 1, 7, 31.6), m = compare.compute(month) as CompareOverTime; assert.deepEqual([m.pAHigher.toFixed(4), m.other!.toFixed(4), m.unsettled], ["0.9707", "0.8041", true]);
  assert.match(checkAnswer(compare, month, "a month").lines[2], /comes out at 97\.1% when every rate starts out equally plausible, .* and at 80% with no extra event\.$/);
  // None on either side never gets a figure, equal stretches or not, and no figure is quoted for it.
  for (const [TA, TB] of [[2, 2], [1, 9], [1, 100]]) { const both = checkAnswer(compare, timed(0, TA, 0, TB), "both none"); assert.equal(both.big, TOO_FEW); assert.equal(both.lines[2], "With none seen in either, the counts can't say which rate is higher. Any figure would come from the two lengths of time and from what is assumed before counting, not from anything that happened."); assert.doesNotMatch(both.lines.slice(2).join(" "), /\d%/); assert.equal((compare.compute(timed(0, TA, 0, TB)) as CompareOverTime).other, null); assert.ok(Number.isNaN(rateHigher(0, TA, 0, TB, 0))); }
  // Over equal stretches: 1, 2 or 3 against none, and 2 or 3 against 1, are too few; 4 against none and 4 against 1 get a figure.
  for (const [kA, kB] of [[1, 0], [2, 0], [3, 0], [2, 1], [3, 1], [0, 3]]) assert.equal(checkAnswer(compare, timed(kA, 1, kB, 1), `${kA} and ${kB}`).big, TOO_FEW);
  assert.match(checkAnswer(compare, timed(4, 1, 0, 1), "four and none").big!, /^96\.9% likely that “Machine A”/); assert.match(checkAnswer(compare, timed(4, 1, 1, 1), "four and one").big!, /^89% likely that “Machine A”/);
  assert.equal(checkAnswer(compare, timed(0, 1, 30, 10), "none and 30").big, TOO_FEW); assert.match(checkAnswer(compare, timed(0, 1, 31, 10), "none and 31").big!, /^95\.3% likely that “Machine B”/);
  assert.equal(checkAnswer(compare, timed(2, 1, 20, 12), "2 and 20").big, TOO_FEW);
  // Whenever a figure is given, it never points against the rates that were counted by more than 60 to 40.
  let given = 0;
  for (const kA of [0, 1, 2, 3, 5, 8, 13, 30, 100, 1000]) for (const kB of [0, 1, 2, 3, 5, 8, 13, 30, 100, 1000]) for (const ratio of [1e-5, 1e-3, 0.03, 0.1, 0.3, 1, 3, 10, 31.6, 1e3, 1e5]) {
    const w = compare.compute(timed(kA, 1, kB, ratio)) as CompareOverTime, a = compare.results(timed(kA, 1, kB, ratio)), name = `${kA} in 1, ${kB} in ${ratio}`;
    assert.equal(w.unsettled, w.other === null || Math.abs(w.pAHigher - w.other) > 0.05, name); assert.equal(w.other === null, kA === 0 && kB === 0, name); assert.equal(a.big === TOO_FEW, w.unsettled, name); assert.equal(a.guess === null, w.unsettled, name);
    if (w.unsettled) continue;
    given++; const counted = kA - kB / ratio;   // above 0 when A's counted rate is the higher
    if (counted > 0) assert.ok(w.pAHigher > 0.4, name); else if (counted < 0) assert.ok(w.pAHigher < 0.6, name);
  }
  assert.ok(given > 600, `${given} of 1,100 get a figure`);
});

test("compare, over time: extremes, and only the boxes in use are checked", () => {
  for (const [kA, TA, kB, TB] of [[1e5, 1e-6, 0, 1e9], [0, 1e9, 1e5, 1e-6], [1e5, 1, 1e5, 1], [1, 1e9, 1, 1e-6]]) for (const level of ["90", "95", "99"]) assert.doesNotMatch(checkAnswer(compare, timed(kA, TA, kB, TB, level), `${kA} in ${TA}, ${kB} in ${TB}`).big!, /^100%/);
  assert.deepEqual(compare.check!({ ...stateOf(compare), kind: "time", kA: 51 }), {});
});
