// Partition functions and energy levels.
import { arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
/** A block with a tint and an outline. */
const block = (x: number, y: number, w: number, h: number, cls = "pp-area"): string => box(x, y, w, h, cls) + box(x, y, w, h, "pp-frame");
const kT = `${sym("k", "B")}${sym("T")}`, step = `${sym("ħ")}${sym("ω")}`;
/** A capital Greek letter, upright like the others. */
const cap = (s: string, sub = ""): string => sym(s, sub).replace("pp-i", "pp-g");
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
/** A value that swings from a to b and back once in a loop. */
const sway = (a: number, b: number, t: number, loop: number): number => a + ((b - a) * (1 - Math.cos((2 * Math.PI * t) / loop))) / 2;

// ---------- entropy ----------
/** The 16 ways to put four particles into two halves, sorted by the number of them on the right. Bit i of a way says where particle i is. */
export const WAYS: number[][] = [0, 1, 2, 3, 4].map((k) => range(0, 15, 15).filter((m) => [0, 1, 2, 3].filter((i) => m & (1 << i)).length === k));
const arrangements: Picture = {
  entries: ["boltzmann-entropy", "entropy-change-microstates"], title: "Why four particles are rarely all on one side", w: 360, h: 226, still: 0,
  alt: "All sixteen ways to put four particles into the two halves of a box, in five columns. One way has all four on the left, four ways have three on the left, six have two on each side, then four and one again.",
  caption: "Each small box is one arrangement of four particles, and each particle keeps its own corner so that you can tell them apart. All on the left can be done in only W = 1 way, but two on each side in 6 ways. If all arrangements are equally probable, the even spread turns up most often, and it has the highest entropy. From one way to six, the entropy grows by k_B ln 6.",
  draw() {
    const w = 52, h = 22, y = 170;
    return WAYS.map((ways, k) => {
      const x = 46 + k * 62;
      return ways.map((m, j) => { const top = y - h - j * 26; return box(x, top, w, h, "pp-frame") + line(x + w / 2, top, x + w / 2, top + h, "pp-thin") + [0, 1, 2, 3].map((i) => dot(x + 8 + (i % 2) * 10 + (m & (1 << i) ? w / 2 : 0), top + 6.5 + (i >> 1) * 9, 3, "pp-a pp-full")).join(""); }).join("")
        + text(x + w / 2, y + 22, String(ways.length)) + text(x + w / 2, y + 44, ways.length > 1 ? `${Math.log(ways.length).toFixed(2)} ${sym("k", "B")}` : "0");
    }).join("") + text(36, y + 22, sym("W"), "end") + text(36, y + 44, sym("S"), "end");
  },
};
/** Entropy of two states with the probabilities p and 1 − p, in units of k_B. */
export const mixed = (p: number): number => -sum([p, 1 - p].map((q) => (q > 0 ? q * Math.log(q) : 0)));
const doubt: Picture = {
  entries: ["gibbs-entropy"], title: "The less certain, the more entropy", w: 360, h: 214, still: 1, loop: 6,
  alt: "Two bars show the probabilities of two states. Beside them a curve of entropy against the first probability is an arch, zero at both ends and highest in the middle. A dot moves along it as the bars change.",
  caption: "The bars are the probabilities of two states, and they always add up to 1. When one state is certain, the entropy is zero. It is largest when both are equally probable, where it is k_B ln 2. With more states the greatest value is higher.",
  draw(t) {
    const p = sway(1, 0, t, 6), y = 172, H = 128, gx = 176, W = 148, k = 165, at = (q: number): Pt => [gx + q * W, y - k * mixed(q)], bar = (x: number, q: number, cls: string, i: string): string => box(x, y - H, 34, H, "pp-dashed") + block(x, y - q * H, 34, q * H, cls) + text(x + 17, y + 20, sym("p", i)) + text(x + 17, y - H - 8, q.toFixed(2));
    return bar(26, p, "pp-area", "1") + bar(78, 1 - p, "pp-area-b", "2") + line(20, y, 118, y, "pp-ground") + axes(gx, y, 172, 150, "", sym("S")) + text(gx + W / 2, y + 20, sym("p", "1")) + text(gx, y + 20, "0") + text(gx + W, y + 20, "1") + line(gx + W, y, gx + W, y + 5, "pp-line")
      + line(gx, y - k * Math.LN2, gx + W, y - k * Math.LN2, "pp-line pp-dash") + text(gx + W / 2, y - k * Math.LN2 - 8, `${sym("k", "B")} ln 2`) + path(range(0, 1, 80).map(at), "pp-a") + line(at(p)[0], y, ...at(p), "pp-b pp-dots") + dot(...at(p), 5.5, "pp-b pp-full");
  },
};

// ---------- energy levels ----------
/** Four states with energies counted from the first, and the range of k_B T, all in the same unit. */
export const STATES = { E: [0, 1, 1.6, 3], cold: 0.25, hot: 3.4 };
export const weights = (E: number[], T: number): number[] => E.map((e) => Math.exp(-e / T));
const addUp: Picture = {
  entries: ["partition-function", "boltzmann-distribution-levels", "boltzmann-population-ratio"], title: "How many states are in use?", w: 360, h: 232, still: 2, loop: 7,
  alt: "Four states drawn at the heights of their energies, each with a bar. The ends of the bars lie on a curve that falls towards higher energy. Below, the four bars are laid end to end along a scale. As it gets hotter the upper bars grow and the row becomes longer.",
  caption: "The length of each bar is the weight of a state, e^(−βE), with the lowest energy taken as zero. Laid end to end, the bars add up to Q, and the share of each in the row is the probability of that state. When it is cold, almost only the lowest state is in use and Q is about 1. Here Q rises to 2.8. If it got much hotter still, Q would approach 4, the number of states.",
  draw(t) {
    const T = sway(STATES.cold, STATES.hot, t, 7), w = weights(STATES.E, T), x = 40, y = 134, e = 33, u = 80, x0 = 20, cls = (i: number): string => (i % 2 ? "pp-area-b" : "pp-area"), Q = sum(w);
    return arrow(x, y + 10, x, 12, "pp-thin", 7) + text(x - 8, 20, sym("E"), "end") + STATES.E.map((E, i) => block(x, y - e * E - 7, w[i]! * u, 14, cls(i)) + text(x - 9, y - e * E + 5, String(i + 1), "end")).join("") + path(range(0, 3.3, 66).map((E) => [x + u * Math.exp(-E / T), y - e * E]), "pp-b pp-dots")
      + vector(236, y, 0, -e * T, "pp-c") + line(222, y, 250, y, "pp-line") + text(248, y - 8, kT, "start") + text(248, 36, `${sym("Q")} = ${Q.toFixed(2)}`, "start")
      + w.map((q, i) => { const a = x0 + u * sum(w.slice(0, i)); return block(a, 162, q * u, 24, cls(i)) + (q * u > 16 ? text(a + (q * u) / 2, 179, String(i + 1)) : ""); }).join("") + line(x0, 194, x0 + 4 * u, 194, "pp-line") + [0, 1, 2, 3, 4].map((i) => line(x0 + i * u, 194, x0 + i * u, 200, "pp-line") + text(x0 + i * u, 216, String(i))).join("");
  },
};
/** The share of the upper one of two levels when k_B T is T times the step. */
export const upper = (T: number): number => 1 / (1 + Math.exp(1 / T));
export const TWO = [0.25, 1, 4];
const twoLevels: Picture = {
  entries: ["two-level-population", "two-level-energy", "two-level-heat-capacity"], title: "A hundred systems with two levels each", w: 360, h: 236, still: 0,
  alt: "Three pictures of a hundred dots on two levels. When it is cold, 2 dots are on the upper level. When the thermal energy equals the step, 27 are there, and when it is four times the step, 44.",
  caption: "Each dot is one system, drawn on the level it is in, and the numbers are the averages. The hotter it is, the more are on the upper level, but never more than half. p₁ is the share on the lower level. The step between the levels is ε, which the equation for p₁ writes as ΔE. The average energy U is ε times the share on the upper level, so it stays below ½ε. From the second box to the third the temperature is four times as high, yet U rises by only 0.17ε: once the two levels are almost equally full, warming takes hardly any heat.",
  draw() {
    const hi = 60, lo = 164, crowd = (x: number, y: number, k: number, cls: string): string => range(0, k - 1, Math.max(1, k - 1)).map((i) => dot(x + 5 + (i % 10) * 9.6, y - 5.5 - Math.floor(i / 10) * 8.6, 3, cls)).join("");
    return arrow(26, lo, 26, hi, "pp-line") + text(18, (lo + hi) / 2 + 5, sym("ε"), "end") + TWO.map((T, i) => {
      const x = 42 + i * 106, k = Math.round(100 * upper(T)), c = x + 48;
      return line(x, hi, x + 96, hi, "pp-ground") + line(x, lo, x + 96, lo, "pp-ground") + crowd(x, hi, k, "pp-b pp-full") + crowd(x, lo, 100 - k, "pp-a pp-full") + text(c, lo + 21, `${kT} = ${["¼", "", "4"][i]}${sym("ε")}`) + text(c, lo + 41, `${sym("p", "1")} = ${(1 - upper(T)).toFixed(2)}`) + text(c, lo + 61, `${sym("U")} = ${upper(T).toFixed(2)}${sym("ε")}`);
    }).join("");
  },
};
/** Energies of a few states of two independent kinds of motion, divided by k_B T. */
export const PAIR = { rot: [0, 0.4, 0.8, 1.6], vib: [0, 1.1] };
const pairs: Picture = {
  entries: ["partition-function-molecule"], title: "Why the parts are multiplied", w: 360, h: 216, still: 0,
  alt: "A rectangle cut into cells by four columns for states of rotation and two rows for states of vibration. The widths of the columns add up to q rot, and the heights of the rows add up to q vib. One cell is marked.",
  caption: "The width of each column is the weight of a state of rotation, and the height of each row that of a state of vibration. If the two do not disturb each other, any rotation can go with any vibration, so each cell is one state of the molecule and its area is its weight. Together the cells fill the rectangle, q_rot times q_vib. Movement through space and the electrons bring in two more factors; only a few states are drawn.",
  draw() {
    const u = 112, x = 72, y = 24, a = weights(PAIR.rot, 1).map((q) => q * u), b = weights(PAIR.vib, 1).map((q) => q * u), at = (w: number[], i: number): number => sum(w.slice(0, i));
    return b.map((h, j) => a.map((w, i) => block(x + at(a, i), y + sum(b) - at(b, j + 1), w, h, i === 1 && j === 1 ? "pp-area-b" : "pp-area")).join("")).join("") + span(x, y + sum(b) + 14, x + sum(a), y + sum(b) + 14, sym("q", "rot")) + line(x - 14, y, x - 14, y + sum(b), "pp-line") + line(x - 19, y, x - 9, y, "pp-line") + line(x - 19, y + sum(b), x - 9, y + sum(b), "pp-line") + text(x - 24, y + sum(b) / 2 + 5, sym("q", "vib"), "end")
      + text(x + a[0]! + a[1]! / 2, y + b[1]! / 2 + 5, "one state", "middle", "pp-small");
  },
};

// ---------- movement through space ----------
/** Width of the thermal wave at T and at T/25, and the side of the room that each atom has, in the same unit. */
export const BLUR = { warm: 7, cold: 7 * Math.sqrt(25), room: 36 };
const blurred: Picture = {
  entries: ["thermal-de-broglie-wavelength", "sackur-tetrode"], title: "Atoms that blur in the cold", w: 360, h: 212, still: 0,
  alt: "The same twelve atoms in two boxes. In the warm box each is a small disc, far smaller than the room it has. In the cold box each disc is five times as wide, and neighbours touch and overlap.",
  caption: "Each disc is as wide as the thermal wavelength Λ of the atom. At 1/25 of the temperature Λ is 5 times as long. On the left it is much smaller than the room that each atom has (dashed), so the atoms behave like little balls, as the Sackur-Tetrode equation requires. On the right the waves overlap, and that equation no longer holds.",
  draw() {
    const r = BLUR.room, W = 4 * r, H = 3 * r, y = 34, inside = (u: number, w: number): number => Math.min(w - 18.5, Math.max(18.5, u)); // so that no disc leaves the box
    return [BLUR.warm, BLUR.cold].map((L, k) => {
      const x = 20 + k * 176, atoms = range(0, 11, 11).map((i): Pt => [x + inside(r * ((i % 4) + 0.5) + 7 * Math.sin(i * 2.4 + 1), W), y + inside(r * (Math.floor(i / 4) + 0.5) + 7 * Math.sin(i * 4.1 + 1), H)]);
      return box(x, y, W, H, "pp-frame") + (k ? "" : box(x + r, y + r, r, r, "pp-dashed")) + atoms.map(([a, b]) => dot(a, b, L / 2, "pp-area") + dot(a, b, L / 2, "pp-ring")).join("") + text(x + W / 2, y - 12, k ? `${sym("T")}/25` : sym("T")) + (k ? span(x + 40, y + H + 14, x + 40 + L, y + H + 14, "") + text(x + 40 + L + 12, y + H + 19, `5${cap("Λ")}`, "start") : span(x + 40, y + H + 14, x + 40 + L, y + H + 14, "") + text(x + 40 + L + 12, y + H + 19, cap("Λ"), "start"));
    }).join("") + text(180, 200, "same atoms, same volume", "middle", "pp-small");
  },
};
/** A particle in a box of length L: how many times the lowest energy at L = 1 the thermal energy is. */
export const WIDTH = { kT: 4.3 ** 2, loop: 7 };
export const below = (L: number): number => Math.floor(L * Math.sqrt(WIDTH.kT));
const moreRoom: Picture = {
  entries: ["translational-partition-function", "pressure-partition-function"], title: "More room, more states within reach", w: 360, h: 232, still: 3.5, loop: WIDTH.loop,
  alt: "A box with energy levels drawn as lines from wall to wall. The right wall moves out until the box is twice as long. The levels sink and crowd together, and the number of them below a dashed line for the thermal energy goes from 4 to 8.",
  caption: "The lines are the energy levels of a particle between two walls. When the box is made longer at a steady temperature, the levels sink, and twice the length brings twice as many below k_B T. Lengthening any of the three sides does the same, so q_trans grows in proportion to the volume V, with vastly more levels in a real vessel. The more steeply ln Q grows with V, the larger the pressure at that temperature.",
  draw(t) {
    const L = sway(1, 2, t, WIDTH.loop), x = 24, y = 180, u = 122, h = 100, W = u * L, top = 14, E = (k: number): number => (h * k * k) / (WIDTH.kT * L * L), all = range(1, 12, 11).filter((k) => E(k) < y - top - 4);
    return all.map((k) => line(x, y - E(k), x + W, y - E(k), E(k) < h ? "pp-a" : "pp-thin")).join("") + line(x, y - h, 284, y - h, "pp-b pp-dash") + text(290, y - h + 5, kT, "start") + line(x + u, y, x + u, y + 8, "pp-line") + line(x, top, x, y + 2, "pp-ground") + line(x + W, top, x + W, y + 2, "pp-ground") + line(x, y + 2, x + W, y + 2, "pp-ground") + text(x + u, y + 23, "start", "middle", "pp-small")
      + text(290, y - 42, `${below(L)} levels`, "start") + text(290, y - 24, "below it", "start") + text(x + 2, y + 44, "energy upwards, length across", "start", "pp-small");
  },
};

// ---------- rotation and vibration ----------
const halfTurn: Picture = {
  entries: ["rotational-partition-function"], title: "Half a turn that changes nothing", w: 360, h: 220, still: 3, loop: 8,
  alt: "Two molecules turn at the same rate. Carbon monoxide has two different ends and looks as it did at the start only after a full turn. Nitrogen has two equal ends and looks the same after half a turn as well.",
  caption: "The dashed outline shows how each molecule lay at the start. CO fits it once in a full turn, so its symmetry number σ is 1, and N₂ fits it twice, so σ = 2. The two positions of N₂ are really one and the same, so only half as many states are counted, and q_rot is divided by 2. This holds for molecules whose atoms lie on a line.",
  draw(t) {
    const turn = Math.min(1, t / 6), a = 2 * Math.PI * turn, R = 38, y = 74, X = 62, len = 116;
    return [{ x: 92, ends: ["C", "O"], r: [13, 20], fits: [1], s: 1 }, { x: 268, ends: ["N", "N"], r: [17, 17], fits: [0.5, 1], s: 2 }].map(({ x, ends, r, fits, s }) => {
      const at = (i: number): Pt => [x + (i ? R : -R) * Math.cos(a), y - (i ? R : -R) * Math.sin(a)], x0 = x - len / 2, fit = fits.some((f) => Math.abs(turn - f) < 0.02);
      return [0, 1].map((i) => dot(x + (i ? R : -R), y, r[i]! + 3, "pp-dashed")).join("") + line(...at(0), ...at(1), "pp-ground") + [0, 1].map((i) => dot(...at(i), r[i]!, "pp-block") + text(at(i)[0], at(i)[1] + 5, ends[i]!)).join("")
        + line(x0, y + X + 14, x0 + len, y + X + 14, "pp-line") + [0, 0.5, 1].map((f) => line(x0 + f * len, y + X + 9, x0 + f * len, y + X + 19, "pp-line") + text(x0 + f * len, y + X + 36, ["0", "½ turn", "1"][f * 2]!, "middle", "pp-small")).join("") + fits.filter((f) => turn >= f - 0.001).map((f) => dot(x0 + f * len, y + X + 14, 6, "pp-c pp-full")).join("") + dot(x0 + turn * len, y + X + 14, 3.5, "pp-b pp-full") + (fit ? text(x, y + X, "fits") : "") + text(x, y + X + 62, `${sym("σ")} = ${s}`);
    }).join("");
  },
};
/** Characteristic temperatures of nitrogen in K, as given in the records, and room temperature. */
export const NITROGEN = { rot: 2.875, vib: 3393, room: 298 };
export const turning = range(0, 34, 34).map((J) => NITROGEN.rot * J * (J + 1)).filter((E) => E < NITROGEN.vib);
const twoLadders: Picture = {
  entries: ["rotational-temperature", "vibrational-temperature"], title: "Fine steps and one huge step", w: 360, h: 226, still: 0,
  alt: "Two ladders of energy levels for nitrogen on one scale. The ladder of rotation has dozens of levels, so close at the bottom that they merge. The ladder of vibration has just two in the same range. An arrow for the thermal energy at room temperature is much shorter than the step of vibration.",
  caption: "Both ladders belong to nitrogen, N₂, on one scale: the energy divided by k_B, which is a temperature. At 298 K the thermal energy k_B T reaches past the lowest ten levels of rotation, so the molecules turn freely. It is less than a tenth of the step of the vibration, so almost every molecule stays in the lowest level of vibration. Θ_rot is 2.875 K, too small to see here.",
  draw() {
    const y = 192, u = 0.05, at = (K: number): number => y - K * u;
    return arrow(60, y, 60, 8, "pp-thin", 7) + [0, 1000, 2000, 3000].map((K) => line(55, at(K), 60, at(K), "pp-line") + text(51, at(K) + 5, K ? `${K} K` : "0", "end", "pp-small")).join("") + turning.map((E) => line(76, at(E), 156, at(E), "pp-a")).join("") + text(116, y + 22, "rotation") + [0, NITROGEN.vib].map((E) => line(256, at(E), 336, at(E), "pp-a")).join("") + text(296, y + 22, "vibration")
      + arrow(296, y - 3, 296, at(NITROGEN.vib) + 3, "pp-line") + text(304, at(NITROGEN.vib / 2) + 5, cap("Θ", "vib"), "start") + arrow(206, y, 206, at(NITROGEN.room), "pp-b") + line(156, at(NITROGEN.room), 256, at(NITROGEN.room), "pp-b pp-dots") + text(206, at(NITROGEN.room) - 27, kT) + text(206, at(NITROGEN.room) - 10, "at 298 K", "middle", "pp-small");
  },
};
/** Average energy of an oscillator in steps of ħω, when k_B T is T steps. */
export const average = (T: number): number => 0.5 + 1 / (Math.exp(1 / T) - 1);
export const share = (k: number, T: number): number => Math.exp(-k / T) * (1 - Math.exp(-1 / T));
const warming: Picture = {
  entries: ["oscillator-mean-energy", "vibrational-partition-function"], title: "A vibration that is warmed", w: 360, h: 236, still: 2.2, loop: 7,
  alt: "Evenly spaced levels, each with a bar for its probability. When cold, only the lowest has a bar. As it warms, the bars spread up the ladder. Two arrows beside them show the average energy, which never falls below half a step, and the thermal energy, which starts near zero. When hot they are nearly equal.",
  caption: "Each bar is the probability of a level of an ideal spring, whose levels are evenly spaced and go on above the picture. When it is cold, almost only the lowest level is in use, and the average energy U is close to ½ħω. When it is hot, U is almost equal to the thermal energy k_B T. A bar is the weight of its level divided by q_vib, the sum of the weights of all the levels.",
  draw(t) {
    const T = sway(0.12, 4, t, 7), y = 204, e = 26, x = 74, w = 150, U = average(T);
    return range(0, 6, 6).map((k) => line(x, y - e * (k + 0.5), x + w, y - e * (k + 0.5), "pp-thin") + block(x, y - e * (k + 0.5) - 6, w * share(k, T), 12)).join("") + line(x - 14, y, 344, y, "pp-line") + line(x, y, x, 18, "pp-thin")
      + span(x - 14, y - e * 4.5, x - 14, y - e * 3.5, "") + text(x - 24, y - e * 4 + 5, step, "end") + span(x - 14, y, x - 14, y - e / 2, "") + text(x - 24, y - e / 4 + 5, `½${step}`, "end")
      + line(x, y - e * U, 270, y - e * U, "pp-b pp-dash") + arrow(270, y, 270, y - e * U, "pp-b") + text(270, y + 20, sym("U")) + vector(322, y, 0, -e * T, "pp-c") + text(322, y + 20, kT) + text(x + w / 2, y + 20, "probability");
  },
};
/** Einstein's heat capacity as a share of 3 N k_B, when k_B T is T times ħω. */
export const einstein = (T: number): number => (1 / T) ** 2 * (Math.exp(-1 / T) / (1 - Math.exp(-1 / T)) ** 2);
export const SPOTS = [0.2, 1];
const frozen: Picture = {
  entries: ["einstein-heat-capacity"], title: "A step too high for the cold", w: 360, h: 226, still: 0,
  alt: "The heat capacity of a crystal against temperature. It is almost zero in the cold, rises steeply and levels off at 3 N k B. Two points are marked. At point 1 the thermal energy is a fifth of the energy step of the vibration, at point 2 it is as large as the step.",
  caption: "The energy of a vibrating atom can only change in steps of ħω. At point 1 the thermal energy k_B T is much smaller than a step, so few atoms can climb one, and warming takes little heat. At point 2 it is as large as a step, and the heat capacity is already near its full value 3Nk_B. In this model all atoms vibrate at the same frequency, each on its own.",
  draw() {
    const x = 58, y = 186, u = 180, H = 140, at = (T: number): Pt => [x + u * T, y - H * einstein(T)];
    return axes(x, y, 292, 172, sym("T"), sym("C", "V")) + line(x, y - H, 344, y - H, "pp-line pp-dash") + text(x - 6, y - H + 5, `3${sym("N")}${sym("k", "B")}`, "end") + path([[x, y], ...range(0.03, 1.55, 90).map(at)], "pp-a") + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 22, `${step}/${sym("k", "B")}`)
      + SPOTS.map((T, i) => {
        const [a, b] = at(T), X = 148 + i * 104, base = y - 22, s = 44;
        return dot(a, b, 5, "pp-b pp-full") + text(a + (i ? 0 : -8), b + (i ? 19 : -6), String(i + 1), i ? "middle" : "end", "pp-on") + line(X, base, X + 58, base, "pp-ground") + line(X, base - s, X + 58, base - s, "pp-ground") + arrow(X + 12, base, X + 12, base - s + 2, "pp-line", 7) + arrow(X + 42, base, X + 42, base - s * T, "pp-b", 7) + text(X - 5, base - s / 2 + 5, String(i + 1) + ":", "end") + text(X + 12, base + 17, step, "middle", "pp-small") + text(X + 42, base + 17, kT, "middle", "pp-small");
      }).join("");
  },
};

// ---------- many particles ----------
/** Atoms of an ideal gas, for which C_V = 3/2 N k_B and U = C_V T: the typical swing of the energy as a share of its average. */
export const CROWDS = [100, 10000];
export const swing = (N: number): number => Math.sqrt(1.5 * N) / (1.5 * N);
/** A wavering line with the average 0 and the standard deviation 1 over a loop: seven waves that fit into it a whole number of times. */
const waver = (u: number, k: number): number => sum([3, 5, 8, 13, 17, 22, 31].map((f, i) => Math.sin(2 * Math.PI * f * u + (i + 1) * (2.4 + k)))) / Math.sqrt(3.5);
const jitter: Picture = {
  entries: ["energy-fluctuations"], title: "More atoms, steadier energy", w: 360, h: 232, still: 7.6, loop: 8,
  alt: "Two graphs of the energy of a gas over time, each compared with its own average. With 100 atoms the line swings by several per cent. With 10 000 atoms it is almost straight.",
  caption: "Two samples of an ideal gas of single atoms, each in a vessel of fixed volume, trade a little heat with surroundings at one temperature. The band is one σ_E to each side of the average energy U. With 100 times as many atoms σ_E is 10 times as large, but U is 100 times as large, so the swings hardly show. The size of the swings is to scale, but their exact course is made up.",
  draw(t) {
    const x = 66, w = 276, k = 200;
    return CROWDS.map((N, i) => {
      const y = 68 + i * 104, s = swing(N) * k, end = t / 8, pts = range(0, end, Math.max(2, Math.round(300 * end))).map((u): Pt => [x + w * u, y - s * waver(u, i)]), tip = pts[pts.length - 1]!;
      return box(x, y - s, w, 2 * s, "pp-area") + line(x, y, x + w, y, "pp-thin pp-dash") + line(x, y - 40, x, y + 40, "pp-line") + [-0.1, 0, 0.1].map((q) => line(x - 5, y - q * k, x, y - q * k, "pp-line") + text(x - 9, y - q * k + 5, q ? `${q > 0 ? "+" : "−"}10 %` : sym("U"), "end", q ? "pp-small" : "")).join("") + path(pts, "pp-b") + dot(...tip, 3.5, "pp-b pp-full") + text(x + w, y - 48, `${N === 100 ? "100" : "10 000"} atoms`, "end", "pp-on");
    }).join("") + text(x + w, 224, "time", "end", "pp-small");
  },
};
/** Energy levels of a substance A and of its product C, counted from the lowest level of A, and two values of k_B T, all in one unit. */
export const LEVELS = { A: [0, 3, 6, 9], C: range(2, 10, 16), T: [0.5, 3] };
export const constant = (T: number): number => sum(weights(LEVELS.C, T)) / sum(weights(LEVELS.A, T));
const contest: Picture = {
  entries: ["equilibrium-constant-partition-functions"], title: "Few low levels against many higher ones", w: 360, h: 232, still: 0,
  alt: "Energy levels of a substance A, few and widely spaced from zero up, and of a substance C, which start higher but are close together. In the cold only the lowest level of A has a long bar, and K is 0.03. When hot, many levels of C have bars, and K is 2.0.",
  caption: "In the reaction A ⇌ C, each line is one state, each bar is its weight, and the bars of a substance add up to its q. In the cold the lower energy wins, and almost everything is A. When it is hot, C wins, because it has many more states within reach. Here K = q_C/q_A, with all energies counted from the same zero, the lowest level of A.",
  draw() {
    const y = 172, e = 15, u = 60;
    return arrow(18, y + 6, 18, 10, "pp-thin", 7) + text(26, 16, sym("E"), "start") + LEVELS.T.map((T, i) => {
      const x = 32 + i * 170, side = (E: number[], X: number, cls: string): string => E.map((q) => line(X, y - e * q, X + u + 6, y - e * q, "pp-thin") + (Math.exp(-q / T) * u > 0.4 ? block(X, y - e * q - 2.5, u * Math.exp(-q / T), 5, cls) : "")).join("");
      return side(LEVELS.A, x, "pp-area") + side(LEVELS.C, x + 80, "pp-area-b") + text(x + 33, y + 20, "A") + text(x + 113, y + 20, "C") + text(x + 73, y + 46, `${i ? "hot" : "cold"}: ${sym("K")} = ${constant(T).toFixed(i ? 1 : 2)}`);
    }).join("") + line(188, 24, 188, 222, "pp-thin");
  },
};

export const STATISTICAL: Picture[] = [arrangements, doubt, addUp, twoLevels, pairs, blurred, moreRoom, halfTurn, twoLadders, warming, frozen, jitter, contest];
