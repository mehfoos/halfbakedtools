// Spaceflight and planets: orbits, flybys, manoeuvres, tides, atmospheres and planets of other stars.
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
type V3 = [number, number, number];
const TURN = 2 * Math.PI;
const oval = (x: number, y: number, rx: number, ry: number, cls: string): string => path(range(0, TURN, 90).map((u) => [x + rx * Math.cos(u), y + ry * Math.sin(u)]), cls);
/** A turning arrow about (x, y), from direction a to direction b, anticlockwise when b is larger. */
function swirl(x: number, y: number, r: number, a: number, b: number, cls: string): string {
  const s = Math.sign(b - a), at = (u: number): Pt => [x + r * Math.cos(u), y - r * Math.sin(u)], c = b - (s * 9) / r;
  return arc(x, y, r, a, c, cls) + arrow(...at(c - (s * 2) / r), ...at(b), cls, 9);
}
const cross = (x: number, y: number): string => line(x - 6, y, x + 6, y, "pp-b") + line(x, y - 6, x, y + 6, "pp-b");

// ---------- closed orbits ----------
/** Eccentric anomaly E from the mean anomaly: Kepler's equation M_e = E − e sin E. */
export function eccentric(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 60; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}
/** Place in an orbit with a = 1, from the orbited body, after a share f of the period, with the closest point on the right. */
export function place(f: number, e: number): { x: number; y: number; r: number } {
  const E = eccentric(TURN * f, e);
  return { x: Math.cos(E) - e, y: Math.sqrt(1 - e * e) * Math.sin(E), r: 1 - e * Math.cos(E) };
}
/** An ellipse about the orbited body at (x, y), with its closest point in the direction w. */
const ellipse = (x: number, y: number, a: number, e: number, cls: string, w = 0): string => path(range(0, TURN, 120).map((E) => { const p = a * (Math.cos(E) - e), q = a * Math.sqrt(1 - e * e) * Math.sin(E); return [x + p * Math.cos(w) - q * Math.sin(w), y - p * Math.sin(w) - q * Math.cos(w)]; }), cls);

/** Parts of the velocity, in units of μ/h, for the eccentricity e at the true anomaly nu. */
export const SPLIT = { e: 0.5, across: (nu: number): number => 1 + 0.5 * Math.cos(nu), along: (nu: number): number => 0.5 * Math.sin(nu) };
const split: Picture = {
  entries: ["orbit-perpendicular-velocity", "orbit-radial-velocity", "flight-path-angle", "ellipse-orbit-radius"], title: "The two parts of the velocity on an orbit", w: 360, h: 214, still: 1.1, loop: 8,
  alt: "Left: a satellite goes round an ellipse with its velocity split into two parts, one along the line r to the planet and one across it. Right: the same arrows, turned so that the planet is always straight below. The angle phi between the velocity and the level part is marked.",
  caption: "Left: the satellite at its distance r and at the angle ν from the closest point, with its velocity split in two. Right: the same arrows with the planet always straight below, so v⊥ is level and v_r is how fast r grows. On the way out the satellite climbs and φ is above zero, and on the way back it sinks. At the closest and at the farthest point v_r and φ are zero.",
  draw(t) {
    const a = 88, { e, across, along } = SPLIT, fx = 142, fy = 107, P = place(t / 8, e), nu = Math.atan2(P.y, P.x), x = fx + a * P.x, y = fy - a * P.y, c = Math.cos(nu), s = Math.sin(nu), vp = across(nu), vr = along(nu), k = 30, K = 62, ox = 338, oy = 112, full = nu < 0 ? nu + TURN : nu;
    const phi = Math.atan2(vr, vp), show = Math.abs(phi) > 7 * DEG, up = vr >= 0 ? 1 : -1;
    return ellipse(fx, fy, a, e, "pp-thin") + line(fx, fy, fx + a * (1 - e), fy, "pp-thin pp-dash") + arc(fx, fy, 17, 0, full, "pp-line") + (full > 0.8 ? text(fx + 27 * Math.cos(full / 2), fy - 27 * Math.sin(full / 2) + 5, sym("ν"), "middle", "pp-on") : "") + line(fx, fy, x, y, "pp-line") + dot(fx, fy, 6, "pp-block")
      + text(fx + a * P.r * 0.62 * c - 11 * s, fy - a * P.r * 0.62 * s - 11 * c + 5, sym("r"), "middle", "pp-on")
      + vector(x, y, -k * vp * s, -k * vp * c, "pp-c pp-dash") + vector(x, y, k * vr * c, -k * vr * s, "pp-b") + vector(x, y, k * (vr * c - vp * s), -k * (vr * s + vp * c), "pp-a") + dot(x, y, 5.5, "pp-a pp-full")
      + line(228, 24, 228, 190, "pp-thin") + text(292, 36, `${sym("φ")} = ${String(Math.round(phi / DEG) || 0).replace("-", "−")}°`) + vector(ox, oy, -K * vp, 0, "pp-c pp-dash") + vector(ox - K * vp, oy, 0, -K * vr, "pp-b") + vector(ox, oy, -K * vp, -K * vr, "pp-a") + dot(ox, oy, 5.5, "pp-a pp-full")
      + text(ox - K * vp * 0.5, oy + (up > 0 ? 19 : -9), sym("v", "⊥")) + (show ? text(ox - K * vp * 0.5 + 8, oy - K * vr * 0.5 - up * 14 + 5, sym("v")) + text(ox - K * vp - 11, oy - K * vr * 0.5 + 5, sym("v", "r")) + arc(ox, oy, Math.min(26, 0.5 * K * vp), Math.PI - phi, Math.PI, "pp-line") + (K * vp > 50 && Math.abs(phi) > 24 * DEG ? text(ox - 37 * Math.cos(phi / 2), oy - 37 * Math.sin(phi / 2) + 5, sym("φ"), "middle", "pp-on") : "") : "")
      + arrow(ox, oy + 34, ox, oy + 62, "pp-thin", 7) + text(ox - 8, oy + 56, "to the planet", "end", "pp-small");
  },
};
/** Energies per mass in units of μ/a: gravity, and the whole of the orbit. */
export const ENERGY = { e: 0.5, U: (r: number): number => -1 / r, E: -0.5 };
const deposit: Picture = {
  entries: ["vis-viva-equation"], title: "Speed fills the gap up to the energy line", w: 360, h: 226, still: 1.1, loop: 8,
  alt: "Left: a satellite on an ellipse, at the distance r from a planet. Right: a curve of the energy of gravity rises with the distance. An upright arrow leads from the curve to a level line E. It is long when the satellite is near and short when it is far.",
  caption: "The curve is the energy of gravity per unit of mass, −μ/r, counted from zero far away. The level line is the energy E of the orbit, which never changes. The gap between them is v²/2. Near the planet the gap is large, so the satellite is fast. A closed orbit has E below zero.",
  draw(t) {
    const a = 68, { e, U, E } = ENERGY, P = place(t / 8, e), fx = 108, fy = 116, x = fx + a * P.x, y = fy - a * P.y, gx = 208, gy = 32, px = 86, py = 82, X = gx + P.r * px, Y = (u: number): number => gy - u * py;
    return ellipse(fx, fy, a, e, "pp-thin") + line(fx, fy, x, y, "pp-line") + text(fx + (a * P.x) / 2 - (P.y / P.r) * 11, fy - (a * P.y) / 2 - (P.x / P.r) * 11 + 5, sym("r"), "middle", "pp-on") + dot(fx, fy, 6, "pp-block") + dot(x, y, 5.5, "pp-a pp-full")
      + arrow(gx, gy, 356, gy, "pp-thin", 7) + line(gx, gy, gx, 216, "pp-thin") + text(gx - 7, gy + 5, "0", "end") + text(348, gy - 8, sym("r")) + path(range(0.455, 1.68, 60).map((r) => [gx + r * px, Y(U(r))]), "pp-a") + line(gx, Y(E), 352, Y(E), "pp-c pp-dash") + text(gx - 7, Y(E) + 5, sym("E"), "end")
      + line(X, gy, X, Y(E), "pp-thin pp-dots") + vector(X, Y(U(P.r)), 0, Y(E) - Y(U(P.r)), "pp-b") + dot(X, Y(U(P.r)), 5, "pp-a pp-full") + text(300, 186, `gap: ${sym("v")}²/2`) + text(300, 206, `curve: −${sym("μ")}/${sym("r")}`);
  },
};
export const LONG = { a: 136, e: 0.75 };
const lengths: Picture = {
  entries: ["periapsis-distance", "apoapsis-distance", "ellipse-semi-major-axis", "ellipse-eccentricity-distances"], title: "The closest and the farthest point", w: 360, h: 238, still: 0,
  alt: "A long ellipse with a planet close to its right end. Below it, the long distance r a from the planet to the left end and the short distance r p to the right end are marked. Together they are as long as the ellipse. The centre halves this length into two parts a.",
  caption: "The two distances are measured from the centre of the planet, and together they make up the whole length 2a. In this orbit r_a is seven times r_p, which gives an eccentricity of 0.75. If the two were equal, the planet would be in the middle and the orbit a circle. For a transfer orbit the page writes a_t, r_ta and r_tp for the same lengths.",
  draw() {
    const { a, e } = LONG, cx = 180, cy = 100, fx = cx + a * e, y = 208;
    return line(cx - a, cy, cx - a, y + 6, "pp-thin pp-dash") + line(cx + a, cy, cx + a, y + 6, "pp-thin pp-dash") + line(fx, cy, fx, y + 6, "pp-thin pp-dash") + ellipse(fx, cy, a, e, "pp-a") + span(cx - a, cy, cx, cy, sym("a"), -1) + line(cx, cy, cx + a, cy, "pp-line") + text(cx + 52, cy - 9, sym("a"), "middle", "pp-on") + line(cx + a, cy - 5, cx + a, cy + 5, "pp-line")
      + dot(fx, cy, 7, "pp-block") + span(cx - a, y, fx, y, sym("r", "a")) + span(fx, y, cx + a, y, sym("r", "p"));
  },
};
export const HALF = { a: 126, e: 0.6, b: 126 * 0.8, p: 126 * 0.64 };
const widths: Picture = {
  entries: ["ellipse-semi-minor-axis", "ellipse-orbit-parameter", "orbit-parameter"], title: "Half the width, and the parameter p", w: 360, h: 226, still: 0,
  alt: "An ellipse with a planet to the right of its centre. A shaded right-angled triangle joins the centre, the planet and the top of the ellipse. Its sides are a times e, b and a. From the planet, a line p runs straight down to the orbit.",
  caption: "The distance from the planet to the top of the ellipse is exactly a, half of the whole length. With the side ae, Pythagoras then gives half of the short width, b. The parameter p is the distance to the orbit at right angles to the long axis. It sets the size of every orbit, also of one that is not closed.",
  draw() {
    const { a, e, b, p } = HALF, cx = 172, cy = 113, fx = cx + a * e;
    return ellipse(fx, cy, a, e, "pp-line") + line(cx - a, cy, cx + a, cy, "pp-thin pp-dash") + area([[cx, cy], [fx, cy], [cx, cy - b]]) + line(cx, cy, cx, cy - b, "pp-c") + line(cx, cy, fx, cy, "pp-line") + line(fx, cy, cx, cy - b, "pp-a") + line(fx, cy, fx, cy + p, "pp-b") + path([[cx + 10, cy], [cx + 10, cy - 10], [cx, cy - 10]], "pp-thin") + path([[fx - 14, cy], [fx - 14, cy + 14], [fx, cy + 14]], "pp-thin")
      + dot(fx, cy, 7, "pp-block") + dot(cx, cy, 3, "pp-line pp-full") + text(cx - 10, cy - b / 2 + 5, sym("b"), "end") + text((cx + fx) / 2 + 9, cy - b / 2 - 5, sym("a"), "start") + text((cx + fx) / 2, cy + 18, `${sym("a")}${sym("e")}`, "middle", "pp-on") + text(fx + 9, cy + p / 2 + 5, sym("p"), "start");
  },
};
export const EQUAL = { a: 88, e: [0, 0.5, 0.8] };
const equalLength: Picture = {
  entries: ["ellipse-specific-energy", "elliptical-orbit-speed"], title: "Equally long orbits have the same energy", w: 360, h: 208, still: 1.2, loop: 6,
  alt: "A circle and two ellipses, one of them thin, go round the same planet. All three are equally long. Three satellites start together on the right and are back there at the same moment. Dots mark where the ellipses cross the circle.",
  caption: "All three orbits have the same length 2a, so they have the same energy per unit of mass, and one turn takes the same time. The speed depends only on a and on the distance r. Where an ellipse crosses the circle (small dots), its satellite is therefore exactly as fast as the one on the circle, but it goes in another direction.",
  draw(t) {
    const { a, e } = EQUAL, x = 232, y = 104, look = [["pp-line", 74], ["pp-a", 0], ["pp-b", 0]] as const;
    return e.map((q, i) => { const P = place(t / 6, q), cls = look[i]![0], b = a * Math.sqrt(1 - q * q); return ellipse(x, y, a, q, `${cls}${i === 2 ? " pp-dash" : ""}`) + (i ? [-1, 1].map((s) => dot(x - a * q, y + s * b, 3, `${cls} pp-full`)).join("") : "") + dot(x + a * P.x, y - a * P.y, 6.5, `${cls} pp-full`); }).join("") + dot(x, y, 7, "pp-block")
      + text(x + 62, y - 74, `${sym("e")} = 0`, "start") + text(x - a * 1.5 + 14, y - 58, "0.5", "end") + text(x - a * 1.8 - 4, y - 12, "0.8", "end");
  },
};
export const ENDS = { rp: 52, ra: 156, vp: 66, va: 22 };
const ends: Picture = {
  entries: ["periapsis-speed", "apoapsis-speed", "ellipse-angular-momentum", "specific-angular-momentum"], title: "Three times as far, a third of the speed", w: 360, h: 206, still: 0,
  alt: "An ellipse with its planet nearer the right end. At the closest point the velocity arrow is long, and at the farthest point it is a third as long. Two shaded rectangles, distance times speed, one short and tall and one long and low, have the same area.",
  caption: "The arrows are velocities. The two shaded rectangles are distance times speed at the two ends, and they are equally large. This area is h, the angular momentum per unit of mass. At the two ends the satellite moves straight across the line to the planet. Anywhere else only that part of its velocity counts. For a transfer orbit the page writes h_t.",
  draw() {
    const { rp, ra, vp, va } = ENDS, a = (rp + ra) / 2, e = (ra - rp) / (ra + rp), fx = 226, y = 103;
    return area([[fx, y], [fx + rp, y], [fx + rp, y - vp], [fx, y - vp]], "pp-area-b") + area([[fx, y], [fx - ra, y], [fx - ra, y + va], [fx, y + va]]) + ellipse(fx, y, a, e, "pp-line") + line(fx - ra, y, fx + rp, y, "pp-thin") + dot(fx, y, 7, "pp-block")
      + arrow(fx + rp, y, fx + rp, y - vp, "pp-b") + arrow(fx - ra, y, fx - ra, y + va, "pp-a") + dot(fx + rp, y, 5.5, "pp-b pp-full") + dot(fx - ra, y, 5.5, "pp-a pp-full") + text(fx + rp + 9, y - vp / 2 + 5, sym("v", "p"), "start") + text(fx - ra - 9, y + va / 2 + 9, sym("v", "a"), "end") + text(fx + rp / 2, y - vp / 2 + 5, sym("h")) + text(fx - ra / 2, y + va / 2 + 6, sym("h")) + text(fx + rp / 2 + 4, y + 18, sym("r", "p")) + text(fx - ra / 2, y - 8, sym("r", "a"));
  },
};
export const GEO = { ratio: 42164 / 6378, low: 0.5 ** (2 / 3) }; // radius in Earth radii, and the radius for two turns a day as a share of it
const hover: Picture = {
  entries: ["geostationary-orbit-radius"], title: "Turning in step with Earth", w: 360, h: 232, still: 1.4, loop: 8,
  alt: "Earth seen from above the North Pole, with a mark on its equator. A satellite far out goes round once while Earth turns once, so it stays above the mark. A second satellite nearer to Earth goes round twice in that time.",
  caption: "We look down on the North Pole. The outer satellite stays over the marked place, because it takes as long for one round as Earth does for one turn. Nearer to Earth a satellite runs ahead, and further out it falls behind. The sizes of Earth and of both orbits are to scale: r_GEO is about 6.6 Earth radii.",
  draw(t) {
    const x = 180, y = 116, r = 105, w = (TURN * t) / 8, at = (q: number, a: number): Pt => [x + q * Math.cos(a), y - q * Math.sin(a)], [sx, sy] = at(r, w), R = r / GEO.ratio, below: Pt = [x + 66 * Math.cos(w) + 23 * Math.sin(w), y - 66 * Math.sin(w) + 17 * Math.cos(w)];
    return dot(x, y, r, "pp-thin") + dot(x, y, r * GEO.low, "pp-thin pp-dash") + line(...at(R, w), sx, sy, "pp-line") + dot(x, y, R, "pp-block") + line(x, y, ...at(R, w), "pp-a pp-thick") + dot(...at(r * GEO.low, 2 * w), 5, "pp-b pp-full") + dot(sx, sy, 6.5, "pp-a pp-full") + text(below[0], below[1] + 5, sym("r", "GEO"), "middle", "pp-on")
      + text(8, 20, "outer: one round", "start", "pp-small") + text(8, 220, "inner: two rounds", "start", "pp-small") + text(352, 20, `after ${Math.floor((24 * t) / 8 + 1e-9)} hours`, "end", "pp-small");
  },
};
export const HANDS = { e: 0.6, R: 98 };
const hands: Picture = {
  entries: ["keplers-equation", "eccentric-anomaly", "mean-anomaly"], title: "An area that grows as evenly as time", w: 360, h: 216, still: 1, loop: 8,
  alt: "An ellipse inside a circle. A satellite on the ellipse and a point on the circle straight above or below it move together. The area between the planet, the closest point and the point on the circle is shaded. Beside it, a hand turns evenly on a dial marked M e.",
  caption: "The satellite is the full dot, and the ring on the circle is always straight above or below it. E is the angle of the ring, seen from the centre. The true anomaly ν is the angle of the satellite, seen from the planet. The shaded area grows evenly, just as the hand M_e turns. It is the slice of the circle for the angle E, corrected by a triangle: E − e sin E.",
  draw(t) {
    const { e, R } = HANDS, cx = 116, cy = 108, M = (TURN * t) / 8, E = eccentric(M, e), P = place(t / 8, e), fx = cx + R * e, qx = cx + R * Math.cos(E), qy = cy - R * Math.sin(E), x = fx + R * P.x, y = cy - R * P.y, nu = (Math.atan2(P.y, P.x) + TURN) % TURN, dx = 300, dy = 92, d = 38;
    return area([[fx, cy], ...range(0, E, 90).map((u): Pt => [cx + R * Math.cos(u), cy - R * Math.sin(u)])]) + dot(cx, cy, R, "pp-thin pp-dash") + ellipse(fx, cy, R, e, "pp-line") + line(cx, cy, cx + R, cy, "pp-thin") + line(qx, qy, qx, cy, "pp-thin pp-dots") + line(cx, cy, qx, qy, "pp-b") + line(fx, cy, x, y, "pp-a")
      + arc(cx, cy, 20, 0, E, "pp-b") + arc(fx, cy, 13, 0, nu, "pp-line") + (E > 0.5 ? text(cx + 32 * Math.cos(E / 2), cy - 32 * Math.sin(E / 2) + 5, sym("E"), "middle", "pp-on") : "") + (nu > 0.5 ? text(fx + 24 * Math.cos(nu / 2), cy - 24 * Math.sin(nu / 2) + 5, sym("ν"), "middle", "pp-on") : "")
      + dot(fx, cy, 5.5, "pp-block") + dot(cx, cy, 2.5, "pp-line pp-full") + dot(qx, qy, 5, "pp-b pp-nut") + dot(x, y, 6, "pp-a pp-full")
      + (M > 0.02 ? area([[dx, dy], ...range(0, M, 60).map((u): Pt => [dx + d * Math.cos(u), dy - d * Math.sin(u)])]) : "") + dot(dx, dy, d, "pp-line") + line(dx, dy, dx + d, dy, "pp-thin") + line(dx, dy, dx + d * Math.cos(M), dy - d * Math.sin(M), "pp-c") + dot(dx, dy, 3, "pp-line pp-full") + text(dx, dy + d + 24, sym("M", "e")) + text(dx, dy + d + 44, "even, like time", "middle", "pp-small");
  },
};

// ---------- open paths ----------
/** Place on a hyperbola with a = 1, from the planet: along the line to the closest point, and across it. */
export const pass = (F: number, e: number): Pt => [e - Math.cosh(F), Math.sqrt(e * e - 1) * Math.sinh(F)];
/** F from the mean anomaly of the hyperbola: M_h = e sinh F − F. */
export function hyperbolic(M: number, e: number): number {
  let lo = -20, hi = 20;
  for (let i = 0; i < 60; i++) { const F = (lo + hi) / 2; if (e * Math.sinh(F) - F < M) lo = F; else hi = F; }
  return (lo + hi) / 2;
}
export const PASS = { e: 1.6, end: 1.95 };
const rulers: Picture = {
  entries: ["hyperbolic-mean-anomaly", "hyperbolic-eccentric-anomaly", "hyperbolic-keplers-equation"], title: "A flyby and its two clocks", w: 360, h: 232, still: 3.7, loop: 6,
  alt: "A spacecraft flies past a planet on an open curve, with marks at equal steps of time. The marks are wider apart near the planet. Below are two scales. A pointer moves evenly along the scale M h. The pointer on the scale F is quicker in the middle than at the ends.",
  caption: "The marks on the path are equal steps of time. On the scale M_h they are evenly spaced, because M_h grows in step with time. On the scale F, which gives the place on the path, they are wide in the middle and close at the ends. Both numbers are zero at the closest point. Kepler's equation for a hyperbola translates one scale into the other.",
  draw(t) {
    const { e, end } = PASS, a = 40, x = 180, y = 50, top = e * Math.sinh(end) - end, k = 142 / top, at = (F: number): Pt => { const [p, q] = pass(F, e); return [x + a * q, y - a * p]; }, now = hyperbolic(top * (t / 3 - 1), e), steps = range(-top, top, 14);
    return path(range(-end, end, 90).map(at), "pp-line") + steps.map((M) => dot(...at(hyperbolic(M, e)), 2.6, "pp-a pp-full")).join("") + dot(x, y, 7, "pp-block") + dot(...at(now), 6.5, "pp-b pp-full")
      + ([["M", "h", 164, (M: number) => M], ["F", "", 206, (M: number) => hyperbolic(M, e)]] as const).map(([s, sub, Y, f]) => line(x - k * f(top), Y, x + k * f(top), Y, "pp-line") + steps.map((M) => line(x + k * f(M), Y - 5, x + k * f(M), Y + 5, "pp-a")).join("") + dot(x + k * f(top * (t / 3 - 1)), Y, 6, "pp-b pp-full") + text(x - k * f(top) - 10, Y + 5, sym(s, sub), "end") + text(x, Y + 19, "0", "middle", "pp-small")).join("");
  },
};
export const FLYBY = { e: 1.5, limit: Math.acos(-1 / 1.5), turn: 2 * Math.asin(1 / 1.5), aside: Math.sqrt(1.5 ** 2 - 1) };
const around: Picture = {
  entries: ["flyby-turn-angle", "hyperbola-asymptote-angle", "flyby-offset-distance"], title: "How a planet turns a spacecraft", w: 360, h: 226, still: 0,
  alt: "A spacecraft comes in from the left below a planet, is pulled round it and leaves almost straight up. Two dashed lines show the first and the last direction, with the angle delta between them. The distance y between the planet and the first line is marked, and so is the angle nu at the planet.",
  caption: "Without gravity the spacecraft would stay on the level dashed line and pass the planet at the distance y. The pull turns its path by the angle δ. Seen from the planet, the spacecraft moves from the closest point (small dot) towards the angle ν_∞, but never quite reaches it. The path is drawn as the planet sees it.",
  draw() {
    const { e, limit, turn, aside } = FLYBY, a = 68, x = 146, y = 104, w = limit - Math.PI, at = (F: number): Pt => { const [p, q] = pass(F, e); return [x + a * (p * Math.cos(w) - q * Math.sin(w)), y - a * (p * Math.sin(w) + q * Math.cos(w))]; }, cx = x + a * e * Math.cos(w), cy = y - a * e * Math.sin(w), pts = range(-4, 4, 400).map(at).filter(([p, q]) => p > 8 && q > 8), end = pts[pts.length - 1]!, start = pts[0]!, out = (px: number, py: number, L: number): Pt => [px + L * Math.cos(turn), py - L * Math.sin(turn)];
    return line(8, cy, 352, cy, "pp-dashed") + line(cx, cy, ...out(cx, cy, 170), "pp-dashed") + line(x, y, ...out(x, y, 88), "pp-thin pp-dash") + line(x, y, ...at(0), "pp-thin") + path(pts, "pp-a") + arrow(start[0], start[1], start[0] + 30, start[1] + 1, "pp-a") + arrow(...pts[pts.length - 22]!, ...end, "pp-a")
      + arc(x, y, 24, w, turn, "pp-line") + text(x + 30, y - 24, sym("ν", "∞"), "start", "pp-on") + arc(cx, cy, 40, 0, turn, "pp-line") + text(cx + 55 * Math.cos(turn / 2), cy - 55 * Math.sin(turn / 2) + 5, sym("δ")) + line(40, y, x - 14, y, "pp-thin pp-dots") + span(52, y, 52, cy, sym("y"), 1) + dot(x, y, 10, "pp-block") + dot(...at(0), 3.5, "pp-a pp-full");
  },
};
export const FAST = [1, 2, 3].map((v) => ({ v, e: 1 + 0.2 * v * v })); // the same closest distance, and r_p v_∞²/μ = 0.2 for the slowest
const three: Picture = {
  entries: ["flyby-eccentricity", "flyby-turn-angle"], title: "The faster the pass, the straighter the path", w: 360, h: 186, still: 0,
  alt: "Three open paths go past the same planet and share one closest point above it. The slowest spacecraft is turned sharply, the one with twice the speed less, and the one with three times the speed least.",
  caption: "All three pass at the same closest distance. Their speeds very far away are in the ratio 1 to 2 to 3, so e − 1 grows as 1 to 4 to 9. The slowest one is turned by 113°, the next by 67° and the fastest by 42°. The planet's pull is the same, but the fast ones spend less time near it.",
  draw() {
    const x = 180, y = 62, rp = 32, look = ["pp-a", "pp-c pp-dash", "pp-b pp-dots"], tag: Pt[] = [[90, 152], [8, 137], [8, 60]];
    return FAST.map(({ v, e }, i) => { const a = rp / (e - 1), pts = range(-5, 5, 800).map((F): Pt => { const [p, q] = pass(F, e); return [x + a * q, y - a * p]; }).filter(([p, q]) => p > 6 && p < 354 && q < 180); return path(pts, look[i]!) + text(360 - tag[i]![0], tag[i]![1], `${v > 1 ? v : ""}${sym("v", "∞")}`, "end") + text(tag[i]![0], tag[i]![1], i === 1 ? e.toFixed(1) : `${sym("e")} = ${e.toFixed(1)}`, "start"); }).join("") + line(x, y, x, y - rp, "pp-line") + text(x + 8, y - 11, sym("r", "p"), "start", "pp-on") + dot(x, y, 9, "pp-block") + dot(x, y - rp, 3.5, "pp-line pp-full");
  },
};
/** Speed at the distance r, in planet radii, in units of the escape speed at the surface, and the distance after the time s. */
export const coast = (r: number, far: number): number => Math.sqrt(far * far + 1 / r);
export const SPARE = Math.sqrt(1.1 ** 2 - 1); // what is left far away of 1.1 times the escape speed
function reach(s: number, far: number): number {
  let r = 1;
  const d = s / 400;
  for (let i = 0; i < 400; i++) r += d * coast(r + (d / 2) * coast(r, far), far);
  return r;
}
const spare: Picture = {
  entries: ["excess-and-escape-speed", "hyperbolic-excess-speed", "departure-periapsis-speed", "escape-speed"], title: "A little more at the start, a lot more far away", w: 360, h: 234, still: 4.8, loop: 5,
  alt: "Two probes leave a planet together. Below, their speeds fall as they move away. The one that left at the escape speed keeps slowing towards zero. The one that left 10 per cent faster levels off towards a dashed line at 46 per cent of the escape speed.",
  caption: "One probe leaves at exactly the escape speed v_esc. Gravity keeps slowing it, closer and closer to zero. The other starts only 10 per cent faster, but it always keeps almost 46 per cent of v_esc. That rest is v_∞. The squares of the speeds add up: 1.1² = 1² + 0.46². Only the planet's gravity acts, and the engines are off.",
  draw(t) {
    const x0 = 6, px = 38, gy = 206, py = 96, X = (r: number): number => x0 + r * px, end = 9, gx = X(1);
    let s = area(range(-90 * DEG, 90 * DEG, 40).map((u): Pt => [x0 + px * Math.cos(u), 44 - px * Math.sin(u)]), "pp-block") + axes(gx, gy, 308, 122, "", sym("v")) + text(352, gy + 19, "distance", "end", "pp-small") + line(gx, gy - SPARE * py, X(end), gy - SPARE * py, "pp-thin pp-dash") + line(gx - 5, gy - py, gx, gy - py, "pp-line") + text(gx - 7, gy - py + 13, sym("v", "esc"), "end") + text(gx - 7, gy - SPARE * py + 5, sym("v", "∞"), "end");
    for (const [far, cls, y] of [[SPARE, "pp-a", 32], [0, "pp-b", 58]] as const) { const r = reach(t * 2.35, far); s += path(range(1, end, 80).map((q) => [X(q), gy - py * coast(q, far)]), `${cls}${far ? "" : " pp-dash"}`) + dot(X(r), gy - py * coast(r, far), 5.5, `${cls} pp-full`) + dot(X(r), y, 5.5, `${cls} pp-full`) + line(gx, y, X(r) - 5, y, "pp-thin"); }
    return s + text(290, 130, "10 % faster", "middle", "pp-small") + text(200, 190, "just the escape speed", "middle", "pp-small");
  },
};

// ---------- manoeuvres ----------
export const BURNS = [0, 1, 2, 3].map((k) => ({ dv: k * Math.LN2, burnt: 1 - Math.exp(-k * Math.LN2) })); // Δv in units of I_sp g₀
const tanks: Picture = {
  entries: ["propellant-fraction"], title: "Each further step costs half of what is left", w: 360, h: 236, still: 0,
  alt: "Four columns of equal height stand for the mass of a spacecraft before a burn. The part that is burnt grows from nothing to a half, three quarters and seven eighths, for speed changes of 0, 0.69, 1.39 and 2.08 times I sp g nought.",
  caption: "Each column is the whole mass m before the burn. The empty part is the propellant that is used, Δm, and the filled part is what remains, the spacecraft itself included. I_sp g₀ is the speed of the exhaust, and each step of 0.69 times that speed halves the mass. So the propellant is 1, 3 and then 7 times as heavy as what remains: this ratio grows much faster than the change of speed. There is no gravity or air in this sum.",
  draw() {
    const y = 168, H = 140;
    return BURNS.map(({ dv, burnt }, i) => { const x = 66 + i * 74, h = H * (1 - burnt); return box(x, y - H, 46, H, "pp-dashed") + box(x, y - h, 46, h) + text(x + 23, i > 1 ? y - h - 9 : i ? y - H + 40 : y - H / 2 + 5, i ? `${sym("Δ")}${sym("m")}` : sym("m")) + text(x + 23, y - H - 8, ["0", "½", "¾", "⅞"][i]!) + text(x + 23, y + 19, dv ? dv.toFixed(2) : "0"); }).join("") + line(56, y, 344, y, "pp-ground") + text(52, y - H - 8, "burnt", "end", "pp-small") + text(202, y + 44, `${sym("Δ")}${sym("v")} in units of ${sym("I", "sp")} ${sym("g", "0")}`);
  },
};
/** Transfer between circles of radius r1 and r2, with μ = 1: speeds before and after each burn, and the times. */
export const HOHMANN = (() => {
  const r1 = 42, r2 = 105, a = (r1 + r2) / 2, u = 1 / Math.sqrt(r1), v = (r: number, half: number): number => Math.sqrt(2 / r - 1 / half) / u;
  return { r1, r2, a, vi: 1, vtp: v(r1, a), vta: v(r2, a), vf: v(r2, r2), time: Math.PI * a ** 1.5 };
})();
const transfer: Picture = {
  entries: ["hohmann-transfer-delta-v", "hohmann-transfer-time", "ellipse-semi-major-axis"], title: "Two burns from one circle to another", w: 360, h: 232, still: 2.7, loop: 6,
  alt: "Left: a spacecraft on a small circle switches to half of an ellipse, which takes it to a large circle on the other side of the planet. Right: at the first burn the speed grows from v i to v t p, and at the second from v t a to v f. The two gains are drawn thick.",
  caption: "Both burns push the spacecraft forwards and are very short. The first starts the ellipse. On the way out gravity slows the spacecraft, so it arrives slower than the large circle needs, and the second burn makes up the difference. Δv is the sum of the two thick pieces. The flight takes half of one full turn on the ellipse. Both circles are in one plane.",
  draw(t) {
    const { r1, r2, a, vtp, vta, vf, time } = HOHMANN, x = 114, y = 116, k = time / 3.4, s = t * k, first = 1.1 * k, e = (r2 - r1) / (r2 + r1), K = 74, gx = 262;
    let p: Pt;
    if (s < first) { const w = (s - first) / r1 ** 1.5; p = [r1 * Math.cos(w), r1 * Math.sin(w)]; } else if (s < first + time) { const q = place((s - first) / (2 * time), e); p = [a * q.x, a * q.y]; } else { const w = Math.PI + (s - first - time) / r2 ** 1.5; p = [r2 * Math.cos(w), r2 * Math.sin(w)]; }
    const row = (Y: number, from: number, to: number, l1: string, l2: string): string => arrow(gx, Y, gx + K * from, Y, "pp-a") + text(gx - 8, Y + 5, l1, "end") + line(gx, Y + 26, gx + K * from, Y + 26, "pp-a") + line(gx + K * from, Y + 26, gx + K * to, Y + 26, "pp-b pp-thick") + line(gx + K * to, Y + 20, gx + K * to, Y + 32, "pp-b") + line(gx + K * from, Y - 7, gx + K * from, Y + 34, "pp-thin pp-dots") + text(gx - 8, Y + 31, l2, "end");
    return dot(x, y, r1, "pp-line") + dot(x, y, r2, "pp-line") + path(range(0, Math.PI, 90).map((E) => [x + a * (Math.cos(E) - e), y - a * Math.sqrt(1 - e * e) * Math.sin(E)]), "pp-c pp-dash") + dot(x, y, 8, "pp-block") + dot(x + r1, y, 4, "pp-b pp-full") + dot(x - r2, y, 4, "pp-b pp-full") + text(x + r1 + 12, y + 5, "1", "middle", "pp-on") + text(x - r2 + 13, y + 5, "2", "middle", "pp-on") + dot(x + p[0], y - p[1], 6.5, "pp-a pp-full")
      + text(234, 34, "speeds at burn 1", "start", "pp-small") + row(54, 1, vtp, sym("v", "i"), sym("v", "tp")) + text(234, 136, "speeds at burn 2", "start", "pp-small") + row(156, vta, vf, sym("v", "ta"), sym("v", "f"));
  },
};
export const TILT = { v1: 1.6, v2: 3.07, deg: 28.6 }; // km/s: example values; no record or source of the tool holds them
const tilt: Picture = {
  entries: ["plane-change-delta-v", "pure-plane-change-delta-v"], title: "Turning a velocity costs a lot", w: 360, h: 172, still: 0,
  alt: "Two triangles of arrows. Left: a short arrow v1 and a longer arrow v2, 28.6 degrees apart, with the arrow delta v from the tip of the first to the tip of the second. Right: two equal arrows v, 60 degrees apart. The arrow between their tips is as long as they are.",
  caption: "The arrows are velocities, drawn from one point: before and after the burn. Δv leads from the first tip to the second. Left: the burn changes speed and direction at once. Right: only the direction changes. For a tilt of 60° the change is as large as the whole speed. The burn is made where the spacecraft moves neither towards nor away from the planet.",
  draw() {
    const { v1, v2, deg } = TILT, k = 43, y = 138, x = 18, d = deg * DEG, X = 218, L = 112, tip: Pt = [x + k * v1 * Math.cos(d), y - k * v1 * Math.sin(d)], q: Pt = [X + L / 2, y - L * Math.sin(60 * DEG)];
    return arrow(x, y, x + k * v2, y, "pp-a") + arrow(x, y, ...tip, "pp-c") + arrow(...tip, x + k * v2, y, "pp-b") + arc(x, y, 30, 0, d, "pp-line") + text(x + 41 * Math.cos(d / 2), y - 41 * Math.sin(d / 2) + 5, sym("δ")) + text(x + 26, y - 30, sym("v", "1"), "end") + text(x + 74, y + 19, sym("v", "2")) + text((tip[0] + x + k * v2) / 2 + 12, y - 28, `${sym("Δ")}${sym("v")}`)
      + arrow(X, y, X + L, y, "pp-a") + arrow(X, y, ...q, "pp-c") + arrow(...q, X + L, y, "pp-b") + arc(X, y, 28, 0, 60 * DEG, "pp-line") + text(X + 45, y - 19, "60°") + text(X + L / 4 - 11, y - 48, sym("v"), "end") + text(X + L / 2, y + 19, sym("v")) + text(X + 0.75 * L + 8, y - 50, sym("Δ") + sym("v", "δ"), "start");
  },
};
export const LAUNCH = { lat: 28.6, azimuth: [90, 45], tilt: [28.6, Math.acos(Math.cos(28.6 * DEG) * Math.sin(45 * DEG)) / DEG] };
const launch: Picture = {
  entries: ["launch-azimuth"], title: "Two launches from the same place", w: 360, h: 226, still: 0,
  alt: "A globe with its equator and a launch site north of it. Two rings go round the globe through that site. The one for a launch to the east is tilted by 28.6 degrees against the equator. The one for a launch to the north-east is tilted by 51.6 degrees.",
  caption: "The launch site is at a latitude φ of 28.6°, an example. Every orbit goes round the centre of Earth, so it must cross the equator. A launch to the east (A = 90°) gives the smallest tilt, 28.6°. A launch to the north-east (A = 45°) gives 51.6°. The direction is that of the flight when the spacecraft enters its orbit.",
  draw() {
    const cx = 128, cy = 113, R = 92, f = LAUNCH.lat * DEG, l = 25 * DEG, v = 12 * DEG, s: V3 = [Math.cos(f), 0, Math.sin(f)];
    const see = ([a, b, c]: V3, k = 1): { p: Pt; front: boolean } => ({ p: [cx + k * R * (-a * Math.sin(l) + b * Math.cos(l)), cy - k * R * (-a * Math.sin(v) * Math.cos(l) - b * Math.sin(v) * Math.sin(l) + c * Math.cos(v))], front: a * Math.cos(v) * Math.cos(l) + b * Math.cos(v) * Math.sin(l) + c * Math.sin(v) > 0 });
    const ring = (at: (u: number) => V3, cls: string): string => { const pts = range(0, TURN, 180).map((u) => see(at(u))), i = pts.findIndex((q, j) => q.front && !pts[(j + 179) % 180]!.front); return path(range(0, 90, 90).map((j) => pts[(i + j) % 180]!.p), cls); };
    const orbit = (A: number) => (u: number): V3 => { const c = Math.cos(u), d = Math.sin(u), E = Math.sin(A * DEG), N = Math.cos(A * DEG); return [c * s[0] - d * N * Math.sin(f), d * E, c * s[2] + d * N * Math.cos(f)]; };
    const site = see(s).p, go = (A: number): Pt => see(orbit(A)(0.42)).p;
    return dot(cx, cy, R, "pp-block") + ring((u) => [Math.cos(u), Math.sin(u), 0], "pp-line") + ring(orbit(90), "pp-a") + ring(orbit(45), "pp-b pp-dash") + arrow(...see(orbit(90)(0.36)).p, ...go(90), "pp-a", 11) + arrow(...see(orbit(45)(0.36)).p, ...go(45), "pp-b", 11) + dot(...site, 5, "pp-line pp-full")
      + text(cx - 40, cy + 40, "equator", "middle", "pp-small") + text(236, 60, "to the north-east:", "start", "pp-small") + text(236, 80, `${sym("i")} = ${LAUNCH.tilt[1]!.toFixed(1)}°`, "start") + text(236, 136, "to the east:", "start", "pp-small") + text(236, 156, `${sym("i")} = 28.6°`, "start");
  },
};
/** Thousands of km: distance of the Sun, and around Earth the Hill radius, the sphere of influence and the Moon's orbit. */
export const REACHES = { sun: 149600, hill: 149600 * (3.003e-6 / (3 * (1 + 3.003e-6))) ** (1 / 3), soi: 149600 * 3.003e-6 ** 0.4, moon: 384.4 };
const reaches: Picture = {
  entries: ["sphere-of-influence-radius", "hill-radius"], title: "How far Earth's gravity counts", w: 360, h: 226, still: 0,
  alt: "Three circles about Earth. The smallest is the orbit of the Moon. The sphere of influence is more than twice as wide, and the Hill radius almost four times as wide as the Moon's orbit. An arrow below points left, to the far-off Sun.",
  caption: "The three circles are to scale. Inside r_SOI a spaceflight is worked out as if only Earth pulled, and outside it as if only the Sun did. A moon can stay with Earth only within about the Hill radius R_H, and ours is well inside. Both are estimates, not sharp edges. On this scale the Sun is about 28 drawing widths away. Earth's dot is enlarged.",
  draw() {
    const x = 132, y = 113, k = 102 / REACHES.hill, tag = (r: number, a: number, Y: number, one: string, two: string): string => line(x + r * k * Math.cos(a), y - r * k * Math.sin(a), 246, Y - 4, "pp-thin") + text(250, Y, one, "start") + text(250, Y + 18, two, "start", "pp-small");
    return dot(x, y, REACHES.hill * k, "pp-a") + dot(x, y, REACHES.soi * k, "pp-b pp-dash") + dot(x, y, REACHES.moon * k, "pp-line") + dot(x, y, 3, "pp-line pp-full") + tag(REACHES.hill, 48 * DEG, 32, sym("R", "H"), "1.5 million km") + tag(REACHES.soi, 10 * DEG, 98, sym("r", "SOI"), "0.92 million km") + tag(REACHES.moon, -35 * DEG, 164, "the Moon", "0.38 million km")
      + arrow(66, 217, 6, 217, "pp-c") + text(6, 206, "to the Sun", "start", "pp-small");
  },
};
export const LAPS = { Ti: 3, Tf: 5, syn: 7.5 };
const overtake: Picture = {
  entries: ["synodic-period"], title: "Waiting for the planets to line up again", w: 360, h: 222, still: 4, loop: 8,
  alt: "Two planets go round the Sun on circles. They start side by side on the right. When they next stand side by side, on the left, the inner one has made two and a half turns and the outer one one and a half.",
  caption: "The inner planet takes 3 units of time for one turn, and the outer one 5. The inner one runs ahead, and they line up again when it has gained a whole turn on the other. Here this happens after 7.5 units, when they have made 2.5 turns and 1.5 turns. The next such moment falls on another side of the Sun.",
  draw(t) {
    const { Ti, Tf, syn } = LAPS, x = 114, y = 111, r1 = 72, r2 = r1 * (Tf / Ti) ** (2 / 3), u = (t / 8) * 2 * syn, at = (r: number, T: number): Pt => [x + r * Math.cos((TURN * u) / T), y - r * Math.sin((TURN * u) / T)], shown = (q: number): string => (Math.floor(q * 10 + 1e-6) / 10).toFixed(1);
    return dot(x, y, r1, "pp-thin") + dot(x, y, r2, "pp-thin") + line(x - r2 - 8, y, x + r2 + 8, y, "pp-thin pp-dots") + line(x, y, ...at(r1, Ti), "pp-b") + line(x, y, ...at(r2, Tf), "pp-a pp-dash") + dot(x, y, 9, "pp-block") + dot(...at(r1, Ti), 6, "pp-b pp-full") + dot(...at(r2, Tf), 6.5, "pp-a pp-full")
      + text(236, 62, `time ${shown(u)}`, "start") + text(236, 98, `inner: ${shown(u / Ti)} turns`, "start") + text(236, 122, `outer: ${shown(u / Tf)} turns`, "start") + text(236, 158, `${sym("T", "syn")} = 7.5`, "start");
  },
};
const watch: Picture = {
  entries: ["nodal-precession"], title: "An orbit that keeps facing the Sun", w: 360, h: 232, still: 2.4, loop: 8,
  alt: "Earth goes round the Sun in a year, seen from above. A solid line across Earth, the plane of a satellite's orbit seen from its edge, turns with it and always lies across the direction to the Sun. A dashed line keeps its first direction and after three months points at the Sun.",
  caption: "We look down from the north, so an orbit over the poles is seen almost from its edge, as a line. Without Earth's bulge, its plane would keep its direction (dashed). With a tilt i a little above 90° and the right height, the bulge turns it eastwards by one turn a year (solid), so it always faces the Sun in the same way. For tilts below 90° the plane turns westwards. Sizes are not to scale.",
  draw(t) {
    const x = 116, y = 116, R = 82, L = 27, at = (w: number): Pt => [x + R * Math.cos(w), y - R * Math.sin(w)], bar = (w: number, a: number, cls: string): string => { const [p, q] = at(w); return line(p - L * Math.cos(a), q + L * Math.sin(a), p + L * Math.cos(a), q - L * Math.sin(a), cls); }, w = (TURN * t) / 8;
    return dot(x, y, R, "pp-thin") + [0, 1, 2, 3].map((i) => dot(...at((i * Math.PI) / 2), 2.5, "pp-line pp-full")).join("") + line(x, y, ...at(w), "pp-thin pp-dots") + dot(x, y, 13, "pp-block") + text(x, y + 30, "Sun", "middle", "pp-small pp-on") + bar(w, Math.PI / 2, "pp-b pp-dash") + bar(w, Math.PI / 2 + w, "pp-a") + dot(...at(w), 9, "pp-block")
      + line(238, 74, 262, 74, "pp-a") + text(268, 79, "with the bulge", "start", "pp-small") + line(238, 104, 262, 104, "pp-b pp-dash") + text(268, 109, "without it", "start", "pp-small") + text(238, 146, `month ${Math.min(12, Math.floor((12 * t) / 8 + 1e-9) + 1)}`, "start");
  },
};
/** Turning of the closest point for three tilts, all else the same, as 2 − (5/2) sin² i. */
export const APSE = [30, Math.asin(Math.sqrt(0.8)) / DEG, 90].map((i) => ({ i, rate: 2 - 2.5 * Math.sin(i * DEG) ** 2 }));
const apse: Picture = {
  entries: ["periapsis-precession-oblateness"], title: "The bulge turns the ellipse in its plane", w: 360, h: 184, still: 0,
  alt: "Three orbits, each seen straight on, with their first position dashed and a later one solid. At a tilt of 30 degrees the ellipse has turned forwards. At 63.4 degrees it has not turned. At 90 degrees it has turned backwards by a smaller angle.",
  caption: "The dashed ellipse is the orbit at the start and the solid one is the orbit after a while, the same time for all three. All else is equal. The dots mark the closest points. The satellites go anticlockwise. At a small tilt i the closest point moves with them, and at 90° it moves the other way. At 63.4° it stays where it is.",
  draw() {
    return APSE.map(({ i, rate }, j) => {
      const x = 62 + j * 118, y = 82, a = 35, e = 0.55, w0 = -Math.PI / 2, w = w0 + rate * 40 * DEG, near = (u: number, cls: string): string => dot(x + a * (1 - e) * Math.cos(u), y - a * (1 - e) * Math.sin(u), 4, cls);
      return ellipse(x, y, a, e, "pp-a", w) + ellipse(x, y, a, e, "pp-b pp-dash", w0) + dot(x, y, 6, "pp-block") + near(w0, "pp-b pp-full") + near(w, "pp-a pp-full") + (Math.abs(rate) > 0.01 ? swirl(x, y, 40, w0, w, "pp-line") : "") + text(x, 150, `${sym("i")} = ${j === 1 ? "63.4" : i.toFixed(0)}°`) + text(x, 170, ["forwards", "no turning", "backwards"][j]!, "middle", "pp-small");
    }).join("");
  },
};
/** Earth and Moon: share of the Moon in the mass, and the three points on their line, with the pulls and x* in the turning view. */
export const L_POINTS = (() => {
  const m = 0.0121505156, pulls = (x: number): { earth: number; moon: number } => ({ earth: (-(1 - m) * (x + m)) / Math.abs(x + m) ** 3, moon: (-m * (x - 1 + m)) / Math.abs(x - 1 + m) ** 3 });
  return { m, pulls, at: [["L₃", -1.00506], ["L₁", 0.8369154703], ["L₂", 1.15568]] as [string, number][] };
})();
const lagrange: Picture = {
  entries: ["collinear-lagrange-points"], title: "Three places where the pulls fit", w: 360, h: 240, still: 0,
  alt: "Earth and Moon on a line with three points: L1 between them near the Moon, L2 just beyond the Moon, and L3 on the far side of Earth. Below, for each point, the pull of Earth, the pull of the Moon and the outward force are arrows that add up to nothing.",
  caption: "The places are to scale for Earth and Moon. A small object at one of them goes round in step with the Moon. In a view that turns with the two, the outward centrifugal force (dashed) balances the pulls of Earth and of the Moon. At L₁ the two pulls are opposite, and at L₂ and L₃ they act together. At L₃ the pull of the Moon is too small to draw. They are places of balance, but not stable ones.",
  draw() {
    const x = 170, y = 42, k = 135, { m, pulls, at } = L_POINTS, u = 40;
    let s = line(18, y, 350, y, "pp-thin pp-dash") + dot(x - m * k, y, 11, "pp-block") + dot(x + (1 - m) * k, y, 5, "pp-block") + text(x - m * k, y - 18, "Earth", "middle", "pp-small") + text(x + (1 - m) * k, y - 18, "Moon", "middle", "pp-small");
    at.forEach(([name, X], i) => {
      const { earth, moon } = pulls(X), cx = [48, 168, 258][i]!, px = x + X * k, rows: [number, string][] = [[earth, "pp-a"], [moon, "pp-b"], [X, "pp-c pp-dash"]];
      s += dot(px, y, 3.5, "pp-c pp-full") + text(px, y + 21, name) + line(cx, 100, cx, 218, "pp-thin") + text(cx, 92, name);
      // one below the other, each starting where the one before it ends, so that the last tip is back at the start
      let from = 0;
      rows.forEach(([v, cls], j) => { const Y = 118 + j * 34; s += Math.abs(v) * u > 3 ? arrow(cx + from * u, Y, cx + (from + v) * u, Y, cls, 8) : ""; if (j < 2) s += line(cx + (from + v) * u, Y, cx + (from + v) * u, Y + 34, "pp-thin pp-dots"); from += v; });
    });
    return s + text(352, 122, "Earth", "end", "pp-small") + text(352, 156, "Moon", "end", "pp-small") + text(352, 190, "outward", "end", "pp-small");
  },
};

// ---------- tides ----------
export const NEARFAR = { r1: 3, r: 4, r2: 5 }; // in Earth radii, far too close
const stretch: Picture = {
  entries: ["tidal-force-difference"], title: "The near side is pulled harder than the far side", w: 360, h: 226, still: 0,
  alt: "Earth on the left and the Moon on the right. Arrows show the pull of the Moon on equal objects at the far side, the centre and the near side of Earth. They grow towards the Moon. Below, the pull on the far side is taken from the pull on the near side, and the rest is marked as the tidal force.",
  caption: "The arrows are the Moon's pull on three equal masses m. The nearer one is pulled harder, so Earth is stretched along the line to the Moon. What counts for the tide is only the difference between the pulls. The Moon is drawn far too close here. In truth the near side is pulled only about 7 per cent harder than the far side.",
  draw() {
    const x = 74, y = 58, R = 48, k = 58 * 9, { r1, r, r2 } = NEARFAR, F = (q: number): number => k / (q * q), M = x + 4 * R;
    return dot(x, y, R, "pp-block") + dot(M, y, 13, "pp-block") + text(M, y + 5, sym("M")) + ([[r2, "pp-a"], [r, "pp-line"], [r1, "pp-b"]] as const).map(([q, cls]) => { const X = M - q * R; return arrow(X, y, X + F(q), y, cls) + dot(X, y, 4.5, `${cls} pp-full`); }).join("") + line(M, y + 14, M, 142, "pp-thin pp-dots") + line(x - R, y, x - R, 142, "pp-thin pp-dots") + line(x + R, y, x + R, 120, "pp-thin pp-dots") + span(x + R, 116, M, 116, "") + text((x + R + M) / 2, 109, sym("r", "1")) + span(x - R, 138, M, 138, "") + text(M + 16, 143, sym("r", "2"))
      + arrow(120, 172, 120 + 2 * F(r1), 172, "pp-b") + arrow(120, 200, 120 + 2 * F(r2), 200, "pp-a") + text(112, 177, "near side", "end", "pp-small") + text(112, 205, "far side", "end", "pp-small") + line(120, 164, 120, 208, "pp-thin") + line(120 + 2 * F(r1), 172, 120 + 2 * F(r1), 208, "pp-thin pp-dots") + span(120 + 2 * F(r2), 200, 120 + 2 * F(r1), 200, "") + text(120 + F(r1) + F(r2), 220, sym("F", "tidal"));
  },
};
export const lift = (theta: number): number => 3 * Math.sin(theta) ** 2 - 1;
const twice: Picture = {
  entries: ["tidal-acceleration-radial"], title: "Lifted twice and pressed twice in each turn", w: 360, h: 236, still: 1.2, loop: 8,
  alt: "Left: a cut through Earth with the Moon above it. Arrows on the surface point outwards at the top and the bottom and inwards at the two sides. A marked place goes round with the turning Earth. Right: the lift at that place against the angle theta, with two high points and two low ones.",
  caption: "The arrows show only the part of the tidal acceleration that points up or down. It lifts on the side of the Moon and also on the far side, and it presses half as strongly in between. A place that turns with Earth is lifted twice in each turn. Here the Moon stands above the equator, where the place is. In truth the lift is tiny.",
  draw(t) {
    const x = 86, y = 132, R = 50, k = 18, w = (TURN * t) / 8, gx = 196, gy = 144, px = 146 / TURN, py = 32, at = (q: number, a: number): Pt => [x + q * Math.cos(a), y - q * Math.sin(a)];
    const push = (a: number, cls: string, head: number): string => { const d = k * lift(a); return Math.abs(d) < 3 ? "" : arrow(...at(R, a), ...at(R + d, a), cls, Math.min(head, Math.abs(d) * 0.6)); };
    return dot(x, y, R, "pp-block") + range(0, 23, 23).map((i) => push((i * TURN) / 24, "pp-line", 6)).join("") + line(x, y, x + 34, y, "pp-thin") + line(x, y, ...at(R, w), "pp-thin") + (w > 0.15 ? arc(x, y, 14, 0, w, "pp-line") : "") + (w > 0.6 ? text(x + 25 * Math.cos(w / 2), y - 25 * Math.sin(w / 2) + 5, sym("θ")) : "") + push(w, "pp-b", 9) + dot(...at(R, w), 4, "pp-b pp-full")
      + arrow(x, 32, x, 6, "pp-c") + text(x + 10, 22, "to the Moon", "start", "pp-small") + line(gx, gy - 2.4 * py, gx, gy + 1.5 * py, "pp-thin") + arrow(gx, gy, 356, gy, "pp-thin", 7) + text(gx - 6, gy + 5, "0", "end", "pp-small") + text(gx + 8, gy - 2.2 * py, sym("a", "r"), "start") + text(350, gy - 8, sym("θ"))
      + [90, 180, 270].map((d) => line(gx + d * DEG * px, gy - 4, gx + d * DEG * px, gy + 4, "pp-line") + text(gx + d * DEG * px, gy + 1.5 * py + 15, `${d}°`, "middle", "pp-small")).join("") + path(range(0, TURN, 90).map((u) => [gx + u * px, gy - py * lift(u)]), "pp-a") + dot(gx + w * px, gy - py * lift(w), 5.5, "pp-b pp-full");
  },
};

// ---------- the air and the warmth of a planet ----------
export const LAYER = { below: 92, above: 60, weight: 32 };
const layer: Picture = {
  entries: ["hydrostatic-equilibrium"], title: "What holds up a layer of air", w: 360, h: 236, still: 0,
  alt: "A thin layer in a column of air. The push of the air below it points up. The push of the air above and the weight of the layer point down. Beside it, the two arrows that point down, end to end, are as long as the one that points up.",
  caption: "The layer is at rest, so the forces on it balance. The air below pushes up harder than the air above pushes down, and the difference carries the weight of the layer. That is why the pressure P falls as the height r grows, and why it falls faster where the fluid is denser. The arrows are forces. Pushes from the sides cancel and are not drawn.",
  draw() {
    const x = 60, y = 112, W = 118, h = 24, { below, above, weight } = LAYER, X = 286, base = 180;
    return area([[x, 12], [x + W, 12], [x + W, 224], [x, 224]], "pp-water") + line(x, 12, x, 224, "pp-thin") + line(x + W, 12, x + W, 224, "pp-thin") + box(x, y - h / 2, W, h) + arrow(26, 220, 26, 20, "pp-thin", 7) + text(13, 32, sym("r")) + arrow(x + 32, y + h / 2 + below, x + 32, y + h / 2, "pp-a") + arrow(x + 32, y - h / 2 - above, x + 32, y - h / 2, "pp-c") + arrow(x + 84, y, x + 84, y + weight, "pp-b")
      + text(x + 42, y + 72, "from below", "start", "pp-small") + text(x + 42, y - 46, "from above", "start", "pp-small") + text(x + 84, y + weight + 16, "weight", "middle", "pp-small")
      + arrow(X - 16, base, X - 16, base - below, "pp-a") + arrow(X + 16, base - below, X + 16, base - below + above, "pp-c") + arrow(X + 16, base - weight, X + 16, base, "pp-b") + line(X - 30, base, X + 30, base, "pp-thin pp-dash") + line(X - 30, base - below, X + 30, base - below, "pp-thin pp-dash") + text(X, base + 24, "equal in length", "middle", "pp-small");
  },
};
const AIR = { H: 44, dots: 150 };
/** Heights of the dots in units of the scale height: spread as e^(−z/H), so that each stands for the same mass of gas. */
export const heights = range(0, AIR.dots - 1, AIR.dots - 1).map((i) => -Math.log(1 - (i + 0.5) / AIR.dots));
const scatter = (j: number): number => { const v = Math.sin(j * 12.9898 + 4) * 43758.5453; return v - Math.floor(v); };
const thinning: Picture = {
  entries: ["barometric-formula", "atmosphere-scale-height"], title: "Warm air reaches twice as high", w: 360, h: 238, still: 0,
  alt: "Two columns filled with the same number of dots, crowded at the bottom and sparse at the top. In the column at twice the temperature the dots reach twice as high and are less crowded at the bottom. Lines mark the heights with 37, 14 and 5 per cent of the pressure at the ground.",
  caption: "Both columns hold the same gas and the same mass of it, so the pressure P₀ at the ground is the same. At each step of one scale height H_P the pressure falls to 37 per cent of what it was. At twice the absolute temperature T, H_P is twice as large. Each column has one temperature throughout, which real air does not. The top of the warm one goes on beyond the picture.",
  draw() {
    const y = 206;
    return [1, 2].map((T, i) => {
      const x = 62 + i * 164, H = AIR.H * T;
      return line(x, 10, x, y, "pp-thin") + line(x + 90, 10, x + 90, y, "pp-thin") + heights.map((z, j) => (z * H < y - 14 ? dot(x + 4 + 82 * scatter(j), y - 3 - z * H, 1.5, "pp-a pp-full") : "")).join("") + line(x - 8, y, x + 98, y, "pp-ground")
        + [1, 2, 3].filter((q) => q * H < y - 14).map((q) => line(x - 5, y - q * H, x + 95, y - q * H, "pp-b pp-dash") + text(x - 8, y - q * H + 5, `${Math.round(100 * Math.exp(-q))} %`, "end", "pp-small")).join("") + span(x + 100, y - H, x + 100, y, "") + text(x + 106, y - H / 2 + 5, sym("H", "P"), "start") + text(x - 8, y - 6, sym("P", "0"), "end") + text(x + 45, y + 22, T > 1 ? `2${sym("T")}` : sym("T"));
    }).join("");
  },
};
/** Flows for Earth in W/m², averaged over the whole ball, with S = 1370 W/m², A = 0.3 and e = 0.77. */
export const WARMTH = (() => {
  const sun = 1370 / 4, back = 0.3 * sun, ground = (sun - back) / (1 - 0.77 / 2), caught = 0.77 * ground;
  return { sun, back, ground, caught, through: ground - caught, half: caught / 2, T: (ground / 5.670374419e-8) ** 0.25 };
})();
const blanket: Picture = {
  entries: ["planet-surface-temperature"], title: "Where the warmth goes", w: 360, h: 238, still: 0,
  alt: "Broad arrows show the flows of energy over a planet. Of 343 units of sunlight, 103 go back to space. The ground gives off 390 units of heat radiation. 90 pass through the air, and the air takes in the rest. It sends 150 units up and 150 back down to the ground.",
  caption: "The widths of the arrows show the flows in watts per square metre, averaged over the whole Earth. The ground takes in 240 from the Sun (343 less the 103 that it reflects) and 150 from the air, and it gives off the sum, 390. That fits a temperature of 288 K. As much leaves for space as stays of the sunlight: 90 + 150 = 240. This is a rough model with one layer of air.",
  draw() {
    const g = 206, k = 0.2, { sun, back, ground, caught, through, half } = WARMTH, air: Pt = [92, 118];
    const flow = (x: number, W: number, y1: number, y2: number, cls: string): string => { const w = W * k, s = Math.sign(y2 - y1), n = y2 - s * Math.min(14, w * 0.6); return area([[x, y1], [x + w, y1], [x + w, n], [x + w / 2, y2], [x, n]], cls); };
    const tag = (x: number, y: number, v: number): string => text(x, y, String(Math.round(v)), "middle", "pp-on"), a = 14, b = a + sun * k + 10, c = 142, d = c + through * k;
    return line(4, g, 356, g, "pp-ground") + box(130, air[0], 222, air[1] - air[0], "pp-frame") + text(346, 109, "air", "end", "pp-small") + text(356, g + 20, "ground", "end", "pp-small")
      + flow(a, sun, 10, g, "pp-area-b") + flow(b, back, g, 10, "pp-area-b") + tag(a + (sun * k) / 2, 60, sun) + tag(b + (back * k) / 2, 60, back) + text(a, g + 20, "sunlight", "start", "pp-small")
      + flow(c, through, g, 10, "pp-area") + flow(d, caught, g, air[1], "pp-area") + tag(c + (ground * k) / 2, 172, ground) + tag(c + (through * k) / 2, 60, through) + flow(200, half, air[0], 10, "pp-area") + tag(200 + (half * k) / 2, 60, half) + flow(268, half, air[1], g, "pp-area") + tag(268 + (half * k) / 2, 160, half) + text(c, g + 20, "heat radiation", "start", "pp-small");
  },
};
export const SHAPES = [{ name: "Saturn", a: 60268, b: 54364 }, { name: "Earth", a: 6378.1, b: 6356.8 }];
const squashed: Picture = {
  entries: ["planet-flattening"], title: "Squashed by turning", w: 360, h: 212, still: 0,
  alt: "Outlines of Saturn and Earth, each with a dashed circle as wide as its equator. Saturn is clearly flatter than its circle at the poles. Earth fills its circle so well that no gap can be seen.",
  caption: "Both shapes are drawn from their real radii, but not on the same scale. The dashed circle has the radius a of the equator. Saturn's radius b at the poles is a tenth shorter (f = 0.098). Earth's is only one part in 298 shorter, which is less than the thickness of the line here.",
  sources: [{ ref: "hapsira", where: "File src/hapsira/constants/general.py, the radii at the equator and the poles" }],
  draw() {
    return SHAPES.map(({ name, a, b }, i) => { const x = [98, 272][i]!, y = 96, A = 80, B = (A * b) / a; return oval(x, y, A, B, "pp-a") + dot(x, y, A, "pp-b pp-dash") + line(x, y, x + A, y, "pp-line") + line(x, y, x, y - B, "pp-line") + text(x + A / 2, y + 17, sym("a")) + text(x - 9, y - B / 2 + 5, sym("b"), "end") + text(x, y + A + 25, name); }).join("");
  },
};

// ---------- planets of other stars ----------
export const SUN = { R: 695700, share: 1.9e27 / (1.9e27 + 1.989e30), far: 778.3e6 }; // km: radius of the Sun, Jupiter's share of the mass, its distance
const wobble: Picture = {
  entries: ["star-distance-from-barycentre"], title: "Jupiter swings the Sun", w: 360, h: 216, still: 0.8, loop: 6,
  alt: "The disc of the Sun circles a cross that lies just outside its edge. An arrow from the cross points to Jupiter, always on the side opposite to the centre of the Sun.",
  caption: "The cross is the centre of mass of the Sun and Jupiter. The Sun goes round it once in about 12 years, and the distance x_s of its centre is a little more than its own radius. Both are to scale. On this scale Jupiter would be about 150 drawing widths away. The other planets pull too and are left out here.",
  draw(t) {
    const cx = 180, cy = 108, R = 49, d = (R * SUN.share * SUN.far) / SUN.R, w = (TURN * t) / 6, c = Math.cos(w), s = Math.sin(w), x = cx + d * c, y = cy - d * s;
    return dot(x, y, R, "pp-block") + dot(cx, cy, d, "pp-thin pp-dash") + line(cx, cy, x, y, "pp-a") + dot(x, y, 3.5, "pp-a pp-full") + text(cx + (d / 2) * c - 13 * s, cy - (d / 2) * s - 13 * c + 5, sym("x", "s"), "middle", "pp-on") + arrow(cx - 8 * c, cy + 8 * s, cx - 58 * c, cy + 58 * s, "pp-c") + text(cx - 92 * c, cy + 78 * s + 5, "to Jupiter", "middle", "pp-small pp-on") + cross(cx, cy);
  },
};
export const WOBBLE = { ratio: 0.2 }; // mass of the planet divided by that of the star, far more than in reality
const swing: Picture = {
  entries: ["star-speed-from-planet", "exoplanet-mass-function"], title: "A planet that is seen only through its star", w: 360, h: 206, still: 2.1, loop: 6,
  alt: "Left: a star and a planet circle their centre of mass on opposite sides, seen from above. We are far off below. An arrow on the star shows its velocity. Right: the star's speed away from us and towards us rises and falls as a wave with the height K.",
  caption: "The planet is too faint to see, but it makes its star move. When the star moves away from us, its light is shifted a little to the red, and when it comes towards us, to the blue. With the mass of the star, the height K of the wave and the time T for one turn give the mass of the planet. Here we look at the orbit from the side, and the planet has a fifth of the star's mass, far more than in reality.",
  draw(t) {
    const x = 84, y = 82, r = 66, q = r * WOBBLE.ratio, w = (TURN * t) / 6, c = Math.cos(w), s = Math.sin(w), sx = x - q * c, sy = y + q * s, gx = 204, gy = 92, px = 144 / 6, K = 50, up = (u: number): number => -Math.cos((TURN * u) / 6);
    return dot(x, y, r, "pp-thin pp-dash") + dot(x, y, q, "pp-thin") + dot(sx, sy, 9, "pp-nut") + vector(sx, sy, 36 * s, 36 * c, "pp-b", sym("v", "s"), 12) + dot(x + r * c, y - r * s, 5.5, "pp-a pp-full") + dot(x, y, 2, "pp-line pp-full") + arrow(x, 160, x, 184, "pp-line", 8) + text(x, 200, "to us", "middle", "pp-small")
      + line(gx, gy - 68, gx, gy + 68, "pp-thin") + arrow(gx, gy, 356, gy, "pp-thin", 7) + text(350, gy - 9, sym("t")) + line(gx + 144, gy - 4, gx + 144, gy + 4, "pp-line") + text(gx + 144, gy + 20, sym("T"), "middle", "pp-on") + line(gx, gy - K, gx + 144, gy - K, "pp-thin pp-dash") + text(gx - 6, gy - K + 5, sym("K"), "end") + text(gx + 6, gy - 60, "away from us", "start", "pp-small") + text(gx + 6, gy + 74, "towards us", "start", "pp-small") + path(range(0, 6, 80).map((u) => [gx + u * px, gy - K * up(u)]), "pp-b") + dot(gx + t * px, gy - K * up(t), 5.5, "pp-b pp-full");
  },
};
export const TILTS = [90, 45, 10];
const tilted: Picture = {
  entries: ["exoplanet-mass-function"], title: "The same star and planet, seen from three sides", w: 360, h: 232, still: 0,
  alt: "Three views of one orbit. Seen from the side it is a line, seen at a slant an ellipse, and from almost straight above nearly a circle. Below each is the wave of the star's speed along our line of sight. It is highest for the view from the side and very low for the view from above.",
  caption: "Top: the orbit of the planet as we would see it. Below: the speed of the star towards us and away from us. Only this part can be measured, and its height K is the true speed times sin i. A low wave can thus mean a light planet, or a heavy one on an orbit seen almost from above. Without i, only the smallest possible mass is known.",
  draw() {
    return TILTS.map((d, j) => { const x = 62 + j * 118, r = 42, i = d * DEG, gy = 146; return oval(x, 58, r, r * Math.cos(i), "pp-a") + dot(x, 58, 6, "pp-nut") + dot(x + r * Math.cos(-0.9), 58 + r * Math.cos(i) * Math.sin(0.9), 4.5, "pp-a pp-full") + line(x - 48, gy, x + 48, gy, "pp-thin") + path(range(0, TURN, 60).map((u) => [x - 48 + (96 * u) / TURN, gy + 34 * Math.sin(i) * Math.cos(u)]), "pp-b") + text(x, 204, `${sym("i")} = ${d}°`) + text(x, 223, ["from the side", "at a slant", "almost from above"][j]!, "middle", "pp-small"); }).join("");
  },
};
export const DIP = { star: 58, planet: 17.4 };
/** Share of the star's disc behind the planet when their centres are d apart. */
export function hidden(d: number, R = DIP.star, r = DIP.planet): number {
  if (d >= R + r) return 0;
  if (d <= R - r) return (r / R) ** 2;
  const a = Math.acos((d * d + r * r - R * R) / (2 * d * r)), b = Math.acos((d * d + R * R - r * r) / (2 * d * R));
  return (r * r * (a - Math.sin(a) * Math.cos(a)) + R * R * (b - Math.sin(b) * Math.cos(b))) / (Math.PI * R * R);
}
const transit: Picture = {
  entries: ["transit-depth"], title: "A planet dims its star", w: 360, h: 226, still: 2.2, loop: 5,
  alt: "A dark planet crosses the bright disc of a star. The curve below shows the light of the star. It is level, dips while the planet is in front, stays low, and rises again.",
  caption: "The curve lies right below the planet, so its height shows the light at each place of the planet. The planet's radius is 0.3 of the star's, so it hides 0.3² = 9 per cent of the disc. For Jupiter and the Sun it would be about 1 per cent. The disc counts as equally bright everywhere. The scale of the light is cut off and does not start at zero.",
  draw(t) {
    const x = 180, y = 66, X = (u: number): number => 62 + (u / 5) * 236, gy = 152, k = 420, at = (p: number): Pt => [p, gy + k * hidden(Math.abs(p - x))], now = X(t);
    return dot(x, y, DIP.star, "pp-block") + dot(now, y, DIP.planet, "pp-line pp-full") + line(now, y + DIP.planet, now, at(now)[1], "pp-thin pp-dots") + line(62, gy, 330, gy, "pp-thin pp-dash") + path(range(62, 298, 236).map(at), "pp-a") + dot(...at(now), 5.5, "pp-b pp-full") + line(298, gy + k * 0.09, 330, gy + k * 0.09, "pp-thin pp-dash") + line(180, gy + k * 0.09, 298, gy + k * 0.09, "pp-thin pp-dash") + span(322, gy, 322, gy + k * 0.09, "") + text(332, gy + 24, sym("δ"), "start") + text(56, gy + 5, "light", "end", "pp-small") + text(180, 214, "time", "middle", "pp-small");
  },
};
export const EDGE = { star: 16, planet: 5, a: 88 };
const share: Picture = {
  entries: ["transit-duration-fraction"], title: "In front of the star for a short time only", w: 360, h: 222, still: 1.6, loop: 6,
  alt: "A planet circles its star, seen from above. Two dashed lines run from just outside the edges of the star, one planet radius away, down towards us. Only the short piece of the orbit between them is in front of the star, and it is drawn thick. On a bar for one whole turn this piece fills about 8 per cent.",
  caption: "We are far away, straight down in this picture, and see the orbit exactly from the side. The planet covers part of the star only on the thick piece, which is as long as the star and the planet together are wide. The bar is the time T for one turn, and the thick part is T_tr, here 8 per cent. Real orbits are often much larger than the star, and then the share is smaller.",
  draw(t) {
    const { star, planet, a } = EDGE, x = 112, y = 100, w = -Math.PI / 2 + TURN * (t / 6 - 0.5), half = star + planet, q = Math.asin(half / a), gx = 224, W = 126, f = half / (Math.PI * a), gy = 104;
    return dot(x, y, a, "pp-thin") + line(x - half, y, x - half, 214, "pp-thin pp-dash") + line(x + half, y, x + half, 214, "pp-thin pp-dash") + arc(x, y, a, -Math.PI / 2 - q, -Math.PI / 2 + q, "pp-b pp-thick") + dot(x, y, star, "pp-nut") + line(x, y, x + a, y, "pp-thin") + text(x + 52, y - 7, sym("a"), "middle", "pp-on") + dot(x + a * Math.cos(w), y - a * Math.sin(w), planet, "pp-a pp-full") + text(x, 212, "to us", "middle", "pp-small")
      + box(gx, gy, W, 14, "pp-frame") + box(gx + (W * (1 - f)) / 2, gy, W * f, 14, "pp-b pp-full") + text(gx + W / 2, gy + 34, sym("T", "tr")) + span(gx, gy - 16, gx + W, gy - 16, sym("T"), -1) + line(gx + (W * t) / 6, gy - 6, gx + (W * t) / 6, gy + 20, "pp-a");
  },
};

// Added 26 December 2026.
const small = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => text(x, y, s, anchor, `pp-small${cls && ` ${cls}`}`);
/** Time since the closest point on a parabola, in units of h³/μ², and the tangent of half the angle ν at such a time. */
export const barker = (nu: number): number => { const D = Math.tan(nu / 2); return D / 2 + D ** 3 / 6; };
export const halfTan = (tau: number): number => { const q = Math.sqrt(9 * tau * tau + 1); return Math.cbrt(3 * tau + q) + Math.cbrt(3 * tau - q); };
export const ESCAPE = { p: 31, end: 3.75, step: 0.5 };
const parabola: Picture = {
  entries: ["barkers-equation"], title: "In and out again on a parabola", w: 360, h: 240, still: 4.6, loop: 7,
  alt: "A small body flies round a larger one on a parabola that opens to the left. Marks on the path show equal steps of time. Below, a pointer runs evenly along a time scale, on which the angles 90 and 120 degrees are marked. An arrow shows that 150 degrees lies far beyond its end.",
  caption: "A body with exactly the escape speed moves on a parabola, and ν is its angle from the closest point, seen from the body that it goes round. The marks are equal steps of time. The first 90° take 0.67 units of h³/μ², the next 30° take 1.07 and the 30° after that 8.8, so ν creeps towards 180° and never gets there. Gravity between the two bodies is the only force.",
  draw(t) {
    const { p, end, step } = ESCAPE, x = 214, y = 86, at = (D: number): Pt => [x + (p * (1 - D * D)) / 2, y - p * D], tau = end * ((2 * t) / 7 - 1), D = halfTan(tau), nu = 2 * Math.atan(D), [bx, by] = at(D), k = 36, tx = 160, ty = 196, X = (u: number): number => tx + k * u, last = halfTan(end), marks = range(-7, 7, 14).map((i) => i * step);
    return path(range(-last, last, 90).map(at), "pp-line") + marks.map((u) => dot(...at(halfTan(u)), 2.8, "pp-a pp-full")).join("") + line(x, y, x + p / 2, y, "pp-thin pp-dash") + line(x, y, bx, by, "pp-b") + arc(x, y, 24, 0, nu, "pp-line") + (Math.abs(nu) < 0.5 ? "" : text(x + 38 * Math.cos(nu / 2), y - 38 * Math.sin(nu / 2) + 5, sym("ν"), "middle", "pp-on")) + dot(x, y, 8, "pp-block") + dot(bx, by, 6.5, "pp-b pp-full") + line(x + p / 2 + 5, y, x + 46, y, "pp-thin") + small(x + 50, y + 5, "closest point", "start")
      + arrow(X(-end), ty, 352, ty, "pp-line", 8) + marks.map((u) => line(X(u), ty - 5, X(u), ty + 5, "pp-a")).join("") + dot(X(tau), ty, 6.5, "pp-b pp-full") + small(X(0), ty + 20, "0") + ([90, 120] as const).map((d) => line(X(barker(d * DEG)), ty - 12, X(barker(d * DEG)), ty, "pp-c") + small(X(barker(d * DEG)), ty - 17, `${d}°`)).join("") + small(352, ty - 17, "150° far on", "end") + small(352, ty + 38, `time ${sym("t")}, a mark every ½ ${sym("h")}³/${sym("μ")}²`, "end");
  },
};

export const SPACE: Picture[] = [
  split, deposit, lengths, widths, equalLength, ends, hover, hands, rulers, around, three, spare, tanks, transfer, tilt, launch, reaches, overtake, watch, apse, lagrange,
  stretch, twice, layer, thinning, blanket, squashed, wobble, swing, tilted, transit, share,
  parabola,
];
