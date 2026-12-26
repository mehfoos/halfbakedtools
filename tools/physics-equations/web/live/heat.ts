// Adjustable drawings of heat, gases, the laws of thermodynamics, statistical physics and engines.
import { area, arrow, axes, box, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** The constants of the records (a test compares them). */
export const K = { R: 8.314462618, k_B: 1.380649e-23, sigma: 5.670374419e-8, u: 1.6605390689e-27 };
const pct = (x: number, sig = 2): string => `${x > 0 ? "+" : ""}${say(x * 100, "", sig)}%`;
/** A share in percent. It never reads 0% or 100% when it is only close to that. */
export const pc = (x: number, sig = 2): string => (x > 0 && x < 0.001 ? "less than 0.1%" : x < 1 && x > 0.9995 ? "more than 99.9%" : `${say(x * 100, "", x > 0.99 && x < 1 ? 3 : sig)}%`);
/** How many times: with as many figures as it takes to tell it from 1. */
export const times = (x: number): string => say(x, "", Math.max(3, 1 + Math.ceil(-Math.log10(Math.abs(x - 1) || 1))));
const kelvin = (c: number): number => c + 273.15;
/** A filled bar standing on y, and one lying from x. */
const bar = (x: number, y: number, w: number, h: number, cls: string): string => `<rect x="${n(x)}" y="${n(y - Math.max(0, h))}" width="${n(w)}" height="${n(Math.max(0, h))}" class="${cls}"/>`;
const lying = (x: number, y: number, w: number, h: number, cls: string): string => bar(x, y + h, Math.max(0, w), h, cls);

// ---------- a long bar that is warmed ----------
/** Change in length in metres. */
export const grown = ({ alpha, L, Delta_T }: Values): number => alpha * L * Delta_T;
const ALPHA: [string, number][] = [["Pyrex glass", 3e-6], ["Steel", 1.2e-5], ["Copper", 1.7e-5], ["Aluminium", 2.5e-5]];
const alphaSlide: Control = { s: "alpha", name: "expansion of the material", unit: "1/K", min: 1e-6, max: 3e-5, step: 1e-6, start: 1.2e-5, marks: ALPHA };
const stretch: Live = {
  id: "bridge-stretch", entries: ["linear-thermal-expansion"], title: "Warm a bridge", w: 360, h: 200, unit: "m", moves: false, keeps: true,
  caption: "Top: the whole bar, held at its left end. Its change in length is too small to see there. Below: its free end, enlarged. The dashed line is where the end was at first. Nothing holds the bar back.",
  controls: [
    { s: "Delta_T", name: "change in temperature", unit: "K", min: -60, max: 60, step: 1, start: 30 },
    { s: "L", name: "length at the start", unit: "m", min: 100, max: 1500, step: 25, start: 1000 },
    alphaSlide,
  ],
  finds: { "linear-thermal-expansion": grown },
  draw(v, _t, kept) {
    const x0 = 180, per = 58, len = v.L * 0.2, end = x0 + grown(v) * per, y = 152;
    let s = line(20, 36, 20, 62, "pp-ground") + box(20, 42, len, 14) + text(20, 28, say(v.L, "m", 4), "start");
    // from the free end to its enlarged view
    s += line(20 + len, 58, 8, 88, "pp-thin") + line(20 + len, 58, 352, 88, "pp-thin");
    s += box(8, 88, 344, y - 88, "pp-frame") + `<rect x="8.6" y="104" width="${n(end - 8.6)}" height="30" class="pp-area"/>` + line(end, 104, end, 134, "pp-a pp-thick") + line(x0, 94, x0, y, "pp-line pp-dash");
    if (kept) s += line(x0 + grown(kept) * per, 98, x0 + grown(kept) * per, 140, "pp-line pp-kept");
    if (Math.abs(end - x0) > 6) s += arrow(x0, 119, end, 119, "pp-b pp-thick", Math.min(9, Math.abs(end - x0) * 0.6));
    for (const k of [-2, -1, 0, 1, 2]) s += line(x0 + k * per, y, x0 + k * per, y + 6, "pp-line") + text(x0 + k * per, y + 20, k ? `${k > 0 ? "+" : "−"}${Math.abs(k)} m` : "0", "middle", "pp-small");
    return s + text(x0, y + 38, "change in length", "middle", "pp-small");
  },
  says(v) {
    const each = Math.abs(v.alpha * v.Delta_T * 1000);
    return each === 0 ? "The temperature has not changed, so the length has not changed either." : `Each metre gets only ${say(each, "mm")} ${v.Delta_T > 0 ? "longer" : "shorter"}, but there are ${say(v.L, "", 4)} of them.`;
  },
  guesses: [
    { ask: "A steel bridge of 1275 m warms up by 55 K. How far does its end move: a hair, a hand or most of a metre?", from: { Delta_T: 0, L: 1275, alpha: 1.2e-5 }, to: { Delta_T: 55, L: 1275, alpha: 1.2e-5 }, tell: "Most of a metre: 0.84 m. Each metre grows by only 0.66 mm, but the changes of all 1275 metres add up at the end." },
    { ask: "Build it of aluminium instead. Does it move more or less?", from: { Delta_T: 30, L: 1000, alpha: 1.2e-5 }, to: { Delta_T: 30, L: 1000, alpha: 2.5e-5 }, tell: "More than twice as much: 0.75 m instead of 0.36 m. Only the coefficient of the material has changed." },
    { ask: "Cool it by 40 K instead of warming it by 40 K. What happens?", from: { Delta_T: 40, L: 1000, alpha: 1.2e-5 }, to: { Delta_T: -40, L: 1000, alpha: 1.2e-5 }, tell: "It gets shorter by as much as it grew before. The change in temperature is now negative, so the change in length is too." },
  ],
};

// ---------- a plate with a hole ----------
/** Change in area in square centimetres. */
export const widened = ({ alpha, A, Delta_T }: Values): number => 2 * alpha * A * Delta_T;
const hole: Live = {
  id: "plate-hole", entries: ["area-thermal-expansion"], title: "Warm a plate with a hole", w: 360, h: 220, unit: "cm^2", moves: false, keeps: true,
  caption: "A metal plate with a round hole. The dashed outlines are the plate before. All changes in length are drawn 100 times too large, or nothing would be seen; the numbers are the true ones. The area in the equation is that of the metal, without the hole.",
  controls: [
    { s: "Delta_T", name: "change in temperature", unit: "K", min: -100, max: 100, step: 1, start: 60 },
    { s: "A", name: "area of the metal", unit: "cm^2", min: 200, max: 1000, step: 10, start: 700 },
    { ...alphaSlide, start: 1.7e-5 },
  ],
  finds: { "area-thermal-expansion": widened },
  draw(v, _t, kept) {
    const cx = 112, cy = 110, half = (w: Values): number => Math.sqrt(w.A / 0.75) * 2.1; // the hole takes a quarter of the square
    const ring = (h: number, cls: string): string => path([[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h], [cx - h, cy - h]], cls) + dot(cx, cy, h / Math.sqrt(Math.PI), cls);
    const g = v.alpha * v.Delta_T, h = half(v) * (1 + 100 * g), r = h / Math.sqrt(Math.PI);
    let s = area([[cx + r, cy], [cx + h, cy], [cx + h, cy - h], [cx - h, cy - h], [cx - h, cy + h], [cx + h, cy + h], [cx + h, cy], ...range(0, TAU, 60).map((a): P => [cx + r * Math.cos(a), cy + r * Math.sin(a)])], "pp-area-b");
    if (kept) s += ring(half(kept) * (1 + 100 * kept.alpha * kept.Delta_T), "pp-thin pp-kept");
    s += ring(h, "pp-b") + ring(half(v), "pp-line pp-dash") + text(cx, cy + 5, "hole", "middle", "pp-on");
    return s + text(232, 74, "each side", "start", "pp-small") + text(232, 92, pct(g), "start") + text(232, 122, "area of the metal", "start", "pp-small") + text(232, 140, pct(2 * g), "start") + text(232, 170, "area of the hole", "start", "pp-small") + text(232, 188, pct(2 * g), "start");
  },
  says(v) {
    const g = v.alpha * v.Delta_T;
    if (!g) return "The temperature has not changed, so nothing has changed its size.";
    return g > 0 ? "Everything grows by the same share, the hole as well. The area grows by twice the share of a side." : "Everything shrinks by the same share, the hole as well. The area shrinks by twice the share of a side.";
  },
  guesses: [
    { ask: "Warm the plate. Does the metal grow into the hole and make it smaller?", from: { Delta_T: 0, A: 700, alpha: 2.5e-5 }, to: { Delta_T: 100, A: 700, alpha: 2.5e-5 }, tell: "No, the hole gets larger, by the same share as the plate. Think of the piece that was cut out: warmed as well, it would still fit." },
    { ask: "Warm it by twice as much. Does the area change twice or four times as much?", from: { Delta_T: 40, A: 700, alpha: 2.5e-5 }, to: { Delta_T: 80, A: 700, alpha: 2.5e-5 }, tell: "Twice as much, from 1.4 to 2.8 cm². It grows in two directions, but that only gives the 2 in the formula: the change is so small that the two shares add." },
  ],
};

// ---------- warming an object ----------
/** Rise of temperature in kelvins, for heat in kilojoules. */
export const rise = ({ Q, m, c }: Values): number => (Q * 1000) / (m * c);
const CS: [string, number][] = [["Iron or steel", 452], ["Aluminium", 900], ["Water", 4186]];
const warming: Live = {
  id: "warming-up", entries: ["heat-temperature-change"], title: "Put heat into it", w: 360, h: 220, unit: "K", moves: false, keeps: true,
  caption: "Each brown arrow is 5 kJ of heat. The front of the block has an area that shows its mass. The thermometer shows how much warmer it gets, not its temperature. Nothing melts or boils, and no heat is lost.",
  controls: [
    { s: "Q", name: "heat put in", unit: "kJ", min: 5, max: 40, step: 5, start: 20 },
    { s: "m", name: "mass", unit: "kg", min: 0.5, max: 2, step: 0.05, start: 1 },
    { s: "c", name: "heat needed for 1 kg and 1 K", unit: "J/kg/K", min: 400, max: 4200, step: 2, start: 900, marks: CS },
  ],
  finds: { "heat-temperature-change": rise }, beyond: ["heat-temperature-change"],
  draw(v, _t, kept) {
    const cx = 110, base = 150, a = 78 * Math.sqrt(v.m), k = v.Q / 5, x = 262, y0 = 196, per = 0.85;
    let s = box(cx - a / 2, base - a, a, a) + text(cx, base - a / 2 + 5, say(v.m, "kg"));
    for (let i = 0; i < k - 1e-9; i++) { const X = cx + (i - (Math.ceil(k - 1e-9) - 1) / 2) * 17, part = Math.min(1, k - i); s += arrow(X, 156 + 34 * part, X, 156, "pp-b", 8 * part); }
    s += line(cx - 84, base, cx + 84, base, "pp-line") + text(cx, 210, `heat: ${say(v.Q, "kJ")}`, "middle", "pp-small");
    const top = rise(v) * per;
    s += bar(x, y0, 16, top, "pp-b pp-full") + `<rect x="${x}" y="${n(y0 - 200 * per)}" width="16" height="${n(200 * per)}" class="pp-frame"/>`;
    for (const q of [0, 50, 100, 150, 200]) s += line(x + 16, y0 - q * per, x + 22, y0 - q * per, "pp-line") + text(x + 26, y0 - q * per + 5, q ? `+${q} K` : "start", "start", "pp-small");
    if (kept) s += line(x - 12, y0 - rise(kept) * per, x + 16, y0 - rise(kept) * per, "pp-line pp-kept");
    return s;
  },
  says: (v) => `It takes ${say((v.m * v.c) / 1000, "kJ")} to warm this object by 1 K.`,
  guesses: [
    { ask: "Swap 1 kg of iron for 1 kg of water and put in the same heat. Which gets hotter?", from: { Q: 40, m: 1, c: 452 }, to: { Q: 40, m: 1, c: 4186 }, tell: "The iron, by far: it warmed by 88 K, the water by only 9.6 K. Each kilogram of water needs about nine times as much heat for the same rise." },
    { ask: "Double the mass and double the heat. Does the temperature rise more?", from: { Q: 20, m: 0.75, c: 900 }, to: { Q: 40, m: 1.5, c: 900 }, tell: "No, it rises by the same 30 K. Each kilogram still gets the same share of the heat." },
  ],
};

// ---------- hot metal in cold water ----------
/** The temperature that both end at, in °C. */
export function settled({ m_cold, c_cold, T_cold, m_hot, c_hot, T_hot }: Values): number {
  const a = m_cold * c_cold, b = m_hot * c_hot;
  return (a * T_cold + b * T_hot) / (a + b);
}
const mixing: Live = {
  id: "mixing", entries: ["calorimetry"], title: "Drop hot metal into cold water", w: 360, h: 230, unit: "degC", moves: false, keeps: true,
  caption: "Each block is as wide as its mass times its specific heat, and as high as its temperature at the start. So an area is an amount of heat. The two shaded areas are equal: what the metal gives off (brown), the water takes in (blue). No heat escapes, and nothing boils.",
  controls: [
    { s: "m_hot", name: "mass of the hot metal", unit: "kg", min: 0.1, max: 1, step: 0.05, start: 0.5 },
    { s: "T_hot", name: "temperature of the hot metal", unit: "degC", min: 60, max: 150, step: 1, start: 150 },
    { s: "m_cold", name: "mass of the cold water", unit: "kg", min: 0.25, max: 0.6, step: 0.01, start: 0.25 },
    { s: "T_cold", name: "temperature of the cold water", unit: "degC", min: 0, max: 30, step: 1, start: 20 },
    { s: "c_hot", name: "specific heat of the metal", unit: "J/kg/K", min: 400, max: 1000, step: 2, start: 900, marks: CS.slice(0, 2), more: true },
    { s: "c_cold", name: "specific heat of water", unit: "J/kg/K", min: 4186, max: 4186, step: 1, start: 4186, more: true },
  ],
  finds: { calorimetry: settled },
  draw(v, _t, kept) {
    const x0 = 38, y0 = 196, per = 1.1, wide = 0.082, a = v.m_cold * v.c_cold * wide, b = v.m_hot * v.c_hot * wide, y = (T: number): number => y0 - T * per, T = settled(v), xm = x0 + a + b;
    let s = lying(x0, y(T), a, (T - v.T_cold) * per, "pp-area") + lying(x0 + a, y(v.T_hot), b, (v.T_hot - T) * per, "pp-area-b");
    s += path([[x0, y0], [x0, y(v.T_cold)], [x0 + a, y(v.T_cold)], [x0 + a, y0]], "pp-a") + path([[x0 + a, y0], [x0 + a, y(v.T_hot)], [xm, y(v.T_hot)], [xm, y0]], "pp-b");
    s += line(x0 - 6, y(T), Math.max(xm + 8, 60), y(T), "pp-c pp-thick") + (xm > 290 ? text(352, y(T) - 8, say(T, "°C"), "end", "pp-on") : text(xm + 12, Math.min(y(T) + 5, y0 - 8), say(T, "°C"), "start", "pp-on"));
    if (kept) s += line(x0 - 6, y(settled(kept)), 352, y(settled(kept)), "pp-line pp-kept");
    s += arrow(x0, y0, x0, 18, "pp-thin", 7) + line(x0, y0, 352, y0, "pp-line");
    for (const q of [0, 50, 100, 150]) s += line(x0 - 4, y(q), x0, y(q), "pp-line") + text(x0 - 7, y(q) + 5, q ? `${q}` : "0 °C", "end", "pp-small");
    return s + text(x0 + a / 2, y0 + 17, "water", "middle", "pp-small") + text(Math.max(x0 + a + b / 2, x0 + a / 2 + 42), y0 + 17, "metal", "middle", "pp-small") + text(352, y0 + 31, "mass × specific heat →", "end", "pp-small");
  },
  says(v) {
    const T = settled(v);
    return `The metal cools by ${say(v.T_hot - T, "K")} and the water warms by ${say(T - v.T_cold, "K")}. For each kelvin, the ${v.m_hot * v.c_hot > v.m_cold * v.c_cold ? "metal" : "water"} takes more heat, so it changes less.`;
  },
  guesses: [
    { ask: "Half a kilogram of aluminium at 150 °C meets a quarter of a litre of water at 20 °C. Do they end halfway, at 85 °C?", from: { m_hot: 0.1, T_hot: 150, m_cold: 0.25, T_cold: 20, c_hot: 900, c_cold: 4186 }, to: { m_hot: 0.5, T_hot: 150, m_cold: 0.25, T_cold: 20, c_hot: 900, c_cold: 4186 }, tell: "No, at 59 °C. The water has half the mass, but it still needs more than twice as much heat for each kelvin, so it pulls the end nearer to its own start." },
    { ask: "Take steel instead of aluminium. Does the water get as warm?", from: { m_hot: 0.5, T_hot: 150, m_cold: 0.25, T_cold: 20, c_hot: 900, c_cold: 4186 }, to: { m_hot: 0.5, T_hot: 150, m_cold: 0.25, T_cold: 20, c_hot: 452, c_cold: 4186 }, tell: "No, it ends at 43 °C instead of 59 °C. The same mass of steel, just as hot, has only about half as much heat to give." },
  ],
};

// ---------- a wall ----------
/** Heat through each square metre, in watts. */
export const flux = ({ k, T_h, T_c, d }: Values): number => (k * (T_h - T_c)) / (d / 100);
const wall: Live = {
  id: "heat-wall", entries: ["heat-conduction"], title: "Keep the heat in", w: 360, h: 230, unit: "W", moves: false, keeps: true,
  caption: "A wall seen from its edge, warm on the left and cold on the right. The blue line is the temperature on the way through. Each brown arrow is the heat that leaves through one square metre, and its length shows how much. The two surfaces are held at the temperatures shown.",
  controls: [
    { s: "d", name: "thickness", unit: "cm", min: 10, max: 40, step: 1, start: 20 },
    { s: "k", name: "thermal conductivity of the material", unit: "W/m/K", min: 0.02, max: 1, step: 0.005, start: 0.6, marks: [["Polystyrene foam", 0.035], ["Glass", 0.84]] },
    { s: "T_h", name: "temperature of the warm side", unit: "degC", min: 15, max: 30, step: 1, start: 20 },
    { s: "T_c", name: "temperature of the cold side", unit: "degC", min: -20, max: 15, step: 1, start: 0 },
    { s: "A", name: "area of the wall", unit: "m^2", min: 1, max: 6, step: 1, start: 4, more: true },
  ],
  finds: { "heat-conduction": (v) => flux(v) * v.A }, beyond: ["heat-conduction"],
  draw(v, _t, kept) {
    const x0 = 62, w = v.d * 3.1, x1 = x0 + w, y = (T: number): number => 70 - T * 1.5, per = 0.33, f = flux(v) * per;
    let s = `<rect x="${x0}" y="12" width="${n(w)}" height="190" class="pp-block"/>`;
    const way = (u: Values, cls: string): string => path([[8, y(u.T_h)], [x0, y(u.T_h)], [x0 + u.d * 3.1, y(u.T_c)], [352, y(u.T_c)]], cls);
    if (kept) s += way(kept, "pp-line pp-kept") + line(x0 + kept.d * 3.1, 12, x0 + kept.d * 3.1, 202, "pp-line pp-kept");
    s += way(v, "pp-a pp-thick") + text(8, y(v.T_h) + 21, say(v.T_h, "°C"), "start", "pp-on") + text(352, y(v.T_c) + (v.T_c < 0 ? -9 : 21), say(v.T_c, "°C"), "end", "pp-on");
    for (let i = 0; i < v.A - 1e-9; i++) { const q = 131 + i * 13, F = f * Math.min(1, v.A - i); s += F > 3 ? arrow(x1, q, x1 + F, q, "pp-b pp-thick", Math.min(10, F * 0.6)) : F > 0.3 ? line(x1, q, x1 + F, q, "pp-b pp-thick") : ""; }
    if (kept) { const q = x0 + kept.d * 3.1 + flux(kept) * per; if (flux(kept) > 1 && q < 358) s += line(q, 124, q, 203, "pp-line pp-kept"); }
    s += text(352, 118, `heat through 1 m²: ${say(flux(v), "W")}`, "end", "pp-small pp-on");
    for (const x of [x0, x1]) s += line(x, 208, x, 218, "pp-line");
    return s + line(x0, 213, x1, 213, "pp-line") + text(x1 + 8, 218, say(v.d, "cm"), "start", "pp-small");
  },
  says(v) {
    const D = v.T_h - v.T_c;
    return D ? `The temperature falls by ${say(D / v.d, "K")} in every centimetre of the wall, and each square metre lets ${say(flux(v), "W")} through.` : "Both sides are equally warm, so no heat flows, whatever the wall is made of.";
  },
  guesses: [
    { ask: "Make the wall twice as thick. How much heat still gets through?", from: { d: 20, k: 0.6, T_h: 20, T_c: 0, A: 4 }, to: { d: 40, k: 0.6, T_h: 20, T_c: 0, A: 4 }, tell: "Half. The same fall in temperature is spread over twice the way, so the line is half as steep, and the flow follows the steepness." },
    { ask: "Make both sides 10 degrees warmer. Does more heat leave?", from: { d: 20, k: 0.6, T_h: 20, T_c: 0, A: 4 }, to: { d: 20, k: 0.6, T_h: 30, T_c: 10, A: 4 }, tell: "No, exactly as much. Only the difference between the two sides counts, and it is still 20 K." },
    { ask: "This wall is of glass. Make one of foam, only half as thick. Which keeps in more heat?", from: { d: 20, k: 0.84, T_h: 20, T_c: 0, A: 4 }, to: { d: 10, k: 0.035, T_h: 20, T_c: 0, A: 4 }, tell: "The thin foam, by far: it lets 28 W through the 4 m² instead of 336 W. It conducts 24 times less, which counts for much more than being half as thick." },
  ],
};

// ---------- radiation ----------
/** Radiated by each square metre at T kelvins, in watts. */
export const glow = (e: number, T: number): number => e * K.sigma * T ** 4;
const radiation = (o: { id: string; entry: string; title: string; caption: string; T: string; around?: string; hot: number; per: number; ray: number; controls: Control[]; says: (v: Values) => string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, caption: o.caption, controls: o.controls, says: o.says, guesses: o.guesses, w: 360, h: o.around ? 236 : 206, unit: "W", moves: false, keeps: true,
  finds: { [o.entry]: (v) => v.A * ((o.around ? glow(v.e, v[o.around]) : 0) - glow(v.e, v[o.T])) * (o.around ? 1 : -1) },
  draw(v, _t, kept) {
    const cx = 180, cy = 84, r = 25 * Math.sqrt(v.A), gives = glow(v.e, v[o.T]), gets = o.around ? glow(v.e, v[o.around]) : 0;
    const ray = (a: number, from: number, to: number, cls: string): string => arrow(cx + from * Math.cos(a), cy + from * Math.sin(a), cx + to * Math.cos(a), cy + to * Math.sin(a), cls, Math.min(8, Math.abs(to - from) * 0.6));
    let s = "";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2, L = gives * o.ray, M = gets * o.ray;
      if (L > 0.5) s += ray(a, r + 3, r + 3 + L, "pp-b");
      if (M > 0.5) s += ray(a + TAU / 16, r + 3 + M, r + 3, "pp-a");
    }
    s += dot(cx, cy, r, "pp-b pp-thick") + text(cx, cy + 5, say(v[o.T], "K"));
    if (o.around) s += text(8, 22, `surroundings: ${say(v[o.around], "K")}`, "start", "pp-small pp-on");
    const x0 = 78, was = kept ? x0 + glow(kept.e, kept[o.T]) * kept.A * o.per : -99, past = (x: number): number => (was > x && was < x + 50 ? was + 5 : x);
    const row = (y: number, W: number, cls: string, name: string): string => text(8, y + 11, name, "start", "pp-small") + lying(x0, y, W * o.per, 13, cls) + text(y < 180 ? past(x0 + W * o.per + 5) : x0 + W * o.per + 5, y + 12, say(W, "W"), "start", "pp-small pp-on");
    s += row(176, gives * v.A, "pp-b pp-full", "gives off");
    if (kept) s += line(was, 171, was, 191, "pp-line pp-kept");
    if (o.around) {
      const [p, q] = [gives, gets].map((x) => x0 + x * v.A * o.per);
      s += row(196, gets * v.A, "pp-a pp-full", "takes in") + text(8, 227, "difference", "start", "pp-small") + line(p, 222, q, 222, "pp-c pp-thick") + line(p, 215, p, 229, "pp-c") + line(q, 215, q, 229, "pp-c") + text(Math.max(p, q) + 6, 228, say(Math.abs(gives - gets) * v.A, "W"), "start", "pp-small pp-on");
    }
    return s;
  },
});
const AREA: Control = { s: "A", name: "surface area", unit: "m^2", min: 0.8, max: 2, step: 0.05, start: 1.5 };
const EMIT: Control = { s: "e", name: "emissivity (1 is perfectly black)", unit: "", min: 0.05, max: 1, step: 0.01, start: 0.97 };
const warmBody = radiation({
  id: "warm-body", entry: "net-radiated-power", title: "Lose heat to the room", T: "T_1", around: "T_2", hot: 400, per: 0.078, ray: 0.03,
  caption: "The circle stands for the object, drawn larger when its surface is larger. Brown arrows: what each part of its surface gives off. Blue arrows: what it takes in from the walls around it. Their lengths are to one scale. The bars give the power of the whole surface.",
  controls: [
    { s: "T_1", name: "temperature of the object", unit: "K", min: 200, max: 400, step: 1, start: 306 },
    { s: "T_2", name: "temperature of the surroundings", unit: "K", min: 200, max: 400, step: 1, start: 295 },
    AREA, { ...EMIT, more: true },
  ],
  says(v) {
    const d = v.T_1 - v.T_2;
    if (!d) return "Both are equally warm. The object still radiates, but it takes in exactly as much.";
    return `The object ${d > 0 ? "gives off more than it takes in, so it loses" : "takes in more than it gives off, so it gains"} heat. Only the difference counts: the answer is ${d > 0 ? "negative for a loss" : "positive for a gain"}.`;
  },
  guesses: [
    { ask: "Skin at 306 K gives off over 700 W to a room at 295 K. How much of that is really lost?", from: { T_1: 306, T_2: 200, A: 1.5, e: 0.97 }, to: { T_1: 306, T_2: 295, A: 1.5, e: 0.97 }, tell: "Only 99 W. The walls of the room radiate too, and the skin takes in 625 W from them, nearly as much as the 723 W that it gives off." },
    { ask: "Make the object exactly as warm as the room. Does it stop radiating?", from: { T_1: 340, T_2: 295, A: 1.5, e: 0.97 }, to: { T_1: 295, T_2: 295, A: 1.5, e: 0.97 }, tell: "No. It goes on giving off 625 W and takes in 625 W, so nothing is lost or gained." },
    { ask: "Cover it with a shiny surface of emissivity 0.1. Which of the two flows shrinks?", from: { T_1: 340, T_2: 295, A: 1.5, e: 0.97 }, to: { T_1: 340, T_2: 295, A: 1.5, e: 0.1 }, tell: "Both, to about a tenth. What radiates badly also absorbs badly, so the loss is about a tenth as well." },
  ],
});
const hotBody = radiation({
  id: "hot-body", entry: "stefan-boltzmann-law", title: "Make it hotter", T: "T", hot: 600, per: 0.0145, ray: 0.0052,
  caption: "The circle stands for the object, drawn larger when its surface is larger. The length of the arrows shows how much each part of its surface gives off, and the bar what the whole surface gives off. What it takes in from around it is not shown.",
  controls: [
    { s: "T", name: "temperature", unit: "K", min: 300, max: 600, step: 1, start: 450 },
    { ...AREA, start: 1 }, { ...EMIT, start: 0.9 },
  ],
  says: (v) => `Every square metre gives off ${say(glow(v.e, v.T), "W")}. If the temperature rose by a tenth, it would be ${say(1.1 ** 4, "", 3)} times as much.`,
  guesses: [
    { ask: "Double the temperature in kelvins, from 300 to 600. How many times as much radiation?", from: { T: 300, A: 1, e: 0.9 }, to: { T: 600, A: 1, e: 0.9 }, tell: "16 times as much. The temperature enters to the fourth power, and 2 × 2 × 2 × 2 is 16." },
    { ask: "Double the surface instead. Does that help as much?", from: { T: 450, A: 0.8, e: 0.9 }, to: { T: 450, A: 1.6, e: 0.9 }, tell: "No, it only doubles the power. Each square metre gives off as much as before, and there are twice as many." },
    { ask: "You want twice the power from the same object. How much hotter must it be?", from: { T: 400, A: 1, e: 0.9 }, to: { T: 476, A: 1, e: 0.9 }, tell: "Only 19%: from 400 to 476 K. The fourth power turns this small step into a factor of two." },
  ],
});

// ---------- moving molecules ----------
/** Share of the molecules that are slower than x times the most probable speed (Maxwell-Boltzmann), in small steps, and its inverse. */
const SUM = range(0, 4, 800).reduce<number[]>((a, x, i) => [...a, i ? a[i - 1] + (4 / Math.sqrt(Math.PI)) * (x - 0.0025) ** 2 * Math.exp(-((x - 0.0025) ** 2)) * 0.005 : 0], []);
/** The speeds of forty molecules that stand for the whole gas, each for one fortieth of it, in a fixed mixed order. */
export const FORTY = range(0, 39, 39).map((i) => SUM.findIndex((s) => s >= (((i * 17) % 40) + 0.5) / 40) * 0.005);
/** Back and forth between 0 and w, and which way it is going. */
const fold = (x: number, w: number): [number, number] => { const q = ((x % (2 * w)) + 2 * w) % (2 * w); return q < w ? [q, 1] : [2 * w - q, -1]; };
type Mote = { x: number; y: number; dx: number; dy: number };
/** Where k molecules of a fixed arrangement are in a box, after the most probable speed has covered the distance `way`. */
function motes(k: number, x: number, y: number, w: number, h: number, way: number, r = 3, from = 0): Mote[] {
  return Array.from({ length: k }, (_, j) => {
    const i = j + from, a = 2.39996 * i + 0.5, s = FORTY[i % 40], W = w - 2 * r - 2, H = h - 2 * r - 2;
    const [px, sx] = fold(((0.5 + i * 0.7548776662) % 1) * W + way * s * Math.cos(a), W), [py, sy] = fold(((0.3 + i * 0.569840291) % 1) * H + way * s * Math.sin(a), H);
    return { x: x + r + 1 + px, y: y + r + 1 + py, dx: s * sx * Math.cos(a), dy: s * sy * Math.sin(a) };
  });
}

// ---------- an ideal gas under a piston ----------
/** Pressure in kilopascals: n in moles and V in cubic metres, or N molecules and V in litres. */
export const pressed = (v: Values): number => ("n" in v ? (v.n * K.R * v.T) / v.V / 1000 : (v.N * K.k_B * v.T) / v.V);
const gas = (o: { id: string; entry: string; title: string; dot: string; each: number; s: "n" | "N"; tall: number; unit: string; controls: Control[]; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 236, unit: "kPa", moves: true, keeps: true,
  caption: `A gas under a piston. ${o.dot} They fly faster when it is hotter, in the right proportion, but far slower than real molecules, and in a fixed pattern that is made up. The height of the gas shows its volume. The bar shows the pressure; the short mark is the air at sea level.`,
  controls: o.controls,
  finds: { [o.entry]: pressed },
  draw(v, t, kept) {
    const x = 34, w = 150, base = 214, top = base - v.V * o.tall, k = Math.round(v[o.s] / o.each);
    let s = `<rect x="${x}" y="${n(top)}" width="${w}" height="${n(base - top)}" class="pp-area"/>` + path([[x, 24], [x, base], [x + w, base], [x + w, 24]], "pp-ground");
    s += motes(k, x, top, w, base - top, t * 40 * Math.sqrt(v.T / 300)).map((m) => dot(m.x, m.y, 3, "pp-a pp-full")).join("");
    if (kept) s += line(x, base - kept.V * o.tall, x + w, base - kept.V * o.tall, "pp-line pp-kept");
    s += box(x + 1.5, top - 9, w - 3, 9) + box(x + w / 2 - 4, 6, 8, top - 15);
    const gx = 262, per = 190 / 600, p = pressed(v);
    s += bar(gx, base, 18, p * per, "pp-b pp-full") + `<rect x="${gx}" y="${n(base - 190)}" width="18" height="190" class="pp-frame"/>` + line(gx - 9, base - 101.3 * per, gx, base - 101.3 * per, "pp-c pp-thick") + text(gx - 12, base - 101.3 * per + 5, "air", "end", "pp-small");
    for (const q of [0, 200, 400, 600]) s += line(gx + 18, base - q * per, gx + 24, base - q * per, "pp-line") + text(gx + 28, base - q * per + 5, q === 600 ? "600 kPa" : `${q}`, "start", "pp-small");
    if (kept) s += line(gx, base - pressed(kept) * per, gx + 18, base - pressed(kept) * per, "pp-line pp-kept");
    return s + text(gx + 9, 14, "pressure", "middle", "pp-small") + text(x + w / 2, 231, `${say(v.V, o.unit)}, ${say(v.T, "K")}`, "middle", "pp-small");
  },
  says(v) {
    const r = pressed(v) / 101.3;
    return `${r > 1.005 ? `The gas pushes ${say(r, "", 3)} times as hard as the air at sea level` : r < 0.995 ? `The gas pushes with ${pc(r, 3)} of the pressure of the air at sea level` : "The gas pushes about as hard as the air at sea level"}. At this volume, each kelvin warmer adds ${say(pressed(v) / v.T, "kPa")}.`;
  },
  guesses: o.guesses,
});
const T_GAS: Control = { s: "T", name: "temperature", unit: "K", min: 200, max: 500, step: 1, start: 300 };
const piston = gas({
  id: "gas-piston", entry: "ideal-gas-law", title: "Squeeze the gas", dot: "Each dot stands for one mole.", each: 1, s: "n", tall: 120, unit: "m^3",
  controls: [{ s: "V", name: "volume", unit: "m^3", min: 0.5, max: 1.5, step: 0.05, start: 1 }, T_GAS, { s: "n", name: "amount of gas", unit: "mol", min: 20, max: 60, step: 1, start: 44 }],
  guesses: [
    { ask: "Push the piston down to half the volume and keep the temperature. What does the pressure do?", from: { V: 1.2, T: 300, n: 44 }, to: { V: 0.6, T: 300, n: 44 }, tell: "It doubles, from 91 to 183 kPa. The same molecules in half the room hit each bit of wall twice as often." },
    { ask: "Warm it from 293 K to 313 K, so from 20 °C to 40 °C. Does the pressure double?", from: { V: 1, T: 293, n: 44 }, to: { V: 1, T: 313, n: 44 }, tell: "No, it rises by only 7%. What counts is the temperature in kelvins, and 313 is hardly more than 293." },
    { ask: "Double the amount of gas and the volume. Is the pressure higher?", from: { V: 0.7, T: 300, n: 25 }, to: { V: 1.4, T: 300, n: 50 }, tell: "No, it stays the same. There are twice as many molecules, but each still has as much room as before." },
  ],
});
const breath = gas({
  id: "breath", entry: "ideal-gas-law-molecules", title: "Count the molecules", dot: "Each dot stands for 4 × 10²⁰ molecules.", each: 4e20, s: "N", tall: 240, unit: "L",
  controls: [{ s: "N", name: "number of molecules", unit: "", min: 4.8e21, max: 2e22, step: 4e20, start: 1.32e22 }, { s: "V", name: "volume", unit: "L", min: 0.25, max: 0.75, step: 0.01, start: 0.5 }, { ...T_GAS, start: 273 }],
  guesses: [
    { ask: "Let in as many molecules again. What does the pressure do?", from: { N: 8e21, V: 0.5, T: 273 }, to: { N: 1.6e22, V: 0.5, T: 273 }, tell: "It doubles, from 60 to 121 kPa. Each molecule adds its own share of the hits, whatever kind of molecule it is." },
    { ask: "Take out half the molecules. How hot must the rest be to push as hard as before?", from: { N: 1.6e22, V: 0.5, T: 240 }, to: { N: 8e21, V: 0.5, T: 480 }, tell: "Twice as hot in kelvins: 480 K instead of 240 K. Fewer molecules hit the walls, but each of them hits harder and more often." },
  ],
});

// ---------- two gases in one box ----------
const mixture: Live = {
  id: "two-gases", entries: ["partial-pressures"], title: "Put two gases in one box", w: 360, h: 222, unit: "kPa", moves: true, keeps: false,
  caption: "Three boxes of the same size at the same temperature: the first gas alone (full dots), the second gas alone (rings), and both together. Each dot or ring stands for 4 kPa. The bars below add up the pressures. The gases do not react with each other. The dots move in a fixed pattern, far slower than real molecules.",
  controls: [
    { s: "p_1", name: "pressure of the first gas alone", unit: "kPa", min: 0, max: 100, step: 4, start: 60 },
    { s: "p_2", name: "pressure of the second gas alone", unit: "kPa", min: 0, max: 100, step: 4, start: 32 },
  ],
  finds: { "partial-pressures": (v) => v.p_1 + v.p_2 },
  draw(v, t) {
    const S = 104, one = (x: number): string => motes(v.p_1 / 4, x, 26, S, S, t * 30).map((m) => dot(m.x, m.y, 3, "pp-a pp-full")).join(""), two = (x: number): string => motes(v.p_2 / 4, x, 26, S, S, t * 30, 3.5, 47).map((m) => dot(m.x, m.y, 3.5, "pp-b")).join("");
    let s = one(8) + two(128) + one(248) + two(248);
    for (const [x, name] of [[8, "first"], [128, "second"], [248, "together"]] as [number, string][]) s += `<rect x="${x}" y="26" width="${S}" height="${S}" class="pp-frame"/>` + text(x + S / 2, 18, name);
    s += text(120, 83, "+", "middle") + text(240, 83, "=", "middle");
    const x0 = 24, per = 1.5, a = v.p_1 * per, b = v.p_2 * per, y0 = 184;
    s += lying(x0, y0 - 26, a, 18, "pp-a pp-full") + lying(x0 + a, y0 - 26, b, 18, "pp-area-b") + `<rect x="${n(x0 + a)}" y="${y0 - 26}" width="${n(b)}" height="18" class="pp-b"/>` + line(x0, y0, x0 + 200 * per, y0, "pp-line");
    for (const q of [0, 50, 100, 150, 200]) s += line(x0 + q * per, y0, x0 + q * per, y0 + 5, "pp-line") + text(Math.min(x0 + q * per, 330), y0 + 20, q === 200 ? "200 kPa" : `${q}`, "middle", "pp-small");
    return s;
  },
  says(v) {
    const p = v.p_1 + v.p_2;
    if (!p) return "Both boxes are empty, so there is no pressure at all.";
    if (!v.p_1 || !v.p_2) return "Only one gas is in the box, so its pressure is the whole pressure.";
    return `The first gas makes ${pc(v.p_1 / p, 3)} of the pressure of the mixture, and it has the same share of the molecules.`;
  },
  guesses: [
    { ask: "Let a second gas into the box of the first. Does the first gas now press harder on the walls?", from: { p_1: 60, p_2: 0 }, to: { p_1: 60, p_2: 80 }, tell: "No, its own share stays at 60 kPa. Its molecules hit the walls as before; the 80 kPa of the second gas come on top." },
    { ask: "Swap the amounts of the two gases. Does the total pressure change?", from: { p_1: 80, p_2: 20 }, to: { p_1: 20, p_2: 80 }, tell: "No, it is 100 kPa both times. At one temperature, only the number of molecules counts, not which gas they belong to." },
  ],
};

// ---------- fast and slow molecules ----------
/** Speeds in m/s: most probable, average and root-mean-square. m in atomic mass units, or M in grams per mole. */
export function speeds(v: Values): [number, number, number] {
  const u = "m" in v ? (K.k_B * v.T) / (v.m * K.u) : (K.R * v.T) / (v.M / 1000);
  return [Math.sqrt(2 * u), Math.sqrt((8 * u) / Math.PI), Math.sqrt(3 * u)];
}
/** Share of the molecules for each m/s of speed. */
export const share = (x: number, vp: number): number => (4 / Math.sqrt(Math.PI)) * (x * x / vp ** 3) * Math.exp(-((x / vp) ** 2));
const race = (id: string, entries: string[], s: "m" | "M", unit: string, name: string, finds: Live["finds"]): Live => ({
  id, entries, title: "Heat them, or make them heavier", w: 360, h: 236, unit: "m/s", moves: true, keeps: true,
  caption: "Top: forty molecules that stand for the whole gas, each for one fortieth of it. The tail shows the speed, and all are slowed down alike. They pass through each other here. Below: how many molecules have which speed. The area under the curve is always the same, because it is all of them. The three marks are three ways to give one speed for the whole gas.",
  controls: [{ s: "T", name: "temperature", unit: "K", min: 100, max: 400, step: 1, start: 300 }, { s, name, unit, min: 4, max: 44, step: 0.1, start: 28 }],
  finds,
  draw(v, t, kept) {
    const x0 = 20, y0 = 180, per = 0.1, up = 17500, x = (q: number): number => x0 + q * per, tops = speeds(v);
    let d = `<rect x="8" y="8" width="344" height="80" class="pp-frame"/>`;
    for (const m of motes(40, 8, 8, 344, 80, t * tops[0] * 0.1, 3)) { const q = tops[0] * 0.035; d += line(m.x, m.y, m.x - m.dx * q, m.y - m.dy * q, "pp-a pp-faint") + dot(m.x, m.y, 3, "pp-a pp-full"); }
    let g = clip(`${id}-box`, 8, 8, 344, 80, d);
    for (const q of [1000, 2000]) g += line(x(q), 112, x(q), y0, "pp-thin pp-dots") + text(x(q), 107, `${q} m/s`, "middle", "pp-small");
    const c = (vp: number, cls: string): string => curve(x0, 352, (q) => y0 - share((q - x0) / per, vp) * up, cls, 160);
    g += line(x0, y0, 352, y0, "pp-line") + (kept ? c(speeds(kept)[0], "pp-thin pp-kept") : "") + c(tops[0], "pp-a");
    const names = ["most common", "average", "root mean square"];
    for (const k of [0, 1, 2]) { const y = 196 + (2 - k) * 16; g += line(x(tops[k]), y0 - share(tops[k], tops[0]) * up, x(tops[k]), y, k === 2 ? "pp-b" : "pp-line") + text(x(tops[k]) + 5, y + 1, `${names[k]}: ${say(tops[k], "m/s")}`, "start", "pp-small pp-on"); }
    return g;
  },
  says(v) {
    const [a] = speeds(v), over = 1 - SUM[Math.min(800, Math.round((1000 / a) * 200))];
    return over < 0.0005 ? "Hardly any molecule is faster than 1000 m/s. The three marked speeds always keep the same proportions." : `About ${say(over * 100, "", over < 0.1 ? 1 : 2)}% of the molecules are faster than 1000 m/s. The three marked speeds always keep the same proportions.`;
  },
  guesses: [
    { ask: "Make the gas four times as hot, from 100 K to 400 K. Are the molecules four times as fast?", from: { T: 100, [s]: 28 }, to: { T: 400, [s]: 28 }, tell: "No, only twice as fast. Four times the temperature gives four times the energy of motion, and that goes with the square of the speed." },
    { ask: "At the same temperature, take molecules with a seventh of the mass. Which are faster?", from: { T: 300, [s]: 28 }, to: { T: 300, [s]: 4 }, tell: "The light ones, 2.6 times as fast. On average, light and heavy molecules have the same energy at one temperature, so the light ones must make up for it in speed." },
  ],
});
const byMass = race("speeds", ["rms-speed", "average-molecular-speed", "most-probable-speed"], "m", "u", "mass of one molecule", { "rms-speed": (v) => speeds(v)[2], "average-molecular-speed": (v) => speeds(v)[1], "most-probable-speed": (v) => speeds(v)[0] });
const byMole = race("speeds-molar", ["rms-speed-molar"], "M", "g/mol", "mass of one mole", { "rms-speed-molar": (v) => speeds(v)[2] });

// ---------- how far to the next hit ----------
/** Mean free path in nanometres: T in kelvins, r in nanometres, p in kilopascals. */
export const free = ({ T, r, p }: Values): number => ((K.k_B * T) / (4 * Math.SQRT2 * Math.PI * (r * 1e-9) ** 2 * p * 1000)) * 1e9;
/** Forty distances between hits, spread as chance spreads them, with an average of 1. Their order was searched for: the number of hits stays close to the
 *  average along the whole way, and the path stays in the frame. */
export const FLIGHTS = ((q: number[]): number[] => q.map((x) => (x * 40) / q.reduce((a, b) => a + b)))([17, 29, 15, 20, 30, 6, 35, 14, 10, 25, 32, 26, 1, 7, 39, 0, 9, 24, 22, 23, 3, 38, 5, 18, 12, 36, 8, 21, 31, 16, 27, 4, 37, 11, 2, 33, 19, 28, 13, 34].map((i) => -Math.log(1 - (i + 0.5) / 40)));
export const pathOf = (v: Values, total: number): { pts: P[]; at: number[] } => {
  const lam = free(v), at = [0], pts: P[] = [[0, 0]];
  for (let i = 0; at.at(-1)! < total && i < 400; i++) {
    const d = Math.min(FLIGHTS[i % 40] * lam, total - at.at(-1)!), a = 1.1 * ((i * 19) % 43) + 4, [x, y] = pts.at(-1)!;
    pts.push([x + d * Math.cos(a), y + d * Math.sin(a)]); at.push(at.at(-1)! + d);
  }
  return { pts, at };
};
const hits: Live = {
  id: "molecule-hits", entries: ["mean-free-path"], title: "How far until the next hit?", w: 360, h: 236, unit: "nm", moves: true, keeps: false, still: 2.5,
  caption: "Top: the way of one molecule through a gas, for one thousandth of a millimetre, shown very much slower than it is. Below: the same way stretched out straight, on the same scale, with a mark at each hit. Of the other molecules only those that it hits are drawn (grey), far too large. Real ways are ruled by chance; this one is a fixed set of long and short stretches with the right average. Over so short a way the number of marks can differ from the average by one or two.",
  controls: [
    { s: "p", name: "pressure", unit: "kPa", min: 75, max: 200, step: 1, start: 100 },
    { s: "r", name: "radius of a molecule", unit: "nm", min: 0.12, max: 0.25, step: 0.005, start: 0.18 },
    { s: "T", name: "temperature", unit: "K", min: 200, max: 400, step: 1, start: 300 },
  ],
  finds: { "mean-free-path": free },
  draw(v, t) {
    const per = 0.34, cx = 180, cy = 84, { pts, at } = pathOf(v, 1000), put = ([x, y]: P): P => [cx + x * per, cy + y * per], done = (t * 100) % 1000;
    const i = Math.max(1, at.findIndex((a) => a >= done)), u = (done - at[i - 1]) / (at[i] - at[i - 1]), now: P = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    let s = pts.slice(1, -1).map((q) => dot(...put(q), 4, "pp-thin pp-full")).join("") + path(pts.map(put), "pp-a pp-faint") + path([...pts.slice(0, i), now].map(put), "pp-a") + dot(...put(now), 5, "pp-b pp-full");
    s = clip("hits-view", 0, 0, 360, 168, s) + line(0, 168, 360, 168, "pp-line");
    const x0 = 10, y = 194;
    s += line(x0, y, x0 + 1000 * per, y, "pp-a") + at.slice(1, -1).map((a) => line(x0 + a * per, y - 7, x0 + a * per, y + 7, "pp-line")).join("") + dot(x0 + done * per, y, 5, "pp-b pp-full");
    return s + line(x0, y + 12, x0 + free(v) * per, y + 12, "pp-c pp-thick") + text(x0, y + 31, `green: the average, ${say(free(v), "nm")}`, "start", "pp-small") + text(352, y + 31, "1000 nm", "end", "pp-small");
  },
  says(v) {
    const lam = free(v);
    return `On average the molecule hits ${say(1000 / lam, "", 2)} others in a thousandth of a millimetre. It flies ${say(lam / (2 * v.r), "", 2)} times its own width between hits.`;
  },
  guesses: [
    { ask: "Double the pressure. What happens to the way between hits?", from: { p: 75, r: 0.18, T: 300 }, to: { p: 150, r: 0.18, T: 300 }, tell: "It halves. At the same temperature there are twice as many molecules in each bit of space." },
    { ask: "Make the molecules twice as wide. Are the hits twice as frequent?", from: { p: 100, r: 0.12, T: 300 }, to: { p: 100, r: 0.24, T: 300 }, tell: "No, four times as frequent. What counts is the area of the target, and that goes with the square of the radius." },
    { ask: "Warm the gas and keep its pressure. Do the molecules hit each other sooner?", from: { p: 100, r: 0.18, T: 200 }, to: { p: 100, r: 0.18, T: 400 }, tell: "No, they fly twice as far between hits. At the same pressure, a gas that is twice as hot takes twice the space, so the others are further apart." },
  ],
};

// ---------- work of a gas that expands ----------
/** Pressure in kilopascals at a volume in litres, at one temperature or at one pressure; and the work in joules between two volumes. */
const pAt = (v: Values, V: number): number => ("p" in v ? v.p : (v.n * K.R * v.T) / V);
export const work = (v: Values): number => ("p" in v ? v.p * (v.V_2 - v.V_1) : v.n * K.R * v.T * Math.log(v.V_2 / v.V_1));
const VOL = (s: string, name: string, start: number): Control => ({ s, name, unit: "L", min: 1, max: 5, step: 0.05, start });
const pushing = (o: { id: string; entry: string; title: string; caption: string; controls: Control[]; guesses: Live["guesses"]; beyond?: string[] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 236, unit: "J", moves: false, keeps: true, beyond: o.beyond,
  caption: `Top: the gas in a cylinder, with its piston at the end; the dashed line shows where the piston started. Below, on the same scale of volume: the pressure on the way. ${o.caption} The shaded area is the work. The piston moves slowly.`,
  controls: o.controls,
  finds: { [o.entry]: work },
  draw(v, _t, kept) {
    const x0 = 46, per = 58, x = (V: number): number => x0 + V * per, y0 = 196, y = (p: number): number => y0 - p * 0.265, [a, b] = [v.V_1, v.V_2], out = b >= a, lo = Math.min(a, b), hi = Math.max(a, b);
    let s = `<rect x="${x0}" y="16" width="${n(b * per)}" height="36" class="pp-area"/>` + path([[352, 14], [x0, 14], [x0, 54], [352, 54]], "pp-ground") + box(x(b), 16, 8, 36) + (b < 4.7 ? box(x(b) + 8, 31, 352 - x(b) - 8, 6) : "") + line(x(a), 8, x(a), y0, "pp-line pp-dash");
    s += line(x(b), 54, x(b), y0, "pp-thin pp-dots");
    if (hi > lo) s += area([[x(lo), y0], ...range(lo, hi, 60).map((V): P => [x(V), y(pAt(v, V))]), [x(hi), y0]], out ? "pp-area" : "pp-area-b");
    const way = (u: Values, cls: string): string => curve(x(1), x(5.2), (q) => y(pAt(u, (q - x0) / per)), cls);
    s += arrow(x0, y0, x0, 66, "pp-thin", 7) + line(x0, y0, 352, y0, "pp-line") + way(v, "pp-a pp-faint");
    if (kept) s += path([[x(kept.V_1), y0], ...range(kept.V_1, kept.V_2, 40).map((V): P => [x(V), y(pAt(kept, V))]), [x(kept.V_2), y0]], "pp-line pp-kept");
    s += path(range(a, b, 60).map((V): P => [x(V), y(pAt(v, V))]), "pp-a pp-thick") + dot(x(a), y(pAt(v, a)), 4.5, "pp-line pp-full") + dot(x(b), y(pAt(v, b)), 5, "pp-a pp-full");
    if (Math.abs(b - a) > 0.4) { const m = a + (b - a) * 0.55, q = y(pAt(v, m)); s += arrow(x(m - (b - a) * 0.02), y(pAt(v, m - (b - a) * 0.02)), x(m), q, "pp-a", 11); }
    for (const V of [1, 2, 3, 4, 5]) s += line(x(V), y0, x(V), y0 + 5, "pp-line") + text(x(V), y0 + 20, V === 5 ? "5 L" : `${V}`, "middle", "pp-small");
    for (const p of [0, 200, 400]) s += line(x0 - 4, y(p), x0, y(p), "pp-line") + text(x0 - 7, y(p) + 5, `${p}`, "end", "pp-small");
    return s + text(x0 + 6, 76, "kPa", "start", "pp-small pp-on") + text(x0 - 4, 232, "volume", "start", "pp-small");
  },
  says(v) {
    const [p, q] = [pAt(v, v.V_1), pAt(v, v.V_2)], press = "p" in v ? `The pressure stays at ${say(p, "kPa")}` : `The pressure goes from ${say(p, "kPa")} to ${say(q, "kPa")}`;
    if (v.V_1 === v.V_2) return "The piston has not moved, so there is no work, however high the pressure is.";
    return v.V_2 > v.V_1 ? `${press} while the gas expands. The gas pushes the piston, so it does the work.` : `${press} while the gas is squeezed. The work is negative: something outside does it on the gas.`;
  },
  guesses: o.guesses,
});
const steady = pushing({
  id: "steady-push", entry: "work-constant-pressure", title: "Push at a steady pressure", caption: "It stays the same all the way.",
  controls: [VOL("V_2", "volume at the end", 4.5), VOL("V_1", "volume at the start", 2.25), { s: "p", name: "pressure", unit: "kPa", min: 50, max: 400, step: 5, start: 210 }],
  guesses: [
    { ask: "Half the pressure, but twice the way for the piston. Is it more work or less?", from: { V_1: 1, V_2: 2.5, p: 300 }, to: { V_1: 1, V_2: 4, p: 150 }, tell: "The same: 450 J both times. The area is half as high and twice as wide." },
    { ask: "Start from a larger volume, but expand by as many litres. Does the work change?", from: { V_1: 1, V_2: 2, p: 300 }, to: { V_1: 4, V_2: 5, p: 300 }, tell: "No, it is 300 J both times. At a steady pressure only the difference between the two volumes counts." },
    { ask: "Go back from 4 L to 1 L. What is the work now?", from: { V_1: 1, V_2: 4, p: 200 }, to: { V_1: 4, V_2: 1, p: 200 }, tell: "As much as before, but negative: −600 J. Now the outside has to push the gas together." },
  ],
});
const evenHeat = pushing({
  id: "even-heat", entry: "work-isothermal", title: "Expand at one temperature", beyond: ["work-isothermal"], caption: "It falls as the gas expands, and the temperature is kept the same by heat that flows in or out.",
  controls: [VOL("V_2", "volume at the end", 3), VOL("V_1", "volume at the start", 1), { s: "T", name: "temperature", unit: "K", min: 250, max: 480, step: 1, start: 300 }, { s: "n", name: "amount of gas", unit: "mol", min: 0.04, max: 0.1, step: 0.001, start: 0.1, more: true }],
  guesses: [
    { ask: "The gas goes from 1 to 2 L. Then it goes on from 2 to 4 L, twice as many litres. Does it do more work in the second step?", from: { V_1: 1, V_2: 2, T: 300, n: 0.1 }, to: { V_1: 2, V_2: 4, T: 300, n: 0.1 }, tell: "No, 173 J both times. The step is twice as wide, but the pressure is only half as high. Each doubling gives the same work." },
    { ask: "Let it go from 1 to 4 L in one go instead of from 1 to 2 L. How much more work is that?", from: { V_1: 1, V_2: 2, T: 300, n: 0.1 }, to: { V_1: 1, V_2: 4, T: 300, n: 0.1 }, tell: "Twice as much. Going from 1 to 4 L is two doublings, although it is three times as many litres." },
  ],
});

// ---------- squeezing with no way out for the heat ----------
const swell = (v: Values): number => ("V_1" in v ? v.V_2 / v.V_1 : (v.p_1 / v.p_2) ** (1 / v.gamma)); // volume at the end as a share of that at the start
/** Pressure in kilopascals or temperature in kelvins at the end, whichever the values start from. */
export const squeezed = (v: Values): number => ("T_1" in v ? v.T_1 * swell(v) ** (1 - v.gamma) : v.p_1 * swell(v) ** -v.gamma);
const GAMMA: Control = { s: "gamma", name: "kind of gas (heat capacity ratio)", unit: "", min: 1.1, max: 1.67, step: 0.01, start: 1.4, marks: [["Air", 1.4]], more: true };
const T1: Control = { s: "T_1", name: "temperature at the start", unit: "K", min: 250, max: 350, step: 1, start: 293 };
const V2: Control = { s: "V_2", name: "volume at the end", unit: "cm^3", min: 40, max: 300, step: 5, start: 80 }, V1: Control = { s: "V_1", name: "volume at the start", unit: "cm^3", min: 100, max: 300, step: 5, start: 240 };
const pump = (o: { id: string; entry: string; title: string; of: "p" | "T"; controls: Control[]; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 236, unit: o.of === "p" ? "kPa" : "K", moves: true, keeps: true,
  caption: `A gas in a cylinder that lets no heat in or out. The dashed line shows where the piston was at the start${o.controls.some((c) => c.s === "V_1") ? "" : ", always at one height; the volume at the end follows from the two pressures, and at high pressures the gas is squeezed very flat"}. The gauge shows the ${o.of === "p" ? "pressure at the end. The green mark is the pressure the gas would have at the temperature of the start" : "temperature at the end, the green mark that at the start"}. The thirty dots stand for very many molecules; they fly faster in a hotter gas, but far slower than real ones. The piston moves slowly.`,
  controls: o.controls,
  finds: { [o.entry]: squeezed },
  draw(v, t, kept) {
    const x = 34, w = 150, base = 214, tall = (u: Values): number => ("V_1" in u ? u.V_1 * 0.6 : 72), h = tall(v) * swell(v), top = base - h, start = base - tall(v);
    let s = `<rect x="${x}" y="${n(top)}" width="${w}" height="${n(h)}" class="pp-area"/>` + path([[x, 24], [x, base], [x + w, base], [x + w, 24]], "pp-ground");
    s += clip(`${o.id}-gas`, x, top, w, h, motes(30, x, top, w, Math.max(h, 9), t * 40 * swell(v) ** ((1 - v.gamma) / 2)).map((m) => dot(m.x, m.y, 3, "pp-a pp-full")).join(""));
    s += box(x + 1.5, top - 9, w - 3, 9) + box(x + w / 2 - 4, 6, 8, top - 15) + line(x - 12, start, x + w + 12, start, "pp-line pp-dash") + text(x + w + 14, start + 5, "start", "start", "pp-small");
    const gx = 262, full = o.of === "p" ? 3500 : 1400, per = 186 / full, at = squeezed(v), mark = o.of === "p" ? v.p_1 / swell(v) : v.T_1, my = base - mark * per;
    s += bar(gx, base, 18, at * per, "pp-b pp-full") + `<rect x="${gx}" y="${n(base - 186)}" width="18" height="186" class="pp-frame"/>` + line(gx - 8, my, gx + 18, my, "pp-c pp-thick");
    for (const q of o.of === "p" ? [0, 1000, 2000, 3000] : [0, 400, 800, 1200]) s += line(gx + 18, base - q * per, gx + 24, base - q * per, "pp-line") + text(gx + 28, base - q * per + 5, q === 3000 ? "3000 kPa" : q === 1200 ? "1200 K" : `${q}`, "start", "pp-small");
    if (kept) s += line(gx - 14, base - squeezed(kept) * per, gx + 18, base - squeezed(kept) * per, "pp-line pp-kept") + line(x, base - tall(kept) * swell(kept), x + w, base - tall(kept) * swell(kept), "pp-line pp-kept");
    return s + text(gx + 9, 16, o.of === "p" ? "pressure at the end" : "temperature at the end", "middle", "pp-small");
  },
  says(v) {
    const q = swell(v), at = squeezed(v), deg = (T: number): number => Math.round(T - 273.15) + 0, c = (T: number): string => say(deg(T), "°C");
    if (Math.abs(q - 1) < 1e-9) return "The end is the same as the start, so nothing has changed.";
    if (o.of === "T" && deg(at) === deg(v.T_1)) return `The piston has hardly moved, and the gas ${q < 1 ? "warms" : "cools"} by less than 1 °C.`;
    if (o.of === "T") return q < 1 ? `The piston does work on the gas. With no way out for heat, the gas warms from ${c(v.T_1)} to ${c(at)}.` : `The gas does work on the piston. With no heat coming in, it cools from ${c(v.T_1)} to ${c(at)}.`;
    return q < 1 ? `Squeezed to ${pc(q, 3)} of its volume, the gas also gets hotter, so the pressure rises more than it would at a steady temperature.` : `Spread out to ${times(q)} times its volume, the gas also gets colder, so the pressure falls more than it would at a steady temperature.`;
  },
  guesses: o.guesses,
});
const pumpP = pump({
  id: "squeeze-pressure", entry: "adiabatic-pressure-volume", title: "Squeeze it with no way out for the heat", of: "p",
  controls: [V2, V1, { s: "p_1", name: "pressure at the start", unit: "kPa", min: 50, max: 120, step: 1, start: 100 }, GAMMA],
  guesses: [
    { ask: "Squeeze the gas to a sixth of its volume. Is the pressure six times as high?", from: { V_1: 240, V_2: 240, p_1: 100, gamma: 1.4 }, to: { V_1: 240, V_2: 40, p_1: 100, gamma: 1.4 }, tell: "It is higher still: 12 times. Six times comes from the smaller space (green mark), and the rest from the gas getting hotter." },
    { ask: "Take a gas of single atoms, with a ratio of 1.67. Is the pressure the same?", from: { V_1: 240, V_2: 40, p_1: 100, gamma: 1.4 }, to: { V_1: 240, V_2: 40, p_1: 100, gamma: 1.67 }, tell: "No, it is 20 times that of the start instead of 12 times. Single atoms can only fly, not turn, so all the work makes them faster and the gas gets hotter." },
  ],
});
const pumpV = pump({
  id: "squeeze-heat", entry: "adiabatic-temperature-volume", title: "Make a gas hot without a flame", of: "T", controls: [V2, V1, T1, GAMMA],
  guesses: [
    { ask: "Squeeze a gas at 20 °C to a sixth of its volume. How hot does it get?", from: { V_1: 240, V_2: 240, T_1: 293, gamma: 1.4 }, to: { V_1: 240, V_2: 40, T_1: 293, gamma: 1.4 }, tell: "About 327 °C, and no heat was put in. All of it comes from the work of the piston." },
    { ask: "Let a gas at 20 °C expand to three times its volume. What happens to its temperature?", from: { V_1: 100, V_2: 100, T_1: 293, gamma: 1.4 }, to: { V_1: 100, V_2: 300, T_1: 293, gamma: 1.4 }, tell: "It falls to about −84 °C. The gas pushes the piston and pays for this work with its own energy." },
  ],
});
const pumpT = pump({
  id: "pressure-heat", entry: "adiabatic-temperature-pressure", title: "Raise the pressure and feel the heat", of: "T",
  controls: [{ s: "p_2", name: "pressure at the end", unit: "kPa", min: 50, max: 2000, step: 10, start: 500 }, { s: "p_1", name: "pressure at the start", unit: "kPa", min: 80, max: 130, step: 1, start: 100 }, T1, GAMMA],
  guesses: [
    { ask: "Raise the pressure to ten times what it was. Is the gas ten times as hot?", from: { p_1: 100, p_2: 100, T_1: 293, gamma: 1.4 }, to: { p_1: 100, p_2: 1000, T_1: 293, gamma: 1.4 }, tell: "Far from it: less than twice as hot in kelvins. Most of the rise in pressure comes from the smaller space." },
    { ask: "Let the pressure fall to half. Does the temperature stay the same?", from: { p_1: 100, p_2: 100, T_1: 293, gamma: 1.4 }, to: { p_1: 100, p_2: 50, T_1: 293, gamma: 1.4 }, tell: "No, it falls from 20 °C to about −33 °C. The gas pushes the piston out and uses up its own energy." },
  ],
});

// ---------- the best possible engine ----------
export const best = ({ T_c, T_h }: Values): number => 1 - T_c / T_h;
const engine: Live = {
  id: "best-engine", entries: ["carnot-efficiency"], title: "Get the most work out of heat", w: 360, h: 236, moves: false, keeps: true,
  caption: "Left: the two temperatures, counted from absolute zero. Right: what happens to every 100 J of heat from the hot side, in the best engine that is possible. The width of each stream shows its share. Real engines turn less of the heat into work.",
  controls: [
    { s: "T_h", name: "temperature of the hot side", unit: "K", min: 400, max: 1200, step: 10, start: 600 },
    { s: "T_c", name: "temperature of the cold side", unit: "K", min: 200, max: 400, step: 5, start: 300 },
  ],
  finds: { "carnot-efficiency": best },
  draw(v, _t, kept) {
    const base = 210, per = 180 / 1200, bars: [number, number, string][] = [[24, v.T_h, "pp-b pp-full"], [62, v.T_c, "pp-a pp-full"]];
    let s = line(16, base, 100, base, "pp-ground");
    const over = (T: number, was = 0): number => ((was - T) * per > 2 && (was - T) * per < 26 ? was : T);
    for (const [x, T, c] of bars) s += bar(x, base, 26, T * per, c) + text(x + 13, base - over(T, x < 40 ? kept?.T_h : kept?.T_c) * per - 7, say(T, "K", 4), "middle", "pp-small pp-on");
    if (kept) s += line(24, base - kept.T_h * per, 50, base - kept.T_h * per, "pp-line pp-kept") + line(62, base - kept.T_c * per, 88, base - kept.T_c * per, "pp-line pp-kept");
    s += text(37, 227, "hot", "middle", "pp-small") + text(75, 227, "cold", "middle", "pp-small");
    const e = best(v), l = 150, r = 300, W = (r - l) * e, xs = r - W, my = 78;
    s += area([[l, 34], [r, 34], [r, my], [l, my]], "pp-area-b") + text((l + r) / 2, 24, "100 J of heat", "middle", "pp-small");
    s += area([[l, my], [xs, my], [xs, 192], [(l + xs) / 2, 204], [l, 192]], "pp-area") + text(l, 224, `${say(100 * (1 - e), "J")} to the cold`, "start", "pp-small pp-on");
    if (W > 0) s += area([...range(0, 1, 20).map((u): P => [r + 4 - (4 + W) * Math.cos((u * Math.PI) / 2), my + (4 + W) * Math.sin((u * Math.PI) / 2)]), [336, my + 4 + W], [348, my + 4 + W / 2], [336, my + 4], [r + 4, my + 4], [r, my]], "pp-dense") + line(r, my, r, 34, "pp-thin");
    s += text(352, my + W + 24, `${say(100 * e, "J")} of work`, "end", "pp-small pp-on");
    if (kept) { const x = r - (r - l) * best(kept); s += line(x, 34, x, my + 26, "pp-line pp-kept"); }
    return s;
  },
  says(v) {
    const e = best(v);
    if (e < 1e-9) return "Both sides are equally hot. There is plenty of heat, but none of it can be turned into work.";
    return `The cold side is at ${pc(v.T_c / v.T_h, 3)} of the temperature of the hot side, so at least this share of the heat has to go to it.`;
  },
  guesses: [
    { ask: "Which helps more: a hot side that is 100 K hotter, or a cold side that is 100 K colder?", from: { T_h: 600, T_c: 300 }, to: { T_h: 600, T_c: 200 }, tell: "The colder cold side: 67% instead of 50%. A hot side of 700 K would give only 57%. Try it." },
    { ask: "Make both sides twice as hot. Is the engine better?", from: { T_h: 500, T_c: 200 }, to: { T_h: 1000, T_c: 400 }, tell: "No, it turns the same 60% into work. Only the ratio of the two temperatures counts." },
    { ask: "Let the cold side get as hot as the hot side. How much work is left?", from: { T_h: 600, T_c: 300 }, to: { T_h: 400, T_c: 400 }, tell: "None. An engine needs a difference in temperature, not only heat." },
  ],
};

// ---------- the best possible heat pump ----------
/** Heat taken from the cold side for each joule of work; one more is given to the warm side. Temperatures in °C. */
export const lifted = ({ T_c, T_h }: Values): number => kelvin(T_c) / (T_h - T_c);
const uphill: Live = {
  id: "uphill", entries: ["carnot-refrigerator-performance", "carnot-heat-pump-performance"], title: "Pump heat uphill", w: 360, h: 236, moves: false, keeps: true,
  caption: "Top: heat is lifted from a cold place to a warm one, by as many degrees as the step is high. Below: what the best possible machine does with 1 J of work; each box is 1 J. For a refrigerator the heat taken from the cold is what counts, for a heat pump the heat given to the warm. Real machines move less.",
  controls: [
    { s: "T_c", name: "temperature of the cold place", unit: "degC", min: -20, max: 10, step: 1, start: 0 },
    { s: "T_h", name: "temperature of the warm place", unit: "degC", min: 20, max: 60, step: 1, start: 35 },
  ],
  finds: { "carnot-refrigerator-performance": lifted, "carnot-heat-pump-performance": (v) => lifted(v) + 1 },
  draw(v, _t, kept) {
    const y = (T: number): number => 100 - T * 1.2, k = lifted(v), x0 = 112, per = 7.7, step = (u: Values, cls: string): string => path([[20, y(u.T_c)], [130, y(u.T_c)], [230, y(u.T_h)], [340, y(u.T_h)]], cls);
    let s = area([[20, 134], [20, y(v.T_c)], [130, y(v.T_c)], [230, y(v.T_h)], [340, y(v.T_h)], [340, 134]], "pp-area") + (kept ? step(kept, "pp-line pp-kept") : "") + step(v, "pp-a pp-thick");
    s += text(75, y(v.T_c) - 8, `cold: ${say(v.T_c, "°C")}`, "middle", "pp-on") + text(285, y(v.T_h) - 8, `warm: ${say(v.T_h, "°C")}`, "middle", "pp-on");
    const [ax, ay, bx, by] = [132, y(v.T_c) - 14, 216, y(v.T_h) - 2]; s += arrow(ax, ay, bx, by, "pp-b pp-thick", 11);
    const row = (Y: number, from: number, J: number, cls: string, name: string): string => {
      let q = text(8, Y + 12, name, "start", "pp-small") + lying(x0 + from * per, Y, J * per, 14, cls) + `<rect x="${n(x0 + from * per)}" y="${Y}" width="${n(J * per)}" height="14" class="pp-frame"/>`;
      for (let i = 1; i < J; i++) q += line(x0 + (from + i) * per, Y, x0 + (from + i) * per, Y + 14, "pp-thin");
      return q;
    };
    s += row(150, 0, k, "pp-area", `from cold: ${say(k, "J")}`) + row(178, k, 1, "pp-b pp-full", "work: 1 J") + row(206, 0, k + 1, "pp-area-b", `to warm: ${say(k + 1, "J")}`) + line(x0 + k * per, 206, x0 + k * per, 220, "pp-b");
    if (kept) s += line(x0 + (lifted(kept) + 1) * per, 200, x0 + (lifted(kept) + 1) * per, 226, "pp-line pp-kept");
    return s;
  },
  says: (v) => `The step is ${say(v.T_h - v.T_c, "K")} high. The warm place gets ${say(lifted(v) + 1, "", 3)} times as much heat as the work alone could give.`,
  guesses: [
    { ask: "Warm the same place to 40 °C instead of 20 °C, with 0 °C outside. How much more work does the heat cost?", from: { T_c: 0, T_h: 20 }, to: { T_c: 0, T_h: 40 }, tell: "Nearly twice as much: 1 J of work now delivers 7.8 J instead of 14.7 J. The step is twice as high." },
    { ask: "Make both places 10 degrees warmer. Is the work easier?", from: { T_c: 0, T_h: 30 }, to: { T_c: 10, T_h: 40 }, tell: "Hardly: 10.4 J instead of 10.1 J to the warm place. The height of the step is what counts." },
  ],
};

// ---------- the store of energy in a system ----------
export const stored = ({ Q, W }: Values): number => Q - W;
const store: Live = {
  id: "energy-store", entries: ["first-law-of-thermodynamics"], title: "Keep the books of energy", w: 360, h: 216, unit: "J", moves: false, keeps: true,
  caption: "The tank stands for the energy inside a system, such as the gas in a cylinder. The dashed line is the level at the start, which need not be known: only the change is shown. Heat comes and goes on the left, work on the right. The length of an arrow shows how much, but all amounts below 400 J get the same short arrow, so that it can be seen. The level and the arrows have different scales.",
  controls: [
    { s: "Q", name: "heat put in (negative: taken out)", unit: "J", min: -3000, max: 3000, step: 10, start: 2260 },
    { s: "W", name: "work done by the system (negative: done on it)", unit: "J", min: -3000, max: 3000, step: 1, start: 169 },
  ],
  finds: { "first-law-of-thermodynamics": stored },
  draw(v, _t, kept) {
    const [l, r, mid, bot] = [128, 232, 104, 196], per = 0.0135, y = mid - stored(v) * per, L = 0.03;
    let s = area([[l, y], [r, y], [r, bot], [l, bot]], "pp-water") + path([[l, 12], [l, bot], [r, bot], [r, 12]], "pp-ground") + line(l, mid, r, mid, "pp-line pp-dash") + line(l, y, r, y, "pp-a pp-thick");
    if (kept) s += line(l - 8, mid - stored(kept) * per, r + 8, mid - stored(kept) * per, "pp-line pp-kept");
    if (Math.abs(y - mid) > 5) s += arrow(180, mid, 180, y, "pp-c pp-thick", Math.min(10, Math.abs(y - mid) * 0.7));
    s += text(180, 190, "energy inside", "middle", "pp-small");
    const side = (x: number, way: number, e: number, cls: string, name: string, how: string): string => {
      const D = e ? Math.max(12, Math.abs(e) * L) : 0, out = x + way * 5, far = x + way * (5 + D), at = way < 0 ? 8 : 352, a = way < 0 ? "start" : "end";
      return (D > 3 ? arrow(e > 0 === way < 0 ? far : out, 62, e > 0 === way < 0 ? out : far, 62, `${cls} pp-thick`, Math.min(11, D * 0.6)) : "") + text(at, 34, name, a) + text(at, 92, say(Math.abs(e), "J", 4), a) + text(at, 109, how, a, "pp-small");
    };
    s += side(l, -1, v.Q, "pp-b", "heat", v.Q > 0 ? "goes in" : v.Q < 0 ? "comes out" : "none");
    return s + side(r, 1, v.W, "pp-a", "work", v.W > 0 ? "is done by it" : v.W < 0 ? "is done on it" : "none");
  },
  says(v) {
    const d = stored(v);
    if (!d) return v.Q ? "What comes in also goes out, so the energy inside is the same as before." : "No heat and no work: the energy inside is the same as before.";
    const went = [v.Q && "Heat", v.W && "Work"].filter(Boolean), what = went.length > 1 ? "Heat and work both" : went[0], s = went.length > 1 ? "" : "s"; // when neither goes the other way
    if (v.Q >= 0 && v.W <= 0) return `${what} come${s} in and nothing goes out, so all of it stays inside.`;
    if (v.Q <= 0 && v.W >= 0) return `${what} go${s && "es"} out and nothing comes in, so all of it is taken from the energy inside.`;
    return d > 0 ? "More comes in than goes out, and the rest stays inside. It does not matter whether it came as heat or as work." : "More goes out than comes in, and the difference is taken from the energy inside.";
  },
  guesses: [
    { ask: "Let no heat in, but squeeze the gas with 1500 J of work. Does its energy change?", from: { Q: 0, W: 0 }, to: { Q: 0, W: -1500 }, tell: "Yes, it rises by 1500 J. Work done on the gas counts just like heat; in the formula it is a negative W." },
    { ask: "Put in 2000 J of heat while the gas does 2000 J of work. How much energy is gained?", from: { Q: 2000, W: 0 }, to: { Q: 2000, W: 2000 }, tell: "None. All the heat leaves again as work, so the energy inside stays the same although heat went in." },
    { ask: "Can the gas do work without any heat coming in?", from: { Q: 0, W: 0 }, to: { Q: 0, W: 1500 }, tell: "Yes, but it pays from its own store: the energy inside falls by 1500 J. It cannot go on like this for ever." },
  ],
};

// ---------- an ideal petrol engine ----------
export const otto = ({ r, gamma }: Values): number => 1 - 1 / r ** (gamma - 1);
const cylinder: Live = {
  id: "otto-piston", entries: ["otto-efficiency"], title: "Squeeze before you burn", w: 360, h: 236, moves: true, keeps: true, still: 1.5,
  caption: "Left: an ideal engine, with an ideal gas (air at the start) and heat from outside in place of a flame. The compression ratio is the largest volume of the gas divided by the smallest (the two dashed lines). Right: each box is 1 J, and the full ones are turned into work. No friction and no other losses are counted. Real engines turn many times faster than this one.",
  controls: [
    { s: "r", name: "compression ratio", unit: "", min: 4, max: 14, step: 0.1, start: 8 },
    { ...GAMMA, more: false },
  ],
  finds: { "otto-efficiency": otto },
  draw(v, t, kept) {
    // squeezed for 1.5 s, heat in for 1 s at the top, expanding for 1.5 s, heat out for 1 s at the bottom
    const u = t % 5, step = u < 1.5 ? 0 : u < 2.5 ? 1 : u < 4 ? 2 : 3, ease = (q: number): number => (1 - Math.cos(Math.PI * q)) / 2, share = step === 0 ? 1 - ease(u / 1.5) : step === 1 ? 0 : step === 2 ? ease((u - 2.5) / 1.5) : 1;
    const x = 34, w = 96, top = 40, big = 140, small = big / v.r, h = small + (big - small) * share, hot = step === 1 || step === 2;
    let s = `<rect x="${x}" y="${top}" width="${w}" height="${n(h)}" class="${hot ? "pp-area-b" : "pp-area"}"/>` + path([[x, 206], [x, top], [x + w, top], [x + w, 206]], "pp-ground") + box(x + 2, top + h, w - 4, 14) + box(x + w / 2 - 4, top + h + 14, 8, 206 - top - h - 14);
    s += line(x - 10, top + small, x + w + 10, top + small, "pp-line pp-dash") + line(x - 10, top + big, x + w + 10, top + big, "pp-line pp-dash") + text(x + w + 13, top + small + 5, `1/${say(v.r, "", 3)}`, "start", "pp-small") + text(x + w + 13, top + big + 5, "1", "start", "pp-small");
    if (step === 1) s += arrow(x + 30, 12, x + 30, 36, "pp-b pp-thick") + arrow(x + w - 30, 12, x + w - 30, 36, "pp-b pp-thick");
    if (step === 3) s += arrow(x + 30, 36, x + 30, 12, "pp-a pp-thick") + arrow(x + w - 30, 36, x + w - 30, 12, "pp-a pp-thick");
    s += text(x + w / 2, 226, ["squeezed", "heat comes in", "pushes the piston", "heat goes out"][step], "middle", "pp-small");
    const gx = 204, gy = 40, c = 14, e = otto(v) * 100;
    for (let i = 0; i < 100; i++) { const [px, py] = [gx + (i % 10) * c, gy + (9 - Math.floor(i / 10)) * c], q = Math.min(1, Math.max(0, e - i)); s += (q > 0 ? lying(px + 1.5, py + 1.5, (c - 3) * q, c - 3, "pp-dense") : "") + `<rect x="${px + 1.5}" y="${py + 1.5}" width="${c - 3}" height="${c - 3}" class="pp-thin"/>`; }
    if (kept) { const k = otto(kept) * 100, row = Math.floor(k / 10), m = gx + (k % 10) * c, y = gy + (10 - row) * c; s += path([[gx, y - c], [m, y - c], [m, y], [gx + 10 * c, y]], "pp-line pp-kept"); }
    return s + text(gx + 70, 28, "of 100 J of heat", "middle", "pp-small") + text(gx + 70, 200, `${say(e, "J")} do work`, "middle") + text(gx + 70, 220, `${say(100 - e, "J")} are given off`, "middle", "pp-small");
  },
  says(v) {
    return `The gas gets ${say(v.r ** (v.gamma - 1), "", 3)} times as hot, in kelvins, when it is squeezed. The amount of heat put in makes no difference to the share that becomes work.`;
  },
  guesses: [
    { ask: "Double the compression ratio from 6 to 12. Does twice as much of the heat become work?", from: { r: 6, gamma: 1.4 }, to: { r: 12, gamma: 1.4 }, tell: "No, 63% instead of 51%. Squeezing harder always helps this ideal engine, but each step helps less than the one before." },
    { ask: "Fill it with a gas of single atoms, with a ratio of 1.67. Better or worse?", from: { r: 8, gamma: 1.4 }, to: { r: 8, gamma: 1.67 }, tell: "Better: 75% instead of 56%. Such a gas gets hotter when it is squeezed and cools more when it expands, so less heat is left over at the end." },
  ],
};

// ---------- a jet engine ----------
/** Share of the power given to the air that drives the aircraft forwards. */
export const useful = (c0: number, c5: number): number => (c5 + c0 ? (2 * c0) / (c0 + c5) : 0);
/** Thrust in kilonewtons. */
export const thrust = ({ m_dot, c_5, c_0 }: Values): number => (m_dot * (c_5 - c_0)) / 1000;
const jet = (o: { id: string; entry: string; title: string; caption: string; out: string; controls: Control[]; finds: (v: Values) => number; unit?: string; says: (v: Values) => string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: o.unit ? 234 : 194, unit: o.unit, moves: false, keeps: true,
  caption: `The engine flies to the left; the air is shown as it is seen from the engine. The longer an arrow, the faster the air. ${o.caption}`,
  controls: o.controls, finds: { [o.entry]: o.finds }, says: o.says, guesses: o.guesses,
  draw(v, _t, kept) {
    const k = o.unit ? v.m_dot / 20 : 5, cy = 78, l = 138, r = 214, per = 0.185, c0 = v.c_0, c5 = v[o.out];
    let s = area([[l, cy - 44], [l + 20, cy - 52], [r - 24, cy - 48], [r, cy - 40], [r, cy + 40], [r - 24, cy + 48], [l + 20, cy + 52], [l, cy + 44]], "pp-block") + text((l + r) / 2, cy + 5, "engine");
    for (let i = 0; i < k; i++) {
      const y = cy + (i - (k - 1) / 2) * 8;
      if (c0 * per > 2) s += arrow(l - 6 - c0 * per, y, l - 6, y, "pp-a", Math.min(8, c0 * per * 0.6));
      if (c5 * per > 2) s += arrow(r + 6, y, r + 6 + c5 * per, y, "pp-b", 8);
    }
    s += text(8, 18, `in: ${say(c0, "m/s")}`, "start", "pp-small") + text(352, 18, `out: ${say(c5, "m/s")}`, "end", "pp-small");
    if (kept) for (const q of [l - 6 - kept.c_0 * per, r + 6 + kept[o.out] * per]) s += line(q, 30, q, 124, "pp-line pp-kept");
    const y = o.unit ? 192 : 152, u = o.unit && c0 === c5 ? 0 : useful(c0, c5) * 220; // without thrust there is no power to share
    if (o.unit) {
      const F = thrust(v) * 1.7;
      s += text(8, 156, c0 === c5 ? "thrust: none" : "thrust", "start", "pp-small") + (F > 3 ? arrow(110 + F, 151, 110, 151, "pp-c pp-thick", Math.min(11, F * 0.6)) : F > 0 ? line(110 + F, 151, 110, 151, "pp-c pp-thick") : "");
      if (kept) s += line(110 + thrust(kept) * 1.7, 142, 110 + thrust(kept) * 1.7, 160, "pp-line pp-kept");
    }
    s += text(8, y + 13, "power goes to", "start", "pp-small") + lying(110, y, u, 18, "pp-dense") + `<rect x="110" y="${y}" width="220" height="18" class="pp-frame"/>`;
    if (kept) s += line(110 + useful(kept.c_0, kept[o.out]) * 220, y - 5, 110 + useful(kept.c_0, kept[o.out]) * 220, y + 23, "pp-line pp-kept");
    return s + text(110, y + 32, "flying", "start", "pp-small") + text(330, y + 32, "air left rushing", "end", "pp-small");
  },
});
const FLY = (min: number, start: number): Control => ({ s: "c_0", name: "flight speed", unit: "m/s", min, max: 200, step: 5, start });
const jetPush = jet({
  id: "jet-push", entry: "jet-thrust", title: "Throw air backwards", out: "c_5", unit: "kN",
  caption: "Each arrow stands for 20 kg of air in every second. The bar shows how the power that the engine gives to the air is split between pushing the aircraft along and leaving the air behind in a rush. The mass of the fuel is left out, and the gas leaves at the pressure of the air outside.",
  controls: [{ s: "m_dot", name: "air through the engine each second", unit: "kg/s", min: 20, max: 200, step: 20, start: 100 }, { s: "c_5", name: "speed of the gas going out", unit: "m/s", min: 200, max: 700, step: 10, start: 400 }, FLY(0, 200)],
  finds: thrust,
  says(v) {
    const d = v.c_5 - v.c_0, e = useful(v.c_0, v.c_5);
    if (!d) return "The air leaves as fast as it came, so it gets no push, and neither does the aircraft.";
    return `Each second, ${say(v.m_dot, "kg")} of air gains ${say(d, "m/s")}. ${v.c_0 ? `${pc(e)} of the power given to the air drives the aircraft.` : "The aircraft stands still, so all the power goes into the air."}`;
  },
  guesses: [
    { ask: "Take twice as much air but make it only half as much faster. What happens to the thrust?", from: { m_dot: 60, c_5: 600, c_0: 200 }, to: { m_dot: 120, c_5: 400, c_0: 200 }, tell: "It stays at 24 kN, but less power is wasted: 67% now drives the aircraft instead of 50%. Much air a little faster is the better bargain." },
    { ask: "The aircraft stands still, with the same air and the same exhaust. More thrust or less?", from: { m_dot: 100, c_5: 400, c_0: 200 }, to: { m_dot: 100, c_5: 400, c_0: 0 }, tell: "More: 40 kN instead of 20 kN. The air now starts from rest, so it gains twice as much speed." },
    { ask: "Let the gas leave exactly as fast as the air comes in. How much thrust is left?", from: { m_dot: 100, c_5: 400, c_0: 200 }, to: { m_dot: 100, c_5: 200, c_0: 200 }, tell: "None. A fast stream alone gives no thrust; the engine has to make it faster than it was." },
  ],
});
const jetShare = jet({
  id: "jet-share", entry: "propulsive-efficiency", title: "Waste less of the push", out: "c_exit",
  caption: "The bar shows how the power that the engine gives to the air is split between pushing the aircraft along and leaving the air behind in a rush. How much air passes makes no difference to this split. The mass of the fuel is left out, and the gas leaves at the pressure of the air outside.",
  controls: [{ s: "c_exit", name: "speed of the gas going out", unit: "m/s", min: 200, max: 700, step: 10, start: 400 }, FLY(50, 200)],
  finds: (v) => useful(v.c_0, v.c_exit),
  says(v) {
    const d = v.c_exit - v.c_0;
    return d ? `Seen from the ground, the air is left behind rushing backwards at ${say(d, "m/s")}. The power that went into this is lost.` : "Nothing is wasted, but the air gets no faster, so there is no thrust either. This is a limit that no engine can use.";
  },
  guesses: [
    { ask: "Slow the exhaust down from 600 to 300 m/s, at the same flight speed. Is the engine better or worse at using its power?", from: { c_exit: 600, c_0: 200 }, to: { c_exit: 300, c_0: 200 }, tell: "Better: 80% instead of 50%. The air is left behind at 100 m/s instead of 400 m/s, so much less energy is thrown away." },
    { ask: "Fly at half the speed with the same exhaust. Does the share stay the same?", from: { c_exit: 400, c_0: 200 }, to: { c_exit: 400, c_0: 100 }, tell: "No, it falls from 67% to 40%. The same exhaust suits a fast aircraft better than a slow one." },
  ],
});

// ---------- random walks ----------
/** One step of a walk, forwards or backwards: a fixed mixture of numbers, the same every time. Every second walk mirrors the one before. */
const stepOf = (w: number, i: number): number => { let q = Math.imul((w >> 1) * 131 + i * 7 + 1651, 2654435761) >>> 0; q ^= q >>> 15; q = Math.imul(q, 2246822519) >>> 0; q ^= q >>> 13; return (q & 1024 ? 1 : -1) * (w % 2 ? -1 : 1); };
/** Places of forty walks after 0, 1, 2 ... 100 steps, in steps. */
export const WALKS = range(0, 39, 39).map((w) => range(1, 100, 99).reduce<number[]>((a, i) => [...a, a[i - 1] + stepOf(w, i)], [0]));
export const spreadOf = ({ l, n: k }: Values): number => l * Math.sqrt(k);
const walkers: Live = {
  id: "walkers", entries: ["random-walk-mean-square"], title: "Let forty walkers stagger", w: 360, h: 236, unit: "m", moves: false, keeps: true,
  caption: "Each thin line is a walk that goes one step up or one step down each time, as if by the toss of a coin. The brown curves mark the root-mean-square distance, in both directions. The walks are the same every time; this set was picked because its spread is close to that of very many walks.",
  controls: [
    { s: "n", name: "number of steps", unit: "", min: 1, max: 100, step: 1, start: 50, whole: true },
    { s: "l", name: "length of a step", unit: "m", min: 0.2, max: 1, step: 0.05, start: 0.7 },
  ],
  finds: { "random-walk-mean-square": spreadOf },
  draw(v, _t, kept) {
    const x0 = 40, per = 2.7, cy = 106, up = 3.4, x = (i: number): number => x0 + i * per, y = (d: number): number => cy - d * up, X = spreadOf(v);
    let s = "";
    for (const w of WALKS) s += path(w.slice(0, v.n + 1).map((q, i): P => [x(i), y(q * v.l)]), "pp-thin");
    for (const w of WALKS) s += dot(x(v.n), y(w[Math.round(v.n)] * v.l), 2.5, "pp-a pp-full");
    s = clip("walks", 0, 4, 360, 204, s) + line(x0, 8, x0, 206, "pp-line") + line(x0, cy, 330, cy, "pp-line pp-dash");
    for (const q of [1, -1]) s += path(range(0, v.n, 60).map((i): P => [x(i), y(q * v.l * Math.sqrt(i))]), "pp-b pp-thick");
    if (kept) for (const q of [1, -1]) s += line(x(kept.n) - 10, y(q * spreadOf(kept)), x(kept.n) + 14, y(q * spreadOf(kept)), "pp-line pp-kept");
    s += arrow(x(v.n) + 10, cy, x(v.n) + 10, y(X), "pp-b", Math.min(9, X * up * 0.6)) + text(x(v.n) + 16, Math.min(y(X / 2) + 5, cy - 6), say(X, "m"), "start", "pp-on pp-small");
    for (const d of [-20, -10, 0, 10, 20]) s += line(x0 - 4, y(d), x0, y(d), "pp-line") + text(x0 - 7, y(d) + 5, d === 20 ? "20 m" : `${d}`.replace("-", "−"), "end", "pp-small");
    return s + text(x0, 226, "0", "middle", "pp-small") + text(x(50), 226, "50 steps", "middle", "pp-small") + text(x(100), 226, "100", "middle", "pp-small") + [0, 50, 100].map((i) => line(x(i), 206, x(i), 212, "pp-line")).join("");
  },
  says: (v) => (v.n < 1.5 ? "After a single step, everyone is one step away from the start." : `Someone who never turned back would be ${say(v.n * v.l, "m")} away. Going at random typically gets only ${say(100 / Math.sqrt(v.n), "", 2)}% as far, because steps up and steps down undo each other.`),
  guesses: [
    { ask: "Take four times as many steps. Are the walkers four times as far away?", from: { n: 25, l: 0.8 }, to: { n: 100, l: 0.8 }, tell: "No, typically only twice as far: 8 m instead of 4 m. The distance goes with the square root of the number of steps." },
    { ask: "Make the steps half as long and take four times as many. Closer or further?", from: { n: 25, l: 1 }, to: { n: 100, l: 0.5 }, tell: "Neither: 5 m both times. Half the length halves the distance, and four times the steps doubles it." },
  ],
};

// ---------- electrons on a ladder of energies ----------
/** Share of the states at an energy that are filled; energies in electronvolts. */
const EV = 1.602176634e-19;
export const filled = ({ E, mu, T }: Values): number => 1 / (Math.exp(((E - mu) * EV) / (K.k_B * T)) + 1);
const ladder: Live = {
  id: "fermi-ladder", entries: ["fermi-dirac-distribution"], title: "Fill the states with electrons", w: 360, h: 242, moves: false, keeps: true,
  caption: "Each row is an energy with 24 states, and each state has room for one electron. Dots are filled states, as many as there are on average, to the nearest whole one. Which places in a row are filled means nothing. The brown curve is the share itself, from none at the left to all at the right. The green line is the energy that you choose.",
  controls: [
    { s: "E", name: "energy of the state", unit: "eV", min: 4.5, max: 5.5, step: 0.01, start: 5.1 },
    { s: "T", name: "temperature", unit: "K", min: 300, max: 3000, step: 50, start: 1500 },
    { s: "mu", name: "Fermi level", unit: "eV", min: 4.8, max: 5.2, step: 0.01, start: 5 },
  ],
  finds: { "fermi-dirac-distribution": filled },
  draw(v, _t, kept) {
    const x0 = 62, c = 8, w = 24 * c, y = (E: number): number => 116 - (E - 5) * 200, f = filled(v), at = (u: Values): P[] => range(4.5, 5.5, 160).map((E): P => [x0 + w * filled({ ...u, E }), y(E)]);
    let s = "";
    for (let i = 0; i <= 20; i++) { const E = 4.5 + i / 20, k = Math.round(24 * filled({ ...v, E })); s += line(x0, y(E), x0 + w, y(E), "pp-thin"); for (let j = 0; j < k; j++) s += dot(x0 + (j + 0.5) * c, y(E), 2.6, "pp-a pp-full"); }
    s += path(at(v), "pp-b") + (kept ? path(at(kept), "pp-line pp-kept") : "") + line(x0 - 6, y(v.E), x0 + w + 14, y(v.E), "pp-c");
    for (const E of [4.6, 4.8, 5, 5.2, 5.4]) s += text(x0 - 10, y(E) + 5, E === 5.4 ? "5.4 eV" : E.toFixed(1), "end", "pp-small");
    const lx = x0 + w + 18, near = Math.abs(v.E - v.mu) < 0.09, my = near ? y(v.mu) + (v.E >= v.mu ? 1 : -1) * (18 - Math.abs(v.E - v.mu) * 200) : y(v.mu);
    s += line(x0 + w, y(v.mu), x0 + w + 14, y(v.mu), "pp-b pp-thick");
    return s + text(lx, y(v.E) + 5, `${f < 0.001 ? "&lt; 0.1" : f > 0.999 ? "&gt; 99.9" : say(f * 100, "", f < 0.1 ? 2 : 3)}% filled`, "start", "pp-small") + text(lx, my + 5, "Fermi level", "start", "pp-small") + text(x0, 236, "none", "middle", "pp-small") + text(x0 + w, 236, "all", "middle", "pp-small");
  },
  says(v) {
    const d = Math.round((v.E - v.mu) * 1e9) / 1e9, kt = (K.k_B * v.T) / EV;
    if (!d) return "At the Fermi level itself, half of the states are filled, at any temperature.";
    return `The chosen energy lies ${say(Math.abs(d), "eV")} ${d > 0 ? "above" : "below"} the Fermi level, which is ${say(Math.abs(d) / kt, "", 2)} times the thermal energy k_B T.`.replace("k_B T", "kT");
  },
  guesses: [
    { ask: "Look exactly at the Fermi level and heat it from 300 K to 3000 K. Are more states filled there?", from: { E: 5, T: 300, mu: 5 }, to: { E: 5, T: 3000, mu: 5 }, tell: "No, it stays at half. Heat moves electrons from below the Fermi level to above it, and the middle does not change." },
    { ask: "Now look 0.1 eV above it and heat it in the same way. How many states are filled?", from: { E: 5.1, T: 300, mu: 5 }, to: { E: 5.1, T: 3000, mu: 5 }, tell: "From 2% to 40%. At 300 K, 0.1 eV is nearly four times the thermal energy; at 3000 K it is only 0.4 times." },
  ],
};

// ---------- one valley becomes two ----------
/** Order that settles at a temperature, or NaN above the critical one; and the free energy in millielectronvolts, from that without order. */
export const order = ({ alpha, T_C, T, b }: Values): number => (T > T_C ? NaN : Math.sqrt((alpha * (T_C - T)) / b));
export const energyAt = (v: Values, m: number): number => 1000 * (0.5 * v.alpha * (v.T - v.T_C) * m * m + 0.25 * v.b * m ** 4);
const valley: Live = {
  id: "two-valleys", entries: ["landau-order-parameter"], title: "Cool it until it takes sides", w: 360, h: 230, moves: false, keeps: true,
  caption: "The curve is the free energy for each amount of order, for example for how strongly, and which way, a magnet is magnetised. The system settles at a lowest point, like a ball in a valley. The green line is the amount of order m at which it settles. The ring marks the other valley, which is just as good. The picture holds near the critical temperature and with no outside field.",
  controls: [
    { s: "T", name: "temperature", unit: "K", min: 260, max: 340, step: 1, start: 260 },
    { s: "T_C", name: "critical temperature", unit: "K", min: 290, max: 310, step: 1, start: 300 },
    { s: "alpha", name: "how strongly the temperature counts", unit: "eV/K", min: 1e-4, max: 2e-4, step: 1e-5, start: 1.5e-4, more: true },
    { s: "b", name: "how steep the outer walls are", unit: "eV", min: 0.04, max: 0.1, step: 0.005, start: 0.05, more: true },
  ],
  finds: { "landau-order-parameter": order },
  draw(v, _t, kept) {
    const cx = 180, y0 = 104, per = 250, up = 60, x = (m: number): number => cx + m * per, hill = (u: Values, cls: string): string => curve(x(-0.66), x(0.66), (q) => y0 - energyAt(u, (q - cx) / per) * up, cls, 160);
    let s = (kept ? hill(kept, "pp-line pp-kept") : "") + hill(v, "pp-a pp-thick");
    const m = order(v), at = Number.isNaN(m) ? 0 : m, yb = y0 - energyAt(v, at) * up;
    s = line(12, y0, 348, y0, "pp-line pp-dots") + clip("valley-box", 0, 6, 360, 194, s) + line(cx, 10, cx, 200, "pp-thin pp-dots");
    if (at > 0) s += dot(x(-at), yb - 9, 7, "pp-line pp-dash") + (at * per > 6 ? line(cx, 204, x(at), 204, "pp-c pp-thick") + line(x(at), yb, x(at), 208, "pp-c pp-dash") : "");
    if (kept) { const k = order(kept) || 0; s += line(x(k), 196, x(k), 212, "pp-line pp-kept"); }
    s += dot(x(at), yb - 9, 7, "pp-b pp-full");
    for (const q of [-0.5, 0, 0.5]) s += line(x(q), 208, x(q), 212, "pp-line") + text(x(q), 226, q === 0 ? "no order" : `${q > 0 ? "+" : "−"}${Math.abs(q)}`, "middle", "pp-small");
    return s;
  },
  says(v) {
    const m = order(v);
    if (Number.isNaN(m)) return `Above the critical temperature there is one valley, in the middle. The system stays without order, and the formula has no answer.`;
    if (!m) return "Exactly at the critical temperature the valley is flat in the middle: order is about to appear.";
    return `${say(v.T_C - v.T, "K")} below the critical temperature there are two valleys, one on each side. The system has to settle in one of them, and nothing says which.${v.T_C - v.T > 40 + 1e-9 ? " This far below, the formula is only a rough guide." : ""}`;
  },
  guesses: [
    { ask: "Cool it from 30 K above the critical temperature to 40 K below. What happens to the valley?", from: { T: 330, T_C: 300, alpha: 1.5e-4, b: 0.05 }, to: { T: 260, T_C: 300, alpha: 1.5e-4, b: 0.05 }, tell: "It splits into two. The middle becomes a hilltop, and the system moves to one side or the other, although neither is favoured." },
    { ask: "From 10 K below the critical temperature, go to 40 K below. Is there four times as much order?", from: { T: 290, T_C: 300, alpha: 1.5e-4, b: 0.05 }, to: { T: 260, T_C: 300, alpha: 1.5e-4, b: 0.05 }, tell: "No, only twice as much. The order goes with a square root, so it appears quickly just below the critical temperature and then grows ever more slowly." },
  ],
};
export const HEAT = [stretch, hole, warming, mixing, wall, warmBody, hotBody, piston, breath, mixture, byMass, byMole, hits, store, steady, evenHeat, pumpP, pumpV, pumpT, engine, uphill, cylinder, jetPush, jetShare, walkers, ladder, valley];
