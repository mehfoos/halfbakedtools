import { test } from "node:test";
import assert from "node:assert/strict";
import { power, streak as streakChance, streakWait, triesForStreak } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import type { TableBlock } from "./types.ts";
import streak from "./streak.ts";

test("streak: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number, "success" | "either"]> = {
    "streak-heads": [100, 6, 0.5, "success"], "streak-either": [100, 6, 0.5, "either"], "streak-shooter": [82, 4, 0.6, "success"], "streak-losses": [200, 8, 0.52, "success"],
  };
  checkExamples(streak, (e, s, a) => {
    if (e.id === "streak-howlong") { assert.equal(streak.compute(s).search!.tries, 89); assert.equal(a.big, "89 tries"); return; }
    const v = streak.compute(s), [n, r, p, kind] = want[e.id];
    assert.equal(v.value, streakChance(n, r, p, kind), e.id);
    assert.equal(v.run, power(p, r));
    assert.equal(v.wait, kind === "success" ? streakWait(r, p) : undefined);
    assert.deepEqual(v.others, [r - 2, r - 1, r, r + 1, r + 2].map((x) => ({ r: x, value: streakChance(n, x, p, kind) })));
    assert.equal(a.big, chance(v.value));
    const table = a.blocks.find((b) => b.kind === "table") as TableBlock;
    assert.equal(table.own, 2);
    assert.match(table.rows[2][0] as string, new RegExp(`^${r} or more$`));
  });
});

test("streak: hand-worked answers", () => {
  const answer = (patch: Parameters<typeof stateOf>[1]) => streak.results(stateOf(streak, patch));
  assert.equal(answer({ r: 2, n: 3 }).big, "38%");                     // HHH, HHT, THH: 3 of 8
  assert.equal(answer({ r: 2, n: 3, kind: "either" }).big, "75%");     // all but HTH and THT
  assert.match(textOf(answer({ r: 2, n: 3 })), /the first run of 2 takes 6 tries to turn up/);
  assert.doesNotMatch(textOf(answer({ kind: "either" })), /On average/);
});

test("streak: the first step of the working, and a trap that fits the answer", () => {
  const a = (patch: Parameters<typeof stateOf>[1]) => streak.results(stateOf(streak, patch));
  assert.equal(a({}).working[0], "Any 6 tries in a row are all hits with a chance of 50%^6 = 1.56%.");
  assert.equal(a({ p: "60%", r: 2, kind: "either" }).working[0], "Any 2 tries in a row are all hits with a chance of 36%, and all misses with a chance of 16%.");
  assert.match(a({}).guess!.trap, /^Streaks are far more common/); assert.match(a({ n: 10 }).guess!.trap, /^Not every streak is likely\./);
});

test("streak: only streak lengths of 1 or more are listed, with the visitor's own marked", () => {
  const table = (r: number) => checkAnswer(streak, stateOf(streak, { r }), `r ${r}`).blocks.find((b) => b.kind === "table") as TableBlock;
  assert.deepEqual([table(1).rows.length, table(1).own], [3, 0]);
  assert.deepEqual([table(2).rows.length, table(2).own], [4, 1]);
  assert.deepEqual([table(1000).rows.length, table(1000).own], [5, 2]);
});

test("streak: certain, impossible, and nearly so", () => {
  const big = (patch: Parameters<typeof stateOf>[1]) => checkAnswer(streak, stateOf(streak, patch), JSON.stringify(patch)).big!;
  assert.equal(big({ r: 7, n: 6 }), "0%");
  assert.equal(big({ r: 1, n: 1, kind: "either" }), "100%");
  assert.match(big({ r: 2, n: 1000000 }), /^more than 99\.9/);
  assert.match(big({ p: "1%", r: 1000, n: 1000000 }), /^less than/);   // the chance itself is too small for the computer to hold
  assert.equal(big({ p: "1 in 1000000", r: 1, n: 1 }), "0.0001% (1 in 1,000,000)");
});

test("streak: a wait too long to write out is only bounded", () => {
  for (const r of [100, 1000]) assert.match(textOf(checkAnswer(streak, stateOf(streak, { p: "1%", r }), `r ${r}`)), /takes more than 1,000,000,000,000,000 tries to turn up/);
});

test("streak: hits or misses stops at the limit on the length of the series, and hits only does not", () => {
  const at = stateOf(streak, { kind: "either", n: 1000000, r: 20 }), over = stateOf(streak, { kind: "either", n: 1000000, r: 21 });
  assert.equal(checkAnswer(streak, at, "at the limit").none, undefined);
  assert.equal(checkAnswer(streak, over, "over the limit").none, "That is too long a series for this calculator. Try fewer tries or a shorter streak.");
  assert.equal(checkAnswer(streak, { ...over, kind: "success" }, "hits only").none, undefined);
});

test("streak: a streak of one", () => {
  const first = (patch: Parameters<typeof stateOf>[1]) => checkAnswer(streak, stateOf(streak, { r: 1, ...patch }), "one").working[0];
  assert.equal(first({ p: "30%" }), "Any one try is a hit with a chance of 30%.");
  assert.equal(first({ kind: "either" }), "Any one try is a hit or a miss, so a streak of 1 is certain.");
});

test("streak: how many tries until a streak is likely", () => {
  const run = (patch: Parameters<typeof stateOf>[1]) => { const s = stateOf(streak, { ask: "tries", ...patch }); return { v: streak.compute(s), a: checkAnswer(streak, s, JSON.stringify(patch)) }; };
  const { v, a } = run({});
  assert.equal(v.search!.tries, triesForStreak(0.5, 6, 0.5, "success"));
  assert.ok(streakChance(89, 6, 0.5, "success") >= 0.5 && streakChance(88, 6, 0.5, "success") < 0.5);
  assert.deepEqual(a.lines, ["For a 50% chance of 6 or more “Heads” in a row somewhere in the series.", "With 89 tries the chance is 50.3%. With 88 it is 49.9%.", "On average, the first run of 6 takes 126 tries to turn up."]);
  assert.equal(a.working[0], "Any 6 tries in a row are all hits with a chance of 50%^6 = 1.56%."); assert.equal(a.guess, null);
  assert.equal(a.working[1], "The calculator steps through the series one try at a time, keeping track of the chance that no streak has happened yet, and stops at the first length where the chance of a streak reaches 50%.");
  const either = run({ kind: "either", target: "80%" }).a;
  assert.match(either.lines[0], /^For an 80% chance of the same result 6 or more times in a row, hit or miss, somewhere in the series\.$/); assert.equal(either.lines.length, 2);
  // Reached at the first length that can hold a streak: nothing to say about one try fewer.
  assert.equal(run({ r: 3, target: "1%" }).a.lines[1], "With 3 tries the chance is 12.5%.");
  assert.equal(run({ r: 1 }).a.big, "1 try"); assert.deepEqual(run({ r: 1, kind: "either" }).a.lines.slice(1), ["With 1 try the chance is 100%."]);
  const none = "That would take more than 1,000,000 tries. Try a shorter streak or a lower target.";
  for (const kind of ["success", "either"]) for (const r of [40, 1000]) assert.equal(run({ r, kind }).a.none, none);
  // Either kind past the limit that holds for a given series: it still finds the answer, so the sentence above is only said when it is true.
  assert.equal(run({ r: 100, p: "90%", kind: "either" }).a.big, "260,981 tries");
  for (const target of ["0%", "100%"]) assert.equal(problems(streak.fields, stateOf(streak, { target })).target, "Enter a number above 0 and below 100.");
});

test("streak: with a chance of 0% a streak of hits can never happen, and the page says so", () => {
  const never = streak.results(stateOf(streak, { ask: "tries", p: "0%" }));
  assert.equal(never.none, "With a chance of 0% each time there is never a hit, so a streak of hits can never happen.");
  // Either kind at 0% is a run of misses, which is certain once there are enough tries.
  assert.equal(streak.results(stateOf(streak, { ask: "tries", p: "0%", kind: "either", r: 5 })).big, "5 tries");
  assert.match(streak.results(stateOf(streak, { ask: "tries", p: "1%", r: 30 })).none!, /^That would take more than 1,000,000 tries\./);
});
