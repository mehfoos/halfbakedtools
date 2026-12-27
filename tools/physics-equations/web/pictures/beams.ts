// Drawings: polarisation, interference, laser beams and fibres.
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type P = [number, number];
const TAU = 2 * Math.PI;
/** The curve y = f(x) between two places, drawn about the level mid. */
const wave = (x1: number, x2: number, mid: number, f: (x: number) => number, cls: string, k = 96): string => path(range(x1, x2, k).map((x): P => [x, mid - f(x)]), cls);
/** An arrowhead alone, at (x, y), pointing towards the angle a. */
const head = (x: number, y: number, a: number, cls: string): string => arrow(x - 4 * Math.cos(a), y + 4 * Math.sin(a), x, y, cls, 9);
/** A line through (x, y) with a head at both ends: light that swings to and fro along one direction. */
const both = (x: number, y: number, r: number, a: number, cls: string): string => line(x - (r - 6) * Math.cos(a), y + (r - 6) * Math.sin(a), x + (r - 6) * Math.cos(a), y - (r - 6) * Math.sin(a), cls) + head(x + r * Math.cos(a), y - r * Math.sin(a), a, cls.replace(/ pp-(dash|dots)/, "")) + head(x - r * Math.cos(a), y + r * Math.sin(a), a + Math.PI, cls.replace(/ pp-(dash|dots)/, ""));
/** The outline of a lens: two round faces of radius R whose tips lie one thickness d apart. */
function lens(x: number, y: number, R: number, d: number, half: number): string {
  const v = range(-Math.PI / 2, Math.PI / 2, 40).map((u) => half * Math.sin(u)), w = (q: number): number => d / 2 - R + Math.sqrt(R * R - q * q), pts = [...v.map((q): P => [x + w(q), y + q]), ...v.reverse().map((q): P => [x - w(q), y + q])];
  return area(pts, "pp-glass") + path([...pts, pts[0]], "pp-line");
}

// ---------- reflection at a boundary ----------
/** The four field ratios of Fresnel for light that goes from index n1 to n2 at the angle a. */
export function fresnel(a: number, n1: number, n2: number): { rs: number; rp: number; ts: number; tp: number; Ts: number; Tp: number } {
  const b = Math.asin((n1 * Math.sin(a)) / n2), c = Math.cos(a), d = Math.cos(b), s = n1 * c + n2 * d, p = n1 * d + n2 * c, k = (n2 * d) / (n1 * Math.max(c, 1e-9));
  return { rs: (n1 * c - n2 * d) / s, rp: (n2 * c - n1 * d) / p, ts: (2 * n1 * c) / s, tp: (2 * n1 * c) / p, Ts: k * ((2 * n1 * c) / s) ** 2, Tp: k * ((2 * n1 * c) / p) ** 2 };
}
const ratios: Picture = {
  entries: ["fresnel-reflection-s", "fresnel-reflection-p", "fresnel-transmission-s", "fresnel-transmission-p"], title: "How much of the field turns back at glass", w: 360, h: 240, still: 0,
  alt: "Four curves against the angle of incidence from 0 to 90 degrees. Two for the field that gets through start at 0.8 and fall to 0. The two for the reflected field start at minus 0.2 and plus 0.2 and both end at minus 1. The second one crosses zero at 56 degrees.",
  caption: "The field that is reflected (r) or gets through (t), divided by the arriving field, for light going from air into glass with index 1.5. The small letter s marks light whose electric field points along the surface, and p marks light whose field lies in the plane of the rays. At the dot, Brewster's angle, nothing of the p kind is reflected. At 0° the two kinds are the same. There r_s and r_p differ in sign only because the direction of the reflected field is counted differently.",
  draw() {
    const gx = 44, y0 = 116, px = 3.1, k = 92, at = (f: "rs" | "rp" | "ts" | "tp", cls: string): string => path(range(0, 90, 90).map((d): P => [gx + d * px, y0 - k * fresnel(d * DEG, 1, 1.5)[f]]), cls), b = Math.atan(1.5) / DEG;
    let s = arrow(gx, y0, gx + 306, y0, "pp-thin", 7) + arrow(gx, y0 + k + 4, gx, 12, "pp-thin", 7);
    for (const v of [1, 0.8, 0, -1]) s += line(gx - 4, y0 - k * v, gx, y0 - k * v, "pp-line") + text(gx - 8, y0 - k * v + 5, String(v).replace("-", "−"), "end", "pp-small");
    for (const d of [30, 60, 90]) s += line(gx + d * px, y0 - 3, gx + d * px, y0 + 3, "pp-line") + text(gx + d * px, y0 + k + 22, `${d}°`, "middle", "pp-small");
    s += line(gx, y0 + k + 4, gx + 90 * px, y0 + k + 4, "pp-thin") + text(gx, y0 + k + 22, "0°", "middle", "pp-small");
    s += at("ts", "pp-a pp-dash") + at("tp", "pp-a") + at("rs", "pp-b pp-dash") + at("rp", "pp-b") + dot(gx + b * px, y0, 5, "pp-b pp-full");
    return s + text(gx + 232, y0 - 50, sym("t", "p"), "start") + text(gx + 176, y0 - 44, sym("t", "s"), "end") + text(gx + 120, y0 + 46, sym("r", "s")) + text(gx + 60, y0 - 24, sym("r", "p")) + text(gx + 306, y0 - 8, sym("θ", "i")) + text(gx + b * px - 8, y0 + 19, "56°", "middle", "pp-small pp-on");
  },
};
const shares: Picture = {
  entries: ["reflected-power-share", "transmitted-power-share", "reflected-and-transmitted-power"], title: "Where the power goes", w: 360, h: 206, still: 0,
  alt: "Two square graphs against the angle of incidence, one for each polarisation. Each square is split by a curve into a small part R at the top and a large part T below it. The two always fill the whole height. In the right one R vanishes near 56 degrees.",
  caption: "The height of each part is a share of the power: what is not reflected (R) gets through (T), so the two fill the whole. In the left graph the electric field points along the surface; in the right one it lies in the plane of the rays, and there R is zero at one angle, Brewster's angle. Straight on, a field ratio of 0.2 means that only 4% of the power is reflected. Drawn for light going from air into glass with index 1.5.",
  draw() {
    return (["rs", "rp"] as const).map((f, i) => {
      const x = 40 + i * 168, y = 150, w = 135, h = 118, edge = range(0, 90, 60).map((d): P => [x + (d * w) / 90, y - h * (1 - fresnel(d * DEG, 1, 1.5)[f] ** 2)]);
      let s = area([[x, y], ...edge, [x + w, y]]) + area([[x, y - h], ...edge, [x + w, y - h]], "pp-area-b") + path(edge, "pp-a") + box(x, y - h, w, h, "pp-frame");
      for (const d of [0, 30, 60, 90]) s += line(x + (d * w) / 90, y, x + (d * w) / 90, y + 4, "pp-line") + text(x + (d * w) / 90, y + 19, `${d}°`, "middle", "pp-small");
      return s + (i ? "" : text(x - 7, y - h + 9, "1", "end", "pp-small") + text(x - 7, y + 4, "0", "end", "pp-small")) + text(x + w / 2, y - 50, sym("T")) + text(x + w - 10, y - h + 18, sym("R")) + text(x + w / 2, 20, i ? "field in the plane" : "field along surface", "middle", "pp-small") + text(x + w / 2, y + 40, sym("θ", "1"));
    }).join("");
  },
};
export const HEAD_ON = [{ n1: 1, n2: 2, r: -1 / 3, t: 2 / 3 }, { n1: 2, n2: 1, r: 1 / 3, t: 4 / 3 }];
const straight: Picture = {
  entries: ["normal-incidence-reflection", "normal-incidence-transmission"], title: "Light that arrives straight on", w: 360, h: 236, still: 0.2, loop: 1.6,
  alt: "Two rows, each with a boundary in the middle. In the upper row a wave goes from air into a denser material: the passing wave is lower and shorter, and the small reflected one is upside down at the boundary. In the lower row it goes the other way: the passing wave is higher than the arriving one, and the reflected one is not turned over.",
  caption: "Top: from air into a clear material with index 2. The reflected field is a third as strong and turned over. Bottom: out of the same material. The reflection is not turned over, and the field outside is larger than the arriving one. That gives no extra power, because the same field carries less power in air. At the boundary the arriving and the reflected wave, drawn apart here, add up to the passing one.",
  draw(t) {
    const x0 = 180, w = (TAU * t) / 1.6, A = 17, k = TAU / 72;
    return HEAD_ON.map(({ n1, n2, r, t: q }, i) => {
      const y = 52 + i * 118, u = (x: number): number => k * (x - x0);
      return box(i ? 0 : x0, i * 118, x0, 118, "pp-glass") + line(x0, i * 118, x0, i * 118 + 118, "pp-ground") + wave(8, x0, y, (x) => A * Math.cos(n1 * u(x) - w), "pp-a") + wave(x0, 352, y, (x) => A * q * Math.cos(n2 * u(x) - w), "pp-c") + wave(8, x0, y + 48, (x) => A * r * Math.cos(n1 * u(x) + w), "pp-b")
        + arrow(18, y - 36, 48, y - 36, "pp-a") + text(54, y - 31, "arriving", "start", "pp-small") + arrow(194, y - 36, 224, y - 36, "pp-c") + text(230, y - 31, `passing, ${sym("t")} = ${i ? "4/3" : "2/3"}`, "start", "pp-small") + arrow(48, y + 28, 18, y + 28, "pp-b") + text(54, y + 33, `reflected, ${sym("r")} = ${i ? "1/3" : "−1/3"}`, "start", "pp-small") + text(346, y + 54, `index ${n2}`, "end", "pp-small");
    }).join("") + line(0, 118, 360, 118, "pp-line");
  },
};
/** Total reflection at 45° in glass with index 1.5: wave numbers in units of k₀. */
export const LEAK = { n: 1.5, a: 45 * DEG, kx: 1.5 * Math.sin(45 * DEG), decay: Math.sqrt((1.5 * Math.sin(45 * DEG)) ** 2 - 1) };
const leak: Picture = {
  entries: ["evanescent-wave"], title: "The field behind a perfect reflection", w: 360, h: 236, still: 0, loop: 1.6,
  alt: "A ray inside glass meets the surface and is reflected completely. In the air above, a wave runs along the surface. Drawn at three distances from it, the wave gets much lower with each step. A curve on the right shows the same fall.",
  caption: "All the light goes back into the glass, yet the electric field does not stop at the surface. Each wavy line shows the field at one distance z. It runs along the surface but dies away outwards. From one line to the next, 37% of it is left. Drawn to scale for glass with index 1.5 and a ray at 45°. One such step is then a little less than half a wavelength of the light in air.",
  draw(t) {
    const k0 = TAU / 84, y0 = 150, D = 1 / (LEAK.decay * k0), A = 24, gx = 270;
    let s = box(0, y0, 360, 86, "pp-glass") + line(0, y0, 360, y0, "pp-line");
    for (const i of [0, 1, 2]) s += (i ? line(14, y0 - i * D, 236, y0 - i * D, "pp-thin pp-dash") : "") + wave(14, 236, y0 - i * D, (x) => A * Math.exp(-i) * Math.cos(LEAK.kx * k0 * (x - 125) - (TAU * t) / 1.6), i ? "pp-a" : "pp-a pp-thick");
    s += arrow(55, 224, 92, 187, "pp-b") + line(85, 194, 125, y0 + 4, "pp-b") + line(125, y0 + 4, 199, 228, "pp-b") + arrow(125, y0 + 4, 170, y0 + 49, "pp-b");
    s += arrow(gx, y0, gx, 22, "pp-thin", 7) + path(range(0, 120, 40).map((z): P => [gx + 66 * Math.exp(-z / D), y0 - z]), "pp-a") + [0, 1, 2].map((i) => dot(gx + 66 * Math.exp(-i), y0 - i * D, 3.5, "pp-a pp-full")).join("");
    return s + text(gx - 9, 32, sym("z"), "end") + text(gx + 68, y0 - 14, sym("E", "0")) + text(gx + 32, y0 - D - 8, sym("E")) + text(14, 24, "air", "start") + text(14, 212, "glass", "start") + text(250, 196, "all reflected", "middle", "pp-small");
  },
};

// ---------- interference ----------
export const BEAMS_OF = [{ I1: 5, I2: 5, V: 1 }, { I1: 9, I2: 1, V: 0.6 }];
const contrast: Picture = {
  entries: ["two-beam-interference", "fringe-visibility", "visibility-two-beams"], title: "Equal beams make the clearest lines", w: 360, h: 230, still: 0,
  alt: "Two graphs of brightness against phase difference. For two equal beams the curve swings from zero to twice the dashed middle line. For beams of strengths 9 to 1 it swings about the same middle line, but only between 0.4 and 1.6 times that level.",
  caption: "The intensity where two beams overlap, against how far they are out of step. The dashed line is the plain sum of the two, the same in both graphs. Equal beams cancel completely in the dark places, so the visibility V is 1. If one beam is nine times as intense as the other, the dark places are not black, and V is 0.6. The phase difference at each place must stay steady.",
  draw() {
    return BEAMS_OF.map(({ I1, I2, V }, i) => {
      const x = 36 + i * 178, y = 168, w = 126, k = 6.2, I = (p: number): number => I1 + I2 + 2 * Math.sqrt(I1 * I2) * Math.cos(p), pts = range(0, 2 * TAU, 96).map((p): P => [x + (p / (2 * TAU)) * w, y - k * I(p)]), top = y - k * I(0), low = y - k * I(Math.PI);
      let s = area([[x, y], ...pts, [x + w, y]]) + arrow(x, y, x + w + 12, y, "pp-thin", 7) + arrow(x, y, x, 26, "pp-thin", 7) + line(x, y - k * 10, x + w, y - k * 10, "pp-line pp-dash") + path(pts, "pp-a");
      [0, 1, 2].forEach((m) => { s += line(x + (m * w) / 2, y, x + (m * w) / 2, y + 4, "pp-line") + text(x + (m * w) / 2, y + 19, ["0", "2π", "4π"][m], "middle", "pp-small"); });
      return s + text(x - 5, 34, sym("I"), "end") + text(x + w / 2 + 14, top + 3, sym("I", "max"), "start", "pp-on") + text(x + w / 4, low + 19, sym("I", "min")) + text(x + w / 2 + 4, y + 38, `${sym("φ", "1")} − ${sym("φ", "2")}`) + text(x + w / 2 + 4, y + 57, `${sym("I", "1")} = ${i ? "9 " : ""}${sym("I", "2")}, ${sym("V")} = ${V}`);
    }).join("");
  },
};
/** A quarter-wave coat on glass, straight on: its index, and the field ratio at its front and at its back. */
export const COAT = { n1: 1, n2: Math.sqrt(1.5), n3: 1.5, lambda: 128 };
const coat: Picture = {
  entries: ["antireflection-index", "antireflection-thickness"], title: "Two reflections that cancel", w: 360, h: 236, still: 0.35, loop: 2,
  alt: "A thin layer lies between air on the left and glass on the right. On top, a wave passes through all three. Below, the reflections from the front and from the back of the layer run back to the left. They are equally high, and where one has a crest the other has a trough.",
  caption: "The coating is a quarter of a wavelength thick, measured inside it. Light that goes to its back and returns falls half a wavelength behind, so the two reflections cancel. They are equally strong because n₂ is the geometric mean of the other two indices, here 1.22 between 1 and 1.5. They are drawn much larger than they are. It works fully for one wavelength only, straight on.",
  draw(t) {
    const { n2, n3, lambda } = COAT, x0 = 206, k = TAU / lambda, d = lambda / (4 * n2), w = (TAU * t) / 2, A = (1 + 1 / n2) / 2, B = (1 - 1 / n2) / 2, u = (x: number): number => x - x0;
    const go = (x: number): number => (x < x0 ? Math.cos(k * u(x) - w) : x < x0 + d ? A * Math.cos(n2 * k * u(x) - w) + B * Math.cos(n2 * k * u(x) + w) : Math.sin(w - n3 * k * (u(x) - d)) / n2);
    let s = box(x0, 0, 360 - x0, 236, "pp-glass") + box(x0, 0, d, 236, "pp-area-b") + line(x0, 0, x0, 236, "pp-line") + line(x0 + d, 0, x0 + d, 236, "pp-line") + wave(8, 352, 66, (x) => 22 * go(x), "pp-a", 172);
    s += wave(8, x0, 130, (x) => -13 * Math.cos(k * u(x) + w), "pp-b") + wave(8, x0 + d, 178, (x) => -13 * (x < x0 ? Math.cos(k * u(x) + w - Math.PI) : Math.cos(n2 * k * u(x) + w - Math.PI)), "pp-c");
    s += arrow(16, 36, 46, 36, "pp-a") + arrow(46, 109, 16, 109, "pp-b") + arrow(46, 157, 16, 157, "pp-c") + text(52, 114, "from the front", "start", "pp-small pp-on") + text(52, 162, "from the back", "start", "pp-small pp-on");
    return s + text(100, 20, `air, ${sym("n", "1")}`) + text(x0 + d / 2, 20, sym("n", "2")) + text(300, 20, `glass, ${sym("n", "3")}`) + span(x0, 212, x0 + d, 212, "") + text(x0 + d + 9, 217, `${sym("d")} = ${sym("λ", "0")}/(4${sym("n", "2")})`, "start");
  },
};
/** Share of the peak that passes two mirrors with the field ratio h for one round trip, and their finesse. */
export const finesse = (h: number): number => (Math.PI * Math.sqrt(h)) / (1 - h);
export const passes = (phi: number, F: number): number => 1 / (1 + ((2 * F) / Math.PI) ** 2 * Math.sin(phi / 2) ** 2);
const combs: Picture = {
  entries: ["fabry-perot-intensity", "finesse-from-reflection", "finesse-peak-ratio"], title: "Better mirrors, sharper peaks", w: 360, h: 220, still: 0,
  alt: "Two curves with three evenly spaced peaks at the same places. The dashed one has broad peaks, the solid one has very narrow peaks of the same height.",
  caption: "The light that gets through two facing mirrors, against the phase φ that it gains in one round trip. This phase grows with the frequency. Dashed: mirrors that leave half of the field after a round trip, h = 0.5. Solid: h = 0.9. For narrow peaks the finesse F is their distance divided by their width at half height. Each curve is measured against its own highest value.",
  draw() {
    const gx = 34, gy = 172, w = 312, H = 116, p = w / 5 / Math.PI, x = (phi: number): number => gx + (phi + Math.PI / 2) * p, low = finesse(0.5), half = 2 * Math.asin(Math.PI / (2 * low));
    let s = arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, gy, gx, 24, "pp-thin", 7);
    for (const m of [0, 1, 2]) s += line(x(m * TAU), gy, x(m * TAU), gy + 4, "pp-line") + text(x(m * TAU), gy + 20, ["0", "2π", "4π"][m], "middle", "pp-small");
    s += path(range(-Math.PI / 2, 4.5 * Math.PI, 200).map((q): P => [x(q), gy - H * passes(q, low)]), "pp-b pp-dash") + path(range(-Math.PI / 2, 4.5 * Math.PI, 500).map((q): P => [x(q), gy - H * passes(q, finesse(0.9))]), "pp-a");
    s += span(x(TAU), 42, x(2 * TAU), 42, "") + text(x(1.5 * TAU), 32, sym("Δν", "FSR")) + line(x(TAU - half), gy - H / 2, x(TAU + half), gy - H / 2, "pp-b") + line(x(TAU - half), gy - H / 2 - 5, x(TAU - half), gy - H / 2 + 5, "pp-b") + line(x(TAU + half), gy - H / 2 - 5, x(TAU + half), gy - H / 2 + 5, "pp-b");
    return s + text(x(TAU + half) + 7, gy - H / 2 + 1, sym("Δν", "peak"), "start", "pp-on") + text(gx - 6, 34, sym("I"), "end") + text(gx - 6, gy - H + 5, sym("I", "max"), "end") + text(340, gy + 20, sym("φ")) + line(x(Math.PI) - 13, gy - 46, x(Math.PI) + 13, gy - 46, "pp-b pp-dash") + text(x(Math.PI), gy - 27, `${sym("F")} = 4.4`) + line(x(Math.PI) - 13, gy - H + 4, x(Math.PI) + 13, gy - H + 4, "pp-a") + text(x(Math.PI), gy - H + 23, `${sym("F")} = 30`);
  },
};
const modes: Picture = {
  entries: ["laser-resonance-frequencies", "free-spectral-range"], title: "Waves that fit between two mirrors", w: 360, h: 236, still: 0, loop: 4,
  alt: "Three standing waves between the same two mirrors, with five, four and three half wavelengths. A scale of frequency on the right marks the three. The marks are evenly spaced.",
  caption: "Only waves with a whole number m of half wavelengths fit between the mirrors. One more half wavelength always adds the same step in frequency, c/(2L) if the space is empty, so the marks on the scale are evenly spaced. The three waves swing in the right proportion, 3 to 4 to 5. For visible light and mirrors 30 cm apart, m is about a million.",
  draw(t) {
    const x0 = 34, x1 = 226, gx = 268, y = (m: number): number => 42 + (5 - m) * 66;
    let s = box(x0 - 10, 8, 10, 194) + box(x1, 8, 10, 194) + arrow(gx, 206, gx, 8, "pp-thin", 7);
    for (const m of [3, 4, 5]) { const f = (sg: number) => (x: number): number => 24 * sg * Math.sin((m * Math.PI * (x - x0)) / (x1 - x0)); s += line(x0, y(m), x1, y(m), "pp-thin") + wave(x0, x1, y(m), f(1), "pp-thin pp-dash") + wave(x0, x1, y(m), f(-1), "pp-thin pp-dash") + wave(x0, x1, y(m), f(Math.cos((TAU * m * t) / 4)), "pp-a") + line(gx - 6, y(m), gx + 6, y(m), "pp-b") + text(gx + 12, y(m) + 5, `${sym("m")} = ${m}`, "start"); }
    return s + span(x0, 218, x1, 218, "") + text((x0 + x1) / 2, 214, sym("L"), "middle", "pp-on") + text(gx - 8, 18, sym("ν"), "end") + line(gx + 26, y(5) + 14, gx + 26, y(4) - 14, "pp-line") + text(gx + 33, (y(5) + y(4)) / 2 + 5, `${sym("Δν", "f")}`, "start");
  },
};
export const slits = (M: number, q: number): number => (Math.abs(q - Math.round(q)) < 1e-9 ? M * M : (Math.sin(Math.PI * M * q) / Math.sin(Math.PI * q)) ** 2);
const manySlits: Picture = {
  entries: ["many-slit-interference"], title: "More slits, sharper lines", w: 360, h: 236, still: 0,
  alt: "Three brightness curves against angle, for 2, 4 and 8 slits with the same spacing. All have their main peaks at the same three angles. With more slits the peaks are narrower, with small extra peaks between them.",
  caption: "The slits have the same spacing p in all three, so the main bright lines stay at the same small angles, λ/p apart. With more slits they are narrower. They are also brighter: the number beside the middle peak says how many times as bright it is as one slit alone, M². To fit, all curves are drawn to the same height. The pattern of each single slit is left out.",
  draw() {
    const x = (q: number): number => 196 + q * 112, H = 48;
    const s = [2, 4, 8].map((M, i) => { const y = 60 + i * 66; return line(56, y, 352, y, "pp-thin") + path(range(-1.24, 1.24, 248).map((q): P => [x(q), y - (H * slits(M, q)) / (M * M)]), "pp-a") + text(6, y - 20, `${sym("M")} = ${M}`, "start") + text(x(0) + 23, y - H + 11, `${M * M}`, "start", "pp-small pp-on"); }).join("");
    return s + [-1, 0, 1].map((q) => line(x(q), 192, x(q), 199, "pp-line") + text(x(q), 215, q ? `${q < 0 ? "−" : ""}${sym("λ")}/${sym("p")}` : "0")).join("") + text(346, 230, sym("θ"));
  },
};

// ---------- coherence ----------
const sinc = (u: number): number => (Math.abs(u) < 1e-9 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u));
export const TRAINS = [{ band: 0.14, tau: 100 }, { band: 0.28, tau: 50 }]; // width of the band as a share of the middle frequency, and coherence time in px at 14 px for each swing
const colours: Picture = {
  entries: ["coherence-time", "coherence-length"], title: "Many colours stay in step only briefly", w: 360, h: 230, still: 0,
  alt: "Two rows. In each, a block on a scale of frequency stands for the colours in the light, and beside it is the wave that they add up to. The narrow block gives a long wave group. The block twice as wide gives a group half as long.",
  caption: "Left: the range of frequencies in the light, here all equally strong. Right: the wave they add up to, if all are in step at the middle. After the coherence time τ_c = 1/Δν their phases are spread over a whole turn, and they cancel. Twice the range gives half the time. In that time the light travels the coherence length, l_c = cτ_c.",
  draw() {
    return TRAINS.map(({ band, tau }, i) => {
      const y = 52 + i * 112, g = y + 28, m = 62, k = 48, cx = 232;
      let s = arrow(m - k, g, 112, g, "pp-thin", 7) + box(m - (k * band) / 2, g - 44, k * band, 44, "pp-area-b") + path([[m - (k * band) / 2, g], [m - (k * band) / 2, g - 44], [m + (k * band) / 2, g - 44], [m + (k * band) / 2, g]], "pp-b") + text(m, g - 51, sym("Δν")) + text(108, g + 17, sym("ν"));
      s += line(118, y, 352, y, "pp-thin") + wave(118, 346, y, (x) => 34 * sinc((x - cx) / tau) * Math.cos((TAU * (x - cx)) / 14), "pp-a", 456) + line(cx, y - 38, cx, y + 54, "pp-thin pp-dash") + line(cx + tau, y - 12, cx + tau, y + 54, "pp-thin pp-dash");
      return s + span(cx, y + 47, cx + tau, y + 47, "") + text(cx + tau + 8, y + 53, sym("τ", "c"), "start") + text(350, y + 17, sym("t"), "middle", "pp-on");
    }).join("");
  },
};
export const PATHS = [0.4, 1.3]; // extra path in coherence lengths
const twoPaths: Picture = {
  entries: ["coherence-length"], title: "When the paths differ too much", w: 360, h: 236, still: 2, loop: 4,
  alt: "Two pairs of short wave trains move to the right. In the upper pair the second train lags a little and the two still overlap over a shaded stretch. In the lower pair the lag is longer than a train, and they do not overlap.",
  caption: "A simple picture of light: short wave trains, each as long as the coherence length l_c. A train is split in two, and one half takes a longer way. If the extra way is less than l_c, the halves still overlap where they meet again (shaded) and can make a pattern. If it is more, one half has gone by before the other arrives.",
  draw(t) {
    const L = 80, f = 192 + 23 * t;
    return PATHS.map((q, i) => {
      const y = 48 + i * 118, lag = q * L, train = (e: number, yy: number, cls: string): string => wave(e - L, e, yy, (x) => 13 * Math.sin((TAU * (x - e)) / 16), cls, 80);
      let s = line(6, y, 354, y, "pp-thin") + line(6, y + 34, 354, y + 34, "pp-thin");
      if (q < 1) s += area([[f - L, y - 16], [f - lag, y - 16], [f - lag, y + 50], [f - L, y + 50]], "pp-area-b");
      s += train(f, y, "pp-a") + train(f - lag, y + 34, "pp-c") + span(f - lag, y + 58, f, y + 58, "") + text(f + 8, y + 63, "extra way", "start", "pp-small pp-on");
      return s + text(8, y - 26, `${i ? "more" : "less"} than ${sym("l", "c")}`, "start") + (i ? "" : span(f - L, y - 22, f, y - 22, "") + text(f + 8, y - 17, sym("l", "c"), "start"));
    }).join("") + line(0, 118, 360, 118, "pp-thin");
  },
};

// ---------- laser beams ----------
export const width = (z: number, W0: number, z0: number): number => W0 * Math.sqrt(1 + (z / z0) ** 2);
export const WAISTS = [{ W0: 20, z0: 100 }, { W0: 10, z0: 25 }];
const outline = (cx: number, cy: number, z1: number, z2: number, W0: number, z0: number): string => { const zs = range(z1, z2, 60), up = zs.map((z): P => [cx + z, cy - width(z, W0, z0)]), down = zs.map((z): P => [cx + z, cy + width(z, W0, z0)]); return area([...up, ...[...down].reverse()]) + path(up, "pp-a") + path(down, "pp-a"); };
const waists: Picture = {
  entries: ["gaussian-beam-radius", "gaussian-beam-waist", "gaussian-beam-divergence"], title: "A tight waist spreads faster", w: 360, h: 240, still: 0,
  alt: "Two laser beams seen from the side, each narrowest in the middle. The upper one has a wide waist and hardly spreads. The lower one has a waist half as wide, begins to spread after a quarter of the distance, and opens into a cone twice as wide.",
  caption: "Two beams of the same wavelength. The lower one has half the waist radius W₀. Its Rayleigh range z₀, where the radius has grown to √2 W₀, is only a quarter as long. Far away its edge follows a cone, dashed, that opens twice as wide. The edge is where the intensity is 14% of that in the middle. Sideways the beams are drawn much wider than real ones.",
  draw() {
    const cx = 176;
    return WAISTS.map(({ W0, z0 }, i) => {
      const cy = i ? 166 : 46, q = W0 / z0;
      let s = outline(cx, cy, -168, 176, W0, z0) + line(4, cy, 356, cy, "pp-thin") + line(cx - 168, cy - 168 * q, cx + 176, cy + 176 * q, "pp-b pp-dash") + line(cx - 168, cy + 168 * q, cx + 176, cy - 176 * q, "pp-b pp-dash") + arrow(cx, cy, cx, cy - W0, "pp-line", 6) + line(cx + z0, cy - W0 * Math.SQRT2, cx + z0, cy + W0 * Math.SQRT2 + (i ? 22 : 8), "pp-line pp-dash") + line(cx, cy, cx, cy + W0 * Math.SQRT2 + (i ? 22 : 8), "pp-line pp-dash");
      s += span(cx, cy + 34, cx + z0, cy + 34, "") + text(cx + z0 / 2, cy + 52, sym("z", "0"));
      return s + text(cx - (i ? 6 : 4), cy - W0 - (i ? 14 : 8), sym("W", "0"), i ? "end" : "middle", "pp-on") + arc(cx, cy, i ? 92 : 128, Math.PI, Math.PI + Math.atan(q), "pp-b") + text(cx - (i ? 106 : 142), cy + (i ? 26 : 21), sym("Θ"), "middle", "pp-on");
    }).join("");
  },
};
/** Phase of a Gaussian beam at (z, ρ): kz + kρ²/(2R) − ζ. */
export const FOCUS = { lambda: 28, z0: 42 };
export const phase = (z: number, rho: number): number => (TAU / FOCUS.lambda) * (z + (rho * rho * z) / (2 * (z * z + FOCUS.z0 ** 2))) - Math.atan(z / FOCUS.z0);
const placeOf = (p: number, rho: number): number => { let a = -260, b = 260; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (phase(m, rho) < p) a = m; else b = m; } return (a + b) / 2; };
const fronts: Picture = {
  entries: ["gaussian-beam-curvature", "gouy-phase"], title: "The crests of a focused beam", w: 360, h: 240, still: 0, loop: 1.6,
  alt: "A beam narrows to a waist and widens again, with curved crests inside. The crests are flat at the waist and curve in opposite ways before and after it. Below, two rows of marks compare the crests on the axis with those of a plane wave. They agree at the waist and are shifted opposite ways on its two sides.",
  caption: "The crests are flat at the waist and most sharply bent one Rayleigh range z_0 away. Further off each crest is part of a larger circle, so it is bent less sharply, although it is longer and bows further. Below, the crests on the axis are compared with those of a plane wave. After the waist they run ahead, before it they are behind, by up to a quarter of a wavelength. That shift is the Gouy phase ζ. The focus is far tighter here than the formulas allow, so that the shift can be seen.",
  draw(t) {
    const cx = 180, cy = 80, { lambda, z0 } = FOCUS, W0 = Math.sqrt((lambda * z0) / Math.PI), zs = range(-160, 160, 60), w = (TAU * t) / 1.6;
    let s = area([...zs.map((z): P => [cx + z, cy - width(z, W0, z0)]), ...[...zs].reverse().map((z): P => [cx + z, cy + width(z, W0, z0)])]) + line(4, cy, 356, cy, "pp-thin");
    for (let m = -7; m <= 7; m++) {
      const p = TAU * m + w, on = placeOf(p, 0), half: P[] = [];
      for (let r = 0; r <= 74; r += 4) { const z = placeOf(p, r); if (Math.abs(z) > 160 || r > width(z, W0, z0)) break; half.push([z, r]); }
      if (half.length > 1) s += path([...half.slice(1).reverse().map(([z, r]): P => [cx + z, cy - r]), ...half.map(([z, r]): P => [cx + z, cy + r])], "pp-a");
      if (Math.abs(on) < 172) s += line(cx + on, 176, cx + on, 195, "pp-a");
      const flat = (p * lambda) / TAU;
      if (Math.abs(flat) < 172) s += line(cx + flat, 197, cx + flat, 216, "pp-b");
    }
    s += line(cx, 14, cx, cy - W0 - 6, "pp-line pp-dash") + line(cx, cy + W0 + 6, cx, 172, "pp-line pp-dash") + line(cx + z0, 30, cx + z0, 126, "pp-line pp-dash");
    return s + text(cx + z0, 24, sym("z", "0")) + text(cx - 8, 24, "waist", "end", "pp-small") + text(8, 171, "beam", "start", "pp-small") + text(8, 233, "plane wave", "start", "pp-small");
  },
};
const bells: Picture = {
  entries: ["gaussian-beam-intensity"], title: "The same power, spread over more area", w: 360, h: 216, still: 0,
  alt: "Three bell curves of brightness across a beam, at its waist, at one Rayleigh range and at two. They get lower and wider. Marks at the radius W on each show the same small share of the height of that curve.",
  caption: "The brightness across one laser beam at three distances z from its waist. The distance z_0, called the Rayleigh range, is where the beam covers twice the area that it has at its waist, so its middle is half as bright there. At 2z_0 it covers five times the area. The radius W is marked on each curve. There the intensity is always 14% of its value in the middle.",
  draw() {
    const g = 162, H = 134, W0 = 20;
    return [{ z: 0, x: 46 }, { z: 1, x: 140 }, { z: 2, x: 278 }].map(({ z, x }) => {
      const W = width(z, W0, 1), I = (r: number): number => H * (W0 / W) ** 2 * Math.exp((-2 * r * r) / (W * W)), e = Math.min(1.62 * W, 80), pts = range(-e, e, 60).map((r): P => [x + r, g - I(r)]);
      return area([[x - e, g], ...pts, [x + e, g]]) + line(x - e - 3, g, x + e + 3, g, "pp-line") + path(pts, "pp-a") + line(x, g, x, g - I(0), "pp-thin pp-dash") + dot(x + W, g - I(W), 4, "pp-b pp-full") + line(x + W, g, x + W, g - I(W), "pp-b") + arrow(x, g + 12, x + W, g + 12, "pp-b", 7) + text(x + W + 5, g + 17, z ? sym("W") : sym("W", "0"), "start") + text(x, g + 42, [`${sym("z")} = 0`, `${sym("z")} = ${sym("z", "0")}`, `${sym("z")} = 2${sym("z", "0")}`][z]);
    }).join("") + text(56, g - H - 4, sym("I", "0"), "start") + text(150, g - H / 2 - 6, `${sym("I", "0")}/2`, "start") + text(284, g - H / 5 - 9, `${sym("I", "0")}/5`);
  },
};
export const REFOCUS = { f: 60, z0: 40, W0: 12 };
/** The magnification M of a lens for a Gaussian waist at distance z before it, and the distance of the new waist behind it. */
export function refocused(z: number): { M: number; after: number } {
  const { f, z0 } = REFOCUS, M = f / Math.hypot(z - f, z0);
  return { M, after: f + M * M * (z - f) };
}
const relay: Picture = {
  entries: ["gaussian-beam-lens-magnification"], title: "A lens makes a new waist", w: 360, h: 196, still: 1.6, loop: 6,
  alt: "A laser beam widens from a waist on the left, passes a lens and narrows to a new waist on the right. As the first waist moves away from the lens, the new one gets narrower. It first moves a little further from the focal point F and then closer to it.",
  caption: "The first waist moves away from the lens and back. The further away it is, the wider the beam is at the lens, and the tighter the new waist behind it. M is the new radius divided by the old one. The lens is thin and lets the whole beam through. Sideways everything is enlarged.",
  draw(t) {
    const { f, z0, W0 } = REFOCUS, z = 125 - 50 * Math.cos((TAU * t) / 6), { M, after } = refocused(z), lx = 206, cy = 84, a = range(-(lx - 6 - z > 0 ? lx - 6 - z : 0), 0, 1)[0];
    const left = range(lx - z + a - lx, 0, 60), right = range(0, 146, 60), up = [...left.map((u): P => [lx + u, cy - width(u + z, W0, z0)]), ...right.map((u): P => [lx + u, cy - width(u - after, M * W0, M * M * z0)])];
    let s = area([...up, ...[...up].reverse().map(([x, y]): P => [x, 2 * cy - y])]) + line(4, cy, 356, cy, "pp-thin") + lens(lx, cy, 420, 16, 66) + path(up, "pp-a") + path(up.map(([x, y]): P => [x, 2 * cy - y]), "pp-a");
    for (const [x, w] of [[lx - z, W0], [lx + after, M * W0]]) s += line(x, cy - w, x, cy + w, "pp-b") + dot(x, cy, 2.5, "pp-b pp-full");
    s += dot(lx + f, cy, 4, "pp-line pp-full") + line(lx + f, cy + 6, lx + f, 164, "pp-thin pp-dash") + line(lx, cy + 66, lx, 164, "pp-thin pp-dash") + line(lx - z, cy + 20, lx - z, 164, "pp-thin pp-dash");
    return s + span(lx - z, 160, lx, 160, "") + text(lx - z / 2, 180, sym("z")) + span(lx, 160, lx + f, 160, "") + text(lx + f / 2, 180, sym("f")) + text(lx + f + 9, 178, "F", "start") + text(350, 20, `${sym("M")} = ${M.toFixed(2)}`, "end");
  },
};
/** Path of a ray between two round mirrors at x = 0 and x = d. R < 0 is hollow towards the light. It ends when a mirror is missed. */
export function bounce(d: number, R: number, half: number, y: number, m: number): P[] {
  const pts: P[] = [[0, y]];
  let p: P = [0, y], u: P = [1, 0];
  for (let i = 0; i < m; i++) {
    const at = i % 2 ? 0 : d, out = i % 2 ? -1 : 1, c: P = [at + out * R, 0], b = (p[0] - c[0]) * u[0] + p[1] * u[1], q = (p[0] - c[0]) ** 2 + p[1] ** 2 - R * R, root = Math.sqrt(Math.max(0, b * b - q)), s = [-b - root, -b + root].filter((v) => v > 1).sort((v, w) => Math.abs(p[0] + v * u[0] - at) - Math.abs(p[0] + w * u[0] - at))[0];
    const hit: P = [p[0] + s * u[0], p[1] + s * u[1]];
    if (Math.abs(hit[1]) > half) { const e = (at + 26 * out - p[0]) / u[0]; pts.push([p[0] + e * u[0], p[1] + e * u[1]]); break; }
    const g: P = [(hit[0] - c[0]) / R, (hit[1] - c[1]) / R], k = 2 * (u[0] * g[0] + u[1] * g[1]);
    u = [u[0] - k * g[0], u[1] - k * g[1]]; p = hit; pts.push(p);
  }
  return pts;
}
export const MIRRORS = [{ R: -1.5, y: 24, g: 1 / 9 }, { R: 3, y: 5, g: 16 / 9 }]; // radii in units of the distance d
const D_RES = 230, HALF = 36, TRACKS = [bounce(D_RES, MIRRORS[0].R * D_RES, HALF, MIRRORS[0].y, 10), bounce(D_RES, MIRRORS[1].R * D_RES, HALF, MIRRORS[1].y, 14)];
/** The point after a distance s along a path. */
function along(pts: P[], s: number): { done: P[]; at: P } {
  const done: P[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s <= l) { const at: P = [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * s) / l, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * s) / l]; return { done: [...done, at], at }; } s -= l; done.push(pts[i]); }
  return { done, at: pts[pts.length - 1] };
}
const resonator: Picture = {
  entries: ["resonator-stability"], title: "Mirrors that keep the light, and mirrors that lose it", w: 360, h: 236, still: 8, loop: 8,
  alt: "Two pairs of round mirrors with a ray that bounces between them. Between the hollow mirrors it goes to and fro many times and stays near the axis. Between the mirrors that bulge towards each other it moves further out with each bounce and leaves past the edge.",
  caption: "Top: both mirrors are hollow towards the light, with a radius of 1.5 times their distance d. Then g is between 0 and 1, and a ray near the axis stays near it. Bottom: both bulge towards the light, with a radius of 3d. Now g is above 1, and each bounce turns the ray further away until it is lost. Larger mirrors would only delay that.",
  draw(t) {
    return MIRRORS.map(({ R, g }, i) => {
      const x0 = 65, cy = 66 + i * 116, r = Math.abs(R) * D_RES, sag = (v: number): number => Math.sign(R) * (r - Math.sqrt(r * r - v * v)), v = range(-HALF, HALF, 20);
      const mirror = (x: number, o: number): string => { const face = v.map((q): P => [x + o * sag(q), cy + q]), back = [...v].reverse().map((q): P => [x + o * 12, cy + q]); return area([...face, ...back], "pp-block"); };
      const { done, at } = along(TRACKS[i], 300 * t);
      return line(20, cy, 340, cy, "pp-thin pp-dash") + mirror(x0, -1) + mirror(x0 + D_RES, 1) + path(done.map(([x, y]): P => [x0 + x, cy - y]), "pp-b") + dot(x0 + at[0], cy - at[1], 4.5, "pp-b pp-full") + text(180, cy - 45, i ? `bulging mirrors, ${sym("g")} = ${g.toFixed(2)}` : `hollow mirrors, ${sym("g")} = ${g.toFixed(2)}`, "middle", "pp-on");
    }).join("");
  },
};

// ---------- fibres and lenses ----------
export const FIBRE = { core: 1.5, clad: 1.4, NA: Math.sqrt(1.5 ** 2 - 1.4 ** 2) };
const cone: Picture = {
  entries: ["fibre-acceptance-angle", "fibre-numerical-aperture"], title: "Which light a fibre can catch", w: 360, h: 220, still: 0,
  alt: "The end of a glass fibre with a shaded cone in front of it. A ray from inside the cone enters the core and is reflected from wall to wall. A ray from outside the cone meets the wall too steeply and goes out through the cladding.",
  caption: "Light from inside the shaded cone meets the wall of the core at such a flat angle that all of it is reflected, again and again. A steeper ray, dashed, leaks out through the cladding. Its weak reflection is not drawn. In air, the numerical aperture NA is the sine of θ_a. Drawn for a core with index 1.5 and a cladding with 1.4. Most fibres have closer indices and a narrower cone.",
  draw() {
    const x0 = 122, cy = 110, a = 32, c = 26, out = Math.asin(FIBRE.NA), r1 = 25 * DEG, r2 = 48 * DEG, i1 = Math.asin(Math.sin(r1) / FIBRE.core), i2 = Math.asin(Math.sin(r2) / FIBRE.core), leave = Math.acos((FIBRE.core * Math.cos(i2)) / FIBRE.clad), L = 100;
    let s = area([[x0, cy], [x0 - L, cy - L * Math.tan(out)], [x0 - L, cy + L * Math.tan(out)]], "pp-area") + box(x0, cy - a - c, 232, c, "pp-block") + box(x0, cy + a, 232, c, "pp-block") + box(x0, cy - a, 232, 2 * a, "pp-glass") + line(x0, cy - a, x0, cy + a, "pp-line") + line(8, cy, 354, cy, "pp-thin pp-dash");
    s += line(x0, cy, x0 - L, cy - L * Math.tan(out), "pp-line") + line(x0, cy, x0 - L, cy + L * Math.tan(out), "pp-line");
    const p: P[] = [[x0 - 92, cy + 92 * Math.tan(r1)], [x0, cy]], step = a / Math.tan(i1);
    p.push([x0 + step, cy - a], [x0 + 228, cy - a + (228 - step) * Math.tan(i1)]);
    const x2 = x0 + a / Math.tan(i2), y2 = cy + a, xe = x2 + c / Math.tan(leave);
    s += path(p, "pp-a") + head(x0 - 40, cy + 40 * Math.tan(r1), r1, "pp-a") + head(x0 + 60, cy - 60 * Math.tan(i1), i1, "pp-a") + head(x0 + 170, cy - a + (170 - step) * Math.tan(i1), -i1, "pp-a");
    s += path([[x0 - 84, cy - 84 * Math.tan(r2)], [x0, cy], [x2, y2], [xe, y2 + c]], "pp-b pp-dash") + head(x0 - 44, cy - 44 * Math.tan(r2), -r2, "pp-b") + head(xe, y2 + c, -leave, "pp-b");
    return s + arc(x0, cy, 66, Math.PI - out, Math.PI, "pp-line") + text(x0 - 80, cy - 14, sym("θ", "a"), "middle") + text(346, cy - a - 8, `cladding, ${sym("n", "c")}`, "end") + text(346, cy + 22, `core, ${sym("n", "f")}`, "end") + text(12, 212, "air", "start");
  },
};
export const PAIR = { f1: 240, f2: 160, D: 120, f: (240 * 160) / (240 + 160 - 120) };
const spaced: Picture = {
  entries: ["two-lens-focal-length"], title: "Two lenses that act like one", w: 360, h: 216, still: 0,
  alt: "Two level rays meet a first lens, bend, meet a second lens some distance behind it and bend again to a focus. Dashed lines continue the level rays and the last stretch until they cross. This is the plane from which the focal length f is measured.",
  caption: "Each lens bends the rays a little. A single lens in the dashed plane would send them to the same focus F at the same slant. So the focal length f of the pair is measured from that plane, not from either lens. The first lens alone would focus at F₁. This holds for thin lenses in air and rays close to the axis, so the heights are enlarged.",
  draw() {
    const { f1, f2, D, f } = PAIR, x1 = 46, x2 = x1 + D, cy = 90, h = 58, h2 = h * (1 - D / f1), F = x2 + (f2 * (f1 - D)) / (f1 + f2 - D), P0 = F - f;
    let s = line(6, cy, 354, cy, "pp-thin") + lens(x1, cy, 330, 18, 70) + lens(x2, cy, 220, 18, 58) + line(P0, 14, P0, 178, "pp-line pp-dash");
    for (const q of [1, -1]) s += path([[8, cy - q * h], [x1, cy - q * h], [x2, cy - q * h2], [F, cy], [F + 24, cy + (q * h * 24) / f]], "pp-a") + head(30, cy - q * h, 0, "pp-a") + line(x1, cy - q * h, P0, cy - q * h, "pp-b pp-dash") + line(P0, cy - q * h, x2, cy - q * h2, "pp-b pp-dash") + line(x2, cy - q * h2, x1 + f1, cy, "pp-thin pp-dash");
    s += dot(F, cy, 4.5, "pp-a pp-full") + dot(x1 + f1, cy, 3.5, "pp-line pp-full") + line(F, cy + 6, F, 178, "pp-thin pp-dash") + line(x1, cy + 70, x1, 206, "pp-thin pp-dash") + line(x2, cy + 58, x2, 206, "pp-thin pp-dash");
    return s + text(F - 9, cy + 32, "F", "end", "pp-on") + text(x1 + f1 + 4, cy - 13, `F<tspan dy="3" font-size="0.75em">1</tspan>`, "middle", "pp-on") + span(P0, 174, F, 174, "") + text((P0 + F) / 2 + 30, 192, sym("f")) + span(x1, 203, x2, 203, "") + text(x1 + 26, 197, sym("D"), "middle", "pp-on") + text(x1 + 12, 20, sym("f", "1")) + text(x2 + 14, 30, sym("f", "2"));
  },
};
export const BALL = { R: 50, n: 1.5, thin: 50, ball: 75 }; // focal lengths of a thin lens and of a ball with the same two surfaces
const ball: Picture = {
  entries: ["thick-lens-power"], title: "The same surfaces, further apart", w: 360, h: 236, still: 0,
  alt: "Above, level rays pass a thin lens and meet close behind it. Below, they pass a glass ball whose surfaces are just as strongly curved. They meet at a point one and a half times as far from its middle.",
  caption: "All four surfaces have the same curvature, so P₁ and P₂ are the same in both lenses. In the ball the light has come closer to the axis by the time it meets the second surface, and there it is bent less. So the ball has less power, and its focal length f = 1/P is longer: 1.5 times, for glass with index 1.5 in air. This holds for rays close to the axis.",
  draw() {
    const cx = 130, { R } = BALL, h = 15;
    let s = "";
    [{ cy: 44, d: 11, half: 22, f: BALL.thin }, { cy: 152, d: 2 * R, half: R, f: BALL.ball }].forEach(({ cy, d, half, f }, i) => {
      s += line(6, cy, 354, cy, "pp-thin") + lens(cx, cy, R, d, half);
      for (const q of [1, -1]) {
        const sag = R - Math.sqrt(R * R - h * h), h2 = h * (1 - 2 / 3), out = R - Math.sqrt(R * R - h2 * h2), F = cx + f;
        s += path(i ? [[10, cy - q * h], [cx - R + sag, cy - q * h], [cx + R - out, cy - q * h2], [F, cy], [F + 80, cy + (q * h * 80) / f]] : [[10, cy - q * h], [cx, cy - q * h], [F, cy], [F + 80, cy + (q * h * 80) / f]], "pp-a") + head(44, cy - q * h, 0, "pp-a");
      }
      s += dot(cx + f, cy, 4.5, "pp-b pp-full") + line(cx, cy + 4, cx, cy + (i ? 72 : 38), "pp-line pp-dash") + line(cx + f, cy + 5, cx + f, cy + (i ? 72 : 38), "pp-line pp-dash") + span(cx, cy + (i ? 66 : 34), cx + f, cy + (i ? 66 : 34), "") + text(cx + f + 10, cy + (i ? 71 : 39), sym("f"), "start") + text(350, cy - 26, i ? "a ball" : "a thin lens", "end");
    });
    return s;
  },
};

// ---------- polarisation ----------
export const PLATE = { lambda: 48, no: 1.5, ne: 1.75, d: 96 }; // half a wave of delay
const plate: Picture = {
  entries: ["birefringent-retardation"], title: "Two speeds in one crystal", w: 360, h: 216, still: 0, loop: 1.6,
  alt: "Two waves enter a crystal in step. In the crystal the lower one has shorter waves than the upper one. Behind the crystal, crests of the upper one stand above troughs of the lower one.",
  caption: "The two waves are the parts of one light beam whose electric fields are at right angles to each other. In the crystal the part along the slow axis has the shorter wavelength, so it falls behind. Here it leaves half a wavelength late, Δφ = 180°. The difference between the two indices is greatly enlarged. Real crystals are many wavelengths thick.",
  draw(t) {
    const { lambda, no, ne, d } = PLATE, x0 = 128, k = TAU / lambda, w = (TAU * t) / 1.6;
    let s = box(x0, 8, d, 172, "pp-glass") + box(x0, 8, d, 172, "pp-frame") + line(x0 + d + 72, 20, x0 + d + 72, 180, "pp-thin pp-dash");
    for (const [i, m] of [no, ne].entries()) { const y = 62 + i * 82; s += line(8, y, 352, y, "pp-thin") + wave(8, 352, y, (x) => 21 * Math.cos((x < x0 ? k * (x - x0) : x < x0 + d ? k * m * (x - x0) : k * (x - x0 - d + m * d)) - w), i ? "pp-b" : "pp-a", 200) + text(x0 + d / 2, y - 29, i ? `slow, ${sym("n", "e")}` : `fast, ${sym("n", "o")}`, "middle", "pp-small"); }
    return s + arrow(14, 26, 50, 26, "pp-line") + span(x0, 194, x0 + d, 194, "") + text(x0 + d + 12, 199, sym("d"), "start") + text(16, 109, "in step", "start", "pp-small") + text(230, 109, "out of step", "start", "pp-small");
  },
};
const halfWave: Picture = {
  entries: ["half-wave-plate-rotation"], title: "Turning the plate turns the light twice as far", w: 360, h: 236, still: 2, loop: 8,
  alt: "Looking along the beam, a level double arrow shows how the light swings before the plate. A dashed line is the fast axis of the plate, at the angle theta. A second double arrow, at twice that angle, shows how the light swings behind the plate.",
  caption: "The beam comes towards you. The light arrives swinging along the level arrow. Behind the plate it swings along the slanted one, its mirror image in the fast axis of the plate (dashed). So it is turned by α, twice the angle θ. The light must be linearly polarised and have the wavelength that the plate is made for.",
  draw(t) {
    const cx = 172, cy = 164, th = (39 - 21 * Math.cos((TAU * t) / 8)) * DEG, R = 104, back = (a: number): number => Math.min(R, 64 / Math.max(1e-6, Math.abs(Math.sin(a))));
    let s = line(cx - back(th) * Math.cos(th), cy + back(th) * Math.sin(th), cx + 138 * Math.cos(th), cy - 138 * Math.sin(th), "pp-line pp-dash") + arrow(cx - 100, cy, cx + 112, cy, "pp-a") + head(cx - 106, cy, Math.PI, "pp-a");
    const a = 2 * th, r = back(a);
    s += arrow(cx - r * 0.9 * Math.cos(a), cy + r * 0.9 * Math.sin(a), cx + 112 * Math.cos(a), cy - 112 * Math.sin(a), "pp-b") + head(cx - r * Math.cos(a), cy + r * Math.sin(a), a + Math.PI, "pp-b");
    s += arc(cx, cy, 74, 0, th, "pp-line") + arc(cx, cy, 44, 0, a, "pp-b") + text(cx + 88 * Math.cos(th / 2), cy - 88 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on") + text(cx + 58 * Math.cos(th * 1.5), cy - 58 * Math.sin(th * 1.5) + 5, sym("α"), "middle", "pp-on");
    return s + text(cx + 118, cy + 5, "before", "start", "pp-small") + text(cx + 126 * Math.cos(a) , cy - 126 * Math.sin(a) + 3, "behind", "middle", "pp-small pp-on") + text(cx + 146 * Math.cos(th) + 4, cy - 146 * Math.sin(th) + 5, "axis", "start", "pp-small pp-on");
  },
};
export const TILT = { ax: 100, ay: 60, delta: 50 * DEG, psi: Math.atan(((2 * 0.6) / (1 - 0.6 ** 2)) * Math.cos(50 * DEG)) / 2 };
const ellipse: Picture = {
  entries: ["polarisation-ellipse-angle"], title: "The path of the electric field", w: 360, h: 206, still: 2.75, loop: 4,
  alt: "The tip of an arrow moves round a tilted ellipse that just fits into a box. Dashed lines lead from the tip to the two axes. The long axis of the ellipse makes the angle psi with the x direction.",
  caption: "The arrow is the electric field at one place, seen with the beam coming towards you. Its x part and its y part, the two dots on the axes, swing equally often but not in step. So the tip runs round an ellipse. R = a_y/a_x is 0.6 and the phase δ is 50° here, which gives a tilt ψ of 25°.",
  draw(t) {
    const cx = 172, cy = 104, { ax, ay, delta, psi } = TILT, w = (TAU * t) / 4, at = (u: number): P => [cx + ax * Math.cos(u), cy - ay * Math.cos(u + delta)], [x, y] = at(w), L = 128;
    let s = box(cx - ax, cy - ay, 2 * ax, 2 * ay, "pp-dashed") + arrow(cx - 128, cy, cx + 152, cy, "pp-thin", 7) + arrow(cx, cy + 86, cx, cy - 92, "pp-thin", 7) + line(cx - L * Math.cos(psi), cy + L * Math.sin(psi), cx + L * Math.cos(psi), cy - L * Math.sin(psi), "pp-line pp-dash") + path(range(0, TAU, 90).map(at), "pp-a");
    s += line(x, y, x, cy, "pp-thin pp-dash") + line(x, y, cx, y, "pp-thin pp-dash") + arrow(cx, cy, x, y, "pp-b") + dot(x, cy, 4, "pp-c pp-full") + dot(cx, y, 4, "pp-c pp-full") + dot(x, y, 4.5, "pp-b pp-full");
    return s + arc(cx, cy, 118, 0, psi, "pp-line") + text(cx + 133 * Math.cos(psi / 2), cy - 133 * Math.sin(psi / 2) + 5, sym("ψ")) + text(cx + 150, cy + 18, sym("x")) + text(cx - 10, cy - 80, sym("y"), "end") + text(cx + ax, cy + ay + 17, sym("a", "x")) + text(cx - ax - 6, cy - ay + 5, sym("a", "y"), "end") + line(cx + ax, cy - 5, cx + ax, cy + 5, "pp-line") + line(cx - 5, cy - ay, cx + 5, cy - ay, "pp-line");
  },
};
/** Six states of polarisation with S0 = 1: the amplitudes, the phase of y minus the phase of x, and S1, S2, S3. */
export const STATES = [[1, 0, 0], [Math.SQRT1_2, Math.SQRT1_2, 0], [Math.SQRT1_2, Math.SQRT1_2, 90], [0, 1, 0], [Math.SQRT1_2, Math.SQRT1_2, 180], [Math.SQRT1_2, Math.SQRT1_2, -90]].map(([ax, ay, d]) => ({ ax, ay, delta: d * DEG, S: [ax * ax - ay * ay, 2 * ax * ay * Math.cos(d * DEG), 2 * ax * ay * Math.sin(d * DEG)].map((v) => Math.round(v * 1e9) / 1e9 + 0) }));
const stokes: Picture = {
  entries: ["stokes-intensity", "stokes-horizontal", "stokes-diagonal", "stokes-circular"], title: "What each Stokes parameter tells", w: 360, h: 240, still: 0.12, loop: 3,
  alt: "Six small pictures of the moving tip of the electric field. The left column shows a level and an upright line, the middle column the two diagonals, the right column two circles that are run through in opposite ways.",
  caption: "The dot is the tip of the electric field, with x to the right, y up and the beam coming towards you. All six lights have the same strength S₀. In each, the parameter that is named is the only other one that is not zero. S₁ tells level from upright, S₂ one diagonal from the other, and S₃ one way of going round from the other. Books differ on which way counts as positive.",
  draw(t) {
    const A = 40, w = (TAU * t) / 3;
    return STATES.map(({ ax, ay, delta }, i) => {
      const cx = 62 + (i % 3) * 118, cy = 50 + (i > 2 ? 120 : 0), at = (u: number): P => [cx + A * ax * Math.cos(u), cy - A * ay * Math.cos(u + delta)], j = (i % 3) + 1, turn = i === 2 ? -1 : 1, r = A * Math.SQRT1_2;
      return line(cx - 46, cy, cx + 46, cy, "pp-thin") + line(cx, cy - 44, cx, cy + 44, "pp-thin") + path(range(0, TAU, 60).map(at), "pp-a") + (j === 3 ? head(cx + r * Math.cos(45 * DEG + turn * 0.15), cy - r * Math.sin(45 * DEG + turn * 0.15), 45 * DEG + turn * (Math.PI / 2 + 0.1), "pp-a") : "") + dot(...at(w), 5, "pp-b pp-full") + text(cx, cy + 62, `${sym("S", String(j))} = ${i > 2 ? "−" : ""}${sym("S", "0")}`);
    }).join("");
  },
};

// ---------- light in materials ----------
export const LORENTZ = { A: 0.25, g: 0.12 }; // Ne²/(ε₀mω₀²) and γ/(mω₀)
export function permittivity(x: number): { real: number; imag: number } {
  const { A, g } = LORENTZ, q = 1 - x * x, D = q * q + g * g * x * x;
  return { real: 1 + (A * q) / D, imag: (A * g * x) / D };
}
const resonance: Picture = {
  entries: ["lorentz-permittivity-real", "lorentz-permittivity-imaginary"], title: "Near the natural frequency of the electrons", w: 360, h: 240, still: 0,
  alt: "Two curves on the same scale of frequency. The upper one rises towards the natural frequency, drops steeply through it and then rises again. The lower one has a single peak there.",
  caption: "Well below their natural frequency ω₀ the electrons follow the push of the light nearly in step, and ε_r is above 1. Well above ω₀ they swing against the push, and ε_r is below 1. Close to ω₀ they take in much energy: ε_i, which stands for absorption, has its peak, and ε_r falls steeply. Less drag makes the peak higher and narrower. Drawn for a single resonance.",
  draw() {
    const gx = 44, w = 296, x = (q: number): number => gx + (q - 0.5) * w, k = 44, y1 = 116, y2 = 214, qs = range(0.5, 1.5, 200);
    let s = axes(gx, y1, 312, 104, "", sym("ε", "r")) + axes(gx, y2, 312, 78, "", sym("ε", "i")) + line(x(1), 14, x(1), y2 + 5, "pp-line pp-dash") + line(gx, y1 - k, gx + w, y1 - k, "pp-thin pp-dash");
    s += path(qs.map((q): P => [x(q), y1 - k * permittivity(q).real]), "pp-a") + area([[x(0.5), y2], ...qs.map((q): P => [x(q), y2 - 36 * permittivity(q).imag]), [x(1.5), y2]], "pp-area-b") + path(qs.map((q): P => [x(q), y2 - 36 * permittivity(q).imag]), "pp-b");
    return s + text(gx - 7, y1 - k + 5, "1", "end", "pp-small") + text(gx - 7, y1 + 5, "0", "end", "pp-small") + text(gx - 7, y2 + 5, "0", "end", "pp-small") + text(x(1), y2 + 21, sym("ω", "0")) + text(346, y2 + 21, sym("ω")) + text(x(1) + 34, y2 - 46, "absorption", "start", "pp-small");
  },
};
export const DIM = { n: 1.5, kappa: 0.1, lambda: 78 };
const fading: Picture = {
  entries: ["extinction-and-absorption"], title: "Light that fades in a material", w: 360, h: 236, still: 0, loop: 1.6,
  alt: "Above, a wave enters a material and gets lower and lower inside it, between two dashed curves. Below, a curve shows the intensity, which falls twice as fast. Marks show where each has dropped to 37 percent.",
  caption: "Top: the electric field in a material that absorbs light. Bottom: the intensity. It goes with the square of the field, so it fades twice as fast. The dots mark where each has dropped to 37%: at the depth 1/α for the intensity, at 2/α for the field. That is where the 1/2 in the formula comes from. Drawn for n = 1.5 and κ = 0.1. The weak reflection at the front is left out.",
  draw(t) {
    const x0 = 56, k0 = TAU / DIM.lambda, a = 2 * DIM.kappa * k0, cy = 62, H = 44, g = 212, E = (x: number): number => H * Math.exp((-a * (x - x0)) / 2), I = (x: number): number => 78 * Math.exp(-a * (x - x0)), xs = range(x0, 350, 80);
    let s = box(x0, 6, 304, g - 6, "pp-glass") + line(x0, 6, x0, g, "pp-ground") + line(4, cy, 354, cy, "pp-thin") + path(xs.map((x): P => [x, cy - E(x)]), "pp-line pp-dash") + path(xs.map((x): P => [x, cy + E(x)]), "pp-line pp-dash") + wave(4, x0, cy, (x) => H * Math.cos(k0 * (x - x0) - (TAU * t) / 1.6), "pp-a", 30) + wave(x0, 350, cy, (x) => E(x) * Math.cos(DIM.n * k0 * (x - x0) - (TAU * t) / 1.6), "pp-a", 160);
    s += area([[x0, g], ...xs.map((x): P => [x, g - I(x)]), [350, g]], "pp-area-b") + path(xs.map((x): P => [x, g - I(x)]), "pp-b") + arrow(x0, g, 356, g, "pp-thin", 7) + dot(x0 + 1 / a, g - I(x0 + 1 / a), 4.5, "pp-b pp-full") + dot(x0 + 2 / a, cy - E(x0 + 2 / a), 4.5, "pp-line pp-full") + line(x0 + 1 / a, g - I(x0 + 1 / a), x0 + 1 / a, g + 4, "pp-line pp-dash") + line(x0 + 2 / a, cy - E(x0 + 2 / a), x0 + 2 / a, g + 4, "pp-line pp-dash");
    return s + text(x0 + 1 / a, g + 19, `1/${sym("α")}`) + text(x0 + 2 / a, g + 19, `2/${sym("α")}`) + text(350, g + 19, sym("z")) + text(348, 28, "electric field", "end", "pp-small") + text(348, 150, "intensity", "end", "pp-small");
  },
};
export const PULSE = { group: 40, crest: 80, k: TAU / 24 };
const pulse: Picture = {
  entries: ["group-velocity"], title: "The pulse and the crests inside it", w: 360, h: 176, still: 1.6, loop: 4,
  alt: "A short pulse of waves moves to the right inside a dashed outline. A dot on one crest starts at the back of the pulse, moves faster than the outline and reaches its front.",
  caption: "The dashed outline moves with the group velocity v_g, the speed of the pulse as a whole. The dot rides on one crest. Here the crests are twice as fast, so new ones appear at the back, run through the pulse and vanish at its front. For visible light in glass the difference is much smaller.",
  draw(t) {
    const cy = 92, c = 80 + PULSE.group * t, d = c + (PULSE.crest - PULSE.group) * (t - 2), env = (x: number): number => 46 * Math.exp(-(((x - c) / 40) ** 2));
    let s = line(4, cy, 356, cy, "pp-thin") + wave(4, 356, cy, env, "pp-b pp-dash", 120) + wave(4, 356, cy, (x) => -env(x), "pp-b pp-dash", 120) + wave(4, 356, cy, (x) => env(x) * Math.cos(PULSE.k * (x - d)), "pp-a", 352) + dot(d, cy - env(d), 5, "pp-c pp-full");
    s += arrow(c - 20, 26, c + 20, 26, "pp-b") + text(c - 28, 31, sym("v", "g"), "end") + arrow(c - 20, 158, c + 60, 158, "pp-c");
    return s + text(c - 28, 163, "crest", "end", "pp-small");
  },
};

// Added 26 December 2026.
export const OPENING = { a: 60, d: 120, lambda: 30 }; // px
export const fresnelNumber = ({ a, d, lambda }: { a: number; d: number; lambda: number }): number => (a * a) / (lambda * d);
export const ringEdge = (k: number, NF: number): number => Math.sqrt(k / NF); // edge of ring k over the radius of the opening
const zones: Picture = {
  entries: ["fresnel-number"], title: "How much further from the edge", w: 360, h: 236, still: 0,
  alt: "Left: a wall with an opening of radius a and a screen at the distance d. The path from the edge of the opening to the middle of the screen is a little longer than the level path from its centre, and the extra piece is marked. Right: three discs, one with four rings in two tints, one in a single tint, and one inside a much larger dashed circle.",
  caption: "Light from the edge of the opening has further to go to the middle of the screen than light from its centre. N_F counts the extra length (thick) in half wavelengths. Right: the opening as seen from there, tinted in rings. Light from neighbouring rings arrives out of step and partly cancels. N_F is the number of rings that fit into the opening. Far below 1 the opening is only the middle of the first ring (dashed), its light arrives nearly in step, and the pattern is the simple one of a far-away screen. The light has a single wavelength, and this screen is drawn far too close, so that the extra length can be seen.",
  draw() {
    const { a, d, lambda } = OPENING, x = 28, y = 100, X = x + d, R = Math.hypot(a, d), ux = -d / R, uy = -a / R, cx = 306, r = 22;
    const disc = (cy: number, NF: number): string => { const k = Math.floor(NF); return dot(cx, cy, r, "pp-nut") + (k > 1 ? range(k, 1, k - 1).map((i) => dot(cx, cy, r * ringEdge(i, NF), i % 2 ? "pp-block" : "pp-water") + dot(cx, cy, r * ringEdge(i, NF), "pp-line")).join("") : dot(cx, cy, r, "pp-block") + (NF < 1 ? dot(cx, cy, r * ringEdge(1, NF), "pp-dashed") : "")) + text(cx - 51, cy + 5, `${sym("N", "F")} = ${NF}`, "end"); };
    return line(x, 12, x, y - a, "pp-ground") + line(x, y + a, x, 188, "pp-ground") + line(X, 20, X, 180, "pp-line") + text(x + 8, 20, "wall", "start", "pp-small") + text(X - 7, 176, "screen", "end", "pp-small") + line(x, y, X, y, "pp-a") + line(x, y - a, X, y, "pp-a") + line(x, y - a, X + ux * d, y + uy * d, "pp-b pp-thick") + dot(X, y, 4, "pp-a pp-full")
      + upright(x - 9, y - a, y) + text(x - 17, y - a / 2 + 5, sym("a")) + line(48, y + 18, 48 + lambda, y + 18, "pp-line") + line(48, y + 13, 48, y + 23, "pp-line") + line(48 + lambda, y + 13, 48 + lambda, y + 23, "pp-line") + text(48 + lambda + 9, y + 23, sym("λ"), "start") + text(x + 24, y - a + 2, "extra length", "start", "pp-small") + span(x, 204, X, 204, "") + text(x + d / 2, 224, sym("d")) + line(172, 12, 172, 228, "pp-thin")
      + disc(36, 4) + disc(100, 1) + disc(180, 0.25);
  },
};
function upright(x: number, y1: number, y2: number): string { return line(x, y1, x, y2, "pp-line") + line(x - 4, y1, x + 4, y1, "pp-line") + line(x - 4, y2, x + 4, y2, "pp-line"); }
/** Bessel functions of a whole order, from their integrals. */
export const besselJ = (l: number, x: number): number => range(0, Math.PI, 48).reduce((s, q, i) => s + ((i % 48 ? 1 : 0.5) * Math.cos(l * q - x * Math.sin(q))) / 48, 0);
export const besselK = (l: number, x: number): number => range(0, 7, 140).reduce((s, q, i) => s + (i % 140 ? 1 : 0.5) * 0.05 * Math.exp(-x * Math.cosh(q)) * Math.cosh(l * q), 0);
export const CORES = [{ a: 4.1, modes: [{ l: 0, u: 1.528 }] }, { a: 9.25, modes: [{ l: 0, u: 1.955 }, { l: 1, u: 3.082 }, { l: 2, u: 4.063 }, { l: 0, u: 4.267 }] }]; // radii in μm, and the solutions u for each pattern
export const LIGHT = { lambda: 1.55, NA: 0.12 };
export const vNumber = (a: number): number => ((TAU / LIGHT.lambda) * a * LIGHT.NA);
/** Field of a pattern at r core radii: J inside the core, and K outside, joined at the edge. */
export const fieldAt = (l: number, u: number, V: number, r: number): number => { const w = Math.sqrt(V * V - u * u); return r <= 1 ? besselJ(l, u * r) : (besselJ(l, u) * besselK(l, w * r)) / besselK(l, w); };
/** How far u is from fitting the condition at the edge of the core. */
export const misfit = (l: number, u: number, V: number): number => { const w = Math.sqrt(V * V - u * u); return (u * besselJ(l - 1, u)) / besselJ(l, u) + (w * besselK(Math.abs(l - 1), w)) / besselK(l, w); };
let spots: string[][] | undefined;
/** Six tints of one pattern, each over the places brighter than a level, about (0, 0) with a core of radius 20 px. */
const drawSpots = (): string[][] => (spots ??= CORES.map(({ a, modes }) => modes.map(({ l, u }) => {
  const V = vNumber(a), rs = range(0, 1.75, 70), I = rs.map((r) => fieldAt(l, u, V, r) ** 2), max = Math.max(...I);
  return [0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92].map((c) => {
    const runs: number[][] = []; I.forEach((q, i) => { if (q / max >= c) { if (i && I[i - 1]! / max >= c) runs[runs.length - 1]!.push(i); else runs.push([i]); } });
    return runs.map((run) => range(0, Math.max(0, 2 * l - 1), Math.max(1, 2 * l - 1)).slice(0, Math.max(1, 2 * l)).map((k) => { const mid = (k * Math.PI) / Math.max(1, l), at = (i: number, s: number): P => { const f = l ? Math.acos(Math.sqrt(Math.min(1, (c * max) / I[i]!))) / l : Math.PI; return [20 * rs[i]! * Math.cos(mid + s * f), 20 * rs[i]! * Math.sin(mid + s * f)]; };
      const lo = run[0]!, hi = run[run.length - 1]!, ringOf = (i: number): P[] => range(0, TAU, 32).map((q): P => [20 * rs[i]! * Math.cos(q), 20 * rs[i]! * Math.sin(q)]);
      return l ? area([...run.map((i) => at(i, 1)), ...run.slice().reverse().map((i) => at(i, -1))]) : area(lo ? [...ringOf(hi), ...ringOf(lo).reverse()] : ringOf(hi)); }).join("")).join("");
  }).join("");
})));
const patterns: Picture = {
  entries: ["fibre-v-number"], title: "A wider core carries more patterns of light", w: 360, h: 232, still: 0,
  alt: "Two fibres cut across. The narrow core has V equal to 2.0, and below it is one pattern of light, a single spot. The core that is 2.25 times as wide has V equal to 4.5, and below it are four patterns: one spot, two spots, four spots, and a spot with a ring round it. Beside the wider fibre a small ruler marks five wavelengths.",
  caption: "Two fibres cut across, for the same light and with the same numerical aperture NA, drawn to one scale. The small ruler shows five wavelengths λ_0 of the light in a vacuum at that scale. V is the distance round the edge of the core, counted in these wavelengths, times NA. Below each fibre are the patterns of light that can travel along it. In them the circle is the edge of the core, drawn at one size for both fibres, and the brightest places are darkest. With V = 2.0 there is only one. The core that is 2.25 times as wide carries four. Patterns that differ only by a turn or by the direction of the electric field count as one. The core is round and has one refractive index, a little higher than that of the pale cladding round it, of which only the inner part is drawn.",
  draw() {
    const cxs = [54, 232], cy = 52, k = 4, at = [[54], [144, 202, 260, 318]], y = 178;
    return cxs.map((cx, i) => { const r = CORES[i]!.a * k, L = LIGHT.lambda * k; return dot(cx, cy, 44, "pp-glass") + dot(cx, cy, 44, "pp-thin") + dot(cx, cy, r, "pp-block") + line(cx, cy, cx + r, cy, "pp-line") + (i ? text(cx + r / 2, cy - 6, sym("a")) : text(cx + r + 9, cy + 5, sym("a"))) + (i ? line(cx + 60, cy, cx + 60 + 5 * L, cy, "pp-line") + range(0, 5, 5).map((j) => line(cx + 60 + j * L, cy - 6, cx + 60 + j * L, cy, "pp-line")).join("") + text(cx + 60 + 2.5 * L, cy + 18, `5${sym("λ", "0")}`) : "") + text(cx, 118, `${sym("V")} = ${vNumber(CORES[i]!.a).toFixed(1)}`); }).join("")
      + at.map((xs, i) => xs.map((x, j) => `<g transform="translate(${x} ${y})">${drawSpots()[i]![j]!}</g>` + dot(x, y, 20, "pp-line")).join("")).join("") + line(108, 12, 108, 222, "pp-thin") + text(54, 224, "one pattern", "middle", "pp-small") + text(232, 224, "four patterns", "middle", "pp-small");
  },
};
export const PARTS = { S1: 0.2, S2: 0.6, S3: 0.3, az: 20 * DEG, el: 20 * DEG }; // parts of S₀, and the direction from which the sphere is seen
export const polarised = Math.hypot(PARTS.S1, PARTS.S2, PARTS.S3);
const inside: Picture = {
  entries: ["polarisation-degree"], title: "One arrow inside a sphere", w: 360, h: 236, still: 0,
  alt: "A sphere with three axes for the Stokes parameters S1, S2 and S3 through its centre. A thick arrow from the centre ends inside the sphere. Dotted lines lead from its tip to the plane of the first two axes and on to those axes.",
  caption: "Take the Stokes parameters S₁, S₂ and S₃ as the three parts of one arrow. Its length is the intensity of the polarised part of the light. The sphere has the radius S₀, the whole intensity. The degree of polarisation p says how far the arrow reaches towards the sphere: all the way for fully polarised light, not at all for unpolarised light. Here the parts are 0.2, 0.6 and 0.3 of S₀, so p is 0.7. The arrow looks shorter because it is seen at a slant. The unpolarised part of the light adds to S₀ only.",
  draw() {
    const cx = 160, cy = 122, R = 92, { S1, S2, S3, az, el } = PARTS, at = (a: number, b: number, c: number): P => [cx + R * (b * Math.cos(az) - a * Math.sin(az)), cy + R * ((a * Math.cos(az) + b * Math.sin(az)) * Math.sin(el) - c * Math.cos(el))];
    const o = at(0, 0, 0), t = at(S1, S2, S3), f = at(S1, S2, 0), dots = (p: P, q: P): string => path([p, q], "pp-b pp-dots"), rim: P = [cx - R * Math.cos(35 * DEG), cy - R * Math.sin(35 * DEG)];
    return dot(cx, cy, R, "pp-glass") + dot(cx, cy, R, "pp-line") + path(range(0, TAU, 72).map((q) => at(Math.cos(q), Math.sin(q), 0)), "pp-dashed") + [at(1, 0, 0), at(0, 1, 0), at(0, 0, 1)].map((e) => arrow(...o, ...e, "pp-line", 8)).join("") + dots(t, f) + dots(f, at(S1, 0, 0)) + dots(f, at(0, S2, 0)) + dots(t, at(0, 0, S3)) + arrow(...o, ...t, "pp-a pp-thick", 12) + dot(...o, 4, "pp-line pp-full")
      + text(at(1, 0, 0)[0] - 13, at(1, 0, 0)[1] + 4, sym("S", "1"), "middle", "pp-on") + text(at(0, 1, 0)[0] + 18, at(0, 1, 0)[1] + 9, sym("S", "2"), "middle", "pp-on") + text(at(0, 0, 1)[0] + 14, at(0, 0, 1)[1] + 20, sym("S", "3"), "middle", "pp-on") + text(t[0] + 6, t[1] - 9, `${sym("p")}${sym("S", "0")}`, "middle", "pp-on") + line(...o, ...rim, "pp-thin") + text(cx - 34, cy - 36, sym("S", "0"), "middle", "pp-on")
      + text(264, 32, `on the sphere: ${sym("p")} = 1`, "middle", "pp-small") + text(292, 206, "at the centre:", "middle", "pp-small") + text(292, 223, `${sym("p")} = 0`, "middle", "pp-small");
  },
};

export const BEAMS: Picture[] = [ratios, shares, straight, leak, contrast, coat, combs, modes, manySlits, colours, twoPaths, waists, fronts, bells, relay, resonator, cone, spaced, ball, plate, halfWave, ellipse, stokes, resonance, fading, pulse, zones, patterns, inside];
