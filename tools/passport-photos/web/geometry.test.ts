import { test } from "node:test";
import assert from "node:assert/strict";
import { autoPlace, headMmAt, headPx, frameInside, frameCorners, crownFromMask, type Face } from "./geometry.ts";

const level: Face = { eyeL: { x: 400, y: 500 }, eyeR: { x: 600, y: 500 }, chin: { x: 500, y: 800 }, crown: { x: 500, y: 200 } };

test("level face: head centred, scale from head height", () => {
  const p = autoPlace(level, { w: 35, h: 45 }, 31.5)!;
  assert.equal(p.angle, 0);
  assert.equal(p.cx, 500);
  assert.equal(p.cy, 500);                       // midway between crown (200) and chin (800)
  assert.ok(Math.abs(p.pxPerMm - 600 / 31.5) < 1e-9);
  assert.ok(Math.abs(headMmAt(level, p)! - 31.5) < 1e-9);
});

test("tilted face: head height is measured square to the eye line", () => {
  const a = Math.PI / 12, c = Math.cos(a), s = Math.sin(a), o = { x: 500, y: 500 };
  const r = (x: number, y: number) => ({ x: o.x + (x - o.x) * c - (y - o.y) * s, y: o.y + (x - o.x) * s + (y - o.y) * c });
  const f: Face = { eyeL: r(400, 500), eyeR: r(600, 500), chin: r(500, 800), crown: r(500, 200) };
  assert.ok(Math.abs(headPx(f)! - 600) < 1e-9);
  const p = autoPlace(f, { w: 35, h: 45 }, 30)!;
  assert.ok(Math.abs(p.angle - a) < 1e-9);
  assert.ok(Math.abs(p.cx - 500) < 1e-9 && Math.abs(p.cy - 500) < 1e-9);
  assert.equal(autoPlace(f, { w: 35, h: 45 }, 30, false)!.angle, 0);
});

test("no crown, or a head taller than the frame: no automatic place", () => {
  assert.equal(autoPlace({ ...level, crown: null }, { w: 35, h: 45 }, 30), null);
  assert.equal(autoPlace(level, { w: 35, h: 45 }, 45), null);
});

test("frame corners and whether the frame stays on the picture", () => {
  const p = { cx: 500, cy: 500, angle: 0, pxPerMm: 10 };
  assert.deepEqual(frameCorners(p, { w: 35, h: 45 })[0], { x: 325, y: 275 });
  assert.equal(frameInside(p, { w: 35, h: 45 }, 1000, 1000), true);
  assert.equal(frameInside(p, { w: 35, h: 45 }, 1000, 720), false);
});

test("crown from a mask: highest point of the outline above the eyes", () => {
  const w = 1000, h = 1000, m = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x - 500) ** 2 / 200 ** 2 + (y - 500) ** 2 / 300 ** 2 <= 1) m[y * w + x] = 1;
  const c = crownFromMask(m, w, h, { ...level, crown: null })!;
  assert.ok(Math.abs(c.y - 200) <= 1, `crown at ${c.y}`);
  // Outline reaching the top edge: the top of the head is cut off, so it can't be known.
  m.fill(1);
  assert.equal(crownFromMask(m, w, h, { ...level, crown: null }), null);
});

test("flags", async () => {
  const { flag, PRESETS } = await import("./presets.ts");
  assert.equal(flag("GB"), "\u{1F1EC}\u{1F1E7}");
  assert.equal(flag(""), "");
  for (const p of PRESETS) assert.match(p.cc, /^[A-Z]{2}$/, p.id);
});
