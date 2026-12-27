import { test } from "node:test";
import assert from "node:assert/strict";
import { binomAsFar, binomAtLeast, binomAtMost, binomPmf } from "../calc.ts";
import { chance, pct } from "../format.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import luck, { type RareValues } from "./luck.ts";

const FIXED = "This is not the chance that it was luck. It is how often luck alone would do this. Whether to believe that something special is going on also depends on how plausible that was beforehand, and on how many other results you could have noticed instead.";

test("luck: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number]> = { "luck-coin": [8, 10, 0.5], "luck-coin100": [60, 100, 0.5], "luck-taste": [14, 20, 0.5], "luck-cards": [9, 25, 0.2], "luck-quiz": [10, 20, 0.25] };
  checkExamples(luck, (e, s, a) => {
    if (e.id === "luck-howmany") { assert.equal(a.big, "61 or more, or 39 or fewer"); return; }
    const [k, n, p] = want[e.id], v = luck.compute(s);
    assert.deepEqual([v.tail, v.value, v.exactly, v.orMore, v.orFewer], ["more", binomAtLeast(k, n, p), binomPmf(k, n, p), binomAtLeast(k, n, p), binomAtMost(k, n, p)], e.id);
    assert.equal(a.big, chance(binomAtLeast(k, n, p)));
    assert.equal(a.lines.at(-1), FIXED);
    assert.equal(v.asFar, binomAsFar(k, n, p));
    assert.equal(a.lines[1], `Counting both directions, a count this far or further from the average turns up in about ${pct(v.asFar)} of runs. Use this figure if a result just as far the other way would have struck you too.`);
    const t = a.blocks[0]; assert.ok(t.kind === "table"); assert.deepEqual(t.rows[3], ["This far from the average, either way", chance(v.asFar)]);
    const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist");
    assert.deepEqual(d.ask, [k, n]);
    for (const [j, y] of d.points) assert.equal(y, binomPmf(j, n, p));
  });
  assert.ok(Math.abs(luck.compute(stateOf(luck)).value - 56 / 1024) < 1e-15);
});

test("luck: below the average, it asks about that many or fewer", () => {
  const s = stateOf(luck, { k: 4 }), v = luck.compute(s), a = checkAnswer(luck, s, "4 of 10");
  assert.deepEqual([v.tail, v.value], ["fewer", binomAtMost(4, 10, 0.5)]);
  assert.match(a.lines[0], /you'd see 4 or fewer out of 10 in about 38% of runs\.$/);
  assert.match(a.working[1] as string, /^Adding that up for j = 0 to 4 gives 37\.7%\.$/);
  const d = a.blocks.find((b) => b.kind === "dist"); assert.ok(d?.kind === "dist"); assert.deepEqual(d.ask, [0, 4]);
});

test("luck: the wording for every one, none, and a count at the average", () => {
  const said = (patch: Parameters<typeof stateOf>[1]) => { const a = checkAnswer(luck, stateOf(luck, patch), "wording"); return [a.say, a.lines[0], a.guess!.ask]; };
  assert.deepEqual(said({ k: 10 }), ["“Heads”: 10 out of 10", "If the chance each time really were 50%, you'd see all 10 in about 0.098% of runs.", "Before you see the answer: if nothing special is going on, how often would you see all 10?"]);
  assert.deepEqual(said({ k: 0 }), ["“Heads”: 0 out of 10", "If the chance each time really were 50%, you'd see none out of 10 in about 0.098% of runs.", "Before you see the answer: if nothing special is going on, how often would you see none out of 10?"]);
  assert.match(luck.results(stateOf(luck, { k: 5 })).lines[1], / turns up in 100% of runs\. /);
});

test("luck: exactly the average counts as \"or more\", whatever the rounding in the computer", () => {
  assert.ok(100 * 0.55 > 55);
  for (const [k, n, p0] of [[5, 10, "50%"], [55, 100, "55%"], [7, 100, "7%"], [29, 100, "29%"], [1, 3, "1 in 3"], [5, 25, "1 in 5"]] as const) assert.equal(luck.compute(stateOf(luck, { k, n, p0 })).tail, "more", `${k} of ${n} at ${p0}`);
  assert.equal(luck.compute(stateOf(luck, { k: 549999, n: 1000000, p0: "55%" })).tail, "fewer");
});

test("luck: none, every time, and the largest and smallest inputs", () => {
  for (const [k, n, p0] of [[0, 10, "50%"], [10, 10, "50%"], [0, 1, "50%"], [1, 1, "50%"], [0, 1e6, "50%"], [1e6, 1e6, "50%"], [1000, 1000, "50%"], [0, 1, "0.0000001%"], [3, 1e6, "1 in 1000000"], [999999, 1e6, "99.9999%"]] as const) {
    const a = checkAnswer(luck, stateOf(luck, { k, n, p0 }), `${k} of ${n} at ${p0}`);
    assert.doesNotMatch(a.big!, /^(0%|100%)$/); assert.ok(a.lines.includes(FIXED)); assert.ok(a.big!.length < 60, a.big);
  }
  assert.match(luck.results(stateOf(luck, { k: 1000, n: 1000 })).lines[0], / in less than 0\.0000000001% of runs\.$/);
  assert.deepEqual(Object.keys(luck.check!({ ...stateOf(luck), k: 11 })), ["k"]);
});

test("luck: what result would be unusual", () => {
  const run = (patch: Parameters<typeof stateOf>[1]) => { const s = stateOf(luck, { ask: "rare", ...patch }); return { v: luck.compute(s) as RareValues, a: checkAnswer(luck, s, JSON.stringify(patch)) }; };
  const { v, a } = run({ n: 100 });
  assert.deepEqual([v.high, v.low], [{ count: 61, chance: binomAtLeast(61, 100, 0.5), next: binomAtLeast(60, 100, 0.5) }, { count: 39, chance: binomAtMost(39, 100, 0.5), next: binomAtMost(40, 100, 0.5) }]);
  assert.equal(v.high!.chance.toFixed(4), "0.0176");
  assert.deepEqual([a.say, ...a.lines], ["“Heads” in 100 tries",
    "If the chance each time really were 50%, luck alone would give 61 or more in about 1.76% of runs and 39 or fewer in about 1.76%.",
    "Each of those is under 2.5%, so together they are under the 5% you asked for.",
    "This splits the 5% evenly between the two ends. “How unusual is a result I saw?” counts every result at least as far from the average instead, so for a count near the edge the two can differ.",
    "With nothing special going on, the average would be 50 out of 100.", FIXED]);
  // The case the sentence is about, as on the methods page: at 1 in 4 and 20 tries, 1 or fewer is listed (2.43%, under 2.5%), yet 1 of 20 as a result is 6.5% in both directions.
  const edge = run({ n: 20, p0: "25%" }); assert.equal(edge.a.big, "10 or more, or 1 or fewer"); assert.equal(edge.v.low!.chance.toFixed(4), "0.0243");
  assert.match(luck.results(stateOf(luck, { k: 1, n: 20, p0: "25%" })).lines[1], /turns up in about 6\.5% of runs/);
  // All of them, and none, are said in words.
  const six = run({ n: 6 }).a; assert.equal(six.big, "all 6, or none"); assert.match(six.lines[0], /would give all 6 in about 1\.56% of runs and none in about 1\.56%\.$/);
  assert.deepEqual(a.working.slice(1), ["Counting down from 100, 61 is the last count whose “this many or more” chance is under 2.5%: it is 1.76%, and for 60 or more it is 2.84%.",
    "Counting up from 0, 39 is the last count whose “this many or fewer” chance is under 2.5%: it is 1.76%, and for 40 or fewer it is 2.84%."]);
  const [t, d] = a.blocks; assert.ok(t.kind === "table" && d.kind === "dist"); assert.deepEqual(t.rows, [["61 or more", "1.76%"], ["39 or fewer", "1.76%"]]); assert.equal(d.ask, null); assert.equal(a.guess, null);
  // One direction only, and neither.
  const high = run({ n: 20, p0: "10%" }).a; assert.equal(high.big, "6 or more"); assert.match(high.lines[0], /would give 6 or more in about 1\.13% of runs\.$/);
  assert.equal(high.lines[1], "That is under 2.5%, half of the 5% you asked for. In the other direction no count is that unusual.");
  const low = run({ n: 50, p0: "90%", cut: "1" }).a; assert.equal(low.big, "38 or fewer"); assert.match(low.lines[0], /would give 38 or fewer in about 0\.322% of runs\.$/); assert.match(low.lines[1], /^That is under 0\.5%, half of the 1% /);
  assert.equal(run({ n: 5 }).a.none, "With so few tries, no count is that unusual: by luck alone, even all 5 happens more often than 2.5% of the time, and so does none.");
  // A chance of exactly the figure isn't under it.
  assert.match(run({ n: 1, p0: "2.5%" }).a.lines[1], /^That is no more than 2\.5%, /);
  for (const cut of ["5", "1", "0.1"]) for (const [n, p0] of [[1e6, "50%"], [1e6, "1 in 1000000"], [3, "0.01%"], [1e6, "99.9999%"]] as const) run({ n, p0, cut });
  // The count seen isn't on the page, so one above the number of tries stops nothing.
  assert.deepEqual(luck.check!({ ...stateOf(luck), ask: "rare", n: 5 }), {});
});
