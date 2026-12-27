// Electric fields, potential, capacitors and circuits.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
/** A charge: beige with a plus, or white with a minus. */
const charge = (x: number, y: number, sign: number, r = 12): string => dot(x, y, r, sign > 0 ? "pp-block" : "pp-wheel") + mark(x, y, sign, r * 0.5);
const mark = (x: number, y: number, sign: number, r = 4): string => line(x - r, y, x + r, y, "pp-line") + (sign > 0 ? line(x, y - r, x, y + r, "pp-line") : "");
const clip = (id: string, x: number, y: number, w: number, h: number, s: string): string => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
/** Only the head of an arrow, with its tip at (x, y). */
const head = (x: number, y: number, dx: number, dy: number, cls: string, size = 9): string => { const L = Math.hypot(dx, dy); return arrow(x - (dx / L) * size, y - (dy / L) * size, x, y, cls, size); };
/** Dots every `gap` along a line, moved on by `s`, except inside the stretches in `hide`. */
function flow(pts: Pt[], s: number, gap: number, cls: string, hide: Pt[] = []): string {
  let out = "", from = 0;
  const first = ((s % gap) + gap) % gap;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [p, q] = pts[i], L = Math.hypot(p - x, q - y);
    for (let u = first + Math.ceil((from - first) / gap) * gap; u < from + L; u += gap) if (!hide.some(([a, b]) => u > a && u < b)) out += dot(x + ((p - x) * (u - from)) / L, y + ((q - y) * (u - from)) / L, 3.4, `${cls} pp-full`);
    from += L;
  }
  return out;
}
/** A battery on an upright wire, plus side up: the long plate is the plus. */
const cell = (x: number, y: number): string => line(x - 13, y - 4, x + 13, y - 4, "pp-line") + line(x - 7, y + 4, x + 7, y + 4, "pp-ground");
const EMF = "ℰ", italic2 = (a: string, b: string): string => sym(a) + sym(b);

// ---------- forces between charges ----------
export const COULOMB = { F: 48, r: 130 };
const coulomb: Picture = {
  entries: ["coulombs-law"], title: "Like charges push, unlike charges pull", w: 360, h: 226, still: 0,
  alt: "Three pairs of charges. Two plus charges push each other apart. A plus and a minus pull each other together with forces of the same size. Two plus charges twice as far apart push with arrows a quarter as long.",
  caption: "The arrows are forces. The two forces of a pair are always equal and opposite. All the charges here have the same size. At twice the distance the force is a quarter as strong.",
  draw() {
    const { F, r } = COULOMB, R = 12;
    const row = (y: number, d: number, f: number, sign: number, label: string): string => {
      const a = 180 - d / 2, b = 180 + d / 2, k = sign > 0 ? 1 : -1; // k = 1: apart
      return charge(a, y, 1, R) + charge(b, y, sign, R) + arrow(a - k * R, y, a - k * (R + f), y, "pp-b", Math.min(9, f * 0.6)) + arrow(b + k * R, y, b + k * (R + f), y, "pp-b", Math.min(9, f * 0.6)) + text(a - k * (R + f / 2) - (d > r ? 4 : 0), y - (d > r ? 18 : 9), label) + text(b + k * (R + f / 2) + (d > r ? 4 : 0), y - (d > r ? 18 : 9), label);
    };
    return row(34, r, F, 1, sym("F")) + span(180 - r / 2, 66, 180 + r / 2, 66, "") + text(180, 58, sym("r"), "middle", "pp-on") + row(104, r, F, -1, sym("F")) + row(170, 2 * r, F / 4, 1, `${sym("F")}/4`) + span(180 - r, 202, 180 + r, 202, `2${sym("r")}`);
  },
};
export const SUM = { P: [146, 92] as Pt, q1: [58, 192] as Pt, q2: [300, 164] as Pt, k: 1.15e6 };
/** The fields at P of a charge +1 at q1 and a charge −2 at q2. */
export function fields(): [Pt, Pt] {
  const one = ([x, y]: Pt, q: number): Pt => { const dx = SUM.P[0] - x, dy = SUM.P[1] - y, r = Math.hypot(dx, dy); return [(SUM.k * q * dx) / r ** 3, (SUM.k * q * dy) / r ** 3]; };
  return [one(SUM.q1, 1), one(SUM.q2, -2)];
}
const superposition: Picture = {
  entries: ["electric-field-superposition", "electric-force-superposition"], title: "Two fields added at one point", w: 360, h: 222, still: 0,
  alt: "A positive charge and a negative charge below a point P. At P one arrow points away from the positive charge and one points towards the negative charge. The diagonal of the parallelogram they form is the total field.",
  caption: "Each charge makes its own field at P: away from the plus, towards the minus. The total field E is the two added as arrows. The negative charge here is twice as large as the positive one. A positive charge placed at P would feel a force along E, added up in the same way.",
  draw() {
    const [x, y] = SUM.P, [a, b] = fields(), mid = ([p, q]: Pt, dx: number, dy: number, s: string): string => text((p + x) / 2 + dx, (q + y) / 2 + dy, s, "middle", "pp-on");
    return line(...SUM.q1, x, y, "pp-thin pp-dash") + line(...SUM.q2, x, y, "pp-thin pp-dash") + charge(...SUM.q1, 1) + charge(...SUM.q2, -1, 16) + text(SUM.q1[0] + 26, SUM.q1[1] + 8, sym("q", "1")) + text(SUM.q2[0] + 28, SUM.q2[1] + 8, sym("q", "2")) + mid(SUM.q1, -12, 0, sym("r", "1")) + mid(SUM.q2, 14, 22, sym("r", "2"))
      + line(x + a[0], y + a[1], x + a[0] + b[0], y + a[1] + b[1], "pp-thin pp-dash") + line(x + b[0], y + b[1], x + a[0] + b[0], y + a[1] + b[1], "pp-thin pp-dash") + vector(x, y, ...a, "pp-b", sym("E", "1"), 13) + vector(x, y, ...b, "pp-c", "") + text(x + b[0] * 0.55 - 12, y + b[1] * 0.55 + 20, sym("E", "2"), "middle", "pp-on") + vector(x, y, a[0] + b[0], a[1] + b[1], "pp-a", sym("E"), 13) + dot(x, y, 4, "pp-line pp-full") + text(x - 14, y, "P");
  },
};
const inField: Picture = {
  entries: ["electric-field"], title: "Three charges in the same field", w: 360, h: 200, still: 0,
  alt: "Thin arrows show a field that points to the right. A charge plus Q is pushed to the right, a charge minus Q equally hard to the left, and a charge plus 2Q twice as hard to the right.",
  caption: "The thin arrows show a field E, the same everywhere here. It pushes a positive charge along the arrows and a negative one against them. Twice the charge feels twice the force. The pushes of the three charges on each other are left out.",
  draw() {
    let s = "";
    for (const y of [16, 72, 128, 184]) s += arrow(12, y, 322, y, "pp-thin", 8);
    s += text(338, 21, sym("E"));
    for (const [x, y, Q, label] of [[118, 44, 1, `+${sym("Q")}`], [230, 100, -1, `−${sym("Q")}`], [118, 156, 2, `+2${sym("Q")}`]] as const) s += vector(x + Math.sign(Q) * 19, y, 52 * Q, 0, "pp-b", Math.abs(Q) > 1 ? `2${sym("F")}` : sym("F"), 13) + dot(x, y, 19, Q > 0 ? "pp-block" : "pp-wheel") + text(x, y + 5, label);
    return s;
  },
};

// ---------- fields of charged shapes ----------
/** How the field falls with distance: the power of 1/distance for each shape. */
export const FALLS = { dipole: 3, point: 2, wire: 1, sheet: 0 };
const shapes: Picture = {
  entries: ["electric-field-point-charge", "electric-field-line-charge", "electric-field-plane", "electric-field-dipole-far"], title: "How fast a field fades depends on the shape", w: 360, h: 240, still: 0,
  alt: "Four rows: a dipole, a point charge, a long wire and a large sheet. Arrows show the field at one, two and three times the distance. They shrink to an eighth, a quarter and a half at twice the distance, and for the sheet they do not shrink.",
  caption: "Each row starts with an arrow of the same length, to compare how the field falls with distance. A wire falls more slowly than a point, and a sheet hardly at all. The wire and the sheet must be much larger than the distance; only a short piece of each is drawn. The dipole is a plus and a minus close together, and the points are far away from it, out to its side. Its arrow at distance 3 is too short to draw.",
  draw() {
    const x0 = 72, u = 78, L = 40, frac = ["", "1/2", "1/3"];
    let s = text(8, 18, "distance", "start", "pp-small");
    for (const k of [1, 2, 3]) s += text(x0 + k * u, 18, String(k), "middle", "pp-small") + line(x0 + k * u, 24, x0 + k * u, 234, "pp-thin pp-dots");
    for (const [i, [name, power]] of Object.entries(FALLS).entries()) {
      const y = [44, 122, 168, 214][i];
      s += text(8, y + 5, name, "start", "pp-small");
      if (name === "dipole") s += charge(x0, y - 6, 1, 6) + charge(x0, y + 6, -1, 6);
      if (name === "point") s += charge(x0, y, 1, 9);
      if (name === "wire") s += line(x0, y - 21, x0, y + 21, "pp-ground") + [-14, 0, 14].map((d) => mark(x0 + 8, y + d, 1, 3)).join("");
      if (name === "sheet") s += box(x0 - 4, y - 21, 8, 42) + [-14, 0, 14].map((d) => mark(x0 + 10, y + d, 1, 3)).join("");
      for (const k of [1, 2, 3]) {
        const x = x0 + k * u, E = L / k ** power, label = k === 1 || !power ? "" : power === 1 ? frac[k - 1] : `1/${k ** power}`;
        s += dot(x, y, 2.6, "pp-line pp-full") + (name === "dipole" ? vector(x, y, 0, E, "pp-a") + (label ? text(x + 8, y + 4, label, "start", "pp-on pp-small") : "") : vector(x, y, E, 0, "pp-a") + (label ? text(x + 6, y - 8, label, "start", "pp-on pp-small") : ""));
      }
    }
    return s;
  },
};
const HALF = 75; // half the distance between the charges
/** A field line of +1 at (HALF, 0) and −1 at (−HALF, 0), from the plus side to the plane halfway or out of the frame. */
export function fieldLine(from: number): Pt[] {
  let x = HALF + 6 * Math.cos(from), y = 6 * Math.sin(from);
  const E = (a: number, b: number): Pt => { const r = Math.hypot(a - HALF, b) ** 3, s = Math.hypot(a + HALF, b) ** 3, u = (a - HALF) / r - (a + HALF) / s, v = b / r - b / s, L = Math.hypot(u, v); return [u / L, v / L]; }, pts: Pt[] = [[x, y]];
  while (x > 0 && Math.abs(x) < 220 && Math.abs(y) < 170) { const [a, b] = E(x, y), [c, d] = E(x + a, y + b); x += c * 2; y += d * 2; pts.push([x, y]); }
  return pts;
}
const dipoleLines: Picture = {
  entries: ["electric-dipole-moment"], title: "The field lines of a dipole", w: 360, h: 236, still: 0,
  alt: "A negative charge on the left and an equal positive charge on the right. Curved lines leave the positive charge and end on the negative one. A thick arrow p points from the negative to the positive charge.",
  caption: "Each line follows the direction of the field, out of the positive charge and into the negative one. Most of the lines that run off the edge curve round and come back. The dipole moment p points the other way, from minus to plus. Its size is one charge q times the distance d.",
  draw() {
    const cx = 180, cy = 104;
    let s = "";
    for (const deg of [180 - 20, 180 - 60, 180 - 100, 180 - 140, 0]) for (const side of deg ? [1, -1] : [1]) {
      const pts = fieldLine(deg * DEG).map(([x, y]): Pt => [x, y * side]), closed = pts[pts.length - 1][0] <= 0 && Math.abs(pts[pts.length - 1][1]) < 100, i = Math.min(pts.length - 2, closed ? pts.length - 2 : 24), [x, y] = pts[i], [p, q] = pts[i + 1];
      s += path(pts.map(([a, b]) => [cx + a, cy - b]), "pp-b") + path(pts.map(([a, b]) => [cx - a, cy - b]), "pp-b") + (closed ? head(cx - 5, cy - q, -1, 0, "pp-b") : head(cx + p, cy - q, p - x, y - q, "pp-b") + head(cx - x, cy - y, p - x, q - y, "pp-b"));
    }
    s = clip("pp-dip", 1, 1, 358, 206, s);
    return s + arrow(cx - HALF + 13, cy, cx + HALF - 13, cy, "pp-a pp-thick", 11) + text(cx + 6, cy - 4, sym("p"), "middle", "pp-on") + charge(cx - HALF, cy, -1) + charge(cx + HALF, cy, 1) + span(cx - HALF, 221, cx + HALF, 221, "") + text(cx, 226, sym("d"), "middle", "pp-on") + text(cx - HALF - 12, 226, `−${sym("q")}`, "end") + text(cx + HALF + 12, 226, `+${sym("q")}`, "start");
  },
};
export const SWING = 75 * DEG;
/** The angle of a dipole let go at SWING in a uniform field, after a share f of one full swing: θ″ ∝ −sin θ. */
const swung = ((): number[] => {
  let a = 1, b = Math.cos(SWING / 2), th = SWING, v = 0;
  for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  const h = (2 * Math.PI) / a / 4000, out = [th];
  for (let i = 1; i <= 4000; i++) { v -= (h / 2) * Math.sin(th); th += h * v; v -= (h / 2) * Math.sin(th); if (i % 10 === 0) out.push(th); }
  return out;
})();
export const swingAngle = (f: number): number => swung[Math.round((((f % 1) + 1) % 1) * 400)];
const dipoleTurn: Picture = {
  entries: ["dipole-torque-electric"], title: "A field turns a dipole", w: 360, h: 214, still: 0, loop: 4,
  alt: "A plus and a minus charge joined by a rod, in a field that points to the right. The field pulls the plus to the right and the minus to the left with equal forces, so the rod turns towards the field, swings past it and comes back.",
  caption: "The field E is the same everywhere here, so it pulls the two charges in opposite directions with equal forces, qE. That makes no net force, but it turns the dipole towards the field. The torque is largest when p is at right angles to E and nothing when they line up. Here the dipole is let go from rest without friction, so it swings to and fro.",
  draw(t) {
    const cx = 180, cy = 107, th = swingAngle(t / 4), R = 62, F = 60, x = R * Math.cos(th), y = -R * Math.sin(th);
    let s = "";
    for (const v of [16, 200]) s += arrow(12, v, 326, v, "pp-thin", 8);
    s += text(341, 21, sym("E")) + line(cx, cy, cx + 58, cy, "pp-thin pp-dash") + arrow(cx - x, cy - y, cx + x * 0.8, cy + y * 0.8, "pp-a pp-thick", 11);
    if (Math.abs(th) > 0.02) s += arc(cx, cy, 30, Math.min(0, th), Math.max(0, th), "pp-line");
    if (Math.abs(th) > 28 * DEG) s += text(cx + 44 * Math.cos(th / 2), cy - 44 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on");
    s += text(cx - 24 * Math.cos(th) - 15 * Math.sin(th), cy + 24 * Math.sin(th) - 15 * Math.cos(th) + 5, sym("p"), "middle", "pp-on");
    return s + vector(cx + x + 12, cy + y, F, 0, "pp-b", italic2("q", "E"), 15) + vector(cx - x - 12, cy - y, -F, 0, "pp-b", italic2("q", "E"), 15) + charge(cx + x, cy + y, 1) + charge(cx - x, cy - y, -1);
  },
};

// ---------- flux ----------
export const TILT = (t: number): number => 45 * DEG * (1 - Math.cos((2 * Math.PI * t) / 6));
const flux: Picture = {
  entries: ["electric-flux"], title: "A flat surface turning in a field", w: 360, h: 220, still: 1.65, loop: 6,
  alt: "Horizontal field lines meet a flat surface seen edge-on. As the surface tilts, fewer lines pass through it. When it lies along the lines, none do. An arrow A at right angles to the surface makes an angle theta with the field.",
  caption: "The surface is seen edge-on, and the arrow A stands at right angles to it. The shaded band is the part of the field that passes through the surface, and its height shrinks as cos θ, where θ is the angle between A and the field. Face on, the surface catches the most. Lying along the field, it catches nothing.",
  draw(t) {
    const cx = 150, cy = 110, half = 72, th = TILT(t), hy = half * Math.cos(th), hx = half * Math.sin(th);
    let s = hy > 0.5 ? area([[cx - hx, cy - hy], [cx + hx, cy + hy], [348, cy + hy], [348, cy - hy]]) : "";
    for (let i = -6; i <= 6; i++) { const y = cy + 15 * i; s += arrow(8, y, 330, y, hy > 0.5 && Math.abs(15 * i) < hy ? "pp-b" : "pp-thin", 7); }
    s += line(cx - hx, cy - hy, cx + hx, cy + hy, "pp-ground") + arrow(cx, cy, cx + 78 * Math.cos(th), cy - 78 * Math.sin(th), "pp-a pp-thick", 11) + (th > 0.02 ? arc(cx, cy, 40, 0, th, "pp-line") : "");
    if (th > 24 * DEG) s += text(cx + 54 * Math.cos(th / 2), cy - 54 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on");
    return s + text(cx + 92 * Math.cos(th), cy - 92 * Math.sin(th) + 5, sym("A"), "middle", "pp-on") + text(343, cy + 5, sym("E"), "middle", "pp-on");
  },
};
export const RAYS = 16;
const blob = (cx: number, cy: number, r: number, k: number): Pt[] => range(0, 2 * Math.PI, 90).map((u) => { const q = r * (1 + k * Math.cos(2 * u + 0.6) + 0.7 * k * Math.sin(3 * u)); return [cx + q * Math.cos(u), cy - q * Math.sin(u)]; });
/** Where a ray from (x, y) crosses a closed outline, as distances from its start. */
export function crossings(x: number, y: number, a: number, shape: Pt[]): number[] {
  const u = Math.cos(a), v = -Math.sin(a), side = ([p, q]: Pt): number => (p - x) * v - (q - y) * u, far = ([p, q]: Pt): number => (p - x) * u + (q - y) * v, out: number[] = [];
  for (let i = 1; i < shape.length; i++) { const s = side(shape[i - 1]), e = side(shape[i]); if (s < 0 !== e < 0) { const f = far(shape[i - 1]) + ((far(shape[i]) - far(shape[i - 1])) * s) / (s - e); if (f > 0) out.push(f); } }
  return out.sort((p, q) => p - q);
}
export const INSIDE = { q: [90, 100] as Pt, shape: blob(92, 98, 58, 0.13) }, OUTSIDE = { q: [206, 100] as Pt, shape: blob(286, 102, 46, 0.09) };
const gauss: Picture = {
  entries: ["gauss-law", "electric-flux-enclosed-charge", "maxwell-gauss-electric"], title: "A charge inside a closed surface, and one outside", w: 360, h: 224, still: 0,
  alt: "Two closed outlines. On the left a charge is inside, and each of its 16 field lines crosses the outline once, going out. On the right the charge is outside. Three of its lines go into the outline, and the same three come out again.",
  caption: "Each outline stands for a closed surface. All the lines of the charge inside go out through it, whatever its shape. A line from the charge outside goes in and comes out again, so it adds nothing to the total. Dark dots mark where a line goes out, white dots where one goes in. Only the charge inside counts.",
  draw() {
    const panel = (id: string, { q: [x, y], shape }: { q: Pt; shape: Pt[] }, left: number): string => {
      let s = area(shape), dots = "";
      for (let i = 0; i < RAYS; i++) {
        const a = (2 * Math.PI * i) / RAYS, u = Math.cos(a), v = -Math.sin(a);
        s += arrow(x, y, x + 86 * u, y + 86 * v, "pp-b", 8);
        const c = crossings(x, y, a, shape);
        if (c.length > 1) s += arrow(x + 80 * u, y + 80 * v, x + 146 * u, y + 146 * v, "pp-b", 8);
        c.forEach((f, j) => { dots += dot(x + f * u, y + f * v, 4, (c.length - j) % 2 ? "pp-a pp-full" : "pp-wheel"); });
      }
      return clip(id, left, 0, 178, 198, s + path(shape, "pp-line") + dots) + charge(x, y, 1, 10);
    };
    return panel("pp-in", INSIDE, 1) + panel("pp-out", OUTSIDE, 185) + line(182, 8, 182, 216, "pp-thin") + text(90, 215, "16 lines out") + text(272, 215, "3 lines in, 3 out");
  },
};
/** Field of an evenly charged ball of radius 1, as a share of the field at its surface. */
export const ballField = (r: number): number => (r < 1 ? r : 1 / (r * r));
const ball: Picture = {
  entries: ["electric-field-inside-sphere", "electric-field-outside-sphere"], title: "Inside and outside a charged ball", w: 360, h: 240, still: 0,
  alt: "A ball evenly filled with charge. Below it, the size of the field against the distance from the centre. It rises in a straight line up to the surface and then falls along a curve.",
  caption: "The charge is spread evenly through the ball. Inside, only the charge nearer the centre than you adds to the field, so it grows in step with r. Outside, the field is as if all the charge sat at the centre. The short dashed piece shows how that curve would go on inside if it really did. The field is strongest at the surface.",
  draw() {
    const cx = 92, cy = 62, R = 56, gy = 222, top = 66;
    let s = dot(cx, cy, R, "pp-block");
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i, j) < 3.3) s += mark(cx + 15.5 * i, cy + 15.5 * j, 1, 3);
    s += line(cx + R, cy, cx + R, gy, "pp-thin pp-dash") + line(cx, cy, cx, gy, "pp-thin pp-dash") + axes(cx, gy, 254, 88, sym("r"), "") + text(cx - 8, gy - 78, sym("E"), "end");
    s += path(range(0.88, 1, 8).map((r) => [cx + r * R, gy - top / (r * r)]), "pp-b pp-dash") + path([[cx, gy], ...range(1, 4.3, 60).map((r): Pt => [cx + r * R, gy - top * ballField(r)])], "pp-a");
    return s + text(cx + R, gy + 16, sym("R")) + text(cx + R / 2 + 12, gy - 8, "inside", "middle", "pp-small pp-on") + text(cx + R + 78, gy - 46, "outside", "middle", "pp-small") + text(cx + R + 74, cy + 5, "evenly charged ball", "middle", "pp-small");
  },
};
export const EGG = { a: 98, b: 42 };
const conductor: Picture = {
  entries: ["electric-field-conductor-surface"], title: "Charge on a long piece of metal", w: 360, h: 176, still: 0,
  alt: "A charged metal ellipsoid. Plus signs lie along its surface, closer together at the two narrow ends. Arrows stand at right angles to the surface and are longest at the ends.",
  caption: "The charge spreads over the surface until it stops moving. On this rounded shape, with no other charges near, it is densest at the two ends, so the field just outside is strongest there. Every arrow is at right angles to the surface. Inside the metal the field is zero.",
  draw() {
    const cx = 180, cy = 88, { a, b } = EGG, k = 56 / a;
    let s = path(range(0, 2 * Math.PI, 90).map((u) => [cx + a * Math.cos(u), cy + b * Math.sin(u)]), "pp-block");
    // equal steps of u hold equal charge: the charge density goes as 1/√(cos²u/a² + sin²u/b²)
    for (let i = 0; i < 20; i++) {
      const u = (2 * Math.PI * i) / 20, x = a * Math.cos(u), y = b * Math.sin(u), nx = Math.cos(u) / a, ny = Math.sin(u) / b, N = Math.hypot(nx, ny), E = k / N;
      s += mark(cx + x - (nx / N) * 7, cy + y - (ny / N) * 7, 1, 3) + arrow(cx + x + (nx / N) * 1.5, cy + y + (ny / N) * 1.5, cx + x + (nx / N) * E, cy + y + (ny / N) * E, "pp-a", 8);
    }
    return s + text(cx, cy + 5, `${sym("E")} = 0`) + text(cx + a + 48, cy - 12, sym("E"));
  },
};

// ---------- potential ----------
export const FREED = { r0: 50, end: 5.4, loop: 4 };
/** Distance after t seconds of a charge let go at r0 near a fixed charge of the same sign: r = r₀cosh²u, t ∝ u + sinh u cosh u. */
export function freed(t: number): number {
  const T = (u: number): number => u + Math.sinh(u) * Math.cosh(u), top = Math.acosh(Math.sqrt(FREED.end)), goal = (T(top) * t) / FREED.loop;
  let a = 0, b = top;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (T(m) < goal) a = m; else b = m; }
  return FREED.r0 * Math.cosh(a) ** 2;
}
const letGo: Picture = {
  entries: ["electric-potential-energy"], title: "One charge pushed away by another", w: 360, h: 186, still: 1.7, loop: FREED.loop,
  alt: "A plus charge q is fixed. Another plus charge Q is let go close to it and flies away. A bar of fixed length is split into potential energy U and kinetic energy K. U shrinks as the distance r grows.",
  caption: "q is fixed, and Q is let go from rest. As the distance r grows, the potential energy U falls as 1/r and turns into kinetic energy K. The bar keeps its length because nothing else acts on Q. U counts as zero when the charges are very far apart, and the arrow is the force on Q.",
  draw(t) {
    const x0 = 34, y = 40, r = freed(t), U = FREED.r0 / r, L = 312, bx = 24, by = 120, hb = 32, f = 52 * U * U;
    return line(x0, y, 350, y, "pp-thin pp-dash") + vector(x0 + r + 12, y, Math.min(f, 340 - x0 - r), 0, "pp-b") + charge(x0, y, 1) + charge(x0 + r, y, 1) + text(x0, y - 19, sym("q")) + text(x0 + r, y - 19, sym("Q")) + span(x0, 72, x0 + r, 72, "") + text(x0 + r / 2, 92, sym("r"))
      + area([[bx, by], [bx + L * U, by], [bx + L * U, by + hb], [bx, by + hb]], "pp-area-b") + area([[bx + L * U, by], [bx + L, by], [bx + L, by + hb], [bx + L * U, by + hb]]) + line(bx + L * U, by, bx + L * U, by + hb, "pp-line") + box(bx, by, L, hb, "pp-frame")
      + (U > 0.08 ? text(bx + (L * U) / 2, by + 21, sym("U")) : "") + (U < 0.92 ? text(bx + (L * (1 + U)) / 2, by + 21, sym("K")) : "") + text(bx + L / 2, by + hb + 20, `${sym("U")} + ${sym("K")}`);
  },
};
export const HILL = { r1: 156, steps: [1, 2, 3, 4, 5, 6] };
const hill: Picture = {
  entries: ["potential-point-charge"], title: "The potential around a charge, drawn as a hill", w: 360, h: 240, still: 0,
  alt: "Rings stacked at even heights around a steep hill, marked 1 to 6 volts. The rings get narrower towards the top. The charge is below the middle of the hill.",
  caption: "Height stands for the potential V around a positive charge. On each ring V is the same. At half the distance V is twice as large, so the 2 V ring is half as wide as the 1 V ring. The slope is steepest near the charge, where the field is strongest.",
  draw() {
    const cx = 176, base = 212, up = 31, flat = 0.17, ring = (V: number, a: number, b: number, cls: string): string => { const r = HILL.r1 / V; return path(range(a, b, 40).map((u) => [cx + r * Math.cos(u), base - up * V - r * flat * Math.sin(u)]), cls); };
    let s = "";
    for (const V of HILL.steps) s += ring(V, 0, Math.PI, "pp-thin pp-dash") + ring(V, Math.PI, 2 * Math.PI, "pp-a");
    for (const k of [1, -1]) s += path(range(1, 6.6, 60).map((V) => [cx + (k * HILL.r1) / V, base - up * V]), "pp-line");
    for (const V of [1, 2, 3, 4, 5, 6]) s += text(cx + HILL.r1 / V + 8, base - up * V - (V > 1 ? 1 : -26), `${V} V`, V > 1 ? "start" : "end", "pp-small pp-on");
    return s + charge(cx, base + 14, 1, 8) + line(cx, base + 4, cx, base - up - 32, "pp-thin pp-dots");
  },
};
export const PAIR = { a: 75, k: 82 };
/** Potential at (x, y) from the middle, of a plus at −a and an equal minus at +a. */
export const pairV = (x: number, y: number): number => PAIR.k / Math.hypot(x + PAIR.a, y) - PAIR.k / Math.hypot(x - PAIR.a, y);
/** The line around the plus on which the potential is V. */
export const level = (V: number): Pt[] => range(0, 2 * Math.PI, 90).map((u): Pt => {
  let a = 1, b = 400;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2, x = -PAIR.a + m * Math.cos(u); if (x < 0 && pairV(x, m * Math.sin(u)) > V) a = m; else b = m; }
  return [-PAIR.a + a * Math.cos(u), a * Math.sin(u)];
});
const potentialMap: Picture = {
  entries: ["potential-several-charges", "potential-dipole"], title: "Lines of equal potential around two charges", w: 360, h: 226, still: 0,
  alt: "A map of closed loops around a plus charge on the left and an equal minus charge on the right. The loops are marked plus 2, 1 and a half volt on the left and the same with minus signs on the right. A straight line halfway between is marked 0 volts.",
  caption: "Along each line the potential is the same. At any point P it is the sum of two plain numbers: one positive, from the plus, and one negative, from the minus. Halfway between equal and opposite charges they cancel, so the potential there is zero. The simple formula for a dipole holds only much further out than this map.",
  draw() {
    const cx = 180, cy = 113, left = level(0.5), P: Pt = level(0.5)[14];
    let s = line(cx, 0, cx, 226, "pp-line");
    for (const V of [0.5, 1, 2]) { const pts = V === 0.5 ? left : level(V); s += path(pts.map(([x, y]) => [cx + x, cy - y]), "pp-b") + path(pts.map(([x, y]) => [cx - x, cy - y]), "pp-a pp-dash"); }
    s += line(cx - PAIR.a, cy, cx + P[0], cy - P[1], "pp-thin") + line(cx + PAIR.a, cy, cx + P[0], cy - P[1], "pp-thin") + charge(cx - PAIR.a, cy, 1, 10) + charge(cx + PAIR.a, cy, -1, 10) + dot(cx + P[0], cy - P[1], 4, "pp-line pp-full") + text(cx + P[0] - 4, cy - P[1] - 9, "P", "middle", "pp-on");
    for (const [i, V] of [[68, "0.5"], [68, "1"], [68, "2"]] as const) { const [x, y] = level(Number(V))[i]; s += text(cx + x, cy - y + 5, `${V}&#8239;V`, "middle", "pp-small pp-on") + text(cx - x, cy - y + 5, `−${V}&#8239;V`, "middle", "pp-small pp-on"); }
    return s + text(cx, 215, "0&#8239;V", "middle", "pp-small pp-on") + text((2 * cx - PAIR.a + P[0]) / 2 - 11, cy - P[1] / 2 + 3, sym("r", "1"), "middle", "pp-on") + text(cx + (P[0] + PAIR.a) / 2 + 24, cy - P[1] / 2 + 4, sym("r", "2"), "middle", "pp-on");
  },
};
const plates: Picture = {
  entries: ["potential-uniform-field", "potential-from-field", "field-from-potential"], title: "Voltage between two charged plates", w: 360, h: 238, still: 0,
  alt: "A plus plate on the left and a minus plate on the right, with equal field arrows between them and evenly spaced dashed lines of equal potential. The graph below shows the potential falling in a straight line from one plate to the other.",
  caption: "Between large plates close together the field E is the same everywhere. The potential falls by equal amounts over equal distances, so its graph is a straight line. The steepness of the line is the size of the field. The field points towards the lower potential.",
  draw() {
    const a = 66, b = 306, gy = 216, H = 76;
    let s = box(a - 8, 12, 8, 92) + box(b, 12, 8, 92);
    for (const y of [22, 46, 70, 94]) s += arrow(a + 2, y, b - 2, y, "pp-b", 8) + mark(a - 16, y, 1) + mark(b + 16, y, -1);
    for (const f of [0.25, 0.5, 0.75]) { const x = a + f * (b - a); s += line(x, 8, x, gy, "pp-thin pp-dash") + line(a, gy - H * (1 - f), x, gy - H * (1 - f), "pp-thin pp-dots") + dot(x, gy - H * (1 - f), 3.5, "pp-a pp-full"); }
    return s + text((a + b) / 2 + 28, 63, sym("E"), "middle", "pp-on") + axes(a, gy, 280, 96, sym("x"), sym("V")) + line(a, gy - H, b, gy, "pp-a") + text(a - 8, gy - H + 8, `Δ${sym("V")}`, "end") + text(a - 8, gy + 4, "0", "end") + text(b, gy + 17, sym("d")) + line(b, 106, b, gy, "pp-thin pp-dash");
  },
};

// ---------- capacitors ----------
/** Width, gap and charge of three capacitors at the same voltage: charge ∝ width/gap. */
export const PLATES = [{ x: 12, w: 56, d: 44, q: 4 }, { x: 104, w: 112, d: 44, q: 8 }, { x: 254, w: 56, d: 22, q: 8 }];
const capacitor: Picture = {
  entries: ["capacitance-parallel-plates", "capacitance"], title: "Wider plates or a narrower gap", w: 360, h: 168, still: 0,
  alt: "Three pairs of plates seen edge-on. Compared with the first, the second has twice the area and the third half the gap. The second and third each hold twice as many charges as the first.",
  caption: "The plates are seen edge-on, and all three pairs have the same voltage. Twice the area holds twice the charge. Half the gap also holds twice the charge, because the field in it is twice as strong. The gaps are drawn large; the formula needs plates that are close together.",
  draw() {
    let s = "";
    PLATES.forEach(({ x, w, d, q }, i) => {
      const y = 82, t = y - d / 2, b = y + d / 2;
      s += box(x, t - 6, w, 6) + box(x, b, w, 6);
      for (let j = 0; j < q; j++) { const u = x + ((j + 0.5) * w) / q; s += mark(u, t - 14, 1, 2.6) + mark(u, b + 14, -1, 2.6) + arrow(u, t, u, b, "pp-b", 6); }
      s += text(x + w / 2, 24, i ? `2${sym("C")}` : sym("C")) + text(x + w / 2, b + 36, i === 1 ? `2${sym("A")}` : sym("A")) + line(x + w + 7, t, x + w + 7, b, "pp-line") + line(x + w + 3, t, x + w + 11, t, "pp-line") + line(x + w + 3, b, x + w + 11, b, "pp-line");
      s += text(x + w + 14, y + 5, i < 2 ? sym("d") : `${sym("d")}/2`, "start");
    });
    return s;
  },
};
/** Three capacitors: beside each other with these widths, or in a row with these gaps. */
export const JOIN = { widths: [22, 44, 66], gaps: [10, 20, 30] };
const joined: Picture = {
  entries: ["capacitors-in-parallel", "capacitors-in-series"], title: "Side by side, and one after another", w: 360, h: 236, still: 0,
  alt: "Above, three capacitors with plates of different width side by side equal one capacitor as wide as all three. Below, three capacitors with different gaps in a row equal one whose gap is all three gaps together.",
  caption: "All the plates are flat and seen edge-on. Side by side, the areas add up, so the capacitance grows. In a row, capacitors that start empty all get the same charge, plus on one plate and minus on the other. These plates have equal areas, so the gaps add up, and the capacitance is smaller than that of any one of them. The result holds for capacitors of every shape.",
  draw() {
    const top = 46, g = 16, { widths, gaps } = JOIN, W = widths.reduce((a, b) => a + b), D = gaps.reduce((a, b) => a + b);
    const flat = (x: number, w: number, label: string): string => { const c = x + w / 2; return line(x, top, x + w, top, "pp-a pp-thick") + line(x, top + g, x + w, top + g, "pp-a pp-thick") + line(c, top, c, top - 20, "pp-line") + line(c, top + g, c, top + g + 20, "pp-line") + text(c, top + g + 38, label); };
    let s = "", x = 16;
    widths.forEach((w, i) => { s += flat(x, w, sym("C", String(i + 1))); x += w + 16; });
    s += line(4, top - 20, 16 + W + 32 - 33, top - 20, "pp-line") + line(4, top + g + 20, 16 + W + 32 - 33, top + g + 20, "pp-line") + text(196, top + g / 2 + 6, "=") + flat(214, W, sym("C", "P")) + line(206, top - 20, 280, top - 20, "pp-line") + line(206, top + g + 20, 280, top + g + 20, "pp-line");
    s += line(10, 118, 350, 118, "pp-thin");
    const y = 170, up = (p: number, d: number, label: string): string => line(p, y - 26, p, y + 26, "pp-a pp-thick") + line(p + d, y - 26, p + d, y + 26, "pp-a pp-thick") + text(p + d / 2, y + 48, label) + mark(p - 9, y - 18, 1) + mark(p + d + 9, y - 18, -1);
    x = 24;
    gaps.forEach((d, i) => { s += line(i ? x - 32 : 4, y, x, y, "pp-line") + up(x, d, sym("C", String(i + 1))); x += d + 32; });
    return s + line(x - 32, y, x - 12, y, "pp-line") + text(196, y + 6, "=") + line(214, y, 244, y, "pp-line") + up(244, D, sym("C", "S")) + line(244 + D, y, 274 + D, y, "pp-line");
  },
};
const stored: Picture = {
  entries: ["capacitor-energy"], title: "Energy as an area", w: 360, h: 212, still: 0,
  alt: "Voltage against charge for one capacitor is a straight line from the origin. The triangle under it up to 2V has four times the area of the small triangle up to V.",
  caption: "Each new bit of charge has to be moved across the voltage already there. The narrow strip is the work for one bit, and the whole triangle is the stored energy. At twice the voltage the triangle is twice as wide and twice as high, so it holds four times the energy.",
  draw() {
    const x = 50, y = 176, w = 124, h = 70, at = 1.55;
    return area([[x, y], [x + 2 * w, y], [x + 2 * w, y - 2 * h]]) + area([[x, y], [x + w, y], [x + w, y - h]], "pp-area-b") + `<polygon points="${[[at, 0], [at + 0.08, 0], [at + 0.08, at + 0.08], [at, at]].map(([a, b]) => `${n(x + a * w)},${n(y - b * h)}`).join(" ")}" class="pp-c pp-full"/>` + axes(x, y, 298, 162, "", "") + text(354, y + 18, "charge", "end") + text(x + 8, y - 154, "voltage", "start")
      + line(x, y - h, x + w, y - h, "pp-thin pp-dash") + line(x, y - 2 * h, x + 2 * w, y - 2 * h, "pp-thin pp-dash") + line(x + w, y, x + w, y - h, "pp-line") + line(x + 2 * w, y, x + 2 * w, y - 2 * h, "pp-line") + line(x, y, x + 2 * w, y - 2 * h, "pp-a")
      + text(x - 8, y - h + 5, sym("V"), "end") + text(x - 8, y - 2 * h + 5, `2${sym("V")}`, "end") + text(x + 2 * w + 10, y - h, `4${sym("U", "C")}`, "start") + text(x + w - 28, y - 14, sym("U", "C")) + text(x + w, y + 18, sym("Q")) + text(x + 2 * w - 18, y + 18, `2${sym("Q")}`);
  },
};
export const KAPPA = { k: 3, charges: 6, induced: 4 }; // induced = charges·(1 − 1/κ)
const dielectric: Picture = {
  entries: ["dielectric-field", "dielectric-induced-field", "capacitance-with-dielectric", "capacitor-energy-with-dielectric"], title: "What a slab of insulator does to the field", w: 360, h: 196, still: 0,
  alt: "Two charged capacitors with six plus and six minus charges each. In the empty one six field lines cross the gap. In the other, four charges of opposite sign on each face of a slab stop four of the lines, and only two cross the slab.",
  caption: "Both capacitors hold the same charge and are cut off from any battery. The slab, with κ = 3, gets charges on its faces that stop four of the six field lines, so the field in it is a third as strong. The voltage and the stored energy also fall to a third, so the capacitance is three times as large. The slab really fills the gap; the slits are only there to show the charges.",
  draw() {
    const t = 40, b = 160, w = 108, N = KAPPA.charges, gone = [0, 2, 3, 5], u = 18, slit = 15;
    let s = "";
    for (const x of [12, 146]) {
      if (x > 100) s += box(x, t + slit, w, b - t - 2 * slit, "pp-glass") + box(x, t + slit, w, b - t - 2 * slit, "pp-frame");
      s += box(x, t - 7, w, 7) + box(x, b, w, 7);
      for (let i = 0; i < N; i++) {
        const c = x + (i + 0.5) * u;
        s += mark(c, t - 15, 1, 3.5) + mark(c, b + 15, -1, 3.5);
        if (x < 100 || !gone.includes(i)) s += arrow(c, t, c, b, "pp-b", 8);
        else s += arrow(c, t, c, t + slit, "pp-b", 7) + arrow(c, b - slit, c, b, "pp-b", 7) + mark(c, t + slit + 8, -1, 3.5) + mark(c, b - slit - 8, 1, 3.5);
      }
    }
    const x = 276, F = 96;
    return s + text(66, 15, "empty", "middle", "pp-small") + text(200, 15, `${sym("κ")} = 3`) + arrow(x, 52, x, 52 + F, "pp-a") + arrow(x + 30, 52 + F, x + 30, 52 + F / 3, "pp-c") + arrow(x + 60, 52, x + 60, 52 + F / 3, "pp-b") + text(x, 168, sym("E", "0")) + text(x + 30, 168, sym("E", "i")) + text(x + 60, 52 + F / 3 + 18, sym("E"));
  },
};

// ---------- currents and wires ----------
export const WIRE = { thick: 44, thin: 22, r: (x: number): number => { const u = Math.min(1, Math.max(0, (x - 150) / 60)); return WIRE.thick - (WIRE.thick - WIRE.thin) * u * u * (3 - 2 * u); } };
const HELD = range(0, 360, 360).map(((sum) => (x: number) => (sum += (WIRE.r(x) / WIRE.thick) ** 2))(0)); // volume of the wire up to x
const drift: Picture = {
  entries: ["drift-speed", "current-density", "average-current", "current"], title: "Electrons drifting along a wire", w: 360, h: 176, still: 0.9, loop: 2,
  alt: "Electrons, marked with minus signs, drift to the left through a wire that is thick on the left and thin on the right. In the thin part they are further apart along the wire and move faster. An arrow for the current I points to the right.",
  caption: "The current I is counted in the direction in which positive charge would move, so the electrons drift the other way. The same charge passes both dashed cuts each second. The wire is round. The thin part is half as wide, so it has a quarter of the area, four times the current density J and four times the drift speed. Each cubic millimetre holds equally many electrons in both parts. The thin part looks emptier only because it is also thinner from front to back. The electrons' much faster zigzag motion is left out.",
  draw(t) {
    const y = 92, wall = (k: number): Pt[] => range(0, 360, 90).map((x) => [x, y + k * WIRE.r(x)]), step = 24, total = HELD[360], cut = (x: number): string => line(x, y - WIRE.r(x) - 7, x, y + WIRE.r(x) + 7, "pp-line pp-dash");
    let s = area([...wall(-1), ...wall(1).reverse()], "pp-glass") + path(wall(-1), "pp-line") + path(wall(1), "pp-line") + cut(76) + cut(290);
    for (const [j, k] of [-0.76, -0.38, 0, 0.38, 0.76].entries()) for (let v = ((((j * 0.4 - t / 2) % 1) + 1) % 1) * step; v < total; v += step) { const x = HELD.findIndex((f) => f >= v); s += dot(x, y + k * WIRE.r(x), 4.2, "pp-wheel") + line(x - 2.2, y + k * WIRE.r(x), x + 2.2, y + k * WIRE.r(x), "pp-line"); }
    return s + arrow(218, 32, 300, 32, "pp-b") + text(312, 37, sym("I")) + text(76, y + WIRE.thick + 24, `${sym("A")}, ${sym("J")}`) + text(290, y + WIRE.thin + 24, `${sym("A")}/4, 4${sym("J")}`);
  },
};
const wires: Picture = {
  entries: ["resistance-wire"], title: "Length and thickness of a wire", w: 360, h: 194, still: 0,
  alt: "Three round wires. The second is twice as long as the first and has twice the resistance. The third is as long as the first but twice as thick, and has a quarter of the resistance.",
  caption: "All three wires are made of the same material. Twice the length gives twice the resistance. The last wire is twice as thick, so its cross-section has four times the area A, and its resistance is a quarter.",
  draw() {
    const x = 20, L = 118, one = (y: number, l: number, r: number, R: string, a: string): string => {
      const e = r * 0.42, end = (c: number, from: number): Pt[] => range(from, from + 180, 24).map((d) => [c + e * Math.cos(d * DEG), y - r * Math.sin(d * DEG)]);
      return area([...end(x, 90), ...end(x + l, -90)], "pp-block") + `<ellipse cx="${n(x + l)}" cy="${y}" rx="${n(e)}" ry="${r}" class="pp-block"/>` + text(x + l + e + 8, y + 5, `${R}, area ${a}`, "start");
    };
    return one(26, L, 11, sym("R"), sym("A")) + one(80, 2 * L, 11, `2${sym("R")}`, sym("A")) + one(146, L, 22, `${sym("R")}/4`, `4${sym("A")}`) + span(x, 48, x + L, 48, "") + text(x + L + 12, 53, sym("L"), "start") + span(x, 102, x + 2 * L, 102, "") + text(x + 2 * L + 12, 107, `2${sym("L")}`, "start") + span(x, 179, x + L, 179, "") + text(x + L + 12, 184, sym("L"), "start");
  },
};

// ---------- circuits ----------
const twice: Picture = {
  entries: ["ohms-law", "resistance", "resistor-power", "resistor-power-voltage"], title: "The same resistor with one battery and with two", w: 360, h: 184, still: 0.3, loop: 2,
  alt: "Two circuits with equal resistors. The second has two batteries in a row, and the dots that stand for the current move round it twice as fast.",
  caption: "The dots show the current, in the direction in which positive charge would flow. In a resistor that obeys Ohm's law, twice the voltage drives twice the current. The heat P given off each second is current times voltage, so it is four times as large.",
  draw(t) {
    const one = (x: number, k: number): string => {
      const w = 116, a = 48, b = 158, m = (a + b) / 2, cells = k > 1 ? [m - 11, m + 11] : [m], hi = cells[0] - 4, lo = cells[cells.length - 1] + 4, loop: Pt[] = [[x, hi], [x, a], [x + w, a], [x + w, b], [x, b], [x, lo]], up = hi - a, s = up + w + (b - a) + w + b - lo;
      return path([[x, hi], [x, a], [x + w, a], [x + w, b], [x, b], [x, lo]], "pp-line") + (k > 1 ? line(x, m - 7, x, m + 7, "pp-line") : "") + flow(loop, 25 * k * t, 25, "pp-b", [[-1, 5], [s - 5, 1e4]]) + cells.map((y) => cell(x, y)).join("") + box(x + w / 2 - 26, a - 12, 52, 24, "pp-nut") + text(x + w / 2, a + 5, sym("R")) + text(x + w / 2, a - 20, k > 1 ? `4${sym("P")}` : sym("P"))
        + text(x + 20, m + 5, k > 1 ? `2${sym("V")}` : sym("V"), "start") + arrow(x + w - 30, b - 12, x + w - 30 - 24 * k, b - 12, "pp-b") + text(x + w - 20, b - 7, k > 1 ? `2${sym("I")}` : sym("I"));
    };
    return one(30, 1) + one(212, 2);
  },
};
/** Three resistors of 1, 2 and 3 units side by side: shares of the current out of 11. */
export const SHARES = [6, 3, 2];
const branches: Picture = {
  entries: ["resistors-in-parallel"], title: "Three ways through", w: 360, h: 186, still: 0.4, loop: 6,
  alt: "A wire splits into three branches with resistors and joins again. Dots move fastest through the smallest resistor and slowest through the largest, and faster still in the wire before the split.",
  caption: "Each resistor has the same voltage across it. R₂ is twice R₁ and R₃ is three times R₁, so they carry a half and a third of the current in R₁. Every extra branch adds to the total current I, so the resistance of the whole is less than that of any one branch. The dots move in the direction of positive charge.",
  draw(t) {
    const a = 78, b = 268, ys = [46, 100, 154], gap = 22, f = t / 6, total = 11;
    const wire = (pts: Pt[], k: number): string => path(pts, "pp-line") + flow(pts, k * gap * f, gap, "pp-b");
    let s = wire([[4, ys[0]], [a, ys[0]]], total) + wire([[b, ys[0]], [356, ys[0]]], total) + wire([[a, ys[0]], [a, ys[1]]], 5) + wire([[b, ys[1]], [b, ys[0]]], 5) + wire([[a, ys[1]], [a, ys[2]]], 2) + wire([[b, ys[2]], [b, ys[1]]], 2);
    ys.forEach((y, i) => { s += wire([[a, y], [b, y]], SHARES[i]) + box(136, y - 13, 56, 26, "pp-nut") + text(164, y + 5, sym("R", String(i + 1))) + arrow(200, y - 12, 200 + SHARES[i] * 5.5, y - 12, "pp-a", 8); });
    return s + arrow(8, ys[0] - 14, 8 + total * 5.5, ys[0] - 14, "pp-a", 8) + text(34, ys[0] - 23, sym("I")) + dot(a, ys[0], 3.5, "pp-line pp-full") + dot(b, ys[0], 3.5, "pp-line pp-full") + dot(a, ys[1], 3.5, "pp-line pp-full") + dot(b, ys[1], 3.5, "pp-line pp-full");
  },
};
const junction: Picture = {
  entries: ["kirchhoff-junction-rule"], title: "What flows in flows out", w: 360, h: 172, still: 0.3, loop: 3,
  alt: "One wire splits into two. Dots arrive along the first wire. Two thirds of the current leaves along the upper wire and one third along the lower one.",
  caption: "The dots show the conventional current, the way positive charge would move. Faster dots mean a larger current. In this example I₂ is two thirds of I₁ and I₃ is one third. Charge does not pile up at the junction, so the currents out always add up to the current in.",
  draw(t) {
    const x = 170, y = 86, gap = 26, f = t / 3, up: Pt = [340, 22], dn: Pt = [340, 150], wire = (a: Pt, b: Pt, k: number): string => line(...a, ...b, "pp-line") + flow([a, b], 2 * k * gap * f, gap, "pp-b");
    // an arrow beside a branch (d = −1 above, 1 below), as long as its current
    const L = Math.hypot(170, 64), side = (d: number, k: number, label: string): string => { const u = 170 / L, v = (d * 64) / L, p = x + 52, q = y + 52 * v + d * 16; return arrow(p, q, p + 30 * k * u, q + 30 * k * v, "pp-a") + text(p + 15 * k * u, q + 15 * k * v + (d > 0 ? 24 : -10), label); };
    return wire([8, y], [x, y], 3) + wire([x, y], up, 2) + wire([x, y], dn, 1) + dot(x, y, 5, "pp-line pp-full") + arrow(30, y - 16, 120, y - 16, "pp-a") + text(75, y - 26, sym("I", "1")) + side(-1, 2, sym("I", "2")) + side(1, 1, sym("I", "3"));
  },
};
/** The potential on the way round the loop, in units of the battery's: up by 1, then down by a third and two thirds, each step where its part sits in the drawing. */
export const STAIRS: Pt[] = [[0, 0], [0.102, 0], [0.118, 1], [0.288, 1], [0.392, 2 / 3], [0.546, 2 / 3], [0.675, 0], [1, 0]];
const loopRule: Picture = {
  entries: ["kirchhoff-loop-rule", "resistors-in-series"], title: "Once round the loop", w: 360, h: 206, still: 2, loop: 6,
  alt: "On the left a loop with a battery and two resistors, with a dot that goes round it. On the right the potential along the way: up at the battery, then down at each resistor, back to where it started.",
  caption: "Follow the dot round the loop and watch its height on the graph. It moves with the conventional current, the way positive charge would flow. The battery lifts the potential by V₁. The resistors lower it again, so the changes V₂ (across R₁) and V₃ (across R₂) are negative, and the three add up to zero. R₂ is twice R₁, and the same current passes through both, so its drop is twice as large. Together they act like one resistor of R₁ + R₂.",
  draw(t) {
    const x = 26, w = 104, a = 40, b = 176, m = (a + b) / 2, P = 2 * (w + b - a), f = t / 6, gx = 184, gw = 160, gy = 176, H = 112;
    // the walk starts just below the battery and goes clockwise, so the parts sit at the shares used in STAIRS
    const start = 0.11 * P, at = (u: number): Pt => { let s = (((u * P - start) % P) + P) % P; for (const [p, q, dx, dy, L] of [[x, m, 0, -1, m - a], [x, a, 1, 0, w], [x + w, a, 0, 1, b - a], [x + w, b, -1, 0, w], [x, b, 0, -1, b - m]]) { if (s <= L) return [p + dx * s, q + dy * s]; s -= L; } return [x, m]; };
    const V = (u: number): number => { const i = Math.max(1, STAIRS.findIndex(([p]) => p >= u)), [p, q] = STAIRS[i - 1], [r, s] = STAIRS[i]; return q + ((s - q) * (u - p)) / (r - p); };
    const r1 = at(0.34), r2 = at(0.61), [dx, dy] = at(f), px = gx + f * gw, py = gy - H * V(f);
    let s = path([[x, m - 4], [x, a], [x + w, a], [x + w, b], [x, b], [x, m + 4]], "pp-line") + cell(x, m) + box(r1[0] - 25, r1[1] - 12, 50, 24, "pp-nut") + text(r1[0], r1[1] - 20, sym("R", "1")) + box(r2[0] - 12, r2[1] - 31, 24, 62, "pp-nut") + text(r2[0] + 16, r2[1] + 5, sym("R", "2"), "start") + arrow(x + 80, b - 13, x + 42, b - 13, "pp-b") + text(x + 30, b - 8, sym("I"));
    s += axes(gx, gy, 170, 138, "", "") + text(gx + gw / 2, gy + 20, "way round the loop", "middle", "pp-small") + text(gx + 8, gy - 130, "potential", "start", "pp-small") + line(gx, gy - H, gx + gw, gy - H, "pp-thin pp-dots") + path(STAIRS.map(([u, v]) => [gx + u * gw, gy - H * v]), "pp-a");
    s += text(gx + 0.11 * gw + 10, gy - H / 2 + 5, sym("V", "1"), "start") + text(gx + 0.34 * gw + 10, gy - H * 0.88, sym("V", "2"), "start") + text(gx + 0.61 * gw + 14, gy - H * 0.36, sym("V", "3"), "start");
    return s + dot(dx, dy, 6, "pp-b pp-full") + dot(px, py, 6, "pp-b pp-full");
  },
};
export const BATTERY = { emf: 88, Ir: 26 };
const inside: Picture = {
  entries: ["terminal-voltage"], title: "What is left at the terminals", w: 360, h: 224, still: 0,
  alt: "A dashed box stands for a battery. Inside it are an ideal source and a small resistor r. Below, the potential rises by the emf at the source, then drops by I r in the resistor. The rest is the terminal voltage.",
  caption: "A real battery acts like an ideal source with a small resistor r inside. The source lifts the potential by its emf, ℰ. Driving the current I through r then takes away Ir. With no current nothing is lost, and the terminals show the full ℰ.",
  draw() {
    const y = 42, a = 92, b = 280, c = 142, g = 206, { emf, Ir } = BATTERY, r1 = 194, r2 = 248;
    let s = box(a, 12, b - a, 60, "pp-dashed") + line(20, y, c - 4, y, "pp-line") + line(c + 4, y, 340, y, "pp-line") + line(c - 4, y - 7, c - 4, y + 7, "pp-ground") + line(c + 4, y - 13, c + 4, y + 13, "pp-line") + box(r1, y - 11, r2 - r1, 22, "pp-nut") + text((r1 + r2) / 2, y + 5, sym("r")) + text(c + 18, y - 12, EMF) + dot(a, y, 4, "pp-line pp-full") + dot(b, y, 4, "pp-line pp-full") + text(a - 12, y + 20, "−") + text(b + 12, y + 20, "+");
    s += arrow(28, y - 12, 64, y - 12, "pp-b") + text(46, y - 20, sym("I")) + arrow(296, y - 12, 332, y - 12, "pp-b") + text(314, y - 20, sym("I"));
    for (const [x, top, end] of [[c, 60, g - emf], [a, 76, g], [b, 76, g - emf + Ir], [r1, 60, g - emf], [r2, 60, g - emf + Ir]]) s += line(x, top, x, end, "pp-thin pp-dots");
    s += path([[20, g], [c, g], [c, g - emf], [r1, g - emf], [r2, g - emf + Ir], [340, g - emf + Ir]], "pp-a") + line(c, g, 340, g, "pp-thin") + text(20, g - 96, "potential", "start", "pp-small");
    return s + line(r1, g - emf, r2 + 12, g - emf, "pp-thin pp-dash") + arrow(120, g, 120, g - emf, "pp-b") + text(108, g - emf / 2 + 5, EMF) + text(r2 + 10, g - emf + 18, italic2("I", "r"), "start", "pp-on") + arrow(306, g, 306, g - emf + Ir, "pp-c") + text(300, g - 26, sym("V", "terminal"), "end", "pp-on");
  },
};
export const TAU = 1.1; // seconds of the drawing in one time constant
const LAST = 5;
/** One loop: a battery on the left (or none), a resistor on top, and on the right a capacitor or a coil. */
const ring = (x: number, a: number, w: number, b: number, right: Pt, battery: boolean): { s: string; pts: Pt[]; hide: Pt[] } => {
  const m = (a + b) / 2, up = m - a, from = up + w + right[0] - a, to = up + w + right[1] - a, all = 2 * (w + b - a), pts: Pt[] = [[x, m], [x, a], [x + w, a], [x + w, b], [x, b], [x, m]];
  const s = (battery ? line(x, m - 4, x, a, "pp-line") + line(x, m + 4, x, b, "pp-line") + cell(x, m) : line(x, a, x, b, "pp-line")) + line(x, a, x + w, a, "pp-line") + line(x + w, a, x + w, right[0], "pp-line") + line(x + w, right[1], x + w, b, "pp-line") + line(x, b, x + w, b, "pp-line");
  return { s, pts, hide: [[from - 2, to + 2], ...(battery ? [[-1, 7], [all - 7, all + 1]] as Pt[] : [])] };
};
/** Share of the largest charge on the capacitor after t seconds. */
export const charged = (t: number, fill: boolean): number => (fill ? 1 - Math.exp(-t / TAU) : Math.exp(-t / TAU));
const rc = (fill: boolean) => (t: number): string => {
  const x = 28, w = 86, a = 66, b = 176, m = 121, { s: wire, pts, hide } = ring(x, a, w, b, [m - 8, m + 8], fill), q = charged(t, fill), N = 6, gx = 198, px = 142 / LAST, marks = Math.round(q * N);
  // the dots move on by the charge that has passed, so their speed is the current; 16 gaps of 24.5 go once round
  let s = wire + flow(pts, 150 * (fill ? q : -(1 - q)), 24.5, "pp-b", hide) + box(x + w / 2 - 22, a - 11, 44, 22, "pp-nut") + text(x + w / 2, a + 5, sym("R"));
  s += line(x + w - 26, m - 8, x + w + 26, m - 8, "pp-a pp-thick") + line(x + w - 26, m + 8, x + w + 26, m + 8, "pp-a pp-thick") + text(x + w - 38, m + 5, sym("C"));
  for (const o of [9, -9, 16, -16, 23, -23].slice(0, marks)) s += mark(x + w + o, m - 16, 1, 3) + mark(x + w + o, m + 16, -1, 3);
  if (fill) s += text(x + 20, m + 5, EMF, "start");
  const I = fill ? Math.exp(-t / TAU) : -Math.exp(-t / TAU), g1 = 100, h1 = 72, g2 = fill ? 208 : 146, h2 = 56;
  s += I > 0.06 ? arrow(x + 8, a - 24, x + 8 + 50 * I, a - 24, "pp-b", Math.min(9, 30 * I)) : I < -0.06 ? arrow(x + w - 8, a - 24, x + w - 8 + 50 * I, a - 24, "pp-b", Math.min(9, -30 * I)) : "";
  s += text(x + w / 2, a - 33, sym("I"));
  const graph = (gy: number, f: (u: number) => number, cls: string): string => path(range(0, LAST, 80).map((u) => [gx + u * px, gy - f(u)]), cls) + dot(gx + t * px, gy - f(t), 5, `${cls} pp-full`), tx = gx + TAU * px, qt = h1 * charged(TAU, fill);
  s += axes(gx, g1, 154, 90, sym("t"), sym("q")) + line(gx, g1 - h1, gx + 148, g1 - h1, "pp-thin pp-dots") + line(tx, g1, tx, g1 - qt, "pp-line pp-dash") + line(gx, g1 - qt, tx, g1 - qt, "pp-line pp-dash") + text(tx, g1 + 17, sym("τ")) + text(gx - 6, g1 - qt + 6, fill ? "63%" : "37%", "end", "pp-small") + graph(g1, (u) => h1 * charged(u, fill), "pp-a");
  s += fill ? axes(gx, g2, 154, 74, sym("t"), sym("I")) : arrow(gx, g2, gx + 154, g2, "pp-thin", 7) + arrow(gx, g2 + 76, gx, g2 - 14, "pp-thin", 7) + text(gx + 150, g2 - 6, sym("t")) + text(gx - 6, g2 - 10, sym("I"), "end") + text(gx - 6, g2 + 5, "0", "end", "pp-small");
  return s + graph(g2, (u) => (fill ? h2 : -h2) * Math.exp(-u / TAU), "pp-b");
};
const filling: Picture = {
  entries: ["rc-charging", "rc-charging-current", "rc-time-constant"], title: "Charging a capacitor", w: 360, h: 230, still: 1.1, loop: LAST,
  alt: "A loop with a battery, a resistor and a capacitor. Charge gathers on the plates while the dots in the wire slow down. Two graphs show the charge q levelling off and the current I dying away. After one time constant the charge is at 63 per cent.",
  caption: "The capacitor starts empty. As charge gathers on its plates it opposes the battery more and more, so the current I dies away. After one time constant, τ = RC, the charge q has reached 63% of its largest value. The dots move the way positive charge would.",
  draw: rc(true),
};
const emptying: Picture = {
  entries: ["rc-discharging", "rc-discharging-current"], title: "Emptying a capacitor", w: 360, h: 230, still: 1.1, loop: LAST,
  alt: "A loop with only a resistor and a charged capacitor. The charge on the plates drains away through the resistor, in the opposite direction to charging. Two graphs show the charge q and the negative current I both shrinking towards zero.",
  caption: "There is no battery in the loop now. The dots show the conventional current, the way positive charge would move. It runs the opposite way to the one that charged the capacitor, so it counts as negative. The less charge q is left, the weaker the current I, so both die away together. After one time constant, τ, 37% is left.",
  draw: rc(false),
};
const coilGrowth: Picture = {
  entries: ["rl-circuit-equation", "rl-current-growth", "rl-time-constant"], title: "A coil slows the current down", w: 360, h: 212, still: 1.1, loop: LAST,
  alt: "A loop with a battery, a resistor and a coil. On the graph a curve splits the constant voltage of the battery into two shares. The share of the resistor grows from nothing, and the share of the coil shrinks.",
  caption: "The voltage of the battery, ℰ, is always shared between the resistor and the coil. At the start the current is zero and the coil takes all of it. As the current I grows, the resistor takes more, IR, and less is left to speed the growth. After one time constant, τ_L = L/R, the current is at 63% of its final value. The dots show the conventional current, the way positive charge would move.",
  draw(t) {
    const x = 28, w = 86, a = 52, b = 172, m = 112, { s: wire, pts, hide } = ring(x, a, w, b, [m - 24, m + 24], true), gx = 184, gy = 176, H = 124, px = 158 / LAST, f = (u: number): number => 1 - Math.exp(-u / TAU), y = gy - H * f(t), X = gx + t * px, tx = gx + TAU * px;
    const curve = range(0, LAST, 80).map((u): Pt => [gx + u * px, gy - H * f(u)]);
    let s = wire + flow(pts, 46 * (t - TAU * f(t)), 25, "pp-b", hide) + box(x + w / 2 - 22, a - 11, 44, 22, "pp-nut") + text(x + w / 2, a + 5, sym("R")) + path([[x + w, m - 24], ...[0, 1, 2, 3].flatMap((i) => range(90, -90, 12).map((d): Pt => [x + w + 9 * Math.cos(d * DEG), m - 18 + 12 * i - 6 * Math.sin(d * DEG)])), [x + w, m + 24]], "pp-a") + text(x + w - 14, m + 5, sym("L")) + text(x + 20, m + 5, EMF, "start") + text(x + w / 2, a - 33, sym("I"));
    if (f(t) > 0.06) s += arrow(x + 8, a - 24, x + 8 + 62 * f(t), a - 24, "pp-b", Math.min(9, 30 * f(t)));
    s += area([[gx, gy], ...curve, [gx + LAST * px, gy]]) + area([[gx, gy - H], ...curve, [gx + LAST * px, gy - H]], "pp-area-b") + axes(gx, gy, 170, 146, sym("t"), "") + text(gx + 8, gy - 138, "voltage", "start", "pp-small") + line(gx, gy - H, gx + LAST * px, gy - H, "pp-line") + text(gx - 7, gy - H + 5, EMF, "end") + path(curve, "pp-a");
    s += text(gx + 9, gy - H + 24, "coil", "start", "pp-small") + line(tx, gy, tx, gy - H * f(TAU), "pp-line pp-dash") + text(tx + 2, gy + 18, sym("τ", "L"));
    return s + (t > 0.05 ? arrow(X, gy, X, y, "pp-a", Math.min(9, (gy - y) * 0.6)) : "") + (y - gy + H > 4 ? arrow(X, gy - H, X, y, "pp-b", Math.min(9, (y - gy + H) * 0.6)) : "") + text(gx + 112, gy - 42, italic2("I", "R"), "middle", "pp-on");
  },
};

// Added 26 December 2026.
export const FOLDS = { L: 40, angles: [60, 30, 0, -30, -60] }; // length of each patch, and the angle between its arrow and the field
export const bandOf = (deg: number): number => FOLDS.L * Math.cos(deg * DEG);
const folded: Picture = {
  entries: ["electric-flux-surface"], title: "A bent surface, patch by patch", w: 360, h: 218, still: 0,
  alt: "A bent surface seen edge-on, made of five flat patches. Level field lines pass through it from left to right. Each patch has an arrow at right angles to it and a shaded band behind it. The band is tallest behind the patch that faces the field. A bracket marks all five bands as the flux.",
  caption: "A bent surface, seen edge-on, is cut into five equal flat patches. Each has its own arrow dA at right angles to it, all on the same side of the surface, and catches the band of field behind it: the more it is tilted, the narrower the band. The flux Φ through the whole surface is the sum of the bands. The field E is the same everywhere here; where it varies, the patches are made ever smaller, and each counts with the field at its own place.",
  draw() {
    const cy = 110, top = cy - FOLDS.angles.reduce((a, d) => a + bandOf(d), 0) / 2, e = 318;
    let x = 112, y = top, s = "", over = "";
    const pts: Pt[] = [[x, y]];
    FOLDS.angles.forEach((d, i) => {
      const p = x + FOLDS.L * Math.sin(d * DEG), q = y + bandOf(d), mx = (x + p) / 2, my = (y + q) / 2, [u, v] = [Math.cos(d * DEG), -Math.sin(d * DEG)];
      s += area([[x, y], [e, y], [e, q], [p, q]], i % 2 ? "pp-area-b" : "pp-area");
      over += arrow(mx, my, mx + 32 * u, my + 32 * v, "pp-a", 9) + (i ? "" : text(mx + 32 * u + 7, my + 32 * v + 9, `d${sym("A")}`, "start"));
      x = p; y = q; pts.push([x, y]);
    });
    for (let i = 0; i < 9; i++) s += arrow(8, cy - 64 + 16 * i, 306, cy - 64 + 16 * i, "pp-b pp-faint", 7);
    for (const [a, b] of pts) over += dot(a, b, 3, "pp-line pp-full");
    return s + path(pts, "pp-ground") + over + text(16, cy - 72, sym("E")) + span(330, top, 330, y, "") + text(340, cy + 6, `<tspan class="pp-g">Φ</tspan>`, "start");
  },
};
export const PAIRS = [0, 1, 3]; // pairs among one, two and three charges
const gathered: Picture = {
  entries: ["electric-potential-energy-several-charges"], title: "Counting the pairs", w: 360, h: 184, still: 0,
  alt: "Three panels. In the first there is one charge and no pair. In the second a second charge has been brought in, and one line joins the two. In the third a third charge has been brought in, and three lines join the three charges, one for each pair.",
  caption: "Point charges are brought in one at a time from very far away, where their energy counts as zero. The first costs no work, the second feels one charge, and the third feels two. Each pair counts once and adds its two charges multiplied together, divided by 4πε₀ and by their distance: positive if they repel, negative if they attract. The total is the same in whatever order they come.",
  draw() {
    const at: Pt[] = [[22, 118], [98, 118], [62, 56]], q = (i: number, x: number): string => dot(x + at[i][0], at[i][1], 14, "pp-block") + text(x + at[i][0], at[i][1] + 4, sym("q", String(i + 1)));
    return [0, 1, 2].map((k) => {
      const x = 120 * k, join = (i: number, j: number, cls: string): string => line(x + at[i][0], at[i][1], x + at[j][0], at[j][1], cls);
      let s = k ? line(x, 10, x, 174, "pp-thin") : "";
      if (k) s += join(0, 1, k > 1 ? "pp-line" : "pp-b") + text(x + 60, 141, sym("r", "12")) + arrow(x + at[k][0], 6, x + at[k][0], at[k][1] - 16, "pp-c", 8);
      if (k > 1) s += join(0, 2, "pp-b") + join(1, 2, "pp-b") + text(x + 34, 84, sym("r", "13"), "end") + text(x + 87, 84, sym("r", "23"), "start");
      for (let i = 0; i <= k; i++) s += q(i, x);
      return s + text(x + 60, 170, ["no pair", "1 pair", "3 pairs"][k]);
    }).join("");
  },
};
export const CARRIED = { V: 12, q: [1, 2, -1] };
const carried: Picture = {
  entries: ["electric-potential", "potential-energy-difference-electric"], title: "Different charges, the same 12 volts", w: 360, h: 240, still: 0,
  alt: "Two levels, A at 0 volts and B at 12 volts. Three charges of 1, 2 and minus 1 coulomb have been brought from A to B. Bars show their energy at B: 12, 24 and minus 12 joules. Each energy divided by its charge gives 12 volts.",
  caption: "A and B are two places, drawn at the height of their potential, with A chosen as zero. Brought from A to B, each charge q changes its energy U by a different amount, shown by the bars. Divided by the charge, all three give the same 12 V, so the potential belongs to the place and not to the charge. A 12 V battery likewise gives 12 joules to every coulomb it moves.",
  draw() {
    const B = 36, A = 92, z = 164, k = 1.7, x0 = 72;
    let s = line(x0, B, 354, B, "pp-ground") + line(x0, A, 354, A, "pp-ground") + text(64, B + 5, `${sym("B")}: 12 V`, "end") + text(64, A + 5, `${sym("A")}: 0 V`, "end") + line(x0, z, 354, z, "pp-thin pp-dash") + text(64, z + 5, `${sym("U")} = 0`, "end") + span(82, A - 2, 82, B + 2, "") + text(76, 69, `Δ${sym("V")}`, "end");
    CARRIED.q.forEach((q, i) => {
      const x = 122 + 88 * i, U = q * CARRIED.V, h = Math.abs(U) * k, sign = q < 0 ? "−" : "", J = `${sign}${Math.abs(U)} J`, C = `${sign}${Math.abs(q)} C`;
      s += arrow(x, A, x, B + 13, "pp-line pp-dots", 8) + charge(x, B, q, q > 1 ? 11 : 8) + text(x, B - 15, q > 0 ? `+${C}` : C);
      s += box(x - 8, U > 0 ? z - h : z, 16, h, U > 0 ? "pp-area" : "pp-area-b") + box(x - 8, U > 0 ? z - h : z, 16, h, "pp-frame") + text(x + 14, z + (U > 0 ? -h / 2 : h / 2) + 6, J, "start");
      s += text(x, 212, `${J} / ${C}`, "middle", "pp-small") + text(x, 230, "= 12 V", "middle", "pp-small");
    });
    return s;
  },
};
const rod = (u: number): Pt => [70 * (1 - u) ** 2 + 2 * 12 * u * (1 - u) + 80 * u * u, 16 * (1 - u) ** 2 + 2 * 74 * u * (1 - u) + 152 * u * u];
const spread: Picture = {
  entries: ["potential-continuous-charge"], title: "Adding up the potential, piece by piece", w: 360, h: 184, still: 0,
  alt: "On the left a bent charged rod cut into ten pieces, with lines of different lengths from three of them to a point P. On the right a charged ring seen at a slant, with equal lines from four of its parts to a point P on its axis.",
  caption: "Cut the charge into very small parts dq. Each acts as a point charge and adds dq/(4πε₀r) to the potential V_P at P, and these are plain numbers without directions, so they are simply added. On the axis of a ring, seen here at a slant, every part is equally far from P (the cross marks), so the sum is the whole charge divided by 4πε₀r. The potential counts as zero very far away, and the charge does not reach out to infinity.",
  draw() {
    const P: Pt = [146, 34], side = (u: number, d: number): Pt => { const [a, b] = rod(u - 0.001), [c, e] = rod(u + 0.001), [x, y] = rod(u), L = Math.hypot(c - a, e - b); return [x - ((e - b) / L) * d, y + ((c - a) / L) * d]; };
    let s = "", on = "";
    for (let i = 0; i < 10; i++) {
      const pick = [1, 5, 8].includes(i), u = (i + 0.5) / 10, [x, y] = rod(u), edge = [...range(i / 10, (i + 1) / 10, 4).map((v) => side(v, 8)), ...range((i + 1) / 10, i / 10, 4).map((v) => side(v, -8))];
      s += area(edge, pick ? "pp-area-b" : "pp-block") + path([...edge, edge[0]], pick ? "pp-b" : "pp-line");
      on += mark(x, y, 1, 3.2);
      if (pick) s = line(x, y, ...P, "pp-c") + s;
    }
    s += on + text(rod(0.55)[0] - 14, rod(0.55)[1] + 6, `d${sym("q")}`, "end") + text(118, 92, sym("r")) + dot(...P, 4, "pp-a pp-full") + text(P[0] + 8, P[1] - 7, sym("V", "P")) + text(P[0] + 10, P[1] + 15, sym("P"));
    const cx = 276, cy = 140, Q: Pt = [cx, 44], at = (d: number, k = 1): Pt => [cx + 54 * k * Math.cos(d * DEG), cy - 16 * k * Math.sin(d * DEG)];
    s += line(192, 10, 192, 174, "pp-thin") + line(cx, 14, cx, 176, "pp-thin pp-dash") + path(range(0, 360, 72).map((d) => at(d)), "pp-line pp-thick");
    for (const d of [35, 145, 215, 325]) { const [x, y] = at(d), mx = (x + Q[0]) / 2, my = (y + Q[1]) / 2, L = Math.hypot(Q[0] - x, Q[1] - y), a = ((Q[1] - y) / L) * 5, b = ((Q[0] - x) / L) * 5; s += line(x, y, ...Q, "pp-c") + line(mx - a, my + b, mx + a, my - b, "pp-line") + dot(x, y, 5, "pp-b pp-full"); }
    for (const d of [0, 65, 90, 115, 180, 245, 270, 295]) { const [x, y] = at(d); s += dot(x, y, 6, "pp-nut") + mark(x, y, 1, 3.2); }
    return s + dot(...Q, 4, "pp-a pp-full") + text(cx + 10, 38, `${sym("V", "P")}`, "start") + text(cx - 10, 42, sym("P"), "end") + text(cx + 40, 88, sym("r"), "start") + text(cx + 22, 172, "ring", "start", "pp-small");
  },
};
export const BARS = [{ thick: 30, rho: 1 }, { thick: 60, rho: 1 }, { thick: 30, rho: 2 }];
const resist: Picture = {
  entries: ["resistivity"], title: "The same field in two materials", w: 360, h: 204, still: 0,
  alt: "Three bars of equal length with the same electric field. A thin and a thick bar of one material have equally long arrows for the current density. A third bar, hatched, is of a material with twice the resistivity, and its arrows are half as long.",
  caption: "The same electric field E pushes the charges along in all three bars. The first two are of one material, so the current density J, the current through each square metre of the cross-section, is the same in both. The hatched material has twice the resistivity ρ, so the same field drives only half the current density in it. This holds where J is proportional to E, as in metals at a steady temperature.",
  draw() {
    const x = 12, L = 196;
    let y = 42, s = text(x + L / 2, 16, `the same field ${sym("E")} in all three`) + arrow(x, 28, x + L, 28, "pp-a");
    BARS.forEach(({ thick, rho }, i) => {
      s += box(x, y, L, thick, rho > 1 ? "pp-nut" : "pp-block");
      if (rho > 1) for (let q = 0; q < L - thick + 1; q += 14) s += line(x + q, y + thick, x + q + thick, y, "pp-thin");
      for (let q = 5; q < thick; q += 10) s += arrow(x + L / 2 - 30, y + q, x + L / 2 - 30 + 60 / rho, y + q, "pp-b", 8);
      s += text(x + L + 12, y + thick / 2 - 4, `resistivity ${rho > 1 ? rho : ""}${sym("ρ")}`, "start") + text(x + L + 12, y + thick / 2 + 15, `current density ${sym("J")}${rho > 1 ? "/2" : ""}`, "start", "pp-small");
      y += thick + 16;
    });
    return s;
  },
};
/** Three devices: current in dots each second, and voltage in units of V. */
export const DEVICES = [{ I: 1, V: 1 }, { I: 2, V: 1 }, { I: 1, V: 2 }];
const fall: Picture = {
  entries: ["electric-power"], title: "Twice the current, or twice the voltage", w: 360, h: 218, still: 0.3, loop: 2,
  alt: "Three devices, with dots that come in on a higher level, drop through the device and leave on a lower one. The second device takes twice as many dots each second. In the third the drop is twice as high. Both have twice the power of the first.",
  caption: "Each dot is the same amount of charge passing through a device, drawn moving the way positive charge would flow. The height it drops is the voltage V, the energy that each coulomb hands over, and the current I is the charge that passes each second. Twice the current at the same voltage gives twice the power P, and so does the same current at twice the voltage. Current and voltage are taken at the same moment.",
  draw(t) {
    return DEVICES.map(({ I, V }, i) => {
      const x = 120 * i, b = 150, a = b - 54 * V, m = x + 46, pts: Pt[] = [[x + 5, a], [m, a], [m, b], [x + 114, b]], two = (k: number, s: string): string => (k > 1 ? `2${sym(s)}` : sym(s));
      return (i ? line(x, 10, x, 208, "pp-thin") : "") + box(m - 14, a - 10, 28, b - a + 20, "pp-nut") + path([[x + 5, a], [m, a]], "pp-line") + path([[m, b], [x + 114, b]], "pp-line") + line(m + 14, a, x + 90, a, "pp-thin pp-dash") + flow(pts, 36 * t, 36 / I, "pp-b") + span(x + 82, a, x + 82, b, "") + text(x + 90, (a + b) / 2 + 5, two(V, "V"), "start") + text(x + 60, 184, `current ${two(I, "I")}`) + text(x + 60, 206, `power ${two(I * V, "P")}`);
    }).join("");
  },
};
export const LEAK = { inside: 12, every: 0.5 }; // dots inside at the start, and seconds between two that leave
/** Dots left inside at time t when none comes in: the first leaves after a quarter of a second. */
export const leftIn = (t: number): number => LEAK.inside - Math.min(LEAK.inside, Math.max(0, Math.floor((t - 0.25) / LEAK.every) + 1));
const leaking: Picture = {
  entries: ["conservation-of-charge"], title: "Charge that leaves is missing inside", w: 360, h: 176, still: 2.5, loop: 6,
  alt: "Two closed dashed outlines with dots inside, and a bar beside each for the charge inside. On the left dots only leave, and the bar falls by one step for each. On the right a dot comes in for each one that leaves, and the bar stays at 12.",
  caption: "The dashed line is a closed surface that stays where it is, and the dots are equal positive charges. Left: every charge that crosses it on the way out lowers the charge Q inside by exactly that much. Right: as much flows in as out, and Q stays the same. The arrows dA point outwards, so a current density J out of the surface counts as positive, and the minus sign in the formula says that Q then falls.",
  draw(t) {
    const S = 84, cy = 82, gap = S / 4, v = gap / (3 * LEAK.every);
    return [0, 1].map((k) => {
      const x = 182 * k, l = x + 60, r = l + S, Q = k ? LEAK.inside : leftIn(t), J = (p: number): string => arrow(p, cy + 34, p + 24, cy + 34, "pp-a", 8);
      let s = `<rect x="${l}" y="${cy - S / 2}" width="${S}" height="${S}" rx="20" class="pp-dashed"/>`;
      [-20, 0, 20].forEach((dy, j) => { for (let i = -7; i < 4; i++) { const p = l + gap * (i + (2 * j + 1) / 6) + v * t; if ((i >= 0 || k) && p > x + 36 && p < x + 171) s += dot(p, cy + dy, 4.5, "pp-b pp-full"); } });
      s += arrow(r, cy - 34, r + 24, cy - 34, "pp-c", 8) + text(r + 13, cy - 42, `d${sym("A")}`, "middle", "pp-on") + J(r + 4) + text(r + 16, cy + 53, sym("J"));
      if (k) s += arrow(l, cy - 34, l - 24, cy - 34, "pp-c", 8) + text(l - 10, cy - 42, `d${sym("A")}`, "middle", "pp-on") + J(l - 28) + text(l - 16, cy + 53, sym("J")) + line(182, 8, 182, 168, "pp-thin");
      s += line(x + 6, cy + 42, x + 30, cy + 42, "pp-line") + box(x + 10, cy + 42 - 6 * Q, 16, 6 * Q, "pp-area-b") + box(x + 10, cy + 42 - 6 * Q, 16, 6 * Q, "pp-frame") + text(x + 18, cy + 35 - 6 * Q, String(Q)) + text(x + 18, cy + 60, sym("Q"));
      return s + text(x + 100, 164, k ? "as much in as out" : "only out", "middle", "pp-small");
    }).join("");
  },
};
export const CUT = { wire: 50, tilt: 60, uneven: [12, 24, 36, 24, 12] };
const slanted: Picture = {
  entries: ["current-from-current-density"], title: "The same current through any cut", w: 360, h: 180, still: 0,
  alt: "On the left a wire with an even flow and two cuts. The slanted cut is twice as long as the straight one, and the arrow at right angles to it makes 60 degrees with the flow. On the right a wire with an uneven flow, with longer arrows in the middle of the cut than near the edges.",
  caption: "Left: the slanted cut has twice the area A of the straight one, but only the part of the current density J that goes straight through it counts, and that is half. So the same current I passes through both. Right: where the flow is uneven, each small patch dA counts with the current density at its own place, and the patches are added up. J points the way positive charge flows, and an arrow dA stands at right angles to its patch.",
  draw() {
    const cy = 88, h = CUT.wire / 2, q = CUT.tilt * DEG, x1 = 34, x2 = 122, dx = h * Math.tan(q), B: Pt = [x2 + 36 * Math.cos(q), cy - 36 * Math.sin(q)];
    const tube = (a: number, b: number): string => box(a, cy - h, b - a, 2 * h, "pp-glass") + line(a, cy - h, b, cy - h, "pp-line") + line(a, cy + h, b, cy + h, "pp-line");
    let s = tube(6, 192);
    for (const y of [-19, -8, 8, 19]) s += arrow(10, cy + y, 190, cy + y, "pp-b pp-faint", 8);
    s += arrow(10, 48, 62, 48, "pp-a") + text(72, 53, sym("I")) + text(201, cy + 5, sym("J"), "middle", "pp-on");
    s += line(x1, cy - h, x1, cy + h, "pp-line pp-thick pp-dash") + arrow(x1, cy, x1 + 34, cy, "pp-c") + text(x1 + 46, cy + 5, `d${sym("A")}`, "middle", "pp-on") + line(x2 - dx, cy - h, x2 + dx, cy + h, "pp-line pp-thick pp-dash") + line(x2, cy, x2 + 40, cy, "pp-thin pp-dash") + arc(x2, cy, 20, 0, q, "pp-line") + arrow(x2, cy, ...B, "pp-c") + text(B[0] + 8, B[1] - 5, `d${sym("A")}`) + text(x2 + 38, cy - 9, "60°", "middle", "pp-on");
    s += text(x1 + 4, 136, `area ${sym("A")}`) + text(x1 + 4, 156, `all of ${sym("J")}`) + text(x2 + 14, 136, `area 2${sym("A")}`) + text(x2 + 14, 156, `half of ${sym("J")}`);
    const c = 252;
    s += line(214, 14, 214, 168, "pp-thin") + tube(222, 354) + line(c, cy - h, c, cy + h, "pp-line pp-thick");
    CUT.uneven.forEach((J, i) => { const y = cy + (i - 2) * 10; s += arrow(c, y, c + 2 * J, y, "pp-b", 8); });
    for (let i = 0; i <= 5; i++) s += line(c - 5, cy - h + 10 * i, c + 1, cy - h + 10 * i, "pp-line");
    return s + line(c, cy - 5, c, cy + 5, "pp-c pp-thick") + text(c - 8, cy + 5, `d${sym("A")}`, "end") + text(c + 82, cy + 5, sym("J"), "middle", "pp-on") + text(288, 136, "uneven flow") ;
  },
};

export const ELECTRICITY: Picture[] = [
  coulomb, superposition, inField, shapes, dipoleLines, dipoleTurn, flux, gauss, ball, conductor, letGo, hill, potentialMap, plates, capacitor, joined, stored, dielectric,
  drift, wires, twice, branches, junction, loopRule, inside, filling, emptying, coilGrowth,
  folded, gathered, carried, spread, resist, fall, leaking, slanted,
];
