// Lagrangian and Hamiltonian mechanics.
import { DEG, arc, area, arrow, axes, box, coil, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const TAU = 2 * Math.PI;
const qd = sym("q̇"), sub = (s: string, x: string): string => sym(s, x);
const ellipse = (x: number, y: number, a: number, b: number, cls: string): string => path(range(0, TAU, 72).map((u) => [x + a * Math.cos(u), y - b * Math.sin(u)]), cls);
const oval = (x: number, y: number, a: number, b: number, cls: string): string => area(range(0, TAU, 72).map((u) => [x + a * Math.cos(u), y - b * Math.sin(u)]), cls);
/** Steps an equation of motion by the Runge-Kutta method: the states at 0, h, 2h and so on. */
function march(f: (t: number, y: number[]) => number[], y0: number[], h: number, steps: number): number[][] {
  const out = [y0], add = (y: number[], k: number[], c: number): number[] => y.map((v, i) => v + c * k[i]);
  for (let i = 0, y = y0; i < steps; i++) {
    const t = i * h, a = f(t, y), b = f(t + h / 2, add(y, a, h / 2)), c = f(t + h / 2, add(y, b, h / 2)), d = f(t + h, add(y, c, h));
    out.push((y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j]))));
  }
  return out;
}
/** The state at a time between the steps. */
const at = (table: number[][], h: number, t: number): number[] => {
  const u = Math.min(Math.max(t / h, 0), table.length - 1.000001), i = Math.floor(u);
  return table[i].map((v, j) => v + (u - i) * (table[i + 1][j] - v));
};

// ---------- the action and the Lagrangian ----------
/** A throw straight up that lasts one unit of time, in units of the kinetic energy at the start. */
export const FLIGHT = { T: (s: number): number => (1 - 2 * s) ** 2, U: (s: number): number => 4 * s * (1 - s), L: (s: number): number => (1 - 2 * s) ** 2 - 4 * s * (1 - s) };
/** Action of the path y = 4s(1 - s) + e sin(πs), in units of the size of the action of the real path (e = 0). */
export const actionOf = (e: number): number => -1 + ((3 * Math.PI ** 2) / 32) * e * e;
const paths: Picture = {
  entries: ["action", "hamiltons-principle"], title: "Other ways to make the same throw", w: 360, h: 216, still: 0.7, loop: 6,
  alt: "Left: height against time for a ball. A solid curve shows the real motion. A dashed curve between the same two ends moves above and below it. Right: the action S of the dashed path is a point on a bowl-shaped curve, lowest and level at the real path.",
  caption: "A ball is thrown straight up and caught again, with no air. The solid curve is its real motion, and the dashed one is an imagined motion between the same two ends, in the same time. Each path has its own action S. Close to the real path S hardly changes, and here it is also the smallest.",
  draw(t) {
    const e = 0.9 * Math.sin((TAU * t) / 6), gx = 34, gy = 178, W = 126, A = 72, y = (s: number, k: number): number => gy - A * (4 * s * (1 - s) + k * Math.sin(Math.PI * s));
    const cx = 278, S = (k: number): number => 40 - 122 * actionOf(k), X = (k: number): number => cx + 66 * k;
    return axes(gx, gy, 152, 160, sym("t"), sym("y")) + path(range(0, 1, 48).map((s) => [gx + W * s, y(s, 0)]), "pp-a") + path(range(0, 1, 48).map((s) => [gx + W * s, y(s, e)]), "pp-b pp-dash") + dot(gx, gy, 5, "pp-line pp-full") + dot(gx + W, gy, 5, "pp-line pp-full")
      + line(210, 40, 346, 40, "pp-thin") + text(204, 45, "0", "end") + arrow(210, 178, 210, 14, "pp-thin", 7) + text(222, 24, sym("S"), "start") + path(range(-0.95, 0.95, 48).map((k) => [X(k), S(k)]), "pp-line")
      + line(cx - 34, S(0), cx + 34, S(0), "pp-a") + dot(X(e), S(e), 5.5, "pp-b pp-full") + text(cx, S(0) + 20, "real path", "middle", "pp-small") + text(cx, 205, "change of the path", "middle", "pp-small");
  },
};
const lagrangian: Picture = {
  entries: ["lagrangian", "hamiltonian-total-energy", "action"], title: "The difference and the sum of two energies", w: 360, h: 246, still: 0.9, loop: 3,
  alt: "A ball goes up and comes down. In the upper graph its kinetic energy T falls and rises again, and its potential energy U rises and falls. Their sum H is a level dashed line. In the lower graph their difference L starts above zero, goes below it and comes back.",
  caption: "While a ball flies up and down, its kinetic energy T and its potential energy U change places. Their sum H stays the same, because there is no air here. The Lagrangian L is the difference T − U, marked by the bar. Added up over time, with the parts below zero counted as negative, L gives the action.",
  draw(t) {
    const s = t / 3, gx = 98, W = 220, k = 62, g1 = 92, g2 = 172, X = (u: number): number => gx + W * u, x = X(s), a = (1 - Math.SQRT1_2) / 2, L = (u: number): Pt => [X(u), g2 - k * FLIGHT.L(u)], bar = (y1: number, y2: number): string => (Math.abs(y1 - y2) > 1 ? line(x, y1, x, y2, "pp-b pp-thick") : "");
    return line(14, g1 + 8, 66, g1 + 8, "pp-ground") + line(40, g1, 40, g1 - k, "pp-thin pp-dash") + dot(40, g1 - k * FLIGHT.U(s), 7, "pp-a pp-full") + axes(gx, g1, 252, 84, sym("t"), "") + line(gx, g1 - k, X(1), g1 - k, "pp-line pp-dash") + text(X(1) + 6, g1 - k + 5, sym("H"), "start")
      + path(range(0, 1, 60).map((u) => [X(u), g1 - k * FLIGHT.T(u)]), "pp-c") + path(range(0, 1, 60).map((u) => [X(u), g1 - k * FLIGHT.U(u)]), "pp-a pp-dots") + text(X(0.03) + 13, g1 - k + 15, sym("T"), "start", "pp-on") + text(X(0.5), g1 - k + 17, sym("U"), "middle", "pp-on")
      + area([[gx, g2], ...range(0, a, 12).map(L)]) + area([...range(1 - a, 1, 12).map(L), [X(1), g2]]) + area(range(a, 1 - a, 40).map(L), "pp-area-b") + axes(gx, g2, 252, 74, sym("t"), sym("L")) + line(gx, g2, gx, g2 + k + 4, "pp-thin") + path(range(0, 1, 60).map(L), "pp-line") + text(X(0.045), g2 - 5, "+") + text(X(0.955), g2 - 5, "+") + text(X(0.36), g2 + 18, "−")
      + bar(g1 - k * FLIGHT.U(s), g1 - k * FLIGHT.T(s)) + bar(g2, L(s)[1]) + dot(...L(s), 4, "pp-b pp-full");
  },
};

// ---------- Lagrange's equation ----------
/** A light rod at the angle q from the downward vertical, with masses at half its length and at its end. Forces in drawing units. */
export const ROD = { q: 50 * DEG, l: 165, F1: 52, F2: 84 };
const pushes: Picture = {
  entries: ["generalised-force", "lagrange-equation-generalised-force"], title: "Two forces, one coordinate", w: 360, h: 176, still: 0,
  alt: "A rod with two masses hangs from a pivot at an angle q. Thin arrows at right angles to the rod show how each mass moves when q grows, twice as long at the end. Force F1 points along the rod and F2 points sideways at the end.",
  caption: "When the angle q grows a little, each mass moves along its thin arrow, and only the part of a force along that arrow counts. F_1 points along the rod, so it adds nothing to Q. For F_2 only the thick dashed part, which lies along its thin arrow, counts. As q is an angle, Q is a torque; the weights are not drawn, but they would count too.",
  draw() {
    const { q, l, F1, F2 } = ROD, px = 66, py = 26, u: Pt = [Math.sin(q), Math.cos(q)], v: Pt = [Math.cos(q), -Math.sin(q)], P = (r: number): Pt => [px + u[0] * r, py + u[1] * r], [x1, y1] = P(l / 2), [x2, y2] = P(l), k = 0.5, c = F2 * Math.cos(q), d = (n: string): string => `∂${sub("r", n)}/∂${sym("q")}`;
    return line(px - 26, py, px + 26, py, "pp-ground") + line(px, py, px, py + 92, "pp-thin pp-dash") + arc(px, py, 40, -Math.PI / 2, q - Math.PI / 2, "pp-line") + text(px + 52 * Math.sin(q / 2), py + 52 * Math.cos(q / 2) + 5, sym("q"), "middle", "pp-on") + line(px, py, x2, y2, "pp-line") + dot(px, py, 4, "pp-line pp-full")
      + arrow(x1, y1, x1 + (v[0] * k * l) / 2, y1 + (v[1] * k * l) / 2, "pp-line", 8) + arrow(x2, y2, x2 + v[0] * k * l, y2 + v[1] * k * l, "pp-line", 8) + text(x1 + (v[0] * k * l) / 2 + 6, y1 + (v[1] * k * l) / 2 - 4, d("1"), "start") + text(x2 + v[0] * k * l + 8, y2 + v[1] * k * l + 2, d("2"), "start")
      + line(x2 + F2, y2, x2 + v[0] * c, y2 + v[1] * c, "pp-thin pp-dash") + line(x2, y2, x2 + v[0] * c, y2 + v[1] * c, "pp-c pp-thick pp-dash") + arrow(x2, y2, x2 + F2, y2, "pp-b") + text(x2 + F2 + 16, y2 + 5, sub("F", "2")) + arrow(x1, y1, x1 + u[0] * F1, y1 + u[1] * F1, "pp-b") + text(x1 + u[0] * F1 - 12, y1 + u[1] * F1 + 12, sub("F", "1"), "middle", "pp-on") + dot(x1, y1, 7, "pp-block") + dot(x2, y2, 7, "pp-block");
  },
};
const PEND = { h: 0.005, f: (_: number, y: number[]): number[] => [y[1], -Math.sin(y[0])] };
/** A pendulum let go from an angle, with m = l = g = 1: its period, and its angle and momentum at a share s of it. */
export function pendulum(top: number): { period: number; at: (s: number) => number[] } {
  const table = march(PEND.f, [top, 0], PEND.h, 1800), i = table.findIndex((y, j) => j > 2 && y[1] < 0 && table[j - 1][1] >= 0), period = PEND.h * (i - table[i][1] / (table[i][1] - table[i - 1][1]));
  return { period, at: (s) => at(table, PEND.h, (s - Math.floor(s)) * period) };
}
const SWING = pendulum(60 * DEG), WIDE = pendulum(120 * DEG);
const slopes: Picture = {
  entries: ["lagrange-equation"], title: "One curve sets the slope of the other", w: 360, h: 226, still: 2.2, loop: 4,
  alt: "A pendulum swings. Beside it are two curves against time. A straight line touches the upper one, the momentum, at a moving point. Its slope is upwards when the lower curve is above zero and level when the lower curve is zero.",
  caption: "For a pendulum on a light rod, with no friction, the coordinate q is the angle θ. The upper curve is the angular momentum, the slope of L against the rate of turning. The lower one is ∂L/∂θ, here the torque of gravity. Lagrange's equation says that the slope of the upper curve is always equal to the lower one.",
  draw(t) {
    const s = t / 4, [th, p] = SWING.at(s), gx = 158, W = 176, y1 = 64, y2 = 170, k = 38, X = (u: number): number => gx + W * u, x = X(s), m = (-Math.sin(th) * k * SWING.period) / W, d = 26 / Math.hypot(1, m), px = 76, py = 50, l = 70, bx = px + l * Math.sin(th), by = py + l * Math.cos(th), a = Math.min(d, x - gx), b = Math.min(d, X(1) - x);
    return line(px - 26, py, px + 26, py, "pp-ground") + line(px, py, px, py + l + 14, "pp-thin pp-dash") + line(px, py, bx, by, "pp-line") + (Math.abs(th) > 0.25 ? arc(px, py, 34, -Math.PI / 2, th - Math.PI / 2, "pp-line") + text(px + 46 * Math.sin(th / 2), py + 46 * Math.cos(th / 2) + 5, sym("θ"), "middle", "pp-on") : "") + dot(bx, by, 9, "pp-a pp-full")
      + [y1, y2].map((y) => arrow(gx, y, 352, y, "pp-thin", 7) + line(gx, y - 46, gx, y + 46, "pp-thin") + text(350, y + 17, sym("t"))).join("") + line(x, y1 - 46, x, y2 + 46, "pp-thin pp-dash")
      + text(gx + 4, y1 - 46, "angular momentum", "start", "pp-small") + text(gx + 28, y2 - 42, "torque", "start", "pp-small")
      + path(range(0, 1, 80).map((u) => [X(u), y1 - k * SWING.at(u * 0.999999)[1]]), "pp-a") + path(range(0, 1, 80).map((u) => [X(u), y2 + k * Math.sin(SWING.at(u * 0.999999)[0])]), "pp-line") + line(x - a, y1 - k * p + a * m, x + b, y1 - k * p - b * m, "pp-b") + dot(x, y1 - k * p, 5, "pp-b pp-full") + line(x, y2, x, y2 + k * Math.sin(th), "pp-b pp-thick") + dot(x, y2 + k * Math.sin(th), 5, "pp-b pp-full");
  },
};

// ---------- the Hamiltonian ----------
/** The Lagrangian of a mass 1 at one place, where its potential energy is U. */
export const LEG = { U: 0.35, L: (v: number): number => (v * v) / 2 - LEG.U, H: (v: number): number => (v * v) / 2 + LEG.U };
const tangent: Picture = {
  entries: ["generalised-momentum", "hamiltonian"], title: "From L to p and H", w: 360, h: 236, still: 2.9, loop: 5,
  alt: "The Lagrangian L against the velocity is a curve that bends upwards. A straight line touches it at a moving point. Its slope is the momentum p. It meets the upright axis below zero, at the depth H.",
  caption: "This is L for one mass at one place, drawn against the velocity q̇ alone. The slope of the curve is the momentum p. Follow the touching line back to the upright axis: it has dropped by pq̇ and ends at the depth H below zero. So H is pq̇ − L.",
  draw(t) {
    const v = 1.35 + 0.33 * Math.sin((TAU * t) / 5), gx = 92, oy = 92, px = 104, k = 62, Y = (L: number): number => oy - k * L, x = gx + px * v, y = Y(LEG.L(v)), y0 = Y(-LEG.H(v));
    return line(gx, oy, 316, oy, "pp-thin") + arrow(316, oy, 348, oy, "pp-thin", 7) + arrow(gx, 226, gx, 10, "pp-thin", 7) + text(342, oy + 18, qd) + text(gx - 8, 20, sym("L"), "end") + text(gx + 8, oy - 6, "0", "start") + path(range(0, 1.86, 50).map((u) => [gx + px * u, Y(LEG.L(u))]), "pp-a") + line(gx, y0, gx + px * v * 1.12, y0 - (y0 - y) * 1.12, "pp-b")
      + line(gx, y0, x, y0, "pp-thin pp-dash") + span(x + 24, y0, x + 24, y, "", 1) + text(x + 33, (y0 + oy) / 2 + 14, `${sym("p")}${qd}`, "start") + line(x, y, x + 24, y, "pp-thin pp-dash") + line(x, y0, x + 24, y0, "pp-thin pp-dash") + span(gx - 18, y0, gx - 18, oy, sym("H"), -1) + text(gx + px * v * 0.5 + 12, (y + y0) / 2 + 18, `slope ${sym("p")}`, "start", "pp-on") + dot(x, y, 5.5, "pp-b pp-full");
  },
};
const loopOf: Picture = {
  entries: ["hamiltonian-oscillator", "hamiltons-equation-position", "hamiltons-equation-momentum"], title: "Going round a line of equal energy", w: 360, h: 240, still: 3.5, loop: 4,
  alt: "Three ellipses, one inside the other, in a graph of momentum against position. A point goes clockwise round the middle one. Below, a mass on a spring moves to and fro, always straight under the point.",
  caption: "Each ellipse joins the pairs of x and pₓ that have the same H; the coordinate q is here the position x. The point shows the state of the mass on the spring below, without friction. Hamilton's two equations say how fast the point moves: ∂H/∂pₓ across, and −∂H/∂x up or down. Together they carry it along its ellipse.",
  draw(t) {
    const cx = 206, cy = 96, a = 84, b = 54, w = (TAU * t) / 4, x = a * Math.cos(w), p = -b * Math.sin(w), vx = -a * Math.sin(w) * 0.62, vp = -b * Math.cos(w) * 0.62, py = cy - p, my = 214, X = cx + x;
    return line(cx - 134, cy, cx + 138, cy, "pp-thin") + arrow(cx + 130, cy, cx + 142, cy, "pp-thin", 7) + arrow(cx, 178, cx, 4, "pp-thin", 7) + text(cx + 138, cy + 18, sym("x")) + text(cx - 8, 15, sub("p", "x"), "end") + ellipse(cx, cy, a / 2, b / 2, "pp-thin") + ellipse(cx, cy, a * 1.35, b * 1.35, "pp-thin") + ellipse(cx, cy, a, b, "pp-a")
      + line(X, py, X, my - 14, "pp-thin pp-dash") + line(X + vx, py, X + vx, py - vp, "pp-thin pp-dash") + line(X, py - vp, X + vx, py - vp, "pp-thin pp-dash") + vector(X, py, vx, 0, "pp-c") + vector(X, py, 0, -vp, "pp-b") + dot(X, py, 5.5, "pp-a pp-full")
      + arrow(8, 24, 32, 24, "pp-c", 7) + text(38, 29, `∂${sym("H")}/∂${sub("p", "x")}`, "start") + arrow(20, 62, 20, 40, "pp-b", 7) + text(38, 56, `−∂${sym("H")}/∂${sym("x")}`, "start")
      + line(20, my + 15, 352, my + 15, "pp-line") + line(20, my - 20, 20, my + 15, "pp-ground") + coil(20, X - 15, my, 11, 8) + box(X - 15, my - 14, 30, 29);
  },
};
/** Energies of the lines drawn, in units of mgl. At 1 the pendulum can just reach the top. */
export const LEVELS = [-0.6, 0.5, 1, 1.7];
const portrait: Picture = {
  entries: ["hamiltonian-pendulum", "generalised-energy-theorem"], title: "To and fro, or over the top", w: 360, h: 226, still: 0.62, loop: 5,
  alt: "A pendulum swings out to 120 degrees on each side. Beside it, a graph of its momentum against its angle shows closed loops round the middle, a dashed line that crosses itself at 180 degrees, and wavy lines above and below. A point goes round one loop.",
  caption: "Each line has one value of H for a pendulum on a stiff, light rod without friction. On the closed loops it swings to and fro. Outside the dashed line it has enough energy to go right over the top, always turning the same way. L does not depend on the time directly, so H stays constant and the pendulum keeps to its line.",
  draw(t) {
    const [th, p] = WIDE.at(t / 5), cx = 221, cy = 100, k = 38, kp = 31, P: (a: number, b: number) => Pt = (a, b) => [cx + k * a, cy - kp * b], px = 46, py = 92, l = 34, w = Math.PI * k;
    let s = line(cx - w, cy, cx + w, cy, "pp-thin") + line(cx - w, 12, cx - w, 188, "pp-thin") + line(cx + w, 12, cx + w, 188, "pp-thin") + line(cx, 12, cx, 188, "pp-thin");
    for (const E of LEVELS) {
      const top = E < 1 ? Math.acos(-E) : Math.PI, half = range(-1, 1, 80).map((u): Pt => { const a = top * Math.sin((u * Math.PI) / 2); return [a, Math.sqrt(Math.max(0, 2 * (E + Math.cos(a))))]; }), cls = E === 0.5 ? "pp-a" : E === 1 ? "pp-line pp-dash" : E > 1 ? "pp-c" : "pp-line";
      s += path(half.map(([a, b]) => P(a, b)), cls) + path(half.map(([a, b]) => P(a, -b)), cls);
    }
    const f = Math.sqrt(2 * 2.7);
    s += arrow(...P(-0.1, f), ...P(0.16, f), "pp-c") + arrow(...P(0.1, -f), ...P(-0.16, -f), "pp-c") + text(cx + 62, cy - kp * f + 2, "over the top", "start", "pp-small pp-on") + text(cx, 206, "0°") + text(cx - w, 206, "−180°") + text(cx + w, 206, "180°") + text(cx + w / 2, 208, sym("θ")) + text(cx - w - 8, 26, sub("p", "θ"), "end");
    return s + dot(...P(th, p), 5.5, "pp-b pp-full") + line(px, py, px, py + l + 12, "pp-thin pp-dash") + line(px, py, px + l * Math.sin(th), py + l * Math.cos(th), "pp-line") + dot(px, py, 3, "pp-line pp-full") + dot(px + l * Math.sin(th), py + l * Math.cos(th), 7, "pp-b pp-full");
  },
};
/** A free object that starts from q = 0 at t = 0: S = mq²/(2t). Lengths in the drawing at the point marked. */
export const FREE = { q: 78, t: 52, S: 62 };
const jacobi: Picture = {
  entries: ["hamilton-jacobi-equation"], title: "The two slopes of the action", w: 360, h: 200, still: 0,
  alt: "Two graphs of the action S for the same motion. Against the end position q, S curves upwards, and its slope at the marked point is p. Against the end time t, S falls, and its slope at the marked point is minus H.",
  caption: "A free object leaves q = 0 at time zero and arrives at the place q at the time t. End further away at the same time, and the action S of its path grows at the rate p. End later at the same place, and S falls at the rate H. That fall is the Hamilton-Jacobi equation.",
  draw() {
    const { q, t, S } = FREE, gy = 152, x1 = 32, x2 = 212, m1 = (2 * S) / q, m2 = -S / t, tan = (x: number, m: number): string => { const d = 38 / Math.hypot(1, m); return line(x - d, gy - S + d * m, x + d, gy - S - d * m, "pp-b"); };
    return axes(x1, gy, 134, 136, sym("q"), sym("S")) + axes(x2, gy, 140, 136, sym("t"), sym("S")) + line(x1 + q, gy - S, x1 + q, gy, "pp-thin pp-dash") + line(x2 + t, gy - S, x2 + t, gy, "pp-thin pp-dash") + line(x1 + q, gy - S, x2 + t, gy - S, "pp-thin pp-dash") + path(range(0, 1.4, 40).map((u) => [x1 + q * u, gy - S * u * u]), "pp-a") + path(range(0.48, 2.3, 50).map((u) => [x2 + t * u, gy - S / u]), "pp-a")
      + tan(x1 + q, m1) + tan(x2 + t, m2) + dot(x1 + q, gy - S, 5, "pp-b pp-full") + dot(x2 + t, gy - S, 5, "pp-b pp-full") + text(x1 + q - 14, gy - S - 14, `slope ${sym("p")}`, "end", "pp-on") + text(x2 + t + 14, gy - S - 12, `slope −${sym("H")}`, "start", "pp-on") + text(x1 + 62, 192, "same end time", "middle", "pp-small") + text(x2 + 66, 192, "same end position", "middle", "pp-small");
  },
};

// ---------- momentum of a charge ----------
/** A charge on a circle of radius r, whose centre is a distance d below the line where A is zero. Lengths stand for momenta, with qB = 1. */
export const CHARGE = { d: 92, r: 48, state: (w: number): { depth: number; mv: number; qA: number } => ({ depth: CHARGE.d - CHARGE.r * Math.sin(w), mv: CHARGE.r * Math.sin(w), qA: CHARGE.d - CHARGE.r * Math.sin(w) }) };
const charge: Picture = {
  entries: ["momentum-charged-particle", "cyclic-coordinate-conservation", "lagrangian-charged-particle", "hamiltonian-charged-particle"], title: "Two parts that change, a sum that does not", w: 360, h: 214, still: 0.55, loop: 5,
  alt: "Left: a charge goes clockwise round a circle, among sideways arrows that show A, longer lower down. Right: an arrow qA and an arrow for m times the sideways velocity lie end to end. Both change as the charge moves, but they always end at the same dashed line, at the end of the arrow p.",
  caption: "A positive charge circles in a steady, uniform magnetic field that points out of the page. Here A is chosen to point along x and to grow with the distance below the dashed line. Both parts of pₓ change as the charge moves, but pₓ itself does not, because x appears neither in the Lagrangian nor in the Hamiltonian. Another choice of A would give another pₓ.",
  draw(t) {
    const w = Math.PI / 2 - (TAU * t) / 5, { d, r, state } = CHARGE, { mv, qA } = state(w), y0 = 26, cx = 126, x = cx + r * Math.cos(w), y = y0 + d - r * Math.sin(w), bx = 212, k = 0.92, end = bx + k * d;
    let s = line(10, y0, 188, y0, "pp-thin pp-dash") + text(100, 18, `${sym("A")} = 0`, "middle", "pp-small");
    for (const h of [30, 60, 90, 120, 150]) s += arrow(12, y0 + h, 12 + 0.34 * h, y0 + h, "pp-c", 7);
    s += text(36, 208, sym("A")) + dot(cx, y0 + d, r, "pp-line pp-dash") + arrow(x, y, x + 34 * Math.sin(w), y + 34 * Math.cos(w), "pp-a") + text(x + 46 * Math.sin(w) + 4, y + 46 * Math.cos(w) + 4, sym("v")) + dot(x, y, 9, "pp-nut") + text(x, y + 5, "+") + text(cx, 208, "the charge", "middle", "pp-small");
    s += line(bx, 34, bx, 178, "pp-line") + line(end, 34, end, 178, "pp-thin pp-dash") + arrow(bx, 64, bx + k * qA, 64, "pp-c") + text(bx + 8, 50, `${sym("q")}${sub("A", "x")}`, "start") + line(bx + k * qA, 64, bx + k * qA, 106, "pp-thin pp-dash") + vector(bx + k * qA, 106, k * mv, 0, "pp-a") + text(bx + 8, 111, `${sym("m")}${sym("ẋ")}`, "start", "pp-on") + arrow(bx, 160, end, 160, "pp-b") + text(bx + 8, 146, sub("p", "x"), "start");
    return s;
  },
};

// ---------- action variable ----------
/** Loops of an oscillator with ½mω²q²: energy E and angular frequency w, in units of the first one. */
export const LOOPS = [{ E: 1, w: 1 }, { E: 1, w: 2 }, { E: 2, w: 2 }].map((o) => ({ ...o, q: Math.sqrt(o.E) / o.w, p: Math.sqrt(o.E), I: o.E / o.w }));
const loops: Picture = {
  entries: ["action-variable", "action-variable-oscillator"], title: "Energy, frequency and the area of a loop", w: 360, h: 212, still: 0,
  alt: "Three loops of momentum against position for an oscillator. The first is wide and has the area 2 pi I. The second, at twice the frequency and the same energy, is half as wide. The third, at twice the frequency and twice the energy, is narrow and tall, with the same area as the first.",
  caption: "The action variable I is the area of the loop divided by 2π, and I₁ is its value for the first loop. The mass is the same in all three. With the same energy E and twice the angular frequency ω, the loop is half as wide, so I is half as large. Twice the energy as well brings it back to its first size: I = E/ω.",
  draw() {
    let s = "";
    for (const [i, o] of LOOPS.entries()) {
      const x = [66, 186, 300][i], y = 84, two = (k: number, c: string): string => (k > 1 ? `2${sym(c)}` : sym(c));
      s += oval(x, y, 41 * o.q, 41 * o.p, "pp-area") + ellipse(x, y, 41 * o.q, 41 * o.p, "pp-a") + arrow(x - 54, y, x + 56, y, "pp-thin", 7) + arrow(x, 156, x, 8, "pp-thin", 7) + text(x + 52, y + 17, sym("q")) + text(x - 8, 17, sym("p"), "end") + text(x, 178, `${two(o.E, "E")} and ${two(o.w, "ω")}`) + text(x, 201, `${sym("I")} = ${o.I < 1 ? "½" : ""}${sub("I", "1")}`);
    }
    return s;
  },
};
/** The string is halved during about eight swings. Times in units of √(L₁/g); state: angle and its rate, small swings. */
export const SHORT = { end: 52, h: 0.02, top: 12 * DEG, L: (t: number): number => { const u = Math.min(1, Math.max(0, t / SHORT.end)); return 1 - 0.5 * u * u * (3 - 2 * u); } };
const dL = (t: number): number => (SHORT.L(t + 1e-4) - SHORT.L(t - 1e-4)) / 2e-4;
export const SHRINK = march((t, [th, w]) => [w, -(2 * dL(t) * w + th) / SHORT.L(t)], [SHORT.top, 0], SHORT.h, SHORT.end / SHORT.h);
export const GROW = 2 ** 0.75; // how much the angle grows when the length is halved
const shorten: Picture = {
  entries: ["pendulum-adiabatic-amplitude", "action-variable"], title: "A shorter string, a wider swing", w: 360, h: 226, still: 7.82, loop: 8,
  alt: "The string of a swinging pendulum is pulled up slowly through a hole until it is half as long. The angle of its swing grows. Beside it, a point goes round a loop of momentum against angle that changes from tall and narrow to low and wide.",
  caption: "The string is pulled up slowly through a hole until half its length is left. The largest angle grows from θ₁ to θ₂, which is 1.68 times as large, as long as the swings are small. On the right, the loop of momentum against angle becomes wider and lower, but its area stays almost the same.",
  draw(t) {
    const s = (t / 8) * SHORT.end, [th, w] = at(SHRINK, SHORT.h, s), L = SHORT.L(s), l = 172, px = 92, py = 32, cx = 276, cy = 112, ka = 40 / SHORT.top, kp = 66 / SHORT.top, ray = (a: number, r: number, cls: string): string => line(px, py, px + r * Math.sin(a), py + r * Math.cos(a), cls), t2 = SHORT.top * GROW;
    return line(26, py, px - 4, py, "pp-ground") + line(px + 4, py, 158, py, "pp-ground") + line(px, py, px, 12, "pp-line") + arrow(px + 12, 24, px + 12, 5, "pp-b", 8) + [-1, 1].map((k) => ray(k * SHORT.top, l, "pp-thin pp-dash") + ray(k * t2, l / 2, "pp-thin pp-dots")).join("") + arc(px, py, l, -Math.PI / 2 - SHORT.top, -Math.PI / 2 + SHORT.top, "pp-thin pp-dash") + arc(px, py, l / 2, -Math.PI / 2 - t2, -Math.PI / 2 + t2, "pp-thin pp-dots")
      + text(px + l * Math.sin(SHORT.top) + 14, py + l * Math.cos(SHORT.top) + 2, sub("θ", "1")) + text(px + (l / 2) * Math.sin(t2) + 16, py + (l / 2) * Math.cos(t2) + 3, sub("θ", "2")) + ray(th, l * L, "pp-line") + dot(px + l * L * Math.sin(th), py + l * L * Math.cos(th), 9, "pp-a pp-full")
      + arrow(cx - 78, cy, cx + 80, cy, "pp-thin", 7) + arrow(cx, cy + 82, cx, cy - 92, "pp-thin", 7) + text(cx + 76, cy + 18, sym("θ")) + text(cx - 8, cy - 84, sub("p", "θ"), "end") + ellipse(cx, cy, 40, 66, "pp-line pp-dash") + ellipse(cx, cy, 40 * GROW, 66 / GROW, "pp-line pp-dots") + text(cx + 30, cy - 56, "before", "start", "pp-small") + text(cx + 52, cy + 38, "after", "start", "pp-small") + dot(cx + ka * th, cy - kp * L * L * w, 5.5, "pp-a pp-full");
  },
};

// ---------- worked cases ----------
export const ATWOOD = { m1: 2, m2: 1, share: (2 - 1) / (2 + 1) }; // acceleration as a share of g
const atwood: Picture = {
  entries: ["atwood-acceleration"], title: "Two masses on a rope, and a free fall", w: 360, h: 236, still: 1.6, loop: 2,
  alt: "Two masses hang over a pulley. The left one is twice as heavy and moves down while the right one moves up. A free ball that started at the same moment has fallen three times as far.",
  caption: "Here m₁ is twice m₂, and all start from rest, with no friction and a light rope and pulley. The arrows show the two weights. Their difference, as large as m₂g, has to speed up both masses, which are 3m₂ together. So the acceleration is a third of g, and a free ball falls three times as far in the same time.",
  draw(t) {
    const g = 66, y0 = 76, s = (ATWOOD.share * g * t * t) / 2, f = (g * t * t) / 2, xl = 82, xr = 126, y1 = y0 + s, y2 = 132 - s, u = 26;
    return line(60, 6, 148, 6, "pp-ground") + line(104, 6, 104, 32, "pp-line") + dot(104, 32, 22, "pp-wheel") + dot(104, 32, 3, "pp-line pp-full") + line(xl, 32, xl, y1 - 14, "pp-line") + line(xr, 32, xr, y2 - 11, "pp-line") + line(22, y0, 256, y0, "pp-thin pp-dash")
      + box(xl - 17, y1 - 15, 34, 30) + text(xl, y1 + 5, sub("m", "1")) + box(xr - 14, y2 - 12, 28, 24) + text(xr, y2 + 5, sub("m", "2")) + arrow(xl, y1 + 15, xl, y1 + 15 + 2 * u, "pp-b") + arrow(xr, y2 + 12, xr, y2 + 12 + u, "pp-b", 8) + text(xl - 8, y1 + 21 + 2 * u, `${sub("m", "1")}${sym("g")}`, "end") + text(xr + 8, y2 + 18 + u, `${sub("m", "2")}${sym("g")}`, "start")
      + dot(240, y0 + f, 8, "pp-a pp-full") + line(196, 217, 340, 217, "pp-ground") + (s > 10 ? span(40, y1, 40, y0, sym("s"), -1) + span(272, y0, 272, y0 + f, `3${sym("s")}`, -1) : "") + text(268, 234, "free fall", "middle", "pp-small");
  },
};
/** Slides from (0, 0) to (π, 2), y downwards, with a = g = 1. Each is given by its share u from 0 to 1. */
const TRACKS: { cls: string; f: (u: number) => Pt }[] = [
  { cls: "pp-a", f: (u) => [Math.PI * u - Math.sin(Math.PI * u), 1 - Math.cos(Math.PI * u)] },
  { cls: "pp-b pp-dash", f: (u) => [Math.PI * u, 2 * u] },
  { cls: "pp-c pp-dots", f: (u) => { const w = (u * Math.PI) / 2; return [Math.PI * (1 - Math.cos(w) ** 0.25), 2 * Math.sin(w) ** 0.25]; } },
];
export const SLIDES = TRACKS.map(({ cls, f }) => {
  const N = 1500, time = [0], pts: Pt[] = [[0, 0]];
  for (let i = 1; i <= N; i++) { const p = f((1 - Math.cos((Math.PI * i) / N)) / 2), [x, y] = pts[i - 1]; time.push(time[i - 1] + (2 * Math.hypot(p[0] - x, p[1] - y)) / (Math.sqrt(2 * y) + Math.sqrt(2 * p[1]))); pts.push(p); }
  return { cls, time: time[N], line: pts.filter((_, i) => i % 15 === 0), at: (t: number): Pt => { const i = time.findIndex((v) => v >= t); if (i < 0) return pts[N]; if (i === 0) return pts[0]; const u = (t - time[i - 1]) / (time[i] - time[i - 1]); return [pts[i - 1][0] + u * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + u * (pts[i][1] - pts[i - 1][1])]; } };
});
const quickest: Picture = {
  entries: ["brachistochrone-time", "euler-equation-variational"], title: "Which slide is quickest?", w: 360, h: 226, still: 1.9, loop: 3.4,
  alt: "Three slides join the same two points: a straight one, a smooth curve that starts steeply, and one that drops almost straight down and then runs level. Three beads start together. The one on the smooth curve arrives first and the one on the straight slide last.",
  caption: "Three beads start from rest together, slide without friction and are caught at the end. The straight slide is the shortest but the slowest. The dotted one gains speed early, but takes a long way round. The solid curve, a cycloid, is quicker than any other slide between these two points.",
  draw(t) {
    const x0 = 48, y0 = 30, k = 82, P = ([x, y]: Pt): Pt => [x0 + k * x, y0 + k * y], u = (t / 2.3) * Math.PI, [ex, ey] = P([Math.PI, 2]);
    let s = line(x0, y0, x0, ey, "pp-thin") + line(x0, ey, ex + 18, ey, "pp-thin") + span(x0 - 16, ey, x0 - 16, y0, `2${sym("a")}`, -1);
    for (const c of SLIDES) s += path(c.line.map(P), c.cls);
    for (const c of SLIDES) s += dot(...P(c.at(u)), 6, `${c.cls.split(" ")[0]} pp-full`);
    return s + dot(x0, y0, 3, "pp-line pp-full") + text(x0 + 140, y0 + 66, "straight", "start", "pp-small") + text(x0 + 80, y0 + 100, "cycloid", "start", "pp-small") + text(ex + 4, ey + 22, "end", "middle", "pp-small") + text(x0 + 10, y0 - 10, "start", "middle", "pp-small");
  },
};
/** A pendulum of length 1 with g = m = 1 that swings between two angles from the vertical while it goes round. With these it goes round three times in five swings out and in. */
export const ROUND = { low: 26.13028 * DEG, high: 58 * DEG, p: 0.4420544, end: 5 * 3.36792142, h: 0.005 };
export const ORBIT = march((_, [th, w]) => [w, -Math.sin(th) + (ROUND.p ** 2 * Math.cos(th)) / Math.sin(th) ** 3, ROUND.p / Math.sin(th) ** 2], [ROUND.high, 0, 0], ROUND.h, Math.round(ROUND.end / ROUND.h));
const spherical: Picture = {
  entries: ["spherical-pendulum-angular-momentum", "spherical-pendulum-equation", "cyclic-coordinate-conservation"], title: "A pendulum that swings all round", w: 360, h: 226, still: 1.1, loop: 8,
  alt: "Left: a pendulum swings round the vertical, and its angle theta grows and shrinks. Right: its path seen from above is a rosette between two dashed circles. A shaded slice follows it, long and thin far out, short and wide near the middle.",
  caption: "On the right the path is seen from above. The shaded slice, which the line from the middle has swept in the last moment, always has the same area, because the angular momentum about the vertical stays constant. It stays constant because the angle round the vertical does not appear in the Lagrangian, and so the pendulum turns faster round the vertical when it hangs closer to it. The angle θ goes to and fro between two limits.",
  draw(t) {
    const now = (t / 8) * ROUND.end, st = (u: number): number[] => at(ORBIT, ROUND.h, ((u % ROUND.end) + ROUND.end) % ROUND.end), b = 108, px = 104, py = 30, c = Math.cos(22 * DEG), q = Math.sin(22 * DEG), cx = 276, cy = 112, k = 88;
    const side = (th: number, f: number): Pt => [px + b * Math.sin(th) * Math.cos(f), py + b * (Math.cos(th) * c + Math.sin(th) * Math.sin(f) * q)], top = ([th, , f]: number[]): Pt => [cx + k * Math.sin(th) * Math.cos(f), cy + k * Math.sin(th) * Math.sin(f)], ring = (th: number): string => path(range(0, TAU, 60).map((f) => side(th, f)), "pp-thin pp-dash"), z = st(now), [x, y] = side(z[0], z[2]), [u, v] = top(z), a = Math.atan2(y - py, x - px);
    return line(px - 24, py, px + 24, py, "pp-ground") + line(px, py, px, py + b * c + 14, "pp-thin pp-dash") + ring(ROUND.low) + ring(ROUND.high) + line(px, py, x, y, "pp-line") + path(range(Math.min(a, Math.PI / 2), Math.max(a, Math.PI / 2), 12).map((e) => [px + 34 * Math.cos(e), py + 34 * Math.sin(e)]), "pp-line") + dot(x, y, 8, "pp-a pp-full") + text(px + 47 * Math.cos((a + Math.PI / 2) / 2), py + 47 * Math.sin((a + Math.PI / 2) / 2) + 5, sym("θ"), "middle", "pp-on")
      + dot(cx, cy, k * Math.sin(ROUND.low), "pp-thin pp-dash") + dot(cx, cy, k * Math.sin(ROUND.high), "pp-thin pp-dash") + path(range(0, 1, 260).map((e) => top(at(ORBIT, ROUND.h, e * ROUND.end))), "pp-thin") + area([[cx, cy], ...range(now - 0.75, now, 14).map((e) => top(st(e)))]) + line(cx, cy, u, v, "pp-line") + dot(cx, cy, 2.5, "pp-line pp-full") + dot(u, v, 6, "pp-a pp-full") + text(px, 220, "from the side", "middle", "pp-small") + text(cx, 220, "from above", "middle", "pp-small");
  },
};
/** Angle where the push of the sphere has fallen to zero. */
export const LEAVE = Math.acos(2 / 3);
/** An object that slides off a sphere of radius 1, with g = 1: its place, and its angle while it is on the sphere. It starts from rest at the top, a long time ago. */
export function slid(t: number): { x: number; y: number; th: number; on: boolean } {
  const a0 = 8 * DEG, end = Math.log(Math.tan(LEAVE / 4) / Math.tan(a0 / 4));
  if (t <= end) { const th = 4 * Math.atan(Math.tan(a0 / 4) * Math.exp(t)); return { x: Math.sin(th), y: Math.cos(th), th, on: true }; }
  const v = Math.sqrt(2 / 3), vy = v * Math.sin(LEAVE), s = Math.min(t - end, -vy + Math.sqrt(vy * vy + 4 / 3));
  return { x: Math.sin(LEAVE) + v * Math.cos(LEAVE) * s, y: 2 / 3 - vy * s - (s * s) / 2, th: LEAVE, on: false };
}
const dome: Picture = {
  entries: ["sliding-off-sphere", "lagrange-equation-with-constraint"], title: "Sliding off a dome", w: 360, h: 230, still: 1.75, loop: 4,
  alt: "A small object slides down a round dome. The arrow F, the push of the dome, points straight outwards and shrinks as the object slides. At 48.2 degrees from the top it is gone, and the object flies off in a curve to the ground.",
  caption: "A small object starts from rest at the top of a smooth, fixed dome, with only the slightest nudge. The push F of the dome keeps it at the same distance from the centre. F shrinks on the way down, and the dome cannot pull. Where F reaches zero, at 48.2° from the top, the object leaves the surface.",
  draw(t) {
    const R = 114, cx = 146, cy = 190, { x, y, th, on } = slid(t / 1.4), X = cx + R * x, Y = cy - 6 - R * y, F = 40 * (3 * Math.cos(th) - 2), u: Pt = [Math.sin(LEAVE), Math.cos(LEAVE)];
    return area(range(0, Math.PI, 60).map((a): Pt => [cx + (R - 6) * Math.cos(a), cy - 6 - (R - 6) * Math.sin(a)]).concat([[cx - R + 6, cy], [cx + R - 6, cy]]), "pp-block") + line(4, cy, 356, cy, "pp-ground") + line(cx, cy - 6, cx, cy - R - 34, "pp-thin pp-dash") + line(cx, cy - 6, cx + u[0] * (R + 34), cy - 6 - u[1] * (R + 34), "pp-thin pp-dash") + text(cx + u[0] * (R + 40), cy - 1 - u[1] * (R + 40), "48.2°", "start")
      + (on ? line(cx, cy - 6, X, Y, "pp-line") + arc(cx, cy - 6, 40, Math.PI / 2 - th, Math.PI / 2, "pp-line") + (th > 0.3 ? text(cx + 54 * Math.sin(th / 2), cy - 6 - 54 * Math.cos(th / 2) + 5, sym("θ")) : "") + vector(X, Y, F * Math.sin(th), -F * Math.cos(th), "pp-a", F > 8 ? sym("F") : "") : "") + (on || Y < cy - 7 ? arrow(X, Y, X, Y + 40, "pp-b") + text(X + 9, Y + 30, `${sym("m")}${sym("g")}`, "start", "pp-on") : "") + dot(X, Y, 6, "pp-a pp-full");
  },
};

// Added 26 December 2026.
export const STRETCHES = [{ a: 1, b: 1 }, { a: 2, b: 0.5 }, { a: 2, b: 1 }].map((s) => ({ ...s, bracket: s.a * s.b })); // Q = a q, P = b p, so {Q, P} = a b
const bracketArea: Picture = {
  entries: ["poisson-bracket-canonical"], title: "An allowed change keeps the area", w: 360, h: 196, still: 0,
  alt: "Three small graphs. The first has a square in the plane of q and p. In the second it has become twice as wide and half as high, with the bracket equal to 1. In the third it is twice as wide and just as high, with the bracket equal to 2.",
  caption: "The square is a patch of values of q and p. Its shape is drawn again for two sets of new variables, Q and P. For one coordinate and its momentum, the bracket {Q, P} says by how much the change multiplies areas. An allowed change gives 1 and keeps every area, while stretching q alone gives 2 and fails the test.",
  draw() {
    const g = 128, u = 44, Q = sym("Q"), P = sym("P"), q = sym("q"), p = sym("p");
    return STRETCHES.map(({ a, b, bracket }, i) => {
      const x = [30, 122, 244][i]!, w = a * u, h = b * u;
      return area([[x, g], [x + w, g], [x + w, g - h], [x, g - h]], i === 2 ? "pp-area-b" : "pp-area") + path([[x, g - h], [x + w, g - h], [x + w, g]], i === 2 ? "pp-b" : "pp-a") + axes(x, g, i ? 104 : 62, 70, i ? Q : q, i ? P : p)
        + (i ? text(x + 48, 22, `${Q} = 2${q}`) + text(x + 48, 42, i === 1 ? `${P} = ${p}/2` : `${P} = ${p}`) + text(x + 46, g + 40, `{${Q}, ${P}} = ${bracket}`) + text(x + 46, g + 60, i === 1 ? "allowed" : "not allowed") : text(x + 24, 32, "before"));
    }).join("");
  },
};
export const BAR = { q0: 24, l: 290, T: 4, q: (x: number, t: number): number => BAR.q0 * Math.cos((Math.PI * x) / BAR.l) * Math.cos((TAU * t) / BAR.T),
  kin: (x: number, t: number): number => (Math.cos((Math.PI * x) / BAR.l) * Math.sin((TAU * t) / BAR.T)) ** 2, el: (x: number, t: number): number => (Math.sin((Math.PI * x) / BAR.l) * Math.cos((TAU * t) / BAR.T)) ** 2 }; // both energies as shares of the same largest value
const wavingRod: Picture = {
  entries: ["lagrangian-density", "field-equation"], title: "Every point of a rod has its own displacement", w: 360, h: 236, still: 0.5, loop: 4,
  alt: "A rod with thin cross-marks that move to and fro along it. For one mark an arrow q runs from its rest place to where it is now, and another shows its velocity. Below, one curve shows the energy of motion, high at the ends, and a dashed one the elastic energy, high in the middle.",
  caption: "An even rod with free ends vibrates along its length. The letter x only says which point is meant, and q is how far that point has moved (q̇ is its velocity). Where q changes with time there is energy of motion, and where q differs from point to point the rod is squeezed or stretched and stores elastic energy. The Lagrangian density is the first minus the second for each cubic metre, here with elastic stretching drawn far too large.",
  draw(t) {
    const x0 = 35, y = 74, h = 17, at = (x: number): number => x0 + x + BAR.q(x, t), x = 0.15 * BAR.l, g = 200, H = 62, v = (-28 * Math.cos((Math.PI * x) / BAR.l)) * Math.sin((TAU * t) / BAR.T), curve = (f: (x: number, t: number) => number, cls: string): string => path(range(0, BAR.l, 60).map((s): Pt => [x0 + s, g - H * f(s, t)]), cls);
    return box(at(0), y - h, at(BAR.l) - at(0), 2 * h) + range(0, BAR.l, 20).slice(1, -1).map((s, i) => line(at(s), y - h, at(s), y + h, i === 2 ? "pp-b pp-thick" : "pp-thin")).join("")
      + line(x0 + x, y - h - 24, x0 + x, y + h + 24, "pp-line pp-dash") + text(x0 + x, y - h - 30, "rest place") + vector(x0 + x, y - h - 10, BAR.q(x, t), 0, "pp-b") + text(x0 + x + (BAR.q(x, t) < 0 ? 10 : -10), y - h - 7, sym("q"), "middle", "pp-on") + vector(at(x), y + h + 12, v, 0, "pp-c") + (Math.abs(v) > 3 ? text(x0 + x + 46, y + h + 18, qd, "middle", "pp-on") : "")
      + arrow(x0, g, 350, g, "pp-thin", 7) + text(346, g + 18, sym("x")) + curve(BAR.kin, "pp-a") + curve(BAR.el, "pp-b pp-dash") + text(x0 - 10, g + 19, "solid: motion", "start") + text(x0 + BAR.l / 2 + 38, g + 19, "dashed: elastic");
  },
};
export const PATCH = { a: 36, p1: 46, p2: 116, k: 0.13, tau: 6 / Math.log(2.5), end: 6, left: (t: number): number => Math.exp(-t / PATCH.tau),
  free: (q: number, p: number, t: number): Pt => [q + PATCH.k * p * t, p], lossy: (q: number, p: number, t: number): Pt => [q + PATCH.k * p * PATCH.tau * (1 - PATCH.left(t)), p * PATCH.left(t)] };
const patchFlow: Picture = {
  entries: ["liouville-theorem"], title: "The patch changes shape but not its area", w: 360, h: 226, still: 4.5, loop: 6,
  alt: "Two graphs of p against q, each with a patch of dots. On the left the upright rectangle leans over into a long slanted shape and its area stays at 100 percent. On the right, with friction, the patch also sinks and gets flatter, and its area shrinks.",
  caption: "Each dot is a copy of the same body, with its own start. On the left nothing acts on it, so each copy keeps its momentum p and the upper dots get ahead: the patch leans over, but its area and the density of the dots stay the same. On the right friction that grows in step with the speed takes momentum away, and the patch shrinks. The theorem holds only where Hamilton's equations hold, without such losses.",
  draw(t) {
    const g = 180, one = (x: number, f: (q: number, p: number, t: number) => Pt, share: number, name: string, c: string): string => {
      const at = (q: number, p: number): Pt => { const [a, b] = f(q, p, t); return [x + a, g - b]; }, rim = [at(0, PATCH.p1), at(PATCH.a, PATCH.p1), at(PATCH.a, PATCH.p2), at(0, PATCH.p2)];
      return axes(x, g, 148, 140, sym("q"), sym("p")) + area(rim, c === "pp-a" ? "pp-area" : "pp-area-b") + path([...rim, rim[0]!], c) + range(0, 41, 41).map((i) => dot(...at(4 + (i % 6) * 5.6, PATCH.p1 + 5 + Math.floor(i / 6) * 10), 1.6, "pp-line pp-full")).join("") + text(x + 72, 20, name) + text(x + 60, g + 34, `area ${Math.round(100 * share)}%`);
    };
    return one(26, PATCH.free, 1, "no friction", "pp-a") + one(206, PATCH.lossy, PATCH.left(t), "with friction", "pp-b");
  },
};

export const ANALYTICAL: Picture[] = [paths, lagrangian, pushes, slopes, tangent, loopOf, portrait, jacobi, charge, loops, shorten, atwood, quickest, spherical, dome, bracketArea, wavingRod, patchFlow];
