import { test } from "node:test";
import assert from "node:assert/strict";
import { fitToSize, meshTolerance } from "./fit.ts";

const sizeAt = (t: number) => Math.round(1000 * (1 - 0.9 * t));   // falls from 1000 to 100

test("cad-tools: size target keeps the mildest setting that fits", async () => {
  const r = await fitToSize(500, async (t) => ({ size: sizeAt(t), t }));
  assert.ok(r.best && r.best.size <= 500 && r.best.size > 480, `got ${r.best?.size}`);
  assert.ok(r.tries <= 8);
});

test("cad-tools: size target reports the smallest file when nothing fits, and stops at once when the mildest fits", async () => {
  const none = await fitToSize(50, async (t) => ({ size: sizeAt(t) }));
  assert.equal(none.best, null); assert.equal(none.smallest.size, 100); assert.equal(none.tries, 2);
  const easy = await fitToSize(5000, async (t) => ({ size: sizeAt(t) }));
  assert.equal(easy.bestT, 0); assert.equal(easy.tries, 1);
});

test("cad-tools: mesh tolerance runs from 0.2% to 20%", () => {
  assert.equal(meshTolerance(0), 0.002); assert.ok(Math.abs(meshTolerance(1) - 0.2) < 1e-12);
});
