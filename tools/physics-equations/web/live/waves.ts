// Adjustable drawings of oscillations, waves and sound.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

// ---------- shared parts ----------
/** A share in percent. It never reads 0% or 100% when it is only close to that. */
export const pc = (x: number, sig = 2): string => (x > 0 && x < 0.001 ? "less than 0.1%" : x < 1 && x > 0.9995 ? "more than 99.9%" : `${say(x * 100, "", x > 0.99 && x < 1 ? 3 : sig)}%`);
/** How many times: with as many figures as it takes to tell it from 1. */
export const times = (x: number): string => say(x, "", Math.max(3, 1 + Math.ceil(-Math.log10(Math.abs(x - 1) || 1))));
/** A spring between two points on one level, drawn with thicker wire when it is stiffer. */
const wire = (x1: number, x2: number, y: number, thick: number, turns = 10, r = 9): string => `<g style="stroke-width:${n(thick)}">${path([[x1, y], [x1 + 6, y], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): P => [x1 + 6 + ((x2 - x1 - 12) * i) / (turns * 2), y + (i % 2 ? r : -r)]), [x2 - 6, y], [x2, y]], "pp-line").replace("/>", ` style="stroke-width:${n(thick)}"/>`)}</g>`;
/** Full swings as hops along a line of time of `long` seconds, k drawing units a second. */
const hops = (id: string, x: number, y: number, k: number, T: number, long: number, cls: string): string =>
  clip(id, x - 3, y - 22, long * k + 3, 26, `<path d="M${n(x)} ${n(y)}${range(1, Math.ceil(long / T), Math.max(1, Math.ceil(long / T) - 1)).map((i) => `A${n((T * k) / 2)} 15 0 0 1 ${n(x + i * T * k)} ${n(y)}`).join("")}" class="${cls}"/>`);
/** A line of time with a mark at each of some seconds. */
const clock = (x: number, y: number, k: number, marks: number[], unit = " s"): string => line(x, y, x + k * marks.at(-1)!, y, "pp-line") + marks.map((m, i) => line(x + m * k, y, x + m * k, y + 5, "pp-line") + text(x + m * k, y + 19, n(m) + (i === marks.length - 1 ? unit : ""), i === marks.length - 1 ? "end" : "middle", "pp-small")).join("");

// ---------- a mass on a spring ----------
export const springT = ({ m, k }: Values): number => TAU * Math.sqrt(m / k);
const spring: Live = {
  id: "spring", entries: ["spring-period", "spring-frequency", "spring-angular-frequency"], title: "Load the spring", w: 360, h: 226, moves: true, keeps: true,
  caption: "A block slides on a spring without friction, let go 5 cm from its rest position. Played at true speed. Below: its position against time, always on the same axes. The block is a cube, so eight times the mass looks twice as wide. A stiffer spring is drawn with thicker wire.",
  controls: [
    { s: "m", name: "mass of the block", unit: "kg", min: 0.5, max: 8, step: 0.1, start: 1.5 },
    { s: "k", name: "stiffness of the spring", unit: "N/m", min: 10, max: 100, step: 1, start: 30 },
  ],
  still: 0.25,
  finds: { "spring-period": springT, "spring-frequency": (v) => 1 / springT(v), "spring-angular-frequency": (v) => TAU / springT(v) },
  draw(v, t, kept) {
    const T = springT(v), x0 = 200, A = 50, g = 74, w = 11 * Math.cbrt(v.m), x = x0 + A * Math.cos((TAU * t) / T), k = 52, gx = 34, gy = 152;
    let s = line(16, 18, 16, g, "pp-ground") + line(16, g, 344, g, "pp-ground") + line(x0, 12, x0, g + 8, "pp-thin pp-dash") + wire(16, x - w, g - w, 1 + v.k / 40, 10, 8) + box(x - w, g - 2 * w, 2 * w, 2 * w - 1);
    s += text(x0, g + 22, "rest position", "middle", "pp-small");
    const at = (q: Values) => (X: number): number => gy - 26 * Math.cos((TAU * (X - gx)) / k / springT(q)), end = gx + 6 * k;
    s += axes(gx, gy, 6 * k + 12, 42, "", "") + line(gx, gy, gx, gy + 32, "pp-thin") + text(gx - 8, gy + 5, "0", "end", "pp-small") + text(gx - 8, gy - 22, "5", "end", "pp-small") + text(gx - 8, gy + 31, "−5", "end", "pp-small") + text(4, gy - 42, "cm", "start", "pp-small");
    for (const q of range(1, 6, 5)) s += line(gx + q * k, gy, gx + q * k, gy + 5, "pp-line") + text(gx + q * k, gy + 46, n(q) + (q === 6 ? " s" : ""), "middle", "pp-small");
    if (kept) s += curve(gx, end, at(kept), "pp-thin pp-kept", 300);
    s += curve(gx, end, at(v), "pp-a", 300);
    const e = gx + T * k, now = gx + (t % 6) * k;
    s += line(gx, gy - 38, e, gy - 38, "pp-c") + line(e, gy - 43, e, gy - 26, "pp-c") + line(gx, gy - 43, gx, gy - 33, "pp-c") + (T > 2.6 ? text((gx + e) / 2, gy - 44, "one full swing", "middle", "pp-small pp-on") : text(e + 8, gy - 34, "one full swing", "start", "pp-small pp-on"));
    return s + dot(now, at(v)(now), 5, "pp-a pp-full");
  },
  says(v) {
    const T = springT(v);
    return `In one minute it makes ${say(60 / T, "", 3)} full swings. How far you pull it does not come into the formula: a wider swing is faster, and takes just as long.`;
  },
  guesses: [
    { ask: "Make the block four times as heavy. Does each swing take four times as long?", from: { m: 1.5, k: 30 }, to: { m: 6, k: 30 }, tell: "No, only twice as long. The mass stands under a square root: √4 = 2." },
    { ask: "Take a spring three times as stiff. Is the block three times as quick?", from: { m: 1.5, k: 30 }, to: { m: 1.5, k: 90 }, tell: "No, it makes 1.73 times as many swings, which is √3. The pull is three times as strong everywhere, but the time for a swing goes only with the square root." },
    { ask: "Double both: the mass and the stiffness. Quicker or slower?", from: { m: 2, k: 40 }, to: { m: 4, k: 80 }, tell: "Neither. Twice the pull has twice the mass to move, so only the ratio m/k counts." },
  ],
};

// ---------- a pendulum ----------
export const bobT = ({ L, g }: Values): number => TAU * Math.sqrt(L / g);
const PM = 90, HOP = 19.5; // drawing units for a metre of string, and for a second
const tenSeconds = (id: string, x: number, y: number, T: number, t: number, was?: number): string => {
  let s = text(x, y - 38, "full swings in 10 seconds", "start", "pp-small") + hops(id, x, y, HOP, T, 10, "pp-a") + clock(x, y + 4, HOP, [0, 5, 10]);
  if (was) s += hops(`${id}-was`, x, y + 62, HOP, was, 10, "pp-thin pp-kept") + text(x, y + 82, "dotted: before", "start", "pp-small");
  const u = t % 10, part = (u / T) % 1;
  return s + dot(x + u * HOP, y - 15 * Math.sqrt(Math.max(0, 1 - (2 * part - 1) ** 2)), 4.5, "pp-b pp-full");
};
const GS: [string, number][] = [["Moon", 1.62], ["Earth", 9.8]];
const pendulum: Live = {
  id: "pendulum", entries: ["simple-pendulum-period", "simple-pendulum-angular-frequency"], title: "Change the string, change the planet", w: 360, h: 226, moves: true, keeps: true,
  caption: "Left: a small heavy bob on a light string, drawn to scale, swinging 12° to each side at true speed, without air. Right: each hop is one full swing, across and back. The formula holds for small swings, below about 15°.",
  controls: [
    { s: "L", name: "length of the string", unit: "m", min: 0.2, max: 2, step: 0.01, start: 0.5 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 25, step: 0.1, start: 9.8, marks: GS },
  ],
  still: 0,
  finds: { "simple-pendulum-period": bobT, "simple-pendulum-angular-frequency": (v) => TAU / bobT(v) },
  draw(v, t, kept) {
    const x0 = 84, y0 = 20, T = bobT(v), a = 12 * DEG * Math.cos((TAU * t) / T), at = (L: number, q: number): P => [x0 + L * PM * Math.sin(q), y0 + L * PM * Math.cos(q)];
    let s = line(40, y0, 128, y0, "pp-ground") + line(x0, y0, x0, y0 + v.L * PM, "pp-thin pp-dash");
    s += line(18, y0, 18, y0 + 2 * PM, "pp-line") + [0, 1, 2].map((m) => line(14, y0 + m * PM, 22, y0 + m * PM, "pp-line") + (m ? text(26, y0 + m * PM + (m === 2 ? 3 : 5), `${m} m`, "start", "pp-small") : "")).join("");
    if (kept) s += line(x0, y0, ...at(kept.L, a), "pp-thin pp-kept") + dot(...at(kept.L, a), 8, "pp-thin pp-kept");
    s += line(x0, y0, ...at(v.L, a), "pp-line") + dot(...at(v.L, a), 8, "pp-a pp-full");
    return s + tenSeconds("hops", 150, 92, T, t, kept && bobT(kept));
  },
  says(v) {
    const T = bobT(v);
    return `In one minute it makes ${say(60 / T, "", 3)} full swings. The mass of the bob is not in the formula: a heavier one is pulled harder, but is also harder to move.`;
  },
  handle: { at: (v) => [84, 20 + v.L * PM], drag: (_x, y, v) => ({ ...v, L: (y - 20) / PM }) },
  guesses: [
    { ask: "You want each swing to take twice as long. Is a string twice as long enough?", from: { L: 0.4, g: 9.8 }, to: { L: 0.8, g: 9.8 }, tell: "No, that gives only 1.41 times the time, which is √2. For twice the time the string must be four times as long." },
    { ask: "Take the pendulum to the Moon. Quicker or slower?", from: { L: 0.5, g: 9.8 }, to: { L: 0.5, g: 1.62 }, tell: "Slower: each swing takes 2.46 times as long. Gravity there is about a sixth as strong, and √6 is about 2.4. Measured the other way round, the time of a swing tells you the strength of gravity." },
  ],
};

// ---------- a body that swings ----------
export const bodyT = ({ I, m, g, L }: Values): number => TAU * Math.sqrt(I / (m * g * L));
/** Two equal balls on a light rod, this far to each side of the centre of mass, have the moment of inertia I about the pivot. */
export const apart = ({ I, m, L }: Values): number => Math.sqrt(Math.max(0, I / m - L * L));
const BM = 84;
const hanging: Live = {
  id: "hanging-body", entries: ["physical-pendulum-period"], title: "Build a slow pendulum", w: 360, h: 226, moves: true, keeps: true,
  caption: "Left: two equal balls on a light rod that turns about a pivot, drawn to scale at true speed. They are placed so that the body has just the mass, the centre of mass (cross) and the moment of inertia of the sliders. Any other body with the same three values would swing in the same time. Right: each hop is one full swing. Swings are small, 12° to each side.",
  controls: [
    { s: "L", name: "distance from the pivot to the centre of mass", unit: "m", min: 0.1, max: 0.4, step: 0.01, start: 0.3 },
    { s: "I", name: "moment of inertia about the pivot", unit: "kg*m^2", min: 0.32, max: 1, step: 0.01, start: 0.5 },
    { s: "m", name: "mass of the body", unit: "kg", min: 1, max: 2, step: 0.05, start: 1.5 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 25, step: 0.1, start: 9.8, marks: GS, more: true },
  ],
  still: 0,
  finds: { "physical-pendulum-period": bodyT },
  draw(v, t, kept) {
    const x0 = 78, y0 = 96, T = bodyT(v), a = 12 * DEG * Math.cos((TAU * t) / T), at = (r: number, q = a): P => [x0 + r * BM * Math.sin(q), y0 + r * BM * Math.cos(q)], d = apart(v), r = 7.5 * Math.cbrt(v.m);
    let s = line(18, y0 - 84, 18, y0 + 0.5 * BM, "pp-thin") + [-1, -0.5, 0, 0.5].map((m) => line(14, y0 + m * BM, 22, y0 + m * BM, "pp-line")).join("") + text(4, 222, "marks: 0.5 m apart", "start", "pp-small");
    s += line(x0, y0, x0, y0 + 1.36 * BM, "pp-thin pp-dash");
    if (kept) { const e = apart(kept); for (const q of [1, -1]) s += dot(...at(kept.L + q * e, 0), 7.5 * Math.cbrt(kept.m), "pp-thin pp-kept"); }
    s += line(...at(Math.min(0, v.L - d)), ...at(v.L + d), "pp-line") + dot(...at(v.L + d), r, "pp-a pp-full") + dot(...at(v.L - d), r, "pp-a pp-full");
    const [cx, cy] = at(v.L), q = 5;
    s += dot(cx, cy, 7, "pp-nut") + line(cx - q, cy, cx + q, cy, "pp-b") + line(cx, cy - q, cx, cy + q, "pp-b") + dot(x0, y0, 4, "pp-line pp-full") + text(x0 + 12, y0 + 3, "pivot", "start", "pp-small pp-on");
    return s + tenSeconds("hops", 150, 92, T, t, kept && bodyT(kept));
  },
  says(v) {
    const l = v.I / (v.m * v.L), d = apart(v), high = (d - v.L) / (d + v.L); // the two levers, compared
    return `It keeps time with a small bob on a string ${say(l, "m")} long. ${high > 0.6 ? "The upper ball nearly balances the lower one, so gravity has little to pull with." : high > 0.02 ? "The upper ball sits above the pivot and works against the lower one." : "All of the body hangs at or below the pivot."}`;
  },
  guesses: [
    { ask: "Bring the centre of mass three times closer to the pivot. Does the body swing faster, like a shorter pendulum?", from: { L: 0.3, I: 0.5, m: 1.5, g: 9.8 }, to: { L: 0.1, I: 0.5, m: 1.5, g: 9.8 }, tell: "No, 1.73 times slower. The mass is as hard to turn as before, but gravity pulls on a lever only a third as long." },
    { ask: "Build the same shape from heavier stuff: twice the mass and twice the moment of inertia. What changes?", from: { L: 0.3, I: 0.4, m: 1, g: 9.8 }, to: { L: 0.3, I: 0.8, m: 2, g: 9.8 }, tell: "Nothing. The body is twice as hard to turn, and gravity turns it twice as strongly. What counts is how the mass is spread out, not how much there is." },
  ],
};

// ---------- a swing as a turning arrow ----------
export const shadow = (v: Values, t = v.t): number => v.A * Math.cos(v.omega * t + v.phi * DEG);
const turning: Live = {
  id: "turning", entries: ["shm-position"], title: "Turn the arrow, get the swing", w: 360, h: 220, unit: "cm", moves: true, runs: "t", keeps: true,
  caption: "Left: an arrow of length A turns at a steady rate, ω radians in each second. The green line carries its height over to the right, where that height is drawn against time. The motion is this height, without friction. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time", unit: "s", min: 0, max: 8, step: 0.05, start: 0.4 },
    { s: "omega", name: "angular frequency: how fast the arrow turns", unit: "rad/s", min: 0.5, max: 6, step: 0.1, start: 2 },
    { s: "A", name: "amplitude: the largest displacement", unit: "cm", min: 1, max: 10, step: 0.5, start: 8 },
    { s: "phi", name: "phase shift: the angle at time zero", unit: "deg", min: -180, max: 180, step: 5, start: 0 },
  ],
  finds: { "shm-position": (v) => shadow(v) },
  draw(v, _t, kept) {
    const cx = 74, y0 = 104, k = 6.2, gx = 164, st = 23, a = v.omega * v.t + v.phi * DEG, tip: P = [cx - v.A * k * Math.sin(a), y0 - v.A * k * Math.cos(a)], now = gx + v.t * st, h = y0 - shadow(v) * k;
    let s = line(cx, y0 - 70, cx, y0 + 70, "pp-thin") + dot(cx, y0, v.A * k, "pp-line") + line(4, y0, gx, y0, "pp-thin");
    s += axes(gx, y0, 8 * st + 10, 88, "", sym("x")) + line(gx, y0, gx, y0 + 70, "pp-thin");
    for (const q of [10, -10]) s += line(gx - 4, y0 - q * k, gx + 4, y0 - q * k, "pp-line") + text(gx - 7, y0 - q * k + 5, `${q < 0 ? "−" : ""}10 cm`, "end", "pp-small pp-on");
    for (const q of [2, 4, 6, 8]) s += line(gx + q * st, y0 - 3, gx + q * st, y0 + 3, "pp-line") + text(gx + q * st, 206, `${q}${q === 8 ? " s" : ""}`, "middle", "pp-small") + line(gx + q * st, 186, gx + q * st, 192, "pp-thin");
    if (kept) s += curve(gx, gx + 8 * st, (x) => y0 - shadow(kept, (x - gx) / st) * k, "pp-thin pp-kept", 260);
    s += curve(gx, gx + 8 * st, (x) => y0 - shadow(v, (x - gx) / st) * k, "pp-a", 260);
    s += line(tip[0], h, now, h, "pp-c pp-dots") + arrow(cx, y0, ...tip, "pp-b pp-thick", Math.min(9, v.A * 4)) + dot(now, h, 5, "pp-a pp-full");
    const r = 15, whole = ((a % TAU) + TAU) % TAU;
    return s + (whole > 0.15 ? arc(cx, y0, r, Math.PI / 2, Math.PI / 2 + whole, "pp-line") : "");
  },
  says(v) {
    const a = (v.omega * v.t) / TAU, x = Math.abs(shadow(v)) / v.A;
    return `Since time zero the arrow has made ${say(a, "", 3)} turns, and each turn takes ${say(TAU / v.omega, "s")}. ${x > 0.97 ? "Here, close to the end of its swing, the height changes slowly." : x < 0.25 ? "Near the middle, the height changes fastest." : ""}`.trim();
  },
  guesses: [
    { ask: "Double the angular frequency. Does the swing get wider?", from: { t: 0.4, omega: 1.5, A: 8, phi: 0 }, to: { t: 0.4, omega: 3, A: 8, phi: 0 }, tell: "No, only quicker: twice as many swings fit into the same time. The width is set by the amplitude alone." },
    { ask: "Start with the arrow a quarter turn further on. Which way does it go first?", from: { t: 0, omega: 2, A: 8, phi: 0 }, to: { t: 0, omega: 2, A: 8, phi: 90 }, tell: "It starts in the middle and moves down, at its fastest. It is the same swing, a quarter of a cycle ahead." },
  ],
};

// ---------- the largest speed and the largest acceleration ----------
/** Of a swing with amplitude A in centimetres: m/s and m/s². */
export const fastest = ({ A, omega }: Values): number => (A / 100) * omega;
export const hardest = ({ A, omega }: Values): number => (A / 100) * omega ** 2;
const maxima: Live = {
  id: "maxima", entries: ["shm-maximum-speed", "shm-maximum-acceleration"], title: "Where it is fastest, and where it is pulled hardest", w: 360, h: 226, moves: true, keeps: true,
  caption: "Top: a block swings about its rest position 0, along the ruler below it, without friction and at true speed. The blue arrow is its velocity v and the brown one its acceleration a. Each grows and shrinks as the block moves. The bars show the largest value of each. Arrows and bars keep their scales.",
  controls: [
    { s: "A", name: "amplitude: the largest displacement", unit: "cm", min: 1, max: 20, step: 0.5, start: 10 },
    { s: "omega", name: "angular frequency: how quick the rhythm is", unit: "rad/s", min: 1, max: 6, step: 0.1, start: 3 },
  ],
  still: 0.25,
  finds: { "shm-maximum-speed": fastest, "shm-maximum-acceleration": hardest },
  draw(v, t, kept) {
    const c = 180, k = 6, y = 92, p = v.omega * t, x = c + v.A * k * Math.cos(p), V = fastest(v), a = hardest(v), kv = 75 / 1.2, ka = 75 / 7.2;
    let s = line(16, y, 344, y, "pp-ground");
    for (const q of range(-20, 20, 8)) s += line(c + q * k, y + 2, c + q * k, y + (q % 10 ? 7 : 10), "pp-line") + (q % 10 ? "" : text(c + q * k, y + 24, `${q < 0 ? "−" : ""}${Math.abs(q)}${q === 20 ? " cm" : ""}`, "middle", "pp-small"));
    for (const q of [1, -1]) s += line(c + q * v.A * k, y - 34, c + q * v.A * k, y, "pp-c pp-dash");
    s += box(x - 11, y - 23, 22, 22) + line(x, 18, x, y - 24, "pp-thin pp-dots") + vector(x, 48, -V * Math.sin(p) * kv, 0, "pp-a", sym("v")) + vector(x, 20, -a * Math.cos(p) * ka, 0, "pp-b", sym("a")) + dot(x, 48, 3, "pp-a pp-full") + dot(x, 20, 3, "pp-b pp-full");
    const bar = (yy: number, name: string, q: number, long: number, cls: string, was: number | undefined, unit: string): string => text(8, yy - 5, name, "start", "pp-small") + box(8, yy, q * long, 13, cls === "pp-a" ? "pp-area" : "pp-area-b") + box(8, yy, q * long, 13, cls) + (was === undefined ? "" : line(8 + was * long, yy - 3, 8 + was * long, yy + 16, "pp-line pp-kept")) + text(Math.min(8 + q * long + 8, 280), yy + 11, say(q, unit), "start", "pp-small pp-on");
    s += bar(148, "largest speed, in the middle", V, 260 / 1.2, "pp-a", kept && fastest(kept), "m/s") + bar(196, "largest acceleration, at the ends", a, 260 / 7.2, "pp-b", kept && hardest(kept), "m/s^2");
    return s;
  },
  says: (v) => `It is fastest as it passes 0, where nothing pulls it. At the two ends it stands still for an instant, and there the acceleration is largest. One full swing takes ${say(TAU / v.omega, "s")}.`,
  guesses: [
    { ask: "Keep the width, but make the rhythm twice as quick. What happens to the two bars?", from: { A: 10, omega: 3 }, to: { A: 10, omega: 6 }, tell: "The largest speed doubles, but the largest acceleration becomes four times as large. It must reach twice the speed in half the time, so ω counts twice: it is squared." },
    { ask: "Swing half as wide, but twice as quick. Which bar changes?", from: { A: 16, omega: 2.5 }, to: { A: 8, omega: 5 }, tell: "Only the acceleration: it doubles. The largest speed stays as it was, because half the way is covered in half the time." },
  ],
};

// ---------- the energy of a swing ----------
/** Joules, for a stiffness in N/m and a distance in centimetres. */
export const stored = (k: number, cm: number): number => (k * (cm / 100) ** 2) / 2;
const bowl: Live = {
  id: "spring-energy", entries: ["shm-energy"], title: "Fill the bowl with energy", w: 360, h: 232, moves: true, keeps: true,
  caption: "The curve is the energy stored in the spring at each position x of the block. The brown part of the column is that energy, and the blue part is the energy of motion. Their sum is the dashed line: without friction it stays the same all the time. The formula does not need the mass; the block shown has 1 kg and is played at half speed.",
  controls: [
    { s: "A", name: "amplitude: how far it is pulled", unit: "cm", min: 1, max: 20, step: 0.5, start: 13 },
    { s: "k", name: "stiffness of the spring", unit: "N/m", min: 10, max: 100, step: 1, start: 60 },
  ],
  still: 0.2,
  finds: { "shm-energy": (v) => stored(v.k, v.A) },
  draw(v, t, kept) {
    const cx = 146, kx = 5.9, g = 196, kE = 84, E = stored(v.k, v.A), x = v.A * Math.cos((Math.sqrt(v.k) * t) / 2), u = stored(v.k, x), X = 294, y = (e: number): number => g - e * kE;
    const curveOf = (k: number, cls: string): string => curve(cx - 20 * kx, cx + 20 * kx, (p) => y(stored(k, (p - cx) / kx)), cls, 80);
    let s = line(cx - 21 * kx, g, cx + 21 * kx, g, "pp-line") + line(cx, g, cx, 20, "pp-thin");
    for (const q of [-20, -10, 0, 10, 20]) s += line(cx + q * kx, g, cx + q * kx, g + 5, "pp-line") + text(cx + q * kx, g + 20, `${q < 0 ? "−" : ""}${Math.abs(q)}${q === 20 ? " cm" : ""}`, "middle", "pp-small");
    for (const q of [1, 2]) s += line(X + 34, y(q), X + 39, y(q), "pp-line") + text(X + 42, y(q) + 5, `${q} J`, "start", "pp-small");
    if (kept) s += curveOf(kept.k, "pp-thin pp-kept") + line(cx - kept.A * kx, y(stored(kept.k, kept.A)), X, y(stored(kept.k, kept.A)), "pp-line pp-kept");
    s += curveOf(v.k, "pp-line") + line(cx - v.A * kx, y(E), X, y(E), "pp-c pp-dash") + box(X, y(u), 34, u * kE, "pp-area-b") + box(X, y(E), 34, (E - u) * kE, "pp-area") + box(X, y(E), 34, E * kE, "pp-frame") + line(X, y(u), X + 34, y(u), "pp-line");
    s += line(cx + x * kx, g, cx + x * kx, y(u), "pp-b pp-thick") + line(cx + x * kx, y(u), cx + x * kx, y(E), "pp-a pp-thick") + dot(cx + x * kx, y(u), 5.5, "pp-a pp-full");
    if (E * kE > 34) s += u * kE > 15 ? text(X + 17, y(u / 2) + 5, sym("U"), "middle", "pp-small") : "";
    if ((E - u) * kE > 15) s += text(X + 17, y((E + u) / 2) + 5, sym("K"), "middle", "pp-small");
    return s + text(X + 17, g + 20, "energy", "middle", "pp-small");
  },
  says(v) {
    return `At the ends all of the energy is in the spring (U). In the middle all of it is motion (K). Halfway out, the spring holds only a quarter of it: ${say(stored(v.k, v.A / 2), "J", 2)}.`;
  },
  handle: { at: (v) => [146 + v.A * 5.9, 196 - stored(v.k, v.A) * 84], drag: (x, _y, v) => ({ ...v, A: (x - 146) / 5.9 }) },
  guesses: [
    { ask: "Pull it twice as far. How much more energy do you put in?", from: { A: 9, k: 60 }, to: { A: 18, k: 60 }, tell: "Four times as much. You pull over twice the distance, and on average twice as hard." },
    { ask: "Take a spring twice as stiff, but pull only half as far. More energy or less?", from: { A: 18, k: 40 }, to: { A: 9, k: 80 }, tell: "Half as much. The stiffness counts once, but the distance counts twice, because it is squared." },
  ],
};

// ---------- the speed at one place ----------
/** Speed at a place, in m/s, and at the middle; distances in centimetres. NaN beyond the ends. */
export const speedAt = ({ k, m, A, x }: Values): number => Math.sqrt((k / m) * (A * A - x * x)) / 100;
const passing: Live = {
  id: "spring-speed", entries: ["shm-speed-at-position"], title: "How fast at this place?", w: 360, h: 236, moves: false, keeps: true,
  caption: "Top: the block at the place you choose, on a spring without friction. Its arrow is its velocity on the way to the right; on the way back it passes as fast to the left. Below: the speed at every place of the swing, on fixed scales. The dashed lines mark the two ends of the swing.",
  controls: [
    { s: "x", name: "place of the block", unit: "cm", min: -15, max: 15, step: 0.5, start: 5 },
    { s: "A", name: "amplitude: the largest displacement", unit: "cm", min: 5, max: 15, step: 0.5, start: 12 },
    { s: "k", name: "stiffness of the spring", unit: "N/m", min: 10, max: 100, step: 1, start: 40 },
    { s: "m", name: "mass of the block", unit: "kg", min: 0.5, max: 4, step: 0.1, start: 1 },
  ],
  finds: { "shm-speed-at-position": speedAt },
  draw(v, _t, kept) {
    const cx = 205, k = 8.4, g = 74, y0 = 210, kv = 48, x = cx + v.x * k, w = 11 * Math.cbrt(v.m), V = speedAt(v), out = Number.isNaN(V);
    let s = line(14, 18, 14, g, "pp-ground") + line(14, g, 350, g, "pp-ground") + wire(14, x - w, g - w, 1 + v.k / 40, 8, 7) + box(x - w, g - 2 * w, 2 * w, 2 * w - 1);
    for (const q of [1, -1]) s += line(cx + q * v.A * k, 34, cx + q * v.A * k, y0, "pp-c pp-dash");
    if (V * 40 >= 3) s += vector(x, g - 2 * w - 10, V * 40, 0, "pp-b pp-thick") + dot(x, g - 2 * w - 10, 3, "pp-b pp-full") + text(x + V * 20, g - 2 * w - 17, sym("v"), "middle", "pp-on");
    s += line(cx - 15.6 * k, y0, cx + 15.6 * k, y0, "pp-line");
    for (const q of [-10, 0, 10]) s += line(cx + q * k, y0, cx + q * k, y0 + 5, "pp-line") + text(cx + q * k, y0 + 20, `${q < 0 ? "−10" : q}${q === 10 ? " cm" : ""}`, "middle", "pp-small");
    for (const q of [1, 2]) s += line(34, y0 - q * kv, 38, y0 - q * kv, "pp-line") + text(30, y0 - q * kv + 5, `${q}`, "end", "pp-small");
    s += line(38, y0, 38, y0 - 108, "pp-line") + text(4, y0 - 114, "m/s", "start", "pp-small");
    const arch = (q: Values, cls: string): string => path(range(0, Math.PI, 80).map((u): P => [cx - q.A * k * Math.cos(u), y0 - speedAt({ ...q, x: q.A * Math.cos(u) * (1 - 1e-12) }) * kv]), cls);
    s += clip("arch", 38, 82, 320, y0 - 81, (kept ? arch(kept, "pp-thin pp-kept") : "") + arch(v, "pp-a"));
    if (!out) s += line(x, g, x, y0 - V * kv, "pp-b pp-dots") + dot(x, y0 - V * kv, 5.5, "pp-a pp-full");
    return s;
  },
  says(v) {
    const V = speedAt(v), r = V / speedAt({ ...v, x: 0 }), part = Math.abs(v.x / v.A);
    if (Number.isNaN(V)) return "The swing never gets that far, so the formula has no answer: under the root there would be a negative number.";
    if (r < 1e-6) return "This is the end of the swing: the block stops here for an instant and turns back.";
    if (part < 1e-9) return "This is the middle, where the block is fastest: all of the energy is in the motion.";
    return `This place is ${pc(part, 3)} of the way from the middle to the end, and the block still has ${pc(r, 3)} of its top speed.`;
  },
  handle: { at: (v) => [205 + v.x * 8.4, 74 - 11 * Math.cbrt(v.m)], drag: (x, _y, v) => ({ ...v, x: (x - 205) / 8.4 }) },
  guesses: [
    { ask: "It is at top speed in the middle. How much is left halfway to the end?", from: { x: 0, A: 12, k: 40, m: 1 }, to: { x: 6, A: 12, k: 40, m: 1 }, tell: "87% of it. Halfway out, the spring has taken only a quarter of the energy, and most of the slowing down is still to come." },
    { ask: "Make the block four times as heavy. How fast does it pass here now?", from: { x: 5, A: 12, k: 40, m: 1 }, to: { x: 5, A: 12, k: 40, m: 4 }, tell: "Half as fast, at every place. It has the same energy as before, and the mass stands under a square root." },
  ],
};

// ---------- velocity and acceleration, moment by moment ----------
/** What changes in time: the velocity (order 1) or the acceleration (order 2), with its largest size `top`. */
export const pulse = (order: 1 | 2, top: number, omega: number, t: number, phi: number): number => -top * (order === 1 ? Math.sin(omega * t + phi * DEG) : Math.cos(omega * t + phi * DEG));
/** Amplitude in metres that goes with that largest velocity or acceleration. */
export const reach = (order: 1 | 2, top: number, omega: number): number => top / omega ** order;
function moment(o: { order: 1 | 2; id: string; entry: string; title: string; s: string; name: string; unit: string; max: number; start: number; slow: number; k: number; caption: string; says: (v: Values, x: number, q: number) => string; guesses: Live["guesses"] }): Live {
  const now = (v: Values, t = v.t): number => pulse(o.order, v[o.s], v.omega, t, v.phi), cls = o.order === 1 ? "pp-a" : "pp-b", letter = o.order === 1 ? "v" : "a";
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 226, moves: true, runs: "t", caption: o.caption,
    controls: [
      { s: "t", name: "time", unit: "s", min: 0, max: 8, step: 0.05, start: 0.5 },
      { s: "omega", name: "angular frequency: how quick the rhythm is", unit: "rad/s", min: o.slow, max: 5, step: 0.1, start: 2 },
      { s: o.s, name: o.name, unit: o.unit, min: o.max / 10, max: o.max, step: o.max / 40, start: o.start },
      { s: "phi", name: "phase shift: where in the swing it starts", unit: "deg", min: -180, max: 180, step: 5, start: 0, more: true },
    ],
    finds: { [o.entry]: (v) => now(v) },
    draw(v) {
      const c = 180, y = 76, A = reach(o.order, v[o.s], v.omega), cos = Math.cos(v.omega * v.t + v.phi * DEG), x = c + A * o.k * cos, kq = 34 / o.max, q = now(v);
      let s = line(12, y, 348, y, "pp-ground") + line(c, y, c, y + 9, "pp-line") + text(c, y + 24, "rest position", "middle", "pp-small");
      for (const d of [1, -1]) s += line(c + d * A * o.k, y - 30, c + d * A * o.k, y, "pp-c pp-dash");
      s += box(x - 11, y - 23, 22, 22) + vector(x, y - 44, q * (90 / o.max), 0, `${cls} pp-thick`, sym(letter)) + dot(x, y - 44, 3, `${cls} pp-full`);
      s += line(284, 94, 284 + 0.2 * o.k, 94, "pp-line") + line(284, 90, 284, 98, "pp-line") + line(284 + 0.2 * o.k, 90, 284 + 0.2 * o.k, 98, "pp-line") + text(278, 99, "20 cm", "end", "pp-small");
      const gx = 30, st = 39, gy = 162, at = (t: number): number => gx + t * st;
      s += axes(gx, gy, 8 * st + 10, 48, "", sym(letter)) + line(gx, gy, gx, gy + 38, "pp-thin");
      for (const u of [2, 4, 6, 8]) s += line(at(u), gy - 3, at(u), gy + 3, "pp-line") + text(at(u), 220, `${u}${u === 8 ? " s" : ""}`, "middle", "pp-small");
      s += curve(gx, at(8), (X) => gy - 34 * Math.cos((v.omega * (X - gx)) / st + v.phi * DEG), "pp-thin pp-dash", 240) + curve(gx, at(8), (X) => gy - now(v, (X - gx) / st) * kq, cls, 240);
      return s + line(at(v.t), gy - 40, at(v.t), gy + 40, "pp-thin pp-dots") + dot(at(v.t), gy - q * kq, 5, `${cls} pp-full`);
    },
    says: (v) => o.says(v, Math.cos(v.omega * v.t + v.phi * DEG), now(v) / v[o.s]),
    guesses: o.guesses,
  };
}
const swingV: Live = moment({
  order: 1, id: "swing-velocity", entry: "shm-velocity", title: "The velocity, moment by moment", s: "v_max", name: "largest speed", unit: "m/s", max: 0.6, start: 0.3, slow: 1, k: 230,
  caption: "Top: a block swings without friction between the green lines, and the arrow is its velocity; right is positive. Below: the velocity against time (solid). The thin dashed curve shows the position, drawn to its own scale, to compare the two. Press Play to let the time run, at true speed.",
  says: (_v, x, q) => (Math.abs(q) < 0.1 ? `It is ${Math.abs(q) < 0.005 ? "" : "almost "}at one end of the swing, where it stops for an instant to turn round.` : Math.abs(q) > 0.97 ? `It passes the middle at about its largest speed, moving to the ${q > 0 ? "right" : "left"}.` : `It moves to the ${q > 0 ? "right" : "left"}, ${x * q > 0 ? "away from the middle, and slows down" : "towards the middle, and speeds up"}.`),
  guesses: [
    { ask: "Let it go at the right end, and wait a quarter of a swing. How does it move then?", from: { t: 0, omega: 2, v_max: 0.3, phi: 0 }, to: { t: 0.8, omega: 2, v_max: 0.3, phi: 0 }, tell: "To the left, at its largest speed. The velocity is zero when the position is at its end, and largest when the position is zero." },
    { ask: "Make the rhythm twice as quick, but keep the largest speed. How wide is the swing now?", from: { t: 0.5, omega: 2, v_max: 0.4, phi: 0 }, to: { t: 0.5, omega: 4, v_max: 0.4, phi: 0 }, tell: "Half as wide. At the same speeds it has only half the time to get anywhere before it must turn back." },
  ],
});
const swingA: Live = moment({
  order: 2, id: "swing-acceleration", entry: "shm-acceleration", title: "The acceleration always points home", s: "a_max", name: "largest acceleration", unit: "m/s^2", max: 2, start: 1.2, slow: 1.5, k: 155,
  caption: "Top: a block swings without friction between the green lines, and the arrow is its acceleration; right is positive. Below: the acceleration against time (solid). The thin dashed curve shows the position, drawn to its own scale, to compare the two. Press Play to let the time run, at true speed.",
  says: (_v, x, q) => (Math.abs(q) < 0.1 ? "It is passing the middle. Here the acceleration changes its direction, and for an instant it is zero." : `The block is to the ${x > 0 ? "right" : "left"} of the middle, so its acceleration points to the ${q > 0 ? "right" : "left"}${Math.abs(q) > 0.97 ? ", and it is about as large as it gets" : ""}.`),
  guesses: [
    { ask: "It starts at the right end. Half a swing later it is at the left end. Where does the acceleration point now?", from: { t: 0, omega: 2, a_max: 1.2, phi: 0 }, to: { t: 1.55, omega: 2, a_max: 1.2, phi: 0 }, tell: "To the right. It has turned round, because it always points back to the middle. That is what the minus sign in the formula says." },
    { ask: "Make the rhythm twice as quick, but keep the largest acceleration. How wide is the swing now?", from: { t: 0.5, omega: 1.5, a_max: 1.6, phi: 0 }, to: { t: 0.5, omega: 3, a_max: 1.6, phi: 0 }, tell: "Only a quarter as wide. The amplitude is the largest acceleration divided by the square of the angular frequency." },
  ],
});

// ---------- a swing that dies away ----------
/** Size of the swings after a time, in centimetres, and the place. */
export const envelope = (v: Values, t = v.t): number => v.A_0 * Math.exp((-v.b / (2 * v.m)) * t);
export const fading = (v: Values, t = v.t): number => envelope(v, t) * Math.cos(v.omega * t + v.phi * DEG);
export const halving = ({ b, m }: Values): number => (2 * m * Math.LN2) / b;
const damped: Live = {
  id: "damped", entries: ["damped-position"], title: "Let the swing die away", w: 360, h: 220, unit: "cm", moves: true, runs: "t", keeps: true,
  caption: "Left: a weight on a spring, held back by a liquid; the liquid is meant to resist in step with the speed. Right: its position against time. The dashed curves show the size of the swings. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 12, step: 0.05, start: 0.8 },
    { s: "b", name: "damping: how strongly the liquid resists", unit: "kg/s", min: 0, max: 2, step: 0.05, start: 0.3 },
    { s: "m", name: "mass", unit: "kg", min: 0.5, max: 4, step: 0.1, start: 1 },
    { s: "A_0", name: "size of the swing at the start", unit: "cm", min: 2, max: 10, step: 0.5, start: 9, more: true },
    { s: "omega", name: "angular frequency: how quick the rhythm is", unit: "rad/s", min: 1, max: 6, step: 0.1, start: 4, more: true },
    { s: "phi", name: "phase shift: where in the swing it starts", unit: "deg", min: -180, max: 180, step: 5, start: 0, more: true },
  ],
  finds: { "damped-position": (v) => fading(v) },
  draw(v, _t, kept) {
    const y0 = 112, k = 6.3, x0 = 48, y = y0 - fading(v) * k, gx = 124, st = 18.5, at = (t: number): number => gx + t * st, w = 11 * Math.cbrt(v.m);
    let s = box(12, 24, 72, 172, "pp-water") + path([[12, 15], [12, 196], [84, 196], [84, 15]], "pp-line") + line(24, 10, 72, 10, "pp-ground") + `<g transform="translate(${x0} 10) rotate(90)">${wire(0, y - w - 10, 0, 1.5, 7, 8)}</g>` + box(x0 - w, y - w, 2 * w, 2 * w);
    s += line(gx, y0 + 70, gx, y0 - 70, "pp-thin") + arrow(gx, y0, at(12) + 10, y0, "pp-thin", 7);
    for (const q of [10, -10]) s += line(gx - 4, y0 - q * k, gx + 4, y0 - q * k, "pp-line") + text(gx - 7, y0 - q * k + 5, q > 0 ? "10" : "−10", "end", "pp-small");
    s += text(gx - 7, y0 - 10 * k - 10, "cm", "end", "pp-small");
    for (const q of [3, 6, 9, 12]) s += line(at(q), y0 - 3, at(q), y0 + 3, "pp-line") + text(at(q), 206, `${q}${q === 12 ? " s" : ""}`, "middle", "pp-small");
    const T = (X: number): number => (X - gx) / st;
    if (kept) s += curve(gx, at(12), (X) => y0 - fading(kept, T(X)) * k, "pp-thin pp-kept", 300);
    for (const q of [1, -1]) s += curve(gx, at(12), (X) => y0 - q * envelope(v, T(X)) * k, "pp-b pp-dash", 60);
    return s + curve(gx, at(12), (X) => y0 - fading(v, T(X)) * k, "pp-a", 300) + line(x0 + w, y, at(v.t), y, "pp-c pp-dots") + dot(at(v.t), y, 5, "pp-a pp-full");
  },
  says(v) {
    if (v.b < 1e-9) return "Without damping no energy is lost, and the swings keep their size for ever.";
    const h = halving(v);
    return `The swings shrink to half in ${say(h, "s")}, and to half of that in another ${say(h, "s")}. They have ${pc(envelope(v) / v.A_0)} of their first size now.`;
  },
  guesses: [
    { ask: "Double the damping. Do the swings die away twice as fast?", from: { t: 0.8, b: 0.25, m: 1, A_0: 9, omega: 4, phi: 0 }, to: { t: 0.8, b: 0.5, m: 1, A_0: 9, omega: 4, phi: 0 }, tell: "Yes: they are down to half in 2.77 s instead of 5.55 s. In any given time the swings now lose a larger share of what is left of them." },
    { ask: "Use a weight four times as heavy in the same liquid, with the same rhythm. Does it stop sooner?", from: { t: 0.8, b: 0.6, m: 1, A_0: 9, omega: 4, phi: 0 }, to: { t: 0.8, b: 0.6, m: 4, A_0: 9, omega: 4, phi: 0 }, tell: "No, it swings on for four times as long. The liquid takes energy at the same rate for the same swing, but the heavier weight holds four times as much." },
  ],
};

// ---------- damping slows the rhythm ----------
/** Angular frequency with damping; NaN when there is no swing any more. */
export const slowed = ({ omega_0, b, m }: Values): number => Math.sqrt(omega_0 ** 2 - (b / (2 * m)) ** 2);
/** Position at a time, for a weight let go from rest at 1. */
export function released({ omega_0, b, m }: Values, t: number): number {
  const g = b / (2 * m), d = omega_0 ** 2 - g * g, w = Math.sqrt(Math.abs(d));
  if (w < 1e-6) return Math.exp(-g * t) * (1 + g * t);
  if (d > 0) return Math.exp(-g * t) * (Math.cos(w * t) + (g / w) * Math.sin(w * t));
  return (Math.exp((w - g) * t) * (1 + g / w) + Math.exp(-(w + g) * t) * (1 - g / w)) / 2;
}
const creeping: Live = {
  id: "damped-rhythm", entries: ["damped-angular-frequency"], title: "How much damping stops the swing?", w: 360, h: 226, moves: false,
  caption: "Left: the formula as a triangle with a right angle, by the theorem of Pythagoras. Its long side is ω₀, the rhythm without damping, so its corner stays on the circle. The brown side is b/2m, and the green side is what is left: ω. Right: the position of a weight that is let go from rest, with damping (solid) and without (dashed).",
  controls: [
    { s: "b", name: "damping: how strongly the motion is resisted", unit: "kg/s", min: 0, max: 10, step: 0.1, start: 3 },
    { s: "m", name: "mass", unit: "kg", min: 0.5, max: 2, step: 0.1, start: 1 },
    { s: "omega_0", name: "angular frequency without damping", unit: "rad/s", min: 2, max: 6, step: 0.1, start: 4 },
  ],
  finds: { "damped-angular-frequency": slowed },
  draw(v) {
    const ox = 22, oy = 196, k = 16.5, g = v.b / (2 * v.m), w = slowed(v), swings = w > 0, R = v.omega_0 * k, gx = 162, st = 31, gy = 116, A = 72;
    let s = line(ox, oy, ox + 112, oy, "pp-thin") + line(ox, oy, ox, oy - 172, "pp-thin") + arc(ox, oy, R, 0, Math.PI / 2, "pp-thin pp-dash");
    if (swings) {
      const [x, y] = [ox + w * k, oy - g * k];
      s += line(ox, oy, x, oy, "pp-c pp-thick") + line(x, oy, x, y, "pp-b pp-thick") + line(ox, oy, x, y, "pp-a") + dot(x, y, 4, "pp-a pp-full");
      s += text(ox + (w * k) / 2, oy + 19, sym("ω")) + (g * k > 12 ? text(x + 7, oy - (g * k) / 2 + 5, `${sym("b")}/2${sym("m")}`, "start", "pp-small pp-on") : "") + (w * k > 30 ? text(ox + (w * k) / 2 - 8, oy - (g * k) / 2 - 8, sym("ω", "0"), "middle", "pp-on") : "");
    } else s += line(ox, oy, ox, oy - g * k, "pp-b pp-thick") + dot(ox, oy - g * k, 4, "pp-b pp-full") + text(ox + 9, Math.max(24, oy - g * k + 5), `${sym("b")}/2${sym("m")}`, "start", "pp-small pp-on") + text(ox + R * 0.72 + 4, oy - R * 0.72 - 4, sym("ω", "0"), "start", "pp-on");
    s += line(gx, gy + 78, gx, gy - 84, "pp-thin") + arrow(gx, gy, gx + 6 * st + 9, gy, "pp-thin", 7) + text(gx + 7, gy - 82, "position", "start", "pp-small");
    for (const q of [2, 4, 6]) s += line(gx + q * st, gy - 3, gx + q * st, gy + 3, "pp-line") + text(gx + q * st, 214, `${q}${q === 6 ? " s" : ""}`, "middle", "pp-small");
    s += curve(gx, gx + 6 * st, (X) => gy - A * Math.cos((v.omega_0 * (X - gx)) / st), "pp-thin pp-dash", 220) + curve(gx, gx + 6 * st, (X) => gy - A * released(v, (X - gx) / st), "pp-a", 220);
    return s;
  },
  says(v) {
    const w = slowed(v), g = v.b / (2 * v.m), end = say(2 * v.m * v.omega_0, "kg/s");
    if (Number.isNaN(w)) return `Too much damping: the brown side is longer than ω₀, so there is no triangle and no swing. The weight only creeps back. Swinging needs less than ${end}.`;
    if (w < 1e-6) return "Exactly the limit: the angular frequency has fallen to zero, and the weight comes back without swinging.";
    if (g < 1e-9) return "Without damping the two sides ω and ω₀ are the same, and so are the two curves.";
    return `The damping lowers the angular frequency by ${pc(1 - w / v.omega_0)}. With ${end} or more, it would not swing at all.`;
  },
  guesses: [
    { ask: "Damp it so much that each swing is less than a third of the one before. How much slower does it swing?", from: { b: 0, m: 1, omega_0: 4 }, to: { b: 1.6, m: 1, omega_0: 4 }, tell: "Only 2% slower. The brown side is still short, and a short side hardly changes the length of the other one." },
    { ask: "Now give it five times that damping. Is it five times slower?", from: { b: 1.6, m: 1, omega_0: 4 }, to: { b: 8, m: 1, omega_0: 4 }, tell: "It does not swing any more. The brown side has become as long as ω₀, and nothing is left for ω. The last part of the way costs the most." },
  ],
};

// ---------- a sharp or a broad resonance ----------
/** b/(2mω₀) of the oscillator whose peak, between the two places where the energy is half its largest value, is as wide as given. */
export function dampingFor(share: number): number {
  let [a, b] = [0, 0.38];
  for (let i = 0; i < 60; i++) { const z = (a + b) / 2, c = 1 - 2 * z * z, h = 2 * z * Math.sqrt(1 - z * z); if (Math.sqrt(c + h) - Math.sqrt(c - h) < share) a = z; else b = z; }
  return (a + b) / 2;
}
export const quality = (v: Values): number => v.omega_0 / v.Delta_omega;
/** Swings that it makes, left alone, until they are half as wide. */
export const ringing = (v: Values): number => { const z = dampingFor(1 / quality(v)); return (Math.LN2 * Math.sqrt(1 - z * z)) / (TAU * z); };
const resonance: Live = {
  id: "quality", entries: ["quality-factor"], title: "A sharp ear rings for long", w: 360, h: 234, moves: false, keeps: true,
  caption: "Top: how far an oscillator swings when it is pushed equally hard at every rhythm ω. All peaks are drawn equally high, so that their widths can be compared. The green mark is the width Δω, taken where the energy is half as large as at the peak. Bottom: the same oscillator after the last push. The damping force is meant to grow in step with the speed.",
  controls: [
    { s: "omega_0", name: "natural angular frequency", unit: "rad/s", min: 4, max: 10, step: 0.1, start: 6 },
    { s: "Delta_omega", name: "width of the peak", unit: "rad/s", min: 0.1, max: 1.5, step: 0.05, start: 0.8 },
  ],
  finds: { "quality-factor": quality },
  draw(v, _t, kept) {
    const gx = 18, k = 27, gy = 118, H = 90, peak = (q: Values, cls: string): string => { const z = dampingFor(1 / quality(q)), top = 2 * z * Math.sqrt(1 - z * z); return curve(gx, gx + 12 * k, (X) => { const r = (X - gx) / k / q.omega_0; return gy - (H * top) / Math.hypot(r * r - 1, 2 * z * r); }, cls, 648); };
    const z = dampingFor(1 / quality(v)), c = 1 - 2 * z * z, h = 2 * z * Math.sqrt(1 - z * z), a = gx + k * v.omega_0 * Math.sqrt(c - h), b = gx + k * v.omega_0 * Math.sqrt(c + h), y = gy - H / Math.SQRT2;
    let s = axes(gx, gy, 12 * k + 10, 106, "", "");
    for (const q of [2, 4, 6, 8, 12]) s += line(gx + q * k, gy, gx + q * k, gy + 4, "pp-line") + text(gx + q * k, gy + 18, q === 12 ? "12 rad/s" : n(q), q === 12 ? "end" : "middle", "pp-small");
    if (kept) s += peak(kept, "pp-thin pp-kept");
    s += peak(v, "pp-a") + line(a, y, b, y, "pp-c pp-thick") + line(a, y - 5, a, y + 5, "pp-c") + line(b, y - 5, b, y + 5, "pp-c") + text(b + 8, y + 5, `Δ${sym("ω")}`, "start", "pp-on");
    // left alone
    const y0 = 190, st = 16.2, w = v.omega_0 * Math.sqrt(1 - z * z), half = Math.LN2 / (z * v.omega_0);
    s += line(gx, y0, gx + 20 * st, y0, "pp-thin") + curve(gx, gx + 20 * st, (X) => { const t = (X - gx) / st; return y0 - 24 * Math.exp(-z * v.omega_0 * t) * Math.cos(w * t); }, "pp-b", 700);
    if (kept) { const u = dampingFor(1 / quality(kept)) * kept.omega_0; for (const q of [1, -1]) s += curve(gx, gx + 20 * st, (X) => y0 - q * 24 * Math.exp((-u * (X - gx)) / st), "pp-thin pp-kept", 60); }
    s += half < 20 ? line(gx + half * st, y0 - 26, gx + half * st, y0 + 26, "pp-line") + text(gx + half * st + (half > 15 ? -5 : 5), y0 - 17, "half as wide", half > 15 ? "end" : "start", "pp-small pp-on") : "";
    return s + text(gx, 230, "after the last push: 20 seconds", "start", "pp-small");
  },
  says(v) {
    const q = say(ringing(v), "", 2);
    return `Left alone, it swings about ${q === "1" ? "once" : `${q} times`} until the swings are half as wide. The narrower the peak compared with ω₀, the more swings it makes.`;
  },
  guesses: [
    { ask: "Make the peak four times narrower. After the last push, does it ring on longer or shorter?", from: { omega_0: 6, Delta_omega: 0.8 }, to: { omega_0: 6, Delta_omega: 0.2 }, tell: "Four times longer. Little damping makes both: a narrow peak and a long ringing. You cannot have a sharp ear that also falls silent at once." },
    { ask: "Double both: the natural frequency and the width. What happens to the quality?", from: { omega_0: 4.5, Delta_omega: 0.5 }, to: { omega_0: 9, Delta_omega: 1 }, tell: "It stays the same. The ringing also has as many swings as before, but they are over in half the time." },
  ],
};

// ---------- a twisting wire ----------
export const twistT = ({ I, kappa }: Values): number => TAU * Math.sqrt(I / kappa);
const TM = 118; // drawing units for a metre
const twisting: Live = {
  id: "twisting", entries: ["torsional-pendulum-period"], title: "Twist the wire, move the balls", w: 360, h: 196, moves: true, keeps: true,
  caption: "Left: seen from above, two small balls of half a kilogram each sit on a light rod that hangs from a wire at its middle. The wire twists the rod to and fro, at true speed. The balls are placed so that the moment of inertia is that of the slider. Right: each hop is one full swing, there and back.",
  controls: [
    { s: "I", name: "moment of inertia", unit: "kg*m^2", min: 0.01, max: 0.25, step: 0.005, start: 0.06 },
    { s: "kappa", name: "stiffness of the wire against twisting", unit: "N*m", min: 0.05, max: 0.5, step: 0.01, start: 0.2 },
  ],
  still: 0,
  finds: { "torsional-pendulum-period": twistT },
  draw(v, t, kept) {
    const cx = 74, cy = 92, T = twistT(v), a = 50 * DEG * Math.cos((TAU * t) / T), r = Math.sqrt(v.I) * TM, at = (q: number, R = r, u = a): P => [cx + q * R * Math.cos(u), cy - q * R * Math.sin(u)];
    let s = line(cx - 66, cy, cx + 66, cy, "pp-thin pp-dash") + arc(cx, cy, r, -50 * DEG, 50 * DEG, "pp-thin pp-dots") + arc(cx, cy, r, 130 * DEG, 230 * DEG, "pp-thin pp-dots");
    if (kept) for (const q of [1, -1]) s += dot(...at(q, Math.sqrt(kept.I) * TM, 50 * DEG), 7, "pp-thin pp-kept");
    s += line(...at(-1), ...at(1), "pp-line") + dot(...at(1), 7, "pp-a pp-full") + dot(...at(-1), 7, "pp-a pp-full") + dot(cx, cy, 2 + v.kappa * 6, "pp-line pp-full");
    s += line(cx, 176, cx + 0.5 * TM, 176, "pp-line") + line(cx, 172, cx, 180, "pp-line") + line(cx + 0.5 * TM, 172, cx + 0.5 * TM, 180, "pp-line") + text(cx - 6, 181, "0.5 m", "end", "pp-small");
    return s + tenSeconds("hops", 158, 82, T, t, kept && twistT(kept));
  },
  says: (v) => `Each ball is ${say(Math.sqrt(v.I) * 100, "cm")} from the wire. How far you twist the rod does not matter, as long as the wire pulls back in step with the angle.`,
  guesses: [
    { ask: "Move the same two balls twice as far out. Does a swing take twice as long?", from: { I: 0.05, kappa: 0.2 }, to: { I: 0.2, kappa: 0.2 }, tell: "Yes, exactly twice. The moment of inertia becomes four times as large, because the distance is squared in it, and the time goes with its square root." },
    { ask: "Use a wire that is twice as stiff. Does each swing take half the time?", from: { I: 0.06, kappa: 0.2 }, to: { I: 0.06, kappa: 0.4 }, tell: "No, it still takes 71% of the time. For half the time the wire must be four times as stiff." },
  ],
};

// ---------- a wave that runs along ----------
export const lambdaF = ({ lambda, f }: Values): number => lambda * f;
const running: Live = {
  id: "wave-run", entries: ["wave-speed"], title: "Long waves, many waves", w: 360, h: 222, moves: true, keeps: true,
  caption: "Top: a wave on a string, to scale along the string and with its height enlarged, played 10 times slower than real. The brown piece of the string only goes up and down while the wave runs past. Bottom: how far the wave runs in one second. It is made of f pieces, each one wavelength long.",
  controls: [
    { s: "lambda", name: "wavelength: from crest to crest", unit: "m", min: 1, max: 5, step: 0.1, start: 3 },
    { s: "f", name: "frequency: waves that pass each second", unit: "Hz", min: 2, max: 20, step: 0.5, start: 10 },
  ],
  still: 0,
  finds: { "wave-speed": lambdaF },
  draw(v, t, kept) {
    const y0 = 78, k = 62, A = 26, L = v.lambda * k, go = (((v.f * t) / 10) % 1) * L, c = 20 + go, form = (l: number, shift: number) => (x: number): number => y0 - A * Math.cos((TAU * (x - shift)) / l);
    let s = line(0, y0, 360, y0, "pp-thin");
    if (kept) s += curve(0, 360, form(kept.lambda * k, 20 + (((kept.f * t) / 10) % 1) * kept.lambda * k), "pp-thin pp-kept", 200);
    s += curve(0, 360, form(L, c), "pp-a", 260) + clip("crests", 0, 0, 360, 56, line(c, 28, c, 52, "pp-thin") + line(c + L, 28, c + L, 52, "pp-thin") + line(c, 34, c + L, 34, "pp-c") + line(c, 29, c, 39, "pp-c") + line(c + L, 29, c + L, 39, "pp-c") + text(Math.min(c + L / 2, 340), 26, sym("λ"), "middle", "pp-on"));
    s += line(236, y0 - A, 236, y0 + A, "pp-b pp-dots") + dot(236, form(L, c)(236), 6, "pp-b pp-full") + line(286, 126, 286 + k, 126, "pp-line") + line(286, 122, 286, 130, "pp-line") + line(286 + k, 122, 286 + k, 130, "pp-line") + text(280, 131, "1 m", "end", "pp-small");
    // one second, laid out
    const x0 = 18, q = 3.1, V = lambdaF(v), y = 168;
    s += text(x0, y - 9, "in one second", "start", "pp-small") + box(x0, y, V * q, 16, "pp-area") + range(0, Math.floor(v.f), Math.floor(v.f)).map((i) => line(x0 + i * v.lambda * q, y, x0 + i * v.lambda * q, y + 16, i ? "pp-thin" : "pp-line")).join("") + box(x0, y, V * q, 16, "pp-frame");
    if (kept) s += line(x0 + lambdaF(kept) * q, y - 6, x0 + lambdaF(kept) * q, y + 22, "pp-line pp-kept");
    s += line(x0, 192, x0 + 100 * q, 192, "pp-line") + [0, 50, 100].map((m) => line(x0 + m * q, 192, x0 + m * q, 197, "pp-line") + text(x0 + m * q, 212, `${m}${m === 100 ? " m" : ""}`, "middle", "pp-small")).join("");
    return s;
  },
  says: (v) => `A new crest passes every ${say(1000 / v.f, "ms")}, and in that time the wave has moved on by one wavelength. The string itself does not travel.`,
  guesses: [
    { ask: "On the same string, pulled equally tight, waves always run equally fast. You shake it twice as often. What happens to the wavelength?", from: { lambda: 4, f: 8 }, to: { lambda: 2, f: 16 }, tell: "It halves. Twice as many waves must share the same 32 m of each second, so each gets half the length." },
    { ask: "The crests come by just as often, but the waves are twice as long. How fast do they run?", from: { lambda: 2, f: 10 }, to: { lambda: 4, f: 10 }, tell: "Twice as fast. Each wave needs the same time to pass, but there is twice as much of it." },
  ],
};

// ---------- the wave function ----------
export const heightAt = (v: Values, x = v.x, t = v.t): number => v.A * Math.sin(v.k * x - v.omega * t + v.phi * DEG);
const XM = 107, X0 = 22, TS = 31.5; // left edge, drawing units for a metre and for a second
const waving: Live = {
  id: "wave-function", entries: ["wave-function"], title: "One place, one moment", w: 360, h: 236, unit: "cm", moves: true, runs: "t", keeps: true,
  caption: "Top: the whole string at the time you choose, with its height enlarged. Bottom: the one marked place of the string at all times. The dot is the same in both: the height y at this place and this time. Press Play to let the time run, at true speed.",
  controls: [
    { s: "x", name: "place along the string", unit: "m", min: 0, max: 3, step: 0.01, start: 1 },
    { s: "t", name: "time", unit: "s", min: 0, max: 10, step: 0.05, start: 1 },
    { s: "omega", name: "angular frequency; its sign sets the direction", unit: "rad/s", min: -6, max: 6, step: 0.1, start: 2 },
    { s: "k", name: "wave number: how tightly the waves are packed", unit: "rad/m", min: 2, max: 12, step: 0.1, start: 5 },
    { s: "A", name: "amplitude: the largest height", unit: "cm", min: 1, max: 5, step: 0.1, start: 4, more: true },
    { s: "phi", name: "phase shift", unit: "deg", min: -180, max: 180, step: 5, start: 0, more: true },
  ],
  finds: { "wave-function": (v) => heightAt(v) },
  draw(v, _t, kept) {
    const y1 = 58, y2 = 170, k = 6.4, y = heightAt(v), px = X0 + v.x * XM, tx = X0 + v.t * TS, axis = (y0: number, end: string, marks: number[], u: number): string => arrow(X0, y0, 356, y0, "pp-thin", 7) + line(X0, y0 - 36, X0, y0 + 36, "pp-thin") + marks.map((m, i) => line(X0 + m * u, y0 - 3, X0 + m * u, y0 + 3, "pp-line") + text(X0 + m * u, y0 + 50, `${m}${i === marks.length - 1 ? end : ""}`, "middle", "pp-small")).join("") + text(X0 - 6, y0 + 5, sym("y"), "end");
    let s = axis(y1, " m", [1, 2, 3], XM) + axis(y2, " s", [2, 4, 6, 8, 10], TS);
    if (kept) s += curve(X0, X0 + 3 * XM, (X) => y1 - heightAt(kept, (X - X0) / XM, kept.t) * k, "pp-thin pp-kept", 200) + curve(X0, X0 + 10 * TS, (X) => y2 - heightAt(kept, kept.x, (X - X0) / TS) * k, "pp-thin pp-kept", 260);
    s += line(px, y1 - 36, px, y1 + 36, "pp-b pp-dots") + line(tx, y2 - 36, tx, y2 + 36, "pp-thin pp-dots");
    s += curve(X0, X0 + 3 * XM, (X) => y1 - heightAt(v, (X - X0) / XM) * k, "pp-a", 240) + curve(X0, X0 + 10 * TS, (X) => y2 - heightAt(v, v.x, (X - X0) / TS) * k, "pp-b", 300);
    s += dot(px, y1 - y * k, 5.5, "pp-b pp-full") + dot(tx, y2 - y * k, 5.5, "pp-b pp-full") + text(X0 + 4, 13, "the string now", "start", "pp-small") + text(X0 + 4, 129, "this place at all times", "start", "pp-small pp-on");
    if (Math.abs(v.omega) > 0.01) { const d = Math.sign(v.omega) * 22; s += text(286, 13, "the wave runs", "end", "pp-small") + arrow(316 - d, 9, 316 + d, 9, "pp-c pp-thick"); }
    return s;
  },
  says(v) {
    if (Math.abs(v.omega) < 0.01) return "With ω = 0 nothing changes in time: the string keeps its shape, and the wave does not run.";
    return `The wave runs to the ${v.omega > 0 ? "right" : "left"} at ${say(Math.abs(v.omega) / v.k, "m/s")}. This place goes up and down once every ${say(TAU / Math.abs(v.omega), "s")}, and never moves along.`;
  },
  handle: { at: (v) => [X0 + v.x * XM, 58 - heightAt(v) * 6.4], drag: (x, _y, v) => ({ ...v, x: (x - X0) / XM }) },
  guesses: [
    { ask: "Give ω a minus sign and change nothing else. What does the wave do?", from: { x: 1, t: 1, omega: 2, k: 5, A: 4, phi: 0 }, to: { x: 1, t: 1, omega: -2, k: 5, A: 4, phi: 0 }, tell: "It runs the other way, just as fast. With kx − ωt a crest moves to larger x as t grows; with kx + ωt it moves to smaller x." },
    { ask: "Go half a wavelength further along the string. How does that place move, compared with this one?", from: { x: 1, t: 1, omega: 2, k: 5, A: 4, phi: 0 }, to: { x: 1.63, t: 1, omega: 2, k: 5, A: 4, phi: 0 }, tell: "Just as far, but always the opposite way: when one is up, the other is down. A whole wavelength further on, they would move together." },
  ],
};

// ---------- a wheel that makes a wave ----------
export const omegaK = ({ omega, k }: Values): number => omega / k;
const wheel: Live = {
  id: "wave-wheel", entries: ["wave-speed-angular"], title: "A wheel that shakes a string", w: 360, h: 206, moves: true, keeps: true,
  caption: "A wheel turns at true speed, and its pin shakes the end of a long string up and down (dashed line). Along the string the drawing is to scale. The green marks run with the wave and are one radian of the wheel's turning apart. So ω of them leave the wheel in each second, and k of them fill one metre.",
  controls: [
    { s: "omega", name: "angular frequency: how fast the wheel turns", unit: "rad/s", min: 0.5, max: 6, step: 0.1, start: 3 },
    { s: "k", name: "wave number: how tightly the waves are packed", unit: "rad/m", min: 4, max: 20, step: 0.1, start: 8 },
  ],
  still: 0.4,
  finds: { "wave-speed-angular": omegaK },
  draw(v, t, kept) {
    const cx = 46, y0 = 66, R = 34, x0 = 100, M = 160, a = v.omega * t, end = 352, V = omegaK(v), y = 172;
    let s = dot(cx, y0, R, "pp-line") + line(cx, y0, cx + R * Math.cos(a), y0 - R * Math.sin(a), "pp-b") + dot(cx + R * Math.cos(a), y0 - R * Math.sin(a), 5, "pp-b pp-full") + line(cx + R * Math.cos(a), y0 - R * Math.sin(a), x0, y0 - R * Math.sin(a), "pp-thin pp-dash") + line(x0, y0, end, y0, "pp-thin");
    if (kept) s += curve(x0, end, (x) => y0 - R * Math.sin(kept.omega * t - (kept.k * (x - x0)) / M), "pp-thin pp-kept", 240);
    s += curve(x0, end, (x) => y0 - R * Math.sin(a - (v.k * (x - x0)) / M), "pp-a", 260) + dot(x0, y0 - R * Math.sin(a), 4, "pp-a pp-full");
    for (let x = ((a % 1) / v.k) * M; x <= end - x0; x += M / v.k) s += line(x0 + x, y0 + R + 6, x0 + x, y0 + R + 16, "pp-c");
    s += line(x0, 126, x0 + M, 126, "pp-line") + line(x0, 122, x0, 130, "pp-line") + line(x0 + M, 122, x0 + M, 130, "pp-line") + text(x0 + M + 7, 131, "1 m", "start", "pp-small");
    s += text(8, y - 4, "in one second", "start", "pp-small") + text(8, y + 13, "the wave runs", "start", "pp-small") + arrow(x0, y, x0 + V * M, y, "pp-a pp-thick", Math.min(9, V * M * 0.6)) + line(x0, y - 7, x0, y + 7, "pp-line");
    if (kept) s += line(x0, y + 16, x0 + omegaK(kept) * M, y + 16, "pp-line pp-kept") + text(Math.min(x0 + omegaK(kept) * M + 6, 312), y + 21, "before", "start", "pp-small pp-on");
    return s + text(cx, 126, `${say(v.omega, "", 3)} rad`, "middle", "pp-small") + text(cx, 141, "each second", "middle", "pp-small");
  },
  says: (v) => `One turn of the wheel takes ${say(TAU / v.omega, "s")} and sends out one whole wave, ${say(TAU / v.k, "m")} long. The length divided by the time gives the speed.`,
  guesses: [
    { ask: "The wheel turns as before, but the waves are packed twice as tightly. Do they run faster or slower?", from: { omega: 4, k: 6 }, to: { omega: 4, k: 12 }, tell: "Half as fast. In each second the wheel still sends out the same number of waves, but each of them is only half as long." },
    { ask: "Turn the wheel twice as fast, and pack the waves twice as tightly. What about the speed?", from: { omega: 2.5, k: 7 }, to: { omega: 5, k: 14 }, tell: "It stays the same. This is what happens when you shake one and the same string faster: the string sets the speed, so the waves must get shorter." },
  ],
};

// ---------- a pulse on a string ----------
/** Speed in m/s, for a tension in newtons and a linear density in grams per metre. */
export const stringV = ({ F_T, mu }: Values): number => Math.sqrt(F_T / (mu / 1000));
const plucked: Live = {
  id: "string-pulse", entries: ["wave-speed-string"], title: "Race a pulse along the string", w: 360, h: 176, moves: true, keeps: true,
  caption: "A weight pulls the string tight. A pulse runs along the 2 metres to the pulley, 500 times slower than real. The brown line shows how far it gets in one thousandth of a second. The height of the pulse is enlarged. A heavier string is drawn thicker, and a stronger pull as a larger weight.",
  controls: [
    { s: "F_T", name: "tension: how strongly the string is pulled", unit: "N", min: 20, max: 200, step: 1, start: 50 },
    { s: "mu", name: "linear density: mass of each metre", unit: "g/m", min: 0.3, max: 6, step: 0.1, start: 3 },
  ],
  still: 2,
  finds: { "wave-speed-string": stringV },
  draw(v, t, kept) {
    const x0 = 26, y0 = 62, M = 140, go = (q: Values): number => (stringV(q) / 500) * M, slow = Math.min(go(v), kept ? go(kept) : Infinity), u = t % (280 / slow + 0.6), at = (q: Values): number => x0 + Math.min(u * go(q), 300);
    const shape = (q: Values, cls: string, thick: number): string => clip(`string-${thick > 0 ? "a" : "b"}`, x0, 0, 2 * M, y0 + 6, curve(x0, x0 + 2 * M, (x) => y0 - 30 * Math.exp(-(((x - at(q)) / 8) ** 2)), cls, 280).replace("/>", thick ? ` style="stroke-width:${n(thick)}"/>` : "/>"));
    let s = line(x0, y0 - 14, x0, y0 + 14, "pp-ground") + (kept ? shape(kept, "pp-thin pp-kept", 0) : "") + shape(v, "pp-a", 1 + v.mu / 1.6);
    const px = x0 + 2 * M, h = 10 + v.F_T * 0.3, V = stringV(v);
    s += line(px, y0, px + 9, y0, "pp-a") + dot(px + 9, y0 + 11, 11, "pp-wheel") + line(px + 20, y0 + 11, px + 20, y0 + 28, "pp-a") + box(px + 6, y0 + 28, 32, h) + line(x0, 104, x0 + 2 * M, 104, "pp-line");
    for (const m of [0, 1, 2]) s += line(x0 + m * M, 100, x0 + m * M, 108, "pp-line") + text(x0 + m * M, 122, `${m}${m ? " m" : ""}`, m < 2 ? "middle" : "end", "pp-small");
    s += line(x0, 90, x0 + (V / 1000) * M, 90, "pp-b pp-thick") + line(x0 + (V / 1000) * M, 84, x0 + (V / 1000) * M, 96, "pp-b") + text(x0 + (V / 1000) * M + 7, 95, "in 1 ms", "start", "pp-small pp-on");
    return s + text(x0, 156, kept ? "dotted: before" : "", "start", "pp-small");
  },
  says: (v) => `It takes ${say(2000 / stringV(v), "ms")} to run these two metres. A hard or a gentle shake makes no difference to that, as long as the string is only slightly tilted.`,
  guesses: [
    { ask: "Pull the string twice as hard. Does the pulse run twice as fast?", from: { F_T: 50, mu: 3 }, to: { F_T: 100, mu: 3 }, tell: "No, 1.41 times as fast, which is √2. For twice the speed the pull must be four times as strong." },
    { ask: "Take a string nine times as heavy, pulled just as hard. How much slower is the pulse?", from: { F_T: 50, mu: 0.6 }, to: { F_T: 50, mu: 5.4 }, tell: "Three times slower. The same pull has nine times as much mass to move, and the root of nine is three." },
  ],
};

// ---------- the energy of a wave on a string ----------
/** Joules in each metre, on average: linear density in g/m, amplitude in cm. */
export const perMetre = ({ mu, A, omega }: Values): number => ((mu / 1000) * (A / 100) ** 2 * omega ** 2) / 2;
function carried(o: { id: string; entry: string; title: string; caption: string; last: Live["controls"][number]; long: (v: Values) => number; speed: (v: Values) => number; piece: (v: Values) => [number, number]; mark: string; says: Live["says"]; find: (v: Values) => number; guesses: Live["guesses"] }): Live {
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 232, moves: true, caption: o.caption,
    controls: [
      { s: "A", name: "amplitude: height of the wave", unit: "cm", min: 1, max: 5, step: 0.1, start: 4 },
      { s: "omega", name: "angular frequency: how quick the shaking is", unit: "rad/s", min: 100, max: 400, step: 5, start: 350 },
      o.last,
      { s: "mu", name: "linear density: mass of each metre of string", unit: "g/m", min: 10, max: 50, step: 1, start: 35, more: true },
    ],
    still: 0,
    finds: { [o.entry]: o.find },
    draw(v, t) {
      const x0 = 12, M = 168, y0 = 46, g = 192, k = 4.6, L = o.long(v), go = (o.speed(v) * t) / 200, ph = (x: number): number => (TAU * ((x - x0) / M - go)) / L, e = (x: number): number => 2 * perMetre(v) * Math.cos(ph(x)) ** 2, [a, b] = o.piece(v), end = x0 + 2 * M;
      let s = line(x0, y0, end, y0, "pp-thin") + curve(x0, end, (x) => y0 - 5.6 * v.A * Math.sin(ph(x)), "pp-a", 300);
      s += area([[x0 + a * M, g], ...range(a, b, 80).map((m): P => [x0 + m * M, g - k * e(x0 + m * M)]), [x0 + b * M, g]], "pp-area-b") + curve(x0, end, (x) => g - k * e(x), "pp-b", 300) + line(x0, g, end, g, "pp-line");
      for (const q of [a, b]) s += line(x0 + q * M, g, x0 + q * M, 106, "pp-c pp-dash");
      for (const m of [0, 1, 2]) s += line(x0 + m * M, g, x0 + m * M, g + 5, "pp-line") + text(x0 + m * M, g + 20, `${m}${m ? " m" : ""}`, m === 2 ? "end" : m ? "middle" : "start", "pp-small");
      s += line(end + 1, g, end + 1, g - 20 * k, "pp-line") + line(end - 3, g - 10 * k, end + 5, g - 10 * k, "pp-line") + line(end - 3, g - 20 * k, end + 5, g - 20 * k, "pp-line");
      return s + text(x0, 90, "energy along the string", "start", "pp-small") + text(end + 8, 90, "marks: 10 J in each metre", "end", "pp-small") + text(Math.max(x0 + b * M, x0 + 96), 228, o.mark, "end", "pp-small");
    },
    says: o.says, guesses: o.guesses,
  };
}
const power: Live = carried({
  id: "wave-power", entry: "wave-power-string", title: "How much does a wave carry?",
  caption: "Top: a wave runs to the right along a string, played 200 times slower than real, with its height enlarged. Bottom: where its energy sits. It comes in lumps that run with the wave. The shaded piece is as long as the way the wave runs in a hundredth of a second, so on average its energy passes the right green line in that time.",
  last: { s: "v", name: "speed of the wave", unit: "m/s", min: 20, max: 60, step: 1, start: 50 },
  long: (v) => (TAU * v.v) / v.omega, speed: (v) => v.v, piece: (v) => [1.8 - v.v / 100, 1.8], mark: "one hundredth of a second", find: (v) => perMetre(v) * v.v,
  says: (v) => `On average each metre of the string holds ${say(perMetre(v), "J", 2)}, and ${say(v.v, "m")} of string deliver their energy in each second.`,
  guesses: [
    { ask: "Shake the string twice as wide. How much more power does the wave carry?", from: { mu: 35, A: 2, omega: 350, v: 50 }, to: { mu: 35, A: 4, omega: 350, v: 50 }, tell: "Four times as much. Every piece of the string moves twice as fast, and is tilted twice as steeply, and the energy goes with the square of both." },
    { ask: "Shake twice as wide, but only half as quickly. More power or less?", from: { mu: 35, A: 2, omega: 380, v: 50 }, to: { mu: 35, A: 4, omega: 190, v: 50 }, tell: "The same. The pieces of string reach the same top speed as before, and that is what counts. The wave is now twice as long." },
  ],
});
const lump: Live = carried({
  id: "wave-energy", entry: "wave-energy-per-wavelength", title: "The energy in one wave",
  caption: "Top: a wave runs to the right along a string, played 200 times slower than real, with its height enlarged. Bottom: where its energy sits. The shaded piece is one wavelength long, and its area is the energy that the formula gives. The energy is largest where the string crosses its rest line, and zero at the crests.",
  last: { s: "lambda", name: "wavelength", unit: "m", min: 0.3, max: 2, step: 0.01, start: 1 },
  long: (v) => v.lambda, speed: (v) => (v.omega * v.lambda) / TAU, piece: (v) => [0, v.lambda], mark: "one wavelength", find: (v) => perMetre(v) * v.lambda,
  says: (v) => `Each metre holds ${say(perMetre(v), "J", 2)} on average. As the wave runs on, energy leaves the shaded piece on the right and as much comes in on the left.`,
  guesses: [
    { ask: "Make the wave twice as long, with the same height and the same rhythm. Is there more energy in one wave?", from: { mu: 35, A: 3, omega: 300, lambda: 0.8 }, to: { mu: 35, A: 3, omega: 300, lambda: 1.6 }, tell: "Twice as much, but only because there is twice as much string in it. Each metre holds what it held before." },
    { ask: "Make the wave half as high, but four times as long. What happens to its energy?", from: { mu: 35, A: 4, omega: 300, lambda: 0.4 }, to: { mu: 35, A: 2, omega: 300, lambda: 1.6 }, tell: "It stays the same. Half the height leaves a quarter of the energy in each metre, and there are four times as many metres." },
  ],
});

// ---------- a wave that spreads out ----------
export const sphere = ({ P, r }: Values): number => P / (4 * Math.PI * r * r);
/** The front of a panel, with this many dots spread evenly over it. */
const face = (x: number, y: number, size: number, dots: number, cls: string): string => box(x, y, size, size, "pp-frame") + range(0, Math.round(dots), Math.max(1, Math.round(dots))).slice(1).map((i) => dot(x + 4 + (size - 8) * ((0.5 + i * 0.7548776662) % 1), y + 4 + (size - 8) * ((0.5 + i * 0.5698402910) % 1), 1.8, `${cls} pp-full`)).join("");
/** Rays from a source, spread evenly, as far as x = end. */
const rays = (x: number, y: number, end: number, half: number, by: number): string => range(-half, half, (2 * half) / by).map((q) => line(x, y, x + (end - x), y + (end - x) * Math.tan(q * DEG), "pp-thin")).join("");
const spreading: Live = {
  id: "sphere", entries: ["intensity-spherical"], title: "Walk away from the source", w: 360, h: 216, moves: false, keeps: true,
  caption: "Left: a source that sends out waves evenly in all directions, with a few of its rays, seen from the side. The brown line is a panel of one square metre, held at the distance r. Right: the same panel seen from the front. Each dot stands for 0.05 W on each square metre at that distance. The panel is counted as if all of it were at the distance r and faced the source. Nothing is lost on the way.",
  controls: [
    { s: "r", name: "distance from the source", unit: "m", min: 1, max: 4, step: 0.05, start: 2 },
    { s: "P", name: "power of the source", unit: "W", min: 20, max: 100, step: 1, start: 60 },
  ],
  finds: { "intensity-spherical": sphere },
  draw(v, _t, kept) {
    const x0 = 16, y0 = 96, M = 42, r = v.r * M;
    let s = clip("fan", 0, 8, 196, 172, rays(x0, y0, 196, 40, 8)) + dot(x0, y0, 6, "pp-b pp-full") + arc(x0, y0, r, -30 * DEG, 30 * DEG, "pp-front");
    if (kept) s += line(x0 + kept.r * M, y0 - M / 2, x0 + kept.r * M, y0 + M / 2, "pp-line pp-kept");
    s += line(x0 + r, y0 - M / 2, x0 + r, y0 + M / 2, "pp-b pp-thick") + line(x0, 188, x0 + 4 * M, 188, "pp-line") + [0, 1, 2, 3, 4].map((m) => line(x0 + m * M, 188, x0 + m * M, 193, "pp-line") + text(x0 + m * M, 208, `${m}${m === 4 ? " m" : ""}`, "middle", "pp-small")).join("");
    return s + face(212, 26, 136, sphere(v) / 0.05, "pp-b") + text(280, 18, "the panel from the front", "middle", "pp-small") + text(280, 182, `${Math.round(sphere(v) / 0.05)} dots`, "middle", "pp-small") + (kept ? text(280, 202, `before: ${Math.round(sphere(kept) / 0.05)}`, "middle", "pp-small") : "");
  },
  says: (v) => `At this distance the whole power is spread over a sphere of ${say(4 * Math.PI * v.r * v.r, "m^2")}. One square metre gets only its share of it.`,
  handle: { at: (v) => [16 + v.r * 42, 96], drag: (x, _y, v) => ({ ...v, r: (x - 16) / 42 }) },
  guesses: [
    { ask: "Go twice as far away. How much still falls on the panel?", from: { r: 1.5, P: 80 }, to: { r: 3, P: 80 }, tell: "A quarter. The rays have spread twice as far apart both sideways and up and down, so the same power covers four times the area." },
    { ask: "At twice the distance, how strong a source gives the panel as much as before?", from: { r: 2, P: 25 }, to: { r: 4, P: 100 }, tell: "Four times as strong. Twice the power would make up for only half of what the distance took away." },
  ],
};
export const further = ({ I_1, r_1, r_2 }: Values): number => I_1 * (r_1 / r_2) ** 2;
const distances: Live = {
  id: "two-distances", entries: ["intensity-distance"], title: "One more metre", w: 360, h: 236, moves: false,
  caption: "Top: a small source of sound that is heard equally in all directions, and two panels of one square metre at the distances r₁ and r₂, seen from the side. Bottom: both panels from the front. Each dot stands for 0.05 W on each square metre at that distance. Each panel is counted as if all of it were at its distance and faced the source. No sound is lost or reflected.",
  controls: [
    { s: "r_1", name: "first distance", unit: "m", min: 1, max: 6, step: 0.1, start: 2 },
    { s: "r_2", name: "second distance", unit: "m", min: 1, max: 6, step: 0.1, start: 4 },
    { s: "I_1", name: "intensity at the first distance", unit: "W/m^2", min: 0.2, max: 1, step: 0.05, start: 1 },
  ],
  finds: { "intensity-distance": further },
  draw(v) {
    const x0 = 18, y0 = 40, M = 54, at = (r: number): number => x0 + r * M;
    let s = clip("fan", 0, 0, 360, 80, rays(x0, y0, 352, 40, 10)) + dot(x0, y0, 6, "pp-line pp-full") + line(x0, 82, at(6), 82, "pp-line") + range(0, 6, 6).map((m) => line(at(m), 82, at(m), 87, "pp-line") + text(at(m), 101, `${m}${m === 6 ? " m" : ""}`, "middle", "pp-small")).join("");
    s += line(at(v.r_1), y0 - M / 2, at(v.r_1), y0 + M / 2, "pp-a pp-thick") + line(at(v.r_2), y0 - M / 2, at(v.r_2), y0 + M / 2, "pp-b pp-thick pp-dash");
    const show = (x: number, i: string, I: number, cls: string): string => face(x, 112, 100, I / 0.05, cls) + text(x + 50, 229, `at ${sym("r", i)}`, "middle", "pp-small");
    return s + show(52, "1", v.I_1, "pp-a") + show(208, "2", further(v), "pp-b") + text(104 + 52 + 26, 166, "→", "middle");
  },
  says(v) {
    const q = v.r_2 / v.r_1;
    if (Math.abs(q - 1) < 1e-9) return "The two panels are at the same distance and get the same.";
    return `The second panel is ${times(q)} times as far away as the first, so the sound that falls on it is spread over ${times(q * q)} times the area.`;
  },
  handle: { at: (v) => [18 + v.r_2 * 54, 40], drag: (x, _y, v) => ({ ...v, r_2: (x - 18) / 54 }) },
  guesses: [
    { ask: "One step back, from 1 m to 2 m, takes away three quarters of the sound. What does the same step take away from 5 m to 6 m?", from: { r_1: 1, r_2: 2, I_1: 1 }, to: { r_1: 5, r_2: 6, I_1: 1 }, tell: "Less than a third: 69% is left. What counts is not how many metres you add, but how many times as far away you are." },
    { ask: "Go to half the distance. How much stronger is the sound?", from: { r_1: 4, r_2: 4, I_1: 0.5 }, to: { r_1: 4, r_2: 2, I_1: 0.5 }, tell: "Four times as strong. The rays are crowded twice as closely in both directions across." },
  ],
};

// ---------- two waves in and out of step ----------
export const together = ({ A, phi }: Values): number => 2 * A * Math.cos((phi * DEG) / 2);
const stepping: Live = {
  id: "two-waves", entries: ["interference-amplitude"], title: "Slide one wave along the other", w: 360, h: 220, unit: "cm", moves: true, keeps: true,
  caption: "Top: two equal waves on the same string, one dashed and one dotted. The green line shows how far one is shifted against the other: φ is its share of a whole wave, which counts as 360°. Bottom: what the string really does, the sum of both, at the same scale. Heights are enlarged. A new wave passes about every 8 seconds here; the formula holds for any speed.",
  controls: [
    { s: "phi", name: "phase difference: how far out of step", unit: "deg", min: 0, max: 360, step: 5, start: 60 },
    { s: "A", name: "amplitude of each wave", unit: "cm", min: 1, max: 5, step: 0.1, start: 4 },
  ],
  still: 0,
  finds: { "interference-amplitude": together },
  draw(v, t, kept) {
    const x0 = 30, end = 348, L = 212, k = 5.4, y1 = 58, y2 = 154, go = t * 0.12 * TAU, p = v.phi * DEG, wave = (x: number, q: number): number => k * v.A * Math.sin((TAU * (x - x0)) / L - go + q), R = Math.abs(together(v)) * k;
    let s = line(x0, y1, end, y1, "pp-thin") + line(x0, y2, end, y2, "pp-thin") + curve(x0, end, (x) => y1 - wave(x, 0), "pp-b pp-dash", 200) + curve(x0, end, (x) => y1 - wave(x, p), "pp-c pp-dots", 200);
    const crest = x0 + (((0.25 + go / TAU) % 1) + 1) * L, back = (v.phi / 360) * L, far = crest > end - 4 ? crest - L : crest;
    s += clip("ahead", x0, 0, end - x0, 28, line(far, 22, far - back, 22, "pp-c") + line(far, 17, far, 27, "pp-c") + line(far - back, 17, far - back, 27, "pp-c")) + text((far + Math.max(x0, far - back)) / 2, 15, sym("φ"), "middle", "pp-on");
    if (kept) s += curve(x0, end, (x) => y2 - k * together(kept) * Math.sin((TAU * (x - x0)) / L - go + (kept.phi * DEG) / 2), "pp-thin pp-kept", 200);
    s += curve(x0, end, (x) => y2 - k * together(v) * Math.sin((TAU * (x - x0)) / L - go + p / 2), "pp-a pp-thick", 200);
    s += line(x0 - 6, y1, x0 - 6, y1 - k * v.A, "pp-line") + line(x0 - 10, y1, x0 - 2, y1, "pp-line") + line(x0 - 10, y1 - k * v.A, x0 - 2, y1 - k * v.A, "pp-line") + text(x0 - 13, y1 + 5, sym("A"), "end");
    if (R > 3) s += text(x0 - 11, y2 + 5, sym("A", "R"), "end") + line(x0, y2 - R, end, y2 - R, "pp-thin pp-dash") + line(x0, y2 + R, end, y2 + R, "pp-thin pp-dash") + line(x0 - 6, y2, x0 - 6, y2 - R, "pp-a") + line(x0 - 10, y2 - R, x0 - 2, y2 - R, "pp-a") + line(x0 - 10, y2, x0 - 2, y2, "pp-a");
    return s + text(4, 97, "the sum", "start", "pp-small pp-on");
  },
  says(v) {
    const r = Math.abs(together(v)) / v.A, sign = v.phi > 180 ? " The formula gives a minus sign here; the amplitude is the size alone." : "";
    if (r < 1e-9) return "Exactly half a wave out of step: crest meets trough everywhere, and nothing is left.";
    if (r > 2 - 1e-9) return `${v.phi > 180 ? "One whole wave out of step is the same as in step" : "In step"}: crest meets crest, and the sum is twice as high as one wave.${sign}`;
    if (r > 1.995) return `Not quite in step, but nearly: the sum is only a little less than twice as high as one of the waves.${sign}`;
    if (Math.abs(r - 1) < 1e-9) return `The sum is as high as one of the waves alone.${sign}`;
    return `The sum is ${times(r)} times as high as one of the waves${r < 1 ? ": together they make less than one alone" : ""}.${sign}`;
  },
  guesses: [
    { ask: "Slide one wave along by a third of a wavelength. How much of the double height is left?", from: { phi: 0, A: 4 }, to: { phi: 120, A: 4 }, tell: "Half of it: the two waves together are only as high as one of them alone. The cosine of half of 120° is a half." },
    { ask: "A little further, to half a wavelength. What is left now?", from: { phi: 120, A: 4 }, to: { phi: 180, A: 4 }, tell: "Nothing. Two waves have made no wave. From a third of a wavelength to a half, the sum falls all the way from the height of one wave to zero." },
    { ask: "And on to a whole wavelength?", from: { phi: 180, A: 4 }, to: { phi: 360, A: 4 }, tell: "Everything is back, twice as high as one wave. Waves that are a whole wavelength apart are in step again." },
  ],
};

// ---------- a standing wave ----------
export const standsAt = (v: Values, x = v.x, t = v.t): number => 2 * v.A * Math.sin(v.k * x) * Math.cos(v.omega * t);
const stands: Live = {
  id: "standing", entries: ["standing-wave"], title: "Two waves that go nowhere", w: 360, h: 230, unit: "cm", moves: true, runs: "t",
  caption: "Top: two equal waves, the dashed one running to the right and the dotted one to the left. Bottom: their sum, which is what the string does. The thin dashed lines show how far each place can swing. The black dots are places that never move, called nodes. Heights are enlarged; time runs at true speed.",
  controls: [
    { s: "x", name: "place along the string", unit: "m", min: 0, max: 3, step: 0.01, start: 1.2 },
    { s: "t", name: "time", unit: "s", min: 0, max: 10, step: 0.05, start: 0.35 },
    { s: "k", name: "wave number: how tightly the waves are packed", unit: "rad/m", min: 2, max: 12, step: 0.1, start: 4 },
    { s: "omega", name: "angular frequency: how quick the rhythm is", unit: "rad/s", min: 1, max: 6, step: 0.1, start: 2 },
    { s: "A", name: "amplitude of each wave", unit: "cm", min: 1, max: 5, step: 0.1, start: 4, more: true },
  ],
  finds: { "standing-wave": (v) => standsAt(v) },
  draw(v) {
    const x0 = 22, M = 107, end = x0 + 3 * M, y1 = 44, y2 = 142, k = 5.4, X = (x: number): number => (x - x0) / M, at = x0 + v.x * M, y = y2 - standsAt(v) * k;
    let s = line(x0, y1, end, y1, "pp-thin") + line(x0, y2, end, y2, "pp-thin") + curve(x0, end, (x) => y1 - k * v.A * Math.sin(v.k * X(x) - v.omega * v.t), "pp-b pp-dash", 240) + curve(x0, end, (x) => y1 - k * v.A * Math.sin(v.k * X(x) + v.omega * v.t), "pp-c pp-dots", 240);
    for (const q of [1, -1]) s += curve(x0, end, (x) => y2 - q * 2 * v.A * k * Math.sin(v.k * X(x)), "pp-thin pp-dash", 240);
    s += line(at, y2 - 54, at, y2 + 54, "pp-b pp-dots") + curve(x0, end, (x) => y2 - k * standsAt(v, X(x)), "pp-a pp-thick", 240);
    for (let i = 0; (i * Math.PI) / v.k <= 3; i++) s += dot(x0 + ((i * Math.PI) / v.k) * M, y2, 4, "pp-line pp-full");
    return s + dot(at, y, 5.5, "pp-b pp-full") + [0, 1, 2, 3].map((m) => line(x0 + m * M, 202, x0 + m * M, 208, "pp-line") + text(x0 + m * M, 223, `${m}${m === 3 ? " m" : ""}`, "middle", "pp-small")).join("") + line(x0, 202, end, 202, "pp-line");
  },
  says(v) {
    const r = Math.abs(Math.sin(v.k * v.x)), d = say(Math.PI / v.k, "m");
    return (r < 0.05 ? "This place is a node, or very nearly: here the two waves cancel at every moment." : r > 0.98 ? "This place is about halfway between two nodes, where the string swings most." : `This place swings by up to ${say(2 * v.A * r, "cm")} to each side.`) + ` The nodes are ${d} apart, half a wavelength.`;
  },
  handle: { at: (v) => [22 + v.x * 107, 142 - standsAt(v) * 5.4], drag: (x, _y, v) => ({ ...v, x: (x - 22) / 107 }) },
  guesses: [
    { ask: "Wait a quarter of a cycle from the moment of the widest swing. Where is the string?", from: { x: 1.2, t: 0, k: 4, omega: 2, A: 4 }, to: { x: 1.2, t: 0.8, k: 4, omega: 2, A: 4 }, tell: "Flat, or very nearly, everywhere at once: the two waves are opposite now and cancel along the whole string. But the string is moving at its fastest, and swings through to the other side." },
    { ask: "Two waves run past the place 0.79 m from the first node. How far does the string swing there?", from: { x: 0.4, t: 0.35, k: 4, omega: 2, A: 4 }, to: { x: 0.79, t: 0.35, k: 4, omega: 2, A: 4 }, tell: "Hardly at all: this is the next node. Whenever one wave lifts the string here, the other pushes it down by as much." },
  ],
};

// ---------- waves that fit on a string or in a tube ----------
type Holder = "string" | "open" | "closed";
/** The length of one whole wave: n halves of it fill the string or the open tube, n quarters the closed tube. */
export const whole = (kind: Holder, { n, L }: Values): number => ((kind === "closed" ? 4 : 2) * L) / n;
/** How far the string or the air can swing at a share u of its length, compared with the most. */
export const swingAt = (kind: Holder, { n }: Values, u: number): number => (kind === "open" ? Math.cos(n * Math.PI * u) : Math.sin(((kind === "closed" ? 0.5 : 1) * n) * Math.PI * u));
function fitting(o: { kind: Holder; notes: boolean; id: string; entry: string; title: string; caption: string; L: [number, number, number]; v?: [number, number, number]; slow: number; says: Live["says"]; guesses: Live["guesses"] }): Live {
  const { kind, notes } = o, closed = kind === "closed", tube = kind !== "string", most = closed ? 7 : 6, name = tube ? "tube" : "string", f = (v: Values): number => v.v / whole(kind, v);
  const longest = notes ? 0 : (closed ? 4 : 2) * o.L[1], top = notes ? (most * o.v![1]) / ((closed ? 4 : 2) * o.L[0]) : 0;
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 206, moves: notes, keeps: true, caption: o.caption,
    controls: [
      { s: "n", name: closed ? "quarter waves in the tube (odd numbers only)" : `half waves ${tube ? "in the tube" : "on the string"}`, unit: "", min: 1, max: most, step: closed ? 2 : 1, start: closed ? 3 : 2, whole: true },
      { s: "L", name: `length of the ${name}`, unit: "m", min: o.L[0], max: o.L[1], step: 0.01, start: o.L[2] },
      ...(notes ? [{ s: "v", name: tube ? "speed of sound in the air" : "speed of waves on the string", unit: "m/s", min: o.v![0], max: o.v![1], step: 1, start: o.v![2] }] : []),
    ],
    still: 0.12,
    finds: { [o.entry]: notes ? f : (v) => whole(kind, v) },
    draw(v, t, kept) {
      const x0 = 20, M = 320 / o.L[1], w = v.L * M, y0 = 50, c = notes ? Math.cos(TAU * ((f(v) * t) / o.slow)) : 1, at = (q: number): number => swingAt(kind, v, q);
      let s = "";
      if (tube) {
        const kk = ((closed ? 0.5 : 1) * v.n * Math.PI) / w, far = Math.min(8, 0.6 / kk), many = Math.max(6, Math.round(w / 10));
        s += line(x0, y0 - 27, x0 + w, y0 - 27, "pp-ground") + line(x0, y0 + 27, x0 + w, y0 + 27, "pp-ground") + (closed ? line(x0, y0 - 28, x0, y0 + 28, "pp-a pp-thick") : "");
        for (const q of range(closed ? 0.5 / many : 0, 1, many)) s += line(x0 + q * w + far * c * at(q), y0 - 23, x0 + q * w + far * c * at(q), y0 + 23, "pp-thin");
      } else s += line(x0, y0, x0 + w, y0, "pp-thin") + line(x0, y0 - 16, x0, y0 + 16, "pp-ground") + line(x0 + w, y0 - 16, x0 + w, y0 + 16, "pp-ground");
      for (const q of [1, -1]) s += curve(x0, x0 + w, (x) => y0 - q * 21 * at((x - x0) / w), q > 0 && tube ? "pp-b" : "pp-b pp-dash", 120);
      if (!tube) s += curve(x0, x0 + w, (x) => y0 - 21 * c * at((x - x0) / w), "pp-a pp-thick", 120);
      const parts = Math.max(1, Math.round(v.n)), step = w / v.n; // from one still place to the next
      for (let i = 0; i <= parts; i++) { const x = kind === "open" ? x0 + (i + 0.5) * step : closed ? x0 + 2 * i * step : x0 + i * step; if (x <= x0 + w + 0.5 && x > x0 - 1) s += dot(x, y0, 4, "pp-line pp-full"); }
      if (kept) s += line(x0 + kept.L * M, y0 - 36, x0 + kept.L * M, y0 + 36, "pp-line pp-kept");
      if (!notes) {
        const k = 316 / longest, bar = (y: number, label: string, long: number, piece: number, cls: string): string => text(x0, y - 6, label, "start", "pp-small") + box(x0, y, long * k, 14, cls) + range(1, 40, 39).filter((i) => i * piece < long - 1e-6).map((i) => line(x0 + i * piece * k, y, x0 + i * piece * k, y + 14, "pp-line")).join("") + box(x0, y, long * k, 14, "pp-frame"), p = v.L / v.n;
        s += bar(112, `the ${name}: ${say(v.L, "m")}`, v.L, p, "pp-block") + bar(158, `one whole wave: ${say(whole(kind, v), "m")}`, whole(kind, v), p, "pp-area-b");
        if (kept) s += line(x0 + whole(kind, kept) * k, 152, x0 + whole(kind, kept) * k, 178, "pp-line pp-kept");
        return s + line(x0, 194, x0 + k * (closed ? 1 : longest > 3 ? 1 : 0.5), 194, "pp-line") + [0, closed || longest > 3 ? 1 : 0.5].map((m) => line(x0 + m * k, 190, x0 + m * k, 198, "pp-line")).join("") + text(x0 + k * (closed || longest > 3 ? 1 : 0.5) + 8, 199, closed || longest > 3 ? "1 m" : "0.5 m", "start", "pp-small");
      }
      const k = 316 / top, y = 168, one = f({ ...v, n: 1 });
      s += text(x0, 104, "all the frequencies that fit", "start", "pp-small") + line(x0, y, x0 + 318, y, "pp-line");
      for (let i = 1; i * one <= top * 1.0001; i++) s += closed && i % 2 === 0 ? (one * k > 3.5 ? text(x0 + i * one * k, y - 3, "×", "middle", "pp-small") : "") : line(x0 + i * one * k, y, x0 + i * one * k, y - 22, "pp-line");
      for (const q of [0, 0.5, 1]) s += line(x0 + q * 316, y, x0 + q * 316, y + 5, "pp-line") + text(x0 + q * 316, y + 21, `${say(q * top, "", 4)}${q === 1 ? " Hz" : ""}`, q === 1 ? "end" : "middle", "pp-small");
      if (kept) s += line(x0 + f(kept) * k, y + 4, x0 + f(kept) * k, y - 40, "pp-line pp-kept");
      const X = x0 + f(v) * k;
      return s + line(X, y, X, y - 36, "pp-a pp-thick") + text(X + (X > 300 ? -7 : 7), y - 30, `${sym("n")} = ${say(v.n)}`, X > 300 ? "end" : "start", "pp-small pp-on");
    },
    says: o.says, guesses: o.guesses,
  };
}
const TUBE = "The brown lines show how far the air can swing at each place, and the grey lines are layers of air, both much enlarged. At the dots the air stays still. The wave is drawn to end exactly at an open end; a real one reaches a little further.";
const NOT_EVEN = "This wave does not fit: with an even number the air would stay still at the open end. "; // can be typed in the calculator
const stringNotes: Live = fitting({
  kind: "string", notes: true, id: "string-notes", entry: "standing-wave-frequency", title: "Which notes fit on a string?", L: [1, 2.5, 2], v: [40, 100, 60], slow: 150,
  caption: "Top: a string held at both ends, its length to scale, its swing enlarged and played 150 times slower than real. The dots do not move. Bottom: every frequency at which this string can swing, as a mark on one scale. The blue mark is the one you chose.",
  says: (v) => `The marks are evenly spaced, ${say(v.v / (2 * v.L), "Hz")} apart, and that is also the lowest frequency. ${v.n < 1.5 ? "Here the whole string swings as one loop." : `Here the string swings in ${say(v.n)} loops, and between them it stays still.`}`,
  guesses: [
    { ask: "Hold the string down at its middle, so that only half of it can swing. What does it sound like now?", from: { n: 1, L: 2.4, v: 60 }, to: { n: 1, L: 1.2, v: 60 }, tell: "It swings twice as often, so the note is higher. The wave is half as long and still runs equally fast." },
    { ask: "Take a string twice as long, on which waves run twice as fast. Higher or lower?", from: { n: 2, L: 1.2, v: 45 }, to: { n: 2, L: 2.4, v: 90 }, tell: "Neither: the frequencies are the same. A wave has twice as far to go and covers it in the same time." },
  ],
});
const stringFits: Live = fitting({
  kind: "string", notes: false, id: "string-fits", entry: "standing-wave-wavelength", title: "Which waves fit on a string?", L: [1, 2.5, 2], slow: 1,
  caption: "Top: a string held at both ends, with its length to scale and its swing enlarged. The dashed lines are the limits of the swing, and the dots do not move. Bottom: the length of the string and of one whole wave, on a smaller scale, both cut into the same pieces of half a wave.",
  says: (v) => `${v.n > 1.001 ? `The string is cut into ${say(v.n)} equal pieces` : "The string is one single piece"}, and one whole wave is always two such pieces long. ${v.n < 1.5 ? "Only half of the wave is on the string." : v.n < 2.5 ? "So the wave is as long as the string." : "So the wave is shorter than the string."}`,
  guesses: [
    { ask: "Let the string swing as one single loop. How long is the wave now?", from: { n: 2, L: 1.5 }, to: { n: 1, L: 1.5 }, tell: "Twice as long as the string. One loop is only half a wave: the other half would go down where this one goes up." },
    { ask: "Take a string twice as long and let it swing in twice as many loops. What happens to the wavelength?", from: { n: 2, L: 1.2 }, to: { n: 4, L: 2.4 }, tell: "Nothing: it is the same wave on more string. Only the length of one loop counts." },
  ],
});
const openNotes: Live = fitting({
  kind: "open", notes: true, id: "open-notes", entry: "tube-open-frequency", title: "The notes of an open tube", L: [0.3, 1.5, 0.8], v: [320, 360, 343], slow: 1500,
  caption: `Top: a tube open at both ends, played 1500 times slower than real. ${TUBE} Bottom: every frequency at which it resounds; the blue mark is your choice.`,
  says: (v) => `The marks are evenly spaced, ${say(v.v / (2 * v.L), "Hz")} apart: a tube open at both ends has every whole multiple of its lowest frequency. The air always swings most at the two ends.`,
  guesses: [
    { ask: "Cut the tube in half. What happens to its lowest note?", from: { n: 1, L: 1.2, v: 343 }, to: { n: 1, L: 0.6, v: 343 }, tell: "Its frequency doubles. Short tubes sound high, long ones low." },
    { ask: "Warm the air from 0 °C to 30 °C. Sound then runs at 349 m/s instead of 331 m/s. Does the tube keep its note?", from: { n: 2, L: 0.8, v: 331 }, to: { n: 2, L: 0.8, v: 349 }, tell: "No, all its notes rise by about 5%. The waves that fit are as long as before, but they run faster, so more of them pass each second." },
  ],
});
const openFits: Live = fitting({
  kind: "open", notes: false, id: "open-fits", entry: "tube-open-wavelength", title: "Waves in an open tube", L: [0.3, 1.5, 1], slow: 1,
  caption: `Top: a tube open at both ends. ${TUBE} Bottom: the length of the tube and of one whole wave, on a smaller scale, both cut into the same pieces of half a wave.`,
  says: (v) => `One whole wave is always two of the pieces long, and ${say(v.n)} of them ${v.n > 1.001 ? "fill" : "fills"} the tube. The air can move freely at both open ends, so it swings most there.`,
  guesses: [
    { ask: "In the lowest note, the air in the middle of the tube stays still. Is it still in the next one, too?", from: { n: 1, L: 1 }, to: { n: 2, L: 1 }, tell: "No, there it swings as much as at the ends. The still places are now a quarter of the way in from each end, and the wave is half as long." },
    { ask: "How long is the longest wave that fits in this tube?", from: { n: 3, L: 1.2 }, to: { n: 1, L: 1.2 }, tell: "Twice as long as the tube. Between two open ends there must be at least half a wave." },
  ],
});
const closedNotes: Live = fitting({
  kind: "closed", notes: true, id: "closed-notes", entry: "tube-closed-frequency", title: "Close one end of the tube", L: [0.3, 1.5, 0.8], v: [320, 360, 344], slow: 1500,
  caption: `Top: a tube closed on the left and open on the right, played 1500 times slower than real. ${TUBE} Bottom: every frequency at which it resounds; the blue mark is your choice. Crosses: even multiples of the lowest one, which do not fit.`,
  says: (v) => `${v.n % 2 ? "" : NOT_EVEN}The tube's lowest frequency is ${say(v.v / (4 * v.L), "Hz")}, and only odd multiples of it fit. The air cannot move at the closed end and swings most at the open one.`,
  guesses: [
    { ask: "This is the lowest note of the tube. How many times as high is the next one that fits?", from: { n: 1, L: 0.7, v: 344 }, to: { n: 3, L: 0.7, v: 344 }, tell: "Three times the frequency, not twice. With two quarters of a wave the air would have to be still at the open end, or swing at the closed end." },
    { ask: "Make the tube twice as long. What happens to its lowest note?", from: { n: 1, L: 0.6, v: 344 }, to: { n: 1, L: 1.2, v: 344 }, tell: "It drops to half the frequency. The same happens when you close one end of a tube that was open at both ends." },
  ],
});
const closedFits: Live = fitting({
  kind: "closed", notes: false, id: "closed-fits", entry: "tube-closed-wavelength", title: "Waves in a tube with one closed end", L: [0.3, 1.5, 1], slow: 1,
  caption: `Top: a tube closed on the left and open on the right. ${TUBE} Bottom: the length of the tube and of one whole wave, on a smaller scale, both cut into the same pieces of a quarter of a wave.`,
  says: (v) => (v.n % 2 ? "" : NOT_EVEN) + `One whole wave is always four of the pieces long, and ${say(v.n)} of them ${v.n > 1.001 ? "fill" : "fills"} the tube. It must be an odd number: the air is still at one end and swings most at the other.`,
  guesses: [
    { ask: "What is the longest wave that fits in this tube?", from: { n: 5, L: 1 }, to: { n: 1, L: 1 }, tell: "Four times as long as the tube: only a quarter of the wave is inside. That is how a short tube can give a low note." },
    { ask: "After that one, which is the next longest that fits?", from: { n: 1, L: 1 }, to: { n: 3, L: 1 }, tell: "One that is a third as long. A wave half as long would put two quarters into the tube, and then both ends would be still, or both would swing." },
  ],
});

// ---------- a single hump ----------
export const hump = (v: Values, x = v.x): number => v.v / 2 / Math.cosh((Math.sqrt(v.v) / 2) * (x - v.v * v.t - v.a)) ** 2;
/** Width of the hump at half its height. */
export const halfWidth = (v: Values): number => (4 * Math.acosh(Math.SQRT2)) / Math.sqrt(v.v);
const soliton: Live = {
  id: "soliton", entries: ["korteweg-de-vries-soliton"], title: "Send a hump along the water", w: 360, h: 206, moves: true, runs: "t", keeps: true,
  caption: "The surface of shallow water, seen from the side, with one hump that runs to the right. Heights and lengths are pure numbers, counted in a unit that fits the water, and heights are drawn 3.6 times larger than lengths. The brown post shows the height at the place x, and the green arrow how far the hump runs in one unit of time.",
  controls: [
    { s: "v", name: "speed of the hump", unit: "", min: 1, max: 5, step: 0.1, start: 2.5 },
    { s: "t", name: "time", unit: "", min: 0, max: 4, step: 0.05, start: 1 },
    { s: "x", name: "place of the post", unit: "", min: 0, max: 30, step: 0.1, start: 8 },
    { s: "a", name: "place of the top at time zero", unit: "", min: 2, max: 8, step: 0.1, start: 4, more: true },
  ],
  finds: { "korteweg-de-vries-soliton": (v) => hump(v) },
  draw(v, _t, kept) {
    const x0 = 15, k = 11, base = 134, H = 40, X = (x: number): number => (x - x0) / k, at = x0 + v.x * k, top = x0 + (v.a + v.v * v.t) * k, w = halfWidth(v) * k, mid = base - (H * v.v) / 4;
    let s = area([[x0, 172], ...range(x0, x0 + 30 * k, 240).map((x): P => [x, base - H * hump(v, X(x))]), [x0 + 30 * k, 172]], "pp-water") + line(x0, 172, x0 + 30 * k, 172, "pp-ground");
    if (kept) s += curve(x0, x0 + 30 * k, (x) => base - H * hump(kept, X(x)), "pp-thin pp-kept", 240);
    s += curve(x0, x0 + 30 * k, (x) => base - H * hump(v, X(x)), "pp-a", 300) + line(at, base, at, base - H * hump(v), "pp-b pp-thick") + dot(at, base - H * hump(v), 4.5, "pp-b pp-full");
    s += line(top - w / 2, mid, top + w / 2, mid, "pp-c") + line(top - w / 2, mid - 4, top - w / 2, mid + 4, "pp-c") + line(top + w / 2, mid - 4, top + w / 2, mid + 4, "pp-c");
    const up = base - (H * v.v) / 2 - 12;
    s += (top + v.v * k > 358 ? line(top, up, 360, up, "pp-c") : arrow(top, up, top + v.v * k, up, "pp-c", 8)) + text(top + 4, base - (H * v.v) / 2 - 18, sym("v"), "start", "pp-on");
    return s + [0, 10, 20, 30].map((m) => line(x0 + m * k, 172, x0 + m * k, 178, "pp-line") + text(x0 + m * k, 194, `${m}`, "middle", "pp-small")).join("") + line(x0, base, x0, base - 2 * H, "pp-line") + [1, 2].map((m) => line(x0 - 4, base - m * H, x0 + 4, base - m * H, "pp-line") + text(x0 + 8, base - m * H + 5, `${m}`, "start", "pp-small pp-on")).join("");
  },
  says: (v) => `Its top is ${say(v.v / 2)} high and has reached the place ${say(v.a + v.v * v.t)}. At half its height it is ${say(halfWidth(v))} wide (green line). It keeps this shape as it runs.`,
  handle: { at: (v) => [15 + v.x * 11, 134], drag: (x, _y, v) => ({ ...v, x: (x - 15) / 11 }) },
  guesses: [
    { ask: "Send a hump that is four times as fast. What does it look like?", from: { v: 1.2, t: 1, x: 8, a: 4 }, to: { v: 4.8, t: 1, x: 8, a: 4 }, tell: "Four times as high, but only half as wide. For these humps the speed, the height and the width come as a set: you cannot choose them one by one." },
    { ask: "Let it run on for a while. Does the hump spread out and flatten?", from: { v: 3, t: 0.5, x: 14, a: 4 }, to: { v: 3, t: 2.5, x: 14, a: 4 }, tell: "No, it has the same height and width as before, 6 units of length further on. That is what makes a soliton special." },
  ],
};

// ---------- layers of air in a sound ----------
/** Where a layer is in its cycle: its displacement and the change of pressure around it, as shares of the largest. */
export const cycle = (v: Values, x = v.x): [number, number] => { const p = v.k * x - (v.omega * v.t) / 1000 + v.phi * DEG; return [Math.cos(p), Math.sin(p)]; };
export const patternV = (v: Values): number => v.omega / v.k;
function layers(o: { press: boolean; id: string; entry: string; title: string; s: string; name: string; unit: string; max: number; start: number; caption: string; says: (v: Values, s: number, p: number) => string; guesses: Live["guesses"] }): Live {
  const i = o.press ? 1 : 0;
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 232, unit: o.unit, moves: true, runs: "t", caption: o.caption,
    controls: [
      { s: "x", name: "usual place of the marked layer", unit: "m", min: 0, max: 3, step: 0.01, start: 1.5 },
      { s: "t", name: "time", unit: "ms", min: 0, max: 10, step: 0.05, start: 0.5 },
      { s: "k", name: "wave number: how tightly the waves are packed", unit: "rad/m", min: 2, max: 8, step: 0.1, start: 4.6 },
      { s: "omega", name: "angular frequency: how quick the tone swings", unit: "rad/s", min: 500, max: 4000, step: 10, start: 1570 },
      { s: o.s, name: o.name, unit: o.unit, min: o.max / 20, max: o.max, step: o.max / 20, start: o.start, more: true },
      { s: "phi", name: "phase shift", unit: "deg", min: -180, max: 180, step: 5, start: 0, more: true },
    ],
    finds: { [o.entry]: (v) => v[o.s] * cycle(v)[i] },
    draw(v) {
      const x0 = 20, M = 106, end = x0 + 3 * M, kp = v.k / M, far = (o.press ? 0.45 / kp : 9) * (v[o.s] / o.max), at = (x: number): number => x0 + x * M + far * cycle(v, x)[0], y0 = 164, H = 30 / o.max, X = x0 + v.x * M, q = v[o.s] * cycle(v)[i];
      let s = "", names = "";
      for (let m = 0; m <= 3.0001; m += 0.08) s += line(at(m), 16, at(m), 78, "pp-front");
      for (let j = -40; j < 40; j++) { const x = x0 + ((Math.PI / 2 + TAU * j + (v.omega * v.t) / 1000 - v.phi * DEG) / v.k) * M; if (x > 28 && x < 330) names += text(x, 98, "squeezed", "middle", "pp-small"); }
      s = line(x0 - 12, 10, 352, 10, "pp-ground") + line(x0 - 12, 84, 352, 84, "pp-ground") + clip("pipe", 8, 11, 344, 72, s + line(X, 12, X, 82, "pp-thin pp-dash") + line(at(v.x), 13, at(v.x), 81, "pp-b pp-thick")) + clip("names", 0, 85, 360, 20, names);
      s += arrow(x0, y0, 356, y0, "pp-thin", 7) + line(x0, y0 - 34, x0, y0 + 34, "pp-thin") + text(x0 + 6, y0 - 36, o.press ? `Δ${sym("P")}` : sym("s"), "start", "pp-on") + curve(x0, end, (x) => y0 - H * v[o.s] * cycle(v, (x - x0) / M)[i], o.press ? "pp-a" : "pp-c", 220) + line(X, 86, X, y0 - H * q, "pp-thin pp-dots");
      return s + dot(X, y0 - H * q, 5.5, "pp-b pp-full") + [0, 1, 2, 3].map((m) => line(x0 + m * M, 204, x0 + m * M, 210, "pp-line") + text(x0 + m * M, 225, `${m}${m === 3 ? " m" : ""}`, "middle", "pp-small")).join("") + line(x0, 204, end, 204, "pp-line");
    },
    says: (v) => `${o.says(v, ...cycle(v))} The pattern runs at ${say(patternV(v), "m/s")}.`,
    guesses: o.guesses,
  };
}
const around = (p: number): string => (p > 0.95 ? "is squeezed about as much as it gets" : p > 0.1 ? "is squeezed together" : p < -0.95 ? "is thinned out about as much as it gets" : p < -0.1 ? "is thinned out" : "is at about its usual pressure");
const moved: Live = layers({
  press: false, id: "air-moved", entry: "sound-displacement-wave", title: "Follow one layer of air", s: "s_max", name: "largest displacement", unit: "um", max: 10, start: 8,
  caption: "Top: thin layers of air while a steady tone runs to the right, 1000 times slower than real. The brown layer swings about its usual place, the dashed line. Its swing is much enlarged. Bottom: how far each layer is from its usual place; up means to the right. In air at 20 °C, sound runs at about 343 m/s; with other values of ω and k the pattern runs at another speed, as in another gas or at another temperature.",
  says: (v, s, p) => (Math.abs(s) < 0.03 ? `This layer is ${Math.abs(s) < 1e-9 ? "" : "nearly "}at its usual place just now` : `This layer is ${say(Math.abs(s) * v.s_max, "um", 2)} to the ${s > 0 ? "right" : "left"} of its usual place`) + `, and the air around it ${around(p)}.`,
  guesses: [
    { ask: "This layer has moved as far as it ever does. Is the air squeezed most here?", from: { x: 0, t: 0, k: 4.6, omega: 1570, s_max: 8, phi: 0 }, to: { x: 0.34, t: 0, k: 4.6, omega: 1570, s_max: 8, phi: 0 }, tell: "No, it is squeezed most at a layer that has not moved at all. The layers on both sides have moved towards that one." },
    { ask: "Wait until the pattern has moved on by a whole wavelength. How far has the layer travelled?", from: { x: 1.5, t: 0.5, k: 4.6, omega: 1570, s_max: 8, phi: 0 }, to: { x: 1.5, t: 4.5, k: 4.6, omega: 1570, s_max: 8, phi: 0 }, tell: "Nowhere: it is back where it was. The sound travels, but the air only swings to and fro." },
  ],
});
const pressed: Live = layers({
  press: true, id: "air-pressure", entry: "sound-pressure-wave", title: "Where is the air squeezed?", s: "Delta_P_max", name: "largest change in pressure", unit: "Pa", max: 20, start: 14,
  caption: "Top: thin layers of air while a steady tone runs to the right, 1000 times slower than real. The movements are much enlarged. Bottom: how far the pressure is above or below its average, at every place. It is highest where the layers are crowded. The dashed line marks the usual place of the brown layer.",
  says: (_v, _s, p) => `Around this layer the air ${around(p)}${Math.abs(p) < 0.1 ? "" : `, so the pressure is ${p > 0 ? "above" : "below"} average`}.`,
  guesses: [
    { ask: "Here the pressure is highest just now. What is it half a cycle later?", from: { x: 0.34, t: 0, k: 4.6, omega: 1570, Delta_P_max: 14, phi: 0 }, to: { x: 0.34, t: 2, k: 4.6, omega: 1570, Delta_P_max: 14, phi: 0 }, tell: "As far below the average as it was above. The crowded place has moved on by half a wavelength, and a thin one has come in its place." },
    { ask: "Play a tone that swings twice as quickly, in the same air, so that the sound runs as fast as before. What must happen to the pattern?", from: { x: 1.5, t: 0.5, k: 3, omega: 1030, Delta_P_max: 14, phi: 0 }, to: { x: 1.5, t: 0.5, k: 6, omega: 2060, Delta_P_max: 14, phi: 0 }, tell: "It gets twice as tight. The speed is ω divided by k, so when ω doubles and the speed stays, k doubles as well." },
  ],
});

// ---------- how fast sound is ----------
/** How far sound gets in one second, on a fixed scale, with a pulse on its way. */
const oneSecond = (y: number, V: number, max: number, was: number | undefined, u: number): string => {
  const x0 = 20, k = 316 / max;
  return text(x0, y - 14, "how far the sound gets in one second", "start", "pp-small") + box(x0, y, V * k, 12, "pp-area") + box(x0, y, V * k, 12, "pp-a") + (was ? line(x0 + was * k, y - 6, x0 + was * k, y + 18, "pp-line pp-kept") : "") + line(x0 + Math.min(1, u) * V * k, y - 3, x0 + Math.min(1, u) * V * k, y + 15, "pp-b pp-thick") + line(x0, y + 20, x0 + 316, y + 20, "pp-line")
    + [0, 0.5, 1].map((q) => line(x0 + q * 316, y + 20, x0 + q * 316, y + 25, "pp-line") + text(x0 + q * 316, y + 40, say(q * max, q === 1 ? "m" : "", 4), q === 1 ? "end" : "middle", "pp-small")).join("");
};
export const fluidV = ({ B, rho }: Values): number => Math.sqrt((B * 1e9) / rho);
export const solidV = ({ Y, rho }: Values): number => Math.sqrt((Y * 1e9) / rho);
function through(o: { id: string; entry: string; title: string; s: string; stiff: string; dense: string; range: [number, number, number, number]; rho: [number, number, number]; marks: [string, number][]; max: number; caption: string; V: (v: Values) => number; guesses: Live["guesses"] }): Live {
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 190, moves: true, keeps: true, caption: o.caption,
    controls: [
      { s: o.s, name: o.stiff, unit: "GPa", min: o.range[0], max: o.range[1], step: o.range[2], start: o.range[3] },
      { s: "rho", name: o.dense, unit: "kg/m^3", min: o.rho[0], max: o.rho[1], step: 10, start: o.rho[2], marks: o.marks },
    ],
    still: 0.6,
    finds: { [o.entry]: o.V },
    draw(v, t, kept) {
      const V = o.V(v), go = (V / o.max) * 320, u = t % Math.max(1.4, 460 / go), N = 10, d = 36, r = 11 * Math.cbrt(v.rho / o.rho[1]), at = (i: number): number => 18 + i * d + 11 * Math.exp(-(((18 + i * d - go * u) / 34) ** 2));
      let s = "";
      for (let i = 0; i < N; i++) s += (i < N - 1 ? wire(at(i), at(i + 1), 46, 0.7 + 1.7 * (v[o.s] / o.range[1]), 4, 8) : "");
      for (let i = 0; i < N; i++) s += dot(at(i), 46, r, "pp-block");
      return clip("chain", 0, 0, 360, 92, s) + (go * u < 372 ? arrow(Math.max(4, go * u - 14), 82, Math.max(4, go * u - 14) + 30, 82, "pp-c", 8) : "") + oneSecond(134, V, o.max, kept && o.V(kept), u);
    },
    says: (v) => `That is ${Math.abs(o.V(v) / 343 - 1) < 0.05 ? "about the same as" : `${say(o.V(v) / 343, "", 2)} times`} the speed of sound in air at 20 °C. Stiffer stuff passes a push on sooner; heavier stuff is slower to get going.`,
    guesses: o.guesses,
  };
}
const CHAIN = "Top: a chain of weights and springs that stands for the material. Stiffer material has thicker springs, denser material has larger weights, and a push runs along it. The faster the sound, the faster the push, but it is slowed down very much. Bottom: how far sound gets in one second.";
const inFluid: Live = through({
  id: "sound-fluid", entry: "sound-speed-fluid", title: "Is sound faster in denser stuff?", s: "B", stiff: "bulk modulus: how hard the liquid is to squeeze", dense: "density of the liquid", range: [0.5, 4, 0.1, 2.2], rho: [600, 14000, 1000], marks: [["Water", 1000], ["Mercury", 13600]], max: 2600, caption: CHAIN + " The buttons set the density alone.", V: fluidV,
  guesses: [
    { ask: "A liquid is four times as dense, but just as hard to squeeze. Is sound faster in it?", from: { B: 2.2, rho: 1000 }, to: { B: 2.2, rho: 4000 }, tell: "No, only half as fast. Denser stuff alone slows sound down. When sound is fast in something dense, it is because that is also very stiff." },
    { ask: "Double both: the density and the stiffness. What happens?", from: { B: 1.5, rho: 1000 }, to: { B: 3, rho: 2000 }, tell: "Nothing. Twice the push has twice the mass to move." },
  ],
});
const inSolid: Live = through({
  id: "sound-solid", entry: "sound-speed-solid", title: "Knock on a rod", s: "Y", stiff: "Young's modulus: how stiff the solid is", dense: "density of the solid", range: [10, 200, 1, 50], rho: [1500, 8000, 3000], marks: [["Iron", 7860]], max: 12000, caption: CHAIN + " The formula is for a rod or wire that is thin compared with the wavelength. The button sets the density alone.", V: solidV,
  guesses: [
    { ask: "Take a solid that is four times as stiff and just as dense. How much faster does the knock arrive?", from: { Y: 50, rho: 3000 }, to: { Y: 200, rho: 3000 }, tell: "In half the time: the sound is twice as fast. The stiffness stands under a square root." },
    { ask: "Now make the solid four times as dense, and leave it as stiff as it was. Faster or slower?", from: { Y: 100, rho: 2000 }, to: { Y: 100, rho: 8000 }, tell: "Half as fast. Heavier pieces take longer to be pushed out of the way." },
  ],
});
const RGAS = 8.314462618;
/** Molar mass in g/mol. The second is the root-mean-square speed of the molecules. */
export const gasV = ({ gamma, T, M }: Values): number => Math.sqrt((gamma * RGAS * T) / (M / 1000));
export const moleculeV = ({ T, M }: Values): number => Math.sqrt((3 * RGAS * T) / (M / 1000));
const inGas: Live = {
  id: "sound-gas", entries: ["sound-speed-gas"], title: "Hot gas, light gas", w: 360, h: 204, moves: true, keeps: true,
  caption: "Top: molecules of the gas, in a box. All are given the one root-mean-square speed; real molecules have a spread of speeds. The speed is in the right proportion from one gas to another, but very much slowed down, and collisions between molecules are left out. One molecule is ringed so that you can follow it. Heavier molecules are drawn larger. Bottom: how far sound gets in one second, played at true speed. The gas is meant to be ideal.",
  controls: [
    { s: "T", name: "temperature, from absolute zero", unit: "K", min: 100, max: 600, step: 1, start: 293 },
    { s: "M", name: "molar mass: how heavy the molecules are", unit: "g/mol", min: 2, max: 50, step: 0.5, start: 29 },
    { s: "gamma", name: "adiabatic index of the gas", unit: "", min: 1.1, max: 1.67, step: 0.01, start: 1.4, marks: [["Air", 1.4]] },
  ],
  still: 0.5,
  finds: { "sound-speed-gas": gasV },
  draw(v, t, kept) {
    const X = 20, Y = 10, w = 316, h = 96, r = 1.8 + 0.8 * Math.cbrt(v.M), q = moleculeV(v) * 0.05, back = (p: number, len: number): number => { const m = ((p % (2 * len)) + 2 * len) % (2 * len); return m < len ? m : 2 * len - m; };
    let s = box(X, Y, w, h, "pp-frame");
    for (let i = 0; i < 26; i++) { const a = i * 2.39996 + 0.3, x = X + r + back(((i * 0.7549) % 1) * w + q * t * Math.cos(a), w - 2 * r), y = Y + r + back(((i * 0.5698) % 1) * h + q * t * Math.sin(a), h - 2 * r); s += dot(x, y, r, "pp-a pp-full"); if (i === 4) s += dot(x, y, r + 3, "pp-b"); }
    return s + oneSecond(146, gasV(v), 2100, kept && gasV(kept), t % 1.5);
  },
  says: (v) => `The molecules fly about at ${say(moleculeV(v), "m/s")} (root mean square), and the sound, which they pass on, runs at ${say(Math.sqrt(v.gamma / 3) * 100, "", 2)}% of that. The pressure of the gas does not come into the formula.`,
  guesses: [
    { ask: "The air warms up from 20 °C to 40 °C. Twice as warm: how much faster is sound?", from: { T: 293, M: 29, gamma: 1.4 }, to: { T: 313, M: 29, gamma: 1.4 }, tell: "Only 3% faster. The formula counts from absolute zero, so this is a step from 293 K to 313 K, and even of that it takes the square root." },
    { ask: "Take a gas whose molecules are seven times lighter, with the same index. What happens to the speed of sound?", from: { T: 293, M: 28, gamma: 1.4 }, to: { T: 293, M: 4, gamma: 1.4 }, tell: "It becomes 2.65 times as fast, which is √7. At the same temperature, lighter molecules fly faster, and they pass the sound on." },
    { ask: "How far must you heat the air to make sound 1.41 times as fast?", from: { T: 293, M: 29, gamma: 1.4 }, to: { T: 586, M: 29, gamma: 1.4 }, tell: "To twice its temperature from absolute zero: 586 K, which is about 313 °C." },
  ],
};
export const airV = ({ v_0, T, T_0 }: Values): number => v_0 * Math.sqrt((T + 273.15) / T_0);
const WALL = 170; // metres to the wall
const inAir: Live = {
  id: "sound-air", entries: ["sound-speed-air"], title: "Time the echo", w: 360, h: 220, moves: true, keeps: true,
  caption: "Someone claps, 170 m from a wall. The sound (brown) runs to the wall and back, at true speed. Below: when the echo comes. The thermometer sets the temperature of the air.",
  controls: [
    { s: "T", name: "temperature of the air", unit: "degC", min: -60, max: 60, step: 1, start: 20, marks: [["Hottest air in the Sahara", 56]] },
    { s: "v_0", name: "speed of sound at 0 °C", unit: "m/s", min: 331, max: 331, step: 1, start: 331 },
    { s: "T_0", name: "0 °C, from absolute zero", unit: "K", min: 273, max: 273, step: 1, start: 273 },
  ],
  still: 0.3,
  finds: { "sound-speed-air": airV },
  draw(v, t, kept) {
    const x0 = 100, k = 236 / WALL, V = airV(v), T = (2 * WALL) / V, u = t % 2.2, way = Math.min(u, T) * V, yT = (q: number): number => 100 - q * 1.15, ts = 190;
    let s = line(24, yT(60), 24, yT(-60), "pp-line") + line(34, yT(60), 34, yT(-60), "pp-line") + arc(29, yT(60), 5, 0, Math.PI, "pp-line") + dot(29, yT(-60) + 6, 9, "pp-b pp-full") + box(26, yT(v.T), 6, yT(-60) - yT(v.T) + 2, "pp-b pp-full");
    for (const q of [-40, 0, 40]) s += line(35, yT(q), 41, yT(q), "pp-line") + text(44, yT(q) + 5, `${q < 0 ? "−" : ""}${Math.abs(q)} °C`, "start", "pp-small");
    s += line(90, 112, 350, 112, "pp-ground") + box(x0 + WALL * k, 40, 14, 71) + dot(x0 - 4, 72, 6, "pp-line") + line(x0 - 4, 78, x0 - 4, 96, "pp-line") + path([[x0 - 10, 111], [x0 - 4, 96], [x0 + 2, 111]], "pp-line") + line(x0 - 4, 84, x0 + 6, 80, "pp-line");
    s += span(x0, 128, x0 + WALL * k, 128, "") + text(x0 + (WALL * k) / 2, 145, "170 m", "middle", "pp-small");
    if (u < T) s += clip("sound", x0 + 4, 30, WALL * k - 4, 81, way < WALL ? arc(x0, 82, way * k, -0.5, 0.5, "pp-b pp-thick") : arc(x0 + 2 * WALL * k, 82, way * k, Math.PI - 0.5, Math.PI + 0.5, "pp-b pp-thick"));
    s += text(x0, 172, "the echo comes after", "start", "pp-small") + line(x0, 196, x0 + 1.2 * ts, 196, "pp-line") + [0, 0.5, 1].map((q) => line(x0 + q * ts, 196, x0 + q * ts, 201, "pp-line") + text(x0 + q * ts, 216, `${q}${q === 1 ? " s" : ""}`, "middle", "pp-small")).join("");
    if (kept) { const q = (2 * WALL) / airV(kept); s += line(x0 + q * ts, 180, x0 + q * ts, 204, "pp-line pp-kept"); }
    return s + line(x0 + T * ts, 182, x0 + T * ts, 200, "pp-a pp-thick") + dot(x0 + Math.min(u, T) * ts, 196, 4, "pp-b pp-full");
  },
  says(v) {
    const V = airV(v), d = V / airV({ ...v, T: 0 }) - 1;
    return `The echo comes after ${say((2 * WALL) / V, "s")}. ${Math.abs(v.T) < 1e-9 ? "This is the speed that the formula starts from." : `This air carries sound ${pc(Math.abs(d))} ${d > 0 ? "faster" : "slower"} than air at 0 °C.`}`;
  },
  handle: { at: (v) => [29, 100 - v.T * 1.15], drag: (_x, y, v) => ({ ...v, T: (100 - y) / 1.15 }) },
  guesses: [
    { ask: "It gets warmer, from 10 °C to 20 °C. Is sound twice as fast?", from: { T: 10, v_0: 331, T_0: 273 }, to: { T: 20, v_0: 331, T_0: 273 }, tell: "No, only 1.8% faster. What counts is the temperature from absolute zero, and that rises only from 283 K to 293 K." },
    { ask: "From freezing at 0 °C to a hot day of 30 °C: how much does the speed of sound change?", from: { T: 0, v_0: 331, T_0: 273 }, to: { T: 30, v_0: 331, T_0: 273 }, tell: "From 331 to 349 m/s, about 5%. The echo comes a little sooner." },
  ],
};

// ---------- decibels ----------
export const level = ({ I, I_0 }: Values): number => 10 * Math.log10((I * 1e-6) / I_0);
const decibels: Live = {
  id: "decibels", entries: ["sound-intensity-level"], title: "Ten times the sound, ten decibels more", w: 360, h: 222, moves: false, keeps: true,
  caption: "Left: the intensity. Each small square stands for one millionth of a watt on each square metre; the whole field is a thousand of them. Right: the level in decibels that belongs to it, with two common examples. The reference of the scale, 0 dB, is about the faintest tone that people can hear: a millionth of one small square.",
  controls: [
    { s: "I", name: "intensity of the sound", unit: "uW/m^2", min: 1, max: 1000, step: 1, start: 10 },
    { s: "I_0", name: "reference intensity", unit: "W/m^2", min: 1e-12, max: 1e-12, step: 1e-12, start: 1e-12 },
  ],
  finds: { "sound-intensity-level": level },
  draw(v, _t, kept) {
    const x0 = 10, y0 = 14, c = 5.2, rows = 25, cols = 40, b0 = y0 + rows * c, fill = (I: number, cls: string): string => { const full = Math.floor(I / cols + 1e-9), rest = I - full * cols, q = b0 - full * c; return rest < 1e-9 ? box(x0, q, cols * c, full * c, cls) : area([[x0, b0], ...(full ? [[x0 + cols * c, b0], [x0 + cols * c, q]] as P[] : [[x0 + rest * c, b0]] as P[]), [x0 + rest * c, q], [x0 + rest * c, q - c], [x0, q - c]], cls); };
    let s = `<g class="pp-faint">${range(0, cols, cols).map((i) => line(x0 + i * c, y0, x0 + i * c, y0 + rows * c, "pp-thin")).join("") + range(0, rows, rows).map((i) => line(x0, y0 + i * c, x0 + cols * c, y0 + i * c, "pp-thin")).join("")}</g>` + fill(v.I, "pp-dense");
    if (kept) s += fill(kept.I, "pp-line pp-kept");
    s += text(x0, y0 + rows * c + 20, `${say(v.I, "", 4)} of 1000 squares`, "start", "pp-small");
    const X = 262, y = (b: number): number => 178 - (b - 60) * 5, b = level(v);
    s += line(X, y(60), X, y(90), "pp-line");
    for (let q = 60; q <= 90; q += 5) s += line(X, y(q), X + (q % 10 ? 4 : 8), y(q), "pp-line") + (q % 10 ? "" : text(X + 12, y(q) + 5, `${q}${q === 90 ? " dB" : ""}`, "start", "pp-small"));
    s += text(X + 34, y(60) + 5, "talking", "start", "pp-small") + text(X + 34, y(70) + 5, "traffic", "start", "pp-small");
    if (kept) s += line(X - 22, y(level(kept)), X, y(level(kept)), "pp-line pp-kept");
    return s + arrow(X - 28, y(b), X - 2, y(b), "pp-b pp-thick");
  },
  says(v) {
    const b = level(v);
    return `Twice this intensity would be ${say(b + 10 * Math.log10(2), "dB")}, and ten times this intensity ${say(b + 10, "dB")}. The scale counts how many times stronger a sound is, not how much is added.`;
  },
  guesses: [
    { ask: "Make the sound ten times as intense. Does the number of decibels become ten times as large?", from: { I: 10, I_0: 1e-12 }, to: { I: 100, I_0: 1e-12 }, tell: "No, it goes from 70 dB to 80 dB. Every tenfold step adds 10 dB, wherever you start." },
    { ask: "From here, double the intensity. How many decibels does that add?", from: { I: 400, I_0: 1e-12 }, to: { I: 800, I_0: 1e-12 }, tell: "Only 3 dB, although 400 squares have been added. A few decibels can hide a large change." },
  ],
};
export const sumLevel = ({ L_a, L_b }: Values): number => 10 * Math.log10(10 ** (L_a / 10) + 10 ** (L_b / 10));
const adding: Live = {
  id: "adding-levels", entries: ["adding-sound-levels"], title: "60 decibels and 60 decibels", w: 360, h: 210, moves: false,
  caption: "Top: the levels of two sounds, and of both together, on one scale. Bottom: the energy that arrives from each, as a share of the whole. These energies are what is added. The two sounds have nothing to do with each other, such as two machines.",
  controls: [
    { s: "L_a", name: "level of the first sound", unit: "dB", min: 50, max: 80, step: 1, start: 60 },
    { s: "L_b", name: "level of the second sound", unit: "dB", min: 50, max: 80, step: 1, start: 65 },
  ],
  finds: { "adding-sound-levels": sumLevel },
  draw(v) {
    const X = (b: number): number => 70 + (b - 50) * 8, all = sumLevel(v), a = 10 ** ((v.L_a - all) / 10), row = (y: number, name: string, b: number, cls: string): string => text(8, y + 5, name, "start", "pp-small") + line(X(50), y, X(85), y, "pp-thin") + dot(X(b), y, 6, `${cls} pp-full`);
    let s = row(22, "first", v.L_a, "pp-a") + row(48, "second", v.L_b, "pp-b") + row(74, "together", all, "pp-c") + line(X(all), 80, X(all), 94, "pp-c") + line(X(Math.max(v.L_a, v.L_b)), v.L_a >= v.L_b ? 28 : 54, X(Math.max(v.L_a, v.L_b)), 94, "pp-thin pp-dots");
    s += line(X(50), 94, X(85), 94, "pp-line") + [50, 60, 70, 80].map((q) => line(X(q), 94, X(q), 100, "pp-line") + text(X(q), 115, `${q}${q === 80 ? " dB" : ""}`, "middle", "pp-small")).join("");
    const w = 332, y = 156, x0 = 14;
    s += text(x0, y - 9, "energy that arrives", "start", "pp-small") + box(x0, y, a * w, 22, "pp-area") + box(x0 + a * w, y, (1 - a) * w, 22, "pp-area-b") + box(x0, y, w, 22, "pp-frame") + line(x0 + a * w, y, x0 + a * w, y + 22, "pp-line");
    return s + text(x0, 198, `first: ${say(a * 100, "", 3)}%`, "start", "pp-small") + text(x0 + w, 198, `second: ${say((1 - a) * 100, "", 3)}%`, "end", "pp-small");
  },
  says(v) {
    const d = Math.abs(v.L_a - v.L_b), more = sumLevel(v) - Math.max(v.L_a, v.L_b);
    if (d < 1e-9) return "Two equal sounds bring twice the energy of one, and that is about 3 dB more, whatever their level.";
    return `Together they are only ${say(more, "dB", 2)} above the louder one. It brings ${times(10 ** (d / 10))} times the energy of the quieter one.`;
  },
  guesses: [
    { ask: "60 dB and 60 dB make 63 dB. What do 60 dB and 70 dB make?", from: { L_a: 60, L_b: 60 }, to: { L_a: 60, L_b: 70 }, tell: "70.4 dB. The louder sound brings ten times the energy, so the quieter one hardly adds anything." },
    { ask: "Which adds more to a sound of 70 dB: a second one of 60 dB, or one that is just as loud?", from: { L_a: 60, L_b: 70 }, to: { L_a: 70, L_b: 70 }, tell: "The equal one, but even that brings only 3 dB: 73 dB in all. Twice the energy is always about 3 dB more." },
    { ask: "Beside a sound of 80 dB, turn a second one down from 60 dB to 50 dB. How much quieter does it get?", from: { L_a: 80, L_b: 60 }, to: { L_a: 80, L_b: 50 }, tell: "By less than a tenth of a decibel. The loud sound brings nearly all of the energy. To make a place quieter, start with the loudest sound." },
  ],
};

// ---------- beats ----------
export const beat = ({ f_1, f_2 }: Values): number => Math.abs(f_2 - f_1);
const beats: Live = {
  id: "beats", entries: ["beat-frequency"], title: "Tune two tones to each other", w: 360, h: 222, moves: true,
  caption: "Top: both tones, one brown and one dotted green, during a fiftieth of a second, at the moment of the green line below. Bottom: two seconds of both together. The blue band shows how strongly they swing; the swings themselves are far too many to draw one by one. Both tones are equally loud. Played 5 times slower than real.",
  controls: [
    { s: "f_1", name: "frequency of the first tone", unit: "Hz", min: 260, max: 270, step: 0.1, start: 262 },
    { s: "f_2", name: "frequency of the second tone", unit: "Hz", min: 260, max: 270, step: 0.1, start: 264 },
  ],
  still: 0.6,
  finds: { "beat-frequency": beat },
  draw(v, t) {
    const x0 = 20, w = 320, now = (t / 5) % 2, y1 = 52, y2 = 150, from = Math.round(now * v.f_1) / v.f_1, at = (x: number): number => from + ((x - x0) / w) * 0.02, big = (s: number): number => 38 * Math.abs(Math.cos(Math.PI * beat(v) * s)), xs = range(0, 2, 320);
    let s = text(x0, 14, "a fiftieth of a second", "start", "pp-small") + line(x0, y1, x0 + w, y1, "pp-thin") + curve(x0, x0 + w, (x) => y1 - 24 * Math.cos(TAU * v.f_1 * at(x)), "pp-b", 240) + curve(x0, x0 + w, (x) => y1 - 24 * Math.cos(TAU * v.f_2 * at(x)), "pp-c pp-dots pp-thick", 240);
    s += text(x0, 102, "both together", "start", "pp-small") + area([...xs.map((q): P => [x0 + (q / 2) * w, y2 - big(q)]), ...[...xs].reverse().map((q): P => [x0 + (q / 2) * w, y2 + big(q)])], "pp-dense") + line(x0 + (now / 2) * w, y2 - 44, x0 + (now / 2) * w, y2 + 44, "pp-c pp-thick");
    return s + line(x0, 198, x0 + w, 198, "pp-line") + [0, 1, 2].map((q) => line(x0 + (q / 2) * w, 198, x0 + (q / 2) * w, 203, "pp-line") + text(x0 + (q / 2) * w, 218, `${q}${q === 2 ? " s" : ""}`, q === 2 ? "end" : "middle", "pp-small")).join("");
  },
  says(v) {
    const b = beat(v);
    if (b < 1e-6) return "Both tones have the same frequency, so they stay in step for ever and there are no beats.";
    return `The sound swells once every ${say(1 / b, "s")}. In that time the ${v.f_2 > v.f_1 ? "second" : "first"} tone makes exactly one swing more than the other, so they fall out of step and into step again.`;
  },
  guesses: [
    { ask: "The first tone is 2 Hz below the second. Raise it until it is 2 Hz above. How do the beats change?", from: { f_1: 262, f_2: 264 }, to: { f_1: 266, f_2: 264 }, tell: "Not at all: two beats a second, as before. Beats tell you how far apart two tones are, but not which one is higher." },
    { ask: "Bring the two tones closer together. Do the beats come faster or slower?", from: { f_1: 260, f_2: 264 }, to: { f_1: 263, f_2: 264 }, tell: "Slower: from four a second to one. When a string is tuned to a tone, the beats become slower and slower, and stop when both agree." },
  ],
};

// ---------- a listener who moves ----------
export const meets = ({ f_s, v, v_o, v_s = 0 }: Values): number => (f_s * (v + v_o)) / (v - v_s);
function doppler(both: boolean, o: { id: string; entry: string; title: string; caption: string; says: Live["says"]; guesses: Live["guesses"] }): Live {
  return {
    id: o.id, entries: [o.entry], title: o.title, w: 360, h: 240, moves: true, caption: o.caption,
    controls: [
      { s: "v_o", name: "speed of the listener, towards the source", unit: "m/s", min: -250, max: 250, step: 5, start: both ? 60 : 100 },
      ...(both ? [{ s: "v_s", name: "speed of the source, towards the listener", unit: "m/s", min: -250, max: 250, step: 5, start: 100 }] : []),
      { s: "f_s", name: "frequency sent out", unit: "Hz", min: 100, max: 800, step: 10, start: 400 },
      { s: "v", name: "speed of sound", unit: "m/s", min: 300, max: 400, step: 1, start: 340, more: true },
    ],
    still: 0.2,
    finds: { [o.entry]: meets },
    draw(v, t) {
      const M = 30, slow = 200, vs = v.v_s ?? 0, cx = 92, cy = 72, real = t / slow, part = (real * v.f_s) % 1, near = vs + v.v_o, way = 170, lx = 330 - ((((near < 0 ? way : near > 0 ? 40 : 80) + near * real * M) % way) + way) % way;
      let rings = "", s = "";
      for (let k = 0; k < 160; k++) { const age = (k + part) / v.f_s, r = v.v * age * M, x = cx - vs * age * M; if (r > 620) break; rings += dot(x, cy, r, "pp-front"); }
      for (let x = (((-vs * real * M) % 30) + 30) % 30; x < 360; x += 30) s += line(x, 138, x - 6, 144, "pp-thin");
      s = clip("air", 0, 0, 360, 138, rings) + s + line(0, 138, 360, 138, "pp-line") + dot(cx, cy, 6, "pp-b pp-full") + text(cx, cy + 24, "source", "middle", "pp-small pp-on") + dot(lx, cy, 7, "pp-c pp-full") + text(Math.min(lx, 330), cy + 24, "listener", "middle", "pp-small pp-on");
      if (Math.abs(vs) >= 5) s += arrow(cx, cy, cx + Math.sign(vs) * (12 + Math.abs(vs) * 0.16), cy, "pp-b pp-thick");
      if (Math.abs(v.v_o) >= 5) s += arrow(lx, cy - 16, lx - Math.sign(v.v_o) * (12 + Math.abs(v.v_o) * 0.16) * (v.v_o < 0 ? Math.min(1, (356 - lx) / 52) : 1), cy - 16, "pp-c pp-thick");
      const x0 = 66, x1 = 352, strip = (y: number, f: number, cls: string, name: string): string => text(8, y + 5, name, "start", "pp-small") + curve(x0, x1, (x) => y - 13 * Math.sin(TAU * f * (((x - x0) / (x1 - x0)) * 0.01 - real)), cls, Math.round(Math.min(700, 60 + f * 0.3)));
      return s + strip(172, v.f_s, "pp-b", "sent") + strip(212, meets(v), "pp-a", "heard");
    },
    says: o.says, guesses: o.guesses,
  };
}
const BELOW = "Played 200 times slower than real. Arrows show only which way each one moves. Below: what the source sends and what the listener hears in the same hundredth of a second.";
const listener: Live = doppler(false, {
  id: "listener", entry: "doppler-moving-observer", title: "Run to meet the sound",
  caption: `The source stands still, and each circle is one crest of its sound. The listener moves along the line between them, and starts again after a while. ${BELOW}`,
  says(v) {
    const r = meets(v) / v.f_s;
    if (Math.abs(v.v_o) < 1e-9) return "The listener stands still and hears what is sent.";
    return `The crests themselves are evenly spaced as always. The listener ${v.v_o > 0 ? "goes to meet them" : "moves away from them"}, so ${v.v_o > 0 ? "more" : "fewer"} of them arrive each second: ${times(r)} times as many.`;
  },
  guesses: [
    { ask: "The listener comes at half the speed of sound. Is the tone twice as high, as it is when the source comes at that speed?", from: { v_o: 0, f_s: 400, v: 340 }, to: { v_o: 170, f_s: 400, v: 340 }, tell: "No, only one and a half times as high. The crests are not crowded here. The listener only meets them faster, by half the speed of sound." },
    { ask: "Now the listener moves away just as fast. Is the fall as large as the rise was?", from: { v_o: 170, f_s: 400, v: 340 }, to: { v_o: -170, f_s: 400, v: 340 }, tell: "Yes: 600 Hz on the way in and 200 Hz on the way out, 200 Hz above and below what is sent. With a moving source, the two steps would not be equal." },
  ],
});
const bothMoving: Live = doppler(true, {
  id: "both-moving", entry: "doppler-effect", title: "Both on the move",
  caption: `The view travels along with the source, and the marks on the ground slide by. Each circle is one crest of the sound, still spreading from where it was sent out. Speeds are measured against the air. The listener starts again after a while. ${BELOW}`,
  says(v) {
    const r = meets(v) / v.f_s, gap = v.v_o + v.v_s;
    if (Math.abs(gap) < 1e-9) return Math.abs(v.v_s) < 1e-9 ? "Both stand still, and the listener hears what is sent." : "Both move the same way, equally fast, so their distance does not change, and the listener hears exactly what is sent.";
    return `They ${gap > 0 ? "come closer" : "move apart"} by ${say(Math.abs(gap), "m")} each second, and the listener hears ${times(r)} times the frequency that is sent.`;
  },
  guesses: [
    { ask: "The source drives towards the listener. Now the listener drives off in front of it, just as fast. What do they hear?", from: { v_o: 0, v_s: 100, f_s: 400, v: 340 }, to: { v_o: -100, v_s: 100, f_s: 400, v: 340 }, tell: "Exactly the 400 Hz that is sent, instead of 567 Hz. The crests are crowded, but the listener runs away from them, and the two effects cancel." },
    { ask: "The two approach at 200 m/s. Does it matter which of them is moving?", from: { v_o: 0, v_s: 200, f_s: 400, v: 340 }, to: { v_o: 200, v_s: 0, f_s: 400, v: 340 }, tell: "Yes. With the source moving it is 971 Hz, with the listener moving only 635 Hz. A moving source crowds the crests together in the air; a moving listener does not." },
  ],
});

// ---------- faster than sound ----------
export const mach = ({ v_s, v }: Values): number => v_s / v;
/** Half the opening of the cone, in degrees; NaN below the speed of sound. */
export const coneAngle = ({ v_s, v }: Values): number => Math.asin(v / v_s) / DEG;
const jet: Live = {
  id: "mach", entries: ["mach-number", "shock-wave-angle"], title: "Break through the sound barrier", w: 360, h: 236, moves: true,
  caption: "Something flies to the right and sends out a ring of sound every tenth of a second. The view travels along with it, to scale, 4 times slower than real. The thick lines are the shock wave, where the rings pile up; it is a cone, cut through the middle here. The triangle compares the ways that the sound (green) and the source (brown) went in 0.4 s.",
  controls: [
    { s: "v_s", name: "speed of the source", unit: "m/s", min: 100, max: 1000, step: 5, start: 600 },
    { s: "v", name: "speed of sound", unit: "m/s", min: 290, max: 360, step: 1, start: 340 },
  ],
  still: 0.2,
  finds: { "mach-number": mach, "shock-wave-angle": (v) => coneAngle(v) * DEG },
  draw(v, t) {
    const k = 0.5, sx = 270, y = 104, part = ((t / 4) % 0.1) / 0.1, th = coneAngle(v) * DEG;
    let rings = "";
    for (let i = 0; i < 24; i++) { const age = (i + part) * 0.1; rings += dot(sx - v.v_s * age * k, y, v.v * age * k, "pp-front"); }
    const ux = sx - v.v_s * 0.4 * k, r = v.v * 0.4 * k;
    if (th > 0) {
      const L = 420;
      for (const q of [1, -1]) rings += line(sx, y, sx - L * Math.cos(th), y + q * L * Math.sin(th), "pp-a pp-thick");
      rings += line(ux, y, sx, y, "pp-b pp-thick") + line(ux, y, ux + r * Math.sin(th), y - r * Math.cos(th), "pp-c pp-thick") + arc(sx, y, 44, Math.PI - th, Math.PI, "pp-line") + text(sx - 58 * Math.cos(th / 2), y - 58 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on");
    }
    let s = clip("sky", 0, 0, 360, 208, rings) + dot(sx, y, 6, "pp-b pp-full") + arrow(sx + 8, y, sx + 8 + 12 + v.v_s * 0.05, y, "pp-b pp-thick");
    s += line(0, 208, 360, 208, "pp-thin") + line(12, 224, 12 + 100 * k, 224, "pp-line") + line(12, 220, 12, 228, "pp-line") + line(12 + 100 * k, 220, 12 + 100 * k, 228, "pp-line") + text(70, 229, "100 m", "start", "pp-small");
    return s + text(352, 229, `${sym("M")} = ${times(mach(v))}${th > 0 ? `, ${sym("θ")} = ${say(th / DEG, "deg", 3)}` : ""}`, "end");
  },
  says(v) {
    const M = mach(v), th = coneAngle(v);
    if (Math.abs(M - 1) < 1e-9) return "Exactly as fast as its sound: all the rings touch at its nose, and the sound piles up there into a flat wall.";
    if (M < 1) return "It is slower than its sound. The rings run ahead of it, so you would hear it coming. There is no shock wave, and the formula for its angle has no answer.";
    return `It outruns its own sound: nobody in front hears it coming. Someone it passes hears nothing until the cone arrives${th > 60 ? ", which is still very wide open" : ""}.`;
  },
  guesses: [
    { ask: "Speed up from below the speed of sound to twice that speed. What shape do the rings make?", from: { v_s: 250, v: 340 }, to: { v_s: 680, v: 340 }, tell: "They pile up along a cone, at 30° to the path. While a ring grows by one metre, the source flies two, and the sine of 30° is a half." },
    { ask: "Slow down until it is only a little faster than sound. Does the cone get narrower or wider?", from: { v_s: 680, v: 340 }, to: { v_s: 350, v: 340 }, tell: "Wider: 76°, almost a flat wall across the path. The faster it flies, the narrower the cone." },
    { ask: "It flies at 320 m/s, below the speed of sound. Can it break the barrier without speeding up?", from: { v_s: 320, v: 340 }, to: { v_s: 320, v: 300 }, tell: "Yes, by flying into colder air, where sound is slower. The Mach number compares its speed with the sound around it." },
  ],
};

// ---------- echoes in a room ----------
const SIXTY = 24 * Math.LN10;
export const sabine = ({ c, V, S, alpha }: Values): number => ((SIXTY / c) * V) / (S * alpha);
export const eyring = ({ c, V, S, alpha }: Values): number => -((SIXTY / c) * V) / (S * Math.log(1 - alpha));
/** The share of the energy left after a time, when each average way between two walls, 4V/S, costs the share alpha of it. */
export const fading2 = (t: number, { c, V, S, alpha }: Values): number => (1 - alpha) ** ((t * c * S) / (4 * V));
const echoes: Live = {
  id: "echoes", entries: ["sabine-reverberation-time", "eyring-reverberation-time"], title: "Let the echoes die away", w: 360, h: 240, moves: false,
  caption: "Top: the way of the sound after a clap, laid out in a straight line. Each upright line is a wall that it hits, always after the average way between two hits, which is four times the volume divided by the area when the sound flies evenly in all directions. The height of the band is the energy left. Bottom: how the level falls, by Eyring's formula (solid), where every hit takes its share of what is left, and by Sabine's (dashed), which is meant for walls that take little.",
  controls: [
    { s: "alpha", name: "share of the sound that the walls swallow", unit: "", min: 0.05, max: 0.95, step: 0.01, start: 0.1 },
    { s: "V", name: "volume of the room", unit: "m^3", min: 30, max: 80, step: 1, start: 64 },
    { s: "S", name: "area of the walls, floor and ceiling", unit: "m^2", min: 90, max: 200, step: 1, start: 100 },
    { s: "c", name: "speed of sound", unit: "m/s", min: 330, max: 350, step: 1, start: 343, more: true },
  ],
  finds: { "sabine-reverberation-time": sabine, "eyring-reverberation-time": eyring },
  draw(v) {
    const x0 = 34, w = 312, d = (4 * v.V) / v.S, k = 26, y = 44;
    let s = "", left = 1;
    for (let i = 0; i * d * k < w; i++) { const a = x0 + i * d * k, b = Math.min(x0 + w, a + d * k); s += box(a, y - 24 * left, b - a, 48 * left, "pp-area") + (i ? line(a, y - 30, a, y + 30, "pp-line") : ""); left *= 1 - v.alpha; }
    s += line(x0, 84, x0 + 12 * k, 84, "pp-line") + [0, 6, 12].map((m) => line(x0 + m * k, 80, x0 + m * k, 88, "pp-line") + text(x0 + m * k, 102, `${m}${m === 12 ? " m" : ""}`, m === 12 ? "end" : "middle", "pp-small")).join("");
    const g = 128, h = 80, st = w / 3, T = eyring(v), U = sabine(v);
    s += line(x0, g, x0 + w, g, "pp-thin") + line(x0, g, x0, g + h, "pp-line") + line(x0, g + h, x0 + w, g + h, "pp-line") + text(x0 - 5, g + 5, "0", "end", "pp-small") + text(x0 - 5, g + h + 4, "−60", "end", "pp-small") + text(4, g - 10, "dB", "start", "pp-small");
    for (const q of [1, 2, 3]) s += line(x0 + q * st, g + h, x0 + q * st, g + h + 5, "pp-line") + text(x0 + q * st, g + h + 21, `${q}${q === 3 ? " s" : ""}`, q === 3 ? "end" : "middle", "pp-small");
    return s + line(x0, g, x0 + U * st, g + h, "pp-b pp-dash") + line(x0, g, x0 + T * st, g + h, "pp-a") + dot(x0 + U * st, g + h, 4, "pp-b pp-full") + dot(x0 + T * st, g + h, 4, "pp-a pp-full") + line(236, g + 14, 262, g + 14, "pp-a") + text(268, g + 19, "Eyring", "start", "pp-small pp-on") + line(236, g + 32, 262, g + 32, "pp-b pp-dash") + text(268, g + 37, "Sabine", "start", "pp-small pp-on");
  },
  says(v) {
    const d = (4 * v.V) / v.S, hits = (eyring(v) * v.c) / d, more = sabine(v) / eyring(v) - 1;
    return `On average the sound flies ${say(d, "m")} from wall to wall, and it takes about ${say(hits < 10 ? hits : Math.round(hits), "", hits < 10 ? 2 : 3)} hits to become 60 dB weaker. Sabine's time is ${say(more * 100, "", 2)}% longer than Eyring's.`;
  },
  guesses: [
    { ask: "Hang up curtains until the walls swallow twice as much. How long do the echoes last now?", from: { alpha: 0.1, V: 64, S: 100, c: 343 }, to: { alpha: 0.2, V: 64, S: 100, c: 343 }, tell: "About half as long: exactly half by Sabine's formula, and 47% by Eyring's." },
    { ask: "Now make the walls swallow nearly everything. Do the two formulas still agree?", from: { alpha: 0.1, V: 64, S: 100, c: 343 }, to: { alpha: 0.9, V: 64, S: 100, c: 343 }, tell: "No: Sabine's time is 2.56 times Eyring's. With walls that swallow all of the sound, Eyring gives zero, as it should be, but Sabine still gives some echo." },
    { ask: "Take a room with twice the volume, but the same area of walls. Longer or shorter?", from: { alpha: 0.2, V: 40, S: 120, c: 343 }, to: { alpha: 0.2, V: 80, S: 120, c: 343 }, tell: "Twice as long. The sound flies twice as far from wall to wall, so it hits a wall half as often." },
  ],
};
export const critic = ({ C, V, T_60 }: Values): number => C * Math.sqrt(V / T_60);
/** The share of the direct sound in all the energy that arrives at a distance. */
export const direct = (v: Values, r: number): number => 1 / (1 + (r / critic(v)) ** 2);
const critical: Live = {
  id: "critical", entries: ["critical-distance"], title: "Where the echoes take over", w: 360, h: 230, moves: false, keeps: true,
  caption: "Top: a loudspeaker in a room, seen from above, and listeners at every metre. The circle has the critical distance as its radius. Bottom: what reaches each distance. The brown part comes straight from the loudspeaker, the blue part is the echoes. The loudspeaker is meant to send its sound equally in all directions, and the echoes to come evenly from all sides.",
  controls: [
    { s: "V", name: "volume of the room", unit: "m^3", min: 50, max: 1000, step: 10, start: 300 },
    { s: "T_60", name: "reverberation time: how long echoes last", unit: "s", min: 0.3, max: 3, step: 0.05, start: 0.8 },
    { s: "C", name: "constant", unit: "s^0.5*m^-0.5", min: 0.057, max: 0.057, step: 0.001, start: 0.057 },
  ],
  finds: { "critical-distance": critic },
  draw(v, _t, kept) {
    const x0 = 24, k = 62, y0 = 48, d = critic(v), g = 196, h = 84, end = x0 + 5.2 * k;
    let s = clip("room", 0, 0, 360, 98, (kept ? dot(x0, y0, critic(kept) * k, "pp-line pp-kept") : "") + dot(x0, y0, d * k, "pp-b"));
    s += box(x0 - 14, y0 - 11, 14, 22) + path([[x0, y0 - 6], [x0 + 7, y0 - 11], [x0 + 7, y0 + 11], [x0, y0 + 6]], "pp-line");
    for (const m of [1, 2, 3, 4, 5]) s += dot(x0 + m * k, y0, 7, "pp-block") + line(x0 + m * k, g, x0 + m * k, g + 5, "pp-line") + text(x0 + m * k, g + 20, `${m}${m === 5 ? " m" : ""}`, "middle", "pp-small");
    const xs = range(0, 5.2, 120);
    s += area([[x0, g], ...xs.map((r): P => [x0 + r * k, g - h * direct(v, r)]), [end, g]], "pp-area-b") + area([[x0, g - h], ...xs.map((r): P => [x0 + r * k, g - h * direct(v, r)]), [end, g - h]]) + curve(x0, end, (x) => g - h * direct(v, (x - x0) / k), "pp-line");
    if (kept) s += curve(x0, end, (x) => g - h * direct(kept, (x - x0) / k), "pp-line pp-kept");
    s += box(x0, g - h, end - x0, h, "pp-frame") + line(x0 + d * k, y0, x0 + d * k, g, "pp-b pp-dash") + text(x0, g + 20, "0", "middle", "pp-small");
    return s + text(end - 8, g - h + 20, "echoes", "end", "pp-small pp-on") + (d > 0.75 ? text(x0 + 8, g - 10, "direct", "start", "pp-small pp-on") : "");
  },
  says(v) {
    return `At the brown circle, half of what you hear is direct sound and half is echo. A listener at 1 m gets ${pc(direct(v, 1))} directly, one at 5 m only ${pc(direct(v, 5))}.`;
  },
  guesses: [
    { ask: "Take out the carpets, so that echoes last four times as long. What happens to the circle?", from: { V: 400, T_60: 0.5, C: 0.057 }, to: { V: 400, T_60: 2, C: 0.057 }, tell: "It shrinks to half its radius. The echoes are four times as strong now, and the direct sound is that strong only at half the distance." },
    { ask: "Move into a room ten times as large, with the same reverberation time. Can you stand ten times as far away?", from: { V: 100, T_60: 1, C: 0.057 }, to: { V: 1000, T_60: 1, C: 0.057 }, tell: "No, only 3.16 times as far, which is √10. Doubling the distance takes four times the volume." },
  ],
};

// ---------- sound through a wall ----------
export const loss = ({ f, rho_v, h, theta, rho_0, c }: Values): number => 10 * Math.log10(1 + ((TAU * f * rho_v * (h / 1000) * Math.cos(theta * DEG)) / (2 * rho_0 * c)) ** 2);
const wall: Live = {
  id: "wall", entries: ["mass-law-transmission-loss"], title: "Keep the noise out", w: 360, h: 226, moves: true, keeps: true,
  caption: "Top: a sound wave comes from the left, and what gets through the wall goes on to the right. Its height shows the swings of the pressure. Wavelengths are to one scale; the wall is drawn far too thick. The waves are drawn level, and the small arrow shows the angle θ at which the sound meets the wall. Each tone is slowed down so that one swing takes two seconds. Echoes and the stiffness of the wall are left out. Bottom: by how many decibels the sound is weaker.",
  controls: [
    { s: "h", name: "thickness of the wall", unit: "mm", min: 1, max: 50, step: 1, start: 2 },
    { s: "f", name: "frequency of the sound", unit: "Hz", min: 50, max: 1000, step: 10, start: 150 },
    { s: "rho_v", name: "density of the wall", unit: "kg/m^3", min: 500, max: 8000, step: 50, start: 8000 },
    { s: "theta", name: "angle of the sound, from straight on", unit: "deg", min: 0, max: 60, step: 1, start: 20, more: true },
    { s: "rho_0", name: "density of the air", unit: "kg/m^3", min: 1.1, max: 1.3, step: 0.01, start: 1.18, more: true },
    { s: "c", name: "speed of sound", unit: "m/s", min: 330, max: 350, step: 1, start: 345, more: true },
  ],
  still: 0,
  finds: { "mass-law-transmission-loss": loss },
  draw(v, t, kept) {
    const cx = 170, y0 = 86, hit = 18, L = (v.c / v.f) * 40, TL = loss(v), out = 10 ** (-TL / 20), go = t * 0.5 * TAU, w = 4 + v.h * 0.8, a = v.theta * DEG, wave = (a: number, b: number, A: number, cls: string): string => curve(a, b, (x) => y0 - A * Math.sin((TAU * (x - cx)) / L - go), cls, 300);
    let s = line(0, y0, 360, y0, "pp-thin") + wave(0, cx, 32, "pp-b") + wave(cx + w, 360, 32 * out, "pp-a") + box(cx, 6, w, 120);
    // the angle at which it meets the wall
    s += line(cx - 58, hit, cx, hit, "pp-thin pp-dash") + arrow(cx - 40 * Math.cos(a), hit + 40 * Math.sin(a), cx, hit, "pp-line", 8) + (v.theta > 8 ? arc(cx, hit, 26, Math.PI, Math.PI + a, "pp-thin") : "") + text(cx - 64, hit + 5, `${sym("θ")} = ${say(v.theta, "deg")}`, "end", "pp-small pp-on");
    const X = (b: number): number => 20 + b * 4.4, y = 176;
    s += text(20, 152, "weaker by", "start", "pp-small") + line(X(0), y, X(72), y, "pp-line") + [0, 20, 40, 60].map((q) => line(X(q), y, X(q), y + 6, "pp-line") + text(X(q), y + 21, `${q}${q === 60 ? " dB" : ""}`, "middle", "pp-small")).join("") + line(X(0), y - 8, X(TL), y - 8, "pp-c pp-thick") + dot(X(TL), y - 8, 5, "pp-c pp-full");
    if (kept) s += line(X(loss(kept)), y - 20, X(loss(kept)), y + 4, "pp-line pp-kept");
    return s;
  },
  says(v) {
    const share = 10 ** (-loss(v) / 10);
    return `${share > 0.1 ? `${pc(share)} of the energy gets through` : `Of the energy, one part in ${say(1 / share, "", 2)} gets through`}. Each square metre of this wall has a mass of ${say((v.rho_v * v.h) / 1000, "kg")}, and that is all that counts about it here.`;
  },
  guesses: [
    { ask: "Make the wall twice as thick. Does it keep out twice as many decibels?", from: { f: 150, rho_v: 8000, h: 2, theta: 20, rho_0: 1.18, c: 345 }, to: { f: 150, rho_v: 8000, h: 4, theta: 20, rho_0: 1.18, c: 345 }, tell: "No, it goes from 24.8 to 30.8 dB. Each doubling of the mass of a heavy wall adds about 6 dB, no matter how much it kept out before." },
    { ask: "Leave the wall as it was, but send a tone twice as high. What changes?", from: { f: 150, rho_v: 8000, h: 2, theta: 20, rho_0: 1.18, c: 345 }, to: { f: 300, rho_v: 8000, h: 2, theta: 20, rho_0: 1.18, c: 345 }, tell: "The same 6 dB more as from a wall twice as thick. The wall must swing twice as quickly, and it is as hard to shake as one twice as heavy." },
    { ask: "Your neighbour's music has high notes and bass. Which part comes through the wall?", from: { f: 1000, rho_v: 2000, h: 20, theta: 20, rho_0: 1.18, c: 345 }, to: { f: 100, rho_v: 2000, h: 20, theta: 20, rho_0: 1.18, c: 345 }, tell: "The bass. At a tenth of the frequency the wall keeps out about 20 dB less, so a hundred times as much of the energy gets through." },
  ],
};

export const WAVES: Live[] = [spring, pendulum, hanging, turning, maxima, bowl, passing, swingV, swingA, damped, creeping, resonance, twisting, running, waving, wheel, plucked, power, lump, spreading, distances, stepping, stands, stringNotes, stringFits, openNotes, openFits, closedNotes, closedFits, soliton, moved, pressed, inFluid, inSolid, inGas, inAir, decibels, adding, beats, listener, bothMoving, jet, echoes, critical, wall];
