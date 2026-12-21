import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES } from "./records.ts";
import { mapFile } from "./mapdata.ts";
import { ancestors, descendants, linkUp } from "./maplinks.ts";

test("the map holds every entry, with its links both ways", () => {
  const d = linkUp(mapFile());
  assert.equal(d.entries.length, ENTRIES.length);
  for (const e of d.entries) {
    assert.ok(e.tex && d.topics[e.topic].subject === e.subject, e.id);
    for (const p of e.from) assert.ok(d.children[p].includes(e.id) && d.byId[p].depth < e.depth, `${p} -> ${e.id}`);
    for (const a of ancestors(d, e.id)) assert.ok(descendants(d, a).has(e.id));
  }
});

test("a part of the map keeps only links inside it", () => {
  const all = linkUp(mapFile()), only = new Set(["escape-speed", ...ancestors(all, "escape-speed")]);
  const d = linkUp(mapFile(only));
  assert.equal(d.entries.length, only.size);
  assert.equal(d.byId["escape-speed"].depth, all.byId["escape-speed"].depth);
});
