// Checks where the reference pop-up is placed: near the citation, inside the window, above only when it must be.
import { test } from "node:test";
import assert from "node:assert/strict";
import { place } from "./ref-popup.ts";

const view = { width: 1000, height: 800 };
const pop = { width: 400, height: 200 };

test("goes under the citation, centred on it, when there is room", () => {
  const p = place({ left: 500, top: 100, width: 20, height: 16 }, pop, view);
  assert.deepEqual(p, { left: 310, top: 122, above: false });
});

test("stays inside the window at the left and right edges", () => {
  assert.equal(place({ left: 2, top: 100, width: 20, height: 16 }, pop, view).left, 8);
  assert.equal(place({ left: 980, top: 100, width: 20, height: 16 }, pop, view).left, 592);
});

test("goes above the citation when it doesn't fit below and fits above", () => {
  const p = place({ left: 500, top: 700, width: 20, height: 16 }, pop, view);
  assert.deepEqual(p, { left: 310, top: 494, above: true });
});

test("stays below when it fits neither below nor above, so the page can scroll to it", () => {
  const p = place({ left: 500, top: 150, width: 20, height: 16 }, { width: 400, height: 700 }, view);
  assert.equal(p.above, false);
  assert.equal(p.top, 172);
});

test("on a phone, a pop-up as wide as the window starts at the margin", () => {
  const p = place({ left: 300, top: 100, width: 20, height: 16 }, { width: 359, height: 200 }, { width: 375, height: 667 });
  assert.equal(p.left, 8);
  // Wider than the window (should not happen with the page's styles): still starts at the margin, never off-screen left.
  assert.equal(place({ left: 300, top: 100, width: 20, height: 16 }, { width: 500, height: 200 }, { width: 375, height: 667 }).left, 8);
});
