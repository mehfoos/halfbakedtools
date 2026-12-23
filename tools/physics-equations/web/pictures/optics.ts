// Light and optics.
import { DEG, arc, arrow, line, sym, text, type Picture } from "./draw.ts";

// ---------- refraction ----------
export const GLASS = { n1: 1, n2: 1.5, in: 50 * DEG };
export const bent = Math.asin((GLASS.n1 * Math.sin(GLASS.in)) / GLASS.n2);
const refraction: Picture = {
  entries: ["snells-law"], title: "Light going from air into glass", w: 360, h: 270, still: 0, loop: 1.2,
  alt: "A beam of light comes down from the left through air and enters glass. In the glass its wave fronts are closer together and the beam is turned towards the dashed perpendicular, so the second angle is smaller than the first.",
  caption: "The short lines are wave fronts. Light is slower in glass, so they are closer together there. The side of a front that enters first slows down first, and that turns the beam. Drawn for refractive indices 1 and 1.5.",
  draw(t) {
    const cx = 170, cy = 134, half = 24, L1 = 27, len = 168;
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

export const OPTICS: Picture[] = [refraction];
