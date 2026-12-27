// Eyes, ears, microscopes, ultrasound, X-rays, magnetic resonance and radioactive tracers.
// Nuclei with a positive γ, such as hydrogen, turn clockwise when the main field points at the reader: dM/dt = γ M × B.
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type P = [number, number];
type V3 = [number, number, number];
const TAU = 2 * Math.PI;
/** A small curve y = f(x) between two places, drawn about the level mid. */
const wave = (x1: number, x2: number, mid: number, f: (x: number) => number, cls: string, k = 96): string => path(range(x1, x2, k).map((x): P => [x, mid - f(x)]), cls);
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
const oval = (x: number, y: number, rx: number, ry: number, cls: string): string => path(range(0, TAU, 60).map((u): P => [x + rx * Math.cos(u), y + ry * Math.sin(u)]), cls);
/** A ray with its arrowhead at the share q of the way. */
const ray = (x1: number, y1: number, x2: number, y2: number, cls: string, q = 0.55): string => line(x1, y1, x2, y2, cls) + arrow(x1 + (x2 - x1) * (q - 0.02), y1 + (y2 - y1) * (q - 0.02), x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, cls, 9);
const upright = (x: number, y: number, h: number, cls: string): string => arrow(x, y, x, y - h, cls, Math.min(9, Math.abs(h) * 0.6));
/** The outline of a thin lens; R > 0 bulges on both sides, R < 0 is hollow on both. */
function lens(x: number, y: number, half: number, R: number): string {
  const r = Math.abs(R), sag = (v: number): number => Math.sqrt(r * r - v * v) - Math.sqrt(r * r - half * half), w = (v: number): number => (R > 0 ? 1 + sag(v) : 2 + sag(0) - sag(v)), v = range(-half, half, 24);
  const rim = [...v.map((q): P => [x + w(q), y + q]), ...v.reverse().map((q): P => [x - w(q), y + q])];
  return area(rim, "pp-glass") + path([...rim, rim[0]!], "pp-line");
}
/** An eye whose lens stands at x and whose retina lies d further to the right. */
const ball = (x: number, y: number, d: number, r = d / 2 + 4): string => dot(x + d - r, y, r, "pp-nut");
/** A turning arrow about (x, y), from direction a to direction b. */
function swirl(x: number, y: number, r: number, a: number, b: number, cls: string): string {
  const s = Math.sign(b - a), at = (u: number): P => [x + r * Math.cos(u), y - r * Math.sin(u)], c = b - (s * 9) / r;
  return arc(x, y, r, a, c, cls) + arrow(...at(c - (s * 2) / r), ...at(b), cls, 9);
}
/** Space seen a little from above: x to the right, y away from the reader, z up. */
const TILT = 22 * DEG;
const seen = (x: number, y: number, k = 1) => ([a, b, c]: V3): P => [x + k * a, y - k * (c * Math.cos(TILT) + b * Math.sin(TILT))];

// ---------- the eye ----------
export const SIGHT = { di: 2, near: 100 / 14, power: (o: number): number => 100 / o + 100 / 2 }; // cm and dioptres
const focusing: Picture = {
  entries: ["eye-power", "accommodation-power"], title: "Looking far away and looking close", w: 360, h: 236, still: 0,
  alt: "Two eyes, one above the other. Parallel light from far away enters the upper one. Light that spreads from a point close by enters the lower one, whose lens is rounder. In both the light meets on the retina.",
  caption: "Above, light from very far away arrives as parallel rays, and the relaxed eye as a whole needs 50 dioptres. Below, a child looks at a point only 7 cm away; the retina stays 2.0 cm away, so the lens becomes rounder and the whole eye reaches 64 dioptres. The extra 14 dioptres come from the lens alone and are the accommodation A, an average for children. The eye is treated as one thin lens, and distances along the line of sight are to scale.",
  draw() {
    const k = 35, x = 276, X = x + SIGHT.di * k, o = SIGHT.near * k, up = 46, lo = 160;
    let s = ball(x, up, X - x) + ball(x, lo, X - x) + line(8, up, X, up, "pp-thin") + line(x - o, lo, X, lo, "pp-thin") + lens(x, up, 14, 31 * 1.3) + lens(x, lo, 14, 17 * 1.3);
    for (const h of [-10, 10]) s += ray(8, up + h, x, up + h, "pp-a", 0.5) + line(x, up + h, X, up, "pp-a") + ray(x - o, lo, x, lo + h, "pp-a", 0.5) + line(x, lo + h, X, lo, "pp-a");
    return s + dot(X, up, 3.5, "pp-b pp-full") + dot(X, lo, 3.5, "pp-b pp-full") + dot(x - o, lo, 5, "pp-b pp-full") + text(12, up - 22, "from far away", "start") + text(12, up + 34, `${sym("P")} = 50 D`, "start") + text(12, lo - 24, `${sym("P")} = 64 D`, "start") + span(x, 100, X, 100, "") + text(x - 9, 105, sym("d", "i"), "end") + span(x - o, 212, x, 212, sym("d", "o")) + line(x, up + 18, x, 95, "pp-thin pp-dash") + line(X, up + 6, X, 95, "pp-thin pp-dash") + line(x - o, lo + 8, x - o, 206, "pp-thin pp-dash") + line(x, lo + 18, x, 206, "pp-thin pp-dash");
  },
};
export const RETINA = { di: 84, o: 112, h: 28, image: (o: number): number => (-28 * 84) / o };
const imaged: Picture = {
  entries: ["retinal-image-height"], title: "Twice as far away, half as large", w: 360, h: 236, still: 0,
  alt: "Two eyes look at two arrows of the same height. The second arrow is twice as far away. The image on the retina is upside down in both eyes, and half as high in the second.",
  caption: "A ray through the centre of the lens goes straight on, so it shows where the tip of the object lands on the retina. The image is upside down. When the object is twice as far away, its image is half as high. The eye is drawn far too large compared with the distances, and the retina is taken as flat.",
  draw() {
    const x = 254, X = x + RETINA.di, h = RETINA.h;
    return [1, 2].map((k) => { const y = k === 1 ? 56 : 176, o = RETINA.o * k, H = RETINA.image(o); return ball(x, y, RETINA.di, 48) + lens(x, y, 18, 34) + line(x - o - 10, y, X, y, "pp-thin") + ray(x - o, y - h, X, y - H, "pp-c", 0.35) + upright(x - o, y, h, "pp-a") + upright(X, y, H, "pp-b") + text(x - o, y - h - 8, sym("h", "o")) + text(X + 5, y - H / 2 + 5, sym("h", "i"), "start") + span(x - o, y + 30, x, y + 30, `${k === 2 ? "2" : ""}${sym("d", "o")}`); }).join("") + span(x, 113, X, 113, "") + text(x - 9, 117, sym("d", "i"), "end");
  },
};
export const CORNEA = { R: 8, eye: 1.33, air: 1, power: (out: number): number => (1.33 - out) / 0.008 }; // mm and dioptres
const cornea: Picture = {
  entries: ["cornea-power"], title: "The cornea in air and under water", w: 360, h: 236, still: 0,
  alt: "Above, parallel rays go from air into an eye. They bend at its curved front and head for a point just behind the retina. Below, the eye is under water and the same rays go straight on.",
  caption: "In air, the curved front of the eye, drawn brown, bends light strongly. Alone it would bring the light together at the brown dot, a little behind the retina. Under water the index is 1.33 on both sides, so the cornea bends almost nothing, and the world looks blurred without goggles. The rays are close to the axis, and the radius of the cornea is 8 mm.",
  draw() {
    const k = 4, x = 146, R = CORNEA.R * k, r = 48, half = 20, sag = (v: number): number => R - Math.sqrt(R * R - v * v), cx = x + sag(half) + Math.sqrt(r * r - half * half), join = Math.asin(half / r), F = x + (CORNEA.eye / CORNEA.power(CORNEA.air)) * 1000 * k;
    let s = "";
    [60, 176].forEach((y, i) => {
      const rim: P[] = [...range(-half, half, 16).map((v): P => [x + sag(v), y + v]), ...range(Math.PI - join, -Math.PI + join, 48).map((a): P => [cx + r * Math.cos(a), y + r * Math.sin(a)])];
      if (i) s += box(0, 122, 360, 114, "pp-water");
      s += area(rim, "pp-water") + path(rim, "pp-line");
      for (const h of [-12, -5, 5, 12]) { const a = x + sag(h), wall = cx + Math.sqrt(r * r - h * h); s += ray(10, y + h, a, y + h, "pp-a", 0.5) + (i ? line(a, y + h, wall, y + h, "pp-a") : line(a, y + h, cx + r, y + (h * (F - cx - r)) / (F - a), "pp-a") + line(cx + r, y + (h * (F - cx - r)) / (F - a), F, y, "pp-thin pp-dash")); }
      s += path(range(-half, half, 16).map((v): P => [x + sag(v), y + v]), "pp-b") + text(12, y - 24, `${i ? "water" : "air"}, ${sym("n", "a")} = 1.${i ? "33" : "00"}`, "start") + text(cx + 2, y - 24, `${sym("n", "h")} = 1.33`);
    });
    return s + dot(F, 60, 4, "pp-b pp-full") + text(cx + r + 8, 94, "retina", "start", "pp-small") + line(cx + r + 6, 88, cx + r - 4, 78, "pp-thin");
  },
};
export const MYOPIA = { di: 72, gap: 16, s: 190, rest: 1 / (1 / 72 + 1 / 206) };
const nearsighted: Picture = {
  entries: ["nearsighted-correction"], title: "Glasses that make far things seem near", w: 360, h: 236, still: 0,
  alt: "Above, parallel rays meet inside a nearsighted eye before they reach the retina, and spread into a patch. Below, a hollow lens in front of the eye spreads the rays so that they seem to come from the far point, and they meet on the retina.",
  caption: "Above, a nearsighted eye without glasses brings light from far away together too early, and the retina gets a blurred patch. Below, a hollow lens spreads the light. It now seems to come from the far point, the furthest place that this eye sees sharply. The far point is drawn much too close, and s is measured from the glasses.",
  draw() {
    const { di, gap, s: far, rest } = MYOPIA, x = 268, X = x + di, g = x - gap, F = g - far, up = 48, lo = 152;
    let s = ball(x, up, di) + ball(x, lo, di) + line(8, up, X, up, "pp-thin") + line(8, lo, X, lo, "pp-thin") + lens(x, up, 15, 24) + lens(x, lo, 15, 24) + lens(g, lo, 20, -50);
    for (const h of [-10, 10]) { const q = (h * (far + gap)) / far; s += ray(8, up + h, x, up + h, "pp-a", 0.5) + line(x, up + h, X, up - (h * (di - rest)) / rest, "pp-a") + ray(8, lo + h, g, lo + h, "pp-a", 0.68) + line(g, lo + h, x, lo + q, "pp-a") + line(x, lo + q, X, lo, "pp-a") + line(F, lo, g, lo + h, "pp-b pp-dash"); }
    const b = (10 * (di - rest)) / rest;
    return s + line(X, up - b, X, up + b, "pp-b pp-thick") + dot(X, lo, 3.5, "pp-b pp-full") + dot(F, lo, 4, "pp-b pp-full") + text(12, up - 22, "without glasses", "start") + text(12, lo - 26, "with glasses", "start") + text(F, lo + 32, "far point") + span(F, 208, g, 208, sym("s")) + line(g, lo + 24, g, 202, "pp-thin pp-dash");
  },
};
export const READING = { di: 72, gap: 16, o: 110, near: 206, strong: 1 / (1 / 72 + 1 / 222) };
const farsighted: Picture = {
  entries: ["farsighted-correction"], title: "Glasses that make near things seem further away", w: 360, h: 240, still: 0,
  alt: "Above, light from a point close to a farsighted eye reaches the retina before it has come together, and makes a patch. Below, a bulging lens in front of the eye bends the light so that it seems to come from the near point further away, and it meets on the retina.",
  caption: "Above, a farsighted eye tries its hardest, but the light from a close point would only meet behind the retina, so it makes a blurred patch. Below, a bulging lens bends the light. It now seems to come from the near point, the closest place that this eye sees sharply. The distances are drawn too short compared with the eye, and are measured from the glasses.",
  draw() {
    const { di, gap, o, near, strong } = READING, x = 268, X = x + di, g = x - gap, O = g - o, N = g - near, up = 44, lo = 140, late = 1 / (1 / strong - 1 / (o + gap));
    let s = ball(x, up, di) + ball(x, lo, di) + line(O, up, X, up, "pp-thin") + line(N, lo, X, lo, "pp-thin") + lens(x, up, 15, 17) + lens(x, lo, 15, 17) + lens(g, lo, 20, 50);
    for (const h of [-12, 12]) { const q = (h * (near + gap)) / near; s += ray(O, up, x, up + h, "pp-a", 0.55) + line(x, up + h, X, up + h * (1 - di / late), "pp-a") + ray(O, lo, g, lo + h, "pp-a", 0.55) + line(g, lo + h, x, lo + q, "pp-a") + line(x, lo + q, X, lo, "pp-a") + line(N, lo, g, lo + h, "pp-b pp-dash"); }
    const b = 12 * (1 - di / late);
    return s + line(X, up - b, X, up + b, "pp-b pp-thick") + dot(X, lo, 3.5, "pp-b pp-full") + dot(O, up, 5, "pp-a pp-full") + dot(O, lo, 5, "pp-a pp-full") + dot(N, lo, 4, "pp-b pp-full") + text(12, up - 20, "without glasses", "start") + text(12, lo - 24, "with glasses", "start") + text(N, lo + 24, "near point") + span(O, 178, g, 178, sym("d", "o")) + span(N, 214, g, 214, sym("d", "near")) + line(g, lo + 24, g, 208, "pp-thin pp-dash") + line(O, lo + 8, O, 172, "pp-thin pp-dash");
  },
};
export const ACUITY = { x: 40, L: 150 };
const acuity: Picture = {
  entries: ["visual-acuity-distance"], title: "Two pairs of points that look equally close together", w: 360, h: 206, still: 0,
  alt: "Lines from an eye fan out at an angle theta. A pair of points at distance L and a pair twice as far apart at distance 2L both just fill the angle.",
  caption: "Both pairs of points fill the same angle θ at the eye, so they look equally close together. Twice as far away, the points must be twice as far apart. At the limit of an eye with 20/20 vision θ is one sixtieth of a degree, and two points 1 cm apart can just be told apart from 34 m. The angle is drawn about 900 times too large.",
  draw() {
    const x = 28, y = 122, { x: h, L } = ACUITY, a = Math.atan(h / L), end = 2 * L + 14;
    let s = line(x, y, x + end, y, "pp-thin") + line(x, y, x + end, y - (end * h) / L, "pp-thin") + dot(x - 6, y, 11, "pp-nut") + dot(x + 1, y, 4, "pp-line pp-full") + arc(x, y, 64, 0, a, "pp-line") + text(x + 80, y - 5, sym("θ"), "middle", "pp-on");
    for (const k of [1, 2]) s += line(x + k * L, y, x + k * L, y - k * h, "pp-b") + dot(x + k * L, y, 5, "pp-a pp-full") + dot(x + k * L, y - k * h, 5, "pp-a pp-full") + path([[x + k * L - 9, y], [x + k * L - 9, y - 9], [x + k * L, y - 9]], "pp-thin") + text(x + k * L + (k === 1 ? 9 : -10), y - (k * h) / 2 + 5, `${k === 2 ? "2" : ""}${sym("x")}`, k === 1 ? "start" : "end", "pp-on");
    return s + span(x, 146, x + L, 146, sym("L")) + span(x, 180, x + 2 * L, 180, `2${sym("L")}`);
  },
};

/** Brightness of the spot that a round opening makes, with v = RIM at the first dark ring, where the Bessel function J1 is zero. */
export const RIM = 3.8317;
const J1 = (v: number): number => range(0, Math.PI, 60).reduce((s, u, i) => s + ((i % 60 ? 1 : 0.5) * Math.cos(u - v * Math.sin(u))) / 60, 0);
export const spot = (v: number): number => (Math.abs(v) < 1e-6 ? 1 : ((2 * J1(v)) / v) ** 2);
export const PUPIL = { d: 150, wide: 24, narrow: 12, D: (a: number): number => (22 * 24) / a }; // half width of the pupil, and the spot
const pupils: Picture = {
  entries: ["retinal-spot-size"], title: "A wider cone of light, a smaller spot", w: 360, h: 236, still: 0,
  alt: "Two cones of light run from a pupil to the retina. The cone from the wide pupil makes a narrow peak of brightness. The cone from a pupil half as wide makes a peak twice as wide.",
  caption: "The cornea and lens, which are not drawn, bring the light together in a cone behind the pupil. Light also spreads a little when it passes the pupil, so even a perfect eye makes a spot and not a point. The curves on the right show how the brightness falls off across the spot, and D is the width up to the first dark ring. A pupil half as wide gives half the angle θ and a spot twice as wide; the spots are drawn several hundred times too large.",
  draw() {
    const x = 74, X = x + PUPIL.d;
    return [PUPIL.wide, PUPIL.narrow].map((a, i) => {
      const y = 58 + i * 116, D = PUPIL.D(a), th = Math.atan(a / PUPIL.d);
      return area([[x, y - a], [X, y], [x, y + a]]) + line(8, y, X, y, "pp-thin") + ray(8, y - a, x, y - a, "pp-a", 0.7) + ray(8, y + a, x, y + a, "pp-a", 0.7) + line(x, y - a, X, y, "pp-a") + line(x, y + a, X, y, "pp-a") + line(x, y - 46, x, y - a - 1, "pp-ground") + line(x, y + a + 1, x, y + 46, "pp-ground") + line(X, y - 50, X, y + 50, "pp-line")
        + arc(X, y, 96, Math.PI, Math.PI + th, "pp-line") + text(X - 60, y + 27, sym("θ"), "middle", "pp-on") + line(X - 68, y + 15, X - 88, y + 4, "pp-thin") + path(range(-46, 46, 80).map((v): P => [X + 58 * spot((v * 2 * RIM) / D), y + v]), "pp-b") + [-1, 1].map((q) => line(X, y + (q * D) / 2, 306, y + (q * D) / 2, "pp-thin pp-dash")).join("") + span(306, y - D / 2, 306, y + D / 2, "") + text(316, y + 5, `${i ? "2" : ""}${sym("D")}`, "start");
    }).join("") + text(x + 6, 18, "pupil", "start", "pp-small") + text(X - 6, 18, "retina", "end", "pp-small");
  },
};

// ---------- the ear ----------
export const LOUD = [1, 2, 10, 100].map((ratio) => ({ ratio, dB: 10 * Math.log10(ratio), side: 8 * Math.sqrt(ratio) }));
const louder: Picture = {
  entries: ["sound-level-difference", "sound-intensity-level"], title: "Ten times as intense is always 10 dB more", w: 360, h: 176, still: 0,
  alt: "Four squares stand on an even scale of decibels. Their areas are 1, 2, 10 and 100 times the first, and they stand at 0, 3, 10 and 20 decibels more.",
  caption: "The area of each square stands for the intensity of a sound, compared with the first one. The scale below shows how many decibels more that is. Each step of 10 dB multiplies the intensity by ten, and twice the intensity is about 3 dB more. If the first sound has the reference intensity I₀ = 10⁻¹² W/m², about the faintest that people can hear, its level is 0 dB, and the scale then shows the level β of each of the other sounds.",
  draw() {
    const y = 120, x = (dB: number): number => 30 + 13 * dB;
    let s = arrow(12, y, 352, y, "pp-line", 8);
    for (const { ratio, dB, side } of LOUD) s += rect(x(dB) - side / 2, y - side, side, side, "pp-area") + rect(x(dB) - side / 2, y - side, side, side, "pp-a") + line(x(dB), y, x(dB), y + 6, "pp-line") + text(x(dB), y + 22, `${ratio > 1 ? "+" : ""}${Math.round(dB)} dB`, "middle", "pp-small") + text(x(dB), y - side - 8, `×${ratio}`);
    return s + text(14, 20, `intensity: ${sym("I", "2")}/${sym("I", "1")}`, "start") + text(180, 166, `difference in level: ${sym("β", "2")} − ${sym("β", "1")}`);
  },
};
const canal: Picture = {
  entries: ["ear-canal-resonance"], title: "A quarter of a wave fits in the ear canal", w: 360, h: 226, still: 0.3, loop: 3,
  alt: "The ear canal as a short tube, open on the left and closed by the eardrum on the right. The air moves to and fro, most at the opening and not at all at the eardrum. A whole wave below is four times as long as the canal.",
  caption: "The upright lines are layers of air. At the eardrum they can hardly move and at the opening they move most, and the brown curves show how far they move at each place. So at the lowest resonance a quarter of a wave fits in the canal, and the whole wavelength λ is 4L. For 2.5 cm that is about 3500 vibrations a second, shown about ten thousand times slower, with the movement drawn much too large and the canal as an even tube.",
  draw(t) {
    const L = 74, X = 330, x = X - L, y = 68, c = Math.cos((TAU * t) / 3), at = (u: number): number => 14 * Math.sin((Math.PI * u) / (2 * L)), Y = 168;
    let s = `<g>${area([[x, y - 46], [350, y - 46], [350, y + 46], [x, y + 46], [x - 10, y + 40], [x - 12, y + 28], [x, y + 20], [X, y + 20], [X, y - 20], [x, y - 20], [x - 14, y - 26], [x - 26, y - 46], [x - 20, y - 58], [x - 6, y - 58]], "pp-block")}</g>` + line(X, y - 20, X, y + 20, "pp-a pp-thick");
    for (let u = 7; u <= L; u += 9.5) { const q = X - u + 0.5 * c * at(u); s += line(q, y - 17, q, y + 17, "pp-thin"); }
    for (const q of [-1, 1]) s += path(range(0, L, 24).map((u): P => [X - u, y - q * at(u)]), "pp-b");
    s += span(x, 126, X, 126, sym("L")) + line(X - 4 * L, Y, X, Y, "pp-thin") + path(range(L, 4 * L, 80).map((u): P => [X - u, Y - at(u)]), "pp-b pp-dash") + path(range(0, L, 30).map((u): P => [X - u, Y - at(u)]), "pp-b pp-thick") + span(X - 4 * L, 200, X, 200, `${sym("λ")} = 4${sym("L")}`);
    return s + text(218, 24, "outer ear", "end", "pp-small") + text(218, y + 5, "ear canal", "end", "pp-small") + line(222, y, x + 4, y, "pp-thin") + text(218, y + 44, "eardrum", "end", "pp-small") + line(222, y + 40, X - 2, y + 14, "pp-thin");
  },
};

// ---------- ultrasound ----------
export const WALLS = [1, 5, 429 / 1.5e6].map((Z) => ({ Z, a: ((Z - 1) / (Z + 1)) ** 2, T: (4 * Z) / (1 + Z) ** 2 })); // Z₂ in units of Z₁
const boundary: Picture = {
  entries: ["ultrasound-reflection", "ultrasound-transmission", "acoustic-impedance"], title: "How much sound gets through?", w: 360, h: 226, still: 0,
  alt: "Three boundaries between two materials, with bands for the sound. With equal acoustic impedances all of it passes. With five times the impedance behind the boundary, 44 percent comes back and 56 percent passes. With air behind it, 99.9 percent comes back.",
  caption: "Sound comes from the left, where the acoustic impedance is Z_1, and meets a boundary straight on; Z_2 is the impedance behind it. The thickness of each band is its share of the intensity: the part a comes back, and the part T = 1 − a goes on. With equal impedances all of it passes, and the bigger the ratio between the two, the more comes back. Air has only about 1/3500 of the impedance of water, so an air gap sends back nearly everything, and T is the same in both directions.",
  draw() {
    const m = 186, k = 26, band = (x1: number, x2: number, y: number, w: number, cls: string): string => { const q = Math.sign(x2 - x1) * 12, p = Math.max(4, w / 2 + 4); return area([[x1, y - w / 2], [x2 - q, y - w / 2], [x2 - q, y - p], [x2, y], [x2 - q, y + p], [x2 - q, y + w / 2], [x1, y + w / 2]], cls); };
    return WALLS.map(({ a, T }, i) => {
      const y = 6 + i * 73, u = y + 20, d = y + 51;
      return rect(8, y, m - 8, 68, "pp-water") + rect(m, y, 166, 68, "pp-block") + band(18, m, u, k, "pp-area") + text(24, u + 5, "100%", "start")
        + (a ? band(m - 2, 18, d, k * a, "pp-area-b") + text(m - 12, d + 5, i === 2 ? "99.9% back" : "44% back", "end") : text(m - 12, d + 5, "nothing comes back", "end")) + band(m, 342, u, k * T, "pp-area") + text(m + 14, i === 2 ? u - 4 : u + 5, `${["100%", "56%", "0.1%"][i]} on`, "start") + (i === 2 ? line(m + 2, u, 332, u, "pp-thin") : "") + text(m + 14, d + 8, ["", "", "air: "][i] + `${sym("Z", "2")} = ${["", "5", ""][i]}${sym("Z", "1")}${i === 2 ? "/3500" : ""}`, "start");
    }).join("");
  },
};
export const PING = { v: 1.5, d: 3, back: 4 }; // mm/µs, mm, µs
const echo: Picture = {
  entries: ["ultrasound-echo-depth"], title: "There and back again", w: 360, h: 236, still: 2.9, loop: 5,
  alt: "A short pulse of sound leaves a probe, crosses soft tissue, is thrown back by a bone and returns. A graph of the signal at the probe has the pulse at the start and a smaller echo at 4 microseconds.",
  caption: "The sound goes to the bone and back, so in the time t it covers twice the depth d. At 1500 m/s an echo after 4.0 µs means a depth of 3.0 mm. The scanner is shown a million times slower than it is. The part of the sound that goes on into the bone is left out.",
  draw(t) {
    const x0 = 36, k = 80, X = x0 + PING.d * k, y = 50, lump = (c: number, h: number) => (x: number): number => h * Math.exp(-(((x - c) / 8) ** 2)) * Math.cos((x - c) / 1.9), c = t < 2 ? x0 + PING.v * k * t : X - PING.v * k * (t - 2), gx = 56, gy = 172, p = 60, sig = (x: number): number => lump(gx, 20)(x) + lump(gx + PING.back * p, 12)(x);
    let s = rect(x0, 20, X - x0, 60, "pp-water") + box(X, 20, 70, 60) + box(6, 26, x0 - 6, 48, "pp-nut") + text(X + 36, y + 5, "bone") + text(22, 17, "probe", "middle", "pp-small");
    if (t < 4) { const h = t < 2 ? 24 : 14, a = Math.max(x0 + 1, c - 22), b = Math.min(X - 1, c + 22); if (b > a) s += wave(a, b, y, lump(c, h), "pp-a", 60); if (Math.abs(t - 2) > 0.25 && c > x0 + 30) { const g = t < 2 ? 1 : -1; s += arrow(c - 14 * g, 32, c + 14 * g, 32, "pp-line", 8); } }
    s += span(x0, 96, X, 96, `${sym("d")} = 3.0 mm`) + arrow(gx, gy, 356, gy, "pp-thin", 7) + text(gx + 4 * p + 28, gy + 41, "µs", "middle", "pp-small") + text(8, 138, "signal at the probe", "start", "pp-small") + wave(gx - 16, 350, gy, sig, "pp-thin", 300) + wave(gx, Math.max(gx + 1, gx + t * p), gy, sig, "pp-b", 260) + dot(gx + t * p, gy - sig(gx + t * p), 4, "pp-b pp-full");
    for (let i = 0; i <= 4; i++) s += line(gx + i * p, gy + 21, gx + i * p, gy + 27, "pp-line") + text(gx + i * p, gy + 41, String(i), "middle", "pp-small");
    return s + line(gx, gy + 24, gx + 4 * p, gy + 24, "pp-line") + text(gx + 2 * p, gy + 57, `${sym("t")} = 2${sym("d")}/${sym("v")}`) + text(gx + 20, 152, "sent", "start", "pp-small") + text(gx + 4 * p, 152, "echo", "middle", "pp-small");
  },
};
export const DETAIL = { d: 22, waves: [70, 44, 26] }; // spacing of the layers, and v/f
const detail: Picture = {
  entries: ["ultrasound-depth-resolution"], title: "Two layers, two echoes", w: 360, h: 236, still: 0,
  alt: "Two layers lie a distance d apart and each throws back one short wave. In the top row the waves are long and the two echoes overlap. In the middle row one echo starts just where the other ends. In the bottom row the waves are short and there is a gap between them.",
  caption: "Each layer sends back an echo, here moving to the left. The one from the back layer has to go in and out again, so it is 2d behind. A pulse of one vibration is v/f long. If that is longer than 2d the two echoes overlap and look like one. With a higher frequency they come apart; the second row is the limit, d = v/(2f).",
  draw() {
    const x = 104, { d, waves } = DETAIL, X = 292;
    let s = rect(X, 14, d, 168, "pp-water") + line(X, 14, X, 182, "pp-line") + line(X + d, 14, X + d, 182, "pp-line") + span(X, 198, X + d, 198, sym("d"));
    waves.forEach((w, i) => { const y = 42 + i * 56, one = (at: number, cls: string): string => wave(at, at + w, y, (u) => 17 * Math.sin((TAU * (u - at)) / w), cls, 40); s += line(x - 12, y, X - 40, y, "pp-thin") + one(x, "pp-a") + one(x + 2 * d, "pp-b pp-dash") + text(8, y + 5, [`low ${sym("f")}`, `${sym("f")} = ${sym("v")}/(2${sym("d")})`, `high ${sym("f")}`][i]!, "start"); });
    return s + arrow(X - 34, 42, X - 62, 42, "pp-line", 8) + span(x, 198, x + 2 * d, 198, `2${sym("d")}`) + line(x, 172, x, 192, "pp-thin pp-dash") + line(x + 2 * d, 172, x + 2 * d, 192, "pp-thin pp-dash");
  },
};

// ---------- microscopes ----------
export const CONES = [{ n: 1, a: 30 * DEG, H: 90 }, { n: 1, a: 60 * DEG, H: 30 }, { n: 1.5, a: 60 * DEG, H: 30 }].map((c) => ({ ...c, NA: c.n * Math.sin(c.a) }));
const cones: Picture = {
  entries: ["numerical-aperture"], title: "How much light the lens takes in", w: 360, h: 206, still: 0,
  alt: "Three lenses above a specimen. The first is far away and takes in a narrow cone of light. The second is close and takes in a wide cone. The third takes in the same wide cone, with oil between the lens and the specimen.",
  caption: "Light spreads from one point of the specimen, and the lens catches a cone of it. The angle α is measured from the middle of the cone to its edge. A wider cone gives a larger numerical aperture NA. Oil has a higher refractive index n than air, so for the same angle it raises the number further, here above 1.",
  draw() {
    const y = 144;
    return CONES.map(({ n: index, a, H, NA }, i) => {
      const x = 62 + i * 118, w = H * Math.tan(a), r = i ? 17 : 34, top = y - H;
      return (i === 2 ? area([[x - w, top], [x + w, top], [x + w - 4, y], [x - w + 4, y]], "pp-water") : "") + area([[x, y], [x - w, top], [x + w, top]], "pp-area-b") + line(x, y, x, top, "pp-thin pp-dash") + line(x, y, x - w, top, "pp-b") + line(x, y, x + w, top, "pp-b") + `<path d="M${x - w} ${top}H${x + w}Q${x} ${top - 34} ${x - w} ${top}z" class="pp-glass"/><path d="M${x - w} ${top}H${x + w}Q${x} ${top - 34} ${x - w} ${top}z" class="pp-line"/>` + line(x - 56, y, x + 56, y, "pp-ground") + arc(x, y, r, Math.PI / 2 - a, Math.PI / 2, "pp-line") + text(x + (i ? 0 : 13), i ? y - 40 : y - 42, i ? "" : sym("α"), "middle", "pp-on") + (i ? line(x + 11, y - 12, x + 32, y - 4, "pp-thin") + text(x + 40, y - 4, sym("α")) : "")
        + text(x, y + 21, `${i === 2 ? "oil" : "air"}, ${sym("n")} = ${index.toFixed(1)}`) + text(x, y + 44, `NA = ${NA.toFixed(2)}`);
    }).join("");
  },
};
export const APART = { x: 10, d: 74, D: [36, 72], ratio: [0.6, 1.2] }; // ratio: spacing divided by 1.22 λd/D
const apart: Picture = {
  entries: ["microscope-resolving-power", "microscope-resolution-numerical-aperture"], title: "The same two points through two lenses", w: 360, h: 240, still: 0,
  alt: "Two points close together lie below a small lens and below a lens twice as wide at the same distance. Above the small lens the picture has a single broad peak. Above the wide lens it has two separate peaks.",
  caption: "Light spreads when it passes a lens, so each point becomes a blurred spot, drawn dashed and dotted, and the solid line is the brightness of the whole picture. The two points are equally far apart on both sides. For the small lens that is less than its smallest distance x, and the points melt into one. The lens twice as wide, with the larger numerical aperture, makes spots half as wide at the same distance d and with the same colour of light, so its x is half as large and the points come apart.",
  draw() {
    const y = 210, l = y - APART.d, g = 104, u = 27; // u: the drawn spacing of the two spots
    return APART.D.map((D, i) => {
      const x = 96 + i * 168, w = u / APART.ratio[i]!, at = (c: number) => (q: number): number => 40 * spot(((q - x - (c * u) / 2) * RIM) / w), a = at(-1), b = at(1), half = D / 2;
      let s = [-1, 1].map((q) => line(x + (q * APART.x) / 2, y, x - half, l, q < 0 ? "pp-b pp-dash" : "pp-c pp-dots") + line(x + (q * APART.x) / 2, y, x + half, l, q < 0 ? "pp-b pp-dash" : "pp-c pp-dots") + dot(x + (q * APART.x) / 2, y, 3.5, `${q < 0 ? "pp-b" : "pp-c"} pp-full`)).join("");
      s += `<g transform="rotate(90 ${x} ${l})">${lens(x, l, half, i ? 90 : 50)}</g>` + line(x - 74, g, x + 74, g, "pp-line") + wave(x - 74, x + 74, g, a, "pp-b pp-dash", 74) + wave(x - 74, x + 74, g, b, "pp-c pp-dots", 74) + wave(x - 74, x + 74, g, (q) => a(q) + b(q), "pp-a", 100);
      return s + text(x, y + 22, i ? `further apart than ${sym("x")}` : `closer than ${sym("x")}`) + text(x, 18, i ? "two points" : "one blur", "middle") + (i ? "" : span(x + 58, y, x + 58, l, "").replace(/<text.*$/, "") + text(x + 68, (y + l) / 2 + 5, sym("d"), "start")) + text(x - half - 10, l + 5, `${i ? "2" : ""}${sym("D")}`, "end");
    }).join("") + text(6, 92, "picture", "start", "pp-small");
  },
};

// ---------- X-rays and gamma rays ----------
export const TUBE = [1, 0.7, 0.45, 0.2, 0]; // share of the electron's energy that one photon gets
const tube: Picture = {
  entries: ["x-ray-tube-maximum-energy"], title: "No photon gets more than one electron has", w: 360, h: 226, still: 0,
  alt: "Five bars of equal height, one for each electron. The first is all photon. In the next ones the photon part gets smaller, and in the last there is no photon. A dashed line at the top of the bars is marked E max equals e V.",
  caption: "Each bar is the energy of one electron when it hits the metal. The voltage V gives every electron the same energy, eV, if it starts from rest. The shaded part goes into one photon of X-rays; at best that is all of it, which sets the limit E_max. The rest becomes heat or other photons. Most photons get less than the limit.",
  draw() {
    const g = 188, H = 142, w = 44;
    let s = arrow(56, g, 56, 18, "pp-thin", 7) + text(50, 24, "energy", "end", "pp-small");
    TUBE.forEach((q, i) => { const x = 68 + i * 57; s += rect(x, g - H, w, H, "pp-nut") + (q ? rect(x, g - q * H, w, q * H, "pp-area") + line(x, g - q * H, x + w, g - q * H, "pp-a") : "") + box(x, g - H, w, H, "pp-frame") + (q ? text(x + w / 2, g - 8, "photon", "middle", "pp-small") : "") + (q < 0.8 ? text(x + w / 2, g - H + 20, "rest", "middle", "pp-small") : ""); });
    return s + line(50, g - H, 352, g - H, "pp-b pp-dash") + text(200, g - H - 12, `${sym("E", "max")} = ${sym("e")}${sym("V")}`) + line(56, g, 352, g, "pp-ground") + text(206, g + 24, "five electrons, one bar each");
  },
};
export const BEAM = { start: 32, depth: (k: number): number => Math.log2(32 / (k + 0.5)) }; // in layers that let half through
const beam: Picture = {
  entries: ["gamma-attenuation"], title: "Each layer stops the same share", w: 360, h: 206, still: 0,
  alt: "32 lines enter a block of five equal layers from the left. Some end in each layer. 16 are left after the first layer, then 8, 4, 2 and 1.",
  caption: "Each line is one photon, and a dot shows where it is absorbed or scattered out of the beam. Every layer lets half of the photons that reach it through, so 32 become 16, then 8, 4, 2 and 1. Real photons are stopped at random, so with so few of them the numbers would vary. All photons here have the same energy, and the material is the same all the way.",
  draw() {
    const x = 66, w = 50, y = 24, p = 4.2, H = 33 * p;
    let s = box(x, y, 5 * w, H, "pp-water");
    for (let i = 0; i <= 5; i++) s += line(x + i * w, y, x + i * w, y + H + 6, i % 5 ? "pp-thin" : "pp-line") + text(x + i * w, y + H + 22, String(32 / 2 ** i));
    for (let k = 0; k < 32; k++) { const q = y + ((((k * 13 + 5) % 32) + 1) * p), D = BEAM.depth(k); s += line(8, q, D > 5 ? 352 : x + D * w, q, "pp-ring") + (D > 5 ? "" : dot(x + D * w, q, 2, "pp-b pp-full")); }
    return s + text(8, y + H + 22, "left:", "start", "pp-small") + arrow(x, y + H + 32, x + 5 * w, y + H + 32, "pp-thin", 7) + text(x + 5 * w + 14, y + H + 37, sym("x"));
  },
};
const PAIR = { at: [142, 96] as P, from: [108, 140] as P, ring: [118, 118] as P, R: 92, dir: 28 * DEG, v: 60 };
/** Distance from the place of annihilation to the ring, in the direction of one photon or of the other. */
export const reach = (sign: number): number => { const [x, y] = PAIR.at, [a, b] = PAIR.ring, ux = sign * Math.cos(PAIR.dir), uy = -sign * Math.sin(PAIR.dir), p = (x - a) * ux + (y - b) * uy; return -p + Math.sqrt(p * p + PAIR.R ** 2 - (x - a) ** 2 - (y - b) ** 2); };
const pet: Picture = {
  entries: ["annihilation-photon-energy"], title: "Two gamma rays, back to back", w: 360, h: 236, still: 1.7, loop: 5,
  alt: "Inside a ring of detectors a positron wanders a short way and meets an electron. Both disappear, and two gamma rays fly off in opposite directions until each one hits the ring.",
  caption: "A positron from the tracer (black dot) meets an electron, and both disappear. Two gamma rays leave in opposite directions, each with the rest energy of one electron. The two detectors that are hit show the line on which it happened, and many such lines make a PET picture. The path of the positron is drawn much too long, and the two particles are almost at rest when they meet.",
  draw(t) {
    const [cx, cy] = PAIR.ring, [x, y] = PAIR.at, [fx, fy] = PAIR.from, R = PAIR.R, dir = PAIR.dir, far = [reach(1), reach(-1)], run = PAIR.v * Math.max(0, t - 1), track: P[] = [[fx, fy], [fx + 16, fy - 6], [fx + 8, fy - 24], [fx + 28, fy - 26], [x, y]], hits = [1, -1].map((s, i) => Math.atan2(cy - (y - s * far[i]! * Math.sin(dir)), x + s * far[i]! * Math.cos(dir) - cx));
    let s = oval(cx, cy, 66, 52, "pp-water") + oval(cx, cy, 66, 52, "pp-line");
    for (let i = 0; i < 28; i++) { const a = (i * TAU) / 28, near = hits.findIndex((h, j) => Math.abs(Math.atan2(Math.sin(a - h), Math.cos(a - h))) <= TAU / 56 && run >= far[j]!), e = 0.092, at = (r: number, b: number): P => [cx + r * Math.cos(b), cy - r * Math.sin(b)]; s += area([at(R, a - e), at(R + 14, a - e), at(R + 14, a + e), at(R, a + e)], near < 0 ? "pp-block" : "pp-b pp-full"); }
    s += dot(fx, fy, 4, "pp-line pp-full") + path(track, "pp-thin");
    const u = Math.min(t, 1) * 4, j = Math.min(3, Math.floor(u)), pos: P = [track[j]![0] + (track[j + 1]![0] - track[j]![0]) * (u - j), track[j]![1] + (track[j + 1]![1] - track[j]![1]) * (u - j)];
    if (t < 1) s += dot(x, y, 6, "pp-nut") + text(x, y + 4.5, "−") + dot(...pos, 6, "pp-nut") + text(pos[0], pos[1] + 5, "+");
    else [1, -1].forEach((q, i) => {
      const go = Math.min(run, far[i]!), ux = q * Math.cos(dir), uy = -q * Math.sin(dir), tail = Math.max(0, go - 30);
      s += line(x, y, x + ux * go, y + uy * go, "pp-a pp-dash");
      if (run < far[i]!) s += path(range(tail, go, 30).map((d): P => [x + ux * d - uy * 4 * Math.sin(d / 1.5), y + uy * d + ux * 4 * Math.sin(d / 1.5)]), "pp-b");
    });
    return s + dot(x, y, 2.5, "pp-b pp-full") + text(240, 60, "each gamma ray:", "start") + text(240, 84, `${sym("E")} = ${sym("m", "e")}${sym("c")}²`, "start") + text(240, 106, "= 0.511 MeV", "start") + text(244, 180, "ring of", "start", "pp-small") + text(244, 197, "detectors", "start", "pp-small") + line(240, 180, 214, 172, "pp-thin");
  },
};

// ---------- magnetic resonance: the spins ----------
/** Direction of a magnetisation that turns once in `period` seconds round a field along z, tipped by `tip` from it. */
export const turning = (t: number, period: number, tip: number): V3 => [Math.sin(tip) * Math.cos((TAU * t) / period), -Math.sin(tip) * Math.sin((TAU * t) / period), Math.cos(tip)];
const larmor: Picture = {
  entries: ["larmor-frequency"], title: "Twice the field, twice as fast", w: 360, h: 236, still: 0.3, loop: 4,
  alt: "Two slanted arrows turn round upright magnetic fields, like tops. The field on the right is twice as strong, and the arrow there goes round twice as fast. Seen from above, both go round clockwise.",
  caption: "Each slanted arrow is the magnetisation of some hydrogen nuclei. It turns round the direction of the field and keeps the same slant, because relaxation is left out. In twice the field it turns twice as fast. Seen from above, with the field pointing at you, it goes clockwise.",
  draw(t) {
    const tip = 38 * DEG, k = 100;
    return [1, 2].map((q, i) => {
      const x = 104 + i * 172, y = 172, at = seen(x, y, k), M = at(turning(t, 4 / q, tip)), rim = range(0, 1, 60).map((u) => at(turning(u, 1, tip))), a = at(turning(0.21, 1, tip)), b = at(turning(0.25, 1, tip));
      return line(x, y + 10, x, y - 128, "pp-dashed") + path(rim, "pp-thin") + arrow(...a, b[0] - 4, b[1], "pp-line", 9) + arrow(x - 74, y, x - 74, y - 50 * q, "pp-c") + text(x - 74, y + 19, `${q === 2 ? "2" : ""}${sym("B", "0")}`) + arrow(x, y, ...M, "pp-a", 10) + dot(x, y, 4, "pp-a pp-full") + text(x, y + 46, `frequency ${q === 2 ? "2" : ""}${sym("f", "0")}`);
    }).join("");
  },
};
/** Surplus of nuclei along the field, out of two million hydrogen nuclei at 310 K. */
export const surplus = (B: number): number => (2e6 * 6.62607015e-34 * 42.58e6 * B) / (2 * 1.380649e-23 * 310);
const spins: Picture = {
  entries: ["spin-population-ratio", "spin-polarisation-weak", "spin-polarisation", "equilibrium-magnetisation"], title: "The few nuclei that make the signal", w: 360, h: 230, still: 0,
  alt: "Two rows for two million nuclei each. In both rows nearly all nuclei are in pairs, one arrow up and one down. At 1.5 tesla 10 arrows up are left over, and at 3 tesla 20 are left over. The magnetisation arrow is twice as long in the second row.",
  caption: "Take two million hydrogen nuclei at body temperature. Nearly all of them cancel in pairs, one along the field and one against it; at 1.5 T only about 10 are left over, and at 3 T about 20. This surplus, N_up − N_down, counted as a share of all the nuclei is the polarisation P, about 5 in a million at 1.5 T. It makes the magnetisation M_0 of the body, so twice the field gives twice the magnetisation.",
  draw() {
    return [1.5, 3].map((B, i) => {
      const y = 78 + i * 112, k = Math.round(surplus(B)), pairs = ((2e6 - k) / 2).toLocaleString("en-GB");
      let s = text(10, y - 58, `${B} T`, "start") + text(120, y - 58, `${k} left over`, "start");
      for (let j = 0; j < 3; j++) s += upright(16 + j * 22, y - 14, 26, "pp-line") + upright(26 + j * 22, y - 40, -26, "pp-line");
      s += text(82, y - 22, "…") + text(10, y + 8, `${pairs} pairs`, "start", "pp-small");
      for (let j = 0; j < k; j++) s += upright(126 + (j % 10) * 15, y - 14 + (k > 10 ? (j < 10 ? -8 : 20) : 0), 24, "pp-a");
      return s + arrow(318, y + 14, 318, y + 14 - 34 * (i + 1), "pp-b") + text(330, y, sym("M", "0"), "start");
    }).join("") + line(8, 104, 352, 104, "pp-thin pp-dash");
  },
};
export const RELAX = { T1: 3.2, T2: 1.6 };
/** The magnetisation after a pulse of 90°, in units of M₀: it turns once a second, dies away across the field and grows back along it. */
export function relaxing(t: number): V3 { const a = TAU * t, m = Math.exp(-t / RELAX.T2); return [m * Math.cos(a), -m * Math.sin(a), 1 - Math.exp(-t / RELAX.T1)]; }
const bloch: Picture = {
  entries: ["bloch-equation", "transverse-magnetisation-decay", "longitudinal-magnetisation-recovery"], title: "The way back after a radio pulse", w: 360, h: 236, still: 0.9, loop: 8,
  alt: "An arrow starts flat and spirals upwards round the direction of the field. Its tip draws a spiral that gets narrower. Two graphs show the part across the field dying away and the part along the field growing back.",
  caption: "Just after a pulse of 90° the magnetisation M lies across the main field. It then turns round the field, clockwise seen from above. Its part across the field, M_XY, dies away with the time T₂, and its part along the field, M_Z, grows back to M₀ with the time T₁. The turning is slowed down many millions of times, and T₂ is half of T₁ here.",
  draw(t) {
    const x = 106, y = 170, at = seen(x, y, 90), M = relaxing(t), gx = 236, X = (u: number): number => gx + u * 13;
    let s = line(x, y + 40, x, 30, "pp-dashed") + oval(x, y, 90, 90 * Math.sin(TILT), "pp-thin") + arrow(18, 96, 18, 40, "pp-c") + text(18, 114, sym("B", "0")) + path(range(0, 5, 240).map((u) => at(relaxing(u))), "pp-b pp-dots") + line(...at(M), ...at([M[0], M[1], 0]), "pp-thin pp-dash") + arrow(x, y, ...at(M), "pp-a") + dot(x, y, 3.5, "pp-a pp-full") + text(at(M)[0] + (M[0] < 0 && t < 2 ? -13 : 13), at(M)[1] + 2, sym("M"), "middle", "pp-on") + line(x - 5, at([0, 0, 1])[1], x + 5, at([0, 0, 1])[1], "pp-line") + text(x - 9, at([0, 0, 1])[1] + 5, sym("M", "0"), "end", "pp-on");
    [{ g: 100, f: (u: number) => Math.hypot(relaxing(u)[0], relaxing(u)[1]), l: "XY" }, { g: 206, f: (u: number) => relaxing(u)[2], l: "Z" }].forEach(({ g, f, l }) => { s += arrow(gx, g, 354, g, "pp-thin", 7) + arrow(gx, g, gx, g - 80, "pp-thin", 7) + text(gx + 10, g - 72, sym("M", l), "start") + (l === "Z" ? line(gx, g - 60, 350, g - 60, "pp-thin pp-dash") + text(gx - 6, g - 55, sym("M", "0"), "end") : "") + path(range(0, 8, 60).map((u): P => [X(u), g - 60 * f(u)]), "pp-b") + dot(X(t), g - 60 * f(t), 4.5, "pp-a pp-full") + text(348, g + 17, sym("t")); });
    return s;
  },
};
export const FLIP = { from: 0.5, rate: 45, angle: (t: number): number => 45 * Math.min(4, Math.max(0, t - 0.5)) }; // degrees a second, for 4 seconds
const flip: Picture = {
  entries: ["rf-flip-angle"], title: "The longer the pulse, the further it turns", w: 360, h: 226, still: 2.5, loop: 6,
  alt: "An arrow that points up along the main field turns over clockwise while a radio pulse acts. A graph of the strength of the pulse against time fills with shading at the same rate. The arrow lies flat after half of the pulse and points down at its end.",
  caption: "Here you turn along with the nuclei, at the Larmor frequency, so only the field b₁ of the radio pulse counts. It points out of the page, and the magnetisation M turns round it, clockwise as you see it. The angle θ grows with the shaded area, strength times duration T_rf. After 90° the magnetisation lies fully across the main field, and twice as long gives 180°. Relaxation is left out.",
  draw(t) {
    const x = 74, y = 112, L = 84, a = FLIP.angle(t) * DEG, gx = 224, g = 150, X = (u: number): number => gx + u * 24.5, h = 62, end = Math.min(4.5, Math.max(0.5, t));
    let s = line(x, y + 96, x, y - 96, "pp-dashed") + arrow(22, 66, 22, 20, "pp-c") + text(22, 84, sym("B", "0")) + (a > 0.25 ? swirl(x, y, 40, Math.PI / 2, Math.PI / 2 - a, "pp-line") : "") + (a > 0.5 ? text(x + 54 * Math.sin(a / 2), y - 54 * Math.cos(a / 2) + 5, sym("θ"), "middle", "pp-on") : "") + arrow(x, y, x + L * Math.sin(a), y - L * Math.cos(a), "pp-a", 10) + dot(x, y, 8, "pp-nut") + dot(x, y, 2.6, "pp-line pp-full") + text(x - 13, y + 5, sym("b", "1"), "end", "pp-on") + text(x + (L + 13) * Math.sin(a) + (a < 0.3 || a > 2.9 ? 13 : 0), y - (L + (a > 2 ? 4 : 12)) * Math.cos(a) + 5, sym("M"), "middle", "pp-on");
    s += axes(gx, g, 124, 96, sym("t"), sym("b", "1")) + rect(X(0.5), g - h, X(end) - X(0.5), h, "pp-area-b") + path([[gx, g], [X(0.5), g], [X(0.5), g - h], [X(4.5), g - h], [X(4.5), g], [X(4.8), g]], "pp-b");
    for (const [u, l] of [[2.5, "90°"], [4.5, "180°"]] as const) s += line(X(u), g, X(u), g + 24, "pp-thin") + text(X(u), g + 38, l);
    return s + span(X(0.5), 208, X(4.5), 208, "") + text(X(0.5) - 8, 213, sym("T", "rf"), "end");
  },
};

// ---------- magnetic resonance: signals ----------
export const STAR = { T2: 100, prime: 50, star: 1 / (1 / 100 + 1 / 50) }; // ms
const star: Picture = {
  entries: ["effective-transverse-relaxation-time", "gradient-echo-signal", "spin-echo-signal"], title: "An uneven field makes the signal fade faster", w: 360, h: 226, still: 0,
  alt: "Two falling curves of signal against echo time from the same start. The spin echo curve falls slowly. The gradient echo curve lies below it everywhere and reaches 37 percent of the start after a third of the time.",
  caption: "After the time T₂ a spin echo has fallen to 37% of M₀. A gradient echo also loses signal because the field is not quite even. Its curve lies lower and reaches 37% sooner, after T₂*. Here T₂ is 100 ms and the extra loss has T₂′ = 50 ms, and if that loss is taken as exponential too, the rates add up: 1/100 + 1/50 = 1/33. Both start from a pulse of 90° after full recovery.",
  draw() {
    const gx = 46, g = 176, X = (u: number): number => gx + 2.1 * u, H = 132, f = (T: number) => (x: number): number => H * Math.exp(-(x - gx) / 2.1 / T), e = H / Math.E;
    return axes(gx, g, 302, 160, "", sym("S")) + text(338, g + 21, "TE") + text(gx - 6, g - H + 6, sym("M", "0"), "end") + line(gx, g - e, X(100), g - e, "pp-thin pp-dash") + text(gx - 6, g - e + 5, "37%", "end", "pp-small") + wave(gx, X(140), g, f(STAR.T2), "pp-a") + wave(gx, X(140), g, f(STAR.star), "pp-b pp-dash")
      + [{ T: STAR.T2, l: sym("T", "2") }, { T: STAR.star, l: sym("T", "2*") }].map(({ T, l }) => line(X(T), g - e, X(T), g + 5, "pp-thin pp-dash") + dot(X(T), g - e, 4.5, "pp-line pp-full") + text(X(T), g + 21, l)).join("") + text(X(52), g - 92, "spin echo", "start") + text(X(47), g - 35, "gradient echo", "start", "pp-on");
  },
};
export const FAN = { most: (150 * DEG) / 1.8, T2: 6, TE: 4 };
/** How long the nuclei have effectively been drifting apart: it counts up to the pulse of 180°, then backwards to the echo and on. */
export const apartFor = (t: number): number => (t < 1.8 ? t : t < 2.2 ? 1.8 : t - FAN.TE);
export const echoSignal = (t: number): number => { const q = FAN.most * apartFor(t); return (Math.abs(q) < 1e-9 ? 1 : Math.sin(q) / q) * Math.exp(-t / FAN.T2); };
const refocus: Picture = {
  entries: ["spin-echo-signal"], title: "How a spin echo brings the nuclei back in step", w: 360, h: 226, still: 1.3, loop: 5.6,
  alt: "Seen from above, a bundle of arrows fans out. A radio pulse of 180 degrees turns the fan over, and the arrows close up again. A graph shows the signal falling, then rising to an echo that is lower than the start.",
  caption: "You look down along the main field and turn along with the average nucleus. Nuclei in a slightly stronger field run ahead, clockwise (brown), and those in a weaker field fall behind (green, dashed). The pulse of 180° turns the fan over, so the fast ones are now behind and catch up, and all are in step again at the echo time TE. The echo is lower than the start only because of T₂, the dashed curve.",
  draw(t) {
    const x = 84, y = 106, L = 66, fade = Math.exp(-t / FAN.T2), before = t < 2.2 ? Math.min(t, 1.8) : t - FAN.TE, turn = t > 1.8 && t < 2.2 ? Math.cos(((t - 1.8) / 0.4) * Math.PI) : 1, gx = 196, g = 150, X = (u: number): number => gx + u * 27, H = 100;
    let s = oval(x, y, L, L, "pp-thin") + line(x - L, y, x + L, y, "pp-thin pp-dash");
    for (const i of [-3, -2, -1, 0, 1, 2, 3, -4, 4]) { const a = (-FAN.most * i * before) / 4; s += arrow(x, y, x + L * fade * Math.cos(a), y - L * fade * Math.sin(a) * turn, i === 4 ? "pp-b" : i === -4 ? "pp-c pp-dash" : "pp-ring", 7).replace(/pp-ring pp-head/g, "pp-line pp-head"); }
    s += dot(x, y, 8, "pp-nut") + dot(x, y, 2.6, "pp-line pp-full") + text(x, y + L + 24, `${sym("B", "0")} points at you`, "middle", "pp-small") + (t > 1.7 && t < 2.3 ? text(x, 26, "180° pulse") : "");
    s += arrow(gx, g, 356, g, "pp-thin", 7) + arrow(gx, g, gx, 24, "pp-thin", 7) + text(gx + 8, 32, "signal", "start", "pp-small") + wave(gx, X(5.6), g, (u) => H * Math.exp(-(u - gx) / 27 / FAN.T2), "pp-thin pp-dash") + wave(gx, X(5.6), g, (u) => H * echoSignal((u - gx) / 27), "pp-a", 160) + dot(X(t), g - H * echoSignal(t), 5, "pp-b pp-full");
    for (const [u, l] of [[0, "90°"], [2, "180°"], [4, "TE"]] as const) s += line(X(u), g, X(u), g + 7, "pp-line") + text(X(u), g + 23, l);
    return s + text(X(1.05), g + 44, "pulses", "middle", "pp-small") + text(X(4), g + 44, "echo", "middle", "pp-small") + text(X(3.1), 78, sym("T", "2"), "middle", "pp-on");
  },
};
export const TISSUES = [{ x: 2, S: 1 - Math.exp(-2) }, { x: 0.4, S: 1 - Math.exp(-0.4) }]; // x = TR/T₁
const saturation: Picture = {
  entries: ["saturation-recovery-signal"], title: "No time to recover, no strong signal", w: 360, h: 226, still: 0,
  alt: "Two saw-tooth curves of the magnetisation along the field. Each radio pulse sets both to zero. Between two pulses the tissue with a short T1 grows back to 86 percent, and the one with a long T1 only to 33 percent.",
  caption: "Every pulse of 90° turns all the magnetisation along the field into signal, so M_Z drops to zero and has only the time TR to grow back. Tissue with a short T₁, such as fat, is nearly back at the next pulse and gives a strong signal S; tissue with a long T₁ gives a weak one. The first pulse of all meets the full M₀. Here TR is 2 times the short T₁ and 0.4 times the long one.",
  draw() {
    const gx = 44, g = 166, H = 118, w = 70, p0 = gx + 18, at = (i: number): number => p0 + i * w;
    let s = axes(gx, g, 312, 146, sym("t"), sym("M", "Z")) + text(gx - 6, g - H + 6, sym("M", "0"), "end") + line(p0, g - H, 348, g - H, "pp-thin pp-dash");
    TISSUES.forEach(({ x, S }, j) => { const cls = j ? "pp-b pp-dash" : "pp-a"; s += path([[gx, g - H], [p0, g - H], [p0, g], ...[0, 1, 2].flatMap((i): P[] => [...range(0, 1, 24).map((u): P => [at(i) + u * w, g - H * (1 - Math.exp(-u * x))]), [at(i + 1), g]])], cls); for (const i of [1, 2, 3]) s += dot(at(i), g - H * S, 4.5, `${j ? "pp-b" : "pp-a"} pp-full`); });
    for (const i of [0, 1, 2, 3]) s += line(at(i), g, at(i), g + 7, "pp-line") + text(at(i), g + 22, "90°", "middle", "pp-small");
    return s + span(at(0), g + 34, at(1), g + 34, "TR") + [0, 1].map((j) => text(at(3) + 9, g - H * TISSUES[j]!.S + 5, `${sym("S")}, ${j ? "long" : "short"} ${sym("T", "1")}`, "start")).join("");
  },
};
export const ERNST = [1, 0.2, 0.05].map((x) => ({ x, best: Math.acos(Math.exp(-x)) })); // x = TR/T₁
export const gre = (x: number, a: number): number => (Math.sin(a) * (1 - Math.exp(-x))) / (1 - Math.cos(a) * Math.exp(-x));
const ernst: Picture = {
  entries: ["ernst-angle", "spoiled-gradient-echo-signal"], title: "The best angle for each tempo", w: 360, h: 240, still: 0,
  alt: "Three curves of signal against flip angle, for three repetition times. Each has one highest point. With shorter repetition times the curve is lower and its highest point lies at a smaller angle.",
  caption: "Each curve belongs to one time TR between the pulses. With small flip angles little is turned into signal, and with large ones too little has grown back by the next pulse. The best angle, θ_E, lies between them, and is smaller the faster the pulses follow each other. The signal is that of one tissue, once it is the same in every repetition.",
  draw() {
    const gx = 44, g = 182, k = 2.4, H = 216;
    let s = axes(gx, g, 308, 164, sym("θ"), sym("S")) + text(gx + 90 * k, g + 18, "90°") + line(gx + 90 * k, g, gx + 90 * k, g + 5, "pp-line");
    ERNST.forEach(({ x, best }, i) => { const cls = ["pp-a", "pp-b pp-dash", "pp-c pp-dots"][i]!, b = gx + (best / DEG) * k, y = g - H * gre(x, best); s += path(range(0, 90, 90).map((d): P => [gx + d * k, g - H * gre(x, d * DEG)]), cls) + line(b, y, b, g + 5, "pp-thin pp-dash") + dot(b, y, 5, `${cls.split(" ")[0]} pp-full`) + text(b, g + 18, `${Math.round(best / DEG)}°`) + text(gx + 90 * k + 5, g - H * gre(x, Math.PI / 2) + (i === 2 ? -1 : 5), `TR = ${x} ${sym("T", "1")}`, "start"); });
    return s + text(gx + 120, g + 42, `best angles ${sym("θ", "E")}`, "middle", "pp-small");
  },
};
export const INVERT = { fast: 1, slow: 3, Mz: (TI: number, T1: number): number => 1 - 2 * Math.exp(-TI / T1), nil: (T1: number): number => T1 * Math.log(2) };
const inversion: Picture = {
  entries: ["inversion-recovery-long-repetition", "inversion-recovery-signal"], title: "Measuring when one tissue shows nothing", w: 360, h: 236, still: 0,
  alt: "Two curves that rise from minus C towards plus C. The tissue with the short T1 crosses zero early. At that moment the other tissue is still well below zero.",
  caption: "A pulse of 180° turns the magnetisation upside down, so it starts at −C and grows back through zero to C. Tissue with a short T₁, such as fat, crosses zero first, after 0.69 T₁. A measurement at that moment gives nothing from it, but still a signal from the other tissue, whose T₁ is three times as long here. The wait TR before each new pulse is long, so that everything has recovered: C then stands for the full magnetisation M_0, and the signal S follows M_z.",
  draw() {
    const gx = 40, g = 116, H = 86, k = 62, X = (u: number): number => gx + k * u, z = INVERT.nil(INVERT.fast), low = INVERT.Mz(z, INVERT.slow);
    return arrow(gx, g, 354, g, "pp-thin", 7) + arrow(gx, 214, gx, 14, "pp-thin", 7) + text(346, g + 18, "TI") + text(gx + 9, 22, sym("M", "z"), "start") + text(gx - 6, g - H + 6, sym("C"), "end") + text(gx - 6, g + 5, "0", "end") + text(gx - 6, g + H + 5, `−${sym("C")}`, "end") + line(gx, g - H, 348, g - H, "pp-thin pp-dash") + line(X(z), 40, X(z), 216, "pp-line pp-dash")
      + path(range(0, 4.9, 90).map((u): P => [X(u), g - H * INVERT.Mz(u, INVERT.fast)]), "pp-a") + path(range(0, 4.9, 90).map((u): P => [X(u), g - H * INVERT.Mz(u, INVERT.slow)]), "pp-b pp-dash") + dot(X(z), g, 5, "pp-a pp-full") + dot(X(z), g - H * low, 5, "pp-b pp-full") + text(X(2.15), 74, `short ${sym("T", "1")}`, "start", "pp-on") + text(X(3.4), g - 10, `long ${sym("T", "1")}`, "start", "pp-on") + text(X(z) + 8, 212, "measured here", "start", "pp-small");
  },
};
const shift: Picture = {
  entries: ["mri-chemical-shift"], title: "Fat falls behind water", w: 360, h: 232, still: 0.6, loop: 4,
  alt: "Two dials seen from above. The arrow for water stands still. The arrow for fat turns anticlockwise away from it, once round at 1.5 tesla and twice round at 3 tesla in the same time.",
  caption: "Here you turn along with the hydrogen in water, so its arrow stands still. The hydrogen in fat turns slightly more slowly, so it falls behind and seems to turn anticlockwise, when the main field points at you. At 1.5 T it is about 220 turns a second behind, so the two are in step again after about 4.5 ms, which takes 4 seconds here. At 3 T it is twice as many.",
  draw(t) {
    return [1, 2].map((q) => {
      const x = 92 + (q - 1) * 176, y = 104, L = 58, a = Math.PI / 2 + (TAU * q * t) / 4, lag = (((q * t) / 4) % 1) * TAU, far = Math.min(lag, TAU - lag);
      return dot(x, y, L + 6, "pp-line") + (lag > 0.45 ? swirl(x, y, 26, Math.PI / 2, Math.PI / 2 + lag, "pp-line") : "") + arrow(x, y, x, y - L, "pp-a", 10) + arrow(x, y, x + L * Math.cos(a), y - L * Math.sin(a), "pp-b", 10) + dot(x, y, 7, "pp-nut") + dot(x, y, 2.4, "pp-line pp-full") + text(x, y - L - 14, far < 0.5 ? "water, fat" : "water") + (far < 0.5 ? "" : text(x + (L + 22) * Math.cos(a), y - (L + 18) * Math.sin(a) + 5, "fat", "middle", "pp-on")) + text(x, y + 98, `${sym("B", "0")} = ${q === 1 ? "1.5" : "3"} T`) + text(x, y + 117, `Δ${sym("f", "cs")} ≈ −${220 * q} Hz`);
    }).join("");
  },
};

// ---------- magnetic resonance: the picture ----------
/** Direction of the nuclei at place i after t seconds, anticlockwise from up, seen with the field pointing at the reader. */
export const dial = (i: number, t: number): number => -(TAU * i * t) / 4;
const gradient: Picture = {
  entries: ["gradient-frequency-position"], title: "The frequency tells the place", w: 360, h: 226, still: 0.4, loop: 4,
  alt: "Five places in a row. The magnetic field is weakest on the left and strongest on the right. Below each place a dial turns. The middle one stands still, the ones on the right turn clockwise and the ones on the left anticlockwise, faster further out.",
  caption: "A gradient G makes the main field a little stronger from left to right (drawn far too large). The dials show the nuclei as seen by someone who turns along with those in the middle, with the field pointing at you. On the right the nuclei run ahead, clockwise, and on the left they fall behind. Twice as far from the centre the difference f is twice as large.",
  draw(t) {
    let s = line(30, 88, 330, 88, "pp-ground") + arrow(36, 206, 344, 206, "pp-thin", 7) + text(350, 200, sym("r")) + text(8, 20, "field", "start", "pp-small");
    for (let i = -2; i <= 2; i++) { const x = 180 + i * 66, y = 134, a = Math.PI / 2 + dial(i, t); s += arrow(x, 88, x, 48 - i * 13, "pp-c") + dot(x, y, 26, "pp-nut") + (i ? swirl(x, y, 32, Math.PI / 2 - Math.sign(i) * 0.35, Math.PI / 2 - Math.sign(i) * (0.55 + 0.35 * Math.abs(i)), "pp-line") : "") + arrow(x, y, x + 22 * Math.cos(a), y - 22 * Math.sin(a), "pp-a", 9) + dot(x, y, 2.5, "pp-a pp-full") + line(x, 203, x, 209, "pp-line") + text(x, y + 50, i ? `${i < 0 ? "−" : "+"}${Math.abs(i) === 2 ? "2" : ""}${sym("f")}` : "0") + text(x, 222, i ? "" : "centre", "middle", "pp-small"); }
    return s;
  },
};
export const CUT = { BW: 44, slopes: [0.5, 1] };
const slice: Picture = {
  entries: ["mri-slice-thickness"], title: "A steeper gradient cuts a thinner slice", w: 360, h: 240, still: 0,
  alt: "Two sloping lines show how the frequency changes along the body. A level band marks the frequencies of the radio pulse. The flatter line crosses the band over a wide stretch and the steeper line over half of it. The stretches are marked on a body below.",
  caption: "The slanted lines show the frequency at which the nuclei turn at each place z along the body. A radio pulse reaches only the frequencies in the shaded band, whose height is its bandwidth BW_rf. So it excites only the nuclei where the line runs through the band. With twice the gradient the line is twice as steep, and the slice is half as thick.",
  draw() {
    const x = 180, y = 84, h = CUT.BW / 2, [w1, w2] = CUT.slopes.map((q) => CUT.BW / q) as [number, number], b = 180;
    let s = rect(42, y - h, 296, 2 * h, "pp-area-b") + arrow(42, 156, 42, 14, "pp-thin", 7) + text(35, 22, sym("f"), "end") + arrow(42, 156, 352, 156, "pp-thin", 7) + text(346, 173, sym("z"));
    s += line(x - 130, y + 65, x + 130, y - 65, "pp-a") + line(x - 66, y + 66, x + 66, y - 66, "pp-b pp-dash") + span(52, y + h, 52, y - h, "") + text(62, y + 5, `BW<tspan dy="3" font-size="0.75em">rf</tspan>`, "start");
    s += `<rect x="60" y="${b - 14}" width="240" height="28" rx="14" class="pp-block"/>` + rect(x - w1 / 2, b - 14, w1, 28, "pp-area") + rect(x - w2 / 2, b - 14, w2, 28, "pp-area-b");
    for (const [w, c, to] of [[w1, "pp-a", 207], [w2, "pp-b", 207]] as const) for (const q of [-1, 1]) s += line(x + (q * w) / 2, y - q * h, x + (q * w) / 2, to, `${c} pp-dash`).replace(/pp-(a|b) pp-dash/, "pp-thin pp-dash");
    return s + span(x - w2 / 2, 212, x + w2 / 2, 212, "") + text(x, 233, `Δ${sym("z")}/2`) + text(x + 138, y - 56, sym("G", "Z"), "start") + text(x + 34, 26, `2${sym("G", "Z")}`, "end") + span(x - w1 / 2, 202, x + w1 / 2, 202, "").replace(/<text.*$/, "") + text(x - w1 / 2 - 8, 212, `Δ${sym("z")}`, "end", "pp-on");
  },
};
export const SPACE = [{ dk: 6, max: 18 }, { dk: 6, max: 36 }, { dk: 3, max: 18 }].map((r) => ({ ...r, FOV: 216 / r.dk, delta: 216 / (2 * r.max) })); // 216 px² stands for 1
const kspace: Picture = {
  entries: ["mri-field-of-view", "mri-spatial-resolution"], title: "From points in k-space to a picture", w: 360, h: 240, still: 0,
  alt: "Three rows, each with a square of measured points on the left and the picture it gives on the right. Points over twice the width give a picture of the same area with finer squares. Points twice as close together give a picture of twice the width with squares of the first size.",
  caption: "On the left are the points that the scanner measures in k-space, and on the right the picture they give. Measuring further out, to twice k_max, makes the details δ half as large. Measuring points twice as close together, with Δk halved, makes the field of view FOV twice as wide. The object is the same in all three pictures.",
  draw() {
    const inside = (a: number, b: number): boolean => Math.hypot(a, b * 1.15) < 14.6 && Math.hypot(a - 4.5, b + 3) > 4.6;
    let s = text(66, 15, "k-space", "middle", "pp-small") + text(186, 15, "picture", "middle", "pp-small");
    SPACE.forEach(({ dk, max, FOV, delta }, i) => {
      const y = [44, 108, 193][i]!, N = (2 * max) / dk, M = Math.round(FOV / delta);
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) s += dot(66 + (a - N / 2 + 0.5) * dk, y + (b - N / 2 + 0.5) * dk, 0.4, "pp-a pp-head");
      for (let b = 0; b < M; b++) for (let a = 0, from = -1; a <= M; a++) { const on = a < M && inside((a - M / 2 + 0.5) * delta, (b - M / 2 + 0.5) * delta); if (on && from < 0) from = a; if (!on && from >= 0) { for (let q = 0; q < 3; q++) s += rect(186 + (from - M / 2) * delta, y + (b - M / 2) * delta, (a - from) * delta, delta, "pp-area"); from = -1; } }
      s += box(186 - FOV / 2, y - FOV / 2, FOV, FOV, "pp-frame");
      s += [["first scan"], [`twice ${sym("k", "max")}:`, `${sym("δ")} is halved`], [`half Δ${sym("k")}:`, "FOV is doubled"]][i]!.map((l, j, all) => text(240, y + 5 + (j - (all.length - 1) / 2) * 20, l, "start")).join("");
    });
    return s;
  },
};

// ---------- radioactive tracers ----------
export const TRACERS = [1, 2].map((half) => ({ half, zero: half / Math.LN2, left: (t: number): number => 0.5 ** (t / half) })); // zero: where the first slope would reach nothing
const tracers: Picture = {
  entries: ["activity-half-life", "survival-in-half-lives"], title: "A short half-life means a busy start", w: 360, h: 210, still: 0,
  alt: "Two falling curves from the same number of nuclei. One halves in half the time of the other, and its slope at the start, drawn as a straight line, is twice as steep.",
  caption: "Both samples start with the same number of nuclei N. The solid curve has the half-life t₁/₂, and the dashed one twice that. The thin lines follow the slope at the start, which is the activity R. With twice the half-life it is half as steep. After one of its own half-lives each sample is down to a half, after two to a quarter. Only radioactive decay is counted, not what the body gets rid of.",
  draw() {
    const gx = 56, g = 178, k = 68, H = 132, X = (u: number): number => gx + k * u;
    let s = axes(gx, g, 298, 160, sym("t"), "nuclei") + text(gx - 6, g - H + 8, sym("N"), "end") + text(gx - 6, g - H / 2 + 5, `${sym("N")}/2`, "end") + text(gx - 6, g - H / 4 + 5, `${sym("N")}/4`, "end") + line(gx, g - H / 2, X(2), g - H / 2, "pp-thin pp-dash") + line(gx, g - H / 4, X(4), g - H / 4, "pp-thin pp-dash");
    TRACERS.forEach(({ half, zero, left }, i) => { const c = i ? "pp-b" : "pp-a"; s += line(gx, g - H, X(zero), g, "pp-line") + path(range(0, 4.1, 80).map((u): P => [X(u), g - H * left(u)]), i ? "pp-b pp-dash" : c) + dot(X(half), g - H / 2, 5, `${c} pp-full`) + dot(X(2 * half), g - H / 4, 5, `${c} pp-full`); });
    return s + line(X(1), g, X(1), g + 6, "pp-line") + line(X(2), g, X(2), g + 6, "pp-line") + text(X(1), g + 23, sym("t", "1/2")) + text(X(2), g + 23, `2${sym("t", "1/2")}`) + text(X(2.15), g - H / 2 - 6, `slower: activity ${sym("R")}/2`, "start", "pp-on") + text(X(0.62), g - H + 2, `faster: activity ${sym("R")}`, "start", "pp-on");
  },
};

// Added 26 December 2026.
export const AGENT = [0, 0.25, 0.5].map((C) => ({ C, rate: 1 + 4 * C, T: 1000 / (1 + 4 * C) })); // mmol/L, per second and ms, with T₁ = 1000 ms and r₁ = 4 L/(mmol·s)
const agent: Picture = {
  entries: ["contrast-agent-relaxivity"], title: "More agent, quicker recovery", w: 360, h: 236, still: 0,
  alt: "Three rising curves of the magnetisation along the field against time. Without agent it takes 1000 milliseconds to reach 63 percent, with 0.25 millimoles per litre 500, and with twice that 333. The rates are 1, 2 and 3 per second.",
  caption: "After a pulse of 90° the magnetisation along the field, M_Z, grows back towards its full value M₀. The dots mark the relaxation times, where 63% is back. Each 0.25 mmol/L of agent adds the same step to the rate, 1 per second, so the times go from 1000 to 500 to 333 ms. All numbers are examples, with the relaxivity r₁ = 4 L/(mmol·s).",
  draw() {
    const gx = 48, g = 196, k = 0.178, H = 148, e = H * (1 - 1 / Math.E), X = (u: number): number => gx + k * u, cls = ["pp-a", "pp-b pp-dash", "pp-c pp-dots"];
    let s = axes(gx, g, 302, 172, "", sym("M", "Z")) + line(gx, g - H, 344, g - H, "pp-thin pp-dash") + text(gx - 6, g - H + 6, sym("M", "0"), "end") + line(gx, g - e, X(1000), g - e, "pp-thin pp-dash") + text(gx - 6, g - e + 5, "63%", "end", "pp-small") + text(346, g + 19, "ms", "end");
    AGENT.forEach(({ C, rate, T }, i) => {
      const y = g - 58 + 22 * i;
      s += line(X(T), g - e, X(T), g + 4, "pp-thin pp-dash") + wave(gx, X(1620), g, (x) => H * (1 - Math.exp(-(x - gx) / k / T)), cls[i]!) + dot(X(T), g - e, 4.5, "pp-line pp-full") + text(X(T), g + 19, String(Math.round(T)), "middle", "pp-small");
      s += line(233, y - 5, 253, y - 5, cls[i]!) + text(290, y, C ? String(C) : "0", "middle", "pp-small") + text(337, y, String(rate), "middle", "pp-small");
    });
    return s + text(290, g - 78, "mmol/L", "middle", "pp-small") + text(337, g - 78, "per s", "middle", "pp-small");
  },
};
export const SCAN = { lines: 8, passes: 2, step: 0.4, done: (t: number): number => Math.min(16, Math.floor(t / 0.4 + 1e-9) + 1) };
const scanning: Picture = {
  entries: ["mri-scan-time"], title: "One line after each pulse", w: 360, h: 240, still: 4.6, loop: 8,
  alt: "A square of eight rows is filled one row at a time, once lightly and then a second time darkly. Below, a time line with sixteen strokes, one pulse for each row. The gap between two strokes is TR, and the whole line is 8 times 2 times TR.",
  caption: "After each pulse the scanner measures one line of the raw data of the picture. The pulses follow each other a time TR apart, so 8 lines take 8 repetitions, and measuring every line twice to average out noise doubles that. A real picture has far more lines: for example, 256 lines, 2 averages and TR = 500 ms take 256 s, a little over 4 minutes. This is for one slice, one line for each repetition and no faster method.",
  draw(t) {
    const x = 40, y = 26, r = 14, done = SCAN.done(t), now = (done - 1) % 8, second = done > 8, g = 186, X = (i: number): number => 20 + 20 * i;
    let s = text(x + 56, 17, "raw data");
    for (let i = 0; i < 8; i++) s += rect(x, y + i * r, 112, r, done > 8 + i ? "pp-dense" : done > i ? "pp-water" : "pp-nut") + box(x, y + i * r, 112, r, "pp-frame");
    s += arrow(x - 24, y + (now + 0.5) * r, x - 4, y + (now + 0.5) * r, "pp-b") + text(170, 44, `${sym("N", "PE")} = 8 lines`, "start") + text(170, 68, `${sym("N", "avg")} = 2 passes`, "start") + text(170, 104, second ? "second pass" : "first pass", "start") + text(170, 124, `repetition ${done} of 16`, "start");
    s += line(X(0), g, X(16), g, "pp-line") + range(0, 15, 15).map((i) => line(X(i), g, X(i), g - 18, i < done ? "pp-b" : "pp-thin")).join("") + span(X(0), g - 26, X(1), g - 26, "") + text(X(1) + 9, g - 21, "TR", "start") + span(X(0), g + 14, X(16), g + 14, "");
    return s + text(180, g + 40, `${sym("T", "scan")} = 8 × 2 × TR`);
  },
};

export const IMAGING: Picture[] = [
  focusing, imaged, cornea, nearsighted, farsighted, acuity, pupils, louder, canal, boundary, echo, detail, cones, apart, tube, beam, pet,
  larmor, spins, bloch, flip, star, refocus, saturation, ernst, inversion, shift, gradient, slice, kspace, tracers,
  agent, scanning,
];
