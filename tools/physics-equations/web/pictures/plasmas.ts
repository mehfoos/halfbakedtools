// Plasmas, the gas between the stars, and the expanding universe.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

const TAU = 2 * Math.PI;
type P2 = [number, number];
/** Points spread evenly over a unit square, always the same ones. */
export const spread = (i: number): P2 => [(0.5 + i * 0.7548777) % 1, (0.5 + i * 0.5698403) % 1];
/** Many small upright crosses as one path: ions that stay put. */
const crosses = (pts: P2[], r = 3.5): string => `<path d="${pts.map(([x, y]) => `M${n(x - r)} ${n(y)}h${2 * r}M${n(x)} ${n(y - r)}v${2 * r}`).join("")}" class="pp-ring"/>`;
/** Marks for a field that points out of the page. */
const outward = (x: number, y: number): string => dot(x, y, 5, "pp-thin") + dot(x, y, 1.3, "pp-thin pp-head");
/** A point in space seen from the right and a little above, true to scale: x to the right, y up, z towards the reader. */
const view = (x: number, y: number, z: number): P2 => {
  const a = 32 * DEG, b = 20 * DEG, d = x * Math.sin(a) + z * Math.cos(a);
  return [x * Math.cos(a) - z * Math.sin(a), -(y * Math.cos(b) - d * Math.sin(b))];
};
/** A cube of side d with its middle at (cx, cy): the hidden edges are dotted. */
function cube(cx: number, cy: number, d: number, cls = "pp-line", hidden = true): string {
  const at = (x: number, y: number, z: number): P2 => { const [p, q] = view((x - 0.5) * d, (y - 0.5) * d, (z - 0.5) * d); return [cx + p, cy + q]; };
  const e = (a: [number, number, number], b: [number, number, number], c: string): string => line(...at(...a), ...at(...b), c);
  return (hidden ? e([0, 0, 0], [1, 0, 0], "pp-thin pp-dots") + e([0, 0, 0], [0, 1, 0], "pp-thin pp-dots") + e([0, 0, 0], [0, 0, 1], "pp-thin pp-dots") : "")
    + e([1, 0, 0], [1, 1, 0], cls) + e([1, 0, 0], [1, 0, 1], cls) + e([0, 1, 0], [1, 1, 0], cls) + e([0, 1, 0], [0, 1, 1], cls) + e([0, 0, 1], [1, 0, 1], cls) + e([0, 0, 1], [0, 1, 1], cls)
    + e([1, 1, 1], [0, 1, 1], cls) + e([1, 1, 1], [1, 0, 1], cls) + e([1, 1, 1], [1, 1, 0], cls);
}

// ---------- charges that act together ----------
/** Two plasmas, the second with four times the electrons: angular frequencies in radians a second of the drawing. */
export const SWING = [{ n: 1, w: TAU / 4 }, { n: 4, w: TAU / 2 }];
const swinging: Picture = {
  entries: ["plasma-frequency"], title: "Electrons that swing against the ions", w: 360, h: 208, still: 0, loop: 4,
  alt: "Two slabs of plasma. Crosses mark ions that stay in place, and dots mark electrons that swing to and fro together. The slab with four times as many electrons swings twice as fast.",
  caption: "Crosses are ions, dots are electrons. The electrons were all pushed to the right and let go: the bare ions on the left pull them back, they overshoot, and so they swing. With four times as many electrons in each cubic metre, they swing twice as fast. The ions are too heavy to follow, and the heat motion of the electrons is left out.",
  draw(t) {
    let s = "";
    SWING.forEach(({ n: k, w }, i) => {
      const x0 = 84, y0 = 16 + i * 98, W = 240, H = 78, m = Math.sqrt(k), d = 30 / m, shift = 14 * Math.cos(w * t), at = range(0, 8 * m - 1, 8 * m - 1).flatMap((c) => range(0, (H / 26) * m - 1, (H / 26) * m - 1).map((r): P2 => [x0 + (c + 0.3) * d, y0 + (r + 0.5) * (26 / m)]));
      s += box(x0, y0, W, H, "pp-frame") + box(x0 + shift, y0 - 5, W, H + 10, "pp-area-b") + crosses(at, k > 1 ? 2.5 : 3.5) + at.map(([x, y]) => dot(x + shift + 0.4 * d, y + 4 / m, k > 1 ? 2 : 2.8, "pp-b pp-full")).join("");
      s += text(38, y0 + H / 2 + 5, k > 1 ? `4${sym("n", "0")}` : sym("n", "0"));
    });
    return s;
  },
};
/** Share of the screening electrons inside u Debye lengths, for a weak potential e^(−u)/u. */
export const screened = (u: number): number => 1 - (1 + u) * Math.exp(-u);
const debyeRadius = (share: number): number => { let a = 0, b = 20; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (screened(m) < share) a = m; else b = m; } return a; };
const screening: Picture = {
  entries: ["debye-length"], title: "A charge hidden by the electrons around it", w: 360, h: 240, still: 0,
  alt: "Top: a positive charge with extra electrons gathered around it, thinning out with distance. Bottom: two falling curves of its potential. The one in a plasma falls much faster than the dashed one in empty space.",
  caption: "The dots are the extra electrons that gather round a positive charge, each at its true distance, on the right side only. They hide the charge. After one Debye length, only about a third of the potential V that it would have in empty space is left, and after three about a twentieth. This holds where the charge disturbs the electrons only a little.",
  draw() {
    const x0 = 36, L = 66, cy = 46, gy = 214, k = 36, top = 0.31;
    let s = "";
    for (let u = 1; u <= 4; u++) s += line(x0 + u * L, 14, x0 + u * L, gy, "pp-thin pp-dash") + text(x0 + u * L, gy + 17, `${u > 1 ? u : ""}${sym("λ", "D")}`);
    for (let i = 0; i < 26; i++) { const r = debyeRadius((i + 0.5) / 26) * L; if (r > 4.6 * L) continue; const a = Math.min(75 * DEG, Math.asin(Math.min(1, 34 / r))) * (2 * spread(i)[1] - 1); s += dot(x0 + r * Math.cos(a), cy - r * Math.sin(a), 2.8, "pp-b pp-full"); }
    s += dot(x0, cy, 10, "pp-nut") + line(x0 - 5, cy, x0 + 5, cy, "pp-a") + line(x0, cy - 5, x0, cy + 5, "pp-a");
    s += axes(x0, gy, 314, 122, "", sym("V")) + path(range(top, 4.6, 80).map((u) => [x0 + u * L, gy - k / u]), "pp-b pp-dash") + path(range(0.257, 4.6, 80).map((u) => [x0 + u * L, gy - (k * Math.exp(-u)) / u]), "pp-a");
    return s + text(x0 + 1.55 * L, gy - 40, "in empty space", "start", "pp-on");
  },
};
/** n points spread evenly through a ball of radius 1, seen from the front. */
const inBall = (k: number): P2[] => range(0, k - 1, k - 1).map((i) => { const r = Math.cbrt((i + 0.5) / k), z = 1 - (2 * i + 1) / k, j = (i * 7) % k, h = 1 - (2 * j + 1) / k, a = i * 2.4; return [r * Math.sqrt(1 - h * h) * Math.cos(a + z), r * h]; });
export const BALLS = [{ r: 44, k: 5 }, { r: 88, k: 40 }];
const ball: Picture = {
  entries: ["debye-number", "debye-length"], title: "Counting electrons in two balls", w: 360, h: 226, still: 0,
  alt: "Two balls with dots inside. The right one has twice the radius and holds 40 dots, the left one holds 5.",
  caption: "Both plasmas have the same number of electrons in each cubic metre, but the right one is four times as hot in kelvin. Its Debye length is twice as long, so its ball has eight times the volume and holds eight times as many electrons. In a real plasma the count N_D must be much larger than in this drawing for the charges to act together.",
  draw() {
    let s = "";
    BALLS.forEach(({ r, k }, i) => { const x = i ? 246 : 76, y = 100; s += dot(x, y, r, "pp-ring") + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.26}" fill="none" class="pp-thin pp-dash"/>` + inBall(k).map(([a, b]) => dot(x + a * r * 0.95, y + b * r * 0.95, 2.8, "pp-b pp-full")).join("") + arrow(x, y, x + r * Math.cos(35 * DEG), y - r * Math.sin(35 * DEG), "pp-a", 8) + text(x + r * 0.5 - 6, y - r * 0.5 - 1, i ? `2${sym("λ", "D")}` : sym("λ", "D"), "middle", "pp-on") + text(x, 212, `${sym("N", "D")} = ${k}`); });
    return s;
  },
};
/** Radius of the ball whose volume is that of a cube of side 1. */
export const SPACING = Math.cbrt(3 / (4 * Math.PI));
const ownBall: Picture = {
  entries: ["wigner-seitz-radius"], title: "The space that belongs to one particle", w: 360, h: 214, still: 0,
  alt: "Left: a cube of gas divided into eight small cubes with one particle in each. Right: one of the small cubes, enlarged, with a ball round its particle. The ball has the same volume as the small cube and bulges out through its sides.",
  caption: "Share the volume of the gas out evenly, so that each particle gets the same amount. Here each share is a small cube, drawn twice as large on the right. The radius a belongs to a ball with the volume of that cube. It is about 0.62 of the side of the cube.",
  draw() {
    const d = 108, cx = 88, cy = 106, bx = 262;
    let s = cube(cx, cy, d);
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const [p, q] = view((x * d) / 4, (y * d) / 4, (z * d) / 4); s += dot(cx + p, cy + q, 4, "pp-b pp-full"); }
    for (const [a, b] of [[[0, 0.5, -0.5], [0, 0.5, 0.5]], [[-0.5, 0.5, 0], [0.5, 0.5, 0]], [[0, 0.5, 0.5], [0, -0.5, 0.5]], [[-0.5, 0, 0.5], [0.5, 0, 0.5]], [[0.5, 0.5, 0], [0.5, -0.5, 0]], [[0.5, 0, -0.5], [0.5, 0, 0.5]]] as const) { const p = view(a[0] * d, a[1] * d, a[2] * d), q = view(b[0] * d, b[1] * d, b[2] * d); s += line(cx + p[0], cy + p[1], cx + q[0], cy + q[1], "pp-thin"); }
    const r = SPACING * d;
    return s + dot(bx, cy, r, "pp-area") + dot(bx, cy, r, "pp-ring") + cube(bx, cy, d) + arrow(bx, cy, bx + r * Math.cos(20 * DEG), cy + r * Math.sin(20 * DEG), "pp-a") + dot(bx, cy, 5, "pp-b pp-full") + text(bx + 26, cy + 28, sym("a"), "middle", "pp-on");
  },
};
const coupling: Picture = {
  entries: ["plasma-coupling-parameter"], title: "Electrical energy against heat", w: 360, h: 226, still: 0,
  alt: "A falling curve of the electrical energy of two neighbours against their distance, and a level line for the energy of their heat motion. For close neighbours the curve is twice as high as the line, for distant ones a third as high.",
  caption: "The curve is the electrical energy of two neighbouring charges of the same sign, and the level line is the energy of their heat motion. Γ is the first divided by the second. If neighbours are far apart, or hot, Γ is small and they fly almost freely. If they are close, or cold, they push each other about. Quantum effects are left out.",
  draw() {
    const x0 = 34, gy = 196, kT = 62, one = 96, at = (r: number): P2 => [x0 + r, gy - (kT * one) / r], bar = (r: number, label: string, dx: number): string => { const [x, y] = at(r); return line(x, gy, x, y, "pp-b") + dot(x, y, 5, "pp-b pp-full") + text(x + dx, y - 10, label, "start", "pp-on"); };
    return axes(x0, gy, 314, 178, "", "") + path(range(one / 2.75, 304, 70).map(at), "pp-a") + line(x0, gy - kT, x0 + 304, gy - kT, "pp-c pp-dash") + bar(one / 2, `${sym("Γ")} = 2`, 6) + bar(one * 3, `${sym("Γ")} = ⅓`, -44)
      + text(x0 + 200, gy - kT - 9, `${sym("k", "B")}${sym("T", "e")}`) + text(x0 + 6, 14, "energy", "start") + text(x0 + one / 2, gy + 19, sym("r")) + text(x0 + one * 3, gy + 19, sym("r")) + text(x0 + 170, gy + 19, "distance", "middle");
  },
};
/** Standing waves on a density that rises evenly from the edge: a wave at ω turns back at depth d, one at 2ω at 4d. */
export const DEPTH = 52;
function standing(k: number): P2[] {
  const K = 0.15, h = 0.5, end = 4.9 * DEPTH, curv = (x: number): number => K * K * (k * k - Math.max(0, x) / DEPTH);
  let y = 1e-9, last = 0.9e-9;
  const pts: P2[] = [[end, y]];
  for (let x = end; x > -96; x -= h) { const next = 2 * y - last - h * h * curv(x) * y; last = y; y = next; if (Math.round((x - end) / h) % 4 === 0) pts.push([x, y]); }
  const top = Math.max(...pts.map(([, v]) => Math.abs(v)));
  return pts.map(([x, v]) => [x, v / top]);
}
const STANDING = [standing(1), standing(2)];
const mirror: Picture = {
  entries: ["plasma-critical-density", "plasma-frequency"], title: "Where a plasma turns waves back", w: 360, h: 240, still: 0, loop: 4,
  alt: "Two waves enter a plasma whose density rises steadily to the right. The wave of lower frequency stops where the density is n c. The wave with twice the frequency goes on to a place where it is four times as large.",
  caption: "Radio waves come from the left and run into a plasma that gets steadily denser. A wave is turned back where the plasma's own frequency ω_p has risen to the frequency ω of the wave: the density there is the critical density n_c for that wave. At twice the frequency the wave gets to four times the density. Waves that go in and waves that come out form a standing pattern, shown for waves that go straight in, with no magnetic field.",
  draw(t) {
    const x0 = 98, gy = 218, slope = 56 / (4.8 * DEPTH), end = x0 + 4.8 * DEPTH;
    let s = area([[x0, gy], [end, gy], [end, gy - 56]], "pp-area-b") + line(x0, gy, end, gy - 56, "pp-b") + arrow(8, gy, 354, gy, "pp-thin", 7) + arrow(x0, gy, x0, gy - 68, "pp-thin", 7) + text(x0 - 8, gy - 48, "density", "end") + line(x0, 8, x0, 146, "pp-thin pp-dots");
    STANDING.forEach((w, i) => {
      const y = 38 + i * 70, m = i ? 4 : 1, x = x0 + m * DEPTH, f = Math.cos(((i ? 2 : 1) * TAU * t) / 4), cls = i ? "pp-c" : "pp-a";
      s += line(6, y, 350, y, "pp-thin") + path(w.map(([u, v]) => [x0 + u, y - 27 * v * f]), cls) + line(x, y - 28, x, gy, "pp-line pp-dash") + dot(x, gy - m * DEPTH * slope, 4, "pp-line pp-full") + text(x + (i ? -6 : 6), gy - m * DEPTH * slope + (i ? 22 : 16) - (i ? 40 : 34), i ? `${sym("n", "c")}(2${sym("ω")})` : `${sym("n", "c")}(${sym("ω")})`, i ? "end" : "start", "pp-on") + text(12, y - 22, i ? `2${sym("ω")}` : sym("ω"), "start", "pp-on");
    });
    return s;
  },
};

// ---------- one particle in a magnetic field ----------
export const HELIX = [{ B: 1, r: 34, w: TAU / 1.6 }, { B: 2, r: 17, w: TAU / 0.8 }];
const helix: Picture = {
  entries: ["gyrofrequency", "gyroradius-relativistic"], title: "Spiralling along the field", w: 360, h: 212, still: 2.9, loop: 4,
  alt: "Two particles spiral along magnetic field lines that point to the right. In the field that is twice as strong the spiral is half as wide and turns twice as often.",
  caption: "The two positive particles are alike and start with the same velocity, far below the speed of light. The part of it across the field makes them circle, and the part along the field carries them on. Twice the field makes the circle half as wide, and it takes half the time. The dotted parts lie behind the middle field line. We look from the side, and slightly from the front.",
  draw(t) {
    let s = "";
    HELIX.forEach(({ B, r, w }, i) => {
      const y0 = i ? 170 : 62, at = (u: number): P2 => { const a = w * u; return [30 + 74 * u + 0.2 * r * Math.sin(a), y0 - r * Math.cos(a)]; };
      for (const d of [-27 / B, 0, 27 / B]) s += arrow(8, y0 + d, 352, y0 + d, "pp-thin", 8);
      const half = Math.PI / w;
      for (let k = 0; k * half < t; k++) s += path(range(k * half, Math.min(t, (k + 1) * half), 14).map(at), k % 2 ? "pp-a" : "pp-a pp-dots");
      s += dot(...at(t), 6, "pp-b pp-full") + text(10, y0 - r - (i ? 14 : 8), i ? `2${sym("B")}` : sym("B"), "start", "pp-on");
    });
    return s;
  },
};
export const FAST = [0.6, 0.9, 0.98].map((v) => ({ v, r: v / Math.sqrt(1 - v * v) }));
const fast: Picture = {
  entries: ["gyroradius-relativistic"], title: "Near the speed of light, the circle swells", w: 360, h: 236, still: 0,
  alt: "Three circles that touch at the bottom, for the same particle at 0.6, 0.9 and 0.98 times the speed of light. The last is more than six times as wide as the first.",
  caption: "The same particle circles in the same field at three speeds. From 0.6c to 0.98c its speed grows by less than two thirds, but its circle becomes more than six times as wide. That is the work of the factor γ. All of the velocity is at right angles to the field.",
  draw() {
    const x = 122, y = 226, k = 21;
    return FAST.map(({ v, r }, i) => { const top = y - 2 * r * k; return dot(x, y - r * k, r * k, ["pp-c", "pp-b", "pp-a"][i]!) + line(x, top, 246, top, "pp-thin pp-dash") + text(252, top + 5, `${sym("V", "⊥")} = ${v}${sym("c")}`, "start"); }).join("") + dot(x, y, 3.5, "pp-line pp-full");
  },
};
/** Paths in a field out of the page. Lengths in drawing units, y up, one second of the drawing for t. */
export const DRIFT = 70;
export const cycloid = (t: number, w: number, side: number): P2 => [DRIFT * t - (DRIFT / w) * Math.sin(w * t), side * (DRIFT / w) * (1 - Math.cos(w * t))];
const crossed: Picture = {
  entries: ["exb-drift"], title: "Both charges drift the same way", w: 360, h: 214, still: 2.6, loop: 4,
  alt: "A positive and a negative particle move in an upward electric field and a magnetic field that points out of the page. Both hop along to the right. The positive one arches upwards, the lighter negative one downwards in smaller, quicker arches.",
  caption: "The electric field E points up and the magnetic field B, marked by the dotted rings, points out of the page. Both particles start from rest. E starts them off in opposite directions, and B bends their paths the opposite way too. So both end up drifting to the right with the speed E/B. The negative one has half the mass here, so its arches are half as large.",
  draw(t) {
    let s = vector(26, 126, 0, -44, "pp-c", sym("E"), 13) + outward(26, 160) + text(26, 186, sym("B"));
    for (let i = 0; i < 6; i++) for (const y of [20, 104, 196]) s += outward(76 + i * 52, y);
    for (const [y, w, side, cls, q] of [[88, TAU / 2, 1, "pp-a", "+"], [128, TAU, -1, "pp-b", "−"]] as const) {
      const at = (u: number): P2 => { const [a, b] = cycloid(u, w, side); return [58 + a, y - b]; };
      s += line(58, y, 350, y, "pp-thin pp-dash") + path(range(0, t, Math.max(2, Math.round(t * 30))).map(at), cls) + dot(...at(t), 8, "pp-nut") + text(at(t)[0], at(t)[1] + 5, q);
    }
    return s + arrow(150, 170, 214, 170, "pp-line") + text(182, 162, sym("v"));
  },
};
/** Centre of the circle, and the particle on it, under a steady force down with the field out of the page. */
const looping = (t: number, side: number): P2 => { const R = 25, w = TAU / 1, a = -side * w * t + Math.PI / 2; return [-side * 36 * t + R * Math.cos(a), R * Math.sin(a)]; };
const pushed: Picture = {
  entries: ["force-drift"], title: "A steady force makes charges drift sideways", w: 360, h: 226, still: 2.7, loop: 4,
  alt: "Two particles circle in a magnetic field that points out of the page while a force pulls both downwards. The positive one drifts to the left and the negative one to the right, and neither sinks.",
  caption: "The same force F pulls both particles down the page, and the field points out of it. Each moves a little faster in the lower half of its loop, so that half is wider, and the loops do not close. The particles circle in opposite senses, so they drift in opposite directions. Neither sinks: the drift is at right angles to the force.",
  draw(t) {
    let s = vector(26, 88, 0, 44, "pp-c", sym("F"), 13) + outward(26, 168) + text(26, 194, sym("B"));
    for (let i = 0; i < 6; i++) for (const y of [18, 113, 208]) s += outward(76 + i * 52, y);
    for (const [x, y, side, cls, q] of [[298, 64, 1, "pp-a", "+"], [104, 162, -1, "pp-b", "−"]] as const) {
      const at = (u: number): P2 => { const [a, b] = looping(u, side); return [x + a, y - b]; };
      s += path(range(0, t, Math.max(2, Math.round(t * 36))).map(at), cls) + dot(...at(t), 8, "pp-nut") + text(at(t)[0], at(t)[1] + 5, q) + arrow(side > 0 ? 116 : 290, y, side > 0 ? 76 : 330, y, "pp-line") + text(side > 0 ? 96 : 310, y - 9, sym("v"), "middle", "pp-on");
    }
    return s;
  },
};
const diamagnetic: Picture = {
  entries: ["diamagnetic-drift"], title: "A flow without anyone travelling", w: 360, h: 206, still: 0.3, loop: 3,
  alt: "Six small circles in an upper row and three in a lower row, with a particle going clockwise round each. Along the line between the rows, six arrows point left and three point right.",
  caption: "The magnetic field points out of the page, so all these positive particles circle clockwise. The pressure is higher at the top, where there are more of them. Along the dashed line, six pass to the left for every three that pass to the right. The gas as a whole flows to the left, although each circle stays where it is. Negative particles give a flow to the right.",
  draw(t) {
    const y = 104, r = 23, a = -(TAU * t) / 3;
    let s = line(8, y, 292, y, "pp-line pp-dash");
    const one = (x: number, cy: number, i: number): string => dot(x, cy, r, "pp-thin") + dot(x + r * Math.cos(a + i * 2.4), cy - r * Math.sin(a + i * 2.4), 5, "pp-a pp-full");
    for (let i = 0; i < 6; i++) s += one(32 + i * 48, y - r - 5, i) + arrow(43 + i * 48, y - 5, 21 + i * 48, y - 5, "pp-b", 8);
    for (let i = 0; i < 3; i++) s += one(56 + i * 96, y + r + 5, i + 6) + arrow(45 + i * 96, y + 5, 67 + i * 96, y + 5, "pp-c", 8);
    return s + arrow(326, 140, 326, 66, "pp-line") + text(326, 56, `${sym("p")}′`) + outward(326, 170) + text(326, 194, sym("B")) + arrow(190, 184, 120, 184, "pp-b pp-thick", 12) + text(200, 189, sym("v"), "start") + text(150, 33, "higher pressure", "middle", "pp-small");
  },
};
const hybrid: Picture = {
  entries: ["upper-hybrid-frequency"], title: "Two frequencies at right angles", w: 360, h: 186, still: 0,
  alt: "A triangle with a right angle. The two short sides are the gyrofrequency and the plasma frequency of the electrons, and the long side is the upper hybrid frequency.",
  caption: "Two pulls bring a displaced electron back: the magnetic field bends its path, and the ions attract it. The pulls add, and each goes as the square of its own frequency. So the frequencies add up as squares, like the short sides of a triangle with a right angle: the upper hybrid frequency is higher than either one, but lower than their plain sum. This is for electrons that swing across the magnetic field.",
  draw() {
    const x = 64, y = 148, a = 208, b = 112;
    return area([[x, y], [x + a, y], [x + a, y - b]]) + path([[x + a - 11, y], [x + a - 11, y - 11], [x + a, y - 11]], "pp-thin") + line(x, y, x + a, y, "pp-b") + line(x + a, y, x + a, y - b, "pp-c") + line(x, y, x + a, y - b, "pp-a pp-thick")
      + text(x + a / 2, y + 22, sym("ω", "ce")) + text(x + a + 10, y - b / 2 + 5, sym("ω", "pe"), "start") + text(x + a / 2 - 12, y - b / 2 - 12, sym("ω", "uh"), "end");
  },
};

// ---------- a plasma as a fluid ----------
const bump = (u: number, w: number): number => Math.exp(-((u / w) ** 2));
export const ALFVEN = [{ B: 1, v: 40 }, { B: 2, v: 80 }];
const alfven: Picture = {
  entries: ["alfven-speed"], title: "A kick that runs along the field lines", w: 360, h: 176, still: 2.4, loop: 3.8,
  alt: "Two bundles of magnetic field lines, each with a sideways bump running to the right along them. In the field that is twice as strong the bump is twice as far along.",
  caption: "The field lines behave like stretched strings, loaded with the mass of the plasma. A sideways kick runs along them at the Alfvén speed. Both plasmas have the same density, and the lower field is twice as strong, shown by twice as many lines, so the bump travels twice as fast. The dots are bits of plasma: they move sideways only. The bump is drawn large.",
  draw(t) {
    let s = "";
    ALFVEN.forEach(({ B, v }, i) => {
      const y0 = 54 + i * 84, k = 2 * B, gap = 40 / k, lift = (x: number): number => 14 * bump(x - 24 - v * t, 15);
      for (let j = 0; j < k; j++) { const y = y0 + (j - (k - 1) / 2) * gap; s += path(range(44, 350, 150).map((x) => [x, y - lift(x)]), "pp-ring") + arrow(340, y, 352, y, "pp-a", 7) + range(64, 324, 10).map((x) => dot(x, y - lift(x), 2.4, "pp-b pp-full")).join(""); }
      s += text(20, y0 + 5, B > 1 ? `2${sym("B")}` : sym("B")) + vector(48, y0 - 43, 26 * B, 0, "pp-a", sym("V", "A"), 15);
    });
    return s;
  },
};
/** Flow along the field past a post that kicks it once: speeds in drawing units a second. */
export const FLOW = { vA: 32, V: [16, 64] };
const carried: Picture = {
  entries: ["alfven-mach-number"], title: "Can a kick travel against the flow?", w: 360, h: 206, still: 1.6, loop: 2.4,
  alt: "Two plasma flows to the right along a field line, each kicked once at a marked post. In the slow flow, one bump moves upstream and one downstream. In the fast flow, both are carried downstream.",
  caption: "The plasma flows to the right along the field, and at the start the line is kicked at the dashed mark. Two bumps set off, one each way, at the Alfvén speed as seen from the plasma. At M_A = ½ one of them still gets upstream. At M_A = 2 the flow carries both away, and the plasma upstream never feels the kick. The bumps are drawn large.",
  draw(t) {
    const x0 = 150;
    let s = "";
    FLOW.V.forEach((V, i) => {
      const y = 72 + i * 100, h = (x: number): number => 17 * (bump(x - x0 - (V + FLOW.vA) * t, 14) + bump(x - x0 - (V - FLOW.vA) * t, 14));
      s += line(x0, y - 44, x0, y + 16, "pp-line pp-dash") + path(range(8, 352, 170).map((x) => [x, y - h(x)]), "pp-a") + range(-6, 11, 17).map((j) => { const x = x0 + 10 + j * 32 + ((V * t) % 32); return x > 8 && x < 352 ? dot(x, y - h(x), 3, "pp-b pp-full") : ""; }).join("");
      s += vector(12, y + 20, V * 0.9, 0, "pp-b", sym("V"), 12) + text(12, y - 36, `${sym("M", "A")} = ${i ? 2 : "½"}`, "start");
    });
    return s;
  },
};
/** Shares of gas pressure and field pressure on the two sides of a boundary at rest. */
export const SIDES = [{ gas: 0.75, field: 0.25 }, { gas: 0.25, field: 0.75 }];
const pressures: Picture = {
  entries: ["magnetic-pressure", "plasma-beta"], title: "Gas on one side, field on the other", w: 360, h: 230, still: 0,
  alt: "A boundary between two layers of plasma. Above it are many particles and few field lines, below it few particles and many field lines. Two bars of equal length show gas pressure and magnetic pressure in each layer.",
  caption: "The boundary between two layers of plasma at the same temperature stays at rest, because the pressures of gas and field add up to the same on both sides. Above, the gas has three quarters of it, so β is 3. Below, the field has three quarters, so β is ⅓. The field there is only √3 times as strong, because its pressure goes as B². The field lines run along the boundary.",
  draw() {
    let s = "";
    SIDES.forEach(({ gas, field }, i) => {
      const y = 12 + i * 104, H = 100, W = 176, gap = 12.5 / Math.sqrt(field), lines = Math.floor(H / gap + 0.5);
      for (let j = 0; j < lines; j++) s += arrow(10, y + H / 2 + (j - (lines - 1) / 2) * gap, 10 + W, y + H / 2 + (j - (lines - 1) / 2) * gap, "pp-a", 8);
      for (let j = 0; j < 56 * gas; j++) { const [a, b] = spread(j + 3); s += dot(16 + a * (W - 14), y + 6 + b * (H - 12), 2.8, "pp-b pp-full"); }
      const x = 206, L = 140, by = y + 30;
      s += box(x, by, L * gas, 24, "pp-area-b") + box(x + L * gas, by, L * field, 24, "pp-area") + box(x, by, L, 24, "pp-frame") + line(x + L * gas, by, x + L * gas, by + 24, "pp-line") + text(x + (L * gas) / 2, by + 17, "gas") + text(x + L * (gas + field / 2), by + 17, sym("p", "B")) + text(x + L / 2, by + 46, `${sym("β")} = ${i ? "⅓" : 3}`);
    });
    return s + line(4, 114, 352, 114, "pp-ground");
  },
};
/** A band of field carried the distance L by a flow, for two magnetic Reynolds numbers: its width at time u (0 to 1) of the trip. */
export const TRIP = { L: 214, start: 11, Rm: [1000, 50] };
export const bandWidth = (Rm: number, u: number): number => Math.sqrt(TRIP.start ** 2 + (2 * TRIP.L ** 2 * u) / Rm);
const slipping: Picture = {
  entries: ["magnetic-reynolds-number", "magnetic-diffusivity"], title: "A band of field carried along", w: 360, h: 234, still: 4, loop: 4,
  alt: "Two graphs of a narrow band of magnetic field carried to the right by a flow. At a magnetic Reynolds number of 1000 it stays narrow and high. At 50 it spreads out and becomes low.",
  caption: "Both bands of field ride with a plasma that moves over the same distance L at the same speed U. The upper plasma conducts well: its diffusivity η is small, and the band arrives only a third wider than it set out. In the lower one η is 20 times as large, and the field slips through the plasma and spreads. The total flux, the area under the curve, stays the same.",
  draw(t) {
    let s = "";
    TRIP.Rm.forEach((Rm, i) => {
      const y = 92 + i * 96, x0 = 46, u = t / 4, x = x0 + TRIP.L * u, prof = (c: number, w: number): P2[] => range(4, 350, 170).map((q) => [q, y - ((72 * TRIP.start) / w) * Math.exp(-((q - c) ** 2) / (2 * w * w))]);
      s += path(prof(x0, TRIP.start), "pp-thin pp-dash") + area([[4, y], ...prof(x, bandWidth(Rm, u)), [350, y]]) + path(prof(x, bandWidth(Rm, u)), "pp-a") + line(4, y, 350, y, "pp-line") + text(350, y - 62, `Rm = ${Rm}`, "end") + (i ? "" : arrow(300, y - 44, 350, y - 44, "pp-b") + text(325, y - 24, sym("U")));
    });
    return s + span(46, 204, 46 + TRIP.L, 204, sym("L"));
  },
};
/** Squeeze of a patch of fluid, the same share in each direction: 1 at the start, ½ at the tightest. */
export const squeeze = (t: number): P2 => { const u = (1 - Math.cos((TAU * t) / 5)) / 2; return [1 - 0.5 * u, 1 - 0.25 * u]; };
const frozen: Picture = {
  entries: ["flux-freezing"], title: "Field lines caught in a fluid", w: 360, h: 206, still: 2.5, loop: 5,
  alt: "A patch of fluid with sixteen field lines pointing out of the page is squeezed and let go. The lines move closer together with the fluid. Bars show the area falling, the field rising and the flux staying the same.",
  caption: "A patch of fluid is seen along the field, and each ring marks a field line that points towards you. When the patch is squeezed, the lines come along with it. The area A shrinks and the field B grows in the same proportion, so the flux Φ through the patch stays the same. This needs a very well conducting fluid.",
  draw(t) {
    const [a, b] = squeeze(t), cx = 100, cy = 96, d = 160, W = d * a, H = d * b, bx = 214, g = 178, u = 58;
    let s = box(cx - W / 2, cy - H / 2, W, H, "pp-water") + box(cx - W / 2, cy - H / 2, W, H, "pp-frame");
    for (let i = 0; i < 16; i++) s += dot(cx + (((i % 4) - 1.5) * W) / 4, cy + ((Math.floor(i / 4) - 1.5) * H) / 4, 6, "pp-a") + dot(cx + (((i % 4) - 1.5) * W) / 4, cy + ((Math.floor(i / 4) - 1.5) * H) / 4, 1.8, "pp-a pp-full");
    [[a * b, "A", "pp-water"], [1 / (a * b), "B", "pp-area"], [1, "Φ", "pp-area-b"]].forEach(([v, l, cls], i) => { const x = bx + i * 46, h = u * (v as number); s += box(x, g - h, 32, h, cls as string) + box(x, g - h, 32, h, "pp-frame") + text(x + 16, g + 18, sym(l as string)); });
    return s + line(206, g, 348, g, "pp-line") + line(206, g - u, 348, g - u, "pp-thin pp-dash");
  },
};

// ---------- collisions ----------
/** Rings round a passing particle, each twice as wide as the last: how many it passes, and the square of each small turn. */
export const RINGS = [1, 2, 3].map((k) => ({ inner: 13.5 * 2 ** (k - 1), outer: 13.5 * 2 ** k, count: 3 * 4 ** (k - 1), turn2: 4 ** (1 - k) }));
const rings: Picture = {
  entries: ["coulomb-logarithm", "plasma-collision-frequency"], title: "Why far encounters count as much as near ones", w: 360, h: 232, still: 0,
  alt: "Three rings around a centre, each twice as wide as the one inside it, holding 3, 12 and 48 particles. Beside them: 3 times 1, 12 times a quarter and 48 times a sixteenth, which are all equal to 3.",
  caption: "A particle flies into the page at the centre, almost straight on. Each ring is twice as wide as the one inside it and holds four times as many others. At twice the distance, each of them turns the particle by only half the angle. The turns point in all directions, so they add up as squares, and each ring counts the same. What matters is how often b_min, the radius of the white disc, can be doubled before b_max, the outer circle, is reached, and that is a logarithm.",
  draw() {
    const cx = 118, cy = 116;
    let s = area(range(0, TAU, 60).map((a): P2 => [cx + RINGS[2]!.outer * Math.cos(a), cy + RINGS[2]!.outer * Math.sin(a)])) + dot(cx, cy, RINGS[0]!.inner, "pp-nut");
    RINGS.forEach(({ inner, outer, count, turn2 }, k) => {
      s += dot(cx, cy, outer, "pp-ring");
      for (let i = 0; i < count; i++) { const r = Math.sqrt(inner ** 2 + (outer ** 2 - inner ** 2) * (0.2 + 0.6 * ((i * 0.618) % 1))), a = (TAU * (i + 0.5)) / count + 0.5 + k; s += dot(cx + r * Math.cos(a), cy + r * Math.sin(a), 2.6, "pp-b pp-full"); }
      const ly = 196 - k * 62, e = Math.asin((cy - ly) / outer) || 0, ex = Math.abs(cy - ly) < outer ? cx + outer * Math.cos(e) : cx + outer * 0.6;
      s += line(ex, Math.abs(cy - ly) < outer ? ly : cy + outer * 0.8, 240, ly, "pp-thin") + text(246, ly + 5, `${count} × ${["1", "¼", "¹⁄₁₆"][k]} = ${count * turn2}`, "start");
    });
    return s + line(cx - 5, cy - 5, cx + 5, cy + 5, "pp-a") + line(cx - 5, cy + 5, cx + 5, cy - 5, "pp-a") + text(240, 30, "number × turn²", "start", "pp-small");
  },
};
/** Zigzag of a particle inside a box of side 1, with free paths of the mean length given. The seed keeps it inside. */
export function wander(mean: number, steps: number, seed: number): P2[] {
  const rnd = (i: number): number => { const v = Math.sin((i + seed) * 127.1) * 43758.5453; return v - Math.floor(v); };
  const free = range(1, steps, steps - 1).map((i) => -Math.log(1 - 0.98 * rnd(2 * i))), k = (mean * steps) / free.reduce((a, b) => a + b, 0), pts: P2[] = [[0.5, 0.5]];
  free.forEach((f, i) => { const [x, y] = pts.at(-1)!; let a = TAU * rnd(2 * i + 1); for (let j = 0; j < 40; j++, a += 2.4) { const p = x + f * k * Math.cos(a), q = y + f * k * Math.sin(a); if (p > 0.03 && p < 0.97 && q > 0.03 && q < 0.97) { pts.push([p, q]); return; } } pts.push([x, y]); });
  return pts;
}
const knudsen: Picture = {
  entries: ["knudsen-number"], title: "Many collisions on the way, or hardly any", w: 360, h: 212, still: 0,
  alt: "Two boxes of equal size. In the left one a particle zigzags in many short steps. In the right one particles fly straight from wall to wall, and only one of five changes direction on the way.",
  caption: "Left: the mean free path is a tenth of the size of the box, and the particle collides again and again before it gets anywhere. Right: it is four times the size of the box. Most particles cross without meeting another one, and only one of the five drawn here collides on its way.",
  draw() {
    const d = 156, y = 14, a = 14, b = 190, W = wander(0.1, 60, 5);
    let s = box(a, y, d, d, "pp-frame") + box(b, y, d, d, "pp-frame") + path(W.map(([p, q]) => [a + p * d, y + q * d]), "pp-a") + dot(a + W[0]![0] * d, y + W[0]![1] * d, 4, "pp-c pp-full") + arrow(a + W.at(-2)![0] * d, y + W.at(-2)![1] * d, a + W.at(-1)![0] * d, y + W.at(-1)![1] * d, "pp-a", 9);
    for (const l of [[[0, 0.16], [1, 0.3]], [[0, 0.44], [1, 0.12]], [[0, 0.56], [0.42, 0.64], [1, 0.46]], [[0, 0.78], [1, 0.72]], [[0, 0.92], [1, 0.86]]] as P2[][]) { const p = l.map(([u, v]): P2 => [b + u * d, y + v * d]); s += path(p, "pp-a") + arrow(...p.at(-2)!, ...p.at(-1)!, "pp-a", 9) + (p.length > 2 ? dot(...p[1]!, 4, "pp-b pp-full") : ""); }
    return s + text(a + d / 2, 194, `${sym("λ", "mfp")} = 0.1${sym("L")}`) + text(b + d / 2, 194, `${sym("λ", "mfp")} = 4${sym("L")}`);
  },
};

// ---------- gas between the stars ----------
/** Ripples in a gas with its own gravity: wavelength in Jeans lengths, and ω² in units of 4πGρ₀. */
export const RIPPLES = [0.5, 4 / 3].map((l) => ({ l, w2: 1 / l ** 2 - 1 }));
const rippleSize = (w2: number, u: number): number => 0.14 * (w2 > 0 ? Math.cos(Math.sqrt(w2) * u) : Math.cosh(Math.sqrt(-w2) * u));
const jeans: Picture = {
  entries: ["jeans-dispersion-relation", "jeans-length"], title: "A short ripple swings, a long one grows", w: 360, h: 240, still: 3.5, loop: 4,
  alt: "Two layers of gas drawn as rows of thin lines, each with a curve of its density. The short ripple swings between dense and thin. The long ripple grows faster and faster, and its gas gathers in clumps.",
  caption: "Each thin line is a slice of gas, and the curve above shows how dense the gas is. Both ripples start equally small. The upper one is half a Jeans length long: pressure wins and it swings. The lower one is longer than the Jeans length: gravity wins, and the dense parts gather more and more gas. The ripples are drawn larger than the small ones that the formula is for.",
  draw(t) {
    const u = (t / 4) * (TAU / Math.sqrt(RIPPLES[0]!.w2)), LJ = 126, x0 = 12, W = 336;
    let s = "";
    RIPPLES.forEach(({ l, w2 }, i) => {
      const y = i ? 152 : 46, A = rippleSize(w2, u), k = TAU / (l * LJ), at = (x: number): number => A * Math.cos(k * (x - x0 - W / 2));
      s += line(x0, y, x0 + W, y, "pp-thin pp-dash") + path(range(x0, x0 + W, 120).map((x) => [x, y - 40 * at(x)]), i ? "pp-b" : "pp-a");
      s += `<path d="${range(x0, x0 + W, 84).map((x) => { const q = x - (A / k) * Math.sin(k * (x - x0 - W / 2)); return q >= x0 - 1 && q <= x0 + W + 1 ? `M${n(q)} ${y + (i ? 36 : 14)}v26` : ""; }).join("")}" class="${i ? "pp-line" : "pp-ring"}"/>`;
    });
    return s + span(117, 110, 117 + LJ, 110, "") + text(117 + LJ + 10, 115, sym("λ", "J"), "start") + text(108, 115, "Jeans length", "end", "pp-small") + text(x0, 16, "short ripple", "start", "pp-small pp-on") + text(x0, 232, "long ripple", "start", "pp-small");
  },
};
const jeansCube: Picture = {
  entries: ["jeans-mass"], title: "Where the factor one eighth comes from", w: 360, h: 226, still: 0,
  alt: "A cube with sides of one Jeans length, cut into eight equal cubes. One of them, with sides of half a Jeans length, is shaded.",
  caption: "The large cube has sides of one Jeans length. The shaded one has sides of half that length, so it holds one eighth of the volume, and the gas in it is the Jeans mass. A clump of this size is only a rough guide. Other shapes give other factors.",
  draw() {
    const d = 138, cx = 150, cy = 110, q = d / 4, p = (x: number, y: number, z: number): P2 => { const [a, b] = view(x * d, y * d, z * d); return [cx + a, cy + b]; };
    const [sx, sy] = view(q, q, q);
    let s = cube(cx, cy, d);
    s += area([p(0, 0.5, 0), p(0.5, 0.5, 0), p(0.5, 0.5, 0.5), p(0, 0.5, 0.5)], "pp-area-b") + area([p(0, 0, 0.5), p(0.5, 0, 0.5), p(0.5, 0.5, 0.5), p(0, 0.5, 0.5)], "pp-area-b") + area([p(0.5, 0, 0), p(0.5, 0, 0.5), p(0.5, 0.5, 0.5), p(0.5, 0.5, 0)], "pp-area-b") + cube(cx + sx, cy + sy, d / 2, "pp-b", false);
    const a = p(-0.5, -0.5, 0.5), b = p(0.5, -0.5, 0.5), m = p(0.25, 0.25, 0.5);
    return s + text((a[0] + b[0]) / 2 - 6, (a[1] + b[1]) / 2 + 22, sym("λ", "J")) + text(m[0], m[1] + 6, sym("M", "J"), "middle", "pp-on") + arrow(268, 60, p(0.5, 0.25, 0.1)[0] + 3, p(0.5, 0.25, 0.1)[1], "pp-thin", 7) + text(272, 62, `side ½${sym("λ", "J")}`, "start");
  },
};
/** Distance of a shell in free fall from rest, as a share of its start, at the share u of the free-fall time. */
export function fallen(u: number): number {
  let a = 0, b = Math.PI / 2;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m + Math.sin(2 * m) / 2 < (Math.PI / 2) * u) a = m; else b = m; }
  return Math.cos(a) ** 2;
}
const collapse: Picture = {
  entries: ["free-fall-time", "infall-speed", "dynamical-time-star"], title: "All shells arrive together", w: 360, h: 224, still: 2.9, loop: 4,
  alt: "Left: a ball of gas with three shells that shrink towards the centre. Right: three curves of distance against time that start at different heights, bend down more and more steeply, and meet at zero at the free-fall time.",
  caption: "An even ball of gas starts from rest and nothing holds it up. Every shell falls slowly at first and then faster and faster: the arrows show the speed of the outer shell. A shell further out has more mass inside it, by just enough that all shells reach the centre at the same moment, the free-fall time. It depends only on the density ρ at the start: it is about half of 1/√(Gρ), the dynamical time. The pressure of the gas, which would slow the end of the fall, is left out.",
  draw(t) {
    const u = Math.min(1, t / 3.6), f = fallen(u), cx = 94, cy = 104, x0 = 212, gy = 190, W = 118, shells = [[90, "pp-a"], [60, "pp-b pp-dash"], [30, "pp-c pp-dots"]] as const;
    let s = (u < 1 ? dot(cx, cy, 90 * f, "pp-area") : "") + axes(x0, gy, 142, 172, sym("t"), sym("r")) + line(x0 + W, gy, x0 + W, 24, "pp-thin pp-dash") + text(x0 + W - 10, 18, sym("t", "ff"), "start");
    for (const [r, cls] of shells) s += (r * f > 1 ? dot(cx, cy, r * f, cls) : "") + path(range(0, 1, 60).map((q) => [x0 + q * W, gy - 1.6 * r * fallen(q)]), cls) + dot(x0 + u * W, gy - 1.6 * r * f, 4.5, `${cls.split(" ")[0]} pp-full`);
    for (let i = 0; i < 4; i++) { const a = 45 * DEG + (i * Math.PI) / 2, v = f > 0.3 && u > 0.02 ? 15 * Math.sqrt(1 / f - 1) : 0; if (v > 6) s += vector(cx + 90 * f * Math.cos(a), cy - 90 * f * Math.sin(a), -v * Math.cos(a), v * Math.sin(a), "pp-line"); }
    return s + dot(cx, cy, 3, "pp-line pp-full");
  },
};
/** Two bubbles round the same kind of star: density in units of the first, and the radius that goes as n^(−2/3). */
export const BUBBLES = [1, 8].map((d) => ({ d, r: 88 * d ** (-2 / 3) }));
const bubbles: Picture = {
  entries: ["stromgren-radius"], title: "The same star in thin and in dense gas", w: 360, h: 226, still: 0,
  alt: "Two equal stars, each in a bubble of ionised gas. In gas that is eight times as dense, the bubble has only a quarter of the radius.",
  caption: "Both stars send out the same number of photons that can split hydrogen (arrows), and the bubbles have settled but have not yet begun to expand. The dots are whole hydrogen atoms; in the shaded bubble the gas is just as dense, but it is split into electrons and protons. These keep finding each other again, and the star has to split them anew. In gas eight times as dense they meet far more often, so the light is used up after a quarter of the distance.",
  draw() {
    let s = box(4, 6, 200, 188, "pp-frame") + box(212, 6, 144, 188, "pp-frame");
    BUBBLES.forEach(({ d, r }, i) => {
      const x = i ? 284 : 104, y = 100, w = i ? 72 : 100, k = i ? 230 : 40;
      for (let j = 0; j < k; j++) { const [a, b] = spread(j), px = x - w + 5 + a * (2 * w - 10), py = 11 + b * 178, q = Math.hypot(px - x, py - y); if (q > r + 3 && !(i && Math.abs(px - 326) < 18 && Math.abs(py - 141) < 13)) s += dot(px, py, 1.7, "pp-line pp-full"); }
      s += dot(x, y, r, "pp-area-b") + dot(x, y, r, "pp-b");
      for (let j = 0; j < 8; j++) { const a = ((j + 0.5) * TAU) / 8; if (!(j === 0 && !i)) s += arrow(x + 9 * Math.cos(a), y - 9 * Math.sin(a), x + (r - 2) * Math.cos(a), y - (r - 2) * Math.sin(a), "pp-line", i ? 5 : 8); }
      s += dot(x, y, 7, "pp-a pp-full") + text(x, 214, i ? "8 times as dense" : "thin gas");
    });
    return s + arrow(104, 100, 104 + 88 * Math.cos(22.5 * DEG), 100 - 88 * Math.sin(22.5 * DEG), "pp-c") + text(150, 75, sym("r", "i"), "middle", "pp-on") + line(284 + 22, 100, 326, 130, "pp-thin") + text(326, 146, `¼${sym("r", "i")}`, "middle", "pp-on");
  },
};
/** Rings of a gas disc whose times for one turn are 1, 1/2, 1/3 and 1/4: Kepler's third law gives the radii. */
export const DISC = [1, 2, 3, 4].map((m) => ({ m, r: 104 * m ** (-2 / 3) }));
const disc: Picture = {
  entries: ["disc-accretion-rate", "alpha-viscosity"], title: "Rings that rub", w: 360, h: 236, still: 0.6, loop: 8,
  alt: "Four rings of gas turn round a star, the inner ones faster. Between two rings, one short arrow points along the turn and one against it. Dashed arrows point inwards, towards the star. An arrow shows that the rings turn anticlockwise.",
  caption: "The inner rings go round faster than the outer ones, as planets do. Where two rings rub, friction holds the inner gas back and pushes the outer gas on. The inner gas loses angular momentum, so it slowly sinks towards the star. That is the flow Ṁ. In a real disc this drift is far slower than the turning, and the disc has no gaps between its rings.",
  draw(t) {
    const cx = 122, cy = 118;
    let s = "";
    for (const { m, r } of DISC) { s += dot(cx, cy, r, "pp-thin"); for (let j = 0; j < 4; j++) { const a = (TAU * m * t) / 8 + (j * Math.PI) / 2; s += dot(cx + r * Math.cos(a), cy - r * Math.sin(a), 5, j ? "pp-ring" : "pp-a pp-full"); } }
    const [o, p] = [DISC[0]!.r, DISC[1]!.r];
    for (const a of [205, 335]) s += arrow(cx + (o - 5) * Math.cos(a * DEG), cy - (o - 5) * Math.sin(a * DEG), cx + (p + 6) * Math.cos(a * DEG), cy - (p + 6) * Math.sin(a * DEG), "pp-b pp-dash", 9);
    s += arrow(cx + 14, cy - p - 9, cx + 46, cy - p - 4, "pp-c") + arrow(cx + 4, cy - o + 11, cx - 30, cy - o + 14, "pp-c");
    return s + arrow(cx + 114 * Math.cos(230 * DEG), cy - 114 * Math.sin(230 * DEG), cx + 114 * Math.cos(250 * DEG), cy - 114 * Math.sin(250 * DEG), "pp-line", 8) + text(cx - 78, cy + 112, "turn", "end", "pp-small") + dot(cx, cy, 11, "pp-block") + line(cx + 47, cy - p - 6, 244, 34, "pp-thin") + text(248, 38, "friction", "start") + line(cx + (o - 12) * Math.cos(335 * DEG), cy - (o - 12) * Math.sin(335 * DEG) - 6, 244, 146, "pp-thin") + text(248, 151, `${sym("M\u0307")} inwards`, "start");
  },
};
const landing: Picture = {
  entries: ["accretion-luminosity"], title: "A smaller star, a deeper fall", w: 360, h: 236, still: 0,
  alt: "Above a line, two stars of the same mass, one with a third of the radius of the other. Below, a curve of the energy lost against distance dips ever deeper near the centre. The fall to the small star's surface is three times as deep.",
  caption: "Both stars have the same mass M, and gas falls to them from far away. The curve shows, downwards, how much potential energy a piece of gas of mass m has lost on the way. The fall stops at the surface. On the star with a third of the radius it has fallen three times as deep, so each kilogram can give three times as much heat and light.",
  draw() {
    const x0 = 74, y = 92, R = 84, D = 44, at = (r: number): P2 => [x0 + r, y + (D * R) / r];
    let s = "";
    for (const [r, cls] of [[R, "pp-water"], [R / 3, "pp-block"]] as const) s += area([[x0, y], ...range(0, 90, 24).map((a): P2 => [x0 + r * Math.cos(a * DEG), y - r * Math.sin(a * DEG)])], cls);
    s += arc(x0, y, R, 0, 90 * DEG, "pp-line") + arrow(x0, y, 352, y, "pp-thin", 7) + arrow(x0, y, x0, 232, "pp-thin", 7) + path(range(R / 3, 270, 90).map(at), "pp-a");
    for (const [r, l, g] of [[R, `${sym("R")}`, "GMm/R"], [R / 3, `⅓${sym("R")}`, "3GMm/R"]] as const) { const [px, py] = at(r); s += arrow(px, y + 1, px, py, "pp-b") + dot(px, py, 4.5, "pp-b pp-full") + text(px + (r === R ? 4 : 18), y - 8, l, r === R ? "start" : "start") + text(px + 10, py + (r === R ? 20 : 6), g.replace(/[A-Z]|m/g, (c) => sym(c)), "start", "pp-on"); }
    return s + text(350, y - 8, "distance", "end", "pp-small") + text(x0 - 6, 202, "energy", "end", "pp-small") + text(x0 - 6, 218, "lost", "end", "pp-small") + text(350, y - 52, "gas from far away", "end", "pp-small") + arrow(346, y - 40, 276, y - 40, "pp-c");
  },
};
/** The limit of a very strong shock in a gas of single atoms, γ = 5/3. */
export const SQUEEZED = (5 / 3 + 1) / (5 / 3 - 1);
const shock: Picture = {
  entries: ["shock-density-ratio", "strong-shock-temperature"], title: "Gas running into a shock", w: 360, h: 206, still: 0, loop: 4,
  alt: "Dots stream from the left into a line. Behind the line they move at a quarter of the speed, jitter, and lie four times as close together.",
  caption: "We ride along with a very strong shock, the dashed line. Gas of single atoms rushes in from the left and is braked to a quarter of its speed, so it piles up to four times the density ρ₀. That is the most a shock can do, unless the gas gives off light. The motion that is lost turns into heat, shown by the jitter. The jitter is not to scale.",
  draw(t) {
    const x0 = 206, v = 60, start = 200 / v, T = 12, N = 156, p = N / 3;
    let s = "";
    for (let i = 0; i < N; i++) {
      const age = ((i * T) / N + t) % T, back = age - start, y = 30 + 136 * ((0.5 + (i % p) * 0.618034) % 1), g = TAU * t * 1.25, j = back > 0 ? Math.min(1, back * 4) * 2.2 : 0;
      s += dot((back < 0 ? x0 + v * back : x0 + (v / SQUEEZED) * back) + j * Math.sin(g + i * 1.9), y + j * Math.cos(g + i * 2.7), 2.6, back < 0 ? "pp-a pp-full" : "pp-b pp-full");
    }
    return s + line(x0, 22, x0, 176, "pp-ground pp-dash") + arrow(60, 14, 140, 14, "pp-a") + text(150, 19, sym("v", "shock"), "start") + arrow(236, 14, 256, 14, "pp-b", 8) + text(262, 19, `¼${sym("v", "shock")}`, "start") + text(104, 196, sym("ρ", "0")) + text(284, 196, `${sym("ρ", "1")} = 4${sym("ρ", "0")}`);
  },
};
/** Stars born in steps of a factor of two in mass, for every 100 in the first step, with the exponent −1.3. */
export const BORN = [0, 1, 2, 3].map((k) => ({ from: 2 ** k, count: Math.round(100 * 2 ** (-1.3 * k)) }));
const births: Picture = {
  entries: ["stellar-mass-function-power-law"], title: "For every hundred light stars", w: 360, h: 206, still: 0,
  alt: "Four rows of dots for stars of 1 to 2, 2 to 4, 4 to 8 and 8 to 16 solar masses. The rows hold 100, 41, 16 and 7 dots.",
  caption: "For every 100 stars born with 1 to 2 times the mass of the Sun, there are about 41 with 2 to 4 times, 16 with 4 to 8 times and 7 with 8 to 16 times. Each step doubles the mass and cuts the number to about four tenths. This uses the exponent −1.3, measured near the Sun. The sizes of the dots are not to scale.",
  draw() {
    let s = text(8, 18, "solar masses", "start", "pp-small");
    BORN.forEach(({ from, count }, k) => {
      const y = [48, 106, 146, 180][k]!, r = 2.6 + k * 1.2, d = 8.6 + k * 2.4, per = 25, rows = Math.ceil(count / per);
      s += text(8, y + 5, `${from} to ${2 * from}`, "start") + text(352, y + 5, String(count), "end");
      for (let i = 0; i < count; i++) s += dot(82 + (i % per) * Math.min(d, 9.6), y + (Math.floor(i / per) - (rows - 1) / 2) * 11, k > 1 ? 3.8 : r, ["pp-b", "pp-c", "pp-a", "pp-line"][k]! + " pp-full");
    });
    return s;
  },
};
const widths: Picture = {
  entries: ["thermal-line-width"], title: "The same line from cool and from hot gas", w: 360, h: 232, still: 0,
  alt: "Two bell-shaped curves of light against frequency, with the same middle. The one from gas four times as hot is twice as wide and half as high.",
  caption: "Molecules that fly towards us are seen at a higher frequency, and those that fly away at a lower one. Gas that is four times as hot in kelvin has molecules that are twice as fast, so the line is twice as wide. Both gases give off the same amount of light here, so the areas are equal. Other motions of the gas would widen the line further.",
  draw() {
    const x = 180, y = 194, sg = 26, H = 150, g = (w: number): P2[] => range(8, 346, 130).map((q) => [q, y - ((H * sg) / w) * Math.exp(-((q - x) ** 2) / (2 * w * w))]), k = Math.exp(-0.5);
    return area([[8, y], ...g(2 * sg), [346, y]], "pp-area-b") + path(g(2 * sg), "pp-b pp-dash") + path(g(sg), "pp-a") + arrow(8, y, 354, y, "pp-thin", 7) + line(x, y, x, 34, "pp-thin pp-dash")
      + arrow(x, y - H * k, x + sg, y - H * k, "pp-a", 8) + text(x + sg + 8, y - H * k + 1, sym("σ", "ν"), "start") + arrow(x, y - (H * k) / 2, x + 2 * sg, y - (H * k) / 2, "pp-b", 8) + text(x + 2 * sg + 9, y - (H * k) / 2 - 1, `2${sym("σ", "ν")}`, "start")
      + text(x - 34, y - 118, sym("T"), "end") + text(x - 78, y - 38, `4${sym("T")}`, "end") + text(x, y + 20, sym("ν", "0")) + text(350, y + 20, "frequency", "end", "pp-small");
  },
};

// ---------- the expanding universe ----------
/** Lines of hydrogen, in nanometres, and the redshift of the drawing. */
export const LINES = { at: [410, 434, 486, 656], z: 0.1 };
const spectra: Picture = {
  entries: ["redshift"], title: "The same pattern, stretched", w: 360, h: 206, still: 0,
  alt: "Two spectra, one above the other. Four dark lines of hydrogen in the upper one appear again in the lower one, each at a wavelength one tenth longer.",
  caption: "Top: four dark lines of hydrogen, as measured in a laboratory. Bottom: the same four lines in the light of a galaxy with z = 0.1. Every wavelength λ is longer by the same fraction, one tenth, so the lines on the right move furthest. The pattern tells which line is which.",
  draw() {
    const X = (nm: number): number => 14 + (nm - 390) * 0.92;
    let s = text(14, 18, "in the laboratory", "start") + text(14, 166, "from the galaxy", "start") + box(10, 28, 340, 32, "pp-frame") + box(10, 116, 340, 32, "pp-frame");
    LINES.at.forEach((l, i) => { const b = l * (1 + LINES.z); s += line(X(l), 28, X(l), 60, "pp-line") + line(X(b), 116, X(b), 148, "pp-line") + line(X(l), 60, X(l), 116, "pp-thin pp-dots") + arrow(X(l), 78 + (i % 2) * 20, X(b), 78 + (i % 2) * 20, "pp-b", 8); });
    for (const nm of [400, 500, 600, 700]) s += line(X(nm), 176, X(nm), 182, "pp-line") + text(X(nm) + (nm === 400 ? 8 : 0), 199, nm === 700 ? "700 nm" : String(nm));
    return s + line(10, 176, 350, 176, "pp-line") + text(X(689), 89, `Δ${sym("λ")}`);
  },
};
/** Space that doubles during one run: the scale factor, and how far a wave front has come, in distances of the start. */
export const growth = (u: number): number => 1 + u;
export const REACHED = { packet: 45, from: 45, to: 152 };
export const front = (u: number): number => REACHED.from + ((REACHED.to - REACHED.from) * Math.log(growth(u))) / Math.LN2;
const stretched: Picture = {
  entries: ["redshift-scale-factor", "redshift"], title: "Light that grows with space", w: 360, h: 210, still: 5, loop: 5,
  alt: "A row of galaxies moves apart while a short train of waves travels along it. When all the distances have doubled, the waves are twice as long as at the start.",
  caption: "The galaxies move apart because space grows. A short train of light travels from the galaxy on the left to the one on the right. On the way, its waves are stretched by the same factor as all the distances between the galaxies. When these have doubled, the wavelength has doubled too, and the redshift z is 1. The galaxies themselves do not grow.",
  draw(t) {
    const u = Math.min(1, t / 4), a = growth(u), x0 = 22, y = 112, X = (c: number): number => x0 + a * c, f = front(u), l0 = REACHED.packet / 3, wave = (x1: number, len: number, yy: number, cls: string): string => path(range(0, 3 * len, 72).map((q) => [x1 + q, yy - 12 * Math.sin((TAU * q) / len)]), cls);
    let s = line(8, y + 30, 352, y + 30, "pp-thin");
    for (let i = 0; i < 5; i++) s += `<ellipse cx="${n(X(i * 38))}" cy="${y + 30}" rx="9" ry="4.5" transform="rotate(-25 ${n(X(i * 38))} ${y + 30})" class="pp-a pp-full"/>`;
    s += wave(x0, l0, 38, "pp-line") + text(x0 + 62, 43, "as it set out", "start", "pp-small") + wave(X(f) - 3 * l0 * a, l0 * a, y, "pp-b");
    return s + span(X(38), y + 58, X(76), y + 58, "") + text((X(38) + X(76)) / 2, y + 80, `${sym("R")} = ${a.toFixed(1)} ${sym("R", "1")}`);
  },
};
const thinning: Picture = {
  entries: ["density-scale-factor", "background-radiation-temperature"], title: "When all distances double", w: 360, h: 224, still: 0,
  alt: "A small cube and a cube with twice the side. Each holds the same five particles and the same five light waves. In the large cube the waves are twice as long.",
  caption: "The cube grows along with space, with the same slow particles (dots) and the same light waves inside. It ends up with eight times the volume, so the matter is eight times thinner. The light is thinned out in the same way, but its waves are also twice as long, and each carries half the energy. So its energy density falls to a sixteenth, and its temperature in kelvin halves.",
  draw() {
    let s = "";
    [[60, 78, 1], [120, 254, 2]].forEach(([d, cx, k]) => {
      const cy = 98; s += cube(cx!, cy, d!);
      for (const c of [[-0.3, 0.28, 0.2], [0.3, 0.05, -0.2], [-0.15, -0.32, 0.3], [0.25, -0.3, 0.25], [0.1, 0.3, 0.3]]) { const [x, y] = view(c[0]! * d!, c[1]! * d!, c[2]! * d!); s += dot(cx! + x, cy + y, 2.8, "pp-a pp-full"); }
      for (const [p, q] of [[-0.3, -0.12], [0.24, -0.36], [0.06, 0.06], [-0.24, 0.34], [0.34, 0.32]]) s += path(range(-1, 1, 24).map((v) => [cx! + p! * d! + v * 7 * k!, cy + q! * d! - 3 * Math.sin(TAU * v)]), "pp-b");
      s += text(cx!, 196, k === 1 ? sym("R", "0") : `${sym("R")} = 2${sym("R", "0")}`) + text(cx!, 216, k === 1 ? sym("T", "1") : `${sym("T", "2")} = ½${sym("T", "1")}`);
    });
    return s + arrow(124, 98, 160, 98, "pp-line");
  },
};
/** Shares of matter and dark energy in (H/H₀)², for a flat universe with Ω_m = 0.3 and w = −1. */
export const PAST = [0, 1, 2].map((z) => ({ z, matter: 0.3 * (1 + z) ** 3, dark: 0.7 }));
const past: Picture = {
  entries: ["expansion-rate-redshift", "density-scale-factor"], title: "What drove the expansion, then and now", w: 360, h: 232, still: 0,
  alt: "Three columns for the redshifts 0, 1 and 2. The part for dark energy has the same height in each. The part for matter is small at 0, larger at 1 and very large at 2.",
  caption: "The height of each column is the square of the rate of expansion, H², compared with today. Dark energy, here a cosmological constant, gives the same amount at all times. Matter was denser in the past, by the factor (1 + z)³. The columns are for a flat universe with 30% matter and 70% dark energy today. Radiation is too small to see here.",
  draw() {
    const gy = 194, k = 19;
    let s = line(24, gy, 262, gy, "pp-line");
    PAST.forEach(({ z, matter, dark }, i) => { const x = 40 + i * 78, a = dark * k, b = matter * k; s += box(x, gy - a, 48, a, "pp-area-b") + box(x, gy - a - b, 48, b, "pp-area") + box(x, gy - a - b, 48, a + b, "pp-frame") + line(x, gy - a, x + 48, gy - a, "pp-line") + text(x + 24, gy - a - b - 8, `${(matter + dark).toFixed(1)}`) + text(x + 24, gy + 20, `${sym("z")} = ${z}`); });
    s += line(24, gy - 0.7 * k, 262, gy - 0.7 * k, "pp-thin pp-dots");
    return s + text(30, 26, `${sym("H")}² / ${sym("H", "0")}²`, "start") + text(270, gy - 84, "matter", "start") + text(270, gy - 2, "dark energy", "start");
  },
};
/** Scale factor against time from today, in units of 1/H₀, for three flat or empty universes that expand alike today. */
export const HISTORY = {
  steady: { start: -1, R: (t: number): number => 1 + t },
  matter: { start: -2 / 3, R: (t: number): number => Math.max(0, 1 + 1.5 * t) ** (2 / 3) },
  dark: { start: -(2 / (3 * Math.sqrt(0.7))) * Math.log((1 + Math.sqrt(0.7)) / Math.sqrt(0.3)), R: (t: number): number => Math.cbrt(0.3 / 0.7) * Math.sinh(Math.max(0, 1.5 * Math.sqrt(0.7) * (t - HISTORY.dark.start))) ** (2 / 3) },
};
const histories: Picture = {
  entries: ["hubble-time", "age-flat-universe", "expansion-matter-era", "deceleration-parameter"], title: "Three universes that expand alike today", w: 360, h: 236, still: 0,
  alt: "Three curves of the scale factor against time that touch at the present. The one with matter only starts latest and bends down. The straight one starts earliest. The one with dark energy starts almost as early, bends down first and later bends up.",
  caption: "All three have the same rate of expansion now, so they touch there with the same slope. If the rate had been steady, the age would be the Hubble time, 1/H₀. With matter only, the expansion slows down all the time, and the age is two thirds of that. With 70% dark energy it slowed at first and now speeds up, and the age is 0.96 of the Hubble time. Space is flat in the two curved cases.",
  draw() {
    const now = 190, W = 142, gy = 190, k = 62, end = 1.08, at = (h: { R: (t: number) => number }) => (t: number): P2 => [now + t * W, gy - k * h.R(t)], { steady, matter, dark } = HISTORY;
    const curve = (h: { start: number; R: (t: number) => number }, cls: string): string => path(range(0, 1, 90).map((u) => at(h)(h.start + (end - h.start) * u * u)), cls);
    return arrow(28, gy, 354, gy, "pp-thin", 7) + text(350, gy + 17, sym("t"), "end") + arrow(28, gy, 28, 14, "pp-thin", 7) + text(20, 26, sym("R"), "end") + line(now, gy, now, 40, "pp-thin pp-dash") + text(now, 32, "now") + curve(steady, "pp-line pp-dash") + curve(matter, "pp-c pp-dots") + curve(dark, "pp-a") + dot(now, gy - k, 4.5, "pp-line pp-full")
      + span(now - W, gy + 16, now, gy + 16, `1/${sym("H", "0")}`) + text(at(dark)(0.95)[0] - 8, at(dark)(0.95)[1] - 2, "70% dark energy", "end", "pp-on") + text(at(matter)(0.5)[0] + 4, at(matter)(0.5)[1] + 26, "matter only", "start", "pp-on") + text(at(steady)(-0.55)[0] - 8, at(steady)(-0.55)[1] - 22, "steady", "end", "pp-on") + line(at(steady)(-0.55)[0] - 14, at(steady)(-0.55)[1] - 17, ...at(steady)(-0.6), "pp-thin");
  },
};
/** Growth as a power of time: the tangent at the time t comes from zero a time 1/H earlier. */
export const ERAS = [{ power: 1 / 2, back: 2 }, { power: 2 / 3, back: 1.5 }];
const eras: Picture = {
  entries: ["expansion-radiation-era", "expansion-matter-era"], title: "The same age, two rates of expansion", w: 360, h: 236, still: 0,
  alt: "Two graphs of the scale factor against time, one for a universe of radiation and one for a universe of matter. The tangent at the time t meets the time axis a distance 1/H before t. That is 2t for radiation and one and a half t for matter.",
  caption: "The rate H is the slope of the curve divided by its height R. So the tangent, the dashed line, meets the time axis at the time 1/H before t. While radiation rules, R grows as the square root of the time and 1/H is 2t. While matter rules, R grows as t to the power ⅔ and 1/H is 1½t. The two curves have the same height at t.",
  draw() {
    const T = 78;
    return ERAS.map(({ power, back }, i) => {
      const x0 = 92 + i * 176, gy = 178, H = 116, at = (u: number): P2 => [x0 + u * T, gy - H * u ** power], a = x0 + (1 - back) * T;
      return arrow(x0 - 86, gy, x0 + 88, gy, "pp-thin", 7) + arrow(x0, gy, x0, 34, "pp-thin", 7) + text(x0 - 7, 46, sym("R"), "end") + path(range(0, 1.06, 60).map((u) => at(u ** 2)), i ? "pp-c" : "pp-a") + line(a, gy, x0 + 1.08 * T, gy - H * (1 + 0.08 / back), "pp-b pp-dash") + line(x0 + T, gy, x0 + T, gy - H, "pp-thin pp-dots") + dot(x0 + T, gy - H, 4.5, "pp-b pp-full") + text(x0 + T, gy + 18, sym("t")) + text(x0, gy + 18, "0")
        + span(a, gy + 30, x0 + T, gy + 30, `1/${sym("H")} = ${i ? "1½" : "2"}${sym("t")}`) + text(x0 + 2, 20, i ? "matter" : "radiation");
    }).join("");
  },
};
/** A triangle on a surface of even curvature k (1, 0 or −1), drawn on a map that keeps every angle true. */
export function triangle(k: number, r = 0.55): { sides: P2[]; sum: number } {
  const at = (i: number): P2 => [r * Math.cos(Math.PI / 2 + (TAU * i) / 3), r * Math.sin(Math.PI / 2 + (TAU * i) / 3)];
  const mul = ([a, b]: P2, [c, d]: P2): P2 => [a * c - b * d, a * d + b * c], over = (a: P2, [c, d]: P2): P2 => { const [p, q] = mul(a, [c, -d]), m = c * c + d * d; return [p / m, q / m]; };
  // The map that takes one corner to the middle turns the sides through it into straight lines.
  const heading = (z: P2, to: P2): P2 => { const m = mul([z[0], -z[1]], to); return over([to[0] - z[0], to[1] - z[1]], [1 + k * m[0], k * m[1]]); };
  const side = (z: P2, to: P2): P2[] => { const w = heading(z, to); return range(0, 1, 20).map((s): P2 => { const v: P2 = [w[0] * s, w[1] * s], m = mul([z[0], -z[1]], v); return over([v[0] + z[0], v[1] + z[1]], [1 - k * m[0], -k * m[1]]); }); };
  const a = heading(at(0), at(1)), b = heading(at(0), at(2)), angle = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
  return { sides: [0, 1, 2].flatMap((i) => side(at(i), at((i + 1) % 3))), sum: (3 * angle) / DEG };
}
const shapes: Picture = {
  entries: ["density-parameter", "critical-density-universe"], title: "Triangles tell the shape of space", w: 360, h: 206, still: 0,
  alt: "Three triangles. For a density above the critical one, the sides bulge out and the angles add up to more than 180 degrees. At the critical density the sides are straight. Below it, they curve in and the angles add up to less.",
  caption: "Each triangle joins three points by the shortest lines. Above the critical density the angles add up to more than 180°, as on a globe, and below it to less. At exactly the critical density space is flat. The triangles are huge, because in small ones the difference is too small to notice, and the maps keep the angles true but not the lengths.",
  draw() {
    return [1, 0, -1].map((k, i) => { const x = 62 + i * 118, { sides, sum } = triangle(k), p = sides.map(([a, b]): P2 => [x + a * 98, 96 - b * 98]); return area(p, i === 1 ? "pp-area" : "pp-area-b") + path(p, i === 1 ? "pp-a" : i ? "pp-c" : "pp-b") + text(x, 176, `${sym("Ω", "tot")} ${["&gt;", "=", "&lt;"][i]} 1`) + text(x, 196, `sum ${Math.round(sum)}°`, "middle", "pp-small"); }).join("");
  },
};
/** Comoving distance in units of c/H₀, for a flat universe with 30% matter and 70% dark energy. */
export function comoving(z: number): number {
  const f = (q: number): number => 1 / Math.sqrt(0.3 * (1 + q) ** 3 + 0.7), m = 40, h = z / m;
  let s = 0;
  for (let i = 0; i < m; i++) s += (h / 6) * (f(i * h) + 4 * f((i + 0.5) * h) + f((i + 1) * h));
  return s;
}
const distances: Picture = {
  entries: ["comoving-distance", "luminosity-distance", "angular-diameter-distance"], title: "Three distances to the same galaxy", w: 360, h: 236, still: 0,
  alt: "Three curves of distance against redshift that start out together. The luminosity distance climbs steeply, the comoving distance flattens slowly, and the angular diameter distance reaches a peak and then falls.",
  caption: "Nearby, all three distances agree. Further out, D_C is the distance today, which in flat space is also D_M. D_L is how far away a galaxy seems from how faint it is, and D_A from how small it looks. D_A even falls again beyond a redshift of about 1.6: more distant galaxies then look larger, because they were nearer when their light set out. For a flat universe with 30% matter and 70% dark energy.",
  draw() {
    const x0 = 42, gy = 196, px = 74, k = 58, c = (f: (z: number) => number, end: number, cls: string): string => path(range(0, end, 60).map((z) => [x0 + z * px, gy - k * f(z)]), cls), DL = (z: number): number => (1 + z) * comoving(z), DA = (z: number): number => comoving(z) / (1 + z);
    let s = axes(x0, gy, 312, 186, sym("z"), "");
    for (const z of [1, 2, 3]) s += line(x0 + z * px, gy, x0 + z * px, gy + 5, "pp-line") + text(x0 + z * px, gy + 19, String(z));
    for (const d of [1, 2, 3]) s += line(x0 - 5, gy - d * k, x0, gy - d * k, "pp-line") + text(x0 - 9, gy - d * k + 5, String(d), "end");
    return s + c(DL, 1.86, "pp-b pp-dash") + c(comoving, 3.8, "pp-a") + c(DA, 3.8, "pp-c pp-dots") + text(x0 + 1.4 * px - 10, gy - k * DL(1.4) + 2, sym("D", "L"), "end", "pp-on") + text(x0 + 2.75 * px, gy - k * comoving(2.75) - 10, sym("D", "C"), "end", "pp-on") + text(x0 + 2.75 * px, gy - k * DA(2.75) - 10, sym("D", "A"), "middle", "pp-on") + text(x0 + 8, 18, `in units of ${sym("c")}/${sym("H", "0")}`, "start", "pp-small");
  },
};
const looked: Picture = {
  entries: ["angular-diameter-distance"], title: "How large a galaxy looks", w: 360, h: 190, still: 0,
  alt: "A dot on the left marks us, and the same galaxy is drawn twice on the right. Lines from the dot touch the edges of the galaxy where it was when its light set out. Its place today is twice as far away.",
  caption: "The light of this galaxy set out when it was at the distance D_A from us, so the angle that it fills belongs to that distance. While the light was on its way, space doubled. The galaxy, with a redshift of 1, is now at twice the distance, D_M. The galaxy itself has not grown. The angle is drawn far too large, and space is taken as flat.",
  draw() {
    const x0 = 30, y = 74, D = 146, s2 = 34;
    return line(x0, y, x0 + 2 * D, y, "pp-thin pp-dots") + line(x0, y, x0 + D, y - s2, "pp-b") + line(x0, y, x0 + D, y + s2, "pp-b") + arc(x0, y, 54, -Math.atan(s2 / D), Math.atan(s2 / D), "pp-line") + `<ellipse cx="${x0 + D}" cy="${y}" rx="10" ry="${s2}" class="pp-block" fill="#fff"/>` + `<ellipse cx="${x0 + 2 * D}" cy="${y}" rx="10" ry="${s2}" fill="none" stroke-dasharray="5 4" class="pp-dashed"/>` + dot(x0, y, 6, "pp-a pp-full")
      + text(x0, y - 16, "we") + text(x0 + D, y - s2 - 10, "then") + text(x0 + 2 * D, y - s2 - 10, "now") + span(x0, 132, x0 + D, 132, sym("D", "A"), 1) + span(x0, 164, x0 + 2 * D, 164, `${sym("D", "M")} = 2${sym("D", "A")}`, 1);
  },
};
/** Square of the frequency of a ripple in a turning disc, in units of 2Ω₀², against q = c_s k/(√2 Ω₀). */
export const discRipple = (Q: number, q: number): number => 1 - (2 * q) / Q + q * q;
const toomre: Picture = {
  entries: ["toomre-parameter"], title: "Which ripples in a disc can grow", w: 360, h: 236, still: 0,
  alt: "Three curves of the squared frequency of a ripple against its wave number, for Q of 2, 1 and 0.7. The first stays above zero, the second just touches it, and the third dips below it.",
  caption: "Each curve gives the square of the frequency ω at which a ripple in a thin gas disc swings. Along the bottom is k, which is 2π divided by the length of the ripple, so long ripples are on the left. Turning steadies the long ones and pressure the short ones. Where the curve is below zero, which needs Q smaller than 1, the ripple grows instead of swinging. This is for ripples in the form of rings, in a disc with the same speed at all distances.",
  draw() {
    const x0 = 44, gy = 148, px = 116, k = 58, c = (Q: number, end: number, cls: string): string => path(range(0, end, 70).map((q) => [x0 + q * px, gy - k * discRipple(Q, q)]), cls), [a, b] = [1 / 0.7 - Math.sqrt(1 / 0.49 - 1), 1 / 0.7 + Math.sqrt(1 / 0.49 - 1)];
    return area([[x0 + a * px, gy], ...range(a, b, 40).map((q): P2 => [x0 + q * px, gy - k * discRipple(0.7, q)])], "pp-area-b") + arrow(x0, gy, 354, gy, "pp-thin", 7) + arrow(x0, 226, x0, 12, "pp-thin", 7) + text(x0 - 8, 24, `${sym("ω")}²`, "end") + text(350, gy + 18, sym("k"), "end") + text(x0 - 8, gy + 5, "0", "end")
      + c(2, 1.8, "pp-a") + c(1, 2.4, "pp-c pp-dash") + c(0.7, 2.62, "pp-b") + text(x0 + 1.42 * px, gy - k * discRipple(2, 1.42) - 14, `${sym("Q")} = 2`, "end", "pp-on") + text(x0 + 1.95 * px, gy - k * discRipple(1, 1.95) - 10, `${sym("Q")} = 1`, "end", "pp-on") + text(x0 + 2.2 * px, gy + 40, `${sym("Q")} = 0.7`, "start", "pp-on") + text(x0 + 1.43 * px, gy + 28, "grows", "middle", "pp-on");
  },
};

// Added 26 December 2026.
const small = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => text(x, y, s, anchor, `pp-small${cls && ` ${cls}`}`);
/** Path of a charge past a fixed one that repels it, aimed to pass at the distance b: 1/r at the angle f from the side it came from, with ρ⊥ = 16. */
export const AIMS = { rho: 16, b: [8, 16, 32, 64] };
export const inverseR = (b: number, f: number): number => Math.sin(f) / b - (AIMS.rho * (1 - Math.cos(f))) / b ** 2;
export const turned = (b: number): number => 2 * Math.atan(AIMS.rho / b);
const aimed: Picture = {
  entries: ["coulomb-cross-section"], title: "How close is a close hit?", w: 360, h: 200, still: 0,
  alt: "Left: four paths of a charge come in level at different heights above a fixed charge. The lowest is turned back, the second leaves straight up, and the two higher ones are bent less. Right, seen from the front: a shaded disc round the fixed charge, with four dots for the four aims.",
  caption: "A charge flies towards another one that is held in place and repels it. Without the push it would pass along the dashed line, at the distance ρ⊥: this aim turns it by 90°. A closer aim turns it more and a wider one less, by 53° at 2ρ⊥. Seen from the front, the target for a large turn is a disc of radius 2ρ⊥, and its area is the cross section σ.",
  draw() {
    const x = 118, y = 154, { rho, b } = AIMS, X = 292;
    let s = line(x - 26, y - rho, 200, y - rho, "pp-dashed") + line(x + 12, y, 200, y, "pp-thin pp-dots");
    for (const q of b) {
      const end = Math.PI - turned(q), pts = range(0.002, 0.998, 700).map((u): P2 => { const f = end * u, r = 1 / inverseR(q, f); return [x - r * Math.cos(f), y - r * Math.sin(f)]; }).filter(([p, v]) => p > 8 && p < 216 && v > 34), last = pts.at(-1)!, prev = pts.at(-2)!, k = 12 / Math.hypot(last[0] - prev[0], last[1] - prev[1]), cls = q === rho ? "pp-b pp-thick" : "pp-a";
      s += path(pts, cls) + arrow(last[0] - k * (last[0] - prev[0]), last[1] - k * (last[1] - prev[1]), ...last, cls, 10);
      s += dot(X, y - q, 3.2, q === rho ? "pp-b pp-full" : "pp-a pp-full");
    }
    s = area(range(0, TAU, 60).map((a): P2 => [X + 2 * rho * Math.cos(a), y + 2 * rho * Math.sin(a)]), "pp-area-b") + dot(X, y, 2 * rho, "pp-line") + s;
    for (const [p, r] of [[x, 7], [X, 4.5]] as const) s += dot(p, y, r, "pp-nut") + line(p - r + 2.5, y, p + r - 2.5, y, "pp-line") + line(p, y - r + 2.5, p, y + r - 2.5, "pp-line");
    return s + span(188, y - rho, 188, y, "") + text(198, y - 3, sym("ρ", "⊥"), "start") + line(X + 4.5, y, X + 2 * rho, y, "pp-line") + text(X + 2 * rho + 5, y + 5, `2${sym("ρ", "⊥")}`, "start") + text(X, y + 24, sym("σ")) + text(12, 18, "from the side", "start") + text(X, 18, "from the front");
  },
};
/** Two moments of an expanding universe: the same grid numbers, twice the scale factor. */
export const GRID = [1, 2].map((a) => ({ a, step: 48 * a }));
const numbered: Picture = {
  entries: ["cosmological-metric"], title: "A grid that stretches with space", w: 360, h: 224, still: 0,
  alt: "Two rows with the same four galaxies, numbered 0 to 3 in both. In the lower row, for a later time, they are twice as far apart. The distance between two neighbours is marked a d Sigma in both rows. In the lower row a short wavy ray of light is marked c d t.",
  caption: "Each galaxy keeps its number Σ on a grid that stretches with space, so the step dΣ between two neighbours never changes. The real distance between them is a dΣ, and here the scale factor a doubles. In the interval, a step in Σ times a is the space part and c dt is the time part. For light ds is zero, so in a short time dt light covers the real distance c dt, which is a times the small step in Σ that it makes in that time. This holds on the largest scales, where the universe is the same in all places and in all directions, and the galaxies themselves do not grow.",
  draw() {
    const x0 = 44;
    let s = "";
    GRID.forEach(({ a, step }, i) => {
      const y = i ? 172 : 64, X = (k: number): number => x0 + k * step;
      s += line(12, y, i ? 348 : 208, y, "pp-thin") + text(12, i ? 118 : 20, i ? `later: ${sym("a")} = ${a}` : `earlier: ${sym("a")} = ${a}`, "start");
      for (let k = 0; k < 4; k++) s += `<ellipse cx="${n(X(k))}" cy="${y}" rx="9" ry="4.5" transform="rotate(-25 ${n(X(k))} ${y})" class="pp-a pp-full"/>` + line(X(k), y + 9, X(k), y + 15, "pp-line") + text(X(k), y + 30, String(k)) + (k ? "" : text(X(0) - 12, y + 30, "Σ =", "end"));
      s += span(X(1), y - 16, X(2), y - 16, `${sym("a")} dΣ`, -1);
    });
    const a = x0 + 2.2 * GRID[1]!.step;
    s += path(range(0, 40, 60).map((q) => [a + q, 154 - 4 * Math.sin((TAU * q) / 10)]), "pp-b") + arrow(a + 40, 154, a + 52, 154, "pp-b", 9) + text(a + 26, 140, `light: ${sym("c")} d${sym("t")}`);
    return s;
  },
};
/** Scale factor against time from a common start, in units of 1/H there: flat universes with one kind of content, of pressure p = wρ. */
export const BENDING = [{ w: -1, a: (x: number): number => Math.exp(x) }, { w: -1 / 3, a: (x: number): number => 1 + x }, { w: 0, a: (x: number): number => (1 + 1.5 * x) ** (2 / 3) }, { w: 1 / 3, a: (x: number): number => Math.sqrt(1 + 2 * x) }];
const bending: Picture = {
  entries: ["friedmann-acceleration-equation"], title: "What slows the expansion, and what speeds it up", w: 360, h: 226, still: 0,
  alt: "Four curves of the scale factor a against time leave one point with the same slope. The one for dark energy bends up, a dashed one stays straight, the one for matter bends down and the one for light bends down more.",
  caption: "All four universes expand equally fast at the start, and what follows depends on ρ + 3p. Matter, with almost no pressure, slows the expansion, and light, with p = ρ/3, slows it twice as strongly at the start. Only a pressure below −ρ/3 speeds it up, as dark energy with p = −ρ does. Space is flat, each curve is for one kind of content alone, and p is the pressure divided by c².",
  draw() {
    const gx = 36, gy = 200, kx = 100, ky = 54, end = [1.2, 2, 2, 2], cls = ["pp-a", "pp-line pp-dash", "pp-c", "pp-b pp-dots"], at = (i: number, x: number): P2 => [gx + kx * x, gy - ky * BENDING[i]!.a(x)], name = (i: number, s: string): string => text(at(i, 2)[0] + 6, at(i, 2)[1] + 5, s, "start");
    return axes(gx, gy, 316, 186, sym("t"), sym("a")) + BENDING.map((_, i) => path(range(0, end[i]!, 60).map((x) => at(i, x)), cls[i]!)).join("") + dot(...at(0, 0), 5, "pp-line pp-full") + text(gx - 7, gy - ky + 5, "1", "end") + small(gx + 4, gy + 17, "start") + text(at(0, 1.2)[0] + 8, 26, `dark energy: ${sym("p")} = −${sym("ρ")}`, "start") + name(1, `steady: ${sym("p")} = −⅓${sym("ρ")}`) + name(2, `matter: ${sym("p")} = 0`) + name(3, `light: ${sym("p")} = ⅓${sym("ρ")}`);
  },
};
/** Two balls of gas: mass in units of M_BE and radius in the drawing. The sizes are schematic. */
export const EBERT = [{ m: 0.8, R: 42 }, { m: 1.2, R: 48 }];
/** The limit in units of its value at the sound speed 1 and the outside pressure 1. */
export const limitBE = (cs: number, Ps: number): number => cs ** 4 / Math.sqrt(Ps);
const squeezedBall: Picture = {
  entries: ["bonnor-ebert-mass"], title: "One ball holds, a heavier one falls in", w: 360, h: 232, still: 2.4, loop: 5,
  alt: "Two round balls of gas, darker towards the middle, with arrows pressing on them from outside. The left one, with 0.8 times the limiting mass, keeps its size. The right one, with 1.2 times the limiting mass, shrinks faster and faster inside its dashed first outline.",
  caption: "A ball of gas is squeezed by its own gravity and by the pressure P_s of the gas around it, and only its own pressure holds against both. Below the Bonnor-Ebert mass M_BE they can balance, but a heavier ball has no balance and falls in on itself. Four times the outside pressure halves this limit, and warmer gas raises it. The gas has the same temperature everywhere, starts at rest and has no magnetic field, and the sizes and the fall are only a sketch.",
  draw(t) {
    let s = "";
    EBERT.forEach(({ m, R }, i) => {
      const cx = i ? 266 : 92, cy = 90, r = i ? R * Math.max(0.1, fallen(Math.min(1, t / 4))) : R, f = r / R;
      for (const q of [1, 0.75, 0.5, 0.27]) s += area(range(0, TAU, 40).map((a): P2 => [cx + r * q * Math.cos(a), cy + r * q * Math.sin(a)]));
      s += dot(cx, cy, R, i ? "pp-dashed" : "pp-line") + (i ? dot(cx, cy, r, "pp-line") : "");
      for (let k = 0; k < 8; k++) {
        const c = Math.cos((k * TAU) / 8), d = Math.sin((k * TAU) / 8), c2 = Math.cos(((k + 0.5) * TAU) / 8), d2 = Math.sin(((k + 0.5) * TAU) / 8);
        s += arrow(cx + c * (r + 22), cy + d * (r + 22), cx + c * (r + 2), cy + d * (r + 2), "pp-line", 8) + (f > 0.45 ? (k % 2 ? arrow(cx + c2 * r * 0.35, cy + d2 * r * 0.35, cx + c2 * r * 0.92, cy + d2 * r * 0.92, "pp-c pp-dash", 8) : arrow(cx + c2 * r * 0.92, cy + d2 * r * 0.92, cx + c2 * r * 0.35, cy + d2 * r * 0.35, "pp-b", 8)) : "");
      }
      s += text(cx, 180, `${sym("M")} = ${m} ${sym("M", "BE")}`) + small(cx, 198, i ? "falls in" : "holds");
    });
    return s + arrow(14, 219, 38, 219, "pp-line", 8) + text(43, 224, sym("P", "s"), "start") + arrow(98, 219, 122, 219, "pp-b", 8) + small(127, 224, "gravity", "start") + arrow(202, 219, 230, 219, "pp-c pp-dash", 8) + small(235, 224, "own pressure", "start");
  },
};
/** Clouds of one mass and size: the virial ratio, and the random speeds compared with the middle cloud. */
export const CLOUDS = [2, 1, 0.5].map((a) => ({ alpha: a, speed: Math.sqrt(a) }));
const threeClouds: Picture = {
  entries: ["virial-ratio", "virial-parameter-observed"], title: "Motion against gravity in three clouds", w: 360, h: 240, still: 0,
  alt: "Three clouds of the same mass and size with long, middling and short arrows inside. Under each, two bars compare 2T with the size of W. In the first 2T is twice as high, in the second they are equal, and in the third 2T is half as high. The first cloud spreads and the third falls in.",
  caption: "T is the energy of the motion and heat of the gas, shown by the arrows inside, and |W| is the size of the energy of its gravity. In balance, twice T equals |W|; with more motion gravity cannot hold the cloud at this size, and with less the cloud falls in. The ratio can be measured as 5σ_1D²R/(GM), from the spread σ_1D of the speeds along the line of sight, the radius R and the mass M, which is exact for a ball of even density. Magnetic forces and forces on the surface are left out.",
  draw() {
    const R = 35, cy = 68, gy = 190, u = 40, words = ["spreads", "in balance", "falls in"];
    return CLOUDS.map(({ alpha, speed }, i) => {
      const cx = 62 + i * 118;
      let s = area(range(0, TAU, 50).map((a): P2 => [cx + R * Math.cos(a), cy + R * Math.sin(a)]), "pp-water") + dot(cx, cy, R, "pp-ring") + text(cx, 18, `${sym("α", "vir")} = ${alpha === 0.5 ? "½" : alpha}`);
      for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8 + 0.3, q = k % 2 ? 14 : 23, d = k * 2.4 + 0.7, L = 11 * speed, x = cx + q * Math.cos(a), y = cy + q * Math.sin(a); s += arrow(x - (L / 2) * Math.cos(d), y - (L / 2) * Math.sin(d), x + (L / 2) * Math.cos(d), y + (L / 2) * Math.sin(d), "pp-a", 6); }
      if (i !== 1) for (const a of [0, 1, 2, 3].map((k) => (k + 0.5) * (TAU / 4))) { const p = i ? 17 : 4, q = i ? 4 : 17; s += arrow(cx + (R + p) * Math.cos(a), cy + (R + p) * Math.sin(a), cx + (R + q) * Math.cos(a), cy + (R + q) * Math.sin(a), "pp-b", 8); }
      return s + line(cx - 40, gy, cx + 40, gy, "pp-line") + box(cx - 32, gy - u * alpha, 26, u * alpha, "pp-area") + box(cx - 32, gy - u * alpha, 26, u * alpha, "pp-frame") + box(cx + 6, gy - u, 26, u, "pp-area-b") + box(cx + 6, gy - u, 26, u, "pp-frame") + text(cx - 19, gy + 17, `2${sym("T")}`) + text(cx + 19, gy + 17, `|${sym("W")}|`) + text(cx, 232, words[i]!);
    }).join("");
  },
};
/** Share of excited molecules that give off light, for a density in units of n_crit; the three boxes, with 8 of them in each. */
export const shining = (x: number): number => 1 / (1 + x);
export const DENSITIES = [1 / 3, 1, 3].map((x) => ({ x, gas: Math.round(18 * x), light: Math.round(8 * shining(x)) }));
const race: Picture = {
  entries: ["line-critical-density"], title: "Shine first, or be knocked down first", w: 360, h: 226, still: 0,
  alt: "Three boxes with 8 ringed molecules each and with 6, 18 and 54 small dots of hydrogen. In the thinnest gas 6 of the 8 send out a wavy arrow of light. At the critical density 4 do, and in the densest gas 2. The others are struck by a small dot.",
  caption: "An excited molecule loses its energy by giving off light, with the chance A_10 in each second, or in a collision with a hydrogen molecule, nk_10 times a second at the density n. At the critical density n_crit both are equally likely. In thin gas most excited molecules shine, but few get excited, because that takes collisions too, so the line comes mainly from gas of about this density and above. The molecule has two levels only, and its light leaves the cloud.",
  draw() {
    const d = 106, y = 28, hits = [2, 6, 0, 4, 7, 1, 3, 5], name = ["⅓", "", "3"];
    return DENSITIES.map(({ gas, light }, i) => {
      const x = 10 + i * 117, spots = range(0, 8, 8).filter((k) => k !== 4).map((k): P2 => [x + 14 + (k % 3) * 31, y + 20 + Math.floor(k / 3) * 34]), knocked = new Set(hits.slice(0, 8 - light));
      let s = box(x, y, d, d, "pp-frame");
      spots.forEach(([p, q], k) => {
        s += dot(p, q, 6, "pp-b") + dot(p, q, 3.4, "pp-b pp-full");
        s += knocked.has(k) ? dot(p + 8, q - 7, 2.3, "pp-a pp-full") + line(p + 9, q + 1, p + 14, q + 3, "pp-line") + line(p + 13, q - 4, p + 18, q - 5, "pp-line") + line(p - 1, q - 9, p - 2, q - 14, "pp-line") : path(range(0, 9, 30).map((u) => [p + 7 + u, q - 2.6 * Math.sin((TAU * u) / 4.5)]), "pp-c") + arrow(p + 15, q, p + 23, q, "pp-c", 7);
      });
      const free: P2[] = [];
      for (let k = 0; free.length < gas - knocked.size && k < 3000; k++) { const [u, v] = spread(k), p = x + 4 + u * (d - 8), q = y + 4 + v * (d - 8); if (spots.every(([a, b], j) => (knocked.has(j) ? Math.hypot(p - a - 5, q - b + 3) > 15 : Math.abs(q - b) > 11 || p < a - 11 || p > a + 28)) && free.every(([a, b]) => Math.hypot(p - a, q - b) > 5.5)) free.push([p, q]); }
      return s + free.map(([p, q]) => dot(p, q, 2.3, "pp-a pp-full")).join("") + text(x + d / 2, 19, `${name[i]}${name[i] ? " " : ""}${sym("n", "crit")}`) + text(x + d / 2, 154, `${light} of 8 shine`);
    }).join("") + dot(18, 184, 6, "pp-b") + dot(18, 184, 3.4, "pp-b pp-full") + small(32, 189, "excited molecule", "start") + dot(196, 184, 2.3, "pp-a pp-full") + small(206, 189, "hydrogen molecule", "start") + path(range(0, 11, 30).map((u) => [12 + u, 209 - 2.6 * Math.sin((TAU * u) / 5.5)]), "pp-c") + arrow(22, 209, 31, 209, "pp-c", 7) + small(38, 214, "light", "start") + line(192, 203, 194, 208, "pp-line") + line(198, 209, 204, 208, "pp-line") + line(195, 212, 199, 216, "pp-line") + small(210, 214, "knocked down, no light", "start");
  },
};

export const PLASMAS: Picture[] = [
  swinging, mirror, screening, ball, ownBall, coupling, helix, fast, crossed, pushed, diamagnetic, hybrid, alfven, carried, pressures, slipping, frozen, rings, knudsen,
  jeans, jeansCube, collapse, bubbles, disc, landing, shock, births, widths,
  spectra, stretched, thinning, past, histories, eras, shapes, distances, looked, toomre,
  aimed, numbered, bending, squeezedBall, threeClouds, race,
];
