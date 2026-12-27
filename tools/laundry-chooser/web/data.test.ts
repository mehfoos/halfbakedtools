import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARDS, CLAIMS, COSTS, MACHINES, allTexts, citationOrder, refsIn, whenText, withRefs } from "./data.ts";
import { ANSWERS } from "./options.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];

test("references are all used, and in the order the tool first cites them", () => {
  assert.deepEqual(refs.map((r) => r.id), citationOrder());
});

test("marks are well formed, and no mark repeats a source", () => {
  for (const t of allTexts()) {
    assert.doesNotMatch(withRefs(t, () => ""), /[{}]|undefined/, t);
    withRefs(t, (ids) => { assert.equal(new Set(ids).size, ids.length, t); return ""; });
  }
});

test("statements without a source are only the ones known to need none", () => {
  const bare = CARDS.flatMap((c) => c.rules).filter((r) => !refsIn(r.text).length).map((r) => r.text.slice(0, 24));
  assert.deepEqual(bare, ["Bleach can fade colours, ", "If you do try it, choose ", "Bleach works better in a ", "Wool and silk: follow the", "Wool and silk can't usual"].map((t) => t.slice(0, 24)));
});

test("every claim cites sources, and a claim experts disagree on shows more than one view", () => {
  for (const c of CLAIMS) {
    assert.ok(c.who.every(([, what]) => refsIn(what).length), c.claim);
    if (c.label === "Experts disagree") assert.ok(c.who.length > 1, c.claim);
  }
});

test("every condition can be put into words", () => {
  for (const r of CARDS.flatMap((c) => c.rules)) assert.doesNotMatch(whenText(r.when), /undefined/);
  assert.equal(whenText({ all: ["wool"], any: ["ill", "mite"] }), `“${ANSWERS.wool}”, and “${ANSWERS.ill}” or “${ANSWERS.mite}”`);
});

test("machine costs add up", () => {
  assert.deepEqual(MACHINES.map((m) => m.cost), [148, 268, 254]);
  assert.equal(COSTS.washer + COSTS.condenserDryer, 254);
});
