// Adjustable drawings of heat transfer, medical imaging, analytical mechanics and chaos.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** The constants of the records (a test compares them). */
export const K = { sigma: 5.670374419e-8, h: 6.62607015e-34, k_B: 1.380649e-23 };
const small = (x: number, y: number, s: string, at = "middle"): string => text(x, y, s, at, "pp-small pp-on");
const rect = (x: number, y: number, w: number, h: number, cls: string): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" class="${cls}"/>`;
/** A share as a percentage that never says 0% or 100% unless it is exactly that. */
export const pct = (x: number, sig = 2): string => (x > 0.995 && x < 1 ? "more than 99%" : x > 0 && x < 0.0005 ? "less than 0.1%" : `${say(x * 100, "", x > 0.99 ? 3 : sig)}%`);
const fixed = (s: string, name: string, unit: string, x: number): Control => ({ s, name, unit, min: x, max: x, step: 1, start: x, more: true });

// ---------- insulation round a pipe ----------
/** Heat lost by each metre of pipe in watts, and the part of the temperature drop between two radii. */
export const pipeLoss = ({ k, L, Delta_T, r_o, r_i }: Values): number => (TAU * k * L * Delta_T) / Math.log(r_o / r_i);
export const dropShare = ({ r_o, r_i }: Values, a: number, b: number): number => Math.log(b / a) / Math.log(r_o / r_i);
const pipe: Live = {
  id: "wrap-pipe", entries: ["conduction-cylinder"], title: "Wrap a hot pipe", w: 360, h: 236, unit: "W", moves: false, keeps: true,
  caption: "Upper half of a hot pipe (brown) in its insulation, cut across. The thin rings are 1 cm apart. The bars stand under these rings and show how much the temperature drops in each of them. The outermost ring may be thinner than 1 cm. Right: the heat that one metre of pipe loses. The two surfaces of the insulation are held at steady temperatures.",
  controls: [
    { s: "r_o", name: "outside radius of the insulation", unit: "cm", min: 3, max: 12, step: 0.1, start: 6 },
    { s: "r_i", name: "outside radius of the pipe, where the insulation begins", unit: "cm", min: 1, max: 2, step: 0.1, start: 2 },
    { s: "Delta_T", name: "temperature difference between inside and outside", unit: "K", min: 20, max: 80, step: 1, start: 60 },
    { s: "k", name: "thermal conductivity of the insulation", unit: "W/m/K", min: 0.03, max: 0.06, step: 0.001, start: 0.035, marks: [["Polystyrene foam", 0.035]] },
    fixed("L", "length of the pipe", "m", 1),
  ],
  finds: { "conduction-cylinder": pipeLoss },
  draw(v, _t, kept) {
    const cx = 106, cy = 118, cm = 8, base = 218, half = (r: number, cls: string): string => arc(cx, cy, r * cm, 0, Math.PI, cls), disc = (r: number, cls: string): string => area(range(0, Math.PI, 40).map((a): P => [cx + r * cm * Math.cos(a), cy - r * cm * Math.sin(a)]), cls);
    let s = disc(v.r_o, "pp-glass") + `<g fill="#fff">${disc(v.r_i, "pp-water")}</g>` + disc(v.r_i, "pp-area-b");
    for (let r = v.r_i; r < v.r_o - 0.02; r++) {
      const q = Math.min(r + 1, v.r_o), h = dropShare(v, r, q) * v.Delta_T;
      if (r > v.r_i) s += half(r, "pp-thin") + line(cx + r * cm, cy, cx + r * cm, base, "pp-thin pp-dots");
      s += rect(cx + r * cm + 0.8, base - h, (q - r) * cm - 1.6, h, "pp-b pp-full");
    }
    if (kept) s += half(kept.r_o, "pp-kept");
    s += half(v.r_o, "pp-a") + half(v.r_i, "pp-b pp-thick") + line(4, cy, 208, cy, "pp-line") + line(cx, base, 208, base, "pp-line");
    s += line(cx, base, cx, base - 80, "pp-line") + [0, 40, 80].map((q) => line(cx - 4, base - q, cx, base - q, "pp-line") + small(cx - 7, base - q + 5, q === 80 ? "80 K" : String(q), "end")).join("") + small(4, 166, "drop in", "start") + small(4, 196, "each cm", "start");
    const x = 262, W = pipeLoss(v), per = 2;
    s += rect(x, base - W * per, 20, W * per, "pp-b pp-full") + rect(x, base - 80 * per, 20, 80 * per, "pp-frame") + small(x + 10, 30, "heat lost") + small(x + 10, 46, "by 1 m of pipe");
    for (const q of [0, 20, 40, 60, 80]) s += line(x + 20, base - q * per, x + 26, base - q * per, "pp-line") + small(x + 30, base - q * per + 5, q === 80 ? "80 W" : String(q), "start");
    if (kept) s += line(x - 14, base - pipeLoss(kept) * per, x + 20, base - pipeLoss(kept) * per, "pp-kept");
    return s;
  },
  says(v) {
    const d = v.r_o - v.r_i, first = dropShare(v, v.r_i, v.r_i + 1), last = dropShare(v, v.r_o - 1, v.r_o);
    if (d < 1.0001) return "There is only one centimetre of insulation here, and it holds the whole temperature drop.";
    if (d < 2 - 1e-9) return `The innermost centimetre holds ${pct(first)} of the temperature drop. Further out the same heat has more area to pass through, so a layer of the same thickness resists less.`;
    return `The innermost centimetre holds ${pct(first)} of the temperature drop, the outermost centimetre ${pct(last)}. Further out the same heat has more area to pass through, so that layer resists less.`;
  },
  guesses: [
    { ask: "The insulation is 2 cm thick. Make it 4 cm thick. Is the loss halved?", from: { r_o: 4, r_i: 2, Delta_T: 60, k: 0.035, L: 1 }, to: { r_o: 6, r_i: 2, Delta_T: 60, k: 0.035, L: 1 }, tell: "No, 63% of it is left: 12 W instead of 19 W. The second 2 cm lie further out, where the heat has more area to pass through." },
    { ask: "Make the pipe and its insulation both twice as wide. Does each metre lose more heat?", from: { r_o: 5, r_i: 1, Delta_T: 60, k: 0.035, L: 1 }, to: { r_o: 10, r_i: 2, Delta_T: 60, k: 0.035, L: 1 }, tell: "No, exactly as much. The surface is twice as large, but the way out is twice as long. Only the ratio of the two radii is in the formula." },
  ],
};

// ---------- two films and a wall ----------
/** The three resistances of a square metre, in m² K/W: film, wall, film. */
export const threeR = ({ h_1, Delta_r, k, h_2 }: Values): [number, number, number] => [1 / h_1, Delta_r / 1000 / k, 1 / h_2];
export const overall = (v: Values): number => 1 / threeR(v).reduce((a, b) => a + b);
const films: Live = {
  id: "weakest-link", entries: ["overall-heat-transfer-coefficient"], title: "Find what holds the heat back", w: 360, h: 226, unit: "W/m^2/K", moves: false, keeps: true,
  caption: "Heat passes from a warm fluid through a flat wall into a cold one. The navy line is the temperature on the way. At each face lies a film of slow fluid; how thick it is is not known, so the shaded films are only a sign for it. The wall is drawn to a scale of its own. The bar adds up the three resistances for one square metre.",
  controls: [
    { s: "h_1", name: "heat transfer on the warm side", unit: "W/m^2/K", min: 8, max: 80, step: 1, start: 8 },
    { s: "h_2", name: "heat transfer on the cold side", unit: "W/m^2/K", min: 8, max: 80, step: 1, start: 40 },
    { s: "Delta_r", name: "thickness of the wall", unit: "mm", min: 2, max: 20, step: 0.5, start: 4 },
    { s: "k", name: "thermal conductivity of the wall", unit: "W/m/K", min: 0.2, max: 2, step: 0.02, start: 0.84, marks: [["Glass, average", 0.84]] },
  ],
  finds: { "overall-heat-transfer-coefficient": overall },
  draw(v, _t, kept) {
    const R = threeR(v), all = R[0] + R[1] + R[2], x1 = 150, f = 40, per = 940, y0 = 30, fall = 84;
    const way = (u: Values, cls: string): string => { const q = threeR(u), sum = q[0] + q[1] + q[2], x2 = x1 + u.Delta_r * 3; return path([[4, y0], [x1 - f, y0], [x1, y0 + (fall * q[0]) / sum], [x2, y0 + (fall * (q[0] + q[1])) / sum], [x2 + f, y0 + fall], [356, y0 + fall]], cls); };
    const x2 = x1 + v.Delta_r * 3;
    let s = rect(x1 - f, 16, f, 112, "pp-area-b") + rect(x2, 16, f, 112, "pp-area") + rect(x1, 16, x2 - x1, 112, "pp-block");
    if (kept) s += way(kept, "pp-kept");
    s += way(v, "pp-a pp-thick") + small(8, y0 + 20, "warm fluid", "start") + small(352, y0 + fall - 10, "cold fluid", "end");
    const y = 146, parts = [["warm film", "pp-area-b"], ["wall", "pp-block"], ["cold film", "pp-area"]];
    let x = 10;
    for (const [i, r] of R.entries()) { s += rect(x, y, r * per, 20, parts[i][1]) + rect(x, y, r * per, 20, "pp-frame"); x += r * per; s += rect([10, 142, 236][i], 204, 12, 12, parts[i][1]) + rect([10, 142, 236][i], 204, 12, 12, "pp-frame") + small([27, 159, 253][i], 215, `${parts[i][0]} ${pct(r / all)}`, "start"); }
    if (kept) { const q = 10 + per / overall(kept); s += line(q, y - 6, q, y + 28, "pp-kept"); }
    s += line(10, 175, 104, 175, "pp-line") + line(10, 171, 10, 179, "pp-line") + line(104, 171, 104, 179, "pp-line") + small(110, 180, "0.1 m² K/W", "start");
    return s + small(10, 196, "resistance of 1 m²: a shorter bar lets more heat through", "start");
  },
  says(v) {
    const R = threeR(v), all = R[0] + R[1] + R[2], i = R.indexOf(Math.max(...R)), name = ["film on the warm side", "wall", "film on the cold side"][i];
    const ties = R.filter((r) => Math.abs(r - R[i]) < 1e-9 * all).length;
    if (ties === 3) return "All three parts hold back the heat equally well: a third of the resistance each.";
    return ties === 2 ? `Two parts hold back the heat equally well, and most: ${pct(R[i] / all)} of the resistance each.` : `The ${name} holds back most: ${pct(R[i] / all)} of the resistance, and as large a part of the temperature drop. Of the three, this is where a cut by the same percentage would help most.`;
  },
  guesses: [
    { ask: "Make this pane of glass twice as thick. How much less heat gets through: half, a quarter less, or hardly less?", from: { h_1: 8, h_2: 40, Delta_r: 4, k: 0.84 }, to: { h_1: 8, h_2: 40, Delta_r: 8, k: 0.84 }, tell: "Hardly less: only 3%. The glass is 3% of the whole resistance, so doubling it adds only 3%. The two films do nearly all the work." },
    { ask: "Double the heat transfer on the better side, the cold one. Does twice as much heat get through?", from: { h_1: 8, h_2: 40, Delta_r: 4, k: 0.84 }, to: { h_1: 8, h_2: 80, Delta_r: 4, k: 0.84 }, tell: "No, only 9% more. That film was only a small part of the resistance, and the poor film on the warm side is still there." },
    { ask: "Now double it on the poor side instead. More of a change?", from: { h_1: 8, h_2: 40, Delta_r: 4, k: 0.84 }, to: { h_1: 16, h_2: 40, Delta_r: 4, k: 0.84 }, tell: "Yes, 68% more heat. Resistances add up, so it pays to work on the largest one." },
  ],
};

// ---------- a cooling fin ----------
/** 1/m of the fin, the heat an endless fin would remove in watts, and what this one removes. */
export function finned({ k, A, h, P: p, T_0, T_inf, L }: Values): { m: number; most: number; Q: number } {
  const a = A * 1e-4, q = p / 100, m = Math.sqrt((h * q) / (k * a)), most = Math.sqrt(k * a * h * q) * (T_0 - T_inf);
  return { m, most, Q: most * Math.tanh((m * L) / 100) };
}
/** Temperature of the fin x centimetres from the wall. */
export const finT = (v: Values, x: number): number => { const m = finned(v).m / 100; return v.T_inf + ((v.T_0 - v.T_inf) * Math.cosh(m * (v.L - x))) / Math.cosh(m * v.L); };
const fin: Live = {
  id: "long-fin", entries: ["fin-heat-flow"], title: "Make the fin longer", w: 360, h: 240, unit: "W", moves: false, keeps: true,
  caption: "A metal fin sticks out of a hot wall into air at 20 °C. Above it: its temperature along the way. The brown arrows show how much heat each part gives to the air. The bar is the heat of the whole fin, the dashed mark that of an endless one. Lengths are to scale, but not the thickness in the side view; the true cross-section is at the top right. Heat through the end of the fin is left out, which is rough for short fins.",
  controls: [
    { s: "L", name: "length of the fin", unit: "cm", min: 2, max: 30, step: 0.5, start: 10 },
    { s: "k", name: "thermal conductivity of the metal", unit: "W/m/K", min: 20, max: 400, step: 1, start: 80, marks: [["Steel", 80], ["Copper", 390]] },
    { s: "h", name: "heat transfer to the air", unit: "W/m^2/K", min: 10, max: 60, step: 1, start: 40 },
    { s: "P", name: "way once round the cross-section", unit: "cm", min: 4, max: 8, step: 0.1, start: 4 },
    { s: "T_0", name: "temperature of the wall", unit: "degC", min: 60, max: 100, step: 1, start: 100, more: true },
    fixed("T_inf", "temperature of the air", "degC", 20), fixed("A", "area of the cross-section", "cm^2", 1),
  ],
  finds: { "fin-heat-flow": (v) => finned(v).Q },
  draw(v, _t, kept) {
    const x0 = 44, cm = 9.6, y = (T: number): number => 122 - T * 0.8, { most, Q } = finned(v), end = x0 + v.L * cm, per = 8;
    const temp = (u: Values, cls: string): string => curve(x0, x0 + u.L * cm, (x) => y(finT(u, (x - x0) / cm)), cls);
    let s = rect(8, 134, 36, 46, "pp-area-b") + line(x0, 134, x0, 180, "pp-ground") + box(x0, 140, v.L * cm, 10) + line(x0, 122, x0, 34, "pp-line") + line(x0, 122, 350, 122, "pp-line");
    s += [0, 50, 100].map((T) => line(x0 - 4, y(T), x0, y(T), "pp-line") + small(x0 - 7, y(T) + 5, T ? `${T}°` : "0 °C", "end")).join("") + line(x0, y(20), 350, y(20), "pp-thin pp-dash") + small(350, y(20) + 14, "air", "end");
    for (let i = 0; (i + 0.5) * 2 <= v.L; i++) { const x = (i + 0.5) * 2, len = v.h * (v.P / 100) * (finT(v, x) - v.T_inf) * 0.085; s += len > 2.5 ? arrow(x0 + x * cm, 151, x0 + x * cm, 151 + len, "pp-b", Math.min(8, len * 0.6)) : line(x0 + x * cm, 151, x0 + x * cm, 151 + len, "pp-b"); }
    if (kept) s += temp(kept, "pp-kept");
    s += temp(v, "pp-a pp-thick") + [0, 10, 20, 30].map((q) => line(x0 + q * cm, 122, x0 + q * cm, 126, "pp-line") + (q ? small(x0 + q * cm - (q === 30 ? 10 : 0), 136, q === 30 ? "30 cm" : String(q)) : "")).join("");
    const a = v.P / 4 + Math.sqrt((v.P / 4) ** 2 - v.A), b = v.A / a;
    s += small(296, 20, "cross-section", "end") + box(324 - (a * cm) / 2, 15 - (b * cm) / 2, a * cm, b * cm);
    s += rect(x0, 200, Q * per, 14, "pp-b pp-full") + line(x0 + most * per, 194, x0 + most * per, 219, "pp-c pp-thick pp-dash") + small(x0 - 6, 212, "heat", "end") + line(x0, 222, x0 + 280, 222, "pp-line") + [0, 10, 20, 30].map((q) => line(x0 + q * per, 219, x0 + q * per, 225, "pp-line") + small(x0 + q * per, 237, q === 30 ? "30 W" : String(q))).join("");
    if (kept) s += line(x0 + finned(kept).Q * per, 196, x0 + finned(kept).Q * per, 218, "pp-kept");
    return s;
  },
  says(v) {
    const f = Math.tanh((finned(v).m * v.L) / 100), more = 1 / f - 1, tip = finT(v, v.L);
    return `Its end is at ${say(tip, "degC")}. It removes ${pct(f)} of what an endless fin would. ${more < 0.001 ? "A longer fin would remove hardly any more heat." : f > 0.6 ? `A longer fin could remove at most ${pct(more)} more heat.` : `A very long fin would remove ${say(1 / f, "", 2)} times as much heat.`}`;
  },
  guesses: [
    { ask: "Make this steel fin twice as long. Does it remove twice as much heat?", from: { L: 10, k: 80, h: 40, P: 4, T_0: 100, T_inf: 20, A: 1 }, to: { L: 20, k: 80, h: 40, P: 4, T_0: 100, T_inf: 20, A: 1 }, tell: "No, only 12% more. Where the new part begins, only about a quarter of the temperature difference is left." },
    { ask: "Copper conducts nearly five times as well as steel. Does the copper fin remove five times the heat?", from: { L: 20, k: 80, h: 40, P: 4, T_0: 100, T_inf: 20, A: 1 }, to: { L: 20, k: 390, h: 40, P: 4, T_0: 100, T_inf: 20, A: 1 }, tell: "No, 1.9 times. The conductivity is under a square root, and this copper fin is not long enough to use all it could." },
    { ask: "Flatten the fin: the same metal, but twice the way round it. Does it cool better?", from: { L: 10, k: 80, h: 40, P: 4, T_0: 100, T_inf: 20, A: 1 }, to: { L: 10, k: 80, h: 40, P: 8, T_0: 100, T_inf: 20, A: 1 }, tell: "Yes, 53% better, with not a gram more metal. It has twice the surface, but its outer part gets cooler, so it is not twice as good." },
  ],
};

// ---------- two plates in a vacuum ----------
export const grey = (a: number, b: number): number => 1 / (1 / a + 1 / b - 1);
export const between = (v: Values): number => K.sigma * (v.T_1 ** 4 - v.T_2 ** 4) * grey(v.epsilon_1, v.epsilon_2);
/** The part of what plate 1 sends out that ends up in plate 2, after all the bounces. */
export const arrives = (v: Values): number => v.epsilon_2 / (1 - (1 - v.epsilon_1) * (1 - v.epsilon_2));
const BOTTLE: Values = { T_1: 373, T_2: 293, epsilon_1: 0.9, epsilon_2: 0.9 };
const plates: Live = {
  id: "silver-walls", entries: ["radiation-between-plates"], title: "Silver the walls of a thermos bottle", w: 360, h: 236, unit: "W/m^2", moves: false, keeps: true,
  caption: "Two large plates with a vacuum between them, plate 1 on the left. The band follows the radiation that plate 1 sends out. It always starts with the same width, although a shiny plate sends out less. At each plate a part is absorbed, the same part at every wavelength, and the rest bounces on, so the band gets narrower. Only the first seven crossings are drawn. The bar below is the net heat flow between the plates, inside the outline of what two black plates would exchange.",
  controls: [
    { s: "epsilon_1", name: "emissivity of plate 1 (small is shiny, 1 is black)", unit: "", min: 0.02, max: 1, step: 0.01, start: 0.5 },
    { s: "epsilon_2", name: "emissivity of plate 2", unit: "", min: 0.02, max: 1, step: 0.01, start: 0.5 },
    { s: "T_1", name: "temperature of plate 1", unit: "K", min: 250, max: 450, step: 1, start: 373 },
    { s: "T_2", name: "temperature of plate 2", unit: "K", min: 250, max: 450, step: 1, start: 293 },
  ],
  finds: { "radiation-between-plates": between },
  draw(v, _t, kept) {
    const a = 44, b = 226, dy = 21, w0 = 16;
    let s = box(a - 16, 8, 16, 164) + box(b, 8, 16, 164), left = 1;
    for (let i = 0; i < 7 && left * w0 > 0.3; i++) {
      const y = 20 + i * dy, w = (left * w0) / 2, [p, q] = i % 2 ? [b, a] : [a, b];
      s += area([[p, y - w], [q, y + dy - w], [q, y + dy + w], [p, y + w]], "pp-b pp-full");
      if (w > 1) { const x = p + (q - p) * 0.55, m = y + dy * 0.55, d = q > p ? 1 : -1; s += `<g fill="#fff">${area([[x + d * 7, m + 0.8], [x - d * 4, m - w * 0.7 - 1.2], [x - d * 4, m + w * 0.7 - 1.2]], "pp-wheel")}</g>`; }
      left *= 1 - (i % 2 ? v.epsilon_1 : v.epsilon_2);
    }
    const go = arrives(v), q = between(v), black = Math.abs(K.sigma * (v.T_1 ** 4 - v.T_2 ** 4)), per = 0.14, x0 = 14, y = 192;
    s += small(a - 8, 186, say(v.T_1, "K")) + small(b + 8, 186, say(v.T_2, "K")) + small(256, 34, "ends up", "start") + small(256, 50, "in plate 2:", "start") + text(256, 70, pct(go), "start") + small(256, 104, "taken back", "start") + small(256, 120, "by plate 1:", "start") + text(256, 140, go >= 1 ? "none" : pct(1 - go), "start");
    s += rect(x0, y + 2, Math.abs(q) * per, 14, "pp-b pp-full") + rect(x0, y + 2, black * per, 14, "pp-frame") + line(x0, 214, x0 + 2200 * per, 214, "pp-line") + [0, 1000, 2000].map((W) => line(x0 + W * per, 211, x0 + W * per, 217, "pp-line") + small(x0 + W * per + (W ? 0 : 1), 230, W === 2000 ? "2000 W/m²" : String(W))).join("");
    if (kept) s += line(x0 + Math.abs(between(kept)) * per, y - 4, x0 + Math.abs(between(kept)) * per, y + 21, "pp-kept");
    return s;
  },
  says(v) {
    const g = grey(v.epsilon_1, v.epsilon_2), d = v.T_1 - v.T_2;
    if (!d) return "Both plates are equally warm: as much goes one way as the other, whatever their surfaces are.";
    return `${d > 0 ? "Plate 1 is warmer, so the net heat goes to plate 2." : "Plate 2 is warmer, so the net heat goes to plate 1 and counts as negative."} ${g >= 1 ? "Both are black: nothing bounces." : `It is ${pct(g)} of what two black plates would exchange.`}`;
  },
  guesses: [
    { ask: "Both walls start at an emissivity of 0.9, an example. Silver only one of them. Is the heat loss halved, or cut far more?", from: BOTTLE, to: { ...BOTTLE, epsilon_1: 0.02 }, tell: "Cut far more, to about a fortieth: from 556 to 14 W/m². The shiny wall sends out little, and it also throws back nearly all that comes from the other." },
    { ask: "Now silver the second wall as well. Does that help as much again?", from: { ...BOTTLE, epsilon_1: 0.02 }, to: { ...BOTTLE, epsilon_1: 0.02, epsilon_2: 0.02 }, tell: "No, it only halves the rest, from 14 to 6.9 W/m². In the formula 1/ε stands for each wall, and now both are 50: twice as much in the bottom line." },
    { ask: "Two plates, one shinier than the other. Does it matter which of them is the warm one?", from: { T_1: 450, T_2: 300, epsilon_1: 0.1, epsilon_2: 0.5 }, to: { T_1: 450, T_2: 300, epsilon_1: 0.5, epsilon_2: 0.1 }, tell: "No, the net flow is the same. Plate 1 now sends out five times as much, but far more of it comes back." },
  ],
};

// ---------- a block of iron that cools ----------
/** Time constant in seconds, and the temperature after t minutes. */
export const slow = ({ rho, V, c, h, A }: Values): number => (rho * V * 1e-6 * c) / (h * A * 1e-4);
export const cooled = (v: Values, t = v.t): number => v.T_inf + (v.T_i - v.T_inf) * Math.exp((-t * 60) / slow(v));
/** Side and thickness in centimetres of a square plate with this volume and surface. */
export function plateOf({ V, A }: Values): [number, number] {
  let a = Math.cbrt(V), b = Math.sqrt(A / 2);
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (2 * m * m + (4 * V) / m > A) b = m; else a = m; }
  return [a, V / (a * a)];
}
const IRON: Values = { t: 5, A: 300, V: 100, h: 40, T_i: 90, T_inf: 20, rho: 7860, c: 452 };
const cooling: Live = {
  id: "iron-plate", entries: ["lumped-cooling"], title: "Cool a piece of iron", w: 360, h: 226, unit: "degC", moves: false, keeps: true,
  caption: "Left: a square plate of iron with this volume and this surface, to scale. The brown arrows, drawn on one side only, show how fast it loses heat at this moment. Right: its temperature against time. The green dashed line is the air. Iron conducts so well that such a piece has nearly the same temperature all the way through. It loses heat only to the air that touches it.",
  controls: [
    { s: "t", name: "time since the start", unit: "min", min: 0, max: 60, step: 0.5, start: 5 },
    { s: "A", name: "surface of the piece", unit: "cm^2", min: 210, max: 600, step: 5, start: 300 },
    { s: "V", name: "volume of the piece", unit: "cm^3", min: 50, max: 200, step: 5, start: 100 },
    { s: "h", name: "heat transfer to the air", unit: "W/m^2/K", min: 10, max: 50, step: 1, start: 40 },
    { s: "T_i", name: "temperature at the start", unit: "degC", min: 40, max: 100, step: 1, start: 90, more: true },
    fixed("T_inf", "temperature of the air", "degC", 20), fixed("rho", "density of iron", "kg/m^3", 7860), fixed("c", "specific heat of iron", "J/kg/K", 452),
  ],
  finds: { "lumped-cooling": (v) => cooled(v) },
  draw(v, _t, kept) {
    const [a, b] = plateOf(v), cm = 5, w = a * cm, d = b * cm * 0.5, x = 74 - w / 2 - d / 2, y = 104 + w / 2 + d / 2, T = cooled(v), len = (v.h * (v.A / 1e4) * (T - v.T_inf)) * 0.22;
    let s = area([[x, y - w], [x + d, y - w - d], [x + w + d, y - w - d], [x + w + d, y - d], [x + w, y], [x, y]], "pp-glass") + path([[x, y - w], [x + d, y - w - d], [x + w + d, y - w - d], [x + w + d, y - d], [x + w, y]], "pp-line") + rect(x, y - w, w, w, "pp-frame") + line(x + w, y - w, x + w + d, y - w - d, "pp-line");
    for (const q of [0.25, 0.75]) if (len > 2.5) s += arrow(x + w * q, y + 3, x + w * q, y + 3 + len, "pp-b", Math.min(8, len * 0.6));
    s += text(x + w / 2, y - w / 2 + 5, say(T, "°C"), "middle", "pp-on") + line(24, 214, 74, 214, "pp-line") + line(24, 210, 24, 218, "pp-line") + line(74, 210, 74, 218, "pp-line") + small(80, 219, "10 cm", "start") + small(74, 16, `${say(b, "cm", 2)} thick`);
    const X = 190, Y = 196, px = (t: number): number => X + t * 2.6, py = (q: number): number => Y - q * 1.6;
    s += line(X, Y, 352, Y, "pp-line") + line(X, Y, X, 26, "pp-line") + [0, 50, 100].map((q) => line(X - 4, py(q), X, py(q), "pp-line") + small(X - 7, py(q) + 5, q ? `${q}°` : "0 °C", "end")).join("") + [20, 40, 60].map((q) => line(px(q), Y, px(q), Y + 4, "pp-line") + small(px(q) - (q === 60 ? 8 : 0), Y + 18, q === 60 ? "60 min" : String(q))).join("");
    s += line(X, py(v.T_inf), 352, py(v.T_inf), "pp-c pp-dash") + small(350, py(v.T_inf) + 16, "air", "end");
    if (kept) s += curve(px(0), px(60), (q) => py(cooled(kept, (q - X) / 2.6)), "pp-kept");
    return s + curve(px(0), px(60), (q) => py(cooled(v, (q - X) / 2.6)), "pp-a") + dot(px(v.t), py(T), 5, "pp-a pp-full");
  },
  says(v) {
    const W = v.h * v.A * 1e-4 * (cooled(v) - v.T_inf);
    return `${W < 0.05 ? "It is as good as at the temperature of the air." : `At this moment it loses ${say(W, "W")}.`} Every ${say(slow(v) / 60, "min", 2)} (the time constant) the difference from the air shrinks to 37% of what it was.`;
  },
  guesses: [
    { ask: "Hammer the same iron flat, so that it has twice the surface. Does it cool faster?", from: { ...IRON, A: 220 }, to: { ...IRON, A: 440 }, tell: "Yes: after 5 minutes it is at 36 °C instead of 53 °C. The time constant is halved, because the same heat now leaves through twice the surface." },
    { ask: "Start at 100 °C instead of 60 °C. Does it take longer until half of the difference from the air is gone?", from: { ...IRON, t: 3.5, T_i: 60 }, to: { ...IRON, t: 3.5, T_i: 100 }, tell: "No, about half is gone after 3.5 minutes both times: 40 to 20 degrees above the air, and 80 to 39. A hotter piece has more to lose, but loses it faster." },
    { ask: "Take twice as much iron with the same surface. What happens to the time it needs?", from: { ...IRON, V: 75 }, to: { ...IRON, V: 150 }, tell: "It doubles. There is twice as much heat to lose, and it leaves no faster." },
  ],
};

// ---------- sound at a boundary ----------
export const echoed = ({ Z_1, Z_2 }: Values): number => ((Z_2 - Z_1) / (Z_1 + Z_2)) ** 2;
const ZS: [string, number][] = [["Air", 429], ["Water", 1500000], ["Fat", 1340000], ["Muscle", 1700000], ["Bone (lowest)", 5700000]];
const zed = (s: string, name: string, start: number): Control => ({ s, name, unit: "kg/m^2/s", min: 400, max: 8e6, step: 100, start, marks: ZS });
const gel: Live = {
  id: "ultrasound-gel", entries: ["ultrasound-reflection"], title: "Send ultrasound across a boundary", w: 360, h: 210, moves: false, keeps: true,
  caption: "Sound comes from the left and meets the boundary straight on. The height of each band is its share of the intensity: the navy band goes on, the brown one is thrown back. It is drawn lower down so that it can be seen. A darker shade means a higher acoustic impedance. Sound that is soaked up on the way is left out.",
  controls: [zed("Z_1", "impedance of the first material", 1340000), zed("Z_2", "impedance of the second material", 1700000)],
  finds: { "ultrasound-reflection": echoed },
  draw(v, _t, kept) {
    const a = echoed(v), b = 180, H = 60, y = 80, yr = 156, half = (x: number, Z: number): string => `<rect x="${x}" y="0" width="180" height="210" class="pp-dense" fill-opacity="${((Z / 8e6) * 0.4).toFixed(3)}"/>`, name = (Z: number): string => (ZS.find((z) => z[1] === Z)?.[0] ?? "").toLowerCase();
    const band = (x1: number, x2: number, y: number, h: number, cls: string): string => { const d = Math.sign(x2 - x1), k = Math.min(16, h * 0.4); return h < 0.05 ? "" : area([[x1, y - h / 2], [x2 - d * k, y - h / 2], [x2, y], [x2 - d * k, y + h / 2], [x1, y + h / 2]], `${cls} pp-full`); };
    let s = half(0, v.Z_1) + half(b, v.Z_2) + band(6, b, y, H, "pp-a") + band(b, 350, y, H * (1 - a), "pp-a") + band(b, 10, yr, H * a, "pp-b") + line(b, 0, b, 210, "pp-line pp-dash");
    if (kept) { const h = (H * echoed(kept)) / 2; s += line(10, yr - h, b, yr - h, "pp-kept") + line(10, yr + h, b, yr + h, "pp-kept"); }
    s += text(8, 20, `${sym("Z", "1")}${name(v.Z_1) ? `: ${name(v.Z_1)}` : ""}`, "start", "pp-on") + text(352, 20, `${sym("Z", "2")}${name(v.Z_2) ? `: ${name(v.Z_2)}` : ""}`, "end", "pp-on");
    return s + small(8, 44, "arriving", "start") + small(352, 44, `goes on: ${1 - a <= 0 ? "0%" : pct(1 - a, 3)}`, "end") + small(8, 204, `thrown back: ${pct(a)}`, "start");
  },
  says(v) {
    const a = echoed(v), r = Math.max(v.Z_1, v.Z_2) / Math.min(v.Z_1, v.Z_2);
    if (r === 1) return "The two impedances are equal, so nothing comes back: a scanner cannot see this boundary.";
    if (r < 1.005) return "The two impedances are almost equal, so next to nothing comes back: a scanner would hardly see this boundary.";
    return `One impedance is ${say(r, "", r > 1000 ? 2 : r < 1.1 ? 4 : 3)} times the other. ${a < 0.05 ? "Nearly all the sound goes on, so that deeper layers can still be seen." : a < 0.9 ? "There is a clear echo, and less sound is left for what lies behind." : "Hardly any sound gets through, so what lies behind stays hidden."}`;
  },
  guesses: [
    { ask: "Sound goes from muscle into bone. Send it back the other way, from bone into muscle. Is less of it thrown back?", from: { Z_1: 1700000, Z_2: 5700000 }, to: { Z_1: 5700000, Z_2: 1700000 }, tell: "No, 29% both ways, with the lowest value that the source gives for bone. Only the difference and the sum of the two impedances count, and the difference is squared." },
    { ask: "Let a layer of air come behind the boundary instead of muscle. How much comes back now?", from: { Z_1: 1500000, Z_2: 1700000 }, to: { Z_1: 1500000, Z_2: 429 }, tell: "99.9%. Air has a tiny impedance, so there is almost no way through. This is why a gel on the skin has to replace the air under an ultrasound probe." },
    { ask: "Fat and muscle have nearly equal impedances. Is there an echo at all?", from: { Z_1: 1340000, Z_2: 5700000 }, to: { Z_1: 1340000, Z_2: 1700000 }, tell: "A weak one: 1.4%. The other 98.6% goes on and can make further echoes deeper down." },
  ],
};

// ---------- there and back ----------
/** Depth in millimetres for an echo after t microseconds. */
export const deep = ({ v, t }: Values): number => (v * t) / 2000;
const echo: Live = {
  id: "echo-depth", entries: ["ultrasound-echo-depth"], title: "Wait for the echo", w: 360, h: 226, unit: "mm", moves: true, keeps: true,
  caption: "A probe on the left sends a short pulse into the body, and a boundary throws a part of it back. Below is what the probe records: the pulse at the start, and later the echo. The small mark below the record is the present moment. Depth is to scale. Press Play to follow the pulse, 25 000 times slower than real.",
  controls: [
    { s: "t", name: "time until the echo is back", unit: "us", min: 2, max: 200, step: 1, start: 100 },
    { s: "v", name: "speed of sound in the tissue", unit: "m/s", min: 1400, max: 1600, step: 5, start: 1500 },
  ],
  still: 1.8,
  finds: { "ultrasound-echo-depth": deep },
  draw(v, t, kept) {
    const x0 = 36, mm = 1.9, d = deep(v), xb = x0 + d * mm, now = (t * 40) % (v.t + 60), at = now < v.t / 2 ? now : v.t - now, y = 58, X = (us: number): number => x0 + us * 1.5, base = 186;
    let s = rect(x0, 18, 360 - x0, 80, "pp-water") + box(12, 34, 24, 48) + line(xb, 18, xb, 98, "pp-ground") + line(x0, 98, 356, 98, "pp-line") + [0, 50, 100, 150].map((q) => line(x0 + q * mm, 98, x0 + q * mm, 103, "pp-line") + small(x0 + q * mm, 116, q === 150 ? "150 mm" : String(q))).join("");
    if (kept) s += line(x0 + deep(kept) * mm, 18, x0 + deep(kept) * mm, 98, "pp-kept");
    if (now < v.t) { const p = x0 + (at / 1000) * v.v * mm; s += line(p, y - 20, p, y + 20, `${now < v.t / 2 ? "pp-a" : "pp-b"} pp-thick`) + (Math.abs(at) > 8 ? arrow(p, y, p + (now < v.t / 2 ? 14 : -14), y, now < v.t / 2 ? "pp-a" : "pp-b") : ""); }
    const spike = (u: number, h: number, cls: string): string => path([[X(u), base], [X(u) + 1.5, base - h], [X(u) + 4, base + h * 0.5], [X(u) + 6, base]], cls);
    s += line(x0, base, 356, base, "pp-thin") + spike(0, 40, "pp-a") + (now >= v.t ? spike(v.t, 24, "pp-b") : line(X(v.t), base - 24, X(v.t), base + 8, "pp-b pp-dots")) + line(X(Math.min(now, 210)), base + 14, X(Math.min(now, 210)), base + 4, "pp-line");
    s += line(x0, 200, 356, 200, "pp-line") + [0, 50, 100, 150, 200].map((q) => line(X(q), 200, X(q), 204, "pp-line") + small(X(q) - (q === 200 ? 8 : 0), 218, q === 200 ? "200 µs" : String(q))).join("");
    return s + small(48, 146, "sent", "start") + small(Math.min(356, Math.max(118, X(v.t) + 14)), 146, "echo", "end") + small(1, 97, "probe", "start");
  },
  says: (v) => `In this time the sound travels ${say(2 * deep(v), "mm")}, but this is the way there and back. An error of 1 µs in the time would shift the boundary by ${say(v.v / 2000, "mm", 2)}.`,
  handle: { at: (v) => [36 + deep(v) * 1.9, 26], drag: (x, _y, v) => ({ ...v, t: ((x - 36) / 1.9) * (2000 / v.v) }) },
  guesses: [
    { ask: "In 100 µs sound travels 150 mm in this tissue. How deep is a boundary whose echo comes after 100 µs?", from: { t: 40, v: 1500 }, to: { t: 100, v: 1500 }, tell: "75 mm. The sound had to go down and come back, so the depth is half of its way." },
    { ask: "The echo takes as long as before, but the sound is slower in this tissue. Is the boundary deeper or nearer?", from: { t: 160, v: 1580 }, to: { t: 160, v: 1420 }, tell: "Nearer: 114 mm instead of 126 mm. The slower sound got less far in the same time. A scanner that counts with the wrong speed shows things at the wrong depth." },
  ],
};

// ---------- two layers close together ----------
/** The smallest difference in depth in millimetres, for a frequency in megahertz. */
export const finest = ({ v, f }: Values): number => v / (2000 * f);
export const GAP = 0.3; // millimetres between the two layers that are drawn
const layers: Live = {
  id: "two-echoes", entries: ["ultrasound-depth-resolution"], title: "Tell two layers apart", w: 360, h: 236, unit: "mm", moves: false, keeps: true,
  caption: "Top: two layers that lie 0.3 mm apart, much enlarged. The green line is the smallest difference in depth that can be told apart. Below: the echoes of the two layers against time. Each is drawn as short as it can be, one vibration, so the limit is an estimate. In reality they arrive as one sum; here they are drawn on two lines, and the time in which they overlap is shaded.",
  controls: [
    { s: "f", name: "frequency of the ultrasound", unit: "MHz", min: 1.5, max: 10, step: 0.1, start: 2 },
    { s: "v", name: "speed of sound in the tissue", unit: "m/s", min: 1400, max: 1600, step: 5, start: 1500 },
  ],
  finds: { "ultrasound-depth-resolution": finest },
  draw(v, _t, kept) {
    const x0 = 64, mm = 300, us = 225, late = (2000 * GAP) / v.v, one = 1 / v.f, d = finest(v), X = (q: number): number => x0 + q * us;
    let s = rect(20, 22, 330, 48, "pp-water") + line(x0, 22, x0, 70, "pp-a pp-thick") + line(x0 + GAP * mm, 22, x0 + GAP * mm, 70, "pp-b pp-thick") + small(x0 + (GAP * mm) / 2, 50, "0.3 mm") + small(x0, 15, "layer 1") + small(x0 + GAP * mm, 15, "layer 2");
    s += line(x0, 84, x0 + d * mm, 84, "pp-c pp-thick") + line(x0, 78, x0, 90, "pp-c") + line(x0 + d * mm, 78, x0 + d * mm, 90, "pp-c") + small(350, 89, "smallest difference", "end");
    if (kept) s += line(x0 + finest(kept) * mm, 74, x0 + finest(kept) * mm, 96, "pp-kept");
    if (one > late) s += rect(X(late), 104, (one - late) * us, 100, "pp-area-b");
    const wave = (y: number, from: number, cls: string): string => line(x0 - 30, y, X(from), y, "pp-thin") + line(X(from + one), y, 350, y, "pp-thin") + curve(X(from), X(from + one), (x) => y - 18 * Math.sin((TAU * (x - X(from))) / (one * us)), cls, 40);
    s += wave(130, 0, "pp-a") + wave(178, late, "pp-b") + small(44, 126, "echo 1", "end") + small(44, 174, "echo 2", "end");
    return s + line(x0, 206, 350, 206, "pp-line") + [0, 0.5, 1].map((q) => line(X(q), 206, X(q), 211, "pp-line") + small(X(q), 226, q === 1 ? "1 µs" : String(q))).join("");
  },
  says(v) {
    const late = (2000 * GAP) / v.v, one = 1 / v.f;
    return `Each echo lasts at least ${say(one, "µs", 3)}, and the second starts ${say(late, "µs", 3)} after the first. ${Math.abs(one - late) < 0.01 * late ? "This is right at the limit: the two layers can hardly be told apart." : one < late ? "So the first is over in time, and the two layers can be told apart." : "So they run into each other, and the two layers look like one."}`;
  },
  guesses: [
    { ask: "At 2 MHz the two echoes run into each other. Will doubling the frequency separate them?", from: { f: 2, v: 1500 }, to: { f: 4, v: 1500 }, tell: "Yes. Each echo is now half as long, and layers 0.19 mm apart could be told apart instead of 0.38 mm." },
    { ask: "Take tissue in which sound is faster. Does the scanner see finer detail?", from: { f: 2.5, v: 1400 }, to: { f: 2.5, v: 1600 }, tell: "No, coarser: 0.32 mm instead of 0.28 mm. The echo lasts as long as before, but the sound covers more ground in that time." },
  ],
};

// ---------- a beam in matter ----------
export const passed = ({ I_0, mu, x }: Values): number => I_0 * Math.exp(-mu * x);
const shield: Live = {
  id: "shield", entries: ["gamma-attenuation"], title: "Stop a beam of gamma rays", w: 360, h: 226, unit: "W/m^2", moves: false, keeps: true,
  caption: "Each line is a bunch of gamma rays that comes from the left; six lines stand for 1 W/m². A dot marks where a bunch meets something and is lost from the beam. Scattered rays count as lost too, although some of them still come out in other directions. The places are made up, but about as many are lost in each part as the equation says. Each green mark below halves what was left at the mark before: ½, ¼, ⅛. All rays have the same energy.",
  controls: [
    { s: "x", name: "thickness of the shield", unit: "cm", min: 0.5, max: 16, step: 0.1, start: 3.5 },
    { s: "mu", name: "attenuation coefficient of the material", unit: "1/cm", min: 0.05, max: 1, step: 0.01, start: 0.2 },
    { s: "I_0", name: "intensity of the beam as it enters", unit: "W/m^2", min: 1, max: 10, step: 0.5, start: 10 },
  ],
  finds: { "gamma-attenuation": passed },
  draw(v, _t, kept) {
    const x0 = 78, cm = 14, N = Math.round(v.I_0 * 6), half = Math.LN2 / v.mu;
    let s = rect(x0, 24, v.x * cm, 148, "pp-glass");
    for (let i = 0; i < N; i++) {
      const y = 30 + (136 * (i + 0.5)) / N, stop = -Math.log(((i + 0.5) * 0.6180339887) % 1) / v.mu;
      s += stop > v.x ? line(8, y, 352, y, "pp-front") : line(8, y, x0 + stop * cm, y, "pp-front") + dot(x0 + stop * cm, y, 1.8, "pp-b pp-full");
    }
    s += rect(x0, 24, v.x * cm, 148, "pp-frame");
    if (kept) s += line(x0 + kept.x * cm, 18, x0 + kept.x * cm, 180, "pp-kept");
    s += line(x0, 180, x0 + 16 * cm, 180, "pp-line") + [0, 5, 10, 15].map((q) => line(x0 + q * cm, 180, x0 + q * cm, 185, "pp-line") + small(x0 + q * cm, 220, q === 15 ? "15 cm" : String(q))).join("");
    for (let k = 1; k * half <= 16; k++) s += line(x0 + k * half * cm, 176, x0 + k * half * cm, 186, "pp-c pp-thick") + (k < 4 && half * cm > 13 ? small(x0 + k * half * cm, 202, ["½", "¼", "⅛"][k - 1]) : "");
    return s + small(8, 16, `in: ${say(v.I_0, "W/m^2")}`, "start") + small(352, 16, `out: ${say(passed(v), "W/m^2")}`, "end");
  },
  says(v) {
    const half = Math.LN2 / v.mu;
    return `In this material every ${say(half, "cm", 2)} takes away half of what is left. Of the beam, ${pct(passed(v) / v.I_0)} gets through, whatever its strength.`;
  },
  guesses: [
    { ask: "A shield of 3.5 cm stops half of the beam. Does 7 cm stop all of it?", from: { x: 3.5, mu: 0.2, I_0: 10 }, to: { x: 7, mu: 0.2, I_0: 10 }, tell: "No, a quarter still gets through. The second half of the shield takes away half of what the first half let pass." },
    { ask: "The beam gets twice as strong, and no more may come out than before. Must the shield of 7 cm be twice as thick?", from: { x: 7, mu: 0.2, I_0: 5 }, to: { x: 10.5, mu: 0.2, I_0: 10 }, tell: "No, 3.5 cm more is enough, because this halves the beam once more. It would be 3.5 cm more for any shield of this material, thick or thin." },
  ],
};

// ---------- nuclei in a magnetic field ----------
const PROTON: [string, number][] = [["Hydrogen", 42.58]];
const gyro: Control = { s: "gamma", name: "gyromagnetic ratio, as a frequency for each tesla", unit: "MHz/T", min: 10, max: 45, step: 0.01, start: 42.58, marks: PROTON, more: true };
/** Larmor frequency in megahertz. */
export const larmorF = ({ gamma, B_0 }: Values): number => gamma * B_0;
const larmor: Live = {
  id: "turning-nuclei", entries: ["larmor-frequency"], title: "Make the nuclei turn faster", w: 360, h: 226, unit: "MHz", moves: true, keeps: true,
  caption: "Left: the main field (black arrow, its length shows its strength) and the magnetic moment of one kind of nucleus (navy), which turns round the direction of the field. The angle between the two is not to scale. The turning is shown 100 million times slower than real. Right: 40 billionths of a second of the radio wave that can disturb these nuclei. It has exactly their frequency.",
  controls: [{ s: "B_0", name: "strength of the main field", unit: "T", min: 0.5, max: 7, step: 0.1, start: 1.5 }, { ...gyro, more: undefined }],
  still: 0.3,
  finds: { "larmor-frequency": larmorF },
  draw(v, t, kept) {
    const cx = 104, y0 = 176, up = 104, rx = 56, ry = 15, X = 186, wide = 160;
    const tip = (u: Values): P => { const q = (TAU * t * larmorF(u)) / 100; return [cx + rx * Math.cos(q), y0 - up + ry * Math.sin(q)]; };
    let s = arrow(26, y0, 26, y0 - v.B_0 * 20, "pp-line", 9) + small(26, 196, "field") + small(26, 212, say(v.B_0, "T")) + path(range(0, TAU, 50).map((q): P => [cx + rx * Math.cos(q), y0 - up + ry * Math.sin(q)]), "pp-thin") + line(cx, y0, cx, 44, "pp-thin pp-dash");
    if (kept) s += line(cx, y0, ...tip(kept), "pp-kept");
    s += arrow(cx, y0, ...tip(v), "pp-a pp-thick", 12) + dot(cx, y0, 4, "pp-a pp-full") + small(cx, 196, "nucleus");
    const wave = (y: number, u: Values, cls: string): string => curve(X, X + wide, (x) => y - 22 * Math.sin((TAU * larmorF(u) * 0.04 * (x - X)) / wide), cls, 400);
    s += small(X, 30, "radio wave that fits", "start") + wave(66, v, "pp-b") + small(X + wide, 104, say(larmorF(v), "MHz"), "end") + line(X, 176, X + wide, 176, "pp-line") + line(X, 172, X, 180, "pp-line") + line(X + wide, 172, X + wide, 180, "pp-line") + small(X + wide / 2, 194, "40 ns");
    return kept ? s + wave(148, kept, "pp-kept") + small(X, 121, `before: ${say(larmorF(kept), "MHz")}`, "start") : s;
  },
  says: (v) => `In one millionth of a second it goes round ${say(larmorF(v), "", 3)} times. Each further tesla would add ${say(v.gamma, "", 4)} million turns a second.`,
  guesses: [
    { ask: "A scanner of 1.5 T is replaced by one of 3 T. Can it go on using the same radio frequency?", from: { B_0: 1.5, gamma: 42.58 }, to: { B_0: 3, gamma: 42.58 }, tell: "No. The nuclei now turn twice as fast, so the radio wave must have 128 MHz instead of 64 MHz. A wave of the old frequency would be out of step with them." },
    { ask: "Keep the field, but look for a nucleus with a quarter of the gyromagnetic ratio of hydrogen. Does the radio wave for hydrogen reach it too?", from: { B_0: 3, gamma: 42.58 }, to: { B_0: 3, gamma: 10.64 }, tell: "No. This nucleus turns at a quarter of the rate, 32 MHz, and only a wave of that frequency disturbs it. So the frequency also picks the kind of nucleus." },
  ],
};
/** Nuclei along the field minus nuclei against it, as a part of all. */
export const surplus = ({ gamma, B_0, T }: Values): number => (K.h * gamma * 1e6 * B_0) / (2 * K.k_B * T);
const few: Live = {
  id: "few-nuclei", entries: ["spin-polarisation-weak"], title: "Find the nuclei that make the signal", w: 360, h: 236, moves: false, keeps: true,
  caption: "Left: how a million nuclei are divided on average between the two directions; the two bars differ by less than the width of a line. The nuclei against the field cancel as many of those along it. Right: each dot is one of the nuclei that are left over, to the nearest whole one. Only these make a signal. The nuclei have had time to settle in the field. This holds for nuclei with spin ½, such as those of hydrogen.",
  controls: [
    { s: "B_0", name: "strength of the main field", unit: "T", min: 0.5, max: 7, step: 0.1, start: 1.5 },
    { s: "T", name: "temperature (the body is at 310 K)", unit: "K", min: 100, max: 320, step: 1, start: 310 }, { ...gyro, min: 15 },
  ],
  finds: { "spin-polarisation-weak": surplus },
  draw(v, _t, kept) {
    const N = surplus(v) * 1e6, about = Number(N.toPrecision(3)), base = 190, H = 130, bar = (x: number, share: number, cls: string, name: string, way: number): string => rect(x, base - H * share * 2, 56, H * share * 2, cls) + rect(x, base - H * share * 2, 56, H * share * 2, "pp-frame") + arrow(x + 28, base - 65 + 24 * way, x + 28, base - 65 - 24 * way, "pp-line", 9) + small(x + 28, base + 18, name) + small(x + 28, base - H - 28, "500\u202f000") + small(x + 28, base - H - 11, `${way > 0 ? "+" : "−"} ${say(Number((N / 2).toPrecision(3)))}`);
    let s = bar(14, (1 + surplus(v)) / 2, "pp-area", "along", 1) + bar(92, (1 - surplus(v)) / 2, "pp-area-b", "against", -1) + line(8, base, 154, base, "pp-line") + small(81, 226, "the field") + small(186, 20, "left over in each million:", "start");
    const at = (i: number): P => [194 + (i % 10) * 16, 44 + Math.floor(i / 10) * 20];
    for (let i = 0; i < Math.round(N); i++) s += dot(...at(i), 4.2, "pp-a pp-full");
    if (kept) for (let i = 0; i < Math.round(surplus(kept) * 1e6); i++) s += dot(...at(i), 7, "pp-kept");
    return s + text(186, 226, `about ${say(about)}`, "start", "pp-on");
  },
  says(v) {
    const N = surplus(v) * 1e6;
    return `The heat keeps mixing the two directions, so only one nucleus in ${say(1e6 / N, "", 2)} counts. A sample still gives a signal because it holds so very many nuclei.`;
  },
  guesses: [
    { ask: "In a scanner of 3 T, how many of a million nuclei in the body are left over along the field: half, a thousand or ten?", from: { B_0: 0.5, T: 310, gamma: 42.58 }, to: { B_0: 3, T: 310, gamma: 42.58 }, tell: "About ten. The field prefers one direction, but the energy it offers is tiny beside the heat energy of the nuclei." },
    { ask: "You cannot make the field stronger. What would cooling a sample to half its temperature in kelvins do?", from: { B_0: 3, T: 310, gamma: 42.58 }, to: { B_0: 3, T: 155, gamma: 42.58 }, tell: "It doubles the surplus, exactly as a field of twice the strength would. The temperature is in the bottom line of the formula." },
  ],
};
/** Flip angle in degrees. */
export const flipped = ({ gamma, b_1, T_rf }: Values): number => (gamma * b_1 * 1e-6 * T_rf * 1e-3) / DEG;
const flip: Live = {
  id: "flip", entries: ["rf-flip-angle"], title: "Turn the magnetisation with a radio pulse", w: 360, h: 220, unit: "deg", moves: true, keeps: true,
  caption: "The navy arrow is the magnetisation of the nuclei. Before the pulse it points along the main field (up). The view turns along with the nuclei, so only the turn made by the pulse is seen, 1000 times slower than real. Right: the parts of the arrow along the field and across it. Only the part across gives a signal. The two need not add up to 1, because they are at right angles. The pulse has exactly the frequency of the nuclei.",
  controls: [
    { s: "b_1", name: "strength of the radio pulse", unit: "uT", min: 2, max: 12, step: 0.1, start: 5 },
    { s: "T_rf", name: "duration of the pulse", unit: "ms", min: 0.2, max: 1.6, step: 0.01, start: 0.8 },
    { s: "gamma", name: "gyromagnetic ratio, in radians per second for each tesla", unit: "rad/s/T", min: 6e7, max: 2.7e8, step: 1e6, start: 2.68e8, marks: [["Hydrogen", 268000000]], more: true },
  ],
  still: 1.7,
  finds: { "rf-flip-angle": flipped },
  draw(v, t, kept) {
    const cx = 104, cy = 108, R = 78, full = flipped(v) * DEG, q = full * Math.min(1, (t % (v.T_rf + 1.8)) / v.T_rf), at = (a: number, r = R): P => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    let s = dot(cx, cy, R, "pp-thin") + line(cx, cy + R, cx, 14, "pp-thin pp-dash") + line(cx - R, cy, cx + R, cy, "pp-thin pp-dash") + small(cx + 8, 20, "field ↑", "start") + small(cx, 210, `after the pulse: ${say(flipped(v), "deg", 3)}`);
    if (kept) s += line(cx, cy, ...at(flipped(kept) * DEG), "pp-kept");
    s += line(cx, cy, ...at(full), "pp-thin pp-dots") + path(range(0, q, 40).map((a) => at(a, 40)), "pp-c") + arrow(cx, cy, ...at(q), "pp-a pp-thick", 12);
    const bar = (y: number, x: number, cls: string, name: string): string => { const o = 276, w = x * 62; return small(o, y - 8, name) + rect(Math.min(o, o + w), y, Math.abs(w), 14, `${cls} pp-full`) + line(o, y - 4, o, y + 18, "pp-line") + line(o - 62, y + 22, o + 62, y + 22, "pp-thin") + [-1, 0, 1].map((k) => line(o + k * 62, y + 19, o + k * 62, y + 25, "pp-thin") + small(o + k * 62, y + 38, k < 0 ? "−1" : String(k))).join(""); };
    return s + bar(46, Math.cos(q), "pp-a", "along the field") + bar(132, Math.sin(q), "pp-b", "across it: signal");
  },
  says(v) {
    const a = flipped(v), across = Math.abs(Math.sin(a * DEG));
    if (across > 0.9995) return "After the pulse it lies across the field, and the signal is as good as at its greatest. A much longer or stronger pulse would make it weaker again.";
    if (a < 2) return "This pulse hardly turns the magnetisation at all, so there is next to no signal.";
    if (across < 0.03) return "After the pulse it points almost straight against the field, so there is hardly any signal.";
    return `After the pulse, the part across the field has ${pct(across)} of the length of the whole arrow, and this part gives the signal. ${a < 90 ? "A longer pulse would give more, up to 90°." : "The pulse goes past 90°, where the signal would have been greatest."}`;
  },
  guesses: [
    { ask: "Make the pulse twice as strong, but only half as long. Does the arrow turn further?", from: { b_1: 4, T_rf: 1, gamma: 2.68e8 }, to: { b_1: 8, T_rf: 0.5, gamma: 2.68e8 }, tell: "No, it turns through the same 61°. Only strength times time counts, so a stronger pulse can be shorter." },
    { ask: "This pulse turns the arrow by 90° and gives the greatest signal. Does a pulse of twice the strength give twice the signal?", from: { b_1: 5, T_rf: 1.17, gamma: 2.68e8 }, to: { b_1: 10, T_rf: 1.17, gamma: 2.68e8 }, tell: "No, almost none. It turns the arrow by 180°, so that it points against the field, and nothing is left across." },
  ],
};

// ---------- MRI signals ----------
/** Magnetisation a time TI after it was turned over, and the time at which it is zero. */
export const risen = (v: Values, t = v.TI): number => v.C * (1 - 2 * Math.exp(-t / v.T_1));
/** A patch of an MRI picture: black for no signal, white for 10 mA/m. */
const patch = (x: number, y: number, w: number, S: number): string => rect(x, y, w, w, "pp-dark") + `<g color="#fff"><rect x="${x}" y="${y}" width="${w}" height="${w}" class="pp-light" fill-opacity="${(Math.abs(S) / 10).toFixed(3)}"/></g>` + rect(x, y, w, w, "pp-frame");
/** Common values of T₁ from the records. */
const TISSUES: [string, number][] = [["Lipids, 1.5 T", 260], ["Liver, 1.5 T", 490], ["White matter, 1.5 T", 790], ["Grey matter, 1.5 T", 920], ["Blood in arteries, 1.5 T", 1200]];
const nulling: Live = {
  id: "dark-tissue", entries: ["inversion-recovery-long-repetition"], title: "Make a tissue disappear", w: 360, h: 236, unit: "mA/m", moves: false, keeps: true,
  caption: "A pulse of 180° has turned the magnetisation upside down. Left: the magnetisation when the scanner measures (navy arrow, up is along the field). Below it: how bright this tissue then looks in a picture that shows only the size of the signal. Right: the recovery against time. The green mark is the moment without any signal. The scanner waits more than five times T₁ before it starts again.",
  controls: [
    { s: "TI", name: "time from the pulse of 180° to the measurement", unit: "ms", min: 0, max: 3000, step: 5, start: 200 },
    { s: "T_1", name: "relaxation time T₁ of the tissue", unit: "ms", min: 200, max: 1500, step: 10, start: 800, marks: TISSUES },
    { s: "C", name: "magnetisation when fully recovered", unit: "mA/m", min: 2, max: 10, step: 0.5, start: 10, more: true },
  ],
  finds: { "inversion-recovery-long-repetition": (v) => risen(v) },
  draw(v, _t, kept) {
    const y0 = 98, per = 7.6, M = risen(v), X = 128, px = (t: number): number => X + t * 0.073, none = v.T_1 * Math.LN2;
    let s = line(20, y0, 76, y0, "pp-line") + (Math.abs(M) * per > 3 ? arrow(48, y0, 48, y0 - M * per, "pp-a pp-thick", Math.min(12, Math.abs(M) * per * 0.6)) : dot(48, y0, 3, "pp-a pp-full")) + patch(26, 186, 44, M) + small(76, 213, "in the", "start") + small(76, 227, "picture", "start");
    if (kept) s += line(24, y0 - risen(kept) * per, 72, y0 - risen(kept) * per, "pp-kept") + curve(X, px(3000), (x) => y0 - risen(kept, (x - X) / 0.073) * per, "pp-kept");
    s += line(X, 20, X, 176, "pp-line") + line(X, y0, 350, y0, "pp-line") + [-10, 10].map((q) => line(X - 4, y0 - q * per, X, y0 - q * per, "pp-line") + small(X - 7, y0 - q * per + 5, q < 0 ? "−10" : "10", "end")).join("") + small(X - 7, y0 + 5, "0", "end") + small(X + 6, 16, "mA/m", "start");
    s += [0, 1, 2, 3].map((q) => line(px(q * 1000), 176, px(q * 1000), 181, "pp-line") + small(px(q * 1000) - (q === 3 ? 6 : 0), 196, q === 3 ? "3 s" : String(q))).join("") + line(X, 176, px(3000), 176, "pp-line");
    s += line(px(none), y0 - 12, px(none), y0 + 12, "pp-c pp-thick") + curve(X, px(3000), (x) => y0 - risen(v, (x - X) / 0.073) * per, "pp-a") + dot(px(v.TI), y0 - M * per, 5, "pp-a pp-full");
    return s + small(px(none) + 7, y0 + 25, `no signal at ${say(none, "ms", 3)}`, "start");
  },
  says(v) {
    const M = risen(v), none = v.T_1 * Math.LN2;
    return Math.abs(M) < 0.02 * v.C ? "The magnetisation is on its way through zero, so this tissue stays dark. Tissue with another T₁ would still show." : M < 0 ? `It still points against the field. In ${say(none - v.TI, "ms", 3)} it would pass through zero.` : `It passed through zero ${say(v.TI - none, "ms", 3)} ago and has regained ${pct(M / v.C)} of its full strength.`;
  },
  guesses: [
    { ask: "Right after the pulse the tissue looks bright. Wait 555 ms before measuring. Is it brighter or darker?", from: { TI: 0, T_1: 800, C: 10 }, to: { TI: 555, T_1: 800, C: 10 }, tell: "Black. The magnetisation has to go from upside down to upright, and at this moment it is just passing through zero." },
    { ask: "Keep this waiting time, but look at a tissue with half the T₁. Is it black as well?", from: { TI: 555, T_1: 800, C: 10 }, to: { TI: 555, T_1: 400, C: 10 }, tell: "No, it shows with half of its full strength. It passed through zero earlier, at 277 ms. So the waiting time can hide one tissue and still show others." },
  ],
};
/** Magnetisation along the field just before each pulse, as a part of M_0, and the best angle in degrees. */
export const ready = (v: Values, a = v.theta): number => { const E = Math.exp(-v.TR / v.T_1); return (1 - E) / (1 - Math.cos(a * DEG) * E); };
export const signal = (v: Values, a = v.theta): number => v.M_0 * Math.sin(a * DEG) * ready(v, a);
export const ernst = ({ TR, T_1 }: Values): number => Math.acos(Math.exp(-TR / T_1)) / DEG;
const tempo = (o: { id: string; entry: string; title: string; best: boolean; caption: string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 226, unit: o.best ? "deg" : "mA/m", moves: false, keeps: true,
  caption: o.caption, guesses: o.guesses,
  controls: [
    ...(o.best ? [] : [{ s: "theta", name: "angle of each pulse", unit: "deg", min: 1, max: 90, step: 1, start: 60 }]),
    { s: "TR", name: "time from one pulse to the next", unit: "ms", min: 50, max: 800, step: 10, start: 100 },
    { s: "T_1", name: "relaxation time T₁ of the tissue", unit: "ms", min: 200, max: 1500, step: 10, start: 800, marks: TISSUES },
    ...(o.best ? [] : [{ s: "M_0", name: "magnetisation when fully recovered", unit: "mA/m", min: 5, max: 10, step: 0.5, start: 10, more: true }]),
  ],
  finds: { [o.entry]: o.best ? ernst : (v) => signal(v) },
  draw(v0, _t, kept0) {
    const all = (u: Values): Values => (o.best ? { M_0: 10, theta: ernst(u), ...u } : u), v = all(v0), kept = kept0 && all(kept0), x0 = 28, y0 = 176, per = 13.6, a = v.theta * DEG, M = v.M_0 * ready(v) * per, S = signal(v);
    let s = line(x0, y0, x0, 34, "pp-thin pp-dash") + line(x0, y0, 168, y0, "pp-line") + rect(x0 - 5, y0 - v.M_0 * per, 10, v.M_0 * per, "pp-area") + line(x0 - 9, y0 - v.M_0 * per, x0 + 9, y0 - v.M_0 * per, "pp-line") + small(x0 + 13, y0 - v.M_0 * per - 4, "full", "start");
    s += line(x0, y0, x0, y0 - M, "pp-a pp-thick pp-faint") + arc(x0, y0, M, Math.PI / 2 - a, Math.PI / 2, "pp-c") + arrow(x0, y0, x0 + M * Math.sin(a), y0 - M * Math.cos(a), "pp-a pp-thick", Math.min(11, M * 0.6)) + line(x0 + M * Math.sin(a), y0 - M * Math.cos(a), x0 + M * Math.sin(a), y0, "pp-thin pp-dots") + rect(x0, y0 + 2, S * per, 8, "pp-b pp-full") + small(x0, y0 + 26, `signal ${say(S, "mA/m")}`, "start");
    const X = 206, w = 140, px = (q: number): number => X + (q / 90) * w, py = (q: number): number => y0 - q * 14, best = ernst(v);
    s += line(X, y0, X, 34, "pp-line") + line(X, y0, X + w, y0, "pp-line") + [0, 45, 90].map((q) => line(px(q), y0, px(q), y0 + 4, "pp-line") + small(px(q), y0 + 18, `${q}°`)).join("") + [5, 10].map((q) => line(X - 4, py(q), X, py(q), "pp-line") + small(X - 7, py(q) + 5, String(q), "end")).join("") + small(X + 6, 18, "mA/m", "start") + small(X + w / 2, y0 + 36, "angle of the pulse");
    if (kept) s += curve(X, X + w, (x) => py(signal(kept, ((x - X) / w) * 90)), "pp-kept");
    s += line(px(best), y0, px(best), py(signal(v, best)) - 14, "pp-c pp-dash") + curve(X, X + w, (x) => py(signal(v, ((x - X) / w) * 90)), "pp-b");
    return s + small(Math.min(px(best), X + w - 34), py(signal(v, best)) - 20, `best: ${say(best, "deg")}`) + dot(px(v.theta), py(S), 5, "pp-b pp-full");
  },
  says(v0) {
    const best = ernst(v0), v = o.best ? { M_0: 10, theta: best, ...v0 } : v0, r = ready(v);
    if (o.best) return `Before each pulse the magnetisation is back to ${pct(r)} of its full size. The best pulse leaves ${pct(Math.cos(best * DEG))} of that standing along the field.`;
    return `Before each pulse the magnetisation is back to ${pct(r)} of its full size. ${Math.abs(v.theta - best) < 1 ? "This is about the best angle for this tempo." : v.theta > best ? "Smaller pulses, down to the best angle, would use up less of it and give more signal." : "Larger pulses, up to the best angle, would bring more of it across the field and give more signal."}`;
  },
});
const smallPulses = tempo({
  id: "small-pulses", entry: "spoiled-gradient-echo-signal", title: "Turn less, get more", best: false,
  caption: "Left: the magnetisation of a tissue that gets one pulse after another. The faint line shows how much has grown back just before a pulse (the pale bar is the full size), the navy arrow where the pulse turns it. Its part across the field, the brown bar, is the signal. Right: the signal for every angle, with the best one marked. The pulses have gone on for a long time, and nothing is left across the field before the next one.",
  guesses: [
    { ask: "A pulse of 90° brings everything across the field. With pulses every 100 ms, would 28° give a weaker signal?", from: { theta: 90, TR: 100, T_1: 800, M_0: 10 }, to: { theta: 28, TR: 100, T_1: 800, M_0: 10 }, tell: "No, one that is 2.1 times as strong. Pulses of 90° use up everything, and in 100 ms only 12% grows back. Small pulses leave most of it standing." },
    { ask: "Now leave six times as much time between the pulses. Is 28° still the best angle?", from: { theta: 28, TR: 100, T_1: 800, M_0: 10 }, to: { theta: 28, TR: 600, T_1: 800, M_0: 10 }, tell: "No, the best angle moves up to 62°. With more time to grow back, it pays to use more of the magnetisation each time." },
  ],
});
const bestAngle = tempo({
  id: "best-angle", entry: "ernst-angle", title: "The best pulse for the tempo", best: true,
  caption: "Left: the magnetisation of a tissue that gets one pulse after another, always with the best angle. The faint line shows how much has grown back just before a pulse (the pale bar is the full size), the navy arrow where the pulse turns it. The brown bar is the signal. Right: the signal for every angle. The curve is highest at the Ernst angle. The full size is taken as 10 mA/m.",
  guesses: [
    { ask: "Send the pulses four times as fast. Should each one turn the magnetisation further to make up for it, or less far?", from: { TR: 400, T_1: 800 }, to: { TR: 100, T_1: 800 }, tell: "Less far: 28° instead of 53°. There is less time to grow back between two pulses, so each may use up less." },
    { ask: "Another tissue takes twice as long to recover, and you give it twice the time. Does the best angle change?", from: { TR: 200, T_1: 500 }, to: { TR: 400, T_1: 1000 }, tell: "No, it stays at 48°, and so does the signal. Only the ratio of the two times is in the formula." },
  ],
});
/** Frequency difference from the centre in kilohertz: gradient in mT/m, place in cm. */
export const offset = ({ gamma, G, r }: Values): number => (gamma * G * r) / 100;
const place: Live = {
  id: "place-by-frequency", entries: ["gradient-frequency-position"], title: "Tell the place by the frequency", w: 360, h: 236, unit: "kHz", moves: true, keeps: true,
  caption: "A row of nuclei across the scanner, with the field above each. The field grows from left to right; the difference is drawn far too large beside the main field. The view turns along with the nuclei in the centre, so these seem to stand still. The others run ahead or fall behind, shown 100 000 times slower than real. Bottom: the frequencies that come from the nine places. Brown: the place that you choose.",
  controls: [
    { s: "r", name: "place, measured from the centre", unit: "cm", min: -20, max: 20, step: 0.5, start: 10 },
    { s: "G", name: "gradient of the field", unit: "mT/m", min: 0, max: 40, step: 1, start: 20 }, gyro,
  ],
  still: 0.15,
  finds: { "gradient-frequency-position": offset },
  draw(v, t, kept) {
    const x = (r: number): number => 180 + r * 7.8, fx = (f: number): number => 180 + f * 0.45, clock = (r: number, y: number, R: number, cls: string): string => { const q = (TAU * t * offset({ ...v, r })) / 100; return dot(x(r), y, R, cls === "pp-a" ? "pp-thin" : cls) + arrow(x(r), y, x(r) + R * Math.sin(q), y - R * Math.cos(q), cls, 7); };
    let s = "";
    for (let r = -20; r <= 20; r += 5) s += arrow(x(r), 62, x(r), 34 - v.G * r * 0.028, "pp-line", 8) + clock(r, 88, 13, "pp-a") + line(x(r), 104, fx(offset({ ...v, r })), 184, "pp-thin pp-dots") + line(fx(offset({ ...v, r })), 176, fx(offset({ ...v, r })), 192, "pp-a");
    s += small(4, 18, "field", "start") + line(fx(offset(v)), 172, fx(offset(v)), 196, "pp-b pp-thick") + line(x(v.r), 158, fx(offset(v)), 172, "pp-b") + `<g fill="#fff">${dot(x(v.r), 138, 18, "pp-wheel")}</g>` + clock(v.r, 138, 18, "pp-b");
    if (kept) s += line(fx(offset(kept)), 166, fx(offset(kept)), 200, "pp-kept");
    s += line(10, 198, 350, 198, "pp-line") + [-300, -150, 0, 150, 300].map((f) => line(fx(f), 198, fx(f), 203, "pp-line") + small(fx(f), 217, f ? `${f < 0 ? "−" : "+"}${Math.abs(f)}` : "0")).join("");
    return s + small(180, 233, "frequency difference in kHz");
  },
  says(v) {
    const f = offset(v), each = (v.gamma * v.G) / 100;
    if (!v.G) return "Without a gradient all nuclei turn at the same rate, so the frequency tells nothing about the place.";
    return `Every centimetre shifts the frequency by ${say(each, "kHz")}. ${Math.abs(f) < 1e-9 ? "At the centre there is no difference, however steep the gradient." : f > 0 ? "These nuclei run ahead of those in the centre." : "These nuclei fall behind those in the centre."}`;
  },
  handle: { at: (v) => [180 + v.r * 7.8, 158], drag: (x, _y, v) => ({ ...v, r: (x - 180) / 7.8 }) },
  guesses: [
    { ask: "Make the gradient twice as steep. Do the nuclei in the centre turn faster?", from: { r: 0, G: 15, gamma: 42.58 }, to: { r: 0, G: 30, gamma: 42.58 }, tell: "No, nothing changes there. The gradient adds to the field on one side and takes away on the other. The frequencies of the other places spread out to twice the width." },
    { ask: "Go to the same distance on the other side of the centre. Is the frequency the same?", from: { r: 10, G: 20, gamma: 42.58 }, to: { r: -10, G: 20, gamma: 42.58 }, tell: "No, it is as much lower as it was higher: −85 kHz instead of +85 kHz. That is why the scanner can tell the two sides apart." },
  ],
};

// ---------- two masses on a rope ----------
const EARTH: Control = { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 12, step: 0.01, start: 9.8, marks: [["Earth", 9.8], ["Moon", 1.62]] };
export const tug = ({ m_1, m_2, g }: Values): number => (g * (m_1 - m_2)) / (m_1 + m_2);
const atwood: Live = {
  id: "two-on-a-rope", entries: ["atwood-acceleration"], title: "Hang two masses on one rope", w: 360, h: 236, moves: true, keeps: true,
  caption: "Two masses hang on a rope over a pulley and are let go from rest. Lengths are to scale, and the motion is shown at half speed; it stops after 0.65 m and starts again, after 19 seconds at the latest. Right: the difference of the two weights, which drives the motion, and the mass that it has to move. There is no friction, and the rope and the pulley have hardly any mass.",
  controls: [
    { s: "m_1", name: "mass on the left", unit: "kg", min: 0.5, max: 5, step: 0.05, start: 2 },
    { s: "m_2", name: "mass on the right", unit: "kg", min: 0.5, max: 5, step: 0.05, start: 1 }, EARTH,
  ],
  still: 0.9,
  finds: { "atwood-acceleration": tug },
  draw(v, t, kept) {
    const y0 = 118, m = 80, far = 0.65, a = tug(v), end = a ? Math.sqrt((2 * far) / Math.abs(a)) : 9, now = (t % (2 * Math.min(end, 9) + 1.2)) / 2;
    const down = (u: Values): number => { const b = tug(u); return Math.sign(b) * Math.min(far, 0.5 * Math.abs(b) * now * now) * m; }, size = (q: number): number => 17 * Math.cbrt(q);
    const pair = (u: Values, f: (x: number, y: number, q: number, name: string) => string): string => f(80, y0 + down(u), u.m_1, "1") + f(130, y0 - down(u), u.m_2, "2");
    let s = line(60, 10, 150, 10, "pp-ground") + line(105, 10, 105, 36, "pp-line") + dot(105, 36, 25, "pp-wheel") + dot(105, 36, 3, "pp-line pp-full");
    if (kept) s += pair(kept, (x, y, q) => rect(x - size(q) / 2, y, size(q), size(q), "pp-kept"));
    s += pair(v, (x, y, q) => line(x, 36, x, y, "pp-line") + box(x - size(q) / 2, y, size(q), size(q)) + text(x + (x < 100 ? -1 : 1) * (size(q) / 2 + 5), y + size(q) / 2 + 5, say(q, "kg"), x < 100 ? "end" : "start", "pp-small pp-on"));
    s += line(10, 40, 10, 40 + m, "pp-line") + line(6, 40, 14, 40, "pp-line") + line(6, 40 + m, 14, 40 + m, "pp-line") + small(2, 33, "1 m", "start");
    const X = 206, bar = (y: number, x: number, per: number, cls: string, name: string, val: string, past = 0): string => small(X, y - 8, name, "start") + rect(X, y, x * per, 14, cls) + small(X + Math.max(x * per, past) + 6, y + 12, val, "start"), force = Math.abs(v.m_1 - v.m_2) * v.g;
    s += bar(50, force, 1.7, "pp-b pp-full", "difference of weights", say(force, "N")) + bar(104, v.m_1 + v.m_2, 9, "pp-a pp-full", "mass to be moved", say(v.m_1 + v.m_2, "kg"));
    return s + bar(158, Math.abs(a), 7, "pp-c pp-full", "acceleration", say(Math.abs(a), "m/s^2"), v.g * 7) + line(X + v.g * 7, 156, X + v.g * 7, 178, "pp-line pp-dash") + small(X, 194, "dashed: free fall", "start");
  },
  says(v) {
    const a = tug(v), T = (2 * v.m_1 * v.m_2 * v.g) / (v.m_1 + v.m_2);
    if (!a) return "The two weights are equal and hold each other: nothing starts to move, however heavy they are.";
    return `The ${a > 0 ? "left" : "right"} mass goes down with ${pct(Math.abs(a) / v.g)} of the acceleration of free fall. The rope pulls up on both with the same ${say(T, "N")}: more than the lighter weight, less than the heavier one.`;
  },
  guesses: [
    { ask: "Double both masses. The difference of the weights is now twice as large. Do they move faster?", from: { m_1: 2, m_2: 1, g: 9.8 }, to: { m_1: 4, m_2: 2, g: 9.8 }, tell: "No, exactly as before. There is twice the pull, but also twice the mass to move." },
    { ask: "Add 1 kg on each side. The difference stays the same. Does the motion?", from: { m_1: 2, m_2: 1, g: 9.8 }, to: { m_1: 3, m_2: 2, g: 9.8 }, tell: "No, it gets slower: 1.96 instead of 3.27 m/s². The same pull now has to move 5 kg instead of 3 kg." },
    { ask: "Make the left mass only a little heavier than the right one. How does it fall?", from: { m_1: 2, m_2: 1, g: 9.8 }, to: { m_1: 2, m_2: 1.8, g: 9.8 }, tell: "Slowly, with about a twentieth of the acceleration of free fall. Such a slow fall is easier to time." },
  ],
};

// ---------- three slides ----------
/** Seconds to the bottom along the cycloid, along a straight slope, and straight down and then level. */
export const slides = ({ a, g }: Values): [number, number, number] => { const u = Math.sqrt(a / g); return [Math.PI * u, Math.sqrt(Math.PI ** 2 + 4) * u, (2 + Math.PI / 2) * u]; };
const brachistochrone: Live = {
  id: "quickest-slide", entries: ["brachistochrone-time"], title: "Race down three slides", w: 360, h: 236, moves: true, keeps: true,
  caption: "Three beads are let go from rest at the same point and slide without friction to the same lowest point: along the cycloid (navy), along a straight slope (brown, dashed), and straight down and then level, round a tiny smooth bend (green, dotted). Lengths are to scale. Press Play to see the race at half speed.",
  controls: [{ s: "a", name: "size of the cycloid (it is twice this deep)", unit: "m", min: 0.35, max: 1.5, step: 0.01, start: 1 }, EARTH],
  still: 1.1,
  finds: { "brachistochrone-time": (v) => slides(v)[0] },
  draw(v, t, kept) {
    const x0 = 24, y0 = 24, m = 60, T = slides(v), now = (t % (2 * T[1] + 1.2)) / 2, u = Math.sqrt(v.a / v.g), at = (x: number, y: number): P => [x0 + x * m, y0 + y * m], W = Math.PI * v.a, H = 2 * v.a;
    const cyc = (q: number, a = v.a): P => at(a * (q - Math.sin(q)), a * (1 - Math.cos(q)));
    let s = line(...at(0, H), x0 + W * m + 10, y0 + H * m, "pp-c pp-dots") + line(...at(0, 0), ...at(0, H), "pp-c pp-dots") + line(...at(0, 0), ...at(W, H), "pp-b pp-dash");
    if (kept) s += path(range(0, Math.PI, 40).map((q) => cyc(q, kept.a)), "pp-kept");
    s += path(range(0, Math.PI, 60).map((q) => cyc(q)), "pp-a pp-thick");
    const f = Math.min(1, now / T[1]) ** 2, d = 2 * u, beads: [P, string][] = [[now < d ? at(0, Math.min(H, 0.5 * v.g * now * now)) : at(Math.min(W, 2 * Math.sqrt(v.a * v.g) * (now - d)), H), "pp-c"], [at(W * f, H * f), "pp-b"], [cyc(Math.min(Math.PI, now / u)), "pp-a"]];
    for (const [q, cls] of beads) s += `<g fill="#fff">${dot(...q, 6, "pp-wheel")}</g>` + dot(...q, 5, `${cls} pp-full`);
    for (const [i, name] of ["cycloid", "straight", "down, then level"].entries()) s += line(186, 19 + i * 18, 206, 19 + i * 18, ["pp-a pp-thick", "pp-b pp-dash", "pp-c pp-dots"][i]) + small(212, 24 + i * 18, `${name}: ${say(T[i], "s")}`, "start");
    return s + line(24, 226, 84, 226, "pp-line") + line(24, 222, 24, 230, "pp-line") + line(84, 222, 84, 230, "pp-line") + small(90, 231, "1 m", "start");
  },
  says(v) {
    const [a, b] = slides(v);
    return `The bead on the cycloid is at the bottom ${say(b - a, "s", 2)} before the one on the straight slope. It falls steeply first, so it has a high speed for the rest of the way.`;
  },
  guesses: [
    { ask: "The straight slope is the shortest way. Make all three slides twice as large: does the straight one win now?", from: { a: 0.5, g: 9.8 }, to: { a: 1, g: 9.8 }, tell: "No. At any size, the straight slope takes 19% longer than the cycloid. It is the shortest way, but the bead picks up speed too slowly on it." },
    { ask: "Make the slide four times as large. How much longer does the ride take?", from: { a: 0.35, g: 9.8 }, to: { a: 1.4, g: 9.8 }, tell: "Only twice as long. The way is four times as long, but the deeper drop makes the bead faster: the time grows with the square root of the size." },
    { ask: "Race on the Moon. Which of the three wins there?", from: { a: 1, g: 9.8 }, to: { a: 1, g: 1.62 }, tell: "The cycloid again. All three take 2.46 times as long, so the order stays the same. Press Play to see them draw apart." },
  ],
};

// ---------- off a dome ----------
export const LEAVES = Math.acos(2 / 3) / DEG;
/** Pull of gravity towards the centre, and what is needed to stay on the curve, in newtons. */
export const inward = ({ m, g, theta }: Values): [number, number] => [m * g * Math.cos(theta * DEG), 2 * m * g * (1 - Math.cos(theta * DEG))];
const dome: Live = {
  id: "off-the-dome", entries: ["sliding-off-sphere"], title: "Slide off a dome", w: 360, h: 236, moves: false, keeps: true,
  caption: "After the slightest push, a small object slides down from rest at the top of a smooth dome, without friction. Brown: its weight. Navy: the push of the dome. Right: gravity pulls towards the centre with the whole bar. The hatched part is needed to keep the object on its curve, and only the rest presses on the dome. After the green mark it flies off along the dashed line.",
  controls: [
    { s: "theta", name: "angle from the top", unit: "deg", min: 0, max: 48.1, step: 0.1, start: 25 },
    { s: "m", name: "mass of the object", unit: "kg", min: 0.5, max: 2, step: 0.05, start: 1.5 }, { ...EARTH, max: 10 },
  ],
  finds: { "sliding-off-sphere": (v) => { const [a, b] = inward(v); return a - b; } },
  draw(v, _t, kept) {
    const cx = 36, cy = 214, R = 146, on = (q: number, r = R): P => [cx + r * Math.sin(q * DEG), cy - r * Math.cos(q * DEG)], [x, y] = on(v.theta, R + 5), per = 2.6, [pull, need] = inward(v), F = pull - need;
    let s = area([[cx, cy], ...range(0, 90, 50).map((q) => on(q))], "pp-block") + line(cx - 30, cy, 236, cy, "pp-ground") + line(cx, cy, ...on(v.theta), "pp-thin pp-dash") + line(cx, cy, cx, cy - R, "pp-thin pp-dash") + line(...on(LEAVES, R - 9), ...on(LEAVES, R + 9), "pp-c pp-thick");
    const [lx, ly] = on(LEAVES, R + 5), fly = (d: number): number => ly + (d * Math.sqrt(5)) / 2 + (d * d * 9) / ((16 * (R + 5)) / 3);
    s += path(range(0, 90, 60).map((d): P => [lx + d, fly(d)]).filter((p) => p[1] <= cy), "pp-c pp-dash");
    if (kept) s += dot(...on(kept.theta, R + 5), 6, "pp-kept");
    s += arrow(x, y + 9, x, y + 9 + v.m * v.g * per, "pp-b pp-thick", Math.min(9, v.m * v.g * per * 0.6)) + (F * per > 1 ? arrow(...on(v.theta, R + 14), ...on(v.theta, R + 14 + F * per), "pp-a pp-thick", Math.min(9, F * per * 0.6)) : "") + dot(x, y, 6, "pp-line pp-full");
    if (v.theta > 6) s += arc(cx, cy, 34, (90 - v.theta) * DEG, Math.PI / 2, "pp-c") + small(cx + 52 * Math.sin((v.theta / 2) * DEG), cy - 52 * Math.cos((v.theta / 2) * DEG) + 5, say(v.theta, "deg"));
    s += small(172, 40, "weight", "start") + line(150, 36, 168, 36, "pp-b pp-thick") + small(172, 22, "push", "start") + line(150, 18, 168, 18, "pp-a pp-thick");
    const X = 276, w = 24, k = 7, lines = range(0, Math.floor((need * k) / 6), Math.max(1, Math.floor((need * k) / 6))).map((i) => line(X, cy - i * 6, X + w, cy - i * 6, "pp-b")).join("");
    s += rect(X, cy - pull * k, w, F * k, "pp-a pp-full") + lines + rect(X, cy - pull * k, w, pull * k, "pp-frame") + [0, 10, 20].map((q) => line(X - 5, cy - q * k, X, cy - q * k, "pp-line") + small(X - 8, cy - q * k + 5, q === 20 ? "20 N" : String(q), "end")).join("");
    const mid = (q: number): number => cy - q * k + 5;
    return s + (F * k > 12 ? small(X + w + 6, mid(need + F / 2), "push", "start") : "") + (need * k > 12 ? small(X + w + 6, mid(need / 2), "needed", "start") : "") + small(X + 14, 56, "pull inwards");
  },
  says(v) {
    const [a, b] = inward(v), share = (a - b) / (v.m * v.g);
    if (!v.theta) return "It is still at rest at the top, so the dome carries its whole weight.";
    if (v.theta < 6) return "It has moved only a little, so the dome still carries nearly its whole weight.";
    return `The dome pushes with ${pct(share)} of the weight. ${share < 0.03 ? "The object is about to leave the dome." : `If it were held still here, it would be ${pct(Math.cos(v.theta * DEG))}: the rest of gravity's inward pull is used up by the curve.`}`;
  },
  handle: { at: (v) => [36 + 151 * Math.sin(v.theta * DEG), 214 - 151 * Math.cos(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: Math.atan2(Math.max(0, x - 36), Math.max(1, 214 - y)) / DEG }) },
  guesses: [
    { ask: "At 45° the dome is only as steep as an ordinary slope. Does it still carry a good part of the weight?", from: { theta: 20, m: 1.5, g: 9.8 }, to: { theta: 45, m: 1.5, g: 9.8 }, tell: "No, only 12%. If it were held still there, it would be 71%, but the object is fast by now, and most of gravity's inward pull is needed to bend its path." },
    { ask: "Take four times the mass. Does the heavier object stay on the dome for longer?", from: { theta: 48, m: 0.5, g: 9.8 }, to: { theta: 48, m: 2, g: 9.8 }, tell: "No, it leaves at the same 48.2°. Weight, push and the force for the curve all grow by the same factor." },
    { ask: "Slide off the dome on the Moon, where everything is slower. Where does the object leave it?", from: { theta: 48, m: 2, g: 9.8 }, to: { theta: 48, m: 2, g: 1.62 }, tell: "At the same place. Gravity gives the object its speed and also holds it down, so its strength cancels." },
  ],
};

// ---------- over the top ----------
export const pendulumH = ({ p_theta: p, m, l, g, theta }: Values): number => (p * p) / (2 * m * l * l) - m * g * l * Math.cos(theta * DEG);
/** Angle in radians and momentum t seconds later (Runge-Kutta, steps of a hundredth of a second). */
export function swing({ p_theta, m, l, g, theta }: Values, t: number): [number, number] {
  let q = theta * DEG, p = p_theta;
  const k = Math.ceil(t * 100), h = k ? t / k : 0, I = m * l * l, f = (a: number): number => -m * g * l * Math.sin(a);
  for (let i = 0; i < k; i++) {
    const a1 = p / I, b1 = f(q), a2 = (p + (h / 2) * b1) / I, b2 = f(q + (h / 2) * a1), a3 = (p + (h / 2) * b2) / I, b3 = f(q + (h / 2) * a2), a4 = (p + h * b3) / I, b4 = f(q + h * a3);
    q += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); p += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
  }
  return [q, p];
}
const overTop: Live = {
  id: "over-the-top", entries: ["hamiltonian-pendulum"], title: "Kick it over the top", w: 360, h: 232, moves: true, keeps: true,
  caption: "Left: a mass on a light, stiff rod, to scale. It gets the angular momentum that you choose at the angle that you choose, and then moves freely. The brown arrow is its velocity, longer when it is faster. Right: the curve is the height energy at every angle, counted from the height of the pivot, and the green line is the energy H, which stays the same. Where the line lies below the curve, the pendulum cannot be. Shown at true speed, and started again after 10 seconds.",
  controls: [
    { s: "p_theta", name: "angular momentum of the kick", unit: "kg*m^2/s", min: -7, max: 7, step: 0.1, start: 5 },
    { s: "theta", name: "angle where it is kicked", unit: "deg", min: -180, max: 180, step: 1, start: 0 },
    { s: "l", name: "length of the rod", unit: "m", min: 0.8, max: 1.2, step: 0.01, start: 1 },
    { s: "m", name: "mass at the end", unit: "kg", min: 1, max: 2, step: 0.05, start: 1, more: true }, fixed("g", "gravity", "m/s^2", 9.8),
  ],
  still: 0.25,
  finds: { "hamiltonian-pendulum": pendulumH },
  draw(v, t, kept) {
    const cx = 92, cy = 112, m = 66, [q, p] = swing(v, t % 10), x = cx + v.l * m * Math.sin(q), y = cy + v.l * m * Math.cos(q), sp = (p / (v.m * v.l)) * 5, rim = (7 + 2 * (v.m - 1)) * Math.sign(sp);
    let s = dot(cx, cy, v.l * m, "pp-thin pp-dots") + line(cx, cy, x, y, "pp-ground") + dot(cx, cy, 4, "pp-line pp-full") + (Math.abs(sp) > 1 ? arrow(x + rim * Math.cos(q), y - rim * Math.sin(q), x + (sp + rim) * Math.cos(q), y - (sp + rim) * Math.sin(q), "pp-b", Math.min(9, Math.abs(sp) * 0.6)) : "") + dot(x, y, 7 + 2 * (v.m - 1), "pp-a pp-full");
    const X = 214, w = 134, px = (d: number): number => X + ((d + 180) / 360) * w, py = (E: number): number => 136 - E * 2.35, U = (d: number, u = v): number => -u.m * u.g * u.l * Math.cos(d * DEG), H = pendulumH(v), deg = q / DEG, wrap = ((((deg + 180) % 360) + 360) % 360) - 180;
    if (kept) s += curve(X, X + w, (a) => py(U(((a - X) / w) * 360 - 180, kept)), "pp-kept") + line(X, py(pendulumH(kept)), X + w, py(pendulumH(kept)), "pp-kept");
    s += line(X, 16, X, 200, "pp-line") + [-20, 0, 20, 40].map((E) => line(X - 4, py(E), X, py(E), "pp-line") + small(X - 7, py(E) + 5, E < 0 ? "−20" : E === 40 ? "40 J" : String(E), "end")).join("") + [-180, 0, 180].map((d) => line(px(d), 200, px(d), 204, "pp-line") + small(px(d) - (d === 180 ? 8 : 0), 218, d < 0 ? "−180°" : `${d}°`)).join("") + line(X, 200, X + w, 200, "pp-line");
    s += curve(X, X + w, (a) => py(U(((a - X) / w) * 360 - 180)), "pp-a") + line(X, py(H), X + w, py(H), "pp-c pp-thick") + small(X + w + 2, py(H) + 5, "H", "start") + dot(px(wrap), py(U(deg)), 5, "pp-a pp-full");
    return s + line(8, 222, 8 + m, 222, "pp-line") + line(8, 218, 8, 226, "pp-line") + line(8 + m, 218, 8 + m, 226, "pp-line") + small(14 + m, 227, "1 m", "start");
  },
  says(v) {
    const H = pendulumH(v), top = v.m * v.g * v.l;
    if (Math.abs(H + top) < 1e-9) return "It hangs at rest at the lowest point. This is the least energy it can have.";
    if (Math.abs(H - top) < 0.005 * top) return "The energy is almost exactly that of standing still at the top. The smallest change decides whether it gets over.";
    return H > top ? `It has ${say(H - top, "J", 2)} more than it needs to stand at the top, so it goes round and round the same way.` : `It lacks ${say(top - H, "J", 2)} to reach the top, so it swings to and fro, up to ${say(Math.acos(Math.max(-1, -H / top)) / DEG, "deg")} on each side.`;
  },
  guesses: [
    { ask: "Kicked with 6 kg·m²/s, the pendulum turns back at 147°, before it gets to the top. Kick it a little harder, with 6.5. Does it swing a little further?", from: { p_theta: 6, theta: 0, l: 1, m: 1, g: 9.8 }, to: { p_theta: 6.5, theta: 0, l: 1, m: 1, g: 9.8 }, tell: "Much more than that: it goes over the top and round and round. The energy line now lies above the whole curve, so there is no place left to turn back." },
    { ask: "Give a longer pendulum the same angular momentum. Does it get over the top too?", from: { p_theta: 6.5, theta: 0, l: 1, m: 1, g: 9.8 }, to: { p_theta: 6.5, theta: 0, l: 1.2, m: 1, g: 9.8 }, tell: "No, it turns back at 104°. The same angular momentum means less energy at the end of a longer rod, and the top is higher up as well." },
  ],
};

// ---------- a string that gets shorter ----------
export const wider = ({ theta_1, L_1, L_2 }: Values): number => theta_1 * (L_1 / L_2) ** 0.75;
const shorten: Live = {
  id: "shorten-string", entries: ["pendulum-adiabatic-amplitude"], title: "Slowly pull up the string", w: 360, h: 226, unit: "deg", moves: true, keeps: true,
  caption: "One pendulum before and after its string was made shorter, or longer, very slowly while it was swinging. Lengths and angles are to scale, and both swing at true speed on Earth. The change itself is not shown: it takes many swings. There is no friction and no air. The formula holds for small swings.",
  controls: [
    { s: "L_2", name: "length of the string after the change", unit: "m", min: 0.5, max: 2, step: 0.01, start: 1 },
    { s: "L_1", name: "length of the string before", unit: "m", min: 1, max: 2, step: 0.01, start: 2 },
    { s: "theta_1", name: "largest angle before", unit: "deg", min: 2, max: 6, step: 0.1, start: 5 },
  ],
  finds: { "pendulum-adiabatic-amplitude": wider },
  draw(v, t, kept) {
    const y0 = 18, m = 84, one = (cx: number, L: number, a: number, cls: string, name: string): string => {
      const q = a * DEG, at = (u: number): P => [cx + L * m * Math.sin(u), y0 + L * m * Math.cos(u)], now = q * Math.cos(t * Math.sqrt(9.8 / L)), [x] = at(q);
      return line(cx - 34, y0, cx + 34, y0, "pp-ground") + line(cx, y0, ...at(q), "pp-thin pp-dash") + line(cx, y0, ...at(-q), "pp-thin pp-dash") + arc(cx, y0, L * m, -Math.PI / 2 - q, -Math.PI / 2 + q, "pp-c pp-thick") + line(cx, y0, ...at(now), "pp-line") + dot(...at(now), 7, `${cls} pp-full`) + small(x + 12, y0 + L * m * 0.7, `${say(a, "deg")} each way`, "start") + small(x + 12, y0 + L * m * 0.7 + 17, `${say(200 * L * Math.sin(q), "cm")} wide`, "start") + small(cx, 220, name);
    };
    let s = one(66, v.L_1, v.theta_1, "pp-a", "before");
    if (kept) s += dot(238, y0 + kept.L_2 * m, 8, "pp-kept") + line(238, y0, 238 + kept.L_2 * m * Math.sin(wider(kept) * DEG), y0 + kept.L_2 * m * Math.cos(wider(kept) * DEG), "pp-kept") + line(238, y0, 238 - kept.L_2 * m * Math.sin(wider(kept) * DEG), y0 + kept.L_2 * m * Math.cos(wider(kept) * DEG), "pp-kept");
    return s + one(238, v.L_2, wider(v), "pp-b", "after") + arrow(20, y0, 20, y0 + m, "pp-line", 0.01) + line(16, y0 + m, 24, y0 + m, "pp-line") + small(16, y0 + m + 17, "1 m");
  },
  says(v) {
    const r = v.L_2 / v.L_1, e = 1 / Math.sqrt(r);
    if (Math.abs(r - 1) < 1e-9) return "The string is as long as before, so nothing has changed.";
    if (Math.abs(r - 1) < 0.02) return "The string is almost as long as before, so hardly anything has changed.";
    return r < 1 ? `The swing now holds ${say(e, "", 3)} times as much energy, because whoever pulls the string up works against its pull. The angle is larger, but the way of the bob is shorter.` : `The swing now holds only ${pct(e)} of its energy, because the string pulled on whoever let it down. The angle is smaller, but the way of the bob is longer.`;
  },
  guesses: [
    { ask: "Slowly pull the string up to half its length. Does the pendulum go on swinging through the same angle?", from: { theta_1: 5, L_1: 2, L_2: 2 }, to: { theta_1: 5, L_1: 2, L_2: 1 }, tell: "No, the angle grows to 1.68 times as much, from 5° to 8.4°. The string pulls hardest in the middle of the swing, and pulling against it puts energy into the swing." },
    { ask: "Now pull it up to a quarter of its first length. The angle grows a lot. Does the bob move over a wider stretch, too?", from: { theta_1: 5, L_1: 2, L_2: 2 }, to: { theta_1: 5, L_1: 2, L_2: 0.5 }, tell: "No, a narrower one: 24 cm instead of 35 cm. The angle is 2.83 times as large, but the string is only a quarter as long." },
  ],
};

// ---------- the logistic map ----------
export const next = ({ r, x }: Values, u = x): number => r * u * (1 - u);
/** The first k values, beginning with the start. */
export const steps = (v: Values, k: number): number[] => { const out = [v.x]; for (let i = 0; i < k; i++) out.push(next(v, out[i])); return out; };
const logistic: Live = {
  id: "put-it-back", entries: ["logistic-map"], title: "Put each result back in", w: 360, h: 232, moves: false, keeps: true,
  caption: "Left: the curve gives the next population for every population now. Go up from the present value (green dot) to the curve, then across to the slanted line, where the result becomes the new start. Thin brown lines: the following steps. Right: the same population over 30 steps. Every number is a share of the largest possible population.",
  controls: [
    { s: "r", name: "growth from one step to the next while the population is small", unit: "", min: 0, max: 4, step: 0.01, start: 2.8 },
    { s: "x", name: "population now", unit: "", min: 0, max: 1, step: 0.001, start: 0.2 },
  ],
  finds: { "logistic-map": (v) => next(v) },
  draw(v, _t, kept) {
    const x0 = 30, y0 = 188, w = 150, p = (a: number, b: number): P => [x0 + a * w, y0 - b * w], all = steps(v, 30), X = 214, step = 4.5;
    let s = line(x0, y0, x0 + w, y0, "pp-line") + line(x0, y0, x0, y0 - w, "pp-line") + line(...p(0, 0), ...p(1, 1), "pp-thin") + [0, 0.5, 1].map((q) => line(x0 - 4, y0 - q * w, x0, y0 - q * w, "pp-line") + small(x0 - 7, y0 - q * w + 5, String(q), "end") + line(x0 + q * w, y0, x0 + q * w, y0 + 4, "pp-line") + small(x0 + q * w, y0 + 18, String(q))).join("") + small(x0 + w / 2, y0 + 36, "population now") + small(x0 - 24, 20, "next population", "start");
    if (kept) s += curve(x0, x0 + w, (a) => y0 - next(kept, (a - x0) / w) * w, "pp-kept");
    s += curve(x0, x0 + w, (a) => y0 - next(v, (a - x0) / w) * w, "pp-a") + path(all.slice(1, 26).flatMap((q, i): P[] => [p(q, q), p(q, all[i + 2])]), "pp-b pp-faint") + path([p(v.x, 0), p(v.x, all[1]), p(all[1], all[1])], "pp-b") + dot(...p(v.x, 0), 5, "pp-c pp-full");
    const row = (q: number[], cls: string): string => path(q.map((a, i): P => [X + i * step, y0 - a * w]), cls);
    s += line(X, y0, X + 30 * step + 4, y0, "pp-line") + line(X, y0, X, y0 - w, "pp-line") + [0, 10, 20, 30].map((q) => line(X + q * step, y0, X + q * step, y0 + 4, "pp-line") + small(X + q * step, y0 + 18, String(q))).join("") + small(X + 15 * step, y0 + 36, "steps") + small(X - 4, 20, "population", "start");
    if (kept) s += row(steps(kept, 30), "pp-kept");
    return s + row(all, "pp-thin") + all.map((a, i) => dot(X + i * step, y0 - a * w, i ? 2 : 3.5, i ? "pp-b pp-full" : "pp-c pp-full")).join("");
  },
  says({ r, x }) {
    if (x === 0 || x === 1) return x ? "The population is as large as it can be, and nothing is left to live on: from the next step on it is gone." : "Nobody is there, and nobody comes: zero stays zero at any growth.";
    if (r <= 1) return "With a growth of 1 or less, the population dies out, whatever its start.";
    if (r <= 3) return `In the long run the population settles at ${say(1 - 1 / r, "", 3)}, where the curve crosses the slanted line. The start only decides how it gets there.`;
    if (r < 3.449) return "The steady value is no longer stable. In the long run the population jumps between two values, one step high and one step low, from almost any start.";
    if (r < 3.5699) return "The two values have split again: in the long run the population repeats after four steps or more, from almost any start.";
    return "For a growth above about 3.57 the population mostly jumps about without any order, from almost any start, although each step follows exactly from the one before. In some narrow ranges of the growth it repeats instead: at 3.83, for example, after every three steps.";
  },
  handle: { at: (v) => [30 + 150 * v.x, 188], drag: (x, _y, v) => ({ ...v, x: (x - 30) / 150 }) },
  guesses: [
    { ask: "The population settles at one value. Let it grow a little faster. Does it settle at a higher value?", from: { r: 2.8, x: 0.2 }, to: { r: 3.3, x: 0.2 }, tell: "It does not settle at all. It overshoots, falls back and overshoots again, and jumps between 0.82 and 0.48 for ever." },
    { ask: "With a growth of 3.9 there is no order. Change the start by a thousandth. How long do the two populations stay alike?", from: { r: 3.9, x: 0.2 }, to: { r: 3.9, x: 0.201 }, tell: "For about eight steps. Then they differ by more than a tenth and soon have nothing in common. The rule is exact, but a tiny error at the start spoils every forecast." },
    { ask: "With a growth of 2, does a large population do better in the long run than a small one?", from: { r: 2, x: 0.1 }, to: { r: 2, x: 0.9 }, tell: "No, both end at 0.5. The large one even falls at first, to the 0.18 that the small one also has after one step." },
  ],
};

// ---------- two resting points out of nothing ----------
export const pace = ({ mu, x }: Values): number => mu - x * x;
/** Where it is t seconds later, by small steps; it is left alone once it is far out. */
export function drifted(v: Values, t: number): number {
  let x = v.x;
  const k = Math.ceil(t * 200), h = k ? t / k : 0, f = (u: number): number => v.mu - u * u;
  for (let i = 0; i < k && x > -3; i++) { const a = f(x), b = f(x + (h / 2) * a); x += h * b; }
  return Math.max(x, -3);
}
const saddle: Live = {
  id: "resting-place", entries: ["saddle-node-bifurcation"], title: "Make a place to rest", w: 360, h: 236, moves: true, keeps: true,
  caption: "A ball that rolls as if through thick honey: its speed is the slope of the ground at its place, and it stops at once where the ground is level. The shape of the ground stands for the equation. Below it: the brown arrows show which way it would move from there, a full dot is a stable resting point and a ring an unstable one. One unit of time lasts one second, and it starts again after 8 seconds.",
  controls: [
    { s: "mu", name: "the parameter that is changed", unit: "", min: -1, max: 1, step: 0.01, start: 0.6 },
    { s: "x", name: "where the ball starts", unit: "", min: -1.2, max: 1.2, step: 0.01, start: -0.5 },
  ],
  still: 0,
  finds: { "saddle-node-bifurcation": (v) => pace(v) },
  draw(v, t, kept) {
    const px = (x: number): number => 180 + x * 84, k = 36, U = (x: number, mu: number): number => 92 - (-mu * x + x ** 3 / 3) * k, x = drifted(v, t % 8), y = 172;
    let s = (kept ? curve(px(-2.1), px(2.1), (a) => U((a - 180) / 84, kept.mu), "pp-kept") : "") + curve(px(-2.1), px(2.1), (a) => U((a - 180) / 84, v.mu), "pp-a pp-thick") + dot(px(v.x), U(v.x, v.mu) - 9, 8, "pp-thin");
    if (x > -2.1) { const f = v.mu - x * x, L = f * 26; s += dot(px(x), U(x, v.mu) - 9, 8, "pp-b pp-full") + (Math.abs(L) > 3 ? arrow(px(x), U(x, v.mu) - 24, px(x) + L, U(x, v.mu) - 24, "pp-b", Math.min(9, Math.abs(L) * 0.6)) : ""); }
    s = clip("ground", 0, 0, 360, 160, s) + line(px(-2.1), y, px(2.1), y, "pp-line");
    for (let a = -2; a <= 2.01; a += 0.25) { const f = Math.sign(v.mu - a * a); if (Math.abs(v.mu - a * a) > 0.04) s += arrow(px(a) - f * 7, y, px(a) + f * 7, y, "pp-b", 8); }
    if (v.mu >= 0) { const q = Math.sqrt(v.mu); s += `<g fill="#fff">${dot(px(-q), y, 6, "pp-wheel")}</g>` + dot(px(-q), y, 6, "pp-c") + (q ? dot(px(q), y, 6, "pp-c pp-full") : ""); }
    return s + [-2, -1, 0, 1, 2].map((q) => line(px(q), 184, px(q), 189, "pp-line") + small(px(q), 203, q < 0 ? `−${-q}` : String(q))).join("") + small(180, 224, "place x");
  },
  says(v) {
    const q = Math.sqrt(Math.max(0, v.mu)), a = say(q, "", 3);
    if (v.mu < 0) return `The ground falls to the left everywhere, so there is no place to rest. ${v.mu > -0.15 ? "Near 0 it is almost level, so a ball that comes from the right takes a long time to get past." : "The ball runs off from any start."}`;
    if (v.mu === 0) return `There is one level spot, at 0. A ball that comes from the right creeps up to it, and one on its left runs off.`;
    if (Math.abs(v.x + q) < 1e-9) return "It balances exactly on the hump. The smallest push would send it off to one side.";
    return v.x > -q ? `The ball comes to rest in the hollow at ${a}. It would do so from any start to the right of the hump at −${a}.` : `The ball starts to the left of the hump at −${a}, so it runs off. Any start to the right of the hump would end in the hollow at ${a}.`;
  },
  guesses: [
    { ask: "The ball rests in a hollow. Lower the parameter from 0.6 to −0.1. Does the hollow get shallower, or is it gone?", from: { mu: 0.6, x: 1 }, to: { mu: -0.1, x: 1 }, tell: "It is gone. The hollow and the hump beside it moved together, met at 0 and both disappeared. Now the ball always runs off to the left, though it is slow near 0." },
    { ask: "Start a little further to the left, beyond the hump. Does the ball still find the hollow?", from: { mu: 0.6, x: -0.7 }, to: { mu: 0.6, x: -0.85 }, tell: "No, it runs off to the left. The hump at −0.77 is the border: the same system, and two very different ends." },
  ],
};

// ---------- four ways to behave ----------
/** The two growth rates, the smaller first, or NaN when it circles. */
export const rates = ({ tr, det }: Values): [number, number] => { const D = tr * tr - 4 * det, q = Math.sqrt(Math.abs(D) < 1e-9 ? 0 : D); return [(tr - q) / 2, (tr + q) / 2]; };
/** Where a point is t later, for the system with x' = y and y' = tr y − det x. */
export function carried([x, y]: P, { tr, det }: Values, t: number): P {
  const k = Math.max(1, Math.ceil(Math.abs(t) * 50)), h = t / k, f = (a: number, b: number): P => [b, tr * b - det * a];
  for (let i = 0; i < k && Math.hypot(x, y) < 50; i++) { const a = f(x, y), b = f(x + (h / 2) * a[0], y + (h / 2) * a[1]), c = f(x + (h / 2) * b[0], y + (h / 2) * b[1]), d = f(x + h * c[0], y + h * c[1]); x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); }
  return [x, y];
}
const ways: Live = {
  id: "four-ways", entries: ["stability-two-dimensions"], every: true, title: "Leave, come back, or circle", w: 360, h: 236, moves: true, keeps: false,
  caption: "Left: a map of all such systems. The dot is yours; drag it. Above the green line the state circles. The equation then has no answer that is an ordinary number; the circles grow or shrink at half the trace. Below the line the state comes back, runs off, or does both (saddle). Right: how one system with these values moves, close to its resting point in the middle. The dots start on the dotted circle and move along the lines at true speed; they start again after 4 seconds.",
  controls: [
    { s: "tr", name: "trace: sum of the two growth rates", unit: "1/s", min: -3, max: 3, step: 0.1, start: -0.6 },
    { s: "det", name: "determinant: product of the two growth rates", unit: "1/s^2", min: -2, max: 3, step: 0.1, start: 1 },
  ],
  still: 1,
  finds: { "stability-two-dimensions": (v) => rates(v)[1] },
  draw(v, t) {
    const X = (a: number): number => 82 + a * 23, Y = (b: number): number => 126 - b * 34, cx = 270, cy = 108, m = 46;
    let s = line(X(-3.2), Y(0), X(3.2), Y(0), "pp-line") + line(X(0), Y(3.2), X(0), Y(-2.2), "pp-line") + curve(X(-3.2), X(3.2), (a) => Y(((a - 82) / 23) ** 2 / 4), "pp-c") + small(X(3.35), Y(0) + 5, "tr", "start") + small(X(0) + 6, Y(3) + 2, "det", "start");
    s += small(X(-1.9), Y(-1.7), "saddle") + small(X(1.9), Y(-1.7), "saddle") + small(X(-0.1), Y(2.3), "circles in", "end") + small(X(0.1), Y(2.3), "circles out", "start") + small(X(-2.35), Y(0.22), "back") + small(X(2.15), Y(0.22), "off") + dot(X(v.tr), Y(v.det), 6, "pp-b pp-full");
    s += [-3, 3].map((a) => line(X(a), Y(0), X(a), Y(0) + 4, "pp-line") + small(X(a), Y(0) + 18, a < 0 ? "−3" : "3")).join("") + [-2, 3].map((b) => line(X(0) - 4, Y(b), X(0), Y(b), "pp-line") + small(X(0) - 7, Y(b) + 5, b < 0 ? "−2" : "3", "end")).join("");
    let r = "";
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * TAU + 0.1, start: P = [Math.cos(q), Math.sin(q)], at = (u: number): P => { const [a, b] = carried(start, v, u); return [cx + a * m, cy - b * m]; };
      const way = (T: number): string => { let p = start, o: P[] = [[cx + p[0] * m, cy - p[1] * m]]; for (let j = 0; j < 80 && Math.hypot(...p) < 6; j++) { p = carried(p, v, T / 80); o.push([cx + p[0] * m, cy - p[1] * m]); } return path(o, "pp-front"); };
      r += way(5) + way(-3) + dot(...at(t % 4), 3.2, "pp-b pp-full");
    }
    const [lo, hi] = rates(v), sec = (q: number): string => say(Math.abs(q) < 1e-9 ? 0 : q, "", 3);
    s += small(8, 212, "growth rates λ per second:", "start") + small(8, 229, Number.isNaN(lo) ? (Math.abs(v.tr) < 1e-9 ? "none; circles stay the same" : `none; circles ${v.tr > 0 ? "grow" : "shrink"} at ${sec(Math.abs(v.tr) / 2)}`) : hi - lo < 1e-9 ? `${sec(lo)} (twice)` : `${sec(lo)} and ${sec(hi)}`, "start");
    return s + dot(cx, cy, m, "pp-thin pp-dots") + clip("flow", 184, 22, 172, 172, r) + rect(184, 22, 172, 172, "pp-frame") + dot(cx, cy, 3.5, "pp-line pp-full") + small(cx, 214, "how the state moves");
  },
  says({ tr, det }) {
    const e = 1e-9;
    if (det < -e) return "One growth rate is positive and one negative: it comes closer along one line and leaves along another. Nearly every start leads away from the resting point.";
    if (Math.abs(det) <= e) return Math.abs(tr) <= e ? "Both growth rates are zero: along one line the state does not move at all, and beside it the state drifts away steadily." : "The determinant is zero, so one growth rate is zero: along one line the state does not move at all. This is a border between two kinds.";
    if (Math.abs(tr) <= e) return "With a trace of zero nothing grows and nothing fades: the state goes round for ever on the same closed path.";
    const kind = tr * tr < 4 * det - e ? "It circles round the resting point" : "It moves without circling";
    return tr < 0 ? `${kind} and comes back to it: the resting point is stable.` : `${kind} and gets further away: the resting point is unstable.`;
  },
  handle: { at: (v) => [82 + v.tr * 23, 126 - v.det * 34], drag: (x, y, v) => ({ ...v, tr: (x - 82) / 23, det: (126 - y) / 34 }) },
  guesses: [
    { ask: "It circles in and comes to rest. Change only the sign of the trace. What happens?", from: { tr: -0.6, det: 1 }, to: { tr: 0.6, det: 1 }, tell: "It circles outwards instead and never comes back. The growth rate of the circles is half the trace, so its sign decides." },
    { ask: "The trace is negative, so the two growth rates add up to less than zero. Is the resting point then safe, even with a negative determinant?", from: { tr: -1, det: 1 }, to: { tr: -1, det: -1 }, tell: "No. A negative product means that one rate is positive: here +0.62 and −1.62. One way out is enough to lose the state." },
    { ask: "Make the trace much more negative. Does it still circle on its way in?", from: { tr: -0.6, det: 1 }, to: { tr: -2.6, det: 1 }, tell: "No, it creeps back without going round. Once the square of the trace is more than four times the determinant, both growth rates are ordinary numbers, and here both are negative." },
  ],
};

// ---------- a wide swing ----------
export const smallT = ({ l, g }: Values): number => TAU * Math.sqrt(l / g);
export const wideT = (v: Values): number => smallT(v) * (1 + (v.theta_i * DEG) ** 2 / 16);
const wideSwing: Live = {
  id: "wide-swing", entries: ["pendulum-period-large-swing"], title: "Race a wide swing against a small one", w: 360, h: 236, moves: true, keeps: true,
  caption: "Two pendulums of the same length are let go together: the navy one from the angle that you choose, the grey one from 4°. Lengths are to scale, at true speed, without air. Each mark below is the end of one full swing. The brown line is the present moment. It starts again after 10 seconds. How the bob moves between its ends is slightly simplified. The formula is a first correction: at 90° the true swing takes about 2% longer still.",
  controls: [
    { s: "theta_i", name: "angle where it is let go", unit: "deg", min: 5, max: 90, step: 1, start: 60 },
    { s: "l", name: "length of the pendulum", unit: "m", min: 0.2, max: 1.4, step: 0.01, start: 1 }, EARTH,
  ],
  still: 6.3,
  finds: { "pendulum-period-large-swing": wideT },
  draw(v, t, kept) {
    const cx = 130, y0 = 18, m = 84, now = t % 10, at = (a: number, T: number): P => { const q = a * DEG * Math.cos((TAU * now) / T); return [cx + v.l * m * Math.sin(q), y0 + v.l * m * Math.cos(q)]; }, a = at(4, smallT(v)), b = at(v.theta_i, wideT(v));
    let s = line(cx - 30, y0, cx + 30, y0, "pp-ground") + arc(cx, y0, v.l * m, -Math.PI / 2 - v.theta_i * DEG, -Math.PI / 2 + v.theta_i * DEG, "pp-thin pp-dots") + line(cx, y0, ...a, "pp-thin") + dot(...a, 7, "pp-thin pp-full") + line(cx, y0, ...b, "pp-line") + dot(...b, 7, "pp-a pp-full");
    const X = 52, per = 29.5, row = (y: number, T: number, cls: string): string => { let o = line(X, y, X + 10 * per, y, "pp-thin"); for (let k = 0; k * T <= 10; k++) o += line(X + k * T * per, y - 7, X + k * T * per, y + 7, cls); return o; };
    s += row(168, smallT(v), "pp-line") + row(192, wideT(v), "pp-a pp-thick") + small(X - 6, 173, "small", "end") + small(X - 6, 197, "wide", "end") + (kept ? row(192, wideT(kept), "pp-kept") : "") + line(X + now * per, 156, X + now * per, 204, "pp-b");
    s += line(X, 210, X + 10 * per, 210, "pp-line") + [0, 5, 10].map((q) => line(X + q * per, 210, X + q * per, 215, "pp-line") + small(X + q * per - (q === 10 ? 6 : 0), 229, q === 10 ? "10 s" : String(q))).join("");
    return s + line(338, y0, 338, y0 + m, "pp-line") + line(334, y0, 342, y0, "pp-line") + line(334, y0 + m, 342, y0 + m, "pp-line") + small(330, y0 + m / 2 + 5, "1 m", "end") + small(352, 146, `longer by ${pct((v.theta_i * DEG) ** 2 / 16)}`, "end");
  },
  says(v) {
    const e = (v.theta_i * DEG) ** 2 / 16, late = e * smallT(v);
    return `Each wide swing takes ${late < 0.01 ? say(1000 * late, "ms", 2) : say(late, "s", 2)} longer than a small one. ${e < 0.005 ? "The usual formula for small swings leaves this out." : `After ${Math.ceil(0.5 * (1 + 1 / e))} small swings, the wide one is half a swing behind or more.`}`;
  },
  guesses: [
    { ask: "Let it go from 40° instead of 20°. Is the extra time twice as large?", from: { theta_i: 20, l: 1, g: 9.8 }, to: { theta_i: 40, l: 1, g: 9.8 }, tell: "No, four times: 3% instead of 0.8%. The extra time grows with the square of the angle." },
    { ask: "A clock is set for small swings, but its pendulum swings 30° to each side. How far behind is it after an hour: a second, a minute or a quarter of an hour?", from: { theta_i: 5, l: 1, g: 9.8 }, to: { theta_i: 30, l: 1, g: 9.8 }, tell: "About a minute. Each swing takes only 1.7% longer, too little to see, but the clock loses that share of every hour." },
  ],
};

// ---------- falling into step ----------
/** What the second and the third oscillator each add to the speed of the first. */
export const pulls = ({ K: k, theta_1, theta_2, theta_3 }: Values): [number, number] => [(k / 3) * Math.sin((theta_2 - theta_1) * DEG), (k / 3) * Math.sin((theta_3 - theta_1) * DEG)];
const turn = (s: string, name: string, start: number, more?: boolean): Control => ({ s, name, unit: "deg", min: -180, max: 180, step: 1, start, more });
const kuramoto: Live = {
  id: "fall-in-step", entries: ["kuramoto-model"], title: "See what pulls on a runner", w: 360, h: 236, moves: false, keeps: true,
  caption: "Three runners on a round track stand for three oscillators; they run anticlockwise, and one round is one full cycle. The navy arrow at runner 1 is its speed at this moment. Right: what this speed is made of. A bar to the right speeds runner 1 up, one to the left holds it back; if the last bar points left, runner 1 moves backwards. A dotted line joins runner 1 to each runner that pulls it. All bars have the same scale.",
  controls: [
    turn("theta_2", "place of runner 2", 60), turn("theta_3", "place of runner 3", 120),
    { s: "K", name: "strength of the pull", unit: "rad/s", min: 0, max: 6, step: 0.1, start: 3 },
    { s: "omega_1", name: "speed of runner 1 on its own", unit: "rad/s", min: 0, max: 4, step: 0.1, start: 2 },
    turn("theta_1", "place of runner 1", 0, true),
  ],
  finds: { "kuramoto-model": (v) => v.omega_1 + pulls(v)[0] + pulls(v)[1] },
  draw(v, _t, kept) {
    const cx = 100, cy = 112, R = 66, on = (a: number, r = R): P => [cx + r * Math.cos(a * DEG), cy - r * Math.sin(a * DEG)], [a, b] = pulls(v), all = v.omega_1 + a + b, th = v.theta_1 * DEG;
    let s = dot(cx, cy, R, "pp-thin");
    for (const [i, q, f] of [[2, v.theta_2, a], [3, v.theta_3, b]] as [number, number, number][]) { const [x, y] = on(q), [tx, ty] = on(q, i === 3 ? R + 21 : R - 19); if (Math.abs(f) > 0.02) s += line(...on(v.theta_1), x, y, "pp-b pp-dots"); s += dot(x, y, 7, "pp-b pp-full") + text(tx, ty + 5, String(i), "middle", "pp-on"); }
    const [x, y] = on(v.theta_1), L = all * 8.4, rim = 8 * Math.sign(L);
    if (Math.abs(L) > 1) s += arrow(x - rim * Math.sin(th), y - rim * Math.cos(th), x - (L + rim) * Math.sin(th), y - (L + rim) * Math.cos(th), "pp-a pp-thick", Math.min(10, Math.abs(L) * 0.6));
    s += dot(x, y, 8, "pp-a pp-full") + text(on(v.theta_1, R - 38)[0], on(v.theta_1, R - 38)[1] + 5, "1", "middle", "pp-on");
    const X = 254, per = 11.5, was = kept && pulls(kept), rows: [string, number, string, number][] = [["on its own", v.omega_1, "pp-a", kept?.omega_1 ?? 0], ["pull of runner 2", a, "pp-b", was?.[0] ?? 0], ["pull of runner 3", b, "pp-b", was?.[1] ?? 0], ["together", all, "pp-a", kept && was ? kept.omega_1 + was[0] + was[1] : 0]];
    for (const [i, [name, q, cls, old]] of rows.entries()) { const top = 28 + i * 46; s += small(X + 20, top - 6, name) + rect(Math.min(X, X + q * per), top, Math.abs(q) * per, 13, `${cls} pp-full`) + line(X, top - 3, X, top + 16, "pp-line") + (kept ? line(X + old * per, top - 4, X + old * per, top + 20, "pp-kept") : ""); }
    return s + line(X - 4 * per, 198, X + 8 * per, 198, "pp-line") + [-4, 0, 4, 8].map((q) => line(X + q * per, 195, X + q * per, 201, "pp-line") + small(X + q * per, 216, q < 0 ? "−4" : String(q))).join("") + small(X + 2 * per, 232, "rad/s");
  },
  says(v) {
    const [a, b] = pulls(v), sum = a + b, one = (f: number, i: number): string => (Math.abs(f) < 1e-9 ? `runner ${i} does not pull at all` : f > 0 ? `runner ${i} is ahead and pulls it on` : `runner ${i} is behind and holds it back`);
    if (!v.K) return "Without a pull, runner 1 keeps its own speed and takes no notice of the others.";
    const S = `${one(a, 2)}, and ${one(b, 3)}.`;
    if (v.omega_1 + sum < -1e-9) return `${S[0].toUpperCase()}${S.slice(1)} The pull back is stronger than its own speed: at this moment runner 1 moves backwards at ${say(-(v.omega_1 + sum), "rad/s", 2)}.`;
    return `${S[0].toUpperCase()}${S.slice(1)} ${Math.abs(sum) < 1e-9 ? "In total its speed does not change." : `In total runner 1 is ${sum > 0 ? "faster" : "slower"} than on its own by ${say(Math.abs(sum), "rad/s", 2)}.`}`;
  },
  guesses: [
    { ask: "Runner 2 is a quarter of a round ahead. Move it further away, to the opposite side. Does it pull harder?", from: { theta_1: 0, theta_2: 90, theta_3: 0, K: 3, omega_1: 2 }, to: { theta_1: 0, theta_2: 180, theta_3: 0, K: 3, omega_1: 2 }, tell: "No, not at all any more. At a quarter of a round the pull is greatest. From the opposite side it is as far to go on as to go back, and the sine is zero." },
    { ask: "One runner is 60° ahead and the other 60° behind. How fast does the one between them run?", from: { theta_1: 0, theta_2: 60, theta_3: 60, K: 3, omega_1: 2 }, to: { theta_1: 0, theta_2: 60, theta_3: -60, K: 3, omega_1: 2 }, tell: "As fast as on its own. One pulls it on as much as the other holds it back." },
  ],
};

export const TRANSFER = [pipe, films, fin, plates, cooling, gel, echo, layers, shield, larmor, few, flip, nulling, smallPulses, bestAngle, place, atwood, brachistochrone, dome, overTop, shorten, logistic, saddle, ways, wideSwing, kuramoto];
