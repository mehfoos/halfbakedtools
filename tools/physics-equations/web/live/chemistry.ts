// Adjustable drawings of chemistry: reaction rates, equilibrium, acids, cells, solutions, phases, heat of reaction and energy levels.
import { area, arrow, box, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { curve, type P } from "./parts.ts";

/** The constants of the records (a test compares them). */
export const K = { R: 8.314462618, F: 96485.3321233, N_A: 6.02214076e23, k_B: 1.380649e-23, h: 6.62607015e-34, hbar: 1.054571817e-34, u: 1.66053906892e-27, e: 1.602176634e-19 };
const small = (x: number, y: number, s: string, anchor = "start"): string => text(x, y, s, anchor, "pp-small pp-on");
const rect = (x: number, y: number, w: number, h: number, cls: string, more = ""): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" class="${cls}"${more}/>`;
/** The numbers 0 to k - 1 in an order that looks random, but is the same every time. */
const mixed = (k: number, seed = 0): number[] => { const h = (i: number): number => { const v = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453; return v - Math.floor(v); }; return Array.from({ length: k }, (_, i) => i).sort((a, b) => h(a) - h(b)); };
/** k places spread evenly over a rectangle, without a visible pattern. */
const spread = (k: number, x: number, y: number, w: number, h: number, from = 0): P[] => Array.from({ length: k }, (_, i) => [x + ((0.2 + (i + from) * 0.7549) % 1) * w, y + ((0.3 + (i + from) * 0.5698) % 1) * h]);
const dots = (at: P[], r: number, cls: string): string => at.map(([x, y]) => dot(x, y, r, cls)).join("");
/** k places strewn at random over a rectangle, the same every time. */
const strewn = (k: number, x: number, y: number, w: number, h: number): P[] => { const u = (i: number, q: number): number => { const v = Math.sin(i * 12.9898 + q) * 43758.5453; return v - Math.floor(v); }; return Array.from({ length: k }, (_, i) => [x + u(i, 1) * w, y + u(i, 40) * h]); };
/** An open vessel standing on y, with liquid of the depth h. */
const vessel = (x: number, y: number, w: number, h: number, top: number): string => rect(x, y - h, w, h, "pp-water") + line(x, y - h, x + w, y - h, "pp-line") + path([[x, top], [x, y], [x + w, y], [x + w, top]], "pp-ground");
const still = (s: string, unit: string, x: number): Control => ({ s, name: "always this value", unit, min: x, max: x, step: x || 1, start: x, more: true });
const STD = still("C_std", "mol/L", 1);

// ---------- a reactant that is used up, in three orders ----------
type Order = 0 | 1 | 2;
/** Concentration of A after the time t, in mol/L. Less than nothing means that A was used up before. */
export const leftOf = (o: Order, { A_0, k }: Values, t: number): number => (o === 0 ? A_0 - k * t : o === 1 ? A_0 * Math.exp(-k * t) : 1 / (k * t + 1 / A_0));
const G = { x: 184, y: 186, w: 164, h: 150 };
const START: Control = { s: "A_0", name: "concentration at the start", unit: "mol/L", min: 0.2, max: 1, step: 0.05, start: 0.8 };
const useUp = (o: { order: Order; id: string; entry: string; title: string; caption: string; k: Control; says: (v: Values) => string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 216, unit: "mol/L", moves: true, keeps: true, runs: "t", beyond: [o.entry],
  caption: `Left: each full dot is a molecule of A, and small rings have reacted. A full jar of 100 dots stands for 1 mol/L, and their number is rounded. Right: the concentration of A against time. ${o.caption} Press Play to let the time run, one second a second.`,
  controls: [{ s: "t", name: "time since the start", unit: "s", min: 0, max: 20, step: 0.1, start: 4 }, START, o.k],
  finds: { [o.entry]: (v) => { const a = leftOf(o.order, v, v.t); return a < 0 ? NaN : a; } },
  draw(v, _t, kept) {
    const now = Math.max(0, leftOf(o.order, v, v.t)), all = Math.round(100 * v.A_0), left = Math.round(100 * now), px = (t: number): number => G.x + (t / 20) * G.w, py = (a: number): number => G.y - a * G.h;
    const way = (u: Values, cls: string): string => curve(G.x, G.x + G.w, (x) => py(Math.max(0, leftOf(o.order, u, ((x - G.x) / G.w) * 20))), cls, 160);
    let s = rect(10, 36, 130, 150, "pp-water") + path([[10, 26], [10, 186], [140, 186], [140, 26]], "pp-ground");
    s += mixed(100, 3).slice(0, all).map((c, i) => { const x = 20 + 12.2 * (c % 10), y = 48 + 14 * Math.floor(c / 10); return i < left ? dot(x, y, 4.4, "pp-a pp-full") : dot(x, y, 2.6, "pp-thin"); }).join("");
    s += small(75, 206, `${left === 0 && now > 0 ? "fewer than 1" : left} of ${all} left`, "middle");
    s += arrow(G.x, G.y, G.x, 18, "pp-thin", 7) + line(G.x, G.y, 352, G.y, "pp-line") + [0, 0.5, 1].map((a) => line(G.x - 4, py(a), G.x, py(a), "pp-line") + small(G.x - 7, py(a) + 5, String(a), "end")).join("") + [0, 10, 20].map((t) => line(px(t), G.y, px(t), G.y + 5, "pp-line") + small(px(t), G.y + 20, t === 20 ? "20 s" : String(t), "middle")).join("") + small(G.x + 8, 24, "mol/L");
    return s + (kept ? way(kept, "pp-line pp-kept") + dot(px(kept.t), py(Math.max(0, leftOf(o.order, kept, kept.t))), 4, "pp-line pp-kept") : "") + way(v, "pp-a") + line(px(v.t), G.y, px(v.t), py(now), "pp-thin pp-dots") + dot(px(v.t), py(now), 5.5, "pp-b pp-full");
  },
  says: o.says, guesses: o.guesses,
});
const zero = useUp({
  order: 0, id: "steady-loss", entry: "zero-order-integrated-rate-law", title: "Used up at a steady pace", caption: "It falls along a straight line until A is gone.",
  k: { s: "k", name: "amount used up each second", unit: "mol/L/s", min: 0.02, max: 0.1, step: 0.005, start: 0.05 },
  says(v) {
    const end = v.A_0 / v.k;
    return v.t < end ? `Each second takes away ${say(v.k, "mol/L")}, however much is left. At this pace all of it is gone after ${say(end, "s")}.` : `All of it was used up after ${say(end, "s")}. The formula holds only until then: later it would give less than nothing.`;
  },
  guesses: [
    { ask: "Start with twice as much A. Does more of it react in the first 4 s?", from: { t: 4, A_0: 0.4, k: 0.05 }, to: { t: 4, A_0: 0.8, k: 0.05 }, tell: "No, 0.2 mol/L reacts in 4 s, as before. In a zero-order reaction the pace does not depend on how much there is." },
    { ask: "After 8 s half of A is left. How much is left after 16 s?", from: { t: 8, A_0: 0.8, k: 0.05 }, to: { t: 16, A_0: 0.8, k: 0.05 }, tell: "Nothing. The second half goes at the same steady pace as the first, so it takes the same 8 s." },
  ],
});
const first = useUp({
  order: 1, id: "equal-shares", entry: "first-order-integrated-rate-law", title: "The same share every second", caption: "It falls more slowly the less A is left.",
  k: { s: "k", name: "rate constant", unit: "1/s", min: 0.02, max: 0.5, step: 0.01, start: 0.1 },
  says: (v) => `In each second, ${say((1 - Math.exp(-v.k)) * 100, "", 3)}% of what is still there reacts. Half of it goes in every ${say(Math.LN2 / v.k, "s")}, however much there is.`,
  guesses: [
    { ask: "Start with twice as much A. Is a larger share of it left after 7 s?", from: { t: 7, A_0: 0.4, k: 0.1 }, to: { t: 7, A_0: 0.8, k: 0.1 }, tell: "No, the share is the same both times, about 50%. Twice as much A reacts twice as fast, so it keeps up with itself." },
    { ask: "After 7 s about half of A is left. How much is left after 14 s?", from: { t: 7, A_0: 0.8, k: 0.1 }, to: { t: 14, A_0: 0.8, k: 0.1 }, tell: "About a quarter, not nothing. The second 7 s take away about half of what was left, which is less than the first half." },
    { ask: "Double the rate constant and stop the clock at half the time. Is more A left?", from: { t: 10, A_0: 0.8, k: 0.1 }, to: { t: 5, A_0: 0.8, k: 0.2 }, tell: "Exactly as much, 0.29 mol/L. Only the product of rate constant and time counts." },
  ],
});
const second = useUp({
  order: 2, id: "slow-tail", entry: "second-order-integrated-rate-law", title: "The last molecules last longest", caption: "It falls fast at first and then has a long tail.",
  k: { s: "k", name: "rate constant", unit: "L/mol/s", min: 0.05, max: 1, step: 0.01, start: 0.25 },
  says(v) {
    const part = leftOf(2, v, v.t) / v.A_0;
    if (v.t < 1e-6) return "The reaction starts now, and this is when it is fastest.";
    return part > 0.9 ? `${say((1 - part) * 100, "", 2)}% of A is gone, and the reaction is ${say((1 - part * part) * 100, "", 2)}% slower than at the start, because the rate goes with the square of the concentration.` : `With ${say(part * 100, "", 3)}% of A left, the reaction runs at only ${say(part * part * 100, "", 3)}% of its first speed, because the rate goes with the square of the concentration.`;
  },
  guesses: [
    { ask: "Start with twice as much A. Is twice as much left after 10 s?", from: { t: 10, A_0: 0.4, k: 0.25 }, to: { t: 10, A_0: 0.8, k: 0.25 }, tell: "No, only a third more: 0.27 instead of 0.20 mol/L. Twice as much A reacts four times as fast at first, so most of the lead is soon lost." },
    { ask: "After 5 s half of A is left. How much is left after 10 s?", from: { t: 5, A_0: 0.8, k: 0.25 }, to: { t: 10, A_0: 0.8, k: 0.25 }, tell: "A third, not a quarter. With half of A left, the reaction runs at only a quarter of its first speed." },
  ],
});

// ---------- one half-life after the other ----------
/** The first half-life in seconds. */
export const halfLife = (o: 0 | 2, { A_0, k }: Values): number => (o === 0 ? A_0 / (2 * k) : 1 / (k * A_0));
const halving = (o: { order: 0 | 2; id: string; entry: string; title: string; k: Control; start?: Control; rule: string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 232, unit: "s", moves: false, keeps: true, beyond: [o.entry],
  caption: "The curve is the concentration of the reactant A. In band 1 it falls to a half, in band 2 to a quarter, and in band 3 to an eighth of the start. The width of a band is its half-life. The formula gives the first one; for the next, what is left counts as the new start.",
  controls: [o.start ?? START, o.k],
  finds: { [o.entry]: (v) => halfLife(o.order, v) },
  draw(v, _t, kept) {
    const x0 = 42, y0 = 168, w = 306, h = 138, px = (t: number): number => x0 + (t / 50) * w, py = (a: number): number => y0 - a * h, T = halfLife(o.order, v), grow = o.order ? 2 : 0.5, C = (u: Values, t: number): number => Math.max(0, leftOf(o.order, u, t));
    let s = "", from = 0;
    for (const i of [0, 1, 2]) {
      const len = T * grow ** i, to = Math.min(50, from + len), cls = i % 2 ? "pp-area-b" : "pp-area";
      if (from < 50) s += area([[px(from), y0], ...range(from, to, 40).map((t): P => [px(t), py(C(v, t))]), [px(to), y0]], cls) + (px(to) - px(from) > 13 ? small((px(from) + px(to)) / 2 + 2, py(C(v, (from + to) / 2)) - 7, String(i + 1)) : "") + (from + len <= 50 ? line(px(to), y0 + 5, px(to), py(C(v, to)), "pp-b") : "");
      s += small(8 + i * 118, 226, `${i + 1}: ${say(len, "s")}`);
      from += len;
    }
    s += arrow(x0, y0, x0, 14, "pp-thin", 7) + line(x0, y0, 352, y0, "pp-line") + [0, 0.5, 1].map((a) => line(x0 - 4, py(a), x0, py(a), "pp-line") + small(x0 - 7, py(a) + 5, String(a), "end")).join("") + [0, 25, 50].map((t) => line(px(t), y0, px(t), y0 + 6, "pp-line") + small(Math.min(px(t), 340), y0 + 21, t === 50 ? "50 s" : String(t), "middle")).join("") + small(x0 + 8, 20, "mol/L");
    const way = (u: Values, cls: string): string => curve(x0, x0 + w, (x) => py(C(u, ((x - x0) / w) * 50)), cls, 200);
    return s + (kept ? way(kept, "pp-line pp-kept") : "") + way(v, "pp-a") + small(8, 207, "how long each half-life takes:");
  },
  says(v) {
    const T = halfLife(o.order, v);
    return `${o.rule}${o.order === 0 ? ` All of A is gone after ${say(2 * T, "s")}, twice the first half-life.` : 7 * T > 50 ? " The bands run on beyond the edge of the drawing." : ""}`;
  },
  guesses: o.guesses,
});
const zeroHalf = halving({
  order: 0, id: "half-zero", entry: "zero-order-half-life", title: "Is the next half faster?", rule: "Each half-life is half as long as the one before, because the pace stays the same and there is half as much left.",
  start: { ...START, min: 0.4 }, k: { s: "k", name: "amount used up each second", unit: "mol/L/s", min: 0.02, max: 0.06, step: 0.005, start: 0.03 },
  guesses: [
    { ask: "Start with twice as much A. Does its first half take longer to go?", from: { A_0: 0.4, k: 0.02 }, to: { A_0: 0.8, k: 0.02 }, tell: "Yes, twice as long: 20 s instead of 10 s. The same amount goes each second, and half of the start is now twice as much." },
    { ask: "Double both the start and the pace. What happens to the half-life?", from: { A_0: 0.4, k: 0.02 }, to: { A_0: 0.8, k: 0.04 }, tell: "Nothing, it stays 10 s. Twice as much has to go, and it goes twice as fast." },
  ],
});
const secondHalf = halving({
  order: 2, id: "half-second", entry: "second-order-half-life", title: "Does a full jar halve sooner?", rule: "Each half-life is twice as long as the one before, because only half as much A has to react, but at a quarter of the speed.",
  k: { s: "k", name: "rate constant", unit: "L/mol/s", min: 0.1, max: 1, step: 0.01, start: 0.25 },
  guesses: [
    { ask: "Start with twice as much A. Does its first half take longer to go?", from: { A_0: 0.4, k: 0.25 }, to: { A_0: 0.8, k: 0.25 }, tell: "No, it goes in half the time: 5 s instead of 10 s. Twice as much has to react, but it reacts four times as fast." },
    { ask: "Start with half as much A, and double the rate constant. Is the half-life the same?", from: { A_0: 0.8, k: 0.25 }, to: { A_0: 0.4, k: 0.5 }, tell: "Yes, 5 s both times. Only the product of the two counts." },
  ],
});

// ---------- who can meet whom ----------
/** Rate in mol/L/s. */
export const meets = ({ k, C_A, C_B }: Values): number => k * C_A * C_B;
const pairs: Live = {
  id: "meet", entries: ["bimolecular-rate-law"], title: "Who can meet whom?", w: 360, h: 226, unit: "mol/L/s", moves: false, keeps: true, beyond: ["bimolecular-rate-law"],
  caption: "Left: the jar, with 10 dots for each mol/L, rounded to whole molecules. Right: one square for each pair of an A (navy) and a B (ring) that could meet. The brown squares stand for the pairs that react in the same short time, so their number, rounded, shows the rate. The reaction takes place in one step.",
  controls: [
    { s: "C_A", name: "concentration of A", unit: "mol/L", min: 0.2, max: 1, step: 0.1, start: 0.6 },
    { s: "C_B", name: "concentration of B", unit: "mol/L", min: 0.2, max: 1, step: 0.1, start: 0.5 },
    { s: "k", name: "rate constant", unit: "L/mol/s", min: 0.3, max: 1, step: 0.05, start: 0.5 },
  ],
  finds: { "bimolecular-rate-law": meets },
  draw(v, _t, kept) {
    const a = Math.round(10 * v.C_A), b = Math.round(10 * v.C_B), x0 = 186, y0 = 36, u = 16.4, places = mixed(20, 8).map((c): P => [30 + 30 * (c % 4) + (c % 8 > 3 ? 6 : 0), 58 + 31 * Math.floor(c / 4)]), hit = new Set(mixed(a * b, 2).slice(0, Math.round((a * b * v.k) / 2)));
    let s = rect(12, 36, 134, 164, "pp-water") + path([[12, 26], [12, 200], [146, 200], [146, 26]], "pp-ground") + dots(places.slice(0, a), 5.5, "pp-a pp-full") + dots(places.slice(10, 10 + b), 6.5, "pp-wheel");
    for (let i = 0; i < a; i++) s += dot(x0 + (i + 0.5) * u, y0 - 11, 5, "pp-a pp-full");
    for (let j = 0; j < b; j++) s += dot(x0 - 11, y0 + (j + 0.5) * u, 5.5, "pp-wheel");
    for (let i = 0; i < a * b; i++) s += rect(x0 + (i % a) * u + 1, y0 + Math.floor(i / a) * u + 1, u - 2, u - 2, hit.has(i) ? "pp-b pp-full" : "pp-area");
    if (kept) s += rect(x0, y0, Math.round(10 * kept.C_A) * u, Math.round(10 * kept.C_B) * u, "pp-line pp-kept");
    return s + small(79, 219, `${a} A and ${b} B`, "middle") + small(268, 219, `${a * b} pairs, ${hit.size} brown`, "middle");
  },
  says: (v) => `If you double either concentration, there are twice as many pairs and the rate doubles. If you squeezed both into half the volume, each litre would react 4 times as fast, with ${say(4 * meets(v), "mol/L/s")}, and the whole jar twice as fast.`,
  guesses: [
    { ask: "Double both concentrations. How many times as fast is the reaction?", from: { C_A: 0.4, C_B: 0.4, k: 0.5 }, to: { C_A: 0.8, C_B: 0.8, k: 0.5 }, tell: "Four times as fast. Each A finds twice as many partners, and there are twice as many A." },
    { ask: "Keep 10 molecules in the jar, but take 5 of each instead of 8 and 2. Is it faster?", from: { C_A: 0.8, C_B: 0.2, k: 0.5 }, to: { C_A: 0.5, C_B: 0.5, k: 0.5 }, tell: "Yes, by more than half: 25 pairs instead of 16. For the same number of molecules, equal parts can meet in the most ways." },
  ],
};

// ---------- over the hill ----------
/** Share of the collisions with at least the energy E_a (kJ/mol) at the temperature T. */
export const enough = ({ E_a, T }: Values): number => Math.exp((-E_a * 1000) / (K.R * T));
/** How many times as fast the reaction is at T_2 as at T_1. */
export const quicker = ({ E_a, T_1, T_2 }: Values): number => enough({ E_a, T: T_2 }) / enough({ E_a, T: T_1 });
const hump = (x: number, w: number, y: number, h: number, cls: string): string => path([[x - 14, y], ...range(0, 1, 40).map((q): P => [x + q * w, q < 0.5 ? y - h * Math.sin(Math.PI * q) ** 2 : y + 9 - (h + 9) * Math.sin(Math.PI * q) ** 2]), [x + w + 14, y + 9]], cls);
const overHill: Live = {
  id: "over-hill", entries: ["arrhenius-equation"], title: "Lower the hill", w: 360, h: 220, unit: "1/s", moves: false, keeps: true,
  caption: "Left: the hill of energy between the starting substances and the products, whose level is only sketched. Right: 200 collisions, each dot at the height of its energy, in a simple model. Those above the dashed line can get over (brown). Tries are collisions turned the right way, here kept few. Their number and the height of the hill are taken not to change with the temperature. A real hill can be far higher, such as 110 kJ/mol for dinitrogen pentoxide falling apart: not one dot in 200 would get over.",
  controls: [
    { s: "T", name: "temperature", unit: "K", min: 250, max: 600, step: 5, start: 400 },
    { s: "E_a", name: "height of the hill (activation energy)", unit: "kJ/mol", min: 4, max: 20, step: 0.5, start: 10 },
    { s: "A", name: "tries each second", unit: "1/s", min: 20, max: 200, step: 5, start: 100 },
  ],
  finds: { "arrhenius-equation": (v) => v.A * enough(v) },
  draw(v, _t, kept) {
    const y0 = 188, per = 5.2, top = y0 - v.E_a * per, x0 = 186, order = mixed(200, 5), over = 200 * enough(v);
    let s = hump(24, 112, y0, v.E_a * per, "pp-a") + line(8, top, 352, top, "pp-line pp-dash") + arrow(80, y0 - 2, 80, top + 2, "pp-c", 8) + small(80, top - 7, say(v.E_a, "kJ/mol"), "middle");
    if (kept) s += line(8, y0 - kept.E_a * per, 352, y0 - kept.E_a * per, "pp-line pp-kept");
    s += order.map((c, i) => { const E = -K.R * v.T * Math.log((i + 0.5) / 200) / 1000; return dot(x0 + 6 + c * 0.79, y0 - E * per, 2.6, E > v.E_a ? "pp-b pp-full" : "pp-a pp-full"); }).join("");
    s += line(x0, y0, 352, y0, "pp-line") + line(x0, y0, x0, 14, "pp-line") + [0, 10, 20, 30].map((E) => line(x0 - 4, y0 - E * per, x0, y0 - E * per, "pp-line") + small(x0 - 7, y0 - E * per + 5, String(E), "end")).join("");
    return s + small(80, 213, "the hill", "middle") + small(270, 213, `${Math.round(over)} of 200 above the line`, "middle") + small(x0 + 6, 20, "energy in kJ/mol") + small(8, 20, `${say(v.A, "", 3)} tries each second`) + small(8, 38, `${say(v.A * enough(v), "", 2)} get over the hill`);
  },
  says: (v) => `${say(enough(v) * 100, "", 2)}% of the collisions have enough energy. The share depends only on how high the hill is compared with RT, which is ${say((K.R * v.T) / 1000, "kJ/mol")} here.`,
  guesses: [
    { ask: "Double the temperature in kelvins, from 300 to 600. Does the reaction go twice as fast?", from: { T: 300, E_a: 10, A: 100 }, to: { T: 600, E_a: 10, A: 100 }, tell: "No, more than seven times as fast. The share of collisions with enough energy goes from 1.8% to 13%." },
    { ask: "Keep it at 300 K, and make the hill half as high. Is that better than twice the temperature?", from: { T: 300, E_a: 10, A: 100 }, to: { T: 300, E_a: 5, A: 100 }, tell: "It does exactly the same. Only the hill divided by the temperature counts, and that is halved either way." },
    { ask: "Double the number of tries each second. Is that as good?", from: { T: 300, E_a: 10, A: 50 }, to: { T: 300, E_a: 10, A: 100 }, tell: "No, it only doubles the rate constant. The share of tries that succeed stays the same." },
  ],
};
const T_NEAR = (s: string, name: string, start: number): Control => ({ s, name, unit: "K", min: 290, max: 310, step: 1, start });
const tenDegrees: Live = {
  id: "ten-degrees", entries: ["arrhenius-two-temperatures"], title: "Ten degrees warmer", w: 360, h: 232, unit: "L/mol/s", moves: false, keeps: true, beyond: ["arrhenius-two-temperatures"],
  caption: "Left: the hill of energy that a collision has to get over, and beside it the energy RT, which tells how much energy the heat gives to the collisions, both on one scale. The level of the products is only sketched. Right: how many molecules of the same mixture react in the same short time at the two temperatures: 10 at the first one, and a rounded number at the second. The hill and the number of tries are taken to be the same at both.",
  controls: [
    T_NEAR("T_2", "second temperature", 310), T_NEAR("T_1", "first temperature", 300),
    { s: "E_a", name: "height of the hill (activation energy)", unit: "kJ/mol", min: 30, max: 110, step: 1, start: 50 },
    { s: "k_1", name: "rate constant at the first temperature", unit: "L/mol/s", min: 0.5, max: 2, step: 0.1, start: 1, more: true },
  ],
  finds: { "arrhenius-two-temperatures": (v) => v.k_1 * quicker(v) },
  draw(v, _t, kept) {
    const y0 = 176, per = 1.35, h = v.E_a * per, rt = (K.R * v.T_1 * per) / 1000, more = Math.round(10 * quicker(v));
    let s = hump(26, 92, y0, h, "pp-a") + arrow(72, y0, 72, y0 - h + 2, "pp-c", 8) + small(72, y0 - h - 8, say(v.E_a, "kJ/mol"), "middle") + rect(134, y0 - rt, 14, rt, "pp-b pp-full") + small(141, y0 - rt - 8, "RT", "middle");
    if (kept) s += hump(26, 92, y0, kept.E_a * per, "pp-line pp-kept");
    const crowd = (x: number, k: number, cls: string): string => Array.from({ length: k }, (_, i) => dot(x + Math.floor(i / 15) * 10.6, y0 - 4 - (i % 15) * 10.4, 4, cls)).join("");
    s += crowd(179, 10, "pp-a pp-full") + crowd(214, more, "pp-b pp-full");
    if (kept) { const q = Math.round(10 * quicker(kept)), full = Math.floor(q / 15), X = (c: number): number => 208.7 + c * 10.6, Y = (k: number): number => y0 + 1.2 - k * 10.4; s += path([[X(0), Y(0)], ...(full ? [[X(0), Y(15)], [X(full), Y(15)]] as P[] : []), ...(q % 15 ? [[X(full), Y(q % 15)], [X(full + 1), Y(q % 15)], [X(full + 1), Y(0)]] as P[] : [[X(full), Y(0)]] as P[])], "pp-line pp-kept"); }
    s += line(8, y0 + 12, 154, y0 + 12, "pp-thin") + line(164, y0 + 3, 194, y0 + 3, "pp-line") + line(207, y0 + 3, 352, y0 + 3, "pp-line");
    return s + small(80, 206, "energy, to scale", "middle") + small(179, 196, "10", "middle") + small(280, 196, String(more), "middle") + small(179, 214, say(v.T_1, "K"), "middle") + small(280, 214, say(v.T_2, "K"), "middle");
  },
  says(v) {
    const r = quicker(v), d = Math.abs(v.T_2 / v.T_1 - 1) * 100;
    if (Math.abs(v.T_2 - v.T_1) < 1e-6) return "At equal temperatures the reaction is equally fast, whatever the height of the hill.";
    if (Math.abs(r - 1) < 0.005) return "The two temperatures are so close that the reaction runs almost equally fast.";
    return `The second temperature is ${say(d, "", 2)}% ${r > 1 ? "higher" : "lower"} in kelvins, and the reaction runs ${say(r, "", 3)} times as fast. The hill is ${say((v.E_a * 1000) / (K.R * v.T_1), "", 2)} times as high as RT.`;
  },
  guesses: [
    { ask: "Warm it from 300 to 310 K, with a hill of 50 kJ/mol. How much faster is it: 3%, 30% or 90%?", from: { T_2: 300, T_1: 300, E_a: 50, k_1: 1 }, to: { T_2: 310, T_1: 300, E_a: 50, k_1: 1 }, tell: "About 90%, so nearly twice as fast, although the temperature is only 3% higher. Very few collisions get over the hill, and that small share grows quickly." },
    { ask: "Make the hill twice as high. Does the warming matter less?", from: { T_2: 310, T_1: 300, E_a: 50, k_1: 1 }, to: { T_2: 310, T_1: 300, E_a: 100, k_1: 1 }, tell: "No, more: now 3.6 times as fast instead of 1.9 times. The higher the hill, the more the reaction gains from being warmed." },
    { ask: "Cool it by 10 K instead. How much slower does it get?", from: { T_2: 300, T_1: 300, E_a: 50, k_1: 1 }, to: { T_2: 290, T_1: 300, E_a: 50, k_1: 1 }, tell: "It runs at half the speed. Ten kelvins down divide the speed by about as much as ten kelvins up multiply it." },
  ],
};

// ---------- a reaction that goes both ways ----------
/** A of 100 molecules, as a share of the start, with the rate constants f forwards and b backwards, after the time t. */
export const stays = (f: number, b: number, t = Infinity): number => (b + (t === Infinity ? 0 : f * Math.exp(-(f + b) * t))) / (f + b);
/** Two boxes with a of the 100 molecules in the first, and the two flows between them; `at` moves the dots along. */
function twoWays(a: number, f: number, b: number, scale: number, at?: number): string {
  const A = Math.round(a), y0 = 26, go = f * a * scale, back = b * (100 - a) * scale;
  const fill = (x: number, k: number, isA: boolean): string => rect(x, y0, 110, 114, "pp-frame") + mixed(100, isA ? 4 : 9).slice(0, k).map((c) => dot(x + 10 + 10 * (c % 10), y0 + 12 + 10 * Math.floor(c / 10), isA ? 3.9 : 3.4, isA ? "pp-a pp-full" : "pp-b")).join("");
  let s = fill(8, A, true) + fill(242, 100 - A, false) + small(63, 157, `${A} A`, "middle") + small(297, 157, `${100 - A} B`, "middle");
  s += (go > 3 ? arrow(124, 60, 124 + go, 60, "pp-a pp-thick", Math.min(10, go * 0.6)) : line(124, 60, 124 + go, 60, "pp-a pp-thick")) + (back > 3 ? arrow(236, 112, 236 - back, 112, "pp-b pp-thick", Math.min(10, back * 0.6)) : line(236, 112, 236 - back, 112, "pp-b pp-thick"));
  if (at !== undefined) for (const [flow, y, way] of [[go, 74, 1], [back, 98, -1]]) { const gap = 1800 / flow; for (let x = (at * 45) % gap; x < 106; x += gap) s += dot(way > 0 ? 127 + x : 233 - x, y, x < 53 === way > 0 ? 3.9 : 3.4, x < 53 === way > 0 ? "pp-a pp-full" : "pp-b"); }
  const each = (x: number): string => `${say(x, "", 3)} each second`;
  return s + small(180, 34, "A turns into B", "middle") + small(180, 49, each(f * a), "middle") + small(180, 131, "B turns back", "middle") + small(180, 146, each(b * (100 - a)), "middle");
}
const RATE = (s: string, name: string, start: number): Control => ({ s, name, unit: "1/s", min: 0.05, max: 0.5, step: 0.01, start });
const busy: Live = {
  id: "busy-balance", entries: ["equilibrium-constant-rate-constants"], title: "A balance that never rests", w: 360, h: 204, moves: true, keeps: true, still: 1,
  caption: "100 molecules that can be A (navy dots) or B (brown rings), at equilibrium. They share one space, but are drawn apart. The arrows show how many change each second in each direction. Press Play to see one in ten of them on its way. The bar shows the shares of A and B, and the equilibrium constant is the number of B for each A. Each direction takes one single step.",
  controls: [RATE("k_f", "rate constant forwards", 0.3), RATE("k_r", "rate constant backwards", 0.1)],
  finds: { "equilibrium-constant-rate-constants": (v) => { const a = stays(v.k_f, v.k_r); return (1 - a) / a; } },
  draw(v, t, kept) {
    const a = 100 * stays(v.k_f, v.k_r), x = (q: number): number => 8 + 3.44 * q;
    return twoWays(a, v.k_f, v.k_r, 4, t) + rect(8, 174, 344 * (a / 100), 14, "pp-a pp-full") + rect(x(a), 174, 344 * (1 - a / 100), 14, "pp-area-b") + rect(8, 174, 344, 14, "pp-frame") + small(12, 170, "A") + small(348, 170, "B", "end") + (kept ? line(x(100 * stays(kept.k_f, kept.k_r)), 168, x(100 * stays(kept.k_f, kept.k_r)), 198, "pp-line pp-kept") : "");
  },
  says(v) {
    const a = stays(v.k_f, v.k_r), flow = say(100 * a * v.k_f, "", 3);
    return `In each second ${flow} of the 100 molecules turn from A into B, and just as many turn back. ${Math.abs(v.k_f - v.k_r) < 1e-9 ? "The two rate constants are equal, so there is as much A as B." : `${v.k_f > v.k_r ? "B turns back less readily, so more B has to be there" : "A turns less readily, so more A has to be there"} for the two flows to be equal.`}`;
  },
  guesses: [
    { ask: "Make the forward rate constant four times as large. Does all of A turn into B?", from: { k_f: 0.1, k_r: 0.1 }, to: { k_f: 0.4, k_r: 0.1 }, tell: "No, 20 of the 100 molecules are A at any moment. When there is four times as much B as A, just as many turn back as forwards, and the two amounts no longer change." },
    { ask: "Double both rate constants. Does the balance shift?", from: { k_f: 0.2, k_r: 0.1 }, to: { k_f: 0.4, k_r: 0.2 }, tell: "No, there is still twice as much B as A. Only the traffic both ways is twice as heavy." },
  ],
};
const opposed: Live = {
  id: "both-ways", entries: ["opposed-reactions"], title: "Two reactions against each other", w: 360, h: 240, unit: "mol/L", moves: true, keeps: true, runs: "t",
  caption: "At the start all is A (navy dots); 100 dots, rounded, stand for all the molecules. The arrows show how many change each second in each direction. Below: the share that is still A, against time; the dashed line is where it ends. Press Play to let the time run, one second a second. Both reactions are of first order.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 20, step: 0.1, start: 2 }, RATE("k_1", "rate constant forwards", 0.3), RATE("k_r", "rate constant backwards", 0.1),
    { s: "A_0", name: "concentration of A at the start", unit: "mol/L", min: 0.2, max: 1, step: 0.05, start: 1, more: true },
  ],
  finds: { "opposed-reactions": (v) => v.A_0 * stays(v.k_1, v.k_r, v.t) },
  draw(v, _t, kept) {
    const a = 100 * stays(v.k_1, v.k_r, v.t), x0 = 40, y0 = 222, h = 46, px = (t: number): number => x0 + t * 14.8, py = (q: number): number => y0 - q * h, way = (u: Values, cls: string): string => curve(x0, px(20), (x) => py(stays(u.k_1, u.k_r, (x - x0) / 14.8)), cls);
    let s = twoWays(a, v.k_1, v.k_r, 2) + line(x0, y0, 346, y0, "pp-line") + line(x0, y0, x0, py(1) - 4, "pp-line") + small(x0 - 9, py(1) + 5, "all", "end") + small(x0 - 5, y0 + 2, "0", "end") + [10, 20].map((t) => line(px(t), y0, px(t), y0 + 4, "pp-line") + small(px(t), y0 + 16, `${t} s`, "middle")).join("");
    if (kept) s += way(kept, "pp-line pp-kept");
    return s + line(x0, py(stays(v.k_1, v.k_r)), px(20), py(stays(v.k_1, v.k_r)), "pp-c pp-dash") + way(v, "pp-a") + dot(px(v.t), py(a / 100), 5, "pp-b pp-full");
  },
  says(v) {
    const done = 1 - Math.exp(-(v.k_1 + v.k_r) * v.t), end = stays(v.k_1, v.k_r);
    return `${v.t < 1e-6 ? "All is still A, so nothing can turn back yet." : done > 0.999 ? "The two flows are now as good as equal, so the amounts hardly change. Both reactions go on." : `The mixture has gone ${say(done * 100, "", 3)}% of the way to equilibrium.`} In the end ${say(end * 100, "", 3)}% is A.`;
  },
  guesses: [
    { ask: "Wait until the amounts stop changing. Have the reactions stopped as well?", from: { t: 1, k_1: 0.3, k_r: 0.1, A_0: 1 }, to: { t: 20, k_1: 0.3, k_r: 0.1, A_0: 1 }, tell: "No. In each second about 7.5 of the 100 molecules turn from A into B, and almost exactly as many turn back." },
    { ask: "Make the way back faster. Is the balance reached later?", from: { t: 4, k_1: 0.3, k_r: 0.1, A_0: 1 }, to: { t: 4, k_1: 0.3, k_r: 0.3, A_0: 1 }, tell: "No, sooner. After 4 s it is 91% of the way there instead of 80%, because the two rate constants add up in the exponent. But the balance itself has moved: half is A in the end instead of a quarter." },
  ],
};

// ---------- a salt that is hard to dissolve ----------
/** Concentration of the ion M in µmol/L beside C_X µmol/L of the ion X. */
export const canStay = ({ K_sp, C_X }: Values): number => (K_sp * 1e12) / C_X;
const salt: Live = {
  id: "common-ion", entries: ["solubility-product"], title: "Push one ion out with the other", w: 360, h: 236, unit: "umol/L", moves: false, keeps: true, beyond: ["solubility-product"],
  caption: "Water above some solid salt that has one ion M for each ion X. Each dot stands for 10 µmol in a litre, rounded, with at least one dot: brown for M, rings for X. Right: any point on the curve is a saturated solution, and the shaded rectangle under it has the same area at every point: the solubility product. The green dot is pure water, with as many M as X.",
  controls: [
    { s: "C_X", name: "concentration of the ion X", unit: "umol/L", min: 20, max: 400, step: 5, start: 160 },
    { s: "K_sp", name: "solubility product of the salt", unit: "", min: 1e-9, max: 1e-8, step: 1e-10, start: 6.4e-9, marks: [["K_sp of copper(I) bromide", 6.3e-9]] },
    still("p", "", 1), still("q", "", 1), STD,
  ],
  finds: { "solubility-product": canStay },
  draw(v, _t, kept) {
    const M = canStay(v), x0 = 200, y0 = 196, per = 0.35, px = (c: number): number => x0 + c * per, py = (c: number): number => y0 - c * per, s0 = Math.sqrt(v.K_sp) * 1e6, a = Math.max(1, Math.round(M / 10)), b = Math.round(v.C_X / 10), place = mixed(100, 6).map((c): P => [21 + 13.2 * (c % 10), 42 + 13 * Math.floor(c / 10)]);
    const way = (u: Values, cls: string): string => path(range(Math.max(19, (u.K_sp * 1e12) / 510), 420, 100).map((c): P => [px(c), py((u.K_sp * 1e12) / c)]), cls);
    let s = rect(12, 32, 136, 168, "pp-water") + rect(24, 188, 112, 11, "pp-block") + path([[12, 20], [12, 200], [148, 200], [148, 20]], "pp-ground") + dots(place.slice(0, b), 4.6, "pp-wheel") + dots(place.slice(-a), 4.4, "pp-b pp-full");
    s += rect(x0, py(M), v.C_X * per, M * per, "pp-area") + arrow(x0, y0, x0, 12, "pp-thin", 7) + line(x0, y0, 352, y0, "pp-line") + [0, 200, 400].map((c) => line(px(c), y0, px(c), y0 + 5, "pp-line") + small(px(c), y0 + 19, String(c), "middle") + (c ? line(x0 - 4, py(c), x0, py(c), "pp-line") + small(x0 - 7, py(c) + 5, String(c), "end") : "")).join("");
    if (kept) s += way(kept, "pp-line pp-kept") + dot(px(kept.C_X), py(canStay(kept)), 5, "pp-line pp-kept");
    s += way(v, "pp-a") + dot(px(s0), py(s0), 4, "pp-c pp-full") + dot(px(v.C_X), py(M), 5.5, "pp-b pp-full");
    return s + small(x0 + 26, 20, "M in µmol/L") + small(276, 229, "X in µmol/L", "middle") + small(80, 218, `${a} of M, ${b} of X`, "middle");
  },
  says(v) {
    const s0 = Math.sqrt(v.K_sp) * 1e6, M = canStay(v);
    if (Math.abs(M / v.C_X - 1) < 0.001) return "There is as much M as X, as when the salt dissolves in pure water.";
    if (Math.abs(M / v.C_X - 1) < 0.02) return "There is nearly as much M as X, almost as when the salt dissolves in pure water.";
    return `In pure water there would be ${say(s0, "µmol/L")} of each. ${M < s0 ? `Here more X is in the water, so only ${say((M / s0) * 100, "", 3)}% as much M can stay dissolved. The rest falls out as solid salt.` : `Here there is less X, so ${say(M / s0, "", 3)} times as much M can be dissolved.`}`;
  },
  guesses: [
    { ask: "Add another salt that brings four times as much X. What happens to M?", from: { C_X: 80, K_sp: 6.4e-9, p: 1, q: 1, C_std: 1 }, to: { C_X: 320, K_sp: 6.4e-9, p: 1, q: 1, C_std: 1 }, tell: "Only a quarter of it stays dissolved: 20 instead of 80 µmol/L. The product of the two is fixed, so more X means less M." },
    { ask: "Take away most of the X, down to a quarter. Does M fall as well?", from: { C_X: 80, K_sp: 6.4e-9, p: 1, q: 1, C_std: 1 }, to: { C_X: 20, K_sp: 6.4e-9, p: 1, q: 1, C_std: 1 }, tell: "No, it rises to four times as much, as long as there is solid salt left to dissolve." },
  ],
};

// ---------- acids ----------
/** Hydronium ions in a cube of solution, 120 nm wide. */
export const inCube = ({ pH }: Values): number => 10 ** -pH * 1000 * K.N_A * 120e-9 ** 3;
const phCube: Live = {
  id: "ph-cube", entries: ["ph-definition"], title: "One step down, ten times as many", w: 360, h: 224, unit: "mol/L", moves: false, keeps: true,
  caption: "Left: the hydronium ions in a tiny cube of the solution, 120 nm wide (a millionth of a millimetre is 1 nm). Each dot is one ion, and the number is the average, rounded. The countless water molecules between them are left out. Right: the pH, upside down, so that more acid is higher up.",
  controls: [{ s: "pH", name: "pH of the solution", unit: "", min: 2.9, max: 7, step: 0.01, start: 4, marks: [["Stomach acid", 2.92], ["Neutral water at 25 °C", 7]] }, STD],
  finds: { "ph-definition": (v) => inCube(v) / (1000 * K.N_A * 120e-9 ** 3) },
  draw(v, _t, kept) {
    const N = inCube(v), y = (p: number): number => 20 + (p - 2.9) * 42, x = 244, count = (q: Values): string => say(inCube(q), "", inCube(q) < 10 ? 2 : 3);
    let s = rect(12, 12, 184, 184, "pp-water") + rect(12, 12, 184, 184, "pp-frame") + dots(strewn(Math.round(N), 16, 16, 176, 176), 1.2, "pp-b pp-full") + small(104, 214, `${count(v)} in the cube`, "middle");
    s += line(x, y(2.9), x, y(7), "pp-line") + [3, 4, 5, 6, 7].map((p) => line(x - 5, y(p), x, y(p), "pp-line") + small(x - 12, y(p) + 5, String(p), "end")).join("") + small(x, 214, "pH", "middle");
    if (kept) s += line(x - 8, y(kept.pH), x + 30, y(kept.pH), "pp-line pp-kept") + (Math.abs(kept.pH - v.pH) > 0.5 ? small(x + 34, y(kept.pH) + 5, `before: ${count(kept)}`) : "");
    return s + line(x, y(v.pH), x + 24, y(v.pH), "pp-b") + dot(x, y(v.pH), 6, "pp-b pp-full") + small(x + 34, y(v.pH) + 5, `now: ${count(v)}`);
  },
  says(v) {
    const N = inCube(v), r = 10 ** (7 - v.pH);
    return r > 1.005 ? `There are ${say(r, "", 3)} times as many hydronium ions as in neutral water at 25 °C. One pH unit lower would mean ${say(10 * N, "", 3)} in the cube.` : `This is ${r > 1 + 1e-6 ? "almost " : ""}neutral water at 25 °C. It is not free of hydronium ions: about one such cube in ten holds one.`;
  },
  guesses: [
    { ask: "Go from pH 5 to pH 4. Is that a small change?", from: { pH: 5, C_std: 1 }, to: { pH: 4, C_std: 1 }, tell: "No, there are now ten times as many hydronium ions. The pH counts the zeros, not the ions." },
    { ask: "Go from pH 3 to pH 6. Is there half as much acid in the water?", from: { pH: 3, C_std: 1 }, to: { pH: 6, C_std: 1 }, tell: "Far less: a thousandth of the hydronium ions. Three steps of ten are 10 × 10 × 10." },
  ],
};
/** Share of a weak acid that has given away its hydrogen ion. */
export const splitShare = ({ K_a, C_0 }: Values): number => Math.sqrt(K_a / C_0);
const weak: Live = {
  id: "weak-acid", entries: ["weak-acid-hydronium"], title: "Give the acid more room", w: 360, h: 226, unit: "mol/L", moves: false, keeps: true,
  caption: "The box always holds 400 molecules of the acid, and its area shows how much water they have. Small blue dots are whole molecules. Large brown dots have given away their hydrogen ion, each making one hydronium ion. The bar shows how many hydronium ions there are in each litre. The formula is good as long as less than 5% have split, which holds for all these sliders.",
  controls: [
    { s: "C_0", name: "concentration of the acid", unit: "mol/L", min: 0.1, max: 1, step: 0.01, start: 0.4 },
    { s: "K_a", name: "ionization constant of the acid", unit: "", min: 1e-5, max: 2e-4, step: 1e-6, start: 1e-4, marks: [["K_a of acetic acid, the acid in vinegar", 1.8e-5]] }, STD,
  ],
  finds: { "weak-acid-hydronium": (v) => splitShare(v) * v.C_0 },
  draw(v, _t, kept) {
    const side = (u: Values): number => 60 / Math.sqrt(u.C_0), a = side(v), x0 = 10, y0 = 206, d = a / 20, share = splitShare(v), split = new Set(mixed(400, 2260).slice(0, Math.round(400 * share))), bx = 216, per = 8.6;
    let s = rect(x0, y0 - a, a, a, "pp-water") + rect(x0, y0 - a, a, a, "pp-frame"), top = "";
    for (let i = 0; i < 400; i++) { const p: P = [x0 + d * ((i % 20) + 0.5), y0 - a + d * (Math.floor(i / 20) + 0.5)]; if (split.has(i)) top += dot(...p, 3.4, "pp-b pp-full"); else s += dot(...p, 1.1, "pp-dense"); }
    if (kept) s += path([[x0, y0 - side(kept)], [x0 + side(kept), y0 - side(kept)], [x0 + side(kept), y0]], "pp-line pp-kept");
    const mM = share * v.C_0 * 1000;
    s += small(bx, 40, `${say(share * 100, "", 2)}% have split`) + small(bx, 58, `(${split.size} of these 400)`) + small(bx, 104, "hydronium ions") + rect(bx, 112, mM * per, 14, "pp-b pp-full") + line(bx, 130, bx + 15 * per, 130, "pp-line") + [0, 5, 10, 15].map((q) => line(bx + q * per, 130, bx + q * per, 135, "pp-line") + small(bx + q * per, 149, String(q), "middle")).join("") + small(bx, 167, "thousandths of a mol/L");
    if (kept) { const x = bx + splitShare(kept) * kept.C_0 * 1000 * per; s += line(x, 108, x, 130, "pp-line pp-kept"); }
    return s + top + small(bx, 204, `pH ${say(-Math.log10(mM / 1000), "", 3)}`);
  },
  says: (v) => `Of every 1000 molecules, about ${say(splitShare(v) * 1000, "", 2)} have given away their hydrogen ion. ${splitShare(v) < 0.025 ? "In four times as much water, twice as many of them would, but the ions would have four times the room, so each litre would hold half as many" : "In a quarter of the water, only half as many of them would, but the ions would have only a quarter of the room, so each litre would hold twice as many"}.`,
  guesses: [
    { ask: "Add water until there is four times as much. Do more of the molecules split?", from: { C_0: 0.8, K_a: 1e-4, C_std: 1 }, to: { C_0: 0.2, K_a: 1e-4, C_std: 1 }, tell: "Yes, twice as many: 2.2% instead of 1.1%. Even so the water is less acid, with half as many hydronium ions in each litre." },
    { ask: "Take an acid with four times the constant. Are there four times as many hydronium ions?", from: { C_0: 0.4, K_a: 4e-5, C_std: 1 }, to: { C_0: 0.4, K_a: 1.6e-4, C_std: 1 }, tell: "No, twice as many. Each molecule that splits makes two ions that can find each other again, so the constant goes with the square of their number." },
  ],
};
/** pH of a buffer. */
export const bufferPH = ({ pK_a, C_A, C_HA }: Values): number => pK_a + Math.log10(C_A / C_HA);
const buffer: Live = {
  id: "buffer", entries: ["henderson-hasselbalch"], title: "Try to move a buffer", w: 360, h: 188, moves: false, keeps: true, beyond: ["henderson-hasselbalch"],
  caption: "Top: the two partners in the buffer, the base A⁻ (navy) and the acid HA (brown rings), with one dot for each 0.005 mol/L. Below: the pH. The dashed line is the pK of the acid, and the green arrow shows how far the mixture moves the pH away from it. The formula counts the amounts that were put in. It is good as long as only a small share of either reacts with the water, so less good at the ends of the sliders.",
  controls: [
    { s: "C_A", name: "concentration of the base", unit: "mol/L", min: 0.01, max: 0.2, step: 0.005, start: 0.15 },
    { s: "C_HA", name: "concentration of the acid", unit: "mol/L", min: 0.01, max: 0.2, step: 0.005, start: 0.05 },
    { s: "pK_a", name: "pK of the acid", unit: "", min: 4, max: 10, step: 0.05, start: 4.75 },
  ],
  finds: { "henderson-hasselbalch": bufferPH },
  draw(v, _t, kept) {
    const X = (p: number): number => 24 + (p - 2) * 31, y = 160, pH = bufferPH(v), tub = (x: number, c: number, cls: string, r: number, name: string): string => rect(x, 22, 160, 66, "pp-water") + rect(x, 22, 160, 66, "pp-frame") + Array.from({ length: Math.round(c / 0.005) }, (_, i) => dot(x + 12 + 15.1 * (i % 10), 32 + 15.4 * Math.floor(i / 10), r, cls)).join("") + small(x + 80, 106, name, "middle");
    let s = tub(10, v.C_A, "pp-a pp-full", 5, `base A⁻: ${say(v.C_A, "mol/L")}`) + tub(190, v.C_HA, "pp-b", 4.4, `acid HA: ${say(v.C_HA, "mol/L")}`);
    s += line(X(2), y, X(12), y, "pp-line") + [2, 4, 6, 8, 10, 12].map((p) => line(X(p), y, X(p), y + 5, "pp-line") + small(X(p), y + 20, String(p), "middle")).join("") + small(X(12), y - 9, "pH", "end") + line(X(v.pK_a), 118, X(v.pK_a), y + 6, "pp-line pp-dash") + small(X(v.pK_a) + (pH > v.pK_a ? -5 : 5), 128, "pK", pH > v.pK_a ? "end" : "start");
    if (kept) s += line(X(bufferPH(kept)), y - 22, X(bufferPH(kept)), y + 8, "pp-line pp-kept");
    if (Math.abs(pH - v.pK_a) > 0.1) s += arrow(X(v.pK_a), y - 14, X(pH), y - 14, "pp-c", Math.min(8, Math.abs(X(pH) - X(v.pK_a)) * 0.6));
    return s + dot(X(pH), y, 6, "pp-b pp-full");
  },
  says(v) {
    const r = v.C_A / v.C_HA, d = Math.abs(Math.log10(r));
    if (d < 1e-6) return "There is as much base as acid, so the pH is the pK of the acid.";
    if (d < 0.0022) return "There is almost as much base as acid, so the pH is very nearly the pK of the acid.";
    return `There is ${say(r > 1 ? r : 1 / r, "", 3)} times as much ${r > 1 ? "base as acid" : "acid as base"}, and that moves the pH by only ${say(d, "", 2)} from the pK.`;
  },
  guesses: [
    { ask: "Take ten times as much base as acid instead of equal parts. How far does the pH move?", from: { C_A: 0.02, C_HA: 0.02, pK_a: 4.75 }, to: { C_A: 0.2, C_HA: 0.02, pK_a: 4.75 }, tell: "By one unit, from 4.75 to 5.75. The logarithm of 10 is 1." },
    { ask: "Add water until both are half as concentrated. What does the pH do?", from: { C_A: 0.12, C_HA: 0.04, pK_a: 4.75 }, to: { C_A: 0.06, C_HA: 0.02, pK_a: 4.75 }, tell: "It stays where it is. Only the ratio of the two counts, and that has not changed." },
    { ask: "Add strong acid, so that a third of the base turns into HA. How far does the pH fall?", from: { C_A: 0.06, C_HA: 0.06, pK_a: 4.75 }, to: { C_A: 0.04, C_HA: 0.08, pK_a: 4.75 }, tell: "By only 0.3. The base takes up the added hydrogen ions, so the ratio changes only from 1 to one half." },
  ],
};

// ---------- cells ----------
const METALS: [string, number][] = [["Silver ions to silver", 0.7996], ["Copper(II) ions to copper", 0.34], ["Hydrogen ions to hydrogen (the reference)", 0], ["Zinc ions to zinc", -0.7618]];
const metal = (E: number): string => { const i = METALS.findIndex(([, x]) => Math.abs(x - E) < 2e-3); return i < 0 ? "" : ["silver", "copper", "hydrogen", "zinc"][i]; };
const cell: Live = {
  id: "two-electrodes", entries: ["cell-potential-standard"], title: "Pair up two electrodes", w: 360, h: 236, unit: "V", moves: true, keeps: false, still: 1,
  caption: "Left: two half-cells joined by a wire with a lamp and by a salt bridge (grey). Brown dots are electrons in the wire, far fewer and larger than real, and they show only the direction. Right: the two electrode potentials, counted from hydrogen. The green arrow is the cell potential. Everything is under standard conditions, and both values are taken as they stand in a table of reductions.",
  controls: [
    { s: "E_cathode_std", name: "electrode potential of the cathode", unit: "V", min: -1, max: 1, step: 0.01, start: 0.8, marks: METALS },
    { s: "E_anode_std", name: "electrode potential of the anode", unit: "V", min: -1, max: 1, step: 0.01, start: 0.34, marks: METALS },
  ],
  finds: { "cell-potential-standard": (v) => v.E_cathode_std - v.E_anode_std },
  draw(v, t) {
    const [a, b] = [v.E_anode_std, v.E_cathode_std], E = b - a, Y = (e: number): number => 112 - e * 88, tub = (x: number): string => rect(x, 132, 78, 58, "pp-water") + path([[x, 118], [x, 190], [x + 78, 190], [x + 78, 118]], "pp-line");
    let s = tub(8) + tub(118) + path([[72, 170], [72, 112], [132, 112], [132, 170]], "pp-thin") + path([[71, 170], [71, 111], [133, 111], [133, 170]], "pp-thin") + path([[46, 100], [46, 34], [158, 34], [158, 100]], "pp-line") + box(38, 96, 16, 82) + box(150, 96, 16, 82);
    if (Math.abs(E) > 1e-6) for (let i = 0; i < 7; i++) { const u = (i * 34.9 + t * 26) % 244, d = E > 0 ? u : 244 - u, p: P = d < 66 ? [46, 100 - d] : d < 178 ? [46 + d - 66, 34] : [158, 34 + d - 178]; if (Math.abs(p[0] - 102) > 17) s += dot(...p, 4, "pp-b pp-full"); }
    s += dot(102, 34, 12, "pp-wheel") + line(94, 26, 110, 42, "pp-line") + line(94, 42, 110, 26, "pp-line");
    s += small(46, 208, "anode", "middle") + small(158, 208, "cathode", "middle") + small(46, 225, metal(a), "middle") + small(158, 225, metal(b), "middle");
    s += line(244, Y(1), 244, Y(-1), "pp-line") + [1, 0, -1].map((e) => line(238, Y(e), 244, Y(e), "pp-line") + small(235, Y(e) + 5, e ? `${e > 0 ? "+" : "−"}1 V` : "0", "end")).join("");
    s += line(244, Y(a), 290, Y(a), "pp-a pp-thick") + line(244, Y(b), 290, Y(b), "pp-a pp-thick");
    const low = a < b ? [Y(a) + 5, Y(b) + 5] : [Y(a) + 5, Y(b) + 5], tight = Math.abs(low[0] - low[1]) < 15, m = (low[0] + low[1]) / 2, way = low[0] > low[1] ? 1 : -1;
    s += small(296, tight ? m + 8 * way : low[0], "anode") + small(296, tight ? m - 8 * way : low[1], "cathode");
    return s + (Math.abs(E) > 0.05 ? arrow(268, Y(a), 268, Y(b), "pp-c pp-thick", Math.min(10, Math.abs(E) * 60)) : "");
  },
  says(v) {
    const E = v.E_cathode_std - v.E_anode_std;
    if (Math.abs(E) < 1e-6) return "The two electrodes are level, so nothing drives the electrons round.";
    return E > 0 ? "The reaction runs by itself as it is written: electrons go through the wire from the anode to the cathode. Each coulomb of them can do at most as many joules of work as there are volts." : "The answer is negative, so the reaction does not run by itself as it is written. Left alone, the electrons go the other way.";
  },
  guesses: [
    { ask: "Pair silver with zinc instead of copper. Is the voltage higher?", from: { E_cathode_std: 0.7996, E_anode_std: 0.34 }, to: { E_cathode_std: 0.7996, E_anode_std: -0.7618 }, tell: "Yes, 1.56 V instead of 0.46 V. Zinc lies below hydrogen, and minus a negative number adds." },
    { ask: "Swap the two metals. What does the formula give?", from: { E_cathode_std: 0.7996, E_anode_std: 0.34 }, to: { E_cathode_std: 0.34, E_anode_std: 0.7996 }, tell: "The same 0.46 V with a minus sign. It tells you that the reaction runs by itself only the other way round." },
    { ask: "Raise both electrode potentials by 0.2 V. Does the lamp get more voltage?", from: { E_cathode_std: 0.3, E_anode_std: -0.4 }, to: { E_cathode_std: 0.5, E_anode_std: -0.2 }, tell: "No, still 0.7 V. Only the difference counts, so it does not matter which electrode is called zero." },
  ],
};
/** How far the voltage is moved by the mixture, in volts. */
export const moved = ({ T, n: z, Q }: Values): number => -((K.R * T) / (z * K.F)) * Math.log(Q);
const nernst: Live = {
  id: "nernst", entries: ["nernst-equation"], title: "Use up the ions of a cell", w: 360, h: 240, unit: "V", moves: false, keeps: true,
  caption: "An example with one kind of ion on each side. For each ion on the right (rings) that is used up, one on the left (navy) is made, so Q is the ratio of their concentrations, left over right. The standard value is the one for the temperature that is set. The upper scale shows the whole voltage. The lower one shows only how far it is from the standard value, 9 times enlarged.",
  controls: [
    { s: "Q", name: "reaction quotient", unit: "", min: 0.05, max: 20, step: 0.05, start: 3 },
    { s: "E_cell_std", name: "standard cell potential", unit: "V", min: -0.2, max: 1.2, step: 0.01, start: 1.1 },
    { s: "n", name: "electrons for each reaction", unit: "", min: 1, max: 3, step: 1, start: 2, whole: true },
    { s: "T", name: "temperature", unit: "K", min: 273, max: 373, step: 1, start: 298, more: true },
  ],
  finds: { "nernst-equation": (v) => v.E_cell_std + moved(v) },
  draw(v, _t, kept) {
    const made = (42 * v.Q) / (1 + v.Q), d = moved(v) * 1000, X = (E: number): number => 70 + E * 180, x = (q: number): number => 180 + q * 1.62, E = v.E_cell_std + moved(v);
    const tub = (x1: number, k: number, r: number, cls: string): string => rect(x1, 14, 140, 60, "pp-water") + path([[x1, 6], [x1, 74], [x1 + 140, 74], [x1 + 140, 6]], "pp-ground") + Array.from({ length: k }, (_, i) => dot(x1 + 10 + 13.3 * (i % 10), 65 - 13 * Math.floor(i / 10), r, cls)).join("");
    let s = tub(20, Math.round(made), 4.6, "pp-a pp-full") + tub(200, 42 - Math.round(made), 4.6, "pp-wheel") + small(90, 92, "ions that are made", "middle") + small(270, 92, "ions that are used up", "middle");
    s += line(X(-0.35), 130, X(1.4), 130, "pp-line") + [0, 0.5, 1].map((e) => line(X(e), 130, X(e), 135, "pp-line") + small(X(e), 149, `${e} V`, "middle")).join("") + line(X(v.E_cell_std), 112, X(v.E_cell_std), 136, "pp-c pp-dash") + dot(X(E), 130, 5, "pp-b pp-full") + small(8, 106, "voltage");
    s += line(X(v.E_cell_std), 153, 180, 176, "pp-thin") + line(x(-108), 200, x(108), 200, "pp-line") + [-100, -50, 0, 50, 100].map((q) => line(x(q), 200, x(q), 205, "pp-line") + small(x(q), 219, q === 0 ? "standard" : `${q > 0 ? "+" : "−"}${Math.abs(q)}`, "middle")).join("") + small(180, 234, "change in mV", "middle") + line(180, 176, 180, 200, "pp-c pp-dash");
    if (kept) s += line(x(moved(kept) * 1000), 182, x(moved(kept) * 1000), 206, "pp-line pp-kept");
    return s + (Math.abs(d) > 2 ? arrow(180, 190, x(d), 190, "pp-b pp-thick", Math.min(10, Math.abs(d))) : "") + dot(x(d), 200, 5, "pp-b pp-full");
  },
  says(v) {
    const d = moved(v) * 1000, E = v.E_cell_std + moved(v), part = Math.abs(v.Q - 1) < 1e-6 ? "At Q = 1 the voltage is the standard one." : Math.abs(d) < 0.5 ? "With Q close to 1, the voltage is almost the standard one." : `The mixture ${d > 0 ? "raises" : "lowers"} the voltage by ${say(Math.abs(d), "mV", 2)}.`;
    return `${part} ${Math.abs(E) < 1e-9 ? "No voltage is left: the reaction is at equilibrium." : Math.abs(E) < 5e-4 ? "Next to no voltage is left: the reaction is as good as at equilibrium." : E > 0 ? "The reaction runs forwards by itself, and Q grows." : "The voltage is negative: left alone, the reaction runs backwards."}`;
  },
  guesses: [
    { ask: "Let Q grow from 1 to 10, with one electron for each reaction. How much voltage is lost?", from: { Q: 1, E_cell_std: 1.1, n: 1, T: 298 }, to: { Q: 10, E_cell_std: 1.1, n: 1, T: 298 }, tell: "Only 59 mV of the 1100. Each further factor of ten takes away another 59 mV, so the voltage holds out until one side is nearly used up." },
    { ask: "Take a reaction with two electrons instead. Is the loss twice as large?", from: { Q: 10, E_cell_std: 1.1, n: 1, T: 298 }, to: { Q: 10, E_cell_std: 1.1, n: 2, T: 298 }, tell: "No, half as large: 30 mV. The same energy is shared by twice as many electrons." },
    { ask: "Now take ten times as much of what is used up as of what is made. Is the voltage ten times higher?", from: { Q: 1, E_cell_std: 1.1, n: 1, T: 298 }, to: { Q: 0.1, E_cell_std: 1.1, n: 1, T: 298 }, tell: "No, it rises by the same 59 mV, to 1.16 V." },
  ],
};
/** Moles of electrons after t minutes, and the mass laid down in grams. */
export const passed = ({ I, t }: Values): number => (I * t * 60) / K.F;
export const laidDown = (v: Values): number => (v.M * passed(v)) / v.n;
const plating: Live = {
  id: "plating", entries: ["electrolysis-mass"], title: "Count the electrons, weigh the metal", w: 360, h: 226, unit: "g", moves: false, keeps: true,
  caption: "Top: the electrons that the current brings, one dot for each thousandth of a mole, rounded. Middle: the atoms that are laid down, one square for each thousandth of a mole. The area of a square shows its mass, so all the squares together show the mass that is laid down. All of the current goes into this one reaction.",
  controls: [
    { s: "I", name: "current", unit: "A", min: 0.5, max: 3, step: 0.01, start: 1.73 },
    { s: "t", name: "time", unit: "min", min: 5, max: 40, step: 1, start: 20 },
    { s: "n", name: "electrons for each atom", unit: "", min: 1, max: 3, step: 1, start: 1, whole: true },
    { s: "M", name: "molar mass of the metal", unit: "g/mol", min: 25, max: 200, step: 0.01, start: 107.9 },
  ],
  finds: { "electrolysis-mass": laidDown },
  draw(v, _t, kept) {
    const e = passed(v) * 1000, a = e / v.n, side = 0.84 * Math.sqrt(v.M), k = Math.floor(a), x0 = 12, per = 21;
    let s = small(8, 18, `electrons: ${say(e, "", 3)} thousandths of a mole`) + Array.from({ length: Math.round(e) }, (_, i) => dot(x0 + 5 + 13.4 * (i % 25), 32 + 13 * Math.floor(i / 25), 4, "pp-b pp-full")).join("");
    s += small(8, 86, `atoms: ${say(a, "", 3)} thousandths of a mole`);
    for (let i = 0; i <= k; i++) { const part = i < k ? 1 : a - k; s += rect(x0 + 13.4 * (i % 25), 95 + 13.4 * Math.floor(i / 25), side * part, side, "pp-dense"); }
    const x = (m: number): number => x0 + m * per, m = laidDown(v);
    s += rect(x0, 162, m * per, 16, "pp-block") + line(x0, 182, x(16), 182, "pp-line") + [0, 5, 10, 15].map((q) => line(x(q), 182, x(q), 187, "pp-line") + small(x(q), 201, q === 15 ? "15 g" : String(q), "middle")).join("") + (kept ? line(x(laidDown(kept)), 156, x(laidDown(kept)), 186, "pp-line pp-kept") : "");
    return s + small(8, 220, "mass laid down");
  },
  says: (v) => `The charge is ${say(v.I * v.t * 60, "C")}. ${v.n === 1 ? "Each electron turns one ion into an atom" : `It takes ${v.n} electrons to turn one ion into an atom`}, so there are ${v.n === 1 ? "as many atoms as electrons" : `only ${v.n === 2 ? "half" : "a third"} as many atoms as electrons`}.`,
  guesses: [
    { ask: "Take a metal that needs three electrons for each atom and has the same molar mass. How much is laid down?", from: { I: 2, t: 20, n: 1, M: 60 }, to: { I: 2, t: 20, n: 3, M: 60 }, tell: "A third of the mass. The current brings as many electrons as before, but each atom takes three of them." },
    { ask: "Double the current and halve the time. Is there more metal?", from: { I: 1.5, t: 30, n: 1, M: 60 }, to: { I: 3, t: 15, n: 1, M: 60 }, tell: "No, exactly as much. Only the charge counts, the current multiplied by the time." },
    { ask: "Go from silver (107.9 g/mol, one electron) to a metal of 63.55 g/mol that needs two electrons. How much less mass is that?", from: { I: 1.73, t: 20, n: 1, M: 107.9 }, to: { I: 1.73, t: 20, n: 2, M: 63.55 }, tell: "Less than a third is left: 0.68 g instead of 2.32 g. There are half as many atoms, and each is lighter as well." },
  ],
};

// ---------- solutions and gases ----------
const dilution: Live = {
  id: "dilute", entries: ["dilution"], title: "Top it up with water", w: 360, h: 226, unit: "mol/L", moves: false, keeps: true,
  caption: "Left: the stock solution that is used. Right: the same after water has been added. Each dot is a tenth of a mole of the dissolved substance, rounded, and a deeper blue means a higher concentration. The height shows the volume, on one scale. Only water is added, nothing reacts, and the volumes are taken to add up.",
  controls: [
    { s: "V_2", name: "volume at the end", unit: "L", min: 0.9, max: 2, step: 0.05, start: 1.8 },
    { s: "V_1", name: "volume of stock solution", unit: "L", min: 0.1, max: 0.9, step: 0.05, start: 0.85 },
    { s: "C_1", name: "concentration of the stock", unit: "mol/L", min: 0.5, max: 6, step: 0.1, start: 5 },
  ],
  finds: { dilution: (v) => (v.C_1 * v.V_1) / v.V_2 },
  draw(v, _t, kept) {
    const y0 = 186, per = 82, k = Math.round(v.C_1 * v.V_1 * 10), jar = (x: number, V: number, C: number, before?: number): string => rect(x, y0 - V * per, 118, V * per, "pp-dense", ` fill-opacity="${(0.06 + (C / 6) * 0.6).toFixed(3)}"`) + line(x, y0 - V * per, x + 118, y0 - V * per, "pp-line") + path([[x, 14], [x, y0], [x + 118, y0], [x + 118, 14]], "pp-ground") + dots(spread(k, x + 6, y0 - V * per + 6, 106, V * per - 12), 2.8, "pp-b pp-full") + (before ? line(x, y0 - before * per, x + 118, y0 - before * per, "pp-line pp-kept") : "") + small(x + 59, 205, say(V, "L"), "middle") + small(x + 59, 221, say(C, "mol/L"), "middle");
    const C2 = (v.C_1 * v.V_1) / v.V_2;
    return jar(34, v.V_1, v.C_1, kept?.V_1) + jar(222, v.V_2, C2, kept?.V_2) + [0.5, 1, 1.5, 2].map((V) => line(28, y0 - V * per, 34, y0 - V * per, "pp-line") + small(25, y0 - V * per + 5, V === 2 ? "2 L" : String(V), "end")).join("") + (v.V_2 > v.V_1 ? arrow(166, 100, 208, 100, "pp-a") + small(187, 88, "+ water", "middle") : "");
  },
  says: (v) => `Both jars hold the same ${say(v.C_1 * v.V_1, "mol")}. It is spread over ${v.V_2 / v.V_1 < 1 + 1e-6 ? "the same volume, as no water was added" : v.V_2 / v.V_1 < 1.005 ? "almost the same volume, so the concentration hardly falls" : `${say(v.V_2 / v.V_1, "", 3)} times the volume, so the concentration falls by the same factor`}.`,
  guesses: [
    { ask: "You start with 0.5 L and add 0.5 L of water. Then you add another 0.5 L. Does the concentration fall by half again?", from: { V_2: 1, V_1: 0.5, C_1: 5 }, to: { V_2: 1.5, V_1: 0.5, C_1: 5 }, tell: "No. The first half litre took it from 5 to 2.5 mol/L, but the second only from 2.5 to 1.67 mol/L. The volume went up by half, not to double." },
    { ask: "Use twice as much stock and fill up to the same mark. What is the concentration?", from: { V_2: 1.6, V_1: 0.4, C_1: 4 }, to: { V_2: 1.6, V_1: 0.8, C_1: 4 }, tell: "Twice as high, 2 instead of 1 mol/L. There is twice as much dissolved in the same volume, although less water was added." },
  ],
};
/** Rate at which gas A leaks out. */
export const leaks = ({ r_B, M_A, M_B }: Values): number => (r_B * Math.sqrt(M_B)) / Math.sqrt(M_A);
const bounce = (x: number, w: number): number => { const q = ((x % (2 * w)) + 2 * w) % (2 * w); return q < w ? q : 2 * w - q; };
const leaking: Live = {
  id: "leaks", entries: ["effusion-graham"], title: "Race two gases through a tiny hole", w: 360, h: 218, unit: "mol/s", moves: true, keeps: false, still: 4,
  caption: "Two gases at the same temperature and pressure leak through equal tiny holes into empty space, from boxes so large that the pressure in them does not fall. Each dot outside stands for one mole that has come out. Only the ratio of the two rates counts, so mol/s stands for any unit. The speeds are in the right proportion, but far slower than real, and in the boxes only a few molecules are shown. In truth molecules leave at random moments and in all directions.",
  controls: [
    { s: "M_A", name: "molar mass of gas A", unit: "g/mol", min: 4, max: 100, step: 1, start: 16 },
    { s: "M_B", name: "molar mass of gas B", unit: "g/mol", min: 4, max: 100, step: 1, start: 44 },
    { s: "r_B", name: "rate at which gas B escapes", unit: "mol/s", min: 0.5, max: 2, step: 0.1, start: 1, more: true },
  ],
  finds: { "effusion-graham": leaks },
  draw(v, t) {
    const lane = (y: number, M: number, r: number, name: string, cls: string, size: number): string => {
      const speed = 240 / Math.sqrt(M), ready = Math.floor(t * r + 1e-9);
      let q = small(12, y - 8, `gas ${name}: ${say(M, "g/mol")}`) + rect(12, y, 112, 66, "pp-water") + path([[124, y + 28], [124, y], [12, y], [12, y + 66], [124, y + 66], [124, y + 38]], "pp-ground");
      for (let i = 0; i < 14; i++) { const a = 2.4 * i + 0.6; q += dot(20 + bounce(i * 37 + speed * t * Math.cos(a), 96), y + 8 + bounce(i * 23 + speed * t * Math.sin(a), 50), size, cls); }
      for (let i = 0; i < ready; i++) { const x = 128 + speed * (t - (i + 1) / r); if (x < 352) q += dot(x, y + 33, size, cls); }
      return q + small(352, y - 8, `${say(r, "mol/s")}, so far ${ready}`, "end");
    };
    return lane(26, v.M_A, leaks(v), "A", "pp-a pp-full", 4) + lane(136, v.M_B, v.r_B, "B", "pp-b", 4);
  },
  says(v) {
    const m = v.M_A / v.M_B, q = 1 / Math.sqrt(m);
    if (Math.abs(m - 1) < 1e-6) return "Both molecules weigh the same, so both gases escape equally fast.";
    if (Math.abs(m - 1) < 0.012) return "Both molecules weigh nearly the same, so both gases escape almost equally fast.";
    return `A molecule of A has ${say(m, "", 3)} times the mass of one of B, so on average it flies ${say(q, "", 3)} times as fast and gets to the hole ${say(q, "", 3)} times as often.`;
  },
  guesses: [
    { ask: "Make gas A four times as heavy as gas B. Does it leak four times more slowly?", from: { M_A: 16, M_B: 16, r_B: 1 }, to: { M_A: 64, M_B: 16, r_B: 1 }, tell: "No, only half as fast. At the same temperature all molecules have the same average energy of movement, so four times the mass means half the speed." },
    { ask: "An unknown gas A leaks 1.66 times as fast as a gas of 44 g/mol. Is it lighter or heavier?", from: { M_A: 44, M_B: 44, r_B: 1 }, to: { M_A: 16, M_B: 44, r_B: 1 }, tell: "Lighter: 16 g/mol. The square of 1.66 is about 2.75, and a molecule of A is that many times lighter." },
  ],
};
const shifted = (o: { id: string; entry: string; title: string; s: string; up: 1 | -1; k: Control; caption: string; says: (d: number) => string; guesses: Live["guesses"] }): Live => ({
  id: o.id, entries: [o.entry], title: o.title, w: 360, h: 226, unit: "K", moves: false, keeps: true,
  caption: `Left: the solution, with one dot for each tenth of a mole of dissolved particles in a kilogram of the solvent, rounded. Molecules and ions count alike. Right: a scale of temperature, counted from the pure solvent. ${o.caption}`,
  controls: [{ s: "m", name: "dissolved particles in 1 kg of solvent", unit: "mol/kg", min: 0.05, max: 2, step: 0.01, start: 1 }, o.k],
  finds: { [o.entry]: (v) => v[o.s] * v.m },
  draw(v, _t, kept) {
    const D = v[o.s] * v.m, x = 232, y0 = o.up > 0 ? 190 : 30, per = 15, y = (d: number): number => y0 - o.up * d * per, at = spread(Math.round(v.m * 10), 24, 62, 112, 122), name = o.up > 0 ? "boils" : "freezes";
    let s = vessel(12, 196, 136, 146, 34) + dots(at, 5, "pp-b pp-full") + small(80, 216, `${at.length} dot${at.length === 1 ? "" : "s"}`, "middle");
    s += rect(x, Math.min(y0, y(D)), 26, D * per, "pp-area-b") + line(x, 18, x, 202, "pp-line") + [0, 2, 4, 6, 8, 10].map((q) => line(x - 5, y(q), x, y(q), "pp-line") + small(x - 9, y(q) + 5, q ? `${o.up > 0 ? "+" : "−"}${q}${q === 10 ? " K" : ""}` : "0", "end")).join("");
    if (kept) s += line(x - 2, y(kept[o.s] * kept.m), x + 44, y(kept[o.s] * kept.m), "pp-line pp-kept");
    s += line(x - 5, y0, x + 44, y0, "pp-a pp-dash") + line(x, y(D), x + 40, y(D), "pp-b pp-thick") + (D > 0.3 ? arrow(x + 13, y0, x + 13, y(D), "pp-b", Math.min(9, D * 9)) : "");
    const low = Math.max(17, D * per) * o.up;
    return s + small(x + 48, y0 + 5, "pure") + small(x + 48, y0 + 5 - low - (o.up > 0 ? 16 : 0), "solution") + small(x + 48, y0 + 5 - low + (o.up > 0 ? 0 : 16), `${name} here`);
  },
  says: (v) => o.says(v[o.s] * v.m), guesses: o.guesses,
});
const freezing = shifted({
  id: "freeze-lower", entry: "freezing-point-depression", title: "Keep the water from freezing", s: "K_f", up: -1,
  caption: "The dashed line is the freezing point of the pure solvent, and the brown line is where the solution begins to freeze. The solution is taken as dilute and ideal, and only the solvent freezes out.",
  k: { s: "K_f", name: "constant of the solvent", unit: "K*kg/mol", min: 1.8, max: 5.2, step: 0.01, start: 1.86, marks: [["Water, freezing", 1.86], ["Benzene, freezing", 5.12]] },
  says: (d) => `Between the two lines the pure solvent is already solid while the solution is still liquid. That is a range of ${say(d, "K")}.`,
  guesses: [
    { ask: "Swap sugar for as many moles of a salt whose units each split into two ions. Does it freeze at the same temperature?", from: { m: 0.8, K_f: 1.86 }, to: { m: 1.6, K_f: 1.86 }, tell: "No, twice as far down: 3 K instead of 1.5 K. There are twice as many particles, and only their number counts, not their kind." },
    { ask: "Take benzene as the solvent, with as many dissolved particles. Is the shift the same?", from: { m: 1, K_f: 1.86 }, to: { m: 1, K_f: 5.12 }, tell: "No, nearly three times as large. The kind of particle does not matter, but the solvent does." },
  ],
});
const boiling = shifted({
  id: "boil-higher", entry: "boiling-point-elevation", title: "Make the water boil at a higher temperature", s: "K_b", up: 1,
  caption: "The dashed line is the boiling point of the pure solvent, and the brown line that of the solution. The dissolved substance does not evaporate, and the solution is taken as ideal.",
  k: { s: "K_b", name: "constant of the solvent", unit: "K*kg/mol", min: 0.5, max: 3.7, step: 0.001, start: 0.512, marks: [["Water, boiling", 0.512], ["Benzene, boiling", 2.53]] },
  says: (d) => `The solution has to be ${say(d, "K")} hotter than the pure solvent before it boils, because the dissolved particles lower its vapour pressure.`,
  guesses: [
    { ask: "Dissolve a whole mole of sugar in a kilogram of water. How much hotter must it get before it boils: 0.5, 5 or 50 K?", from: { m: 0.05, K_b: 0.512 }, to: { m: 1, K_b: 0.512 }, tell: "Only 0.5 K. Water has a small constant, so even this much sugar changes next to nothing." },
    { ask: "Take benzene as the solvent, with as many dissolved particles. Is the shift larger?", from: { m: 1, K_b: 0.512 }, to: { m: 1, K_b: 2.53 }, tell: "Yes, about five times as large. The constant belongs to the solvent." },
  ],
});
/** Height in metres of a column of water that presses with the osmotic pressure. */
export const pushedUp = ({ M, T }: Values): number => (M * 1000 * K.R * T) / (1000 * 9.8);
const osmosis: Live = {
  id: "osmosis", entries: ["osmotic-pressure"], title: "How high can a little sugar lift water?", w: 360, h: 238, unit: "atm", moves: false, keeps: true,
  caption: "A tube of solution stands in pure water, closed below by a membrane (dots) that lets water through and holds the dissolved particles back. Water moves in until the column presses back hard enough. Its height is to scale, taken with the density of water; the width of the tube is not. The closer together the brown dots, the higher the concentration, which is the one at the end. The solution is taken as dilute and ideal.",
  controls: [
    { s: "M", name: "concentration of dissolved particles", unit: "mol/L", min: 0.01, max: 0.35, step: 0.005, start: 0.1, marks: [["Glucose solution for infusion into a vein", 0.3]] },
    { s: "T", name: "temperature", unit: "K", min: 273, max: 320, step: 1, start: 293 },
  ],
  finds: { "osmotic-pressure": (v) => (pushedUp(v) * 9800) / 101325 },
  draw(v, _t, kept) {
    const g = 200, per = 1.88, y = (h: number): number => g - h * per, h = pushedUp(v), k = Math.max(1, Math.round(v.M * (h * per + 22) * 2));
    let s = rect(20, g, 190, 32, "pp-water") + path([[20, g - 8], [20, g + 32], [210, g + 32], [210, g - 8]], "pp-ground") + line(20, g, 100, g, "pp-line") + line(130, g, 210, g, "pp-line") + rect(100, y(h), 30, h * per + 22, "pp-water") + rect(100, y(h), 30, h * per + 22, "pp-area") + line(100, y(h), 130, y(h), "pp-line") + line(100, 8, 100, g + 22, "pp-line") + line(130, 8, 130, g + 22, "pp-line") + line(100, g + 22, 130, g + 22, "pp-b pp-dots pp-thick");
    s += dots(Array.from({ length: k }, (_, i): P => [105 + 5 * ((i * 2) % 5), y(h) + 5 + ((i + 0.5) / k) * (h * per + 12)]), 1.5, "pp-b pp-full") + arrow(76, g + 26, 104, g + 26, "pp-a", 8) + small(26, g + 21, "water");
    s += line(230, g, 230, y(100), "pp-line") + [0, 20, 40, 60, 80, 100].map((q) => line(230, y(q), 236, y(q), "pp-line") + small(240, y(q) + 5, q === 100 ? "100 m" : String(q))).join("") + line(130, y(h), 230, y(h), "pp-line pp-dots") + small(136, y(h) + (h > 88 ? 16 : -6), say(h, "m"));
    if (kept) s += line(92, y(pushedUp(kept)), 230, y(pushedUp(kept)), "pp-line pp-kept");
    return s;
  },
  says: (v) => `The pressure is that of a column of water ${say(pushedUp(v), "m")} high. An ideal gas with as many particles in each litre, at the same temperature, would press equally hard.`,
  guesses: [
    { ask: "Take the glucose solution used for infusions, 0.3 mol/L, at 310 K. How high does the column get: 8 cm, 8 m or 80 m?", from: { M: 0.03, T: 310 }, to: { M: 0.3, T: 310 }, tell: "Nearly 80 m. The osmotic pressure is 7.6 atm, although only 0.3 mol is dissolved in each litre." },
    { ask: "Use a salt that splits into two ions, as many moles as of glucose. Does the column change?", from: { M: 0.15, T: 293 }, to: { M: 0.3, T: 293 }, tell: "Yes, it gets twice as high. All separate particles count, and each unit of the salt makes two." },
    { ask: "Warm it from 280 to 308 K. Does the pressure change much?", from: { M: 0.2, T: 280 }, to: { M: 0.2, T: 308 }, tell: "By 10%, the same share as the temperature in kelvins." },
  ],
};
/** Mass of a cubic metre of the gas in kilograms. */
export const heft = ({ M, P, T }: Values): number => (M * P) / (K.R * T);
const AIR = 1.21; // the record of the density has this for the air through which skydivers fall
const balloon: Live = {
  id: "balloon", entries: ["gas-density-molar-mass"], title: "Will the balloon rise?", w: 360, h: 192, unit: "kg/m^3", moves: false, keeps: true,
  caption: "A bag that holds 1 m³ of the gas. The air outside always has a density of 1.21 kg/m³, so if you set the gas to another pressure, think of a stiff shell. Each dot is a mole of molecules, drawn larger when they are heavier. The arrows are forces: the weight of the gas (brown) and the push of the air (blue), which is the weight of 1 m³ of air. The green arrow shows which way it goes, with the weight of the bag left out.",
  controls: [
    { s: "M", name: "molar mass of the gas", unit: "g/mol", min: 2, max: 60, step: 0.01, start: 4 },
    { s: "T", name: "temperature of the gas", unit: "K", min: 250, max: 450, step: 1, start: 293 },
    { s: "P", name: "pressure of the gas", unit: "kPa", min: 80, max: 120, step: 0.1, start: 101.3, more: true },
  ],
  finds: { "gas-density-molar-mass": heft },
  draw(v, _t, kept) {
    const m = heft(v), per = 28, cx = 130, cy = 84, k = Math.round((v.P * 1000) / (K.R * v.T)), spots = Array.from({ length: k }, (_, i): P => { const a = 2.39996 * i, r = 52 * Math.sqrt((i + 0.5) / k); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    let s = dot(cx, cy, 62, "pp-a pp-glass") + dots(spots, 1.6 + 0.6 * Math.cbrt(v.M), "pp-b pp-full");
    s += arrow(222, cy, 222, cy + m * per, "pp-b pp-thick", Math.min(10, m * per * 0.6)) + arrow(222, cy, 222, cy - AIR * per, "pp-a pp-thick") + line(213, cy, 231, cy, "pp-line");
    if (kept) s += line(210, cy + heft(kept) * per, 234, cy + heft(kept) * per, "pp-line pp-kept");
    s += small(238, cy - 28, "push of the air:") + small(238, cy - 12, "carries 1.21 kg") + small(238, cy + 22, "the gas:") + small(238, cy + 38, `weighs ${say(m, "kg")}`);
    const d = AIR - m;
    return s + small(cx, 172, `${k} mol of molecules`, "middle") + (Math.abs(d) >= 0.005 ? (d > 0 ? arrow(40, 110, 40, 60, "pp-c pp-thick", 11) : arrow(40, 60, 40, 110, "pp-c pp-thick", 11)) + small(40, 134, d > 0 ? "rises" : "sinks", "middle") : small(40, 90, "floats", "middle"));
  },
  says(v) {
    const d = AIR - heft(v);
    return `${Math.abs(d) < 0.005 ? "The gas is almost exactly as heavy as the air it pushes away, so it lifts next to nothing." : d > 0 ? `The gas is lighter than the air it pushes away. It could lift ${say(d * 1000, "g")}, with the bag included.` : `The gas is ${say(-d * 1000, "g")} heavier than the air it pushes away, so the bag sinks.`} At this pressure and temperature, any ideal gas has the same number of molecules in it.`;
  },
  guesses: [
    { ask: "Swap the gas of 4 g/mol for one of 2 g/mol, half as heavy. Does it lift twice as much?", from: { M: 4, T: 293, P: 101.3 }, to: { M: 2, T: 293, P: 101.3 }, tell: "No, only 8% more. The lift is the difference from the weight of the air, and both gases weigh little compared with that." },
    { ask: "Fill it with a gas as heavy as air, 29 g/mol, and heat it from 293 to 373 K. Does it rise?", from: { M: 29, T: 293, P: 101.3 }, to: { M: 29, T: 373, P: 101.3 }, tell: "Yes. At the same pressure the hot gas holds fewer molecules, so the cubic metre weighs 0.95 kg instead of 1.21 kg." },
  ],
};

// ---------- boiling, and climbing in a narrow tube ----------
/** Boiling point in °C at the pressure P_2. */
export const boilsAt = ({ P_1, P_2, Delta_H_vap, T_1 }: Values): number => 1 / (1 / (T_1 + 273.15) - ((K.R * Math.log(P_2 / P_1)) / (Delta_H_vap * 1000))) - 273.15;
const pot: Live = {
  id: "boil-lower", entries: ["clausius-clapeyron"], title: "Take the pot up a mountain", w: 360, h: 236, unit: "degC", moves: false, keeps: true,
  caption: "A liquid that boils, under the pressure of the air above it or in a closed pot. It boils when the vapour in a bubble (brown arrows) pushes as hard as what is around it (blue arrows, longer for a higher pressure). The green line is the boiling point at 101.3 kPa, which is the first pressure and temperature in the formula. The heat of vaporisation is taken as the same at all temperatures.",
  controls: [
    { s: "P_2", name: "pressure on the liquid", unit: "kPa", min: 40, max: 200, step: 0.1, start: 70 },
    { s: "Delta_H_vap", name: "enthalpy of vaporisation", unit: "kJ/mol", min: 28, max: 45, step: 0.01, start: 40.67, marks: [["Vaporisation of water at its boiling point", 40.67], ["Vaporisation of benzene", 30.8]] },
    { s: "T_1", name: "boiling point at 101.3 kPa", unit: "degC", min: 60, max: 100, step: 0.05, start: 100 },
    { ...still("P_1", "kPa", 101.3) },
  ],
  finds: { "clausius-clapeyron": boilsAt },
  draw(v, _t, kept) {
    const T = boilsAt(v), L = v.P_2 * 0.27, cx = 96, cy = 150, r = 19, x = 262, y = (q: number): number => 214 - (q - 20) * 1.7;
    let s = vessel(20, 212, 152, 128, 62);
    for (const [a, b, q] of [[38, 172, 7], [154, 120, 11], [40, 122, 9], [156, 170, 6]] as const) s += dot(a, b, q, "pp-wheel");
    s += dot(cx, cy, r, "pp-wheel") + range(0, 5, 5).map((i) => { const a = (i * Math.PI) / 3, c = Math.cos(a), d = Math.sin(a), l = 5 + v.P_2 * 0.055, q = Math.min(6, l * 0.6), p = (k: number): P => [cx + k * c, cy + k * d]; return arrow(...p(r + 1 + l), ...p(r + 1), "pp-a", q) + arrow(...p(r - 1 - l), ...p(r - 1), "pp-b", q); }).join("");
    s += small(cx, 104, "liquid pushes in", "middle") + small(cx, 205, "vapour pushes out", "middle");
    s += [40, 77, 115, 152].map((q) => arrow(q, 80 - L, q, 80, "pp-a", 8)).join("") + small(96, 18, `${say(v.P_2, "kPa", 4)}`, "middle");
    s += rect(x, y(T), 14, 214 - y(T), "pp-b pp-full") + rect(x, y(135), 14, 214 - y(135), "pp-frame") + [20, 40, 60, 80, 100, 120].map((q) => line(x + 14, y(q), x + 19, y(q), "pp-line") + small(x + 23, y(q) + 5, q === 120 ? "120 °C" : String(q))).join("") + line(x - 14, y(v.T_1), x + 14, y(v.T_1), "pp-c pp-thick");
    if (kept) s += line(x - 24, y(boilsAt(kept)), x + 14, y(boilsAt(kept)), "pp-line pp-kept");
    return s + small(x - 6, 232, `boils at ${say(T, "°C")}`, "middle");
  },
  says(v) {
    const d = boilsAt(v) - v.T_1, k = v.P_2 / 101.3, e = v.P_2 - 101.3;
    if (Math.abs(e) < 1e-6) return "This is the pressure of the first boiling point, so nothing has changed.";
    return `The pressure is ${Math.abs(e) < 5 ? `${say(Math.abs(e), "kPa")} ${e < 0 ? "below" : "above"}` : `${say(k, "", 3)} times`} 101.3 kPa, and the boiling point is ${say(Math.abs(d), "K")} ${d < 0 ? "lower. The liquid cannot get hotter than this while it boils." : "higher, so the liquid gets hotter before it boils."}`;
  },
  guesses: [
    { ask: "Halve the pressure on boiling water. Does it boil at half the temperature, 50 °C?", from: { P_2: 101.3, Delta_H_vap: 40.67, T_1: 100, P_1: 101.3 }, to: { P_2: 50.65, Delta_H_vap: 40.67, T_1: 100, P_1: 101.3 }, tell: "No, at 81 °C. The vapour pressure rises steeply with temperature, so a small step down already halves it." },
    { ask: "Now raise it to 200 kPa in a closed pot, nearly double. Does the boiling point go up by as much as it falls when the pressure is halved?", from: { P_2: 101.3, Delta_H_vap: 40.67, T_1: 100, P_1: 101.3 }, to: { P_2: 200, Delta_H_vap: 40.67, T_1: 100, P_1: 101.3 }, tell: "By a little more: it goes up by 20 K, to 120 °C, instead of 19 K. Each further doubling raises it by more than the one before." },
    { ask: "Take a liquid that needs less heat to evaporate, but boils at the same 80 °C under 101.3 kPa. Does it react more or less to the lower pressure?", from: { P_2: 60, Delta_H_vap: 44, T_1: 80, P_1: 101.3 }, to: { P_2: 60, Delta_H_vap: 30, T_1: 80, P_1: 101.3 }, tell: "More: its boiling point falls by 17 K instead of 12 K. Its vapour pressure changes less with each kelvin, so it takes more of them." },
  ],
};
/** Height of the liquid in millimetres. */
export const climbs = (v: Values): number => ((2 * v.T * Math.cos((v.theta * Math.PI) / 180)) / (v.r * v.rho * v.g)) * 1000;
const capillary: Live = {
  id: "narrow-tube", entries: ["capillary-rise"], title: "Let water climb a narrow tube", w: 360, h: 238, unit: "mm", moves: false, keeps: true,
  caption: "A narrow tube stands in a liquid. The height is to scale. The width of the tube is drawn 16 times too large, or it could not be seen, so the curve at the top looks too large as well. The brown arrow shows how strongly the wall pulls the liquid up (or pushes it down) on each millimetre of the edge round the top.",
  controls: [
    { s: "r", name: "radius of the tube", unit: "mm", min: 0.125, max: 1, step: 0.005, start: 0.3 },
    { s: "theta", name: "contact angle with the wall", unit: "deg", min: 0, max: 140, step: 1, start: 0 },
    { s: "T", name: "surface tension of the liquid", unit: "mN/m", min: 20, max: 75, step: 0.01, start: 71.99, marks: [["Water at 25 °C", 71.99], ["Ethylene glycol at 25 °C", 47.99]] },
    { s: "rho", name: "density of the liquid", unit: "kg/m^3", min: 1000, max: 2000, step: 10, start: 1000, more: true },
    still("g", "m/s^2", 9.8),
  ],
  finds: { "capillary-rise": climbs },
  draw(v, _t, kept) {
    const g = 134, per = 0.95, h = climbs(v), y = g - h * per, w = v.r * 16 * per, cx = 130, a = (v.theta * Math.PI) / 180, c = Math.cos(a), sag = Math.abs(c) < 0.01 ? 0 : (w * (1 - Math.sin(a))) / c;
    const top = range(-1, 1, 24).map((q): P => [cx + q * w, y - sag * q * q]);
    let s = rect(20, g, cx - w - 20, 96, "pp-water") + rect(cx + w, g, 240 - cx - w, 96, "pp-water") + area([...top, [cx + w, 230], [cx - w, 230]], "pp-water") + path([[20, g - 10], [20, 230], [240, 230], [240, g - 10]], "pp-ground") + line(20, g, cx - w, g, "pp-line") + line(cx + w, g, 240, g, "pp-line") + path(top, "pp-a");
    s += line(cx - w, 8, cx - w, 226, "pp-line") + line(cx + w, 8, cx + w, 226, "pp-line");
    const F = v.T * c * 0.42;
    if (Math.abs(F) > 2) s += arrow(cx + w + 14, y + F, cx + w + 14, y, "pp-b pp-thick", Math.min(9, Math.abs(F) * 0.6));
    if (Math.abs(F) > 2) { const b = F > 0 ? y + Math.max(15, F / 2 + 5) : y + Math.min(-5, F / 2 + 5); s += small(cx + w + 22, b > g - 2 && b < g + 13 ? (F > 0 ? g + 14 : g - 5) : b, F > 0 ? "wall pulls" : "wall pushes"); }
    if (kept) s += line(cx - 44, g - climbs(kept) * per, cx + 44, g - climbs(kept) * per, "pp-line pp-kept");
    return s + line(264, g - 124 * per, 264, g + 100 * per, "pp-line") + [120, 80, 40, 0, -40, -80].map((q) => line(264, g - q * per, 270, g - q * per, "pp-line") + small(274, g - q * per + 5, q === 120 ? "120 mm" : q < 0 ? `−${-q}` : String(q))).join("") + line(cx + w, y, 264, y, "pp-line pp-dots");
  },
  says(v) {
    const h = climbs(v), half = say(Math.abs(2 * h), "mm");
    if (Math.abs(v.theta - 90) < 1e-6) return "At 90° the wall neither pulls nor pushes, so the liquid stands level, however narrow the tube is.";
    return h > 0 ? `The liquid climbs until its weight balances the pull along the wall. In a tube half as wide it would stand at ${half}.` : `The wall repels this liquid and holds it down. In a tube half as wide it would stand ${half} lower than outside.`;
  },
  guesses: [
    { ask: "Take a tube half as wide. Does the water climb higher?", from: { r: 0.4, theta: 0, T: 71.99, rho: 1000, g: 9.8 }, to: { r: 0.2, theta: 0, T: 71.99, rho: 1000, g: 9.8 }, tell: "Yes, twice as high. The edge that pulls is half as long, but a column of the same height would weigh only a quarter." },
    { ask: "Change the wall, so that the contact angle grows from 0° to 60°. What is left of the height?", from: { r: 0.2, theta: 0, T: 71.99, rho: 1000, g: 9.8 }, to: { r: 0.2, theta: 60, T: 71.99, rho: 1000, g: 9.8 }, tell: "Half. Only the upright part of the pull lifts the water, and the cosine of 60° is one half." },
    { ask: "What if the angle is more than 90°?", from: { r: 0.2, theta: 60, T: 71.99, rho: 1000, g: 9.8 }, to: { r: 0.2, theta: 120, T: 71.99, rho: 1000, g: 9.8 }, tell: "The liquid in the tube stands lower than outside, by as much as it stood higher before: the cosine is now minus one half." },
  ],
};

// ---------- which way a reaction goes ----------
/** Change in Gibbs energy in kilojoules. */
export const gibbsOf = ({ T, Delta_H, Delta_S }: Values): number => Delta_H - (T * Delta_S) / 1000;
const gibbs: Live = {
  id: "tug", entries: ["gibbs-energy-change"], title: "Heat against entropy", w: 360, h: 234, unit: "kJ", moves: false, keeps: true,
  caption: "Three arrows on one scale of energy. The first is the change in enthalpy. The second starts where the first ends and is the temperature times the change in entropy, turned round. The green one is where the two together lead. If it ends below the line, the process can run by itself. How fast it runs is another matter. The temperature and the pressure at the end are the same as at the start.",
  controls: [
    { s: "T", name: "temperature", unit: "K", min: 200, max: 500, step: 1, start: 298 },
    { s: "Delta_H", name: "change in enthalpy", unit: "kJ", min: -60, max: 60, step: 0.01, start: 44.01, gap: 1 },
    { s: "Delta_S", name: "change in entropy", unit: "J/K", min: -150, max: 150, step: 0.1, start: 118.8, gap: 5 },
  ],
  finds: { "gibbs-energy-change": gibbsOf },
  draw(v, _t, kept) {
    const y0 = 108, per = 0.7, y = (E: number): number => y0 - E * per, G = gibbsOf(v), H = v.Delta_H, pull = (x: number, a: number, b: number, cls: string): string => (Math.abs(b - a) * per > 3 ? arrow(x, y(a), x, y(b), `${cls} pp-thick`, Math.min(11, Math.abs(b - a) * per * 0.6)) : line(x - 8, y(b), x + 8, y(b), `${cls} pp-thick`));
    let s = area([[36, y0], [352, y0], [352, y(-136)], [36, y(-136)]], "pp-water") + line(36, y0, 352, y0, "pp-ground") + [100, 50, 0, -50, -100].map((E) => line(36, y(E), 42, y(E), "pp-line") + small(33, y(E) + 5, E < 0 ? `−${-E}` : String(E), "end")).join("") + line(36, y(136), 36, y(-136), "pp-line") + small(46, 22, "kJ");
    if (kept) s += line(224, y(gibbsOf(kept)), 260, y(gibbsOf(kept)), "pp-line pp-kept");
    s += line(76, y(H), 174, y(H), "pp-thin pp-dash") + line(150, y(G), 254, y(G), "pp-thin pp-dash") + pull(76, 0, H, "pp-a") + pull(158, H, G, "pp-b") + pull(242, 0, G, "pp-c");
    return s + small(76, 226, "ΔH", "middle") + small(158, 226, "−TΔS", "middle") + small(242, 226, "ΔG", "middle") + small(350, y0 - 9, "not by itself", "end") + small(350, y0 + 19, "by itself", "end");
  },
  says(v) {
    const { Delta_H: H, Delta_S: S } = v, T0 = (H * 1000) / S, G = gibbsOf(v);
    if (H < 0 && S > 0) return "Heat is given off and entropy grows. Both pull the same way, so this can run by itself at every temperature.";
    if (H > 0 && S < 0) return "Heat is taken in and entropy falls. Both stand in the way, so this does not run by itself at any temperature.";
    return `${Math.abs(v.T - T0) < 0.05 ? "The two are in balance: this is equilibrium." : G < 0 ? "This can run by itself." : "This does not run by itself, but the reverse can."} The balance is at ${say(T0, "K", 4)}, and ${S > 0 ? "above" : "below"} that temperature it can run by itself, as long as ΔH and ΔS stay the same.`;
  },
  guesses: [
    { ask: "Turning a mole of water into vapour of standard pressure takes 44.01 kJ and adds 118.8 J/K. It does not run by itself at 298 K. And at 400 K?", from: { T: 298, Delta_H: 44.01, Delta_S: 118.8 }, to: { T: 400, Delta_H: 44.01, Delta_S: 118.8 }, tell: "Now it can: with ΔH and ΔS taken as unchanged, ΔG goes from +8.6 to about −3.5 kJ. The hotter it is, the more the gain in entropy counts." },
    { ask: "A reaction gives off 40 kJ but loses 100 J/K of entropy. Does warming from 300 to 450 K help it?", from: { T: 300, Delta_H: -40, Delta_S: -100 }, to: { T: 450, Delta_H: -40, Delta_S: -100 }, tell: "No, it stops it: with ΔH and ΔS taken as unchanged, ΔG goes from −10 to +5 kJ. The loss of entropy weighs more when it is hot." },
  ],
};
const single = (s: string, name: string, start: number, marks?: Control["marks"]): Control => ({ s, name, unit: "kJ/mol", min: 150, max: 500, step: 1, start, marks });
/** Energy of the products, counted from the starting substances, in kJ/mol. */
export const settledAt = ({ D_1, D_2, D_3 }: Values): number => D_1 + D_2 - 2 * D_3;
const bonds: Live = {
  id: "bonds", entries: ["enthalpy-from-bond-energies"], title: "Break two bonds, make two", w: 360, h: 236, unit: "kJ/mol", moves: false, keeps: true, beyond: ["enthalpy-from-bond-energies"],
  caption: "A₂ and B₂ turn into two AB, as hydrogen and chlorine turn into hydrogen chloride. First both old bonds are broken, which costs energy (brown). Then two new bonds form, which gives energy back (green). All heights are to one scale. Real molecules need not come apart completely on the way, but the total is the same. The result is an estimate, and all substances are gases.",
  controls: [
    single("D_1", "energy of the bond A–A", 436, [["H–H", 436]]), single("D_2", "energy of the bond B–B", 243), single("D_3", "energy of each new bond A–B", 432),
    still("n_1", "", 1), still("n_2", "", 1), still("n_3", "", 2), still("n_4", "", 0), still("D_4", "kJ/mol", 432),
  ],
  finds: { "enthalpy-from-bond-energies": settledAt },
  draw(v, _t, kept) {
    const y0 = 142, per = 0.105, up = v.D_1 + v.D_2, end = settledAt(v), y = (E: number): number => y0 - E * per, a = (x: number, q: number): string => dot(x, q, 6, "pp-a pp-full"), b = (x: number, q: number): string => dot(x, q, 7, "pp-wheel"), pair = (f: typeof a, g: typeof a, x: number, q: number): string => line(x, q, x + 20, q, "pp-ground") + f(x, q) + g(x + 20, q);
    let s = line(8, y0, 352, y0, "pp-thin pp-dash") + line(8, y0, 92, y0, "pp-ground") + line(126, y(up), 234, y(up), "pp-ground") + line(268, y(end), 352, y(end), "pp-ground");
    if (kept) s += line(268, y(settledAt(kept)), 352, y(settledAt(kept)), "pp-line pp-kept") + line(126, y(kept.D_1 + kept.D_2), 234, y(kept.D_1 + kept.D_2), "pp-line pp-kept");
    s += pair(a, a, 18, y0 - 12) + pair(b, b, 62, y0 - 12) + a(142, y(up) - 11) + a(167, y(up) - 11) + b(192, y(up) - 11) + b(217, y(up) - 11) + pair(a, b, 278, y(end) - 12) + pair(a, b, 322, y(end) - 12);
    s += arrow(144, y0, 144, y(up) + 2, "pp-b pp-thick", 10) + arrow(216, y(up), 216, y(end) - 1, "pp-c pp-thick", 10) + line(210, y(end), 268, y(end), "pp-thin pp-dots") + small(136, (y0 + y(up)) / 2 + 5, `+${say(up, "", 4)}`, "end") + small(224, (y(up) + y(end)) / 2 + 5, `−${say(2 * v.D_3, "", 4)}`);
    return s + small(8, 232, "energies in kJ/mol") + small(50, y0 + 18, "start", "middle") + small(310, y(end) + 17, "end", "middle");
  },
  says(v) {
    const E = settledAt(v);
    return Math.abs(E) < 1e-6 ? "The new bonds give back just what the old ones cost, so the reaction neither warms nor cools." : E < 0 ? "The two new bonds together are stronger than the two old ones, so more comes back than was spent, and the reaction gives off heat." : "The two old bonds together are stronger than the new ones, so the reaction takes in heat.";
  },
  guesses: (() => {
    const fixed = { n_1: 1, n_2: 1, n_3: 2, n_4: 0, D_4: 432 }, hcl = { D_1: 436, D_2: 243, D_3: 432, ...fixed };
    return [
      { ask: "Make the old bond B–B twice as strong. Does the reaction give off more heat?", from: hcl, to: { ...hcl, D_2: 486 }, tell: "No, it now takes some in: the total goes from −185 to +58 kJ/mol. A strong bond holds no store of heat; it costs energy to break." },
      { ask: "Make each new bond stronger by 50 kJ/mol. How much more heat comes out?", from: hcl, to: { ...hcl, D_3: 482 }, tell: "100 kJ/mol more, because two new bonds form for each A₂ and B₂." },
    ];
  })(),
};
/** Equilibrium constant at T_2, and the share of all molecules of A that are joined in pairs, at a total pressure of 1 bar. */
export const heldK = ({ K_1, Delta_H_std, T_1, T_2 }: Values): number => K_1 * Math.exp(((-Delta_H_std * 1000) / K.R) * (1 / T_2 - 1 / T_1));
export const paired = (v: Values): number => { const k = heldK(v), p = (Math.sqrt(1 + 4 * k) - 1) / (2 * k); return (2 * (1 - p)) / (2 - p); };
const dimer: Live = {
  id: "pairs-apart", entries: ["vant-hoff-two-temperatures"], title: "Warm it, and see who stays together", w: 360, h: 226, moves: false, keeps: true,
  caption: "Sixty molecules that can join in pairs, as NO₂ does. The box shows their balance at the second temperature, for an ideal gas at a total pressure of 1 bar, taken to stay a gas at all these temperatures. The volume is not to scale. Navy dots are single, brown twins are joined, and the numbers are rounded. At 298.15 K (25 °C) the constant is 6.74, the value of NO₂. The heat of reaction is taken as the same at all these temperatures.",
  controls: [
    { s: "T_2", name: "temperature", unit: "K", min: 250, max: 350, step: 1, start: 298 },
    { s: "Delta_H_std", name: "enthalpy change when pairs form", unit: "kJ/mol", min: -80, max: 40, step: 0.01, start: -57.11 },
    still("K_1", "", 6.74), still("T_1", "K", 298.15),
  ],
  finds: { "vant-hoff-two-temperatures": heldK },
  draw(v, _t, kept) {
    const two = Math.round(30 * paired(v)), one = 60 - 2 * two, x = 262, y = (q: number): number => 196 - q * 172;
    let s = rect(10, 14, 200, 182, "pp-water") + rect(10, 14, 200, 182, "pp-frame") + mixed(64, 7).slice(0, two + one).map((c, i) => { const a = 23 + 25 * (c % 8), b = 25 + 22.8 * Math.floor(c / 8), t = c * 1.3; return i < two ? dot(a - 4.2 * Math.cos(t), b - 4.2 * Math.sin(t), 4, "pp-b pp-full") + dot(a + 4.2 * Math.cos(t), b + 4.2 * Math.sin(t), 4, "pp-b pp-full") : dot(a, b, 4, "pp-a pp-full"); }).join("");
    s += rect(x, y(paired(v)), 26, 172 * paired(v), "pp-b pp-full") + rect(x, y(1), 26, 172, "pp-frame") + [0, 0.5, 1].map((q) => line(x + 26, y(q), x + 32, y(q), "pp-line") + small(x + 36, y(q) + 5, `${q * 100}%`)).join("") + (kept ? line(x - 12, y(paired(kept)), x + 26, y(paired(kept)), "pp-line pp-kept") : "");
    return s + small(110, 215, `${two} pairs, ${one} single`, "middle") + small(x + 13, 215, "joined in pairs", "middle");
  },
  says(v) {
    const H = v.Delta_H_std, r = heldK(v) / v.K_1;
    if (Math.abs(H) < 1e-6) return "Joining gives off no heat and takes none in, so the temperature does not shift the balance.";
    const hot = v.T_2 > 298.65, cold = v.T_2 < 297.65;
    return `Joining ${H < 0 ? "gives off" : "takes in"} heat, so warming ${H < 0 ? "breaks pairs up" : "makes more pairs"}. ${!(hot || cold) ? "" : Math.abs(r - 1) < 0.005 ? "The constant is nearly the same as at 298.15 K." : `The constant is ${say(r, "", 3)} times what it is at 298.15 K.`}`.trim();
  },
  guesses: (() => {
    const at = (T_2: number, Delta_H_std: number): Values => ({ T_2, Delta_H_std, K_1: 6.74, T_1: 298.15 });
    return [
      { ask: "NO₂ gives off heat when it joins in pairs. Warm it to 350 K. Are there more pairs?", from: at(298, -57.11), to: at(350, -57.11), tell: "No, far fewer. The constant falls from 6.8 to 0.22. Warming favours the direction that takes in heat, and here that is falling apart." },
      { ask: "Now take pairs that need heat to form. What does the same warming do?", from: at(298, 40), to: at(350, 40), tell: "The opposite: there are more pairs, and the constant is about 11 times as large. The sign of the enthalpy change decides." },
    ];
  })(),
};

// ---------- two levels ----------
/** Share on the lower level, for a step in meV. */
export const below = ({ Delta_E, T }: Values): number => 1 / (1 + Math.exp((-Delta_E * 1e-3 * K.e) / (K.k_B * T)));
const levels: Live = {
  id: "two-levels", entries: ["two-level-population"], title: "Heat a crowd with two levels", w: 360, h: 226, moves: false, keeps: true,
  caption: "Two hundred equal systems, each on the lower or on the upper level. The numbers are averages, rounded; the places of the dots mean nothing. The brown arrow is the thermal energy, Boltzmann's constant times the temperature, on the same scale as the step between the levels.",
  controls: [
    { s: "T", name: "temperature", unit: "K", min: 20, max: 600, step: 5, start: 300 },
    { s: "Delta_E", name: "step between the levels", unit: "meV", min: 2, max: 60, step: 1, start: 30 },
  ],
  finds: { "two-level-population": below },
  draw(v, _t, kept) {
    const y0 = 152, per = 1.85, top = y0 - v.Delta_E * per, low = Math.round(200 * below(v)), kT = ((K.k_B * v.T) / K.e) * 1000 * per, row = (k: number, y: number, way: number, cls: string): string => Array.from({ length: k }, (_, i) => dot(16 + 9.6 * (i % 25), y + way * (7 + 7.6 * Math.floor(i / 25)), 2.6, cls)).join("");
    let s = row(low, y0, 1, "pp-a pp-full") + row(200 - low, top, -1, "pp-b pp-full") + line(8, y0, 256, y0, "pp-ground") + line(8, top, 256, top, "pp-ground");
    if (kept) s += line(8, y0 - kept.Delta_E * per, 256, y0 - kept.Delta_E * per, "pp-line pp-kept");
    s += (kT > 4 ? arrow(338, y0, 338, y0 - kT, "pp-b pp-thick", Math.min(10, kT * 0.6)) : line(338, y0, 338, y0 - kT, "pp-b pp-thick")) + line(328, y0, 348, y0, "pp-line");
    return s + small(262, Math.min(top + 5, y0 - 11), `${200 - low} up`) + small(262, y0 + 5, `${low} down`) + small(352, y0 + 19, "thermal", "end") + small(352, y0 + 34, "energy", "end") + small(352, y0 + 49, say(kT / per, "meV"), "end") + (y0 - top > 34 ? small(262, (top + y0) / 2 + 5, say(v.Delta_E, "meV")) : "");
  },
  says(v) {
    const r = (v.Delta_E * 1e-3 * K.e) / (K.k_B * v.T);
    return `The step is ${Math.abs(r - 1) < 0.05 ? "about as large as" : `${say(r, "", 2)} times`} the thermal energy. ${r > 4 ? "Very few systems have enough energy to be up." : r < 0.1 ? "The step hardly matters now, but the upper level still holds fewer than the lower one." : "However hot it gets, the upper level never holds more than the lower one."}`;
  },
  guesses: [
    { ask: "Double the temperature, from 300 to 600 K, for a step of 40 meV. Are twice as many up?", from: { T: 300, Delta_E: 40 }, to: { T: 600, Delta_E: 40 }, tell: "Not quite: 32% instead of 18%. The upper level can never hold more than half, so it fills more and more slowly as it gets near that." },
    { ask: "Make the step tiny compared with the heat. Do most of them go up?", from: { T: 600, Delta_E: 40 }, to: { T: 600, Delta_E: 2 }, tell: "No, only up to about half. The lower level is always a little more likely, so the best that heat can do is to share them out evenly." },
    { ask: "Double both the step and the temperature. What changes?", from: { T: 300, Delta_E: 25 }, to: { T: 600, Delta_E: 50 }, tell: "Nothing in the numbers. Only the step divided by the temperature counts." },
  ],
};

export const CHEMISTRY = [zero, first, second, zeroHalf, secondHalf, pairs, overHill, tenDegrees, busy, opposed, salt, phCube, weak, buffer, cell, nernst, plating, dilution, leaking, freezing, boiling, osmosis, balloon, pot, capillary, gibbs, bonds, dimer, levels];
