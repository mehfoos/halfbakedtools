import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES, SPECIAL_CASES } from "./records.ts";
import { REST, mapFile } from "./mapdata.ts";
import { ancestors, descendants, homesOf, isCase, linkUp, onlyRank } from "./maplinks.ts";

test("the map holds every entry, with its links both ways", () => {
  for (const d of [linkUp(mapFile()), linkUp(mapFile(undefined, "foundations"))]) {
    assert.equal(d.entries.length, ENTRIES.length);
    for (const e of d.entries) {
      assert.ok(e.tex && d.topics[e.topic].subject === e.subject, e.id);
      for (const p of e.from) assert.ok(d.children[p].includes(e.id) && d.byId[p].depth < e.depth, `${p} -> ${e.id}`);
      for (const a of ancestors(d, e.id)) assert.ok(descendants(d, a).has(e.id));
    }
  }
});

test("a part of the map keeps only links inside it", () => {
  const all = linkUp(mapFile()), only = new Set(["escape-speed", ...ancestors(all, "escape-speed")]);
  const d = linkUp(mapFile(only));
  assert.equal(d.entries.length, only.size);
  assert.equal(d.byId["escape-speed"].depth, all.byId["escape-speed"].depth);
});

test("the map from the foundations outwards gives each entry one place, by the shortest way", () => {
  const d = linkUp(mapFile(undefined, "foundations")), homes = homesOf(d);
  for (const e of d.entries) {
    const h = homes[e.id], way = [e.id];
    for (let x = h.up; x; x = homes[x].up) way.unshift(x);
    assert.equal(way.length, h.steps + 1);
    assert.equal(way[0], h.root);
    const path = REST.path(e.id);
    assert.equal(h.sort === "foundation" || h.sort === "principle", path.length > 0, e.id);
    if (path.length) assert.deepEqual(way, path);
  }
  for (const c of SPECIAL_CASES) if (REST.parents(c.id).includes(c.of)) assert.ok(d.byId[c.id].from.includes(c.of) && isCase(d.byId[c.id], c.of), c.id);
});

test("with only the key laws, a law follows from the nearest shown law before it, once", () => {
  const all = linkUp(mapFile(undefined, "foundations")), homes = homesOf(all);
  for (const [shown, most] of [["foundations", 0], ["laws", 1]] as const) {
    const d = linkUp(onlyRank(all, shown)), part = homesOf(d);
    assert.deepEqual(d.entries.map((e) => e.id), all.entries.filter((e) => e.rank <= most).map((e) => e.id));
    for (const e of d.entries) {
      const before = ancestors(all, e.id), near = ancestors(d, e.id);
      assert.deepEqual([...near].sort(), [...before].filter((x) => d.byId[x]).sort(), `${e.id} rests on the same shown laws`);
      for (const p of e.from) assert.ok(p === e.under || !e.from.some((q) => q !== p && ancestors(d, q).has(p)), `${e.id}: ${p} is not told twice`);
      if (homes[e.id].sort === "foundation") assert.equal(part[e.id].root, homes[e.id].root, `${e.id} stays with its foundation`);
    }
  }
  assert.equal(onlyRank(all, "all"), all);
});
