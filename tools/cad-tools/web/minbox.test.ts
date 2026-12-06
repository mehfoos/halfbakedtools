// Checks the smallest-rotated-box search on point clouds whose smallest box is known.
import { test } from "node:test";
import assert from "node:assert/strict";
import { smallestBox } from "./minbox.ts";

// A rotation from three angles (radians), as a function on points.
function turner(a: number, b: number, c: number) {
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  const R = [[ca * cb, ca * sb * sc - sa * cc, ca * sb * cc + sa * sc], [sa * cb, sa * sb * sc + ca * cc, sa * sb * cc - ca * sc], [-sb, cb * sc, cb * cc]];
  return (p: number[]) => R.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test("cad-tools minbox: finds a turned box's own sizes", () => {
  const t = turner(0.7, 0.4, 1.1), pts: number[] = [];
  for (const x of [0, 100]) for (const y of [0, 60]) for (const z of [0, 10]) pts.push(...t([x, y, z]));
  for (let i = 0; i < 500; i++) pts.push(...t([rnd() * 100, rnd() * 60, rnd() * 10]));
  const r = smallestBox(pts)!;
  [100, 60, 10].forEach((s, i) => assert.ok(Math.abs(r.size[i] - s) < 1e-6, `${r.size[i]} is not ${s}`));
  const [a, b, c] = r.axes; // right-handed, unit
  assert.ok(Math.abs(a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) - 1) < 1e-9);
});

test("cad-tools minbox: a turned cylinder gets a box around its own axis", () => {
  const t = turner(0.3, 1.0, -0.5), pts: number[] = [];
  for (let i = 0; i < 360; i++) { const q = (i * Math.PI) / 180; for (const z of [0, 50]) pts.push(...t([10 * Math.cos(q), 10 * Math.sin(q), z])); }
  const r = smallestBox(pts)!;
  assert.ok(Math.abs(r.size[0] - 50) < 1e-6, `${r.size[0]}`);
  assert.ok(r.size[1] <= 20 + 1e-9 && r.size[2] <= 20 + 1e-9 && r.size[2] > 19.99, r.size.join());
});

test("cad-tools minbox: flat points give a flat box; fewer than four give null", () => {
  assert.equal(smallestBox([0, 0, 0, 1, 0, 0, 0, 1, 0]), null);
  const t = turner(0.2, 0.3, 0.4), pts: number[] = [];
  for (const [x, y] of [[0, 0], [30, 0], [0, 20], [30, 20], [10, 5]]) pts.push(...t([x, y, 0]));
  const r = smallestBox(pts)!;
  assert.ok(Math.abs(r.size[0] - 30) < 1e-6 && Math.abs(r.size[1] - 20) < 1e-6 && r.size[2] < 1e-6, r.size.join());
});
