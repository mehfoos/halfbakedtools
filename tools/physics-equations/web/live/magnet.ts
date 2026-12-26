// Adjustable drawings of magnetism, induction, alternating currents, waves on lines and in pipes, antennas and plasmas.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Control, type Guess, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

export const MU0 = 1.25663706127e-6, QE = 1.602176634e-19, C0 = 299792458; // as in the tool's records (tested)
const U = 1.66053906892e-27; // kilograms in a unified atomic mass unit
const small = (x: number, y: number, s: string, anchor = "start"): string => text(x, y, s, anchor, "pp-small pp-on");
/** Field into the page: a cross. Out of the page: a dot in a ring. */
const into = (x: number, y: number, r = 4, cls = "pp-thin"): string => line(x - r, y - r, x + r, y + r, cls) + line(x - r, y + r, x + r, y - r, cls);
const out = (x: number, y: number, r = 5, cls = "pp-thin"): string => dot(x, y, r, cls) + dot(x, y, 1.3, `${cls} pp-full`);
/** A field at right angles to the page: the number of marks in the box follows its strength. No marks in the bare places (left, top, right, bottom), where labels are. */
function field(x: number, y: number, w: number, h: number, gap: number, mark: (x: number, y: number) => string, ...bare: number[][]): string {
  const a = Math.max(1, Math.round(w / gap)), b = Math.max(1, Math.round(h / gap));
  let s = "";
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = x + ((i + 0.5) * w) / a, q = y + ((j + 0.5) * h) / b; if (!bare.some(([l, t, r, d]) => p > l && p < r && q > t && q < d)) s += mark(p, q); }
  return s;
}
/** A bar from a zero line, to the right for a positive value; a dot where it is too short to see. */
const bar = (x: number, y: number, len: number, cls: string, h = 12): string => (Math.abs(len) < 1.5 ? dot(x, y, 2.5, `${cls} pp-full`) : `<rect x="${n(Math.min(x, x + len))}" y="${n(y - h / 2)}" width="${n(Math.abs(len))}" height="${h}" class="${cls} pp-full"/>`);
const tick = (x: number, y: number, h = 9): string => line(x, y - h, x, y + h, "pp-line pp-kept");
/** A length to compare with, its name above. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + small(x + w / 2, y - 7, label, "middle");
const only = (s: string, name: string, unit: string, x: number): Control => ({ s, name, unit, min: x, max: x, step: 1, start: x });
/** A share in per cent, never rounded up to the whole. */
export const pc = (x: number, sig = 3): string => { const s = say(x * 100, "", sig); return x < 1 && s === "100" ? "just under 100%" : `${s}%`; };
const turnsOf = (many: number): string => (Math.abs(many - 1) < 0.005 ? "one turn" : `${say(many, "", 3)} turns`);

// ---------- a charged particle bent by a field ----------
const ION: Control[] = [
  { s: "m", name: "mass of the particle", unit: "u", min: 1, max: 4, step: 0.5, start: 2 },
  { s: "q", name: "charge of the particle", unit: "C", min: 1.6e-19, max: 3.2e-19, step: 1.6e-19, start: 1.6e-19 },
];
/** Radius in centimetres; mass in u, speed in km/s, charge in C, field in mT. */
export const radius = ({ m, v, q, B }: Values): number => ((m * U * v * 1e3) / (q * B * 1e-3)) * 100;
/** Time for a full turn, in microseconds. */
export const turnTime = ({ m, q, B }: Values): number => ((TAU * m * U) / (q * B * 1e-3)) * 1e6;
const HB = { x: 104, y: 180, s: 10, run: 92 };
const halfTurn: Live = {
  id: "half-turn", entries: ["cyclotron-radius"], title: "Send a charge into a magnetic field", w: 360, h: 240, unit: "cm", moves: true, keeps: true, beyond: ["cyclotron-radius"],
  caption: "A positive particle in a vacuum flies from the left into a magnetic field that points into the page (crosses: the more there are, the stronger it is). Brown: the magnetic force. Navy: the velocity. Each arrow keeps one scale. Played a million times slower than real.",
  controls: [{ s: "v", name: "speed of the particle", unit: "km/s", min: 50, max: 100, step: 1, start: 80 }, { s: "B", name: "magnetic field", unit: "mT", min: 50, max: 100, step: 1, start: 60 }, ...ION],
  still: 1.75,
  finds: { "cyclotron-radius": radius },
  draw(v, t, kept) {
    const { x: X, y: Y, s: k, run } = HB, r = radius(v) * k, fast = v.v, whole = 2 * run + Math.PI * r - v.v * 0.42, d = Math.min(whole, (t * fast) % (whole + fast * 0.5));
    const at = (q: number): [number, number, number] => { if (q < run) return [X - run + q, Y, 0]; const a = Math.min(Math.PI, (q - run) / r); return a < Math.PI ? [X + r * Math.sin(a), Y - r + r * Math.cos(a), a] : [X - (q - run - Math.PI * r), Y - 2 * r, a]; };
    const way = (q: number, R: number, cls: string): string => path([[X - run, Y], ...range(0, Math.PI, 60).map((a): P => [X + R * Math.sin(a), Y - R + R * Math.cos(a)]), [X - run, Y - 2 * R]].slice(0, q) as P[], cls);
    let s = `<rect x="${X}" y="0" width="${360 - X}" height="240" class="pp-area"/>` + field(X, 0, 360 - X, 240, 34 * Math.sqrt(50 / v.B), into, [276, 204, 346, 238]) + line(X, 0, X, 240, "pp-thin pp-dash");
    if (kept) s += way(99, radius(kept) * k, "pp-thin pp-kept");
    s += way(99, r, "pp-a pp-faint") + path(range(0, d, 80).map((q): P => { const [x, y] = at(q); return [x, y]; }), "pp-a");
    s += line(X, Y - r, X + r, Y - r, "pp-c") + dot(X, Y - r, 3, "pp-c pp-full") + (r > 24 ? text(X + r / 2, Y - r - 6, sym("r"), "middle", "pp-on") : text(X - 14, Y - r + 5, sym("r"), "middle", "pp-on"));
    const [x, y, a] = at(d), F = (v.q * v.v * v.B) / 3.2e-19 / 1e4, inside = d > run && d < run + Math.PI * r;
    s += vector(x, y, v.v * 0.42 * Math.cos(a), -v.v * 0.42 * Math.sin(a), "pp-a") + (inside ? vector(x - 6 * Math.sin(a), y - 6 * Math.cos(a), -F * 60 * Math.sin(a), -F * 60 * Math.cos(a), "pp-b pp-thick") : "") + dot(x, y, 6, "pp-a pp-full");
    return s + small(8, Y + 16, "in") + small(8, Y - 2 * r > 26 ? Y - 2 * r - 9 : Y - 2 * r + 18, "out") + ruler(286, 230, 5 * k, "5 cm");
  },
  says(v) {
    return `The force is always at right angles to the motion, so it turns the particle but never makes it faster. It leaves after half a circle, ${say(2 * radius(v), "cm")} from where it came in and ${say(turnTime(v) / 2, "us")} later.`;
  },
  guesses: [
    { ask: "Double the speed. Does the particle leave the field sooner?", from: { v: 50, B: 60, m: 2, q: 1.6e-19 }, to: { v: 100, B: 60, m: 2, q: 1.6e-19 }, tell: "No, it takes exactly as long. It is twice as fast, but its half circle is also twice as wide." },
    { ask: "Take a particle with four times the mass, at the same speed. How much wider is its path?", from: { v: 80, B: 80, m: 1, q: 1.6e-19 }, to: { v: 80, B: 80, m: 4, q: 1.6e-19 }, tell: "Four times as wide. The force is the same, but it has four times the mass to turn. Magnets can sort particles in this way." },
    { ask: "Give it twice the charge in half the field. Which way does the path change?", from: { v: 80, B: 100, m: 3, q: 1.6e-19 }, to: { v: 80, B: 50, m: 3, q: 3.2e-19 }, tell: "It does not change at all. Only the charge times the field counts, and that product is the same as before." },
  ],
};

const RUN = { x: 224, y: 104, s: 12, slow: 20, fast: 40, end: 14 };
const twoTurns: Live = {
  id: "two-turns", entries: ["cyclotron-period"], title: "Race two particles round in a circle", w: 360, h: 240, unit: "us", moves: true, keeps: true,
  caption: "Two equal positive particles start together from one point, one at 20 km/s (brown) and one at 40 km/s (navy), in a magnetic field that points into the page. Below: a time line. Each green mark is a moment when a full turn is done. Paths are to scale. Played half a million times slower than real.",
  controls: [
    { s: "B", name: "magnetic field", unit: "mT", min: 40, max: 100, step: 1, start: 50 },
    { s: "m", name: "mass of each particle", unit: "u", min: 2, max: 8, step: 0.5, start: 4 },
    ION[1],
  ],
  still: 1,
  finds: { "cyclotron-period": turnTime },
  draw(v, t, kept) {
    const T = turnTime(v), now = (t * 2) % RUN.end, a = (TAU * now) / T, { x: X, y: Y } = RUN, px = (q: number): number => 14 + q * 22.6;
    let s = field(4, 0, 352, 200, 40 * Math.sqrt(40 / v.B), into, [250, 160, 334, 194], [236, 94, 282, 114]);
    for (const [speed, c] of [[RUN.fast, "pp-a"], [RUN.slow, "pp-b"]] as [number, string][]) {
      const r = radius({ ...v, v: speed }) * RUN.s, x = X - r + r * Math.cos(a), y = Y - r * Math.sin(a);
      s += dot(X - r, Y, r, `${c} pp-faint`) + arc(X - r, Y, r, 0, Math.min(a, TAU), c) + dot(x, y, 6, `${c} pp-full`);
    }
    s += line(X + 6, Y, X + 18, Y, "pp-line") + small(X + 22, Y + 5, "start") + ruler(262, 186, 5 * RUN.s, "5 cm");
    s += line(14, 214, px(RUN.end), 214, "pp-line");
    for (const q of [0, 5, 10]) s += line(px(q), 210, px(q), 218, "pp-line") + small(px(q) + (q ? 0 : 6), 235, `${q} µs`, "middle");
    for (let k = 1; k * T <= RUN.end; k++) s += line(px(k * T), 204, px(k * T), 224, "pp-c pp-thick");
    if (kept) s += tick(px(turnTime(kept)), 214, 11);
    return s + dot(px(now), 214, 5, "pp-a pp-full");
  },
  says(v) {
    return `Both are back at the start after ${say(turnTime(v), "us")}. The fast one runs twice as far round a circle that is twice as large, ${say(2 * radius({ ...v, v: 40 }), "cm")} across, so the speed does not count.`;
  },
  guesses: [
    { ask: "Double the field. Do both still arrive together?", from: { B: 50, m: 4, q: 1.6e-19 }, to: { B: 100, m: 4, q: 1.6e-19 }, tell: "Yes, and after half the time. Both circles have shrunk to half their size, while the speeds are the same as before." },
    { ask: "Take particles with twice the mass and twice the charge. How does the time for a turn change?", from: { B: 60, m: 3, q: 1.6e-19 }, to: { B: 60, m: 6, q: 3.2e-19 }, tell: "It stays the same. Twice the mass is harder to turn, but twice the charge is pushed twice as hard." },
  ],
};

// ---------- the force on a wire ----------
export const wireForce = ({ I, l, B, theta }: Values): number => I * l * B * Math.sin(theta * DEG);
const wire: Live = {
  id: "wire-push", entries: ["magnetic-force-wire"], title: "Turn a wire in a field", w: 360, h: 226, unit: "N", keeps: true,
  caption: "One straight wire, seen twice. Left: from above, with the field lines running to the right. More lines mean a stronger field. Right: looking along the lines, which come towards you (rings with a dot). From there the wire looks shorter unless it lies straight across the field. The brown arrow is the magnetic force, always on one scale.",
  controls: [
    { s: "theta", name: "angle between the wire and the field", unit: "deg", min: 0, max: 180, step: 1, start: 50 },
    { s: "I", name: "current", unit: "A", min: 0, max: 10, step: 0.5, start: 8 },
    { s: "B", name: "magnetic field", unit: "T", min: 0.1, max: 0.5, step: 0.01, start: 0.3 },
    { s: "l", name: "length of the wire in the field", unit: "m", min: 0.2, max: 1, step: 0.05, start: 1 },
  ],
  finds: { "magnetic-force-wire": wireForce },
  draw(v, _t, kept) {
    const cx = 92, cy = 112, M = 140, a = v.theta * DEG, h = (v.l * M) / 2, gap = 7 / v.B, apart = 7 / Math.sqrt(v.B * 0.3), F = wireForce(v), X = 272, Y = 150, w = h * Math.sin(a);
    let s = "";
    for (let k = -8; k < 8; k++) { const y = cy + (k + 0.5) * gap; if (Math.abs(y - cy) < 80) s += arrow(8, y, 178, y, "pp-thin", 7); }
    s += line(186, 20, 186, 212, "pp-thin pp-dash");
    for (let k = -8; k < 8; k++) for (let j = -8; j < 8; j++) { const x = X + (k + 0.5) * apart, y = Y + (j + 0.5) * apart; if (Math.abs(x - X) < 80 && y > 34 && y < 194) s += out(x, y, 3.5); }
    if (kept) { const b = kept.theta * DEG, q = (kept.l * M) / 2; s += line(cx - q * Math.cos(b), cy - q * Math.sin(b), cx + q * Math.cos(b), cy + q * Math.sin(b), "pp-kept") + line(X - 82, Y - wireForce(kept) * 22, X + 82, Y - wireForce(kept) * 22, "pp-kept"); }
    s += arrow(cx - h * Math.cos(a), cy - h * Math.sin(a), cx + h * Math.cos(a), cy + h * Math.sin(a), "pp-a pp-thick", 12);
    if (a > 0.05) s += arc(cx, cy, 26, -a, 0, "pp-line") + text(cx + 42 * Math.cos(a / 2), cy + 42 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on");
    s += w > 6 ? arrow(X + w, Y, X - w, Y, "pp-a pp-thick", Math.min(12, w)) : dot(X, Y, 5, "pp-a pp-full");
    if (w > 6) s += span(X - w, Y + 16, X + w, Y + 16, "", 1) + text(X, Y + 38, `${sym("l")} sin ${sym("θ")}`, "middle", "pp-on");
    s += vector(X, Y, 0, -F * 22, "pp-b pp-thick") + (F > 0.3 ? small(X + 10, Math.max(46, Y - F * 11 + 5), "force") : "");
    return s + small(92, 16, "from above", "middle") + small(X, 16, "along the field", "middle") + small(8, 222, "navy arrow: the current");
  },
  says(v) {
    const c = Math.sin(v.theta * DEG);
    if (v.I === 0) return "Without a current there is no force, however strong the field is.";
    if (c < 1e-9) return "The wire lies along the field, so there is no force at all. The current crosses no field lines.";
    if (c > 1 - 1e-9) return "The wire lies straight across the field: the largest force that this current can give here.";
    return `Only the part of the length that lies across the field counts: ${pc(c, 2)} of it here. The force is at right angles to both the wire and the field.`;
  },
  guesses: [
    { ask: "Turn the wire from 90° to 30°. How much of the force is left?", from: { theta: 90, I: 8, B: 0.3, l: 1 }, to: { theta: 30, I: 8, B: 0.3, l: 1 }, tell: "Half. Seen along the field, the wire now looks half as long. A third of the angle does not mean a third of the force." },
    { ask: "Turn it until the current runs along the field lines. Does the field push it along?", from: { theta: 90, I: 8, B: 0.3, l: 1 }, to: { theta: 0, I: 8, B: 0.3, l: 1 }, tell: "No, there is no force. A magnetic field pushes only on a current that crosses it, and always sideways." },
    { ask: "Which is pushed harder: the wire at 60° or at 120°?", from: { theta: 60, I: 8, B: 0.3, l: 1 }, to: { theta: 120, I: 8, B: 0.3, l: 1 }, tell: "Both are pushed equally hard. Seen along the field, the wire is equally long at both angles." },
  ],
};

// ---------- a loop that is turned ----------
/** Microjoules, with a dipole moment in µA·m² and a field in T. The torque is in µN·m. */
export const loopTurn = ({ mu, B, theta }: Values): { tau: number; U: number } => ({ tau: mu * B * Math.sin(theta * DEG), U: -mu * B * Math.cos(theta * DEG) });
const HILL = { x: 188, y: 112, w: 160, s: 15 };
const loopHill: Live = {
  id: "loop-hill", entries: ["magnetic-torque", "magnetic-dipole-energy"], title: "Turn a loop up its hill", w: 360, h: 232, keeps: true,
  caption: "Left: a current loop seen edge on. The current comes out of the page at the ring with a dot and goes in at the cross. Its dipole moment μ is at right angles to the loop. Brown: the magnetic forces on these two sides. Right: the energy of the loop at every angle, with zero at 90°. The green line has the slope of the hill, and the steepness of the hill is the torque.",
  controls: [
    { s: "theta", name: "angle between μ and the field", unit: "deg", min: 0, max: 180, step: 1, start: 30 },
    { s: "B", name: "magnetic field", unit: "T", min: 0.2, max: 1, step: 0.05, start: 0.8 },
    { s: "mu", name: "dipole moment of the loop", unit: "uA*m^2", min: 1, max: 5, step: 0.1, start: 4 },
  ],
  finds: { "magnetic-torque": (v) => loopTurn(v).tau * 1e-6, "magnetic-dipole-energy": (v) => loopTurn(v).U * 1e-6 },
  draw(v, _t, kept) {
    const cx = 88, cy = 112, a = v.theta * DEG, R = 38, ux = -Math.sin(a) * R, uy = -Math.cos(a) * R, F = v.mu * v.B * 7, { x: X, y: Y, w, s: k } = HILL, px = (q: number): number => X + (q / 180) * w, py = (q: Values, at: number): number => Y - loopTurn({ ...q, theta: at }).U * k;
    let s = [24, 200].map((y) => arrow(8, y, 162, y, "pp-thin", 8)).join("") + text(166, 19, sym("B"), "start");
    s += line(cx, cy, cx + 74, cy, "pp-thin pp-dots") + line(cx + ux, cy + uy, cx - ux, cy - uy, "pp-ground") + arrow(cx, cy, cx + 50 * Math.cos(a), cy - 50 * Math.sin(a), "pp-a pp-thick", 11) + text(cx + 64 * Math.cos(a), cy - 64 * Math.sin(a) + 5, sym("μ"), "middle", "pp-on");
    if (a > 0.3) s += arc(cx, cy, 20, 0, a, "pp-line") + text(cx + 30 * Math.cos(a / 2), cy - 30 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on");
    s += vector(cx + ux, cy + uy, 0, -F, "pp-b pp-thick") + vector(cx - ux, cy - uy, 0, F, "pp-b pp-thick");
    s += dot(cx + ux, cy + uy, 7, "pp-nut") + dot(cx + ux, cy + uy, 1.6, "pp-line pp-full") + dot(cx - ux, cy - uy, 7, "pp-nut") + into(cx - ux, cy - uy, 3.6, "pp-line");
    // the hill
    s += line(X, Y - 82, X, Y + 82, "pp-thin") + line(X, Y, X + w + 6, Y, "pp-thin");
    for (const q of [0, 90, 180]) s += line(px(q), Y - 3, px(q), Y + 3, "pp-line") + (q ? small(px(q), 214, `${q}°`, q > 90 ? "end" : "middle") : small(px(0), 214, "0°", "middle"));
    s += small(X + 6, 30, "energy") + small(X + w / 2, 230, "angle", "middle");
    if (kept) s += curve(px(0), px(180), (x) => py(kept, ((x - X) / w) * 180), "pp-kept") + dot(px(kept.theta), py(kept, kept.theta), 5, "pp-kept");
    s += curve(px(0), px(180), (x) => py(v, ((x - X) / w) * 180), "pp-a");
    const x = px(v.theta), y = py(v, v.theta), m = (-loopTurn(v).tau * k * Math.PI) / w, d = 26 / Math.hypot(1, m), lo = Math.max(-d, X - x), hi = Math.min(d, X + w + 8 - x);
    return s + line(x + lo, y + lo * m, x + hi, y + hi * m, "pp-c pp-thick") + dot(x, y, 6, "pp-a pp-full");
  },
  says(v) {
    const { tau } = loopTurn(v), top = v.mu * v.B;
    if (v.theta < 0.5) return "The lowest place on the hill: μ points along the field, nothing turns the loop, and it stays if you let go.";
    if (v.theta > 179.5) return `The top of the hill: there is no torque here either, but the smallest nudge sends the loop down. From the bottom it took ${say(2 * top, "uJ")} to get here.`;
    return `The torque is ${tau / top > 1 - 1e-9 ? "at its largest" : `${pc(tau / top, 2)} of the largest one`} here, and it turns the loop downhill, towards the field. Turning it up from 0° to this angle took ${say(top + loopTurn(v).U, "uJ")}.`;
  },
  guesses: [
    { ask: "Turn the loop from 90° right round against the field. Is the torque now at its largest?", from: { theta: 90, B: 0.8, mu: 4 }, to: { theta: 180, B: 0.8, mu: 4 }, tell: "No, there is none. The energy is at its highest, but the top of the hill is level. The torque is largest halfway up, at 90°." },
    { ask: "At 90° the energy is zero. Is the torque zero as well?", from: { theta: 0, B: 0.8, mu: 4 }, to: { theta: 90, B: 0.8, mu: 4 }, tell: "No, it is at its largest. The zero of energy is only a place that was chosen. What turns the loop is how steep the hill is." },
    { ask: "Halve the field but take a loop with twice the dipole moment. What changes?", from: { theta: 60, B: 0.8, mu: 2.5 }, to: { theta: 60, B: 0.4, mu: 5 }, tell: "Nothing: neither the energy nor the torque. Only the product of the two counts." },
  ],
};

// ---------- electrons pushed to one edge ----------
/** Drift speed in mm/s: current in A, carriers in 1/m³, area in mm². */
export const driftOf = ({ I, n: many, A }: Values): number => (I / (many * QE * A * 1e-6)) * 1e3;
const HALL = { x: 12, w: 236, y: 92, s: 5, uv: 6 };
/** A strip whose electrons drift at a speed that the values give; Hall voltage in microvolts. */
function hall(id: string, entry: string, title: string, own: Control[], speed: (v: Values) => number, says: Live["says"], guesses: Guess[], beyond = false): Live {
  const volts = (v: Values): number => v.B * v.l * speed(v);
  return {
    id, entries: [entry], title, w: 360, h: 230, unit: "uV", moves: true, keeps: true, ...(beyond ? { beyond: [entry] } : {}),
    caption: `A flat metal strip from above, in a field that points into the page. The electrons (dots) drift to the left, at true speed on the scale shown; their random motion is left out${own.some((c) => c.s === "n") ? ", and more dots mean more carriers" : ""}. They crowd at the upper edge until the two forces on each of them balance (right). Below: the voltage between the edges.`,
    controls: [{ s: "B", name: "magnetic field", unit: "T", min: 0.5, max: 1.5, step: 0.05, start: 1 }, { s: "l", name: "width of the strip", unit: "mm", min: 5, max: 20, step: 0.5, start: 12 }, ...own],
    finds: { [entry]: volts },
    draw(v, t, kept) {
      const { x: X, w, y: Y, s: k, uv } = HALL, vd = speed(v), h = v.l * k, top = Y - h / 2, count = Math.round((v.n ?? 6e28) * 5e-28 * v.l / 10), push = v.B * vd, signs = Math.max(1, Math.round(push * 7));
      let s = field(4, 22, 252, 136, 34 / Math.sqrt(v.B), into) + box(X, top, w, h, "pp-block") + `<rect x="${X}" y="${n(top)}" width="${w}" height="${n(h)}" class="pp-frame"/>`;
      for (let i = 1; i <= count; i++) s += dot(X + 5 + ((((i * 0.7549 * (w - 10) - t * vd * k) % (w - 10)) + w - 10) % (w - 10)), top + 8 + ((i * 0.5698) % 1) * (h - 16), 2.6, "pp-a pp-full");
      for (let i = 0; i < signs; i++) { const x = X + ((i + 0.5) * w) / signs; s += line(x - 4, top + 1, x + 4, top + 1, "pp-a pp-thick") + line(x - 4, top + h, x + 4, top + h, "pp-b") + line(x, top + h - 4, x, top + h + 4, "pp-b"); }
      s += arrow(X + 60, 16, X + 100, 16, "pp-line", 8) + small(X + 106, 20, "current") + ruler(X + w - 50, 176, 10 * k, "10 mm");
      const F = push * 24; // both forces on one electron, with e left out
      s += line(262, 24, 262, 160, "pp-thin pp-dash") + vector(308, Y, 0, -F - 7, "pp-b pp-thick") + vector(308, Y, 0, F + 7, "pp-c pp-thick") + dot(308, Y, 7, "pp-a pp-full") + small(308, 24, "magnetic", "middle") + small(308, 168, "electric", "middle");
      const y = 200, x0 = 62;
      s += small(8, y + 5, "voltage") + line(x0, y - 10, x0, y + 10, "pp-line") + bar(x0, y, volts(v) * uv, "pp-a") + [20, 40].map((q) => line(x0 + q * uv, y + 7, x0 + q * uv, y + 12, "pp-line") + small(x0 + q * uv, y + 25, `${q} µV`, "middle")).join("");
      return kept ? s + tick(x0 + volts(kept) * uv, y, 10) : s;
    },
    says, guesses,
  };
}
const CARRY: Control[] = [
  { s: "I", name: "current", unit: "A", min: 40, max: 100, step: 5, start: 80 },
  { s: "n", name: "charge carriers in each cubic metre", unit: "1/m^3", min: 4e28, max: 1e29, step: 1e27, start: 6e28, marks: [["Copper", 8.34e28]] },
  { s: "A", name: "cross-section of the strip", unit: "mm^2", min: 10, max: 20, step: 0.5, start: 12 },
];
const hallCurrent = hall("hall-strip", "hall-voltage", "Push electrons to one edge", CARRY, driftOf,
  (v) => `The electrons drift at only ${say(driftOf(v), "mm/s")}. The field pushes all of them towards one edge, and the voltage between the edges is what stops more from following.`, [
    { ask: "Take a material with half as many carriers, for the same current. Is the voltage lower?", from: { B: 1, l: 12, I: 80, n: 1e29, A: 12 }, to: { B: 1, l: 12, I: 80, n: 5e28, A: 12 }, tell: "No, it is twice as high. Fewer carriers must drift faster to carry the same current, and the field pushes harder on fast ones." },
    { ask: "Make the strip twice as wide, equally thick, with the same current. What happens to the voltage?", from: { B: 1, l: 8, I: 80, n: 6e28, A: 10 }, to: { B: 1, l: 16, I: 80, n: 6e28, A: 20 }, tell: "Nothing: it stays the same. The strip is twice as wide, but its cross-section is twice as large too, so the electrons drift at half the speed." },
  ]);
const hallDrift = hall("hall-drift", "hall-voltage-drift-speed", "Read the drift of electrons from a voltage", [{ s: "v_d", name: "drift speed of the electrons", unit: "mm/s", min: 0.1, max: 1.5, step: 0.05, start: 0.6 }], (v) => v.v_d,
  (v) => `The two forces on an electron are equal, so it drifts straight on. At this field and width, each µV stands for ${say(1 / (v.B * v.l), "mm/s")} of drift, so the voltage can be used to measure the speed.`, [
    { ask: "Let the electrons drift twice as fast. The magnetic push doubles. Does the voltage keep up?", from: { B: 1, l: 12, v_d: 0.6 }, to: { B: 1, l: 12, v_d: 1.2 }, tell: "Yes, it doubles too. More electrons gather at the edge until the electric force is as strong as the magnetic one again." },
    { ask: "Halve the width of the strip, at the same drift speed. Are the electrons now pushed harder?", from: { B: 1, l: 16, v_d: 0.8 }, to: { B: 1, l: 8, v_d: 0.8 }, tell: "No, both forces are the same as before. Only the voltage is halved, because the same electric field reaches over half the width." },
  ]);

// ---------- only one speed goes straight through ----------
/** The path of an electron between the plates, in millimetres from where it comes in, after a time in nanoseconds. E in V/m, B in mT, speed in 10⁶ m/s. */
export function crossed({ E, B }: Values, speed: number, t: number): P {
  const vd = E / B / 1000, w = (QE * B * 1e-3 * 1e-9) / 9.1093837139e-31, d = speed - vd; // up is towards the plus plate
  return [vd * t + (d / w) * Math.sin(w * t), (-d / w) * (1 - Math.cos(w * t))];
}
const SEL = { x: 46, y: 108, s: 18, l: 12, half: 4.4, wall: 13.4, slit: 0.7, speeds: [2, 3, 4], ns: 1.7 };
/** Where an electron goes: its path, and whether it gets through the slit. */
export function through(v: Values, speed: number): { pts: P[]; ends: P; gets: boolean } {
  const pts: P[] = [[0, 0]], dt = 0.02;
  for (let t = dt; t < 40; t += dt) {
    const [x, y] = crossed(v, speed, t);
    if (Math.abs(y) >= SEL.half || x < 0) return { pts, ends: [x, Math.sign(y) * SEL.half], gets: false };
    pts.push([x, y]);
    if (x >= SEL.l) { const [a, b] = crossed(v, speed, t - dt), k = (y - b) / (x - a), at = y + k * (SEL.wall - x), gets = Math.abs(at) < SEL.slit; for (let q = x + speed * dt; q < (gets ? 17.2 : SEL.wall); q += speed * dt) pts.push([q, y + k * (q - x)]); return { pts, ends: pts[pts.length - 1], gets }; }
  }
  return { pts, ends: pts[pts.length - 1], gets: false };
}
const selector: Live = {
  id: "speed-gate", entries: ["velocity-selector"], title: "Let only one speed through", w: 360, h: 236, unit: "m/s", moves: true,
  caption: "Electrons of three speeds, marked 2, 3 and 4 million m/s, fly in between two charged plates, in a vacuum. The electric force pulls them up to the plus plate. The magnetic field points into the page and pushes them down, harder the faster they are. The wall on the right has a slit in the middle. Paths are to scale; played 300 million times slower than real.",
  controls: [{ s: "E", name: "electric field", unit: "N/C", min: 4000, max: 10000, step: 100, start: 6000 }, { s: "B", name: "magnetic field", unit: "mT", min: 1.5, max: 3, step: 0.05, start: 2 }],
  still: 0.9,
  finds: { "velocity-selector": (v) => (v.E / v.B) * 1000 },
  draw(v, t) {
    const { x: X, y: Y, s: k, l, half, wall, slit, speeds, ns } = SEL, at = ([x, y]: P): P => [X + x * k, Y - y * k], now = Math.floor(((t % 3) * ns * 2) / 0.02), top = Y - half * k - 6;
    let s = field(X, top + 6, l * k, 2 * half * k, 40 * Math.sqrt(1.5 / v.B), into) + box(X, top - 8, l * k, 10) + box(X, Y + half * k + 4, l * k, 10);
    for (const q of [0.12, 0.31, 0.5, 0.69, 0.88]) { const x = X + q * l * k; s += line(x - 4, top - 3, x + 4, top - 3, "pp-line") + line(x, top - 7, x, top + 1, "pp-line") + line(x - 4, Y + half * k + 9, x + 4, Y + half * k + 9, "pp-line"); }
    const wx = X + wall * k;
    s += line(wx, top - 8, wx, Y - slit * k, "pp-ground") + line(wx, Y + slit * k, wx, Y + half * k + 14, "pp-ground") + line(6, Y, wx + 60, Y, "pp-thin pp-dots");
    const cls = ["pp-b pp-dash", "pp-a", "pp-c pp-dots"], full = ["pp-b", "pp-a", "pp-c"];
    let dots = "";
    speeds.forEach((q, i) => {
      const { pts, ends } = through(v, q), [ex, ey] = at(ends);
      s += path([[8, Y], ...pts.map(at)], cls[i]);
      if (now < pts.length) { const [x, y] = at(pts[now]); dots += dot(x, y, 5, `${full[i]} pp-full`); }
      dots += dot(Math.min(350, ex), ey, 9, "pp-nut") + text(Math.min(350, ex), ey + 5, String(q), "middle", "pp-small");
    });
    s += arrow(24, Y - 50, 24, Y - 20, "pp-line", 8) + text(24, Y - 58, sym("E"));
    return s + dots + ruler(X, 228, 5 * k, "5 mm") + small(wx, 228, "wall with a slit", "middle");
  },
  says(v) {
    const best = v.E / v.B / 1000, go = SEL.speeds.filter((q) => through(v, q).gets), exact = SEL.speeds.find((q) => Math.abs(q - best) < 0.005), nearly = Math.abs((exact ?? 0) - best) < 1e-9 ? "" : " almost";
    if (exact) return `At ${exact} million m/s the two forces${nearly} cancel, so those electrons fly${nearly} straight on. Slower ones are pulled up and faster ones pushed down.`;
    return `Only electrons at ${say(best, "", 3)} million m/s would fly straight on. ${go.length ? `Those marked ${go.join(" and ")} still get through the slit.` : "None of these three gets through the slit."}`;
  },
  guesses: [
    { ask: "Make the electric field a third stronger. Which electrons get through now?", from: { E: 6000, B: 2 }, to: { E: 8000, B: 2 }, tell: "Those at 4 million m/s. A stronger electric pull is balanced only by a stronger magnetic push, and that takes more speed." },
    { ask: "Make both fields one and a half times as strong. Which speed goes straight through?", from: { E: 6000, B: 2 }, to: { E: 9000, B: 3 }, tell: "The same as before, 3 million m/s: only the ratio of the two fields counts. The other two are now bent away harder." },
  ],
};

// ---------- sorting by mass ----------
/** Speed after the selector in km/s, and the radius in centimetres: E in kV/m, B and B₀ in T, mass in u. */
export const sorted = ({ m, q, E, B, B_0 }: Values): { v: number; R: number } => ({ v: E / B, R: ((m * U * (E / B) * 1e3) / (q * B_0)) * 100 });
const SORT = { x: 16, y: 182, s: 6.2, more: 2 };
const sorter: Live = {
  id: "mass-sorter", entries: ["mass-spectrometer"], title: "Weigh ions with a magnet", w: 360, h: 236, unit: "cm", moves: true, keeps: true,
  caption: "Positive ions come out of a speed selector (box) into a field B₀ that points out of the page, and strike a plate after half a circle. Navy: your ion. Brown, dashed: one with the same charge that is 2 u heavier. The scale marks 10 cm. Played 400 000 times slower than real.",
  controls: [
    { s: "m", name: "mass of the ion", unit: "u", min: 10, max: 30, step: 1, start: 20 },
    { s: "B_0", name: "field that bends the ions", unit: "T", min: 0.2, max: 0.4, step: 0.01, start: 0.25 },
    { s: "E", name: "electric field in the selector", unit: "kV/m", min: 10, max: 16, step: 0.5, start: 12 },
    { s: "B", name: "magnetic field in the selector", unit: "T", min: 0.1, max: 0.16, step: 0.01, start: 0.12 },
    { ...ION[1], name: "charge of the ion", more: true },
  ],
  still: 0.9,
  finds: { "mass-spectrometer": (v) => sorted(v).R },
  draw(v, t, kept) {
    const { x: X, y: Y, s: k, more } = SORT, a = sorted(v), heavy = sorted({ ...v, m: v.m + more }), fast = (a.v * 1e3 * k * 100) / 4e5, end = (Math.PI * heavy.R * k) / fast + 0.8, now = t % end;
    let s = field(0, 0, 360, Y, 44 * Math.sqrt(0.2 / v.B_0), (x, y) => out(x, y, 3.5));
    const half = (R: number, c: string): string => arc(X + R * k, Y, R * k, 0, Math.PI, c);
    if (kept) s += half(sorted(kept).R, "pp-thin pp-kept");
    s += half(heavy.R, "pp-b pp-dash") + half(a.R, "pp-a") + line(X + 7, Y, 360, Y, "pp-ground") + line(0, Y, X - 7, Y, "pp-ground") + box(3, Y + 6, 26, 44) + small(36, Y + 46, `speed ${say(a.v, "km/s")}`) + line(X, Y + 28, X, Y, "pp-a");
    for (const [R, c] of [[heavy.R, "pp-b"], [a.R, "pp-a"]] as [number, string][]) { const u = Math.min(Math.PI, (now * fast) / (R * k)); s += dot(X + R * k - R * k * Math.cos(u), Y - R * k * Math.sin(u), 5.5, `${c} pp-full`); }
    const p = X + 2 * a.R * k, q = X + 2 * heavy.R * k;
    s += line(p, Y + 3, p, Y + 13, "pp-a pp-thick") + line(q, Y + 3, q, Y + 13, "pp-b pp-thick") + small(Math.max(80, Math.min(300, (p + q) / 2)), Y + 28, `${say(2 * (heavy.R - a.R), "cm", 2)} apart`, "middle");
    return s + ruler(290, 230, 10 * k, "10 cm");
  },
  says(v) {
    const { v: speed, R } = sorted(v);
    return `The selector lets through one speed, ${say(speed, "km/s")}, so a wider path can only mean more mass for each unit of charge. This ion lands ${say(2 * R, "cm")} from the slit.`;
  },
  guesses: [
    { ask: "Weaken the bending field to half. Are the two kinds of ion harder to tell apart?", from: { m: 20, B_0: 0.4, E: 12, B: 0.12, q: 1.6e-19 }, to: { m: 20, B_0: 0.2, E: 12, B: 0.12, q: 1.6e-19 }, tell: "Easier: both paths are twice as wide, and so is the distance between the two marks." },
    { ask: "Take an ion with half the mass that carries half the charge. Where does it land?", from: { m: 24, B_0: 0.25, E: 12, B: 0.12, q: 3.2e-19 }, to: { m: 12, B_0: 0.25, E: 12, B: 0.12, q: 1.6e-19 }, tell: "In the same place. The path gives only the ratio of charge to mass, so these two cannot be told apart. The brown mark has moved, because for this lighter ion 2 u more is a larger part." },
  ],
};

// ---------- the field round a straight wire ----------
/** Microtesla, from a current in amperes and a distance in centimetres. */
export const wireField = ({ I, R }: Values): number => ((MU0 * I) / (TAU * R * 0.01)) * 1e6;
const EARTH = 50;
const wireRing: Live = {
  id: "wire-field", entries: ["magnetic-field-straight-wire"], title: "Walk away from a wire", w: 360, h: 240, unit: "uT", moves: false, keeps: true, beyond: ["magnetic-field-straight-wire"],
  caption: "A long straight wire seen end on; its current comes towards you. The navy arrow is the magnetic field at the place you choose, and the faint ones show it all the way round, at the same distance. On the dashed green circle the wire's field is as strong as the Earth's at its surface, about 50 µT. The Earth's own field is not added.",
  controls: [{ s: "R", name: "distance from the wire", unit: "cm", min: 2, max: 10, step: 0.1, start: 4 }, { s: "I", name: "current", unit: "A", min: 1, max: 20, step: 0.5, start: 15 }],
  finds: { "magnetic-field-straight-wire": wireField },
  draw(v, _t, kept) {
    const cx = 134, cy = 120, k = 10, r = v.R * k, q = 0.5, B = wireField(v), ring = ((MU0 * v.I) / (TAU * EARTH * 1e-6)) * 100 * k;
    let s = dot(cx, cy, r, "pp-thin");
    if (kept) s += arrow(cx + kept.R * k, cy, cx + kept.R * k, cy - wireField(kept) * q, "pp-thin pp-kept");
    s += dot(cx, cy, ring, "pp-c pp-dash");
    for (let i = 1; i < 8; i++) { const a = (i * TAU) / 8, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a); s += `<g class="pp-faint">${vector(x, y, -B * q * Math.sin(a), -B * q * Math.cos(a), "pp-a")}</g>`; }
    s += line(cx, cy, cx + r, cy, "pp-line") + dot(cx, cy, 7, "pp-nut") + dot(cx, cy, 2, "pp-line pp-full") + (r > 24 ? text(cx + r / 2 + 2, cy + 17, sym("R"), "middle", "pp-on") : "");
    s += vector(cx + r, cy, 0, -B * q, "pp-a pp-thick") + dot(cx + r, cy, 4, "pp-a pp-full");
    return s + small(264, 24, "dashed: as") + small(264, 41, "strong as the") + small(264, 58, "Earth's field") + ruler(284, 226, 5 * k, "5 cm");
  },
  says(v) {
    const k = wireField(v) / EARTH, r = ((MU0 * v.I) / (TAU * EARTH * 1e-6)) * 100;
    return `The field runs round the wire, not towards it or away from it. Here it is ${Math.abs(k - 1) < 0.005 ? "as strong" : `${say(k, "", 3)} times as strong`} as the Earth's. The two are equal ${say(r, "cm")} from the wire.`;
  },
  handle: { at: (v) => [134 + v.R * 10, 120], drag: (x, _y, v) => ({ ...v, R: (x - 134) / 10 }) },
  guesses: [
    { ask: "Go twice as far from the wire. Is a quarter of the field left, as with the pull of a point charge?", from: { R: 4, I: 12 }, to: { R: 8, I: 12 }, tell: "No, half is left. A long wire is felt further away than a point: its field falls with the distance, not with the square of it." },
    { ask: "Double the current. How far must you step back to find the same field as before?", from: { R: 4, I: 8 }, to: { R: 8, I: 16 }, tell: "Twice as far. The dashed circle has twice the radius as well." },
  ],
};

// ---------- two parallel wires ----------
/** Millinewtons on a length l in metres; currents in A, distance in cm. */
export const pullOf = ({ I_1, I_2, r, l }: Values): number => ((MU0 * I_1 * I_2 * l) / (TAU * r * 0.01)) * 1e3;
const twoWires: Live = {
  id: "two-wires", entries: ["magnetic-force-parallel-wires"], title: "Two currents pull on each other", w: 360, h: 190, unit: "mN", moves: false, keeps: true, beyond: ["magnetic-force-parallel-wires"],
  caption: "Two long parallel wires seen end on. Both currents come towards you, so the wires attract. If one current ran the other way, both arrows would be turned round. Brown: the force on wire 1. Green: the force on wire 2. Both arrows have one scale. A dot stands for a force too small to draw.",
  controls: [
    { s: "r", name: "distance between the wires", unit: "cm", min: 4, max: 20, step: 0.5, start: 8 },
    { s: "I_1", name: "current in wire 1", unit: "A", min: 10, max: 100, step: 5, start: 80 },
    { s: "I_2", name: "current in wire 2", unit: "A", min: 10, max: 100, step: 5, start: 80 },
    { s: "l", name: "length of wire that is looked at", unit: "m", min: 0.5, max: 2, step: 0.1, start: 1, more: true },
  ],
  finds: { "magnetic-force-parallel-wires": pullOf },
  draw(v, _t, kept) {
    const k = 12, y = 92, a = 180 - (v.r * k) / 2, b = 180 + (v.r * k) / 2, F = pullOf(v) * 1.6;
    let s = "";
    if (kept) { const d = (kept.r * k) / 2, f = pullOf(kept) * 1.6; s += dot(180 - d, y, 9, "pp-kept") + dot(180 + d, y, 9, "pp-kept") + line(180 - d + f, y - 48, 180 - d + f, y - 28, "pp-kept"); }
    s += line(a, y, a, y - 38, "pp-thin pp-dots") + line(b, y, b, y + 38, "pp-thin pp-dots") + (F < 3 ? dot(a, y - 38, 3, "pp-b pp-full") + dot(b, y + 38, 3, "pp-c pp-full") : vector(a, y - 38, F, 0, "pp-b pp-thick") + vector(b, y + 38, -F, 0, "pp-c pp-thick"));
    for (const x of [a, b]) s += dot(x, y, 9, "pp-nut") + dot(x, y, 2, "pp-line pp-full");
    s += small(a + 6, y + 28, `1: ${say(v.I_1, "A")}`, "end") + small(b - 6, y - 17, `2: ${say(v.I_2, "A")}`);
    return s + small(8, 20, "force on wire 1: brown") + small(352, 180, "force on wire 2: green", "end") + ruler(12, 180, 5 * k, "5 cm");
  },
  says(v) {
    const k = Math.max(v.I_1, v.I_2) / Math.min(v.I_1, v.I_2), more = k < 1.005 ? "The two forces are equal and opposite." : `Wire ${v.I_1 > v.I_2 ? 1 : 2} carries ${say(k, "", 3)} times the current of the other, and yet the two forces are equally large.`;
    return `${more} Each is as large as the weight of ${say(pullOf(v) / 9.80665, "g", 2)} on Earth.`;
  },
  guesses: [
    { ask: "Cut the current in wire 2 to a quarter. Which wire is now pulled harder?", from: { r: 8, I_1: 80, I_2: 80, l: 1 }, to: { r: 8, I_1: 80, I_2: 20, l: 1 }, tell: "Neither: both forces fall to a quarter and stay equal. Each wire lies in the field of the other, and the product of the two currents is in both forces." },
    { ask: "Double both currents. How much stronger is the pull?", from: { r: 8, I_1: 50, I_2: 50, l: 1 }, to: { r: 8, I_1: 100, I_2: 100, l: 1 }, tell: "Four times as strong. Each current makes twice the field, and twice the current feels it." },
    { ask: "Bring the wires from 16 cm to 4 cm. How much stronger is the pull?", from: { r: 16, I_1: 100, I_2: 100, l: 1 }, to: { r: 4, I_1: 100, I_2: 100, l: 1 }, tell: "Four times: a quarter of the distance gives four times the force. For two point charges it would be sixteen times." },
  ],
};

// ---------- a current loop ----------
/** Microtesla: current in A, radius and distance along the axis in cm. */
export const loopField = ({ I, R, y = 0 }: Values): number => ((MU0 * I * (R * 0.01) ** 2) / (2 * ((y * 0.01) ** 2 + (R * 0.01) ** 2) ** 1.5)) * 1e6;
const LOOP = { x: 100, y: 122, s: 8, up: 0.5 };
const loopOf = (id: string, entry: string, title: string, walk: boolean, guesses: Guess[]): Live => ({
  id, entries: [entry], title, w: 360, h: 236, unit: "uT", moves: false, keeps: true,
  caption: `A loop of wire cut in half by the page. The current comes towards you at the top and goes away at the bottom. The navy arrow is the field ${walk ? "at the place you choose on the axis" : "at the centre"}. The height of the shaded hill is the strength of the field at each place along the axis, on the same scale as the arrow.`,
  controls: [
    ...(walk ? [{ s: "y", name: "distance from the centre, along the axis", unit: "cm", min: 0, max: 30, step: 0.5, start: 4 }] : []),
    { s: "R", name: "radius of the loop", unit: "cm", min: 3, max: 10, step: 0.1, start: 4 },
    { s: "I", name: "current in the loop", unit: "A", min: 1, max: 10, step: 0.5, start: 8 },
  ],
  finds: { [entry]: loopField },
  draw(v, _t, kept) {
    const { x: X, y: Y, s: k, up } = LOOP, r = v.R * k, x = X + (v.y ?? 0) * k, B = loopField(v), hill = (q: Values) => (p: number): number => Y - loopField({ ...q, y: (p - X) / k }) * up;
    let s = area([[4, Y], ...range(4, 352, 174).map((p): P => [p, hill(v)(p)]), [352, Y]]) + curve(4, 352, hill(v), "pp-a pp-faint", 174) + line(4, Y, 352, Y, "pp-thin pp-dash");
    if (kept) s += curve(4, 352, hill(kept), "pp-kept", 174);
    s += `<ellipse cx="${X}" cy="${Y}" rx="${n(r * 0.16)}" ry="${n(r)}" fill="none" class="pp-thin"/>`;
    s += dot(X, Y - r, 7, "pp-nut") + dot(X, Y - r, 1.8, "pp-line pp-full") + dot(X, Y + r, 7, "pp-nut") + into(X, Y + r, 3.6, "pp-line");
    s += vector(x, Y, B * up, 0, "pp-a pp-thick") + dot(x, Y, 4, "pp-a pp-full");
    return s + small(352, 24, "shaded: strength of the field", "end") + ruler(8, 228, 5 * k, "5 cm") + small(352, 228, "axis: dashed", "end");
  },
  says(v) {
    const centre = loopField({ ...v, y: 0 });
    if (!walk) return `Every piece of the loop is equally far from the centre and adds to the field in the same direction. At ${say(v.R, "cm")} beside one long straight wire with this current, the field would be only 1/π of this.`;
    if (v.y === 0) return "At the centre of the loop the field is at its largest.";
    return `Here ${pc(loopField(v) / centre, 2)} of the field at the centre is left. ${v.y > 3 * v.R ? "This far out, twice the distance leaves only about an eighth." : "Near the loop the field falls slowly at first, then faster."}`;
  },
  ...(walk ? { handle: { at: (v: Values): P => [LOOP.x + v.y * LOOP.s, LOOP.y], drag: (x: number, _y: number, v: Values): Values => ({ ...v, y: Math.max(0, (x - LOOP.x) / LOOP.s) }) } } : {}),
  guesses,
});
const loopAxis = loopOf("loop-axis", "magnetic-field-loop-axis", "Step out along the axis of a loop", true, [
  { ask: "Stand 10 cm away and make the loop three times as wide. It gets weaker at its centre. And where you stand?", from: { y: 10, R: 3, I: 10 }, to: { y: 10, R: 9, I: 10 }, tell: "Stronger: about 4 times the field. At the centre it fell to a third, but the hill of the wide loop reaches much further out along the axis." },
  { ask: "Go from the centre to a distance equal to the radius. Is half of the field left?", from: { y: 0, R: 5, I: 8 }, to: { y: 5, R: 5, I: 8 }, tell: "Less: 35%. The wire is now further from you, and the pieces of it no longer push the field in the same direction." },
  { ask: "Go from 6 cm to 12 cm, with a small loop. What is left?", from: { y: 6, R: 3, I: 10 }, to: { y: 12, R: 3, I: 10 }, tell: "Less than a sixth. Beside a long straight wire, twice the distance would leave half. Further out, each doubling leaves only about an eighth." },
]);
const loopCentre = loopOf("loop-centre", "magnetic-field-loop-centre", "Bend a wire into a loop", false, [
  { ask: "Make the loop twice as wide. There is twice as much wire now. Is the field at the centre stronger?", from: { R: 4, I: 6 }, to: { R: 8, I: 6 }, tell: "No, it is half as strong. Twice the wire adds up, but it is twice as far away, and the field of each piece falls with the square of the distance." },
  { ask: "Halve the radius and halve the current. What happens at the centre?", from: { R: 6, I: 8 }, to: { R: 3, I: 4 }, tell: "The field is the same as before. Look at the hill: it is just as high at the centre, but much narrower." },
]);

// ---------- a long coil ----------
/** Millitesla: turns on each metre, current in amperes. */
export const coilField = ({ n: turns, I }: Values): number => MU0 * turns * I * 1e3;
const coil: Live = {
  id: "long-coil", entries: ["magnetic-field-solenoid"], title: "Wind a coil more tightly", w: 360, h: 216, unit: "mT", moves: false, keeps: true,
  caption: "Two centimetres from the middle of a very long, empty coil, cut open. The current comes towards you in the upper row of turns and goes away in the lower one. The arrows are field lines, one for each mT, but always at least one. Below: the strength of the field.",
  controls: [{ s: "n", name: "turns on each metre", unit: "1/m", min: 500, max: 3000, step: 10, start: 1200 }, { s: "I", name: "current", unit: "A", min: 0.4, max: 5, step: 0.1, start: 3 }],
  finds: { "magnetic-field-solenoid": coilField },
  draw(v, _t, kept) {
    const a = 20, w = 320, top = 44, low = 154, gap = w / (v.n * 0.02), B = coilField(v), many = Math.max(1, Math.round(B)), r = Math.min(8, gap * 0.46);
    let s = `<rect x="${a}" y="${top}" width="${w}" height="${low - top}" class="pp-glass"/>`, turns = "";
    for (let i = 0; i < many; i++) { const y = top + 12 + ((i + 0.5) * (low - top - 24)) / many; s += arrow(a + 4, y, a + w, y, "pp-a pp-faint", 8); }
    for (let x = a + gap / 2; x < a + w; x += gap) turns += dot(x, top, r, "pp-nut") + dot(x, low, r, "pp-nut") + (r > 3 ? dot(x, top, r * 0.22, "pp-line pp-full") + into(x, low, r * 0.5, "pp-line") : "");
    s += turns + ruler(286, 24, 48, "3 mm");
    s += small(8, 193, "field") + line(52, 179, 52, 199, "pp-line") + bar(52, 189, B * 13, "pp-a") + [5, 10, 15].map((q) => line(52 + q * 13, 196, 52 + q * 13, 201, "pp-line") + small(52 + q * 13, 213, `${q}${q > 14 ? " mT" : ""}`, "middle")).join("");
    return kept ? s + tick(52 + coilField(kept) * 13, 189) : s;
  },
  says(v) {
    const B = coilField(v);
    return `The field inside is the same everywhere, near the middle or near the turns: ${say((B * 1000) / EARTH, "", 2)} times the Earth's at its surface, which is about 50 µT. There are ${say(v.n * 0.02, "", 3)} turns on these 2 cm.`;
  },
  guesses: [
    { ask: "Double the turns on each metre and halve the current. What happens to the field?", from: { n: 1200, I: 4 }, to: { n: 2400, I: 2 }, tell: "It does not change. The current that runs round each metre of the coil is the same as before, and only that counts." },
    { ask: "Pull the coil out until the turns are three times as far apart, at the same current. Is a ninth of the field left?", from: { n: 3000, I: 4 }, to: { n: 1000, I: 4 }, tell: "No, a third. The field follows the number of turns on each metre, not its square." },
  ],
};

// ---------- a rod on two rails ----------
/** Volts, newtons, watts and amperes, from T, m, m/s and Ω. */
export const railed = ({ B, l, v, R = 1 }: Values): { emf: number; I: number; F: number; P: number } => { const emf = B * l * v, I = emf / R; return { emf, I, F: B * I * l, P: I * emf }; };
const RAIL = { x: 62, y: 88, m: 240, slow: 10, end: 334 };
/** With a resistor between the rails, or with nothing there but a voltmeter. */
function rod(id: string, entry: string, title: string, closed: boolean, says: Live["says"], guesses: Guess[]): Live {
  const u = closed ? { k: 22, marks: [5, 10], unit: "W" } : { k: 100, marks: [1, 2], unit: "V" }, size = (v: Values): number => (closed ? railed(v).P : railed(v).emf);
  return {
    id, entries: [entry], title, w: 360, h: 222, unit: u.unit, moves: true, keeps: true, ...(closed ? {} : { beyond: [entry] }),
    caption: `A metal rod slides to the right along two rails, seen from above, in a field that points into the page (crosses). ${closed ? "The rails are joined by a resistor, and only that has resistance. Brown: the steady pull on the rod. Green: the magnetic force on it. Rubbing is left out." : "A voltmeter between the rails lets no current through. Brown: the velocity of the rod."} Shaded: the area swept since the start. Lengths are to scale; played 10 times slower than real.`,
    controls: [
      { s: "v", name: "speed of the rod", unit: "m/s", min: 1, max: 5, step: 0.1, start: 3 }, { s: "B", name: "magnetic field", unit: "T", min: 0.4, max: 1, step: 0.05, start: 0.8 },
      { s: "l", name: "length of the rod between the rails", unit: "m", min: 0.2, max: 0.5, step: 0.01, start: 0.4 }, ...(closed ? [{ s: "R", name: "resistance", unit: "ohm", min: 0.5, max: 3, step: 0.1, start: 0.8 }] : []),
    ],
    still: 1.4,
    finds: { [entry]: size },
    draw(v, t, kept) {
      const { x: X, y: Y, m, slow, end } = RAIL, h = v.l * m, top = Y - h / 2, low = Y + h / 2, go = X + 64 + (((v.v * m) / slow) * t) % 123, q = railed(v);
      let s = field(4, 14, 352, 148, 38 / Math.sqrt(v.B), into, ...(closed ? [[0, 66, 50, 110]] : [])) + `<rect x="${X + 64}" y="${n(top)}" width="${n(go - X - 64)}" height="${n(h)}" class="pp-area"/>`;
      s += line(X - 26, top, end, top, "pp-line") + line(X - 26, low, end, low, "pp-line") + line(X - 26, top, X - 26, low, "pp-line");
      if (closed) s += box(X - 33, Y - 17, 14, 34) + text(X - 46, Y + 5, sym("R"), "middle", "pp-on") + arrow(X + 2, top, X - 10, top, "pp-line", 9) + small(8, 172, `current ${say(q.I, "A", 2)}`);
      else s += dot(X - 26, Y, 13, "pp-nut") + text(X - 26, Y + 5, "V");
      s += line(go, top - 6, go, low + 6, "pp-a pp-thick");
      if (closed) s += vector(go, Y, q.F * 32, 0, "pp-b pp-thick") + vector(go, Y, -q.F * 32, 0, "pp-c pp-thick"); else s += small(go + 9, top + 17, "+") + small(go + 9, low - 6, "−");
      if (!closed) s += arrow(go, Y, go + v.v * 11, Y, "pp-b", 8);
      s += ruler(292, 178, 0.2 * m, "20 cm") + small(8, 197, closed ? "power" : "emf") + line(56, 183, 56, 203, "pp-line") + bar(56, 193, size(v) * u.k, "pp-a") + u.marks.map((k) => line(56 + k * u.k, 200, 56 + k * u.k, 205, "pp-line") + small(56 + k * u.k, 218, `${k} ${u.unit}`, "middle")).join("");
      return kept ? s + tick(56 + size(kept) * u.k, 193) : s;
    },
    says, guesses,
  };
}
const rodEmf = rod("rod-voltage", "motional-emf", "Slide a rod through a field", false,
  (v) => `The rod sweeps ${say(v.l * v.v, "m^2")} of field each second, and that times the field is the emf. The magnetic force drives positive charge to the upper end (+), so the rod works like a battery.`, [
    { ask: "Move the rod twice as fast. It sweeps the same area in the end. Is the emf the same?", from: { v: 2, B: 0.8, l: 0.4 }, to: { v: 4, B: 0.8, l: 0.4 }, tell: "No, it is twice as large. What counts is the area swept in each second, not the whole of it." },
    { ask: "Halve the rod and double the speed. What happens to the emf?", from: { v: 2, B: 0.8, l: 0.5 }, to: { v: 4, B: 0.8, l: 0.25 }, tell: "It stays the same: the shorter rod sweeps just as much area in each second." },
  ]);
const rodPower = rod("rod-power", "motional-power", "Feel the field hold the rod back", true,
  (v) => { const q = railed(v); return `The current in the rod feels a magnetic force of ${say(q.F, "N")} backwards, so you must pull just as hard to keep the speed. All the work of your pull becomes heat in the resistor.`; }, [
    { ask: "Pull the rod twice as fast. How much more power does it take?", from: { v: 2.5, B: 0.8, l: 0.4, R: 0.8 }, to: { v: 5, B: 0.8, l: 0.4, R: 0.8 }, tell: "Four times as much. The current is doubled, so the field holds back twice as hard, and the rod also covers twice the distance in each second." },
    { ask: "Double the resistance. Is it harder to pull the rod?", from: { v: 4, B: 0.8, l: 0.4, R: 0.8 }, to: { v: 4, B: 0.8, l: 0.4, R: 1.6 }, tell: "No, it takes half the force and half the power. The emf is the same, but it drives only half the current, and the force acts on the current." },
  ]);

// ---------- a magnet and a coil ----------
/** Millivolts: turns, change of the flux through one turn in µWb, time in s. */
export const induced = ({ N, Delta_Phi_m, Delta_t }: Values): number => (-N * Delta_Phi_m) / Delta_t / 1000;
const magnet: Live = {
  id: "magnet-coil", entries: ["faradays-law"], title: "Push a magnet into a coil", w: 360, h: 246, unit: "mV", moves: true, keeps: true,
  caption: "Top: a magnet moves into the coil or out of it, and a meter shows the emf. Below: the flux through one turn, and the emf, against time. Each loop drawn stands for ten turns. We let the flux change evenly, which a real magnet would not quite do. Played 4 times slower than real.",
  controls: [
    { s: "Delta_t", name: "time that the change takes", unit: "s", min: 0.2, max: 1, step: 0.05, start: 0.4 },
    { s: "Delta_Phi_m", name: "change of the flux through one turn", unit: "uWb", min: -100, max: 100, step: 5, start: 80 },
    { s: "N", name: "turns of the coil", unit: "", min: 50, max: 200, step: 10, start: 200, whole: true },
  ],
  still: 0.9,
  finds: { "faradays-law": induced },
  draw(v, t, kept) {
    const now = (t / 4) % 1.15, part = Math.min(1, now / v.Delta_t), D = v.Delta_Phi_m, e = induced(v), on = part < 1 && D !== 0, inn = D > 0 ? part : D < 0 ? 1 - part : 1, mx = 14 + inn * 104, y = 52;
    const x0 = 74, w = 270, px = (q: number): number => x0 + (Math.min(q, 1.05) / 1.05) * w, F = 150, G = 208, flux = (q: Values): number[] => (q.Delta_Phi_m > 0 ? [0, q.Delta_Phi_m] : q.Delta_Phi_m < 0 ? [-q.Delta_Phi_m, 0] : [80, 80]), k = 0.4;
    // the coil: its far halves, the magnet, its near halves
    const many = Math.round(v.N / 10), cx = (i: number): number => 126 + ((i + 0.5) * 84) / many, half = (i: number, side: number): string => path(range(-1, 1, 14).map((a): P => [cx(i) + side * 6 * Math.sqrt(1 - a * a), y + a * 34]), side > 0 ? "pp-b" : "pp-thin");
    let s = range(0, many - 1, many - 1).map((i) => half(i, -1)).join("") + box(mx, y - 13, 84, 26) + line(mx + 42, y - 13, mx + 42, y + 13, "pp-line") + text(mx + 22, y + 5, "S") + text(mx + 62, y + 5, "N") + range(0, many - 1, many - 1).map((i) => half(i, 1)).join("");
    // the meter
    const mX = 296, a = (on ? e / 100 : 0) * 1.25;
    s += path([[132, y + 34], [132, 94], [mX - 12, 94], [mX - 12, 82]], "pp-line") + path([[206, y + 34], [206, 101], [mX + 12, 101], [mX + 12, 82]], "pp-line") + box(mX - 52, 8, 104, 74, "pp-nut") + arc(mX, 74, 48, Math.PI / 2 - 1.25, Math.PI / 2 + 1.25, "pp-thin") + small(mX - 33, 78, "−100", "middle") + small(mX + 33, 78, "+100", "middle") + small(mX - 38, 23, "mV", "middle") + line(mX, 74, mX + 46 * Math.sin(a), 74 - 46 * Math.cos(a), "pp-a pp-thick");
    if (on) s += small(8, 100, D > 0 ? "moving in →" : "← moving out"); else s += small(8, 100, "at rest");
    // flux and emf against time
    s += line(x0, F, x0 + w, F, "pp-thin") + line(x0, G, x0 + w, G, "pp-thin") + line(x0, 106, x0, 243, "pp-thin") + small(66, 117, "flux", "end") + [[F - 50 * k, "50 µWb"], [G - 50 * 0.34, "50 mV"]].map(([q, name]) => line(x0 - 4, Number(q), x0, Number(q), "pp-line") + small(68, Number(q) + 5, String(name), "end")).join("") + small(66, G + 9, "emf", "end") + small(px(0.5), 167, "0.5 s", "middle") + small(px(1), 167, "1 s", "middle") + line(px(0.5), F - 3, px(0.5), F + 3, "pp-line") + line(px(1), F - 3, px(1), F + 3, "pp-line");
    const draw = (q: Values, c: string, d: string): string => { const [f, g] = flux(q), h = -induced(q) * 0.34; return path([[x0, F - f * k], [px(q.Delta_t), F - g * k], [x0 + w, F - g * k]], c) + path([[x0, G], [x0, G + h], [px(q.Delta_t), G + h], [px(q.Delta_t), G], [x0 + w, G]], d); };
    s += `<rect x="${x0}" y="${n(Math.min(G, G - e * 0.34))}" width="${n(px(v.Delta_t) - x0)}" height="${n(Math.abs(e) * 0.34)}" class="pp-area"/>`;
    if (kept) s += draw(kept, "pp-kept", "pp-kept");
    s += draw(v, "pp-b", "pp-a") + line(px(now), 106, px(now), 243, "pp-thin pp-dots");
    return s;
  },
  says(v) {
    if (v.Delta_Phi_m === 0) return "The magnet lies still inside the coil. There is plenty of flux, but it does not change, so there is no emf.";
    return `The flux ${v.Delta_Phi_m > 0 ? "grows, and the emf drives a current whose own field works against the growth" : "shrinks, and the emf drives a current whose own field tries to keep it up"} (minus sign). When the change is over, the emf is zero again.`;
  },
  guesses: [
    { ask: "Push the magnet in twice as fast. What happens to the emf?", from: { Delta_t: 0.4, Delta_Phi_m: 80, N: 200 }, to: { Delta_t: 0.2, Delta_Phi_m: 80, N: 200 }, tell: "It is twice as large, but lasts half as long. The shaded area stays the same, because the flux changes by the same amount." },
    { ask: "Pull the magnet out instead, just as fast. Is there an emf as well?", from: { Delta_t: 0.4, Delta_Phi_m: 80, N: 200 }, to: { Delta_t: 0.4, Delta_Phi_m: -80, N: 200 }, tell: "Yes, just as large but the other way round. The coil always works against the change, whichever way it goes." },
    { ask: "Leave the magnet inside the coil and do not move it. How large is the emf now?", from: { Delta_t: 0.4, Delta_Phi_m: 80, N: 200 }, to: { Delta_t: 0.4, Delta_Phi_m: 0, N: 200 }, tell: "Zero. The flux itself makes no emf, however strong the magnet is. Only a change of it does." },
  ],
};

// ---------- a generator ----------
export const peak = ({ N, A, B, omega }: Values): number => N * A * B * omega;
export const spinning = (v: Values, t = v.t): number => peak(v) * Math.sin(v.omega * t);
/** With a slider for the time, or only with Play. */
function generator(id: string, entry: string, title: string, timed: boolean, says: Live["says"], guesses: Guess[]): Live {
  return {
    id, entries: [entry], title, w: 360, h: 226, unit: "V", moves: true, keeps: true, ...(timed ? { runs: "t" } : { still: 0.25 }),
    caption: "Left: a coil seen edge on, turning in a field that points to the right. The green arrow is at right angles to the coil; at time zero it points along the field. Right: the emf against time, always on the same axes. The dashed lines show the peak. Press Play to see it at true speed.",
    controls: [
      ...(timed ? [{ s: "t", name: "time", unit: "s", min: 0, max: 3, step: 0.01, start: 0.2 }] : []),
      { s: "omega", name: "angular velocity of the coil", unit: "rad/s", min: 4, max: 12, step: 0.1, start: 6 },
      { s: "A", name: "area of the coil", unit: "m^2", min: 0.02, max: 0.05, step: 0.001, start: 0.04 },
      { s: "N", name: "turns of the coil", unit: "", min: 100, max: 200, step: 10, start: 150, more: timed, whole: true },
      { s: "B", name: "magnetic field", unit: "T", min: 0.2, max: 0.4, step: 0.01, start: 0.3, more: true },
    ],
    finds: { [entry]: timed ? (v: Values) => spinning(v) : peak },
    draw(v, t, kept) {
      const now = timed ? v.t : t % 3, a = v.omega * now, cx = 74, cy = 104, R = Math.sqrt(v.A) * 210, x0 = 168, w = 176, Y = 104, k = 1.7, px = (q: number): number => x0 + (q / 3) * w, p = peak(v) * k;
      const gap = 20 / (v.B / 0.3);
      let s = "";
      for (let i = -4; i < 4; i++) { const y = cy + (i + 0.5) * gap; if (Math.abs(y - cy) < 82) s += arrow(8, y, 128, y, "pp-thin", 7); }
      s += dot(cx, cy, R, "pp-thin pp-dots") + line(cx - R * Math.sin(a), cy - R * Math.cos(a), cx + R * Math.sin(a), cy + R * Math.cos(a), "pp-a pp-thick") + arrow(cx, cy, cx + 34 * Math.cos(a), cy - 34 * Math.sin(a), "pp-c", 9) + dot(cx, cy, 3.5, "pp-line pp-full");
      s += line(x0, Y - 88, x0, Y + 88, "pp-thin") + line(x0, Y, x0 + w + 6, Y, "pp-thin") + [1, 2, 3].map((q) => line(px(q), Y - 3, px(q), Y + 3, "pp-line") + small(px(q), 206, `${q} s`, "middle")).join("") + [-40, 40].map((q) => line(x0 - 4, Y - q * k, x0, Y - q * k, "pp-line") + small(x0 - 6, Y - q * k + 5, `${q < 0 ? "−" : ""}40${q > 0 ? " V" : ""}`, "end")).join("");
      s += line(x0, Y - p, x0 + w, Y - p, "pp-c pp-dash") + line(x0, Y + p, x0 + w, Y + p, "pp-c pp-dash");
      if (kept) s += curve(x0, x0 + w, (x) => Y - k * spinning(kept, ((x - x0) / w) * 3), "pp-kept", 240);
      s += curve(x0, x0 + w, (x) => Y - k * spinning(v, ((x - x0) / w) * 3), "pp-a pp-faint", 240) + (now > 0.01 ? curve(x0, px(now), (x) => Y - k * spinning(v, ((x - x0) / w) * 3), "pp-a", 240) : "");
      return s + dot(px(now), Y - k * spinning(v, now), 5, "pp-a pp-full") + small(cx, 222, "the coil, edge on", "middle") + small(x0 + w / 2, 222, "emf", "middle");
    },
    says, guesses,
  };
}
const genNow = generator("generator", "generator-emf", "Turn a coil in a field", true, (v) => {
  const c = Math.abs(Math.sin(v.omega * v.t)), many = (v.omega * v.t) / TAU, turns = many < 1e-9 ? "The coil has not turned yet." : `${turnsOf(many).replace("one", "One")} so far.`;
  return `${turns} ${c < 0.15 ? "The field goes almost straight through the coil: the flux is near its largest, but it hardly changes, so there is hardly any emf." : c > 0.99 ? "The field runs along the coil, or nearly so: hardly any flux passes, but it changes fastest here, and the emf is at its peak or very near it." : `The emf is ${pc(c, 2)} of its peak.`}`;
}, [
  { ask: "Go to the moment when the most field passes through the coil. Is the emf largest there?", from: { t: 0.31, omega: 5, A: 0.04, N: 150, B: 0.3 }, to: { t: 0.63, omega: 5, A: 0.04, N: 150, B: 0.3 }, tell: "No, there is almost none. At its largest the flux stands still for an instant, and only a change of the flux makes an emf." },
  { ask: "Turn the coil twice as fast. What changes: the rhythm or the height of the curve?", from: { t: 0.2, omega: 5, A: 0.04, N: 150, B: 0.3 }, to: { t: 0.2, omega: 10, A: 0.04, N: 150, B: 0.3 }, tell: "Both. The same flux now comes and goes in half the time, so the peak is twice as high and there are twice as many of them." },
]);
const genPeak = generator("generator-peak", "generator-peak-emf", "How much can this generator give?", false, (v) =>
  `The peak comes twice in each turn, once each way, whenever the field runs along the coil. This coil makes ${turnsOf(v.omega / TAU)} in a second.`, [
  { ask: "Turn the coil at half the speed, but give it twice the turns. Is the curve the same?", from: { omega: 10, A: 0.04, N: 100, B: 0.3 }, to: { omega: 5, A: 0.04, N: 200, B: 0.3 }, tell: "The peaks are just as high, but only half as many come each second. The flux changes at half the rate, and twice as many turns make up for that." },
  { ask: "Take half the area, but twice the turns. What happens to the peak?", from: { omega: 6, A: 0.05, N: 100, B: 0.3 }, to: { omega: 6, A: 0.025, N: 200, B: 0.3 }, tell: "It is the same. Each turn catches half as much field, but there are twice as many turns, and their emfs add up." },
]);

// ---------- charge swinging in a circuit ----------
/** Charge in µC and current in mA, with the time in ms. */
export function swinging({ q_0, omega, t, phi }: Values, at = t): { q: number; i: number } { const a = (omega * at) / 1000 + phi * DEG; return { q: q_0 * Math.cos(a), i: (-omega * q_0 * Math.sin(a)) / 1000 }; }
/** A coil of wire, standing, with its bumps to the right. */
const standing = (x: number, y: number, h: number, bumps: number, out = 9): string => path(range(0, bumps, bumps * 20).map((q): P => [x + out * Math.abs(Math.sin(q * Math.PI)), y + (q / bumps) * h]), "pp-line");
const lc: Live = {
  id: "charge-swing", entries: ["lc-charge", "lc-current"], title: "Let the charge swing", w: 360, h: 246, moves: true, keeps: true, runs: "t",
  caption: "Left: a charged capacitor joined to a coil, with nothing that resists. The brown arrow is the current, and the green lines in the coil stand for its magnetic field. Right: the charge of the upper plate, and the current towards that plate, on fixed axes. Below: where the energy is. Played a thousand times slower than real.",
  controls: [
    { s: "t", name: "time", unit: "ms", min: 0, max: 10, step: 0.05, start: 0.4 },
    { s: "omega", name: "angular frequency of the swing", unit: "rad/s", min: 500, max: 3000, step: 50, start: 1500 },
    { s: "q_0", name: "largest charge", unit: "uC", min: 2, max: 10, step: 0.5, start: 8 },
    { s: "phi", name: "phase at time zero", unit: "deg", min: -180, max: 180, step: 5, start: 0, more: true },
  ],
  finds: { "lc-charge": (v) => swinging(v).q * 1e-6, "lc-current": (v) => swinging(v).i * 1e-3 },
  draw(v, _t, kept) {
    const l = 36, r = 112, a = 34, b = 158, my = 96, { q, i } = swinging(v), x0 = 182, w = 164, px = (t: number): number => x0 + t * w / 10, Yq = 58, Yi = 148, kq = 4, ki = 1.1;
    let s = path([[l, my - 7], [l, a], [r, a], [r, 62]], "pp-line") + path([[r, 130], [r, b], [l, b], [l, my + 7]], "pp-line") + line(l - 26, my - 7, l + 26, my - 7, "pp-ground") + line(l - 26, my + 7, l + 26, my + 7, "pp-ground") + standing(r, 62, 68, 5);
    const signs = Math.round((Math.abs(q) / 10) * 6), lines = Math.round((Math.abs(i) / 30) * 5);
    for (let c = 0; c < signs; c++) { const x = l - 21 + c * 8.4; s += line(x - 2.8, my - 15, x + 2.8, my - 15, "pp-a") + line(x - 2.8, my + 15, x + 2.8, my + 15, "pp-a") + line(x, my + (q > 0 ? -15 : 15) - 2.8, x, my + (q > 0 ? -15 : 15) + 2.8, "pp-a"); }
    for (let c = 0; c < lines; c++) { const x = r + 5 + (c - (lines - 1) / 2) * 6; s += line(x, 52, x, 140, "pp-c pp-dash"); }
    if (Math.abs(i) > 1) { const L = 8 + Math.abs(i) * 1.3, m = (l + r) / 2, d = i > 0 ? -1 : 1; s += arrow(m - (d * L) / 2, a, m + (d * L) / 2, a, "pp-b pp-thick", 10); }
    const p = Math.cos((v.omega * v.t) / 1000 + v.phi * DEG) ** 2;
    s += `<rect x="96" y="210" width="${n(p * 200)}" height="13" class="pp-a pp-full"/><rect x="${n(96 + p * 200)}" y="210" width="${n((1 - p) * 200)}" height="13" class="pp-c"/><rect x="96" y="210" width="200" height="13" class="pp-frame"/>` + small(88, 221, "capacitor", "end") + small(304, 221, "coil") + small(196, 240, "share of the energy", "middle");
    for (const [Y, name] of [[Yq, "charge"], [Yi, "current"]] as [number, string][]) s += line(x0, Y - 42, x0, Y + 42, "pp-thin") + line(x0, Y, x0 + w + 4, Y, "pp-thin") + small(x0 - 5, Y - 31, name, "end");
    s += small(x0 + w, 200, "10 ms", "end") + small(x0 - 4, 200, "0");
    for (const [z, f] of [...(kept ? [[kept, false]] : []), [v, true]] as [Values, boolean][]) s += curve(x0, x0 + w, (x) => Yq - kq * swinging(z, ((x - x0) / w) * 10).q, f ? "pp-a" : "pp-kept", 240) + curve(x0, x0 + w, (x) => Yi - ki * swinging(z, ((x - x0) / w) * 10).i, f ? "pp-b" : "pp-kept", 240);
    return s + line(px(v.t), 16, px(v.t), 190, "pp-thin pp-dots") + dot(px(v.t), Yq - kq * q, 5, "pp-a pp-full") + dot(px(v.t), Yi - ki * i, 5, "pp-b pp-full");
  },
  says(v) {
    const p = Math.cos((v.omega * v.t) / 1000 + v.phi * DEG) ** 2;
    if (p > 0.97) return "The capacitor is almost full, and the current is turning round. Nearly all the energy is in the electric field between the plates.";
    if (p < 0.03) return "The capacitor is almost empty, and yet the current is near its largest. Nearly all the energy is in the magnetic field of the coil.";
    return `${pc(p, 2)} of the energy is in the capacitor and the rest in the coil. The coil keeps the current going, so the charge swings on to the other plate.`;
  },
  guesses: [
    { ask: "Wait until the capacitor is empty. Does the current stop?", from: { t: 0, omega: 1550, q_0: 8, phi: 0 }, to: { t: 1, omega: 1550, q_0: 8, phi: 0 }, tell: "No, it is at its largest just then. The coil will not let a current stop at once, so the charge runs on and fills the plates the other way round." },
    { ask: "Make the swing twice as fast, with the same charge. What happens to the largest current?", from: { t: 0.5, omega: 1400, q_0: 8, phi: 0 }, to: { t: 0.5, omega: 2800, q_0: 8, phi: 0 }, tell: "It doubles. The same charge has to run across in half the time." },
  ],
};

/** Angular frequency in rad/s: inductance in mH, capacitance in µF, resistance in Ω. NaN when the charge does not swing. */
export const rhythm = ({ L, C, R = 0 }: Values): number => Math.sqrt(1 / (L * 1e-3 * C * 1e-6) - (R / (2 * L * 1e-3)) ** 2);
/** Share of the first charge that is left after some milliseconds, when the switch closes with no current. */
export function leftOn(v: Values, ms: number): number {
  const g = (v.R ?? 0) / (2 * v.L * 1e-3), d = 1 / (v.L * 1e-3 * v.C * 1e-6) - g * g, w = Math.sqrt(Math.abs(d)), t = ms / 1000;
  if (w < 1e-3) return Math.exp(-g * t) * (1 + g * t);
  if (d > 0) return Math.exp(-g * t) * (Math.cos(w * t) + (g / w) * Math.sin(w * t));
  return (Math.exp((w - g) * t) * (1 + g / w) + Math.exp(-(w + g) * t) * (1 - g / w)) / 2;
}
/** The largest resistance with which the charge still swings, in ohms. */
export const limitR = ({ L, C }: Values): number => 2 * Math.sqrt((L * 1e-3) / (C * 1e-6));
const ringing = (id: string, entries: string[], title: string, lossy: boolean, says: Live["says"], guesses: Guess[]): Live => ({
  id, entries, title, w: 360, h: 206, unit: "rad/s", moves: false, keeps: true, ...(lossy ? {} : { beyond: ["resonance-angular-frequency-rlc"] }),
  caption: `Left: ${lossy ? "a charged capacitor, a coil and a resistor in one loop" : "a charged capacitor and a coil in one loop, without resistance"}. More bumps stand for more inductance, wider plates for more capacitance. Right: the charge on the capacitor in the 10 thousandths of a second after the switch is closed.${lossy ? " Dashed: the same without resistance." : ""}`,
  controls: [
    ...(lossy ? [{ s: "R", name: "resistance", unit: "ohm", min: 0, max: 120, step: 1, start: 12 }] : []),
    { s: "L", name: "inductance of the coil", unit: "mH", min: 10, max: 40, step: 1, start: 20 }, { s: "C", name: "capacitance", unit: "uF", min: 2, max: 20, step: 0.5, start: lossy ? 8 : 5 },
  ],
  finds: Object.fromEntries(entries.map((e) => [e, rhythm])),
  draw(v, _t, kept) {
    const l = 36, r = 100, a = 34, b = 168, my = 100, half = 8 + v.C * 1.1, bumps = Math.round(v.L / 5), h = bumps * 11, x0 = 148, w = 200, Y = 100, k = 72, at = (q: Values) => (x: number): number => Y - k * leftOn(q, ((x - x0) / w) * 10);
    let s = path([[l, my - 6], [l, a], [r, a], [r, my - h / 2]], "pp-line") + path([[r, my + h / 2], [r, b], [l, b], [l, my + 6]], "pp-line") + line(l - half, my - 6, l + half, my - 6, "pp-ground") + line(l - half, my + 6, l + half, my + 6, "pp-ground") + standing(r, my - h / 2, h, bumps) + text(r + 24, my + 5, sym("L")) + text(l - 16, my + 27, sym("C"), "middle", "pp-on");
    if (lossy && v.R > 0) s += `<rect x="50" y="${a - 8}" width="36" height="16" class="pp-nut"/>` + text(68, a - 14, sym("R"));
    s += line(x0, Y - 84, x0, Y + 84, "pp-thin") + line(x0, Y, x0 + w + 6, Y, "pp-thin") + small(x0 + 8, 18, "charge") + [5, 10].map((q) => line(x0 + (q * w) / 10, Y - 3, x0 + (q * w) / 10, Y + 3, "pp-line") + small(x0 + (q * w) / 10, 199, `${q} ms`, q > 5 ? "end" : "middle")).join("");
    if (kept) s += curve(x0, x0 + w, at(kept), "pp-kept", 320);
    if (lossy) s += curve(x0, x0 + w, at({ ...v, R: 0 }), "pp-thin pp-dash", 320);
    return s + curve(x0, x0 + w, at(v), "pp-a", 320);
  },
  says, guesses,
});
const tuned = ringing("tuned-circuit", ["lc-angular-frequency", "resonance-angular-frequency-rlc"], "Tune a circuit", false, (v) =>
  `The charge swings back and forth ${say((rhythm(v) / TAU) * 0.01, "", 3)} times in these 10 ms. A source in series that pushes in this same rhythm drives the largest current, however much resistance the loop has.`, [
  { ask: "Take four times the capacitance. How much slower is the swing?", from: { L: 20, C: 4 }, to: { L: 20, C: 16 }, tell: "Half as fast, not a quarter. There is more charge to move, but the square root makes its effect smaller." },
  { ask: "Double the inductance and halve the capacitance. Does the rhythm change?", from: { L: 15, C: 16 }, to: { L: 30, C: 8 }, tell: "No. Only the product of the two counts, so many pairs of coil and capacitor are tuned to the same rhythm." },
]);
const lossyRing = ringing("fading-circuit", ["rlc-damped-angular-frequency"], "Add resistance until it stops swinging", true, (v) => {
  const w = rhythm(v), w0 = rhythm({ ...v, R: 0 }), end = say(limitR(v), "ohm");
  if (v.R >= limitR(v) * (1 - 1e-9)) return `Too much resistance: the charge only drains away and never swings to the other side. Swinging needs less than ${end}.`;
  if (w < 0.1 * w0) return `Almost at the limit: the charge drains away with hardly a swing to the other side. From ${end} on, there is none.`;
  return v.R === 0 ? "Without resistance no energy is lost, and the swing goes on and on." : `The resistance turns the energy into heat, so each swing is smaller. The rhythm is ${pc(1 - w / w0, 2)} slower than without it. From ${end} on, there would be no swing.`;
}, [
  { ask: "Add 20 Ω. The swings fade fast. Do they also become much slower?", from: { R: 0, L: 20, C: 8 }, to: { R: 20, L: 20, C: 8 }, tell: "Hardly: only 2% slower, although each swing to the same side is less than a third of the one before." },
  { ask: "And with 110 Ω?", from: { R: 20, L: 20, C: 8 }, to: { R: 110, L: 20, C: 8 }, tell: "There is no swing any more. Above 100 Ω the number under the square root is negative for this circuit, and the charge only creeps to zero." },
]);

// ---------- a capacitor or a coil on an alternating source ----------
const VOLT = 10; // peak voltage of the source in this drawing
/** Reactance in ohms, with the angular frequency in turns a second, the capacitance in µF or the inductance in mH. */
export const reactC = ({ omega, C }: Values): number => 1 / (TAU * omega * C * 1e-6);
export const reactL = ({ omega, L }: Values): number => TAU * omega * L * 1e-3;
function reactance(cap: boolean, id: string, entry: string, title: string, own: Control, says: Live["says"], guesses: Guess[]): Live {
  const X = cap ? reactC : reactL, most = cap ? 0.152 : 5.4, move = cap ? 36 / 2e-4 : 36 / 0.0282; // drawing units for a coulomb that has passed
  return {
    id, entries: [entry], title, w: 360, h: 236, unit: "ohm", moves: true, keeps: true,
    caption: `A source whose voltage rises and falls between +10 V and −10 V, joined to ${cap ? "a capacitor" : "a coil without resistance"}. Top: the charge in the wire is pushed to and fro. Below: the voltage of the source (dashed) and the current (solid), on scales that stay fixed. Played a hundred times slower than real.`,
    controls: [{ s: "omega", name: "angular frequency of the source, in cycles each second", unit: "rev/s", min: 30, max: 120, step: 1, start: 60 }, own],
    still: 1.2,
    finds: { [entry]: X },
    draw(v, t, kept) {
      const w = TAU * v.omega, now = (t / 100) % 0.05, I = VOLT / X(v), x0 = 62, W = 288, Y = 156, px = (q: number): number => x0 + (q / 0.05) * W, i = (z: Values, q: number): number => ((cap ? 1 : -1) * VOLT * Math.cos(TAU * z.omega * q)) / X(z), k = 62 / most, y = 34;
      const gone = ((cap ? 1 : -1) * I * Math.sin(w * now) * move) / w; // how far the charge has been pushed
      let s = line(8, y, cap ? 172 : 140, y, "pp-line") + line(cap ? 188 : 220, y, 352, y, "pp-line");
      s += cap ? line(172, y - 24, 172, y + 24, "pp-ground") + line(188, y - 24, 188, y + 24, "pp-ground") : path(range(0, 5, 100).map((q): P => [140 + q * 16, y - 11 * Math.abs(Math.sin(q * Math.PI))]), "pp-line");
      let run = "";
      for (let q = -2; q < 14; q++) for (const [a, b] of cap ? [[-60, 172], [188, 420]] : [[-60, 140], [220, 420]]) { const x = a + q * 25 + gone; if (x > a - 40 && x < b - 4) run += dot(x, y, 4, "pp-b pp-full"); }
      s += clip("left", 8, y - 6, (cap ? 170 : 140) - 8, 12, run) + clip("right", cap ? 190 : 220, y - 6, 352 - (cap ? 190 : 220), 12, run);
      s += small(8, 72, "charge in the wire") + line(x0, Y - 68, x0, Y + 68, "pp-thin") + line(x0, Y, x0 + W + 4, Y, "pp-thin");
      for (const q of [0.01, 0.02, 0.03, 0.04, 0.05]) s += line(px(q), Y - 3, px(q), Y + 3, "pp-line");
      s += small(px(0.05), 234, "50 ms", "end") + small(x0 - 5, Y - k * I + 5, cap ? say(I * 1000, "mA", 2) : say(I, "A", 2), "end") + line(x0 - 3, Y - k * I, x0 + 3, Y - k * I, "pp-line");
      if (kept) s += curve(x0, x0 + W, (x) => Y - k * i(kept, ((x - x0) / W) * 0.05), "pp-kept", 300);
      s += curve(x0, x0 + W, (x) => Y - 50 * Math.sin((w * (x - x0) * 0.05) / W), "pp-thin pp-dash", 300) + curve(x0, x0 + W, (x) => Y - k * i(v, ((x - x0) / W) * 0.05), "pp-a", 300);
      return s + line(px(now), Y - 66, px(now), Y + 66, "pp-thin pp-dots") + dot(px(now), Y - k * i(v, now), 5, "pp-a pp-full") + dot(px(now), Y - 50 * Math.sin(w * now), 3.5, "pp-thin pp-full");
    },
    says, guesses,
  };
}
const capAC = reactance(true, "capacitor-ac", "capacitive-reactance", "Shake the charge of a capacitor", { s: "C", name: "capacitance", unit: "uF", min: 5, max: 20, step: 0.5, start: 12 },
  (v) => `At its peak the current is ${say((VOLT / reactC(v)) * 1000, "mA")}. No charge crosses the gap: the current is charge running onto the plates and off again. It is largest when the voltage passes zero, a quarter of a cycle before the peak of the voltage.`, [
    { ask: "Double the frequency. Does the capacitor let less current through?", from: { omega: 50, C: 12 }, to: { omega: 100, C: 12 }, tell: "No, twice as much. Just as much charge runs onto the plates as before, but it has to get there in half the time." },
    { ask: "Take twice the capacitance. How does the current change?", from: { omega: 60, C: 8 }, to: { omega: 60, C: 16 }, tell: "It doubles too, because twice the charge moves to and fro. A larger capacitor has a smaller reactance." },
  ]);
const coilAC = reactance(false, "coil-ac", "inductive-reactance", "Shake the current in a coil", { s: "L", name: "self-inductance of the coil", unit: "mH", min: 10, max: 30, step: 0.5, start: 12 },
  (v) => `At its peak the current is ${say(VOLT / reactL(v), "A")}. The coil works against every change, so the current comes late: a quarter of a cycle after the voltage.`, [
    { ask: "Double the frequency. Does more current get through, as with a capacitor?", from: { omega: 40, L: 12 }, to: { omega: 80, L: 12 }, tell: "No, only half as much. The voltage now pushes one way for half as long, so the current has less time to grow." },
    { ask: "Double the frequency and halve the inductance. What happens to the peak current?", from: { omega: 40, L: 24 }, to: { omega: 80, L: 12 }, tell: "It stays the same, because the product of the two is the same." },
  ]);

// ---------- resistor, coil and capacitor together ----------
/** Impedance in ohms and phase angle in radians. */
export const together = ({ R, X_L, X_C }: Values): { Z: number; phi: number } => ({ Z: Math.hypot(R, X_L - X_C), phi: Math.atan((X_L - X_C) / R) });
const triangle: Live = {
  id: "impedance-triangle", entries: ["impedance-rlc", "phase-angle-rlc"], title: "Play the coil against the capacitor", w: 360, h: 236, moves: false, keeps: true,
  caption: "A resistor, a coil and a capacitor in series on an alternating source. Left: the resistance R points to the right, the reactance of the coil up (green) and that of the capacitor down (brown). The long side Z is the impedance, and the angle φ is the phase. The sides are in ohms, on one scale. Right: the voltage of the source (dashed) and the current it drives (solid). The voltage is always the same.",
  controls: [
    { s: "X_C", name: "reactance of the capacitor", unit: "ohm", min: 0, max: 10, step: 0.1, start: 2 },
    { s: "X_L", name: "reactance of the coil", unit: "ohm", min: 0, max: 10, step: 0.1, start: 7 },
    { s: "R", name: "resistance", unit: "ohm", min: 1, max: 10, step: 0.1, start: 6 },
  ],
  finds: { "impedance-rlc": (v) => together(v).Z, "phase-angle-rlc": (v) => together(v).phi },
  draw(v, _t, kept) {
    const x = 20, y = 118, k = 10, a = x + v.R * k, net = (v.X_L - v.X_C) * k, { Z, phi } = together(v), x0 = 196, w = 152, A = 58;
    const side = (z: Values): string => path([[x, y], [x + z.R * k, y], [x + z.R * k, y - (z.X_L - z.X_C) * k], [x, y]], "pp-kept"), I = (z: Values) => (p: number): number => { const t = together(z); return y - (90 / t.Z) * Math.sin(((p - x0) / w) * 1.5 * TAU - t.phi); };
    let s = line(x0, y - 100, x0, y + 100, "pp-thin") + line(x0, y, x0 + w + 6, y, "pp-thin");
    if (kept) s += side(kept) + curve(x0, x0 + w, I(kept), "pp-kept", 160);
    s += area([[x, y], [a, y], [a, y - net]]) + line(x, y, a, y, "pp-line") + vector(a, y, 0, -v.X_L * k, "pp-c") + vector(a + 14, y - v.X_L * k, 0, v.X_C * k, "pp-b") + (v.X_C > 0.3 ? line(a, y - v.X_L * k, a + 14, y - v.X_L * k, "pp-thin pp-dots") + line(a, y - net, a + 14, y - net, "pp-thin pp-dots") : "");
    s += line(x, y, a, y - net, "pp-a pp-thick") + (Math.abs(phi) > 0.15 ? arc(x, y, 22, 0, phi, "pp-line") : "");
    s += (v.R > 2.4 ? text(x + (v.R * k) / 2, y + (net > 0 ? 18 : -8), sym("R"), "middle", "pp-on") : "") + (v.X_L > 0.8 ? text(a, y - v.X_L * k - 5, sym("X", "L"), "middle", "pp-on") : "") + (v.X_C > 2 ? text(a + 20, y - v.X_L * k + v.X_C * k * 0.5 + 5, sym("X", "C"), "start", "pp-on") : "");
    s += curve(x0, x0 + w, (p) => y - A * Math.sin(((p - x0) / w) * 1.5 * TAU), "pp-thin pp-dash", 160) + curve(x0, x0 + w, I(v), "pp-a", 160);
    return s + small(8, 232, `${sym("Z")} = ${say(Z, "ohm")}`) + small(112, 232, `${sym("φ")} = ${say(phi / DEG, "deg", 2)}`) + small(x0 + w / 2 + 14, 232, "voltage and current", "middle");
  },
  says(v) {
    const { Z, phi } = together(v), d = say(Math.abs(phi) / DEG, "deg", 2);
    if (Math.abs(v.X_L - v.X_C) < 1e-9) return `${v.X_L ? "Coil and capacitor cancel completely, so" : "There is neither coil nor capacitor, so"} only the resistance is left. Voltage and current rise and fall together.`;
    return `${v.X_L > v.X_C ? `The coil wins, so the current comes ${d} after the voltage.` : `The capacitor wins, so the current comes ${d} before the voltage.`} Added up without the triangle, the three would be ${say(v.R + v.X_L + v.X_C, "ohm")}; together they are only ${say(Z, "ohm")}.`;
  },
  guesses: [
    { ask: "A coil and a resistor are in the circuit. Add a capacitor. Does the current get smaller?", from: { R: 4, X_L: 7, X_C: 0 }, to: { R: 4, X_L: 7, X_C: 7 }, tell: "No, larger: about twice as large here. The capacitor works against the coil, and when the two are equal only the resistance is left." },
    { ask: "To a resistance of 8 Ω, add a coil with a reactance of 6 Ω. Is the impedance 14 Ω?", from: { R: 8, X_L: 0, X_C: 0 }, to: { R: 8, X_L: 6, X_C: 0 }, tell: "No, only 10 Ω. The two are at right angles in the triangle, because their voltages do not peak at the same moment." },
    { ask: "Swap the reactances of coil and capacitor. What changes?", from: { R: 5, X_L: 8, X_C: 2 }, to: { R: 5, X_L: 2, X_C: 8 }, tell: "Only the sign of the phase. The impedance is the same, but the current now comes before the voltage instead of after it." },
  ],
};

// ---------- power that comes back ----------
export const meanPower = ({ I_0, V_0, phi }: Values): number => (I_0 * V_0 * Math.cos(phi * DEG)) / 2;
/** Power at one moment; `at` is the phase of the voltage in radians. */
export const powerAt = ({ I_0, V_0, phi }: Values, at: number): number => V_0 * Math.sin(at) * I_0 * Math.sin(at - phi * DEG);
const acPower: Live = {
  id: "ac-power", entries: ["average-power-ac"], title: "Slide the current away from the voltage", w: 360, h: 240, unit: "W", moves: false, keeps: true,
  caption: "Two cycles of an alternating current. Top: voltage (dashed) and current (solid). Below: the power, which is one times the other at each moment. Shaded blue, above the line: energy that goes into the device. Shaded brown, below the line: energy that the device gives back. Green: the average.",
  controls: [
    { s: "phi", name: "how far the current is behind the voltage", unit: "deg", min: -90, max: 90, step: 1, start: 40 },
    { s: "I_0", name: "peak current", unit: "A", min: 1, max: 5, step: 0.1, start: 4 }, { s: "V_0", name: "peak voltage", unit: "V", min: 10, max: 50, step: 1, start: 40 },
  ],
  finds: { "average-power-ac": meanPower },
  draw(v, _t, kept) {
    const x0 = 62, w = 286, T = 46, Y = 186, k = 0.32, at = (x: number): number => ((x - x0) / w) * 2 * TAU, P = (z: Values) => (x: number): number => Y - k * powerAt(z, at(x)), xs = range(x0, x0 + w, 200), mean = Y - k * meanPower(v);
    let s = line(x0, 6, x0, 88, "pp-thin") + line(x0, T, x0 + w, T, "pp-thin") + line(x0, 100, x0, 234, "pp-thin");
    s += curve(x0, x0 + w, (x) => T - v.V_0 * 0.74 * Math.sin(at(x)), "pp-b pp-dash", 200) + curve(x0, x0 + w, (x) => T - v.I_0 * 7.4 * Math.sin(at(x) - v.phi * DEG), "pp-a", 200);
    s += area([[x0, Y], ...xs.map((x): P => [x, Math.min(Y, P(v)(x))]), [x0 + w, Y]]) + area([[x0, Y], ...xs.map((x): P => [x, Math.max(Y, P(v)(x))]), [x0 + w, Y]], "pp-area-b") + line(x0, Y, x0 + w, Y, "pp-line");
    if (kept) s += curve(x0, x0 + w, P(kept), "pp-kept", 200);
    s += curve(x0, x0 + w, P(v), "pp-a", 200) + line(x0, mean, x0 + w, mean, "pp-c pp-thick");
    return s + line(x0 - 4, Y - 200 * k, x0, Y - 200 * k, "pp-line") + small(x0 - 6, Y - 200 * k + 5, "200 W", "end") + small(x0 - 6, Y + 5, "0", "end") + small(4, T + 5, "V and I") + small(4, 162, "power");
  },
  says(v) {
    const c = Math.cos(v.phi * DEG);
    if (v.phi === 0) return "Voltage and current keep step, so energy only ever flows into the device. The average is half of the peak power.";
    if (Math.abs(v.phi) === 90) return "A current flows all the time, and yet on average no energy is delivered: all of it comes back a quarter of a cycle later.";
    return `The power factor is ${c > 0.995 ? "just under 1" : say(c, "", 2)}. For part of each cycle voltage and current have opposite directions, and energy flows back to the source.`;
  },
  guesses: [
    { ask: "Let the current come 60° late, with the same peaks. How much of the average power is left?", from: { phi: 0, I_0: 4, V_0: 40 }, to: { phi: 60, I_0: 4, V_0: 40 }, tell: "Half: 40 W instead of 80 W. The wires still carry the same current." },
    { ask: "Now 90° late. Is any power left?", from: { phi: 60, I_0: 4, V_0: 40 }, to: { phi: 90, I_0: 4, V_0: 40 }, tell: "None on average. The areas above and below the line are equally large: all that goes in comes out again. This is what a coil without resistance does." },
    { ask: "The current comes 50° early instead of 50° late. Does the average turn negative?", from: { phi: 50, I_0: 4, V_0: 40 }, to: { phi: -50, I_0: 4, V_0: 40 }, tell: "No, it stays the same. Early or late, voltage and current are out of step for equally long." },
  ],
};

// ---------- a transformer ----------
export const stepped = ({ N_P, N_S, V_P = 0, I_P = 0 }: Values): { V: number; I: number } => ({ V: (V_P * N_S) / N_P, I: (I_P * N_P) / N_S });
function transformer(id: string, entry: string, title: string, volts: boolean, guesses: Guess[]): Live {
  const inn = volts ? "V_P" : "I_P", unit = volts ? "V" : "A", k = volts ? 1.9 : 9, res = (v: Values): number => (volts ? stepped(v).V : stepped(v).I);
  return {
    id, entries: [entry], title, w: 360, h: 236, unit, moves: false, keeps: true, beyond: [entry],
    caption: `Two windings on one iron core, with every turn drawn. The input, an alternating ${volts ? "voltage, is on the left" : "current, is on the left, and a resistor uses the output on the right"}. The dashed line is the magnetic flux, which runs through both windings. The transformer is ideal: no field gets out of the core, and no energy is lost. Below: ${volts ? "the two voltages" : "the two currents"} on one scale.`,
    controls: [
      { s: "N_S", name: "turns on the output side", unit: "", min: 4, max: 20, step: 1, start: volts ? 15 : 6, whole: true }, { s: "N_P", name: "turns on the input side", unit: "", min: 4, max: 20, step: 1, start: volts ? 6 : 15, whole: true },
      volts ? { s: inn, name: "input voltage", unit, min: 2, max: 24, step: 0.5, start: 12 } : { s: inn, name: "input current", unit, min: 1, max: 5, step: 0.1, start: 3 },
    ],
    finds: { [entry]: res },
    draw(v, _t, kept) {
      const L = 100, R = 260, top = 12, low = 156, t = 28;
      let s = `<rect x="${L}" y="${top}" width="${R - L}" height="${low - top}" class="pp-block"/><rect x="${L + t}" y="${top + t}" width="${R - L - 2 * t}" height="${low - top - 2 * t}" class="pp-nut"/><rect x="${L + 14}" y="${top + 14}" width="${R - L - 28}" height="${low - top - 28}" class="pp-c pp-dash"/>`;
      const wind = (x: number, many: number, side: number, c: string): string => { const h = many * 5.6, y = 84 - h / 2; return range(0, many - 1, many - 1).map((i) => line(x - 5, y + (i + 0.5) * 5.6 + 1.4, x + t + 5, y + (i + 0.5) * 5.6 - 1.4, c)).join("") + [1, -1].map((q) => line(side < 0 ? x - 5 : x + t + 5, 84 + q * (h / 2 - 3), side < 0 ? 58 : 304, 84 + q * 28, c)).join(""); };
      s += wind(L, v.N_P, -1, "pp-a") + wind(R - t, v.N_S, 1, "pp-b") + small(50, 88, "input", "end") + small(313, 88, "output") + small(L + t + 8, 78, `${v.N_P.toFixed(0)}`) + small(R - t - 8, 78, `${v.N_S.toFixed(0)}`, "end") + small(180, 98, "turns", "middle");
      if (!volts) s += line(304, 56, 304, 112, "pp-b") + box(298, 68, 12, 32);
      const x0 = 62, a = v[inn], b = res(v);
      s += small(8, 187, "input") + small(8, 211, "output") + line(x0, 172, x0, 218, "pp-line") + bar(x0, 182, a * k, "pp-a", 14) + bar(x0, 206, b * k, "pp-b", 14) + [volts ? 50 : 10, volts ? 100 : 20].map((q) => line(x0 + q * k, 216, x0 + q * k, 221, "pp-line") + small(x0 + q * k, 234, `${q} ${unit}`, "middle")).join("");
      return kept ? s + tick(x0 + res(kept) * k, 206) : s;
    },
    says(v) {
      const { V, I } = stepped(v), same = v.N_P === v.N_S;
      if (volts) return `Each turn has ${say(v.V_P / v.N_P, "V")}, on both sides, because the same flux runs through every turn. ${same ? "With equal turns the voltage stays the same." : V > v.V_P ? "The voltage goes up, but no power is gained: the output gives less current than the input takes." : "The voltage goes down, and the output can give more current than the input takes."}`;
      return `Current times turns is the same on both sides: ${say(v.I_P * v.N_P, "A")}. ${same ? "With equal turns the current stays the same." : I > v.I_P ? "The current goes up, but the voltage goes down by the same factor, so the power stays the same." : "The current goes down, but the voltage goes up by the same factor, so the power stays the same."}`;
    },
    guesses,
  };
}
const transV = transformer("transformer-volts", "transformer-voltage", "Wind your own transformer", true, [
  { ask: "Double the turns on the input side. Does the output voltage go up?", from: { N_P: 8, N_S: 12, V_P: 12 }, to: { N_P: 16, N_S: 12, V_P: 12 }, tell: "No, it falls to half. The same input voltage is now shared among twice as many turns, and every output turn gets only that smaller share." },
  { ask: "Double the turns on both sides. What happens to the output?", from: { N_P: 5, N_S: 10, V_P: 12 }, to: { N_P: 10, N_S: 20, V_P: 12 }, tell: "Nothing changes: 24 V both times. Only the ratio of the turns counts." },
]);
const transI = transformer("transformer-amps", "transformer-current", "Trade voltage for current", false, [
  { ask: "Put twice as many turns on the output side. Is the output current larger?", from: { N_P: 15, N_S: 5, I_P: 3 }, to: { N_P: 15, N_S: 10, I_P: 3 }, tell: "No, it is half as large. For a given input voltage, twice the turns give twice the output voltage. No more power can come out than goes in, so the current has to be halved." },
  { ask: "Swap the two windings. The current went up fourfold before. And now?", from: { N_P: 20, N_S: 5, I_P: 4 }, to: { N_P: 5, N_S: 20, I_P: 4 }, tell: "It goes down to a quarter. The same transformer works both ways round." },
]);

// ---------- a wave that dies out in metal ----------
/** Millimetres: frequency in kHz, permeability in T·m/A, conductivity in S/m. */
export const skin = ({ f, mu, sigma }: Values): number => 1e3 / Math.sqrt(Math.PI * f * 1e3 * mu * sigma);
const SKIN = { x: 48, s: 20, y: 90, up: 62 };
const skins: Live = {
  id: "skin", entries: ["skin-depth-good-conductor"], title: "How deep does it get into the metal?", w: 360, h: 206, unit: "mm", moves: true, keeps: true, beyond: ["skin-depth-good-conductor"],
  caption: "A wave enters a thick piece of metal from the left. Solid: its electric field inside the metal at one moment. Dashed: the largest value it reaches at each depth. The shade follows the dashed line, and the green line is the skin depth. Depths are to scale. Played much slower than real, in one rhythm for all frequencies.",
  controls: [
    { s: "f", name: "frequency", unit: "kHz", min: 0.2, max: 10, step: 0.1, start: 1 },
    { s: "sigma", name: "conductivity of the metal", unit: "S/m", min: 1e7, max: 6e7, step: 1e6, start: 3.7e7, marks: [["Aluminium", 3.7e7]] },
    { s: "mu", name: "magnetic permeability of the metal", unit: "T*m/A", min: MU0, max: 10 * MU0, step: MU0, start: MU0, marks: [["Free space", MU0]], more: true },
  ],
  still: 0,
  finds: { "skin-depth-good-conductor": skin },
  draw(v, t, kept) {
    const { x: X, s: k, y: Y, up } = SKIN, d = skin(v) * k, end = 352, env = (q: number): number => Math.exp(-q / d);
    let s = `<rect x="${X}" y="14" width="${end - X}" height="152" class="pp-nut"/>`;
    for (let q = 0; q < end - X; q += 4) { const o = env(q + 2) * 0.5; if (o > 0.004) s += `<rect x="${X + q}" y="14" width="4" height="152" class="pp-dense" fill-opacity="${o.toFixed(3)}"/>`; }
    s += line(4, Y, end, Y, "pp-thin") + line(X, 14, X, 166, "pp-ground") + small(26, 34, "air", "middle") + small(end - 6, 32, "metal", "end") + arrow(8, Y, 38, Y, "pp-a", 9);
    if (kept) { const e = skin(kept) * k; s += curve(X, end, (x) => Y - up * Math.exp(-(x - X) / e), "pp-kept", 200) + curve(X, end, (x) => Y + up * Math.exp(-(x - X) / e), "pp-kept", 200); }
    s += curve(X, end, (x) => Y - up * env(x - X), "pp-thin pp-dash", 300) + curve(X, end, (x) => Y + up * env(x - X), "pp-thin pp-dash", 300) + curve(X, end, (x) => Y - up * env(x - X) * Math.cos((x - X) / d - 2.5 * t), "pp-a", 300);
    s += line(X, 176, X + d, 176, "pp-c pp-thick") + line(X + d, 14, X + d, 182, "pp-c pp-dash") + small(Math.min(X + d + 7, 270), 181, "skin depth");
    return s + [0, 5, 10, 15].map((q) => line(X + q * k, 187, X + q * k, 192, "pp-line") + small(X + q * k, 205, `${q}${q > 14 ? " mm" : ""}`, q > 14 ? "end" : "middle")).join("");
  },
  says(v) {
    const d = skin(v);
    return `At the skin depth 37% of the field is left, and at three times that depth, ${say(3 * d, "mm")}, only 5%. An electric current of this frequency keeps to such a thin layer as well.`;
  },
  guesses: [
    { ask: "Take a metal that conducts four times better. Does the wave get deeper into it?", from: { f: 1, sigma: 1e7, mu: MU0 }, to: { f: 1, sigma: 4e7, mu: MU0 }, tell: "No, only half as deep. A better conductor lets the field drive stronger currents, and these cancel the wave sooner." },
    { ask: "Raise the frequency 25 times. How much thinner is the layer that it reaches?", from: { f: 0.4, sigma: 3.7e7, mu: MU0 }, to: { f: 10, sigma: 3.7e7, mu: MU0 }, tell: "Five times thinner. The depth goes with one over the square root of the frequency." },
  ],
};

// ---------- where an antenna sends ----------
/** Field in mV/m at a distance in km, for a very short wire (β in rad/m, length in m) and for one half a wavelength long. */
export const shortField = ({ eta, I, beta, l, theta, r }: Values): number => (eta * I * beta * l * Math.sin(theta * DEG)) / (4 * Math.PI * r);
export const halfField = ({ eta, I_0, theta, r }: Values): number => (eta * I_0 * Math.cos((Math.PI / 2) * Math.cos(theta * DEG))) / (TAU * Math.sin(theta * DEG) * r);
const ANT = { x: 180, y: 122, s: 22 };
function antenna(id: string, entry: string, title: string, f: (v: Values) => number, edge: number, caption: string, own: Control[], says: Live["says"], guesses: Guess[]): Live {
  return {
    id, entries: [entry], title, w: 360, h: 244, unit: "mV/m", moves: false, keeps: true,
    caption: `${caption} It stands upright in the middle, drawn far too large. On each blue line the field has the strength written on it. The same map holds all the way round the wire. The brown arrow is the field where you stand, longer for a stronger field. It swings to and fro at right angles to the line from the wire to you. Nothing else is near, and the ground is left out.`,
    controls: [
      { s: "theta", name: "angle between the wire and the direction to you", unit: "deg", min: edge, max: 180 - edge, step: 1, start: 60 }, { s: "r", name: "distance", unit: "km", min: 2, max: 5, step: 0.1, start: 4 },
      ...own, { ...only("eta", "wave impedance of free space", "ohm", 376.7), step: 0.1 },
    ],
    finds: { [entry]: f },
    draw(v, _t, kept) {
      const { x: X, y: Y, s: k } = ANT, at = (z: Values): P => [X + z.r * k * Math.sin(z.theta * DEG), Y - z.r * k * Math.cos(z.theta * DEG)], [px, py] = at(v), E = f(v);
      const lobe = (z: Values, level: number, c: string): string => [1, -1].map((side) => path(range(1, 179, 89).map((a): P => { const d = (f({ ...z, theta: a, r: 1 }) / level) * k; return [X + side * d * Math.sin(a * DEG), Y - d * Math.cos(a * DEG)]; }), c)).join("");
      let map = "", names = "";
      for (const q of [0.5, 1, 2, 5, 10, 20]) { const d = (f({ ...v, theta: 90, r: 1 }) / q) * k; if (d < 30 || d > 172) continue; map += lobe(v, q, "pp-front"); if (kept) map += lobe(kept, q, "pp-kept pp-faint"); names += small(X - d + (d > 160 ? 5 : 0), Y + 5, String(q), d > 160 ? "start" : "middle"); } // only lines with room for their number
      let s = clip("map", 0, 0, 360, 244, map) + dot(X, Y, 15, "pp-nut") + line(X, Y - 11, X, Y - 2, "pp-ground") + line(X, Y + 2, X, Y + 11, "pp-ground") + names;
      if (kept) { const [a, b] = at(kept); s += dot(a, b, 6, "pp-kept"); }
      const L = 14 + E * 3, ux = Math.cos(v.theta * DEG), uy = Math.sin(v.theta * DEG), a = v.theta * DEG;
      s += line(X, Y, px, py, "pp-line") + (a > 0.3 ? path(range(0, a, 24).map((q): P => [X + 30 * Math.sin(q), Y - 30 * Math.cos(q)]), "pp-line") + text(X + 42 * Math.sin(a / 2), Y - 42 * Math.cos(a / 2) + 5, sym("θ"), "middle", "pp-on") : "");
      if (E > 0.05) s += arrow(px, py, px + ux * L, py + uy * L, "pp-b pp-thick", Math.min(9, L * 0.6)) + arrow(px, py, px - ux * L, py - uy * L, "pp-b pp-thick", Math.min(9, L * 0.6));
      return s + ruler(290, 234, 2 * k, "2 km") + small(8, 238, "lines: mV/m");
    },
    says,
    handle: { at: (v) => [ANT.x + v.r * ANT.s * Math.sin(v.theta * DEG), ANT.y - v.r * ANT.s * Math.cos(v.theta * DEG)], drag: (x, y, v) => ({ ...v, r: Math.hypot(x - ANT.x, y - ANT.y) / ANT.s, theta: Math.atan2(Math.max(0, x - ANT.x), ANT.y - y) / DEG }) },
    guesses,
  };
}
const where = (f: (v: Values) => number) => (v: Values): string => {
  const c = f(v) / f({ ...v, theta: 90 });
  if (v.theta === 90) return "You are straight out from the side of the wire, where the antenna sends the strongest field.";
  return c < 0.03 ? "In line with the wire there is almost no field. The antenna sends next to nothing out of its ends." : `Here the field is ${pc(c, 2)} of what it is at the same distance straight out from the side of the wire.`;
};
const shortWire = antenna("short-antenna", "hertzian-dipole-field", "Walk round an antenna", shortField, 0, "A wire much shorter than the wavelength, with a current that swings to and fro.", [
  { s: "I", name: "largest current in the wire", unit: "A", min: 1, max: 5, step: 0.1, start: 3 }, { s: "l", name: "length of the wire", unit: "m", min: 1, max: 5, step: 0.1, start: 3, more: true }, { s: "beta", name: "wave number, 2π divided by the wavelength", unit: "rad/m", min: 0.04, max: 0.06, step: 0.001, start: 0.05, more: true },
], where(shortField), [
  { ask: "Stand straight above the wire, where its end points. Is the field strongest there?", from: { theta: 90, r: 4, I: 3, l: 3, beta: 0.05, eta: 376.7 }, to: { theta: 0, r: 4, I: 3, l: 3, beta: 0.05, eta: 376.7 }, tell: "No, there is none at all. The antenna sends most to its sides and nothing out of its ends." },
  { ask: "Walk out to twice the distance. Is a quarter of the field left?", from: { theta: 90, r: 2.5, I: 4, l: 3, beta: 0.05, eta: 376.7 }, to: { theta: 90, r: 5, I: 4, l: 3, beta: 0.05, eta: 376.7 }, tell: "No, half of it. The power that arrives on each square metre falls to a quarter, but the power goes with the square of the field." },
  { ask: "Make the wavelength one and a half times as long, and the wire as well. Does the field change?", from: { theta: 90, r: 4, I: 3, l: 2, beta: 0.06, eta: 376.7 }, to: { theta: 90, r: 4, I: 3, l: 3, beta: 0.04, eta: 376.7 }, tell: "No. Only the length of the wire compared with the wavelength counts: β times l is the same as before." },
]);
const halfWire = antenna("half-antenna", "half-wave-dipole-field", "An antenna half a wave long", halfField, 1, "A straight wire, half a wavelength long and fed in the middle. All distances are many wavelengths.", [{ s: "I_0", name: "largest current, in the middle of the wire", unit: "A", min: 0.1, max: 0.6, step: 0.01, start: 0.3 }], where(halfField), [
  { ask: "Walk round from the side of the wire to 30° from its end, at the same distance. Is a third of the field left?", from: { theta: 90, r: 4, I_0: 0.4, eta: 376.7 }, to: { theta: 30, r: 4, I_0: 0.4, eta: 376.7 }, tell: "More: 42%. Near the side the field hardly changes with the angle. Further round it falls steadily, to nothing at the end." },
  { ask: "Double the current. How far must you step back to find the same field?", from: { theta: 90, r: 2.5, I_0: 0.25, eta: 376.7 }, to: { theta: 90, r: 5, I_0: 0.5, eta: 376.7 }, tell: "Twice as far. Every line on the map moves out to twice its distance." },
]);

// ---------- a pulse at the end of a cable ----------
export const echo = ({ Z_L, Z_0 }: Values): number => (Z_L - Z_0) / (Z_L + Z_0);
const CAB = { y: 118, up: 44, end: 290, fast: 110, wide: 17 };
const cable: Live = {
  id: "cable-echo", entries: ["voltage-reflection-coefficient"], title: "Send a pulse down a cable", w: 360, h: 226, moves: true, keeps: true,
  caption: "A short voltage pulse runs along a cable without loss to the device at its end (box), which behaves like a plain resistor. The curve is the voltage at each place; the dashed level is the height of the pulse that arrives. Bottom: how the power of the pulse is shared out. Slower than real.",
  controls: [{ s: "Z_L", name: "impedance of the device at the end", unit: "ohm", min: 0, max: 200, step: 1, start: 150 }, { s: "Z_0", name: "impedance of the cable", unit: "ohm", min: 25, max: 100, step: 1, start: 50 }],
  still: 3.9,
  finds: { "voltage-reflection-coefficient": echo },
  draw(v, t, kept) {
    const { y: Y, up, end, fast, wide } = CAB, now = (t % 4.4) * fast - 30, G = echo(v), bump = (x: number, c: number): number => Math.exp(-(((x - c) / wide) ** 2)), volt = (g: number) => (x: number): number => Y - up * (bump(x, now) + g * bump(x, 2 * end - now));
    let s = line(0, Y, end, Y, "pp-thin") + line(0, Y - up, end, Y - up, "pp-thin pp-dash") + box(end, Y - 26, 34, 52) + text(end + 17, Y + 5, sym("Z", "L")) + text(8, Y + 22, sym("Z", "0"), "start", "pp-on");
    if (kept) s += curve(0, end, volt(echo(kept)), "pp-kept", 240);
    s += curve(0, end, volt(G), "pp-a pp-thick", 260);
    if (now > end + 30 && Math.abs(G) > 0.03) { const x = 2 * end - now; if (x > 45) s += arrow(x + 12, Y - G * up + (G > 0 ? -12 : 14), x - 12, Y - G * up + (G > 0 ? -12 : 14), "pp-line", 8); }
    else if (now < end - 40 && now > 20) s += arrow(now - 12, Y - up - 12, now + 12, Y - up - 12, "pp-line", 8);
    const x0 = 78, w = 196, p = G * G;
    s += small(70, 201, "sent back", "end") + `<rect x="${x0}" y="190" width="${n(p * w)}" height="14" class="pp-b pp-full"/><rect x="${n(x0 + p * w)}" y="190" width="${n((1 - p) * w)}" height="14" class="pp-area"/><rect x="${x0}" y="190" width="${w}" height="14" class="pp-frame"/>` + small(x0 + w + 8, 201, "taken up") + small(x0 + w / 2, 222, "share of the power", "middle");
    return s;
  },
  says(v) {
    const G = echo(v), p = pc(G * G, 2);
    if (G === 0) return "The device matches the cable: nothing comes back, and it takes up all the power.";
    if (v.Z_L === 0) return "The end is short-circuited. The voltage there must be zero, so the whole pulse comes back upside down.";
    return `The pulse comes back ${G > 0 ? "the right way up, because the device has more impedance than the cable" : "upside down, because the device has less impedance than the cable"}. It carries ${p} of the power back with it.`;
  },
  guesses: [
    { ask: "A device of 150 Ω on a cable of 50 Ω sends an echo. Would 0 Ω send none?", from: { Z_L: 150, Z_0: 50 }, to: { Z_L: 0, Z_0: 50 }, tell: "It sends back everything, upside down. Only a device with the same impedance as the cable sends no echo." },
    { ask: "Set the device to 50 Ω, like the cable. What comes back?", from: { Z_L: 150, Z_0: 50 }, to: { Z_L: 50, Z_0: 50 }, tell: "Nothing. To the pulse, the device looks like more cable." },
    { ask: "Compare a device with half the impedance of the cable and one with twice. Which sends the stronger echo?", from: { Z_L: 40, Z_0: 80 }, to: { Z_L: 160, Z_0: 80 }, tell: "Both send back a third of the voltage. Only the direction differs: upside down for half, the right way up for twice." },
  ],
};

// ---------- a wave and its echo ----------
export const swr = ({ Gamma }: Values): number => (1 + Gamma) / (1 - Gamma);
const standing2: Live = {
  id: "cable-ripple", entries: ["standing-wave-ratio"], title: "Mix a wave with its echo", w: 360, h: 206, moves: true, keeps: true,
  caption: "The voltage along a cable without loss while a steady wave runs to the right and part of it comes back from the end. The shaded band shows how far the voltage swings at each place. Drawn for an end with more impedance than the cable; otherwise the pattern is shifted. Slower than real.",
  controls: [{ s: "Gamma", name: "size of the echo, as a share of the wave", unit: "", min: 0, max: 0.9, step: 0.01, start: 0.4 }],
  still: 0,
  finds: { "standing-wave-ratio": swr },
  draw(v, t, kept) {
    const end = 330, y = 100, A = 42, k = TAU / 150, w = TAU / 1.6, top = (G: number) => (x: number): number => A * Math.sqrt(1 + G * G + 2 * G * Math.cos(2 * k * (end - x))), G = v.Gamma, xs = range(30, end, 200);
    let s = area([...xs.map((x): P => [x, y - top(G)(x)]), ...[...xs].reverse().map((x): P => [x, y + top(G)(x)])]) + line(30, y, end, y, "pp-thin") + box(end, y - 24, 18, 48);
    if (kept) s += curve(30, end, (x) => y - top(kept.Gamma)(x), "pp-kept", 200) + curve(30, end, (x) => y + top(kept.Gamma)(x), "pp-kept", 200);
    s += curve(30, end, (x) => y - A * (Math.cos(w * t + k * (end - x)) + G * Math.cos(w * t - k * (end - x))), "pp-a", 240);
    const big = end - 150, less = end - 112.5, a = A * (1 + G), b = A * (1 - G);
    s += line(big, y - a, big, y + a, "pp-b pp-thick") + line(less, y - b, less, y + b, "pp-c pp-thick") + small(big, 198, "largest", "middle") + small(less + 6, 198, "smallest");
    return s + line(big, y + a + 3, big, 186, "pp-thin pp-dots") + line(less, y + b + 3, less + 14, 186, "pp-thin pp-dots");
  },
  says(v) {
    if (v.Gamma === 0) return "There is no echo. The voltage swings equally far everywhere, so the ratio is 1.";
    if (v.Gamma < 0.0051) return "The echo is so weak that the voltage swings almost equally far everywhere, and the ratio is just over 1.";
    return `Where wave and echo arrive in step, the swing is ${say(1 + v.Gamma, "", 3)} times that of the wave alone. A quarter of a wavelength further on they work against each other, and ${say(1 - v.Gamma, "", 3)} times is left.`;
  },
  guesses: [
    { ask: "Let half of the voltage come back. Is the largest swing twice the smallest?", from: { Gamma: 0 }, to: { Gamma: 0.5 }, tell: "It is three times the smallest: 1.5 against 0.5. The echo adds in one place and takes away in another." },
    { ask: "Raise the echo from 0.8 to 0.9. Is that a small change?", from: { Gamma: 0.8 }, to: { Gamma: 0.9 }, tell: "Not for the ratio: it goes from 9 to 19. The largest swing hardly grows, but the smallest one is cut in half." },
  ],
};

// ---------- crests and signal in a pipe ----------
/** Speeds as shares of the speed of light: of the crests and of the signal. */
export const inPipe = ({ v_pu, f_mn, f }: Values): { crest: number; signal: number } => { const q = Math.sqrt(1 - (f_mn / f) ** 2); return { crest: v_pu / q, signal: v_pu * q }; };
const PIPE = { cm: 9, c: 90, y: 74, half: 46, wide: 52 };
const pipe: Live = {
  id: "pipe-race", entries: ["waveguide-phase-velocity", "waveguide-group-velocity"], title: "Crests that outrun their signal", w: 360, h: 240, unit: "c", moves: true, keeps: true,
  caption: "A short burst of waves in a metal pipe, seen from the side. The green dot rides on the middle of the burst, which is the signal. The brown dot rides on a crest until it runs out of the front, then takes a new one. Below: how far each gets while light in empty space covers the distance marked “light”. The waves are to scale: the frame is 40 cm long. Played 3000 million times slower than real. That a real burst also spreads out is not shown.",
  controls: [
    { s: "f", name: "frequency of the wave", unit: "GHz", min: 8.5, max: 16, step: 0.1, start: 10 }, { s: "f_mn", name: "cutoff frequency of the pipe", unit: "GHz", min: 4, max: 8, step: 0.1, start: 7 },
    { s: "v_pu", name: "speed in the same material without walls", unit: "c", min: 0.5, max: 1, step: 0.01, start: 1, more: true },
  ],
  still: 1.3,
  finds: { "waveguide-phase-velocity": (v) => inPipe(v).crest, "waveguide-group-velocity": (v) => inPipe(v).signal },
  draw(v, t, kept) {
    const { cm, c, y, half, wide } = PIPE, { crest, signal } = inPipe(v), long = ((crest * C0 * 100) / (v.f * 1e9)) * cm, vg = signal * c, vp = crest * c, now = t % Math.min(12, 330 / vg), mid = 30 + vg * now, gap = long * Math.ceil((2 * wide) / long), ride = ((((vp - vg) * now + wide) % gap) + gap) % gap - wide;
    const E = (x: number): number => 36 * Math.exp(-(((x - mid) / wide) ** 2)) * Math.cos((TAU * (x - 30 - vp * now)) / long);
    let s = line(0, y - half, 360, y - half, "pp-ground") + line(0, y + half, 360, y + half, "pp-ground") + clip("pipe", 0, y - half, 360, 2 * half, curve(0, 360, (x) => y - 36 * Math.exp(-(((x - mid) / wide) ** 2)), "pp-thin pp-dash", 120) + curve(0, 360, (x) => y - E(x), "pp-a", 400));
    if (mid < 354) s += dot(mid, y, 6, "pp-c pp-full");
    const bx = mid + ride; if (bx > 4 && bx < 356) s += dot(bx, y - E(bx), 5, "pp-b pp-full");
    const x0 = 62, k = 90;
    [["light", 1, "pp-line"], ["signal", signal, "pp-c"], ["crests", crest, "pp-b"]].forEach(([name, q, cls], i) => { s += small(8, 153 + i * 26, String(name)) + bar(x0, 148 + i * 26, Number(q) * k, String(cls)); });
    s += line(x0 + k, 136, x0 + k, 212, "pp-thin pp-dash");
    if (kept) { const q = inPipe(kept); s += tick(x0 + q.signal * k, 174) + tick(x0 + q.crest * k, 200); }
    return s + ruler(8, 234, 10 * cm, "10 cm in the pipe");
  },
  says(v) {
    const { crest, signal } = inPipe(v);
    return `The crests run at ${say(crest, "c")}${Math.abs(crest - 1) < 0.005 ? ", about as fast as light in empty space," : crest > 1 ? ", faster than light in empty space," : ""} and the signal at ${say(signal, "c")}. ${crest >= 1.005 ? "Nothing is sent faster than light: each crest fades at the front of the burst, and only the burst carries a message." : "The signal is always the slower of the two."}`;
  },
  guesses: [
    { ask: "Lower the frequency until it is close to the cutoff. Does the signal keep up with the crests?", from: { f: 14, f_mn: 8, v_pu: 1 }, to: { f: 8.5, f_mn: 8, v_pu: 1 }, tell: "No. The crests race off at almost 3 times the speed of light, while the signal falls to about a third of it. Below the cutoff no wave would run along the pipe at all." },
    { ask: "Take a pipe with a lower cutoff, at the same frequency. Do crests and signal come closer?", from: { f: 10, f_mn: 7, v_pu: 1 }, to: { f: 10, f_mn: 4, v_pu: 1 }, tell: "Yes, both come close to the speed of light, the crests from above and the signal from below. The walls then hardly matter." },
  ],
};

// ---------- charges that circle and drift ----------
const GYRO = { u: 1, own: 15e3, slow: 2e6, mm: 10 }; // hydrogen ions, their speed round the circle in m/s, drawing units for a millimetre
export const drifted = ({ E, B }: Values): number => E / B; // km/s, from V/m and mT
export const pushed = ({ F, q, B }: Values): number => (F * 1e-18) / (q * B * 1e-3) / 1e3; // km/s, from aN, C and mT
function drifting(id: string, entry: string, title: string, electric: boolean, says: Live["says"], guesses: Guess[]): Live {
  const speed = electric ? drifted : pushed;
  return {
    id, entries: [entry], title, w: 360, h: 236, unit: "km/s", moves: true, keeps: true, ...(electric ? { beyond: [entry] } : {}),
    caption: `A positive and a negative ion, each with the mass of a hydrogen atom, in a magnetic field that points out of the page. ${electric ? "An electric field points up the page." : "The same steady force pulls both up the page (green arrows)."} Each circles at 15 km/s, and its circle is carried along. Paths are to scale; played 2 million times slower than real. Below: the drift velocity.`,
    controls: [
      electric ? { s: "E", name: "electric field", unit: "V/m", min: 200, max: 1000, step: 10, start: 500 } : { s: "F", name: "steady force", unit: "aN", min: 32, max: 160, step: 1, start: 80 },
      { s: "B", name: "magnetic field", unit: "mT", min: 50, max: 200, step: 1, start: 80 }, ...(electric ? [] : [{ ...ION[1], name: "size of the charge of each ion" }]),
    ],
    still: 2.2,
    finds: { [entry]: speed },
    draw(v, t, kept) {
      const q = v.q ?? QE, k = GYRO.mm * 1000, w = (q * v.B * 1e-3) / U / GYRO.slow, R = (GYRO.own / GYRO.slow / w) * k, d = ((speed(v) * 1e3) / GYRO.slow) * k, now = t % Math.min(12, 280 / d / (electric ? 1 : 2) + 0.6);
      let s = field(4, 4, 352, 176, 46 * Math.sqrt(50 / v.B), (x, y) => out(x, y, 3.5), [288, 152, 356, 182], ...(electric ? [[0, 64, 32, 146]] : []));
      for (const [sign, y, c] of [[1, 60, "pp-a"], [-1, 138, "pp-b"]] as [number, number, string][]) {
        const go = electric ? 1 : sign, at = (u: number): P => [(electric ? 40 : 180) + go * d * u + R * Math.sin(w * u), y - sign * R * Math.cos(w * u)];
        const [x, z] = at(now);
        s += clip(`row${sign}`, 0, 0, 360, 184, path(range(0, now, Math.max(2, Math.ceil(now * w * 6))).map(at), c)) + (electric ? "" : vector(x, z - 8, 0, -v.F * 0.12, "pp-c pp-thick")) + dot(x, z, 8, sign > 0 ? "pp-block" : "pp-glass") + dot(x, z, 8, "pp-frame") + line(x - 4, z, x + 4, z, "pp-line") + (sign > 0 ? line(x, z - 4, x, z + 4, "pp-line") : "");
      }
      if (electric) s += arrow(16, 116, 16, 74, "pp-line", 9) + text(16, 134, sym("E"), "middle", "pp-on");
      s += ruler(300, 178, 5 * GYRO.mm, "5 mm");
      const x0 = electric ? 58 : 180, b = 6; // the drift, as arrows on one scale
      s += small(8, 213, "drift") + vector(x0, 200, d ? speed(v) * b : 0, 0, "pp-a pp-thick") + vector(x0, 218, (electric ? 1 : -1) * speed(v) * b, 0, "pp-b pp-thick") + line(x0, 192, x0, 226, "pp-line") + small(x0 - 5, 204, "+", "end") + small(electric ? x0 - 5 : x0 + 5, 223, "−", electric ? "end" : "start");
      return kept ? s + tick(x0 + speed(kept) * b, 209, 14) : s;
    },
    says, guesses,
  };
}
const exb = drifting("field-drift", "exb-drift", "Let two charges drift in crossed fields", true, (v) =>
  `Both ions drift the same way at ${say(drifted(v), "km/s")}, across both fields. The electric field speeds up the positive ion on its way up the page and slows it on its way down, so it covers more ground at the top of each turn than at the bottom.`, [
  { ask: "Double the electric field. Do the ions move up the page now?", from: { E: 400, B: 100 }, to: { E: 800, B: 100 }, tell: "No, they still drift sideways, twice as fast. The magnetic field turns every push across it into a drift to the side." },
  { ask: "Double both fields. What happens to the drift?", from: { E: 400, B: 80 }, to: { E: 800, B: 160 }, tell: "It stays the same, because only the ratio of the two counts. The circles are half as wide and are run through in half the time." },
]);
const forced = drifting("force-drift", "force-drift", "Push two charges with the same force", false, (v) =>
  `The same push sends the two ions opposite ways, each at ${say(pushed(v), "km/s")}, and neither gets any further up. Charges of opposite sign that drift apart like this make an electric current.`, [
  { ask: "Give both ions twice the charge. Do they drift faster?", from: { F: 80, B: 80, q: 1.6e-19 }, to: { F: 80, B: 80, q: 3.2e-19 }, tell: "No, half as fast. The magnetic force is now twice as strong and turns the ions back sooner, while the push is the same as before." },
  { ask: "Make the magnetic field stronger. Does it carry the ions along faster?", from: { F: 100, B: 60, q: 1.6e-19 }, to: { F: 100, B: 120, q: 1.6e-19 }, tell: "No, twice the field means half the drift. A strong field holds the ions in small circles, which hardly move." },
]);

export const MAGNET = [halfTurn, twoTurns, wire, loopHill, hallCurrent, hallDrift, selector, sorter, wireRing, twoWires, loopAxis, loopCentre, coil, rodEmf, rodPower, magnet, genNow, genPeak, lc, tuned, lossyRing, capAC, coilAC, triangle, acPower, transV, transI, skins, shortWire, halfWire, cable, standing2, pipe, exb, forced];
