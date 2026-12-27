// Drawings: nuclei, particles, radiation in matter, and reactors.
import { arc, area, arrow, axes, box, DEG, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
const tag = (x: number, y: number, s: string, cls: string): string => dot(x, y, 10, `${cls} pp-nut`) + text(x, y + 5, s); // a charged particle with its sign
/** Numbers between 0 and 1 in an order that looks random, but is the same every time. */
const noise = (i: number): number => { const v = Math.sin((i + 1) * 12.9898) * 43758.5453; return v - Math.floor(v); };
const shuffled = <T>(xs: T[], seed: number): T[] => xs.map((x, i) => ({ x, k: noise(i + seed) })).sort((a, b) => a.k - b.k).map((q) => q.x);
const mc2 = (k = ""): string => `${k}${sym("m", "e")}${sym("c")}²`;

// ---------- nuclei ----------
/** The fit with five constants, as positive sizes in MeV, without the pairing term. */
export const DROP = { V: 15.67, S: 17.04, A: 23.09, C: 0.71 };
export const bestZ = (A: number): number => (4 * DROP.A) / (2 * DROP.C * A ** (-1 / 3) + (8 * DROP.A) / A); // the Z that binds most tightly
/** Per particle: what the surface, the repulsion of the protons and the spare neutrons take off. */
export function costs(A: number): { surface: number; coulomb: number; asymmetry: number; left: number } {
  const Z = bestZ(A), surface = DROP.S * A ** (-1 / 3), coulomb = (DROP.C * Z * Z) / A ** (4 / 3), asymmetry = (DROP.A * (A - 2 * Z) ** 2) / (A * A);
  return { surface, coulomb, asymmetry, left: DROP.V - surface - coulomb - asymmetry };
}
const drop: Picture = {
  entries: ["semi-empirical-mass-formula"], title: "What the surface and the protons cost", w: 360, h: 238, still: 0,
  alt: "A graph of energy per particle against the mass number. From a level line at 15.7 MeV three bands are taken off: the surface, widest for small nuclei, the repulsion of the protons, widest for large ones, and a thin band for unequal numbers. The curve that is left rises to a flat peak near 60 and then sinks slowly.",
  caption: "Inside a large drop every particle would be bound by 15.7 MeV. Small nuclei lose much of this because most of their particles are at the surface, and large ones because all their protons repel each other. What is left is B/A, which is greatest near A = 60, around iron and nickel. For each A the number of protons is the one that binds most tightly, and the small pairing term is left out.",
  draw() {
    const x = 46, y = 200, u = 1.18, v = 10.6, as = range(10, 250, 80), X = (A: number): number => x + u * A, at = (f: (A: number) => number) => as.map((A): Pt => [X(A), y - v * f(A)]);
    const l0 = at(() => DROP.V), l1 = at((A) => DROP.V - costs(A).surface), l2 = at((A) => DROP.V - costs(A).surface - costs(A).coulomb), l3 = at((A) => costs(A).left);
    return area([...l0, ...[...l1].reverse()], "pp-area") + area([...l1, ...[...l2].reverse()], "pp-area-b") + area([...l2, ...[...l3].reverse()], "pp-block") + path(l0, "pp-line pp-dash") + path(l1, "pp-thin") + path(l3, "pp-a")
      + axes(x, y, 308, 190, "", "") + [0, 5, 10, 15].map((k) => line(x - 4, y - v * k, x, y - v * k, "pp-line") + small(x - 7, y - v * k + 5, String(k), "end")).join("") + [50, 100, 150, 200, 250].map((A) => line(X(A), y, X(A), y + 4, "pp-line") + small(X(A), y + 18, String(A))).join("")
      + text(X(60), y - v * 13.4 + 5, "surface") + text(X(196), y - v * 10.5 + 5, "protons repel") + text(X(206), y - v * 5, "spare neutrons") + line(X(212), y - v * 6.3, X(218), y - v * 7.95, "pp-line") + text(X(100), y - v * 4, `left: ${sym("B")}/${sym("A")}`) + small(x + 6, 13, "MeV for each particle", "start") + text(X(125), 234, `mass number ${sym("A")}`);
  },
};

export const CHAINS = [{ P: 1, D: 2, end: 4 }, { P: 0.002, D: 1, end: 6 }]; // decay constants of parent and daughter
export const daughters = (P: number, D: number, t: number): number => (P / (P - D)) * (Math.exp(-D * t) - Math.exp(-P * t)); // N_D/N_P0
export const peakTime = (P: number, D: number): number => Math.log(D / P) / (D - P);
const family: Picture = {
  entries: ["two-step-decay", "secular-equilibrium"], title: "The daughter catches up with the parent", w: 360, h: 240, still: 0,
  alt: "Two columns of graphs against time. Left, the daughter's activity rises, crosses the falling activity of the parent and then falls too. Exactly at the crossing the number of daughter nuclei is greatest. Right, the parent's activity stays level, and the daughter's rises to it and stays there.",
  caption: "Above are the activities, the decays per second. The number of daughter nuclei, N_D, grows as long as more are made than decay, so its peak lies exactly where the two activities cross. On the right the parent lives 500 times as long as the daughter, whose activity settles at the same value as the parent's. There are only parents at the start.",
  draw() {
    return CHAINS.map(({ P, D, end }, i) => {
      const x = 34 + i * 180, W = 130, u = W / end, ts = range(0, end, 80), top = 116, bot = 212, H = 72, kN = i ? 50 / (P / D) : 200;
      const act = path(ts.map((t) => [x + u * t, top - H * Math.exp(-P * t)]), "pp-a") + path(ts.map((t) => [x + u * t, top - (H * D * daughters(P, D, t)) / P]), "pp-b pp-dash"), num = path(ts.map((t) => [x + u * t, bot - kN * daughters(P, D, t)]), "pp-b"), m = x + u * peakTime(P, D);
      return axes(x, top, W + 10, 88, "", "") + axes(x, bot, W + 10, 70, "", "") + act + num + (i ? "" : line(m, top - H * 0.5, m, bot, "pp-line pp-dots") + dot(m, top - H * 0.5, 3.5, "pp-line pp-full") + dot(m, bot - kN * 0.25, 3.5, "pp-line pp-full"))
        + text(x + 78, 15, i ? "long-lived parent" : "short-lived parent") + (i ? text(x + 78, top - H - 7, `parent ${sym("λ", "P")}${sym("N", "P")}`) + text(x + 40, top - 27, `daughter ${sym("λ", "D")}${sym("N", "D")}`, "start") : text(x + 24, top - H + 6, "parent", "start") + text(x + 68, top - 34, "daughter", "start")) + text(x - 6, bot - 56, sym("N", "D"), "end") + text(x + W + 6, bot - 7, sym("t"), "end") + text(x + W + 6, top + 16, sym("t"), "end");
    }).join("") + small(180, 233, "above: decays per second, below: daughters present");
  },
};

/** Mean lifetimes of two particles, in units of the shorter one. Widths go the other way. */
export const LIVES = [1, 3];
export const peak = (x: number, gamma: number): number => gamma ** 2 / 4 / (x * x + gamma ** 2 / 4); // the shape of a resonance, 1 at the top
const widths: Picture = {
  entries: ["decay-width", "breit-wigner-capture"], title: "The shorter the life, the blurrier the energy", w: 360, h: 226, still: 0,
  alt: "Left: two curves of how many particles are left, one falling three times as slowly as the other. Right: two peaks at the same energy. The short-lived state has a peak three times as wide, and the widths are marked at half the height.",
  caption: "The solid state lives for the mean time τ and the dashed one for 3τ, so the dashed peak is a third as wide. The width Γ = ħ/τ is measured at half the height. A nucleus that captures neutrons shows such a peak in its cross-section at E₀, if the peak is narrow compared with E₀. Real peaks need not be equally high.",
  draw() {
    const x = 26, y = 180, u = 30, H = 130, c = 262, G = 66, cls = ["pp-a", "pp-b pp-dash"], half = y - H / 2;
    return axes(x, y, 140, 158, "", "") + LIVES.map((T, i) => path(range(0, 4.3, 60).map((q) => [x + u * q, y - H * Math.exp(-q / T)]), cls[i]!)).join("") + LIVES.map((T, i) => line(x + u * T, y, x + u * T, y - H / Math.E, "pp-thin pp-dash") + dot(x + u * T, y - H / Math.E, 3.2, i ? "pp-b pp-full" : "pp-a pp-full") + text(x + u * T, y + 18, `${i ? T : ""}${sym("τ")}`)).join("") + line(x, y - H / Math.E, x + u * 3, y - H / Math.E, "pp-thin pp-dash") + small(x + 48, 34, "share left", "start") + small(x + 128, y + 37, "time", "end") + small(x + 100, y - H / Math.E - 9, "37 %", "start")
      + axes(182, y, 168, 158, "", "") + LIVES.map((T, i) => path(range(-76, 80, 156).map((d) => [c + d, y - H * peak(d, G / T)]), cls[i]!)).join("") + arrow(c + G / 2 + 26, half, c + G / 2 + 1, half, "pp-a", 7) + arrow(c - G / 2 - 26, half, c - G / 2 - 1, half, "pp-a", 7) + text(c + G / 2 + 30, half + 5, sym("Γ"), "start") + line(c, y, c, y + 5, "pp-line") + text(c, y + 20, sym("E", "0")) + text(346, y + 20, sym("E")) + line(c - G / 6, half, c + G / 6, half, "pp-b") + text(c + 26, 36, `${sym("Γ")}/3`, "start") + line(c + 24, 40, c + 5, half - 2, "pp-thin");
  },
};

// ---------- radiation in matter ----------
export const compton = (a: number, th: number): number => 1 / (1 + a * (1 - Math.cos(th))); // E′/E for a = E/(m_e c²)
export const kleinNishina = (a: number, th: number): number => { const p = compton(a, th); return (p * p * (p + 1 / p - Math.sin(th) ** 2)) / 2; }; // over the square of the electron radius, 1 straight ahead
export const PHOTONS = [{ keV: 20, name: "20 keV", cls: "pp-line" }, { keV: 511, name: "511 keV", cls: "pp-a pp-dash" }, { keV: 5000, name: "5 MeV", cls: "pp-b" }];
const polar: Picture = {
  entries: ["compton-photon-energy", "klein-nishina"], title: "What a bounce costs, and where photons go", w: 360, h: 236, still: 0,
  alt: "Two polar diagrams round an electron. Left, how much of its energy the photon keeps in each direction: nearly a circle at 20 keV, and a narrow shape pointing forwards at 5 MeV. Right, how many photons go each way: a peanut shape at 20 keV, and a slim lobe forwards at 5 MeV.",
  caption: "A photon comes from the left and hits a free electron at rest. In each direction, the distance from the electron to a curve shows the share E′/E of its energy that the photon keeps (left), or the chance to go that way compared with straight ahead (right). Photons of 20 keV often bounce back and lose little. Those of 5 MeV mostly go forwards, and lose about 95 % of their energy when they turn round.",
  draw() {
    const R = 70, cy = 106, th = range(0, 360, 180).map((d) => d * DEG), panel = (cx: number, f: (a: number, t: number) => number): string => dot(cx, cy, R, "pp-thin") + line(cx - R, cy, cx + R, cy, "pp-thin") + line(cx, cy - R, cx, cy + R, "pp-thin") + PHOTONS.map((q) => path(th.map((a) => [cx + R * f(q.keV / 511, a) * Math.cos(a), cy - R * f(q.keV / 511, a) * Math.sin(a)]), q.cls)).join("") + dot(cx, cy, 4, "pp-c pp-full") + small(cx + R + 8, cy + 24, "1");
    return panel(96, compton) + panel(272, kleinNishina) + text(96, 22, "energy kept") + text(272, 22, "chance of each way") + arrow(2, cy, 23, cy, "pp-c", 8) + arrow(178, cy, 199, cy, "pp-c", 8)
      + PHOTONS.map((q, i) => line(22 + i * 116, 208, 52 + i * 116, 208, q.cls) + text(58 + i * 116, 213, q.name, "start")).join("") + small(180, 232, "energy of the photon before the collision");
  },
};

const PAIR = { hit: 122, c: 72, after: 0.8 }; // place of the hit, speed of light in px/s, speed of the three after it over c
export const pairThreshold = (ratio: number): number => 2 * (1 + ratio); // E_min over m_e c², for m_e/M = ratio
const pair: Picture = {
  entries: ["pair-production-threshold"], title: "Near a nucleus or near an electron", w: 360, h: 238, still: 3, loop: 4,
  alt: "Two rows. Above, a photon reaches a heavy nucleus and becomes an electron and a positron that stay almost at rest. Below, a photon reaches an electron, and three particles fly on together at 0.8 times the speed of light. The bar for the energy of the lower photon is twice as long.",
  caption: "Both photons have just enough energy to make an electron and a positron. A heavy nucleus takes up the momentum while hardly moving, so practically all the energy goes into the pair. A single electron cannot do that: all three must fly on together, at 0.8 of the speed of light, and half of the photon's energy goes into this motion.",
  draw(t) {
    const x = PAIR.c * t + 6, before = x < PAIR.hit, go = PAIR.after * Math.max(0, x - PAIR.hit), wave = (y: number, w: number): string => before ? path(range(Math.max(2, x - 40), x - 6, 60).map((q) => [q, y - 6 * Math.sin((2 * Math.PI * (q - x)) / w)]), "pp-c") + arrow(x - 7, y, x + 2, y, "pp-c", 8) : "", bar = (y: number, k: number): string => rect(76, y, 120, 20, "pp-area") + (k > 2 ? rect(196, y, 60 * (k - 2), 20, "pp-area-b") + text(256, y + 15, "motion") : "") + box(76, y, 60 * k, 20, "pp-frame") + text(136, y + 15, "the pair") + text(68, y + 15, sym("E", "min"), "end") + text(76 + 60 * k + 8, y + 15, k > 2 ? "" : `= ${mc2("2")}`, "start");
    const y1 = 44, y2 = 158;
    return text(12, 16, "near a heavy nucleus", "start") + wave(y1, 14) + dot(PAIR.hit + 18, y1, 15, "pp-block") + text(PAIR.hit + 18, y1 + 5, "+") + (before ? "" : tag(PAIR.hit + 46, y1 - 11, "−", "pp-a") + tag(PAIR.hit + 46, y1 + 11, "+", "pp-b") + text(PAIR.hit + 66, y1 + 5, "nearly at rest", "start")) + bar(76, 2)
      + line(8, 110, 352, 110, "pp-thin") + text(12, 130, "near an electron at rest", "start") + wave(y2, 7) + tag(PAIR.hit + 12 + go, y2, "−", "pp-a") + (before ? "" : tag(PAIR.hit + 32 + go, y2 - 11, "−", "pp-a") + tag(PAIR.hit + 32 + go, y2 + 11, "+", "pp-b")) + (before || go > 158 ? "" : arrow(PAIR.hit + 46 + go, y2, PAIR.hit + 74 + go, y2, "pp-line", 8)) + bar(190, 4) + text(196, 229, `= ${mc2("4")}`);
  },
};

/** A proton in aluminium: energies in MeV, lengths in cm. I = 10 eV times Z, as in the record. */
export const PROTON = { start: 100, stop: 2, rest: 938.272, Z: 13, M: 26.98, rho: 2.7, I: 130e-6 };
export const betaOf = (T: number): number => Math.sqrt(1 - 1 / (1 + T / PROTON.rest) ** 2);
export function stopping(T: number): number { const b2 = betaOf(T) ** 2, { Z, M, rho, I } = PROTON; return ((0.307075 * Z * rho) / (M * b2)) * (Math.log((2 * 0.511 * b2) / I) - Math.log(1 - b2) - b2); }
let stops: { x: number; t: number; T: number }[] | undefined; // worked out once, when the drawing is first shown
export const track = (): { x: number; t: number; T: number }[] => (stops ??= (() => { const out = [{ x: 0, t: 0, T: PROTON.start }], k = 400; for (let i = 0; i < k; i++) { const q = out[i]!, T = PROTON.start + ((PROTON.stop - PROTON.start) * (i + 1)) / k, m = (T + q.T) / 2, dx = (q.T - T) / stopping(m); out.push({ x: q.x + dx, t: q.t + dx / betaOf(m), T }); } return out; })());
const bragg: Picture = {
  entries: ["bethe-formula"], title: "A proton hits hardest just before it stops", w: 360, h: 238, still: 3.4, loop: 6,
  alt: "A proton moves into a block of aluminium and slows down. The graph below shows the energy it loses on each centimetre: low and nearly level at first, then rising to a sharp peak at the end of its path.",
  caption: "The proton enters a block of aluminium with 100 MeV and loses energy to the electrons it passes. The slower it is, the more it loses on each centimetre, so S shoots up near the end of the path. The motion is slowed down about ten billion times. The last twentieth of a millimetre is left out, because the formula fails when the proton is no longer much faster than the electrons in the atoms.",
  draw(t) {
    const q = track(), end = q[q.length - 1]!, x = 44, u = 280 / end.x, y = 202, v = 0.4, now = q.find((p) => p.t >= (Math.min(t, 4.8) / 4.8) * end.t) ?? end, pts = q.map((p): Pt => [x + u * p.x, y - v * stopping(p.T)]), i = q.indexOf(now);
    return box(x, 12, 300, 36) + line(8, 30, x + u * now.x, 30, "pp-b") + dot(x + u * now.x, 30, 6, "pp-b pp-full") + small(22, 21, "proton") + text(x + 50, 96, `energy left: ${now.T.toFixed(0)} MeV`, "start") + text(x + 50, 116, `speed: ${betaOf(now.T).toFixed(2)} ${sym("c")}`, "start")
      + axes(x, y, 306, 138, "", "") + path(pts, "pp-thin") + (i ? area([[x, y], ...pts.slice(0, i + 1), [pts[i]![0], y]], "pp-area") + path(pts.slice(0, i + 1), "pp-a") : "") + dot(...pts[i]!, 4, "pp-b pp-full")
      + [0, 1, 2, 3].map((k) => line(x + u * k, y, x + u * k, y + 4, "pp-line") + small(x + u * k, y + 18, String(k))).join("") + [100, 200, 300].map((k) => line(x - 4, y - v * k, x, y - v * k, "pp-line") + small(x - 6, y - v * k + 5, String(k), "end")).join("") + small(x + 8, 74, `${sym("S")} in MeV/cm`, "start") + small(x + u * 1.5, 234, "depth in cm");
  },
};

/** Radiation length in cm from the formula, for three metals. */
export const METALS = [{ name: "lead", Z: 82, A: 207.2, rho: 11.35 }, { name: "iron", Z: 26, A: 55.85, rho: 7.86 }, { name: "aluminium", Z: 13, A: 26.98, rho: 2.7 }];
export const radiationLength = (m: { Z: number; A: number; rho: number }): number => (716 * m.A) / (m.Z * (m.Z + 1) * Math.log(287 / Math.sqrt(m.Z))) / m.rho;
const braking: Picture = {
  entries: ["radiation-length-formula", "bremsstrahlung-energy-loss"], title: "The same loss in lead, iron and aluminium", w: 360, h: 226, still: 0,
  alt: "Three blocks of metal, each one radiation length long: lead 0.6 cm, iron 1.8 cm and aluminium 9 cm. A band that shows the energy of an electron narrows to 37 per cent on its way through each block.",
  caption: "The height of the band is the energy E of a very fast electron. Each block is one radiation length X_0 long, given here as a distance: the value in g/cm² divided by the density. In each block the electron keeps on average 37 % of its energy. Lead does this in a sixteenth of the length that aluminium needs, mainly because its nuclei carry a much larger charge. This holds while the energy is so high that radiation is the main loss.",
  draw() {
    const x = 32, u = 33, H = 15;
    return METALS.map((m, i) => {
      const X = radiationLength(m), W = u * X, y = 46 + i * 70, f = (d: number): number => H * Math.exp(-Math.min(Math.max(d, 0), W) / W), ds = range(-26, W + 18, 80);
      const edge = (s: number): Pt[] => ds.map((d) => [x + d, y - s * f(d)]);
      return box(x, y - 22, W, 44) + area([...edge(1), ...edge(-1).reverse()], "pp-area-b") + path(edge(1), "pp-b") + path(edge(-1), "pp-b") + text(i < 2 ? x + W + 28 : x, i < 2 ? y + 5 : y - 29, `${m.name}: ${sym("X", "0")} = ${X.toFixed(1)} cm`, "start");
    }).join("") + small(6, 17, sym("E", "0"), "start") + span(x + 6 * u, 40, x + 7 * u, 40, "1 cm");
  },
};

export const CHERENKOV = { n: 1.33, beta: [0.95, 0.6], c: 60, age: 1.12 }; // c in px/s, and the age of the oldest wave drawn
const cone: Picture = {
  entries: ["cherenkov-angle"], title: "Faster than the light it sends out", w: 360, h: 240, still: 1.66, loop: 2.8,
  alt: "Two charged particles move to the right in water and send out circular waves. The upper one outruns its waves, which touch along two slanted straight fronts behind it. The lower one is slower than its waves, and they never line up.",
  caption: "Light travels at c/n in water, about 0.75 c. The upper particle outruns its own waves: they add up along a slanted front, a cone in space, and the light leaves at right angles to it, at the angle θ_c to the path. The lower particle is slower than its waves, and no such light appears.",
  draw(t) {
    const { n: idx, c, age } = CHERENKOV;
    return CHERENKOV.beta.map((b, i) => {
      const cy = 60 + i * 120, x = 120 + b * c * t, v = b * c, w = c / idx, r = w * age, X = x - v * age, th = b * idx > 1 ? Math.acos(1 / (b * idx)) : 0;
      return rect(0, cy - 58, 360, 116, "pp-water") + line(8, cy, 352, cy, "pp-thin pp-dash") + range(0, 5, 5).map((j) => { const T = age / 6, q = (t % T) + j * T; return dot(x - v * q, cy, w * q, "pp-front"); }).join("") + (th ? [1, -1].map((s) => line(x, cy, X + r * Math.cos(th), cy - s * r * Math.sin(th), "pp-a pp-thick") + arrow(X, cy, X + r * Math.cos(th), cy - s * r * Math.sin(th), "pp-c")).join("") + arc(X, cy, 20, 0, th, "pp-line") + small(X + 35, cy - 6, sym("θ", "c")) : "")
        + dot(x, cy, 5, "pp-b pp-full") + arrow(x + 7, cy, x + 7 + 0.55 * v, cy, "pp-b", 8) + small(352, cy + 50, `speed ${b} ${sym("c")}`, "end");
    }).join("");
  },
};

// ---------- particles ----------
export const CROSSINGS = [180, 90, 30]; // angles between two momenta of the same size
export const madeOf = (deg: number): { p: number; E: number } => ({ p: 2 * Math.cos((deg * DEG) / 2), E: 2 * Math.sin((deg * DEG) / 2) }); // |p₁ + p₂|c and E_cm over the energy of one particle, when pc = E
const collide: Picture = {
  entries: ["invariant-mass-two-particles", "center-of-mass-energy"], title: "Head-on is best for making something new", w: 360, h: 238, still: 0,
  alt: "Three pairs of particles with equal energies meet at 180, 90 and 30 degrees. Below each, a right-angled triangle with the same long side, the total energy 2E. One short side is the momentum of the pair, and the other is the energy for new particles, which is longest for the head-on meeting.",
  caption: "Each particle brings the energy E, so large that its rest energy hardly counts. The slanted side is the total energy 2E, and the level side is the total momentum times c, which must stay. Only the upright side, the centre-of-mass energy E_cm (also written W), is there for making new particles. Head-on the momenta cancel, and everything can be used.",
  draw() {
    return CROSSINGS.map((d, i) => {
      const x = 8 + i * 120, m = x + 52, cy = 56, h = (d * DEG) / 2, L = 27, { p, E } = madeOf(d), k = 41, by = 206, bx = d === 180 ? x + 26 : m - (p * k) / 2, o = m - (d === 180 ? 0 : 14);
      const inA = (s: number): string => arrow(o - (L + 5) * Math.cos(h), cy + s * (L + 5) * Math.sin(h), o - 5 * Math.cos(h), cy + s * 5 * Math.sin(h), "pp-a");
      return (i ? line(x - 4, 10, x - 4, 228, "pp-thin") : "") + text(m, 14, `${d}°`) + inA(1) + inA(-1) + (p > 0.01 ? arrow(o + 5, cy, o + 5 + L * p, cy, "pp-b") + text(o + 8 + (L * p) / 2, cy + 22, "sum") : dot(m, cy, 3, "pp-b pp-full"))
        + (p > 0.01 ? area([[bx, by], [bx + p * k, by], [bx + p * k, by - E * k]], "pp-area") + line(bx, by, bx + p * k, by, "pp-b") + line(bx, by, bx + p * k, by - E * k, "pp-line") : "") + line(bx + p * k, by, bx + p * k, by - E * k, "pp-c pp-thick")
        + (i === 0 ? text(bx + 8, by - 38, `${sym("E", "cm")} = 2${sym("E")}`, "start") : text(m, by + 20, `${sym("E", "cm")} = ${E.toFixed(1)} ${sym("E")}`)) + (i ? text(bx + p * k * 0.4, by - E * k * 0.5 - 9, `2${sym("E")}`, "end") : "");
    }).join("") + small(60, 108, "sum: 0");
  },
};

/** Seven places along the way, a quarter of an oscillation apart, for two mixing angles in degrees. */
export const NEUTRINO = { step: 0.25, theta: [45, 15] };
export const turned = (theta: number, turns: number): number => Math.sin(2 * theta * DEG) ** 2 * Math.sin(Math.PI * turns) ** 2;
const sector = (x: number, y: number, r: number, share: number): string => (share < 0.004 ? "" : area([...(share > 0.996 ? [] : [[x, y] as Pt]), ...range(0, 2 * Math.PI * share, 40).map((a): Pt => [x + r * Math.sin(a), y - r * Math.cos(a)])], "pp-b pp-full"));
const neutrino: Picture = {
  entries: ["neutrino-oscillation-two-flavours"], title: "Two waves that get out of step", w: 360, h: 236, still: 0,
  alt: "Seven places along the path of a neutrino. In the top row two clock hands start together, point opposite ways after half an oscillation and meet again after a whole one. In the rows below, circles fill and empty: completely for a mixing angle of 45 degrees, and only to a quarter for 15 degrees.",
  caption: "A neutrino is a mix of two waves with slightly different masses, and the hands show how far these are out of step. The filled part of a circle is the chance P of finding the other kind: greatest when the hands point opposite ways, and 100 % only for a mixing angle θ of 45°. For Δm² = 0.0025 eV² and E = 1 GeV, chosen as an example, one round takes about 990 km in empty space.",
  draw() {
    const X = (i: number): number => 80 + i * 43, r = 17;
    return range(0, 6, 6).map((i) => {
      const q = i * NEUTRINO.step, a = 2 * Math.PI * q, x = X(i);
      return dot(x, 44, r, "pp-thin") + line(x, 44, x, 44 - r + 2, "pp-a pp-thick") + line(x, 44, x + (r - 2) * Math.sin(a), 44 - (r - 2) * Math.cos(a), "pp-c") + NEUTRINO.theta.map((th, j) => sector(x, 98 + j * 50, r, turned(th, q)) + dot(x, 98 + j * 50, r, "pp-line")).join("") + line(x, 184, x, 190, "pp-line") + small(x, 206, ["0", "¼", "½", "¾", "1", "1¼", "1½"][i]!);
    }).join("") + arrow(60, 184, 354, 184, "pp-line", 8) + text(6, 49, "phase", "start") + NEUTRINO.theta.map((th, j) => text(6, 103 + j * 50, `${sym("θ")} = ${th}°`, "start")).join("") + small(204, 229, `distance ${sym("L")}, in whole oscillations`);
  },
};

// ---------- neutrons ----------
/** How far ten neutrons get, in mean free paths: the average is 1. */
export const FLIGHTS = (() => { const q = range(0, 9, 9).map((i) => -Math.log(1 - (i + 0.5) / 10)), m = q.reduce((a, b) => a + b, 0) / 10; return shuffled(q.map((x) => x / m), 4); })();
const flights: Picture = {
  entries: ["neutron-mean-free-path", "macroscopic-cross-section"], title: "Twice as many nuclei, half as far", w: 360, h: 236, still: 5, loop: 5,
  alt: "Neutrons enter two blocks from the left and stop at different depths. The lower block holds twice as many nuclei, and the average path in it is half as long. A bracket marks the average in each block.",
  caption: "Each line is the path of a neutron until a nucleus takes it in, and the bracket shows the average, the mean free path λ. The lower block has twice as many of the same nuclei in each cubic centimetre, so Σ = Nσ is twice as large and λ half as long. The nuclei only absorb here, and are drawn far too large.",
  draw(t) {
    const x = 40, lam = 97;
    return [1, 2].map((k, j) => {
      const top = 8 + j * 114, H = 82, d = Math.max(0, t * 90 - 30);
      return rect(x, top, 312, H, "pp-water") + box(x, top, 312, H, "pp-frame") + range(0, 45 * k - 1, 45 * k - 1).map((i) => dot(x + 6 + 300 * ((i * 0.754878 + 0.3) % 1), top + 5 + 72 * ((i * 0.56984 + 0.5) % 1), 1.8, "pp-thin")).join("")
        + FLIGHTS.map((f, i) => { const y = top + 6 + i * 7.8, L = (f * lam) / k, at = Math.min(d, L); return line(Math.max(6, x - 34 + Math.min(34, t * 90)) - 30, y, x + at, y, "pp-ring") + (t * 90 > 30 ? dot(x + at, y, 3, d >= L ? "pp-b pp-full" : "pp-a pp-full") : ""); }).join("")
        + span(x, top + H + 11, x + lam / k, top + H + 11, "") + text(x + lam / k + 10, top + H + 17, `${sym("λ")} = 1/${sym("Σ")}${k > 1 ? `, with 2${sym("N")} nuclei per cm³` : `, with ${sym("N")} nuclei per cm³`}`, "start");
    }).join("");
  },
};

export const TARGETS = [{ name: "hydrogen", A: 1, r: 6 }, { name: "carbon", A: 12, r: 13 }, { name: "uranium", A: 238, r: 24 }];
export const kept = (A: number): number => ((A - 1) / (A + 1)) ** 2;
export const rebound = (A: number): { neutron: number; nucleus: number } => ({ neutron: -(A - 1) / (A + 1), nucleus: 2 / (A + 1) }); // speeds over the first one
const headOn: Picture = {
  entries: ["least-energy-fraction", "neutron-energy-elastic-scattering"], title: "Light nuclei slow a neutron best", w: 360, h: 214, still: 2, loop: 2.2,
  alt: "A neutron hits three nuclei at rest head-on. At hydrogen it stops, and the hydrogen nucleus flies off. From carbon it bounces back a little slower. From uranium it bounces back almost as fast as it came. Bars show the energy it keeps: 0, 72 and 98 per cent.",
  caption: "A neutron bounces head-on (θ_C = 180°) off three nuclei at rest. The arrows are velocities, and the bars show the share α of its energy that the neutron keeps: nothing after a nucleus of its own mass, nearly all after a heavy one. After a glancing collision it keeps more than α. The sizes are not to scale.",
  draw(t) {
    const v = 78, hit = 1.3, x0 = 142;
    return TARGETS.map(({ name, A, r }, i) => {
      const y = 36 + i * 70, after = t > hit, q = rebound(A), dt = t - hit, xn = after ? x0 + q.neutron * v * dt : x0 + v * dt, xN = x0 + r + 5 + (after ? q.nucleus * v * dt : 0), vn = after ? q.neutron : 1, vN = after ? q.nucleus : 0, ar = (x: number, w: number, R: number, cls: string): string => Math.abs(w) < 0.1 ? "" : arrow(x + Math.sign(w) * (R + 2), y, x + Math.sign(w) * (R + 2) + 30 * w, y, cls, Math.min(8, 30 * Math.abs(w)));
      return (i ? line(8, y - 35, 352, y - 35, "pp-thin") : "") + ar(xn, vn, 5, "pp-a") + dot(xn, y, 5, "pp-a pp-full") + dot(xN, y, r, "pp-block") + ar(xN, vN, r, "pp-b") + text(10, y - 17, `${name}, ${sym("A")} = ${A}`, "start")
        + box(276, y - 6, 74, 14, "pp-frame") + rect(276, y - 6, 74 * (after ? kept(A) : 1), 14, "pp-area") + text(313, y - 13, after ? `keeps ${Math.round(100 * kept(A))} %` : "energy") ;
    }).join("");
  },
};

export const decrement = (A: number): number => { const a = kept(A); return A === 1 ? 1 : 1 + (a / (1 - a)) * Math.log(a); };
export const SLOWING = { high: 2e6, low: 0.025, rows: [{ name: "hydrogen", A: 1 }, { name: "deuterium", A: 2 }, { name: "carbon", A: 12 }] };
export const hits = (A: number): number => Math.log(SLOWING.high / SLOWING.low) / decrement(A);
const slowing: Picture = {
  entries: ["logarithmic-energy-decrement", "collisions-to-slow-neutron"], title: "Eighteen hits, or more than a hundred", w: 360, h: 226, still: 7, loop: 7,
  alt: "Three rows of marks on an energy scale from 2 million electronvolts down to 0.025. With hydrogen 18 even steps cross the whole scale, with deuterium 25 and with carbon 115. After 18 collisions the neutron in hydrogen has arrived, while the one in carbon has covered less than a sixth.",
  caption: "The marks are the collisions that together slow a neutron down, here from 2 MeV at the left end of the scale to 0.025 eV at the right end. The scale goes in powers of ten, and on it the average step ξ always has the same length, although real steps vary. All three neutrons collide equally often here. The nuclei start at rest, scatter evenly in all directions as seen from the centre of mass, and absorb no neutrons.",
  draw(t) {
    const x = 20, W = 318, ln = Math.log(SLOWING.high / SLOWING.low), X = (E: number): number => x + (W * Math.log(SLOWING.high / E)) / ln, k = Math.floor(Math.min(6, t) * 3.04);
    return SLOWING.rows.map(({ name, A }, i) => {
      const y = 44 + i * 54, st = (W * decrement(A)) / ln, N = hits(A), m = Math.min(k, Math.floor(N + 0.01));
      return line(x, y, x + W, y, "pp-thin") + range(1, Math.floor(N), Math.floor(N) - 1).map((j) => line(x + st * j, y - 6, x + st * j, y + 6, j <= m ? "pp-a" : "pp-thin")).join("") + line(x, y, x + st * m, y, "pp-a") + dot(x + st * m, y, 5.5, "pp-b pp-full") + text(x, y - 17, `${name}: ${sym("ξ")} = ${decrement(A).toFixed(2)}`, "start") + text(x + W, y - 17, `${N.toFixed(0)} collisions`, "end");
    }).join("") + line(x, 186, x + W, 186, "pp-line") + [[1e6, "1 MeV"], [1e3, "1 keV"], [1, "1 eV"]].map(([E, s]) => line(X(E as number), 181, X(E as number), 191, "pp-line") + small(X(E as number), 206, s as string)).join("") + small(180, 223, `energy of the neutron, after ${k} collisions each`);
  },
};

// ---------- reactors ----------
export const CYCLE = { epsilon: 1.03, P_FNL: 0.9, p: 0.8, P_TNL: 0.9, f: 0.75, eta: 2 };
const cycle: Picture = {
  entries: ["six-factor-formula", "four-factor-formula", "neutron-reproduction-factor"], title: "One round in the life of 1000 neutrons", w: 360, h: 240, still: 0,
  alt: "Seven bars, one below the other, show how many neutrons are there at each step: 1000, 1030, 927, 742, 667, 501 and again about 1000. Dashed ends show what is lost by leaking, by capture on the way and outside the fuel. The last step doubles the number.",
  caption: "Each bar shows how many neutrons there are after one more factor, and its dashed end those that were lost. Here practically as many come out as went in: k_eff is 1, and the reactor is critical. If none leaked out, the same material would give k_inf = 1.24. The six values are chosen as an example.",
  draw() {
    const x = 10, u = 0.158, H = 20, rows: [number | null, string][] = [[null, "from slow fission"], [CYCLE.epsilon, `${sym("ε")}: fast fission`], [CYCLE.P_FNL, `${sym("P", "FNL")}: fast ones stay`], [CYCLE.p, `${sym("p")}: not captured`], [CYCLE.P_TNL, `${sym("P", "TNL")}: slow ones stay`], [CYCLE.f, `${sym("f")}: taken by the fuel`], [CYCLE.eta, `${sym("η")}: new neutrons`]];
    let N = 1000;
    return rows.map(([q, s], i) => { const y = 8 + i * 33, old = N; N *= q ?? 1; return rect(x, y, u * N, H, "pp-area") + box(x, y, u * N, H, "pp-frame") + (N < old ? box(x + u * N, y, u * (old - N), H, "pp-dashed") : "") + text(x + 6, y + 15, String(Math.round(N)), "start") + (q ? small(x + 172, y + 15, `× ${q.toFixed(2).replace(/\.?0+$/, "")}`, "start") + small(x + 218, y + 15, s, "start") : small(x + 172, y + 15, s, "start")) + (i ? arrow(x + 60, y - 12, x + 60, y - 1, "pp-line", 6) : ""); }).join("");
  },
};

export const SLABS = [1, 4]; // half the thickness, in diffusion lengths
export const slabFlux = (x: number, a: number): number => 1 - Math.cosh(x) / Math.cosh(a); // φ over SL²/D
export const leaking = (a: number): number => Math.tanh(a) / a; // share of the neutrons that leave through the faces
const slabs: Picture = {
  entries: ["neutron-diffusion-equation", "neutron-diffusion-length"], title: "Edges are felt only a few L deep", w: 360, h: 236, still: 0,
  alt: "Two slabs, one two diffusion lengths thick and one eight. In the thin one the flux is a low arch. In the thick one it is level in the middle and falls to zero near the faces. In the thin slab 76 per cent of the neutrons leak out, and in the thick one 25 per cent.",
  caption: "Both slabs set neutrons free evenly, at the same rate S in each cubic centimetre. In the middle of the thick one they are absorbed as fast as they appear, and the flux φ is nearly SL²/D. Within a few diffusion lengths L of a face many escape, and φ bends down. The flux is taken as zero at the faces, and there is no fission.",
  draw() {
    const u = 26, y = 156, H = 112, cs = [54, 230];
    return SLABS.map((a, i) => {
      const c = cs[i]!, xs = range(-a, a, 80), W = 2 * a * u, q = leaking(a), pts = xs.map((x): Pt => [c + u * x, y - H * slabFlux(x, a)]);
      return rect(c - W / 2, 24, W, y - 24, "pp-water") + line(c - W / 2, 24, c - W / 2, y, "pp-line") + line(c + W / 2, 24, c + W / 2, y, "pp-line") + area(pts, "pp-area") + path(pts, "pp-a") + text(c, y - H * slabFlux(0, a) + (i ? 22 : -8), sym("φ")) + [1, -1].map((d) => arrow(c + (d * W) / 2, 128, c + d * (W / 2 + 22 * a * q), 128, "pp-b", 8)).join("")
        + small(c, y + 60, `${Math.round(100 * q)} % leak out`) + small(c, y + 77, `${Math.round(100 * (1 - q))} % absorbed`);
    }).join("") + line(8, y - H, 352, y - H, "pp-c pp-dash") + text(105, y - H - 8, `${sym("S")}${sym("L")}²/${sym("D")}`) + line(8, y, 352, y, "pp-line") + cs.map((c) => span(c, y + 12, c + u, y + 12, "") + text(c + u + 9, y + 18, sym("L"), "start")).join("") + small(180, y + 40, `both materials: the same ${sym("S")}, ${sym("D")} and ${sym("L")}`);
  },
};

/** Slabs of one material that makes 1.2 neutrons for each one absorbed. a = half the thickness in diffusion lengths. */
export const MAKES = 1.2;
export const HALF = [2, Math.PI / 2 / Math.sqrt(MAKES - 1), 7];
export const leak = (a: number): number => (Math.PI / 2 / a) ** 2; // D B_g² over Σ_a
export const multiplies = (a: number): number => MAKES / (1 + leak(a));
const critical: Picture = {
  entries: ["multiplication-factor-leakage", "slab-reactor-buckling", "material-buckling"], title: "Too small, just right, too large", w: 360, h: 240, still: 0,
  alt: "Three slab reactors of the same material and growing thickness, each with a flux shaped like half a wave. Two bars under each compare the neutrons made with those absorbed and leaked. In the thinnest slab more are lost than made, in the middle one the bars are equal, and in the thickest more are made.",
  caption: "The same material, which makes 1.2 neutrons for each one absorbed, fills all three slabs. The flux is half a wave across the full thickness 2a, and in a thin slab, where this wave is strongly curved, many neutrons leak out. The middle slab is critical: its B_g equals the B_m of the material. The slabs are bare and very wide, and all neutrons are treated as having one speed.",
  draw() {
    const u = 10.6, y = 88, H = 56, k = 44, by = 196, cs = [44, 146, 276];
    return HALF.map((a, i) => {
      const c = cs[i]!, W = 2 * a * u, pts = range(-1, 1, 60).map((z): Pt => [c + (z * W) / 2, y - H * Math.cos((z * Math.PI) / 2)]), l = leak(a), K = multiplies(a), q = i === 2 ? c - 34 : c;
      return box(c - W / 2, 24, W, y - 24) + area(pts, "pp-area") + path(pts, "pp-a") + span(c - W / 2, y + 9, c + W / 2, y + 9, "") + text(c, y + 28, `2${sym("a")}`) + text(c, 17, `${sym("k")} = ${K.toFixed(2)}`)
        + rect(q - 30, by - k * MAKES, 26, k * MAKES, "pp-area") + box(q - 30, by - k * MAKES, 26, k * MAKES, "pp-frame") + box(q + 4, by - k, 26, k, "pp-block") + rect(q + 4, by - k * (1 + l), 26, k * l, "pp-area-b") + box(q + 4, by - k * (1 + l), 26, k * l, "pp-frame") + small(q - 18, by + 16, "made") + small(q + 18, by + 16, "lost");
    }).join("") + line(8, by, 352, by, "pp-line") + small(278, by - k + 3, "leaked", "start") + small(278, by - 16, "absorbed", "start") + small(180, 234, "neutrons, in the same time");
  },
};

export const bessel0 = (x: number): number => { let s = 1, q = 1; for (let i = 1; i < 14; i++) { q *= -(x * x) / 4 / (i * i); s += q; } return s; };
/** Heights of three critical cylinders of one material, with B = 1, and the radius that each needs. The middle one has the least volume. */
export const HEIGHTS = [3.6, Math.sqrt(3) * Math.PI, 9];
export const radiusFor = (H: number): number => 2.405 / Math.sqrt(1 - (Math.PI / H) ** 2);
const cylinders: Picture = {
  entries: ["cylinder-reactor-buckling"], title: "Three shapes, all critical", w: 360, h: 204, still: 0,
  alt: "Three upright cylinders cut through the axis: a wide low one, one about as high as it is wide, and a tall narrow one. Inside each, nested curves show where the flux is three quarters, a half and a quarter of its greatest value. The middle one has the smallest volume.",
  caption: "The cylinders are cut through the axis and drawn to one scale. They are of the same material and have the same B, the value that this material needs, so each is critical, and the one in the middle needs the least material. The curves join places with ¾, ½ and ¼ of the greatest flux, which falls to zero at the surface. The reactors are bare and the same everywhere inside.",
  draw() {
    const u = 12.4, cy = 70, cs = [90, 219, 318], v0 = radiusFor(HEIGHTS[1]!) ** 2 * HEIGHTS[1]!;
    return HEIGHTS.map((H, i) => {
      const c = cs[i]!, R = radiusFor(H), W = R * u, h = (H * u) / 2, ring = (f: number): Pt[] => { let m = 1; while (bessel0(2.405 * m) < f) m -= 0.001; const q = range(-Math.PI / 2, Math.PI / 2, 40).map((a): Pt => { const r = m * Math.sin(a); return [c + W * r, (h * 2 * Math.acos(Math.min(1, f / bessel0(2.405 * r)))) / Math.PI]; }); return [...q.map(([x, y]): Pt => [x, cy - y]), ...[...q].reverse().map(([x, y]): Pt => [x, cy + y])]; };
      return box(c - W, cy - h, 2 * W, 2 * h, "pp-frame") + [0.25, 0.5, 0.75].map((f) => { const q = ring(f); return area(q, "pp-area") + path([...q, q[0]!], "pp-ring"); }).join("") + line(c, cy - h - 6, c, cy + h + 6, "pp-thin pp-dash")
        + span(c, cy + h + 14, c + W, cy + h + 14, "") + text(c - 5, cy + h + 20, sym("R"), "end") + text(c, 174, `volume ${i === 1 ? "1" : ((R * R * H) / v0).toFixed(2)}`) + line(c - W - 8, cy - h, c - W - 8, cy + h, "pp-line") + line(c - W - 12, cy - h, c - W - 4, cy - h, "pp-line") + line(c - W - 12, cy + h, c - W - 4, cy + h, "pp-line") + text(c - W - 13, cy + 5, sym("H"), "end");
    }).join("") + small(180, 195, "volume compared with the smallest");
  },
};

/** Xenon-135 at three fluxes, in units of λ/σ, the flux at which half of it is lost each way. */
export const XENON = { x: [0.25, 1, 4], lambda: Math.LN2 / (9.17 * 3600), sigma: 2.65e-18 };
export const xenon = (x: number): number => x / (1 + x); // amount, over the most there can be
const poison: Picture = {
  entries: ["equilibrium-xenon"], title: "Sixteen times the flux, only four times the xenon", w: 360, h: 236, still: 0,
  alt: "Three tanks show the amount of xenon at fluxes of 2, 8 and 32 million million neutrons per square centimetre and second. They are filled to 20, 50 and 80 per cent of a dashed line. Bars below show that at low flux most xenon decays, and at high flux most is destroyed by neutrons.",
  caption: "The level is the amount of xenon-135 after the flux φ has been steady for a few days. A higher flux makes more xenon but also destroys more, because xenon absorbs neutrons, so the amount creeps up to a limit, the dashed line. The bars show how the xenon is lost: at low flux mostly by decay, at high flux mostly by absorbing a neutron.",
  sources: [{ ref: "pritychenko-thermal", where: "Table IV, xenon-135: a cross-section of 2.65 ± 0.11 million barns for thermal neutrons" }],
  draw() {
    const y = 128, H = 92, flux = XENON.lambda / XENON.sigma;
    return XENON.x.map((x, i) => {
      const c = 64 + i * 116, h = H * xenon(x), W = 78, d = 1 / (1 + x);
      return rect(c - W / 2, y - h, W, h, "pp-water") + range(0, Math.round(50 * xenon(x)) - 1, Math.round(50 * xenon(x)) - 1).map((j) => dot(c - W / 2 + 6 + ((j * 0.618034) % 1) * (W - 12), y - 5 - ((j + 0.2) / (50 * xenon(x))) * (h - 9), 2.3, "pp-a pp-full")).join("") + line(c - W / 2, y - h, c + W / 2, y - h, "pp-a") + path([[c - W / 2, y - H - 10], [c - W / 2, y], [c + W / 2, y], [c + W / 2, y - H - 10]], "pp-line") + line(c - W / 2 - 6, y - H, c + W / 2 + 6, y - H, "pp-b pp-dash")
        + text(c, 17, `${Math.round(100 * xenon(x))} %`) + rect(c - 44, 160, 88 * d, 16, "pp-area") + rect(c - 44 + 88 * d, 160, 88 * (1 - d), 16, "pp-area-b") + box(c - 44, 160, 88, 16, "pp-frame") + line(c - 44 + 88 * d, 160, c - 44 + 88 * d, 176, "pp-line") + text(c, 148, `${sym("φ")} = ${((x * flux) / 1e12).toFixed(0)}`);
    }).join("") + small(20, 193, "decays", "start") + small(340, 193, "absorbs a neutron", "end") + small(180, 214, "how the xenon is lost") + small(180, 231, `${sym("φ")} in 10¹² neutrons per cm² and second`);
  },
};

// Added 26 December 2026.
const parts = (x: number, y: number, kinds: string, r = 7): string => { const at: Record<number, Pt[]> = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0.6], [1, 0.6], [0, -1.1]], 4: [[-1, -1], [1, 1], [1, -1], [-1, 1]] }; return at[kinds.length]!.map(([a, b], i) => dot(x + a * r, y + b * r, r, kinds[i] === "p" ? "pp-b pp-full" : "pp-block")).join(""); };
/** Binding energies in MeV of hydrogen-2, hydrogen-3 and helium-4, from the masses in modern.ts (OpenStax UP3 10.2 and 10.6). */
export const BOUND = (() => { const p = 1.0072765, nn = 1.008665, e = 0.000549, u = 931.494; return { i: (p + nn - 2.014102 + e) * u, I: (p + 2 * nn - 3.016049 + e) * u, F: (2 * p + 2 * nn - 4.002603 + 2 * e) * u }; })();
export const released = BOUND.F - BOUND.i - BOUND.I;
const deeper: Picture = {
  entries: ["q-value-binding-energies"], title: "The drop to a more tightly bound nucleus", w: 360, h: 238, still: 0,
  alt: "An energy scale that runs down from zero, where all protons and neutrons are apart. Hydrogen-2 and hydrogen-3 together lie 10.7 MeV below. Helium-4 and a single neutron lie 28.3 MeV below. The drop between the two levels, 17.6 MeV, is set free.",
  caption: "The binding energy of a nucleus is how far it lies below its separate protons (brown) and neutrons (pale). The same five particles lie lower as helium-4 and a neutron than as hydrogen-2 and hydrogen-3. The drop is the energy Q set free: the binding energy afterwards less the binding energy before. A single proton or neutron has none, so B_f = 0. Here two particles go in and two come out.",
  draw() {
    const y = 80, k = 4.9, a = y + k * BOUND.i, b = a + k * BOUND.I, c = y + k * BOUND.F, B = (s: string, v: number): string => `${sym("B", s)} = ${v.toFixed(1)} MeV`;
    return text(84, 14, "before") + text(274, 14, "after") + parts(42, 38, "pn") + parts(122, 40, "pnn") + parts(240, 38, "ppnn") + parts(316, 38, "n") + small(42, 69, "hydrogen-2") + small(122, 69, "hydrogen-3") + small(240, 69, "helium-4") + small(316, 69, "neutron")
      + line(8, y, 352, y, "pp-line pp-dash") + small(180, y + 17, "0: all apart") + arrow(122, y, 122, a, "pp-a", 7) + arrow(122, a, 122, b, "pp-a") + line(110, a, 134, a, "pp-line") + line(100, b, 206, b, "pp-line") + text(106, a + 8, B("i", BOUND.i), "end") + text(106, a + 31, B("I", BOUND.I), "end")
      + arrow(240, y, 240, c, "pp-a") + line(174, c, 262, c, "pp-line") + text(250, (y + c) / 2 + 26, B("F", BOUND.F), "start") + text(316, y + 20, `${sym("B", "f")} = 0`) + arrow(190, b, 190, c, "pp-b pp-thick", 11) + text(180, (b + c) / 2 + 2, `${sym("Q")} = ${released.toFixed(1)} MeV`, "end") + text(180, (b + c) / 2 + 20, "set free", "end");
  },
};

export const STARTS = [{ a: 1, X: 7, b: 1, Y: 7, names: ["proton", "lithium-7", "neutron", "beryllium-7"] }, { a: 4, X: 14, b: 1, Y: 17, names: ["alpha particle", "nitrogen-14", "proton", "oxygen-17"] }]; // masses rounded to whole units
export const needed = (r: { a: number; b: number; Y: number }): number => (r.Y + r.b) / (r.Y + r.b - r.a); // E_thresh over −Q
const threshold: Picture = {
  entries: ["reaction-threshold-energy"], title: "Why the missing energy alone is not enough", w: 360, h: 236, still: 0,
  alt: "Two reactions, one above the other. In each a small particle flies at a nucleus at rest, and afterwards the two products move on together, slowly. Bars show the energy needed: the missing energy, and a part that stays as motion, 14 per cent more for a proton on lithium-7 and 29 per cent more for an alpha particle on nitrogen-14.",
  caption: "These reactions need the energy −Q (shaded). The incoming particle must bring more, because the products carry on its momentum and so keep some energy of motion (white). The heavier the incoming particle beside its target, the larger this extra part. The arrows show velocity, with the target at rest and speeds far below that of light. Each bar is drawn in units of its own −Q, with masses rounded to whole numbers.",
  draw() {
    const R = (A: number): number => 6.2 * Math.cbrt(A), q = 80, x = 252;
    return small(66, 14, "before") + small(186, 14, "just enough") + small(302, 14, "energy to bring") + STARTS.map((r, i) => {
      const y = 62 + i * 112, v = 58, w = (v * r.a) / (r.a + r.X), ra = R(r.a), k = needed(r), px = 178;
      return dot(18, y, ra, "pp-b pp-nut") + arrow(18 + ra, y, 18 + ra + v, y, "pp-a", 9) + dot(112, y, R(r.X), "pp-block") + text(18, y - ra - 8, sym("m", "a")) + small(4, y + 34, r.names[0]!, "start") + small(4, y + 52, `on ${r.names[1]}`, "start")
        + dot(px, y, R(r.Y), "pp-block") + dot(px, y - R(r.Y) - R(r.b), R(r.b), "pp-b pp-nut") + arrow(px + R(r.Y), y, px + R(r.Y) + w, y, "pp-a", Math.min(9, w * 0.7)) + text(px - R(r.Y) - 4, y + 5, sym("m", "Y"), "end") + text(px + 10, y - R(r.Y) - 4, sym("m", "b"), "start") + small(134, y + 34, r.names[3]!, "start") + small(134, y + 52, `and ${r.names[2]}`, "start")
        + rect(x, y - 13, q, 26, "pp-area-b") + box(x, y - 13, q * k, 26, "pp-frame") + line(x + q, y - 13, x + q, y + 13, "pp-line") + text(x + q / 2, y + 5, `−${sym("Q")}`) + text(x, y + 34, `${sym("E", "thresh")} =`, "start") + text(x, y + 52, `${k.toFixed(2)} × (−${sym("Q")})`, "start") + (i ? "" : line(8, 124, 352, 124, "pp-thin"));
    }).join("");
  },
};

export const YUKAWA = { R: 1.4 }; // fm, for the pion: records/further-sources-gaps.ts
export const kept0 = (r: number): number => Math.exp(-r / YUKAWA.R); // share of the energy that the exponential leaves
const yukawa: Picture = {
  entries: ["yukawa-potential"], title: "How the exponential ends the force", w: 360, h: 230, still: 0,
  alt: "A graph of potential energy against distance, below a zero line. A dashed curve climbs slowly towards zero. A solid curve climbs much faster and is almost at zero by three times the range R. Dotted lines at R, 2R and 3R are marked 37, 14 and 5 per cent.",
  caption: "Without the exponential (dashed) the energy would fade slowly with distance, as it does between electric charges. The exponential cuts it by a further factor of about 2.7 for every R; the percentages say how much of the dashed curve is left. So the force hardly reaches beyond a few R: with R = 1.4 fm when a single pion is exchanged. A heavier exchanged particle gives a shorter range. In the shaded part, below about 1 fm, the formula does not hold.",
  draw() {
    const x0 = 34, y0 = 34, u = 51, c = 142, X = (r: number): number => x0 + u * r, bare = (r: number): number => c / r, D = 168, a = (f: (r: number) => number, p: number, q: number, cls: string): string => path(range(p, q, 90).map((r) => [X(r), y0 + f(r)] as Pt), cls), solid = (r: number): number => bare(r) * kept0(r);
    return rect(x0, y0, u, D, "pp-block") + a(bare, c / D, 6, "pp-b pp-dash") + a(solid, 0.63, 1, "pp-a pp-faint") + a(solid, 1, 6, "pp-a pp-thick") + arrow(x0, y0 + D, x0, 8, "pp-thin", 7) + arrow(x0, y0, 354, y0, "pp-thin", 7) + text(x0 - 10, 18, sym("V")) + text(x0 - 6, y0 + 5, "0", "end") + text(350, y0 - 10, sym("r"))
      + [1, 2, 3].map((k) => line(X(k * YUKAWA.R), y0 - 5, X(k * YUKAWA.R), y0 + 134, "pp-kept") + text(X(k * YUKAWA.R), y0 - 12, `${k > 1 ? k : ""}${sym("R")}`) + text(X(k * YUKAWA.R), y0 + 151, `${Math.round(100 * kept0(k * YUKAWA.R))} %`)).join("") + text(X(4.35), y0 + 58, "without the", "start") + text(X(4.35), y0 + 75, "exponential", "start") + small(X(1) / 2 + x0 / 2, y0 + D + 18, "&lt; 1 fm") + text(X(2.8), y0 + D + 18, "of the dashed curve is left");
  },
};

export const FLUX = { side: 5, free: 4, tracks: [6, 12], total: [24, 48], seed: [27993, 311509390] }; // lengths in units of a fifth of the side
type Track = { a: Pt; b: Pt; L: number };
/** Straight tracks across a square in directions that look random. The seeds were picked so that the lengths add up to the total wanted. */
export const crossing = (count: number, seed: number): Track[] => {
  const s = FLUX.side, edge = (q: number): Pt => { const k = Math.floor(q), f = s * (q - k); return k === 0 ? [f, 0] : k === 1 ? [s, f] : k === 2 ? [s - f, s] : [0, s - f]; };
  return range(0, count - 1, count - 1).map((i) => { const p = 4 * noise(seed + 2 * i), q = (Math.floor(p) + 1 + 3 * noise(seed + 2 * i + 1)) % 4, a = edge(p), b = edge(q); return { a, b, L: Math.hypot(a[0] - b[0], a[1] - b[1]) }; });
};
/** Places of the reactions: one in each piece of path of the mean length, at an irregular spot in it. */
export const reacted = (tracks: Track[]): Pt[] => { const sum = tracks.reduce((x, t) => x + t.L, 0), k = Math.round(sum / FLUX.free); return range(0, k - 1, k - 1).map((j) => { let d = ((j + 0.15 + 0.7 * noise(j + 5)) * sum) / k, i = 0; while (d > tracks[i]!.L) d -= tracks[i++]!.L; const { a, b, L } = tracks[i]!; return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L]; }); };
const twiceFlux: Picture = {
  entries: ["neutron-reaction-rate"], title: "More path, more reactions", w: 360, h: 226, still: 0,
  alt: "Two squares crossed by straight tracks in all directions, with dots where a neutron reacted. The left one has 6 tracks and 6 dots. The right one has twice the length of track and 12 dots. A bar between them shows the average length of track for each dot.",
  caption: "Each square stands for the same cubic centimetre during one second, drawn flat. The flux φ is the length of path that all neutrons together cover in it, whatever their direction. A dot is a reaction; on average there is one for each length 1/Σ of path. Twice the flux gives twice the path and, on average, twice as many reactions. The neutrons have one speed, or Σ is an average over their speeds. The tracks are made up, and each is drawn straight on past its dots, although a neutron that reacts is taken up or turned aside.",
  draw() {
    const u = 27, sets = FLUX.tracks.map((k, i) => crossing(k, FLUX.seed[i]!));
    return sets.map((s, i) => { const x = 14 + i * 197, y = 32, two = i ? "2" : ""; return rect(x, y, 135, 135, "pp-glass") + s.map(({ a, b }) => arrow(x + u * a[0], y + u * a[1], x + u * b[0], y + u * b[1], "pp-front", 7)).join("") + box(x, y, 135, 135, "pp-frame") + reacted(s).map(([a, b]) => dot(x + u * a, y + u * b, 4.6, "pp-b pp-full")).join("") + text(x + 67, 20, `flux ${two}${sym("φ")}`) + text(x + 67, 189, `${reacted(s).length} reactions`) + text(x + 67, 210, `rate ${two}${sym("R")}`); }).join("")
      + line(180, 46, 180, 46 + u * FLUX.free, "pp-line") + line(174, 46, 186, 46, "pp-line") + line(174, 46 + u * FLUX.free, 186, 46 + u * FLUX.free, "pp-line") + text(180, 106, `1/${sym("Σ")}`, "middle", "pp-on");
  },
};

export const GROWTH = { k: 1.05, bars: 40 };
export const generation = (g: number): number => GROWTH.k ** g; // n over n₀
export const periodIn = 1 / (GROWTH.k - 1); // T over l
const generations: Picture = {
  entries: ["reactor-period", "reactor-neutron-growth"], title: "Generation after generation", w: 360, h: 238, still: 0,
  alt: "A row of 40 bars, each 5 per cent taller than the one before, with a smooth rising curve along their tops. The curve reaches 2.7 times its starting height after 20 bars, a time marked T, and grows by the same factor again in the next 20.",
  caption: "Each bar is one generation of neutrons: it lasts the time l and is k times as large as the one before. The number grows about 2.7 times in every period T = l/(k − 1); the smooth curve is this steady growth. Here k = 1.05, so that the steps can be seen. With k = 1.001 and l = 0.0001 s the period is 0.1 s: about 22 000 times as many neutrons after one second. Real reactors are much slower, because a few neutrons come out late; they are left out here. All neutrons have one speed, and the flux keeps its shape.",
  draw() {
    const x0 = 44, y0 = 184, b = 7.4, h = 21, X = (g: number): number => x0 + b * g, e = y0 - h * Math.E;
    return range(0, GROWTH.bars - 1, GROWTH.bars - 1).map((g) => box(X(g), y0 - h * generation(g), b, h * generation(g), "pp-area") + box(X(g), y0 - h * generation(g), b, h * generation(g), "pp-front")).join("") + path(range(0, 40, 80).map((g): Pt => [X(g), y0 - h * Math.exp(g / periodIn)]), "pp-b") + axes(x0, y0, 310, 172, "", sym("n")) + text(350, y0 + 18, sym("t"))
      + line(x0, e, X(20), e, "pp-dashed") + line(X(20), e, X(20), y0 + 22, "pp-dashed") + text(x0 - 5, e + 5, `2.7${sym("n", "0")}`, "end") + text(x0 - 5, y0 - h + 5, sym("n", "0"), "end") + span(X(0), y0 + 20, X(20), y0 + 20, "") + span(X(20), y0 + 20, X(40), y0 + 20, "") + text(X(10), y0 + 42, `${sym("T")} = 20 ${sym("l")}`) + text(X(30), y0 + 42, sym("T"))
      + line(X(8), y0 - 38, X(8), y0 - 84, "pp-thin") + line(X(9), y0 - 38, X(9), y0 - 84, "pp-thin") + arrow(X(8) - 16, y0 - 78, X(8), y0 - 78, "pp-line", 6) + arrow(X(9) + 16, y0 - 78, X(9), y0 - 78, "pp-line", 6) + text(X(8.5), y0 - 90, sym("l")) + small(X(18), 40, `each bar ${sym("k")} times the last`);
  },
};

export const REACTORS: Picture[] = [drop, family, widths, polar, pair, bragg, braking, cone, collide, neutrino, flights, headOn, slowing, cycle, slabs, critical, cylinders, poison, deeper, threshold, yukawa, twiceFlux, generations];
