// More adjustable drawings, from many fields: light, space, flow, materials, fields and waves.
import { DEG, arc, area, arrow, box, dot, line, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { colour } from "./light.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

const small = (x: number, y: number, s: string, at = "start"): string => text(x, y, s, at, "pp-small pp-on");
/** A length to compare with, its value above it. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + small(x + w / 2, y - 7, label, "middle");
const pct = (x: number, sig = 2): string => `${say(x * 100, "", sig)}%`;
const keep = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));

// ---------- one round surface ----------
/** Distance of the image in cm: a ray near the axis is bent at the surface and followed to where it meets the axis. */
export const behind = ({ n_1, n_2, R, d_o }: Values): number => { const slope = (n_1 / d_o - (n_2 - n_1) / R) / n_2; return Math.abs(slope) < 1e-9 ? Infinity : -1 / slope; };
const SF = { x: 146, y: 100, k: 3.4, up: 4 };
const surface: Live = {
  id: "round-surface", entries: ["refraction-spherical-surface"], title: "Look into a rounded piece of glass", w: 360, h: 208, unit: "cm", keeps: true,
  caption: "Light spreads from a point on the left and enters the rounded end of a long block (shaded). There is no second surface. The green dot is the image, where the rays meet, or where the dashed lines show that they seem to come from. Lengths along the axis are to scale. The formula holds for rays close to the axis, so heights are drawn much enlarged.",
  controls: [
    { s: "d_o", name: "distance of the object", unit: "cm", min: 5, max: 40, step: 0.5, start: 25 },
    { s: "R", name: "radius of the surface (negative: hollow)", unit: "cm", min: -10, max: 10, step: 0.5, start: 5, gap: 3 },
    { s: "n_2", name: "refractive index of the block", unit: "", min: 1, max: 1.7, step: 0.01, start: 1.5, marks: [["Crown glass", 1.52], ["Flint glass", 1.66]] },
    { s: "n_1", name: "refractive index in front of it", unit: "", min: 1, max: 1.7, step: 0.001, start: 1, marks: [["Water", 1.333]] },
  ],
  finds: { "refraction-spherical-surface": behind },
  draw(v, _t, kept) {
    const { x: cx, y: cy, k, up } = SF, sag = (y: number): number => (y / up) ** 2 / (2 * v.R * k), d = behind(v), ox = cx - v.d_o * k, ix = cx + d * k, ys = range(-72, 72, 24);
    const edge = ys.map((y): P => [cx + sag(y), cy + y]);
    let s = area([...edge, [361, cy + 72], [361, cy - 72]], "pp-glass") + path([[361, cy - 72], ...edge, [361, cy + 72]], "pp-line") + line(0, cy, 360, cy, "pp-thin");
    let rays = "";
    for (const y of [-48, -24, 24, 48]) {
      const px = cx + sag(y), slope = Number.isFinite(d) ? -y / (ix - px) : 0;
      rays += line(ox, cy, px, cy + y, "pp-b") + line(px, cy + y, 400, cy + y + slope * (400 - px), "pp-b");
      if (d < 0) rays += line(px, cy + y, Math.max(ix, -20), cy + y + slope * (Math.max(ix, -20) - px), "pp-thin pp-dash");
    }
    if (kept) { const q = behind(kept) * k + cx; if (q > 6 && q < 354) s += line(q, cy - 34, q, cy + 34, "pp-kept"); }
    s += clip("surface", 0, 0, 360, 208, rays) + dot(ox, cy, 5, "pp-a pp-full") + small(Math.max(ox, 24), cy + 21, "object", "middle");
    if (ix > 4 && ix < 356 && Number.isFinite(d)) s += dot(ix, cy, 5.5, "pp-c pp-full") + small(keep(ix, 24, 334), d > 0 ? cy + 21 : cy - 12, "image", "middle");
    return s + small(6, 16, `${sym("n", "1")} = ${say(v.n_1, "", 4)}`) + small(352, 196, `${sym("n", "2")} = ${say(v.n_2, "", 4)}`, "end") + ruler(12, 200, 10 * k, "10 cm");
  },
  says(v) {
    const d = behind(v), off = d * SF.k > 210 || d * SF.k < -142 ? " It lies beyond the edge of the drawing." : "";
    if (Math.abs(v.n_1 - v.n_2) < 1e-9) return "Both sides have the same index, so the rays go straight on and seem to come from the object itself.";
    if (!Number.isFinite(d)) return "Inside the block the rays run level. They never meet, so there is no image.";
    return d > 0 ? `The rays meet inside the block: a real image, ${say(d, "cm")} behind the surface.${off}` : `The rays still spread inside the block. They seem to come from a point ${say(-d, "cm")} in front of the surface: a virtual image.${off}`;
  },
  handle: { at: (v) => [SF.x - v.d_o * SF.k, SF.y], drag: (x, _y, v) => ({ ...v, d_o: (SF.x - x) / SF.k }) },
  guesses: [
    { ask: "Bring the object closer. Does its image come closer too?", from: { d_o: 25, R: 5, n_2: 1.5, n_1: 1 }, to: { d_o: 15, R: 5, n_2: 1.5, n_1: 1 }, tell: "No, it moves away, from 25 cm to 45 cm. The surface can bend the rays by only so much, and rays from a closer point spread more." },
    { ask: "And closer still, to 6 cm?", from: { d_o: 15, R: 5, n_2: 1.5, n_1: 1 }, to: { d_o: 6, R: 5, n_2: 1.5, n_1: 1 }, tell: "Now the rays spread too much to be brought together. The image is virtual and lies on the same side as the object." },
    { ask: "Put water in front of the glass instead of air. How strongly does the surface still bend the light?", from: { d_o: 25, R: 5, n_2: 1.5, n_1: 1 }, to: { d_o: 25, R: 5, n_2: 1.5, n_1: 1.333 }, tell: "Only a third as strongly: what counts is the difference of the two indices, and it falls from 0.5 to 0.167. The rays no longer meet." },
  ],
};

// ---------- many slits ----------
/** The waves of all the slits as arrows of length 1, each turned against the last one: where the chain of arrows goes. */
export const chain = (M: number, turn: number): P[] => { let x = 0, y = 0; const out: P[] = [[0, 0]]; for (let i = 0; i < M; i++) { const a = (i - (M - 1) / 2) * turn; x += Math.cos(a); y += Math.sin(a); out.push([x, y]); } return out; };
/** By how much the wave of each slit is behind the next, in radians (spacing in µm, wavelength in nm, angle in degrees). */
export const lag = ({ p, lambda, theta }: Values, at = theta): number => (TAU * p * 1e3 * at * DEG) / lambda;
export const slitLight = (v: Values, at = v.theta): number => { const [x, y] = chain(v.M, lag(v, at))[v.M]; return x * x + y * y; };
const MS = { x: 146, y: 126, w: 206, h: 96, a: -2, b: 10 };
const manySlits: Live = {
  id: "many-slits", entries: ["many-slit-interference"], title: "Add more slits", w: 360, h: 220, keeps: true,
  caption: "Left: the wave from each slit is an arrow of the same length, turned a little further than the one before. The brown arrow is their sum, and its length squared is the brightness. Right: the brightness in each direction, and below it the light as it would look on a distant screen. Every curve is drawn to one height, which stands for M². The formula is for small angles. The pattern that a single slit makes is left out.",
  controls: [
    { s: "M", name: "number of slits", unit: "", min: 2, max: 8, step: 1, start: 5, whole: true },
    { s: "theta", name: "direction in which you look", unit: "deg", min: 0.05, max: 10, step: 0.05, start: 0.8 },
    { s: "p", name: "distance from slit to slit", unit: "um", min: 5, max: 10, step: 0.1, start: 6 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 5, start: 550 },
  ],
  finds: { "many-slit-interference": (v) => slitLight(v) },
  draw(v, _t, kept) {
    const c = chain(v.M, lag(v)), u = 15, end = c[v.M], cx = 66, cy = 92, mx = end[0] / 2, my = (Math.min(...c.map((q) => q[1])) + Math.max(...c.map((q) => q[1]))) / 2;
    const at = ([x, y]: P): P => [cx + (x - mx) * u, cy - (y - my) * u], px = (q: number): number => MS.x + ((q - MS.a) / (MS.b - MS.a)) * MS.w, py = (w: Values) => (x: number): number => MS.y - (slitLight(w, MS.a + ((x - MS.x) / MS.w) * (MS.b - MS.a)) / w.M ** 2) * MS.h;
    let s = c.slice(1).map((q, i) => arrow(...at(c[i]), ...at(q), "pp-a", 6)).join("");
    if (Math.abs(end[0]) * u > 5) s += arrow(...at([0, 0]), ...at(end), "pp-b pp-thick", 9); else s += dot(...at([0, 0]), 4, "pp-b pp-full");
    s += small(cx, 16, "one arrow per slit", "middle") + small(cx, 172, "sum squared:", "middle") + small(cx, 190, `${say(slitLight(v), "", 2)} of ${v.M ** 2}`, "middle");
    s += line(MS.x, MS.y, MS.x + MS.w, MS.y, "pp-thin") + line(px(0), MS.y, px(0), MS.y - MS.h - 6, "pp-thin");
    if (kept) s += curve(MS.x, MS.x + MS.w, py(kept), "pp-kept", 260);
    s += curve(MS.x, MS.x + MS.w, py(v), "pp-a", 260) + box(MS.x, 134, MS.w, 24, "pp-dark") + `<g color="${colour(v.lambda)}">`;
    for (let i = 0; i < 103; i++) { const I = slitLight(v, MS.a + ((i + 0.5) / 103) * (MS.b - MS.a)) / v.M ** 2; if (I > 0.02) s += `<rect x="${MS.x + i * 2}" y="134" width="2" height="24" class="pp-light" fill-opacity="${I.toFixed(2)}"/>`; }
    s += "</g>" + line(px(v.theta), 20, px(v.theta), 164, "pp-b pp-dash") + dot(px(v.theta), py(v)(px(v.theta)), 4.5, "pp-b pp-full");
    for (const q of [0, 5, 10]) s += line(px(q), 158, px(q), 164, "pp-line") + small(q === 10 ? 354 : px(q), 180, `${q}°`, q === 10 ? "end" : "middle");
    return s + small(MS.x + MS.w / 2, 200, "direction", "middle") + small(352, 16, `top: ${sym("M")}² = ${v.M ** 2}`, "end");
  },
  says(v) {
    const share = slitLight(v) / v.M ** 2, next = v.lambda / (v.p * 1e3) / DEG;
    return `The bright lines are ${say(next, "deg")} apart. ` + (share > 0.95 ? "In this direction the waves of all the slits are nearly in step." : share < 0.01 ? "In this direction the waves of the slits cancel almost completely." : `In this direction there is ${pct(share)} of the light that waves in step would give.`);
  },
  guesses: [
    { ask: "Take 8 slits instead of 2, with the same spacing. Do the bright lines move?", from: { M: 2, theta: 0.8, p: 5, lambda: 550 }, to: { M: 8, theta: 0.8, p: 5, lambda: 550 }, tell: "No, they stay where they are, but they become narrow. In this direction, 0.8° from the middle, 2 slits still gave 85% of their full light. With 8 slits next to nothing is left." },
    { ask: "Is the middle line of 8 slits 4 times as bright as that of 2 slits?", from: { M: 2, theta: 0.05, p: 5, lambda: 550 }, to: { M: 8, theta: 0.05, p: 5, lambda: 550 }, tell: "About 16 times as bright. The arrows add up to 4 times the length, and the brightness is the square. The light is also gathered in narrower lines." },
    { ask: "Bring the slits closer together. Do the lines move closer too?", from: { M: 6, theta: 1, p: 10, lambda: 550 }, to: { M: 6, theta: 1, p: 5, lambda: 550 }, tell: "They move apart, to twice the angle. With closer slits you must look further to the side before each wave is one whole wavelength behind the next." },
  ],
};

// ---------- two lenses with a gap ----------
/** A level ray at height 1: its height at the second lens and its slope behind it (lengths in cm). */
export const pair = ({ f_1, f_2, D }: Values): { h: number; slope: number } => { const h = 1 - D / f_1; const slope = -1 / f_1 - h / f_2; return { h, slope: Math.abs(slope) < 1e-12 ? 0 : slope }; };
export const pairLength = (v: Values): number => -1 / pair(v).slope;
const TL = { x: 112, y: 96, k: 9, h: 56 };
const twoLenses: Live = {
  id: "two-lenses", entries: ["two-lens-focal-length"], title: "Pull two lenses apart", w: 360, h: 222, unit: "cm", keeps: true,
  caption: "Level light comes from the left and passes two thin lenses. F is where it meets, or seems to come from (dashed). The green dashed line is where one single lens would have to stand to send the light to F at the same slant. The focal length of the pair is measured from there. Lengths along the axis are to scale, heights are enlarged.",
  controls: [
    { s: "D", name: "distance between the lenses", unit: "cm", min: 0, max: 8, step: 0.1, start: 5 },
    { s: "f_1", name: "focal length of the first lens", unit: "cm", min: -20, max: 20, step: 0.5, start: 10, gap: 8 },
    { s: "f_2", name: "focal length of the second lens", unit: "cm", min: -20, max: 20, step: 0.5, start: 10, gap: 8 },
  ],
  finds: { "two-lens-focal-length": pairLength },
  draw(v, _t, kept) {
    const { x: x1, y: cy, k, h: H } = TL, x2 = x1 + v.D * k, { h, slope } = pair(v), f = pairLength(v), xF = x2 - (h / slope) * k, plane = xF - f * k, seen = (x: number): boolean => x > 2 && x < 358;
    const glass = (x: number, q: number): string => { const m = 64, w = 40 / Math.abs(q), at = (y: number): number => 2 + (q > 0 ? w * (1 - (y / m) ** 2) : w * (y / m) ** 2), ys = range(-m, m, 16), e = [...ys.map((y): P => [x + at(y), cy + y]), ...[...ys].reverse().map((y): P => [x - at(y), cy + y])]; return area(e, "pp-glass") + path([...e, e[0]], "pp-line"); };
    let s = line(0, cy, 360, cy, "pp-thin"), rays = "";
    const to2 = slope ? Math.min(400, x2 + ((slope < 0 ? h + 1.1 : 0.5) / Math.abs(slope)) * k) : 400; // until the outer rays are a little further out than at the start
    for (const q of [1, 0.5, -0.5, -1]) {
      const y = (q * H) / Math.max(1, h), y2 = y * h; // a beam that widens starts narrower, so that it fits the second lens
      rays += line(0, cy - y, x1, cy - y, "pp-b") + line(x1, cy - y, x2, cy - y2, "pp-b") + line(x2, cy - y2, to2, cy - y2 - (y * slope * (to2 - x2)) / k, "pp-b");
      if (f < 0 && Number.isFinite(f)) { const to = Math.max(xF, -40); rays += line(x2, cy - y2, to, cy - y2 - (y * slope * (to - x2)) / k, "pp-thin pp-dash"); }
      if (q === 1 && f > 0 && Number.isFinite(f)) rays += plane > x1 ? line(x1, cy - y, plane, cy - y, "pp-c pp-dots") + line(plane, cy - y, x2, cy - y2, "pp-c pp-dots") : line(plane, cy - y, x2, cy - y2, "pp-c pp-dots");
    }
    s += glass(x1, v.f_1) + glass(x2, v.f_2) + clip("pair", 0, 0, 360, 176, rays);
    if (kept) { const w = pair(kept), q = x1 + kept.D * k - (w.h / w.slope) * k; if (Number.isFinite(q) && seen(q)) s += line(q, cy - 26, q, cy + 26, "pp-kept"); }
    if (Number.isFinite(f) && seen(xF)) s += dot(xF, cy, 5, "pp-a pp-full") + small(keep(xF, 10, 348), cy + 21, "F", "middle");
    if (Number.isFinite(f) && seen(plane)) s += line(plane, 20, plane, 188, "pp-c pp-dash");
    if (Number.isFinite(f) && seen(plane) && seen(xF)) s += line(xF, cy + 24, xF, 188, "pp-thin pp-dots") + arrow(plane, 184, xF, 184, "pp-c", 8) + small(keep((plane + xF) / 2, 50, 240), 203, `focal length ${say(f, "cm")}`, "middle");
    return s + ruler(312, 218, 4 * k, "4 cm") + small(x1 - 6, 14, "first", "end") + small(x2 + 6, 14, "second");
  },
  says(v) {
    const { h } = pair(v), f = pairLength(v), back = v.D - (h / pair(v).slope);
    if (!Number.isFinite(f)) return `The light leaves level again, in a beam ${Math.abs(h - 1) < 0.01 ? `${v.D ? "about " : ""}as wide as before` : `${say(h, "", 3)} times as wide`}. The pair has no focal length.`;
    const off = TL.x + back * TL.k > 356 || TL.x + back * TL.k < 4 || TL.x + (back - f) * TL.k > 356 || TL.x + (back - f) * TL.k < 4 ? " Not all of it fits in the drawing." : "";
    return (f > 0 ? `The light meets ${say(back, "cm")} behind the first lens.` : "The pair spreads the light, so its focal length is negative.") + off;
  },
  guesses: [
    { ask: "Move two equal lenses apart. Do they become stronger or weaker together?", from: { D: 0, f_1: 10, f_2: 10 }, to: { D: 8, f_1: 10, f_2: 10 }, tell: "Weaker: the focal length grows from 5 cm to 8.3 cm. The light has already come closer to the axis when it meets the second lens, and there it is bent less." },
    { ask: "Now let the second lens spread the light. Can the focal length be longer than the way from the first lens to F?", from: { D: 7, f_1: 10, f_2: 10 }, to: { D: 7, f_1: 10, f_2: -8 }, tell: "Yes: the light meets 11.8 cm behind the first lens, but the focal length is 16 cm. A long focal length fits into a shorter tube in this way." },
    { ask: "Is there a distance at which this pair sends level light out level again?", from: { D: 2, f_1: 20, f_2: -12 }, to: { D: 8, f_1: 20, f_2: -12 }, tell: "Yes, 8 cm, which is the sum of the two focal lengths. The light leaves level, in a beam only 0.6 times as wide." },
  ],
};

// ---------- a coating against reflections ----------
/** The wavelength in nm that is not reflected: there and back in the coating is half a wave. */
export const quiet = ({ d, n_2 }: Values): number => 2 * (2 * n_2 * d);
/** Brightness of two equally strong reflections of a wavelength together, as a share of the most that they can give. */
export const glare = (v: Values, nm: number): number => { const phase = (TAU * 2 * v.n_2 * v.d) / nm; return ((1 + Math.cos(phase)) ** 2 + Math.sin(phase) ** 2) / 4; };
const CO = { top: 150, k: 0.25, x: 186, y: 160, w: 160, h: 104 };
const coating: Live = {
  id: "coating", entries: ["antireflection-thickness"], title: "Make a reflection disappear", w: 360, h: 226, unit: "nm", keeps: true,
  caption: "Left: green light of 550 nm comes straight down (not drawn) and is reflected twice: at the top of the coating (brown) and at the glass under it (navy). The green line is their sum. Coating and waves are to one scale. Right: how much of each colour the two reflections send back, as a share of the most that they can. They are taken to be equally strong, and the coating's index lies between those of air and glass.",
  controls: [
    { s: "d", name: "thickness of the coating", unit: "nm", min: 60, max: 140, step: 1, start: 90 },
    { s: "n_2", name: "refractive index of the coating", unit: "", min: 1.25, max: 1.5, step: 0.01, start: 1.3 },
  ],
  finds: { "antireflection-thickness": quiet },
  draw(v, _t, kept) {
    const { top, k, x, y, w, h } = CO, D = v.d * k, phase = (TAU * 2 * v.n_2 * v.d) / 550, wave = (cx: number, f: (q: number) => number, cls: string): string => path(range(0, 124, 62).map((z): P => [cx + 13 * f((TAU * z) / (550 * k)), top - z]), cls);
    let s = box(0, top, 158, D, "pp-glass") + box(0, top + D, 158, 226 - top - D, "pp-block") + line(0, top, 158, top, "pp-line") + line(0, top + D, 158, top + D, "pp-line");
    for (const cx of [28, 76, 128]) s += line(cx, top, cx, top - 124, "pp-thin");
    s += wave(28, (q) => Math.cos(q), "pp-b") + wave(76, (q) => Math.cos(q + phase), "pp-a") + wave(128, (q) => Math.cos(q) + Math.cos(q + phase), "pp-c pp-thick");
    s += arrow(70, top, 70, top + D, "pp-a", 6) + arrow(82, top + D, 82, top, "pp-a", 6) + small(28, 16, "top", "middle") + small(76, 16, "glass", "middle") + small(128, 16, "sum", "middle") + small(8, 220, "glass");
    s += D > 20 ? small(100, top + D / 2 + 5, "coating") : "";
    const px = (nm: number): number => x + ((nm - 400) / 300) * w, py = (q: number): number => y - q * h;
    for (let nm = 400; nm < 700; nm += 5) { const g = glare(v, nm + 2.5); s += `<g color="${colour(nm + 2.5)}"><rect x="${px(nm).toFixed(1)}" y="${py(g).toFixed(1)}" width="2.8" height="${(g * h).toFixed(1)}" class="pp-light"/></g>`; }
    if (kept) s += curve(x, x + w, (q) => py(glare(kept, 400 + ((q - x) / w) * 300)), "pp-kept");
    s += curve(x, x + w, (q) => py(glare(v, 400 + ((q - x) / w) * 300)), "pp-line") + line(x, y, x + w, y, "pp-line") + line(x, py(1), x + w, py(1), "pp-thin pp-dots") + small(x + w, py(1) - 7, "100%", "end");
    const q = quiet(v);
    if (q > 400 && q < 700) s += line(px(q), y - 8, px(q), y + 6, "pp-c pp-thick");
    for (const nm of [400, 500, 600, 700]) s += line(px(nm), y, px(nm), y + 5, "pp-line") + small(px(nm), y + 21, `${nm}`, "middle");
    return s + small(x + w / 2, y + 40, "wavelength in nm", "middle") + small(x + w / 2, 16, "sent back, by colour", "middle");
  },
  says(v) {
    const q = quiet(v), g = glare(v, 550);
    return (q < 400 ? "The light that disappears here is ultraviolet, which we cannot see. " : q > 700 ? "The light that disappears here is infrared, which we cannot see. " : `Light of ${say(q, "nm")} disappears here: inside the coating its wavelength is ${say(q / v.n_2, "nm")}, four times the thickness. `) + (g < 0.01 ? "Of the green light, next to nothing comes back." : `Of the green light, ${pct(g)} of the most possible comes back.`);
  },
  guesses: [
    { ask: "Make the coating thicker. Which colours does it hide now?", from: { d: 90, n_2: 1.3 }, to: { d: 125, n_2: 1.3 }, tell: "Red instead of blue: the light that is not reflected goes from 468 nm to 650 nm. A longer wave needs a thicker coating to come back half a wave late." },
    { ask: "Keep the thickness and take a material with a higher index. Does the hidden wavelength change?", from: { d: 100, n_2: 1.25 }, to: { d: 100, n_2: 1.5 }, tell: "Yes, from 500 nm to 600 nm. A higher index squeezes the waves inside the coating, so a longer wave now fits." },
    { ask: "Hide green light. Is the reflection of blue and red light then gone as well?", from: { d: 65, n_2: 1.3 }, to: { d: 106, n_2: 1.3 }, tell: "Not quite: some red and more blue still comes back. The coating works fully for one wavelength only." },
  ],
};

// ---------- the time on an orbit ----------
/** The eccentric anomaly in radians for a time (mean anomaly in radians), by halving the range that holds it. */
export const place = ({ M_e, e }: Values, M = M_e): number => { let a = M - 1, b = M + 1; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (c - e * Math.sin(c) < M) a = c; else b = c; } const E = (a + b) / 2; return Math.abs(E) < 1e-9 ? 0 : E; };
/** How far round the planet it has come, seen from the planet, in radians. */
export const roundBy = (v: Values): number => { const E = place(v), t = Math.floor((E + Math.PI) / TAU); return TAU * t + 2 * Math.atan(Math.sqrt((1 + v.e) / (1 - v.e)) * Math.tan((E - TAU * t) / 2)); };
const KE = { x: 112, y: 112, a: 92 };
const orbitTime = ({ x, y, a }: typeof KE, e: number) => (E: number): P => [x + a * Math.cos(E), y - a * Math.sqrt(1 - e * e) * Math.sin(E)];
const kepler: Live = {
  id: "orbit-clock", entries: ["keplers-equation"], title: "Where is it after a quarter of the time?", w: 360, h: 226, unit: "rad", moves: true, runs: "M_e",
  caption: "Left: a satellite (navy) on its orbit round a planet (brown). The orbit is to scale, the two bodies are not. The small rings mark 12 equal steps of time. The shaded area has been swept out since the nearest point. E is the angle at the centre of the orbit, up to the ring on the dashed circle straight above or below the satellite. Right: the mean anomaly is the time as an angle. Its hand starts at the right and turns evenly, the same way as the satellite. Play takes 6.3 seconds a round.",
  controls: [
    { s: "M_e", name: "time since the nearest point, as an angle", unit: "rad", min: 0, max: 6.28, step: 0.01, start: 1.36 },
    { s: "e", name: "eccentricity of the orbit", unit: "", min: 0, max: 0.9, step: 0.0005, start: 0.6, marks: [["Orbit of Mercury", 0.21]] },
  ],
  finds: { "keplers-equation": (v) => place(v) },
  draw(v) {
    const { x, y, a } = KE, at = orbitTime(KE, v.e), E = place(v), fx = x + a * v.e, [sx, sy] = at(E), c = 290, d = 78, r = 48;
    let s = dot(x, y, a, "pp-thin pp-dash") + area([[fx, y], ...range(0, E, 80).map(at)], "pp-area") + path(range(0, TAU, 120).map(at), "pp-line");
    for (let i = 0; i < 12; i++) s += dot(...at(place(v, (TAU * i) / 12)), 3, "pp-line");
    s += line(fx, y, sx, sy, "pp-a") + line(x, y, x + a * Math.cos(E), y - a * Math.sin(E), "pp-c") + line(x + a * Math.cos(E), y - a * Math.sin(E), sx, sy, "pp-c pp-dots") + dot(x + a * Math.cos(E), y - a * Math.sin(E), 4, "pp-c") + line(x, y, x + a, y, "pp-thin");
    if (E > 0.4) s += arc(x, y, 20, 0, E, "pp-c") + text(x + 32 * Math.cos(E / 2), y - 32 * Math.sin(E / 2) + 5, sym("E"), "middle", "pp-on");
    s += dot(fx, y, 7, "pp-b pp-full") + dot(sx, sy, 6, "pp-a pp-full");
    s += dot(c, d, r, "pp-line");
    for (let i = 0; i < 12; i++) s += line(c + (r - 5) * Math.cos((TAU * i) / 12), d - (r - 5) * Math.sin((TAU * i) / 12), c + r * Math.cos((TAU * i) / 12), d - r * Math.sin((TAU * i) / 12), "pp-line");
    s += arrow(c, d, c + (r - 8) * Math.cos(v.M_e), d - (r - 8) * Math.sin(v.M_e), "pp-b pp-thick", 9);
    return s + small(c, 18, "time", "middle") + small(c, 156, `${pct(v.M_e / TAU, 3)} of a round`, "middle") + small(c, 184, "area: the same share", "middle") + small(c, 212, `E: ${say(E / DEG, "deg")}`, "middle");
  },
  says(v) {
    const nu = roundBy(v) / DEG, even = v.M_e / DEG, gap = nu - even;
    return v.e === 0 ? "On a circle the satellite moves evenly, just like the hand." : v.e < 0.005 ? "The orbit is almost a circle, so the satellite moves almost evenly, like the hand." : `Seen from the planet, it has gone ${say(nu, "deg")} round, and the even hand ${say(even, "deg")}. ` + (Math.abs(gap) < 1 ? "Here the two agree or nearly do." : gap > 0 ? "It is ahead because it ran fast near the planet." : "It is behind because it was slow far away from the planet.");
  },
  handle: { at: (v) => orbitTime(KE, v.e)(place(v)), drag: (px, py, v) => { const E = Math.atan2((KE.y - py) / Math.sqrt(1 - v.e ** 2), px - KE.x), q = E < 0 ? E + TAU : E; return { ...v, M_e: q - v.e * Math.sin(q) }; } },
  guesses: [
    { ask: "A quarter of the time has passed. Has the satellite gone a quarter of the way round the planet?", from: { M_e: 1.57, e: 0 }, to: { M_e: 1.57, e: 0.6 }, tell: "On a circle, yes. On this long orbit it has already gone 148°, much more than 90°. It starts near the planet, where it is fastest." },
    { ask: "Stretch the orbit further. Where is it after half of the time?", from: { M_e: 3.14, e: 0.2 }, to: { M_e: 3.14, e: 0.8 }, tell: "At the farthest point, whatever the eccentricity. The way out and the way back are mirror images, so each takes half of the time." },
    { ask: "Give it another quarter after that. Is it now ahead of the even hand or behind it?", from: { M_e: 3.14, e: 0.6 }, to: { M_e: 4.71, e: 0.6 }, tell: "Behind. Far from the planet it moves slowly, and it makes up for this only on its last, fast stretch." },
  ],
};

// ---------- how far a planet holds a moon ----------
/** The distance in au at which the planet's pull on a moon equals the stretching by the star, 3GMr/a³. */
export const hold = ({ a, M_2, M_1 }: Values): number => { let lo = 0, hi = a; for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2; if (M_2 / r ** 2 > (3 * (M_1 + M_2) * r) / a ** 3) lo = r; else hi = r; } return (lo + hi) / 2; };
const HI = { x: 22, y: 96, k: 52 };
const hill: Live = {
  id: "hold-a-moon", entries: ["hill-radius"], title: "How far out can a planet keep a moon?", w: 360, h: 196, unit: "au", keeps: true,
  caption: "The star is on the left and the planet on its circle round it. Inside about the shaded circle, the Hill radius, a moon can stay with the planet. Further out the star takes it away. It is an estimate, not a sharp edge. The distances and the circle are to scale, the star and the planet are drawn much too large.",
  controls: [
    { s: "a", name: "distance from star to planet", unit: "au", min: 2, max: 5.5, step: 0.001, start: 4, marks: [["Jupiter", 5.203]] },
    { s: "M_2", name: "mass of the planet", unit: "kg", min: 1e27, max: 1.6e28, step: 1e26, start: 1.9e27, marks: [["Jupiter", 1.9e27]] },
    { s: "M_1", name: "mass of the star", unit: "kg", min: 1e30, max: 4e30, step: 1e28, start: 1.99e30, marks: [["Sun", 1.99e30]] },
  ],
  finds: { "hill-radius": hold },
  draw(v, _t, kept) {
    const { x, y, k } = HI, R = hold(v) * k, px = x + v.a * k, D = v.a * k;
    let s = arc(x, y, D, -Math.min(1.2, 70 / D), Math.min(1.2, 88 / D), "pp-thin pp-dash") + line(x, y, px, y, "pp-thin");
    if (kept) s += dot(x + kept.a * k, y, hold(kept) * k, "pp-kept");
    s += dot(px, y, R, "pp-area") + dot(px, y, R, "pp-a") + dot(x, y, 11, "pp-b pp-full") + dot(px, y, 1.5, "pp-a pp-full") + small(6, y + 32, "star") + small(px, Math.max(18, y - R - 8), "planet", "middle");
    s += line(px, y, px, y + R, "pp-a") + small(352, 188, `Hill radius: ${say(hold(v), "au")}`, "end");
    return s + ruler(12, 188, k, "1 au");
  },
  says: (v) => `The Hill radius is ${pct(hold(v) / v.a)} of the way to the star, or ${say(hold(v) * 149.5978707, "", 3)} million km.`,
  guesses: [
    { ask: "Make the planet 8 times as heavy. How much further does its hold reach?", from: { a: 4, M_2: 1.9e27, M_1: 1.99e30 }, to: { a: 4, M_2: 1.52e28, M_1: 1.99e30 }, tell: "About twice as far. The mass counts only by its cube root, because the star's effect grows with the distance from the planet while the planet's pull falls." },
    { ask: "Move the same planet to half the distance from its star. What is left of its hold?", from: { a: 4, M_2: 1.9e27, M_1: 1.99e30 }, to: { a: 2, M_2: 1.9e27, M_1: 1.99e30 }, tell: "Half of the radius, so only an eighth of the space. Nearer to the star, its pull changes more quickly from place to place." },
    { ask: "Put it round a star of twice the mass. Does its hold shrink to half?", from: { a: 4, M_2: 1.9e27, M_1: 1.99e30 }, to: { a: 4, M_2: 1.9e27, M_1: 3.98e30 }, tell: "No, only to 79%. The mass of the star, too, counts by its cube root." },
  ],
};

// ---------- the same star further away ----------
/** Magnitude at a distance in parsecs, from the share of the light that arrives there. */
export const looks = ({ M, d }: Values): number => M - 2.5 * Math.log10((10 / d) ** 2);
const FAR = { x: 24, k: 3.1, r: 14 };
const modulus: Live = {
  id: "star-far-away", entries: ["distance-modulus"], title: "Push a star further away", w: 360, h: 236, unit: "", keeps: true,
  caption: "Top: the star (brown) and the place 10 parsecs away, where its magnitude would be the absolute magnitude M, to scale. Left: how much of its light reaches us, as the area of a disc, compared with the same star at 10 parsecs. Right: the scale of magnitudes, on which a smaller number means a brighter star. Nothing on the way absorbs light.",
  controls: [
    { s: "d", name: "distance of the star", unit: "pc", min: 4, max: 100, step: 0.5, start: 20 },
    { s: "M", name: "absolute magnitude", unit: "", min: -1, max: 5, step: 0.1, start: 2 },
    { s: "d_pc", name: "one parsec", unit: "pc", min: 1, max: 1, step: 1, start: 1 },
  ],
  finds: { "distance-modulus": looks },
  draw(v, _t, kept) {
    const { x, k, r } = FAR, px = x + v.d * k, m = looks(v), col = 300, py = (q: number): number => 88 + (q + 3) * 10;
    let s = line(x, 34, 350, 34, "pp-line") + dot(x, 34, 5, "pp-a pp-full") + small(x, 58, "Earth", "middle") + line(x + 10 * k, 26, x + 10 * k, 42, "pp-c pp-thick") + small(x + 10 * k + 14, 58, "10 pc", "middle");
    if (kept) s += line(x + kept.d * k, 24, x + kept.d * k, 44, "pp-kept");
    s += dot(px, 34, 6, "pp-b pp-full") + small(keep(px, 40, 330), 17, say(v.d, "pc"), "middle");
    // the light that arrives, as areas
    s += dot(52, 132, r, "pp-c pp-full") + small(52, 186, "at 10 pc", "middle") + dot(150, 132, (r * 10) / v.d, "pp-b pp-full") + small(150, 186, "here", "middle") + small(100, 216, `${say((10 / v.d) ** 2, "", 2)} times the light`, "middle");
    s += line(col, py(-3), col, py(10), "pp-line");
    for (let q = -2; q <= 10; q += 2) s += line(col - 4, py(q), col + 4, py(q), "pp-line") + small(col - 8, py(q) + 5, say(q), "end");
    if (kept) s += line(col + 4, py(looks(kept)), col + 28, py(looks(kept)), "pp-kept");
    s += line(col - 4, py(v.M), col + 14, py(v.M), "pp-c pp-thick") + dot(col, py(m), 5, "pp-b pp-full");
    if (Math.abs(m - v.M) > 0.6) s += arrow(col + 14, py(v.M), col + 14, py(m), "pp-b", 7);
    return s + small(col + 20, py(v.M) + (m > v.M ? -4 : 14), sym("M")) + small(col + 20, py(m) + (m > v.M ? 14 : -4), sym("m")) + small(col - 26, 84, "brighter", "end") + small(col - 26, 232, "fainter", "end");
  },
  says(v) {
    const m = looks(v);
    return Math.abs(v.d - 10) < 1e-9 ? "At 10 parsecs the two magnitudes are equal, by definition." : v.d < 10 ? `Closer than 10 parsecs, the star looks brighter than its absolute magnitude says: by ${say(v.M - m, "", 3)} magnitudes.` : `The star looks ${say(m - v.M, "", 3)} magnitudes fainter than it would at 10 parsecs.`;
  },
  guesses: [
    { ask: "Move the star from 10 to 100 parsecs. What happens to its magnitude?", from: { d: 10, M: 2, d_pc: 1 }, to: { d: 100, M: 2, d_pc: 1 }, tell: "It rises by 5, from 2 to 7, and a larger number means fainter: only a hundredth of the light arrives." },
    { ask: "Double the distance. By how much does the magnitude change?", from: { d: 20, M: 2, d_pc: 1 }, to: { d: 40, M: 2, d_pc: 1 }, tell: "By about 1.5, and it is the same for every doubling, near or far. Each time, a quarter of the light is left." },
    { ask: "This star has an absolute magnitude of 5. How far away does one of absolute magnitude 0 look equally bright?", from: { d: 10, M: 5, d_pc: 1 }, to: { d: 100, M: 0, d_pc: 1 }, tell: "10 times as far. Five magnitudes are a factor of 100 in light, and the light falls with the square of the distance." },
  ],
};

// ---------- how long a planet is in front ----------
const AU = 149597870.7; // km
/** The share of the orbit on which the planet covers part of the star, as the drawing marks it. */
export const inFront = ({ R_s, R_p, a }: Values): number => (2 * (R_s + R_p)) / (a * AU) / TAU;
const TD = { x: 128, y: 92, k: 1500 };
const duration: Live = {
  id: "transit-time", entries: ["transit-duration-fraction"], title: "How long does it cover the star?", w: 360, h: 236, unit: "h", moves: true, keeps: true,
  caption: "Left: a star and the circle of its planet, seen from above and to scale; the planet is drawn too large. We look from far below the lower edge, exactly along the plane of the orbit. Right: what we see, enlarged. A small planet is drawn as a dot, larger than it is. The bar is one round, marked after each day; in its brown part the planet is in front. Play takes 6 seconds a round. In nature the star's mass and the distance set the time for a round; here you do.",
  controls: [
    { s: "a", name: "distance from the star", unit: "au", min: 0.03, max: 0.06, step: 0.001, start: 0.05 },
    { s: "T", name: "time for one round", unit: "d", min: 1, max: 6, step: 0.1, start: 4 },
    { s: "R_s", name: "radius of the star", unit: "km", min: 200000, max: 1000000, step: 10000, start: 700000 },
    { s: "R_p", name: "radius of the planet", unit: "km", min: 10000, max: 140000, step: 100, start: 69900, marks: [["Average radius of Jupiter", 69900]] },
  ],
  still: 3,
  finds: { "transit-duration-fraction": (v) => inFront(v) * v.T * 24 },
  draw(v, t, kept) {
    const { x, y, k } = TD, r = v.a * k, Rs = (v.R_s / AU) * k, f = inFront(v), half = f * Math.PI, q = -Math.PI / 2 + TAU * ((t / 6 + 0.5) % 1), px = x + r * Math.cos(q), py = y - r * Math.sin(q), W = 56 * v.T, big = 24 / 1e6; // px for a day, and px for a km in the small view
    let s = "";
    if (kept) s += dot(x, y, kept.a * k, "pp-kept");
    s += area([[x - Rs, y], [x + Rs, y], [x + Rs, 200], [x - Rs, 200]], "pp-area-b") + dot(x, y, r, "pp-thin") + arc(x, y, r, -Math.PI / 2 - half, -Math.PI / 2 + half, "pp-b pp-thick") + dot(x, y, Rs, "pp-block") + dot(px, py, 3, "pp-a pp-full");
    s += small(x, 206, "to us", "middle") + arrow(x + 24, 192, x + 24, 208, "pp-line", 7);
    const now = (t / 6 + 0.5) % 1, near = Math.min(now, 1 - now) < f / 2;
    const star = dot(290, 96, v.R_s * big, "pp-block"), disc = dot(290 + Math.cos(q) * v.a * AU * big, 96, Math.max(1.5, v.R_p * big), "pp-a pp-full");
    s += small(226, 18, "radius of the star:") + small(226, 35, `${pct((v.R_s / AU) / v.a)} of the distance`) + small(226, 60, "as we see it:") + box(228, 68, 124, 56, "pp-frame") + clip("transit", 228, 68, 124, 56, Math.sin(q) < 0 ? star + disc : disc + star) + small(290, 141, near ? "in front" : "not in front", "middle");
    s += box(10, 216, W, 12, "pp-frame") + box(10 + W * 0.5 - (W * f) / 2, 216, W * f, 12, "pp-b pp-full") + line(10 + W * ((t / 6) % 1), 211, 10 + W * ((t / 6) % 1), 233, "pp-a pp-thick");
    for (let i = 1; i < v.T - 0.01; i++) s += line(10 + 56 * i, 224, 10 + 56 * i, 228, "pp-line");
    if (kept) for (const e of [-1, 1]) { const q = 10 + W / 2 + e * 28 * kept.T * inFront(kept); s += line(q, 210, q, 234, "pp-kept"); }
    return s + small(352, 208, `one round: ${say(v.T, "d")}`, "end") + ruler(300, 176, 0.03 * k, "0.03 au");
  },
  says: (v) => `The planet is in front of the star for ${pct(inFront(v))} of each round. This holds if we see the orbit exactly from the side.`,
  guesses: [
    { ask: "Double the distance, and keep the time for one round. How long is the planet in front?", from: { a: 0.03, T: 4, R_s: 700000, R_p: 69900 }, to: { a: 0.06, T: 4, R_s: 700000, R_p: 69900 }, tell: "Half as long. The stretch in front of the star is as long as before, but the planet has twice the way to go in the same time. Round one and the same star it would be different: the further planet needs 2.8 times as long for a round, so it would be in front 1.4 times as long." },
    { ask: "Double the radius of the planet. Does it stay in front twice as long?", from: { a: 0.05, T: 4, R_s: 700000, R_p: 69900 }, to: { a: 0.05, T: 4, R_s: 700000, R_p: 139800 }, tell: "No, only 9% longer. The way is as long as the star and the planet together are wide, and most of that is the star." },
    { ask: "Take a star of half the radius. And now?", from: { a: 0.05, T: 4, R_s: 700000, R_p: 69900 }, to: { a: 0.05, T: 4, R_s: 350000, R_p: 69900 }, tell: "A little more than half as long: 55%. The planet itself has kept its size." },
  ],
};

// ---------- round a vortex ----------
/** Speed in m/s on a circle round the vortex: the same circulation shared out over the length of the circle. */
export const swirlSpeed = ({ Gamma_0, s }: Values): number => Gamma_0 / (TAU * s);
export const lap = (v: Values): number => (TAU * v.s) / swirlSpeed(v); // seconds, negative for clockwise
const VO = { x: 112, y: 114, k: 50 };
const vortex: Live = {
  id: "vortex-laps", entries: ["line-vortex-speed"], title: "Float round a vortex", w: 360, h: 228, unit: "m/s", moves: true, keeps: true,
  caption: "A vortex seen from above, to scale, with bits of cork that float round it (the navy one on the circle that you choose). They move at true speed when you press Play. The arrow is the speed on the navy circle, one metre long for 1 m/s. The formula fails at the middle itself, so the middle is covered: a real vortex turns like a solid wheel there.",
  controls: [
    { s: "s", name: "distance from the middle", unit: "m", min: 0.4, max: 2, step: 0.05, start: 0.8 },
    { s: "Gamma_0", name: "circulation (negative: clockwise)", unit: "m^2/s", min: -4, max: 4, step: 0.1, start: 3, gap: 0.5 },
  ],
  still: 0,
  finds: { "line-vortex-speed": swirlSpeed },
  draw(v, t, kept) {
    const { x, y, k } = VO, u = swirlSpeed(v), r = v.s * k, turn = (q: number): number => (v.Gamma_0 * t) / (TAU * q * q); let s = "";
    for (const q of [0.4, 0.8, 1.2, 1.6, 2]) { s += dot(x, y, q * k, "pp-thin pp-dots"); const a = turn(q) + q * 2; s += dot(x + q * k * Math.cos(a), y - q * k * Math.sin(a), 4, "pp-b pp-full"); }
    if (kept) s += dot(x, y, kept.s * k, "pp-kept");
    const a = turn(v.s) + 0.5, cx = x + r * Math.cos(a), cy = y - r * Math.sin(a);
    s += dot(x, y, r, "pp-a") + dot(cx, cy, 6, "pp-a pp-full") + vector(cx, cy, -u * k * Math.sin(a), -u * k * Math.cos(a), "pp-c pp-thick") + dot(x, y, 9, "pp-block");
    const bar = (yy: number, name: string, w: number, was: number | undefined, cls: string): string => small(238, yy, name) + box(238, yy + 6, w, 12, cls) + (was === undefined ? "" : line(238 + was, yy + 3, 238 + was, yy + 21, "pp-kept"));
    const L = (q: Values): number => TAU * q.s * 8.8, U = (q: Values): number => Math.abs(swirlSpeed(q)) * 69;
    return s + bar(36, `round: ${say(TAU * v.s, "m")}`, L(v), kept && L(kept), "pp-a pp-full") + bar(88, `speed: ${say(Math.abs(u), "m/s", 2)}`, U(v), kept && U(kept), "pp-c pp-full") + small(238, 142, "one round takes") + small(238, 160, say(Math.abs(lap(v)), "s"), "start") + ruler(300, 218, k, "1 m");
  },
  says: (v) => `The navy cork goes ${v.Gamma_0 > 0 ? "anticlockwise" : "clockwise"} and needs ${say(Math.abs(lap(v)), "s")} for one round. On any circle, speed times length of the circle is ${say(Math.abs(v.Gamma_0), "m^2/s")}.`,
  handle: { at: (v) => [VO.x - v.s * VO.k, VO.y], drag: (x, y, v) => ({ ...v, s: Math.hypot(x - VO.x, y - VO.y) / VO.k }) },
  guesses: [
    { ask: "Go twice as far out. How much longer does one round take?", from: { s: 0.8, Gamma_0: 3 }, to: { s: 1.6, Gamma_0: 3 }, tell: "4 times as long. The way round is twice as long, and the water there moves at half the speed." },
    { ask: "Would a cork at half the distance need half the time?", from: { s: 0.8, Gamma_0: 3 }, to: { s: 0.4, Gamma_0: 3 }, tell: "Only a quarter of it. This is not how a wheel turns: there, every circle needs the same time." },
    { ask: "Change the sign of the circulation. What changes?", from: { s: 0.8, Gamma_0: 3 }, to: { s: 0.8, Gamma_0: -3 }, tell: "Only the direction. The water now goes round clockwise, just as fast." },
  ],
};

// ---------- a group of waves ----------
/** Speed of the group: found from how the rhythm changes between two waves of nearly the same length, which beat with each other. */
export const groupSpeed = ({ c_p, k, h }: Values): number => { const q = 2 * k * h; return (c_p / 2) * (1 + (2 * q * Math.exp(-q)) / (1 - Math.exp(-2 * q))); };
const GR = { y: 66, k: 6, wide: 11 };
const group: Live = {
  id: "wave-group", entries: ["water-wave-group-speed"], title: "Follow one crest through its group", w: 360, h: 214, unit: "m/s", moves: true, keeps: true,
  caption: "A group of waves runs over water of the depth that you choose. Depth is drawn 3 times too large compared with length (more in very shallow water), and the waves much too high: the formula is for low waves. The brown ring stays on one crest, the green mark on the middle of the group. Below: both speeds, on a scale of their own. Play runs at true speed, then starts again. In real water the wave number and the depth decide the speed of the crests; here you set it.",
  controls: [
    { s: "h", name: "depth of the water", unit: "m", min: 0.3, max: 4, step: 0.1, start: 4 },
    { s: "k", name: "wave number (higher: shorter waves)", unit: "rad/m", min: 0.6, max: 2, step: 0.05, start: 1 },
    { s: "c_p", name: "speed of the crests", unit: "m/s", min: 1, max: 6, step: 0.1, start: 3.1 },
  ],
  still: 3,
  finds: { "water-wave-group-speed": groupSpeed },
  draw(v, t, kept) {
    const { y, k, wide } = GR, cg = groupSpeed(v), L = TAU / v.k, deep = v.h * 18, amp = Math.min(20, Math.max(7, 0.6 * deep)), run = 44 / cg, now = t % run, mid = 8 + cg * now, env = (x: number): number => Math.exp(-(((x - mid) / wide) ** 2)), top = (x: number): number => y - amp * env(x) * Math.cos(v.k * (x - 8 - v.c_p * now));
    // the marked crest: a new one is taken at the back when the last has run out at the front
    const back = -1.2 * wide, crest = ((((v.c_p - cg) * now) - back) % Math.max(L, Math.ceil((2.4 * wide) / L) * L)) + back, cx = mid + crest, bed = y + Math.max(deep, amp + 2);
    let s = area([...range(0, 360, 240).map((x): P => [x, top(x / k)]), [360, bed], [0, bed]], "pp-water") + path(range(0, 360, 240).map((x): P => [x, top(x / k)]), "pp-a") + line(0, bed, 360, bed, "pp-ground");
    s += path(range(0, 360, 90).map((x): P => [x, y - (amp + 3) * env(x / k)]), "pp-thin pp-dash") + line(mid * k, 24, mid * k, 40, "pp-c pp-thick") + small(keep(mid * k, 30, 320), 18, "group", "middle");
    if (cx > 1 && cx < 59) s += dot(cx * k, top(cx), 6, "pp-b");
    const bar = (yy: number, name: string, u: number, was: number | undefined, cls: string): string => small(8, yy + 11, name) + box(62, yy, u * 30, 14, cls) + small(250, yy + 11, say(u, "m/s", 3)) + (was === undefined ? "" : line(62 + was * 30, yy - 4, 62 + was * 30, yy + 18, "pp-kept"));
    return s + bar(168, "crests", v.c_p, kept && kept.c_p, "pp-b pp-full") + bar(192, "group", cg, kept && groupSpeed(kept), "pp-c pp-full") + ruler(290, 160, 10 * k, "10 m");
  },
  says(v) {
    const L = TAU / v.k, r = groupSpeed(v) / v.c_p;
    return `The waves are ${say(L, "m", 2)} long. ` + (r < 0.51 ? "They hardly feel the bottom, and the group goes at about half the speed of the crests." : r > 0.965 ? "In water this shallow for them, the group nearly keeps up with its crests." : `The group goes at ${pct(r)} of the speed of the crests, which run through it to the front${r < 0.85 ? "" : " only slowly"}.`);
  },
  guesses: [
    { ask: "In deep water, does a crest stay with its group?", from: { h: 4, k: 1, c_p: 3.1 }, to: { h: 4, k: 2, c_p: 2.2 }, tell: "No, and it is the same for these shorter, slower waves. A crest moves twice as fast as the group, so it runs forward through the group and dies out at the front. Press Play and follow the brown ring." },
    { ask: "Make the water very shallow. What does the group do now?", from: { h: 4, k: 1, c_p: 3.1 }, to: { h: 0.3, k: 1, c_p: 1.7 }, tell: "It goes 97% as fast as the crests, so each crest nearly keeps its place in the group. In shallow water, long waves of all lengths go equally fast." },
    { ask: "Send shorter waves over water 1 m deep. Does the group fall behind its crests more or less?", from: { h: 1, k: 0.6, c_p: 3 }, to: { h: 1, k: 2, c_p: 2.2 }, tell: "More: from 90% of the speed of the crests to 57%. For short waves, the same water is deep." },
  ],
};

// ---------- a slanted shock ----------
/** Behind a slanted shock: how much denser the gas is, the angle by which the flow is turned (degrees) and its Mach number. */
export function slanted({ theta, M_1, gamma: g }: Values): { r: number; delta: number; M: number } {
  const q = theta * DEG, m = (M_1 * Math.sin(q)) ** 2, r = ((g + 1) * m) / ((g - 1) * m + 2), after = Math.atan2(Math.sin(q) / r, Math.cos(q)); // only the part across the shock is slowed, by r
  return { r, delta: (q - after) / DEG, M: Math.sqrt((1 + ((g - 1) / 2) * m) / (g * m - (g - 1) / 2)) / Math.sin(after) };
}
const SH = { x: 118, y: 196 };
const oblique: Live = {
  id: "slanted-shock", entries: ["oblique-shock-deflection"], title: "Tilt a shock wave", w: 360, h: 224, unit: "deg", moves: true, keeps: true,
  caption: "Gas comes from the left, faster than sound, and meets a shock (brown). Behind it the flow runs along the wedge, whose slope is the angle δ. Up to a certain slope two shock angles fit one wedge, and the formula does not tell which one forms. The dots are carried along with the gas, at the right speeds compared with each other but very much slower than real. The gas is ideal.",
  controls: [
    { s: "theta", name: "angle of the shock", unit: "deg", min: 30, max: 90, step: 1, start: 45 },
    { s: "M_1", name: "Mach number in front of the shock", unit: "", min: 2.1, max: 5, step: 0.05, start: 3, marks: [["Lockheed SR-71 Blackbird in 1976", 2.85]] },
    { s: "gamma", name: "ratio of the specific heats", unit: "", min: 1.1, max: 1.67, step: 0.01, start: 1.4, more: true },
  ],
  still: 0.4,
  finds: { "oblique-shock-deflection": (v) => slanted(v).delta },
  draw(v, t, kept) {
    const { x, y } = SH, q = v.theta * DEG, { delta, r } = slanted(v), d = delta * DEG, cot = Math.cos(q) / Math.sin(q), at = (h: number): P => [x + h * cot, y - h], [u1, u2] = [60, (60 * Math.cos(q)) / Math.cos(q - d)], slow = v.theta > 89.9 ? 60 / r : u2;
    let g = area([[x, y], [x + 400, y - 400 * Math.tan(d)], [x + 400, y]], "pp-block");
    if (kept) { const w = slanted(kept).delta * DEG, k = kept.theta * DEG; g += line(x, y, x + 400, y - 400 * Math.tan(w), "pp-kept") + line(x, y, x + (220 * Math.cos(k)) / Math.sin(k), y - 220, "pp-kept"); }
    for (let h = 14; h < 420; h += 26) {
      const [sx, sy] = at(h);
      if (sx < 0) continue;
      g += line(0, sy, sx, sy, "pp-front") + line(sx, sy, sx + 420, sy - 420 * Math.tan(d), "pp-front");
      for (let i = -14; i < (12 * u1) / slow + 6; i++) { const age = t % (30 / u1) + (i * 30) / u1, X = -30 + age * u1; if (X < 0) continue; const over = X - sx; if (over < 0) g += dot(X, sy, 2.6, "pp-a pp-full"); else { const L = (over / u1) * slow; g += dot(sx + L * Math.cos(d), sy - L * Math.sin(d), 2.6, "pp-a pp-full"); } }
    }
    g += line(x, y, ...at(240), "pp-b pp-thick") + line(x, y, 360, y, "pp-thin pp-dash");
    if (v.theta > 5) g += arc(x, y, 40, 0, q, "pp-b") + text(x + 54 * Math.cos(Math.max(q * 0.8, d + 0.3)), y - 54 * Math.sin(Math.max(q * 0.8, d + 0.3)) + 5, sym("θ"), "middle", "pp-on");
    if (delta > 4) g += arc(x, y, 112, 0, d, "pp-c") + text(x + 128 * Math.cos(d / 2), y - 128 * Math.sin(d / 2) + 5, sym("δ"), "middle", "pp-on");
    return clip("oblique", 0, 0, 360, 224, g) + small(8, 216, `Mach ${say(v.M_1, "", 3)}`) + small(352, 216, `behind: Mach ${say(slanted(v).M, "", 3)}`, "end");
  },
  says(v) {
    const { r, M, delta } = slanted(v), across = v.M_1 * Math.sin(v.theta * DEG);
    if (v.theta === 90) return "The shock stands square across the flow, so the gas is slowed and squeezed but not turned.";
    if (v.theta > 85 && delta < 3) return "The shock stands almost square across the flow, so the gas is slowed and squeezed but hardly turned.";
    if (across < 1.1) return "The speed across the shock is hardly more than that of sound, so the shock is weak and turns the gas by only a few degrees.";
    return `Behind the shock the gas is ${say(r, "", 3)} times as dense and flows ${Math.abs(M - 1) < 0.005 ? "about as fast as" : M > 1 ? "faster than" : "slower than"} sound.`;
  },
  guesses: [
    { ask: "Put the shock square across the flow. By how much is the gas turned?", from: { theta: 45, M_1: 3, gamma: 1.4 }, to: { theta: 90, M_1: 3, gamma: 1.4 }, tell: "Not at all. A shock changes only the part of the velocity across it. Here that is all of it, so the gas goes straight on, but slower than sound." },
    { ask: "Tilt the shock from 45° to 65°. Is the gas turned more?", from: { theta: 45, M_1: 3, gamma: 1.4 }, to: { theta: 65, M_1: 3, gamma: 1.4 }, tell: "Yes, by 34° instead of 26°. But this is about the most that a straight shock can turn this flow. For a steeper wedge the formula has no answer." },
    { ask: "Go on to 80°. Is it turned still more?", from: { theta: 65, M_1: 3, gamma: 1.4 }, to: { theta: 80, M_1: 3, gamma: 1.4 }, tell: "No, less again: about 24°. So the same turn is possible with two shocks: a slanted, weak one, or a steep, strong one." },
  ],
};

// ---------- a current round a hump in the sea ----------
/** Speed in m/s round the hump, positive to the right of the slope's direction (clockwise): the push down the slope against the Coriolis force. */
export const roundHump = ({ g, f, eta_C, eta_E, Delta_x }: Values): number => (g * (eta_C - eta_E)) / 100 / (Delta_x * 1000) / f;
const HU = { x: 102, y: 118, k: 0.5 }, DAYS = 2;
const hump: Live = {
  id: "sea-hump", entries: ["geostrophic-speed"], title: "Pile up the sea", w: 360, h: 226, unit: "m/s", moves: true, keeps: true,
  caption: "Left: a round hump in the sea from above, to scale, with lines of equal height. Drifting buoys (navy) move with the current, 2 days in each second of Play. The arrows on two of them show its direction and, by length, speed. Right: a cut through the hump, seen from the lower edge of the map and drawn about 600 000 times too high. Brown arrow: the push of the slope on a bit of water; green: the Coriolis force. Arrows too short to see are left out. The current is steady, without friction.",
  controls: [
    { s: "eta_C", name: "height of the middle (negative: a hollow)", unit: "cm", min: -20, max: 20, step: 1, start: 16 },
    { s: "Delta_x", name: "distance from the middle to the edge", unit: "km", min: 80, max: 190, step: 5, start: 150 },
    { s: "f", name: "Coriolis parameter", unit: "1/s", min: -0.00014, max: 0.00014, step: 0.00001, start: 0.0001, gap: 0.00007 },
    { s: "eta_E", name: "height at the edge", unit: "cm", min: 0, max: 0, step: 1, start: 0 },
    { s: "g", name: "free-fall acceleration", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8 },
  ],
  still: 0,
  finds: { "geostrophic-speed": roundHump },
  draw(v, t, kept) {
    const { x, y, k } = HU, R = v.Delta_x * k, u = roundHump(v), ways = v.eta_C === 0 ? 0 : 1;
    let s = dot(x, y, R, "pp-water") + dot(x, y, R, "pp-thin");
    if (ways) for (const q of [0.25, 0.5, 0.75]) s += dot(x, y, R * q, "pp-thin");
    if (kept) s += dot(x, y, kept.Delta_x * k, "pp-kept");
    // the slope is even from the middle to the edge, so the speed is the same everywhere
    for (const q of [0.4, 0.7, 1]) for (const a0 of [0.6, 0.6 + Math.PI]) { const r = v.Delta_x * q, a = a0 + q * 2 - (u * t * DAYS * 86400) / (r * 1000), [bx, by] = [x + r * k * Math.cos(a), y - r * k * Math.sin(a)]; s += dot(bx, by, 4, "pp-a pp-full") + (q === 0.7 ? vector(bx, by, u * 160 * Math.sin(a), u * 160 * Math.cos(a), "pp-a") : ""); }
    s += small(x, y + 5, v.eta_C > 0 ? "high" : v.eta_C < 0 ? "low" : "level", "middle") + small(6, 16, v.f > 0 ? "north of the equator" : "south of the equator");
    const cx = 272, cy = 100, half = v.Delta_x * 0.35, hh = v.eta_C * 2, top = (d: number): number => cy - hh * (1 - Math.abs(d)), px = cx + half * 0.5, py = top(0.5), force = (v.eta_C / v.Delta_x) * 220;
    s += area([[cx - 72, 150], [cx - 72, cy], [cx - half, cy], [cx, cy - hh], [cx + half, cy], [cx + 76, cy], [cx + 76, 150]], "pp-water") + path([[cx - 72, cy], [cx - half, cy], [cx, cy - hh], [cx + half, cy], [cx + 76, cy]], "pp-line") + line(cx - 72, cy, cx + 76, cy, "pp-thin pp-dash");
    s += vector(px, py, force, 0, "pp-b pp-thick") + vector(px, py, -force, 0, "pp-c pp-thick") + dot(px, py, 5, "pp-a") + (u ? (u > 0 ? dot(px, py, 2, "pp-a pp-full") : line(px - 3, py - 3, px + 3, py + 3, "pp-a") + line(px - 3, py + 3, px + 3, py - 3, "pp-a")) : "");
    s += u ? small(cx, 172, `current ${u > 0 ? "towards you" : "away from you"}`, "middle") + small(cx, 189, "at the ring", "middle") : "";
    return s + small(cx, 44, `${say(Math.abs(v.eta_C), "cm")}${v.eta_C < 0 ? " deep" : " high"}`, "middle") + ruler(12, 218, 50 * k, "50 km");
  },
  says(v) {
    const u = roundHump(v);
    return u === 0 ? "The sea is level, so nothing drives a current." : `The water goes ${u > 0 ? "clockwise" : "anticlockwise"} round the ${v.eta_C > 0 ? "hump" : "hollow"}, not down the slope. On the outer circle one round takes about ${say((TAU * v.Delta_x * 1000) / Math.abs(u) / 86400, "", 2)} days.`;
  },
  guesses: [
    { ask: "Turn the hump into a hollow. Which way does the water go now?", from: { eta_C: 16, Delta_x: 150, f: 0.0001, eta_E: 0, g: 9.8 }, to: { eta_C: -16, Delta_x: 150, f: 0.0001, eta_E: 0, g: 9.8 }, tell: "The other way round, just as fast. North of the equator the higher water always lies on the right of the current." },
    { ask: "Take the same hump to the other side of the equator.", from: { eta_C: 16, Delta_x: 150, f: 0.0001, eta_E: 0, g: 9.8 }, to: { eta_C: 16, Delta_x: 150, f: -0.0001, eta_E: 0, g: 9.8 }, tell: "The current turns round. South of the equator the Coriolis force points to the left of the motion, so the higher water lies on the left." },
    { ask: "Keep the height and make the hump half as wide. What happens to the current?", from: { eta_C: 16, Delta_x: 180, f: 0.0001, eta_E: 0, g: 9.8 }, to: { eta_C: 16, Delta_x: 90, f: 0.0001, eta_E: 0, g: 9.8 }, tell: "It runs twice as fast, because the slope is twice as steep. The height alone does not decide it." },
  ],
};

// ---------- bobbing in layered water ----------
/** Force on each kilogram of water that is moved up by y metres from its own level: it stays as dense as it was there. */
const push = ({ g, rho_0, rho_1, rho_2, Delta_z }: Values, y: number): number => (-g * ((rho_1 - rho_2) / Delta_z) * y) / rho_0;
export const bobs = (v: Values): number => Math.sqrt(-push(v, 1)); // rad/s
const BO = { x: 14, w: 120, base: 196, k: 170 };
const layered: Live = {
  id: "layered-water", entries: ["buoyancy-frequency"], title: "Push a bit of water below its level", w: 360, h: 224, unit: "rad/s", moves: true, keeps: true,
  caption: "Left: a tank of water that is saltier, and so denser, towards the bottom. From line to line the density changes by 2 kg/m³. A bit of water (brown) is pushed 6 cm below its own level (dashed) and let go; it keeps its own density. The arrow is the force on it; a very small force gets no arrow. Heights are to scale. Right: its height against time. Play runs at true speed. The average density (under More) has little effect. Friction and mixing are left out.",
  controls: [
    { s: "rho_1", name: "density at the bottom", unit: "kg/m^3", min: 1005, max: 1050, step: 1, start: 1020 },
    { s: "rho_2", name: "density at the top", unit: "kg/m^3", min: 995, max: 1002, step: 1, start: 1000 },
    { s: "Delta_z", name: "height of the tank", unit: "m", min: 0.4, max: 1, step: 0.01, start: 0.8 },
    { s: "rho_0", name: "average density", unit: "kg/m^3", min: 1000, max: 1030, step: 1, start: 1010, more: true, marks: [["Sea water at 0 °C", 1030]] },
    { s: "g", name: "free-fall acceleration", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8 },
  ],
  still: 0,
  finds: { "buoyancy-frequency": bobs },
  draw(v, t, kept) {
    const { x, w, base, k } = BO, H = v.Delta_z * k, N = bobs(v), lines = (v.rho_1 - v.rho_2) / 2, level = base - H / 2, off = (q: number, M = N): number => -0.06 * Math.cos(M * q), py = level - off(t) * k;
    let s = box(x, base - H, w, H, "pp-water");
    for (let i = 1; i < lines; i++) s += line(x, base - (H * i) / lines, x + w, base - (H * i) / lines, "pp-front");
    s += path([[x, base - H - 8], [x, base], [x + w, base], [x + w, base - H - 8]], "pp-line") + line(x, level, 352, level, "pp-c pp-dash");
    const f = push(v, off(t)) * 500;
    s += dot(x + 60, py, 9, "pp-b pp-full") + (Math.abs(f) > 3 ? arrow(x + 86, py, x + 86, py - f, "pp-a pp-thick", Math.min(9, Math.abs(f) * 0.6)) : "");
    s += small(x + w / 2, 216, `${say(v.rho_1, "kg/m^3", 4)}`, "middle") + small(x + 3, base - H - 9, `${say(v.rho_2, "kg/m^3", 4)}`);
    const page = 20 * Math.floor(t / 20), X = 164, W = 186, px = (q: number): number => X + (q / 20) * W;
    if (kept) s += curve(X, X + W, (q) => level - off(page + ((q - X) / W) * 20, bobs(kept)) * k, "pp-kept", 200);
    s += line(X, level - 24, X, level + 24, "pp-line") + curve(X, X + W, (q) => level - off(page + ((q - X) / W) * 20) * k, "pp-b", 240) + line(X, level + 26, X + W, level + 26, "pp-line");
    for (const q of [0, 5, 10, 15, 20]) s += line(px(q), level + 26, px(q), level + 31, "pp-line") + small(q === 20 ? 354 : px(q), level + 46, q === 20 ? `${page + 20} s` : `${page + q}`, q === 20 ? "end" : "middle");
    return s + dot(px(t % 20), level - off(t) * k, 5, "pp-b pp-full");
  },
  says: (v) => `One swing, up and back down, takes ${say(TAU / bobs(v), "s")}. Below its level the bit of water is lighter than its surroundings, above it heavier.`,
  guesses: [
    { ask: "Make the difference in density 4 times as large. How much faster does it bob?", from: { rho_1: 1010, rho_2: 1000, Delta_z: 0.8, rho_0: 1010, g: 9.8 }, to: { rho_1: 1040, rho_2: 1000, Delta_z: 0.8, rho_0: 1010, g: 9.8 }, tell: "Twice as fast. The force is 4 times as strong, but the rhythm grows only with its square root, just as for a weight on a spring." },
    { ask: "Keep both densities and halve the height of the tank. Does anything change?", from: { rho_1: 1020, rho_2: 1000, Delta_z: 0.8, rho_0: 1010, g: 9.8 }, to: { rho_1: 1020, rho_2: 1000, Delta_z: 0.4, rho_0: 1010, g: 9.8 }, tell: "Yes, it bobs 1.4 times as fast. What counts is how quickly the density changes with height, and that has doubled." },
    { ask: "Take nearly the same density everywhere. What happens after the push?", from: { rho_1: 1040, rho_2: 1000, Delta_z: 0.8, rho_0: 1010, g: 9.8 }, to: { rho_1: 1005, rho_2: 1002, Delta_z: 0.8, rho_0: 1010, g: 9.8 }, tell: "It comes back very slowly: it needs 33 s for one swing instead of 9 s. In water of one single density it would stay where it was pushed." },
  ],
};

// ---------- water in a channel ----------
/** Width and depth in m of the wider rectangular channel with this area and hydraulic radius. */
export const trough = ({ A, R }: Values): { b: number; y: number; P: number } => { const P = A / R, y = (P - Math.sqrt(Math.max(0, P * P - 8 * A))) / 4; return { P, y, b: P - 2 * y }; };
/** Speed in m/s, from the area and the length of the wall that the water rubs on in the drawn channel. */
export const runs = (v: Values): number => { const { b, y } = trough(v); return (v.C / v.n) * Math.cbrt((b * y) / (b + 2 * y)) ** 2 * Math.sqrt(v.S); };
const MA = { x: 180, y: 84, k: 25 };
const channel: Live = {
  id: "open-channel", entries: ["manning-equation"], title: "Shape a channel", w: 360, h: 206, unit: "m^3/s", moves: true, keeps: true,
  caption: "Top: a channel with a flat bed and upright walls, cut across and to scale. Of the two such shapes with this area and radius, you see the wider. The water rubs along the brown line; the hydraulic radius is the area divided by its length. Below: a cork at the average speed of the water, with lengths, not depth, on the same scale. The arrow is its way in one second; Play runs at true speed. The slope is too small to see. Depth and speed do not change along the way.",
  controls: [
    { s: "R", name: "hydraulic radius", unit: "m", min: 0.3, max: 0.5, step: 0.005, start: 0.45 },
    { s: "A", name: "area of the cross-section of the water", unit: "m^2", min: 2, max: 4, step: 0.1, start: 3 },
    { s: "S", name: "slope: drop divided by length", unit: "", min: 0.0004, max: 0.004, step: 0.0001, start: 0.001 },
    { s: "n", name: "roughness of the channel", unit: "", min: 0.01, max: 0.04, step: 0.001, start: 0.013, marks: [["Concrete channel", 0.013]] },
    { s: "C", name: "constant for metres and seconds", unit: "m^(1/3)/s", min: 1, max: 1, step: 1, start: 1 },
  ],
  still: 0.6,
  finds: { "manning-equation": (v) => { const { b, y } = trough(v); return b * y * runs(v); } },
  draw(v, t, kept) {
    const { x, y, k } = MA, sec = (w: Values): P[] => { const q = trough(w), hw = (q.b * k) / 2, d = q.y * k; return [[x - hw, y - d], [x - hw, y], [x + hw, y], [x + hw, y - d]]; }, q = trough(v), V = runs(v), m = k;
    const [a, b0, b1, e] = sec(v);
    let s = area([a, b0, b1, e], "pp-water") + line(...a, ...e, "pp-a");
    if (kept) s += path(sec(kept), "pp-kept");
    s += path([[a[0], a[1] - 10], a], "pp-line") + path([[e[0], e[1] - 10], e], "pp-line") + path([a, b0, b1, e], "pp-b pp-thick");
    s += small(x, 20, `${say(q.b, "m")} wide, ${say(q.y, "m", 2)} deep`, "middle") + small(x, 106, `rubs along ${say(q.P, "m")}`, "middle");
    // from the side
    const Y = 146, run = 344 / m, cx = 8 + ((t % (run / V)) * V) * m;
    s += box(8, Y, 344, 22, "pp-water") + line(8, Y, 352, Y, "pp-a") + line(8, Y + 22, 352, Y + 22, "pp-ground") + dot(cx, Y, 6, "pp-b pp-full");
    s += arrow(8, Y + 40, 8 + V * m, Y + 40, "pp-c pp-thick", 9) + small(352, Y + 45, `${say(V, "m")} in one second`, "end") + (kept ? line(8 + runs(kept) * m, Y + 30, 8 + runs(kept) * m, Y + 50, "pp-kept") : "");
    return s + ruler(326, 105, k, "1 m");
  },
  says(v) {
    const V = runs(v), q = trough(v), best = Math.sqrt(v.A / 8), part = Math.cbrt(v.R / best) ** 2;
    return `The water runs at ${say(V, "m/s")}. ` + (q.b / q.y < 2.001 ? "For this area, no rectangular channel rubs less: it is twice as wide as deep." : part > 0.995 ? "This is very nearly the best rectangular shape for its area, which is twice as wide as deep." : `The best rectangular shape for this area, twice as wide as deep, would carry ${say(1 / part, "", 3)} times as much.`);
  },
  guesses: [
    { ask: "Make the channel 4 times as steep. Does 4 times as much water run through it?", from: { R: 0.45, A: 3, S: 0.001, n: 0.013, C: 1 }, to: { R: 0.45, A: 3, S: 0.004, n: 0.013, C: 1 }, tell: "Only twice as much. The flow grows with the square root of the slope, because faster water also rubs harder." },
    { ask: "Spread the same area of water out: wider and shallower. Does it carry as much?", from: { R: 0.5, A: 2, S: 0.001, n: 0.013, C: 1 }, to: { R: 0.3, A: 2, S: 0.001, n: 0.013, C: 1 }, tell: "No, only 71% as much. The same water now rubs along 6.7 m of bed and walls instead of 4 m." },
    { ask: "Let the channel get rougher, with twice the coefficient. What is left of the flow?", from: { R: 0.45, A: 3, S: 0.001, n: 0.013, C: 1 }, to: { R: 0.45, A: 3, S: 0.001, n: 0.026, C: 1 }, tell: "Half, if the depth stays the same. To carry the old flow, the water would have to rise." },
  ],
};

// ---------- water through the ground ----------
/** Flow in cm/h: conductivity times the fall of the head for each metre of the way. */
export const seeps = ({ K, h_1, h_2, L }: Values): number => K * ((h_1 - h_2) / L);
const GW = { x: 24, k: 6, base: 200, up: 22, thick: 44, fast: 2e6 };
const seep: Live = {
  id: "seeping-water", entries: ["darcys-law"], title: "Let water seep through the ground", w: 360, h: 232, unit: "cm/h", moves: true, keeps: true,
  caption: "A layer of ground, full of water, between two pipes. The water in each pipe stands as high as the head there, and the brown line joins the two levels. Heights and lengths each have their own scale. The green arrow is the flow q; when q is very small, it is too short to draw. The dots move with q, played 2 million times faster than real. The water between the grains is really faster than q, because only the pores let it through.",
  controls: [
    { s: "h_1", name: "head on the left", unit: "m", min: 2.5, max: 7, step: 0.1, start: 6 },
    { s: "h_2", name: "head on the right", unit: "m", min: 2.5, max: 7, step: 0.1, start: 3 },
    { s: "L", name: "distance between the pipes", unit: "m", min: 10, max: 50, step: 1, start: 30 },
    { s: "K", name: "conductivity of the ground", unit: "cm/h", min: 0.05, max: 2, step: 0.01, start: 1.32, marks: [["Loam", 1.32], ["Silt loam", 0.68], ["Sandy clay", 0.12], ["Clay", 0.06]] },
  ],
  still: 0,
  finds: { "darcys-law": seeps },
  draw(v, t, kept) {
    const { x, k, base, up, thick: d, fast } = GW, X = x + v.L * k, py = (h: number): number => base - h * up, q = seeps(v), sp = ((q / 100 / 3600) * fast * k);
    let s = box(x, base - d, X - x, d, "pp-area-b") + line(x - 10, base - d, X + 10, base - d, "pp-line") + line(x - 10, base, X + 10, base, "pp-line"), dots = "";
    const W = X - x, gap = 30;
    for (let i = 0; i * gap < W + gap; i++) for (let j = 0; j < 3; j++) { const p = ((((i * gap + j * 11 + sp * t) % (Math.ceil(W / gap) * gap)) + Math.ceil(W / gap) * gap) % (Math.ceil(W / gap) * gap)); if (p < W - 4 && p > 4 && i < Math.ceil(W / gap)) dots += dot(x + p, base - 9 - j * 13, 3, "pp-a pp-full"); }
    s += dots;
    for (const [px, h] of [[x, v.h_1], [X, v.h_2]]) s += box(px - 7, py(h), 14, base - 6 - py(h), "pp-water") + line(px - 7, 34, px - 7, base - 6, "pp-line") + line(px + 7, 34, px + 7, base - 6, "pp-line") + line(px - 7, py(h), px + 7, py(h), "pp-a pp-thick");
    if (kept) s += line(x, py(kept.h_1), x + kept.L * k, py(kept.h_2), "pp-kept");
    s += line(x + 7, py(v.h_1), X - 7, py(v.h_2), "pp-b pp-dash") + small(x, 26, say(v.h_1, "m"), "middle") + small(X, 26, say(v.h_2, "m"), "middle");
    const a = Math.abs(q) * 200; // the length of the flow arrow
    s += (q > 0 ? vector(x, 219, a, 0, "pp-c pp-thick") : vector(x + a, 219, -a, 0, "pp-c pp-thick")) + (a > 3 ? small(x + a + 10, 224, sym("q")) : "");
    return s + ruler(290, 224, 10 * k, "10 m");
  },
  says(v) {
    const q = seeps(v), day = Math.abs(q) * 24 * 10;
    if (Math.abs(q) < 1e-9) return "The heads are equal, so the water rests, however easily the ground lets it through.";
    return `Water seeps to the ${q > 0 ? "right" : "left"}, towards the lower head: ${say(day, "L", 2)} a day through each square metre.`;
  },
  guesses: [
    { ask: "Halve the distance between the pipes and keep the heads. What happens to the flow?", from: { h_1: 6, h_2: 3, L: 40, K: 1.32 }, to: { h_1: 6, h_2: 3, L: 20, K: 1.32 }, tell: "It doubles. The head now falls twice as steeply, and that slope drives the water." },
    { ask: "Raise both heads by 1 m. Does more water flow?", from: { h_1: 5, h_2: 3, L: 30, K: 1.32 }, to: { h_1: 6, h_2: 4, L: 30, K: 1.32 }, tell: "No, exactly as much. Only the difference between the heads counts, not how high they are." },
    { ask: "Take clay instead of loam. What is left of the flow?", from: { h_1: 6, h_2: 3, L: 30, K: 1.32 }, to: { h_1: 6, h_2: 3, L: 30, K: 0.06 }, tell: "Less than a twentieth. The fall of the head is the same, but clay lets water through 22 times less easily than loam." },
  ],
};

// ---------- a small mass that keeps a machine still ----------
const MACHINE = { m: 100, k: 90000, F: 100 }; // kg, N/m, N: the machine alone would swing most at 30 rad/s
/** Swing in mm of the machine and of the small mass (stiffness in N/m, rhythm in rad/s) under the shaking force; the sign says whether it goes with the force. */
export function shaken(m2: number, k2: number, w: number): { machine: number; small: number } {
  const { m, k, F } = MACHINE, det = (k + k2 - m * w * w) * (k2 - m2 * w * w) - k2 * k2;
  return { machine: (1000 * F * (k2 - m2 * w * w)) / det, small: (1000 * F * k2) / det };
}
/** The stiffness that leaves the machine at rest, found by halving the range that holds it. */
export const tuned = ({ m_2, omega }: Values): number => { let a = 0, b = 1e6; for (let i = 0; i < 70; i++) { const c = (a + b) / 2; if (c - m_2 * omega * omega < 0) a = c; else b = c; } return (a + b) / 2; };
const AB = { x: 66, k: 0.9, slow: 10, gx: 160, gy: 176, gw: 186, gh: 128 };
const absorber: Live = {
  id: "absorber", entries: ["tuned-vibration-absorber"], title: "Let a small mass shake instead", w: 360, h: 226, unit: "N/m", moves: true, keeps: true,
  caption: "Left: a machine of 100 kg on a spring, on which it would swing by itself at 30 rad/s. A force of up to 100 N shakes it (brown arrow). On it stands a small mass on a spring with the stiffness from the equation; the green bar shows how far it swings. Play is 10 times slower than real. Right: the machine's swing at other rhythms, with the same small mass and spring (navy) and without them (dashed). Nothing damps the motion, so peaks run off the top. Only the steady swing is shown.",
  controls: [
    { s: "omega", name: "angular frequency of the shaking force", unit: "rad/s", min: 20, max: 45, step: 0.5, start: 30 },
    { s: "m_2", name: "small mass", unit: "kg", min: 5, max: 20, step: 0.5, start: 10 },
  ],
  still: 0,
  finds: { "tuned-vibration-absorber": tuned },
  draw(v, t, kept) {
    const { x, k, slow, gx, gy, gw, gh } = AB, k2 = tuned(v), F = Math.cos((v.omega * t) / slow), swing = shaken(v.m_2, k2, v.omega), y1 = 176 - swing.machine * k * F, y2 = 78 - swing.small * k * F, size = 18 + v.m_2 * 0.8;
    const spring = (a: number, b: number, r: number): string => path([[x, a], ...range(1, 9, 8).map((i): P => [x + (i % 2 ? r : -r), a + ((b - a) * i) / 10]), [x, b]], "pp-line");
    let s = line(14, 218, 118, 218, "pp-ground") + spring(218, y1 + 18, 9) + box(x - 40, y1 - 22, 80, 40) + small(x, y1 + 2, "machine", "middle") + spring(y1 - 22, y2 + size / 2, 7) + box(x - size / 2, y2 - size / 2, size, size, "pp-area-b") + box(x - size / 2, y2 - size / 2, size, size, "pp-frame");
    s += Math.abs(F) > 0.12 ? arrow(x + 52, y1 - 2, x + 52, y1 - 2 - F * 30, "pp-b pp-thick", 8) : "";
    s += line(x + 26, 78 - Math.abs(swing.small) * k, x + 26, 78 + Math.abs(swing.small) * k, "pp-c") + line(x + 22, 78 - Math.abs(swing.small) * k, x + 30, 78 - Math.abs(swing.small) * k, "pp-c") + line(x + 22, 78 + Math.abs(swing.small) * k, x + 30, 78 + Math.abs(swing.small) * k, "pp-c") + small(x + 34, 83, `±${say(Math.abs(swing.small), "mm", 2)}`);
    const px = (w: number): number => gx + ((w - 10) / 45) * gw, w = (q: number): number => 10 + ((q - gx) / gw) * 45, py = (mm: number): number => gy - Math.min(Math.abs(mm), 40) * (gh / 10);
    let g = "";
    if (kept) { const q = tuned(kept); g += curve(gx, gx + gw, (a) => py(shaken(kept.m_2, q, w(a)).machine), "pp-kept", 372); }
    g += curve(gx, gx + gw, (a) => py(100000 / (MACHINE.k - MACHINE.m * (w(a) + 1e-7) ** 2)), "pp-thin pp-dash", 372) + curve(gx, gx + gw, (a) => py(shaken(v.m_2, k2, w(a) + 1e-7).machine), "pp-a", 744);
    s += clip("absorber", gx, gy - gh, gw, gh + 2, g) + line(gx, gy, gx + gw, gy, "pp-line") + line(gx, gy, gx, gy - gh, "pp-line") + small(gx - 5, gy + 5, "0", "end") + small(355, 40, "swing of the machine, up to 10 mm", "end");
    for (const q of [10, 20, 30, 40, 50]) s += line(px(q), gy, px(q), gy + 5, "pp-line") + small(px(q), gy + 20, `${q}`, "middle");
    return s + small(gx + gw, gy + 38, "rhythm of the force in rad/s", "end") + dot(px(v.omega), gy, 5.5, "pp-b pp-full");
  },
  says(v) {
    const s = Math.abs(shaken(v.m_2, tuned(v), v.omega).small);
    return `The machine stands still, and the small mass swings by ${say(s, "mm", 2)} each way. Its spring pushes on the machine just against the force. At another rhythm this no longer works.`;
  },
  guesses: [
    { ask: "Take a small mass twice as heavy. What does the spring have to be like, and how far does it swing?", from: { omega: 30, m_2: 10 }, to: { omega: 30, m_2: 20 }, tell: "The spring must be twice as stiff, and the mass swings only half as far. Also, the two new peaks move further away from the rhythm at which the machine rests." },
    { ask: "The force now shakes twice as fast. How stiff must the spring be?", from: { omega: 20, m_2: 10 }, to: { omega: 40, m_2: 10 }, tell: "4 times as stiff. The rhythm of a mass on a spring grows only with the square root of the stiffness." },
    { ask: "Does the small mass have to be as heavy as the machine?", from: { omega: 30, m_2: 20 }, to: { omega: 30, m_2: 5 }, tell: "No, even 5 kg keep the 100 kg at rest. But this mass must swing 4 times as far as one of 20 kg, and the peaks lie closer, so the rhythm must be kept more exactly." },
  ],
};

// ---------- strain that adds up ----------
/** True strain: the stretch of many small steps, each compared with the length at that moment. */
export const steps = ({ epsilon_n }: Values, k = 4000): number => { let s = 0; const q = (1 + epsilon_n) ** (1 / k); for (let i = 0; i < k; i++) s += (q - 1) / ((q + 1) / 2); return s; };
const TS = { x: 20, k: 78 };
const trueStrain: Live = {
  id: "stretch-again", entries: ["true-strain"], title: "Stretch it to double, then double again", w: 360, h: 220, unit: "", keeps: true,
  caption: "Top: a round bar, to scale; the dashed outline is the bar at the start. Its volume stays the same, so it gets thinner as it gets longer. It stretches evenly, without a neck. Below: both strains on scales of the same size. The green marks are the lengths ¼, ½, 1, 2 and 4 times the start.",
  controls: [{ s: "epsilon_n", name: "nominal strain", unit: "", min: -0.75, max: 3, step: 0.01, start: 1 }],
  finds: { "true-strain": (v) => steps(v) },
  draw(v, _t, kept) {
    const { x, k } = TS, L = 1 + v.epsilon_n, w = L * k, h = 38 / Math.sqrt(L), cy = 44, px = (e: number): number => 114 + e * 76;
    let s = box(x, cy - h / 2, w, h) + box(x, cy - 19, k, 38, "pp-dashed");
    if (kept) { const q = 1 + kept.epsilon_n, a = 38 / Math.sqrt(q); s += path([[x, cy - a / 2], [x + q * k, cy - a / 2], [x + q * k, cy + a / 2], [x, cy + a / 2], [x, cy - a / 2]], "pp-kept"); }
    s += small(x, 98, `length: ${say(L, "", 3)} × the start`);
    const scale = (y: number, name: string, f: (q: number) => number, val: number, cls: string): string => {
      let o = line(px(-1.42), y, px(3.05), y, "pp-line") + small(6, y - 18, name) + line(px(0), y, px(val), y, `${cls} pp-thick`) + dot(px(val), y, 5, `${cls} pp-full`);
      for (const q of [-1, 0, 1, 2, 3]) o += line(px(q), y, px(q), y + 6, "pp-line") + small(px(q), y + 21, say(q), "middle");
      for (const q of [0.25, 0.5, 1, 2, 4]) o += line(px(f(q)), y - 12, px(f(q)), y - 3, "pp-c pp-thick");
      return o + small(352, y - 18, say(val, "", 3), "end");
    };
    return s + scale(134, "nominal strain", (q) => q - 1, v.epsilon_n, "pp-b") + scale(193, "true strain", Math.log, steps(v), "pp-a");
  },
  says(v) {
    const e = v.epsilon_n;
    return Math.abs(e) < 1e-9 ? "The bar has its first length, and both strains are zero." : Math.abs(e) < 0.1 ? "For a change this small, the two strains are nearly the same." : e > 0 ? "The true strain is the smaller one: each further bit is compared with a bar that has already grown." : `Squeezed to ${pct(1 + e, 3)} of its length. The true strain is the larger one in size, because each further bit is compared with a shorter bar.`;
  },
  handle: { at: (v) => [TS.x + (1 + v.epsilon_n) * TS.k, 44], drag: (x) => ({ epsilon_n: (x - TS.x) / TS.k - 1 }) },
  guesses: [
    { ask: "The bar has been stretched to twice its length. Double it once more. How much true strain does that add?", from: { epsilon_n: 1 }, to: { epsilon_n: 3 }, tell: "As much as the first doubling, 0.69. The nominal strain jumps from 1 to 3 instead, because it still counts with the length at the start." },
    { ask: "Squeeze it to half its length instead of stretching it to double. Which strain has the same size as before?", from: { epsilon_n: 1 }, to: { epsilon_n: -0.5 }, tell: "The true strain: it goes from 0.69 to −0.69. The nominal strain goes from 1 to −0.5, although one change is the exact reverse of the other." },
    { ask: "Stretch it by only 5%. Does it matter which strain you use?", from: { epsilon_n: 1 }, to: { epsilon_n: 0.05 }, tell: "Hardly: 0.05 and 0.0488. For small changes the simple nominal strain is good enough." },
  ],
};

// ---------- the tip of a crack ----------
/** Stress in MPa at r millimetres in front of the tip, close to it. */
const close = (K: number, r: number): number => K / Math.sqrt((TAU * r) / 1000);
/** Stress intensity in MPa·√m, read from the stress in front of the tip; a in mm. */
export const tip = ({ Y, sigma, a }: Values): number => { const r = a / 1e4; return sigma * Y * Math.sqrt(a / (2 * r)) * Math.sqrt((TAU * r) / 1000); };
/** How far in mm in front of the tip the stress is above 300 MPa. */
export const reach = (v: Values): number => ((tip(v) / 300) ** 2 / TAU) * 1000;
const CR = { x: 30, y: 172, k: 11, up: 0.32 };
const crack: Live = {
  id: "crack-tip", entries: ["stress-intensity-factor"], title: "Let a crack grow", w: 360, h: 216, unit: "MPa*m^0.5", keeps: true,
  caption: "A crack (black) runs in from the left edge of a wide plate that is pulled up and down. Lengths are to scale; the plate goes on far to the right. The brown curve is the stress close in front of the tip, down to the stress far away (dashed). The drawing stops at 400 MPa; at a real tip the material yields. More than 300 MPa, an example, is shaded. For this crack at an edge Y is 1.12. Under More you can try other factors, but the crack is still drawn at the edge.",
  controls: [
    { s: "a", name: "length of the crack", unit: "mm", min: 1, max: 20, step: 0.1, start: 5 },
    { s: "sigma", name: "stress far away from the crack", unit: "MPa", min: 20, max: 120, step: 1, start: 100 },
    { s: "Y", name: "factor for the shape", unit: "", min: 1, max: 1.12, step: 0.01, start: 1.12, more: true, marks: [["Crack at the edge of a very wide plate", 1.12]] },
  ],
  finds: { "stress-intensity-factor": tip },
  draw(v, _t, kept) {
    const { x, y, k, up } = CR, K = tip(v), X = x + v.a * k, py = (q: number): number => y - q * up, f = (w: Values) => (px: number): number => py(close(tip(w), (px - x) / k - w.a)), from = (w: Values): number => x + (w.a + ((tip(w) / 400) ** 2 / TAU) * 1000) * k, R = reach(v) * k, to = (w: Values): number => Math.min(360, x + w.a * (1 + w.Y ** 2 / 2) * k); // where the curve is down to the stress far away
    let s = box(x, py(400), 330, 400 * up + 34, "pp-glass");
    s += area([[X, y], [X, py(400)], [from(v), py(400)], ...range(from(v), X + R, 20).map((q): P => [q, f(v)(q)]), [X + R, y]], "pp-area-b");
    if (kept) s += curve(from(kept), to(kept), f(kept), "pp-kept") + line(x + kept.a * k, y - 8, x + kept.a * k, y + 12, "pp-kept");
    s += line(x, py(v.sigma), 360, py(v.sigma), "pp-thin pp-dash") + curve(from(v), to(v), f(v), "pp-b") + line(X, y, 360, y, "pp-thin") + line(x, py(400), x, y + 34, "pp-line");
    s += area([[x, y - 4], [x, y + 4], [X, y]], "pp-line pp-full") + line(x, y, X, y, "pp-ground") + small(keep((x + X) / 2, 78, 240), y + 25, `crack ${say(v.a, "mm", 3)}`, "middle");
    for (const q of [100, 200, 300, 400]) s += line(x - 4, py(q), x, py(q), "pp-line") + small(x - 6, py(q) + 5, `${q}`, "end");
    for (const q of [90, 180, 270]) s += arrow(q, 36, q, 18, "pp-a", 7);
    return s + small(350, 32, "pull", "end") + small(2, 14, "MPa") + ruler(290, 210, 5 * k, "5 mm") + (X + R < 180 ? small(X + R + 26, py(300) + 5, `above 300 MPa: ${say(reach(v), "mm", 2)}`) : small(X - 10, py(350) + 5, "above 300 MPa:", "end") + small(X - 10, py(350) + 22, say(reach(v), "mm", 2), "end"));
  },
  says: (v) => `By this formula the stress is above 300 MPa over ${say(reach(v), "mm", 2)} in front of the tip. That length grows with the square of the stress intensity factor.`,
  guesses: [
    { ask: "Let the crack grow to 4 times its length. How much more severe is its tip?", from: { a: 5, sigma: 100, Y: 1.12 }, to: { a: 20, sigma: 100, Y: 1.12 }, tell: "The stress intensity factor doubles, because it grows with the square root of the length. Every stress close to the tip is twice as high." },
    { ask: "Now double the pull instead. Is that the same?", from: { a: 5, sigma: 50, Y: 1.12 }, to: { a: 5, sigma: 100, Y: 1.12 }, tell: "Yes, it also doubles the stress intensity factor. So a plate with a crack 4 times as long can bear only half the stress for the same danger at the tip." },
  ],
};

// ---------- a diode ----------
const DI = { e: 1.602176634e-19, kB: 1.380649e-23 };
/** How many times as many carriers get over the hill as without a voltage (voltage in mV). */
export const over = ({ V_b, T }: Values): number => Math.exp((DI.e * V_b * 1e-3) / (DI.kB * T));
export const net = (v: Values): number => v.I_0 * over(v) - v.I_0;
const HL = { x: 14, base: 142, k: 0.26, hill: 300 };
const diode: Live = {
  id: "one-way-hill", entries: ["diode-current"], title: "Lower the hill, or raise it", w: 360, h: 226, unit: "uA", keeps: true,
  caption: "Top: the energy of the charges across a diode. To cross, they must climb the hill (navy arrow), here 300 meV high without a voltage, as an example. A forward voltage lowers it. A few always slide down the other way (brown arrow). The dots show where charges are, not how many. Below: both currents on one scale, whose end changes when they need more room. The net current is the difference between the bars. In a real diode I₀ grows quickly with warmth; here you set the two apart. The reverse voltage stays below breakdown.",
  controls: [
    { s: "V_b", name: "voltage (negative: turned round)", unit: "mV", min: -100, max: 100, step: 1, start: 60 },
    { s: "T", name: "temperature", unit: "K", min: 250, max: 350, step: 1, start: 300 },
    { s: "I_0", name: "current that always slides back", unit: "uA", min: 1, max: 5, step: 0.1, start: 2 },
  ],
  finds: { "diode-current": net },
  draw(v, _t, kept) {
    const { x, base, k, hill } = HL, top = (w: Values): number => base - (hill - w.V_b) * k, step = (q: number): number => 1 / (1 + Math.exp(-(q - 180) / 9)), up = (w: Values) => (q: number): number => base + (top(w) - base) * step(q);
    let s = area([...range(x, 346, 100).map((q): P => [q, up(v)(q)]), [346, 150], [x, 150]], "pp-area") + curve(x, 346, up(v), "pp-line");
    if (kept) s += curve(x, 346, up(kept), "pp-kept");
    s += line(150, base, 262, base, "pp-thin pp-dots") + line(256, base, 256, top(v), "pp-c") + small(262, base - 20, `${say(hill - v.V_b, "", 4)} meV`);
    const rate = over(v);
    for (const [i, q] of [[0, 60], [1, 82], [2, 104], [3, 71], [4, 93]]) s += dot(q, base - 9 - (i > 2 ? 13 : 0), 4, "pp-a pp-full");
    s += path(range(0, 1, 30).map((u): P => [124 + u * 106, base - 14 - (base - top(v)) * step(124 + u * 106) - 10 * Math.sin(Math.PI * u)]), "pp-a pp-dash") + arrow(228, top(v) - 14, 238, top(v) - 14, "pp-a", 9) + dot(300, top(v) - 8, 4, "pp-b pp-full") + arrow(290, top(v) - 8, 266, top(v) - 8, "pp-b", 8);
    // the scale must hold e^4.6 times 5 µA; it changes with the values and says so
    const most = Math.max(v.I_0 * rate, kept ? kept.I_0 * over(kept) : 0, v.I_0), full = [5, 10, 20, 50, 100, 200, 600].find((q) => q >= most)!, px = (q: number): number => 62 + (q / full) * 232;
    s += small(6, 176, "climbs") + box(62, 164, px(v.I_0 * rate) - 62, 14, "pp-a pp-full") + small(6, 197, "slides") + box(62, 185, px(v.I_0) - 62, 14, "pp-b pp-full");
    if (kept) s += line(px(kept.I_0 * over(kept)), 160, px(kept.I_0 * over(kept)), 182, "pp-kept");
    s += line(62, 206, 294, 206, "pp-line") + line(62, 202, 62, 210, "pp-line") + line(294, 202, 294, 210, "pp-line") + small(62, 223, "0", "middle") + small(294, 223, say(full, "uA"), "middle");
    return s;
  },
  says(v) {
    const m = 1e3 * (DI.kB * v.T) / DI.e, r = over(v);
    return Math.abs(v.V_b) < 1e-9 ? "Without a voltage, as much climbs as slides back, and the net current is zero." : Math.abs(r - 1) < 0.006 ? "This voltage is so small that the two currents are almost equal." : v.V_b > 0 ? `The lower hill lets ${say(r, "", 3)} times as much climb as without a voltage. Each further ${say(m * Math.LN2, "mV")} doubles it at this temperature.` : `The hill is higher, so only ${pct(r)} as much climbs as without a voltage. The net current runs backwards and can never be larger than ${say(v.I_0, "uA")}.`;
  },
  guesses: [
    { ask: "Double the voltage. Does the current double?", from: { V_b: 40, T: 300, I_0: 2 }, to: { V_b: 80, T: 300, I_0: 2 }, tell: "No, it grows to nearly 6 times as much. Each step in voltage multiplies the current that climbs. A diode does not follow Ohm's law." },
    { ask: "Turn the battery round. How much current flows backwards?", from: { V_b: 60, T: 300, I_0: 2 }, to: { V_b: -60, T: 300, I_0: 2 }, tell: "Only 1.8 µA, compared with 18.4 µA forwards. The hill is now higher, and only a tenth as much climbs as without a voltage. What is left is nearly all of the small current that slides back." },
    { ask: "Push harder in the wrong direction. Does more flow?", from: { V_b: -60, T: 300, I_0: 2 }, to: { V_b: -100, T: 300, I_0: 2 }, tell: "Hardly: 1.96 µA instead of 1.8 µA, and never more than 2 µA. A higher hill does not make more charges slide down it." },
  ],
};

// ---------- a thermometer ----------
const BORE = 0.8; // mm²
/** The volume that has to go up the tube, in mm³: volume in mL at the start, change in temperature in kelvin. */
export const spill = ({ beta, V, Delta_T }: Values): number => V * 1000 * beta * Delta_T;
export const rise = (v: Values): number => spill(v) / BORE; // mm
const TH = { x: 96, zero: 168, bulb: 200, k: 2.4 };
const thermometer: Live = {
  id: "thermometer", entries: ["volume-thermal-expansion"], title: "Build a thermometer", w: 360, h: 238, unit: "mm^3", keeps: true,
  caption: "A glass bulb full of liquid with a thin tube on top, all to scale. At the start the liquid ends at the dashed line. The extra liquid can only climb the tube, whose inside has a cross-section of 0.8 mm². On the right is that extra volume as a ball, to the same scale. The glass grows too, and that is left out. With petrol this hardly matters; with mercury a real thermometer rises about 15% less.",
  controls: [
    { s: "Delta_T", name: "change in temperature", unit: "K", min: -10, max: 50, step: 1, start: 20 },
    { s: "V", name: "volume of the liquid", unit: "mL", min: 0.4, max: 1, step: 0.02, start: 1 },
    { s: "beta", name: "coefficient of volume expansion", unit: "1/K", min: 0.0001, max: 0.001, step: 0.00001, start: 0.00095, marks: [["Petrol", 0.00095], ["Mercury", 0.00018]] },
  ],
  finds: { "volume-thermal-expansion": spill },
  draw(v, _t, kept) {
    const { x, zero, bulb, k } = TH, ball = (mm3: number): number => Math.cbrt((3 * Math.abs(mm3)) / (4 * Math.PI)) * k, r = ball(v.V * 1000), y = zero - rise(v) * k, wide = Math.sqrt((4 * BORE) / Math.PI) * k;
    let s = line(x - wide / 2 - 2, 10, x - wide / 2 - 2, bulb, "pp-line") + line(x + wide / 2 + 2, 10, x + wide / 2 + 2, bulb, "pp-line") + dot(x, bulb + r - 2, r + 2, "pp-line") + dot(x, bulb + r - 2, r, "pp-b pp-full") + `<rect x="${x - wide / 2}" y="${y.toFixed(1)}" width="${wide.toFixed(2)}" height="${(bulb - y + 4).toFixed(1)}" class="pp-b pp-full" stroke-width="0" style="stroke:none"/>`;
    for (let mm = -10; mm <= 60; mm += 10) s += line(x + 10, zero - mm * k, x + 16, zero - mm * k, "pp-line") + small(x + 22, zero - mm * k + 5, `${say(mm)}${mm === 60 ? " mm" : ""}`);
    s += line(x - 34, zero, x + 8, zero, "pp-c pp-dash") + small(x - 38, zero + 5, "start", "end");
    if (kept) s += line(x - 26, zero - rise(kept) * k, x - 6, zero - rise(kept) * k, "pp-kept");
    s += arrow(x - 24, y, x - 7, y, "pp-b", 8) + small(x - 28, Math.abs(y - zero) < 15 ? y + (y > zero ? 22 : -8) : y + 5, "now", "end");
    const dV = spill(v), q = ball(dV);
    return s + dot(268, 100, q, "pp-b pp-full") + small(268, 60, "extra volume", "middle") + small(268, 140, dV < 0 ? `${say(-dV, "mm^3")} less` : say(dV, "mm^3"), "middle") + small(268, 168, `${say(v.beta * v.Delta_T * 100, "", 2)}% of the liquid`, "middle") + ruler(238, 226, 10 * k, "10 mm");
  },
  says(v) {
    const q = rise(v);
    return v.Delta_T === 0 ? "Nothing has changed yet: the liquid ends at the dashed line." : `The liquid ${q > 0 ? "rises" : "falls"} by ${say(Math.abs(q), "mm")}, which is ${say(Math.abs(q / v.Delta_T), "mm", 2)} for each degree.`;
  },
  guesses: [
    { ask: "Fill the thermometer with mercury instead of petrol. How far does it rise now?", from: { Delta_T: 40, V: 1, beta: 0.00095 }, to: { Delta_T: 40, V: 1, beta: 0.00018 }, tell: "Only about a fifth as far: 9 mm instead of 47.5 mm. To show each degree as clearly, it needs a thinner tube or a larger bulb." },
    { ask: "Take a bulb with half the liquid. Is the thermometer just as sensitive?", from: { Delta_T: 40, V: 1, beta: 0.00095 }, to: { Delta_T: 40, V: 0.5, beta: 0.00095 }, tell: "No, the liquid rises only half as far. Every bit of the liquid grows by the same share, so more liquid sends more up the tube." },
  ],
};

// ---------- a charge hidden in a plasma ----------
export const KS = { eps0: 8.8541878188e-12, mu0: 1.25663706127e-6, kB: DI.kB, e: DI.e };
/** Debye length in mm. */
export const cloud = ({ T_e, n_e }: Values): number => 1000 * Math.sqrt((KS.eps0 * KS.kB * T_e) / (n_e * KS.e ** 2));
/** The share of the extra electrons within u Debye lengths, and the distance that holds a share. */
export const inside = (u: number): number => 1 - (1 + u) * Math.exp(-u);
export const holds = (p: number): number => { let a = 0, b = 40; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (inside(c) < p) a = c; else b = c; } return (a + b) / 2; };
const EXTRA = range(0, 119, 119).map((i): P => [holds((i + 0.5) / 120), i * 2.39996]);
const PL = { x: 104, y: 108, k: 13 };
const debye: Live = {
  id: "hidden-charge", entries: ["debye-length"], title: "Hide a charge in a plasma", w: 360, h: 216, unit: "mm", keeps: true,
  caption: "Left: a positive charge in a plasma. The dots are the extra electrons that it gathers, each at its right distance, to scale. Their number is only an example, and those in front of or behind the charge are turned into the plane of the drawing. Together they cancel the charge; some may lie beyond the frame. The dashed circle is one Debye length away. Right: how much is left of the potential that the charge would have in empty space. The ions stay where they are, and the charge disturbs the plasma only a little.",
  controls: [
    { s: "T_e", name: "temperature of the electrons", unit: "K", min: 1e6, max: 1e7, step: 1e5, start: 5e6 },
    { s: "n_e", name: "electrons in each cubic metre", unit: "1/m^3", min: 1e15, max: 1e16, step: 1e14, start: 5e15 },
  ],
  finds: { "debye-length": cloud },
  draw(v, _t, kept) {
    const { x, y, k } = PL, D = cloud(v), gx = 236, gw = 112, gy = 160, gh = 116, px = (mm: number): number => gx + (mm / 10) * gw, left = (q: number) => (p: number): number => gy - gh * Math.exp(-((p - gx) / gw) * (10 / q));
    let c = EXTRA.map(([u, a]) => dot(x + u * D * k * Math.cos(a), y - u * D * k * Math.sin(a), 2.4, "pp-a pp-full")).join("");
    if (kept) c += dot(x, y, cloud(kept) * k, "pp-kept");
    let s = clip("plasma", 0, 0, 208, 216, c + dot(x, y, D * k, "pp-c pp-dash")) + dot(x, y, 8, "pp-b pp-full") + text(x, y + 5, `<tspan fill="#fff">+</tspan>`) + line(208, 0, 208, 216, "pp-thin");
    s += line(gx, gy, gx + gw, gy, "pp-line") + line(gx, gy, gx, gy - gh, "pp-line") + small(gx + 4, 26, "potential left") + small(gx - 4, gy - gh + 5, "1", "end") + small(gx - 4, gy + 5, "0", "end");
    if (kept) s += curve(gx, gx + gw, left(cloud(kept)), "pp-kept");
    s += curve(gx, gx + gw, left(D), "pp-a") + line(px(D), gy, px(D), left(D)(px(D)), "pp-c pp-dash") + small(px(D) + 6, left(D)(px(D)) - 3, "37%");
    for (const q of [0, 5, 10]) s += line(px(q), gy, px(q), gy + 5, "pp-line") + small(q === 10 ? 354 : px(q), gy + 20, q === 10 ? "10 mm" : `${q}`, q === 10 ? "end" : "middle");
    return s + small(gx + gw / 2 - 2, gy + 40, "distance", "middle") + ruler(8, 209, 2 * k, "2 mm");
  },
  says: (v) => `Half of the extra electrons are closer than ${say(cloud(v) * holds(0.5), "mm")}. At three Debye lengths, ${say(3 * cloud(v), "mm")}, only 5% of the potential is left.`,
  guesses: [
    { ask: "Heat the electrons to 4 times the temperature. Do they hide the charge better?", from: { T_e: 2e6, n_e: 5e15 }, to: { T_e: 8e6, n_e: 5e15 }, tell: "Worse: the Debye length doubles. Fast electrons are harder to hold, so the cloud is wider." },
    { ask: "Take 4 times as many electrons in each cubic metre. What happens to the cloud?", from: { T_e: 5e6, n_e: 2e15 }, to: { T_e: 5e6, n_e: 8e15 }, tell: "It shrinks to half the size. With more electrons at hand, the charge is cancelled over a shorter distance." },
    { ask: "Double both the temperature and the density. Which one wins?", from: { T_e: 4e6, n_e: 4e15 }, to: { T_e: 8e6, n_e: 8e15 }, tell: "Neither: the Debye length stays the same. Only the ratio of the two counts." },
  ],
};

// ---------- a coaxial cable ----------
/** Impedance in ohms, from the inductance and the capacitance of each metre. */
export const coaxial = ({ epsilon_r, b, a }: Values): number => { const w = Math.log(b / a); return Math.sqrt(((KS.mu0 / TAU) * w) / ((TAU * epsilon_r * KS.eps0) / w)); };
const COAX = { x: 108, y: 110, k: 19 };
const coax: Live = {
  id: "coax", entries: ["characteristic-impedance-coaxial"], title: "Build a coaxial cable", w: 360, h: 222, unit: "ohm", keeps: true,
  caption: "A coaxial cable cut across, to scale: the inner wire (brown), the insulation, and the outer conductor (thick ring). The insulation is shaded darker for a higher permittivity. The thin arrows are the electric field of a signal. Right: the impedance, and the current that travels with a pulse of 10 volts on the cable. The losses are low, and nothing comes back from the far end.",
  controls: [
    { s: "a", name: "radius of the inner wire", unit: "mm", min: 0.2, max: 0.8, step: 0.004, start: 0.292 },
    { s: "b", name: "inner radius of the outer conductor", unit: "mm", min: 1.5, max: 5, step: 0.005, start: 1.855 },
    { s: "epsilon_r", name: "relative permittivity of the insulation", unit: "", min: 1, max: 4, step: 0.05, start: 2.25, marks: [["Vacuum", 1], ["Teflon", 2.1], ["Polyethylene in RG-59", 2.25]] },
  ],
  finds: { "characteristic-impedance-coaxial": coaxial },
  draw(v, _t, kept) {
    const { x, y, k } = COAX, a = v.a * k, b = v.b * k, Z = coaxial(v), dense = ((v.epsilon_r - 1) / 3) * 0.4;
    let s = `<circle cx="${x}" cy="${y}" r="${b.toFixed(1)}" class="pp-dense" fill-opacity="${dense.toFixed(3)}"/>` + dot(x, y, b + 2, "pp-ground") + dot(x, y, b + 5, "pp-ground");
    for (let i = 0; i < 12; i++) { const q = (TAU * i) / 12 + 0.13, [c, d] = [Math.cos(q), Math.sin(q)]; s += arrow(x + a * c, y - a * d, x + b * c, y - b * d, "pp-thin", 7); }
    s += dot(x, y, a, "pp-b pp-full");
    if (kept) s += dot(x, y, kept.b * k, "pp-kept") + dot(x, y, kept.a * k, "pp-kept");
    const bar = (Y: number, name: string, w: number, was: number | undefined, top: string, cls: string): string => small(226, Y, name) + box(226, Y + 8, w, 14, cls) + line(226, Y + 28, 352, Y + 28, "pp-line") + line(226, Y + 24, 226, Y + 32, "pp-line") + line(352, Y + 24, 352, Y + 32, "pp-line") + small(226, Y + 46, "0", "middle") + small(354, Y + 46, top, "end") + (was === undefined ? "" : line(226 + was, Y + 4, 226 + was, Y + 26, "pp-kept"));
    const zw = (w: Values): number => (coaxial(w) / 200) * 126, iw = (w: Values): number => (10 / coaxial(w) / 0.8) * 126;
    return s + bar(34, `impedance ${say(Z, "ohm")}`, zw(v), kept && zw(kept), say(200, "ohm"), "pp-a pp-full") + bar(118, `current ${say(1e4 / Z, "mA")}`, iw(v), kept && iw(kept), "800 mA", "pp-b pp-full") + ruler(304, 214, 2 * k, "2 mm") ;
  },
  says: (v) => `The outer conductor is ${say(v.b / v.a, "", 3)} times as wide as the inner wire. Only this ratio and the insulation count. ${v.epsilon_r === 1 ? "In a vacuum the pulse runs at the speed of light." : v.epsilon_r < 1.02 ? "In this insulation the pulse runs at almost the speed of light." : `In this insulation the pulse runs at ${pct(1 / Math.sqrt(v.epsilon_r))} of the speed of light.`}`,
  guesses: [
    { ask: "Make the whole cable twice as thick, wire and outer conductor alike. What does the impedance do?", from: { a: 0.3, b: 1.9, epsilon_r: 2.25 }, to: { a: 0.6, b: 3.8, epsilon_r: 2.25 }, tell: "Nothing at all. Only the ratio of the two radii is in the formula, so a thin cable and a thick one can have the same impedance." },
    { ask: "Double only the thickness of the inner wire. Does the impedance rise or fall?", from: { a: 0.3, b: 1.9, epsilon_r: 2.25 }, to: { a: 0.6, b: 1.9, epsilon_r: 2.25 }, tell: "It falls, from 74 to 46 ohms. The conductors are closer together, so the same voltage drives a larger current." },
    { ask: "Take the plastic out and leave a vacuum. How much changes?", from: { a: 0.3, b: 1.9, epsilon_r: 2.25 }, to: { a: 0.3, b: 1.9, epsilon_r: 1 }, tell: "The impedance rises to 1.5 times as much. The plastic lets the cable hold 2.25 times the charge for each volt, and the impedance falls with the square root of that." },
  ],
};

// ---------- patterns in a metal pipe ----------
/** The lowest frequency in GHz of a pattern: that of a free wave whose half waves just fit across the width and the height together. */
export const cutoff = ({ v_pu, m, a, n: k, b }: Values): number => { const across = m / a, up = k / b, halfWave = 1 / Math.hypot(across, up); return (v_pu * 299792458) / (2 * halfWave * 1e-3) / 1e9; };
/** How many pairs of m and n have a lower cutoff in the same pipe. */
export const below = (v: Values): number => { let c = 0; for (let m = 0; m < 12; m++) for (let k = 0; k < 12; k++) if (m + k && cutoff({ ...v, m, n: k }) < cutoff(v) * (1 - 1e-9)) c++; return c; };
const WG = { x: 24, y: 128, k: 5.4 };
const pipe: Live = {
  id: "pipe-patterns", entries: ["cutoff-frequency-rectangular"], title: "Fit a wave into a metal pipe", w: 360, h: 226, unit: "GHz", keeps: true,
  caption: "Top left: the pipe cut across, to scale and filled with air. The arrows are the upward and downward part of the electric field at one moment. The green curves show the half waves of the pattern across the width and up the height. The brown line under the pipe is half a wave in free space at the cutoff frequency. Bottom: the cutoff frequencies of all patterns with m up to 4 and n up to 2, yours in brown. Below its cutoff, a pattern cannot travel along the pipe. The walls conduct perfectly.",
  controls: [
    { s: "m", name: "half waves across the width", unit: "", min: 1, max: 4, step: 1, start: 1, whole: true },
    { s: "n", name: "half waves up the height", unit: "", min: 0, max: 2, step: 1, start: 0, whole: true },
    { s: "a", name: "inside width", unit: "mm", min: 15, max: 30, step: 0.02, start: 22.86 },
    { s: "b", name: "inside height", unit: "mm", min: 8, max: 14, step: 0.02, start: 10.16 },
    { s: "v_pu", name: "speed of the wave without walls", unit: "c", min: 1, max: 1, step: 1, start: 1 },
  ],
  finds: { "cutoff-frequency-rectangular": cutoff },
  draw(v, _t, kept) {
    const { x, y, k } = WG, W = v.a * k, H = v.b * k, e = (p: number, q: number): number => Math.sin(v.m * Math.PI * p) * Math.cos(v.n * Math.PI * q), px = (f: number): number => 14 + (f / 60) * 320;
    let s = box(x, y - H, W, H, "pp-frame");
    if (kept) s += path([[x, y], [x, y - kept.b * k], [x + kept.a * k, y - kept.b * k], [x + kept.a * k, y], [x, y]], "pp-kept");
    const rows = v.n ? 4 : 2;
    for (let i = 1; i < 20; i++) for (let j = 0; j < rows; j++) { const p = i / 20, q = (j + 0.5) / rows, l = e(p, q) * (H / rows) * 0.42, cx = x + p * W, cy = y - q * H; if (Math.abs(l) > 2) s += arrow(cx, cy + l, cx, cy - l, l > 0 ? "pp-a" : "pp-b", Math.min(6, Math.abs(l))); }
    s += curve(x, x + W, (p) => y - H - 18 - 9 * Math.sin((v.m * Math.PI * (p - x)) / W), "pp-c") + line(x, y - H - 18, x + W, y - H - 18, "pp-thin") + path(range(0, 1, 60).map((q): P => [x + W + 20 + 9 * Math.cos(v.n * Math.PI * q), y - q * H]), "pp-c") + line(x + W + 20, y, x + W + 20, y - H, "pp-thin");
    s += small(222, 40, `half a free wave`) + small(222, 58, `at ${say(cutoff(v), "GHz")}:`) + line(x, 142, x + (149.896229 / cutoff(v)) * k, 142, "pp-b pp-thick") + small(222, 76, say(149.896229 / cutoff(v), "mm"));
    const base = 188;
    s += line(px(0), base, px(60), base, "pp-line");
    for (let m = 0; m <= 4; m++) for (let j = 0; j <= 2; j++) { const f = cutoff({ ...v, m, n: j }); if (m + j && f <= 60) s += line(px(f), base - 14, px(f), base, "pp-a"); }
    if (kept) s += line(px(cutoff(kept)), base - 26, px(cutoff(kept)), base + 5, "pp-kept");
    s += line(px(cutoff(v)), base - 24, px(cutoff(v)), base, "pp-b pp-thick") + dot(px(cutoff(v)), base - 26, 4.5, "pp-b pp-full");
    for (const f of [0, 20, 40, 60]) s += line(px(f), base, px(f), base + 5, "pp-line") + small(f === 60 ? 354 : px(f), base + 21, f === 60 ? "60 GHz" : `${f}`, f === 60 ? "end" : "middle");
    return s;
  },
  says(v) {
    const c = below(v);
    return (c === 0 ? "No other pattern has a lower cutoff, so just above it this is the only one that travels." : `${c === 1 ? "One pair" : `${c} pairs`} of m and n ${c === 1 ? "has" : "have"} a lower cutoff in this pipe and can travel at that frequency too.`) + (v.n === 0 ? ` At the cutoff, ${v.m === 1 ? "half a free wave is just as long as the pipe is wide" : `${v.m} halves of a free wave are just as long as the pipe is wide`}.` : "");
  },
  guesses: [
    { ask: "Make the pipe less high and keep this pattern. Does its cutoff rise?", from: { m: 1, n: 0, a: 22.86, b: 14, v_pu: 1 }, to: { m: 1, n: 0, a: 22.86, b: 8, v_pu: 1 }, tell: "No, it stays at 6.56 GHz. This pattern is the same all the way up, so the height does not matter to it." },
    { ask: "Halve the width instead. What happens to the cutoff?", from: { m: 1, n: 0, a: 30, b: 10, v_pu: 1 }, to: { m: 1, n: 0, a: 15, b: 10, v_pu: 1 }, tell: "It doubles, from 5 to 10 GHz. The half wave has to fit across the width, so a narrow pipe carries only shorter waves." },
    { ask: "Add one half wave up the height. Is this a small step?", from: { m: 1, n: 0, a: 22.86, b: 10.16, v_pu: 1 }, to: { m: 1, n: 1, a: 22.86, b: 10.16, v_pu: 1 }, tell: "No: the cutoff jumps from 6.56 to 16.1 GHz. The height is the short side here, so a half wave that fits in it is short." },
  ],
};

// ---------- charge drawn to a metal plate ----------
/** Charge on each area in nC/m²: the field of the charge (nC) and of its mirror image at the metal; lengths in cm. */
export const gathered = ({ q, h, x, y }: Values): number => { const r = Math.hypot(x, y, h) / 100, one = (q * 1e-9) / (4 * Math.PI * KS.eps0 * r * r), across = (h / 100) / r; return -2 * one * across * KS.eps0 * 1e9; };
export const nearer = ({ h, x, y }: Values): number => 1 - h / Math.hypot(x, y, h); // share of the charge closer to the middle than this
const IM = { x: 180, y: 138, k: 19, s: 0.1 };
const plate: Live = {
  id: "plate-charge", entries: ["image-charge-surface-density"], title: "Bring a charge to a metal plate", w: 360, h: 236, unit: "nC/m^2", keeps: true,
  caption: "A charge above a large flat metal plate that is joined to the earth, seen from the side and to scale. The navy lines are the field, which ends on the plate. Below the plate, the brown area shows how much charge has gathered at each place, always on one scale. The green mark is the place that you choose. If you move it towards you, the brown area is for the line through that place.",
  controls: [
    { s: "h", name: "height of the charge", unit: "cm", min: 2, max: 6, step: 0.1, start: 4 },
    { s: "x", name: "place along the plate", unit: "cm", min: -9, max: 9, step: 0.1, start: 0 },
    { s: "q", name: "charge above the plate", unit: "nC", min: -2, max: 2, step: 0.1, start: 2, gap: 0.5 },
    { s: "y", name: "place towards you", unit: "cm", min: 0, max: 6, step: 0.1, start: 0, more: true },
  ],
  finds: { "image-charge-surface-density": gathered },
  draw(v, _t, kept) {
    const { x, y, k, s: u } = IM, up = v.h * k, at = (w: Values) => (px: number): number => y + 8 + Math.abs(gathered({ ...w, x: (px - x) / k })) * u, field = (px: number, h: number): P => { const r1 = Math.hypot(px, h - up) ** 3, r2 = Math.hypot(px, h + up) ** 3, a = px / r1 - px / r2, b = (h - up) / r1 - (h + up) / r2, l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
    let g = "";
    for (let i = 0; i < 16; i++) {
      let [px, h] = [6 * Math.sin((TAU * (i + 0.5)) / 16), up + 6 * Math.cos((TAU * (i + 0.5)) / 16)]; const pts: P[] = [[x + px, y - h]];
      for (let j = 0; j < 150 && h > 0 && Math.abs(px) < 200 && h < 160; j++) { const [a, b] = field(px, h), [c, d] = field(px + 2 * a, h + 2 * b); px += 4 * c; h += 4 * d; pts.push([x + px, y - Math.max(h, 0)]); }
      g += path(pts, "pp-front"); const m = Math.min(9, pts.length - 2), [p, q] = v.q > 0 ? [pts[m], pts[m + 1]] : [pts[m + 1], pts[m]]; g += arrow(...p, ...q, "pp-a", 7);
    }
    let s = clip("plate", 0, 0, 360, y, g) + box(0, y, 360, 8, "pp-block") + area([[4, y + 8], ...range(4, 356, 120).map((p): P => [p, at(v)(p)]), [356, y + 8]], "pp-area-b") + curve(4, 356, at(v), "pp-b");
    if (kept) s += curve(4, 356, at(kept), "pp-kept") + dot(x, y - kept.h * k, 9, "pp-kept");
    const px = x + v.x * k, S = gathered(v);
    s += dot(x, y - up, 10, v.q > 0 ? "pp-b pp-full" : "pp-a pp-full") + text(x, y - up + 5, `<tspan fill="#fff">${v.q > 0 ? "+" : "−"}</tspan>`) + line(px, y - 7, px, at(v)(px), "pp-c pp-thick");
    s += small(px > 180 ? 8 : 352, 224, `here: ${say(S, "nC/m^2")}`, px > 180 ? "start" : "end") + ruler(px > 180 ? 306 : 12, 230, 2 * k, "2 cm");
    return s;
  },
  says(v) {
    const p = nearer(v);
    return `The plate has gathered ${v.q > 0 ? "negative" : "positive"} charge. ` + (p < 0.002 ? "Right below the charge it is densest." : `${pct(p)} of it lies closer to the middle than this place.`);
  },
  guesses: [
    { ask: "Bring the charge down to half the height. How much denser is the charge right below it?", from: { h: 4, x: 0, q: 2, y: 0 }, to: { h: 2, x: 0, q: 2, y: 0 }, tell: "4 times as dense. All lengths in the pattern are halved, so the same charge sits on a quarter of the area." },
    { ask: "Watch a place 8 cm to the side. Does it, too, get more charge as the charge comes down?", from: { h: 4, x: 8, q: 2, y: 0 }, to: { h: 2, x: 8, q: 2, y: 0 }, tell: "No, less: only 64% of what it had. The total on a large plate stays the same, so what gathers in the middle is missing further out." },
    { ask: "Change the sign of the charge. What does the plate do?", from: { h: 3, x: 0, q: 2, y: 0 }, to: { h: 3, x: 0, q: -2, y: 0 }, tell: "It gathers as much charge as before, of the other sign. So metal is attracted to a charge of either kind." },
  ],
};

// ---------- air brought to rest ----------
const GAS = 287; // J/(kg·K), only on the way: it drops out
/** Temperature in kelvin once the motion has turned into heat: ½u² for each kilogram, divided by the specific heat. */
export const stopped = ({ T, M, gamma: g }: Values): number => T + (0.5 * M * M * g * GAS * T) / ((g * GAS) / (g - 1));
const ST = { y: 188, k: 0.15 };
const nose: Live = {
  id: "stopped-air", entries: ["stagnation-temperature"], title: "Stop fast air", w: 360, h: 222, unit: "K", keeps: true,
  caption: "Air streams from the left against a blunt nose. On the middle line it is brought to rest at the tip (green ring). The arrows show the speed in front, as a multiple of the speed of sound. The thin lines show how slow air divides. Above Mach 1 the air runs straight on to a shock in front of the nose, which is not drawn. The shock does not change this result. The two thermometers start at absolute zero. No heat is lost, and the gas is ideal.",
  controls: [
    { s: "M", name: "Mach number of the air", unit: "", min: 0, max: 3, step: 0.05, start: 2, marks: [["Lockheed SR-71 Blackbird in 1976", 2.85]] },
    { s: "T", name: "temperature of the moving air", unit: "K", min: 200, max: 320, step: 1, start: 220, marks: [["0 °C", 273]] },
    { s: "gamma", name: "ratio of the specific heats", unit: "", min: 1.2, max: 1.5, step: 0.01, start: 1.4, more: true, marks: [["Air", 1.4]] },
  ],
  finds: { "stagnation-temperature": stopped },
  draw(v, _t, kept) {
    const { y: base, k } = ST, cy = 104, tx = 150, Tt = stopped(v);
    let s = area([...range(-Math.PI / 2, Math.PI / 2, 24).map((a): P => [tx + 50 - 50 * Math.cos(a), cy + 50 * Math.sin(a)]), [202, cy + 50], [202, cy - 50]], "pp-block") + path([[202, cy - 50], ...range(-Math.PI / 2, Math.PI / 2, 24).map((a): P => [tx + 50 - 50 * Math.cos(a), cy + 50 * Math.sin(a)]), [202, cy + 50]], "pp-line");
    // streamlines of a slow flow round a cylinder, to show how the air divides
    for (const p of [-54, -30, -10, 10, 30, 54]) s += path(range(0, 193, 60).map((x): P => { const X = x - (tx + 50); let q = Math.abs(p); for (let i = 0; i < 40; i++) q = 0.5 * q + 0.5 * (Math.abs(p) + (2500 * q) / (X * X + q * q)); return [x, cy + Math.sign(p) * q]; }), "pp-front");
    s += line(0, cy, tx, cy, "pp-front") + dot(tx, cy, 6, "pp-c");
    for (const q of [-54, 0, 54]) s += v.M > 0.06 ? arrow(6, cy + q, 6 + v.M * 34, cy + q, "pp-a pp-thick", Math.min(9, v.M * 20)) : "";
    if (kept) s += line(6 + kept.M * 34, cy - 14, 6 + kept.M * 34, cy + 14, "pp-kept");
    s += small(6, 20, v.M ? `Mach ${say(v.M, "", 3)}` : "still air");
    const col = (x: number, T: number, was: number | undefined, name: string, cls: string): string => box(x, base - 1050 * k, 18, 1050 * k, "pp-frame") + box(x, base - T * k, 18, T * k, cls) + small(x + 9, base + 17, name, "middle") + small(x + 9, base + 32, say(T, "K"), "middle") + (was === undefined ? "" : line(x - 5, base - was * k, x + 23, base - was * k, "pp-kept"));
    s += col(252, v.T, kept && kept.T, "moving", "pp-a pp-full") + col(322, Tt, kept && stopped(kept), "stopped", "pp-b pp-full");
    for (const q of [0, 500, 1000]) s += line(280, base - q * k, 286, base - q * k, "pp-line") + small(296, base - q * k + (q === 0 ? 0 : 5), `${q}`, "middle").replace('x="296"', 'x="302"');
    return s;
  },
  says: (v) => v.M === 0 ? "The air is at rest already, so there is nothing to stop and nothing warms." : stopped(v) - v.T < 0.1 ? "The air is so slow that stopping it warms it by less than a tenth of a degree." : `Stopping the air warms it by ${say(stopped(v) - v.T, "K")}, from ${say(v.T - 273.15, "degC")} to ${say(stopped(v) - 273.15, "degC")}.`,
  guesses: [
    { ask: "Double the speed from Mach 1 to Mach 2. Does the air warm twice as much?", from: { M: 1, T: 220, gamma: 1.4 }, to: { M: 2, T: 220, gamma: 1.4 }, tell: "4 times as much: by 176 K instead of 44 K. The energy of motion grows with the square of the speed." },
    { ask: "Slow down to Mach 0.3. How much warming is left?", from: { M: 2, T: 220, gamma: 1.4 }, to: { M: 0.3, T: 220, gamma: 1.4 }, tell: "Only 4 K, less than 2% of the temperature. At low speeds it hardly counts." },
    { ask: "Fly just as many times faster than sound in warmer air. Does stopping it add the same number of degrees?", from: { M: 2, T: 200, gamma: 1.4 }, to: { M: 2, T: 300, gamma: 1.4 }, tell: "No, more: 240 K instead of 160 K. In warmer air sound is faster, so the same Mach number means a higher speed." },
  ],
};

export const FURTHER: Live[] = [surface, manySlits, twoLenses, coating, kepler, hill, modulus, duration, vortex, group, oblique, hump, layered, channel, seep, absorber, trueStrain, crack, diode, thermometer, debye, coax, pipe, plate, nose];
