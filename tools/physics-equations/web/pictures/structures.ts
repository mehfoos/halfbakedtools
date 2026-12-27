// Structures: stress and strain, twisted shafts, beams, stress on turned planes, and columns.
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const D = "Δ";
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
/** There and back once in a loop: 0 at its ends, 1 halfway. */
const sway = (t: number, loop: number): number => (1 - Math.cos((2 * Math.PI * t) / loop)) / 2;
/** A turning arrow about (x, y), from direction a to direction b. */
function swirl(x: number, y: number, r: number, a: number, b: number, cls: string): string {
  const s = Math.sign(b - a), at = (u: number): Pt => [x + r * Math.cos(u), y - r * Math.sin(u)], c = b - (s * 9) / r;
  return arc(x, y, r, a, c, cls) + arrow(...at(c - (s * 2) / r), ...at(b), cls, 9);
}
const wall = (x: number, y1: number, y2: number): string => line(x, y1, x, y2, "pp-ground") + range(y1 + 8, y2, Math.round((y2 - y1 - 8) / 9)).map((y) => line(x, y - 8, x - 7, y, "pp-thin")).join("");
const support = (x: number, y: number): string => area([[x, y], [x - 8, y + 13], [x + 8, y + 13]], "pp-nut") + line(x - 13, y + 13, x + 13, y + 13, "pp-ground");

// ---------- stress and strain ----------
const bolt: Picture = {
  entries: ["average-shear-stress"], title: "A bolt that two plates try to cut", w: 360, h: 190, still: 0,
  alt: "Left: two overlapping plates are pulled apart and held by one bolt. A dashed line crosses the bolt where the plates meet. Right: the lower half of the bolt, with an arrow V along its round cut face of area A.",
  caption: "The plates pull the two halves of the bolt in opposite directions, so they try to slide past each other at the dashed line. V is the force along that cut, and it is shared over the area A. With one bolt and one cut, V is as large as the pull F.",
  draw() {
    return box(72, 66, 122, 26) + box(28, 92, 122, 26) + rect(99, 54, 24, 76, "pp-nut") + rect(90, 44, 42, 13, "pp-nut") + rect(90, 127, 42, 13, "pp-nut")
      + arrow(194, 79, 228, 79, "pp-b") + text(212, 69, sym("F")) + arrow(28, 105, 4, 105, "pp-b") + text(14, 95, sym("F")) + line(82, 92, 140, 92, "pp-a pp-dash") + text(112, 168, "side view", "middle", "pp-small")
      + `<path d="M258 80V142a34 12 0 0 0 68 0V80" class="pp-block"/><ellipse cx="292" cy="80" rx="34" ry="12" class="pp-a pp-glass"/>` + arrow(300, 80, 348, 80, "pp-c") + text(341, 70, sym("V")) + text(280, 85, sym("A")) + text(292, 175, "lower half of the bolt", "middle", "pp-small");
  },
};
export const slant = (th: number): { sigma: number; tau: number } => ({ sigma: Math.sin(th) ** 2, tau: Math.sin(th) * Math.cos(th) }); // in units of P/A
const inclined: Picture = {
  entries: ["normal-stress-inclined-plane", "shear-stress-inclined-plane"], title: "A slanted cut through a pulled bar", w: 360, h: 196, still: 2, loop: 6,
  alt: "A bar is pulled at both ends by a force P. A plane through it tilts between 90 and 30 degrees to its length. One arrow at right angles to the plane shows the normal stress, and one along the plane shows the shear stress.",
  caption: "The angle θ lies between the plane and the length of the bar. The arrows show the stress with which the dashed part acts on the solid part. Straight across, at 90°, there is only the pull σ. The shear stress τ is greatest at 45°, where the two are equal.",
  draw(t) {
    const th = (60 + 30 * Math.cos((2 * Math.PI * t) / 6)) * DEG, { sigma, tau } = slant(th), x = 172, y = 80, k = 80, H = 48, c = H / Math.tan(th);
    return area([[48, y - H], [x + c, y - H], [x - c, y + H], [48, y + H]], "pp-block") + path([[x + c, y - H], [312, y - H], [312, y + H], [x - c, y + H]], "pp-dashed") + line(x - c, y + H, x + c, y - H, "pp-line")
      + arrow(48, y, 10, y, "pp-b") + text(24, y - 11, sym("P")) + arrow(312, y, 350, y, "pp-b") + text(334, y - 11, sym("P"))
      + arc(x - c, y + H, 24, 0, th, "pp-line") + text(x - c + 35 * Math.cos(th / 2), y + H - 35 * Math.sin(th / 2) + 6, sym("θ"), "middle", "pp-on")
      + vector(x, y, k * sigma * Math.sin(th), k * sigma * Math.cos(th), "pp-a", sym("σ")) + vector(x, y, k * tau * Math.cos(th), -k * tau * Math.sin(th), "pp-c") + (tau > 0.1 ? text(x + k * tau * Math.cos(th) + 12 * Math.sin(th), y - k * tau * Math.sin(th) + 12 * Math.cos(th) + 5, sym("τ")) : "") + dot(x, y, 3, "pp-line pp-full")
      + text(180, 172, `${sym("θ")} = ${Math.round(th / DEG)}°`);
  },
};
export const LEAN = 0.26; // greatest shear strain drawn
const leaning: Picture = {
  entries: ["shear-strain", "hookes-law-shear"], title: "A square pushed out of shape", w: 360, h: 206, still: 2, loop: 4,
  alt: "Four arrows along the sides of a square push it into a leaning shape and let it go again. Its top moves by delta x over a height L. Beside it, a point runs up and down a straight line of shear stress against shear strain.",
  caption: "The shear strain γ is the sideways shift Δx divided by the height L, and for a small lean it is also the angle of the lean in radians. As long as the stress is low, the lean grows in step with the shear stress τ, and the steepness of the line in the graph is the shear modulus G. The lean is drawn far larger than in most solids.",
  draw(t) {
    const s = sway(t, 4), g = LEAN * s, x = 54, y = 160, L = 104, d = g * L, q = 62 * s, gx = 232, gy = 160;
    return rect(x, y - L, L, L, "pp-dashed") + area([[x, y], [x + L, y], [x + L + d, y - L], [x + d, y - L]], "pp-block")
      + [[1, 0, 1], [0, 1, 1], [-1, 0, -1], [0, -1, -1]].map(([a, b, k]) => { const [e, f] = b ? [0, (k * q) / 2] : [(k * q) / 2, 0], u = b * 41, v = a * 41, at = (p: number, o: number): Pt => [x + L / 2 + d / 2 + p + (o * d) / L, y - L / 2 - o], [x1, y1] = at(u - e, v - f), [x2, y2] = at(u + e, v + f); return vector(x1, y1, x2 - x1, y2 - y1, "pp-b"); }).join("") + (s > 0.3 ? text(x + L / 2 + d / 2, y - L / 2 + 5, sym("τ")) : "")
      + (d > 8 ? arc(x, y, 62, Math.PI / 2 - Math.atan(g), Math.PI / 2, "pp-line") + text(x - 11, y - 62, sym("γ")) + span(x, y - L - 22, x + d, y - L - 22, "") + text(x + d / 2, y - L - 31, `${D}${sym("x")}`) : "") + span(28, y, 28, y - L, sym("L"), -1)
      + axes(gx, gy, 114, 112, sym("γ"), sym("τ")) + line(gx, gy, gx + 96, gy - 96, "pp-a") + dot(gx + 88 * s, gy - 88 * s, 5.5, "pp-b pp-full");
  },
};
export const BARS = [{ L: 1, A: 1, E: 1, name: "" }, { L: 2, A: 1, E: 1, name: "twice as long" }, { L: 1, A: 2, E: 1, name: "twice the area" }, { L: 1, A: 1, E: 2, name: "twice as stiff" }].map((b) => ({ ...b, d: b.L / (b.A * b.E) }));
const bars: Picture = {
  entries: ["axial-deformation", "hookes-law-stress-strain"], title: "Four bars and one force", w: 360, h: 226, still: 0,
  alt: "Four bars are fixed at the left and pulled by equal forces. Compared with the first, the bar twice as long stretches twice as much. The one with twice the area and the one of a material twice as stiff stretch half as much.",
  caption: "The shaded end is the stretch. The bar twice as long stretches twice as much, so its strain is the same as that of the first bar. Twice the area halves the stress, and twice the elastic modulus E halves the strain for the same stress. The stretches are drawn far larger than in real bars of metal or wood.",
  draw() {
    let s = wall(30, 14, 214);
    for (const [i, b] of BARS.entries()) {
      const y = 38 + i * 50, h = 16 * b.A, w = 100 * b.L, d = 20 * b.d;
      s += rect(30, y - h / 2, w + d, h, "pp-block") + rect(30 + w, y - h / 2, d, h, "pp-area-b") + line(30 + w, y - h / 2, 30 + w, y + h / 2, "pp-line") + arrow(30 + w + d, y, 66 + w + d, y, "pp-b", 8) + text(50 + w + d, y - 9, sym("F"))
        + text(74 + w + d, y + 5, `${["", "", "2", "½"][b.d * 2 === 1 ? 3 : b.d === 2 ? 2 : 0]}${D}${sym("L")}`, "start") + (b.name ? text(b.L > 1 ? 36 : 226, b.L > 1 ? y + 23 : y + 5, b.name, "start", "pp-small") : text(80, y + 23, sym("L")));
    }
    return s;
  },
};
export const NU = 0.4;
const thinner: Picture = {
  entries: ["poissons-ratio"], title: "Longer one way, thinner the other", w: 360, h: 176, still: 2, loop: 4,
  alt: "A bar is pulled at both ends. As it gets longer it also gets thinner. A dashed outline shows its shape before the pull.",
  caption: "The dashed outline is the bar before the pull. It gets longer along the pull, a positive strain, and thinner across it, a negative one. Here the thinning strain is 0.4 times the stretching strain, so Poisson's ratio is 0.4, as in some plastics. Both strains are drawn far larger than in a real stiff solid.",
  draw(t) {
    const s = sway(t, 4), w = 170 * (1 + 0.3 * s), h = 84 * (1 - 0.3 * NU * s), x = 180, y = 82;
    return rect(x - w / 2, y - h / 2, w, h, "pp-block") + rect(x - 85, y - 42, 170, 84, "pp-dashed") + vector(x + w / 2, y, 44 * s, 0, "pp-b") + vector(x - w / 2, y, -44 * s, 0, "pp-b")
      + (s < 0.12 ? "" : arrow(x - 50, y, x - 78, y, "pp-a", 7) + arrow(x + 50, y, x + 78, y, "pp-a", 7) + text(x, y + 5, sym("ε", "axial")) + arrow(x + 62, 20, x + 62, 38, "pp-c", 7) + text(x + 72, 32, sym("ε", "lateral"), "start") + arrow(x + 62, 144, x + 62, 126, "pp-c", 7)) + text(x, 164, "a pull along the bar", "middle", "pp-small");
  },
};
export const PULLED = { nu: 0.35, unit: 0.3, x: (sx: number, sy: number): number => PULLED.unit * (sx - PULLED.nu * sy) };
const twoPulls: Picture = {
  entries: ["generalised-hookes-law"], title: "Pulls from two sides", w: 360, h: 190, still: 0,
  alt: "Three views of a block with a dashed outline of its first shape. Pulled sideways, it is wider and lower. Pulled up and down, it is taller and narrower. Pulled both ways, it is a little larger in both directions.",
  caption: "A pull along x makes the block wider, and an equal pull along y makes it narrower by a smaller amount. With both at once, the two changes in width are added. Here Poisson's ratio ν is 0.35 and there is no stress in the z direction. The strains are drawn far larger than real ones.",
  draw() {
    const one = (x: number, sx: number, sy: number, label: string): string => {
      const y = 82, a = 25 * (1 + PULLED.x(sx, sy)), b = 25 * (1 + PULLED.x(sy, sx));
      return rect(x - a, y - b, 2 * a, 2 * b, "pp-block") + rect(x - 25, y - 25, 50, 50, "pp-dashed") + (sx ? arrow(x + a, y, x + a + 22, y, "pp-b", 8) + arrow(x - a, y, x - a - 22, y, "pp-b", 8) + text(x + a + 13, y - 9, sym("σ", "x")) : "") + (sy ? arrow(x, y - b, x, y - b - 24, "pp-a", 8) + arrow(x, y + b, x, y + b + 24, "pp-a", 8) + text(x + 8, y - b - 14, sym("σ", "y"), "start") : "") + text(x, 170, label, "middle", "pp-small");
    };
    const e = `${sym("ε", "x")} = `, m = `${sym("ν")}${sym("σ", "y")}`, E = `/${sym("E")}`;
    return one(60, 1, 0, `${e}${sym("σ", "x")}${E}`) + one(178, 0, 1, `${e}−${m}${E}`) + one(298, 1, 1, `${e}(${sym("σ", "x")} − ${m})${E}`);
  },
};
const warmed: Picture = {
  entries: ["axial-deformation-with-temperature"], title: "Pulled and warmed", w: 360, h: 206, still: 0,
  alt: "Three bars fixed at the left. The first has its original length L. The second is pulled and longer. The third is pulled and warmed, and longer again by a second step.",
  caption: "The force stretches the bar by FL/(AE), and warming it lengthens it by αΔTL. The total change ΔL is the two added. A push or a cooling would count as negative and shorten the bar. Both steps are drawn far larger than in a real solid.",
  draw() {
    const x = 30, L = 160, a = 60, b = 48, bar = (y: number, w: number): string => rect(x, y - 11, w, 22, "pp-block");
    return wall(x, 12, 194) + bar(34, L) + span(x, 58, x + L, 58, sym("L")) + bar(100, L + a) + rect(x + L, 89, a, 22, "pp-area-b") + arrow(x + L + a, 100, x + L + a + 40, 100, "pp-b") + text(x + L + a + 24, 91, sym("F")) + text(x + L + a / 2, 130, `${sym("F")}${sym("L")}/(${sym("A")}${sym("E")})`)
      + bar(162, L + a + b) + rect(x + L, 151, a, 22, "pp-area-b") + rect(x + L + a, 151, b, 22, "pp-area") + arrow(x + L + a + b, 162, x + L + a + b + 40, 162, "pp-b") + text(x + L + a + b + 24, 153, sym("F")) + text(x + L + a + b / 2 + 4, 143, `${sym("α")}${D}${sym("T")}${sym("L")}`) + span(x + L, 183, x + L + a + b, 183, "") + text(x + L + a + b + 12, 188, `${D}${sym("L")}`, "start")
      + line(x + L, 22, x + L, 190, "pp-thin pp-dash") + line(x + L + a, 89, x + L + a, 173, "pp-thin pp-dash") + text(110, 105, "pulled", "middle", "pp-small") + text(110, 167, "pulled and warmed", "middle", "pp-small");
  },
};

// ---------- twisted shafts ----------
// A shaft lies along x and is seen from the front and a little from its right end. A point on it has a radius R and an angle a from
// the front, upwards. A twist that looks anticlockwise from the right end takes the front of the shaft down.
const SKEW = 0.42;
const onShaft = (x: number, cy: number, R: number, a: number): Pt => [x - R * Math.cos(a) * SKEW, cy - R * Math.sin(a)];
const rim = (x: number, cy: number, R: number, a: number, b: number): Pt[] => range(a, b, 40).map((u) => onShaft(x, cy, R, u));
const shaft = (x1: number, x2: number, cy: number, R: number): string => area([...rim(x1, cy, R, Math.PI / 2, -Math.PI / 2), ...rim(x2, cy, R, -Math.PI / 2, Math.PI / 2)], "pp-block") + area(rim(x2, cy, R, 0, 2 * Math.PI), "pp-nut");
/** A line along the front of the shaft that starts at angle a and has turned by phi at the far end. */
const along = (x1: number, x2: number, cy: number, R: number, a: number, phi: number, cls: string): string => {
  const pts = range(0, 1, 40).filter((u) => Math.abs(a - phi * u) <= Math.PI / 2).map((u) => onShaft(x1 + (x2 - x1) * u, cy, R, a - phi * u));
  return pts.length > 1 ? path(pts, cls) : "";
};
const twist: Picture = {
  entries: ["angle-of-twist"], title: "A shaft being twisted", w: 360, h: 206, still: 2, loop: 4,
  alt: "A round shaft is held at the left end. A torque T turns the right end back and forth, and the lines along the shaft become slanted. The end has turned by an angle phi from its dashed starting line.",
  caption: "The left end is held, and the torque T turns the right end by the angle φ. Halfway along, the shaft has turned by half as much, so a shaft twice as long turns twice as far. With the axis pointing from the held end to the right end, this twist counts as positive, because it looks anticlockwise from there. The angle is drawn far larger than in a real shaft.",
  draw(t) {
    const s = sway(t, 4), phi = 60 * DEG * s, x1 = 50, x2 = 262, cy = 92, R = 58, a0 = 34 * DEG;
    let g = rect(24, 18, 26, 148, "pp-nut") + shaft(x1, x2, cy, R);
    for (const d of [74, -6, -46]) g += along(x1, x2, cy, R, d * DEG, phi, "pp-thin");
    g += along(x1, x2, cy, R, a0, 0, "pp-line pp-dash") + along(x1, x2, cy, R, a0, phi, "pp-a") + line(x2, cy, ...onShaft(x2, cy, R, a0), "pp-line pp-dash") + line(x2, cy, ...onShaft(x2, cy, R, a0 - phi), "pp-a") + (s > 0.15 ? path(rim(x2, cy, R * 0.55, a0, a0 - phi), "pp-line") + text(x2 + 11, cy + 5, sym("φ")) : "") + dot(x2, cy, 2.5, "pp-line pp-full");
    const q = rim(328, cy, 66, 70 * DEG, (70 - 130 * Math.max(0.12, s)) * DEG), [e, f] = [q[33], q[40]];
    return g + (s > 0.1 ? path(q.slice(0, 36), "pp-b") + arrow(...e, ...f, "pp-b") + text(338, 38, sym("T")) : "") + span(x1, 178, x2, 178, sym("L"));
  },
};
export const SLICE = { dphi: 24 * DEG, dx: 84, R: 64 };
const slices: Picture = {
  entries: ["torsional-shear-strain"], title: "The surface tilts more than the core", w: 360, h: 208, still: 0,
  alt: "Two short round pieces of equal length, one twice as thick as the other. Both have turned by the same angle delta phi. The line along the thick one tilts by gamma, and the line along the thin one by half as much.",
  caption: "Left is a short piece of a twisted shaft, and right is its own core, half as thick. Both have turned by the same Δφ over the same length Δx. At twice the distance ρ from the centre, the line has moved twice as far, so its tilt γ is twice as large. The angles are drawn far larger than real ones.",
  draw() {
    const one = (x: number, R: number, g: string, r: string): string => {
      const cy = 82, x2 = x + SLICE.dx, a = SLICE.dphi / 2, [px, py] = onShaft(x, cy, R, a), tilt = Math.atan((R * SLICE.dphi) / SLICE.dx);
      return shaft(x, x2, cy, R) + along(x, x2, cy, R, a, 0, "pp-line pp-dash") + along(x, x2, cy, R, a, 2 * a, "pp-a") + line(x2, cy, ...onShaft(x2, cy, R, a), "pp-line pp-dash") + line(x2, cy, ...onShaft(x2, cy, R, -a), "pp-a") + dot(x2, cy, 2.5, "pp-line pp-full")
        + arc(px, py, 52, -tilt, 0, "pp-line") + text(px + 52, py - 7, g) + text(x2 + (R < 40 ? 18 : 4), cy + (R < 40 ? 24 : 5), `${D}${sym("φ")}`, "start", "pp-on") + line(x2, cy - R, x2 + 42, cy - R, "pp-thin") + line(x2 + 30, cy, x2 + 42, cy, "pp-thin") + span(x2 + 38, cy, x2 + 38, cy - R, r, 1) + span(x, 166, x2, 166, `${D}${sym("x")}`);
    };
    return one(30, SLICE.R, sym("γ"), sym("ρ")) + one(200, SLICE.R / 2, `½${sym("γ")}`, `½${sym("ρ")}`) + text(72, 203, "whole piece", "middle", "pp-small") + text(242, 203, "its core", "middle", "pp-small");
  },
};
export const TUBE = { hole: 0.5, J: 1 - 0.5 ** 4 }; // as shares of the outer radius and of the J of a solid shaft
const torsion: Picture = {
  entries: ["torsional-shear-stress", "polar-second-moment-hollow-shaft"], title: "Stress across a twisted shaft", w: 360, h: 222, still: 0,
  alt: "The end of a solid shaft and of a hollow one, with the same outer size. Arrows around the centre grow in step with the distance from it. In the hollow shaft they are only slightly longer.",
  caption: "The arrows show the shear stress on a cut across the shaft. It is zero at the centre and grows in step with the distance ρ. Both shafts carry the same torque T. The hole takes away a quarter of the material but only a sixteenth of J, so the greatest stress rises by only a fifteenth.",
  draw() {
    const cy = 112, R = 74, one = (cx: number, hole: number, k: number): string => {
      let s = dot(cx, cy, R, "pp-block") + (hole ? dot(cx, cy, R * hole, "pp-wheel") : "");
      for (const a of [0, 120 * DEG, 240 * DEG]) {
        const u: Pt = [Math.cos(a), -Math.sin(a)], v: Pt = [-Math.sin(a), -Math.cos(a)], at = (r: number, q: number): Pt => [cx + u[0] * r + v[0] * q, cy + u[1] * r + v[1] * q];
        s += line(...at(hole * R, 0), ...at(R, 0), "pp-thin") + line(...at(hole * R, hole * R * k), ...at(R, R * k), "pp-thin pp-dash");
        for (const r of [0.25, 0.5, 0.75, 1]) if (r >= hole) { const [x, y] = at(r * R, 0); s += vector(x, y, v[0] * r * R * k, v[1] * r * R * k, "pp-a"); }
      }
      return s + swirl(cx, cy, R + 13, 52 * DEG, 106 * DEG, "pp-b") + text(cx + 2, cy - R - 21, sym("T"));
    };
    return one(90, 0, 0.6) + one(262, TUBE.hole, 0.6 / TUBE.J) + dot(90, cy, 3, "pp-line pp-full") + text(90 + 34, cy + 17, sym("ρ")) + text(90 + R + 11, cy - 36, sym("τ")) + text(262 + R + 11, cy - 38, sym("τ")) + text(90, 212, "solid", "middle", "pp-small") + text(262, 212, "hole half as wide", "middle", "pp-small");
  },
};
export const RINGS = [1, 2, 3, 4].map((i) => ({ area: (i ** 2 - (i - 1) ** 2) / 16, J: (i ** 4 - (i - 1) ** 4) / 256 }));
const rings: Picture = {
  entries: ["polar-second-moment-of-area", "polar-second-moment-solid-shaft"], title: "The outer ring does most of the work", w: 360, h: 220, still: 0,
  alt: "A circle is divided into four rings of equal width, numbered from the centre. Pairs of columns show each ring's share of the area and of J. The outer ring has 44 percent of the area and 68 percent of J.",
  caption: "The four rings are equally wide. Each small piece of area counts with the square of its distance from the centre. The outer ring has less than half of the area but more than two thirds of J. Rings 1 and 2 together, the inner half of the radius, give only a sixteenth of J.",
  draw() {
    const cx = 92, cy = 112, R = 80, gy = 186, k = 170;
    let s = dot(cx, cy, R, "pp-block");
    for (const i of [3, 2, 1]) s += dot(cx, cy, (R * i) / 4, "pp-line");
    for (const i of [1, 2, 3, 4]) s += text(cx, cy - (R * (i - 0.5)) / 4 + 5, String(i), "middle", "pp-small");
    for (const [i, r] of RINGS.entries()) { const x = 204 + i * 38; s += rect(x, gy - k * r.area, 14, k * r.area, "pp-area-b") + rect(x, gy - k * r.area, 14, k * r.area, "pp-dashed") + rect(x + 14, gy - k * r.J, 14, k * r.J, "pp-area") + rect(x + 14, gy - k * r.J, 14, k * r.J, "pp-frame") + text(x + 14, gy + 18, String(i + 1), "middle", "pp-small"); }
    return s + line(196, gy, 354, gy, "pp-line") + rect(200, 14, 14, 14, "pp-area-b") + rect(200, 14, 14, 14, "pp-dashed") + text(220, 26, "share of the area", "start", "pp-small") + rect(200, 36, 14, 14, "pp-area") + rect(200, 36, 14, 14, "pp-frame") + text(220, 48, `share of ${sym("J")}`, "start", "pp-small") + text(275, 216, "ring", "middle", "pp-small");
  },
};

// ---------- loads, shear force and bending moment ----------
/** A beam of length 1 on two supports, with a load of size w = 2 (1 in all) spread over its right half. */
export const LOADED = { w: 2, V: (x: number): number => 0.25 - 2 * Math.max(0, x - 0.5), M: (x: number): number => 0.25 * x - Math.max(0, x - 0.5) ** 2 };
const diagrams: Picture = {
  entries: ["load-shear-relation", "shear-moment-relation"], title: "From load to shear force to bending moment", w: 360, h: 246, still: 1.74, loop: 6,
  alt: "A beam on two supports carries a load on its right half only. Below, the shear force is level on the left and falls on the right. Below that, the bending moment rises in a straight line, bends over, and is greatest where the shear force is zero.",
  caption: "On the left there is no load and the shear force V stays the same. Under the load, V falls steadily, because a downward load counts as negative. The short line shows the slope of the bending moment M, which is V. Where V passes through zero, M is at its highest.",
  draw(t) {
    const x0 = 46, W = 284, u = sway(t, 6), X = (x: number): number => x0 + W * x, yV = 100, yM = 224, v = (x: number): number => yV - 60 * LOADED.V(x), m = (x: number): number => yM - 400 * LOADED.M(x), slope = (400 * LOADED.V(u)) / W, L = 26 / Math.hypot(1, slope), a = Math.min(L, u * W), b = Math.min(L, (1 - u) * W);
    let s = line(X(u), 32, X(u), yM, "pp-thin pp-dash") + rect(x0, 32, W, 9, "pp-block") + support(x0, 41) + support(x0 + W, 41);
    for (const x of range(0.5, 1, 6)) s += arrow(X(x), 10, X(x), 31, "pp-b", 7);
    s += line(X(0.5), 10, X(1), 10, "pp-b") + text(X(0.5) - 10, 24, sym("w"), "end");
    s += area([[X(0), yV], [X(0), v(0)], [X(0.5), v(0.5)], [X(0.625), yV]], "pp-area") + area([[X(0.625), yV], [X(1), v(1)], [X(1), yV]], "pp-area-b") + line(x0, yV, x0 + W, yV, "pp-line") + path([[X(0), v(0)], [X(0.5), v(0.5)], [X(1), v(1)]], "pp-a") + text(x0 - 14, yV + 5, sym("V"), "end") + text(X(0.25), yV - 3, "+") + text(X(0.9), yV + 18, "−");
    s += area([...range(0, 1, 60).map((x): Pt => [X(x), m(x)])], "pp-area") + line(x0, yM, x0 + W, yM, "pp-line") + path(range(0, 1, 80).map((x) => [X(x), m(x)]), "pp-a") + text(x0 - 14, yM + 5, sym("M"), "end");
    return s + line(X(u) - a, m(u) + a * slope, X(u) + b, m(u) - b * slope, "pp-b") + dot(X(u), v(u), 5, "pp-b pp-full") + dot(X(u), m(u), 5, "pp-b pp-full");
  },
};

// ---------- cross-sections ----------
export const PARTS = [{ w: 124, h: 30, y: 15 }, { w: 22, h: 92, y: 76 }, { w: 60, h: 30, y: 137 }];
export const CENTROID = PARTS.reduce((s, p) => s + p.w * p.h * p.y, 0) / PARTS.reduce((s, p) => s + p.w * p.h, 0);
const centroid: Picture = {
  entries: ["centroid-composite-area"], title: "The centre of a shape made of three parts", w: 360, h: 196, still: 0,
  alt: "A shape made of a wide rectangle at the bottom, a narrow upright one and a smaller one on top. The heights of their centres above a base line are marked. The centroid of the whole lies below the middle of the shape.",
  caption: "Each part pulls the centroid towards its own centre, and a larger area pulls harder. The bottom part is the largest, so the centroid of the whole, at the height Ȳ, lies below half the height of the shape. All heights are measured from the same line.",
  draw() {
    const cx = 84, y0 = 176, bar = ["ȳ", "Ȳ"];
    let s = PARTS.map((p) => rect(cx - p.w / 2, y0 - p.y - p.h / 2, p.w, p.h, "pp-block")).join("") + line(10, y0, 350, y0, "pp-ground");
    for (const [i, p] of PARTS.entries()) { const x = [172, 268, 314][i]; s += line(cx, y0 - p.y, x + 6, y0 - p.y, "pp-thin") + dot(cx, y0 - p.y, 2.5, "pp-line pp-full") + span(x, y0, x, y0 - p.y, i ? sym(bar[0], String(i + 1)) : ""); }
    return s + line(cx, y0 - CENTROID, 226, y0 - CENTROID, "pp-b pp-dash") + dot(cx, y0 - CENTROID, 5.5, "pp-b pp-full") + span(220, y0, 220, y0 - CENTROID, sym(bar[1])) + text(188, y0 - 8, sym(bar[0], "1")) + text(cx - 36, y0 - 10, sym("A", "1")) + text(cx - 24, y0 - 86, sym("A", "2")) + text(cx - 17, y0 - 131, sym("A", "3"));
  },
};
const strips: Picture = {
  entries: ["second-moment-of-area", "second-moment-rectangle", "second-moment-circle"], title: "Far from the axis counts most", w: 360, h: 188, still: 0,
  alt: "A rectangle and a circle of the same height are cut into thin level strips. A bar beside each strip shows how much it adds to the second moment of area. The bars are tiny near the axis and long far from it.",
  caption: "Each bar shows what the strip beside it adds: its area times y², the square of its distance from the axis. Strips near the axis add almost nothing. In the circle the outermost strips are short, so the ones a little further in add the most.",
  draw() {
    const cy = 82, H = 64, k = 15, d = (2 * H) / k, one = (x: number, w: (y: number) => number, bx: number): string => range(0, k - 1, k - 1).map((i) => { const y = -H + d * (i + 0.5); return rect(bx, cy + y - d / 2 + 1, (y * y * w(y)) / 4600, d - 2, "pp-a pp-head"); }).join("") + range(1, k - 1, k - 2).map((i) => { const y = -H + d * i, q = w(y) / 2; return line(x - q, cy + y, x + q, cy + y, "pp-thin"); }).join("");
    return rect(28, cy - H, 64, 2 * H, "pp-block") + one(60, () => 64, 104) + dot(238, cy, H, "pp-block") + one(238, (y) => 2 * Math.sqrt(Math.max(0, H * H - y * y)), 310)
      + line(8, cy, 170, cy, "pp-b pp-dash") + line(166, cy, 356, cy, "pp-b pp-dash") + arrow(60, cy, 60, cy - H + d * 1.5, "pp-line", 7) + text(68, cy - 24, sym("y"), "start", "pp-on") + span(28, 162, 92, 162, sym("b")) + span(14, cy + H, 14, cy - H, "") + text(14, cy - H - 5, sym("h")) + line(238, cy, 238 + H * Math.cos(-0.7), cy - H * Math.sin(-0.7), "pp-line") + text(258, cy + 38, sym("r"), "middle", "pp-on") + text(144, cy - 7, "axis", "middle", "pp-small");
  },
};
export const SHIFT = { b: 84, h: 56, d: 56 }; // here A·d² is 12 times the value about the centroid
const shifted: Picture = {
  entries: ["parallel-axis-theorem-area"], title: "Moving the axis away", w: 360, h: 200, still: 0,
  alt: "A rectangle with a dashed axis through its centroid and a second, parallel axis a distance d y below it. Beside it, a column shows the two parts of the second moment of area. The part from the distance is twelve times as large as the other.",
  caption: "About the axis through its own centroid, the rectangle has the value at the foot of the column. Moving the axis away adds the area times the square of the distance between the two axes, whatever the shape. Here that distance is only as large as the height of the rectangle, and already the added part is 12 times the first.",
  draw() {
    const x = 34, y = 78, { b, h, d } = SHIFT, k = 11, gx = 232, gy = 172;
    return rect(x, y - h / 2, b, h, "pp-block") + line(12, y, 160, y, "pp-a pp-dash") + line(12, y + d, 176, y + d, "pp-b") + text(170, y + 5, sym("x"), "start") + text(178, y + 5, "′", "start") + text(184, y + d + 5, sym("x")) + span(142, y, 142, y + d, sym("d", "y"), -1) + text(x + 22, y - 9, sym("A"))
      + rect(gx, gy - k, 44, k, "pp-area-b") + rect(gx, gy - k, 44, k, "pp-frame") + rect(gx, gy - 13 * k, 44, 12 * k, "pp-area") + rect(gx, gy - 13 * k, 44, 12 * k, "pp-frame") + line(gx - 8, gy, gx + 48, gy, "pp-line") + text(gx + 52, gy - 3, `${sym("Ī", "x′")}`, "start") + text(gx + 52, gy - 6.5 * k, `${sym("A")}${sym("d", "y")}²`, "start") + text(gx + 22, gy + 18, sym("I", "x"));
  },
};
export const TEE = { flange: { w: 92, h: 22 }, web: { w: 22, h: 92 } };
const teeUp = (92 * 22 * 103 + 22 * 92 * 46) / (2 * 92 * 22); // height of the neutral axis above the foot
const bending: Picture = {
  entries: ["maximum-bending-stress", "bending-stress"], title: "Squeezed on top, stretched below", w: 360, h: 192, still: 0,
  alt: "Left: a T-shaped cross-section with its neutral axis near the top. Right: a piece of the beam seen from the side. Arrows push on the cut face above the axis and pull below it, and grow in step with the distance from the axis.",
  caption: "This moment M is positive: it bends the beam so that it opens upwards. The top is squeezed (negative stress), the bottom is stretched (positive stress), and there is no stress on the dashed neutral axis. The stress is greatest at the edge farthest from that axis, a distance c away, which is the bottom here.",
  draw() {
    const top = 30, foot = top + 114, y0 = foot - teeUp, fx = 226, k = 0.95, cx = 62;
    let s = rect(cx - 11, top + 22, 22, 92, "pp-block") + rect(cx - 46, top, 92, 22, "pp-block") + path([[fx, top], [150, top], [156, top + 24], [146, top + 58], [154, top + 88], [150, foot], [fx, foot]], "pp-block") + line(150, top + 22, fx, top + 22, "pp-thin") + line(fx, top, fx, foot, "pp-ground");
    s += line(6, y0, 322, y0, "pp-line pp-dash") + line(fx + k * (y0 - top), top, fx, y0, "pp-thin") + line(fx, y0, fx + k * teeUp, foot, "pp-thin");
    for (const y of [y0 - top, (y0 - top) * 0.66]) s += arrow(fx + k * y, y0 - y, fx, y0 - y, "pp-a", 8);
    for (const f of [0.25, 0.5, 0.75, 1]) { const y = teeUp * f; s += vector(fx, y0 + y, k * y, 0, "pp-b"); }
    return s + swirl(fx, y0, 104, -34 * DEG, 34 * DEG, "pp-line") + text(fx + 118, y0 + 5, sym("M")) + span(104, y0, 104, foot, sym("c"), -1) + arrow(132, y0, 132, top, "pp-line", 7) + text(125, top + 14, sym("y"), "end") + text(fx + 40, foot + 20, sym("σ", "max")) + text(fx + 20, top - 10, "squeezed", "start", "pp-small") + text(188, foot + 20, "side view", "middle", "pp-small") + text(cx, foot + 20, "cross-section", "middle", "pp-small");
  },
};
/** Sections of equal area, and the section modulus of each compared with the square. */
const side = 40, tf = (side * side - 6 * 80) / 88;
export const SHAPES = [{ w: side * Math.SQRT2, h: side / Math.SQRT2 }, { w: side, h: side }, { w: side / Math.SQRT2, h: side * Math.SQRT2 }, { w: 50, h: 80, web: 6, tf }].map((s) => {
  const q = "web" in s ? { gone: s.w - s.web!, in: s.h - 2 * s.tf! } : { gone: 0, in: 0 }, I = (s.w * s.h ** 3 - q.gone * q.in ** 3) / 12;
  return { ...s, area: s.w * s.h - q.gone * q.in, S: I / (s.h / 2) / (side ** 3 / 6) };
});
const shapes: Picture = {
  entries: ["section-modulus"], title: "The same material in four shapes", w: 360, h: 232, still: 0,
  alt: "Four cross-sections of equal area: a flat rectangle, a square, a tall rectangle and an I shape. Columns below show their section moduli, 0.7, 1, 1.4 and 3.6 times that of the square.",
  caption: "All four sections have the same area, so beams of equal length with them need the same amount of material. The columns show the section modulus S = I/c, compared with the square, for bending about the dashed axis. The I shape has 3.6 times that of the square, so for the same moment the stress at its edge is 3.6 times smaller.",
  draw() {
    const cy = 52, gy = 204;
    return line(8, cy, 352, cy, "pp-b pp-dash") + SHAPES.map((s, i) => {
      const x = 52 + i * 85, k = 24 * s.S, W = s.w / 2, H = s.h / 2, a = "web" in s ? s.web! / 2 : W, b = "web" in s ? H - s.tf! : H;
      return area([[x - W, cy - H], [x + W, cy - H], [x + W, cy - b], [x + a, cy - b], [x + a, cy + b], [x + W, cy + b], [x + W, cy + H], [x - W, cy + H], [x - W, cy + b], [x - a, cy + b], [x - a, cy - b], [x - W, cy - b]], "pp-block") + line(x - a, cy, x + a, cy, "pp-b pp-dash") + rect(x - 15, gy - k, 30, k, "pp-area") + rect(x - 15, gy - k, 30, k, "pp-frame") + text(x, gy + 18, s.S.toFixed(s.S === 1 ? 0 : 1).replace(/^1\.0$/, "1"), "middle", "pp-small");
    }).join("") + line(8, gy, 352, gy, "pp-line") + text(10, gy - 74, sym("S"), "start");
  },
};
const sliding: Picture = {
  entries: ["beam-shear-stress", "first-moment-of-area"], title: "Shear stress from top to bottom", w: 360, h: 226, still: 0.72, loop: 5,
  alt: "A level line moves up and down a rectangular cross-section, and the area above it is shaded. Beside it, the shear stress at the height of the line follows a parabola, zero at the top and bottom and greatest in the middle.",
  caption: "To find the shear stress at the height of the dashed line, take the area on one side of it, here the shaded area above. Its first moment Q is the area A₁ times the distance y₁ from the neutral axis, the dotted line, to the centre of that area. Q is greatest when the dashed line lies on the neutral axis. The width t is the same everywhere here, so τ is greatest there too.",
  draw(t) {
    const x = 46, w = 92, top = 20, H = 160, y0 = top + H / 2, u = 0.985 * Math.cos((2 * Math.PI * t) / 5), y = y0 - (u * H) / 2, c = (y + top) / 2, gx = 230, q = (z: number): number => 96 * (1 - z * z);
    return rect(x, top, w, H, "pp-block") + rect(x, top, w, y - top, "pp-area") + line(x - 14, y, gx + q(u), y, "pp-b pp-dash") + line(12, y0, gx + 112, y0, "pp-line pp-dots") + dot(x + w / 2, c, 3, "pp-a pp-full") + (y - top > 30 ? text(x + w / 2 - 20, c + 5, sym("A", "1")) : "")
      + (y0 - c > 10 ? line(x + w / 2, c, 166, c, "pp-thin") + span(160, y0, 160, c, sym("y", "1")) : "") + span(x, 196, x + w, 196, sym("t")) + area(range(-1, 1, 40).map((z) => [gx + q(z), y0 - (z * H) / 2]), "pp-area") + path(range(-1, 1, 60).map((z) => [gx + q(z), y0 - (z * H) / 2]), "pp-a") + line(gx, top, gx, top + H, "pp-line") + vector(gx, y, q(u), 0, "pp-b") + text(gx + 48, 210, sym("τ")) + arrow(gx, 194, gx + 100, 194, "pp-thin", 7);
  },
};
// Two boards on two supports with a load in the middle. Loose, they bend four times as far as when they act as one.
export const BOARDS = { h: 18, loose: 36, joined: 9 };
/** Shape of a beam on two supports with a load in the middle, as a share of the greatest deflection, with x from 0 to 1. */
export const centreLoad = (x: number): number => { const u = Math.min(x, 1 - x); return 3 * u - 4 * u ** 3; };
export const evenLoad = (x: number): number => 3.2 * (x - 2 * x ** 3 + x ** 4);
const boards: Picture = {
  entries: ["shear-flow"], title: "Two boards, loose and nailed", w: 360, h: 236, still: 0,
  alt: "Two boards lie on top of each other on two supports, with a load in the middle. Loose, they bend a lot and slide over each other, so their ends no longer line up. Nailed together, they bend a quarter as far, and arrows show the forces along the seam.",
  caption: "Loose boards slide over each other as they bend, so their ends no longer line up. Nailed together, two equal boards act as one thick beam and bend a quarter as far. The seam then carries a force along the beam, shown by the arrows on the upper and the lower board, and the shear flow q is that force for each metre. The bending is enlarged.",
  draw() {
    const x0 = 44, W = 272, { h } = BOARDS;
    const board = (y: number, sag: number, thick: number): string => {
      const at = (u: number, o: number): Pt => { const m = (sag / W) * (centreLoad(u + 1e-4) - centreLoad(u - 1e-4)) / 2e-4, k = o / Math.hypot(1, m); return [x0 + W * u + k * m, y + sag * centreLoad(u) - k]; };
      return area([...range(0, 1, 60).map((u) => at(u, thick / 2)), ...range(1, 0, 60).map((u) => at(u, -thick / 2))], "pp-block");
    };
    const y1 = 48, y2 = 164, mid = x0 + W / 2, dip = (x: number): number => y2 + BOARDS.joined * centreLoad((x - x0) / W);
    let s = support(x0, y1 + h) + support(x0 + W, y1 + h) + board(y1 + h / 2, BOARDS.loose, h) + board(y1 - h / 2, BOARDS.loose, h) + arrow(mid, y1 - 20, mid, y1 + BOARDS.loose - h, "pp-b") + support(x0, y2 + h) + support(x0 + W, y2 + h) + board(y2, BOARDS.joined, 2 * h) + path(range(0, 1, 40).map((u) => [x0 + W * u, dip(x0 + W * u)]), "pp-line") + arrow(mid, y2 - 47, mid, y2 + BOARDS.joined - h, "pp-b");
    for (const x of [62, 96, 130, 164, 196, 230, 264, 298]) s += line(x, dip(x) - h - 2, x, dip(x) + 12, "pp-line") + line(x - 3, dip(x) - h - 2, x + 3, dip(x) - h - 2, "pp-line");
    for (const x of [68, 102, 136]) for (const d of [1, -1]) { const u = d > 0 ? x : 360 - x; s += arrow(u, dip(u) - 5, u + 22 * d, dip(u + 22 * d) - 5, "pp-a", 6) + arrow(u + 22 * d, dip(u) + 6, u, dip(u) + 6, "pp-c", 6); }
    return s + text(4, y1 - 24, "loose", "start", "pp-small") + text(330, y2 + 5, sym("q")) + text(4, y2 - 30, "nailed", "start", "pp-small") + text(mid + 12, y1 - 8, sym("P"), "start") + text(mid + 12, y2 - 34, sym("P"), "start");
  },
};
/** Moment at 20° from the z-axis towards the y-axis, on a section twice as tall as it is wide. y is up, and z points to the left. */
export const SKEWED = { theta: 20 * DEG, b: 74, h: 148, stress: (y: number, z: number): number => -(Math.cos(SKEWED.theta) * y) / (SKEWED.b * SKEWED.h ** 3) + (Math.sin(SKEWED.theta) * z) / (SKEWED.h * SKEWED.b ** 3) };
export const NEUTRAL = Math.atan(Math.tan(SKEWED.theta) * (SKEWED.h / SKEWED.b) ** 2); // slope of the line of no stress, from the z-axis
const skewed: Picture = {
  entries: ["unsymmetric-bending-stress"], title: "Bending about a slanted axis", w: 360, h: 226, still: 0,
  alt: "A tall rectangular cross-section. The moment M points 20 degrees above the level z-axis. The line of no stress is much steeper. Dots on its lower left side mark pulls and crosses on its upper right side mark pushes, and both grow with the distance from the line.",
  caption: "The cross-section is seen from the end of the beam, with z to the left. The arrow M shows the axis about which the moment turns. Dots are pulls towards you (stretched), crosses are pushes away (squeezed), and larger marks mean more stress. The line of no stress is much steeper than M, because this section bends far more easily about its upright axis.",
  draw() {
    const cx = 128, cy = 112, { b, h, theta } = SKEWED, top = SKEWED.stress(-h / 2, b / 2), P = (y: number, z: number): Pt => [cx - z, cy - y];
    let s = rect(cx - b / 2, cy - h / 2, b, h, "pp-block") + line(cx + 62, cy, cx - 104, cy, "pp-thin") + line(cx, cy + 90, cx, cy - 98, "pp-thin");
    for (const y of range(-h / 2 + 9, h / 2 - 9, 6)) for (const z of range(-b / 2 + 9, b / 2 - 9, 3)) { const q = SKEWED.stress(y, z) / top, [px, py] = P(y, z), r = 6 * Math.sqrt(Math.abs(q)); if (r > 1) s += q > 0 ? dot(px, py, r * 0.85, "pp-a pp-full") : line(px - r, py - r, px + r, py + r, "pp-b") + line(px - r, py + r, px + r, py - r, "pp-b"); }
    const far = 92 / Math.sin(NEUTRAL), n1 = P(far * Math.sin(NEUTRAL), far * Math.cos(NEUTRAL)), n2 = P(-far * Math.sin(NEUTRAL), -far * Math.cos(NEUTRAL)), m = P(108 * Math.sin(theta), 108 * Math.cos(theta));
    return s + line(...n1, ...n2, "pp-line pp-dash") + arrow(cx, cy, ...m, "pp-c") + arc(cx, cy, 78, Math.PI - theta, Math.PI, "pp-line") + text(cx - 90, cy - 9, sym("θ")) + text(m[0] - 6, m[1] - 6, sym("M")) + text(cx - 112, cy + 5, sym("z")) + text(cx + 10, cy - 92, sym("y")) + text(n2[0] + 8, n2[1] + 2, "no stress", "start", "pp-small")
      + dot(236, 56, 5, "pp-a pp-full") + text(250, 61, "stretched", "start") + line(231, 81, 241, 91, "pp-b") + line(231, 91, 241, 81, "pp-b") + text(250, 91, "squeezed", "start");
  },
};

// ---------- bent beams ----------
export const BENDS = [{ M: 1, rho: 172 }, { M: 2, rho: 86 }];
const curved: Picture = {
  entries: ["beam-curvature"], title: "Twice the moment, half the radius", w: 360, h: 232, still: 0,
  alt: "Two equal beams bent into arcs that open upwards. The one with twice the bending moment follows a circle of half the radius. The radius is marked from the centre of the circle to the middle layer of the beam.",
  caption: "Each beam follows part of a circle, whose radius ρ is measured to the dashed middle layer that keeps its length. The two beams have the same material and cross-section. Twice the moment M gives half the radius. The bending is drawn far stronger than in most real beams.",
  draw() {
    const one = (cx: number, cy: number, rho: number, M: string, label: string): string => {
      const half = 60 / rho, at = (r: number, a: number): Pt => [cx + r * Math.sin(a), cy + r * Math.cos(a)], [x1, y1] = at(rho, -half), [x2, y2] = at(rho, half);
      return area([...range(-half, half, 40).map((a) => at(rho - 9, a)), ...range(half, -half, 40).map((a) => at(rho + 9, a))], "pp-block") + path(range(-half, half, 40).map((a) => at(rho, a)), "pp-line pp-dash") + dot(cx, cy, 3, "pp-a pp-full") + line(cx, cy, x1, y1, "pp-thin") + line(cx, cy, x2, y2, "pp-thin") + arrow(cx, cy, cx, cy + rho, "pp-a") + text(cx + 9, cy + rho * 0.55, label, "start", "pp-on")
        + swirl(x1, y1, 21, 245 * DEG - half, 115 * DEG - half, "pp-b") + swirl(x2, y2, 21, half - 65 * DEG, half + 65 * DEG, "pp-b") + text(x1 - 6, y1 + 38, M) + text(x2 + 6, y2 + 38, M);
    };
    return one(94, 14, BENDS[0].rho, sym("M"), sym("ρ")) + one(268, 60, BENDS[1].rho, `2${sym("M")}`, `½${sym("ρ")}`);
  },
};
// A beam with supports at 0 and 1 that sticks out to 1.4, with a load P at 0.5 and ½P at its free end.
export const HOG = { zero: 0.5 + (0.5 * 0.15) / 0.35, M: (x: number): number => (x <= 0.5 ? 0.3 * x : x <= 1 ? 0.15 - 0.7 * (x - 0.5) : -0.2 + 0.5 * (x - 1)) };
/** Its deflection times EI/P, from M = EI y″ integrated twice in small steps, with no deflection at the two supports. */
const HOGGED = ((k: number): number[] => {
  const raw = [0];
  for (let i = 1, slope = 0; i <= 1.4 * k; i++) { slope += HOG.M((i - 0.5) / k) / k; raw.push(raw[i - 1] + slope / k); }
  return raw.map((y, i) => y - (raw[k] * i) / k);
})(200);
const equation: Picture = {
  entries: ["beam-deflection-equation"], title: "The moment decides which way the beam curves", w: 360, h: 220, still: 0,
  alt: "A beam on two supports sticks out past the right one, with a load between the supports and one at its free end. It curves upwards on the left and downwards on the right. Below, the bending moment is positive on the left and negative on the right, and changes sign where the curve does.",
  caption: "Where the bending moment M is positive, the beam curves so that it opens upwards. Where M is negative, it opens downwards. The dot marks where M is zero and the curve changes over. The deflection is enlarged.",
  draw() {
    const x0 = 44, W = 200, X = (x: number): number => x0 + W * x, k = 1500, y0 = 62, Y = (x: number): number => y0 - k * HOGGED[Math.round(x * 200)], yM = 166, m = (x: number): number => yM - 190 * HOG.M(x), xs = range(0, 1.4, 70), z = HOG.zero;
    return line(X(0), y0, X(1.4), y0, "pp-thin pp-dash") + support(X(0), y0) + support(X(1), y0) + path(xs.map((x) => [X(x), Y(x)]), "pp-a pp-thick") + arrow(X(0.5), Y(0.5) - 44, X(0.5), Y(0.5) - 3, "pp-b") + text(X(0.5) + 10, Y(0.5) - 28, sym("P"), "start") + arrow(X(1.4), Y(1.4) - 25, X(1.4), Y(1.4) - 3, "pp-b", 7) + text(X(1.4) + 4, Y(1.4) - 30, `½${sym("P")}`)
      + line(X(z), Y(z), X(z), yM, "pp-thin pp-dash") + dot(X(z), Y(z), 4.5, "pp-c pp-full") + dot(X(z), yM, 4.5, "pp-c pp-full") + area([[X(0), yM], [X(0.5), m(0.5)], [X(z), yM]], "pp-area") + area([[X(z), yM], [X(1), m(1)], [X(1.4), yM]], "pp-area-b") + line(X(0), yM, X(1.4), yM, "pp-line") + path([[X(0), yM], [X(0.5), m(0.5)], [X(1), m(1)], [X(1.4), yM]], "pp-a") + text(X(0) - 12, yM + 5, sym("M"), "end") + text(X(0.45), yM - 6, "+") + text(X(1.05), yM + 18, "−") + text(X(0.35), yM + 22, "opens upwards", "middle", "pp-small") + text(X(1.12), yM - 9, "opens downwards", "middle", "pp-small");
  },
};
/** Shape of a beam fixed at x = 0 with a load at x = 1, as a share of the deflection of its end. */
export const fixedEnd = (x: number): number => (x * x * (3 - x)) / 2;
export const LENGTHS = [{ L: 125, y: 9 }, { L: 250, y: 72 }];
const reach: Picture = {
  entries: ["cantilever-deflection-end-load"], title: "Twice as long, eight times as far", w: 360, h: 228, still: 0,
  alt: "Two beams are fixed in a wall at the left and carry the same load at their free ends. The beam that is twice as long bends down eight times as far.",
  caption: "The two beams differ only in length and carry equal loads P. The end of the longer one moves eight times as far, because the length counts to the third power. Both start out level at the wall, where they can neither move nor turn. The deflections are enlarged by the same factor.",
  draw() {
    const one = (y0: number, { L, y }: { L: number; y: number }, len: string, sag: string): string => line(40, y0, 40 + L, y0, "pp-thin pp-dash") + path(range(0, 1, 40).map((x) => [40 + L * x, y0 + y * fixedEnd(x)]), "pp-a pp-thick") + arrow(40 + L, y0 + y - 38, 40 + L, y0 + y - 2, "pp-b") + text(40 + L - 9, y0 + y - 24, sym("P"), "end", "pp-on") + line(40 + L + 4, y0, 40 + L + 20, y0, "pp-thin") + line(40 + L + 4, y0 + y, 40 + L + 20, y0 + y, "pp-thin") + line(40 + L + 14, y0, 40 + L + 14, y0 + y, "pp-line") + text(40 + L + 24, y0 + y / 2 + 5, sag, "start") + (len === "" ? "" : span(40, y0 + (y > 20 ? 88 : 24), 40 + L, y0 + (y > 20 ? 88 : 24), len));
    return wall(40, 22, 208) + one(52, LENGTHS[0], sym("L"), sym("y", "max")) + one(112, LENGTHS[1], `2${sym("L")}`, `8${sym("y", "max")}`);
  },
};
const spread: Picture = {
  entries: ["beam-deflection-centre-load", "beam-deflection-uniform-load"], title: "One load, in the middle or spread out", w: 360, h: 242, still: 0,
  alt: "Two equal beams on two supports. One carries its load in the middle. The other carries the same total load spread evenly, and its middle moves down five eighths as far.",
  caption: "Both beams carry the same total load, so P is as large as w times L. Spread evenly, the load bends the middle only five eighths as far. The length marked beside each beam is that beam's own greatest deflection. The supports let the ends turn, so the beam slopes there. The deflections are enlarged by the same factor.",
  draw() {
    const x0 = 36, W = 260, mid = x0 + W / 2, sag = 48, one = (y0: number, f: (x: number) => number, d: number): string => line(x0, y0, x0 + W + 24, y0, "pp-thin pp-dash") + support(x0, y0) + support(x0 + W, y0) + path(range(0, 1, 60).map((x) => [x0 + W * x, y0 + d * f(x)]), "pp-a pp-thick") + line(mid, y0 + d, x0 + W + 24, y0 + d, "pp-thin") + line(x0 + W + 18, y0, x0 + W + 18, y0 + d, "pp-line") + text(x0 + W + 24, y0 + d / 2 + 6, sym("y", "max"), "start");
    let s = one(46, centreLoad, sag) + arrow(mid, 46 + sag - 56, mid, 46 + sag - 2, "pp-b") + text(mid + 11, 46, sym("P"), "start", "pp-on");
    s += one(150, evenLoad, (sag * 5) / 8) + line(x0, 122, x0 + W, 122, "pp-b") + text(x0 + W + 12, 128, sym("w"), "start");
    for (const x of range(0, 1, 10)) s += arrow(x0 + W * x, 122, x0 + W * x, 150 + ((sag * 5) / 8) * evenLoad(x) - 2, "pp-b", 7);
    return s + span(x0, 208, x0 + W, 208, sym("L"));
  },
};

// ---------- stress on turned planes ----------
export const STATE = { x: 39, y: 21, xy: 12, first: 45, second: 15, angle: Math.atan2(24, 18) / 2 };
export const onPlane = (th: number): { n: number; t: number } => ({ n: (STATE.x + STATE.y) / 2 + ((STATE.x - STATE.y) / 2) * Math.cos(2 * th) + STATE.xy * Math.sin(2 * th), t: (-(STATE.x - STATE.y) / 2) * Math.sin(2 * th) + STATE.xy * Math.cos(2 * th) });
const planes: Picture = {
  entries: ["stress-transformation-normal", "stress-transformation-shear", "principal-stresses"], title: "One point, seen on every plane", w: 360, h: 206, still: 1.35, loop: 8,
  alt: "Left: a plane through a piece of material turns. Arrows show the normal stress at right angles to it and the shear stress along it. Right: with the normal stress across and the shear stress upwards, the matching point runs round a circle.",
  caption: "The line at right angles to the plane makes the angle θ with the x-axis. As the plane turns, the two stresses change, and the point they give in the graph runs round a circle, twice for each full turn of the plane. The circle crosses the level axis at the greatest and smallest normal stress, σ₁ and σ₂. There the shear stress is zero.",
  draw(t) {
    const th = (2 * Math.PI * t) / 8, { n: sn, t: st } = onPlane(th), cx = 86, cy = 104, k = 1.35, r = 38, u: Pt = [Math.cos(th), -Math.sin(th)], v: Pt = [-Math.sin(th), -Math.cos(th)], ox = 190, q = 3.05, P = (a: number, b: number): Pt => [ox + a * q, cy - b * q];
    return area([...range(th + Math.PI / 2, th + 1.5 * Math.PI, 40).map((a): Pt => [cx + r * Math.cos(a), cy - r * Math.sin(a)])], "pp-block") + line(cx + v[0] * 50, cy + v[1] * 50, cx - v[0] * 50, cy - v[1] * 50, "pp-line") + line(cx, cy, cx + 76, cy, "pp-thin pp-dash") + text(cx + 78, cy + 19, sym("x")) + (th > 0.12 ? arc(cx, cy, 19, 0, th, "pp-line") : "")
      + vector(cx, cy, u[0] * sn * k, u[1] * sn * k, "pp-a", sym("σ", "n"), 14) + vector(cx, cy, v[0] * st * k, v[1] * st * k, "pp-c") + (Math.abs(st) > 6 ? text(cx + v[0] * (st * k + 16 * Math.sign(st)) + u[0] * 13, cy + v[1] * (st * k + 16 * Math.sign(st)) + u[1] * 13 + 5, sym("τ", "nt"), "middle", "pp-on") : "") + dot(cx, cy, 3, "pp-line pp-full") + text(cx, 200, `${sym("θ")} = ${Math.round(th / DEG)}°`)
      + arrow(ox, cy, 354, cy, "pp-thin", 7) + arrow(ox, 176, ox, 22, "pp-thin", 7) + text(342, cy + 21, sym("σ", "n")) + text(ox + 9, 28, sym("τ", "nt"), "start") + dot(...P(30, 0), 15 * q, "pp-line") + path([[P(sn, 0)[0], cy], P(sn, st)], "pp-c") + path([[ox, cy], [P(sn, 0)[0], cy]], "pp-a") + dot(...P(sn, st), 5.5, "pp-b pp-full")
      + text(P(45, 0)[0] + 13, cy - 8, sym("σ", "1"), "middle", "pp-on") + text(P(15, 0)[0] - 12, cy - 8, sym("σ", "2"), "middle", "pp-on") + dot(...P(45, 0), 3, "pp-line pp-full") + dot(...P(15, 0), 3, "pp-line pp-full");
  },
};
const principal: Picture = {
  entries: ["principal-angle", "principal-stresses", "stress-sum-invariant"], title: "Turned until the shear is gone", w: 360, h: 246, still: 0,
  alt: "Left: a small square with pulls along x and y and shear arrows along its sides. Right: the same point with the square turned by the angle theta p. Only a large and a small pull are left, and no shear. Two bars below show that the two pulls add up to the same total.",
  caption: "Both squares show the stresses at the same point. Turned by the angle θₚ, the square has no shear stress on its sides. One pull, σ₁, is then the greatest of all directions in the plane, and the other, σ₂, the smallest. The bars show that the two pulls add up to the same total before and after. The total is the same for every other turn as well.",
  draw() {
    const a = 24, k = 1.15, one = (cx: number, cy: number, th: number, s1: number, s2: number, sh: number, l1: string, l2: string): string => {
      const u: Pt = [Math.cos(th), -Math.sin(th)], v: Pt = [-Math.sin(th), -Math.cos(th)], at = (p: number, q: number): Pt => [cx + u[0] * p + v[0] * q, cy + u[1] * p + v[1] * q];
      let s = area([at(-a, -a), at(a, -a), at(a, a), at(-a, a)], "pp-block") + arrow(...at(a, 0), ...at(a + k * s1, 0), "pp-a") + arrow(...at(-a, 0), ...at(-a - k * s1, 0), "pp-a") + arrow(...at(0, a), ...at(0, a + k * s2), "pp-b", 8) + arrow(...at(0, -a), ...at(0, -a - k * s2), "pp-b", 8);
      const b = a - 6, q = (k * sh) / 2;
      if (sh) s += arrow(...at(b, -q), ...at(b, q), "pp-c", 7) + arrow(...at(-b, q), ...at(-b, -q), "pp-c", 7) + arrow(...at(-q, b), ...at(q, b), "pp-c", 7) + arrow(...at(q, -b), ...at(-q, -b), "pp-c", 7);
      const [x1, y1] = at(a + k * s1 + 12, 0), [x2, y2] = at(0, a + k * s2 + 13);
      return s + text(x1, y1 + 5, l1) + text(x2, y2 + 5, l2);
    }, th = STATE.angle, bar = (x: number, p: number, q: number, l1: string, l2: string): string => rect(x, 196, p * 2.3, 14, "pp-area") + rect(x, 196, p * 2.3, 14, "pp-frame") + rect(x + p * 2.3, 196, q * 2.3, 14, "pp-area-b") + rect(x + p * 2.3, 196, q * 2.3, 14, "pp-frame") + text(x + p * 1.15, 230, l1) + text(x + (p + q / 2) * 2.3, 230, l2);
    return one(88, 92, 0, STATE.x, STATE.y, STATE.xy, sym("σ", "x"), sym("σ", "y")) + text(88 + 30, 92 - 32, sym("τ", "xy"), "start") + one(262, 92, th, STATE.first, STATE.second, 0, sym("σ", "1"), sym("σ", "2")) + line(262, 92, 342, 92, "pp-thin pp-dash") + arc(262, 92, 56, 0, th, "pp-line") + text(262 + 70, 92 - 9, sym("θ", "p"), "middle", "pp-on") + text(351, 97, sym("x"))
      + bar(19, STATE.x, STATE.y, sym("σ", "x"), sym("σ", "y")) + bar(193, STATE.first, STATE.second, sym("σ", "1"), sym("σ", "2")) + text(172, 208, "=");
  },
};

// ---------- posts and columns ----------
export const OFF = { width: 72, press: 24, edge: (e: number): number => (6 * e) / OFF.width }; // rectangular post: bending stress at its edge, as a share of F/A
const offCentre: Picture = {
  entries: ["eccentric-load-stress"], title: "A load that moves off the centre", w: 360, h: 226, still: 2.5, loop: 5,
  alt: "A load presses on a short post and moves from the centre towards the right edge and back. Three graphs show the stress across the post: an even part, a part from bending, and their sum. When the load is far from the centre, the left edge of the post is stretched.",
  caption: "The graphs show the stress across a short rectangular post, stretched above the line and squeezed below it. The force gives the even part and bending the slanted part. When the load is a third of the width away from the centre, as far as it goes here, the left edge is stretched although the load only pushes. The load moves in one direction only, so there is one bending term.",
  draw(t) {
    const e = (OFF.width / 3) * sway(t, 5), { width: w, press: p } = OFF, b = p * OFF.edge(e), x = 24, y0 = 84, W = 56;
    const graph = (gx: number, l: number, r: number): string => { // the stress runs from l at the left edge to r at the right one
      const z = l > 0 && r < 0 ? l / (l - r) : 0;
      return area([[gx, y0], [gx, y0 - l], [gx + z * W, y0]], "pp-area-b") + area([[gx + z * W, y0], ...(z ? [] : [[gx, y0 - l] as Pt]), [gx + W, y0 - r], [gx + W, y0]], "pp-area") + line(gx - 4, y0, gx + W + 4, y0, "pp-line") + path([[gx, y0], [gx, y0 - l], [gx + W, y0 - r], [gx + W, y0]], "pp-a");
    };
    return rect(x, 62, w, 134, "pp-block") + line(6, 196, 118, 196, "pp-ground") + line(x + w / 2, 20, x + w / 2, 196, "pp-thin pp-dash") + arrow(x + w / 2 + e, 22, x + w / 2 + e, 61, "pp-b") + text(x + w / 2 + e + 8, 34, "load", "start", "pp-small") + text(x + w / 2, 216, "side view", "middle", "pp-small")
      + graph(132, -p, -p) + graph(212, b, -b) + graph(292, b - p, -b - p) + text(200, y0 + 5, "+") + text(280, y0 + 5, "=") + text(160, 184, `${sym("F", "L")}/${sym("A")}`) + text(240, 184, `${sym("M", "V")}${sym("d", "H")}/${sym("I", "V")}`) + text(320, 184, sym("σ", "L")) + text(160, 210, "force", "middle", "pp-small") + text(240, 210, "bending", "middle", "pp-small") + text(320, 210, "total", "middle", "pp-small");
  },
};
export const GYRATION = { b: 84, h: 156, r: 156 / Math.sqrt(12) };
const gyration: Picture = {
  entries: ["radius-of-gyration-area"], title: "The whole area at one distance", w: 360, h: 196, still: 0,
  alt: "Left: a rectangle with a level axis through its middle. Right: two level lines, each holding half of the area, one above and one below the same axis, both a distance r from it.",
  caption: "Imagine the whole area of the rectangle pressed into two thin lines, half of it in each, at the distance r from the axis. If r is the radius of gyration, the second moment of area about this axis stays the same. For this rectangle, r is about 0.29 times the height.",
  draw() {
    const cy = 98, { b, h, r } = GYRATION;
    return rect(40, cy - h / 2, b, h, "pp-block") + [1, -1].map((s) => rect(204, cy + s * r - 3, b, 6, "pp-a pp-full")).join("") + line(14, cy, 346, cy, "pp-b pp-dash") + span(312, cy, 312, cy - r, sym("r"), -1) + span(312, cy, 312, cy + r, sym("r"), 1) + arrow(146, cy - 30, 184, cy - 30, "pp-thin") + text(164, cy - 40, `same ${sym("A")}`, "middle", "pp-small") + text(164, cy + 22, `same ${sym("I")}`, "middle", "pp-small") + text(204 + b / 2, cy - r - 10, `½${sym("A")}`) + text(204 + b / 2, cy + r + 21, `½${sym("A")}`) + text(80, cy - 30, sym("A"));
  },
};
export const COLUMNS = [{ L: 84, P: 64 }, { L: 168, P: 16 }];
const buckling: Picture = {
  entries: ["euler-buckling-load", "euler-buckling-stress"], title: "Twice as long, a quarter of the load", w: 360, h: 244, still: 0,
  alt: "Two columns held by pins at both ends have bowed sideways in a single smooth curve. The longer one is twice as long and has buckled under a quarter of the load.",
  caption: "Both columns have the same material and cross-section, and pins that let their ends turn but not move sideways. Both are slender enough to buckle before the material yields. The one twice as long buckles at a quarter of the load that buckles the shorter one, so at a quarter of the stress too. Each bows in half a sine wave. The bow is enlarged.",
  draw() {
    const y0 = 226, one = (x: number, { L, P }: { L: number; P: number }, load: string, len: string): string => line(x, y0 - L, x, y0, "pp-thin pp-dash") + path(range(0, 1, 40).map((u) => [x + 0.13 * L * Math.sin(Math.PI * u), y0 - L * u]), "pp-a pp-thick") + dot(x, y0, 4, "pp-wheel") + dot(x, y0 - L, 4, "pp-wheel") + arrow(x, y0 - L - 6 - P, x, y0 - L - 6, "pp-b", Math.min(9, P * 0.6)) + text(x + 11, y0 - L - 4 - P / 2, load, "start") + line(x - 30, y0 - L, x - 6, y0 - L, "pp-thin") + span(x - 24, y0, x - 24, y0 - L, len, -1);
    return line(20, 231, 340, 231, "pp-ground") + one(104, COLUMNS[0], sym("P", "cr"), sym("L")) + one(248, COLUMNS[1], `¼${sym("P", "cr")}`, `2${sym("L")}`);
  },
};

// Added 26 December 2026.
export const LEANT = { gamma: 0.28, stretch: 0.14 }; // the angle of the lean is twice the stretch of the diagonal
const sameShear: Picture = {
  entries: ["shear-modulus-from-youngs-modulus"], title: "Shearing is a pull and a push", w: 360, h: 222, still: 0,
  alt: "Left: a square leans under shear stresses along its sides, by an angle gamma. One diagonal has grown and the other has shrunk. Right: the same square on its corner, pulled along the long diagonal and pushed along the short one with the same stress.",
  caption: "Shearing a square with the stress τ is the same as pulling it along one diagonal and pushing it equally hard along the other, shown on the right with the square turned by 45°. The pull stretches the long diagonal by the share τ/E, and the push across it adds ν times as much. The angle γ of the lean is twice that stretch, so G = τ/γ comes out as E/(2(1 + ν)). This is for a material that is the same in all directions, in its linear elastic region, and the lean is drawn far too large.",
  draw() {
    const L = 92, x = 34, y = 156, d = LEANT.gamma * L, cx = 270, cy = 108, r = 50, a = r * (1 + LEANT.stretch), b = r * (1 - LEANT.stretch), rim = (p: number, q: number): Pt[] => [[cx - p, cy], [cx, cy - q], [cx + p, cy], [cx, cy + q]], e = d / L;
    let s = area([[x, y], [x + L, y], [x + L + d, y - L], [x + d, y - L]], "pp-block") + rect(x, y - L, L, L, "pp-dashed") + line(x, y, x + L + d, y - L, "pp-b") + line(x + L, y, x + d, y - L, "pp-a pp-dash");
    s += arrow(x + d + 16, y - L - 10, x + d + 76, y - L - 10, "pp-c") + arrow(x + 76, y + 10, x + 16, y + 10, "pp-c") + arrow(x + L + 11 + 18 * e, y - 18, x + L + 11 + 76 * e, y - 76, "pp-c") + arrow(x - 30 + 76 * e, y - 76, x - 30 + 18 * e, y - 18, "pp-c") + text(x + d + 46, y - L - 18, sym("τ")) + arc(x, y, 62, Math.PI / 2 - Math.atan(e), Math.PI / 2, "pp-line") + text(x + 10, y - 72, sym("γ"), "middle", "pp-on");
    s += area(rim(a, b), "pp-block") + area(rim(r, r), "pp-dashed") + line(cx - a, cy, cx + a, cy, "pp-b") + line(cx, cy - b, cx, cy + b, "pp-a pp-dash") + arrow(cx + a + 3, cy, cx + a + 29, cy, "pp-c") + arrow(cx - a - 3, cy, cx - a - 29, cy, "pp-c") + arrow(cx, cy - r - 28, cx, cy - r - 2, "pp-c") + arrow(cx, cy + r + 28, cx, cy + r + 2, "pp-c");
    return s + text(cx + a + 17, cy - 10, sym("τ")) + text(cx - a - 17, cy - 10, sym("τ")) + text(cx + 12, cy - r - 14, sym("τ")) + text(cx + 12, cy + r + 24, sym("τ")) + text(180, 212, `long diagonal: stretched by (1 + ${sym("ν")})${sym("τ")}/${sym("E")}`);
  },
};
export const STEPPED = [{ A: 2, L: 110 }, { A: 1, L: 110 }].map((p) => ({ ...p, d: (12 * 2) / p.A })); // equal pull, equal material; d: the stretch as drawn
const stepped: Picture = {
  entries: ["axial-deformation-bars-in-series"], title: "Two parts, two stretches, one sum", w: 360, h: 226, still: 0,
  alt: "A bar fixed at the left has a thick part and a thin part of equal length. Under a pull F the thick part stretches by one unit and the thin part by two, so the free end moves by three units, marked delta L.",
  caption: "Each part stretches by its own FL/(AE), shaded here, and moves everything to its right, so the end moves by the sum ΔL. Both parts are of the same material and equally long, but part 2 has half the cross-section (half as high, just as deep) and stretches twice as much. The forces F₁ and F₂ inside the parts, at the dashed cuts, are both F here, because nothing pulls at the joint. A pull counts as positive, the material stays in its linear elastic region, and the stretches are drawn far too large.",
  draw() {
    const x0 = 26, p = STEPPED[0]!, q = STEPPED[1]!, bar = (y: number, k: number): string => { const a = x0 + p.L + k * p.d, b = a + q.L + k * q.d; return rect(x0, y - 18, a - x0, 36, "pp-block") + rect(a, y - 9, b - a, 18, "pp-block") + (k ? rect(a - p.d, y - 18, p.d, 36, "pp-area-b") + rect(b - q.d, y - 9, q.d, 18, "pp-area-b") : ""); }, end = x0 + p.L + q.L, y1 = 40, y2 = 146;
    let s = wall(x0, 10, 86) + wall(x0, 116, 178) + bar(y1, 0) + bar(y2, 1) + text(x0 + 55, y1 + 6, sym("A", "1")) + text(x0 + 165, y1 + 3, sym("A", "2")) + span(x0, y1 + 28, x0 + p.L, y1 + 28, sym("L", "1")) + span(x0 + p.L, y1 + 28, end, y1 + 28, sym("L", "2"));
    s += line(end, y1 + 34, end, y2 + 34, "pp-thin pp-dash") + arrow(end + p.d + q.d, y2, 330, y2, "pp-b") + text(312, y2 - 11, sym("F")) + span(end, y2 + 26, end + p.d + q.d, y2 + 26, "") + text(end + 18, y2 + 47, `${D}${sym("L")}`);
    for (const [x, h] of [[x0 + 50, 24], [x0 + 172, 15]] as const) s += line(x, y2 - h, x, y2 + h, "pp-a pp-dash");
    return s + text(270, y1 + 6, "no load", "start") + text(x0 + 50, y2 + 42, `${sym("F", "1")} = ${sym("F")}`) + text(x0 + 172, y2 + 42, `${sym("F", "2")} = ${sym("F")}`) + text(x0 + 82, y2 + 68, "shaded: the stretch of each part");
  },
};
export const THREE = [[100, 40, 0], [60, 0, -40]].map((s) => ({ s, tau: Math.abs((Math.max(...s) - Math.min(...s)) / 2) }));
const threeCircles: Picture = {
  entries: ["absolute-maximum-shear-stress"], title: "The largest of three circles", w: 360, h: 240, still: 0,
  alt: "Two graphs, each with three circles standing on an axis of normal stress. With pulls of 100 and 40, the largest circle runs from 0 to 100. With 60 and minus 40, it runs from minus 40 to 60. Its radius is 50 in both.",
  caption: "Stresses that act in one plane still leave three principal stresses: two in the plane and a zero at right angles to it. Each pair gives a circle, and τ_abs is the radius of the largest one (thick). With two pulls (left, in MPa, pulls positive) the smallest of the three is the zero, so τ_abs is 50, more than the 30 found within the plane (dashed). With a pull and a push (right) the zero lies in between, and the largest circle is the one of the plane itself.",
  draw() {
    const cy = 112, k = 1.2;
    return THREE.map(({ s: [a, b, c], tau }, i) => {
      const x0 = [32, 250][i]!, X = (v: number): number => x0 + k * v, hoop = (p: number, q: number, cls: string): string => dot(X((p + q) / 2), cy, (k * Math.abs(p - q)) / 2, cls), mid = (a! + c!) / 2, low = cy + 82;
      return arrow(X(c!) - 16, cy, X(a!) + 24, cy, "pp-thin", 7) + text(X(a!) + 18, cy - 9, sym("σ")) + (i ? hoop(a!, b!, "pp-line") + hoop(b!, c!, "pp-line") : hoop(a!, b!, "pp-b pp-dash") + hoop(b!, c!, "pp-line")) + hoop(a!, c!, "pp-a pp-thick") + line(X(mid), cy, X(mid), cy - k * tau, "pp-c") + dot(X(mid), cy, 3, "pp-c pp-full") + text(X(mid), 38, `${sym("τ", "abs")} = ${tau}`)
        + [a!, c!].map((v) => line(X(v), cy + 3, X(v), low - 16, "pp-thin pp-dash")).join("") + text(X(c!) - 4, low, sym("σ", "min")) + text(X(a!) + 2, low, sym("σ", "max")) + text(X(c!), low + 19, c ? "−40" : "0") + text(X(a!), low + 19, String(a)) + line(X(b!), cy, X(b!) - 5, cy + 30, "pp-thin") + text(X(b!) - 5, cy + 43, String(b)) + text(X(mid), 16, i ? "a pull and a push" : "two pulls") + text(X(mid), low + 40, i ? "in the plane: 50" : "in the plane: only 30");
    }).join("");
  },
};

export const STRUCTURES: Picture[] = [
  bolt, inclined, leaning, bars, thinner, twoPulls, warmed, twist, slices, torsion, rings, diagrams, centroid, strips, shifted, bending, shapes, sliding, boards, skewed, curved, equation, reach, spread, planes, principal, offCentre, gyration, buckling,
  sameShear, stepped, threeCircles,
];
