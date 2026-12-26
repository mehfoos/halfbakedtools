// Adjustable drawings of beams, shafts, vessels, columns, materials, vibrations and crystals.
import { DEG, arc, area, arrow, box, dot, line, path, range, sym, text, vector } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** A length to compare with, its value above it. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + text(x + w / 2, y - 7, label, "middle", "pp-small pp-on");
/** A curved arrow round a point, from the angle a on by d (radians, anticlockwise). */
const swirl = (x: number, y: number, r: number, a: number, d: number, cls: string, head = 9): string => {
  if (Math.abs(d) * r < 4) return "";
  const s = Math.sign(d), h = Math.min(head, Math.abs(d) * r * 0.7), b = a + d - (s * h) / r;
  return arc(x, y, r, a, b, cls) + arrow(x + r * Math.cos(b), y - r * Math.sin(b), x + r * Math.cos(a + d), y - r * Math.sin(a + d), cls, h);
};
const small = (x: number, y: number, s: string, at = "start"): string => text(x, y, s, at, "pp-small pp-on");
/** A share as a percentage. One that is not quite the whole says so. */
const pct = (x: number, sig = 3): string => { const s = say(x * 100, "", sig); return s === "100" && Math.abs(x - 1) > 1e-9 ? `${x < 1 ? "almost" : "about"} 100%` : `${s}%`; };
/** A value whose rounding error is not worth showing. */
const tidy = (x: number, unit = "", sig = 3): string => say(Math.abs(x) < 1e-9 ? 0 : x, unit, sig);
const times = (x: number, sig = 3): string => `${say(x, "", sig)} times`;
/** So near to 1 that "1 times" would be printed. */
const alike = (x: number): boolean => Math.abs(x - 1) < 0.006;

// ---------- a plank on its side or on its edge ----------
/** Second moment of area in mm⁴, summed over thin layers across the height, as the drawing shows them. */
export const layers = ({ b, h }: Values, k = 400): number => range(0.5, k - 0.5, k - 1).reduce((s, i) => { const d = h / k, y = (i / k - 0.5) * h; return s + b * d * (y * y + (d * d) / 12); }, 0);
const plank: Live = {
  id: "plank-edge", entries: ["second-moment-rectangle"], title: "Turn the plank on its edge", w: 360, h: 216, unit: "mm^4", keeps: true,
  caption: "Left: the end of a plank, to scale. It is bent up or down, so the dashed line in the middle is the axis. Right: how much each layer of the plank counts, which is its width times the square of its distance from the axis. The shaded area is the second moment of area, always on one scale.",
  controls: [
    { s: "b", name: "width, along the axis", unit: "mm", min: 20, max: 300, step: 5, start: 80 },
    { s: "h", name: "height, across the axis", unit: "mm", min: 20, max: 300, step: 5, start: 300 },
  ],
  finds: { "second-moment-rectangle": (v) => layers(v) },
  draw(v, _t, kept) {
    const c = 92, y0 = 106, k = 0.5, x0 = 200, w = 145 / (300 * 150 * 150);
    const shape = (q: Values): P[] => [[x0, y0 - (q.h / 2) * k], ...range(-q.h / 2, q.h / 2, 60).map((y): P => [x0 + q.b * y * y * w, y0 + y * k]), [x0, y0 + (q.h / 2) * k]];
    let s = box(c - (v.b / 2) * k, y0 - (v.h / 2) * k, v.b * k, v.h * k);
    if (kept) s += path([...shape(kept), shape(kept)[0]], "pp-thin pp-kept") + path([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]): P => [c + (a * kept.b * k) / 2, y0 + (b * kept.h * k) / 2]), "pp-thin pp-kept");
    s += area(shape(v)) + path(shape(v), "pp-a") + line(10, y0, 352, y0, "pp-c pp-dash") + line(x0, 24, x0, 188, "pp-line");
    return s + small(352, y0 - 7, "axis", "end") + small(c, 208, `${say(v.b)} mm wide, ${say(v.h)} mm high`, "middle") + small(352, 16, "how much each layer counts", "end");
  },
  says(v) {
    const r = (v.b / v.h) ** 2;
    return Math.abs(r - 1) < 1e-9 ? "A square section: turned by a right angle, it would be exactly as stiff." : alike(r) ? "This section is almost square: turned by a right angle, it would be almost exactly as stiff." : `Turned by a right angle, the same plank would have ${r < 1 ? `${pct(r)} of` : times(r)} this second moment of area.`;
  },
  handle: { at: (v) => [92 + v.b * 0.25, 106 - v.h * 0.25], drag: (x, y) => ({ b: (x - 92) * 4, h: (106 - y) * 4 }) },
  guesses: [
    { ask: "Lay the plank flat. How much of the second moment of area is left?", from: { b: 80, h: 300 }, to: { b: 300, h: 80 }, tell: "Only 7%. It is the same wood, but now all of it is close to the axis, and the distance counts squared." },
    { ask: "Double the height and keep the width. Is it twice as stiff?", from: { b: 80, h: 150 }, to: { b: 80, h: 300 }, tell: "The second moment of area is 8 times as large. There is twice as much wood, and on average it lies twice as far out, which counts 4 times." },
    { ask: "Double the width instead. What does the same extra wood give now?", from: { b: 80, h: 150 }, to: { b: 160, h: 150 }, tell: "Only twice as much. The added wood lies at the same distances from the axis as the wood that was there." },
  ],
};

// ---------- a round bar ----------
/** Second moment of area of a disc in mm⁴, in rings: about its centre, or half of that about a line through it. */
export const rings = (r: number, k = 400): number => range(0.5, k - 0.5, k - 1).reduce((s, i) => { const d = r / k, q = i * d; return s + TAU * q * d * (q * q + (d * d) / 4); }, 0);
export const HALF = 0.5 ** 0.25; // the inner part of the radius that gives half of the total
const roundBar: Live = {
  id: "round-bar", entries: ["second-moment-circle", "polar-second-moment-solid-shaft"], title: "Make a round bar thicker", w: 360, h: 216, unit: "mm^4", keeps: true,
  caption: "Left: the end of a solid round bar, to scale. The shaded outer ring gives as much of the second moment of area as everything inside it. Right: the bar compared with one of radius 25 mm, whose bars are the short dotted boxes. The two moments, for bending about a line through the centre and for twisting about the centre, grow alike.",
  controls: [{ s: "r", name: "radius of the bar", unit: "mm", min: 10, max: 50, step: 0.5, start: 25 }],
  finds: { "second-moment-circle": (v) => rings(v.r) / 2, "polar-second-moment-solid-shaft": (v) => rings(v.r) },
  draw(v, _t, kept) {
    const c = 92, y0 = 104, k = 1.7, x0 = 204, u = 8.6, q = v.r / 25, bar = (y: number, x: number, cls: string, name: string): string => small(x0, y - 7, name) + box(x0, y, x * u, 24, cls) + box(x0, y, u, 24, "pp-line pp-dots") + small(x0, y + 41, x === 1 ? "the same" : alike(x) ? "almost the same" : times(x));
    let s = dot(c, y0, v.r * k, "pp-block") + area([...range(0, TAU, 72).map((a): P => [c + v.r * k * Math.cos(a), y0 + v.r * k * Math.sin(a)]), ...range(TAU, 0, 72).map((a): P => [c + v.r * k * HALF * Math.cos(a), y0 + v.r * k * HALF * Math.sin(a)])], "pp-area-b") + dot(c, y0, v.r * k * HALF, "pp-line pp-dash");
    if (kept) s += dot(c, y0, kept.r * k, "pp-thin pp-kept");
    return s + line(c, y0, c + v.r * k, y0, "pp-line") + dot(c, y0, 2.5, "pp-line pp-full") + small(c, 208, `radius ${say(v.r, "mm")}`, "middle") + bar(38, q ** 2, "pp-b pp-full", "material") + bar(128, q ** 4, "pp-a pp-full", "second moment");
  },
  says: (v) => `Half of the second moment of area comes from the outer ${say(v.r * (1 - HALF), "mm")} of the radius, which holds only ${pct(1 - HALF ** 2, 2)} of the material.`,
  handle: { at: (v) => [92 + v.r * 1.7, 104], drag: (x) => ({ r: (x - 92) / 1.7 }) },
  guesses: [
    { ask: "Double the radius. How much larger is the second moment of area?", from: { r: 25 }, to: { r: 50 }, tell: "16 times as large, for 4 times as much material. The radius counts to the fourth power." },
    { ask: "Make a bar only a tenth thicker. Is that worth anything?", from: { r: 40 }, to: { r: 44 }, tell: "Yes: 46% more second moment of area for 21% more material. Everything added sits at the outside, where it counts most." },
  ],
};

// ---------- an axis away from the middle ----------
/** Sides in mm of the rectangle that has this area and this second moment about its own middle. */
export const sides = ({ I_x_prime, A }: Values): { b: number; h: number } => { const h = Math.sqrt((12 * I_x_prime) / A); return { h, b: A / h }; };
export const about = (v: Values): number => { const { b, h } = sides(v), top = v.d_y + h / 2, low = v.d_y - h / 2; return (b * (top ** 3 - low ** 3)) / 3; };
const shifted: Live = {
  id: "far-axis", entries: ["parallel-axis-theorem-area"], title: "Lift the plate off the axis", w: 360, h: 220, unit: "mm^4", keeps: true,
  caption: "Left: the end of a flat plate, to scale, as it is used at the top or bottom of an I-shaped beam. The green dashed line is the axis that the beam bends about. Right: the shares of the second moment of area, always on one full height. The brown part is what the plate has about its own middle, the navy part comes from its distance.",
  controls: [
    { s: "d_y", name: "distance from the axis to the middle of the plate", unit: "mm", min: 0, max: 120, step: 1, start: 50 },
    { s: "A", name: "area of the plate", unit: "mm^2", min: 2500, max: 5000, step: 100, start: 4000 },
    { s: "I_x_prime", name: "second moment about its own middle", unit: "mm^4", min: 300000, max: 1200000, step: 10000, start: 530000, more: true },
  ],
  finds: { "parallel-axis-theorem-area": about },
  draw(v, _t, kept) {
    const k = 0.95, c = 104, y0 = 172, { b, h } = sides(v), y = y0 - v.d_y * k, own = v.I_x_prime / about(v), H = 150;
    let s = "";
    if (kept) { const q = sides(kept); s += path([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([m, l]): P => [c + (m * q.b * k) / 2, y0 - kept.d_y * k + (l * q.h * k) / 2]), "pp-thin pp-kept"); }
    s += box(c - (b * k) / 2, y - (h * k) / 2, b * k, h * k) + line(8, y0, 206, y0, "pp-c pp-dash") + line(c - 6, y, c + 6, y, "pp-line") + line(c, y - 6, c, y + 6, "pp-line");
    if (v.d_y > 4) s += line(c, y, c, y0, "pp-a") + small(c + 8, v.d_y > 36 + h / 2 ? y0 - 9 : y0 + 19, `${say(v.d_y)} mm`);
    s += small(8, y0 + 19, "axis") + box(262, 24, 34, H * (1 - own), "pp-a pp-full") + box(262, 24 + H * (1 - own), 34, H * own, "pp-b pp-full");
    return s + (own < 0.93 ? small(304, 38, "distance") + small(304, 55, pct(1 - own)) : "") + (own < 0.12 ? "" : small(254, 24 + H * (1 - own / 2) + 5, pct(own), "end")) + small(279, 192, "shares of", "middle") + small(279, 209, "the total", "middle");
  },
  says: (v) => (v.d_y === 0 ? "The axis runs through the middle of the plate. No parallel axis gives a smaller value." : alike(about(v) / v.I_x_prime) ? "So close to the axis, the plate counts hardly more than about its own middle." : `At this distance the plate counts ${times(about(v) / v.I_x_prime)} as much as about its own middle.`),
  handle: { at: (v) => [104, 172 - v.d_y * 0.95], drag: (_x, y, v) => ({ ...v, d_y: (172 - y) / 0.95 }) },
  guesses: [
    { ask: "Move the plate twice as far from the axis. Does it count twice as much?", from: { d_y: 50, A: 4000, I_x_prime: 530000 }, to: { d_y: 100, A: 4000, I_x_prime: 530000 }, tell: "Almost 4 times as much. The distance is squared, and the plate's own part, which does not grow, is small." },
    { ask: "Make the plate itself twice as good about its own middle: thicker and narrower, with the same area. Does that help out here?", from: { d_y: 100, A: 4000, I_x_prime: 530000 }, to: { d_y: 100, A: 4000, I_x_prime: 1060000 }, tell: "It adds only 1.3%. Far from the axis, what counts is the area and the distance. That is why beams have flanges." },
    { ask: "Slide the plate back until its middle lies on the axis. Is anything left?", from: { d_y: 50, A: 4000, I_x_prime: 530000 }, to: { d_y: 0, A: 4000, I_x_prime: 530000 }, tell: "Only its own part is left: the smallest value of all. Moving the axis to either side can only add to it." },
  ],
};

// ---------- the layers of a bent beam ----------
/** Depth in mm of a beam 80 mm wide with this second moment of area in m⁴. */
export const depthOf = (I: number, b = 80): number => Math.cbrt((12 * I * 1e12) / b);
/** Stress in MPa at the height y in mm, for a moment in kN·m. */
export const layerStress = ({ M, y, I }: Values): number => (-M * y) / (I * 1e6);
const BL = { x: 214, y: 112, k: 0.42, s: 1.9 };
const bend: Live = {
  id: "bend-layers", entries: ["bending-stress"], title: "Squeezed on one side, stretched on the other", w: 360, h: 224, unit: "MPa", keeps: true,
  caption: "Left: the end of a beam that is 80 mm wide, to scale; its depth follows from the second moment of area. Middle: a piece of the beam from the side. The arrows at its cut face show the stress in each layer: outwards means stretched, inwards squeezed. The green dashed line is the neutral axis, where the stress is zero.",
  controls: [
    { s: "M", name: "bending moment", unit: "kN*m", min: -40, max: 40, step: 1, start: 30 },
    { s: "y", name: "height of the point above the neutral axis", unit: "mm", min: -150, max: 150, step: 5, start: 150 },
    { s: "I", name: "second moment of area", unit: "m^4", min: 0.00018, max: 0.0006, step: 0.00001, start: 0.00018 },
  ],
  finds: { "bending-stress": layerStress },
  draw(v, _t, kept) {
    const { x, y: c, k, s: u } = BL, h = depthOf(v.I), at = (q: number, w = v): number => layerStress({ ...w, y: q }) * u, py = c - v.y * k, here = at(v.y);
    const one = (q: number, cls: string): string => { const a = at(q), Y = c - q * k; return Math.abs(a) < 5 ? "" : a > 0 ? arrow(x, Y, x + a, Y, cls, 7) : arrow(x - a, Y, x, Y, cls, 7); };
    let s = box(16, c - (h * k) / 2, 80 * k, h * k) + box(98, c - (h * k) / 2, x - 98, h * k) + line(8, c, 352, c, "pp-c pp-dash");
    if (kept) { const H = depthOf(kept.I) / 2; s += line(x + Math.abs(at(H, kept)), c - H * k, x, c, "pp-thin pp-kept") + line(x + Math.abs(at(H, kept)), c + H * k, x, c, "pp-thin pp-kept"); }
    s += range(-h / 2, h / 2, 10).filter((q) => Math.abs(q) > 1).map((q) => one(q, "pp-thin")).join("") + line(x, c, x + Math.abs(at(h / 2)), c - (h * k) / 2, "pp-thin") + line(x, c, x + Math.abs(at(h / 2)), c + (h * k) / 2, "pp-thin");
    s += swirl(102, c, 24, (v.M > 0 ? 215 : 145) * DEG, -Math.sign(v.M) * Math.abs(v.M) * 1.7 * DEG, "pp-line") + (v.M ? text(64, c + 5, sym("M"), "middle", "pp-on") : "");
    s += one(v.y, here > 0 ? "pp-b pp-thick" : "pp-a pp-thick") + line(16, py, 16 + 80 * k, py, "pp-b pp-dots") + dot(x, py, 4.5, "pp-b pp-full");
    const ends = v.M ? [v.M > 0, v.M < 0].map((sq, i) => small(352, i ? 214 : 19, sq ? "squeezed" : "stretched", "end")).join("") : "";
    return s + ends + (Math.abs(here) < 5 ? "" : small(Math.max(x + Math.abs(here), x + 20) + 8, py + (Math.abs(v.y) < 30 ? (v.y < 0 ? 19 : -9) : v.y > 0 ? 14 : -4), say(layerStress(v), "MPa")));
  },
  says(v) {
    const h = depthOf(v.I), m = Math.abs(layerStress({ ...v, y: h / 2 }));
    return v.M === 0 ? "Without a bending moment, no layer is stretched or squeezed." : `This beam is ${say(h, "mm")} deep. The stress is greatest at its top and bottom faces: ${say(m, "MPa")} in size.`;
  },
  handle: { at: (v) => [BL.x, BL.y - v.y * BL.k], drag: (_x, y, v) => ({ ...v, y: (BL.y - y) / BL.k }) },
  guesses: [
    { ask: "Go from the top face to the neutral axis. How much stress is there?", from: { M: 30, y: 150, I: 0.00018 }, to: { M: 30, y: 0, I: 0.00018 }, tell: "None. Between the squeezed top and the stretched bottom there is one layer that keeps its length, however hard the beam is bent." },
    { ask: "Double the second moment of area. What happens to the stress at the same height?", from: { M: 30, y: 150, I: 0.00018 }, to: { M: 30, y: 150, I: 0.00036 }, tell: "It halves. A beam of the same width needs only 26% more depth for that. There are more layers to share the work, and they lie further out." },
    { ask: "Bend the beam the other way. What changes at the top face?", from: { M: 30, y: 150, I: 0.00018 }, to: { M: -30, y: 150, I: 0.00018 }, tell: "It is now stretched instead of squeezed, just as strongly. Only the sign of the stress has changed." },
  ],
};

// ---------- a strip of metal, bent ----------
/** Radius in m of the bent strip: modulus in GPa, second moment of area in mm⁴, moment in N·m. */
export const bentTo = ({ M, E, I }: Values): number => (E * I) / (M * 1000);
export const thick = (I: number, b = 20): number => Math.cbrt((12 * I) / b);
const strip: Live = {
  id: "bend-strip", entries: ["beam-curvature"], title: "Bend a strip into an arc", w: 360, h: 236, unit: "m", keeps: true,
  caption: "A metal strip 1 m long and 20 mm wide, seen from its edge and bent by the same moment all along. Its curve is to scale, but the line is thicker than the strip. The dashed line is the radius. A positive moment (curved arrows) makes the strip open upwards. The metal is taken to stay elastic, so the strip springs back.",
  controls: [
    { s: "M", name: "bending moment", unit: "N*m", min: -2, max: 2, step: 0.05, start: 1, gap: 0.2 },
    { s: "E", name: "elastic modulus of the metal", unit: "GPa", min: 70, max: 200, step: 5, start: 200 },
    { s: "I", name: "second moment of area", unit: "mm^4", min: 10, max: 40, step: 1, start: 10 },
  ],
  finds: { "beam-curvature": bentTo },
  draw(v, _t, kept) {
    const k = 300, cx = 180, cy = 122;
    const at = (w: Values, u: number): P => { const R = bentTo(w); return [cx + R * Math.sin(u / R) * k, cy - R * (1 - Math.cos(u / R)) * k]; };
    const bow = (w: Values, cls: string): string => path(range(-0.5, 0.5, 60).map((u) => at(w, u)), cls), R = bentTo(v), up = Math.sign(R), a = 0.5 / R;
    let s = clip("strip", 0, 0, 360, 236, line(cx, cy, cx, cy - R * k, "pp-c pp-dash") + line(...at(v, 0.5), cx, cy - R * k, "pp-c pp-dash") + dot(cx, cy - R * k, 4, "pp-c pp-full"));
    if (kept) s += bow(kept, "pp-thin pp-kept");
    s += bow(v, "pp-a pp-thick");
    for (const e of [-1, 1]) { const [x, y] = at(v, e * 0.5), q = e * a + (e > 0 ? -60 : 240) * DEG, [px, py] = [x - e * 2, y]; s += swirl(px, py, 17, q, e * v.M * 95 * DEG, "pp-b", 9); }
    return s + small(cx + 8, up > 0 ? Math.max(cy - Math.abs(R) * k * 0.5, 24) : Math.min(cy + Math.abs(R) * k * 0.5, 200), `${sym("ρ")} = ${say(Math.abs(R), "m")}`) + ruler(8, 228, 60, "0.2 m");
  },
  says: (v) => `The strip is ${say(thick(v.I), "mm")} thick. Its two ends are turned by ${say(Math.abs(1 / bentTo(v)) / DEG, "deg")} against each other.`,
  guesses: [
    { ask: "Double the moment. What happens to the radius?", from: { M: 1, E: 200, I: 10 }, to: { M: 2, E: 200, I: 10 }, tell: "It halves. The curvature, which is one divided by the radius, is what grows in step with the moment." },
    { ask: "Take aluminium (70 GPa) instead of steel (200 GPa). How does the same moment bend it?", from: { M: 1, E: 200, I: 10 }, to: { M: 1, E: 70, I: 10 }, tell: "Into an arc with about a third of the radius: 0.7 m instead of 2 m. The radius follows the elastic modulus." },
    { ask: "Now turn the moment round. Is the arc a different one?", from: { M: 1.5, E: 200, I: 10 }, to: { M: -1.5, E: 200, I: 10 }, tell: "The same arc upside down. The radius is negative, which means that the strip opens downwards." },
  ],
};

// ---------- a board held at one end ----------
/** Deflection in mm at the distance x from the wall: load in kN, length in m, modulus in GPa, second moment in mm⁴. */
export const droop = ({ P, L, E, I }: Values, x = L): number => (P * 1e6 * x * x * (3 * L - x)) / (6 * E * I * 1e-3);
const DB = { x: 34, y: 92, k: 102 };
const board: Live = {
  id: "diving-board", entries: ["cantilever-deflection-end-load"], title: "Load the end of a board", w: 360, h: 190, unit: "mm", keeps: true,
  caption: "A board 300 mm wide, held in a wall at its left end and seen from the side. Length, thickness and sag are drawn to the same scale. The brown arrow is the load. The weight of the board is left out, and the formula holds while the slope stays small.",
  controls: [
    { s: "L", name: "length of the board", unit: "m", min: 0.5, max: 3, step: 0.05, start: 2 },
    { s: "P", name: "load at the end", unit: "kN", min: 0, max: 0.6, step: 0.02, start: 0.5 },
    { s: "I", name: "second moment of area", unit: "mm^4", min: 1500000, max: 6000000, step: 100000, start: 1500000 },
    { s: "E", name: "elastic modulus of the material", unit: "GPa", min: 10, max: 70, step: 1, start: 10, more: true },
  ],
  finds: { "cantilever-deflection-end-load": (v) => -droop(v) },
  draw(v, _t, kept) {
    const { x, y, k } = DB, h = (thick(v.I, 300) * k) / 2000, side = (w: Values, o: number): P[] => range(0, w.L, 40).map((q): P => [x + q * k, y + (droop(w, q) * k) / 1000 + o]), D = droop(v), ex = x + v.L * k, ey = y + (D * k) / 1000;
    let s = box(0, 40, x, 104) + line(x, 40, x, 144, "pp-ground") + line(x, y, ex + 8, y, "pp-thin pp-dash");
    if (kept) s += path(side(kept, 0), "pp-thin pp-kept");
    s += area([...side(v, -h), ...side(v, h).reverse()], "pp-block") + (v.P ? arrow(ex, ey - h - 8 - v.P * 80, ex, ey - h - 1, "pp-b pp-thick", 9) : "");
    s += D > 1 ? small(Math.max(ex, 150), ey + 26, `${say(D, "mm")} down`, "end") : "";
    return s + ruler(x + 8, 178, 0.5 * k, "0.5 m");
  },
  says(v) {
    const a = Math.atan((v.P * 1e3 * v.L ** 2) / (2 * v.E * v.I * 1e-3)) / DEG;
    return v.P === 0 ? "Without a load the board stays straight." : `The board is ${say(thick(v.I, 300), "mm")} thick. At its end it slopes down by ${say(a, "deg", 2)}. It is bent most at the wall.`;
  },
  guesses: [
    { ask: "Make the board twice as long. Does the end sag twice as far?", from: { L: 1.5, P: 0.5, I: 1500000, E: 10 }, to: { L: 3, P: 0.5, I: 1500000, E: 10 }, tell: "8 times as far. The length counts to the third power: a longer lever bends the board more, and the bend then acts over a longer reach." },
    { ask: "To halve the sag of the same board, must it be twice as thick?", from: { L: 3, P: 0.5, I: 1500000, E: 10 }, to: { L: 3, P: 0.5, I: 3000000, E: 10 }, tell: "No, 26% thicker is enough. That doubles the second moment of area, because it grows with the cube of the thickness." },
  ],
};

// ---------- a beam on two supports ----------
/** Sag in mm at the distance x from the left support, for a load P in kN in the middle or w in kN/m all along (length m, modulus GPa, I in m⁴). */
export const sagMid = ({ P, L, E, I }: Values, x = L / 2): number => { const q = Math.min(x, L - x); return (P * q * (3 * L * L - 4 * q * q)) / (48 * E * I * 1000); };
export const sagEven = ({ w, L, E, I }: Values, x = L / 2): number => (w * x * (L ** 3 - 2 * L * x * x + x ** 3)) / (24 * E * I * 1000);
const X10 = 20; // the sag is drawn so many times larger
const span2 = (id: string, entry: string, title: string, mid: boolean, load: Control, guesses: Live["guesses"]): Live => ({
  id, entries: [entry], title, w: 360, h: 212, unit: "mm", keeps: true,
  caption: `A beam that rests on two supports, from the side. Its length is to scale, but the sag is drawn 20 times larger. The beam's own weight is left out, and the sag is small compared with the length. ${mid ? "The arrow is the load. The brown dashed line shows how the beam would hang if the same load were spread evenly along it." : "The arrows are the load, the same on every metre. The brown dashed line shows how the beam would hang if the whole load stood in the middle."}`,
  controls: [
    { s: "L", name: "distance between the supports", unit: "m", min: 2, max: 8, step: 0.1, start: 7 }, load,
    { s: "I", name: "second moment of area", unit: "m^4", min: 0.0001, max: 0.0005, step: 0.000005, start: 0.0002 },
    { s: "E", name: "elastic modulus of the material", unit: "GPa", min: 70, max: 210, step: 5, start: 70, more: true },
  ],
  finds: { [entry]: (v) => -(mid ? sagMid : sagEven)(v) },
  draw(v, _t, kept) {
    const k = 40, y = 62, m = (k * X10) / 1000, total = mid ? v.P : v.w * v.L, x0 = 180 - (v.L * k) / 2, f = mid ? sagMid : sagEven, D = f(v), size = total ? 12 + total * 0.22 : 0;
    const pts = (g: (x: number) => number, L: number): P[] => range(0, L, 60).map((x): P => [180 - (L * k) / 2 + x * k, y + g(x) * m]), hang = pts((x) => f(v, x), v.L);
    let s = [x0, x0 + v.L * k].map((x) => area([[x, y + 5], [x - 9, y + 23], [x + 9, y + 23]], "pp-block") + line(x - 14, y + 23, x + 14, y + 23, "pp-ground")).join("") + line(x0, y, x0 + v.L * k, y, "pp-thin");
    if (kept) s += path(pts((x) => f(kept, x), kept.L), "pp-thin pp-kept");
    s += path(pts((x) => (mid ? sagEven({ ...v, w: v.P / v.L }, x) : sagMid({ ...v, P: v.w * v.L }, x)), v.L), "pp-b pp-dash") + path(hang, "pp-a") + path(hang, "pp-a pp-thick");
    if (total) s += mid ? arrow(180, y + D * m - 4 - size * 1.4, 180, y + D * m - 3, "pp-b pp-thick", 9) : range(0.04, 0.96, Math.round(v.L * 2)).map((u) => { const Y = y + f(v, u * v.L) * m - 3, q = 6 + v.w * 1.1; return arrow(x0 + u * v.L * k, Y - q, x0 + u * v.L * k, Y, "pp-b", 6); }).join("");
    return s + small(180, 204, `${say(v.L, "m")} long, ${say(D, "mm")} down in the middle`, "middle");
  },
  says: (v) => ((mid ? v.P : v.w) === 0 ? "Without a load the beam stays straight. Its own weight is left out." : mid ? `Spread evenly, the same load would press the middle down by only ${say(sagEven({ ...v, w: v.P / v.L }), "mm")}.` : `The beam carries ${say(v.w * v.L, "kN")} in all. Put in the middle, the same load would press it down by ${say(sagMid({ ...v, P: v.w * v.L }), "mm")}.`),
  guesses,
});
const middle = span2("load-middle", "beam-deflection-centre-load", "Stand in the middle of a beam", true, { s: "P", name: "load in the middle", unit: "kN", min: 0, max: 100, step: 1, start: 60 }, [
  { ask: "Put a support under the middle, so that each half is a beam of its own. A load in the middle of one half: how far does it sag?", from: { L: 8, P: 60, I: 0.0002, E: 70 }, to: { L: 4, P: 60, I: 0.0002, E: 70 }, tell: "An eighth as far, if each half can turn freely on its supports. The distance between the supports counts to the third power." },
  { ask: "Spread the load instead of standing it in the middle (dashed line). Does the sag vanish?", from: { L: 7, P: 0, I: 0.0002, E: 70 }, to: { L: 7, P: 100, I: 0.0002, E: 70 }, tell: "No: an evenly spread load still gives five eighths of the sag. The part near the supports hardly bends the beam, the part near the middle does." },
]);
const even = span2("load-even", "beam-deflection-uniform-load", "Load every metre of a beam", false, { s: "w", name: "load on each metre", unit: "kN/m", min: 0, max: 20, step: 0.5, start: 10 }, [
  { ask: "Double the distance between the supports, with the same load on every metre. How much further does it sag?", from: { L: 4, w: 10, I: 0.0002, E: 70 }, to: { L: 8, w: 10, I: 0.0002, E: 70 }, tell: "16 times as far. A beam twice as long sags 8 times as far under the same load, and here it also carries twice as much." },
  { ask: "At twice the length, how much stiffer must the beam be to sag no further? Try 5 times the second moment of area.", from: { L: 4, w: 10, I: 0.0001, E: 70 }, to: { L: 8, w: 10, I: 0.0005, E: 70 }, tell: "It still sags 3.2 times as far. It would need 16 times the second moment of area." },
]);

// ---------- a shaft with a hole ----------
export const tube = ({ r_o, r_i }: Values): number => rings(r_o) - rings(r_i);
const hollow: Live = {
  id: "hollow-shaft", entries: ["polar-second-moment-hollow-shaft"], title: "Drill out the middle of a shaft", w: 360, h: 216, unit: "mm^4", keeps: true,
  caption: "Left: the end of a round shaft with a hole along its middle, to scale. Right: what is left of the material and of the polar second moment of area, compared with a solid shaft of the same outer radius (dotted boxes).",
  controls: [
    { s: "r_i", name: "radius of the hole", unit: "mm", min: 0, max: 25, step: 0.5, start: 20 },
    { s: "r_o", name: "outer radius", unit: "mm", min: 26, max: 50, step: 0.5, start: 40 },
  ],
  finds: { "polar-second-moment-hollow-shaft": tube },
  draw(v, _t, kept) {
    const c = 92, y0 = 104, k = 1.7, x0 = 204, W = 142, q = v.r_i / v.r_o, bar = (y: number, x: number, cls: string, name: string): string => small(x0, y - 7, name) + box(x0, y, x * W, 24, cls) + box(x0, y, W, 24, "pp-line pp-dots") + small(x0, y + 41, `${pct(x)} is left`);
    let s = dot(c, y0, v.r_o * k, "pp-block") + dot(c, y0, v.r_i * k, "pp-nut");
    if (kept) s += dot(c, y0, kept.r_o * k, "pp-thin pp-kept") + dot(c, y0, kept.r_i * k, "pp-thin pp-kept");
    return s + dot(c, y0, 2, "pp-line pp-full") + small(c, 208, `${say(v.r_o - v.r_i, "mm")} of wall`, "middle") + bar(38, 1 - q ** 2, "pp-b pp-full", "material") + bar(128, 1 - q ** 4, "pp-a pp-full", "polar second moment");
  },
  says(v) {
    const r = Math.sqrt(v.r_o ** 2 - v.r_i ** 2);
    const share = rings(r) / tube(v);
    return v.r_i === 0 ? "A solid shaft. The metal close to the middle does little against twisting." : `The same metal as a solid shaft would have a radius of ${say(r, "mm")} and ${share > 0.9995 ? "almost the same polar second moment" : `only ${pct(share)} of this polar second moment`}.`;
  },
  handle: { at: (v) => [92 + v.r_i * 1.7, 104], drag: (x, _y, v) => ({ ...v, r_i: (x - 92) / 1.7 }) },
  guesses: [
    { ask: "Drill a hole of half the outer radius. A quarter of the metal is gone. How much of the polar second moment?", from: { r_i: 0, r_o: 50 }, to: { r_i: 25, r_o: 50 }, tell: "Only a sixteenth, about 6%. The radius counts to the fourth power, so the metal in the middle hardly matters." },
    { ask: "Keep the hole and make the outside smaller. When does the hole begin to hurt?", from: { r_i: 20, r_o: 40 }, to: { r_i: 20, r_o: 26 }, tell: "When the wall gets thin compared with the radius. Here 35% of the solid value is lost. And compared with the shaft before, only an eighth is left." },
  ],
};

// ---------- a twisted rod ----------
/** Angle of twist in radians: torque in N·m, length in m, polar second moment in mm⁴, shear modulus in GPa. */
export const turned = ({ T, L, J, G }: Values): number => (T * L * 1000) / (J * G);
export const rodOf = (J: number): number => ((2 * J) / Math.PI) ** 0.25; // radius of a solid rod in mm
const twist: Live = {
  id: "twist-rod", entries: ["angle-of-twist"], title: "Twist a long thin rod", w: 360, h: 196, unit: "deg", keeps: true, beyond: ["angle-of-twist"],
  caption: "A solid round rod, held in a wall at its left end. The brown line was straight before the rod was twisted. Its length is to scale; the thickness is drawn 40 times larger. The disc shows the free end, seen from outside, with the true angle; the near side of the rod is on its left. The navy arrow is the torque.",
  controls: [
    { s: "T", name: "torque", unit: "N*m", min: 0, max: 10, step: 0.5, start: 8 },
    { s: "L", name: "length of the rod", unit: "m", min: 0.2, max: 2, step: 0.05, start: 2 },
    { s: "J", name: "polar second moment of area", unit: "mm^4", min: 200, max: 2000, step: 10, start: 300 },
    { s: "G", name: "shear modulus of the material", unit: "GPa", min: 25, max: 80, step: 1, start: 80, more: true },
  ],
  finds: { "angle-of-twist": (v) => turned(v) / DEG },
  draw(v, _t, kept) {
    const x = 26, y = 92, k = 100, R = rodOf(v.J) * 4, p = turned(v), e = x + v.L * k, cx = 304, D = 38;
    let s = box(0, 42, x, 100) + line(x, 42, x, 142, "pp-ground") + box(x, y - R, v.L * k, 2 * R);
    for (const i of [0, 1, 2, 3, 4, 5]) { // lines along the surface, where they face us
      const a0 = (i * TAU) / 6, pts = range(0, 1, 80).map((u): [number, P] => { const a = a0 + u * p; return [Math.cos(a), [x + u * v.L * k, y + R * Math.sin(a)]]; });
      let run: P[] = [];
      for (const [front, q] of [...pts, [-1, [0, 0]] as [number, P]]) if (front > 0) run.push(q); else { if (run.length > 1) s += path(run, i ? "pp-thin" : "pp-b pp-thick"); run = []; }
    }
    s += line(e, y - R, e, y + R, "pp-line") + dot(cx, y, D, "pp-block") + line(cx, y, cx - D, y, "pp-thin pp-dash") + (p > 0.02 ? area([[cx, y], ...range(0, p, 40).map((a): P => [cx - D * Math.cos(a), y + D * Math.sin(a)])], "pp-area-b") : "");
    if (kept) s += line(cx, y, cx - D * Math.cos(turned(kept)), y + D * Math.sin(turned(kept)), "pp-thin pp-kept");
    s += line(cx, y, cx - D * Math.cos(p), y + D * Math.sin(p), "pp-b pp-thick") + dot(cx - D * Math.cos(p), y + D * Math.sin(p), 4, "pp-b pp-full") + swirl(cx, y, D + 9, Math.PI + 0.35, (v.T / 10) * 2.4, "pp-a");
    return s + small(cx, y + D + 24, "free end", "middle") + ruler(x + 8, 182, 0.5 * k, "0.5 m") + small(120, 182, `rod ${say(2 * rodOf(v.J), "mm")} thick`);
  },
  says: (v) => (v.T === 0 ? "Without a torque the line along the rod is straight." : `Every metre of the rod adds ${say(turned({ ...v, L: 1 }) / DEG, "deg")}. The rod counts as elastic: let go, and it turns back.`),
  guesses: [
    { ask: "Make the rod a tenth thicker (its polar second moment then rises by 46%). Does it twist a tenth less?", from: { T: 8, L: 2, J: 300, G: 80 }, to: { T: 8, L: 2, J: 440, G: 80 }, tell: "It twists almost a third less. The angle goes down with the fourth power of the thickness." },
    { ask: "Cut the rod to half its length. Is it harder to twist?", from: { T: 8, L: 2, J: 300, G: 80 }, to: { T: 8, L: 1, J: 300, G: 80 }, tell: "Yes, the same torque now gives half the angle. But each centimetre is twisted exactly as much as before." },
  ],
};

// ---------- two gears ----------
/** The outline of a gear, with a tooth in the direction a. */
const gear = (x: number, y: number, r: number, teeth: number, a: number, cls = "pp-block"): string => area(range(0, TAU, teeth * 12).map((u): P => { const q = r + 4 * Math.max(-1, Math.min(1, 1.9 * Math.cos(teeth * (u - a)))); return [x + q * Math.cos(u), y - q * Math.sin(u)]; }), cls);
export const speedA = ({ r_A, r_B, omega_B }: Values): number => (r_B * omega_B) / r_A;
/** The push of the teeth in N, and the torque on gear A in N·m. */
export const teethPush = ({ r_B, T_B }: Values): number => (T_B * 1000) / r_B;
export const torqueA = (v: Values): number => (teethPush(v) * v.r_A) / 1000;
const gears = (turning: boolean, rest: Omit<Live, "w" | "h" | "draw" | "controls">, last: Control): Live => ({
  ...rest, w: 360, h: 226,
  controls: [{ s: "r_A", name: "radius of gear A", unit: "mm", min: 20, max: 60, step: 2, start: 30 }, { s: "r_B", name: "radius of gear B", unit: "mm", min: 20, max: 60, step: 2, start: 60 }, last],
  draw(v, t) {
    const k = 1.25, A = v.r_A * k, B = v.r_B * k, x0 = 180 - A - B, xa = x0 + A, xm = xa + A, xb = xm + B, y = 100, na = Math.round(v.r_A / 2), nb = Math.round(v.r_B / 2), wb = turning ? (v.omega_B * TAU) / 60 : 0;
    const b = -wb * t, a = (wb * t * v.r_B) / v.r_A, mark = (x: number, r: number, q: number, cls: string): string => line(x, y, x + (r - 9) * Math.cos(q), y - (r - 9) * Math.sin(q), cls);
    let s = gear(xa, y, A, na, a) + gear(xb, y, B, nb, Math.PI - Math.PI / nb + b) + dot(xa, y, 3.5, "pp-line pp-full") + dot(xb, y, 3.5, "pp-line pp-full");
    if (turning) s += mark(xa, A, Math.PI / 2 + a, "pp-a pp-thick") + mark(xb, B, Math.PI / 2 + b, "pp-b pp-thick") + swirl(xa, y, A + 10, 60 * DEG, Math.min(150, speedA(v) * 1.7) * DEG, "pp-a") + swirl(xb, y, B + 10, 120 * DEG, -Math.min(150, v.omega_B * 1.7) * DEG, "pp-b");
    else { const F = teethPush(v) * 0.042, h = Math.min(9, F * 0.6); s += line(xa, y, xm, y, "pp-a pp-dash") + line(xm, y, xb, y, "pp-b pp-dash") + (F > 3 ? arrow(xm - 3, y, xm - 3, y - F, "pp-a pp-thick", h) + arrow(xm + 3, y, xm + 3, y + F, "pp-b pp-thick", h) : "") + [[xa, A + 10, torqueA(v), "pp-a"] as const, [xb, B + 10, v.T_B, "pp-b"] as const].map(([x, q, T, c]) => swirl(x, y, q, Math.PI / 2 - (T * 0.6) / q, (T * 1.2) / q, c)).join(""); }
    const what = turning ? [say(speedA(v), "rev/min"), say(v.omega_B, "rev/min")] : [say(torqueA(v), "N*m"), say(v.T_B, "N*m")];
    return s + small(xa - 12, 200, "gear A", "middle") + small(xa - 12, 217, what[0], "middle") + small(xb + 12, 200, "gear B", "middle") + small(xb + 12, 217, what[1], "middle");
  },
});
const gearSpeed = gears(true, {
  id: "gear-speed", entries: ["gear-speed-ratio"], title: "Which gear turns faster?", unit: "rev/min", moves: true, still: 0,
  caption: "Two gears, to scale, turning at true speed. The teeth are equally wide on both, so a larger gear has more of them. The coloured line on each gear lets you count its turns.",
  finds: { "gear-speed-ratio": speedA },
  says: (v) => (v.omega_B === 0 ? "Gear B stands still, and so does gear A." : `The two rims pass each other at the same speed, ${say((v.omega_B * TAU * v.r_B) / 60, "mm/s")}.${v.r_A === v.r_B ? " Equal gears turn equally fast, in opposite directions." : ` ${v.r_A < v.r_B ? "A" : "B"} is smaller, so it has to turn more often.`}`),
  guesses: [
    { ask: "Gear B turns 12 times a minute. Make A half as large as B. How fast does A turn?", from: { r_A: 60, r_B: 60, omega_B: 12 }, to: { r_A: 30, r_B: 60, omega_B: 12 }, tell: "Twice as fast, and the other way round. In one turn of B, twice as many teeth pass as A has." },
    { ask: "Double the size of both gears. Does the speed of A change?", from: { r_A: 20, r_B: 30, omega_B: 12 }, to: { r_A: 40, r_B: 60, omega_B: 12 }, tell: "No. Only the ratio of the two radii counts. The rims, though, now move twice as fast." },
  ],
}, { s: "omega_B", name: "angular velocity of gear B", unit: "rev/min", min: 0, max: 30, step: 1, start: 12 });
const gearTorque = gears(false, {
  id: "gear-torque", entries: ["gear-torque-ratio"], title: "Trade speed for torque", unit: "N*m",
  caption: "Two gears, to scale. Where they touch, the teeth push on each other with equal and opposite forces: the navy arrow acts on A, the brown one on B. The dashed lines are the lever arms. The curved arrows show the torques that the gears exert on each other. The gears turn steadily.",
  finds: { "gear-torque-ratio": torqueA },
  says: (v) => { const r = v.r_B / v.r_A; return v.T_B === 0 ? "No torque on B, so the teeth do not push on each other." : `The teeth push with ${say(teethPush(v), "N")} on both gears. ${Math.abs(r - 1) < 1e-9 ? "Equal arms give equal torques." : alike(r) ? "The two arms are almost equal, and so are the torques and the speeds." : r > 1 ? `The arm of A is shorter, so its torque is smaller, but it turns ${times(r)} as fast.` : `The arm of A is longer, so its torque is greater, but it turns only ${times(r)} as fast.`}`; },
  guesses: [
    { ask: "Which gear feels the stronger push from the teeth: the small one or the large one?", from: { r_A: 40, r_B: 40, T_B: 30 }, to: { r_A: 20, r_B: 40, T_B: 30 }, tell: "Neither: the pushes are equal and opposite. The torques differ because the arms do. The small gear has half the arm and half the torque." },
    { ask: "Make A three times as large as B. What do you get for the torque, and what does it cost?", from: { r_A: 20, r_B: 20, T_B: 30 }, to: { r_A: 60, r_B: 20, T_B: 30 }, tell: "Three times the torque, at a third of the speed. Torque times angular velocity, the power, stays the same if nothing is lost." },
  ],
}, { s: "T_B", name: "torque on gear B", unit: "N*m", min: 0, max: 40, step: 1, start: 30 });

// ---------- a wall that holds pressure ----------
/** Stresses in MPa, from the balance of the push on half a vessel and the pull of the cut wall: pressure in MPa, radius in m, wall in mm. */
export const wall = ({ P, r_i: r, t }: Values): { hoop: number; axial: number; sphere: number } => { const T = t / 1000, disc = (P * Math.PI * r * r) / (TAU * r * T); return { hoop: (P * 2 * r) / (2 * T), axial: disc, sphere: disc }; };
const vessel: Live = {
  id: "vessel", entries: ["hoop-stress-cylinder", "axial-stress-cylinder", "wall-stress-sphere"], title: "Pump up a cylinder and a sphere", w: 360, h: 236, unit: "MPa",
  caption: "A closed cylinder and a sphere with the same inner radius, wall and pressure, from outside. The size is to scale, the wall is drawn 5 times thicker. On each, a small square of the wall is shown with the stresses that pull on it: around the cylinder (brown) and along it (navy). The walls are thin compared with the radius.",
  controls: [
    { s: "P", name: "pressure inside, above the air outside", unit: "MPa", min: 0.5, max: 5, step: 0.01, start: 3 },
    { s: "r_i", name: "inner radius", unit: "m", min: 0.5, max: 2, step: 0.005, start: 1.5 },
    { s: "t", name: "thickness of the wall", unit: "mm", min: 25, max: 45, step: 1, start: 30 },
  ],
  finds: { "hoop-stress-cylinder": (v) => wall(v).hoop, "axial-stress-cylinder": (v) => wall(v).axial, "wall-stress-sphere": (v) => wall(v).sphere },
  draw(v) {
    const k = 34, y = 92, R = v.r_i * k, w = (v.t / 1000) * k * 5, q = wall(v), a = 9, u = 0.14, xc = 98, xs = 284, H = 82 - R * 0.2;
    const end = (e: number, r: number, l: number): P[] => range(-90, 90, 24).map((d): P => [xc + e * (l + r * 0.35 * Math.cos(d * DEG)), y + e * r * Math.sin(d * DEG)]);
    const pair = (x: number, dx: number, dy: number, s: number, cls: string): string => [1, -1].map((e) => arrow(x + e * dx * a, y + e * dy * a, x + e * dx * (a + 5 + s * u), y + e * dy * (a + 5 + s * u), cls, 8)).join("");
    const outside = (r: number): P[] => [...end(1, r, H - R * 0.35), ...end(-1, r, H - R * 0.35)], sq = (x: number): string => box(x - a, y - a, 2 * a, 2 * a, "pp-nut");
    let s = area(outside(R + w), "pp-block") + area(outside(R), "pp-water") + dot(xs, y, R + w, "pp-block") + dot(xs, y, R, "pp-water") + sq(xc) + sq(xs);
    s += pair(xc, 0, 1, q.hoop, "pp-b pp-thick") + pair(xc, 1, 0, q.axial, "pp-a pp-thick") + pair(xs, 1, 0, q.sphere, "pp-a pp-thick") + pair(xs, 0, 1, q.sphere, "pp-a pp-thick");
    return s + small(xc, 194, `around ${say(q.hoop, "MPa")}`, "middle") + small(xc, 212, `along ${say(q.axial, "MPa")}`, "middle") + small(xs, 194, say(q.sphere, "MPa"), "middle") + small(xs, 212, "in every direction", "middle");
  },
  says: (v) => `The radius is ${times(v.r_i / (v.t / 1000), 2)} the thickness of the wall. The stress around the cylinder is this many times the pressure, and the other stresses are half of that.`,
  guesses: [
    { ask: "Make both vessels twice as wide, with the same pressure and the same wall. Does the wall feel it?", from: { P: 3, r_i: 1, t: 30 }, to: { P: 3, r_i: 2, t: 30 }, tell: "Yes, every stress doubles. The pressure pushes on more area, and that push grows faster than the cut through the wall that has to hold it." },
    { ask: "Double the radius, but with half the pressure. Which wall has it easier now?", from: { P: 3, r_i: 1, t: 30 }, to: { P: 1.5, r_i: 2, t: 30 }, tell: "Neither. The stresses are the same as before: only pressure times radius counts, divided by the wall." },
    { ask: "Raise the pressure. In which direction is the cylinder pulled hardest?", from: { P: 2, r_i: 1.5, t: 30 }, to: { P: 4, r_i: 1.5, t: 30 }, tell: "Around, always twice as hard as along. So a line that runs along the cylinder is pulled open more strongly than a line around it." },
  ],
};

// ---------- a column that gives way sideways ----------
/** Critical load in kN: modulus in GPa, second moment in mm⁴, length in m. */
export const gives = ({ E, I, L, K = 1 }: Values): number => (Math.PI ** 2 * E * I * 1e-6) / (K * L) ** 2;
export const roundOf = (I: number): number => ((4 * I) / Math.PI) ** 0.25; // radius of a solid round rod in mm
export const crushing = (v: Values): number => (gives(v) * 1000) / (Math.PI * roundOf(v.I) ** 2); // stress in MPa
/** A vertical scale of loads in kN. */
const loadBar = (x: number, y: number, P: number, top: number, step: number, k: number, kept?: number): string => range(0, top, top / step).map((q) => line(x - 5, y - q * k, x, y - q * k, "pp-line") + small(x - 9, y - q * k + 5, say(q), "end")).join("") + line(x, y, x, y - top * k, "pp-line") + box(x, y - P * k, 26, P * k, "pp-b pp-full") + (kept === undefined ? "" : line(x, y - kept * k, x + 36, y - kept * k, "pp-ground pp-kept")) + small(x + 13, y + 18, "kN", "middle");
const column: Live = {
  id: "column", entries: ["euler-buckling-load"], title: "Push on a slender column", w: 360, h: 236, unit: "kN", keeps: true,
  caption: "A round rod that carries a load on its top. Both ends can turn but cannot move sideways. At the critical load it gives way to the side, along half a sine wave. The length is to scale; the formula does not say how far the rod bends, so the bow is only a sketch and the thickness is exaggerated. The bar shows the critical load.",
  controls: [
    { s: "L", name: "length of the column", unit: "m", min: 1.5, max: 4, step: 0.05, start: 2 },
    { s: "I", name: "second moment of area", unit: "mm^4", min: 10000, max: 100000, step: 10, start: 51470, marks: [["Solid steel rod, 32 mm in diameter", 51470]] },
    { s: "E", name: "elastic modulus of the material", unit: "GPa", min: 10, max: 200, step: 5, start: 200 },
  ],
  finds: { "euler-buckling-load": gives },
  draw(v, _t, kept) {
    const k = 44, y = 214, x = 104, P = gives(v), H = v.L * k, w = roundOf(v.I) * 0.22, bow = (o: number): P[] => range(0, 1, 40).map((u): P => [x + 22 * Math.sin(Math.PI * u) + o, y - 7 - u * (H - 14)]);
    let s = line(x - 30, y + 1, x + 30, y + 1, "pp-ground") + line(x, y, x, y - H, "pp-thin pp-dash") + area([...bow(-w), ...bow(w).reverse()], "pp-block") + dot(x, y - 5, 5, "pp-wheel") + dot(x, y - H + 5, 5, "pp-wheel");
    s += arrow(x, y - H - 32, x, y - H - 3, "pp-b pp-thick", 10) + small(x - 10, y - H - 14, "load", "end") + line(x - 40, y, x - 40, y - H, "pp-thin") + line(x - 45, y - H, x - 35, y - H, "pp-thin") + line(x - 45, y, x - 35, y, "pp-thin") + small(x - 46, y - H / 2 + 5, say(v.L, "m"), "end");
    return s + loadBar(250, 212, P, 90, 30, 2.1, kept && gives(kept)) + small(284, Math.max(26, Math.min(200, 217 - P * 2.1)), say(P, "kN"));
  },
  says: (v) => `This rod is ${say(2 * roundOf(v.I), "mm")} thick. When it gives way, the stress in it is only ${say(crushing(v), "MPa")}: it buckles because it is slender, not because the material is crushed.`,
  guesses: [
    { ask: "Make the column twice as long. Does it still carry half the load?", from: { L: 1.5, I: 51470, E: 200 }, to: { L: 3, I: 51470, E: 200 }, tell: "Only a quarter. The length counts squared, so a long thin column gives way under a surprisingly small load." },
    { ask: "To carry twice the load, must the rod be twice as thick?", from: { L: 2, I: 50000, E: 200 }, to: { L: 2, I: 100000, E: 200 }, tell: "No: 19% thicker is enough. The second moment of area doubles, because it grows with the fourth power of the thickness." },
    { ask: "Use a material that bends twice as easily but is just as strong. Does the column carry as much?", from: { L: 2, I: 51470, E: 200 }, to: { L: 2, I: 51470, E: 100 }, tell: "Only half as much. The formula holds the stiffness of the material, not its strength." },
  ],
};

// ---------- how the ends are held ----------
const ENDS: [number, string, string][] = [[0.5, "held firmly", "held firmly"], [0.7, "can turn", "held firmly"], [1, "can turn", "can turn"], [2, "free", "held firmly"]];
/** Sideways place of the bent column at the share u of its height from the bottom, greatest value about 1. */
export function buckled(K: number, u: number): number {
  if (K === 0.5) return (1 - Math.cos(TAU * u)) / 2;
  if (K === 0.7) { const q = 4.493409, z = q * u; return (z - Math.sin(z) + q * (Math.cos(z) - 1)) / -TAU; }
  return K === 2 ? 1 - Math.cos((Math.PI * u) / 2) : Math.sin(Math.PI * u);
}
const ends: Live = {
  id: "column-ends", entries: ["buckling-load-effective-length"], title: "Hold the ends of a column", w: 360, h: 236, unit: "kN", keeps: true,
  caption: "Left: a column held in one of four ways (K = 0.5, 0.7, 1 or 2). The small dots mark where the bent column has no bending moment. For any other K, the ends are held in another way, and the column is drawn straight, without its bent shape. Middle: a column whose two ends can turn, as long as the distance KL between such points. It buckles under the same load. Lengths are to scale; the size of the bend is a sketch.",
  controls: [
    { s: "K", name: "effective length factor", unit: "", min: 0.5, max: 2, step: 0.1, start: 0.5, marks: [["Both ends fixed", 0.5], ["One end pinned, the other fixed", 0.7], ["Both ends pinned", 1], ["One end fixed, the other free", 2]] },
    { s: "L", name: "length of the column", unit: "m", min: 2, max: 4, step: 0.1, start: 3 },
    { s: "I", name: "second moment of area", unit: "mm^4", min: 20000, max: 50000, step: 1000, start: 50000, more: true },
    { s: "E", name: "elastic modulus of the material", unit: "GPa", min: 70, max: 200, step: 5, start: 200, more: true },
  ],
  finds: { "buckling-load-effective-length": gives },
  draw(v, _t, kept) {
    const k = 23, y0 = 26, x = 100, xe = 200, H = v.L * k, e = v.K * H, kind = ENDS.find(([K]) => Math.abs(K - v.K) < 0.001), P = gives(v), top = v.K < 0.69 ? (H - e) / 2 : 0, foot = y0 + H;
    const fix = (y: number, up: number, at = x): string => line(at - 16, y, at + 16, y, "pp-ground") + [-12, -4, 4, 12].map((o) => line(at + o, y, at + o - 5, y + up * 7, "pp-line")).join(""), pin = (y: number, up: number, at: number): string => line(at - 14, y + up * 9, at + 14, y + up * 9, "pp-ground") + dot(at, y + up * 4, 4, "pp-wheel");
    let s = line(x, y0, x, foot, "pp-thin pp-dash");
    if (kind) {
      const pts = range(0, 1, 50).map((u): P => [x + 20 * buckled(kind[0], u), foot - u * H]), at = (u: number): string => dot(x + 20 * buckled(kind[0], u), foot - u * H, 4, "pp-c pp-full");
      s += path(pts, "pp-a pp-thick") + (kind[0] === 1 ? pin(foot, 1, x) : fix(foot, 1)) + (kind[0] === 0.5 ? fix(y0, -1) : kind[0] === 2 ? "" : pin(y0, -1, x)) + (kind[0] === 0.5 ? at(0.25) + at(0.75) : kind[0] === 0.7 ? at(1) + at(0.3) : kind[0] === 1 ? at(0) + at(1) : at(1));
      s += small(x - 24, y0 + 3, kind[1], "end") + small(x - 24, foot + 3, kind[2], "end");
    } else s += line(x, y0, x, foot, "pp-a pp-thick") + small(x, foot + 20, "ends held in another way:", "middle") + small(x, foot + 37, "shape not drawn", "middle");
    s += line(x + 26, y0 + top, xe - 8, y0 + top, "pp-thin pp-dots") + (v.K < 1.05 ? line(x + 26, y0 + top + e, xe - 8, y0 + top + e, "pp-thin pp-dots") : "");
    s += path(range(0, 1, 50).map((u): P => [xe + 20 * Math.sin(Math.PI * u), y0 + top + u * e]), "pp-c") + dot(xe, y0 + top, 4, "pp-c pp-full") + dot(xe, y0 + top + e, 4, "pp-c pp-full") + small(xe + 10, y0 + top - 4, `KL = ${say(v.K * v.L, "m")}`);
    return s + loadBar(318, 212, P, 100, 25, 1.75, kept && gives(kept)) + small(331, 206 - P * 1.75, say(P, "", 2), "middle");
  },
  says: (v) => `${v.K !== 1 && alike(1 / v.K ** 2) ? "The column buckles almost as if both its ends could turn" : v.K < 1 ? "The column buckles as if it were shorter" : v.K > 1 ? "The column buckles as if it were longer" : "With both ends free to turn, the real length counts"}${!alike(1 / v.K ** 2) ? `, and carries ${times(1 / v.K ** 2)} the load of one whose ends can both turn` : ""}. This needs a slender column that does not yield first.`,
  guesses: [
    { ask: "Two ends that can turn, or two ends held firmly: how much more does the second column carry?", from: { K: 1, L: 3, I: 50000, E: 200 }, to: { K: 0.5, L: 3, I: 50000, E: 200 }, tell: "4 times as much. With firm ends, only the middle half bends like a column whose ends can turn, and half the length counts four times." },
    { ask: "Now let go of the top completely. How much of the load is left?", from: { K: 0.5, L: 3, I: 50000, E: 200 }, to: { K: 2, L: 3, I: 50000, E: 200 }, tell: "One sixteenth. The column now bends like half of one that is twice as long, so its effective length is 4 times as great as before." },
  ],
};

// ---------- a slanted cut through a pulled bar ----------
/** Stresses in MPa on the cut: the pull in kN, split into a part straight out of the cut and a part along it, over the area of the cut. */
export const onCut = ({ P, theta, A }: Values): { out: number; along: number; area: number } => { const a = theta * DEG, big = A / Math.sin(a); return { out: (P * 1000 * Math.sin(a)) / big, along: (P * 1000 * Math.cos(a)) / big, area: big }; };
const CUT = { x: 150, y: 66 };
const slant: Live = {
  id: "slanted-cut", entries: ["normal-stress-inclined-plane", "shear-stress-inclined-plane"], title: "Cut a pulled bar at a slant", w: 360, h: 226, unit: "MPa", keeps: true,
  caption: "A bar 20 mm wide, from the side, pulled at both ends. It is cut in thought along the slanted line, such as a glued joint. The brown arrow is the pull on the cut face, split into a part straight out of the cut (navy) and a part along it (green). Below: these two parts, each divided by the area of the cut. The dotted mark is the stress on a straight cut.",
  controls: [
    { s: "theta", name: "angle between the cut and the length of the bar", unit: "deg", min: 20, max: 90, step: 1, start: 40 },
    { s: "P", name: "pull", unit: "kN", min: 0, max: 60, step: 1, start: 30 },
    { s: "A", name: "area of the bar, straight across", unit: "mm^2", min: 500, max: 1500, step: 50, start: 1000 },
  ],
  finds: { "normal-stress-inclined-plane": (v) => onCut(v).out, "shear-stress-inclined-plane": (v) => onCut(v).along },
  draw(v, _t, kept) {
    const { x, y } = CUT, h = (v.A / 20) * 0.9, a = v.theta * DEG, d = h / 2 / Math.tan(a), q = onCut(v), F = v.P * 1.7, u = 1.7, x0 = 74, top = (v.P * 1000) / v.A;
    let s = area([[6, y - h / 2], [x + d, y - h / 2], [x - d, y + h / 2], [6, y + h / 2]], "pp-block") + line(x + d, y - h / 2, x - d, y + h / 2, "pp-a pp-thick") + line(x, y, x + 74, y, "pp-thin pp-dash");
    s += v.theta > 85 ? "" : arc(x, y, 26, 0, a, "pp-line") + text(x + 38 * Math.cos(a / 2), y - 38 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on");
    if (v.P > 1) {
      const n1: P = [F * Math.sin(a) ** 2, F * Math.sin(a) * Math.cos(a)], g: P = [F * Math.cos(a) ** 2, -F * Math.sin(a) * Math.cos(a)]; // out of the cut to the lower right, and along it to the upper right
      s += line(x + F, y, x + n1[0], y + n1[1], "pp-thin pp-dots") + line(x + F, y, x + g[0], y + g[1], "pp-thin pp-dots") + vector(x, y, ...g, "pp-c") + vector(x, y, ...n1, "pp-a") + arrow(x, y, x + F, y, "pp-b pp-thick", Math.min(9, F * 0.6)) + small(x + F + 6, y + 5, sym("P"));
    }
    const bar = (Y: number, val: number, cls: string, name: string, old?: number): string => small(8, Y + 12, name) + box(x0, Y, val * u, 16, cls) + line(x0 + top * u, Y - 4, x0 + top * u, Y + 20, "pp-line pp-dots") + (old === undefined ? "" : line(x0 + old * u, Y - 4, x0 + old * u, Y + 20, "pp-ground pp-kept")) + small(Math.min(x0 + Math.max(val, top) * u + 7, 290), Y + 13, tidy(val, "MPa"));
    return s + bar(154, q.out, "pp-a pp-full", "pulls open", kept && onCut(kept).out) + bar(190, q.along, "pp-c pp-full", "slides", kept && onCut(kept).along);
  },
  says(v) {
    const q = onCut(v);
    return v.P === 0 ? "Without a pull there is no stress on any cut." : v.theta === 90 ? "Straight across, the pull has no part along the cut: nothing makes the two halves slide." : `${alike(q.area / v.A) ? "The cut is almost straight across, with almost the same area." : `The slanted cut has ${times(q.area / v.A)} the area of a straight one.`} ${v.theta === 45 ? "At 45° the sliding stress is as large as it can get for this bar and pull." : v.theta > 45 ? "It is pulled open more strongly than along." : "It is pulled along more strongly than open."}`;
  },
  handle: { at: (v) => { const h = (v.A / 20) * 0.45; return [CUT.x - h / Math.tan(v.theta * DEG), CUT.y + h]; }, drag: (x, y, v) => ({ ...v, theta: Math.atan2(Math.max(1, y - CUT.y), Math.max(0, CUT.x - x)) / DEG }) },
  guesses: [
    { ask: "The bar is only pulled. Can the two halves still tend to slide past each other? Turn the cut to 45°.", from: { theta: 90, P: 30, A: 1000 }, to: { theta: 45, P: 30, A: 1000 }, tell: "Yes. At 45° the sliding stress is half of the stress on a straight cut, and so is the stress that pulls the cut open." },
    { ask: "A flatter cut gives more area to glue. At which angle does the glue slide least: 45° or 20°?", from: { theta: 45, P: 30, A: 1000 }, to: { theta: 20, P: 30, A: 1000 }, tell: "At 20°: the sliding stress falls by 36%. The part of the pull along the cut grows, but the area of the cut grows faster." },
  ],
};

// ---------- one point, turned ----------
/** Stresses in MPa on the faces of a square turned by the angle a (radians): from the forces on a small wedge. */
export const facing = ({ sigma_x: X, sigma_y: Y, tau_xy: T }: Values, a: number): { n: number; t: number } => { const c = Math.cos(a), s = Math.sin(a), fx = X * c + T * s, fy = T * c + Y * s; return { n: fx * c + fy * s, t: fy * c - fx * s }; };
/** Middle and radius of the circle, and the turn (radians) to the face with the greatest stress. */
export const circle = ({ sigma_x: X, sigma_y: Y, tau_xy: T }: Values): { m: number; r: number; a: number } => ({ m: (X + Y) / 2, r: Math.hypot((X - Y) / 2, T), a: Math.atan2(2 * T, X - Y) / 2 });
/** A small square turned by a, with the stresses on its four faces. */
function square(x: number, y: number, v: Values, a: number, u: number, H = 22): string {
  const c = Math.cos(a), s = Math.sin(a), at = (p: number, q: number): P => [x + p * c - q * s, y - p * s - q * c], one = facing(v, a), two = facing(v, a + Math.PI / 2);
  const go = (p: number, q: number, dp: number, dq: number, len: number, cls: string): string => { const L = Math.abs(len) * u; return L < 3 ? "" : arrow(...at(len < 0 ? p + dp * L : p, len < 0 ? q + dq * L : q), ...at(len < 0 ? p : p + dp * L, len < 0 ? q : q + dq * L), cls, Math.min(8, L * 0.6)); };
  const slide = (p: number, q: number, dp: number, dq: number): string => { const L = one.t * u * 0.5; return Math.abs(L) < 2 ? "" : arrow(...at(p - dp * L, q - dq * L), ...at(p + dp * L, q + dq * L), "pp-c", Math.min(7, Math.abs(L))); };
  return area([at(-H, -H), at(H, -H), at(H, H), at(-H, H)], "pp-block") + [1, -1].map((e) => go(e * (H + 9), 0, e, 0, one.n, "pp-b pp-thick") + go(0, e * (H + 9), 0, e, two.n, "pp-b") + slide(e * (H + 5), 0, 0, e) + slide(0, e * (H + 5), e, 0)).join("");
}
const stressSliders: Control[] = [
  { s: "sigma_x", name: "stress in the x-direction", unit: "MPa", min: -130, max: 130, step: 1, start: 100 },
  { s: "sigma_y", name: "stress in the y-direction", unit: "MPa", min: -130, max: 130, step: 1, start: 20 },
  { s: "tau_xy", name: "shear stress", unit: "MPa", min: -80, max: 80, step: 1, start: 30 },
];
const CI = { x: 262, y: 108, k: 0.4 };
/** The circle of all faces, with its axes. Shear is drawn downwards, so that the point goes round the same way as the square. */
const round = (v: Values): string => { const { x, y, k } = CI, q = circle(v); return line(x - 86, y, x + 90, y, "pp-thin") + line(x, 26, x, 186, "pp-thin") + small(x, 200, "0", "middle") + [-200, -100, 100, 200].map((s) => line(x + s * k, y - 3, x + s * k, y + 3, "pp-line") + small(x + s * k, 200, say(s), "middle")).join("") + dot(x + q.m * k, y, q.r * k, "pp-a") + dot(x + q.m * k, y, 2.5, "pp-line pp-full"); };
const turnSquare: Live = {
  id: "turned-square", entries: ["stress-transformation-normal", "stress-transformation-shear"], title: "One point, seen from every side", w: 360, h: 236, unit: "MPa",
  caption: "Left: a small square of material, turned by the angle θ. The material does not change, only the faces that we look at. Brown arrows pull or press on the faces (the thick ones on the face at θ), green ones act along them. Right: the thick face as a point, with its normal stress across and its shear stress downwards, in MPa. All faces together make a circle.",
  controls: [{ s: "theta", name: "angle of the turn", unit: "deg", min: -90, max: 90, step: 1, start: 20 }, ...stressSliders],
  finds: { "stress-transformation-normal": (v) => facing(v, v.theta * DEG).n, "stress-transformation-shear": (v) => facing(v, v.theta * DEG).t },
  draw(v) {
    const { x, y, k } = CI, q = facing(v, v.theta * DEG), c = circle(v), o = facing(v, 0), X = x + q.n * k, Y = y + q.t * k;
    let s = square(86, y, v, v.theta * DEG, 0.23) + round(v) + (c.r > 3 ? line(x + c.m * k, y, x + o.n * k, y + o.t * k, "pp-thin pp-dash") + line(x + c.m * k, y, X, Y, "pp-b") : "");
    s += dot(X, Y, 5, "pp-b pp-full");
    return s + small(8, 214, `normal ${tidy(q.n, "MPa")}`) + small(8, 231, `shear ${tidy(q.t, "MPa")}`) + small(352, 231, "across: normal, down: shear", "end");
  },
  says(v) {
    const c = circle(v), q = facing(v, v.theta * DEG);
    if (c.r < 0.5) return c.r < 1e-9 ? "The stress is the same in every direction of this plane, and none of these faces has a shear stress. The circle shrinks to a point." : "The stress is almost the same in every direction of this plane, and none of these faces has much shear stress. The circle is almost a point.";
    return Math.abs(q.t) < 0.02 * c.r ? "On this face there is hardly any shear stress: it is at, or very close to, a principal plane." : `The two normal stresses of the square always add up to ${say(v.sigma_x + v.sigma_y, "MPa")}. The point goes round the circle twice as fast as the square turns.`;
  },
  guesses: [
    { ask: "The material is only pulled, along x. Is there any shear stress in it? Turn the square by 45°.", from: { theta: 0, sigma_x: 100, sigma_y: 0, tau_xy: 0 }, to: { theta: 45, sigma_x: 100, sigma_y: 0, tau_xy: 0 }, tell: "Yes: half of the pull, 50 MPa in size. It was there all along, on faces that we did not look at." },
    { ask: "Now the material is only sheared. What does the square feel when it is turned by 45°?", from: { theta: 0, sigma_x: 0, sigma_y: 0, tau_xy: 60 }, to: { theta: 45, sigma_x: 0, sigma_y: 0, tau_xy: 60 }, tell: "A pull of 60 MPa one way and a push of 60 MPa the other way, with no shear at all." },
    { ask: "Turn the square by 90°. Does anything change?", from: { theta: 0, sigma_x: 100, sigma_y: 20, tau_xy: 30 }, to: { theta: 90, sigma_x: 100, sigma_y: 20, tau_xy: 30 }, tell: "The square looks the same, but the face we follow has moved on by a corner. Its stress is now the 20 MPa of the other direction, and the shear stress changes its sign." },
  ],
};
const noShear: Live = {
  id: "no-shear", entries: ["principal-stresses", "maximum-in-plane-shear-stress"], title: "Find the greatest stress", w: 360, h: 236, unit: "MPa",
  caption: "Left: the stresses as they are given. Right: the same point, with the square turned until no shear stress is left. Its two normal stresses are the principal stresses: the greatest one (thick) and the smallest one. Brown arrows pull or press on the faces, green ones act along them, all on one scale. In the middle: the angle of the turn.",
  controls: stressSliders,
  finds: { "principal-stresses": (v) => facing(v, circle(v).a).n, "maximum-in-plane-shear-stress": (v) => Math.abs(facing(v, circle(v).a - Math.PI / 4).t) },
  draw(v) {
    const c = circle(v), y = 98, x1 = 84, x2 = 276, u = 0.2;
    let s = square(x1, y, v, 0, u, 20) + square(x2, y, v, c.a, u, 20) + swirl(180, y, 22, 0, c.a, "pp-line", 7) + line(180, y, 202, y, "pp-thin") + line(180, y, 180 + 22 * Math.cos(c.a), y - 22 * Math.sin(c.a), "pp-line");
    s += small(184, 24, `turned by ${say(c.a / DEG, "deg")}`, "middle");
    return s + small(x1, 194, "as given", "middle") + small(x2, 194, "without shear", "middle") + small(x2, 211, `greatest ${say(c.m + c.r, "MPa")}`, "middle") + small(x2, 228, `smallest ${say(c.m - c.r, "MPa")}`, "middle") + small(x1, 211, `x: ${say(v.sigma_x)}, y: ${say(v.sigma_y)}`, "middle") + small(x1, 228, `shear: ${say(v.tau_xy, "MPa")}`, "middle");
  },
  says(v) {
    const c = circle(v);
    return c.r < 1e-9 ? "The stress is the same in every direction of this plane, so there is no shear to get rid of." : `Within this plane, the shear stress is greatest at 45° from these faces: ${say(c.r, "MPa")}, half of the difference between the two principal stresses.`;
  },
  guesses: [
    { ask: "Add shear to a bar that is pulled with 100 MPa. Does the greatest normal stress stay at 100 MPa?", from: { sigma_x: 100, sigma_y: 0, tau_xy: 0 }, to: { sigma_x: 100, sigma_y: 0, tau_xy: 60 }, tell: "It rises to 128 MPa, in a slanted direction. Shear also makes another direction squeezed, here by 28 MPa." },
    { ask: "A sheet is pulled equally in both directions, with 80 MPa. How large is the shear stress on a slanted face?", from: { sigma_x: 80, sigma_y: 0, tau_xy: 0 }, to: { sigma_x: 80, sigma_y: 80, tau_xy: 0 }, tell: "None, on any face in this plane. Shear comes from the difference between the principal stresses, and here there is none." },
    { ask: "Pull one way with 80 MPa and press the other way with 80 MPa. Is the shear stress zero again, because the two cancel?", from: { sigma_x: 80, sigma_y: 80, tau_xy: 0 }, to: { sigma_x: 80, sigma_y: -80, tau_xy: 0 }, tell: "It is as large as the pull itself: 80 MPa. Pulling and pressing work together here, because the difference between them counts." },
  ],
};

// ---------- a cube pressed or pulled from three sides ----------
/** Strains along x, y and z: stresses in MPa, modulus in GPa. */
export const strains = ({ E, nu, sigma_x: X, sigma_y: Y, sigma_z: Z }: Values): P3 => [X - nu * (Y + Z), Y - nu * (X + Z), Z - nu * (X + Y)].map((q) => q / (E * 1000)) as P3;
type P3 = [number, number, number];
const cube: Live = {
  id: "press-cube", entries: ["generalised-hookes-law"], title: "Squeeze a cube from three sides", w: 360, h: 240,
  caption: "A cube of plastic, drawn at a slant: x to the right, y upwards, z towards you. The dashed outline is the cube without any stress. All changes of its size are drawn 25 times larger. Brown arrows pull or press on the faces.",
  controls: [
    { s: "sigma_x", name: "stress along x (pull is positive)", unit: "MPa", min: -20, max: 20, step: 1, start: 0 },
    { s: "sigma_y", name: "stress along y", unit: "MPa", min: -20, max: 20, step: 1, start: 20 },
    { s: "sigma_z", name: "stress along z", unit: "MPa", min: -20, max: 20, step: 1, start: 0 },
    { s: "nu", name: "Poisson's ratio of the material", unit: "", min: 0, max: 0.5, step: 0.01, start: 0.38 },
    { s: "E", name: "elastic modulus of the material", unit: "GPa", min: 2, max: 10, step: 0.1, start: 3, more: true },
  ],
  finds: { "generalised-hookes-law": (v) => strains(v)[0] },
  draw(v) {
    const cx = 172, cy = 128, S = 76, e = strains(v), put = (h: P3): ((x: number, y: number, z: number) => P) => (x, y, z) => [cx + (x * h[0] - z * h[2] * 0.42) * S * 0.5, cy - (y * h[1] - z * h[2] * 0.36) * S * 0.5], old = put([1, 1, 1]), now = put(e.map((q) => 1 + 25 * q) as P3);
    const face = (f: typeof old, cls: string): string => [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[1, -1, 1], [1, 1, 1], [1, 1, -1], [1, -1, -1]]].map((q) => area(q.map(([x, y, z]) => f(x, y, z)), cls)).join("");
    const push = (d: P3, sig: number, name: string): string => {
      const L = Math.abs(sig) * 2.1 + 2; if (Math.abs(sig) < 0.5) return "";
      return [1, -1].map((s) => { const [x, y] = now(d[0] * s, d[1] * s, d[2] * s), ux = (d[0] - 0.42 * 1.3 * d[2]) * s, uy = (-d[1] + 0.36 * 1.3 * d[2]) * s, a: P = [x + ux * 5, y + uy * 5], b: P = [x + ux * (L + 5), y + uy * (L + 5)]; if (d[2] && s < 0) return ""; return (sig > 0 ? arrow(...a, ...b, "pp-b pp-thick", 9) : arrow(...b, ...a, "pp-b pp-thick", 9)) + (s > 0 ? text(b[0] + ux * 11, b[1] + uy * 11 + 5, name, "middle", "pp-small pp-on") : ""); }).join("");
    };
    const row = (i: number): string => small(352, 24 + i * 18, `${"xyz"[i]}: ${e[i] > 0 ? "+" : ""}${pct(e[i], 2)}`, "end");
    return face(now, "pp-block") + face(old, "pp-line pp-dash") + push([1, 0, 0], v.sigma_x, "x") + push([0, 1, 0], v.sigma_y, "y") + push([0, 0, 1], v.sigma_z, "z") + small(8, 24, "change of size") + row(0) + row(1) + row(2);
  },
  says(v) {
    const e = strains(v), V = e[0] + e[1] + e[2], none = !v.sigma_x && !v.sigma_y && !v.sigma_z;
    return none ? "Without stress the cube keeps its shape and size." : e.every((q) => Math.abs(q) < 1e-9) ? "Along every direction, what one pair of forces does is undone by the other two pairs." : Math.abs(V) < 1e-7 ? "The volume stays the same: what the cube loses in one direction it gains in the others." : `The volume ${V > 0 ? "grows" : "shrinks"} by about ${pct(Math.abs(V), 2)}.`;
  },
  guesses: [
    { ask: "Nothing pulls or presses along x. Press on the top and the bottom. Does the width stay as it is?", from: { sigma_x: 0, sigma_y: 0, sigma_z: 0, nu: 0.38, E: 3 }, to: { sigma_x: 0, sigma_y: -20, sigma_z: 0, nu: 0.38, E: 3 }, tell: "No, the cube gets wider, by 38% of what it loses in height. That share is Poisson's ratio." },
    { ask: "Press on all sides alike. Then change to a material with Poisson's ratio 0.5. How much does the cube shrink?", from: { sigma_x: -20, sigma_y: -20, sigma_z: -20, nu: 0.38, E: 3 }, to: { sigma_x: -20, sigma_y: -20, sigma_z: -20, nu: 0.5, E: 3 }, tell: "Not at all. Each push shortens one side and lengthens the other two by half as much, so three equal pushes cancel. Such a material can change its shape but not its volume." },
    { ask: "Pull along x, then pull just as hard along y as well. Does x get longer still?", from: { sigma_x: 20, sigma_y: 0, sigma_z: 0, nu: 0.38, E: 3 }, to: { sigma_x: 20, sigma_y: 20, sigma_z: 0, nu: 0.38, E: 3 }, tell: "No, it gets shorter again. The pull along y takes back 38% of the stretch along x." },
  ],
};

// ---------- a bar that is loaded and warmed ----------
/** The two changes in length in mm: load in kN, area in mm², modulus in GPa, length in m. */
export const twoWays = ({ F, L, A, E, alpha, Delta_T }: Values): { pull: number; warm: number } => ({ pull: (F * L * 1000) / (A * E), warm: alpha * Delta_T * L * 1000 });
const warm: Live = {
  id: "warm-bar", entries: ["axial-deformation-with-temperature"], title: "Warm a bar, then push it back", w: 360, h: 226, unit: "mm", keeps: true,
  caption: "The right end of a metal bar, seen closely; the wall on the left holds the other end. All changes in length are drawn 10 times larger than real. The green dashed line is where the end was at first. Below: the change from the load, the change from the temperature, added to it, and the sum.",
  controls: [
    { s: "Delta_T", name: "change in temperature", unit: "K", min: -50, max: 60, step: 1, start: 50 },
    { s: "F", name: "load along the bar (a push is negative)", unit: "kN", min: -60, max: 60, step: 1, start: 0 },
    { s: "L", name: "length of the bar", unit: "m", min: 1, max: 5, step: 0.1, start: 4 },
    { s: "A", name: "area of the cross-section", unit: "mm^2", min: 500, max: 2000, step: 10, start: 500, more: true },
    { s: "E", name: "elastic modulus", unit: "GPa", min: 100, max: 200, step: 5, start: 200, more: true },
    { s: "alpha", name: "expansion of the material", unit: "1/K", min: 1e-5, max: 2e-5, step: 1e-6, start: 1.2e-5, more: true },
  ],
  finds: { "axial-deformation-with-temperature": (v) => twoWays(v).pull + twoWays(v).warm },
  draw(v, _t, kept) {
    const k = 10, x0 = 170, y = 60, q = twoWays(v), a = x0 + q.pull * k, b = a + q.warm * k;
    let s = box(0, 24, 14, 72) + line(14, 24, 14, 96, "pp-ground") + box(14, y - 16, b - 14, 32) + area([[28, y - 20], [36, y - 20], [32, y], [38, y + 20], [30, y + 20], [24, y]], "pp-nut") + line(x0, 20, x0, 206, "pp-c pp-dash");
    if (kept) { const w = twoWays(kept), e = x0 + (w.pull + w.warm) * k; s += line(e, y - 24, e, y + 24, "pp-ground pp-kept"); }
    const go = (from: number, to: number, Y: number, cls: string): string => (Math.abs(to - from) < 1.5 ? line(from, Y - 5, from, Y + 5, cls) : arrow(from, Y, to, Y, cls, Math.min(9, Math.abs(to - from) * 0.7)));
    if (Math.abs(v.F) > 0.5) { const f = Math.abs(v.F) * 0.55 + 8; s += v.F > 0 ? arrow(b, y, b + f, y, "pp-b pp-thick", 9) : arrow(b + f, y, b, y, "pp-b pp-thick", 9); }
    const row = (Y: number, name: string, val: number): string => small(8, Y + 4, name) + small(352, Y + 4, tidy(val, "mm"), "end");
    s += row(126, "load", q.pull) + row(156, "warmth", q.warm) + row(186, "together", q.pull + q.warm) + line(a, 128, a, 154, "pp-thin pp-dots") + line(b, 158, b, 184, "pp-thin pp-dots");
    return s + go(x0, a, 126, "pp-b pp-thick") + go(a, b, 156, "pp-a pp-thick") + go(x0, b, 186, "pp-line") + small(x0, 221, "end of the bar at first", "middle");
  },
  says(v) {
    const F = -v.alpha * v.Delta_T * v.A * v.E;
    return v.Delta_T === 0 ? "Without a change in temperature, only the load changes the length." : `To keep the ${v.Delta_T > 0 ? "warmed" : "cooled"} bar at its first length, it takes a ${F < 0 ? "push" : "pull"} of ${say(Math.abs(F), "kN")}, however long the bar is.`;
  },
  guesses: [
    { ask: "The bar is warmed by 50 K. Push with 60 kN to bring its end back. Does it work?", from: { F: 0, L: 4, A: 500, E: 200, alpha: 1.2e-5, Delta_T: 50 }, to: { F: -60, L: 4, A: 500, E: 200, alpha: 1.2e-5, Delta_T: 50 }, tell: "Yes, exactly. That is the weight of about 6 tonnes, for a bar about 22 mm square: a bar that cannot expand presses very hard on what holds it." },
    { ask: "A bar half as long expands half as much. Does it take half the push to hold it?", from: { F: -60, L: 4, A: 500, E: 200, alpha: 1.2e-5, Delta_T: 50 }, to: { F: -60, L: 2, A: 500, E: 200, alpha: 1.2e-5, Delta_T: 50 }, tell: "No, it takes the same push. The shorter bar expands less, but it is also harder to shorten by the same amount." },
  ],
};

// ---------- fibres in a softer material ----------
export const parts = ({ V_f, E_f, E_m }: Values): { fibres: number; matrix: number } => ({ fibres: V_f * E_f, matrix: (1 - V_f) * E_m });
const fibres: Live = {
  id: "fibres", entries: ["composite-stiffness-along"], title: "Put stiff fibres into a soft material", w: 360, h: 210, unit: "GPa", keeps: true,
  caption: "Left: the end of a bar that is pulled along its fibres; the fibres (blue) fill the right share of the area. Right: the stiffness of the bar as the sum of two parts, on one scale. Fibres and matrix stretch by the same amount, so the parts are also their shares of the load.",
  controls: [
    { s: "V_f", name: "share of the volume that is fibres", unit: "", min: 0, max: 0.7, step: 0.01, start: 0.5 },
    { s: "E_f", name: "elastic modulus of the fibres", unit: "GPa", min: 50, max: 400, step: 5, start: 200 },
    { s: "E_m", name: "elastic modulus of the matrix", unit: "GPa", min: 1, max: 20, step: 0.5, start: 4 },
  ],
  finds: { "composite-stiffness-along": (v) => parts(v).fibres + parts(v).matrix },
  draw(v, _t, kept) {
    const x = 16, y = 26, S = 132, a = S / 6, r = a * Math.sqrt(v.V_f / Math.PI), k = 0.56, x0 = 176, q = parts(v), all = q.fibres + q.matrix;
    let s = box(x, y, S, S);
    if (r > 0.3) for (let i = 0; i < 36; i++) s += dot(x + ((i % 6) + 0.5) * a, y + (Math.floor(i / 6) + 0.5) * a, r, "pp-dense");
    s += small(x0, 48, "stiffness of the bar") + box(x0, 58, q.fibres * k, 26, "pp-dense") + box(x0 + q.fibres * k, 58, Math.max(1, q.matrix * k), 26, "pp-b pp-full") + line(x0, 92, x0 + 300 * k, 92, "pp-line") + [0, 100, 200, 300].map((g) => line(x0 + g * k, 92, x0 + g * k, 97, "pp-line") + small(x0 + g * k, 112, say(g), "middle")).join("");
    if (kept) { const w = parts(kept), e = x0 + (w.fibres + w.matrix) * k; s += line(e, 52, e, 90, "pp-ground pp-kept"); }
    return s + small(x + S / 2, 180, `${pct(v.V_f)} fibres`, "middle") + small(x0, 146, `${pct(q.fibres / all)} from the fibres`) + small(x0, 166, `${pct(q.matrix / all)} from the matrix`);
  },
  says: (v) => { const q = parts(v), f = q.fibres / (q.fibres + q.matrix); return v.V_f === 0 ? "Without fibres, this is the plain matrix." : `The fibres take up ${pct(v.V_f)} of the bar and carry ${pct(f)} of a pull along them. Across the fibres, this formula does not hold.`; },
  guesses: [
    { ask: "Leave only one tenth of the bar as fibres. Do they carry a tenth of the load?", from: { V_f: 0.5, E_f: 200, E_m: 4 }, to: { V_f: 0.1, E_f: 200, E_m: 4 }, tell: "They still carry 85% of it. All parts stretch alike, and for the same stretch a stiff fibre needs far more force." },
    { ask: "Use a matrix twice as stiff. How much stiffer does the bar get?", from: { V_f: 0.5, E_f: 200, E_m: 4 }, to: { V_f: 0.5, E_f: 200, E_m: 8 }, tell: "By 2% only. Along the fibres, the fibres decide. The matrix holds them together." },
  ],
};

// ---------- a ball on a flat plate ----------
/** Radius of the contact spot in mm (load in N, radius in mm, modulus in GPa), and the mean pressure in it in MPa. */
export const spot = ({ F, R_star, E_star }: Values): number => Math.cbrt((3 * F * R_star) / (4 * E_star * 1000));
export const pressIn = (v: Values): number => v.F / (Math.PI * spot(v) ** 2);
const ball: Live = {
  id: "ball-spot", entries: ["hertz-contact-radius"], title: "Press a ball on a plate", w: 360, h: 234, unit: "mm", keeps: true,
  caption: "Left: the ball on a flat plate, at a scale that shows its size. Right: the round spot where they touch, seen from above and enlarged 45 times more than the ball. For a ball on a flat plate, the effective radius is the radius of the ball. Both stay elastic, and there is no friction.",
  controls: [
    { s: "F", name: "force on the ball", unit: "N", min: 10, max: 500, step: 5, start: 60 },
    { s: "R_star", name: "effective radius", unit: "mm", min: 10, max: 50, step: 1, start: 30 },
    { s: "E_star", name: "effective modulus of the pair", unit: "GPa", min: 50, max: 120, step: 1, start: 100 },
  ],
  finds: { "hertz-contact-radius": spot },
  draw(v, _t, kept) {
    const k = 1.8, a = spot(v), y = 186, x = 100, R = v.R_star * k, S = 45 * k, cx = 282, cy = 104;
    let s = box(8, y, 184, 14) + clip("ball", 0, 0, 200, y, dot(x, y - R, R, "pp-glass") + dot(x, y - R, R, "pp-line")) + arrow(x, Math.max(6, y - R - 34 - v.F * 0.09), x, y - R, "pp-b pp-thick", 9) + small(x + 9, y - R - 12, sym("F"));
    s += box(cx - 68, cy - 68, 136, 136) + dot(cx, cy, a * S, "pp-a") + dot(cx, cy, a * S, "pp-area") + (kept ? dot(cx, cy, spot(kept) * S, "pp-thin pp-kept") : "");
    return s + ruler(cx - S / 4, 202, S / 2, "0.5 mm") + small(cx, 24, "where they touch", "middle") + ruler(16, 227, 20 * k, "20 mm");
  },
  says: (v) => `The spot is ${say(2 * spot(v), "mm")} wide. The mean pressure in it is ${say(pressIn(v), "MPa")}.`,
  guesses: [
    { ask: "Press 8 times as hard. Is the spot 8 times as wide?", from: { F: 60, R_star: 30, E_star: 100 }, to: { F: 480, R_star: 30, E_star: 100 }, tell: "Only twice as wide. Its area is 4 times as large, so the mean pressure rises only 2 times." },
    { ask: "Take a ball of half the radius. What happens under it?", from: { F: 480, R_star: 40, E_star: 100 }, to: { F: 480, R_star: 20, E_star: 100 }, tell: "The spot is 21% narrower, and the mean pressure rises by 59%. A sharper curve concentrates the load." },
  ],
};

// ---------- a hundred brittle pieces ----------
export const whole = ({ sigma, sigma_0, m, V, V_0 }: Values): number => Math.exp(-((sigma / sigma_0) ** m) * (V / V_0));
const mix = (i: number): number => { const x = Math.sin(i * 12.9898 + 4) * 43758.5453; return x - Math.floor(x); }; // a fixed shuffle
export const ORDER = range(0, 99, 99).map((_, i, all) => all.filter((j) => mix(j) < mix(i)).length); // how many pieces are weaker than each
const brittle: Live = {
  id: "brittle-pieces", entries: ["weibull-survival"], title: "Pull on a hundred brittle rods", w: 360, h: 240, keeps: true,
  caption: "A hundred rods of the same brittle material, each pulled with the same stress. The broken ones have a gap. The rods differ only by chance, and the drawing shows the number expected, rounded to whole rods. A rod with a larger volume is drawn larger.",
  controls: [
    { s: "sigma", name: "stress in each rod", unit: "MPa", min: 0, max: 120, step: 1, start: 80 },
    { s: "V", name: "volume of each rod", unit: "cm^3", min: 1, max: 8, step: 0.1, start: 1 },
    { s: "m", name: "Weibull modulus (large: all rods nearly equal)", unit: "", min: 3, max: 20, step: 1, start: 10 },
    { s: "sigma_0", name: "stress at which 37% of rods of the reference volume still hold", unit: "MPa", min: 80, max: 120, step: 1, start: 100, more: true },
    { s: "V_0", name: "reference volume", unit: "cm^3", min: 1, max: 1, step: 1, start: 1, more: true },
  ],
  finds: { "weibull-survival": whole },
  draw(v, _t, kept) {
    const gone = 100 - Math.round(100 * whole(v)), f = Math.cbrt(v.V / 8), w = 29 * f, h = 11 * f;
    let s = "";
    for (let i = 0; i < 100; i++) {
      const x = 24.5 + (i % 10) * 34.5, y = 14 + Math.floor(i / 10) * 20.5;
      s += ORDER[i] < gone ? `<g class="pp-faint">${box(x - w / 2 - 1, y - h / 2, w / 2 - 1, h) + box(x + 2, y - h / 2, w / 2 - 1, h)}</g>` : box(x - w / 2, y - h / 2, w, h, "pp-a pp-full");
    }
    return s + small(8, 232, `${100 - gone} of 100 still whole`) + (kept ? small(352, 232, `before: ${Math.round(100 * whole(kept))}`, "end") : "");
  },
  says(v) {
    const half = v.sigma_0 * (Math.LN2 * (v.V_0 / v.V)) ** (1 / v.m);
    return v.sigma === 0 ? "Without stress, every rod holds." : `Half of such rods would break at ${say(half, "MPa")}. How strong a single rod is cannot be told beforehand, only its chance to hold.`;
  },
  guesses: [
    { ask: "Take rods of the same material with 8 times the volume, under the same stress. Do as many hold?", from: { sigma: 80, V: 1, m: 10, sigma_0: 100, V_0: 1 }, to: { sigma: 80, V: 8, m: 10, sigma_0: 100, V_0: 1 }, tell: "No: 42 instead of 90. A larger piece is more likely to contain a bad flaw, and the weakest place decides." },
    { ask: "Raise the stress by a quarter. How many more break?", from: { sigma: 80, V: 1, m: 10, sigma_0: 100, V_0: 1 }, to: { sigma: 100, V: 1, m: 10, sigma_0: 100, V_0: 1 }, tell: "Before, 10 of 100 were broken. Now 63 are. The stress counts to the tenth power here." },
    { ask: "At 80 MPa, make the rods more alike: raise the Weibull modulus from 5 to 20. Good or bad?", from: { sigma: 80, V: 1, m: 5, sigma_0: 100, V_0: 1 }, to: { sigma: 80, V: 1, m: 20, sigma_0: 100, V_0: 1 }, tell: "Good, as long as the stress stays below 100 MPa, at which 37% of these rods hold: 99 hold instead of 72. Few rods are now much weaker than the others." },
  ],
};

// ---------- a machine on a shaking floor ----------
/** How many times as far the mass moves as the floor, and how far it lags behind (radians). */
export const passedOn = ({ zeta, r }: Values): { X: number; lag: number } => {
  const a = 1, b = 2 * zeta * r, c = 1 - r * r, d = c * c + b * b, re = (a * c + b * b) / d, im = (b * c - a * b) / d;
  return { X: Math.hypot(re, im), lag: -Math.atan2(im, re) };
};
const floor: Live = {
  id: "shaking-floor", entries: ["displacement-transmissibility"], title: "Shake the floor under a machine", w: 360, h: 226, unit: "mm", moves: true, keeps: true,
  caption: "A mass on a spring and a damper, standing on a floor that shakes up and down. Both movements are drawn on one scale, which is larger than that of the machine. Without the damper, the mass on its spring would swing once in 2 seconds. Right: the last 4 seconds of both. The dashed lines mark how far the mass moves.",
  controls: [
    { s: "r", name: "frequency of the shaking, compared with that of the mass", unit: "", min: 0.1, max: 4, step: 0.01, start: 1 },
    { s: "zeta", name: "damping ratio", unit: "", min: 0.15, max: 1, step: 0.01, start: 0.2 },
    { s: "Y", name: "how far the floor moves to each side", unit: "mm", min: 1, max: 5, step: 0.1, start: 4 },
  ],
  still: 0.5,
  finds: { "displacement-transmissibility": (v) => v.Y * passedOn(v).X },
  draw(v, t, kept) {
    const k = 2.4, q = passedOn(v), w = Math.PI * v.r, fl = (s: number): number => 172 - v.Y * k * Math.sin(w * s), ma = (s: number): number => 68 - v.Y * q.X * k * Math.sin(w * s - q.lag), F = fl(t), Y = ma(t) + 16, x0 = 172, x1 = 340, at = (x: number): number => t - ((x1 - x) / (x1 - x0)) * 4, A = v.Y * q.X * k;
    const zig = path([[46, Y], [46, Y + 6], ...range(0, 10, 10).slice(1, -1).map((i): P => [46 + (i % 2 ? 9 : -9), Y + 6 + ((F - Y - 12) * i) / 10]), [46, F - 6], [46, F]], "pp-line");
    let s = box(10, F, 130, 12) + zig + line(104, F, 104, (F + Y) / 2 + 12, "pp-line") + path([[93, (F + Y) / 2 - 10], [93, (F + Y) / 2 + 12], [115, (F + Y) / 2 + 12], [115, (F + Y) / 2 - 10]], "pp-line") + line(104, Y, 104, (F + Y) / 2 - 2, "pp-line") + line(94, (F + Y) / 2 - 2, 114, (F + Y) / 2 - 2, "pp-line") + box(26, Y - 32, 98, 32) + text(75, Y - 11, "mass");
    s += line(x0, 68 - A, x1, 68 - A, "pp-a pp-dash pp-faint") + line(x0, 68 + A, x1, 68 + A, "pp-a pp-dash pp-faint");
    if (kept) { const B = kept.Y * passedOn(kept).X * k; s += line(x0, 68 - B, x1, 68 - B, "pp-thin pp-kept") + line(x0, 68 + B, x1, 68 + B, "pp-thin pp-kept"); }
    s += curve(x0, x1, (x) => ma(at(x)), "pp-a", 200) + curve(x0, x1, (x) => fl(at(x)), "pp-b", 200) + dot(x1, ma(t), 4, "pp-a pp-full") + dot(x1, F, 4, "pp-b pp-full");
    return s + small(256, 212, "floor", "middle") + small(256, 134, "mass", "middle") + small(75, 212, "floor", "middle");
  },
  says(v) {
    const q = passedOn(v).X;
    return v.r < 0.3 ? "The floor moves slowly, and the mass goes along with it." : q > 1.02 ? `The mass moves ${times(q)} as far as the floor. Springs under it make things worse here.` : q < 0.98 ? `Only ${pct(q)} of the movement gets through to the mass.` : "The mass moves about as far as the floor.";
  },
  guesses: [
    { ask: "The floor shakes in the rhythm of the mass. Now let it shake 3 times as fast. Does the mass shake harder?", from: { r: 1, zeta: 0.2, Y: 4 }, to: { r: 3, zeta: 0.2, Y: 4 }, tell: "No, it almost comes to rest: 19% of the movement gets through instead of 269%. The mass cannot follow such fast shaking." },
    { ask: "More damping must be better. Try it while the floor shakes 3 times as fast as the mass would.", from: { r: 3, zeta: 0.15, Y: 4 }, to: { r: 3, zeta: 1, Y: 4 }, tell: "It is worse: 61% gets through instead of 17%. A strong damper is almost a stiff link, and passes on fast shaking." },
    { ask: "Is there a rhythm at which the damping makes no difference? Try 1.41, the square root of 2, and change the damping.", from: { r: 1.41, zeta: 0.15, Y: 4 }, to: { r: 1.41, zeta: 1, Y: 4 }, tell: "This is it: the mass moves as far as the floor, with weak or strong damping. For steady shaking, damping helps below it and harms above it." },
  ],
};

// ---------- a ruler at the edge of a desk ----------
export const hum = ({ c_B, kappa, L, N_n }: Values): number => (Math.PI / 8) * ((c_B * kappa * 1e-3) / (L * L)) * N_n ** 2;
/** Shape of the slowest swing of a bar that is clamped at one end, 1 at the tip. */
export const bowed = (u: number, N = 1.1937): number => { const b = (N * Math.PI) / 2, q = (Math.cosh(b) + Math.cos(b)) / (Math.sinh(b) + Math.sin(b)), f = (z: number): number => Math.cosh(z) - Math.cos(z) - q * (Math.sinh(z) - Math.sin(z)); return f(b * u) / f(b); };
const twang: Live = {
  id: "ruler", entries: ["cantilever-bar-frequencies"], title: "Twang a ruler on the edge of a desk", w: 360, h: 220, unit: "Hz", moves: true, keeps: true,
  caption: "Top: a flat ruler, held on a desk and plucked at its free end, 40 times slower than real. Its length is to scale. How far it swings is not given by the formula. Bottom: the movement of its tip during one tenth of a real second. Only the slowest way of swinging is shown, and nothing damps it.",
  controls: [
    { s: "L", name: "length that sticks out", unit: "m", min: 0.1, max: 0.3, step: 0.005, start: 0.2 },
    { s: "kappa", name: "radius of gyration of the cross-section", unit: "mm", min: 0.2, max: 0.5, step: 0.01, start: 0.3 },
    { s: "c_B", name: "speed of sound along the ruler", unit: "m/s", min: 3000, max: 5500, step: 50, start: 5000, more: true },
    { s: "N_n", name: "number of the mode (the slowest)", unit: "", min: 1.1937, max: 1.1937, step: 0.0001, start: 1.1937, more: true },
  ],
  still: 0,
  finds: { "cantilever-bar-frequencies": hum },
  draw(v, t, kept) {
    const x0 = 78, y = 66, k = 860, f = hum(v), a = 26 * Math.cos((TAU * f * t) / 40), y1 = 172, X = 62, W = 290, at = (A: number, L = v.L): P[] => range(0, 1, 30).map((u): P => [x0 + u * L * k, y - A * bowed(u)]);
    let s = box(0, y + 3, x0, 48) + line(16, y, x0, y, "pp-a pp-thick") + box(30, y - 18, 34, 16);
    if (kept) s += path(at(0, kept.L), "pp-thin pp-kept") + line(x0 + kept.L * k, y - 26, x0 + kept.L * k, y + 26, "pp-thin pp-kept");
    s += path([...at(26), ...at(-26).reverse()], "pp-a pp-faint") + path(at(a), "pp-a pp-thick");
    s += line(X, y1, X + W, y1, "pp-thin") + curve(X, X + W, (x) => y1 - 18 * Math.cos((TAU * f * (x - X) * 0.1) / W), "pp-b", 500) + small(6, y1 + 5, "tip") + line(X, y1 + 24, X + W, y1 + 24, "pp-line") + line(X, y1 + 20, X, y1 + 28, "pp-line") + line(X + W, y1 + 20, X + W, y1 + 28, "pp-line");
    return s + small(X + W / 2, y1 + 41, "0.1 s", "middle") + small(x0 + 6, y + 48, `${say(v.L * 100, "cm")} free`);
  },
  says: (v) => `A flat ruler with this radius of gyration is ${say(v.kappa * Math.sqrt(12), "mm", 2)} thick. Its tip swings ${say(hum(v) * 0.1, "", 2) === "1" ? "about once" : times(hum(v) * 0.1, 2)} in a tenth of a second.`,
  guesses: [
    { ask: "Pull the ruler back so that only half the length sticks out. Does it swing twice as fast?", from: { L: 0.2, kappa: 0.3, c_B: 5000, N_n: 1.1937 }, to: { L: 0.1, kappa: 0.3, c_B: 5000, N_n: 1.1937 }, tell: "4 times as fast. The length counts squared, unlike a string, where half the length gives only twice the frequency." },
    { ask: "Take a ruler of the same material, twice as thick. It is stiffer but also heavier. Does it swing faster?", from: { L: 0.2, kappa: 0.25, c_B: 5000, N_n: 1.1937 }, to: { L: 0.2, kappa: 0.5, c_B: 5000, N_n: 1.1937 }, tell: "Twice as fast. It has twice the mass but 8 times the stiffness in bending, and the frequency follows the square root of their ratio." },
  ],
};

// ---------- atoms in a row, joined by springs ----------
export const C = { e: 1.602176634e-19, h: 6.62607015e-34, m_e: 9.1093837139e-31, eps0: 8.8541878188e-12, u: 1.66053906892e-27 };
/** Angular frequency in rad/s: spring constant in N/m, mass in u, wave number in rad/nm, distance in nm. */
export const chainOf = ({ c_1, M, k, a }: Values): number => Math.sqrt((4 * c_1) / (M * C.u)) * Math.abs(Math.sin((k * a) / 2));
const SLOWER = 1e13;
const chain: Live = {
  id: "atom-chain", entries: ["atom-chain-frequency"], title: "Send a wave along a row of atoms", w: 360, h: 210, moves: true,
  caption: "A row of atoms joined by springs, 10 million million times slower than real. The distances along the row are to scale. The atoms are drawn moving up and down so that the wave can be seen; the formula also holds for movement along the row. The thin line is the wave with the chosen wave number. The brown dashed line is the longest wave that passes through the same atoms.",
  controls: [
    { s: "k", name: "wave number", unit: "rad/nm", min: 0, max: 25, step: 0.1, start: 4 },
    { s: "a", name: "distance between neighbours", unit: "nm", min: 0.2, max: 0.5, step: 0.01, start: 0.25 },
    { s: "M", name: "mass of an atom", unit: "u", min: 10, max: 100, step: 1, start: 25 },
    { s: "c_1", name: "stiffness of the springs", unit: "N/m", min: 5, max: 40, step: 1, start: 20 },
  ],
  still: 0,
  finds: { "atom-chain-frequency": chainOf },
  draw(v, t) {
    const px = 200, y = 84, A = 30, d = v.a * px, w = chainOf(v), edge = Math.PI / v.a, long = v.k - 2 * edge * Math.round(v.k / (2 * edge)), at = (q: number, x: number): number => y - A * Math.cos((q * x) / px - (w * t) / SLOWER), N = Math.floor(330 / d), x0 = 180 - (N * d) / 2;
    const pts = range(0, N, N).map((i): P => [x0 + i * d, at(v.k, i * d)]);
    let s = line(6, y, 354, y, "pp-thin pp-dots") + curve(6, 354, (x) => at(v.k, x - x0), "pp-a pp-faint", 348) + (v.k > edge * 1.001 ? curve(6, 354, (x) => at(long, x - x0), "pp-b pp-dash", 174) : "");
    for (let i = 0; i < N; i++) { const [p, q] = [pts[i], pts[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; s += path([p, ...range(0, 8, 8).slice(1, -1).map((j): P => { const z = 9 + ((L - 18) * j) / 8, o = j % 2 ? 4 : -4; return [p[0] + ux * z - uy * o, p[1] + uy * z + ux * o]; }), q], "pp-line"); }
    s += pts.map(([x, Y]) => dot(x, Y, 5 + v.M * 0.03, "pp-a pp-full")).join("");
    const f = Math.abs(Math.sin((v.k * v.a) / 2));
    return s + ruler(16, 160, 0.5 * px, "0.5 nm") + small(8, 198, `frequency: ${pct(f)} of the highest possible`) + box(150, 150, 200, 10, "pp-line") + box(150, 150, 200 * f, 10, "pp-a pp-full");
  },
  says(v) {
    const edge = Math.PI / v.a, q = v.k / edge;
    return v.k === 0 ? "All atoms move together. No spring is stretched, so nothing pulls them back, and the frequency is zero." : q > 1.001 ? `Beyond ${say(edge, "rad/nm")} nothing new comes: the same atoms make the same movement as in a longer wave.` : q > 0.97 ? "Neighbours move in nearly opposite ways, so the springs are worked almost as hard as they can be. The frequency is at, or just below, the highest that this row allows." : `The wave is ${say(TAU / v.k, "nm")} long, which is ${times(TAU / v.k / v.a)} the distance between neighbours. The shortest useful wave is 2 distances long.`;
  },
  guesses: [
    { ask: "Raise the wave number to twice as much. Does the frequency double too?", from: { k: 6, a: 0.25, M: 25, c_1: 20 }, to: { k: 12, a: 0.25, M: 25, c_1: 20 }, tell: "It rises by only 46%. For long waves it would double, but here the waves are almost as short as the row allows." },
    { ask: "Make the wave as short as the distance between two atoms. How fast do they swing?", from: { k: 12.5, a: 0.25, M: 25, c_1: 20 }, to: { k: 25, a: 0.25, M: 25, c_1: 20 }, tell: "Hardly at all: every atom sits at the same place of the wave, so they all move together, as if there were no wave." },
    { ask: "Use atoms 4 times as heavy. What happens?", from: { k: 8, a: 0.25, M: 20, c_1: 20 }, to: { k: 8, a: 0.25, M: 80, c_1: 20 }, tell: "The frequency halves. The same springs have more mass to turn round, and the mass stands under a square root." },
  ],
};

// ---------- two kinds of atoms in turn ----------
/** The two angular frequencies in rad/s, and how far each kind of atom moves in them. */
export function pairs({ c_1, M_1, M_2, k, a }: Values): { w: number; u: P }[] {
  const A = M_1 * C.u, B = M_2 * C.u, m = 1 / A + 1 / B, z = (k * a) / 2, root = c_1 * Math.sqrt(Math.max(0, m * m - (4 / (A * B)) * Math.sin(z) ** 2));
  return [c_1 * m + root, Math.max(0, c_1 * m - root)].map((q, i) => {
    const p: P = [2 * c_1 * Math.cos(z), 2 * c_1 - A * q], o: P = [2 * c_1 - B * q, 2 * c_1 * Math.cos(z)], best = Math.hypot(...p) > Math.hypot(...o) ? p : o, L = Math.max(Math.abs(best[0]), Math.abs(best[1]));
    return { w: Math.sqrt(q), u: L < 1e-6 * c_1 ? (i ? [0, 1] : [1, 0]) as P : [best[0] / L, best[1] / L] as P };
  });
}
const twoKinds: Live = {
  id: "two-atoms", entries: ["two-atom-chain-optical", "two-atom-chain-acoustic"], title: "Two kinds of atoms, two ways to swing", w: 360, h: 236, moves: true,
  caption: "One row of atoms, shown twice, 10 million million times slower than real. Navy and brown atoms take turns, with equal springs (not drawn) between neighbours. Top: the optical vibration. Bottom: the acoustic one, with the same wave number. The atoms are drawn moving up and down so that it can be seen. The size of the movement is not given by the formula, but the ratio between the two kinds is right.",
  controls: [
    { s: "k", name: "wave number", unit: "rad/nm", min: 0.1, max: 12, step: 0.1, start: 2 },
    { s: "M_1", name: "mass of a navy atom", unit: "u", min: 10, max: 60, step: 1, start: 20 },
    { s: "M_2", name: "mass of a brown atom", unit: "u", min: 10, max: 60, step: 1, start: 40 },
    { s: "c_1", name: "stiffness of the springs", unit: "N/m", min: 5, max: 40, step: 1, start: 20, more: true },
    { s: "a", name: "distance between two atoms of the same kind", unit: "nm", min: 0.4, max: 0.6, step: 0.01, start: 0.5, more: true },
  ],
  still: 0,
  finds: { "two-atom-chain-optical": (v) => pairs(v)[0].w, "two-atom-chain-acoustic": (v) => pairs(v)[1].w },
  draw(v, t) {
    const px = 130, d = (v.a * px) / 2, N = Math.floor(320 / d), x0 = 180 - (N * d) / 2;
    return pairs(v).map(({ w, u }, i) => {
      const y = 70 + i * 112, pts = range(0, N, N).map((j): P => [x0 + j * d, y - 24 * u[j % 2] * Math.cos((v.k * j * d) / px - (w * t) / SLOWER)]);
      return small(8, y - 42, i ? "acoustic" : "optical") + small(352, y - 42, say(w, "rad/s"), "end") + line(8, y, 352, y, "pp-thin pp-dots") + path(pts, "pp-thin") + pts.map(([x, Y], j) => dot(x, Y, 3 + Math.cbrt(j % 2 ? v.M_2 : v.M_1) * 1.4, j % 2 ? "pp-b pp-full" : "pp-a pp-full")).join("");
    }).join("");
  },
  says(v) {
    const [o, s] = pairs(v), edge = Math.PI / v.a, long = Math.abs(v.k - 2 * edge * Math.round(v.k / (2 * edge))), least = Math.max(...[o, s].map(({ u }) => Math.min(Math.abs(u[0]), Math.abs(u[1]))));
    if (long < 0.35 && v.k > edge) return "This short wave moves the atoms as a very long one would. Below, neighbours move almost together. Above, the two kinds move against each other.";
    return v.k < 0.35 ? "The wave is very long. Below, neighbours move almost together and the springs hardly pull. Above, the two kinds move against each other." : Math.abs(v.k / edge - 1) < 0.03 ? (v.M_1 === v.M_2 ? `With equal masses the two vibrations meet, at ${say(edge, "rad/nm")}: it is really a row with one kind of atom.` : least > 0.25 ? "The two masses do not differ much, so the two frequencies come close to each other here." : "Here the two vibrations are closest, or nearly so, and in each mostly one kind of atom moves. Between the two frequencies, no wave can run through the row.") : `The optical vibration is ${times(o.w / s.w)} as fast as the acoustic one.`;
  },
  guesses: [
    { ask: "Make the wave very long: turn the wave number down to 0.1. Do both vibrations die out?", from: { k: 3, M_1: 20, M_2: 40, c_1: 20, a: 0.5 }, to: { k: 0.1, M_1: 20, M_2: 40, c_1: 20, a: 0.5 }, tell: "Only the acoustic one gets very slow. In the optical one the two kinds still swing against each other, and the springs between them pull. It is even faster than before." },
    { ask: "Raise the wave number to 6.3 rad/nm. Which atoms move in each row?", from: { k: 2, M_1: 20, M_2: 40, c_1: 20, a: 0.5 }, to: { k: 6.3, M_1: 20, M_2: 40, c_1: 20, a: 0.5 }, tell: "In the optical row almost only the light atoms, in the acoustic one almost only the heavy ones. The others stay nearly at rest." },
    { ask: "At this wave number, make both kinds equally heavy. What happens to the gap between the two frequencies?", from: { k: 6.3, M_1: 20, M_2: 40, c_1: 20, a: 0.5 }, to: { k: 6.3, M_1: 20, M_2: 20, c_1: 20, a: 0.5 }, tell: "It closes, but for a hair. The gap comes only from the difference between the two masses." },
  ],
};

// ---------- the energy of an ion in a crystal ----------
/** Potential energy in eV, distances in nm. */
export const ionEnergy = ({ alpha, r_0, r, n }: Values): number => -((alpha * C.e) / (4 * Math.PI * C.eps0 * r_0 * 1e-9)) * (r_0 / r - (r_0 / r) ** n / n);
const WELL = { x: 206, y: 50, w: 142, a: 0.25, b: 0.6, k: 16 };
const wellX = (r: number): number => WELL.x + ((r - WELL.a) / (WELL.b - WELL.a)) * WELL.w, wellY = (U: number): number => WELL.y - U * WELL.k;
const crystal: Live = {
  id: "ion-well", entries: ["ionic-crystal-energy"], title: "Squeeze a crystal, or pull it apart", w: 360, h: 236, unit: "eV",
  caption: "Left: one layer of a crystal of positive and negative ions, to scale. The size of the circles means nothing. Right: the energy of one ion against the distance between neighbours. The dot is the crystal as it is drawn; the dashed line marks the distance with the lowest energy. All distances in the crystal change together.",
  controls: [
    { s: "r", name: "distance between neighbours", unit: "nm", min: 0.25, max: 0.6, step: 0.005, start: 0.36 },
    { s: "r_0", name: "distance with the lowest energy", unit: "nm", min: 0.25, max: 0.32, step: 0.005, start: 0.28 },
    { s: "n", name: "repulsion constant", unit: "", min: 6, max: 12, step: 0.05, start: 8, marks: [["Table salt (NaCl)", 8], ["Potassium chloride (KCl)", 11.5], ["Caesium chloride (CsCl)", 9.15]] },
    { s: "alpha", name: "Madelung constant", unit: "", min: 1.74, max: 1.77, step: 0.0001, start: 1.7476, more: true, marks: [["Table salt (NaCl)", 1.7476]] },
  ],
  finds: { "ionic-crystal-energy": ionEnergy },
  draw(v) {
    const { x, y, w } = WELL, cx = 86, cy = 100, d = v.r * 125, U = ionEnergy(v), low = ionEnergy({ ...v, r: v.r_0 });
    let ions = "";
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const p = (i + j) % 2 === 0, X = cx + i * d, Y = cy + j * d; if (X > 0 && X < 172 && Y > 14 && Y < 186) ions += dot(X, Y, 11, p ? "pp-block" : "pp-glass") + dot(X, Y, 11, i || j ? "pp-line" : "pp-a") + text(X, Y + 5, p ? "+" : "−"); }
    let s = clip("ions", 6, 20, 160, 160, ions) + box(6, 20, 160, 160, "pp-frame") + line(x, y, x + w, y, "pp-thin") + line(x, 20, x, 204, "pp-thin") + [0, -4, -8].map((q) => line(x - 4, wellY(q), x, wellY(q), "pp-line") + small(x - 7, wellY(q) + 5, say(q), "end")).join("") + small(x + 6, 17, "eV");
    s += clip("well", x, 20, w, 184, curve(x, x + w, (X) => Math.max(-400, wellY(ionEnergy({ ...v, r: WELL.a + ((X - x) / w) * (WELL.b - WELL.a) }))), "pp-a", 160)) + line(wellX(v.r_0), wellY(low), wellX(v.r_0), 204, "pp-c pp-dash") + [0.3, 0.4, 0.5, 0.6].map((q) => line(wellX(q), 204, wellX(q), 208, "pp-line") + small(wellX(q), 223, `${say(q)}`, "middle")).join("") + line(x, 204, x + w, 204, "pp-thin");
    return s + dot(wellX(v.r), Math.max(30, wellY(U)), 6, "pp-b pp-full") + (wellY(U) < 30 ? small(wellX(v.r) + 12, 34, "off the scale") : "") + small(x + w, 235, "nm", "end") + small(cx, 200, `neighbours ${say(v.r, "nm")} apart`, "middle");
  },
  says(v) {
    const U = ionEnergy(v), low = ionEnergy({ ...v, r: v.r_0 }), q = v.r / v.r_0;
    return Math.abs(q - 1) < 0.001 ? `This is ${Math.abs(q - 1) < 1e-9 ? "" : "almost "}the bottom of the well. To pull the whole crystal apart takes ${say(-low, "eV")} for each pair of ions, one positive and one negative.` : `The ions are ${q < 1 ? "too close, and push each other apart" : "too far apart, and pull each other back"}. The energy of an ion is ${say(U - low, "eV")} above the lowest value.`;
  },
  guesses: [
    { ask: "From rest, pull neighbours 0.03 nm further apart, or press them 0.03 nm closer. Which costs more energy? Here is the squeeze.", from: { r: 0.31, r_0: 0.28, n: 8, alpha: 1.7476 }, to: { r: 0.25, r_0: 0.28, n: 8, alpha: 1.7476 }, tell: "The squeeze: it raises the energy of an ion by 0.58 eV, the pull only by 0.24 eV. When ions come too close, their repulsion grows very steeply." },
    { ask: "Pull the crystal until all distances have doubled. Are the ions free of each other?", from: { r: 0.28, r_0: 0.28, n: 8, alpha: 1.7476 }, to: { r: 0.56, r_0: 0.28, n: 8, alpha: 1.7476 }, tell: "Far from it: 57% of the energy that binds them is still there. The electric pull fades only with one divided by the distance." },
  ],
};

// ---------- electrons fill a metal ----------
/** Fermi energy in eV: the level at which all electrons have a place, two in each state. Volume in cm³. */
export const seaLevel = ({ N, V }: Values): number => ((C.h ** 2 / (8 * C.m_e)) * ((3 * N) / (Math.PI * V * 1e-6)) ** (2 / 3)) / C.e;
export const fastest = (E: number): number => Math.sqrt((2 * E * C.e) / C.m_e); // m/s
const sea: Live = {
  id: "electron-sea", entries: ["fermi-energy"], title: "Fill a metal with electrons", w: 360, h: 236, unit: "eV", keeps: true, beyond: ["fermi-energy"],
  caption: "A vessel for electrons. Its width at each height shows how many electrons find a place at that energy, for the chosen volume of metal. It is filled from the bottom, at absolute zero, so the shaded area is the number of electrons and its surface is the Fermi energy. The electrons are treated as free. The scale stays the same.",
  controls: [
    { s: "N", name: "number of free electrons", unit: "", min: 2e22, max: 1.6e23, step: 1e21, start: 8e22 },
    { s: "V", name: "volume of the metal", unit: "cm^3", min: 1, max: 4, step: 0.1, start: 1 },
  ],
  finds: { "fermi-energy": seaLevel },
  draw(v, _t, kept) {
    const cx = 196, y = 212, k = 15.5, top = 12.2, half = (E: number, V = v.V): number => 11 * V * Math.sqrt(E), E = seaLevel(v), rows = range(0, 1, 50).map((u) => u * u);
    const wallOf = (V: number, h: number): P[] => [...rows.slice().reverse().map((u): P => [cx - half(h * u, V), y - h * u * k]), ...rows.map((u): P => [cx + half(h * u, V), y - h * u * k])];
    let s = area(wallOf(v.V, E)) + path(wallOf(v.V, top), "pp-line") + line(40, y, 40, y - 12 * k, "pp-thin") + [0, 4, 8, 12].map((q) => line(36, y - q * k, 40, y - q * k, "pp-line") + small(32, y - q * k + 5, say(q), "end")).join("") + small(46, 20, "eV");
    if (kept) { const O = seaLevel(kept); s += path(wallOf(kept.V, top), "pp-thin pp-kept") + line(44, y - O * k, 352, y - O * k, "pp-thin pp-kept"); }
    s += line(cx - half(E), y - E * k, cx + half(E), y - E * k, "pp-a pp-thick") + line(44, y - E * k, cx - half(E), y - E * k, "pp-a pp-dots");
    return s + small(cx, 230, `${say(v.N / v.V)} electrons in each cm³`, "middle") + small(48, y - E * k - 6, sym("E", "F"));
  },
  says: (v) => `Even at absolute zero, the electrons at the top level would move at ${say(fastest(seaLevel(v)) / 1000, "km/s", 2)}: all lower places are taken.`,
  guesses: [
    { ask: "Take twice as much of the same metal: twice the volume, twice the electrons. Is the Fermi energy higher?", from: { N: 8e22, V: 1 }, to: { N: 1.6e23, V: 2 }, tell: "No, it is the same. The vessel has become twice as wide, so twice the electrons fill it to the same height. Only their number in each cubic centimetre counts." },
    { ask: "Now put twice the electrons into the same volume. Does the level double?", from: { N: 8e22, V: 1 }, to: { N: 1.6e23, V: 1 }, tell: "It rises by 59%. Higher up the vessel is wider, so there is room for more electrons in each step." },
  ],
};

// ---------- where p-type meets n-type ----------
/** Width of the zone in nm on both sides: densities in 1/cm³. */
export const zone = ({ epsilon_r, V_D, n_A, n_D }: Values): { n: number; p: number } => { const d = Math.sqrt(((2 * epsilon_r * C.eps0 * V_D) / C.e) * (n_A / n_D / ((n_A + n_D) * 1e6))) * 1e9; return { n: d, p: (d * n_D) / n_A }; };
const junction: Live = {
  id: "empty-zone", entries: ["depletion-width-n-side"], title: "Dope the two sides of a junction", w: 360, h: 236, unit: "nm", keeps: true,
  caption: "Top: a p-type and an n-type semiconductor in contact, to scale across. In the white zone no electrons or holes are left to move. Bottom: the charge that stays behind there, bound to the atoms: negative on the p-type side, positive on the n-type side. The height is the charge in each volume, so each area is the whole charge of its side.",
  controls: [
    { s: "n_D", name: "donor atoms on the n-type side", unit: "1/cm^3", min: 1e16, max: 1e17, step: 1e15, start: 2e16 },
    { s: "n_A", name: "acceptor atoms on the p-type side", unit: "1/cm^3", min: 1e16, max: 1e17, step: 1e15, start: 4e16 },
    { s: "V_D", name: "built-in voltage", unit: "V", min: 0.4, max: 1, step: 0.05, start: 0.7 },
    { s: "epsilon_r", name: "dielectric constant of the semiconductor", unit: "", min: 8, max: 16, step: 0.1, start: 12, more: true },
  ],
  finds: { "depletion-width-n-side": (v) => zone(v).n },
  draw(v, _t, kept) {
    const cx = 180, k = 0.4, q = zone(v), y = 152, h = 5e-16, L = cx - q.p * k, R = cx + q.n * k;
    let s = box(8, 26, 172, 50) + box(180, 26, 172, 50, "pp-glass") + box(L, 26, R - L, 50, "pp-nut") + line(8, 26, 352, 26, "pp-line") + line(8, 76, 352, 76, "pp-line") + line(cx, 20, cx, 82, "pp-c pp-dash");
    s += small(8, 17, "p-type") + small(352, 17, "n-type", "end") + line(8, y, 352, y, "pp-thin") + box(L, y, cx - L, v.n_A * h, "pp-area") + box(cx, y - v.n_D * h, R - cx, v.n_D * h, "pp-area-b") + path([[L, y], [L, y + v.n_A * h], [cx, y + v.n_A * h], [cx, y - v.n_D * h], [R, y - v.n_D * h], [R, y]], "pp-line");
    if (kept) { const o = zone(kept); s += path([[cx - o.p * k, y], [cx - o.p * k, y + kept.n_A * h], [cx, y + kept.n_A * h], [cx, y - kept.n_D * h], [cx + o.n * k, y - kept.n_D * h], [cx + o.n * k, y]], "pp-thin pp-kept"); }
    s += small(352, 97, `positive: ${say(q.n, "nm")} wide`, "end") + small(8, 226, `negative: ${say(q.p, "nm")} wide`);
    return s + ruler(290, 226, 100 * k, "100 nm");
  },
  says(v) {
    const q = zone(v);
    return `The zone is ${say(q.n + q.p, "nm")} wide in all. ${Math.abs(q.n / q.p - 1) < 1e-9 ? "Both sides are doped alike, so it reaches equally far into both." : `It reaches further into the ${q.n > q.p ? "n" : "p"}-type side, which is doped less strongly, because both parts of the zone hold the same amount of charge.`}`;
  },
  guesses: [
    { ask: "Dope the p-type side 5 times as strongly. On which side does the zone get wider?", from: { n_D: 2e16, n_A: 2e16, V_D: 0.7, epsilon_r: 12 }, to: { n_D: 2e16, n_A: 1e17, V_D: 0.7, epsilon_r: 12 }, tell: "On the other one, the n-type side, by 29%. On the p-type side it shrinks to about a quarter: a thin layer there now holds enough charge." },
    { ask: "Double the built-in voltage, all else the same. Does the zone become twice as wide?", from: { n_D: 2e16, n_A: 4e16, V_D: 0.5, epsilon_r: 12 }, to: { n_D: 2e16, n_A: 4e16, V_D: 1, epsilon_r: 12 }, tell: "Only 41% wider. A wider zone holds more charge and has more room for its field, so the voltage grows with the square of the width." },
  ],
};
export const STRUCTURES = [plank, roundBar, shifted, bend, strip, board, middle, even, hollow, twist, gearSpeed, gearTorque, vessel, column, ends, slant, turnSquare, noShear, cube, warm, fibres, ball, brittle, floor, twang, chain, twoKinds, crystal, sea, junction];
