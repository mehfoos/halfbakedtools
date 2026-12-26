// Adjustable drawings of photons, matter waves, atoms, molecules, nuclei, particles and reactors.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { colour } from "./light.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** CODATA 2022, as in the records of the constants. */
export const Q = { h: 6.62607015e-34, hbar: 1.054571817e-34, c: 299792458, e: 1.602176634e-19, m_e: 9.1093837139e-31, a_0: 5.29177210544e-11, R_H: 10973731.568157, k_B: 1.380649e-23, epsilon_0: 8.8541878188e-12, u: 1.66053906892e-27 };
/** Energy that frees the electron of hydrogen from its lowest level, in eV (13.6). */
export const FREE = (Q.m_e * Q.e ** 4) / (32 * Math.PI ** 2 * Q.epsilon_0 ** 2 * Q.hbar ** 2) / Q.e;
const HC = (Q.h * Q.c * 1e9) / Q.e; // energy of a photon times its wavelength, in eV nm
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
/** A share in per cent that is never rounded up to the whole. */
const partly = (q: number): string => (q < 1 - 1e-9 && q >= 0.995 ? "more than 99%" : `${say(q * 100, "", 2)}%`);
/** Numbers between 0 and 1 that look random, but are the same every time. */
const noise = (i: number): number => { const v = Math.sin((i + 1) * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** A wave of length L that starts at (x, y) and runs in the direction a (anticlockwise from the right). */
const wave = (x: number, y: number, a: number, L: number, lam: number, amp: number, cls: string): string => path(range(0, L, Math.max(24, Math.round(Math.min(L * 1.5, (L / lam) * 24)))).map((u): P => { const q = amp * Math.sin((TAU * u) / lam); return [x + u * Math.cos(a) - q * Math.sin(a), y - u * Math.sin(a) - q * Math.cos(a)]; }), cls);
/** A length to compare with: a line with two ends and its value above. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + small(x + w / 2, y - 7, label);

// ---------- light that frees electrons ----------
/** Energy of one photon, and what is left of it for the fastest electrons, in eV (frequency in THz). */
export const quantum = (f: number): number => (Q.h * f * 1e12) / Q.e;
export const leftOver = ({ f, phi }: Values): number => (quantum(f) >= phi ? quantum(f) - phi : NaN);
const PE = { x: 98, y: 168, a: 60 * DEG, L: 64, every: 2, ex: 272, ey: 214, u: 24 };
const photoelectric: Live = {
  id: "photoelectric", entries: ["photoelectric-equation"], title: "Knock electrons out of a metal", w: 360, h: 240, unit: "eV", moves: true, keeps: true, still: 2.45,
  caption: "Left: light falls on a metal, one photon after another. Their waves are to scale with each other, all else is not, and it is far slower than real. Here every photon that brings enough energy frees an electron; in truth not all do. Right: the energies, on a fixed scale. A photon brings hf (navy). To leave the metal costs φ (brown), and K_max is what is left (green). Only the fastest electrons are drawn: those from deeper inside come out slower.",
  controls: [
    { s: "f", name: "frequency of the light", unit: "THz", min: 400, max: 1800, step: 10, start: 1000 },
    { s: "phi", name: "work function of the metal", unit: "eV", min: 2, max: 6.5, step: 0.01, start: 2.46, marks: [["Sodium", 2.46], ["Zinc", 4.31], ["Platinum", 6.35]] },
  ],
  finds: { "photoelectric-equation": leftOver },
  draw(v, t, kept) {
    const K = leftOver(v), lam = (Q.c / v.f / 1e3) * 0.05, dir: P = [Math.cos(PE.a), Math.sin(PE.a)];
    let s = "", out = "";
    // a photon arrives every two seconds, and the electron leaves at that moment
    for (let i = 0; i < 60; i++) {
      const dt = t - 1.2 - i * PE.every;
      if (dt < -1.4) break;
      const tip = dt * 95, back = tip - PE.L, a = Math.max(back, -190), b = Math.min(tip, 0);
      if (b - a > 2) s += path(range(a, b, 60).map((u): P => { const q = 7 * Math.sin((TAU * (u - tip)) / lam); return [PE.x + u * dir[0] + q * dir[1], PE.y + u * dir[1] - q * dir[0]]; }), "pp-a") + (tip < 0 ? arrow(PE.x + tip * dir[0], PE.y + tip * dir[1], PE.x + (tip + 10) * dir[0], PE.y + (tip + 10) * dir[1], "pp-a", 9) : "");
      if (dt >= 0 && K > 0) { const r = Math.sqrt(K) * 50 * dt, x = PE.x + 8 + r * 0.5, y = PE.y - r * 0.866, w = Math.sqrt(K) * 20; if (y > -10) out += arrow(x, y, x + w * 0.5 + 4, y - w * 0.866 - 7, "pp-c", 8) + dot(x, y, 5, "pp-c pp-full"); }
    }
    s = clip("scene", 0, 0, 212, 170, s + out) + box(8, PE.y, 196, 60) + text(106, PE.y + 35, "metal");
    if (!(K > 0)) s += small(204, 24, "no electrons", "end");
    // energies
    const { ex, ey, u } = PE, hf = quantum(v.f), y = (E: number): number => ey - E * u;
    s += line(ex - 26, ey, 352, ey, "pp-line") + [0, 2, 4, 6, 8].map((E) => line(ex - 30, y(E), ex - 24, y(E), "pp-line") + small(ex - 33, y(E) + 5, String(E), "end")).join("") + line(ex - 26, ey, ex - 26, y(8), "pp-line") + small(ex - 20, y(8) + 4, "eV", "start");
    s += box(ex - 6, y(hf), 22, hf * u, "pp-area") + box(ex - 6, y(hf), 22, hf * u, "pp-frame") + text(ex + 5, ey + 18, `${sym("h")}${sym("f")}`);
    s += box(ex + 28, y(v.phi), 22, v.phi * u, "pp-area-b") + box(ex + 28, y(v.phi), 22, v.phi * u, "pp-frame") + text(ex + 39, ey + 18, sym("φ")) + line(ex - 26, y(v.phi), 352, y(v.phi), "pp-b pp-dash");
    if (K * u > 1) s += line(ex + 39, y(hf), ex + 39, y(v.phi), "pp-c pp-thick") + line(ex + 16, y(hf), ex + 50, y(hf), "pp-thin") + text(ex + 48, Math.min(y(hf) + 14, y(v.phi) - 5), sym("K", "max"), "start", "pp-on");
    if (kept) s += line(ex - 10, y(quantum(kept.f)), ex + 20, y(quantum(kept.f)), "pp-line pp-kept") + line(ex + 24, y(kept.phi), ex + 54, y(kept.phi), "pp-line pp-kept");
    return s;
  },
  says(v) {
    const K = leftOver(v), hf = quantum(v.f);
    if (Number.isNaN(K)) return v.phi - hf < 0.01 ? "One photon brings only just too little to get out. So no electrons leave, however bright the light is." : `One photon brings ${say(hf, "eV")}, less than the ${say(v.phi, "eV")} that it takes to get out. So no electrons leave. Brighter light would only bring more photons that are too weak.`;
    if (K < 0.005) return "A photon brings only just enough to get out. The electrons leave with next to no speed.";
    return `Of what a photon brings, ${v.phi / hf >= 0.995 ? "nearly all" : `at least ${say((100 * v.phi) / hf, "", 2)}%`} stays in the metal. The fastest electrons leave at ${say(Math.sqrt((2 * K * Q.e) / Q.m_e) / 1000, "km/s", 2)}.`;
  },
  guesses: [
    { ask: "Blue light of 650 THz frees electrons from sodium. Does it free any from zinc?", from: { f: 650, phi: 2.46 }, to: { f: 650, phi: 4.31 }, tell: "No, not one. Each photon brings 2.69 eV, and zinc asks for 4.31 eV. Brighter light means more photons, but none of them has more energy." },
    { ask: "On sodium, double the frequency from 800 to 1600 THz. Does K_max double as well?", from: { f: 800, phi: 2.46 }, to: { f: 1600, phi: 2.46 }, tell: "It becomes almost five times as large: 4.16 eV instead of 0.85 eV. The energy of the photon doubles, but the price φ for getting out stays the same." },
  ],
};

// ---------- the photons in a flash ----------
const FLASH = 100; // eV in the flash that is drawn
export const photonsIn = (E: number, all = FLASH): number => all / E;
const flash = (l: Pick<Live, "id" | "entries" | "title" | "controls" | "finds" | "guesses" | "beyond">, nm: (v: Values) => number, name: (v: Values) => string): Live => ({
  ...l, w: 360, h: 232, unit: "eV", moves: false, keeps: true,
  caption: `Top: the wave of the light, on a fixed scale. Below: a flash of light with ${FLASH} eV of energy in all, always the same. Each disc is one photon, and its area shows its energy, so the discs together always cover the same area. A last part of a photon that would not fit is left out. Colours are approximate, and grey stands for light that we cannot see.`,
  draw(v, _t, kept) {
    const lam = nm(v), E = HC / lam, N = Math.floor(photonsIn(E) + 1e-9), seen = lam >= 400 && lam <= 700, k = 0.13;
    let s = wave(8, 34, 0, 344, lam * k, 15, "pp-a") + (kept ? wave(8, 34, 0, 344, nm(kept) * k, 15, "pp-thin pp-kept") : "") + ruler(286, 74, 500 * k, "500 nm") + text(8, 79, name(v), "start", "pp-on");
    const top = 92, H = 112, cols = Math.max(1, Math.round(Math.sqrt((N * 344) / H))), rows = Math.ceil(N / cols), r = 3.35 * Math.sqrt(E);
    s += box(8, top, 344, H, "pp-frame") + `<g color="${seen ? colour(lam) : "#8a8a8a"}">`;
    for (let i = 0; i < N; i++) { const x = 8 + ((i % cols) + 0.5) * (344 / cols), y = top + (Math.floor(i / cols) + 0.5) * (H / rows); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="pp-light" style="shape-rendering:auto"/>` + dot(x, y, r, "pp-line"); }
    return s + "</g>" + text(8, 224, `${N} photons`, "start") + small(352, 224, seen ? "visible light" : lam < 400 ? "ultraviolet" : "infrared", "end") + (kept ? small(118, 224, `(dotted wave: ${Math.floor(photonsIn(HC / nm(kept)) + 1e-9)})`, "start") : "");
  },
  says(v) {
    const lam = nm(v), kind = lam < 400 ? "This is ultraviolet, too short for our eyes." : lam > 700 ? "This is infrared, too long for our eyes." : "We can see this light.";
    return `${kind} A joule of it holds ${say(1 / (Q.e * (HC / lam)), "", 2)} photons, which is why light seems to flow without steps.`;
  },
});
const byWavelength = flash({
  id: "flash", entries: ["photon-energy-wavelength"], title: "Count the photons in a flash",
  controls: [{ s: "lambda", name: "wavelength", unit: "nm", min: 100, max: 1200, step: 5, start: 550 }],
  finds: { "photon-energy-wavelength": (v) => HC / v.lambda },
  guesses: [
    { ask: "Halve the wavelength, from 800 to 400 nm. How many photons does the same energy make now?", from: { lambda: 800 }, to: { lambda: 400 }, tell: "Half as many, 32 instead of 64, because each one has twice the energy." },
    { ask: "Which flash has more photons: this infrared one at 1000 nm, or an ultraviolet one at 200 nm?", from: { lambda: 1000 }, to: { lambda: 200 }, tell: "The infrared one, with five times as many. The ultraviolet has few photons, but each can do five times as much to the atom that it hits." },
  ],
}, (v) => v.lambda, (v) => `${sym("λ")} = ${say(v.lambda, "nm")}`);
const byFrequency = flash({
  id: "flash-frequency", entries: ["photon-energy"], beyond: ["photon-energy"], title: "Fewer photons, or stronger ones?",
  controls: [{ s: "f", name: "frequency", unit: "THz", min: 250, max: 3000, step: 10, start: 540 }],
  finds: { "photon-energy": (v) => quantum(v.f) },
  guesses: [
    { ask: "Double the frequency, from 400 to 800 THz. The flash has the same energy. What becomes of its photons?", from: { f: 400 }, to: { f: 800 }, tell: "There are half as many, and each has twice the energy. The energy of one photon depends on the frequency alone." },
    { ask: "Go from 500 to 2500 THz. How much more can one photon do?", from: { f: 500 }, to: { f: 2500 }, tell: "It has five times the energy: 10.3 eV instead of 2.07 eV. The brightness of the light plays no part in this." },
  ],
}, (v) => Q.c / v.f / 1e3, (v) => `${sym("f")} = ${say(v.f, "THz")} (${sym("λ")} = ${say(Q.c / v.f / 1e3, "nm")})`);

// ---------- the glow of a hot body ----------
/** Planck's law in W/m³ (wavelength in nm). */
export const planck = (nm: number, T: number): number => { const l = nm * 1e-9; return (TAU * Q.h * Q.c ** 2) / l ** 5 / (Math.exp((Q.h * Q.c) / (l * Q.k_B * T)) - 1); };
export const peakAt = (T: number): number => ((Q.h * Q.c) / (4.965 * Q.k_B * T)) * 1e9; // 4.965 is where the curve is highest, as in the record
/** The share of all the power that lies between 400 and 700 nm: the area under the curve there over the whole of it. */
export function visible(T: number): number {
  const sum = (a: number, b: number, k: number, f: (x: number) => number): number => (range(a, b, k).reduce((s, x, i) => s + f(x) * (i === 0 || i === k ? 0.5 : 1), 0) * (b - a)) / k;
  const x = (nm: number): number => (Q.h * Q.c) / (nm * 1e-9 * Q.k_B * T); // energy of a photon in units of k_B T
  const f = (q: number): number => q ** 3 / (Math.exp(q) - 1);
  return (sum(x(700), x(400), 60, f) * 15) / Math.PI ** 4;
}
/** Roughly the colour of the glow: the visible light added up, compared with that of a body at 5800 K, which counts as white. */
const mixed = (T: number): number[] => range(405, 695, 29).reduce((all, q) => { const w = planck(q, T); return colour(q).match(/\d+/g)!.map((c, i) => all[i] + w * (Number(c) / 255) ** 2); }, [0, 0, 0]);
const WHITE = mixed(5800);
function glow(T: number): string {
  const m = mixed(T).map((x, i) => x / WHITE[i]), top = Math.max(...m);
  return `rgb(${m.map((x) => Math.round(255 * Math.sqrt(x / top))).join(",")})`;
}
const HOT = { x: 14, y: 200, w: 334, h: 142 };
const spectrum = (end: number, y: (nm: number) => number, T: number): string => {
  const px = (q: number): number => HOT.x + (q / end) * HOT.w;
  let s = small(8, 23, "its glow", "start") + `<g color="${glow(T)}"><rect x="66" y="8" width="286" height="20" class="pp-light"/></g>` + box(66, 8, 286, 20, "pp-frame");
  for (let q = 400; q < 700; q += 5) s += `<g color="${colour(q + 2.5)}">${area([[px(q), HOT.y], [px(q), y(q)], [px(q + 5), y(q + 5)], [px(q + 5), HOT.y]], "pp-light")}</g>`;
  s += area([[px(1), HOT.y], ...range(60, end, 160).map((q): P => [px(q), y(q)]), [px(end), HOT.y]]);
  return s + line(HOT.x, HOT.y, HOT.x + HOT.w, HOT.y, "pp-line") + range(0, end, end / 500).map((q) => line(px(q), HOT.y, px(q), HOT.y + 5, "pp-line") + (q ? small(q === end ? 354 : px(q), HOT.y + 20, q === end ? `${q} nm` : String(q), q === end ? "end" : "middle") : "")).join("") + small(180, HOT.y + 36, "wavelength");
};
const wien: Live = {
  id: "glow", entries: ["wien-displacement-law"], title: "Heat it until it glows white", w: 360, h: 240, unit: "nm", moves: false, keeps: true,
  caption: "The curve shows how the radiation of a blackbody is shared out over the wavelengths. The coloured part is the light that we can see, 400 to 700 nm. Every curve is drawn equally high, so that you can watch the peak move; in truth a hotter body radiates far more. Below about 2500 K much of the curve lies beyond the right edge. The bar at the top shows roughly the colour of the glow, at full brightness, with the glow at 5800 K taken as white.",
  controls: [{ s: "T", name: "temperature", unit: "K", min: 1500, max: 8000, step: 50, start: 4000, marks: [["Betelgeuse", 3600], ["The Sun", 5800]] }],
  finds: { "wien-displacement-law": (v) => peakAt(v.T) },
  draw(v, _t, kept) {
    const end = 2500, px = (q: number): number => HOT.x + (q / end) * HOT.w, of = (T: number) => (q: number): number => HOT.y - (HOT.h * planck(q, T)) / planck(peakAt(T), T), y = of(v.T), top = peakAt(v.T);
    let s = spectrum(end, y, v.T);
    if (kept) s += path(range(60, end, 160).map((q): P => [px(q), of(kept.T)(q)]), "pp-thin pp-kept");
    return s + path(range(60, end, 200).map((q): P => [px(q), y(q)]), "pp-a") + line(px(top), HOT.y, px(top), HOT.y - HOT.h - 4, "pp-b pp-dash") + text(px(top) + 6, 48, sym("λ", "max"), "start", "pp-on");
  },
  says(v) {
    const p = peakAt(v.T), T4 = (v.T / 5800) ** 4;
    return `The peak lies ${p > 700 ? "in the infrared" : p < 400 ? "in the ultraviolet" : "in the light that we see"}, and ${say(visible(v.T) * 100, "", 2)}% of all the power is visible. ${Math.abs(T4 - 1) < 0.02 ? "This is about the temperature of the Sun's surface." : `Each square metre radiates ${say(T4, "", 3)} times as much as one of the Sun's surface.`}`;
  },
  guesses: [
    { ask: "Take the Sun at 5800 K and halve its temperature. Where does the peak go?", from: { T: 5800 }, to: { T: 2900 }, tell: "To twice the wavelength, from 500 nm to 1000 nm. That is infrared: now only 7% of the power is visible, instead of 37%." },
    { ask: "At 8000 K the peak has left the visible range. Does the body look dark?", from: { T: 5800 }, to: { T: 8000 }, tell: "No, it looks bluish white. The peak is where it radiates most, but 38% of its power is still light that we can see." },
  ],
};
const planckLaw: Live = {
  id: "glow-colour", entries: ["planck-radiation-law"], title: "One colour of the glow", w: 360, h: 240, moves: false, keeps: true,
  caption: "The curve shows how strongly a blackbody radiates at each wavelength, always on the same scale, on which it is very low at 3000 K. The coloured part is the light that we can see. The brown line marks the wavelength that you choose. The bar at the top shows roughly the colour of the glow, at full brightness, with the glow at 5800 K taken as white.",
  controls: [
    { s: "lambda", name: "wavelength", unit: "nm", min: 200, max: 2000, step: 10, start: 500 },
    { s: "T", name: "temperature", unit: "K", min: 3000, max: 6000, step: 50, start: 5000 },
  ],
  finds: { "planck-radiation-law": (v) => planck(v.lambda, v.T) },
  draw(v, _t, kept) {
    const end = 2000, px = (q: number): number => HOT.x + (q / end) * HOT.w, of = (T: number) => (q: number): number => HOT.y - planck(q, T) * 1.42e-12, y = of(v.T), Y = y(v.lambda);
    let s = spectrum(end, y, v.T);
    if (kept) s += path(range(60, end, 160).map((q): P => [px(q), of(kept.T)(q)]), "pp-thin pp-kept") + dot(px(kept.lambda), of(kept.T)(kept.lambda), 4, "pp-thin");
    return s + path(range(60, end, 200).map((q): P => [px(q), y(q)]), "pp-a") + line(px(v.lambda), HOT.y, px(v.lambda), Y, "pp-b pp-thick") + dot(px(v.lambda), Y, 5, "pp-b pp-full");
  },
  says(v) {
    const top = peakAt(v.T), part = planck(v.lambda, v.T) / planck(top, v.T), E = HC / v.lambda, kT = (Q.k_B * v.T) / Q.e;
    return `This is ${part >= 0.99 ? "within 1% of" : `${say(part * 100, "", 2)}% of`} the highest point of the curve, which lies near ${say(top, "nm", 2)}. One photon of this light has ${say(E / kT, "", 2)} times the energy k_B·T that is typical of heat at this temperature.`;
  },
  guesses: [
    { ask: "At 500 nm, double the temperature from 3000 to 6000 K. Is there twice as much of this light?", from: { lambda: 500, T: 3000 }, to: { lambda: 500, T: 6000 }, tell: "About 120 times as much. At 3000 K the photons of this light need far more energy than heat usually gives, so there are very few of them." },
    { ask: "Do the same at 1500 nm, in the infrared. Another 120 times?", from: { lambda: 1500, T: 3000 }, to: { lambda: 1500, T: 6000 }, tell: "Only 6 times. These photons need a third of the energy, so there were plenty of them already at 3000 K." },
  ],
};

// ---------- electrons that pass two slits ----------
/** Wavelength in pm (momentum in kg m/s), and the distance between the bands on the screen in mm. */
export const matterWave = (p: number): number => (Q.h / p) * 1e12;
export const SCREEN = { d: 500, open: 125, D: 1, count: 420 }; // slits: distance and width in nm; screen in m; electrons in the end
export const bands = (p: number): number => (matterWave(p) * 1e-3 * SCREEN.D * 1e3) / SCREEN.d;
const MMS = 300; // drawing units for a millimetre on the screen
/** The chance of finding an electron at x mm from the middle, 1 at most. */
export const chance = (x: number, p: number): number => { const a = (Math.PI * x) / bands(p), b = (a * SCREEN.open) / SCREEN.d; return Math.cos(a) ** 2 * (Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2); };
const twoSlits: Live = {
  id: "electron-slits", entries: ["de-broglie-wavelength"], beyond: ["de-broglie-wavelength"], title: "Send electrons through two slits, one by one", w: 360, h: 240, unit: "pm", moves: true, keeps: true, still: 8,
  caption: "Electrons with the same momentum pass two narrow slits (top) one at a time and hit a screen, seen from the front below. Each dot is one electron, found at one place. Nobody can say where the next one will land. The wave gives only the chances (navy curve). For this drawing we chose slits 500 nm apart and a screen 1 m behind them. The screen is to scale, the slits are not.",
  controls: [{ s: "p", name: "momentum of each electron", unit: "kg*m/s", min: 5e-24, max: 3e-23, step: 1e-25, start: 9e-24 }],
  finds: { "de-broglie-wavelength": (v) => matterWave(v.p) },
  draw(v, t, kept) {
    const cx = 180, ys = 32, top = 112, H = 84, N = Math.floor(Math.min(SCREEN.count, t * 45));
    let s = line(118, ys, cx - 15, ys, "pp-ground") + line(cx - 9, ys, cx + 9, ys, "pp-ground") + line(cx + 15, ys, 242, ys, "pp-ground") + small(250, ys + 5, "two slits", "start") + small(110, ys + 5, "electrons", "end") + arrow(cx, 4, cx, 24, "pp-b", 8);
    // chance along the screen, then one place for each electron, picked with these chances
    const xs = range(-180, 180, 720), f = xs.map((x) => chance(x / MMS, v.p)), sum: number[] = [];
    f.reduce((a, b, i) => (sum[i] = a + b), 0);
    s += path(xs.map((x, i): P => [cx + x, top - 8 - 42 * f[i]]), "pp-a") + (kept ? path(xs.map((x): P => [cx + x, top - 8 - 42 * chance(x / MMS, kept.p)]), "pp-thin pp-kept") : "") + small(352, top - 50, "chance", "end");
    s += box(0, top, 360, H, "pp-glass") + box(0, top, 360, H, "pp-frame");
    for (let i = 0; i < N; i++) {
      const q = noise(i * 3 + 1) * sum[sum.length - 1];
      let a = 0, b = sum.length - 1;
      while (a < b) { const m = (a + b) >> 1; if (sum[m] < q) a = m + 1; else b = m; }
      s += dot(cx - 180 + a / 2, top + 5 + (H - 10) * noise(i * 7 + 400), i === N - 1 && N < SCREEN.count ? 4 : 1.7, "pp-b pp-full");
    }
    return s + ruler(284, 226, 0.2 * MMS, "0.2 mm") + small(8, 226, `${N} electrons so far`, "start");
  },
  says(v) {
    const m = Q.m_e * Q.c, speed = (v.p / Math.hypot(v.p, m)) * Q.c;
    return `The bands are ${say(bands(v.p), "mm", 2)} apart. Electrons with this momentum move at ${say(speed / 1000, "km/s", 2)}, ${say((100 * speed) / Q.c, "", 2)}% of the speed of light.`;
  },
  guesses: [
    { ask: "Double the momentum. Do the bands move apart or together?", from: { p: 8e-24 }, to: { p: 1.6e-23 }, tell: "Together: they are half as far apart, because the wavelength is halved." },
    { ask: "Give the electrons five times the momentum. Would you still notice that they are waves?", from: { p: 6e-24 }, to: { p: 3e-23 }, tell: "Only by looking closely: the bands are five times narrower. The basketball in the example below has 6.5 kg·m/s, and a wavelength of 10⁻³⁴ m. No slits could ever show that." },
  ],
};

// ---------- photons that bounce off an electron ----------
export const shift = (v: Values): number => v.lambda_c * (1 - Math.cos(v.theta * DEG));
const CS = { x: 116, y: 128, in: 5, k: 4.2, p: 330, R: 100 }; // incoming wavelength in pm, drawing units for a pm, and for a momentum of h over 1 pm
const compton: Live = {
  id: "compton", entries: ["compton-shift"], title: "Bounce an X-ray off an electron", w: 360, h: 240, unit: "pm", moves: false, keeps: true,
  caption: `X-rays (navy) with a wavelength λ of ${CS.in} pm, chosen for this drawing, come from the left and hit a free electron at rest. They leave with a longer wavelength λ′ (green), at the angle θ. The brown arrow is the momentum that the electron gets. On the right both waves are laid side by side, to scale. Such photons can go in every direction; the drawing shows the one that you choose.`,
  controls: [
    { s: "theta", name: "angle by which the X-ray is turned", unit: "deg", min: 0, max: 180, step: 1, start: 60 },
    { s: "lambda_c", name: "Compton wavelength of the electron", unit: "pm", min: 2.43, max: 2.43, step: 0.01, start: 2.43 },
  ],
  finds: { "compton-shift": shift },
  draw(v, _t, kept) {
    const { x, y, k, p } = CS, a = v.theta * DEG, l0 = CS.in, l1 = l0 + shift(v), px = p / l0 - (p / l1) * Math.cos(a), py = -(p / l1) * Math.sin(a);
    let s = line(x, y, 222, y, "pp-thin pp-dash") + wave(6, y, 0, 98, l0 * k, 9, "pp-a") + (kept ? line(x, y, x + 92 * Math.cos(kept.theta * DEG), y - 92 * Math.sin(kept.theta * DEG), "pp-thin pp-kept") : "");
    s += wave(x + 12 * Math.cos(a), y - 12 * Math.sin(a), a, 78, l1 * k, 9, "pp-c") + (a > 0.1 ? arc(x, y, 26, 0, a, "pp-line") + text(x + 40 * Math.cos(a / 2), y - 40 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") : "");
    s += vector(x, y, px, -py, "pp-b pp-thick") + dot(x, y, 6, "pp-b pp-full") + small(6, y - 18, "X-ray in", "start") + small(x - 6, y + 25, "electron", "end");
    // side by side, from one crest to the next
    const X = 236, one = (yy: number, l: number, cls: string, name: string): string => wave(X, yy, 0, 112, l * k, 9, cls) + line(X + (l * k) / 4, yy + 15, X + l * k * 1.25, yy + 15, "pp-line") + line(X + (l * k) / 4, yy + 11, X + (l * k) / 4, yy + 19, "pp-line") + line(X + l * k * 1.25, yy + 11, X + l * k * 1.25, yy + 19, "pp-line") + text(X + l * k * 1.25 + 8, yy + 23, name, "start");
    s += line(226, 14, 226, 226, "pp-thin") + small(X, 26, "before", "start") + one(48, l0, "pp-a", sym("λ")) + small(X, 118, "after", "start") + one(140, l1, "pp-c", sym("λ′"));
    return s + (l1 - l0 > 0.25 ? line(X, 196, X + l0 * k, 196, "pp-a pp-thick") + line(X + l0 * k, 196, X + l1 * k, 196, "pp-c pp-thick") : line(X, 196, X + l0 * k, 196, "pp-a pp-thick")) + text(X, 218, `${sym("λ′")} − ${sym("λ")}: green part`, "start", "pp-small");
  },
  says(v) {
    const d = shift(v);
    if (!v.theta) return "Straight on, the X-ray gives nothing to the electron, and its wavelength does not change.";
    return `Every X-ray that is turned by this angle gets longer by the same amount, whatever its wavelength. For the ${CS.in} pm drawn here that is ${say((d / CS.in) * 100, "", 2)}%. For visible light it would be about a thousandth of a per cent at most.`;
  },
  handle: { at: (v) => [CS.x + CS.R * Math.cos(v.theta * DEG), CS.y - CS.R * Math.sin(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: Math.atan2(Math.max(0, CS.y - y), x - CS.x) / DEG }) },
  guesses: [
    { ask: "Turn it by 45° instead of 90°. Is the shift half as large?", from: { theta: 90, lambda_c: 2.43 }, to: { theta: 45, lambda_c: 2.43 }, tell: "Much less than half: 0.71 pm instead of 2.43 pm. A small turn costs the photon very little." },
    { ask: "What is the most that one bounce can add to the wavelength?", from: { theta: 90, lambda_c: 2.43 }, to: { theta: 180, lambda_c: 2.43 }, tell: "Twice the Compton wavelength, 4.86 pm, when the photon goes straight back. The electron then gets the hardest push, forwards." },
  ],
};
const REST = (Q.m_e * Q.c ** 2) / Q.e / 1000; // rest energy of an electron in keV
/** Energy of the photon afterwards, and the energy and the direction (degrees) of the electron. */
export function bounce({ E, theta }: Values): { left: number; K: number; turn: number } {
  const left = E / (1 + (E / REST) * (1 - Math.cos(theta * DEG)));
  return { left, K: E - left, turn: Math.atan2(left * Math.sin(theta * DEG), E - left * Math.cos(theta * DEG)) / DEG };
}
const PB = { x: 178, y: 92, R: 84, u: 0.2 };
const photonBounce: Live = {
  id: "photon-bounce", entries: ["compton-photon-energy"], beyond: ["compton-photon-energy"], title: "How much energy does a bounce cost?", w: 360, h: 240, unit: "keV", moves: false, keeps: true,
  caption: "A photon comes from the left and hits a free electron at rest. The arrows compare momenta: the photon before (navy, always drawn equally long), the photon after (green) and the electron after (brown). The last two add up to the first. The grey curve shows where the green arrow would end for every other angle. The bar below shows the energies, on a fixed scale.",
  controls: [
    { s: "E", name: "energy of the photon before", unit: "keV", min: 20, max: 1500, step: 10, start: 500 },
    { s: "theta", name: "angle by which it is turned", unit: "deg", min: 0, max: 180, step: 1, start: 70 },
  ],
  finds: { "compton-photon-energy": (v) => bounce(v).left },
  draw(v, _t, kept) {
    const { x, y, R, u } = PB, a = v.theta * DEG, b = bounce(v), r = R * (b.left / v.E), round = (E: number): P[] => range(0, 180, 90).map((q): P => { const d = R * (bounce({ E, theta: q }).left / E); return [x + d * Math.cos(q * DEG), y - d * Math.sin(q * DEG)]; });
    let s = path(round(v.E), "pp-thin") + (kept ? path(round(kept.E), "pp-thin pp-kept") : "") + line(x, y, 352, y, "pp-thin pp-dash") + arrow(x - R - 10, y, x - 8, y, "pp-a pp-thick", 11) + small(x - R - 10, y - 12, "photon before", "start");
    s += vector(x, y, R - r * Math.cos(a), r * Math.sin(a), "pp-b pp-thick") + vector(x, y, r * Math.cos(a), -r * Math.sin(a), "pp-c pp-thick") + dot(x, y, 5, "pp-b pp-full");
    if (a > 0.15) s += arc(x, y, 17, 0, a, "pp-line") + text(x + 28 * Math.cos(a / 2), y - 28 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on");
    const X = 30, top = 176, W = v.E * u;
    s += box(X, top, b.left * u, 22, "pp-area") + box(X + b.left * u, top, W - b.left * u, 22, "pp-area-b") + box(X, top, W, 22, "pp-frame") + line(X + b.left * u, top - 4, X + b.left * u, top + 26, "pp-c pp-thick");
    s += small(X, top - 8, `photon after: ${say(b.left, "keV")}`, "start") + small(352, top - 8, `electron: ${say(b.K, "keV")}`, "end");
    return s + line(X, 206, X + 1500 * u, 206, "pp-line") + range(0, 1500, 3).map((q) => line(X + q * u, 206, X + q * u, 211, "pp-line") + small(q === 1500 ? 352 : X + q * u, 227, q === 1500 ? "1500 keV" : String(q), q === 1500 ? "end" : "middle")).join("");
  },
  says(v) {
    const b = bounce(v), most = v.E / (1 + (2 * v.E) / REST);
    if (!v.theta) return "The photon goes straight on and gives nothing away.";
    return `The photon keeps ${partly(b.left / v.E)} of its energy. ${v.theta > 180 - 1e-6 ? "It cannot lose more than this in one bounce. The electron flies straight on." : `The electron flies off at ${say(b.turn, "deg", 2)} on the other side. Straight back, the photon would keep ${say(most, "keV")}.`}`;
  },
  handle: { at: (v) => { const r = PB.R * (bounce(v).left / v.E); return [PB.x + r * Math.cos(v.theta * DEG), PB.y - r * Math.sin(v.theta * DEG)]; }, drag: (x, y, v) => ({ ...v, theta: Math.atan2(Math.max(0, PB.y - y), x - PB.x) / DEG }) },
  guesses: [
    { ask: "A photon of 100 keV that bounces straight back keeps 72% of its energy. What does one of 1500 keV keep?", from: { E: 100, theta: 180 }, to: { E: 1500, theta: 180 }, tell: "Only 15%, or 218 keV. However much energy the photon brings, straight back it can never carry more than 256 keV, half of the rest energy of an electron." },
    { ask: "At 90°, double the energy from 500 to 1000 keV. Does twice as much energy come out at the side?", from: { E: 500, theta: 90 }, to: { E: 1000, theta: 90 }, tell: "Only a third more: 338 keV instead of 253 keV. The electron takes most of what you add." },
  ],
};

// ---------- a wave packet ----------
/** Smallest spread in momentum, in kg m/s (spread in position in nm), and the spread in position after a time in fs, for a free electron. */
export const spreadP = (dx: number): number => Q.hbar / (2 * dx * 1e-9);
export const widthAfter = (dx: number, fs: number): number => Math.hypot(dx, ((spreadP(dx) * fs * 1e-15) / Q.m_e) * 1e9);
const WP = { cx: 180, x: 120, p: 60 / 5.272859e-25, top: 98, low: 206 }; // drawing units for a nm, and for a kg m/s
const packet: Live = {
  id: "packet", entries: ["uncertainty-position-momentum"], beyond: ["uncertainty-position-momentum"], title: "Pin an electron down", w: 360, h: 240, moves: true, keeps: true,
  caption: "One electron, free and on average at rest. Above: how likely it is to be found at each place. Below: how likely each momentum is. Both scales stay fixed. It starts in the special state for which Δx times Δp is exactly ħ/2, the least there can be. Press Play to let it go: one second stands for 0.2 femtoseconds (0.2 × 10⁻¹⁵ s), and the clock stops at 1.",
  controls: [{ s: "Delta_x", name: "uncertainty in the position at the start", unit: "nm", min: 0.1, max: 0.5, step: 0.01, start: 0.2 }],
  finds: { "uncertainty-position-momentum": (v) => spreadP(v.Delta_x) },
  draw(v, t, kept) {
    const fs = Math.min(1, t * 0.2), W = widthAfter(v.Delta_x, fs), dp = spreadP(v.Delta_x), { cx, top, low } = WP;
    const hump = (y: number, s: number, k: number): P[] => range(-172, 172, 344).map((u): P => [cx + u, y - (k / s) * Math.exp((-u * u) / (2 * s * s))]);
    const row = (y: number, s: number, k: number, ar: string, cls: string, name: string, ax: string, old?: number): string => area(hump(y, s, k), ar) + (old ? path(hump(y, old, k), "pp-thin pp-kept") : "") + path(hump(y, s, k), cls) + arrow(4, y, 354, y, "pp-thin", 7) + small(350, y + 17, ax, "end") + line(cx, y, cx, y - k / s, "pp-thin pp-dash") + line(cx, y + 9, cx + s, y + 9, "pp-line") + line(cx, y + 5, cx, y + 13, "pp-line") + line(cx + s, y + 5, cx + s, y + 13, "pp-line") + text(cx - 6, y + 17, name, "end");
    let s = row(top, W * WP.x, 960, "pp-area", "pp-a", `Δ${sym("x")}`, "position", kept && widthAfter(kept.Delta_x, fs) * WP.x) + row(low, dp * WP.p, 960, "pp-area-b", "pp-b", `Δ${sym("p")}`, "momentum", kept && spreadP(kept.Delta_x) * WP.p);
    s += ruler(12, 40, 0.5 * WP.x, "0.5 nm") + small(352, 20, `${say(fs, "fs", 2)} after the start`, "end");
    return s + ruler(12, 148, 5e-25 * WP.p, "5 × 10⁻²⁵ kg·m/s").replace('text-anchor="middle"', 'text-anchor="start"').replace(/<text x="[\d.]+"/, '<text x="12"');
  },
  says(v) {
    const later = widthAfter(v.Delta_x, 1);
    return `In this state its speed is uncertain by ${say(spreadP(v.Delta_x) / Q.m_e / 1000, "km/s", 2)}. Because of this, one femtosecond later its place is uncertain by ${say(later, "nm", 2)}, ${say(later / v.Delta_x, "", 3)} times as much as at the start.`;
  },
  guesses: [
    { ask: "Pin it down five times as sharply. What does that do to its momentum?", from: { Delta_x: 0.5 }, to: { Delta_x: 0.1 }, tell: "It gets five times as uncertain, and no other state could do better. This is not a fault of the measurement: there is no state in which both are sharp." },
    { ask: "Pinned to 0.1 nm instead of 0.4 nm: is it still the better known one after a femtosecond?", from: { Delta_x: 0.4 }, to: { Delta_x: 0.1 }, tell: "No. By then it is spread over 0.59 nm, and the other over only 0.43 nm. The sharper start means a wider range of speeds. Press Play to watch." },
  ],
};

// ---------- a particle between two walls ----------
const KG = Q.m_e;
const electron = (name = "mass of the electron"): Control => ({ s: "m", name, unit: "kg", min: KG, max: KG, step: 1e-31, start: KG });
/** Energy of a level in eV (width in nm). */
export const boxLevel = ({ n: k, m, L }: Values): number => (k * k * Math.PI ** 2 * Q.hbar ** 2) / (2 * m * (L * 1e-9) ** 2) / Q.e;
const BX = { cx: 186, y: 200, nm: 165, eV: 10.2 };
const boxed: Live = {
  id: "box", entries: ["box-energy-levels"], title: "Squeeze an electron between two walls", w: 360, h: 240, unit: "eV", moves: true, keeps: true, still: 0,
  caption: "An electron that can move only along a line between two walls that it cannot pass, with the width to scale. Each horizontal line is a level that is allowed, at the height of its energy. The wave function is drawn on the chosen level; its height is not energy, and not to scale. Press Play to see its real part swing, faster in higher levels but hugely slowed down. The blue strip shows where the electron is likely to be found, which does not change.",
  controls: [
    { s: "n", name: "number of the level", unit: "", min: 1, max: 4, step: 1, start: 2, whole: true },
    { s: "L", name: "distance between the walls", unit: "nm", min: 0.6, max: 1.4, step: 0.02, start: 1 },
    electron(),
  ],
  finds: { "box-energy-levels": boxLevel },
  draw(v, t, kept) {
    const { cx, y, nm, eV } = BX, k = Math.round(v.n), W = v.L * nm, l = cx - W / 2, r = cx + W / 2, E = (q: number): number => boxLevel({ ...v, n: q }), Y = y - E(k) * eV, swing = Math.cos((TAU * t * E(k)) / 12);
    let s = line(44, y, 44, 22, "pp-line") + [0, 5, 10, 15].map((q) => line(39, y - q * eV, 44, y - q * eV, "pp-line") + small(36, y - q * eV + 5, String(q), "end")).join("") + small(44, 15, "eV");
    if (kept) { const w = (kept.L * nm) / 2, q = y - boxLevel({ ...kept, n: Math.round(kept.n) }) * eV; s += path([[cx - w, 22], [cx - w, y], [cx + w, y], [cx + w, 22]], "pp-line pp-kept") + line(cx - w, q, cx + w, q, "pp-line pp-kept"); }
    s += `<rect x="${n(l - 8)}" y="22" width="8" height="${y - 22}" class="pp-block"/><rect x="${n(r)}" y="22" width="8" height="${y - 22}" class="pp-block"/>` + line(l - 8, y, r + 8, y, "pp-ground");
    for (let q = 1; q <= 4; q++) if (E(q) * eV < y - 22) s += line(l, y - E(q) * eV, r, y - E(q) * eV, q === k ? "pp-b" : "pp-thin");
    s += path(range(0, 1, 120).map((q): P => [l + q * W, Y - Math.min(15, y - Y + 6) * Math.sin(k * Math.PI * q) * swing]), "pp-a") + text(r + 13, Math.min(Y + 5, y + 2), `${sym("n")} = ${k}`, "start");
    for (let i = 0; i < 60; i++) s += `<rect x="${n(l + (i * W) / 60)}" y="208" width="${n(W / 60 + 0.4)}" height="13" class="pp-dense" fill-opacity="${(0.75 * Math.sin((k * Math.PI * (i + 0.5)) / 60) ** 2).toFixed(2)}"/>`;
    return s + `<rect x="${n(l)}" y="208" width="${n(W)}" height="13" class="pp-frame"/>` + small(cx, 236, `${sym("L")} = ${say(v.L, "nm")}`);
  },
  says(v) {
    const k = Math.round(v.n), up = boxLevel({ ...v, n: k + 1 }) - boxLevel({ ...v, n: k });
    return `${["One half wave fits", "Two half waves fit", "Three half waves fit", "Four half waves fit"][k - 1]} between the walls. To lift the electron to the next level takes ${say(up, "eV")}, no less and no more.`;
  },
  guesses: [
    { ask: "Move the walls to half the distance. Does the energy double?", from: { n: 2, L: 1.2, m: KG }, to: { n: 2, L: 0.6, m: KG }, tell: "It becomes four times as large. Half the wavelength means twice the momentum, and the energy grows with the square of the momentum." },
    { ask: "Go from level 1 to level 3. Is the energy three times as large?", from: { n: 1, L: 0.8, m: KG }, to: { n: 3, L: 0.8, m: KG }, tell: "Nine times. The levels go up with the square of their number, so the steps between them grow." },
    { ask: "Take out all the energy that you can. Does the electron come to rest?", from: { n: 3, L: 1, m: KG }, to: { n: 1, L: 1, m: KG }, tell: "No. There is no level at zero: the lowest one still has 0.376 eV. An electron at rest would have no uncertainty in its momentum, and it could not be held between walls." },
  ],
};
/** The wave function in 1/√m at x (both lengths in nm). */
export const boxWave = ({ L, n: k, x }: Values): number => Math.sqrt(2 / (L * 1e-9)) * Math.sin((k * Math.PI * x) / L);
/** The share of all measurements that find it within 0.05 nm of x. */
export const foundNear = ({ L, n: k, x }: Values, d = 0.05): number => { const F = (q: number): number => q / L - Math.sin((TAU * k * q) / L) / (TAU * k); return F(Math.min(L, x + d)) - F(Math.max(0, x - d)); };
const FD = { l: 20, w: 320, y: 78, h: 46, base: 200 };
const boxFind: Live = {
  id: "box-find", entries: ["box-wave-function"], title: "Where will you find it?", w: 360, h: 240, moves: false,
  caption: "Top: the wave function of an electron between two walls 1 nm apart, in level n. Below: 200 electrons, each prepared in this same state and then looked for once. Each dot is the place where one was found. The green window is 0.1 nm wide (less at a wall), and the chance to find an electron inside it follows from the square of the wave function.",
  controls: [
    { s: "x", name: "place where you look", unit: "nm", min: 0, max: 1, step: 0.01, start: 0.3 },
    { s: "n", name: "number of the level", unit: "", min: 1, max: 6, step: 1, start: 2, whole: true },
    { s: "L", name: "distance between the walls", unit: "nm", min: 1, max: 1, step: 0.1, start: 1 },
  ],
  finds: { "box-wave-function": boxWave },
  draw(v) {
    const { l, w, y, h, base } = FD, k = Math.round(v.n), X = (q: number): number => l + q * w, psi = (q: number): number => Math.sin(k * Math.PI * q), a = Math.max(0, v.x - 0.05), b = Math.min(1, v.x + 0.05);
    let s = `<rect x="${n(X(a))}" y="140" width="${n((b - a) * w)}" height="${base - 140}" class="pp-area"/>` + line(X(a), 140, X(a), base, "pp-c") + line(X(b), 140, X(b), base, "pp-c");
    s += `<rect x="${l - 8}" y="14" width="8" height="${base - 14}" class="pp-block"/><rect x="${l + w}" y="14" width="8" height="${base - 14}" class="pp-block"/>` + line(l, y, l + w, y, "pp-thin") + line(l - 8, base, l + w + 8, base, "pp-ground") + path(range(0, 1, 240).map((q): P => [X(q), y - h * psi(q)]), "pp-a") + small(v.x < 0.5 ? l + w - 6 : l + 6, 25, `wave function, ${sym("n")} = ${k}`, v.x < 0.5 ? "end" : "start");
    for (let i = 0; i < 200; i++) { const q = ((i + 0.5) * 0.61803399) % 1; let c = 0, d = 1; for (let j = 0; j < 22; j++) { const m = (c + d) / 2; if (m - Math.sin(TAU * k * m) / (TAU * k) < q) c = m; else d = m; } s += dot(X(c), 146 + 48 * noise(i + 60), 1.8, "pp-b pp-full"); }
    return s + line(X(v.x), y, X(v.x), y - h * psi(v.x), "pp-c") + small(l - 8, 236, "0", "start") + small(l + w + 8, 236, "1 nm", "end") + line(X(v.x), 222, X(v.x), base + 3, "pp-c") + text(X(v.x) + (v.x > 0.8 ? -7 : 7), 219, sym("x"), v.x > 0.8 ? "end" : "start", "pp-on");
  },
  says(v) {
    const k = Math.round(v.n), p = foundNear({ ...v, n: k }), here = Math.abs(Math.sin(k * Math.PI * v.x));
    return `${200 * p < 0.5 ? "Fewer than one" : `About ${Math.round(200 * p)}`} of 200 electrons should turn up within 0.05 nm of this place. ${here < 1e-6 ? "The wave function is zero here, so exactly at this place none is ever found." : here < 0.05 ? "The wave function is almost zero here, so an electron is hardly ever found right here." : "Above or below the line makes no difference to that: only the square of the wave function counts."}`;
  },
  handle: { at: (v) => [FD.l + v.x * FD.w, FD.y - FD.h * Math.sin(Math.round(v.n) * Math.PI * v.x)], drag: (x, _y, v) => ({ ...v, x: Math.min(1, Math.max(0, (x - FD.l) / FD.w)) }) },
  guesses: [
    { ask: "In level 1 the middle is the best place to look. Is it still the best in level 2?", from: { x: 0.5, n: 1, L: 1 }, to: { x: 0.5, n: 2, L: 1 }, tell: "It is now as bad as at the walls. The wave function is zero there, so the electron is found on the left or on the right, but never exactly in the middle." },
    { ask: "In level 2, go from the left half to the same place in the right half. The wave is now below the line. Is the chance smaller?", from: { x: 0.25, n: 2, L: 1 }, to: { x: 0.75, n: 2, L: 1 }, tell: "It is the same. The sign of the wave function does not matter here, because the chance depends on its square." },
  ],
};

// ---------- an oscillator ----------
/** Energy of a level in eV, and the unit of length of the oscillator in pm, for a mass of 1 u. */
export const rung = ({ n: k, omega }: Values): number => ((k + 0.5) * Q.hbar * omega) / Q.e;
export const oscLength = (omega: number): number => Math.sqrt(Q.hbar / (Q.u * omega)) * 1e12;
/** The square of the wave function of level k, in units of that length. */
export function oscShare(k: number, x: number): number {
  let a = Math.PI ** -0.25 * Math.exp((-x * x) / 2), b = Math.SQRT2 * x * a;
  if (k === 0) return a * a;
  for (let i = 2; i <= k; i++) [a, b] = [b, Math.sqrt(2 / i) * x * b - Math.sqrt((i - 1) / i) * a];
  return b * b;
}
/** The chance to be found further out than the turning points of everyday mechanics. */
export const BEYOND = range(0, 6, 6).map((k) => { const A = Math.sqrt(2 * k + 1); return 1 - (range(-A, A, 2000).reduce((s, x, i) => s + oscShare(k, x) * (i === 0 || i === 2000 ? 0.5 : 1), 0) * 2 * A) / 2000; });
const OS = { cx: 196, y: 214, pm: 1.5, eV: 54 };
const oscillator: Live = {
  id: "oscillator", entries: ["quantum-oscillator-energy", "vibrational-energy-molecule"], title: "A spring that is never still", w: 360, h: 240, unit: "eV", moves: false, keeps: true,
  caption: "The bowl is the energy stored in the spring when the mass is off its middle place, such as when two atoms are too close or too far apart. The mass here is 1 u, about that of a hydrogen atom. The lines are the levels that are allowed, at the height of their energy. The shaded curve on the chosen level shows where the mass is likely to be found. The scales of energy and of length stay fixed; the height of the shaded curve is not to scale.",
  controls: [
    { s: "n", name: "number of the level", unit: "", min: 0, max: 6, step: 1, start: 0, whole: true },
    { s: "omega", name: "angular frequency of the oscillator", unit: "rad/s", min: 1e14, max: 8e14, step: 1e13, start: 5e14 },
  ],
  finds: { "quantum-oscillator-energy": rung, "vibrational-energy-molecule": rung },
  draw(v, _t, kept) {
    const { cx, y, pm, eV } = OS, k = Math.round(v.n), E = (q: number): number => y - rung({ ...v, n: q }) * eV;
    const bowl = (w: number): P[] => { const x0 = oscLength(w), u = Math.min(150 / pm / x0, Math.sqrt((2 * 3.6 * Q.e) / (Q.hbar * w))); return range(-u, u, 80).map((q): P => [cx + q * x0 * pm, y - ((q * q * Q.hbar * w) / 2 / Q.e) * eV]); };
    let s = line(40, y, 40, 14, "pp-line") + [0, 1, 2, 3].map((q) => line(35, y - q * eV, 40, y - q * eV, "pp-line") + small(32, y - q * eV + 5, String(q), "end")).join("") + small(45, 22, "eV", "start") + line(40, y, 352, y, "pp-thin");
    if (kept) s += path(bowl(kept.omega), "pp-thin pp-kept");
    s += path(bowl(v.omega), "pp-line");
    const x0 = oscLength(v.omega) * pm;
    for (let q = 0; q <= 6; q++) { const A = Math.sqrt(2 * q + 1) * x0; s += line(cx - A, E(q), cx + A, E(q), q === k ? "pp-b" : "pp-thin"); }
    const A = Math.sqrt(2 * k + 1) + 2, pts = range(-A, A, 160).filter((u) => Math.abs(u * x0) < 154).map((u): P => [cx + u * x0, E(k) - 46 * oscShare(k, u) * Math.min(1, 20 / x0)]);
    s += area([[pts[0][0], E(k)], ...pts, [pts[pts.length - 1][0], E(k)]]) + path(pts, "pp-a");
    return s + ruler(290, 232, 40 * pm, "").replace(/<text.*?<\/text>/, "") + small(282, 237, "40 pm", "end") + small(cx, 232, "middle");
  },
  says(v) {
    const k = Math.round(v.n), step = rung({ n: 0.5, omega: v.omega });
    return `Every step up takes ${say(step, "eV")}, as much as one photon of infrared light of ${say(HC / step / 1000, "um", 2)} carries. In ${say(BEYOND[k] * 100, "", 2)}% of all measurements the mass is found outside the bowl, where an everyday oscillator with this energy could not go.`;
  },
  guesses: [
    { ask: "Go up from level 1 to level 2. Does the energy double?", from: { n: 1, omega: 4e14 }, to: { n: 2, omega: 4e14 }, tell: "No, it becomes 1⅔ times as large, because the count starts at a half: 1½ steps, then 2½. The steps themselves are all the same." },
    { ask: "Take out all the energy that you can. Is the mass still at last?", from: { n: 3, omega: 5e14 }, to: { n: 0, omega: 5e14 }, tell: "No. Half a step always stays, 0.165 eV here. If the mass lay still in the middle, its place and its momentum would both be known, and that cannot be." },
    { ask: "Double the angular frequency in the lowest level. Does the mass keep more to the middle?", from: { n: 0, omega: 3e14 }, to: { n: 0, omega: 6e14 }, tell: "Yes, but the width only shrinks to 71%, while the energy doubles. Holding the mass in a smaller space costs energy." },
  ],
};

// ---------- a barrier ----------
const ELL = (E: number): number => (Math.sqrt(2 * Q.m_e * E * Q.e) / Q.hbar) * 1e-9; // wave number in 1/nm for an energy in eV
/** The chance to get through: the short formula and the full one (energies in eV, width in nm). */
export const thinShort = ({ E, U_0, L }: Values): number => 16 * (E / U_0) * (1 - E / U_0) * Math.exp(-2 * ELL(U_0 - E) * L);
export const thinFull = ({ E, U_0, L }: Values): number => { const b = ELL(U_0 - E), k = ELL(E), g = b / k - k / b; return 1 / (Math.cosh(b * L) ** 2 + (g / 2) ** 2 * Math.sinh(b * L) ** 2); };
/** The wave at x nm from the front of the barrier, for an incoming wave of size 1: real and imaginary part. */
export function through({ E, U_0, L }: Values): (x: number) => [number, number] {
  const k = ELL(E), b = ELL(U_0 - E), c = Math.cosh(b * L), sh = Math.sinh(b * L); // inside, up to a factor: cosh b(x−L) + i(k/b) sinh b(x−L)
  const f = [c, (-k / b) * sh], d = [(-b / k) * sh, c]; // value at the front, and slope there over k
  const A = [(f[0] + d[1]) / 2, (f[1] - d[0]) / 2], B = [(f[0] - d[1]) / 2, (f[1] + d[0]) / 2], m = A[0] ** 2 + A[1] ** 2;
  return (x) => {
    const C = Math.cos(k * x), S = Math.sin(k * x);
    const z = x < 0 ? [(A[0] + B[0]) * C + (B[1] - A[1]) * S, (A[1] + B[1]) * C + (A[0] - B[0]) * S] : x < L ? [Math.cosh(b * (x - L)), (k / b) * Math.sinh(b * (x - L))] : [Math.cos(k * (x - L)), Math.sin(k * (x - L))];
    return [(z[0] * A[0] + z[1] * A[1]) / m, (z[1] * A[0] - z[0] * A[1]) / m];
  };
}
const BR = { x: 196, y: 204, eV: 20, nm: 120, amp: 17 };
const EM = electron();
const barrier: Live = {
  id: "barrier", entries: ["tunnelling-probability", "tunnelling-probability-exact"], title: "Through a wall that is too high", w: 360, h: 240, moves: true, keeps: true, still: 0.9,
  caption: "Electrons come from the left with the energy E, less than the height U₀ of the barrier. The curve is the real part of the full wave function, drawn on the line of the energy E; its height above that line is not energy. In front, the incoming and the reflected wave overlap. Inside the wave fades, and what is left goes on behind with the same wavelength. Lengths are to scale. Press Play to see it run, hugely slowed down.",
  controls: [
    { s: "L", name: "width of the barrier", unit: "nm", min: 0.1, max: 0.6, step: 0.01, start: 0.2 },
    { s: "U_0", name: "height of the barrier", unit: "eV", min: 5, max: 9, step: 0.1, start: 5 },
    { s: "E", name: "energy of the electron", unit: "eV", min: 1.5, max: 4.5, step: 0.1, start: 3 },
    EM,
  ],
  finds: { "tunnelling-probability": thinShort, "tunnelling-probability-exact": thinFull },
  draw(v, t, kept) {
    const { x, y, eV, nm, amp } = BR, Y = y - v.E * eV, w = v.L * nm, top = y - v.U_0 * eV, f = through(v), a = TAU * 0.4 * t, T = thinFull(v);
    let s = `<rect x="${x}" y="${n(top)}" width="${n(w)}" height="${n(y - top)}" class="pp-water"/>` + (kept ? path([[x, y], [x, y - kept.U_0 * eV], [x + kept.L * nm, y - kept.U_0 * eV], [x + kept.L * nm, y]], "pp-line pp-kept") : "") + path([[4, y], [x, y], [x, top], [x + w, top], [x + w, y], [356, y]], "pp-ground") + line(4, Y, 356, Y, "pp-thin pp-dash");
    s += path(range(4, 356, 352).map((q): P => { const [re, im] = f((q - x) / nm); return [q, Y - amp * (re * Math.cos(a) + im * Math.sin(a))]; }), "pp-a");
    s += small(8, 20, `about ${say(T > 0.2 ? T * 100 : 1 / T, "", 2)}${T > 0.2 ? " of 100 get through" : ""}`.replace(/^about ([^%]*?)$/, (_m, q) => (T > 0.2 ? `about ${q}` : `about 1 in ${q} gets through`)), "start");
    return s + text(x + w / 2, top - 7, sym("U", "0"), "middle", "pp-on") + line(20, y, 20, Y, "pp-thin") + text(26, y - 8, sym("E"), "start", "pp-on") + ruler(270, 230, 0.5 * nm, "").replace(/<text.*?<\/text>/, "") + small(262, 235, "0.5 nm", "end");
  },
  says(v) {
    const T = thinFull(v), S = thinShort(v), thicker = T / thinFull({ ...v, L: v.L + 0.1 });
    return `The full formula gives ${say(T * 100, "", 2)}% and the short one ${say(S * 100, "", 2)}%${Math.abs(S / T - 1) > 0.1 ? ": the barrier is too thin or too low for the short one to be close" : ""}. If the barrier were 0.1 nm wider, only 1 in ${say(thicker, "", 2)} of these would still get through.`;
  },
  guesses: [
    { ask: "Double the width of the barrier. Do half as many electrons get through?", from: { L: 0.2, U_0: 5, E: 3, m: KG }, to: { L: 0.4, U_0: 5, E: 3, m: KG }, tell: "Far fewer: about 1 in 86 instead of 1 in 5. The wave shrinks by the same factor over each further bit of width." },
    { ask: "Raise the barrier from 5 to 8 eV, for electrons of 3 eV. Is that as bad for them as doubling the width?", from: { L: 0.2, U_0: 5, E: 3, m: KG }, to: { L: 0.2, U_0: 8, E: 3, m: KG }, tell: "No: about 1 in 27 still gets through. The height is under a square root in the exponent, but the width is not." },
  ],
};

// ---------- jumps in hydrogen ----------
/** Wavelength in nm of the light from a jump between two levels, NaN unless the electron falls. */
export const lineAt = (lo: number, hi: number): number => (hi > lo ? 1e9 / (Q.R_H * (1 / lo ** 2 - 1 / hi ** 2)) : NaN);
export const pitch = (lo: number, hi: number): number => (hi > lo ? ((FREE * Q.e) / Q.h / 1e12) * (1 / lo ** 2 - 1 / hi ** 2) : NaN); // THz
const kindOf = (nm: number): string => (nm < 400 ? "ultraviolet" : nm > 700 ? "infrared" : "visible light");
type Strip = { from: number; to: number; marks: number[]; unit: "nm" | "THz"; at: (lo: number, hi: number) => number; nm: (x: number) => number };
const jump = (l: Pick<Live, "id" | "entries" | "title" | "controls" | "finds" | "guesses" | "unit">, of: (v: Values) => [number, number], strip: Strip, tail: string): Live => ({
  ...l, w: 360, h: 240, moves: false, keeps: true,
  caption: `Left: the energy levels of a hydrogen atom, to scale. They are energies, not places. When the electron drops to a lower level, a photon carries off the difference. Right: the wave of this photon, on a fixed scale. ${tail}`,
  draw(v, _t, kept) {
    const [lo, hi] = of(v).map(Math.round), y = (k: number): number => 18 + 128 / k ** 2, lam = lineAt(lo, hi), k = 0.062, px = (x: number): number => 8 + ((x - strip.from) / (strip.to - strip.from)) * 336;
    let s = line(56, 18, 176, 18, "pp-line pp-dash") + small(48, 22, "free", "end") + [1, 2, 3, 4, 5, 6, 7].map((q) => line(56, y(q), 176, y(q), q === lo || q === hi ? "pp-ground" : "pp-thin")).join("") + small(48, y(1) + 5, "level 1", "end") + small(48, y(2) + 5, "2", "end") + small(48, y(3) + 9, "3", "end") + small(182, y(1) + 4, "−13.6 eV", "start") + small(182, y(2) + 4, "−3.4 eV", "start");
    if (kept) { const [a, b] = of(kept).map(Math.round); if (b > a) s += line(90, y(b), 90, y(a), "pp-line pp-kept"); }
    if (hi > lo) {
      const run = 140;
      s += arrow(118, y(hi), 118, y(lo), "pp-b pp-thick", Math.min(11, y(lo) - y(hi))) + wave(206, 98, 0, run, lam * k, 12, "pp-a") + (strip.unit === "THz" ? small(206, 76, `${say(pitch(lo, hi), "THz", 4)}, ${kindOf(lam)}`, "start") + small(352, 152, `${sym("λ")} = ${say(Math.round(lam), "nm", 4)}`, "end") : small(206, 76, `${say(Math.round(lam), "nm", 4)}, ${kindOf(lam)}`, "start")) + ruler(214, 128, 1000 * k, "").replace(/<text.*?<\/text>/, "") + small(284, 133, "1000 nm", "start");
    } else s += small(206, 100, hi === lo ? "no jump" : "no light is sent out", "start");
    // the spectrum: every line that these levels can give
    s += `<rect x="8" y="172" width="336" height="26" class="pp-dark"/>`;
    for (let q = 0; q < 336; q += 2) { const nm = strip.nm(strip.from + ((q + 1) / 336) * (strip.to - strip.from)); if (nm >= 400 && nm <= 700) s += `<g color="${colour(nm)}"><rect x="${8 + q}" y="172" width="2" height="26" class="pp-light" fill-opacity="0.3"/></g>`; }
    const all = strip.unit === "nm" && strip.from > 0 ? [2] : [1, 2, 3];
    for (const a of all) for (let b = a + 1; b <= 12; b++) { const x = strip.at(a, b), nm = strip.nm(x); if (x > strip.from && x < strip.to) s += `<g color="${nm >= 400 && nm <= 700 ? colour(nm) : "#aaa"}"><rect x="${n(px(x) - 0.6)}" y="172" width="1.2" height="26" class="pp-light"/></g>`; }
    if (hi > lo) s += area([[px(strip.at(lo, hi)), 170], [px(strip.at(lo, hi)) - 6, 160], [px(strip.at(lo, hi)) + 6, 160]], "pp-b pp-full");
    return s + strip.marks.map((q, i) => line(px(q), 198, px(q), 203, "pp-line") + small(q === strip.to ? 352 : px(q), 218, q === strip.to ? `${q} ${strip.unit}` : String(q), q === strip.to ? "end" : i ? "middle" : "start")).join("") + (strip.marks.includes(strip.to) ? "" : small(352, 218, strip.unit, "end")) + small(8, 235, "the lines that hydrogen can send out", "start");
  },
  says(v) {
    const [lo, hi] = of(v).map(Math.round), lam = lineAt(lo, hi);
    if (hi === lo) return "Both levels are the same, so nothing happens and no light is sent out.";
    if (hi < lo) return "To send out light, the electron has to fall. To go up to a higher level, it would have to take in a photon instead.";
    if (strip.unit === "THz") return `The atom loses ${say(HC / lam, "eV")}, and all of it goes into one photon. ${hi === lo + 1 ? "This is the smallest drop that ends on this level, so the lowest frequency of its series." : `All drops that end on level ${lo} give frequencies below ${say(pitch(lo, 1e9), "THz")}.`}`;
    return `The atom loses ${say(HC / lam, "eV")}, and all of it goes into one photon. ${hi === lo + 1 ? "This is the smallest drop that ends on this level, so the longest wavelength of its series." : `All drops that end on level ${lo} give wavelengths longer than ${say(lo * lo * lineAt(1, 1e9), "nm")}.`}`;
  },
});
const WAVES: Strip = { from: 0, to: 2000, marks: [0, 500, 1000, 1500, 2000], unit: "nm", at: lineAt, nm: (x) => x };
const rydberg = jump({
  id: "jump", entries: ["rydberg-formula"], title: "Let the electron drop", unit: "nm",
  controls: [
    { s: "n_i", name: "level where it starts", unit: "", min: 2, max: 7, step: 1, start: 3, whole: true },
    { s: "n_f", name: "level where it ends", unit: "", min: 1, max: 3, step: 1, start: 2, whole: true },
  ],
  finds: { "rydberg-formula": (v) => lineAt(v.n_f, v.n_i) },
  guesses: [
    { ask: "A drop from 3 to 2 gives red light. What does a drop from 2 to 1 give?", from: { n_i: 3, n_f: 2 }, to: { n_i: 2, n_f: 1 }, tell: "Ultraviolet, with less than a fifth of the wavelength. It is also one level down, but the lowest step is by far the largest." },
    { ask: "Drop to level 1 from 7 instead of 2. How much shorter is the wave?", from: { n_i: 2, n_f: 1 }, to: { n_i: 7, n_f: 1 }, tell: "Only 23% shorter: 93 nm instead of 122 nm. From level 2 up to where the electron is free, the levels lie close together." },
    { ask: "Which of the drops that end on level 3 can we see?", from: { n_i: 4, n_f: 3 }, to: { n_i: 7, n_f: 3 }, tell: "None. Even from level 7 the light has 1005 nm, and it can never get below 820 nm. This whole series is infrared." },
  ],
}, (v) => [v.n_f, v.n_i], WAVES, "Below: the lines of hydrogen that end on levels 1, 2 and 3. The triangle marks the one from your jump. Colours are approximate, and grey lines cannot be seen.");
const balmer = jump({
  id: "balmer", entries: ["balmer-formula"], title: "Find the colours of hydrogen", unit: "nm",
  controls: [{ s: "n", name: "level where the electron starts", unit: "", min: 3, max: 12, step: 1, start: 3, whole: true }],
  finds: { "balmer-formula": (v) => lineAt(2, v.n) },
  guesses: [
    { ask: "Start one level higher, at 4 instead of 3. The wavelength drops from 656 to 486 nm. Does one more level always do this much?", from: { n: 3 }, to: { n: 4 }, tell: "No. The next level brings it only to 434 nm, and the one after to 410 nm. The lines crowd together towards 365 nm and never pass it." },
    { ask: "Starting from 3, 4, 5 or 6 gives a line that we can see. What about 7?", from: { n: 6 }, to: { n: 7 }, tell: "It just misses, at 397 nm. Our eyes hardly go below 400 nm, so all further lines are ultraviolet." },
  ],
}, (v) => [2, v.n], { ...WAVES, from: 350, to: 700, marks: [350, 400, 500, 600, 700] }, "Below: the lines of hydrogen that end on level 2. The triangle marks the one from your jump. Colours are approximate, and grey lines cannot be seen.");
const hydrogenPhoton = jump({
  id: "photon-jump", entries: ["hydrogen-photon-energy"], title: "One big drop or two small ones?", unit: "THz",
  controls: [
    { s: "n", name: "higher level", unit: "", min: 2, max: 7, step: 1, start: 3, whole: true },
    { s: "m", name: "lower level", unit: "", min: 1, max: 3, step: 1, start: 1, whole: true },
  ],
  finds: { "hydrogen-photon-energy": (v) => pitch(v.m, v.n) },
  guesses: [
    { ask: "From 3 to 1 the electron can fall at once, or stop at level 2. The one big photon has 2924 THz. What do the two small ones have together?", from: { m: 1, n: 3 }, to: { m: 1, n: 2 }, tell: "The same: 2467 THz for this one, from 2 to 1, and 457 THz for the one from 3 to 2. The energies have to add up, and energy goes in step with frequency." },
    { ask: "Fall to level 2 instead of level 1, from the same height. How much does the photon lose?", from: { m: 1, n: 4 }, to: { m: 2, n: 4 }, tell: "Four fifths: 617 THz are left of 3084 THz. The step between levels 1 and 2 is larger than all the others together." },
  ],
}, (v) => [v.m, v.n], { from: 0, to: 3500, marks: [0, 1000, 2000, 3000], unit: "THz", at: pitch, nm: (x) => Q.c / x / 1e3 }, "Below: the lines of hydrogen that end on levels 1, 2 and 3, by frequency. The triangle marks the one from your jump. Colours are approximate, and grey lines cannot be seen.");

// ---------- the well of an atom with one electron ----------
export const levelOf = (k: number, Z = 1): number => (-Z * Z * FREE) / (k * k);
const well = (l: Pick<Live, "id" | "entries" | "title" | "controls" | "finds" | "guesses">, eV: number, step: number, wide: number, top: number, tail: string): Live => ({
  ...l, w: 360, h: 240, unit: "eV", moves: false, keeps: true,
  caption: `The curve is the electrical potential energy of the electron at each distance from the nucleus, to both sides. The lines are its possible energy levels, drawn as wide as an electron of everyday mechanics could go with that energy. The green arrow, or short green line, is the energy that sets it free. Both scales stay fixed, and wide levels are cut off at the edges.${tail}`,
  draw(v, _t, kept) {
    const cx = 200, y0 = 34, Z = Math.round(v.Z ?? 1), k = Math.round(v.n), y = (E: number): number => y0 - E * eV, half = (q: number, z: number): number => Math.min(156, ((2 * q * q) / z) * 0.529177 * wide); // half the width of level q
    const side = (z: number, cls: string): string => [1, -1].map((d) => path(range((z * 14.3996 * wide) / ((212 - y0) / eV), 156, 160).map((u): P => [cx + d * u, y((-z * 14.3996 * wide) / u)]), cls)).join("");
    let s = line(40, 14, 40, 212, "pp-line") + range(0, Math.floor((212 - y0) / eV / step), Math.floor((212 - y0) / eV / step)).map((q) => line(35, y(-q * step), 40, y(-q * step), "pp-line") + small(33, y(-q * step) + 5, say(-q * step), "end")).join("") + small(45, 17, "eV", "start") + line(40, y0, 356, y0, "pp-line pp-dash") + small(352, y0 - 7, "free", "end");
    if (kept) { const z = Math.round(kept.Z ?? 1), q = Math.round(kept.n); if (z !== Z) s += side(z, "pp-thin pp-kept"); s += line(cx - half(q, z), y(levelOf(q, z)), cx + half(q, z), y(levelOf(q, z)), "pp-line pp-kept"); }
    s += side(Z, "pp-a");
    for (let q = top; q >= 1; q--) { const w = Math.max(3, half(q, Z)); s += line(cx - w, y(levelOf(q, Z)), cx + w, y(levelOf(q, Z)), q === k ? "pp-b pp-thick" : "pp-thin"); }
    const E = levelOf(k, Z), at = Math.min(300, cx + Math.max(8, half(k, Z)) + 8);
    s += line(cx + half(k, Z), y(E), at + 4, y(E), "pp-thin") + (-E * eV > 6 ? arrow(at, y(E), at, y0, "pp-c pp-thick", Math.min(11, -E * eV * 0.7)) : line(at, y(E), at, y0, "pp-c pp-thick")) + text(Math.min(at + 10, 312), Math.max(y(E) + 5, y0 + 16), `${sym("n")} = ${k}`, "start", "pp-on");
    return s + line(cx, 214, cx, 220, "pp-line") + small(cx, 235, "nucleus") + ruler(44, 230, 2 * wide, "").replace(/<text.*?<\/text>/, "") + small(50 + 2 * wide, 235, "2 Å", "start");
  },
  says(v) {
    const E = -levelOf(Math.round(v.n), Math.round(v.Z ?? 1));
    return `To set the electron free from this level takes ${say(E, "eV")}. One photon can do it if its wavelength is no longer than ${say(HC / E, "nm")}${HC / E < 400 ? ", which is ultraviolet or shorter" : HC / E > 700 ? ", so even infrared light can" : ", so visible light can"}.`;
  },
});
const hydrogenWell = well({
  id: "well", entries: ["hydrogen-energy-levels"], title: "Climb out of the atom",
  controls: [{ s: "n", name: "number of the level", unit: "", min: 1, max: 6, step: 1, start: 1, whole: true }],
  finds: { "hydrogen-energy-levels": (v) => levelOf(v.n) },
  guesses: [
    { ask: "Lift the electron from level 1 to level 2. Is it halfway out?", from: { n: 1 }, to: { n: 2 }, tell: "It is three quarters of the way out: of the 13.6 eV, only 3.4 eV are left to go. What is still needed falls with the square of n." },
    { ask: "Now from level 2 to level 6. Is that a bigger step than the one from 1 to 2?", from: { n: 2 }, to: { n: 6 }, tell: "No, it is four levels but only 3.02 eV. The step from 1 to 2 took 10.2 eV. Near the top the levels crowd together." },
  ],
}, 12.4, 5, 15, 6, "");
const ionWell = well({
  id: "ion-ladder", entries: ["hydrogen-like-energy-levels"], title: "One electron, a stronger nucleus",
  controls: [
    { s: "Z", name: "protons in the nucleus", unit: "", min: 1, max: 3, step: 1, start: 2, whole: true, marks: [["Hydrogen", 1], ["Helium", 2]] },
    { s: "n", name: "number of the level", unit: "", min: 1, max: 3, step: 1, start: 1, whole: true },
  ],
  finds: { "hydrogen-like-energy-levels": (v) => levelOf(v.n, v.Z) },
  guesses: [
    { ask: "Double the charge of the nucleus. Is the lowest level twice as deep?", from: { Z: 1, n: 1 }, to: { Z: 2, n: 1 }, tell: "Four times as deep, 54.4 eV instead of 13.6 eV. The nucleus pulls twice as hard at each distance, and it also holds the electron twice as close." },
    { ask: "Three protons and level 3, or one proton and level 1: which electron is easier to set free?", from: { Z: 1, n: 1 }, to: { Z: 3, n: 3 }, tell: "Neither: both take 13.6 eV. Only the ratio of Z to n counts for the energy." },
  ],
}, 1.43, 20, 15, 3, " There is one electron only: atoms with more electrons do not follow this formula.");

// ---------- orbits, and what they are worth ----------
export const orbitOf = ({ n: k, Z = 1 }: Values): number => (Q.a_0 * 1e10 * k * k) / Z; // Å
/** 600 places of the electron in the state with the most turning for its n (l = m = n − 1), seen from above, in units of a₀/Z. */
const PLACES = [1, 2, 3].map((k) => {
  const pick = (F: (x: number) => number, lo: number, hi: number, q: number): number => { let a = lo, b = hi; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (F(m) < q) a = m; else b = m; } return a; };
  const near0 = (r: number): number => { const x = (2 * r) / k; let term = 1, sum = 1; for (let i = 1; i <= 2 * k; i++) sum += term *= x / i; return 1 - Math.exp(-x) * sum; }; // chance to be nearer than r
  const tilt = (c: number): number => (k === 1 ? c : k === 2 ? (3 * c - c ** 3) / 2 : (15 * c - 10 * c ** 3 + 3 * c ** 5) / 8); // chance that the cosine with the axis is smaller than c
  return range(0, 599, 599).map((i): P => { const r = pick(near0, 0, 60, ((i + 0.5) * 0.61803399) % 1), c = pick(tilt, 0, 1, noise(i + 700)), a = TAU * noise(i + 90); const p = r * Math.sqrt(1 - c * c); return [p * Math.cos(a), p * Math.sin(a)]; });
});
const OB = { x: 128, y: 118, a: 15 }; // drawing units for an ångström
const orbit = (l: Pick<Live, "id" | "entries" | "title" | "controls" | "finds" | "guesses" | "beyond">): Live => ({
  ...l, w: 360, h: 240, unit: "angstrom", moves: false, keeps: true,
  caption: "Dashed: the orbit of Bohr's model, to scale. Dots: places where a measurement could find a real electron, in the state of today's theory closest to this orbit, seen from above. The distance at which it is found most often is the radius of the orbit. The dots do not look thickest there: the picture is flat, and dots above and below the orbit land nearer the middle. The nucleus is far too large. For one proton and n = 3, about 1 dot in 20 lies outside.",
  draw(v, _t, kept) {
    const { x, y, a } = OB, k = Math.round(v.n), Z = Math.round(v.Z ?? 1), r = orbitOf({ n: k, Z }) * a, u = (Q.a_0 * 1e10 * a) / Z;
    let s = clip(l.id, 0, 0, 252, 240, PLACES[k - 1].map(([p, q]) => dot(x + p * u, y + q * u, 1.2, "pp-a pp-full")).join(""));
    if (kept) s += dot(x, y, orbitOf({ n: Math.round(kept.n), Z: Math.round(kept.Z ?? 1) }) * a, "pp-thin pp-kept");
    s += dot(x, y, r, "pp-on") + dot(x, y, r, "pp-b pp-dash") + dot(x, y, 2.5, "pp-b pp-full");
    return s + line(266, 46, 294, 46, "pp-b pp-dash") + small(266, 66, "orbit in", "start") + small(266, 82, "Bohr's model", "start") + [0, 1, 2].map((i) => dot(268 + i * 10, 112 + (i % 2) * 5, 1.2, "pp-a pp-full")).join("") + small(266, 136, "found here", "start") + ruler(268, 200, 2 * a, "2 Å");
  },
  says(v) {
    const k = Math.round(v.n), r = orbitOf({ n: k, Z: Math.round(v.Z ?? 1) });
    return `The ${k === 1 ? "ball" : "cloud"} of dots has no sharp edge. On average the electron is found at ${say(r * (1 + 1 / (2 * k)), "angstrom")}, ${say(50 / k, "", 2)}% further out than Bohr's orbit.`;
  },
});
const bohrOrbit = orbit({
  id: "atom-orbit", entries: ["bohr-orbit-radius"], beyond: ["bohr-orbit-radius"], title: "How large is the atom?",
  controls: [{ s: "n", name: "number of the orbit", unit: "", min: 1, max: 3, step: 1, start: 2, whole: true }],
  finds: { "bohr-orbit-radius": orbitOf },
  guesses: [
    { ask: "Go from orbit 1 to orbit 3. Is the atom three times as wide?", from: { n: 1 }, to: { n: 3 }, tell: "Nine times. The radius grows with the square of n: 0.529 Å, 2.12 Å, 4.76 Å." },
    { ask: "Go back to orbit 1. Does the electron sit on the circle?", from: { n: 2 }, to: { n: 1 }, tell: "No. In the lowest state it can be found anywhere in a round cloud. The circle marks only the distance at which it is found most often." },
  ],
});
const ionOrbit = orbit({
  id: "ion-orbit", entries: ["hydrogen-like-orbit-radius"], title: "Add protons, shrink the atom",
  controls: [
    { s: "Z", name: "protons in the nucleus", unit: "", min: 1, max: 3, step: 1, start: 1, whole: true, marks: [["Hydrogen", 1], ["Helium", 2]] },
    { s: "n", name: "number of the orbit", unit: "", min: 1, max: 3, step: 1, start: 2, whole: true },
  ],
  finds: { "hydrogen-like-orbit-radius": orbitOf },
  guesses: [
    { ask: "Double the charge of the nucleus. What becomes of the atom, with its one electron?", from: { Z: 1, n: 3 }, to: { Z: 2, n: 3 }, tell: "It shrinks to half the size. The stronger nucleus holds the electron closer." },
    { ask: "Three protons and orbit 3, or one proton and orbit 2: which is larger?", from: { Z: 1, n: 2 }, to: { Z: 3, n: 3 }, tell: "The one with a single proton, 2.12 Å against 1.59 Å. The square of n is divided by Z: 4 over 1, but 9 over 3." },
  ],
});
/** Bohr's model: angular momentum and speed in SI units, and the wavelength in units of the Bohr radius. */
export const bohrL = (k: number): number => k * Q.hbar;
export const bohrV = (k: number): number => Q.e ** 2 / (4 * Math.PI * Q.epsilon_0 * Q.hbar * k);
export const ringWave = (k: number): number => (Q.h / (Q.m_e * bohrV(k))) / Q.a_0;
const ring: Live = {
  id: "ring-waves", entries: ["bohr-quantization", "bohr-speed"], beyond: [], title: "Fit whole waves round the nucleus", w: 360, h: 236, moves: false, keeps: true,
  caption: "Left: orbit n of Bohr's model, with the matter wave of the electron laid round it, to scale. Right: the same waves unrolled, all on one smaller scale. This old picture helps to remember the rule and gives the right energies. But a real electron is not a wave on a ring: its wave fills the space around the nucleus, and in the lowest state its orbital angular momentum is zero, not ħ.",
  controls: [{ s: "n", name: "number of the orbit", unit: "", min: 1, max: 3, step: 1, start: 3, whole: true }],
  finds: { "bohr-quantization": (v) => bohrL(v.n), "bohr-speed": (v) => bohrV(v.n) },
  draw(v, _t, kept) {
    const x = 112, y = 112, a = 10.4, k = Math.round(v.n), R = k * k * a, amp = Math.min(9, 3 + 2 * k), u = 2.35;
    let s = (kept ? dot(x, y, Math.round(kept.n) ** 2 * a, "pp-thin pp-kept") : "") + dot(x, y, R, "pp-thin pp-dash") + path(range(0, TAU, 240).map((q): P => { const r = R + amp * Math.sin(k * q); return [x + r * Math.cos(q), y - r * Math.sin(q)]; }), "pp-a") + dot(x, y, 3.5, "pp-b pp-full");
    for (const q of [1, 2, 3]) { const yy = 40 + (q - 1) * 66, L = TAU * q * q * u; s += line(220, yy, 220 + L, yy, "pp-thin") + wave(220, yy, 0, L, ringWave(q) * u, 3 + 2 * q, q === k ? "pp-a" : "pp-thin") + small(220, yy + 28, `${sym("n")} = ${q}: ${q === 1 ? "one wave" : q === 2 ? "two waves" : "three waves"}`, "start"); }
    return s;
  },
  says(v) {
    const k = Math.round(v.n);
    return `The way round is ${k * k === 1 ? "as short as it can be" : `${k * k} times as long as in the first orbit`}, and each wave is ${say(ringWave(k) * Q.a_0 * 1e10, "angstrom")} long. The model gives the electron ${say((100 * bohrV(k)) / Q.c, "", 2)}% of the speed of light.`;
  },
  guesses: [
    { ask: "Orbit 3 holds three waves instead of one. Are they shorter?", from: { n: 1 }, to: { n: 3 }, tell: "No, each is three times as long, because the way round is nine times as long. A longer wave means less momentum: the electron has a third of the speed." },
    { ask: "From orbit 1 to orbit 2 the speed halves. Does the angular momentum halve too?", from: { n: 1 }, to: { n: 2 }, tell: "It doubles. The electron is half as fast, but four times as far out, and the angular momentum is mass times speed times radius." },
  ],
};

// ---------- the electron of hydrogen, really ----------
export const nearer = (q: number): number => 1 - Math.exp(-2 * q) * (1 + 2 * q + 2 * q * q); // chance to be nearer than q Bohr radii
export const atDistance = (r: number): number => { const a = Q.a_0 * 1e10; return ((4 / Q.a_0) * (r / a) ** 2) * Math.exp((-2 * r) / a); }; // per metre, r in Å
const HA = { x: 124, y: 120, a: 46 };
const HITS = range(0, 299, 299).map((i) => { let a = 0, b = 9; const want = ((i + 0.5) * 0.61803399) % 1; for (let j = 0; j < 28; j++) { const m = (a + b) / 2; if (nearer(m) < want) a = m; else b = m; } const c = 2 * noise(i + 31) - 1, w = TAU * noise(i + 500), p = a * Math.sqrt(1 - c * c); return { r: a * Q.a_0 * 1e10, x: p * Math.cos(w), y: p * Math.sin(w) }; });
const shell: Live = {
  id: "shell", entries: ["hydrogen-radial-probability"], title: "Look for the electron of hydrogen", w: 360, h: 240, moves: false,
  caption: "300 measurements on hydrogen atoms in the lowest state, one electron in each. Every dot is a place where one was found, seen from one side. The green circle is a ball with the radius r. Brown dots are nearer to the nucleus than r. The others are further away, also those that you see in front of the ball or behind it. The electron has no path from one dot to the next.",
  controls: [{ s: "r", name: "distance from the nucleus", unit: "angstrom", min: 0, max: 2.4, step: 0.01, start: 0.8 }],
  finds: { "hydrogen-radial-probability": (v) => atDistance(v.r) },
  draw(v) {
    const { x, y, a } = HA, k = a, s1 = Q.a_0 * 1e10 * k, inside = HITS.filter((q) => q.r < v.r).length;
    let s = clip("atom", 0, 0, 250, 240, HITS.map((q) => dot(x + q.x * s1, y + q.y * s1, 1.9, q.r < v.r ? "pp-b pp-full" : "pp-a pp-full")).join(""));
    s += dot(x, y, v.r * k, "pp-c") + small(262, 28, "nearer than r", "start").replace("than r", `than ${sym("r")}`) + small(262, 128, "further away", "start");
    const H = 78, p = inside / 300;
    s += box(262, 38, 90 * p, 26, "pp-area-b") + box(262, 38, 90, 26, "pp-frame") + text(262, 84, `${inside} of 300`, "start") + box(262, 138, 90 * (1 - p), 26, "pp-area") + box(262, 138, 90, 26, "pp-frame") + text(262, 184, `${300 - inside} of 300`, "start");
    return s + ruler(270, H + 146, k, "1 Å");
  },
  says(v) {
    const p = nearer(v.r / (Q.a_0 * 1e10)), a = Q.a_0 * 1e10;
    if (v.r === 0) return "At the nucleus itself there is no room at all, so the chance for this distance is zero, although the dots are thickest there.";
    return `With ${say(p * 100, "", 3)}% chance the electron is nearer than this. ${Math.abs(v.r - a) < 0.006 ? "This is the Bohr radius, the distance at which it is found most often." : v.r < a ? "A little further out it would be found more often: there is more room." : "A little further out it would be found less often: the wave function dies away."}`;
  },
  handle: { at: (v) => [HA.x + v.r * HA.a, HA.y], drag: (x, _y, v) => ({ ...v, r: Math.max(0, (x - HA.x) / HA.a) }) },
  guesses: [
    { ask: "The dots are thickest at the nucleus. So is the nucleus the most likely distance?", from: { r: 0.53 }, to: { r: 0 }, tell: "No, for the distance zero the chance is zero. A thin shell close to the nucleus has hardly any room. The most likely distance is 0.529 Å, the Bohr radius." },
    { ask: "Take a ball of twice the Bohr radius. Is the electron certain to be inside?", from: { r: 0.53 }, to: { r: 1.06 }, tell: "No, only with a chance of 76%. In about one measurement in four it is further out. There is no distance where the atom ends." },
  ],
};

// ---------- allowed directions ----------
export const tilted = ({ m, l }: Values): number => Math.acos(m / Math.sqrt(l * (l + 1))) / DEG;
const DR = { x: 150, y: 122, k: 23 };
const cones: Live = {
  id: "cones", entries: ["orbital-angular-momentum-angle"], title: "Tilt the angular momentum", w: 360, h: 240, unit: "deg", moves: false,
  caption: "The brown arrow is the orbital angular momentum of an electron, and the vertical axis is the direction in which you measure. The scale is in units of ħ. Only the marked heights m are allowed. The arrow can lie anywhere on its cone: only its height is fixed, not where it points sideways. The grey arrows show the other allowed values of m.",
  controls: [
    { s: "m", name: "height along the axis, in units of ħ", unit: "", min: -4, max: 4, step: 1, start: 1, whole: true },
    { s: "l", name: "orbital quantum number", unit: "", min: 1, max: 4, step: 1, start: 2, whole: true },
  ],
  finds: { "orbital-angular-momentum-angle": tilted },
  draw(v) {
    const { x, y, k } = DR, l = Math.round(v.l), m = Math.round(v.m), L = Math.sqrt(l * (l + 1)), wide = (q: number): number => Math.sqrt(L * L - q * q) * k;
    let s = arrow(x, 236, x, 6, "pp-line", 8) + text(x - 9, 16, sym("z"), "end") + dot(x, y, L * k, "pp-thin pp-dash");
    for (let q = -4; q <= 4; q++) s += line(x - 4, y - q * k, x + 4, y - q * k, "pp-line") + (Math.abs(q) <= l && q !== m ? arrow(x, y, x + wide(q), y - q * k, "pp-thin", 7) : "") + small(270, y - q * k + 5, say(q), "end") + (Math.abs(q) <= l ? line(x, y - q * k, 250, y - q * k, "pp-thin pp-dots") : "");
    s += small(266, 16, sym("m"));
    if (Math.abs(m) <= l) {
      const w = wide(m), h = y - m * k;
      s += `<ellipse cx="${x}" cy="${n(h)}" rx="${n(w)}" ry="${n(w * 0.13)}" style="fill:none" class="pp-b pp-dash"/>` + line(x, y, x - w, h, "pp-b pp-dash") + arrow(x, y, x + w, h, "pp-b pp-thick", 11) + dot(x, h, 3.5, "pp-c pp-full") + line(x, y, x, h, "pp-c pp-thick");
      const a = tilted({ m, l }) * DEG;
      s += arc(x, y, 17, 90 * DEG - a, 90 * DEG, "pp-line") + text(x + 27 * Math.sin(a / 2) + 3, y - 27 * Math.cos(a / 2) + 5, sym("θ"), "middle", "pp-on");
    } else s += line(x - 60, y - m * k, x + 60, y - m * k, "pp-c pp-dash") + small(306, y - m * k + 5, "too long", "start").replace("too long", "too far");
    return s;
  },
  says(v) {
    const l = Math.round(v.l), m = Math.round(v.m), L = Math.sqrt(l * (l + 1));
    if (Math.abs(m) > l) return `This cannot be. The arrow is only ${say(L, "", 3)} ħ long, so it cannot reach a height of ${say(m)} ħ. The number m can only go from ${say(-l)} to ${l}.`;
    return `The arrow is ${say(L, "", 3)} ħ long, and ${2 * l + 1} heights are allowed. ${m === 0 ? "This one lies flat, at a right angle to the axis." : Math.abs(m) === l ? "This is as steep as it gets, and still not along the axis." : "It could also be steeper."}`;
  },
  guesses: [
    { ask: "With l = 1, the steepest arrow is 45° off the axis. Give it the most angular momentum that this drawing allows. Can it now point along the axis?", from: { m: 1, l: 1 }, to: { m: 4, l: 4 }, tell: "Not quite: 27° remain. The arrow is always a little longer than its greatest height. If it lay along the axis, all three of its parts would be known at once, and that is not allowed." },
    { ask: "Keep m = 2 and take l down from 2 to 1. Where does the arrow point?", from: { m: 2, l: 2 }, to: { m: 2, l: 1 }, tell: "Nowhere: there is no such state. The height m can never be larger than l." },
  ],
};

// ---------- molecules that turn and vibrate ----------
/** Energies in meV, and the distance of the atoms in Å for a reduced mass of 1 u. */
export const spinLevel = ({ l, E_0r }: Values): number => l * (l + 1) * E_0r;
export const spinStep = ({ l, E_0r }: Values): number => spinLevel({ l: l + 1, E_0r }) - spinLevel({ l, E_0r });
export const apart = (E: number): number => (Q.hbar / Math.sqrt(2 * Q.u * E * 1e-3 * Q.e)) * 1e10;
const RO = { y: 224, u: 2.35, x: 206, w: 5.4 };
const rotor: Live = {
  id: "rotor", entries: ["rotational-energy-molecule", "rotational-transition-energy"], title: "Growing steps, even lines", w: 360, h: 240, unit: "meV", moves: false, keeps: true,
  caption: "Left: the energy levels of a turning molecule with two atoms. The arrow is the step from level l to the next one. Right, below: the lines in its spectrum that these steps give, with the marked step in brown. Light moves the molecule only from one level to the next, and only if its two ends carry unlike charges. Right, above: how far apart the atoms are, to scale, if the reduced mass is 1 u.",
  controls: [
    { s: "l", name: "number of the level", unit: "", min: 0, max: 5, step: 1, start: 1, whole: true },
    { s: "E_0r", name: "characteristic rotational energy", unit: "meV", min: 0.5, max: 2, step: 0.01, start: 1.33 },
  ],
  finds: { "rotational-energy-molecule": spinLevel, "rotational-transition-energy": spinStep },
  draw(v, _t, kept) {
    const { y, u, x, w } = RO, k = Math.round(v.l), E = (q: number, e = v.E_0r): number => y - spinLevel({ l: q, E_0r: e }) * u, d = apart(v.E_0r) * 30;
    let s = line(40, y, 40, 12, "pp-line") + [0, 20, 40, 60, 80].map((q) => line(35, y - q * u, 40, y - q * u, "pp-line") + small(32, y - q * u + 5, String(q), "end")).join("") + small(46, 20, "meV", "start");
    for (let q = 0; q <= 6; q++) s += line(52, E(q), 142, E(q), q === k ? "pp-ground" : "pp-thin") + (kept && kept.E_0r !== v.E_0r ? line(52, E(q, kept.E_0r), 142, E(q, kept.E_0r), "pp-thin pp-kept") : "");
    s += arrow(97, E(k), 97, E(k + 1), "pp-b pp-thick", Math.min(10, (E(k) - E(k + 1)) * 0.7)) + small(148, Math.min(E(k) + 5, y + 5), `${sym("l")} = ${k}`, "start");
    // the molecule, and the spectrum
    s += line(x + 14, 40, x + 14 + d, 40, "pp-ground") + dot(x + 14, 40, 11, "pp-block") + dot(x + 14 + d, 40, 11, "pp-block") + line(x + 14, 60, x + 14 + d, 60, "pp-line") + line(x + 14, 56, x + 14, 64, "pp-line") + line(x + 14 + d, 56, x + 14 + d, 64, "pp-line") + small(x + 14 + d / 2, 80, `${say(apart(v.E_0r), "angstrom")}`);
    s += box(x, 134, 26 * w, 44, "pp-glass") + box(x, 134, 26 * w, 44, "pp-frame") + small(x, 124, "lines in its spectrum", "start");
    for (let q = 0; q <= 5; q++) { const at = x + spinStep({ l: q, E_0r: v.E_0r }) * w; s += line(at, 134, at, 178, q === k ? "pp-b pp-thick" : "pp-line"); }
    return s + [0, 10, 20].map((q) => line(x + q * w, 178, x + q * w, 183, "pp-line") + small(x + q * w, 198, q === 20 ? "20 meV" : String(q))).join("");
  },
  says(v) {
    const k = Math.round(v.l), step = spinStep({ l: k, E_0r: v.E_0r });
    return `${k === 0 ? "In the lowest level the molecule does not turn at all." : ""} The step up from here takes ${say(step, "meV")}, as much as one photon with a wavelength of ${say(HC / step / 1000, "mm", 2)} carries.`.trim();
  },
  guesses: [
    { ask: "Go up from level 1 to level 2. Is the energy twice as large?", from: { l: 1, E_0r: 1.33 }, to: { l: 2, E_0r: 1.33 }, tell: "Three times: l(l + 1) goes from 2 to 6. The levels get further and further apart." },
    { ask: "The steps between the levels grow. So do the lines in the spectrum also get further and further apart?", from: { l: 0, E_0r: 1.33 }, to: { l: 3, E_0r: 1.33 }, tell: "No, they are evenly spaced. Each step is larger than the one before by the same amount, 2E₀ᵣ, which is 2.66 meV here." },
    { ask: "Bring the atoms closer together, to 71% of their distance. What happens to the levels?", from: { l: 2, E_0r: 1 }, to: { l: 2, E_0r: 2 }, tell: "All the energies double. Atoms closer to the axis mean a smaller moment of inertia, and it stands in the bottom line of E₀ᵣ." },
  ],
};
export const reduced = ({ m_1, m_2 }: Values): number => (m_1 * m_2) / (m_1 + m_2);
const VI = { x: 180, y: 66, L: 150, stretch: 34, low: 178 };
const vibrating: Live = {
  id: "vibrating", entries: ["reduced-mass"], title: "Two atoms or one?", w: 360, h: 240, unit: "u", moves: true, keeps: false, still: 0,
  caption: "Above: two atoms joined by a spring swing against each other. The mark in the middle is their centre of mass, which stays where it is. Below: a single body with the reduced mass μ on the same spring, fixed to a wall. It keeps time with the molecule, and its spring is stretched by just as much. The areas of the discs show the masses. Hugely slowed down, and the swing is drawn far too wide.",
  controls: [
    { s: "m_1", name: "mass of the first atom", unit: "u", min: 1, max: 40, step: 0.1, start: 4 },
    { s: "m_2", name: "mass of the second atom", unit: "u", min: 1, max: 40, step: 0.1, start: 16 },
  ],
  finds: { "reduced-mass": reduced },
  draw(v, t) {
    const { x, y, L, stretch, low } = VI, mu = reduced(v), q = Math.cos((TAU * t) / (0.9 * Math.sqrt(mu))), M = v.m_1 + v.m_2, a1 = v.m_2 / M, a2 = v.m_1 / M, D = L + stretch * q, c = x - L / 2 + L * a1, x1 = c - D * a1, x2 = c + D * a2, size = (m: number): number => 4 * Math.sqrt(m);
    const spring = (a: number, b: number, yy: number): string => path([[a, yy], ...range(0, 16, 16).slice(1, -1).map((i): P => [a + ((b - a) * i) / 16, yy + (i % 2 ? 7 : -7)]), [b, yy]], "pp-line");
    let s = spring(x1 + size(v.m_1), x2 - size(v.m_2), y) + dot(x1, y, size(v.m_1), "pp-block") + dot(x2, y, size(v.m_2), "pp-block") + line(c, y - 26, c, y + 26, "pp-c pp-dash") + small(c, y + 42, "centre of mass");
    s += small(8, 18, "the molecule", "start") + line(4, 122, 356, 122, "pp-thin") + small(8, 142, "one body with the reduced mass", "start");
    const at = 60 + D, R = size(mu);
    return s + line(60, low - 28, 60, low + 28, "pp-ground") + spring(60, at - R, low) + dot(at, low, R, "pp-area") + dot(at, low, R, "pp-a") + text(262, low + 5, `${sym("μ")} = ${say(mu, "u")}`, "start") + small(60, 228, "wall");
  },
  says(v) {
    const [a, b] = [Math.min(v.m_1, v.m_2), Math.max(v.m_1, v.m_2)];
    if (a === b) return "Both atoms swing equally far. The reduced mass is half the mass of one of them.";
    if (b / a < 1.006) return "Both atoms swing almost equally far. The reduced mass is about half the mass of one of them.";
    return `The lighter atom swings ${say(b / a, "", 3)} times as far as the heavier one. The reduced mass is ${say((100 * reduced(v)) / a, "", 2)}% of the lighter mass, and it is always less than that mass.`;
  },
  guesses: [
    { ask: "The light atom has 1 u. Double the mass of its heavy partner. Does the molecule vibrate much more slowly?", from: { m_1: 1, m_2: 20 }, to: { m_1: 1, m_2: 40 }, tell: "Hardly at all: the reduced mass goes only from 0.952 to 0.976 u. The heavy atom was almost at rest already, and the light one does the swinging." },
    { ask: "Two equal atoms of 20 u each. Is the reduced mass 20 u as well?", from: { m_1: 20, m_2: 40 }, to: { m_1: 20, m_2: 20 }, tell: "No, 10 u. Each atom only has to cover half of the stretch, so the pair answers the spring like a single body of half the mass." },
  ],
};

// ---------- nuclei ----------
export const ballR = ({ A, r_0 }: Values): number => r_0 * Math.cbrt(A);
/** Balls of radius 1, closely packed, from the middle outwards. */
const PACK = ((): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) if ((i + j + k) % 2 === 0) out.push([i, j, k].map((q) => q * Math.SQRT2) as [number, number, number]);
  const tilt = out.map(([x, y, z]): [number, number, number] => { const X = x * 0.8 + z * 0.6, Z = z * 0.8 - x * 0.6; return [X, y * 0.88 - Z * 0.475, y * 0.475 + Z * 0.88]; });
  return tilt.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
})();
const NU = { x: 122, y: 120, fm: 14 };
const nucleus: Live = {
  id: "nucleus-size", entries: ["nuclear-radius"], title: "Pack a nucleus", w: 360, h: 240, unit: "fm", moves: false, keeps: true,
  caption: "The dashed circle is the radius r from the equation, to scale. Inside it are A balls for the protons and neutrons, closely packed and of the size that fits. This is a rough picture: real protons and neutrons move about, and a nucleus has no sharp edge.",
  controls: [
    { s: "A", name: "number of protons and neutrons", unit: "", min: 1, max: 240, step: 1, start: 56, whole: true, marks: [["Helium-4", 4], ["Iron-56", 56], ["Uranium-238", 238]] },
    { s: "r_0", name: "size of one of them", unit: "fm", min: 1.2, max: 1.2, step: 0.1, start: 1.2 },
  ],
  finds: { "nuclear-radius": ballR },
  draw(v, _t, kept) {
    const { x, y, fm } = NU, A = Math.round(v.A), R = ballR(v) * fm, all = PACK.slice(0, A), c = [0, 1, 2].map((i) => all.reduce((a, q) => a + q[i], 0) / A), far = Math.max(...all.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]))), b = R / (far + 1);
    let s = all.sort((p, q) => p[2] - q[2]).map((q) => dot(x + (q[0] - c[0]) * b, y + (q[1] - c[1]) * b, b, "pp-block")).join("");
    if (kept) s += dot(x, y, ballR(kept) * fm, "pp-line pp-kept");
    s += dot(x, y, R, "pp-a pp-dash") + line(x, y, x + R, y, "pp-a pp-thick") + dot(x, y, 3, "pp-a pp-full");
    return s + text(252, 60, `${sym("A")} = ${A}`, "start") + text(252, 84, `${sym("r")} = ${say(ballR(v), "fm")}`, "start") + ruler(254, 206, 5 * fm, "5 fm");
  },
  says(v) {
    const A = Math.round(v.A);
    return A === 1 ? "A single proton or neutron: for A = 1 the radius is r₀ itself." : `All ${A} together take up ${A} times the volume of one, but the ball is only ${say(Math.cbrt(A), "", 3)} times as wide as one.`;
  },
  guesses: [
    { ask: "Take eight times as many protons and neutrons. How much wider is the nucleus?", from: { A: 27, r_0: 1.2 }, to: { A: 216, r_0: 1.2 }, tell: "Only twice as wide. Twice the width also means twice the height and twice the depth, and that is room for eight times as many." },
    { ask: "Join two nuclei of 120 into one of 240. How much does the radius grow?", from: { A: 120, r_0: 1.2 }, to: { A: 240, r_0: 1.2 }, tell: "By 26%. The volume doubles, because the matter in all nuclei is packed about equally tightly." },
  ],
};

// ---------- decay ----------
export const remaining = (v: Values, t = v.t): number => v.N_0 * Math.exp(-v.lambda * t);
const GR = { x: 12, y: 20, d: 8.6, cols: 20 };
const DIE = range(0, 399, 399).map((i) => -Math.log(noise(i * 5 + 3))); // the moment at which each nucleus decays, in mean lifetimes
const place = (i: number): P => [GR.x + (i % GR.cols) * GR.d, GR.y + Math.floor(i / GR.cols) * GR.d];
const GD = { x: 214, y: 192, w: 130, h: 172 };
const decay: Live = {
  id: "decay", entries: ["radioactive-decay-law"], title: "Watch nuclei decay", w: 360, h: 240, moves: true, keeps: true, runs: "t",
  caption: "Left: each full dot is a nucleus that has not yet decayed, and each small grey ring one that has. Which one goes next is chance. Right: the number that is left. The smooth navy curve is the equation, and the brown line counts the dots on the left. Press Play to let the time run, one second a second.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 14, step: 0.1, start: 3 },
    { s: "lambda", name: "decay constant", unit: "1/s", min: 0.05, max: 1, step: 0.01, start: 0.2 },
    { s: "N_0", name: "number of nuclei at the start", unit: "", min: 100, max: 400, step: 20, start: 400, whole: true },
  ],
  finds: { "radioactive-decay-law": (v) => remaining(v) },
  draw(v, _t, kept) {
    const N0 = Math.round(v.N_0), { x, y, w, h } = GD, px = (t: number): number => x + (t / 14) * w, py = (q: number): number => y - (q / 400) * h, half = Math.LN2 / v.lambda, left = (t: number): number => { let c = 0; for (let i = 0; i < N0; i++) if (DIE[i] > v.lambda * t) c++; return c; };
    let s = "";
    for (let i = 0; i < N0; i++) { const [a, b] = place(i); s += DIE[i] > v.lambda * v.t ? dot(a, b, 3.1, "pp-b pp-full") : dot(a, b, 1.6, "pp-thin"); }
    s += line(x, y, x + w + 6, y, "pp-line") + line(x, y, x, 12, "pp-line") + [100, 200, 300, 400].map((q) => line(x - 4, py(q), x, py(q), "pp-line") + small(x - 7, py(q) + 5, String(q), "end")).join("") + small(x + 6, 20, "nuclei left", "start") + [0, 5, 10].map((q) => line(px(q), y, px(q), y + 4, "pp-line") + small(px(q), y + 18, q === 10 ? "10 s" : String(q))).join("");
    if (kept) s += curve(px(0), px(14), (a) => py(remaining(kept, ((a - x) / w) * 14)), "pp-thin pp-kept");
    for (let k = 1; k * half <= 14 && k <= 6; k++) s += line(px(k * half), y, px(k * half), py(N0 / 2 ** k), "pp-thin pp-dots");
    s += curve(px(0), px(14), (a) => py(remaining(v, ((a - x) / w) * 14)), "pp-a") + path(range(0, v.t, Math.max(1, Math.round(v.t * 8))).flatMap((t, i, all): P[] => [[px(t), py(left(i ? all[i - 1] : 0))], [px(t), py(left(t))]]), "pp-b") + dot(px(v.t), py(remaining(v)), 5, "pp-a pp-full");
    return s + small(12, 228, `${left(v.t)} dots left of ${N0}`, "start") + small(352, 228, "dotted: half-lives", "end");
  },
  says(v) {
    const half = Math.LN2 / v.lambda;
    return `The half-life is ${say(half, "s")}: each time it passes, about half of what is left decays. A nucleus does not age. One that is still there has the same chance to survive the next second as at the start, ${say(100 * Math.exp(-v.lambda), "", 2)}%.`;
  },
  guesses: [
    { ask: "Half are gone after 3.5 seconds. Are all gone after 7?", from: { t: 3.5, lambda: 0.2, N_0: 400 }, to: { t: 7, lambda: 0.2, N_0: 400 }, tell: "No, about a quarter is still there. In the second half-life only half of the remaining nuclei decay." },
    { ask: "Start with four times as many nuclei. Does it take longer until half are gone?", from: { t: 3.5, lambda: 0.2, N_0: 100 }, to: { t: 3.5, lambda: 0.2, N_0: 400 }, tell: "No, about half are left at the same moment. More nuclei also means more decays in every second." },
    { ask: "After 3.5 seconds half are left. Double the decay constant. How many are left now at that moment?", from: { t: 3.5, lambda: 0.2, N_0: 400 }, to: { t: 3.5, lambda: 0.4, N_0: 400 }, tell: "About a quarter. The half-life is halved, so two of them now fit into the same time." },
  ],
};
/** The number of parents and of daughters at a time. */
export const chain = (v: Values, t = v.t): { P: number; D: number } => {
  const { N_P0: N, lambda_P: a, lambda_D: b } = v, P = N * Math.exp(-a * t);
  return { P, D: Math.abs(a - b) < 1e-9 ? a * t * P : (a / (a - b)) * N * (Math.exp(-b * t) - Math.exp(-a * t)) };
};
export const mostAt = ({ lambda_P: a, lambda_D: b }: Values): number => (Math.abs(a - b) < 1e-9 ? 1 / a : Math.log(a / b) / (a - b));
const DIE2 = range(0, 399, 399).map((i) => -Math.log(noise(i * 7 + 2000)));
const twoStep: Live = {
  id: "two-step", entries: ["two-step-decay"], title: "A decay in two steps", w: 360, h: 240, moves: true, keeps: false, runs: "t",
  caption: "Left: 400 nuclei. Navy dots are parents, brown rings are daughters, and small grey rings are nuclei that have become stable. Right: how many parents (navy) and daughters (brown) there are, by the equations. The green dashed line marks the moment with the most daughters. Press Play to let the time run, one second a second.",
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 14, step: 0.1, start: 3 },
    { s: "lambda_P", name: "decay constant of the parent", unit: "1/s", min: 0.1, max: 1, step: 0.1, start: 0.3 },
    { s: "lambda_D", name: "decay constant of the daughter", unit: "1/s", min: 0.05, max: 1.05, step: 0.1, start: 0.25 },
    { s: "N_P0", name: "number of parents at the start", unit: "", min: 400, max: 400, step: 1, start: 400, whole: true },
  ],
  finds: { "two-step-decay": (v) => chain(v).D },
  draw(v) {
    const { x, y, w, h } = GD, px = (t: number): number => x + (t / 14) * w, py = (q: number): number => y - (q / 400) * h, at = (a: number): number => ((a - x) / w) * 14, top = mostAt(v);
    let s = "", up = 0, count = 0;
    for (let i = 0; i < 400; i++) { const [a, b] = place(i), t1 = DIE[i] / v.lambda_P, t2 = t1 + DIE2[i] / v.lambda_D; if (v.t < t1) { s += dot(a, b, 3.1, "pp-a pp-full"); up++; } else if (v.t < t2) { s += dot(a, b, 2.6, "pp-b"); count++; } else s += dot(a, b, 1.4, "pp-thin"); }
    s += line(x, y, x + w + 6, y, "pp-line") + line(x, y, x, 12, "pp-line") + [100, 200, 300, 400].map((q) => line(x - 4, py(q), x, py(q), "pp-line") + small(x - 7, py(q) + 5, String(q), "end")).join("") + [0, 5, 10].map((q) => line(px(q), y, px(q), y + 4, "pp-line") + small(px(q), y + 18, q === 10 ? "10 s" : String(q))).join("");
    if (top <= 14) s += line(px(top), y, px(top), py(chain(v, top).D), "pp-c pp-dash");
    s += curve(px(0), px(14), (a) => py(chain(v, at(a)).P), "pp-a", 160) + curve(px(0), px(14), (a) => py(chain(v, at(a)).D), "pp-b", 160) + dot(px(v.t), py(chain(v).P), 4.5, "pp-a pp-full") + dot(px(v.t), py(chain(v).D), 4.5, "pp-b pp-full");
    return s + dot(16, 223, 3.1, "pp-a pp-full") + small(24, 228, `${up} parents`, "start") + dot(126, 223, 2.8, "pp-b") + small(134, 228, `${count} daughters`, "start") + dot(250, 223, 1.8, "pp-thin") + small(258, 228, `${400 - up - count} stable`, "start");
  },
  says(v) {
    const top = mostAt(v), most = (100 * chain(v, top).D) / v.N_P0;
    return `There are most daughters after ${say(top, "s", 2)}, when their number is ${say(most, "", 2)}% of the parents at the start. ${v.t < top - 0.05 ? "Until then more of them are made than decay." : v.t > top + 0.05 ? "By now more of them decay than are made." : "At this moment about as many are made as decay."}`;
  },
  guesses: [
    { ask: "Let the daughter decay much faster. Are there fewer daughters at their peak, or is the peak only earlier?", from: { t: 3, lambda_P: 0.3, lambda_D: 0.15, N_P0: 400 }, to: { t: 3, lambda_P: 0.3, lambda_D: 1.05, N_P0: 400 }, tell: "Both. The peak moves from 4.6 to 1.7 seconds, and falls from 50% to 17% of the first number of parents. Most daughters are gone soon after they are made." },
    { ask: "Now let the parent decay fast and the daughter slowly. What happens?", from: { t: 3, lambda_P: 0.1, lambda_D: 0.25, N_P0: 400 }, to: { t: 3, lambda_P: 1, lambda_D: 0.05, N_P0: 400 }, tell: "Nearly all the parents become daughters first, up to 85% of them at once, and these then fade away slowly at their own pace." },
  ],
};

// ---------- neutrinos ----------
/** The distance in km over which the kinds swap and come back, and the chance of the other kind. */
export const roundTrip = ({ E, Delta_m2 }: Values): number => (4 * Math.PI * Q.hbar * Q.c * E * 1e9) / (Delta_m2 * Q.e) / 1000;
export const swapped = (v: Values, L = v.L): number => Math.sin(2 * v.theta * DEG) ** 2 * Math.sin((Math.PI * L) / roundTrip(v)) ** 2;
const NO = { x: 20, w: 320, top: 46, rows: 12, cols: 41, end: 2000 };
const share = (p: number): string => (p > 0 && p < 0.001 ? "less than 0.1%" : partly(p));
const neutrino: Live = {
  id: "neutrino", entries: ["neutrino-oscillation-two-flavours"], title: "Neutrinos that change on the way", w: 360, h: 240, moves: false, keeps: true,
  caption: "Neutrinos of one kind start on the left. At each distance the drawing shows twelve of them: navy dots would be found as the first kind there, brown rings as the other. Which of them it is remains a matter of chance. The green line is your detector. Below, the circle is filled up to the chance P at the detector. The path is in empty space and only two kinds take part.",
  controls: [
    { s: "L", name: "distance of the detector", unit: "km", min: 0, max: 2000, step: 5, start: 400 },
    { s: "E", name: "energy of the neutrinos", unit: "GeV", min: 0.5, max: 4, step: 0.1, start: 1.5 },
    { s: "theta", name: "mixing angle", unit: "deg", min: 5, max: 45, step: 1, start: 45 },
    { s: "Delta_m2", name: "difference of the squared masses", unit: "eV^2", min: 1e-3, max: 4e-3, step: 1e-6, start: 2.507e-3, more: true, marks: [["Neutrinos 1 and 3", 0.002507]] },
  ],
  finds: { "neutrino-oscillation-two-flavours": (v) => swapped(v) },
  draw(v, _t, kept) {
    const { x, w, top, rows, cols, end } = NO, X = (L: number): number => x + (L / end) * w, P = swapped(v), base = top + rows * 8;
    let s = "";
    for (let i = 0; i < cols; i++) { const L = (i / (cols - 1)) * end, p = swapped(v, L), order = range(0, rows - 1, rows - 1).sort((a, b) => noise(i * 13 + a) - noise(i * 13 + b)); for (let j = 0; j < rows; j++) { const other = order[j] + noise(i * 17 + 900) < p * rows; s += other ? dot(X(L), top + j * 8, 2.2, "pp-b") : dot(X(L), top + j * 8, 2.6, "pp-a pp-full"); } }
    s += line(x, base + 6, x + w, base + 6, "pp-line") + [0, 500, 1000, 1500, 2000].map((q) => line(X(q), base + 6, X(q), base + 11, "pp-line") + small(q === end ? 352 : X(q), base + 26, q === end ? "2000 km" : String(q), q === end ? "end" : "middle")).join("") + line(X(v.L), 18, X(v.L), base + 6, "pp-c pp-thick") + small(Math.min(322, Math.max(34, X(v.L))), 12, "detector");
    const cy = 202, R = 24, full = range(0, TAU * P, 60).map((a): P => [60 + R * Math.sin(a), cy - R * Math.cos(a)]);
    s += (P > 0.004 ? area(P > 0.997 ? full : [[60, cy], ...full], "pp-area-b") : "") + dot(60, cy, R, "pp-b") + text(98, cy - 10, `${sym("P")} = ${share(P)}`, "start") + small(98, cy + 9, "are of the other kind here", "start");
    if (kept) s += small(98, cy + 27, `before: ${share(swapped(kept))}`, "start");
    return s;
  },
  says(v) {
    const R = roundTrip(v), top = Math.sin(2 * v.theta * DEG) ** 2;
    return `The change is greatest at ${say(R / 2, "km")}, where ${top > 1 - 1e-9 ? "all" : top >= 0.995 ? "nearly all" : `${say(top * 100, "", 2)}%`} are of the other kind. After ${say(R, "km")} all are of the first kind again, and a new round begins.`;
  },
  handle: { at: (v) => [NO.x + (v.L / NO.end) * NO.w, 28], drag: (x, _y, v) => ({ ...v, L: ((x - NO.x) / NO.w) * NO.end }) },
  guesses: [
    { ask: "Here nearly all have changed. Go twice as far. Have they changed even more?", from: { L: 495, E: 1, theta: 45, Delta_m2: 2.507e-3 }, to: { L: 990, E: 1, theta: 45, Delta_m2: 2.507e-3 }, tell: "No, they have changed back: practically all are of the first kind again. The two waves that make up a neutrino are in step once more." },
    { ask: "Double the energy, with the detector in the same place. What does it see?", from: { L: 990, E: 1, theta: 45, Delta_m2: 2.507e-3 }, to: { L: 990, E: 2, theta: 45, Delta_m2: 2.507e-3 }, tell: "Nearly all are of the other kind, where before hardly any were. At twice the energy a round takes twice the distance, so the detector is now half-way." },
    { ask: "Make the mixing angle smaller. Does the change take longer?", from: { L: 740, E: 1.5, theta: 45, Delta_m2: 2.507e-3 }, to: { L: 740, E: 1.5, theta: 15, Delta_m2: 2.507e-3 }, tell: "No, the rounds are just as long. But at 15° no more than a quarter of the neutrinos are ever found as the other kind." },
  ],
};

// ---------- faster than its own light ----------
export const coneAngle = ({ n: k, beta }: Values): number => (k * beta > 1 ? Math.acos(1 / (k * beta)) / DEG : NaN);
const CK = { y: 104, c: 74 };
const cherenkov: Live = {
  id: "cherenkov", entries: ["cherenkov-angle"], title: "Outrun the light", w: 360, h: 240, unit: "deg", moves: true, keeps: false, still: 3.4,
  caption: "A charged particle (brown) flies through a clear material. Each circle shows how far light could have come from a place that the particle has passed. If the particle is faster, the circles line up along two slanted lines, a cone in space, and the light goes off at right angles to these (green arrows). If it is slower, they never line up, and there is no such light. Hugely slowed down.",
  controls: [
    { s: "beta", name: "speed of the particle, as a share of the speed of light", unit: "", min: 0.5, max: 0.99, step: 0.01, start: 0.95 },
    { s: "n", name: "refractive index of the material", unit: "", min: 1, max: 1.8, step: 0.001, start: 1.333, marks: [["Air", 1.000293], ["Water", 1.333], ["Crown glass", 1.52]] },
  ],
  finds: { "cherenkov-angle": coneAngle },
  draw(v, t) {
    const { y, c } = CK, V = v.beta * c, w = c / v.n, T = 330 / V, now = t % (T + 0.6), x = 12 + V * now, a = coneAngle(v) * DEG, q0 = 0.35;
    let s = "";
    for (let q = q0; q <= now; q += q0) { const at = 12 + V * q; if (at < 345) s += dot(at, y, w * (now - q), "pp-front"); }
    s = `<rect x="0" y="0" width="360" height="208" class="pp-water" fill-opacity="${(0.25 + 0.75 * (v.n - 1) / 0.8).toFixed(2)}"/>` + s + line(0, y, 360, y, "pp-thin pp-dash");
    if (a > 0) { // the front from the first circle to the particle
      const at = 12 + V * q0, d = Math.max(0, now - q0);
      for (const u of [1, -1]) { s += line(at + w * d * Math.cos(a), y - u * w * d * Math.sin(a), x, y, "pp-a pp-thick"); for (const q of [0.35, 0.62]) { const b = 12 + V * now * q, l = w * now * (1 - q); if (l > 14 && Math.sin(a) > 0.05) s += arrow(b, y, b + l * Math.cos(a), y - u * l * Math.sin(a), "pp-c", 8); } }
    }
    s = clip("material", 0, 0, 360, 208, s + dot(x, y, 6, "pp-b pp-full")) + line(0, 208, 360, 208, "pp-line");
    return s + small(8, 230, v.n === 1 ? "empty space: light at its full speed" : `light in the material: ${v.n < 1.00006 ? "more than 99.99" : say(100 / v.n, "", 4)}% of its speed in empty space`, "start");
  },
  says(v) {
    const a = coneAngle(v), limit = 1 / v.n;
    if (Number.isNaN(a)) return `The particle is not faster than light in this material, so there is no such light. ${v.n === 1 ? "In empty space nothing can be fast enough." : v.n < 1.00006 ? "It would need more than 99.99% of the speed of light in empty space." : `It would need more than ${say(limit * 100, "", 4)}% of the speed of light in empty space.`}`;
    return `The particle is ${v.beta * v.n < 1.006 ? "only just faster than" : `${say(v.beta * v.n, "", 3)} times as fast as`} light in this material. Even at practically the full speed of light the angle would not be more than ${say(Math.acos(limit) / DEG, "deg", 3)} here.`;
  },
  guesses: [
    { ask: "Slow the particle in water down from 0.95 to 0.75 of the speed of light. What happens to the glow?", from: { beta: 0.95, n: 1.333 }, to: { beta: 0.75, n: 1.333 }, tell: "It goes out. In water light itself moves at 0.7502 of its speed in empty space, and the particle is now just too slow to outrun it." },
    { ask: "Take the same fast particle from water into glass. Is the cone of light wider or narrower?", from: { beta: 0.95, n: 1.333 }, to: { beta: 0.95, n: 1.52 }, tell: "The light spreads wider: 46° from the path instead of 38°. In glass light is slower, so the particle leaves it further behind." },
    { ask: "And in air, at 0.99 of the speed of light?", from: { beta: 0.99, n: 1.333 }, to: { beta: 0.99, n: 1.000293 }, tell: "No light. In air, light is hardly slower than in empty space. The particle would need more than 0.9997 of that speed." },
  ],
};

// ---------- neutrons in a block ----------
const BLOCK = { x: 40, y: 14, w: 300, h: 168, cm: 15 }; // 20 cm long
const FLY = range(0, 39, 39).map((i) => -Math.log(1 - ((i * 23) % 40 + 0.5) / 40)); // the paths of 40 neutrons, in mean free paths: one in each fortieth part of the chances
const neutrons = (l: Pick<Live, "id" | "entries" | "title" | "controls" | "finds" | "guesses" | "unit" | "beyond">, Sig: (v: Values) => number, dense: (v: Values) => number, tail: string): Live => ({
  ...l, w: 360, h: 240, moves: true, keeps: true, still: 9,
  caption: `Forty neutrons fly into a block 20 cm long, to scale, slowed down very much. A path ends at the first reaction with a nucleus (brown dot), or runs on out of the block. How far one gets is chance; the forty are spread as the chances say. The bar below is the mean free path λ, the average way in a block without end. If it ends in an arrow, it is longer than the block. ${tail}`,
  draw(v, t, kept) {
    const { x, y, w, h, cm } = BLOCK, S = Sig(v), go = Math.max(0, t * 110 - 30);
    let s = box(x, y, w, h, "pp-glass") + box(x, y, w, h, "pp-frame"), out = 0;
    for (let i = 0; i < Math.round(dense(v)); i++) s += dot(x + 4 + (w - 8) * ((i * 0.75487767 + 0.3) % 1), y + 4 + (h - 8) * ((i * 0.56984029 + 0.5) % 1), 1.6, "pp-thin");
    FLY.forEach((f, i) => {
      const yy = y + 5 + i * 4.05, L = (f / S) * cm, end = L > w ? 354 - x : L, at = Math.min(go, end);
      if (L > w) out++;
      s += line(x - 34 + Math.min(34, t * 110 + 4), yy, x + at, yy, "pp-front") + (go >= end && L <= w ? dot(x + L, yy, 2.4, "pp-b pp-full") : "");
    });
    const bar = Math.min(w, cm / S);
    s += line(x, 200, x + bar, 200, "pp-c pp-thick") + line(x, 194, x, 206, "pp-line") + (cm / S <= w ? line(x + bar, 194, x + bar, 206, "pp-line") : arrow(x + bar - 1, 200, x + bar + 12, 200, "pp-c", 10)) + (kept ? line(x + Math.min(w, cm / Sig(kept)), 190, x + Math.min(w, cm / Sig(kept)), 212, "pp-line pp-kept") : "");
    return s + small(x, 226, `${sym("λ")} = ${say(1 / S, "cm")}`, "start") + small(352, 226, `${out} of 40 get through`, "end");
  },
  says(v) {
    const S = Sig(v), pass = Math.exp(-20 * S);
    return `On average ${say(pass * 100, "", 2)}% of the neutrons cross all 20 cm without such a reaction. ${1 / S < 20 ? `Only 37% get further than the mean free path of ${say(1 / S, "cm")}.` : "The mean free path is not shorter than the block, and still some of them react inside."}`;
  },
});
const freePath = neutrons({
  id: "free-path", entries: ["neutron-mean-free-path"], beyond: ["neutron-mean-free-path"], title: "How far does a neutron get?", unit: "cm",
  controls: [{ s: "Sigma", name: "macroscopic cross-section", unit: "1/cm", min: 0.02, max: 1, step: 0.001, start: 0.2, marks: [["Iron, absorbing", 0.217]] }],
  finds: { "neutron-mean-free-path": (v) => 1 / v.Sigma },
  guesses: [
    { ask: "The mean free path is 5 cm. Do any neutrons get through 20 cm?", from: { Sigma: 0.5 }, to: { Sigma: 0.2 }, tell: "Yes, about 2 in 100: it is only an average, and some fly much further. No thickness is sure to stop every one." },
    { ask: "Double the mean free path, from 10 to 20 cm. Do twice as many get through the block?", from: { Sigma: 0.1 }, to: { Sigma: 0.05 }, tell: "Almost three times as many: 37% instead of 14%. The share that gets through is an exponential, not a straight line." },
  ],
}, (v) => v.Sigma, () => 0, "Single nuclei are not drawn.");
const crossSection = neutrons({
  id: "cross-section", entries: ["macroscopic-cross-section"], title: "More nuclei, or larger targets?", unit: "1/cm",
  controls: [
    { s: "N", name: "nuclei in each cubic centimetre", unit: "1/cm^3", min: 1e22, max: 1.2e23, step: 1e20, start: 8.48e22 },
    { s: "sigma", name: "cross-section of one nucleus", unit: "cm^2", min: 1e-24, max: 1e-23, step: 1e-26, start: 2.56e-24, marks: [["Iron, absorbing", 2.56e-24]] },
  ],
  finds: { "macroscopic-cross-section": (v) => v.N * v.sigma },
  guesses: [
    { ask: "Half as many nuclei, but each is twice as large a target. Do more neutrons get through?", from: { N: 8e22, sigma: 2e-24 }, to: { N: 4e22, sigma: 4e-24 }, tell: "Exactly as many. Only the product counts: how much target all the nuclei in a cubic centimetre offer together." },
    { ask: "Pack in twice as many nuclei. Does the average path get shorter by half?", from: { N: 5e22, sigma: 2e-24 }, to: { N: 1e23, sigma: 2e-24 }, tell: "Yes, from 10 to 5 cm. But far fewer than half as many get through the block: 2% instead of 14%." },
  ],
}, (v) => v.N * v.sigma, (v) => v.N / 5e20, "Each small grey ring stands for a great many nuclei.");

// ---------- a neutron that bounces off a nucleus ----------
/** Velocities after the collision over the speed before, seen in the laboratory: neutron and nucleus. The neutron comes from the left. */
export function scattered({ A, theta_C }: Values): { neutron: P; nucleus: P } {
  const c = Math.cos(theta_C * DEG), s = Math.sin(theta_C * DEG), k = 1 / (A + 1);
  return { neutron: [k * (1 + A * c), k * A * s], nucleus: [k * (1 - c), -k * s] };
}
export const keeps = (v: Values): number => { const [a, b] = scattered(v).neutron, k = a * a + b * b; return k < 1e-12 ? 0 : k; };
const NE = { x: 150, y: 88, v: 62, hit: 1.4 };
const elastic: Live = {
  id: "neutron-bounce", entries: ["neutron-energy-elastic-scattering"], title: "Slow a neutron down", w: 360, h: 240, unit: "MeV", moves: true, keeps: true, still: 2,
  caption: "A neutron (navy) comes from the left and bounces off a nucleus at rest (beige). The arrows are the velocities, all on one scale. The bars show the energy of the neutron before and after. The angle θ is the one seen from the centre of mass, and from where we stand the neutron turns by less, unless it comes straight back. Sizes are not to scale, and it is hugely slowed down.",
  controls: [
    { s: "A", name: "mass number of the nucleus", unit: "", min: 1, max: 60, step: 1, start: 12, whole: true, marks: [["Hydrogen", 1], ["Carbon-12", 12], ["Iron-56", 56]] },
    { s: "theta_C", name: "angle seen from the centre of mass", unit: "deg", min: 0, max: 180, step: 1, start: 120 },
    { s: "E", name: "energy of the neutron before", unit: "MeV", min: 0.5, max: 2, step: 0.1, start: 2, more: true },
  ],
  finds: { "neutron-energy-elastic-scattering": (v) => v.E * keeps(v) },
  draw(v, t, kept) {
    const { x, y, hit } = NE, V = NE.v * Math.sqrt(v.E / 2), T = 5, now = t % T, dt = now - hit, q = scattered(v), R = 6 + 2.6 * Math.cbrt(v.A), pt = (p: P): P => [x + p[0] * V * dt, y - p[1] * V * dt];
    const ar = (at: P, p: P, r: number, cls: string): string => { const L = Math.hypot(...p); return L * V < 6 ? "" : arrow(at[0] + (p[0] / L) * r, at[1] - (p[1] / L) * r, at[0] + (p[0] / L) * r + p[0] * V * 0.75, at[1] - (p[1] / L) * r - p[1] * V * 0.75, cls, Math.min(9, L * V * 0.4)); };
    const D = R + 5.5, h = (v.theta_C * DEG) / 2, nx = x + D * Math.sin(h), ny = y + D * Math.cos(h); // the place of the nucleus
    const N: P = dt < 0 ? [x + V * dt, y] : pt(q.neutron), M: P = dt < 0 ? [nx, ny] : [nx + q.nucleus[0] * V * dt, ny - q.nucleus[1] * V * dt];
    let s = line(0, y, 360, y, "pp-thin pp-dash") + dot(M[0], M[1], R, "pp-block") + ar(M, dt < 0 ? [0, 0] : q.nucleus, R + 1, "pp-b") + ar(N, dt < 0 ? [1, 0] : q.neutron, 7, "pp-a") + dot(N[0], N[1], 5.5, "pp-a pp-full");
    s = clip("bounce", 0, 0, 360, 172, s) + small(8, 18, dt < 0 ? "before the collision" : !v.theta_C ? "it just missed the nucleus" : "after the collision", "start");
    const W = 220 / 2, bar = (yy: number, E: number, cls: string, name: string): string => small(64, yy + 13, name, "end") + box(72, yy, E * W, 17, cls) + box(72, yy, E * W, 17, "pp-frame") + small(78 + E * W, yy + 13, say(E, "MeV"), "start");
    return s + line(0, 172, 360, 172, "pp-thin") + bar(184, v.E, "pp-area", "before") + bar(212, v.E * keeps(v), "pp-area", "after") + (kept ? line(72 + kept.E * keeps(kept) * W, 206, 72 + kept.E * keeps(kept) * W, 235, "pp-line pp-kept") : "");
  },
  says(v) {
    const k = keeps(v), [a, b] = scattered(v).neutron, least = ((v.A - 1) / (v.A + 1)) ** 2;
    if (!v.theta_C) return "The neutron is not turned at all, so it loses nothing.";
    if (k < 1e-9) return "The neutron stops dead and hands all its energy to the nucleus. That is possible only for a nucleus of its own mass.";
    return `The neutron keeps ${partly(k)} of its energy, and from where we stand it turns by ${say(Math.atan2(b, a) / DEG, "deg", 3)}. ${v.theta_C > 180 - 1e-6 ? "In a head-on collision like this one it loses the most." : `The least that it could keep, head-on, is ${say(least * 100, "", 2)}%.`}`;
  },
  guesses: [
    { ask: "Head-on against carbon, the neutron keeps 72% of its energy. Is a heavier nucleus such as iron better for stopping it?", from: { E: 2, A: 12, theta_C: 180 }, to: { E: 2, A: 56, theta_C: 180 }, tell: "Worse: it keeps 93%. It bounces off a heavy nucleus like a ball off a wall, with nearly all its speed." },
    { ask: "And head-on against hydrogen, which is about as heavy as the neutron itself?", from: { E: 2, A: 12, theta_C: 180 }, to: { E: 2, A: 1, theta_C: 180 }, tell: "It stops. All the energy goes over to the hydrogen nucleus, which flies off in its place." },
    { ask: "Hit carbon less squarely, at 90° instead of 180°. Is the loss half as large?", from: { E: 2, A: 12, theta_C: 180 }, to: { E: 2, A: 12, theta_C: 90 }, tell: "Yes, exactly half: 14% instead of 28%. The loss is proportional to 1 − cos θ, which goes from 2 down to 1." },
  ],
};

// ---------- one round in the life of 1000 neutrons ----------
const STEPS: Record<string, string> = { epsilon: "fast fission", P_FNL: "fast ones stay in", p: "not caught", P_TNL: "slow ones stay in", f: "taken by the fuel", eta: "new ones for each" };
export const roundOf = (v: Values): number => Object.keys(STEPS).reduce((k, s) => k * (v[s] ?? 1), 1);
const FACTORS: Control[] = [
  { s: "P_FNL", name: "chance that a fast neutron stays inside", unit: "", min: 0.7, max: 1, step: 0.01, start: 0.9 },
  { s: "P_TNL", name: "chance that a slow neutron stays inside", unit: "", min: 0.7, max: 1, step: 0.01, start: 0.9 },
  { s: "f", name: "share of absorbed neutrons that the fuel takes", unit: "", min: 0.5, max: 1, step: 0.01, start: 0.75 },
  { s: "p", name: "chance not to be caught while slowing down", unit: "", min: 0.5, max: 1, step: 0.01, start: 0.8 },
  { s: "eta", name: "new neutrons for each one that the fuel takes in", unit: "", min: 1.2, max: 2.2, step: 0.01, start: 2 },
  { s: "epsilon", name: "gain from fission by fast neutrons", unit: "", min: 1, max: 1.1, step: 0.01, start: 1.03 },
];
const cycle = (l: Pick<Live, "id" | "entries" | "title" | "finds" | "guesses">, used: Control[], tail: string): Live => ({
  ...l, w: 360, h: 240, moves: false, keeps: true, controls: used,
  caption: `Follow 1000 neutrons from fission by slow neutrons, from the top down. Each bar shows how many there are after one more factor, always on the same scale, and dashed ends are those that were lost. The last bar is the start of the next round. The dotted line marks 1000. ${tail}`,
  draw(v, _t, kept) {
    const x = 10, u = 0.082, keys = Object.keys(STEPS).filter((k) => k in v), H = Math.min(22, 200 / (keys.length + 1) - 9), gap = 214 / (keys.length + 1);
    let N = 1000, s = "";
    const row = (i: number, old: number, by: string, last: boolean): string => { const y = 8 + i * gap; return box(x, y, N * u, H, last ? "pp-area-b" : "pp-area") + box(x, y, N * u, H, "pp-frame") + (N < old ? box(x + N * u, y, (old - N) * u, H, "pp-dashed") : "") + small(N * u < 34 ? x + N * u + 5 : x + 5, y + H / 2 + 5, String(Math.round(N)), "start") + small(214, y + H / 2 + 5, by, "start"); };
    s += row(0, 0, "1000 to begin with", false);
    keys.forEach((k, i) => { const old = N; N *= v[k]; s += row(i + 1, old, `${{ epsilon: sym("ε"), P_FNL: sym("P", "FNL"), p: sym("p"), P_TNL: sym("P", "TNL"), f: sym("f"), eta: sym("η") }[k]}: ${STEPS[k]}`, k === "eta"); });
    s += line(x + 1000 * u, 4, x + 1000 * u, 220, "pp-thin pp-dots");
    if (kept) { const y = 8 + keys.length * gap, q = x + 1000 * roundOf(kept) * u; s += line(q, y - 5, q, y + H + 5, "pp-line pp-kept"); }
    return s + small(x, 234, N > 1000.5 ? "more than at the start" : N < 999.5 ? "fewer than at the start" : Math.abs(N - 1000) < 1e-6 ? "as many as at the start" : "almost exactly as many as at the start", "start");
  },
  says(v) {
    const k = roundOf(v), then = 1000 * k ** 10;
    return Math.abs(k - 1) < 1e-9 ? "Each round ends with as many neutrons as it began with. The chain reaction keeps going at the same strength: it is critical." : Math.abs(k - 1) < 5e-4 ? "Each round ends with almost exactly as many neutrons as it began with. The chain reaction is very nearly critical: its strength changes only slowly." : `After ten such rounds, 1000 neutrons would have become ${then < 1 ? "fewer than one" : `about ${say(then, "", then < 1e4 ? 3 : 2)}`}. ${k > 1 ? "The chain reaction grows." : "The chain reaction dies out."}`;
  },
});
const fourFactors = cycle({
  id: "four-factors", entries: ["four-factor-formula"], title: "Keep the chain reaction going", finds: { "four-factor-formula": roundOf },
  guesses: [
    { ask: "Each slow neutron that the fuel takes in makes 2 new ones. Why do they not double in every round? Let none be lost on the way.", from: { f: 0.75, p: 0.8, eta: 2, epsilon: 1.03 }, to: { f: 1, p: 1, eta: 2, epsilon: 1.03 }, tell: "Now it does: 1000 become 2060. Before, four in ten were lost on the way, so only 1236 came out." },
    { ask: "Let the fuel take 20% fewer of the absorbed neutrons, f = 0.6. Does the chain only grow 20% more slowly?", from: { f: 0.75, p: 0.8, eta: 2, epsilon: 1.03 }, to: { f: 0.6, p: 0.8, eta: 2, epsilon: 1.03 }, tell: "It no longer grows at all: 989 neutrons come out for every 1000. It is the line at 1 that matters, and k has just crossed it." },
  ],
}, FACTORS.filter((c) => !/^P_/.test(c.s)), "No neutrons leak out, as in a reactor without end.");
const sixFactors = cycle({
  id: "six-factors", entries: ["six-factor-formula"], title: "Balance a reactor", finds: { "six-factor-formula": roundOf },
  guesses: [
    { ask: "This reactor is almost exactly in balance. Let 2 in 100 more of the fast neutrons leak out. What happens in the long run?", from: { P_FNL: 0.9, P_TNL: 0.9, f: 0.75, p: 0.8, eta: 2, epsilon: 1.03 }, to: { P_FNL: 0.88, P_TNL: 0.9, f: 0.75, p: 0.8, eta: 2, epsilon: 1.03 }, tell: "It dies out. Each round ends with only 2% fewer neutrons, but after a hundred rounds only 12 in 100 are left." },
    { ask: "Is a leak of slow neutrons worse than an equal leak of fast ones? Swap the two.", from: { P_FNL: 0.8, P_TNL: 0.95, f: 0.75, p: 0.8, eta: 2.2, epsilon: 1.03 }, to: { P_FNL: 0.95, P_TNL: 0.8, f: 0.75, p: 0.8, eta: 2.2, epsilon: 1.03 }, tell: "It makes no difference to the result. The factors are multiplied, so their order does not count, even though the bars in between change." },
  ],
}, FACTORS.map((c) => (/^(P_|f$)/.test(c.s) ? c : { ...c, more: true })), "");
export const QUANTUM: Live[] = [photoelectric, byWavelength, byFrequency, wien, planckLaw, twoSlits, compton, photonBounce, packet, boxed, boxFind, oscillator, barrier, rydberg, balmer, hydrogenPhoton, hydrogenWell, ionWell, bohrOrbit, ionOrbit, ring, shell, cones, rotor, vibrating, nucleus, decay, twoStep, neutrino, cherenkov, freePath, crossSection, elastic, fourFactors, sixFactors];
