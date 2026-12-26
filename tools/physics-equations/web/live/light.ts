// Adjustable drawings of sound and light: a moving source, a bent ray, a lens and two slits.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, span, sym, text } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, toEdge, type P } from "./parts.ts";

// ---------- a moving source of sound ----------
/** Frequency heard in front of a source that moves at v_s, and behind it. */
export const heard = ({ f_s, v, v_s }: Values): [number, number] => [(f_s * v) / (v - v_s), (f_s * v) / (v + v_s)];
const M = 30, SLOW = 200; // drawing units for a metre; how much slower than real it is played
const doppler: Live = {
  id: "doppler", entries: ["doppler-moving-source"], title: "Drive the source past the listener", w: 360, h: 240, moves: true,
  caption: "Each circle is one crest of the sound, still spreading from the place where it was sent out. The view travels along with the source; the marks on the ground slide by. The listener stands still on the source's path, off to the right, and there is no wind. Played 200 times slower than real. Below: what the source sends and what that listener hears in the same hundredth of a second.",
  controls: [
    { s: "v_s", name: "speed of the source towards the listener (negative: away)", unit: "m/s", min: -250, max: 250, step: 5, start: 100 },
    { s: "f_s", name: "frequency sent out", unit: "Hz", min: 100, max: 800, step: 10, start: 400 },
    { s: "v", name: "speed of sound", unit: "m/s", min: 300, max: 400, step: 1, start: 340, more: true },
  ],
  still: 0.2,
  finds: { "doppler-moving-source": (v) => heard(v)[0] },
  draw(v, t) {
    const cx = 180, cy = 74, real = t / SLOW, { f_s, v: c, v_s } = v, part = (real * f_s) % 1;
    let rings = "";
    for (let k = 0; k < 60; k++) {
      const age = (k + part) / f_s, r = c * age * M, x = cx - v_s * age * M;
      if (r > 520) break;
      rings += dot(x, cy, r, "pp-front");
    }
    let s = "";
    const slide = (((-v_s * real * M) % 30) + 30) % 30;
    for (let x = slide; x < 360; x += 30) s += line(x, 142, x - 6, 148, "pp-thin");
    s = clip("air", 0, 0, 360, 142, rings) + s + line(0, 142, 360, 142, "pp-line") + dot(cx, cy, 6, "pp-b pp-full");
    if (v_s) s += arrow(cx, cy, cx + Math.sign(v_s) * (12 + Math.abs(v_s) * 0.16), cy, "pp-b pp-thick");
    s += text(352, 20, "listener this way →", "end", "pp-on pp-small");
    // both sounds in the same time
    const x0 = 66, x1 = 352, span10 = 0.01, strip = (y: number, f: number, cls: string, name: string): string => text(8, y + 5, name, "start", "pp-small") + curve(x0, x1, (x) => y - 13 * Math.sin(TAU * f * (((x - x0) / (x1 - x0)) * span10 - real)), cls, Math.round(Math.min(600, 60 + f * 0.3)));
    return s + strip(174, f_s, "pp-b", "sent") + strip(214, heard(v)[0], "pp-a", "heard");
  },
  says(v) {
    const [front, back] = heard(v), r = front / v.f_s, times = say(r, "", 3);
    const much = (way: string): string => (times === "1" ? `the note is less than 1% ${way} than the one sent` : `${times} times the frequency`);
    if (!v.v_s) return "The source is at rest. The crests are evenly spaced, and the listener hears what is sent.";
    return v.v_s > 0 ? `The source runs after its own crests, so they are crowded in front of it: ${much("higher")}. Behind it, a listener would hear ${say(back, "Hz")}.` : `The source moves away from each crest it sends, so they arrive further apart: ${much("lower")}.`;
  },
  guesses: [
    { ask: "The source comes at half the speed of sound. How much higher does it sound?", from: { v_s: 0, f_s: 400, v: 340 }, to: { v_s: 170, f_s: 400, v: 340 }, tell: "Twice the frequency. By the time the next crest leaves, the source has covered half the way to the one before, so the crests are half as far apart." },
    { ask: "It passes, and now moves away just as fast. Does the note fall as far below the note sent as it rose above it?", from: { v_s: 170, f_s: 400, v: 340 }, to: { v_s: -170, f_s: 400, v: 340 }, tell: "No. Coming, the 400 Hz note was heard at 800 Hz: 400 Hz too high. Going, it is heard at 267 Hz: only 133 Hz too low. The speed of the source is in the bottom line of the formula, so the same speed towards and away does not give the same change. As it passes, the note falls all the way from 800 to 267 Hz." },
  ],
};

// ---------- a bent ray ----------
/** The refracted angle in degrees, or NaN when all the light is reflected. */
export const refracted = ({ n_1, n_2, theta_1 }: Values): number => Math.asin((n_1 * Math.sin(theta_1 * DEG)) / n_2) / DEG;
export const critical = ({ n_1, n_2 }: Values): number => Math.asin(n_2 / n_1) / DEG;
const same = ({ n_1, n_2 }: Values): boolean => Math.abs(n_1 - n_2) < 1e-9;
const NS: [string, number][] = [["Air", 1.000293], ["Water", 1.333], ["Crown glass", 1.52], ["Diamond", 2.419]];
const snell: Live = {
  id: "snell", entries: ["snells-law"], title: "Turn the ray", w: 360, h: 240, unit: "deg", moves: false, keeps: true,
  caption: "Light comes from the upper left. The dashed line is the perpendicular that both angles are measured from. A darker shade means a higher refractive index. Where the two indices differ, some light is reflected as well (thin line); how much is not shown.",
  controls: [
    { s: "theta_1", name: "incident angle", unit: "deg", min: 0, max: 89, step: 1, start: 50 },
    { s: "n_1", name: "index of the first material", unit: "", min: 1, max: 2.5, step: 0.01, start: 1, marks: NS },
    { s: "n_2", name: "index of the second material", unit: "", min: 1, max: 2.5, step: 0.01, start: 1.52, marks: NS },
  ],
  finds: { "snells-law": refracted },
  draw(v, _t, kept) {
    const cx = 180, cy = 120, a = v.theta_1 * DEG, b = refracted(v) * DEG, L = 108, all = Number.isNaN(b);
    // A narrow angle has its name on the other side of the perpendicular.
    const angle = (q: number, way: number, i: string): string => { const u = q < 0.65 ? -0.32 : q / 2; return text(cx + way * 52 * Math.sin(u), cy + way * 52 * Math.cos(u) + 5, sym("θ", i), "middle", "pp-on"); };
    const half = (y: number, k: number): string => `<rect x="0" y="${y}" width="360" height="120" class="pp-dense" fill-opacity="${(((k - 1) / 1.5) * 0.42).toFixed(3)}"/>`;
    const out = (q: number, cls: string): string => { const [x, y] = toEdge(cx, cy, Math.sin(q), Math.cos(q), 360, 240); return line(cx, cy, x, y, cls); };
    let s = half(0, v.n_1) + half(120, v.n_2) + line(0, cy, 360, cy, "pp-line") + line(cx, 8, cx, 232, "pp-thin pp-dash");
    if (kept) { const q = refracted(kept) * DEG; if (!Number.isNaN(q)) s += out(q, "pp-thin pp-kept"); }
    const [ix, iy] = toEdge(cx, cy, -Math.sin(a), -Math.cos(a), 360, 240), [rx, ry] = toEdge(cx, cy, Math.sin(a), -Math.cos(a), 360, 240);
    s += line(ix, iy, cx, cy, "pp-a pp-thick") + arrow(cx - 62 * Math.sin(a), cy - 62 * Math.cos(a), cx - 52 * Math.sin(a), cy - 52 * Math.cos(a), "pp-a", 12);
    if (!same(v)) s += line(cx, cy, rx, ry, all ? "pp-a pp-thick" : "pp-a pp-faint");
    if (!all) s += out(b, "pp-b pp-thick") + arrow(cx + 62 * Math.sin(b), cy + 62 * Math.cos(b), cx + 72 * Math.sin(b), cy + 72 * Math.cos(b), "pp-b", 12);
    if (a > 0.05) s += arc(cx, cy, 34, 90 * DEG, 90 * DEG + a, "pp-c") + angle(a, -1, "1");
    if (!all && b > 0.05) s += arc(cx, cy, 34, -90 * DEG, -90 * DEG + b, "pp-c") + angle(b, 1, "2");
    if (v.n_1 > v.n_2) { const q = critical(v) * DEG; s += line(cx - (L - 8) * Math.sin(q), cy - (L - 8) * Math.cos(q), cx - L * Math.sin(q), cy - L * Math.cos(q), "pp-c pp-thick"); }
    const name = (q: number): string => `${say(q, "", 4)}`;
    return s + text(352, 112, `${sym("n", "1")} = ${name(v.n_1)}`, "end", "pp-on") + text(8, 230, `${sym("n", "2")} = ${name(v.n_2)}`, "start", "pp-on");
  },
  says(v) {
    const b = refracted(v), limit = v.n_1 > v.n_2 ? ` Beyond ${say(critical(v), "deg")} (green mark) no light would get through.` : "";
    if (Number.isNaN(b)) return `No light gets through: all of it is reflected. This happens beyond ${say(critical(v), "deg")} (green mark).`;
    if (same(v)) return "The two indices are equal, so the ray goes straight on, as if there were no surface.";
    if (v.theta_1 < 0.005) return "Light that arrives straight on is not bent at all.";
    if (Math.abs(v.n_1 - v.n_2) < 0.002 && Math.abs(b - v.theta_1) < 0.5) return `The two indices are almost equal, so the ray is hardly bent.${limit}`;
    return b < v.theta_1 ? "Into the higher index, the ray turns towards the perpendicular." : `Into the lower index, the ray turns away from the perpendicular.${limit}`;
  },
  handle: {
    at: (v) => [180 - 92 * Math.sin(v.theta_1 * DEG), 120 - 92 * Math.cos(v.theta_1 * DEG)],
    drag: (x, y, v) => ({ ...v, theta_1: Math.atan2(Math.max(0, 180 - x), Math.max(0, 120 - y)) / DEG }),
  },
  guesses: [
    { ask: "Send the ray out of glass into air, at the same angle. Which way does it bend?", from: { theta_1: 35, n_1: 1, n_2: 1.52 }, to: { theta_1: 35, n_1: 1.52, n_2: 1 }, tell: "The other way: away from the perpendicular. It always lies closer to the perpendicular in the material with the higher index." },
    { ask: "Still inside the glass, tilt the ray a little more. What happens?", from: { theta_1: 35, n_1: 1.52, n_2: 1 }, to: { theta_1: 45, n_1: 1.52, n_2: 1 }, tell: "It cannot get out. The equation would need a sine larger than 1, which no angle has. Optical fibres keep light in this way." },
    { ask: "Swap the glass for diamond. How much more does the light bend?", from: { theta_1: 60, n_1: 1, n_2: 1.52 }, to: { theta_1: 60, n_1: 1, n_2: 2.419 }, tell: "The angle in the second material, θ₂, drops from 35° to 21°, so the ray is bent 14° more. The higher index pulls the ray much closer to the perpendicular." },
  ],
};

// ---------- a lens ----------
/** Distance of the image in centimetres (infinite with the object at the focal point) and how many times as tall it is. */
export function image({ d_o, f }: Values): { d: number; m: number } {
  const d = Math.abs(d_o - f) < 1e-9 * Math.abs(f) ? Infinity : 1 / (1 / f - 1 / d_o);
  return { d, m: -d / d_o };
}
const CM = 2.9, TALL = 30;
const lens: Live = {
  id: "lens", entries: ["thin-lens-equation"], title: "Move the object", w: 360, h: 240, unit: "cm", moves: false, keeps: true,
  caption: "Two rays from the tip of the object find its image: one goes straight through the middle, one arrives level and leaves through the focal point F (or as if from it). Dashed lines run back to where light only seems to come from. The equation is for a thin lens and for rays close to the axis. The lens is drawn thick only to show its shape; each ray is drawn turning once, at its middle. Distances are to one scale, heights to a larger one.",
  controls: [
    { s: "d_o", name: "distance of the object", unit: "cm", min: 4, max: 60, step: 0.5, start: 25 },
    { s: "f", name: "focal length", unit: "cm", min: -20, max: 20, step: 0.5, start: 10, gap: 4 },
  ],
  finds: { "thin-lens-equation": (v) => image(v).d },
  draw(v, _t, kept) {
    const cx = 182, cy = 120, { d, m } = image(v), ox = cx - v.d_o * CM, top = cy - TALL, F = v.f * CM, half = 92, conv = v.f > 0;
    const thing = (x: number, h: number, cls: string): string => arrow(x, cy, x, cy - h, cls, Math.min(9, Math.abs(h) * 0.5));
    let s = line(0, cy, 360, cy, "pp-thin");
    const bulge = 60 / Math.abs(v.f), edge = conv ? 1 : 2 + bulge, mid = conv ? 1 + bulge : 1.5, sag = (y: number): number => mid + (edge - mid) * (y / half) ** 2, ys = range(-half, half, 20);
    s += area([...ys.map((y): P => [cx + sag(y), cy + y]), ...[...ys].reverse().map((y): P => [cx - sag(y), cy + y])], "pp-glass") + path([...ys.map((y): P => [cx + sag(y), cy + y]), ...[...ys].reverse().map((y): P => [cx - sag(y), cy + y]), [cx + sag(half), cy - half]], "pp-line");
    for (const q of [1, -1]) s += line(cx + q * F, cy - 5, cx + q * F, cy + 5, "pp-line") + (Math.abs(cx + q * F - ox) > 34 ? text(cx + q * F, cy + 21, "F", "middle", "pp-on") : "");
    // the two rays, from the tip of the object
    const slope1 = TALL / (cx - ox), slope2 = TALL / F, [ax, ay] = toEdge(cx, cy, 1, slope1, 360, 240), [bx, by] = toEdge(cx, top, 1, slope2, 360, 240);
    s += line(ox, top, ax, ay, "pp-b") + line(ox, top, cx, top, "pp-b") + line(cx, top, bx, by, "pp-b");
    const ix = cx + d * CM, h = m * TALL;
    if (d < 0) { const [px, py] = ix > 0 ? [ix, cy - h] : [0, cy - TALL + (0 - ox) * slope1]; const back: P = ix > 0 ? [ix, cy - h] : [0, top - cx * slope2]; s += line(ox, top, px, py, "pp-b pp-dash") + line(cx, top, back[0], back[1], "pp-b pp-dash"); }
    if (kept) { const k = image(kept); if (Number.isFinite(k.d)) s += thing(cx + k.d * CM, k.m * TALL, "pp-thin pp-kept"); s += thing(cx - kept.d_o * CM, TALL, "pp-thin pp-kept"); }
    s += thing(ox, TALL, "pp-a pp-thick") + text(Math.max(26, ox), cy + 18, "object", "middle", "pp-on");
    if (Number.isFinite(d)) s += thing(ix, h, d > 0 ? "pp-c pp-thick" : "pp-c pp-dash pp-thick") + (ix > 24 && ix < 336 && Math.abs(h) < 100 ? text(ix, d > 0 ? cy - h + 17 : cy - h - 8, "image", "middle", "pp-on") : "");
    return clip("bench", 0, 0, 360, 240, s);
  },
  says(v) {
    const { d, m } = image(v), size = say(Math.abs(m), "", 2), tall = Math.abs(Math.abs(m) - 1) < 1e-9 ? "the same height as the object" : size === "1" ? "about the same height as the object" : `${size} times as tall as the object`;
    if (!Number.isFinite(d)) return "The object is at the focal point: the light leaves in parallel rays, which never meet.";
    const far = d > (360 - 182) / CM || d < -182 / CM ? " It lies beyond the edge of the drawing." : Math.abs(m) * TALL > 120 ? " Its tip lies beyond the edge of the drawing." : "";
    if (d > 0) return `The light really meets there: a real image, upside down, ${tall}.${far}`;
    return `The light spreads out as if it came from there: a virtual image, upright, ${tall}. You see it by looking through the lens.${far}`;
  },
  handle: { at: (v) => [182 - v.d_o * CM, 120 - TALL], drag: (x, _y, v) => ({ ...v, d_o: (182 - x) / CM }) },
  guesses: [
    { ask: "Bring the object closer than the focal point. Where is the image now?", from: { d_o: 20, f: 10 }, to: { d_o: 6, f: 10 }, tell: "On the same side as the object, upright and larger. This is how a magnifying glass works." },
    { ask: "Move the object far away. How far does the image move?", from: { d_o: 20, f: 10 }, to: { d_o: 60, f: 10 }, tell: "From 20 cm to 12 cm from the lens. However far away the object is, the image only creeps towards the focal point, 10 cm from the lens, and never reaches it. That is why a camera needs hardly any refocusing for distant things." },
    { ask: "Use a diverging lens instead. Can you still get an image on the far side?", from: { d_o: 25, f: 10 }, to: { d_o: 25, f: -10 }, tell: "No. For a real object the image is always on the same side, upright and smaller. Try moving the object." },
  ],
};

// ---------- two slits ----------
/** Distance between bright lines, in millimetres (wavelength in nm, slits in mm, screen in m). */
export const spacing = ({ lambda, d, D }: Values): number => (lambda * 1e-6 * D * 1e3) / d;
/** Roughly the colour of light of one wavelength, for the drawing only. */
export function colour(nm: number): string {
  const up = (a: number, b: number): number => Math.min(1, Math.max(0, (nm - a) / (b - a)));
  const r = nm < 440 ? 0.55 * (1 - up(400, 440)) : up(510, 580), g = nm < 510 ? up(440, 490) : 1 - up(580, 645), b = 1 - up(490, 510);
  return `rgb(${[r, g, b].map((x) => Math.round(255 * Math.sqrt(x))).join(",")})`;
}
const MM = 9; // drawing units for a millimetre on the screen
const slits: Live = {
  id: "slits", entries: ["double-slit-fringe-position"], title: "Spread the lines", w: 360, h: 240, unit: "mm", moves: false, keeps: true,
  caption: "The slits and the two paths are seen from above. The band below them is the screen, turned to face you. Light of one colour reaches both slits in step. It is not to one scale: the gap between the slits is drawn on a scale 11 times larger than the screen's, and the screen far nearer than it is, so the angles are far too wide. All bright lines are drawn equally bright, which holds only for very narrow slits. Colours are approximate.",
  controls: [
    { s: "d", name: "distance between the slits", unit: "mm", min: 0.15, max: 0.5, step: 0.01, start: 0.25 },
    { s: "lambda", name: "wavelength", unit: "nm", min: 400, max: 700, step: 5, start: 550 },
    { s: "D", name: "distance to the screen", unit: "m", min: 1, max: 3, step: 0.1, start: 2 },
    { s: "m", name: "number of the bright line", unit: "", min: -3, max: 3, step: 1, start: 1, more: true, whole: true },
  ],
  finds: { "double-slit-fringe-position": (v) => v.m * spacing(v) },
  draw(v, _t, kept) {
    const cx = 180, scr = 150, y0 = scr - 24 - v.D * 34, gap = v.d * 100, w = spacing(v) * MM, col = colour(v.lambda), at = cx + v.m * w;
    let s = "";
    const [a, b] = [cx - gap / 2, cx + gap / 2];
    s += line(40, y0, a - 3, y0, "pp-ground") + line(a + 3, y0, b - 3, y0, "pp-ground") + line(b + 3, y0, 320, y0, "pp-ground");
    s += line(a, y0, at, scr, "pp-a") + line(b, y0, at, scr, "pp-b pp-dash") + text(332, y0 + 16, "slits", "end", "pp-small") + text(352, scr - 6, "screen", "end", "pp-small pp-on");
    s += span(a, y0 - 9, b, y0 - 9, "", 1) + text(b + 10, y0 - 4, sym("d"), "start", "pp-on");
    s += `<rect x="0" y="${scr}" width="360" height="34" class="pp-dark"/><g color="${col}">`;
    for (let x = 1; x < 360; x += 2) { const I = Math.cos((Math.PI * (x - cx)) / w) ** 2; if (I > 0.02) s += `<rect x="${x - 1}" y="${scr}" width="2" height="34" class="pp-light" fill-opacity="${I.toFixed(2)}"/>`; }
    s += "</g>";
    if (kept) { const q = spacing(kept) * MM; for (let k = -Math.floor(180 / q); k <= 180 / q; k++) s += line(cx + k * q, scr + 34, cx + k * q, scr + 44, "pp-line pp-kept"); s += text(8, scr + 58, "dotted: the lines you kept", "start", "pp-small"); }
    s += line(cx, scr + 36, cx, scr + 48, "pp-c pp-thick") + (Math.abs(at - cx) > 3 && at > 0 && at < 360 ? line(at, scr + 36, at, scr + 48, "pp-c pp-thick") : "") + (at > 8 && at < 352 ? text(at + (at > 300 ? -6 : 6), scr + 50, `${sym("m")} = ${say(v.m)}`, at > 300 ? "end" : "start", "pp-on pp-small") : "");
    return s + line(262, 224, 262 + 10 * MM, 224, "pp-line") + line(262, 220, 262, 228, "pp-line") + line(262 + 10 * MM, 220, 262 + 10 * MM, 228, "pp-line") + text(254, 229, "10 mm on the screen", "end", "pp-small");
  },
  says(v) {
    const ord = Math.round(Math.abs(v.m)), off = ord * spacing(v) * MM > 180 ? " It lies beyond the edge of the drawing." : "";
    return `The bright lines are ${say(spacing(v), "mm")} apart. ` + (ord ? `Line ${say(v.m)} is where one path is ${ord === 1 ? "one whole wavelength" : `${["", "", "two", "three"][ord]} whole wavelengths`} longer than the other, so the two waves arrive in step.${off}` : "Line 0 is in the middle, where both paths are equally long.");
  },
  guesses: [
    { ask: "Bring the slits closer together. Do the lines move closer too?", from: { d: 0.4, lambda: 550, D: 2, m: 1 }, to: { d: 0.2, lambda: 550, D: 2, m: 1 }, tell: "No, they spread out, to twice the distance. With closer slits you must go further to the side before one path is a whole wavelength longer." },
    { ask: "Change blue light to red. What happens to the lines?", from: { d: 0.25, lambda: 450, D: 2, m: 1 }, to: { d: 0.25, lambda: 650, D: 2, m: 1 }, tell: "They move apart, because red light has the longer wavelength. This is how the colours of light can be told apart and measured." },
  ],
};
export const LIGHT = [doppler, snell, lens, slits];
