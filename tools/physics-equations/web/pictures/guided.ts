// Drawings: transmission lines, waveguides and antennas.
import { DEG, arc, area, arrow, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

const TAU = 2 * Math.PI, Z0 = sym("Z", "0"), GAMMA = sym("Γ");
const curve = (x1: number, x2: number, y: number, f: (x: number) => number, cls: string, k = 90): string => path(range(x1, x2, k).map((x) => [x, y - f(x)]), cls);
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small");
const over = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-on");
/** A vector out of the page (a dot in a ring) or into it (a cross in a ring). */
const out = (x: number, y: number, cls: string): string => dot(x, y, 6, cls) + dot(x, y, 1.6, `${cls} pp-full`);
const into = (x: number, y: number, cls: string): string => dot(x, y, 6, cls) + line(x - 4, y - 4, x + 4, y + 4, cls) + line(x - 4, y + 4, x + 4, y - 4, cls);

// ---------- cables ----------
const ladder: Picture = {
  entries: ["telegraphers-equation-voltage", "telegraphers-equation-current", "characteristic-impedance"], title: "A very short piece of cable", w: 360, h: 200, still: 0,
  alt: "A circuit between two wires. In the upper wire are a resistor and a coil. A second resistor and a capacitor connect the upper wire to the lower one. The whole piece has the length delta z.",
  caption: "A very short piece of cable, Δz long, acts like this small circuit. The two parts in line, R′Δz and L′Δz, use up some of the voltage v. The two parts across, G′Δz and C′Δz, let some of the current i through to the other wire. A whole cable is a long row of such pieces.",
  draw() {
    const a = 54, b = 148, D = `′Δ${sym("z")}`;
    let s = line(24, b, 336, b, "pp-line") + line(24, a, 62, a, "pp-line") + box(62, a - 8, 44, 16) + line(106, a, 134, a, "pp-line") + line(190, a, 336, a, "pp-line");
    for (let i = 0; i < 4; i++) s += arc(141 + 14 * i, a, 7, 0, Math.PI, "pp-a");
    s += line(232, a, 232, 80, "pp-line") + box(224, 80, 16, 42) + line(232, 122, 232, b, "pp-line") + line(294, a, 294, 97, "pp-line") + line(280, 97, 308, 97, "pp-a") + line(280, 105, 308, 105, "pp-a") + line(294, 105, 294, b, "pp-line");
    for (const x of [24, 336]) s += dot(x, a, 3.5, "pp-nut") + dot(x, b, 3.5, "pp-nut");
    for (const x of [232, 294]) s += dot(x, a, 3, "pp-line pp-full") + dot(x, b, 3, "pp-line pp-full");
    s += arrow(30, a, 54, a, "pp-b") + text(42, a - 14, sym("i")) + arrow(24, b - 8, 24, a + 8, "pp-c") + text(36, 106, sym("v"), "start");
    return s + text(84, a - 20, sym("R") + D) + text(162, a - 20, sym("L") + D) + text(218, 106, sym("G") + D, "end") + text(314, 106, sym("C") + D, "start") + span(24, 168, 336, 168, `Δ${sym("z")}`);
  },
};
/** The ends of four lines: size of the load in units of Z₀. */
export const ENDS = [{ z: Infinity, y: 46 }, { z: 3, y: 98 }, { z: 1, y: 142 }, { z: 0, y: 188 }];
export const gamma = (z: number): number => (z === Infinity ? 1 : (z - 1) / (z + 1));
const ends: Picture = {
  entries: ["voltage-reflection-coefficient", "power-delivered-to-load"], title: "One pulse, four different ends", w: 360, h: 218, still: 3.75, loop: 5,
  alt: "The same voltage pulse travels to the right along four cables and meets their ends. At an open end it comes back whole. At a load of three times Z nought it comes back half as high. At a load equal to Z nought nothing comes back. At a short circuit it comes back upside down.",
  caption: "The same voltage pulse runs to the end of four cables. An open end sends all of it back, and a short circuit sends it back upside down. A load of 3Z₀ sends back half the height. That is only a quarter of the power, because power goes with the square of the voltage, so this load still takes in three quarters. A load equal to Z₀ takes in everything. The cables have no loss, and the loads are plain resistances.",
  draw(t) {
    const x0 = 14, xe = 250, A = 18, c = x0 - 30 + 106 * t, back = 2 * xe - c, f = (x: number, m: number): number => A * Math.exp(-(((x - m) / 13) ** 2));
    let s = "";
    ENDS.forEach(({ z, y }, i) => {
      const g = gamma(z), m = c < xe ? c : back, amp = c < xe ? 1 : g, side = amp < 0 ? -1 : 1;
      s += line(x0, y, xe, y, "pp-thin") + line(xe, y - 7, xe, y + 7, "pp-ground") + curve(x0, xe, y, (x) => f(x, c) + g * f(x, back), "pp-a", 120);
      if (amp && Math.abs(c - xe) > 34 && m > x0 + 16 && m < xe) s += arrow(m - (c < xe ? 15 : -15), y + 9 * side, m + (c < xe ? 15 : -15), y + 9 * side, "pp-b", 8);
      s += text(262, y - 6, ["open end", `${sym("Z", "L")} = 3${Z0}`, `${sym("Z", "L")} = ${Z0}`, "short circuit"][i], "start") + text(262, y + 13, `${GAMMA} = ${["1", "1/2", "0", "−1"][i]}`, "start");
    });
    return s;
  },
};
export const SWR = { gamma: 0.5, ratio: 3 };
const swr: Picture = {
  entries: ["standing-wave-ratio"], title: "Where the wave and its reflection add and cancel", w: 360, h: 208, still: 0.3, loop: 4,
  alt: "The voltage along a cable swings up and down inside a dashed outline. The outline is three times as high at its widest places as at its narrowest.",
  caption: "The load sends back half of the arriving voltage, so |Γ| = 1/2. The dashed outline shows how far the voltage swings at each place. Where the two waves are in step it reaches 1 + 1/2 times the arriving wave, and where they are opposite only 1 − 1/2. The ratio is 3. The cable has no loss.",
  draw(t) {
    const xe = 300, y = 104, V = 42, b = TAU / 190, g = SWR.gamma, w = (TAU * t) / 4, e = (x: number): number => V * Math.sqrt(1 + g * g + 2 * g * Math.cos(2 * b * (xe - x)));
    let s = line(14, y, xe, y, "pp-thin");
    for (const q of [1, -1]) s += curve(14, xe, y, (x) => q * e(x), "pp-b pp-dash", 120);
    s += curve(14, xe, y, (x) => V * (Math.cos(w + b * (xe - x)) + g * Math.cos(w - b * (xe - x))), "pp-a", 120) + box(xe, y - 24, 16, 48);
    s += line(205, y - e(205) - 3, 205, 34, "pp-thin") + text(205, 27, `largest: 1 + |${GAMMA}|`) + line(157.5, y + e(157.5) + 3, 157.5, 176, "pp-thin") + text(157.5, 193, `smallest: 1 − |${GAMMA}|`);
    return s + text(322, y + 5, sym("Z", "L"), "start") + text(352, 193, "SWR = 3", "end");
  },
};
/** Largest voltage and current on a line with Z_L = Z₀/2, at the share u of a wavelength from the load. The current is in units of V/Z₀. */
export const onLine = (u: number): { v: number; i: number } => ({ v: Math.hypot(Math.cos(TAU * u), 2 * Math.sin(TAU * u)), i: Math.hypot(2 * Math.cos(TAU * u), Math.sin(TAU * u)) });
const seen: Picture = {
  entries: ["input-impedance-line", "quarter-wave-transformer"], title: "The same load through a longer and longer cable", w: 360, h: 206, still: 4, loop: 8,
  alt: "Two curves show the largest voltage and the largest current along a cable that ends in a load. At the load the current is high and the voltage low. A quarter of a wavelength away it is the other way round. After half a wavelength both are as at the load.",
  caption: "The load on the right has half the impedance of the cable, Z_L = Z₀/2. The impedance seen from any place is the voltage there divided by the current there. A quarter of a wavelength from the load it has turned into 2Z₀, and after half a wavelength it is Z₀/2 again. The cable has no loss. The curves show the largest values in each cycle, scaled so that equal heights mean Z₀.",
  draw(t) {
    const xe = 322, W = 520, y = 134, k = 44, u = t / 16, x = xe - W * u, { v, i } = onLine(u), X = (q: number): number => xe - W * q;
    let s = line(X(0.5), y, xe, y, "pp-thin") + curve(X(0.5), xe, y, (p) => k * onLine((xe - p) / W).v, "pp-a") + curve(X(0.5), xe, y, (p) => k * onLine((xe - p) / W).i, "pp-b pp-dash");
    s += text(56, y - 2 * k + 5, "current", "end") + text(56, y - k + 5, "voltage", "end") + line(x, 28, x, y + 14, "pp-line") + dot(x, y - k * v, 5, "pp-a pp-full") + dot(x, y - k * i, 5, "pp-b pp-full");
    s += line(x, y + 14, xe, y + 14, "pp-c pp-thick") + box(xe, y - 8, 14, 32) + text(xe + 4, y + 42, sym("Z", "L"));
    s += line(X(0.25), y + 20, X(0.25), y + 28, "pp-line") + line(X(0.5), y + 20, X(0.5), y + 28, "pp-line") + text(X(0.25), y + 44, `${sym("λ")}/4`) + text(X(0.5), y + 44, `${sym("λ")}/2`);
    return s + small(8, y + 66, `green: cable of length ${sym("l")}`, "start") + over(Math.min(300, Math.max(64, x)), 21, `${sym("Z", "in")} = ${(v / i).toFixed(1)} ${Z0}`);
  },
};
export const STEPS = [100, 10, 1]; // powers at three places on a cable, in milliwatts
const decibels: Picture = {
  entries: ["power-ratio-decibels", "line-loss-decibels"], title: "The same length, the same number of decibels", w: 360, h: 222, still: 0,
  alt: "Three squares stand along a cable, one length l apart. Their areas are 100, 10 and 1. Below them are the values 0, minus 10 and minus 20 decibels.",
  caption: "The area of each square is the power at that place. Each length l of this cable lets one tenth of the power through. Compared with the first square that is −10 dB and then −20 dB: a loss of 10 dB for each length, so the losses of the pieces simply add up. The signal goes one way, with nothing reflected.",
  draw() {
    let s = arrow(14, 124, 350, 124, "pp-line");
    STEPS.forEach((P, i) => {
      const x = 62 + 118 * i, a = 9.4 * Math.sqrt(P);
      s += area([[x - a / 2, 118], [x + a / 2, 118], [x + a / 2, 118 - a], [x - a / 2, 118 - a]], "pp-area-b") + box(x - a / 2, 118 - a, a, a, "pp-frame") + dot(x, 124, 4, "pp-a pp-full") + text(x, 146, `${P} mW`) + text(x, 168, i ? `−${10 * i} dB` : "0 dB");
    });
    return s + span(62, 184, 180, 184, sym("l")) + span(180, 184, 298, 184, sym("l"));
  },
};
export const CABLES = [{ C: 1, y: 54, yi: 92 }, { C: 4, y: 156, yi: 212 }]; // capacitance per metre; the inductance per metre is 1 in both
const race: Picture = {
  entries: ["transmission-line-wave-speed", "characteristic-impedance-low-loss"], title: "Four times the capacitance in each metre", w: 360, h: 226, still: 2.3, loop: 3.5,
  alt: "Equal voltage pulses set off along two cables. On the lower cable the pulse is half as fast and half as long, and the current that goes with it is twice as high.",
  caption: "Both cables have the same inductance per metre, but the lower one has four times the capacitance. The same voltage pulse then travels at half the speed. It also needs twice the current, so the characteristic impedance is half as large. The losses are taken to be low.",
  draw(t) {
    let s = "";
    for (const { C, y, yi } of CABLES) {
      const v = 88 / Math.sqrt(C), Z = 1 / Math.sqrt(C), m = 76 + v * (t - 0.4), f = (x: number): number => Math.exp(-(((x - m) / (0.17 * v)) ** 2));
      s += line(76, y, 352, y, "pp-thin") + line(76, yi, 352, yi, "pp-thin") + curve(76, 352, y, (x) => 24 * f(x), "pp-a", 140) + curve(76, 352, yi, (x) => (17 / Z) * f(x), "pp-b", 140);
      s += text(14, y - 34, `${sym("L")}′ and ${C > 1 ? C : ""}${sym("C")}′`, "start") + small(14, y + 4, "voltage", "start") + small(14, yi + 4, "current", "start");
    }
    return s;
  },
};
/** Inner radius a and radius b of the insulation, in mm: RG-59, the same at half size, and one with a thicker inner conductor. */
export const COAX = [{ x: 72, a: 0.292, b: 1.855 }, { x: 188, a: 0.146, b: 0.9275 }, { x: 290, a: 0.5315, b: 1.855 }];
export const coaxZ = (a: number, b: number): number => (376.73 / (TAU * Math.sqrt(2.25))) * Math.log(b / a);
const coax: Picture = {
  entries: ["characteristic-impedance-coaxial"], title: "Three coaxial cables, cut across", w: 360, h: 190, still: 0,
  alt: "Cross-sections of three round cables. The first two have the same proportions, but the second is half the size. The third is as large as the first and has a thicker inner conductor. They have 74, 74 and 50 ohms.",
  caption: "Drawn to scale, with the same insulation (εᵣ = 2.25) in all three. The first has the sizes of the cable RG-59. The second is half as large with the same proportions, and its impedance is the same. A thicker inner conductor lowers the impedance. The losses are taken to be low.",
  draw() {
    const k = 58 / 1.855, y = 70;
    let s = "";
    COAX.forEach(({ x, a, b }, i) => {
      s += dot(x, y, k * b + (i === 1 ? 2.5 : 5), "pp-block") + dot(x, y, k * b, "pp-nut") + dot(x, y, k * b, "pp-line pp-glass") + dot(x, y, k * a, "pp-b pp-full");
      s += text(x, 158, `${sym("b")}/${sym("a")} = ${(b / a).toFixed(1)}`) + text(x, 179, `${Math.round(coaxZ(a, b))} Ω`);
    });
    const { x, a, b } = COAX[2], u = [Math.cos(-40 * DEG), -Math.sin(-40 * DEG)];
    return s + line(x, y, x + k * b * u[0], y + k * b * u[1], "pp-line") + over(x + 34, y + 11, sym("b")) + line(x, y, x, y - k * a, "pp-line") + text(x, y - k * a - 7, sym("a")) + dot(x, y, 2, "pp-line pp-full");
  },
};
export const TWIN = [6, 12]; // D/d for the two lines
export const twinZ = (ratio: number): number => (376.73 / Math.PI) * Math.log(2 * ratio);
const twin: Picture = {
  entries: ["characteristic-impedance-two-wire"], title: "Two parallel wires, seen end on", w: 360, h: 206, still: 0,
  alt: "Two pairs of round wires, seen end on. In the upper pair the centres are 6 wire diameters apart, and in the lower pair 12. The upper line has 298 ohms and the lower one 381 ohms.",
  caption: "Drawn to scale, in air. Doubling the distance D between the centres raises the impedance only from 298 Ω to 381 Ω, because it depends on the logarithm of D/d. The formula needs D to be much larger than the wire diameter d and low losses.",
  draw() {
    let s = "";
    TWIN.forEach((r, i) => {
      const y = 44 + 100 * i, d = 15, h = (r * d) / 2;
      s += dot(180 - h, y, d / 2, "pp-b pp-full") + dot(180 + h, y, d / 2, "pp-b pp-full") + line(180 - h, y, 180 - h, y + 26, "pp-thin") + line(180 + h, y, 180 + h, y + 26, "pp-thin") + span(180 - h, y + 26, 180 + h, y + 26, sym("D"));
      for (const q of [-1, 1]) s += line(180 - h + (q * d) / 2, y - 14, 180 - h + (q * d) / 2, y - 8, "pp-line");
      s += text(180 - h, y - 18, sym("d")) + text(6, y + 5, `${sym("D")}/${sym("d")} = ${r}`, "start") + text(354, y + 5, `${Math.round(twinZ(r))} Ω`, "end");
    });
    return s;
  },
};
export const STRIP = { eff: 2.25, free: 150, on: 100 };
const strip: Picture = {
  entries: ["microstrip-wavelength"], title: "A wave partly in the board and partly in the air", w: 360, h: 240, still: 0,
  alt: "Above, a metal strip on an insulating board with metal underneath, cut across. Field lines run from the strip to the metal, some straight through the board and some through the air first. Below, a wave in free space and a shorter wave along the strip.",
  caption: "Above is the strip, cut across. Most field lines (sketched) stay in the board, but some pass through the air, so the wave behaves as in a material between the two. Here the effective permittivity is 2.25. The wavelength is then 1.5 times shorter than in free space at the same frequency.",
  draw() {
    const c = 180, y = 60, h = 36, w = 33;
    let s = box(30, y, 300, h, "pp-water") + box(30, y + h, 300, 7) + box(c - w, y - 5, 2 * w, 5, "pp-b pp-full");
    for (const x of [-24, -8, 8, 24]) s += arrow(c + x, y + 2, c + x, y + h, "pp-ring pp-a", 7);
    for (const q of [-1, 1]) for (const [a, r, top] of [[27, 58, 14], [15, 92, 32]]) {
      const P = [[a, 7], [a, 7 + top * 1.4], [r, 7 + top * 1.4], [r, -h]], B = (u: number, j: number): number => (1 - u) ** 3 * P[0][j] + 3 * u * (1 - u) ** 2 * P[1][j] + 3 * u * u * (1 - u) * P[2][j] + u ** 3 * P[3][j];
      s += path(range(0, 0.97, 30).map((u) => [c + q * B(u, 0), y - B(u, 1)]), "pp-ring") + arrow(c + q * r, y + h - 9, c + q * r, y + h, "pp-ring pp-a", 7);
    }
    s += small(36, y - 12, "air", "start") + small(36, y + 23, "board", "start") + small(c, y - 14, "strip") + small(324, y + h + 23, "metal", "end");
    [[142, STRIP.free, sym("λ", "0"), "free space"], [200, STRIP.on, sym("λ"), "on the strip"]].forEach((q) => {
      const [m, L, l, name] = q as [number, number, string, string];
      s += small(6, m + 5, name, "start") + line(100, m, 350, m, "pp-thin") + curve(100, 350, m, (x) => 11 * Math.sin((TAU * (x - 100)) / L), "pp-a", 120) + span(100, m + 19, 100 + L, m + 19, "") + over(100 + L + 9, m + 24, l, "start");
    });
    return s;
  },
};

// ---------- waves in lossy materials ----------
const triangle: Picture = {
  entries: ["loss-tangent"], title: "Two kinds of current in one material", w: 360, h: 200, still: 0,
  alt: "Two right-angled triangles. In both, the level side is omega epsilon E and the upright side is sigma E. On the left the upright side is a quarter of the level one and the angle delta is 14 degrees. On the right it is three times the level one and delta is 72 degrees.",
  caption: "The level side is the displacement current, which comes from the changing field. The upright side is the current of moving charges. Both are for each unit of area. They are a quarter of a cycle out of step, so they add like sides at right angles. A large angle δ means that the material acts more like a conductor at this frequency.",
  draw() {
    const y = 156, one = (x: number, a: number, b: number, deg: string, top: string, tx: number, ty: number, anchor: string): string =>
      line(x, y, x + a, y, "pp-c") + line(x + a, y, x + a, y - b, "pp-b") + line(x, y, x + a, y - b, "pp-a") + path([[x + a - 9, y], [x + a - 9, y - 9], [x + a, y - 9]], "pp-thin") + arc(x, y, a > 100 ? 46 : 22, 0, Math.atan(b / a), "pp-line")
      + text(x + a / 2, y + 20, `${sym("ω")}${sym("ε")}${sym("E")}`) + text(x + a + 8, y - b / 2 + 5, `${sym("σ")}${sym("E")}`, "start") + text(tx, ty, `${sym("δ")} = ${deg}`, anchor) + text(x + a / 2 + 14, 22, `${sym("σ")}/(${sym("ω")}${sym("ε")}) = ${top}`);
    return one(20, 128, 32, "14°", "1/4", 52, y - 34, "middle") + one(270, 38, 114, "72°", "3", 262, y - 14, "end");
  },
};
/** α and β in units of ω√(με), for a given σ/(ωε). */
export const lossy = (tan: number): { a: number; b: number } => { const q = Math.sqrt(1 + tan * tan); return { a: Math.sqrt((q - 1) / 2), b: Math.sqrt((q + 1) / 2) }; };
export const TANS = [0, 0.3, 3];
const fading: Picture = {
  entries: ["lossy-plane-wave", "attenuation-constant-lossy", "phase-constant-lossy", "attenuation-poor-conductor"], title: "The same wave in three materials", w: 360, h: 226, still: 0.2, loop: 3,
  alt: "Three waves of the same frequency move to the right. Without conductivity the wave keeps its height. In a poor conductor it shrinks slowly. In a better conductor it dies out within one wavelength, and that wavelength is shorter.",
  caption: "The electric field E in three materials that differ only in their conductivity σ. The more a material conducts, the faster the wave shrinks as it goes. Its wavelength gets shorter too, a little at first and then clearly. The dashed lines are the falling height E₀e^(−αz).",
  draw(t) {
    const x0 = 106, k = TAU / 110, A = 27, w = (TAU * t) / 3;
    let s = "";
    TANS.forEach((q, i) => {
      const y = 38 + 74 * i, { a, b } = lossy(q);
      s += box(x0, y - 31, 248, 62, "pp-glass") + line(x0, y - 31, x0, y + 31, "pp-line") + line(x0, y, 354, y, "pp-thin");
      for (const m of [1, -1]) s += curve(x0, 354, y, (x) => m * A * Math.exp(-a * k * (x - x0)), "pp-b pp-dash", 60);
      s += curve(x0, 354, y, (x) => A * Math.exp(-a * k * (x - x0)) * Math.cos(w - b * k * (x - x0)), "pp-a", 130) + text(8, y - 4, `${sym("σ")}/(${sym("ω")}${sym("ε")})`, "start") + text(8, y + 17, `= ${q}`, "start");
    });
    return s;
  },
};
export const SKINS = [{ f: 1, d: 84 }, { f: 4, d: 42 }];
const skin: Picture = {
  entries: ["skin-depth", "skin-depth-good-conductor", "attenuation-good-conductor"], title: "How far a wave gets into a metal", w: 360, h: 236, still: 0, loop: 4,
  alt: "Two waves enter a metal from the left and die out. The second has four times the frequency and dies out in half the distance. The skin depth is marked for each: there the height has fallen to 37 percent.",
  caption: "The electric field just inside a good conductor, at the frequency f and at 4f. After one skin depth δₛ its height has fallen to 37%, and after three to 5%. Four times the frequency halves the skin depth. In aluminium at 10 MHz it is only 26 thousandths of a millimetre.",
  draw(t) {
    const x0 = 58, A = 42;
    let s = "";
    SKINS.forEach(({ f, d }, i) => {
      const y = 56 + 116 * i, e = (x: number): number => A * Math.exp(-(x - x0) / d);
      s += box(x0, y - 48, 296, 96, "pp-glass") + line(x0, y - 48, x0, y + 48, "pp-line") + line(x0, y, 354, y, "pp-thin");
      for (const m of [1, -1]) s += curve(x0, 354, y, (x) => m * e(x), "pp-b pp-dash", 60);
      s += line(x0 + d, y - e(x0 + d), x0 + d, y + 36, "pp-line") + arrow(x0, y + 36, x0 + d, y + 36, "pp-line", 7) + text(x0 + d + 8, y + 41, sym("δ", "s"), "start") + over(x0 + d + 6, y - e(x0 + d) - 7, "37%", "start");
      s += curve(x0, 354, y, (x) => e(x) * Math.cos((TAU * f * t) / 4 - (x - x0) / d), "pp-a", 120) + text(30, y + 5, `${f > 1 ? f : ""}${sym("f")}`) + small(348, y - 32, "metal", "end");
    });
    return s;
  },
};
/** The inner conductor of RG-59: skin depth as a share of the radius, and the resistance of one metre in ohms. */
export const WIRE = { a: 0.292e-3, sigma: 2.28e7, mu: 1.25663706127e-6 };
export const skinShare = (f: number): number => 1 / Math.sqrt(Math.PI * f * WIRE.mu * WIRE.sigma) / WIRE.a;
export const wireR = (f: number): number => (f ? Math.sqrt((WIRE.mu * f) / (Math.PI * WIRE.sigma)) / 2 / WIRE.a : 1 / (Math.PI * WIRE.a ** 2 * WIRE.sigma));
const wire: Picture = {
  entries: ["wire-resistance-high-frequency"], title: "The current moves to the edge of the wire", w: 360, h: 178, still: 0,
  alt: "Three cross-sections of the same wire. For a steady current the whole wire is filled. At 13 megahertz only a ring one tenth of the radius thick is filled, and at 52 megahertz a ring half as thick.",
  caption: "The inner wire of the cable RG-59, cut across. The filled part carries the current. At 13 MHz the skin is a tenth of the radius, and at four times that frequency half as thick, so the resistance doubles. The real current fades smoothly with depth, but an even layer one skin depth thick has nearly the same resistance. The rings are to scale.",
  draw() {
    let s = "";
    [0, 13e6, 52e6].forEach((f, i) => {
      const x = 62 + 118 * i, y = 60, R = 52;
      s += dot(x, y, R - 1.1, "pp-b pp-full") + (f ? dot(x, y, R * (1 - skinShare(f)) - 0.65, "pp-nut") : "") + text(x, 136, f ? `${f / 1e6} MHz` : "steady") + text(x, 160, `${wireR(f).toFixed(2)} Ω per metre`, "middle", "pp-small");
    });
    return s;
  },
};

// ---------- boundaries ----------
/** Fields on the two sides, along and across the boundary. Material 2 has three times the permittivity (or permeability). */
export const EDGE = { E1: [36, 66], E2: [36, 22], k: 0.6 };
/** Two arrows that meet at a point of the boundary. */
const meet = (x: number, y: number, one: number[], two: number[], cls: string): string => vector(x - two[0], y + two[1], two[0], -two[1], cls) + vector(x, y, one[0], -one[1], cls);
const normal = (x: number, y: number): string => arrow(x, y, x, y - 34, "pp-line", 7) + text(x + 8, y - 22, `<tspan class="pp-i">n̂</tspan>`, "start");
const edgeE: Picture = {
  entries: ["boundary-electric-tangential", "boundary-displacement-normal"], title: "A field that crosses from one insulator into another", w: 360, h: 216, still: 0,
  alt: "Left, the electric field on both sides of a boundary: the parts along the boundary are equally long. Right, the electric displacement at the same place: the parts straight through the boundary are equally long. The arrows bend at the boundary.",
  caption: "Material 2 has three times the permittivity of material 1. Left: the parts of E along the boundary are equal, but its part straight through is three times as large in material 1. Right: for D it is the parts straight through that are equal. That needs a boundary without free charge. With charge on it, they differ by the charge on each unit of area.",
  draw() {
    const y = 112, { E1, E2, k } = EDGE, D1 = E1.map((q) => q * k), D2 = E2.map((q) => q * k * 3), p = 74, q = 272;
    let s = box(0, y, 360, 104, "pp-water") + line(0, y, 360, y, "pp-ground") + meet(p, y, E1, E2, "pp-a") + meet(q, y, D1, D2, "pp-b") + normal(172, y);
    s += line(p, y, p, y - E1[1] - 8, "pp-thin pp-dash") + line(p, y, p, y + E2[1] + 12, "pp-thin pp-dash") + span(p, y - E1[1] - 13, p + E1[0], y - E1[1] - 13, "same", -1) + span(p - E2[0], y + E2[1] + 17, p, y + E2[1] + 17, "same");
    s += line(q, y - D1[1], q + 34, y - D1[1], "pp-thin pp-dash") + line(q - D2[0], y + D2[1], q - D2[0] + 112, y + D2[1], "pp-thin pp-dash") + span(q + 40, y - D1[1], q + 40, y, "") + span(q + 40, y, q + 40, y + D2[1], "") + text(q + 46, y - 14, "same", "start", "pp-small") + text(q + 46, y + 25, "same", "start", "pp-small");
    s += text(p + E1[0] + 7, y - 40, sym("E", "1"), "start") + text(p - E2[0] - 7, y + 26, sym("E", "2"), "end") + text(q - 6, y - D1[1] + 6, sym("D", "1"), "end") + text(q - 60, y + D2[1] - 22, sym("D", "2"), "end");
    return s + small(150, 18, "material 1", "start") + small(150, 206, "material 2", "start");
  },
};
export const SHEET = { H1: 96, H2: 48, Js: 48 };
const edgeB: Picture = {
  entries: ["boundary-magnetic-normal", "boundary-magnetic-tangential"], title: "A magnetic field at a boundary", w: 360, h: 216, still: 0,
  alt: "Left, the magnetic field B on both sides of a boundary: the parts straight through it are equally long. Right, a current flows along a boundary into the page. The field intensity H along the boundary is longer above it than below, by the size of the current.",
  caption: "Left: the part of B that goes straight through a boundary is the same on both sides. Here material 2 has three times the permeability, and no current flows on the boundary. Right: a current Jₛ flows along the boundary, into the page. The part of H along the boundary then differs between the two sides by exactly Jₛ. Without a current it would be the same.",
  draw() {
    const y = 112, B1 = EDGE.E1.map((v) => v * EDGE.k), B2 = EDGE.E2.map((v) => v * EDGE.k * 3), p = 86, x = 236, { H1, H2 } = SHEET;
    let s = box(0, y, 360, 104, "pp-water") + line(0, y, 360, y, "pp-ground") + meet(p, y, B1, B2, "pp-a") + normal(180, y);
    s += line(p, y - B1[1], p + 34, y - B1[1], "pp-thin pp-dash") + line(p - B2[0], y + B2[1], p + 34, y + B2[1], "pp-thin pp-dash") + span(p + 38, y - B1[1], p + 38, y, "") + span(p + 38, y, p + 38, y + B2[1], "") + text(p + 44, y - 14, "same", "start", "pp-small") + text(p + 44, y + 25, "same", "start", "pp-small");
    s += text(p - 6, y - B1[1] + 6, sym("B", "1"), "end") + text(p - 58, y + B2[1] - 22, sym("B", "2"), "end");
    for (let i = 0; i < 6; i++) s += dot(x - 6 + 22 * i, y, 6, "pp-nut") + into(x - 6 + 22 * i, y, "pp-b");
    s += arrow(x, y - 36, x + H1, y - 36, "pp-c") + arrow(x, y + 36, x + H2, y + 36, "pp-c") + line(x + H2, y + 28, x + H2, y - 52, "pp-thin pp-dash") + span(x + H2, y - 58, x + H1, y - 58, sym("J", "s"), -1);
    return s + text(x - 7, y - 31, sym("H", "1"), "end") + text(x - 7, y + 41, sym("H", "2"), "end") + small(8, 18, "material 1", "start") + small(8, 206, "material 2", "start");
  },
};
export const SLAB = { free: 6, bound: 4, chi: 2 };
const slab: Picture = {
  entries: ["polarisation-linear", "electric-displacement", "gauss-law-displacement"], title: "Free charge, and the charge of the molecules", w: 360, h: 222, still: 0,
  alt: "Two charged plates with an insulator between them. The upper plate carries 6 positive charges. The molecules in the insulator are pulled apart, which leaves 4 negative charges at its upper edge. A dashed box surrounds the plate and that edge. Beside it, arrows for epsilon nought E and P add up to D.",
  caption: "The field pulls the charges of each molecule slightly apart: that is the polarisation P. It leaves 4 negative charges at the upper edge of the insulator, next to the 6 free ones on the plate. The dashed box holds all of them, and E follows the 2 that are left over. D = ε₀E + P follows only the 6 free charges. Here the susceptibility χₑ is 2.",
  draw() {
    const x = (i: number): number => 40 + 32 * i, sign = (px: number, py: number, m: string): string => dot(px, py, 7, "pp-nut") + line(px - 4, py, px + 4, py, m === "+" ? "pp-a" : "pp-b") + (m === "+" ? line(px, py - 4, px, py + 4, "pp-a") : "");
    let s = box(20, 54, 200, 114, "pp-water") + box(20, 28, 200, 22) + box(20, 172, 200, 22);
    for (let i = 0; i < SLAB.free; i++) s += sign(x(i), 39, "+") + sign(x(i), 183, "−");
    for (let i = 0; i < SLAB.bound; i++) s += sign(48 + 48 * i, 64, "−") + sign(48 + 48 * i, 158, "+");
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const cx = 48 + 48 * i, cy = 98 + 28 * j; s += `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="12" class="pp-frame"/>` + line(cx - 3, cy - 5, cx + 3, cy - 5, "pp-b") + line(cx - 3, cy + 5, cx + 3, cy + 5, "pp-a") + line(cx, cy + 2, cx, cy + 8, "pp-a"); }
    s += box(12, 20, 216, 60, "pp-dashed");
    const e = 34, p = e * SLAB.chi, y = 54;
    s += arrow(268, y, 268, y + e, "pp-a") + arrow(268, y + e, 268, y + e + p, "pp-b") + arrow(314, y, 314, y + e + p, "pp-c") + line(262, y, 320, y, "pp-thin") + line(262, y + e + p, 320, y + e + p, "pp-thin");
    return s + text(260, y + 20, `${sym("ε", "0")}${sym("E")}`, "end") + text(260, y + e + 40, sym("P"), "end") + text(322, y + 56, sym("D"), "start") + small(20, 212, "insulator between two plates", "start") + small(352, 40, "per unit of area", "end");
  },
};
const sideways: Picture = {
  entries: ["poynting-theorem"], title: "How the energy gets into a wire", w: 360, h: 226, still: 0,
  alt: "A thick wire carries a current to the right. The electric field points along it. The magnetic field comes out of the page above the wire and goes into the page below it. Arrows for E cross H point into the wire from all sides.",
  caption: "The electric field E points along the wire, and the magnetic field H goes round it. The flow of energy, E × H, then points into the wire from the space around. With a steady current the fields do not change, so all this power turns into heat inside. While the fields are growing, part of it stays in them.",
  draw() {
    const a = 88, b = 142;
    let s = box(24, a, 312, b - a) + arrow(40, 104, 150, 104, "pp-a") + text(166, 109, sym("E")) + arrow(40, 126, 150, 126, "pp-b") + text(166, 131, sym("J")) + text(264, 120, "heat");
    for (let i = 0; i < 4; i++) { const x = 60 + 80 * i; s += arrow(x, 34, x, a - 3, "pp-c") + arrow(x, 196, x, b + 3, "pp-c"); }
    for (let i = 0; i < 3; i++) { const x = 100 + 80 * i; s += out(x, 66, "pp-line") + into(x, 164, "pp-line"); }
    return s + text(60, 24, `${sym("E")} × ${sym("H")}`) + out(198, 17, "pp-line") + small(210, 22, `${sym("H")} out of the page`, "start") + into(198, 211, "pp-line") + small(210, 216, `${sym("H")} into the page`, "start");
  },
};

// ---------- waveguides ----------
/** A guide with one half wave across the gap a, above and below its cutoff frequency (f in units of f_c, lengths in units of a). */
export const GUIDE = { above: 1.25, below: 0.625, a: 46 };
export const along = (f: number): number => Math.PI * Math.sqrt(Math.abs(f * f - 1)); // k_z above cutoff, the rate of decay below it
const cutoff: Picture = {
  entries: ["cutoff-frequency-parallel-plate", "waveguide-phase-constant"], title: "Above and below the cutoff frequency", w: 360, h: 236, still: 0.35, loop: 4,
  alt: "Three waves. The first is in the open. The second has the same frequency, but runs between two metal walls, and its wavelength is longer. The third has too low a frequency for the walls. It swings only near the entrance and dies out.",
  caption: "The curves show the strength of the electric field along the middle line. The field points along the walls and at right angles to the page, and one half wave fits across the gap a. Above the cutoff frequency f_c the wave travels between the walls, with a longer wavelength than in the open. Below it the field only swings at the entrance and fades within a short distance.",
  draw(t) {
    const x0 = 100, x1 = 318, { a, above, below } = GUIDE, w = (TAU * t) / 2, A = 17, L = (2 * a) / above, G = (TAU * a) / along(above);
    let s = text(6, 28, `${above} ${sym("f", "c")}`, "start") + small(6, 46, "in the open", "start") + line(x0, 30, x1, 30, "pp-thin") + curve(x0, x1, 30, (x) => A * Math.cos(w - (TAU * (x - x0)) / L), "pp-a", 120) + span(x0, 56, x0 + L, 56, "") + small(x0 + L + 9, 61, "one wavelength", "start");
    for (const [y, f] of [[102, above], [194, below]]) {
      s += line(x0, y - a / 2, x1, y - a / 2, "pp-ground") + line(x0, y + a / 2, x1, y + a / 2, "pp-ground") + line(x0, y, x1, y, "pp-thin") + text(6, y - 3, `${f} ${sym("f", "c")}`, "start") + small(6, y + 15, "in the guide", "start");
      s += curve(x0, x1, y, (x) => A * (f > 1 ? Math.cos(w - (TAU * (x - x0)) / G) : Math.exp((-along(f) * (x - x0)) / a) * Math.cos(w / 2)), "pp-a", 120);
      s += span(x1 + 12, y - a / 2, x1 + 12, y + a / 2, "") + text(x1 + 22, y + 5, sym("a"), "start");
    }
    return s + span(x0, 142, x0 + G, 142, "") + small(x0 + G + 9, 147, "one wavelength", "start");
  },
};
/** Cutoff frequencies in GHz of the pipe WR-90, 22.86 mm by 10.16 mm, filled with air. */
export const PIPE = { a: 22.86, b: 10.16 };
export const cut = (m: number, k: number): number => (299.792458 / 2) * Math.hypot(m / PIPE.a, k / PIPE.b);
const pipe: Picture = {
  entries: ["cutoff-frequency-rectangular"], title: "Patterns that fit in a rectangular pipe", w: 360, h: 186, still: 0,
  alt: "Three cross-sections of a flat rectangular pipe with arrows for the electric field. One half wave fits across the width, then two, then one across the height. A scale below marks their cutoff frequencies at 6.56, 13.1 and 14.8 gigahertz.",
  caption: "The pipe WR-90, cut across, to scale and filled with air. The arrows show the electric field of three patterns, longest where it is strongest and gone at the walls it runs along. Each pattern can travel only above its own cutoff frequency. Between 6.56 and 13.1 GHz (shaded) only the first one passes.",
  draw() {
    const k = 4.55, W = PIPE.a * k, H = PIPE.b * k, y = 30, X = (f: number): number => 20 + 16 * f, g = 150;
    let s = area([[X(cut(1, 0)), g], [X(cut(2, 0)), g], [X(cut(2, 0)), g - 26], [X(cut(1, 0)), g - 26]]) + arrow(X(0), g, 352, g, "pp-thin", 7) + small(350, g + 20, "GHz", "end");
    [[1, 0], [2, 0], [0, 1]].forEach(([m, q], i) => {
      const x = 12 + 116 * i, f = cut(m, q);
      s += box(x, y, W, H, "pp-nut") + small(x + W / 2, 20, `${sym("m")} = ${m}, ${sym("n")} = ${q}`) + text(x + W / 2, y + H + 19, `${f.toFixed(f < 10 ? 2 : 1)} GHz`);
      if (m) for (let j = 1; j < 10; j++) { const u = j / 10, l = 0.4 * H * Math.sin(m * Math.PI * u); s += vector(x + u * W, y + H / 2 + l, 0, -2 * l, "pp-a"); }
      else for (let j = 1; j < 6; j++) { const u = j / 6, l = 0.42 * W * Math.sin(Math.PI * u); s += vector(x + W / 2 - l, y + u * H, 2 * l, 0, "pp-a"); }
      s += line(X(f), g - 26, X(f), g + 5, "pp-b") + (i < 2 ? small(X(f), g + 21, f.toFixed(f < 10 ? 2 : 1)) : small(X(f) + 5, g - 12, f.toFixed(1), "start"));
    });
    return s + small(X(0), g + 18, "0");
  },
};

// ---------- a charge above a metal plate ----------
/** A field line of a charge q at (0, h) with −q at (0, −h), from the charge down to the plane z = 0. */
export function fieldLine(h: number, a: number, reach: number): [number, number][] {
  let x = 4 * Math.cos(a), z = h + 4 * Math.sin(a);
  const pts: [number, number][] = [[x, z]];
  for (let i = 0; i < 900 && z > 0 && Math.abs(x) < reach && z < reach; i++) {
    const p = Math.hypot(x, z - h) ** 3, m = Math.hypot(x, z + h) ** 3, ex = x / p - x / m, ez = (z - h) / p - (z + h) / m, e = Math.hypot(ex, ez), st = Math.min(2, Math.max(0.01, z));
    x += (st * ex) / e; z += (st * ez) / e;
    if (i % 3 === 2 || z < 0.02) pts.push([x, Math.max(0, z)]);
    if (z < 0.02) break;
  }
  return pts;
}
const mirror: Picture = {
  entries: ["image-charge-potential"], title: "A charge and its mirror image", w: 360, h: 240, still: 0,
  alt: "Field lines spread from a positive charge above a flat metal surface and meet the surface at right angles. Below the surface, dashed lines continue as a mirror image to a negative charge at the same depth.",
  caption: "The solid lines are the electric field of the charge q above a large flat metal plate. They meet the plate at right angles. It is the field that q and an opposite charge −q the same distance behind the surface would make without the plate. The dashed half is only a tool for the sum: inside the metal there is no field.",
  draw() {
    const cx = 180, y = 122, h = 50;
    let s = "", low = line(20, y - h, cx, y - h, "pp-thin pp-dots") + line(20, y + h, cx, y + h, "pp-thin pp-dots");
    for (let i = 0; i < 16; i++) {
      const pts = fieldLine(h, (i * 22.5 - 78.75) * DEG, 260), f = Math.min(Math.floor(pts.length * 0.42), 12);
      s += path(pts.map(([x, z]) => [cx + x, y - z]), "pp-ring") + arrow(cx + pts[f][0], y - pts[f][1], cx + pts[f + 2][0], y - pts[f + 2][1], "pp-ring pp-a", 7);
      low += path(pts.map(([x, z]) => [cx + x, y + z]), "pp-thin pp-dash");
    }
    s = `<clipPath id="pp-img"><rect width="360" height="240"/></clipPath><g clip-path="url(#pp-img)">${box(0, y, 360, 118, "pp-water")}${low}${s}</g>` + line(0, y, 360, y, "pp-ground");
    s += span(20, y, 20, y - h, "") + span(20, y, 20, y + h, "") + over(33, y - h / 2 + 5, sym("h")) + over(33, y + h / 2 + 5, sym("h")) + dot(cx, y - h, 9, "pp-a pp-full") + dot(cx, y + h, 9, "pp-dashed");
    return s + over(cx + 25, y - h - 9, sym("q")) + over(cx + 28, y + h + 18, `−${sym("q")}`) + over(352, y - 7, `${sym("φ")} = 0`, "end") + over(352, y + 18, "metal", "end");
  },
};
export const DRAWN = [{ h: 60, x: 92 }, { h: 30, x: 268 }]; // heights of the charge in px
/** Size of the surface charge at x from the point below the charge, for a charge at height h (peak 25 at h = 60). */
export const drawnCharge = (h: number, x: number): number => (25 * 60 * 60 * h) / (x * x + h * h) ** 1.5;
const pulled: Picture = {
  entries: ["image-charge-surface-density"], title: "Charge gathers under a charge", w: 360, h: 226, still: 0,
  alt: "A positive charge above a metal surface, first at the height h and then at half that height. Curves below the surface show the negative charge drawn to it. At half the height the peak is four times as high and half as wide.",
  caption: "The curves show how much negative charge σ sits on each unit of area of the metal, drawn downwards. It is densest right below the charge. With the charge at half the height the peak is four times as high and half as wide in every direction along the surface, so it covers a quarter of the area. Over the whole large, flat plate the total is therefore −q both times.",
  draw() {
    const y = 86;
    let s = "";
    for (const { h, x } of DRAWN) {
      const pts = range(-84, 84, 84).map((u): [number, number] => [x + u, y + drawnCharge(h, u)]);
      s += area([[x - 84, y], ...pts, [x + 84, y]], "pp-area-b") + path(pts, "pp-b") + line(x - 84, y, x + 84, y, "pp-ground") + line(x, y, x, y - h + 8, "pp-thin pp-dash") + dot(x, y - h, 8, "pp-a pp-full") + text(x + 18, y - h - 2, sym("q")) + text(x + 8, y - h / 2 + 9, h === 60 ? sym("h") : `${sym("h")}/2`, "start");
      s += text(x, y + (h === 60 ? 44 : 118), sym("σ", ""));
    }
    return s + small(8, 218, "metal surface seen from the side", "start");
  },
};

// ---------- waves from moving charges ----------
export const NEWS = { c: 90, t: 3.5, P: [322, 62], from: [[50, 116], [140, 122], [230, 128]] };
const news: Picture = {
  entries: ["retarded-time", "retarded-scalar-potential", "retarded-vector-potential"], title: "News that left at different times", w: 360, h: 232, still: 2.65, loop: 4.6,
  alt: "Three pieces of a source lie at different distances from a point P. A signal leaves the farthest piece first and the nearest one last, so that all three reach P at the same moment. A time scale below marks when each one left.",
  caption: "What acts at the point P at the time t left each piece of the source a little earlier, at t − d/c. The news travels at the speed of light c, so the farthest piece counts as it was longest ago. The time scale below shows the three moments of leaving. The space between is empty.",
  draw(t) {
    const { c, t: T, P: [px, py], from } = NEWS, g = 188, X = (u: number): number => 24 + 78 * u;
    let s = arrow(X(0), g, 350, g, "pp-thin", 7) + small(350, g + 20, "time", "end"), front = "";
    from.forEach(([x, y], i) => {
      const d = Math.hypot(px - x, py - y), t0 = T - d / c, u = Math.min(1, (t - t0) / (d / c)), cls = ["pp-a", "pp-b", "pp-c"][i], far = ["1", "2", "3"][i];
      s += line(x, y, px, py, "pp-thin pp-dash") + box(x - 13, y - 9, 26, 18, u >= 0 ? "pp-block" : "pp-nut") + text(x, y + 5, far) + line(X(t0), g - 9, X(t0), g + 9, cls) + text(X(t0), g - 15, far);
      if (u >= 0) front += dot(x + u * (px - x), y + u * (py - y), 6, `${cls} pp-full`);
    });
    s += front + dot(px, py, 4, "pp-line pp-full") + text(px + 12, py - 8, sym("P")) + line(X(T), g - 12, X(T), g + 12, "pp-line") + text(X(T), g - 17, sym("t")) + over(152, 80, sym("d")) + small(X(0.95), g + 28, `${sym("t")} − ${sym("d")}/${sym("c")}`);
    return s + small(50, 146, "farthest", "middle") + small(230, 158, "nearest", "middle") + dot(X(Math.min(t, 4.1)), g, 5, "pp-line pp-full");
  },
};
export const JOLT = { c: 60, s: 6, tau: 0.8, up: 0.2, down: 3.2, loop: 6 };
/** Place and speed of the charge at a time: a quick smooth hop up, and later one back. */
export function hop(t: number): { s: number; v: number } {
  const u = ((t % JOLT.loop) + JOLT.loop) % JOLT.loop, part = (a: number): number => Math.min(1, Math.max(0, (u - a) / JOLT.tau)), S = (p: number): number => JOLT.s * (p - Math.sin(TAU * p) / TAU), V = (p: number): number => (JOLT.s / JOLT.tau) * (1 - Math.cos(TAU * p));
  return { s: S(part(JOLT.up)) - S(part(JOLT.down)), v: V(part(JOLT.up)) - V(part(JOLT.down)) };
}
const jolt: Picture = {
  entries: ["larmor-formula", "retarded-time"], title: "A jolt runs out along the field lines", w: 360, h: 226, still: 2.3, loop: JOLT.loop,
  alt: "Straight field lines spread from a charge. The charge is jolted upwards a little, and a kink runs outwards along the lines. The kink is large to the sides and missing straight above and below. Later the charge is jolted back.",
  caption: "The charge is jolted up and later back down. The news of each jolt runs out at the speed of light, so far away the field lines still point to the old place. Where new and old lines join there is a kink: that is the radiated wave. It is strongest to the sides and missing along the line of the jolt. The movement is much enlarged.",
  draw(t) {
    const cx = 180, cy = 113, { c } = JOLT, now = hop(t).s;
    let s = "";
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5) * DEG;
      s += path(range(8, 216, 104).map((r): [number, number] => { const q = hop(t - r / c + JOLT.loop), up = q.s + (q.v * r) / c; return [cx + r * Math.cos(a), cy - up - r * Math.sin(a)]; }), "pp-ring");
    }
    s = `<clipPath id="pp-jolt"><rect width="360" height="226"/></clipPath><g clip-path="url(#pp-jolt)">${s}</g>`;
    const { v } = hop(t);
    return s + dot(cx, cy - now, 8, "pp-b pp-full") + (Math.abs(v) > 5 ? arrow(cx, cy - now - Math.sign(v) * 12, cx, cy - now - Math.sign(v) * 34, "pp-b") : "");
  },
};

// ---------- antennas ----------
export const shortWire = (th: number): number => Math.sin(th);
export const halfWave = (th: number): number => (Math.sin(th) < 1e-9 ? 0 : Math.cos((Math.PI / 2) * Math.cos(th)) / Math.sin(th));
const pattern: Picture = {
  entries: ["hertzian-dipole-field", "half-wave-dipole-field", "dipole-radiation-field"], title: "Where an antenna sends its waves", w: 360, h: 236, still: 0,
  alt: "Two curves shaped like a figure eight on its side, with an upright wire in the middle. Both reach furthest straight out to the sides and shrink to nothing along the wire. The one for the half-wave wire is slightly narrower.",
  caption: "The distance from the middle to the curve shows how strong the electric field is in that direction, at the same large distance r all round. It is strongest at right angles to the wire and zero along it. A wire half a wavelength long gathers the wave slightly more to the sides than a very short one. Both curves are drawn equally long at 90°, and the wire is not to scale.",
  draw() {
    const cx = 180, cy = 104, R = 158, full = (f: (th: number) => number, cls: string): string => [1, -1].map((q) => path(range(0, Math.PI, 90).map((th) => [cx + q * R * f(th) * Math.sin(th), cy - R * f(th) * Math.cos(th)]), cls)).join("");
    const th = 45 * DEG, r = R * shortWire(th);
    let s = line(cx, 22, cx, 194, "pp-thin pp-dash") + line(cx - 168, cy, cx + 168, cy, "pp-thin pp-dash") + full(shortWire, "pp-a") + full(halfWave, "pp-b pp-dash");
    s += line(cx, cy, cx + r * Math.sin(th), cy - r * Math.cos(th), "pp-line") + arc(cx, cy, 52, Math.PI / 2 - th, Math.PI / 2, "pp-line") + over(cx + 15, cy - 29, sym("θ")) + line(cx, cy - 22, cx, cy + 22, "pp-ground") + dot(cx, cy, 3, "pp-line pp-full");
    return s + line(20, 218, 50, 218, "pp-a") + small(57, 223, "very short wire", "start") + line(186, 218, 216, 218, "pp-b pp-dash") + small(223, 223, "half-wave wire", "start") + small(cx, 15, "none along the wire");
  },
};
export const NET = { D: 1.64, waves: [92, 184] };
export const aperture = (D: number, lambda: number): number => (D * lambda ** 2) / (4 * Math.PI);
const net: Picture = {
  entries: ["effective-aperture"], title: "The area from which an antenna catches power", w: 360, h: 216, still: 0,
  alt: "Two half-wave wires, each with a shaded square. The second is made for twice the wavelength. It is twice as long, and its square has four times the area.",
  caption: "Each shaded square has the area A_e from which a half-wave wire can take power out of a passing wave (its true outline is not a square). For twice the wavelength λ, with the same directivity D of about 1.64, the area is four times as large. The wire has to be lined up with the electric field, without loss, and connected to a matched receiver. The drawing is to scale.",
  draw() {
    let s = "";
    NET.waves.forEach((L, i) => {
      const x = [72, 250][i], y = 66, a = Math.sqrt(aperture(NET.D, L));
      s += area([[x - a / 2, y - a / 2], [x + a / 2, y - a / 2], [x + a / 2, y + a / 2], [x - a / 2, y + a / 2]], "pp-area-b") + box(x - a / 2, y - a / 2, a, a, "pp-dashed") + line(x, y - L / 4, x, y - 3, "pp-a pp-thick") + line(x, y + 3, x, y + L / 4, "pp-a pp-thick");
      s += text(x + a / 2 + 8, y + 5, `${i ? "4" : ""}${sym("A", "e")}`, "start") + line(x - L / 2, 146, x + L / 2, 146, "pp-thin") + curve(x - L / 2, x + L / 2, 146, (u) => 14 * Math.sin((TAU * (u - x + L / 2)) / L), "pp-b", 50) + span(x - L / 2, 176, x + L / 2, 176, `${i ? "2" : ""}${sym("λ")}`);
    });
    return s;
  },
};
const link: Picture = {
  entries: ["antenna-power-density", "friis-transmission-equation"], title: "The same antenna, twice as far away", w: 360, h: 238, still: 0,
  alt: "A beam spreads from a transmitter through a square of 4 tiles at the distance R and a square of 16 tiles at twice the distance. In each square one tile is filled in: the receiving antenna.",
  caption: "The same power passes through both squares, spread over 4 tiles at the distance R and over 16 at 2R. The receiving antenna always covers one tile, so at twice the distance it catches a quarter as much. A higher gain G_T squeezes the power into a narrower beam. Nothing absorbs or scatters the wave, and both antennas are lined up.",
  draw() {
    const x0 = 30, y0 = 100, R = 136, q = 19, at = (r: number, y: number, z: number): [number, number] => [x0 + r * R + 0.45 * z, y0 - y - 0.25 * z];
    let s = "";
    for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) s += line(x0, y0, ...at(2, 4 * q * y, 4 * q * z), "pp-thin");
    for (const k of [2, 1]) {
      const m = 2 * q * k;
      s += area([at(k, m, m), at(k, m, -m), at(k, -m, -m), at(k, -m, m)]);
      for (const u of range(-m, m, 2 * k)) s += line(...at(k, u, -m), ...at(k, u, m), "pp-line") + line(...at(k, -m, u), ...at(k, m, u), "pp-line");
      s += `<polygon points="${[at(k, 0, 0), at(k, 2 * q, 0), at(k, 2 * q, 2 * q), at(k, 0, 2 * q)].map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" class="pp-b pp-full"/>`;
    }
    s += dot(x0, y0, 6, "pp-a pp-full") + text(x0 - 10, y0 + 26, sym("P", "T"), "start") + text(x0 + R, 212, sym("R")) + text(x0 + 2 * R, 212, `2${sym("R")}`);
    return s + small(x0 + R, 230, "1 tile in 4") + small(x0 + 2 * R, 230, "1 tile in 16");
  },
};

// Added 26 December 2026.
/** Reactance of a shorted piece as a share of Z₀, at the length u in wavelengths. */
export const stubX = (u: number): number => Math.tan(TAU * u);
const stub: Picture = {
  entries: ["shorted-stub-reactance"], title: "A shorted piece of cable, longer and longer", w: 360, h: 218, still: 0,
  alt: "Outlines of the voltage and the current along a cable that ends in a short circuit. The voltage is zero at the short, largest a quarter of a wavelength away and zero again at half a wavelength. The current is the other way round. Bands below say where the piece acts like a coil and where like a capacitor.",
  caption: "The short circuit forces the voltage to zero at that end. The size of the reactance X at the distance l from it is the voltage there divided by the current there. A piece shorter than a quarter of a wavelength λ acts like a coil (X positive), and one between a quarter and a half like a capacitor (X negative); at exactly a quarter no current flows in, as into an open circuit. The cable has no loss, and the curves show the largest values in each cycle, scaled so that equal heights mean Z₀.",
  draw() {
    const xe = 336, W = 480, y = 84, k = 44, x0 = 20, X = (u: number): number => xe - W * u, b = 146;
    let s = line(x0, y, xe, y, "pp-thin");
    [["λ/8", Z0], ["λ/4", "open circuit"], ["3λ/8", `−${Z0}`], ["λ/2", "0"]].forEach(([l, r], i) => { const x = X((i + 1) / 8); s += line(x, y - k - 6, x, y + 6, "pp-line pp-dots") + text(x, y + 22, l.replace("λ", sym("λ"))) + text(x, y + 44, r); });
    s += curve(x0, xe, y, (x) => k * Math.abs(Math.sin((TAU * (xe - x)) / W)), "pp-a", 158) + curve(x0, xe, y, (x) => k * Math.abs(Math.cos((TAU * (xe - x)) / W)), "pp-b pp-dash", 158) + line(xe, y - 11, xe, y + 11, "pp-ground") + small(357, y - 53, "short circuit", "end");
    s += line(12, 14, 36, 14, "pp-a") + small(42, 19, "voltage", "start") + line(110, 14, 134, 14, "pp-b pp-dash") + small(140, 19, "current", "start") + text(48, y + 22, `${sym("l")} =`, "end") + text(48, y + 44, `${sym("X")} =`, "end");
    for (const [p, q, cls] of [[xe, X(0.25), "pp-area"], [X(0.25), X(0.5), "pp-area-b"], [X(0.5), x0, "pp-area"]] as const) s += box(q, b, p - q, 24, cls) + box(q, b, p - q, 24, "pp-frame");
    const c = (X(0.25) + X(0.5)) / 2, m = b + 48, turns = (x: number, N: number): string => path([[x - 7 * N - 9, m], ...range(0, N * 180, N * 12).map((d): [number, number] => [x - 7 * N + 14 * Math.floor(Math.min(d, N * 180 - 1) / 180) + 7 - 7 * Math.cos((Math.min(d, N * 180 - 1) % 180) * DEG), m - 8 * Math.sin((Math.min(d, N * 180 - 1) % 180) * DEG)]), [x + 7 * N + 9, m]], "pp-line");
    s += small((xe + X(0.25)) / 2, b + 17, "like a coil") + small(c, b + 17, "like a capacitor") + small((X(0.5) + x0) / 2, b + 17, "like a coil");
    return s + turns((xe + X(0.25)) / 2, 4) + turns((X(0.5) + x0) / 2, 3) + line(c - 34, m, c - 4, m, "pp-line") + line(c + 4, m, c + 34, m, "pp-line") + line(c - 4, m - 12, c - 4, m + 12, "pp-ground") + line(c + 4, m - 12, c + 4, m + 12, "pp-ground");
  },
};
/** Patches of the skin: length along the current and width across it, in units of w. */
export const PATCHES = [{ long: 1, wide: 1, u: 18 }, { long: 2, wide: 2, u: 84 }, { long: 3, wide: 1, u: 172 }];
const squares: Picture = {
  entries: ["surface-resistance"], title: "Every square of the skin has the same resistance", w: 360, h: 188, still: 0,
  alt: "A block of metal with a thin tinted layer at its top. Three patches are outlined on it, with arrows for the current from left to right. A small square and a square twice as large both have the resistance R S. A strip three squares long has three times as much.",
  caption: "A rapidly alternating current flows in a layer about one skin depth δₛ thick at the surface, drawn too thick here. The larger square is twice as long for the current, which doubles the resistance, and twice as wide, which halves it. So every square has the same R_S = 1/(σδₛ), and a strip of three squares has three times as much. This holds for a good conductor that is flat and many skin depths thick, and the real current fades smoothly with depth.",
  draw() {
    const w = 32, U = 284, D = 136, H = 56, d = 13, x0 = 10, y0 = 122, at = (u: number, v: number, z = 0): [number, number] => [x0 + u + 0.45 * v, y0 - 0.62 * v + z], RS = sym("R", "S");
    let s = area([at(0, 0), at(U, 0), at(U, 0, H), at(0, 0, H)], "pp-glass") + area([at(U, 0), at(U, D), at(U, D, H), at(U, 0, H)], "pp-glass");
    s += area([at(0, 0), at(0, D), at(U, D), at(U, D, d), at(U, 0, d), at(0, 0, d)], "pp-area-b") + path([at(0, 0, d), at(U, 0, d), at(U, D, d)], "pp-b pp-dash");
    s += path([at(0, 0), at(0, D), at(U, D), at(U, D, H), at(U, 0, H), at(0, 0, H), at(0, 0), at(U, 0), at(U, D)], "pp-line") + path([at(U, 0), at(U, 0, H)], "pp-line");
    for (const { long, wide, u } of PATCHES) {
      const v = 38, a = u + long * w, b = v + wide * w, [sx, sy] = at(u, v - 14), name = (k: number): string => `${k > 1 ? k : ""}${sym("w")}`;
      s += area([at(u, v), at(a, v), at(a, b), at(u, b)], "pp-nut") + path([at(u, v), at(a, v), at(a, b), at(u, b), at(u, v)], "pp-line");
      for (let i = 0; i < 2 * wide; i++) s += arrow(...at(u + 4, v + (i + 0.5) * w * 0.5), ...at(a - 3, v + (i + 0.5) * w * 0.5), "pp-b", 7);
      s += span(sx + 6.3, sy, sx + 6.3 + long * w, sy, "") + over(sx + 6.3 + (long * w) / 2, sy + 5, name(long)) + over(at(u, (v + b) / 2)[0] - (wide > 1 ? 13 : 9), at(u, (v + b) / 2)[1] + 3, name(wide)) + over(at((u + a) / 2, b)[0], at(u, b)[1] - 7, `${long === 3 ? 3 : ""}${RS}`);
    }
    return s + span(34, y0, 34, y0 + d, "") + text(44, y0 + d + 15, sym("δ", "s"), "start") + small(x0 + U / 2 + 30, y0 + H - 14, "metal");
  },
};

export const GUIDED: Picture[] = [ladder, ends, swr, seen, decibels, race, coax, twin, strip, triangle, fading, skin, wire, edgeE, edgeB, slab, sideways, cutoff, pipe, mirror, pulled, news, jolt, pattern, net, link, stub, squares];
