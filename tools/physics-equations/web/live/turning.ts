// Adjustable drawings of turning, of solids that give way, of gravity and orbits, and of motion seen from a moving place.
import { DEG, arc, area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, trolley, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** A number with a word, in the singular where it reads 1. */
const count = (q: number, one: string): string => { const s = say(q, "", 3); return `${s} ${one}${s === "1" ? "" : "s"}`; };
/** A share in percent. It says 100% only where it is exactly that. */
const pc = (q: number, sig = 3): string => { const s = say(100 * q, "", sig); return s !== "100" || Math.abs(q - 1) < 1e-9 ? `${s}%` : q < 1 ? "nearly 100%" : "just over 100%"; };
/** A point at a distance and an angle (radians, anticlockwise from the right) from another. */
const from = (x: number, y: number, r: number, a: number): P => [x + r * Math.cos(a), y - r * Math.sin(a)];
/** A curved arrow round a point, from the angle a on by d. */
const swirl = (x: number, y: number, r: number, a: number, d: number, cls: string, head = 9): string => {
  if (Math.abs(d) * r < 4) return "";
  const s = Math.sign(d), h = Math.min(head, Math.abs(d) * r * 0.7), [ex, ey] = from(x, y, r, a + d), b = a + d - (s * h) / r, [bx, by] = from(x, y, r, b);
  return arc(x, y, r, a, b, cls) + arrow(bx, by, ex, ey, cls, h);
};
/** A length to compare with: a line with two ends and its value above. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + text(x + w / 2, y - 7, label, "middle", "pp-small pp-on");

// ---------- a wheel that speeds up or slows down ----------
export const spun = ({ theta_0 = 0, omega_0, alpha, t }: Values): { w: number; th: number } => ({ w: omega_0 + alpha * t, th: theta_0 + omega_0 * t + (alpha * t * t) / 2 });
const SP = { x: 166, y: 92, s: 29, w: 4, t: 6, strip: 104, turn: 16.2 };
const spin = (l: Pick<Live, "id" | "title" | "finds" | "guesses">, more: Live["controls"] = []): Live => ({
  ...l, entries: Object.keys(l.finds), beyond: Object.keys(l.finds), w: 360, h: 240, moves: true, runs: "t",
  caption: "Left: the wheel, with one spoke painted. The curved arrow over it shows which way it turns, and how fast. Right: its angular velocity against time. The shaded area under the line is the angle turned. Below: the whole turns so far, with a dot for each second that has passed. Anticlockwise counts as positive. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 6, step: 0.1, start: 3 },
    { s: "alpha", name: "angular acceleration", unit: "rad/s^2", min: -2, max: 2, step: 0.1, start: 2 },
    { s: "omega_0", name: "angular velocity at the start", unit: "rad/s", min: 0, max: 8, step: 0.1, start: 2 },
    ...more,
  ],
  draw(v) {
    const { w, th } = spun(v), px = (t: number): number => SP.x + t * SP.s, py = (q: number): number => SP.y - q * SP.w, at = (t: number): number => SP.strip + (spun({ ...v, theta_0: 0, t }).th / TAU) * SP.turn;
    let s = dot(68, 84, 50, "pp-block") + [0, 1, 2, 3, 4, 5].map((i) => line(68, 84, ...from(68, 84, 50, th + (i * Math.PI) / 3), i ? "pp-thin" : "pp-a pp-thick")).join("") + dot(68, 84, 4, "pp-line pp-full") + swirl(68, 84, 59, Math.PI / 2, w * 0.09, "pp-b");
    s += area([[px(0), py(0)], [px(0), py(v.omega_0)], [px(v.t), py(w)], [px(v.t), py(0)]]) + line(px(0), 142, px(0), 8, "pp-thin") + line(px(0), py(0), px(6), py(0), "pp-thin") + line(px(0), py(v.omega_0), px(6), py(spun({ ...v, t: 6 }).w), "pp-b pp-dash") + line(px(0), py(v.omega_0), px(v.t), py(w), "pp-b") + dot(px(v.t), py(w), 5, "pp-b pp-full");
    for (const q of [-10, 0, 10, 20]) s += line(px(0) - 4, py(q), px(0), py(q), "pp-line") + text(px(0) - 7, py(q) + 5, say(q), "end", "pp-small");
    s += text(px(0) + 6, 17, "rad/s", "start", "pp-small pp-on") + [2, 4, 6].map((q) => line(px(q), py(0) - 3, px(q), py(0) + 3, "pp-line") + text(px(q), 158, `${q}${q === 6 ? " s" : ""}`, "middle", "pp-small")).join("");
    // the turns, laid out along a line
    const y = 198;
    s += line(8, y, 352, y, "pp-line") + [-5, 0, 5, 10, 15].map((q) => line(SP.strip + q * SP.turn, y - 5, SP.strip + q * SP.turn, y + 5, "pp-line") + text(SP.strip + q * SP.turn, y + 22, say(q), "middle", "pp-small")).join("") + text(8, y - 18, "whole turns", "start", "pp-small");
    for (let q = 0; q <= v.t + 1e-9; q++) s += dot(at(q), y, 4, q ? "pp-a pp-full" : "pp-wheel");
    return s + dot(at(v.t), y, 6.5, "pp-b");
  },
  says(v) {
    const { w } = spun(v), th = spun({ ...v, theta_0: 0 }).th, stop = v.alpha < 0 ? -v.omega_0 / v.alpha : NaN, turned = count(th / TAU, "turn");
    if (v.t === 0) return "The clock is about to start.";
    if (v.alpha === 0) return v.omega_0 === 0 ? "Nothing sets it turning, so it stays at rest." : `No angular acceleration: it turns by the same angle in every second, ${turned} so far.`;
    if (v.omega_0 === 0) return `From rest, the angle grows with the square of the time: ${turned} so far.`;
    if (v.alpha > 0) return `It turns further in each second than in the one before, so the dots spread out: ${turned} so far.`;
    if (Math.abs(w) < 1e-9) return `It stands still for an instant, after ${turned}.`;
    return stop < v.t ? `It came to rest after ${say(stop, "s")} and now turns the other way. ${Math.abs(th) < 1e-9 ? "It is back exactly where it started." : th > 0 ? `It is still ${turned} ahead of where it started.` : `It is already ${count(-th / TAU, "turn")} past its start, the other way.`}` : `It turns less in each second than in the one before: ${turned} so far. If this goes on, it stops ${say(stop, "s")} after the start.`;
  },
});
const turnedBy = spin({
  id: "spin-angle", title: "How far has the wheel turned?", finds: { "angle-constant-angular-acceleration": (v) => spun(v).th },
  guesses: [
    { ask: "From rest, let twice as much time pass. Has it turned twice as far?", from: { theta_0: 0, omega_0: 0, alpha: 2, t: 3 }, to: { theta_0: 0, omega_0: 0, alpha: 2, t: 6 }, tell: "Four times as far. By then it is turning twice as fast, and it has also been turning for twice as long." },
    { ask: "It takes 3 seconds to slow to a standstill. Let the same angular acceleration go on for 3 more. Where is it then?", from: { theta_0: 0, omega_0: 6, alpha: -2, t: 3 }, to: { theta_0: 0, omega_0: 6, alpha: -2, t: 6 }, tell: "Back where it started, turning as fast as at first but the other way. The area below the axis cancels the area above it." },
  ],
}, [{ s: "theta_0", name: "angle at the start", unit: "rad", min: 0, max: 6, step: 0.1, start: 0, more: true }]);
const turnsAt = spin({
  id: "spin-speed", title: "Speed a wheel up, or slow it down", finds: { "angular-velocity-constant-acceleration": (v) => spun(v).w },
  guesses: [
    { ask: "From rest, it has reached 8 rad/s after 4 seconds. Start it at 4 rad/s instead, with the same acceleration. How fast is it then?", from: { omega_0: 0, alpha: 2, t: 4 }, to: { omega_0: 4, alpha: 2, t: 4 }, tell: "It reaches 12 rad/s. The speed at the start is added on: the line moves up by 4 and keeps its slope." },
    { ask: "It takes 3 seconds to slow to a standstill. What does the same angular acceleration do in 3 more?", from: { omega_0: 6, alpha: -2, t: 3 }, to: { omega_0: 6, alpha: -2, t: 6 }, tell: "It turns the wheel the other way, up to the speed that it had at first. The angular velocity is now negative: −6 rad/s." },
  ],
});

// ---------- standing on a turntable ----------
export const rim = ({ r, omega }: Values): { v: number; a: number } => ({ v: r * omega, a: r * omega ** 2 });
const turntable: Live = {
  id: "turntable", entries: ["tangential-speed", "centripetal-acceleration-angular"], title: "Stand on a turntable", w: 360, h: 236, moves: true, keeps: true, beyond: ["tangential-speed"],
  caption: "A disc of 1 m radius from above, turning steadily at true speed. The large dot is where you stand. The navy arrow is your speed along the circle, and the brown one your acceleration towards the axis. Each keeps one scale.",
  controls: [
    { s: "r", name: "distance from the axis", unit: "m", min: 0.1, max: 1, step: 0.01, start: 0.6 },
    { s: "omega", name: "angular velocity", unit: "rad/s", min: 0, max: 5, step: 0.1, start: 3 },
  ],
  still: 0.2,
  finds: { "tangential-speed": (v) => rim(v).v, "centripetal-acceleration-angular": (v) => rim(v).a },
  draw(v, t, kept) {
    const cx = 108, cy = 118, R = 88, a = v.omega * t, q = rim(v), [x, y] = from(cx, cy, v.r * R, a), k = kept && rim(kept);
    const pair = (w: Values, cls: string[], A: number): string => { const o = rim(w), [px, py] = from(cx, cy, w.r * R, A); return vector(px, py, -Math.sin(A) * o.v * 11, -Math.cos(A) * o.v * 11, cls[0]) + vector(px, py, -Math.cos(A) * o.a * 3.2, Math.sin(A) * o.a * 3.2, cls[1]); };
    let s = dot(cx, cy, R, "pp-block") + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => line(...from(cx, cy, R - 9, a + (i * Math.PI) / 4), ...from(cx, cy, R, a + (i * Math.PI) / 4), "pp-line")).join("") + dot(cx, cy, v.r * R, "pp-thin pp-dash");
    if (kept && kept.r !== v.r) s += dot(cx, cy, kept.r * R, "pp-thin pp-kept");
    s += line(cx, cy, x, y, "pp-thin") + dot(cx, cy, 3.5, "pp-line pp-full") + pair(v, ["pp-a", "pp-b pp-thick"], a) + dot(x, y, 6, "pp-a pp-full");
    const row = (yy: number, name: string, val: number, unit: string, cls: string, old?: number): string => arrow(222, yy - 5, 246, yy - 5, cls) + text(254, yy, name, "start", "pp-small") + text(254, yy + 20, say(val, unit), "start") + (old !== undefined && Math.abs(old - val) > 1e-9 ? text(254, yy + 39, `was ${say(old, unit)}`, "start", "pp-small") : "");
    return s + row(66, "speed", q.v, "m/s", "pp-a", k?.v) + row(148, "acceleration", q.a, "m/s^2", "pp-b pp-thick", k?.a);
  },
  says(v) {
    const g = rim(v).a / 9.8;
    return v.omega === 0 ? "The disc is at rest, so there is no speed and no acceleration." : `One round takes ${say(TAU / v.omega, "s")}, wherever you stand. The acceleration is ${pc(g, 2)} of that of free fall on Earth.`;
  },
  guesses: [
    { ask: "Walk from halfway to the edge. Do you go round in less time?", from: { r: 0.5, omega: 3 }, to: { r: 1, omega: 3 }, tell: "No, a round takes just as long. But you have twice as far to go in that time, so both your speed and your acceleration double." },
    { ask: "Double the angular velocity. Does the acceleration double as well?", from: { r: 0.8, omega: 2 }, to: { r: 0.8, omega: 4 }, tell: "It becomes four times as large, while the speed only doubles. In the formula, ω is squared." },
    { ask: "Stand half as far out on a disc that turns twice as fast. Your speed is the same. Is the acceleration?", from: { r: 0.8, omega: 2.5 }, to: { r: 0.4, omega: 5 }, tell: "No, it doubles. At the same speed, a tighter circle means that your direction changes faster." },
  ],
};

// ---------- a spanner ----------
export const twist = ({ r, F, theta }: Values): number => r * F * Math.sin(theta * DEG);
const SPAN = { x: 62, y: 132, m: 340, N: 0.45 };
const spanner: Live = {
  id: "spanner", entries: ["torque"], title: "Pull on a spanner", w: 360, h: 240, moves: false, keeps: true,
  caption: "A spanner on a nut, to scale. The brown arrow is your pull F, and θ is its angle to the line from the nut to your hand. The dashed line carries the force on in both directions. The green line is the shortest distance from the nut to it: the part of the length that counts. The curved navy arrow is the torque: its length grows with it.",
  controls: [
    { s: "r", name: "distance from the nut to the hand", unit: "m", min: 0.1, max: 0.5, step: 0.01, start: 0.4 },
    { s: "F", name: "force", unit: "N", min: 0, max: 200, step: 5, start: 150 },
    { s: "theta", name: "angle of the pull", unit: "deg", min: 0, max: 180, step: 1, start: 60 },
  ],
  finds: { torque: twist },
  draw(v, _t, kept) {
    const { x, y, m } = SPAN, a = v.theta * DEG, hx = x + v.r * m, L = v.F * SPAN.N, d: P = [Math.cos(a), -Math.sin(a)], tau = twist(v), along = v.r * m * Math.cos(a), foot: P = [hx - along * d[0], y - along * d[1]];
    let s = box(x, y - 7, v.r * m + 8, 14) + dot(x, y, 19, "pp-block") + area(range(0, 5, 5).map((i): P => from(x, y, 11, (i * Math.PI) / 3)), "pp-nut") + dot(x, y, 2.5, "pp-line pp-full");
    s += line(hx, y, Math.min(352, hx + 70), y, "pp-thin pp-dash");
    if (kept) { const kx = x + kept.r * m, b = kept.theta * DEG, K = kept.F * SPAN.N; s += line(kx, y, kx + K * Math.cos(b), y - K * Math.sin(b), "pp-thin pp-kept") + dot(kx + K * Math.cos(b), y - K * Math.sin(b), 3, "pp-thin pp-full"); }
    const reach = Math.max(L + 40, along > 0 ? along + 18 : 40);
    s += clip("line", 0, 0, 360, 240, line(foot[0] - d[0] * 18, foot[1] - d[1] * 18, hx + d[0] * (L + 40), y + d[1] * (L + 40), "pp-b pp-dash pp-faint") + line(hx - d[0] * reach, y - d[1] * reach, hx, y, "pp-b pp-dash pp-faint"));
    if (Math.sin(a) > 0.02) { const h = v.r * m * Math.sin(a); s += line(x, y, ...foot, "pp-c pp-thick") + (h <= 24 ? "" : Math.abs(along) < 45 ? text(Math.max((x + foot[0]) / 2, x + 46), y + Math.max(0, foot[1] - y) * 0.5 + 26, say(h / m, "m", 3), "middle", "pp-small pp-on") : text(x + (foot[0] - x) * 0.55 + -10, y + (foot[1] - y) * 0.55 + (along > 0 ? 24 : -14), say(h / m, "m", 3), "end", "pp-small pp-on")); }
    s += (v.theta > 8 && v.theta < 172 ? arc(hx, y, 26, 0, a, "pp-line") + text(...from(hx, y - -5, 40, a / 2), sym("θ"), "middle", "pp-on") : "") + vector(hx, y, d[0] * L, d[1] * L, "pp-b pp-thick") + (L > 6 ? text(Math.max(14, hx + d[0] * (L + 21)), y + d[1] * (L + 21) + (Math.sin(a) < 0.15 ? -12 : 5), sym("F"), "middle", "pp-on") : "") + dot(hx, y, 4, "pp-b pp-full");
    return s + swirl(x, y, 31, 100 * DEG, tau * 2.1 * DEG, "pp-a pp-thick", 11) + ruler(286, 228, 0.2 * m, "0.2 m");
  },
  says(v) {
    const q = Math.sin(v.theta * DEG);
    if (v.F === 0) return "Without a force there is no torque.";
    if (q < 1e-9) return "The force points straight along the spanner. However large it is, the nut feels no turning at all.";
    return v.theta === 90 ? "At right angles to the spanner, the whole length counts. For this force and this place of the hand, nothing gives more torque." : q >= 0.9995 ? "So close to a right angle, almost the whole length counts. For this force and this place of the hand, exactly 90° would give hardly more torque." : `Only ${say(q * 100, "", 3)}% of the length counts. The same pull at 90° would give ${say(v.r * v.F, "N*m")}.`;
  },
  handle: { at: (v) => [SPAN.x + v.r * SPAN.m + v.F * SPAN.N * Math.cos(v.theta * DEG), SPAN.y - v.F * SPAN.N * Math.sin(v.theta * DEG)], drag: (x, y, v) => { const a = x - SPAN.x - v.r * SPAN.m, b = Math.max(0, SPAN.y - y); return { ...v, F: Math.hypot(a, b) / SPAN.N, theta: Math.atan2(b, a) / DEG }; } },
  guesses: [
    { ask: "Hold the spanner half as far out. How hard must you pull for the same torque?", from: { r: 0.4, F: 80, theta: 90 }, to: { r: 0.2, F: 160, theta: 90 }, tell: "Twice as hard. The torque is the same as before, because force times distance is unchanged. That is why a long spanner helps." },
    { ask: "Pull at 60° instead of 90°. Do you lose a third of the torque?", from: { r: 0.4, F: 150, theta: 90 }, to: { r: 0.4, F: 150, theta: 60 }, tell: "Much less: only 13%. Near a right angle the sine hardly changes, so the direction need not be exact." },
    { ask: "Now push along the spanner, towards the nut, with the same force. How much torque is left?", from: { r: 0.4, F: 150, theta: 60 }, to: { r: 0.4, F: 150, theta: 180 }, tell: "None. The line of the force now runs through the nut, so no part of the length counts." },
  ],
};

// ---------- masses pulled in ----------
export const pulled = ({ I_i, I_f, omega_i }: Values): { w: number; Ki: number; Kf: number } => { const w = (I_i * omega_i) / I_f; return { w, Ki: 0.5 * I_i * (TAU * omega_i) ** 2, Kf: 0.5 * I_f * (TAU * w) ** 2 }; };
/** Distance from the axis of two masses of 10 kg that together have this moment of inertia, in metres. */
export const armOf = (I: number): number => Math.sqrt(I / 20);
const rotor = (cx: number, cy: number, r: number, a: number, cls = "pp-block"): string => dot(cx, cy, r, "pp-thin pp-dash") + line(...from(cx, cy, r, a), ...from(cx, cy, r, a + Math.PI), "pp-line") + dot(...from(cx, cy, r, a), 9, cls) + dot(...from(cx, cy, r, a + Math.PI), 9, cls) + dot(cx, cy, 4, "pp-a pp-full");
const pullIn: Live = {
  id: "pull-in", entries: ["angular-momentum-conservation"], title: "Pull the masses in", w: 360, h: 240, unit: "rev/s", moves: true,
  caption: "Two masses of 10 kg turn freely about an axis, seen from above. Left: at the start. Right: the same two after they were moved along the rod, whose own mass is left out. No torque acts from outside. The circles are to scale. Played four times slower than real. The bars compare the two kinetic energies.",
  controls: [
    { s: "I_f", name: "moment of inertia at the end", unit: "kg*m^2", min: 5, max: 22, step: 0.1, start: 5.4, marks: [["Gymnast tucked in", 5.4]] },
    { s: "I_i", name: "moment of inertia at the start", unit: "kg*m^2", min: 5, max: 22, step: 0.1, start: 21.6, marks: [["Gymnast stretched out", 21.6]] },
    { s: "omega_i", name: "angular velocity at the start", unit: "rev/s", min: 0.1, max: 1, step: 0.05, start: 0.5 },
  ],
  still: 0.5,
  finds: { "angular-momentum-conservation": (v) => pulled(v).w },
  draw(v, t) {
    const { w, Ki, Kf } = pulled(v), side = (cx: number, I: number, q: number, name: string): string => rotor(cx, 88, armOf(I) * 70, TAU * q * (t / 4) + 0.5) + text(cx, 184, `${name}: ${say(q, "rev/s")}`, "middle", "pp-small");
    const bar = (y: number, K: number, name: string, cls: string): string => text(8, y + 11, `energy ${name}`, "start", "pp-small") + box(104, y, (K / Math.max(Ki, Kf)) * 180, 13, `${cls} pp-full`) + text(110 + (K / Math.max(Ki, Kf)) * 180, y + 11, say(K, "J"), "start", "pp-small");
    return side(92, v.I_i, v.omega_i, "start") + side(268, v.I_f, w, "end") + line(180, 14, 180, 142, "pp-thin") + ruler(145, 164, 70, "1 m") + bar(199, Ki, "at start", "pp-b") + bar(219, Kf, "at end", "pp-a");
  },
  says(v) {
    const { Ki, Kf } = pulled(v), k = armOf(v.I_f) / armOf(v.I_i);
    if (Math.abs(v.I_f - v.I_i) < 1e-9) return "The masses stay where they were, so nothing changes.";
    const now = Math.abs(k - 1) < 0.006 ? "The masses are now very nearly as far out as before." : `The masses are now ${say(k, "", 3)} times as far out as before.`;
    return v.I_f < v.I_i ? `${now} The energy grew by ${say(Kf - Ki, "J")}: that is the work done by pulling them inwards.` : `${now} The angular momentum is the same, but ${say(Ki - Kf, "J")} of energy has gone from the motion to whatever held the masses back.`;
  },
  guesses: [
    { ask: "Pull the masses to half their distance. Do they turn twice as fast?", from: { I_i: 20, I_f: 20, omega_i: 0.5 }, to: { I_i: 20, I_f: 5, omega_i: 0.5 }, tell: "Four times as fast. The moment of inertia goes with the square of the distance, so it drops to a quarter." },
    { ask: "The angular momentum stays the same. Does the energy stay the same too?", from: { I_i: 20, I_f: 20, omega_i: 0.5 }, to: { I_i: 20, I_f: 10, omega_i: 0.5 }, tell: "No, it doubles. Whoever pulls the masses in has to do work, and that work goes into the motion." },
  ],
};

// ---------- a torque on two masses ----------
export const gain = ({ tau_net, I }: Values): number => tau_net / I;
const push: Live = {
  id: "push", entries: ["newton-second-law-rotation"], title: "Get it turning", w: 360, h: 200, moves: true, keeps: true, beyond: ["newton-second-law-rotation"],
  caption: "Two masses of 10 kg on a light rod, seen from above, start from rest under a steady torque without friction. The moment of inertia says how far out they sit. The brown arrow is the torque. The bars show how far the rod has turned after 1, 2 and 3 seconds. Played at half speed.",
  controls: [
    { s: "tau_net", name: "net torque", unit: "N*m", min: 2, max: 20, step: 0.5, start: 15 },
    { s: "I", name: "moment of inertia", unit: "kg*m^2", min: 5, max: 22, step: 0.1, start: 7.5 },
  ],
  still: 2,
  finds: { "newton-second-law-rotation": gain },
  draw(v, t, kept) {
    const a = gain(v), u = Math.min(3, (t / 2) % 3.4), turned = (q: Values, s: number): number => (gain(q) * s * s) / 2 / TAU, k = 42;
    let s = (kept && kept.I !== v.I ? dot(94, 92, armOf(kept.I) * 70, "pp-thin pp-kept") : "") + rotor(94, 92, armOf(v.I) * 70, (a * u * u) / 2) + swirl(94, 92, 19, 100 * DEG, v.tau_net * 13 * DEG, "pp-b", 9);
    s += ruler(59, 192, 70, "1 m") + text(200, 22, "turned after", "start", "pp-small");
    [1, 2, 3].forEach((q, i) => { const y = 34 + i * 46, w = turned(v, q) * k; s += text(200, y + 14, `${q} s`, "start", "pp-small") + box(224, y + 3, w, 13, "pp-a pp-full") + text(224, y + 32, count(turned(v, q), "turn"), "start", "pp-small") + (kept ? line(224 + turned(kept, q) * k, y - 1, 224 + turned(kept, q) * k, y + 20, "pp-line pp-kept") : ""); });
    return s;
  },
  says(v) {
    return `The masses sit ${say(armOf(v.I), "m")} from the axis. After 3 seconds the rod turns at ${say((3 * gain(v)) / TAU, "rev/s")}, and it has turned nine times as far as after the first second.`;
  },
  guesses: [
    { ask: "Move the masses twice as far out, with the same torque. How much more slowly does it get going?", from: { tau_net: 20, I: 5 }, to: { tau_net: 20, I: 20 }, tell: "At a quarter of the rate. The same masses count four times as much there, because the moment of inertia goes with the square of the distance." },
    { ask: "Now apply four times the torque to the masses that sit twice as far out. Do they catch up?", from: { tau_net: 5, I: 5 }, to: { tau_net: 20, I: 20 }, tell: "Yes, exactly. Torque and moment of inertia have both grown four times, so the angular acceleration is the same." },
  ],
};

// ---------- rolling ----------
const wheel = (x: number, y: number, r: number, a: number): string => dot(x, y, r, "pp-block") + [0, 1, 2].map((i) => line(...from(x, y, r, a + (i * Math.PI) / 3), ...from(x, y, r, a + Math.PI + (i * Math.PI) / 3), "pp-thin")).join("") + dot(x, y, 3, "pp-line pp-full");
export const topSpeed = (v: Values): number => 2 * v.R * v.omega;
const rollSpeed: Live = {
  id: "roll-speed", entries: ["rolling-speed"], title: "How fast is each part of a rolling wheel?", w: 360, h: 190, moves: true, keeps: true,
  caption: "A wheel rolls to the right without slipping, at true speed. The view travels along with it, so the ground slides by underneath. The arrows are the velocities over the ground, on one scale: of the centre (brown) and of points on the rim (navy).",
  controls: [
    { s: "R", name: "radius of the wheel", unit: "m", min: 0.2, max: 0.5, step: 0.01, start: 0.4 },
    { s: "omega", name: "angular velocity", unit: "rad/s", min: 0, max: 6, step: 0.1, start: 4 },
  ],
  finds: { "rolling-speed": (v) => v.R * v.omega },
  draw(v, t, kept) {
    const g = 150, x = 110, k = 110, m = 18, r = v.R * k, y = g - r, c = v.R * v.omega;
    let s = line(4, g, 356, g, "pp-ground");
    for (let q = (((-c * k * t) % 40) + 40) % 40; q < 356; q += 40) s += q > 4 ? line(q, g, q - 6, g + 7, "pp-line") : "";
    s += wheel(x, y, r, -v.omega * t);
    if (kept) s += kept.R !== v.R ? dot(x, g - kept.R * k, kept.R * k, "pp-thin pp-kept") : "";
    for (const a of [180, 135, 45, 0]) { const b = a * DEG, [px, py] = from(x, y, r, b); s += vector(px, py, c * m * (1 + Math.sin(b)), c * m * Math.cos(b), "pp-a"); }
    s += vector(x, y - r, 2 * c * m, 0, "pp-a pp-thick") + vector(x, y, c * m, 0, "pp-b pp-thick") + dot(x, g, 5, "pp-a pp-full");
    const tag = (yy: number, q: number): string => text(x + q * m + 12, yy, say(q, "m/s"), "start", "pp-small pp-on");
    return s + (c > 0 ? tag(y - r + 5, 2 * c) + text(352, y + 5, `centre: ${say(c, "m/s")}`, "end", "pp-small pp-on") : "") + text(x, g + 27, "0 m/s here", "middle", "pp-small");
  },
  says(v) {
    return v.omega === 0 ? "The wheel is at rest." : `The top moves at ${say(topSpeed(v), "m/s")}, twice as fast as the centre. The point that touches the ground is at rest for that instant.`;
  },
  guesses: [
    { ask: "Let the wheel turn twice as fast. How fast does its lowest point move over the ground now?", from: { R: 0.4, omega: 3 }, to: { R: 0.4, omega: 6 }, tell: "Still not at all. There, the forward motion and the turning cancel exactly. At the top they add up, to twice the speed of the centre." },
    { ask: "Take a wheel half as large, but roll along at the same speed. What has to change?", from: { R: 0.5, omega: 3 }, to: { R: 0.25, omega: 6 }, tell: "It has to turn twice as fast. The speeds of the centre and of the top are the same as before." },
  ],
};
const TRACK = { x: 32, g: 118, k: 48 };
const rollFar: Live = {
  id: "roll-distance", entries: ["rolling-distance"], title: "Roll the wheel out", w: 360, h: 164, unit: "m", moves: true, keeps: true, runs: "theta",
  caption: "The wheel rolls without slipping, to scale, and turns once a second when you press Play. Rolling lays its rim along the ground: the brown line is as long as the rim that has rolled over it. The navy dot is painted on the rim, and the thin curve is its path. The small marks under the ground are one wheel width apart.",
  controls: [
    { s: "theta", name: "angle turned", unit: "rev", min: 0, max: 2, step: 0.05, start: 1 },
    { s: "R", name: "radius of the wheel", unit: "m", min: 0.2, max: 0.5, step: 0.01, start: 0.4 },
  ],
  finds: { "rolling-distance": (v) => v.R * TAU * v.theta },
  draw(v, _t, kept) {
    const { x, g, k } = TRACK, r = v.R * k, a = TAU * v.theta, d = r * a, at = (q: number): P => [x + r * (q - Math.sin(q)), g - r * (1 - Math.cos(q))];
    let s = line(4, g, 356, g, "pp-ground") + dot(x, g - r, r, "pp-thin pp-dash");
    for (let q = 0; x + 2 * r * q <= 350; q++) s += line(x + 2 * r * q, g + 3, x + 2 * r * q, g + 10, "pp-line");
    s += path(range(0, Math.max(a, 1e-3), 120).map(at), "pp-thin") + wheel(x + d, g - r, r, -a) + dot(...at(a), 5, "pp-a pp-full") + line(x, g, x + d, g, "pp-b pp-thick");
    if (kept) s += line(x + kept.R * k * TAU * kept.theta, g - 14, x + kept.R * k * TAU * kept.theta, g + 14, "pp-line pp-kept");
    return s + (d > 40 ? span(x, g + 22, x + d, g + 22, "") : "") + text(Math.max(x + d / 2, 60), g + 41, say(v.R * a, "m"), "middle", "pp-small pp-on");
  },
  says(v) {
    const w = say(Math.PI * v.theta, "");
    return v.theta === 0 ? "It has not moved yet. One full turn will take it as far as its rim is long." : `The wheel has moved by ${w === "1" ? "about its own width" : `${w} times its own width`}. For each full turn that is ${say(Math.PI, "")} widths, whatever its size.`;
  },
  guesses: [
    { ask: "Take a wheel twice as large and turn it once. How many of its own widths does it move?", from: { theta: 1, R: 0.25 }, to: { theta: 1, R: 0.5 }, tell: "3.14 widths, as before: that number is π. In metres it goes twice as far." },
    { ask: "Let the large wheel make only half a turn. Which goes further, this or a full turn of the small one?", from: { theta: 1, R: 0.25 }, to: { theta: 0.5, R: 0.5 }, tell: "They go equally far. Twice the radius and half the angle give the same distance." },
  ],
};

// ---------- a race down a slope ----------
export const down = ({ m, g, theta, I_CM, r }: Values): number => (m * g * Math.sin(theta * DEG)) / (m + I_CM / r ** 2);
/** Share of m r² that the moment of inertia makes up: 0.5 for a solid disc, 1 for a thin hoop. */
export const shapeOf = ({ m, I_CM, r }: Values): number => I_CM / (m * r * r);
const LANE = 2; // metres
export const raceTime = (a: number): number => Math.sqrt((2 * LANE) / a);
const race: Live = {
  id: "slope-race", entries: ["rolling-down-incline"], title: "Race a wheel against a sliding block", w: 360, h: 240, moves: true,
  caption: "Two equal slopes, 2 m long and drawn to scale. On the upper one a wheel rolls without slipping. On the lower one a block slides without friction. The brown ring shows how far out the mass of the wheel sits: with all of it on this ring, the moment of inertia would be the same. Played at half speed.",
  controls: [
    { s: "I_CM", name: "moment of inertia", unit: "kg*m^2", min: 0, max: 0.04, step: 0.0005, start: 0.01 },
    { s: "r", name: "radius of the wheel", unit: "m", min: 0.1, max: 0.2, step: 0.005, start: 0.1 },
    { s: "m", name: "mass of the wheel", unit: "kg", min: 1, max: 4, step: 0.1, start: 1 },
    { s: "theta", name: "slope", unit: "deg", min: 5, max: 25, step: 1, start: 15, more: true },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 9.8, step: 0.01, start: 9.8, more: true, marks: [["Moon", 1.62], ["Earth", 9.8]] },
  ],
  still: 2.3,
  finds: { "rolling-down-incline": down },
  draw(v, t) {
    const k = 112, q = v.theta * DEG, a = down(v), free = v.g * Math.sin(q), T = raceTime(a), u = (t / 2) % (T + 0.6), way = (acc: number): number => Math.min(LANE, (acc * u * u) / 2) * k, R = v.r * k, d: P = [Math.cos(q), Math.sin(q)], up: P = [Math.sin(q), -Math.cos(q)];
    const slope = (y: number): string => line(48, y, 48 + d[0] * LANE * k, y + d[1] * LANE * k, "pp-ground") + line(48 + d[0] * LANE * k - up[0] * 5, y + d[1] * LANE * k - up[1] * 5, 48 + d[0] * LANE * k + up[0] * 26, y + d[1] * LANE * k + up[1] * 26, "pp-c");
    const on = (y: number, s: number, h: number): P => [48 + d[0] * s + up[0] * h, y + d[1] * s + up[1] * h], [wx, wy] = on(58, way(a), R), [bx, by] = on(112, way(free), 9), ring = Math.sqrt(v.I_CM / v.m) * k;
    let s = slope(58) + slope(112) + wheel(wx, wy, R, -way(a) / R) + (ring > 1.5 ? dot(wx, wy, ring, "pp-b pp-thick") : "") + `<g transform="translate(${n(bx)} ${n(by)}) rotate(${v.theta})">${box(-14, -9, 28, 18)}</g>`;
    s += text(8, 232, `wheel: ${say(T, "s", 3)}`, "start", "pp-small") + text(122, 232, `block: ${say(raceTime(free), "s", 3)}`, "start", "pp-small");
    return s + line(252, 226, 252 + 0.5 * k, 226, "pp-line") + line(252, 222, 252, 230, "pp-line") + line(252 + 0.5 * k, 222, 252 + 0.5 * k, 230, "pp-line") + text(322, 231, "0.5 m", "start", "pp-small");
  },
  says(v) {
    const near = (q: number, to: number): string => (Math.abs(q - to) < 1e-6 ? "" : "close to "), c = shapeOf(v), share = 1 / (1 + c), like = c > 1.02 ? "Some of the mass must sit further out than the rim that rolls, as in a reel that rolls on its thin axle." : Math.abs(c - 1) < 0.02 ? `This is ${near(c, 1)}the moment of inertia of a hoop, with all its mass at the rim.` : Math.abs(c - 0.5) < 0.02 ? `This is ${near(c, 0.5)}the moment of inertia of a solid disc.` : Math.abs(c - 0.4) < 0.015 ? `This is ${near(c, 0.4)}the moment of inertia of a solid sphere.` : "";
    if (c < 1e-9) return "With all the mass at the axis, none of the energy goes into turning. The wheel gains speed as fast as the sliding block.";
    return `${like ? `${like} ` : ""}The wheel gains speed at ${pc(share)} of the rate of the sliding block. The same share of its energy goes into moving along, and the rest into turning.`;
  },
  guesses: [
    { ask: "Take a hoop of the same size and twice the mass. Does it get down sooner?", from: { I_CM: 0.01, r: 0.1, m: 1, theta: 15, g: 9.8 }, to: { I_CM: 0.02, r: 0.1, m: 2, theta: 15, g: 9.8 }, tell: "No, in exactly the same time. It has twice the weight, but also twice the inertia, both for moving along and for turning." },
    { ask: "Now take a hoop twice as wide, with the same mass. Does the size matter?", from: { I_CM: 0.01, r: 0.1, m: 1, theta: 15, g: 9.8 }, to: { I_CM: 0.04, r: 0.2, m: 1, theta: 15, g: 9.8 }, tell: "No. The moment of inertia is four times as large, but the wheel also turns half as fast at the same speed, and the two cancel." },
    { ask: "Keep the mass and the size, but turn the hoop into a solid disc. Does that help?", from: { I_CM: 0.01, r: 0.1, m: 1, theta: 15, g: 9.8 }, to: { I_CM: 0.005, r: 0.1, m: 1, theta: 15, g: 9.8 }, tell: "Yes. Less energy goes into turning, so it speeds up a third faster. What counts is where the mass sits, not how much there is." },
  ],
};

// ---------- a gyroscope ----------
export const precess = ({ r, M, g, I, omega }: Values): number => (r * M * g) / (I * omega);
/** Radius of a solid disc with this mass and moment of inertia, in metres. */
export const discOf = ({ M, I }: Values): number => Math.sqrt((2 * I) / M);
const gyro: Live = {
  id: "gyroscope", entries: ["gyroscope-precession"], title: "Why does it not fall?", w: 360, h: 236, moves: true,
  caption: "A spinning disc on a light axle that rests on a stand at one end only. The drawing is to scale for a solid disc and seen a little from above. Navy: the angular momentum L of the spin, along the axle. Brown: the torque τ of the weight. It is level and at right angles to L, and so it shows where the tip of L goes next. The arrows fade behind the disc. The axle goes round at true speed. The spin is drawn 40 times slower.",
  controls: [
    { s: "omega", name: "spin", unit: "rad/s", min: 100, max: 300, step: 5, start: 150 },
    { s: "r", name: "distance from the stand to the disc", unit: "m", min: 0.02, max: 0.06, step: 0.005, start: 0.05 },
    { s: "M", name: "mass of the disc", unit: "kg", min: 0.2, max: 0.4, step: 0.01, start: 0.3 },
    { s: "I", name: "moment of inertia", unit: "kg*m^2", min: 0.0003, max: 0.0008, step: 0.000025, start: 0.000375, more: true },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 9.8, step: 0.01, start: 9.8, more: true, marks: [["Moon", 1.62], ["Earth", 9.8]] },
  ],
  still: 0.25,
  finds: { "gyroscope-precession": precess },
  draw(v, t) {
    const k = 900, cx = 180, cy = 118, w = precess(v), f = -1.5 + w * t, c = Math.cos(f), s = Math.sin(f), put = (x: number, y: number, z: number): P => [cx + x, cy - 0.5 * y - 0.87 * z], r = v.r * k, R = discOf(v) * k, spinAt = (v.omega * t) / 40;
    const rim2 = (b: number, d = r): P => put(d * c - R * Math.cos(b) * s, d * s + R * Math.cos(b) * c, R * Math.sin(b)), L = v.I * v.omega * 400, tau = v.r * v.M * v.g * 260, hub = put(r * c, r * s, 0), tip = put((r + 14 + L) * c, (r + 14 + L) * s, 0), out = put((r + 14) * c, (r + 14) * s, 0);
    const stand = line(cx, cy, cx, 214, "pp-ground") + line(cx - 26, 214, cx + 26, 214, "pp-ground") + dot(cx, cy, 4, "pp-line pp-full");
    const disc = area(range(0, TAU, 60).map((b) => rim2(b)), "pp-block") + line(...rim2(spinAt), ...hub, "pp-a pp-thick") + line(...rim2(spinAt + Math.PI), ...hub, "pp-thin");
    const axle = line(cx, cy, ...out, "pp-line"), round = path(range(0, TAU, 80).map((b) => put(r * Math.cos(b), r * Math.sin(b), 0)), "pp-thin pp-dash");
    const back = s > 0, arrows = `<g${back ? ` class="pp-faint"` : ""}>${arrow(...out, ...tip, "pp-a pp-thick", 9) + vector(...tip, -s * tau, -0.5 * c * tau, "pp-b pp-thick")}</g>`;
    return round + (back ? disc + axle + stand + arrows : stand + axle + disc + arrows) + text(tip[0] + 14 * s + (Math.abs(c) < 0.5 ? 0 : 12 * Math.sign(c)), tip[1] + 5 + (s > 0 ? -12 : 14), sym("L"), "middle", "pp-on") + (tau > 12 ? text(tip[0] - s * (tau + 13), tip[1] - 0.5 * c * (tau + 13) + 5, sym("τ"), "middle", "pp-on") : "") + ruler(294, 226, 0.05 * k, "5 cm") + text(8, 20, `once round in ${say(TAU / w, "s")}`, "start", "pp-small");
  },
  says(v) {
    const w = precess(v);
    return `The torque does not tip the disc over. It pulls the tip of the arrow L sideways, and the axle goes with it. The disc spins ${say(v.omega / w, "", 2)} times while the axle goes round once.`;
  },
  guesses: [
    { ask: "Spin the disc twice as fast. Does the axle go round faster?", from: { omega: 150, r: 0.05, M: 0.3, I: 0.000375, g: 9.8 }, to: { omega: 300, r: 0.05, M: 0.3, I: 0.000375, g: 9.8 }, tell: "No, half as fast. A larger angular momentum is harder to turn. As a real one loses spin, it circles faster and faster." },
    { ask: "Take a disc of the same size but twice as heavy. What changes?", from: { omega: 150, r: 0.05, M: 0.2, I: 0.0003, g: 9.8 }, to: { omega: 150, r: 0.05, M: 0.4, I: 0.0006, g: 9.8 }, tell: "Nothing: it goes round at the same rate. The weight pulls twice as hard, but the angular momentum is twice as large as well." },
    { ask: "Take it to the Moon, where gravity is weaker. Faster or slower?", from: { omega: 150, r: 0.05, M: 0.3, I: 0.000375, g: 9.8 }, to: { omega: 150, r: 0.05, M: 0.3, I: 0.000375, g: 1.62 }, tell: "About six times slower. It is the pull of gravity that drives the axle round, so weaker gravity drives it less." },
  ],
};

// ---------- a stretched bar ----------
/** Stretch in millimetres (modulus in GPa, area in mm², length in m), and stress in MPa. */
export const longer = ({ F_perp, A, L_0, Y }: Values): number => (F_perp * L_0) / (A * Y);
export const stressOf = ({ F_perp, A }: Values): number => F_perp / A;
const stretch: Live = {
  id: "stretch", entries: ["youngs-modulus"], title: "Pull on a rod", w: 360, h: 190, unit: "mm", moves: false, keeps: true,
  caption: "The same rod without a load (top) and pulled by the force F⊥ (bottom). It is fixed at the left. The length is to scale, but the stretch ΔL is drawn 100 times too large, or you would hardly see it. The thickness is enlarged too. The darker end is the stretch. The rule holds while the stretch grows in step with the force. Close to the breaking stress it no longer does.",
  controls: [
    { s: "F_perp", name: "pulling force", unit: "N", min: 500, max: 6000, step: 10, start: 5390 },
    { s: "A", name: "area of the cross-section", unit: "mm^2", min: 30, max: 100, step: 1, start: 30 },
    { s: "L_0", name: "length without a load", unit: "m", min: 0.5, max: 3, step: 0.1, start: 2 },
    { s: "Y", name: "Young's modulus", unit: "GPa", min: 50, max: 200, step: 5, start: 200 },
  ],
  finds: { "youngs-modulus": longer },
  draw(v, _t, kept) {
    const x = 18, k = 70, d = longer(v) * 7, L = v.L_0 * k, h = Math.sqrt(v.A) * 3, f = v.F_perp * 0.006, y1 = 38, y2 = 112, end = x + L + d;
    let s = line(x, 12, x, 146, "pp-ground") + range(0, 6, 6).map((i) => line(x, 20 + i * 20, x - 8, 28 + i * 20, "pp-thin")).join("") + `<path d="M${x} ${n(y1 - h / 2)}h${n(L)}v${n(h)}h${n(-L)}z" class="pp-block"/><path d="M${x} ${n(y2 - h / 2)}h${n(L + d)}v${n(h)}h${n(-L - d)}z" class="pp-block"/>`;
    s += area([[end - d, y2 - h / 2], [end, y2 - h / 2], [end, y2 + h / 2], [end - d, y2 + h / 2]], "pp-area-b") + line(x + L, y1 + h / 2, x + L, 152, "pp-thin pp-dash") + line(end, y2 + h / 2, end, 152, "pp-thin pp-dash");
    s += arrow(end, y2, end + Math.max(9, f), y2, "pp-b pp-thick", Math.min(9, 4 + f * 0.2)) + text(end + 14, y2 - 20, sym("F", "⊥"), "middle", "pp-on");
    if (kept) { const e = x + kept.L_0 * k + longer(kept) * 7; s += line(e, y2 - 26, e, y2 + 26, "pp-line pp-kept"); }
    s += line(x + L, 148, end, 148, "pp-b pp-thick") + text(Math.max(60, Math.min(290, (x + L + end) / 2)), 170, `Δ${sym("L")} = ${say(longer(v), "mm")}`, "middle", "pp-small");
    return s + text(x + L + 8, y1 + 5, say(v.L_0, "m"), "start", "pp-small");
  },
  says(v) {
    const q = stressOf(v);
    return `Each square millimetre carries ${say(q, "N")}, a stress of ${say(q, "MPa")}. Every metre of the rod gets ${say(longer(v) / v.L_0, "mm")} longer.`;
  },
  guesses: [
    { ask: "Take a rod twice as long, with the same force. Does it stretch more?", from: { F_perp: 5000, A: 50, L_0: 1.5, Y: 200 }, to: { F_perp: 5000, A: 50, L_0: 3, Y: 200 }, tell: "Yes, twice as much. Every metre stretches as before, and there are twice as many of them. The stress has not changed." },
    { ask: "Make the rod of aluminium (70 GPa) instead of steel (200 GPa). Is the stress larger now?", from: { F_perp: 5000, A: 50, L_0: 2, Y: 200 }, to: { F_perp: 5000, A: 50, L_0: 2, Y: 70 }, tell: "No, the stress is the same: it is only force and area. But the rod stretches nearly three times as far." },
    { ask: "Double the force, and double the area too. What happens to the stretch?", from: { F_perp: 3000, A: 40, L_0: 2, Y: 200 }, to: { F_perp: 6000, A: 80, L_0: 2, Y: 200 }, tell: "Nothing. It is as if two of the first rods hung side by side, each with its own share of the load." },
  ],
};
const loadBar: Live = {
  id: "load-bar", entries: ["tensile-stress"], title: "How much does each square millimetre carry?", w: 360, h: 226, unit: "MPa", moves: false, keeps: true, beyond: ["tensile-stress"],
  caption: "Left: a bar holds up a load. Middle: the bar cut across, enlarged. Each small square is 1 mm², and all of them share the force equally. Right: the stress, with the value at which aluminium breaks.",
  controls: [
    { s: "F_perp", name: "force", unit: "N", min: 500, max: 10000, step: 100, start: 6000 },
    { s: "A", name: "area of the cross-section", unit: "mm^2", min: 30, max: 100, step: 1, start: 60 },
  ],
  finds: { "tensile-stress": stressOf },
  draw(v, _t, kept) {
    const q = stressOf(v), w = (v.A / 10) * 4, k = 13, gx = 106, gy = 44, rows = v.A / 10, top = 206, p = 0.5, side = 12 + 34 * Math.cbrt(v.F_perp / 10000);
    let s = line(12, 16, 88, 16, "pp-ground") + `<path d="M${n(50 - w / 2)} 16h${n(w)}v96h${n(-w)}z" class="pp-block"/>` + box(50 - side / 2, 112, side, side) + arrow(50, 112 + side, 50, 112 + side + 8 + v.F_perp * 0.004, "pp-b pp-thick") + text(68, 126 + side + v.F_perp * 0.002, sym("F", "⊥"), "middle", "pp-on");
    const full = Math.floor(rows + 1e-9), rest = Math.max(0, v.A - 10 * full);
    s += box(gx, gy, 10 * k, full * k, "pp-area") + (rest > 1e-6 ? box(gx, gy + full * k, rest * k, k, "pp-area") : "");
    for (let i = 0; i < Math.ceil(v.A - 1e-9); i++) s += `<rect x="${n(gx + (i % 10) * k)}" y="${n(gy + Math.floor(i / 10) * k)}" width="${k}" height="${k}" class="pp-frame"/>`;
    s += text(gx, 24, "cut across, in mm²", "start", "pp-small") + text(gx, 206, `${say(q, "N")} on each`, "start", "pp-small");
    s += line(268, top, 268, 24, "pp-thin") + line(264, top, 291, top, "pp-line") + box(270, top - q * p, 20, q * p, "pp-b pp-full") + [0, 100, 200, 300].map((x) => line(264, top - x * p, 268, top - x * p, "pp-line") + text(261, top - x * p + 5, String(x), "end", "pp-small pp-on")).join("");
    if (kept) s += line(268, top - stressOf(kept) * p, 300, top - stressOf(kept) * p, "pp-line pp-kept");
    return s + line(262, top - 220 * p, 352, top - 220 * p, "pp-c") + text(296, top - 220 * p - 24, "aluminium", "start", "pp-small pp-on") + text(296, top - 220 * p - 7, "breaks", "start", "pp-small pp-on") + text(268, 16, "MPa", "middle", "pp-small");
  },
  says(v) {
    const q = stressOf(v);
    return `${Math.abs(q - 220) < 1 ? "This is about the stress at which aluminium breaks (220 MPa)." : q > 200 && q < 220 ? "Aluminium breaks at 220 MPa, only a little above this stress." : q > 220 ? "Aluminium would break under this stress. The strongest kinds of steel hold up to 2000 MPa." : `Aluminium holds up to 220 MPa, so an aluminium bar could take ${say(220 / q, "", 2)} times this load before it breaks.`} One newton on each square millimetre is 1 MPa.`;
  },
  guesses: [
    { ask: "Use a bar with half the area. Can it still be aluminium?", from: { F_perp: 9000, A: 80 }, to: { F_perp: 9000, A: 40 }, tell: "No. Each square millimetre now has to carry twice as much: 225 MPa, just above what aluminium can take." },
    { ask: "Halve the load as well. Is the stress back to where it was?", from: { F_perp: 9000, A: 80 }, to: { F_perp: 4500, A: 40 }, tell: "Yes, exactly. Stress depends only on the force for each square millimetre, not on the force alone." },
  ],
};

// ---------- a leaning bookcase ----------
/** Sideways shift in centimetres (modulus in kPa, area in cm², height in cm). */
export const shift = ({ F_parallel, A, L_0, S }: Values): number => (F_parallel * L_0 * 10) / (A * S);
const bookcase: Live = {
  id: "bookcase", entries: ["shear-modulus"], title: "Lean on an old bookcase", w: 360, h: 226, unit: "cm", moves: false, keeps: true,
  caption: "A wobbly bookcase, 30 cm deep, seen from the front and to scale. You push along the top with the force F∥ (upper arrow), and the floor holds the bottom with an equal force the other way. Here the shear modulus stands for the whole bookcase. The rule holds for small shifts, so large leans are only a rough guide.",
  controls: [
    { s: "F_parallel", name: "sideways push", unit: "N", min: 5, max: 60, step: 1, start: 50 },
    { s: "L_0", name: "height", unit: "cm", min: 50, max: 200, step: 5, start: 180 },
    { s: "A", name: "area of the top", unit: "cm^2", min: 1000, max: 3000, step: 50, start: 2700 },
    { s: "S", name: "shear modulus", unit: "kPa", min: 2, max: 20, step: 0.1, start: 2.2 },
  ],
  finds: { "shear-modulus": shift },
  draw(v, _t, kept) {
    const k = 0.85, x = 126, y = 206, w = (v.A / 30) * k, h = v.L_0 * k, d = shift(v) * k, f = v.F_parallel, frame = (q: Values): P[] => { const [a, b, c] = [(q.A / 30) * k, q.L_0 * k, shift(q) * k]; return [[x, y], [x + a, y], [x + a + c, y - b], [x + c, y - b], [x, y]]; }, shelves = Math.max(1, Math.round(v.L_0 / 36));
    let s = line(8, y, 352, y, "pp-ground") + area(frame(v), "pp-block") + range(0, shelves, shelves).slice(1, -1).map((i) => { const u = i / shelves; return line(x + d * u, y - h * u, x + w + d * u, y - h * u, "pp-line"); }).join("") + path([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], "pp-thin pp-dash");
    if (kept) s += path(frame(kept), "pp-thin pp-kept");
    if (f > 3) s += arrow(x + d - 6 - f, y - h + 5, x + d - 4, y - h + 5, "pp-b pp-thick", Math.min(10, f * 0.5)) + text(x + d - 20 - f, y - h + 10, sym("F", "∥"), "middle", "pp-on") + arrow(x + w + 6 + f, y - 13, x + w + 4, y - 13, "pp-b pp-thick", Math.min(10, f * 0.5)) + text(x + w + 20 + f, y - 8, sym("F", "∥"), "middle", "pp-on");
    s += (d > 3 ? line(x, y - h - 10, x + d, y - h - 10, "pp-c pp-thick") + line(x, y - h - 14, x, y - h, "pp-c") + line(x + d, y - h - 14, x + d, y - h, "pp-c") : "") + text(x + d + 8, y - h - 7, say(shift(v), "cm"), "start", "pp-small pp-on");
    return s + ruler(300, 38, 50 * k, "50 cm");
  },
  says(v) {
    const q = shift(v) / v.L_0;
    return `It leans by ${say(Math.atan(q) / DEG, "deg")} from upright. The angle does not depend on its height, but the shift at the top does.`;
  },
  guesses: [
    { ask: "Push just as hard on one that is only half as tall. Does it lean at a smaller angle?", from: { F_parallel: 50, L_0: 180, A: 2700, S: 2.2 }, to: { F_parallel: 50, L_0: 90, A: 2700, S: 2.2 }, tell: "No, the angle is the same. But the top is only half as high, so it moves half as far." },
    { ask: "Make the bookcase twice as wide. Does that help?", from: { F_parallel: 40, L_0: 180, A: 1500, S: 3 }, to: { F_parallel: 40, L_0: 180, A: 3000, S: 3 }, tell: "Yes, it moves half as far. The same push is shared by twice the area." },
  ],
};

// ---------- gravity between two bodies ----------
export const BIG_G = 6.6743e-11; // the value in the tool's records
/** Pull in micronewtons. */
export const pullOf = ({ m_1, m_2, r }: Values): number => ((BIG_G * m_1 * m_2) / r ** 2) * 1e6;
const PU = { x: 40, y: 66, k: 14 };
const attract: Live = {
  id: "attract", entries: ["gravitation"], title: "Move two masses apart", w: 360, h: 190, unit: "uN", moves: false, keeps: true,
  caption: "Two round bodies in empty space. The distances between their centres are to scale, but the bodies are drawn too large: eight times the mass looks twice as wide. The upper arrow is the force on body 1, the lower one the force on body 2, on one scale. A micronewton (µN) is a millionth of a newton.",
  controls: [
    { s: "r", name: "distance between the centres", unit: "m", min: 6, max: 20, step: 0.5, start: 10 },
    { s: "m_1", name: "mass of body 1", unit: "kg", min: 1000, max: 9000, step: 100, start: 9000 },
    { s: "m_2", name: "mass of body 2", unit: "kg", min: 1000, max: 9000, step: 100, start: 9000 },
  ],
  finds: { gravitation: pullOf },
  draw(v, _t, kept) {
    const { x, y, k } = PU, x2 = x + v.r * k, size = (m: number): number => 11.5 * Math.cbrt(m / 1000), f = pullOf(v) * 0.6, y1 = 118, y2 = 144;
    const force = (yy: number, from_: number, way: number, name: string, cls: string): string => line(from_, y, from_, yy + 6, "pp-thin pp-dots") + (f > 2 ? arrow(from_, yy, from_ + way * f, yy, `${cls} pp-thick`, Math.min(9, f * 0.6)) : dot(from_, yy, 2.5, `${cls} pp-full`)) + text(from_ - way * 8, yy + 5, name, way > 0 ? "end" : "start", "pp-small");
    let s = dot(x, y, size(v.m_1), "pp-block") + dot(x2, y, size(v.m_2), "pp-block") + text(x, y - size(v.m_1) - 6, "1") + text(x2, y - size(v.m_2) - 6, "2") + force(y1, x, 1, "on 1", "pp-a") + force(y2, x2, -1, "on 2", "pp-b");
    if (kept) { const g = pullOf(kept) * 0.6, kx = x + kept.r * k; s += line(x, y1 + 9, x + g, y1 + 9, "pp-line pp-kept") + (kept.r !== v.r ? dot(kx, y, size(kept.m_2), "pp-thin pp-kept") : ""); }
    return s + line(x, 18, x2, 18, "pp-line") + line(x, 14, x, 22, "pp-line") + line(x2, 14, x2, 22, "pp-line") + text((x + x2) / 2, 14, say(v.r, "m"), "middle", "pp-small pp-on") + ruler(292, 180, 60, "100 µN");
  },
  says(v) {
    const F = pullOf(v) * 1e-6, slow = (m: number): string => say(Math.sqrt(0.02 / (F / m)) / 60, "min", 2), a = Math.max(v.m_1, v.m_2) / Math.min(v.m_1, v.m_2);
    return a < 1 + 1e-9 ? `Each pulls on the other equally hard. From rest, and with only this force, each would take ${slow(v.m_1)} to move its first centimetre.` : `Both feel the same force, but the lighter one gains speed ${a < 1.05 ? "a little faster" : `${say(a, "", 2)} times as fast`}. From rest it would take ${slow(Math.min(v.m_1, v.m_2))} to move its first centimetre.`;
  },
  handle: { at: (v) => [PU.x + v.r * PU.k, PU.y], drag: (x, _y, v) => ({ ...v, r: (x - PU.x) / PU.k }) },
  guesses: [
    { ask: "Move them twice as far apart. Is the force halved?", from: { r: 8, m_1: 9000, m_2: 9000 }, to: { r: 16, m_1: 9000, m_2: 9000 }, tell: "It drops to a quarter. The force goes with one over the square of the distance." },
    { ask: "Make body 2 nine times lighter. Which body feels the larger force now?", from: { r: 8, m_1: 9000, m_2: 9000 }, to: { r: 8, m_1: 9000, m_2: 1000 }, tell: "Neither: the two forces are always equal. Both have dropped to a ninth, not only the one on the lighter body." },
    { ask: "Move them to half the distance, but halve both masses. Is the force stronger or weaker?", from: { r: 16, m_1: 8000, m_2: 8000 }, to: { r: 8, m_1: 4000, m_2: 4000 }, tell: "It is the same. Half the distance makes the force four times as strong, and halving both masses makes it four times as weak." },
  ],
};

// ---------- satellites ----------
/** Speed in km/s, gravity in m/s², time for one round in hours, of a circular orbit (distance in km, mass in kg). */
export function circling({ r, M_E }: Values): { v: number; g: number; T: number } {
  const R = r * 1000, gm = BIG_G * M_E, v = Math.sqrt(gm / R);
  return { v: v / 1000, g: gm / (R * R), T: (TAU * R) / v / 3600 };
}
const ORB = { x: 112, y: 116, k: 0.0024 }, EARTH_R = 6370;
/** The satellite after so many hours. The dotted one is the one that was kept. */
function ring(v: Values, h: number, kept?: Values): string {
  const { x, y, k } = ORB, at = (q: Values): P => from(x, y, q.r * k, 0.6 + (TAU * h) / circling(q).T);
  let s = dot(x, y, EARTH_R * k, "pp-block");
  if (kept && kept.r !== v.r) s += dot(x, y, kept.r * k, "pp-thin pp-kept") + dot(...at(kept), 4, "pp-thin pp-full");
  return s + dot(x, y, v.r * k, "pp-a") + dot(...at(v), 5.5, "pp-a pp-full");
}
const ORBIT: Live["controls"] = [
  { s: "r", name: "distance from the centre of Earth", unit: "km", min: 6370, max: 45000, step: 10, start: 20000 },
  { s: "M_E", name: "mass of Earth", unit: "kg", min: 3e24, max: 9e24, step: 1e22, start: 5.97e24, more: true, marks: [["Earth", 5.97e24]] },
];
const satellite: Live = {
  id: "satellite", entries: ["orbital-speed", "orbital-period", "gravitational-acceleration"], title: "Raise a satellite", w: 360, h: 232, moves: true, keeps: true,
  caption: "Earth and a satellite in a circular orbit, to scale, with only gravity acting. When you press Play, each second stands for one hour. On the right: its speed, the acceleration due to gravity where it is, and the time for one round.",
  controls: ORBIT,
  finds: { "orbital-speed": (v) => circling(v).v * 1000, "orbital-period": (v) => circling(v).T * 3600, "gravitational-acceleration": (v) => circling(v).g },
  draw(v, t, kept) {
    const c = circling(v), k = kept && circling(kept), row = (y: number, name: string, now: number, unit: string, old?: number): string => text(244, y, name, "start", "pp-small") + text(244, y + 20, say(now, unit), "start") + (old !== undefined && Math.abs(old / now - 1) > 1e-6 ? text(244, y + 38, `was ${say(old, unit)}`, "start", "pp-small") : "");
    return ring(v, t, kept) + row(36, "speed", c.v, "km/s", k?.v) + row(106, "gravity there", c.g, "m/s^2", k?.g) + row(176, "one round", c.T, "h", k?.T);
  },
  says(v) {
    const { T, g } = circling(v), up = v.r - EARTH_R, part = (g / circling({ ...v, r: EARTH_R }).g) * 100;
    if (up < 100) return "This orbit is so low that the air is in the way, and close to the ground the hills are too. It works only on paper.";
    return `${say(up, "km")} above the ground, gravity is still ${say(part, "", 2)}% of what it is at the ground. ` + (Math.abs(T - 23.93) < 0.1 ? "One round takes about a day. Above the equator, and moving the way Earth turns, it would stay very nearly over one place." : `In a day it goes round ${say(24 / T, "", 3)} times.`);
  },
  guesses: [
    { ask: "Go up to 400 km above the ground, where a space station flies. Is gravity nearly gone?", from: { r: 6370, M_E: 5.97e24 }, to: { r: 6770, M_E: 5.97e24 }, tell: "No, only 11% of it is. People float in there because they and the station fall round Earth together, not because gravity is missing." },
    { ask: "Raise the orbit to four times its size. The way round is four times as long. How much longer does it take?", from: { r: 10000, M_E: 5.97e24 }, to: { r: 40000, M_E: 5.97e24 }, tell: "Eight times. The way is four times as long, and the satellite is also only half as fast out there." },
    { ask: "How high must it be to go round once a day?", from: { r: 20000, M_E: 5.97e24 }, to: { r: 42240, M_E: 5.97e24 }, tell: "About 42 240 km from the centre of Earth. Above the equator, and moving the way Earth turns, it then stays very nearly over one place. Earth turns once in a little less than 24 hours, so to stay there exactly it must be slightly lower." },
  ],
};
/** Kinetic, potential and total energy of a satellite in a circular orbit, in joules. */
export function held({ m, M_E, r }: Values): { K: number; U: number; E: number } { const K = (BIG_G * M_E * m) / (2 * r * 1000); return { K, U: -2 * K, E: -K }; }
const orbitEnergy: Live = {
  id: "orbit-energy", entries: ["orbit-energy"], title: "Does a higher orbit take more energy?", w: 360, h: 232, unit: "GJ", moves: true, keeps: true,
  caption: "Left: Earth and a satellite in a circular orbit, to scale, with one hour for each second of play. Right: its kinetic energy K, its potential energy U and their sum E, on one scale. U counts as zero infinitely far away, so it is negative everywhere else.",
  controls: [{ s: "r", name: "distance from the centre of Earth", unit: "km", min: 6600, max: 45000, step: 10, start: 10000 }, { s: "m", name: "mass of the satellite", unit: "kg", min: 1000, max: 9000, step: 100, start: 9000 }, ORBIT[1]],
  finds: { "orbit-energy": (v) => held(v).E / 1e9 },
  draw(v, t, kept) {
    const e = held(v), k = 1.5e-10, y0 = 92, bar = (x: number, q: number, name: string, cls: string, old?: number): string => box(x, y0 - Math.max(0, q * k), 26, Math.abs(q * k), `${cls} pp-full`) + text(x + 13, q > 0 ? y0 + 17 : y0 - 7, name) + text(x + 13, y0 - q * k + (q > 0 ? -5 : 15), say(q / 1e9), "middle", "pp-small pp-on") + (old !== undefined ? line(x - 5, y0 - old * k, x + 31, y0 - old * k, "pp-line pp-kept") : ""), o = kept && held(kept);
    return ring(v, t, kept) + line(238, y0, 352, y0, "pp-line") + bar(246, e.K, sym("K"), "pp-c", o?.K) + bar(284, e.U, sym("U"), "pp-b", o?.U) + bar(322, e.E, sym("E"), "pp-a", o?.E) + text(234, y0 + 5, "0", "end", "pp-small pp-on") + text(352, 16, "in GJ", "end", "pp-small");
  },
  says(v) {
    const { K } = held(v);
    return `Its speed is ${say(circling(v).v, "km/s")}. The kinetic energy is ${say(K / 1e9, "GJ")}, and exactly as much again would have to be added for it to leave Earth for good.`;
  },
  guesses: [
    { ask: "In a higher orbit a satellite is slower. Does it have less energy?", from: { r: 8000, m: 9000, M_E: 5.97e24 }, to: { r: 24000, m: 9000, M_E: 5.97e24 }, tell: "No, more. The kinetic energy is smaller, but the potential energy has gone up by twice as much. So the sum is closer to zero." },
    { ask: "Take a satellite with a third of the mass. Must it move at another speed?", from: { r: 10000, m: 9000, M_E: 5.97e24 }, to: { r: 10000, m: 3000, M_E: 5.97e24 }, tell: "No, the speed is the same. All three energies drop to a third." },
  ],
};

// ---------- straight up from a planet ----------
/** Speed squared (km²/s²) at the distance r (km), after a start at v_1 (km/s) and r_1. Below zero: it never gets there. */
const left2 = ({ v_1, M, r_1 }: Values, r: number): number => v_1 ** 2 - 2 * BIG_G * M * 1e-9 * (1 / r_1 - 1 / r);
export const speedAt = (v: Values, r = v.r_2): number => { const q = left2(v, r); return q < 0 ? NaN : Math.sqrt(q); };
/** Speed in km/s that is enough to leave for good from the distance r (km). */
export const leaving = (M: number, r: number): number => Math.sqrt((2 * BIG_G * M * 1e-9) / r);
/** Where it turns back, in km from the centre. */
export const turnsAtR = (v: Values): number => { const q = 1 / v.r_1 - v.v_1 ** 2 / (2 * BIG_G * v.M * 1e-9); return q > 0 ? 1 / q : Infinity; };
const UP = { x: 40, y: 156, k: 0.0051, v: 8, land: 192 };
const climb: Live = {
  id: "climb", entries: ["energy-conservation-gravity"], title: "Shoot it straight up", w: 360, h: 236, unit: "km/s", moves: false, keeps: true,
  caption: "Bottom: Earth, or another planet of its size, and the way up, to scale. The dot is the object at the distance r₂. Top: its speed at every distance (navy), without any air. The dashed green curve is the speed that is just enough to leave the planet for good from there. If the navy curve starts below the green one, it runs down to zero, and the object falls back.",
  controls: [
    { s: "v_1", name: "speed at the start", unit: "km/s", min: 2, max: 13, step: 0.1, start: 10 },
    { s: "r_2", name: "distance reached, from the centre", unit: "km", min: 6370, max: 60000, step: 10, start: 20000 },
    { s: "m", name: "mass of the object", unit: "kg", min: 10, max: 1000, step: 10, start: 100 },
    { s: "r_1", name: "distance at the start", unit: "km", min: 6370, max: 20000, step: 10, start: 6370, more: true },
    { s: "M", name: "mass of the planet", unit: "kg", min: 3e24, max: 9e24, step: 1e22, start: 5.97e24, more: true, marks: [["Earth", 5.97e24]] },
  ],
  finds: { "energy-conservation-gravity": (v) => speedAt(v) },
  draw(v, _t, kept) {
    const { x, y, k, v: q, land } = UP, px = (r: number): number => x + r * k, py = (s: number): number => y - s * q, end = 61000, top = (w: Values, cls: string): string => { const far = Math.min(end, turnsAtR(w)); return path([...range(Math.sqrt(EARTH_R), Math.sqrt(far), 160).map((u): P => [px(u * u), py(Math.sqrt(Math.max(0, left2(w, u * u))))]), ...(far < end ? [[px(far), y] as P] : [])], cls); };
    let s = clip("land", 0, 150, 360, 86, dot(x, land, EARTH_R * k, "pp-block")) + line(px(EARTH_R), land, 356, land, "pp-thin") + text(x, land + 5, "Earth", "middle", "pp-small");
    s += line(px(0), 12, px(0), y, "pp-thin") + line(px(0), y, 356, y, "pp-line") + [5, 10, 15].map((u) => line(px(0) - 4, py(u), px(0), py(u), "pp-line") + text(px(0) - 7, py(u) + 5, say(u), "end", "pp-small")).join("") + text(px(0) + 6, 16, "speed in km/s", "start", "pp-small") + [20000, 40000, 60000].map((u) => line(px(u), land - 4, px(u), land + 4, "pp-line") + (u === 60000 ? text(356, land + 23, say(u, "km"), "end", "pp-small") : text(px(u), land + 23, say(u), "middle", "pp-small"))).join("");
    s += clip("speeds", px(0), 8, 360 - px(0), y - 7, curve(px(EARTH_R), 356, (X) => py(leaving(v.M, (X - x) / k)), "pp-c pp-dash") + (kept ? top(kept, "pp-thin pp-kept") : "") + top(v, "pp-a"));
    const w = speedAt(v), X = px(v.r_2), T = turnsAtR(v);
    s += line(px(v.r_1), land - 8, px(v.r_1), land + 8, "pp-a pp-thick") + (T < end ? line(px(T), land - 8, px(T), land + 8, "pp-b pp-thick") + text(Math.max(112, Math.min(px(T), 318)), land - 14, "turns back", "middle", "pp-small pp-on") : "");
    return s + (Number.isNaN(w) ? dot(px(T), land, 5, "pp-a pp-full") + line(X, y - 5, X, y + 5, "pp-line") + text(Math.min(X, 335), y - 10, sym("r", "2"), "middle", "pp-on") : line(X, py(w), X, land, "pp-thin pp-dots") + dot(X, py(w), 5, "pp-a pp-full") + dot(X, land, 5, "pp-a pp-full"));
  },
  says(v) {
    const T = turnsAtR(v), need = leaving(v.M, v.r_1), rest = Math.sqrt(Math.max(0, v.v_1 ** 2 - need ** 2));
    if (Number.isNaN(speedAt(v))) return `It never gets that far. It turns back ${say(T, "km")} from the centre.`;
    if (v.r_2 < v.r_1) return `This point lies below the start. Sent off downwards instead, the object would pass it at ${say(speedAt(v), "km/s")}, faster than it started.`;
    return Number.isFinite(T) ? `It slows down all the way up and turns back ${say(T, "km")} from the centre. To leave for good, it would need ${say(need, "km/s")} at the start.` : `It never turns back: ${say(need, "km/s")} would have been enough. However far it goes, it keeps at least ${say(rest, "km/s")}.`;
  },
  guesses: [
    { ask: "Start at 11 km/s instead of 10. Does it get about a tenth further?", from: { v_1: 10, r_2: 30000, m: 100, r_1: 6370, M: 5.97e24 }, to: { v_1: 11, r_2: 30000, m: 100, r_1: 6370, M: 5.97e24 }, tell: "Far more. It turned back 32 000 km from the centre before, and now goes on to about 190 000 km. Near the speed for leaving, every bit counts." },
    { ask: "Make the object ten times as heavy. Does it still get there as fast?", from: { v_1: 10, r_2: 20000, m: 100, r_1: 6370, M: 5.97e24 }, to: { v_1: 10, r_2: 20000, m: 1000, r_1: 6370, M: 5.97e24 }, tell: "Yes, nothing changes. The mass is in every term of the equation, so it cancels. But starting it takes ten times the energy." },
    { ask: "11.2 km/s is just enough to leave. Start at 12. Is the speed far away then 0.8 km/s?", from: { v_1: 11.2, r_2: 60000, m: 100, r_1: 6370, M: 5.97e24 }, to: { v_1: 12, r_2: 60000, m: 100, r_1: 6370, M: 5.97e24 }, tell: "No, it never drops below 4.3 km/s. It is the squares of the speeds that are subtracted, not the speeds." },
  ],
};

// ---------- leaving a planet ----------
const planet: Live = {
  id: "escape", entries: ["escape-speed"], title: "Build a planet and try to leave it", w: 360, h: 220, unit: "km/s", moves: false, keeps: true,
  caption: "The planet is to scale. The darker it is, the denser its material on average. The arrow is the speed that something needs at the surface to leave for good, without air and without an engine to push it further. The green mark is that speed for Earth.",
  controls: [
    { s: "R", name: "radius of the planet", unit: "km", min: 3000, max: 15000, step: 10, start: 6370 },
    { s: "M", name: "mass of the planet", unit: "kg", min: 1e24, max: 3e25, step: 1e22, start: 5.97e24, marks: [["Earth", 5.97e24]] },
  ],
  finds: { "escape-speed": (v) => leaving(v.M, v.R) },
  draw(v, _t, kept) {
    const x = 98, y = 102, k = 0.006, r = v.R * k, w = leaving(v.M, v.R), m = 4.2, x0 = 200, dense = v.M / 5.97e24 / (v.R / 6370) ** 3;
    let s = `<circle cx="${x}" cy="${y}" r="${n(r)}" class="pp-dense" fill-opacity="${Math.min(0.75, 0.12 * Math.cbrt(dense) * 1.4).toFixed(3)}"/>` + dot(x, y, r, "pp-line");
    if (kept) s += (kept.R !== v.R ? dot(x, y, kept.R * k, "pp-thin pp-kept") : "") + line(x0, y + 14, x0 + leaving(kept.M, kept.R) * m, y + 14, "pp-line pp-kept");
    const e = leaving(5.97e24, 6370) * m;
    s += line(x0 + e, y - 26, x0 + e, y + 26, "pp-c") + text(x0 + e, y - 34, "Earth", "middle", "pp-small") + arrow(x0, y, x0 + w * m, y, "pp-a pp-thick") + text(x0, y + 48, say(w, "km/s"), "start");
    return s + ruler(12, 212, 5000 * k, "5000 km") ;
  },
  says(v) {
    const dense = v.M / 5.97e24 / (v.R / 6370) ** 3, w = leaving(v.M, v.R);
    return `Its material is on average ${Math.abs(dense - 1) < 0.05 ? "about " : `${say(dense, "", 2)} times `}as dense as Earth's. Anything launched more slowly than ${say(w, "km/s")} falls back, whatever its own mass.`;
  },
  guesses: [
    { ask: "Make a planet of the same material, but twice as wide. How does the escape speed change?", from: { R: 5000, M: 3e24 }, to: { R: 10000, M: 2.4e25 }, tell: "It doubles. Twice as wide means eight times the volume and mass. Eight divided by two is four, and its square root is two." },
    { ask: "Squeeze a planet to a quarter of its width. Its mass is the same. Is it harder to leave?", from: { R: 12000, M: 6e24 }, to: { R: 3000, M: 6e24 }, tell: "Yes, you need twice the speed. From four times closer to the centre, the climb out takes four times the energy, and the speed goes with the square root of that." },
    { ask: "Double the mass and the radius. Which one wins?", from: { R: 6000, M: 6e24 }, to: { R: 12000, M: 1.2e25 }, tell: "Neither: the escape speed stays the same. Only the mass divided by the radius counts." },
  ],
};

// ---------- the year of a planet ----------
const AU = 149597870700, SUN = 1.3271244e20 / BIG_G, YEAR = 365.25 * 86400;
/** Time for one round in years, for a distance in au and a mass in Suns. */
export const yearOf = (a: number, M: number): number => (TAU * Math.sqrt((a * AU) ** 3 / (BIG_G * M * SUN))) / YEAR;
/** Where on an ellipse a planet is after a share f of its year: in units of a, from the star, with the nearest point on the right. */
export function onEllipse(e: number, f: number): P {
  const m = TAU * (f - Math.floor(f));
  let E = e < 0.8 ? m : Math.PI;
  for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
  return [Math.cos(E) - e, Math.sqrt(1 - e * e) * Math.sin(E)];
}
const LONG = 0.6;
const planetYear: Live = {
  id: "planet-year", entries: ["keplers-third-law"], title: "Two planets, one length of year", w: 360, h: 232, unit: "y", moves: true, beyond: ["keplers-third-law"],
  caption: "Two planets of one star, to scale but for the sizes of the bodies. One goes round in a circle, the other on a long ellipse (e = 0.6) that is just as long as the circle is wide. The planets are so light that they do not disturb each other here. When you press Play, a year takes three seconds.",
  controls: [
    { s: "a", name: "semi-major axis, half the length of the orbit", unit: "au", min: 0.6, max: 2.5, step: 0.05, start: 1.5 },
    { s: "M", name: "mass of the star, in Suns", unit: "Msun", min: 0.5, max: 2, step: 0.05, start: 1 },
  ],
  still: 1.2,
  finds: { "keplers-third-law": (v) => yearOf(v.a, v.M) },
  draw(v, t) {
    const x = 216, y = 112, k = 41 * v.a, T = yearOf(v.a, v.M), f = t / 3 / T, at = (e: number, q: number): P => { const [a, b] = onEllipse(e, q); return [x + a * k, y - b * k]; };
    let s = dot(x, y, k, "pp-b") + path(range(0, 1, 160).map((q) => { const E = TAU * q; return [x + (Math.cos(E) - LONG) * k, y - 0.8 * Math.sin(E) * k] as P; }), "pp-a");
    s += dot(x, y, 4 + 2 * Math.cbrt(v.M), "pp-block") + line(...at(0, 0), x + k + 9, y, "pp-thin") + dot(...at(0, f), 4.5, "pp-b pp-full") + dot(...at(LONG, f), 4.5, "pp-a pp-full");
    return s + text(8, 18, "one round:", "start", "pp-small") + text(8, 38, say(T, "y"), "start") + ruler(10, 222, 41, "1 au");
  },
  says(v) {
    const T = yearOf(v.a, v.M);
    return `Both orbits are ${say(2 * v.a, "au")} long from end to end, so both planets need the same time. The one on the ellipse is fast near the star and slow far from it. A round takes ${say(T * 365.25, "d")}.`;
  },
  guesses: [
    { ask: "Make the orbits four times as large. How much longer is the year?", from: { a: 0.6, M: 1 }, to: { a: 2.4, M: 1 }, tell: "Eight times as long. The way is four times as long, and the planets are also only half as fast out there." },
    { ask: "Give the planets a star four times as heavy. Does the year get shorter?", from: { a: 1.5, M: 0.5 }, to: { a: 1.5, M: 2 }, tell: "Yes, it takes half the time. The pull is four times as strong, and to keep to the same orbit the planets must be twice as fast." },
  ],
};

// ---------- two stars ----------
export const pairTime = ({ a, m_1, m_2 }: Values): number => yearOf(a, m_1 + m_2);
/** How far each star is from the centre of mass. */
export const shares = ({ a, m_1, m_2 }: Values): [number, number] => [(a * m_2) / (m_1 + m_2), (a * m_1) / (m_1 + m_2)];
const twoStars: Live = {
  id: "two-stars", entries: ["keplers-third-law-two-masses"], title: "Two stars round each other", w: 360, h: 232, unit: "y", moves: true, keeps: true,
  caption: "Two stars in circular orbits, to scale but for their own sizes. The cross is the centre of mass, which stays where it is. The line between the stars has the length a. When you press Play, a year takes three seconds. The dotted pair is the one that was kept.",
  controls: [
    { s: "m_1", name: "mass of star 1, in Suns", unit: "Msun", min: 0.5, max: 2, step: 0.05, start: 1.5 },
    { s: "m_2", name: "mass of star 2, in Suns", unit: "Msun", min: 0.5, max: 2, step: 0.05, start: 0.5 },
    { s: "a", name: "distance between the stars", unit: "au", min: 1, max: 3, step: 0.05, start: 2 },
  ],
  still: 0.7,
  finds: { "keplers-third-law-two-masses": pairTime },
  draw(v, t, kept) {
    const x = 216, y = 114, k = 44, two = (w: Values, old: boolean): string => { const [r1, r2] = shares(w), q = (TAU * t) / 3 / pairTime(w) + 0.4, A = from(x, y, r1 * k, q + Math.PI), B = from(x, y, r2 * k, q), size = (m: number): number => 9 * Math.cbrt(m); return old ? dot(x, y, r1 * k, "pp-thin pp-kept") + dot(x, y, r2 * k, "pp-thin pp-kept") : dot(x, y, r1 * k, "pp-a") + dot(x, y, r2 * k, "pp-b pp-dash") + line(...A, ...B, "pp-line") + dot(...A, size(w.m_1), "pp-a pp-full") + dot(...B, size(w.m_2), "pp-b pp-full"); };
    const T = pairTime(v);
    return (kept ? two(kept, true) : "") + two(v, false) + line(x - 5, y, x + 5, y, "pp-c pp-thick") + line(x, y - 5, x, y + 5, "pp-c pp-thick") + text(8, 18, "one round:", "start", "pp-small") + text(8, 38, say(T, "y"), "start") + (kept ? text(8, 58, `was ${say(pairTime(kept), "y")}`, "start", "pp-small") : "") + dot(14, 80, 5, "pp-a pp-full") + text(24, 85, "star 1", "start", "pp-small") + dot(14, 102, 5, "pp-b pp-full") + text(24, 107, "star 2", "start", "pp-small") + ruler(10, 222, k, "1 au");
  },
  says(v) {
    const [r1, r2] = shares(v), q = Math.max(r1, r2) / Math.min(r1, r2);
    return q < 1 + 1e-9 ? "Equal masses share one circle and stay on opposite sides of it." : `Star ${v.m_1 > v.m_2 ? 1 : 2} is ${q < 1.01 ? "a little heavier, so its circle is a little smaller" : `${say(q, "")} times as heavy, so its circle is that many times smaller`}. Both take the same time for a round.`;
  },
  guesses: [
    { ask: "Move half of the mass of star 1 over to star 2. Does the time for a round change?", from: { m_1: 1, m_2: 1, a: 2 }, to: { m_1: 0.5, m_2: 1.5, a: 2 }, tell: "Not at all. The circles change, but only the sum of the masses counts." },
    { ask: "Double the distance between them. Does a round take twice as long?", from: { m_1: 1, m_2: 1, a: 1.5 }, to: { m_1: 1, m_2: 1, a: 3 }, tell: "Longer than that: 2.8 times as long. The way doubles, and the pull is only a quarter as strong, so they also move more slowly." },
  ],
};

// ---------- the shape of an orbit ----------
export const reach = ({ alpha, e, theta }: Values): number => { const q = 1 + e * Math.cos(theta * DEG); return q > 1e-9 ? alpha / q : NaN; };
const CO = { x: 214, y: 120, k: 72 };
const shape: Live = {
  id: "orbit-shape", entries: ["orbit-conic-section"], title: "Stretch an orbit until it opens", w: 360, h: 240, unit: "au", moves: false, keeps: true,
  caption: "The path of a light body past the Sun, to scale but for the bodies. The angle θ is measured at the Sun, from the direction of the nearest point, on the right. The short green line shows α: it is the distance to the path straight above the Sun.",
  controls: [
    { s: "e", name: "eccentricity", unit: "", min: 0, max: 2, step: 0.01, start: 0.5, marks: [["Circle", 0], ["Orbit of Mercury", 0.21], ["Parabola", 1]] },
    { s: "theta", name: "angle from the nearest point", unit: "deg", min: 0, max: 180, step: 1, start: 130 },
    { s: "alpha", name: "size of the orbit", unit: "au", min: 0.4, max: 1.3, step: 0.05, start: 1 },
  ],
  finds: { "orbit-conic-section": reach },
  draw(v, _t, kept) {
    const { x, y, k } = CO, at = (w: Values, u: number): P => { const r = Math.min(20, reach({ ...w, theta: u }) || 20) * k; return from(x, y, r, u * DEG); }, open = (w: Values): number => (w.e >= 1 ? Math.acos(-1 / w.e) / DEG - 0.05 : 180), whole = (w: Values, cls: string): string => { const o = open(w); return path(range(-o, o, 400).map((u) => at(w, u)), cls); }, r = reach(v);
    let s = (kept ? whole(kept, "pp-thin pp-kept") : "") + whole(v, "pp-a") + line(x, y, x + (v.alpha / (1 + v.e)) * k, y, "pp-thin pp-dash") + line(x, y, x, y - v.alpha * k, "pp-c");
    if (Number.isFinite(r)) { const p = at(v, v.theta); s += line(x, y, ...p, "pp-b") + dot(...p, 6, "pp-a pp-full"); } else s += line(x, y, ...from(x, y, 400, v.theta * DEG), "pp-b pp-dash");
    s += (v.theta > 12 ? arc(x, y, 24, 0, v.theta * DEG, "pp-line") + text(...from(x, y - 5, 37, v.theta * DEG * (v.theta > 130 ? 0.33 : 0.5)), sym("θ"), "middle", "pp-on") : "") + dot(x, y, 7, "pp-block");
    return clip("conic", 0, 0, 360, 240, s) + ruler(10, 230, k / 2, "0.5 au");
  },
  says(v) {
    const near_ = v.alpha / (1 + v.e), limit = v.e > 1 ? Math.acos(-1 / v.e) / DEG : 180;
    if (v.e >= 1) return `${v.e === 1 ? "Exactly at 1 the path is a parabola: it no longer closes." : `The path is a hyperbola: it never comes round to angles beyond ${say(limit, "deg")}.`} The body passes the Sun once, ${say(near_, "au")} away, and never returns.`;
    return v.e < 1e-9 ? "A circle: the distance is the same at every angle." : `An ellipse with the Sun off its centre: the distance goes from ${say(near_, "au")} to ${say(v.alpha / (1 - v.e), "au")} and back.${v.alpha / (1 - v.e) > CO.x / CO.k ? " The far end lies outside the drawing." : ""}`;
  },
  guesses: [
    { ask: "Mercury's orbit has an eccentricity of 0.21. How different does it look from a circle?", from: { e: 0, theta: 180, alpha: 1 }, to: { e: 0.21, theta: 180, alpha: 1 }, tell: "It still looks like a circle, but the Sun is clearly not in the middle. The far side is one and a half times as far from the Sun as the near side." },
    { ask: "Stretch it from 0.5 to 0.9. How much further out does it reach?", from: { e: 0.5, theta: 180, alpha: 1 }, to: { e: 0.9, theta: 180, alpha: 1 }, tell: "Five times as far, from 2 au to 10 au. Straight across from the nearest point, the bottom line of the formula is 1 − e, which is close to zero." },
    { ask: "Turn the eccentricity up past 1. What happens to the far end?", from: { e: 0.9, theta: 100, alpha: 1 }, to: { e: 1.2, theta: 100, alpha: 1 }, tell: "There is none any more. The orbit has opened, and the body goes away for good." },
  ],
};

// ---------- a particle passing by ----------
export const passing = ({ r, p, theta }: Values): number => r * p * Math.sin(theta * DEG);
const PB = { x: 180, y: 162, k: 42 };
const passBy: Live = {
  id: "pass-by", entries: ["angular-momentum"], title: "Fly past a point", w: 360, h: 190, moves: false, keeps: true, beyond: ["angular-momentum"],
  caption: "A particle flies past the point O along the dashed line, from left to right. The brown arrow is its momentum p, and the navy line is its distance r from O. θ is the angle between the two. The green line is the shortest distance from O to the path. The area of the shaded triangle grows in step with the angular momentum.",
  controls: [
    { s: "r", name: "distance from the point O", unit: "m", min: 0.5, max: 3, step: 0.05, start: 2.5 },
    { s: "theta", name: "angle between that line and the momentum", unit: "deg", min: 0, max: 180, step: 1, start: 130 },
    { s: "p", name: "momentum", unit: "kg*m/s", min: 1, max: 8, step: 0.5, start: 6 },
  ],
  finds: { "angular-momentum": passing },
  draw(v, _t, kept) {
    const { x, y, k } = PB, a = v.theta * DEG, [px, py] = from(x, y, v.r * k, a), L = v.p * 5, h = y - py;
    let s = area([[x, y], [px, py], [px + L, py]]) + line(4, py, 356, py, "pp-b pp-dash pp-faint") + line(x, y, px, py, "pp-a");
    if (kept) { const [qx, qy] = from(x, y, kept.r * k, kept.theta * DEG); s += path([[x, y], [qx, qy], [qx + kept.p * 5, qy], [x, y]], "pp-thin pp-kept") + dot(qx, qy, 4, "pp-thin pp-full"); }
    s += line(x, y, x, py, "pp-c pp-thick") + arrow(px, py, px + L, py, "pp-b pp-thick") + dot(px, py, 6, "pp-a pp-full") + dot(x, y, 4, "pp-line pp-full") + text(x + (px > x ? -13 : 13), y + 17, "O");
    s += text(px + L + 11, py + 18, sym("p"), "middle", "pp-on") + (h > 26 ? text(x + (px > x ? -8 : 8), y - h / 2 + 5, say(h / k, "m"), px > x ? "end" : "start", "pp-small pp-on") : "");
    // θ, between the line from O carried on and the momentum
    return s + (h > 12 ? arc(px, py, 20, 0, a, "pp-line") + line(px, py, ...from(px, py, 30, a), "pp-thin pp-dash") + text(...from(px, py - 5, 32, a / 2), sym("θ"), "middle", "pp-on") : "") + ruler(306, 182, k, "1 m");
  },
  says(v) {
    const d = v.r * Math.sin(v.theta * DEG);
    if (d < 1e-6) return "The path leads straight through O, so there is no angular momentum about O, however fast the particle is.";
    return `The path passes ${say(d, "m")} from O. As long as no force acts, r and θ change along the way, but this distance and p do not. So the angular momentum stays the same.`;
  },
  handle: { at: (v) => from(PB.x, PB.y, v.r * PB.k, v.theta * DEG), drag: (x, y, v) => ({ ...v, r: Math.hypot(x - PB.x, y - PB.y) / PB.k, theta: Math.atan2(Math.max(0, PB.y - y), x - PB.x) / DEG }) },
  guesses: [
    { ask: "Let it fly on until it is twice as far from O. Has its angular momentum doubled?", from: { r: 1.5, theta: 90, p: 6 }, to: { r: 3, theta: 30, p: 6 }, tell: "No, it is the same. The distance has doubled, but the sine of the angle has halved. The triangle has another shape and the same area." },
    { ask: "Aim it straight at O, with the same momentum. What is left?", from: { r: 2.5, theta: 130, p: 6 }, to: { r: 2.5, theta: 180, p: 6 }, tell: "Nothing: the angular momentum about O is zero, although the particle moves as fast as before. About another point it would not be zero." },
  ],
};

// ---------- particles turned away by a nucleus ----------
/** Half of k/E in femtometres (k in MeV fm, E in MeV): every length in the drawing goes with it. */
const halfway = ({ k, E_cm }: Values): number => k / (2 * E_cm);
/** Aim and nearest distance in femtometres, and cross section per unit of solid angle in fm². */
export function scatter(v: Values): { b: number; near: number; sigma: number } {
  const D = halfway(v), s = Math.sin((v.theta * DEG) / 2);
  return { b: (D * Math.cos((v.theta * DEG) / 2)) / s, near: D * (1 + 1 / s), sigma: D ** 2 / (4 * s ** 4) };
}
const NU = { x: 206, y: 186, k: 0.95 };
/** The path that ends up turned by th (radians), as points in units of k/2E. */
function bent(th: number): P[] {
  const s = Math.sin(th / 2), c = Math.cos(th / 2);
  return range(-6, 6, 400).map((H): P => { const X = 1 / s + Math.cosh(H), Y = (c / s) * Math.sinh(H); return [-X * s + Y * c, X * c + Y * s]; });
}
const nucleus: Live = {
  id: "nucleus", entries: ["rutherford-impact-parameter", "rutherford-closest-approach", "rutherford-cross-section"], title: "Aim at a nucleus", w: 360, h: 220, moves: false, keeps: true,
  caption: "Positive particles fly in from the left, and the positive nucleus pushes them away. Navy: the path that is turned by the angle θ you choose. The thin paths are others of the same energy, aimed 20 fm apart. Green: how far off the centre you must aim, b. Brown: the nearest distance. To scale, but the nucleus is only marked. The energy is the one in the centre-of-mass frame.",
  controls: [
    { s: "theta", name: "angle that it is turned by", unit: "deg", min: 30, max: 180, step: 1, start: 60 },
    { s: "E_cm", name: "energy of the particle", unit: "MeV", min: 4, max: 8, step: 0.1, start: 5 },
    { s: "k", name: "strength of the push", unit: "MeV*fm", min: 100, max: 250, step: 1, start: 228 },
  ],
  finds: { "rutherford-impact-parameter": (v) => scatter(v).b * 1e-15, "rutherford-closest-approach": (v) => scatter(v).near * 1e-15, "rutherford-cross-section": (v) => scatter(v).sigma * 1e-30 },
  draw(v, _t, kept) {
    const { x, y, k } = NU, D = halfway(v) * k, th = v.theta * DEG, q = scatter(v), b = q.b * k, way = (w: Values, a: number, cls: string): string => { const d = halfway(w) * k; return path(bent(a).map(([X, Y]): P => [Math.max(-900, Math.min(900, x + X * d)), Math.max(-900, y - Y * d)]), cls); };
    let s = line(0, y, 360, y, "pp-thin pp-dash");
    for (let i = 0; i <= 8; i++) s += way(v, i ? 2 * Math.atan(halfway(v) / (i * 20)) : Math.PI, "pp-thin");
    if (kept) s += way(kept, kept.theta * DEG, "pp-thin pp-kept");
    s += way(v, th, "pp-a");
    const [nx, ny] = from(x, y, q.near * k, Math.PI / 2 + th / 2);
    s += line(x, y, nx, ny, "pp-b") + dot(nx, ny, 3.5, "pp-b pp-full") + dot(x, y, 7, "pp-block");
    s += line(x - D, y - b, x - D + 70, y - b, "pp-thin pp-dash") + arc(x - D, y - b, 34, 0, th, "pp-line") + text(...from(x - D, y - b + 5, 47, Math.min(th / 2, 0.7)), sym("θ"), "middle", "pp-on");
    s += b > 4 ? line(18, y, 18, y - b, "pp-c pp-thick") + line(12, y - b, 24, y - b, "pp-c") + (b > 12 ? text(28, y - b / 2 + 5, `${sym("b")} = ${say(q.b, "fm")}`, "start", "pp-small pp-on") : "") : "";
    return clip("beam", 0, 0, 360, 220, s) + text(x + 14, y + 18, `nearest: ${say(q.near, "fm")}`, "start", "pp-small") + ruler(12, 212, 20 * k, "20 fm");
  },
  says(v) {
    const head = v.k / v.E_cm;
    if (v.theta > 179.4 && v.theta < 180) return `Aimed almost straight at the centre, it comes as near as ${say(scatter(v).near, "fm")} and goes almost straight back.`;
    return v.theta >= 180 ? `Aimed straight at the centre, it stops ${say(head, "fm")} away for an instant and goes straight back.` : `Every particle aimed closer to the centre than this is turned by more than ${say(v.theta, "deg")}. Even one aimed straight at it gets no nearer than ${say(head, "fm")}.`;
  },
  guesses: [
    { ask: "You want it turned by 90° instead of 45°. Must you aim twice as close to the centre?", from: { theta: 45, E_cm: 5, k: 228 }, to: { theta: 90, E_cm: 5, k: 228 }, tell: "Closer than that: 2.4 times as close. Large angles need a near hit." },
    { ask: "Many particles arrive, spread evenly. How much rarer is a turn of 60° than one of 30°, in a detector of one size?", from: { theta: 30, E_cm: 5, k: 228 }, to: { theta: 60, E_cm: 5, k: 228 }, tell: "14 times rarer. The cross section goes with one over the fourth power of sin(θ/2), so it falls very steeply." },
    { ask: "Double the energy. Do you have to aim closer for the same angle?", from: { theta: 60, E_cm: 4, k: 228 }, to: { theta: 60, E_cm: 8, k: 228 }, tell: "Yes, twice as close. The whole path has shrunk to half its size, and the particle also comes twice as near." },
  ],
};

// ---------- a ball on a turning disc ----------
export const sideways = ({ m, omega, v_rot, theta }: Values): number => 2 * m * omega * v_rot * Math.sin(theta * DEG);
const DISC = 3; // metres from the centre to the edge
export const drift = ({ omega, v_rot }: Values): number => (omega * DISC) / v_rot; // how far the disc turns while the ball slides to the edge
const coriolis: Live = {
  id: "coriolis", entries: ["coriolis-force"], title: "Slide a ball across a turning disc", w: 360, h: 226, moves: true, keeps: true,
  caption: "One ball, sent from the centre of a disc of 3 m radius, seen from above. It slides without friction. Left, from the ground: a straight path, while the disc turns below. Right, from the disc: the same path is curved. The arrows show the velocity and the Coriolis force at the start, both level. Later the centrifugal force acts as well. Played at half speed.",
  controls: [
    { s: "omega", name: "angular velocity of the disc", unit: "rad/s", min: 0.2, max: 1.5, step: 0.05, start: 1 },
    { s: "v_rot", name: "speed of the ball on the disc", unit: "m/s", min: 1, max: 4, step: 0.1, start: 2.5 },
    { s: "m", name: "mass of the ball", unit: "kg", min: 1, max: 3, step: 0.1, start: 2 },
    { s: "theta", name: "angle between the axis and the velocity", unit: "deg", min: 90, max: 90, step: 1, start: 90 },
  ],
  still: 1.8,
  finds: { "coriolis-force": sideways },
  draw(v, t, kept) {
    const k = 25, y = 96, R = DISC * k, T = DISC / v.v_rot, u = Math.min(T, (t / 2) % (T + 0.4)), onDisc = (w: Values, s: number): P => from(266, y, w.v_rot * s * k, Math.PI / 2 - w.omega * s), way = (w: Values, end: number, cls: string): string => path(range(0, end, 60).map((s) => onDisc(w, s)), cls);
    const disc = (x: number, a: number): string => dot(x, y, R, "pp-block") + [0, 1, 2, 3, 4, 5].map((i) => line(...from(x, y, i ? R - 10 : 0, a + (i * Math.PI) / 3), ...from(x, y, R, a + (i * Math.PI) / 3), i ? "pp-line" : "pp-c")).join("");
    let s = disc(88, Math.PI / 2 + v.omega * u) + disc(266, Math.PI / 2) + swirl(88, y, R + 8, 195 * DEG, 0.15 + v.omega * 0.3, "pp-line", 8);
    s += line(88, y, 88, y - R, "pp-thin pp-dash") + line(88, y, 88, y - v.v_rot * u * k, "pp-a") + dot(88, y - v.v_rot * u * k, 6, "pp-a pp-full");
    if (kept) s += way(kept, DISC / kept.v_rot, "pp-thin pp-kept");
    s += way(v, T, "pp-thin pp-dash") + way(v, u, "pp-a");
    const F = sideways(v) * 1.9;
    s += arrow(266, y, 266, y - v.v_rot * 11, "pp-c pp-thick") + arrow(266, y, 266 + F, y, "pp-b pp-thick", Math.min(9, F * 0.6)) + dot(...onDisc(v, u), 6, "pp-a pp-full") + text(266 + Math.max(16, F / 2), y + 20, sym("F", "cor"), "middle", "pp-on") + text(254, y - v.v_rot * 5.5 + 5, sym("v", "rot"), "end", "pp-on");
    return s + text(88, 196, "seen from the ground", "middle", "pp-small") + text(266, 196, "seen on the disc", "middle", "pp-small") + text(180, 218, "green line: painted on the disc", "middle", "pp-small");
  },
  says(v) {
    return `The ball needs ${say(DISC / v.v_rot, "s")} to reach the edge. Meanwhile the disc turns by ${say(drift(v) / DEG, "deg")}, so the ball leaves it that far round to the right of the painted line it was aimed along.`;
  },
  guesses: [
    { ask: "Send the ball off twice as fast. The Coriolis force doubles. Is the path bent more?", from: { omega: 0.7, v_rot: 2, m: 2, theta: 90 }, to: { omega: 0.7, v_rot: 4, m: 2, theta: 90 }, tell: "No, less. The ball is on the disc for only half the time, so the disc turns only half as far under it." },
    { ask: "Take a ball that is twice as heavy. Does it follow another path?", from: { omega: 0.7, v_rot: 2.5, m: 1, theta: 90 }, to: { omega: 0.7, v_rot: 2.5, m: 2, theta: 90 }, tell: "No, the same one. The force doubles, but so does the mass that it has to move. Every force that comes only from the way we look at it does this." },
    { ask: "Let the disc turn twice as fast. What changes for someone on the ground?", from: { omega: 0.7, v_rot: 2.5, m: 2, theta: 90 }, to: { omega: 1.4, v_rot: 2.5, m: 2, theta: 90 }, tell: "Nothing about the ball: it still goes straight. On the disc the force is twice as strong, and the path bends more." },
  ],
};

// ---------- riding on a turning disc ----------
export const flung = ({ m, omega = 0, r_prime }: Values): number => m * omega ** 2 * r_prime;
export const trailing = ({ m, omega_dot = 0, r_prime }: Values): number => m * omega_dot * r_prime;
const ride = (l: Pick<Live, "id" | "title" | "caption" | "finds" | "says" | "guesses" | "moves" | "still">, turning: Live["controls"][number], names: P2): Live => ({
  ...l, entries: Object.keys(l.finds), w: 360, h: 226, keeps: true,
  controls: [
    { s: "r_prime", name: "distance from the axis", unit: "m", min: 0.5, max: 3, step: 0.1, start: 2.5 }, turning,
    { s: "m", name: "mass of the rider", unit: "kg", min: 20, max: 80, step: 1, start: 50 },
    { s: "theta", name: "angle between the axis and the position", unit: "deg", min: 90, max: 90, step: 1, start: 90 },
  ],
  draw(v, t, kept) {
    const x = 116, y = 104, k = 27, R = 3 * k, N = 0.12, push_ = (w: Values): P => ("omega" in w ? [flung(w) * N, 0] : [0, trailing(w) * N]), [fx, fy] = push_(v), px = x + v.r_prime * k;
    let s = range(0, 23, 23).map((i) => { const a = (i * TAU) / 24 - (v.omega ?? 0) * t; return line(...from(x, y, R + 8, a), ...from(x, y, R + (i % 6 ? 13 : 19), a), i % 6 ? "pp-thin" : "pp-line"); }).join("") + dot(x, y, R, "pp-block") + dot(x, y, 4, "pp-line pp-full") + line(x, y, px, y, "pp-thin pp-dash");
    if (kept) { const [gx, gy] = push_(kept), qx = x + kept.r_prime * k; s += line(qx, y, qx + gx, y + gy, "pp-thin pp-kept") + dot(qx + gx, y + gy, 3.5, "pp-thin pp-full"); }
    s += swirl(x, y, 26, 130 * DEG, (v.omega ?? v.omega_dot) * 60 * DEG, "pp-line", 8) + vector(px, y, fx, fy, "pp-b pp-thick") + (fx + fy > 3 ? text(px + fx + (fx ? 6 : 0), y + fy + (fx ? -10 : 18), sym("F", names[0]), "middle", "pp-on") : "") + dot(px, y, 6.5, "pp-a pp-full");
    return s + arrow(262, 200, 262 + v.m * 9.8 * N, 200, "pp-c pp-thick") + text(262, 188, "own weight", "start", "pp-small") + text(116, 218, names[1], "middle", "pp-small");
  },
});
type P2 = [string, string];
const STILL = { theta: 90 };
const spinRide = ride({
  id: "ride", title: "Hold on to a merry-go-round", moves: true, finds: { "centrifugal-force": flung },
  caption: "A disc of 3 m radius from above, seen by someone who turns with it. So the disc seems to stand still, and the marks on the ground go round. Brown: the centrifugal force on the rider, straight away from the axis. Green: the rider's weight on Earth, for comparison, on the same scale. It really points down. Played at true speed.",
  says: (v) => v.omega === 0 ? "The disc is at rest, so nobody has to hold on." : `To stay in place, the rider must be held inwards with a force of ${pc(flung(v) / (v.m * 9.8), 2)} of their own weight. This share is the same for a heavy rider and a light one.`,
  guesses: [
    { ask: "Let it turn twice as fast. Must you hold on twice as hard?", from: { r_prime: 2, omega: 1, m: 50, ...STILL }, to: { r_prime: 2, omega: 2, m: 50, ...STILL }, tell: "Four times as hard. The angular velocity is squared in the formula." },
    { ask: "Move halfway in towards the axis. Does the turning feel weaker there?", from: { r_prime: 3, omega: 1.6, m: 50, ...STILL }, to: { r_prime: 1.5, omega: 1.6, m: 50, ...STILL }, tell: "Yes, half as strong. You go round just as often, but in a circle half as wide." },
  ],
}, { s: "omega", name: "angular velocity", unit: "rad/s", min: 0, max: 2, step: 0.05, start: 1.7 }, ["cf", "the ground seems to go round"]);
const startRide = ride({
  id: "ride-start", title: "The merry-go-round speeds up", finds: { "transverse-force": trailing },
  caption: "A disc of 3 m radius from above, seen by someone on it, while it turns anticlockwise and gets faster. Brown: the transverse force on the rider. It points backwards, against the way the disc speeds up. Green: the rider's weight on Earth, for comparison, on the same scale. It really points down. The centrifugal force, which grows with the speed, is left out.",
  says: (v) => (v.omega_dot === 0 ? "The disc turns at a steady rate, however fast that is. So the transverse force is gone." : `It feels like a push backwards of ${say(trailing(v) / (v.m * 9.8), "", 2)} times the rider's own weight. It does not depend on how fast the disc is turning already.`),
  guesses: [
    { ask: "Stay near the axis while it speeds up, instead of at the edge. Is the push weaker?", from: { r_prime: 3, omega_dot: 1.5, m: 50, ...STILL }, to: { r_prime: 1, omega_dot: 1.5, m: 50, ...STILL }, tell: "Yes, a third as strong. At a third of the distance, your own speed changes only a third as fast." },
    { ask: "It has reached full speed and stays there. What is left of this force?", from: { r_prime: 2, omega_dot: 1.5, m: 50, ...STILL }, to: { r_prime: 2, omega_dot: 0, m: 50, ...STILL }, tell: "Nothing. It is there only while the turning changes. The centrifugal force is what you feel then." },
  ],
}, { s: "omega_dot", name: "angular acceleration", unit: "rad/s^2", min: 0, max: 2, step: 0.05, start: 1.5 }, ["az", "the disc turns faster and faster"]);

// ---------- a stone from a tower ----------
/** Eastward shift in centimetres (rate of turning in rounds per day), and the time of the fall in seconds. */
export const eastward = ({ omega, lambda, h, g }: Values): number => (100 / 3) * ((omega * TAU) / 86400) * Math.cos(lambda * DEG) * Math.sqrt((8 * h ** 3) / g);
export const fallTime = ({ h, g }: Values): number => Math.sqrt((2 * h) / g);
const tower: Live = {
  id: "tower", entries: ["falling-body-eastward-deflection"], title: "Drop a stone from a tower", w: 360, h: 236, unit: "cm", moves: true, keeps: true,
  caption: "We look north, so east is on the right. The stone is let go at the end of the arm, without a push and without air. The plumb line hangs straight down from there. The height is to scale, but the shift to the east is drawn 1250 times larger than that. Played three times as fast as real. Top right: where on Earth the tower stands.",
  controls: [
    { s: "h", name: "height of the fall", unit: "m", min: 50, max: 400, step: 10, start: 300 },
    { s: "lambda", name: "latitude", unit: "deg", min: 0, max: 90, step: 1, start: 45 },
    { s: "omega", name: "how often Earth turns in a day", unit: "rev/d", min: 0, max: 2, step: 0.1, start: 1 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8 },
  ],
  still: 1.9,
  finds: { "falling-body-eastward-deflection": eastward },
  draw(v, t, kept) {
    const x = 92, g = 192, k = 0.4, K = 5, T = fallTime(v), u = Math.min(1, ((3 * t) % (T + 3)) / T), at = (w: Values, q: number): P => [x + eastward(w) * K * q ** 3, g - w.h * k * (1 - q * q)], top = g - v.h * k, land = at(v, 1)[0];
    let s = line(4, g, 356, g, "pp-ground") + box(34, top + 4, 26, g - top - 5) + line(46, top - 7, x, top - 7, "pp-ground") + line(47, top - 7, 47, top + 4, "pp-ground") + line(x, top - 7, x, g - 11, "pp-thin") + area([[x - 4, g - 13], [x + 4, g - 13], [x, g - 1]], "pp-nut");
    if (kept) s += path(range(0, 1, 40).map((q) => at(kept, q)), "pp-thin pp-kept");
    s += path(range(0, 1, 40).map((q) => at(v, q)), "pp-b pp-dash") + dot(...at(v, u), 5.5, "pp-a pp-full");
    s += land - x > 3 ? line(x, g + 9, land, g + 9, "pp-b pp-thick") + line(x, g + 4, x, g + 14, "pp-line") + line(land, g + 4, land, g + 14, "pp-line") : "";
    s += text(x, g + 32, say(land - x < 1e-6 ? 0 : eastward(v), "cm"), "start", "pp-small") + text(6, g + 32, `${say(v.h, "m")} high`, "start", "pp-small") + arrow(236, g + 27, 270, g + 27, "pp-line") + text(278, g + 32, "east", "start", "pp-small");
    // Earth, with the place of the tower
    const a = v.lambda * DEG, c: P = [308, 58], p = from(...c, 32, a);
    return s + dot(...c, 32, "pp-block") + line(c[0] - 32, c[1], c[0] + 32, c[1], "pp-thin") + line(c[0], c[1] - 42, c[0], c[1] + 42, "pp-thin pp-dash") + line(c[0], p[1], ...p, "pp-c") + line(...p, ...from(...c, 41, a), "pp-a pp-thick") + dot(...p, 3, "pp-a pp-full");
  },
  says(v) {
    const T = `The fall takes ${say(fallTime(v), "s")}.`;
    if (v.omega === 0) return `${T} Without the turning of Earth, the stone lands exactly under the arm.`;
    if (v.lambda === 90) return `${T} At the pole, the tower stands on the axis of Earth. Its top is not carried east at all, and the stone lands exactly under the arm.`;
    return `${T} The top of the tower is carried round in a larger circle than its foot, so it moves east a little faster. The stone starts with this extra speed, and that carries it to the east.`;
  },
  guesses: [
    { ask: "Drop it from four times the height. Does it land four times as far to the side?", from: { h: 100, lambda: 45, omega: 1, g: 9.8 }, to: { h: 400, lambda: 45, omega: 1, g: 9.8 }, tell: "Eight times as far. The top is further ahead in speed, and the fall also takes twice as long. Even so, from 400 m it is only about 12 cm." },
    { ask: "Where on Earth is the shift largest?", from: { h: 300, lambda: 45, omega: 1, g: 9.8 }, to: { h: 300, lambda: 0, omega: 1, g: 9.8 }, tell: "At the equator. There the tower points straight away from the axis, so its top gains the most speed over its foot." },
    { ask: "And at the North Pole?", from: { h: 300, lambda: 45, omega: 1, g: 9.8 }, to: { h: 300, lambda: 90, omega: 1, g: 9.8 }, tell: "There is none. The tower stands along the axis, so its top and its foot move alike." },
  ],
};

// ---------- a long pendulum ----------
/** Degrees that the swing turns in a day. */
export const swings = ({ Omega, lambda }: Values): number => Omega * Math.sin(lambda * DEG);
const pendulum: Live = {
  id: "pendulum-day", entries: ["foucault-pendulum-rate"], title: "Let a long pendulum swing all day", w: 360, h: 216, unit: "deg/d", moves: true, keeps: false,
  caption: "Left: Earth, with the place of the pendulum in the northern half. Right: the floor there, seen from above. The thick line is the direction of the swing, and the dashed one is where it started. The small dots mark its direction after each hour. When you press Play, a second stands for three hours. The swings themselves are much quicker and are not shown.",
  controls: [
    { s: "lambda", name: "latitude", unit: "deg", min: 0, max: 90, step: 1, start: 43 },
    { s: "Omega", name: "how far Earth turns in a day", unit: "deg/d", min: 0, max: 720, step: 10, start: 360, more: true },
  ],
  still: 2,
  finds: { "foucault-pendulum-rate": swings },
  draw(v, t) {
    const hours = (3 * t) % 25, now = Math.min(24, hours), x = 250, y = 96, R = 74, a = v.lambda * DEG, c: P = [86, 100], p = from(...c, 58, a), dir = (h: number): number => Math.PI / 2 - (swings(v) * DEG * h) / 24, w = dir(now);
    let s = dot(...c, 58, "pp-block") + line(c[0] - 58, c[1], c[0] + 58, c[1], "pp-thin") + line(c[0], 24, c[0], 176, "pp-thin pp-dash") + line(...c, ...p, "pp-line") + (v.lambda > 12 ? arc(...c, 24, 0, a, "pp-c") : "") + dot(...p, 5, "pp-a pp-full") + (v.Omega > 0 ? path(range(-0.5, 0.5, 20).map((q): P => [c[0] + 22 * Math.sin(q * 2.6), 26 + 5 * Math.cos(q * 2.6)]), "pp-b") + arrow(c[0] + 20, 28, c[0] + 23, 24, "pp-b", 7) : "");
    s += text(c[0], 196, `latitude ${say(v.lambda, "deg")}`, "middle", "pp-small") + dot(x, y, R, "pp-block") + line(x, y - R + 5, x, y + R - 5, "pp-dashed");
    for (let h = 0; h <= now + 1e-9; h++) s += dot(...from(x, y, R - 6, dir(h)), 2.2, "pp-line pp-full");
    s += line(...from(x, y, R - 14, w), ...from(x, y, R - 14, w + Math.PI), "pp-a pp-thick") + dot(...from(x, y, R - 14, w), 6, "pp-a pp-full") + dot(...from(x, y, R - 14, w + Math.PI), 6, "pp-nut");
    return s + text(x, 196, `after ${count(Math.floor(now + 1e-9), "hour")}`, "middle", "pp-small");
  },
  says(v) {
    const q = swings(v);
    if (v.Omega === 0) return "If Earth did not turn, the swing would keep its direction.";
    return q < 1e-9 ? "On the equator the floor does not twist under the pendulum, so the swing keeps its direction." : `A full turn takes ${say((360 / q) * 24, "h")}. Seen from above it turns clockwise in the northern half of the world, and the other way in the southern half.`;
  },
  guesses: [
    { ask: "Carry it from the pole to 30° north. How much more slowly does the swing turn?", from: { lambda: 90, Omega: 360 }, to: { lambda: 30, Omega: 360 }, tell: "At half the rate, because the sine of 30° is a half. A full turn now takes two days." },
    { ask: "From 30° to 60°, twice the latitude. Is it twice as fast there?", from: { lambda: 30, Omega: 360 }, to: { lambda: 60, Omega: 360 }, tell: "Not quite: 1.7 times. The rate goes with the sine of the latitude, which flattens out towards the pole." },
    { ask: "What does it do on the equator?", from: { lambda: 43, Omega: 360 }, to: { lambda: 0, Omega: 360 }, tell: "Nothing: the direction stays as it is. Earth still turns, but not about the upright direction at that place." },
  ],
};

// ---------- two masses joined by a spring ----------
export const rates = ({ kappa, kappa_prime = 6, m }: Values): { step: number; opposite: number } => ({ step: Math.sqrt(kappa / m), opposite: Math.sqrt((kappa + 2 * kappa_prime) / m) });
const pair = (l: Pick<Live, "id" | "title" | "caption" | "finds" | "guesses">, middle: Live["controls"] = []): Live => ({
  ...l, entries: Object.keys(l.finds), w: 360, h: 196, moves: true, keeps: false,
  controls: [
    { s: "kappa", name: "stiffness of each outer spring", unit: "N/m", min: 5, max: 20, step: 0.5, start: 8 }, ...middle,
    { s: "m", name: "mass of each body", unit: "kg", min: 0.5, max: 2, step: 0.1, start: 1 },
  ],
  still: 0,
  draw(v, t) {
    const w = rates(v), half = 13 * Math.cbrt(v.m), mid = v.kappa_prime ?? 6, row = (y: number, name: string, q: number, way: number): string => {
      const s = 26 * Math.cos(q * t), a = 124 + s, b = 236 + way * s, rest = (x: number): string => line(x, y + half + 3, x, y + half + 9, "pp-line");
      return line(12, y - 24, 12, y + 24, "pp-ground") + line(348, y - 24, 348, y + 24, "pp-ground") + coil(12, a - half, y, 8, 8) + coil(b + half, 348, y, 8, 8) + (mid ? `<g class="${mid < 4 ? "pp-faint" : ""}">${coil(a + half, b - half, y, 5, 8)}</g>` : "") + box(a - half, y - half, 2 * half, 2 * half) + box(b - half, y - half, 2 * half, 2 * half) + rest(124) + rest(236) + text(12, y - 34, name, "start", "pp-small") + text(348, y - 34, `${say(q, "rad/s")}, one swing in ${say(TAU / q, "s")}`, "end", "pp-small");
    };
    return row(56, "in step", w.step, 1) + row(152, "opposite", w.opposite, -1);
  },
  says(v) {
    const w = rates(v), r = w.opposite / w.step;
    return r < 1 + 1e-9 ? "Without a middle spring nothing links the two bodies, so both ways of swinging have the same rhythm." : `Swinging in step, the middle spring keeps its length and does nothing. Swinging oppositely, it is squeezed and stretched as well, so the rhythm is ${r < 1.01 ? "very slightly faster" : `${say(r, "", 3)} times as fast`}.`;
  },
});
const PAIR_CAPTION = "Two equal bodies on a line, without friction. Outer springs join them to the walls, and a middle spring joins them to each other. Top: both move together. Bottom: they move oppositely. The marks show where they rest. At true speed.";
const opposite = pair({
  id: "swing-opposite", title: "Two bodies that swing against each other", finds: { "coupled-oscillators-opposite": (v) => rates(v).opposite }, caption: PAIR_CAPTION,
  guesses: [
    { ask: "Put in a middle spring that is much stiffer. Which of the two rhythms gets faster?", from: { kappa: 8, kappa_prime: 1, m: 1 }, to: { kappa: 8, kappa_prime: 10, m: 1 }, tell: "Only the lower one, where the bodies move oppositely. In step, the middle spring keeps its length, so its stiffness does not matter." },
    { ask: "Take the middle spring away. What happens to the difference between the rhythms?", from: { kappa: 8, kappa_prime: 6, m: 1 }, to: { kappa: 8, kappa_prime: 0, m: 1 }, tell: "It is gone. Each body now swings by itself on its own spring, so both rows keep the same time." },
  ],
}, [{ s: "kappa_prime", name: "stiffness of the middle spring", unit: "N/m", min: 0, max: 10, step: 0.5, start: 6 }]);
const inStep = pair({
  id: "swing-together", title: "Two bodies that swing in step", finds: { "coupled-oscillators-in-step": (v) => rates(v).step }, caption: `${PAIR_CAPTION} The middle spring has a stiffness of 6 N/m here.`,
  guesses: [
    { ask: "Double the stiffness of the outer springs. Do the bodies in step swing twice as fast?", from: { kappa: 8, m: 1 }, to: { kappa: 16, m: 1 }, tell: "No, 1.41 times as fast: the rhythm goes with the square root of the stiffness. The opposite swing gains even less, because the middle spring stays the same." },
    { ask: "Make both bodies four times as heavy. How much slower do they swing?", from: { kappa: 8, m: 0.5 }, to: { kappa: 8, m: 2 }, tell: "Half as fast, in both rows. Four times the mass takes twice the time for each swing." },
  ],
});

// ---------- a puck on a trolley ----------
export const seenOn = ({ m, F, A }: Values): number => F / m - A;
const trolleyRide: Live = {
  id: "trolley", entries: ["motion-accelerating-frame"], title: "Ride with the trolley", w: 360, h: 240, moves: true, keeps: false,
  caption: "A puck slides without friction on a trolley, seen twice. Everything starts from rest, at true speed. Right counts as positive. Brown: the real force F on the puck. Green: the acceleration A of the trolley. Dashed: the extra force −mA that someone on the trolley has to add, on the same scale as F. The marks on the ground are 2 m apart. When the puck comes near an end, it all starts again.",
  controls: [
    { s: "A", name: "acceleration of the trolley", unit: "m/s^2", min: -3, max: 3, step: 0.1, start: 2 },
    { s: "F", name: "real force on the puck", unit: "N", min: -12, max: 12, step: 0.5, start: 0 },
    { s: "m", name: "mass of the puck", unit: "kg", min: 1, max: 4, step: 0.1, start: 2 },
  ],
  still: 1.1,
  finds: { "motion-accelerating-frame": seenOn },
  draw(v, t) {
    const a = seenOn(v), k = 24, W = 144, far = (acc: number, d: number): number => (Math.abs(acc) < 1e-9 ? Infinity : Math.sqrt((2 * d) / (k * Math.abs(acc)))), T = Math.min(2.4, far(a, 54), far(v.A, 96), far(v.F / v.m, 96)), u = Math.min(T, t % (T + 0.6)), go = (acc: number): number => (k * acc * u * u) / 2;
    const vec = (x: number, y: number, d: number, cls: string, name: string): string => (Math.abs(d) < 3 ? "" : arrow(x, y, x + d, y, cls, Math.min(9, Math.abs(d) * 0.6)) + text(x + d + Math.sign(d) * 5, y + 5, name, d > 0 ? "start" : "end", "pp-small pp-on"));
    const row = (y: number, X: number, puck: number, name: string, ground: number): string => { let s = line(4, y, 356, y, "pp-ground"); for (let q = -8; q < 9; q++) { const m = 180 + ground + q * 48; if (m > 6 && m < 354) s += line(m, y, m, y + 7, "pp-line"); } return s + trolley(X - W / 2, y, W) + box(puck - 11, y - 49, 22, 14, "pp-nut") + text(8, y - 82, name, "start", "pp-small"); };
    const p1 = 180 + go(v.F / v.m), t1 = 180 + go(v.A), p2 = 180 + go(a), F = v.F * 4, extra = -v.m * v.A * 4;
    let s = row(100, t1, p1, "seen from the ground", 0) + vec(p1, 41, F, "pp-b pp-thick", sym("F")) + vec(t1, 80, v.A * 13, "pp-c pp-thick", sym("A"));
    s += row(218, 180, p2, "seen from the trolley", -go(v.A)) + vec(p2, 162, F, "pp-b pp-thick", sym("F")) + vec(p2, 149, extra, "pp-a pp-dash", `−${sym("m")}${sym("A")}`);
    return s;
  },
  says(v) {
    const a = seenOn(v), need = v.m * v.A, push = `a force of ${say(need, "N")}${need < 0 ? " (to the left)" : ""}`;
    if (Math.abs(v.A) < 1e-9) return "The trolley does not accelerate, so no extra force is needed. Both views agree on the acceleration of the puck.";
    if (Math.abs(a) < 1e-9) return "The real force gives the puck the same acceleration as the trolley, so the two keep together. Seen from the trolley, F and −mA cancel.";
    return v.F === 0 ? `No real force acts along the track, so from the ground the puck stays where it is. Only ${push} would keep it in step with the trolley.` : `From the ground, the puck accelerates at ${say(v.F / v.m, "m/s^2")}. Only ${push} would keep it in step with the trolley.`;
  },
  guesses: [
    { ask: "No force acts on the puck, and it slides back along the trolley. Does a puck twice as heavy slide back more slowly?", from: { A: 2, F: 0, m: 2 }, to: { A: 2, F: 0, m: 4 }, tell: "No, just the same. From the ground it does not move at all: it is the trolley that moves away under it." },
    { ask: "How hard must you push the 2 kg puck to keep it in its place on the trolley?", from: { A: 2, F: 0, m: 2 }, to: { A: 2, F: 4, m: 2 }, tell: "With 4 N, forwards: its mass times the acceleration of the trolley. The back of a car seat pushes you in the same way." },
    { ask: "The trolley stops accelerating and rolls on steadily. What does the puck do, with no force on it?", from: { A: 2, F: 0, m: 2 }, to: { A: 0, F: 0, m: 2 }, tell: "It has no acceleration on the trolley either. At a steady speed, nothing on board shows that you are moving." },
  ],
};

export const TURNING = [turnsAt, turnedBy, turntable, spanner, pullIn, push, rollSpeed, rollFar, race, gyro, stretch, loadBar, bookcase, attract, satellite, orbitEnergy, climb, planet, planetYear, twoStars, shape, passBy, nucleus, coriolis, spinRide, startRide, tower, pendulum, opposite, inStep, trolleyRide];
