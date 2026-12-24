// Tests of the map views' own logic: the address, the grouping, the Atlas's layout and the layered layout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mapFile } from "./mapdata.ts";
import { SHOWN, linkUp, onlyRank } from "./maplinks.ts";
import { GROUPINGS, groupsFor, pageFirst } from "./map-shared.ts";
import { buildWorld } from "./map-atlas.ts";
import { layered } from "./map-layout.ts";
import { addressOf, readAddress } from "./map-page.ts";

const file = mapFile(undefined, "foundations"), data = linkUp(file);

test("the address names the view, the entry and how much is shown, and anything unknown in it is ignored", () => {
  for (const view of ["atlas", "steps", "one", "key"] as const) for (const at of [null, "coulombs-law"]) for (const shown of ["laws", "all"] as const) assert.deepEqual(readAddress(addressOf(view, at, shown), data), { view, at, shown });
  assert.equal(addressOf("key", null, "laws"), "", "the page as it first opens");
  assert.deepEqual(readAddress("?view=constructor&at=toString&show=nothing", data), { view: "key", at: null, shown: "laws" });
  assert.deepEqual(readAddress("?view=atlas&at=escape-speed", data), { view: "atlas", at: "escape-speed", shown: "all" }, "an older link still finds its entry");
  assert.equal(readAddress("?at=escape-speed&show=foundations", data).shown, "all", "an entry that would be left out brings everything");
});

test("each grouping holds every entry once, in one sub-group of its group", () => {
  for (const data of SHOWN.map((s) => linkUp(onlyRank(file, s.id)))) for (const { id } of GROUPINGS) {
    const groups = groupsFor(data, id), ids = (g: { entries: { id: string }[] }[]): string[] => g.flatMap((x) => x.entries.map((e) => e.id)).sort();
    const all = data.entries.map((e) => e.id).sort();
    assert.deepEqual(ids(groups), all, id);
    assert.deepEqual(ids(groups.flatMap((g) => g.sub)), all, id);
  }
});

test("an entry with no quantity still has a group", () => {
  const bare = { ...data, entries: data.entries.map((e, i) => (i ? e : { ...e, quantities: [] })) };
  assert.equal(groupsFor(bare, "quantity").reduce((n, g) => n + g.entries.length, 0), data.entries.length);
});

test("the Atlas gives every card its own place inside its group, wide or narrow", () => {
  for (const { id } of GROUPINGS) for (const [w, h] of [[1200, 560], [390, 480]]) {
    const world = buildWorld(groupsFor(data, id), w, h), cards = Object.entries(world.cards);
    assert.equal(cards.length, data.entries.length);
    cards.forEach(([a, r], i) => {
      const g = world.regions[world.regionOf[a]];
      assert.ok(r.x >= g.x && r.y >= g.y && r.x + r.w <= g.x + g.w && r.y + r.h <= g.y + g.h, `${a} outside ${g.group.name}`);
      for (const [b, o] of cards.slice(i + 1)) assert.ok(r.x + r.w <= o.x || o.x + o.w <= r.x || r.y + r.h <= o.y || o.y + o.h <= r.y, `${a} on ${b}`);
    });
  }
});

test("the layered layout keeps boxes apart and draws every link downwards", () => {
  const nodes = data.entries.map((e) => ({ id: e.id, layer: e.depth, w: 190, h: 90 })), links = data.entries.flatMap((e) => e.from.map((from) => ({ from, to: e.id })));
  const r = layered(nodes, links);
  assert.equal(r.paths.length, links.length);
  for (const l of links) assert.ok(r.pos[l.from].y + 90 < r.pos[l.to].y);
  for (const a of nodes) for (const b of nodes) if (a.id < b.id && a.layer === b.layer) assert.ok(Math.abs(r.pos[a.id].x - r.pos[b.id].x) >= 190, `${a.id} on ${b.id}`);
});

test("a turn of the wheel towards a hidden edge of the map scrolls the page first, and no further than that edge", () => {
  // A 700 px window with the frame's top at 393 and the map's foot at 962: 262 px are hidden, and 8 px more leave a margin.
  assert.equal(pageFirst(40, 393, 962, 700), 40);
  assert.equal(pageFirst(400, 393, 962, 700), 270);
  assert.equal(pageFirst(-40, 393, 962, 700), 0, "the top shows, so a turn up zooms");
  assert.equal(pageFirst(40, 123, 692, 700), 0, "all of it shows, so a turn down zooms");
  assert.equal(pageFirst(-400, -50, 519, 700), -58);
  assert.equal(pageFirst(40, 0, 688, 700), 0, "the map fills the window");
  assert.equal(pageFirst(-40, 0, 688, 700), 0, "the map fills the window");
});
