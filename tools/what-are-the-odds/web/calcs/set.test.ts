import { test } from "node:test";
import assert from "node:assert/strict";
import { distinctDist, setChance, setChanceRare, setMean, setMeanRare, setPicksFor, setPicksForRare } from "../calc.ts";
import { chance } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf } from "./_check.ts";
import set from "./set.ts";

type Patch = Parameters<typeof stateOf>[1];
const answer = (patch: Patch) => checkAnswer(set, stateOf(set, patch), JSON.stringify(patch));
const compute = (patch: Patch) => set.compute(stateOf(set, patch));
const near = (got: number, want: number, rel = 1e-9, abs = 1e-13) => assert.ok(Math.abs(got - want) <= Math.max(abs, rel * Math.abs(want)), `got ${got}, want ${want}`);

test("set: the defaults and every example agree with calc.ts and the worked figures", () => {
  const want: Record<string, { picks?: number; by?: number; mean: number; median?: number; value?: number }> = {
    "set-toys": { picks: 27, by: setPicksFor(0.95, 6, 6), mean: 14.7, median: 13 }, "set-album": { picks: 214, by: setPicksFor(0.5, 50, 50), mean: 224.96, median: 214 },
    "set-rare": { picks: 152, by: setPicksForRare(0.95, 5, 1, 0.1), mean: 52.52, median: 36 }, "set-most": { picks: 141, by: setPicksFor(0.95, 50, 45), mean: setMean(50, 45) },
    "set-faces": { value: setChance(10, 6, 6), mean: 14.7 },
  };
  checkExamples(set, (e, s, a) => {
    const w = want[e.id], v = set.compute(s);
    assert.equal(v.picks, w.picks, e.id); assert.equal(v.picks, w.by); near(v.mean, w.mean, 1e-4);
    if (w.median) assert.equal(v.median, w.median);
    if (w.value) { near(v.value, w.value); near(v.value, 0.2718, 1e-4); assert.equal(a.big, "27%"); } else assert.equal(a.big, `${w.picks} picks`);
  });
});

test("set: the functions agree with each other", () => {
  for (const [n, m] of [[0, 3], [3, 3], [10, 6], [60, 6], [40, 20], [500, 50]]) {
    const dist = distinctDist(n, m);
    near(dist.reduce((s, x) => s + x, 0), 1); near(setChance(n, m, m), dist[m]);
    for (const k of [1, 2, m - 1]) near(setChance(n, m, k), dist.slice(k).reduce((s, x) => s + x, 0));
    for (const m2 of [0, 1, m - 1, m]) near(setChanceRare(n, m - m2, m2, 1), dist[m]);
  }
  for (const [a, b] of [[6, 0], [0, 6], [4, 2], [30, 30]]) near(setMeanRare(a, b, 1), setMean(a + b, a + b));
  // The averages by the plus-and-minus formula on the methods page, for a small set: 2 common kinds and 1 four times rarer.
  const [p, q, r] = [4 / 9, 4 / 9, 1 / 9];
  near(setMeanRare(2, 1, 0.25), 1 / p + 1 / q + 1 / r - 1 / (p + q) - 1 / (p + r) - 1 / (q + r) + 1);
  // An average is the sum over n of the chance of still waiting after n picks.
  let waiting = 0; for (let n = 0; n < 1000; n++) waiting += 1 - setChanceRare(n, 5, 1, 0.1);
  near(waiting, setMeanRare(5, 1, 0.1), 1e-6);
});

test("set: the answer is the first number of picks that reaches the target", () => {
  for (const [target, m, k] of [[0.5, 6, 6], [0.95, 50, 45], [0.99, 20, 20], [0.001, 10, 10], [0.999999, 5, 3]]) {
    const n = setPicksFor(target, m, k);
    assert.ok(setChance(n, m, k) >= target && setChance(n - 1, m, k) < target);
  }
  for (const target of [0.5, 0.95]) { const n = setPicksForRare(target, 8, 2, 0.25); assert.ok(setChanceRare(n, 8, 2, 0.25) >= target && setChanceRare(n - 1, 8, 2, 0.25) < target); }
  assert.equal(setPicksFor(0.5, 2, 2), 2);   // exactly the target counts
  assert.equal(setPicksFor(1, 3, 1), 1); assert.equal(setPicksFor(1, 3, 2), Infinity); assert.equal(setPicksForRare(1, 1, 1, 0.5), Infinity);
  assert.equal(setChanceRare(3, 1, 0, 1), 1);
});

test("set: the sentences for how many picks", () => {
  const { say, big, guess, lines, working } = answer({ thing: "toys" });
  assert.deepEqual({ say, big, guess, lines, working }, {
    say: "All 6 toys", big: "27 picks", guess: null,
    lines: ["For a 95% chance of having all 6 kinds.", "On average it takes 14.7 picks. Half the time it takes 13 or fewer.",
      "The last kind alone takes 6 picks on average, because by then most picks are kinds you already have."],
    working: ["With j kinds in hand, the chance that the next pick is a new kind is (6 − j) ÷ 6.",
      "So the wait for the next new kind averages 6 ÷ (6 − j) picks. Adding the waits: 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7.",
      "For the chance, the calculator steps through the picks one at a time, keeping track of the chance of holding each number of kinds. 27 is the first number of picks at which the chance of all 6 reaches 95%."],
  });
  const part = answer({ m: 50, want: 45 });
  assert.equal(part.say, "45 of the 50 stickers"); assert.equal(part.lines[0], "For a 95% chance of having at least 45 of the 50 kinds."); assert.equal(part.lines.length, 2);
  assert.match(String(part.working[1]), /50\/50 \+ 50\/49 \+ … \+ 50\/6 = 110\.79\.$/); assert.match(String(part.working[2]), /at least 45 reaches 95%\.$/);
  const rare = answer({ rare: "rare" });
  assert.equal(rare.lines[2], "A pick is one particular rare kind 1 time in 51, against 1 in 5.1 for a common kind.");
  assert.equal(rare.working[0], "Each pick is one particular common kind with a chance of 19.6% and one particular rare kind with a chance of 1.96%.");
  assert.match(answer({ m: 3, target: "10%" }).lines[1], /At least half the time it takes 5 or fewer\.$/);   // 5 picks give 61.7%
  assert.equal(answer({ m: 2 }).lines.length, 2);   // with one of two kinds left, half the picks are new: not "most"
});

test("set: the table has the visitor's own target, in order", () => {
  const table = (target: string) => { const b = answer({ target }).blocks[1]; assert.ok(b.kind === "table"); return b; };
  assert.deepEqual([table("95%").rows, table("95%").own], [[["50%", "13"], ["90%", "23"], ["95%", "27"], ["99%", "36"]], 2]);
  assert.deepEqual([table("80%").rows.map((r) => r[0]), table("80%").own], [["50%", "80%", "90%", "95%", "99%"], 1]);
  assert.deepEqual([table("1 in 3").rows[0][0], table("1 in 3").own], ["1 in 3", 0]);
  assert.equal(table("99.9%").own, 4);
  for (const target of ["0.0001%", "99.99999999999%", "1 in 2"]) table(target);
});

test("set: the chance after a number of picks", () => {
  const a = answer({ ask: "chance", n: 10 });
  assert.deepEqual(a.lines, ["Chance of having all 6 kinds after 10 picks.", "On average you'd hold 5.03 different kinds by then.", "On average the whole set takes 14.7 picks."]);
  assert.match(String(a.working[2]), /each number of kinds\. After 10 picks that chance is 27\.2%\.$/);
  assert.equal(a.blocks[0].kind, "dist");
  assert.equal(answer({ ask: "chance", want: 3 }).lines[2], "On average 3 kinds take 3.7 picks.");
  assert.equal(answer({ ask: "chance", want: 1 }).lines[2], "On average 1 kind takes 1 pick.");
  assert.equal(answer({ ask: "chance", n: 100 }).lines[1], "On average you'd hold just under 6 different kinds by then.");
  const rare = answer({ ask: "chance", n: 60, rare: "rare" });
  assert.equal(rare.big, chance(setChanceRare(60, 5, 1, 0.1))); assert.equal(rare.blocks[0].kind, "line"); assert.equal(rare.lines.length, 2);
  // 0% and 100% only when they are really that.
  assert.equal(answer({ ask: "chance", n: 5 }).big, "0%"); assert.equal(answer({ ask: "chance", n: 0 }).big, "0%");
  assert.equal(answer({ ask: "chance", n: 5, rare: "rare" }).big, "0%");
  assert.equal(answer({ ask: "chance", n: 1, want: 1 }).big, "100%");
  assert.equal(answer({ ask: "chance", n: 100000 }).big, "more than 99.9999%"); assert.equal(answer({ ask: "chance", n: 100000, rare: "rare" }).big, "more than 99.9999%");
  assert.equal(answer({ ask: "chance", n: 1000, m: 1000 }).big, "less than 0.0000000001%");
});

test("set: one kind, and the smallest sets", () => {
  for (const rare of ["equal", "rare"]) {
    const a = answer({ m: 1, rare });
    assert.equal(a.say, "The only kind"); assert.equal(a.big, "1 pick"); assert.equal(a.lines[0], "For a 95% chance of having the only kind."); assert.equal(a.lines[1], "The first pick is always enough.");
    assert.equal(answer({ m: 1, rare, ask: "chance", n: 1 }).big, "100%"); assert.equal(answer({ m: 1, rare, ask: "chance", n: 0 }).big, "0%");
  }
  answer({ m: 2, rare: "rare" }); answer({ m: 2, ask: "chance", n: 2 });
});

test("set: every kind rare is the same as every kind equal", () => {
  const a = compute({ rare: "rare", m2: 6 }), b = compute({});
  assert.deepEqual([a.picks, a.median], [b.picks, b.median]); near(a.mean, b.mean);
  assert.equal(answer({ rare: "rare", m2: 6 }).lines[2], "A pick is one particular rare kind 1 time in 6.");
});

test("set: the largest cases are quick", () => {
  for (const patch of [{ m: 60, m2: 30, rare: "rare", times: 100, target: "99%" }, { m: 60, m2: 30, rare: "rare", times: 100, ask: "chance", n: 100000 }, { m: 1000, target: "99%" }, { m: 1000, ask: "chance", n: 100000 }] as Patch[]) {
    const s = stateOf(set, patch), start = performance.now(), v = set.compute(s), took = performance.now() - start;
    assert.ok(took < 1000, `${JSON.stringify(patch)} took ${took} ms`); assert.ok(v.value >= 0.99);
    checkAnswer(set, s, "largest");
  }
});

test("set: refusals", () => {
  const bad = (patch: Record<string, unknown>) => set.check!({ ...stateOf(set), ...patch });
  assert.deepEqual(bad({ want: 7 }), { want: "This can't be more than the number of kinds, 6." }); assert.deepEqual(bad({ want: 6 }), {});
  assert.deepEqual(bad({ want: 7, rare: "rare" }), {});   // not on the page then
  assert.deepEqual(bad({ rare: "rare", m: 61, m2: 30 }), { m: "With rarer kinds, this handles up to 60 kinds." });
  assert.deepEqual(bad({ rare: "rare", m2: 7 }), { m2: "This can't be more than the number of kinds, 6." });
  assert.deepEqual(bad({ rare: "rare", m: 40, m2: 9 }), { m2: "With rarer kinds, this handles up to 30 common kinds." }); assert.deepEqual(bad({ rare: "rare", m: 60, m2: 30 }), {});
  for (const target of ["0%", "100%", "1 in 1"]) assert.ok(problems(set.fields, stateOf(set, { target })).target);
});

test("set: one common kind that turns up nearly every time is not written as 1 in 1", () => {
  const a = answer({ rare: "rare", m: 3, m2: 2, times: 200 }), text = a.lines.join(" ");
  assert.match(text, /A pick is one particular rare kind 1 time in [\d,.]+, while almost every pick is the common kind\./); assert.doesNotMatch(text, /1 in 1 for a common kind/);
  assert.match(answer({ rare: "rare", m: 6, m2: 2, times: 5 }).lines.join(" "), /against 1 in [\d.]+ for a common kind\./);
});
