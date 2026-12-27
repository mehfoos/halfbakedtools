// Stars: distance, brightness, spectra, gas and light, the balance inside a star, fusion, and what is left of stars.
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

/** Repeatable random numbers from 0 to 1. */
function chance(seed: number): () => number {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const PLANCK = 6.62607015e-34, LIGHT = 299792458, BOLTZMANN = 1.380649e-23, HBAR = PLANCK / (2 * Math.PI);
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small");

// ---------- brightness and distance ----------
/** What one square metre gets at 1, 2 and 3 times the distance, in dots. */
export const TILES = [1, 2, 3].map((k) => ({ k, dots: 36 / k ** 2 }));
const spreading: Picture = {
  entries: ["flux-luminosity"], title: "The same light on more and more area", w: 360, h: 240, still: 0,
  alt: "A cone of light from a star crosses three squares, at the distances d, 2d and 3d. They are 1, 4 and 9 tiles large. Below, one tile from each distance holds 36, 9 and 4 dots of light.",
  caption: "The light in this cone passes through 1 tile at the distance d, 4 tiles at 2d and 9 tiles at 3d. So one tile gets a quarter of the light at 2d and a ninth at 3d, as the dots below show. The star shines equally in all directions, and nothing on the way absorbs the light.",
  draw() {
    const x0 = 28, y0 = 72, at = (k: number, p: number, q: number): [number, number] => [x0 + k * 84 + q * 12, y0 + p * 25 - q * 8];
    let s = "";
    for (const [p, q] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) { const [x, y] = at(3, 3 * p, 3 * q); s += line(x0, y0, x, y, "pp-thin"); }
    for (const { k, dots } of TILES) {
      const e = k / 2, side = Math.sqrt(dots), tx = x0 + k * 84 - 21;
      s += area([at(k, -e, -e), at(k, e, -e), at(k, e, e), at(k, -e, e)], "pp-area-b");
      for (let i = 0; i <= k; i++) s += line(...at(k, i - e, -e), ...at(k, i - e, e), "pp-line") + line(...at(k, -e, i - e), ...at(k, e, i - e), "pp-line");
      s += text(x0 + k * 84, 144, `${k > 1 ? k : ""}${sym("d")}`) + box(tx, 158, 42, 42, "pp-frame");
      for (let i = 0; i < dots; i++) s += dot(tx + (42 * ((i % side) + 0.5)) / side, 158 + (42 * (Math.floor(i / side) + 0.5)) / side, 2, "pp-b pp-full");
      s += text(x0 + k * 84, 222, `${sym("F")}${k > 1 ? ` / ${k * k}` : ""}`);
    }
    return s + dot(x0, y0, 9, "pp-b pp-full") + text(x0, y0 + 28, sym("L")) + small(8, 176, "on one", "start") + small(8, 192, "tile:", "start");
  },
};
export const STARS_LRT = [{ R: 1, T: 1 }, { R: 2, T: 1 }, { R: 1, T: 2 }].map((s) => ({ ...s, L: s.R ** 2 * s.T ** 4 }));
const output: Picture = {
  entries: ["stellar-luminosity", "effective-temperature"], title: "Twice as large or twice as hot?", w: 360, h: 226, still: 0,
  alt: "Three stars with bars for their luminosity. The second star has twice the radius of the first and 4 times its luminosity. The third has twice the temperature of the first and 16 times its luminosity.",
  caption: "Twice the radius gives 4 times the surface, so 4 times the luminosity at the same temperature. Twice the temperature gives 16 times the power from each square metre, the flux F, and so 16 times the luminosity from the same surface. T_eff is the effective temperature of the surface: that of a black body that sends out the same F.",
  draw() {
    return STARS_LRT.map(({ R, T, L }, i) => {
      const y = [34, 108, 192][i]!;
      return dot(52, y, 20 * R, "pp-block") + text(100, y + 5, `${R > 1 ? 2 : ""}${sym("R")}, ${T > 1 ? 2 : ""}${sym("T", "eff")}`, "start") + area([[168, y - 9], [168 + 11 * L, y - 9], [168 + 11 * L, y + 9], [168, y + 9]], "pp-area-b") + box(168, y - 9, 11 * L, 18, "pp-frame") + text(168 + (L > 9 ? 88 : 11 * L + 14), y + (L > 9 ? -16 : 5), `${L > 1 ? L : ""}${sym("L")}`, L > 9 ? "middle" : "start");
    }).join("") + line(168, 14, 168, 212, "pp-thin");
  },
};
/** Flux of a star that is m magnitudes fainter, as a part of the first one's. */
export const fainter = (m: number): number => 10 ** (-m / 2.5);
const steps: Picture = {
  entries: ["magnitude-difference"], title: "Five steps down, a hundredth of the light", w: 360, h: 166, still: 0,
  alt: "Six discs for stars of magnitude 0 to 5. The area of each disc stands for its flux, which falls from 100% to 40, 16, 6.3, 2.5 and 1%.",
  caption: "The area of each disc shows how much light arrives, not the size of the star. Each step of one magnitude leaves about 40% of the light, and five steps leave 1%. The brighter star has the smaller number.",
  draw() {
    const xs = [48, 120, 178, 232, 282, 330];
    return xs.map((x, m) => dot(x, 62, 36 * Math.sqrt(fainter(m)), "pp-b pp-full") + text(x, 128, String(m)) + small(x, 154, `${Number((100 * fainter(m)).toPrecision(2))}%`)).join("") + line(8, 110, 352, 110, "pp-thin") + text(6, 128, sym("m"), "start") + text(6, 154, sym("F"), "start");
  },
};
export const FAR = [10, 20, 40, 80].map((d) => ({ d, mod: 5 * Math.log10(d) - 5 }));
const modulus: Picture = {
  entries: ["distance-modulus"], title: "The same star, further and further away", w: 360, h: 156, still: 0,
  alt: "One kind of star at 10, 20, 40 and 80 parsecs from Earth. The discs that show how bright it looks get smaller. The magnitude difference m minus M is 0, 1.5, 3 and 4.5.",
  caption: "At 10 parsecs the star's magnitude m is its absolute magnitude M, by definition. Each doubling of the distance adds about 1.5 magnitudes. The area of a disc shows how much light arrives. Nothing on the way absorbs light here. A parsec is about 3.3 light years.",
  draw() {
    const y = 74, X = (d: number): number => 18 + 4 * d;
    return line(18, y, 352, y, "pp-thin") + dot(18, y, 6, "pp-a pp-full") + small(18, y + 28, "Earth") + FAR.map(({ d, mod }) => dot(X(d), y, 160 / d, "pp-b pp-full") + small(X(d), y + 48, `${d} pc`) + line(X(d), y + 20, X(d), y + 34, "pp-thin") + text(X(d), 40, mod < 0.01 ? "0" : mod.toFixed(1))).join("") + text(8, 20, `${sym("m")} − ${sym("M")}:`, "start") + text(180, 148, `distance ${sym("d")}`);
  },
};
/** Planck function per wavelength, without the constant in front. */
export const glow = (nm: number, T: number): number => nm ** -5 / (Math.exp((PLANCK * LIGHT) / (nm * 1e-9 * BOLTZMANN * T)) - 1);
export const FILTERS = { B: 445, V: 551 };
export const tint = (nm: number, T: number): number => glow(nm, T) / glow(FILTERS.V, T);
const colours: Picture = {
  entries: ["colour-index"], title: "Compared with yellow, how much blue?", w: 360, h: 230, still: 0,
  alt: "Flux against wavelength for three stars that are equally bright through the filter V. Through the blue filter B, the hot star is brighter than Vega and the cool star much fainter.",
  caption: "All three stars are drawn equally bright through the yellow filter V. Through the blue filter B, the hot star gives more light than Vega, so its colour index is negative. Vega's own index is 0 by agreement, although it too gives more blue light than yellow. The cool star gives less, so its index is positive. The stars are drawn as black bodies, with Vega near 10,000 K.",
  draw() {
    const gx = 34, gy = 186, X = (nm: number): number => gx + (nm - 380) * 1.05, Y = (f: number): number => gy - 60 * f;
    let s = "";
    for (const [b, nm] of Object.entries(FILTERS)) s += area([[X(nm - 45), gy], [X(nm + 45), gy], [X(nm + 45), 26], [X(nm - 45), 26]], "pp-water") + text(X(nm), 20, sym(b)) + small(X(nm), gy + 18, `${nm} nm`);
    s += axes(gx, gy, 316, 168, sym("λ"), sym("F"));
    for (const [T, cls] of [[20000, "pp-a"], [10000, "pp-line pp-dash"], [4000, "pp-b"]] as const) s += path(range(402, 650, 60).map((nm) => [X(nm), Y(tint(nm, T))]), cls) + dot(X(FILTERS.B), Y(tint(FILTERS.B, T)), 4.5, `${cls.split(" ")[0]} pp-full`);
    return s + dot(X(FILTERS.V), Y(1), 4.5, "pp-line pp-full") + small(X(480), Y(tint(480, 20000)) - 14, "hot, 20,000 K", "start") + small(X(419), Y(tint(425, 10000)) + 34, "Vega") + small(X(470), Y(0.3), "cool, 4000 K", "start");
  },
};
export const PARALLAX = { a: 40, D: 170 };
const parallax: Picture = {
  entries: ["parallax-distance"], title: "A near star that seems to shift", w: 360, h: 206, still: 2, loop: 8,
  alt: "Earth circles the Sun at the distance a. The line of sight from Earth through a near star, at the distance D, sweeps to and fro across the distant stars. The angle at the near star between Sun and Earth, when Earth is furthest to the side, is p.",
  caption: "As Earth goes round the Sun, the near star seems to move to and fro against the distant stars on the right. The angle p is half of the whole shift. It is drawn enormously too large: even for the nearest star it is less than an arcsecond, 1/3600 of a degree.",
  draw(t) {
    const { a, D } = PARALLAX, x0 = 78, y0 = 92, w = (2 * Math.PI * t) / 8, ex = x0 + a * Math.cos(w), ey = y0 - a * Math.sin(w), sx = x0 + D, far = 332, hit = (x: number, y: number): number => y0 + ((y0 - y) * (far - sx)) / (sx - x);
    let s = box(314, 22, 36, 140, "pp-glass") + dot(x0, y0, a, "pp-thin") + line(x0, y0, sx, y0, "pp-line") + line(x0, y0, x0, y0 - a, "pp-c");
    for (const y of [y0 - a, y0 + a]) s += line(x0, y, far, hit(x0, y), "pp-thin pp-dash");
    for (const [x, y] of [[322, 36], [343, 50], [322, 90], [344, 108], [321, 140], [341, 151]] as const) s += dot(x, y, 1.8, "pp-line pp-full");
    s += line(ex, ey, far, hit(ex, ey), "pp-b") + dot(x0, y0, 9, "pp-block") + dot(ex, ey, 5, "pp-a pp-full") + dot(sx, y0, 6, "pp-b pp-full") + dot(far, hit(ex, ey), 5, "pp-b pp-full") + arc(sx, y0, 62, Math.PI - Math.atan(a / D), Math.PI, "pp-line");
    s += line(27, y0, x0 - 9, y0, "pp-thin pp-dash") + line(27, y0 - a, x0, y0 - a, "pp-thin pp-dash") + span(27, y0, 27, y0 - a, "") + text(12, y0 - a / 2 + 5, sym("a")) + span(x0, 164, sx, 164, sym("D"));
    return s + text(sx - 72, y0 - 24, sym("p")) + small(x0, y0 + 26, "Sun") + small(ex + (ex < x0 ? -8 : 8), ey - 9, "Earth", ex < x0 ? "end" : "start") + small(sx, y0 + 36, "near star") + small(354, 182, "distant stars", "end");
  },
};

// ---------- spectra ----------
export const LINES = { beta: 0.04, nm: [434, 486.1, 656.3] };
const orbiting: Picture = {
  entries: ["doppler-shift-light"], title: "Lines that move with the star", w: 360, h: 236, still: 1.5, loop: 6,
  alt: "A star goes round a circle, seen from above. Below, three dark lines in its spectrum move to longer wavelengths while the star moves away from us, and to shorter ones while it comes closer.",
  caption: "The dashed marks show the lines of hydrogen from a source at rest. When the star moves away from us, all lines shift to longer wavelengths, each in proportion to its own. When it comes closer, they shift the other way. Only the part v of its velocity along our line of sight counts. This star is drawn at up to 4% of the speed of light, far faster than most, to make the shift visible.",
  draw(t) {
    const w = (2 * Math.PI * t) / 6, cx = 120, cy = 62, R = 42, x = cx + R * Math.cos(w), y = cy - R * Math.sin(w), away = LINES.beta * Math.sin(w), X = (nm: number): number => 24 + (nm - 405) * 1.08, top = 150, low = 190;
    let s = dot(cx, cy, R, "pp-thin pp-dash") + dot(cx, cy, 3, "pp-line pp-full") + dot(x, y, 9, "pp-block") + vector(x, y, (-away / LINES.beta) * 46, 0, "pp-b", Math.abs(away) > 0.016 ? sym("v") : "") + arrow(250, cy, 330, cy, "pp-line") + small(290, cy - 10, "to us") + box(24, top, 312, low - top, "pp-glass") + box(24, top, 312, low - top, "pp-frame");
    for (const nm of LINES.nm) s += line(X(nm), top - 12, X(nm), low, "pp-thin pp-dash") + small(X(nm), top - 17, `${Math.round(nm)} nm`) + line(X(nm * (1 + away)), top, X(nm * (1 + away)), low, "pp-a pp-thick");
    const nm = LINES.nm[2]!, a = X(nm), b = X(nm * (1 + away));
    return s + (Math.abs(b - a) > 9 ? line(a, low + 10, b, low + 10, "pp-b") + line(a, low + 5, a, low + 15, "pp-line") + line(b, low + 5, b, low + 15, "pp-line") + text((a + b) / 2, low + 30, "Δλ".replace("λ", sym("λ"))) : "") + small(24, low + 20, "longer wavelength →", "start");
  },
};
/** Repeated counts of photons, drawn at random with the given average. */
export function counts(mean: number, k: number, seed: number): number[] {
  const next = chance(seed);
  return Array.from({ length: k }, () => { let c = 0, p = next(); while (p > Math.exp(-mean)) { p *= next(); c++; } return c; });
}
const noise: Picture = {
  entries: ["photon-counting-noise"], title: "Four times the light, half the scatter", w: 360, h: 216, still: 0,
  alt: "Two sets of twenty repeated photon counts, drawn as a part of their average. With 25 photons on average the points scatter widely, in a band of 20% each way. With 100 photons the band is 10% each way.",
  caption: "Each dot is one count of the light of the same steady star, divided by the average count. With 25 photons on average the typical spread σ is 5, which is 20%. With 100 photons it is 10, which is only 10%. About two dots in three lie within the shaded band.",
  draw() {
    const y0 = 104, k = 150;
    let s = "";
    [[25, 40, 4], [100, 204, 4]].forEach(([mean, x, seed]) => {
      const e = k / Math.sqrt(mean!);
      s += area([[x!, y0 - e], [x! + 148, y0 - e], [x! + 148, y0 + e], [x!, y0 + e]]) + line(x!, y0, x! + 148, y0, "pp-line") + counts(mean!, 20, seed!).map((c, i) => dot(x! + 7 + i * 7.05, y0 - k * (c / mean! - 1), 3, "pp-b pp-full")).join("") + text(x! + 74, 192, `${sym("λ")} = ${mean}`) + text(x! + 74, 210, `${sym("σ")} = ${Math.sqrt(mean!)}`);
    });
    return s + [-0.4, 0, 0.4].map((u) => small(34, y0 - k * u + 5, `${Math.round(100 + 100 * u)}%`, "end")).join("") + line(36, 26, 36, 176, "pp-thin") + line(196, 26, 196, 176, "pp-thin pp-dash");
  },
};
/** Peaks of the Planck function for 5800 K, per wavelength (nm) and per frequency (THz). */
export const PEAKS = { T: 5800, nm: (1e9 * PLANCK * LIGHT) / (4.965114 * BOLTZMANN * 5800), THz: (2.821439 * BOLTZMANN * 5800) / PLANCK / 1e12 };
const byFrequency = (THz: number, T: number): number => THz ** 3 / (Math.exp((PLANCK * THz * 1e12) / (BOLTZMANN * T)) - 1);
const twoWays: Picture = {
  entries: ["planck-function-wavelength", "planck-function-frequency"], title: "One glow, sorted in two ways", w: 360, h: 210, still: 0,
  alt: "The light of a black body of 5800 kelvin, drawn per wavelength on the left and per frequency on the right. The left curve peaks at 500 nanometres. On the right, light of 500 nanometres lies well past the peak.",
  caption: "Both curves show the same light, from a black body at 5800 K. The dot marks light of 500 nm in both. It is at the peak on the left, but not on the right. Equal steps in frequency are not equal steps in wavelength, so \"the colour at the peak\" depends on how you sort.",
  draw() {
    const gy = 166, T = PEAKS.T, green = LIGHT / PEAKS.nm / 1e3, L = (nm: number): [number, number] => [34 + nm * 0.074, gy - (128 * glow(nm, T)) / glow(PEAKS.nm, T)], R = (f: number): [number, number] => [212 + f * 0.112, gy - (128 * byFrequency(f, T)) / byFrequency(PEAKS.THz, T)];
    let s = axes(34, gy, 146, 150, sym("λ"), sym("B", "λ")) + axes(212, gy, 142, 150, sym("ν"), sym("B", "ν")) + path(range(60, 1850, 90).map(L), "pp-a") + path(range(5, 1180, 90).map(R), "pp-a");
    for (const [x, y] of [L(PEAKS.nm), R(green)]) s += line(x, gy, x, y, "pp-b pp-dash") + dot(x, y, 5, "pp-b pp-full") + small(x, gy + 18, "500 nm");
    const [px, py] = R(PEAKS.THz);
    return s + line(px, py, px, gy, "pp-thin pp-dash") + small(190 / 2 + 12, 204, "longer waves →") + small(283, 204, "shorter waves →");
  },
};

// ---------- light in a gas ----------
/** Ten targets that cover a fifth of a square, so the slice is a fifth of the mean free path. */
export const SLICE = { side: 130, k: 10, share: 0.2 };
export const targetRadius = Math.sqrt((SLICE.share * SLICE.side ** 2) / (SLICE.k * Math.PI));
export function targets(seed: number, k = SLICE.k): [number, number][] {
  const next = chance(seed), out: [number, number][] = [], m = targetRadius + 1.5;
  while (out.length < k) { const p: [number, number] = [m + next() * (SLICE.side - 2 * m), m + next() * (SLICE.side - 2 * m)]; if (out.every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 2 * targetRadius + 1)) out.push(p); }
  return out;
}
const slices: Picture = {
  entries: ["opacity-cross-section", "photon-mean-free-path", "thomson-cross-section"], title: "How much of the way is blocked?", w: 360, h: 210, still: 0,
  alt: "Left: a thin slice of gas seen along the light. Ten discs of area sigma cover a fifth of it. Right: five such slices from the side, together one mean free path l thick.",
  caption: "Each particle blocks light as if it were a disc of area σ. For a free electron, which scatters the light aside, that area is the Thomson cross-section σ_Th. In this thin slice the discs cover a fifth of the view, so a fifth of the light is stopped. The mean free path l is then as long as five slices. The opacity κ is the total area of the discs in one kilogram of gas.",
  draw() {
    const x0 = 14, y0 = 30, w = 28, X = 200;
    let s = box(x0, y0, 130, 130, "pp-water") + box(x0, y0, 130, 130, "pp-frame") + targets(4).map(([x, y]) => dot(x0 + x, y0 + y, targetRadius, "pp-block")).join("");
    for (let i = 0; i < 5; i++) s += box(X + i * w, y0, w, 130, "pp-water") + targets(4 + i).map(([x, y]) => line(X + i * w + 5 + (x / 130) * 18, y0 + y - targetRadius, X + i * w + 5 + (x / 130) * 18, y0 + y + targetRadius, "pp-line")).join("") + box(X + i * w, y0, w, 130, "pp-frame");
    for (const y of [54, 95, 136]) s += arrow(162, y, 194, y, "pp-b");
    const [px, py] = targets(4)[0]!;
    return s + text(x0 + px, y0 + py + 5, sym("σ")) + small(x0 + 65, 20, "one slice, face on") + small(X + 70, 20, "five slices, from the side") + small(178, 38, "light") + span(X, 176, X + 5 * w, 176, sym("l")) + small(x0 + 65, 180, "a fifth is covered");
  },
};
/** Gas whose density grows e² times along the path, with an optical depth of 4 in all. */
export const HAZE = { end: 4, grow: 2 };
export const depth = (u: number): number => (HAZE.end * (Math.exp(HAZE.grow * u) - 1)) / (Math.exp(HAZE.grow) - 1);
export const placeOf = (tau: number): number => Math.log(1 + (tau * (Math.exp(HAZE.grow) - 1)) / HAZE.end) / HAZE.grow;
const haze: Picture = {
  entries: ["optical-depth", "intensity-optical-depth"], title: "Counting mean free paths instead of metres", w: 360, h: 206, still: 0,
  alt: "A beam of light enters a gas that gets denser to the right. Marks for the optical depths 1 to 4 lie closer and closer together. The beam gets thinner: 37%, 14%, 5% and 2% of the light is left at the marks.",
  caption: "The gas gets denser to the right, so the steps of optical depth τ become shorter in metres. Yet each step lets the same share through, about 37%. The height of the band shows the intensity that is left. The gas gives off no light of its own here and scatters none into the beam.",
  draw() {
    const x0 = 62, W = 282, X = (u: number): number => x0 + W * u, top = 26, low = 152, y = 89, next = chance(8);
    let s = box(x0, top, W, low - top, "pp-water");
    for (let i = 0; i < 230; i++) { const q = placeOf(HAZE.end * ((i + 0.5) / 230)); s += dot(X(q), top + 4 + next() * (low - top - 8), 1.3, "pp-thin"); }
    const us = range(0, 1, 60), H = (u: number): number => 38 * Math.exp(-depth(u));
    s += area([[4, y - 38], ...us.map((u): [number, number] => [X(u), y - H(u)]), ...us.reverse().map((u): [number, number] => [X(u), y + H(u)]), [4, y + 38]], "pp-area-b") + path([[4, y - 38], ...range(0, 1, 60).map((u): [number, number] => [X(u), y - H(u)])], "pp-b") + path([[4, y + 38], ...range(0, 1, 60).map((u): [number, number] => [X(u), y + H(u)])], "pp-b");
    for (let k = 0; k <= 4; k++) s += line(X(placeOf(k)), top, X(placeOf(k)), low + 6, k ? "pp-line pp-dash" : "pp-line") + text(X(placeOf(k)), low + 22, String(k)) + small(X(placeOf(k)), low + 44, `${Math.round(100 * Math.exp(-k))}%`);
    return s + text(8, low + 22, `${sym("τ")} =`, "start") + small(8, low + 44, "left", "start") + small(X(0.02), 18, "thin gas", "start") + small(X(1), 18, "dense gas", "end");
  },
};
/** Intensity after an optical depth tau, for a source function of 1 everywhere. */
export const passed = (I0: number, tau: number): number => I0 * Math.exp(-tau) + (1 - Math.exp(-tau));
const transfer: Picture = {
  entries: ["radiative-transfer-equation", "thermal-slab-intensity"], title: "Light forgets where it came from", w: 360, h: 220, still: 0,
  alt: "Intensity against optical depth for three rays that enter a gas with a source function S. One starts brighter than S, one fainter and one from nothing. All three run towards S.",
  caption: "Light brighter than the source function S_ν fades towards it, and fainter light grows towards it. After an optical depth of a few, the start hardly matters. The lowest curve is a glowing cloud with no light behind it. If its atoms are in thermal equilibrium, S_ν is the Planck function B_ν. S_ν is the same everywhere here.",
  draw() {
    const gx = 44, gy = 176, X = (t: number): number => gx + 58 * t, Y = (I: number): number => gy - 74 * I;
    let s = axes(gx, gy, 304, 164, sym("τ"), sym("I", "ν")) + line(gx, Y(1), X(5), Y(1), "pp-line pp-dash") + text(gx - 7, Y(1) + 5, sym("S", "ν"), "end");
    for (const [I0, cls] of [[2, "pp-b"], [0.5, "pp-c pp-dots"], [0, "pp-a"]] as const) s += path(range(0, 5, 60).map((t) => [X(t), Y(passed(I0, t))]), cls) + dot(gx, Y(I0), 4.5, `${cls.split(" ")[0]} pp-full`);
    for (let t = 1; t <= 4; t++) s += line(X(t), gy - 3, X(t), gy + 3, "pp-line") + text(X(t), gy + 18, String(t));
    return s + small(X(0.75), Y(1.62), "bright light from behind", "start") + small(X(1.3), Y(0.42), "no light from behind", "start");
  },
};
/** Share of hydrogen that is ionised at temperature T with ne free electrons in each cubic metre: weights 1 and 2, 13.6 eV. */
export function ionised(T: number, ne: number): number {
  const r = (1 / ne) * ((9.1093837e-31 * BOLTZMANN * T) / (2 * Math.PI * HBAR ** 2)) ** 1.5 * Math.exp((-13.598 * 1.602176634e-19) / (BOLTZMANN * T));
  return r / (1 + r);
}
const ionisation: Picture = {
  entries: ["saha-equation-ground-state", "saha-equation"], title: "Hydrogen comes apart within a few thousand degrees", w: 360, h: 226, still: 0,
  alt: "Share of ionised hydrogen against temperature, for two densities of free electrons. Both curves rise from almost none to almost all within a few thousand kelvin. With a hundred times more free electrons the rise comes at a higher temperature.",
  caption: "Below the rise nearly every hydrogen atom keeps its electron. Above it nearly every one has lost it. The labels give the number of free electrons. Where they are crowded, ions catch them more often, so it takes more heat. The gas is in thermal equilibrium, with atoms and ions in their lowest state.",
  draw() {
    const gx = 50, gy = 176, X = (T: number): number => gx + (T - 5000) * 0.0285, Y = (x: number): number => gy - 128 * x;
    let s = axes(gx, gy, 302, 156, "", "") + text(48, 14, "share ionised", "start") + line(gx, Y(1), X(15000), Y(1), "pp-thin pp-dash") + line(gx, Y(0.5), X(15000), Y(0.5), "pp-thin pp-dash");
    for (const [ne, cls] of [[1e19, "pp-a"], [1e21, "pp-b pp-dash"]] as const) s += path(range(5000, 15000, 90).map((T) => [X(T), Y(ionised(T, ne))]), cls);
    for (const T of [6000, 8000, 10000, 12000, 14000]) s += line(X(T), gy - 3, X(T), gy + 3, "pp-line") + small(X(T), gy + 18, T.toLocaleString("en-GB"));
    for (const p of [0, 0.5, 1]) s += small(gx - 6, Y(p) + 5, `${100 * p}%`, "end");
    return s + text(200, 216, `temperature ${sym("T")} in K`) + small(X(8100), Y(0.68), "10¹⁹ per m³", "end") + small(X(11500), Y(0.36), "10²¹ per m³", "start");
  },
};
/** Stars of 1, 1.5 and 2 solar masses: luminosity from the fourth power, lifetime from fuel over luminosity (in 10⁹ years). */
export const BURNERS = [1, 1.5, 2].map((M) => ({ M, L: M ** 4, life: (10 * M) / M ** 4 }));
const tanks: Picture = {
  entries: ["main-sequence-lifetime", "mass-luminosity-relation"], title: "More fuel, but gone sooner", w: 360, h: 236, still: 0.5, loop: 6,
  alt: "Three tanks of fuel for stars of 1, 1.5 and 2 solar masses, as wide as their masses. The heaviest star's tank runs dry after 1.25 billion years, the middle one after 3 and the Sun's after 10.",
  caption: "Each tank is the fuel a star can use, as wide as its mass. A star of 2 solar masses has twice the Sun's fuel but shines 16 times as brightly, so the fuel lasts an eighth as long. The last row gives the lifetimes. This holds for stars on the main sequence, with luminosity growing as the fourth power of mass and staying steady. Both rules are rough.",
  draw(t) {
    const age = Math.min(12, 2 * t), y = 40, H = 116;
    let x = 28, s = text(180, 20, `${age.toFixed(1)} billion years`);
    for (const { M, L, life } of BURNERS) {
      const w = 50 * M, left = Math.max(0, 1 - age / life), c = x + w / 2;
      s += area([[x, y + H], [x + w, y + H], [x + w, y + H * (1 - left)], [x, y + H * (1 - left)]], "pp-area-b") + line(x, y + H * (1 - left), x + w, y + H * (1 - left), "pp-b") + box(x, y, w, H, "pp-frame") + (left > 0 ? "" : small(c, y + H / 2, "empty")) + text(c, y + H + 20, `${M === 1 ? "" : M} ${sym("M", "Sun")}`) + text(c, y + H + 42, `${L === 1 ? "" : Math.round(L)} ${sym("L", "Sun")}`) + small(c, y + H + 66, `${life.toPrecision(3).replace("2.96", "3").replace("10.0", "10")} billion y`);
      x += w + 40;
    }
    return s;
  },
};

// ---------- the balance inside a star ----------
export const LAYER = { below: 80, above: 50, weight: 30 };
const layer: Picture = {
  entries: ["hydrostatic-balance-star"], title: "What holds up a layer of a star", w: 360, h: 236, still: 0,
  alt: "Left: a star with a small block of gas at the distance r from the centre. Right: the block enlarged. The upward push from the gas below is as long as the downward push from above and the weight together.",
  caption: "The arrows are the forces on one block of gas inside the star. The gas below pushes up harder than the gas above pushes down, and the difference carries the weight. So the pressure P must rise towards the centre. Gravity here comes from the mass m inside the distance r.",
  draw() {
    const cx = 82, cy = 128, R = 70, r = 46, bx = 206, by = 88, w = 120, h = 40;
    const s = dot(cx, cy, R, "pp-block") + dot(cx, cy, r, "pp-thin pp-dash") + line(cx, cy, cx - r * Math.cos(0.5), cy + r * Math.sin(0.5), "pp-line") + dot(cx, cy, 3, "pp-line pp-full") + box(cx - 9, cy - r - 7, 18, 7, "pp-nut") + text(cx - 28, cy + 8, sym("r")) + text(cx + 18, cy + 20, sym("m"));
    return s + line(cx + 9, cy - r - 7, bx, by, "pp-thin") + line(cx + 9, cy - r, bx, by + h, "pp-thin") + box(bx, by, w, h, "pp-nut") + arrow(bx + 34, by + h + LAYER.below, bx + 34, by + h, "pp-a") + arrow(bx + 34, by - LAYER.above, bx + 34, by, "pp-c") + arrow(bx + 88, by + h / 2 - 5, bx + 88, by + h / 2 - 5 + LAYER.weight, "pp-b") + dot(bx + 88, by + h / 2 - 5, 3, "pp-b pp-full")
      + small(bx + 44, by + h + 58, "push of the gas", "start") + small(bx + 44, by + h + 73, "below", "start") + small(bx + 44, by - 36, "push of the gas", "start") + small(bx + 44, by - 21, "above", "start") + small(bx + 88, by + h + 22, "weight") + small(cx, 32, "the star");
  },
};
/** Masses of four shells of equal thickness in a star of even density, counted in balls of the innermost size. */
export const SHELLS = [1, 2, 3, 4].map((k) => k ** 3 - (k - 1) ** 3);
const onion: Picture = {
  entries: ["mass-inside-radius-star"], title: "Equal thickness, very unequal mass", w: 360, h: 216, still: 0,
  alt: "Half a star cut open, with four shells of equal thickness. Bars show their masses for an even density: 1, 7, 19 and 37 parts.",
  caption: "The four shells are equally thick, but each outer one has a far larger area, 4πr². With the same density everywhere, their masses are 1, 7, 19 and 37 parts, so the inner half of the radius holds only an eighth of the mass. A real star is much denser in the middle, so far more of its mass lies near the centre than these bars show.",
  draw() {
    const cx = 18, cy = 108, d = 24;
    let s = "";
    for (let k = 4; k >= 1; k--) s += area([[cx, cy], ...range(-90 * DEG, 90 * DEG, 40).map((a): [number, number] => [cx + k * d * Math.cos(a), cy - k * d * Math.sin(a)])], k % 2 ? "pp-block" : "pp-nut");
    SHELLS.forEach((m, i) => { const y = 34 + i * 44; s += text(cx + (i + 0.5) * d, cy + 5, String(i + 1)) + text(150, y + 14, String(i + 1)) + area([[172, y], [172 + 4 * m, y], [172 + 4 * m, y + 18], [172, y + 18]]) + box(172, y, 4 * m, 18, "pp-frame") + text(180 + 4 * m, y + 14, String(m), "start"); });
    return s + small(150, 20, "shell") + small(172, 20, "mass", "start") + line(172, 28, 172, 192, "pp-thin");
  },
};
/** Three boxes with 8 atomic mass units each: particles in all, and electrons among them. */
export const WEIGHTS = [{ name: "hydrogen atoms", all: 8, e: 0 }, { name: "ionised hydrogen", all: 16, e: 8 }, { name: "ionised helium", all: 6, e: 4 }];
const mix: Picture = {
  entries: ["mean-molecular-weight", "gas-pressure-star", "electron-density-star"], title: "The same mass in more or fewer pieces", w: 360, h: 220, still: 0,
  alt: "Three boxes with the same mass of gas. Eight hydrogen atoms are 8 particles. Ionised, they are 8 protons and 8 electrons, 16 particles. Two helium nuclei with 4 free electrons are 6 particles.",
  caption: "Each box holds 8 atomic mass units of gas. Split hydrogen has twice as many particles as whole atoms, so the mean mass per particle μ halves, and at the same temperature the pressure doubles. Counting only the free electrons gives μₑ: 8/8 = 1 for ionised hydrogen and 8/4 = 2 for ionised helium.",
  draw() {
    const spots: [number, number][] = [[16, 20], [45, 14], [80, 22], [28, 50], [62, 46], [82, 58], [18, 84], [54, 82]], loose: [number, number][] = [[32, 30], [62, 18], [93, 36], [10, 58], [46, 62], [74, 70], [36, 94], [86, 90]];
    let s = "";
    WEIGHTS.forEach(({ name, all }, i) => {
      const x = 12 + i * 118, y = 30, c = x + 51, e = (p: number, q: number): string => dot(x + p, y + q, 3, "pp-b pp-full");
      s += box(x, y, 102, 104, "pp-frame") + small(c, 20, name) + small(c, 156, `${all} particles`) + text(c, 178, `${sym("μ")} = ${["1", "1/2", "4/3"][i]}`);
      if (i === 0) for (const [p, q] of spots) s += dot(x + p, y + q, 10, "pp-thin") + dot(x + p, y + q, 4.5, "pp-a pp-full") + e(p + 9, q - 4);
      if (i === 1) spots.forEach(([p, q], k) => { s += dot(x + p, y + q, 4.5, "pp-a pp-full") + e(...loose[k]!); });
      if (i === 2) s += [[30, 34], [68, 72]].map(([p, q]) => dot(x + p! - 4, y + q!, 4.5, "pp-a pp-full") + dot(x + p! + 4, y + q!, 4.5, "pp-a pp-full") + dot(x + p!, y + q! - 6, 4.5, "pp-wheel") + dot(x + p!, y + q! + 6, 4.5, "pp-wheel")).join("") + e(74, 24) + e(20, 72) + e(88, 48) + e(40, 90);
    });
    return s + dot(18, 203, 4.5, "pp-a pp-full") + small(28, 208, "proton", "start") + dot(98, 203, 4.5, "pp-wheel") + small(108, 208, "neutron", "start") + dot(188, 203, 3, "pp-b pp-full") + small(197, 208, "electron", "start") + dot(280, 203, 9, "pp-thin") + small(294, 208, "one atom", "start");
  },
};
/** A slowly shrinking star of even density: radius and energies, in drawing units. */
export function shrinking(t: number): { R: number; Omega: number; K: number } {
  const R = 74 - 34 * Math.min(1, t / 5), Omega = -(74 / R) * 62;
  return { R, Omega, K: -Omega / 2 };
}
const contracting: Picture = {
  entries: ["virial-theorem-star", "gravitational-energy-uniform-sphere", "kelvin-helmholtz-time"], title: "A star that shrinks gets hotter", w: 360, h: 236, still: 6, loop: 6,
  alt: "A star shrinks slowly. Its gravitational energy, a bar below zero, grows downwards. Its kinetic energy, a bar above zero, is always half as long and grows too. The total energy sinks.",
  caption: "As the star slowly shrinks, its gravitational energy Ω sinks further below zero. Half of the energy set free becomes kinetic energy K, so the gas gets hotter. The other half leaves as light. That could keep the Sun shining for only about 30 million years. At each moment the star is almost in balance, and its particles are far slower than light.",
  draw(t) {
    const { R, Omega, K } = shrinking(t), y0 = 86, bar = (x: number, v: number, cls: string, label: string, name: string): string => area([[x, y0], [x + 36, y0], [x + 36, y0 - v], [x, y0 - v]], cls) + box(x, Math.min(y0, y0 - v), 36, Math.abs(v), "pp-frame") + text(x + 18, v > 0 ? y0 - v - 8 : y0 - v + 18, label) + (name ? small(x + 18, v > 0 ? y0 + 16 : y0 - 8, name) : "");
    const s = dot(88, 122, 74, "pp-thin pp-dash") + dot(88, 122, R, "pp-block") + line(88, 122, 88 + R, 122, "pp-line") + text(88 + R / 2, 115, sym("R")) + line(180, y0, 352, y0, "pp-line") + text(174, y0 + 5, "0", "end");
    return s + bar(192, K, "pp-area-b", sym("K"), "") + bar(248, Omega, "pp-area", sym("Ω"), "") + bar(304, K + Omega, "pp-area", `${sym("K")} + ${sym("Ω")}`, "") + small(88, 220, "dashed: before");
  },
};

// ---------- light on its way out ----------
export const WALK = { R: 88, l: 8.8 };
/** A random walk from the centre, with hops of equal length, up to the first point outside the star. */
export function walk(seed: number): [number, number][] {
  const next = chance(seed), out: [number, number][] = [[0, 0]];
  while (Math.hypot(...out[out.length - 1]!) < WALK.R) { const [x, y] = out[out.length - 1]!, a = 2 * Math.PI * next(); out.push([x + WALK.l * Math.cos(a), y + WALK.l * Math.sin(a)]); }
  return out;
}
export const HOPS = walk(48);
const drunk: Picture = {
  entries: ["photon-escape-time"], title: "The long way out of a star", w: 360, h: 216, still: 8, loop: 8,
  alt: "Light starts at the centre of a star and hops in random directions. After about a hundred hops, each a tenth of the radius long, it reaches the surface.",
  caption: `Each hop is a tenth of the radius, so a straight way out would take 10 hops. With a random turn after each one, it takes about 10 × 10 = 100 on average, and ${HOPS.length - 1} in this run. In a real star the hops are many billions of times shorter than the radius, so the delay is enormous. The drawing is flat, but the rule is the same in space.`,
  draw(t) {
    const f = Math.min(HOPS.length - 1, (t / 7) * (HOPS.length - 1)), i = Math.floor(f), a = HOPS[i]!, b = HOPS[Math.min(i + 1, HOPS.length - 1)]!, cx = 110, cy = 108, now: [number, number] = [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)], P = ([x, y]: [number, number]): [number, number] => [cx + x, cy - y];
    return dot(cx, cy, WALK.R, "pp-block") + dot(cx, cy, 3, "pp-line pp-full") + path([...HOPS.slice(0, i + 1), now].map(P), "pp-b") + dot(...P(now), 5, "pp-b pp-full") + text(284, 74, `${i} hops`) + span(284 - WALK.l / 2, 114, 284 + WALK.l / 2, 114, `${sym("l")}, one hop`, -1) + span(284 - WALK.R / 2, 166, 284 + WALK.R / 2, 166, `${sym("R")} = 10 ${sym("l")}`, -1);
  },
};
export const SLOPE = { hot: 90, cool: 54 };
const diffusion: Picture = {
  entries: ["radiative-diffusion"], title: "More light from the hot side", w: 360, h: 236, still: 0,
  alt: "Above, the energy density U of light falls from left to right. Two arrows cross a plane at x: a long one from the hotter side and a shorter one from the cooler side. A third arrow, their difference, points to the cooler side.",
  caption: "The light that crosses the plane at x started about one mean free path l away, on either side. More of it comes from the left, where the energy density U is higher. The net flow F is the small difference, which grows with the slope of U and with l. This holds when l is far shorter than the distance over which the temperature changes.",
  draw() {
    const gx = 36, gy = 122, xm = 186, l = 72, mid = (SLOPE.hot + SLOPE.cool) / 2, U = (x: number): number => mid + ((SLOPE.cool - SLOPE.hot) * (x - xm)) / (2 * l);
    let s = axes(gx, gy, 312, 112, sym("x"), sym("U")) + line(gx + 12, gy - U(gx + 12), 330, gy - U(330), "pp-a") + line(xm, 26, xm, 226, "pp-line pp-dash");
    for (const x of [xm - l, xm + l]) s += line(x, gy, x, gy - U(x), "pp-thin pp-dash") + dot(x, gy - U(x), 5, "pp-a pp-full");
    s += span(xm - l, gy + 12, xm, gy + 12, "") + span(xm, gy + 12, xm + l, gy + 12, "") + text(xm - l / 2, gy - 6, sym("l")) + text(xm + l / 2, gy - 6, sym("l"));
    return s + arrow(xm - SLOPE.hot / 2, 154, xm + SLOPE.hot / 2, 154, "pp-b") + arrow(xm + SLOPE.cool / 2, 180, xm - SLOPE.cool / 2, 180, "pp-c") + arrow(xm - (SLOPE.hot - SLOPE.cool) / 2, 208, xm + (SLOPE.hot - SLOPE.cool) / 2, 208, "pp-a pp-thick") + small(xm - 56, 159, "from the hot side", "end") + small(xm + 56, 185, "from the cool side", "start") + text(xm + 28, 213, `${sym("F")}, the difference`, "start");
  },
};
export const PUSH = { g: 80, share: [0.5, 1] };
const pushed: Picture = {
  entries: ["eddington-luminosity", "radiation-force-per-mass"], title: "Gravity against starlight", w: 360, h: 216, still: 0,
  alt: "Two stars of the same mass, each with gas at the distances r and 2r. At half the Eddington luminosity, gravity on the gas is twice the push of light at both distances. At the Eddington luminosity the two are equal at both distances.",
  caption: "The arrows are the forces on one kilogram of gas: gravity inwards and the push of light outwards. At twice the distance both are four times weaker, so their ratio stays the same. At the luminosity L_Edd they cancel everywhere. A star brighter than that blows its outer gas away. Both stars have the same mass, and the gas has the same opacity.",
  draw() {
    let s = "";
    PUSH.share.forEach((share, i) => {
      const y = 62 + i * 92, x0 = 32;
      s += dot(x0, y, 20, "pp-block") + text(x0 + 30, y - 36, `${sym("L")} = ${share < 1 ? "½ " : ""}${sym("L", "Edd")}`);
      for (const k of [1, 2]) { const x = x0 + 118 * k, g = PUSH.g / k ** 2; s += arrow(x, y, x - g, y, "pp-a", Math.min(9, g * 0.6)) + arrow(x, y, x + g * share, y, "pp-b", Math.min(9, g * share * 0.45)) + dot(x, y, 3, "pp-line pp-full"); }
      s += small(120, y - 11, "gravity") + small(168, y + 22, "light", "start");
    });
    return s + line(150, 180, 150, 188, "pp-thin") + line(268, 180, 268, 188, "pp-thin") + text(150, 206, sym("r")) + text(268, 206, `2${sym("r")}`) + small(32, 206, "star");
  },
};
/** Fall of temperature over the drawn height: of a lifted blob, and of the gas around it on the two sides. */
export const LIFT = { blob: 52, calm: 26, stirred: 82 };
const rising: Picture = {
  entries: ["adiabatic-temperature-gradient"], title: "Does a lifted blob of gas sink back or go on?", w: 360, h: 236, still: 0,
  alt: "Two graphs of height against temperature. On the left the gas around cools slowly with height, so a lifted blob is cooler than its surroundings and sinks back. On the right the gas around cools quickly, so the blob is warmer and rises on.",
  caption: "A blob that is lifted expands and cools along the dashed line, which is the gradient in the formula. It always takes on the pressure of the gas around it. So if it ends up cooler than that gas, it is denser and sinks back. If the gas around cools faster than the blob, the blob stays warmer and lighter and goes on rising. That is convection. No heat goes in or out of the blob on the way.",
  draw() {
    let s = "";
    [LIFT.calm, LIFT.stirred].forEach((fall, i) => {
      const gx = 26 + i * 178, gy = 186, x0 = gx + 122, y0 = gy - 14, H = 124, f = 0.72, bx = x0 - LIFT.blob * f, by = y0 - H * f, up = i ? -1 : 1;
      s += axes(gx, gy, 146, 160, sym("T"), "") + line(x0, y0, x0 - fall, y0 - H, "pp-a") + line(x0, y0, x0 - LIFT.blob, y0 - H, "pp-b pp-dash") + dot(x0, y0, 7, "pp-wheel") + dot(bx, by, 9, "pp-b pp-full") + arrow(bx, by + up * 11, bx, by + up * 38, "pp-c")
        + small(gx + 74, 226, i ? "warmer: rises on" : "cooler: sinks back") + small(i ? gx + 8 : gx + 144, i ? 132 : 38, i ? "gas" : "gas around", i ? "start" : "end") + (i ? small(gx + 8, 147, "around", "start") : "") + small(i ? gx + 104 : gx + 56, i ? 72 : 62, "blob", i ? "start" : "end");
    });
    return s + small(6, 18, "height", "start");
  },
};

// ---------- fusion ----------
export const HILL = { r0: 24, top: 150, E: 25 };
const hill: Picture = {
  entries: ["coulomb-barrier-tunnelling", "gamow-energy"], title: "Through the hill, not over it", w: 360, h: 226, still: 0,
  alt: "Energy against the distance between two nuclei. Their repulsion rises as a hill towards small distances and drops into a deep well at the very centre. A nucleus arrives from the right with an energy E far below the top. A dashed line leads on through the hill.",
  caption: "Two positive nuclei repel each other, so their energy rises as a hill when they come close. A nucleus with the energy E should turn back where its line meets the hill. Quantum mechanics gives it a tiny chance p to get through to the well, where the nuclear force acts. More charge means a higher hill and a larger Gamow energy. In the Sun the hill is far higher still compared with E.",
  draw() {
    const gx = 56, gy = 184, { r0, top, E } = HILL, V = (r: number): number => (top * r0) / r, turn = (top * r0) / E, X = (r: number): number => gx + r;
    return axes(gx, gy, 294, 172, sym("r"), "energy") + area([[X(r0), gy], ...range(r0, 280, 70).map((r): [number, number] => [X(r), gy - V(r)]), [X(280), gy]]) + path([[gx, gy + 30], [X(r0), gy + 30], [X(r0), gy - top], ...range(r0, 280, 70).map((r): [number, number] => [X(r), gy - V(r)])], "pp-a")
      + line(X(turn), gy - E, X(236), gy - E, "pp-thin") + arrow(X(236), gy - E, X(turn) + 6, gy - E, "pp-b") + line(X(turn), gy - E, X(r0) + 8, gy - E, "pp-b pp-dots") + arrow(X(r0) + 8, gy - E, X(3), gy - E, "pp-b") + dot(X(244), gy - E, 7, "pp-b pp-full") + line(X(turn), gy - E, X(turn), gy, "pp-thin pp-dash") + text(X(262), gy - E + 5, sym("E"), "start")
      + small(X(62), gy - 84, "hill of electric repulsion", "start") + small(X(turn) + 8, gy - E - 24, "turns back here,", "start") + small(X(turn) + 8, gy - E - 9, "nearly always", "start") + small(X(34), gy + 34, "well of the nuclear force", "start");
  },
};
/** Two protons at 10⁷ K, energies in keV. */
export const PROTONS = { EG: 489, kT: (BOLTZMANN * 1e7) / 1.602176634e-16 };
export const peak = Math.cbrt((PROTONS.EG * PROTONS.kT ** 2) / 4);
export const common = (E: number): number => Math.exp(-E / PROTONS.kT);
export const tunnel = (E: number): number => (E > 0 ? Math.exp(-Math.sqrt(PROTONS.EG / E)) : 0);
const window: Picture = {
  entries: ["gamow-peak-energy"], title: "Neither too slow nor too rare", w: 360, h: 230, still: 0,
  alt: "Three curves against energy for protons at ten million kelvin. The number of pairs falls steeply. The chance to tunnel rises. Their product is a hump with its peak at about 4.5 kiloelectronvolts.",
  caption: "Pairs of nuclei with a lot of energy are rare, and pairs with little energy hardly ever tunnel. The product of the two is a hump, and most fusion happens there. For two protons at ten million kelvin the peak is at about 4.5 keV, five times k_B T. Each curve has its own vertical scale: the hump is really minute.",
  draw() {
    const gx = 26, gy = 184, X = (E: number): number => gx + 23 * E, top = 14, H = 140, scale = common(peak) * tunnel(peak), hump = range(0, 13.4, 90).map((E): [number, number] => [X(E), gy - (100 * common(E) * tunnel(E)) / scale]);
    let s = area([...hump, [X(13.4), gy]], "pp-area-b") + axes(gx, gy, 322, 172, "", "") + path(range(0, 7, 60).map((E) => [X(E), gy - H * common(E)]), "pp-a pp-dash") + path(range(0, 13.4, 60).map((E) => [X(E), gy - (H * tunnel(E)) / tunnel(top)]), "pp-c pp-dots") + path(hump, "pp-b") + line(X(peak), gy, X(peak), gy - 100, "pp-thin pp-dash");
    for (const E of [0, 5, 10]) s += line(X(E), gy, X(E), gy + 5, "pp-line") + small(X(E), gy + 20, String(E));
    return s + text(X(peak), gy - 108, sym("E", "pk")) + small(X(1), gy - 134, "number of pairs", "start") + small(X(11), gy - 96, "chance to tunnel", "end") + text(X(11.2), gy + 40, `energy ${sym("E")} in keV`);
  },
};

// ---------- model stars and white dwarfs ----------
/** Solution of the Lane-Emden equation by small steps: pairs (ξ, θ) up to the surface, and ξ₁. */
export function laneEmden(n: number, h = 0.01): { pts: [number, number][]; edge: number; slope: number } {
  const f = (x: number, q: number, z: number): [number, number] => [z, x < 1e-9 ? -1 / 3 : -(Math.max(0, q) ** n) - (2 * z) / x], pts: [number, number][] = [[0, 1]];
  let x = 0, q = 1, z = 0;
  for (;;) {
    const a = f(x, q, z), b = f(x + h / 2, q + (h / 2) * a[0], z + (h / 2) * a[1]), c = f(x + h / 2, q + (h / 2) * b[0], z + (h / 2) * b[1]), d = f(x + h, q + h * c[0], z + h * c[1]), q2 = q + (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
    if (q2 <= 0) { const edge = x + (h * q) / (q - q2); return { pts: [...pts, [edge, 0]], edge, slope: z + ((edge - x) * a[1]) }; }
    z += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); q = q2; x += h; pts.push([x, q]);
  }
}
const profiles: Picture = {
  entries: ["lane-emden-equation", "polytrope-length-scale", "polytrope-mass"], title: "Where a model star ends", w: 360, h: 226, still: 0,
  alt: "Three curves of theta against xi. All start level at 1. The curve for n = 0 reaches zero at 2.45, the one for n = 1 at 3.14 and the one for n = 3 at 6.90.",
  caption: "Each curve is one model star, from its centre on the left to its surface, where θ reaches zero. All start at θ = 1 with no slope. A larger index n gives a longer tail: the star has a dense centre and a thin, wide outside. To get the radius, multiply the end point ξ₁ by the length scale of the star. The mass needs the same length scale and the density at the centre, and two numbers from the end of the curve: ξ₁ and how steeply the curve comes down there.",
  draw() {
    const gx = 34, gy = 182, X = (x: number): number => gx + 40 * x, Y = (q: number): number => gy - 146 * q;
    let s = axes(gx, gy, 318, 168, sym("ξ"), sym("θ")) + text(gx - 7, Y(1) + 6, "1", "end");
    for (const [n, cls, lx, ly] of [[0, "pp-b pp-dash", 0.72, 0.42], [1, "pp-c pp-dots", 2.98, 0.1], [3, "pp-a", 3.0, 0.45]] as const) { const { pts, edge } = laneEmden(n, 0.05); s += path(pts.map(([x, q]) => [X(x), Y(q)]), cls) + dot(X(edge), gy, 4.5, `${cls.split(" ")[0]} pp-full`) + small(X(edge) + [-6, 5, 0, 0][n]!, gy + 20, edge.toFixed(2)) + text(X(lx), Y(ly), `${sym("n")} = ${n}`, "start", "pp-on"); }
    return s + small(X(5), gy + 38, `the surface, ${sym("ξ", "1")}`);
  },
};
/** Momentum states of cold electrons in a slice: eight times the electrons in each cubic metre need twice the largest momentum. */
export const FILLED = { p: 38, cell: 9.5, crowd: 8 };
export const largest = FILLED.p * Math.cbrt(FILLED.crowd);
const seats: Picture = {
  entries: ["degeneracy-pressure", "fermi-energy-relativistic", "degeneracy-pressure-relativistic"], title: "Crowded electrons must be fast", w: 360, h: 226, still: 0,
  alt: "Two round groups of dots stand for filled momentum states of cold electrons. The right one, for eight times as many electrons per cubic metre, has twice the radius.",
  caption: "Each dot is a momentum that two electrons, with opposite spins, may have. The drawing is a flat slice through a ball of states. Cold electrons fill the ball from the middle, up to the largest momentum p. Eight times as many in each cubic metre need a ball twice as wide, so the fastest have twice the momentum. If they are near the speed of light, their energy E_F doubles too. They press outwards even at zero temperature: 32 times as hard if they are slow, 16 times if they are near the speed of light.",
  draw() {
    const cy = 100;
    let s = "";
    for (const [cx, R, label, name] of [[78, FILLED.p, sym("p"), `${sym("n")}`], [254, largest, `2${sym("p")}`, `8${sym("n")}`]] as const) {
      s += dot(cx, cy, R, "pp-water");
      for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = (i + 0.5) * FILLED.cell, y = (j + 0.5) * FILLED.cell; if (Math.hypot(x, y) < R - 1) s += dot(cx + x, cy + y, 1.7, "pp-line pp-full"); }
      s += dot(cx, cy, R, "pp-a") + arrow(cx, cy, cx + R, cy, "pp-b") + text(cx + R + 14, cy + 5, label) + text(cx, 214, `${name} per m³`);
    }
    return s;
  },
};
/** A cold white dwarf with 2 mass units per electron: mass in solar masses and radius in km, from the central value y (energy of the fastest electrons there, over their rest energy). */
export function dwarf(y: number): { M: number; R: number } {
  const h = 0.005, k = 1 / (y * y), g = (x: number, q: number, z: number): [number, number] => [z, (x < 1e-9 ? 1 / 3 : 1) * -(Math.max(0, q * q - k) ** 1.5) - (x < 1e-9 ? 0 : (2 * z) / x)];
  let x = 0, q = 1, z = 0;
  while (q * q > k && q > 0) { const a = g(x, q, z), b = g(x + h / 2, q + (h / 2) * a[0], z + (h / 2) * a[1]); x += h; q += h * b[0]; z += h * b[1]; }
  return { M: (1.456 * -x * x * z) / 2.01824, R: (3884 * x) / y };
}
const dwarfs: Picture = {
  entries: ["white-dwarf-mass-radius", "chandrasekhar-mass", "degeneracy-pressure-relativistic"], title: "The heavier, the smaller, up to a limit", w: 360, h: 236, still: 0,
  alt: "Radius against mass for white dwarfs. The dashed line of the simple rule falls slowly. The full curve falls faster and drops to zero at 1.456 solar masses. Three discs on it show sizes: the heavier the star, the smaller the disc.",
  caption: "More mass squeezes a white dwarf harder, so it is smaller. The dashed line is the rule R ∝ M^(−1/3), which holds while the electrons are slow. In heavier stars they come near the speed of light and press less than the rule expects. In this model the full curve then drops towards nothing at the Chandrasekhar mass, 1.456 solar masses. A real star collapses before that. The matter is cold, with two mass units per electron. The three discs are to scale with each other.",
  draw() {
    const gx = 48, gy = 190, X = (M: number): number => gx + 186 * M, Y = (km: number): number => gy - km * 0.0092, ys = [...range(0, 1, 46)].map((u) => 1.06 + 0.02 * u + 60 * u ** 5).map(dwarf), low = dwarf(1.002), c = low.R * Math.cbrt(low.M);
    const find = (M: number): { M: number; R: number } => { let a = 1.001, b = 80; for (let i = 0; i < 40; i++) { const m = Math.sqrt((a - 1) * (b - 1)) + 1; if (dwarf(m).M < M) a = m; else b = m; } return dwarf(a); };
    let s = path([...range(0.155, 1.5, 60)].map((M) => [X(M), Y(c / Math.cbrt(M))]), "pp-b pp-dash") + path([...ys.map(({ M, R }): [number, number] => [X(M), Y(R)]), [X(1.456), gy]], "pp-a") + line(X(1.456), 26, X(1.456), gy, "pp-line pp-dots");
    for (const M of [0.2, 0.6, 1.2]) { const d = find(M); s += dot(X(d.M), Y(d.R), d.R / 760, "pp-block"); }
    for (const M of [0.5, 1]) s += line(X(M), gy, X(M), gy + 5, "pp-line") + small(X(M), gy + 20, String(M));
    for (const km of [5000, 10000, 15000]) s += line(gx - 4, Y(km), gx, Y(km), "pp-line") + small(gx - 7, Y(km) + 5, String(km / 1000), "end");
    return s + axes(gx, gy, 304, 176, "", "") + text(X(1.456) - 7, 38, sym("M", "Ch"), "end") + small(54, 14, `${sym("R")} in 1000 km`, "start") + text(200, gy + 40, `mass ${sym("M")} in solar masses`) + small(X(0.95), Y(9800), "simple rule", "start");
  },
};

// Added 26 December 2026.
/** A model star of even density whose reactions fill the inner quarter of the radius evenly: L as a share of the whole, at r/R. */
export const CORE_SHARE = 0.25;
export const powerInside = (x: number): number => Math.min(1, (x / CORE_SHARE) ** 3);
const growing: Picture = {
  entries: ["luminosity-equation-star"], title: "Power is gathered in the core and passed on", w: 360, h: 240, still: 0,
  alt: "Above, a slice of a star from the centre to the surface. A band for the outward power widens inside the shaded core and keeps its width from there on. A thin shell in the core is marked r and d r. Below, the graph of L against r rises steeply through the core and is then level.",
  caption: "The band shows L, the power that flows outwards through the sphere of radius r. Each thin shell with reactions adds 4πr²ρε for each metre of its thickness dr, so L grows through the core and then stays the same up to the surface, where it leaves as light. In this simple model the density ρ and the heat release ε are even and the reactions stop at a quarter of the radius R; in a real star both fall off smoothly. No layer is heating up or cooling down.",
  draw() {
    const x0 = 38, y0 = 66, R = 280, a = 11 * DEG, core = CORE_SHARE * R, gy = 210, H = 62, half = (r: number): number => 6.5 * powerInside(r / R), wedge = (r: number): [number, number][] => [[x0, y0], ...range(-a, a, 16).map((u): [number, number] => [x0 + r * Math.cos(u), y0 - r * Math.sin(u)])], shell = (r: number): string => arc(x0, y0, r, -a, a, "pp-line");
    let s = area(wedge(R), "pp-water") + area(wedge(core), "pp-area-b") + arc(x0, y0, R, -a, a, "pp-ground") + line(x0, y0, x0 + R * Math.cos(a), y0 - R * Math.sin(a), "pp-thin") + line(x0, y0, x0 + R * Math.cos(a), y0 + R * Math.sin(a), "pp-thin");
    s += `<polygon points="${[...range(0, R + 6, 100).map((r): [number, number] => [x0 + r, y0 - half(r)]), [x0 + R + 6, y0 - 13], [x0 + R + 26, y0], [x0 + R + 6, y0 + 13], ...range(R + 6, 0, 100).map((r): [number, number] => [x0 + r, y0 + half(r)])].map(([x, y]) => `${x!.toFixed(1)},${y!.toFixed(1)}`).join(" ")}" class="pp-a pp-head"/>` + shell(48) + shell(57);
    s += span(x0, 94, x0 + 48, 94, "") + text(x0 + 24, 110, sym("r")) + line(x0 + 48, 76, x0 + 48, 94, "pp-thin pp-dots") + line(x0 + 57, 78, x0 + 57, 99, "pp-thin pp-dots") + text(x0 + 58, 114, `d${sym("r")}`) + small(20, 28, "reactions here", "start") + line(x0 + 30, 34, x0 + 38, y0 - 5, "pp-thin") + small(x0 + R - 14, 128, "surface", "end") + text(x0 + 176, y0 - 15, sym("L"));
    s += axes(x0, gy, 304, 84, sym("r"), sym("L")) + path([...range(0, core, 40), R].map((r): [number, number] => [x0 + r, gy - H * powerInside(r / R)]), "pp-a") + line(x0 + core, y0 + 16, x0 + core, gy, "pp-thin pp-dash") + line(x0 + R, gy, x0 + R, gy - H, "pp-thin pp-dash");
    return s + small(x0 + core, gy + 17, `¼${sym("R")}`) + small(x0 + R - 10, gy + 17, sym("R")) + small(x0 + 178, gy - H + 19, "the luminosity of the star");
  },
};
/** Thermal light: the pressure as a share of the energy density, and the factor for both at twice the temperature. */
export const HOTBOX = { U: 96, share: 1 / 3, twice: 2 ** 4 };
const boxed: Picture = {
  entries: ["radiation-energy-density", "radiation-pressure-thermal"], title: "A hot box full of light", w: 360, h: 216, still: 0,
  alt: "A closed box at the temperature T. Inside, wavy arrows run left and right, others up and down, and rings with dots and crosses stand for light towards and away from the reader. Arrows press on the right wall. Two bars show that the pressure is a third of the energy density.",
  caption: "Light in thermal equilibrium at the temperature T fills a hot closed space. Its energy in each cubic metre, U, depends only on T: twice as hot means sixteen times as much. Light carries momentum, so it presses on the walls with the pressure P_rad. Picture it as three equal parts that fly along the three directions of space: only one part presses on any one pair of walls, so P_rad is a third of U.",
  draw() {
    const x = 12, y = 30, w = 168, h = 148, wave = (cx: number, cy: number, up: boolean, cls: string): string => { const q = (u: number, v: number): [number, number] => (up ? [cx + v, cy + u] : [cx + u, cy + v]); return path(range(-13, 13, 40).map((u) => q(u, 3.5 * Math.sin((u * Math.PI) / 6.5))), cls) + arrow(...q(12, 0), ...q(21, 0), cls, 8) + arrow(...q(-12, 0), ...q(-21, 0), cls, 8); };
    let s = box(x - 6, y - 6, w + 12, h + 12) + box(x, y, w, h, "pp-nut") + text(x + w / 2, 17, `hot walls, ${sym("T")}`);
    for (const [p, q] of [[36, 24], [84, 62], [36, 100], [98, 134]] as const) s += wave(x + p, y + q, false, "pp-b");
    for (const [p, q] of [[88, 28], [22, 62], [82, 98], [128, 74]] as const) s += wave(x + p, y + q, true, "pp-a");
    [[120, 22], [50, 48], [56, 124], [112, 112]].forEach(([p, q], i) => { const X = x + p!, Y = y + q!; s += dot(X, Y, 7, "pp-c") + (i % 2 ? line(X - 4, Y - 4, X + 4, Y + 4, "pp-c") + line(X - 4, Y + 4, X + 4, Y - 4, "pp-c") : dot(X, Y, 2, "pp-c pp-full")); });
    for (const q of [22, 50, 98, 126]) s += arrow(x + w - 22, y + q, x + w, y + q, "pp-b", 8);
    s += text(194, y + h / 2 + 5, sym("P", "rad"), "start");
    const bx = 246, U = HOTBOX.U;
    s += text(bx, 46, sym("U"), "start") + box(bx, 54, U, 16, "pp-area") + box(bx, 54, U, 16, "pp-frame") + line(bx + U / 3, 54, bx + U / 3, 70, "pp-line") + line(bx + (2 * U) / 3, 54, bx + (2 * U) / 3, 70, "pp-line");
    s += text(bx, 126, `${sym("P", "rad")} = ⅓${sym("U")}`, "start") + box(bx, 134, U * HOTBOX.share, 16, "pp-area-b") + box(bx, 134, U * HOTBOX.share, 16, "pp-frame");
    return s + text(180, 207, `at twice ${sym("T")}: both ${HOTBOX.twice} times as large`);
  },
};
/** Two layers of gas that pass the same power: how strongly each blocks light, and how far T falls across it. */
export const BLOCKING = [{ block: 1, fall: 24, step: 26, dots: 10 }, { block: 2, fall: 48, step: 13, dots: 20 }];
const steeper: Picture = {
  entries: ["radiative-temperature-gradient"], title: "More blocking needs a steeper fall", w: 360, h: 236, still: 0,
  alt: "Two kinds of gas, drawn one above the other, with the same power L passing to the right. The lower one has twice as many dots, and light zigzags through it in steps half as long. Beside them, the temperature falls twice as steeply in the lower gas.",
  caption: "The drawing compares two kinds of gas at the same place in a star: the same power L passes through both, at the same distance r from the centre and the same temperature T, from the deeper side on the left to the outer side on the right. The lower gas blocks light twice as strongly, through its density ρ or its opacity κ_R, so light goes only half as far between two collisions, and T must fall twice as steeply. The steps of the light are drawn enormously too long. Light alone carries the energy here: if the fall gets too steep, the gas begins to churn, and the formula no longer holds.",
  draw() {
    let s = "";
    BLOCKING.forEach(({ block, fall, step, dots }, i) => {
      const x = 12, y = 26 + i * 112, w = 160, h = 72, rnd = chance(5 + i), gx = 240, gy = y + h;
      s += box(x, y, w, h, "pp-water") + small(x, y - 8, i ? "blocks twice as strongly" : "clear gas", "start");
      for (let k = 0; k < dots; k++) { const c = i ? 7 : 5, r = Math.floor(k / c); s += dot(x + (w * ((k % c) + 0.2 + 0.6 * rnd())) / c, y + (h * (r + 0.2 + 0.6 * rnd())) / (i ? 3 : 2), 2.6, "pp-thin pp-full"); }
      const pts: [number, number][] = [[x, y + h / 2]];
      for (let k = 0; k < 400 && pts.at(-1)![0] < x + w; k++) { const [p, q] = pts.at(-1)!, a = 2 * Math.PI * rnd(), b: [number, number] = [p + step * Math.cos(a), q + step * Math.sin(a)]; if (b[0] > Math.max(x, p - (i ? 5 : 8)) && Math.abs(b[1] - y - h / 2) < h / 2 && b[1] > y + 6 && b[1] < y + h - 6) pts.push(b); }
      const [e, g] = pts.slice(-2) as [[number, number], [number, number]]; pts[pts.length - 1] = [x + w, e[1] + ((g[1] - e[1]) * (x + w - e[0])) / (g[0] - e[0])];
      s += path(pts, "pp-b") + arrow(x + w + 4, y + h / 2, x + w + 38, y + h / 2, "pp-a pp-thick", 12) + text(x + w + 18, y + h / 2 - 11, sym("L"));
      s += axes(gx, gy, 112, 82, sym("r"), sym("T")) + line(gx, gy - 64, gx + 96, gy - 64 + fall, "pp-a") + line(gx, gy - 64, gx + 96, gy - 64, "pp-thin pp-dash") + span(gx + 96, gy - 64, gx + 96, gy - 64 + fall, "") + small(gx + 6, gy - 6, block > 1 ? "2 × the fall" : "the fall", "start");
    });
    return s + small(12, 226, "deeper", "start") + small(172, 226, "further out", "end");
  },
};
/** The tube that one nucleus sweeps in a second, and the targets whose centres lie in it, for the densities n₂ and 2n₂. */
export const TUBE = { len: 116, r: 17, w: 160, h: 112, hits: [3, 6] };
export function struck(k: number): { x: number; y: number; hit: boolean }[] {
  const rnd = chance(k * 7 + 2), { len, r, w, h, hits } = TUBE, inside = hits[k]!, all = Math.round((inside * w * h) / (2 * r * len)), out: { x: number; y: number; hit: boolean }[] = [];
  for (let i = 0, tries = 0; i < all && tries < 9000; tries++) {
    const hit = i < inside, x = hit ? 48 + (len - 44) * ((i + 0.3 + 0.4 * rnd()) / inside) : 7 + (w - 14) * rnd(), y = hit ? h / 2 + (r - 7) * (i % 2 ? 1 : -1) * (0.4 + 0.6 * rnd()) : 7 + (h - 14) * rnd();
    if (!hit && Math.abs(y - h / 2) < r + 7 && x < len + 40) continue;
    if (out.every((o) => Math.hypot(o.x - x, o.y - y) > 13)) { out.push({ x, y, hit }); i++; }
  }
  return out;
}
const tube: Picture = {
  entries: ["nuclear-reaction-rate-density"], title: "Count the targets in the tube", w: 360, h: 222, still: 0,
  alt: "Two panels. In each, a nucleus with an arrow v enters a tube with the end face sigma. Open dots, the targets, are scattered around. In the left panel three lie inside the tube and are ringed. In the right one, with twice as many targets, six are ringed.",
  caption: "In one second, a nucleus of the first kind that moves at the speed v relative to the nuclei of the second kind hits every one of them whose centre lies in a tube of cross-section σ and length v × 1 s. Their number is n_2 times σv, so twice the density n_2 gives twice the hits. With n_1 such nuclei in each cubic metre, the rate r_12 is n_1 times n_2 times the average of σv over all pairs, the k with a bar. The two kinds are different, and the tube is drawn enormously too wide.",
  draw() {
    const { len, r, w, h } = TUBE, y = 30;
    return [0, 1].map((k) => {
      const x = 10 + k * 180, cy = y + h / 2, a = x + 16, b = a + len, face = (cx: number, cls: string): string => area(range(0, 2 * Math.PI, 30).map((u): [number, number] => [cx + 6 * Math.cos(u), cy + r * Math.sin(u)]), cls);
      let s = box(x, y, w, h, "pp-frame") + area([[a, cy - r], [b, cy - r], [b, cy + r], [a, cy + r]]) + line(a, cy - r, b, cy - r, "pp-a") + line(a, cy + r, b, cy + r, "pp-a") + face(b, "pp-area-b") + path(range(0, 2 * Math.PI, 30).map((u): [number, number] => [b + 6 * Math.cos(u), cy + r * Math.sin(u)]), "pp-b");
      for (const o of struck(k)) s += dot(x + o.x, y + o.y, 3.4, "pp-wheel") + (o.hit ? dot(x + o.x, y + o.y, 6.6, "pp-b") : "");
      s += dot(a, cy, 5.5, "pp-a pp-full") + arrow(a + 6, cy, a + 27, cy, "pp-a", 8) + text(b + 17, cy + 5, sym("σ"), "middle", "pp-on") + text(x + w / 2, 19, k ? `density 2${sym("n", "2")}` : `density ${sym("n", "2")}`) + span(a, y + h + 12, b, y + h + 12, "") + text((a + b) / 2, y + h + 31, `${sym("v")} × 1 s`);
      return s + text(x + w / 2, 208, k ? "6 hits in one second" : "3 hits in one second");
    }).join("");
  },
};
/** Power of the temperature in a fusion rate, and the rate itself up to a factor, for a Gamow energy and a temperature in keV. */
export const power = (EG: number, kT: number): number => Math.cbrt(EG / (4 * kT)) - 2 / 3;
export const fusionRate = (EG: number, kT: number): number => kT ** (-2 / 3) * Math.exp(-3 * Math.cbrt(EG / (4 * kT)));
/** Gamow energies in keV by the source's rule Z₁²Z₂²A × 979 keV (record gamow-energy): two protons, and a proton with nitrogen-14. */
export const HEATED = { kT: (BOLTZMANN * 1.5e7) / 1.602176634e-16, up: 1.1, pairs: [979 / 2, (49 * 14 * 979) / 15] };
const touchy: Picture = {
  entries: ["fusion-temperature-exponent"], title: "Ten per cent hotter", w: 360, h: 236, still: 0,
  alt: "Two pairs of bars. For two protons, the rate at a temperature ten per cent higher is 1.4 times as high. For a proton and a nitrogen nucleus it is 6.4 times as high.",
  caption: "Each first bar is the rate of one reaction at 15 million kelvin, set to 1. The second bar is its rate in gas that is 10% hotter. Nitrogen-14 has seven times the charge of a proton and is much heavier, so the Gamow energy E_G is about 90 times as large, the power n is about 20 instead of 4, and the rate grows far more. The gas is in thermal equilibrium, neither reaction has a resonance, and n itself falls slowly as the gas gets hotter.",
  draw() {
    const gy = 196, u = 20, { kT, up, pairs } = HEATED;
    let s = line(14, gy, 346, gy, "pp-line");
    pairs.forEach((EG, i) => {
      const x = 32 + i * 176, k = fusionRate(EG, kT * up) / fusionRate(EG, kT), bar = (p: number, v: number, cls: string): string => box(p, gy - u * v, 44, u * v, cls) + box(p, gy - u * v, 44, u * v, "pp-frame");
      s += bar(x, 1, "pp-area") + bar(x + 74, k, "pp-area-b") + text(x + 22, gy - u - 8, "1") + text(x + 96, gy - u * k - 8, `× ${k.toFixed(1)}`) + small(x + 22, gy + 18, "15 million K") + small(x + 96, gy + 34, "10% hotter") + text(x - 18, 18, i ? "proton and nitrogen" : "two protons", "start") + text(x - 18, 40, `${sym("n")} ≈ ${power(EG, kT) > 10 ? Math.round(power(EG, kT)) : power(EG, kT).toFixed(1)}`, "start");
    });
    return s;
  },
};

export const STARS: Picture[] = [
  spreading, output, steps, modulus, colours, parallax, orbiting, noise, twoWays, slices, haze, transfer, ionisation, tanks,
  layer, onion, mix, contracting, drunk, diffusion, pushed, rising, hill, window, profiles, seats, dwarfs,
  growing, boxed, steeper, tube, touchy,
];
