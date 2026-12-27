import { test } from "node:test";
import assert from "node:assert/strict";
import { LISTS, inList, nameOf, wishesFor } from "./data.ts";
import { rank, type Levels } from "./rank.ts";
import { DEFAULT_COMPARE, MAX_COMPARE, emptyState, read, write } from "./state.ts";

const ids = (items: { material: string }[]) => items.map((r) => r.material);

test("the worked example on the methods page", () => {
  const r = rank("box", { microwave: 3, freezer: 2, hot: 2 });
  assert.deepEqual(r.ranked.map((x) => [x.material, x.points]), [["glass", 5], ["glazed-ceramic", 3], ["polypropylene", 2]]);
  assert.deepEqual(ids(r.unplaced), ["silicone"]);
  assert.deepEqual(ids(r.ruledOut), ["aluminium", "stainless", "enamel", "melamine"]);
});

test("nothing chosen gives no order", () => {
  assert.deepEqual(rank("pan", {}), { ranked: [], unplaced: [], ruledOut: [] });
  assert.deepEqual(rank("pan", { nonstick: 0 }), { ranked: [], unplaced: [], ruledOut: [] });
});

test("no data on what gets into food blocks a place from Important up, but not for Nice to have", () => {
  assert.ok(ids(rank("pan", { acid: 2, induction: 3 }).unplaced).includes("carbon-steel"));
  assert.ok(ids(rank("pan", { acid: 1, induction: 3 }).ranked).includes("carbon-steel"));
});

test("every material is in exactly one group, and ties share a place in alphabetical order", () => {
  for (const { id: list } of LISTS) for (const w of wishesFor(list)) for (const level of [1, 2, 3] as const) {
    const r = rank(list, { [w.id]: level } as Levels);
    assert.deepEqual([...ids(r.ranked), ...ids(r.unplaced), ...ids(r.ruledOut)].sort(), [...inList(list)].sort());
    r.ranked.forEach((x, i) => {
      const before = r.ranked[i - 1];
      if (before && before.points === x.points) {
        assert.equal(x.place, before.place);
        assert.ok(x.joint && before.joint && nameOf(before.material).localeCompare(nameOf(x.material)) < 0);
      } else assert.equal(x.place, i + 1);
    });
  }
});

test("a wish from the other list is ignored", () => {
  assert.deepEqual(rank("pan", { microwave: 3 }), { ranked: [], unplaced: [], ruledOut: [] });
});

test("the address keeps every choice, and a bad one falls back to the defaults", () => {
  for (const q of ["", "?nonstick=2&acid=3", "?list=box&tab=compare&microwave=3&materials=glass,silicone", "?tab=food&touch=hot,worn"]) assert.equal(write(read(q)), q);
  assert.deepEqual(read("?list=x&tab=y&nonstick=9&materials=gold&acid=1.5"), emptyState());
  assert.equal(read("?materials=" + inList("pan").join()).compare.pan.length, MAX_COMPARE);
  assert.deepEqual(read("?list=box&materials=ptfe").compare.box, DEFAULT_COMPARE.box);
  assert.deepEqual(read("?touch=").touch, []);
});
