// Tests of the step-2 colour and tone tools (web/look.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { curveTable, bandWeight, rgbToHsl, hslToRgb, parseCube, lutLookup, applyLook, blurPlane, BW_WEIGHTS, BANDS, NO_LOOK, type Look } from "./look.ts";

const L = (p: Partial<Look>): Look => ({ ...NO_LOOK, ...p });
const px = (...c: number[][]) => Uint8ClampedArray.from(c.flatMap((x) => [...x, 255]));

test("curve: a straight line changes nothing; points are passed through; no overshoot", () => {
  const id = curveTable([[0, 0], [1, 1]]);
  for (let i = 0; i < 256; i++) assert.equal(id[i], i);
  const t = curveTable([[0, 0], [0.5, 0.7], [1, 1]]);
  assert.equal(t[0], 0); assert.equal(t[255], 255); assert.ok(Math.abs(t[128] - 0.7 * 255) <= 2);
  const s = curveTable([[0, 0], [0.25, 0.1], [0.75, 0.9], [1, 1]]);
  for (let i = 1; i < 256; i++) assert.ok(s[i] >= s[i - 1], `curve goes down at ${i}`);
});

test("colour bands: weights are 1 at a band's centre and add up to 1 between bands", () => {
  assert.equal(bandWeight(120, "green"), 1);
  for (const h of [10, 45, 90, 150, 200, 255, 290, 330, 359]) {
    const sum = BANDS.reduce((s, b) => s + bandWeight(h, b), 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, `hue ${h}: ${sum}`);
  }
});

test("HSL round trip", () => {
  for (const c of [[0.9, 0.2, 0.1], [0.1, 0.5, 0.9], [0.3, 0.3, 0.3], [1, 1, 0]] as [number, number, number][]) {
    const back = hslToRgb(...rgbToHsl(...c));
    back.forEach((v, i) => assert.ok(Math.abs(v - c[i]) < 1e-9));
  }
});

test("colour bands: desaturating blue leaves red alone and greys stay grey", () => {
  const out = applyLook(px([20, 40, 230], [230, 30, 20], [128, 128, 128]), 3, 1, L({ hsl: { blue: { h: 0, s: -100, l: 0 } } }));
  // Hue 234° is 0.9 blue and 0.1 aqua, so 90% of its saturation goes.
  assert.ok(out[2] - out[0] < 0.15 * 210, `blue still strong: ${out.slice(0, 3)}`);
  assert.deepEqual([...out.slice(4, 7)], [230, 30, 20]);
  assert.deepEqual([...out.slice(8, 11)], [128, 128, 128]);
});

test("black and white: weights add up to 1, and a red filter lightens red", () => {
  for (const w of Object.values(BW_WEIGHTS)) assert.ok(Math.abs(w[0] + w[1] + w[2] - 1) < 1e-9);
  const n = applyLook(px([200, 30, 30]), 1, 1, L({ bw: "neutral" })), r = applyLook(px([200, 30, 30]), 1, 1, L({ bw: "red" }));
  assert.equal(n[0], n[1]); assert.ok(r[0] > n[0]);
});

const identityCube = (n: number) => {
  const lines = [`TITLE "id"`, `LUT_3D_SIZE ${n}`];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) lines.push(`${r / (n - 1)} ${g / (n - 1)} ${b / (n - 1)}`);
  return lines.join("\n");
};

test("LUT: an identity table changes nothing; an inverting one inverts", () => {
  const id = parseCube(identityCube(5));
  const v = lutLookup(id, 0.3, 0.6, 0.85);
  [0.3, 0.6, 0.85].forEach((x, i) => assert.ok(Math.abs(v[i] - x) < 1e-6));
  const inv = parseCube(identityCube(2).replace(/^(\d\S*) (\S+) (\S+)$/gm, (_, r, g, b) => `${1 - r} ${1 - g} ${1 - b}`));
  const out = applyLook(px([255, 0, 100]), 1, 1, L({ lut: inv, lutStrength: 100 }));
  assert.deepEqual([...out.slice(0, 3)], [0, 255, 155]);
  const half = applyLook(px([255, 0, 100]), 1, 1, L({ lut: inv, lutStrength: 50 }));
  assert.ok(Math.abs(half[0] - 127.5) <= 1);
});

test("LUT: domain scales the input, values are kept as written, lookup is tetrahedral (Cube spec 5.6, 7.2, 8)", () => {
  const wide = parseCube(`DOMAIN_MIN 0 0 0\nDOMAIN_MAX 2 2 2\n${identityCube(3)}`);
  assert.ok(Math.abs(lutLookup(wide, 1, 1, 1)[0] - 0.5) < 1e-6);   // input 1 is the middle of 0-2: the middle entry
  const big = parseCube(identityCube(2).replace(/^1 1 1$/m, "1.5 1.5 1.5"));
  assert.ok(Math.abs(lutLookup(big, 1, 1, 1)[0] - 1.5) < 1e-6);
  // output = red x green on a 2 x 2 x 2 table: trilinear would give 0.25 at (0.5, 0.5, 0), tetrahedral gives 0.5
  const lines = ["LUT_3D_SIZE 2"];
  for (let b = 0; b < 2; b++) for (let g = 0; g < 2; g++) for (let r = 0; r < 2; r++) lines.push(`${r * g} 0 0`);
  assert.ok(Math.abs(lutLookup(parseCube(lines.join("\n")), 0.5, 0.5, 0)[0] - 0.5) < 1e-6);
});

test("LUT: bad files are refused with a reason", () => {
  assert.throws(() => parseCube(`DOMAIN_MIN 1 0 0\nDOMAIN_MAX 1 1 1\n${identityCube(2)}`), /DOMAIN_MIN/);
  assert.throws(() => parseCube("LUT_1D_SIZE 4\n0 0 0"), /1D/);
  assert.throws(() => parseCube("LUT_3D_SIZE 2\n0 0 0"), /Expected 8/);
  assert.throws(() => parseCube("0 0 0"), /LUT_3D_SIZE/);
});

test("blur keeps a flat plane flat and the average the same", () => {
  const flat = new Float32Array(50).fill(0.4);
  assert.ok(blurPlane(flat, 10, 5, 3).every((v) => Math.abs(v - 0.4) < 1e-6));
});

test("structure, dehaze, glow and grain leave a flat grey picture's average about the same, or as described", () => {
  const grey = new Uint8ClampedArray(20 * 20 * 4).fill(128);
  const s = applyLook(grey, 20, 20, L({ structure: 100 }));
  assert.ok(s.every((v, i) => i % 4 === 3 || v === 128), "structure has nothing to bring out in a flat picture");
  const d = applyLook(grey, 20, 20, L({ dehaze: 100 }));
  assert.ok(d[0] < 128, "dehaze darkens a flat grey (it reads as haze)");
  const light = new Uint8ClampedArray(20 * 20 * 4).fill(200);
  const g = applyLook(light, 20, 20, L({ glow: 100 }));
  assert.ok(g[0] > 200, "glow lightens light areas");
  assert.deepEqual(applyLook(new Uint8ClampedArray(16).fill(100), 2, 2, L({ glow: 100 })), new Uint8ClampedArray(16).fill(100), "and leaves dark ones");
  const n = applyLook(grey, 20, 20, L({ grain: 100 }));
  const mean = n.reduce((a, v, i) => (i % 4 === 3 ? a : a + v), 0) / (20 * 20 * 3);
  assert.ok(Math.abs(mean - 128) < 3 && n.some((v, i) => i % 4 !== 3 && v !== 128));
  assert.deepEqual(applyLook(grey, 20, 20, L({ grain: 100 })), n, "grain is the same each time");
});
