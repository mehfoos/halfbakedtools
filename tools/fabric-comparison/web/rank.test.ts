import { test } from "node:test";
import assert from "node:assert/strict";
import { rank } from "./rank.ts";
import { emptyState, read, write } from "./state.ts";

const names = (list: { fibre: string }[]) => list.map((r) => r.fibre);

test("nothing chosen gives nothing", () => {
  assert.deepEqual(rank({}), { ranked: [], unplaced: [], ruledOut: [] });
  assert.deepEqual(rank({ skin: 0 }), { ranked: [], unplaced: [], ruledOut: [] });
});

test("the worked example on the methods page", () => {
  const r = rank({ skin: 1, odour: 2, washing: 3 });
  assert.deepEqual(names(r.ranked), ["cotton", "linen", "acrylic", "nylon", "polyester", "lyocell"]);
  assert.deepEqual(r.ranked.map((x) => [x.points, x.place, x.joint]), [[7, 1, true], [7, 1, true], [3, 3, false], [1, 4, true], [1, 4, true], [1, 4, true]]);
  assert.deepEqual(names(r.ruledOut), ["wool", "silk", "viscose"]);
  assert.deepEqual(names(r.unplaced), []);
});

test("a must-have with no data can't be placed, and one rated poor is ruled out", () => {
  const r = rank({ odour: 3 });
  assert.deepEqual(names(r.ranked), ["wool", "cotton", "viscose"]);
  assert.deepEqual(names(r.ruledOut), ["polyester", "nylon"]);
  assert.deepEqual(names(r.unplaced), ["linen", "silk", "lyocell", "acrylic"]);
});

test("less than half of the weight known can't be placed; exactly half can", () => {
  assert.ok(names(rank({ odour: 2, plastic: 1 }).unplaced).includes("linen"));
  assert.ok(names(rank({ odour: 1, plastic: 1 }).ranked).includes("linen"));
});

test("missing data never adds or removes points", () => {
  const r = rank({ odour: 1, plastic: 2 });
  const linen = r.ranked.find((x) => x.fibre === "linen")!;
  assert.deepEqual([linen.points, linen.known], [4, 2]);
});

test("a measured figure separates equal points, if every fibre in the tie has one and the gap is big enough", () => {
  const places = (l: Parameters<typeof rank>[0]) => Object.fromEntries(rank(l).ranked.map((r) => [r.fibre, r.place]));
  const water = places({ waterproof: 2 });
  assert.deepEqual([water.polyester, water.acrylic, water.nylon, water.wool], [1, 2, 2, 4]);
  // Cotton has a figure for water but linen, silk, viscose and lyocell don't, so those five still tie.
  assert.deepEqual([water.cotton, water.linen, water.silk, water.viscose, water.lyocell], [5, 5, 5, 5, 5]);
  const crease = places({ wrinkling: 1 });
  assert.ok(crease.cotton === crease.viscose && crease.cotton === crease.linen);
});

test("equal points share a place unless a figure separates them", () => {
  const r = rank({ skin: 1, plastic: 1, fire: 1 });
  for (const x of r.ranked) assert.equal(x.place, 1 + r.ranked.filter((y) => y.points > x.points).length);
  assert.ok(r.ranked.every((x, i, a) => !i || a[i - 1].points > x.points || (a[i - 1].points === x.points && a[i - 1].known >= x.known)));
});

test("choices survive the address, and nonsense is ignored", () => {
  assert.equal(write(emptyState()), "");
  const s = { tab: "compare" as const, levels: { skin: 3 as const, animal: 1 as const }, compare: ["linen" as const, "silk" as const] };
  assert.deepEqual(read(write(s)), s);
  assert.deepEqual(read("?skin=9&bogus=1&tab=x&fibres=tin"), emptyState());
  assert.equal(read("?fibres=cotton,linen,wool,silk").compare.length, 3);
});
