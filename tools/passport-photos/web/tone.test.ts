import { test } from "node:test";
import assert from "node:assert/strict";
import { applyTone, replaceBackground, softenMask, hardenMask, hexToRgb, NO_TONE } from "./tone.ts";

test("no tone change leaves pixels alone", () => {
  const px = new Uint8ClampedArray([10, 200, 30, 255]);
  applyTone(px, NO_TONE);
  assert.deepEqual([...px], [10, 200, 30, 255]);
});

test("brightness, contrast, saturation", () => {
  const px = new Uint8ClampedArray([100, 100, 100, 255]);
  applyTone(px, { brightness: 100, contrast: 0, saturation: 0 });
  assert.deepEqual([...px], [164, 164, 164, 255]);          // 100 + 63.75, rounded by the clamped array
  const q = new Uint8ClampedArray([200, 100, 0, 255]);
  applyTone(q, { brightness: 0, contrast: 0, saturation: -100 });
  assert.equal(q[0], q[1]); assert.equal(q[1], q[2]);        // fully grey
  const r = new Uint8ClampedArray([255, 0, 128, 255]);
  applyTone(r, { brightness: 0, contrast: -100, saturation: 0 });
  assert.deepEqual([...r].slice(0, 3), [128, 128, 128]);
});

test("background replacement mixes by the mask", () => {
  const px = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255]);
  replaceBackground(px, new Float32Array([1, 0, 0.5]), [255, 255, 255]);
  assert.deepEqual([...px], [0, 0, 0, 255, 255, 255, 255, 255, 128, 128, 128, 255]);
});

test("soften mask and colours", () => {
  const m = new Float32Array([0, 0, 1, 0, 0]);
  softenMask(m, 5, 1, 1);
  assert.ok(Math.abs(m[1] - 1 / 3) < 1e-6 && Math.abs(m[2] - 1 / 3) < 1e-6 && m[0] === 0);
  assert.deepEqual(hexToRgb("#F5F5DC"), [245, 245, 220]);
  assert.throws(() => hexToRgb("red"));
});

test("harden mask", () => {
  const m = new Float32Array([0.2, 0.3, 0.5, 0.7, 0.9]);
  hardenMask(m, 0.3, 0.7);
  assert.deepEqual([...m].map((x) => Math.round(x * 1e6) / 1e6), [0, 0, 0.5, 1, 1]);
});
