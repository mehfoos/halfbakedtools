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

export const MECHANICS: Picture[] = [
  projectile, spanner, speeding, tangent, chord, ferry, flight, turning, bend, banked, sameForce, apart, incline, friction, hooke, falling, balance, sledge, swap, pushes, stick, bounce,
  radian, spinning, pullIn, rolling, race, parallel, stretch, shear, deep, press, floating, narrowing, layers, attract, orbit, twoOrbits,
];
