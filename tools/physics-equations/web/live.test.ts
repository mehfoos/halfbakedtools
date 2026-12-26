// The adjustable drawings as a whole. What each of them shows and says is tested set by set, in live-<set>.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { LIVES, SETS, setOf } from "./live/index.ts";

test("every set of adjustable drawings is loaded by its pages and has its own tests", () => {
  const page = readFileSync(new URL("./live-page.ts", import.meta.url), "utf8");
  for (const s of Object.keys(SETS)) {
    assert.match(page, new RegExp(`^  ${s}: async .*import\\("./live/${s}.ts"\\)`, "m"), s);
    assert.ok(existsSync(new URL(`./live-${s}.test.ts`, import.meta.url)), s);
  }
});

test("each adjustable drawing has its own name, and an equation has at most one", () => {
  assert.equal(new Set(LIVES.map((l) => l.id)).size, LIVES.length);
  const all = LIVES.flatMap((l) => l.entries);
  assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
  for (const l of LIVES) assert.ok(setOf(l));
});
