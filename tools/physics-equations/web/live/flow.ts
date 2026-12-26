// Adjustable drawings of fluids at rest and on the move: pressure, floating, pipes, waves on water, shocks, pumps and open channels.
import { DEG, arrow, area, box, dot, line, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

const rect = (x: number, y: number, w: number, h: number, cls: string): string => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" class="${cls}"/>`;
/** A length to compare with: a line with two ends, and its value above or, for an upright one, beside it. */
const bar = (x: number, y: number, w: number): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line");
const ruler = (x: number, y: number, w: number, label: string): string => bar(x, y, w) + text(x + w / 2, y - 7, label, "middle", "pp-small pp-on");
const post = (x: number, y: number, h: number, label: string): string => line(x, y, x, y - h, "pp-line") + line(x - 4, y, x + 4, y, "pp-line") + line(x - 4, y - h, x + 4, y - h, "pp-line") + text(x + 8, y - h / 2 + 5, label, "start", "pp-small pp-on");
/** Marks with names along an upright scale, to the left of x. */
const scaleUp = (x: number, y: (q: number) => number, qs: number[], unit: string): string => qs.map((q, i) => line(x - 4, y(q), x, y(q), "pp-line") + text(x - 7, y(q) + 5, `${say(q)}${unit && i === qs.length - 1 ? ` ${unit}` : ""}`, "end", "pp-small")).join("");
/** Where a straight line up to b is reached by a rising function. */
const root = (f: (x: number) => number, a: number, b: number): number => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };
const smooth = (u: number): number => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const times = (r: number): string => `${say(r, "", 3)} times`;

// ---------- pressure under water ----------
/** Pressure in kilopascals: from the air on the surface, and from the fluid above. */
export const under = ({ p_0, rho, h, g }: Values): { air: number; fluid: number; p: number } => { const fluid = (rho * g * h) / 1000; return { air: p_0, fluid, p: p_0 + fluid }; };
const UW = { y: 34, m: 3.6, x: 208, k: 0.15 };
const depth: Live = {
  id: "under-water", entries: ["pressure-at-depth"], title: "Dive into a wide pool and a narrow shaft", w: 360, h: 240, unit: "kPa", moves: false, keeps: true,
  caption: "Left: a pool joined to a narrow shaft, with a diver in each at the same depth. Right: the pressure at every depth, on one fixed scale. The brown part comes from the air on the surface and the blue part from the fluid above. The fluid is at rest and equally dense everywhere.",
  controls: [
    { s: "h", name: "depth", unit: "m", min: 0, max: 50, step: 0.5, start: 20 },
    { s: "rho", name: "density of the fluid", unit: "kg/m^3", min: 700, max: 1400, step: 10, start: 1000, marks: [["Water", 1000], ["Sea water", 1030]] },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
    { s: "p_0", name: "pressure of the air on the surface", unit: "kPa", min: 0, max: 150, step: 0.1, start: 101.3 },
  ],
  finds: { "pressure-at-depth": (v) => under(v).p },
  draw(v, _t, kept) {
    const { y: y0, m, x, k } = UW, at = (h: number): number => y0 + h * m, y = at(v.h), q = under(v), end = under({ ...v, h: 50 }).p, a = x + v.p_0 * k;
    let s = area([[42, y0], [132, y0], [132, 204], [160, 204], [160, y0], [186, y0], [186, 224], [42, 224]], "pp-water") + path([[42, 24], [42, 224], [186, 224], [186, 24]], "pp-ground") + path([[132, 24], [132, 204], [160, 204], [160, 24]], "pp-ground") + line(42, y0, 132, y0, "pp-a") + line(160, y0, 186, y0, "pp-a");
    s += scaleUp(40, at, [0, 10, 20, 30, 40, 50], "");
    s += area([[x, y0], [a, y0], [a, at(50)], [x, at(50)]], "pp-area-b") + area([[a, y0], [a, at(50)], [x + end * k, at(50)]]) + line(x, y0, x, at(50), "pp-line") + line(a, y0, x + end * k, at(50), "pp-a");
    if (kept) { const o = under(kept); s += line(x + o.air * k, y0, x + under({ ...kept, h: 50 }).p * k, at(50), "pp-line pp-kept") + dot(x + o.p * k, at(kept.h), 4, "pp-line pp-kept"); }
    s += line(42, y, a, y, "pp-thin pp-dash") + (q.air * k > 1 ? line(x, y, a, y, "pp-b pp-thick") : "") + (q.fluid * k > 1 ? line(a, y, x + q.p * k, y, "pp-a pp-thick") : "") + dot(x + q.p * k, y, 4.5, "pp-a pp-full");
    for (const c of [87, 173]) s += dot(c, y, 6, "pp-b pp-full");
    return s + text(4, 16, "depth (m)", "start", "pp-small") + rect(208, 7, 10, 10, "pp-b pp-full") + text(223, 17, "from the air", "start", "pp-small") + rect(208 + 98, 7, 10, 10, "pp-a pp-full") + text(321, 17, "fluid", "start", "pp-small") + bar(x, 234, 200 * k) + text(x + 200 * k + 8, 238, "200 kPa", "start", "pp-small");
  },
  says(v) {
    const q = under(v), each = (v.rho * v.g) / 100;
    if (v.h === 0) return `${v.p_0 > 0 ? "At the surface, only the air presses." : "At the surface, with no air above, nothing presses."} Each 10 m of depth adds ${say(each, "kPa")}.`;
    return `Each 10 m of this fluid adds ${say(each, "kPa")}. ${q.air > 0 ? `The air on top presses all the way down: it makes up ${q.air > 0.995 * q.p ? "nearly all" : `${say((100 * q.air) / q.p, "", 2)}%`} of the pressure here. ` : ""}The width of the pool does not matter.`;
  },
  handle: { at: (v) => [87, UW.y + v.h * UW.m], drag: (_x, y, v) => ({ ...v, h: (y - UW.y) / UW.m }) },
  guesses: [
    { ask: "Dive from 10 m to 20 m under water. Does the pressure double?", from: { h: 10, rho: 1000, g: 9.8, p_0: 101.3 }, to: { h: 20, rho: 1000, g: 9.8, p_0: 101.3 }, tell: "No, it goes from 199 to 297 kPa. Only the part from the water doubles. The part from the air stays the same." },
    { ask: "Take the air away from above the pool. Does a diver 40 m down notice?", from: { h: 40, rho: 1000, g: 9.8, p_0: 101.3 }, to: { h: 40, rho: 1000, g: 9.8, p_0: 0 }, tell: "Yes. The pressure falls by the whole 101 kPa, at 40 m just as at the surface. The fluid passes the push of the air on to every depth." },
    { ask: "Fill the same pool on the Moon, under air of the same pressure. What is left of the pressure at 40 m?", from: { h: 40, rho: 1000, g: 9.8, p_0: 101.3 }, to: { h: 40, rho: 1000, g: 1.62, p_0: 101.3 }, tell: "It falls from 493 to 166 kPa. The water above weighs about a sixth as much there, so it presses a sixth as hard. The part from the air does not change here." },
  ],
};

// ---------- a hydraulic press ----------
export const pressed = ({ F_1, A_1, A_2 }: Values): number => (F_1 * A_2) / A_1;
/** Diameter in centimetres of a round piston with an area in cm². */
export const across = (A: number): number => 2 * Math.sqrt(A / Math.PI);
const HP = { k: 5.4, x1: 56, x2: 250, rest: 112, floor: 200, stroke: 6 };
const press: Live = {
  id: "press", entries: ["hydraulic-press"], title: "Lift a heavy load with a small push", w: 360, h: 214, moves: true, keeps: false,
  caption: "Two round pistons, cut through the middle and drawn to scale, stand on the same enclosed fluid. The blue arrows show its pressure on each piston: they are equally long, but the large piston has room for more. The brown arrow is your push. The block is the load that it can hold, and its size only hints at the weight. Press Play to push the small piston down 6 cm and back. Friction is left out.",
  controls: [
    { s: "F_1", name: "your push on the small piston", unit: "N", min: 0, max: 200, step: 5, start: 100 },
    { s: "A_1", name: "area of the small piston", unit: "cm^2", min: 5, max: 50, step: 1, start: 10 },
    { s: "A_2", name: "area of the large piston", unit: "cm^2", min: 50, max: 500, step: 5, start: 200 },
  ],
  still: 0,
  finds: { "hydraulic-press": pressed },
  draw(v, t) {
    const { k, x1, x2, rest, floor, stroke } = HP, a = (across(v.A_1) * k) / 2, b = (across(v.A_2) * k) / 2, down = stroke * k * (0.5 - 0.5 * Math.cos((TAU * t) / 6)), y1 = rest + down, y2 = rest - (down * v.A_1) / v.A_2, F = pressed(v), p = (v.F_1 / v.A_1) * 1.1, side = 1.65 * Math.cbrt(F);
    let s = area([[x1 - a, y1], [x1 + a, y1], [x1 + a, 178], [x2 - b, 178], [x2 - b, y2], [x2 + b, y2], [x2 + b, floor], [x1 - a, floor]], "pp-water");
    s += path([[x1 - a, 66], [x1 - a, floor], [x2 + b, floor], [x2 + b, 66]], "pp-ground") + path([[x1 + a, 66], [x1 + a, 178], [x2 - b, 178], [x2 - b, 66]], "pp-ground");
    const push = (x: number, r: number, y: number): string => { const c = Math.max(1, Math.round(r / 5)), L = Math.min(p, floor - y - 4); return L < 3 ? "" : range(-c, c, 2 * c).map((i) => arrow(x + (i * (r - 3.5)) / c, y + 2 + L, x + (i * (r - 3.5)) / c, y + 2, "pp-a", Math.min(6, L * 0.6))).join(""); };
    s += push(x1, a, y1) + push(x2, b, y2) + box(x1 - a, y1 - 9, 2 * a, 9) + box(x2 - b, y2 - 9, 2 * b, 9);
    if (v.F_1 > 0) { const L = 12 + v.F_1 * 0.16; s += arrow(x1, y1 - 11 - L, x1, y1 - 11, "pp-b pp-thick", 10) + text(x1, y1 - 19 - L, say(v.F_1, "N"), "middle", "pp-small pp-on") + box(x2 - side / 2, y2 - 9 - side, side, side) + text(x2, y2 - 17 - side, `load ${say(F, "N")}`, "middle", "pp-small pp-on"); }
    return s + text(x1, 17, `area ${say(v.A_1, "cm^2")}`, "middle", "pp-small") + text(x2, 17, `area ${say(v.A_2, "cm^2")}`, "middle", "pp-small") + ruler(112, 138, 10 * k, "10 cm");
  },
  says(v) {
    const r = v.A_2 / v.A_1;
    return (v.F_1 === 0 ? "Without a push, no load is held. " : r > 1.005 ? `The load is ${times(r)} your push. ` : `The pistons are ${r > 1 ? "almost " : ""}equal, so the load ${r > 1 ? "is hardly more than" : "equals"} your push. `) + `To raise the large piston by 1 cm, you must push the small piston down ${say(r, "cm")}.`;
  },
  guesses: [
    { ask: "Give the large piston twice the area. What do you gain, and what does it cost?", from: { F_1: 100, A_1: 10, A_2: 200 }, to: { F_1: 100, A_1: 10, A_2: 400 }, tell: "Twice the load, 4000 N instead of 2000 N. But the same push of your piston now raises it only half as far. The work you put in is the work that comes out." },
    { ask: "Now give the small piston twice the area as well, with the same push. Does that help?", from: { F_1: 100, A_1: 10, A_2: 400 }, to: { F_1: 100, A_1: 20, A_2: 400 }, tell: "No, the load is halved. Your push is spread over twice the area, so the pressure in the fluid is only half as high." },
  ],
};

// ---------- something that floats ----------
/** Buoyant force in newtons, with the volume in litres; and the weight of a block of 8 kg. */
export const lifted = ({ rho_fl, V_fl, g }: Values): number => (rho_fl * V_fl * g) / 1000;
export const BLOCK = { kg: 8, litres: 10 };
const FL = { x: 94, y: 116, w: 96, k: 8, f: 0.42 };
const float: Live = {
  id: "float", entries: ["buoyant-force"], title: "Push a block under water", w: 360, h: 240, moves: false,
  caption: "A block of 8 kg and 10 litres in a tank that was full to the brim. On the right is the fluid that it has pushed out. The weight of that fluid is the buoyant force (blue). The brown arrow is the weight of the block. The green arrow is what your hand must add to hold it still. All arrows are on one scale.",
  controls: [
    { s: "V_fl", name: "volume of the block under the surface", unit: "L", min: 0, max: 10, step: 0.1, start: 4 },
    { s: "rho_fl", name: "density of the fluid", unit: "kg/m^3", min: 600, max: 1400, step: 10, start: 1000, marks: [["Water", 1000], ["Sea water", 1030]] },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
  ],
  finds: { "buoyant-force": lifted },
  draw(v) {
    const { x, y, w, k, f } = FL, deep = v.V_fl * k, F = lifted(v), W = BLOCK.kg * v.g, bot = y + deep, top = bot - 80, mid = bot - 40, hand = W - F;
    let s = rect(20, y, 172, 112, "pp-water") + path([[20, y - 4], [20, 228], [192, 228], [192, y - 4]], "pp-ground") + path([[192, y], [212, y], [224, y + 16]], "pp-ground") + line(20, y, 192, y, "pp-a") + `<rect x="${x - w / 2}" y="${top.toFixed(1)}" width="${w}" height="80" class="pp-block" fill-opacity="0.75"/>` + line(20, y, 192, y, "pp-a pp-dash");
    // the fluid pushed out, in a jug as wide as the block
    s += rect(246, 228 - deep, w, deep, "pp-water") + path([[246, 140], [246, 228], [342, 228], [342, 140]], "pp-ground") + (deep > 0 ? line(246, 228 - deep, 342, 228 - deep, "pp-a") : "") + text(294, 124, "pushed out:", "middle", "pp-small") + text(294, deep > 24 ? 222 : 222 - deep - 4, `${say(v.V_fl, "L")}`, "middle", "pp-small pp-on");
    s += vector(x - 26, mid, 0, -F * f, "pp-a pp-thick") + vector(x + 26, mid, 0, W * f, "pp-b pp-thick") + dot(x - 26, mid, 2.5, "pp-a pp-full") + dot(x + 26, mid, 2.5, "pp-b pp-full");
    if (Math.abs(hand) * f > 3) s += hand > 0 ? vector(x, top, 0, -hand * f, "pp-c pp-thick") : arrow(x, top - 2 + hand * f, x, top - 2, "pp-c pp-thick", 8);
    const row = (i: number, cls: string, name: string, q: number): string => arrow(214, 24 + i * 24, 236, 24 + i * 24, cls, 8) + text(244, 29 + i * 24, `${name} ${say(q, "N")}`, "start", "pp-small");
    return s + row(0, "pp-a pp-thick", "buoyant", F) + row(1, "pp-b pp-thick", "weight", W) + row(2, "pp-c pp-thick", "hand", Math.abs(hand) < 1e-9 ? 0 : Math.abs(hand));
  },
  says(v) {
    const need = (BLOCK.kg / v.rho_fl) * 1000, d = v.V_fl - need;
    if (need > BLOCK.litres) return "Even fully under, the block pushes out too little fluid to match its own weight. Let go, and it sinks.";
    if (Math.abs(d) < 1e-6) return "The fluid pushed out weighs as much as the block. Let go now, and it floats like this.";
    if (Math.abs(d) < 0.05) return "The fluid pushed out weighs almost exactly as much as the block. Let go now, and it floats almost like this.";
    return d < 0 ? `Not enough is under yet. Let go, and it settles with ${say(need, "L")} under the surface.` : `More is under than needed. Let go, and it rises until only ${say(need, "L")} are under the surface.`;
  },
  handle: { at: (v) => [FL.x, FL.y + v.V_fl * FL.k - 40], drag: (_x, y, v) => ({ ...v, V_fl: (y + 40 - FL.y) / FL.k }) },
  guesses: [
    { ask: "The block floats with 8 litres under water. Push it right under. How hard must you push?", from: { V_fl: 8, rho_fl: 1000, g: 9.8 }, to: { V_fl: 10, rho_fl: 1000, g: 9.8 }, tell: "With 19.6 N, the weight of the 2 litres of water that you push out in addition. The weight of the block is already carried." },
    { ask: "Take the floating block to the Moon. Does it sink deeper or rise higher?", from: { V_fl: 8, rho_fl: 1000, g: 9.8 }, to: { V_fl: 8, rho_fl: 1000, g: 1.62 }, tell: "Neither. The block weighs less there, but so does the water that it pushes out. Both forces shrink to the same share, so it floats just as deep." },
    { ask: "Swap the water for a fluid of only 700 kg/m³ and hold the block right under. Will it float up?", from: { V_fl: 10, rho_fl: 1000, g: 9.8 }, to: { V_fl: 10, rho_fl: 700, g: 9.8 }, tell: "No, it would sink. Ten litres of this fluid weigh 68.6 N, less than the 78.4 N of the block." },
  ],
};

// ---------- flow out of a hose ----------
export const poured = ({ A, v }: Values): number => (A * v) / 10; // litres per second, from cm² and m/s
const hose: Live = {
  id: "hose", entries: ["volume-flow-rate"], title: "Fill a bucket from a pipe", w: 360, h: 240, unit: "L/s", moves: true, keeps: true,
  caption: "The marked piece of water in the pipe is what comes out in one second. Its length is to scale, but the pipe is drawn ten times too wide. The circle shows the opening, enlarged. The bucket shows how much has come out after 10 seconds. Play runs four times slower than real. The speed is taken as the average over the opening.",
  controls: [
    { s: "A", name: "area of the opening", unit: "cm^2", min: 1, max: 10, step: 0.1, start: 4 },
    { s: "v", name: "average speed of the water", unit: "m/s", min: 0, max: 3, step: 0.05, start: 1.5 },
  ],
  finds: { "volume-flow-rate": poured },
  draw(v, t, kept) {
    const m = 88, end = 286, cy = 38, r = (across(v.A) / 2) * 8.8, one = v.v * m, Q = poured(v), py = (L: number): number => 226 - L * 3.4;
    let s = rect(0, cy - r, end, 2 * r, "pp-water") + rect(end - one, cy - r, one, 2 * r, "pp-area") + (one > 0 ? line(end - one, cy - r, end - one, cy + r, "pp-a pp-dash") : "") + line(0, cy - r, end, cy - r, "pp-ground") + line(0, cy + r, end, cy + r, "pp-ground");
    for (let i = 0; i < 11; i++) s += dot(((t / 4) * v.v * m + i * 26) % end, cy + (i % 2 ? 0.45 : -0.45) * r, 2, "pp-a pp-full");
    if (one > 8) s += bar(end - one, cy + r + 12, one) + text(end - one / 2, cy + r + 32, one > 70 ? `one second: ${say(v.v, "m")}` : say(v.v, "m"), "middle", "pp-small pp-on");
    if (Q > 0) { const w = Math.sqrt(poured(v) / 3) * 13; s += area([[end, cy - r], [end + 14, cy - r + 7], [end + 22, py(Q * 10)], [end + 22 - w, py(Q * 10)], [end + 8, cy + r + 8], [end, cy + r]], "pp-water"); }
    // opening and bucket
    s += dot(62, 162, (across(v.A) / 2) * 27, "pp-water") + dot(62, 162, (across(v.A) / 2) * 27, "pp-line") + ruler(128, 214, 27, "1 cm") + text(62, 232, "opening", "middle", "pp-small");
    if (kept) s += dot(62, 162, (across(kept.A) / 2) * 27, "pp-line pp-kept");
    s += rect(262, py(Q * 10), 84, Q * 34, "pp-water") + (Q > 0 ? line(262, py(Q * 10), 346, py(Q * 10), "pp-a") : "") + path([[262, 116], [262, 226], [346, 226], [346, 116]], "pp-ground") + scaleUp(258, py, [0, 10, 20, 30], "L");
    if (kept) s += line(262, py(poured(kept) * 10), 346, py(poured(kept) * 10), "pp-line pp-kept");
    return s + text(212, 238 - 4, "after 10 s", "end", "pp-small");
  },
  says(v) { const Q = poured(v); return Q === 0 ? "The water stands still, so nothing comes out." : `A bucket of 10 litres is full after ${say(10 / Q, "s")}. The opening is ${say(across(v.A), "cm")} across.`; },
  guesses: [
    { ask: "Make the opening twice as wide across, at the same speed. How much more comes out?", from: { A: 2, v: 1.5 }, to: { A: 8, v: 1.5 }, tell: "Four times as much. An opening twice as wide is also twice as high, so its area goes from 2 to 8 cm²." },
    { ask: "Halve the opening but double the speed. Does the bucket fill faster?", from: { A: 4, v: 1.5 }, to: { A: 2, v: 3 }, tell: "It fills just as fast. The piece of water that leaves in one second is half as thick and twice as long, so its volume is the same." },
  ],
};

// ---------- a pipe that narrows ----------
export const second = ({ A_1, v_1, A_2 }: Values): number => (A_1 * v_1) / A_2;
const NP = { cy: 92, k: 12, a: 130, b: 190, v: 24, slow: 25 };
/** Half the height of the pipe in the drawing. */
const halfPipe = (v: Values, x: number): number => { const f = smooth((x - NP.a) / (NP.b - NP.a)); return ((across(v.A_1) + (across(v.A_2) - across(v.A_1)) * f) * NP.k) / 2; };
const narrow: Live = {
  id: "narrow", entries: ["continuity-equation"], title: "Squeeze the water through a narrower pipe", w: 360, h: 240, moves: true, keeps: true,
  caption: "A round pipe, cut through the middle, whose width changes. The shaded pieces all hold the same volume of water. They change shape but not volume, because water can hardly be squeezed. Below: the two cross-sections and the two speeds, each on one scale. The speeds are averages over each cross-section. Play runs 25 times slower than real.",
  controls: [
    { s: "A_2", name: "area of the second part", unit: "cm^2", min: 10, max: 60, step: 1, start: 15 },
    { s: "A_1", name: "area of the first part", unit: "cm^2", min: 20, max: 60, step: 1, start: 45 },
    { s: "v_1", name: "speed in the first part", unit: "m/s", min: 0.2, max: 1, step: 0.05, start: 0.5 },
  ],
  finds: { "continuity-equation": second },
  draw(v, t, kept) {
    const { cy, k } = NP, xs = range(0, 360, 120), H = xs.map((x) => halfPipe(v, x)), S = H.map((h) => (Math.PI * h * h) / (k * k)), V = [0];
    for (let i = 1; i < xs.length; i++) V.push(V[i - 1] + ((S[i] + S[i - 1]) / 2) * (3 / k)); // litres/1000 up to each place, true to scale
    const at = (q: number): number => { if (q <= 0) return (q * k) / S[0]; const i = V.findIndex((w) => w >= q); return i < 0 ? 400 : xs[i - 1] + (3 * (q - V[i - 1])) / (V[i] - V[i - 1]); };
    const edge = (y: number): P[] => xs.map((x, i): P => [x, cy + y * H[i]]), all = 60 * 5, out = v.A_1 * v.v_1 * 100 * (t / NP.slow);
    let s = area([...edge(-1), ...edge(1).reverse()], "pp-water");
    for (let q = (out % all) - all * 2; q < V[120]; q += all) { const a = Math.max(0, at(q)), b = Math.min(360, at(q + all / 2)); if (b > 0 && a < 360) { const p = range(a, b, 12); s += area([...p.map((x): P => [x, cy - halfPipe(v, x)]), ...[...p].reverse().map((x): P => [x, cy + halfPipe(v, x)])], "pp-area"); } }
    s += path(edge(-1), "pp-ground") + path(edge(1), "pp-ground") + ruler(12, 24, 5 * k, "5 cm");
    // sections and speeds
    const row = (x: number, A: number, u: number, i: string): string => dot(x + 24, 190, (across(A) / 2) * 5, "pp-water") + dot(x + 24, 190, (across(A) / 2) * 5, "pp-line") + text(x + 24, 230, `${sym("A", i)}: ${say(A, "cm^2")}`, "middle", "pp-small") + arrow(x + 56, 186, x + 56 + 3 + u * 20, 186, "pp-a pp-thick", Math.min(9, 4 + u * 6)) + text(x + 56, 208, `${sym("v", i)}: ${say(u, "m/s")}`, "start", "pp-small");
    s += row(20, v.A_1, v.v_1, "1") + row(172, v.A_2, second(v), "2");
    if (kept) s += dot(196, 190, (across(kept.A_2) / 2) * 5, "pp-line pp-kept") + line(231 + second(kept) * 20, 178, 231 + second(kept) * 20, 194, "pp-line pp-kept");
    return s;
  },
  says(v) {
    const r = v.A_1 / v.A_2, Q = (v.A_1 * v.v_1) / 10;
    return `Each second, ${say(Q, "L")} of water passes every place in the pipe. ` + (Math.abs(r - 1) < 1e-9 ? "The pipe is equally wide all along, so the speed does not change." : Math.abs(r - 1) < 0.005 ? "The pipe is almost equally wide all along, so the speed hardly changes." : r > 1 ? `The second part has less room, so each piece of water gets ${times(r)} as long and moves ${times(r)} as fast.` : `The second part has more room, so the water slows to ${say(100 * r, "", 3)}% of its speed.`);
  },
  guesses: [
    { ask: "Make the second part only half as wide across as the first. How fast is the water there?", from: { A_1: 40, v_1: 0.5, A_2: 40 }, to: { A_1: 40, v_1: 0.5, A_2: 10 }, tell: "Four times as fast. Half the width means a quarter of the area, and the same water has to get through." },
    { ask: "Now make the second part wider than the first. Can the water lose speed without any friction?", from: { A_1: 20, v_1: 0.8, A_2: 20 }, to: { A_1: 20, v_1: 0.8, A_2: 40 }, tell: "Yes, it slows to half its speed. With twice the area, water at half the speed carries the same amount." },
  ],
};

// ---------- pressure, speed and height ----------
/** The three parts at both places, in kilopascals: pressure, height, motion. */
export const parts = (v: Values): { one: number[]; two: number[]; p2: number } => {
  const h = (q: number): number => (v.rho * v.g * q) / 1000, m = (q: number): number => (v.rho * q * q) / 2000, p2 = v.p_1 + m(v.v_1) - m(v.v_2) + h(v.h_1) - h(v.h_2);
  return { one: [v.p_1, h(v.h_1), m(v.v_1)], two: [p2, h(v.h_2), m(v.v_2)], p2 };
};
const bernoulli: Live = {
  id: "bernoulli", entries: ["bernoulli-equation"], title: "Trade pressure for speed and height", w: 360, h: 240, unit: "kPa", moves: true, keeps: true, beyond: ["bernoulli-equation"],
  caption: "Left: a pipe that rises and changes its width. Heights are to scale, but its width is enlarged. Where the water is faster, the pipe is narrower. Right: the three parts of the formula at both places, stacked on one scale. The top is level, because the sum is the same. There is no friction, the flow is steady and smooth, and the pressures include that of the atmosphere. Play runs 5 times slower than real.",
  controls: [
    { s: "v_2", name: "speed at point 2", unit: "m/s", min: 2, max: 12, step: 0.1, start: 8 },
    { s: "h_2", name: "height of point 2", unit: "m", min: 0, max: 5, step: 0.1, start: 2 },
    { s: "p_1", name: "pressure at point 1", unit: "kPa", min: 150, max: 250, step: 1, start: 200 },
    { s: "v_1", name: "speed at point 1", unit: "m/s", min: 2, max: 4, step: 0.1, start: 2, more: true },
    { s: "h_1", name: "height of point 1", unit: "m", min: 0, max: 5, step: 0.1, start: 0, more: true },
    { s: "rho", name: "density of the fluid", unit: "kg/m^3", min: 700, max: 1100, step: 10, start: 1000, more: true, marks: [["Water", 1000], ["Sea water", 1030]] },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8, more: true },
  ],
  finds: { "bernoulli-equation": (v) => parts(v).p2 },
  draw(v, t, kept) {
    const y = (h: number): number => 190 - h * 24, wide = 44, thin = wide * Math.sqrt(v.v_1 / v.v_2), f = (x: number): number => smooth((x - 60) / 70), cy = (x: number): number => y(v.h_1) + (y(v.h_2) - y(v.h_1)) * f(x), half = (x: number): number => (wide + (thin - wide) * f(x)) / 2, xs = range(24, 184, 80);
    let s = line(24, y(0), 184, y(0), "pp-thin pp-dash") + scaleUp(24, y, [0, 1, 2, 3, 4, 5], "") + text(4, 16, "height (m)", "start", "pp-small");
    s += area([...xs.map((x): P => [x, cy(x) - half(x)]), ...[...xs].reverse().map((x): P => [x, cy(x) + half(x)])], "pp-water") + [-1, 1].map((q) => path(xs.map((x): P => [x, cy(x) + q * half(x)]), "pp-ground")).join("");
    // dots at the speed of the water, spaced by equal times
    const T = [0]; for (let i = 1; i < xs.length; i++) { const x = (xs[i] + xs[i - 1]) / 2; T.push(T[i - 1] + 2 / ((v.v_1 * (wide / 2) ** 2) / half(x) ** 2)); }
    const now = (t * 24) / 5; // 24 drawing units for a metre
    for (let q = (now % 8) - 8; q < T[80]; q += 8) { const i = T.findIndex((w) => w >= q); if (q > 0 && i > 0) { const x = xs[i - 1] + (2 * (q - T[i - 1])) / (T[i] - T[i - 1]); for (const u of [-0.5, 0.5]) s += dot(x, cy(x) + u * half(x), 2, "pp-a pp-full"); } }
    s += text(40, cy(40) + 5, "1", "middle", "pp-on") + text(168, cy(168) + 5, "2", "middle", "pp-on");
    // the stacked parts
    const { one, two } = parts(v), k = 0.56, base = 212, names = ["pressure", "height", "motion"], cls = ["pp-water", "pp-area-b", "pp-area"];
    const stack = (x: number, q: number[], label: string): string => { let b = base, r = ""; q.forEach((w, i) => { const h = w * k; b -= h; r += rect(x, b, 40, h, cls[i]) + (h > 0.5 ? rect(x, b, 40, h, "pp-frame") : ""); if (h > 14) r += text(x + 20, b + h / 2 + 5, say(w), "middle", "pp-small"); }); return r + text(x + 20, base + 18, label, "middle", "pp-small"); };
    s += stack(212, one, "at 1") + stack(312, two, "at 2");
    if (kept) { const q = parts(kept); s += line(306, base - q.p2 * k, 358, base - q.p2 * k, "pp-line pp-kept"); }
    let b1 = base, b2 = base; names.forEach((w, i) => { const a = b1 - one[i] * k, b = b2 - two[i] * k; s += line(252, a, 312, b, "pp-thin"); if (i === 0) s += text(282, base - 40, w, "middle", "pp-small pp-on"); b1 = a; b2 = b; });
    return s + rect(206, 8, 10, 10, "pp-area") + text(220, 18, "½ρv²", "start", "pp-small") + rect(262, 8, 10, 10, "pp-area-b") + text(276, 18, "ρgh", "start", "pp-small") + text(356, 18, "kPa", "end", "pp-small");
  },
  says(v) {
    const { one, two, p2 } = parts(v), up = two[1] - one[1], fast = two[2] - one[2], d = p2 - v.p_1, part = (q: number, a: string, b: string): string => (Math.abs(q) < 0.05 ? "" : `${q > 0 ? a : b} ${say(Math.abs(q), "kPa")}`);
    const bits = [part(up, "climbing costs", "going down gives back"), part(fast, "speeding up costs", "slowing down gives back")].filter(Boolean).join(", and ");
    return bits ? `On the way, ${bits}. In all, the pressure ${Math.abs(d) < 1e-9 ? "ends up the same" : Math.abs(d) < 0.05 ? "ends up almost the same" : `${d < 0 ? "falls" : "rises"} by ${say(Math.abs(d), "kPa")}`}.` : up || fast ? "Hardly anything changes along the pipe, so the pressure stays almost the same." : "Nothing changes along the pipe, so the pressure stays the same.";
  },
  guesses: [
    { ask: "Narrow the second part so that the water runs there at 8 m/s instead of 2. Is it squeezed to a higher pressure?", from: { v_1: 2, v_2: 2, h_1: 0, h_2: 0, p_1: 200, rho: 1000, g: 9.8 }, to: { v_1: 2, v_2: 8, h_1: 0, h_2: 0, p_1: 200, rho: 1000, g: 9.8 }, tell: "No, the pressure falls, from 200 to 170 kPa. Something has to push the water to the higher speed: the pressure behind it, which must be higher than the pressure in front." },
    { ask: "Raise the second part by 5 m. How much pressure does that cost?", from: { v_1: 2, v_2: 4, h_1: 0, h_2: 0, p_1: 200, rho: 1000, g: 9.8 }, to: { v_1: 2, v_2: 4, h_1: 0, h_2: 5, p_1: 200, rho: 1000, g: 9.8 }, tell: "49 kPa, at any speed. It is ρgh, the same as the difference between two depths in water at rest." },
    { ask: "Speed the water up to 12 m/s instead of 6. Does the pressure drop double?", from: { v_1: 2, v_2: 6, h_1: 0, h_2: 0, p_1: 200, rho: 1000, g: 9.8 }, to: { v_1: 2, v_2: 12, h_1: 0, h_2: 0, p_1: 200, rho: 1000, g: 9.8 }, tell: "It grows from 16 to 70 kPa, more than four times. The speed is squared in the formula." },
  ],
};

// ---------- a thin tube ----------
/** Flow in millilitres a minute (radius in mm, pressures in Pa, viscosity in mPa·s, length in m), and the speed in the middle in m/s. */
export const through = ({ r, p_2, p_1, eta, l }: Values): number => (((p_2 - p_1) * Math.PI * (r / 1000) ** 4) / (8 * (eta / 1000) * l)) * 6e7;
export const middle = ({ r, p_2, p_1, eta, l }: Values): number => ((p_2 - p_1) * (r / 1000) ** 2) / (4 * (eta / 1000) * l);
const tube: Live = {
  id: "tube", entries: ["poiseuille-law"], title: "Narrow a thin tube a little", w: 360, h: 236, unit: "mL/min", moves: true, keeps: true, beyond: ["poiseuille-law"],
  caption: "Above: the tube cut along its middle. Its width is to scale, its length is not. The arrows show the speed at each place across the tube, on one scale. The dots drift in the same proportion, but far slower than real. Below: what comes out in one minute. The flow is smooth, in layers that do not mix, and the tube is level.",
  controls: [
    { s: "r", name: "radius of the inside", unit: "mm", min: 0.2, max: 1, step: 0.01, start: 0.8 },
    { s: "p_2", name: "pressure at the inlet, above that of the air", unit: "Pa", min: 50, max: 1000, step: 0.5, start: 800 },
    { s: "eta", name: "viscosity", unit: "mPa*s", min: 1, max: 4, step: 0.002, start: 1.002, marks: [["Water at 20 °C", 1.002], ["Blood at 37 °C", 2.084]] },
    { s: "l", name: "length", unit: "m", min: 0.2, max: 1, step: 0.01, start: 0.3 },
    { s: "p_1", name: "pressure at the outlet, above that of the air", unit: "Pa", min: 0, max: 40, step: 1, start: 0, more: true },
  ],
  still: 0.6,
  finds: { "poiseuille-law": through },
  draw(v, t, kept) {
    const cy = 74, k = 44, R = v.r * k, top = middle(v), u = (f: number): number => top * (1 - f * f), S = 110, x0 = 60, rows = [-0.8, -0.4, 0, 0.4, 0.8], Q = through(v), px = (q: number): number => 92 + q * 1.95;
    let s = rect(0, cy - R, 360, 2 * R, "pp-water") + line(0, cy - R, 360, cy - R, "pp-ground") + line(0, cy + R, 360, cy + R, "pp-ground");
    if (kept) s += [-1, 1].map((q) => line(0, cy + q * kept.r * k, 360, cy + q * kept.r * k, "pp-line pp-kept")).join("");
    for (const f of rows) for (let i = 0; i < 9; i++) s += dot((i * 40 + (f === 0 ? 20 : 0) + u(f) * S * t) % 360, cy + f * R, 1.8, "pp-a pp-full");
    s += line(x0, cy - R, x0, cy + R, "pp-thin") + path(range(-1, 1, 30).map((f): P => [x0 + u(f) * S, cy + f * R]), "pp-b") + rows.map((f) => (u(f) * S > 5 ? arrow(x0, cy + f * R, x0 + u(f) * S, cy + f * R, "pp-b", Math.min(8, u(f) * S * 0.5)) : "")).join("");
    s += post(310, 170, k, "1 mm") + line(x0, 140, x0 + S / 2, 140, "pp-b") + line(x0, 136, x0, 144, "pp-b") + line(x0 + S / 2, 136, x0 + S / 2, 144, "pp-b") + text(x0 + S / 2 + 8, 145, "0.5 m/s", "start", "pp-small");
    // a minute's worth
    s += rect(92, 182, Q * 1.95, 26, "pp-area") + rect(92, 182, 120 * 1.95, 26, "pp-frame") + line(px(Q), 182, px(Q), 208, "pp-a pp-thick") + [0, 40, 80, 120].map((q) => line(px(q), 208, px(q), 213, "pp-line") + text(px(q), 227, `${q}`, "middle", "pp-small")).join("") + text(8, 200, "in 1 minute", "start", "pp-small") + text(332, 200, "mL", "start", "pp-small");
    if (kept) s += line(px(through(kept)), 176, px(through(kept)), 213, "pp-line pp-kept");
    return s;
  },
  says(v) { return `In the middle, the fluid moves at ${say(middle(v) * 100, "cm/s")}, twice the average. At the wall it stands still. A tube of half this radius would let only a sixteenth of the flow through.`; },
  guesses: [
    { ask: "Halve the radius. How much of the flow is left?", from: { r: 1, p_2: 800, eta: 1.002, l: 0.3, p_1: 0 }, to: { r: 0.5, p_2: 800, eta: 1.002, l: 0.3, p_1: 0 }, tell: "Only a sixteenth. The opening has a quarter of the area, and the fluid also moves at a quarter of the speed, because no part of it is far from a wall." },
    { ask: "A layer of dirt narrows the tube by a tenth, from 1 mm to 0.9 mm. How much flow is lost?", from: { r: 1, p_2: 800, eta: 1.002, l: 0.3, p_1: 0 }, to: { r: 0.9, p_2: 800, eta: 1.002, l: 0.3, p_1: 0 }, tell: "A third of it: 34%. The radius counts four times over, as r × r × r × r." },
    { ask: "How much more pressure does a tube of half the radius need to pass the same flow?", from: { r: 1, p_2: 62.5, eta: 1.002, l: 0.3, p_1: 0 }, to: { r: 0.5, p_2: 1000, eta: 1.002, l: 0.3, p_1: 0 }, tell: "Sixteen times as much, 1000 Pa instead of 62.5 Pa. The flow is then the same as before." },
  ],
};

// ---------- many thin tubes for a wide one ----------
export const resist = ({ eta, l, r }: Values): number => (8 * (eta / 1000) * l) / (Math.PI * (r / 1000) ** 4);
const WIDE = 4; // radius of the wide tube, in millimetres
/** How many tubes of this radius together let through as much as the wide one. */
export const instead = ({ r }: Values): number => (WIDE / r) ** 4;
const many: Live = {
  id: "many-tubes", entries: ["flow-resistance"], title: "How many thin tubes replace a wide one?", w: 360, h: 222, moves: false,
  caption: "The ends of tubes, all to one scale. Left: one tube of 4 mm radius. Right: as many of your tubes as it takes, side by side, to let the same flow through at the same pressure difference. All have the same length and carry the same fluid. The number is rounded to whole tubes. The flow is smooth, in layers that do not mix.",
  controls: [
    { s: "r", name: "radius of your tube", unit: "mm", min: 1, max: 4, step: 0.05, start: 2 },
    { s: "l", name: "length", unit: "m", min: 0.2, max: 2, step: 0.05, start: 1 },
    { s: "eta", name: "viscosity", unit: "mPa*s", min: 1, max: 4, step: 0.002, start: 1.002, marks: [["Water at 20 °C", 1.002], ["Blood at 37 °C", 2.084]] },
  ],
  finds: { "flow-resistance": resist },
  draw(v) {
    const k = 5.6, N = Math.round(instead(v)), c = Math.ceil(Math.sqrt(N)), rows = Math.ceil(N / c), d = 2 * v.r * k + 1, x0 = 246 - ((c - 1) * d) / 2, y0 = 100 - ((rows - 1) * d) / 2;
    let s = dot(66, 100, WIDE * k, "pp-water") + dot(66, 100, WIDE * k, "pp-a") + text(66, 212, "1 wide tube", "middle", "pp-small");
    for (let i = 0; i < N; i++) { const x = x0 + (i % c) * d, y = y0 + Math.floor(i / c) * d; s += dot(x, y, v.r * k, "pp-water") + dot(x, y, v.r * k, "pp-ring"); }
    return s + text(246, 212, N === 1 ? "1 of your tubes" : `${N} of your tubes`, "middle", "pp-small") + ruler(38, 168, 10 * k, "10 mm") + text(128, 105, "=", "middle");
  },
  says(v) {
    const n0 = instead(v), N = Math.round(n0);
    if (v.r >= WIDE) return "Your tube is as wide as the one on the left, so one is enough.";
    if (N === 1) return `Your tube is a little thinner than the one on the left. On its own it lets ${n0 < 1.001 ? "almost" : `${say(100 / n0, "", 3)}%`} as much through.`;
    return `Each of your tubes has ${times(n0)} the resistance of the wide one. The ${N} tubes drawn take up ${times((N * v.r ** 2) / WIDE ** 2)} the area of its opening.`;
  },
  guesses: [
    { ask: "Your tubes have half the radius of the wide one. Four of them have the same area. Do four carry as much?", from: { r: 4, l: 1, eta: 1.002 }, to: { r: 2, l: 1, eta: 1.002 }, tell: "No, it takes 16. In thin tubes, all of the fluid is close to a wall that holds it back." },
    { ask: "Halve the radius once more. How many tubes now?", from: { r: 2, l: 1, eta: 1.002 }, to: { r: 1, l: 1, eta: 1.002 }, tell: "It takes 256: sixteen times as many again. Each halving of the radius makes the resistance 16 times as large." },
    { ask: "Make all the tubes twice as long. How many do you need now?", from: { r: 2, l: 1, eta: 1.002 }, to: { r: 2, l: 2, eta: 1.002 }, tell: "Still 16. The resistance of each tube doubles, but that of the wide one does too." },
  ],
};

// ---------- smooth or turbulent ----------
export const reynolds = ({ rho, v, r, eta }: Values): number => (2 * rho * v * (r / 100)) / (eta / 1000);
const dye: Live = {
  id: "dye", entries: ["reynolds-number"], title: "Will the thread of dye break up?", w: 360, h: 226, moves: true, beyond: ["reynolds-number"],
  caption: "Dye (brown) flows from a thin nozzle into a clear pipe. The width of the pipe is to scale. Below about 2000 the thread stays straight; above about 3000 swirls mix it into the whole pipe; in between, it can be either. The swirls are only sketched, not computed. Play runs 10 times slower than real.",
  controls: [
    { s: "v", name: "speed of the flow", unit: "m/s", min: 0, max: 0.5, step: 0.01, start: 0.08 },
    { s: "r", name: "radius of the pipe", unit: "cm", min: 0.2, max: 2, step: 0.05, start: 1 },
    { s: "eta", name: "viscosity", unit: "mPa*s", min: 0.5, max: 10, step: 0.002, start: 1.002, marks: [["Water at 20 °C", 1.002], ["Blood at 37 °C", 2.084]] },
    { s: "rho", name: "density of the fluid", unit: "kg/m^3", min: 700, max: 1400, step: 10, start: 1000, more: true, marks: [["Water", 1000]] },
  ],
  still: 1,
  finds: { "reynolds-number": reynolds },
  draw(v, t) {
    const cy = 76, k = 28, R = v.r * k, N = reynolds(v), go = (v.v * 100 * k * t) / 10, px = (q: number): number => 20 + q * 0.032;
    let s = rect(0, cy - R, 360, 2 * R, "pp-water") + line(0, cy - R, 360, cy - R, "pp-ground") + line(0, cy + R, 360, cy + R, "pp-ground");
    // a sketch of swirls: waves of several lengths that grow along the pipe and travel with the flow
    const rough = N < 2000 ? 0 : N <= 3000 ? 0.5 : 1, wob = (x: number, j: number): number => Math.sin((x - go) / (R * 0.62) + j * 1.9) * 0.5 + Math.sin((x - go) / (R * 0.27) + j * 4.1 + 1) * 0.3 + Math.sin((x - go) / (R * 1.4) + j * 2.6 + 2) * 0.5;
    const patch = (x: number): number => (N <= 3000 ? Math.max(0, Math.sin((x - go) / 38)) : 1), grow = (x: number): number => rough * smooth((x - 50) / (N <= 3000 ? 150 : 90)) * patch(x);
    if (N > 3000) s += area([[60, cy - 2], ...range(60, 360, 30).map((x): P => [x, cy - R * 0.9 * smooth((x - 50) / 110)]), ...range(360, 60, 30).map((x): P => [x, cy + R * 0.9 * smooth((x - 50) / 110)])], "pp-area-b");
    for (const j of rough ? [0, 1, 2, 3] : [0]) s += curve(50, 360, (x) => cy + R * 0.85 * grow(x) * Math.max(-1, Math.min(1, wob(x, j))), j ? "pp-b pp-faint" : "pp-b", 200);
    s += line(0, cy, 50, cy, "pp-line pp-thick") + ruler(290, 158, k * 2, "2 cm");
    if (v.v > 0) s += arrow(12, 154, 14 + v.v * 160, 154, "pp-a", Math.min(9, 3 + v.v * 60)) + text(12, 172, `${say(v.v, "m/s")}`, "start", "pp-small");
    // the scale of the number
    s += rect(px(0), 190, px(2000) - px(0), 18, "pp-water") + rect(px(2000), 190, px(3000) - px(2000), 18, "pp-block") + rect(px(3000), 190, px(10000) - px(3000), 18, "pp-area-b") + rect(px(0), 190, px(10000) - px(0), 18, "pp-frame") + [0, 2000, 3000, 10000].map((q) => text(px(q) + (q === 2000 ? -8 : q === 3000 ? 8 : 0), 222, say(q), "middle", "pp-small")).join("") + text(px(6500), 204, "swirls", "middle", "pp-small") + text(px(1000), 204, "smooth", "middle", "pp-small");
    return s + (N <= 10000 ? line(px(N), 181, px(N), 191, "pp-a pp-thick") + dot(px(N), 181, 4.5, "pp-a pp-full") : arrow(px(9300), 182, 358, 182, "pp-a pp-thick", 10));
  },
  says(v) {
    const N = reynolds(v), at = (2000 * (v.eta / 1000)) / (2 * v.rho * (v.r / 100));
    if (N === 0) return "The fluid is at rest.";
    const off = N > 10000 ? " The number is beyond the end of the scale (arrow)." : "";
    return N < 2000 ? `Smooth: the fluid moves in layers that do not mix. In this pipe that lasts up to about ${say(at, "m/s", 2)}.` : N <= 3000 ? "In between: the flow is unstable, and patches of swirls can come and go." : `Swirls mix the flow. To be sure of smooth flow in this pipe, the fluid would have to be slower than about ${say(at, "m/s", 2)}.${off}`;
  },
  guesses: [
    { ask: "Send the same water at the same speed through a pipe twice as wide. Is the flow calmer there?", from: { v: 0.08, r: 1, eta: 1.002, rho: 1000 }, to: { v: 0.08, r: 2, eta: 1.002, rho: 1000 }, tell: "No, it breaks into swirls. The number doubles, from about 1600 to about 3200. In a wide pipe, the walls hold less of the fluid in line." },
    { ask: "The water swirls. Swap it for a fluid with five times the viscosity. What happens?", from: { v: 0.2, r: 1, eta: 1, rho: 1000 }, to: { v: 0.2, r: 1, eta: 5, rho: 1000 }, tell: "The flow turns smooth: the number falls from 4000 to 800. Friction between the layers damps the swirls before they can grow." },
    { ask: "Make the pipe twice as wide, but let the water run at half the speed. Smooth or not?", from: { v: 0.16, r: 1, eta: 1, rho: 1000 }, to: { v: 0.08, r: 2, eta: 1, rho: 1000 }, tell: "Nothing changes: the number stays at 3200. Only the product counts, so a small model can show how a large flow behaves." },
  ],
};

// ---------- a plate on a layer of fluid ----------
/** Force in newtons (viscosity in mPa·s, gap in mm, area in cm²). */
export const drag = ({ eta, L, v, A }: Values): number => ((eta / 1000) * v * (A / 1e4)) / (L / 1000);
const plates: Live = {
  id: "sliding-plate", entries: ["viscosity-definition"], title: "Slide a plate over oil", w: 360, h: 232, moves: true, keeps: true,
  caption: "A plate slides at a steady speed over a layer of fluid on a fixed plate. The gap is drawn 11 times larger than the length of the plate. The blue arrows show the speed of the fluid at each height. The brown arrow is the force that keeps the plate going, on one scale; for thin oils it is very short, so read the number. Play runs 25 times slower than real. The flow is smooth, in layers.",
  controls: [
    { s: "L", name: "gap between the plates", unit: "mm", min: 1, max: 5, step: 0.1, start: 3 },
    { s: "v", name: "speed of the upper plate", unit: "m/s", min: 0.05, max: 0.5, step: 0.01, start: 0.3 },
    { s: "eta", name: "viscosity of the fluid", unit: "mPa*s", min: 10, max: 1500, step: 1, start: 1500, marks: [["Olive oil", 138], ["Motor oil", 200], ["Glycerin", 1500]] },
    { s: "A", name: "area of the upper plate", unit: "cm^2", min: 20, max: 100, step: 1, start: 80 },
  ],
  still: 0.5,
  finds: { "viscosity-definition": drag },
  draw(v, t, kept) {
    const g = 178, k = 22, h = v.L * k, W = v.A * 2, x0 = 20, S = 100, F = drag(v), go = (v.v * 2000 * t) / 25, top = g - h, fr = [0.2, 0.4, 0.6, 0.8, 1];
    let s = rect(x0, top, W, h, "pp-water") + line(x0 + 6, top, x0 + 6, g, "pp-thin") + line(x0 + 6, g, x0 + 6 + v.v * S, top, "pp-a pp-dash") + fr.map((f) => (v.v * S * f > 4 ? arrow(x0 + 6, g - f * h, x0 + 6 + v.v * S * f, g - f * h, "pp-a", Math.min(8, v.v * S * f * 0.5)) : "")).join("");
    if (W - 70 > 8) for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) for (let i = 0; i * 26 < W - 70; i++) { const w = Math.floor((W - 70) / 26 + 1) * 26; const x = x0 + 62 + ((i * 26 + f * go) % w); if (x < x0 + W - 3) s += dot(x, g - f * h, 2, "pp-a pp-full"); }
    s += `<rect x="0" y="${g}" width="250" height="10" class="pp-block"/>` + rect(x0, top - 10, W, 10, "pp-block");
    for (let i = 0; i * 20 < W; i++) { const x = (i * 20 + go) % (Math.ceil(W / 20) * 20); if (x > 2 && x < W - 2) s += line(x0 + x, top - 9, x0 + x, top - 1, "pp-line"); }
    s += arrow(x0 + W, top - 5, x0 + W + 2 + F * 18, top - 5, "pp-b pp-thick", Math.min(10, 3 + F * 9)) + text(x0 + W + 4, top - 17, say(F, "N"), "start", "pp-small pp-on");
    if (kept) { const y = g - kept.L * k; s += line(x0, y, x0 + kept.A * 2, y, "pp-line pp-kept") + line(x0 + W + 2 + drag(kept) * 18, top - 12, x0 + W + 2 + drag(kept) * 18, top + 4, "pp-line pp-kept"); }
    return s + post(270, g, k, "1 mm") + bar(20, 220, 40) + text(66, 224, "2 cm of the plate", "start", "pp-small") + arrow(200, 219, 200 + S / 4, 219, "pp-a", 8) + text(232, 224, "0.25 m/s", "start", "pp-small");
  },
  says(v) { return `The fluid sticks to both plates, and halfway up it moves at half the speed of the plate. Each layer slides over the one below; with a gap of ${say(v.L / 2, "mm")} instead, the force would double.`; },
  guesses: [
    { ask: "Make the layer of oil half as thick. Is the plate easier to move?", from: { L: 4, v: 0.3, eta: 1000, A: 80 }, to: { L: 2, v: 0.3, eta: 1000, A: 80 }, tell: "No, it takes twice the force. The speed has to drop to zero over half the distance, so the layers slide over each other twice as fast." },
    { ask: "Pull the plate at twice the speed. Does it take more force?", from: { L: 3, v: 0.2, eta: 1000, A: 80 }, to: { L: 3, v: 0.4, eta: 1000, A: 80 }, tell: "Yes, twice the force. The friction inside a fluid like this grows with the speed. In the formula for friction between dry surfaces, the speed does not appear." },
  ],
};

// ---------- streams past a body ----------
/** The way of a bit of fluid from (x, y), as places at equal steps of time. y is upwards; lengths in drawing units. */
export function trace(vel: (x: number, y: number) => P, x: number, y: number, dt: number, far: number): P[] {
  const out: P[] = [[x, y]];
  while (x < far && out.length < 400) { const [a, b] = vel(x, y), [c, d] = vel(x + (a * dt) / 2, y + (b * dt) / 2); x += c * dt; y += d * dt; out.push([x, y]); }
  return out;
}
/** Those ways as lines, with a dot for each `every` steps, `now` steps after the start. */
const ways = (cx: number, cy: number, lines: P[][], every: number, now: number): string => lines.map((l) => {
  let s = path(l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map(([x, y]): P => [cx + x, cy - y]), "pp-front");
  for (let q = ((now % every) + every) % every; q < l.length - 1; q += every) { const i = Math.floor(q), u = q - i, a = l[i], b = l[i + 1]; s += dot(cx + a[0] + (b[0] - a[0]) * u, cy - a[1] - (b[1] - a[1]) * u, 2.2, "pp-a pp-full"); }
  return s;
}).join("");

/** Extra pressure in pascals where the air is stopped, and the height of water in centimetres that shows it. */
export const stopped = ({ rho, U }: Values): number => (rho * U * U) / 2;
export const waterOf = (v: Values): number => (stopped(v) / (1000 * 9.8)) * 100;
const pitot: Live = {
  id: "pitot", entries: ["stagnation-pressure"], title: "Read the wind from a water level", w: 360, h: 240, unit: "kPa", moves: true, keeps: true,
  caption: "A tube points into the wind. At the hole in its nose the air is brought to a stop. Along its side the air passes freely. A bent tube with water compares the two pressures, and its levels are to scale. The dots are bits of air, slowed down very much, and the lines are computed for air without friction. The tube is level, and the air is far slower than sound.",
  controls: [
    { s: "U", name: "speed of the wind", unit: "m/s", min: 0, max: 50, step: 0.5, start: 30 },
    { s: "rho", name: "density of the air", unit: "kg/m^3", min: 0.8, max: 1.3, step: 0.01, start: 1.21, marks: [["0 °C at sea level", 1.29]] },
    { s: "P", name: "pressure of the air in the wind", unit: "kPa", min: 70, max: 105, step: 0.1, start: 101.3 },
  ],
  finds: { "stagnation-pressure": (v) => v.P + stopped(v) / 1000 },
  draw(v, t, kept) {
    // a round body with a blunt nose: a steady stream and a point that gives out air, 8 units behind the nose
    const cx = 128, cy = 48, b = 8, vel = (x: number, y: number): P => { const q = (b * b) / Math.hypot(x, y) ** 3; return [1 + q * x, q * y]; }, mid = 152, k = 6, d = waterOf(v) * k;
    const body = range(0.03, Math.PI, 60).map((a): P => { const y = b * Math.sqrt(2 * (1 + Math.cos(a))); return [cx + (a > 3.14 ? -b : y / Math.tan(a)), cy - y]; }), skin = [...body, ...body.slice(0, -1).reverse().map(([x, y]): P => [x, 2 * cy - y])].map(([x, y]): P => [Math.min(362, x), y]);
    let s = clip("pitot", 0, 0, 360, 84, ways(cx, cy, [4, 14, 26, 40, -4, -14, -26].map((y) => trace(vel, -140, y, 3, 236)), 12, (t * v.U) / 3)) + area(skin, "pp-block") + dot(cx - b, cy, 3.5, "pp-b pp-full");
    // the bent tube: the left arm feels the nose, the right one the side
    const [L, R, w] = [204, 274, 7], arm = (x: number, y: number): string => rect(x - w, y, 2 * w, 218 - y, "pp-water");
    s += path([[cx - b, cy], [L, cy], [L, 76]], "pp-b") + path([[R, 62], [R, 76]], "pp-b") + arm(L, mid + d / 2) + arm(R, mid - d / 2) + rect(L - w, 204, R - L + 2 * w, 14, "pp-water") + path([[L - w, 76], [L - w, 218], [R + w, 218], [R + w, 76]], "pp-line") + path([[L + w, 76], [L + w, 204], [R - w, 204], [R - w, 76]], "pp-line");
    s += line(L - w, mid + d / 2, L + w, mid + d / 2, "pp-a") + line(R - w, mid - d / 2, R + w, mid - d / 2, "pp-a");
    if (d > 2) s += line(L + w, mid + d / 2, R + 30, mid + d / 2, "pp-thin pp-dash") + line(R + w, mid - d / 2, R + 30, mid - d / 2, "pp-thin pp-dash") + line(R + 26, mid + d / 2, R + 26, mid - d / 2, "pp-c");
    if (kept) { const e = waterOf(kept) * k; s += line(L - 14, mid + e / 2, L + 14, mid + e / 2, "pp-line pp-kept") + line(R - 14, mid - e / 2, R + 14, mid - e / 2, "pp-line pp-kept"); }
    return s + text(R + 34, mid + 5, say(waterOf(v), "cm"), "start", "pp-small pp-on") + text(L - 14, 102, "nose", "end", "pp-small") + text(R + 14, 96, "side", "start", "pp-small") + (v.U > 0 ? arrow(12, 118, 14 + v.U * 1.6, 118, "pp-a", Math.min(9, 2 + v.U)) : "") + text(12, 138, "wind", "start", "pp-small") + post(30, 222, 5 * k, "5 cm");
  },
  says(v) { return v.U === 0 ? "Without wind both holes feel the same pressure, and the water stands level." : `Stopping the air raises its pressure by ${say(stopped(v), "Pa")}, only ${say(stopped(v) / v.P / 10, "", 2)}% of the pressure in the wind. The speed is ${say(v.U * 3.6, "km/h")}.`; },
  guesses: [
    { ask: "The wind blows twice as fast. Does the difference between the water levels double?", from: { U: 25, rho: 1.21, P: 101.3 }, to: { U: 50, rho: 1.21, P: 101.3 }, tell: "It becomes four times as large: 15.4 cm instead of 3.86 cm. The speed is squared in the formula." },
    { ask: "The pressure of the air drops from 101.3 to 80 kPa, with the same density and wind. What do the water levels do?", from: { U: 40, rho: 1.21, P: 101.3 }, to: { U: 40, rho: 1.21, P: 80 }, tell: "Nothing. The pressure of the air itself pushes on both arms alike. Only the extra pressure from stopping the air shows." },
  ],
};

/** Velocity round a cylinder of radius a at a distance s and an angle phi, for a stream U, with a circulation. */
export const past = (U: number, a: number, s: number, phi: number, G = 0): P => [U * (1 - (a * a) / (s * s)) * Math.cos(phi), -U * (1 + (a * a) / (s * s)) * Math.sin(phi) + G / (TAU * s)];
const pastXY = (a: number, G: number) => (x: number, y: number): P => { const s = Math.max(a, Math.hypot(x, y)), f = Math.atan2(y, x), [u, w] = past(1, a, s, f, G); return [u * Math.cos(f) - w * Math.sin(f), u * Math.sin(f) + w * Math.cos(f)]; };
const probe = (v: Values): P => { const [a, b] = past(v.U, v.a, v.s, v.phi * DEG), tidy = (q: number): number => (Math.abs(q) < 1e-12 ? 0 : q); return [tidy(a), tidy(b)]; };
const PC = { x: 180, y: 130, k: 8.4 };
const cylinder: Live = {
  id: "past-cylinder", entries: ["cylinder-flow-radial", "cylinder-flow-tangential"], title: "Feel the stream round a post", w: 360, h: 240, moves: true,
  caption: "A round post stands in a stream that comes from the left, seen from above and to scale. Drag the ring to measure the velocity (navy) there. Brown is its part straight away from the axis, green its part round the axis, anticlockwise. The dashed line shows the distance s and the angle φ. The dots drift 10 times slower than real. The fluid has no viscosity and does not circulate; behind a real post there would be eddies.",
  controls: [
    { s: "phi", name: "angle from the direction of the stream", unit: "deg", min: 0, max: 360, step: 1, start: 130 },
    { s: "s", name: "distance from the axis", unit: "cm", min: 5, max: 12, step: 0.1, start: 7 },
    { s: "a", name: "radius of the post", unit: "cm", min: 1, max: 5, step: 0.1, start: 4 },
    { s: "U", name: "speed of the stream far away", unit: "m/s", min: 0.1, max: 1, step: 0.05, start: 0.5 },
  ],
  finds: { "cylinder-flow-radial": (v) => probe(v)[0], "cylinder-flow-tangential": (v) => probe(v)[1] },
  draw(v, t) {
    const { x: cx, y: cy, k } = PC, f = v.phi * DEG, c: P = [Math.cos(f), Math.sin(f)], x = cx + v.s * k * c[0], y = cy - v.s * k * c[1], [us, up] = probe(v), S = 52;
    let s = clip("post", 0, 24, 360, 216, ways(cx, cy, [3, 18, 35, 54, 75, 98, -3, -18, -35, -54, -75, -98].map((q) => trace(pastXY(v.a * k, 0), -192, q, 4, 184)), 11, (t * v.U * 10 * k) / 4)) + dot(cx, cy, v.a * k, "pp-block");
    s += line(cx, cy, 352, cy, "pp-thin pp-dots") + line(cx, cy, x, y, "pp-line pp-dash") + dot(cx, cy, 2.5, "pp-line pp-full");
    const arrowTo = (dx: number, dy: number, cls: string): string => (Math.hypot(dx, dy) * S < 3 ? "" : arrow(x, y, x + dx * S, y - dy * S, cls, Math.min(9, Math.hypot(dx, dy) * S * 0.5)));
    s += arrowTo(us * c[0] - up * c[1], us * c[1] + up * c[0], "pp-a pp-thick") + arrowTo(us * c[0], us * c[1], "pp-b") + arrowTo(-up * c[1], up * c[0], "pp-c");
    const row = (i: number, cls: string, name: string, q: number): string => arrow(8 + i * 106, 12, 28 + i * 106, 12, cls, 8) + text(34 + i * 106, 17, `${name} ${say(q, "", 2)}`, "start", "pp-small");
    return s + row(0, "pp-b", "away", us) + row(1, "pp-c", "round", up) + row(2, "pp-a pp-thick", "speed", Math.hypot(us, up)) + text(354, 17, "m/s", "end", "pp-small") + `<rect x="4" y="206" width="58" height="32" fill="#fff" fill-opacity="0.85"/>` + ruler(12, 232, 5 * k, "5 cm");
  },
  says(v) {
    const [us, up] = probe(v), r = Math.hypot(us, up) / v.U;
    if (r < 0.02) return "Here the stream is brought to rest, or almost. A little further round, it already slips past the post.";
    if (Math.abs(r - 1) <= 0.005) return `Here the fluid is about as fast as the stream far away${(v.a / v.s) ** 2 < 0.05 ? ". The post makes hardly any difference." : ", but it runs in another direction, because it has to go round the post."}`;
    return `Here the fluid moves at ${say(r * 100, "", 3)}% of the speed of the stream far away. ${r > 1 ? "It has to hurry past the sides." : "The post holds it up in front and behind."}`;
  },
  handle: { at: (v) => [PC.x + v.s * PC.k * Math.cos(v.phi * DEG), PC.y - v.s * PC.k * Math.sin(v.phi * DEG)], drag: (x, y, v) => ({ ...v, s: Math.hypot(x - PC.x, PC.y - y) / PC.k, phi: (Math.atan2(PC.y - y, x - PC.x) / DEG + 360) % 360 }) },
  guesses: [
    { ask: "Go right to the side of the post, where the stream squeezes past. How fast is it there?", from: { phi: 90, s: 12, a: 5, U: 0.5 }, to: { phi: 90, s: 5, a: 5, U: 0.5 }, tell: "Twice as fast as the stream far away: 1 m/s. In this ideal flow that is true for a post of any width." },
    { ask: "Now go to the point right in front of the post. How fast is the fluid there?", from: { phi: 90, s: 5, a: 5, U: 0.5 }, to: { phi: 180, s: 5, a: 5, U: 0.5 }, tell: "It stands still. The stream divides there. A little to either side it starts to move again." },
    { ask: "Stay beside the post, 12 cm from its axis, and swap a post of 5 cm radius for one of 2.5 cm. Does the extra speed halve?", from: { phi: 90, s: 12, a: 5, U: 0.5 }, to: { phi: 90, s: 12, a: 2.5, U: 0.5 }, tell: "It falls to a quarter, from 17% to 4% above that of the stream. The formula holds the square of a/s." },
  ],
};

export const lifts = ({ rho, U, Gamma }: Values): number => -rho * U * Gamma;
const lift: Live = {
  id: "circulating-air", entries: ["kutta-joukowski-lift"], title: "Let the air circulate", w: 360, h: 240, moves: true,
  caption: "Air streams from left to right past a long body, seen end-on, and also circulates round it. The brown arrow is the force on each metre of its length. The formula gives the same force for every shape, so a round bar of 1 m radius stands in for a wing here. The lines are computed for air without viscosity. The dots drift 20 times slower than real.",
  controls: [
    { s: "Gamma", name: "circulation (minus is clockwise)", unit: "m^2/s", min: -100, max: 100, step: 1, start: -60 },
    { s: "U", name: "speed of the stream", unit: "m/s", min: 10, max: 40, step: 1, start: 20 },
    { s: "rho", name: "density of the air", unit: "kg/m^3", min: 0.5, max: 1.3, step: 0.01, start: 1.21, marks: [["0 °C at sea level", 1.29]] },
  ],
  finds: { "kutta-joukowski-lift": lifts },
  draw(v, t) {
    const cx = 180, cy = 120, a = 26, G = (v.Gamma / v.U) * a, F = lifts(v), L = Math.abs(F) * 0.0165;
    let s = clip("lift", 0, 0, 360, 240, ways(cx, cy, range(-150, 150, 20).map((q) => trace(pastXY(a, G), -186, q, 4, 184)), 10, (t * v.U * a) / 80)) + dot(cx, cy, a, "pp-block");
    if (v.Gamma) { const q = Math.sign(v.Gamma), e = 0.5 + Math.abs(v.Gamma) / 60, p = range(Math.PI / 2, Math.PI / 2 + q * e, 16).map((u): P => [cx + 18 * Math.cos(u), cy - 18 * Math.sin(u)]), z = p[16], y = p[14]; s += path(p.slice(0, 15), "pp-a") + arrow(...y, ...z, "pp-a", 8); }
    if (L > 3) s += arrow(cx, cy, cx, cy - Math.sign(F) * L, "pp-b pp-thick", Math.min(12, L * 0.6)) + text(cx + a + 6, F > 0 ? Math.max(18, cy - L + 6) : Math.min(232, cy + L), `${say(Math.abs(F), "N")} on each metre`, "start", "pp-small pp-on");
    return s;
  },
  says(v) {
    const e = Math.abs(v.Gamma) / TAU;
    if (v.Gamma === 0) return "Without circulation the air passes above and below at the same speed, so nothing pushes the body up or down.";
    return `${v.Gamma < 0 ? "Above" : "Below"} the body the circulation runs with the stream, so the air is faster there; ${v.Gamma < 0 ? "below" : "above"} it is slower. The body is pushed ${v.Gamma < 0 ? "up" : "down"}, towards the faster air. At its surface the circulation alone gives ${say(e, "m/s")}.`;
  },
  guesses: [
    { ask: "Stop the circulation, but let the wind blow on. How much of the lift is left?", from: { Gamma: -60, U: 20, rho: 1.21 }, to: { Gamma: 0, U: 20, rho: 1.21 }, tell: "None. The flow is then the same above and below. In this formula a stream alone does not lift; it takes the difference that the circulation makes." },
    { ask: "Let the air circulate the other way round. What happens to the force?", from: { Gamma: -60, U: 20, rho: 1.21 }, to: { Gamma: 60, U: 20, rho: 1.21 }, tell: "It is just as large, but it points down: now the air is faster below." },
    { ask: "Double both the wind and the circulation. How much more lift?", from: { Gamma: -40, U: 15, rho: 1.21 }, to: { Gamma: -80, U: 30, rho: 1.21 }, tell: "Four times as much. The force is proportional to each of the two." },
  ],
};

export const shed = ({ St, L, V }: Values): number => (St * V) / (L / 1000);
const eddies: Live = {
  id: "eddies", entries: ["strouhal-number"], title: "Count the eddies behind a wire", w: 360, h: 226, unit: "Hz", moves: true, beyond: ["strouhal-number"],
  caption: "A wire or bar, seen end-on, in a wind from the left. Eddies break away in turn above and below it, and turn in opposite directions. Sizes and distances are to one scale, but the eddies are sketches. They are drawn as drifting with the speed of the wind, which is a simplification. Play runs 1000 times slower than real.",
  controls: [
    { s: "V", name: "speed of the wind", unit: "m/s", min: 2, max: 20, step: 0.5, start: 10 },
    { s: "L", name: "thickness of the wire", unit: "mm", min: 2, max: 16, step: 0.5, start: 8 },
    { s: "St", name: "Strouhal number", unit: "", min: 0.15, max: 0.3, step: 0.01, start: 0.2, more: true, marks: [["Round cylinder", 0.2]] },
  ],
  still: 0.3,
  finds: { "strouhal-number": shed },
  draw(v, t) {
    const cy = 92, x0 = 56, k = 3.2, D = v.L * k, gap = D / v.St, now = (t * v.V * k) / gap, r = D * 0.55;
    let s = "";
    for (const [j, side] of [1, -1].entries()) for (let q = (now + j / 2) % 1; x0 + D + q * gap < 370 + r; q++) {
      const x = x0 + D * 0.9 + q * gap, g = r * smooth(q * 1.6 + 0.25), y = cy - side * D * 0.7;
      if (g > 2) { const p = range(0, 1, 26).map((u): P => { const a = side * -(u * 9.5) + 1.2; return [x + g * u * Math.cos(a), y - g * u * Math.sin(a)]; }); s += path(p, side > 0 ? "pp-a" : "pp-b"); const e = p[26], b = p[25], w = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1; s += arrow(e[0], e[1], e[0] + ((e[0] - b[0]) / w) * 6, e[1] + ((e[1] - b[1]) / w) * 6, side > 0 ? "pp-a" : "pp-b", 6); }
    }
    const shown = Math.min(gap, 296), cut = gap > 296;
    s = clip("eddies", 0, 0, 360, 176, s) + dot(x0, cy, D / 2, "pp-block") + arrow(4, 20, 8 + v.V * 3, 20, "pp-line", 8) + text(8, 40, "wind", "start", "pp-small");
    return s + (cut ? arrow(x0, 184, x0 + shown, 184, "pp-c") : line(x0, 184, x0 + gap, 184, "pp-c") + line(x0 + gap, 179, x0 + gap, 189, "pp-c")) + line(x0, 179, x0, 189, "pp-c") + text(cut ? 8 : x0, 208, `from eddy to eddy on one side: ${say(v.L / v.St, "mm")}${cut ? ", off the drawing" : ""}`, "start", "pp-small") + text(352, 20, `wire: ${say(v.L, "mm")}`, "end", "pp-small");
  },
  says(v) { const f = shed(v); return `Every ${say(1000 / f, "ms")} an eddy breaks away above and another one below. In that time the wind moves on by ${say(v.L / v.St, "mm")}, which is ${say(1 / v.St, "", 2)} times the thickness of the wire.`; },
  guesses: [
    { ask: "The wind blows twice as fast. Do the eddies follow each other more closely?", from: { V: 10, L: 8, St: 0.2 }, to: { V: 20, L: 8, St: 0.2 }, tell: "In time, yes: 500 instead of 250 a second. In space, no: in this drawing they are still 40 mm apart, because they also leave twice as fast." },
    { ask: "Take a wire half as thick. What happens to the rhythm?", from: { V: 10, L: 8, St: 0.2 }, to: { V: 10, L: 4, St: 0.2 }, tell: "It doubles, from 250 to 500 a second. The eddies are half as large and half as far apart, so twice as many pass each second." },
  ],
};

// ---------- waves on water ----------
export const deepSpeed = ({ g, lambda }: Values): number => Math.sqrt((g * lambda) / TAU);
const RACE = { m: 2.2, other: 10, x: 20, len: 320, fast: 2 };
const deepRace: Live = {
  id: "wave-race", entries: ["deep-water-wave-speed"], title: "Race a long wave against a short one", w: 360, h: 230, moves: true, still: 6,
  caption: "Two trains of waves on deep water, both to one scale from left to right. Their height is exaggerated. Above are your waves, below waves 10 m long. A flag rides on one crest of each, and both set out together. When one flag reaches the end, the race starts again. Play runs twice as fast as real. The water is deeper than half a wavelength, and the waves are low.",
  controls: [
    { s: "lambda", name: "wavelength of your waves", unit: "m", min: 2, max: 100, step: 1, start: 40 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
  ],
  finds: { "deep-water-wave-speed": deepSpeed },
  draw(v, t) {
    const { m, other, x, len, fast } = RACE, c = [deepSpeed(v), deepSpeed({ ...v, lambda: other })], end = len / (Math.max(...c) * m), now = (t * fast) % end;
    const lane = (y: number, L: number, q: number, name: string): string => {
      const px = L * m, A = Math.min(9, px / 14), at = x + q * now * m, wave = (X: number): number => y - A * Math.cos((TAU * (X - at)) / px);
      return area([[0, y + 34], ...range(0, 360, 240).map((X): P => [X, wave(X)]), [360, y + 34]], "pp-water") + curve(0, 360, wave, "pp-a", 300) + line(at, y - A, at, y - A - 24, "pp-line") + area([[at, y - A - 24], [at + 13, y - A - 19], [at, y - A - 14]], "pp-area-b") + dot(at, y - A, 4, "pp-b pp-full") + line(x, y + 40, at, y + 40, "pp-b pp-thick") + text(8, y - 38, `${name}: ${say(q, "m/s")}`, "start", "pp-small pp-on");
    };
    return lane(62, v.lambda, c[0], `yours, ${say(v.lambda, "m")}`) + lane(156, other, c[1], "10 m") + bar(RACE.x, 224, 20 * m) + text(RACE.x + 20 * m + 8, 226, "20 m", "start", "pp-small") + text(352, 226, `after ${say(now, "s", 2)}`, "end", "pp-small");
  },
  says(v) { const c = deepSpeed(v); return `At a fixed post, a crest of your waves passes every ${say(v.lambda / c, "s")}. ${v.lambda === 10 ? "Both trains are alike, so they keep level." : Math.abs(v.lambda - 10) < 0.1 ? "Both trains are almost alike, so they nearly keep level." : `${v.lambda > 10 ? "The longer waves are the faster ones" : "Your shorter waves fall behind"}: they have ${times(c / deepSpeed({ ...v, lambda: 10 }))} the speed of the 10 m waves.`}`; },
  guesses: [
    { ask: "Make your waves four times as long. How much faster do they run?", from: { lambda: 10, g: 9.8 }, to: { lambda: 40, g: 9.8 }, tell: "Twice as fast, not four times: the speed grows with the square root of the length. Long waves from a storm far away arrive first." },
    { ask: "The same waves on a sea with the Moon's gravity: do they run faster or slower?", from: { lambda: 40, g: 9.8 }, to: { lambda: 40, g: 1.62 }, tell: "Slower, at about 40% of the speed. Gravity pulls the crests down, and with a weaker pull the whole motion is slower." },
  ],
};

/** Angular frequency, and how the water moves at a height z above the bottom: sideways and up, as parts of the height of the wave. */
export const beat = ({ g, k, h }: Values): number => Math.sqrt(g * k * Math.tanh(k * h));
export const orbit = ({ k, h }: Values, z: number): P => { const s = Math.exp(k * h) - Math.exp(-k * h); return [(Math.exp(k * z) + Math.exp(-k * z)) / s, (Math.exp(k * z) - Math.exp(-k * z)) / s]; };
const orbits: Live = {
  id: "wave-orbits", entries: ["water-wave-dispersion"], title: "Does the wave feel the bottom?", w: 360, h: 226, moves: true, keeps: false,
  caption: "Waves run to the right over a level bottom. Lengths and depth are to one scale and Play is at true speed. The brown loops are the paths of bits of water, which go round and come back. The height of the waves and the size of the loops are exaggerated, all by the same factor in one drawing. The waves are low, and friction is left out.",
  controls: [
    { s: "k", name: "wave number, 2π divided by the wavelength", unit: "rad/m", min: 0.1, max: 1.5, step: 0.01, start: 0.25 },
    { s: "h", name: "depth of the water", unit: "m", min: 1, max: 20, step: 0.5, start: 12 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, more: true, marks: [["Earth", 9.8], ["Moon", 1.62]] },
  ],
  finds: { "water-wave-dispersion": beat },
  draw(v, t) {
    const m = 7, y0 = 34, bed = y0 + v.h * m, L = (TAU / v.k) * m, A = Math.min(9, L * 0.07, 13 * Math.tanh(v.k * v.h)), w = beat(v), ph = (x: number): number => (v.k * x) / m - w * t, wave = (x: number): number => y0 - A * Math.cos(ph(x));
    let s = area([[0, bed], ...range(0, 360, 240).map((x): P => [x, wave(x)]), [360, bed]], "pp-water") + curve(0, 360, wave, "pp-a", 300) + rect(0, bed, 360, Math.max(6, 178 - bed), "pp-block");
    const gap = Math.max(34, A * 3.4), rows = Math.max(1, Math.min(6, Math.floor((v.h * m) / 21)));
    let loops = "";
    for (let x = gap / 2; x < 360; x += gap) for (let i = 0; i <= rows; i++) {
      const z = v.h * (1 - i / rows), [a, b] = orbit(v, z).map((q) => q * A), y = bed - z * m, p = ph(x);
      if (a > 0.7) loops += path(range(0, TAU, 24).map((u): P => [x + a * Math.cos(u), y - b * Math.sin(u)]), "pp-b pp-faint");
      loops += dot(x - a * Math.sin(p), y - b * Math.cos(p), 2.2, "pp-b pp-full");
    }
    const X = Math.min(L, 330);
    return s + clip("orbits", 0, 0, 360, 186, loops) + bar(12, 200, X) + text(12, 220, `wavelength ${say(TAU / v.k, "m")}${L > 330 ? ", longer than the drawing" : ""}`, "start", "pp-small") + text(352, 220, `depth ${say(v.h, "m")}`, "end", "pp-small");
  },
  says(v) {
    const w = beat(v), low = 1 / Math.cosh(v.k * v.h), c = w / v.k, free = Math.tanh(v.k * v.h);
    return `A crest passes every ${say(TAU / w, "s")} and runs at ${say(c, "m/s")}. ` + (free > 0.995 ? "Near the bottom the water hardly moves, so the wave does not feel how deep it is." : `At the bottom the water ${low > 0.995 ? "swings sideways almost as far as" : `still swings ${low > 0.3 ? "" : "a little, "}by ${say(100 * low, "", 2)}% of its sideways swing`} at the surface, and the bottom slows the wave to ${say(100 * Math.sqrt(free), "", 3)}% of its speed on deep water.`);
  },
  guesses: [
    { ask: "Half of the water is taken away: 10 m of depth instead of 20 m, under waves 10 m long. Do the waves slow down?", from: { k: 0.63, h: 20, g: 9.8 }, to: { k: 0.63, h: 10, g: 9.8 }, tell: "No, nothing changes. The loops shrink so fast on the way down that these waves never reach the bottom, in either case." },
    { ask: "Now take waves 63 m long, and 2 m of water instead of 20 m. What happens to the loops and to the speed?", from: { k: 0.1, h: 20, g: 9.8 }, to: { k: 0.1, h: 2, g: 9.8 }, tell: "The loops turn into flat ovals, because water at the bottom can only move sideways. The crests run at less than half the speed, 4.4 instead of 9.7 m/s." },
    { ask: "On deep water, make the waves four times as short. Do four times as many pass each minute?", from: { k: 0.3, h: 20, g: 9.8 }, to: { k: 1.2, h: 20, g: 9.8 }, tell: "Only twice as many. There are four times as many crests in the same stretch of water, but they run at half the speed." },
  ],
};

export const longSpeed = ({ g, h }: Values): number => Math.sqrt(g * h);
const longWave: Live = {
  id: "long-wave", entries: ["shallow-water-wave-speed"], title: "Send a long wave across the sea", w: 360, h: 226, moves: true, keeps: true,
  caption: "Above: a cut through the sea, with its depth to scale. The cut is about 1000 km wide, so it is squeezed sideways, and very shallow water is too thin to show. A long, low wave crosses it, drawn far too high and too short. Below: how far it gets in one hour, on a map scale. Dotted is the wave with the values you kept. In Play, one second stands for ten minutes. The wave must be much longer than the water is deep.",
  controls: [
    { s: "h", name: "depth of the water", unit: "m", min: 10, max: 6000, step: 10, start: 4000 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
  ],
  still: 1.5,
  finds: { "shallow-water-wave-speed": longSpeed },
  draw(v, t, kept) {
    const y0 = 34, m = 0.018, bed = y0 + v.h * m, k = 0.34, c = longSpeed(v) * 3.6, at = 12 + ((c / 6) * t * k) % 336, hump = (x: number, a: number): number => y0 - 13 * Math.exp(-(((x - a) / 16) ** 2));
    let s = area([[0, bed], ...range(0, 360, 120).map((x): P => [x, hump(x, at)]), [360, bed]], "pp-water") + curve(0, 360, (x) => hump(x, at), "pp-a") + rect(0, bed, 360, 150 - bed, "pp-block") + arrow(at + 6, y0 - 22, at + 16 + c * 0.03, y0 - 22, "pp-b", 8);
    s += post(330, bed, bed - y0, "") + (bed - y0 > 20 ? text(320, (bed + y0) / 2 + 5, say(v.h, "m"), "end", "pp-small pp-on") : text(320, bed + 18, say(v.h, "m"), "end", "pp-small"));
    s += arrow(12, 186, 12 + c * k, 186, "pp-b pp-thick", 10) + text(12, 174, `in one hour: ${say(c, "km")}`, "start", "pp-small") + line(12, 200, 12 + 900 * k, 200, "pp-line") + [0, 300, 600, 900].map((q) => line(12 + q * k, 196, 12 + q * k, 204, "pp-line") + text(12 + q * k, 220, `${q}${q === 900 ? " km" : ""}`, "middle", "pp-small")).join("");
    if (kept) { const a = 12 + ((longSpeed(kept) * 3.6) / 6) * t * k, b = y0 + kept.h * m; s += (a < 348 ? curve(Math.max(0, a - 34), Math.min(360, a + 34), (x) => hump(x, a), "pp-line pp-kept", 30) : "") + line(0, b, 300, b, "pp-line pp-kept") + line(12 + longSpeed(kept) * 3.6 * k, 178, 12 + longSpeed(kept) * 3.6 * k, 194, "pp-line pp-kept"); }
    return s;
  },
  says(v) { const c = longSpeed(v); return `It runs at ${say(c * 3.6, "km/h")} and needs ${say(5e6 / c / 3600, "h")} for 5000 km. How long the wave is does not matter, as long as it is far longer than the depth.`; },
  guesses: [
    { ask: "The wave comes from 4000 m deep water to 1000 m. How much speed does it lose?", from: { h: 4000, g: 9.8 }, to: { h: 1000, g: 9.8 }, tell: "Half: it falls from 713 to 356 km/h. A quarter of the depth gives half the speed, because of the square root." },
    { ask: "And near the shore, where the water is only 10 m deep?", from: { h: 4000, g: 9.8 }, to: { h: 10, g: 9.8 }, tell: "About 36 km/h, a twentieth of its speed at 4000 m. The back of the wave is still in deeper water and faster, so the wave gets shorter as it comes in." },
  ],
};

/** The two parts of the square of the speed: from gravity and from surface tension. k in rad/cm, T in mN/m. */
export const pulls = ({ g, k, T, rho }: Values): P => [g / (k * 100), ((T / 1000) * k * 100) / rho];
export const rippleSpeed = (v: Values): number => Math.sqrt(pulls(v)[0] + pulls(v)[1]);
/** The wavelength in cm and the speed in cm/s of the slowest wave. */
export const slowest = ({ g, T, rho }: Values): P => [TAU * Math.sqrt(T / 1000 / (rho * g)) * 100, Math.sqrt(2 * Math.sqrt((g * T) / 1000 / rho)) * 100];
const ripples: Live = {
  id: "ripples", entries: ["gravity-capillary-wave-speed"], title: "Find the slowest wave on water", w: 360, h: 240, unit: "cm/s", moves: true, keeps: true,
  caption: "Above: waves on deep water, with their length to scale and their height exaggerated. The brown dot rides on one crest. Play runs 5 times slower than real. Below: the speed for every wavelength. The dashed line is what gravity alone would give, the dotted one what surface tension alone would give.",
  controls: [
    { s: "k", name: "wave number, 2π divided by the wavelength", unit: "rad/cm", min: 0.6, max: 20, step: 0.1, start: 1.2 },
    { s: "T", name: "surface tension", unit: "mN/m", min: 15, max: 80, step: 0.01, start: 71.99, marks: [["Water at 25 °C", 71.99]] },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
    { s: "rho", name: "density of the liquid", unit: "kg/m^3", min: 700, max: 1100, step: 10, start: 1000, more: true, marks: [["Water", 1000]] },
  ],
  finds: { "gravity-capillary-wave-speed": (v) => rippleSpeed(v) * 100 },
  draw(v, t, kept) {
    const m = 32, c = rippleSpeed(v) * 100, L = TAU / v.k, A = Math.min(9, L * m * 0.12), at = 12 + ((c * m * t) / 5) % 336, y = 34, wave = (x: number): number => y - A * Math.cos((TAU * (x - at)) / (L * m)), X = (q: number): number => 44 + q * 28, Y = (q: number): number => 214 - q * 1.75, box0 = (f: (k: number) => number, cls: string): string => { const p = range(0.25, 10.5, 200).map((q): P => [X(q), Y(f(TAU / q) * 100)]).filter((a) => a[1] > 106); return path(p, cls); };
    let s = area([[0, 72], ...range(0, 360, 360).map((x): P => [x, wave(x)]), [360, 72]], "pp-water") + curve(0, 360, wave, "pp-a", 720) + dot(at, y - A, 4.5, "pp-b pp-full") + bar(12, 92, m) + text(12 + m + 8, 96, "1 cm", "start", "pp-small");
    s += arrow(X(0), Y(0), 352, Y(0), "pp-thin", 7) + arrow(X(0), Y(0), X(0), 98, "pp-thin", 7) + [0, 20, 40, 60].map((q) => text(X(0) - 6, Y(q) + 5, String(q), "end", "pp-small")).join("") + [2, 4, 6, 8, 10].map((q) => line(X(q), Y(0), X(q), Y(0) + 4, "pp-line") + text(X(q), 232, `${q}${q === 10 ? " cm" : ""}`, "middle", "pp-small")).join("") + text(X(0) + 6, 110, "cm/s", "start", "pp-small pp-on");
    s += box0((k) => Math.sqrt(pulls({ ...v, k })[0]), "pp-thin pp-dash") + box0((k) => Math.sqrt(pulls({ ...v, k })[1]), "pp-line pp-dots") + box0((k) => rippleSpeed({ ...v, k }), "pp-a");
    if (kept) s += box0((k) => rippleSpeed({ ...kept, k }), "pp-thin pp-kept");
    const [l0, c0] = slowest(v);
    return s + line(X(l0), Y(c0) + 4, X(l0), Y(c0) + 14, "pp-c pp-thick") + dot(X(L), Y(c), 5.5, "pp-b pp-full");
  },
  says(v) {
    const L = TAU / v.k, [l0, c0] = slowest(v), [a, b] = pulls(v), who = a > 1.5 * b ? "Here gravity does most of the work of flattening the crests." : b > 1.5 * a ? "Here surface tension does most of the work: such short waves are ripples." : "Here gravity and surface tension share the work.";
    return `The wavelength is ${say(L, "cm")}. ${who} No wave on this liquid is slower than ${say(c0, "cm/s")}, at ${say(l0, "cm")} (green mark).`;
  },
  guesses: [
    { ask: "Shorten the waves from 5 cm to 1.7 cm, and then to a third of a centimetre. Do they get slower and slower?", from: { k: 1.2, T: 71.99, g: 9.8, rho: 1000 }, to: { k: 18.5, T: 71.99, g: 9.8, rho: 1000 }, tell: "First slower, then faster again: 30 cm/s at 5 cm, 23 cm/s at 1.7 cm and 37 cm/s at the end. Surface tension takes over from gravity." },
    { ask: "Halve the surface tension. Does that slow a wave of 5 cm?", from: { k: 1.2, T: 72, g: 9.8, rho: 1000 }, to: { k: 1.2, T: 36, g: 9.8, rho: 1000 }, tell: "Hardly: by 2.4%. At this length gravity does nearly all the work. Only the shorter ripples get much slower." },
  ],
};

// ---------- a drop on a table ----------
export const bond = ({ rho, g, L, sigma }: Values): number => (rho * g * (L / 1000) ** 2) / (sigma / 1000);
const EDGE = 150 * DEG; // the angle at which the drop meets the table
/** Outline of a lying drop from its top, for a curvature 2/b there; lengths in units of L. */
function outline(Bo: number, b: number): { pts: P[]; vol: number } {
  const pts: P[] = [[0, 0]], ds = 0.02; let [x, z, f, vol] = [0, 0, 0, 0];
  while (f < EDGE && pts.length < 900) { const bend = (X: number, Z: number, F: number): number => 2 / b + Bo * Z - (X < 1e-9 ? 1 / b : Math.sin(F) / X), k = bend(x, z, f), fm = f + (k * ds) / 2, km = bend(x + (Math.cos(f) * ds) / 2, z + (Math.sin(f) * ds) / 2, fm), dx = Math.cos(fm) * ds; vol += Math.PI * (x + dx / 2) ** 2 * Math.sin(fm) * ds; x += dx; z += Math.sin(fm) * ds; f += km * ds; pts.push([x, z]); }
  return { pts, vol: f < EDGE ? Infinity : vol };
}
/** The drop that holds as much as a ball of radius 1. */
export function lying(Bo: number): P[] { const e = root((q) => outline(Bo, Math.exp(q)).vol - (4 / 3) * Math.PI, -0.7, 60); return outline(Bo, Math.exp(e)).pts; }
const drop: Live = {
  id: "drop", entries: ["bond-number"], title: "When does a drop go flat?", w: 360, h: 200, moves: false, keeps: true,
  caption: "A drop on a table that it hardly wets, seen from the side and to scale. The shape is computed: at every place the pull of the curved surface balances the pressure inside. The size L is the radius that the drop would have as a ball (dashed). It is taken to meet the table at an angle of 150° inside the drop.",
  controls: [
    { s: "L", name: "size of the drop (radius as a ball)", unit: "mm", min: 0.5, max: 5, step: 0.1, start: 3 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 1, max: 10, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] },
    { s: "sigma", name: "surface tension", unit: "mN/m", min: 20, max: 500, step: 0.01, start: 71.99, marks: [["Water at 25 °C", 71.99], ["Mercury at 25 °C", 458.48]] },
    { s: "rho", name: "density of the liquid", unit: "kg/m^3", min: 700, max: 14000, step: 100, start: 1000, marks: [["Water", 1000], ["Mercury", 13600]] },
  ],
  finds: { "bond-number": bond },
  draw(v, _t, kept) {
    const cx = 180, y = 150, k = 11, shape = (w: Values): P[] => { const p = lying(bond(w)), u = w.L * k, top = p[p.length - 1][1], r = p.map(([a, z]): P => [cx + a * u, y - (top - z) * u]); return [...[...r].reverse().map(([a, b]): P => [2 * cx - a, b]), ...r]; };
    const p = shape(v), high = y - Math.min(...p.map((q) => q[1])), wide = Math.max(...p.map((q) => q[0])) - cx;
    let s = area(p, "pp-water") + dot(cx, y - v.L * k, v.L * k, "pp-thin pp-dash") + path([...p, p[0]], "pp-a") + rect(0, y, 360, 8, "pp-block");
    if (kept) s += path(shape(kept), "pp-line pp-kept");
    return s + bar(14, 188, 5 * k) + text(14 + 5 * k + 8, 192, "5 mm", "start", "pp-small") + text(352, 192, `${say((2 * wide) / k, "mm")} wide, ${say(high / k, "mm")} high`, "end", "pp-small");
  },
  says(v) { const b = bond(v); return b < 0.2 ? "Surface tension wins easily: the drop is nearly a ball." : b < 1.5 ? "The weight begins to press the drop flat, but surface tension still holds it together in a dome." : `The weight wins: the drop spreads out. ${b > 10 ? "Added liquid would now make the puddle wider, but hardly any higher." : "A larger drop would be flatter still."}`; },
  guesses: [
    { ask: "Take a drop a third as large. Is it only smaller, or also rounder?", from: { L: 3, g: 9.8, sigma: 71.99, rho: 1000 }, to: { L: 1, g: 9.8, sigma: 71.99, rho: 1000 }, tell: "Rounder. The number falls to a ninth, because it holds the square of the size. That is why small drops are nearly balls." },
    { ask: "Take the large drop to the Moon. What does it look like there?", from: { L: 5, g: 9.8, sigma: 71.99, rho: 1000 }, to: { L: 5, g: 1.62, sigma: 71.99, rho: 1000 }, tell: "It stands up into a dome. It weighs only a sixth as much there, but its surface pulls as hard as before." },
    { ask: "Mercury has over six times the surface tension of water. Is a drop of it rounder than one of water?", from: { L: 3, g: 9.8, sigma: 71.99, rho: 1000 }, to: { L: 3, g: 9.8, sigma: 458.48, rho: 13600 }, tell: "No, it is flatter. Mercury is also 13.6 times as dense, and the weight grows by more than the surface tension does." },
  ],
};

// ---------- a shock wave ----------
/** Behind a straight shock, as parts of what comes in: density, pressure, and the Mach number there. */
export function jump({ M_1: M, gamma: g }: Values): { rho: number; p: number; M: number } {
  const q = M * M; return { rho: ((g + 1) * q) / ((g - 1) * q + 2), p: (2 * g * q - g + 1) / (g + 1), M: Math.sqrt((q + 2 / (g - 1)) / (((2 * g) / (g - 1)) * q - 1)) };
}
/** From one value to another, with its name and unit. */
const fromTo = (name: string, a: number, b: number, unit: string): string => text(352, 222, `${name}: ${say(a)} → ${say(b, unit)}`, "end", "pp-small");
const shock = (l: Pick<Live, "id" | "title" | "finds" | "guesses" | "unit">, more: Live["controls"], own?: "rho" | "p"): Live => ({
  ...l, entries: Object.keys(l.finds), w: 360, h: 232, moves: true, still: 0,
  caption: "Gas streams from the left into a shock wave (brown line) that stands straight across the flow, seen from the shock. Each dot is the same amount of gas, so crowding shows the density. The arrows show the two speeds on one scale; the dots move in the same proportion, but far slower than real. The Mach numbers under them compare each speed with that of sound there, which is higher behind the shock. Bars: behind the shock, compared with 1 in front. The gas is ideal, with specific heats that do not change, and no heat enters or leaves.",
  controls: [
    { s: "M_1", name: "Mach number in front of the shock", unit: "", min: 1, max: 5, step: 0.05, start: 2, marks: [["SR-71 Blackbird", 2.85]] },
    ...more,
    { s: "gamma", name: "ratio of the specific heats of the gas", unit: "", min: 1.2, max: 1.7, step: 0.01, start: 1.4, more: true, marks: [["Air", 1.4]] },
  ],
  draw(v, t) {
    const j = jump(v), xs = 190, u1 = v.M_1 * 26, u2 = u1 / j.rho, step = 45, now = (t * u1) % step, tone = (r: number): string => Math.min(0.5, 0.05 * r).toFixed(3);
    let s = `<rect x="0" y="8" width="${xs}" height="96" class="pp-dense" fill-opacity="${tone(1)}"/><rect x="${xs}" y="8" width="${360 - xs}" height="96" class="pp-dense" fill-opacity="${tone(j.rho)}"/>`;
    for (let r = 0; r < 10; r++) for (let i = -6; i < 45; i++) { const q = i * step + now + ((r * 17) % 45), x = xs + (q < 0 ? q : q / j.rho); if (x > 3 && x < 357) s += dot(x, 15 + r * 9.2, 1.8, "pp-a pp-full"); }
    s += line(xs, 2, xs, 110, "pp-b pp-thick") + arrow(20, 122, 20 + u1, 122, "pp-a", 8) + arrow(204, 122, 206 + u2, 122, "pp-a", Math.min(8, u2 * 0.4)) + text(20, 142, `Mach ${say(v.M_1, "", 3)}`, "start", "pp-small") + text(204, 142, `Mach ${say(j.M, "", 3)}`, "start", "pp-small");
    const bars = (y: number, name: string, r: number, cls: string): string => text(8, y + 13, name, "start", "pp-small") + rect(70, y, r * 7.4, 16, cls) + rect(70, y, 7.4, 16, "pp-frame") + text(76 + r * 7.4, y + 13, `× ${say(r, "", 3)}`, "start", "pp-small");
    return s + bars(160, "density", j.rho, "pp-a pp-full") + bars(184, "pressure", j.p, "pp-b pp-full") + text(8, 222, "outlined: in front (1)", "start", "pp-small") + (own ? fromTo(own === "p" ? "pressure" : "density", v[more[0].s], v[more[0].s] * j[own], more[0].unit) : "");
  },
  says(v) {
    const j = jump(v), top = (v.gamma + 1) / (v.gamma - 1);
    return v.M_1 === 1 ? "At exactly the speed of sound there is no jump at all: nothing changes." : v.M_1 < 1.005 ? "So close to the speed of sound there is hardly any jump: almost nothing changes." : `The gas comes in faster than sound and leaves slower than sound, at ${say(100 / j.rho, "", 3)}% of the speed it had. No shock can squeeze this gas to more than ${say(top, "", 3)} times its density. The pressure has no such limit.`;
  },
});
const G = { gamma: 1.4 };
const shockDensity = shock({
  id: "shock-density", title: "How far can a shock squeeze a gas?", finds: { "normal-shock-density": (v) => v.rho_1 * jump(v).rho },
  guesses: [
    { ask: "Mach 3 already squeezes air to 3.86 times its density. What does Mach 5 do?", from: { M_1: 3, rho_1: 1, ...G }, to: { M_1: 5, rho_1: 1, ...G }, tell: "Only 5 times. The pressure almost triples, but the shock also heats the gas, and hot gas resists squeezing. Air never gets beyond 6 times." },
    { ask: "Let thin air come in, with a quarter of the density. Is it squeezed by a different factor?", from: { M_1: 3, rho_1: 1, ...G }, to: { M_1: 3, rho_1: 0.25, ...G }, tell: "No, the factor is the same, 3.86. Only the Mach number and the kind of gas decide it." },
  ],
}, [{ s: "rho_1", name: "density in front of the shock", unit: "kg/m^3", min: 0.1, max: 1.3, step: 0.01, start: 1.2, marks: [["Air at 0 °C and sea level", 1.29]] }], "rho");
const shockPressure = shock({
  id: "shock-pressure", title: "Feel the jump in pressure", finds: { "normal-shock-pressure": (v) => v.p_1 * jump(v).p }, unit: "kPa",
  guesses: [
    { ask: "Double the Mach number from 2 to 4. Does the jump in pressure double?", from: { M_1: 2, p_1: 50, ...G }, to: { M_1: 4, p_1: 50, ...G }, tell: "It goes from 4.5 times to 18.5 times, about four times as much. The Mach number is squared in the formula." },
    { ask: "Now start just above the speed of sound, at Mach 1.1. How strong is the shock?", from: { M_1: 2, p_1: 50, ...G }, to: { M_1: 1.1, p_1: 50, ...G }, tell: "Weak: the pressure rises by about a quarter. At exactly Mach 1 the jump disappears." },
  ],
}, [{ s: "p_1", name: "pressure in front of the shock", unit: "kPa", min: 5, max: 100, step: 1, start: 50 }], "p");
const shockMach = shock({
  id: "shock-speed", title: "From faster than sound to slower than sound", finds: { "normal-shock-mach-number": (v) => jump(v).M },
  guesses: [
    { ask: "Let the gas come in faster, at Mach 4 instead of 1.5. Does it also leave faster, as a Mach number?", from: { M_1: 1.5, ...G }, to: { M_1: 4, ...G }, tell: "No, the Mach number behind the shock falls, from 0.70 to 0.43. A stronger shock also makes the gas hotter, and sound is faster in hot gas." },
    { ask: "Is there any speed at which the gas is still faster than sound behind the shock? Try Mach 1.05.", from: { M_1: 2, ...G }, to: { M_1: 1.05, ...G }, tell: "No. It leaves at Mach 0.95, still slower than sound. Behind a shock that stands straight across the flow it is always so." },
  ],
}, []);

// ---------- pipes and pumps ----------
export const lost = ({ f, L, D, V, g }: Values): number => (((f * L) / D) * V * V) / (2 * g);
const pipeLoss: Live = {
  id: "pipe-friction", entries: ["darcy-weisbach"], title: "Watch the pressure run out along a pipe", w: 360, h: 240, moves: true, keeps: true,
  caption: "A level pipe with open tubes standing on it. The water climbs in each tube to a height that shows the pressure below it. The brown line joins these heights, and its fall (green bar) is the head lost to friction. The heights, the length and the width of the pipe each have their own scale, and the water in the first tube is always drawn at the same height. Play is at 5 times the true speed. Only friction with the wall is counted.",
  controls: [
    { s: "V", name: "average speed of the water", unit: "m/s", min: 0, max: 3, step: 0.01, start: 2.5 },
    { s: "D", name: "inside diameter", unit: "m", min: 0.1, max: 0.6, step: 0.01, start: 0.15 },
    { s: "L", name: "length of the pipe", unit: "m", min: 10, max: 100, step: 1, start: 100 },
    { s: "f", name: "friction factor", unit: "", min: 0.01, max: 0.04, step: 0.0001, start: 0.02 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 9.81, max: 9.81, step: 0.01, start: 9.81, more: true },
  ],
  finds: { "darcy-weisbach": lost },
  draw(v, t, kept) {
    const x0 = 34, m = 2.9, k = 7.6, y0 = 22, cy = 196, r = (v.D * 50) / 2, x1 = x0 + v.L * m, h = lost(v), y = (x: number): number => y0 + ((h * (x - x0)) / (x1 - x0)) * k;
    let s = rect(x0, cy - r, x1 - x0, 2 * r, "pp-water") + line(x0, y0, 330, y0, "pp-thin pp-dash");
    for (const q of [...[0, 20, 40, 60, 80].filter((w) => w < v.L - 6), v.L]) { const x = x0 + q * m, a = q === 0 ? 4 : q === v.L ? -4 : 0; s += rect(x + a - 4, y(x), 8, cy - r - y(x), "pp-water") + line(x + a - 4, y0 - 6, x + a - 4, cy - r, "pp-line") + line(x + a + 4, y0 - 6, x + a + 4, cy - r, "pp-line"); }
    for (let i = 0; i * 18 < x1 - x0; i++) { const W = Math.ceil((x1 - x0) / 18) * 18, q = (i * 18 + t * 5 * v.V * m) % W; if (q < x1 - x0 - 2) s += dot(x0 + q, cy + (i % 2 ? 0.45 : -0.45) * r, 1.8, "pp-a pp-full"); }
    s += line(x0, cy - r, x1, cy - r, "pp-ground") + line(x0, cy + r, x1, cy + r, "pp-ground") + line(x0, y(x0), x1, y(x1), "pp-b");
    if (kept) { const e = x0 + kept.L * m; s += line(x0, y0, e, y0 + lost(kept) * k, "pp-line pp-kept"); }
    if (h * k > 4) s += line(x1 + 8, y0, x1 + 8, y(x1), "pp-c pp-thick");
    return s + bar(x0, 230, 20 * m) + text(x0 + 20 * m + 8, 235, "20 m along the pipe", "start", "pp-small") + post(16, 176, 5 * k, "") + text(2, 168 - 5 * k, "5 m", "start", "pp-small pp-on");
  },
  says(v) { const h = lost(v); return h === 0 ? "The water stands still, so nothing is lost: it stands equally high in all tubes." : `The pipe loses ${say((100 * h) / v.L, "m", 2)} of head in every 100 m. At half this speed it would lose only a quarter, if f stays the same.`; },
  guesses: [
    { ask: "Pump the water through at half the speed. How much of the loss is left?", from: { V: 3, D: 0.2, L: 100, f: 0.02, g: 9.81 }, to: { V: 1.5, D: 0.2, L: 100, f: 0.02, g: 9.81 }, tell: "A quarter: 1.15 m instead of 4.59 m. The speed is squared. (The friction factor is kept the same here. In a real pipe it can change a little.)" },
    { ask: "Send the same amount of water through a pipe half as wide. It must then run four times as fast. How much more head is lost?", from: { V: 0.7, D: 0.4, L: 100, f: 0.02, g: 9.81 }, to: { V: 2.8, D: 0.2, L: 100, f: 0.02, g: 9.81 }, tell: "32 times as much, at the same friction factor: 4.0 m instead of 12 cm. The speed gives a factor of 16, and the smaller diameter another 2." },
  ],
};

const turnsRatio = ({ n_1, n_2 }: Values): number => n_2 / n_1;
/** Flow, head and power at the second speed, as parts of those at the first. */
export const pumped = (v: Values): number[] => { const r = turnsRatio(v); return [r, r ** 2, r ** 3]; };
const pump = (at: number, c: Live["controls"][number], l: Pick<Live, "id" | "title" | "unit" | "guesses"> & { entry: string }): Live => ({
  id: l.id, title: l.title, unit: l.unit, guesses: l.guesses, entries: [l.entry], w: 360, h: 226, moves: true,
  caption: "The same centrifugal pump at two speeds, slowed down 60 times. The bars show the flow, the head and the power at the second speed, compared with 1 at the first speed, all on one scale. The three go together: they lead from one point on the pump's curve to the matching point on its new curve. Real pumps follow these laws closely, but not exactly.",
  controls: [
    { s: "n_2", name: "second speed", unit: "rev/min", min: 600, max: 3600, step: 10, start: 2700 },
    { s: "n_1", name: "first speed", unit: "rev/min", min: 1500, max: 3000, step: 10, start: 1800 },
    c,
  ],
  still: 0.4,
  finds: { [l.entry]: (v) => v[c.s] * pumped(v)[at] },
  draw(v, t) {
    const wheel = (cx: number, q: number, name: string): string => { const a = -(q / 60) * TAU * (t / 60); let s = dot(cx, 56, 40, "pp-water") + dot(cx, 56, 40, "pp-line"); for (let i = 0; i < 6; i++) { const b = a + (i * TAU) / 6; s += path(range(0, 1, 10).map((u): P => { const r = 9 + 27 * u, w = b + 1.1 * u; return [cx + r * Math.cos(w), 56 - r * Math.sin(w)]; }), i ? "pp-line" : "pp-b pp-thick"); } return s + dot(cx, 56, 7, "pp-block") + text(cx, 116, `${name}: ${say(q, "rev/min")}`, "middle", "pp-small"); };
    let s = wheel(90, v.n_1, "first") + wheel(270, v.n_2, "second");
    ["flow", "head", "power"].forEach((w, i) => { const r = pumped(v)[i], y = 136 + i * 24; s += text(8, y + 13, w, "start", "pp-small") + rect(54, y, r * 17, 16, i === at ? "pp-a pp-full" : "pp-area") + rect(54, y, 17, 16, "pp-frame") + text(60 + Math.max(r, 1) * 17, y + 13, `× ${say(r, "", 3)}`, "start", "pp-small"); });
    return s + text(8, 222, "outlined: first speed (1)", "start", "pp-small") + fromTo(["flow", "head", "power"][at], v[c.s], v[c.s] * pumped(v)[at], c.unit);
  },
  says(v) { const [r, , p] = pumped(v), one = Math.abs(r - 1) < 1e-9; return one ? "Both speeds are equal, so nothing changes." : Math.abs(r - 1) < 0.005 ? "The two speeds are almost equal, so hardly anything changes. Even the power changes by less than 2%." : `Each litre now takes ${times(p / r)} the energy. ${r < 1 ? `The pump moves ${say(100 * r, "", 3)}% of the water with ${say(100 * p, "", 3)}% of the power.` : `The pump moves ${times(r)} the water, but needs ${times(p)} the power.`}`; },
});
const pumps: Live[] = [
  pump(0, { s: "Q_1", name: "flow at the first speed", unit: "L/s", min: 1, max: 50, step: 1, start: 20 }, { id: "pump-flow", entry: "pump-affinity-flow", title: "Turn the pump faster: the flow", unit: "L/s", guesses: [
    { ask: "Turn the pump at half the speed. How much water does it move, and with how much power?", from: { n_1: 3000, n_2: 3000, Q_1: 20 }, to: { n_1: 3000, n_2: 1500, Q_1: 20 }, tell: "Half the water, but with only an eighth of the power. So the same amount of water takes twice as long and a quarter of the energy. This is for the matching point on the pump's curve; what a real pipe system allows can differ." },
    { ask: "You need 1.5 times the flow. By how much must the pump turn faster?", from: { n_1: 2000, n_2: 2000, Q_1: 20 }, to: { n_1: 2000, n_2: 3000, Q_1: 20 }, tell: "1.5 times. Each turn moves about the same amount of water. But look at the power: it is now 3.38 times as large." },
  ] }),
  pump(1, { s: "H_p_1", name: "head at the first speed", unit: "m", min: 1, max: 50, step: 1, start: 20 }, { id: "pump-head", entry: "pump-affinity-head", title: "Turn the pump faster: the head", unit: "m", guesses: [
    { ask: "The pump lifts water 20 m. Turn it twice as fast. What head does it give now?", from: { n_1: 1500, n_2: 1500, H_p_1: 20 }, to: { n_1: 1500, n_2: 3000, H_p_1: 20 }, tell: "80 m, four times as much. The water leaves the wheel twice as fast, and the head grows with the square of the speed." },
    { ask: "Slow the pump by a fifth. How much head is lost?", from: { n_1: 3000, n_2: 3000, H_p_1: 20 }, to: { n_1: 3000, n_2: 2400, H_p_1: 20 }, tell: "More than a third: 36%. The head falls to 0.8 × 0.8 = 0.64 of what it was, from 20 to 12.8 m." },
  ] }),
  pump(2, { s: "p_1", name: "power at the first speed", unit: "kW", min: 5, max: 100, step: 1, start: 45 }, { id: "pump-power", entry: "pump-affinity-power", title: "Turn the pump faster: the power", unit: "kW", guesses: [
    { ask: "Turn the pump twice as fast. How much more power does it need?", from: { n_1: 1800, n_2: 1800, p_1: 45 }, to: { n_1: 1800, n_2: 3600, p_1: 45 }, tell: "Eight times as much: 360 kW instead of 45 kW. It moves twice the water against four times the head." },
    { ask: "Turn it only a tenth slower. How much power do you save?", from: { n_1: 3000, n_2: 3000, p_1: 50 }, to: { n_1: 3000, n_2: 2700, p_1: 50 }, tell: "27%, for only 10% less water. The power goes with the cube: 0.9 × 0.9 × 0.9 = 0.729." },
  ] }),
];

/** Force on the water along x, in newtons (flow in L/s). */
export const turned = ({ rho, Q, V_2x, V_1x }: Values): number => ((rho * Q) / 1000) * (V_2x - V_1x);
const jet: Live = {
  id: "turned-jet", entries: ["momentum-force-on-flow"], title: "Turn a jet of water back", w: 360, h: 240, unit: "N", moves: true, keeps: true,
  caption: "A flat jet of water, seen from the side, slides along a curved plate that turns it. It keeps its speed, so only the direction changes. The brown arrow is the part of the plate's force on the water that lies along x; the water pushes back on the plate just as hard. The plate also pushes the water up or down, which is not drawn. x points to the right. Friction and weight are left out, and Play runs 100 times slower than real.",
  controls: [
    { s: "V_2x", name: "speed along x where the water leaves", unit: "m/s", min: -10, max: 10, step: 0.5, start: 0 },
    { s: "V_1x", name: "speed of the jet that arrives", unit: "m/s", min: 10, max: 20, step: 0.5, start: 14 },
    { s: "Q", name: "volume flow rate", unit: "L/s", min: 5, max: 30, step: 1, start: 20 },
    { s: "rho", name: "density of the fluid", unit: "kg/m^3", min: 700, max: 1100, step: 10, start: 1000, more: true, marks: [["Water", 1000], ["Sea water", 1030]] },
  ],
  finds: { "momentum-force-on-flow": turned },
  draw(v, t, kept) {
    const x = 196, y = 168, r = 46, way = (w: Values): { pts: P[]; a: number } => { const a = Math.acos(Math.max(-1, Math.min(1, w.V_2x / w.V_1x))), end: P = [x + r * Math.sin(a), y - r + r * Math.cos(a)]; return { a, pts: [[0, y], ...range(0, a, 30).map((q): P => [x + r * Math.sin(q), y - r + r * Math.cos(q)]), [end[0] + 260 * Math.cos(a), end[1] - 260 * Math.sin(a)]] }; };
    const { pts, a } = way(v), th = Math.max(3, (v.Q / v.V_1x) * 7), side = (q: number): P[] => pts.map((p, i) => { const b = i === 0 ? 0 : i === pts.length - 1 ? a : (a * (i - 1)) / 30; return [p[0] - Math.sin(b) * q, p[1] - Math.cos(b) * q]; }), F = turned(v), k = 0.14;
    let s = area([...side(0), ...side(th).reverse()], "pp-water") + path(side(th), "pp-a pp-faint") + path(range(-0.25, a, 30).map((q): P => [x + (r + 3) * Math.sin(q), y - r + (r + 3) * Math.cos(q)]), "pp-ground");
    if (kept) s += path(way(kept).pts, "pp-line pp-kept");
    // dots along the jet, at its speed; 6 drawing units for a centimetre
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const mid = side(th / 2); for (let q = (t * v.V_1x * 6) % 22; q < len[len.length - 1]; q += 22) { const i = len.findIndex((w) => w > q), u = (q - len[i - 1]) / (len[i] - len[i - 1]); s += dot(mid[i - 1][0] + (mid[i][0] - mid[i - 1][0]) * u, mid[i - 1][1] + (mid[i][1] - mid[i - 1][1]) * u, 2, "pp-a pp-full"); }
    s = clip("jet", 0, 0, 360, 240, s);
    if (Math.abs(F) * k > 3) s += arrow(x + 40, 212, x + 40 + F * k, 212, "pp-b pp-thick", Math.min(12, Math.abs(F) * k * 0.6)) + text(x + 48, 217, say(Math.abs(F), "N"), "start", "pp-small pp-on");
    return s + text(8, 234, "force of the plate on the water, along x", "start", "pp-small") + arrow(8, 146, 34, 146, "pp-a", 8) + text(40, 151, say(v.V_1x, "m/s"), "start", "pp-small pp-on");
  },
  says(v) {
    const a = Math.acos(v.V_2x / v.V_1x) / DEG, F = turned(v), stop = turned({ ...v, V_2x: 0 });
    if (Math.abs(F) < 1e-9) return "The water goes straight on, so the plate does not push it along x.";
    return `The jet is turned by ${say(a, "deg")}. ` + (Math.abs(v.V_2x) < 0.0051 * v.V_1x ? `${v.V_2x === 0 ? "All" : "Almost all"} of its motion along x is taken away.` : v.V_2x > 0 ? `It keeps part of its motion along x, so the force is only ${say((100 * F) / stop, "", 3)}% of what it takes to turn it by 90°.` : `The plate first takes away the motion along x and then sends the water back, which takes ${times(F / stop)} the force of a turn by 90°.`);
  },
  guesses: [
    { ask: "The plate turns the jet by 90°. Turn it right back instead. How much more force does that take?", from: { V_2x: 0, V_1x: 10, Q: 20, rho: 1000 }, to: { V_2x: -10, V_1x: 10, Q: 20, rho: 1000 }, tell: "Twice as much, 400 N instead of 200 N. The water must first lose its speed to the right and then gain the same speed to the left." },
    { ask: "Send the water twice as fast through the same nozzle, still turned by 90°. Does the force double?", from: { V_2x: 0, V_1x: 10, Q: 15, rho: 1000 }, to: { V_2x: 0, V_1x: 20, Q: 30, rho: 1000 }, tell: "It becomes four times as large, 600 N instead of 150 N. Twice as much water arrives each second, and each litre brings twice the speed." },
  ],
};

/** Force on a square gate in kilonewtons, and how far below its middle it acts, in metres. */
export const onGate = ({ gamma, h_c, A }: Values): number => (gamma * h_c * A) / 1000;
export const below = ({ h_c, A }: Values): number => A / (12 * h_c);
const gate: Live = {
  id: "gate", entries: ["hydrostatic-force-plane"], title: "Hold a gate shut under water", w: 360, h: 240, unit: "kN", moves: false, keeps: true,
  caption: "A square, upright gate in a wall, seen from the side and to scale. The blue arrows are the pressure of the water at each height. The brown arrow is the force of all of it together, drawn where it acts. The water is at rest. The pressure of the air is left out, because it pushes on both sides.",
  controls: [
    { s: "h_c", name: "depth of the middle of the gate", unit: "m", min: 1, max: 8, step: 0.1, start: 4 },
    { s: "A", name: "area of the gate", unit: "m^2", min: 0.5, max: 4, step: 0.05, start: 2 },
    { s: "gamma", name: "specific weight of the water", unit: "N/m^3", min: 9000, max: 11000, step: 1, start: 9793, more: true, marks: [["Water at 20 °C", 9793], ["Water at 100 °C", 9399]] },
  ],
  finds: { "hydrostatic-force-plane": onGate },
  draw(v, _t, kept) {
    const y0 = 22, m = 22.5, xw = 150, side = Math.sqrt(v.A), top = v.h_c - side / 2, F = onGate(v), k = 0.52, y = (h: number): number => y0 + h * m, p = (h: number): number => ((v.gamma * h) / 1000) * 1.15;
    let s = rect(0, y0, xw, 240 - y0, "pp-water") + line(0, y0, xw, y0, "pp-a") + rect(xw, 8, 12, y(top) - 8, "pp-block") + rect(xw, y(top + side), 12, 240 - y(top + side), "pp-block") + rect(xw + 2, y(top), 8, side * m, "pp-b pp-full");
    s += area([[xw, y(top)], [xw - p(top), y(top)], [xw - p(top + side), y(top + side)], [xw, y(top + side)]]);
    const c = Math.max(2, Math.round((side * m) / 9)); for (const f of range(0, 1, c)) { const h = top + f * side; if (p(h) > 2) s += arrow(xw - p(h), y(h), xw - 1, y(h), "pp-a", Math.min(6, p(h) * 0.6)); }
    s += line(xw - 4, y(v.h_c), xw + 28, y(v.h_c), "pp-thin pp-dash") + arrow(xw + 14, y(v.h_c + below(v)), xw + 18 + F * k, y(v.h_c + below(v)), "pp-b pp-thick", Math.min(12, 4 + F * 0.4));
    if (kept) { const q = onGate(kept) * k + xw + 18, a = y(kept.h_c + below(kept)); s += line(xw + 14, a, q, a, "pp-line pp-kept") + dot(q, a, 3, "pp-line pp-full"); }
    return s + post(8, y(8.5), 2 * m, "") + text(4, y(6.5) - 6, "2 m", "start", "pp-small pp-on") + text(xw + 20, 18, `gate: ${say(side, "m")} high`, "start", "pp-small");
  },
  says(v) { const d = below(v); return `It acts ${say(d * 100, "cm", 2)} below the middle of the gate, because the water presses harder further down. ${Math.sqrt(v.A) < 0.2 * v.h_c ? "This deep, the pressure is nearly the same all over the gate." : "Deeper down, this distance shrinks."} The force is as large as the weight of ${say(v.h_c * v.A, "m^3")} of this water.`; },
  guesses: [
    { ask: "Put the same gate twice as deep. How much more force does it have to hold?", from: { h_c: 3, A: 2, gamma: 9793 }, to: { h_c: 6, A: 2, gamma: 9793 }, tell: "Twice as much. The average pressure on it is the pressure at its middle, and that has doubled." },
    { ask: "Make the gate twice as high and twice as wide, with its middle at the same depth. What happens to the force?", from: { h_c: 5, A: 1, gamma: 9793 }, to: { h_c: 5, A: 4, gamma: 9793 }, tell: "It is four times as large. The pressure at the middle is the same, but it presses on four times the area." },
  ],
};

// ---------- open channels ----------
export const froudeOf = ({ V, g, D }: Values): number => V / Math.sqrt(g * D);
const upstream: Live = {
  id: "upstream", entries: ["froude-number"], title: "Can a ripple travel upstream?", w: 360, h: 226, moves: true, still: 0,
  caption: "A river from above, flowing to the right. At the brown dot, something taps the water every half second. Each tap sends out a ring that spreads at the speed √(gD) and drifts along with the river. Distances are to scale, and Play is at true speed. The rings stand for long, low waves in a rectangular channel, where D is the depth.",
  controls: [
    { s: "V", name: "speed of the river", unit: "m/s", min: 0, max: 8, step: 0.05, start: 1.5 },
    { s: "D", name: "depth of the water", unit: "m", min: 0.1, max: 3, step: 0.05, start: 1 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8, more: true },
  ],
  finds: { "froude-number": froudeOf },
  draw(v, t) {
    const x0 = 130, cy = 92, m = 16, c = Math.sqrt(v.g * v.D), F = froudeOf(v); let rings = "";
    for (let i = 0; i < 40; i++) { const a = (t % 0.5) + i * 0.5, r = c * a * m; if (r - v.V * a * m > 300) break; rings += dot(x0 + v.V * a * m, cy, r, "pp-front"); }
    let s = rect(0, 10, 360, 164, "pp-water") + clip("river", 0, 10, 360, 164, rings) + line(0, 10, 360, 10, "pp-ground") + line(0, 174, 360, 174, "pp-ground") + dot(x0, cy, 5, "pp-b pp-full");
    for (let i = 0; i < 9; i++) s += line((i * 40 + t * v.V * m) % 360, 20, Math.min(360, ((i * 40 + t * v.V * m) % 360) + 8), 20, "pp-line");
    if (F > 1) { const a = Math.asin(1 / F), L = 400; s += clip("wedge", 0, 10, 360, 164, [1, -1].map((q) => line(x0, cy, x0 + L * Math.cos(a), cy + q * L * Math.sin(a), "pp-b pp-dash")).join("")); }
    return s + (v.V > 0 ? arrow(12, 192, 14 + v.V * m, 192, "pp-a pp-thick", Math.min(10, 2 + v.V * 6)) : "") + text(20 + v.V * m, 197, "river", "start", "pp-small") + arrow(12, 212, 14 + c * m, 212, "pp-b pp-thick", 10) + text(20 + c * m, 217, "ripple in still water", "start", "pp-small") + bar(288, 206, 4 * m) + text(320, 199, "4 m", "middle", "pp-small");
  },
  says(v) {
    const F = froudeOf(v), c = Math.sqrt(v.g * v.D);
    if (v.V === 0) return `The water stands still, so the rings spread evenly to all sides, at ${say(c, "m/s")}.`;
    if (Math.abs(F - 1) < 0.01) return "The river is almost exactly as fast as the ripples. Upstream they hardly move: this is critical flow, or very close to it.";
    return F < 1 ? `Upstream, a ripple still gains ${say(c - v.V, "m/s")} on the river. News of an obstacle can travel upstream: the flow is subcritical.` : "Every ripple is swept away downstream and stays between the dashed lines. The water upstream gets no news of an obstacle: the flow is supercritical.";
  },
  guesses: [
    { ask: "The river keeps its speed of 2.5 m/s but gets shallower, from 1.5 m to 30 cm. Can ripples still run upstream?", from: { V: 2.5, D: 1.5, g: 9.8 }, to: { V: 2.5, D: 0.3, g: 9.8 }, tell: "No. In shallow water they are slower, only 1.7 m/s, so the river sweeps them away. The Froude number rises from 0.65 to 1.46." },
    { ask: "Double both the speed of the river and its depth. Does the number stay the same?", from: { V: 2, D: 0.8, g: 9.8 }, to: { V: 4, D: 1.6, g: 9.8 }, tell: "No, it rises from 0.71 to 1.01. Twice the depth makes the ripples only 1.41 times as fast. For the same number, twice the speed needs four times the depth." },
  ],
};

export const after = ({ y_1, Fr_1 }: Values): number => (y_1 * (Math.sqrt(1 + 8 * Fr_1 ** 2) - 1)) / 2;
/** Head lost in the jump, and the head that the water brings along, in metres. */
export const jumpLoss = (v: Values): P => { const b = after(v); return [(b - v.y_1) ** 3 / (4 * v.y_1 * b), v.y_1 * (1 + v.Fr_1 ** 2 / 2)]; };
const hydraulicJump: Live = {
  id: "water-jump", entries: ["hydraulic-jump-depth"], title: "Make the water jump", w: 360, h: 226, moves: true, keeps: true,
  caption: "Water runs from left to right along a level channel with upright sides. Depths are to scale. Fast, shallow water suddenly becomes slow and deep. The rough surface in between is only sketched, and so is its length. The arrows show the average speed on both sides, on one scale. Play runs 6 times slower than real.",
  controls: [
    { s: "Fr_1", name: "Froude number before the jump", unit: "", min: 1, max: 4, step: 0.01, start: 2.5 },
    { s: "y_1", name: "depth before the jump", unit: "m", min: 0.2, max: 0.7, step: 0.001, start: 0.5 },
  ],
  finds: { "hydraulic-jump-depth": after },
  draw(v, t, kept) {
    const bed = 172, m = 42, b = after(v), V1 = v.Fr_1 * Math.sqrt(9.8 * v.y_1), V2 = (V1 * v.y_1) / b, dy = b - v.y_1, deep = (x: number, w = v, e = b): number => w.y_1 + (e - w.y_1) * smooth((x - 120) / 80), wob = (x: number): number => dy * 0.05 * (Math.sin(x / 4 - t * 5) + Math.sin(x / 7 + t * 3)) * smooth((x - 122) / 20) * smooth((235 - x) / 50), top = (x: number): number => bed - (deep(x) + wob(x)) * m;
    let s = area([[0, bed], ...range(0, 360, 180).map((x): P => [x, top(x)]), [360, bed]], "pp-water") + curve(0, 360, top, "pp-a", 180) + rect(0, bed, 360, 10, "pp-block");
    if (kept) s += curve(0, 360, (x) => bed - deep(x, kept, after(kept)) * m, "pp-line pp-kept");
    const T = [0]; for (let x = 4; x <= 360; x += 4) T.push(T[T.length - 1] + 4 / (((V1 * v.y_1) / deep(x)) * (m / 6)));
    for (let q = (t % 1.2) - 1.2; q < T[90]; q += 1.2) { const i = T.findIndex((w) => w > q); if (i > 0 && q > 0) { const x = 4 * (i - 1) + (4 * (q - T[i - 1])) / (T[i] - T[i - 1]); for (const u of [0.25, 0.7]) s += dot(x, bed - deep(x) * u * m, 2, "pp-a pp-full"); } }
    s += arrow(8, 196, 10 + V1 * 9, 196, "pp-b pp-thick", 10) + text(8, 217, say(V1, "m/s"), "start", "pp-small") + arrow(220, 196, 222 + V2 * 9, 196, "pp-b pp-thick", 9) + text(220, 217, say(V2, "m/s"), "start", "pp-small");
    return s + text(8, bed - v.y_1 * m - 8, say(v.y_1, "m"), "start", "pp-small pp-on") + text(352, bed - b * m - 8, say(b, "m"), "end", "pp-small pp-on") + post(70, 60, m, "1 m");
  },
  says(v) {
    const [lossH, all] = jumpLoss(v);
    const r = after(v) / v.y_1, loss = lossH / all;
    if (v.Fr_1 === 1) return "At a Froude number of 1 the flow is critical, and there is no jump.";
    if (r < 1.005) return "So close to a Froude number of 1 there is hardly any jump.";
    return `The water gets ${times(r)} as deep, so it slows to ${say(100 / r, "", 3)}% of its speed. The jump turns ${loss < 0.001 ? "less than 0.1" : say(100 * loss, "", 2)}% of its energy, measured from the bed, into heat.`;
  },
  guesses: [
    { ask: "Double the Froude number, from 2 to 4. How much more of the energy is lost in the jump?", from: { Fr_1: 2, y_1: 0.5 }, to: { Fr_1: 4, y_1: 0.5 }, tell: "Far more: 39% instead of 9%. The water gets 5.2 times as deep instead of 2.4 times, with much wilder swirls in between." },
    { ask: "Halve the depth before the jump, at the same Froude number. How deep is the water afterwards?", from: { Fr_1: 3, y_1: 0.6 }, to: { Fr_1: 3, y_1: 0.3 }, tell: "Half as deep too. The whole picture shrinks, so a small model in a laboratory shows how a large jump looks." },
  ],
};

export const energyOf = ({ y, q, g }: Values): number => y + (q * q) / (2 * g * y * y);
export const criticalOf = ({ q, g }: Values): number => Math.cbrt((q * q) / g);
/** The other depth with the same specific energy. */
export function otherDepth(v: Values): number { const c = criticalOf(v), E = energyOf(v), f = (y: number): number => energyOf({ ...v, y }) - E; return v.y >= c ? root((y) => -f(y), 1e-3, c) : root(f, c, E); }
const twins: Live = {
  id: "two-depths", entries: ["specific-energy-rectangular"], title: "Two depths for one energy", w: 360, h: 240, moves: true, keeps: true,
  caption: "Left: your flow, seen from the side. Right: the other depth at which the same water passes with the same energy. The dashed line shows the energy, given as a height above the bed: the depth, plus the height that stands for the motion (brown). The green line marks the critical depth. Heights are to scale. Play runs 3 times slower than real, and the channel is rectangular.",
  controls: [
    { s: "y", name: "depth of the water", unit: "m", min: 0.5, max: 3, step: 0.001, start: 2 },
    { s: "q", name: "flow for each metre of width", unit: "m^2/s", min: 1, max: 5, step: 0.1, start: 4.4 },
    { s: "g", name: "strength of gravity", unit: "m/s^2", min: 9.81, max: 9.81, step: 0.01, start: 9.81, more: true },
  ],
  finds: { "specific-energy-rectangular": energyOf },
  draw(v, t, kept) {
    const bed = 206, m = 33, E = energyOf(v), o = otherDepth(v), c = criticalOf(v), Y = (h: number): number => bed - h * m;
    const tank = (x: number, id: string, y: number, name: string): string => {
      const V = v.q / y; let s = rect(x, Y(y), 150, y * m, "pp-water") + line(x, Y(y), x + 150, Y(y), "pp-a"), d = "";
      for (let i = 0; i < 6; i++) d += dot(x + ((i * 25 + (t * V * m) / 3) % 150), Y(y * (i % 2 ? 0.3 : 0.7)), 2, "pp-a pp-full");
      s += clip(id, x, 0, 150, 210, d) + line(x, Y(c), x + 150, Y(c), "pp-c") + rect(x + 126, Y(E), 10, (E - y) * m, "pp-area-b") + line(x + 131, Y(E), x + 131, Y(y), "pp-b");
      return s + rect(x, bed, 150, 8, "pp-block") + text(x, 232, `${name}: ${say(y, "m")}, ${say(V, "m/s")}`, "start", "pp-small");
    };
    let s = tank(12, "yours", v.y, "yours") + tank(196, "twin", o, "twin") + line(12, Y(E), 346, Y(E), "pp-b pp-dash");
    if (kept) s += line(12, Y(kept.y), 162, Y(kept.y), "pp-line pp-kept") + line(12, Y(energyOf(kept)), 346, Y(energyOf(kept)), "pp-thin pp-kept");
    return s + text(16, Y(E) - 5, "energy", "start", "pp-small pp-on") + post(178, bed, m, "") + text(178, Y(1) - 6, "1 m", "middle", "pp-small pp-on");
  },
  says(v) {
    const c = criticalOf(v), r = v.y / c;
    if (Math.abs(r - 1) < 0.005) return "This is the critical depth, or very close to it. The two depths have all but become one, and the same flow can hardly pass with less energy than this.";
    return r > 1 ? "Your water is deep and slow (subcritical). Its twin is shallow and fast, with the same energy. A little less depth would need less energy." : "Your water is shallow and fast (supercritical). Its twin is deep and slow, with the same energy. A little less depth would need more energy.";
  },
  guesses: [
    { ask: "Push the same water through at 0.837 m of depth instead of 2 m. Does that take more energy?", from: { y: 2, q: 4.4, g: 9.81 }, to: { y: 0.837, q: 4.4, g: 9.81 }, tell: "The energy is the same, 2.25 m. What the water loses in depth it gains in motion: the two depths have changed places." },
    { ask: "At which depth between those two is the energy lowest? Try 1.254 m.", from: { y: 2, q: 4.4, g: 9.81 }, to: { y: 1.254, q: 4.4, g: 9.81 }, tell: "Right there, at 1.88 m of energy. The twin has the same depth. This critical depth is two thirds of the energy." },
  ],
};
export const FLOW: Live[] = [depth, press, float, hose, narrow, bernoulli, tube, many, dye, plates, pitot, cylinder, lift, eddies, deepRace, orbits, longWave, ripples, drop, shockDensity, shockPressure, shockMach, pipeLoss, ...pumps, jet, gate, upstream, hydraulicJump, twins];
