// Adjustable drawings of motion along a line and round a bend, forces, energy and collisions.
import { DEG, arc, area, arrow, box, coil, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

const G = 9.8; // m/s²: free fall on Earth, the common value in the records
/** A share in percent. It says 100% only where it is exactly that. */
const pc = (q: number, sig = 3): string => { const s = say(100 * q, "", sig); return s !== "100" || Math.abs(q - 1) < 1e-9 ? `${s}%` : q < 1 ? "nearly 100%" : "just over 100%"; };
/** A small car on the road y, with its front at x; it looks to the right, or to the left if `back`. */
const car = (x: number, y: number, back = false): string => { const q = back ? 1 : -1; return area([[x, y - 5], [x, y - 11], [x + q * 9, y - 13], [x + q * 14, y - 20], [x + q * 26, y - 20], [x + q * 32, y - 12], [x + q * 34, y - 5]], "pp-block") + dot(x + q * 8, y - 4, 4, "pp-block") + dot(x + q * 26, y - 4, 4, "pp-block"); };
/** A box on wheels standing on y, with its middle at x. */
const cart = (x: number, y: number, w: number, h: number, label = ""): string => box(x - w / 2, y - h - 6, w, h) + dot(x - w / 2 + 7, y - 4, 4, "pp-block") + dot(x + w / 2 - 7, y - 4, 4, "pp-block") + (label ? text(x, y - h / 2 - 1, label) : "");
/** Marks along a level line, with the unit at the last one. */
const ruler = (x: number, y: number, k: number, marks: number[], unit: string): string => marks.map((m, i) => line(x + m * k, y, x + m * k, y + 5, "pp-line") + text(x + m * k, y + 19, n(m).replace("-", "−") + (i === marks.length - 1 ? ` ${unit}` : ""), "middle", "pp-small")).join("");
const person = (x: number, y: number, cls: string): string => dot(x, y - 25, 4.5, `${cls} pp-full`) + line(x, y - 20, x, y - 9, `${cls} pp-thick`) + line(x, y - 9, x - 4, y, cls) + line(x, y - 9, x + 4, y, cls);

// ---------- velocity that changes steadily ----------
export const speedAt = ({ v_0, a }: Values, t: number): number => v_0 + a * t;
const steady: Live = {
  id: "steady-change", entries: ["velocity-constant-acceleration"], title: "Speed it up, slow it down, turn it round", w: 360, h: 240, moves: true, runs: "t", keeps: true, beyond: ["velocity-constant-acceleration"],
  caption: "A trolley that keeps the same acceleration. The view travels with it, and the marks on the ground slide by. Below: its velocity after each second, as an arrow from the middle line; the brown dot is the present moment. Right is positive. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 8, step: 0.1, start: 2 },
    { s: "a", name: "acceleration", unit: "m/s^2", min: -2, max: 2, step: 0.1, start: -1.5 },
    { s: "v_0", name: "velocity at the start", unit: "m/s", min: -8, max: 8, step: 0.5, start: 6 },
  ],
  finds: { "velocity-constant-acceleration": (v) => speedAt(v, v.t) },
  draw(v, _t, kept) {
    const cx = 190, k = 6, now = speedAt(v, v.t), x = v.v_0 * v.t + (v.a * v.t * v.t) / 2, row = (q: number): number => 88 + q * 17.5;
    let s = line(0, 62, 360, 62, "pp-ground");
    for (let q = ((((cx - x * 12) % 48) + 48) % 48); q < 360; q += 48) s += line(q, 62, q - 6, 69, "pp-line");
    s += cart(cx, 62, 46, 22) + vector(cx, 22, now * k, 0, "pp-a pp-thick") + (Math.abs(now) * k < 3 ? dot(cx, 22, 4, "pp-a pp-full") : "") + text(8, 26, "velocity", "start", "pp-small pp-on");
    s += line(cx, 80, cx, 236, "pp-thin");
    if (kept) s += line(cx + kept.v_0 * k, row(0), cx + speedAt(kept, 8) * k, row(8), "pp-thin pp-kept");
    for (let q = 0; q <= 8; q++) { const u = speedAt(v, q); s += `<g${q > v.t + 1e-9 ? ` class="pp-faint"` : ""}>${vector(cx, row(q), u * k, 0, "pp-a") || dot(cx, row(q), 3, "pp-a pp-full")}</g>` + text(8, row(q) + 5, `${q} s`, "start", "pp-small pp-on"); }
    return s + dot(cx + now * k, row(v.t), 5, "pp-b pp-full");
  },
  says(v) {
    const now = speedAt(v, v.t), stop = -v.v_0 / v.a;
    if (Math.abs(v.a) < 1e-9) return "Without acceleration the velocity stays what it was at the start.";
    const turn = stop > 0 && stop > v.t + 1e-9 ? ` It will stand still for a moment at ${say(stop, "s")} and then go the other way.` : stop > 0 ? ` It turned round at ${say(stop, "s")}.` : "";
    if (Math.abs(now) < 1e-6) return "At this moment it stands still, but its velocity is changing as steadily as ever.";
    return (now * v.a > 0 ? "Velocity and acceleration point the same way, so it is getting faster." : "Velocity and acceleration point opposite ways, so it is slowing down.") + turn;
  },
  guesses: [
    { ask: "The acceleration points backwards all the time. What happens after the trolley has stopped?", from: { t: 2, a: -1.5, v_0: 6 }, to: { t: 6, a: -1.5, v_0: 6 }, tell: "It runs back. It stands still for a moment at 4 s, and at 6 s it moves backwards at 3 m/s. The acceleration that slowed it down now speeds it up." },
    { ask: "Start it moving backwards, with the same negative acceleration. Does it slow down?", from: { t: 2, a: -1.5, v_0: 4 }, to: { t: 2, a: -1.5, v_0: -4 }, tell: "No, it speeds up, from 4 m/s to 7 m/s backwards. A minus sign shows a direction. It does not mean slowing down." },
    { ask: "Start twice as fast. Does it gain more velocity in each second?", from: { t: 4, a: 1, v_0: 3 }, to: { t: 4, a: 1, v_0: 6 }, tell: "No. It gains 1 m/s in each second both times. The tips of the arrows move sideways together and keep the same slope." },
  ],
};

// ---------- the two parts of the distance ----------
/** What the starting velocity gives, and what the acceleration adds, in metres. */
export const parts = ({ v_0, a }: Values, t: number): [number, number] => [v_0 * t, (a * t * t) / 2];
const place = (v: Values, t = v.t): number => v.x_0 + parts(v, t)[0] + parts(v, t)[1];
export const roadFor = (vs: Values[]): number => [50, 100, 200, 500, 1000].find((w) => vs.every((v) => place(v, 6) <= w))!;
const lanes: Live = {
  id: "two-lanes", entries: ["position-constant-acceleration"], title: "Race against a car that does not accelerate", w: 360, h: 222, moves: true, runs: "t", keeps: true,
  caption: "Two cars start side by side with the same velocity. The upper one keeps it. The lower one accelerates. Marks show where the front of each car was after every second. The scale along the road changes when a car could leave the drawing; the cars themselves are not to scale. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 6, step: 0.1, start: 4 },
    { s: "a", name: "acceleration of the lower car", unit: "m/s^2", min: 0, max: 30, step: 0.5, start: 4 },
    { s: "v_0", name: "velocity at the start", unit: "m/s", min: 0, max: 30, step: 0.5, start: 10 },
    { s: "x_0", name: "position at the start", unit: "m", min: 0, max: 100, step: 5, start: 0, more: true },
  ],
  finds: { "position-constant-acceleration": (v) => place(v) },
  draw(v, _t, kept) {
    const wide = roadFor(kept ? [v, kept] : [v]), k = 290 / wide, X = 42, at = (m: number): number => X + m * k, flat = { ...v, a: 0 }, [y1, y2] = [44, 142];
    const lane = (q: Values, y: number, cls: string): string => {
      let s = line(0, y, 360, y, "pp-ground"), last = -99;
      for (let i = 0; i <= v.t + 1e-9; i++) { const x = at(place(q, i)); s += line(x, y + 2, x, y + 12, cls); if (x - last > 13) { s += text(x, y + 26, String(i), "middle", "pp-small"); last = x; } }
      return s + car(at(place(q)), y);
    };
    const a = at(place(flat)), b = at(place(v));
    let s = lane(flat, y1, "pp-b") + lane(v, y2, "pp-a") + text(8, 14, "steady", "start", "pp-small") + text(8, 87, "accelerating", "start", "pp-small pp-on");
    s += line(a, y1, a, y2, "pp-thin pp-dash");
    if (b - a > 8) s += arrow(a, y2 - 32, b, y2 - 32, "pp-c pp-thick", Math.min(9, (b - a) * 0.6)) + text(Math.min((a + b) / 2, 300), y2 - 40, `${say(parts(v, v.t)[1], "m")} more`, "middle", "pp-small pp-on");
    if (kept) s += line(at(place(kept)), y2 - 22, at(place(kept)), y2, "pp-kept");
    return s + line(X, 194, X + 290, 194, "pp-line") + ruler(X, 194, k, range(0, wide, 5), "m");
  },
  says(v) {
    const [p, q] = parts(v, v.t);
    if (v.t < 1e-9) return "At the start both cars are at the same place.";
    if (v.a < 1e-9) return "Without acceleration the two cars stay side by side, and the distance grows in step with the time.";
    if (v.v_0 < 1e-9) return `It started from rest, so all of its ${say(q, "m")} come from the acceleration. In twice the time they would be four times as many.`;
    return `The starting velocity alone has carried it ${say(p, "m")}, and the acceleration has added ${say(q, "m")}. ` + "In twice the time the first part doubles, but the second becomes four times as large.";
  },
  guesses: [
    { ask: "Start from rest. How much further does it get in twice the time?", from: { t: 2, a: 4, v_0: 0, x_0: 0 }, to: { t: 4, a: 4, v_0: 0, x_0: 0 }, tell: "Four times as far: 32 m instead of 8 m. The time is squared, because the car moves for longer and is also faster." },
    { ask: "Now give it a running start. Is it still four times as far in twice the time?", from: { t: 2, a: 4, v_0: 10, x_0: 0 }, to: { t: 4, a: 4, v_0: 10, x_0: 0 }, tell: "No, 72 m instead of 28 m, about 2.6 times. Only the part from the acceleration grows four times. The part from the starting velocity doubles." },
    { ask: "Double the acceleration from rest. How much further in the same time?", from: { t: 5, a: 4, v_0: 0, x_0: 0 }, to: { t: 5, a: 8, v_0: 0, x_0: 0 }, tell: "Twice as far: 100 m instead of 50 m. The acceleration is not squared, only the time is." },
  ],
};

// ---------- braking ----------
/** Speed at the place x, or NaN if the car stops before it. */
export const speedThere = ({ v_0, a, x_0 }: Values, x: number): number => Math.sqrt(v_0 * v_0 + 2 * a * (x - x_0));
export const stopsAfter = ({ v_0, a }: Values): number => (a < 0 ? (v_0 * v_0) / (-2 * a) : Infinity);
const braking: Live = {
  id: "braking", entries: ["velocity-position-constant-acceleration"], title: "How fast is it there?", w: 360, h: 236, moves: true, keeps: true, beyond: ["velocity-position-constant-acceleration"],
  caption: "A car begins to brake at 0 m, or speeds up if the acceleration is positive. Above the road: its speed at every place. The green line marks the place that you choose. The time a driver needs to react is not included. Played at true speed; the car is not to scale.",
  controls: [
    { s: "v_0", name: "speed at the start", unit: "m/s", min: 2, max: 40, step: 0.5, start: 20 },
    { s: "x", name: "the place you choose", unit: "m", min: 0, max: 100, step: 1, start: 30 },
    { s: "a", name: "acceleration (negative: braking)", unit: "m/s^2", min: -10, max: 4, step: 0.1, start: -5 },
    { s: "x_0", name: "position at the start", unit: "m", min: 0, max: 0, step: 1, start: 0, more: true },
  ],
  still: 0.8,
  finds: { "velocity-position-constant-acceleration": (v) => speedThere(v, v.x) },
  draw(v, t, kept) {
    const X = 44, k = 2.95, base = 164, up = 2.6, at = (m: number): number => X + m * k, end = Math.min(100, stopsAfter(v));
    const line2 = (q: Values, cls: string): string => { const e = Math.min(100, stopsAfter(q)); return path(range(0, 1, 80).map((u): P => { const x = e * (1 - (1 - u) ** 2); return [at(x), base - up * Math.sqrt(Math.max(0, q.v_0 ** 2 + 2 * q.a * x))]; }), cls); };
    let s = arrow(X, base, X, 20, "pp-thin", 7) + line(X, base, 350, base, "pp-thin") + text(6, 14, "speed in m/s", "start", "pp-small");
    for (const q of [20, 40]) s += line(X - 4, base - q * up, X, base - q * up, "pp-line") + text(X - 8, base - q * up + 5, String(q), "end", "pp-small");
    if (kept) s += line2(kept, "pp-thin pp-kept");
    s += line2(v, "pp-a") + (stopsAfter(v) <= 100 ? dot(at(end), base, 4.5, "pp-a pp-full") : "");
    const now = speedThere(v, v.x), px = at(v.x), right = px < 270;
    s += line(px, base - (now || 0) * up, px, 204, "pp-c pp-thick") + (Number.isNaN(now) ? text(right ? px + 7 : px - 7, base - 8, "not reached", right ? "start" : "end", "pp-small pp-on") : dot(px, base - now * up, 5, "pp-c pp-full") + text(right ? px + 9 : px - 9, Math.max(34, base - now * up - 8), say(now, "m/s"), right ? "start" : "end", "pp-on"));
    // the car, until it stops or leaves
    const T = v.a < 0 && end < 100 ? -v.v_0 / v.a : (Math.sqrt(Math.max(0, v.v_0 ** 2 + 2 * v.a * 100)) - v.v_0) / (v.a || 1e-9), Te = Math.abs(v.a) < 1e-6 ? 100 / v.v_0 : T, u = Math.min(t % (Te + 1), Te), x = v.v_0 * u + (v.a * u * u) / 2;
    return s + line(0, 204, 360, 204, "pp-ground") + car(at(x), 204) + ruler(X, 204, k, [0, 20, 40, 60, 80, 100], "m");
  },
  says(v) {
    const d = stopsAfter(v);
    if (v.a > 1e-9) return "It gains speed quickly at first and then more slowly along the road, because it passes later metres in less time.";
    if (Math.abs(v.a) < 1e-9) return "Without acceleration it has the same speed everywhere.";
    return `It needs ${say(d, "m")} to stop. ${v.x > d + 1e-9 ? "It never reaches the green line. " : ""}Halfway along that distance it still has 71% of its speed. It passes the later metres more slowly, so it loses more speed on each of them.`;
  },
  guesses: [
    { ask: "Drive twice as fast and brake just as hard. How much more road do you need?", from: { v_0: 14, x: 10, a: -5, x_0: 0 }, to: { v_0: 28, x: 10, a: -5, x_0: 0 }, tell: "Four times as much: 78.4 m instead of 19.6 m. It takes twice as long to stop, and the car is twice as fast on average meanwhile." },
    { ask: "At 20 m/s you stop exactly at the green line. How fast do you pass it if you come at 28 m/s?", from: { v_0: 20, x: 40, a: -5, x_0: 0 }, to: { v_0: 28, x: 40, a: -5, x_0: 0 }, tell: "At nearly 20 m/s, not at 8 m/s. The equation subtracts squares: 28² − 20² leaves 384, and its square root is 19.6." },
    { ask: "On a wet road you brake half as hard. What happens to the distance?", from: { v_0: 20, x: 40, a: -6, x_0: 0 }, to: { v_0: 20, x: 40, a: -3, x_0: 0 }, tell: "It doubles, from 33 m to 67 m. At the green line, nearly 7 m beyond the place where it stopped before, it still has 63% of its speed." },
  ],
};

// ---------- walking in a train ----------
export const overGround = ({ v_PT, v_TE }: Values): number => v_PT + v_TE;
const walker: Live = {
  id: "train-walk", entries: ["relative-velocity"], title: "Walk through a moving train", w: 360, h: 238, moves: true,
  caption: "Seen from the ground. The train (T) moves, and a person (P) walks inside it. The dotted post marks where the person started. Below: the velocities as arrows, the second one starting where the first one ends. Right is positive. The person is drawn too large. Played at true speed, two seconds at a time.",
  controls: [
    { s: "v_PT", name: "velocity of the person, relative to the train", unit: "m/s", min: -6, max: 6, step: 0.5, start: -2 },
    { s: "v_TE", name: "velocity of the train", unit: "m/s", min: -12, max: 12, step: 0.5, start: 5 },
  ],
  still: 1.6,
  finds: { "relative-velocity": overGround },
  draw(v, t) {
    const k = 6, u = Math.min(t % 2.7, 2), c = 180 + v.v_TE * k * (u - 1), p = c + v.v_PT * k * (u - 1), start = 180 - (v.v_TE + v.v_PT) * k, y = 78;
    let s = line(0, y, 360, y, "pp-ground");
    for (let x = 6; x < 360; x += 30) s += line(x, y, x - 5, y + 6, "pp-thin");
    s += box(c - 84, 22, 168, 46, "pp-frame") + [-60, -30, 0, 30, 60].map((q) => dot(c + q, 73, 5, "pp-block")).join("") + text(c - 76, 38, "T", "start", "pp-small") + person(p, 66, "pp-a") + text(p + 9, 43, "P", "start", "pp-small");
    s += line(start, 8, start, y, "pp-b pp-dots");
    const K = 9, z = 180, tip = z + v.v_TE * K, end = z + overGround(v) * K;
    const bar = (x1: number, x2: number, yy: number, cls: string, name: string): string => (Math.abs(x2 - x1) < 3 ? dot(x1, yy, 4, `${cls} pp-full`) : arrow(x1, yy, x2, yy, `${cls} pp-thick`, Math.min(10, Math.abs(x2 - x1) * 0.6))) + text(yy > 124 && (yy === 170 ? tip : end) < z ? z + 9 : 8, yy - 11, name, "start", "pp-small pp-on"); // beside the dotted line
    s += line(z, 100, z, 232, "pp-thin") + line(tip, 124, tip, 170, "pp-thin pp-dots") + line(end, 170, end, 216, "pp-thin pp-dots");
    s += bar(z, tip, 124, "pp-b", `T over the ground: ${say(v.v_TE, "m/s")}`) + bar(tip, end, 170, "pp-a", `P in the train: ${say(v.v_PT, "m/s")}`);
    return s + bar(z, end, 216, "pp-c", `P over the ground: ${say(overGround(v), "m/s")}`);
  },
  says(v) {
    const w = overGround(v), way = (x: number): string => (x > 0 ? "right" : "left");
    if (Math.abs(w) < 1e-9) return Math.abs(v.v_PT) < 1e-9 ? "Nothing moves." : "The walk cancels the motion of the train. The person stays at the same place on the ground.";
    if (Math.abs(v.v_PT) < 1e-9) return "The person stands still in the train and still moves over the ground, with the velocity of the train.";
    if (Math.abs(v.v_TE) < 1e-9) return "The train is at rest, so both velocities of the person are the same.";
    return `Someone on the train sees the person walk to the ${way(v.v_PT)}. Someone on the ground sees the person move to the ${way(w)}. Both are right.`;
  },
  guesses: [
    { ask: "Walk towards the back exactly as fast as the train moves forwards. Where do you go?", from: { v_PT: -1, v_TE: 4 }, to: { v_PT: -4, v_TE: 4 }, tell: "Nowhere, seen from the ground. You walk past the seats, but you stay beside the same place on the ground." },
    { ask: "The train now runs the other way, and you walk as before. Which way do you move over the ground?", from: { v_PT: 2, v_TE: 5 }, to: { v_PT: 2, v_TE: -5 }, tell: "The way the train goes, at 3 m/s instead of 7 m/s. Your walk is unchanged for the passengers, but now it works against the motion of the train." },
  ],
};
// ---------- how long a throw lasts ----------
/** The upward and the sideways part of a launch velocity, and the time in the air. */
export const launch = ({ v_0, theta_0, g }: Values): { up: number; along: number; T: number } => { const up = v_0 * Math.sin(theta_0 * DEG), along = v_0 * Math.cos(theta_0 * DEG); return { up, along: Math.abs(along) < 1e-9 ? 0 : along, T: (2 * up) / g }; };
const HILLS = { x: 92, w: 250, h: 150 };
export const viewFor = (v: Values): number => { const { up, along, T } = launch(v); return [25, 50, 75, 100, 150, 200, 300, 400, 500, 1000].find((w) => along * T <= w && (up * up) / (2 * v.g) <= (w * HILLS.h) / HILLS.w) ?? 1000; };
const twins: Live = {
  id: "same-height", entries: ["projectile-time-of-flight"], title: "Two balls that keep level", w: 360, h: 236, moves: true,
  caption: "The blue ball is thrown at the angle you choose. The brown one is thrown straight up at the same moment, with only the upward part of the same launch velocity (green). Level ground, no air. The scale changes when a throw would leave the drawing. Played at twice true speed.",
  controls: [
    { s: "v_0", name: "launch speed", unit: "m/s", min: 5, max: 30, step: 0.5, start: 20 },
    { s: "theta_0", name: "launch angle", unit: "deg", min: 0, max: 90, step: 1, start: 40 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 25, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]] },
  ],
  still: 0.45,
  finds: { "projectile-time-of-flight": (v) => launch(v).T },
  draw(v, t) {
    const { x: X, w } = HILLS, y = 190, { up, along, T } = launch(v), wide = viewFor(v), k = w / wide, u = Math.min((2 * t) % (T + 1.4), T), h = up * u - (v.g * u * u) / 2, bx = 36;
    let s = line(0, y, 360, y, "pp-ground") + ruler(X, y, k, range(0, wide, 5), "m");
    s += path(range(0, T, 60).map((q): P => [X + along * q * k, y - (up * q - (v.g * q * q) / 2) * k]), "pp-thin pp-dash") + line(bx, y, bx, y - ((up * up) / (2 * v.g)) * k, "pp-thin pp-dash");
    const K = 2.2;
    s += vector(X, y, along * K, -up * K, "pp-a") + vector(X, y, 0, -up * K, "pp-c pp-thick") + vector(bx, y, 0, -up * K, "pp-c pp-thick");
    const [x1, yy] = [X + along * u * k, y - h * k];
    return s + (h * k > 3 ? line(bx, yy, x1, yy, "pp-b pp-dots") : "") + dot(bx, yy, 6, "pp-b pp-full") + dot(x1, yy, 6, "pp-a pp-full") + text(352, 18, `after ${u.toFixed(1)} s`, "end", "pp-small pp-on");
  },
  says(v) {
    const { up, along } = launch(v);
    if (up < 1e-9) return "Thrown level from the ground, it has no upward velocity and lands at once.";
    if (along < 1e-9) return "Thrown straight up, all of the launch velocity counts.";
    return `Only the upward part of the velocity counts for the time: ${say(up, "m/s")}. The sideways part, ${say(along, "m/s")}, decides where it lands.`;
  },
  guesses: [
    { ask: "Throw twice as fast, but at 30° instead of straight up. Which throw lasts longer?", from: { v_0: 15, theta_0: 90, g: 9.8 }, to: { v_0: 30, theta_0: 30, g: 9.8 }, tell: "They last equally long. The upward part is 15 m/s both times, because the sine of 30° is a half. The second ball lands 80 m away, and that costs no extra time." },
    { ask: "At the same speed, lower the angle from 90° to a third of it, 30°. How much shorter is the flight?", from: { v_0: 20, theta_0: 90, g: 9.8 }, to: { v_0: 20, theta_0: 30, g: 9.8 }, tell: "Half as long, not a third. The time grows in step with the sine of the angle, and the sine of 30° is a half." },
  ],
};

// ---------- falling below the line of aim ----------
/** Height of the line of aim at the distance x, and how far the ball has fallen below it. */
export const aimed = ({ v_0, theta_0, g, x }: Values, at = x): { line: number; drop: number } => ({ line: at * Math.tan(theta_0 * DEG), drop: (g * at * at) / (2 * (v_0 * Math.cos(theta_0 * DEG)) ** 2) });
const aiming: Live = {
  id: "line-of-aim", entries: ["projectile-trajectory"], title: "Aim at a target", w: 360, h: 240, moves: true, keeps: true,
  caption: "A ball is thrown from a ledge. The dashed line is the line of aim: the way it would go without gravity. The brown ring is the target, on that line. The blue curve is the real path, without air. The green arrow shows how far it has fallen below the line at the distance you choose. One scale for all lengths. Played three times slower than real.",
  controls: [
    { s: "x", name: "distance", unit: "m", min: 0, max: 40, step: 0.5, start: 25 },
    { s: "theta_0", name: "angle of aim (negative: downwards)", unit: "deg", min: -20, max: 45, step: 1, start: 20 },
    { s: "v_0", name: "launch speed", unit: "m/s", min: 10, max: 40, step: 0.5, start: 20 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 25, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]], more: true },
  ],
  still: 2,
  finds: { "projectile-trajectory": (v) => { const { line: a, drop } = aimed(v); return a - drop; } },
  draw(v, t, kept) {
    const X = 30, Y = 142, k = 7.4, y = (m: number): number => Y - m * k, way = (q: Values, cls: string): string => curve(X, X + 42 * k, (px) => { const o = aimed(q, (px - X) / k); return y(o.line - o.drop); }, cls);
    const { line: up, drop } = aimed(v), px = X + v.x * k, a = v.theta_0 * DEG, end = aimed(v, 44), T = 42 / (v.v_0 * Math.cos(a)), u = Math.min((t / 3) % (T + 0.3), T), bx = v.v_0 * Math.cos(a) * u, b = aimed(v, bx);
    let s = (kept ? way(kept, "pp-thin pp-kept") : "") + line(X, Y, X + 44 * k, y(end.line), "pp-thin pp-dash") + way(v, "pp-a");
    s += line(px, 0, px, 212, "pp-thin pp-dots") + (drop * k > 3 ? arrow(px, y(up), px, y(up - drop), "pp-c pp-thick", Math.min(9, drop * k * 0.6)) : "") + dot(px, y(up), 8, "pp-b") + dot(px, y(up), 2.5, "pp-b pp-full");
    s += dot(X + bx * k, y(b.line - b.drop), 6, "pp-a pp-full");
    s = clip("aim", 0, 0, 360, 212, s) + area([[0, Y + 7], [X + 4, Y + 7], [X + 4, 212], [0, 212]], "pp-block");
    const ly = y(up - drop / 2) + 5, right = px < 260;
    if (drop > 0.2) s += text(right ? px + 9 : px - 9, Math.min(200, Math.max(18, ly)), say(drop, "m"), right ? "start" : "end", "pp-on");
    return s + line(X, 212, X + 40 * k, 212, "pp-line") + ruler(X, 212, k, [0, 10, 20, 30, 40], "m");
  },
  says(v) {
    const { line: up, drop } = aimed(v), out = up - drop > 19 || up - drop < -9.4 ? " This is outside the drawing." : up > 18.5 ? " The target is above the drawing." : "";
    if (v.x < 1e-9) return "At the start it has not fallen at all below the line of aim.";
    return `The line of aim is ${Math.abs(up) < 1e-9 ? "at the height of the throw" : `${say(Math.abs(up), "m")} ${up > 0 ? "above" : "below"} the height of the throw`} here, and gravity has pulled the ball ${say(drop, "m")} below that line.${out}`;
  },
  guesses: [
    { ask: "Look twice as far away. How much further has the ball fallen below the line of aim?", from: { x: 15, theta_0: 20, v_0: 20, g: 9.8 }, to: { x: 30, theta_0: 20, v_0: 20, g: 9.8 }, tell: "Four times as far: 12.5 m instead of 3.1 m. It takes twice the time to get there, and the fall grows with the square of the time." },
    { ask: "Aim level at the target. Does throwing twice as fast make the ball hit it?", from: { x: 30, theta_0: 0, v_0: 20, g: 9.8 }, to: { x: 30, theta_0: 0, v_0: 40, g: 9.8 }, tell: "No, but it passes much closer: 2.8 m below instead of 11 m, a quarter. However fast you throw, gravity has some time to pull, so you must aim above the target." },
    { ask: "Aim 30° upwards instead of level. Does the ball fall less below its line of aim?", from: { x: 30, theta_0: 0, v_0: 25, g: 9.8 }, to: { x: 30, theta_0: 30, v_0: 25, g: 9.8 }, tell: "No, a third more. It moves more slowly along the ground, so it needs longer to cover the same distance, and falls for longer." },
  ],
};

// ---------- a bend ----------
/** Acceleration towards the centre, in m/s². */
export const inward = ({ v, r }: Values): number => (v * v) / r;
export const holdForce = (v: Values): number => v.m * inward(v);
const BEND = { x: 92, y: 224, k: 1.6 };
function bendView(v: Values, t: number, reach: number, name: string, kept?: Values): string {
  const { x: X, y: Y, k } = BEND, R = v.r * k, spot = (r: number, d: number, off = 0): P => { const u = d / r; return [X + (r - off) * k * Math.sin(u), Y - r * k + (r - off) * k * Math.cos(u)]; };
  const round = TAU * v.r, side = (off: number, cls: string, q = v.r): string => path(range(0, Math.min(1, 420 / (TAU * q)), 120).map((u) => spot(q, u * TAU * q, off)), cls);
  // the car starts at the lowest point; it is shown until it leaves the drawing or for 7 seconds
  let T = 7; for (let q = 0; q < 7; q += 0.1) { const [a, b] = spot(v.r, v.v * q); if (a > 345 || b < 12) { T = q; break; } }
  const d = v.v * (t % T), u = d / v.r, [cx, cy] = spot(v.r, d), dir: P = [Math.cos(u), -Math.sin(u)], out: P = [Math.sin(u), Math.cos(u)], c = (p: number, q: number): P => [cx + dir[0] * p + out[0] * q, cy + dir[1] * p + out[1] * q];
  let s = (kept ? side(0, "pp-thin pp-kept", kept.r) : "") + side(-4, "pp-line") + side(4, "pp-line") + line(X, Y, 352, Y, "pp-b pp-dash");
  if (R < 212) s += dot(X, Y - R, 3, "pp-line pp-full") + line(cx, cy, X, Y - R, "pp-thin pp-dots");
  s += dot(Math.min(X + Math.min(d, round) * k, 400), Y, 5, "pp-b") + area([c(-7, -3.6), c(7, -3.6), c(7, 3.6), c(-7, 3.6)], "pp-block");
  s += vector(cx, cy, -out[0] * reach, -out[1] * reach, "pp-a pp-thick", name, 16);
  if (reach < 3) s += dot(cx, cy, 3, "pp-a pp-full") + text(cx - out[0] * 20, cy - out[1] * 20 + 5, name, "middle", "pp-on"); // too short for an arrow
  return clip("bend", 0, 0, 360, 240, s) + line(262, 22, 262 + 50 * k, 22, "pp-line") + line(262, 18, 262, 26, "pp-line") + line(262 + 50 * k, 18, 262 + 50 * k, 26, "pp-line") + text(262 + 25 * k, 40, "50 m", "middle", "pp-small pp-on");
}
const bendSliders = [
  { s: "v", name: "speed", unit: "m/s", min: 5, max: 25, step: 0.5, start: 20 },
  { s: "r", name: "radius of the bend", unit: "m", min: 50, max: 500, step: 5, start: 80 },
];
const seen = "Seen from above: a car goes round a bend at a steady speed. The dashed line and the open circle show where it would be if it went straight on.";
const turnA: Live = {
  id: "bend-acceleration", entries: ["centripetal-acceleration"], title: "Drive round the bend", w: 360, h: 240, moves: true, keeps: true, beyond: ["centripetal-acceleration"],
  caption: `${seen} The arrow is its acceleration, on a scale that stays the same. Played at true speed; the car is drawn too large.`,
  controls: bendSliders, still: 2.2,
  finds: { "centripetal-acceleration": inward },
  draw: (v, t, kept) => bendView(v, t, inward(v) * 6, sym("a", "c"), kept),
  says: (v) => `The speed does not change, but the direction turns by ${say((v.v / v.r) / DEG, "deg")} in every second. The acceleration is ${pc(inward(v) / G, 2)} of that of free fall on Earth.`,
  guesses: [
    { ask: "Take the same bend twice as fast. How much more acceleration does it need?", from: { v: 10, r: 80 }, to: { v: 20, r: 80 }, tell: "Four times as much. At twice the speed there is twice as much velocity to turn, and it has to turn twice as quickly." },
    { ask: "Take a bend with twice the radius at the same speed. What happens to the acceleration?", from: { v: 20, r: 80 }, to: { v: 20, r: 160 }, tell: "It halves. The direction changes half as quickly, so less acceleration is needed." },
    { ask: "Twice the speed on twice the radius. Is the acceleration the same again?", from: { v: 10, r: 80 }, to: { v: 20, r: 160 }, tell: "No, it doubles. The speed counts twice, because it is squared, and the radius only once. The car goes round in the same time as before." },
  ],
};
const turnF: Live = {
  id: "bend-force", entries: ["centripetal-force"], title: "What keeps the car on the bend?", w: 360, h: 240, moves: true, keeps: true,
  caption: `${seen} The arrow is the net force on the car, on a scale that stays the same. Played at true speed; the car is drawn too large.`,
  controls: [...bendSliders, { s: "m", name: "mass of the car", unit: "kg", min: 500, max: 1500, step: 10, start: 1200 }], still: 2.2,
  finds: { "centripetal-force": holdForce },
  draw: (v, t, kept) => bendView(v, t, (holdForce(v) / 1000) * 4, sym("F", "c"), kept),
  says: (v) => `This is ${pc(inward(v) / G, 2)} of the car's weight on Earth. On a level road, friction between the tyres and the road has to supply it. Without it the car would go straight on.`,
  guesses: [
    { ask: "Slow down to half the speed. How much less force is needed?", from: { v: 20, r: 80, m: 1200 }, to: { v: 10, r: 80, m: 1200 }, tell: "A quarter is enough: 1500 N instead of 6000 N. The speed is squared." },
    { ask: "The next bend has half the radius. Must you halve your speed to need no more force?", from: { v: 20, r: 160, m: 1200 }, to: { v: 14, r: 80, m: 1200 }, tell: "No, 14 m/s is slow enough. Half the radius doubles the force, but the speed counts squared, so it only has to fall by a factor of about 1.4." },
    { ask: "Load the car to twice its mass. What changes?", from: { v: 20, r: 80, m: 700 }, to: { v: 20, r: 80, m: 1400 }, tell: "It needs twice the force. Its weight has doubled too, so the force is still the same share of the weight." },
  ],
};

// ---------- a roundabout ----------
/** Speed along the circle, in m/s. */
export const rim = ({ r, T }: Values): number => (TAU * r) / T;
const ride: Live = {
  id: "roundabout", entries: ["circular-motion-speed"], title: "Choose your place on the roundabout", w: 360, h: 240, moves: true, beyond: ["circular-motion-speed"],
  caption: "A turning roundabout seen from above. The blue rider sits at the distance you choose, and the brown one always sits 1 m from the middle. The thick arcs show how far each one has come in the last second. The arrows are their velocities, on one scale. Played at true speed.",
  controls: [
    { s: "r", name: "distance from the middle", unit: "m", min: 0, max: 4, step: 0.1, start: 3 },
    { s: "T", name: "time for one turn", unit: "s", min: 2, max: 12, step: 0.1, start: 6 },
  ],
  still: 0.9,
  finds: { "circular-motion-speed": rim },
  draw(v, t) {
    const [cx, cy, k] = [180, 120, 21], a = (TAU * t) / v.T, at = (r: number, u: number): P => [cx + r * k * Math.cos(u), cy - r * k * Math.sin(u)];
    let s = dot(cx, cy, 4.3 * k, "pp-glass") + dot(cx, cy, 4.3 * k, "pp-line");
    for (let i = 0; i < 6; i++) s += line(cx, cy, ...at(4.3, a + (i * TAU) / 6), "pp-thin");
    s += dot(cx, cy, 4, "pp-line pp-full");
    for (const [r, cls] of [[1, "pp-b"], [v.r, "pp-a"]] as const) {
      const [x, y] = at(r, a), w = rim({ r, T: v.T });
      s += dot(cx, cy, r * k, "pp-thin pp-dots") + arc(cx, cy, r * k, a - TAU / v.T, a, `${cls} pp-thick`) + vector(x, y, -Math.sin(a) * w * 6, -Math.cos(a) * w * 6, cls) + dot(x, y, 6.5, `${cls} pp-full`);
    }
    return s + line(262, 218, 262 + 4 * k, 218, "pp-line") + ruler(262, 218, k, [0, 4], "m").replace(/y="237"/g, 'y="235"');
  },
  says(v) {
    if (v.r < 1e-9) return "In the very middle the rider turns round but goes nowhere.";
    return `One turn is ${say(TAU * v.r, "m")} long at this distance. The brown rider goes round in the same time, at ${say(rim({ r: 1, T: v.T }), "m/s")}.`;
  },
  guesses: [
    { ask: "Move twice as far out, with the roundabout turning as before. What happens to your speed?", from: { r: 1.5, T: 6 }, to: { r: 3, T: 6 }, tell: "It doubles. The circle is twice as long, but a turn still takes the same time." },
    { ask: "Move to the very middle. How fast do you go?", from: { r: 3, T: 6 }, to: { r: 0, T: 6 }, tell: "Not at all. You turn round on the spot, once in 6 seconds, but you cover no distance." },
    { ask: "One turn takes twice as long. Where must you sit to go as fast as before?", from: { r: 2, T: 5 }, to: { r: 4, T: 10 }, tell: "Twice as far out. Twice the way in twice the time is the same speed." },
  ],
};

// ---------- a banked curve ----------
/** The ideal angle in degrees. */
export const bankAngle = (v: Values): number => Math.atan2(inward(v), v.g) / DEG;
const bank: Live = {
  id: "banked-road", entries: ["banked-curve-angle"], title: "Tilt the road", w: 360, h: 240, unit: "deg", moves: false, keeps: true,
  caption: "A car seen from behind on a bend to the left, without friction, on a road tilted at the ideal angle. Brown: its weight. Blue: the push of the road, at right angles to the surface. Green: the two parts of that push. All forces are for the same car, on one scale.",
  controls: [
    { s: "v", name: "speed", unit: "m/s", min: 5, max: 30, step: 0.5, start: 20 },
    { s: "r", name: "radius of the bend", unit: "m", min: 50, max: 400, step: 5, start: 100 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 12, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]], more: true },
  ],
  finds: { "banked-curve-angle": bankAngle },
  draw(v, _t, kept) {
    const cx = 190, cy = 136, th = bankAngle(v) * DEG, L = 100, K = 7.5, road = (q: number, cls: string): string => line(cx - L * Math.cos(q), cy + L * Math.sin(q), cx + L * Math.cos(q), cy - L * Math.sin(q), cls);
    const u: P = [Math.cos(th), -Math.sin(th)], out: P = [-Math.sin(th), -Math.cos(th)], c = (p: number, q: number): P => [cx + u[0] * p + out[0] * q, cy + u[1] * p + out[1] * q], [x, y] = c(0, 18);
    let s = (kept ? road(bankAngle(kept) * DEG, "pp-thin pp-kept") : "") + line(cx - L * Math.cos(th), cy + L * Math.sin(th), 352, cy + L * Math.sin(th), "pp-thin") + road(th, "pp-ground");
    s += area([c(-20, 4), c(20, 4), c(20, 16), c(14, 28), c(-14, 28), c(-20, 16)], "pp-block") + area([c(-19, 0), c(-12, 0), c(-12, 6), c(-19, 6)], "pp-block") + area([c(19, 0), c(12, 0), c(12, 6), c(19, 6)], "pp-block");
    const w = v.g * K, f = inward(v) * K, foot = cy + L * Math.sin(th), low = y + Math.max(w - 4, Math.min(18 / Math.cos(th), 20 / Math.sin(th)) + 16);
    // mg stands beside the tip of its arrow, below the car and clear of both lines
    const my = low > foot - 4 && low < foot + 14 ? (foot < 218 ? foot + 14 : foot - 5) : low, mx = Math.max(x + 9, cx - (my - 13 - cy) / Math.tan(th) + 6);
    s += vector(x, y, 0, w, "pp-b pp-thick") + text(mx, my, `${sym("m")}${sym("g")}`, "start", "pp-on") + line(x, y, x, y - w, "pp-c pp-dash") + line(x, y - w, x - f, y - w, "pp-c") + vector(x, y, -f, -w, "pp-a pp-thick", sym("N"), 14) + dot(x, y, 3, "pp-line pp-full");
    return s + text(8, 20, "← centre of the bend", "start", "pp-small pp-on") + text(352, 20, `${say(bankAngle(v), "deg")}`, "end", "pp-on");
  },
  says: (v) => `The sideways part of the push is ${pc(inward(v) / v.g, 2)} of the weight, as much as this bend needs. Without friction, a slower car would slide down the slope and a faster one up it.`,
  guesses: [
    { ask: "Build the bend for twice the speed. Does the slope have to be twice as steep?", from: { v: 12, r: 100, g: 9.8 }, to: { v: 24, r: 100, g: 9.8 }, tell: "More than that: 30° instead of 8°. The sideways push has to be four times as large, while the upright part stays the same." },
    { ask: "Make the bend twice as wide. What angle does it need now?", from: { v: 20, r: 100, g: 9.8 }, to: { v: 20, r: 200, g: 9.8 }, tell: "About half the angle, 12° instead of 22°. The car turns more gently, so the road has to push it sideways only half as hard." },
    { ask: "Take the same bend on the Moon. Is a flatter road enough?", from: { v: 20, r: 100, g: 9.8 }, to: { v: 20, r: 100, g: 1.62 }, tell: "No, it needs a much steeper one, 68°. Turning the car takes as much sideways force as on Earth, but the push that only has to hold it up is about six times smaller." },
  ],
};

// ---------- a push on a trolley ----------
export const gained = ({ F_net, m }: Values): number => F_net / m;
const pushing: Live = {
  id: "push-trolley", entries: ["newton-second-law-constant-mass"], title: "Push the trolley", w: 360, h: 196, moves: true, keeps: true,
  caption: "A trolley starts from rest on a level track without friction. The brown arrow is the net force, on a scale that stays the same. The marks show where the middle of the trolley is after each second; a dotted trolley shows the values you kept. Trolleys are drawn as cubes of one material. Played at true speed.",
  controls: [
    { s: "F_net", name: "net force", unit: "N", min: 0, max: 100, step: 1, start: 50 },
    { s: "m", name: "mass", unit: "kg", min: 10, max: 50, step: 1, start: 25 },
  ],
  still: 3,
  finds: { "newton-second-law-constant-mass": gained },
  draw(v, t, kept) {
    const X = 36, k = 10, y = 116, a = gained(v), at = (q: Values, u: number): number => X + (gained(q) * u * u * k) / 2, size = (m: number): number => 12 * Math.cbrt(m);
    const T = a > 0 ? Math.min(5, Math.sqrt((2 * 31) / a)) : 5, u = t % (T + 0.6) > T ? T : t % (T + 0.6), x = at(v, u), w = size(v.m);
    let s = line(0, y, 360, y, "pp-ground"), last = -99;
    for (let i = 0; i <= T + 1e-9; i++) { const q = at(v, i); s += line(q, y + 3, q, y + 14, "pp-a"); if (q - last > 13) { s += text(q, y + 28, String(i), "middle", "pp-small"); last = q; } }
    if (kept) { const q = size(kept.m), kx = at(kept, u); s += `<g>${box(kx - q / 2, y - q - 6, q, q, "pp-kept")}</g>`; for (let i = 0; i <= 5; i++) if (at(kept, i) < 352) s += line(at(kept, i), y - 10, at(kept, i), y, "pp-kept"); }
    s += cart(x, y, w, w) + vector(x, y - w / 2 - 6, v.F_net * 1.2, 0, "pp-b pp-thick");
    s = clip("push", 0, 0, 360, 150, s);
    return s + (v.F_net > 0 ? text(8, 18, `net force ${say(v.F_net, "N")}`, "start", "pp-small") : text(8, 18, "no net force", "start", "pp-small")) + line(X, 166, X + 300, 166, "pp-line") + ruler(X, 166, k, [0, 5, 10, 15, 20, 25, 30], "m");
  },
  says(v) {
    const a = gained(v);
    if (a < 1e-9) return "Without a net force, a trolley at rest stays at rest.";
    return `Its velocity grows by ${say(a, "m/s")} in every second, for as long as the force lasts. From rest, it covers ${say(a * 4.5, "m")} in the first three seconds.`;
  },
  guesses: [
    { ask: "Double the force and double the mass. What happens to the acceleration?", from: { F_net: 40, m: 20 }, to: { F_net: 80, m: 40 }, tell: "It stays the same. Twice the mass needs twice the force to gain speed equally fast." },
    { ask: "Load the trolley to twice its mass and push as before. How far does it get in the same time?", from: { F_net: 50, m: 20 }, to: { F_net: 50, m: 40 }, tell: "Half as far. It has half the acceleration, and from rest the distance grows in step with the acceleration." },
  ],
};

// ---------- weighing ----------
export const heavy = ({ m, g }: Values): number => m * g;
const weighing: Live = {
  id: "two-scales", entries: ["weight", "tension-hanging-mass", "normal-force-level-surface"], title: "Weigh it in two ways", w: 360, h: 240, moves: false, keeps: true,
  caption: "The same object twice, at rest: hanging from a spring balance on a light rope, and standing on level scales. Brown: its weight. Blue: the force that holds it, the tension T of the rope or the normal force N of the scales. The arrows are drawn beside the object, all on one scale, and the spring stretches in step with the pull.",
  controls: [
    { s: "m", name: "mass", unit: "kg", min: 1, max: 20, step: 0.5, start: 10 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 12, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]] },
  ],
  finds: { weight: heavy, "tension-hanging-mass": heavy, "normal-force-level-surface": heavy },
  draw(v, _t, kept) {
    const F = heavy(v), k = 0.32, w = 14 * Math.cbrt(v.m), x1 = 92, x2 = 262, y0 = 12, low = (q: Values): number => y0 + 34 + heavy(q) * 0.28, y1 = low(v) + 12, floor = 156;
    let s = line(x1 - 40, y0, x1 + 40, y0, "pp-ground") + `<g transform="translate(${x1} ${y0}) rotate(90)">${coil(0, low(v) - y0, 0, 9, 8)}</g>` + line(x1, low(v), x1, y1, "pp-line") + box(x1 - w / 2, y1, w, w);
    if (kept) s += line(x1 - 22, low(kept), x1 + 22, low(kept), "pp-kept");
    s += box(x2 - w / 2, floor - w, w, w) + line(x2 - 44, floor, x2 + 44, floor, "pp-ground") + box(x2 - 36, floor + 2, 72, 28) + line(x2 - 48, floor + 31, x2 + 48, floor + 31, "pp-line") + text(x2, floor + 21, say(F, "N"));
    const both = (x: number, off: number, mid: number, name: string): string => vector(x + off, mid, 0, -F * k, "pp-a pp-thick") + vector(x - off, mid, 0, F * k, "pp-b pp-thick") + (F * k < 3 ? dot(x + off, mid, 3, "pp-a pp-full") + dot(x - off, mid, 3, "pp-b pp-full") : "") + text(x + off + 8, mid + 2, sym(name), "start", "pp-on") + text(x - off - 8, mid + 6, sym("w"), "end", "pp-on");
    return s + both(x1, 38, y1 + w / 2, "T") + both(x2, 60, floor - w / 2, "N") + text(x1 + 18, 36, say(F, "N"), "start") + text(x2, 230, `mass ${say(v.m, "kg")}`, "middle", "pp-small pp-on");
  },
  says: (v) => `Both read the same: at rest, the object is held up exactly as strongly as it is pulled down. Its mass is ${say(v.m, "kg")} wherever it is, but its weight depends on the place.`,
  guesses: [
    { ask: "Take the object to the Moon. What do the scales show, and what happens to the mass?", from: { m: 10, g: 9.8 }, to: { m: 10, g: 1.62 }, tell: "They show about a sixth: 16.2 N instead of 98 N. The mass is still 10 kg. There is as much matter in it, but the Moon pulls on it less." },
    { ask: "Load up with six times the mass on the Moon. Is that heavier than one load on Earth?", from: { m: 3, g: 9.8 }, to: { m: 18, g: 1.62 }, tell: "No, it weighs about the same: 29 N. Getting it moving is another matter, because that depends on the mass, which is six times as large." },
  ],
};

// ---------- a slope ----------
/** The parts of the weight into the slope and along it, in newtons. */
export const onSlope = ({ m, g, theta }: Values): [number, number] => [theta === 90 ? 0 : m * g * Math.cos(theta * DEG), m * g * Math.sin(theta * DEG)];
const SL = { x: 118, y: 158, L: 142, b: 90 };
const slope: Live = {
  id: "tilt-block", entries: ["normal-force-incline"], title: "Tilt the slope", w: 360, h: 240, moves: false, keeps: true,
  caption: "A block on a slope. Brown: its weight. Green, dashed: the two parts of the weight, one straight into the slope and one along it. Blue: the normal force N, the push of the slope. One scale for all. Friction, if there is any, acts along the slope and is not drawn.",
  controls: [
    { s: "theta", name: "angle of the slope", unit: "deg", min: 0, max: 90, step: 1, start: 30 },
    { s: "m", name: "mass", unit: "kg", min: 1, max: 10, step: 0.5, start: 8 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 12, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]], more: true },
  ],
  finds: { "normal-force-incline": (v) => onSlope(v)[0] },
  draw(v, _t, kept) {
    const { x: X, y: Y, L, b } = SL, th = v.theta * DEG, u: P = [Math.cos(th), -Math.sin(th)], out: P = [-Math.sin(th), -Math.cos(th)], K = 0.62, h = 6 + 5 * Math.cbrt(v.m);
    const c = (p: number, q: number): P => [X + u[0] * p + out[0] * q, Y + u[1] * p + out[1] * q], [x, y] = c(b, h), [into, along] = onSlope(v), w = v.m * v.g * K;
    // mg stands beside the tip of its arrow, below the block and clear of the slope, the level line and the dashed arrow; N stands above the block
    const low = Math.min(197, y + Math.max(w - 4, h / Math.max(Math.cos(th), Math.sin(th)) + 16)), under = Math.tan(th) * (x + 9 - X), fits = low <= Y - 4 ? low - 13 > Y - under : low >= Y + 14, my = v.theta > 80 || fits ? low : Y + 14;
    const mx = Math.max(x + 9, x + w * Math.cos(th) * Math.sin(th) + 8, my < Y && v.theta > 1 ? X + (Y - my + 13) / Math.tan(th) + 5 : 0), nx = Math.max(into * K + 13, h + 12);
    const below = v.theta >= 8 && v.theta <= 50 && w > 25, tip = y + w + 15, ty = tip <= Y - 4 ? tip : Math.max(Y + 15, tip); // under its own arrow where there is room
    let s = line(X, Y, X + L + 14, Y, "pp-thin");
    if (kept) { const q = kept.theta * DEG; s += line(X, Y, X + L * Math.cos(q), Y - L * Math.sin(q), "pp-kept"); }
    s += line(X, Y, ...c(L, 0), "pp-ground") + (v.theta > 3 ? arc(X, Y, 34, 0, th, "pp-line") : "") + area([c(b - h, 0), c(b + h, 0), c(b + h, 2 * h), c(b - h, 2 * h)], "pp-block");
    s += vector(x, y, -out[0] * into * K, -out[1] * into * K, "pp-c pp-dash") + vector(x, y, -u[0] * along * K, -u[1] * along * K, "pp-c pp-dash");
    s += vector(x, y, 0, w, "pp-b pp-thick") + text(below ? x : v.theta > 80 ? x - 9 : mx, below ? ty : my, `${sym("m")}${sym("g")}`, below ? "middle" : v.theta > 80 ? "end" : "start", "pp-on") + vector(x, y, out[0] * into * K, out[1] * into * K, "pp-a pp-thick") + (into > 0 ? text(x + out[0] * nx, y + out[1] * nx + 5, sym("N"), "middle", "pp-on") : "") + dot(x, y, 3, "pp-line pp-full");
    return s + text(352, 20, `${say(v.theta, "deg")}`, "end") + text(352, 214, `into the slope ${say(into, "N")}`, "end", "pp-small pp-on") + text(352, 232, `along the slope ${say(along, "N")}`, "end", "pp-small pp-on");
  },
  says(v) {
    const [into, along] = onSlope(v);
    if (v.theta < 1e-9) return "On level ground the surface carries the whole weight.";
    if (into === 0) return "The wall is upright and carries none of the weight, so it does not push at all.";
    return `The slope carries only the part of the weight that presses into it, ${pc(into / (v.m * v.g))} of the weight. The part along the slope, ${say(along, "N")}, pulls the block down the slope.`;
  },
  handle: { at: (v) => [SL.x + SL.L * Math.cos(v.theta * DEG), SL.y - SL.L * Math.sin(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: Math.min(90, Math.max(0, Math.atan2(SL.y - y, x - SL.x) / DEG)) }) },
  guesses: [
    { ask: "Tilt the ground from level to 30°. How much of the push is lost?", from: { theta: 0, m: 8, g: 9.8 }, to: { theta: 30, m: 8, g: 9.8 }, tell: "Only 13%. Yet half of the weight already pulls along the slope. The two parts are at right angles, so their sizes do not add up to the weight." },
    { ask: "At what angle does the slope push with half the weight: 45° or steeper?", from: { theta: 45, m: 8, g: 9.8 }, to: { theta: 60, m: 8, g: 9.8 }, tell: "Steeper: at 60°. At 45° the push is still 71% of the weight. The cosine falls slowly at first and faster later." },
  ],
};

// ---------- pushing off ----------
/** Velocity of skater 2 after two skaters at rest push each other away. */
export const recoil = (v: Values): number => (v.m_1 * (v.v_1_i - v.v_1_f)) / v.m_2 + v.v_2_i;
const skaters: Live = {
  id: "push-off", entries: ["momentum-conservation"], title: "Push off from each other", w: 360, h: 240, moves: true, beyond: ["momentum-conservation"],
  caption: "Two skaters stand still on ice without friction and push each other away. Above: their motion, at true speed and to scale. Below: the velocity and the momentum of each after the push, each kind on its own scale. Right is positive. The drawing is only for a start at rest; the calculator also takes other velocities.",
  controls: [
    { s: "m_1", name: "mass of skater 1", unit: "kg", min: 40, max: 100, step: 1, start: 80 },
    { s: "m_2", name: "mass of skater 2", unit: "kg", min: 40, max: 100, step: 1, start: 50 },
    { s: "v_1_f", name: "velocity of skater 1 after", unit: "m/s", min: -3, max: 0, step: 0.1, start: -1.5 },
    { s: "v_1_i", name: "velocity of skater 1 before", unit: "m/s", min: 0, max: 0, step: 1, start: 0, more: true },
    { s: "v_2_i", name: "velocity of skater 2 before", unit: "m/s", min: 0, max: 0, step: 1, start: 0, more: true },
  ],
  still: 1.6,
  finds: { "momentum-conservation": recoil },
  draw(v, t) {
    const mid = 180, y = 78, k = 22, b = recoil(v), a = v.v_1_f, T = Math.min(4, 140 / (k * Math.max(-a, b, 0.1))), u = Math.max(0, Math.min((t % (T + 1.2)) - 0.6, T)), x1 = mid - 16 + a * u * k, x2 = mid + 16 + b * u * k;
    const one = (x: number, m: number, side: number, cls: string, name: string): string => { const h = 0.62 * Math.cbrt(m / 60), q = h * 56; return dot(x, y - q - 12, 7, `${cls} pp-full`) + line(x, y - q - 5, x, y - q * 0.42, `${cls} pp-thick`) + line(x, y - q * 0.42, x - 6, y, cls) + line(x, y - q * 0.42, x + 6, y, cls) + line(x, y - q * 0.85, x + side * (u > 0 ? 11 : 16), y - q * 0.85, cls) + text(x - side * 18, y - 8, name, "middle", "pp-on"); };
    let s = line(0, y, 360, y, "pp-ground") + one(x1, v.m_1, 1, "pp-a", "1") + one(x2, v.m_2, -1, "pp-b", "2") + line(mid, 92, mid, 232, "pp-thin");
    const row = (yy: number, p: number, q: number, K: number, name: string, unit: string): string => text(8, yy - 22, name, "start", "pp-small") + (Math.abs(p * K) < 3 ? dot(mid, yy, 4, "pp-line pp-full") : arrow(mid, yy, mid + p * K, yy, "pp-a pp-thick", Math.min(10, Math.abs(p * K) * 0.6)) + arrow(mid, yy, mid + q * K, yy, "pp-b pp-thick", Math.min(10, Math.abs(q * K) * 0.6))) + text(mid - 8, yy + 19, say(p, unit), "end", "pp-small pp-on") + text(mid + 8, yy + 19, say(q, unit), "start", "pp-small pp-on");
    s += row(128, a, b, 20, "velocity after the push", "m/s") + row(200, v.m_1 * a, v.m_2 * b, 0.5, "momentum after the push", "kg*m/s");
    return s;
  },
  says(v) {
    if (Math.abs(v.v_1_f) < 1e-9) return "Nobody has pushed yet, and both stand still.";
    const q = Math.max(v.m_1, v.m_2) / Math.min(v.m_1, v.m_2);
    return q < 1 + 1e-9 ? "With equal masses they part at equal speeds. Their momenta cancel, so the total is still zero." : `The ${v.m_1 > v.m_2 ? "second" : "first"} skater is lighter and leaves ${q < 1.01 ? "a little faster" : `${say(q, "", 3)} times as fast`}. Their momenta cancel, so the total is still zero.`;
  },
  guesses: [
    { ask: "Skater 2 has half the mass of skater 1. Who gets more momentum?", from: { m_1: 80, m_2: 80, v_1_f: -1.5, v_1_i: 0, v_2_i: 0 }, to: { m_1: 80, m_2: 40, v_1_f: -1.5, v_1_i: 0, v_2_i: 0 }, tell: "Neither: 120 kg·m/s each, in opposite directions. The lighter one leaves twice as fast, and that makes up for half the mass." },
    { ask: "They push harder, so that skater 1 leaves twice as fast. What is the total momentum now?", from: { m_1: 80, m_2: 50, v_1_f: -1, v_1_i: 0, v_2_i: 0 }, to: { m_1: 80, m_2: 50, v_1_f: -2, v_1_i: 0, v_2_i: 0 }, tell: "Still zero. Skater 2 also leaves twice as fast, the other way. However hard they push, they cannot give themselves a total momentum." },
  ],
};

// ---------- a plank that balances ----------
export const middle = ({ m_1, m_2, r_1, r_2 }: Values): number => (m_1 * r_1 + m_2 * r_2) / (m_1 + m_2);
const plank: Live = {
  id: "balance-plank", entries: ["center-of-mass"], title: "Find the point of balance", w: 360, h: 188, moves: false, keeps: true,
  caption: "Two objects on a light plank, whose own mass is left out. The wedge stands under their centre of mass, where the plank balances. Each object counts as a point at its middle. They are drawn as cubes of one material, so eight times the mass looks twice as wide.",
  controls: [
    { s: "m_1", name: "mass of object 1", unit: "kg", min: 5, max: 80, step: 1, start: 45 },
    { s: "m_2", name: "mass of object 2", unit: "kg", min: 5, max: 80, step: 1, start: 15 },
    { s: "r_1", name: "place of object 1", unit: "m", min: 0, max: 1.7, step: 0.1, start: 0 },
    { s: "r_2", name: "place of object 2", unit: "m", min: 2.3, max: 4, step: 0.1, start: 4 },
  ],
  finds: { "center-of-mass": middle },
  draw(v, _t, kept) {
    const X = 36, k = 72, y = 66, c = middle(v), at = (r: number): number => X + r * k, wedge = (r: number, cls: string): string => area([[at(r), y + 5], [at(r) - 11, y + 27], [at(r) + 11, y + 27]], cls), size = (m: number): number => 11 * Math.cbrt(m);
    const thing = (r: number, m: number, name: string): string => { const w = size(m); return box(at(r) - w / 2, y - w, w, w) + text(at(r), y - w / 2 + 5, name); };
    let s = line(0, y + 28, 360, y + 28, "pp-ground") + (kept ? wedge(middle(kept), "pp-kept") : "") + wedge(c, "pp-b pp-full") + box(at(0) - 26, y, 4 * k + 52, 5) + thing(v.r_1, v.m_1, "1") + thing(v.r_2, v.m_2, "2");
    const d = (a: number, b: number, off: number): string => line(at(a), y + 52, at(b), y + 52, off < 0 ? "pp-a pp-thick" : "pp-c pp-thick") + line(at(a), y + 46, at(a), y + 58, "pp-line") + line(at(b), y + 46, at(b), y + 58, "pp-line") + text(off < 0 ? Math.max(24, at((a + b) / 2)) : Math.min(336, at((a + b) / 2)), y + 73, say(Math.abs(b - a), "m"), "middle", "pp-small pp-on");
    s += d(v.r_1, c, -1) + d(c, v.r_2, 1);
    return s + line(X, 160, X + 4 * k, 160, "pp-line") + ruler(X, 160, k, [0, 1, 2, 3, 4], "m");
  },
  says(v) {
    const c = middle(v);
    return `Mass times distance from this point is the same on both sides: ${say(v.m_1 * (c - v.r_1), "", 3)} kg·m. ` + (Math.abs(v.m_1 - v.m_2) < 1e-9 ? "Equal masses balance halfway between them." : `The point lies nearer to object ${v.m_1 > v.m_2 ? 1 : 2}, which has more mass.`);
  },
  guesses: [
    { ask: "Object 1 gets three times the mass of object 2. Does the point move a third of the way along?", from: { m_1: 20, m_2: 20, r_1: 0, r_2: 4 }, to: { m_1: 60, m_2: 20, r_1: 0, r_2: 4 }, tell: "No, it is a quarter of the way along, at 1 m. Object 1 has three quarters of the whole mass, so object 2 is three times as far away: 3 m." },
    { ask: "Double both masses. Where does the plank balance now?", from: { m_1: 10, m_2: 30, r_1: 0, r_2: 4 }, to: { m_1: 20, m_2: 60, r_1: 0, r_2: 4 }, tell: "At the same point. Only the ratio of the masses matters." },
    { ask: "Bring the lighter object 1 m closer. How far does the point move?", from: { m_1: 60, m_2: 20, r_1: 0, r_2: 4 }, to: { m_1: 60, m_2: 20, r_1: 0, r_2: 3 }, tell: "Only 25 cm. That object is a quarter of the whole mass, so the point moves a quarter as far." },
  ],
};

// ---------- a rocket ----------
/** Gain of speed in km/s once the mass has fallen to m (tonnes). */
export const boost = ({ u, m_0, m }: Values, left = m): number => u * Math.log(m_0 / left);
const rocket: Live = {
  id: "burn-fuel", entries: ["rocket-equation"], title: "Burn the fuel", w: 360, h: 240, unit: "km/s", moves: true,
  caption: "A rocket in deep space, with no force from outside. Upper bar: its mass; the dashed part is fuel that has been burned. Lower bar: the speed it has gained. The green marks show each point where the mass halves. Each bar has a fixed scale. The burn is squeezed into five seconds.",
  controls: [
    { s: "m_0", name: "mass at the start, with fuel", unit: "t", min: 20, max: 100, step: 1, start: 80 },
    { s: "m", name: "mass after the burn", unit: "t", min: 2, max: 20, step: 0.5, start: 10 },
    { s: "u", name: "speed of the exhaust", unit: "km/s", min: 2, max: 4.5, step: 0.1, start: 3 },
  ],
  still: 5,
  finds: { "rocket-equation": (v) => boost(v) },
  draw(v, t) {
    const X = 14, part = Math.min(1, (t % 6.5) / 5), now = v.m_0 - (v.m_0 - v.m) * part, K = 3.2, S = 18, y1 = 112, y2 = 184, c = 30, burn = part < 1 && v.m_0 - v.m > 0.01;
    // the rocket, not to scale; its tank empties
    const share = v.m_0 > v.m ? (now - v.m) / v.m_0 : 0;
    let s = box(122, c - 14, 130, 28, "pp-glass") + box(122, c - 14, 130, 28, "pp-frame") + box(122, c - 14, 130 * share, 28, "pp-dense") + area([[252, c - 14], [272, c - 12], [294, c], [272, c + 12], [252, c + 14]], "pp-block") + area([[122, c - 7], [108, c - 13], [108, c + 13], [122, c + 7]], "pp-block");
    if (burn) s += arrow(102, c, 102 - v.u * 14, c, "pp-b pp-thick") + text(8, c - 16, "exhaust", "start", "pp-small");
    s += text(X, y1 - 26, `mass: ${say(now, "t")}`, "start", "pp-small") + box(X, y1 - 16, now * K, 16, "pp-area") + box(X, y1 - 16, now * K, 16, "pp-frame") + (v.m_0 - now > 0.3 ? path([[X + now * K, y1 - 16], [X + v.m_0 * K, y1 - 16], [X + v.m_0 * K, y1], [X + now * K, y1]], "pp-thin pp-dash") : "");
    const got = boost(v, now);
    s += text(X, y2 - 26, `speed gained: ${say(got, "km/s")}`, "start", "pp-small") + box(X, y2 - 16, got * S, 16, "pp-b pp-full");
    for (let i = 1; v.m_0 / 2 ** i >= v.m - 1e-9; i++) { const a = X + (v.m_0 / 2 ** i) * K, b = X + i * Math.LN2 * v.u * S; s += line(a, y1 - 20, a, y1 + 4, "pp-c pp-thick") + line(b, y2 - 20, b, y2 + 4, "pp-c pp-thick"); }
    return s + line(X, y2 + 14, X + 18 * S, y2 + 14, "pp-line") + ruler(X, y2 + 14, S, [0, 5, 10, 15], "km/s");
  },
  says(v) {
    const h = Math.log2(v.m_0 / v.m);
    if (h < 1e-9) return "There is no fuel to burn, so no speed is gained.";
    return `${pc((v.m_0 - v.m) / v.m_0)} of the starting mass is burned as fuel. ` + (h < 1 - 1e-9 ? "The mass does not even halve during the burn." : `Every time the mass halves, the rocket gains another ${say(v.u * Math.LN2, "km/s")}.`);
  },
  guesses: [
    { ask: "Start with twice the mass, all of it extra fuel. Do you gain twice the speed?", from: { m_0: 40, m: 10, u: 3 }, to: { m_0: 80, m: 10, u: 3 }, tell: "No, only half as much again: 6.2 km/s instead of 4.2 km/s. The extra 40 t is burned first, while the rocket is heaviest, and adds only 2.1 km/s." },
    { ask: "Can the rocket get faster than its own exhaust?", from: { m_0: 20, m: 10, u: 3 }, to: { m_0: 80, m: 10, u: 3 }, tell: "Yes, here it gains about twice the speed of the exhaust. Each bit of gas pushes the rocket forward as it leaves, however fast the rocket already moves." },
    { ask: "Double the speed of the exhaust instead. What does that give?", from: { m_0: 80, m: 10, u: 2 }, to: { m_0: 80, m: 10, u: 4 }, tell: "Twice the gain in speed, with no extra fuel. A faster exhaust helps in step, and more fuel helps less and less." },
  ],
};

// ---------- a spring ----------
/** Stretch in centimetres: force on the block in newtons, and energy in joules. */
export const pullBack = ({ k, x }: Values): number => (-k * x) / 100;
export const stored = ({ k, x }: Values): number => (k * (x / 100) ** 2) / 2;
const SP = { x0: 190, k: 5 };
const springSliders = [
  { s: "x", name: "stretch (negative: squeeze)", unit: "cm", min: -20, max: 20, step: 0.5, start: 10 },
  { s: "k", name: "stiffness of the spring", unit: "N/m", min: 50, max: 1000, step: 10, start: 400 },
];
const springHandle = { at: (v: Values): P => [SP.x0 + v.x * SP.k, 52], drag: (x: number, _y: number, v: Values): Values => ({ ...v, x: (x - SP.x0) / SP.k }) };
const bench = (v: Values): string => { const x = SP.x0 + v.x * SP.k; return line(20, 14, 20, 82, "pp-ground") + line(20, 72, 356, 72, "pp-ground") + coil(20, x - 20, 52, 11, 9) + box(x - 20, 33, 40, 38) + line(SP.x0, 72, SP.x0, 84, "pp-line") + text(SP.x0, 98, "relaxed", "middle", "pp-small"); };
const hooke: Live = {
  id: "spring-pull", entries: ["hookes-law"], title: "Stretch it and squeeze it", w: 360, h: 236, moves: false, keeps: true,
  caption: "A block on a spring. The place of its middle is to scale. The brown arrow is the force of the spring on the block. Below: this force at other places. All forces are on one scale. Stretching to the right counts as positive. The spring is assumed never to be stretched too far.",
  controls: springSliders,
  finds: { "hookes-law": pullBack },
  draw(v, _t, kept) {
    const { x0, k } = SP, K = 0.48, F = pullBack(v), x = x0 + v.x * k;
    let s = bench(v) + (Math.abs(F * K) < 3 ? "" : arrow(x, 20, x + F * K, 20, "pp-b pp-thick", Math.min(9, Math.abs(F * K) * 0.6))) + line(x0, 106, x0, 208, "pp-thin pp-dots");
    if (kept) { const q = x0 + kept.x * k, f = pullBack(kept) * K; s += (Math.abs(f) < 3 ? "" : arrow(q, 28, q + f, 28, "pp-thin pp-kept", Math.min(8, Math.abs(f) * 0.6))); }
    [20, 15, 10, 5].forEach((d, i) => { for (const q of [d, -d]) { const y = 114 + i * 18 + (q < 0 ? 9 : 0), f = pullBack({ ...v, x: q }) * K; s += dot(x0 + q * k, y, 2.5, "pp-line pp-full") + vector(x0 + q * k, y, f, 0, "pp-b"); } });
    return s + line(x0 - 20 * k, 208, x0 + 20 * k, 208, "pp-line") + ruler(x0, 208, k, [-20, -10, 0, 10, 20], "cm");
  },
  says(v) {
    const F = pullBack(v);
    if (Math.abs(v.x) < 1e-9) return "At its relaxed length the spring does not pull or push.";
    return `The spring ${v.x > 0 ? "pulls" : "pushes"} with ${say(Math.abs(F), "N")}, back towards its relaxed length. That is why the formula has a minus sign: the force is ${v.x > 0 ? "negative here because the stretch is positive" : "positive here because the stretch is negative"}.`;
  },
  handle: springHandle,
  guesses: [
    { ask: "Squeeze the spring as far as it was stretched. What changes?", from: { x: 12, k: 400 }, to: { x: -12, k: 400 }, tell: "Only the direction. The force is 48 N both times, and it always points back to the relaxed place." },
    { ask: "Take a spring that is twice as stiff and stretch it half as far. Is the force the same?", from: { x: 16, k: 400 }, to: { x: 8, k: 800 }, tell: "Yes, 64 N both times. A stiff spring gives a strong force over a short way, a soft one needs a long way." },
  ],
};
const springEnergy: Live = {
  id: "spring-store", entries: ["elastic-potential-energy"], title: "Load the spring", w: 360, h: 240, moves: false, keeps: true,
  caption: "A block on a spring, held in place. Below: the force that you need at every place on the way, on one scale. The shaded area is the energy stored in the spring. It is counted from the relaxed length, so the constant is zero.",
  controls: [...springSliders, { s: "const", name: "energy of the relaxed spring", unit: "J", min: 0, max: 0, step: 1, start: 0, more: true }],
  finds: { "elastic-potential-energy": stored },
  draw(v, _t, kept) {
    const { x0, k } = SP, K = 0.5, y = 212, at = (q: number): number => x0 + q * k, up = (q: Values, x = q.x): number => y - (Math.abs(x) * q.k * K) / 100;
    let s = bench(v) + line(at(-20), up(v, 20), x0, y, "pp-b") + line(x0, y, at(20), up(v, 20), "pp-b") + area([[x0, y], [at(v.x), y], [at(v.x), up(v)]], "pp-area-b") + line(at(v.x), y, at(v.x), up(v), "pp-b pp-thick");
    if (kept) s += path([[x0, y], [at(kept.x), up(kept)], [at(kept.x), y]], "pp-kept");
    s += line(at(-20), y, at(20), y, "pp-line") + ruler(x0, y, k, [-20, -10, 0, 10, 20], "cm");
    return s + text(8, 124, "force needed", "start", "pp-small pp-on") + text(352, 124, `${say((v.k * Math.abs(v.x)) / 100, "N")}`, "end", "pp-small pp-on");
  },
  says(v) {
    if (Math.abs(v.x) < 1e-9) return "At its relaxed length the spring stores nothing.";
    return `The first half of the ${v.x > 0 ? "stretch" : "squeeze"} takes only a quarter of this energy, ${say(stored(v) / 4, "J")}. The second half takes the rest, because the spring already resists.`;
  },
  handle: springHandle,
  guesses: [
    { ask: "Stretch it twice as far. How much more energy does it store?", from: { x: 10, k: 400, const: 0 }, to: { x: 20, k: 400, const: 0 }, tell: "Four times as much: 8 J instead of 2 J. The triangle is twice as wide and also twice as high." },
    { ask: "Squeeze it as far as it was stretched. Is the energy negative now?", from: { x: 15, k: 400, const: 0 }, to: { x: -15, k: 400, const: 0 }, tell: "No, it is the same: 4.5 J. The stretch is squared, so its sign does not matter. You have to push all the way, and that costs energy too." },
    { ask: "A spring twice as stiff, pulled with the same final force. Does it store more?", from: { x: 16, k: 400, const: 0 }, to: { x: 8, k: 800, const: 0 }, tell: "No, only half: 2.6 J instead of 5.1 J. It moves half as far for the same force, so the triangle is as high but half as wide." },
  ],
};

// ---------- friction ----------
export const grip = ({ mu_s, N }: Values): number => mu_s * N;
const FAST_PULL = 50; // newtons added each second
const crate: Live = {
  id: "grip-limit", entries: ["static-friction-maximum"], title: "Pull until it slips", w: 360, h: 226, moves: true, keeps: true,
  caption: "A crate on a level floor, so the normal force N is as large as its weight. Press Play: the pull (brown) grows by 50 N in every second, and friction (green) answers it until the crate slips. The bar below shows the pull; the green mark is the largest friction the floor can give. Arrows and bar have fixed scales. The friction after slipping is not drawn. The rule is an approximate one, found by experiment.",
  controls: [
    { s: "mu_s", name: "coefficient of static friction", unit: "", min: 0.05, max: 1, step: 0.01, start: 0.5, marks: [["Shoes on ice", 0.1], ["Wood on wood", 0.5], ["Rubber on dry concrete", 1]] },
    { s: "N", name: "normal force", unit: "N", min: 20, max: 300, step: 1, start: 200 },
  ],
  still: 1.4,
  finds: { "static-friction-maximum": grip },
  draw(v, t, kept) {
    const max = grip(v), Ts = max / FAST_PULL, u = t % (Ts + 1.1), pull = Math.min(u, Ts) * FAST_PULL, slip = Math.max(0, u - Ts), y = 104, w = 26 + v.N * 0.09, x = 176 + 26 * slip * slip, K = 0.36, X = 30, B = 1;
    let s = line(0, y, 360, y, "pp-ground") + box(x - w / 2, y - w, w, w) + vector(x + w / 2, y - w / 2, pull * K, 0, "pp-b pp-thick") + (pull * K < 3 ? "" : text(x + w / 2 + 7, y - w / 2 - 8, "pull", "start", "pp-small pp-on"));
    s += (slip > 0 ? text(x - w / 2 - 8, y - 8, "it slips", "end", "pp-small pp-on") : vector(x - w / 2, y - 13, -pull * K, 0, "pp-c pp-thick") + (pull * K < 3 ? "" : text(x - w / 2 - 7, y - 21, "friction", "end", "pp-small pp-on"))) + text(x, y - w - 14, `weight ${say(v.N, "N")}`, "middle", "pp-small pp-on");
    s += text(X, 142, `pull ${say(pull, "N", 2)}`, "start", "pp-small") + box(X, 150, 300 * B, 18, "pp-frame") + box(X, 150, Math.max(0, pull * B), 18, "pp-b pp-full") + line(X + max * B, 144, X + max * B, 174, "pp-c pp-thick");
    if (kept) s += line(X + grip(kept) * B, 140, X + grip(kept) * B, 178, "pp-kept");
    return s + ruler(X, 176, B, [0, 100, 200, 300], "N") + text(Math.min(302, Math.max(58, X + max * B)), 214, `slips at ${say(max, "N")}`, "middle", "pp-small");
  },
  says: (v) => `Pull with less than ${say(grip(v), "N")} and it stays: friction is then exactly as large as the pull. This limit is ${pc(v.mu_s)} of the weight. In this rule, the size of the surface that touches the floor does not count.`,
  guesses: [
    { ask: "Double the weight on the crate. How much harder must you pull to move it?", from: { mu_s: 0.5, N: 120 }, to: { mu_s: 0.5, N: 240 }, tell: "Twice as hard: 120 N instead of 60 N. The harder the surfaces are pressed together, the better they grip." },
    { ask: "Another crate is 2.5 times as heavy, but its floor grips 2.5 times less. Is it harder to move?", from: { mu_s: 0.5, N: 100 }, to: { mu_s: 0.2, N: 250 }, tell: "No, both slip at 50 N. Only the product of the two numbers counts." },
  ],
};
/** Newtons; and the way in metres until a crate that starts at SHOVE m/s on a level floor stops. */
export const rub = ({ mu_k, N }: Values): number => mu_k * N;
const SHOVE = 3;
export const slideOf = (v: Values): number => (SHOVE * SHOVE) / (2 * v.mu_k * G);
const slide: Live = {
  id: "slide-to-stop", entries: ["kinetic-friction"], title: "Let it slide", w: 360, h: 196, moves: true, keeps: true,
  caption: "A crate is given a shove, so that it starts at 3 m/s, and slides until friction stops it. The floor is level, so the normal force N is as large as the weight. The green arrow is the friction, on a fixed scale; the blue one is the velocity, and the blue mark shows where the crate stops. Earth's gravity, no air drag. The way it slides is to scale. The rule for friction is an approximate one, found by experiment. Played at half of true speed.",
  controls: [
    { s: "mu_k", name: "coefficient of kinetic friction", unit: "", min: 0.05, max: 1, step: 0.01, start: 0.2, marks: [["Shoes on ice", 0.05], ["Wood on wood", 0.3], ["Rubber on dry concrete", 0.7]] },
    { s: "N", name: "normal force", unit: "N", min: 20, max: 300, step: 1, start: 200 },
  ],
  still: 1.2,
  finds: { "kinetic-friction": rub },
  draw(v, t, kept) {
    const X = 28, k = 30, y = 116, a = v.mu_k * G, T = SHOVE / a, u = Math.min((t / 2) % (T + 0.7), T), d = SHOVE * u - (a * u * u) / 2, end = slideOf(v), w = 24 + v.N * 0.085, f = rub(v) * 0.9, x = X + d * k, on = u < T;
    let s = line(0, y, 360, y, "pp-ground") + line(X, y - 6, X, y + 8, "pp-line") + line(X + end * k, y - 6, X + end * k, y + 12, "pp-a pp-thick") + box(x - w / 2, y - w, w, w);
    if (kept) s += line(X + slideOf(kept) * k, y - 60, X + slideOf(kept) * k, y + 12, "pp-kept");
    s += line(X, 34, X, 40, "pp-line") + text(8, 16, `friction while it slides: ${say(rub(v), "N")}`, "start", "pp-small") + (f > 3 ? arrow(X + f, 34, X, 34, "pp-c pp-thick", Math.min(9, f * 0.6)) : "");
    s += on ? vector(x, y - w - 10, (SHOVE - a * u) * 16, 0, "pp-a") : text(Math.max(x, 32), y - w - 8, "stopped", "middle", "pp-small pp-on");
    return s + line(X, 156, X + 10 * k, 156, "pp-line") + ruler(X, 156, k, [0, 2, 4, 6, 8, 10], "m");
  },
  says: (v) => `Started at 3 m/s, it stops after ${say(slideOf(v), "m")}. That distance would be the same for any weight: a heavier crate has more friction, but also more mass to stop.`,
  guesses: [
    { ask: "Three times the load in the crate. Does it stop sooner?", from: { mu_k: 0.2, N: 80 }, to: { mu_k: 0.2, N: 240 }, tell: "No, at the same place. The friction is three times as large, but there is three times as much mass to stop." },
    { ask: "From rubber on concrete to shoes on ice. How much further does it slide?", from: { mu_k: 0.7, N: 200 }, to: { mu_k: 0.05, N: 200 }, tell: "Fourteen times as far, because the coefficient is fourteen times smaller. The slide grows from 0.66 m to 9.2 m." },
  ],
};

// ---------- drag ----------
export const dragOf = ({ C, rho, A, v }: Values): number => (C * rho * A * v * v) / 2;
const DT = 0.1; // seconds of air drawn in front
const wind: Live = {
  id: "air-in-front", entries: ["drag-force"], title: "Push the air aside", w: 360, h: 214, moves: false, keeps: true,
  caption: "Something moves to the right through still air. The blue column is all the air that lies in its way during the next tenth of a second, with its height and length to scale (for a square front). The brown arrow is the drag, on a fixed scale. The shape of the moving object is not drawn.",
  controls: [
    { s: "v", name: "speed", unit: "m/s", min: 0, max: 30, step: 0.5, start: 15 },
    { s: "A", name: "area that faces the air", unit: "m^2", min: 0.1, max: 1, step: 0.01, start: 0.7 },
    { s: "C", name: "drag coefficient (the shape)", unit: "", min: 0.05, max: 1, step: 0.01, start: 0.9, marks: [["Car", 0.28], ["Sphere", 0.45], ["Bicycle", 0.9]] },
    { s: "rho", name: "density of the air", unit: "kg/m^3", min: 0.5, max: 1.5, step: 0.01, start: 1.29, marks: [["Air at 0 °C", 1.29]], more: true },
  ],
  finds: { "drag-force": dragOf },
  draw(v, _t, kept) {
    const X = 164, y = 86, k = 60, h = Math.sqrt(v.A) * k, L = v.v * DT * k, F = dragOf(v), K = 0.2;
    let s = box(X, y - h / 2, L, h, "pp-dense").replace('class="pp-dense"', `class="pp-dense" fill-opacity="${(v.rho * 0.35).toFixed(3)}"`) + box(X - 14, y - h / 2, 14, h) + line(X, 150, X + 3 * k, 150, "pp-line") + ruler(X, 150, k, [0, 1, 2, 3], "m");
    if (kept) { const q = Math.sqrt(kept.A) * k; s += box(X, y - q / 2, kept.v * DT * k, q, "pp-kept") + line(X - 14 - dragOf(kept) * K, y + 12, X - 14, y + 12, "pp-kept"); }
    s += vector(X - 14, y, -F * K, 0, "pp-b pp-thick") + (L > 20 ? arrow(X, 24, X + L, 24, "pp-a", 9) : "") + text(X, 14, v.v > 0 ? "way in a tenth of a second" : "at rest", "start", "pp-small");
    return s + text(8, 14, `drag ${say(F, "N")}`, "start", "pp-on") + text(8, 204, `air in the way: ${say(v.rho * v.A * v.v * DT, "kg")}`, "start", "pp-small");
  },
  says(v) {
    if (v.v < 1e-9) return "At rest there is no drag.";
    return `In each second, ${say(v.rho * v.A * v.v, "kg")} of air lie in its way. Going faster, it meets more air and also hits it harder, which is why the speed counts twice.`;
  },
  guesses: [
    { ask: "Go twice as fast. How much larger is the drag?", from: { v: 12, A: 0.7, C: 0.9, rho: 1.29 }, to: { v: 24, A: 0.7, C: 0.9, rho: 1.29 }, tell: "Four times as large. There is twice as much air in the way, and each bit of it is hit twice as fast." },
    { ask: "Only a quarter faster, from 20 to 25 m/s. How much does the drag grow?", from: { v: 20, A: 0.5, C: 0.9, rho: 1.29 }, to: { v: 25, A: 0.5, C: 0.9, rho: 1.29 }, tell: "By more than half: 56%. A quarter more speed counts twice, and 1.25 × 1.25 is 1.56." },
    { ask: "Halve the area that faces the air. How much faster can you go with the same drag?", from: { v: 15, A: 0.8, C: 0.9, rho: 1.29 }, to: { v: 21.2, A: 0.4, C: 0.9, rho: 1.29 }, tell: "About 40% faster, 21 m/s instead of 15 m/s. The area counts once, but the speed is squared." },
  ],
};
export const steadyFall = ({ m, g, rho, C, A }: Values): number => Math.sqrt((2 * m * g) / (rho * C * A));
/** Speed after t seconds of falling from rest, with drag that grows with the square of the speed. */
export const fallen = (v: Values, t: number): number => steadyFall(v) * Math.tanh((v.g * t) / steadyFall(v));
const jumper: Live = {
  id: "steady-fall", entries: ["terminal-speed"], title: "Fall until the speed is steady", w: 360, h: 240, moves: true, keeps: true,
  caption: "A skydiver falls from rest. Left: the weight (brown) and the drag (blue), on one scale. Right: the speed against time, always on the same axes; the dashed line is the terminal speed. The upward push that still air gives is left out. Played at three times true speed.",
  controls: [
    { s: "m", name: "mass", unit: "kg", min: 40, max: 120, step: 1, start: 85 },
    { s: "A", name: "area that faces the air", unit: "m^2", min: 0.18, max: 1, step: 0.01, start: 0.7, marks: [["Head first", 0.18], ["Spread out", 0.7]] },
    { s: "C", name: "drag coefficient (the shape)", unit: "", min: 0.7, max: 1.2, step: 0.01, start: 1, marks: [["Feet first", 0.7], ["Horizontal", 1]] },
    { s: "rho", name: "density of the air", unit: "kg/m^3", min: 0.9, max: 1.3, step: 0.01, start: 1.21, more: true },
    { s: "g", name: "gravity", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8, more: true },
  ],
  still: 1.2,
  finds: { "terminal-speed": steadyFall },
  draw(v, t, kept) {
    const X = 158, Y = 206, kx = 6.2, ky = 1.2, u = Math.min((3 * t) % 33, 30), now = fallen(v, u), vT = steadyFall(v), W = v.m * v.g, K = 0.072, D = W * (now / vT) ** 2, x = 58, y = 118;
    const w = 14 + v.A * 40;
    let s = line(x - w / 2, y, x + w / 2, y, "pp-line") + box(x - w / 2, y - 5, w, 10) + vector(x, y + 5, 0, W * K, "pp-b pp-thick", `${sym("m")}${sym("g")}`, 14) + vector(x, y - 5, 0, -D * K, "pp-a pp-thick", sym("F", "D"), 12);
    s += arrow(X, Y, X + 196, Y, "pp-thin", 7) + arrow(X, Y, X, 14, "pp-thin", 7) + text(X + 4, 14, "speed in m/s", "start", "pp-small pp-on");
    for (const q of [50, 100, 150]) s += line(X - 4, Y - q * ky, X, Y - q * ky, "pp-line") + text(X - 7, Y - q * ky + 5, String(q), "end", "pp-small");
    if (kept) s += curve(X, X + 30 * kx, (p) => Y - ky * fallen(kept, (p - X) / kx), "pp-thin pp-kept");
    s += line(X, Y - vT * ky, X + 30 * kx, Y - vT * ky, "pp-c pp-dash") + curve(X, X + 30 * kx, (p) => Y - ky * fallen(v, (p - X) / kx), "pp-a") + dot(X + u * kx, Y - now * ky, 5.5, "pp-a pp-full");
    return s + ruler(X, Y, kx, [0, 10, 20, 30], "s");
  },
  says(v) {
    const vT = steadyFall(v);
    return `The speed grows towards the value at which the drag equals the weight. From rest, it is at half of the final speed after ${say((vT / v.g) * Math.atanh(0.5), "s")}, and at 90% after ${say((vT / v.g) * Math.atanh(0.9), "s")}.`;
  },
  guesses: [
    { ask: "A skydiver of twice the mass, in the same position. Is the final speed twice as high?", from: { m: 50, A: 0.7, C: 1, rho: 1.21, g: 9.8 }, to: { m: 100, A: 0.7, C: 1, rho: 1.21, g: 9.8 }, tell: "No, about 40% higher. The drag has to be twice as large, and since it grows with the square of the speed, 1.41 times the speed is enough." },
    { ask: "Make the area that faces the air four times smaller. Is the fall four times as fast?", from: { m: 85, A: 0.72, C: 1, rho: 1.21, g: 9.8 }, to: { m: 85, A: 0.18, C: 1, rho: 1.21, g: 9.8 }, tell: "No, twice as fast. At twice the speed the drag would be four times as large, and that makes up for the smaller area." },
  ],
};

// ---------- momentum and energy ----------
export const momentumOf = ({ m, v }: Values): number => m * v;
export const energyOf = ({ m, v }: Values): number => (m * v * v) / 2;
const BRAKE = 250; // newtons
/** Seconds and metres that the brake needs. */
export const halted = (v: Values): [number, number] => [momentumOf(v) / BRAKE, energyOf(v) / BRAKE];
const halting: Live = {
  id: "stop-the-sledge", entries: ["momentum", "kinetic-energy"], title: "How hard is it to stop?", w: 360, h: 240, moves: true, keeps: true,
  caption: "A moving sledge is held back by a net force of 250 N, always the same. The force has to act for a time equal to the momentum divided by 250 N, and over a distance equal to the kinetic energy divided by 250 N. Both are to scale. The green arrow is the force and the blue one the velocity. Played at true speed.",
  controls: [
    { s: "m", name: "mass", unit: "kg", min: 20, max: 100, step: 1, start: 80 },
    { s: "v", name: "speed", unit: "m/s", min: 0, max: 10, step: 0.1, start: 5 },
  ],
  still: 0.5,
  finds: { momentum: momentumOf, "kinetic-energy": energyOf },
  draw(v, t, kept) {
    const X = 48, k = 14, y = 84, [T, D] = halted(v), u = Math.min(t % (T + 1), T), a = BRAKE / v.m, x = X + (v.v * u - (a * u * u) / 2) * k, w = 8.5 * Math.cbrt(v.m), on = u < T;
    let s = line(0, y, 360, y, "pp-ground") + box(x - w / 2, y - w - 3, w, w) + line(x - w / 2 - 3, y - 2, x + w / 2 + 3, y - 2, "pp-line") + (on ? vector(x + w / 2, y - w - 14, (v.v - a * u) * 6, 0, "pp-a") + arrow(x - w / 2, y - 16, x - w / 2 - 25, y - 16, "pp-c pp-thick") : "");
    s += line(X, y + 1, X, y + 9, "pp-line") + line(X + D * k, y + 1, X + D * k, y + 9, "pp-b pp-thick");
    const bar = (yy: number, L: number, L0: number | undefined, cls: string, name: string): string => text(8, yy - 5, name, "start", "pp-small") + box(X, yy, L, 13, cls) + (L0 === undefined ? "" : line(X + L0, yy - 4, X + L0, yy + 17, "pp-kept"));
    const K = kept && halted(kept);
    s += bar(118, T * 70, K && K[0] * 70, "pp-a pp-full", `momentum ${say(momentumOf(v), "kg*m/s")}: stopping time`) + ruler(X, 133, 70, [0, 1, 2, 3, 4], "s");
    return s + bar(184, D * k, K && K[1] * k, "pp-b pp-full", `kinetic energy ${say(energyOf(v), "J")}: stopping distance`) + ruler(X, 199, k, [0, 5, 10, 15, 20], "m");
  },
  says(v) {
    const [T, D] = halted(v);
    if (v.v < 1e-9) return "At rest it has neither momentum nor kinetic energy, and nothing has to be stopped.";
    return `The momentum sets how long the force must act: ${say(T, "s")}. The kinetic energy sets how far it must act: ${say(D, "m")}.`;
  },
  guesses: [
    { ask: "Go twice as fast. Does it take twice as long, and twice as far, to stop?", from: { m: 60, v: 4 }, to: { m: 60, v: 8 }, tell: "Twice as long, but four times as far. The momentum doubles with the speed. The kinetic energy has the speed squared, so it is four times as large." },
    { ask: "Now double the mass instead. How do the two change?", from: { m: 40, v: 7 }, to: { m: 80, v: 7 }, tell: "Both double: twice as long and twice as far. In both formulas the mass counts once." },
    { ask: "A light, fast sledge with the same momentum as a heavy, slow one. Which goes further before it stops?", from: { m: 100, v: 4 }, to: { m: 40, v: 10 }, tell: "The light one: 8 m instead of 3.2 m, although both stop after 1.6 s. The same momentum at 2.5 times the speed holds 2.5 times the kinetic energy." },
  ],
};

// ---------- a force at an angle ----------
/** The part of the force along the motion, in newtons. */
export const forward = ({ F, theta }: Values): number => (theta === 90 ? 0 : F * Math.cos(theta * DEG));
export const workOf = (v: Values): number => forward(v) * v.d;
export const powerOf = (v: Values): number => forward(v) * v.v;
function towed(v: Values, way: number, out: number, K: number, marks: number[], unit: string, name: string, kept?: number): string {
  const x = 180, y = 108, f = v.F * 0.85, th = v.theta * DEG, along = forward(v) * 0.85, mid = 180, g = (((-way * 20) % 40) + 40) % 40;
  let s = line(0, 134, 360, 134, "pp-ground");
  for (let q = g; q < 366; q += 40) s += line(q, 135, q - 6, 142, "pp-line");
  s += box(x - 34, y - 12, 68, 32) + path([[x - 40, 126], [x - 34, 131], [x + 36, 131], [x + 44, 124]], "pp-line");
  s += line(x + along, y, x + f * Math.cos(th), y - f * Math.sin(th), "pp-thin pp-dash") + vector(x, y, along, 0, "pp-c pp-thick") + vector(x, y, f * Math.cos(th), -f * Math.sin(th), "pp-b pp-thick", sym("F"), 13) + dot(x, y, 3, "pp-line pp-full");
  s += arrow(292, 20, 346, 20, "pp-a") + text(284, 25, "motion", "end", "pp-small");
  s += text(8, 172, `${name} ${say(out, unit)}`, "start", "pp-small") + (out < 0 ? box(mid + out * K, 178, -out * K, 16, "pp-c pp-full") : box(mid, 178, out * K, 16, "pp-b pp-full")) + line(mid, 174, mid, 200, "pp-line") + (kept === undefined ? "" : line(mid + kept * K, 172, mid + kept * K, 200, "pp-kept"));
  return s + line(mid + marks[0] * K, 202, mid + marks.at(-1)! * K, 202, "pp-line") + ruler(mid, 202, K, marks, unit);
}
const angled = "The brown arrow is one force on a sledge that moves to the right; the green one is its part along the motion. Other forces on the sledge are not drawn. The view travels with the sledge; the marks on the ground are 2 m apart.";
const angleSays = (v: Values, does: string): string => {
  const c = Math.cos(v.theta * DEG);
  if (v.F < 1e-9) return "Without a force, nothing is done.";
  if (forward(v) === 0) return `The force points straight up, across the motion, so it ${does === "work" ? "does no work" : "gives no power"}, however strong it is.`;
  if (Math.abs(c) > 1 - 1e-12) return c > 0 ? "The whole force points along the motion, so all of it counts." : `The whole force points against the motion. It takes energy from the sledge, so the ${does} is negative.`;
  return c > 0 ? `The part of the force along the motion is ${pc(c)} of its size. Only this part counts.` : `The force has a part against the motion, ${pc(-c)} of its size. It takes energy from the sledge, so the ${does} is negative.`;
};
const pullSliders = [
  { s: "theta", name: "angle between force and motion", unit: "deg", min: 0, max: 180, step: 1, start: 35 },
  { s: "F", name: "force", unit: "N", min: 0, max: 100, step: 1, start: 75 },
];
const tow: Live = {
  id: "pull-at-an-angle", entries: ["work-constant-force"], title: "Turn the rope", w: 360, h: 226, moves: true, keeps: true,
  caption: `${angled} Below: the work that this force does over the whole distance, on a fixed scale. Play moves the sledge by this distance, at 2 m/s.`,
  controls: [...pullSliders, { s: "d", name: "distance moved", unit: "m", min: 0, max: 30, step: 0.5, start: 25 }], still: 0,
  finds: { "work-constant-force": workOf },
  draw: (v, t, kept) => towed(v, Math.min((2 * t) % (v.d + 2), v.d), workOf(v), 0.048, [-3000, -1500, 0, 1500, 3000], "J", "work", kept && workOf(kept)),
  says: (v) => (v.d < 1e-9 ? "It has not moved, so no work is done, however strong the force." : angleSays(v, "work")),
  guesses: [
    { ask: "Pull at 60° instead of straight ahead. How much of the work is left?", from: { theta: 0, F: 80, d: 25 }, to: { theta: 60, F: 80, d: 25 }, tell: "Half. At 60° the part of the force along the motion is half as large as the force: the cosine of 60° is a half." },
    { ask: "Pull straight up as the sledge slides along. How much work does your force do?", from: { theta: 60, F: 100, d: 25 }, to: { theta: 90, F: 100, d: 25 }, tell: "None. The sledge does not move in the direction of the force at all. Your arms may get tired, but this force gives the sledge no energy." },
    { ask: "Hold it back with the same force. What is the work now?", from: { theta: 0, F: 50, d: 20 }, to: { theta: 180, F: 50, d: 20 }, tell: "Just as large, but negative: −1000 J. The force now takes energy out of the motion instead of putting it in." },
  ],
};
const engine: Live = {
  id: "power-at-an-angle", entries: ["power-force-velocity"], title: "Pull it faster", w: 360, h: 226, moves: true, keeps: true,
  caption: `${angled} Below: the power of this force, on a fixed scale. Top left: the energy it has given so far. Play runs for ten seconds, at true speed.`,
  controls: [...pullSliders, { s: "v", name: "speed", unit: "m/s", min: 0, max: 5, step: 0.1, start: 2 }], still: 5,
  finds: { "power-force-velocity": powerOf },
  draw(v, t, kept) {
    const u = Math.min(t % 11, 10);
    return towed(v, v.v * u, powerOf(v), 0.29, [-500, -250, 0, 250, 500], "W", "power", kept && powerOf(kept)) + text(8, 20, `after ${u.toFixed(1)} s:`, "start", "pp-small") + text(8, 40, say(powerOf(v) * u, "J"), "start");
  },
  says: (v) => (v.v < 1e-9 ? "It does not move, so the force gives it no power, however strong it is." : angleSays(v, "power")),
  guesses: [
    { ask: "Pull just as hard, but twice as fast. What happens to the power?", from: { theta: 0, F: 80, v: 2 }, to: { theta: 0, F: 80, v: 4 }, tell: "It doubles. Each metre takes as much work as before, but now twice as many metres go by in every second." },
    { ask: "Raise the rope to 45°. Do you lose half of the power?", from: { theta: 0, F: 80, v: 3 }, to: { theta: 45, F: 80, v: 3 }, tell: "No, only 29%. The part of the force along the motion is still 71% of the whole." },
  ],
};

// ---------- a hill ----------
/** Kinetic energy left at the later place, or NaN if it is out of reach. */
export const arrives = ({ K_i, U_i, U_f }: Values): number => { const K = K_i + U_i - U_f; return K < -1e-9 ? NaN : Math.max(0, K); };
const HI = { a: 30, b: 118, c: 216, d: 262, y: 200, k: 1.1 }; // start, bottom and top of the track; drawing units for each joule
const PXM = HI.k * G; // a ball of 1 kg: drawing units for each metre
export const ground = (v: Values, x: number): number => { const q = Math.min(1, (x - HI.b) / (HI.c - HI.b)); return x < HI.b ? v.U_i * ((HI.b - x) / (HI.b - HI.a)) ** 2 : v.U_f * q * q * (3 - 2 * q); };
/** Where the ball can go, and when it is there: places x with their times in seconds. */
export function journey(v: Values): { xs: number[]; ts: number[]; back: boolean } {
  const E = v.K_i + v.U_i, xs = [HI.a], ts = [0], dx = 0.5;
  if (E < 1e-6) return { xs, ts, back: false };
  for (let x: number = HI.a; x < HI.d; x += dx) {
    if (ground(v, x + dx) > E + 1e-9 && x > HI.a) return { xs, ts, back: true };
    const K = E - ground(v, x + dx / 2), ds = Math.hypot(dx, (ground(v, x + dx) - ground(v, x)) * HI.k) / PXM;
    xs.push(x + dx); ts.push(ts.at(-1)! + ds / Math.max(0.3, Math.sqrt(2 * Math.max(0, K))));
  }
  return { xs, ts, back: false };
}
const hill: Live = {
  id: "over-the-hill", entries: ["mechanical-energy-conservation"], title: "Will it get over the hill?", w: 360, h: 238, moves: true, beyond: ["mechanical-energy-conservation"],
  caption: "A 1 kg object slides without friction or air from the left end to the flat top on the right. Potential energy is counted from the lowest point, so on Earth the height shows it: 1 m for each 9.8 J. The dashed line is the height at which all of its energy would be potential. The column shows how the energy is shared now. Played at true speed.",
  controls: [
    { s: "U_i", name: "potential energy at the start (height)", unit: "J", min: 0, max: 100, step: 1, start: 60 },
    { s: "K_i", name: "kinetic energy at the start (a push)", unit: "J", min: 0, max: 50, step: 1, start: 10 },
    { s: "U_f", name: "potential energy at the top on the right", unit: "J", min: 0, max: 100, step: 1, start: 40 },
  ],
  still: 0.9,
  finds: { "mechanical-energy-conservation": arrives },
  draw(v, t) {
    const E = v.K_i + v.U_i, { a, d, y, k } = HI, { xs, ts, back } = journey(v), T = ts.at(-1)!, up = (x: number): number => y - ground(v, x) * k;
    let u = t % ((back ? 2 : 1) * T + 0.8); if (back && u > T) u = Math.max(0, 2 * T - u); u = Math.min(u, T);
    const i = Math.max(0, ts.findIndex((q) => q >= u)), j = Math.max(0, i - 1), part = i === j ? 0 : (u - ts[j]) / (ts[i] - ts[j]), x = xs[j] + (xs[i] - xs[j]) * part, U = Math.min(E, ground(v, x)), top = y - E * k;
    const pts = range(a, d, 116).map((q): P => [q, up(q)]);
    let s = area([[a, y + 8], ...pts, [d, y + 8]], "pp-glass") + path(pts, "pp-ground") + line(8, y + 8, 276, y + 8, "pp-line");
    s += line(8, top, 342, top, "pp-c pp-dash") + dot(x, up(x) - 7, 6.5, "pp-a pp-full");
    const X = 296, w = 32;
    s += box(X, y - U * k, w, U * k, "pp-area-b") + box(X, top, w, (E - U) * k, "pp-area") + box(X, top, w, E * k, "pp-frame") + line(X, y - U * k, X + w, y - U * k, "pp-line");
    if (U * k > 16) s += text(X + w / 2, y - (U * k) / 2 + 5, sym("U"));
    if ((E - U) * k > 16) s += text(X + w / 2, top + ((E - U) * k) / 2 + 5, sym("K"));
    return s + text(X + w / 2, top - 8, say(E, "J"), "middle", "pp-small pp-on") + text(a, y + 26, "start", "middle", "pp-small") + text((HI.c + d) / 2, y + 26, "top", "middle", "pp-small");
  },
  says(v) {
    const E = v.K_i + v.U_i, K = arrives(v);
    if (E < 1e-6) return "It has no energy at all here, so it stays where it is.";
    if (Number.isNaN(K)) return `It cannot get there. It has ${say(E, "J")} in all and would need ${say(v.U_f, "J")}, so it turns back at a height of ${say(E / G, "m")}.`;
    return K < 1e-9 ? "It has exactly enough energy for the top, with nothing left to move on." : `At the top it still has ${say(K, "J")} to move with, a speed of ${say(Math.sqrt(2 * K), "m/s")}. The shape of the track in between makes no difference to this, as long as no part of it rises above the dashed line.`;
  },
  guesses: [
    { ask: "It starts from rest, a little lower than the top on the right. Can the dip give it enough speed to get up?", from: { U_i: 60, K_i: 0, U_f: 30 }, to: { U_i: 60, K_i: 0, U_f: 70 }, tell: "No. The speed that it gains on the way down is used up when it is back at its starting height. It turns round there." },
    { ask: "The top is as high as the start. How much of the push at the start is left up there?", from: { U_i: 50, K_i: 20, U_f: 0 }, to: { U_i: 50, K_i: 20, U_f: 50 }, tell: "All of it, 20 J. What it gained on the way down it gives back on the way up. Without friction nothing is lost." },
  ],
};

// ---------- height and energy ----------
const PIT = 2; // metres below the floor
export const highEnergy = (v: Values, y = v.y): number => v.m * v.g * y + v.const;
export const landing = ({ g, y }: Values): number => Math.sqrt(2 * g * (y + PIT));
const shelf: Live = {
  id: "drop-a-box", entries: ["potential-energy-near-earth"], title: "Lift it, then let it drop", w: 360, h: 240, moves: true, beyond: ["potential-energy-near-earth"],
  caption: "A box is let go at the height you choose, and falls to the bottom of a pit 2 m below the floor, without air. Heights are counted from the floor. The bar on the right is its potential energy now, on a fixed scale; the dashed line marks its value at the start. Played at half of true speed.",
  controls: [
    { s: "y", name: "height above the floor", unit: "m", min: -2, max: 4, step: 0.1, start: 3 },
    { s: "m", name: "mass", unit: "kg", min: 1, max: 10, step: 0.5, start: 5 },
    { s: "const", name: "energy that you give to the floor level", unit: "J", min: -100, max: 100, step: 5, start: 0 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 12, step: 0.1, start: 9.8, marks: [["Moon", 1.62], ["Earth", 9.8]], more: true },
  ],
  still: 0,
  finds: { "potential-energy-near-earth": (v) => highEnergy(v) },
  draw(v, t) {
    const Y = 156, k = 30, at = (h: number): number => Y - h * k, fall = Math.sqrt((2 * (v.y + PIT)) / v.g), u = Math.min(Math.max(0, (t % (2 * fall + 2)) - 0.5) / 2, fall), h = v.y - (v.g * u * u) / 2, w = 13 * Math.cbrt(v.m), x = 128;
    let s = line(44, Y, 84, Y, "pp-ground") + path([[84, Y], [84, at(-PIT)], [172, at(-PIT)], [172, Y]], "pp-ground") + line(172, Y, 214, Y, "pp-ground") + line(44, at(-2), 44, at(4), "pp-line");
    for (let q = -2; q <= 4; q++) s += line(39, at(q), 44, at(q), "pp-line") + text(34, at(q) + 5, `${q < 0 ? "−" : ""}${Math.abs(q)}${q === 4 ? " m" : ""}`, "end", "pp-small");
    s += line(x - 38, at(v.y), x + 38, at(v.y), "pp-thin pp-dash") + box(x - w / 2, at(h) - w, w, w);
    if (u >= fall && fall > 0) s += text(x, at(-PIT) + 18, `lands at ${say(landing(v), "m/s")}`, "middle", "pp-small");
    const X = 262, zero = 146, K = 0.19, E = highEnergy(v, h), E0 = highEnergy(v);
    s += (E >= 0 ? box(X, zero - E * K, 34, E * K, "pp-a pp-full") : box(X, zero, 34, -E * K, "pp-b pp-full")) + line(X - 14, zero, X + 48, zero, "pp-line") + text(X - 18, zero + 5, "0 J", "end", "pp-small") + line(X - 8, zero - E0 * K, X + 42, zero - E0 * K, "pp-c pp-dash");
    return s + text(X + 46, zero - E0 * K + 5, say(E0, "J"), "start", "pp-small pp-on");
  },
  says(v) {
    if (v.y < 1e-9 - PIT) return "It already lies at the bottom of the pit and cannot fall any further.";
    return `Falling to the bottom, it gives up ${say(v.m * v.g * (v.y + PIT), "J")} and lands at ${say(landing(v), "m/s")}. Neither the mass nor the energy you give to the floor level changes this speed.`;
  },
  guesses: [
    { ask: "Double the mass. The potential energy doubles, but does the box land faster?", from: { y: 3, m: 4, const: 0, g: 9.8 }, to: { y: 3, m: 8, const: 0, g: 9.8 }, tell: "No, at the same speed, 9.9 m/s. It has twice the energy to give, but also twice the mass to set moving." },
    { ask: "Say that the floor level counts as 100 J instead of 0 J. Does the box land harder?", from: { y: 3, m: 5, const: 0, g: 9.8 }, to: { y: 3, m: 5, const: 100, g: 9.8 }, tell: "No. The energy is 100 J higher at every place, so the difference between top and bottom is the same: 245 J. Only differences do anything." },
    { ask: "Lower the box below the floor. Can its potential energy be less than nothing?", from: { y: 1, m: 8, const: 0, g: 9.8 }, to: { y: -1, m: 8, const: 0, g: 9.8 }, tell: "Yes, −78 J. That only means less than at the floor, where you chose to count from. It could still fall and give up energy." },
  ],
};

// ---------- a ball and a bat ----------
export const kick = ({ m, v_i, v_f }: Values): number => m * (v_f - v_i);
const bat: Live = {
  id: "stop-or-return", entries: ["impulse-momentum-theorem"], title: "Stop it or send it back", w: 360, h: 232, moves: true,
  caption: "A ball flies to the right and meets a bat, which stops it or sends it back. The arrow on the ball is its velocity. Below, as arrows on one scale: the momentum before, the impulse that the bat gives, and the momentum after. Right is positive. Played four times slower than real; gravity is left out, and the time at the bat is not shown.",
  controls: [
    { s: "v_i", name: "velocity before", unit: "m/s", min: 0, max: 20, step: 0.5, start: 10 },
    { s: "v_f", name: "velocity after (negative: back)", unit: "m/s", min: -20, max: 0, step: 0.5, start: -8 },
    { s: "m", name: "mass of the ball", unit: "kg", min: 0.1, max: 1, step: 0.01, start: 0.5 },
  ],
  still: 0.5,
  finds: { "impulse-momentum-theorem": kick },
  draw(v, t) {
    const hit = 262, y = 40, k = 20, r = 4 + 9 * Math.cbrt(v.m), T1 = Math.min(1.2, 210 / (k * Math.max(v.v_i, 0.1) / 1)) , u = (t % (T1 * 2 + 0.6)) - T1, vx = u < 0 ? v.v_i : v.v_f, x = hit - r + (vx * u * k) / 4;
    let s = clip("bat", 0, 0, 360, 72, box(hit, 10, 9, 60) + dot(x, y, r, "pp-block") + vector(x, y, vx * 5, 0, u < 0 ? "pp-a pp-thick" : "pp-b pp-thick"));
    const z = 184, K = 7, p = v.m * v.v_i, J = kick(v), q = v.m * v.v_f, bar = (yy: number, a: number, b: number, cls: string, name: string): string => (Math.abs(b - a) * K < 3 ? dot(z + a * K, yy, 4, `${cls} pp-full`) : arrow(z + a * K, yy, z + b * K, yy, `${cls} pp-thick`, Math.min(10, Math.abs(b - a) * K * 0.6))) + text(8, yy - 11, name, "start", "pp-small pp-on");
    s += line(z, 88, z, 226, "pp-thin") + line(z + p * K, 114, z + p * K, 162, "pp-thin pp-dots") + line(z + q * K, 162, z + q * K, 210, "pp-thin pp-dots");
    return s + bar(114, 0, p, "pp-a", `momentum before: ${say(p, "kg*m/s")}`) + bar(162, p, q, "pp-c", `impulse: ${say(J, "N*s")}`) + bar(210, 0, q, "pp-b", `momentum after: ${say(q, "kg*m/s")}`);
  },
  says(v) {
    if (v.v_i - v.v_f < 1e-9) return "The ball is at rest before and after, so no impulse is needed.";
    if (Math.abs(v.v_f) < 1e-9) return "The bat only stops the ball. The impulse points against the motion and takes away all of its momentum.";
    if (v.v_i < 1e-9) return "The ball was at rest, so the impulse is the whole of its new momentum.";
    return `Of this impulse, ${say(v.m * v.v_i, "N*s")} only stops the ball, and ${say(-v.m * v.v_f, "N*s")} sends it back. The sign is negative because the bat pushes to the left.`;
  },
  guesses: [
    { ask: "Send the ball back as fast as it came, instead of only stopping it. How much more impulse does it take?", from: { v_i: 10, v_f: 0, m: 0.5 }, to: { v_i: 10, v_f: -10, m: 0.5 }, tell: "Twice as much. The first half stops the ball, and the second half gives it the same speed the other way. The speed ends as it began, but the momentum has changed sign." },
    { ask: "Stop a ball of half the mass that comes twice as fast. Is that harder?", from: { v_i: 8, v_f: 0, m: 0.8 }, to: { v_i: 16, v_f: 0, m: 0.4 }, tell: "It takes the same impulse, 6.4 N·s. Only the product of mass and velocity counts. The kinetic energy is twice as large, though." },
  ],
};

// ---------- a soft stop ----------
export const steadyForce = ({ J, Delta_t }: Values): number => J / Delta_t;
/** How far the pad gives way, in metres, for a ball of 1 kg that is stopped by a steady force. */
export const dent = ({ J, Delta_t }: Values): number => (J * Delta_t) / 2;
const pad: Live = {
  id: "soft-stop", entries: ["impulse"], title: "Stop it gently", w: 360, h: 240, moves: true, keeps: true,
  caption: "A 1 kg ball flies into a soft pad that stops it with a steady force; gravity is left out. The impulse here is as large as the momentum that the ball loses, so 10 N·s stops a ball at 10 m/s. Above: ball and pad, to scale, with a blue mark where the pad is pushed to. Below: force against time, on fixed axes. The shaded area is the impulse. Played ten times slower than real.",
  controls: [
    { s: "Delta_t", name: "time that the stop takes", unit: "s", min: 0.02, max: 0.3, step: 0.005, start: 0.05 },
    { s: "J", name: "impulse needed", unit: "N*s", min: 1, max: 10, step: 0.1, start: 10 },
  ],
  still: 0.75,
  finds: { impulse: steadyForce },
  draw(v, t, kept) {
    const front = 176, k = 64, y = 46, wall = 296, F = steadyForce(v), D = v.Delta_t, r = 8, before = Math.min(0.06, 2.4 / v.J), u = Math.min((t / 10) % (before + D + 0.09), before + D) - before;
    const x = u < 0 ? v.J * u : v.J * u - (v.J * u * u) / (2 * D), bx = front - r + x * k, tip = Math.max(front, front + x * k), on = u >= 0 && u < D - 1e-9;
    let s = area([[front, 8], [wall, 8], [wall, 84], [front, 84], [front, y + 22], [tip, y + 9], [tip, y - 9], [front, y - 22]], "pp-glass") + path([[front, 8], [front, y - 22], [tip, y - 9], [tip, y + 9], [front, y + 22], [front, 84]], "pp-line") + line(wall, 4, wall, 88, "pp-ground") + dot(bx, y, r, "pp-a pp-full");
    if (kept) s += line(front + dent(kept) * k, 10, front + dent(kept) * k, 82, "pp-kept");
    s += on || u >= D - 1e-9 ? line(front + dent(v) * k, 84, front + dent(v) * k, 92, "pp-a pp-thick") : "";
    if (on) s += vector(bx - r, y, -F * 0.2, 0, "pp-b pp-thick", sym("F", "ave"), 18);
    const X = 44, Y = 212, kx = 980, ky = 0.18, rect = (q: Values): P[] => [[X, Y], [X, Y - steadyForce(q) * ky], [X + q.Delta_t * kx, Y - steadyForce(q) * ky], [X + q.Delta_t * kx, Y]];
    s += area(rect(v), "pp-area-b") + path(rect(v), "pp-b") + (kept ? path(rect(kept), "pp-kept") : "") + (on ? line(X + u * kx, Y, X + u * kx, Y - F * ky, "pp-a") : "");
    s += arrow(X, Y, X, 112, "pp-thin", 7) + arrow(X, Y, 352, Y, "pp-thin", 7) + text(X + 6, 116, "force in N", "start", "pp-small pp-on");
    for (const q of [200, 400]) s += line(X - 4, Y - q * ky, X, Y - q * ky, "pp-line") + text(X - 7, Y - q * ky + 5, String(q), "end", "pp-small");
    return s + ruler(X, Y, kx, [0, 0.1, 0.2, 0.3], "s");
  },
  says: (v) => `The ball pushes ${say(100 * dent(v), "cm")} into the pad before it stops. A gentle stop needs time, and time needs room to give way.`,
  guesses: [
    { ask: "Let the stop take four times as long. What happens to the force?", from: { Delta_t: 0.05, J: 10 }, to: { Delta_t: 0.2, J: 10 }, tell: "It falls to a quarter, from 200 N to 50 N. The impulse stays the same, so the area is four times as wide and a quarter as high. The pad has to give way four times as far." },
    { ask: "The ball comes half as fast and is stopped by the same force. How long does that take?", from: { Delta_t: 0.1, J: 10 }, to: { Delta_t: 0.05, J: 5 }, tell: "Half as long. There is half as much momentum to take away, at the same rate. It needs only a quarter of the depth." },
  ],
};

// ---------- two that stick together ----------
export const joined = ({ m_1, v_1, m_2, v_2 }: Values): number => (m_1 * v_1 + m_2 * v_2) / (m_1 + m_2);
/** Share of the kinetic energy that is left. */
export const left = (v: Values): number => { const K = v.m_1 * v.v_1 ** 2 + v.m_2 * v.v_2 ** 2; return K ? ((v.m_1 + v.m_2) * joined(v) ** 2) / K : 1; };
const stick: Live = {
  id: "stick-together", entries: ["perfectly-inelastic-collision"], title: "Make them stick together", w: 360, h: 240, moves: true,
  caption: "Two objects on a track without friction meet and stick together. The arrows show the velocities before and after, on one scale. Right is positive. The bar is all the kinetic energy before; the filled part is what is left of it after. The objects are drawn as cubes of one material. Played at true speed.",
  controls: [
    { s: "m_1", name: "mass of object 1", unit: "kg", min: 0.5, max: 10, step: 0.1, start: 4 },
    { s: "m_2", name: "mass of object 2", unit: "kg", min: 0.5, max: 10, step: 0.1, start: 2 },
    { s: "v_1", name: "velocity of object 1 before", unit: "m/s", min: -4, max: 4, step: 0.1, start: 3 },
    { s: "v_2", name: "velocity of object 2 before", unit: "m/s", min: -4, max: 4, step: 0.1, start: -1 },
  ],
  still: 0.5,
  finds: { "perfectly-inelastic-collision": joined },
  draw(v, t) {
    const y = 62, mid = 180, k = 26, c = joined(v), meet = Math.abs(v.v_1 - v.v_2) > 1e-9, first = v.v_1 >= v.v_2, size = (m: number): number => 20 * Math.cbrt(m), [w1, w2] = [size(v.m_1), size(v.m_2)];
    const T1 = Math.min(1.6, 110 / (k * Math.max(Math.abs(v.v_1), Math.abs(v.v_2), 0.1))), T2 = Math.min(1.8, 110 / (k * Math.max(Math.abs(c), 0.1))), u = meet ? (t % (T1 + T2)) - T1 : -T1;
    const x1 = mid + k * (u < 0 ? v.v_1 : c) * u, x2 = mid + k * (u < 0 ? v.v_2 : c) * u, gap = meet ? 0 : 20, block = (x: number, w: number, name: string, onLeft: boolean): string => { const x0 = onLeft ? x - w - gap : x + gap; return box(x0, y - w, w, w) + text(x0 + w / 2, y - w / 2 + 5, name); };
    let s = line(0, y, 360, y, "pp-ground") + clip("stick", 0, 0, 360, 66, block(x1, w1, "1", first) + block(x2, w2, "2", !first));
    const row = (yy: number, q: number, cls: string, name: string): string => text(8, yy + 5, name, "start", "pp-small") + (Math.abs(q) * 24 < 3 ? dot(mid + 20, yy, 4, `${cls} pp-full`) : arrow(mid + 20, yy, mid + 20 + q * 24, yy, `${cls} pp-thick`, Math.min(10, Math.abs(q) * 14))) + text(q < 0 ? mid + 28 : mid + 12, yy + 5, say(q, "m/s"), q < 0 ? "start" : "end", "pp-small pp-on");
    s += line(mid + 20, 78, mid + 20, 158, "pp-thin") + row(90, v.v_1, "pp-a", "1 before") + row(118, v.v_2, "pp-b", "2 before") + row(146, c, "pp-c", meet ? "together" : "each");
    const L = 330, q = left(v);
    return s + text(8, 188, `kinetic energy left: ${pc(q)}`, "start", "pp-small") + box(14, 196, L, 18, "pp-frame") + box(14, 196, L * q, 18, "pp-c pp-full");
  },
  says(v) {
    const c = joined(v);
    if (Math.abs(v.v_1 - v.v_2) < 1e-9) return Math.abs(c) < 1e-9 ? "Both are at rest, so they never meet." : "They move at the same velocity, so they never meet.";
    return Math.abs(c) < 1e-9 ? "Their momenta cancel, so both stop dead. The kinetic energy turns into other forms, such as heat." : `Together they have the total momentum of before, ${say(v.m_1 * v.v_1 + v.m_2 * v.v_2, "kg*m/s")}. ${((x) => x[0].toUpperCase() + x.slice(1))(pc(1 - left(v)))} of the kinetic energy has turned into other forms, such as heat.`;
  },
  guesses: [
    { ask: "One object runs into another of equal mass at rest. How much speed and how much kinetic energy are left?", from: { m_1: 6, m_2: 2, v_1: 3, v_2: 0 }, to: { m_1: 2, m_2: 2, v_1: 3, v_2: 0 }, tell: "Half of each. The momentum now has twice the mass to move, so the speed halves. Half the kinetic energy goes into bending and heating, whatever the speed was." },
    { ask: "Two equal objects meet head-on, equally fast. What is left?", from: { m_1: 3, m_2: 3, v_1: 3, v_2: 0 }, to: { m_1: 3, m_2: 3, v_1: 3, v_2: -3 }, tell: "Nothing moves any more. The two momenta cancel. All the kinetic energy has turned into other forms." },
    { ask: "A heavy object runs into a very light one at rest. How much is it slowed?", from: { m_1: 2, m_2: 2, v_1: 3, v_2: 0 }, to: { m_1: 10, m_2: 0.5, v_1: 3, v_2: 0 }, tell: "Hardly: from 3 m/s to 2.9 m/s. The light one adds only a twentieth to the mass that has to be moved." },
  ],
};
export const FORCES = [steady, lanes, braking, walker, twins, aiming, turnA, turnF, ride, bank, pushing, weighing, slope, skaters, plank, rocket, hooke, springEnergy, crate, slide, wind, jumper, halting, tow, engine, hill, shelf, bat, pad, stick];
