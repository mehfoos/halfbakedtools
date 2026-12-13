// Tests of perspective, draw and frame arithmetic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keystoneQuad, squareToQuad, mapPoint, warp } from "./warp.ts";
import { pixelate, blurRgba, areaPx } from "./marks.ts";
import { framePad } from "./frame.ts";

test("perspective: no correction maps every point to itself", () => {
  const m = squareToQuad(keystoneQuad(0, 0));
  for (const [u, v] of [[0, 0], [0.3, 0.8], [1, 1]]) { const [x, y] = mapPoint(m, u, v); assert.ok(Math.abs(x - u) < 1e-12 && Math.abs(y - v) < 1e-12); }
  const px = Uint8ClampedArray.from({ length: 4 * 4 * 4 }, (_, i) => (i * 37) % 256);
  assert.deepEqual(warp(px, 4, 4, 0, 0), px);
});

test("perspective: the square's corners land on the quadrilateral's corners", () => {
  for (const [v, h] of [[100, 0], [-60, 40], [30, -100]]) {
    const q = keystoneQuad(v, h), m = squareToQuad(q);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, w], i) => {
      const [x, y] = mapPoint(m, u, w);
      assert.ok(Math.abs(x - q[i][0]) < 1e-9 && Math.abs(y - q[i][1]) < 1e-9, `${v},${h} corner ${i}: ${x},${y} vs ${q[i]}`);
    });
    assert.ok(q.flat().every((c) => c >= 0 && c <= 1), "source stays inside the picture");
  }
  assert.deepEqual(keystoneQuad(100, 0), [[0.15, 0], [0.85, 0], [1, 1], [0, 1]]);
});

test("pixelate averages each block; blur keeps a flat area flat", () => {
  const d = Uint8ClampedArray.from([0, 0, 0, 255, 100, 100, 100, 255, 200, 200, 200, 255, 50, 50, 50, 255]);
  assert.deepEqual([...pixelate(d, 2, 2, 2).slice(0, 4)], [88, 88, 88, 255]);
  const flat = new Uint8ClampedArray(64).fill(77);
  assert.deepEqual(blurRgba(flat, 4, 4, 2), flat);
});

test("area of a two-point mark, either way round", () => {
  assert.deepEqual(areaPx({ kind: "redact", points: [[0.5, 0.6], [0.1, 0.2]], colour: "#000", width: 0.01 }, 100, 50), { x: 10, y: 10, w: 40, h: 20 });
});

test("frame: even space, then a chosen shape", () => {
  assert.deepEqual(framePad(400, 300, { space: 10, fill: "colour", colour: "#fff", ratio: 0 }), { left: 30, right: 30, top: 30, bottom: 30, w: 460, h: 360 });
  const sq = framePad(400, 300, { space: 0, fill: "blur", colour: "#fff", ratio: 1 });
  assert.equal(sq.w, sq.h); assert.equal(sq.top + sq.bottom, 100);
  const tall = framePad(400, 300, { space: 0, fill: "colour", colour: "#fff", ratio: 4 / 5 });
  assert.equal(tall.w, 400); assert.equal(tall.h, 500);
});

import { neutralise, tone, NO_ADJUST } from "./adjust.ts";
import { FILTERS, applyFilter, sepiaLut } from "./filters.ts";
import { lutLookup } from "./look.ts";

test("white balance pick: the picked colour comes out grey", () => {
  for (const c of [[0.8, 0.7, 0.55], [0.5, 0.55, 0.7], [0.6, 0.5, 0.6]] as [number, number, number][]) {
    const n = neutralise(...c), [r, g, b] = tone(c, { ...NO_ADJUST, ...n });
    assert.ok(Math.abs(r - b) < 0.01 && Math.abs(g - r) < 0.01, `${c} -> ${r},${g},${b} with ${JSON.stringify(n)}`);
  }
  assert.deepEqual(neutralise(0.5, 0.5, 0.5), { warmth: 0, tint: 0 });
});

test("filters: ids unique; Original changes nothing; sepia keeps black dark and white light", () => {
  assert.equal(new Set(FILTERS.map((f) => f.id)).size, FILTERS.length);
  const o = applyFilter(FILTERS[0]);
  assert.ok(Object.values(o.adj).every((v) => v === 0) && o.look.bw === null && o.look.lut === null);
  const s = sepiaLut();
  assert.ok(lutLookup(s, 0, 0, 0)[0] < 0.1 && lutLookup(s, 1, 1, 1)[0] > 0.95 && lutLookup(s, 1, 1, 1)[2] < 0.75);
});
