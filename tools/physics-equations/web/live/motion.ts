// Adjustable drawings of motion: a throw, a collision, an orbit, and a weight that is pushed to and fro.
import { DEG, arc, arrow, axes, box, coil, dot, line, n, path, range, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

// ---------- a throw ----------
/** Range, height and time of a throw, in metres and seconds. */
export function flight(v: Values): { R: number; H: number; T: number; at: (t: number) => P } {
  const { v_0, theta_0, g } = v, vx = v_0 * Math.cos(theta_0 * DEG), vy = v_0 * Math.sin(theta_0 * DEG), T = (2 * vy) / g;
  return { R: vx * T, H: (vy * vy) / (2 * g), T, at: (t) => [vx * t, vy * t - (g * t * t) / 2] };
}
const FAST = 3; // the throw is played this many times as fast as real
const FIELD = { x: 34, y: 196, w: 306, h: 172 };
/** Metres across the drawing: the first of these that holds every throw shown. */
export const fieldFor = (vs: Values[]): number => [50, 100, 200, 500, 1000].find((w) => vs.every((v) => { const f = flight(v); return f.R <= w && f.H <= (w * FIELD.h) / FIELD.w; })) ?? 1000;
const throwing: Live = {
  id: "throw", entries: ["projectile-range"], title: "Throw it yourself", w: 360, h: 240, moves: true, keeps: true,
  caption: "The path of a ball thrown from ground level over level ground, without air. The brown arrow is the launch velocity. The scale changes when a throw would leave the drawing. Played three times as fast as real.",
  controls: [
    { s: "v_0", name: "launch speed", unit: "m/s", min: 5, max: 40, step: 0.5, start: 20 },
    { s: "theta_0", name: "launch angle", unit: "deg", min: 0, max: 90, step: 1, start: 45 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 25, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]] },
  ],
  finds: { "projectile-range": (v) => flight(v).R },
  draw(v, t, kept) {
    const { x, y, w } = FIELD, f = flight(v), wide = fieldFor(kept ? [v, kept] : [v]), k = w / wide, at = ([a, b]: P): P => [x + a * k, y - b * k], way = (q: Values): P[] => { const o = flight(q); return range(0, o.T, 60).map((u) => at(o.at(u))); };
    let s = line(8, y, 352, y, "pp-ground");
    for (const m of range(0, wide, 5)) s += line(x + m * k, y, x + m * k, y + 5, "pp-line") + text(x + m * k, y + 20, n(m) + (m === wide ? " m" : ""), "middle", "pp-small");
    if (kept) s += path(way(kept), "pp-thin pp-kept") + dot(at([flight(kept).R, 0])[0], y, 4, "pp-thin pp-full");
    s += path(way(v), "pp-a");
    const a = v.theta_0 * DEG, L = v.v_0 * 2.6, u = (t * FAST) % (f.T + 0.7 * FAST);
    s += arrow(x, y, x + L * Math.cos(a), y - L * Math.sin(a), "pp-b pp-thick") + arc(x, y, 22, 0, a, "pp-c");
    const top = at([f.R / 2, f.H]);
    if (f.H * k > 26) s += line(top[0], top[1], top[0], y, "pp-thin pp-dots");
    s += line(at([f.R, 0])[0], y - 7, at([f.R, 0])[0], y + 7, "pp-a pp-thick");
    return s + dot(...at(f.at(Math.min(u, f.T))), 6, "pp-a pp-full");
  },
  says(v) {
    const f = flight(v), o = 90 - v.theta_0;
    if (v.theta_0 < 0.005) return "Thrown level from the ground, it has already landed.";
    if (o < 0.005) return `Straight up and straight down again, in ${say(f.T, "s")}.`;
    return `It is in the air for ${say(f.T, "s")} and rises ${say(f.H, "m")}. ` + (Math.abs(o - v.theta_0) < 1.01 ? "45° goes furthest, and near it a small change of angle hardly matters." : `An angle of ${say(o, "deg", 4)} would land at the same place.`);
  },
  handle: {
    at: (v) => [FIELD.x + v.v_0 * 2.6 * Math.cos(v.theta_0 * DEG), FIELD.y - v.v_0 * 2.6 * Math.sin(v.theta_0 * DEG)],
    drag: (x, y, v) => ({ ...v, v_0: Math.hypot(x - FIELD.x, y - FIELD.y) / 2.6, theta_0: Math.min(90, Math.max(0, Math.atan2(FIELD.y - y, x - FIELD.x) / DEG)) }),
  },
  guesses: [
    { ask: "Throw twice as fast. How much further does it go?", from: { v_0: 10, theta_0: 45, g: 9.8 }, to: { v_0: 20, theta_0: 45, g: 9.8 }, tell: "Four times as far. It moves twice as fast, and it also stays up twice as long. In the formula, the speed is squared." },
    { ask: "Throw at 60° instead of 30°. Does it go further?", from: { v_0: 25, theta_0: 30, g: 9.8 }, to: { v_0: 25, theta_0: 60, g: 9.8 }, tell: "It lands at the same place. The steeper throw stays up longer but moves along more slowly, and the two effects balance." },
    { ask: "Make the same throw on the Moon. How much further?", from: { v_0: 15, theta_0: 45, g: 9.8 }, to: { v_0: 15, theta_0: 45, g: 1.62 }, tell: "About six times as far, because gravity on the Moon is about a sixth as strong. The range is divided by g." },
  ],
};

// ---------- a collision ----------
/** Velocities after an elastic collision along a line. */
export function bounced({ m_1, m_2, v_1_i, v_2_i }: Values): [number, number] {
  const M = m_1 + m_2;
  return [((m_1 - m_2) * v_1_i + 2 * m_2 * v_2_i) / M, ((m_2 - m_1) * v_2_i + 2 * m_1 * v_1_i) / M];
}
const PXV = 13; // drawing units for each m/s of an arrow
const wide = (m: number): number => 18 * Math.cbrt(m); // every trolley is a cube of the same stuff
const collision: Live = {
  id: "collision", entries: ["elastic-collision-first-object", "elastic-collision-second-object"], title: "Set the masses and the speeds", w: 360, h: 240, beyond: ["elastic-collision-first-object", "elastic-collision-second-object"], moves: true,
  caption: "Two objects on a track without friction. The collision is elastic: no kinetic energy is lost. The arrows show each velocity before (dashed) and after the collision, on one scale. Right is positive. The objects are drawn as cubes of one material, so eight times the mass looks twice as wide. On the track the speeds are in proportion, but distances have no scale.",
  controls: [
    { s: "m_1", name: "mass of object 1", unit: "kg", min: 1, max: 20, step: 0.5, start: 2 },
    { s: "m_2", name: "mass of object 2", unit: "kg", min: 1, max: 20, step: 0.5, start: 1 },
    { s: "v_1_i", name: "velocity of object 1 before", unit: "m/s", min: 0, max: 4, step: 0.1, start: 3 },
    { s: "v_2_i", name: "velocity of object 2 before", unit: "m/s", min: -4, max: 3, step: 0.1, start: 0 },
  ],
  still: 0,
  finds: { "elastic-collision-first-object": (v) => bounced(v)[0], "elastic-collision-second-object": (v) => bounced(v)[1] },
  draw(v, t) {
    const y = 74, mid = 180, meet = v.v_1_i > v.v_2_i, [a, b] = bounced(v), [w1, w2] = [wide(v.m_1), wide(v.m_2)], px = 26;
    const fastest = Math.max(Math.abs(v.v_1_i), Math.abs(v.v_2_i)), after = Math.max(Math.abs(a), Math.abs(b)), T1 = Math.min(3, 105 / (px * Math.max(fastest, 0.1))), T2 = Math.min(3, 150 / (px * Math.max(after, 0.1)));
    let u = (t % (T1 + T2)) - T1; // seconds after they meet
    if (!meet) u = -T1;
    const x1 = mid + px * (u < 0 ? v.v_1_i : a) * u, x2 = mid + px * (u < 0 ? v.v_2_i : b) * u, gap = meet ? 0 : 20;
    const block = (x: number, w: number, k: string): string => box(x, y - w, w, w) + text(x + w / 2, y - w / 2 + 5, k);
    let s = line(8, y, 352, y, "pp-ground") + clip("track", 0, 0, 360, 80, block(x1 - w1 - gap, w1, "1") + block(x2 + gap, w2, "2"));
    // arrows of velocity from one zero line
    const row = (i: number, before: number, now: number, cls: string): string => {
      const yy = 116 + i * 56, bar = (q: number, dy: number, c: string): string => (Math.abs(q * PXV) < 3 ? dot(mid, yy + dy, 3.5, `${cls} pp-full`) : arrow(mid, yy + dy, mid + q * PXV, yy + dy, `${cls} ${c}`, Math.min(9, Math.abs(q * PXV) * 0.6)));
      const tag = (q: number, dy: number): string => text(mid + (q < 0 ? 8 : -8), yy + dy + 5, `${say(q, "m/s", 2)}`, q < 0 ? "start" : "end", "pp-small");
      return text(8, yy + 13, `object ${i + 1}`, "start") + bar(before, 0, "pp-dash") + tag(before, 0) + (meet ? bar(now, 20, "pp-thick") + tag(now, 20) : "");
    };
    s += line(mid, 98, mid, 206, "pp-thin") + row(0, v.v_1_i, a, "pp-a") + row(1, v.v_2_i, b, "pp-b");
    return s + text(352, 228, "dashed: before, solid: after", "end", "pp-small");
  },
  says(v) {
    if (v.v_1_i <= v.v_2_i) return "Object 1 is not catching up with object 2, so they never meet. The equation is for two that do.";
    const [a, b] = bounced(v), back = Math.abs(a) < 1e-6 ? "Object 1 stops dead. " : a < 0 && v.v_1_i > 0 ? "Object 1 is thrown back. " : "";
    return `${back}They come together at ${say(v.v_1_i - v.v_2_i, "m/s")} and part at ${say(b - a, "m/s")}: in an elastic collision these are always equal, whatever the masses.`;
  },
  guesses: [
    { ask: "Two equal objects, one at rest. What does the moving one do?", from: { m_1: 4, m_2: 2, v_1_i: 3, v_2_i: 0 }, to: { m_1: 2, m_2: 2, v_1_i: 3, v_2_i: 0 }, tell: "It stops dead, and the other goes on with all of its velocity." },
    { ask: "A heavy object hits a light one at rest. How fast can the light one go?", from: { m_1: 1, m_2: 1, v_1_i: 3, v_2_i: 0 }, to: { m_1: 20, m_2: 1, v_1_i: 3, v_2_i: 0 }, tell: "Nearly twice as fast as the heavy one came, and never more than twice, however heavy it is." },
    { ask: "A light object hits a heavy one at rest. What happens?", from: { m_1: 2, m_2: 2, v_1_i: 3, v_2_i: 0 }, to: { m_1: 1, m_2: 20, v_1_i: 3, v_2_i: 0 }, tell: "It bounces back at nearly the speed it came with, and the heavy one creeps forward." },
  ],
};

// ---------- an orbit ----------
export const EARTH = { mu: 398600, R: 6370 }; // km³/s² and km: the common values in the tool's records
type Path = { pts: P[]; ts: number[]; end: "round" | "ground" | "away"; e: number; far: number; period: number };
const FRAME = { x: 92, y: 118, k: 0.0038 }; // Earth's centre, and drawing units for each km
let last: { key: string; path: Path } | undefined;
/** The path of something that starts at a distance r, moving sideways at a speed v. Worked out in small steps of time. */
export function orbit(v: number, r: number, mu = EARTH.mu): Path {
  const key = `${v} ${r} ${mu}`;
  if (last?.key === key) return last.path;
  const E = (v * v) / 2 - mu / r, h = r * v, e = Math.sqrt(Math.max(0, 1 + (2 * E * h * h) / (mu * mu))), a = -mu / (2 * E), period = E < 0 ? TAU * Math.sqrt(a ** 3 / mu) : Infinity;
  let q = [-r, 0, 0, v], t = 0, turned = 0, end: Path["end"] = "round";
  const pull = ([x, y, vx, vy]: number[]): number[] => { const d3 = Math.hypot(x, y) ** 3; return [vx, vy, (-mu * x) / d3, (-mu * y) / d3]; };
  const add = (p: number[], d: number[], s: number): number[] => p.map((z, i) => z + d[i] * s);
  const pts: P[] = [[q[0], q[1]]], ts = [0];
  for (let i = 0; i < 6000; i++) {
    const d = Math.hypot(q[0], q[1]), dt = 0.02 * Math.sqrt(d ** 3 / mu), k1 = pull(q), k2 = pull(add(q, k1, dt / 2)), k3 = pull(add(q, k2, dt / 2)), k4 = pull(add(q, k3, dt));
    const w = q.map((z, j) => z + ((k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) * dt) / 6);
    turned += Math.abs(Math.atan2(q[0] * w[1] - q[1] * w[0], q[0] * w[0] + q[1] * w[1]));
    q = w; t += dt;
    pts.push([q[0], q[1]]); ts.push(t);
    if (Math.hypot(q[0], q[1]) < EARTH.R) { end = "ground"; break; }
    if (turned >= TAU) break;
    if (q[0] * FRAME.k > 290 || Math.abs(q[1]) * FRAME.k > 140) { end = "away"; break; }
  }
  const path: Path = { pts, ts, end, e, period, far: E < 0 ? 2 * a - r : Infinity };
  last = { key, path };
  return path;
}
const orbiting: Live = {
  id: "orbit", entries: ["vis-viva-equation"], title: "Launch a satellite sideways", w: 360, h: 236, moves: true, keeps: true,
  caption: "Earth and the path of a satellite, to scale. It sets off sideways at the brown arrow, and then only Earth's gravity acts: the air and all other bodies are left out. The equation gives its energy per kilogram at any point of the path; the sign of that energy decides whether it can ever get away. Played 4000 times as fast as real.",
  controls: [
    { s: "v", name: "launch speed", unit: "km/s", min: 3, max: 11, step: 0.1, start: 7.3 },
    { s: "r", name: "distance from Earth's centre", unit: "km", min: 7000, max: 20000, step: 100, start: 10000 },
    { s: "mu", name: "gravitational parameter", unit: "km^3/s^2", min: EARTH.mu, max: EARTH.mu, step: 1, start: EARTH.mu },
  ],
  still: 1.2,
  finds: { "vis-viva-equation": ({ v, r, mu }) => ((v * v) / 2 - mu / r) * 1e6 },
  draw(v, t, kept) {
    const at = ([x, y]: P): P => [FRAME.x + x * FRAME.k, FRAME.y + y * FRAME.k], o = orbit(v.v, v.r), T = o.ts.at(-1)!;
    const speed = 4000 /* as the caption says */, u = (t * speed) % (T + (o.end === "round" ? 0 : speed * 0.8)), i = Math.max(1, o.ts.findIndex((q) => q >= u)), k = u >= T ? 1 : (u - o.ts[i - 1]) / (o.ts[i] - o.ts[i - 1]), j = u >= T ? o.ts.length - 1 : i;
    const here: P = [0, 1].map((c) => o.pts[j - 1][c] + (o.pts[j][c] - o.pts[j - 1][c]) * k) as P;
    let s = `<circle cx="${n(FRAME.x)}" cy="${n(FRAME.y)}" r="${n(EARTH.R * FRAME.k)}" class="pp-block"/>` + text(FRAME.x, FRAME.y + 5, "Earth", "middle", "pp-small");
    if (kept) s += path(orbit(kept.v, kept.r).pts.map(at), "pp-thin pp-kept");
    s += path(orbit(v.v, v.r).pts.map(at), "pp-a");
    const [x0, y0] = at([-v.r, 0]);
    s += arrow(x0, y0, x0, y0 + v.v * 6, "pp-b pp-thick");
    if (o.end === "ground") { const [x, y] = at(o.pts.at(-1)!); s += line(x - 5, y - 5, x + 5, y + 5, "pp-b pp-thick") + line(x - 5, y + 5, x + 5, y - 5, "pp-b pp-thick"); }
    s += dot(...at(here), 5.5, "pp-a pp-full");
    const km = 20000 * FRAME.k;
    return clip("sky", 0, 0, 360, 236, s) + line(352 - km, 224, 352, 224, "pp-line") + line(352 - km, 220, 352 - km, 228, "pp-line") + line(352, 220, 352, 228, "pp-line") + text(352 - km / 2, 216, say(20000, "km"), "middle", "pp-small pp-on");
  },
  says({ v, r }) {
    const o = orbit(v, r), circle = Math.sqrt(EARTH.mu / r), leave = Math.SQRT2 * circle, both = `At this distance a circle needs about ${say(circle, "km/s")}, and from about ${say(leave, "km/s")} on it gets away.`;
    if (o.end === "ground") return `Too slow: it falls to the ground. ${both}`;
    if (o.far === Infinity) return `The energy is not below zero, so by this equation it never comes back. ${both}`;
    if (o.far > 3e5) return `The energy is only just below zero, so by this equation Earth still holds it: it would swing out to ${say(o.far, "km")} before turning back. So far out, other bodies (left out here) would change the path. At this distance a circle needs about ${say(circle, "km/s")}, and a little more speed than now would set it free.`;
    if (o.e < 0.02) return `Very nearly a circle. The energy is below zero, so Earth holds it. ${both}`;
    const low = Math.min(r, o.far) - EARTH.R; // height above the ground
    const more = o.pts.some(([x, y]) => x * FRAME.k > 268 || Math.abs(y) * FRAME.k > 118) ? "The far part lies beyond the edge of the drawing. " : low < 150 ? `At its lowest it is ${low < 1 ? "less than 1 km" : `only ${say(low, "km", 2)}`} above the ground, where the air, left out here, would slow a real satellite at every pass until it came down. ` : "";
    return `The energy is below zero, so Earth holds it: it swings between ${say(Math.min(r, o.far), "km")} and ${say(Math.max(r, o.far), "km")} from the centre. ${more}${both}`;
  },
  handle: {
    at: (v) => [FRAME.x - v.r * FRAME.k, FRAME.y + v.v * 6],
    drag: (x, y, v) => ({ ...v, v: (y - FRAME.y) / 6 }),
  },
  guesses: [
    { ask: "It is in a circle. Launch it a little faster: does it fly off?", from: { v: 6.3, r: 10000, mu: EARTH.mu }, to: { v: 7.3, r: 10000, mu: EARTH.mu }, tell: "No. The circle stretches into an ellipse. Each time round it comes back to the point where it was launched." },
    { ask: "It swings far out and back. Will a little more speed set it free?", from: { v: 8.3, r: 10000, mu: EARTH.mu }, to: { v: 9, r: 10000, mu: EARTH.mu }, tell: "Yes. The energy has passed zero, and now it slows down for ever without turning back. The speed needed is 1.41 times that of the circle." },
    { ask: "Keep the speed of a circle, but start twice as far out. What happens?", from: { v: 6.7, r: 9000, mu: EARTH.mu }, to: { v: 6.7, r: 18000, mu: EARTH.mu }, tell: "It gets away. Twice as far out, gravity has a weaker hold: the speed that made a circle is now just enough to leave." },
  ],
};

// ---------- pushed to and fro ----------
/** Amplitude and lag (radians) of the steady motion. */
export function swing({ F_0, m, omega, omega_0, b }: Values, w = omega): { A: number; lag: number } {
  return { A: F_0 / Math.hypot(m * (w * w - omega_0 * omega_0), b * w), lag: Math.atan2(b * w, m * (omega_0 * omega_0 - w * w)) };
}
const SIDE = 44, MET = 76, UP = 180; // where the weight hangs, and drawing units for each metre of swing: beside it, and up the graph
const graphX = (w: number): number => 138 + w * 34;
const driven: Live = {
  id: "driven", entries: ["driven-amplitude"], title: "Find the rhythm", w: 360, h: 236, moves: true, keeps: true,
  caption: "Left: a weight on a spring, pushed up and down by the force F at the rhythm you choose, at true speed. The dashed lines mark how far it swings. Right: the size of that swing at every rhythm, enlarged. The irregular start is left out. The natural rhythm ω₀ is the one the weight would swing at if nothing pushed it and nothing damped it. 6.28 rad/s is one swing each second.",
  controls: [
    { s: "omega", name: "rhythm of the push", unit: "rad/s", min: 0.2, max: 6, step: 0.1, start: 1.5 },
    { s: "b", name: "damping", unit: "kg/s", min: 0.4, max: 3, step: 0.1, start: 0.5 },
    { s: "omega_0", name: "natural rhythm of the weight", unit: "rad/s", min: 2.5, max: 5, step: 0.1, start: 3, more: true },
    { s: "m", name: "mass", unit: "kg", min: 0.5, max: 4, step: 0.1, start: 1, more: true },
    { s: "F_0", name: "largest push", unit: "N", min: 0.2, max: 1, step: 0.1, start: 1, more: true },
  ],
  still: 0.35,
  finds: { "driven-amplitude": (v) => swing(v).A },
  draw(v, t, kept) {
    const y0 = 140, base = 218, { A, lag } = swing(v), ph = v.omega * t, y = y0 - A * MET * Math.cos(ph - lag), F = v.F_0 * Math.cos(ph) * 34;
    const spring = coil(0, y - 15 - 12, 0, 8, 9), w = 14 + 5 * Math.cbrt(v.m);
    let s = line(SIDE - 26, 12, SIDE + 26, 12, "pp-ground") + `<g transform="translate(${SIDE} 12) rotate(90)">${spring}</g>`;
    for (const q of [1, -1]) s += line(4, y0 - q * A * MET, 76, y0 - q * A * MET, "pp-c pp-dash");
    s += box(SIDE - w, y - 14, 2 * w, 28) + vector(92, y, 0, -F, "pp-b pp-thick") + text(108, y + 5, sym("F"), "middle", "pp-on");
    s += axes(138, base, 216, 196, "", sym("A")) + text(350, base + 15, sym("ω")) + line(134, base - UP / 2, 142, base - UP / 2, "pp-line") + text(147, base - UP / 2 + 5, "0.5 m", "start", "pp-small");
    const top = (q: Values): string => clip("graph", 138, 20, 214, base - 18, curve(graphX(0), graphX(6), (x) => base - 1 - swing(q, Math.max(1e-6, (x - 138) / 34)).A * UP, kept === q ? "pp-thin pp-kept" : "pp-a", 220));
    if (kept) s += top(kept);
    s += line(graphX(v.omega_0), base, graphX(v.omega_0), 30, "pp-thin pp-dots") + text(graphX(v.omega_0), base + 15, sym("ω", "0")) + top(v);
    const gx = graphX(v.omega), gy = base - 1 - A * UP;
    return s + line(gx, base, gx, gy, "pp-c") + dot(gx, gy, 5, "pp-c pp-full");
  },
  says(v) {
    const { m, b, omega, omega_0 } = v, { A, lag } = swing(v), times = (A * m * omega_0 ** 2) / v.F_0, about = say(times, "", 2);
    const size = `It swings ${about === "1" ? "about" : `${about} times`} as far as a steady push of the same size would move it. `;
    if (b >= 2 * m * omega_0) return size + "With this much damping the weight has no rhythm of its own: let go, it would creep back without swinging. The slower the push, the further it moves.";
    if (b >= Math.SQRT2 * m * omega_0) return size + "With this much damping there is no peak: the slower the push, the further the weight swings.";
    const peak = Math.sqrt(omega_0 ** 2 - b ** 2 / (2 * m ** 2)), top = peak < 0.95 * omega_0 ? ` With this much damping the largest swing comes below the natural rhythm, at ${say(peak, "rad/s")}.` : "";
    // Chosen by the lag: within 30° of a quarter-swing the push goes the weight's way at least 5/6 of the time, and the damping outweighs the mistuning.
    const third = Math.PI / 3, close = Math.abs(omega / omega_0 - 1) < 0.05 ? "The push matches the natural rhythm closely. Most of the time it" : "Most of the time the push";
    if (lag >= third && lag <= 2 * third) return `${size}${close} goes the way the weight is moving, so it feeds the swing. Here it is mainly the damping that limits it.${top}`;
    if (lag < third) return size + (lag > 0.35 ? "The weight begins to lag behind the push." : times < 2 ? "The weight has time to follow, almost in step with the push." : "The weight moves almost in step with the push.") + top;
    return size + (lag < 2.6 ? "The weight lags far behind the push." : `The weight moves almost opposite to the push.${times < 1 ? " The push turns round before the weight has got going." : ""}`) + top;
  },
  handle: { at: (v) => [graphX(v.omega), 217 - swing(v).A * UP], drag: (x, _y, v) => ({ ...v, omega: (x - 138) / 34 }) },
  guesses: [
    { ask: "Push just as hard, but twice as often. Does it swing twice as far?", from: { omega: 1.5, b: 0.5, omega_0: 3, m: 1, F_0: 1 }, to: { omega: 3, b: 0.5, omega_0: 3, m: 1, F_0: 1 }, tell: "Four and a half times as far. The push now matches the natural rhythm of the weight. This is resonance." },
    { ask: "Push even faster. Does the swing keep growing?", from: { omega: 3, b: 0.5, omega_0: 3, m: 1, F_0: 1 }, to: { omega: 6, b: 0.5, omega_0: 3, m: 1, F_0: 1 }, tell: "No, it almost stops. The push changes direction before the weight has got going." },
    { ask: "Double the damping far from the natural rhythm. Does it matter?", from: { omega: 1, b: 0.5, omega_0: 3, m: 1, F_0: 1 }, to: { omega: 1, b: 1, omega_0: 3, m: 1, F_0: 1 }, tell: "Hardly at all here. Damping matters near the peak, which has dropped to half its height." },
  ],
};
export const MOTION = [throwing, collision, orbiting, driven];
