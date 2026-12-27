// Magnetism, induction, alternating current and electromagnetic waves.
// Directions in the page: x to the right, y up, z out of the page, so x × y points out. Every arrow below was worked out as a cross product.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type P = [number, number];
/** The end of an arrow that points into the page, or its tip when it points out. */
const into = (x: number, y: number, r = 7, cls = "pp-nut"): string => { const q = r * 0.62; return dot(x, y, r, cls) + line(x - q, y - q, x + q, y + q, "pp-line") + line(x - q, y + q, x + q, y - q, "pp-line"); };
const outOf = (x: number, y: number, r = 7, cls = "pp-nut"): string => dot(x, y, r, cls) + dot(x, y, r * 0.3, "pp-line pp-full");
/** A field at right angles to the page, over an area: small crosses (into the page) or small dots (out of it). */
const field = (x1: number, y1: number, x2: number, y2: number, step: number, inward = true): string => {
  let s = "";
  for (let x = x1; x <= x2; x += step) for (let y = y1; y <= y2; y += step) s += inward ? line(x - 3, y - 3, x + 3, y + 3, "pp-thin") + line(x - 3, y + 3, x + 3, y - 3, "pp-thin") : dot(x, y, 1.8, "pp-thin pp-head");
  return s;
};
const key = (x: number, y: number, inward = true, what = sym("B")): string => (inward ? into(x, y) : outOf(x, y)) + text(x + 13, y + 5, `${what}${inward ? " into the page" : " out of the page"}`, "start");
/** A ring round an axis that runs to the right, seen a little from the right. The angle runs from the top over the near side, on the left, to the bottom: the way the fingers of the right hand curl when the thumb points to the right. */
const ring = (x: number, y: number, r: number, a: number): P => [x - 0.28 * r * Math.sin(a), y - r * Math.cos(a)];
const near = (x: number, y: number, r: number, cls: string): string => path(range(0, Math.PI, 30).map((a) => ring(x, y, r, a)), cls);
const far = (x: number, y: number, r: number, cls: string): string => path(range(Math.PI, 2 * Math.PI, 30).map((a) => ring(x, y, r, a)), cls);
const phi = (sub: string): string => `<tspan class="pp-g">Φ</tspan><tspan dy="3" font-size="0.75em">${sub}</tspan><tspan dy="-3">&#8203;</tspan>`;
const EMF = `<tspan class="pp-g">ℰ</tspan>`;
const mu0 = sym("μ", "0"), TAU = 2 * Math.PI;

// ---------- forces on moving charges ----------
const deflect: Picture = {
  entries: ["magnetic-force-charge"], title: "Three particles in a magnetic field", w: 360, h: 232, still: 0,
  alt: "Three particles enter a field that points into the page, all moving to the right. The positive one curves up, the negative one curves down and the neutral one goes straight on. On each curved path the force arrow is at right angles to the velocity arrow.",
  caption: "The force F is always at right angles to the velocity v and to the field B. A positive and a negative charge are pushed to opposite sides, and a particle without charge feels nothing. The particles here move straight across the field, where the force is largest.",
  draw() {
    const x0 = 78, y0 = 106, R = 102, end = 74 * DEG, a = 26 * DEG;
    let s = field(94, 18, 346, 198, 36) + line(20, y0, 340, y0, "pp-c pp-dash") + dot(300, y0, 9, "pp-nut") + text(300, y0 + 5, "0");
    for (const k of [1, -1]) { // qv × B: x × (−z) = y, so the positive charge is pushed up
      const at = (u: number): P => [x0 + R * Math.sin(u), y0 - k * R * (1 - Math.cos(u))], [x, y] = at(a), [ex, ey] = at(end);
      s += path(range(0, end, 30).map(at), k > 0 ? "pp-a" : "pp-a pp-dots") + vector(x, y, 50 * Math.cos(a), -k * 50 * Math.sin(a), "pp-c", sym("v")) + vector(x, y, -44 * Math.sin(a), -k * 44 * Math.cos(a), "pp-b", sym("F")) + dot(x, y, 4, "pp-a pp-full");
      s += dot(ex, ey, 9, "pp-nut") + text(ex, ey + 5, k > 0 ? "+" : "−");
    }
    return s + key(100, 219);
  },
};
export const CIRCLES = { slow: 40, fast: 80 }; // radii for the speeds v and 2v
const sameTurn: Picture = {
  entries: ["cyclotron-radius", "cyclotron-period", "magnetic-force-charge"], title: "Twice as fast, but the same time for a turn", w: 360, h: 236, still: 0.35, loop: 4,
  alt: "Two equal positive particles circle anticlockwise in a field that points into the page. The one with twice the speed goes round a circle twice as wide, and both finish a turn together. Their forces point to the centre.",
  caption: "Two particles with the same positive charge and the same mass circle in the same field. Twice the speed makes the circle twice as wide, so a turn takes the same time. The magnetic force F always points to the centre: it bends the path but does not change the speed. The speeds are far below that of light.",
  draw(t) {
    const cx = 124, cy = 112, a = (TAU * t) / 4;
    let s = field(16, 10, 232, 220, 36) + dot(cx, cy, 3, "pp-line pp-full");
    for (const [r, cls] of [[CIRCLES.slow, "pp-b"], [CIRCLES.fast, "pp-a"]] as const) {
      const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), v = 0.8 * r, F = 0.42 * r;
      s += dot(cx, cy, r, cls === "pp-b" ? "pp-b pp-dash" : "pp-a") + vector(x, y, -v * Math.sin(a), -v * Math.cos(a), "pp-c") + vector(x, y, -F * Math.cos(a), F * Math.sin(a), "pp-line") + dot(x, y, 8, "pp-nut") + text(x, y + 5, "+");
    }
    const lx = 254;
    return s + arrow(lx, 40, lx + 34, 40, "pp-c") + text(lx + 42, 45, `${sym("v")} and 2${sym("v")}`, "start") + arrow(lx, 70, lx + 34, 70, "pp-line") + text(lx + 42, 75, `${sym("F")} and 2${sym("F")}`, "start")
      + line(lx, 100, lx + 34, 100, "pp-b pp-dash") + text(lx + 42, 105, sym("r"), "start") + line(lx, 130, lx + 34, 130, "pp-a") + text(lx + 42, 135, `2${sym("r")}`, "start") + into(lx + 7, 164) + text(lx + 20, 163, `${sym("B")} into`, "start") + text(lx + 20, 180, "the page", "start");
  },
};
const wirePush: Picture = {
  entries: ["magnetic-force-wire"], title: "A wire pushed sideways", w: 360, h: 206, still: 0,
  alt: "A straight wire crosses a region where the field points into the page. The current I runs to the right along the length l inside the field, and the force F on the wire points up.",
  caption: "The current runs to the right and the field points into the page. The force F is at right angles to both, so it points up the page. Turn the current round and the force points down. Only the length l inside the field counts.",
  draw() { // x × (−z) = y
    return box(90, 14, 180, 128, "pp-dashed") + field(108, 28, 252, 128, 24) + line(14, 88, 346, 88, "pp-ground") + arrow(24, 74, 66, 74, "pp-a") + text(45, 65, sym("I")) + arrow(180, 88, 180, 30, "pp-b") + text(194, 40, sym("F"), "start", "pp-on")
      + arrow(90, 88, 262, 88, "pp-a") + span(90, 154, 270, 154, sym("l")) + key(108, 191);
  },
};
const EXB = { v: 75, w: 0.8, u: 24 }; // drift speed E/B, turning rate qB/m, and how much faster or slower the others go
/** Place, t seconds after entry, of a positive charge that enters at speed v, with E down the page and B into it (exact). */
export function crossed(v: number, t: number): P {
  const u = v - EXB.v;
  return [EXB.v * t + (u / EXB.w) * Math.sin(EXB.w * t), (u / EXB.w) * (1 - Math.cos(EXB.w * t))];
}
const selector: Picture = {
  entries: ["velocity-selector", "lorentz-force"], title: "Only one speed goes straight through", w: 360, h: 236, still: 2.6, loop: 4,
  alt: "Three positive particles fly between two charged plates. The electric field points down and the magnetic field into the page. The one at the right speed goes straight. The faster one bends up and the slower one bends down.",
  caption: "The electric force on a positive charge points down here, and the magnetic force up. At the speed E/B the two balance and the particle goes straight on. A faster one feels a larger magnetic force and bends up. A slower one feels a smaller one and bends down.",
  draw(t) {
    const x0 = 36, y0 = 108;
    let s = field(54, 48, 342, 168, 40) + box(x0, 18, 316, 12) + box(x0, 186, 316, 12);
    for (let x = 60; x < 350; x += 40) s += text(x, 29, "+") + text(x, 197, "−");
    for (const [v, cls, label] of [[EXB.v + EXB.u, "pp-b pp-dash", "faster"], [EXB.v, "pp-a", ""], [EXB.v - EXB.u, "pp-c pp-dots", "slower"]] as const) {
      const at = (u: number): P => { const [x, y] = crossed(v, u); return [x0 + x, y0 - y]; }, [x, y] = at(t);
      s += path(range(0, 4, 50).map(at), cls) + (label ? text(...at(2.2), label, "middle", "pp-on").replace("<text", `<text dy="${v > EXB.v ? -11 : 21}"`) : "");
      if (!label) s += vector(x, y, 0, -36, "pp-b") + vector(x, y, 0, 36, "pp-c") + text(x - 7, y - 17, `${sym("q")}${sym("v")}${sym("B")}`, "end", "pp-on") + text(x - 7, y + 29, `${sym("q")}${sym("E")}`, "end", "pp-on");
      s += dot(x, y, 7, "pp-nut") + text(x, y + 5, "+");
    }
    return s + arrow(10, 34, 10, 80, "pp-line") + text(17, 60, sym("E"), "start") + key(110, 219);
  },
};
export const SPEC = { light: 58, heavy: 116, speed: 116 }; // path radii for the masses m and 2m, and the shared speed
const spectrometer: Picture = {
  entries: ["mass-spectrometer"], title: "Sorting ions by mass", w: 360, h: 236, still: 2, loop: 4,
  alt: "Ions come up through a slit into a field that points out of the page and bend round to the right in half circles. Ions of twice the mass land twice as far from the slit.",
  caption: "All these positive ions have the same charge and leave the velocity selector at the same speed, E/B. In the second field, B₀, the ions of mass 2m follow a half circle with twice the radius of those of mass m, and land twice as far from the slit. Where an ion lands tells its mass.",
  draw(t) {
    const x0 = 52, y0 = 176, go = SPEC.speed * t - 34;
    let s = field(22, 20, 346, 164, 36, false) + line(8, y0, x0 - 6, y0, "pp-ground") + line(x0 + 6, y0, 352, y0, "pp-ground") + box(x0 - 26, 190, 14, 38) + box(x0 + 12, 190, 14, 38) + text(x0 + 34, 215, "velocity selector", "start", "pp-small");
    for (const [R, cls, label] of [[SPEC.light, "pp-b pp-dash", sym("m")], [SPEC.heavy, "pp-a", `2${sym("m")}`]] as const) { // y × z = x: pushed to the right as it comes in
      const at = (d: number): P => (d < 0 ? [x0, y0 - d] : [x0 + R - R * Math.cos(d / R), y0 - R * Math.sin(d / R)]), [x, y] = at(Math.min(go, Math.PI * R));
      s += path(range(0, Math.PI * R, 60).map(at), cls) + line(x0, y0 + 6, x0, 230, "pp-thin") + dot(x, y, 6, `${cls.split(" ")[0]} pp-full`) + text(x0 + R * 1.707 + 6, y0 - R * 0.707 - 6, label, "start", "pp-on");
    }
    const [hx, hy] = [x0 + SPEC.heavy, y0];
    return s + arrow(hx, hy, hx + 116 * Math.cos(66 * DEG), hy - 116 * Math.sin(66 * DEG), "pp-line") + text(hx + 14, hy - 62, sym("R"), "middle", "pp-on") + key(214, 212, false, sym("B", "0"));
  },
};
const hall: Picture = {
  entries: ["hall-voltage", "hall-voltage-drift-speed"], title: "Electrons pushed to one edge", w: 360, h: 214, still: 0.9, loop: 15,
  alt: "Electrons drift to the left through a strip while the current runs to the right and the field points into the page. The upper edge is negative and the lower edge positive. On one electron the magnetic force up equals the electric force down.",
  caption: "The magnetic force pushes the drifting electrons to the upper edge, which becomes negative. That charge pushes back, until the electric force balances the magnetic one and the electrons drift straight on. The voltage V across the strip is then steady. If positive charges carried the same current, the upper edge would be the positive one.",
  draw(t) { // F = −e(−x) × (−z) = y, up the page
    const y1 = 48, y2 = 148;
    let s = box(14, y1, 262, y2 - y1, "pp-glass") + line(14, y1, 276, y1, "pp-line") + line(14, y2, 276, y2, "pp-line") + field(32, y1 + 20, 266, y2 - 18, 30);
    for (let x = 28; x < 270; x += 20) s += text(x, y1 + 13, "−") + text(x, y2 - 3, "+");
    for (let i = 0; i < 5; i++) for (const [y, off] of [[78, 0], [108, 28]] as const) {
      const x = 14 + ((off + 56 * i - (56 * t) / 3 + 280) % 280), one = i === 3 && y === 108;
      if (x < 24 || x > 268) continue;
      s += (one ? vector(x, y, 0, -25, "pp-b") + vector(x, y, 0, 25, "pp-c") : "") + dot(x, y, 6, "pp-nut") + line(x - 3, y, x + 3, y, "pp-line");
    }
    s += arrow(180, 28, 240, 28, "pp-a") + text(172, 33, sym("I"), "end") + arrow(110, 28, 64, 28, "pp-line") + text(118, 33, sym("v", "d"), "start");
    s += path([[262, y1], [262, 36], [336, 36], [336, 84]], "pp-line") + path([[262, y2], [262, 160], [336, 160], [336, 112]], "pp-line") + dot(336, 98, 14, "pp-nut") + text(336, 103, sym("V")) + span(294, y1, 294, y2, "") + text(303, 103, sym("l"), "start");
    return s + key(26, 184) + arrow(172, 184, 172, 172, "pp-b", 7) + text(180, 183, "magnetic force", "start", "pp-small") + arrow(172, 190, 172, 202, "pp-c", 7) + text(180, 203, "electric force", "start", "pp-small");
  },
};
export const SPIRAL = range(1, 12, 11).map((k) => 96 * Math.sqrt(k / 12)); // radius of each half turn: every crossing of the gap adds the same energy
const spiralEnds = (() => { let y = 0; const e = SPIRAL.map((r, i) => (y += (i % 2 ? -2 : 2) * r)); const shift = e[10] - SPIRAL[11]; return [0, ...e].map((v) => v - shift); })();
const cyclotron: Picture = {
  entries: ["cyclotron-maximum-energy"], title: "Spiralling outwards in a cyclotron", w: 360, h: 236, still: 5.6, loop: 6.6,
  alt: "A positive particle spirals outwards inside two hollow half discs with a gap between them. Its kinetic energy, shown as a column, goes up one step at each crossing of the gap.",
  caption: "The particle gains the same energy each time it crosses the gap, where an alternating voltage pushes it. It is faster each time, so the next half circle is wider, yet every half turn takes the same time, as long as it stays far slower than light. For a given particle and field, the outermost radius R sets the energy it leaves with.",
  draw(t) {
    const cx = 118, cy = 106, all = Math.min(t / 0.5, 11.999), i = Math.floor(all), pts: P[] = [], R = 100;
    const at = (k: number, f: number): P => { const right = k % 2 === 0, a = Math.PI * f, c = spiralEnds[k] + (right ? 1 : -1) * SPIRAL[k]; return right ? [cx + 4 + SPIRAL[k] * Math.sin(a), cy - (c - SPIRAL[k] * Math.cos(a))] : [cx - 4 - SPIRAL[k] * Math.sin(a), cy - (c + SPIRAL[k] * Math.cos(a))]; };
    for (let k = 0; k <= i; k++) for (const f of range(0, k < i ? 1 : all - i, 20)) pts.push(at(k, f));
    const [x, y] = pts[pts.length - 1], dee = (k: number): string => path([...range(-90, 90, 40).map((d): P => [cx + k * (4 + R * Math.cos(d * DEG)), cy - R * Math.sin(d * DEG)]), [cx + k * 4, cy + R]], "pp-line");
    const by = 200, step = 14;
    let s = dee(1) + dee(-1) + field(38, 36, 200, 186, 36) + path(pts, "pp-a") + arrow(cx, cy, cx + 96 * Math.cos(-0.5), cy - 96 * Math.sin(-0.5), "pp-line") + text(cx + 52, cy + 46, sym("R"), "middle", "pp-on") + dot(x, y, 7, "pp-nut") + text(x, y + 5, "+") + key(26, 224);
    s += line(250, by, 330, by, "pp-ground") + box(270, by - step * (i + 1), 40, step * (i + 1), "pp-area") + box(270, by - step * (i + 1), 40, step * (i + 1), "pp-frame");
    for (let k = 1; k <= i; k++) s += line(270, by - step * k, 310, by - step * k, "pp-thin");
    return s + line(256, by - 12 * step, 324, by - 12 * step, "pp-thin pp-dash") + text(290, by - 12 * step - 7, sym("K", "max")) + text(290, 218, "kinetic energy", "middle", "pp-small");
  },
};
const loopTurn: Picture = {
  entries: ["magnetic-torque", "magnetic-dipole-moment", "magnetic-dipole-energy"], title: "A current loop turned by a field, seen edge on", w: 360, h: 236, still: 0,
  alt: "A flat loop seen edge on in a field that points to the right. The current comes out of the page at the upper side and goes into it at the lower side. The forces on these sides, up and down, turn the dipole moment mu clockwise, towards the field.",
  caption: "The dipole moment μ is at right angles to the loop. The right hand gives its side: fingers along the current, thumb along μ. The field is even, so the two forces F are equal and opposite. They do not move the loop along, but they turn μ towards the field B. When μ points along the field, its energy is lowest and there is no torque left.",
  draw() {
    const cx = 160, cy = 118, L = 64, th = 52 * DEG, a: P = [cx - L * Math.sin(th), cy - L * Math.cos(th)], b: P = [cx + L * Math.sin(th), cy + L * Math.cos(th)], m = 88;
    let s = "";
    for (const y of [26, 72, 118, 164, 210]) s += arrow(14, y, 346, y, "pp-thin", 8);
    s += line(...a, ...b, "pp-ground") + arrow(cx, cy, cx + m * Math.cos(th), cy - m * Math.sin(th), "pp-a") + text(cx + (m + 10) * Math.cos(th), cy - (m + 10) * Math.sin(th) + 2, sym("μ"), "start", "pp-on") + arc(cx, cy, 34, 0, th, "pp-line") + text(cx + 46 * Math.cos(th / 2), cy - 46 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on");
    s += vector(...a, 0, -52, "pp-b", sym("F")) + vector(...b, 0, 52, "pp-b", sym("F")) + outOf(...a, 9) + into(...b, 9); // z × x = y at the upper side, −z × x = −y at the lower
    s += arc(cx, cy, 104, 10 * DEG, 32 * DEG, "pp-c") + arrow(cx + 104 * Math.cos(12 * DEG), cy - 104 * Math.sin(12 * DEG), cx + 104 * Math.cos(5 * DEG), cy - 104 * Math.sin(5 * DEG), "pp-c") + text(cx + 119 * Math.cos(20 * DEG), cy - 119 * Math.sin(20 * DEG) + 4, sym("τ"), "middle", "pp-on");
    return s + text(340, 112, sym("B"), "end", "pp-on") + text(a[0] - 14, a[1] + 5, `${sym("I")} out`, "end", "pp-on") + text(b[0] + 14, b[1] + 6, `${sym("I")} in`, "start", "pp-on");
  },
};

// ---------- fields of currents ----------
const wireField: Picture = {
  entries: ["magnetic-field-straight-wire"], title: "The field round a straight wire, seen end on", w: 360, h: 236, still: 0,
  alt: "A wire comes straight out of the page. The field runs anticlockwise in circles round it. The arrows on the circle of radius 2R are half as long as those on the circle of radius R.",
  caption: "The current in this long, straight wire comes towards you, and the field runs round it anticlockwise: right thumb along the current, fingers along the field. The arrows show how strong it is. At twice the distance they are half as long, and at three times a third.",
  draw() {
    const cx = 128, cy = 118, R = 35;
    let s = "";
    for (const [k, turn] of [[1, 0], [2, 45], [3, 0]] as const) {
      s += dot(cx, cy, k * R, "pp-thin");
      for (let i = 0; i < 4; i++) { const a = (turn + 90 * i) * DEG, L = 46 / k; s += arrow(cx + k * R * Math.cos(a) + (L / 2) * Math.sin(a), cy - k * R * Math.sin(a) + (L / 2) * Math.cos(a), cx + k * R * Math.cos(a) - (L / 2) * Math.sin(a), cy - k * R * Math.sin(a) - (L / 2) * Math.cos(a), "pp-a", 8 - k); }
    }
    s += outOf(cx, cy, 10);
    return s + arrow(262, 66, 262, 20, "pp-a", 8) + text(274, 48, `${sym("B")} at ${sym("R")}`, "start") + arrow(262, 106, 262, 83, "pp-a", 7) + text(274, 100, `at 2${sym("R")}: half`, "start") + arrow(262, 140, 262, 124.7, "pp-a", 6) + text(274, 138, `at 3${sym("R")}: third`, "start") + outOf(262, 180, 8) + text(276, 178, `current ${sym("I")}`, "start") + text(276, 195, "out of the", "start") + text(276, 212, "page", "start");
  },
};
export const WALK = { r1: 58, r2: 92, half: 55 * DEG }; // the path that does not go round the wire
/** Place on a closed path after a share f of it, from the wire, and the running total of B·dl in units of μ₀I. */
export function walk(which: 1 | 2, f: number): { x: number; y: number; sum: number } {
  if (which === 1) { const a = TAU * f, r = 34 + 7 * Math.sin(3 * a); return { x: r * Math.cos(a), y: r * Math.sin(a), sum: f }; }
  const { r1, r2, half } = WALK, A = 2 * half * r2, B = r2 - r1, C = 2 * half * r1, d = f * (A + 2 * B + C);
  const [r, a] = d < A ? [r2, -half + d / r2] : d < A + B ? [r2 - (d - A), half] : d < A + B + C ? [r1, half - (d - A - B) / r1] : [r1 + (d - A - B - C), -half];
  return { x: r * Math.cos(a), y: r * Math.sin(a), sum: (a + half) / TAU };
}
const ampere: Picture = {
  entries: ["amperes-law"], title: "Adding up the field along two closed paths", w: 360, h: 220, still: 3.4, loop: 6,
  alt: "Two closed paths near a wire that carries current out of the page. Path 1 goes round the wire and its running total climbs to mu nought I. Path 2 does not go round the wire. Its total rises, then falls back to zero.",
  caption: "A dot walks along each path, and the graph adds up the part of the field that points along its way. Path 1 goes once round the wire, the way the field runs, so it ends at μ₀I, whatever its shape. Path 2 leaves the wire outside. What it gains along its far side it loses along its near side, and it ends at zero.",
  draw(t) {
    const cx = 84, cy = 106, f = t / 6, gx = 232, gy = 176, w = 104, top = 116;
    let s = "";
    for (const r of [18, 46, 75]) s += dot(cx, cy, r, "pp-thin pp-dots");
    s += outOf(cx, cy, 8) + text(cx, cy + 25, sym("I"), "middle", "pp-on") + axes(gx, gy, 122, 150, "", "") + text(gx + 60, gy + 19, "way along the path", "middle", "pp-small") + text(gx + 6, 32, "total so far", "start", "pp-small") + line(gx, gy - top, gx + w + 10, gy - top, "pp-thin pp-dash") + text(gx - 5, gy - top + 5, `${mu0}${sym("I")}`, "end");
    for (const [k, cls] of [[1, "pp-a"], [2, "pp-b pp-dash"]] as const) {
      const p = walk(k, f), full = cls.split(" ")[0];
      s += path(range(0, 1, 150).map((u) => { const q = walk(k, u); return [cx + q.x, cy - q.y]; }), cls) + path(range(0, 1, 120).map((u) => [gx + u * w, gy - top * walk(k, u).sum]), cls);
      s += dot(cx + p.x, cy - p.y, 5.5, `${full} pp-full`) + dot(gx + f * w, gy - top * p.sum, 5.5, `${full} pp-full`);
    }
    return s + text(cx - 44, cy - 32, "1", "middle", "pp-on") + text(cx + 78, cy + 6, "2", "middle", "pp-on") + text(gx + 88, gy - 108, "1", "middle", "pp-on") + text(gx + 64, gy - 44, "2", "middle", "pp-on") + text(12, 211, "current out of the page", "start", "pp-small");
  },
};
const element: Picture = {
  entries: ["biot-savart-law"], title: "The field of one short piece of wire", w: 360, h: 236, still: 0,
  alt: "A short piece of wire with its current to the right, and marks for the field at points round it. Above the wire the field comes out of the page, below it goes in. The marks are largest beside the piece and vanish in line with it.",
  caption: "The radius of each mark shows how strong the field of this one piece is. It is strongest straight beside the piece, where the angle θ between the piece and the line r is 90°, and zero in line with it. At twice the distance in the same direction, at the small mark, it is four times weaker. Every other piece of the wire adds its own field.",
  draw() { // x × y = z: out of the page above the wire
    const cx = 132, cy = 118, r = 58, M = 13, q = 60 * DEG;
    let s = line(10, cy, 254, cy, "pp-line") + dot(cx, cy, r, "pp-thin pp-dots") + arrow(cx, cy, cx + (r - 13) * Math.cos(q), cy - (r - 13) * Math.sin(q), "pp-c") + arc(cx, cy, 26, 0, q, "pp-line") + text(cx + 38 * Math.cos(q / 2), cy - 38 * Math.sin(q / 2) + 5, sym("θ"), "middle", "pp-on") + text(cx + 4, cy - 28, sym("r"), "middle", "pp-on");
    s += arrow(cx - 16, cy, cx + 18, cy, "pp-a") + text(cx, cy + 19, `${sym("I")} d${sym("l")}`, "middle", "pp-on");
    for (const d of [30, 60, 90, 120, 150]) { const a = d * DEG, m = M * Math.sin(a); s += outOf(cx + r * Math.cos(a), cy - r * Math.sin(a), m) + into(cx + r * Math.cos(a), cy + r * Math.sin(a), m); }
    for (const k of [1, -1]) s += dot(cx + k * r, cy, 3, "pp-line pp-full") + text(cx + k * (r + 14), cy - 7, "0", "middle", "pp-on");
    const a = 120 * DEG;
    s += line(cx + (r + 13) * Math.cos(a), cy - (r + 13) * Math.sin(a), cx + (2 * r - 6) * Math.cos(a), cy - (2 * r - 6) * Math.sin(a), "pp-thin pp-dots") + outOf(cx + 2 * r * Math.cos(a), cy - 2 * r * Math.sin(a), (M * Math.sin(a)) / 4);
    s += text(cx - 70, cy - 96, `at 2${sym("r")}`, "end");
    return s + outOf(240, 40, 8) + text(254, 45, `d${sym("B")} out of`, "start") + text(254, 62, "the page", "start") + into(240, 182, 8) + text(254, 187, `d${sym("B")} into`, "start") + text(254, 204, "the page", "start");
  },
};
const pair: Picture = {
  entries: ["magnetic-force-parallel-wires"], title: "Two parallel wires, seen end on", w: 360, h: 202, still: 0,
  alt: "On the left, two wires with currents that both come out of the page are pulled together. On the right, one current comes out and the other goes in, and the wires are pushed apart. The two forces of each pair are equal.",
  caption: "Wire 2 lies in the magnetic field of wire 1, which points up the page there. Currents that run the same way pull the wires together, and opposite currents push them apart. The forces on the two wires are always equal and opposite, even when the currents differ.",
  draw() {
    let s = line(178, 10, 178, 192, "pp-thin pp-dash");
    for (const [x, k, label] of [[42, 1, "same way: pull"], [230, -1, "opposite: push"]] as const) { // force on wire 2: (±z) × y = ∓x
      const y = 104, d = 82, x2 = x + d;
      s += arc(x, y, d, -42 * DEG, 42 * DEG, "pp-thin") + vector(x2, y, 0, -56, "pp-a", sym("B", "1")) + arrow(x2, y, x2 - k * 36, y, "pp-b") + arrow(x, y, x + k * 36, y, "pp-b") + outOf(x, y, 9) + (k > 0 ? outOf(x2, y, 9) : into(x2, y, 9));
      s += text(x, y + 28, "1") + text(x2 + (k > 0 ? -12 : -12), y + 28, "2") + text(x + k * 25, y - 11, sym("F"), "middle", "pp-on") + text(x2 - k * 25, y - 11, sym("F"), "middle", "pp-on") + span(x, y + 48, x2, y + 48, sym("r")) + text(x + d / 2, 190, label);
    }
    return s;
  },
};
/** Field on the axis of a loop, over that at its centre, at s radii from the centre, and the simpler formula for far away. */
export const onAxis = (s: number): number => (1 + s * s) ** -1.5;
export const farAway = (s: number): number => s ** -3;
const loopField: Picture = {
  entries: ["magnetic-field-loop-axis", "magnetic-field-loop-centre", "magnetic-field-dipole-far"], title: "The field along the axis of a loop", w: 360, h: 240, still: 0,
  alt: "A current loop with its axis to the right. The graph under it shows the field on the axis: largest at the centre of the loop and fading on both sides. A dashed curve for a far-away dipole joins it beyond about three radii.",
  caption: "The graph lies straight under the loop, at the same scale. The field on the axis is strongest at the centre. The dashed curve is the simpler formula for far away: near the loop it is far too large, but a few radii out the two come together. Right hand: fingers along the current I, thumb along the field.",
  draw() {
    const cx = 96, cy = 60, R = 46, gy = 208, H = 82;
    let s = line(12, cy, 350, cy, "pp-thin pp-dash") + far(cx, cy, R, "pp-a") + arrow(cx, cy, cx + 62, cy, "pp-b") + text(cx + 74, cy - 6, sym("B"), "middle", "pp-on") + near(cx, cy, R, "pp-a");
    const [ax, ay] = ring(cx, cy, R, 1.35), [bx, by] = ring(cx, cy, R, 1.85);
    s += arrow(ax, ay, bx, by + 4, "pp-a") + text(cx - 26, cy + 24, sym("I"), "middle", "pp-on") + line(cx, cy, cx, cy - R, "pp-line") + text(cx + 7, cy - 20, sym("R"), "start", "pp-on");
    s += arrow(12, gy, 352, gy, "pp-thin", 7) + arrow(cx, gy, cx, gy - H - 16, "pp-thin", 7) + text(cx + 10, gy - H - 9, sym("B"), "start") + text(344, gy - 8, sym("y"));
    for (const k of [1, 2, 3, 4, 5]) s += line(cx + k * R, gy, cx + k * R, gy + 5, "pp-line") + text(cx + k * R, gy + 20, `${k > 1 ? k : ""}${sym("R")}`);
    return s + text(cx, gy + 20, "0") + path(range(-1.75, 5.2, 120).map((u) => [cx + u * R, gy - H * onAxis(u)]), "pp-b") + path(range(1.02, 5.2, 90).map((u) => [cx + u * R, gy - H * farAway(u)]), "pp-c pp-dash") + text(cx + 1.42 * R + 4, gy - 52, "far-away formula", "start");
  },
};
export const COIL = { L: 200, R: 26 };
/** Angles from P to the two ends of the solenoid, and the field over that of an endless one, with P at x from its middle. */
export function ends(x: number): { t1: number; t2: number; b: number } {
  const t1 = Math.atan((-COIL.L / 2 - x) / COIL.R), t2 = Math.atan((COIL.L / 2 - x) / COIL.R);
  return { t1, t2, b: (Math.sin(t2) - Math.sin(t1)) / 2 };
}
const endField: Picture = {
  entries: ["magnetic-field-solenoid-finite"], title: "Along the axis of a coil of limited length", w: 360, h: 240, still: 5.3, loop: 8,
  alt: "A coil cut open along its axis, with a point P moving along the axis. Two lines run from P to the two ends of the coil, each at an angle to the upright line through P. The graph below shows a nearly level field inside that falls to half at each end.",
  caption: "The angles θ₁ and θ₂ run from the upright line at P to the two ends of the coil. An angle counts as negative when its end lies on the left of P, the side the field comes from. Deep inside, the field is nearly μ₀nI, with n = N/L. At each end it is about half of that.",
  draw(t) {
    const cx = 176, cy = 72, { L, R } = COIL, x = -96 * Math.cos((TAU * t) / 8), { t1, t2, b } = ends(x), px = cx + x, gy = 222, H = 66;
    let s = "";
    for (let i = 0; i < 20; i++) { const u = cx - L / 2 + 5 + 10 * i; s += dot(u, cy - R, 4.5, "pp-nut") + dot(u, cy - R, 1.4, "pp-line pp-full") + dot(u, cy + R, 4.5, "pp-nut") + line(u - 3, cy + R - 3, u + 3, cy + R + 3, "pp-thin") + line(u - 3, cy + R + 3, u + 3, cy + R - 3, "pp-thin"); }
    s += line(10, cy, 350, cy, "pp-thin pp-dash") + line(px, cy, px, cy - 62, "pp-line") + line(px, cy, cx - L / 2, cy - R, "pp-b") + line(px, cy, cx + L / 2, cy - R, "pp-c pp-dash");
    s += arc(px, cy, 15, 90 * DEG, 90 * DEG - t1, "pp-b") + arc(px, cy, 20, 90 * DEG - t2, 90 * DEG, "pp-c") + text(px - 12, cy - 47, sym("θ", "1"), "end", "pp-on") + text(px + 12, cy - 47, sym("θ", "2"), "start", "pp-on");
    s += dot(px, cy, 4.5, "pp-a pp-full") + text(px, cy + 19, sym("P"), "middle", "pp-on") + arrow(300, 120, 344, 120, "pp-a") + text(322, 113, sym("B"));
    s += arrow(12, gy, 352, gy, "pp-thin", 7) + line(36, gy - H, 326, gy - H, "pp-thin pp-dash") + text(4, gy - H - 6, `${mu0}${sym("n")}${sym("I")}`, "start") + path(range(-164, 168, 140).map((u) => [cx + u, gy - H * ends(u).b]), "pp-a");
    for (const k of [-1, 1]) s += line(cx + (k * L) / 2, cy + R + 8, cx + (k * L) / 2, gy, "pp-thin pp-dots");
    return s + line(px, cy + 24, px, gy, "pp-thin pp-dots") + dot(px, gy - H * b, 5.5, "pp-a pp-full") + text(cx, 126, "current: out above, in below", "middle", "pp-small pp-on");
  },
};
const denser: Picture = {
  entries: ["magnetic-field-solenoid", "inductance-solenoid", "self-inductance"], title: "Twice the turns on the same length", w: 360, h: 204, still: 0,
  alt: "Two coils of the same length and width, cut open, with the same current. The second has twice as many turns, and twice as many field lines run through it.",
  caption: "Both coils are cut open: the same current comes out of the page in the upper wires and goes into it in the lower ones. Twice the turns on the same length make the field B twice as strong, drawn as twice as many lines. That doubles the flux through each turn, and there are twice as many turns, so the inductance L is four times as large. This holds for coils much longer than they are wide, and the ones here are drawn short.",
  draw() {
    let s = "";
    for (const [x, N, lines, a, b, c] of [[16, 7, 2, `${sym("N")} turns`, sym("B"), sym("L")], [200, 14, 4, `2${sym("N")} turns`, `2${sym("B")}`, `4${sym("L")}`]] as const) {
      const w = 144, y1 = 48, y2 = 116, d = w / N;
      for (let i = 0; i < lines; i++) { const y = (y1 + y2) / 2 + ((i - (lines - 1) / 2) * 52) / lines; s += arrow(x - 6, y, x + w + 8, y, "pp-a", 8); }
      for (let i = 0; i < N; i++) s += outOf(x + d * (i + 0.5), y1, 4.6) + into(x + d * (i + 0.5), y2, 4.6);
      s += span(x, y2 + 20, x + w, y2 + 20, "") + text(x + w / 2, y2 + 25, sym("l"), "middle", "pp-on") + text(x + w / 2, 27, a) + text(x + w / 2, 164, `field ${b}`) + text(x + w / 2, 186, `inductance ${c}`);
    }
    return s;
  },
};
const toroid: Picture = {
  entries: ["magnetic-field-toroid"], title: "A ring-shaped coil, cut across", w: 360, h: 236, still: 0,
  alt: "A ring-shaped coil cut across. The current comes out of the page all along the inner edge and goes in along the outer edge. The field runs anticlockwise inside the ring, with longer arrows near the inner edge.",
  caption: "The field runs round inside the ring, and falls as 1/r from the inner edge to the outer. A circle of radius r inside the coil has all N wires of the inner edge passing through it. That is why N counts, and not how close together the turns are.",
  draw() {
    const cx = 122, cy = 118, r1 = 44, r2 = 104, N = 22;
    let s = "";
    for (const r of [58, 74, 90]) s += dot(cx, cy, r, "pp-thin");
    for (const r of [58, 90]) for (let i = 0; i < 4; i++) { const a = (45 + 90 * i) * DEG, L = (40 * 58) / r; s += arrow(cx + r * Math.cos(a) + (L / 2) * Math.sin(a), cy - r * Math.sin(a) + (L / 2) * Math.cos(a), cx + r * Math.cos(a) - (L / 2) * Math.sin(a), cy - r * Math.sin(a) - (L / 2) * Math.cos(a), "pp-a", 8); }
    for (let i = 0; i < N; i++) { const a = (TAU * i) / N; s += outOf(cx + r1 * Math.cos(a), cy - r1 * Math.sin(a), 5) + into(cx + r2 * Math.cos(a), cy - r2 * Math.sin(a), 6); }
    s += arrow(cx, cy, cx + 74, cy, "pp-line") + dot(cx, cy, 2.5, "pp-line pp-full") + text(cx + 18, cy - 6, sym("r"), "middle", "pp-on");
    return s + arrow(250, 34, 290, 34, "pp-a", 8) + text(298, 39, sym("B"), "start") + outOf(256, 84, 8) + text(270, 82, "current out", "start") + text(270, 99, "of the page", "start") + into(256, 134, 8) + text(270, 132, "current into", "start") + text(270, 149, "the page", "start");
  },
};
/** Field of a bar with even magnetisation along x, very deep into the page, at (x, y) from its middle: the field of a sheet of current along its upper side and one along its lower side. */
export function barField(x: number, y: number, b = 46, a = 17): P {
  let bx = 0, by = 0;
  for (const [Y, k] of [[y - a, 1], [y + a, -1]] as const) { bx -= (k * Math.sign(Y) * (Math.atan2(x + b, Math.abs(Y)) - Math.atan2(x - b, Math.abs(Y)))) / TAU; by += (k * Math.log(((x + b) ** 2 + Y * Y) / ((x - b) ** 2 + Y * Y))) / (2 * TAU); }
  return [bx, by];
}
const barLine = (y0: number): P[] => {
  const pts: P[] = [[0, y0]], h = 1.5;
  let x = 0, y = y0;
  const dir = (p: number, q: number): P => { const [u, v] = barField(p, q), L = Math.hypot(u, v); return [u / L, v / L]; };
  for (let i = 0; i < 700 && Math.abs(y) < 130 && x < 190; i++) {
    const [u, v] = dir(x, y), [p, q] = dir(x + (u * h) / 2, y + (v * h) / 2);
    x += p * h; y += q * h;
    pts.push([Math.max(x, 0), y]);
    if (x < 0) break;
  }
  return pts;
};
export const BAR_LINES = [-14.9, -10.7, -6.4, -2.1, 2.1, 6.4, 10.7, 14.9].map(barLine); // the right half of each line, from the middle of the magnet, spaced so that each stands for the same flux
const noPoles: Picture = {
  entries: ["maxwell-gauss-magnetic"], title: "As much field in as out", w: 360, h: 220, still: 0,
  alt: "The field lines of a bar magnet, which run on through the magnet itself. A closed dashed surface surrounds only its north end. Eight lines go in through the magnet and eight come out.",
  caption: "The dashed surface encloses only the north end of the magnet. Eight field lines enter it inside the magnet and eight leave it outside. It is the same for any closed surface, because magnetic field lines have no beginning and no end. The lines are worked out for an evenly magnetised bar that reaches very far into the page. Those of a short bar have a somewhat different shape, but the count still comes out even.",
  draw() {
    const cx = 150, cy = 110, sx = 62, r = 46;
    let s = box(cx - 46, cy - 17, 92, 34) + `<clipPath id="pp-bar"><rect width="360" height="220"/></clipPath><g clip-path="url(#pp-bar)">`;
    let marks = "";
    for (const L of BAR_LINES) for (const k of [1, -1]) s += path(L.map(([x, y]) => [cx + k * x, cy - y]), "pp-a");
    BAR_LINES.forEach((L, j) => { for (let i = 1; i < L.length; i++) {
      const o = j % 2 ? 4 : -4, a = Math.hypot(L[i - 1][0] - sx, L[i - 1][1]) - r, b = Math.hypot(L[i][0] - sx, L[i][1]) - r;
      if (a * b <= 0 && a !== b) { const [x, y] = L[i], [u, v] = [L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]], q = Math.hypot(u, v); marks += b > a ? arrow(cx + x, cy - y, cx + x + (12 * u) / q, cy - y - (12 * v) / q, "pp-b", 10) : arrow(cx + x + ((o - 6) * u) / q, cy - y - ((o - 6) * v) / q, cx + x + ((o + 6) * u) / q, cy - y - ((o + 6) * v) / q, "pp-c", 6); }
    } });
    return s + "</g>" + dot(cx + sx, cy, r, "pp-dashed") + marks + text(cx - 34, cy + 5, "S", "middle", "pp-on") + text(cx + 36, cy + 5, "N", "middle", "pp-on") + arrow(264, 100, 281, 100, "pp-c", 8) + text(287, 105, "8 lines in", "start", "pp-on") + arrow(264, 122, 281, 122, "pp-b", 10) + text(287, 127, "8 lines out", "start", "pp-on");
  },
};

// ---------- induction ----------
const fluxes: Picture = {
  entries: ["magnetic-flux"], title: "The same loop, turned in the field", w: 360, h: 186, still: 0,
  alt: "A flat loop seen edge on, at three angles in the same field. Facing the field it lets all eight lines through. Turned by 60 degrees it lets four through. Turned by 90 degrees it lets none through.",
  caption: "θ is the angle between the field and the line n at right angles to the loop. Facing the field, the loop lets eight lines through. Turned by 60°, it lets half as many through, because cos 60° is ½. Edge on to the field, none pass.",
  draw() {
    let s = "";
    [0, 60, 90].forEach((d, i) => {
      const cx = 56 + 122 * i, cy = 76, th = d * DEG, L = 40;
      for (let k = -4; k < 4; k++) { const y = 10 * k + 5, thru = Math.abs(y) < L * Math.cos(th) - 1e-9; s += arrow(cx - 50, cy + y, cx + 56, cy + y, thru ? "pp-ring" : "pp-thin", 6); }
      s += line(cx - L * Math.sin(th), cy - L * Math.cos(th), cx + L * Math.sin(th), cy + L * Math.cos(th), "pp-ground") + arrow(cx, cy, cx + 38 * Math.cos(th), cy - 38 * Math.sin(th), "pp-b") + text(cx + (d ? 49 * Math.cos(th) + 2 : 46), cy - (d ? 49 * Math.sin(th) - 4 : -5), sym("n"), "middle", "pp-on");
      if (d) s += arc(cx, cy, 16, 0, th, "pp-line");
      s += text(cx, 142, d === 0 ? `${sym("θ")} = 0°` : `${sym("θ")} = ${d}°`) + text(cx, 166, `${phi("m")} = ${["", "½", ""][i]}${d === 90 ? "0" : `${sym("B")}${sym("A")}`}`);
    });
    return s + text(352, 20, sym("B"), "end");
  },
};
const generator: Picture = {
  entries: ["generator-emf", "generator-peak-emf", "faradays-law"], title: "A coil turning in a field, seen end on", w: 360, h: 206, still: 0.85, loop: 6,
  alt: "A coil seen end on turns in a field that points to the right. Beside it, two curves over one turn: the flux through the coil, dashed, and the emf, solid. The emf is largest when the flux is zero.",
  caption: "The line n is at right angles to the coil, and turns through the angle ωt. When the coil lies along the field, no flux goes through it, but the flux is changing fastest, so the emf is at its peak. The dot and cross show which way the emf drives current in the two sides of the coil.",
  draw(t) {
    const cx = 72, cy = 92, L = 46, a = (TAU * t) / 6, e = Math.sin(a), gx = 166, w = 172, H = 58, p: P = [cx - L * Math.sin(a), cy - L * Math.cos(a)], q: P = [cx + L * Math.sin(a), cy + L * Math.cos(a)];
    let s = "";
    for (const k of [-2, -1, 0, 1, 2]) s += arrow(6, cy + 24 * k, 140, cy + 24 * k, "pp-thin", 7);
    s += line(...p, ...q, "pp-ground") + arrow(cx, cy, cx + 40 * Math.cos(a), cy - 40 * Math.sin(a), "pp-c") + text(cx + 52 * Math.cos(a), cy - 52 * Math.sin(a) + 5, sym("n"), "middle", "pp-on");
    // the side at p moves along −(cos ωt, sin ωt), so v × B there is sin ωt out of the page
    s += Math.abs(e) < 0.04 ? dot(...p, 8, "pp-nut") + dot(...q, 8, "pp-nut") : e > 0 ? outOf(...p, 8) + into(...q, 8) : into(...p, 8) + outOf(...q, 8);
    s += arrow(gx, cy, 354, cy, "pp-thin", 7) + arrow(gx, cy + H + 12, gx, cy - H - 18, "pp-thin", 7) + text(350, cy + 18, sym("t")) + line(gx, cy - H, gx + w, cy - H, "pp-thin pp-dash") + text(gx - 4, cy - H + 1, `${EMF}<tspan dy="3" font-size="0.75em">0</tspan>`, "end", "pp-on");
    s += path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, cy - H * Math.sin(u)]), "pp-a") + path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, cy - 0.7 * H * Math.cos(u)]), "pp-b pp-dash");
    s += dot(gx + (a / TAU) * w, cy - H * e, 5.5, "pp-a pp-full") + dot(gx + (a / TAU) * w, cy - 0.7 * H * Math.cos(a), 5, "pp-b pp-full");
    return s + text(12, 34, sym("B"), "start", "pp-on") + line(gx, 188, gx + 26, 188, "pp-a") + text(gx + 32, 193, `emf ${EMF}`, "start") + line(gx + 88, 188, gx + 114, 188, "pp-b pp-dash") + text(gx + 120, 193, `flux ${phi("m")}`, "start") + text(cx, 193, "field to the right", "middle", "pp-small");
  },
};
const POLE = 32, WIDE = 36; // half the length of the magnet, and the radius of the coil
/** Flux through one turn, over its largest value here, with the middle of the magnet at a distance d: two poles, one at each end. */
export const magnetFlux = (d: number): number => { const f = (u: number): number => 1 - u / Math.hypot(u, WIDE); return (f(d - POLE) - f(d + POLE)) / (f(12) - f(12 + 2 * POLE)); };
export const magnetAt = (t: number): number => { const g = (u: number): number => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2; return 172 - 128 * (g(t / 2) - g((t - 3) / 2)); };
const magnetEmf = (t: number): number => -(magnetFlux(magnetAt(t + 0.001)) - magnetFlux(magnetAt(t - 0.001))) / 0.002;
const pushIn: Picture = {
  entries: ["faradays-law", "maxwell-faraday"], title: "A magnet moved into and out of place", w: 360, h: 240, still: 1.35, loop: 6,
  alt: "A bar magnet moves towards a coil with its north end first, stops, and moves back. The flux through the coil rises, stays level and falls. The emf is negative while the flux rises, zero while the magnet rests, and positive while the flux falls.",
  caption: "Only a change in the flux makes an emf. Flux to the right counts as positive. While the magnet rests near the coil, the flux is large but the emf is zero. As the north end comes nearer, the induced current makes a field that points back at the magnet, against the change, and as it leaves, the current turns round. That is the minus sign, Lenz's law.",
  draw(t) {
    const cx = 226, cy = 48, x = cx - magnetAt(t), e = magnetEmf(t), gx = 34, px = 52, f0 = 144, z = 196, ke = 26;
    let s = line(8, cy, 352, cy, "pp-thin pp-dash") + far(cx, cy, WIDE, "pp-a") + box(x - POLE, cy - 12, POLE, 24, "pp-glass") + box(x - POLE, cy - 12, 2 * POLE, 24, "pp-frame") + box(x, cy - 12, POLE, 24, "pp-block") + text(x - 16, cy + 5, "S") + text(x + 16, cy + 5, "N") + near(cx, cy, WIDE, "pp-a");
    const mid = ring(cx, cy, WIDE, Math.PI / 2)[0];
    // a positive emf drives current down the near side, so that its own field points to the right, like that of the magnet
    if (Math.abs(e) > 0.05) { const d = Math.sign(e); s += arrow(mid, cy - 14 * d, mid, cy + 16 * d, "pp-b", 12) + arrow(cx + 72 - 26 * d, cy, cx + 72 + 26 * d, cy, "pp-b") + text(cx + 72, cy - 10, "field of the", "middle", "pp-small pp-on") + text(cx + 72, cy + 21, "induced current", "middle", "pp-small pp-on"); }
    s += arrow(gx, f0, 352, f0, "pp-thin", 7) + arrow(gx, z, 352, z, "pp-thin", 7) + line(gx, 98, gx, 236, "pp-thin") + text(gx - 5, f0 - 24, phi("m"), "end") + text(gx - 5, z + 5, EMF, "end") + text(346, z + 18, sym("t"));
    s += path(range(0, 6, 150).map((u) => [gx + u * px, f0 - 38 * magnetFlux(magnetAt(u))]), "pp-a") + path(range(0, 6, 150).map((u) => [gx + u * px, z - ke * magnetEmf(u)]), "pp-b") + line(gx + t * px, 100, gx + t * px, 234, "pp-thin pp-dots");
    return s + dot(gx + t * px, f0 - 38 * magnetFlux(magnetAt(t)), 5, "pp-a pp-full") + dot(gx + t * px, z - ke * e, 5, "pp-b pp-full");
  },
};
const curlE: Picture = {
  entries: ["induced-electric-field", "maxwell-faraday"], title: "The electric field round a growing magnetic field", w: 360, h: 236, still: 0,
  alt: "A round region where a magnetic field into the page is growing. Electric field arrows run anticlockwise round it. They get longer from the middle to the edge of the region and shorter again outside it.",
  caption: "The magnetic field fills the shaded circle evenly, points into the page and is growing. It makes an electric field E that runs round in circles, also outside the circle, where there is no magnetic field. E is largest at the edge. A wire ring laid along a circle would carry an anticlockwise current, which works against the growth.",
  draw() {
    const cx = 122, cy = 118, R = 52;
    let s = dot(cx, cy, R, "pp-glass");
    for (let x = -40; x <= 40; x += 20) for (let y = -40; y <= 40; y += 20) if (Math.hypot(x, y) < R - 4) s += field(cx + x, cy + y, cx + x, cy + y, 20);
    for (const [r, turn, m] of [[26, 0, 4], [52, 30, 6], [78, 0, 6], [104, 30, 6]] as const) {
      const E = r <= R ? r / R : R / r, L = 40 * E;
      s += dot(cx, cy, r, r === R ? "pp-line" : "pp-thin pp-dots");
      for (let i = 0; i < m; i++) { const a = (turn + (360 * i) / m) * DEG; s += arrow(cx + r * Math.cos(a) + (L / 2) * Math.sin(a), cy - r * Math.sin(a) + (L / 2) * Math.cos(a), cx + r * Math.cos(a) - (L / 2) * Math.sin(a), cy - r * Math.sin(a) - (L / 2) * Math.cos(a), "pp-b", 8); }
    }
    return s + arrow(250, 40, 290, 40, "pp-b", 8) + text(298, 45, sym("E"), "start") + into(256, 84, 8) + text(270, 82, `${sym("B")} into the`, "start") + text(270, 99, "page, and", "start") + text(270, 116, "growing", "start");
  },
};
const rails: Picture = {
  entries: ["motional-emf", "motional-power"], title: "A rod pulled along two rails", w: 360, h: 224, still: 1.4, loop: 3,
  alt: "A metal rod slides to the right along two rails joined by a resistor R on the left. The field points into the page. The induced current goes up the rod and round anticlockwise, and the magnetic force on the rod points left, against the motion.",
  caption: "The rod sweeps out more area each second, so more field goes through the circuit and an emf drives a current I. The field pushes back on that current, to the left. A steady pull to the right must balance this push. Its power ends up as heat in the resistance R.",
  draw(t) {
    const y1 = 38, y2 = 158, x = 134 + 52 * t, m = (y1 + y2) / 2, rx = 34;
    let s = area([[rx, y1], [x, y1], [x, y2], [rx, y2]], "pp-area") + field(94, 54, 340, 144, 30) + line(rx, y1, 350, y1, "pp-ground") + line(rx, y2, 350, y2, "pp-ground") + line(rx, y1, rx, m - 26, "pp-line") + line(rx, m + 26, rx, y2, "pp-line") + box(rx - 8, m - 26, 16, 52, "pp-nut") + text(rx - 12, m + 5, sym("R"), "end");
    s += box(x - 4, y1 - 6, 8, y2 - y1 + 12) + vector(x + 4, m, 46, 0, "pp-a", sym("v")) + vector(x - 4, m, -40, 0, "pp-b", sym("F")); // current y in the rod: y × (−z) = −x
    s += arrow(x - 14, y2 - 12, x - 14, y2 - 40, "pp-c", 8) + text(x - 22, y2 - 18, sym("I"), "end", "pp-on") + arrow(96, y1 - 11, 62, y1 - 11, "pp-c", 8) + arrow(62, y2 + 12, 96, y2 + 12, "pp-c", 8) + text(108, y2 + 18, sym("I"));
    return s + span(62, y1 + 2, 62, y2 - 2, "") + text(56, m + 5, sym("l"), "end", "pp-on") + key(30, 206) + text(180, 211, `${sym("F")}: push of the field on ${sym("I")}`, "start", "pp-small");
  },
};
/** Current in coil 1 at time t: up in 2 s, level for 2 s, down in 1 s. Its rate of change sets the emf in coil 2. */
export const ramp = (t: number): number => (t < 2 ? t / 2 : t < 4 ? 1 : t < 5 ? 5 - t : 0);
export const rampRate = (t: number): number => (t < 2 ? 0.5 : t < 4 ? 0 : t < 5 ? -1 : 0);
const mutual: Picture = {
  entries: ["mutual-inductance", "mutual-inductance-emf"], title: "One coil acting on another", w: 360, h: 240, still: 1.2, loop: 6,
  alt: "Two separate coils on one axis. The current in coil 1 rises, stays level and falls twice as fast. The emf in coil 2 is negative while the current rises, zero while it is steady, and positive and twice as large while it falls.",
  caption: "The current I₁ in coil 1 sends flux through coil 2, and neither coil moves. Only the field lines close to the axis are drawn. Most of the lines of coil 1 turn back before they reach coil 2. While I₁ rises steadily, coil 2 gets a steady emf that acts against the change. While I₁ is steady there is none, however large it is. When I₁ falls twice as fast, the emf is twice as large and turned round.",
  draw(t) { // the lines follow the axis of coil 1: the flux inside each stays the same, so its distance from the axis grows as B^(−1/2)
    const off = (x: number): number => 3 * (1 + ((x - x1) / R) ** 2) ** 0.75;
    const x1 = 88, x2 = 236, cy = 50, R = 36, I = ramp(t), e = -rampRate(t), gx = 40, px = 50, f0 = 148, z = 194, m1 = ring(x1, cy, R, Math.PI / 2)[0], m2 = ring(x2, cy, R, Math.PI / 2)[0];
    let s = far(x1, cy, R, "pp-a") + far(x2, cy, R, "pp-b");
    if (I > 0.03) for (const k of [-1, 0, 1]) s += path(range(x1 - 40, x2 + 38, 40).map((x) => [x, cy + k * off(x)]), "pp-thin") + arrow(x2 + 38, cy + k * off(x2 + 38), x2 + 44 + 24 * I, cy + k * off(x2 + 44 + 24 * I), "pp-thin", 7);
    s += near(x1, cy, R, "pp-a") + near(x2, cy, R, "pp-b") + (I > 0.03 ? arrow(m1, cy - 15 * I - 3, m1, cy + 15 * I + 5, "pp-a", 11) : "") + (e ? arrow(m2, cy - 16 * Math.sign(e), m2, cy + 18 * Math.sign(e), "pp-b", 11) : "");
    s += text(x1 - 25, cy + 25, sym("I", "1"), "middle", "pp-on") + text(x1 + 4, 104, "coil 1", "middle", "pp-small") + text(x2 + 4, 104, "coil 2", "middle", "pp-small") + text((x1 + x2) / 2, cy - 22, phi("21"), "middle", "pp-on");
    s += arrow(gx, f0, 352, f0, "pp-thin", 7) + arrow(gx, z, 352, z, "pp-thin", 7) + line(gx, 110, gx, 234, "pp-thin") + text(gx - 6, f0 - 14, sym("I", "1"), "end") + text(gx - 6, z + 5, `${EMF}<tspan dy="3" font-size="0.75em">2</tspan>`, "end") + text(348, z + 18, sym("t"));
    s += path([[gx, f0], [gx + 2 * px, f0 - 34], [gx + 4 * px, f0 - 34], [gx + 5 * px, f0], [gx + 6 * px, f0]], "pp-a") + path([[gx, z + 16], [gx + 2 * px, z + 16], [gx + 2 * px, z], [gx + 4 * px, z], [gx + 4 * px, z - 32], [gx + 5 * px, z - 32], [gx + 5 * px, z], [gx + 6 * px, z]], "pp-b");
    return s + line(gx + t * px, 112, gx + t * px, 230, "pp-thin pp-dots") + dot(gx + t * px, f0 - 34 * I, 5, "pp-a pp-full") + dot(gx + t * px, z - 32 * e, 5, "pp-b pp-full");
  },
};

// ---------- alternating current ----------
const lc: Picture = {
  entries: ["lc-energy", "lc-charge", "lc-current", "lc-angular-frequency"], title: "Energy swinging between a capacitor and a coil", w: 360, h: 240, still: 0.62, loop: 5,
  alt: "A capacitor and a coil in one loop. Charge leaves the plates, crosses over and comes back. A column of fixed height is split between the energy of the capacitor and that of the coil. Below, the charge and the current swing a quarter of a cycle apart.",
  caption: "The capacitor starts full and discharges through the coil, with i counted as negative while it drains the upper plate. When the capacitor is empty, the current is at its largest and the coil holds all the energy. The current then charges the capacitor the other way round. The column keeps its height because this circuit has no resistance.",
  draw(t) {
    const a = (TAU * t) / 5, q = Math.cos(a), i = -Math.sin(a), l = 36, r = 176, y1 = 24, y2 = 122, m = (y1 + y2) / 2, gy = 194, gx = 34, w = 300, H = 32;
    let s = path([[l, m - 7], [l, y1], [r, y1], [r, y1 + 18]], "pp-line") + path([[l, m + 7], [l, y2], [r, y2], [r, y2 - 18]], "pp-line") + line(l - 24, m - 7, l + 24, m - 7, "pp-a") + line(l - 24, m + 7, l + 24, m + 7, "pp-a");
    s += path(range(0, 5 * TAU, 120).map((u) => [r - 9 + 9 * Math.cos(u), y1 + 18 + ((y2 - y1 - 36) * u) / (5 * TAU) + 3 * Math.sin(u)]), "pp-line");
    const k = Math.round(4 * Math.abs(q));
    for (let j = 0; j < k; j++) { const x = l - 18 + 12 * j; s += text(x, m - 12, q > 0 ? "+" : "−") + text(x, m + 21, q > 0 ? "−" : "+"); }
    // i counts as positive when it brings charge to the upper plate: to the left along the top
    s += vector(106 + 30 * i, y1, -60 * i, 0, "pp-b") + text(106, y1 + 22, sym("i")) + text(l + 32, m + 5, sym("q"), "start");
    const cx = 226, base = 122, all = 98, c = all * q * q;
    s += box(cx, base - c, 40, c, "pp-area") + box(cx, base - all, 40, all - c, "pp-area-b") + box(cx, base - all, 40, all, "pp-frame") + line(cx, base - c, cx + 40, base - c, "pp-line") + text(cx + 48, base - all + 14, `½${sym("L")}${sym("i")}²: coil`, "start") + text(cx + 48, base - 6, `${sym("q")}²/2${sym("C")}:`, "start") + text(cx + 48, base + 11, "capacitor", "start");
    s += arrow(gx, gy, 354, gy, "pp-thin", 7) + line(gx, gy - 40, gx, gy + 40, "pp-thin") + text(348, gy + 18, sym("t")) + path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, gy - H * Math.cos(u)]), "pp-a") + path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, gy + H * Math.sin(u)]), "pp-b pp-dash");
    return s + dot(gx + (a / TAU) * w, gy - H * q, 5, "pp-a pp-full") + dot(gx + (a / TAU) * w, gy - H * i, 5, "pp-b pp-full") + text(gx - 6, gy - H + 6, sym("q"), "end") + text(gx + 0.75 * w, gy - H - 7, sym("i"), "middle", "pp-on");
  },
};
export const DAMP = [0.1, 0.4]; // R/(2L) over 1/√(LC), for the two circuits
/** Charge over q₀ after an angle u = t/√(LC), with φ = 0. */
export const damped = (d: number, u: number): number => Math.exp(-d * u) * Math.cos(Math.sqrt(1 - d * d) * u);
const fading: Picture = {
  entries: ["rlc-damped-charge", "rlc-circuit-equation", "rlc-damped-angular-frequency"], title: "The same circuit with a little and with more resistance", w: 360, h: 206, still: 0,
  alt: "Two curves of the charge against time. With a small resistance the charge swings many times between two dashed curves that close in. With four times the resistance it dies away after about one swing, and crosses zero a little later.",
  caption: "The dashed lines, q₀e^(−Rt/2L) above and below zero, hold in the swings of the first curve. With four times the resistance the swings die away much sooner. They are also a little slower: the dotted curve crosses zero later. With 10 times the resistance or more, the charge would not swing at all.",
  draw() {
    const gx = 40, gy = 104, k = 11.2, H = 78, at = (d: number, f: (d: number, u: number) => number, cls: string): string => path(range(0, 27, 220).map((u) => [gx + k * u, gy - H * f(d, u)]), cls);
    return arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, 196, gx, 12, "pp-thin", 7) + text(348, gy + 18, sym("t")) + text(gx + 9, 18, sym("q"), "start") + text(gx - 5, gy - H + 5, sym("q", "0"), "end") + text(gx - 5, gy + H + 5, `−${sym("q", "0")}`, "end")
      + at(DAMP[0], (d, u) => Math.exp(-d * u), "pp-thin pp-dash") + at(DAMP[0], (d, u) => -Math.exp(-d * u), "pp-thin pp-dash") + at(DAMP[0], damped, "pp-a") + at(DAMP[1], damped, "pp-b pp-dots") + line(210, 170, 240, 170, "pp-a") + text(247, 175, `resistance ${sym("R")}`, "start") + line(210, 192, 240, 192, "pp-b pp-dots") + text(247, 197, `resistance 4${sym("R")}`, "start");
  },
};
export const LAG = 50 * DEG;
const phasors: Picture = {
  entries: ["phase-angle-rlc", "ac-voltage"], title: "Turning arrows for voltage and current", w: 360, h: 188, still: 1.1, loop: 6,
  alt: "Two arrows turn together about one point, the shorter one an angle phi behind the longer. The heights of their tips trace two sine curves, with the current's curve later than the voltage's.",
  caption: "Both arrows turn anticlockwise at the angular frequency ω. The height of each tip is the voltage v or the current i at that moment. In this series circuit the coil outweighs the capacitor, so the current is behind by the angle φ and peaks later. With only a resistor in the circuit, the two arrows would lie along the same line.",
  draw(t) {
    const cx = 78, cy = 100, V = 58, I = 38, a = (TAU * t) / 6, b = a - LAG, gx = 164, w = 180, tip = (r: number, u: number): P => [cx + r * Math.cos(u), cy - r * Math.sin(u)], x = gx + (a / TAU) * w;
    let s = dot(cx, cy, V, "pp-thin") + dot(cx, cy, I, "pp-thin pp-dots") + line(6, cy, 150, cy, "pp-thin") + arrow(gx, cy, 356, cy, "pp-thin", 7) + arrow(gx, cy + 78, gx, cy - 86, "pp-thin", 7) + text(350, cy + 18, sym("t"));
    s += line(tip(V, a)[0], tip(V, a)[1], x, tip(V, a)[1], "pp-thin pp-dash") + line(tip(I, b)[0], tip(I, b)[1], x, tip(I, b)[1], "pp-thin pp-dots") + arrow(cx, cy, ...tip(V, a), "pp-a") + arrow(cx, cy, ...tip(I, b), "pp-b") + arc(cx, cy, 24, b, a, "pp-line") + text(tip(35, a - LAG / 2)[0], tip(35, a - LAG / 2)[1] + 5, sym("φ"), "middle", "pp-on") + text(tip(V + 11, a)[0], tip(V + 11, a)[1] + 5, sym("V", "0"), "middle", "pp-on") + text(tip(I + 12, b)[0], tip(I + 12, b)[1] + 5, sym("I", "0"), "middle", "pp-on");
    s += path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, cy - V * Math.sin(u)]), "pp-a") + path(range(0, TAU, 80).map((u) => [gx + (u / TAU) * w, cy - I * Math.sin(u - LAG)]), "pp-b pp-dash") + dot(x, tip(V, a)[1], 5.5, "pp-a pp-full") + dot(x, tip(I, b)[1], 5.5, "pp-b pp-full");
    return s + text(gx + 0.25 * w, cy - V - 7, sym("v"), "middle", "pp-on") + text(gx + 0.39 * w + 38, cy - I + 14, sym("i"), "middle", "pp-on");
  },
};
export const TRIANGLE = { R: 150, XL: 130, XC: 50 };
const triangle: Picture = {
  entries: ["impedance-rlc", "phase-angle-rlc", "peak-current-rlc"], title: "Impedance as the long side of a triangle", w: 360, h: 196, still: 0,
  alt: "A right-angled triangle. Its base is the resistance R, its upright side is X L minus X C, and its long side is the impedance Z. The angle between R and Z is phi.",
  caption: "In a series circuit, the coil and the capacitor work against each other, so X_C is taken off X_L. What is left is drawn at right angles to R. The long side is the impedance Z, and the angle φ is how far the current is behind the voltage. If X_C were the larger, the triangle would point down and the current would be ahead. The peak current is V₀/Z.",
  draw() {
    const { R, XL, XC } = TRIANGLE, x = 40, y = 160, rx = x + 1.15 * R, k = 1.05, top = y - k * XL, z = y - k * (XL - XC), ph = Math.atan2(k * (XL - XC), rx - x);
    return line(rx, top, rx + 40, top, "pp-thin pp-dash") + line(rx, z, rx + 40, z, "pp-thin pp-dash") + arrow(x, y, rx, y, "pp-a") + arrow(rx, y, rx, top, "pp-c") + arrow(rx + 34, top, rx + 34, z, "pp-b") + arrow(x, y, rx, z, "pp-line", 11) + arc(x, y, 46, 0, ph, "pp-line")
      + text((x + rx) / 2, y + 20, sym("R")) + text(rx - 8, top + 16, sym("X", "L"), "end") + text(rx + 42, (top + z) / 2 + 5, sym("X", "C"), "start") + text((x + rx) / 2 - 10, (y + z) / 2 - 12, sym("Z")) + text(x + 59 * Math.cos(ph / 2), y - 59 * Math.sin(ph / 2) + 5, sym("φ")) + span(rx + 12, y, rx + 12, z, "") + text(rx + 20, (y + z) / 2 + 5, `${sym("X", "L")} − ${sym("X", "C")}`, "start");
  },
};
const rms: Picture = {
  entries: ["rms-current", "rms-voltage", "ac-current"], title: "What the rms value means", w: 360, h: 236, still: 0,
  alt: "Above, one cycle of an alternating current, with its peak and the lower rms value marked. Below, the square of the current, which is never negative. The humps above half its height would just fill the dips below it.",
  caption: "This sine-shaped current goes both ways equally, so its plain average is zero, but its square is never negative. The humps above the dashed line would just fill the dips below it, so the average of the square is half its peak. The square root of that is the rms value, about 0.71 of the peak current. A sine-shaped voltage works the same way.",
  draw() {
    const gx = 52, w = 290, y1 = 62, A = 42, y2 = 214, H = 80, x = (u: number): number => gx + (u / TAU) * w;
    let s = arrow(gx, y1, 354, y1, "pp-thin", 7) + arrow(gx, 108, gx, 8, "pp-thin", 7) + text(348, y1 + 17, sym("t")) + text(gx + 9, 14, sym("i"), "start") + line(gx, y1 - A, x(TAU), y1 - A, "pp-thin pp-dash") + line(gx, y1 - A / Math.SQRT2, x(TAU), y1 - A / Math.SQRT2, "pp-c pp-dash");
    s += text(gx - 5, y1 - A + 2, sym("I", "0"), "end") + text(gx - 5, y1 - A / Math.SQRT2 + 8, sym("I", "rms"), "end") + path(range(0, TAU, 90).map((u) => [x(u), y1 - A * Math.sin(u)]), "pp-a");
    for (const m of [Math.PI / 2, 1.5 * Math.PI]) s += area(range(m - Math.PI / 4, m + Math.PI / 4, 30).map((u) => [x(u), y2 - H * Math.sin(u) ** 2]), "pp-area-b");
    for (const [a, b] of [[0, 0.25], [0.75, 1.25], [1.75, 2]]) s += area([[x(a * Math.PI), y2 - H / 2], ...range(a * Math.PI, b * Math.PI, 30).map((u): P => [x(u), y2 - H * Math.sin(u) ** 2]), [x(b * Math.PI), y2 - H / 2]]);
    return s + arrow(gx, y2, 354, y2, "pp-thin", 7) + arrow(gx, y2, gx, y2 - H - 20, "pp-thin", 7) + text(gx + 9, y2 - H - 10, `${sym("i")}²`, "start") + line(gx, y2 - H / 2, x(TAU), y2 - H / 2, "pp-c pp-dash") + path(range(0, TAU, 90).map((u) => [x(u), y2 - H * Math.sin(u) ** 2]), "pp-a") + text(gx - 4, y2 - H / 2 + 5, `½${sym("I", "0")}²`, "end") + text(348, y2 + 17, sym("t"));
  },
};
/** Power over I₀V₀ at an angle u of the voltage, when the current is φ behind. */
export const acPower = (u: number, ph: number): number => Math.sin(u) * Math.sin(u - ph);
const powers: Picture = {
  entries: ["average-power-ac"], title: "Power at three phase angles", w: 360, h: 196, still: 0,
  alt: "Three graphs of power over one cycle. At a phase angle of 0 the power is never negative. At 60 degrees it dips below zero for part of the time. At 90 degrees it is negative as much as positive, and its average is zero.",
  caption: "Each curve is voltage times current over one cycle. The peak voltage and the peak current are the same in all three. In step, all of the power is delivered. At 60°, some flows back each cycle and the average is half as large. At 90°, as much comes back as goes in, and the average, the dashed line, is zero.",
  draw() {
    let s = "";
    [0, 60, 90].forEach((d, i) => {
      const gx = 24 + 117 * i, w = 92, y = 116, H = 84, ph = d * DEG, x = (u: number): number => gx + (u / TAU) * w, pts = range(0, TAU, 80).map((u): P => [x(u), y - H * acPower(u, ph)]), avg = Math.cos(ph) / 2;
      s += area([[gx, y], ...pts.map(([p, q]): P => [p, Math.min(q, y)]), [gx + w, y]]) + area([[gx, y], ...pts.map(([p, q]): P => [p, Math.max(q, y)]), [gx + w, y]], "pp-area-b") + line(gx, y, gx + w + 4, y, "pp-line") + line(gx, 24, gx, 162, "pp-thin") + path(pts, "pp-a") + line(gx, y - H * avg, gx + w, y - H * avg, "pp-b pp-dash") + text(gx + w / 2, 184, `${sym("φ")} = ${d}°`);
    });
    return s + text(18, 20, "power", "start", "pp-small");
  },
};
export const TUNED = [6, 2]; // Q = ω₀L/R for the two circuits; the second has three times the resistance
/** Peak current over V₀/(ω₀L), at ω = s·ω₀. */
export const answer = (Q: number, s: number): number => 1 / Math.hypot(1 / Q, s - 1 / s);
const resonance: Picture = {
  entries: ["resonance-angular-frequency-rlc", "quality-factor-rlc", "inductive-reactance", "capacitive-reactance"], title: "Where the coil and the capacitor cancel", w: 360, h: 240, still: 0,
  alt: "Above, the reactance of the coil rises with frequency and that of the capacitor falls, and they cross at omega nought. Below, the peak current is largest at the same frequency. With a small resistance the peak is high and narrow, with three times the resistance low and broad.",
  caption: "The resistor, the coil and the capacitor are in series. The coil holds back fast changes and the capacitor holds back slow ones. At ω₀ the two are equal and cancel, so only the resistance limits the current, and it is at its largest. A small resistance gives a high, narrow peak and a high quality factor. The source's peak voltage is the same throughout.",
  draw() {
    const gx = 44, k = 138, y1 = 98, u = 38, y2 = 219, H = 15.5, x = (s: number): number => gx + k * s;
    let s = arrow(gx, y1, 354, y1, "pp-thin", 7) + arrow(gx, y1, gx, 8, "pp-thin", 7) + arrow(gx, y2, 354, y2, "pp-thin", 7) + arrow(gx, y2, gx, 116, "pp-thin", 7) + line(x(1), y1 - u, x(1), y2, "pp-thin pp-dash");
    s += path(range(0, 2.05, 2).map((q) => [x(q), y1 - u * q]), "pp-a") + path(range(0.46, 2.15, 80).map((q) => [x(q), y1 - u / q]), "pp-b pp-dash") + text(x(1.8), y1 - u * 1.8 - 9, sym("X", "L"), "middle", "pp-on") + text(x(0.62), y1 - u / 0.62 - 6, sym("X", "C"), "start", "pp-on");
    s += path(range(0.05, 2.15, 200).map((q) => [x(q), y2 - H * answer(TUNED[0], q)]), "pp-a") + path(range(0.05, 2.15, 120).map((q) => [x(q), y2 - H * answer(TUNED[1], q)]), "pp-c pp-dots");
    return s + text(gx - 6, 122, sym("I", "0"), "end") + text(348, y1 + 17, sym("ω")) + text(x(1), y2 + 15, sym("ω", "0"), "middle") + line(x(1.3), 142, x(1.3) + 26, 142, "pp-a") + text(x(1.3) + 33, 147, `resistance ${sym("R")}`, "start") + line(x(1.3), 164, x(1.3) + 26, 164, "pp-c pp-dots") + text(x(1.3) + 33, 169, `resistance 3${sym("R")}`, "start") + text(348, y2 + 15, sym("ω"));
  },
};
export const TURNS = { P: 4, S: 8 };
const transformer: Picture = {
  entries: ["transformer-voltage", "transformer-current"], title: "A transformer with twice as many turns on the output side", w: 360, h: 214, still: 0,
  alt: "An iron ring with 4 turns of wire on the left and 8 on the right. The voltage on the right swings twice as far as that on the left, and the current on the right half as far.",
  caption: "The same changing flux passes through every turn of both coils. Twice as many turns therefore give twice the voltage. The output current is half the input current, so no more power comes out than goes in. This is an ideal transformer, with a resistor on the output side.",
  draw() {
    const l = 118, r = 242, top = 34, bot = 156, th = 26;
    let s = box(l, top, r - l, bot - top) + box(l + th, top + th, r - l - 2 * th, bot - top - 2 * th, "pp-nut") + box(l + th / 2, top + th / 2, r - l - th, bot - top - th, "pp-dashed") + text(180, 100, "flux", "middle", "pp-small");
    const wind = (x: number, N: number, side: number, cls: string): string => { let q = ""; const g = 8, y0 = 95 - ((N - 1) * g) / 2; for (let i = 0; i < N; i++) q += path([[x - 4 * 1, y0 + g * i + 3], [x + th + 4, y0 + g * i - 3]], cls); const o = side < 0 ? x - 4 : x + th + 4, e = side < 0 ? 3 : -3; return q + path([[o, y0 + e], [o + side * 22, y0 + e], [o + side * 22, 52]], cls) + path([[side < 0 ? x : x + th, y0 + g * N + e], [o + side * 22, y0 + g * N + e], [o + side * 22, 138]], cls) + dot(o + side * 22, 52, 3, `${cls} pp-full`) + dot(o + side * 22, 138, 3, `${cls} pp-full`); };
    s += wind(l, TURNS.P, -1, "pp-a") + wind(r - th, TURNS.S, 1, "pp-b");
    const wave = (x: number, y: number, A: number, cls: string): string => line(x, y, x + 66, y, "pp-thin") + path(range(0, TAU, 40).map((u) => [x + (u / TAU) * 66, y - A * Math.sin(u)]), cls);
    s += wave(14, 72, 17, "pp-a") + wave(14, 130, 24, "pp-a pp-dash") + wave(282, 72, 17 * (TURNS.S / TURNS.P), "pp-b") + wave(282, 130, 24 * (TURNS.P / TURNS.S), "pp-b pp-dash");
    return s + text(47, 48, sym("V", "P"), "middle", "pp-on") + text(47, 172, sym("I", "P")) + text(315, 30, `${sym("V", "S")} = 2${sym("V", "P")}`) + text(315, 172, `${sym("I", "S")} = ½${sym("I", "P")}`) + text(l + 6, 182, `${sym("N", "P")} = 4`) + text(r - 6, 182, `${sym("N", "S")} = 8`) + text(180, 206, "solid: voltage, dashed: current", "middle", "pp-small");
  },
};

// ---------- electromagnetic waves ----------
const gap: Picture = {
  entries: ["displacement-current", "maxwell-ampere"], title: "A magnetic field round a gap where no charge flows", w: 360, h: 232, still: 2.6, loop: 4,
  alt: "A steady current charges two plates. The electric field in the gap between them grows. The magnetic field runs round the wire on either side and round the gap in the same direction.",
  caption: "Charge flows in the wires but does not cross the gap. The electric field E in the gap grows as the plates fill up, and this change makes a magnetic field B round the gap, just as the current I does round the wire. The displacement current I_d in the gap is as large as the current in the wires.",
  draw(t) {
    const cy = 108, a = 158, b = 214, g = 0.12 + 0.22 * t, R = 78, xs = [54, 186, 318];
    let s = "";
    for (const x of xs) s += far(x, cy, R, "pp-c");
    s += line(8, cy, a, cy, "pp-ground") + line(b, cy, 352, cy, "pp-ground") + box(a - 6, cy - 50, 6, 100) + box(b, cy - 50, 6, 100);
    for (const y of [-34, -12, 12, 34]) s += vector(a + 2, cy + y, 52 * g, 0, "pp-b");
    for (let j = 0; j < Math.round(5 * g); j++) { const y = cy + [-14, 14, -30, 30, -44][j] + 5; s += text(a - 13, y, "+", "middle", "pp-on") + text(b + 13, y, "−", "middle", "pp-on"); }
    for (const x of xs) { const m = ring(x, cy, R, Math.PI / 2)[0]; s += near(x, cy, R, "pp-c") + arrow(m, cy + 18, m, cy + 34, "pp-c", 11); } // x × y = z: towards the reader at the top, so down the near side
    s += arrow(84, cy - 12, 126, cy - 12, "pp-a") + text(105, cy - 20, sym("I")) + arrow(240, cy - 12, 282, cy - 12, "pp-a") + text(260, cy - 20, sym("I"));
    return s + text(54, 206, sym("B")) + text(186, 206, sym("B")) + text(318, 206, sym("B")) + text(186, 226, `${sym("E")} and ${sym("I", "d")} in the gap`, "middle", "pp-small");
  },
};
const wave: Picture = {
  entries: ["electromagnetic-plane-wave", "electric-magnetic-field-ratio", "electromagnetic-wave-equation", "speed-of-light-from-constants"], title: "The two fields of a light wave", w: 360, h: 220, still: 0, loop: 4,
  alt: "A wave moves to the right along the x axis. Upright arrows for the electric field and slanted arrows for the magnetic field, at right angles to them, grow and shrink together along the axis.",
  caption: "The electric field E swings up and down, and the magnetic field B towards you and away from you. They peak together and are zero together, and the whole pattern moves at the speed c. The arrows show the fields at points along one line, not something that sticks out. The two fields have different units, so their lengths cannot be compared here.",
  draw(t) {
    const x0 = 34, cy = 104, k = TAU / 144, A = 70, f = (x: number): number => Math.cos(k * x - (TAU * t) / 4), bx = -0.42, by = 0.42; // z, towards the reader, is drawn down and to the left: y × z = x
    const E = (x: number): P => [x0 + x, cy - A * f(x)], B = (x: number): P => [x0 + x + bx * A * f(x), cy + by * A * f(x)], xs = range(0, 288, 24);
    let s = arrow(6, cy, 354, cy, "pp-line", 8);
    s += path(range(0, 288, 90).map(B), "pp-b pp-dash");
    for (const x of xs) s += vector(x0 + x, cy, B(x)[0] - x0 - x, B(x)[1] - cy, "pp-b");
    for (const x of xs) s += vector(x0 + x, cy, 0, E(x)[1] - cy, "pp-a");
    s += path(range(0, 288, 90).map(E), "pp-a");
    return s + text(350, cy + 18, sym("x")) + arrow(292, 24, 336, 24, "pp-c") + text(314, 17, sym("c")) + line(24, 204, 50, 204, "pp-a") + text(57, 209, `electric field ${sym("E")}`, "start") + line(190, 204, 216, 204, "pp-b pp-dash") + text(223, 209, `magnetic field ${sym("B")}`, "start");
  },
};
const flow: Picture = {
  entries: ["poynting-vector", "intensity-both-fields", "intensity-electric-field", "intensity-magnetic-field"], title: "Energy always flows forwards", w: 360, h: 238, still: 0,
  alt: "A wave at one moment. Where the electric field points up, the magnetic field comes out of the page. Where it points down, the magnetic field goes in. The energy flow S points right in both places. Its curve below never goes negative, and its average is half its peak.",
  caption: "Half a wave further on, both fields have turned round, so the energy flow S, at right angles to both, still points forwards, the way the wave travels. S is never negative: it rises and falls between zero and its peak. For a sine wave its average, the intensity I, is half the peak.",
  draw() {
    const gx = 40, w = 290, y1 = 66, A = 46, y2 = 214, H = 54, f = (u: number): number => Math.sin(TAU * 1.5 * u), x = (u: number): number => gx + w * u;
    let s = arrow(gx - 26, y1, 354, y1, "pp-thin", 7) + path(range(0, 1, 120).map((u) => [x(u), y1 - A * f(u)]), "pp-a");
    for (let i = 1; i < 18; i++) { const u = i / 18, v = f(u); if (i % 3) s += vector(x(u), y1, 0, -A * v, "pp-a"); }
    for (let i = 1; i < 18; i++) { const u = i / 18, v = f(u); if (i % 3) s += v > 0 ? outOf(x(u), y1, 7.5 * Math.abs(v)) : into(x(u), y1, 7.5 * Math.abs(v)); }
    for (const [u, cls] of [[1 / 6, 1], [0.5, -1], [5 / 6, 1]] as const) { s += vector(x(u), y1, 0, -A * cls, "pp-a") + arrow(x(u) - 24, 134, x(u) + 24, 134, "pp-b") + text(x(u) + 34, 139, sym("S")) + (cls > 0 ? outOf(x(u), y1, 8) : into(x(u), y1, 8)); }
    s += text(x(1 / 6), y1 - A - 6, sym("E")) + text(x(1 / 6), y1 + 25, `${sym("B")} out`, "middle", "pp-on") + text(x(0.5), y1 - 13, `${sym("B")} in`, "middle", "pp-on");
    s += arrow(gx, y2, 354, y2, "pp-thin", 7) + arrow(gx, y2, gx, y2 - H - 12, "pp-thin", 7) + area([[gx, y2], ...range(0, 1, 120).map((u): P => [x(u), y2 - H * f(u) ** 2]), [x(1), y2]], "pp-area-b") + path(range(0, 1, 120).map((u) => [x(u), y2 - H * f(u) ** 2]), "pp-b");
    return s + line(gx, y2 - H / 2, x(1), y2 - H / 2, "pp-c pp-dash") + text(gx - 8, y2 - H - 2, sym("S"), "end") + text(gx - 8, y2 - H / 2 + 5, sym("I"), "end") + text(348, y2 + 17, sym("x"));
  },
};
const lightPush: Picture = {
  entries: ["radiation-pressure-absorber", "radiation-pressure-reflector"], title: "Light that is swallowed, and light that is sent back", w: 360, h: 212, still: 1.35, loop: 3,
  alt: "Bursts of light strike two plates head on. The upper plate absorbs them. The lower one is a mirror and sends them back. The arrow for the push on the mirror is twice as long.",
  caption: "Light carries momentum, and a plate that absorbs the light takes over that momentum. A perfect mirror also has to send it back the other way, so it is pushed twice as hard. The light falls straight on both plates. The arrows show the average pressure for the same intensity I. The push of ordinary light is far too weak to feel.",
  draw(t) {
    const S = 206, len = 60, gapx = 120, burst = (x: number, y: number, back: boolean): string => { // x: distance travelled by the front of the burst since it left the edge
      const at = (d: number): P | null => { const u = x - d; if (back ? u < S - 10 || u > 2 * (S - 10) : u < 0 || u > S - 10) return null; return [10 + (back ? 2 * (S - 10) - u : u), y - 9 * Math.sin((Math.PI * d) / len) ** 2 * Math.sin((TAU * d) / 15)]; };
      const pts = range(0, len, 60).map(at).filter((p): p is P => p !== null);
      return pts.length > 1 ? path(pts, back ? "pp-c" : "pp-a") : "";
    };
    let s = "";
    for (let i = -1; i < 5; i++) { const x = 40 * t + gapx * i; s += burst(x, 52, false) + burst(x, 140, false) + burst(x, 168, true); }
    s += box(S, 22, 16, 60) + box(S, 122, 16, 60, "pp-glass") + box(S, 122, 16, 60, "pp-frame") + line(S, 122, S, 182, "pp-ground") + arrow(S + 18, 52, S + 18 + 48, 52, "pp-b") + text(S + 78, 57, sym("p"), "start") + arrow(S + 18, 152, S + 18 + 96, 152, "pp-b") + text(S + 126, 157, `2${sym("p")}`, "start");
    return s + text(S + 8, 14, "absorber", "middle", "pp-small") + text(S + 8, 114, "mirror", "middle", "pp-small") + text(12, 30, `light, intensity ${sym("I")}`, "start", "pp-small") + text(12, 118, `light, intensity ${sym("I")}`, "start", "pp-small") + text(12, 200, "sent back", "start", "pp-small");
  },
};

// Added 26 December 2026.
export const CORE = { chi: 2, lines: 2 }; // the current alone makes 2 lines, the material χ times as many
const core: Picture = {
  entries: ["magnetic-permeability", "magnetic-field-solenoid-with-core"], title: "The same coil, empty and filled", w: 360, h: 206, still: 0,
  alt: "Two coils cut open, with the same turns and current. The empty one has two field lines. The one filled with a material has many small arrows inside, all pointing along the field, and six field lines: the same two, and four dashed ones.",
  caption: "Both long coils, drawn short, carry the same current I and have n turns on each metre, which alone gives the field B₀. A made-up material fills the right coil: its atomic magnets, the small arrows, line up and add χ times as much again, the dashed lines. The total is B = μnI, with the permeability μ = (1 + χ)μ₀. For most materials χ is far too small to draw; for iron it can be thousands, and is not one fixed number.",
  draw() {
    const w = 144, N = 7, d = w / N, y1 = 40, y2 = 132, m = (y1 + y2) / 2, B0 = sym("B", "0"), chi = sym("χ");
    let s = "";
    for (const [x, full] of [[14, false], [200, true]] as const) {
      const all = CORE.lines * (full ? 1 + CORE.chi : 1);
      if (full) s += box(x, y1 + 7, w, y2 - y1 - 14, "pp-area-b");
      for (let i = 0; i < all; i++) { const y = m + (i - (all - 1) / 2) * (full ? 13 : 39), own = !full || i === 1 || i === 4; s += arrow(x - 6, y, x + w + 8, y, own ? "pp-a" : "pp-c pp-dash", 8); }
      if (full) for (const k of [-2, 0, 2]) for (let j = 0; j < 4; j++) s += arrow(x + 12 + 35 * j + (k ? 0 : 9), m + 13 * k, x + 25 + 35 * j + (k ? 0 : 9), m + 13 * k, "pp-line", 6);
      for (let i = 0; i < N; i++) s += outOf(x + d * (i + 0.5), y1, 5) + into(x + d * (i + 0.5), y2, 5);
      s += text(x + w / 2, 22, full ? `filled, ${chi} = ${CORE.chi}` : "empty") + text(x + w / 2, 164, full ? `${sym("B")} = (1 + ${chi})${B0} = 3${B0}` : `${B0} = ${mu0}${sym("n")}${sym("I")}`);
      if (full) s += text(x + w / 2, 190, `${sym("μ")} = 3${mu0}`);
    }
    return s;
  },
};
const own: Picture = {
  entries: ["self-inductance-emf"], title: "A coil resists a change in its own current", w: 360, h: 230, still: 1.2, loop: 6,
  alt: "A coil in a wire, with an arrow for its current and one for its emf. Below, two graphs against time. While the current rises, the emf is negative and its arrow points against the current. While the current is steady there is no emf. While the current falls twice as fast, the emf is positive and twice as large.",
  caption: "While the current I rises steadily, the coil makes a steady emf ℰ that pushes against it, so it counts as negative. While I is steady there is no emf, however large I is. When I falls twice as fast, ℰ is twice as large and turned round: now it tries to keep the current going. That is Lenz's law, the minus sign in the formula, for a coil whose self-inductance L does not change.",
  draw(t) {
    const cy = 44, I = ramp(t), e = -rampRate(t), gx = 40, px = 50, f0 = 138, z = 180, a = 118, b = 262, N = 7;
    let s = line(20, cy, a, cy, "pp-line") + line(b, cy, 340, cy, "pp-line") + path(range(0, TAU * N, 24 * N).map((u): P => [a + ((b - a) * u) / (TAU * N) - 12 * Math.sin(u), cy - 13 * (1 - Math.cos(u))]), "pp-line");
    s += (I > 0.08 ? arrow(28, cy - 13, 28 + 60 * I, cy - 13, "pp-a", Math.min(9, 40 * I)) : "") + text(20, cy - 9, sym("I"), "end") + (e ? arrow(190 - 36 * e, cy + 20, 190 + 36 * e, cy + 20, "pp-b", 10) + text(190 + 36 * Math.abs(e) + 14, cy + 25, EMF) : text(190, cy + 25, `${EMF} = 0`));
    s += arrow(gx, f0, 352, f0, "pp-thin", 7) + arrow(gx, z, 352, z, "pp-thin", 7) + line(gx, 98, gx, 222, "pp-thin") + text(gx - 6, f0 - 14, sym("I"), "end") + text(gx - 6, z + 5, EMF, "end") + text(348, z + 18, sym("t"));
    s += path([[gx, f0], [gx + 2 * px, f0 - 34], [gx + 4 * px, f0 - 34], [gx + 5 * px, f0], [gx + 6 * px, f0]], "pp-a") + path([[gx, z + 16], [gx + 2 * px, z + 16], [gx + 2 * px, z], [gx + 4 * px, z], [gx + 4 * px, z - 32], [gx + 5 * px, z - 32], [gx + 5 * px, z], [gx + 6 * px, z]], "pp-b");
    return s + line(gx + t * px, 98, gx + t * px, 220, "pp-thin pp-dots") + dot(gx + t * px, f0 - 34 * I, 5, "pp-a pp-full") + dot(gx + t * px, z - 32 * e, 5, "pp-b pp-full");
  },
};
export const HOOP = { R1: 40, R2: 120, h: 70, at: [45, 56.25, 70.3125, 87.890625, 109.86328125] }; // the marks stand 1.25 times as far out each time: as dense as 1/r
const hoop: Picture = {
  entries: ["inductance-toroid"], title: "Inside a ring-shaped coil", w: 360, h: 212, still: 0,
  alt: "A ring with a rectangular cross-section, cut in half through its axis. Two rectangles are the cut faces, from R1 to R2 from the axis and of height h. The field goes into the page in the right one and out of it in the left one, with the marks closest together near the inner edge.",
  caption: "A ring-shaped coil is cut in half through its axis, and the arrows round each cut face show the current in one turn. The field B runs round inside the ring and gets weaker further out, as 1/r, where r is the distance from the axis. So the flux through a turn is added up in narrow strips, one of them coloured, and that gives the logarithm of R₂/R₁. For a tightly wound coil with nothing magnetic inside, twice the height h doubles the inductance, and twice the number of turns makes it four times as large.",
  draw() {
    const { R1, R2, h, at } = HOOP, cx = 172, y1 = 58, y2 = y1 + h, half = (R: number, y: number): P[] => range(0, Math.PI, 40).map((a) => [cx + R * Math.cos(a), y - 0.2 * R * Math.sin(a)]);
    let s = area([...half(R2, y1), ...half(R1, y1).reverse()], "pp-glass") + area([...half(R1, y1), ...half(R1, y2).reverse()], "pp-area") + path(half(R2, y1), "pp-thin") + path(half(R1, y1), "pp-thin") + path(half(R1, y2), "pp-thin");
    s += line(cx, 14, cx, 194, "pp-dashed") + box(cx + 76, y1, 6, h, "pp-b pp-full");
    for (const k of [1, -1]) {
      const X = (r: number): number => cx + k * r;
      s += box(Math.min(X(R1), X(R2)), y1, R2 - R1, h, "pp-frame");
      for (const r of at) for (let j = 0; j < 4; j++) { const x = X(r), y = y1 + h * (j + 0.5) / 4; s += k > 0 ? line(x - 3.2, y - 3.2, x + 3.2, y + 3.2, "pp-a pp-faint") + line(x - 3.2, y + 3.2, x + 3.2, y - 3.2, "pp-a pp-faint") : dot(x, y, 2.2, "pp-a pp-full"); }
      s += arrow(X(R1), y2 - 20, X(R1), y1 + 26, "pp-c", 9) + arrow(X(R1 + 24), y1, X(R2 - 26), y1, "pp-c", 9) + arrow(X(R2), y1 + 22, X(R2), y2 - 24, "pp-c", 9) + arrow(X(R2 - 24), y2, X(R1 + 26), y2, "pp-c", 9);
    }
    for (const [R, y] of [[R1, 154], [R2, 182]] as const) s += line(cx + R, y2 + 4, cx + R, y, "pp-thin pp-dots") + span(cx, y, cx + R, y, "") + text(cx + R + 8, y + 5, sym("R", R === R1 ? "1" : "2"), "start");
    return s + span(cx + R2 + 18, y1, cx + R2 + 18, y2, "") + text(cx + R2 + 26, (y1 + y2) / 2 + 5, sym("h"), "start") + text(cx - 80, y2 + 24, `${sym("B")} out`) + text(cx + 94, y2 + 24, `${sym("B")} in`);
  },
};
export const BUILD = { low: 30, high: 120 }; // power at the end, for I and for 2I
const buildUp: Picture = {
  entries: ["inductor-energy"], title: "Twice the current, four times the energy", w: 360, h: 212, still: 0,
  alt: "Power going into a coil against time: two triangles that end at the same moment. The one for twice the current is four times as high as the other. A small graph shows the two currents rising in straight lines, one twice as steep as the other.",
  caption: "The current rises steadily, so the emf of the coil is steady, and the power needed to work against it grows in step with the current. The narrow strip is the energy put in during one short moment, and the whole triangle is the energy stored. For twice the current in the same time, both the emf and the final current are twice as large, so four times the energy is stored. As long as the self-inductance L stays the same, the result does not depend on how the current rose.",
  draw() {
    const x = 50, y = 178, w = 222, { low, high } = BUILD, u = 0.66, gx = 78, gy = 84;
    let s = area([[x, y], [x + w, y], [x + w, y - high]]) + area([[x, y], [x + w, y], [x + w, y - low]], "pp-area-b") + area([[x + u * w, y], [x + (u + 0.03) * w, y], [x + (u + 0.03) * w, y - (u + 0.03) * low], [x + u * w, y - u * low]], "pp-c pp-full");
    s += axes(x, y, 300, 160, "", "") + text(350, y + 18, "time", "end") + text(x - 6, 26, "power", "end") + line(x + w, y + 5, x + w, y - high, "pp-line pp-dash") + line(x, y, x + w, y - high, "pp-a") + line(x, y, x + w, y - low, "pp-b");
    s += text(x + w + 8, y - high + 10, `up to 2${sym("I")}:`, "start") + text(x + w + 8, y - high + 30, `energy 4${sym("U")}`, "start") + text(x + w + 8, y - 30, `up to ${sym("I")}:`, "start") + text(x + w + 8, y - 10, `energy ${sym("U")}`, "start");
    return s + axes(gx, gy, 88, 62, "", "") + text(gx + 6, 30, "current", "start", "pp-small") + line(gx, gy, gx + 70, gy - 40, "pp-a") + line(gx, gy, gx + 70, gy - 20, "pp-b") + text(gx + 75, gy - 35, `2${sym("I")}`, "start") + text(gx + 75, gy - 14, sym("I"), "start");
  },
};
export const CABLES = [{ x: 60, R1: 24, R2: 48 }, { x: 180, R1: 12, R2: 48 }, { x: 300, R1: 48 / 1.1, R2: 48 }];
/** Inductance of a cable in microhenries per metre: μ₀/(2π) is 0.2 of them. */
export const perMetre = (ratio: number): number => 0.2 * Math.log(ratio);
const cables: Picture = {
  entries: ["inductance-coaxial-cable"], title: "Three cables, cut across", w: 360, h: 206, still: 0,
  alt: "Cross-sections of three cables, each with a thin inner tube and an outer one. The current comes out of the page in the inner tube and goes back in the outer one. Field arrows run round between them, longer near the inner tube. The ratios of the radii are 2, 4 and 1.1, with 0.14, 0.28 and 0.02 microhenries per metre.",
  caption: "Both conductors are thin tubes. The inner one carries the current towards you and the outer one carries it back, so there is a magnetic field B only between them, weaker further out. The energy of that field is ½LI² for a current I, which gives the inductance L. Only the ratio of the radii counts: with 4 in place of 2 each metre has twice the inductance, and as the two radii come together it shrinks towards zero.",
  draw() {
    const cy = 70, K = 18 * 28;
    let s = "";
    CABLES.forEach(({ x, R1, R2 }, i) => {
      s += dot(x, cy, R2, "pp-line") + dot(x, cy, R1, "pp-line");
      for (const [j, r] of [[29, 35.5, 42], [18, 30, 42], []][i].entries()) for (let k = 0; k < 4; k++) { const a = (45 + 90 * k + [0, 22, -22][j]) * DEG, L = K / r / 2, u = Math.cos(a), v = Math.sin(a); s += arrow(x + r * u + L * v, cy - r * v + L * u, x + r * u - L * v, cy - r * v - L * u, "pp-b", 6); }
      for (let k = 0; k < 10; k++) { const a = (36 * k + 18) * DEG, b = (36 * k + (i === 2 ? 0 : 18)) * DEG, X = x + R2 * Math.cos(b), Y = cy - R2 * Math.sin(b); s += dot(x + R1 * Math.cos(a), cy - R1 * Math.sin(a), 2.4, "pp-a pp-full") + line(X - 3, Y - 3, X + 3, Y + 3, "pp-a") + line(X - 3, Y + 3, X + 3, Y - 3, "pp-a"); }
      s += text(x, 144, `${sym("R", "2")}/${sym("R", "1")} = ${Math.round((R2 / R1) * 10) / 10}`) + text(x, 165, `${perMetre(R2 / R1).toFixed(2)} μH per m`);
    });
    const { x, R1, R2 } = CABLES[0];
    s += line(x, cy, x + R1, cy, "pp-line") + text(x + 1, cy + 15, sym("R", "1")) + line(x, cy, x, cy - R2, "pp-line") + text(x, 13, sym("R", "2")) + dot(x, cy, 2.2, "pp-line pp-full") + text(130, 36, sym("B")) + line(137, 38, 155, 47, "pp-thin");
    return s + dot(62, 189, 2.4, "pp-a pp-full") + text(72, 194, "out of the page", "start", "pp-small") + line(203, 186, 209, 192, "pp-a") + line(203, 192, 209, 186, "pp-a") + text(217, 194, "into the page", "start", "pp-small");
  },
};
export const HUMP = { wavelength: 140, H: 70 };
/** Energy density along the wave as a share of its peak: the square of the field. */
export const humps = (x: number, t = 0): number => Math.sin((TAU * x) / HUMP.wavelength - (TAU * t) / 4) ** 2;
const carriedAlong: Picture = {
  entries: ["energy-density-electromagnetic-wave"], title: "Where a wave keeps its energy", w: 360, h: 236, still: 0, loop: 4,
  alt: "Above, the electric field of a wave along a line. Below, its energy density: two humps in each wavelength, one where the field is largest upwards and one where it is largest downwards. Each hump is split into an electric half and a magnetic half of equal thickness.",
  caption: "The energy sits where the fields are strong, whichever way they point, so the energy density u has two humps in each wavelength. At every place the electric and the magnetic field hold equal shares. The humps travel with the wave at the speed c. Averaged over a whole wavelength, u is half its peak value, for a plane sine wave in free space.",
  draw(t) {
    const gx = 62, w = 2 * HUMP.wavelength, y1 = 50, A = 32, y2 = 194, { H, wavelength } = HUMP, xs = range(0, w, 140), f = (x: number): number => Math.sin((TAU * x) / wavelength - (TAU * t) / 4), up = (k: number): P[] => xs.map((x) => [gx + x, y2 - k * H * humps(x, t)]);
    let s = arrow(gx - 10, y1, 354, y1, "pp-thin", 7);
    for (let i = -7; i < 14; i++) { const x = (i + 0.5) * 20 + (wavelength * t) / 4; if (x > 1 && x < w) s += vector(gx + x, y1, 0, -A * f(x), "pp-a"); }
    s += path(xs.map((x) => [gx + x, y1 - A * f(x)]), "pp-a") + text(gx - 18, y1 + 5, sym("E")) + arrow(300, 100, 340, 100, "pp-c") + text(290, 105, sym("c"));
    s += area([[gx, y2], ...up(0.5), [gx + w, y2]]) + area([...up(1), ...up(0.5).reverse()], "pp-area-b") + path(up(0.5), "pp-a pp-dots") + path(up(1), "pp-b") + arrow(gx, y2, 354, y2, "pp-thin", 7) + arrow(gx, y2, gx, y2 - H - 16, "pp-thin", 7);
    s += line(gx, y2 - H / 2, gx + w, y2 - H / 2, "pp-c pp-dash") + text(gx - 6, y2 - H - 4, sym("u"), "end") + text(gx - 6, y2 - H / 2 + 5, "average", "end", "pp-small");
    return s + box(66, 210, 18, 12, "pp-area") + box(66, 210, 18, 12, "pp-frame") + text(90, 221, "electric half", "start", "pp-small") + box(206, 210, 18, 12, "pp-area-b") + box(206, 210, 18, 12, "pp-frame") + text(230, 221, "magnetic half", "start", "pp-small");
  },
};

export const MAGNETISM: Picture[] = [
  deflect, sameTurn, wirePush, selector, spectrometer, hall, cyclotron, loopTurn, wireField, ampere, element, pair, loopField, endField, denser, toroid, noPoles,
  fluxes, generator, pushIn, curlE, rails, mutual, lc, fading, phasors, triangle, rms, powers, resonance, transformer, gap, wave, flow, lightPush,
  core, own, hoop, buildUp, cables, carriedAlong,
];
