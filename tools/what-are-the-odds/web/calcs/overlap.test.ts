import { test } from "node:test";
import assert from "node:assert/strict";
import { overlap as combine, overlapCounts } from "../calc.ts";
import { chance } from "../format.ts";
import { parseChance, problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import overlap from "./overlap.ts";

type P = Parameters<typeof stateOf>[1];
const close = (got: number, want: number, abs = 1e-12, what = "") => assert.ok(Math.abs(got - want) <= abs, `${what} got ${got}, want ${want}`);
const run = (patch: P) => checkAnswer(overlap, stateOf(overlap, patch), JSON.stringify(patch));
const APART = "In these figures the two don't affect each other: knowing one tells you nothing about the other.";

test("overlap: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number, string]> = {
    "overlap-rain": [0.3, 0.2, 0.1, "40%"], "overlap-checks": [0.8, 0.7, 0.56, "94%"], "overlap-alarms": [0.02, 0.02, 0.015, "2.5%"],
    "overlap-given": [0.3, 0.2, 0.15, "35%"], "overlap-tally": [0.3, 0.175, 0.1, "38%"],
  };
  checkExamples(overlap, (e, s, a) => {
    const [pA, pB, pBoth, big] = want[e.id], v = overlap.compute(s), o = combine(pA, pB, pBoth);
    close(v.pA, pA); close(v.pB, pB); close(v.pBoth, pBoth);
    for (const k of Object.keys(o) as (keyof typeof o)[]) close(v.o[k]!, o[k], 1e-12 * Math.max(1, o[k]), `${e.id} ${k}`);
    assert.equal(a.big, big, e.id);
  });
  close(overlap.compute(stateOf(overlap, { how: "counts" })).o.either!, 0.375);
});

test("overlap: the sentences for the starting figures", () => {
  const a = run({}), t = a.blocks[0];
  assert.equal(a.say, "“It rains” or “The train is late”");
  assert.deepEqual(a.lines, ["Chance that at least one of them happens.", "Chance of both: 10%. Chance of neither: 60%.",
    "When “It rains” happens, the chance of “The train is late” is 33%. When it doesn't, it is 14%.",
    "They go together more often than they would if they didn't affect each other: both would then happen 6% of the time, not 10%."]);
  assert.deepEqual(a.working, ["Adding the two chances counts the times both happen twice, so take that off once: 30% + 20% − 10% = 40%.", "Chance of “The train is late” when “It rains” happens = 10% ÷ 30% = 33.3%."]);
  assert.ok(t.kind === "table"); assert.deepEqual(t.head, ["What happens", "Chance"]);
  assert.deepEqual(t.rows.map((r) => [r[0], (r[1] as { text: string }).text]), [["Both", "10%"], ["Only “It rains”", "20%"], ["Only “The train is late”", "10%"], ["Neither", "60%"]]);
});

test("overlap: each way of saying what you know", () => {
  assert.equal(run({ how: "given" }).working[0], "Chance of both = 30% × 50% = 15%.");
  const indep = run({ how: "indep", pA: "80%", pB: "70%" });
  assert.equal(indep.working[0], "Because they don't affect each other, the chance of both is 80% × 70% = 56%."); assert.equal(indep.lines[3], APART);
  assert.equal(indep.lines[2], "Whether or not “It rains” happens, the chance of “The train is late” is 70%.");
  const counts = run({ how: "counts" }), t = counts.blocks[0];
  assert.equal(counts.working[0], "Out of 120: “It rains” happened 36 times (30%), “The train is late” 21 times (17.5%), and both 12 times (10%).");
  assert.ok(t.kind === "table"); assert.deepEqual(t.rows.map((r) => r[2]), ["12", "24", "9", "75"]); assert.deepEqual(t.head, ["What happened", "Share", "Times"]);
  // A tally is what was counted: the page speaks of shares of the tally and of what happened, never of a chance, and has no guess.
  assert.deepEqual(counts.lines, [
    "In your tally, at least one of them happened 45 times out of 120.",
    "Both happened 12 times out of 120 (10%). Neither happened 75 times (62%).",
    "In your tally, “The train is late” happened 12 times out of 36 when “It rains” did (33%), and 9 times out of 84 when it didn't (11%).",
    "In your tally they went together more often than they would if they didn't affect each other: both would then have happened 5.3% of the time, not 10%.",
    "These shares come straight from your counts, and small counts give rough shares. They are what happened, not the chance of it happening again. To see how sure the difference is, put 12 of 36 and 9 of 84 into “Is A really better than B?”.",
  ]);
  assert.equal(counts.guess, null); assert.equal(counts.working[1], "Adding the two shares counts the times both happened twice, so take that off once: 30% + 17.5% − 10% = 37.5%.");
  const never = run({ how: "counts", nBoth: 0, nA: 3, nB: 2, nNone: 5 });
  assert.equal(never.lines[1], "In your tally they never happened together (0 of 10). Neither happened 5 times (50%).");
  assert.equal(never.lines[2], "In your tally, “The train is late” happened 0 times out of 3 when “It rains” did (0%), and 2 times out of 7 when it didn't (29%).");
  assert.equal(run({ how: "counts", nBoth: 1, nA: 0, nB: 0, nNone: 1 }).lines[2], "In your tally, “The train is late” happened 1 time out of 1 when “It rains” did (100%), and 0 times out of 1 when it didn't (0%).");
  assert.equal(run({ how: "counts", nBoth: 6, nA: 24, nB: 14, nNone: 56 }).lines[3], "In your tally the two went together as often as they would if they didn't affect each other.");
  for (const p of [{}, { nBoth: 0, nA: 3, nB: 2, nNone: 5 }, { nBoth: 1, nA: 0, nB: 0, nNone: 1 }, { nBoth: 0, nA: 0, nB: 3, nNone: 5 }, { nBoth: 7, nA: 0, nB: 0, nNone: 0 }]) {
    const a = run({ how: "counts", ...p }); assert.doesNotMatch([...a.lines, ...(a.working as string[])].join(" ").replace("not the chance of it happening again", ""), /[Cc]hance|never happen together|When “/, JSON.stringify(p));
  }
  assert.match(run({ how: "counts", nBoth: 1, nA: 0, nB: 3 }).working[0] as string, / happened 1 time \(.* 4 times .* both 1 time /);
  assert.match(run({ pBoth: "4%" }).lines[3], /^They go together less often .* 6% of the time, not 4%\.$/);
  assert.match(run({ pBoth: "6.01%" }).lines[3], /more often .* 6% of the time, not 6\.01%\.$/);   // the two never read the same
});

test("overlap: the same figures give the same answer whichever way they are given", () => {
  const same = (list: P[]) => { const [a, ...rest] = list.map((p) => run(p)); for (const [i, b] of rest.entries()) { assert.equal(b.big, a.big); if (list[i + 1].how !== "counts") assert.deepEqual(b.lines.slice(0, 4), a.lines.slice(0, 4)); } };
  same([{ pA: "40%", pB: "25%", pBoth: "20%" }, { how: "given", pA: "40%", pB: "25%", pBA: "50%" }, { how: "counts", nBoth: 20, nA: 20, nB: 5, nNone: 55 }]);
  same([{ pA: "30%", pB: "20%", pBoth: "6%" }, { how: "given", pBA: "20%" }, { how: "indep" }, { how: "counts", nBoth: 6, nA: 24, nB: 14, nNone: 56 }]);
  same([{ pA: "90%", pB: "80%", pBoth: "70%" }, { how: "counts", nBoth: 70, nA: 20, nB: 10, nNone: 0 }]);
});

test("overlap: 0% and 100%", () => {
  const zero = run({ pA: "0%", pBoth: "0%" }); assert.equal(zero.big, "20%"); assert.equal(zero.lines.length, 2); assert.equal(zero.working.length, 1);
  assert.equal(run({ pA: "0%", pB: "0%", pBoth: "0%" }).big, "0%"); assert.equal(run({ how: "indep", pA: "0%", pB: "0%" }).big, "0%");
  const all = run({ pA: "100%", pBoth: "20%" }); assert.equal(all.big, "100%"); assert.equal(all.lines[1], "Chance of both: 20%. Chance of neither: 0%."); assert.equal(all.lines.length, 2);
  for (const pB of ["0%", "100%"]) { const a = run({ pB, pBoth: pB === "0%" ? "0%" : "30%" }); assert.equal(a.lines.length, 3); assert.match(a.lines[2], pB === "0%" ? /^Whether or not .* is 0%\.$/ : /^Whether or not .* is 100%\.$/); }
  assert.equal(run({ pBoth: "0%" }).lines[3], "They never happen together.");
  assert.equal(run({ pA: "90%", pB: "80%", pBoth: "70%" }).big, "100%");
  assert.equal(run({ how: "indep", pA: "100%", pB: "100%" }).big, "100%");
  // Nearly certain is not certain, and nearly impossible is not impossible.
  const nearly = run({ how: "indep", pA: "99.9999999%", pB: "99.9999999%" }); assert.equal(nearly.big, "more than 99.9999%"); assert.match(nearly.lines[1], /neither: less than/);
  assert.equal(run({ how: "indep", pA: "1 in 100000000", pB: "1 in 100000000" }).lines[1], "Chance of both: less than 0.0000000001%. Chance of neither: more than 99.9999%.");
});

test("overlapCounts and overlap: every part is the count over the total, and a part of 0 is exactly 0", () => {
  const some = [0, 1, 3, 7, 50, 999, 1e6];
  for (const b of some) for (const a of some) for (const c of some) for (const n of some) {
    const total = b + a + c + n; if (!total) continue;
    const t = overlapCounts(b, a, c, n), o = combine(t.pA, t.pB, t.pBoth), where = `${[b, a, c, n]}`;
    for (const [got, k] of [[o.onlyA, a], [o.onlyB, c], [o.neither, n], [o.either, total - n]]) { close(got, k / total, 1e-14, where); if (k === 0 || k === total) assert.equal(got, k / total, where); }
    if (b + a) close(o.bGivenA, b / (b + a), 1e-9, where); else assert.ok(Number.isNaN(o.bGivenA));
    if (c + n) close(o.bGivenNotA, c / (c + n), 1e-8, where); else assert.ok(Number.isNaN(o.bGivenNotA));
  }
  for (const n of ["nBoth", "nA", "nB", "nNone"]) for (const x of [1, 1e6]) run({ how: "counts", nBoth: 0, nA: 0, nB: 0, nNone: 0, [n]: x });
});

test("overlap: figures that can't go together", () => {
  const said = (patch: Record<string, unknown>) => { const s = { ...stateOf(overlap), ...patch }; for (const k of ["pA", "pB", "pBoth", "pBA"]) if (typeof s[k] === "string") s[k] = parseChance(s[k]); return { ...overlap.check!(s), ...problems(overlap.fields, s) }; };
  assert.deepEqual(said({ pBoth: "21%" }), { pBoth: "Both together can't be more likely than either one alone." });
  assert.deepEqual(said({ pA: "90%", pB: "80%", pBoth: "69%" }), { pBoth: "With chances this high, both together must happen at least 70% of the time." });
  assert.deepEqual(said({ how: "given", pA: "90%", pB: "80%", pBA: "50%" }), { pBA: "With chances this high, both together must happen at least 70% of the time." });
  assert.deepEqual(said({ how: "given", pBA: "70%" }), { pBA: "That would make the second happen more often than 20%." });
  assert.deepEqual(said({ how: "counts", nBoth: 0, nA: 0, nB: 0, nNone: 0 }), { nNone: "Enter at least one count." });
  // Right at the limits, whatever the rounding in the computer.
  assert.deepEqual(said({ pBoth: "20%" }), {}); assert.deepEqual(said({ pA: "90%", pB: "80%", pBoth: "70%" }), {});
  assert.deepEqual(said({ how: "given", pA: "30%", pB: "3%", pBA: "10%" }), {}); assert.deepEqual(said({ how: "indep", pBoth: "90%" }), {});
  assert.deepEqual(Object.keys(said({ pA: "110%" })), ["pA"]);
  assert.equal(chance(combine(0.3, 0.2, 0.2).onlyB), "0%");
});
