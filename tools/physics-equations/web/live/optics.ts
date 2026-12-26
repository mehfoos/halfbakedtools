// Adjustable drawings of optics: light at a surface, mirrors and lenses, interference, and beams.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, span, sym, text } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { colour } from "./light.ts";
import { TAU, clip, curve, toEdge, type P } from "./parts.ts";

const W = 360, H = 240;
const NS: [string, number][] = [["Air", 1.000293], ["Water", 1.333], ["Crown glass", 1.52], ["Diamond", 2.419]];
/** A clear material, darker for a higher refractive index. */
const matter = (x: number, y: number, w: number, h: number, k: number): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" class="pp-dense" fill-opacity="${(Math.max(0, (k - 1) / 1.5) * 0.42).toFixed(3)}"/>`;
/** A ray with its arrowhead at the share q of the way. */
const ray = (x1: number, y1: number, x2: number, y2: number, cls: string, q = 0.55): string => line(x1, y1, x2, y2, cls) + arrow(x1 + (x2 - x1) * (q - 0.02), y1 + (y2 - y1) * (q - 0.02), x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, cls.replace(/ pp-(dash|dots|kept)/g, ""), 10);
const index = (s: string, i: string, name: string, x = 1, y = 2.5, start = 1.52, marks = NS): Control => ({ s: `${s}_${i}`, name, unit: "", min: x, max: y, step: 0.01, start, ...(marks.length ? { marks } : {}) });
/** The name of an angle between the vertical and a line at the angle q beside it; a narrow angle has its name on the other side. */
const angleName = (cx: number, cy: number, r: number, q: number, way: number, up: number, label: string): string => { const u = q < 0.5 ? -0.3 : q / 2; return text(cx + way * r * Math.sin(u), cy + up * r * Math.cos(u) + 5, label, "middle", "pp-on"); };
const upright = (x: number, y: number, h: number, cls: string): string => arrow(x, y, x, y - h, cls, Math.min(9, Math.abs(h) * 0.5));
/** A share in percent: never "100%" for what is a little less, and tiny shares without powers of ten. */
export const share = (p: number, sig = 2): string => { const s = say(p, "", sig); return p > 100 - 1e-7 ? "100%" : p < 1e-9 ? "0%" : s === "100" ? "nearly 100%" : p < 0.1 ? "less than 0.1%" : `${s}%`; };
const big = (s: string): string => s[0].toUpperCase() + s.slice(1);
/** "2.4 times as tall as", but in words where the two are alike or nearly so. */
const times = (q: number, what: string, sig: number): string => (Math.abs(q - 1) < 1e-9 ? `just as ${what} as` : say(q, "", sig) === "1" ? `about as ${what} as` : `${say(q, "", sig)} times as ${what} as`);
/** How many bright lines there are on each side: the last one must leave at less than 90°, or it runs along the slits and reaches no screen. */
export const linesUpTo = (d: number, lambda: number): number => Math.ceil((d * 1000) / lambda - 1e-9) - 1;

// ---------- a race of light ----------
const C0 = 299792.458; // km/s
export const crossing = (k: number): number => (1e-3 / C0) * 1e9 * k; // nanoseconds for a metre in a material of index k
const LANE = { x: 24, w: 300 };
const race: Live = {
  id: "race", entries: ["refractive-index"], title: "Race light against light", w: W, h: 200, unit: "km/s", moves: true, keeps: true,
  caption: "Two flashes start together: one in a vacuum (top), one in a material (bottom). The track is 1 metre long. A darker shade means a higher refractive index. Played a thousand million times slower than real, so a second of play is one nanosecond.",
  controls: [{ s: "n", name: "refractive index of the material", unit: "", min: 1, max: 2.5, step: 0.01, start: 1.52, marks: NS }],
  still: 3.3,
  finds: { "refractive-index": (v) => C0 / v.n },
  draw(v, t, kept) {
    const { x, w } = LANE, now = t % (Math.max(crossing(v.n), kept ? crossing(kept.n) : 0) + 1), at = (k: number): number => x + w * Math.min(1, now / crossing(k));
    const flash = (y: number, k: number, cls: string): string => line(x, y, at(k), y, `${cls} pp-faint`) + dot(at(k), y, 6.5, `${cls} pp-full`);
    let s = text(x, 22, "vacuum", "start") + text(x + w, 22, `${Math.min(now, 99).toFixed(1)} ns after the start`, "end", "pp-small") + box(x, 32, w, 34, "pp-frame") + flash(49, 1, "pp-b");
    s += text(x, 98, `material, ${sym("n")} = ${say(v.n, "", 4)}`, "start") + matter(x, 108, w, 34, v.n) + box(x, 108, w, 34, "pp-frame") + flash(125, v.n, "pp-a");
    if (kept) s += line(at(kept.n), 104, at(kept.n), 146, "pp-line pp-kept");
    s += line(x, 160, x + w, 160, "pp-line");
    for (const q of [0, 0.25, 0.5, 0.75, 1]) s += line(x + q * w, 156, x + q * w, 164, "pp-line") + text(x + q * w, 181, q === 1 ? "1 m" : q ? `${q * 100} cm` : "0", "middle", "pp-small");
    return s;
  },
  says(v) {
    if (v.n < 1.0005) return `The material hardly slows light, if at all: as far as this drawing can show, both flashes arrive together, after ${say(crossing(v.n), "ns")}.`;
    return `While light in a vacuum covers the whole metre, light in this material covers ${say(100 / v.n, "cm")}. It needs ${say(crossing(v.n), "ns")} for the metre instead of ${say(crossing(1), "ns")}.`;
  },
  guesses: [
    { ask: "Fill the lower track with water. How far does light get there in the time of a metre in a vacuum?", from: { n: 1 }, to: { n: 1.333 }, tell: "75 cm. The index says how many times slower light is, and 1 divided by 1.333 is 0.75." },
    { ask: "Swap the water for diamond. Is light still faster than 100 000 km/s?", from: { n: 1.333 }, to: { n: 2.419 }, tell: "Yes: about 124 000 km/s. That is 41% of its speed in a vacuum, and far less than the 225 000 km/s in water." },
  ],
};

// ---------- a wave in a material ----------
export const inside = ({ lambda, n: k }: Values): number => lambda / k;
const slab: Live = {
  id: "slab", entries: ["wavelength-in-medium"], title: "Squeeze the wave", w: W, h: 200, unit: "nm", moves: true, keeps: true,
  caption: "A light wave goes from a vacuum through a slab of a clear material and out again. The slab is 1400 nm thick. The bars below show one wavelength outside and one inside, on the same scale. Played about a million billion times slower than real. The small part of the light that each surface reflects is left out.",
  controls: [
    { s: "n", name: "refractive index of the slab", unit: "", min: 1, max: 2.5, step: 0.01, start: 1.52, marks: NS },
    { s: "lambda", name: "wavelength in a vacuum", unit: "nm", min: 400, max: 700, step: 5, start: 600 },
  ],
  finds: { "wavelength-in-medium": inside },
  draw(v, t, kept) {
    const [a, b] = [110, 250], y = 70, ph = (x: number): number => ((Math.min(x, a) + Math.max(0, x - b) + v.n * Math.max(0, Math.min(x, b) - a)) * 10) / v.lambda;
    // an equal number of waves passes everywhere in each second
    let s = matter(a, 18, b - a, 104, v.n) + box(a, 18, b - a, 104, "pp-frame") + curve(0, W, (x) => y - 32 * Math.cos(TAU * (ph(x) - t * (240 / v.lambda))), "pp-a", 360);
    s += text(55, 14, "vacuum", "middle", "pp-small") + text(180, 14, "material", "middle", "pp-small") + text(305, 14, "vacuum", "middle", "pp-small");
    const bar = (yy: number, L: number, cls: string, name: string): string => line(a, yy, a + L / 10, yy, `${cls} pp-thick`) + line(a, yy - 5, a, yy + 5, "pp-line") + line(a + L / 10, yy - 5, a + L / 10, yy + 5, "pp-line") + text(a - 10, yy + 5, name, "end", "pp-small") + text(a + L / 10 + 10, yy + 5, say(L, "nm"), "start", "pp-small");
    s += bar(148, v.lambda, "pp-b", "outside") + bar(176, inside(v), "pp-a", "inside");
    if (kept) s += line(a, 188, a + inside(kept) / 10, 188, "pp-line pp-kept");
    return s;
  },
  says(v) {
    if (v.n < 1.0005) return "The index is that of a vacuum, or so close to it that no change can be seen.";
    return `${say(1400 / v.lambda, "", 3)} waves would fill the slab if it were empty; now ${say(1400 / inside(v), "", 3)} do. Behind it the light has its old wavelength again.`;
  },
  guesses: [
    { ask: "Send red light of 650 nm into water. Its wavelength shrinks to the one that blue-green light has in a vacuum. Does it turn blue-green?", from: { n: 1, lambda: 650 }, to: { n: 1.333, lambda: 650 }, tell: "No. Inside, the wavelength is 488 nm, but as many waves pass in each second as before. Colour goes with that number, the frequency, and it does not change." },
    { ask: "Raise the index from 1.25 to 2.5. What does the wavelength do?", from: { n: 1.25, lambda: 600 }, to: { n: 2.5, lambda: 600 }, tell: "It halves, from 480 to 240 nm. Light is half as fast, so it moves half as far during one swing." },
  ],
};

// ---------- in and out at the same angle ----------
const bounce: Live = {
  id: "bounce", entries: ["law-of-reflection"], title: "Aim at the mirror", w: W, h: 200, unit: "deg", moves: false, keeps: true,
  caption: "A ray of light (blue) meets a smooth, flat mirror and leaves again (brown). The dashed line is the perpendicular to the mirror, and both angles are measured from it. The thin line is where the ray would go without the mirror.",
  controls: [{ s: "theta_i", name: "angle of incidence", unit: "deg", min: 0, max: 89, step: 1, start: 40 }],
  finds: { "law-of-reflection": (v) => { const d: P = [Math.sin(v.theta_i * DEG), Math.cos(v.theta_i * DEG)]; return Math.atan2(d[0], d[1]) / DEG; } }, // the mirror turns only the part of the direction that points into it
  draw(v, _t, kept) {
    const cx = 180, cy = 150, a = v.theta_i * DEG, out = (q: number, up = -1): P => toEdge(cx, cy, Math.sin(q), up * Math.cos(q), W, H - 40), [ix, iy] = [2 * cx - out(a)[0], out(a)[1]];
    let s = line(cx, 8, cx, cy, "pp-thin pp-dash") + line(cx, cy, ...out(a, 1), "pp-thin");
    for (let x = 6; x < W; x += 12) s += line(x, cy + 2, x - 6, cy + 9, "pp-thin");
    s += line(0, cy, W, cy, "pp-ground");
    if (kept) { const q = kept.theta_i * DEG, [x, y] = out(q); s += line(cx, cy, x, y, "pp-kept") + line(cx, cy, 2 * cx - x, y, "pp-kept"); }
    s += ray(ix, iy, cx, cy, "pp-a pp-thick", 0.45) + ray(cx, cy, ...out(a), "pp-b pp-thick", 0.55);
    if (a > 0.05) s += arc(cx, cy, 40, 90 * DEG, 90 * DEG + a, "pp-c") + arc(cx, cy, 40, 90 * DEG - a, 90 * DEG, "pp-c") + angleName(cx, cy, 58, a, -1, -1, sym("θ", "i")) + angleName(cx, cy, 58, a, 1, -1, sym("θ", "r"));
    return s;
  },
  says(v) {
    if (v.theta_i < 1e-9) return "The ray arrives along the perpendicular and goes straight back the way it came.";
    return `The ray makes ${say(90 - v.theta_i, "deg")} with the mirror itself. The mirror has turned it by ${say(180 - 2 * v.theta_i, "deg")} from its old direction.`;
  },
  handle: { at: (v) => [180 - 125 * Math.sin(v.theta_i * DEG), 150 - 125 * Math.cos(v.theta_i * DEG)], drag: (x, y) => ({ theta_i: Math.atan2(Math.max(0, 180 - x), Math.max(0, 150 - y)) / DEG }) },
  guesses: [
    { ask: "Tilt the arriving ray by 10° more. By how much does the angle between the two rays grow?", from: { theta_i: 30 }, to: { theta_i: 40 }, tell: "By 20°, from 60° to 80°. Each of the two rays moves 10° away from the perpendicular." },
    { ask: "A ray comes in at only 15° to the mirror itself. What is the angle in the formula?", from: { theta_i: 15 }, to: { theta_i: 75 }, tell: "75°, because the formula measures from the perpendicular. The mirror then turns the ray by only 30°." },
  ],
};

// ---------- light that cannot get out ----------
export const critical = ({ n_1, n_2 }: Values): number => Math.asin(n_2 / n_1) / DEG; // NaN if there is none
const trapped: Live = {
  id: "trapped", entries: ["critical-angle"], title: "Light that cannot get out", w: W, h: H, unit: "deg", moves: false, keeps: true,
  caption: "A small lamp shines upwards inside a material, with a ray every 10°. Blue rays get out through the surface; dashed green rays are reflected back in. The brown rays meet the surface at the critical angle and would run along it. The weaker reflections of the blue rays are not drawn.",
  controls: [
    index("n", "1", "index of the material with the lamp", 1.3, 2.5, 1.33, NS.slice(1)),
    index("n", "2", "index of the material above", 1, 1.6, 1, NS.slice(0, 3)),
  ],
  finds: { "critical-angle": critical },
  draw(v, _t, kept) {
    const x0 = 180, y0 = 214, y = 104, at = (a: number): number => x0 + (y0 - y) * Math.tan(a), c = critical(v) * DEG;
    let s = matter(0, 0, W, y, v.n_2) + matter(0, y, W, H - y, v.n_1);
    if (!Number.isNaN(c)) s += area([[x0, y0], [Math.min(at(c), 9999), y], [Math.max(-9999, 2 * x0 - at(c)), y]], "pp-area");
    s += line(0, y, W, y, "pp-line") + line(x0, 8, x0, y0, "pp-thin pp-dash");
    for (let d = -80; d <= 80; d += 10) {
      const a = d * DEG, x = at(a), q = Math.asin((v.n_1 * Math.sin(a)) / v.n_2);
      if (Number.isNaN(q)) s += line(x0, y0, x, y, "pp-c pp-dash") + line(x, y, x + (y0 - y) * Math.tan(a) * 2, y + 2 * (y0 - y), "pp-c pp-dash");
      else s += line(x0, y0, x, y, "pp-front") + line(x, y, x + 400 * Math.sin(q), y - 400 * Math.cos(q), "pp-front");
    }
    if (kept) { const q = critical(kept) * DEG; if (!Number.isNaN(q)) for (const w of [-1, 1]) s += line(x0, y0, x0 + w * (at(q) - x0), y, "pp-line pp-kept"); }
    if (!Number.isNaN(c)) { const L = Math.min(9999, at(c) - x0); for (const w of [-1, 1]) s += line(x0, y0, x0 + w * L, y, "pp-b pp-thick") + line(x0 + w * L, y, x0 + w * 9999, y, "pp-b pp-thick"); s += arc(x0, y0, 44, 90 * DEG - c, 90 * DEG, "pp-c pp-thick"); }
    s = clip("trapped", 0, 0, W, H, s) + dot(x0, y0, 6, "pp-b pp-full");
    if (!Number.isNaN(c)) s += text(x0 + 60 * Math.sin(c / 2), y0 - 60 * Math.cos(c / 2) + 5, sym("θ", "c"), "middle", "pp-on");
    return s + text(8, 20, `${sym("n", "2")} = ${say(v.n_2, "", 4)}`, "start", "pp-on") + text(8, 232, `${sym("n", "1")} = ${say(v.n_1, "", 4)}`, "start", "pp-on");
  },
  says(v) {
    const c = critical(v);
    if (Number.isNaN(c)) return "Light goes into the higher index here, and then there is no critical angle: at any angle some of it gets through.";
    if (Math.abs(v.n_1 - v.n_2) < 1e-9) return "The two indices are equal, so nothing bends and every ray goes straight on.";
    return `Only rays within ${say(c, "deg")} of the perpendicular get out. All that comes at a flatter angle is reflected back in, as if by a perfect mirror.`;
  },
  guesses: [
    { ask: "Swap the water for diamond. Can more rays get out, or fewer?", from: { n_1: 1.333, n_2: 1 }, to: { n_1: 2.419, n_2: 1 }, tell: "Fewer: the critical angle drops from 48.6° to 24.4°. The higher the index inside, the narrower the cone that gets out." },
    { ask: "Put water instead of air on top of glass. Does that help the light to get out?", from: { n_1: 1.52, n_2: 1 }, to: { n_1: 1.52, n_2: 1.333 }, tell: "Yes. The critical angle rises from 41° to 61°, because only the ratio of the two indices counts, and it is now closer to 1." },
    { ask: "Now put glass on top of water. What is the critical angle?", from: { n_1: 1.333, n_2: 1 }, to: { n_1: 1.333, n_2: 1.52 }, tell: "There is none. The formula would need the inverse sine of 1.14, and no angle has a sine above 1. Total reflection happens only on the way to a lower index." },
  ],
};

// ---------- a polarising filter ----------
export const passed = ({ I_0, theta }: Values): number => I_0 * Math.cos(theta * DEG) ** 2;
const MAL = { x: 180, y: 92, r: 58 };
const malus: Live = {
  id: "malus", entries: ["malus-law"], title: "Turn the filter", w: W, h: H, unit: "W/m^2", moves: false, keeps: true,
  caption: "Seen along the beam. Left: the light swings straight up and down. Middle: a filter whose axis (brown) you can turn; it passes only the part of the swing along its axis. Right: what comes out. The arrows are the electric field, the bars the intensity, each on one scale. The filter is taken as perfect.",
  controls: [
    { s: "theta", name: "angle of the filter", unit: "deg", min: 0, max: 90, step: 1, start: 30 },
    { s: "I_0", name: "intensity before the filter", unit: "W/m^2", min: 0.1, max: 2, step: 0.1, start: 1 },
  ],
  finds: { "malus-law": passed },
  draw(v, _t, kept) {
    const { x, y, r } = MAL, a = v.theta * DEG, u: P = [Math.sin(a), -Math.cos(a)], E = 46 * Math.sqrt(v.I_0 / 1.2), c = Math.cos(a);
    const swing = (cx: number, L: number, d: P, cls: string): string => (L < 3 ? dot(cx, y, 2.5, `${cls} pp-full`) : arrow(cx, y, cx + d[0] * L, y + d[1] * L, cls, Math.min(10, L * 0.6)) + arrow(cx, y, cx - d[0] * L, y - d[1] * L, cls, Math.min(10, L * 0.6)));
    let s = dot(x, y, r, "pp-block");
    for (const q of range(-48, 48, 8)) { const h = Math.sqrt(r * r - q * q) - 2; s += line(x - u[1] * q + u[0] * h, y + u[0] * q + u[1] * h, x - u[1] * q - u[0] * h, y + u[0] * q - u[1] * h, q ? "pp-thin" : "pp-b pp-thick"); }
    s += line(x, y - r - 14, x, y, "pp-line pp-dash") + (a > 0.1 ? arc(x, y, 34, 90 * DEG - a, 90 * DEG, "pp-c pp-thick") : "") + (a > 0.35 ? text(x + 46 * Math.sin(a / 2), y - 46 * Math.cos(a / 2) + 5, sym("θ"), "middle", "pp-on") : "");
    s += swing(48, E, [0, -1], "pp-a pp-thick") + swing(306, E * c, u, "pp-b pp-thick") + arrow(76, y, 108, y, "pp-thin", 7);
    const B = 180, bars = (yy: number, I: number, cls: string, name: string): string => text(8, yy + 13, name, "start", "pp-small") + `<rect x="62" y="${yy}" width="${n(I * 110)}" height="16" class="${cls} pp-full"/>` + text(62 + I * 110 + 6, yy + 13, say(I < 1e-9 ? 0 : I, "W/m^2"), "start", "pp-small pp-on");
    if (kept) s += line(62 + passed(kept) * 110, B + 46, 62 + passed(kept) * 110, B + 57, "pp-line pp-kept");
    return s + bars(B, v.I_0, "pp-a", "before") + bars(B + 28, passed(v), "pp-b", "after");
  },
  says(v) {
    const c = Math.cos(v.theta * DEG);
    if (v.theta > 90 - 1e-9) return "The filter stands across the swing: nothing of it lies along the axis, so no light gets through.";
    if (v.theta < 1e-9) return "The filter stands along the swing and lets all of this light through.";
    return `The field shrinks to ${share(c * 100, 3)} and the intensity, which goes with the square of the field, to ${share(c * c * 100, 3)}.`;
  },
  handle: { at: (v) => [MAL.x + MAL.r * Math.sin(v.theta * DEG), MAL.y - MAL.r * Math.cos(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: Math.min(90, Math.max(0, Math.atan2(x - MAL.x, MAL.y - y) / DEG)) }) },
  guesses: [
    { ask: "Turn the filter by 30°, a third of the way to fully crossed. How much light is lost?", from: { theta: 0, I_0: 1 }, to: { theta: 30, I_0: 1 }, tell: "Only a quarter. Near 0° the cosine hardly changes, so small turns cost little light." },
    { ask: "Now 60°, two thirds of the way. How much is left?", from: { theta: 30, I_0: 1 }, to: { theta: 60, I_0: 1 }, tell: "A quarter. The field is halved, and half of a half is a quarter." },
    { ask: "At which angle does half of this light get through?", from: { theta: 0, I_0: 1 }, to: { theta: 45, I_0: 1 }, tell: "At 45°. The field is then 71% as large as before, and the square of 0.71 is a half." },
  ],
};

// ---------- glare without one of its swings ----------
export const brewster = ({ n_1, n_2 }: Values): number => Math.atan(n_2 / n_1) / DEG;
/** The share of the light that swings along the surface which is reflected at Brewster's angle. */
export const glare = ({ n_1, n_2 }: Values): number => ((n_1 ** 2 - n_2 ** 2) / (n_1 ** 2 + n_2 ** 2)) ** 2;
const polar: Live = {
  id: "brewster", entries: ["brewsters-angle"], title: "The angle that sorts the light", w: W, h: H, unit: "deg", moves: false, keeps: true,
  caption: "Ordinary light meets a surface at Brewster's angle. A dot is light that swings in and out of the page, along the surface; a bar is light that swings in the plane of the page. The reflected ray has only dots. A darker shade means a higher index. The marks show which swings are there, not how strong they are.",
  controls: [index("n", "1", "index above, where the light comes from", 1, 2.5, 1), index("n", "2", "index below", 1, 2.5, 1.52)],
  finds: { "brewsters-angle": brewster },
  draw(v, _t, kept) {
    const x = 180, y = 118, a = brewster(v) * DEG, d1: P = [Math.sin(a), Math.cos(a)], d2: P = [Math.sin(a), -Math.cos(a)], d3: P = [Math.cos(a), Math.sin(a)], same = Math.abs(v.n_1 - v.n_2) < 1e-9;
    const marks = (sgn: number, d: P, us: number[], kinds: string): string => us.map((u, i) => { const px = x + sgn * d[0] * u, py = y + sgn * d[1] * u; return kinds[i % kinds.length] === "b" ? line(px - d[1] * 9, py + d[0] * 9, px + d[1] * 9, py - d[0] * 9, "pp-b pp-thick") : dot(px, py, 4, "pp-a pp-full"); }).join("");
    let s = matter(0, 0, W, y, v.n_1) + matter(0, y, W, H - y, v.n_2) + line(0, y, W, y, "pp-line") + line(x, 10, x, H - 10, "pp-thin pp-dash");
    if (kept) { const q = brewster(kept) * DEG; s += line(x - 112 * Math.sin(q), y - 112 * Math.cos(q), x, y, "pp-line pp-kept") + line(x, y, x + 112 * Math.cos(q), y + 112 * Math.sin(q), "pp-line pp-kept"); }
    s += arrow(x - d1[0] * 116, y - d1[1] * 116, x, y, "pp-line") + arrow(x, y, x + d3[0] * 112, y + d3[1] * 112, "pp-line") + marks(-1, d1, [50, 64, 78, 92, 106], "db") + marks(1, d3, [44, 58, 72, 86], "db");
    if (!same) s += arrow(x, y, x + d2[0] * 116, y + d2[1] * 116, "pp-line") + marks(1, d2, [50, 68, 86], "d") + path([[x + d2[0] * 14, y + d2[1] * 14], [x + (d2[0] + d3[0]) * 14, y + (d2[1] + d3[1]) * 14], [x + d3[0] * 14, y + d3[1] * 14]], "pp-c pp-thick");
    s += arc(x, y, 30, 90 * DEG, 90 * DEG + a, "pp-c") + angleName(x, y, 46, a, -1, -1, sym("θ", "b"));
    return s + text(8, 20, `${sym("n", "1")} = ${say(v.n_1, "", 4)}`, "start", "pp-on") + text(8, 230, `${sym("n", "2")} = ${say(v.n_2, "", 4)}`, "start", "pp-on");
  },
  says(v) {
    if (Math.abs(v.n_1 - v.n_2) < 1e-9) return "The two indices are equal, so for light there is no boundary and nothing is reflected.";
    return `The reflected ray and the ray that enters stand at a right angle (green). Of the light that swings along the surface, ${say(glare(v) * 100, "", 2)}% is reflected; of the other light, none.`;
  },
  guesses: [
    { ask: "Send the light the other way, from glass into air. What becomes of the angle?", from: { n_1: 1, n_2: 1.52 }, to: { n_1: 1.52, n_2: 1 }, tell: "It drops from 56.7° to 33.3°. The two angles add up to 90°, because the ray inside at one of them is the arriving ray at the other." },
    { ask: "Take water instead of glass. Does the angle change much?", from: { n_1: 1, n_2: 1.52 }, to: { n_1: 1, n_2: 1.333 }, tell: "Only from 56.7° to 53.1°. But the reflection becomes much weaker: 8% of the light that swings along the surface instead of 16%." },
  ],
};
// ---------- a pulse at a boundary ----------
/** The reflected and the passing field for light straight on, as shares of the arriving field. */
export const split = ({ n_i, n_t }: Values): [number, number] => { const a = 1 / n_i, b = 1 / n_t; return [(b - a) / (a + b), (2 * b) / (a + b)]; }; // by the speeds on the two sides
const PULSE = { b: 180, y: 124, up: 62, fast: 110, wide: 0.17 };
const pulse: Live = {
  id: "pulse", entries: ["normal-incidence-reflection", "normal-incidence-transmission"], title: "Send a pulse at the boundary", w: W, h: H, moves: true, keeps: true,
  caption: "The curve is the electric field of a short pulse of light that arrives from the left, straight on. At the boundary it splits in two. The dashed level is the height of the arriving pulse. A darker shade means a higher index, where light is slower and the pulse is squeezed. Both materials are clear. Slower than real.",
  controls: [index("n", "i", "index on the left, where the pulse comes from", 1, 2.5, 1), index("n", "t", "index on the right", 1, 2.5, 1.5)],
  still: 2.2,
  finds: { "normal-incidence-reflection": (v) => split(v)[0], "normal-incidence-transmission": (v) => split(v)[1] },
  draw(v, t, kept) {
    const { b, y, up, fast, wide } = PULSE, now = (t % 3) - 1.3, g = (u: number): number => Math.exp(-((u / wide) ** 2));
    const field = (q: Values): ((x: number) => number) => { const [r, p] = split(q); return (x) => { const d = (x - b) / fast; return y - up * (x < b ? g(now - q.n_i * d) + r * g(now + q.n_i * d) : p * g(now - q.n_t * d)); }; };
    const [r, p] = split(v), left = b - (now * fast) / v.n_i, right = b + (now * fast) / v.n_t;
    let s = matter(0, 0, b, H, v.n_i) + matter(b, 0, W - b, H, v.n_t) + line(b, 0, b, H, "pp-line") + line(0, y, W, y, "pp-thin") + line(0, y - up, W, y - up, "pp-thin pp-dash");
    if (kept) s += curve(0, W, field(kept), "pp-kept", 240);
    s += curve(0, W, field(v), "pp-a pp-thick", 300);
    if (now > 0.42) {
      const under = (h: number): number => (h >= 0 ? y + 20 : y + up * -h + 22);
      if (Math.abs(r) > 0.004) s += text(Math.max(48, left), under(r), "reflected", "middle", "pp-small pp-on");
      s += text(Math.min(W - 40, right), y + 20, "passed", "middle", "pp-small pp-on");
    } else if (now < -0.35) s += text(Math.max(44, b + (now * fast) / v.n_i), y + 20, "arriving", "middle", "pp-small pp-on");
    s += text(8, 20, `${sym("n", "i")} = ${say(v.n_i, "", 4)}`, "start", "pp-on") + text(W - 8, 20, `${sym("n", "t")} = ${say(v.n_t, "", 4)}`, "end", "pp-on");
    return s + text(8, 230, `${sym("r")} = ${say(r, "", 3)}`, "start", "pp-on") + text(W - 8, 230, `${sym("t")} = ${say(p, "", 3)}`, "end", "pp-on");
  },
  says(v) {
    const [r] = split(v);
    if (Math.abs(r) < 1e-9) return "The two indices are equal: light notices no boundary, and nothing comes back.";
    return `${r < 0 ? "Going into the higher index, the reflected pulse is turned over." : "Going into the lower index, the reflected pulse stays the right way up, and the field that passes is larger than the arriving one."} The reflection carries only the square of its field as power: ${say(r * r * 100, "", 2)}%.`;
  },
  guesses: [
    { ask: "Send the pulse the other way, out of the glass into air. Is the reflection weaker?", from: { n_i: 1, n_t: 1.52 }, to: { n_i: 1.52, n_t: 1 }, tell: "It is exactly as strong, 0.206 of the arriving field, but no longer turned over. Swapping the two indices only changes the sign of r." },
    { ask: "Into air, the field that passes is larger than the one that arrives. Does light gain power there?", from: { n_i: 1.52, n_t: 1.52 }, to: { n_i: 1.52, n_t: 1 }, tell: "No. The field is 1.21 times as large, but the same field carries less power in a lower index. 4.3% of the power is reflected and 95.7% passes: together all of it." },
    { ask: "Put water instead of air behind the glass. How much of the reflected power is left?", from: { n_i: 1.52, n_t: 1 }, to: { n_i: 1.52, n_t: 1.333 }, tell: "About a tenth: 0.43% instead of 4.3%. The closer the two indices, the less light turns back." },
  ],
};

// ---------- light into a fibre ----------
/** Sine of the largest angle that a fibre accepts, times the index outside. */
export const aperture = ({ n_f, n_c }: Values): number => n_f * Math.cos(Math.asin(n_c / n_f));
export const accepted = (v: Values): number => Math.asin(aperture(v) / v.n_0) / DEG; // NaN if light from every direction is accepted
function fibre(id: string, entry: string, title: string, air: boolean, guesses: Live["guesses"]): Live {
  const all = (v: Values): Values => ({ n_0: 1, ...v });
  return {
    id, entries: [entry], title, w: W, h: H, ...(air ? {} : { unit: "deg" }), moves: false, keeps: true,
    caption: `A fibre cut open along its middle: the core between its cladding. Of the light that passes through the axis, the core keeps all that comes within the shaded cone${air ? " (for a fibre in air)" : ""}. The blue ray comes in at the edge of the cone; the dashed brown one, where shown, is 12° steeper and leaks out. Angles are true, the core is much wider than a wavelength, and weak reflections are left out.${air ? " The green bar is the numerical aperture NA, on a fixed scale." : ""}`,
    controls: [
      { s: "n_f", name: "index of the core", unit: "", min: 1.5, max: 1.7, step: 0.01, start: 1.52, marks: [["Crown glass", 1.52], ["Flint glass", 1.66]] },
      { s: "n_c", name: "index of the cladding", unit: "", min: 1, max: 1.5, step: 0.01, start: 1.49, marks: [["Typical cladding", 1.49], ["Water", 1.333], ["Air", 1.000293]] },
      ...(air ? [] : [{ s: "n_0", name: "index outside, in front of the fibre", unit: "", min: 1, max: 1.5, step: 0.01, start: 1, marks: [["Air", 1.000293], ["Water", 1.333]] } as Control]),
    ],
    finds: { [entry]: (q) => (air ? aperture(q) : accepted(q)) },
    draw(q, _t, kept) {
      const v = all(q), x0 = 126, y = 120, half = 30, cl = 18, R = 104, a = accepted(v) * DEG, open = Number.isNaN(a), lim = open ? 89.9 * DEG : a;
      let s = matter(0, 0, W, H, v.n_0) + `<rect x="${x0}" y="${y - half - cl}" width="${W - x0}" height="${2 * (half + cl)}" fill="#fff" style="fill:#fff"/>` + matter(x0, y - half - cl, W - x0, 2 * (half + cl), v.n_c) + matter(x0, y - half, W - x0, 2 * half, v.n_f);
      s += area([[x0, y], ...range(-lim, lim, 30).map((u): P => [x0 - R * Math.cos(u), y + R * Math.sin(u)])], "pp-area") + line(20, y, W, y, "pp-thin pp-dash") + box(x0, y - half - cl, W - x0 + 10, 2 * (half + cl), "pp-frame") + line(x0, y - half, W, y - half, "pp-line") + line(x0, y + half, W, y + half, "pp-line");
      if (kept) { const u = Math.min(accepted(all(kept)) * DEG || 89.9 * DEG, 89.9 * DEG); for (const w of [-1, 1]) s += line(x0, y, x0 - R * Math.cos(u), y + w * R * Math.sin(u), "pp-line pp-kept"); }
      // a ray from below at the angle u: in the core it climbs, and at the wall it is reflected or it leaves
      const way = (u: number, cls: string): string => {
        const inn = Math.asin((v.n_0 * Math.sin(u)) / v.n_f), pts: P[] = [[x0 - R * Math.cos(u), y + R * Math.sin(u)], [x0, y]], wall = (v.n_f * Math.cos(inn)) / v.n_c, m = Math.tan(inn);
        if (m < 0.01) pts.push([W, y - m * (W - x0)]);
        else if (wall < 1 - 1e-6) { const x1 = x0 + half / m, c = Math.asin(wall), x2 = x1 + cl * Math.tan(c); pts.push([x1, y - half], [x2, y - half - cl]); }
        else { let x = x0 + half / m, up = 1; while (x < W + (2 * half) / m) { pts.push([x, y - up * half]); up = -up; x += (2 * half) / m; } }
        return path(pts, cls) + ray(pts[0][0], pts[0][1], x0, y, cls, 0.5);
      };
      if (!open && a + 12 * DEG < 88 * DEG) s += way(a + 12 * DEG, "pp-b pp-dash");
      s += way(open ? 80 * DEG : a, "pp-a pp-thick");
      s = clip(id, 0, 0, W, H, s);
      if (!open && a > 0.12) s += arc(x0, y, 58, Math.PI, Math.PI + a, "pp-c pp-thick") + text(x0 - (a > 0.42 ? 74 : 92) * Math.cos(a / 2) - (a > 0.42 ? 0 : 26), y + 74 * Math.sin(a / 2) + 6, sym("θ", "a"), "middle", "pp-on");
      if (air) { // the aperture as a length beside a scale
        const na = aperture(q), z = 140, k = 150, yb = 205;
        s += text(z, 192, `NA = ${say(na, "", 3)}`, "start", "pp-on") + line(z, yb, z + 210, yb, "pp-thin") + `<rect x="${z}" y="${yb - 5}" width="${n(na * k)}" height="10" class="pp-c pp-full"/>` + (kept ? line(z + aperture(kept) * k, yb - 9, z + aperture(kept) * k, yb + 9, "pp-line pp-kept") : "");
        for (const m of [0, 0.5, 1]) s += line(z + m * k, yb + 5, z + m * k, yb + 10, "pp-line") + text(z + m * k, yb + 24, String(m), "middle", "pp-small");
      }
      return s + text(W - 8, y + 5, `core ${say(v.n_f, "", 4)}`, "end", "pp-small pp-on") + text(W - 8, y + half + 14, `cladding ${say(v.n_c, "", 4)}`, "end", "pp-small pp-on") + text(8, 232, `outside ${say(v.n_0, "", 4)}`, "start", "pp-small pp-on");
    },
    says(q) {
      const v = all(q), a = accepted(v), keep = 90 - Math.asin(v.n_c / v.n_f) / DEG;
      if (v.n_f - v.n_c < 1e-9) return "Core and cladding are alike, so nothing keeps the light in: only light exactly along the axis stays.";
      return `Inside the core, rays up to ${say(keep, "deg")} from the axis are kept by total reflection. ` + (Number.isNaN(a) ? "Light from every direction in front of the fibre is bent into that range." : air ? `In air, light up to ${say(a, "deg")} from the axis gets in; the numerical aperture is the sine of that angle.` : `Bending at the end face makes that ${say(a, "deg")} outside.`);
    },
    guesses,
  };
}
const fibreAngle = fibre("fibre", "fibre-acceptance-angle", "Catch light in a fibre", false, [
  { ask: "Raise the index of the core a little, from 1.52 to 1.60. How much wider is the cone?", from: { n_f: 1.52, n_c: 1.49, n_0: 1 }, to: { n_f: 1.6, n_c: 1.49, n_0: 1 }, tell: "About twice as wide: 35.7° instead of 17.5°. The two indices are so close that a small change makes the difference between them nearly four times as large." },
  { ask: "Dip the end of the fibre into water. Does it catch light from a wider cone?", from: { n_f: 1.52, n_c: 1.49, n_0: 1 }, to: { n_f: 1.52, n_c: 1.49, n_0: 1.333 }, tell: "No, from a narrower one: 13.0° instead of 17.5°. From water, light is bent less at the end face, so it must already come in flatter." },
  { ask: "Strip off the cladding, so that there is only air around the core. What light does it catch now?", from: { n_f: 1.52, n_c: 1.49, n_0: 1 }, to: { n_f: 1.52, n_c: 1, n_0: 1 }, tell: "All that falls on its end. The square root in the formula is now 1.14, and no angle has a sine that large: there is no limit left." },
]);
const fibreNA = fibre("fibre-na", "fibre-numerical-aperture", "Build a fibre that catches more light", true, [
  { ask: "Double the difference between core and cladding, from 0.03 to 0.06. Does the aperture double?", from: { n_f: 1.52, n_c: 1.49 }, to: { n_f: 1.55, n_c: 1.49 }, tell: "No, it grows by 42%, from 0.30 to 0.43. It goes roughly with the square root of the difference, so even a small difference already catches a good deal of light." },
  { ask: "Raise both indices by 0.1. Does the fibre catch much more light?", from: { n_f: 1.55, n_c: 1.4 }, to: { n_f: 1.65, n_c: 1.5 }, tell: "Hardly: the aperture goes from 0.67 to 0.69. What matters is the difference between the two materials, much more than how high they are." },
]);

// ---------- two speeds in one crystal ----------
export const turns = ({ lambda, d, n_e, n_o }: Values): number => (d * 1000 * n_e) / lambda - (d * 1000 * n_o) / lambda; // waves along one axis less those along the other
const plate: Live = {
  id: "plate", entries: ["birefringent-retardation"], title: "Grow the crystal", w: W, h: H, unit: "deg", moves: true, keeps: true,
  caption: "Light that swings at 45° enters a crystal. Its two halves, one along each axis of the crystal, travel at different speeds. Left: the halves behind the crystal. The slow one (brown, dashed) comes out late. Right: how the tip of the electric field moves when you look along the beam. The grey line is how it swung before. The waves are drawn far longer than they are beside the crystal, and always equally long. Slower than real.",
  controls: [
    { s: "d", name: "thickness of the crystal", unit: "um", min: 0, max: 60, step: 0.5, start: 10 },
    { s: "lambda", name: "wavelength in a vacuum", unit: "nm", min: 400, max: 700, step: 5, start: 600 },
    { s: "n_e", name: "index along the slow axis", unit: "", min: 1.545, max: 1.56, step: 0.001, start: 1.55, more: true },
    { s: "n_o", name: "index along the fast axis", unit: "", min: 1.53, max: 1.545, step: 0.001, start: 1.54, more: true },
  ],
  still: 0.25,
  finds: { "birefringent-retardation": (v) => 360 * turns(v) },
  draw(v, t, kept) {
    const lag = TAU * turns(v), w = t * 1.8, x0 = 14 + v.d * 1.1, x1 = 206, L = 46, cx = 280, cy = 108, R = 42;
    let s = v.d ? box(14, 40, v.d * 1.1, 136, "pp-block") : line(14, 40, 14, 176, "pp-line");
    s += text(14, 30, "crystal", "start", "pp-small") + line(x0, 76, x1, 76, "pp-thin") + line(x0, 140, x1, 140, "pp-thin") + curve(x0, x1, (x) => 76 - 24 * Math.cos((TAU * (x - x0)) / L - w), "pp-a") + curve(x0, x1, (x) => 140 - 24 * Math.cos((TAU * (x - x0)) / L - w + lag), "pp-b pp-dash");
    s += text(14, 200, "fast half", "start", "pp-small") + line(76, 195, 106, 195, "pp-a") + text(118, 200, "slow half", "start", "pp-small") + line(180, 195, 208, 195, "pp-b pp-dash");
    const tip = (q: number, u: number): P => [cx + R * Math.cos(u), cy - R * Math.cos(u - q)], loop = (q: number, cls: string): string => path(range(0, TAU, 72).map((u) => tip(q, u)), cls);
    s += line(cx - 52, cy, cx + 48, cy, "pp-thin") + line(cx, cy - 58, cx, cy + 58, "pp-thin") + line(cx - R, cy + R, cx + R, cy - R, "pp-thin pp-dash") + (kept ? loop(TAU * turns(kept), "pp-kept") : "") + loop(lag, "pp-c pp-thick");
    const [px, py] = tip(lag, w);
    return s + text(cx + 51, cy - 1, "fast", "start", "pp-small") + text(cx + 51, cy + 13, "axis", "start", "pp-small") + text(cx, 40, "slow axis", "middle", "pp-small") + line(cx, cy, px, py, "pp-line") + dot(px, py, 5.5, "pp-c pp-full") + text(cx, 200, "path of the field", "middle", "pp-small") + text(180, 226, `the slow half is ${say(turns(v), "", 3)} waves behind`, "middle", "pp-small");
  },
  says(v) {
    const q = turns(v), part = ((q % 1) + 1) % 1, close = (x: number): boolean => Math.abs(part - x) < 0.008 || Math.abs(part - x - 1) < 0.008 || Math.abs(part - x + 1) < 0.008;
    if (Math.abs(q) < 1e-9) return "The two halves stay in step, and the light swings as it did before.";
    const about = Math.abs(part * 4 - Math.round(part * 4)) < 1e-6 ? "" : "very nearly ";
    if (close(0)) return `The slow half is ${q > 0.5 ? `${about}${q > 1.5 ? `${Math.round(q)} whole waves` : "one whole wave"}` : "hardly"} behind, so the light swings ${about}as it did before.`;
    if (close(0.5)) return `The slow half comes out ${about}half a wave out of step: the light swings ${about}in one line again, but turned by 90°.`;
    if (close(0.25) || close(0.75)) return `The two halves are ${about}a quarter of a wave out of step: the field no longer swings to and fro, its tip goes round in ${about}a circle.`;
    return "The two halves are out of step, and the tip of the field goes round an ellipse.";
  },
  guesses: [
    { ask: "Make the crystal 15 µm thick, so that the slow half is a quarter of a wave late. How does the field move?", from: { d: 0, lambda: 600, n_e: 1.55, n_o: 1.54 }, to: { d: 15, lambda: 600, n_e: 1.55, n_o: 1.54 }, tell: "In a circle. When one half is at its largest, the other is just passing zero, so the field never vanishes: it only turns." },
    { ask: "Now make it twice as thick. A larger circle?", from: { d: 15, lambda: 600, n_e: 1.55, n_o: 1.54 }, to: { d: 30, lambda: 600, n_e: 1.55, n_o: 1.54 }, tell: "No, a straight line again, but across the first one. Half a wave late means that one half points the other way whenever the other is at its largest." },
    { ask: "A crystal of 60 µm leaves this orange light unchanged. Does it leave blue light of 450 nm unchanged too?", from: { d: 60, lambda: 600, n_e: 1.55, n_o: 1.54 }, to: { d: 60, lambda: 450, n_e: 1.55, n_o: 1.54 }, tell: "No. The slow half is now one and a third waves late instead of one, so the field goes round an ellipse. The thickness suits one colour only." },
  ],
};

// ---------- a round mirror ----------
/** How far from the mirror a ray at the height h above the axis crosses it (cm), by the law of reflection. */
export const crosses = (R: number, h: number): number => R - R / (2 * Math.cos(Math.asin(h / R)));
const round: Live = {
  id: "round", entries: ["mirror-focal-length"], title: "Bend the mirror", w: W, h: 200, unit: "cm", moves: false, keeps: true,
  caption: "Parallel rays fall on a mirror that is part of a sphere (cut through its middle, all to one scale). Each is reflected exactly by the law of reflection. C is the centre of the sphere. F is the focal point of the formula, which holds for rays close to the axis. Dotted lines show where the light seems to come from.",
  controls: [{ s: "R", name: "radius of the mirror's sphere (negative: it bulges)", unit: "cm", min: -80, max: 80, step: 1, start: 60, gap: 40 }],
  finds: { "mirror-focal-length": (v) => crosses(v.R, 1e-6) },
  draw({ R }, _t, kept) {
    const K = 2.6, X = 238, y = 98, half = 62, face = (r: number, h: number): number => X - (r - Math.sign(r) * Math.sqrt(r * r - (h / K) ** 2)) * K;
    const edge = (r: number, cls: string): string => path(range(-half, half, 30).map((h): P => [face(r, h), y + h]), cls);
    let s = line(0, y, W, y, "pp-thin pp-dash") + (kept ? edge(kept.R, "pp-kept") + dot(X - (kept.R / 2) * K, y, 4, "pp-thin pp-full") : "") + edge(R, "pp-ground");
    for (const h of range(-half, half, 10)) { const x = face(R, h); s += line(x + 2, y + h, x + 9, y + h - 6, "pp-thin"); }
    for (const h of [-54, -36, -18, 18, 36, 54]) {
      const x = face(R, h), q = Math.asin(h / K / R), d: P = [-Math.cos(2 * q), -Math.sin(2 * q)], [ex, ey] = toEdge(x, y + h, ...d, W, 200), c = X - crosses(R, h / K) * K, cls = Math.abs(h) > 50 ? "pp-b" : "pp-a";
      s += ray(0, y + h, x, y + h, cls, 0.2) + line(x, y + h, ex, ey, cls);
      if (R < 0) s += line(x, y + h, c, y, `${cls} pp-dots`);
    }
    const mark = (x: number, name: string): string => (x > 4 && x < W - 4 ? dot(x, y, 4.5, "pp-c pp-full") + (name === "F" ? text(x, y + 24, name, "middle", "pp-on") : text(x + 10, y - 5, name, "middle", "pp-on")) : "");
    return s + mark(X - R * K, "C") + mark(X - (R / 2) * K, "F") + line(270, 186, 270 + 20 * K, 186, "pp-line") + line(270, 182, 270, 190, "pp-line") + line(270 + 20 * K, 182, 270 + 20 * K, 190, "pp-line") + text(262, 190, "20 cm", "end", "pp-small");
  },
  says({ R }) {
    const c = crosses(R, 54 / 2.6);
    return R > 0 ? `F lies halfway to the centre of the sphere. The outermost rays (brown) hit too far from the axis for the formula and cross ${say(R / 2 - c, "cm", 2)} nearer to the mirror.` : "The mirror bulges towards the light and spreads it. The rays seem to come from a focal point behind the mirror, so f is negative.";
  },
  guesses: [
    { ask: "Bend the mirror more sharply, to half the radius. Where does the light gather?", from: { R: 80 }, to: { R: 40 }, tell: "Half as far away, at 20 cm instead of 40 cm. The more the mirror curves, the more it turns each ray." },
    { ask: "Turn the mirror round, so that it bulges towards the light. Is there still a focal point?", from: { R: 60 }, to: { R: -60 }, tell: "Yes, but behind the mirror, at −30 cm. No light gets there. The reflected rays only spread out as if they had started from it." },
  ],
};

// ---------- images in a curved mirror ----------
/** Distance of a mirror's image in centimetres and its height as a multiple of the object's: by the ray that arrives level with the axis. */
export function mirrored({ d_o, f }: Values): { d: number; m: number } {
  const m = d_o === f ? Infinity : f / (f - d_o); // where that ray meets the one that is reflected in the middle
  return { d: -m * d_o, m };
}
const MIR = { x: 250, y: 120, k: 3.6, tall: 30 };
const mirror: Live = {
  id: "mirror", entries: ["mirror-equation"], title: "Step towards the mirror", w: W, h: H, unit: "cm", moves: false, keeps: true,
  caption: "Two rays from the tip of the object find its image: one arrives level and leaves through the focal point F (or as if from it), one is reflected in the middle at equal angles. Dashed lines run behind the mirror, where no light goes. Distances are to one scale, heights to a larger one. The mirror's bend is only hinted at. For rays close to the axis.",
  controls: [
    { s: "d_o", name: "distance of the object", unit: "cm", min: 4, max: 60, step: 0.5, start: 30 },
    { s: "f", name: "focal length (negative: the mirror bulges)", unit: "cm", min: -20, max: 20, step: 0.5, start: 12, gap: 4 },
  ],
  beyond: ["mirror-equation"],
  finds: { "mirror-equation": (v) => mirrored(v).d },
  draw(v, _t, kept) {
    const { x: X, y, k, tall } = MIR, { d, m } = mirrored(v), ox = X - v.d_o * k, top = y - tall, F = X - v.f * k, bend = 26 / v.f;
    const face = (h: number): number => X - bend * 2.2 * (h / 90) ** 2;
    let s = line(0, y, W, y, "pp-thin") + path(range(-90, 90, 24).map((h): P => [face(h), y + h]), "pp-ground");
    for (const h of range(-84, 90, 14)) s += line(face(h) + 2, y + h, face(h) + 9, y + h - 6, "pp-thin");
    const to = (h: number, slope: number): string => line(X, y + h, ...toEdge(X, y + h, -1, slope, W, H), "pp-b");
    const s1 = tall / (X - F), s2 = tall / (X - ox); // how steeply the two rays leave
    s += line(ox, top, X, top, "pp-b") + to(-tall, s1) + line(ox, top, X, y, "pp-b") + to(0, s2);
    const ix = X - d * k, h = m * tall, far = !Number.isFinite(d);
    if (d < 0 && !far) { const e = Math.min(ix, W); s += line(X, top, e, top - (e - X) * s1, "pp-b pp-dash") + line(X, y, e, y - (e - X) * s2, "pp-b pp-dash"); }
    s += line(F, y - 5, F, y + 5, "pp-line") + (Math.abs(F - ox) > 34 && (far || Math.abs(F - ix) > 14) ? text(F, y + 21, "F", "middle", "pp-on") : "");
    if (kept) { const q = mirrored(kept); if (Number.isFinite(q.d)) s += upright(X - q.d * k, y, q.m * tall, "pp-thin pp-kept"); s += upright(X - kept.d_o * k, y, tall, "pp-thin pp-kept"); }
    s += upright(ox, y, tall, "pp-a pp-thick") + (d > 0 && Math.abs(ix - ox) < 30 ? text(ox - 9, y + 18, "object", "end", "pp-on") : text(Math.min(X - 26, Math.max(26, ox)), y + 18, "object", "middle", "pp-on"));
    if (!far) s += upright(ix, y, h, d > 0 ? "pp-c pp-thick" : "pp-c pp-dash pp-thick") + (ix > 24 && ix < W - 24 && Math.abs(h) < 90 ? (d > 0 ? text(ix, y - h + 17, "image", "middle", "pp-on") : text(Math.min(ix + 9, W - 44), y - Math.max(h / 2 - 5, 8), "image", "start", "pp-on")) : "");
    return clip("mirror", 0, 0, W, H, s);
  },
  says(v) {
    const { d, m } = mirrored(v), size = times(Math.abs(m), "tall", 2), off = d > MIR.x / MIR.k || d < -(W - MIR.x) / MIR.k ? " It lies beyond the edge of the drawing." : "";
    if (!Number.isFinite(d)) return "The object is at the focal point: the light leaves in parallel rays, which never meet.";
    return d > 0 ? `The light meets in front of the mirror: a real image, upside down, ${size} the object.${off}` : `The light seems to come from behind the mirror: a virtual image, upright, ${size} the object.${off}`;
  },
  handle: { at: (v) => [MIR.x - v.d_o * MIR.k, MIR.y - MIR.tall], drag: (x, _y, v) => ({ ...v, d_o: (MIR.x - x) / MIR.k }) },
  guesses: [
    { ask: "Bring the object inside the focal length. What does the image do?", from: { d_o: 25, f: 12 }, to: { d_o: 7, f: 12 }, tell: "It jumps behind the mirror, upright and 2.4 times as tall. Close to a hollow mirror you see yourself enlarged and the right way up." },
    { ask: "Is there a place where the image is as tall as the object and at the same distance?", from: { d_o: 40, f: 12 }, to: { d_o: 24, f: 12 }, tell: "Yes, at twice the focal length, which is the centre of the mirror's sphere. The image hangs upside down right below the object." },
    { ask: "Take a mirror that bulges, and move the object far away. How far does the image get?", from: { d_o: 10, f: -12 }, to: { d_o: 60, f: -12 }, tell: "Only from 5.5 cm to 10 cm behind the mirror. It can never get further than the focal length, here 12 cm." },
  ],
};
// ---------- how large an image is ----------
/** The image's height as a multiple of the object's: the straight ray through the middle makes two triangles of one shape. */
export const enlarged = ({ d_o, d_i }: Values): number => { const slope = -1 / d_o; return d_i * slope; };
/** The focal length that puts the image there. */
export const needs = ({ d_o, d_i }: Values): number => (d_o === -d_i ? Infinity : (d_o * d_i) / (d_o + d_i));
function enlarge(id: string, entry: string, title: string, glass: boolean, guesses: Live["guesses"]): Live {
  const X = glass ? 182 : 236, y = 112, k = 2.6, tall = 26, thing = glass ? "lens" : "mirror";
  return {
    id, entries: [entry], title, w: W, h: 220, moves: false, keeps: true,
    caption: glass
      ? "Only one ray is drawn: from the tip of the object straight through the middle of the lens, which does not bend it. The tip of the image lies on that line (dashed where no light goes). The two shaded triangles have the same shape. Heights are to a larger scale than distances. A negative magnification means upside down."
      : "Only one ray is drawn: from the tip of the object to the middle of the mirror, which reflects it at equal angles. The tip of the image lies on the reflected ray, or on its dashed line behind the mirror. The two shaded triangles have the same shape. Heights are to a larger scale than distances. A negative magnification means upside down.",
    controls: [
      { s: "d_o", name: `distance from the object to the ${thing}`, unit: "cm", min: 10, max: 60, step: 0.5, start: 40 },
      { s: "d_i", name: glass ? "distance from the image to the lens (negative: on the object's side)" : "distance from the image to the mirror (negative: behind it)", unit: "cm", min: -40, max: 60, step: 0.5, start: 20, gap: 5 },
    ],
    ...(glass ? {} : { beyond: [entry] }),
    finds: { [entry]: enlarged },
    draw(v, _t, kept) {
      const way = glass ? 1 : -1, at = (d: number): number => X + way * d * k, m = enlarged(v), ox = X - v.d_o * k, ix = at(v.d_i), h = m * tall, real = v.d_i > 0;
      let s = line(0, y, W, y, "pp-thin") + area([[ox, y], [ox, y - tall], [X, y]], "pp-area") + area([[ix, y], [ix, y - h], [X, y]], "pp-area-b");
      if (glass) { const f = needs(v), w = Number.isFinite(f) ? Math.min(11, 90 / Math.abs(f)) : 0, side = (z: number): P[] => range(-78, 78, 20).map((q): P => [X + z * (f > 0 ? 2 + w * (1 - (q / 78) ** 2) : 2 + w * (q / 78) ** 2), y + q]), all = [...side(1), ...side(-1).reverse()]; s += area(all, "pp-glass") + path([...all, all[0]], "pp-line"); }
      else { const f = needs(v), b = Number.isFinite(f) ? Math.sign(f) * Math.min(12, 110 / Math.abs(f)) : 0; s += path(range(-78, 78, 20).map((q): P => [X - b * (q / 78) ** 2, y + q]), "pp-ground"); for (const q of range(-72, 78, 10)) s += line(X - b * (q / 78) ** 2 + 2, y + q, X - b * (q / 78) ** 2 + 9, y + q - 6, "pp-thin"); }
      const slope = tall / (X - ox), [ex, ey] = toEdge(X, y, way, slope, W, 220);
      s += line(ox, y - tall, X, y, "pp-a") + line(X, y, ex, ey, "pp-a");
      if (!real) s += line(X, y, ix, y - h, "pp-a pp-dash");
      if (kept) s += upright(X - kept.d_o * k, y, tall, "pp-thin pp-kept") + upright(at(kept.d_i), y, enlarged(kept) * tall, "pp-thin pp-kept");
      s += upright(ox, y, tall, "pp-b pp-thick") + upright(ix, y, h, real ? "pp-c pp-thick" : "pp-c pp-dash pp-thick");
      const close = Math.abs(ix - ox) < 44, side = close && ix > ox ? -1 : 1;
      s += text(ox, y - tall - 8, "object", close ? (side < 0 ? "end" : "start") : "middle", "pp-on") + (!real || Math.abs(h) < 88 ? text(Math.min(W - 24, Math.max(26, ix)), real ? y - h + 18 : y + 18, "image", "middle", "pp-on") : "");
      s = clip(id, 0, 0, W, 220, s);
      return s + line(8, 206, 8 + 20 * k, 206, "pp-line") + line(8, 202, 8, 210, "pp-line") + line(8 + 20 * k, 202, 8 + 20 * k, 210, "pp-line") + text(16 + 20 * k, 211, "20 cm", "start", "pp-small pp-on");
    },
    says(v) {
      const m = enlarged(v), f = needs(v), size = `${times(Math.abs(m), "tall", 3)} the object`;
      const by = !Number.isFinite(f) ? (glass ? "This is what a flat pane of glass does." : "This is what a flat mirror does.") : `Only a ${thing} with a focal length of ${say(f, "cm")} puts it there.`;
      return `The image is ${m < 0 ? "upside down" : "upright"} and ${size}. ${by}`;
    },
    guesses,
  };
}
const enlargeLens = enlarge("enlarge", "lens-magnification", "Compare two triangles", true, [
  { ask: "The image is half as far from the lens as the object. How tall is it?", from: { d_o: 20, d_i: 20 }, to: { d_o: 40, d_i: 20 }, tell: "Half as tall, and upside down. Both tips lie on one straight line through the middle of the lens, so heights go like distances." },
  { ask: "Put the image on the object's own side, twice as far from the lens as the object. What does it look like?", from: { d_o: 15, d_i: 30 }, to: { d_o: 15, d_i: -30 }, tell: "Still twice as tall, but now upright. On that side of the lens the line through its middle runs above the axis." },
]);
const enlargeMirror = enlarge("enlarge-mirror", "mirror-magnification", "Compare two triangles", false, [
  { ask: "The image is as far behind the mirror as the object is in front. How tall is it?", from: { d_o: 30, d_i: 15 }, to: { d_o: 30, d_i: -30 }, tell: "Exactly as tall, and upright. This is what a flat mirror shows you." },
  { ask: "Move the object to twice the distance, with the image still at the same place. What happens to the image's height?", from: { d_o: 20, d_i: 20 }, to: { d_o: 40, d_i: 20 }, tell: "It halves. Seen from the middle of the mirror, object and image always fill the same angle, so the nearer one is the smaller one." },
]);

// ---------- a fish in the water ----------
/** Apparent depth, from a ray that leaves the fish almost straight up. */
export function seen({ n_1, n_2, h_o }: Values): number { const a = 1e-6, out = Math.asin((n_1 * Math.sin(a)) / n_2); return (h_o * Math.tan(a)) / Math.tan(out); }
const depth: Live = {
  id: "depth", entries: ["apparent-depth"], title: "Look down into the water", w: W, h: H, unit: "cm", moves: false, keeps: true,
  caption: "Two rays leave the fish, bend at the surface and enter the eye (the curve at the top is its front). The eye takes them as straight (dashed) and sees the fish where those lines meet. Depths are to one scale. The sideways distances are stretched so that the rays can be told apart: really they are almost straight up, and only then does the formula hold.",
  controls: [
    { s: "h_o", name: "real depth", unit: "cm", min: 20, max: 100, step: 1, start: 80 },
    index("n", "1", "index of the material with the fish", 1, 2.5, 1.33),
    index("n", "2", "index on the eye's side", 1, 1.5, 1, NS.slice(0, 2)),
  ],
  finds: { "apparent-depth": seen },
  draw(v, _t, kept) {
    const cx = 150, y = 76, eye = 62, h = seen(v), a = 36, foot = (a * h) / (h + eye); // where the rays meet the surface
    const fish = (yy: number, cls: string, eyed = true): string => `<ellipse cx="${cx}" cy="${n(yy)}" rx="15" ry="6.5" class="${cls}" style="fill:none"/>` + path([[cx - 15, yy], [cx - 25, yy - 6], [cx - 25, yy + 6], [cx - 15, yy]], cls) + (eyed ? dot(cx + 8, yy - 1, 1.6, `${cls} pp-full`) : "");
    let s = matter(0, 0, W, y, v.n_2) + matter(0, y, W, H - y, v.n_1) + line(0, y, W, y, "pp-line") + line(cx, y - eye, cx, H - 8, "pp-thin pp-dots");
    for (const w of [-1, 1]) s += line(cx, y + v.h_o, cx + w * foot, y, "pp-a") + line(cx + w * foot, y, cx + w * a, y - eye, "pp-a") + line(cx + w * foot, y, cx, y + h, "pp-b pp-dash");
    s += path(range(-1, 1, 20).map((q): P => [cx + q * 46, y - eye - 7 + 11 * (1 - q * q)]), "pp-ground") + (kept ? fish(y + seen(kept), "pp-kept", false) : "") + fish(y + v.h_o, "pp-a") + fish(y + h, "pp-b pp-dots");
    s += span(300, y, 300, y + v.h_o, "", 1) + span(222, y, 222, y + h, "", 1);
    const mid = (q: number): number => y + Math.max(q / 2, 14) + 5;
    s += text(292, mid(v.h_o), sym("h", "o"), "end", "pp-on") + text(214, mid(h), sym("h", "i"), "end", "pp-on") + text(306, y - 12, "real", "middle", "pp-small") + text(222, y - 12, "seen", "middle", "pp-small");
    return s + text(8, 20, `${sym("n", "2")} = ${say(v.n_2, "", 4)}`, "start", "pp-on") + text(8, 231, `${sym("n", "1")} = ${say(v.n_1, "", 4)}`, "start", "pp-on");
  },
  says(v) {
    const h = seen(v), d = v.h_o - h;
    if (Math.abs(v.n_1 - v.n_2) < 1e-9) return "The two indices are equal, so the rays are not bent and the fish is where it seems to be.";
    return d > 0 ? `The fish seems ${say(d, "cm")} nearer to the surface than it is. Its rays bend outwards on leaving, so they seem to come from a point higher up.` : `The fish seems ${say(-d, "cm")} deeper than it is. Its rays bend inwards here, so they seem to come from a point further down.`;
  },
  guesses: [
    { ask: "Let the fish swim twice as deep in water. Does the error of what you see stay the same?", from: { h_o: 40, n_1: 1.333, n_2: 1 }, to: { h_o: 80, n_1: 1.333, n_2: 1 }, tell: "No, it doubles, from 10 to 20 cm. The apparent depth is always the same share of the real one, here three quarters." },
    { ask: "Look into diamond instead of water. How deep does something at 80 cm seem?", from: { h_o: 80, n_1: 1.333, n_2: 1 }, to: { h_o: 80, n_1: 2.419, n_2: 1 }, tell: "Only 33 cm. The higher the index, the more the rays spread on leaving, and the nearer the image comes." },
    { ask: "Now turn it round: the eye is in water and looks straight at something in air. Does it seem nearer or further?", from: { h_o: 80, n_1: 1.333, n_2: 1 }, to: { h_o: 80, n_1: 1, n_2: 1.333 }, tell: "Further away: at 107 cm instead of 80 cm. The rays now bend the other way at the surface." },
  ],
};

// ---------- grinding a lens ----------
/** Focal length in cm from two bends one after the other: a level ray at the height 1 meets the first face and then the second. */
export function ground({ n_1, n_2, R_1, R_2 }: Values): number {
  const in1 = (n_2 - n_1) / R_1, in2 = (n_1 - n_2) / R_2, turn = (in1 + in2) / n_1;
  return Math.abs(turn) < 1e-12 ? Infinity : 1 / turn;
}
const GR = { x: 118, y: 78, k: 3.8, half: 38 };
/** Half the outline of a lens: how far each face lies from the middle plane at the height q (drawing units). */
export function faces({ R_1, R_2 }: Values, q: number): P {
  const { k, half } = GR, sag = (R: number, z: number): number => { const r = Math.abs(R * k); return Math.sign(R) * (r - Math.sqrt(r * r - z * z)); };
  const rim = sag(R_2, half) - sag(R_1, half), t = Math.max(3, 3 - rim), shift = (sag(R_1, half) + sag(R_2, half)) / 4;
  return [-t / 2 + sag(R_1, q) - shift, t / 2 + sag(R_2, q) - shift];
}
const grind: Live = {
  id: "grind", entries: ["lens-makers-equation"], title: "Grind a lens", w: W, h: 186, unit: "cm", moves: false, keeps: true,
  caption: "A lens cut through its middle, with its two curved faces, and parallel light from the left. Lengths and curves are to one scale. The formula is for a thin lens, so the light is drawn bending once, at the middle plane, although this lens looks thick. Dashed lines run back to where the light seems to come from. A darker shade means a higher index.",
  controls: [
    { s: "R_1", name: "radius of the left face (positive: bulges to the left)", unit: "cm", min: -60, max: 60, step: 1, start: 25, gap: 14 },
    { s: "R_2", name: "radius of the right face (negative: bulges to the right)", unit: "cm", min: -60, max: 60, step: 1, start: -25, gap: 14 },
    { s: "n_2", name: "index of the lens", unit: "", min: 1.3, max: 2, step: 0.01, start: 1.52, marks: [["Crown glass", 1.52], ["Flint glass", 1.66]] },
    { s: "n_1", name: "index around the lens", unit: "", min: 1, max: 1.7, step: 0.01, start: 1, marks: [["Air", 1.000293], ["Water", 1.333]] },
  ],
  finds: { "lens-makers-equation": ground },
  draw(v, _t, kept) {
    const { x, y, k, half } = GR, f = ground(v), F = x + f * k, flat = !Number.isFinite(f), ys = range(-half, half, 24);
    const outline = (q: Values): P[] => { const o = [...ys.map((z): P => [x + faces(q, z)[0], y + z]), ...[...ys].reverse().map((z): P => [x + faces(q, z)[1], y + z])]; return [...o, o[0]]; };
    let s = matter(0, 0, W, 186, v.n_1) + `<polygon points="${outline(v).map((p) => p.map(n).join(",")).join(" ")}" style="fill:#fff"/><polygon points="${outline(v).map((p) => p.map(n).join(",")).join(" ")}" class="pp-dense" fill-opacity="${(((v.n_2 - 1) / 1.5) * 0.42).toFixed(3)}"/>` + line(0, y, W, y, "pp-thin pp-dash") + path(outline(v), "pp-line");
    if (kept) { s += path(outline(kept), "pp-kept"); const g = ground(kept); if (Number.isFinite(g)) s += dot(x + g * k, y, 4, "pp-thin pp-full"); }
    for (const h of [-30, -15, 15, 30]) {
      const slope = flat ? 0 : -h / (f * k), [ex, ey] = toEdge(x, y + h, 1, slope, W, 186);
      s += ray(0, y + h, x, y + h, "pp-a", 0.4) + line(x, y + h, ex, ey, "pp-a");
      if (f < 0) { const [bx, by] = F > 0 ? [F, y] : toEdge(x, y + h, -1, -slope, W, 186); s += line(x, y + h, bx, by, "pp-b pp-dash"); }
    }
    if (!flat && F > 6 && F < W - 6) s += dot(F, y, 5, "pp-c pp-full") + text(F, y + 24, "F", "middle", "pp-on");
    s = clip("grind", 0, 0, W, 186, s);
    return s + line(270, 170, 270 + 20 * k, 170, "pp-line") + line(270, 166, 270, 174, "pp-line") + line(270 + 20 * k, 166, 270 + 20 * k, 174, "pp-line") + text(262, 175, "20 cm", "end", "pp-small pp-on");
  },
  says(v) {
    const f = ground(v), [a0, b0] = faces(v, 0), [a1, b1] = faces(v, GR.half), thick = b0 - a0 - (b1 - a1);
    if (Math.abs(v.n_1 - v.n_2) < 1e-9) return "The lens has the same index as what is around it, so it bends no light at all.";
    if (!Number.isFinite(f)) return "The two faces run side by side. What one bends, the other bends back, and there is no focal point.";
    const x = GR.x + f * GR.k, off = x > W - 6 || x < 6 ? " Its focal point lies beyond the edge of the drawing." : "";
    return `This lens is ${thick > 0 ? "thicker" : "thinner"} in the middle than at its rim${v.n_2 < v.n_1 ? ", but its index is lower than that around it" : ""}, so it ${f > 0 ? "gathers" : "spreads"} the light.${off}`;
  },
  guesses: [
    { ask: "Put the glass lens into water. Does it become stronger or weaker?", from: { R_1: 15, R_2: -15, n_2: 1.52, n_1: 1 }, to: { R_1: 15, R_2: -15, n_2: 1.52, n_1: 1.333 }, tell: "Much weaker: its focal length grows 3.7 times, from 14 to 53 cm. Only the step in the index bends light, and from water to glass it is small." },
    { ask: "Flip the right face, so that it curves the same way as the left one. What does this lens do?", from: { R_1: 25, R_2: -25, n_2: 1.52, n_1: 1 }, to: { R_1: 25, R_2: 25, n_2: 1.52, n_1: 1 }, tell: "Nothing. Both faces have the same radius, so the difference in the formula is zero. A curved window is not a lens." },
    { ask: "Surround the bulging lens with a clear liquid of index 1.70, higher than its own. What happens to the light?", from: { R_1: 15, R_2: -15, n_2: 1.52, n_1: 1 }, to: { R_1: 15, R_2: -15, n_2: 1.52, n_1: 1.7 }, tell: "It spreads out: the focal length is now −71 cm. The same shape does the opposite when the step in the index is turned round." },
  ],
};

// ---------- a magnifying glass ----------
/** The angle of the image over the angle of the object seen without the glass: image at the near point, and image far away. */
export function magnified({ d_near, f }: Values): [number, number] {
  const l = 1 / (1 / f + 1 / d_near), bare = 1 / d_near; // where the object must be for an image at the near point
  return [1 / l / bare, 1 / f / bare];
}
const magnifier: Live = {
  id: "magnifier", entries: ["magnifier-image-at-near-point", "magnifier-image-at-infinity"], title: "How much larger does it look?", w: W, h: H, moves: false, keeps: true,
  caption: "Left: the same small object held at the near point of the bare eye (top), and in the focal point of a magnifying glass close to the eye (bottom), distances to scale. The green angle is what the eye sees. Right: how large it looks in each case, on one scale: bare eye, glass with the image far away (relaxed eye), and glass with the image at the near point. For small angles.",
  controls: [
    { s: "f", name: "focal length of the glass", unit: "cm", min: 2.5, max: 25, step: 0.1, start: 6 },
    { s: "d_near", name: "near point of the eye", unit: "cm", min: 15, max: 50, step: 1, start: 25, marks: [["Normal", 25]] },
  ],
  finds: { "magnifier-image-at-near-point": (v) => magnified(v)[0], "magnifier-image-at-infinity": (v) => magnified(v)[1] },
  draw(v, _t, kept) {
    const ex = 34, k = 3.1, tall = 14, base = 196, eye = (y: number): string => path(range(-0.62, 0.62, 12).map((a): P => [ex - 16 + 16 * Math.cos(a), y + 16 * Math.sin(a)]), "pp-ground") + line(ex - 18, y - 14, ex - 2, y - 9, "pp-line") + line(ex - 18, y + 14, ex - 2, y + 9, "pp-line");
    const view = (y: number, d: number, name: string, more: string): string => { const x = ex + d * k, a = Math.atan(tall / (d * k)), L = Math.max(64, Math.hypot(d * k, tall)); return line(ex, y, ex + 160, y, "pp-thin") + eye(y) + line(ex, y, ex + L * Math.cos(a), y - L * Math.sin(a), "pp-b") + upright(x, y, tall, "pp-a pp-thick") + arc(ex, y, 46, 0, a, "pp-c pp-thick") + text(8, y + 34, name, "start", "pp-small") + text(8, y + 50, more, "start", "pp-small"); };
    let s = view(50, v.d_near, "bare eye,", "object at the near point") + `<ellipse cx="${ex + 5}" cy="176" rx="3.5" ry="20" class="pp-line" style="fill:#e6eef7"/>` + view(176, v.f, "with the glass,", "object in its focal point") + line(216, 14, 216, 232, "pp-thin");
    const K = 215, h: number[] = [K / v.d_near, K / v.f, K / v.f + K / v.d_near], xs = [240, 286, 332];
    h.forEach((q, i) => { s += upright(xs[i], base, q, i ? "pp-a pp-thick" : "pp-a") + text(xs[i], 212, i ? "image" : "bare", "middle", "pp-small") + text(xs[i], 227, ["eye", "far", "near"][i], "middle", "pp-small"); });
    if (kept) [K / kept.d_near, K / kept.f, K / kept.f + K / kept.d_near].forEach((q, i) => { s += line(xs[i] - 14, base - q, xs[i] + 14, base - q, "pp-kept"); });
    return s + line(224, base, 352, base, "pp-line") + text(288, 24, "how large it looks", "middle", "pp-small");
  },
  says(v) {
    const [a, b] = magnified(v);
    return `A relaxed eye sees the object ${times(b, "large", 3)} without the glass; with the image at the near point it is ${say(a, "", 3)} times.${b > 1 ? " The glass lets you bring the object nearer than the bare eye can." : ""}`;
  },
  guesses: [
    { ask: "Take a glass with half the focal length. Does it magnify more or less?", from: { f: 10, d_near: 25 }, to: { f: 5, d_near: 25 }, tell: "More. With a relaxed eye it goes from 2.5 to 5 times, exactly double. With the image at the near point it goes from 3.5 to 6 times, because of the 1 in that formula." },
    { ask: "Suppose the near point has moved out to 50 cm, as happens with age. Does the same glass help less?", from: { f: 5, d_near: 25 }, to: { f: 5, d_near: 50 }, tell: "It helps more: 10 times instead of 5 with a relaxed eye. What you see through the glass is just as large as before, but the bare eye sees only half as much." },
  ],
};

// ---------- a telescope ----------
export const telescoped = ({ f_obj, f_eye }: Values): number => { const h = -1e-3 * f_obj; return h / f_eye / 1e-3; }; // the picture of a far object is h tall; the eyepiece shows it at the angle h / f_eye
const telescope: Live = {
  id: "telescope", entries: ["telescope-magnification"], title: "Build a telescope", w: W, h: H, moves: false, keeps: true,
  caption: "Top: parallel light from one point of something far away, 1.2° off the axis. The large lens makes a small picture of it at P. The eyepiece turns the light into parallel rays again, but steeper. Lengths along the tube are to scale. Below: a small disc in the sky as the bare eye sees it, and as the telescope shows it; the dot marks its top.",
  controls: [
    { s: "f_obj", name: "focal length of the large lens", unit: "cm", min: 20, max: 100, step: 1, start: 60 },
    { s: "f_eye", name: "focal length of the eyepiece (negative: it spreads light)", unit: "cm", min: -12, max: 12, step: 0.5, start: 6, gap: 4 },
  ],
  finds: { "telescope-magnification": telescoped },
  draw(v, _t, kept) {
    const k = 2.35, x0 = 44, y = 62, a = Math.tan(1.2 * DEG), M = telescoped(v), P1 = x0 + v.f_obj * k, xe = P1 + v.f_eye * k, h = v.f_obj * k * a, out = -h / (v.f_eye * k); // y grows downwards
    let s = line(0, y, W, y, "pp-thin");
    for (const q of [-26, 0, 26]) {
      const slope = (h - q) / (P1 - x0), ye = y + q + slope * (xe - x0), [ex, ey] = toEdge(xe, ye, 1, out, W, 126);
      s += line(0, y + q - x0 * a, x0, y + q, "pp-a") + line(x0, y + q, xe, ye, "pp-a") + line(xe, ye, ex, ey, "pp-b");
      if (v.f_eye < 0) s += line(xe, ye, P1, y + h, "pp-a pp-dots");
    }
    const glass = (x: number, half: number, w: number, hollow: boolean): string => { const ys = range(-half, half, 16), g = (z: number): number => (hollow ? 1.5 + w * (z / half) ** 2 : 1 + w * (1 - (z / half) ** 2)), o = [...ys.map((z): P => [x + g(z), y + z]), ...[...ys].reverse().map((z): P => [x - g(z), y + z])]; return area(o, "pp-glass") + path([...o, o[0]], "pp-line"); };
    s += glass(x0, 40, 4, false) + glass(xe, 22, Math.min(6, 22 / Math.abs(v.f_eye)), v.f_eye < 0) + dot(P1, y + h, 3.5, "pp-c pp-full");
    s = clip("scope", 0, 0, W, 126, s) + text(P1, y + 40, "P", "middle", "pp-on") + line(0, 126, W, 126, "pp-thin");
    // the disc: 2.2 drawing units in radius for the bare eye
    const r = 2.2, cy = 183, disc = (x: number, m: number, cls: string): string => dot(x, cy, r * Math.abs(m), cls);
    if (kept) s += disc(268, telescoped(kept), "pp-kept");
    s += disc(80, 1, "pp-b pp-full") + `<circle cx="268" cy="${cy}" r="${n(r * Math.abs(M))}" class="pp-b" style="fill:#8a4b12;fill-opacity:.15"/>` + dot(268, cy - Math.sign(M) * Math.max(0, r * Math.abs(M) - 3.6), 3, "pp-a pp-full");
    return s + text(80, 206, "bare eye", "middle", "pp-small") + text(204, 188, "telescope", "end", "pp-small");
  },
  says(v) {
    const M = telescoped(v);
    return `${M < 0 ? "The rays cross at P before the eyepiece, so the view is upside down." : "The eyepiece catches the light before it gathers at P, so the view is upright."} The two lenses stand ${say(v.f_obj + v.f_eye, "cm")} apart.`;
  },
  guesses: [
    { ask: "To magnify more, should the eyepiece have a longer or a shorter focal length? Halve it and see.", from: { f_obj: 60, f_eye: 10 }, to: { f_obj: 60, f_eye: 5 }, tell: "Shorter: the size goes from 6 to 12 times. The picture at P stays the same, and a stronger eyepiece lets you look at it from half the distance." },
    { ask: "Swap the eyepiece for a hollow lens of the same strength. Does the telescope still work?", from: { f_obj: 60, f_eye: 5 }, to: { f_obj: 60, f_eye: -5 }, tell: "Yes: just as large, but the right way up, and the tube is 10 cm shorter. The minus sign of the formula and that of the eyepiece cancel." },
  ],
};
// ---------- one wave a little further ----------
const step: Live = {
  id: "step", entries: ["constructive-interference", "destructive-interference"], title: "Send one wave a longer way", w: W, h: H, moves: true, keeps: false,
  caption: "Two equal waves start in step (black dots) and meet on the right. The lower one starts further back, by the path difference; the marks along it are one wavelength apart. The green curve is the sum of the two where both are present. All lengths are to one scale. Far slower than real.",
  controls: [
    { s: "Delta_l", name: "path difference", unit: "nm", min: 0, max: 1800, step: 5, start: 800 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 5, start: 600 },
  ],
  still: 0,
  finds: { "constructive-interference": (v) => v.Delta_l / v.lambda, "destructive-interference": (v) => v.Delta_l / v.lambda - 0.5 },
  draw(v, t) {
    const x1 = 176, K = 11, x0 = x1 - v.Delta_l / K, L = v.lambda / K, w = t * 1.6, at = (x: number, from: number): number => Math.cos((TAU * (x - from)) / L - w);
    let s = line(x1, 38, W, 38, "pp-thin") + line(x0, 100, W, 100, "pp-thin") + line(x1, 184, W, 184, "pp-thin") + line(x1, 10, x1, 232, "pp-thin pp-dash");
    s += curve(x1, W, (x) => 38 - 18 * at(x, x1), "pp-a", 200) + curve(x0, W, (x) => 100 - 18 * at(x, x0), "pp-b", 300) + curve(x1, W, (x) => 184 - 18 * (at(x, x1) + at(x, x0)), "pp-c pp-thick", 200);
    s += dot(x1, 38 - 18 * at(x1, x1), 4.5, "pp-line pp-full") + dot(x0, 100 - 18 * at(x0, x0), 4.5, "pp-line pp-full");
    if (v.Delta_l > 20) { s += line(x0, 130, x1, 130, "pp-line"); for (let x = x0; x <= x1 + 0.01; x += L) s += line(x, 125, x, 135, "pp-line"); s += text((x0 + x1) / 2, 150, `${sym("Δl")} = ${say(v.Delta_l / v.lambda, "", 3)} wavelengths`, x1 - x0 < 110 ? "end" : "middle", "pp-on").replace(`x="${n((x0 + x1) / 2)}"`, `x="${n(x1 - x0 < 110 ? x1 - 4 : (x0 + x1) / 2)}"`); }
    return s + text(x1 - 8, 43, "short way", "end", "pp-small pp-on") + text(12, 72, "long way", "start", "pp-small pp-on") + text(x1 - 8, 189, "sum", "end", "pp-small");
  },
  says(v) {
    const q = v.Delta_l / v.lambda, f = q % 1, a = 2 * Math.abs(Math.cos(Math.PI * q));
    const off = Math.abs(2 * q - Math.round(2 * q)) < 1e-6 ? "" : "very nearly ";
    if (f < 0.02 || f > 0.98) return `The two waves arrive ${off}in step. Together they swing ${off}twice as high as one, which means ${off}four times the intensity.`;
    if (Math.abs(f - 0.5) < 0.02) return off ? "Crests of one wave arrive almost exactly with troughs of the other, and the two nearly cancel." : "Crests of one wave arrive with troughs of the other, and the two cancel.";
    return `The path difference is neither a whole number of wavelengths nor a whole number and a half. The sum swings ${say(a * 100, "", 2)}% as high as one wave alone.`;
  },
  guesses: [
    { ask: "With a path difference of one wavelength the waves are in step. What happens at two?", from: { Delta_l: 600, lambda: 600 }, to: { Delta_l: 1200, lambda: 600 }, tell: "The same again. A wave repeats after each wavelength, so only the part beyond whole wavelengths counts." },
    { ask: "Add half a wavelength more. How strong is the sum?", from: { Delta_l: 1200, lambda: 600 }, to: { Delta_l: 1500, lambda: 600 }, tell: "It is gone. At two and a half wavelengths, every crest meets a trough, and equal waves cancel completely." },
    { ask: "Keep this path of 1500 nm, but take blue-green light of 500 nm. Do the waves still cancel?", from: { Delta_l: 1500, lambda: 600 }, to: { Delta_l: 1500, lambda: 500 }, tell: "No, they are in step: 1500 nm is exactly three of the shorter wavelengths. One and the same path can remove one colour and strengthen another." },
  ],
};

// ---------- the direction behind two slits ----------
/** How much further the light from one slit travels than that from the other, in wavelengths (slits in µm, wavelength in nm). */
export const ahead = ({ d, theta, lambda }: Values): number => (d * 1000 * Math.sin(theta * DEG)) / lambda;
const GLOW = (x: number, y: number, r: number, a: number, b: number, k: number, light: (q: number) => number, wide = 22): string => {
  let s = ""; // cells of light along an arc, from the direction a to b (radians below the horizontal are negative)
  for (let i = 0; i < k; i++) { const q = a + ((b - a) * i) / k, z = a + ((b - a) * (i + 1)) / k, I = light((q + z) / 2); if (I > 0.015) s += `<polygon points="${([[r, q], [r + wide, q], [r + wide, z], [r, z]] as P[]).map(([u, w]) => `${n(x + u * Math.cos(w))},${n(y - u * Math.sin(w))}`).join(" ")}" class="pp-light" fill-opacity="${Math.min(1, I).toFixed(2)}"/>`; }
  return s;
};
const ring = (x: number, y: number, r: number, a: number, b: number, wide = 22): string => `<polygon points="${[...range(a, b, 60).map((q): P => [x + r * Math.cos(q), y - r * Math.sin(q)]), ...range(b, a, 60).map((q): P => [x + (r + wide) * Math.cos(q), y - (r + wide) * Math.sin(q)])].map((p) => p.map(n).join(",")).join(" ")}" class="pp-dark"/>`;
const direction: Live = {
  id: "direction", entries: ["double-slit-maxima", "double-slit-minima"], title: "Look in another direction", w: W, h: H, moves: false, keeps: false,
  caption: "Light leaves two very narrow slits, in step. Towards a far point, both rays run side by side at the same angle, and one is longer by the green piece; its marks are one wavelength apart. Slits, wavelength and angle are true to each other. The arc shows how bright each direction looks far away; really it would be much larger. Colours are approximate.",
  controls: [
    { s: "theta", name: "direction", unit: "deg", min: 0, max: 30, step: 0.05, start: 14.5 },
    { s: "d", name: "distance between the slits", unit: "um", min: 2, max: 10, step: 0.1, start: 4 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 1, start: 500, marks: [["Red laser", 633]] },
  ],
  finds: { "double-slit-maxima": ahead, "double-slit-minima": (v) => ahead(v) - 0.5 },
  draw(v) {
    const x = 34, y = 148, K = 13, g = (v.d * K) / 2, a = v.theta * DEG, R = 262, u: P = [Math.cos(a), -Math.sin(a)], more = v.d * K * Math.sin(a), low: P = [x, y + g], up: P = [x, y - g];
    let s = line(x, 0, x, up[1] - 2.5, "pp-ground") + line(x, up[1] + 2.5, x, low[1] - 2.5, "pp-ground") + line(x, low[1] + 2.5, x, H, "pp-ground");
    for (let q = x - 4; q > 0; q -= (v.lambda / 1000) * K) s += line(q, 0, q, H, "pp-front");
    const lo = -Math.asin((H - y) / (R + 11)), hi = 32 * DEG;
    s += ring(x, y, R, lo - 0.1, hi) + `<g color="${colour(v.lambda)}">` + GLOW(x, y, R, lo - 0.1, hi, 260, (q) => Math.cos((Math.PI * v.d * 1000 * Math.sin(q)) / v.lambda) ** 2) + "</g>";
    s += line(x, y, x + (R - 4) * 1, y, "pp-thin pp-dash");
    const long = 168; // the two rays, up to where they leave the enlarged part
    s += arrow(up[0], up[1], up[0] + u[0] * long, up[1] + u[1] * long, "pp-a") + arrow(low[0], low[1], low[0] + u[0] * (long + more), low[1] + u[1] * (long + more), "pp-b");
    if (more > 1) {
      const foot: P = [low[0] + u[0] * more, low[1] + u[1] * more], step = (v.lambda / 1000) * K;
      s += line(up[0], up[1], foot[0], foot[1], "pp-line pp-dash") + line(low[0], low[1], foot[0], foot[1], "pp-c pp-thick");
      for (let q = 0; q <= more + 0.01; q += step) s += line(low[0] + u[0] * q - u[1] * -5, low[1] + u[1] * q + u[0] * 5, low[0] + u[0] * q, low[1] + u[1] * q, "pp-c");
    }
    s += line(x + (R - 14) * u[0], y + (R - 14) * u[1], x + (R - 2) * u[0], y + (R - 2) * u[1], "pp-c pp-thick") + line(x + (R + 24) * u[0], y + (R + 24) * u[1], x + (R + 34) * u[0], y + (R + 34) * u[1], "pp-c pp-thick");
    s = clip("direction", 0, 0, W, H, s);
    return s + text(x + R - 8, y + 18, "straight on", "end", "pp-small pp-on") + text(x + 12, 230, `${say(ahead(v), "", 3)} wavelengths longer`, "start", "pp-small pp-on");
  },
  says(v) {
    const q = ahead(v), I = Math.cos(Math.PI * q) ** 2, most = linesUpTo(v.d, v.lambda), off = Math.abs(2 * q - Math.round(2 * q)) < 0.004 ? "" : "almost ";
    const now = I > 0.985 ? `The two waves arrive ${off}in step: bright.` : I < 0.015 ? `The two waves arrive ${off}half a wave out of step: dark.` : `This direction has ${share(I * 100)} of the brightness of a bright line.`;
    return `${now} These slits have ${most} bright ${most === 1 ? "line" : "lines"} on each side of the middle.`;
  },
  guesses: [
    { ask: "Start straight on, where it is bright, and turn until the extra path is half a wave. What do you see?", from: { theta: 0, d: 2, lambda: 500 }, to: { theta: 7.2, d: 2, lambda: 500 }, tell: "Darkness, at 7.2°. Both slits send light there, but the two waves cancel." },
    { ask: "Move the slits closer, from 8.2 to 4.1 µm. Are there more bright lines now, or fewer?", from: { theta: 14.1, d: 8.2, lambda: 500 }, to: { theta: 14.1, d: 4.1, lambda: 500 }, tell: "Fewer, and wider apart. The extra path can never be longer than the distance between the slits, so only 8 whole waves fit instead of 16." },
  ],
};

// ---------- a thin film ----------
/** The extra path inside the film, in wavelengths of the light there. */
export const twice = ({ t, lambda, n: k }: Values): number => (2 * t) / (lambda / k);
/** Brightness of the light reflected by a film in air, as a share of the most: one of the two reflections is turned over. */
export const shine = (v: Values): number => Math.sin(Math.PI * twice(v)) ** 2;
const film: Live = {
  id: "film", entries: ["thin-film-whole-wavelengths", "thin-film-half-wavelengths"], title: "Blow a soap bubble thinner", w: W, h: H, moves: true, keeps: false,
  caption: "Light falls straight onto a film in air. The front reflects some of it (blue) and turns the wave over; the back reflects some (brown) without turning it, after a trip through the film and back. Green: the sum. The two reflections are taken as equally strong, which is very nearly so for such a film. They are drawn side by side to tell them apart. The strip shows how bright each thickness looks. Colours are approximate; far slower than real.",
  controls: [
    { s: "t", name: "thickness of the film", unit: "nm", min: 0, max: 800, step: 1, start: 365 },
    { s: "lambda", name: "wavelength in a vacuum", unit: "nm", min: 400, max: 700, step: 5, start: 650 },
    { s: "n", name: "refractive index of the film", unit: "", min: 1.2, max: 1.7, step: 0.01, start: 1.33, marks: [["Water", 1.333]] },
  ],
  still: 0,
  finds: { "thin-film-whole-wavelengths": twice, "thin-film-half-wavelengths": (v) => (twice(v) < 0.5 - 1e-12 ? NaN : twice(v) - 0.5) },
  draw(v, t) {
    const K = 0.09, top = 116, T = v.t * K, L = v.lambda * K, w = t * 1.8, q = twice(v), col = colour(v.lambda);
    // waves that run upwards: sideways swing against the height above the film
    const up = (x: number, A: number, ph: number, cls: string): string => path(range(0, 104, 104).map((h): P => [x + A * Math.cos((TAU * h) / L - w + ph), top - h]), cls);
    let s = matter(0, top, 250, T, v.n) + line(0, top, 250, top, "pp-line") + (T > 1 ? line(0, top + T, 250, top + T, "pp-line") : "");
    s += arrow(26, 14, 26, top, "pp-line") + arrow(26, top, 26, top + Math.max(T, 0.1), "pp-line", Math.min(8, T * 0.4)) + text(38, 26, "light", "start", "pp-small");
    s += line(84, top, 84, 12, "pp-thin") + line(140, top + T, 140, 12, "pp-thin") + line(210, top, 210, 12, "pp-thin") + up(84, 13, Math.PI, "pp-a") + up(140, 13, -TAU * q, "pp-b") + up(210, 0, 0, "pp-thin");
    s += path(range(0, 104, 104).map((h): P => [210 + 13 * (Math.cos((TAU * h) / L - w + Math.PI) + Math.cos((TAU * h) / L - w - TAU * q)), top - h]), "pp-c pp-thick") + dot(84, top, 3.5, "pp-a pp-full") + dot(140, top + T, 3.5, "pp-b pp-full");
    s += `<rect x="266" y="26" width="82" height="82" class="pp-dark"/><g color="${col}"><rect x="266" y="26" width="82" height="82" class="pp-light" fill-opacity="${shine(v).toFixed(3)}"/></g>` + text(307, 20, "seen from above", "middle", "pp-small") + text(238, Math.min(top + Math.max(T / 2 + 5, 16), 160), "film", "end", "pp-small pp-on");
    const x0 = 30, wide = 300, X = (z: number): number => x0 + (z / 800) * wide;
    s += `<rect x="${x0}" y="198" width="${wide}" height="14" class="pp-dark"/><g color="${col}">`;
    for (let i = 0; i < wide; i += 2) { const I = shine({ ...v, t: ((i + 1) / wide) * 800 }); if (I > 0.02) s += `<rect x="${x0 + i}" y="198" width="2" height="14" class="pp-light" fill-opacity="${I.toFixed(2)}"/>`; }
    s += "</g>" + `<polygon points="${n(X(v.t))},197 ${n(X(v.t) - 6)},187 ${n(X(v.t) + 6)},187" class="pp-line pp-head"/>`;
    for (const z of [0, 200, 400, 600, 800]) s += text(X(z), 228, z === 800 ? "800 nm" : z ? String(z) : "0", "middle", "pp-small");
    return s;
  },
  says(v) {
    const q = twice(v), I = shine(v), long = say(q, "", 3), off = Math.abs(2 * q - Math.round(2 * q)) < 0.004 ? "" : "almost ", path = `The way through the film and back is ${long} ${long === "1" ? "wavelength" : "wavelengths"} long, counted in the wavelength that the light has inside the film.`;
    if (q < 0.05) return "A film much thinner than a wavelength adds hardly any path. Only the turning over is left, so the two reflections all but cancel and the film looks black.";
    return `${path} ${I < 0.02 ? `With one reflection turned over, ${off}whole wavelengths mean ${off ? "hardly any light" : "darkness"}.` : I > 0.98 ? `With one reflection turned over, an extra half wavelength means that both arrive ${off}in step: bright.` : `The film reflects ${share(I * 100)} of the most that it can.`}`;
  },
  guesses: [
    { ask: "Let the film get thinner and thinner, down to almost nothing. Does it end up bright or dark?", from: { t: 122, lambda: 650, n: 1.33 }, to: { t: 4, lambda: 650, n: 1.33 }, tell: "Dark. There is no extra path any more, but one of the two reflections is still turned over, so they cancel. This holds for every colour." },
    { ask: "This film is just thick enough to be bright. Make it twice as thick. Brighter still?", from: { t: 122, lambda: 650, n: 1.33 }, to: { t: 244, lambda: 650, n: 1.33 }, tell: "No, dark. The extra path has grown from half a wavelength inside the film to a whole one, and the two reflections are out of step again." },
    { ask: "The film is dark in red light. How does the same film look in blue light of 450 nm?", from: { t: 244, lambda: 650, n: 1.33 }, to: { t: 244, lambda: 450, n: 1.33 }, tell: "Bright: 97% of the most. For blue light the same path is nearly one and a half of its wavelengths in the film. That is why a soap film shows colours in white light." },
  ],
};

// ---------- a mirror that moves ----------
export const fringes = ({ Delta_d, lambda_0 }: Values): number => (2 * Delta_d) / lambda_0; // the light covers the move there and back
const michelson: Live = {
  id: "michelson", entries: ["michelson-interferometer"], title: "Move the mirror", w: W, h: H, moves: false, keeps: true,
  caption: "Light is split in two at a half-silvered plate. One part goes to a fixed mirror (top), one to a mirror that you move (right), and they meet again on the way down. The patch shows the light there; it starts bright. Ways out and back are drawn side by side, and the move of the mirror is hugely enlarged. The curve shows the brightness for every position. Colours are approximate.",
  controls: [
    { s: "Delta_d", name: "distance that the mirror has moved", unit: "nm", min: 0, max: 2000, step: 5, start: 200 },
    { s: "lambda_0", name: "wavelength", unit: "nm", min: 400, max: 700, step: 5, start: 630 },
  ],
  finds: { "michelson-interferometer": fringes },
  draw(v, _t, kept) {
    const cx = 108, cy = 92, I = (d: number, q = v): number => Math.cos(Math.PI * fringes({ ...q, Delta_d: d })) ** 2, mx = 196 + v.Delta_d * 0.02;
    let s = line(cx - 18, cy + 18, cx + 18, cy - 18, "pp-ground") + line(cx - 26, 14, cx + 26, 14, "pp-ground") + line(196, cy - 26, 196, cy + 26, "pp-thin pp-dots") + line(mx, cy - 26, mx, cy + 26, "pp-ground");
    s += ray(22, cy, cx, cy, "pp-line", 0.6) + ray(cx - 3, cy, cx - 3, 15, "pp-a", 0.6) + ray(cx + 3, 15, cx + 3, 136, "pp-a", 0.35) + ray(cx, cy - 3, mx - 1, cy - 3, "pp-b", 0.6) + ray(mx - 1, cy + 3, cx - 3, cy + 3, "pp-b", 0.5) + ray(cx - 3, cy + 3, cx - 3, 136, "pp-b", 0.75);
    s += text(12, cy - 10, "light", "start", "pp-small") + text(cx + 34, 19, "fixed mirror", "start", "pp-small") + text(mx, cy + 42, "moving mirror", "middle", "pp-small");
    s += `<rect x="${cx - 26}" y="138" width="52" height="26" class="pp-dark"/><g color="${colour(v.lambda_0)}"><rect x="${cx - 26}" y="138" width="52" height="26" class="pp-light" fill-opacity="${I(v.Delta_d).toFixed(3)}"/></g>`;
    const x0 = 24, w = 312, X = (d: number): number => x0 + (d / 2000) * w, Y = (q: number): number => 214 - 30 * q;
    s += line(x0, 214, x0 + w, 214, "pp-thin") + (kept ? curve(x0, x0 + w, (x) => Y(I(((x - x0) / w) * 2000, kept)), "pp-kept", 200) : "") + curve(x0, x0 + w, (x) => Y(I(((x - x0) / w) * 2000)), "pp-a", 240) + dot(X(v.Delta_d), Y(I(v.Delta_d)), 5, "pp-c pp-full");
    for (const d of [0, 500, 1000, 1500, 2000]) s += text(X(d), 232, d === 2000 ? "2000 nm" : String(d), d === 2000 ? "end" : "middle", "pp-small").replace(`x="${n(X(2000))}"`, `x="${W - 4}"`);
    return s + text(cx + 34, 156, "what you see", "start", "pp-small");
  },
  says(v) {
    const m = fringes(v), I = Math.cos(Math.PI * m) ** 2;
    if (v.Delta_d === 0) return "Both ways are equally long, and the light is at its brightest.";
    return `The light on this way now travels ${say(2 * v.Delta_d, "nm", 4)} further, there and back. ${m < 1 - 1e-6 ? "The patch has not been fully bright again yet; it now has" : `The patch has been fully bright again ${["", "once", "twice"][Math.floor(m + 1e-6)] ?? `${Math.floor(m + 1e-6)} times`}, and now has`} ${share(I * 100)} of its full brightness.`;
  },
  guesses: [
    { ask: "Move the mirror by half a wavelength, 315 nm for this red light. Is it dark now?", from: { Delta_d: 0, lambda_0: 630 }, to: { Delta_d: 315, lambda_0: 630 }, tell: "No, fully bright again. The light goes to the mirror and back, so its path has grown by a whole wavelength: the patch has gone dark and bright again once." },
    { ask: "How far must the mirror move from there to make it dark?", from: { Delta_d: 315, lambda_0: 630 }, to: { Delta_d: 475, lambda_0: 630 }, tell: "By about 160 nm, a quarter of the wavelength. This is how tiny moves can be measured: you count how often the light goes from bright to dark." },
  ],
};
// ---------- one slit ----------
/** The path difference between the two edges of a slit, in wavelengths (slit in µm, wavelength in nm). */
export const edges = ({ a, theta, lambda }: Values): number => (a * 1000 * Math.sin(theta * DEG)) / lambda;
export const sinc = (b: number): number => (Math.abs(b) < 1e-9 ? 1 : Math.sin(b) / b);
const FAN = { x: 180, y: 24, r: 146, wide: 24 };
const down = (q: number): number => q - Math.PI / 2; // directions are measured from straight on, which is down the page
/** The screen all round, with its light. */
const screen = (nm: number, light: (q: number) => number, k = 340): string => ring(FAN.x, FAN.y, FAN.r, down(-85 * DEG), down(85 * DEG), FAN.wide) + `<g color="${colour(nm)}">${GLOW(FAN.x, FAN.y, FAN.r, down(-85 * DEG), down(85 * DEG), k, (q) => light(q + Math.PI / 2), FAN.wide)}</g>`;
const spoke = (q: number, a: number, b: number, cls: string): string => line(FAN.x + a * Math.sin(q), FAN.y + a * Math.cos(q), FAN.x + b * Math.sin(q), FAN.y + b * Math.cos(q), cls);
function slit(id: string, entries: string[], title: string, bright: boolean, guesses: Live["guesses"]): Live {
  return {
    id, entries, title, w: W, h: H, moves: false, keeps: true,
    caption: `Seen from above: light passes a narrow slit (top) and spreads to a screen all round it, really much further away. The slit and the waves in front of it are enlarged to one scale; the angles are true. Brightness is drawn as its square root, so that the faint parts show. Dashed lines: the first dark place on each side. Green: your direction. Colours are approximate.${bright ? "" : " The half phase β of the formula is π times the path difference between the two edges, counted in wavelengths."}`,
    controls: [
      { s: "a", name: "width of the slit", unit: "um", min: 0.5, max: 5, step: 0.01, start: 2 },
      { s: "theta", name: "direction", unit: "deg", min: bright ? 1 : 0, max: 80, step: 0.1, start: bright ? 8 : 16 },
      { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 1, start: 550, marks: [["Red laser", 633]] },
      ...(bright ? [{ s: "I_0", name: "intensity straight on", unit: "W/m^2", min: 0.1, max: 2, step: 0.1, start: 1, more: true } as Control] : []),
    ],
    finds: Object.fromEntries(entries.map((e) => [e, e === "single-slit-minima" ? edges : e === "single-slit-half-phase" ? (v: Values) => Math.PI * edges(v) : (v: Values) => v.I_0 * sinc(Math.PI * edges(v)) ** 2])),
    draw(v, _t, kept) {
      const { x, y, r, wide } = FAN, K = 9, g = (v.a * K) / 2, q = v.theta * DEG, first = Math.asin(v.lambda / (v.a * 1000));
      let s = screen(v.lambda, (u) => Math.abs(sinc(Math.PI * edges({ ...v, theta: u / DEG }))));
      for (let z = y - 3; z > 0; z -= (v.lambda / 1000) * K) s += line(x - 60, z, x + 60, z, "pp-front");
      s += line(60, y, x - g, y, "pp-ground") + line(x + g, y, 300, y, "pp-ground");
      if (!Number.isNaN(first)) for (const w of [-1, 1]) s += spoke(w * first, 6, r - 3, "pp-line pp-dash");
      if (kept) { const f = Math.asin(kept.lambda / (kept.a * 1000)); if (!Number.isNaN(f)) for (const w of [-1, 1]) s += spoke(w * f, r + wide + 2, r + wide + 12, "pp-line pp-kept"); }
      s += spoke(q, 6, r - 3, "pp-c pp-thick") + spoke(q, r + wide + 2, r + wide + 11, "pp-c pp-thick");
      const I = sinc(Math.PI * edges(v)) ** 2;
      return s + text(54, 20, "slit", "end", "pp-small") + (bright ? text(x, 226, `${share(I * 100)} of the intensity straight on`, "middle", "pp-small") : text(x, 226, `path difference between the two edges: ${say(edges(v), "", 3)} ${sym("λ")}`, "middle", "pp-small"));
    },
    says(v) {
      const q = edges(v), I = sinc(Math.PI * q) ** 2, first = Math.asin(v.lambda / (v.a * 1000)) / DEG, near = Math.round(q), dark = !Number.isNaN(first) && near >= 1 && Math.abs(q - near) < 0.02, off = Math.abs(q - near) < 0.002 ? "" : "almost ";
      const wide = Number.isNaN(first) ? "This slit is narrower than a wavelength, so there is no dark direction at all." : `The bright middle reaches ${say(first, "deg")} to each side.`;
      if (bright) return `${wide} ${dark ? `Your direction is ${off}dark.` : Number.isNaN(first) ? "Light goes to every side." : q < 1 ? "Your direction lies inside it." : "Your direction lies outside it, in one of the faint side lines."}`;
      if (q < 1e-9) return `${wide} Straight on, light from every part of the slit arrives in step.`;
      return `${wide} ${dark ? `In your direction the light from the parts of the slit ${off}cancels.` : `Your direction gets ${share(I * 100)} of the intensity straight on.`}`;
    },
    guesses,
  };
}
const slitDark = slit("slit", ["single-slit-minima", "single-slit-half-phase"], "Squeeze the light", false, [
  { ask: "Make the slit four times narrower. Does the bright middle get narrower too?", from: { a: 4, theta: 0, lambda: 550 }, to: { a: 1, theta: 0, lambda: 550 }, tell: "No, much wider: it now reaches 33° to each side instead of 8°. The tighter you squeeze light, the more it spreads." },
  { ask: "Make the slit narrower than one wavelength. Where is the first dark place now?", from: { a: 1, theta: 0, lambda: 550 }, to: { a: 0.5, theta: 0, lambda: 550 }, tell: "Nowhere. The formula would need a sine of 1.1, and no angle has that. The light spreads to all sides." },
  { ask: "Change blue light to red. What happens to the pattern?", from: { a: 2, theta: 0, lambda: 450 }, to: { a: 2, theta: 0, lambda: 650 }, tell: "It spreads out: the bright middle reaches 19° instead of 13°. What counts is the width of the slit measured in wavelengths." },
]);
const slitLight = slit("slit-light", ["single-slit-intensity"], "How bright are the side lines?", true, [
  { ask: "Go half as far to the side as the first dark place (as measured by the sine of the angle). Is half of the intensity left?", from: { a: 2, theta: 1, lambda: 550, I_0: 1 }, to: { a: 2, theta: 7.9, lambda: 550, I_0: 1 }, tell: "A little less: 41%. The field is still at 64%, and the intensity goes with its square." },
  { ask: "Now go to the middle of the first bright line at the side. How bright is it, compared with the centre?", from: { a: 2, theta: 7.9, lambda: 550, I_0: 1 }, to: { a: 2, theta: 23.2, lambda: 550, I_0: 1 }, tell: "Only 4.7%. This is so for any slit that has such a line: its width moves the lines but does not change how bright they are beside the centre." },
]);

// ---------- a grating ----------
export const order = ({ d, m, lambda }: Values): number => Math.asin((m * lambda) / (d * 1000)) / DEG; // NaN if the line does not exist
const grating: Live = {
  id: "grating", entries: ["diffraction-grating"], title: "Spread the light with a grating", w: W, h: H, unit: "deg", moves: false, keeps: true,
  caption: "Seen from above: light of one colour falls straight onto a grating of very many fine lines (top) and leaves it only in certain directions, drawn to a far screen that bends all round. The angles are true; the grating is enlarged, and only a few of its openings are shown. How bright the lines are is not shown. Colours are approximate.",
  controls: [
    { s: "d", name: "distance between the lines of the grating", unit: "um", min: 1, max: 6, step: 0.01, start: 2 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 1, start: 550, marks: [["Red laser", 633]] },
    { s: "m", name: "number of the bright line", unit: "", min: -3, max: 3, step: 1, start: 1, whole: true },
  ],
  finds: { "diffraction-grating": order },
  draw(v, _t, kept) {
    const { x, y, r, wide } = FAN, K = 9, q = order(v) * DEG, col = colour(v.lambda), top = linesUpTo(v.d, v.lambda), along = Math.abs(q) > (90 - 1e-4) * DEG;
    let s = ring(x, y, r, down(-90 * DEG), down(90 * DEG), wide) + `<g color="${col}">`;
    for (let k = -top; k <= top; k++) { const a = order({ ...v, m: k }) * DEG; s += GLOW(x, y, r, down(Math.max(-90 * DEG, a - 0.7 * DEG)), down(Math.min(90 * DEG, a + 0.7 * DEG)), 1, () => 1, wide); }
    s += "</g>";
    for (let k = -top; k <= top; k++) { const a = order({ ...v, m: k }) * DEG; s += spoke(a, 6, r - 2, "pp-front"); }
    for (let z = y - 3; z > 0; z -= (v.lambda / 1000) * K) s += line(x - 60, z, x + 60, z, "pp-front");
    for (let k = -30; k < 30; k++) { const a = x + (k + 0.5) * v.d * K; const [e, f] = [Math.max(x - 72, a - v.d * K + 3), Math.min(x + 72, a - 1)]; if (f > e) s += line(e, y, f, y, "pp-ground"); }
    s += line(x, y, x, y + r - 3, "pp-thin pp-dash");
    if (kept) { const a = order(kept) * DEG; if (!Number.isNaN(a)) s += spoke(a, 6, r - 3, "pp-line pp-kept"); }
    if (!Number.isNaN(q) && !along) { s += spoke(q, 6, r - 3, "pp-c pp-thick") + (Math.abs(q) > 0.08 ? arc(x, y, 60, Math.min(-Math.PI / 2, down(q)), Math.max(-Math.PI / 2, down(q)), "pp-b") : ""); if (Math.abs(q) > 0.08) { const u = Math.abs(q) > 0.4 ? q / 2 : q + Math.sign(q) * 0.2; s += text(x + 72 * Math.sin(u), y + 72 * Math.cos(u) + 5, sym("θ"), "middle", "pp-on"); } }
    return s + text(x, 226, Number.isNaN(q) || along ? `there is no bright line with ${sym("m")} = ${say(v.m)}` : `green: the bright line with ${sym("m")} = ${say(v.m)}`, "middle", "pp-small");
  },
  says(v) {
    const top = linesUpTo(v.d, v.lambda), have = `This grating has ${top || "no"} bright ${top === 1 ? "line" : "lines"} on each side of the middle.`;
    if (Math.abs(v.m) * v.lambda > v.d * 1000 * (1 + 1e-9)) return `${have} Line ${say(v.m)} would need a sine above 1.`;
    if (Math.abs(v.m) > top) return `${have} Line ${say(v.m)} would leave at 90°, along the grating, and reach no screen.`;
    if (Math.abs(v.m) < 1e-9) return `${have} Line 0 goes straight on for every colour.`;
    return `${have} In the direction of line ${say(v.m)}, the light from each opening travels ${Math.abs(v.m) === 1 ? "one wavelength" : `${say(Math.abs(v.m))} wavelengths`} further than that from the next.`;
  },
  guesses: [
    { ask: "Take a grating with lines twice as close together. Where does the first bright line go?", from: { d: 2, lambda: 550, m: 1 }, to: { d: 1, lambda: 550, m: 1 }, tell: "Further out, from 16° to 33°. With less distance between the lines, the light must leave at a larger angle to get one wavelength ahead." },
    { ask: "On this fine grating, look for the second bright line. Where is it?", from: { d: 1, lambda: 550, m: 1 }, to: { d: 1, lambda: 550, m: 2 }, tell: "There is none. Two wavelengths make 1100 nm, more than the 1000 nm between the lines, so no direction gives a path difference that long." },
    { ask: "Which is sent further to the side, blue light or red?", from: { d: 2, lambda: 450, m: 1 }, to: { d: 2, lambda: 650, m: 1 }, tell: "Red: 19° against 13° for blue. The longer wave needs a larger angle to get one wavelength ahead." },
  ],
};

// ---------- one star or two ----------
/** Smallest angle between two points seen apart, in arcseconds (wavelength in nm, opening in m). */
export const limit = ({ lambda, D }: Values): number => ((1.22 * lambda * 1e-9) / D / DEG) * 3600;
/** Brightness of the image of a point behind a round opening; u = 3.83 at its first dark ring. */
const AIRY = range(0, 60, 1200).map((u) => { if (u < 1e-6) return 1; let j = 0; for (let i = 0; i < 90; i++) { const a = ((i + 0.5) * Math.PI) / 90; j += Math.cos(a - u * Math.sin(a)); } return ((2 * j) / 90 / u) ** 2; });
export const airy = (u: number): number => AIRY[Math.min(1200, Math.round(u * 20))];
const APART = 0.5, PX = 100; // arcseconds between the two stars; drawing units for an arcsecond
const stars: Live = {
  id: "stars", entries: ["rayleigh-criterion"], title: "One star or two?", w: W, h: H, unit: "arcsec", moves: false, keeps: false,
  caption: "Two equally bright stars, half an arcsecond apart (an arcsecond is a 3600th of a degree), seen through a round opening. Top: the view, always on one scale, with its brightest point drawn white. Below: the brightness along the line through both. The green bar is the smallest distance that the formula lets you tell apart. Perfect lenses or mirrors and still air are assumed.",
  controls: [
    { s: "D", name: "diameter of the opening", unit: "m", min: 0.1, max: 2.5, step: 0.01, start: 0.2 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 5, start: 550 },
  ],
  finds: { "rayleigh-criterion": limit },
  draw(v) {
    const th = limit(v) * PX, half = (APART * PX) / 2, cx = 180, cy = 62, cell = 4, I = (x: number, y: number): number => airy((3.8317 * Math.hypot(x - half, y)) / th) + airy((3.8317 * Math.hypot(x + half, y)) / th), most = Math.max(...range(0, 50, 50).map((x) => I(x, 0)));
    let s = `<rect x="40" y="10" width="280" height="104" class="pp-dark"/><g color="#fff">`;
    for (let y = -50; y < 50; y += cell) for (let x = -138; x < 138; x += cell) { const q = I(x + cell / 2, y + cell / 2) / most; if (q > 0.012) s += `<rect x="${cx + x}" y="${cy + y}" width="${cell}" height="${cell}" class="pp-light" fill-opacity="${Math.min(1, q).toFixed(2)}"/>`; }
    const base = 192;
    s += "</g>" + line(40, base, 320, base, "pp-thin") + curve(40, 320, (x) => base - (60 * I(x - cx, 0)) / most, "pp-a", 280);
    for (const w of [-1, 1]) s += line(cx + w * half, base, cx + w * half, base + 7, "pp-line");
    return s + line(cx - th / 2, 218, cx + th / 2, 218, "pp-c pp-thick") + line(cx - th / 2, 213, cx - th / 2, 223, "pp-c") + line(cx + th / 2, 213, cx + th / 2, 223, "pp-c") + text(8, 236, "limit", "start", "pp-small") + text(352, 236, `stars ${APART}″ apart`, "end", "pp-small");
  },
  says(v) {
    const q = APART / limit(v), need = ((1.22 * v.lambda * 1e-9) / ((APART / 3600) * DEG));
    if (Math.abs(q - 1) < 0.03) return "This is about the limit: the middle of each star's disc falls on the first dark ring of the other, or very near it. You can only just tell that there are two.";
    return q > 1 ? `The stars are seen apart. An opening of ${say(need, "m", 2)} would be just enough for this wavelength.` : `The two discs run into each other. It would take an opening of ${say(need, "m", 2)} to tell the stars apart at this wavelength.`;
  },
  guesses: [
    { ask: "Is it more magnification that you need, or a wider opening? Widen it from 0.14 to 0.42 m.", from: { D: 0.14, lambda: 550 }, to: { D: 0.42, lambda: 550 }, tell: "A wider opening. Each star shrinks to a third of its size and the two come apart. Enlarging the picture would enlarge the blur with it." },
    { ask: "Keep the opening at 0.25 m. Does it help to look in violet light instead of red?", from: { D: 0.25, lambda: 700 }, to: { D: 0.25, lambda: 400 }, tell: "Yes. The limit drops from 0.70 to 0.40 arcseconds. A shorter wavelength spreads less at the edge of the opening." },
    { ask: "Take an opening of 2.4 m instead of 0.24 m. How much finer is the detail?", from: { D: 0.24, lambda: 550 }, to: { D: 2.4, lambda: 550 }, tell: "Ten times finer: 0.058 instead of 0.58 arcseconds. Ten times the opening, a tenth of the angle." },
  ],
};

// ---------- X-rays in a crystal ----------
export const bragg = ({ m, lambda, d }: Values): number => Math.asin((m * lambda) / (2 * d)) / DEG; // NaN if no angle is large enough
const crystal: Live = {
  id: "crystal", entries: ["bragg-law"], title: "Bounce X-rays off a crystal", w: W, h: H, unit: "deg", moves: false, keeps: true,
  caption: "X-rays meet two neighbouring layers of atoms (dots) at the angle where the reflections of all layers add up. The ray to the lower layer has a longer way, by the two green pieces; their marks are one wavelength apart. Layers, wavelength and angle are true to each other. The angle is measured from the layers. The distance between atoms along a layer is only an example.",
  controls: [
    { s: "d", name: "distance between the layers", unit: "nm", min: 0.1, max: 0.5, step: 0.002, start: 0.3 },
    { s: "lambda", name: "wavelength of the X-rays", unit: "nm", min: 0.05, max: 0.3, step: 0.001, start: 0.15 },
    { s: "m", name: "order (whole wavelengths of extra way)", unit: "", min: 1, max: 4, step: 1, start: 1, whole: true },
  ],
  finds: { "bragg-law": bragg },
  draw(v, _t, kept) {
    const K = 240, x = 156, y = 98, D = v.d * K, q = bragg(v) * DEG, c = Math.cos(q), z = Math.sin(q);
    let s = "";
    for (const yy of [y, y + D]) { s += line(0, yy, 312, yy, "pp-thin"); for (let a = x - 144; a <= 312; a += 36) s += dot(a, yy, 4, "pp-line pp-full"); }
    s += span(328, y, 328, y + D, "", 1) + text(338, y + D / 2 + 5, sym("d"), "start", "pp-on");
    if (kept) { const u = bragg(kept) * DEG; if (!Number.isNaN(u)) for (const w of [-1, 1]) s += line(x, y, x + w * 300 * Math.cos(u), y - 300 * Math.sin(u), "pp-line pp-kept"); }
    if (Number.isNaN(q)) return clip("crystal", 0, 0, W, H, s) + text(x, 50, "no angle works", "middle", "pp-on");
    const far = 400;
    for (const [yy, cls] of [[y, "pp-a"], [y + D, "pp-b"]] as const) for (const w of [-1, 1]) s += line(x + w * far * c, yy - far * z, x, yy, cls);
    s += arrow(x - 70 * c, y - 70 * z, x - 58 * c, y - 58 * z, "pp-a", 10) + arrow(x + 78 * c, y - 78 * z, x + 90 * c, y - 90 * z, "pp-a", 10);
    const p = D * z, step = v.lambda * K; // each extra piece
    for (const w of [-1, 1]) {
      s += line(x, y, x + w * p * c, y + D - p * z, "pp-line pp-dash") + line(x, y + D, x + w * p * c, y + D - p * z, "pp-c pp-thick");
    }
    for (let k = 0; k <= v.m + 1e-6; k++) { const u = k * step - p, w = Math.sign(u) || 1, a = Math.abs(u), px = x + w * a * c, py = y + D - a * z; s += line(px - w * z * 6, py - c * 6, px + w * z * 6, py + c * 6, "pp-c"); }
    s += arc(x, y, 40, 0, q, "pp-c") + arc(x, y, 40, Math.PI - q, Math.PI, "pp-c");
    s = clip("crystal", 0, 0, W, H, s);
    return s + text(x + 54 * Math.cos(q / 2), y - 54 * Math.sin(q / 2) + (q < 0.5 ? -8 : 5), sym("θ"), "middle", "pp-on") + text(8, 236, `extra way: ${say(v.m)} ${v.m === 1 ? "wavelength" : "wavelengths"}`, "start", "pp-small pp-on");
  },
  says(v) {
    const q = bragg(v), top = Math.floor((2 * v.d) / v.lambda + 1e-9);
    if (Number.isNaN(q)) return `The extra way can never be longer than twice the distance between the layers, ${say(2 * v.d, "nm")}, and that is too short for this order.`;
    return `The arriving ray is turned by ${say(2 * q, "deg")} in all. These layers and this wavelength allow ${top === 1 ? "only the first order" : `the orders up to ${top}`}.`;
  },
  guesses: [
    { ask: "Take a crystal whose layers are half as far apart. Do the X-rays come off flatter or steeper?", from: { d: 0.4, lambda: 0.15, m: 1 }, to: { d: 0.2, lambda: 0.15, m: 1 }, tell: "Steeper: 22° instead of 11°. The closer the layers, the larger the angle. So the angle tells you the distance between the layers." },
    { ask: "Use a wavelength of 0.25 nm on layers 0.12 nm apart. At which angle do the reflections add up?", from: { d: 0.2, lambda: 0.25, m: 1 }, to: { d: 0.12, lambda: 0.25, m: 1 }, tell: "At none. The extra way is at most 0.24 nm, less than one wavelength. Visible light, with waves far longer still, cannot show the layers of atoms at all." },
    { ask: "Go from the first order to the second. Does the angle double?", from: { d: 0.2, lambda: 0.15, m: 1 }, to: { d: 0.2, lambda: 0.15, m: 2 }, tell: "It more than doubles, from 22° to 49°. The sine of the angle doubles, and at larger angles the sine grows ever more slowly." },
  ],
};
// ---------- two beams on one screen ----------
/** The brightest and the darkest intensity where two beams overlap: their fields add up or are taken from each other. */
export const extremes = ({ I_1, I_2 }: Values): [number, number] => { const a = Math.sqrt(I_1), b = Math.sqrt(I_2); return [(a + b) ** 2, (a - b) ** 2]; };
export const overlap = (v: Values, phase = v.phi_1 - v.phi_2): number => { const a = Math.sqrt(v.I_1), b = Math.sqrt(v.I_2); return (a + b * Math.cos(phase * DEG)) ** 2 + (b * Math.sin(phase * DEG)) ** 2; };
export const clear = (v: Values): number => { const [a, b] = extremes(v); return (a - b) / (a + b); };
function beams(id: string, entry: string, title: string, place: boolean, guesses: Live["guesses"]): Live {
  const x0 = 44, x1 = 300, mid = (x0 + x1) / 2, base = 150, up = 128 / 40, X = (deg: number): number => mid + (deg / 720) * (x1 - x0);
  return {
    id, entries: [entry], title, w: W, h: H, moves: false, keeps: true,
    caption: `Two beams of light of one colour cross on a screen, so that the phase between them changes evenly along it. Below: how the screen looks. Above: the intensity along it, always on one scale. The dashed line is what the two beams would give if their intensities were only added.${place ? " The green dot is the place with your two phases." : ""} The light is taken as perfectly coherent.`,
    controls: [
      { s: "I_1", name: "intensity of the first beam", unit: "W/m^2", min: 0.1, max: 10, step: 0.1, start: 8 },
      { s: "I_2", name: "intensity of the second beam", unit: "W/m^2", min: 0.1, max: 10, step: 0.1, start: place ? 8 : 2 },
      ...(place ? [{ s: "phi_1", name: "phase of the first wave", unit: "deg", min: 0, max: 360, step: 5, start: 60 }, { s: "phi_2", name: "phase of the second wave", unit: "deg", min: 0, max: 360, step: 5, start: 0 }] : []),
    ],
    finds: { [entry]: place ? overlap : clear },
    draw(v, _t, kept) {
      const Y = (I: number): number => base - I * up, wave = (q: Values, cls: string): string => curve(x0, x1, (x) => Y(overlap(q, ((x - mid) / (x1 - x0)) * 720)), cls, 160), [hi, lo] = extremes(v);
      let s = line(x0, base, x1, base, "pp-line") + line(x0, base, x0, 14, "pp-thin") + line(x0, Y(v.I_1 + v.I_2), x1, Y(v.I_1 + v.I_2), "pp-thin pp-dash");
      for (const q of [0, 20, 40]) s += line(x0 - 4, Y(q), x0, Y(q), "pp-line") + text(x0 - 7, Y(q) + 5, String(q), "end", "pp-small");
      s += text(x0 + 6, 16, "W/m²", "start", "pp-small pp-on") + (kept ? wave(kept, "pp-kept") : "") + wave(v, "pp-a");
      const gap = Math.max(0, 14 - (Y(lo) - Y(hi))) / 2, low = Math.min(base + 5, Y(lo) + 5 + gap);
      s += text(x1 + 8, Math.max(20, Math.min(low - 14, Y(hi) + 5 - gap)), say(hi, "", 3), "start", "pp-small") + text(x1 + 8, low, say(lo < 1e-9 ? 0 : lo, "", 3), "start", "pp-small");
      s += `<rect x="${x0}" y="164" width="${x1 - x0}" height="34" class="pp-dark"/><g color="${colour(633)}">`;
      for (let x = x0; x < x1; x += 2) { const I = overlap(v, ((x + 1 - mid) / (x1 - x0)) * 720) / 40; if (I > 0.004) s += `<rect x="${x}" y="164" width="2" height="34" class="pp-light" fill-opacity="${I.toFixed(3)}"/>`; }
      s += "</g>";
      for (const q of [-360, -180, 0, 180, 360]) s += line(X(q), 200, X(q), 205, "pp-line") + text(X(q), 220, `${say(q)}°`, "middle", "pp-small");
      s += text(mid, 236, "phase difference", "middle", "pp-small");
      if (place) { const q = X(v.phi_1 - v.phi_2); s += line(q, Y(overlap(v)), q, 198, "pp-c pp-dash") + dot(q, Y(overlap(v)), 5.5, "pp-c pp-full"); }
      return s;
    },
    says(v) {
      const [hi, lo] = extremes(v), sum = v.I_1 + v.I_2, I = overlap(v);
      if (!place) return `The brightest places get ${say(hi, "W/m^2")}, the darkest ${say(lo < 1e-9 ? 0 : lo, "W/m^2")}. ${lo < 1e-9 ? "Equal beams cancel completely there: no lines can be clearer." : "The beams are not equal, so the dark lines are never quite black."}`;
      return `${Math.abs(I / sum - 1) < 1e-9 ? "Here the two intensities are only added" : Math.abs(I / sum - 1) < 0.05 ? "Here the two waves hardly help or hinder each other: the intensity is about the sum of the two beams" : I > sum ? `Here the two waves help each other: the intensity is ${say(I / sum, "", 2)} times the sum of the two beams` : I < 1e-9 ? "Here the two waves cancel, and it is dark" : `Here the two waves work against each other: the intensity is only ${share((100 * I) / sum)} of the sum of the two beams`}. Averaged over the whole screen, the light is exactly that sum.`;
    },
    guesses,
  };
}
const clearLines = beams("clear-lines", "visibility-two-beams", "Weaken one of the beams", false, [
  { ask: "Make one of two equal beams four times weaker. Are the lines still clear?", from: { I_1: 8, I_2: 8 }, to: { I_1: 8, I_2: 2 }, tell: "Yes: the visibility drops only from 1 to 0.8. It is the fields that add up, and the field of the weaker beam is still half as strong." },
  { ask: "One beam has only a hundredth of the intensity of the other. Can you still see lines?", from: { I_1: 10, I_2: 10 }, to: { I_1: 10, I_2: 0.1 }, tell: "Faint ones: the visibility is still 0.2. A hundredth of the intensity is a tenth of the field, enough to make the brightness swing between 8.1 and 12.1." },
]);
const twoBeams = beams("two-beams", "two-beam-interference", "Add two beams of light", true, [
  { ask: "Two equal beams of 5 W/m² meet in step. Is the intensity there 10 W/m²?", from: { I_1: 5, I_2: 5, phi_1: 90, phi_2: 0 }, to: { I_1: 5, I_2: 5, phi_1: 0, phi_2: 0 }, tell: "No, 20 W/m². The fields add up to twice the field, and the intensity goes with its square. The extra light is taken from the dark places, which get none." },
  { ask: "Turn one of the two waves by half a turn, 180°. What is left?", from: { I_1: 5, I_2: 5, phi_1: 0, phi_2: 0 }, to: { I_1: 5, I_2: 5, phi_1: 180, phi_2: 0 }, tell: "Nothing at this place: two beams make darkness. With equal beams the fields cancel completely." },
  { ask: "Shift both phases by the same 90°. What changes?", from: { I_1: 5, I_2: 5, phi_1: 60, phi_2: 0 }, to: { I_1: 5, I_2: 5, phi_1: 150, phi_2: 90 }, tell: "Nothing at all. Only the difference of the two phases is in the formula." },
]);

// ---------- light of many colours ----------
const MIDDLE = 550; // THz, the middle of the range of frequencies
/** Time in fs after which evenly spread frequencies have all cancelled: when the outermost two are one whole turn apart. */
export const inStep = (spread: number): number => 1000 / spread;
const C_UM = 0.299792458; // µm in a femtosecond
function colours(id: string, entry: string, title: string, long: boolean, guesses: Live["guesses"]): Live {
  const spreadOf = (v: Values): number => (long ? 1000 / v.tau_c : v.Delta_nu), x0 = 22, end = 60, K = 316 / end; // the axis is 60 fs long, or the way of light in that time
  return {
    id, entries: [entry], title, w: W, h: H, unit: long ? "um" : "fs", moves: false, keeps: true,
    caption: `Light that holds a range of frequencies, spread evenly about ${MIDDLE} THz. Top: the lowest, the middle and the highest of them, which start in step on the left. Below: the sum of all in the range. The dashed line is the ${long ? "coherence length" : "coherence time"}, where the evenly spread waves cancel for the first time. The axis always has the same scale.`,
    controls: long
      ? [{ s: "tau_c", name: "coherence time of the light", unit: "fs", min: 3.4, max: 50, step: 0.1, start: 12 }]
      : [{ s: "Delta_nu", name: "width of the range of frequencies", unit: "THz", min: 20, max: 300, step: 1, start: 80 }],
    finds: { [entry]: (v) => inStep(spreadOf(v)) * (long ? C_UM : 1) },
    draw(v, _t, kept) {
      const B = spreadOf(v), T = inStep(B), X = (t: number): number => x0 + t * K, one = (y: number, f: number, cls: string, name: string): string => curve(x0, x0 + 316, (x) => y - 11 * Math.cos((TAU * f * (x - x0)) / K / 1000), cls, 420) + text(x0, y - 15, name, "start", "pp-small pp-on");
      let s = one(33, MIDDLE - B / 2, "pp-b", `lowest, ${say(MIDDLE - B / 2, "THz")}`) + one(76, MIDDLE, "pp-c", `middle, ${MIDDLE} THz`) + one(119, MIDDLE + B / 2, "pp-a", `highest, ${say(MIDDLE + B / 2, "THz")}`);
      const env = (b: number, x: number): number => 30 * Math.abs(sinc((Math.PI * b * (x - x0)) / K / 1000));
      s += text(x0 + 316, 142, "all together", "end", "pp-small") + line(x0, 176, x0 + 316, 176, "pp-thin") + curve(x0, x0 + 316, (x) => 176 - 30 * sinc((Math.PI * B * (x - x0)) / K / 1000) * Math.cos((TAU * MIDDLE * (x - x0)) / K / 1000), "pp-line", 600);
      if (kept) s += curve(x0, x0 + 316, (x) => 176 - env(spreadOf(kept), x), "pp-kept", 160);
      for (const [a, b] of [[21, 45], [64, 88], [107, 131], [146, 212]]) s += line(X(T), a, X(T), b, "pp-line pp-dash");
      s += line(x0, 212, x0 + 316, 212, "pp-line");
      const marks: [number, string][] = long ? [0, 5, 10, 15].map((q) => [q / C_UM, q === 15 ? "15 µm" : String(q)]) : [0, 20, 40, 60].map((q) => [q, q === 60 ? "60 fs" : String(q)]);
      for (const [q, name] of marks) s += line(X(q), 208, X(q), 216, "pp-line") + text(q === end ? W - 6 : X(q), 231, name, q === end ? "end" : "middle", "pp-small");
      return s;
    },
    says(v) {
      const B = spreadOf(v), T = inStep(B);
      return long ? `The frequencies in this light span ${say(B, "THz")}. The waves stay roughly in step for ${say((T * MIDDLE) / 1000, "", 2)} of the middle wave's wavelengths.` : `The waves stay roughly in step for ${say((T * MIDDLE) / 1000, "", 2)} swings of the middle one. By then the highest frequency has made exactly one swing more than the lowest.`;
    },
    guesses,
  };
}
const inTime = colours("in-step", "coherence-time", "How long do the colours stay in step?", false, [
  { ask: "Double the range of frequencies. Do the waves stay in step for longer or for less time?", from: { Delta_nu: 50 }, to: { Delta_nu: 100 }, tell: "For half the time, 10 fs instead of 20 fs. The faster and the slower waves drift apart twice as quickly." },
  { ask: "Take all colours at once, a range of 300 THz. For how many swings do they stay in step?", from: { Delta_nu: 50 }, to: { Delta_nu: 300 }, tell: "Fewer than two: 3.3 fs in all. This is why white light shows interference only when the two paths are almost equally long." },
]);
const inLength = colours("in-step-length", "coherence-length", "How far do the colours stay in step?", true, [
  { ask: "The coherence time is 26.6 fs. Is the coherence length nearer to a metre or to a hundredth of a millimetre?", from: { tau_c: 10 }, to: { tau_c: 26.6 }, tell: "It is 8 µm, a little less than a hundredth of a millimetre. Light is fast, but in each femtosecond it covers only 0.3 µm." },
  { ask: "Two paths in an instrument differ by 10 µm. Can light with a coherence time of 10 fs still make clear lines there?", from: { tau_c: 40 }, to: { tau_c: 10 }, tell: "Hardly. Its coherence length is only 3 µm, so the two parts no longer fit together. With 40 fs it is 12 µm, and lines can be seen." },
]);

// ---------- a laser beam that spreads ----------
/** Angle from the axis to the edge of the beam far away, in degrees (wavelength in nm, waist in µm). */
export const spreads = ({ lambda, W_0 }: Values): number => (lambda * 1e-3) / (Math.PI * W_0) / DEG;
export const rayleighRange = ({ lambda, W_0 }: Values): number => (Math.PI * W_0 ** 2) / (lambda * 1e-3) / 1000; // mm
export const radius = (v: Values, z: number): number => v.W_0 * Math.hypot(1, z / rayleighRange(v)); // µm at z mm
const laser: Live = {
  id: "laser", entries: ["gaussian-beam-divergence"], title: "Make the beam narrower", w: W, h: H, unit: "deg", moves: false, keeps: true,
  caption: "A laser beam seen from the side, with its narrowest place on the left. The blue edge is where the light has dropped to 14% of its intensity on the axis. The dashed lines leave the narrowest place at the angle of the formula, and far away the edge follows them. Across the beam everything is drawn 17 times larger than along it, so the angle looks far too wide.",
  controls: [
    { s: "W_0", name: "radius at the narrowest place", unit: "um", min: 8, max: 50, step: 0.5, start: 15 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 1, start: 550, marks: [["Red laser", 633]] },
  ],
  finds: { "gaussian-beam-divergence": spreads },
  draw(v, _t, kept) {
    const x0 = 90, y = 104, along = 40, across = 1 / 1.5, edge = (q: Values, w: number): P[] => range(0, W, 90).map((x): P => [x, y + w * radius(q, (x - x0) / along) * across]), T = Math.tan(spreads(v) * DEG) * 1000 * across; // drawing units for a millimetre
    let s = `<g color="${colour(v.lambda)}"><polygon points="${[...edge(v, -1), ...edge(v, 1).reverse()].map((p) => p.map(n).join(",")).join(" ")}" class="pp-light" fill-opacity=".25"/></g>` + line(0, y, W, y, "pp-thin");
    for (const w of [-1, 1]) s += line(x0, y, x0 + 8 * along, y + w * T * 8, "pp-b pp-dash") + (kept ? path(edge(kept, w), "pp-kept") : "") + path(edge(v, w), "pp-a pp-thick");
    s = clip("laser", 0, 0, W, 208, s) + line(x0, y - v.W_0 * across, x0, y + v.W_0 * across, "pp-c pp-thick") + text(x0 - 6, y + v.W_0 * across + 20, "narrowest", "middle", "pp-small pp-on");
    return s + line(0, 208, W, 208, "pp-thin") + line(20, 225, 60, 225, "pp-line") + line(20, 221, 20, 229, "pp-line") + line(60, 221, 60, 229, "pp-line") + text(68, 230, "1 mm along", "start", "pp-small") + line(216, 217, 216, 217 + 20 * across, "pp-line") + line(212, 217, 220, 217, "pp-line") + line(212, 217 + 20 * across, 220, 217 + 20 * across, "pp-line") + text(228, 230, "20 µm across", "start", "pp-small");
  },
  says(v) {
    return `${say(rayleighRange(v), "mm", 2)} from its narrowest place the beam is 41% wider; far beyond that it opens like a cone. After 10 m its radius would be ${say(radius(v, 10000) / 10000, "cm", 2)}.`;
  },
  guesses: [
    { ask: "Squeeze the beam to half the radius at its narrowest place. Is it now narrower far away as well?", from: { W_0: 30, lambda: 550 }, to: { W_0: 15, lambda: 550 }, tell: "No, twice as wide. The angle doubles when the narrowest place is halved. A beam that must stay narrow over a long way has to start wide." },
    { ask: "Which laser beam spreads less from the same narrowest place, violet or red?", from: { W_0: 12, lambda: 650 }, to: { W_0: 12, lambda: 410 }, tell: "Violet: 0.62° instead of 0.99°. The angle goes with the wavelength." },
  ],
};

// ---------- mirrors that keep the light ----------
/** What one trip to the second mirror and back does to a ray's height and slope. */
export function trip({ d, R_1, R_2 }: Values): [number, number, number, number] {
  const bend = (h: number, u: number, R: number): P => [h, u + (2 * h) / R], go = (h: number, u: number): P => { const [a, b] = bend(h + d * u, u, R_2); return bend(a + d * b, b, R_1); };
  const [A, C] = go(1, 0), [B, D] = go(0, 1);
  return [A, B, C, D];
}
export const stable = (v: Values): number => { const [A, , , D] = trip(v); return (A + D + 2) / 4; };
const resonator: Live = {
  id: "resonator", entries: ["resonator-stability"], title: "Keep the light between two mirrors", w: W, h: 220, moves: false, keeps: false,
  caption: "One ray starts level at the green dot and runs to and fro between two curved mirrors, for at most 30 passes. If it gets off the mirrors, an arrow shows where it leaves. Mirrors and distance are to one scale. Heights of the ray are enlarged and small angles are assumed, as in the formula. A mirror that is hollow towards the light has a negative radius. Where the dot for g is at an end of its scale, the value stands beside it.",
  controls: [
    { s: "d", name: "distance between the mirrors", unit: "cm", min: 20, max: 100, step: 1, start: 60 },
    { s: "R_1", name: "radius of the left mirror (negative: hollow)", unit: "cm", min: -200, max: 200, step: 5, start: -100, gap: 30 },
    { s: "R_2", name: "radius of the right mirror (negative: hollow)", unit: "cm", min: -200, max: 200, step: 5, start: -100, gap: 30 },
  ],
  finds: { "resonator-stability": stable },
  draw(v) {
    const K = 3, y = 100, half = 64, L = 180 - (v.d * K) / 2, R = 180 + (v.d * K) / 2, g = stable(v);
    // how far a mirror's face lies from its middle, towards the light if it is hollow
    const sag = (r: number, h: number): number => { const q = Math.abs(r) * K; return -Math.sign(r) * (q - Math.sqrt(q * q - h * h)); }, left = (h: number): number => L + sag(v.R_1, h), right = (h: number): number => R - sag(v.R_2, h);
    const hs: number[] = [1]; // heights at each mirror in turn
    let h = 1, u = 0;
    for (let k = 0; k < 30; k++) { h += v.d * u; hs.push(h); u += (2 * h) / (k % 2 ? v.R_1 : v.R_2); }
    const most = Math.max(...hs.map(Math.abs)), ok = g > 1e-9 && g < 1 - 1e-9, size = ok ? Math.min(20, 54 / most) : 8;
    let s = line(0, y, W, y, "pp-thin pp-dash");
    for (let k = 0; k < 30; k++) {
      const a = hs[k] * size, b = hs[k + 1] * size, [xa, xb] = k % 2 ? [right(a), left] : [left(a), right];
      if (Math.abs(b) > half) { const xe = k % 2 ? L : R, w = Math.min(1.1, (Math.sign(b) * 92 - a) / (b - a)), ex = xa + (xe - xa) * w, ey = y - a - (b - a) * w; s += arrow(xa, y - a, ex, ey, "pp-b pp-thick"); break; }
      s += line(xa, y - a, xb(b), y - b, k ? "pp-a pp-faint" : "pp-a");
    }
    const face = (f: (q: number) => number): string => path(range(-half, half, 30).map((q): P => [f(q), y + q]), "pp-ground");
    s += face(left) + face(right) + dot(left(size), y - size, 5, "pp-c pp-full");
    // where g lies
    const G = (q: number): number => 180 + (Math.min(3, Math.max(-2, q)) - 0.5) * 60;
    s += line(G(-2), 188, G(3), 188, "pp-line") + `<rect x="${G(0)}" y="182" width="60" height="12" class="pp-area"/>` + text(G(0.5), 210, "stable", "middle", "pp-small") + text(G(0) - 5, 208, "0", "end", "pp-small") + text(G(1) + 5, 208, "1", "start", "pp-small") + line(G(0), 180, G(0), 196, "pp-line") + line(G(1), 180, G(1), 196, "pp-line") + dot(G(g), 188, 5.5, "pp-b pp-full");
    return s + text(G(-2) - 6, 193, sym("g"), "end") + (g > 3 ? text(G(3) + 8, 193, say(g, "", 2), "start", "pp-small") : g < -2 ? text(G(-2) - 6, 212, say(g, "", 2), "start", "pp-small") : "");
  },
  says(v) {
    const g = stable(v), p = say(g, "", 3);
    if (g > 1e-9 && g < 1 - 1e-9) return `The product is ${p === "1" ? "a little below 1" : p}, between 0 and 1: the mirrors keep bending the ray back towards the axis, and it never leaves.`;
    if (Math.abs(g) < 1e-9 || Math.abs(g - 1) < 1e-9) return "This is exactly on the edge: the slightest change of a mirror can decide whether the light stays.";
    return g < 0 ? "The product is below 0: one mirror bends the ray too much for the other, and it swings out further and further until it is lost." : "The product is above 1: trip after trip the ray gets further from the axis, until it is lost.";
  },
  guesses: [
    { ask: "Two hollow mirrors keep the light. Pull them apart, beyond twice their radius. Do they still keep it?", from: { d: 60, R_1: -40, R_2: -40 }, to: { d: 90, R_1: -40, R_2: -40 }, tell: "No. The product is now 1.56, above 1. The light crosses the axis and is so far out at the other mirror that it cannot be brought back." },
    { ask: "Make only one of the two mirrors more curved. Can that throw the light out?", from: { d: 60, R_1: -80, R_2: -80 }, to: { d: 60, R_1: -80, R_2: -40 }, tell: "Yes. One bracket is 0.25 and the other −0.5, so the product is negative. Two equal mirrors at this distance would be stable with either radius." },
    { ask: "Can a mirror that bulges towards the light be part of a stable pair?", from: { d: 60, R_1: 150, R_2: 150 }, to: { d: 60, R_1: 150, R_2: -100 }, tell: "Yes, if the other one is hollow enough to make up for it. The brackets are 1.4 and 0.4, and their product is 0.56." },
  ],
};
export const OPTICS: Live[] = [race, slab, bounce, trapped, malus, polar, pulse, fibreAngle, fibreNA, plate, round, mirror, enlargeLens, enlargeMirror, depth, grind, magnifier, telescope, step, direction, film, michelson, slitDark, slitLight, grating, stars, crystal, clearLines, twoBeams, inTime, inLength, laser, resonator];
