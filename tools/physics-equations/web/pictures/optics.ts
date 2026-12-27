// Light and optics.
import { DEG, arc, area, arrow, box, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type P = [number, number];
const TAU = 2 * Math.PI;
/** A label with an upright index, such as f with 1. */
const lab = (s: string, sub: string, rest = ""): string => sym(s, sub) + rest;
/** The curve y = f(x) between two places, drawn about the level mid. */
const wave = (x1: number, x2: number, mid: number, f: (x: number) => number, cls: string, k = 96): string => path(range(x1, x2, k).map((x): P => [x, mid - f(x)]), cls);
const clip = (id: string, x: number, y: number, w: number, h: number, s: string): string => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
/** A ray with its arrowhead at the share q of the way. */
const ray = (x1: number, y1: number, x2: number, y2: number, cls: string, q = 0.55): string => line(x1, y1, x2, y2, cls) + arrow(x1 + (x2 - x1) * (q - 0.02), y1 + (y2 - y1) * (q - 0.02), x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, cls.replace(/ pp-(dash|dots)/, ""), 9);
/** An eye at (x, y) that looks towards the angle a. */
const eye = (x: number, y: number, a: number): string => arc(x, y, 13, a - 0.55, a + 0.55, "pp-line") + line(x, y, x + 15 * Math.cos(a - 0.55), y - 15 * Math.sin(a - 0.55), "pp-line") + line(x, y, x + 15 * Math.cos(a + 0.55), y - 15 * Math.sin(a + 0.55), "pp-line") + dot(x + 10 * Math.cos(a), y - 10 * Math.sin(a), 2.8, "pp-line pp-full");
/** The outline of a thin lens; R > 0 bulges on both sides, R < 0 is hollow on both. */
function lens(x: number, y: number, half: number, R: number): string {
  const r = Math.abs(R), sag = (v: number): number => Math.sqrt(r * r - v * v) - Math.sqrt(r * r - half * half), w = (v: number): number => (R > 0 ? 1 + sag(v) : 2.5 + sag(0) - sag(v)), v = range(-half, half, 24);
  return area([...v.map((q): P => [x + w(q), y + q]), ...v.reverse().map((q): P => [x - w(q), y + q])], "pp-glass") + path([...v.map((q): P => [x + w(q), y + q]), ...v.reverse().map((q): P => [x - w(q), y + q]), [x + w(half), y + half]], "pp-line");
}

// ---------- refraction ----------
export const GLASS = { n1: 1, n2: 1.5, in: 50 * DEG };
export const bent = Math.asin((GLASS.n1 * Math.sin(GLASS.in)) / GLASS.n2);
const refraction: Picture = {
  entries: ["snells-law", "refractive-index", "wavelength-in-medium"], title: "Light going from air into glass", w: 360, h: 270, still: 0, loop: 1.2,
  alt: "A beam of light comes down from the left through air and enters glass. In the glass its wave fronts are closer together and the beam is turned towards the dashed perpendicular, so the second angle is smaller than the first.",
  caption: "The short lines are wave fronts, one wavelength apart. Light is slower in glass, so they are closer together there. The side of a front that enters first slows down first, and that turns the beam. Drawn for refractive indices 1 and 1.5. The weaker reflected light is not drawn.",
  draw(t) {
    const cx = 170, cy = 134, half = 24, L1 = 27, len = 230;
    const beam = (a: number, up: boolean, w: number, gap: number, id: string): string => {
      const dx = Math.sin(a), dy = Math.cos(a), sgn = up ? -1 : 1; // the beam travels along (dx, dy), down the page
      let s = "";
      for (let i = -1; i < 9; i++) {
        const u = ((up ? -i : i) + t / 1.2) * gap;
        s += line(cx + dx * u - dy * w, cy + dy * u + dx * w, cx + dx * u + dy * w, cy + dy * u - dx * w, up ? "pp-front" : "pp-front pp-front-b");
      }
      const edge = (o: number): string => { const e = o * w; return line(cx + e / dy, cy, cx + e / dy + sgn * dx * len, cy + sgn * dy * len, "pp-thin"); };
      return `<clipPath id="${id}"><rect x="0" y="${up ? 0 : cy}" width="360" height="${up ? cy : 270 - cy}"/></clipPath><g clip-path="url(#${id})">${s}${edge(-1)}${edge(1)}</g>`;
    };
    const w2 = (half * Math.cos(bent)) / Math.cos(GLASS.in);
    let s = `<rect x="0" y="${cy}" width="360" height="${270 - cy}" class="pp-glass"/>` + line(0, cy, 360, cy, "pp-line") + line(cx, 14, cx, 256, "pp-thin pp-dash");
    s += beam(GLASS.in, true, half, L1, "pp-air") + beam(bent, false, w2, (L1 * GLASS.n1) / GLASS.n2, "pp-in");
    const [a, b] = [GLASS.in, bent], r1 = 150, r2 = 122;
    s += arrow(cx - Math.sin(a) * r1, cy - Math.cos(a) * r1, cx - 1, cy - 1, "pp-a") + arrow(cx, cy, cx + Math.sin(b) * r2, cy + Math.cos(b) * r2, "pp-a");
    s += arc(cx, cy, 62, 90 * DEG, 90 * DEG + a, "pp-c") + arc(cx, cy, 62, -90 * DEG, -90 * DEG + b, "pp-c");
    s += text(cx - 77 * Math.sin(a / 2), cy - 77 * Math.cos(a / 2) + 4, sym("θ", "1"), "middle", "pp-on") + text(cx + 78 * Math.sin(b / 2), cy + 78 * Math.cos(b / 2) + 4, sym("θ", "2"), "middle", "pp-on");
    return s + text(350, 26, `air, ${sym("n", "1")}`, "end") + text(350, 258, `glass, ${sym("n", "2")}`, "end");
  },
};

// ---------- reflection and the angles at a surface ----------
const mirror: Picture = {
  entries: ["law-of-reflection"], title: "In and out at the same angle", w: 360, h: 196, still: 0.6, loop: 6,
  alt: "A ray comes down to a flat mirror and leaves on the other side of the dashed perpendicular. The two angles to the perpendicular stay equal while the ray swings from steep to flat.",
  caption: "Both angles are measured from the dashed perpendicular, not from the mirror. However the ray comes in, it goes out at the same angle on the other side. The surface must be smooth: a rough one scatters the light.",
  draw(t) {
    const x = 180, y = 172, a = (46 - 20 * Math.cos((TAU * t) / 6)) * DEG, L = 156, sx = L * Math.sin(a), sy = L * Math.cos(a), q = (s: number): string => text(x + s * 74 * Math.sin(a / 2), y - 74 * Math.cos(a / 2) + 5, lab("θ", s < 0 ? "i" : "r"), "middle", "pp-on");
    let s = line(30, y, 330, y, "pp-ground") + line(x, 14, x, y, "pp-thin pp-dash");
    for (let i = 36; i < 335; i += 12) s += line(i, y + 2, i - 7, y + 11, "pp-thin");
    return s + ray(x - sx, y - sy, x, y, "pp-a", 0.45) + ray(x, y, x + sx, y - sy, "pp-b", 0.65) + arc(x, y, 58, 90 * DEG, 90 * DEG + a, "pp-c") + arc(x, y, 58, 90 * DEG - a, 90 * DEG, "pp-c") + q(-1) + q(1);
  },
};
export const EDGE = Math.asin(GLASS.n1 / GLASS.n2); // critical angle from this glass to air
const trapped: Picture = {
  entries: ["critical-angle"], title: "Light that cannot get out of the glass", w: 360, h: 236, still: 0,
  alt: "Four rays rise from one point inside glass. The first two leave into the air, bent away from the perpendicular. The third, at the critical angle, runs along the surface. The fourth is reflected back into the glass.",
  caption: "The flatter a ray meets the surface from inside, the more it bends away on leaving. At the critical angle θ_c it would run along the surface. Beyond that all of it is reflected back inside. Drawn for glass with index 1.5. The weaker reflections of the first two rays are not drawn.",
  draw() {
    const x0 = 56, y0 = 220, y = 112, at = (a: number): number => x0 + (y0 - y) * Math.tan(a), c = at(EDGE), far = 57 * DEG, xf = at(far);
    let s = box(0, y, 360, 236 - y, "pp-glass") + line(0, y, 360, y, "pp-line");
    for (const a of [12 * DEG, 30 * DEG]) { const out = Math.asin(GLASS.n2 * Math.sin(a)), x = at(a), L = 92; s += line(x, y - 34, x, y + 24, "pp-thin pp-dash") + ray(x0, y0, x, y, "pp-a", 0.6) + ray(x, y, x + L * Math.sin(out), y - L * Math.cos(out), "pp-a", 0.98); }
    s += line(c, y - 34, c, y + 50, "pp-thin pp-dash") + ray(x0, y0, c, y, "pp-b", 0.6) + arrow(c, y - 1, c + 62, y - 1, "pp-b") + arc(c, y, 54, -90 * DEG - EDGE, -90 * DEG, "pp-line") + text(c - 13, y + 42, lab("θ", "c"), "middle", "pp-on");
    s += ray(x0, y0, xf, y, "pp-c pp-dash", 0.35) + ray(xf, y, xf + 96 * Math.tan(far) * 0.8, y + 96 * 0.8, "pp-c pp-dash", 0.6) + dot(x0, y0, 5, "pp-a pp-full");
    return s + text(350, 24, `air, ${lab("n", "2")} = 1`, "end") + text(350, 226, `glass, ${lab("n", "1")} = 1.5`, "end");
  },
};
const polariser: Picture = {
  entries: ["malus-law"], title: "Turning a polarising filter", w: 360, h: 216, still: 1.9, loop: 8,
  alt: "On the left a double arrow shows the direction in which the light swings. In the middle a round filter with parallel lines turns. On the right the light that gets through swings along the filter's axis, with a smaller arrow. Bars below show the intensity.",
  caption: "The light on the left already swings in one direction. The filter passes only the part along its axis, drawn as lines, so the arrow shrinks with cos θ. The intensity, shown by the bars, shrinks with its square. At 90° nothing gets through a perfect filter. The arrows and the filter are drawn as you would see them looking along the beam.",
  draw(t) {
    const a = (Math.PI * t) / 8, y = 82, R = 56, E = 48, c = Math.cos(a), ux = Math.sin(a), uy = -Math.cos(a), g = 172;
    const swing = (x: number, k: number, cls: string): string => (Math.abs(k) * E < 4 ? dot(x, y, 2.5, `${cls} pp-full`) : arrow(x, y, x + ux * E * k, y + uy * E * k, cls, Math.min(9, 18 * Math.abs(k))) + arrow(x, y, x - ux * E * k, y - uy * E * k, cls, Math.min(9, 18 * Math.abs(k))));
    let s = arrow(52, y, 52, y - E, "pp-a") + arrow(52, y, 52, y + E, "pp-a") + arrow(80, y, 112, y, "pp-thin", 7) + arrow(248, y, 280, y, "pp-thin", 7) + dot(180, y, R, "pp-block");
    for (const q of range(-48, 48, 8)) { const h = Math.sqrt(R * R - q * q) - 2; s += line(180 - uy * q + ux * h, y + ux * q + uy * h, 180 - uy * q - ux * h, y + ux * q - uy * h, q === 0 ? "pp-b" : "pp-thin"); }
    const m = a > Math.PI / 2 ? a - Math.PI : a, b = 90 * DEG - m; // the angle on the near side
    s += line(180, y - R - 14, 180, y, "pp-line pp-dash") + (Math.abs(m) > 0.1 ? arc(180, y, 30, Math.min(b, 90 * DEG), Math.max(b, 90 * DEG), "pp-c") : "") + (Math.abs(m) > 0.5 ? text(180 + 42 * Math.sin(m / 2), y - 42 * Math.cos(m / 2) + 5, sym("θ"), "middle", "pp-on") : "") + swing(312, Math.abs(c), "pp-b");
    return s + box(12, g, 80, 14, "pp-area") + box(12, g, 80, 14, "pp-frame") + box(268, g, 80 * c * c, 14, "pp-area-b") + box(268, g, 80, 14, "pp-frame") + text(52, g + 32, lab("I", "0")) + text(308, g + 32, sym("I")) + text(180, g + 32, "filter", "middle", "pp-small");
  },
};
export const BREWSTER = Math.atan(GLASS.n2 / GLASS.n1);
const glare: Picture = {
  entries: ["brewsters-angle"], title: "The angle at which glare is polarised", w: 360, h: 236, still: 0,
  alt: "A ray meets glass at about 56 degrees. On the arriving ray there are both dots and short bars. On the reflected ray there are only dots. The refracted ray has both, and it is at a right angle to the reflected ray.",
  caption: "A bar is light that swings in the plane of the drawing, a dot is light that swings in and out of it. The arriving light is unpolarised: it has both. At Brewster's angle θ_b only the dots are reflected, so the reflection is completely polarised. The reflected and the refracted ray are then at a right angle. Drawn for air and glass with index 1.5.",
  draw() {
    const x = 176, y = 104, a = BREWSTER, b = 90 * DEG - a, d1: P = [Math.sin(a), Math.cos(a)], d2: P = [Math.sin(a), -Math.cos(a)], d3: P = [Math.sin(b), Math.cos(b)], L = 160;
    const marks = (x1: number, y1: number, d: P, us: number[], bars: boolean): string => us.map((u, i) => { const px = x1 + d[0] * u, py = y1 + d[1] * u; return i % 2 && bars ? line(px - d[1] * 9, py + d[0] * 9, px + d[1] * 9, py - d[0] * 9, "pp-b") : dot(px, py, 3.8, "pp-a pp-full"); }).join("");
    let s = box(0, y, 360, 236 - y, "pp-glass") + line(0, y, 360, y, "pp-line") + line(x, 14, x, 226, "pp-thin pp-dash");
    s += arrow(x - d1[0] * L, y - d1[1] * L, x, y, "pp-line") + arrow(x, y, x + d2[0] * L, y + d2[1] * L, "pp-line") + arrow(x, y, x + d3[0] * 142, y + d3[1] * 142, "pp-line");
    s += marks(x - d1[0] * L, y - d1[1] * L, d1, [22, 38, 54, 70, 86, 102], true) + marks(x, y, d2, [70, 92, 114, 136], false) + marks(x, y, d3, [44, 60, 76, 92, 108, 124], true);
    s += path([[x + d2[0] * 13, y + d2[1] * 13], [x + (d2[0] + d3[0]) * 13, y + (d2[1] + d3[1]) * 13], [x + d3[0] * 13, y + d3[1] * 13]], "pp-c") + arc(x, y, 40, 90 * DEG, 90 * DEG + a, "pp-c") + arc(x, y, 40, 90 * DEG - a, 90 * DEG, "pp-c");
    return s + text(x - 55 * Math.sin(a / 2), y - 55 * Math.cos(a / 2) + 5, lab("θ", "b"), "middle", "pp-on") + text(x + 55 * Math.sin(a / 2), y - 55 * Math.cos(a / 2) + 5, lab("θ", "b"), "middle", "pp-on") + text(10, 226, `glass, ${lab("n", "2")}`, "start") + text(350, 94, `air, ${lab("n", "1")}`, "end");
  },
};

// ---------- images in mirrors ----------
const upright = (x: number, y: number, h: number, cls: string): string => arrow(x, y, x, y - h, cls, Math.min(9, Math.abs(h) * 0.6));
const flat: Picture = {
  entries: ["plane-mirror-image"], title: "Where you see yourself in a flat mirror", w: 360, h: 206, still: 0,
  alt: "An arrow stands in front of a flat mirror. Two rays from its tip and its foot reflect into an eye. Drawn on behind the mirror as dashed lines, they meet at an upright image of the same size, just as far behind.",
  caption: "Rays from the object bounce off the mirror into the eye. The eye takes them as straight, along the dashed lines, so it sees the image behind the mirror. It is as far behind as the object is in front, and just as large. No light comes from there.",
  draw() {
    const m = 184, x = 72, X = 2 * m - x, g = 142, h = 76, ex = 34, ey = 30, hit = (y: number): number => ey + ((y - ey) * (m - ex)) / (X - ex);
    let s = line(m, 14, m, 154, "pp-ground");
    for (let y = 22; y < 154; y += 12) s += line(m + 2, y, m + 11, y - 7, "pp-thin");
    for (const y of [g - h, g]) s += ray(x, y, m, hit(y), "pp-c", 0.55) + ray(m, hit(y), ex + 12, ey + 1 + (hit(y) - ey) * 0.09, "pp-c", 0.6) + line(m, hit(y), X, y, "pp-c pp-dash");
    return s + upright(x, g, h, "pp-a") + `<g stroke-dasharray="5 4">${upright(X, g, h, "pp-b")}</g>` + eye(ex, ey, -28 * DEG) + span(x, 166, m, 166, lab("d", "o")) + span(m, 166, X, 166, `−${lab("d", "i")}`) + text(X, 48, "image", "middle", "pp-small") + text(x - 8, g - 3, "object", "end", "pp-small");
  },
};
export const BOWL = { R: 232, V: 322 };
/** Where a ray parallel to the axis, at height h, meets the round mirror and then crosses the axis. */
export function bowlRay(h: number): { x: number; cross: number } {
  const a = Math.asin(h / BOWL.R), C = BOWL.V - BOWL.R;
  return { x: C + BOWL.R * Math.cos(a), cross: h ? C + BOWL.R / (2 * Math.cos(a)) : C + BOWL.R / 2 };
}
const bowl: Picture = {
  entries: ["mirror-focal-length"], title: "A round mirror gathers parallel light", w: 360, h: 216, still: 0,
  alt: "Four parallel rays travel to the right, meet a mirror that is part of a circle and are reflected through one point F on the axis. F lies halfway between the mirror and the centre of the circle, C.",
  caption: "Each ray leaves the mirror at the same angle to the radius at that place as it came. One radius is drawn, dashed. Rays close to the axis then all cross very nearly at the focal point F, halfway between the mirror and the centre C of its sphere. Rays further out would miss F.",
  draw() {
    const { R, V } = BOWL, C = V - R, F = V - R / 2, y = 84;
    let s = line(10, y, 350, y, "pp-thin") + arc(C, y, R, -17 * DEG, 17 * DEG, "pp-a pp-thick");
    for (const h of [44, 22, -22, -44]) { const { x, cross } = bowlRay(h), e = cross - 62, k = h / (x - cross); s += ray(12, y - h, x, y - h, "pp-b", 0.24) + ray(x, y - h, e, y + (cross - e) * k, "pp-c", 0.4); }
    s += line(C, y, bowlRay(44).x, y - 44, "pp-thin pp-dash") + dot(C, y, 4, "pp-line pp-full") + dot(F, y, 4, "pp-line pp-full");
    return s + text(C, y + 21, sym("C"), "middle", "pp-on") + text(F + 13, y + 21, sym("F"), "middle", "pp-on") + span(F, 158, V, 158, sym("f")) + span(C, 188, V, 188, sym("R"));
  },
};
export const DISH = { f: 98, o: 294, i: 147 };
const dish: Picture = {
  entries: ["mirror-equation", "mirror-magnification"], title: "The image in a hollow mirror", w: 360, h: 206, still: 0,
  alt: "An object stands three focal lengths in front of a concave mirror. Two rays from its tip are reflected and meet at an upside-down image, half as large and half as far from the mirror.",
  caption: "Two rays from the tip of the object show where its image is. The one that comes in level goes out through the focal point F. The one that meets the middle of the mirror leaves at the same angle on the other side. Here the image is half as far away, so it is half as large, and upside down.",
  draw() {
    const V = 334, y = 78, { f, o, i } = DISH, h = 48, x = V - (2 * f - Math.sqrt(4 * f * f - h * h)), X = V - i, H = (h * i) / o;
    return line(10, y, 350, y, "pp-thin") + arc(V - 2 * f, y, 2 * f, -17 * DEG, 17 * DEG, "pp-a pp-thick") + ray(V - o, y - h, x, y - h, "pp-c", 0.45) + ray(x, y - h, X, y + H, "pp-c", 0.35) + ray(V - o, y - h, V, y, "pp-b pp-dash", 0.45) + ray(V, y, X, y + H, "pp-b pp-dash", 0.5)
      + upright(V - o, y, h, "pp-a") + upright(X, y, -H, "pp-a") + dot(V - f, y, 4, "pp-line pp-full") + text(V - f - 13, y - 4, sym("F")) + text(V - o - 4, y + 19, "object", "start", "pp-small") + text(X - 9, y + 24, "image", "end", "pp-small") + span(X, 134, V, 134, lab("d", "i")) + span(V - o, 170, V, 170, lab("d", "o"));
  },
};

// ---------- refraction at flat and round surfaces ----------
export const WATER = 4 / 3;
const pond: Picture = {
  entries: ["apparent-depth"], title: "A fish seems nearer than it is", w: 360, h: 230, still: 0,
  alt: "A fish deep under water, seen from above. Two rays from it bend outwards at the surface. Drawn straight back as dashed lines they meet higher up, where the fish seems to be.",
  caption: "Rays from the fish bend outwards when they leave the water. The eye takes them as straight and sees the fish where the dashed lines meet, at three quarters of its real depth. This holds when you look from straight above. The spread of the rays is enlarged.",
  draw() {
    const x = 180, y = 84, h = 124, H = h / WATER, fish = (Y: number, cls: string): string => `<g${cls}>${path([...range(0, Math.PI, 12).map((u): P => [x - 24 * Math.cos(u), Y - 8 * Math.sin(u)]), [x + 34, Y + 8], [x + 34, Y - 8], [x + 24, Y], ...range(0, Math.PI, 12).map((u): P => [x + 24 * Math.cos(u), Y + 8 * Math.sin(u)])], "pp-line")}</g>`;
    let s = box(0, y, 360, 230 - y, "pp-water") + line(0, y, 360, y, "pp-line");
    for (const q of [-1, 1]) { const d = 22 * q, e = d * (1 + 42 / H); s += ray(x, y + h, x + d, y, "pp-a", 0.7) + line(x + d, y, x + e, y - 42, "pp-a") + line(x, y + H, x + d, y, "pp-b pp-dash"); }
    s += arc(x, 21, 36, 200 * DEG, 340 * DEG, "pp-line") + arc(x, 46, 36, 20 * DEG, 160 * DEG, "pp-line") + dot(x, 38, 11, "pp-line") + dot(x, 41, 5, "pp-line pp-full");
    return s + fish(y + h, "") + fish(y + H, ' stroke-dasharray="4 3"') + span(286, y, 286, y + h, lab("h", "o"), -1) + span(92, y, 92, y + H, lab("h", "i")) + text(10, y - 10, `air, ${lab("n", "2")}`, "start") + text(10, 220, `water, ${lab("n", "1")}`, "start");
  },
};
export const ROUND = { n1: 1, n2: 1.5, R: 32, o: 160, i: 160 };
const round: Picture = {
  entries: ["refraction-spherical-surface"], title: "One round surface makes an image", w: 360, h: 176, still: 0,
  alt: "Rays from a point in air meet the rounded end of a glass rod and bend together to a point inside the glass. The distances from the surface to both points are marked, and the radius R of the rounding.",
  caption: "Rays from the point on the left bend at the rounded end of the glass and meet again inside it. That is the image. Drawn for indices 1 and 1.5 with R a fifth of the distance to the object. The formula holds for rays close to the axis, so the heights are enlarged here.",
  draw() {
    const { R, o, i } = ROUND, V = 180, y = 66, half = 27, sag = (h: number): number => R - Math.sqrt(R * R - h * h);
    let s = area([...range(half, -half, 24).map((h): P => [V + sag(h), y - h]), [360, y + half], [360, y - half]].reverse() as P[], "pp-glass") + path([[360, y - half], ...range(half, -half, 24).map((h): P => [V + sag(h), y - h]), [360, y + half]], "pp-line") + line(10, y, 354, y, "pp-thin");
    for (const h of [15, -15]) s += ray(V - o, y, V + sag(h), y - h, "pp-a", 0.55) + ray(V + sag(h), y - h, V + i, y, "pp-a", 0.5);
    return s + dot(V - o, y, 5, "pp-a pp-full") + dot(V + i, y, 5, "pp-b pp-full") + arrow(V + R, y, V + sag(22), y - 22, "pp-c", 7) + dot(V + R, y, 3, "pp-c pp-full") + text(V + R + 2, y - 11, sym("R"), "middle") + text(90, 26, `air, ${lab("n", "1")}`) + text(290, 26, `glass, ${lab("n", "2")}`) + span(V - o, 122, V, 122, lab("d", "o")) + span(V, 122, V + i, 122, lab("d", "i")) + text(V - o + 2, y - 13, "object", "start", "pp-small") + text(V + i, y + 18, "image", "end", "pp-small pp-on");
  },
};

// ---------- thin lenses ----------
export const LENS = { f: 54, near: 1.5, far: 3 };
const projector: Picture = {
  entries: ["thin-lens-equation", "lens-magnification", "linear-magnification"], title: "Moving an object towards a lens", w: 360, h: 210, still: 0.7, loop: 6,
  alt: "An upright object stands to the left of a lens and its upside-down image to the right. As the object comes nearer to the lens, the image moves away and grows.",
  caption: "Two rays from the tip of the object show where its image is. The level ray is bent through the focal point F. The ray through the centre of the lens goes straight on. When the object comes closer, the image moves away and grows, as long as the object stays outside F.",
  draw(t) {
    const x = 180, y = 78, { f, near, far } = LENS, o = f * ((near + far) / 2 + ((far - near) / 2) * Math.cos((TAU * t) / 6)), i = 1 / (1 / f - 1 / o), h = 27, H = (h * i) / o;
    return lens(x, y, 62, 150) + line(8, y, 352, y, "pp-thin") + ray(x - o, y - h, x, y - h, "pp-c", 0.5) + ray(x, y - h, x + i, y + H, "pp-c", 0.3) + ray(x - o, y - h, x + i, y + H, "pp-b pp-dash", 0.28) + upright(x - o, y, h, "pp-a") + upright(x + i, y, -H, "pp-a")
      + dot(x - f, y, 4, "pp-line pp-full") + dot(x + f, y, 4, "pp-line pp-full") + text(x - f, y + 20, sym("F"), "middle", "pp-on") + text(x + f + 4, y - 9, sym("F"), "middle", "pp-on") + text(x - o, y - h - 9, lab("h", "o")) + text(x + i, y + H + 19, lab("h", "i"), "middle", "pp-on") + span(x - o, 174, x, 174, lab("d", "o")) + span(x, 174, x + i, 174, lab("d", "i"));
  },
};
/** Parallel light through a lens at x to its focus. */
const focus = (x: number, y: number, f: number, from = 10): string => [-24, -12, 12, 24].map((h) => ray(from, y + h, x, y + h, "pp-a", 0.5) + ray(x, y + h, x + f, y, "pp-a", 0.5)).join("");
export const FACES = [130, 65].map((R) => ({ R, f: 1 / ((GLASS.n2 / GLASS.n1 - 1) * (1 / R + 1 / R)) }));
const strength: Picture = {
  entries: ["lens-makers-equation", "optical-power"], title: "A rounder lens is a stronger lens", w: 360, h: 230, still: 0,
  alt: "Parallel rays pass through two lenses. The second lens has faces that are curved twice as strongly, and it brings the rays together at half the distance.",
  caption: "Both lenses are made of glass with index 1.5, in air. The faces of the lower one have half the radius of curvature, so it bends the light more and its focal length f is half as long. Its optical power P = 1/f is twice as large.",
  draw() {
    let s = "";
    FACES.forEach(({ R, f }, k) => { const y = 42 + k * 112, x = 120; s += lens(x, y, 33, R) + line(10, y, 350, y, "pp-thin") + focus(x, y, f) + dot(x + f, y, 4, "pp-b pp-full") + span(x, y + 46, x + f, y + 46, k ? `${sym("f")}/2` : sym("f")) + text(350, y - 18, `power ${k ? "2" : ""}${sym("P")}`, "end"); });
    return s;
  },
};
export const GLASSES = { eye: 88, spectacle: -176 };
const pair: Picture = {
  entries: ["combined-optical-power"], title: "Two lenses close together", w: 360, h: 230, still: 0,
  alt: "Above, one lens brings parallel rays together at a point. Below, a hollow lens stands close in front of the same lens, and the rays meet twice as far away.",
  caption: "A hollow lens spreads light, so its power is negative. Here it has half the strength of the other lens, with a minus sign. Together they have half the power of the single lens, and the light meets twice as far away. The two are treated as one thin lens, so the light is bent only once here. This is how glasses help short-sighted eyes, whose power is too large.",
  draw() {
    const x = 116, both = 1 / (1 / GLASSES.eye + 1 / GLASSES.spectacle);
    return [GLASSES.eye, both].map((f, k) => { const y = 44 + k * 112; return (k ? lens(x - 13, y, 33, -120) : "") + lens(x, y, 33, 88) + line(10, y, 350, y, "pp-thin") + focus(x, y, f) + dot(x + f, y, 4, "pp-b pp-full") + text(x + 12, y - 26, k ? `${lab("P", "1")} + ${lab("P", "2")}` : lab("P", "2"), "start", "pp-on") + span(x, y + 46, x + f, y + 46, k ? `2${sym("f")}` : sym("f")); }).join("");
  },
};

// ---------- instruments ----------
export const LOUPE = { f: 80, d: 200, h: 22 };
const loupe: Picture = {
  entries: ["magnifier-image-at-near-point", "magnifier-magnification", "angular-magnification"], title: "What a magnifying glass does", w: 360, h: 206, still: 0,
  alt: "A small object stands close to a lens, nearer than its focal length. An eye right behind the lens sees a large upright image further away. Beside the large image the object itself is drawn at the same distance, filling a much smaller angle.",
  caption: "The eye is right behind the lens. It sees the image, drawn dashed, at its near point, the closest place where it can see clearly. Without the lens the object would have to stand there itself, and it would fill only the small angle. The magnification M compares the two angles. For small angles, with f = 0.4 d_near as here, M = 3.5.",
  draw() {
    const { f, d, h } = LOUPE, x = 246, y = 112, o = 1 / (1 / f + 1 / d), H = (h * d) / o, X = x - d, big = Math.atan(H / d), small = Math.atan(h / d);
    return lens(x, y, 42, 85) + line(10, y, 352, y, "pp-thin") + `<g stroke-dasharray="6 4">${upright(X, y, H, "pp-b")}</g>` + upright(X - 14, y, h, "pp-a") + upright(x - o, y, h, "pp-a") + line(X, y - H, x - o, y - h, "pp-c pp-dash") + line(x - o, y - h, x, y, "pp-c") + line(X - 14, y - h, x, y, "pp-thin pp-dash")
      + arc(x, y, 98, Math.PI - big, Math.PI, "pp-line") + arc(x, y, 162, Math.PI - small, Math.PI, "pp-line") + text(x - 138 * Math.cos(big * 0.66), y - 138 * Math.sin(big * 0.66) + 5, lab("θ", "image"), "middle", "pp-on") + text(X + 32, y + 18, lab("θ", "object"), "middle", "pp-on") + line(X + 40, y + 5, X + 44, y - 4, "pp-thin") + eye(x + 27, y, Math.PI)
      + dot(x + f, y, 3.5, "pp-line pp-full") + text(x + f, y + 20, sym("F")) + span(X, 164, x, 164, lab("d", "near")) + text(X, y - H - 9, "image", "middle", "pp-small") + text(x - o - 2, y + 18, "object", "middle", "pp-small pp-on");
  },
};
const relaxed: Picture = {
  entries: ["magnifier-image-at-infinity"], title: "A magnifying glass for a relaxed eye", w: 360, h: 200, still: 0,
  alt: "An object stands exactly at the focal point of a lens. Rays from its tip leave the lens parallel to each other, and one of them enters an eye close behind the lens.",
  caption: "With the object at the focal point F, the light from its tip leaves the lens as parallel rays, as if from very far away. The eye can look at it relaxed. For small angles, θ is then the height of the object divided by f, not by d_near, so M = d_near/f. Here that is 2.5. The eye is close behind the lens, and d_near is its distance to the near point.",
  draw() {
    const x = 208, y = 78, f = 76, h = 40, D = 2.5 * f, k = h / f, end = 118, at = 44;
    let s = lens(x, y, 60, 100) + line(8, y, 352, y, "pp-thin") + upright(x - f, y, h, "pp-a");
    for (const v of [h, 0, -16]) s += ray(x - f, y - h, x, y - v, v ? "pp-c" : "pp-b", v < 0 ? 0.8 : 0.72) + (v ? ray(x, y - v, x + (v < 0 ? 84 : end), y - v + k * (v < 0 ? 84 : end), "pp-c", 0.45) : line(x, y, x + at - 12, y + k * (at - 12), "pp-b"));
    return s + arc(x, y, 44, Math.PI - Math.atan(k), Math.PI, "pp-line") + text(x - 56, y - 9, sym("θ"), "middle", "pp-on") + dot(x - f, y, 3.5, "pp-line pp-full") + text(x - f - 12, y + 18, sym("F")) + eye(x + at, y + k * at, Math.PI - Math.atan(k)) + span(x - f, 126, x, 126, sym("f")) + line(x - D, 82, x - D, 160, "pp-thin pp-dash") + span(x - D, 166, x, 166, lab("d", "near")) + text(x - D + 4, 100, "near point", "start", "pp-small pp-on");
  },
};
export const SCOPE = { obj: 190, eye: 38, slope: 0.08 };
const telescope: Picture = {
  entries: ["telescope-magnification"], title: "Parallel light in, parallel light out, but steeper", w: 360, h: 196, still: 0,
  alt: "Three parallel rays that slope down a little enter a large lens and meet in its focal plane. From there they pass a small lens and leave parallel again, sloping up five times as steeply.",
  caption: "Light from one point of a star field arrives as parallel rays. The first lens brings them together, and the second lens makes them parallel again. They now slope five times as steeply, because f_obj is five times f_eye, and the other way, so the view is upside down. The angles are enlarged.",
  draw() {
    const x = 70, y = 74, { obj, eye: e, slope: k } = SCOPE, F = x + obj, X = F + e, H = k * obj, out = -H / e, mid = y + H * (1 + e / obj);
    let s = line(6, y, 354, y, "pp-thin") + lens(x, y, 50, 190) + lens(X, y, 34, 50) + line(F, y - 42, F, y + 46, "pp-thin pp-dash");
    for (const h of [-34, 0, 34]) { const v = H + ((H - h) * e) / obj, cls = h ? "pp-c" : "pp-b"; s += ray(8, y + h - k * (x - 8), x, y + h, cls, 0.5) + line(x, y + h, F, y + H, cls) + line(F, y + H, X, y + v, cls) + arrow(X, y + v, 356, y + v + out * (356 - X), cls, 8); }
    s += arc(x, y, 54, Math.PI - Math.atan(k), Math.PI, "pp-line") + line(X, mid, 356, mid, "pp-thin pp-dash") + arc(X, mid, 36, 0, Math.atan(-out), "pp-line");
    return s + dot(F, y + H, 4, "pp-b pp-full") + text(34, y - 16, lab("θ", "object"), "middle", "pp-on") + text(354, y + 42, lab("θ", "image"), "end") + span(x, 142, F, 142, lab("f", "obj")) + span(F, 142, X, 142, "") + text(F + e / 2, 166, lab("f", "eye")) + text(x, 184, "objective", "middle", "pp-small") + text(X - 6, 184, "eyepiece", "middle", "pp-small");
  },
};
export const MICRO = { obj: 20, i: 160, eye: 100, near: 200 };
const microscope: Picture = {
  entries: ["microscope-magnification", "microscope-total-magnification"], title: "Magnified twice", w: 360, h: 240, still: 0,
  alt: "A tiny object stands just in front of a first lens, which makes a larger upside-down image. A second lens near the eye turns this into a still larger image further away, also upside down compared with the object.",
  caption: "The first lens, the objective, makes a real, larger image of the tiny object. The eyepiece works as a magnifying glass on that image, and the eye sees the result at its near point. It is upside down compared with the object. In a real microscope both focal lengths are much smaller compared with d_near.",
  draw() {
    const { obj, i, eye: e, near } = MICRO, x = 54, y = 58, o = 1 / (1 / obj - 1 / i), h = 5, H = (h * i) / o, q = 1 / (1 / e + 1 / near), X = x + i + q, Z = (H * near) / q, I = x + i, N = X - near, at = (u: number): number => y - h + ((y + H - (y - h)) * (u - (x - o))) / (I - x + o), v = at(X), k = (v - (y + Z)) / near;
    return line(6, y, 354, y, "pp-thin") + lens(x, y, 22, 26) + lens(X, y, 55, 150) + upright(x - o, y, h, "pp-a pp-thick") + ray(x - o, y - h, X, v, "pp-b", 0.4) + line(X, v, X + 42, v + k * 42, "pp-b")
      + line(N, y + Z, X, v, "pp-b pp-dash") + upright(I, y, -H, "pp-a") + `<g stroke-dasharray="6 4">${upright(N, y, -Z, "pp-a")}</g>` + eye(X + 34, v + k * 34, Math.PI - Math.atan(k)) + text(I - 6, y - 10, "first image", "middle", "pp-small") + text(N + 10, y + 74, "what you see", "start", "pp-small pp-on") + text(5, y - 14, "object", "start", "pp-small") + span(x, 184, I, 184, lab("d", "i")) + span(N, 214, X, 214, lab("d", "near"));
  },
};

// ---------- interference ----------
const steps: Picture = {
  entries: ["constructive-interference", "destructive-interference"], title: "One wave travels a little further", w: 360, h: 236, still: 0, loop: 2,
  alt: "Two pairs of waves start in step and run to the right to a dashed line. In the upper pair one path is a whole wavelength longer, and at the line both waves are at the same height. In the lower pair it is half a wavelength longer, and there one is up when the other is down.",
  caption: "Both waves of a pair leave their starting dots in step. Where they arrive, at the dashed line, only the extra length Δl counts. If it is a whole wavelength, crest meets crest and the waves strengthen each other. If it is half a wavelength, crest meets trough and equal waves cancel.",
  draw(t) {
    const L = 64, X = 278, A = 13, f = (x0: number) => (x: number): number => A * Math.sin((TAU * (x - x0)) / L - Math.PI * t);
    let s = line(X, 12, X, 224, "pp-thin pp-dash");
    [L, L / 2].forEach((d, i) => {
      const y = 38 + i * 116, a = X - 3.25 * L, b = a - d, ya = y + 46;
      s += line(b, y, X, y, "pp-thin") + line(a, ya, X, ya, "pp-thin") + wave(b, X, y, f(b), "pp-a", 80) + wave(a, X, ya, f(a), "pp-b", 80) + dot(b, y, 4, "pp-line pp-full") + dot(a, ya, 4, "pp-line pp-full") + dot(X, y - f(b)(X), 5, "pp-a pp-full") + dot(X, ya - f(a)(X), 5, "pp-b pp-full") + line(a, y + 18, a, ya - 6, "pp-thin") + span(b, y + 25, a, y + 25, "");
      s += text(5, y + 48, `Δ${sym("l")} = ${i ? "½ " : ""}${sym("λ")}`, "start") + text(X + 12, y + 20, i ? "opposite:" : "in step:", "start", "pp-small") + text(X + 12, y + 38, i ? "cancel" : "add up", "start", "pp-small");
    });
    return s;
  },
};
export const SLITS = { d: 42, lambda: 14 };
const ripples: Picture = {
  entries: ["double-slit-maxima", "double-slit-minima"], title: "Waves from two slits", w: 360, h: 226, still: 0, loop: 1.6,
  alt: "Half circles spread from two narrow slits and cross each other. Along solid lines marked m = 0, 1 and minus 1 the crests of both meet. Along dashed lines between them, crests of one meet troughs of the other.",
  caption: "The curves are crests of the waves from the two slits. Along the solid lines, numbered by m, the crests meet and the light is bright. Along the dashed lines the crests of one fall between those of the other, and it is dark. Here d is three wavelengths, the directions hold far from the slits, and steeper lines such as m = 2 are left out.",
  draw(t) {
    const x = 44, y = 113, { d, lambda } = SLITS, end = 312, go = (m: number, cls: string): string => { const k = Math.tan(Math.asin((m * lambda) / d)); return line(x, y, end, y - (end - x) * k, cls); };
    let s = "";
    for (const q of [-1, 1]) for (let r = lambda * (t / 1.6); r < 330; r += lambda) if (r > 2) s += dot(x, y + (q * d) / 2, r, "pp-thin");
    s = clip("pp-slits", x, 8, end - x, 210, s) + go(0, "pp-b") + go(1, "pp-b") + go(-1, "pp-b") + go(0.5, "pp-line pp-dash") + go(-0.5, "pp-line pp-dash");
    for (const [a, b] of [[10, y - d / 2 - 3], [y - d / 2 + 3, y + d / 2 - 3], [y + d / 2 + 3, 216]]) s += line(x, a, x, b, "pp-ground");
    for (let u = 2 + (14 * t) / 1.6; u < x; u += 14) s += line(u, 30, u, 196, "pp-thin");
    return s + [1, 0, -1].map((m) => text(end + 4, y - (end - x) * Math.tan(Math.asin((m * lambda) / d)) + 5, `${sym("m")} = ${m < 0 ? "−1" : m}`, "start", "pp-small")).join("") + `<g transform="translate(-6 0)">${span(x - 8, y - d / 2, x - 8, y + d / 2, sym("d"))}</g>`;
  },
};
const extra: Picture = {
  entries: ["double-slit-maxima", "diffraction-grating"], title: "Why the angle matters", w: 360, h: 226, still: 0,
  alt: "Two parallel rays leave two slits at an angle theta. A perpendicular from the upper slit to the lower ray cuts off a short piece of the lower ray, marked d sine theta.",
  caption: "In the direction θ the light from the lower slit has further to go, by the piece d sin θ. Where that piece is a whole number of wavelengths, the two arrive in step and the light is bright. In a grating the same holds for every pair of neighbouring slits. The two rays meet far away, so they are drawn parallel.",
  draw() {
    const x = 84, y1 = 82, y2 = 176, d = y2 - y1, a = 24 * DEG, u: P = [Math.cos(a), -Math.sin(a)], k = d * Math.sin(a), q: P = [x + u[0] * k, y2 + u[1] * k], L = 176;
    let s = line(x, 14, x, y1 - 5, "pp-ground") + line(x, y1 + 5, x, y2 - 5, "pp-ground") + line(x, y2 + 5, x, 216, "pp-ground") + line(x, y2, 330, y2, "pp-thin pp-dash");
    for (const i of [0, 1, 2]) s += line(60 - 14 * i, 24, 60 - 14 * i, 206, "pp-thin");
    s += arrow(x, y1, x + u[0] * L, y1 + u[1] * L, "pp-a") + arrow(...q, x + u[0] * (L + k), y2 + u[1] * (L + k), "pp-a") + line(x, y2, ...q, "pp-b pp-thick") + line(x, y1, ...q, "pp-line pp-dash") + path([[q[0] + u[0] * 9, q[1] + u[1] * 9], [q[0] + (u[0] + u[1]) * 9, q[1] + (u[1] - u[0]) * 9], [q[0] + u[1] * 9, q[1] - u[0] * 9]], "pp-thin");
    return s + arc(x, y2, 92, 0, a, "pp-c") + text(x + 106 * Math.cos(a / 2), y2 - 106 * Math.sin(a / 2) + 5, sym("θ")) + text(x + 14, y2 + 22, `${sym("d")} sin ${sym("θ")}`, "start") + arc(x, y1, 40, -90 * DEG, -90 * DEG + a, "pp-c") + text(x + 54 * Math.sin(a / 2), y1 + 54 * Math.cos(a / 2) + 5, sym("θ"), "middle", "pp-on") + span(26, y1, 26, y2, sym("d"));
  },
};
export const SCREEN = { D: 220, d: 14, gap: 30 };
const fringes: Picture = {
  entries: ["double-slit-fringe-position"], title: "Evenly spaced lines on a screen", w: 360, h: 226, still: 0,
  alt: "Two slits on the left and a screen on the right. A curve on the screen shows the brightness, with equal peaks at equal distances. The first and second peaks from the centre are marked y1 and y2.",
  caption: "The curve beside the screen shows how bright the light is at each place. Its peaks are evenly spaced, by λD/d. A screen further away spreads them out, and slits further apart bring them closer. This holds near the centre, for small angles and very narrow slits.",
  draw() {
    const x = 44, X = x + SCREEN.D, y = 92, g = SCREEN.gap, w = 34, d = SCREEN.d;
    let s = line(x, 10, x, y - d / 2 - 2, "pp-ground") + line(x, y - d / 2 + 2, x, y + d / 2 - 2, "pp-ground") + line(x, y + d / 2 + 2, x, 174, "pp-ground") + line(X, 10, X, 174, "pp-ground") + line(x, y, X, y, "pp-thin pp-dash");
    const I = range(-78, 78, 160).map((v): P => [X + 4 + w * Math.cos((Math.PI * v) / g) ** 2, y + v]);
    s += area([[X + 4, y - 78], ...I, [X + 4, y + 78]]) + path(I, "pp-a");
    for (const m of [1, 2]) s += line(x, y, X, y - m * g, "pp-b") + text(X + w + 14, y - m * g + 5, lab("y", String(m)), "start");
    return s + text(X + w + 14, y + 5, "0", "start") + span(x - 14, y - d / 2, x - 14, y + d / 2, sym("d")) + span(x, 192, X, 192, sym("D"));
  },
};
const oneSlit = (b: number): number => (Math.abs(b) < 1e-6 ? 1 : (Math.sin(b) / b) ** 2);
export const GAPS = { a: 12, lambda: 5, D: 92 };
const narrow: Picture = {
  entries: ["single-slit-minima", "single-slit-intensity"], title: "A narrower slit spreads light more", w: 360, h: 216, still: 0,
  alt: "Light passes through a narrow slit and, beside it, one twice as wide. Curves on the screens show the brightness. The bright band behind the narrow slit is about twice as wide.",
  caption: "The curves show the brightness on a screen. Dashed lines point to the first dark places on each side of the bright band. The right slit is twice as wide, and its band is about half as wide. Each curve is drawn to the same height, but the narrow slit lets less light through. The formula is for a screen very far away compared with the slit.",
  draw() {
    const { a, lambda, D } = GAPS, y = 96;
    return [a, 2 * a].map((w, i) => {
      const x = 30 + i * 178, X = x + D, I = range(-84, 84, 168).map((v): P => [X + 4 + 40 * oneSlit((Math.PI * w * v) / (lambda * Math.hypot(v, D))), y + v]), th = Math.asin(lambda / w), Y = D * Math.tan(th);
      return line(x, 12, x, y - w / 2, "pp-ground") + line(x, y + w / 2, x, 180, "pp-ground") + line(X, 12, X, 180, "pp-ground") + area([[X + 4, 12], ...I, [X + 4, 180]]) + path(I, "pp-a") + line(x, y, X, y, "pp-thin") + line(x, y, X, y - Y, "pp-b pp-dash") + line(x, y, X, y + Y, "pp-b pp-dash")
        + arc(x, y, 54, 0, th, "pp-c") + text(x + 67 * Math.cos(th / 2), y - 67 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on") + span(x - 11, y - w / 2, x - 11, y + w / 2, "") + text(x - 11, y + w / 2 + 19, `${i ? "2" : ""}${sym("a")}`, "middle", "pp-on") + text(x + D / 2, 204, i ? "slit twice as wide" : "narrow slit", "middle", "pp-small");
    }).join("");
  },
};
const chain: Picture = {
  entries: ["single-slit-amplitude", "single-slit-half-phase"], title: "Adding the wavelets of one slit", w: 360, h: 206, still: 2.6, loop: 8,
  alt: "A chain of twelve short arrows of equal length. At first it is straight. As the angle grows it bends into an arc, and the arrow E from its start to its end gets shorter, until the chain closes to a ring and E is zero.",
  caption: "Each small arrow is the light from one strip of the slit. It is a little out of step with the one before, and that is drawn as a small turn. Their sum E runs from the start of the chain to its end: straight ahead all are in step, the chain is straight and E is longest. At β = 180°, or π radians, the chain closes and E is zero: the first dark place.",
  draw(t) {
    const N = 12, b = (Math.PI / 2) * (1 - Math.cos((TAU * t) / 8)), L = 252 / N, y0 = 164, pts: P[] = [[0, 0]];
    for (let i = 0; i < N; i++) { const a = b * (1 - (2 * i + 1) / N), [x, y] = pts[i]; pts.push([x + L * Math.cos(a), y - L * Math.sin(a)]); }
    const w = pts[N][0], o = 180 - w / 2, at = pts.map(([x, y]): P => [x + o, y + y0]);
    let s = at.slice(1).map((p, i) => arrow(...at[i], ...p, "pp-b", 7)).join("");
    s += w > 6 ? arrow(o, y0 + 9, o + w, y0 + 9, "pp-a") + text(180, y0 + 30, sym("E")) : dot(180, y0 + 9, 3, "pp-a pp-full") + text(180, y0 + 30, `${sym("E")} = 0`);
    return s + text(14, 26, `${sym("β")} = ${Math.round(b / DEG)}°`, "start") + text(14, 46, `from edge to edge: 2${sym("β")} = ${2 * Math.round(b / DEG)}°`, "start", "pp-small");
  },
};
export const FILM = { n: 4 / 3, lambda: 64 }; // water in air; wavelength in the drawing's units
const film: Picture = {
  entries: ["thin-film-half-wavelengths", "thin-film-whole-wavelengths"], title: "Two reflections from a soap film", w: 360, h: 236, still: 0.4, loop: 2,
  alt: "Light runs into a thin film of water. Below, the wave reflected from the front face and the wave reflected from the back face are drawn apart. On the left, where the way through and back is half a wavelength, they are in step. On the right, where it is a whole wavelength, they are opposite.",
  caption: "Top: light comes in from the left, straight at the film. Below it, drawn apart, are its reflections from the front and from the back of the film. The front one is turned over. With 2t half a wavelength in the film the two are in step, and the film looks bright. With a whole one they cancel. The reflections are drawn larger than they are.",
  draw(t) {
    const { n: N, lambda } = FILM, k = TAU / lambda, q = k * N, w = Math.PI * t, A = 13, rows = [46, 108, 166];
    return [0.25, 0.5].map((share, i) => {
      const x = 8 + i * 178, F = x + 124, th = (share * lambda) / N, B = F + th;
      let s = box(F, 22, th, 166, "pp-water") + line(F, 22, F, 188, "pp-line") + line(B, 22, B, 188, "pp-line") + rows.map((y) => line(x, y, B, y, "pp-thin")).join("");
      s += wave(x, F, rows[0], (u) => A * Math.sin(k * (u - F) - w), "pp-line", 60) + wave(F, B, rows[0], (u) => A * Math.sin(q * (u - F) - w), "pp-line", 20) + wave(x, F, rows[1], (u) => -A * Math.sin(k * (F - u) - w), "pp-a", 60);
      s += wave(x, F, rows[2], (u) => A * Math.sin(2 * q * th + k * (F - u) - w), "pp-b", 60) + wave(F, B, rows[2], (u) => A * Math.sin(q * th + q * (B - u) - w), "pp-b", 20);
      s += arrow(x + 4, rows[0] - 22, x + 32, rows[0] - 22, "pp-line", 7) + arrow(x + 32, rows[1] - 22, x + 4, rows[1] - 22, "pp-a", 7) + arrow(x + 32, rows[2] - 22, x + 4, rows[2] - 22, "pp-b", 7) + text(x + 40, rows[0] - 17, "in", "start", "pp-small") + text(x + 40, rows[1] - 17, "from the front", "start", "pp-small") + text(x + 40, rows[2] - 17, "from the back", "start", "pp-small pp-on");
      return s + text((F + B) / 2, 15, sym("t")) + text(x + 4, 220, `2${sym("t")} = ${i ? "" : "½ "}${lab("λ", "n")}: ${i ? "dark" : "bright"}`, "start");
    }).join("");
  },
};
const interferometer: Picture = {
  entries: ["michelson-interferometer"], title: "Counting lines to measure a tiny move", w: 360, h: 226, still: 3, loop: 8,
  alt: "A beam is split in two at a slanted glass plate. One half goes to a fixed mirror above, the other to a mirror on the right that moves. The halves come back together and make a row of bright and dark lines, which slides sideways as the mirror moves.",
  caption: "The beam splits at the slanted plate, and both halves come back to it. When the right mirror moves by Δd, its light goes twice that far extra. So for every half wavelength that it moves, the pattern slides by one line past the mark. The move is enormously enlarged here.",
  draw(t) {
    const x = 128, y = 104, half = 14, D = half * (1 - Math.cos((TAU * t) / 8)), X = 254 + D, m = D / half, gap = 28, bx = 216, by = 164;
    let s = ray(12, y, x, y, "pp-a", 0.5) + line(x - 3, y, x - 3, 24, "pp-c") + arrow(x - 3, 80, x - 3, 58, "pp-c", 8) + line(x + 3, 24, x + 3, y, "pp-c") + arrow(x + 3, 44, x + 3, 66, "pp-c", 8) + line(x, y - 3, X, y - 3, "pp-b") + arrow(180, y - 3, 204, y - 3, "pp-b", 8) + line(x, y + 3, X, y + 3, "pp-b") + arrow(222, y + 3, 198, y + 3, "pp-b", 8);
    s += line(x - 3, y + 3, x - 3, 186, "pp-b") + line(x + 3, y - 3, x + 3, 186, "pp-c") + arrow(x, 164, x, 192, "pp-a", 9) + line(x - 20, y + 20, x + 20, y - 20, "pp-ground") + line(x - 24, 22, x + 24, 22, "pp-ground") + line(X + 2, y - 24, X + 2, y + 24, "pp-ground") + line(256, y - 40, 256, y + 30, "pp-thin pp-dash");
    s += text(x, 214, "to the screen", "middle", "pp-small") + text(x + 32, 27, "fixed mirror", "start", "pp-small") + text(X + 10, y + 5, "moves", "start", "pp-small") + (D > 3 ? line(256, y - 34, X + 2, y - 34, "pp-c pp-thick") : "") + text(292, y - 38, `Δ${sym("d")}`, "start");
    let f = "";
    for (let i = -3; i < 6; i++) f += box(bx + (i + 0.25 + m) * gap, by, gap / 2, 32, "pp-area");
    return s + clip("pp-fringe", bx, by, 126, 32, f) + box(bx, by, 126, 32, "pp-frame") + area([[bx + 63, by + 33], [bx + 58, by + 42], [bx + 68, by + 42]], "pp-b pp-full") + text(bx + 63, by + 58, "lines on the screen", "middle", "pp-small");
  },
};
export const COLOURS = [{ name: "red", nm: 700, cls: "pp-b pp-dash" }, { name: "blue", nm: 450, cls: "pp-a" }];
export const LINES = 1500; // distance between neighbouring lines of the grating, in nm
const grating: Picture = {
  entries: ["diffraction-grating"], title: "A grating sorts light by colour", w: 360, h: 236, still: 0,
  alt: "White light meets a grating. In the middle all colours go straight on. On each side blue light leaves at a smaller angle and red light at a larger one.",
  caption: "Straight on, at m = 0, all colours stay together. In the first bright line on each side, m = 1 and −1, red light leaves at a larger angle than blue, because its wavelength is longer. Drawn for 700 nm and 450 nm and lines 1500 nm apart. Further lines, with m = 2 or more, are left out.",
  draw() {
    const x = 78, X = 268, y = 118;
    let s = line(x, 20, x, 216, "pp-ground").replace("/>", ' stroke-dasharray="5 3"/>') + line(X, 10, X, 226, "pp-line") + arrow(10, y, x - 4, y, "pp-line") + arrow(x, y, X, y, "pp-line") + text(38, y - 11, "white", "middle", "pp-small") + text(X + 8, y + 5, `white, ${sym("m")} = 0`, "start", "pp-small");
    for (const { name, nm, cls } of COLOURS) { const th = Math.asin(nm / LINES), Y = (X - x) * Math.tan(th); for (const q of [1, -1]) s += ray(x, y, X, y - q * Y, cls, 0.985) + text(X + 8, y - q * Y + 5, `${name}, ${sym("m")} = ${q < 0 ? "−1" : "1"}`, "start", "pp-small"); s += nm > 500 ? arc(x, y, 74, 0, th, "pp-c") + text(x + 88 * Math.cos(th * 0.32), y - 88 * Math.sin(th * 0.32) + 5, sym("θ"), "middle", "pp-on") : ""; }
    return s;
  },
};
const crystal: Picture = {
  entries: ["bragg-law"], title: "X-rays from two layers of atoms", w: 360, h: 216, still: 0,
  alt: "Two parallel rays meet rows of atoms at an angle theta and are reflected from the first and the second row. The second ray has further to go by two short pieces, each marked d sine theta.",
  caption: "The ray that goes to the second layer travels further by the two thick pieces, 2d sin θ in all. Where that is a whole number of wavelengths, the reflections from all the layers are in step and strengthen each other. Here θ is measured from the layers themselves.",
  draw() {
    const x = 180, y = 84, d = 66, a = 25 * DEG, c = Math.cos(a), q = Math.sin(a), k = d * q, L = 150;
    let s = "";
    for (const i of [0, 1]) { s += line(8, y + i * d, 352, y + i * d, "pp-thin"); for (let u = 20; u < 350; u += 40) s += dot(u, y + i * d, 5, "pp-block"); }
    for (const i of [0, 1]) { const Y = y + i * d; s += ray(x - c * L, Y - q * L, x, Y, "pp-a", 0.32) + arrow(x, Y, x + c * L, Y - q * L, "pp-a"); }
    s += line(x, y, x - c * k, y + d - q * k, "pp-line pp-dash") + line(x, y, x + c * k, y + d - q * k, "pp-line pp-dash") + line(x, y + d, x - c * k, y + d - q * k, "pp-b pp-thick") + line(x, y + d, x + c * k, y + d - q * k, "pp-b pp-thick");
    return s + arc(x, y, 58, Math.PI - a, Math.PI, "pp-c") + arc(x, y, 58, 0, a, "pp-c") + text(x - 72 * Math.cos(a / 2), y - 72 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") + text(x + 72 * Math.cos(a / 2), y - 72 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") + text(x - 14, y + d + 24, `${sym("d")} sin ${sym("θ")}`, "end") + text(x + 14, y + d + 24, `${sym("d")} sin ${sym("θ")}`, "start") + span(340, y, 340, y + d, sym("d"));
  },
};
/** Bessel function J1, from its integral. */
export const J1 = (v: number): number => range(0, Math.PI, 60).reduce((s, u, i) => s + ((i % 60 ? 1 : 0.5) * Math.cos(u - v * Math.sin(u))) / 60, 0);
export const RIM = 3.8317; // first zero of J1: the first dark ring of a round opening, at 1.22 λ/D
const spot = (v: number): number => (Math.abs(v) < 1e-6 ? 1 : ((2 * J1(v)) / v) ** 2);
const stars: Picture = {
  entries: ["rayleigh-criterion"], title: "One star or two?", w: 360, h: 220, still: 0,
  alt: "Three graphs of brightness, each the sum of two equal star images. On the left the stars are close and there is a single peak. In the middle, at the smallest angle that can be told apart, there are two peaks with a dip. On the right the peaks are well separated.",
  caption: "Even a perfect telescope turns each star into a small blurred spot, drawn dashed and dotted. The solid line is their sum. In the middle graph the peak of one star falls on the first dark place of the other, and a dip just shows. That is the limit θ = 1.22λ/D. The stars are equally bright.",
  draw() {
    const g = 158, w = 27, H = 74;
    return [0.55, 1, 1.9].map((q, i) => {
      const x = 62 + i * 118, at = (c: number) => (u: number): number => H * spot(((u - x - (c * q * w) / 2) * RIM) / w), a = at(-1), b = at(1);
      return line(x - 54, g, x + 54, g, "pp-line") + wave(x - 54, x + 54, g, a, "pp-b pp-dash", 54) + wave(x - 54, x + 54, g, b, "pp-c pp-dots", 54) + wave(x - 54, x + 54, g, (u) => a(u) + b(u), "pp-a", 72) + span(x - (q * w) / 2, g + 14, x + (q * w) / 2, g + 14, "") + text(x, g + 34, ["too close", "just two", "clearly two"][i], "middle", "pp-small") + (i === 1 ? text(x, g + 54, `${sym("θ")} = 1.22 ${sym("λ")}/${sym("D")}`) : "");
    }).join("");
  },
};

// Added 26 December 2026.
export const TUBE = { obj: 20, L: 120, eye: 45, h: 5 };
const distant: Picture = {
  entries: ["microscope-magnification-at-infinity"], title: "A microscope for a relaxed eye", w: 360, h: 196, still: 0,
  alt: "Three rays from the tip of a tiny object pass a small lens and meet at the tip of a larger upside-down image. The image stands at the focal point of a second lens, and the rays leave that lens parallel to each other and enter an eye.",
  caption: "The objective makes a real image of the tiny object, upside down and L/f_obj times as large. This first image stands at the focal point of the eyepiece, so its light leaves as parallel rays, and the eye can look relaxed, as at something far away. The eyepiece adds the factor d_near/f_eye, where d_near is the closest distance at which the eye sees clearly. The formula takes L to be much longer than the focal length of the objective and all the angles to be small; here the focal lengths and the angles are drawn larger so that the rays can be seen.",
  draw() {
    const { obj, L, eye: e, h } = TUBE, x = 62, y = 78, i = obj + L, o = 1 / (1 / obj - 1 / i), H = (h * i) / o, I = x + i, X = I + e, k = H / e, at = 40, g = 146;
    let s = line(6, y, 354, y, "pp-thin") + lens(x, y, 23, 50) + lens(X, y, 54, 170);
    for (const F of [x, x + obj, I, X]) s += line(F, F === X ? y + 56 : F === x ? y + 26 : y + 4, F, g, "pp-thin pp-dots");
    for (const v of [-18, 0, 18]) { const out = H + ((H - v) * e) / i, cls = v ? "pp-c" : "pp-b"; s += line(x - o, y - h, x, y + v, cls) + ray(x, y + v, I, y + H, cls, 0.45) + line(I, y + H, X, y + out, cls) + ray(X, y + out, X + at - 11, y + out - k * (at - 11), cls, 0.7); }
    const mid = y + H + (H * e) / i;
    s += upright(x - o, y, h, "pp-a pp-thick") + upright(I, y, -H, "pp-a") + eye(X + at, mid - k * at, Math.PI + Math.atan(k)) + dot(x + obj, y, 3, "pp-line pp-full") + dot(I, y, 3, "pp-line pp-full");
    return s + span(x, g, x + obj, g, lab("f", "obj")) + span(x + obj, g, I, g, sym("L")) + span(I, g, X, g, lab("f", "eye")) + text(5, y + 21, "object", "start", "pp-small") + text(I - 12, y - 11, "first image", "middle", "pp-small") + text(x, y - 32, "objective", "middle", "pp-small") + text(X, 17, "eyepiece", "middle", "pp-small") + text(X + at + 6, y + 36, "eye", "middle", "pp-small");
  },
};
export const HALF = { arrow: Math.SQRT1_2, share: 0.5 };
const anyWay: Picture = {
  entries: ["unpolarised-light-polariser"], title: "Half gets through, however the filter is turned", w: 360, h: 216, still: 1.9, loop: 8,
  alt: "On the left a star of six double arrows shows light that swings in every direction. In the middle a round filter with parallel lines turns. On the right one double arrow of constant length turns with the filter. The bar below it stays half full.",
  caption: "Unpolarised light swings in every direction across the beam, changing all the time: a star of arrows, seen along the beam. A perfect filter passes only the part of each along its axis, drawn as lines. Averaged over all directions that is half of the intensity, whichever way the filter is turned. The arrow on the right is √½ as long as each arrow on the left, because the intensity goes as the square of the strength of the swing: half the intensity means √½ of the strength.",
  draw(t) {
    const a = (Math.PI * t) / 8, y = 74, R = 56, E = 46, g = 164;
    const swing = (x: number, b: number, L: number, cls: string, head = 9): string => arrow(x, y, x + L * Math.sin(b), y - L * Math.cos(b), cls, head) + arrow(x, y, x - L * Math.sin(b), y + L * Math.cos(b), cls, head);
    let s = [0, 1, 2, 3, 4, 5].map((k) => swing(52, k * 30 * DEG, E, "pp-a", 8)).join("") + arrow(103, y, 121, y, "pp-thin", 7) + arrow(242, y, 266, y, "pp-thin", 7) + dot(180, y, R, "pp-block");
    const ux = Math.sin(a), uy = -Math.cos(a);
    for (const q of range(-48, 48, 8)) { const h = Math.sqrt(R * R - q * q) - 2; s += line(180 - uy * q + ux * h, y + ux * q + uy * h, 180 - uy * q - ux * h, y + ux * q - uy * h, q === 0 ? "pp-b" : "pp-thin"); }
    s += swing(308, a, E * HALF.arrow, "pp-b") + box(12, g, 80, 14, "pp-area") + box(12, g, 80, 14, "pp-frame") + box(268, g, 80 * HALF.share, 14, "pp-area-b") + box(268, g, 80, 14, "pp-frame") + line(308, g - 5, 308, g + 19, "pp-line");
    return s + text(52, g + 35, lab("I", "0")) + text(308, g + 35, `${sym("I")} = ½ ${lab("I", "0")}`) + text(180, y + R + 18, "filter", "middle", "pp-small") + text(180, g + 12, "intensity", "middle", "pp-small");
  },
};

export const OPTICS: Picture[] = [refraction, mirror, trapped, polariser, glare, flat, bowl, dish, pond, round, projector, strength, pair, loupe, relaxed, telescope, microscope, steps, ripples, extra, fringes, narrow, chain, film, interferometer, grating, crystal, stars, distant, anyWay];
