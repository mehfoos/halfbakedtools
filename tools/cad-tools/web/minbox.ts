// Smallest rotated box: finds the orientation of the smallest-volume box around a cloud of points (the corners of
// the drawn triangles). The page then asks the engine for the exact sizes of the model in that orientation.
// Method: convex hull of the points; for each hull face, a box with one side lying on that face, its other sides
// found by rotating calipers in that plane; then the best box is turned in small steps while its volume shrinks
// (for the shapes whose smallest box has no side lying on a hull face). Works in Node too (tests).
import { Vector3 } from "three";
import { ConvexHull } from "three/examples/jsm/math/ConvexHull.js";

type P3 = number[];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };

/** The convex hull's corner points and face normals, or null for fewer than four points. */
export function hull(points: ArrayLike<number>): { verts: P3[]; normals: P3[] } | null {
  const vs: Vector3[] = [];
  for (let i = 0; i + 2 < points.length; i += 3) vs.push(new Vector3(points[i], points[i + 1], points[i + 2]));
  if (vs.length < 4) return null;
  let h: ConvexHull;
  try { h = new ConvexHull().setFromPoints(vs); } catch { return null; }
  if (!h.faces.length) return null;
  const seen = new Set<Vector3>(), verts: P3[] = [], normals: P3[] = [];
  for (const f of h.faces) {
    normals.push(f.normal.toArray());
    let e = f.edge;
    do { const p = e.head().point; if (!seen.has(p)) { seen.add(p); verts.push(p.toArray()); } e = e.next; } while (e !== f.edge);
  }
  return { verts, normals };
}

/** Convex hull of 2D points, anticlockwise, without repeated or in-line points (Andrew's monotone chain). */
function hull2(pts: number[][]) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: number[][] = [], up: number[][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

/** Smallest-area rectangle around a 2D convex polygon (rotating calipers): the unit direction of one side and the area. */
function minRect(P: number[][]) {
  const n = P.length;
  if (n < 3) return null;
  const d = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1];
  let best = { area: Infinity, dir: [1, 0] }, j = 1, k = 1, l = 0;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const e = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], nr = [-e[1], e[0]];
    for (let s = 0; s < n && d(P[(k + 1) % n], nr) > d(P[k], nr); s++) k = (k + 1) % n;
    for (let s = 0; s < n && d(P[(j + 1) % n], e) > d(P[j], e); s++) j = (j + 1) % n;
    if (i === 0) l = k;
    for (let s = 0; s < n && d(P[(l + 1) % n], e) < d(P[l], e); s++) l = (l + 1) % n;
    const area = (d(P[j], e) - d(P[l], e)) * (d(P[k], nr) - d(a, nr));
    if (area < best.area) best = { area, dir: e };
  }
  return best;
}

const spans = (V: P3[], axes: P3[]) => axes.map((a) => { let lo = Infinity, hi = -Infinity; for (const v of V) { const t = dot(v, a); if (t < lo) lo = t; if (t > hi) hi = t; } return hi - lo; });
const volume = (V: P3[], axes: P3[]) => spans(V, axes).reduce((x, y) => x * y, 1);
function rotate(axes: P3[], about: number, ang: number) {
  // Turns the other two axes about axes[about] by ang radians.
  const c = Math.cos(ang), s = Math.sin(ang), i = (about + 1) % 3, j = (about + 2) % 3, out = axes.slice();
  out[i] = axes[i].map((x, q) => c * x + s * axes[j][q]); out[j] = axes[j].map((x, q) => -s * axes[i][q] + c * x);
  return out;
}

/**
 * The smallest box found around the points: three unit axes (right-handed, longest side first) and the sizes along
 * them, from the points themselves (flat points give a size of 0). Null for fewer than four points.
 */
export function smallestBox(points: ArrayLike<number>): { axes: P3[]; size: number[]; volume: number } | null {
  const h = hull(points);
  if (!h) return null;
  const V = h.verts;
  let best = { axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], vol: volume(V, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) };
  const tried = new Set<string>();
  for (let nrm of h.normals) {
    // n and -n give the same box; skip normals already tried (hull faces split into triangles share them).
    const big = Math.abs(nrm[0]) > Math.abs(nrm[1]) ? (Math.abs(nrm[0]) > Math.abs(nrm[2]) ? 0 : 2) : Math.abs(nrm[1]) > Math.abs(nrm[2]) ? 1 : 2;
    if (nrm[big] < 0) nrm = nrm.map((x) => -x);
    const key = nrm.map((x) => x.toFixed(7)).join(",");
    if (tried.has(key)) continue; tried.add(key);
    const u = unit(cross(nrm, Math.abs(nrm[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), w = cross(nrm, u);
    const r = minRect(hull2(V.map((v) => [dot(v, u), dot(v, w)])));
    if (!r) continue;
    const a = [0, 1, 2].map((q) => r.dir[0] * u[q] + r.dir[1] * w[q]), axes = [a, cross(nrm, a), nrm];
    const vol = volume(V, axes);
    if (vol < best.vol) best = { axes, vol };
  }
  // Turn the best box in ever smaller steps while that makes it smaller.
  for (let step = Math.PI / 180; step > 1e-9; step /= 2) {
    let better = true;
    while (better) {
      better = false;
      for (let ax = 0; ax < 3; ax++) for (const sgn of [1, -1]) {
        const axes = rotate(best.axes, ax, sgn * step), vol = volume(V, axes);
        if (vol < best.vol * (1 - 1e-12)) { best = { axes, vol }; better = true; }
      }
    }
  }
  const order = spans(V, best.axes).map((s, i) => [s, i]).sort((x, y) => y[0] - x[0]);
  const a0 = unit(best.axes[order[0][1]]), a1 = unit(best.axes[order[1][1]]), axes = [a0, a1, cross(a0, a1)];
  const size = spans(V, axes);
  return { axes, size, volume: size[0] * size[1] * size[2] };
}
