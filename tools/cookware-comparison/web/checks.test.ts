// Independent checks: what sources we did NOT use for the rating tested say about which of two materials does better.
// If one fails, look again at the rating and its sources; don't edit the check to fit. The Virginia Tech leaflet is
// also a source for two other ratings (cast iron heating evenly, enamel at high heat), which aren't tested here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PASSES, USES, type ConditionId, type ListId, type MaterialId } from "./data.ts";
import { rank, type Levels } from "./rank.ts";

const VIRGINIA = "J. Woodard, Virginia Tech Extension, Be Smart About Cookware Materials, MHM 124, 1976";
const CLEMSON = "C. J. Patrick, Clemson Extension, Savannah Valley blog, 16 May 2022, https://blogs.clemson.edu/savannahvalley/?p=486";
const MEDLINE = "MedlinePlus, Cooking utensils and nutrition, 1 Apr. 2025, https://medlineplus.gov/ency/article/002461.htm";

type Check = [question: string, better: MaterialId, worse: MaterialId, source: string];
const CHECKS: Check[] = [
  ["light", "aluminium", "cast-iron", VIRGINIA],
  ["dishwasher", "enamel", "cast-iron", VIRGINIA],
  ["dishwasher", "aluminium", "cast-iron", VIRGINIA],
  ["acid", "glass", "aluminium", VIRGINIA],
  ["even", "copper", "stainless", CLEMSON],
  ["acid", "anodised", "aluminium", CLEMSON],
  ["searing", "stainless", "ptfe", MEDLINE],
  ["worn", "stainless", "ptfe", MEDLINE],
];
const rating = (q: string, m: MaterialId) => (USES.find((u) => u.id === q)?.cells[m] ?? PASSES[m]?.[q as ConditionId])?.rating;
for (const [q, better, worse, source] of CHECKS) {
  test(`${q}: ${better} is rated above ${worse} (${source})`, () => {
    const a = rating(q, better), b = rating(q, worse);
    assert.ok(a !== undefined && b !== undefined && a > b, `${better} ${a}, ${worse} ${b}`);
  });
}

// Everyday situations with an answer most people would agree on, to test the ranking and not only the ratings.
const first = (list: ListId, levels: Levels) => rank(list, levels).ranked.filter((r) => r.place === 1).map((r) => r.material);
test("frying an egg: PTFE comes first", () => assert.deepEqual(first("pan", { nonstick: 3 }), ["ptfe"]));
test("searing a steak and finishing it in the oven: steel and iron come first, and no non-stick is placed", () => {
  const levels: Levels = { searing: 3, oven: 2 };
  assert.deepEqual(first("pan", levels), ["carbon-steel", "cast-iron", "stainless"]);
  assert.ok(rank("pan", levels).ranked.every((r) => r.material !== "ptfe" && r.material !== "ceramic-coating"));
});
test("a slow tomato sauce: bare aluminium comes last", () => {
  for (const levels of [{ acid: 2, long: 2 }, { acid: 2, hot: 1 }] as Levels[]) assert.equal(rank("pan", levels).ranked.at(-1)!.material, "aluminium");
});
test("a light pan that heats evenly: aluminium comes first", () => assert.deepEqual(first("pan", { light: 2, even: 2 }), ["aluminium"]));
test("reheating leftovers in the microwave: glass comes first, and no metal or melamine is placed", () => {
  const { ranked } = rank("box", { microwave: 3, hot: 2 });
  assert.equal(ranked[0].material, "glass");
  assert.ok(ranked.every((r) => !["aluminium", "stainless", "enamel", "melamine"].includes(r.material)));
});
test("keeping pickles for a long time: glass comes first and bare aluminium last", () => {
  const { ranked } = rank("box", { acid: 2, long: 2 });
  assert.equal(ranked[0].material, "glass");
  assert.equal(ranked.at(-1)!.material, "aluminium");
});
