import { test } from "node:test";
import assert from "node:assert/strict";
import { power, streak as streakChance, streakWait } from "../calc.ts";
import { chance } from "../format.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import type { TableBlock } from "./types.ts";
import streak from "./streak.ts";

test("streak: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, number, number, "success" | "either"]> = {
    "streak-heads": [100, 6, 0.5, "success"], "streak-either": [100, 6, 0.5, "either"], "streak-shooter": [82, 4, 0.6, "success"], "streak-losses": [200, 8, 0.52, "success"],
  };
  checkExamples(streak, (e, s, a) => {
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
