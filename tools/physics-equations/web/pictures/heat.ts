// Heat, gases and thermodynamics.
import { DEG, arrow, area, axes, box, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
/** A column that stands on y, with its label below. */
const bar = (x: number, y: number, w: number, h: number, cls: string, label = ""): string => rect(x, y - h, w, h, cls) + box(x, y - h, w, h, "pp-frame") + (label ? text(x + w / 2, y + 18, label) : "");
/** A flow drawn as a band: its width stands for the amount. It starts at (x, y), the middle of its flat end, and L is negative for left or up. */
const flow = (x: number, y: number, L: number, w: number, cls: string, upright = false): string => {
  const d = Math.sign(L), k = L - d * Math.min(12, w * 0.4), at = (u: number, v: number): string => (upright ? `${n(x + v)},${n(y + u)}` : `${n(x + u)},${n(y + v)}`);
  return `<polygon points="${at(0, -w / 2)} ${at(k, -w / 2)} ${at(L, 0)} ${at(k, w / 2)} ${at(0, w / 2)}" class="${cls}"/><polygon points="${at(0, -w / 2)} ${at(k, -w / 2)} ${at(L, 0)} ${at(k, w / 2)} ${at(0, w / 2)}" class="pp-frame"/>`;
};
const D = "Δ", half = "½";

// ---------- molecules ----------
/** Where a point is after running u along a track of length w that throws it back at both ends. */
export const fold = (u: number, w: number): number => { const m = ((u % (2 * w)) + 2 * w) % (2 * w); return m <= w ? m : 2 * w - m; };
/** Starting places as shares of the box, spread evenly, and the times each one crosses the box and back in a loop. The set was picked so that the molecules never bunch up. */
const TURNS: Pt[] = [[-3, 1], [1, -1], [-3, -1], [3, 3], [1, 3], [-2, -3], [-1, -3], [-1, 2], [2, 2], [2, -2], [-3, 2], [1, 1], [-2, -2], [-1, 1], [1, 2], [-1, 3]];
const MOLECULES = TURNS.map((v, i) => ({ x: (0.2 + i * 0.7549) % 1, y: (0.3 + i * 0.5698) % 1, v }));
type Look = { cls?: string; r?: number; tail?: number; pad?: number; up?: number };
/** Molecules i to j in a box at (x, y), at time t of a loop. tail: how many seconds of its past each one shows. pad: how near to the floor a middle comes. up: extra speed up and down. */
function gas(i: number, j: number, x: number, y: number, w: number, h: number, t: number, loop: number, { cls = "pp-a pp-full", r = 3.5, tail = 0, pad = r, up = 1 }: Look = {}): string {
  const W = w - 2 * r, H = h - 2 * pad;
  return MOLECULES.slice(i, j).map((m) => {
    const at = (u: number): Pt => [x + r + fold(W * (m.x + (2 * m.v[0] * u) / loop), W), y + pad + fold(H * (m.y + (2 * m.v[1] * up * u) / loop), H)], [a, b] = at(t);
    return (tail ? path(range(t - tail, t, 6).map(at), "pp-thin") : "") + dot(a, b, r, cls);
  }).join("");
}

// ---------- expansion ----------
export const GROW = 0.12; // α ΔT in the drawing, far more than in life: steel has α = 12e-6 per °C (University Physics 2, section 1.3), so 100 °C gives 0.0012
const bars: Picture = {
  entries: ["linear-thermal-expansion"], title: "Two bars that are warmed", w: 360, h: 196, still: 0,
  alt: "A bar of length L grows by a small length when it is warmed. A bar of the same material, twice as long, grows by twice as much.",
  caption: "Both bars are made of the same material and are warmed by the same amount. The one that is twice as long gains twice the length. The growth is drawn far too large: a steel bar warmed by 100 °C grows by only about a thousandth.",
  draw() {
    const x = 70, u = 112;
    return [1, 2].map((k, i) => {
      const y = 28 + i * 92, L = u * k, d = L * GROW;
      return box(x, y, L, 20) + box(x, y + 34, L + d, 20) + rect(x + L, y + 34, d, 20, "pp-area-b") + line(x + L, y - 4, x + L, y + 64, "pp-line pp-dash") + text(x - 10, y + 15, "cool", "end") + text(x - 10, y + 49, "warm", "end")
        + text(x + L / 2, y - 7, `${k > 1 ? 2 : ""}${sym("L")}`) + text(x + L + d + 7, y + 49, `${k > 1 ? 2 : ""}${D}${sym("L")}`, "start");
    }).join("");
  },
};
const plate: Picture = {
  entries: ["area-thermal-expansion"], title: "A warm plate and a warm hole", w: 360, h: 190, still: 0,
  alt: "On the left a square plate has grown past its old outline by one strip along the top and one along the side. On the right a plate with a round hole has grown, and the hole has grown too.",
  caption: "The plate gets longer and wider, so it gains two strips, each of area αAΔT. That is where the 2 comes from. The corner is too small to count when the growth is small. A hole grows as well, by the same fraction. The dashed lines show the cool plate, and the growth is drawn far too large.",
  draw() {
    const a = 96, g = 0.15, d = a * g, x = 18, y = 158, cx = 268, cy = y - (a * (1 + g)) / 2, R = 27, b = (a * (1 + g)) / 2;
    return box(x, y - a, a, a) + rect(x, y - a - d, a, d, "pp-area-b") + rect(x + a, y - a, d, a, "pp-area-b") + box(x, y - a - d, a + d, a + d, "pp-frame") + line(x, y - a, x + a, y - a, "pp-line pp-dash") + line(x + a, y - a, x + a, y, "pp-line pp-dash")
      + text(x + a / 2, y - a / 2 + 5, sym("A")) + text(x + a / 2, y - a - d - 9, `${sym("α")}${sym("A")}${D}${sym("T")}`) + text(x + a + d + 7, y - a / 2 + 5, `${sym("α")}${sym("A")}${D}${sym("T")}`, "start")
      + box(cx - b, cy - b, 2 * b, 2 * b) + box(cx - a / 2, cy - a / 2, a, a, "pp-dashed") + dot(cx, cy, R * (1 + g), "pp-nut") + dot(cx, cy, R, "pp-dashed") + text(cx, cy + 5, "hole", "middle", "pp-small");
  },
};
/** Alcohol in a glass bulb with a narrow tube, both to the same scale: β is that of ethyl alcohol (University Physics 2, section 1.3, table of thermal expansion coefficients), and each step is 14 °C. */
export const FLASK = { bulb: 34, tube: 6, beta: 1.1e-3, step: 14 };
export const rise = (k: number): number => (FLASK.beta * (4 / 3) * Math.PI * FLASK.bulb ** 3 * FLASK.step * k) / (Math.PI * FLASK.tube ** 2);
const flask: Picture = {
  entries: ["volume-thermal-expansion"], title: "Why a thermometer has a narrow tube", w: 360, h: 206, still: 0,
  alt: "Three glass bulbs full of liquid, each with a narrow tube on top. The liquid stands higher in the tube when it is warmed, and has risen twice as far when the warming is twice as much.",
  caption: "The liquid takes up more room when it is warmed, and the extra volume ΔV has to go up the tube. In a narrow tube even a small ΔV gives a rise that is easy to see. Twice the change in temperature gives twice the rise. This is to scale for alcohol, 14 °C warmer each time. The glass grows too, but much less, so that is left out.",
  draw() {
    const { bulb: R, tube: r } = FLASK, y = 142, a = Math.asin(r / R), neck = y - R * Math.cos(a), top = 24, base = neck - 12;
    return [0, 1, 2].map((k) => {
      const x = 58 + k * 116, up = base - rise(k), out = `M${n(x - r)} ${top}V${n(neck)}A${R} ${R} 0 1 0 ${n(x + r)} ${n(neck)}V${top}`;
      return `<path d="M${n(x - r)} ${n(up)}V${n(neck)}A${R} ${R} 0 1 0 ${n(x + r)} ${n(neck)}V${n(up)}z" class="pp-area"/><path d="${out}" class="pp-line"/>` + line(x - r, up, x + r, up, "pp-a") + (k ? line(x - r - 6, base, x + r + 6, base, "pp-line pp-dash") + rect(x - r, up, 2 * r, base - up, "pp-area-b") + text(x + 13, (up + base) / 2 + 5, `${k > 1 ? 2 : ""}${D}${sym("V")}`, "start") : "")
        + text(x, y + 5, sym("V")) + text(x, 197, k ? `${sym("T")} + ${k > 1 ? 2 : ""}${D}${sym("T")}` : sym("T"));
    }).join("");
  },
};
const held: Picture = {
  entries: ["thermal-stress"], title: "A bar that has no room to grow", w: 360, h: 178, still: 0,
  alt: "Above, a warmed bar has grown past its old length at both ends. Below, the same bar is warmed between two rigid walls. It keeps its length, and the walls push on both ends with a force F.",
  caption: "A free bar grows when it is warmed. Between two rigid walls it cannot, so the walls push back on both ends with forces F, as if they had squeezed it back to its old length. The stress F/A does not depend on how long or how thick the bar is. The growth is drawn far too large.",
  draw() {
    const x = 78, w = 204, g = 12;
    return box(x - g, 32, w + 2 * g, 30) + rect(x - g, 32, g, 30, "pp-area-b") + rect(x + w, 32, g, 30, "pp-area-b") + text(180, 52, "free") + line(x, 22, x, 160, "pp-line pp-dash") + line(x + w, 22, x + w, 160, "pp-line pp-dash")
      + rect(x - 24, 88, 24, 76, "pp-glass") + box(x - 24, 88, 24, 76, "pp-frame") + rect(x + w, 88, 24, 76, "pp-glass") + box(x + w, 88, 24, 76, "pp-frame") + box(x, 111, w, 30) + text(180, 131, "held")
      + arrow(x, 126, x + 50, 126, "pp-b") + arrow(x + w, 126, x + w - 50, 126, "pp-b") + text(x + 27, 103, sym("F")) + text(x + w - 27, 103, sym("F"));
  },
};

// ---------- heat and changes of state ----------
/** Two bodies that share heat: mc in the drawing's units, and temperatures above the bottom of the drawing. */
export const MIX = { cold: { mc: 2, T: 30 }, hot: { mc: 1, T: 150 } };
export const shared = (MIX.cold.mc * MIX.cold.T + MIX.hot.mc * MIX.hot.T) / (MIX.cold.mc + MIX.hot.mc);
const mixing: Picture = {
  entries: ["calorimetry"], title: "Hot and cold meet in between", w: 360, h: 224, still: 1.5, loop: 5,
  alt: "Two columns side by side, a wide low one for the cold object and a narrow tall one for the hot object. The tall one sinks and the wide one rises until they are level. The area lost by one equals the area gained by the other.",
  caption: "The height of each column is a temperature, and its width is mass times specific heat, mc. The area that the hot one loses is the heat it gives away, and the cold one gains the same area. The wider column changes less. Nothing leaks to the surroundings, and nothing melts or boils.",
  draw(t) {
    const g = 190, u = 72, x = 66, X = x + 2 * u + 14, e = Math.exp(-t / 0.9), c = shared + (MIX.cold.T - shared) * e, h = shared + (MIX.hot.T - shared) * e;
    return arrow(x - 12, g, x - 12, 16, "pp-thin", 7) + text(x - 20, 24, sym("T"), "end") + rect(x, g - c, 2 * u, c, "pp-area") + rect(X, g - h, u, h, "pp-area") + rect(x, g - c, 2 * u, c - MIX.cold.T, "pp-area-b") + box(X, g - MIX.hot.T, u, MIX.hot.T - h, "pp-dashed")
      + box(x, g - c, 2 * u, c, "pp-frame") + box(X, g - h, u, h, "pp-frame") + line(x - 16, g - shared, X + u + 6, g - shared, "pp-c pp-dash") + text(x - 20, g - shared + 5, sym("T", "f"), "end") + line(x - 16, g - MIX.cold.T, x, g - MIX.cold.T, "pp-line") + text(x - 20, g - MIX.cold.T + 5, sym("T", "cold"), "end")
      + line(X + u, g - MIX.hot.T, X + u + 6, g - MIX.hot.T, "pp-line") + text(X + u + 9, g - MIX.hot.T + 5, sym("T", "hot"), "start") + text(x + u, g + 20, `${sym("m", "cold")}${sym("c", "cold")}`) + text(X + u / 2, g + 20, `${sym("m", "hot")}${sym("c", "hot")}`)
      + (t > 1 ? text(X + u / 2, g - 122, `−${sym("Q", "hot")}`) + text(x + u, g - 43, sym("Q", "cold")) : "");
  },
};
/** Heating 1 kg of ice from −30 °C to steam at 130 °C, at normal pressure: heat in kJ and temperature in °C at the end of each stage.
 *  The specific heats of ice, water and steam are in University Physics 2, sections 1.4 and 1.5, and the heats of melting and boiling in the table of section 1.5. */
export const WATER = [{ Q: 0, T: -30 }, { Q: 2.09 * 30, T: 0 }, { Q: 334, T: 0 }, { Q: 4.186 * 100, T: 100 }, { Q: 2256, T: 100 }, { Q: 2.02 * 30, T: 130 }];
const heating: Pt[] = WATER.map(({ T }, i) => [WATER.slice(0, i + 1).reduce((s, q) => s + q.Q, 0), T]);
const plateau: Picture = {
  entries: ["heat-of-fusion", "heat-of-vaporization", "heat-temperature-change"], title: "From ice to steam", w: 360, h: 226, still: 4.4, loop: 7,
  alt: "Temperature against heat for ice that is heated until it is steam. The line rises, stays level at 0 degrees while the ice melts, rises again, and stays level for a very long stretch at 100 degrees while the water boils.",
  caption: "Heat flows in at a steady rate. The temperature stands still while the ice melts and again while the water boils, because there the heat goes into the change of state. On the sloping parts the heat goes into warming, Q = mcΔT. Boiling takes by far the most heat. This is to scale for water at normal air pressure.",
  draw(t) {
    const gx = 50, gy = 186, whole = heating[5]![0], at = ([q, T]: Pt): Pt => [gx + (q / whole) * 286, gy - (T + 40) * 0.86], pts = heating.map(at), q = (t / 7) * whole;
    const i = Math.max(1, heating.findIndex(([Q]) => Q >= q)), [a, b] = [heating[i - 1]!, heating[i]!], [x, y] = at([q, a[1] + ((b[1] - a[1]) * (q - a[0])) / (b[0] - a[0])]), y0 = pts[1]![1], y1 = pts[3]![1];
    return axes(gx, gy, 304, 168, sym("Q"), "") + text(gx + 9, 25, `${sym("T")}`, "start") + line(gx, y0, pts[1]![0], y0, "pp-thin pp-dash") + line(gx, y1, pts[3]![0], y1, "pp-thin pp-dash") + text(gx - 6, y0 + 5, "0 °C", "end", "pp-small") + text(gx - 4, y1 + 5, "100 °C", "end", "pp-small")
      + path(pts, "pp-a") + text((pts[3]![0] + pts[4]![0]) / 2, y1 - 15, "boiling") + text((pts[3]![0] + pts[4]![0]) / 2, y1 + 22, `${sym("m")}${sym("L", "v")}`) + text(pts[2]![0] + 8, y0 + 1, "melting", "start") + line(pts[1]![0], y0 + 6, pts[1]![0], y0 + 14, "pp-line") + line(pts[2]![0], y0 + 6, pts[2]![0], y0 + 14, "pp-line") + line(pts[1]![0], y0 + 10, pts[2]![0], y0 + 10, "pp-line") + text(pts[2]![0] + 8, y0 + 21, `${sym("m")}${sym("L", "f")}`, "start") + dot(x, y, 5.5, "pp-b pp-full");
  },
};

// ---------- heat on the move ----------
const slabs: Picture = {
  entries: ["heat-conduction", "r-factor"], title: "A wall, and one twice as thick", w: 360, h: 200, still: 0,
  alt: "Two walls of the same material between a warm side and a cold side. Four arrows of heat pass through the thin one and two through the one that is twice as thick.",
  caption: "Each arrow stands for the same heat per second, and P is the heat per second through the whole wall. Both walls have the same area, the same material and the same temperatures, T_h on the warm side and T_c on the cold side. Doubling the thickness d doubles the R factor, and half as much heat gets through.",
  draw() {
    const wall = (x: number, d: number, k: number, name: string, thick: string): string => box(x, 36, d, 112) + range(1, k, k - 1).map((i) => arrow(x - 24, 36 + (112 * (i - 0.5)) / k, x + d + 30, 36 + (112 * (i - 0.5)) / k, "pp-b")).join("") + text(x - 14, 24, sym("T", "h")) + text(x + d + 14, 24, sym("T", "c")) + text(x + d / 2, 24, name) + span(x, 162, x + d, 162, thick);
    return wall(48, 44, 4, sym("P"), sym("d")) + wall(208, 88, 2, `${half}${sym("P")}`, `2${sym("d")}`);
  },
};
/** A hot object among cooler surroundings: T1/T2 after s seconds, when its temperature falls in proportion to the heat it loses. */
export const COOL = { from: 1.5, rate: 0.16 };
export function cooled(s: number): number { let u = COOL.from; const k = 200; for (let i = 0; i < k; i++) { const m = u - (COOL.rate * (u ** 4 - 1) * s) / k / 2; u -= (COOL.rate * (m ** 4 - 1) * s) / k; } return u; }
const glow: Picture = {
  entries: ["stefan-boltzmann-law", "net-radiated-power"], title: "Radiation out, radiation in", w: 360, h: 196, still: 0, loop: 6,
  alt: "A hot ball sends out radiation, shown by a long arrow, and takes in radiation from its cooler surroundings, shown by a short arrow. As it cools the long arrow shrinks until both are the same. A curve shows its temperature falling towards that of the surroundings.",
  caption: "The object radiates in proportion to the fourth power of its absolute temperature T₁. At the start T₁ is one and a half times T₂, so it gives off about five times as much as it takes in from the surroundings at T₂. It loses heat only by radiation, and is as good at taking radiation in as at giving it off. It cools until the two rates are equal. It still radiates then, but no longer loses heat.",
  draw(t) {
    const u = cooled(t), gx = 226, gy = 156, k = 17, at = (s: number): Pt => [gx + s * 19.5, gy - cooled(s) * 76], [x, y] = at(t), y2 = gy - 76;
    return dot(56, 92, 30, "pp-block") + text(56, 97, sym("T", "1")) + arrow(82, 72, 82 + k * u ** 4, 72, "pp-b", 9) + arrow(88 + k, 112, 88, 112, "pp-a", 9) + text(84, 58, "out", "start") + text(94, 135, "in", "start") + text(12, 182, `surroundings at ${sym("T", "2")}`, "start", "pp-small")
      + axes(gx, gy, 130, 136, sym("t"), "") + text(gx + 9, 28, sym("T"), "start") + line(gx, y2, gx + 124, y2, "pp-a pp-dash") + path(range(0, 6, 40).map(at), "pp-b") + dot(x, y, 5.5, "pp-b pp-full") + text(gx - 14, y2 + 5, sym("T", "2"), "end") + text(gx - 14, gy - COOL.from * 76 + 7, sym("T", "1"), "end");
  },
};

// ---------- the ideal gas ----------
/** A cylinder that stands on y, open at the top, with a piston h above its floor. */
const standing = (x: number, y: number, w: number, h: number, top: number): string => path([[x, top], [x, y], [x + w, y], [x + w, top]], "pp-line") + box(x, y - h - 10, w, 10) + line(x + w / 2, y - h - 10, x + w / 2, top - 6, "pp-ground");
const squeeze: Picture = {
  entries: ["ideal-gas-law", "ideal-gas-law-molecules", "ideal-gas-two-states"], title: "Half the room, twice the pressure", w: 360, h: 218, still: 0.1, loop: 6,
  alt: "Two cylinders with the same number of molecules moving at the same speeds. In the second the piston leaves half the volume, and the column that shows the pressure is twice as high.",
  caption: "Both cylinders hold the same amount of an ideal gas at the same temperature T, so the molecules are equally fast. With half the volume they hit each part of the walls twice as often, and the pressure is twice as large. pV stays the same. The molecules are drawn far too large and too few.",
  draw(t) {
    const g = 174, one = (x: number, h: number, p: number, a: string, b: string): string => gas(0, 10, x, g - h, 94, h, t, 6, { r: 3, pad: 3 / p, up: p }) + standing(x, g, 94, h, 32) + bar(x + 112, g, 22, 44 * p, "pp-area-b", b) + text(x + 47, g + 19, a) + text(x + 47, g + 37, sym("T"));
    return one(20, 124, 1, sym("V"), sym("p")) + one(204, 62, 2, `${half}${sym("V")}`, `2${sym("p")}`);
  },
};
const HOT = { w: 122, r: 3.5, loop: 8 };
const hotter: Picture = {
  entries: ["pressure-molecular-speed", "average-molecular-kinetic-energy", "internal-energy-monatomic"], title: "Four times as hot, twice as fast", w: 360, h: 188, still: 0.2, loop: HOT.loop,
  alt: "Two boxes of the same size with the same molecules. In the second the absolute temperature is four times as high, the molecules move twice as fast, and the column that shows the pressure is four times as high.",
  caption: "The average kinetic energy of the molecules is proportional to the absolute temperature T, and energy goes with the square of the speed. So at 4T they move twice as fast. They hit the walls twice as hard and twice as often, and the pressure is four times as large. The tails show how far each has just come. Collisions between molecules are left out.",
  draw(t) {
    const g = 150, one = (x: number, k: number, a: string, b: string): string => box(x, g - HOT.w, HOT.w, HOT.w, "pp-frame") + gas(0, 8, x, g - HOT.w, HOT.w, HOT.w, t, HOT.loop / k, { r: HOT.r, tail: 0.2 }) + bar(x + HOT.w + 12, g, 20, 30 * k * k, "pp-area-b", b) + text(x + HOT.w / 2, g + 19, a);
    return one(14, 1, sym("T"), sym("p")) + one(192, 2, `4${sym("T")}`, `4${sym("p")}`);
  },
};
const mixed: Picture = {
  entries: ["rms-speed", "rms-speed-molar", "average-molecular-speed"], title: "Light and heavy molecules at one temperature", w: 360, h: 180, still: 0.2, loop: HOT.loop,
  alt: "Two boxes of gas at the same temperature. The molecules on the right have four times the mass of those on the left and move half as fast, with tails half as long.",
  caption: "Both gases are at the same temperature, so their molecules have the same average kinetic energy from moving from place to place. Those on the right have four times the mass, so they move half as fast on average. Helium and methane are such a pair. The tails show how far each has just come. Collisions between molecules are left out.",
  draw(t) {
    const g = 142, R = HOT.r * 4 ** (1 / 3), W = HOT.w - 2 * HOT.r, w = W + 2 * R; // both have the same room between the turning points
    return box(32, g - HOT.w, HOT.w, HOT.w, "pp-frame") + gas(0, 8, 32, g - HOT.w, HOT.w, HOT.w, t, HOT.loop / 2, { cls: "pp-b", tail: 0.2 }) + box(204, g - w, w, w, "pp-frame") + gas(0, 8, 204, g - w, w, w, t, HOT.loop, { r: R, tail: 0.2 }) + text(93, g + 22, `mass ${sym("m")}`) + text(204 + w / 2, g + 22, `mass 4${sym("m")}`);
  },
};
export const DALTON = [6, 3]; // molecules of each gas: at one volume and temperature the pressures are in the same ratio
const dalton: Picture = {
  entries: ["partial-pressures", "partial-pressure-mole-fraction"], title: "Two gases in one box", w: 360, h: 164, still: 0.2, loop: 8,
  alt: "Three boxes of the same size. The first holds six molecules of one gas, the second three of another, and the third holds all nine. The column for the pressure of the third is as high as the other two on top of each other.",
  caption: "Each gas presses on the walls as if it had the box to itself. Put together in one box of the same size at the same temperature, their pressures add up. The second gas has half as many molecules as the first, so it adds half as much pressure. The first has 6 of the 9 molecules, a mole fraction of 2/3, and gives 2/3 of the whole pressure.",
  draw(t) {
    const g = 126, w = 78, k = 14, [a, b] = DALTON as [number, number], one = (x: number, first: boolean, second: boolean): string => box(x, g - 98, w, 98, "pp-frame") + (first ? gas(0, a, x, g - 98, w, 98, t, 8) : "") + (second ? gas(a, a + b, x, g - 98, w, 98, t, 8, { cls: "pp-b" }) : "") + (first ? bar(x + w + 8, g, 18, a * 10, "pp-area") : "") + (second ? bar(x + w + 8, g - (first ? a * 10 : 0), 18, b * 10, "pp-area-b") : "");
    return one(8, true, false) + one(126, false, true) + one(244, true, true) + text(8 + w + 17, g + k + 5, sym("p", "1")) + text(126 + w + 17, g + k + 5, sym("p", "2")) + text(352, g + k + 5, `${sym("p")} = ${sym("p", "1")} + ${sym("p", "2")}`, "end");
  },
};
/** A molecule among others that are held still. The starting numbers were picked so that it stays in view and its hits come as the formula says on average. */
export const CROWD = { w: 160, h: 150, r: 5, long: 480 };
export function crowd(count: number, seed: number): { others: Pt[]; path: Pt[] } {
  let s = seed, left = CROWD.long, last = -1;
  const next = (): number => (s = (s * 16807) % 2147483647) / 2147483647, others: Pt[] = [];
  while (others.length <= count) { const x = 8 + next() * 144, y = 8 + next() * 134; if (others.every(([a, b]) => Math.hypot(a - x, b - y) > 15)) others.push([x, y]); }
  const track: Pt[] = [others.pop()!];
  let a = 6.283 * next(), [x, y] = track[0]!;
  while (left > 0) {
    const ux = Math.cos(a), uy = Math.sin(a);
    let d = left, hit = -1;
    others.forEach(([p, q], i) => { const b = (p - x) * ux + (q - y) * uy, k = b * b - ((p - x) ** 2 + (q - y) ** 2 - 4 * CROWD.r ** 2); if (i !== last && b > 0 && k > 0 && b - Math.sqrt(k) < d) { d = b - Math.sqrt(k); hit = i; } });
    x += ux * d; y += uy * d; left -= d; track.push([x, y]); last = hit;
    if (hit >= 0) { const nx = (x - others[hit]![0]) / (2 * CROWD.r), ny = (y - others[hit]![1]) / (2 * CROWD.r), k = 2 * (ux * nx + uy * ny); a = Math.atan2(uy - k * ny, ux - k * nx); }
  }
  return { others, path: track };
}
export const PATHS = [crowd(15, 304779), crowd(30, 270436)];
const freePath: Picture = {
  entries: ["mean-free-path", "mean-free-time"], title: "How far until the next hit?", w: 360, h: 200, still: 5.6, loop: 5.6,
  alt: "Two crowds of molecules, the second twice as dense. A molecule zigzags through each, turning at every hit. In the denser crowd it is hit twice as often, so its straight stretches are half as long on average.",
  caption: "The dark molecule turns each time it hits another. The straight stretches between the hits have different lengths, and λ is their average. At twice the pressure and the same temperature there are twice as many molecules in the same space, so λ is half as long. The speeds are the same, so the average time τ between hits is halved too. The other molecules are held still here to make the path easy to see.",
  draw(t) {
    return PATHS.map(({ others, path: track }, i) => {
      const X = 12 + i * 176, Y = 8, seen: Pt[] = [track[0]!];
      let left = Math.min(1, t / 5) * CROWD.long;
      for (let k = 1; k < track.length && left > 0; k++) { const [a, b] = track[k - 1]!, [c, d] = track[k]!, L = Math.hypot(c - a, d - b), f = Math.min(1, left / L); seen.push([a + (c - a) * f, b + (d - b) * f]); left -= L; }
      const at = seen.map(([x, y]): Pt => [X + x, Y + y]), [ex, ey] = at[at.length - 1]!;
      return box(X, Y, CROWD.w, CROWD.h, "pp-dashed") + others.map(([x, y]) => dot(X + x, Y + y, CROWD.r, "pp-block")).join("") + path(at, "pp-b") + dot(ex, ey, CROWD.r, "pp-a pp-full") + text(X + 80, 182, i ? `2${sym("p")}: ${half}${sym("λ")} on average` : `${sym("p")}: ${sym("λ")} on average`);
    }).join("");
  },
};
/** The three speeds, as multiples of the most probable one. */
export const SPEEDS = { p: 1, mean: 2 / Math.sqrt(Math.PI), rms: Math.sqrt(1.5) };
export const spread = (x: number): number => (4 / Math.sqrt(Math.PI)) * x * x * Math.exp(-x * x);
const speeds: Picture = {
  entries: ["maxwell-boltzmann-distribution", "most-probable-speed", "average-molecular-speed", "rms-speed"], title: "Three speeds that sum up a gas", w: 360, h: 222, still: 0,
  alt: "A humped curve of how the speeds of gas molecules are spread. Three upright lines close together mark the most probable speed at the peak, then the average speed, then the root-mean-square speed.",
  caption: "The higher the curve, the more molecules have about that speed. The most probable speed is at the peak. The few very fast molecules pull the average up, so it lies about 13% higher. Squaring counts the fast ones even more, so the rms speed is about 22% higher. This holds at any temperature.",
  draw() {
    const gx = 36, gy = 186, px = 106, at = (x: number): Pt => [gx + x * px, gy - spread(x) * 150], pts = range(0, 2.85, 90).map(at), mark = (x: number, up: number, cls: string): string => line(gx + x * px, gy, gx + x * px, up, cls);
    return area([[gx, gy], ...pts, [gx + 2.85 * px, gy]]) + path(pts, "pp-a") + axes(gx, gy, 316, 170, sym("v"), sym("f")) + mark(SPEEDS.p, 56, "pp-line") + mark(SPEEDS.mean, 36, "pp-c pp-dash") + mark(SPEEDS.rms, 56, "pp-b pp-dots") + text(gx + px - 6, 54, sym("v", "p"), "end", "pp-on") + text(gx + SPEEDS.mean * px, 29, sym("v&#772;")) + text(gx + SPEEDS.rms * px + 7, 54, sym("v", "rms"), "start", "pp-on");
  },
};
const ways: Picture = {
  entries: ["molar-heat-capacity-equipartition"], title: "Counting the ways to move", w: 360, h: 204, still: 0,
  alt: "A single atom has three straight arrows and three blocks of half R. A molecule of two atoms has three straight arrows, two curved arrows and five blocks of half R.",
  caption: "Each independent way to move adds ½R to the molar heat capacity C_V. A single atom can move in three directions, so d = 3. A molecule of two atoms can also turn in two ways, so d = 5. This is how such gases as nitrogen behave near room temperature, where the molecule does not yet vibrate.",
  draw() {
    const three = (x: number, y: number): string => arrow(x, y, x + 36, y, "pp-a") + arrow(x, y, x, y - 36, "pp-a") + arrow(x, y, x - 23, y + 23, "pp-a"), pair = (x: number, y: number): string => line(x - 22, y, x + 22, y, "pp-line") + dot(x - 22, y, 9, "pp-block") + dot(x + 22, y, 9, "pp-block");
    const blocks = (y: number, k: number): string => range(0, k - 1, k - 1).map((i) => box(196 + i * 31, y, 31, 30) + text(211.5 + i * 31, y + 20, `${half}${sym("R")}`)).join("") + text(196, y - 11, `${sym("C", "V")}, ${sym("d")} = ${k}`, "start"), y = 150, x = 134;
    // the molecule of two atoms, twice: its three directions, and its two ways to turn, in the page and about an upright axis
    const spin = (a: number, b: number, cy: number, u: number, v: number): string => { const at = (q: number): Pt => [x + a * Math.cos(q), cy - b * Math.sin(q)], end = at(v), near = at(v - (Math.sign(v - u) * 8) / a); return path(range(u, v, 24).map(at), "pp-b") + arrow(...near, ...end, "pp-b", 9); };
    return three(46, 52) + dot(46, 52, 9, "pp-block") + blocks(38, 3) + pair(46, y) + three(46, y) + pair(x, y) + line(x, y, x, y + 46, "pp-thin pp-dash") + spin(38, 38, y, 0.7, 2.5) + spin(20, 7, y + 36, 2.6, 6.9) + blocks(136, 5);
  },
};
/** Vapour pressure of water in Pa at some temperatures in °C: University Physics 2, section 2.2, table "Vapor Pressure of Water at Various Temperatures". */
export const VAPOUR: Pt[] = [[5, 872.3], [8, 1073], [10, 1228], [13, 1497], [15, 1705], [18, 2063], [20, 2338], [23, 2809], [25, 3167], [30, 4243], [35, 5623]];
/** The same in hPa at any T from 5 to 35 °C, growing by equal ratios between two rows of the table. */
export const saturated = (T: number): number => { const i = Math.max(1, VAPOUR.findIndex(([q]) => q >= T)), [a, p] = VAPOUR[i - 1]!, [b, q] = VAPOUR[i]!; return (p * (q / p) ** ((T - a) / (b - a))) / 100; };
export const AIR = { from: 30, RH: 0.5 };
const vapour = AIR.RH * saturated(AIR.from);
/** The dew point: where the curve comes down to the pressure of the vapour, between the rows for 18 and 20 °C. */
export const DEW = 18 + (2 * Math.log((100 * vapour) / 2063)) / Math.log(2338 / 2063);
const damp: Picture = {
  entries: ["relative-humidity"], title: "Cooler air, higher humidity", w: 360, h: 226, still: 1.6, loop: 5,
  alt: "A rising curve shows the highest pressure that water vapour can have at each temperature. A dot below it moves left as the air cools, until it meets the curve. A column beside it shows the relative humidity growing from 50 to 100 per cent.",
  caption: "The relative humidity is the height of the dot, p_w, as a share of the height of the curve above it, p_sat. When this air cools, p_w stays the same but p_sat drops, so the relative humidity rises. At 100% drops begin to form: this is how dew gets on the grass. The curve is that of water.",
  draw(t) {
    const gx = 40, gy = 182, X = (T: number): number => gx + (T - 5) * 6.8, Y = (p: number): number => gy - p * 2.6, T = AIR.from + (DEW - AIR.from) * Math.min(1, t / 4), sat = saturated(T), RH = vapour / sat;
    return axes(gx, gy, 216, 160, "", "") + text(gx + 9, 29, sym("p"), "start") + text(250, gy + 19, sym("T"), "end") + range(10, 30, 2).map((q) => line(X(q), gy, X(q), gy + 5, "pp-line") + text(X(q), gy + 20, `${q} °C`, "middle", "pp-small")).join("") + path(range(5, 33, 50).map((q) => [X(q), Y(saturated(q))]), "pp-a")
      + line(X(AIR.from), Y(vapour), X(DEW), Y(vapour), "pp-thin pp-dash") + (sat - vapour > 1 ? line(X(T), Y(vapour), X(T), Y(sat), "pp-line pp-dots") : "") + line(X(T), gy, X(T), Y(vapour), "pp-b") + dot(X(T), Y(sat), 3.5, "pp-a pp-full") + dot(X(T), Y(vapour), 5.5, "pp-b pp-full") + text(X(20) - 24, Y(saturated(20)) - 16, sym("p", "sat"), "end") + text(X(T) + 9, gy - 14, sym("p", "w"), "start")
      + bar(292, gy, 32, 130 * RH, "pp-area-b", "RH") + box(292, gy - 130, 32, 130, "pp-frame") + text(308, 42, `${Math.round(100 * RH)}%`);
  },
};

// ---------- work, and the first law ----------
/** A piston that moves in a cylinder lying above a graph, so that its place is the volume on the axis below. */
const lying = (gx: number, V: number, end: number, top = 10): string => path([[gx + end, top], [gx, top], [gx, top + 36], [gx + end, top + 36]], "pp-line") + rect(gx, top, V, 36, "pp-area") + box(gx + V, top, 10, 36) + line(gx + V + 10, top + 18, gx + V + 40, top + 18, "pp-ground");
const V1 = 70, V2 = 236;
const working = (p: (V: number) => number) => (t: number): string => {
  const gx = 44, gy = 202, f = Math.min(1, t / 3.2), V = V1 + (V2 - V1) * (3 * f * f - 2 * f ** 3), at = (v: number): Pt => [gx + v, gy - p(v)];
  return lying(gx, V, 262) + axes(gx, gy, 300, 136, sym("V"), sym("p")) + area([[gx + V1, gy], ...range(V1, V, 40).map(at), [gx + V, gy]], "pp-area-b") + path(range(V1, V2, 60).map(at), "pp-a") + line(gx + V, 46, gx + V, gy, "pp-thin pp-dash") + dot(...at(V), 5.5, "pp-a pp-full") + line(gx + V1, gy, gx + V1, gy - p(V1), "pp-thin") + text(gx + V1, gy + 18, sym("V", "1")) + text(gx + V2, gy + 18, sym("V", "2")) + (f > 0.4 ? text(gx + V1 + 28, gy - 22, sym("W")) : "");
};
const byGas: Picture = {
  entries: ["work-by-gas"], title: "Work as an area", w: 360, h: 226, still: 2, loop: 4,
  alt: "A gas pushes a piston to the right. Below, its pressure is drawn against its volume, and the area under the curve from the first volume to the present one is shaded.",
  caption: "The gas pushes the piston out slowly, from volume V₁ to V₂. The shaded area under the curve of pressure against volume is the work W it has done so far. Another way of getting from V₁ to V₂ would give another curve and, in general, another amount of work.",
  draw: working((V) => 62 + 44 * Math.cos((Math.PI * (V - V1)) / 230)),
};
const steady: Picture = {
  entries: ["work-constant-pressure"], title: "Work at a steady pressure", w: 360, h: 226, still: 2, loop: 4,
  alt: "A gas pushes a piston to the right at a constant pressure. Below, the pressure is a level line, and the area under it is a rectangle of height p and width V2 minus V1.",
  caption: "Here the gas is warmed as it expands slowly, so that its pressure stays the same. The area under the line is then a rectangle: its height is p and its full width is V₂ − V₁. That area is the work W.",
  draw: working(() => 84),
};
export const DOUBLING = { V: 62, p: 122 };
const doubling: Picture = {
  entries: ["work-isothermal"], title: "Each doubling gives the same work", w: 360, h: 200, still: 0,
  alt: "A curve of pressure against volume at constant temperature. The area under it from V to 2V is tall and narrow, and the area from 2V to 4V is low and wide. The two areas are equal.",
  caption: "An ideal gas expands slowly at constant temperature, so its pressure halves each time its volume doubles. The second doubling covers twice the volume at half the pressure. The two areas are equal, and so is the work done. Only the ratio of the volumes counts.",
  draw() {
    const gx = 40, gy = 160, { V, p } = DOUBLING, at = (v: number): Pt => [gx + v, gy - (p * V) / v], under = (a: number, b: number, cls: string): string => area([[gx + a, gy], ...range(a, b, 30).map(at), [gx + b, gy]], cls);
    return under(V, 2 * V, "pp-area-b") + under(2 * V, 4 * V, "pp-area") + axes(gx, gy, 312, 146, "", sym("p")) + path(range(54, 290, 80).map(at), "pp-a") + [1, 2, 4].map((k) => line(gx + k * V, gy, ...at(k * V), "pp-line") + text(gx + k * V, gy + 20, `${k > 1 ? k : ""}${sym("V")}`)).join("") + text(gx + 1.45 * V, gy - 28, sym("W")) + text(gx + 2.8 * V, gy - 15, sym("W"));
  },
};
const books: Picture = {
  entries: ["first-law-of-thermodynamics"], title: "Heat in, work out, and what stays", w: 360, h: 176, still: 0,
  alt: "A wide band of heat Q enters a system. Part of it leaves on the other side as a narrower band of work W. The rest stays inside as a rise in the internal energy.",
  caption: "The widths of the bands stand for amounts of energy. Of the heat Q that goes in, a part comes out again as work W. What is left stays in the system and raises its internal energy, so ΔE_int = Q − W. No energy is lost on the way.",
  draw() {
    const u = 15, y = 40, y2 = y + 3 * u, y3 = y + 5 * u, x = 226;
    return rect(28, y, x - 28, 5 * u, "pp-area-b") + rect(x, y2, 90, 2 * u, "pp-area") + area([[x + 90, y2], [x + 102, y2 + u], [x + 90, y3]]) + path([[x, y3], [28, y3], [28, y], [x, y], [x, y2], [x + 90, y2], [x + 102, y2 + u], [x + 90, y3], [x, y3]], "pp-line") + line(130, y2, x, y2, "pp-line pp-dash") + box(118, 18, 122, 120, "pp-dashed")
      + text(74, y + 2.5 * u + 5, sym("Q")) + text(178, y + 1.5 * u + 6, `${D}${sym("E", "int")}`) + text(284, y2 + u + 5, sym("W")) + text(70, 134, "heat in", "middle", "pp-small") + text(290, 134, "work out", "middle", "pp-small") + text(179, 158, "system", "middle", "pp-small");
  },
};
export const WARM = 1.3; // ratio of the absolute temperatures after and before
const twoWays: Picture = {
  entries: ["heat-capacity-difference", "heat-capacity-ratio", "heat-constant-volume", "internal-energy-change-ideal-gas"], title: "Warming a gas with the lid fixed or free", w: 360, h: 226, still: 0,
  alt: "Two equal amounts of gas are warmed by the same amount. On the left the lid is fixed, and the heat is a bar of three units. On the right the piston rises, and the heat is the same bar with two more units for the work.",
  caption: "Equal amounts of the same ideal gas warm up by the same ΔT, so their internal energy grows by the same amount, nC_VΔT. On the right the pressure stays constant and the gas also lifts the piston. That work takes the extra heat nRΔT. The bars are to scale for an ideal gas of single atoms, where C_V is 3/2 R and C_p is 5/2 R. Their ratio γ is 5/3.",
  draw() {
    const g = 128, h = 74, u = 28, w = 92, heat = (x: number, s: string, more: string): string => rect(x, 144, 3 * u, 26, "pp-area") + box(x, 144, 3 * u, 26, "pp-frame") + text(x + 1.5 * u, 162, `${sym("n")}${sym("C", "V")}${D}${sym("T")}`) + (more ? rect(x + 3 * u, 144, 2 * u, 26, "pp-area-b") + box(x + 3 * u, 144, 2 * u, 26, "pp-frame") + text(x + 4 * u, 162, more) : "") + text(x + (more ? 2.5 : 1.5) * u, 192, `${sym("Q")} = ${sym("n")}${s}${D}${sym("T")}`);
    return rect(38, g - h, w, h, "pp-area") + path([[38, 18], [38, g], [38 + w, g], [38 + w, 18]], "pp-line") + box(38, g - h - 10, w, 10) + area([[38, g - h - 10], [38, g - h - 20], [48, g - h - 10]], "pp-nut") + area([[38 + w, g - h - 10], [38 + w, g - h - 20], [28 + w, g - h - 10]], "pp-nut") + text(38 + w / 2, g - h / 2 + 5, "lid fixed")
      + rect(222, g - h * WARM, w, h * WARM, "pp-area") + standing(222, g, w, h * WARM, 18) + line(222, g - h, 222 + w, g - h, "pp-line pp-dash") + text(222 + w / 2, g - h / 2 + 9, "lid free") + arrow(332, g - h, 332, g - h * WARM - 10, "pp-b", 8) + heat(42, sym("C", "V"), "") + heat(198, sym("C", "p"), `${sym("n")}${sym("R")}${D}${sym("T")}`);
  },
};
export const SQUASH = { gamma: 1.4, V1: 236, V2: 84, p1: 28, T1: 62 };
const adiabat: Picture = {
  entries: ["adiabatic-pressure-volume", "adiabatic-temperature-volume", "adiabatic-temperature-pressure"], title: "Squeezed with no way out for the heat", w: 360, h: 236, still: 1.35, loop: 4,
  alt: "A piston squeezes a gas and lets it expand again. Its pressure follows a curve that is steeper than the dashed curve for a constant temperature. A column shows the temperature rising as the gas is squeezed.",
  caption: "No heat can get in or out of this gas. The work done in squeezing it stays in the gas and warms it. So its pressure, on the solid curve, rises faster than on the dashed curve, where the temperature stays the same. The change is slow, and the curves are to scale for an ideal gas such as air, with γ = 1.4.",
  draw(t) {
    const gx = 40, gy = 208, { gamma: k, V1: a, V2: b, p1, T1 } = SQUASH, V = (a + b) / 2 + ((a - b) / 2) * Math.cos((Math.PI * t) / 2), p = (v: number): number => p1 * (a / v) ** k, T = T1 * (a / V) ** (k - 1);
    return lying(gx, V, 256) + axes(gx, gy, 262, 146, sym("V"), sym("p")) + path(range(b, a, 60).map((v) => [gx + v, gy - (p1 * a) / v]), "pp-c pp-dash") + path(range(b, a, 60).map((v) => [gx + v, gy - p(v)]), "pp-a") + line(gx + V, 46, gx + V, gy - p(V), "pp-thin pp-dash") + dot(gx + V, gy - p(V), 5.5, "pp-a pp-full")
      + text(gx + 142, gy - 84, "no heat flow", "start", "pp-small pp-on") + text(gx + 138, gy - 14, "same temperature", "middle", "pp-small") + bar(320, gy, 22, T, "pp-area-b", sym("T"));
  },
};

// ---------- engines, refrigerators and the Carnot cycle ----------
const reservoir = (x: number, y: number, w: number, label: string, hot: boolean): string => rect(x, y, w, 28, hot ? "pp-area-b" : "pp-area") + box(x, y, w, 28, "pp-frame") + text(x + w / 2, y + 19, label);
/** Heat and work in one cycle, in px of band width. */
export const ENGINE = { h: 60, c: 40, w: 20 }, FRIDGE = { h: 60, c: 45, w: 15 };
const engine: Picture = {
  entries: ["heat-engine-work", "engine-efficiency"], title: "What an engine does with heat", w: 360, h: 236, still: 0,
  alt: "A wide band of heat flows from a hot reservoir down into an engine. A narrow band of work leaves to the side, and the rest of the heat goes on down to a cold reservoir.",
  caption: "The widths of the bands stand for the energy in one full cycle. This engine takes in the heat Q_h, turns a third of it into work W, and gives the other two thirds to the cold reservoir as heat Q_c. Its efficiency is therefore 1/3. No engine that runs in cycles can turn all the heat into work.",
  draw() {
    const x = 140, { h, c, w } = ENGINE;
    return flow(x, 36, 78, h, "pp-area-b", true) + flow(x + 10, 142, 58, c, "pp-area", true) + flow(x + 40, 118, 108, w, "pp-area-b") + dot(x, 118, 42, "pp-nut") + reservoir(x - 90, 8, 180, "hot reservoir", true) + reservoir(x - 90, 200, 180, "cold reservoir", false) + text(x, 123, "engine") + text(x - 40, 62, sym("Q", "h"), "end") + text(x - 22, 184, sym("Q", "c"), "end") + text(x + 158, 123, sym("W"), "start");
  },
};
const fridge: Picture = {
  entries: ["refrigerator-performance", "heat-pump-performance"], title: "Pumping heat uphill", w: 360, h: 236, still: 0,
  alt: "A machine takes a band of heat up from a cold reservoir and a narrow band of work from the side. A wider band, the two together, goes up to a hot reservoir.",
  caption: "Work W drives this machine to move heat from the cold side to the hot side. The hot side gets both, so Q_h = Q_c + W. The widths stand for the energy in one full cycle. Here each joule of work takes 3 joules out of the cold side, so K_R = 3 as a refrigerator, and brings 4 joules to the hot side, so K_P = 4 as a heat pump.",
  draw() {
    const x = 140, { h, c, w } = FRIDGE;
    return flow(x, 100, -62, h, "pp-area-b", true) + flow(x, 200, -40, c, "pp-area", true) + flow(x + 150, 118, -108, w, "pp-area-b") + dot(x, 118, 42, "pp-nut") + reservoir(x - 90, 8, 180, "hot reservoir", true) + reservoir(x - 90, 200, 180, "cold reservoir", false) + text(x, 123, "machine") + text(x - 40, 66, sym("Q", "h"), "end") + text(x - 32, 184, sym("Q", "c"), "end") + text(x + 158, 123, sym("W"), "start");
  },
};
/** The four corners of a Carnot cycle of a gas of single atoms, with T_h = 1.5 T_c, V in units of the first volume. */
export const CARNOT = { gamma: 5 / 3, Tc: 1, Th: 1.5, V: [1, 2.6, 2.6 * 1.5 ** 1.5, 1.5 ** 1.5] };
/** Volume and pressure after s of the four steps. Along each step the volume grows by equal ratios. */
export function carnot(s: number): Pt {
  const i = Math.floor(s) % 4, f = s % 1, V = CARNOT.V[i]! * (CARNOT.V[(i + 1) % 4]! / CARNOT.V[i]!) ** f, { Tc, Th, gamma: k } = CARNOT;
  return [V, [Th, Th * (CARNOT.V[1]! / V) ** (k - 1), Tc, Tc * (CARNOT.V[3]! / V) ** (k - 1)][i]! / V];
}
const STEPS = ["1. Heat in from the hot side", "2. No heat flow, it cools", "3. Heat out to the cold side", "4. No heat flow, it warms"];
const cycle: Picture = {
  entries: ["carnot-efficiency"], title: "The four steps of a Carnot cycle", w: 360, h: 236, still: 0.9, loop: 8,
  alt: "A closed loop of pressure against volume with two gently falling sides, at the hot and the cold temperature, joined by two steeper ones. A dot goes round it clockwise while a piston above moves out and back in.",
  caption: "The gas expands while it takes in heat at T_h, and is squeezed back while it gives off heat at T_c. The shaded area is the work gained in each round. Here T_h is one and a half times T_c, both as absolute temperatures, so the gas gives off two thirds of the heat it takes in and turns a third into work: the efficiency is 1 − 1/1.5. Every step is slow enough to be reversible, and no engine between these two temperatures does better.",
  draw(t) {
    const gx = 40, gy = 206, at = ([V, p]: Pt): Pt => [gx + V * 53, gy - p * 88], leg = (i: number): Pt[] => range(i, i + 0.9999, 30).map((s) => at(carnot(s))), [V] = carnot(t / 2), here = at(carnot(t / 2)), m = at(carnot(0.45)), q = at(carnot(2.5));
    return lying(gx, V * 53, 268, 8) + axes(gx, gy, 306, 146, sym("V"), sym("p")) + area([0, 1, 2, 3].flatMap(leg), "pp-area-b") + path(leg(0), "pp-b pp-thick") + path(leg(1), "pp-line pp-dash") + path(leg(2), "pp-a pp-thick") + path(leg(3), "pp-line pp-dash") + text(m[0] + 10, m[1] - 8, sym("T", "h"), "start") + text(q[0] - 4, q[1] + 23, sym("T", "c"), "end", "pp-on") + dot(...here, 6, "pp-c pp-full") + text(348, 76, STEPS[Math.floor(t / 2) % 4]!, "end");
  },
};
export const HOUSE = { in: 293, out: [273, 253] };
const gap: Picture = {
  entries: ["carnot-heat-pump-performance", "carnot-refrigerator-performance"], title: "A small step up is cheap", w: 360, h: 236, still: 0,
  alt: "Two columns measured from absolute zero, for a room at 20 degrees and the air outside at 0 and at minus 20 degrees. The thin slice at the top is the work, and it is twice as thick for the larger difference.",
  caption: "Each column is the heat Q_h given to a room at 20 °C by an ideal heat pump, one that is reversible. Heights go with the absolute temperatures: the heat Q_c from outside goes with T_c, and the work W with the small rest, T_h − T_c. Twice the difference takes twice the work. Real heat pumps need more. For an ideal refrigerator between the same temperatures, K_R = Q_c/W, which is always 1 less than K_P.",
  draw() {
    const k = 0.56, g = 206;
    return HOUSE.out.map((c, i) => {
      const x = 62 + i * 182, h = HOUSE.in * k, q = c * k;
      return rect(x, g - q, 56, q, "pp-area") + rect(x, g - h, 56, h - q, "pp-area-b") + box(x, g - h, 56, h, "pp-frame") + line(x - 8, g - q, x + 56, g - q, "pp-line") + line(x - 8, g - h, x, g - h, "pp-line") + text(x - 12, g - h - 1, sym("T", "h"), "end") + text(x - 12, g - q + 11, sym("T", "c"), "end") + text(x + 28, g - q / 2 + 5, sym("Q", "c")) + text(x + 64, g - (q + h) / 2 + 5, sym("W"), "start") + line(x - 8, g, x + 64, g, "pp-ground") + text(x - 12, g + 5, "0 K", "end", "pp-small") + text(x + 28, g + 22, `${c - 273} °C outside`.replace("-", "−")) + text(x + 28, 22, `${sym("K", "P")} = ${(HOUSE.in / (HOUSE.in - c)).toFixed(1)}`) ;
    }).join("");
  },
};

// ---------- entropy ----------
const downhill: Picture = {
  entries: ["entropy-change-constant-temperature", "second-law-entropy"], title: "Why heat flows from hot to cold", w: 360, h: 226, still: 0,
  alt: "Heat Q flows from a hot block to a cold one. Below, the hot block loses a small amount of entropy and the cold block gains twice as much, so the total goes up.",
  caption: "The same heat Q leaves the hot block and enters the cold one, and both are so large that their temperatures hardly change. Here T_h is twice T_c on the absolute scale, so the cold block gains twice the entropy that the hot one loses. The total goes up. The other way round it would go down, and that never happens by itself.",
  draw() {
    const u = 34, y = 160, col = (x: number, k: number, cls: string, label: string): string => (k > 0 ? rect(x - 18, y - k * u, 36, k * u, cls) + box(x - 18, y - k * u, 36, k * u, "pp-frame") : rect(x - 18, y, 36, -k * u, cls) + box(x - 18, y, 36, -k * u, "pp-frame")) + text(x, k > 0 ? y + 19 : y + u + 18, label);
    return rect(24, 10, 104, 50, "pp-area-b") + box(24, 10, 104, 50, "pp-frame") + rect(232, 10, 104, 50, "pp-area") + box(232, 10, 104, 50, "pp-frame") + text(76, 40, `hot, ${sym("T", "h")}`) + text(284, 40, `cold, ${sym("T", "c")}`) + flow(128, 35, 104, 26, "pp-area-b") + text(176, 40, sym("Q"))
      + line(24, y, 336, y, "pp-line") + col(76, -1, "pp-area-b", `−${sym("Q")}/${sym("T", "h")}`) + col(180, 1, "pp-block", "total") + col(284, 2, "pp-area", `${sym("Q")}/${sym("T", "c")}`) + text(24, 98, `${D}${sym("S")}`, "start");
  },
};
export const BURST = 1.5; // seconds until the wall in the middle is taken away
/** Place across the box of width w of a molecule that is kept in the left half until BURST. */
export function freed(x: number, v: number, w: number, t: number): number {
  const h = w / 2 - 4, held = (((x * h + v * Math.min(t, BURST)) % (2 * h)) + 2 * h) % (2 * h); // up to h, a radius short of the wall, on the way out, past h on the way back
  if (t <= BURST) return fold(held, h);
  return fold((held > h ? 2 * (w - h) + held : held) + v * (t - BURST), w);
}
const FREE = [27, 2.8] as const; // picked so that about half are on each side once the gas has spread
const release: Picture = {
  entries: ["entropy-change-expansion", "second-law-entropy"], title: "A gas let loose in an empty box", w: 360, h: 178, still: 1.2, loop: 7,
  alt: "Molecules move about in the left half of a box, behind a wall. The wall is taken away and they spread through the whole box. They do not gather in the left half again.",
  caption: "When the wall is taken away, the gas fills the whole box. No heat flows and no work is done, so the molecules keep their speeds and an ideal gas keeps its temperature. The entropy still goes up, by nR ln 2 for twice the volume. The molecules could all return to the left half only by a chance so small that it never happens in a real gas.",
  draw(t) {
    const x = 14, y = 10, w = 332, h = 130, r = 4, W = w - 2 * r;
    return box(x, y, w, h, "pp-frame") + (t < BURST ? line(180, y, 180, y + h, "pp-ground") : line(180, y + h, 180, y + h + 6, "pp-line")) + MOLECULES.map((m, i) => { const v = 50 + ((i * FREE[0]) % 80), a = i * 2.4 + FREE[1]; return dot(x + r + freed(m.x, v * Math.cos(a), W, t), y + r + fold(m.y * (h - 2 * r) + v * Math.sin(a) * t, h - 2 * r), r, "pp-a pp-full"); }).join("") + text(97, 166, sym("V", "1")) + (t < BURST ? text(263, 166, "empty") : text(263, 166, `now the whole box, ${sym("V", "2")}`));
  },
};

// Added 26 December 2026.
/** Heat in units of m c T_A: 1/T in units of 1/T_A after the heat q, and the area under it, which is ΔS in units of m c. */
export const WARMING = { ends: [0, 1, 3], inverse: (q: number): number => 1 / (1 + q), gained: (a: number, b: number): number => Math.log((1 + b) / (1 + a)) };
const slices: Picture = {
  entries: ["entropy-change", "entropy-change-heating"], title: "Heat divided by temperature, slice by slice", w: 360, h: 228, still: 0,
  alt: "A falling curve of one over the temperature against the heat taken in. The area under it is cut into thin upright slices. Two shaded parts, one tall and narrow and one low and wide, are equally large.",
  caption: "Each thin slice is a little heat dQ divided by the temperature T at that moment, and all the slices together are the change in entropy, ΔS. Going from T_A to 2T_A takes half as much heat as going from 2T_A to 4T_A, yet the two areas are equal, because only the ratio of the absolute temperatures counts. The object, of mass m, is warmed slowly at a steady pressure; a quick warming to the same temperature changes its entropy by as much. Its specific heat c stays the same, and nothing melts or boils.",
  draw() {
    const gx = 48, gy = 172, px = 92, H = 134, { inverse, ends } = WARMING, X = (q: number): number => gx + px * q, Y = (q: number): number => gy - H * inverse(q), under = (a: number, b: number): Pt[] => [[X(a), gy], ...range(a, b, 40).map((q): Pt => [X(q), Y(q)]), [X(b), gy]], mc = `${sym("m")}${sym("c")}`, TA = sym("T", "A");
    return area(under(0, 1), "pp-area-b") + area(under(1, 3)) + range(0.1, 2.9, 28).map((q) => line(X(q), gy, X(q), Y(q), "pp-thin pp-faint")).join("") + area(under(0.3, 0.4), "pp-b pp-full") + line(X(1), gy + 5, X(1), Y(1), "pp-line") + line(X(3), gy + 5, X(3), Y(3), "pp-line") + axes(gx, gy, 304, 158, "", "") + path(range(0, 3, 80).map((q) => [X(q), Y(q)]), "pp-a")
      + line(X(0.35), Y(0.35) - 3, X(0.6), 46, "pp-thin") + text(X(0.63), 43, `one slice: d${sym("Q")} wide, 1/${sym("T")} high`, "start") + text(X(0.68), gy - 24, `${mc} ln 2`, "middle", "pp-on") + text(X(1.9), gy - 14, `${mc} ln 2`, "middle", "pp-on") + text(X(1.55), 84, `${D}${sym("S")} = both areas`, "start")
      + text(gx - 6, 22, `1/${sym("T")}`, "end") + text(gx - 6, Y(0) + 5, `1/${TA}`, "end") + ["", "2", "4"].map((k, i) => text(X(ends[i]!), gy + 21, k + TA)).join("") + ["0", `${mc}${TA}`, `3${mc}${TA}`].map((s, i) => text(X(ends[i]!), gy + 45, s)).join("") + text(8, gy + 21, sym("T"), "start") + text(8, gy + 45, sym("Q"), "start");
  },
};
/** The Carnot cycle above as temperature against entropy: T in units of T_c, S in any unit. */
export const TS = { Tc: 1, Th: 1.5, S: [1, 3] };
/** Entropy and temperature after s of the four steps. */
export function around(s: number): Pt {
  const i = Math.floor(s) % 4, f = s % 1, [a, b] = TS.S as Pt;
  return [[a + (b - a) * f, TS.Th], [b, TS.Th + (TS.Tc - TS.Th) * f], [b + (a - b) * f, TS.Tc], [a, TS.Tc + (TS.Th - TS.Tc) * f]][i] as Pt;
}
const roundTrip: Picture = {
  entries: ["entropy-reversible-cycle"], title: "Entropy borrowed and given back", w: 360, h: 232, still: 1, loop: 8,
  alt: "A rectangle on a graph of temperature against entropy. A dot runs round it clockwise: right along the top at the hot temperature, down, left along the bottom at the cold temperature, and up again to where it began.",
  caption: "This is a Carnot cycle, the simplest reversible one. The gas takes in the heat Q_h at the hot temperature T_h, both shaded areas together, and its entropy S grows by Q_h/T_h. It gives off less heat, Q_c, the lower area, but at the lower temperature T_c, so its entropy falls by just as much. After any complete reversible cycle the entropy is back where it started.",
  draw(t) {
    const gx = 44, gy = 206, X = (S: number): number => gx + 78 * S - 10, Y = (T: number): number => gy - 92 * T, [a, b] = TS.S.map(X) as Pt, h = Y(TS.Th), c = Y(TS.Tc), [S, T] = around(t / 2), Qc = sym("Q", "c"), Qh = sym("Q", "h");
    return rect(a, c, b - a, gy - c, "pp-area") + rect(a, h, b - a, c - h, "pp-area-b") + line(gx, h, a, h, "pp-thin pp-dash") + line(gx, c, a, c, "pp-thin pp-dash") + axes(gx, gy, 306, 178, sym("S"), sym("T")) + line(b, h, b, c, "pp-line pp-dash") + line(a, c, a, h, "pp-line pp-dash") + arrow(a, h, b, h, "pp-b pp-thick", 11) + arrow(b, c, a, c, "pp-a pp-thick", 11)
      + text(gx - 7, h + 5, sym("T", "h"), "end") + text(gx - 7, c + 5, sym("T", "c"), "end") + text((a + b) / 2, h - 11, `gains ${Qh}/${sym("T", "h")}`) + text((a + b) / 2, c + 23, `loses ${Qc}/${sym("T", "c")}`) + text((a + b) / 2, h + 28, `${Qh} − ${Qc}`) + text((a + b) / 2, gy - 22, Qc) + dot(X(S), Y(T), 6, "pp-c pp-full") + text(200, 18, STEPS[Math.floor(t / 2) % 4]!);
  },
};
/** Entropy of a system in two states that are set from outside, against T/T₀, and the temperatures after each round of cooling. */
export const STAIRS = { weak: (T: number): number => T, strong: (T: number): number => T / 2, T: [1, 0.5, 0.25, 0.125] };
const stairs: Picture = {
  entries: ["third-law-of-thermodynamics"], title: "Smaller and smaller steps down to zero", w: 360, h: 226, still: 0,
  alt: "Two lines of entropy against temperature fan out from the corner at absolute zero. A staircase between them runs to the left, down and across. Each step is half as large as the one before, and it crowds towards the corner.",
  caption: "Each upright step changes the state at a steady temperature T, for example by making a magnetic field stronger, and each level step then cools the system without any exchange of heat. The two lines are the entropy S of one system in a weak and in a strong field. They meet at absolute zero, so the change in entropy ΔS_T shrinks as T falls. Here T halves each round, starting from T_0, and no finite number of rounds reaches zero. The straight lines are only a sketch.",
  draw() {
    const gx = 36, gy = 186, k = 264, X = (T: number): number => gx + k * T, Y = (S: number): number => gy - 148 * S, { weak, strong, T } = STAIRS, T0 = sym("T", "0");
    return axes(gx, gy, 312, 172, sym("T"), sym("S")) + line(gx, gy, X(1.06), Y(weak(1.06)), "pp-line") + line(gx, gy, X(1.06), Y(strong(1.06)), "pp-line pp-dash") + T.slice(0, 3).map((q, i) => line(X(q), Y(strong(q)), X(q), gy + 5, "pp-thin pp-dash") + text(X(q), gy + 22, T0 + ["", "/2", "/4"][i])).join("")
      + T.map((q) => arrow(X(q), Y(weak(q)), X(q), Y(strong(q)), "pp-b", 4 + 6 * q) + arrow(X(q), Y(strong(q)), X(q / 2), Y(strong(q)), "pp-a", 4 + 6 * q)).join("") + text(X(1) + 9, Y(0.76), `${D}${sym("S", "T")}`, "start") + text(X(0.73), Y(0.5) - 8, "cools", "middle", "pp-small") + text(X(0.62), Y(0.8), "weak field", "end") + text(X(0.74), Y(0.17), "strong field", "middle", "pp-on") + text(gx - 6, gy + 18, "0", "end");
  },
};
/** Molecules in a box whose right wall has a marked patch and a hole of the same height. The numbers were picked so that both are reached equally often. */
export const WALL = { N: 26, W: 178, H: 112, patch: [12, 42] as Pt, hole: [68, 98] as Pt, loop: 7, r: 3, seed: [28.31, 1.55] as Pt };
export const wallRun = (seed: Pt): { x: number; y: number; vx: number; vy: number; out: number; hits: number[] }[] => Array.from({ length: WALL.N }, (_, i) => {
  const { W, H, patch, hole, loop } = WALL, v = 40 + ((i * seed[0]) % 60), a = i * 2.4 + seed[1], vx = v * Math.cos(a), vy = v * Math.sin(a), x = ((0.2 + i * 0.7549) % 1) * W, y = ((0.3 + i * 0.5698) % 1) * H, s = Math.abs(vx), hits: number[] = [];
  for (let t = (vx > 0 ? W - x : W + x) / s; t < loop; t += (2 * W) / s) { const q = fold(y + vy * t, H); if (q > hole[0] && q < hole[1]) return { x, y, vx, vy, out: t, hits }; if (q > patch[0] && q < patch[1]) hits.push(t); }
  return { x, y, vx, vy, out: 99, hits };
});
export const WALLED = wallRun(WALL.seed);
export const PARTS = [0, 60, 180].map((deg) => ({ deg, part: Math.max(0, Math.cos(deg * DEG)) })); // the share of the speed that points at the wall
const patchAndHole: Picture = {
  entries: ["wall-collision-rate"], title: "Counting hits, and why there is a quarter", w: 360, h: 236, still: 4.75, loop: WALL.loop,
  alt: "Molecules fly about in a box. Counters show how many hit a marked patch of the right wall and how many leave through a hole of the same size below it. Three arrows underneath show a velocity straight at a wall, at 60 degrees and away from it.",
  caption: "On average, the patch A is hit as often as a molecule leaves through the hole of the same size. Half of the molecules move towards the wall, and what counts is the part of their velocity (full arrow) that points at it (dashed arrow). Taken over all their directions in space, not only the flat ones drawn here, that part averages half the speed, so ½ × ½ gives the quarter. The molecules fly at random, and are drawn too large, too few and without collisions; a real hole must be so small that the gas inside hardly changes.",
  draw(t) {
    const x0 = 10, y0 = 10, { W, H, r, patch, hole } = WALL, wall = x0 + W + 2 * r + 2, top = y0 + r, vbar = '<tspan class="pp-i" text-decoration="overline">v</tspan>', count = (f: (m: (typeof WALLED)[number]) => number): number => WALLED.reduce((s, m) => s + f(m), 0);
    let s = path([[wall, y0], [x0, y0], [x0, y0 + H + 2 * r], [wall, y0 + H + 2 * r]], "pp-line") + path([[wall, y0], [wall, top + hole[0] - r]], "pp-ground") + path([[wall, top + hole[1] + r], [wall, y0 + H + 2 * r]], "pp-ground") + line(wall, top + patch[0] - r, wall, top + patch[1] + r, "pp-b pp-thick") + line(wall + 3, top + patch[0] - r, wall + 3, top + patch[1] + r, "pp-b pp-thick");
    for (const m of WALLED) {
      const at = (u: number): Pt => (u < m.out ? [x0 + r + fold(m.x + m.vx * u, W), top + fold(m.y + m.vy * u, H)] : [x0 + r + W + (u - m.out) * Math.abs(m.vx), top + fold(m.y + m.vy * m.out, H) + (u - m.out) * m.vy * (Math.floor((m.y + m.vy * m.out) / H) % 2 ? -1 : 1)]), [x, y] = at(t), hit = m.hits.find((u) => t >= u && t < u + 0.35);
      if (x < 350 && y > 6 && (x < wall || y < 114)) s += path(range(t - 0.18, t, 5).map(at), "pp-thin") + dot(x, y, r, "pp-a pp-full");
      if (hit !== undefined) { const [p, q] = at(hit); s += dot(p, q, 8, "pp-b"); }
    }
    s += text(wall + 12, top + (patch[0] + patch[1]) / 2 + 5, `hits on ${sym("A")}: ${count((m) => m.hits.filter((u) => u <= t).length)}`, "start", "pp-on") + text(wall + 12, 130, `out through the hole: ${count((m) => (m.out <= t ? 1 : 0))}`, "start", "pp-on") + text(350, 21, `${sym("J")} = ${half} × ${half} × ${sym("ρ")}${vbar}`, "end", "pp-on");
    return s + PARTS.map(({ deg, part }, i) => {
      const x = [40, 158, 300][i]!, y = 192, L = 42, dx = L * Math.cos(deg * DEG), dy = -L * Math.sin(deg * DEG), w = [92, 210, 326][i]!;
      return line(w, 154, w, 206, "pp-ground") + arrow(x, y, x + dx, y + dy, "pp-a") + (part ? arrow(x, y + 8, x + L * part, y + 8, "pp-b pp-dash", 7) : "") + dot(x, y, 4, "pp-a pp-full") + text(w - 26, 228, ["all of the speed", "half of it", "none"][i]!, "middle", "pp-small");
    }).join("");
  },
};
/** Three gas layers with drift speeds 2, 1 and 0 (in units of `drift` a second), and two molecules that cross into the middle one and back. Lengths are in the drawing's units. */
export const LAYERS = { y: [46, 106, 166], v: [2, 1, 0], drift: 28.5, x0: 90, W: 228, l: 60, loop: 8, go: 1, back: 5.6, flight: 1.5 };
/** Place of the molecule that lives in layer k, 0 or 2, at the time t, and the layer in which it last collided. */
export function crosser(k: number, t: number): { x: number; y: number; from: number; flying: boolean } {
  const { y, v, drift, x0, W, loop, go, back, flight: f } = LAYERS, home = v[k]! * drift, mid = v[1]! * drift, part = (a: number, b: number): number => Math.max(0, Math.min(t, b) - a), side = (57 / f) * part(go, go + f);
  const whole = home * (go + f) + 57 + mid * (back + f - go - f) + home * (loop - back - f), rest = W * Math.ceil(whole / W) - whole; // drifts sideways on the way back, so that the loop closes
  const run = [265, 230][k / 2]! - x0 + home * part(0, go + f) + side + mid * part(go + f, back + f) + (rest / f) * part(back, back + f) + home * part(back + f, loop), a = part(go, go + f) / f, b = part(back, back + f) / f;
  return { x: x0 + (((run % W) + W) % W), y: y[k]! + (y[1]! - y[k]!) * (a - b), from: t >= go + f && t < back + f ? 1 : k, flying: (a > 0 && a < 1) || (b > 0 && b < 1) };
}
const sliding: Picture = {
  entries: ["gas-viscosity"], title: "Molecules that carry momentum across", w: 360, h: 220, still: 2.3, loop: LAYERS.loop,
  alt: "Three layers of gas, one above the other. The top one drifts fast to the right, the middle one half as fast and the bottom one stands still. A molecule crosses from the top layer into the middle one with a long forward arrow, and another comes up from the bottom layer without an arrow.",
  caption: "Each molecule brings along the drift velocity (arrow) of the layer where it last collided, about one mean free path l away. One from the fast layer speeds the middle one up, and one from the layer at rest holds it back: that is the viscosity. For the same number of molecules in each cubic metre, a longer l bridges a larger difference in speed, so the gas is more viscous. This is a sketch, with the drift drawn far too large beside the random motion.",
  draw(t) {
    const { y, v, drift, x0, W, l } = LAYERS, cls = ["pp-a pp-full", "pp-wheel", "pp-b pp-full"], unit = 21, tri = (u: number): number => Math.abs((((u % 1) + 1) % 1) * 4 - 2) - 1;
    let s = [16, 76, 136, 196].map((q) => line(8, q, x0 + W + 4, q, "pp-thin pp-dash")).join("");
    y.forEach((c, k) => {
      s += (v[k] ? arrow(14, c + 8, 14 + unit * v[k]!, c + 8, "pp-c") : "") + text(14, c - 6, ["fast", "slower", "at rest"][k]!, "start");
      for (let i = 0; i < 6; i++) { const at = (u: number): Pt => [x0 + ((((i * W) / 6 + 12 + k * 45 + v[k]! * drift * u + 13 * tri(u + i * 0.37 + k * 0.2)) % W) + W) % W, c + 20 * tri(((i % 2 ? 5 : 7) * u) / 8 + i * 0.29 + k * 0.13)], [p, q] = at(t), [p0, q0] = at(t - 0.12); s += (Math.abs(p - p0) < 40 ? line(p0, q0, p, q, "pp-thin") : "") + dot(p, q, 4, cls[k]!); }
    });
    for (const k of [0, 2]) { const m = crosser(k, t); s += dot(m.x, m.y, m.flying ? 6 : 4, cls[m.from]!) + (m.flying && v[m.from] ? arrow(m.x + 8, m.y, m.x + 8 + unit * v[m.from]!, m.y, "pp-c") : ""); }
    return s + span(334, y[1]!, 334, y[1]! - l, "") + text(342, 81, sym("l"), "start") + text(14, 214, "→ drift velocity of the layer", "start", "pp-small");
  },
};

export const HEAT: Picture[] = [
  bars, plate, flask, held, mixing, plateau, slabs, glow, squeeze, hotter, mixed, dalton, freePath, speeds, ways, damp,
  byGas, steady, doubling, books, twoWays, adiabat, engine, fridge, cycle, gap, downhill, release,
  slices, roundTrip, stairs, patchAndHole, sliding,
];
