import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutSheet, PAPERS, mmToPx } from "./layout.ts";

const paper = (id: string) => PAPERS.find((p) => p.id === id)!;

test("4 x 6 in with 35 x 45 mm photos, 2 mm gap, 3 mm margin", () => {
  const s = layoutSheet(paper("4x6in"), { w: 35, h: 45 }, 2, 3);
  // Portrait: floor((101.6-6+2)/37)=2 cols x floor((152.4-6+2)/47)=3 rows = 6; landscape: 4 x 2 = 8, so landscape.
  assert.equal(s.cols * s.rows, 8);
  assert.equal(s.wMm, 152.4);
  assert.equal(s.spots.length, 8);
  assert.ok(Math.abs(s.spots[0].x - (152.4 - 146) / 2) < 1e-9);
});

test("turns the paper when that fits more", () => {
  const s = layoutSheet(paper("4x6in"), { w: 51, h: 51 }, 2, 3);
  assert.equal(s.cols * s.rows, 2);                 // 1 x 2 portrait, 2 x 1 landscape
  const t = layoutSheet({ id: "x", label: "x", wMm: 100, hMm: 60 }, { w: 35, h: 45 }, 2, 0);
  assert.equal(t.cols * t.rows, 2);
  assert.equal(t.wMm, 100);
});

test("limit and nothing-fits cases", () => {
  assert.equal(layoutSheet(paper("a4"), { w: 35, h: 45 }, 2, 3, 4).spots.length, 4);
  assert.equal(layoutSheet(paper("3.5x5in"), { w: 200, h: 200 }, 2, 3).spots.length, 0);
});

test("millimetres to pixels", () => {
  assert.equal(mmToPx(35, 300), 413);
  assert.equal(mmToPx(25.4, 600), 600);
});
