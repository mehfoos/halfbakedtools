// Drawings: the flow of fluids and gases, water waves, air and ocean, and a few machines and vessels.
import { arc, area, arrow, axes, box, DEG, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
/** An upright length with its label to the right (or to the left when dx is negative). */
const upright = (x: number, y1: number, y2: number, label: string, dx = 9): string =>
  line(x, y1, x, y2, "pp-line") + line(x - 4, y1, x + 4, y1, "pp-line") + line(x - 4, y2, x + 4, y2, "pp-line") + text(x + dx, (y1 + y2) / 2 + 5, label, dx > 0 ? "start" : "end", "pp-on");
const smooth = (u: number): number => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
/** Place, after t seconds, of something that starts at x0 and moves at speed(x). */
function trip(speed: (x: number) => number, x0: number, x1: number, dt = 0.02): (t: number) => number {
  const xs = [x0]; while (xs[xs.length - 1]! < x1 && xs.length < 5000) { const x = xs[xs.length - 1]!, m = x + (speed(x) * dt) / 2; xs.push(x + speed(m) * dt); }
  return (t) => { const j = t / dt, i = Math.floor(j); return i < 0 || i + 1 >= xs.length ? NaN : xs[i]! + (xs[i + 1]! - xs[i]!) * (j - i); };
}
/** The root of a rising function between a and b. */
export function root(f: (x: number) => number, a: number, b: number): number { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return a; }
/** Part of a slanted line, through (px, py) with direction d, that lies inside a frame. */
function clip(px: number, py: number, dx: number, dy: number, x: number, y: number, w: number, h: number): Pt[] {
  let a = -1e4, b = 1e4;
  for (const [p, d, lo, hi] of [[px, dx, x, x + w], [py, dy, y, y + h]] as const) { if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return []; continue; } const u = (lo - p) / d, v = (hi - p) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
  return a < b ? [[px + a * dx, py + a * dy], [px + b * dx, py + b * dy]] : [];
}

// ---------- viscous flow ----------
export const couette = (y: number): number => y; // u/U at y/h, from the plate at rest
export const channelFlow = (y: number): number => 1 - y * y; // u over the greatest speed, at y/h from the middle
const profiles: Picture = {
  entries: ["couette-flow-speed", "channel-flow-speed", "newton-viscosity-law"], title: "Dragged by a plate, or pushed by pressure", w: 360, h: 204, still: 0.5, loop: 4,
  alt: "Two flat gaps full of fluid. On the left the upper plate slides and the arrows for the speed grow evenly from the lower plate to the upper one. On the right both walls are still and the arrows form a parabola, longest in the middle.",
  caption: "The arrows show the speed u, and the dots drift at that speed. On the left only the sliding plate drives the fluid, so the speed grows evenly across the gap h, and the friction between layers is the same everywhere. On the right falling pressure drives it: h is half the gap, and the friction is greatest at the walls, where the speed changes fastest. Both flows are steady and smooth, and the fluid sticks to the walls.",
  draw(t) {
    const top = 48, H = 112, bot = top + H, U = 58, gap = 20, W = 60;
    const panel = (x: number, rows: number[], u: (f: number) => number, Y: (f: number) => number): string => rect(x, top, 156, H, "pp-water") + path(range(rows[0]!, rows[rows.length - 1]!, 40).map((f) => [x + 8 + U * u(f), Y(f)]), "pp-b") + line(x + 8, top, x + 8, bot, "pp-thin")
      + rows.map((f) => (u(f) * U < 6 ? "" : arrow(x + 8, Y(f), x + 8 + U * u(f), Y(f), "pp-a", Math.min(8, u(f) * U * 0.5))) + (u(f) > 0 && Math.abs(f) < 1 ? [0, 1, 2].map((i) => dot(x + 73 + ((i * gap + u(f) * gap * t) % W), Y(f), 2.4, "pp-a pp-full")).join("") : "")).join("");
    const mid = top + H / 2, q = Math.sqrt(3) / 2, slide = (t * gap) % 26;
    return panel(10, [0, 0.25, 0.5, 0.75, 1], couette, (f) => bot - f * H) + panel(194, [-1, -q, -0.5, 0, 0.5, q, 1], channelFlow, (f) => mid - (f * H) / 2)
      + box(10, bot, 156, 10) + box(10, top - 10, 156, 10) + range(0, 5, 5).map((i) => line(12 + i * 26 + slide, top - 9, 12 + i * 26 + slide, top - 1, "pp-line")).join("") + arrow(18, top - 20, 18 + U, top - 20, "pp-a") + text(18 + U + 9, top - 15, sym("U"), "start")
      + box(194, bot, 156, 10) + box(194, top - 10, 156, 10) + upright(157, bot, top, sym("h"), -7) + upright(343, mid, top, sym("h"), -7) + line(194, mid, 350, mid, "pp-thin pp-dash")
      + text(230, 24, "high pressure", "middle", "pp-small") + text(322, 24, "low", "middle", "pp-small") + arrow(276, 19, 302, 19, "pp-line", 7) + text(88, bot + 28, "upper plate slides") + text(272, bot + 28, "both walls at rest");
  },
};
/** Depth reached for two plates: the second swings four times as often. Reach = √(2ν/ω). */
export const SHAKEN = [{ omega: 1, delta: 48 }, { omega: 4, delta: 24 }];
const shaken: Picture = {
  entries: ["viscous-penetration-depth"], title: "How far a shaken plate is felt", w: 360, h: 218, still: 0.7, loop: 8,
  alt: "Two plates slide back and forth under a fluid, the second four times as often. The moving layer of fluid is half as thick above the second plate. Arrows show the speed at each height, and dashed curves the greatest speed there.",
  caption: "The arrows show the speed of the fluid at each height, and the dashed curves the greatest speed ever reached there. At the height δ that is 37% of the speed of the plate. The right plate swings four times as often in the same fluid, so its layer is half as thick. The flow is smooth, and any other wall is far away.",
  draw(t) {
    const g = 190, top = 20, U = 56;
    return SHAKEN.map(({ omega, delta }, i) => {
      const cx = 90 + i * 180, w = ((2 * Math.PI) / 8) * omega, env = (y: number): number => U * Math.exp(-y / delta), u = (y: number): number => env(y) * Math.cos(w * t - y / delta), ys = range(0, g - top, 60);
      return rect(cx - 82, top, 164, g - top, "pp-water") + [1, -1].map((s) => path(ys.map((y) => [cx + s * env(y), g - y]), "pp-thin pp-dash")).join("") + line(cx, top, cx, g, "pp-thin") + path(ys.map((y) => [cx + u(y), g - y]), "pp-b")
        + range(0, 144, 12).map((y) => (Math.abs(u(y)) > 5 ? arrow(cx, g - y, cx + u(y), g - y, "pp-a", Math.min(7, Math.abs(u(y)) * 0.5)) : "")).join("") + box(cx - 60 + (16 / omega) * Math.sin(w * t), g, 120, 10) + line(cx - 70, g - delta, cx + 70, g - delta, "pp-c pp-dots") + upright(cx + 74, g, g - delta, "", 0) + text(cx + 68, g - delta - 7, sym("δ"), "middle", "pp-on") + text(cx - 76, top + 17, i ? `4${sym("ω")}` : sym("ω"), "start");
    }).join("");
  },
};

// ---------- how a flow moves ----------
/** Half the height of a channel that narrows to half, and the speed, which goes the other way. */
export const NARROW = { wide: 42, thin: 21, a: 120, b: 230, slow: 30 };
export const halfHeight = (x: number): number => NARROW.wide + (NARROW.thin - NARROW.wide) * smooth((x - NARROW.a) / (NARROW.b - NARROW.a));
export const narrowSpeed = (x: number): number => (NARROW.slow * NARROW.wide) / halfHeight(x);
const narrowTrip = trip(narrowSpeed, -60, 460);
const narrowing: Picture = {
  entries: ["fluid-acceleration", "incompressible-flow-condition", "euler-flow-equation"], title: "Steady flow, and yet every parcel speeds up", w: 360, h: 226, still: 1.5, loop: 3,
  alt: "Water flows through a flat channel that narrows to half its height. Marked parcels of water grow longer and thinner and move faster in the narrow part. A graph below shows the pressure falling where the channel narrows.",
  caption: "At any one place the speed never changes, but each marked parcel drifts to where the flow is faster. It gets thinner and longer and keeps its area, because the water cannot be squeezed. The push comes from the pressure p, which falls towards the narrow part. The channel has flat sides in front and behind, and friction is left out.",
  draw(t) {
    const cy = 54, xs = range(0, 360, 60), wall = (s: number): Pt[] => xs.map((x) => [x, cy + s * halfHeight(x)]), gy = 206, k = 13;
    const parcels = range(0, 4, 4).map((i) => { const a = narrowTrip(t + i * 3), b = narrowTrip(t + i * 3 + 1.1); if (!(a < 360 && b > 0)) return ""; const p = range(Math.max(0, a), Math.min(360, b), 16); return area([...p.map((x): Pt => [x, cy - 0.5 * halfHeight(x)]), ...p.map((x): Pt => [x, cy + 0.5 * halfHeight(x)]).reverse()], "pp-block"); }).join("");
    return area([...wall(-1), ...wall(1).reverse()], "pp-water") + parcels + path(wall(-1), "pp-ground") + path(wall(1), "pp-ground") + arrow(50, 116, 50 + NARROW.slow, 116, "pp-a") + text(42, 121, sym("u"), "end") + arrow(262, 116, 262 + 2 * NARROW.slow, 116, "pp-a") + text(254, 121, `2${sym("u")}`, "end")
      + arrow(24, gy, 352, gy, "pp-thin", 7) + arrow(24, gy, 24, 138, "pp-thin", 7) + text(16, 150, sym("p"), "end") + text(346, gy + 17, sym("x")) + path(xs.filter((x) => x >= 24 && x <= 340).map((x) => [x, gy - 54 + ((narrowSpeed(x) / NARROW.slow) ** 2 - 1) * k]), "pp-b");
  },
};
const paddle = (x: number, y: number, a: number): string => [0, 1, 2, 3].map((i) => line(x, y, x + 13 * Math.cos(a + (i * Math.PI) / 2), y - 13 * Math.sin(a + (i * Math.PI) / 2), i ? "pp-line" : "pp-b pp-thick")).join("") + dot(x + 13 * Math.cos(a), y - 13 * Math.sin(a), 3, "pp-b pp-full");
const paddles: Picture = {
  entries: ["vorticity", "line-vortex-speed"], title: "Does a tiny paddle wheel turn?", w: 360, h: 176, still: 3, loop: 8,
  alt: "A small paddle wheel in three flows. In layers that slide over each other it turns on the spot. In water that turns like a wheel it goes round and turns as well. Round a vortex it goes round but keeps pointing the same way.",
  caption: "One arm of each paddle wheel is marked. In sliding layers the wheel turns although the flow is straight, and in water that turns like a solid wheel it turns once in each round. Round a line vortex, away from its middle, it goes round but always points the same way. Zero vorticity means no spin on the spot, not a straight path.",
  draw(t) {
    const cy = 74, w = (2 * Math.PI) / 8, a = w * t, R = 36, turn = (cx: number, r: number, v: number): string => [45, 225].map((d) => { const u = d * DEG, x = cx + r * Math.cos(u), y = cy - r * Math.sin(u); return arrow(x, y, x - v * Math.sin(u), y - v * Math.cos(u), "pp-a", 7); }).join("");
    return line(120, 10, 120, 130, "pp-thin") + line(240, 10, 240, 130, "pp-thin") + [-48, -32, 32, 48].map((y) => arrow(60 - 0.42 * y, cy - y, 60 + 0.42 * y, cy - y, "pp-a", 7)).join("") + dot(60, cy, 15, "pp-nut") + paddle(60, cy, -a)
      + dot(180, cy, 26, "pp-dashed") + dot(180, cy, 52, "pp-dashed") + dot(180, cy, 2.5, "pp-line pp-full") + turn(180, 26, 13) + turn(180, 52, 26) + paddle(180 + R * Math.cos(a), cy - R * Math.sin(a), a)
      + dot(300, cy, 26, "pp-dashed") + dot(300, cy, 52, "pp-dashed") + dot(300, cy, 2.5, "pp-line pp-full") + turn(300, 26, 26) + turn(300, 52, 13) + paddle(300 + R * Math.cos(a), cy - R * Math.sin(a), 0.6)
      + text(60, 148, "sliding layers") + text(180, 148, "like a wheel") + text(300, 148, "line vortex") + text(60, 168, `${sym("ω")} below 0`) + text(180, 168, `${sym("ω")} above 0`) + text(300, 168, `${sym("ω")} = 0`);
  },
};
/** A loop of 3 by 3 units, one unit above still water, in a flow with u = y. Counter-clockwise, side by side. */
export const LOOP = { side: 3, low: 1, sums: { bottom: 3, right: 0, top: -12, left: 0 }, cells: 9, cell: -1 };
const roundLoop: Picture = {
  entries: ["circulation", "circulation-from-vorticity"], title: "Round the edge, or all the spin inside", w: 360, h: 210, still: 0,
  alt: "Left: a square loop in a flow that gets faster upwards. Going round counter-clockwise, the bottom side counts plus 3, the top side minus 12 and the upright sides nothing. Right: the same square cut into nine cells, each with minus 1.",
  caption: "The square is 3 units wide. The flow has the speed 1 along its bottom side and 4 along its top side, and it crosses the upright sides at right angles. Go round counter-clockwise and add up speed along your path times length: +3 with the flow at the bottom, −12 against it at the top, so the circulation Γ is −9. Each of the nine cells has a vorticity of −1 and an area of 1, which gives −9 again: negative, because the fluid spins clockwise.",
  draw() {
    const k = 34, g = 172, x = 74, y = (h: number): number => g - h * k, c = (i: number): string => { const cx = 232 + (i % 3) * k + k / 2, cy = y(1 + Math.floor(i / 3)) - k / 2; return arc(cx, cy, 13, 2.6, -2.2, "pp-a") + arrow(cx + 13 * Math.cos(-2.2), cy - 13 * Math.sin(-2.2), cx + 13 * Math.cos(-2.75), cy - 13 * Math.sin(-2.75), "pp-a", 7) + text(cx, cy + 5, "−1", "middle", "pp-small"); };
    const side = (x1: number, y1: number, x2: number, y2: number): string => line(x1, y1, x2, y2, "pp-b") + arrow(x1, y1, x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6, "pp-b", 10);
    return rect(6, y(4.4), 204, 4.4 * k, "pp-water") + line(6, g, 210, g, "pp-thin") + [1, 2, 3, 4].map((h) => arrow(10, y(h), 10 + 13 * h, y(h), "pp-a", 8)).join("") + line(10, g, 10 + 13 * 4.4, y(4.4), "pp-thin pp-dash") + text(16, y(4) + 18, sym("u"), "start")
      + side(x, y(1), x + 3 * k, y(1)) + side(x + 3 * k, y(1), x + 3 * k, y(4)) + side(x + 3 * k, y(4), x, y(4)) + side(x, y(4), x, y(1)) + text(x + 1.5 * k, y(1) + 19, "+3") + text(x + 1.5 * k, y(4) + 20, "−12") + text(x + 3 * k + 9, y(2.5) + 5, "0", "start") + text(x + 11, y(2.5) + 5, "0", "start")
      + range(0, 3, 3).map((i) => line(232 + i * k, y(1), 232 + i * k, y(4), i % 3 ? "pp-thin" : "pp-b") + line(232, y(1 + i), 232 + 3 * k, y(1 + i), i % 3 ? "pp-thin" : "pp-b")).join("") + range(0, 8, 8).map(c).join("") + text(110, 197, `${sym("Γ")} = 3 + 0 − 12 + 0 = −9`) + text(283, 197, "9 × (−1) = −9");
  },
};
/** Radii of a vortex tube in the drawing at its two marked places, and turns in 8 seconds. */
export const TUBE = { r1: 48, r2: 24, turns1: 1, turns2: 4 };
const tube: Picture = {
  entries: ["vortex-tube-strength"], title: "Thinner, and spinning faster", w: 360, h: 176, still: 0.5, loop: 8,
  alt: "A tube of spinning fluid that narrows to half its width. Dots on the wide cross-section go round slowly. Dots on the narrow one go round four times as fast, and the arrow for its vorticity is four times as long.",
  caption: "The lines are vortex lines: they show the axis about which the fluid spins, and none passes through the side of the tube. On the right the tube is half as wide, so its area A₂ is a quarter of A₁. The vorticity there is four times as large. The arrows show the vorticity ω, not a velocity.",
  draw(t) {
    const cy = 78, x1 = 70, x2 = 240, R = (x: number): number => TUBE.r1 + (TUBE.r2 - TUBE.r1) * smooth((x - x1 - 20) / (x2 - x1 - 40)), xs = range(14, 320, 50), ring = (x: number, r: number, turns: number): string => { const at = (a: number): Pt => [x + 0.3 * r * Math.cos(a), cy - r * Math.sin(a)], w = (2 * Math.PI * turns * t) / 8; return area(range(0, 2 * Math.PI, 40).map(at), "pp-area") + path(range(0, 2 * Math.PI, 40).map(at), "pp-ring") + [0, 1, 2].map((i) => { const p = at(w + (i * 2 * Math.PI) / 3); return line(x, cy, ...p, "pp-thin") + dot(...p, 3.6, i ? "pp-a pp-full" : "pp-b pp-full"); }).join(""); };
    return area([...xs.map((x): Pt => [x, cy - R(x)]), ...xs.map((x): Pt => [x, cy + R(x)]).reverse()], "pp-water") + [-1, -0.6, 0.6, 1].map((f) => path(xs.map((x) => [x, cy + f * R(x)]), Math.abs(f) === 1 ? "pp-line" : "pp-thin")).join("") + ring(x1, TUBE.r1, TUBE.turns1) + ring(x2, TUBE.r2, TUBE.turns2)
      + arrow(x1, cy, x1 + 26, cy, "pp-b") + arrow(x2, cy, x2 + 104, cy, "pp-b") + text(x1 + 38, cy + 5, sym("ω", "1"), "middle", "pp-on") + text(x2 + 62, cy - 34, `${sym("ω", "2")} = 4${sym("ω", "1")}`, "middle", "pp-on") + text(x1, 148, sym("A", "1")) + text(x2, 148, `${sym("A", "2")} = ¼${sym("A", "1")}`);
  },
};

// ---------- flow without friction ----------
export const POST = { a: 34, step: 16 }; // radius of the post, and the distance between streamlines far away
export const stream = (x: number, y: number): number => y * (1 - POST.a ** 2 / (x * x + y * y)); // Ψ/U
export const postSpeed = (s: number, phi: number): { s: number; phi: number } => ({ s: (1 - (POST.a / s) ** 2) * Math.cos(phi), phi: -(1 + (POST.a / s) ** 2) * Math.sin(phi) }); // over U
const heightOn = (c: number, x: number): number => root((y) => stream(x, y) - c, Math.max(0.001, Math.abs(x) < POST.a ? Math.sqrt(POST.a ** 2 - x * x) : 0.001), c + 60);
/** Along a streamline, how fast x changes: the x part of the velocity, for U = 36 px/s. */
const postTrips = [1, 2, 3, 5].map((i) => { const c = i * POST.step; return { c, go: trip((x) => { const y = heightOn(c, x), s = Math.hypot(x, y), p = Math.atan2(y, x), v = postSpeed(s, p); return 36 * (v.s * Math.cos(p) - v.phi * Math.sin(p)); }, -190, 190) }; });
const aroundPost: Picture = {
  entries: ["stream-function", "flow-between-streamlines", "cylinder-flow-radial", "cylinder-flow-tangential"], title: "Where the lines crowd, the flow is fast", w: 360, h: 208, still: 0.4, loop: 4,
  alt: "Evenly spaced streamlines come from the left, part round a round post and close again behind it. They crowd together above and below the post. A band between two of them is shaded. At one point the velocity is split into a part away from the axis and a part round it.",
  caption: "The lines are streamlines round a long post. The same amount Q flows between two neighbours all the way along: the difference of their Ψ. So the shaded band is narrow above the post, and the flow is fast there. The arrows split one velocity into the part u_s away from the axis and the part u_φ round it, for a fluid without viscosity that cannot be squeezed, with no circulation round the post.",
  draw(t) {
    const cx = 180, cy = 106, xs = range(-180, 180, 90), y = (c: number): Pt[] => xs.map((x) => [cx + x, cy - heightOn(c, x)]), flip = (p: Pt[]): Pt[] => p.map(([a, b]) => [a, 2 * cy - b]), c1 = POST.step, c2 = 2 * POST.step;
    const phi = 42 * DEG, q = c2 / Math.sin(phi), s = (q + Math.sqrt(q * q + 4 * POST.a ** 2)) / 2, px = cx + s * Math.cos(phi), py = cy - s * Math.sin(phi), v = postSpeed(s, phi), k = 40, us: Pt = [v.s * Math.cos(phi) * k, -v.s * Math.sin(phi) * k], up: Pt = [-v.phi * -Math.sin(phi) * -k, v.phi * -Math.cos(phi) * k];
    return area([...y(c1), ...y(c2).reverse()], "pp-area") + range(1, 6, 5).map((i) => path(y(i * POST.step), "pp-ring") + path(flip(y(i * POST.step)), "pp-ring")).join("") + line(0, cy, cx - POST.a, cy, "pp-ring") + line(cx + POST.a, cy, 360, cy, "pp-ring") + dot(cx, cy, POST.a, "pp-block")
      + postTrips.flatMap(({ c, go }) => range(0, 13, 13).map((i) => { const x = go((t % 1) + i); if (!(Math.abs(x) < 176)) return ""; const h = heightOn(c, x); return (c === c1 || c > 2.5 * POST.step ? dot(cx + x, cy - h, 2.6, "pp-a pp-full") : "") + dot(cx + x, cy + h, 2.6, "pp-a pp-full"); })).join("")
      + line(cx, cy, px, py, "pp-thin pp-dash") + arrow(px, py, px + us[0] + up[0], py + us[1] + up[1], "pp-line") + arrow(px, py, px + us[0], py + us[1], "pp-b", 8) + arrow(px, py, px + up[0], py + up[1], "pp-c", 8) + text(px + us[0] + 6, py + us[1] - 3, sym("u", "s"), "start", "pp-on") + text(px + up[0] + 5, py + up[1] + 11, sym("u", "φ"), "start", "pp-on")
      + text(14, cy - c1 + 5, sym("Ψ", "1"), "start", "pp-on") + text(14, cy - c2 + 1, sym("Ψ", "2"), "start", "pp-on") + text(66, cy - 1.5 * POST.step + 4, sym("Q"), "middle", "pp-on") + text(cx, cy + 5, "post", "middle", "pp-small");
  },
};
export const postPressure = (phi: number): number => 1 - 4 * Math.sin(phi) ** 2; // C_p on the surface of the post
const onPost: Picture = {
  entries: ["pressure-coefficient", "stagnation-pressure", "cylinder-flow-tangential"], title: "The pressure round a post in a stream", w: 360, h: 226, still: 0,
  alt: "Left: a round post in a stream from the left. Arrows press on its front and back, where the pressure is raised. Longer arrows point away from its sides, where the pressure is lowered. Right: the pressure coefficient falls from 1 at the front to minus 3 at the side and comes back to 1.",
  caption: "The arrows show how far the pressure is above that of the stream (pointing at the post) or below it (pointing away). At the front the fluid is stopped, which raises the pressure by ½ρU², where U is the speed of the stream, so C_p = 1. At the sides it moves at 2U, and C_p = −3. This is for a fluid without viscosity that cannot be squeezed: behind a real post the pressure stays low.",
  draw() {
    const cx = 116, cy = 112, a = 34, k = 22, gx = 238, zero = 58, X = (d: number): number => gx + d * 0.5, Y = (c: number): number => zero - c * 32;
    return dot(cx, cy, a, "pp-block") + range(0, 345, 23).map((d) => { const u = d * DEG, c = postPressure(u), x = Math.cos(u), y = -Math.sin(u), L = Math.abs(c) * k; if (L < 4) return ""; const p: Pt = [cx + a * x, cy + a * y], q: Pt = [cx + (a + L) * x, cy + (a + L) * y]; return c > 0 ? arrow(...q, ...p, "pp-b", 8) : arrow(...p, ...q, "pp-a", 8); }).join("")
      + [150, 74].map((y) => arrow(8, y, 38, y, "pp-line", 8)).join("") + text(23, 60, sym("U")) + dot(cx - a, cy, 3.2, "pp-b pp-full")
      + line(gx, 12, gx, 170, "pp-thin") + arrow(gx, zero, 354, zero, "pp-thin", 7) + path(range(0, 180, 60).map((d) => [X(d), Y(postPressure(d * DEG))]), "pp-a") + [1, 0, -1, -2, -3].map((c) => line(gx - 4, Y(c), gx, Y(c), "pp-thin") + text(gx - 7, Y(c) + 5, String(c).replace("-", "−"), "end", "pp-small")).join("") + text(gx + 8, 18, sym("C", "p"), "start") + text(X(0) + 6, 188, "front", "middle", "pp-small") + text(X(90), 188, "side", "middle", "pp-small") + text(X(180) + 4, 188, "back", "middle", "pp-small") + line(X(90), zero, X(90), 172, "pp-thin pp-dash") + dot(X(0), Y(1), 3.2, "pp-b pp-full") + text(286, 210, "place on the surface", "middle", "pp-small");
  },
};
/** Flow into a corner: potential φ = ½k(x² − y²), so u = kx to the right and v = −ky. Steps of φ in px². */
export const CORNER = { k: 0.45, step: 5200, lines: [1300, 5200, 11700, 20800] };
const corner: Picture = {
  entries: ["velocity-potential", "potential-flow-laplace"], title: "Always towards higher potential", w: 360, h: 236, still: 0.5, loop: 2,
  alt: "Fluid comes down beside a wall and turns to flow along the floor. Dashed lines of equal potential cross the streamlines at right angles. They lie close together far from the corner, where the dots move fast.",
  caption: "The dashed lines join places with the same velocity potential φ, in equal steps. The fluid crosses them at right angles, towards higher φ, and fast where they lie close together. Here φ curves upwards along x exactly as much as downwards along y, as Laplace's equation asks. The fluid does not spin and cannot be squeezed.",
  draw(t) {
    const x0 = 34, y0 = 194, W = 306, H = 172, { k, step, lines } = CORNER, at = (x: number, y: number): Pt => [x0 + x, y0 - y];
    const level = (m: number): string => { const c = 2 * step * m, pts = c >= 0 ? range(0, H, 40).map((y): Pt => [Math.sqrt(c + y * y), y]) : range(0, W, 60).map((x): Pt => [x, Math.sqrt(x * x - c)]); const p = pts.filter(([x, y]) => x <= W && y <= H + 0.01); return p.length > 1 ? path(p.map(([x, y]) => at(x, y)), "pp-b pp-dash") : ""; };
    return rect(x0, y0 - H, W, H, "pp-water") + range(-2, 7, 9).map(level).join("") + lines.map((c) => path(range(c / H, W, 60).map((x) => at(x, c / x)), "pp-ring")).join("") + lines.map((c) => range(0, 11, 11).map((i) => { const x = (c / H) * Math.exp(k * ((t % 1) + i)); return x < W - 3 ? dot(...at(x, c / x), 2.8, "pp-a pp-full") : ""; }).join("")).join("")
      + path([[x0, y0 - H], [x0, y0], [x0 + W, y0]], "pp-ground") + [1, 2, 3, 4, 5, 6, 7].map((m) => { const x = Math.sqrt(2 * step * m); return text(x0 + x, y0 + 17, String(m), "middle", "pp-small"); }).join("") + [-1, -2].map((m) => text(x0 - 6, y0 - Math.sqrt(-2 * step * m) + 5, `−${-m}`, "end", "pp-small")).join("") + text(x0 - 8, y0 + 17, "0", "middle", "pp-small") + text(x0 + W / 2, y0 + 35, `numbers: ${sym("φ")} along each dashed line`, "middle", "pp-small") + text(352, y0 + 4, sym("x")) + text(x0, 13, sym("y"));
  },
};
/** Speed times distance in the drawing, the same for the source and the vortex: at 32 px and at 64 px. */
export const SPREAD = { near: 32, far: 64, c: (Math.PI / 16) * 64 * 64 };
const sourceVortex: Picture = {
  entries: ["line-source-speed", "line-vortex-speed"], title: "Straight out, or round and round", w: 360, h: 204, still: 0.5, loop: 4,
  alt: "Left: dots stream straight out from a point and slow down. Right: dots go round a point in circles, faster on the inner circle. On both sides the arrow at twice the distance is half as long.",
  caption: "Left, fluid comes out of a line that points at you. Right, it goes round such a line. In both, the arrow for the speed at 2s is half as long as at s, because the circle there is twice as long. The formulas are for a fluid that cannot be squeezed, and they fail at the line itself.",
  draw(t) {
    const cy = 94, { near, far, c } = SPREAD, L = 34, A = 90, B = 270;
    return [A, B].map((x) => dot(x, cy, near, "pp-dashed") + dot(x, cy, far, "pp-dashed")).join("") + range(0, 3, 3).map((i) => { const s = Math.sqrt(2 * c * ((t % 1) + i)); return s > 9 && s < 82 ? range(0, 7, 7).map((j) => dot(A + s * Math.cos((j + 0.5) * 45 * DEG), cy - s * Math.sin((j + 0.5) * 45 * DEG), 2.8, "pp-a pp-full")).join("") : ""; }).join("")
      + [near, far].map((s) => range(0, 7, 7).map((j) => { const a = (c / (s * s)) * t + j * 45 * DEG; return dot(B + s * Math.cos(a), cy - s * Math.sin(a), 2.8, "pp-a pp-full"); }).join("")).join("") + dot(A, cy, 4.5, "pp-b pp-full") + dot(B, cy, 4.5, "pp-b pp-full")
      + arrow(A + near, cy, A + near + L * 0.8, cy, "pp-b", 8) + arrow(A - far, cy, A - far - L * 0.4, cy, "pp-b", 7) + arrow(B + near, cy, B + near, cy - L * 0.8, "pp-b", 8) + arrow(B - far, cy, B - far, cy + L * 0.4, "pp-b", 7)
      + text(A, 194, `source: ${sym("u", "s")} = ${sym("Q")}/2π${sym("s")}`) + text(B, 194, `vortex: ${sym("u", "φ")} = ${sym("Γ", "0")}/2π${sym("s")}`) + text(A + 2, cy + near + 16, sym("s"), "middle", "pp-on") + text(A + 2, cy + far + 14, `2${sym("s")}`, "middle", "pp-on") + text(B, cy + near + 16, sym("s"), "middle", "pp-on") + text(B, cy + far + 14, `2${sym("s")}`, "middle", "pp-on");
  },
};
/** A wing made from a circle by Joukowski's map z = ζ + 1/ζ. Lengths in units where the far end of the map is at 1, speed U = 1. */
export const WING = { mx: -0.09, my: 0.11, tilt: 5 * DEG };
type C = [number, number]; const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], inv = (a: C): C => { const d = a[0] ** 2 + a[1] ** 2; return [a[0] / d, -a[1] / d]; };
const wingR = Math.hypot(1 - WING.mx, WING.my), wingB = Math.asin(WING.my / wingR);
export const wingCirculation = -4 * Math.PI * wingR * Math.sin(WING.tilt + wingB); // counter-clockwise positive, so that the flow leaves the back edge smoothly
export const lift = -1 * 1 * wingCirculation; // F_y = −ρUΓ with ρ = U = 1
/** Velocity of the air at a place in the frame where the stream is level. */
export function wingFlow(x: number, y: number): C {
  const e: C = [Math.cos(WING.tilt), Math.sin(WING.tilt)], z = mul([x, y], e), w = mul(z, z), p: C = [w[0] - 4, w[1]], m = Math.sqrt(Math.hypot(...p)), a = Math.atan2(p[1], p[0]) / 2, r: C = [m * Math.cos(a), m * Math.sin(a)];
  const one: C = [(z[0] + r[0]) / 2, (z[1] + r[1]) / 2], two: C = [(z[0] - r[0]) / 2, (z[1] - r[1]) / 2], d = (c: C): number => Math.hypot(c[0] - WING.mx, c[1] - WING.my), s = d(one) > d(two) ? one : two, q = inv([s[0] - WING.mx, s[1] - WING.my]);
  const back = mul([wingR ** 2 * e[0], wingR ** 2 * e[1]], mul(q, q)), vort = mul([0, -wingCirculation / (2 * Math.PI)], q), i2 = mul(inv(s), inv(s)), dz = inv([1 - i2[0], -i2[1]]), dw = mul([e[0] - back[0] + vort[0], -e[1] - back[1] + vort[1]], dz), out = mul(dw, e);
  return [out[0], -out[1]];
}
const wingShape: C[] = range(0, 2 * Math.PI, 90).map((a) => { const s: C = [WING.mx + wingR * Math.cos(a), WING.my + wingR * Math.sin(a)], i = inv(s); return mul([s[0] + i[0], s[1] + i[1]], [Math.cos(WING.tilt), -Math.sin(WING.tilt)]); });
let wingLines: C[][] | undefined; // worked out once, when the drawing is first shown
const wingPaths = (): C[][] => (wingLines ??= range(-2.6, 1.3, 13).map((y0) => { const p: C[] = [[-4.2, y0]]; while (p.length < 260) { const [x, y] = p[p.length - 1]!, a = wingFlow(x, y), b = wingFlow(x + a[0] * 0.02, y + a[1] * 0.02); p.push([x + b[0] * 0.04, y + b[1] * 0.04]); } return p; }));
const wing: Picture = {
  entries: ["kutta-joukowski-lift"], title: "Air that circulates round a wing", w: 360, h: 222, still: 0.5, loop: 2,
  alt: "Air streams from left to right past the cross-section of a wing. The lines lie closer together above the wing, and the dots above it get ahead of those below. The air leaves turned slightly downwards. An arrow for the lift points up.",
  caption: "Each upright row of dots set out together. Above the wing the air is faster than the stream, and below it slower: the air circulates clockwise on top of the even stream. In the formula a clockwise Γ is negative, so the force F_y points up. The flow is steady, and the air has no viscosity, except that it must leave the back edge smoothly.",
  draw(t) {
    const cx = 170, cy = 112, k = 42, at = ([x, y]: C): Pt => [cx + x * k, cy - y * k], inside = ([x, y]: Pt): boolean => x > -2 && x < 362 && y > 1 && y < 221;
    return wingPaths().map((p) => path(p.filter((_, i) => i % 5 === 0).map(at).filter(inside), "pp-front")).join("") + wingPaths().map((p) => range(0, 9, 9).map((i) => { const j = ((t % 1) + i) / 0.04, a = p[Math.floor(j)], b = p[Math.floor(j) + 1]; if (!a || !b) return ""; const u = j % 1, q = at([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); return inside(q) ? dot(...q, 2.4, "pp-a pp-full") : ""; }).join("")).join("")
      + area(wingShape.map(at), "pp-block") + arrow(cx - 36, cy - 12, cx - 36, cy - 92, "pp-b pp-thick", 11) + text(cx - 26, cy - 80, sym("F", "y"), "start", "pp-on") + arrow(8, 212, 50, 212, "pp-a") + text(60, 216, sym("U"), "start", "pp-on") + path(range(150, 32, 30).map((d) => [cx + 124 * Math.cos(d * DEG), cy + 14 - 62 * Math.sin(d * DEG)]), "pp-c") + arrow(cx + 124 * Math.cos(33 * DEG), cy + 14 - 62 * Math.sin(33 * DEG), cx + 124 * Math.cos(26 * DEG), cy + 14 - 62 * Math.sin(26 * DEG), "pp-c") + text(cx + 124, cy - 22, sym("Γ"), "middle", "pp-on");
  },
};
export const LOG = { kappa: 0.41, B: 5.2, from: 11.81, levels: [50, 100, 200, 400] };
/** Where the two laws cross, a little below the height from which the source uses the second one. */
const JOIN = ((): number => { let a = 5, b = 20; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (m < Math.log(m) / LOG.kappa + LOG.B) a = m; else b = m; } return a; })();
export const wallSpeed = (y: number): number => (y < JOIN ? y : Math.log(y) / LOG.kappa + LOG.B);
const wallLayer: Picture = {
  entries: ["log-law-of-the-wall", "wall-distance-scaled", "friction-velocity"], title: "Twice as far from the wall, one more step", w: 360, h: 236, still: 0,
  alt: "Speed of a turbulent flow at different heights above a smooth wall. The speed rises steeply close to the wall and then grows slowly. At four heights, each twice the one before, the arrows grow by equal steps.",
  caption: "The arrows show the average speed at four heights, each twice the one before. The speed grows by the same step each time. Speeds are counted in units of the friction velocity u_τ and heights in units of ν/u_τ, so one curve serves many flows. It holds for turbulent flow near a smooth wall, but not in the thin layer at the wall itself, below about 12.",
  draw() {
    const gx = 50, gy = 196, X = (u: number): number => gx + u * 12, Y = (y: number): number => gy - y * 0.4, ys = [...range(0, JOIN, 6), ...range(JOIN, 412, 80)], first = LOG.levels[0]!;
    return arrow(gx, gy, 346, gy, "pp-thin", 7) + arrow(gx, gy, gx, 8, "pp-thin", 7) + line(gx, gy, 340, gy, "pp-ground") + path(ys.map((y) => [X(wallSpeed(y)), Y(y)]), "pp-b") + LOG.levels.map((y) => { const x = X(wallSpeed(y)); return arrow(gx, Y(y), x, Y(y), "pp-a", 8) + line(x, Y(y), x, 18, "pp-thin pp-dash") + text(gx - 7, Y(y) + 5, String(y), "end", "pp-small"); }).join("")
      + LOG.levels.slice(1).map((y, i) => line(X(wallSpeed(LOG.levels[i]!)), 24, X(wallSpeed(y)), 24, "pp-c pp-thick")).join("") + text(X(wallSpeed(first)) - 6, 29, "equal steps", "end", "pp-small") + [5, 10, 15, 20].map((u) => text(X(u), gy + 16, String(u), "middle", "pp-small")).join("") + text(314, gy + 31, `speed / ${sym("u", "τ")}`) + text(gx + 9, 15, `height / (${sym("ν")}/${sym("u", "τ")})`, "start");
  },
};

// ---------- water waves ----------
/** Two depths for waves of one length, in px, chosen so that the first runs 1.5 times as fast. */
export const SEA = { lambda: 240, deep: 120, shallow: (240 / (2 * Math.PI)) * Math.atanh(1 / 2.25), period: 8 / 3 };
/** Shift of a water particle from its resting place: across and up. x along the wave, z up from the surface, a the height of the crest. */
export function orbit(x: number, z: number, h: number, a: number, phase: number): Pt { const k = (2 * Math.PI) / SEA.lambda, q = a / Math.sinh(k * h); return [-q * Math.cosh(k * (z + h)) * Math.sin(k * x - phase), q * Math.sinh(k * (z + h)) * Math.cos(k * x - phase)]; }
const orbits: Picture = {
  entries: ["water-wave-dispersion", "deep-water-wave-speed", "shallow-water-wave-speed"], title: "Circles in deep water, flat ovals in shallow", w: 360, h: 240, still: 0.5, loop: 8,
  alt: "Two waves of the same length. In deep water each dot goes round in a circle, and the circles shrink with depth until the water at the bottom is still. In shallow water the dots move along flat ovals, and at the bottom only to and fro. The wave in deep water runs faster.",
  caption: "The waves run to the right, but each bit of water only goes round near its own place. In deep water the circles shrink quickly with depth, so the bottom does not matter. In shallow water it does: the ovals are flat, and at the depth drawn here a wave of the same length runs at two thirds of the speed, close to √(gh). The waves are low, and drawn higher than they should be.",
  draw(t) {
    const one = (y: number, h: number, a: number, T: number, xs: number[], zs: number[]): string => {
      const w = (2 * Math.PI) / T, k = (2 * Math.PI) / SEA.lambda, top = range(0, 360, 60).map((x): Pt => [x, y - a * Math.cos(k * x - w * t)]);
      return area([...top, [360, y + h], [0, y + h]], "pp-water") + path(top, "pp-a") + line(0, y + h, 360, y + h, "pp-ground") + xs.flatMap((x) => zs.map((z) => { const [dx, dy] = orbit(x, -z * h, h, a, w * t); return path(range(0, 2 * Math.PI, 28).map((p) => { const [u, v] = orbit(x, -z * h, h, a, p); return [x + u, y + z * h - v]; }), "pp-line") + dot(x + dx, y + z * h - dy, 2.6, "pp-b pp-full"); })).join("");
    };
    const c = SEA.lambda / SEA.period;
    return one(26, SEA.deep, 12, SEA.period, [50, 130, 210, 290], [0.1, 0.3, 0.55, 1]) + one(204, SEA.shallow, 6, SEA.period * 1.5, [50, 130, 210, 290], [0.3, 1]) + text(8, 140, "deep", "start", "pp-small") + text(8, 238, "shallow", "start", "pp-small") + arrow(230, 168, 230 + c * 0.6, 168, "pp-a") + text(222, 173, `${sym("c")}, deep`, "end") + arrow(230, 189, 230 + c * 0.4, 189, "pp-a") + text(222, 194, `${sym("c", "p")}, shallow`, "end");
  },
};
/** Depth of the sea in px at x, from four parts to one: the waves come in at twice the speed that they leave with. */
export const SHORE = { deep: 100, shallow: 25, a: 110, b: 250, lambda: 160, period: 2 };
export const seaDepth = (x: number): number => SHORE.deep + (SHORE.shallow - SHORE.deep) * smooth((x - SHORE.a) / (SHORE.b - SHORE.a));
const shoreK = (x: number): number => ((2 * Math.PI) / SHORE.lambda) * Math.sqrt(SHORE.deep / seaDepth(x));
const shorePhase: number[] = [0]; for (let x = 0; x < 360; x += 3) shorePhase.push(shorePhase[shorePhase.length - 1]! + shoreK(x + 1.5) * 3);
const shore: Picture = {
  entries: ["shallow-water-wave-speed"], title: "Long waves slow down near the shore", w: 360, h: 190, still: 0.4, loop: 2,
  alt: "Long waves run from deeper water on the left over a sloping bottom into water a quarter as deep. There they run at half the speed, their crests are half as far apart, and they are higher.",
  caption: "The speed of very long waves, such as a tsunami, depends only on the depth. On the right the water is a quarter as deep, so they run half as fast. Just as many crests arrive each minute, so they lie closer together, and they are higher. The sea is drawn far too deep and the waves far too high for their length.",
  draw(t) {
    const y = 58, a = (x: number): number => 8 * (SHORE.deep / seaDepth(x)) ** 0.25, top = shorePhase.map((p, i): Pt => [i * 3, y - a(i * 3) * Math.cos(p - Math.PI * t)]), c = SHORE.lambda / SHORE.period / 1.4, bed = range(0, 360, 60).map((x): Pt => [x, y + seaDepth(x)]);
    return area([...top, ...bed.slice().reverse()], "pp-water") + path(top, "pp-a") + area([...bed, [360, 190], [0, 190]], "pp-block") + arrow(24, 30, 24 + c, 30, "pp-b") + text(24 + c + 9, 35, sym("c", "p"), "start") + arrow(280, 30, 280 + c / 2, 30, "pp-b") + text(280 + c / 2 + 9, 35, `½${sym("c", "p")}`, "start") + upright(40, y + 3, y + SHORE.deep, `4${sym("h")}`) + upright(316, y, y + SHORE.shallow, "") + text(316, y + SHORE.shallow + 19, sym("h"), "middle", "pp-on");
  },
};
export const GROUP = { crest: 60, group: 30, lambda: 30, spacing: 180 }; // px and px/s, for deep water
const groups: Picture = {
  entries: ["water-wave-group-speed", "water-wave-energy-flux"], title: "Crests that run through their own group", w: 360, h: 168, still: 1, loop: 6,
  alt: "Groups of waves move to the right. One marked crest moves twice as fast as the groups. It starts at the back of a group, grows, runs through it and fades at the front.",
  caption: "Follow the marked crest. It appears at the back of a group, runs forward and fades at the front, because in deep water the group moves at half the speed of the crests. The energy sits where the waves are high, so it travels at the group speed c_g. In water much shallower than the waves are long, crests and groups move equally fast.",
  draw(t) {
    const cy = 74, { crest, group, lambda, spacing } = GROUP, env = (x: number): number => { const u = ((((x - group * t) % spacing) + spacing) % spacing) / spacing; return 30 * Math.exp(-(((u - 0.5) * 4.6) ** 2)); }, wave = (x: number): number => env(x) * Math.cos((2 * Math.PI * (x - crest * t)) / lambda), xs = range(0, 360, 240), m = crest * t;
    return area([...xs.map((x): Pt => [x, cy - wave(x)]), [360, 122], [0, 122]], "pp-water") + path(xs.map((x) => [x, cy - env(x)]), "pp-c pp-dash") + path(xs.map((x) => [x, cy - wave(x)]), "pp-a") + (m > 6 && m < 354 ? dot(m, cy - env(m) - 1, 5, "pp-b pp-full") + arrow(m, 14, m, 34, "pp-b", 8) : "")
      + arrow(40, 144, 40 + crest * 1.2, 144, "pp-b") + text(124, 149, `${sym("c", "p")}, crests`, "start") + arrow(212, 144, 212 + group * 1.2, 144, "pp-c") + text(258, 149, `${sym("c", "g")}, group`, "start");
  },
};
/** Water: g and the surface tension divided by the density, in SI units. The slowest wave, and one 3.5 times longer and shorter. */
export const RIPPLE = { g: 9.81, Tr: 0.0728 / 998, slowest: 2 * Math.PI * Math.sqrt(0.0728 / 998 / 9.81), f: 3.5 };
export const rippleSpeed = (lambda: number): number => { const k = (2 * Math.PI) / lambda; return Math.sqrt(RIPPLE.g / k + RIPPLE.Tr * k); };
const rippleRace: Picture = {
  entries: ["gravity-capillary-wave-speed"], title: "The slowest wave on water", w: 360, h: 206, still: 3.6, loop: 5,
  alt: "Three waves of different lengths on deep water set out from the same line. The long wave and the short ripple keep level. The wave of middle length falls behind.",
  caption: "Three low waves on deep, clean water, enlarged and slowed down. Gravity makes the long one fast, and surface tension the short ripple. In between lies the slowest wave of all: 1.7 cm long, at 23 cm/s. Friction is left out.",
  draw(t) {
    const px = 26 * 100, slow = 175, x0 = 40, waves = [RIPPLE.slowest * RIPPLE.f, RIPPLE.slowest, RIPPLE.slowest / RIPPLE.f], amp = [9, 5, 2];
    return line(x0, 6, x0, 182, "pp-thin pp-dash") + text(x0, 200, "start", "middle", "pp-small") + waves.map((l, i) => {
      const y = 40 + i * 58, k = (2 * Math.PI) / (l * px), x = x0 + rippleSpeed(l) * slow * t, top = range(0, 360, 360).map((q): Pt => [q, y - amp[i]! * Math.cos(k * (q - x))]);
      return area([...top, [360, y + 24], [0, y + 24]], "pp-water") + path(top, "pp-a") + dot(x, y - amp[i]!, 4.5, "pp-b pp-full") + text(352, y - 20, `${["6.0", "1.7", "0.5"][i]} cm long, ${Math.round(rippleSpeed(l) * 100)} cm/s`, "end", "pp-small pp-on");
    }).join("");
  },
};

// ---------- gas at high speed ----------
const G = 1.4; // ratio of the specific heats of air
export const areaRatio = (M: number): number => ((1 + 0.2 * M * M) / 1.2) ** 3 / M; // A/A⋆ for γ = 1.4
export const pressureRatio = (M: number): number => (1 + ((G - 1) / 2) * M * M) ** (-G / (G - 1)); // p/p_t
/** The nozzle, in px along its length: the area at both ends as multiples of the throat. */
export const NOZZLE = { inlet: 2.6, exit: 2, throat: 160 };
export const nozzleArea = (x: number): number => (x < NOZZLE.throat ? 1 + (NOZZLE.inlet - 1) * (1 - smooth(x / NOZZLE.throat)) : 1 + (NOZZLE.exit - 1) * smooth((x - NOZZLE.throat) / 126.5));
export const machAt = (x: number): number => (Math.abs(x - NOZZLE.throat) < 0.5 ? 1 : x < NOZZLE.throat ? root((M) => -(areaRatio(M) - nozzleArea(x)), 0.02, 1) : root((M) => areaRatio(M) - nozzleArea(x), 1, 6));
const nozzleTrip = trip((x) => { const M = machAt(Math.min(360, Math.max(0, x))); return (70 * M) / Math.sqrt(1 + 0.2 * M * M); }, -20, 370);
const nozzle: Picture = {
  entries: ["area-mach-relation", "isentropic-pressure-ratio", "mass-flow-mach-number"], title: "Narrower to reach the speed of sound, wider to pass it", w: 360, h: 236, still: 0.3, loop: 4,
  alt: "Gas flows through a nozzle that narrows and then widens. Slices of gas start close together and move further and further apart. The Mach number is below 1 before the narrowest point, 1 there and above 1 behind it. A graph below shows the pressure falling all the way.",
  caption: "The dotted lines are slices of gas that set out at equal times: they speed up all the way and reach the speed of sound (M = 1) at the narrowest place, with area A⋆. The same mass passes every place each second: density times area times speed. Behind the narrowest place the gas thins out faster than it speeds up, so it needs more room. This is steady flow without friction or shocks, with a low enough pressure outside.",
  draw(t) {
    const cy = 52, k = 17, xs = range(0, 360, 72), wall = (s: number): Pt[] => xs.map((x) => [x, cy + s * k * nozzleArea(x)]), gy = 212, H = 82, gx = 42, Y = (r: number): number => gy - H * r, slices = range(0, 24, 24).map((i) => { const x = nozzleTrip((t % 0.8) + i * 0.8); return x > 1 && x < 359 ? line(x, cy - k * nozzleArea(x), x, cy + k * nozzleArea(x), "pp-ring pp-dots") : ""; }).join("");
    const m = [60, NOZZLE.throat, 322], names = m.map((x) => machAt(x).toFixed(1));
    return area([...wall(-1), ...wall(1).reverse()], "pp-water") + slices + path(wall(-1), "pp-ground") + path(wall(1), "pp-ground") + text(NOZZLE.throat, cy + 5, sym("A") + "<tspan dy=\"-5\" font-size=\"0.75em\">⋆</tspan>", "middle", "pp-on") + m.map((x, i) => text(x, 113, i === 1 ? `${sym("M")} = 1` : `${sym("M")} = ${names[i]}`)).join("")
      + arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, gy, gx, 120, "pp-thin", 7) + text(gx - 6, 138, `${sym("p")}/${sym("p", "t")}`, "end") + text(gx - 6, gy + 5, "0", "end", "pp-small") + path(xs.filter((x) => x >= gx && x <= 345).map((x) => [x, Y(pressureRatio(machAt(x)))]), "pp-b") + line(NOZZLE.throat, 120, NOZZLE.throat, gy, "pp-thin pp-dash") + dot(NOZZLE.throat, Y(pressureRatio(1)), 4, "pp-b pp-full") + text(NOZZLE.throat + 9, Y(pressureRatio(1)) - 3, "0.53", "start") + text(200, 231, "place along the nozzle", "middle", "pp-small");
  },
};
/** A straight shock in air at Mach 2: Mach number behind it, and what is behind over what is in front. */
export const SHOCK = { M1: 2 };
export const shockMach = (M: number): number => Math.sqrt((M * M + 2 / (G - 1)) / (((2 * G) / (G - 1)) * M * M - 1));
export const shockPressure = (M: number): number => (2 * G * M * M - G + 1) / (G + 1);
export const shockDensity = (M: number): number => ((G + 1) * M * M) / ((G - 1) * M * M + 2);
export const shockTemperature = (M: number): number => (1 + 0.2 * M * M) / (1 + 0.2 * shockMach(M) ** 2);
const straightShock: Picture = {
  entries: ["normal-shock-density", "normal-shock-pressure", "normal-shock-temperature", "normal-shock-mach-number"], title: "Squeezed, heated and slowed in one step", w: 360, h: 232, still: 0.3, loop: 3,
  alt: "Slices of gas run fast from the left into an upright shock wave. Behind it they move slowly and lie close together. Pairs of bars compare the Mach number, density, temperature and pressure in front of the shock and behind it.",
  caption: "Air comes from the left at Mach 2 and meets a shock that stands straight across the flow. In each pair the left bar is for the air in front and the right bar for the air behind. The gas behind is 2.7 times as dense and 2.7 times as slow, so the same mass passes on both sides. Behind such a shock the flow is always slower than sound. T is the absolute temperature.",
  draw(t) {
    const r = shockDensity(SHOCK.M1), x = 200, v = 40, gap = 30, s = (t * v) % gap, y1 = 14, y2 = 84, g = 200, k = 21, pair = (cx: number, a: number, b: number, name: string): string => rect(cx - 25, g - k * a, 22, k * a, "pp-water") + rect(cx + 3, g - k * b, 22, k * b, "pp-area") + box(cx - 25, g - k * a, 22, k * a, "pp-frame") + box(cx + 3, g - k * b, 22, k * b, "pp-frame") + text(cx, g + 21, name) + text(cx + 14, g - k * b - 5, b.toFixed(1), "middle", "pp-small") + text(cx - 14, g - k * a - 5, String(a), "middle", "pp-small");
    return rect(0, y1, x, y2 - y1, "pp-water") + rect(x, y1, 160, y2 - y1, "pp-area") + range(0, 6, 6).map((i) => line(i * gap + s - 10, y1, i * gap + s - 10, y2, "pp-ring")).join("") + range(0, 14, 14).map((i) => line(x + (i * gap + s) / r, y1, x + (i * gap + s) / r, y2, "pp-ring")).join("") + line(x, y1 - 6, x, y2 + 6, "pp-b pp-thick") + text(x + 8, y2 + 17, "shock", "start", "pp-small")
      + arrow(64, 49, 64 + 60, 49, "pp-a pp-thick", 11) + arrow(270, 49, 270 + 60 / r, 49, "pp-a pp-thick", 11) + line(6, g, 354, g, "pp-line") + [["M", SHOCK.M1, shockMach(SHOCK.M1)], ["ρ", 1, r], ["T", 1, shockTemperature(SHOCK.M1)], ["p", 1, shockPressure(SHOCK.M1)]].map(([q, a, b], i) => pair(48 + i * 88, a as number, b as number, sym(q as string))).join("");
  },
};
/** The source's example: air at Mach 3 and a shock at 45°. */
export const WEDGE = { M1: 3, theta: 45 * DEG };
export const deflection = (M: number, th: number): number => Math.atan((2 / Math.tan(th)) * ((M * M * Math.sin(th) ** 2 - 1) / (M * M * (G + Math.cos(2 * th)) + 2)));
const slantedShock: Picture = {
  entries: ["oblique-shock-deflection"], title: "A slanted shock turns the flow", w: 360, h: 218, still: 0.4, loop: 3,
  alt: "Supersonic flow meets a wedge. A straight shock leans over the wedge from its tip. The streamlines are level in front of the shock and run along the wedge behind it, closer together. The velocity in front and behind is split into parts along the shock and across it.",
  caption: "The flow comes in level and leaves along the wedge, turned by δ. The dashed arrows split each velocity in two. The part along the shock stays the same, and only the part across it drops, so the flow bends towards the shock. This is drawn for air at Mach 3 and a shock at θ = 45°. The part across the shock must be faster than sound in front of it.",
  draw(t) {
    const ox = 84, oy = 192, { M1, theta } = WEDGE, d = deflection(M1, theta), L = 104, vt = L * Math.cos(theta), n1 = L * Math.sin(theta), n2 = n1 / shockDensity(M1 * Math.sin(theta)), v2 = Math.hypot(vt, n2), px = ox + 100, py = oy - 100, along: Pt = [Math.cos(theta), -Math.sin(theta)], across: Pt = [Math.sin(theta), Math.cos(theta)];
    const lines = [22, 48, 74, 126, 152, 178], speed = 44, move = lines.flatMap((h) => range(0, 9, 9).map((i) => { const s = -6 + speed * ((t % 1) + i), hit = ox + h / Math.tan(theta); let q: Pt; if (s < hit) q = [s, oy - h]; else { const u = ((s - hit) * v2) / L; q = [hit + u * Math.cos(d), oy - h - u * Math.sin(d)]; } return q[0] < 354 && q[1] > 5 && q[0] > 4 ? dot(...q, 2.4, "pp-a pp-full") : ""; })).join("");
    const e = 354, a: Pt = [px - L, py], b: Pt = [a[0] + along[0] * vt, a[1] + along[1] * vt], c: Pt = [px + along[0] * vt, py + along[1] * vt];
    return lines.map((h) => { const hit = ox + h / Math.tan(theta), end = clip(hit, oy - h, Math.cos(d), -Math.sin(d), hit, 4, e - hit, 220); return path([[0, oy - h], [hit, oy - h], end[1] ?? [hit, oy - h]], "pp-front"); }).join("") + move + area([[ox, oy], [e, oy - (e - ox) * Math.tan(d)], [e, oy]], "pp-block") + line(ox, oy, ox + 184, oy - 184, "pp-b pp-thick") + text(ox + 152, oy - 161, "shock", "end", "pp-small pp-on")
      + arrow(...a, px, py, "pp-a pp-thick", 11) + arrow(px, py, px + v2 * Math.cos(d), py - v2 * Math.sin(d), "pp-a pp-thick", 11) + path([a, b], "pp-line pp-dash") + arrow(b[0], b[1], px, py, "pp-c pp-dash") + path([[px, py], c], "pp-line pp-dash") + arrow(c[0], c[1], c[0] + across[0] * n2, c[1] + across[1] * n2, "pp-c pp-dash", 8) + text(a[0] - 6, py + 5, sym("V", "1"), "end", "pp-on") + text(px + v2 * Math.cos(d) + 6, py - v2 * Math.sin(d) + 12, sym("V", "2"), "start", "pp-on")
      + line(ox, oy, 354, oy, "pp-thin pp-dash") + arc(ox, oy, 82, 0, d, "pp-line") + text(ox + 98 * Math.cos(d / 2), oy - 98 * Math.sin(d / 2) + 5, sym("δ")) + arc(ox, oy, 44, 0, theta, "pp-line") + text(ox + 70 * Math.cos(0.615), oy - 70 * Math.sin(0.615) + 5, sym("θ"), "middle", "pp-on");
  },
};
/** The source's example: air at Mach 1 turned through 28°. */
export const FAN = { turn: 28 * DEG };
export const prandtlMeyer = (M: number): number => Math.sqrt(6) * Math.atan(Math.sqrt((M * M - 1) / 6)) - Math.atan(Math.sqrt(M * M - 1));
export const fanMach = root((M) => prandtlMeyer(M) - FAN.turn, 1, 10);
/** Direction of the Mach line in the fan where the Mach number is M, and how far from the corner a streamline is there. */
const fanAngle = (M: number): number => Math.asin(1 / M) - prandtlMeyer(M), fanReach = (M: number): number => ((1 + 0.2 * M * M) / 1.2) ** 3;
const fan: Picture = {
  entries: ["prandtl-meyer-function"], title: "Round the corner, and faster", w: 360, h: 214, still: 0,
  alt: "Air at the speed of sound flows along a wall that bends away. Straight lines fan out from the corner. The streamlines bend across the fan, spread apart and run on along the new wall. The arrow for the speed behind the fan is longer.",
  caption: "A flow at the speed of sound or faster can turn bit by bit round a corner, across a fan of lines. The gas thins out, so the streamlines spread, and it speeds up. Air that starts at M = 1 and turns by ν = 28° reaches M = 2.06. The arrows compare the speeds, and there are no losses.",
  draw() {
    const cx = 118, cy = 98, M2 = fanMach, a2 = FAN.turn, V = (M: number): number => (46 * M) / Math.sqrt(1 + 0.2 * M * M), dn: Pt = [Math.cos(a2), Math.sin(a2)], at = (r: number, a: number): Pt => [cx + r * Math.cos(a), cy - r * Math.sin(a)], wallEnd = clip(cx, cy, ...dn, 0, 0, 356, 208)[1]!;
    const flow = [14, 30, 46, 62].map((r0) => { const bent = range(1, M2, 30).map((M): Pt => at(r0 * fanReach(M), fanAngle(M))), z = bent[bent.length - 1]!; return path(([[0, cy - r0], ...bent, clip(...z, ...dn, 0, 0, 360, 212)[1] ?? z] as Pt[]).filter(([x]) => x <= 360), "pp-ring"); }).join("");
    const p = at(22 * fanReach(M2), fanAngle(M2));
    return [1, 1.15, 1.35, 1.6, 1.85, M2].map((M, i) => { const e = clip(cx, cy, Math.cos(fanAngle(M)), -Math.sin(fanAngle(M)), cx, 6, 236, 200); return line(cx, cy, ...(e[0]![1] < e[1]![1] - 0.01 || e[0]![0] > e[1]![0] ? e[0]! : e[1]!), i % 5 ? "pp-thin" : "pp-b pp-dash"); }).join("") + flow
      + path([[0, cy], [cx, cy], wallEnd], "pp-ground") + line(cx, cy, cx + 96, cy, "pp-thin pp-dots") + arc(cx, cy, 52, -a2, 0, "pp-line") + text(cx + 66, cy + 21, sym("ν"), "middle", "pp-on") + arrow(24, cy - 22, 24 + V(1), cy - 22, "pp-a pp-thick", 11) + text(38, cy + 21, `${sym("M")} = 1`) + arrow(p[0] + 6 * dn[0], p[1] + 6 * dn[1], p[0] + (6 + V(M2)) * dn[0], p[1] + (6 + V(M2)) * dn[1], "pp-a pp-thick", 11) + text(190, 176, `${sym("M")} = 2.06`);
  },
};

// ---------- air and ocean ----------
/** The Coriolis parameter as a share of 2Ω, and its growth northwards as a share of 2Ω/R. */
export const coriolis = (lat: number): number => Math.sin(lat * DEG);
const globe: Picture = {
  entries: ["coriolis-parameter", "beta-parameter"], title: "How much of the Earth's spin points upwards", w: 360, h: 220, still: 0,
  alt: "Left: the Earth with arrows straight up from the ground at 0, 30, 60 and 90 degrees north, longer towards the pole, and one pointing into the ground in the south. Right: bars for f at every 15 degrees. They grow by large steps near the equator and small ones near the pole.",
  caption: "The arrows show how much of the Earth's spin is about the local upright: all of it at the pole and none at the equator. South of the equator it points into the ground, so f is negative there. The bars show f at equal steps northwards along the ground. Each step adds a little less: this growth is β, largest at the equator and zero at the pole.",
  draw() {
    const cx = 88, cy = 122, R = 66, k = 34, bx = 246, L = 104, at = (d: number, r: number): Pt => [cx + r * Math.cos(d * DEG), cy - r * Math.sin(d * DEG)];
    return dot(cx, cy, R, "pp-water") + dot(cx, cy, R, "pp-line") + [-30, 0, 30, 60].map((d) => line(cx - R * Math.cos(d * DEG), cy - R * Math.sin(d * DEG), ...at(d, R), d ? "pp-thin" : "pp-thin pp-dash")).join("") + line(cx, cy + R + 12, cx, cy, "pp-thin pp-dash") + arrow(cx, cy, cx, cy - k, "pp-a") + text(cx - 9, cy - 18, sym("Ω"), "end")
      + [0, 30, 60, 90].map((d) => { const f = coriolis(d); return dot(...at(d, R), 3, "pp-b pp-full") + (f > 0.01 ? arrow(...at(d, R), ...at(d, R + k * f), "pp-b", 8) : ""); }).join("") + dot(...at(-30, R), 3, "pp-b pp-full") + arrow(...at(-30, R), ...at(-30, R - k / 2), "pp-b", 8) + text(at(0, R)[0] + 8, cy + 5, "0°", "start") + text(at(30, R + 22)[0] + 6, at(30, R + 22)[1] + 6, "30°", "start") + text(at(60, R + 36)[0] + 4, at(60, R + 36)[1] + 8, "60°", "start") + text(cx + 10, 32, "90°", "start") + text(at(-30, R)[0] + 8, at(-30, R)[1] + 10, "−30°", "start")
      + line(bx, 46, bx, 196, "pp-line") + range(0, 90, 6).map((d) => { const y = 188 - (d / 90) * 132; return line(bx, y, bx + L * coriolis(d), y, "pp-b pp-thick") + text(bx - 6, y + 5, `${d}°`, "end", "pp-small") + (d ? line(bx + L * coriolis(d - 15), y, bx + L * coriolis(d - 15), y + 22, "pp-thin pp-dots") : ""); }).join("") + text(352, 32, `${sym("f")}, at each latitude`, "end");
  },
};
/** A hump whose surface falls evenly outside a rounded top, so that the speed is the same at every distance. */
export const HUMP = { round: 14, edge: 92, rise: 46, eta: (r: number): number => (r < 14 ? 1 - (r * r) / 28 / 85 : 1 - (r - 7) / 85) };
const hump: Picture = {
  entries: ["geostrophic-speed"], title: "Round the hump, not down it", w: 360, h: 226, still: 0.6, loop: 4,
  alt: "Left: a hump in the sea, seen from above, with circles of equal height. Dots move clockwise along the circles. At one place an arrow outwards for the push of the slope and an equal arrow inwards for the Coriolis force. Right: a side view of the hump with its height and width.",
  caption: "A wide hump in the sea, in the northern hemisphere. The slope pushes the water outwards, and the Coriolis force, to the right of the motion, pushes it inwards just as hard. So the water flows round the hump, along the circles of equal height. The current is steady and without friction, and the hump is drawn far too steep.",
  draw(t) {
    const cx = 104, cy = 104, rs = [28, 56, 84], v = 22, a0 = 35 * DEG, r = 56, px = cx + r * Math.cos(a0), py = cy - r * Math.sin(a0), F = 34, ux = Math.cos(a0), uy = -Math.sin(a0), sx = 226, base = 156, W = 118, H = HUMP.rise;
    return dot(cx, cy, 94, "pp-water") + rs.map((q) => dot(cx, cy, q, "pp-ring") + range(0, q / 7 - 1, q / 7 - 1).map((i) => { const a = -(v * t) / q + (i * 2 * Math.PI) / (q / 7); return dot(cx + q * Math.cos(a), cy - q * Math.sin(a), 2.8, "pp-a pp-full"); }).join("")).join("")
      + arrow(px, py, px + F * ux, py + F * uy, "pp-b") + arrow(px, py, px - F * ux, py - F * uy, "pp-c") + arrow(px, py, px - 34 * uy, py + 34 * ux, "pp-a pp-thick", 11) + dot(px, py, 4, "pp-line pp-full") + text(px - 34 * uy + 11, py + 34 * ux + 7, sym("u"), "middle", "pp-on") + text(px + F * ux + 8, py + F * uy - 2, "slope", "start", "pp-on") + text(cx, cy + 9, "Coriolis", "middle", "pp-on") + text(cx, 218, "from above")
      + area([...range(0, 92, 46).map((q): Pt => [sx + (q / 92) * W, base - H * HUMP.eta(q)]), [sx + W, base + 34], [sx, base + 34]], "pp-water") + path(range(0, 92, 46).map((q) => [sx + (q / 92) * W, base - H * HUMP.eta(q)]), "pp-a") + line(sx, base, sx + W, base, "pp-thin pp-dash") + upright(sx - 8, base, base - H, "", 0) + text(sx - 6, base - H - 12, `${sym("η", "C")} − ${sym("η", "E")}`, "start") + span(sx, base + 14, sx + W, base + 14, `${"Δ"}${sym("x")}`) + text(sx + W / 2, 218, "from the side");
  },
};
const ekman: Picture = {
  entries: ["ekman-transport"], title: "The wind blows north, the water goes east", w: 360, h: 226, still: 0.5, loop: 4,
  alt: "Left: the sea from above. The wind pushes north, the water moves east, and the Coriolis force on it points south. Right: a side view. The top layer of depth D moves east, while the wind blows away from the viewer.",
  caption: "This is the top layer of the sea in the northern hemisphere, from above and from the side. The Coriolis force acts to the right of the motion, so it can balance a push to the north only if the water moves east. The speed u is the average over the depth D: at the surface the water moves more nearly with the wind. The current is steady.",
  draw(t) {
    const gap = 44, s = (t * 11) % gap, drift = (x: number, w: number, ys: number[]): string => ys.flatMap((y, j) => range(0, 4, 4).map((i) => { const q = i * gap + ((s + j * 16) % gap); return q > 4 && q < w - 4 ? dot(x + q, y, 2.4, "pp-a pp-full") : ""; })).join(""), cx = 78, cy = 104, F = 52;
    return rect(8, 24, 156, 160, "pp-water") + drift(8, 156, [36, 58, 150, 172]) + arrow(cx, cy, cx, cy - F, "pp-b pp-thick", 11) + arrow(cx, cy, cx, cy + F, "pp-c pp-thick", 11) + arrow(cx, cy, cx + 50, cy, "pp-a pp-thick", 11) + dot(cx, cy, 5, "pp-line pp-full") + text(cx - 10, cy - 30, "wind", "end", "pp-on") + text(cx - 10, cy + 29, "Coriolis", "end", "pp-on") + text(cx + 64, cy + 5, sym("u"), "middle", "pp-on") + text(16, 18, "north", "start", "pp-small") + arrow(66, 20, 66, 4, "pp-line", 7) + text(86, 210, "from above")
      + rect(192, 64, 160, 72, "pp-water") + rect(192, 136, 160, 48, "pp-area") + line(192, 64, 352, 64, "pp-line") + line(192, 136, 352, 136, "pp-thin pp-dash") + drift(230, 122, [76, 112, 128]) + arrow(246, 95, 296, 95, "pp-a pp-thick", 11) + text(310, 100, sym("u"), "middle", "pp-on") + upright(208, 64, 136, sym("D"), 8)
      + [232, 272, 312].map((x) => dot(x, 40, 9, "pp-b") + line(x - 6, 34, x + 6, 46, "pp-b") + line(x - 6, 46, x + 6, 34, "pp-b")).join("") + text(192, 45, "wind", "start", "pp-small") + text(272, 164, "still water") + text(272, 210, "from the side");
  },
};
/** Height of the column at the start and at the end. At the start it does not turn relative to the Earth. */
export const COLUMN = { H0: 56, HF: 112, r0: 34, loop: 8 };
const columnAt = (t: number): number => (1 - Math.cos((2 * Math.PI * t) / COLUMN.loop)) / 2;
export const columnHeight = (u: number): number => COLUMN.H0 + (COLUMN.HF - COLUMN.H0) * smooth((u - 0.1) / 0.8);
export const relativeSpin = (u: number): number => columnHeight(u) / COLUMN.H0 - 1; // ζ/f, from (ζ + f)/H = f/H₀
const spun: number[] = [0]; for (let i = 0; i < 400; i++) spun.push(spun[i]! + relativeSpin(columnAt(((i + 0.5) * COLUMN.loop) / 400)) / 400);
const column: Picture = {
  entries: ["potential-vorticity-conservation"], title: "Stretched, and set spinning", w: 360, h: 236, still: 2.9, loop: 8,
  alt: "A column of water moves over a sea floor that drops away. As it moves into deeper water it becomes taller and thinner and starts to spin. Below, bars show that zeta plus f grows in step with its height. When it comes back it stops spinning.",
  caption: "At first the column does not turn relative to the Earth: ζ is 0, and it has only the spin f of the Earth. Over deeper water it is stretched, and the sum ζ + f grows in step with the height H. So it starts to turn, and it stops when it comes back. The latitude, and so f, stays the same, and nothing twists the column: no friction and no wind.",
  draw(t) {
    const u = columnAt(t), top = 34, X = (q: number): number => 70 + q * 216, H = columnHeight(u), cx = X(u), r = COLUMN.r0 * Math.sqrt(COLUMN.H0 / H), e = 0.24, bot = top + H, floor = range(0, 360, 60).map((x): Pt => [x, top + columnHeight((x - 70) / 216) + 9]), i = Math.min(399, Math.floor((t / COLUMN.loop) * 400)), turn = ((spun[i]! + (spun[i + 1]! - spun[i]!) * ((t / COLUMN.loop) * 400 - i)) / spun[400]!) * 2 * Math.PI, oval = (y: number, a: number, b: number): Pt[] => range(a, b, 30).map((q): Pt => [cx + r * Math.cos(q), y + r * e * Math.sin(q)]);
    const f = 62, z = relativeSpin(u) * f;
    return rect(0, top, 360, 130, "pp-water") + area([...floor, [360, 178], [0, 178]], "pp-block") + area([...oval(bot, 0, Math.PI), ...oval(top, Math.PI, 0)], "pp-glass") + area(oval(top, 0, 2 * Math.PI), "pp-nut") + path(oval(bot, 0, Math.PI), "pp-b") + line(cx - r, top, cx - r, bot, "pp-b") + line(cx + r, top, cx + r, bot, "pp-b")
      + [0, 1, 2, 3].map((j) => { const a = -turn + (j * Math.PI) / 2 + 0.5, s = Math.sin(a), x = cx + r * Math.cos(a); return line(cx, top, x, top + r * e * s, j ? "pp-line" : "pp-b pp-thick") + (s > 0 ? line(x, top + r * e * s, x, bot + r * e * s, j ? "pp-line" : "pp-b pp-thick") : ""); }).join("") + upright(cx + r + 12, top, bot, sym("H"))
      + rect(48, 192, f, 14, "pp-area") + box(48, 192, f, 14, "pp-frame") + (z > 1 ? rect(48 + f, 192, z, 14, "pp-area-b") + box(48 + f, 192, z, 14, "pp-frame") : "") + text(48 + f / 2, 225, sym("f")) + (z > 14 ? text(48 + f + z / 2, 225, sym("ζ")) : "") + rect(232, 192, H, 14, "pp-water") + box(232, 192, H, 14, "pp-frame") + text(232 + H / 2, 225, sym("H"));
  },
};
/** Two fluids: in the second the density falls four times as quickly with height, so N is twice as large. */
export const BOB = [{ gap: 36, N: Math.PI / 2 }, { gap: 9, N: Math.PI }];
const bobbing: Picture = {
  entries: ["buoyancy-frequency"], title: "Pushed down, and back up again", w: 360, h: 214, still: 0.25, loop: 4,
  alt: "Two tanks with lines of equal density, four times as close in the second. In each a parcel of water bobs up and down about its own level. In the second tank it bobs twice as fast, and at the same distance from its level the arrow for the force on it is four times as long.",
  caption: "From line to line the density changes by the same amount, and each parcel keeps its own density. Below its own level (dashed) it is lighter than the water round it and is pushed up, and above it the other way. The arrow is this force. On the right the density falls four times as quickly with height, so the parcel bobs twice as fast.",
  draw(t) {
    return BOB.map(({ gap, N }, i) => {
      const x = 8 + i * 180, cy = 98, h = 78, z = 26 * Math.cos(N * t), px = x + 62, F = -z * (gap === 9 ? 2.4 : 0.6);
      return rect(x, cy - h, 164, 2 * h, "pp-water") + range(-Math.floor(h / gap), Math.floor(h / gap), 2 * Math.floor(h / gap)).map((j) => (j ? line(x, cy + j * gap, x + 164, cy + j * gap, "pp-thin") : "")).join("") + line(x, cy, x + 164, cy, "pp-line pp-dash") + box(x, cy - h, 164, 2 * h, "pp-frame") + dot(px, cy - z, 12, "pp-b pp-full") + (Math.abs(F) > 4 ? arrow(px + 34, cy - z, px + 34, cy - z - F, "pp-c pp-thick", Math.min(10, Math.abs(F) * 0.6)) : "") + text(x + 82, 200, i ? `2${sym("N")}` : sym("N"));
    }).join("");
  },
};
/** Two internal waves in water with f = N/10: their frequency as a share of N, and the angle of their crests' motion. */
export const INNER = { f: 0.1, omega: [0.9, 0.45] };
export const innerAngle = (w: number): number => Math.acos(Math.sqrt((w * w - INNER.f ** 2) / (1 - INNER.f ** 2)));
const inner: Picture = {
  entries: ["internal-wave-dispersion", "internal-inertia-gravity-waves"], title: "The direction of a wave inside the sea sets its rhythm", w: 360, h: 214, still: 0.5, loop: 6,
  alt: "Two windows deep inside the sea, with nearly level lines of equal density that ripple. Slanted crests move across. On the left they are steep and pass quickly. On the right they lie flatter and pass half as often.",
  caption: "The thin lines join water of equal density, which would be level at rest. The dashed crests move at the angle θ to the horizontal, and the water swings along them. The steeper the crests, the faster it swings, up to the frequency N. The distance between the crests makes no difference. The waves are small, drawn larger here, and f is a tenth of N.",
  draw(t) {
    const W = 164, H = 168, y0 = 10, lam = 56, k = (2 * Math.PI) / lam, A = 6;
    return INNER.omega.map((w, i) => {
      const x0 = 8 + i * 180, th = innerAngle(w), c = Math.cos(th), s = Math.sin(th), W2 = (2 * Math.PI) / (i ? 6 : 3), cx = x0 + W / 2, cy = y0 + H / 2, phase = (x: number, z: number): number => k * (x * c + z * s) - W2 * t;
      const sheets = range(-66, 66, 6).map((z) => path(range(-W / 2 - 8, W / 2 + 8, 60).map((x): Pt => { const d = A * Math.cos(phase(x, z)); return [cx + x - s * d, cy - z - c * d]; }).filter(([x]) => x >= x0 && x <= x0 + W), "pp-ring")).join("");
      const crests = range(-4, 4, 8).map((m) => { const q = m * lam + ((W2 * t) / k) % lam, e = clip(cx + q * c, cy - q * s, -s, -c, x0, y0, W, H); return e.length ? path(e, "pp-b pp-dash") : ""; }).join("");
      const ax = x0 + 30, ay = y0 + H - 20, L = 52;
      return rect(x0, y0, W, H, "pp-water") + sheets + crests + box(x0, y0, W, H, "pp-frame") + area([[ax - 14, ay + 14], [ax - 14, ay - L * s - 12], [ax + L + 22, ay - L * s - 12], [ax + L + 22, ay + 14]], "pp-nut") + line(ax, ay, ax + L, ay, "pp-thin pp-dash") + arrow(ax, ay, ax + L * c, ay - L * s, "pp-a pp-thick", 11) + arc(ax, ay, 22, 0, th, "pp-line") + text(ax + 42 * Math.cos(th * 0.42), ay - 42 * Math.sin(th * 0.42) + 4, sym("θ"), "middle", "pp-on") + text(cx, 201, `${sym("ω")} = ${w}${sym("N")}`);
    }).join("");
  },
};

// ---------- a jump in a channel ----------
/** Depth before the jump in px, and the Froude number there. Lengths upwards are to one scale. */
export const JUMP = { y1: 22, Fr1: 3 };
export const jumpDepth = (JUMP.y1 / 2) * (Math.sqrt(1 + 8 * JUMP.Fr1 ** 2) - 1);
const speedHeadPx = (y: number): number => (JUMP.Fr1 ** 2 * JUMP.y1 ** 3) / (2 * y * y);
export const jumpLoss = JUMP.y1 + speedHeadPx(JUMP.y1) - jumpDepth - speedHeadPx(jumpDepth);
const JX = { a: 120, b: 220 }, jumpY = (x: number): number => JUMP.y1 + (jumpDepth - JUMP.y1) * smooth((x - JX.a) / (JX.b - JX.a));
const jumpTrip = trip((x) => (96 * JUMP.y1) / jumpY(x), -10, 380);
const jump: Picture = {
  entries: ["hydraulic-jump-depth", "hydraulic-jump-energy-loss"], title: "Fast and shallow, then suddenly deep", w: 360, h: 224, still: 0.3, loop: 2,
  alt: "Fast, shallow water runs into a foaming step and goes on slow and almost four times as deep. A dashed line for the energy lies level before the jump and ends lower behind it, by the height h l.",
  caption: "The water comes in at Froude number 3 and slows down suddenly. The same water passes everywhere, so behind the jump it stands 3.8 times as deep. The energy line is the depth plus V²/2g, and the eddies in the jump use up the head h_l. Heights are to scale for a level channel with upright sides, but a real jump is several times longer.",
  draw(t) {
    const g = 200, Y = (h: number): number => g - h, E1 = JUMP.y1 + speedHeadPx(JUMP.y1), E2 = E1 - jumpLoss, foam = range(JX.a, JX.b, 40).map((x): Pt => { const u = (x - JX.a) / (JX.b - JX.a); return [x, Y(jumpY(x)) - 4 * Math.sin(Math.PI * u) * Math.sin(x * 0.42 + Math.PI * t)]; });
    return area([[0, g], [0, Y(JUMP.y1)], ...foam, [360, Y(jumpDepth)], [360, g]], "pp-water") + path([[0, Y(JUMP.y1)], ...foam, [360, Y(jumpDepth)]], "pp-line") + line(0, g, 360, g, "pp-ground") + range(0, 34, 34).map((i) => { const x = jumpTrip((t % 0.4) + i * 0.4); return x > 4 && x < 356 ? [0.2, 0.55].map((f) => dot(x, Y(f * jumpY(x)), 2.3, "pp-a pp-full")).join("") : ""; }).join("") + [0, 1, 2].map((i) => { const x = 148 + i * 20, y = Y(jumpY(x)) + 14, a = Math.PI * t; return arc(x, y, 7, a, a + 4.6, "pp-ring"); }).join("")
      + path([[0, Y(E1)], [JX.a, Y(E1)], ...range(JX.a, JX.b, 16).map((x): Pt => [x, Y(E1 - jumpLoss * smooth((x - JX.a) / (JX.b - JX.a)))]), [360, Y(E2)]], "pp-b pp-dash") + line(JX.b, Y(E1), 330, Y(E1), "pp-thin pp-dash") + upright(320, Y(E1), Y(E2), sym("h", "l")) + upright(30, g, Y(JUMP.y1), "") + text(30, Y(JUMP.y1) - 8, sym("y", "1")) + upright(344, g, Y(jumpDepth), "") + text(335, 173, sym("y", "2"), "end", "pp-on") + text(8, Y(E1) - 8, "energy line", "start", "pp-small") + arrow(50, Y(JUMP.y1 / 2), 104, Y(JUMP.y1 / 2), "pp-a") + arrow(244, Y(jumpDepth) + 20, 244 + 54 / (jumpDepth / JUMP.y1), Y(jumpDepth) + 20, "pp-a", 8);
  },
};

// ---------- gears, vessels and columns ----------
export const GEARS = { rA: 36, rB: 72, teethA: 12, teethB: 24, turnsB: 1 };
const wheel = (cx: number, cy: number, r: number, teeth: number, a: number): string => { const d = (2 * Math.PI) / teeth, at = (q: number, u: number): Pt => [cx + q * Math.cos(u), cy - q * Math.sin(u)]; return area(range(0, teeth - 1, teeth - 1).flatMap((i) => { const u = a + i * d; return [at(r - 5, u - 0.29 * d), at(r + 4.5, u - 0.14 * d), at(r + 4.5, u + 0.14 * d), at(r - 5, u + 0.29 * d)]; }), "pp-block"); };
const gears: Picture = {
  entries: ["gear-speed-ratio", "gear-torque-ratio", "gear-twist-ratio"], title: "Half the radius, twice the turns", w: 360, h: 214, still: 0.4, loop: 8,
  alt: "Two gears in contact. The left one has half the radius and half as many teeth. It turns twice as fast as the right one and the other way round. Where they touch, two equal forces point up and down.",
  caption: "Both rims move equally far, so gear A, with half the radius, turns through twice the angle and twice as fast, the other way round. Where the teeth meet, each gear pushes on the other with the same force F. On gear B it acts at twice the distance, so the torque is twice as large. The gears turn steadily, and losses are left out.",
  draw(t) {
    const { rA, rB, teethA, teethB } = GEARS, ax = 88, cy = 98, bx = ax + rA + rB, b = -(2 * Math.PI * t) / 8, a = -b * (rB / rA), c = ax + rA, spoke = (x: number, r: number, u: number, label: string): string => line(x, cy, x + r * Math.cos(u), cy - r * Math.sin(u), "pp-b pp-thick") + text(x + r * 0.55 * Math.cos(u) + 13 * Math.sin(u), cy - r * 0.55 * Math.sin(u) + 13 * Math.cos(u) + 5, label);
    return wheel(bx, cy, rB, teethB, b + Math.PI + Math.PI / teethB) + wheel(ax, cy, rA, teethA, a) + dot(ax, cy, rA, "pp-dashed") + dot(bx, cy, rB, "pp-dashed") + spoke(ax, rA, a + Math.PI / 2, sym("r", "A")) + spoke(bx, rB, b + Math.PI / 2, sym("r", "B")) + dot(ax, cy, 5, "pp-nut") + dot(bx, cy, 5, "pp-nut")
      + arrow(c - 5, cy, c - 5, cy - 44, "pp-c pp-thick", 11) + arrow(c + 5, cy, c + 5, cy + 44, "pp-c pp-thick", 11) + text(c - 10, cy - 52, sym("F"), "middle", "pp-on") + text(c + 10, cy + 60, sym("F"), "middle", "pp-on")
      + arc(ax, cy, rA + 14, 110 * DEG, 200 * DEG, "pp-a") + arrow(ax + (rA + 14) * Math.cos(200 * DEG), cy - (rA + 14) * Math.sin(200 * DEG), ax + (rA + 14) * Math.cos(212 * DEG), cy - (rA + 14) * Math.sin(212 * DEG), "pp-a") + text(ax - 58, cy - 26, `2${sym("ω", "B")}`, "end") + arc(bx, cy, rB + 13, 35 * DEG, 10 * DEG, "pp-a") + arrow(bx + 85 * Math.cos(10 * DEG), cy - 85 * Math.sin(10 * DEG), bx + 85 * Math.cos(1 * DEG), cy - 85 * Math.sin(1 * DEG), "pp-a") + text(bx + 90, cy - 40, sym("ω", "B"), "start") + text(ax, 206, "gear A") + text(bx, 206, "gear B");
  },
};
/** Inner radius and wall in px. The arrows for the stress in the wall are to one scale. */
export const VESSEL = { r: 56, t: 8, hoop: 52, sphere: 26 };
const vessels: Picture = {
  entries: ["hoop-stress-cylinder", "wall-stress-sphere"], title: "What the wall has to hold", w: 360, h: 230, still: 0,
  alt: "The lower half of a long cylinder, cut lengthwise, and the lower half of a sphere. In both the pressure pushes down on the cut and the wall is pulled up. The arrows for the stress in the wall of the sphere are half as long.",
  caption: "Each vessel is cut in half. The pressure P, above that outside, pushes down on the open cut, and the wall pulls up. A long cylinder has only two straight edges for this, a sphere a complete ring, so with the same radius and wall its stress σ_A is half the hoop stress σ_H. The walls are thin, less than drawn here.",
  draw() {
    const { r, t, hoop, sphere } = VESSEL, y = 116, a = 92, b = 270, e = 0.26, dx = 16, dy = -14, low = (cx: number, q: number): Pt[] => range(0, Math.PI, 40).map((u): Pt => [cx + q * Math.cos(u), y + q * Math.sin(u)]), oval = (q: number): Pt[] => range(0, 2 * Math.PI, 60).map((u): Pt => [b + q * Math.cos(u), y + q * e * Math.sin(u)]);
    const press = (cx: number, top: number): string => range(-0.72, 0.72, 4).map((u) => arrow(cx + u * r, top, cx + u * r, y - 3, "pp-a", 8)).join("");
    return area([...low(a, r + t), [a - r - t + dx, y + dy], [a - r + dx, y + dy], [a + r + dx, y + dy], [a + r + t + dx, y + dy]], "pp-water") + area([[a + r, y], [a + r + dx, y + dy], [a + r + t + dx, y + dy], [a + r + t, y]], "pp-block") + area([[a - r, y], [a - r + dx, y + dy], [a - r - t + dx, y + dy], [a - r - t, y]], "pp-block") + area([...low(a, r + t), ...low(a, r).reverse()], "pp-block") + line(a - r + dx, y + dy, a + r + dx, y + dy, "pp-thin") + press(a, 70)
      + [-1, 1].map((s) => arrow(a + s * (r + t / 2), y, a + s * (r + t / 2), y - hoop, "pp-b pp-thick", 11)).join("") + text(a, 62, sym("P")) + text(a - r - 8, y - hoop - 10, sym("σ", "H")) + text(a + r + 12, y - hoop - 10, sym("σ", "H")) + arrow(a, y + 6, a - r * 0.71, y + r * 0.71, "pp-line", 7) + text(a - 8, y + 38, sym("r", "i"), "start")
      + area([...low(b, r + t)], "pp-block") + area(oval(r + t), "pp-block") + area(oval(r), "pp-water") + path(oval(r), "pp-line") + press(b, 70) + range(0, 7, 7).map((i) => { const u = (i * 45 + 11.25) * DEG, x = b + (r + t / 2) * Math.cos(u), q = y + (r + t / 2) * e * Math.sin(u); return arrow(x, q, x, q - sphere, "pp-b", 8); }).join("") + text(b, 62, sym("P")) + text(b + r + 14, y - 40, sym("σ", "A")) + text(b - r - 12, y - 40, sym("σ", "A")) + text(a, 224, "cylinder") + text(b, 224, "sphere");
  },
};
/** Ways to hold a column: factor K, and the sideways shift at height u from the base, from 0 to 1. */
const TAN = 4.493409458; // the first angle above 0 that equals its own tangent
export const HELD = [
  { K: 1, bow: (u: number): number => Math.sin(Math.PI * u) }, { K: 0.5, bow: (u: number): number => (1 - Math.cos(2 * Math.PI * u)) / 2 },
  { K: 0.7, bow: (u: number): number => (Math.sin(TAN * (1 - u)) - (1 - u) * Math.sin(TAN)) / 1.4 }, { K: 2, bow: (u: number): number => 1 - Math.cos((Math.PI * u) / 2) },
];
export const HELD_FLAT = [[0, 1], [0.25, 0.75], [1 - Math.PI / TAN, 1], [1]]; // places without bending moment, as shares of the height
const held: Picture = {
  entries: ["buckling-load-effective-length"], title: "How the ends are held", w: 360, h: 250, still: 0,
  alt: "Four equal columns that have buckled. With pins at both ends the column bows in one curve. With both ends fixed it carries four times the load. With one end fixed and one pinned it carries about twice the load. With one end free it carries a quarter.",
  caption: "These slender columns differ only in how their ends are held. The arrows compare the loads at which they buckle: P is the load for two pinned ends. Dots mark the places without bending, and from one to the next is the effective length KL. The column with a free end has only one, and counts as twice its length. The bow is enlarged.",
  draw() {
    const g = 206, L = 104, names = [["pinned", "pinned"], ["fixed", "fixed"], ["pinned", "fixed"], ["free", "fixed"]], share = ["1", "4", "2", "¼"];
    return line(4, g, 356, g, "pp-ground") + HELD.map(({ K, bow }, i) => {
      const x = 42 + i * 90, at = (u: number): Pt => [x + 18 * bow(u), g - L * u], P = 20 / (K * K), top = at(1), flat = HELD_FLAT[i]!, y = i === 1 ? g - L - 8 : g - L - 5;
      return line(x, g, x, g - L, "pp-thin pp-dash") + (i ? box(x - 12, g - 8, 24, 8) : "") + (i === 1 ? box(x - 12, g - L - 8, 24, 8) + line(x - 14, g - L - 14, x - 14, g - L + 6, "pp-ground") + line(x + 14, g - L - 14, x + 14, g - L + 6, "pp-ground") : "") + (i === 0 || i === 2 ? line(x - 9, g - L - 8, x - 9, g - L + 8, "pp-ground") + line(x + 9, g - L - 8, x + 9, g - L + 8, "pp-ground") : "") + path(range(0, 1, 40).map(at), "pp-a pp-thick") + flat.map((u) => dot(...at(u), 3.6, "pp-nut")).join("")
        + arrow(top[0], y - Math.max(P, 7), top[0], y, "pp-b", Math.min(9, P)) + text(top[0] + (K === 2 ? -9 : 9), y - P / 2 + (K === 2 ? -4 : 3), `${share[i] === "1" ? "" : share[i]}${sym("P")}`, K === 2 ? "end" : "start") + (K < 2 ? line(x + 30, g - L * flat[0]!, x + 30, g - L * flat[1]!, "pp-line") + [flat[0]!, flat[1]!].map((u) => line(x + 26, g - L * u, x + 34, g - L * u, "pp-line")).join("") + text(x + 34, g - (L * (flat[0]! + flat[1]!)) / 2 + 5, sym("KL"), "start", "pp-on") : "") + text(x + 4, g + 19, `${sym("K")} = ${K}`) + text(x + 4, g + 38, names[i]![0] === names[i]![1] ? `both ${names[i]![0]}` : `${names[i]![0]}, ${names[i]![1]}`, "middle", "pp-small");
    }).join("");
  },
};
/** A tilted rectangular gate: angle to the horizontal, and where it starts and ends, along the slope from the water surface. */
export const GATE = { angle: 52 * DEG, from: 50, to: 200 };
export const gateCentre = (GATE.from + GATE.to) / 2, gatePress = gateCentre + (GATE.to - GATE.from) ** 2 / (12 * gateCentre); // I_c/(y_c A) = l²/(12 y_c)
const gate: Picture = {
  entries: ["hydrostatic-force-plane", "centre-of-pressure"], title: "Deeper water pushes harder", w: 360, h: 236, still: 0,
  alt: "A tilted flat gate under water, seen from the side. Arrows for the pressure on it grow with depth. One large arrow for the whole force meets the gate below its middle.",
  caption: "The thin arrows show the pressure of still water on a flat rectangular gate. All of it together is one force F: the pressure at the depth h_c of the centroid C, times the area. It acts at P, below C, because the lower part is pushed harder. The distances y_c and y_p run along the slope from the water surface, and the pressure of the air is left out.",
  draw() {
    const ox = 118, oy = 30, d: Pt = [Math.cos(GATE.angle), Math.sin(GATE.angle)], nrm: Pt = [d[1], -d[0]], at = (s: number, q = 0): Pt => [ox + d[0] * s + nrm[0] * q, oy + d[1] * s + nrm[1] * q], k = 0.42, C = at(gateCentre), P = at(gatePress), end = at(225);
    const dim = (s: number, q: number, label: string): string => line(...at(0, -q), ...at(s, -q), "pp-line") + [0, s].map((u) => line(...at(u, -q - 4), ...at(u, -q + 4), "pp-line")).join("") + line(...at(s, -q + 4), ...at(s, -5), "pp-thin") + text(...at(s * 0.5, -q - 11), label, "middle", "pp-on");
    return area([[ox, oy], [356, oy], [356, end[1]], end], "pp-water") + line(ox - 20, oy, 356, oy, "pp-a") + line(...at(-14), ...end, "pp-thin") + area([at(GATE.from, 0), at(GATE.to, 0), at(GATE.to, GATE.to * k), at(GATE.from, GATE.from * k)], "pp-area") + range(GATE.from, GATE.to, 7).map((s) => arrow(...at(s, s * k), ...at(s, 2), "pp-a", 7)).join("") + line(...at(GATE.from), ...at(GATE.to), "pp-ground") + line(...at(GATE.from), ...at(GATE.to), "pp-b pp-thick")
      + arrow(...at(gatePress, 118), ...at(gatePress, 3), "pp-b pp-thick", 13) + text(...at(gatePress, 130), sym("F")) + dim(gateCentre, 22, sym("y", "c")) + dim(gatePress, 52, sym("y", "p")) + dot(...C, 4, "pp-line pp-full") + dot(...P, 4, "pp-b pp-full") + text(C[0] + 14, C[1] - 1, "C", "middle", "pp-on") + text(...at(gatePress + 13, -11), "P", "middle", "pp-on") + line(C[0], C[1], C[0], oy, "pp-c pp-dash") + text(C[0] + 7, oy + 22, sym("h", "c"), "start", "pp-on") + text(350, 20, "water surface", "end", "pp-small");
  },
};
/** Bolt and plate, in px: the area that counts is the diameter times the thickness. */
export const BOLT = { d: 56, t: 30 };
const bearing: Picture = {
  entries: ["bearing-stress"], title: "A bolt pressing on its hole", w: 360, h: 204, still: 0,
  alt: "Left: a plate with a round bolt in a hole, seen from the front. The bolt presses on the right half of the hole. Right: the same hole seen along the force, as a rectangle as high as the bolt is wide and as wide as the plate is thick.",
  caption: "The bolt presses with the force N on half of the wall of the hole, not equally hard everywhere. Bearing stress is the average: the force divided by the flat rectangle A that you see along the force. That is the bolt's diameter d times the thickness t of the plate, not the curved area.",
  draw() {
    const cy = 92, cx = 92, { d, t } = BOLT, r = d / 2, x = 276;
    return path([[196, 28], [40, 28], [40, 156], [196, 156], [190, 134], [202, 112], [190, 88], [202, 62], [196, 28]], "pp-line") + area([[40, 28], [196, 28], [202, 62], [190, 88], [202, 112], [190, 134], [196, 156], [40, 156]], "pp-block") + dot(cx, cy, r + 1, "pp-nut") + dot(cx, cy, r, "pp-glass") + dot(cx, cy, r, "pp-line") + arc(cx, cy, r + 1, -Math.PI / 2, Math.PI / 2, "pp-b pp-thick") + arrow(cx + 5, cy, cx + r + 42, cy, "pp-a pp-thick", 11) + text(cx + r + 50, cy + 5, sym("N"), "start") + text(cx - 11, cy + 5, "bolt", "middle", "pp-small")
      + line(cx, cy - r, 330, cy - r, "pp-thin pp-dash") + line(cx, cy + r, 330, cy + r, "pp-thin pp-dash") + rect(x - t / 2, 28, t, 128, "pp-block") + rect(x - t / 2, cy - r, t, d, "pp-area-b") + box(x - t / 2, cy - r, t, d, "pp-frame") + text(x, cy + 5, sym("A")) + upright(x + t / 2 + 18, cy - r, cy + r, sym("d")) + span(x - t / 2, 166, x + t / 2, 166, sym("t")) + text(112, 188, "from the front") + text(x + 2, 200, "along the force", "middle", "pp-small");
  },
};

// ---------- a gas turbine, and blood ----------
/** An ideal cycle for air: pressure ratio, and the greatest temperature as a multiple of the lowest. */
export const BRAYTON = { PR: 4, hot: 3, gamma: 1.4 };
const warm = BRAYTON.PR ** ((BRAYTON.gamma - 1) / BRAYTON.gamma); // T₂/T₁ = T₃/T₄
export const braytonHeat = { in: BRAYTON.hot - warm, out: BRAYTON.hot / warm - 1 }; // in units of c_p T₁
const cyclePoint = (s: number): Pt => { // volume and pressure over those at the start, for s from 0 to 4
  const { PR, hot, gamma } = BRAYTON, u = s % 1, V = [1, warm / PR, hot / PR, hot / warm, 1], i = Math.floor(s) % 4;
  if (i % 2) return [V[i]! + (V[i + 1]! - V[i]!) * u, i === 1 ? PR : 1];
  const v = V[i]! * (V[i + 1]! / V[i]!) ** u; return [v, (i ? PR : 1) * (V[i]! / v) ** gamma];
};
const brayton: Picture = {
  entries: ["brayton-efficiency"], title: "One round of an ideal gas turbine", w: 360, h: 226, still: 1.4, loop: 8,
  alt: "Pressure against volume for a kilogram of air. It is squeezed to four times the pressure, heated at that pressure, expands again and cools at the low pressure. A dot runs round the loop. A bar shows the heat put in, split into work and heat given off.",
  caption: "Follow a kilogram of air. The compressor squeezes it to PR = 4 times the pressure, it is heated there, and the turbine lets it expand again. The bar shows that a third of the heat becomes work. In this ideal cycle, without losses, that share depends only on PR and on the gas, not on how hot the air gets.",
  draw(t) {
    const gx = 40, gy = 196, X = (v: number): number => gx + v * 86, Y = (p: number): number => gy - p * 38, s = t / 2, leg = (i: number): Pt[] => range(i, i + 0.9999, 24).map((q) => { const [v, p] = cyclePoint(q); return [X(v), Y(p)]; }), [v, p] = cyclePoint(s), bx = 282, k = 98, share = 1 - braytonHeat.out / braytonHeat.in, top = 34, H = k * braytonHeat.in;
    return axes(gx, gy, 212, 178, sym("V"), sym("p")) + area([0, 1, 2, 3].flatMap(leg), "pp-area") + [0, 2].map((i) => path(leg(i), "pp-a")).join("") + path(leg(1), "pp-b pp-thick") + path(leg(3), "pp-c pp-thick") + text(X(0.42), Y(4) - 10, "heating", "start", "pp-small") + text(X(1.5), Y(1) + 19, "cooling", "middle", "pp-small") + text(X(0.45) - 3, Y(2) + 12, "squeeze", "end", "pp-small pp-on") + text(X(1.18), Y(2.3) - 2, "expand", "start", "pp-small") + dot(X(v), Y(p), 5.5, "pp-line pp-full")
      + rect(bx, top, 34, H * share, "pp-area") + rect(bx, top + H * share, 34, H * (1 - share), "pp-area-b") + box(bx, top, 34, H, "pp-frame") + line(bx, top + H * share, bx + 34, top + H * share, "pp-line") + text(bx + 17, top - 10, "heat in", "middle", "pp-small") + text(bx + 39, top + (H * share) / 2 + 5, "work", "start", "pp-small") + text(bx + 39, top + H * share + (H * (1 - share)) / 2, "heat", "start", "pp-small") + text(bx + 39, top + H * share + (H * (1 - share)) / 2 + 15, "out", "start", "pp-small");
  },
};
/** Ordinary values at rest: oxygen content of the blood before and after the body, in mL for each dL, and the oxygen used, in mL a minute. */
export const OXYGEN = { Ca: 20, Cv: 15, used: 250, dot: 5 };
export const bloodFlow = OXYGEN.used / (OXYGEN.Ca - OXYGEN.Cv) / 10; // litres a minute
const fick: Picture = {
  entries: ["fick-principle"], title: "Counting oxygen to find the flow of blood", w: 360, h: 206, still: 2.3, loop: 4,
  alt: "Boxes of blood move along a vessel through the body. Each arrives with four dots of oxygen, gives up one, and leaves with three.",
  caption: "Each box is a decilitre of blood, and each dot 5 mL of oxygen. If the body uses 250 mL of oxygen a minute and each box gives up one dot, 50 boxes must pass: 5 litres a minute, an ordinary value at rest. All the oxygen must come from this blood, and the sample from the veins must be a mixture of them all.",
  sources: [{ ref: "molnar-oxygenation", where: "the worked estimate for a healthy adult at rest: about 200 and 150 mL of oxygen in a litre of blood, 250 mL used a minute" }],
  draw(t) {
    const y = 122, w = 54, gap = 90, x0 = 180, spots: Pt[] = [[-13, -12], [13, -12], [-13, 12], [13, 12]];
    return rect(0, y - 32, 360, 64, "pp-area-b") + line(0, y - 32, 360, y - 32, "pp-line") + line(0, y + 32, 360, y + 32, "pp-line") + box(142, 14, 76, 56) + text(180, 36, "body")
      + range(-1, 5, 6).map((i) => { const x = i * gap + (gap * t) / 4, late = (x - x0) / (gap / 4), rise = Math.min(1, Math.max(0, late / 1.6)), a = Math.max(2, x - w / 2), b = Math.min(358, x + w / 2); return b - a < 4 ? "" : box(a, y - 25, b - a, 50, "pp-nut") + spots.map(([dx, dy], j) => { const px = x + dx, gone = j === 1; if (px < 6 || px > 354 || (gone && x > x0 + 60)) return ""; return dot(gone ? px + (x0 + 22 - px) * rise : px, y + dy + (gone ? (56 - y - dy) * rise : 0), 5.5, gone ? "pp-b pp-full" : "pp-a pp-full"); }).join(""); }).join("")
      + arrow(20, 80, 60, 80, "pp-line") + text(8, 70, `${sym("C", "a")}: 20 mL in each dL`, "start", "pp-small") + text(352, 70, `${sym("C", "v")}: 15 mL`, "end", "pp-small") + arrow(300, 80, 340, 80, "pp-line") + text(60, 176, "arteries") + text(300, 176, "veins") + text(180, 198, `${sym("CO")} = 250 mL ÷ 5 mL per dL = 50 dL in a minute`);
  },
};

// Added 26 December 2026.
/** Dots in a box of length 1, each the same mass of fluid: n0 at the start, and so many that enter and leave in a second. */
export const BOXES = [{ n0: 16, into: 4, out: 4 }, { n0: 16, into: 3, out: 5 }];
/** Place of dot j after t seconds, in box lengths. The density is the same everywhere, and ρu grows evenly along x. */
export const boxDot = ({ n0, into, out }: { n0: number; into: number; out: number }, j: number, t: number): number => (j + into * t) / (n0 + (into - out) * t);
const thinning: Picture = {
  entries: ["mass-conservation-flow"], title: "More out than in", w: 360, h: 236, still: 3, loop: 4,
  alt: "Two bands of dots that flow to the right through a dashed box. Above, the arrows at the two ends of the box are equal and the dots stay equally close. Below, the arrow on the right is longer than the one on the left, the dots thin out, and a bar for the density gets shorter.",
  caption: "Each dot is the same mass of fluid. The arrows show ρu, the mass that crosses each square metre in a second. Above, as much leaves the dashed box as enters it. Below, ρu grows along x, so more leaves on the right than enters on the left. No fluid is added or taken away inside, so the density ρ must fall. The equation adds up the same for the y and z directions.",
  draw(t) {
    const x0 = 86, L = 128, a = 8, b = 300;
    return BOXES.map((k, i) => {
      const y = 40 + i * 114, N = k.n0 + (k.into - k.out) * t, js = range(-60, 60, 120).map((j) => ({ j, x: x0 + L * boxDot(k, j, t) })).filter(({ x }) => x > a + 4 && x < b - 4);
      const flux = (x: number, q: number): string => arrow(x - q * 4.5, y - 13, x + q * 4.5, y - 13, "pp-b") + text(x, y - 23, `${sym("ρ")}${sym("u")}`);
      return rect(a, y, b - a, 52, "pp-water") + js.map(({ j, x }) => dot(x, y + 7 + 12.5 * ((((j * 3) % 4) + 4) % 4), 3.6, "pp-a pp-full")).join("") + box(x0, y - 3, L, 58, "pp-dashed") + flux(x0, k.into) + flux(x0 + L, k.out)
        + line(314, y + 52, 350, y + 52, "pp-line") + rect(320, y + 52 - 3.1 * N, 24, 3.1 * N, "pp-area-b") + path([[320, y + 52], [320, y + 52 - 3.1 * N], [344, y + 52 - 3.1 * N], [344, y + 52]], "pp-b") + text(332, y - 4, sym("ρ")) + text(x0 + L / 2, y + 73, i ? "more out than in: the density falls" : "as much out as in: the density stays");
    }).join("");
  },
};
/** Pushes on a parcel in the lower half of a channel, in px. The friction on a level face grows with its distance from the middle. */
export const PARCEL = { near: 14, far: 50, drag: 26 / 36, before: 58, behind: 32 };
const parcel: Picture = {
  entries: ["navier-stokes-equation"], title: "The pushes on one parcel of fluid", w: 360, h: 240, still: 0,
  alt: "A channel with a flow that is fastest in the middle. On a square parcel below the middle, the pressure pushes harder from the left than from the right, and the friction along its lower side is stronger than along its upper side. Below, two pairs of arrows: equal and opposite in steady flow, and unequal once the pressure push is doubled.",
  caption: "The equation is Newton's second law for each kilogram of fluid. Pressure pushes the parcel forwards. Friction pulls it back, because the slower layer below holds it back more than the faster layer above drags it along. This flow is steady and the same all along the channel, so the parcel keeps its speed and the two cancel. Double the difference in pressure and, at the first moment, there is an acceleration ∂u/∂t. The channel is level, so gravity does not pull along x. The density and the viscosity are the same everywhere, and y and z have equations of the same form.",
  draw() {
    const top = 12, H = 128, mid = top + H / 2, px = 196, w = 46, y1 = mid + PARCEL.near, y2 = mid + PARCEL.far, cy = (y1 + y2) / 2, f1 = PARCEL.near * PARCEL.drag, f2 = PARCEL.far * PARCEL.drag, X = 176;
    const row = (y: number, k: number, name: string): string => text(8, y + 5, name, "start", "pp-small") + arrow(X, y, X + 52 * k, y, "pp-a") + arrow(X, y, X - 52, y, "pp-b") + line(X, y - 7, X, y + 7, "pp-line");
    return rect(8, top, 344, H, "pp-water") + line(8, top, 352, top, "pp-ground") + line(8, top + H, 352, top + H, "pp-ground") + path(range(-1, 1, 30).map((q) => [18 + 66 * channelFlow(q), mid + (q * H) / 2]), "pp-thin") + [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((q) => arrow(18, mid + (q * H) / 2, 18 + 66 * channelFlow(q), mid + (q * H) / 2, "pp-line", 7)).join("") + text(96, mid + 5, sym("u"))
      + box(px, y1, w, y2 - y1, "pp-nut") + arrow(px - 2 - PARCEL.before, cy, px - 2, cy, "pp-a") + arrow(px + w + 2 + PARCEL.behind, cy, px + w + 2, cy, "pp-a") + arrow(px + w / 2 - f1 / 2, y1 - 6, px + w / 2 + f1 / 2, y1 - 6, "pp-b", 6) + arrow(px + w / 2 + f2 / 2, y2 + 7, px + w / 2 - f2 / 2, y2 + 7, "pp-b", 8)
      + text(px - 32, cy - 9, "pressure", "middle", "pp-small") + text(px + w + 8, y1 - 2, "friction", "start", "pp-small") + text(px + w + 8, y2 + 7, "friction", "start", "pp-small") + text(px + w / 2, mid - 20, "faster layer", "middle", "pp-small") + arrow(262, 30, 300, 30, "pp-thin", 7) + text(308, 35, sym("x"), "start")
      + text(X - 60, 164, `${sym("ν")} ∂²${sym("u")}/∂${sym("y")}²`) + text(X + 62, 164, `−(1/${sym("ρ")}) ∂${sym("p")}/∂${sym("x")}`) + row(184, 1, "steady") + text(X + 66, 189, "acceleration 0", "start") + row(218, 2, "push doubled") + arrow(X + 122, 218, X + 174, 218, "pp-c pp-dash") + text(X + 148, 206, `∂${sym("u")}/∂${sym("t")}`);
  },
};
/** Speed in the layer on a flat plate as a share of U, at η = y √(U/(νx)): Blasius's equation f‴ = −½ f f″, stepped from the plate. */
const LAYER = ((): number[] => { let f = 0, g = 0, h = 0.33206; const d = 0.005, out: number[] = []; for (let i = 0; i <= 1000; i++) { out.push(g); const H = h - (d / 4) * f * h, G = g + (d / 2) * h; h -= (d / 2) * (f + (d / 2) * g) * H; f += d * G; g += d * H; } return out; })();
export const layerSpeed = (eta: number): number => LAYER[Math.round(Math.min(5, eta) * 200)]!;
export const PLATE = { L: 272, edge: 68, drag: 11, at: [1 / 16, 1 / 4, 1], Re: [1e5, 4e5] };
export const layerEdge = (s: number): number => PLATE.edge * Math.sqrt(s); // height at the share s of the length
export const plateDrag = (s: number): number => PLATE.drag / Math.sqrt(s); // friction on the plate there
export const plateCD = (Re: number): number => 1.328 / Math.sqrt(Re);
const layer: Picture = {
  entries: ["flat-plate-drag-coefficient"], title: "Why the front of the plate rubs most", w: 360, h: 240, still: 0,
  alt: "A thin plate along a stream. A dashed curve above it marks a slowed layer that gets thicker towards the back. Arrows for the friction on the plate are long at the front and short at the back. Below, a plate four times as long has a bar for the drag that is only twice as long.",
  caption: "The fluid sticks to the plate, and friction slows a layer that gets thicker along it (dashed, drawn far too thick). Near the back the speed changes more gently with height, so the friction on the plate, the brown arrows, is weaker. That is why four times the length gives only twice the drag, and a drag coefficient half as large. This is one side of a plate in smooth, steady flow, up to a Reynolds number of about 500 000. The two values of C_D are for Reynolds numbers of 100 000 and 400 000.",
  draw() {
    const x0 = 34, y = 104, U = 44, bar = (yy: number, name: string, k: number, Re: number): string => text(8, yy + 5, name, "start") + rect(126, yy - 7, 50 * k, 14, "pp-area-b") + box(126, yy - 7, 50 * k, 14, "pp-frame") + text(244, yy + 5, `${sym("C", "D")} = ${plateCD(Re).toFixed(4)}`, "start");
    return PLATE.at.map((s) => { const x = x0 + s * PLATE.L, h = layerEdge(s), k = Math.max(2, Math.round(h / 12)); return path(range(0, 1, 30).map((q) => [x + U * layerSpeed(5 * q), y - q * h]), "pp-ring") + line(x, y, x, y - h, "pp-thin") + range(1 / k, 1, k - 1).map((q) => arrow(x, y - q * h, x + U * layerSpeed(5 * q), y - q * h, "pp-a", 7)).join("") + arrow(x, y + 9, x + plateDrag(s), y + 9, "pp-b", 8); }).join("")
      + path(range(0, 1, 60).map((q) => [x0 + q * q * PLATE.L, y - layerEdge(q * q)]), "pp-line pp-dash") + line(x0, y, x0 + PLATE.L, y, "pp-ground") + arrow(8, 18, 52, 18, "pp-a") + text(62, 23, sym("U"), "start") + text(190, 24, "edge of the slowed layer", "middle", "pp-small") + text(212, y + 18, "friction on the plate", "middle", "pp-small")
      + span(x0, y + 38, x0 + PLATE.L, y + 38, sym("L")) + text(126, 180, "drag", "start", "pp-small") + bar(196, `length ${sym("L")}`, 1, PLATE.Re[0]!) + bar(222, `length 4${sym("L")}`, 2, PLATE.Re[1]!);
  },
};
/** A loop of dye round a drain: its radius and offset in px, the area lost by the end as a share of a², and C/(2Q). */
export const DYE = { a: 74, off: 0.12, lost: 0.65, turn: 1 };
/** The loop after the share u of the run. Each bit keeps r² = r₀² − Qt/π and turns by (C/2Q) ln(r₀²/r²). */
export const dyeLoop = (u: number, k = 180): Pt[] => range(0, 2 * Math.PI, k).map((q) => { const x = DYE.a * (DYE.off + Math.cos(q)), y = DYE.a * Math.sin(q), r0 = x * x + y * y, r = r0 - DYE.lost * u * DYE.a ** 2, a = Math.atan2(y, x) + DYE.turn * Math.log(r0 / r); return [Math.sqrt(r) * Math.cos(a), Math.sqrt(r) * Math.sin(a)]; });
export const loopLength = (p: Pt[]): number => p.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - p[i]![0], y - p[i]![1]), 0);
const dye: Picture = {
  entries: ["kelvin-circulation-theorem"], title: "A loop of dye round a drain", w: 360, h: 206, still: 4.7, loop: 6,
  alt: "Seen from above, a closed loop of dye round a drain shrinks and is pulled out of shape as it turns. Of three bars beside it, the length of the loop gets shorter, the average speed along the loop gets longer, and their product, the circulation, does not change.",
  caption: "Seen from above: water goes round a drain and creeps inwards. The loop started on the dashed circle and is always made of the same bits of water. As it shrinks, the water on it speeds up, as the arrows show. Take only the part of the water's motion that runs along the loop. Its average all the way round, times the length of the loop, is the circulation Γ, and that stays the same. This holds for a fluid without friction whose density does not change. It is one reason why water spins faster as it nears a drain.",
  draw(t) {
    const cx = 98, cy = 104, u = Math.min(1, t / 5.4), p = dyeLoop(u), at = ([x, y]: Pt): Pt => [cx + x, cy - y], len = loopLength(p), k = len / loopLength(dyeLoop(0));
    const bar = (y: number, w: number, name: string, cls: string): string => text(212, y - 8, name, "start", "pp-small") + rect(212, y, w, 13, cls === "pp-a" ? "pp-area" : "pp-area-b") + path([[212, y], [212 + w, y], [212 + w, y + 13], [212, y + 13], [212, y]], cls);
    return box(6, 8, 188, 190, "pp-water") + path(dyeLoop(0).map(at), "pp-thin pp-dash") + area(p.map(at), "pp-area") + path(p.map(at), "pp-a") + dot(cx, cy, 6, "pp-dark")
      + [20, 65, 110, 155].map((i) => { const [x, y] = p[i]!, r = Math.hypot(x, y), v = 1300 / r, a = Math.atan2(y, x), b = a + Math.atan2(2 * DYE.turn, -1), q = at([x, y]); return vector(q[0], q[1], v * Math.cos(b), -v * Math.sin(b), "pp-b") + dot(q[0], q[1], 4, "pp-a pp-full"); }).join("")
      + bar(40, 80 * k, "length of the loop", "pp-a") + bar(98, 66 / k, "average speed along it", "pp-b") + bar(156, 106, `their product, ${sym("Γ")}`, "pp-c");
  },
};
/** Widths of the eddies in px for gentle stirring and for stirring 16 times as strong. */
export const EDDIES = [{ eps: 1, w: [88, 44, 22, 11] }, { eps: 16, w: [88, 44, 22, 11, 5.5] }];
const cascade: Picture = {
  entries: ["kolmogorov-length"], title: "Big eddies feed smaller ones", w: 360, h: 236, still: 0,
  alt: "Two rows of curled arrows, each half as wide as the one before. The upper row ends after four at the size eta. The lower row, stirred 16 times as strongly, has one more, half as wide. Under each row an arrow shows energy handed down and turned into heat.",
  caption: "Big eddies break up into smaller ones and hand their energy down. At about the size η friction wipes them out, and the energy becomes heat. Stirring that feeds in 16 times as much energy per second only halves η. A more viscous fluid has larger smallest eddies. The turbulence is in balance, so energy is handed down as fast as it is lost. η is an estimate, and real eddies come in all sizes at once.",
  draw() {
    return EDDIES.map(({ eps, w }, i) => {
      const cy = 50 + i * 118, ys = cy + 58; let x = 10, s = "";
      w.forEach((d, j) => { const r = d / 2, c = x + r, k = Math.min(9, 2.5 + r * 0.25), e = j % 2 ? 1 : -1, cls = j === w.length - 1 ? "pp-b" : "pp-a"; if (r > 4) { const sp = range(0, 1, 80).map((q): Pt => { const a = e * (0.4 + q * 5.4 * (r > 15 ? 1.6 : 1)), R = (r - 1.2) * (r > 15 ? 0.3 + 0.7 * q : 1); return [c + R * Math.cos(a), cy - R * Math.sin(a)]; }), [p, q] = [sp[79]!, sp[80]!], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (e * 0.5 * k) / r; s += path(sp.filter(([u, v]) => Math.hypot(u - q[0], v - q[1]) > k * 0.8), cls) + arrow(q[0] - k * Math.cos(a), q[1] - k * Math.sin(a), q[0], q[1], cls, k); } else s += dot(c, cy, r - 1, cls); x += d + 14; });
      const last = x - 14 - w[w.length - 1]! / 2, h = w[w.length - 1]! / 2;
      s += line(last - h, cy + 10, last - h, cy + 20, "pp-line") + line(last + h, cy + 10, last + h, cy + 20, "pp-line") + text(last, cy + 36, i ? `½${sym("η")}` : sym("η"));
      return s + text(236, cy - 24, i ? "stirring 16 times" : "gentle stirring", "start") + (i ? text(236, cy - 7, "as strong", "start") : "") + arrow(14, ys, 226, ys, "pp-line") + text(100, ys - 6, "energy handed down", "middle", "pp-on") + text(234, ys + 5, "turned into heat", "start");
    }).join("");
  },
};
/** A water drop in a stream of air: density of the air, surface tension and diameter in SI units, and two speeds. */
export const DROP = { rho: 1.29, sigma: 0.0728, L: 0.002, U: [5, 30], r: 14 };
export const weber = (U: number): number => (DROP.rho * U * U * DROP.L) / DROP.sigma;
/** Half the thickness of the flattened drop, which keeps its volume when it is wide by 2h. */
export const flattened = (h: number): number => DROP.r ** 3 / (h * h);
const torn: Picture = {
  entries: ["weber-number"], title: "A drop in the wind", w: 360, h: 192, still: 0,
  alt: "Left: a round drop in a slow stream of air, with a short arrow. Right: a drop in a stream six times as fast. It is shown four times, first round, then flattened, then blown out like a bag, then torn into small droplets.",
  caption: `The wind pushes on the drop with about ρU² and tries to deform it. Surface tension holds it together with a pressure of about σ/L, where L is the width of the drop. The Weber number is the first divided by the second. At 5 m/s it is below 1 and the drop stays round. Six times the speed makes it 36 times as large, and the drop is torn apart. The shapes are a sketch of a 2 mm water drop, and ρ here is the density of the air.`,
  draw() {
    const y = 84, r = DROP.r, h = 23, w = flattened(h), bits: Pt[] = [[322, 52], [334, 66], [328, 82], [342, 90], [320, 100], [334, 112], [345, 72], [312, 70], [313, 116], [346, 108]], bag = (k: number): Pt[] => range(-1, 1, 30).map((q) => [252 + k * Math.sqrt(Math.max(0, 1 - q * q)), y + 25 * q]);
    return rect(6, 26, 108, 108, "pp-water") + rect(122, 26, 232, 108, "pp-water") + arrow(16, 44, 16 + 2 * DROP.U[0]!, 44, "pp-b", 7) + text(38, 49, sym("U"), "start") + arrow(132, 44, 132 + 2 * DROP.U[1]!, 44, "pp-b") + text(204, 49, `6${sym("U")}`, "start")
      + dot(60, y, r, "pp-dense") + span(60 - r, y + 24, 60 + r, y + 24, sym("L")) + dot(146, y, r, "pp-dense") + `<ellipse cx="200" cy="${y}" rx="${n(w)}" ry="${h}" class="pp-dense"/>` + area([...bag(32), ...bag(29).reverse()], "pp-dense") + dot(252, y - 25, 5, "pp-dense") + dot(252, y + 25, 5, "pp-dense") + bits.map(([a, b], i) => dot(a, b, [3.4, 2.4, 3, 2][i % 4]!, "pp-dense")).join("")
      + text(60, 18, "slow air") + text(238, 18, "fast air: one drop, step by step") + text(60, 154, `${sym("We")} = ${weber(DROP.U[0]!).toFixed(1)}`) + text(60, 174, "stays round") + text(238, 154, `${sym("We")} = ${weber(DROP.U[1]!).toFixed(0)}`) + text(238, 174, "torn apart");
  },
};
/** Two waves: the amplitude in px. The water of a crest (half a sine) lies on average π/8 of the amplitude from the calm level. */
export const SWELL = { lambda: 170, A: [17, 34] };
export const crestArea = (A: number): number => (A * SWELL.lambda) / Math.PI, crestCentre = (A: number): number => (Math.PI * A) / 8;
const heaped: Picture = {
  entries: ["water-wave-energy"], title: "Twice the water, lifted twice as far", w: 360, h: 226, still: 0,
  alt: "Two waves of the same length, the lower one twice as high. In each, the shaded water of a crest lies above the calm level, and an arrow leads to it from the empty hollow of the trough beside it. Beside them a short bar marked E and one four times as long marked 4E.",
  caption: "The water in a crest is missing from the trough beside it. In waves twice as high, twice as much water has been lifted twice as far, as the arrows show, so the energy it takes is four times as large. The motion of the water adds as much again, which makes ½ρgA² for each square metre of sea, averaged over a whole wave. This holds for low sine waves, drawn far too steep here, with surface tension left out.",
  draw() {
    const { lambda: l } = SWELL, x0 = 12, x1 = 294, mid = [54, 160], f = (x: number): number => Math.sin((2 * Math.PI * (x - x0 - 28)) / l), up = x0 + 28 + l * 1.25, down = up - l / 2;
    return SWELL.A.map((A, i) => {
      const m = mid[i]!, c = crestCentre(A), bed = m + 50, bar = 11 * (i ? 4 : 1), half = (a: number, s: number): Pt[] => range(a, a + l / 2, 30).map((x) => [x, m - s * A * Math.abs(f(x))]);
      return area([[x0, bed], ...range(x0, x1, 120).map((x): Pt => [x, m - A * f(x)]), [x1, bed]], "pp-water") + area(half(up - l / 4, 1), "pp-dense") + path(range(x0, x1, 120).map((x) => [x, m - A * f(x)]), "pp-a") + path(half(down - l / 4, -1), "pp-b pp-dash") + line(x0, m, x1, m, "pp-line pp-dots") + arrow(down, m + c, up - 4, m - c, "pp-b") + upright(x0 + 28 + l / 4, m, m - A, "") + text(x0 + 28 + l / 4, m - A - 7, i ? `2${sym("A")}` : sym("A"))
        + rect(316, bed - bar, 24, bar, "pp-area-b") + box(316, bed - bar, 24, bar, "pp-frame") + text(328, bed - bar - 8, i ? `4${sym("E")}` : sym("E"));
    }).join("") + text(82, 71, "calm level", "middle", "pp-small");
  },
};
export const TANK = { pt: 500, crit: 500 * (2 / (G + 1)) ** (G / (G - 1)), low: 60 }; // kPa
/** Mass flow through a nozzle that only narrows, as a share of the largest, when the pressure outside is p. */
export const chokedFlow = (p: number): number => { const f = (x: number): number => x ** (1 / G) * Math.sqrt(1 - x ** ((G - 1) / G)); return p <= TANK.crit ? 1 : f(p / TANK.pt) / f(TANK.crit / TANK.pt); };
export const exitMach = (p: number): number => Math.sqrt(((Math.max(p, TANK.crit) / TANK.pt) ** (-(G - 1) / G) - 1) * (2 / (G - 1)));
const choked: Picture = {
  entries: ["critical-pressure-ratio"], title: "Lower the pressure outside, until it no longer helps", w: 360, h: 240, still: 4.6, loop: 6,
  alt: "A tank blows air through a narrowing nozzle while the pressure outside falls. In the graph below the flow of gas grows at first. From the critical pressure of 264 kilopascals on it stays level, however low the pressure outside.",
  caption: "The point moves to the right as the pressure outside the tank falls. More and more air flows, until it leaves the nozzle at the speed of sound (Mach number M = 1). For air this happens at 0.528 of the tank pressure p_t. Lowering the pressure further lets no more through, because the news of it cannot travel upstream against air that moves as fast as sound. Air is taken as an ideal gas with constant specific heats, without friction, heat flow or shocks in the nozzle, which only narrows.",
  draw(t) {
    const p = TANK.pt + (TANK.low - TANK.pt) * Math.min(1, t / 5.4), q = chokedFlow(p), cy = 50, gx = 50, gy = 200, W = 280, H = 70, X = (v: number): number => gx + W * (1 - v / TANK.pt), Y = (v: number): number => gy - H * v, wall = (s: number): Pt[] => range(0, 1, 20).map((u) => [110 + 66 * u, cy + s * (34 - 20 * smooth(u))]);
    return area([[8, cy - 34], ...wall(-1), ...wall(1).reverse(), [8, cy + 34]], "pp-water") + path([...wall(-1).reverse(), [8, cy - 34], [8, cy + 34], ...wall(1)], "pp-ground") + text(62, cy + 5, `${sym("p", "t")} = 500 kPa`) + (q > 0.05 ? arrow(182, cy, 182 + 70 * q, cy, "pp-b pp-thick", Math.min(11, 60 * q)) : "") + text(182, cy - 21, `${sym("M")} = ${exitMach(p).toFixed(2)}`, "start") + text(182, cy + 28, "flow of gas", "start", "pp-small") + text(308, cy - 21, "outside") + text(308, cy + 5, `${Math.round(p)} kPa`)
      + arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, gy, gx, 108, "pp-thin", 7) + text(gx - 7, 118, "flow", "end") + path(range(0, 1, 100).map((u) => [X(TANK.pt * (1 - u * u)), Y(chokedFlow(TANK.pt * (1 - u * u)))]), "pp-a") + line(X(TANK.crit), gy, X(TANK.crit), Y(1), "pp-thin pp-dash") + dot(X(p), Y(q), 5.5, "pp-b pp-full") + text(X(120), Y(1) - 11, "choked") + text(X(TANK.crit) + 6, gy - 22, `${sym("p", "crit")} = 264 kPa`, "start")
      + [500, 250, 0].map((v) => line(X(v), gy, X(v), gy + 4, "pp-line") + text(X(v), gy + 17, String(v), "middle", "pp-small")).join("") + text(190, gy + 33, "pressure outside in kPa, falling to the right", "middle", "pp-small");
  },
};
/** Two flows: speed, size L and Coriolis parameter in SI units, and the length L in the drawing. */
export const TURNED = [{ U: 10, L: 1e6, px: 150 }, { U: 0.1, L: 1, px: 110 }], F_EARTH = 1e-4;
export const turnRadius = ({ U, L, px }: { U: number; L: number; px: number }): number => ((U / F_EARTH) * px) / L; // px
export const rossby = ({ U, L }: { U: number; L: number }): number => U / (F_EARTH * L);
const steered: Picture = {
  entries: ["rossby-number"], title: "Does the turning Earth matter?", w: 360, h: 236, still: 0,
  alt: "Seen from above. Left: a storm 1000 kilometres across with arrows going round it, and a circle of 100 kilometres radius that is much smaller than the storm. Right: a bath 1 metre long. The path of the water across it is part of a circle of 1 kilometre radius and looks straight.",
  caption: "Something that moves at the speed U over the turning Earth, with nothing else pushing it, is bent into a circle of radius U/f. The Rossby number is that radius divided by the size L of the flow. In the storm the circle has a radius of 100 km, much smaller than the flow, so the spin of the Earth steers the wind. The wind goes round the other way from the brown circle, because the low pressure in the middle of the storm pulls on the air as well. In the bath the circle has a radius of 1 km, a thousand times the length of the bath, so the path looks straight and the spin hardly matters. This is for the middle latitudes of the northern hemisphere, where f is about 0.0001 per second, and the sizes and speeds are examples.",
  draw() {
    const cy = 98, A = 90, B = 270, r = turnRadius(TURNED[0]!), ring = (R: number, k: number): string => range(0, k - 1, k - 1).map((i) => { const a = (i * 2 * Math.PI) / k + R, b = a + 30 / R; return arc(A, cy, R, a, b - 5 / R, "pp-a") + arrow(A + R * Math.cos(b - 7 / R), cy - R * Math.sin(b - 7 / R), A + R * Math.cos(b), cy - R * Math.sin(b), "pp-a", 8); }).join("");
    return text(A, 15, "a storm") + text(B, 15, "a bath") + dot(A, cy, 75, "pp-water") + ring(66, 8) + ring(44, 5) + dot(A, cy, r, "pp-b") + arrow(A + 3, cy - r, A + 6, cy - r + 0.6, "pp-b", 8) + arrow(A, cy, A, cy + r, "pp-line", 5) + text(A, cy + r + 17, `${sym("U")}/${sym("f")}`, "middle", "pp-on") + span(A - 75, 186, A + 75, 186, "") + text(A, 204, `${sym("L")} = 1000 km`)
      + ["pp-water", "pp-frame"].map((c) => `<rect x="${B - 55}" y="${cy - 28}" width="110" height="56" rx="20" class="${c}"/>`).join("") + line(B - 76, cy, B + 66, cy, "pp-b pp-dash") + arrow(B + 66, cy, B + 80, cy, "pp-b") + arrow(B - 20, cy, B + 10, cy, "pp-a") + text(B, cy - 9, sym("U")) + text(B, cy + 48, `${sym("U")}/${sym("f")} = 1 km`) + span(B - 55, 186, B + 55, 186, "") + text(B, 204, `${sym("L")} = 1 m`)
      + text(A, 228, `${sym("Ro")} = ${rossby(TURNED[0]!).toFixed(1)}`) + text(B, 228, `${sym("Ro")} = ${rossby(TURNED[1]!).toFixed(0)}`);
  },
};
/** Two layers that slide: the shear S in units of N. */
export const SHEARED = [{ S: 1 }, { S: Math.sqrt(10) }];
export const richardson = (S: number): number => 1 / (S * S);
/** The border between the layers after the time T, carried by a row of whirls (Stuart's cat's eyes) with one wave in 2π. */
export function curls(T: number, waves = 2, k = 160): Pt[] {
  const e = 0.5, v = (x: number, y: number): Pt => { const D = Math.cosh(y) - e * Math.cos(x); return [Math.sinh(y) / D, (-e * Math.sin(x)) / D]; }, m = Math.max(1, Math.ceil(T / 0.15)), d = T / m;
  return range(-Math.PI, Math.PI * (2 * waves - 1), k * waves).map((q) => { let x = q, y = 0; for (let i = 0; i < m; i++) { const [a, b] = v(x, y), [p, r] = v(x + (a * d) / 2, y + (b * d) / 2); x += p * d; y += r * d; } return [x, y]; });
}
const rolling: Picture = {
  entries: ["richardson-number"], title: "Layers that stay, and layers that mix", w: 360, h: 210, still: 3.4, loop: 5,
  alt: "Two tanks with a light layer on top of a dense one. On the left the arrows for the speed are short, and the border between the layers only ripples. On the right the arrows are three times as long, and the border rolls up into two curls.",
  caption: "Both tanks have the same two layers, the lighter water on top. The arrows show the speed at each height. N² says how firmly the layers resist mixing, and S², where S is the change of speed for each metre of height, how hard the sliding tries to roll them up. On the left the layers win and the border only ripples. On the right S is about three times as large, the Richardson number falls below about 0.25, and the border rolls up. The curls are a sketch.",
  draw(t) {
    return SHEARED.map(({ S }, i) => {
      const x = 60 + i * 180, w = 116, y = 100, h = 66, ax = x - 29, k = w / (4 * Math.PI), cx = x + w / 2, u = Math.min(1, t / 4.6);
      const edge: Pt[] = i ? curls(4.2 * smooth(u) + 0.02).map(([a, b]) => [cx + (a - Math.PI) * k, y - b * k * 1.5]) : range(0, w, 60).map((q) => [x + q, y - 3 * Math.cos((q * 4 * Math.PI) / w) * Math.cos((4 * Math.PI * t) / 5)]);
      return rect(x, y - h, w, 2 * h, "pp-water") + area([[x, y + h], ...edge.map(([a, b]): Pt => [Math.min(x + w, Math.max(x, a)), b]), [x + w, y + h]], "pp-dense pp-faint") + path(edge.map(([a, b]): Pt => [Math.min(x + w, Math.max(x, a)), b]), "pp-ring") + line(ax, y - 58, ax, y + 58, "pp-thin")
        + [-54, -36, -18, 18, 36, 54].map((d) => arrow(ax, y - d, ax + 8 * S * Math.tanh(d / 20), y - d, "pp-b", 7)).join("") + box(x, y - h, w, 2 * h, "pp-frame") + text(cx, y - 46, "light", "middle", "pp-small") + text(cx, y + 58, "dense", "middle", "pp-small")
        + text(cx, 22, i ? `same ${sym("N")}, large ${sym("S")}` : `${sym("N")}, small ${sym("S")}`) + text(cx, 186, `${sym("Ri")} = ${richardson(S).toFixed(1).replace("1.0", "1")}`) + text(cx, 204, i ? "roll up and mix" : "stay apart", "middle", "pp-small");
    }).join("");
  },
};
export const ALOFT = { p: 500, T: 250, ground: 288, pc: 1000, r: 26 }; // hPa and K
/** Temperature of the parcel after a squeeze to the pressure p. For air R/c_p is (γ − 1)/γ. */
export const squeezed = (p: number): number => ALOFT.T * (p / ALOFT.p) ** ((G - 1) / G);
/** Radius of a blob with the same mass of air as the one aloft: its volume goes as T/p. */
export const blob = (T: number, p: number): number => ALOFT.r * ((T / p) / (ALOFT.T / ALOFT.p)) ** (1 / 3);
const lowered: Picture = {
  entries: ["potential-temperature"], title: "Bring the cold air down, and it is the warmer one", w: 360, h: 240, still: 5, loop: 5,
  alt: "A parcel of air high up has 250 kelvin at 500 hectopascals. It is brought down to the ground, shrinks, and its thermometer rises to 305 kelvin. A parcel that was at the ground all the time has 288 kelvin.",
  caption: "The air high up is much colder, but it is also under only half the pressure. Brought down to the standard pressure p_c, it is squeezed and warms up to 305 K. That is its potential temperature θ, and it is higher than that of the air at the ground, 288 K. So at the same pressure it is the warmer and lighter of the two. This is for an ideal gas with a constant specific heat, with no heat going in or out and no water condensing. The temperatures are examples.",
  draw(t) {
    const g = 216, y0 = 58, y1 = g - 40, u = smooth(t / 4), p = ALOFT.p * (ALOFT.pc / ALOFT.p) ** u, T = squeezed(p), x = 256, y = y0 + (y1 - y0) * u, tube = (tx: number, ty: number, q: number): string => { const h = (q - 235) * 0.34; return box(tx - 4, ty - 17, 8, 30, "pp-nut") + rect(tx - 2, ty + 10 - h, 4, h + 3, "pp-b pp-full") + dot(tx, ty + 12, 5.5, "pp-b pp-full"); };
    const cell = (cx: number, cy: number, r: number, q: number): string => dot(cx, cy, r, "pp-water") + dot(cx, cy, r, "pp-ring") + tube(cx, cy, q), label = u > 0.97 ? sym("θ") : sym("T");
    return line(6, g, 354, g, "pp-ground") + arrow(20, g, 20, 14, "pp-line") + [[y0, `${sym("p")} = 500 hPa`], [y1, `${sym("p", "c")} = 1000 hPa`]].map(([yy, s]) => line(15, yy as number, 25, yy as number, "pp-line") + text(31, (yy as number) + 5, s as string, "start")).join("") + text(30, 20, "height", "start", "pp-small")
      + line(x, y0 + 28, x, y1 - 34, "pp-thin pp-dash") + dot(x, y0, ALOFT.r, "pp-dashed") + (u > 0.35 ? text(x + 33, y0 + 5, `${sym("T")} = 250 K`, "start") : "") + cell(158, y1, blob(ALOFT.ground, ALOFT.pc), ALOFT.ground) + text(158, g + 17, `${sym("θ")} = ${sym("T")} = 288 K`) + cell(x, y, blob(T, p), T) + text(x + 33, y + 5, `${label} = ${Math.round(T)} K`, "start");
  },
};

export const FLOW: Picture[] = [
  profiles, shaken, narrowing, paddles, roundLoop, tube, aroundPost, onPost, corner, sourceVortex, wing, wallLayer, orbits, shore, groups, rippleRace, nozzle, straightShock, slantedShock, fan,
  globe, hump, ekman, column, bobbing, inner, jump, gears, vessels, held, gate, bearing, brayton, fick,
  thinning, parcel, layer, dye, cascade, torn, heaped, choked, steered, rolling, lowered,
];
