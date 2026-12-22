import { test } from "node:test";
import assert from "node:assert/strict";
import { falloff, maskOf, applyLocalAdjust, heal, lensMask, applyLens, motionBlur, blendSource, NO_LENS, NO_BLEND, type Brush, type Point } from "./local.ts";
import { applyAdjust, NO_ADJUST } from "./adjust.ts";

const flat = (w: number, h: number, rgb: [number, number, number]) => {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set([...rgb, 255], i * 4);
  return d;
};
const at = (d: Uint8ClampedArray, w: number, x: number, y: number) => [...d.slice((y * w + x) * 4, (y * w + x) * 4 + 3)];

test("falloff is 1 at the centre, 0 at the edge and beyond", () => {
  assert.equal(falloff(0), 1); assert.equal(falloff(1), 0); assert.equal(falloff(2), 0);
  assert.ok(Math.abs(falloff(0.5) - 0.5625) < 1e-9);
});

test("a point adjustment brightens only near its centre", () => {
  const w = 40, h = 40, src = flat(w, h, [100, 100, 100]);
  const out = applyLocalAdjust(src, w, h, { kind: "point", x: 0.5, y: 0.5, r: 0.25, adj: { brightness: 60 } });
  assert.ok(at(out, w, 20, 20)[0] > 130);
  assert.deepEqual(at(out, w, 2, 2), [100, 100, 100]);
});

test("a brush stroke covers its whole path, without gaps", () => {
  const w = 100, h = 20, m = maskOf({ kind: "brush", points: [[0.05, 0.5], [0.95, 0.5]], r: 0.2, adj: {} }, w, h);
  for (let x = 5; x < 95; x++) assert.ok(m[10 * w + x] > 0.9, `x=${x}`);
  assert.equal(m[0], 0);
});

test("healing replaces a dark spot with the surrounding colour", () => {
  const w = 80, h = 80, src = flat(w, h, [200, 180, 160]);
  for (let y = 37; y < 43; y++) for (let x = 37; x < 43; x++) src.set([0, 0, 0], (y * w + x) * 4);
  const out = heal(src, w, h, { kind: "heal", x: 0.5, y: 0.5, r: 0.06 });
  assert.deepEqual(at(out, w, 40, 40), [200, 180, 160]);
  assert.deepEqual(at(out, w, 5, 5), [200, 180, 160]);
});

test("healing changes nothing when no patch fits inside the picture", () => {
  const w = 10, h = 10, src = flat(w, h, [9, 9, 9]);
  assert.deepEqual([...heal(src, w, h, { kind: "heal", x: 0.5, y: 0.5, r: 0.4 })], [...src]);
});

test("background blur: sharp inside the circle, fully blurred outside, smooth between", () => {
  const b = { ...NO_LENS, shape: "circle" as const, r: 0.2, feather: 0.1 }, w = 100, h = 100, m = lensMask(b, w, h);
  assert.equal(m[50 * w + 50], 0); assert.equal(m[0], 1);
  assert.ok(m[50 * w + 75] > 0 && m[50 * w + 75] < 1);
  const band = lensMask({ ...b, shape: "band", angle: 0 }, w, h);
  assert.equal(band[50 * w + 0], 0); assert.equal(band[0], 1);   // sharp along the horizontal centre line
});

test("background blur keeps a flat picture flat and leaves 'none' untouched", () => {
  const w = 30, h = 30, src = flat(w, h, [50, 120, 200]);
  assert.deepEqual(at(applyLens(src, w, h, { ...NO_LENS, shape: "circle" }), w, 0, 0), [50, 120, 200]);
  assert.equal(applyLens(src, w, h, NO_LENS), src);
});

test("motion blur spreads a dot along its direction only", () => {
  const w = 21, h = 21, src = flat(w, h, [0, 0, 0]);
  src.set([255, 255, 255], (10 * w + 10) * 4);
  const out = motionBlur(src, w, h, 9, 0);
  assert.ok(at(out, w, 14, 10)[0] > 0 && at(out, w, 6, 10)[0] > 0);
  assert.deepEqual(at(out, w, 10, 13), [0, 0, 0]);
  assert.equal(at(out, w, 10, 10)[0], Math.floor(255 / 9));
});

test("motion blur over the whole picture keeps a flat picture flat", () => {
  const w = 20, h = 20, src = flat(w, h, [10, 20, 30]);
  assert.deepEqual(at(applyLens(src, w, h, { ...NO_LENS, shape: "all", type: "motion", dir: 45 }), w, 3, 3), [10, 20, 30]);
});

test("double exposure placement covers the picture and stays inside the second picture", () => {
  const r = blendSource(200, 100, 100, 100, NO_BLEND);   // wide second picture over a square: its middle square
  assert.deepEqual(r, { x: 50, y: 0, w: 100, h: 100 });
  const z = blendSource(200, 100, 100, 100, { ...NO_BLEND, scale: 200, x: 1, y: 1 });
  assert.deepEqual(z, { x: 150, y: 50, w: 50, h: 50 });
});

test("strokes and points: working out only the pixels under the mask gives the same as adjusting the whole picture", () => {
  const w = 61, h = 47, src = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < src.length; i++) src[i] = (i * 7919 + (i >> 3) * 31) % 256;
  const adj = { brightness: 40, contrast: -20, saturation: 55, warmth: 30, shadows: 25 };
  const cases = [
    { kind: "point", x: 0.02, y: 0.97, r: 0.4, adj }, { kind: "point", x: 0.5, y: 0.5, r: 3, adj },
    { kind: "brush", points: [[0.1, 0.2], [0.9, 0.75], [1, 0]], r: 0.08, adj },
  ] as (Brush | Point)[];
  for (const l of cases) {
    const all = applyAdjust(src, w, h, { ...NO_ADJUST, ...adj }), m = maskOf(l, w, h), want = new Uint8ClampedArray(src);
    for (let p = 0; p < m.length; p++) if (m[p]) for (let c = 0; c < 3; c++) want[p * 4 + c] = src[p * 4 + c] + (all[p * 4 + c] - src[p * 4 + c]) * m[p];
    assert.deepEqual(applyLocalAdjust(src, w, h, l), want);
  }
});
