// Orbits, scattering, rotating frames, rigid bodies and coupled oscillators.
import { DEG, arc, area, arrow, axes, box, coil, dot, line, path, range, span, sym, text, trolley, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
type V3 = [number, number, number];
const TURN = 2 * Math.PI, HAT = "r&#770;";
const oval = (x: number, y: number, rx: number, ry: number, cls: string): string => path(range(0, TURN, 60).map((u) => [x + rx * Math.cos(u), y + ry * Math.sin(u)]), cls);
/** A turning arrow about (x, y), from direction a to direction b. */
function swirl(x: number, y: number, r: number, a: number, b: number, cls: string): string {
  const s = Math.sign(b - a), at = (u: number): Pt => [x + r * Math.cos(u), y - r * Math.sin(u)], c = b - (s * 9) / r;
  return arc(x, y, r, a, c, cls) + arrow(...at(c - (s * 2) / r), ...at(b), cls, 9);
}
/** Space seen a little from above: x to the right, y away from the reader, z up. */
const TILT = 20 * DEG;
const seen = (x: number, y: number, k = 1) => ([a, b, c]: V3): Pt => [x + k * a, y - k * (c * Math.cos(TILT) + b * Math.sin(TILT))];
const mix = (p: number, a: V3, q: number, b: V3): V3 => [p * a[0] + q * b[0], p * a[1] + q * b[1], p * a[2] + q * b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------- orbits ----------
/** Place in an orbit with semi-major axis 1, from the centre of the force, after a share f of the period. The nearest point is on the right. */
export function kepler(f: number, e: number): { x: number; y: number; r: number } {
  const M = TURN * f;
  let E = M;
  for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return { x: Math.cos(E) - e, y: Math.sqrt(1 - e * e) * Math.sin(E), r: 1 - e * Math.cos(E) };
}
/** Attraction F = −1/r² with l²/μ = 1: potential energy, centrifugal potential, and an orbit of eccentricity e. */
export const WELL = { e: 0.5, a: 1 / (1 - 0.5 ** 2), E: -(1 - 0.5 ** 2) / 2, U: (r: number): number => -1 / r, turn: (r: number): number => 1 / (2 * r * r) };
const valley: Picture = {
  entries: ["effective-potential", "radial-equation-of-motion"], title: "An orbit as a ball in a valley", w: 360, h: 240, still: 1.15, loop: 6,
  alt: "Left: a falling dashed curve U and a dotted curve for the turning add up to a solid curve with a valley. A ball in the valley moves between two distances. Right: at the same moments a body goes round an ellipse, nearer and further from the centre.",
  caption: "The pull alone (dashed) has no bottom. The turning adds a steep wall near the centre (dotted). Their sum, U_eff, has a valley, so the distance r swings between two limits. The level line is the total energy E_cm, and the gap up to it is the energy of the motion in and out. This is an inverse-square pull, such as gravity.",
  draw(t) {
    const gx = 34, gy = 112, px = 52, py = 92, k = 38, { a, e, E, U, turn } = WELL, eff = (r: number): number => U(r) + turn(r), P = kepler(t / 6, e), r = a * P.r, cx = 322, cy = 118;
    const plot = (f: (r: number) => number, from: number, cls: string): string => path(range(from, 3.7, 90).map((u) => [gx + u * px, gy - f(u) * py]), cls);
    const X = gx + r * px, Y = gy - eff(r) * py, lo = a * (1 - e), hi = a * (1 + e);
    return line(gx, 12, gx, 232, "pp-thin") + arrow(gx, gy, 236, gy, "pp-thin", 7) + text(228, gy - 7, sym("r")) + plot(U, 0.78, "pp-b pp-dash") + plot(turn, 0.69, "pp-c pp-dots") + plot(eff, 0.385, "pp-a")
      + line(gx + lo * px, gy - E * py, gx + hi * px, gy - E * py, "pp-line") + text(98, gy - E * py - 9, sym("E", "cm")) + line(X, Y, X, gy - E * py, "pp-line") + dot(X, Y, 5.5, "pp-a pp-full")
      + text(97, 212, sym("U"), "start") + text(82, 36, `${sym("l")}²/2${sym("μ")}${sym("r")}²`, "start") + text(gx + 5, 190, sym("U", "eff"), "start")
      + path(range(0, 1, 90).map((f) => { const q = kepler(f, e); return [cx + a * k * q.x, cy - a * k * q.y]; }), "pp-thin") + line(cx, cy, cx + a * k * P.x, cy - a * k * P.y, "pp-line") + dot(cx, cy, 5, "pp-block") + dot(cx + a * k * P.x, cy - a * k * P.y, 5.5, "pp-a pp-full")
      + text(cx + (a * k * P.x) / 2 + (P.y / P.r) * 12, cy - (a * k * P.y) / 2 + (P.x / P.r) * 12 + 5, sym("r"), "middle", "pp-on") + text(cx - 26, 196, "the orbit", "middle", "pp-small");
  },
};
/** A pull F = −r with l²/μ = 1: the path is an ellipse about the centre, with half-axes a and 1/a. The circle has r₀ = 1. */
export const SWING = { a: 1.22, eff: (r: number): number => (r * r + 1 / (r * r)) / 2, C: 4 };
const nudged: Picture = {
  entries: ["radial-oscillation-frequency", "circular-orbit-condition"], title: "A circular orbit after a small push", w: 360, h: 202, still: 0.5, loop: 4,
  alt: "Left: a curve of effective potential with its lowest point at r nought, almost covered by a dashed parabola. A ball rolls to and fro at the bottom. Right: a body goes round close to a dashed circle, twice outside it and twice inside it in each turn.",
  caption: "At the bottom of the valley the pull is just what a circle of radius r₀ needs. After a small push the distance swings about r₀, as on a spring, because the valley is almost a parabola (dashed). Here the pull grows in step with the distance, which gives two swings in each turn. Other pulls give other numbers.",
  draw(t) {
    const { a, eff, C } = SWING, w = (TURN * t) / 4, x = a * Math.cos(w), y = Math.sin(w) / a, r = Math.hypot(x, y), gy = 170, X = (u: number): number => 28 + (u - 0.6) * 172, Y = (v: number): number => 138 - (v - 1) * 270, cx = 274, cy = 96, k = 62;
    return arrow(20, gy, 186, gy, "pp-thin", 7) + arrow(20, gy, 20, 14, "pp-thin", 7) + text(182, gy + 17, sym("r")) + text(27, 22, sym("U", "eff"), "start") + line(X(1), Y(1), X(1), gy + 4, "pp-thin pp-dash") + text(X(1), gy + 19, sym("r", "0"))
      + path(range(0.68, 1.47, 60).map((u) => [X(u), Y(eff(u))]), "pp-a") + path(range(0.56 + 0.1, 1.34, 60).map((u) => [X(u), Y(1 + (C * (u - 1) ** 2) / 2)]), "pp-b pp-dash") + dot(X(r), Y(eff(r)), 6, "pp-a pp-full")
      + dot(cx, cy, k, "pp-dashed") + path(range(0, TURN, 90).map((u) => [cx + k * a * Math.cos(u), cy - (k / a) * Math.sin(u)]), "pp-a") + line(cx, cy, cx, cy + k, "pp-thin") + text(cx + 12, cy + 34, sym("r", "0")) + dot(cx, cy, 5, "pp-block") + line(cx, cy, cx + k * x, cy - k * y, "pp-line") + dot(cx + k * x, cy - k * y, 6, "pp-a pp-full");
  },
};
export const conic = (e: number, psi: number): number => 1 / (1 + e * Math.cos(psi)); // r in units of l²/(μ|k|)
const FAMILY = [{ e: 0, cls: "pp-line" }, { e: 0.5, cls: "pp-a" }, { e: 1, cls: "pp-c pp-dash" }, { e: 2, cls: "pp-b pp-dots" }];
const family: Picture = {
  entries: ["orbit-eccentricity-energy", "orbit-nearest-distance", "orbit-conic-section"], title: "Four paths with the same angular momentum", w: 360, h: 238, still: 0,
  alt: "A circle, an ellipse, a parabola and a hyperbola about the same centre. The circle keeps the same distance all the way round. The others pass nearer the centre on the right and reach further out on the left. The nearest distance of the ellipse is marked.",
  caption: "All four paths have the same angular momentum and the same inverse-square pull, and differ only in energy. The circle has the least energy possible, and with more energy, still below zero, the path is an ellipse. Zero, the energy of two bodies at rest infinitely far apart, gives a parabola and more than zero a hyperbola, and these two never come back. The higher the eccentricity ε (written e in some formulas), the smaller the nearest distance r_min, marked here for the ellipse.",
  draw() {
    const x = 252, y = 119, p = 46;
    let s = "";
    for (const { e, cls } of FAMILY) {
      const pts = range(-Math.PI, Math.PI, 720).map((u): [number, number] => { const r = p * conic(e, u); return [r * Math.cos(u), r * Math.sin(u)]; }).filter(([a, b], i) => (e < 1 || Math.abs(Math.PI * (i / 360 - 1)) < Math.acos(-1 / e) - 0.02) && Math.abs(b) < 114 && a > -240);
      s += path(pts.map(([a, b]) => [x + a, y - b]), cls);
    }
    const near = p * conic(0.5, 0);
    return s + dot(x, y, 5, "pp-block") + span(x, y, x + near, y, "") + line(x + near / 2 + 3, y + 5, x + 52, y + 68, "pp-thin") + text(x + 58, y + 84, sym("r", "min"))
      + text(x + 52, y - 10, `${sym("ε")} = 0`, "start") + text(x - 100, y + 1, `${sym("ε")} = 0.5`, "end") + text(x - 100, y + 19, `${sym("E", "cm")} below 0`, "end", "pp-small") + text(x - 124, 24, `${sym("ε")} = 1`, "end") + text(x - 124, 42, `${sym("E", "cm")} = 0`, "end", "pp-small") + text(x - 5, 24, `${sym("ε")} = 2`, "start") + text(x - 5, 42, `${sym("E", "cm")} above 0`, "start", "pp-small");
  },
};
export const LENZ = 0.6;
const lenz: Picture = {
  entries: ["eccentricity-vector"], title: "Two changing arrows with a constant sum", w: 360, h: 212, still: 1.6, loop: 8,
  alt: "Left: a body goes round an ellipse, with its momentum p along the path and a short arrow A from the centre of the force to the nearest point. Right: the arrow p cross L turns and changes length, and a second arrow of fixed length leads from its tip back to the tip of A, which never moves.",
  caption: "The arrow p × L changes all the time, and so does the direction of the second arrow, μk times the unit arrow r̂. Added tip to tail they always give the same A, which points to the nearest point of the orbit. For a pull k is negative, so the second arrow points from the body to the centre.",
  draw(t) {
    const a = 88, e = LENZ, P = kepler(t / 8, e), fx = 156, fy = 106, ex = P.x / P.r, ey = P.y / P.r, x = fx + a * P.x, y = fy - a * P.y, q = 58, ox = 244, A = q * e, tx = ox + q * (e + ex), ty = fy - q * ey;
    // in units of μ|k|: p × L = (e + cos ψ, sin ψ), and p is that arrow turned back by 90°
    const px = -ey * 30, py = -(e + ex) * 30, side = ey >= 0 ? 1 : -1, m = Math.hypot(e + ex, ey);
    const l1: Pt = [(ox + tx) / 2 - (27 * side * ey) / m, (fy + ty) / 2 - (15 * side * (e + ex)) / m], l2: Pt = [(ox + A + tx) / 2 + 24 * side * ey, (fy + ty) / 2 + 15 * side * ex];
    return path(range(0, 1, 120).map((f) => { const u = kepler(f, e); return [fx + a * u.x, fy - a * u.y]; }), "pp-line") + line(fx, fy, x, y, "pp-thin pp-dash") + vector(x, y, px, py, "pp-b", sym("p")) + dot(x, y, 6, "pp-a pp-full") + arrow(fx, fy, fx + a * (1 - e), fy, "pp-a") + dot(fx, fy, 5, "pp-block") + text(fx + 12, fy + 21, sym("A"), "middle", "pp-on")
      + dot(ox + A, fy, q, "pp-thin pp-dash") + arrow(ox, fy, tx, ty, "pp-c") + arrow(tx, ty, ox + A, fy, "pp-b pp-dash") + arrow(ox, fy, ox + A, fy, "pp-a") + text(ox + 15, fy + 21 * side - (side < 0 ? -5 : 0), sym("A"), "middle", "pp-on")
      + text(l1[0], l1[1] + 5, `${sym("p")} × ${sym("L")}`, "middle", "pp-on") + text(l2[0], l2[1] + 5, `${sym("μ")}${sym("k")}${sym(HAT)}`, "middle", "pp-on");
  },
};
const equalAreas: Picture = {
  entries: ["areal-velocity"], title: "Equal areas for another kind of pull", w: 360, h: 214, still: 1.55, loop: 6,
  alt: "A body moves round an ellipse, pulled towards its centre. Eight slices, shaded in turn, meet at the centre. Those near the ends are long and narrow, and those near the flat sides are short and wide.",
  caption: "The pull here is not gravity. It grows in step with the distance, as with a spring, and points to the middle of the ellipse. Even so, each slice takes the same time and has the same area. That is true for every force along the line between two bodies. Near the centre the body must therefore move faster.",
  draw(t) {
    const cx = 180, cy = 107, a = 150, b = 82, at = (f: number): Pt => [cx + a * Math.cos(TURN * f), cy - b * Math.sin(TURN * f)], [x, y] = at(t / 6);
    let s = "";
    for (let i = 0; i < 8; i++) s += area([[cx, cy], ...range(i / 8 - 1 / 16, i / 8 + 1 / 16, 16).map(at)], i % 2 ? "pp-area-b" : "pp-area");
    return s + path(range(0, 1, 120).map(at), "pp-line") + dot(cx, cy, 5, "pp-block") + line(cx, cy, x, y, "pp-line") + vector(x, y, -a * Math.sin(TURN * t / 6) * 0.42, -b * Math.cos(TURN * t / 6) * 0.42, "pp-c", t > 0.2 && t < 5.8 ? sym("v") : "") + dot(x, y, 6.5, "pp-a pp-full");
  },
};
/** Two pairs with the same total mass and the same distance a: shares of the total, and how far each star is from their centre of mass. */
export const PAIRS = [[0.5, 0.5], [0.8, 0.2]] as const;
const stars: Picture = {
  entries: ["keplers-third-law-two-masses"], title: "Two pairs of stars that keep time", w: 360, h: 222, still: 0.5, loop: 5,
  alt: "Left: two equal stars circle the point halfway between them. Right: a heavy star makes a small circle and a light one a large circle about their centre of mass. Both pairs are the same distance apart and turn together.",
  caption: "The numbers are the masses. The distance a is the same in both pairs, and so is the total mass. That is why both go round in the same time, however the mass is shared out. The cross is the centre of mass. The orbits here are circles, and the stars are not to scale.",
  draw(t) {
    const a = 112, y = 102, w = (TURN * t) / 5 + 0.5, c = Math.cos(w), s = Math.sin(w);
    return PAIRS.map(([m1, m2], i) => {
      const cx = i ? 258 : 73, r1 = a * m2, r2 = a * m1, R = (m: number): number => 15 * Math.cbrt(m * 2);
      return dot(cx, y, r1, "pp-thin") + dot(cx, y, r2, "pp-thin") + line(cx - r1 * c, y + r1 * s, cx + r2 * c, y - r2 * s, "pp-line") + dot(cx - r1 * c, y + r1 * s, R(m1), "pp-block") + dot(cx + r2 * c, y - r2 * s, R(m2), "pp-nut") + line(cx - 5, y, cx + 5, y, "pp-b") + line(cx, y - 5, cx, y + 5, "pp-b")
        + text(cx + r2 * c * 0.5 + 12 * s, y - r2 * s * 0.5 + 12 * c + 5, sym("a"), "middle", "pp-on") + text(cx, 216, i ? "1.6 and 0.4" : "1 and 1", "middle", "pp-small");
    }).join("");
  },
};

// ---------- scattering ----------
/** Repulsion F = k/r², in units of k/(2E_cm). The body comes from the left at the height b. H runs from −∞ to ∞ along the path. */
export const missBy = (theta: number): number => 1 / Math.tan(theta / 2);
export function passes(theta: number, H: number): Pt {
  const b = missBy(theta), X = 1 / Math.sin(theta / 2) + Math.cosh(H), Y = b * Math.sinh(H);
  return [-X * Math.sin(theta / 2) + Y * Math.cos(theta / 2), X * Math.cos(theta / 2) + Y * Math.sin(theta / 2)];
}
/** Where on the path the body is after the time s, counted from the nearest point, in units of k/(2E_cm) divided by the first speed. */
function clock(theta: number, s: number): number {
  const e = 1 / Math.sin(theta / 2);
  let lo = -9, hi = 9;
  for (let i = 0; i < 50; i++) { const H = (lo + hi) / 2; if (e * Math.sinh(H) + H < s) lo = H; else hi = H; }
  return (lo + hi) / 2;
}
const inside = ([x, y]: Pt): boolean => x > 3 && x < 357 && y > 3 && y < 237;
const track = (th: number, D: number, x: number, y: number, ok = inside): Pt[] => range(-6, 6, 500).map((H): Pt => { const [a, b] = passes(th, H); return [x + D * a, y - D * b]; }).filter(ok);
const miss: Picture = {
  entries: ["impact-parameter-angular-momentum", "rutherford-closest-approach"], title: "The path of a particle that is pushed away", w: 360, h: 214, still: 0,
  alt: "A particle comes in from the left along a line that would pass the nucleus at a height b. It is pushed up and away. The shortest distance r min from the nucleus to the path is marked, and so is the angle theta between the first and the last direction.",
  caption: "The impact parameter b is how far the particle would miss the centre if nothing pushed it. Angular momentum depends on this distance and stays the same all along the path. The push of the nucleus keeps the particle further away than b, even at its nearest point, and turns it by the angle θ.",
  draw() {
    const th = 40 * DEG, D = 23, x = 178, y = 188, at = (H: number): Pt => { const [a, b] = passes(th, H); return [x + D * a, y - D * b]; }, b = D * missBy(th), [nx, ny] = at(0), e = 1 / Math.sin(th / 2), kx = x - D * e * Math.sin(th / 2), ky = y - D * e * Math.cos(th / 2), out = 158, pts = track(th, D, x, y), [sx, sy] = pts.find((p) => p[0] > 22)!;
    return line(8, y, 352, y, "pp-thin pp-dash") + line(8, ky, 300, ky, "pp-dashed") + line(kx, ky, kx + out * Math.cos(th), ky - out * Math.sin(th), "pp-dashed") + path(pts, "pp-a") + line(x, y, nx, ny, "pp-b") + text((x + nx) / 2 - 9, (y + ny) / 2 + 14, sym("r", "min"), "end", "pp-on") + dot(nx, ny, 3.5, "pp-b pp-full") + dot(x, y, 9, "pp-block")
      + span(44, y, 44, y - b, sym("b"), 1) + arc(kx, ky, 58, 0, th, "pp-line") + text(kx + 72 * Math.cos(th / 2), ky - 72 * Math.sin(th / 2) + 5, sym("θ")) + dot(sx, sy, 6, "pp-a pp-full") + arrow(sx, sy, sx + 46, sy, "pp-c") + text(sx + 22, sy - 10, sym("v"));
  },
};
export const TURNS = [180, 120, 75, 45, 25];
const volley: Picture = {
  entries: ["rutherford-impact-parameter"], title: "Five particles aimed at different distances", w: 360, h: 240, still: 2.6, loop: 5,
  alt: "Five particles come in from the left side by side, at different heights above the line through a nucleus. The one aimed straight at it goes back. The others are turned by 120, 75, 45 and 25 degrees, less the further off they pass.",
  caption: "All five have the same energy. The one aimed at the centre (b = 0) stops and goes straight back. The wider the miss, the less a particle is turned. The nucleus counts as a point that stays in place, and its push falls off with the square of the distance.",
  draw(t) {
    const D = 22, x = 176, y = 208, tip: Record<number, Pt> = { 180: [30, 226], 120: [26, 32], 75: [170, 26], 45: [256, 26], 25: [334, 56] };
    let s = line(4, y, 356, y, "pp-thin pp-dash");
    TURNS.forEach((deg, i) => { const cls = i % 2 ? "pp-b" : "pp-a", [a, b] = passes(deg * DEG, clock(deg * DEG, (t - 2) * 3.7 - Math.log(Math.sin((deg * DEG) / 2)))), p: Pt = [x + D * a, y - D * b]; s += path(track(deg * DEG, D, x, y), `${cls}${i % 2 ? " pp-dash" : ""}`) + (inside([p[0], p[1] - 4]) ? dot(...p, 5.5, `${cls} pp-full`) : "") + text(...tip[deg]!, `${deg}°`, "middle", "pp-on"); });
    return s + dot(x, y, 8, "pp-block") + span(20, y, 20, y - D * missBy(45 * DEG), "") + text(34, y - 36, sym("b"));
  },
};
const RING = { near: 29 * DEG, far: 38 * DEG };
const rings: Picture = {
  entries: ["cross-section-impact-parameter", "differential-cross-section", "rutherford-cross-section"], title: "A ring of arrivals becomes a ring of directions", w: 360, h: 236, still: 0,
  alt: "Left: a narrow ring in the beam, at the distance b from its centre line. Paths from its two edges bend away from a nucleus and end at the edges of a much larger ring on the right, at the angle theta to the beam.",
  caption: "Every particle that arrives through the small ring, of area dσ, leaves through the large one, which covers the directions dΩ. The rings match all the way round because the force is central. The inner edge of the first ring leads to the outer edge of the second: a nearer miss is turned more. θ is the angle of a path far from the nucleus. The large ring is drawn close in. In an experiment it is so far away that its direction from the nucleus is θ.",
  draw() {
    const D = 12, x = 146, y = 118, R = 143, q = 0.24, ends = [RING.near, RING.far].map((th) => { const pts = track(th, D, x, y, ([a, b]) => a > 40 && Math.hypot(a - x, b - y) < R); return { th, pts, b: D * missBy(th), end: pts[pts.length - 1]! }; }), [o, i] = ends as [typeof ends[0], typeof ends[0]];
    const ring = (X: number, r: number, a: number, b: number): Pt[] => range(a, b, 40).map((u) => [X + q * r * Math.sin(u), y - r * Math.cos(u)]), band = (X1: number, r1: number, X2: number, r2: number, cls: string): string => [0, Math.PI].map((a) => area([...ring(X1, r1, a, a + Math.PI), ...ring(X2, r2, a, a + Math.PI).reverse()], cls)).join("");
    const hoop = (X: number, r: number, cls: string): string => path(ring(X, r, 0, TURN), cls), flip = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [a, 2 * y - b]), e = 1 / Math.sin(i.th / 2), kx = x - D * e * Math.sin(i.th / 2), ky = y - D * e * Math.cos(i.th / 2);
    let s = line(6, y, 354, y, "pp-thin pp-dash") + band(40, o.b, 40, i.b, "pp-area-b") + band(i.end[0], y - i.end[1], o.end[0], y - o.end[1], "pp-area");
    for (const [k, w] of [[o, "pp-c pp-dash"], [i, "pp-a"]] as const) s += hoop(40, k.b, w.split(" ")[0]!) + hoop(k.end[0], y - k.end[1], w.split(" ")[0]!) + path(k.pts, w) + path(flip(k.pts), w);
    return s + dot(x, y, 7, "pp-block") + line(kx, ky, kx + 62, ky, "pp-thin pp-dash") + arc(kx, ky, 44, 0, i.th, "pp-line") + text(kx + 57 * Math.cos(i.th / 2), ky - 57 * Math.sin(i.th / 2) + 5, sym("θ"), "middle", "pp-on") + line(40, y, 40, y - i.b, "pp-line") + text(20, y - 12, sym("b"), "middle", "pp-on") + text(40, y + o.b + 20, `d${sym("σ")}`) + text(o.end[0] + 34, 46, `d${sym("Ω")}`);
  },
};
/** Twelve discs of area σ on the patch that the beam covers, and where a hundred beam particles arrive, spread evenly. */
export const HITS = (() => {
  const W = 320, H = 130, r = Math.sqrt((0.1 * W * H) / (12 * Math.PI)), discs = range(0, 11, 11).map((i): Pt => [26 + (i % 6) * 53.6 + 9 * Math.sin(i * 2.4), 34 + Math.floor(i / 6) * 62 + 12 * Math.cos(i * 1.7)]);
  const shots = range(1, 100, 99).map((i): Pt => [W * ((0.4 + i * 0.7548776662) % 1), H * ((0.5 + i * 0.5698402910) % 1)]);
  return { W, H, r, discs, shots, hit: shots.filter(([x, y]) => discs.some(([a, b]) => Math.hypot(x - a, y - b) < r)).length };
})();
const target: Picture = {
  entries: ["scattered-particle-rate"], title: "The target as the beam sees it", w: 360, h: 182, still: 0,
  alt: "A rectangle with twelve small discs scattered over it and a hundred dots. Ten of the dots, drawn large, fall on a disc.",
  caption: "Each disc has the area σ, the cross section of one target body. Together the twelve cover a tenth of the beam, so about a tenth of the hundred arriving particles (dots) are scattered, here ten. This works while the discs are so few that they do not hide each other.",
  draw() {
    const { W, H, r, discs, shots } = HITS, x = 20, y = 14;
    return box(x, y, W, H, "pp-frame") + discs.map(([a, b]) => dot(x + a, y + b, r, "pp-b") + area(range(0, TURN, 30).map((u) => [x + a + r * Math.cos(u), y + b + r * Math.sin(u)]), "pp-area-b")).join("") + shots.map(([a, b]) => { const on = discs.some(([c, d]) => Math.hypot(a - c, b - d) < r); return dot(x + a, y + b, on ? 3.8 : 1.6, on ? "pp-a pp-full" : "pp-line pp-full"); }).join("")
      + text(180, 168, `scattered ÷ arriving = ${sym("N", "S")}/${sym("n", "B")} = ${sym("σ")} ${sym("η", "T")}`);
  },
};

// ---------- moving frames ----------
const puck: Picture = {
  entries: ["motion-accelerating-frame"], title: "A puck on a trolley that speeds up", w: 360, h: 222, still: 1.5, loop: 2.2,
  alt: "Top: seen from the ground, a trolley speeds up to the right while a puck on it stays above the same mark on the floor. Bottom: seen from the trolley, the puck speeds up to the left, pushed by a force minus m A.",
  caption: "The puck slides without friction, so no real force acts along the trolley (F = 0). Seen from the ground it stays where it is and the trolley moves away under it. Seen from the trolley it speeds up backwards. To explain that with Newton's second law, you must add the force −mA.",
  draw(t) {
    const A = 42, d = (A * t * t) / 2, w = 134, x0 = 24, p = 120, row = (y: number, X: number, P: number, name: string): string => line(6, y, 354, y, "pp-ground") + range(0, 7, 7).map((i) => { const m = 48 + i * 48 + (X === 90 ? 66 - d : 0); return m > 6 && m < 354 ? line(m, y, m, y + 7, "pp-line") : ""; }).join("") + trolley(X, y, w) + box(P - 11, y - 48, 22, 13, "pp-nut") + text(8, y - 72, name, "start", "pp-small");
    return row(92, x0 + d, x0 + p, "seen from the ground") + arrow(x0 + d + w, 71, x0 + d + w + 46, 71, "pp-c") + text(x0 + d + w + 57, 76, sym("A")) + row(204, 90, 90 + p - d, "seen from the trolley") + arrow(90 + p - d, 148, 90 + p - d - 46, 148, "pp-b") + text(90 + p - d + 24, 153, `−${sym("m")}${sym("A")}`);
  },
};
export const DECK = { v: 21, omega: 0.5 }; // walking speed and rate of turning, in drawing units and seconds
const walk: Picture = {
  entries: ["velocity-rotating-frame", "rotating-frame-derivative"], title: "Walking outwards on a turning disc", w: 360, h: 232, still: 2.9, loop: 3.7,
  alt: "Seen from above, a disc turns and someone walks outwards along a line painted on it. Three arrows show the velocity along the line, the velocity of the disc at that place at right angles to it, and their sum. The path seen from the ground is a spiral.",
  caption: "On board, the walker goes straight along the painted line with the velocity v_rot. The turning adds ω × r′, which grows with the distance from the centre. Their sum is v_fix, the velocity seen from the ground, along the dashed spiral (the centre of the disc stays in place, so V_fix is zero). The same rule gives the rate of change of any arrow G when it takes the place of the position r′.",
  draw(t) {
    const cx = 180, cy = 118, R = 92, { v, omega } = DECK, a0 = -85 * DEG, a = a0 + omega * t, r = v * t, at = (q: number, u: number): Pt => [cx + q * Math.cos(u), cy - q * Math.sin(u)], [x, y] = at(r, a), k = 1.35, c = Math.cos(a), s = Math.sin(a);
    const go: Pt = [k * v * c, -k * v * s], turn: Pt = [-k * omega * r * s, -k * omega * r * c];
    return dot(cx, cy, R, "pp-block") + line(cx, cy, ...at(R, a), "pp-line") + path(range(0, t, 40).map((u) => at(v * u, a0 + omega * u)), "pp-b pp-dash") + dot(cx, cy, 3, "pp-line pp-full") + swirl(cx, cy, 104, 160 * DEG, 200 * DEG, "pp-line") + text(cx - 121, cy + 5, sym("ω"))
      + line(x + go[0], y + go[1], x + go[0] + turn[0], y + go[1] + turn[1], "pp-thin pp-dash") + line(x + turn[0], y + turn[1], x + go[0] + turn[0], y + go[1] + turn[1], "pp-thin pp-dash")
      + vector(x, y, ...go, "pp-c", sym("v", "rot"), 17) + (r > 12 ? vector(x, y, ...turn, "pp-a") + (t > 1.4 ? text(x + turn[0] / 2 - 27 * c, y + turn[1] / 2 + 17 * s + 5, `${sym("ω")} × ${sym("r")}′`, "middle", "pp-on") : "") + vector(x, y, go[0] + turn[0], go[1] + turn[1], "pp-b", t > 1.4 ? sym("v", "fix") : "", 16) : "") + dot(x, y, 6, "pp-a pp-full");
  },
};
export const SLIDE = { v: 24, omega: 0.62 };
const slide: Picture = {
  entries: ["coriolis-force", "acceleration-rotating-frame"], title: "One sliding ball, seen in two ways", w: 360, h: 230, still: 2.1, loop: 2.9,
  alt: "Left: seen from the ground, a ball slides straight across a disc that turns anticlockwise. Right: seen by someone on the disc, the same ball curves to the right. Its velocity and two sideways and outward forces are drawn on it.",
  caption: "The ball slides from the centre without friction. No sideways force acts on it, so from the ground its path is straight. On the turning disc the same path is a curve. The Coriolis force F_cor, always at right angles to the velocity v_rot, and the centrifugal force F_cf, straight outwards, account for it.",
  draw(t) {
    const R = 74, y = 96, { v, omega } = SLIDE, r = v * t, w = omega * t, up = 65 * DEG, at = (cx: number, q: number, a: number): Pt => [cx + q * Math.cos(a), y - q * Math.sin(a)], a = up - w, [bx, by] = at(256, r, a);
    const disc = (cx: number, turn: number): string => dot(cx, y, R, "pp-block") + [0, 1, 2, 3].map((i) => line(...at(cx, R - 12, turn + (i * Math.PI) / 2), ...at(cx, R, turn + (i * Math.PI) / 2), i ? "pp-line" : "pp-a pp-thick")).join("") + dot(cx, y, 2.5, "pp-line pp-full");
    // on board: v along the radius and −ωr across it. Coriolis force per mass: 2ω times the velocity, turned a quarter to the right
    const vx = v * Math.cos(a) + omega * r * Math.sin(a), vy = v * Math.sin(a) - omega * r * Math.cos(a), k = 0.85, f = 1.05;
    return disc(88, up + w) + disc(256, up) + swirl(88, y, R + 8, 200 * DEG, 235 * DEG, "pp-line") + text(18, y + 72, sym("ω")) + path([[88, y], at(88, R, up)], "pp-thin pp-dash") + path([[88, y], at(88, r, up)], "pp-b") + dot(...at(88, r, up), 6, "pp-a pp-full")
      + path(range(0, t, 40).map((u) => at(256, v * u, up - omega * u)), "pp-b") + (t > 0.5 ? vector(bx, by, k * vx, -k * vy, "pp-c", sym("v", "rot"), 14) + vector(bx, by, f * 2 * omega * vy, f * 2 * omega * vx, "pp-a", t > 1 ? sym("F", "cor") : "", 15) + vector(bx, by, f * omega * omega * r * Math.cos(a), -f * omega * omega * r * Math.sin(a), "pp-b", t > 1.6 ? sym("F", "cf") : "", 13) : "") + dot(bx, by, 6, "pp-a pp-full")
      + text(88, 218, "seen from the ground", "middle", "pp-small") + text(256, 218, "seen on the disc", "middle", "pp-small");
  },
};
export const START = { rate: 0.25, r: 58 }; // angular acceleration, and distance of the rider from the axis
const carousel: Picture = {
  entries: ["transverse-force", "centrifugal-force"], title: "A merry-go-round that starts to turn", w: 360, h: 236, still: 2.8, loop: 3.6,
  alt: "Seen from above, a disc turns faster and faster with a rider fixed to it. One arrow on the rider points backwards and keeps its length. Another points straight away from the axis and grows from nothing.",
  caption: "The arrows are the two extra forces that appear when the ride is described on board. The seat, not drawn, holds the rider against them. The transverse force F_az points backwards. It keeps its size while the disc gains speed at a steady rate, and is gone once the speed is constant. The centrifugal force F_cf points outwards and grows with the square of ω.",
  draw(t) {
    const cx = 150, cy = 118, R = 84, { rate, r } = START, a = -56 * DEG + (rate * t * t) / 2, w = rate * t, k = 26 / (rate * r), x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), Fa = k * rate * r, Fc = k * w * w * r;
    return dot(cx, cy, R, "pp-block") + range(0, 5, 5).map((i) => line(cx, cy, cx + R * Math.cos(a + (i * Math.PI) / 3), cy - R * Math.sin(a + (i * Math.PI) / 3), "pp-thin")).join("") + dot(cx, cy, 4, "pp-line pp-full") + line(cx, cy, x, y, "pp-line") + text(cx + (r / 2) * Math.cos(a) - 12 * Math.sin(a), cy - (r / 2) * Math.sin(a) - 12 * Math.cos(a) + 5, `${sym("r")}′`, "middle", "pp-on")
      + swirl(cx, cy, R + 10, 150 * DEG, 205 * DEG, "pp-line") + text(cx - R - 26, cy + 5, sym("ω")) + vector(x, y, Fa * Math.sin(a), Fa * Math.cos(a), "pp-a", sym("F", "az"), 15) + vector(x, y, Fc * Math.cos(a), -Fc * Math.sin(a), "pp-b", Fc > 14 ? sym("F", "cf") : "", 15) + dot(x, y, 7, "pp-a pp-full");
  },
};
const tower: Picture = {
  entries: ["falling-body-eastward-deflection"], title: "A stone dropped from a tower", w: 360, h: 230, still: 1.6, loop: 2.6,
  alt: "A stone falls from an arm at the top of a tower. A plumb line hangs straight down from the same arm. The stone drifts away from it to the east, slowly at first and then more, and lands a distance x prime from its foot.",
  caption: "We look north, so east is on the right. The stone starts from rest and drifts more and more to the east as it gains speed. The drift is drawn hugely enlarged. From 100 m, at a latitude of 45° and without air, it is only about 1.55 cm.",
  draw(t) {
    const x = 150, top = 30, g = 196, H = g - top - 6, X = 66, u = Math.min(1, t / 2), at = (q: number): Pt => [x + X * q ** 3, top + H * q * q];
    return line(8, g, 352, g, "pp-ground") + box(74, 22, 40, g - 23) + line(114, top - 6, x, top - 6, "pp-ground") + line(x, top - 6, x, g - 12, "pp-thin") + area([[x - 5, g - 14], [x + 5, g - 14], [x, g - 1]], "pp-nut") + path(range(0, 1, 40).map(at), "pp-b pp-dash") + dot(...at(u), 6, "pp-a pp-full")
      + span(48, g, 48, top + 6, sym("h"), 1) + span(x, g + 11, x + X, g + 11, "") + text(x + X + 16, g + 21, `${sym("x")}′`) + arrow(268, 72, 322, 72, "pp-line") + text(294, 61, "east");
  },
};
export const PLACES = [{ deg: 90, name: "at the pole" }, { deg: 30, name: "at 30° north" }, { deg: 0, name: "at the equator" }];
const foucault: Picture = {
  entries: ["foucault-pendulum-rate"], title: "One day of three long pendulums", w: 360, h: 196, still: 2, loop: 8,
  alt: "Three round floors seen from above, each with the line along which a pendulum swings. In a day the line at the pole goes once round, the one at 30 degrees north makes half a turn, and the one at the equator stays as it was.",
  caption: "The line is the direction of the swing, seen from above, and the dashed one is where it started. In the northern half of the world it turns clockwise. The sine of 30° is one half, so there it turns at half the rate of the pole. The swings themselves are small and much quicker, and are not drawn.",
  draw(t) {
    const y = 72, R = 52, hours = Math.floor((24 * t) / 8 + 1e-9);
    return PLACES.map(({ deg, name }, i) => {
      const x = 62 + i * 118, w = (TURN * t * Math.sin(deg * DEG)) / 8, c = Math.sin(w) * (R - 9), s = Math.cos(w) * (R - 9);
      return dot(x, y, R, "pp-block") + line(x, y - R + 4, x, y + R - 4, "pp-dashed") + (w > 0.35 ? swirl(x, y, 24, Math.PI / 2, Math.PI / 2 - Math.min(w, TURN - 0.05), "pp-b") : "") + line(x - c, y + s, x + c, y - s, "pp-a") + dot(x + c, y - s, 5, "pp-a pp-full") + dot(x - c, y + s, 5, "pp-a pp-nut") + text(x, y + R + 21, name, "middle", "pp-small");
    }).join("") + text(180, 180, `after ${hours} hours`);
  },
};

// ---------- turning bodies ----------
export const SKEW = 35 * DEG; // angle between the light rod and the x axis
const skew: Picture = {
  entries: ["angular-momentum-inertia-tensor", "inertia-tensor-product", "inertia-tensor-moment", "rotational-energy-angular-momentum"], title: "A slanted rod on an axle", w: 360, h: 232, still: 0, loop: 4,
  alt: "Two equal masses on a light rod that slants across a level axle, the x axis. As the axle turns, the arrow of the angular velocity stays along it. The arrow L, at right angles to the rod, sweeps round the axle.",
  caption: "The angular velocity ω lies along the axle, but the angular momentum L is at right angles to the rod and goes round with it. Its part along the axle comes from the moment of inertia I_xx, and only this part counts for the energy of the turning. The part across comes from the product of inertia I_xy, and turning it round needs a torque, which the bearings feel. The rod has no mass, and each mass counts as a point.",
  draw(t) {
    const cx = 172, cy = 112, a = 100, w = (TURN * t) / 4, c = Math.cos(w), s = Math.sin(w), X = a * Math.cos(SKEW), Y = a * Math.sin(SKEW), at = (x: number, y: number): Pt => [cx + x + 0.26 * y * s, cy - y * c], hoop = (x: number): string => oval(cx + x, cy, 0.26 * Y, Y, "pp-thin pp-dash");
    const k = 118 * Math.sin(SKEW), Lx = k * Math.sin(SKEW), Ly = -k * Math.cos(SKEW), p = at(X, Y), q = at(-X, -Y), tip = at(Lx, Ly), foot: Pt = [cx + Lx, cy];
    return line(16, cy, 330, cy, "pp-line") + text(340, cy + 5, sym("x")) + hoop(X) + hoop(-X) + [30, 306].map((x) => box(x - 7, cy - 16, 14, 11) + box(x - 7, cy + 5, 14, 11)).join("") + line(...p, p[0] - 0.26 * Y * s, cy, "pp-thin") + line(...q, q[0] + 0.26 * Y * s, cy, "pp-thin") + line(...q, ...p, "pp-ground") + dot(...p, 10, "pp-block") + dot(...q, 10, "pp-block") + text(p[0] + 16, p[1] + (c > 0 ? -9 : 20), sym("m", "1"), "start", "pp-on") + text(q[0] - 14, q[1] + 16, sym("m", "2"), "end", "pp-on")
      + line(...tip, ...foot, "pp-thin pp-dash") + arrow(cx, cy, cx + 62, cy, "pp-c") + text(cx + 72, cy + (c > 0 ? 20 : -9), sym("ω"), "middle", "pp-on") + arrow(cx, cy, ...tip, "pp-b") + text(tip[0] + 10, tip[1] + (c > 0 ? 14 : -5), sym("L"), "middle", "pp-on") + dot(cx, cy, 3.5, "pp-a pp-full");
  },
};
/** A block with edges 3, 2 and 1 along its principal axes 1, 2 and 3, thrown so that it turns almost about axis 2. After one period everything is as before. */
export const BLOCK = { edges: [3, 2, 1] as V3, I: [5, 10, 13] as V3, push: 0.1365705738422313, period: 26.80901583670408 };
type Pose = { w: V3; b: [V3, V3, V3] };
export const eulerRate = (w: V3, I: V3 = BLOCK.I): V3 => [((I[1] - I[2]) * w[1] * w[2]) / I[0], ((I[2] - I[0]) * w[2] * w[0]) / I[1], ((I[0] - I[1]) * w[0] * w[1]) / I[2]];
export function tumble(steps = 720): Pose[] {
  const { I, push } = BLOCK, L = Math.hypot(I[0] * push, I[1]), l1 = (I[0] * push) / L, l2 = I[1] / L, h: V3 = [Math.cos(0.5), -Math.sin(0.5), 0], z: V3 = [0, 0, 1], q = cross(z, h), dt = BLOCK.period / steps;
  const add = (p: Pose, d: Pose, k: number): Pose => ({ w: mix(1, p.w, k, d.w), b: p.b.map((v, i) => mix(1, v, k, d.b[i]!)) as Pose["b"] });
  const rate = (p: Pose): Pose => { const w = mix(1, mix(p.w[0], p.b[0], p.w[1], p.b[1]), p.w[2], p.b[2]); return { w: eulerRate(p.w), b: p.b.map((v) => cross(w, v)) as Pose["b"] }; };
  let p: Pose = { w: [push, 1, 0], b: [mix(l1, z, l2, q), mix(l2, z, -l1, q), h] };
  const all = [p];
  for (let i = 0; i < steps; i++) { const a = rate(p), b = rate(add(p, a, dt / 2)), c = rate(add(p, b, dt / 2)), d = rate(add(p, c, dt)); p = add(add(add(add(p, a, dt / 6), b, dt / 3), c, dt / 3), d, dt / 6); all.push(p); }
  return all;
}
/** Whether q lies in a four-sided face, or within 9 of it. */
const covers = (g: Pt[], q: Pt): boolean => { const d = g.map(([x, y], i) => { const [a, b] = g[(i + 1) % 4]!; return ((a - x) * (q[1] - y) - (b - y) * (q[0] - x)) / (Math.hypot(a - x, b - y) || 1); }); return d.every((v) => v > -9) || d.every((v) => v < 9); };
let poses: Pose[] | undefined;
const flip: Picture = {
  entries: ["eulers-equations-rigid-body", "principal-moments-of-inertia", "rotational-energy-principal-axes"], title: "A spinning block that turns over", w: 360, h: 226, still: 1.4, loop: 8,
  alt: "A flat block floats and spins about its middle axis, number 2, which points up. After a while the block turns over, so that axis 2 points down, and later it turns back. A graph shows the part of the rotation along axis 2 swinging between a positive and a negative value.",
  caption: "The numbers mark the principal axes of the block. Axis 1 has the smallest moment of inertia and axis 3 the largest. No torque acts, and the block spins almost about axis 2, the one in between. Such a spin is not stable: the small remaining parts ω₁ and ω₃ grow, and the block turns over again and again, as the graph of ω₂ shows.",
  draw(t) {
    poses ??= tumble();
    const { w, b } = poses[Math.round((t / 8) * 720) % 720]!, cx = 104, cy = 114, k = 34, at = seen(cx, cy, k), eye: V3 = [0, -Math.cos(TILT), Math.sin(TILT)], half = BLOCK.edges.map((e) => e / 2) as V3, P = (c: number[]): V3 => [0, 1, 2].map((j) => c.reduce((s, v, i) => s + v * b[i]![j]!, 0)) as V3;
    const cls = ["pp-c", "pp-b", "pp-a"], stub = (i: number, faces: Pt[][]): string => { const c = [0, 0, 0], d = [0, 0, 0]; c[i] = half[i]!; d[i] = half[i]! + 0.72; const e = at(P(d)), f = at(P(c)), q: Pt = [e[0] + (e[0] - f[0]) * 0.4, e[1] + (e[1] - f[1]) * 0.4]; return arrow(...f, ...e, cls[i]!, 8) + (faces.some((g) => covers(g, q)) ? "" : text(q[0], q[1] + 5, String(i + 1), "middle", "pp-on")); };
    const toward = (i: number): number => b[i]!.reduce((s, v, j) => s + v * eye[j]!, 0);
    const face = (i: number): Pt[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const c = [0, 0, 0]; c[i] = Math.sign(toward(i)) * half[i]!; c[(i + 1) % 3] = u! * half[(i + 1) % 3]!; c[(i + 2) % 3] = v! * half[(i + 2) % 3]!; return at(P(c)); });
    const back = [0, 1, 2].filter((i) => toward(i) <= 0), front = [0, 1, 2].filter((i) => toward(i) > 0), s = line(cx, 6, cx, 222, "pp-dashed") + back.map((i) => stub(i, [0, 1, 2].map(face))).join("") + [0, 1, 2].map((i) => area(face(i), i === 2 ? "pp-nut" : "pp-block")).join("") + front.map((i) => stub(i, [])).join("");
    const gx = 236, gy = 112, X = (u: number): number => gx + u * 13;
    return s + arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, 190, gx, 34, "pp-thin", 7) + text(346, gy + 18, sym("t")) + text(gx + 7, 38, sym("ω", "2"), "start") + path(range(0, 720, 120).map((i) => [X((8 * i) / 720), gy - 52 * poses![i]!.w[1]]), "pp-b") + dot(X(t), gy - 52 * w[1], 5.5, "pp-b pp-full");
  },
};
/** A thin plate (I₃ = 2I₁) whose axis leans so that it wobbles 9 times while it turns 4 times on its own axis, backwards. */
export const PLATE = { ratio: 2, theta: Math.acos(8 / 9), wobbles: 9, turns: 4 };
const wobble: Picture = {
  entries: ["torque-free-precession-space", "torque-free-precession-body"], title: "A thrown plate that wobbles", w: 360, h: 232, still: 0.44, loop: 8,
  alt: "Left: a tilted plate seen from outside. Its axis and the arrow omega circle the fixed upright arrow L, on opposite sides of it. Right: the same plate drawn level. Here its axis stays still, and L and omega circle it.",
  caption: "No torque acts on the plate, so its angular momentum L keeps its direction in space. The axis of the plate circles L, and so does ω, the axis about which the plate turns at that moment. Seen from the plate, ω circles the plate's own axis instead. For a thin flat plate I₃ is 2I₁, and the wobble is faster than the turning.",
  draw(t) {
    const { theta, wobbles, turns } = PLATE, f = (TURN * wobbles * t) / 8, psi = (-TURN * turns * t) / 8, w3 = 42, wL = w3 * (2 / Math.cos(theta)), R = 62, cy = 146;
    const draw = (cx: number, N: V3, u: V3, L: V3, spin: number, home: boolean): string => {
      const at = seen(cx, cy), v = cross(N, u), rim = (r: number, q: number): V3 => mix(r * Math.cos(q), u, r * Math.sin(q), v), w = mix(wL, L, -w3, N), fix = home ? N : L, r = Math.hypot(...mix(1, w, -(w[0] * fix[0] + w[1] * fix[1] + w[2] * fix[2]), fix)), up = w[0] * fix[0] + w[1] * fix[1] + w[2] * fix[2];
      return area(range(0, TURN, 48).map((q) => at(rim(R, q))), "pp-block") + line(...at([0, 0, 0]), ...at(rim(R, spin)), "pp-line") + dot(...at(rim(R - 7, spin)), 3.5, "pp-line pp-full") + path(range(0, TURN, 40).map((q) => at([r * Math.cos(q), r * Math.sin(q), up])), "pp-c pp-dots")
        + line(...at([0, 0, 0]), ...at(mix(126, N, 0, N)), "pp-dashed") + arrow(...at([0, 0, 0]), ...at(mix(94, L, 0, L)), "pp-a") + arrow(...at([0, 0, 0]), ...at(w), "pp-c") + tag(at(mix(105, L, 0, L)), sym("L")) + tag(at(mix(136, N, 0, N)), "axis") + tag(at(mix(1.32, w, 0, w)), sym("ω"));
    }, tag = ([x, y]: Pt, s: string): string => text(x, y + 5, s, "middle", s === "axis" ? "pp-small pp-on" : "pp-on");
    const lean = (q: number, th: number): V3 => [Math.sin(th) * Math.cos(q), Math.sin(th) * Math.sin(q), Math.cos(th)], body = Math.PI / 2 - psi;
    return draw(88, lean(f, theta), [-Math.sin(f), Math.cos(f), 0], [0, 0, 1], psi, false) + draw(272, [0, 0, 1], [1, 0, 0], lean(body, theta), 0, true) + text(88, 222, "seen from outside", "middle", "pp-small") + text(272, 222, "seen from the plate", "middle", "pp-small");
  },
};
/** A top with I₁ = Mgh = 1, let go at the angle `from` with the spin p_ψ and no other motion: four nods in one turn round the vertical. */
export const TOP = { from: 30 * DEG, spin: 2.516338579134754, nods: 4 };
export const topV = (th: number): number => (TOP.spin * (Math.cos(TOP.from) - Math.cos(th))) ** 2 / (2 * Math.sin(th) ** 2) + Math.cos(th);
export const topTurn = (th: number): number => (TOP.spin * (Math.cos(TOP.from) - Math.cos(th))) / Math.sin(th) ** 2;
/** Angle to the vertical, and angle round it, at equal steps through one nod. */
export function nod(steps = 400): Pt[] {
  const slope = (x: number): number => (topV(x + 1e-5) - topV(x - 1e-5)) / 2e-5, period = 3.4398248600557784, h = period / steps, out: Pt[] = [[TOP.from, 0]];
  let x = TOP.from, v = 0, f = 0;
  for (let i = 0; i < steps; i++) { v -= (h / 2) * slope(x); const y = x + h * v; f += (h * (topTurn(x) + topTurn(y))) / 2; x = y; v -= (h / 2) * slope(x); out.push([x, f]); }
  return out;
}
let nods: Pt[] | undefined;
const top: Picture = {
  entries: ["symmetric-top-effective-potential", "symmetric-top-precession"], title: "A nodding top as a ball in a valley", w: 360, h: 238, still: 1.2, loop: 8,
  alt: "Left: a spinning top leans over and circles the vertical. The end of its axis traces a wavy line, because the top nods as it circles. Right: a curve of V against theta with a valley, in which a ball rolls to and fro between two angles.",
  caption: "The top spins and is let go at a tilt of 30°. It sinks to 45°, circles, and rises again, over and over. On the right the same motion is a ball in the valley of V. At the top of each nod this top stops circling for an instant. Started another way, it circles steadily or makes loops. There is no friction.",
  draw(t) {
    nods ??= nod();
    const all = nods, at = (s: number): Pt => { const k = Math.floor(s + 1e-9), i = (s - k) * 400, j = Math.min(399, Math.floor(i)), [a, b] = all[j]!, [c, d] = all[j + 1]!; return [a + (c - a) * (i - j), TURN / 4 * k + b + (d - b) * (i - j)]; }, view = seen(112, 212), end = ([th, f]: Pt, r: number): V3 => [r * Math.sin(th) * Math.cos(f), r * Math.sin(th) * Math.sin(f), r * Math.cos(th)];
    const now = at(t / 2), N = end(now, 1), u: V3 = [-Math.sin(now[1]), Math.cos(now[1]), 0], v = cross(N, u), h = 84, rim = range(0, TURN, 48).map((q) => view(mix(1, mix(h, N, 34 * Math.cos(q), u), 34 * Math.sin(q), v))), tip = view([0, 0, 0]), [ax, ay] = view(mix(h, N, 0, N));
    const off = rim.map(([x, y]) => (ax - tip[0]) * (y - tip[1]) - (ay - tip[1]) * (x - tip[0])), left = rim[off.indexOf(Math.min(...off))]!, right = rim[off.indexOf(Math.max(...off))]!, nose = view(end(now, 150)), gx = 240, gy = 200, X = (th: number): number => gx + (th / DEG - 22) * 3.1, Y = (V: number): number => 170 - (V - 0.72) * 560;
    return line(20, 212, 204, 212, "pp-ground") + line(112, 212, 112, 20, "pp-thin pp-dash") + path(range(0, 4, 160).map((s) => view(end(at(s), 150))), "pp-b") + area([tip, left, right], "pp-block") + area(rim, "pp-nut") + line(ax, ay, ...nose, "pp-ground") + dot(...nose, 5, "pp-a pp-full") + (Math.abs(nose[0] - 112) > 40 && nose[1] < 125 ? arc(112, 212, 112, Math.PI / 2 - 0.01, Math.PI / 2 - Math.atan2(nose[0] - 112, 212 - nose[1]), "pp-line") + text(112 + 128 * Math.sin(Math.atan2(nose[0] - 112, 212 - nose[1]) / 2), 212 - 128 * Math.cos(Math.atan2(nose[0] - 112, 212 - nose[1]) / 2), sym("θ"), "middle", "pp-on") : "")
      + arrow(gx - 8, gy, 354, gy, "pp-thin", 7) + arrow(gx - 8, gy, gx - 8, 40, "pp-thin", 7) + text(348, gy + 18, sym("θ")) + text(gx - 2, 48, sym("V"), "start") + path(range(25.2 * DEG, 53 * DEG, 60).map((a): Pt => [X(a), Y(topV(a))]).filter(([, y]) => y > 52), "pp-a") + line(X(TOP.from), Y(topV(TOP.from)), X(all[200]![0]), Y(topV(TOP.from)), "pp-thin pp-dash") + [TOP.from, all[200]![0]].map((a) => line(X(a), Y(topV(a)), X(a), gy + 4, "pp-thin pp-dash") + text(X(a), gy + 18, `${Math.round(a / DEG)}°`, "middle", "pp-small")).join("") + dot(X(now[0]), Y(topV(now[0])), 5.5, "pp-b pp-full");
  },
};

// ---------- coupled oscillators ----------
export const MODES = { join: 1.5, slow: 1, fast: 2 }; // κ′/κ, and the two frequencies in units of √(κ/m)
/** Two equal blocks between walls, moved by a and b from rest, on the level y. */
function pair(y: number, a: number, b: number, names: [string, string], springs = true): string {
  const x1 = 106 + a, x2 = 220 + b, w = 34;
  return line(12, y - 24, 12, y + 24, "pp-ground") + line(348, y - 24, 348, y + 24, "pp-ground") + coil(12, x1, y, 7, 8) + coil(x1 + w, x2, y, 7, 8) + coil(x2 + w, 348, y, 7, 8) + box(x1, y - 17, w, 34) + box(x2, y - 17, w, 34) + text(x1 + w / 2, y + 5, names[0]) + text(x2 + w / 2, y + 5, names[1])
    + (springs ? text((12 + x1) / 2, y - 15, sym("κ")) + text((x1 + w + x2) / 2, y - 15, `${sym("κ")}′`) + text((x2 + w + 348) / 2, y - 15, sym("κ")) : "");
}
const modes: Picture = {
  entries: ["coupled-oscillators-in-step", "coupled-oscillators-opposite", "normal-mode-condition"], title: "Two simple ways to swing", w: 360, h: 206, still: 0, loop: 4,
  alt: "Two rows, each with two equal blocks between walls, joined by three springs. In the top row both blocks move the same way together. In the bottom row they move in opposite directions, twice as fast.",
  caption: "In step, the middle spring keeps its length and does nothing. Moving oppositely, the blocks stretch and squeeze it by twice as much as the outer ones, so they are pulled back harder and swing faster. Here κ′ is 1.5 times κ, which makes the second way exactly twice as fast. There is no friction.",
  draw(t) {
    const a = 24 * Math.cos((TURN * t) / 4), b = 24 * Math.cos((2 * TURN * t) / 4), rest = (y: number): string => [123, 237].map((x) => line(x, y - 30, x, y + 26, "pp-thin pp-dash")).join("");
    return rest(40) + rest(142) + pair(40, a, a, [sym("m"), sym("m")]) + pair(142, -b, b, [sym("m"), sym("m")]) + text(180, 86, `in step, ${sym("ω", "2")}`) + text(180, 188, `opposite, ${sym("ω", "1")}`);
  },
};
export const BEATS = { fast: 6, slow: 5, join: ((6 / 5) ** 2 - 1) / 2 }; // swings of the two modes in the time shown, and the κ′/κ that gives them
const beats: Picture = {
  entries: ["coupled-oscillator-beats"], title: "The swing goes over and comes back", w: 360, h: 238, still: 2, loop: 8,
  alt: "Two equal blocks joined by springs, with a graph of the displacement of each. The right block starts with a wide swing that dies away while the left one starts to swing. Then the swing passes back.",
  caption: "Only the right block is pulled aside at the start. The weak spring in the middle passes the swing on to the left block and back again. When one swings most, the other is almost still. The dashed curve is the slow factor of the formula and the quick swing is the fast one. There is no friction.",
  draw(t) {
    const D = 27, p = (TURN * (BEATS.fast + BEATS.slow)) / 2 / 8, q = (TURN * (BEATS.fast - BEATS.slow)) / 2 / 8, x1 = (u: number): number => D * Math.sin(p * u) * Math.sin(q * u), x2 = (u: number): number => D * Math.cos(p * u) * Math.cos(q * u), gx = 44, X = (u: number): number => gx + u * 37;
    const strip = (y: number, f: (u: number) => number, env: (u: number) => number, name: string, cls: string): string => arrow(gx, y, 352, y, "pp-thin", 7) + line(gx, y - 32, gx, y + 32, "pp-thin") + [1, -1].map((s) => path(range(0, 8, 80).map((u) => [X(u), y - s * D * env(u)]), "pp-dashed")).join("") + path(range(0, 8, 260).map((u) => [X(u), y - f(u)]), cls) + dot(X(t), y - f(t), 5, `${cls} pp-full`) + text(gx - 8, y + 5, name, "end");
    return pair(32, x1(t), x2(t), ["1", "2"], false) + strip(110, x1, (u) => Math.sin(q * u), sym("x", "1"), "pp-b") + strip(186, x2, (u) => Math.cos(q * u), sym("x", "2"), "pp-a") + text(346, 229, sym("t"));
  },
};

// Added 26 December 2026.
/** An orbit under an inverse-square pull: u = 1/r against the angle, in units of the level about which it swings. */
export const BINET = { e: 0.5, p: 54, turns: 1.5 };
export const swingU = (psi: number): number => 1 + BINET.e * Math.cos(psi);
const binet: Picture = {
  entries: ["orbit-differential-equation"], title: "An orbit is a simple swing in 1/r", w: 360, h: 190, still: 1, loop: 6,
  alt: "Left: a body goes round an ellipse with the centre of force at one focus, joined to it by a line r at the angle psi. Right: u, which is one divided by r, against psi is a cosine wave about a dashed level. A dot runs along the wave in step with the body.",
  caption: "The equation uses u = 1/r in place of the distance r, and the angle ψ in place of the time. For a pull that falls with the square of the distance, its right side is a constant, the dashed level. So u swings about that level like a weight on a spring, once in each turn, and this wave is the ellipse on the left. The force must act along the line r and depend only on the distance, and the angular momentum must not be zero.",
  draw(t) {
    // The angle grows evenly here, not the time: the equation holds no time.
    const { p, turns } = BINET, psi = (TURN * t) / 6, cx = 122, cy = 96, at = (a: number): Pt => [cx + (p / swingU(a)) * Math.cos(a), cy - (p / swingU(a)) * Math.sin(a)], [x, y] = at(psi), gx = 208, gy = 160, k = 72, X = (a: number): number => gx + (134 * a) / (TURN * turns), Y = (a: number): number => gy - k * swingU(a), m = psi / 2, near = p / 1.5;
    return path(range(0, TURN, 120).map(at), "pp-line") + line(cx, cy, cx + near, cy, "pp-thin pp-dash") + arc(cx, cy, 17, 0, psi, "pp-line") + (psi < 0.6 ? "" : text(cx + 29 * Math.cos(m), cy - 29 * Math.sin(m) + 5, sym("ψ"), "middle", "pp-on")) + line(cx, cy, x, y, "pp-b") + dot(cx, cy, 5, "pp-block") + dot(x, y, 6, "pp-a pp-full") + text(cx + (p / swingU(psi)) * 0.72 * Math.cos(psi) - 12 * Math.sin(psi), cy - (p / swingU(psi)) * 0.72 * Math.sin(psi) - 12 * Math.cos(psi) + 5, sym("r"), "middle", "pp-on")
      + axes(gx, gy, 146, 136, "", sym("u")) + text(gx + 142, gy + 19, sym("ψ")) + line(gx, gy - k, gx + 138, gy - k, "pp-thin pp-dash") + path(range(0, TURN * turns, 90).map((a): Pt => [X(a), Y(a)]), "pp-a") + line(X(psi), gy, X(psi), Y(psi), "pp-b") + dot(X(psi), Y(psi), 6, "pp-a pp-full") + line(X(TURN), gy, X(TURN), gy + 5, "pp-line") + text(X(TURN), gy + 19, "one turn", "middle", "pp-small") + text(gx, gy + 19, "0", "middle", "pp-small");
  },
};

export const FRAMES: Picture[] = [
  valley, nudged, family, lenz, equalAreas, stars, miss, volley, rings, target, puck, walk, slide, carousel, tower, foucault, skew, flip, wobble, top, modes, beats,
  binet,
];
