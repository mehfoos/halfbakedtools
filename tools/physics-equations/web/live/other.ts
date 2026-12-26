// Adjustable drawings of a charging capacitor and of a moving clock.
import { arrow, axes, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { curve, type P } from "./parts.ts";

// ---------- charging a capacitor ----------
/** Resistance in kilohms and capacitance in microfarads: time constant in seconds, charge in microcoulombs, current in milliamperes. */
export const tau = ({ R, C }: Values): number => (R * C) / 1000;
export const charge = (v: Values, t = v.t): number => v.C * v.emf * (1 - Math.exp(-t / tau(v)));
export const current = (v: Values): number => (v.emf / v.R) * Math.exp(-v.t / tau(v));
const Q = { x: 164, y: 206, w: 180, h: 168, t: 10, q: 12000 };
const charging: Live = {
  id: "charging", entries: ["rc-charging"], title: "Charge it yourself", w: 360, h: 240, unit: "uC", moves: true, keeps: true, runs: "t",
  caption: "Left: the circuit. The brown arrow is the current, and the plates, empty at the start, fill with charge. Right: the charge against time, always on the same axes; the dashed line is the charge when full. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since it was switched on", unit: "s", min: 0, max: 10, step: 0.1, start: 1.5 },
    { s: "R", name: "resistance", unit: "kohm", min: 1, max: 10, step: 0.1, start: 3 },
    { s: "C", name: "capacitance", unit: "uF", min: 200, max: 1000, step: 10, start: 600 },
    { s: "emf", name: "voltage of the source", unit: "V", min: 3, max: 12, step: 0.5, start: 9 },
  ],
  finds: { "rc-charging": (v) => charge(v) },
  draw(v, _t, kept) {
    const [l, r, a, b] = [24, 116, 52, 190], q = charge(v), I = current(v), px = (t: number): number => Q.x + (t / Q.t) * Q.w, py = (c: number): number => Q.y - (c / Q.q) * Q.h;
    // the loop: source on the left, resistor on top, capacitor on the right
    const res = path([[50, a], ...range(0, 6, 6).slice(1).map((i): P => [50 + (i - 0.5) * 6.6, a + (i % 2 ? -8 : 8)]), [90, a]], "pp-line"), my = (a + b) / 2;
    let s = path([[l, my - 5], [l, a], [50, a]], "pp-line") + res + path([[90, a], [r, a], [r, my - 8]], "pp-line") + path([[r, my + 8], [r, b], [l, b], [l, my + 5]], "pp-line");
    s += line(l - 14, my - 5, l + 14, my - 5, "pp-line") + line(l - 8, my + 5, l + 8, my + 5, "pp-ground") + line(r - 24, my - 8, r + 24, my - 8, "pp-ground") + line(r - 24, my + 8, r + 24, my + 8, "pp-ground");
    s += text(70, a - 14, sym("R"), "middle") + text(l + 20, my + 5, "ε", "start", "pp-g") + text(r - 32, my + 5, sym("C"), "end");
    const count = Math.round((q / Q.q) * 14), signs = (y: number, c: string): string => range(0, count, Math.max(count, 1)).slice(count ? 1 : 2).map((i) => text(r - 27 + ((i - 1) % 7) * 9, y + (i > 7 ? (c === "+" ? -9 : 9) : 0), c, "middle", "pp-small")).join("");
    s += signs(my - 12, "+") + signs(my + 21, "−") + (I > 0.3 ? arrow(l + 8, a + 26, l + 8 + I * 6.4, a + 26, "pp-b pp-thick", Math.min(9, I * 4)) : "") + text(l + 8, a + 45, I < 0.01 ? "&lt; 0.01 mA" : `${say(I, "", 2)} mA`, "start", "pp-small");
    // the graph
    s += axes(Q.x, Q.y, Q.w + 12, Q.h + 14, "", sym("q")) + text(Q.x + Q.w, Q.y + 17, `10 s`, "middle", "pp-small") + text(Q.x + Q.w / 2, Q.y + 17, `5 s`, "middle", "pp-small") + line(px(5), Q.y, px(5), Q.y + 4, "pp-line") + line(px(10), Q.y, px(10), Q.y + 4, "pp-line") + line(Q.x - 4, py(1e4), Q.x, py(1e4), "pp-line") + text(Q.x - 6, py(1e4) + 5, "10 mC", "end", "pp-small");
    if (kept) s += curve(px(0), px(10), (x) => py(charge(kept, ((x - Q.x) / Q.w) * Q.t)), "pp-thin pp-kept");
    const full = py(v.C * v.emf), T = tau(v);
    s += line(Q.x, full, Q.x + Q.w, full, "pp-c pp-dash") + text(Q.x + Q.w, full - 6, "full", "end", "pp-small pp-on") + curve(px(0), px(10), (x) => py(charge(v, ((x - Q.x) / Q.w) * Q.t)), "pp-a", 160);
    s += line(px(T), Q.y, px(T), py(charge(v, T)), "pp-thin pp-dots") + text(px(T), Q.y + 32, sym("RC"), "middle", "pp-small");
    return s + dot(px(v.t), py(q), 5.5, "pp-a pp-full");
  },
  says(v) {
    const T = tau(v), part = 1 - Math.exp(-v.t / T);
    return `It is ${!v.t ? "still empty" : part >= 0.9995 ? "more than 99.9% full, but never quite full" : `${say(part * 100, "", 3)}% full`}. The time constant RC is ${say(T, "s")}: after each such time, the part still missing has shrunk to 37% of what it was.`;
  },
  guesses: [
    { ask: "Double the resistance. Does the capacitor end up with less charge?", from: { t: 1.5, R: 2, C: 600, emf: 9 }, to: { t: 1.5, R: 4, C: 600, emf: 9 }, tell: "No, it heads for the same charge, but reaches any given share of it only after twice the time. The resistance sets the pace, not the final amount." },
    { ask: "Double the voltage. Does it fill up faster?", from: { t: 1.5, R: 3, C: 600, emf: 6 }, to: { t: 1.5, R: 3, C: 600, emf: 12 }, tell: "It holds twice the charge at every moment, but it reaches any given share of full in the same time: 57% both times here." },
    { ask: "Double the capacitance. What changes: the pace or the final charge?", from: { t: 1.5, R: 3, C: 400, emf: 9 }, to: { t: 1.5, R: 3, C: 800, emf: 9 }, tell: "Both. It holds twice as much in the end and takes twice as long to reach any given share of that, so at the start the two curves rise together." },
  ],
};

// ---------- a moving clock ----------
export const gamma = (v: number): number => 1 / Math.sqrt(1 - v * v); // v as a share of the speed of light
/** How much longer the tick of the moving clock lasts, in per cent; also exact at very small speeds. */
export const longer = (v: number): number => { const q = Math.sqrt(1 - v * v); return (100 * v * v) / (q * (1 + q)); };
const clock: Live = {
  id: "clock", entries: ["time-dilation"], title: "Make the clock move", w: 360, h: 240, unit: "ns", moves: true, keeps: true,
  caption: "Each clock ticks when a flash of light has gone up to a mirror and back. The left one is at rest beside us. The right one, of the same kind, moves past in a straight line at a steady speed, so for us its light follows the slanted path. Light is equally fast for everyone, so that takes longer. Someone travelling with it sees its light go straight up and down. Lengths and bars are to scale; the scales shrink when needed. Greatly slowed down: a tick at rest takes 2.4 s here.",
  controls: [
    { s: "v", name: "speed, as a share of the speed of light", unit: "c", min: 0, max: 0.98, step: 0.01, start: 0.6 },
    { s: "Delta_tau", name: "one tick of the clock at rest", unit: "ns", min: 2, max: 30, step: 1, start: 10, more: true },
  ],
  still: 0.9,
  finds: { "time-dilation": (v) => gamma(v.v) * v.Delta_tau },
  draw(v, t, kept) {
    const g = gamma(v.v), wideOf = (q: number): number => 2 * gamma(q) * q, h = Math.min(100, 262 / Math.max(wideOf(v.v), kept ? wideOf(kept.v) : 0, 0.01)), x0 = 82, base = 140, w = wideOf(v.v) * h;
    const mirror = (x: number, y: number): string => line(x - 11, y, x + 11, y, "pp-ground");
    const T = 2.4 /* seconds, as the caption says */, tick = (t / T) % 1, m = (t / (T * g)) % 1, bounce = (q: number): number => (q < 0.5 ? 2 * q : 2 - 2 * q);
    let s = mirror(28, base) + mirror(28, base - h) + line(28, base, 28, base - h, "pp-b") + text(28, base + 18, "at rest", "middle", "pp-small");
    const way = (q: number, cls: string): string => { const W = wideOf(q) * h; return path([[x0, base], [x0 + W / 2, base - h], [x0 + W, base]], cls); };
    if (kept) s += way(kept.v, "pp-thin pp-kept");
    for (const x of w > 24 ? [x0, x0 + w / 2, x0 + w] : [x0 + w / 2]) s += `<g class="pp-faint">${mirror(x, base) + mirror(x, base - h)}</g>`;
    s += way(v.v, "pp-a") + dot(28, base - h * bounce(tick), 5, "pp-b pp-full") + dot(x0 + w * m, base - h * bounce(m), 5, "pp-a pp-full");
    s += text(x0 + w / 2, base + 18, "moving", "middle", "pp-small");
    if (v.v > 0) s += arrow(x0 + w / 2 + 28, base + 14, x0 + w / 2 + 30 + v.v * 22, base + 14, "pp-line", 8);
    // the time of one tick, as bars
    const k = 238 / Math.max(g, kept ? gamma(kept.v) : 1, 2), bar = (y: number, q: number, cls: string, name: string): string => text(8, y + 12, name, "start", "pp-small") + `<rect x="62" y="${y}" width="${n(q * k)}" height="14" class="${cls}"/>` + text(62 + q * k + 5, y + 12, lasts(q), "start", "pp-small pp-on");
    const lasts = (q: number): string => { const s = say(q * v.Delta_tau, "ns", q < 1.1 ? 6 : 3); return v.v && q === g && s === say(v.Delta_tau, "ns", 6) ? `just over ${s}` : s; };
    s += bar(180, 1, "pp-b pp-full", "at rest") + bar(204, g, "pp-a pp-full", "moving");
    if (kept) s += line(62 + gamma(kept.v) * k, 219, 62 + gamma(kept.v) * k, 232, "pp-line pp-kept");
    return s + text(8, 175, "one tick lasts", "start", "pp-small");
  },
  says(v) {
    const g = gamma(v.v), m = (299792458 * v.v) / 1000, much = g < 1.1 ? `${say(longer(v.v), "", 2)}% longer than` : `${say(g, "", 3)} times as long as`;
    if (v.v === 0) return "Both clocks are at rest and tick together.";
    return `For us, a tick of the moving clock lasts ${much} a tick of the one at rest. This speed is ${say(m, "km/s")}.`;
  },
  guesses: [
    { ask: "Slow down to a tenth of the speed of light. How much slowing is left?", from: { v: 0.6, Delta_tau: 10 }, to: { v: 0.1, Delta_tau: 10 }, tell: "Half a per cent. Even this is 30 000 km every second, far beyond any vehicle, which is why we never notice." },
    { ask: "Speed up from 0.90 to 0.98 of the speed of light. Is that a small change?", from: { v: 0.9, Delta_tau: 10 }, to: { v: 0.98, Delta_tau: 10 }, tell: "Not for time: ticks that were 2.3 times as long are now 5 times as long. Close to the speed of light, every small gain counts for more." },
  ],
};
export const OTHER = [charging, clock];
