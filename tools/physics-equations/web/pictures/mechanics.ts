// Mechanics: motion, forces, energy, rotation, solids, fluids and gravitation.
import { DEG, arc, area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, trolley, vector, type Picture } from "./draw.ts";

// ---------- range of a projectile ----------
export const REACH = 300; // v₀²/g in the drawing's own units: the range at 45°
const THROWS = [{ deg: 30, cls: "pp-b pp-dash" }, { deg: 45, cls: "pp-a" }, { deg: 60, cls: "pp-c pp-dots" }];
const FALL = 170; // drawing units of time for each second shown
/** Place of a projectile after s units of time, with v₀ = 1 and g = 1/REACH. It stays where it lands. */
export function thrown(deg: number, s: number): [number, number] {
  const a = deg * DEG, u = Math.min(s, 2 * Math.sin(a) * REACH);
  return [u * Math.cos(a), u * Math.sin(a) - (u * u) / (2 * REACH)];
}
const projectile: Picture = {
  entries: ["projectile-range"], title: "Three throws at the same speed", w: 360, h: 190, still: 1.3, loop: 4,
  alt: "Three curved paths from one launch point. The path at 45 degrees lands furthest away. The flatter one at 30 degrees and the steeper one at 60 degrees land at the same point, nearer.",
  caption: "45° goes furthest. 30° and 60° add up to 90°, so those two land at the same place, the steeper one later. There is no air in this drawing.",
  draw(t) {
    const x0 = 24, y0 = 152;
    let s = line(8, y0, 352, y0, "pp-ground");
    for (const { deg, cls } of THROWS) s += path(range(0, 2 * Math.sin(deg * DEG) * REACH, 60).map((u) => { const [x, y] = thrown(deg, u); return [x0 + x, y0 - y]; }), cls);
    for (const { deg, cls } of THROWS) { const [x, y] = thrown(deg, t * FALL); s += dot(x0 + x, y0 - y, 5.5, `${cls.split(" ")[0]} pp-full`); }
    s += text(x0 + 130, y0 - 16, "30°") + text(x0 + 262, y0 - 48, "45°") + text(x0 + 122, y0 - 120, "60°");
    const r = REACH * Math.sin(60 * DEG);
    return s + text(x0 + r - 4, y0 + 19, "30° and 60°", "middle", "pp-small") + text(x0 + REACH, y0 + 34, "45°", "middle", "pp-small") + line(x0 + REACH, y0 + 4, x0 + REACH, y0 + 21, "pp-thin");
  },
};

// ---------- torque ----------
const spanner: Picture = {
  entries: ["torque"], title: "A force on a spanner", w: 360, h: 238, still: 0,
  alt: "A spanner turns about a nut. An arrow r runs from the nut to the point where a force F acts at an angle theta. The distance from the nut to the line of the force is marked r sine theta.",
  caption: "What counts is how far the line of the force passes from the axis: r sin θ. The same force pulling straight along the spanner would pass through the axis and turn nothing.",
  draw() {
    const ox = 62, oy = 124, r = 200, th = 60 * DEG, px = ox + r, F = 84, fx = Math.cos(th), fy = -Math.sin(th);
    // foot of the perpendicular from the axis to the line of the force
    const u = -r * Math.cos(th), qx = px + fx * u, qy = oy + fy * u;
    let s = `<path d="M${ox} ${oy - 11}H${px + 14}a11 11 0 0 1 0 22H${ox}z" class="pp-block"/>` + dot(ox, oy, 25, "pp-block") + `<polygon points="${range(0, 5, 5).map((i) => `${n(ox + 13 * Math.cos(i * 60 * DEG))},${n(oy + 13 * Math.sin(i * 60 * DEG))}`).join(" ")}" class="pp-nut"/>`;
    s += line(px + fx * (F + 22), oy + fy * (F + 22), qx - fx * 14, qy - fy * 14, "pp-thin pp-dash");
    s += line(ox, oy, qx, qy, "pp-c") + path([[qx + fx * 9, qy + fy * 9], [qx + fx * 9 - (qx - ox) / 173 * 9, qy + fy * 9 - (qy - oy) / 173 * 9], [qx - (qx - ox) / 173 * 9, qy - (qy - oy) / 173 * 9]], "pp-thin");
    s += arrow(ox, oy, px, oy, "pp-a") + line(px, oy, px + 52, oy, "pp-thin pp-dash") + arrow(px, oy, px + fx * F, oy + fy * F, "pp-b") + dot(px, oy, 4, "pp-a pp-full") + arc(px, oy, 32, 0, th, "pp-line") + dot(ox, oy, 3, "pp-a pp-full");
    s += arc(ox, oy, 40, 40 * DEG, 150 * DEG, "pp-line") + arrow(ox - 40 * Math.cos(35 * DEG), oy - 40 * Math.sin(35 * DEG), ox - 40 * Math.cos(20 * DEG), oy - 40 * Math.sin(20 * DEG), "pp-line", 9);
    return s + text((ox + px) / 2 + 12, oy - 18, sym("r")) + text(px + fx * F + 13, oy + fy * F + 6, sym("F")) + text(px + 44 * Math.cos(th / 2) + 2, oy - 44 * Math.sin(th / 2) + 5, sym("θ")) + text((ox + qx) / 2 - 6, (oy + qy) / 2 + 30, `${sym("r")} sin ${sym("θ")}`) + text(ox - 4, oy - 52, sym("τ"));
  },
};

// ---------- motion along a line ----------
const speeding: Picture = {
  entries: ["velocity-constant-acceleration", "position-constant-acceleration", "average-velocity-constant-acceleration"], title: "Speeding up steadily", w: 360, h: 236, still: 3, loop: 4,
  alt: "A trolley moves along a road past marks that lie further and further apart. Below, its velocity against time is a straight line that starts at v nought, with the area under it shaded and a dashed level line at the average velocity.",
  caption: "The velocity grows by the same amount each second, so its line is straight. The marks show the place after each second, and the shaded area under the line is the distance covered so far. The dashed level line is the average velocity so far, v_avg: it lies halfway between the first velocity and the last.",
  draw(t) {
    const v0 = 22, a = 24, x = (u: number): number => 62 + v0 * u + (a * u * u) / 2, gx = 52, gy = 208, px = 64, py = 0.95;
    let s = line(8, 60, 352, 60, "pp-ground") + trolley(x(t) - 46, 60, 46);
    for (let i = 0; i <= t; i++) s += line(x(i), 62, x(i), 74, "pp-a") + text(x(i), 88, String(i), "middle", "pp-small");
    s += area([[gx, gy], [gx, gy - v0 * py], [gx + t * px, gy - (v0 + a * t) * py], [gx + t * px, gy]]) + axes(gx, gy, 292, 106, sym("t"), sym("v"));
    s += line(gx, gy - v0 * py, gx + 4.2 * px, gy - (v0 + a * 4.2) * py, "pp-a") + dot(gx + t * px, gy - (v0 + a * t) * py, 5.5, "pp-a pp-full");
    const ya = gy - (v0 + (a * t) / 2) * py; return s + line(gx, ya, gx + t * px, ya, "pp-thin pp-dash") + text(gx - 7, gy - v0 * py + 5, sym("v", "0"), "end") + (t > 1.6 ? text(gx - 7, ya + 5, sym("v", "avg"), "end") + text(gx + 60, gy - 10, "distance", "middle", "pp-small") : "");
  },
};
const CURVE = { x: (t: number): number => 112 * (3 * (t / 6) ** 2 - 2 * (t / 6) ** 3), v: (t: number): number => (112 * ((6 * t) / 36 - (6 * t * t) / 216)) };
const curve = (gx: number, gy: number, px: number): string => path(range(0, 6, 60).map((u) => [gx + u * px, gy - CURVE.x(u)]), "pp-a");
const tangent: Picture = {
  entries: ["velocity"], title: "Velocity as a slope", w: 360, h: 186, still: 1.3, loop: 6,
  alt: "A curve of position against time, flat at both ends and steep in the middle. A straight line touches it at one moving point, and its slope is the velocity there.",
  caption: "The slope of the tangent, the line that follows the curve at that point, is the velocity at that moment. It is steepest halfway, where the object is fastest, and level at the two ends, where it stands still.",
  draw(t) {
    const gx = 40, gy = 150, px = 50, x = gx + t * px, y = gy - CURVE.x(t), m = CURVE.v(t) / px, L = Math.min(84, 40 + 44 * Math.min(1, (6 - t) / 1.5)) / Math.hypot(1, m);
    return axes(gx, gy, 312, 136, sym("t"), sym("x")) + curve(gx, gy, px) + line(x - Math.min(L, x - 6), y + Math.min(L, x - 6) * m, x + Math.min(L, 354 - x), y - Math.min(L, 354 - x) * m, "pp-b") + dot(x, y, 5.5, "pp-b pp-full");
  },
};
const chord: Picture = {
  entries: ["average-velocity"], title: "Average velocity as a slope", w: 360, h: 190, still: 0,
  alt: "A curve of position against time with two points on it joined by a straight line. The step across is t2 minus t1, and the step up is x2 minus x1.",
  caption: "The average velocity between two moments is the slope of the straight line that joins them. What the object did in between does not matter.",
  draw() {
    const gx = 40, gy = 152, px = 50, at = (t: number): [number, number] => [gx + t * px, gy - 32 - 2.7 * t * t], [x1, y1] = at(1), [x2, y2] = at(5);
    return axes(gx, gy, 312, 138, sym("t"), sym("x")) + path(range(0, 6, 40).map(at), "pp-a") + line(x1, y1, x2, y1, "pp-thin pp-dash") + line(x2, y1, x2, y2, "pp-thin pp-dash") + line(x1, y1, x2, y2, "pp-b") + dot(x1, y1, 5, "pp-b pp-full") + dot(x2, y2, 5, "pp-b pp-full")
      + text((x1 + x2) / 2 + 14, y1 + 17, `${sym("t", "2")} − ${sym("t", "1")}`) + text(x2 + 7, (y1 + y2) / 2 + 6, `${sym("x", "2")} − ${sym("x", "1")}`, "start");
  },
};
const ferry: Picture = {
  entries: ["relative-velocity"], title: "A boat crossing a river", w: 360, h: 230, still: 1.9, loop: 3,
  alt: "A boat points straight across a river while the current carries it sideways, so its path over the ground is slanted. Three arrows show the two velocities and their sum.",
  caption: "P is the boat, T the water and E the ground. The boat heads straight across, and the water carries it along. Seen from the ground, its velocity is the two arrows added tip to tail.",
  draw(t) {
    const vx = 42, vy = 56, x0 = 40, y0 = 200, x = x0 + vx * t, y = y0 - vy * t, k = 1.35, ox = 236, oy = 168;
    let s = box(0, 24, 360, 182, "pp-water") + line(0, 24, 360, 24, "pp-line") + line(0, 206, 360, 206, "pp-line") + line(x0, y0, x0 + vx * 3, y0 - vy * 3, "pp-thin pp-dash");
    for (let i = 0; i < 4; i++) { const u = ((i * 100 + vx * t) % 400) - 30; s += path(range(0, 26, 12).map((q) => [u + q, [50, 97, 188, 51][i] + 2.5 * Math.sin(q / 4)]), "pp-thin"); }
    s += area([[x, y - 14], [x + 8, y - 3], [x + 8, y + 12], [x - 8, y + 12], [x - 8, y - 3]], "pp-block");
    s += arrow(ox, oy, ox, oy - vy * k, "pp-a") + arrow(ox, oy - vy * k, ox + vx * k, oy - vy * k, "pp-c") + arrow(ox, oy, ox + vx * k, oy - vy * k, "pp-b");
    return s + text(ox - 9, oy - 30, sym("v", "PT"), "end") + text(ox + 28, oy - vy * k - 9, sym("v", "TE")) + text(ox + 42, oy - 26, sym("v", "PE"), "start");
  },
};

// ---------- motion in a plane ----------
const flight: Picture = {
  entries: ["projectile-trajectory", "projectile-time-of-flight"], title: "The two parts of a throw", w: 360, h: 224, still: 0.7, loop: 2.88,
  alt: "A ball flies along a curved path. A sideways arrow on it always has the same length. An upright arrow shrinks on the way up, is nothing at the top, and grows downwards on the way down.",
  caption: "The sideways velocity never changes. The upright one shrinks, turns over and grows again as gravity pulls. Together they make the path a parabola. There is no air in this drawing.",
  draw(t) {
    const deg = 55, a = deg * DEG, end = 2 * Math.sin(a) * REACH, u = Math.min(t * FALL, end), [x, y] = thrown(deg, u), x0 = 28, y0 = 162, k = 58;
    return line(8, y0, 352, y0, "pp-ground") + path(range(0, end, 60).map((q) => { const [p, r] = thrown(deg, q); return [x0 + p, y0 - r]; }), "pp-thin pp-dash")
      + vector(x0 + x, y0 - y, Math.cos(a) * k, 0, "pp-c") + vector(x0 + x, y0 - y, 0, -(Math.sin(a) - u / REACH) * k, "pp-b") + dot(x0 + x, y0 - y, 6, "pp-a pp-full");
  },
};
const turning: Picture = {
  entries: ["centripetal-acceleration", "centripetal-acceleration-angular", "centripetal-force", "circular-motion-speed"], title: "Going round at a steady speed", w: 360, h: 236, still: 0.45, loop: 4,
  alt: "A ball goes round a circle. One arrow points along the circle, in the direction of motion. Another points from the ball to the centre.",
  caption: "The speed stays the same, but the direction of the velocity v keeps turning. That change is an acceleration, and it always points to the centre, as does the net force on the ball. One trip round the circle, a distance of 2πr where r is the dashed radius, takes one period T.",
  draw(t) {
    const cx = 180, cy = 118, R = 76, a = (2 * Math.PI * t) / 4, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
    return dot(cx, cy, R, "pp-line") + line(cx, cy, x, y, "pp-thin pp-dash") + dot(cx, cy, 3, "pp-line pp-full") + vector(x, y, -62 * Math.sin(a), -62 * Math.cos(a), "pp-a", sym("v")) + vector(x, y, -42 * Math.cos(a), 42 * Math.sin(a), "pp-b") + dot(x, y, 7, "pp-a pp-full")
      + text(cx + 24 * Math.cos(a) + 15 * Math.sin(a) + 4, cy - 24 * Math.sin(a) + 15 * Math.cos(a) + 5, sym("a", "c"), "middle", "pp-on");
  },
};
const bend: Picture = {
  entries: ["total-acceleration", "tangential-acceleration-from-speed"], title: "Speeding up round a bend", w: 360, h: 216, still: 0,
  alt: "A ball on part of a circle. One arrow points to the centre, one points along the path, and the diagonal of the rectangle they form is the total acceleration.",
  caption: "Turning needs an acceleration towards the centre. Gaining speed needs one along the path. The total is the two added as arrows at right angles.",
  draw() {
    const cx = 150, cy = 196, R = 150, a = 62 * DEG, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a), c: [number, number] = [-72 * Math.cos(a), 72 * Math.sin(a)], g: [number, number] = [-50 * Math.sin(a), -50 * Math.cos(a)];
    return arc(cx, cy, R, 15 * DEG, 165 * DEG, "pp-line") + dot(cx, cy, 3, "pp-line pp-full") + line(x + c[0], y + c[1], x + c[0] + g[0], y + c[1] + g[1], "pp-thin pp-dash") + line(x + g[0], y + g[1], x + c[0] + g[0], y + c[1] + g[1], "pp-thin pp-dash")
      + vector(x, y, ...c, "pp-b", sym("a", "c"), 13) + vector(x, y, ...g, "pp-c", sym("a", "T"), 15) + vector(x, y, c[0] + g[0], c[1] + g[1], "pp-a", sym("a")) + dot(x, y, 7, "pp-a pp-full");
  },
};
/** A block on a slope that rises to the right by th, with the frame of directions along and out of the slope. */
function slope(th: number, along: number): { s: string; x: number; y: number; u: [number, number]; out: [number, number] } {
  const x0 = 36, y0 = 200, L = 300, u: [number, number] = [Math.cos(th), -Math.sin(th)], out: [number, number] = [-Math.sin(th), -Math.cos(th)], h = L * Math.tan(th);
  const x = x0 + u[0] * along + out[0] * 15, y = y0 + u[1] * along + out[1] * 15, corner = (p: number, q: number): [number, number] => [x + u[0] * p + out[0] * q, y + u[1] * p + out[1] * q];
  return { s: area([[x0, y0], [x0 + L, y0], [x0 + L, y0 - h]], "pp-glass") + line(x0, y0, x0 + L, y0, "pp-line") + line(x0, y0, x0 + L, y0 - h, "pp-ground") + arc(x0, y0, 52, 0, th, "pp-line") + text(x0 + 66 * Math.cos(th / 2), y0 - 66 * Math.sin(th / 2) + 5, sym("θ")) + area([corner(-22, -15), corner(22, -15), corner(22, 15), corner(-22, 15)], "pp-block"), x, y, u, out };
}
const banked: Picture = {
  entries: ["banked-curve-angle"], title: "A car on a banked curve, seen from behind", w: 360, h: 232, still: 0,
  alt: "A block on a slope. The push N of the road is at right angles to the slope. Dashed lines split it into an upright part, equal to the weight, and a sideways part towards the centre of the curve.",
  caption: "Here the centre of the curve is to the left. The road pushes at right angles to its surface. The upright part of that push carries the weight mg, and the sideways part, which has to be m v²/r, turns the car. The two parts are in the ratio tan θ, so no friction is needed at the one speed where v²/(r g) = tan θ.",
  draw() {
    const th = 27 * DEG, { s, x, y, out } = slope(th, 200), w = 66, N = w / Math.cos(th);
    return s + line(x, y, x, y - w, "pp-c pp-dash") + line(x, y - w, x + out[0] * N, y - w, "pp-c pp-dash") + vector(x, y, 0, w, "pp-b", `${sym("m")}${sym("g")}`) + vector(x, y, out[0] * N, out[1] * N, "pp-a", sym("N")) + dot(x, y, 3.5, "pp-a pp-full");
  },
};

// ---------- forces and momentum ----------
const sameForce: Picture = {
  entries: ["newton-second-law-constant-mass", "newton-second-law"], title: "The same force on two masses", w: 360, h: 176, still: 2.1, loop: 3,
  alt: "Two trolleys start together and are pulled by equal forces. The one with half the mass gets twice as far.",
  caption: "Both trolleys start from rest and are pulled by the same force. There is no friction, so nothing else pushes along the track and that pull is the net force F_net. Half the mass gains speed twice as fast, so it gets twice as far in the same time. Their momentum grows at the same rate, because the force is the same: at every moment mass times velocity is equal for the two.",
  draw(t) {
    let s = line(16, 14, 16, 160, "pp-thin pp-dash");
    for (const [y, a, label] of [[72, 50, sym("m")], [150, 25, `2${sym("m")}`]] as const) { const x = 16 + (a * t * t) / 2; s += line(8, y, 352, y, "pp-ground") + trolley(x, y, 44, label) + arrow(x + 44, y - 21, x + 88, y - 21, "pp-b") + text(x + 70, y - 32, sym("F", "net"), "middle", "pp-on"); }
    return s;
  },
};
const apart: Picture = {
  entries: ["momentum-conservation"], title: "Two trolleys pushed apart", w: 360, h: 116, still: 1.7, loop: 3,
  alt: "Two trolleys with a spring between them move apart. The one with twice the mass goes at half the speed. Two arrows of equal length show their momenta, in opposite directions.",
  caption: "The trolleys are held until the spring is let go. Then the light spring pushes them with equal and opposite forces for the same time, without friction. The heavier one leaves at half the speed, so their momenta are equal and opposite. The total was zero before, and it still is.",
  draw(t) {
    const go = Math.max(0, t - 0.6), y = 96, l = 72 - 28 * go, r = 158 + 56 * go;
    const s = line(4, y, 356, y, "pp-ground") + trolley(l, y, 64, `2${sym("m")}`) + trolley(r, y, 44, sym("m"));
    return t < 0.6 ? s + coil(136, 158, y - 21, 4, 8) + arrow(136, y - 50, 96, y - 50, "pp-b") + arrow(158, y - 50, 198, y - 50, "pp-b") + text(116, y - 60, sym("F")) + text(180, y - 60, sym("F"))
      : s + arrow(l + 52, y - 50, l + 12, y - 50, "pp-a") + arrow(r + 2, y - 50, r + 42, y - 50, "pp-a") + text(l + 32, y - 60, sym("p", "1")) + text(r + 22, y - 60, sym("p", "2"));
  },
};
const incline: Picture = {
  entries: ["normal-force-incline"], title: "A block on a slope", w: 360, h: 236, still: 0,
  alt: "A block on a slope. Its weight points straight down. A dashed line shows the part of the weight that presses into the slope. The push N of the surface is equal to that part and points out of the slope.",
  caption: "The push N is at right angles to the surface. It balances the part of the weight that presses into the slope, mg cos θ. The steeper the slope, the smaller that part. Any friction acts along the slope and is not drawn.",
  draw() {
    const th = 30 * DEG, { s, x, y, out } = slope(th, 178), w = 74, N = w * Math.cos(th);
    return s + line(x, y, x - out[0] * N, y - out[1] * N, "pp-c pp-dash") + line(x - out[0] * N, y - out[1] * N, x, y + w, "pp-thin pp-dash") + vector(x, y, 0, w, "pp-b", `${sym("m")}${sym("g")}`) + vector(x, y, out[0] * N, out[1] * N, "pp-a", sym("N"))
      + text(x - out[0] * N + 10, y - out[1] * N - 2, `${sym("m")}${sym("g")} cos ${sym("θ")}`, "start", "pp-on") + dot(x, y, 3.5, "pp-a pp-full");
  },
};
const FRICTION = { s: 70, k: 50 };
const friction: Picture = {
  entries: ["static-friction-maximum", "kinetic-friction"], title: "Pulling harder until it slips", w: 360, h: 246, still: 2.2, loop: 4,
  alt: "A block is pulled harder and harder. The graph below shows friction rising with the pull up to a peak, then dropping to a lower, constant value once the block slides.",
  caption: "At first friction matches the pull and nothing moves. It can grow only up to its largest static value, f_s,max. Then the block slips, and friction drops to the smaller kinetic value, f_k.",
  draw(t) {
    const pull = 25 * t, f = pull <= FRICTION.s ? pull : FRICTION.k, slip = Math.max(0, t - FRICTION.s / 25), x = 120 + 24 * slip * slip, gx = 52, gy = 214, px = 2.75, py = 1.35;
    const s = line(8, 72, 352, 72, "pp-ground") + box(x, 38, 54, 33) + vector(x + 54, 50, pull * 0.85, 0, "pp-b", "pull", 20) + vector(x, 64, -f * 0.85, 0, "pp-c") + (f * 0.85 >= 3 ? text(x - f * 0.85 - 11, 59, sym("f"), "middle", "pp-on") : "");
    return s + axes(gx, gy, 296, 118, "pull", sym("f")) + line(gx, gy - FRICTION.s * py, gx + FRICTION.s * px, gy - FRICTION.s * py, "pp-thin pp-dash") + line(gx, gy - FRICTION.k * py, gx + FRICTION.s * px, gy - FRICTION.k * py, "pp-thin pp-dash")
      + path([[gx, gy], [gx + FRICTION.s * px, gy - FRICTION.s * py], [gx + FRICTION.s * px, gy - FRICTION.k * py], [gx + 102 * px, gy - FRICTION.k * py]], "pp-a") + dot(gx + pull * px, gy - f * py, 5.5, "pp-a pp-full") + text(gx - 5, gy - FRICTION.s * py + 4, sym("f", "s,max"), "end") + text(gx - 5, gy - FRICTION.k * py + 7, sym("f", "k"), "end");
  },
};
const hooke: Picture = {
  entries: ["hookes-law"], title: "A spring pulls back in proportion", w: 360, h: 206, still: 0,
  alt: "Three rows with the same spring fixed to a wall: not stretched, stretched by x, and stretched by 2x. The force of the spring on the block is nothing, F and 2F, towards the wall.",
  caption: "Twice the stretch gives twice the force, as long as the spring is not stretched too far. The force points back towards the wall, against the stretch. That is the meaning of the minus sign.",
  draw() {
    let s = line(20, 8, 20, 196, "pp-ground") + line(130, 14, 130, 192, "pp-thin pp-dash");
    [0, 1, 2].forEach((k) => { const y = 36 + k * 64, x = 130 + 55 * k; s += coil(20, x, y) + box(x, y - 15, 32, 30) + (k ? arrow(x + 16, y - 22, x + 16 - 34 * k, y - 22, "pp-b") + text(x + 26, y - 17, k > 1 ? `2${sym("F")}` : sym("F"), "start") + span(130, y + 25, x, y + 25, "") + text(x + 9, y + 31, k > 1 ? `2${sym("x")}` : sym("x"), "start") : ""); });
    return s;
  },
};
const falling: Picture = {
  entries: ["drag-force", "terminal-speed"], title: "Falling until drag balances the weight", w: 360, h: 210, still: 1.3, loop: 5,
  alt: "A falling ball with its weight pointing down and the drag pointing up. On the graph the speed grows, then levels off at the terminal speed, when the two arrows are equal.",
  caption: "For something like a ball falling through air, drag grows with the square of the speed. When it is as large as the weight, the forces balance and the speed stops growing. That is the terminal speed.",
  draw(t) {
    const v = Math.tanh(t / 1.3), gx = 150, gy = 176, px = 38, top = 122, y = 100;
    return vector(64, y, 0, 62, "pp-b", `${sym("m")}${sym("g")}`) + vector(64, y, 0, -62 * v * v, "pp-c", sym("F", "D")) + dot(64, y, 13, "pp-block") + axes(gx, gy, 200, 150, sym("t"), sym("v")) + line(gx, gy - top, gx + 192, gy - top, "pp-thin pp-dash")
      + path(range(0, 5, 50).map((u) => [gx + u * px, gy - top * Math.tanh(u / 1.3)]), "pp-a") + dot(gx + t * px, gy - top * v, 5.5, "pp-a pp-full") + text(gx - 6, gy - top + 5, sym("v", "T"), "end");
  },
};
const balance: Picture = {
  entries: ["center-of-mass"], title: "Where two masses balance", w: 360, h: 146, still: 0,
  alt: "A light rod with a large mass on the left and a small mass on the right balances on a point close to the large mass.",
  caption: "The centre of mass is nearer the heavier mass. Here one mass is three times the other, so it is three times as near. A light rod between them would balance at that point.",
  draw() {
    const y = 62, c = 112;
    return line(c - 60, y, c + 180, y, "pp-line") + dot(c - 60, y, 29, "pp-block") + dot(c + 180, y, 20, "pp-block") + text(c - 60, y + 5, `3${sym("m")}`) + text(c + 180, y + 5, sym("m")) + area([[c, y + 2], [c - 12, y + 24], [c + 12, y + 24]], "pp-nut") + dot(c, y, 4.5, "pp-b pp-full")
      + span(c - 60, y + 46, c, y + 46, sym("d")) + span(c, y + 46, c + 180, y + 46, `3${sym("d")}`);
  },
};

// ---------- work, energy and collisions ----------
const sledge: Picture = {
  entries: ["work-constant-force"], title: "Pulling at an angle", w: 360, h: 190, still: 0,
  alt: "A sledge is pulled over the ground by a slanted force F. Only its part along the ground, F cos theta, points in the direction of the displacement d.",
  caption: "Only the part of the force along the motion does work: F cos θ. The upright part does none, because the sledge does not move that way.",
  draw() {
    const x = 104, y = 98, F = 118, th = 35 * DEG, fx = F * Math.cos(th), fy = F * Math.sin(th);
    return line(8, 124, 352, 124, "pp-ground") + box(34, 80, 70, 34) + path([[26, 114], [32, 121], [112, 121], [120, 112]], "pp-line") + line(x + fx, y, x + fx, y - fy, "pp-thin pp-dash") + arrow(x, y, x + fx, y - fy, "pp-b") + arrow(x, y, x + fx, y, "pp-c") + arc(x, y, 36, 0, th, "pp-line")
      + text(x + 48, y - 9, sym("θ")) + text(x + fx + 11, y - fy, sym("F")) + text(x + fx + 9, y + 5, `${sym("F")} cos ${sym("θ")}`, "start") + arrow(34, 150, 300, 150, "pp-a") + text(167, 172, sym("d"));
  },
};
const swap: Picture = {
  entries: ["mechanical-energy-conservation", "potential-energy-near-earth"], title: "A ball thrown straight up", w: 360, h: 214, still: 0.55, loop: 3,
  alt: "A ball goes up and comes down. Beside it, a column of fixed height is split into kinetic energy K and potential energy U. U grows as the ball rises, and K grows as it falls.",
  caption: "As the ball rises, kinetic energy K turns into potential energy U, and back again on the way down. The whole column keeps its height, because K + U does not change without air.",
  draw(t) {
    const H = 150, f = 4 * (t / 3) * (1 - t / 3), g = 190, u = H * f, x = 210, w = 54;
    return line(8, g, 352, g, "pp-ground") + line(80, g - 8, 80, g - 8 - H, "pp-thin pp-dash") + dot(80, g - 8 - H * f, 8, "pp-a pp-full") + area([[x, g], [x + w, g], [x + w, g - u], [x, g - u]], "pp-area-b") + area([[x, g - u], [x + w, g - u], [x + w, g - H], [x, g - H]]) + line(x, g - u, x + w, g - u, "pp-line") + box(x, g - H, w, H, "pp-frame")
      + (f > 0.1 ? text(x + w + 10, g - u / 2 + 5, sym("U"), "start") : "") + (f < 0.9 ? text(x + w + 10, g - (H + u) / 2 + 5, sym("K"), "start") : "") + text(x + w / 2, g - H - 10, `${sym("K")} + ${sym("U")}`);
  },
};
const pushes: Picture = {
  entries: ["impulse", "impulse-momentum-theorem"], title: "A short hard push and a long soft one", w: 360, h: 190, still: 0,
  alt: "Force against time for two pushes. One is tall and narrow, the other low and wide. The areas under them are equal.",
  caption: "The shaded areas are equal, so both pushes change the momentum by the same amount. Spreading a stop over a longer time, as a crash mat does, makes the force smaller.",
  draw() {
    const gx = 34, gy = 154, hump = (x: number, w: number, F: number): [number, number][] => range(0, w, 40).map((u) => [x + u, gy - F * Math.sin((Math.PI * u) / w)]), a = hump(56, 56, 120), b = hump(150, 160, 42);
    return area(a) + area(b, "pp-area-b") + path(a, "pp-a") + path(b, "pp-b") + axes(gx, gy, 318, 142, sym("t"), sym("F")) + text(84, gy - 28, sym("J")) + text(230, gy - 13, sym("J"));
  },
};
/** Two trolleys, 2m and m, that meet after 1.5 s; the speeds before and after are in drawing units a second. */
export const HIT = { v: 46, together: (2 * 46) / 3, first: 46 / 3, second: (4 * 46) / 3 };
const hit = (first: number, second: number) => (t: number): string => {
  const y = 92, meet = 150, before = Math.min(t, 1.5) - 1.5, after = Math.max(0, t - 1.5), l = meet - 58 + HIT.v * before + first * after, r = meet + second * after, on = t < 1.5;
  return line(4, y, 356, y, "pp-ground") + trolley(l, y, 58, `2${sym("m")}`) + trolley(r, y, 42, sym("m")) + vector(l + 14, y - 46, (on ? HIT.v : first) * 0.85, 0, "pp-a") + (on ? text(r + 21, y - 42, "at rest", "middle", "pp-small") : vector(r + 4, y - 46, second * 0.85, 0, "pp-b") + arrow(l + 14, y - 62, l + 14 + HIT.v * 0.85, y - 62, "pp-thin pp-dash", 7) + text(l + 12, y - 70, "before", "start", "pp-small"));
};
const stick: Picture = {
  entries: ["perfectly-inelastic-collision"], title: "Two trolleys that stick together", w: 360, h: 112, still: 2.4, loop: 4,
  alt: "A trolley of mass 2m runs into one of mass m that is at rest. They go on together, more slowly than the first one came. A dashed arrow shows the first trolley's larger velocity before the collision.",
  caption: "The first trolley has twice the mass of the second, which is at rest. Once joined they have one and a half times the mass of the first, so they move on at two thirds of its speed. The total momentum is the same as before. The arrows show velocity, and the dashed one is the first trolley's velocity before they met.",
  draw: hit(HIT.together, HIT.together),
};
const bounce: Picture = {
  entries: ["elastic-collision-first-object", "elastic-collision-second-object"], title: "Two trolleys that bounce apart", w: 360, h: 112, still: 2.4, loop: 3.9,
  alt: "A trolley of mass 2m runs into one of mass m that is at rest. Afterwards the lighter one goes ahead faster than the first one came, and the heavier one follows slowly. A dashed arrow shows the first trolley's velocity before the collision.",
  caption: "The first trolley has twice the mass of the second, which is at rest. After an elastic collision it keeps a third of its speed, and the lighter one leaves at four thirds of that first speed. The total momentum and the total kinetic energy both stay the same. The arrows show velocity, and the dashed one is the first trolley's velocity before they met.",
  draw: hit(HIT.first, HIT.second),
};

// ---------- rotation ----------
const radian: Picture = {
  entries: ["angle-arc-length"], title: "An angle as a length along the circle", w: 360, h: 200, still: 0,
  alt: "Part of a circle with radius r. The arc s is as long as the radius, so the angle theta is one radian.",
  caption: "The angle in radians is the arc divided by the radius. Here the arc s is exactly as long as r, so θ is 1 radian, about 57°.",
  draw() {
    const cx = 110, cy = 172, r = 146;
    return arc(cx, cy, r, -6 * DEG, 100 * DEG, "pp-thin pp-dash") + line(cx, cy, cx + r, cy, "pp-line") + line(cx, cy, cx + r * Math.cos(1), cy - r * Math.sin(1), "pp-line") + arc(cx, cy, r, 0, 1, "pp-b pp-thick") + arc(cx, cy, 34, 0, 1, "pp-line") + text(cx + 48 * Math.cos(0.5), cy - 48 * Math.sin(0.5) + 5, sym("θ")) + text(cx + r / 2 + 10, cy + 19, sym("r")) + text(cx + (r + 15) * Math.cos(0.5), cy - (r + 15) * Math.sin(0.5) + 5, sym("s"));
  },
};
const rotor = (cx: number, cy: number, r: number, a: number): string => line(cx - r * Math.cos(a), cy + r * Math.sin(a), cx + r * Math.cos(a), cy - r * Math.sin(a), "pp-line") + dot(cx + r * Math.cos(a), cy - r * Math.sin(a), 10, "pp-block") + dot(cx - r * Math.cos(a), cy + r * Math.sin(a), 10, "pp-block") + dot(cx, cy, 4, "pp-a pp-full");
const spinning: Picture = {
  entries: ["moment-of-inertia", "newton-second-law-rotation", "moment-of-inertia-sum"], title: "The same masses, near the axis and far from it", w: 360, h: 206, still: 1.2, loop: 5,
  alt: "Two light rods, each with two equal masses, start to turn under the same torque. On the left the masses are close to the axis and it turns quickly. On the right they are twice as far out and it turns slowly.",
  caption: "Both rods carry the same two masses and feel the same torque. Each mass adds m r² to its rod's moment of inertia, where r is its distance from the axis, so twice as far out gives four times the total. The right rod therefore gains angular speed at a quarter of the rate. The rods have no mass here, and each mass counts as a point.",
  draw(t) {
    const y = 100, turn = (cx: number): string => arc(cx, y, 20, 200 * DEG, 325 * DEG, "pp-b") + arrow(cx + 20 * Math.cos(35 * DEG) - 3, y + 20 * Math.sin(35 * DEG) + 3, cx + 20 * Math.cos(15 * DEG), y + 20 * Math.sin(15 * DEG), "pp-b", 9);
    return dot(84, y, 38, "pp-thin pp-dash") + dot(256, y, 76, "pp-thin pp-dash") + turn(84) + turn(256) + rotor(84, y, 38, t * t) + rotor(256, y, 76, (t * t) / 4) + text(84, y + 100, sym("I"), "middle") + text(256, y + 100, `4${sym("I")}`, "middle");
  },
};
const PULL = { r: (t: number): number => 52 + 20 * Math.cos((2 * Math.PI * t) / 6), turned: (t: number): number => { const k = 240; let s = 0; for (let i = 0; i < k; i++) s += t / k / PULL.r(((i + 0.5) * t) / k) ** 2; return s; } };
const WHOLE = PULL.turned(6);
const pullIn: Picture = {
  entries: ["angular-momentum-conservation", "angular-momentum-rigid-body"], title: "Pulling the masses in", w: 360, h: 196, still: 1.7, loop: 6,
  alt: "Two masses circle an axis. As they are pulled inwards they turn faster, and as they are let out they turn more slowly. Two bars show the moment of inertia and the angular speed changing in opposite ways.",
  caption: "No torque acts from outside. When the masses are pulled in, the moment of inertia I drops and the angular speed ω rises, so that the angular momentum L = Iω stays the same. A spinning skater who pulls in their arms does this.",
  draw(t) {
    const r = PULL.r(t), a = (4 * Math.PI * PULL.turned(t)) / WHOLE, I = (r / 72) ** 2, w = (32 / r) ** 2, bar = (x: number, f: number, s: string, cls: string): string => area([[x, 160], [x + 34, 160], [x + 34, 160 - 130 * f], [x, 160 - 130 * f]], cls) + box(x, 160 - 130 * f, 34, 130 * f, "pp-frame") + text(x + 17, 181, s);
    return dot(110, 98, r, "pp-thin pp-dash") + rotor(110, 98, r, a) + line(236, 160, 346, 160, "pp-line") + bar(246, I, sym("I"), "pp-area") + bar(302, w, sym("ω"), "pp-area-b");
  },
};
const rolling: Picture = {
  entries: ["rolling-speed", "rolling-distance"], title: "A wheel that rolls without slipping", w: 360, h: 142, still: 1.5, loop: 4.7,
  alt: "A wheel rolls along the ground. A mark on its rim traces an arch for each turn. In one full turn the wheel moves on by the length of its rim.",
  caption: "The wheel lays its rim along the ground as it turns, so the centre moves on by R for each radian. The mark on the rim touches the ground once a turn, and is at rest for that instant.",
  draw(t) {
    const R = 36, g = 126, w = (2 * Math.PI) / 4, x0 = 44, at = (u: number): [number, number] => [x0 + R * (w * u - Math.sin(w * u)), g - R * (1 - Math.cos(w * u))], cx = x0 + R * w * t, [px, py] = at(t), lx = (px - cx) / 2 + 10 * Math.cos(w * t), ly = (py - (g - R)) / 2 + 10 * Math.sin(w * t) + 5;
    return line(4, g, 356, g, "pp-ground") + path(range(0, t, 80).map(at), "pp-b pp-dash") + dot(cx, g - R, R, "pp-line") + line(cx, g - R, px, py, "pp-line") + vector(cx, g - R, 30, 0, "pp-a") + text(cx + 12, g - 2 * R - 8, sym("v", "CM")) + (lx > -6 && lx < 36 && ly > -5 && ly < 17 ? "" : text(cx + lx, g - R + ly, sym("R"))) + dot(px, py, 5, "pp-b pp-full");
  },
};
/** How far each shape has rolled, as a share of the solid sphere's distance: a = g sin θ / (1 + c), with c = I/mr². */
export const RACE = [{ name: "solid sphere", c: 2 / 5 }, { name: "solid disc", c: 1 / 2 }, { name: "hoop", c: 1 }];
const race: Picture = {
  entries: ["rolling-down-incline", "inertia-disk", "inertia-solid-sphere"], title: "A race down a slope", w: 360, h: 218, still: 2.1, loop: 3,
  alt: "A solid sphere, a solid disc and a hoop roll down equal slopes from the same start. The sphere leads, the disc is just behind, and the hoop is last.",
  caption: "The three lanes slope down to the right. All three roll without slipping. The more of its mass a shape has near the axis, the smaller its moment of inertia for its mass and radius, and the sooner it gets down. Its mass and size make no difference.",
  draw(t) {
    const R = 17, k = (2 * 262 * 1.4) / 9;
    return RACE.map(({ name, c }, i) => {
      const d = (k * t * t) / 2 / (1 + c), y = 48 + i * 68, tilt = 0.035, x = 30 + d, gy = y + x * tilt, a = d / R;
      return line(6, y + 6 * tilt, 354, y + 354 * tilt, "pp-ground") + dot(x, gy - R - 1, R, c < 1 ? "pp-block" : "pp-ring pp-thick") + line(x - R * Math.cos(a), gy - R - 1 - R * Math.sin(a), x + R * Math.cos(a), gy - R - 1 + R * Math.sin(a), "pp-line") + text(8, y + 19, name, "start", "pp-small");
    }).join("");
  },
};
const parallel: Picture = {
  entries: ["parallel-axis-theorem"], title: "Two axes side by side", w: 360, h: 176, still: 0,
  alt: "A disc with one axis through its centre of mass and another, parallel to it, a distance d away.",
  caption: "The dots are two axes that come straight out of the page. Of all axes in this direction, the one through the centre of mass gives the smallest moment of inertia. About a parallel axis a distance d away, it is larger by md².",
  draw() { return dot(180, 84, 72, "pp-block") + dot(180, 84, 5, "pp-a pp-full") + dot(236, 84, 5, "pp-b pp-full") + span(180, 104, 236, 104, sym("d")) + text(174, 72, sym("I", "CM")) + text(238, 70, sym("I", "parallel"), "middle", "pp-on"); },
};

// ---------- solids and fluids ----------
const stretch: Picture = {
  entries: ["tensile-stress", "tensile-strain", "youngs-modulus"], title: "A rod being stretched", w: 360, h: 176, still: 0,
  alt: "A rod of length L nought and end area A. Below, the same rod pulled at both ends by a force F is longer by delta L.",
  caption: "Stress is the force at right angles to the end, shared over its area, F⊥/A. Strain is the extra length as a share of the first length, ΔL/L₀. The stretch is drawn far larger than in a real metal rod.",
  draw() {
    const rod = (x: number, y: number, w: number): string => `<path d="M${x} ${y - 15}H${x + w}V${y + 15}H${x}z" class="pp-block"/><ellipse cx="${x + w}" cy="${y}" rx="7" ry="15" class="pp-nut"/><ellipse cx="${x}" cy="${y}" rx="7" ry="15" class="pp-block"/>`;
    return rod(70, 34, 180) + text(262, 39, sym("A"), "start") + span(70, 60, 250, 60, sym("L", "0")) + rod(70, 122, 216) + arrow(286, 122, 336, 122, "pp-b") + arrow(62, 122, 20, 122, "pp-b") + text(318, 112, sym("F", "⊥")) + text(38, 112, sym("F", "⊥")) + line(250, 66, 250, 156, "pp-thin pp-dash") + span(250, 148, 286, 148, `Δ${sym("L")}`);
  },
};
const shear: Picture = {
  entries: ["shear-modulus"], title: "A block pushed sideways", w: 360, h: 190, still: 0,
  alt: "A block whose top is pushed to the right and whose base is held. It leans over by delta x at the top. Its height is L nought.",
  caption: "The force runs along the top face, and an equal one along the base points the other way. A in the formula is the area of that top face, not of the side seen here. The block leans by Δx over its height L_0. The lean is drawn far larger than in a real solid.",
  draw() {
    const x = 90, y = 150, w = 170, h = 100, d = 32;
    return box(x, y - h, w, h, "pp-dashed") + area([[x, y], [x + w, y], [x + w + d, y - h], [x + d, y - h]], "pp-block") + arrow(x + d + 40, y - h - 14, x + d + 130, y - h - 14, "pp-b") + arrow(x + 130, y + 14, x + 40, y + 14, "pp-b") + text(x + d + 146, y - h - 9, sym("F", "∥")) + text(x + 24, y + 20, sym("F", "∥")) + span(x, y - h - 12, x + d, y - h - 12, `Δ${sym("x")}`, -1) + span(x - 14, y, x - 14, y - h, sym("L", "0"), -1);
  },
};
const deep: Picture = {
  entries: ["pressure-at-depth"], title: "Pressure under water", w: 360, h: 226, still: 0,
  alt: "A tank of water with three points at growing depths. Four arrows press on each point from all sides. They are equal at one depth and longer the deeper the point is.",
  caption: "Deeper water carries the weight of all the water above it, and the air on top. At one depth the pressure is the same in every direction. It does not depend on the shape of the tank.",
  draw() {
    let s = box(50, 40, 260, 170, "pp-water") + path([[50, 18], [50, 210], [310, 210], [310, 18]], "pp-ground") + line(50, 40, 310, 40, "pp-line") + text(180, 30, sym("p", "0")) + span(76, 40, 76, 166, sym("h"));
    for (const [x, h] of [[136, 26], [196, 76], [262, 126]]) { const L = 11 + h * 0.19; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s += arrow(x + a * (L + 5), 40 + h + b * (L + 5), x + a * 5, 40 + h + b * 5, "pp-a", 7); s += dot(x, 40 + h, 3, "pp-b pp-full"); }
    return s;
  },
};
const press: Picture = {
  entries: ["hydraulic-press"], title: "A small push that lifts a large load", w: 360, h: 216, still: 0,
  alt: "Two upright cylinders joined at the bottom and filled with liquid. A small force on the narrow piston holds up a force four times as large on the piston with four times the area.",
  caption: "The pressure is the same under both pistons at the same height. The right one is twice as wide, so it has four times the area and pushes up with four times the force. In return, it moves only a quarter as far.",
  draw() {
    return `<path d="M50 106V196H250V106H190V160H80V106z" class="pp-water"/>` + path([[50, 70], [50, 196], [250, 196], [250, 70]], "pp-line") + path([[80, 70], [80, 160], [190, 160], [190, 70]], "pp-line") + box(51, 94, 28, 12) + box(191, 94, 58, 12)
      + arrow(65, 72, 65, 93, "pp-b", 8) + text(65, 62, sym("F", "1")) + arrow(220, 93, 220, 9, "pp-b") + text(232, 30, sym("F", "2"), "start") + text(65, 124, sym("A", "1"), "middle") + text(220, 124, sym("A", "2"), "middle");
  },
};
const floating: Picture = {
  entries: ["buoyant-force"], title: "A floating block", w: 360, h: 206, still: 0,
  alt: "A block floats half under water. The buoyant force up is as long as the weight down. Beside it, a dashed shape shows the water that the block has pushed aside; its weight is marked w fl.",
  caption: "The buoyant force F_B equals w_fl, the weight of the water that would fill the dashed space: the part of the block below the surface. This block floats at rest, so F_B is also as large as w, the block's own weight. It is half as dense as water, so it floats half under.",
  draw() {
    return box(20, 92, 320, 100, "pp-water") + path([[20, 50], [20, 192], [340, 192], [340, 50]], "pp-ground") + line(20, 92, 340, 92, "pp-line") + box(70, 62, 90, 60) + box(226, 92, 90, 30, "pp-dashed") + text(271, 112, "water", "middle", "pp-small") + text(271, 140, sym("w", "fl"), "middle") + arrow(115, 92, 115, 36, "pp-a") + text(128, 44, sym("F", "B"), "start") + arrow(115, 92, 115, 148, "pp-b") + text(128, 152, sym("w"), "start") + dot(115, 92, 3.5, "pp-a pp-full");
  },
};
const PIPE = { wide: 46, thin: 26, r: (x: number): number => { const u = Math.min(1, Math.max(0, (x - 130) / 80)); return PIPE.wide - (PIPE.wide - PIPE.thin) * u * u * (3 - 2 * u); } };
const FILLED = range(0, 360, 360).map(((sum) => (x: number) => (sum += PIPE.r(x) ** 2 / PIPE.wide ** 2))(0)); // volume up to x
const STEP = 30;
const narrowing: Picture = {
  entries: ["continuity-equation", "bernoulli-equation", "volume-flow-rate"], title: "Water in a pipe that narrows", w: 360, h: 190, still: 0, loop: 1,
  alt: "Specks move with the water from a wide pipe into a narrow one. In the narrow part they are further apart and move faster. Water stands high in an open upright tube on the wide part and lower in one on the narrow part.",
  caption: "The same volume must pass every point each second, so the water is faster where the pipe is narrow. This round pipe narrows to about a third of its area, so the water goes about three times as fast. The water stands lower in the open tube over the narrow part, because in a level pipe with little friction the pressure is lower where the water is faster, as Bernoulli's equation says.",
  draw(t) {
    const y = 112, wall = (k: number): [number, number][] => range(0, 360, 90).map((x) => [x, y + k * PIPE.r(x)]), total = FILLED[360];
    const tube = (x: number, level: number, label: string): string => box(x, level, 12, y - PIPE.r(x) - level + 2, "pp-water") + line(x, y - PIPE.r(x), x, 8, "pp-line") + line(x + 12, y - PIPE.r(x), x + 12, 8, "pp-line") + line(x, level, x + 12, level, "pp-line") + text(x + 18, level + 16, label, "start");
    let s = area([...wall(-1), ...wall(1).reverse()], "pp-water") + path(wall(-1), "pp-line") + path(wall(1), "pp-line");
    for (const [j, k] of [-0.75, -0.4, 0, 0.4, 0.75].entries()) for (let v = ((t + (j * 0.4)) % 1) * STEP; v < total; v += STEP) { const x = FILLED.findIndex((f) => f >= v); s += dot(x, y + k * PIPE.r(x), 2.4, "pp-a pp-full"); }
    const k = PIPE.wide ** 2 / PIPE.thin ** 2;
    return s + arrow(40, y + 9, 40 + 24, y + 9, "pp-b") + arrow(250, y + 5, 250 + 24 * k, y + 5, "pp-b") + text(30, y + 14, sym("v", "1"), "middle", "pp-on") + text(238, y + 10, sym("v", "2"), "middle", "pp-on") + text(60, 180, `${sym("A", "1")}, wide`) + text(290, 164, `${sym("A", "2")}, narrow`) + tube(92, 18, `${sym("p", "1")}, higher`) + tube(262, 62, `${sym("p", "2")}, lower`);
  },
};
const layers: Picture = {
  entries: ["poiseuille-law", "flow-resistance"], title: "Slow at the wall, fast in the middle", w: 360, h: 156, still: 1.8, loop: 3,
  alt: "Liquid flows through a pipe. A line of dye that starts straight across the pipe bends into a parabola, because the liquid moves fastest in the middle and not at all at the wall.",
  caption: "A line of dye across the pipe bends as it goes. Liquid at the wall stays still, and the middle moves fastest. In smooth (laminar) flow, for the same liquid, pipe length and pressures, twice the radius carries sixteen times the flow.",
  draw(t) {
    const y = 74, R = 52, x = (k: number): number => 60 + 88 * t * (1 - k * k);
    return box(0, y - R, 360, 2 * R, "pp-water") + line(0, y - R, 360, y - R, "pp-ground") + line(0, y + R, 360, y + R, "pp-ground") + line(60, y - R, 60, y + R, "pp-thin pp-dash") + [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((k) => vector(60, y + k * R, x(k) - 60, 0, "pp-c")).join("") + path(range(-1, 1, 40).map((k) => [x(k), y + k * R]), "pp-a pp-thick") + span(28, y, 28, y - R, sym("r"), 1);
  },
};

// ---------- gravitation ----------
const attract: Picture = {
  entries: ["gravitation"], title: "Twice as far, a quarter of the force", w: 360, h: 204, still: 0,
  alt: "Two masses pull on each other with equal and opposite forces. Below, the same masses are twice as far apart, and the arrows are a quarter as long.",
  caption: "Each mass pulls the other equally hard, however different they are. Twice the distance leaves a quarter of the force.",
  draw() {
    const row = (y: number, r: number, F: number): string => dot(50, y, 22, "pp-block") + dot(50 + r, y, 13, "pp-block") + arrow(50, y, 50 + F, y, "pp-b") + arrow(50 + r, y, 50 + r - F, y, "pp-b") + text(50, y - 29, sym("m", "1")) + text(50 + r, y - 21, sym("m", "2")) + span(50, y + 34, 50 + r, y + 34, r > 200 ? `2${sym("r")}` : sym("r"));
    return row(42, 135, 60) + row(140, 270, 15);
  },
};
export const KEPLER = { a: 124, e: 0.6 };
/** Place on the ellipse, from its centre, after a share f of the period, by solving M = E − e sin E. */
export function planet(f: number): [number, number] {
  const M = 2 * Math.PI * f;
  let E = M;
  for (let i = 0; i < 30; i++) E -= (E - KEPLER.e * Math.sin(E) - M) / (1 - KEPLER.e * Math.cos(E));
  return [KEPLER.a * Math.cos(E), KEPLER.a * Math.sqrt(1 - KEPLER.e ** 2) * Math.sin(E)];
}
const orbit: Picture = {
  entries: ["energy-conservation-gravity"], title: "Fast when near, slow when far", w: 360, h: 236, still: 1, loop: 8,
  alt: "A planet moves round an ellipse with a star at one focus. It is fastest when nearest the star. Two shaded slices, one near and wide, one far and long, have equal areas.",
  caption: "The star is at one focus of the ellipse, not at its centre. The planet gains speed as it falls inwards and loses it on the way out. It takes the same time to cross each shaded slice, and the two have equal areas.",
  draw(t) {
    const cx = 172, cy = 118, sx = cx + KEPLER.a * KEPLER.e, at = (f: number): [number, number] => { const [x, y] = planet(f); return [cx + x, cy - y]; }, slice = (f: number): [number, number][] => [[sx, cy], ...range(f - 0.05, f + 0.05, 24).map(at)], [x, y] = at(t / 8), [x2, y2] = at(t / 8 + 0.002);
    return area(slice(0)) + area(slice(0.5), "pp-area-b") + path(range(0, 1, 120).map(at), "pp-line") + dot(sx, cy, 9, "pp-b pp-full") + line(sx, cy, x, y, "pp-thin pp-dash") + vector(x, y, (x2 - x) * 18, (y2 - y) * 18, "pp-c") + dot(x, y, 6.5, "pp-a pp-full");
  },
};
export const ORBITS = { near: 48, far: 48 * 3 ** (2 / 3) }; // Kepler's third law: three times the period
const twoOrbits: Picture = {
  entries: ["orbital-speed", "orbital-period", "keplers-third-law"], title: "Two circular orbits", w: 360, h: 232, still: 0.7, loop: 6,
  alt: "Two satellites circle the same planet. The inner one is faster and goes round three times while the outer one goes round once.",
  caption: "The outer orbit is about 2.1 times as wide. That satellite is slower and has further to go, so one turn takes three times as long. The satellites' own masses make no difference.",
  draw(t) {
    const cx = 180, cy = 116, one = (r: number, T: number, cls: string): string => { const a = (2 * Math.PI * t) / T + 0.6, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), v = 330 / Math.sqrt(r); return dot(cx, cy, r, "pp-thin") + vector(x, y, -v * Math.sin(a), -v * Math.cos(a), cls) + dot(x, y, 6, `${cls} pp-full`); };
    return dot(cx, cy, 17, "pp-block") + one(ORBITS.near, 2, "pp-b") + one(ORBITS.far, 6, "pp-a");
  },
};

// Added 26 December 2026.
export const BUMP = { v: (t: number): number => 4 * t - (t * t) / 2, a: (t: number): number => 4 - t, from: 1, to: 3 };
const velocitySlope: Picture = {
  entries: ["acceleration", "average-acceleration"], title: "Acceleration as a slope", w: 360, h: 222, still: 6, loop: 8,
  alt: "A curve of velocity against time that rises to a top and falls again. A short line touches it at a moving point and shows the slope there. Two fixed points on the way up are joined by a straight line.",
  caption: "This is a graph of velocity, for motion along a straight line. The slope of the short line that touches the curve is the acceleration a at that moment: zero at the top, where the object is fastest, and negative where the curve falls. The slope of the dashed line between two moments is the average acceleration, a_avg, whatever happened in between.",
  draw(t) {
    const gx = 48, gy = 184, px = 35, py = 14, at = (u: number): [number, number] => [gx + u * px, gy - BUMP.v(u) * py], [x1, y1] = at(BUMP.from), [x2, y2] = at(BUMP.to), [x, y] = at(t), a = BUMP.a(t), m = (a * py) / px, L = 38 / Math.hypot(1, m);
    return axes(gx, gy, 304, 158, sym("t"), sym("v")) + path(range(0, 8, 60).map(at), "pp-a") + line(x1, y1, x2, y1, "pp-thin") + line(x2, y1, x2, y2, "pp-thin") + line(x1, y1, x2, y2, "pp-c pp-dash") + dot(x1, y1, 4.5, "pp-c pp-full") + dot(x2, y2, 4.5, "pp-c pp-full")
      + text((x1 + x2) / 2 + 8, y1 + 18, `${sym("t", "f")} − ${sym("t", "0")}`) + text(x2 + 7, (y1 + y2) / 2 + 8, `${sym("v", "f")} − ${sym("v", "0")}`, "start") + text(x1 + 3, y2 + 2, `slope ${sym("a", "avg")}`, "middle", "pp-on")
      + line(x - L, y + L * m, x + L, y - L * m, "pp-b pp-thick") + dot(x, y, 5.5, "pp-b pp-full") + text(350, 24, `slope ${sym("a")}: ${Math.abs(a) < 0.2 ? "zero" : a > 0 ? "positive" : "negative"}`, "end");
  },
};
export const HOOK = [{ deg: 30, sign: "+", says: "adds work" }, { deg: 90, sign: "0", says: "no work" }, { deg: 150, sign: "−", says: "takes work away" }];
const smallSteps: Picture = {
  entries: ["work"], title: "Work, one small step at a time", w: 360, h: 244, still: 0,
  alt: "A curved path from A to B turns from right to upwards to left, while the same force F points to the right everywhere. At three places a small step is marked: the force helps, does nothing, and works against the motion.",
  caption: "Cut the path from A to B of a point-like object into very small steps dr. For each step, only the part of the force F along the step counts, F cos θ, times the length of the step. It adds work where it points along the motion, adds none at right angles to it, and takes work away where it points backwards. The total work is the sum over all the steps.",
  draw() {
    const cx = 72, cy = 128, R = 92, F = 78, at = (a: number): [number, number] => [cx + R * Math.sin(a), cy + R * Math.cos(a)];
    let s = path(range(0, Math.PI, 60).map(at), "pp-line") + dot(...at(0), 4, "pp-line pp-full") + dot(...at(Math.PI), 4, "pp-line pp-full") + text(cx - 14, cy + R + 5, "A") + text(cx - 14, cy - R + 5, "B");
    for (const { deg, sign, says } of HOOK) {
      const a = deg * DEG, [x, y] = at(a), ux = Math.cos(a), uy = -Math.sin(a), p = F * Math.cos(a), k = deg === 30 ? 50 : 31;
      s += line(x - ux * 15, y - uy * 15, x + ux * 15, y + uy * 15, "pp-a pp-thick") + (deg === 90 ? "" : line(x + F, y, x + ux * p, y + uy * p, "pp-thin pp-dash")) + arrow(x, y, x + F, y, "pp-b") + (deg === 90 ? "" : arrow(x, y, x + ux * p, y + uy * p, "pp-c")) + arc(x, y, deg === 30 ? 36 : 19, 0, a, "pp-line")
        + text(x + k * Math.cos(a / 2), y - k * Math.sin(a / 2) + 5, sym("θ")) + text(x + F + 10, y + 5, sym("F")) + text(x + F + 26, y + 5, sign) + text(x + F + 36, y + 5, says, "start", "pp-small");
    }
    const [x1, y1] = at(HOOK[0].deg * DEG), dr = `d${sym("r")}`;
    return s + text(x1 + 2, y1 + 26, dr) + text(cx + R - 9, cy + 5, dr, "end") + text(x1 - 20, cy - (y1 - cy) + 14, dr) + text(x1 + 66, y1 - 36, `${sym("F")} cos ${sym("θ")}`, "start");
  },
};
export const PUSHED = { m: 2, F: 4, x: (t: number): number => t * t, v: (t: number): number => 2 * t, end: 2 };
const fourTimes: Picture = {
  entries: ["work-energy-theorem"], title: "Four times the distance, twice the speed", w: 360, h: 206, still: 3.4, loop: 3.4,
  alt: "A trolley is pushed along a level track from A to B. A bar below it grows in step with the distance: 4 joules after 1 metre, 16 joules after 4 metres. The speed at those two places is 2 and 4 metres a second.",
  caption: "A steady net force F of 4 N pushes a 2 kg trolley, treated as a point, from rest at A to B, with no friction. The work done so far, force times distance, is all in the kinetic energy K, so the bar grows in step with the distance. After four times the distance the trolley has four times the energy but only twice the speed v, because K goes with the square of v.",
  draw(t) {
    const u = Math.min(t, PUSHED.end), x0 = 62, px = 64, d = PUSHED.x(u), x = x0 + d * px, v = PUSHED.v(u), y = 86, K = PUSHED.F * d;
    let s = line(4, y, 356, y, "pp-ground") + trolley(x - 44, y, 44) + arrow(x - 22, y - 21, x + 18, y - 21, "pp-b") + text(x + 27, y - 16, sym("F")) + vector(x - 22, y - 48, v * 11, 0, "pp-c", sym("v"));
    s += area([[x0, 122], [x0 + K * px / 4, 122], [x0 + K * px / 4, 144], [x0, 144]]) + box(x0, 122, K * px / 4, 22, "pp-frame") + text(x0 - 10, 139, sym("K"), "end") + text(x0 - 10, 187, "speed", "end", "pp-small");
    for (const [q, a, b, c] of [[0, "A", "0", "0"], [1, "1 m", "4 J", "2 m/s"], [4, "B, 4 m", "16 J", "4 m/s"]] as const) s += line(x0 + q * px, y, x0 + q * px, y + 9, "pp-line") + line(x0 + q * px, 112, x0 + q * px, 150, "pp-thin pp-dash") + text(x0 + q * px, y + 23, a) + text(x0 + q * px, 165, b) + text(x0 + q * px, 187, c);
    return s;
  },
};
export const DEPTH = { U: (r: number): number => -1 / r, E: (r: number): number => -1 / (2 * r) }; // r in R_E, energies in G M_E m/R_E
const energyWell: Picture = {
  entries: ["gravitational-potential-energy"], title: "How deep an orbit lies", w: 360, h: 240, still: 0,
  alt: "Energy against distance from the centre of the Earth. The curve of potential energy U starts deep at the surface and rises towards zero. At two orbits an upright bar K reaches halfway from the curve to the zero line, to a point E.",
  caption: "U is counted from zero very far away, so it is negative everywhere; that zero is a choice, and only differences matter. The curve starts at the surface, because the formula does not hold inside the Earth. For a satellite much lighter than the Earth on a circular orbit, with only the Earth's gravity, the kinetic energy K is half the depth of U, so the total energy E is halfway up to zero and still negative: the satellite is bound. The wider orbit has more energy in all, though the satellite there is slower.",
  draw() {
    const x0 = 18, y0 = 34, px = 66, py = 176, at = (f: (r: number) => number, a: number, b: number): [number, number][] => range(a, b, 80).map((r) => [x0 + r * px, y0 - f(r) * py]);
    let s = box(x0, y0, px, py + 6, "pp-glass") + line(x0 + px, y0, x0 + px, y0 + py + 6, "pp-line") + text(x0 + px / 2, y0 + 96, "Earth") + arrow(x0, y0 + py + 6, x0, 8, "pp-thin", 7) + text(x0 + 8, 18, "energy", "start", "pp-small") + arrow(x0, y0, 354, y0, "pp-thin", 7) + text(350, y0 - 10, `${sym("U")} = 0, very far away`, "end");
    s += path(at(DEPTH.E, 1, 5), "pp-thin pp-dash") + path(at(DEPTH.U, 1, 5), "pp-a") + text(x0 + px, y0 + py + 23, sym("R", "E")) + text(140, y0 + 128, sym("U"));
    for (const r of [2, 4]) { const x = x0 + r * px, u = y0 - DEPTH.U(r) * py, e = y0 - DEPTH.E(r) * py; s += line(x, u, x, y0 + py + 6, "pp-thin pp-dots") + line(x, u, x, e, "pp-c pp-thick") + dot(x, u, 4.5, "pp-a pp-full") + dot(x, e, 4.5, "pp-b pp-full") + (r > 2 ? text(x - 8, (u + e) / 2 + 7, sym("K"), "end") : text(x + 9, (u + e) / 2 + 6, sym("K"), "start")) + text(x - 9, e - 3, sym("E"), "end", "pp-on") + text(x, y0 + py + 23, `${r}${sym("R", "E")}`); }
    return s + text(340, y0 + py + 23, sym("r"));
  },
};
/** The walk: 1 m to 6 m and back to 4 m at 1 m/s. */
export const WALK = { from: 1, turn: 6, to: 4, time: 7, x: (t: number): number => (t < 5 ? 1 + t : 11 - Math.min(t, 7)), path: (t: number): number => Math.min(t, 7) };
const walker: Picture = {
  entries: ["displacement", "average-speed"], title: "A walk out and part of the way back", w: 360, h: 206, still: 8, loop: 8,
  alt: "A walker goes along a line from 1 metre to 6 metres and back to 4 metres. The path walked is 7 metres long. The arrow from the start to the end is only 3 metres long.",
  caption: "The walker goes 5 m out and 2 m back along a straight line, in 7 s. The distance, x_Total, is the whole path, 7 m, and can only grow. The displacement Δx is only the arrow from start to end, +3 m, with a sign for its direction; both places are measured from the same zero. So the average speed is 7 m ÷ 7 s = 1 m/s, but the average velocity is 3 m ÷ 7 s, about 0.43 m/s.",
  draw(t) {
    const px = 42, x0 = 32, X = (m: number): number => x0 + m * px, w = WALK.x(t), x = X(w), k = t < 7 ? 6 * Math.sin(2 * Math.PI * t) : 4, D = w - WALK.from;
    let s = dot(x, 14, 5.5, "pp-line") + line(x, 20, x, 38, "pp-line") + line(x, 38, x - k, 53, "pp-line") + line(x, 38, x + k, 53, "pp-line") + line(x - 6, 27, x + 6, 27, "pp-line");
    s += line(X(1), 62, X(Math.min(6, 1 + t)), 62, "pp-a pp-thick") + (t > 5 ? line(X(6), 62, X(6), 72, "pp-a") + arrow(X(6), 72, x, 72, "pp-a", Math.min(9, X(6) - x)) : "") + line(X(0) - 8, 88, X(7) + 14, 88, "pp-line");
    for (let i = 0; i < 8; i++) s += line(X(i), 84, X(i), 92, "pp-line") + text(X(i), 107, i === 7 ? "7 m" : String(i));
    s += text(X(1), 126, sym("x", "0")) + text(X(4), 126, sym("x", "f")) + line(X(1), 132, X(1), 154, "pp-thin pp-dash") + (D * px > 3 ? arrow(X(1), 143, x, 143, "pp-b pp-thick", Math.min(10, D * px * 0.6)) : "") + (D > 0.6 ? text((X(1) + x) / 2, 163, `Δ${sym("x")}`) : "");
    return s + text(10, 192, `distance ${WALK.path(t).toFixed(1)} m`, "start") + text(350, 192, `displacement ${D > 0 ? "+" : ""}${D.toFixed(1)} m`, "end");
  },
};
export const TRAIN = { TE: 20, PT: 5, PE: 25 };
const passenger: Picture = {
  entries: ["relative-position"], title: "One passenger, two starting points", w: 360, h: 226, still: 0,
  alt: "A passenger stands in a railway carriage near its rear end. One arrow runs from a post on the platform to the rear of the carriage, a second from there to the passenger. A third arrow below runs from the post to the passenger and is as long as both together.",
  caption: "P is the passenger, T the train, measured from its rear end, and E the ground, measured from the post on the platform. At one and the same moment, the passenger is 5 m along the train but 25 m from the post. The two upper arrows, placed tip to tail, reach exactly as far as the lower one. In two or three dimensions the arrows add in the same way.",
  draw() {
    const px = 8, E = 34, T = E + TRAIN.TE * px, P = T + TRAIN.PT * px, g = 122;
    let s = line(4, g, 356, g, "pp-ground") + area([[4, g - 26], [170, g - 26], [170, g], [4, g]], "pp-block") + box(T, 24, 156, 84, "pp-nut") + box(T + 62, 40, 32, 28, "pp-glass") + box(T + 110, 40, 32, 28, "pp-glass") + dot(T + 24, g - 9, 8, "pp-wheel") + dot(T + 132, g - 9, 8, "pp-wheel");
    s += line(E, 50, E, g - 26, "pp-b pp-thick") + text(E, 42, "E") + text(T, 17, "T") + dot(P, 55, 6, "pp-line") + line(P, 61, P, 86, "pp-line") + line(P - 7, 70, P + 7, 70, "pp-line") + line(P, 86, P - 6, 107, "pp-line") + line(P, 86, P + 6, 107, "pp-line") + text(P, 42, "P");
    for (const x of [E, T, P]) s += line(x, g + 3, x, 210, "pp-thin pp-dash");
    return s + arrow(E, 158, T, 158, "pp-a") + arrow(T, 158, P, 158, "pp-c") + arrow(E, 194, P, 194, "pp-b") + text((E + T) / 2, 149, `${sym("r", "TE")}, 20 m`) + text(P + 8, 163, `${sym("r", "PT")}, 5 m`, "start") + text((E + T) / 2, 185, `${sym("r", "PE")}, 25 m`);
  },
};
/** How far from the axis a streamline passes at a height z, in ball radii, when it is b away far from the ball: x²(1 − 3/2R + 1/2R³) = b². */
export function creeping(b: number, z: number): number {
  let lo = Math.abs(z) < 1 ? Math.sqrt(1 - z * z) : 0, hi = b + 4;
  for (let i = 0; i < 50; i++) { const x = (lo + hi) / 2, R = Math.hypot(x, z); if (x * x * (1 - 1.5 / R + 0.5 / R ** 3) < b * b) lo = x; else hi = x; }
  return (lo + hi) / 2;
}
export const SINK = [{ v: 1, F: 1 }, { v: 2, F: 2 }];
const creepingBall: Picture = {
  entries: ["stokes-law"], title: "A small ball sinking slowly", w: 360, h: 232, still: 0,
  alt: "Two equal balls sink in a thick liquid. The liquid passes them in smooth curved lines that are the same above and below. The right ball sinks twice as fast, and the drag arrow on it is twice as long.",
  caption: "The curved lines show how the liquid passes each ball, as seen from the ball. It closes up behind the ball just as it opened in front, with no eddies. That is the slow flow the law is for: a sphere that is very small or moves very slowly. The drag F_s then grows in step with the speed v, the radius r and the viscosity η of the liquid, so twice the speed gives twice the drag, not four times.",
  draw() {
    const r = 25, cy = 112;
    let s = box(0, 0, 360, 206, "pp-water") + line(180, 0, 180, 206, "pp-line");
    SINK.forEach(({ v, F }, i) => {
      const cx = 90 + 180 * i;
      for (const b of [0.62, 1.2, 1.85, 2.5]) for (const k of [-1, 1]) { const at = (z: number): [number, number] => [cx + k * r * creeping(b, z), cy + r * z]; s += path(range(-4.3, 3.6, 80).map(at), "pp-ring"); if (b > 1.5) { const [x, y] = at(2.6); s += arrow(x, y + 3, x, y - 5, "pp-ring pp-a", 8); } }
      s += dot(cx, cy, r, "pp-block") + line(cx, cy, cx + r, cy, "pp-line") + text(cx + 12, cy + 17, sym("r")) + arrow(cx, cy, cx, cy - 36 * F, "pp-b") + arrow(cx, cy, cx, cy + 36 * v, "pp-c") + dot(cx, cy, 3, "pp-line pp-full");
      s += text(cx, cy - 36 * F - 8, `${F > 1 ? F : ""}${sym("F", "s")}`, "middle", "pp-on") + text(cx, cy + 36 * v + 16, `${v > 1 ? v : ""}${sym("v")}`, "middle", "pp-on") + text(cx, 224, i ? "twice the speed" : "speed " + sym("v"));
    });
    return s + text(25, 22, sym("η"), "middle", "pp-on") + text(205, 22, sym("η"), "middle", "pp-on");
  },
};
export const LIFTS = [{ T: 2, P: 100 }, { T: 4, P: 50 }], LIFT = { F: 100, h: 2, W: 200 };
const winches: Picture = {
  entries: ["average-power", "power"], title: "The same work in half the time", w: 360, h: 246, still: 6, loop: 6,
  alt: "Two winches lift equal crates through the same height. The left one takes 2 seconds and the right one 4 seconds. A bar beside each crate fills to 200 joules of work in both cases.",
  caption: "Both crates weigh 100 N and go up 2 m, so both winches do the same work, 200 J. The left one does it in half the time, so its power is twice as large: 100 W against 50 W. Each crate rises steadily, so the power at every moment is the same as the average. If the speed changed, the power at one moment would be the work done in a very short time divided by that time.",
  draw(t) {
    const g = 206, H = 100;
    return LIFTS.map(({ T, P }, i) => {
      const o = 180 * i, f = Math.min(1, t / T), b = g - 1 - H * f, x = o + 62, bx = o + 134;
      return line(o + 6, g, o + 174, g, "pp-ground") + line(o + 40, 19, o + 118, 19, "pp-ground") + line(x, 36, x, b - 32, "pp-line") + line(x + 34, 36, x + 34, g - 14, "pp-line") + dot(x + 17, 36, 17, "pp-wheel") + dot(x + 17, 36, 2.5, "pp-line pp-full") + box(x + 25, g - 22, 20, 21) + box(x - 25, b - 32, 48, 32) + text(x - 1, b - 11, "100 N")
        + line(o + 24, g - H, o + 38, g - H, "pp-thin pp-dash") + span(o + 28, g, o + 28, g - H, "", 1) + text(o + 22, g - H / 2 + 5, "2 m", "middle", "pp-on") + area([[bx, g - 1], [bx + 26, g - 1], [bx + 26, g - 1 - H * f], [bx, g - 1 - H * f]], "pp-area-b") + box(bx, g - 1 - H, 26, H, "pp-frame") + text(bx + 11, g - H - 25, "work", "middle", "pp-small") + text(bx + 11, g - H - 9, "200 J", "middle", "pp-small")
        + text(o + 90, 230, f < 1 ? `${t.toFixed(1)} s` : `200 J in ${T} s: ${P} W`);
    }).join("") + line(180, 10, 180, 238, "pp-thin");
  },
};
export const CLIMB = { w: 10, h: 2, W: -20 };
const twoRoutes: Picture = {
  entries: ["potential-energy-difference"], title: "Two routes up, one change in energy", w: 360, h: 232, still: 0,
  alt: "A block goes from A on the floor to B on a shelf, either straight up and then sideways, or along a slanting ramp. Its weight points down everywhere. Gravity does minus 20 joules of work on both routes, and the bar for U at B is 20 joules taller than the bar at A.",
  caption: "The block weighs 10 N, and B is 2 m higher than A. Gravity pulls down while the block goes up, so its work from A to B is −20 J, and the potential energy U of the block and the Earth rises by 20 J; only this difference matters, not the height of the first bar. The smooth ramp is longer, but the work of gravity is the same, because only the start and the end count. Friction is not like that, so it has no potential energy.",
  draw() {
    const g = 176, x0 = 30, x1 = 222, H = 100, block = (x: number, y: number): string => box(x - 9, y - 18, 18, 18) + arrow(x, y - 9, x, y + 25, "pp-b", 8), up = (x: number): number => g - (H * (x - x0)) / (x1 - x0);
    let s = line(6, g, 352, g, "pp-ground") + line(x1, g - H, x1 + 24, g - H, "pp-ground") + line(x1 + 22, g - H, x1 + 22, g, "pp-line") + path([[x0, g], [x1, g - H]], "pp-a") + path([[x0, g], [x0, g - H], [x1, g - H]], "pp-c pp-dash");
    s += block(x0, g - 45) + block(110, g - H) + block(128, up(128)) + text(x0 + 19, g - 33, "10 N", "start", "pp-on pp-small") + dot(x0, g, 4.5, "pp-line pp-full") + dot(x1, g - H, 4.5, "pp-line pp-full") + text(x0 - 14, g - 6, "A") + text(x1 + 12, g - H - 8, "B");
    s += text(118, g - H - 32, `${sym("W", "AB")} = −20 J`) + text(188, g - 12, `${sym("W", "AB")} = −20 J`, "middle", "pp-on") + arrow(x1, g + 18, x0, g + 18, "pp-line") + text((x0 + x1) / 2, g + 38, "back to A: gravity does +20 J", "middle", "pp-small");
    const bar = (x: number, h: number, c: string): string => area([[x, g], [x + 26, g], [x + 26, g - h], [x, g - h]], "pp-area-b") + box(x, g - h, 26, h, "pp-frame") + text(x + 13, g + 19, sym("U", c));
    return s + bar(264, 32, "A") + bar(318, 132, "B") + line(290, g - 32, 318, g - 32, "pp-thin pp-dash") + span(304, g - 132, 304, g - 32, "") + text(297, g - 78, "20 J", "end", "pp-on");
  },
};
export const HILL = { U: (l: number): number => l ** 3 / 3 - l, F: (l: number): number => 1 - l * l, at: [-1.6, -1, 0, 1, 1.6] };
const downhill: Picture = {
  entries: ["force-from-potential-energy"], title: "The force points where U goes down", w: 360, h: 226, still: 0,
  alt: "A curve of potential energy U against position l, with a hilltop on the left and a valley on the right. Below it, arrows along a level line show the force at five places: none at the top and at the bottom, and always towards lower U elsewhere.",
  caption: "Each arrow in the lower row is the force at the place above it: it points the way in which U goes down, and it is longer where the curve is steeper. Where the curve is level, on the hilltop and in the valley, the force is zero. The arrows lie along l, because the curve is a graph and not a real hill. The force must be conservative: friction has no such curve.",
  draw() {
    const cx = 188, px = 80, yc = 68, py = 58, g = 128, y = 176;
    let s = axes(26, g, 328, 118, sym("l"), sym("U")) + path(range(-1.95, 1.95, 90).map((l) => [cx + l * px, yc - HILL.U(l) * py]), "pp-a") + line(10, y, 350, y, "pp-thin");
    for (const l of HILL.at) {
      const x = cx + l * px, u = yc - HILL.U(l) * py, F = HILL.F(l), m = (-F * py) / px, L = 20 / Math.hypot(1, m);
      s += line(x, u, x, y, "pp-thin pp-dots") + line(x - L, u + L * m, x + L, u - L * m, "pp-c pp-thick") + dot(x, u, 4, "pp-a pp-full") + dot(x, y, 4, "pp-b pp-full") + vector(x, y, F * 24, 0, "pp-b") + text(x + F * 8, y + 24, F ? sym("F", "l") : `${sym("F", "l")} = 0`);
    }
    return s;
  },
};
export const ROUGH = { E: 10, lost: 4, T: 2 }; // joules, and seconds down the smooth slope
/** Share of the way down after t seconds. The net force on the rough slope is smaller by the share of the energy lost. */
export const slid = (t: number, lost: number): number => Math.min(1, (t / ROUGH.T) ** 2 * (1 - lost / ROUGH.E));
const roughSlope: Picture = {
  entries: ["energy-with-non-conservative-work"], title: "A smooth slope and a rough one", w: 360, h: 230, still: 4, loop: 4,
  alt: "Two blocks slide down equal slopes, one smooth and one rough. Beside each, a column shows kinetic energy K on top of potential energy U. The smooth column keeps its height. The rough one shrinks, and a dashed outline shows the missing part.",
  caption: "Both blocks start from rest at A with 10 J of potential energy U, counted from B. On the smooth slope K + U keeps its value, and at B all of it is kinetic energy K. On the rough one friction does negative work, and K + U falls from 10 J to 6 J: W_nc,AB = −4 J. The missing energy has warmed the block and the slope; gravity is counted through U, and not again as work.",
  draw(t) {
    const g = 186, H = 120, drop = 92, run = 86;
    return [0, ROUGH.lost].map((lost, i) => {
      const o = 182 * i, f = slid(t, lost), th = Math.atan2(drop, run), c = Math.cos(th), q = Math.sin(th), x0 = o + 20, y0 = g - drop, x = x0 + run * 0.93 * f, y = y0 + drop * 0.93 * f, bx = o + 124, U = H * (1 - f), M = (H * lost * f) / ROUGH.E, K = H - U - M, corner = (a: number, b: number): [number, number] => [x + c * a + q * b, y + q * a - c * b];
      let s = area([[x0, y0], [x0 + run, g], [x0, g]], "pp-glass") + line(o + 6, g, o + 174, g, "pp-line") + line(x0, y0, x0 + run, g, "pp-ground") + area([corner(-8, 1), corner(8, 1), corner(8, 15), corner(-8, 15)], "pp-block") + text(x0 - 10, y0 + 6, "A") + text(x0 + run + 1, g + 18, "B");
      if (lost) for (let k = 0.06; k < 1; k += 0.08) s += line(x0 + run * k, y0 + drop * k, x0 + run * k - 7, y0 + drop * k + 3, "pp-line");
      s += area([[bx, g], [bx + 28, g], [bx + 28, g - U], [bx, g - U]], "pp-area-b") + area([[bx, g - U], [bx + 28, g - U], [bx + 28, g - U - K], [bx, g - U - K]]) + box(bx, g - H, 28, H, "pp-dashed") + box(bx, g - U - K, 28, U + K, "pp-frame") + line(bx, g - U, bx + 28, g - U, "pp-line");
      s += (U > 13 ? text(bx + 14, g - U / 2 + 5, sym("U")) : "") + (K > 15 ? text(bx + 14, g - U - K / 2 + 5, sym("K")) : "") + text(bx + 14, g - H - 9, "10 J") + (lost && f === 1 ? text(bx - 4, g - H + 24, `${sym("W", "nc,AB")} = −${lost} J`, "end", "pp-on") : "");
      return s + text(o + 60, 22, lost ? "rough" : "smooth") + text(o + 90, 220, f < 1 ? `${sym("K")} + ${sym("U")} = ${(ROUGH.E - lost * f).toFixed(1)} J` : `at B: ${sym("K")} = ${ROUGH.E - lost} J`);
    }).join("") + line(180, 10, 180, 222, "pp-thin");
  },
};
export const FIELDS = [{ F: (x: number, y: number): [number, number] => [y, x], name: `${sym("F", "x")} = ${sym("y")}, ${sym("F", "y")} = ${sym("x")}` }, { F: (_x: number, y: number): [number, number] => [y, 0], name: `${sym("F", "x")} = ${sym("y")}, ${sym("F", "y")} = 0` }];
/** Work along straight legs from corner to corner, by adding up small steps. */
export function workAlong(F: (x: number, y: number) => [number, number], way: [number, number][]): number {
  let W = 0;
  for (let i = 1; i < way.length; i++) { const [a, b] = way[i - 1], [c, d] = way[i]; for (let k = 0; k < 50; k++) { const s = (k + 0.5) / 50, [p, q] = F(a + (c - a) * s, b + (d - b) * s); W += (p * (c - a) + q * (d - b)) / 50; } }
  return W;
}
export const ROUTES: [number, number][][] = [[[0, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [2, 1]]];
const pathTest: Picture = {
  entries: ["conservative-force-condition"], title: "When the route does not matter", w: 360, h: 214, still: 0,
  alt: "Two fields of force arrows, each with two routes from A to B along the sides of a rectangle. On the left the work is 2 on both routes. On the right it is 0 on route 1 and 2 on route 2.",
  caption: "The small arrows are forces in two dimensions, with x across, y up and units left out; A is at (0, 0) and B at (2, 1). On the left, F_x grows with y at the same rate as F_y grows with x, each time with the other coordinate held fixed. The work from A to B is then the same on both routes. On the right, F_x grows with y but there is no F_y: the test fails, the work depends on the route, and this force has no potential energy.",
  draw() {
    const px = 62, g = 134;
    return FIELDS.map(({ F, name }, i) => {
      const x0 = 22 + 181 * i, at = ([x, y]: [number, number]): [number, number] => [x0 + x * px, g - y * px], W = ROUTES.map((w) => String(Math.round(workAlong(F, w) * 100) / 100));
      let s = text(x0 + px, 24, name) + path(ROUTES[0].map(at), "pp-b") + path(ROUTES[1].map(at), "pp-c pp-dash");
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 2; b++) { const [p, q] = F(a / 2, b / 2), [x, y] = at([a / 2, b / 2]); s += p || q ? vector(x, y, p * 13, -q * 13, "pp-line") : dot(x, y, 1.8, "pp-line pp-full"); }
      return s + dot(...at([0, 0]), 4.5, "pp-a pp-full") + dot(...at([2, 1]), 4.5, "pp-a pp-full") + text(x0 - 13, g + 5, "A") + text(x0 + 2 * px + 16, g - px + 5, "B", "start") + text(x0 + px, g + 20, "route 1", "middle", "pp-small") + text(x0 + px * 0.5, g - px - 20, "route 2", "middle", "pp-small") + text(x0 + px, g + 46, `work on route 1: ${W[0]}`) + text(x0 + px, g + 66, `work on route 2: ${W[1]}`);
    }).join("") + line(181, 12, 181, 204, "pp-thin");
  },
};
/** Centre of mass of an even triangle, as a share of the way from its tip: the strips weighted by their widths. */
export const balanceAt = range(0, 1, 2000).reduce((s, u) => s + u * u, 0) / range(0, 1, 2000).reduce((s, u) => s + u, 0);
const pieces: Picture = {
  entries: ["center-of-mass-continuous"], title: "The average place of the mass", w: 360, h: 218, still: 0,
  alt: "A flat triangle with its tip at the origin O on the left. An arrow r runs to a thin shaded strip, dm. A cross two thirds of the way along marks the centre of mass. Beside it is a ring with a cross in its empty middle.",
  caption: "Cut the body into thin pieces dm, each at its own place r, and take the average of the places, with the masses as weights. In the triangle, of length L, the strips far from the tip are longer and weigh more, so the centre of mass, the cross at r_CM, lies two thirds of the way along. In the ring it lies in the middle, where there is no material. The mass is spread evenly in both, and all places in the triangle are measured from the same origin O.",
  draw() {
    const x0 = 28, y = 86, L = 180, h = 64, u = 0.42, xs = x0 + L * u, w = 5, H = (x: number): number => (h * (x - x0)) / L, xc = x0 + L * balanceAt, cross = (a: number, b: number): string => line(a - 7, b - 7, a + 7, b + 7, "pp-b pp-thick") + line(a - 7, b + 7, a + 7, b - 7, "pp-b pp-thick");
    return area([[x0, y], [x0 + L, y - h], [x0 + L, y + h]], "pp-block") + area([[xs - w, y - H(xs - w)], [xs + w, y - H(xs + w)], [xs + w, y + H(xs + w)], [xs - w, y + H(xs - w)]], "pp-a pp-full") + arrow(x0, y, xs, y, "pp-c") + dot(x0, y, 4, "pp-line pp-full") + text(x0 - 13, y + 5, "O") + text(x0 + 42, y - 24, sym("r")) + text(xs, y - H(xs) - 12, `d${sym("m")}`)
      + cross(xc, y) + text(xc + 21, y + 26, sym("r", "CM")) + line(xc, y + 12, xc, 166, "pp-thin pp-dash") + line(x0, y + 8, x0, 200, "pp-thin pp-dash") + line(x0 + L, y + h, x0 + L, 200, "pp-thin pp-dash") + span(x0, 158, xc, 158, `2${sym("L")}/3`) + span(x0, 192, x0 + L, 192, sym("L")) + dot(288, y, 52, "pp-block") + dot(288, y, 36, "pp-nut") + cross(288, y) + text(288, 165, "even ring");
  },
};
export const SPIN = { T: 6, r: 38, k: 0.62 }; // one turn in 6 s; arrow length per unit of distance from the axis
const wholeDisc: Picture = {
  entries: ["angular-velocity"], title: "One angular velocity for the whole disc", w: 360, h: 236, still: 1, loop: 4,
  alt: "A disc turns anticlockwise. Two points on one radius have swept the same shaded angle theta. The outer one is twice as far from the axis, has gone twice as far along its circle, and has a velocity arrow twice as long.",
  caption: "Every point of the disc turns through the same angle θ in the same time, so the whole disc has one angular velocity ω: the angle turned each second, in radians. The outer point is twice as far from the axis, so its path is twice as long and it moves twice as fast: v_t = rω. The disc turns steadily about a fixed axis, and anticlockwise counts as positive. The arrows show velocity.",
  draw(t) {
    const cx = 180, cy = 120, a = (2 * Math.PI * t) / SPIN.T, { r, k } = SPIN, c = Math.cos(a), q = Math.sin(a);
    let s = dot(cx, cy, 2 * r + 8, "pp-block") + area([[cx, cy], ...range(0, a, 40).map((b): [number, number] => [cx + 2 * r * Math.cos(b), cy - 2 * r * Math.sin(b)])]) + line(cx, cy, cx + 2 * r, cy, "pp-line pp-dash") + line(cx, cy, cx + 2 * r * c, cy - 2 * r * q, "pp-line");
    s += arc(cx, cy, 18, 205 * DEG, 320 * DEG, "pp-line") + arrow(cx + 18 * Math.cos(38 * DEG), cy + 18 * Math.sin(38 * DEG), cx + 18 * Math.cos(8 * DEG), cy + 18 * Math.sin(8 * DEG), "pp-line", 8) + text(cx, cy + 33, sym("ω"));
    for (const i of [1, 2]) { const R = r * i, x = cx + R * c, y = cy - R * q; s += path(range(0, a, 60).map((b) => [cx + R * Math.cos(b), cy - R * Math.sin(b)]), "pp-c pp-thick") + vector(x, y, -R * k * q, -R * k * c, "pp-b", `${i > 1 ? 2 : ""}${sym("v", "t")}`, 14) + dot(x, y, 5, "pp-a pp-full"); }
    return s + dot(cx, cy, 3.5, "pp-line pp-full") + (a > 0.6 ? text(cx + 25 * Math.cos(a / 2), cy - 25 * Math.sin(a / 2) + 5, sym("θ")) : "") + text(cx + r + 4, cy + 18, sym("r")) + text(cx + 2 * r + 22, cy + 5, `2${sym("r")}`);
  },
};
export const WIND = { w0: 0.4, al: 0.4, w: (t: number): number => 0.4 + 0.4 * t, angle: (t: number): number => 0.4 * t + 0.2 * t * t };
const windUp: Picture = {
  entries: ["average-angular-velocity-constant-acceleration", "angle-from-average-angular-velocity"], title: "Turning faster and faster", w: 360, h: 206, still: 3, loop: 4,
  alt: "A wheel with one spoke turns past marks on its rim that lie further and further apart. Beside it, the angular velocity against time is a straight line with the area under it shaded, and a dashed level line halfway between its first and last values.",
  caption: "The marks on the rim show where the spoke was after each second. With a steady angular acceleration, about a fixed axis, ω grows by the same amount each second, so its line is straight. The dashed level is the average, ω_avg, halfway between the first value ω_0 and the value now, ω_f. The shaded area is the angle turned through so far, and it equals ω_avg times the time since the start.",
  draw(t) {
    const cx = 84, cy = 104, R = 54, gx = 206, gy = 170, px = 34, py = 62, a = WIND.angle(t), w = WIND.w(t), av = (WIND.w0 + w) / 2, X = gx + t * px;
    let s = dot(cx, cy, R, "pp-ring") + line(cx, cy, cx + R * Math.cos(a), cy - R * Math.sin(a), "pp-a pp-thick") + dot(cx, cy, 4, "pp-a pp-full");
    for (let i = 0; i <= Math.min(t, 3); i++) { const b = WIND.angle(i), c = Math.cos(b), q = Math.sin(b); s += line(cx + (R - 5) * c, cy - (R - 5) * q, cx + (R + 7) * c, cy - (R + 7) * q, "pp-b") + text(cx + (R + 17) * c, cy - (R + 17) * q + 5, String(i)); }
    s += area([[gx, gy], [gx, gy - WIND.w0 * py], [X, gy - w * py], [X, gy]]) + axes(gx, gy, 150, 146, sym("t"), sym("ω")) + line(gx, gy - WIND.w0 * py, gx + 4.05 * px, gy - WIND.w(4.05) * py, "pp-a");
    if (t > 1.6) s += line(gx, gy - av * py, X, gy - av * py, "pp-b pp-dash") + text(gx - 6, gy - av * py + 5, sym("ω", "avg"), "end") + text(gx + 52, gy - 9, "angle", "middle", "pp-small") + text(X - 8, gy - w * py - 9, sym("ω", "f"), "end", "pp-on");
    return s + dot(X, gy - w * py, 5, "pp-a pp-full") + text(gx - 6, gy - WIND.w0 * py + 5, sym("ω", "0"), "end") + text(cx, 194, "seconds marked", "middle", "pp-small");
  },
};
export const WHEELS = { disc: 1 / 2, ring: 1 }; // I in units of MR²
const rimCounts: Picture = {
  entries: ["rotational-kinetic-energy"], title: "Mass near the rim counts most", w: 360, h: 216, still: 0,
  alt: "A solid disc and a ring of the same size turn at the same rate. On the disc, velocity arrows on three pieces grow with the distance from the axis. Bars below show that the ring has twice the energy of the disc.",
  caption: "The arrows show the velocity of small pieces: it grows in step with the distance from the axis. The kinetic energy goes with the square of the speed, so mass near the rim counts most. Both wheels are rigid, turn about fixed axes, and have the same mass, radius and ω. The ring has all its mass at the rim, so its moment of inertia I and its energy K are twice those of the even disc.",
  draw() {
    const cy = 80, R = 60, bar = (x: number, f: number, s: string): string => area([[x, 172], [x + 130 * f, 172], [x + 130 * f, 190], [x, 190]], "pp-area-b") + box(x, 172, 130 * f, 18, "pp-frame") + text(x + 130 * f + 8, 187, s, "start");
    let s = "";
    for (const [cx, q, k, name] of [[88, [1, 2, 3], WHEELS.disc, "solid disc"], [262, [3], WHEELS.ring, "ring"]] as const) {
      s += (k < 1 ? dot(cx, cy, R + 4, "pp-block") : dot(cx, cy, R + 4, "pp-block") + dot(cx, cy, R - 4, "pp-nut")) + line(cx, cy, cx + R, cy, "pp-thin pp-dash") + dot(cx, cy, 3.5, "pp-line pp-full") + arc(cx, cy, 22, 110 * DEG, 235 * DEG, "pp-line") + arrow(cx + 22 * Math.cos(235 * DEG), cy - 22 * Math.sin(235 * DEG), cx + 22 * Math.cos(262 * DEG), cy - 22 * Math.sin(262 * DEG), "pp-line", 8) + text(cx - 36, cy + 5, sym("ω"));
      for (const i of q) s += arrow(cx + (R * i) / 3, cy, cx + (R * i) / 3, cy - 17 * i, "pp-b", 7) + dot(cx + (R * i) / 3, cy, 4.5, "pp-a pp-full");
      s += text(cx, 163, name) + bar(cx - 66, k, k < 1 ? sym("K") : `2${sym("K")}`);
    }
    return s + text(180, 210, "energy", "middle", "pp-small");
  },
};
/** Share of a rod's moment of inertia about its middle that lies within a share f of the half length. */
export const rodShare = (f: number): number => f ** 3;
const rod: Picture = {
  entries: ["inertia-rod-centre"], title: "The ends of the rod count most", w: 360, h: 238, still: 0,
  alt: "A thin rod of length L with its axis at the middle, and a small piece dm at a distance x from it. Below, a curve shows how much each piece adds: nothing at the middle and most at the ends. The two outer quarters hold seven sixteenths each and the inner half one eighth.",
  caption: "The rod is even and thin, and the axis passes through its middle at right angles to it. Each small piece dm counts with the square of its distance x from the axis. Equal pieces near the ends add most, and those near the middle hardly anything: the outer half of the rod, a quarter at each end, gives seven eighths of the whole. Added up, this gives I = ML²/12, so the same mass in a rod twice as long gives four times as much.",
  draw() {
    const cx = 180, H = 150, y = 42, g = 212, top = 74, at = (a: number, b: number): [number, number][] => range(a, b, 30).map((u) => [cx + u * H, g - u * u * top]), q = 0.62, fill = (a: number, b: number, cls: string): string => area([[cx + a * H, g], ...at(a, b), [cx + b * H, g]], cls);
    let s = box(cx - H, y - 6, 2 * H, 12) + area([[cx + q * H - 5, y - 6], [cx + q * H + 5, y - 6], [cx + q * H + 5, y + 6], [cx + q * H - 5, y + 6]], "pp-a pp-full") + dot(cx, y, 4, "pp-b pp-full") + arc(cx, y, 20, 35 * DEG, 145 * DEG, "pp-line") + arrow(cx - 20 * Math.cos(35 * DEG), y - 20 * Math.sin(35 * DEG), cx - 20 * Math.cos(20 * DEG), y - 20 * Math.sin(20 * DEG), "pp-line", 8);
    s += text(cx + q * H, y - 13, `d${sym("m")}`) + text(cx - 33, y - 14, "axis", "end", "pp-small") + span(cx, y + 20, cx + q * H, y + 20, sym("x")) + span(cx - H, y + 52, cx + H, y + 52, sym("L"));
    s += fill(-1, -0.5, "pp-area-b") + fill(-0.5, 0.5, "pp-area") + fill(0.5, 1, "pp-area-b") + path(at(-1, 1), "pp-a") + line(cx - H, g, cx + H, g, "pp-line");
    for (const u of [-1, -0.5, 0.5, 1]) s += line(cx + u * H, Math.abs(u) < 1 ? g - 40 : g - top, cx + u * H, g, "pp-thin pp-dash");
    return s + text(cx, g - 58, `each equal piece adds ${sym("x")}²`, "middle", "pp-small") + text(cx - 0.76 * H, g + 19, "7/16") + text(cx, g + 19, "1/8") + text(cx + 0.76 * H, g + 19, "7/16");
  },
};
export const CRANK = { F: 10, r: 0.2, tau: 2, angle: (t: number): number => (t * t) / 2, w: (t: number): number => t };
const ropePull: Picture = {
  entries: ["rotational-work", "rotational-power"], title: "Torque times angle", w: 360, h: 236, still: 2, loop: 2.5,
  alt: "A rope pulls down on the left rim of a wheel, which turns anticlockwise faster and faster. The angle turned is shaded and the arc along the rim is thick. Two bars show the work done so far and the power, both growing.",
  caption: "A rope wound round a rigid wheel pulls along the rim with a steady force F, at the distance r from the fixed axis, so the only torque is τ = rF, here 2 N·m. While the wheel turns through θ_B − θ_A, in radians, the rope pays out as much length as the thick arc. Force times that length is the work W_AB, which equals torque times angle. The wheel speeds up from rest, so the work done each second, the power P = τω, grows too.",
  draw(t) {
    const cx = 106, cy = 112, R = 74, a = CRANK.angle(t), W = CRANK.tau * a, P = CRANK.tau * CRANK.w(t), g = 176, k = 27, at = (b: number, r: number): [number, number] => [cx + r * Math.cos(b), cy - r * Math.sin(b)];
    let s = dot(cx, cy, R, "pp-block") + area([[cx, cy], ...range(0, a, 40).map((b) => at(b, R))]) + line(cx, cy, cx + R, cy, "pp-line pp-dash") + line(cx, cy, ...at(a, R), "pp-line") + line(cx, cy, cx - R, cy, "pp-thin") + path(range(0, a, 40).map((b) => at(b, R)), "pp-c pp-thick") + dot(...at(a, R), 5, "pp-a pp-full") + dot(cx, cy, 4, "pp-line pp-full");
    s += line(cx - R, cy, cx - R, 226, "pp-thin") + arrow(cx - R, cy, cx - R, cy + 66, "pp-b") + text(cx - R - 13, cy + 60, sym("F")) + text(cx - R / 2, cy + 18, sym("r")) + text(cx + R + 8, cy + 6, sym("θ", "A"), "start") + (a > 0.35 && a < 2.9 ? text(at(a, R + 17)[0], at(a, R + 17)[1] + 5, sym("θ", "B")) : "");
    const bar = (x: number, v: number, name: string, unit: string): string => area([[x, g], [x + 32, g], [x + 32, g - v * k], [x, g - v * k]], "pp-area-b") + box(x, g - v * k, 32, v * k, "pp-frame") + text(x + 16, g + 20, name) + text(x + 16, g + 41, `${v.toFixed(1)} ${unit}`);
    return s + line(232, g, 348, g, "pp-line") + bar(246, W, sym("W", "AB"), "J") + bar(304, P, sym("P"), "W");
  },
};
/** Two gyroscopes, the second with twice the spin: the length of L, and one turn of the axle in seconds. */
export const GYRO = [{ L: 34, T: 4 }, { L: 68, T: 8 }], KICK = 24;
const gyroscope: Picture = {
  entries: ["torque-angular-momentum"], title: "Why a spinning wheel does not fall", w: 360, h: 240, still: 1, loop: 8,
  alt: "On the left, a spinning disc on a level axle that rests on a pivot, with its weight Mg pulling down. The other two parts show the arrow L from above, circling the pivot with a sideways arrow at its tip. The arrow twice as long goes round at half the rate.",
  caption: "The weight Mg, at the distance r from the pivot, gives the only torque about the pivot, τ, which is the net torque of the formula. It is level and at right angles to the axle: into the page (⊗) in the side view. In a short time dt it adds τ dt to the angular momentum L, always sideways, so L keeps its size and the axle circles, at the rate ω_P, instead of falling. The two dashed circles show the tip of L from above. On the right the same wheel spins twice as fast, so its L is twice as long and circles at half the rate. The circling must be much slower than the spin ω, and friction is left out.",
  draw(t) {
    const px = 36, py = 72, dx = 98;
    let s = area([[px, py + 3], [px - 13, 122], [px + 13, 122]], "pp-block") + line(8, 122, 146, 122, "pp-ground") + line(px, py, dx, py, "pp-ground") + `<ellipse cx="${dx}" cy="${py}" rx="8" ry="27" class="pp-block"/>` + arrow(dx, py, dx + 44, py, "pp-a") + arrow(dx, py, dx, py + 43, "pp-b") + dot(px, py, 3.5, "pp-line pp-full");
    s += text(dx + 40, py - 9, sym("L")) + text(dx + 8, py + 43, `${sym("M")}${sym("g")}`, "start", "pp-on") + span(px, 38, dx, 38, sym("r"), -1) + dot(16, py, 7, "pp-c") + line(11, py - 5, 21, py + 5, "pp-c") + line(11, py + 5, 21, py - 5, "pp-c") + text(16, py - 13, sym("τ"));
    s += path(range(125, 220, 16).map((d) => [dx - 2 + 15 * Math.cos(d * DEG), py - 22 * Math.sin(d * DEG)]), "pp-line") + arrow(dx - 15, py + 10, dx - 11, py + 20, "pp-line", 7) + text(dx - 21, py - 9, sym("ω"));
    GYRO.forEach(({ L, T }, i) => {
      const cx = i ? 264 : 74, cy = i ? 118 : 184, a = (2 * Math.PI * t) / T, c = Math.cos(a), q = Math.sin(a), x = cx + L * c, y = cy - L * q;
      s += dot(cx, cy, L, "pp-thin pp-dash") + arrow(cx, cy, x, y, "pp-a") + dot(cx, cy, 3.5, "pp-line pp-full") + vector(x, y, -KICK * q, -KICK * c, "pp-c", i ? `${sym("τ")} d${sym("t")}` : "", 16) + text(cx + (L / 2) * c + 13 * q, cy - (L / 2) * q + 13 * c + 5, i ? `2${sym("L")}` : sym("L"));
      s += arc(cx, cy, L + (i ? 34 : 10), 200 * DEG, 240 * DEG, "pp-line") + arrow(cx + (L + (i ? 34 : 10)) * Math.cos(240 * DEG), cy - (L + (i ? 34 : 10)) * Math.sin(240 * DEG), cx + (L + (i ? 34 : 10)) * Math.cos(246 * DEG), cy - (L + (i ? 34 : 10)) * Math.sin(246 * DEG), "pp-line", 7);
    });
    return s + text(26, 226, sym("ω", "P")) + text(160, 205, `${sym("ω", "P")}/2`) + text(300, 232, "from above", "middle", "pp-small") + text(150, 18, "from the side", "middle", "pp-small");
  },
};
export const SQUEEZE = 0.85; // side of the squeezed block, as a share of the first
const squeezed: Picture = {
  entries: ["bulk-modulus"], title: "Squeezed from all sides", w: 360, h: 208, still: 0,
  alt: "Left, a block of volume V nought. Right, the same block with arrows pressing on it from all sides. It is a little smaller all round than its first outline, drawn with dashes, and has kept its shape.",
  caption: "Both blocks are seen from the front. The extra pressure Δp presses on every face at right angles, equally from all sides, and the block keeps its shape but loses some volume. ΔV is negative, so the minus sign in the formula makes B positive; the larger B is, the less the volume gives way. The loss is drawn far larger than in a real solid or liquid, and the pressure must be low enough for the loss to grow in step with it.",
  draw() {
    const S = 104, k = S * SQUEEZE, cy = 104, cx = 252, h = k / 2;
    let s = box(20, cy - S / 2, S, S) + text(72, cy + 5, sym("V", "0")) + box(cx - h, cy - h, k, k) + box(cx - S / 2, cy - S / 2, S, S, "pp-dashed");
    for (const u of [-30, 0, 30]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s += arrow(cx + a * (h + 36) + b * u, cy + b * (h + 36) + a * u, cx + a * (h + 1) + b * u, cy + b * (h + 1) + a * u, "pp-b", 8);
    return s + text(cx, cy - h - 43, `Δ${sym("p")}`) + line(cx + 48, cy - 48, cx + 66, cy - 66, "pp-line") + text(cx + 78, cy - 69, `Δ${sym("V")}`) + text(cx, cy + 5, `${sym("V", "0")} + Δ${sym("V")}`);
  },
};
export const BRICK = { F: 20, flat: { w: 20, h: 5, A: 0.02 }, end: { w: 5, h: 20, A: 0.005 } }; // sides in cm; 10 cm deep both ways
const bricks: Picture = {
  entries: ["pressure"], title: "The same brick, flat and on its end", w: 360, h: 244, still: 0,
  alt: "A brick lies flat on soft foam and sinks in a little, with many short arrows under it. Standing on its small end it sinks in deeper, with arrows four times as long under a quarter of the width.",
  caption: "The brick weighs the same both ways, F = 20 N, and presses at right angles on the soft foam. On its end it rests on a quarter of the area A, so the pressure p, the average over that area, is four times as high and it sinks in deeper. A needle takes this to the extreme: a small force on a tiny area. The brick is 10 cm deep, into the page, both ways, and how far it sinks is only sketched.",
  draw() {
    const g = 140, px = 5, one = (cx: number, b: { w: number; h: number; A: number }): string => {
      const w = b.w * px, h = b.h * px, p = BRICK.F / b.A, sink = p / 250, y = g + sink, top = y - h;
      let s = path([[cx - 82, g], [cx - w / 2, g], [cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, g], [cx + 82, g]], "pp-ground") + box(cx - w / 2, y - h, w, h) + arrow(cx, top - 42, cx, top - 1, "pp-b") + text(cx + 14, top - 24, sym("F"));
      for (let x = cx - w / 2 + 6.25; x < cx + w / 2; x += 12.5) s += arrow(x, y + 3, x, y + 3 + p / 100, "pp-a", 7);
      return s + text(cx, 218, `${sym("A")} = ${b.A} m²`) + text(cx, 237, `${sym("p")} = ${p} Pa`);
    };
    return box(8, g, 164, 62, "pp-glass") + box(188, g, 164, 62, "pp-glass") + one(90, BRICK.flat) + one(270, BRICK.end);
  },
};
export const GAUGE = { atm: 101, tyre: 235 }; // kPa: records/quantities-rotation.ts (1.013e5 Pa) and the 34 psi tyre gauge of records/fluids.ts
const twoZeros: Picture = {
  entries: ["absolute-pressure"], title: "Two rulers for one pressure", w: 360, h: 228, still: 0,
  alt: "One column of pressure with two rulers. On the left ruler, absolute pressure, a perfect vacuum is 0, open air 101 and a car tyre 336 kilopascals. On the right ruler, gauge pressure, the same levels read minus 101, 0 and 235.",
  caption: "Both rulers measure the same pressures, but the gauge ruler has its zero at the pressure of the air around us, p_atm, about 101 kPa here. A tyre gauge that reads 235 kPa (34 psi) means 336 kPa in all: p_abs = p_g + p_atm. Below the pressure of the air the gauge reading is negative, down to −101 kPa for a perfect vacuum, where the absolute pressure is zero.",
  draw() {
    const y0 = 212, k = 0.5, a = 128, b = 238, at = (p: number): number => y0 - p * k, abs = GAUGE.atm + GAUGE.tyre;
    let s = area([[a, y0], [b, y0], [b, at(GAUGE.atm)], [a, at(GAUGE.atm)]]) + area([[a, at(GAUGE.atm)], [b, at(GAUGE.atm)], [b, at(abs)], [a, at(abs)]], "pp-area-b") + arrow(a, y0, a, 26, "pp-line", 8) + arrow(b, y0, b, 26, "pp-line", 8);
    for (const [p, name] of [[0, "perfect vacuum"], [GAUGE.atm, "open air"], [abs, "car tyre"]] as const) s += line(a - 6, at(p), b + 6, at(p), "pp-line") + text((a + b) / 2, p ? at(p) + 17 : at(p) - 7, name, "middle", "pp-small") + text(a - 11, at(p) + 5, String(p), "end") + text(b + 11, at(p) + 5, String(p - GAUGE.atm).replace("-", "−"), "start");
    return s + text(a, 16, "absolute, kPa") + text(b + 10, 16, "gauge, kPa") + span(74, y0, 74, at(abs), "") + text(66, at(abs / 2) + 5, sym("p", "abs"), "end") + span(294, y0, 294, at(GAUGE.atm), "") + text(303, at(GAUGE.atm / 2) + 5, sym("p", "atm"), "start") + span(294, at(GAUGE.atm), 294, at(abs), "") + text(303, at(GAUGE.atm + GAUGE.tyre / 2) + 5, sym("p", "g"), "start");
  },
};
/** Gas that slows from 60 to 30 units a second inside the cooler, from x = 160 to 200: its place after a time s. */
export const COOLED = { v1: 60, v2: 30, in: 160, out: 200, gap: 0.5 };
export function drift(s: number): number {
  const { v1, v2, in: a, out: b } = COOLED, k = (v1 - v2) / (b - a), t1 = a / v1, t2 = t1 + Math.log(v1 / v2) / k;
  return s < t1 ? v1 * s : s < t2 ? a + (v1 / k) * (1 - Math.exp(-k * (s - t1))) : b + v2 * (s - t2);
}
const cooledGas: Picture = {
  entries: ["continuity-equation-general"], title: "A gas that gets denser on the way", w: 360, h: 196, still: 0.2, loop: 2,
  alt: "Dots drift through a pipe of even width. After a cooler in the middle they are twice as close together and move at half the speed. The same number of dots crosses a dashed line on each side every second.",
  caption: "Each dot is the same mass of gas, in a pipe of the same width all along. The gas is cooled on the way, and on the right it is twice as dense. The flow is steady and no gas is added or lost, so just as many dots must pass each dashed line every second, and the dense gas moves at half the speed. For water, whose density hardly changes, only a change of area can change the speed.",
  draw(t) {
    const y = 80, R = 40;
    let s = box(0, y - R, 360, 2 * R, "pp-water") + box(COOLED.in, y - R - 14, COOLED.out - COOLED.in, 14) + box(COOLED.in, y + R, COOLED.out - COOLED.in, 14) + text(180, y - R - 21, "cooler", "middle", "pp-small") + line(0, y - R, 360, y - R, "pp-ground") + line(0, y + R, 360, y + R, "pp-ground") + line(90, y - R - 8, 90, y + R + 8, "pp-b pp-dash") + line(270, y - R - 8, 270, y + R + 8, "pp-b pp-dash");
    for (let j = 0; j < 5; j++) for (let q = (t + j * 0.2) % COOLED.gap; ; q += COOLED.gap) { const x = drift(q); if (x > 356) break; if (x > 4) s += dot(x, y + (j - 2) * 15, 3, "pp-a pp-full"); }
    const side = (x: number, i: string, v: number): string => arrow(x - v / 2, y + R + 24, x + v / 2, y + R + 24, "pp-c") + text(x, y + R + 45, sym("v", i)) + text(x, y - R - 16, `${sym("ρ", i)}, ${sym("A", i)}`);
    return s + side(90, "1", 60) + side(270, "2", 30) + text(90, 188, "thin and fast", "middle", "pp-small") + text(270, 188, "dense and slow", "middle", "pp-small");
  },
};
export const THERE = { x: (t: number): number => 100 * (1 - ((t - 3) / 3) ** 2), v: (t: number): number => (-200 / 9) * (t - 3), at: [1.5, 4.5] };
const sameSteepness: Picture = {
  entries: ["instantaneous-speed"], title: "Equally steep, opposite ways", w: 360, h: 186, still: 0,
  alt: "A curve of position against time rises and falls back symmetrically. Two straight lines touch it at points at the same height, one sloping up and one sloping down equally steeply.",
  caption: "The slope of each tangent, the straight line that touches the curve, is the velocity v at that moment. The two are equally steep but slope opposite ways, so the velocities are opposite: v = +s at the first moment and v = −s at the second. The speed s is the size of the velocity, without the sign, and it is the same at both moments. The motion here is along a straight line, out and back.",
  draw() {
    const gx = 40, gy = 152, px = 48, X = (t: number): number => gx + px * t, Y = (t: number): number => gy - THERE.x(t);
    return axes(gx, gy, 312, 138, sym("t"), sym("x")) + path(range(0, 6, 60).map((t) => [X(t), Y(t)]), "pp-a") + THERE.at.map((t, i) => { const m = THERE.v(t); return line(X(t - 1), Y(t) + m, X(t + 1), Y(t) - m, "pp-b") + dot(X(t), Y(t), 5, "pp-b pp-full") + text(X(t) + (i ? 14 : -14), Y(t) - 14, i ? `${sym("v")} = −${sym("s")}` : `${sym("v")} = +${sym("s")}`, i ? "start" : "end", "pp-on"); }).join("");
  },
};
const facing: Picture = {
  entries: ["newton-third-law"], title: "Each trolley pushes the other", w: 360, h: 126, still: 0,
  alt: "Two trolleys, A and B, touch each other. Two arrows of equal length start above the place where they touch. The one on A points left, and the one on B points right.",
  caption: "A pushes B to the right with the force F_AB, and at the same moment B pushes A to the left with F_BA. The two are always the same size, whatever the masses. They act on different bodies, so they do not cancel.",
  draw() {
    const x = 184, y = 108;
    return line(8, y, 352, y, "pp-ground") + trolley(x - 72, y, 72, "A") + trolley(x, y, 50, "B") + line(x, y - 36, x, 34, "pp-thin pp-dash") + arrow(x - 2, 50, x - 62, 50, "pp-b") + arrow(x + 2, 50, x + 62, 50, "pp-b") + text(x - 34, 39, sym("F", "BA")) + text(x + 34, 39, sym("F", "AB")) + text(x - 72, 55, "on A", "end") + text(x + 72, 55, "on B", "start");
  },
};

export const MECHANICS: Picture[] = [
  projectile, spanner, speeding, tangent, chord, ferry, flight, turning, bend, banked, sameForce, apart, incline, friction, hooke, falling, balance, sledge, swap, pushes, stick, bounce,
  radian, spinning, pullIn, rolling, race, parallel, stretch, shear, deep, press, floating, narrowing, layers, attract, orbit, twoOrbits,
  velocitySlope, smallSteps, fourTimes, energyWell, walker, passenger, creepingBall, winches, twoRoutes, downhill, roughSlope, pathTest, pieces, wholeDisc, windUp, rimCounts, rod, ropePull, gyroscope, squeezed, bricks, twoZeros, cooledGas,
  sameSteepness, facing,
];
