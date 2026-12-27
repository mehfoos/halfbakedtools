// Solutions, gases, phases and the energy of reactions.
import { arrow, area, axes, box, dot, line, n, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
const framed = (x: number, y: number, w: number, h: number, cls: string): string => rect(x, y, w, h, cls) + box(x, y, w, h, "pp-frame");
/** k places spread evenly over a rectangle, without a visible pattern. */
const spread = (k: number, x: number, y: number, w: number, h: number, from = 0): Pt[] => Array.from({ length: k }, (_, i) => [x + ((0.2 + (i + from) * 0.7549) % 1) * w, y + ((0.3 + (i + from) * 0.5698) % 1) * h]);
const dots = (at: Pt[], r: number, cls: string): string => at.map(([x, y]) => dot(x, y, r, cls)).join("");
/** An open vessel that stands on y, with liquid up to h. */
const beaker = (x: number, y: number, w: number, h: number, top: number): string => rect(x, y - h, w, h, "pp-water") + line(x, y - h, x + w, y - h, "pp-line") + path([[x, top], [x, y], [x + w, y], [x + w, top]], "pp-ground");
/** Where a point is after a path u between two walls a width w apart. */
const fold = (u: number, w: number): number => { const m = ((u % (2 * w)) + 2 * w) % (2 * w); return m <= w ? m : 2 * w - m; };
const clip = (pts: Pt[], top: number, foot: number): Pt[] => pts.filter(([, y]) => y >= top && y <= foot);
const D = "Δ", half = "½", kJ = (x: number, d = 0): string => `${x.toFixed(d).replace("-", "−")} kJ`;
export const R = 8.314; // J/(mol K)

// ---------- concentration ----------
export const DILUTE = { particles: 12, V: [60, 120] as Pt }; // as many in both, and twice the volume
const dilute: Picture = {
  entries: ["dilution", "molarity"], title: "More water, the same amount dissolved", w: 360, h: 206, still: 0,
  alt: "Two beakers with twelve dissolved particles each. The second holds twice as much liquid. A small frame of one size holds four particles in the first and two in the second.",
  caption: "Water was added to the first solution until its volume was twice as large. Both beakers hold the same dissolved amount, 12 dots. The same small frame now catches 2 of them where it caught 4, so the concentration (the molarity) is half as large. C times V has not changed. Only water was added, and nothing reacted.",
  draw() {
    const y = 160, w = 104, one = (x: number, h: number): string => beaker(x, y, w, h, 22) + range(0, 2, 2).flatMap((r) => range(0, 3, 3).map((c) => dot(x + 13 + c * 26 + (r % 2 ? 3 : -3), y - h + (h * (r + 0.5)) / 3, 4.5, "pp-b pp-full"))).join("");
    const [h, H] = DILUTE.V;
    return one(30, h) + one(226, H) + box(30 + 52, y - 60, 52, 40, "pp-dashed") + box(226 + 52, y - 80, 52, 40, "pp-dashed") + arrow(150, 90, 210, 90, "pp-a") + text(180, 78, "+ water")
      + text(82, 181, `${sym("V", "1")}, ${sym("C", "1")}`) + text(278, 181, `${sym("V", "2")} = 2${sym("V", "1")}`) + text(278, 200, `${sym("C", "2")} = ${half}${sym("C", "1")}`);
  },
};
export const GAS_SHARE = { P: 6, C: 5 }; // dots in the gas and in the liquid of the first vessel: both double in the second
const fizz: Picture = {
  entries: ["henrys-law"], title: "Twice the pressure, twice as much dissolved", w: 360, h: 204, still: 0,
  alt: "Two closed vessels with gas above a liquid. The second has twice as many gas molecules above the liquid and twice as many in it. Columns beside the vessels show the pressure and the concentration, both twice as high.",
  caption: "Each vessel has been left until as many molecules leave the liquid each second as enter it. With twice the pressure P_g of the gas above, twice as much of it is dissolved. Open the bottle, and the pressure of the gas drops: the extra gas comes out as bubbles. The two are at one temperature, only a little of the gas dissolves, and the gas does not react with the liquid.",
  draw() {
    const one = (x: number, k: number, s: string): string => rect(x, 94, 96, 74, "pp-water") + dots(spread(GAS_SHARE.P * k, x + 8, 28, 80, 58, 3), 4, "pp-b pp-full") + dots(spread(GAS_SHARE.C * k, x + 8, 104, 80, 56), 4, "pp-b pp-full") + box(x, 18, 96, 150, "pp-frame") + line(x, 94, x + 96, 94, "pp-line")
      + framed(x + 106, 94 - 30 * k, 16, 30 * k, "pp-area") + text(x + 127, 90, `${s}${sym("P", "g")}`, "start") + framed(x + 106, 168 - 30 * k, 16, 30 * k, "pp-area-b") + text(x + 127, 164, `${s}${sym("C", "g")}`, "start");
    return one(14, 1, "") + one(192, 2, "2") + text(62, 190, "gas above the liquid", "middle", "pp-small") + text(240, 190, "twice as much gas", "middle", "pp-small");
  },
};

// ---------- gases ----------
/** Molecules of two gases in the same places and directions. Those of gas B are four times as heavy, so they go half as fast. The numbers were picked so that they come out at even times and none goes back. */
export const LEAK = { N: 22, W: 120, H: 66, r: 3, gap: 5, far: 150, loop: 8.1, seed: [20.55, 3.4906] as Pt };
type Mover = { x: number; y: number; vx: number; vy: number; out: number };
export const LEAKERS: Mover[] = Array.from({ length: LEAK.N }, (_, i) => {
  const { W, H, r, gap, seed } = LEAK, v = 45 + ((i * seed[0]) % 53), a = i * 2.4 + seed[1], vx = v * Math.cos(a), vy = v * Math.sin(a), s = Math.abs(vx), x = ((0.2 + i * 0.7549) % 1) * W, y = ((0.3 + i * 0.5698) % 1) * H;
  let out = 99;
  for (let t = (vx > 0 ? W - x : W + x) / s; t < 40; t += (2 * W) / s) if ([t, t + (2 * r) / s].every((u) => Math.abs(fold(y + vy * u, H) - H / 2) < gap) && Math.abs(vy / s) < 3) { out = t; break; }
  return { x, y, vx, vy, out };
});
/** Where a molecule is, from the inner corner of its box, after s seconds at the speed of gas A. */
export function leaking({ x, y, vx, vy, out }: Mover, s: number): Pt {
  const { W, H, r, far } = LEAK, past = (s - out) * Math.abs(vx);
  return [s < out ? fold(x + vx * s, W) : past < 2 * r ? W + past : W + 2 * r + fold(past - 2 * r, far), fold(y + vy * s, H)];
}
const leak: Picture = {
  entries: ["effusion-graham"], title: "Light gas leaks out faster", w: 360, h: 228, still: 8, loop: LEAK.loop,
  alt: "Two boxes of gas, each with a tiny hole into an empty chamber. The light molecules move twice as fast as the heavy ones. When six light molecules have come out, only three heavy ones have.",
  caption: "Both gases are at the same temperature and pressure. A molecule of B has four times the mass of one of A, so it moves half as fast on average and takes twice as long to find the hole. The rate at which B leaks out is half that of A. The hole is tiny and leads into a vacuum. Collisions between molecules are left out.",
  draw(t) {
    const { W, H, r } = LEAK, one = (y: number, s: number, rad: number, cls: string, name: string, rate: string): string => {
      const x = 12, w = W + 2 * r, h = H + 2 * r, m = y + h / 2, end = x + w + LEAK.far + 2 * r, gone = LEAKERS.filter((q) => q.out <= s).length;
      return path([[x + w, m - 8], [x + w, y], [x, y], [x, y + h], [x + w, y + h], [x + w, m + 8]], "pp-ground") + path([[x + w, y], [end, y], [end, y + h], [x + w, y + h]], "pp-line") + LEAKERS.map((q) => { const [a, b] = leaking(q, s); return dot(x + r + a, y + r + b, rad, cls); }).join("")
        + text(x, y - 8, name, "start") + text(end, y - 8, `rate ${rate}`, "end") + text(end + 10, m + 5, `${gone} out`, "start");
    };
    return one(26, t, 2.6, "pp-b pp-full", `gas A, molar mass ${sym("M", "A")}`, sym("r", "A")) + one(140, t / 2, 3.4, "pp-a pp-full", `gas B, ${sym("M", "B")} = 4${sym("M", "A")}`, `${sym("r", "B")} = ${half}${sym("r", "A")}`);
  },
};
/** Z of a van der Waals gas at the temperature k T_B, for b/V_m = x, and the pressure there in units of a/b². */
export const realZ = (k: number, x: number): number => 1 / (1 - x) - x / k;
export const realP = (k: number, x: number): number => k * realZ(k, x) * x;
const realGas: Picture = {
  entries: ["compressibility-factor", "boyle-temperature-van-der-waals"], title: "How far from an ideal gas?", w: 360, h: 226, still: 0,
  alt: "Z against pressure for one gas at three temperatures. The level line Z = 1 is the ideal gas. At half the Boyle temperature the curve dips well below it, at the Boyle temperature it starts level and hardly leaves it, and at twice that temperature it rises.",
  caption: "Z = 1 means that the gas takes up as much room as an ideal gas would. Below the Boyle temperature T_B the molecules pull each other closer at moderate pressure, and Z drops below 1. Above T_B the room that they take up themselves wins. At T_B the two balance, and the curve starts out level. The curves are for a van der Waals gas, and the upright scale begins at 0.8.",
  draw() {
    const gx = 46, gy = 196, X = (p: number): number => gx + p * 2000, Y = (z: number): number => gy - (z - 0.8) * 660, curve = (k: number): Pt[] => range(0, 0.4, 200).map((x): Pt => [realP(k, x), realZ(k, x)]).filter(([p]) => p <= 0.125).map(([p, z]) => [X(p), Y(z)]);
    return axes(gx, gy, 280, 184, sym("P"), sym("Z")) + line(gx, Y(1), X(0.125), Y(1), "pp-line pp-dash") + text(gx - 6, Y(1) + 5, "1", "end") + text(gx - 6, gy + 2, "0.8", "end") + text(X(0.125) - 4, Y(1) + 18, "ideal gas", "end")
      + path(curve(0.5), "pp-a") + path(curve(1), "pp-b") + path(curve(2), "pp-c pp-dots") + text(X(0.125) + 5, Y(1.034) + 1, `2${sym("T", "B")}`, "start") + text(X(0.125) + 5, Y(1.014) + 7, sym("T", "B"), "start") + text(X(0.07) - 6, Y(0.875) + 12, `${half}${sym("T", "B")}`, "end");
  },
};
/** Share of the largest gain: the entropy of mixing for each mole of the mixture, in units of R ln 2. */
export const mixed = (x: number): number => (x <= 0 || x >= 1 ? 0 : -(x * Math.log(x) + (1 - x) * Math.log(1 - x)) / Math.LN2);
const mixing: Picture = {
  entries: ["entropy-of-mixing"], title: "Equal parts mix up the most", w: 360, h: 226, still: 0,
  alt: "A curve like a hill shows the gain in entropy against the mole fraction of gas A, from 0 to 1. It is highest in the middle. Below it, three boxes of twenty molecules hold two, ten and eighteen of A.",
  caption: "The curve gives the entropy gained when two ideal gases mix, for the same total amount n at every point. It is largest for equal parts, where it is nR ln 2. A small share of a second gas already gives a good part of that: with 1 in 10 it is nearly half. Both gases have the same temperature and pressure before they mix.",
  draw() {
    const gx = 40, gy = 132, w = 280, at = (x: number): Pt => [gx + x * w, gy - mixed(x) * 100], order = [7, 18, 2, 13, 5, 10, 16, 0, 9, 14, 3, 19, 6, 11, 1, 17, 8, 12, 4, 15];
    return axes(gx, gy, 306, 120, "", "") + text(gx + 9, 22, `${D}${sym("S", "mix")}`, "start") + path(range(0, 1, 80).map(at), "pp-a") + [0.1, 0.5, 0.9].map((x) => {
      const [X, Y] = at(x);
      return line(X, Y, X, 146, "pp-thin pp-dash") + dot(X, Y, 4.5, "pp-a pp-full") + box(X - 32, 146, 64, 50, "pp-frame") + order.map((o, i) => dot(X - 25.6 + (i % 5) * 12.8, 152.5 + Math.floor(i / 5) * 12.3, 4, o < 20 * x ? "pp-b pp-full" : "pp-nut")).join("") + text(X, 216, `${x === 0.1 ? `${sym("X", "A")} = ` : ""}${x}`);
    }).join("") + text(at(0.5)[0], 24, `${sym("n")}${sym("R")} ln 2`);
  },
};
/** The van der Waals equation in units of the critical values, and the pressure at which liquid and vapour stay side by side at 0.9 T_c (equal areas above and below the level line). */
export const vdw = (T: number, V: number): number => (8 * T) / (3 * V - 1) - 3 / V ** 2;
export const BOIL = { T: 0.9, P: 0.647, liquid: 0.6034, vapour: 2.3488 };
const critical: Picture = {
  entries: ["critical-temperature-van-der-waals", "critical-pressure-van-der-waals", "critical-volume-van-der-waals", "van-der-waals-equation"], title: "The point where liquid and gas become one", w: 360, h: 232, still: 0,
  alt: "Pressure against molar volume at three temperatures. The lowest curve has a level piece where liquid and vapour are together. The curve at the critical temperature is level at one point only. The highest curve falls all the way.",
  caption: "Each curve is one mole of a van der Waals gas being squeezed at one temperature. Below T_c the squeezed gas turns to liquid along the level piece, at one pressure. There the equation itself gives the dotted wiggle, which is replaced by the level line. At T_c the level piece has shrunk to a point, at V_c = 3b and P_c. Above T_c there is none, and the gas cannot be made liquid by pressure alone. V_m is the volume V of one mole, n = 1. No curve can pass the dashed line at b, the volume that the molecules take away from one another.",
  draw() {
    const gx = 40, gy = 194, X = (V: number): number => gx + V * 74, Y = (P: number): number => gy - P * 84, curve = (T: number, a = 0.4, b = 4.1): Pt[] => clip(range(a, b, 400).map((V) => [X(V), Y(vdw(T, V))]), 18, gy), { T, P, liquid, vapour } = BOIL;
    return axes(gx, gy, 312, 184, "", "") + text(gx - 8, 20, sym("P"), "end") + text(346, gy + 17, sym("V", "m")) + line(gx, Y(1), X(1), Y(1), "pp-thin pp-dash") + line(X(1), gy, X(1), Y(1), "pp-thin pp-dash") + line(X(1 / 3), gy + 5, X(1 / 3), 18, "pp-line pp-dash") + text(X(1 / 3), gy + 21, sym("b")) + text(X(1), gy + 21, `${sym("V", "c")} = 3${sym("b")}`) + text(gx - 6, Y(1) + 5, sym("P", "c"), "end")
      + path(curve(1.12), "pp-c") + path(curve(1), "pp-b") + path(curve(T, 0.4, liquid), "pp-a") + path(curve(T, liquid, vapour), "pp-a pp-dots") + line(X(liquid), Y(P), X(vapour), Y(P), "pp-a") + path(curve(T, vapour, 4.1), "pp-a") + dot(X(1), Y(1), 5, "pp-b pp-full")
      + text(X(1.75), Y(1.3), `above ${sym("T", "c")}`, "start") + text(X(1.12), Y(1) - 8, sym("T", "c"), "start", "pp-on") + text(X(2.55), Y(0.2), `below ${sym("T", "c")}`, "start") + text(X(1.72), Y(0.647) + 20, "liquid + vapour", "middle", "pp-small pp-on");
  },
};

// ---------- the vapour above a solution ----------
export const JAR = { XA: 0.8, vapour: 15 };
const jars: Picture = {
  entries: ["raoults-law", "vapour-pressure-lowering"], title: "A share of the liquid, the same share of the vapour pressure", w: 360, h: 212, still: 0,
  alt: "Two closed jars. In the first all particles of the liquid are of A, and fifteen are in the vapour. In the second one in five particles of the liquid is something else, and twelve of A are in the vapour. The column for the pressure is one fifth lower.",
  caption: "On the right one particle in five is a dissolved substance that does not evaporate. So 4 in 5 are A, X_A = 0.8, and the vapour pressure of A is 0.8 of what it is above the pure liquid. The missing fifth is the lowering of the vapour pressure. It does not matter what the other particles are, as long as the solution behaves as an ideal one. Both jars are at the same temperature. In the formula for the lowering, x_solute is 0.2 here, and P_A is the vapour pressure of the whole solution.",
  draw() {
    const g = 166, one = (x: number, share: number): string => rect(x, g - 45, 112, 45, "pp-water") + range(0, 2, 2).flatMap((r) => range(0, 9, 9).map((c) => { const X = x + 8 + c * 10.6, Y = g - 37.5 + r * 15; return share < 1 && (c * 3 + r * 4 + 1) % 5 === 0 ? box(X - 4.5, Y - 4.5, 9, 9, "pp-b pp-full") : dot(X, Y, 4.3, "pp-nut"); })).join("")
      + dots(spread(JAR.vapour * share, x + 9, 25, 94, 86, 5), 4.3, "pp-nut") + box(x, 16, 112, g - 16, "pp-frame") + line(x, g - 45, x + 112, g - 45, "pp-line") + box(x + 122, g - 100, 18, 100, "pp-dashed") + framed(x + 122, g - 100 * share, 18, 100 * share, "pp-area");
    return one(16, 1) + one(196, JAR.XA) + text(72, 188, "pure A") + text(252, 188, `${sym("X", "A")} = ${JAR.XA}`) + text(147, 188, sym("P", "pure")) + text(327, 188, sym("P", "A"));
  },
};
export const PAIR = { A: 1, B: 0.5, at: 0.4 }; // vapour pressures of the pure liquids, and the mixture that is marked
const twoLiquids: Picture = {
  entries: ["vapour-pressure-two-volatile", "raoults-law"], title: "Two liquids share the vapour", w: 360, h: 230, still: 0,
  alt: "Pressure against the mole fraction of A in the liquid. The part of A rises in a straight line from nothing, the part of B falls in a straight line to nothing. Added on top of each other they give a straight line from the pressure of pure B to that of pure A.",
  caption: "From left to right the liquid holds more A and less B. Each gives vapour in proportion to its own mole fraction, and the two parts, stacked here, add up to the vapour pressure of the solution. It always lies between those of the pure liquids. The marked mixture has X_A = 0.4. This is for an ideal solution at one temperature.",
  draw() {
    const gx = 62, gy = 186, w = 232, k = 150, Y = (p: number): number => gy - p * k, x = gx + PAIR.at * w, a = PAIR.at * PAIR.A, sum = a + (1 - PAIR.at) * PAIR.B;
    return area([[gx, gy], [gx + w, Y(PAIR.A)], [gx + w, gy]]) + area([[gx, gy], [gx, Y(PAIR.B)], [gx + w, Y(PAIR.A)]], "pp-area-b") + line(gx, gy, gx + w, gy, "pp-line") + line(gx, gy, gx, 22, "pp-thin") + line(gx + w, gy, gx + w, 22, "pp-thin") + line(gx, gy, gx + w, Y(PAIR.A), "pp-a") + line(gx, Y(PAIR.B), gx + w, Y(PAIR.A), "pp-b")
      + line(x, gy, x, Y(a), "pp-a pp-dash") + line(x, Y(a), x, Y(sum), "pp-b pp-dash") + dot(x, Y(sum), 5, "pp-b pp-full") + text(x + 8, Y(a / 2) + 2, `${sym("X", "A")}${sym("P", "pure,A")}`, "start") + text(x - 7, Y(0.46), `${sym("X", "B")}${sym("P", "pure,B")}`, "end") + text(x - 10, Y(sum) - 10, sym("P", "solution"), "end")
      + text(gx - 6, Y(PAIR.B) + 5, sym("P", "pure,B"), "end") + text(gx + w + 6, Y(PAIR.A) + 5, sym("P", "pure,A"), "start") + text(gx, gy + 18, "only B") + text(gx + w, gy + 18, "only A") + text(gx + w / 2, gy + 22, `${sym("X", "A")} →`);
  },
};
export const SALTS = [["sugar", 1, 0], ["table salt", 1, 1], ["calcium chloride", 1, 2]] as const; // pieces with a plus and with a minus from one unit; sugar has no charge
const pieces: Picture = {
  entries: ["vant-hoff-factor", "freezing-point-depression"], title: "Counting the pieces, not the units", w: 360, h: 238, still: 0,
  alt: "Three beakers with four units dissolved in each. Sugar gives four particles, table salt eight and calcium chloride twelve. Below, bars hang down from the freezing point of pure water, one, two and three steps long.",
  caption: "The same amount is dissolved in the same mass of water each time: 4 units. A sugar molecule stays whole. A unit of table salt splits into 2 ions, and one of calcium chloride into 3. As long as the solution is dilute, the freezing point falls in proportion to the number of particles. In real solutions some ions stay in pairs, so the measured i is a little below 2 or 3. The signs show only which ions are positive and which negative.",
  draw() {
    const g = 100, y = 146;
    return line(8, y, 352, y, "pp-line pp-dash") + SALTS.map(([name, plus, minus], k) => {
      const x = 14 + k * 118, i = plus + minus, at = range(0, i - 1, Math.max(1, i - 1)).slice(0, i).flatMap((r) => [0, 1, 2, 3].map((c): [Pt, boolean] => [[x + 13 + c * 22 + (r % 2 ? 5 : 0), 65 + (r - (i - 1) / 2) * 20 + (c % 2 ? 2 : -2)], (c + r) % i === 0]));
      return beaker(x, g, 96, 70, 16) + at.map(([[X, Y], first]) => (minus ? dot(X, Y, 7, "pp-nut") + (first ? dot(X, Y, 7, "pp-b") + line(X, Y - 3.5, X, Y + 3.5, "pp-line") : "") + line(X - 3.5, Y, X + 3.5, Y, "pp-line") : dot(X, Y, 7, "pp-block"))).join("")
        + text(x + 48, 119, name) + text(x + 48, 138, `${sym("i")} = ${i}`) + framed(x + 14, y, 20, 22 * i, "pp-area") + text(x + 41, y + 11 * i + 7, `${i > 1 ? i : ""}${D}${sym("T", "f")}`, "start");
    }).join("") + text(14, 228, "below the freezing point of pure water", "start", "pp-small");
  },
};
/** Water with a mole fraction x of dissolved particles, all energies in J/mol: heats of melting and boiling from the records (6010 and 40 700), and both transitions at normal pressure. */
export const BRINE = { x: 0.12, Tf: 273.15, Tb: 373.15, fus: 6010, vap: 40700 };
export const lowered = (T: number): number => R * T * Math.log(1 - BRINE.x); // chemical potential of the water, compared with pure water
const S_f = BRINE.fus / BRINE.Tf, S_b = BRINE.vap / BRINE.Tb, drop = -R * Math.log(1 - BRINE.x);
export const SHIFT = { freeze: (S_f * BRINE.Tf) / (S_f + drop), boil: (S_b * BRINE.Tb) / (S_b - drop) }; // where the lines of ice and of vapour meet that of the solution
const brine: Picture = {
  entries: ["freezing-point-depression", "boiling-point-elevation", "cryoscopic-constant", "ebullioscopic-constant"], title: "Why a solution freezes colder and boils hotter", w: 360, h: 232, still: 0,
  alt: "Lines for ice, liquid water and vapour against temperature. The line of the solution lies a little below that of pure water. So it meets the gently sloping line of ice further left, and the steep line of vapour a little further right.",
  caption: "Each line is the chemical potential of water in one form, counted from that of pure liquid water. Water goes over to the form where it is lowest, so the lowest line wins. Dissolving something that stays out of the ice and out of the vapour lowers the line of the liquid, but not theirs. So the liquid wins over a wider range at both ends. The line of vapour is steep, because boiling takes much heat, and the shift there is small. This is to scale for water, with constant heats of melting and boiling and a very strong solution, so that the shifts can be seen.",
  draw() {
    const X = (T: number): number => 26 + (T - 240) * 2.12, Y = (m: number): number => 88 - m / 15, foot = 182, { Tf, Tb } = BRINE, at = (f: (T: number) => number, a: number, b: number): Pt[] => clip(range(a, b, 400).map((T) => [X(T), Y(f(T))]), 20, foot - 12);
    const mark = (a: number, b: number, s: string, ya: number, yb: number): string => line(X(a), Y(ya), X(a), foot, "pp-thin pp-dash") + line(X(b), Y(yb), X(b), foot, "pp-thin pp-dash") + rect(Math.min(X(a), X(b)), foot, Math.abs(X(b) - X(a)), 8, "pp-area-b") + line(X(a), foot, X(a), foot + 8, "pp-line") + line(X(b), foot, X(b), foot + 8, "pp-line") + text((X(a) + X(b)) / 2, foot + 25, `${D}${sym("T", s)}`);
    return arrow(20, foot, 352, foot, "pp-thin", 7) + text(346, foot + 17, sym("T")) + mark(Tf, SHIFT.freeze, "f", 0, lowered(SHIFT.freeze)) + mark(Tb, SHIFT.boil, "b", 0, lowered(SHIFT.boil)) + path(at(() => 0, 240, 392), "pp-line pp-dash") + path(at(lowered, 240, 392), "pp-a") + path(at((T) => S_f * (T - Tf), 240, 392), "pp-c") + path(at((T) => S_b * (Tb - T), 340, 392), "pp-b")
      + text(X(324), Y(0) - 7, "pure water") + text(X(330), Y(lowered(330)) + 19, "solution") + text(X(250), Y(-509) + 20, "ice") + text(X(360), 34, "vapour", "end") + text(X(302), 34, "ice") + text(26, 226, `lowest line: ice, then water, then vapour`, "start", "pp-small");
  },
};
export const OSMOSIS = { start: 104, rise: 44, tau: 1.3 };
const osmosis: Picture = {
  entries: ["osmotic-pressure"], title: "Water pushes in until the pressure stops it", w: 360, h: 236, still: 5, loop: 7,
  alt: "A U-shaped tube with a membrane in the middle, pure water on the left and a solution on the right. Water flows through the membrane, the right side rises and the left side falls, until a fixed difference in height is left.",
  caption: "The membrane lets water through and holds the dissolved particles back. Water flows into the solution, and the liquid on that side rises. It stops when the extra column, of height h, presses back with the osmotic pressure: Π = ρgh, where ρ is the density of the solution and g the acceleration due to gravity. In a dilute solution, twice as many particles in each litre at the end need twice the pressure. At body temperature, 0.30 mol of sugar in a litre gives 7.6 atm, enough to hold up a column of water nearly 80 metres high.",
  draw(t) {
    const e = 1 - Math.exp(-t / OSMOSIS.tau), up = OSMOSIS.start - OSMOSIS.rise * e, down = OSMOSIS.start + OSMOSIS.rise * e, [a, b, c, d] = [84, 134, 214, 264] as const, foot = 212, bend = 172, mid = (b + c) / 2;
    return area([[a, down], [b, down], [b, bend], [mid, bend], [mid, foot], [a, foot]], "pp-water") + area([[c, up], [d, up], [d, foot], [mid, foot], [mid, bend], [c, bend]], "pp-water") + area([[c, up], [d, up], [d, foot], [mid, foot], [mid, bend], [c, bend]]) + path([[a, 14], [a, foot], [d, foot], [d, 14]], "pp-ground") + path([[b, 14], [b, bend], [c, bend], [c, 14]], "pp-ground") + line(a, down, b, down, "pp-line") + line(c, up, d, up, "pp-line") + line(mid, bend, mid, foot, "pp-b pp-dots pp-thick")
      + range(0, 7, 7).map((i) => dot(c + 9 + ((i * 0.618 * 32) % 32), up + 10 + ((i + 0.3) / 8) * (foot - up - 14), 4, "pp-b pp-full")).join("") + dot(mid + 14, 203, 4, "pp-b pp-full") + dot(mid + 29, 193, 4, "pp-b pp-full") + (e < 0.93 ? arrow(mid - 8 - 30 * (1 - e), 186, mid + 8 + 6 * (1 - e), 186, "pp-a", 8) : "")
      + line(a - 6, down, a, down, "pp-line") + text(a - 10, 70, "pure", "end") + text(a - 10, 88, "water", "end") + text(d + 10, foot - 24, "solution,", "start") + text(d + 10, foot - 6, `molarity ${sym("M")}`, "start") + text(mid, 229, "membrane", "middle", "pp-small") + (e > 0.2 ? line(b, down, 290, down, "pp-thin pp-dash") + line(d, up, 290, up, "pp-thin pp-dash") + span(290, down, 290, up, "", 1) + (e > 0.95 ? text(298, (up + down) / 2 + 5, sym("h"), "start") : "") : "");
  },
};

// ---------- phases ----------
/** Water near its triple point: 611 Pa at 273.16 K (University Physics 2, section 1.5: 611.2 Pa). The curve of the liquid goes through 872.3 Pa at 5 °C (University Physics 2, table of vapour pressures), and that of ice uses the heat of melting as well. */
export const TRIPLE = { T: 273.16, P: 611, boil: Math.log(872.3 / 611) / (1 / 273.16 - 1 / 278.15) };
export const coexist = (T: number): number => TRIPLE.P * Math.exp((TRIPLE.boil + (T < TRIPLE.T ? BRINE.fus / R : 0)) * (1 / TRIPLE.T - 1 / T));
const phases: Picture = {
  entries: ["gibbs-phase-rule", "phase-equilibrium-condition", "clapeyron-equation"], title: "Areas, lines and a point", w: 360, h: 232, still: 0,
  alt: "Pressure against temperature for water, with areas for ice, water and vapour. Three lines between them meet at one point. In an area one can move in all directions, on a line only along it, and at the point not at all.",
  caption: "Inside an area there is one phase, and you can choose temperature and pressure freely: f = 2. On a line two phases stay side by side, because both have the same chemical potential. If you choose the temperature, the pressure is fixed: f = 1. All three meet only at the triple point, f = 0. A line is steeper the more heat the change takes and the less the volume changes. Between ice and water it looks upright here; in fact it leans very slightly backwards. This is to scale for pure water.",
  draw() {
    const gx = 34, gy = 196, X = (T: number): number => gx + (T - 262) * 13, Y = (P: number): number => gy - P * 0.112, { T, P } = TRIPLE, vap = range(T, 284, 40).map((q): Pt => [X(q), Y(coexist(q))]), sub = range(262, T - 1e-6, 40).map((q): Pt => [X(q), Y(coexist(q))]), v = 280.4, w = 279.5, [a, b, c] = [X(v), Y(coexist(v)), Math.atan2(Y(coexist(v + 0.5)) - Y(coexist(v - 0.5)), 13)];
    const [p, q] = [X(w), Y(420)];
    return area([[gx, gy], ...sub, ...vap, [X(284), gy]], "pp-area-b") + area([...vap, [X(284), 18], [X(T), 18]], "pp-water") + axes(gx, gy, 312, 184, sym("T"), sym("P")) + path(sub, "pp-a") + path(vap, "pp-a") + line(X(T), Y(P), X(T), 18, "pp-a") + dot(X(T), Y(P), 5.5, "pp-b pp-full")
      + text(X(267), 78, "ice") + text(X(276.2), 46, "water") + text(X(272), gy - 22, "vapour") + text(X(T) - 10, Y(P) - 10, `${sym("f")} = 0`, "end") + [0, 1, 2, 3].map((i) => arrow(p + 5 * Math.cos((i * Math.PI) / 2), q + 5 * Math.sin((i * Math.PI) / 2), p + 21 * Math.cos((i * Math.PI) / 2), q + 21 * Math.sin((i * Math.PI) / 2), "pp-line", 7)).join("") + dot(p, q, 4, "pp-b pp-full") + text(p + 26, q + 5, `${sym("f")} = 2`, "start")
      + arrow(a, b, a + 26 * Math.cos(c), b + 26 * Math.sin(c), "pp-b", 9) + arrow(a, b, a - 26 * Math.cos(c), b - 26 * Math.sin(c), "pp-b", 9) + dot(a, b, 4.5, "pp-b pp-full") + text(a - 14, b - 16, `${sym("f")} = 1`, "end") + text(X(T), gy + 18, "0.01 °C", "middle", "pp-small");
  },
};
/** Vapour pressure of water in kPa, from the boiling point at sea level and the heat of evaporation in the records. Denver is the example of the record. */
export const HILL = { sea: 101.3, denver: 83.4 };
export const steam = (T: number): number => HILL.sea * Math.exp((BRINE.vap / R) * (1 / BRINE.Tb - 1 / T));
export const boilsAt = (P: number): number => 1 / (1 / BRINE.Tb - (R / BRINE.vap) * Math.log(P / HILL.sea));
const hill: Picture = {
  entries: ["clausius-clapeyron", "clausius-clapeyron-exponential", "clausius-clapeyron-slope"], title: "Why water boils sooner on a mountain", w: 360, h: 232, still: 0,
  alt: "The vapour pressure of water climbs ever more steeply with temperature. A level line for the air pressure at sea level meets it at 100 degrees. A lower line, for the air pressure in Denver, meets it at about 94 and a half degrees.",
  caption: "The curve is the vapour pressure of water. Water boils where it reaches the pressure of the air around it. Denver lies high above the sea, so the air there presses less, and water boils at about 94.5 °C. Food takes longer to cook in it. The curve gets steeper as it climbs: near 100 °C the pressure rises by about 3.6 kPa for each degree. The curve takes the heat of evaporation as the same at all these temperatures.",
  draw() {
    const gx = 44, gy = 192, X = (T: number): number => gx + (T - 343.15) * 7, Y = (P: number): number => gy - P * 1.25, T2 = boilsAt(HILL.denver), meet = (T: number, P: number, cls: string): string => line(gx, Y(P), 350, Y(P), cls) + line(X(T), Y(P), X(T), gy, cls) + dot(X(T), Y(P), 5, "pp-b pp-full");
    return axes(gx, gy, 308, 180, "", sym("P")) + meet(BRINE.Tb, HILL.sea, "pp-line pp-dash") + meet(T2, HILL.denver, "pp-line pp-dots") + path(range(343.15, 383.15, 60).map((T) => [X(T), Y(steam(T))]), "pp-a") + dot(X(BRINE.Tb), Y(HILL.sea), 5, "pp-b pp-full") + dot(X(T2), Y(HILL.denver), 5, "pp-b pp-full")
      + text(gx + 8, Y(HILL.sea) - 7, "sea level, 101.3 kPa", "start") + text(gx + 8, Y(HILL.denver) + 17, "Denver, 83.4 kPa", "start") + text(gx - 6, Y(HILL.sea) + 3, sym("P", "1"), "end") + text(gx - 6, Y(HILL.denver) + 9, sym("P", "2"), "end") + text(X(BRINE.Tb) + 2, gy + 18, "100 °C", "start", "pp-small") + text(X(T2) + 2, gy + 18, "94.5 °C", "end", "pp-small") + text(X(BRINE.Tb) + 20, gy + 35, sym("T", "1")) + text(X(T2) - 20, gy + 35, sym("T", "2")) + text(gx, gy + 18, "70 °C", "middle", "pp-small");
  },
};

// ---------- liquids and crystals ----------
export const TUBES = [1, 2, 4].map((k) => ({ r: 12 / k, h: 36 * k }));
const tubes: Picture = {
  entries: ["capillary-rise"], title: "The thinner the tube, the higher the water", w: 360, h: 236, still: 0,
  alt: "Three upright glass tubes stand in a dish of water. Each is half as wide as the one before, and the water stands twice as high in it.",
  caption: "Water clings to clean glass and climbs up the wall until the weight of the raised column balances the pull at its edge. In a tube of half the radius it stands twice as high, so h goes with 1/r. The heights are measured from the water outside to the bottom of the curved surface. The drawing is to scale for water in clean glass tubes with inside radii of about 2.2, 1.1 and 0.55 mm.",
  draw() {
    const g = 190, bed = 220;
    return rect(18, g, 324, bed - g, "pp-water") + path([[18, g - 12], [18, bed], [342, bed], [342, g - 12]], "pp-ground") + TUBES.map(({ r, h }, i) => {
      const x = 74 + i * 104, y = g - h, s = ["", "2", "4"][i]!;
      return `<path d="M${n(x - r)} ${bed - 8}V${n(y - r)}A${n(r)} ${n(r)} 0 0 0 ${n(x + r)} ${n(y - r)}V${bed - 8}z" class="pp-water"/><path d="M${n(x - r)} ${n(y - r)}A${n(r)} ${n(r)} 0 0 0 ${n(x + r)} ${n(y - r)}" class="pp-a"/>` + line(x - r, 26, x - r, bed - 8, "pp-line") + line(x + r, 26, x + r, bed - 8, "pp-line")
        + text(x, 18, `radius ${["", half, "¼"][i]}${sym("r")}`) + span(x + r + 14, g, x + r + 14, y, "") + text(x + r + 23, (g + y) / 2 + 5, `${s}${sym("h")}`, "start");
    }).join("") + line(18, g, 74 - 12, g, "pp-line") + line(74 + 12, g, 178 - 6, g, "pp-line") + line(178 + 6, g, 282 - 3, g, "pp-line") + line(282 + 3, g, 342, g, "pp-line");
  },
};
/** Atoms of a cubic cell: at the 8 corners, in the middle and on the 6 faces, each with the share that belongs to this cell. */
export const CELLS = [{ name: "simple", corner: 8, body: 0, face: 0 }, { name: "body-centred", corner: 8, body: 1, face: 0 }, { name: "face-centred", corner: 8, body: 0, face: 6 }];
export const inCell = (c: (typeof CELLS)[number]): number => c.corner / 8 + c.body + c.face / 2;
const cells: Picture = {
  entries: ["cubic-crystal-density"], title: "How many atoms belong to one cell?", w: 360, h: 226, still: 0,
  alt: "Three cubes with atoms marked as dots. The first has them at its corners only, the second also one in the middle, the third also one on each of its six faces. Below them the count gives 1, 2 and 4 atoms.",
  caption: "The crystal is made of such cubes, packed without gaps. An atom at a corner is shared by 8 cubes, so an eighth of it belongs to this one. An atom on a face is shared by 2 cubes, and one in the middle belongs to this cube alone. Adding the shares gives N_cell. The mass of that many atoms, divided by the volume a³, is the density. The dots mark only the middles of the atoms.",
  draw() {
    const s = 64, u = 24, v = 20, top = 44, p = (x: number) => (a: number, b: number, c: number): Pt => [x + a * s + b * u, top + s - c * s - b * v];
    return CELLS.map((cell, i) => {
      const x = 20 + i * 118, q = p(x), e = (A: Pt, B: Pt, cls: string): string => line(...A, ...B, cls), front: Pt[] = [q(0, 0, 0), q(1, 0, 0), q(1, 0, 1), q(0, 0, 1), q(0, 0, 0)], back: [Pt, Pt][] = [[q(0, 1, 0), q(1, 1, 0)], [q(0, 1, 0), q(0, 1, 1)], [q(0, 1, 0), q(0, 0, 0)]];
      const corners = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => q(a, b, c)))), faces: Pt[] = [q(0.5, 1, 0.5), q(0, 0.5, 0.5), q(0.5, 0.5, 0), q(1, 0.5, 0.5), q(0.5, 0.5, 1), q(0.5, 0, 0.5)], m = x + (s + u) / 2;
      return back.map(([A, B]) => e(A, B, "pp-thin pp-dash")).join("") + path(front, "pp-line") + path([q(0, 0, 1), q(0, 1, 1), q(1, 1, 1), q(1, 0, 1)], "pp-line") + path([q(1, 1, 1), q(1, 1, 0), q(1, 0, 0)], "pp-line") + dots(corners, 5.5, "pp-block") + (cell.face ? dots(faces, 5.5, "pp-a pp-full") : "") + (cell.body ? dot(...q(0.5, 0.5, 0.5), 6, "pp-b pp-full") : "")
        + text(m, 142, cell.name) + text(m, 164, `8 × ⅛${cell.body ? " + 1" : cell.face ? " + 6 × ½" : ""}`) + text(m, 188, `${sym("N", "cell")} = ${inCell(cell)}`);
    }).join("") + span(20, top + s + 12, 20 + s, top + s + 12, "") + text(20 + s + 14, top + s + 14, sym("a")) + text(180, 214, "corner: ⅛, face: ½, middle: 1", "middle", "pp-small");
  },
};

// ---------- the energy of reactions ----------
/** 3 NO₂ + H₂O → 2 HNO₃ + NO, with the enthalpies of formation of the example in the record, in kJ. */
export const ROUTE = { start: 3 * 33.2 - 285.83, end: 2 * -207.4 + 90.25 };
const route: Picture = {
  entries: ["enthalpy-of-reaction", "hesss-law", "gibbs-energy-of-reaction"], title: "By way of the elements", w: 360, h: 224, still: 0,
  alt: "Three levels of enthalpy. The elements are at the top, the starting substances lower and the products lowest. One way leads up from the starting substances to the elements and down to the products, another straight down.",
  caption: "Enthalpy depends only on the substances and their state, so every route has the same total. Take the starting substances apart into their elements, 186.23 kJ up, and build the products from these, 324.55 kJ down. The difference is the straight way, 138.32 kJ down. The heights are to scale for 3 mol of NO₂ and 1 mol of water under standard conditions. Gibbs energies of formation are used in the same way.",
  draw() {
    const Y = (h: number): number => 42 - h * 0.4, a = Y(ROUTE.start), b = Y(ROUTE.end);
    return line(20, Y(0), 340, Y(0), "pp-ground") + text(180, Y(0) - 10, "elements: N₂, O₂, H₂") + line(20, a, 140, a, "pp-ground") + line(140, a, 208, a, "pp-thin pp-dash") + text(72, a + 20, "3 NO₂ + H₂O") + line(172, b, 340, b, "pp-ground") + text(256, b + 20, "2 HNO₃ + NO")
      + arrow(40, a, 40, Y(0) + 2, "pp-c") + text(50, (a + Y(0)) / 2 + 5, `up ${kJ(-ROUTE.start, 2)}`, "start") + arrow(322, Y(0), 322, b - 2, "pp-b") + text(312, Y(0) + 40, `down ${kJ(-ROUTE.end, 2)}`, "end") + arrow(190, a, 190, b - 2, "pp-a") + text(200, a + 20, `${D}${sym("H", "rxn")} =`, "start") + text(200, a + 39, kJ(ROUTE.end - ROUTE.start, 2), "start") + arrow(8, 212, 8, 20, "pp-thin", 7) + text(18, 214, "enthalpy", "start", "pp-small");
  },
};
/** H₂ + Cl₂ → 2 HCl with the bond energies of the example in the record, in kJ/mol. */
export const BONDS = { broken: 436 + 243, formed: 2 * 432 };
const bonds: Picture = {
  entries: ["enthalpy-from-bond-energies"], title: "Break the old bonds, make the new ones", w: 360, h: 226, still: 0,
  alt: "Hydrogen and chlorine molecules are at a middle level of energy. A long arrow leads up to single atoms. A longer arrow leads down from the atoms to two hydrogen chloride molecules, which lie lower than the start.",
  caption: "For one mole of H₂ and one mole of Cl₂, pulling the old bonds apart costs 679 kJ. The new bonds in the two moles of HCl give 864 kJ back when they form. The difference, 185 kJ, comes out as heat, so ΔH is negative. This is a way of adding up, and the real reaction does not first turn everything into atoms. With average bond energies from a table the result is an estimate.",
  draw() {
    const Y = (E: number): number => 46 + (BONDS.broken - E) * 0.16, a = Y(0), top = Y(BONDS.broken), b = Y(BONDS.broken - BONDS.formed), H = (x: number, y: number): string => dot(x, y, 7, "pp-nut"), Cl = (x: number, y: number): string => dot(x, y, 11, "pp-block");
    return line(24, a, 146, a, "pp-ground") + H(40, a - 14) + H(54, a - 14) + Cl(90, a - 14) + Cl(112, a - 14) + text(84, a + 20, "H₂ + Cl₂") + line(92, top, 268, top, "pp-ground") + H(110, top - 14) + H(148, top - 14) + Cl(192, top - 14) + Cl(236, top - 14) + text(180, top + 20, "single atoms")
      + line(214, b, 336, b, "pp-ground") + H(248, b - 14) + Cl(266, b - 14) + H(296, b - 14) + Cl(314, b - 14) + text(280, b + 20, "2 HCl") + arrow(132, a, 132, top + 2, "pp-c") + text(122, (a + top) / 2 + 6, "+436 + 243 kJ", "end") + arrow(228, top, 228, b - 2, "pp-b") + text(238, (a + top) / 2 + 6, "−2 × 432 kJ", "start") + line(146, a, 212, a, "pp-thin pp-dash") + line(166, b, 214, b, "pp-thin pp-dash") + arrow(180, a, 180, b - 1, "pp-a") + text(188, (a + b) / 2 + 2, `${D}${sym("H")}`, "start", "pp-on");
  },
};

// ---------- which way, and how far ----------
export const WATER = { H: 44.01, S: 0.1188 }; // kJ and kJ/K for evaporating one mole, from the record
export const turning = WATER.H / WATER.S;
const drive: Picture = {
  entries: ["gibbs-energy-change", "equilibrium-temperature", "entropy-of-phase-change"], title: "When the entropy wins", w: 360, h: 232, still: 0,
  alt: "Two lines against temperature for water that evaporates. The enthalpy change is a level line, and temperature times the entropy change rises. They cross at about 370 kelvin. The gap between them is the change in Gibbs energy, positive on the left and negative on the right.",
  caption: "Evaporating water takes in heat, ΔH, and gains entropy. The entropy counts for more as T rises. The gap between the lines is ΔG. Left of the crossing ΔG is positive, and vapour at a pressure of 1 bar turns to water. Right of it ΔG is negative, and the water boils away. At the crossing neither wins: ΔH = TΔS, and water and vapour stay side by side. That is the boiling point, which these lines put at about 370 K. The lines are for one mole, taking ΔH and ΔS as the same throughout. The upright scale does not begin at zero.",
  draw() {
    const gx = 40, gy = 192, X = (T: number): number => gx + (T - 280) * 1.62, Y = (E: number): number => gy - (E - 30) * 6.6, S = (T: number): number => Y(WATER.S * T), L = Y(WATER.H), c = X(turning), g = 300, k = 440;
    return area([[X(280), L], [c, L], [X(280), S(280)]], "pp-area-b") + area([[c, L], [X(456), L], [X(456), S(456)]]) + axes(gx, gy, 308, 180, "", "") + text(gx + 9, 22, "kJ", "start", "pp-small") + text(342, gy + 17, sym("T")) + line(gx, L, X(456), L, "pp-b") + line(X(280), S(280), X(456), S(456), "pp-a") + line(c, L, c, gy, "pp-line pp-dash") + dot(c, L, 5, "pp-line pp-full")
      + text(X(290), L - 8, `${D}${sym("H")}`, "start") + text(X(410), S(410) - 12, `${sym("T")}${D}${sym("S")}`, "end") + arrow(X(g), S(g), X(g), L + 2, "pp-line", 8) + text(X(g) + 2, S(g) + 22, `${D}${sym("G")} &gt; 0`, "start") + arrow(X(k), S(k), X(k), L - 2, "pp-line", 8) + text(X(456), L + 22, `${D}${sym("G")} &lt; 0`, "end") + text(c, gy + 18, `${D}${sym("H")}/${D}${sym("S")}`);
  },
};
/** G of one mole of A and B in units of RT, for A ⇌ B between ideal gases, when a share x has turned into B. */
export const BOWL = { K: 2, tau: 1.1 };
export const bowl = (x: number): number => -x * Math.log(BOWL.K) + (x > 0 ? x * Math.log(x) : 0) + (x < 1 ? (1 - x) * Math.log(1 - x) : 0);
export const pull = (x: number): number => Math.log(x / (1 - x)) - Math.log(BOWL.K); // ΔG/RT, the slope of the curve: ln Q − ln K
export const settle = BOWL.K / (1 + BOWL.K);
const valley: Picture = {
  entries: ["gibbs-energy-and-reaction-quotient", "gibbs-energy-equilibrium-constant"], title: "Downhill from both sides", w: 360, h: 236, still: 1.1, loop: 6,
  alt: "The Gibbs energy of a mixture of A and B is a curve with a lowest point at two thirds B. One dot rolls down to it from the side of pure A, another from the side of pure B.",
  caption: "The curve is the Gibbs energy of a mixture in which A can turn into B and back, both ideal gases at constant temperature and pressure. Its slope is ΔG. Left of the lowest point ΔG is negative and A turns into B, right of it the reaction runs back. At the bottom the slope is zero: that is equilibrium, where Q has become K. Here K = 2, so two thirds of the mixture is B. The more negative ΔG_std is, the nearer to pure B the bottom lies.",
  draw(t) {
    const gx = 44, gy = 194, w = 256, k = 118, at = (x: number): Pt => [gx + x * w, 34 - bowl(x) * k], e = Math.exp(-t / BOWL.tau), one = settle * (1 - e), two = settle + (1 - settle) * e, low = at(settle), slope = (x: number, s: string): string => { if (x < 0.02 || x > 0.985 || Math.abs(x - settle) < 0.03) return ""; const [a, b] = at(x), q = Math.atan2(-pull(x) * k, w); return line(a - 30 * Math.cos(q), b - 30 * Math.sin(q), a + 30 * Math.cos(q), b + 30 * Math.sin(q), s); };
    return line(gx, gy, gx, 18, "pp-thin") + line(gx, gy, gx + w, gy, "pp-line") + line(gx + w, gy, gx + w, 18, "pp-thin") + text(gx - 8, 26, sym("G"), "end") + path([...range(0, 0.02, 20), ...range(0.02, 0.98, 90), ...range(0.98, 1, 20)].map(at), "pp-a") + line(low[0], low[1], low[0], gy, "pp-thin pp-dash") + slope(one, "pp-line") + slope(two, "pp-line") + dot(...at(one), 6, "pp-b pp-full") + dot(...at(two), 6, "pp-c pp-full")
      + text(gx, gy + 18, "only A") + text(gx + w, gy + 18, "only B") + text(low[0], gy + 18, `${sym("Q")} = ${sym("K")}`) + text(gx + 0.3 * w, 62, `${D}${sym("G")} is negative`, "start") + text(low[0], gy + 36, `${D}${sym("G")} = 0`) + line(gx, 34, gx + w + 12, 34, "pp-thin pp-dash") + line(gx + w, at(1)[1], gx + w + 12, at(1)[1], "pp-thin pp-dash") + arrow(gx + w + 8, 34, gx + w + 8, at(1)[1], "pp-line", 8) + text(gx + w + 14, (34 + at(1)[1]) / 2 + 5, `${D}${sym("G", "std")}`, "start");
  },
};
/** 2 NO₂ ⇌ N₂O₄ at 1 bar: K by the van 't Hoff equation from the record's values, and the nearest whole numbers of molecules from 32 NO₂. */
export const vantHoff = (T: number): number => 6.74 * Math.exp((57110 / R) * (1 / T - 1 / 298.15));
export const BROWN = [{ T: 298.15, pairs: 13, single: 6 }, { T: 330, pairs: 8, single: 16 }, { T: 360, pairs: 3, single: 26 }];
const brown: Picture = {
  entries: ["vant-hoff-equation", "vant-hoff-two-temperatures"], title: "Warm it, and the pairs fall apart", w: 360, h: 208, still: 0,
  alt: "Three boxes of nitrogen dioxide at 298, 330 and 360 kelvin, made from the same number of molecules. In the coolest most are joined in pairs, in the warmest nearly all are single, and the box is nearly twice as large.",
  caption: "Two molecules of brown NO₂ join to one of colourless N₂O₄, and this gives off heat. So K gets smaller when the gas is warmed, and more molecules stay single. For a reaction that takes in heat it would be the other way round. The numbers and the sizes of the boxes are as near to scale as whole molecules allow, for a pressure of 1 bar and taking the heat of reaction as the same throughout.",
  draw() {
    let x = 15;
    return BROWN.map(({ T, pairs, single }) => {
      const all = pairs + single, w = 0.0117 * all * T, h = 118, X = x, cols = Math.round(Math.sqrt((all * w) / h)), rows = Math.ceil(all / cols);
      const what = Array.from({ length: all }, (_, i) => (i * 9 + 4) % all < single); // the single ones, spread out
      x += w + 24;
      return box(X, 18, w, h, "pp-frame") + what.map((alone, i) => {
        const a = X + 6 + ((w - 12) * ((i % cols) + 0.5 + (Math.floor(i / cols) % 2 ? 0.12 : -0.12))) / cols, b = 18 + (h * (Math.floor(i / cols) + 0.5)) / rows, u = i * 1.9;
        return alone ? dot(a, b, 3.6, "pp-b pp-full") : dot(a - 3.6 * Math.cos(u), b - 3.6 * Math.sin(u), 3.6, "pp-nut") + dot(a + 3.6 * Math.cos(u), b + 3.6 * Math.sin(u), 3.6, "pp-nut");
      }).join("") + text(X + w / 2, 156, `${Math.round(T)} K`) + text(X + w / 2, 176, `${sym("K")} = ${Number(vantHoff(T).toPrecision(2))}`);
    }).join("") + dot(92, 196, 3.6, "pp-b pp-full") + text(101, 201, "NO₂", "start", "pp-small") + dot(190, 196, 3.6, "pp-nut") + dot(197.2, 196, 3.6, "pp-nut") + text(207, 201, "N₂O₄", "start", "pp-small");
  },
};

// Added 26 December 2026.
/** A dot whose outline counts in its size, so that areas can be compared. */
const ball = (x: number, y: number, r: number, cls: "pp-a" | "pp-b" | "pp-line"): string => dot(x, y, r - { "pp-a": 1.25, "pp-b": 1.1, "pp-line": 0.75 }[cls], `${cls} pp-full`);
/** One mole each: carbon 12.0, water 18.0 and copper 63.55 g/mol, from the records and PLATED. Dots of equal number; their areas go with the mass of a particle. */
export const PANS = [["carbon", 12, 1], ["water", 18, 1], ["copper", 63.55, 1], ["water", 18, 2]].map(([name, M, n]) => ({ name: String(name), M: Number(M), n: Number(n), m: Number(M) * Number(n), r: 6.3 * Math.sqrt(Number(M) / 63.55) }));
const pans: Picture = {
  entries: ["molar-mass-definition"], title: "Weigh it, and you know how many", w: 360, h: 206, still: 0,
  alt: "Four kitchen scales with dots on them. Carbon, water and copper have twelve dots each and weigh 12.0, 18.0 and 63.5 grams. The fourth holds twice as many dots of water and weighs 36.0 grams.",
  caption: "Twelve dots stand for one mole. The first three samples hold the same number of particles, but weigh differently because their particles do: twice the area of a dot means twice the mass. The mass of one mole is the molar mass M, so for one pure substance the mass m gives the amount, n = m/M.",
  draw() {
    const g = (x: number): string => (Math.floor(x * 10) / 10).toFixed(1);
    return ([["n", 20], ["m", 122], ["M", 194]] as const).map(([s, y]) => text(8, y, sym(s), "start")).join("") + PANS.map(({ name, M, n: k, m, r }, i) => {
      const x = [66, 150, 236, 318][i]!, cols = k > 1 ? 6 : 4, step = k > 1 ? 11 : 14;
      return text(x, 20, `${k} mol`) + range(0, 12 * k - 1, 12 * k - 1).map((j) => ball(x + step * ((j % cols) - (cols - 1) / 2), 83.5 - r - step * Math.floor(j / cols), r, i === 2 ? "pp-b" : i ? "pp-a" : "pp-line")).join("")
        + line(x - 36, 86, x + 36, 86, "pp-ground") + area([[x - 12, 88], [x + 12, 88], [x + 34, 132], [x - 34, 132]], "pp-block") + box(x - 28, 107, 56, 20, "pp-nut") + text(x, 122, `${g(m)} g`) + text(x, 158, name) + text(x, 194, `${g(M)} g/mol`, "middle", "pp-small");
    }).join("");
  },
};
/** Sucrose, C₁₂H₂₂O₁₁, is 12 C and 11 H₂O, so one molecule has the mass 12 × 12 + 11 × 18 = 342 u. */
export const SYRUP = { sugar: 12 * 12 + 11 * 18, water: 18, waters: 19 };
export const syrupShares = { count: 1 / (1 + SYRUP.waters), mass: SYRUP.sugar / (SYRUP.sugar + SYRUP.waters * SYRUP.water) };
const syrup: Picture = {
  entries: ["mass-percentage", "mole-fraction"], title: "One in twenty, and half the mass", w: 360, h: 226, still: 0,
  alt: "Left, a box with one large dot for sugar among nineteen small dots for water. Right, a balance stands level with the one large dot on one side and the nineteen small ones on the other.",
  caption: "This is one sugar syrup, described in two ways. By count, one molecule in twenty is sugar, so its mole fraction X_A is 0.05. By mass, sugar is half of the solution, w = 0.50, because one molecule of sucrose is as heavy as 19 molecules of water: one mole of sucrose, 342 g, balances 19 moles of water. In both shares the water counts as part of the whole.",
  draw() {
    const R = 3.2 * Math.sqrt(SYRUP.sugar / SYRUP.water), x = 12, y = 34, w = 132, h = 110, c: Pt = [92, 80], cx = 262, by = 78, L = 54, at = range(0, 27, 27).filter((i) => i % 7 !== 3 || i === 24).map((i): Pt => [x + 12 + ((i % 7) + 0.25 * (Math.floor(i / 7) % 2)) * 17.5 + ((i * 7) % 5) - 2, y + 16 + 26 * Math.floor(i / 7) + ((i * 11) % 7) - 3]).filter(([p, q]) => Math.hypot(p - c[0], q - c[1]) > R + 6);
    const pan = (p: number): string => line(p, by, p - 34, by + 58, "pp-thin") + line(p, by, p + 34, by + 58, "pp-thin") + line(p - 38, by + 58, p + 38, by + 58, "pp-ground");
    return text(x + w / 2, 20, "by count") + text(cx, 20, "by mass") + box(x, y, w, h, "pp-water") + box(x, y, w, h, "pp-frame") + at.filter((_, i) => i % 5 !== 2).slice(0, SYRUP.waters).map((p) => ball(...p, 3.2, "pp-a")).join("") + ball(...c, R, "pp-b") + text(x + w / 2, 172, "1 of 20 molecules") + text(x + w / 2, 202, `${sym("X", "A")} = 1/20 = 0.05`)
      + line(cx, by - 14, cx, 150, "pp-line") + line(cx - 24, 150, cx + 24, 150, "pp-ground") + line(cx - L, by, cx + L, by, "pp-ground") + area([[cx - 6, by - 14], [cx + 6, by - 14], [cx, by - 2]], "pp-nut") + pan(cx - L) + pan(cx + L) + ball(cx - L, by + 56.7 - R, R, "pp-b") + range(0, 18, 18).map((i) => { const row = i < 7 ? 0 : i < 13 ? 1 : 2, k = i - [0, 7, 13][row]!; return ball(cx + L + 7.4 * (k - [3, 2.5, 2.5][row]!), by + 53.5 - 7.4 * row, 3.2, "pp-a"); }).join("")
      + text(cx - L, 56, "sugar") + text(cx + L, 56, "water") + text(cx - L, 172, "342 g") + text(cx + L, 172, "342 g") + text(cx, 202, `${sym("w")} = 342/684 = 0.50`);
  },
};
/** Heats for one mole of water at 0 °C in kJ. Melting: 6.01 (quantity pages). Evaporating: 44.01 at 25 °C (the same pages), taken down to 0 °C with the specific heats of water and water vapour at 25 °C of the table of specific heats (second source), 4.184 and 1.864 J/(g K). */
export const SUBLIME = { fus: 6.01, vap: 44.01 + (25 * 18 * (4.184 - 1.864)) / 1000 };
const straightUp: Picture = {
  entries: ["enthalpy-of-sublimation"], title: "Two steps up, or one", w: 360, h: 226, still: 0,
  alt: "Three levels of enthalpy for water: ice at the bottom, liquid water a little higher and vapour far above. Two arrows on the left go up by way of the liquid. One long arrow on the right goes straight from ice to vapour and is as long as the other two together.",
  caption: "Enthalpy depends only on the state, so turning ice straight into vapour takes as much heat as melting it first and then evaporating the water. The heights are to scale for one mole of water at 0 °C; the heat of evaporation there is worked out from the table value at 25 °C. All three heats must be for one temperature and pressure. Tables often give melting and evaporation at different temperatures, and then the sum is only roughly right.",
  draw() {
    const { fus, vap } = SUBLIME, k = 2.95, y = 194, l = y - k * fus, v = l - k * vap, H = (s: string): string => D + sym("H", s);
    return line(34, y, 344, y, "pp-ground") + line(34, l, 78, l, "pp-ground") + line(34, v, 344, v, "pp-ground") + text(190, y + 20, "ice") + text(84, l - 9, "liquid water", "start") + text(190, v - 9, "vapour") + arrow(56, y, 56, l + 1, "pp-b", 8) + arrow(56, l, 56, v + 2, "pp-c") + arrow(236, y, 236, v + 2, "pp-a")
      + text(84, y - 7, `${H("fus")} = ${kJ(fus, 1)}`, "start") + text(66, (l + v) / 2 + 5, `${H("vap")} = ${kJ(vap, 1)}`, "start") + text(246, (y + v) / 2 - 4, `${H("sub")} =`, "start") + text(246, (y + v) / 2 + 16, kJ(fus + vap, 1), "start") + arrow(14, 200, 14, 16, "pp-thin", 7) + text(22, 18, "enthalpy", "start", "pp-small");
  },
};
/** Two simple calorimeters, c = 4.184 J/(g K). The second is the ice pack of the record; the first has made-up numbers. */
export const CUPS = [{ m: 100, dT: 6.9 }, { m: 53.2, dT: -4.6 }].map((c) => ({ ...c, q: (-4.184 * c.m * c.dT) / 1000 }));
const cups: Picture = {
  entries: ["calorimeter-heat"], title: "The thermometer reads the solution", w: 360, h: 234, still: 0,
  alt: "Two foam cups with a lid, a thermometer and a solution. In the first, arrows lead out of the reaction into the solution and the thermometer has risen. In the second, arrows lead from the solution into the reaction and the thermometer has fallen.",
  caption: "The dot is the reaction, the arrows are heat, and the thermometer shows the solution around it. Left, the reaction gives off heat and the solution warms up, so q_reaction is negative; these numbers are made up. Right, the reaction of an instant ice pack takes heat in and the solution cools, so q_reaction is positive. Here m is the mass of the whole solution and c its specific heat, taken as that of water, 4.184 J/(g K). No heat may pass through the cup or stay in it.",
  draw() {
    return CUPS.map(({ m, dT, q }, i) => {
      const x = 12 + i * 184, cx = x + 36, cy = 118, tx = x + 80, old = 40, now = old - dT * 2.6;
      return area([[x + 3, 86], [x + 99, 86], [x + 92, 152], [x + 10, 152]], "pp-water") + path([[x, 66], [x + 10, 152], [x + 92, 152], [x + 102, 66]], "pp-ground") + box(x - 4, 60, 110, 8) + dot(cx + 6, cy, 9, "pp-b pp-full") + [0, 1, 2, 3].map((k) => { const a = (Math.PI / 2) * k, p = Math.cos(a), s = Math.sin(a), [u, v] = i ? [29, 12] : [12, 29]; return arrow(cx + 6 + u * p, cy + u * s, cx + 6 + v * p, cy + v * s, "pp-b", 8); }).join("")
        + box(tx - 4, 10, 8, 122, "pp-nut") + line(tx, 130, tx, now, "pp-a pp-thick") + dot(tx, 134, 7, "pp-a pp-full") + line(tx - 8, old, tx + 14, old, "pp-line") + text(tx + 18, old + 5, "before", "start", "pp-small") + text(x + 34, 45, i ? "cooler" : "warmer", "middle", "pp-small")
        + text(x + 80, 176, `${D}${sym("T")} = ${dT > 0 ? "+" : "−"}${Math.abs(dT)} K`) + text(x + 80, 198, `${sym("m")} = ${m} g`) + text(x + 80, 222, `${sym("q", "reaction")} = ${q > 0 ? "+" : ""}${kJ(q, 1)}`);
    }).join("");
  },
};
/** The record's example, 3.12 g of glucose: the heat taken up by the water and by the bomb, in kJ. */
export const BOMB = { water: (4.184 * 775 * 11.8) / 1000, steel: (893 * 11.8) / 1000 };
const bomb: Picture = {
  entries: ["bomb-calorimeter-heat"], title: "The steel gets warm as well", w: 360, h: 216, still: 0,
  alt: "Left, a closed steel vessel with a small sample inside stands in a tank of water with a thermometer. Arrows lead from the sample through the steel into the water. Right, a bar for the heat is split into a long part for the water and a short part for the steel.",
  caption: "The sample burns in oxygen in a closed steel vessel, the bomb, that stands in water. Water and bomb warm up by the same ΔT, so the two parts are added, and the reaction has lost their sum: that is the minus sign. In this example, 3.12 g of glucose, about a fifth of the heat goes into the bomb. No heat may leave the tank.",
  draw() {
    const k = 172 / (BOMB.water + BOMB.steel), x = 178, a = x + k * BOMB.water, b = x + 172, y = 84, dT = `${D}${sym("T")}`;
    return box(12, 58, 140, 122, "pp-water") + path([[12, 40], [12, 180], [152, 180], [152, 40]], "pp-ground") + box(34, 84, 72, 82, "pp-block") + box(42, 92, 56, 66, "pp-wheel") + line(64, 40, 64, 134, "pp-line") + line(76, 40, 76, 134, "pp-line") + path([[58, 134], [61, 144], [79, 144], [82, 134]], "pp-line") + dot(70, 137, 5, "pp-b pp-full")
      + arrow(58, 126, 22, 126, "pp-b") + arrow(82, 126, 118, 126, "pp-b") + arrow(70, 148, 70, 176, "pp-b") + box(127, 24, 8, 116, "pp-nut") + line(131, 138, 131, 34, "pp-a pp-thick") + dot(131, 142, 7, "pp-a pp-full") + line(121, 48, 141, 48, "pp-line pp-dash") + text(118, 40, dT, "end") + text(22, 78, "bomb", "start") + text(82, 202, "water around it")
      + text(b, 22, "heat given off", "end") + text(b, 42, kJ(BOMB.water + BOMB.steel, 1), "end") + box(x, y, a - x, 30, "pp-area") + box(a, y, b - a, 30, "pp-area-b") + box(x, y, b - x, 30, "pp-frame") + line(a, y - 4, a, y + 34, "pp-ground") + text((x + a) / 2, y - 9, "water") + text(b, y - 9, "bomb", "end") + text((x + a) / 2, y + 20, kJ(BOMB.water, 1)) + text(b, y + 50, kJ(BOMB.steel, 1), "end")
      + text(x, y + 50, `${sym("c", "w")}${sym("m", "w")}${dT}`, "start") + text(b, y + 71, `${sym("C", "bomb")}${dT}`, "end") + text(b, y + 108, `${sym("q", "rxn")} = ${kJ(-BOMB.water - BOMB.steel, 1)}`, "end");
  },
};
/** One mole of water boiled at 100 °C: ΔH from the records, and PΔV = RT for the steam as an ideal gas, all in kJ. */
export const STEAM = { H: BRINE.vap / 1000, PV: (R * BRINE.Tb) / 1000 };
const lifting: Picture = {
  entries: ["enthalpy-change-constant-pressure"], title: "Most of the heat stays, a little lifts the piston", w: 360, h: 236, still: 0,
  alt: "Left, heat enters a cylinder from below, and the piston has risen from just above the liquid to high up. Right, a column for the heat taken in is split into a tall part that stays in the steam and a thin slice for lifting the piston.",
  caption: "One mole of water has boiled at a constant pressure P, here 1 atm at 100 °C, and the piston has risen from the dashed place. Most of the heat stays in the steam as internal energy, ΔU, and a small part, PΔV, was spent on pushing the piston up. In an open pot it pushes the air back. The column is to scale, with steam as an ideal gas; the cylinder is not.",
  draw() {
    const x = 26, w = 84, foot = 190, up = 74, low = 172, k = 146 / STEAM.H, X = 196, top = foot - 146, cut = top + k * STEAM.PV;
    return rect(x, up, w, foot - up, "pp-area") + dots(spread(14, x + 8, up + 10, w - 16, foot - up - 22), 3, "pp-a pp-full") + path([[x, 26], [x, foot], [x + w, foot], [x + w, 26]], "pp-ground") + box(x + 1, up - 10, w - 2, 10) + box(x + 24, up - 32, 36, 22) + text(x + w / 2, 32, `constant ${sym("P")}`) + box(x + 1, low - 10, w - 2, 10, "pp-dashed")
      + span(x + w + 14, low - 5, x + w + 14, up - 5, "") + text(x + w + 23, (low + up) / 2, `${D}${sym("V")}`, "start") + arrow(x + w / 2, 226, x + w / 2, foot + 4, "pp-b pp-thick", 11) + text(x + w / 2 + 12, 220, "heat in", "start")
      + rect(X, cut, 34, foot - cut, "pp-area") + rect(X, top, 34, cut - top, "pp-b pp-full") + box(X, top, 34, foot - top, "pp-frame") + text(X + 42, top + 11, `${sym("P")}${D}${sym("V")} = ${kJ(STEAM.PV, 1)}`, "start") + text(X + 42, (cut + foot) / 2 + 5, `${D}${sym("U")} = ${kJ(STEAM.H - STEAM.PV, 1)}`, "start") + text(X, 220, `${D}${sym("H")} = ${kJ(STEAM.H, 1)}`, "start") + text(X, top - 14, "where the heat goes", "start");
  },
};
/** Enthalpies of the two sides of a reaction against T: heat capacities as slopes, in the drawing's own units. */
export const SLOPES = { T1: 60, T2: 230, start: { at: 78, C: 0.42 }, products: { at: 30, C: 0.16 } };
export const gapAt = (T: number): number => SLOPES.products.at - SLOPES.start.at + (SLOPES.products.C - SLOPES.start.C) * (T - SLOPES.T1);
const fanOut: Picture = {
  entries: ["enthalpy-of-reaction-temperature"], title: "The gap changes with the temperature", w: 360, h: 226, still: 0,
  alt: "Two rising straight lines of enthalpy against temperature. The upper one, for the starting substances, is steeper than the lower one, for the products. An arrow down from one to the other is longer at the higher temperature.",
  caption: "The enthalpy of reaction is the step from the upper line down to the lower one. Each line climbs by the heat capacity of its substances for every degree. Here the products need less heat for each degree, so ΔC_P is negative and the step grows; with a positive ΔC_P it would shrink. The slopes are much exaggerated, and nothing may melt, boil or change its form between T₁ and T₂.",
  draw() {
    const gx = 34, gy = 186, { T1, T2, start, products } = SLOPES, X = (T: number): number => gx + T, Y = (s: typeof start, T: number): number => gy - s.at - s.C * (T - T1), side = (s: typeof start, cls: string): string => path([20, 270].map((T): Pt => [X(T), Y(s, T)]), cls), H = (k: string): string => D + sym("H", k);
    return axes(gx, gy, 312, 168, sym("T"), "") + text(gx + 10, 21, "enthalpy", "start") + side(start, "pp-a") + side(products, "pp-c") + ([[T1, "1"], [T2, "2"]] as const).map(([T, k]) => line(X(T), Y(products, T), X(T), gy + 5, "pp-thin pp-dash") + arrow(X(T), Y(start, T), X(T), Y(products, T) - 1, "pp-b") + text(X(T) + 10, (Y(start, T) + Y(products, T)) / 2 + 5, H(k), "start", "pp-on") + text(X(T), gy + 23, sym("T", k))).join("")
      + text(X(136), Y(start, 136) - 14, "starting substances", "end") + text(X(146), Y(products, 146) + 21, "products");
  },
};
/** One mole of ice in surroundings at −10 °C and at +10 °C (the record's example): entropies in J/K. */
export const MELTING = [263.15, 283.15].map((T) => ({ T, ice: 22.1, around: -6000 / T, total: 22.1 - 6000 / T }));
const melting: Picture = {
  entries: ["entropy-of-universe"], title: "Why ice melts at +10 °C and not at −10 °C", w: 360, h: 238, still: 0,
  alt: "Two panels for ice in surroundings at minus 10 and plus 10 degrees. In each, a bar up shows the entropy the ice gains and a bar down shows what the surroundings lose. At minus 10 the loss is larger and the sum is below zero. At plus 10 the sum is above zero.",
  caption: "The bars are the changes in entropy, in J/K, if one mole of ice melts. The ice always gains the same, ΔS_sys, but giving up 6.00 kJ costs the surroundings more entropy the colder they are. Only when the sum ΔS_univ, drawn ten times enlarged, is above zero does the ice melt by itself. The surroundings are so large that their temperature T stays the same.",
  draw() {
    const z = 142, k = 1.55, val = (v: number): string => `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
    return line(180, 8, 180, 230, "pp-thin") + MELTING.map(({ T, ice, around, total }, i) => {
      const x = i * 182, col = (c: number, v: number, big: number, cls: string, name: string, more = ""): string => { const h = v * k * big, s = Math.sign(v); return framed(x + c - 15, Math.min(z, z - h), 30, Math.abs(h), cls) + text(x + c, s > 0 ? z - h - 6 : z - h + 16, val(v)) + text(x + c, s > 0 ? z + 17 : z - 8, name) + (more ? text(x + c, s > 0 ? z + 35 : z - 28, more, "middle", "pp-small") : ""); };
      return box(x + 10, 10, 158, 56, "pp-frame") + text(x + 18, 27, `${sym("T")} = ${T < 273 ? "−" : "+"}10 °C`, "start") + box(x + 118, 24, 40, 30, "pp-glass") + box(x + 118, 24, 40, 30, "pp-frame") + text(x + 138, 44, "ice") + arrow(x + 72, 50, x + 114, 50, "pp-b") + text(x + 66, 55, "6.00 kJ", "end", "pp-small")
        + line(x + 10, z, x + 170, z, "pp-line") + col(34, ice, 1, "pp-area", `${D}${sym("S", "sys")}`) + col(88, around, 1, "pp-area-b", `${sym("q", "surr")}/${sym("T")}`) + col(143, total, 10, "pp-block", `${D}${sym("S", "univ")}`, "× 10") + text(x + 90, 226, i ? "melts by itself" : "does not melt by itself");
    }).join("");
  },
};
/** One mole of an ideal gas at 300 K and 1 bar. V in litres; the two sides of the relation, in J/(K L) and kPa/K; and what a step of 1 L and of 1 K gives. */
export const MAXWELL = { V: (R * 300) / 100, slope: R / ((R * 300) / 100), dS: R * Math.log(1 + 100 / (R * 300)), dP: (R * 301) / ((R * 300) / 100) - 100 };
const twoTests: Picture = {
  entries: ["maxwell-relation"], title: "Measure the easy one", w: 360, h: 236, still: 0,
  alt: "Left, a gas in a cylinder in a warm bath pushes a piston out a little while heat flows in, and its entropy grows by 0.33. Right, the same gas in a closed vessel is warmed by a flame, and the needle of a gauge climbs by 0.33. An equals sign stands between them.",
  caption: "Left, one mole of an ideal gas, 24.9 L at 300 K and 1 bar, expands by 1 L at a steady temperature, and finding the gain in entropy takes a careful measurement of heat. Right, the same gas is warmed by 1 K in a rigid vessel, and a pressure gauge is enough. The numbers are equal, since 1 J/L is 1 kPa. This holds for any substance of fixed amount whose only work is expansion or compression; the steps are drawn too large.",
  draw() {
    const v = 0.33.toFixed(2), G: Pt = [266, 58], gas = (x: number, y: number, w: number, h: number): string => rect(x, y, w, h, "pp-area") + range(0, 11, 11).map((i) => dot(x + (w * ((i % 4) + 0.35 + 0.3 * (Math.floor(i / 4) % 2))) / 4, y + 9 + 13 * Math.floor(i / 4) + ((i * 5) % 4) - 1, 3, "pp-a pp-full")).join("");
    return text(82, 18, "hard to measure") + text(278, 18, "easy to measure") + box(8, 50, 150, 96, "pp-water") + path([[8, 40], [8, 146], [158, 146], [158, 40]], "pp-line") + gas(24, 66, 84, 44) + path([[142, 66], [24, 66], [24, 110], [142, 110]], "pp-ground") + box(108, 67, 9, 42) + line(117, 88, 150, 88, "pp-ground") + box(88, 67, 9, 42, "pp-dashed") + arrow(56, 138, 56, 106, "pp-b") + text(66, 135, "heat", "start") + text(104, 62, "+1 L", "middle", "pp-small")
      + text(182, 100, "=", "middle").replace("<text ", '<text style="font-size:30px" ') + gas(226, 84, 104, 44) + box(226, 84, 104, 44, "pp-frame") + path([[226, 84], [226, 128], [330, 128], [330, 84], [226, 84]], "pp-ground") + line(G[0], 74, G[0], 84, "pp-ground") + dot(...G, 17, "pp-wheel") + line(...G, G[0] - 9, G[1] - 9, "pp-dashed") + arrow(...G, G[0] + 8, G[1] - 10, "pp-b", 6) + `<path d="M278 154C266 146 274 140 278 131C282 140 290 146 278 154z" class="pp-b pp-full"/>` + text(292, 62, "+1 K", "start", "pp-small")
      + text(83, 170, `steady ${sym("T")}`, "middle", "pp-small") + text(278, 174, `fixed ${sym("V")}`, "middle", "pp-small") + text(83, 196, `${sym("S")} grows by ${v} J/K`) + text(278, 196, `${sym("P")} grows by ${v} kPa`) + text(83, 224, `∂${sym("S")}/∂${sym("V")} = ${v} J/(K L)`) + text(278, 224, `∂${sym("P")}/∂${sym("T")} = ${v} kPa/K`) + text(182, 224, "=");
  },
};
/** Two equal bulbs of one ideal gas at 298.15 K, 32 dots at 4 bar and 8 dots at 1 bar. mu: μ_i − μ_std in kJ/mol at the pressure P in bar. */
export const BULBS = { go: 0.6, tau: 1.6, loop: 8, left: (t: number): number => 2.5 + 1.5 * Math.exp(-Math.max(0, t - 0.6) / 1.6), mu: (P: number): number => (R * 298.15 * Math.log(P)) / 1000 };
const bulbs: Picture = {
  entries: ["chemical-potential", "chemical-potential-ideal-gas"], title: "Gas flows until the potentials are equal", w: 360, h: 236, still: 1.25, loop: BULBS.loop,
  alt: "Two glass bulbs joined by a tube, the left one with more gas. Molecules pass to the right. Beside each bulb a marker on a scale shows the chemical potential: the left one sinks and the right one rises until both are level.",
  caption: "The chemical potential μ_i is the Gibbs energy that each further mole of the gas adds, and it is higher where the pressure is higher. So gas flows from the left bulb to the right one until both markers stand level. On the scale, counted from μ_std at 1 bar, twice the pressure always adds the same step. This is an ideal gas at a steady 298 K.",
  draw(t) {
    const { go, tau, left, mu } = BULBS, y0 = 190, k = 36, Y = (P: number): number => y0 - k * mu(P), cy = 116, cL = 120, cR = 240, r = 40, seed = (j: number, all: number, c: number): Pt => { const q = (r - 7) * Math.sqrt((j + 0.5) / all), a = 2.4 * j; return [c + q * Math.cos(a) + 1.6 * Math.sin((2 * Math.PI * t * (1 + (j % 3))) / 4 + j), cy + q * Math.sin(a) + 1.6 * Math.cos((2 * Math.PI * t * (1 + (j % 2))) / 4 + 2 * j)]; };
    const leave = [30, 29, 31, 28, 27, 26, 6, 25, 9, 0, 8, 10], come = [15, 1, 3, 5, 7, 4, 14, 17, 0, 16, 19, 18], stay = range(0, 19, 19).filter((j) => !come.includes(j)), P = [left(t), 5 - left(t)];
    const walk = (a: Pt, b: Pt, u: number): Pt => { const via: Pt[] = [a, [cL + r - 2, cy], [cR - r + 2, cy], b], q = Math.min(2.999, u * 3), i = Math.floor(q), f = q - i; return [via[i]![0] + (via[i + 1]![0] - via[i]![0]) * f, via[i]![1] + (via[i + 1]![1] - via[i]![1]) * f]; };
    const molecule = (p: Pt): string => dot(...p, 3, "pp-a pp-full"), scale = (x: number, d: number): string => line(x, y0 + 8, x, Y(4) - 14, "pp-thin") + [1, 2, 4].map((q) => line(x - 4, Y(q), x + 4, Y(q), "pp-line") + text(x + 9 * d, Y(q) + 5, d < 0 ? (q > 1 ? `+${mu(q).toFixed(2)}` : "0") : `${q} bar`, d < 0 ? "end" : "start", "pp-small")).join(""), mark = (x: number, d: number, q: number): string => area([[x, Y(q)], [x - 12 * d, Y(q) - 6], [x - 12 * d, Y(q) + 6]], "pp-b pp-full");
    return dot(cL, cy, r, "pp-ring") + dot(cR, cy, r, "pp-ring") + `<rect x="${cL + r - 4}" y="${cy - 5}" width="${cR - cL - 2 * r + 8}" height="10" style="fill:#fff"/>` + line(cL + r - 1, cy - 6, cR - r + 1, cy - 6, "pp-ring") + line(cL + r - 1, cy + 6, cR - r + 1, cy + 6, "pp-ring")
      + range(0, 31, 31).filter((j) => !leave.includes(j)).map((j) => molecule(seed(j, 32, cL))).join("") + stay.map((j) => molecule(seed(j, 20, cR))).join("") + leave.map((j, i) => { const at = go + tau * Math.log(12 / (12 - i - 0.5)), u = Math.min(1, Math.max(0, (t - at) / 0.7 + 0.5)); return molecule(walk(seed(j, 32, cL), seed(come[i]!, 20, cR), u)); }).join("")
      + scale(54, -1) + scale(306, 1) + mark(54, -1, P[0]!) + mark(306, 1, P[1]!) + text(cL, 178, `${P[0]!.toFixed(1)} bar`) + text(cR, 178, `${P[1]!.toFixed(1)} bar`) + text(12, 22, `${sym("μ", "i")} − ${sym("μ", "std")}, in kJ/mol`, "start") + text(348, 22, `${sym("P", "i")}`, "end") + text(180, 222, t < go ? "not level: gas will flow" : P[0]! - P[1]! > 0.1 ? "from high to low" : "level: no more flow");
  },
};
/** Steady flow through a plug, in the drawing's own units: four times as thin on the right, so four times as fast. */
export const PLUG = { thin: 4, gap: 14, speed: 14, loop: 3 };
const plug: Picture = {
  entries: ["joule-thomson-coefficient"], title: "Colder or warmer behind the plug", w: 360, h: 236, still: 0.6, loop: PLUG.loop,
  alt: "Two insulated tubes, each with a porous plug in the middle. Gas is dense on the left and thin on the right. In the tube with nitrogen the thermometer behind the plug stands lower than the one before it, and in the tube with helium it stands higher.",
  caption: "Gas is pushed steadily through a porous plug, no heat gets in or out, and its enthalpy stays the same. In nitrogen at room temperature the pull between the molecules counts for more, so moving apart costs energy and the gas cools; in helium their pushing counts for more, and it warms up. The coefficient μ_JT is the change in temperature for each unit of pressure. The changes are drawn far too large, and an ideal gas would show none.",
  draw(t) {
    const { thin, gap, speed } = PLUG, x0 = 12, x1 = 348, a = 164, b = 196;
    return ["nitrogen", "helium"].map((name, i) => {
      const y = 62 + i * 114, h = 34, therm = (x: number, top: number): string => box(x - 4, y - 50, 8, 62, "pp-nut") + line(x, y + 12, x, top, "pp-b pp-thick") + dot(x, y + 14, 6, "pp-b pp-full"), rows = [7, 17, 27];
      return rect(x0, y, a - x0, h, "pp-water") + rect(b, y, x1 - b, h, i ? "pp-area-b" : "pp-area") + rows.map((d, j) => range(0, 13, 13).map((k) => { const x = x0 + 3 + (((k * gap + j * 5 + speed * t) % 196) + 196) % 196; return x < a - 2 ? dot(x, y + d, 2.6, "pp-a pp-full") : ""; }).join("") + range(0, 3, 3).map((k) => { const x = b - 20 + (((k * gap * thin + j * 19 + speed * thin * t) % 224) + 224) % 224; return x > b + 2 && x < x1 - 2 ? dot(x, y + d, 2.6, "pp-a pp-full") : ""; }).join("")).join("")
        + box(a, y, b - a, h) + range(0, 4, 4).map((k) => line(a + 2 + 6 * k, y + h - 2, a + 8 + 5 * k, y + 2, "pp-thin")).join("") + line(x0, y, x1, y, "pp-ground") + line(x0, y + h, x1, y + h, "pp-ground") + therm(108, y - 26) + therm(252, y - 26 + (i ? -14 : 14)) + line(114, y - 26, 246, y - 26, "pp-thin pp-dash") + text(14, y - 20, name, "start") + text(264, y - 20, i ? "warmer" : "colder", "start") + text(x0 + 2, y + h + 18, `high ${sym("P")}`, "start") + arrow(68, y + h + 13, 118, y + h + 13, "pp-line", 8) + text(180, y + h + 18, "plug", "middle", "pp-small") + text(x1 - 2, y + h + 18, `low ${sym("P")}`, "end");
    }).join("");
  },
};

export const SOLUTIONS: Picture[] = [
  dilute, fizz, leak, realGas, mixing, critical, jars, twoLiquids, pieces, brine, osmosis, phases, hill, tubes, cells,
  route, bonds, drive, valley, brown,
  pans, syrup, straightUp, cups, bomb, lifting, fanOut, melting, twoTests, bulbs, plug,
];
