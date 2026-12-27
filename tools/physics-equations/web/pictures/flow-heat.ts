// Engineering: flow in pipes, channels and the ground, heat transfer and engines.
import { arrow, area, axes, box, dot, line, n, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
/** An upright length with its label to the right (or to the left when dx is negative). */
const upright = (x: number, y1: number, y2: number, label: string, dx = 9): string =>
  line(x, y1, x, y2, "pp-line") + line(x - 4, y1, x + 4, y1, "pp-line") + line(x - 4, y2, x + 4, y2, "pp-line") + text(x + dx, (y1 + y2) / 2 + 5, label, dx > 0 ? "start" : "end", "pp-on");
const D = "Δ", Qd = sym("Q&#775;"), md = sym("m&#775;"), INF = "&#8734;";
/** v²/2g with the letter of the record, and a subscript where it has one. */
const speedHead = (v: string, sub = ""): string => `${sym(v, sub)}²/2${sym("g")}`;

// ---------- pipes ----------
/** A pipe from a tank to the open air. Heights in the drawing: H is the head to spend, and the loss is f L/D times the velocity head. */
export const GRADE = { H: 144, fLD: 5, z: 30 };
export const velocityHead = GRADE.H / (1 + GRADE.fLD);
const grade: Picture = {
  entries: ["total-head", "darcy-weisbach", "energy-equation-with-losses"], title: "Where the head goes along a pipe", w: 360, h: 222, still: 0,
  alt: "Water runs from a tank through a level pipe. It stands less and less high in three open tubes on the pipe. A dashed line for the total head falls evenly from the water level in the tank, a fixed distance above the levels in the tubes.",
  caption: "The dashed line is the total head E: height z, pressure P/γ and speed V²/2g added up. Friction takes the same head from each metre of pipe, so the line falls evenly, by h_f in all. The speed stays the same, so the loss comes out of the pressure, which the open tubes and the dotted line show. The loss at the mouth of the pipe is left out, α is 1, and the pipe is drawn far too short for its width.",
  draw() {
    const x0 = 58, x1 = 322, g = 208, py = g - GRADE.z, r = 7, top = py - GRADE.H, E = (u: number): Pt => [x0 + u * (x1 - x0), top + u * GRADE.fLD * velocityHead], mx = 0.36, [sx, sy] = E(mx);
    return rect(8, top, 50, py + r - top, "pp-water") + rect(x0, py - r, x1 - x0, 2 * r, "pp-water") + [0.12, 0.44, 0.76].map((u) => { const [x, y] = E(u); return rect(x - 4, y + velocityHead, 8, py - r - y - velocityHead, "pp-water") + path([[x - 4, y + velocityHead - 16], [x - 4, py - r]], "pp-line") + path([[x + 4, y + velocityHead - 16], [x + 4, py - r]], "pp-line") + line(x - 4, y + velocityHead, x + 4, y + velocityHead, "pp-line"); }).join("")
      + path([[8, top - 14], [8, py + r], [x1, py + r]], "pp-line") + path([[x0, top - 14], [x0, py - r], [x1, py - r]], "pp-line") + line(8, top, x0, top, "pp-line") + arrow(x1 + 2, py, x1 + 32, py, "pp-a")
      + line(x0, top, x1 + 8, top, "pp-thin pp-dash") + path([E(0), E(1)], "pp-b pp-dash") + line(8, g, 352, g, "pp-thin") + upright(x1, top, E(1)[1], sym("h", "f"), -9)
      + path([[x0, top + velocityHead], [x1, py]], "pp-thin pp-dots") + upright(sx, sy, sy + velocityHead, speedHead("V"), -9) + upright(sx, sy + velocityHead, py, `${sym("P")}/&#8202;${sym("γ")}`, -9) + upright(sx, py, g, sym("z"), -9) + text(226, 96, sym("E"));
  },
};
/** Heights in the drawing: the lift and the friction, which add up to the head of the pump. */
export const LIFT = { up: 74, friction: 46 };
const pump: Picture = {
  entries: ["pump-head", "energy-equation-with-losses"], title: "What a pump has to supply", w: 360, h: 214, still: 0,
  alt: "A pump beside a low open tank sends water up a long pipe to a higher open tank. A dashed line for the total head jumps up at the pump and then falls evenly to the water level of the high tank. The jump equals the difference between the two water levels plus the loss in the pipe.",
  caption: "The dashed line is the total head of the water. The pump lifts it by h_p. After that friction takes a little in each metre of pipe, until the water arrives at the level of the upper tank. So the pump gives more than the lift: it also pays for the friction, h_f. Both tanks are open to the air, the pump stands right beside the lower one, and the small losses at the ends of the pipe are left out.",
  draw() {
    const y1 = 162, y2 = y1 - LIFT.up, top = y2 - LIFT.friction, px = 96, x2 = 284;
    return rect(8, y1, 60, 38, "pp-water") + path([[8, y1 - 16], [8, 200], [68, 200], [68, y1 - 16]], "pp-line") + line(8, y1, 68, y1, "pp-line") + rect(x2, y2, 66, 38, "pp-water") + path([[x2, y2 - 16], [x2, y2 + 38], [350, y2 + 38], [350, y2 - 16]], "pp-line") + line(x2, y2, 350, y2, "pp-line")
      + line(68, 190, px, 190, "pp-ground") + line(px, 190, x2, y2 + 32, "pp-ground") + dot(px, 190, 11, "pp-nut") + area([[px - 5, 184], [px - 5, 196], [px + 7, 190]], "pp-a pp-full") + text(px + 16, 206, "pump", "start")
      + line(68, y1, 140, y1, "pp-thin pp-dash") + line(px, y2, x2, y2, "pp-thin pp-dash") + path([[68, y1], [px, y1], [px, top], [x2, y2]], "pp-b pp-dash")
      + upright(px - 14, y1, top, sym("h", "p"), -9) + upright(px + 16, y1, y2, `${sym("z", "2")} − ${sym("z", "1")}`) + upright(px + 16, y2, top, sym("h", "f")) + text(317, y2 + 24, sym("z", "2")) + text(38, y1 + 24, sym("z", "1"));
  },
};
/** Loss of head for each unit of length in the drawing, and the length of pipe that stands for the valve. */
export const FITTING = { slope: 0.17, eq: 96, pipe: 216 };
const fitting: Picture = {
  entries: ["minor-head-loss", "equivalent-pipe-length"], title: "A valve that counts as extra pipe", w: 360, h: 222, still: 0,
  alt: "Above, a pipe with a valve. The line for the total head falls evenly but drops suddenly at the valve. Below, the valve is replaced by a stretch of pipe. The line now falls evenly all the way and ends just as low.",
  caption: "The falling line above each pipe is the total head. At the valve it drops by H_f at once. A piece of straight pipe of length L_eq would take the same head, so on paper it can stand in for the valve. The flow, the speed and the width of the pipe are the same in both. The drop at the valve is drawn as one sharp step.",
  draw() {
    const x = 20, m = x + FITTING.pipe / 2, k = FITTING.slope, H = FITTING.eq * k, end = x + FITTING.pipe, far = end + FITTING.eq;
    const pipe = (a: number, b: number, y: number): string => rect(a, y - 7, b - a, 14, "pp-water") + line(a, y - 7, b, y - 7, "pp-line") + line(a, y + 7, b, y + 7, "pp-line"), y1 = 88, y2 = 188, t1 = 16, t2 = 118, a = m + FITTING.eq;
    return pipe(x, end, y1) + `<path d="M${n(m - 10)} ${y1 - 10}V${y1 + 10}L${n(m + 10)} ${y1 - 10}V${y1 + 10}z" class="pp-block"/>` + text(m, y1 + 27, "valve") + path([[x, t1], [m, t1 + k * (m - x)], [m, t1 + k * (m - x) + H], [end, t1 + k * FITTING.pipe + H]], "pp-b") + text(m + 9, t1 + k * (m - x) + 7, sym("H", "f"), "start")
      + pipe(x, far, y2) + rect(m, y2 - 7, FITTING.eq, 14, "pp-area-b") + path([[x, t2], [far, t2 + k * (far - x)]], "pp-b") + line(m, t2 + k * (m - x), m, y2 - 7, "pp-thin pp-dash") + line(a, t2 + k * (a - x), a, y2 - 7, "pp-thin pp-dash") + span(m, y2 + 15, a, y2 + 15, "") + text(a + 10, y2 + 21, sym("L", "eq"), "start")
      + line(m, t2 + k * (m - x), a + 8, t2 + k * (m - x), "pp-thin pp-dash") + upright(a + 8, t2 + k * (m - x), t2 + k * (a - x), "") + text(a + 16, t2 + k * (m - x) + 10, sym("H", "f"), "start");
  },
};
/** Friction factor from the Colebrook equation, by going round it until it settles. */
export function colebrook(rough: number, Re: number): number { let u = 7; for (let i = 0; i < 60; i++) u = -2 * Math.log10(rough / 3.7 + (2.51 * u) / Re); return 1 / (u * u); }
export const ROUGH = [0.01, 0.001, 0.0001, 0];
const moody: Picture = {
  entries: ["colebrook-equation", "friction-factor-rough-pipe", "haaland-equation", "swamee-jain-friction-factor"], title: "When only the roughness counts", w: 360, h: 232, still: 0,
  alt: "Four curves of the friction factor against the Reynolds number. All fall at first. The rougher the pipe, the higher its curve, and the sooner it becomes level. The curve for a smooth pipe goes on falling.",
  caption: "Each curve is for one roughness k_s compared with the diameter D of the pipe. For fast flow in a wide pipe, far to the right, a rough pipe has a friction factor that no longer changes. The dashed lines are those final values. The rougher the pipe, the sooner it gets there. The shortcut formulas would lie almost on top of these curves. Both scales go up in equal ratios, and the flow is turbulent throughout.",
  draw() {
    const gx = 48, gy = 196, X = (Re: number): number => gx + ((Math.log10(Re) - Math.log10(4000)) / (8 - Math.log10(4000))) * 226, Y = (f: number): number => gy - Math.log(f / 0.005) * 72, cls = ["pp-b", "pp-a", "pp-c", "pp-line"], names = ["0.01", "0.001", "0.0001", "smooth"];
    return axes(gx, gy, 246, 178, "", sym("f")) + text(gx + 118, gy + 32, `${sym("Re")}, on a scale of equal ratios`) + [4, 6, 8].map((p) => line(X(10 ** p), gy, X(10 ** p), gy + 4, "pp-thin") + text(X(10 ** p), gy + 16, `10<tspan dy="-5" font-size="0.75em">${p}</tspan>`, "middle", "pp-small")).join("") + [0.01, 0.02, 0.04].map((f) => line(gx - 4, Y(f), gx, Y(f), "pp-thin") + text(gx - 6, Y(f) + 5, String(f), "end", "pp-small")).join("")
      + ROUGH.map((k, i) => { const f = colebrook(k, 1e8); return (k ? line(gx, Y(colebrook(k, 1e15)), X(1e8), Y(colebrook(k, 1e15)), "pp-thin pp-dash") : "") + path(range(Math.log10(4000), 8, 50).map((q) => [X(10 ** q), Y(colebrook(k, 10 ** q))]), cls[i]!) + text(X(1e8) + 6, Y(f) + 5, names[i]!, "start"); }).join("") + text(X(1e8) + 6, Y(colebrook(0.01, 1e8)) - 15, `${sym("k", "s")}/${sym("D")} =`, "start");
  },
};
export const SPIN = 1.5; // the second speed of the pump as a multiple of the first
/** Head of the pump at flow Q in the drawing's units, at k times the first speed. The shape at the first speed is made up. */
export const pumpHead = (Q: number, k = 1): number => 62 * k * k - 0.0026 * Q * Q;
const affinity: Picture = {
  entries: ["pump-affinity-flow", "pump-affinity-head", "pump-affinity-power"], title: "The same pump, turning one and a half times as fast", w: 360, h: 226, still: 0,
  alt: "Two curves of the head of a pump against its flow. The curve for the higher speed has the same shape but is larger. Arrows join a point on the lower curve to the matching point on the upper one, one and a half times as far across and two and a quarter times as high.",
  caption: "Each curve shows what this pump can give at one speed: the more water it moves, the less head it adds. At 1.5 times the speed each point moves to 1.5 times the flow and 1.5², or 2.25, times the head. The power that the pump needs goes with the flow times the head, the dashed rectangle under each point, as long as the pump is equally efficient at matching points. So it becomes 1.5³, or about 3.4, times as large. These laws are a good guide for centrifugal pumps, but not exact. The arrows link matching points. A real pipe decides which point the pump works at.",
  draw() {
    const gx = 58, gy = 188, end = Math.sqrt(62 / 0.0026) * 0.86, at = (Q: number, k: number): Pt => [gx + Q, gy - pumpHead(Q, k)], a = 100, p = at(a, 1), q = at(a * SPIN, SPIN);
    return axes(gx, gy, 280, 170, sym("Q"), "") + text(gx + 9, 25, "head", "start") + path(range(0, end, 40).map((Q) => at(Q, 1)), "pp-a") + path(range(0, end * SPIN, 40).map((Q) => at(Q, SPIN)), "pp-b") + [0, a * 0.5, a].map((Q) => arrow(...at(Q, 1), ...at(Q * SPIN, SPIN), "pp-line", 8)).join("")
      + path([[gx, p[1]], p, [p[0], gy]], "pp-thin pp-dash") + path([[gx, q[1]], q, [q[0], gy]], "pp-thin pp-dash") + dot(...p, 4.5, "pp-a pp-full") + dot(...q, 4.5, "pp-b pp-full") + text(gx - 7, p[1] + 5, sym("H", "p1"), "end") + text(gx - 7, q[1] + 5, sym("H", "p2"), "end") + text(p[0], gy + 18, sym("Q", "1")) + text(q[0], gy + 18, sym("Q", "2"))
      + text(at(24, 1)[0], at(24, 1)[1] - 8, sym("n", "1")) + text(at(end * SPIN, SPIN)[0] - 4, at(end * SPIN, SPIN)[1] - 14, `${sym("n", "2")} = 1.5${sym("n", "1")}`, "start");
  },
};
const VANE = { x: 208, y: 78, r: 72, step: 24 };
/** Point of the bent jet a distance s along its middle line, from the left edge. */
const bend = (s: number): Pt => { const { x, y, r } = VANE, q = (Math.PI / 2) * r; if (s < x) return [s, y + r]; if (s < x + q) { const a = (s - x) / r; return [x + r * Math.sin(a), y + r * Math.cos(a)]; } return [x + r, y - (s - x - q)]; };
/** Force on the water in units of ρQV, from ρQ(V₂ − V₁), across and up. */
export const PUSH: Pt = [0 - 1, 1 - 0];
const vane: Picture = {
  entries: ["momentum-force-on-flow"], title: "The push that turns a jet of water", w: 360, h: 192, still: 0.4, loop: 4,
  alt: "A jet of water comes in from the left and is turned upwards by a curved plate. Arrows for its velocity before and after are equally long. The force of the plate on the water points up and to the left, with one part to the left and an equal part upwards.",
  caption: "The water keeps its speed, but its direction changes, and that takes a force. Along x the velocity goes from V to 0, so the force F_x on the water points backwards. Upwards the velocity goes from 0 to V, so there is an equal part F_y. The water pushes the plate the other way with the same force. The jet is open to the air, and friction and the weight of the water are left out.",
  draw(t) {
    const { x, y, r, step } = VANE, w = 9, outer = range(0, Math.PI / 2, 24), L = 60, F = 56, len = x + (Math.PI / 2) * r + y, side = (R: number): Pt[] => [[0, y + R], ...outer.map((a): Pt => [x + R * Math.sin(a), y + R * Math.cos(a)]), [x + R, 0]], [cx, cy] = [x + r * Math.SQRT1_2, y + r * Math.SQRT1_2];
    return area([...side(r + w), ...side(r - w).reverse()], "pp-water") + path([[x - 26, y + r + w + 3], ...outer.map((a): Pt => [x + (r + w + 3) * Math.sin(a), y + (r + w + 3) * Math.cos(a)]), [x + r + w + 3, y - 20]], "pp-ground")
      + range(0, 16, 16).map((i) => { const s = i * step + ((t / 4) * 8 * step) % step; return s < len - 4 && s > 4 ? dot(...bend(s), 2.6, "pp-a pp-full") : ""; }).join("")
      + arrow(40, y + r - 26, 40 + L, y + r - 26, "pp-a") + text(30, y + r - 21, sym("V", "1"), "end") + arrow(x + r + 34, y + 12, x + r + 34, y + 12 - L, "pp-a") + text(x + r + 42, y - 14, sym("V", "2"), "start")
      + arrow(cx, cy, cx + F * PUSH[0], cy, "pp-c") + arrow(cx, cy, cx, cy - F * PUSH[1], "pp-c") + arrow(cx, cy, cx + F * PUSH[0], cy - F * PUSH[1], "pp-b") + text(cx - F - 8, cy + 4, sym("F", "x"), "end") + text(cx - 6, cy - F - 6, sym("F", "y"), "end") + text(cx - F - 8, cy - F, sym("F"), "end") + dot(cx, cy, 3, "pp-b pp-full");
  },
};

// ---------- open channels ----------
export const STREAMS = [0.5, 1, 2]; // Froude numbers
const RIPPLE = { c: 11, life: 3 }; // speed of the ripples, and the seconds that each one is shown
const ripples: Picture = {
  entries: ["froude-number", "critical-flow-condition"], title: "Can a ripple travel upstream?", w: 360, h: 240, still: 1.7, loop: 3,
  alt: "Three streams seen from above, each with ripples spreading from one point. In the slowest stream the rings reach upstream of the point. In the middle one they just touch it. In the fastest all are swept downstream.",
  caption: "Something dips into each stream at the dot again and again. The ripples spread at the same speed √(gD) through the water, and the water carries them along at V. Below Fr = 1 they can move upstream. At Fr = 1 they just hold their place: there V² = gD. With V = Q/A and the hydraulic depth D = A/B, that is the same as Q²B/(gA³) = 1. Above 1 no news of the dot gets upstream. All three streams have the same depth. This is the speed of long, low waves, much longer than the depth.",
  draw(t) {
    return STREAMS.map((Fr, i) => {
      const y = i * 80, x = 150, m = y + 39, { c, life } = RIPPLE;
      return box(0, y + 1, 360, 76, "pp-water") + line(0, y + 1, 360, y + 1, "pp-line") + line(0, y + 77, 360, y + 77, "pp-line") + range(0, life - 1, life - 1).map((k) => { const u = (t % 1) + k; return dot(x + Fr * c * u, m, c * u, "pp-ring"); }).join("") + dot(x, m, 3.5, "pp-b pp-full")
        + text(12, y + 21, `${sym("Fr")} = ${Fr}`, "start") + arrow(284, m, 284 + 30 * Fr, m, "pp-a") + text(276, m + 5, sym("V"), "end") + text(352, y + 67, ["subcritical", "critical", "supercritical"][i]!, "end", "pp-small");
    }).join("");
  },
};
/** The book's Example 5.5: 4.4 m³/s for each metre of width. Depths in m, and what goes with them. */
export const FLOW = { q: 4.4, g: 9.81, deep: 2, shallow: 0.837 };
export const headOf = (y: number): number => FLOW.q ** 2 / (2 * FLOW.g * y * y);
export const critical = (FLOW.q ** 2 / FLOW.g) ** (1 / 3);
const GATE = { x: 176, a: 112, b: 196, px: 15 }; // px: how many px a second stand for 1 m/s
const depthAt = (x: number): number => { const u = Math.min(1, Math.max(0, (x - GATE.a) / (GATE.b - GATE.a))), s = u * u * (3 - 2 * u); return FLOW.deep + (FLOW.shallow - FLOW.deep) * s; };
/** Places along the channel of a particle that enters at the left edge, one for each 0.05 s. */
const RUN: number[] = [-20]; while (RUN[RUN.length - 1]! < 380) { const x = RUN[RUN.length - 1]!; RUN.push(x + (FLOW.q / depthAt(x)) * GATE.px * 0.05); }
const gate: Picture = {
  entries: ["specific-energy"], title: "Deep and slow, or shallow and fast", w: 360, h: 206, still: 0.6, loop: 4,
  alt: "Water flows under a gate. Before the gate it is 2 metres deep and slow, behind it less than half as deep and more than twice as fast. A level dashed line above both marks the same specific energy.",
  caption: "The same water passes both sides each second, so where it is shallow it has to be fast. Before the gate most of the specific energy E is depth. Behind it more than half is speed. The two depths have the same E, as long as the gate wastes no energy and the bed is level. Depths, speeds and heads are to scale, for 4.4 m³/s in each metre of width.",
  draw(t) {
    const k = 54, g = 172, Y = (h: number): number => g - h * k, E = FLOW.deep + headOf(FLOW.deep), gap = 1, cols = range(-6, 18, 24).map((i) => { const j = (t + i * 0.8) / 0.05, a = Math.floor(j), x = RUN[a]; return x === undefined || RUN[a + 1] === undefined ? 0 : x + (RUN[a + 1]! - x) * (j - a); });
    const back: Pt[] = range(0, 1, 16).map((u) => [GATE.x + u * 40, Y(gap + (FLOW.shallow - gap) * (1 - (1 - u) ** 2))]);
    return area([[0, g], [0, Y(FLOW.deep)], [GATE.x, Y(FLOW.deep)], [GATE.x, Y(gap)], ...back, [360, Y(FLOW.shallow)], [360, g]], "pp-water") + line(0, Y(FLOW.deep), GATE.x, Y(FLOW.deep), "pp-line") + path([...back, [360, Y(FLOW.shallow)]], "pp-line") + box(GATE.x - 4, 26, 8, Y(gap) - 26) + line(0, g, 360, g, "pp-ground")
      + cols.filter((x) => x > 4 && x < 356).flatMap((x) => [0.18, 0.82].map((f) => dot(x, Y(f * depthAt(x)), 2.3, "pp-a pp-full"))).join("") + line(0, Y(E), 360, Y(E), "pp-b pp-dash") + text(12, Y(E) - 7, sym("E"), "start")
      + upright(56, g, Y(FLOW.deep), sym("y"), -9) + upright(56, Y(FLOW.deep), Y(E), "") + upright(296, g, Y(FLOW.shallow), sym("y")) + upright(296, Y(FLOW.shallow), Y(E), speedHead("V")) + text(64, Y(E) - 7, speedHead("V"), "start") + text(90, g + 22, `${sym("V")} = 2.2 m/s`) + text(270, g + 22, `${sym("V")} = 5.3 m/s`);
  },
};
const energyCurve: Picture = {
  entries: ["specific-energy-rectangular", "critical-depth-rectangular", "minimum-specific-energy"], title: "The least energy that carries the flow", w: 360, h: 232, still: 0.8, loop: 8,
  alt: "Depth against specific energy for one flow in a rectangular channel. The curve comes down from deep water, turns back at the critical depth, and runs out again for shallow water. A dot moves along it while a column shows the depth and the part that belongs to the speed.",
  caption: "The channel is rectangular, and the amount of water per second stays the same. In deep water nearly all of E is the depth y. In shallow water the speed takes the larger part. In between, at the critical depth y_c, E is as small as it can be for this flow. There the part for the speed is exactly half the depth, so this least energy, E_min, is one and a half times y_c. To the right of that point each E belongs to two depths.",
  draw(t) {
    const gx = 40, gy = 200, k = 62, at = (y: number): Pt => [gx + (y + headOf(y)) * k, gy - y * k], y = 1.65 + 0.95 * Math.cos((Math.PI * t) / 4), h = headOf(y), [px, py] = at(y), [cx, cy] = at(critical), x = 258;
    return axes(gx, gy, 204, 178, sym("E"), sym("y")) + line(gx, gy, gx + 164, gy - 164, "pp-thin pp-dash") + text(gx + 118, gy - 130, `${sym("E")} = ${sym("y")}`, "end") + path(range(0.665, 2.65, 80).map(at), "pp-a") + line(gx, cy, cx, cy, "pp-c pp-dash") + line(cx, cy, cx, gy, "pp-c pp-dash") + text(gx - 6, cy + 5, sym("y", "c"), "end") + dot(px, py, 5.5, "pp-b pp-full")
      + rect(x, gy - y * k, 26, y * k, "pp-area") + rect(x, gy - (y + h) * k, 26, h * k, "pp-area-b") + box(x, gy - (y + h) * k, 26, (y + h) * k, "pp-frame") + line(x, gy - y * k, x + 26, gy - y * k, "pp-line") + text(x + 32, gy - (y * k) / 2 + 5, sym("y"), "start") + text(x + 32, gy - (y + h / 2) * k + 5, `${sym("q")}²/2${sym("gy")}²`, "start") + text(x + 13, gy - (y + h) * k - 7, sym("E"));
  },
};
/** Two rectangular channels with the same area of flow: width and depth. */
export const SHAPES = [{ b: 100, y: 50 }, { b: 250, y: 20 }];
export const radius = ({ b, y }: { b: number; y: number }): number => (b * y) / (b + 2 * y);
const wetted: Picture = {
  entries: ["hydraulic-radius", "manning-equation"], title: "The same area, with less bed to rub on", w: 360, h: 218, still: 0,
  alt: "Two channels with the same area of water, one compact and one wide and shallow. Beside each, its wet edge is laid out flat and the same water is spread over it. The compact channel has a shorter edge, so the water stands deeper on it.",
  caption: "The thick line is the wetted perimeter P, where the water rubs on the channel. Lay it out flat and spread the same area A over it: the height that you get is the hydraulic radius R. By the Manning equation, with the same slope and roughness, the shallow channel carries only 78% of what the compact one does, although the areas are equal.",
  draw() {
    const one = (s: { b: number; y: number }, x: number, y: number, u: number, v: number): string => { const P = s.b + 2 * s.y, R = radius(s); return rect(x, y - s.y, s.b, s.y, "pp-water") + line(x, y - s.y, x + s.b, y - s.y, "pp-thin") + path([[x, y - s.y], [x, y], [x + s.b, y], [x + s.b, y - s.y]], "pp-b pp-thick") + text(x + s.b / 2, y - s.y / 2 + 5, sym("A")) + rect(u, v - R, P, R, "pp-water") + box(u, v - R, P, R, "pp-frame") + line(u, v, u + P, v, "pp-b pp-thick") + text(u + P / 2, v - R / 2 + 5, sym("A")) + text(u + P / 2, v + 18, sym("P")) + upright(u - 8, v, v - R, sym("R"), -7); };
    return one(SHAPES[0]!, 12, 70, 150, 70) + line(8, 102, 352, 102, "pp-thin") + one(SHAPES[1]!, 40, 140, 40, 192);
  },
};
/** A stretch of channel, in m: height of the bed at both ends, depth at the first, and the head lost. The depth between follows from the energy equation, for the flow of FLOW. */
export const REACH = { z1: 0.95, z2: 0.35, y1: 1.5, loss: 0.45 };
export function depthFor(E: number): number { let a = critical, b = E; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (m + headOf(m) > E) b = m; else a = m; } return a; }
export const REACH_E = REACH.z1 + REACH.y1 + headOf(REACH.y1);
const channel: Picture = {
  entries: ["channel-energy-equation"], title: "The energy line above a stream", w: 360, h: 232, still: 0,
  alt: "Side view of a stream on a sloping bed. At two places the height of the bed, the depth and a short length for the speed are stacked up. Their tops lie on a dashed line that falls by h L from the first place to the second.",
  caption: "At each place three lengths are added: the height z of the bed, the depth y and the velocity head V²/2g. Their top is the energy line. It falls by the head h_L that friction takes. In this slow, deep stream the bed falls by more than that, so the water gets deeper and slower. The loss is spread evenly along the stream. Heights are to one scale, but the stream is drawn far too short.",
  draw() {
    const g = 210, k = 56, x0 = 60, x1 = 262, Y = (h: number): number => g - h * k, u = (x: number): number => (x - x0) / (x1 - x0), z = (x: number): number => REACH.z1 + (REACH.z2 - REACH.z1) * u(x), e = (x: number): number => REACH_E - REACH.loss * u(x), xs = range(8, 304, 40), y = (x: number): number => depthFor(e(x) - z(x));
    const stack = (x: number, i: string): string => upright(x, g, Y(z(x)), sym("z", i)) + upright(x, Y(z(x)), Y(z(x) + y(x)), sym("y", i)) + upright(x, Y(z(x) + y(x)), Y(e(x)), "") + text(x + 7, (Y(z(x) + y(x)) + Y(e(x))) / 2 + 5, speedHead("V", i), "start");
    return area([...xs.map((x): Pt => [x, Y(z(x))]), ...xs.map((x): Pt => [x, Y(z(x) + y(x))]).reverse()], "pp-water") + path(xs.map((x) => [x, Y(z(x) + y(x))]), "pp-a") + path(xs.map((x) => [x, Y(z(x))]), "pp-ground") + line(8, g, 352, g, "pp-thin pp-dash") + path([[8, Y(e(8))], [x1, Y(e(x1))]], "pp-b pp-dash") + line(x0, Y(REACH_E), 340, Y(REACH_E), "pp-thin pp-dash")
      + stack(x0, "1") + stack(x1, "2") + upright(316, Y(REACH_E), Y(e(x1)), sym("h", "L")) + line(x1, Y(e(x1)), 322, Y(e(x1)), "pp-thin pp-dash") + arrow(136, Y(z(136) + 0.75), 186, Y(z(186) + 0.75), "pp-a");
  },
};

// ---------- water in the ground ----------
export const SAND = [{ x: 24, L: 176 }, { x: 248, L: 88 }]; // the same fall of the head over a length and over half of it
const sand: Picture = {
  entries: ["darcys-law"], title: "Half as far, twice the flow", w: 360, h: 220, still: 0,
  alt: "Two boxes of the same sand with water seeping through from left to right, the second half as long. Open tubes show the water level falling in a straight line from h 1 to h 2 in both. The arrow for the flow is twice as long in the short box.",
  caption: "The open tubes show the head h at each place. It falls evenly along the sand, and water seeps towards the lower head. Both boxes hold the same sand, full of water, with the same heads at their ends. In the short box the head falls twice as steeply, so twice as much water crosses each square metre in the same time.",
  draw() {
    const top = 34, fall = 60, g = 128, h = 36;
    return SAND.map(({ x, L }, i) => {
      const tubes = range(0, 1, i ? 2 : 4).map((u) => { const a = x + 8 + u * (L - 16), y = top + u * fall; return rect(a - 4, y, 8, g - y, "pp-water") + path([[a - 4, 20], [a - 4, g]], "pp-line") + path([[a + 4, 20], [a + 4, g]], "pp-line") + line(a - 4, y, a + 4, y, "pp-line"); }).join("");
      const grains = range(0, L / 11 - 1, L / 11 - 1).flatMap((j) => [0, 1, 2].map((r) => dot(x + 4 + j * 11 + (r % 2) * 5, g + 7 + r * 11, 2.2, "pp-block"))).join(""), q = 30 * (SAND[0]!.L / L), m = x + L / 2;
      return rect(x, g, L, h, "pp-water") + grains + box(x, g, L, h, "pp-frame") + tubes + line(x + 8, top, x + L - 8, top + fall, "pp-b pp-dash") + arrow(m - q / 2, g + h / 2, m + q / 2, g + h / 2, "pp-a pp-thick", 11) + text(m, g + h + 18, i ? `2${sym("q")}` : sym("q")) + text(x + 8, 13, sym("h", "1")) + text(x + L - 8, 13, sym("h", "2")) + span(x, g + h + 28, x + L, g + h + 28, i ? `½${sym("L")}` : sym("L"));
    }).join("");
  },
};
/** Heads round a well, in the drawing's units: r and the head at the outer point, and the rise for each unit of ln r. */
export const WELL = { r1: 35, r2: 140, h2: 132, rise: 22, bore: 5 };
export const headConfined = (r: number): number => WELL.h2 + WELL.rise * Math.log(r / WELL.r2);
/** The same for a water table: its square changes evenly with ln r. */
export const TABLE = { h2: 130, h1: 100 };
export const headTable = (r: number): number => Math.sqrt(TABLE.h2 ** 2 + ((TABLE.h2 ** 2 - TABLE.h1 ** 2) / Math.log(WELL.r2 / WELL.r1)) * Math.log(r / WELL.r2));
/** Both sides of a curve that is the same round the well at cx. */
const round = (cx: number, end: number, y: (r: number) => number): Pt[] => { const rs = range(0, 1, 40).map((u) => WELL.bore * (end / WELL.bore) ** u); return [...rs.map((r): Pt => [cx - r, y(r)]).reverse(), ...rs.map((r): Pt => [cx + r, y(r)])]; };
const casing = (x: number, top: number, end: number, w: number): string => path([[x - w, top], [x - w, end]], "pp-line") + path([[x + w, top], [x + w, end]], "pp-line");
const confined: Picture = {
  entries: ["well-flow-confined"], title: "Water levels round a pumped well", w: 360, h: 236, still: 0,
  alt: "Section through the ground with a pumped well and three observation wells on the right, each twice as far away as the one before. Water stands higher in each, by equal steps. A dashed curve through the levels dips steeply towards the pumped well.",
  caption: "The observation wells stand at r₁, 2r₁ and 4r₁. From each to the next the level rises by the same step, which is why the formula has the logarithm of r₂/r₁. The water has to pass through ever smaller rings of ground near the well, so the head falls most steeply there. The layer lies under watertight clay, is full of water and is the same everywhere. The well has been pumped steadily for a long time.",
  draw() {
    const cx = 128, g = 222, base = g - 34, clay = base - 22, Y = (r: number): number => g - 22 - headConfined(r), rs = [WELL.r1, 2 * WELL.r1, WELL.r2], top = 40, end = 350 - cx, all = round(cx, end, Y).filter(([x]) => x >= 8);
    const tube = (x: number, w: number, y: number): string => rect(x - w, top, 2 * w, g - top, "pp-nut") + rect(x - w, y, 2 * w, g - y, "pp-water") + casing(x, top, base, w) + line(x - w, y, x + w, y, "pp-line");
    return rect(0, base, 360, 34, "pp-water") + box(0, clay, 360, 22) + text(24, clay + 16, "clay") + line(0, top + 8, 360, top + 8, "pp-ground") + line(0, g, 360, g, "pp-ground") + tube(cx, WELL.bore, Y(WELL.bore)) + rs.map((r) => tube(cx + r, 3, Y(r))).join("") + path(all, "pp-b pp-dash")
      + arrow(cx, top, cx, 12, "pp-a") + text(cx - 9, 24, sym("Q"), "end") + rs.map((r, i) => text(cx + r, 34, [sym("r", "1"), `2${sym("r", "1")}`, `4${sym("r", "1")}`][i]!)).join("") + [40, 86].map((x) => arrow(x, base + 18, x + 26, base + 18, "pp-a", 8)).join("") + [260, 330].map((x) => arrow(x, base + 18, x - 26, base + 18, "pp-a", 8)).join("")
      + rs.slice(0, 2).map((r, i) => line(cx + r, Y(r), cx + rs[i + 1]! + 13, Y(r), "pp-thin pp-dash") + line(cx + rs[i + 1]! + 10, Y(r), cx + rs[i + 1]! + 10, Y(rs[i + 1]!), "pp-c pp-thick")).join("") + text(cx + 2 * WELL.r1 + 18, (Y(rs[0]!) + Y(rs[1]!)) / 2 + 12, "step", "start", "pp-small") + text(cx + WELL.r2 + 18, (Y(rs[1]!) + Y(rs[2]!)) / 2 + 12, "step", "start", "pp-small");
  },
};
const unconfined: Picture = {
  entries: ["well-flow-unconfined"], title: "A water table that dips to a well", w: 360, h: 214, still: 0,
  alt: "Section through the ground with a pumped well. The wet ground reaches up to a curved water table that dips towards the well from both sides. Its heights h 1 and h 2 above the base are marked at the distances r 1 and r 2.",
  caption: "Nothing seals the ground from above here, so pumping lowers the water table itself. Near the well the wet layer is thinner, and the water has less room to pass, so the table has to slope even more than under a watertight layer. Each h is measured from the base. The curve follows the formula, which takes the flow as nearly level. That is less good right at the well. The ground is the same everywhere, and the well has been pumped steadily for a long time.",
  draw() {
    const cx = 120, g = 182, Y = (r: number): number => g - headTable(r), end = 350 - cx, all = round(cx, end, Y).filter(([x]) => x >= 0), top = 24, x1 = cx + WELL.r1, x2 = cx + WELL.r2;
    return area([[all[0]![0], g], ...all, [all[all.length - 1]![0], g]], "pp-water") + line(0, top + 8, 360, top + 8, "pp-ground") + line(0, g, 360, g, "pp-ground") + rect(cx - 5, top, 10, g - top, "pp-nut") + rect(cx - 5, Y(5), 10, g - Y(5), "pp-water") + casing(cx, top, g, 5) + path(all, "pp-a") + arrow(cx, top, cx, 4, "pp-a") + text(cx - 9, 19, sym("Q"), "end")
      + upright(x1, g, Y(WELL.r1), sym("h", "1")) + upright(x2, g, Y(WELL.r2), sym("h", "2")) + arrow(330, 120, 300, 121, "pp-a") + arrow(30, 120, 60, 121, "pp-a") + arrow(cx, g + 10, x1, g + 10, "pp-line", 7) + arrow(cx, g + 22, x2, g + 22, "pp-line", 7) + line(cx, g + 4, cx, g + 26, "pp-line") + text(x1 + 6, g + 16, sym("r", "1"), "start") + text(x2 + 6, g + 27, sym("r", "2"), "start") + text(64, 52, "dry", "middle", "pp-small");
  },
};
/** The well function W(u), exactly: the series of theis-well-function carried on until its terms vanish. */
export function wellFunction(u: number): number { if (u > 12) return 0; let s = -0.5772156649 - Math.log(u), term = -1; for (let k = 1; k < 80; k++) { term *= -u / k; s += term / k; } return Math.max(0, s); }
export const CONE = { size: 60, depth: 17, ghosts: [1, 4, 16], u: 0.25 }; // size: √(4T/S) in the drawing for one unit of time
export const drawdown = (r: number, t: number): number => CONE.depth * wellFunction((r / CONE.size) ** 2 / t);
const cone: Picture = {
  entries: ["theis-drawdown", "theis-variable", "theis-well-function"], title: "The dip round a well that starts to pump", w: 360, h: 206, still: 6, loop: 6,
  alt: "A level line for the head before pumping, with a dip that grows deeper and wider round a well. Dots mark the same small drop on the curves for three moments: at the distance r after the time t, at 2r after 4t and at 4r after 16t.",
  caption: "When the pump starts, the head drops first at the well, and the dip spreads outwards. The drawdown s, the depth of the dip at each place, is Q/(4πT) times the well function W, which depends only on u. The thin curves show the dip at the earlier times t and 4t, and the dots mark where s has reached one fixed value. The marks on the right give the distance of the dots from the well, and the marks on the left the time since the pump started. Twice as far takes four times the time, because only r²/t counts in u. The dip grows ever more slowly, but does not stop. The pump draws at a steady rate, and the layer lies under a watertight one, is the same everywhere and has no edge nearby.",
  draw(t) {
    const cx = 180, top = 44, now = Math.max(0.02, (16 * t) / 6), at = (T: number): Pt[] => { const rs = range(0, 1, 50).map((u) => WELL.bore * (176 / WELL.bore) ** u); return [...rs.map((r): Pt => [cx - r, top + drawdown(r, T)]).reverse(), ...rs.map((r): Pt => [cx + r, top + drawdown(r, T)])]; }, rd = (T: number): number => CONE.size * Math.sqrt(CONE.u * T), s = CONE.depth * wellFunction(CONE.u), pts = at(now);
    return area([[cx - 176, top], ...pts, [cx + 176, top]], "pp-area") + line(6, top, 354, top, "pp-line pp-dash") + CONE.ghosts.filter((T) => T <= now + 1e-6).map((T) => path(at(T), "pp-thin") + [-1, 1].map((d) => dot(cx + d * rd(T), top + s, 2.6, "pp-b pp-full")).join("")).join("") + path(pts, "pp-a") + casing(cx, 24, 196, WELL.bore) + arrow(cx, 24, cx, 4, "pp-b") + text(cx - 9, 19, sym("Q"), "end")
      + [-1, 1].map((d) => (rd(now) > 6 ? dot(cx + d * rd(now), top + s, 5, "pp-b pp-full") : "")).join("") + CONE.ghosts.map((T, i) => line(cx + rd(T), top - 5, cx + rd(T), top + 5, "pp-line") + text(cx + rd(T), top - 11, [sym("r"), `2${sym("r")}`, `4${sym("r")}`][i]!) + line(cx - rd(T), top - 5, cx - rd(T), top + 5, "pp-line") + text(cx - rd(T), top - 11, [sym("t"), `4${sym("t")}`, `16${sym("t")}`][i]!)).join("")
      + (rd(now) > 6 ? text(cx + rd(now) + 8, top + s + 16, `same ${sym("s")}`, "start") : "");
  },
};

// ---------- heat through walls ----------
/** Layers of a wall: thickness and conductivity in the drawing's units, for an area of 1. */
export const LAYERS = [{ L: 40, k: 40 }, { L: 75, k: 15 }, { L: 30, k: 30 }];
const layers: Picture = {
  entries: ["thermal-resistances-in-series", "thermal-resistance", "thermal-resistance-wall"], title: "The best insulator takes the largest drop", w: 360, h: 210, still: 0,
  alt: "A wall of three layers between a warm and a cold side. The line of the temperature falls a little in the first and the last layer and steeply in the middle one. Beside it the three resistances are stacked, and each is as tall as the drop in its layer.",
  caption: "The same heat flow passes through all three layers. In each layer the temperature falls in proportion to its thermal resistance, so the stack of R₁, R₂ and R₃ on the right matches the steps of the line. The middle layer, the insulation, has five times the resistance of each of the others. Layer 1 is thicker than layer 3 but conducts better by the same factor, so those two have the same resistance. The temperatures no longer change with time.",
  draw() {
    const top = 34, u = 18, x0 = 62, bottom = 176; let x = x0, y = top, s = "", stack = "";
    const pts: Pt[] = [[x, y]];
    LAYERS.forEach(({ L, k }, i) => { const R = L / k, cls = ["pp-block", "pp-nut", "pp-block"][i]!; s += rect(x, 16, L, bottom - 16, cls) + text(x + L / 2, bottom + 18, `${i + 1}`); stack += rect(286, y, 28, R * u, i === 1 ? "pp-area-b" : "pp-area") + box(286, y, 28, R * u, "pp-frame") + text(322, y + (R * u) / 2 + 5, sym("R", String(i + 1)), "start"); x += L; y += R * u; pts.push([x, y]); });
    return s + pts.map(([a, b]) => line(a, b, 286, b, "pp-thin pp-dash")).join("") + stack + line(20, top, x0, top, "pp-b") + path(pts, "pp-b") + line(x, y, 262, y, "pp-b") + text(28, top - 9, sym("T", "1")) + text(250, y + 20, sym("T", "2")) + arrow(14, 122, 54, 122, "pp-a") + text(30, 112, Qd) + arrow(x + 8, 122, x + 48, 122, "pp-a") + text(x + 26, 112, Qd);
  },
};
/** 1/h of the first film, Δr/k of the wall, 1/h of the second film, as shares of the whole drop. The films are drawn as thick as they are resistant. */
export const FILMS = { h1: 5, wall: 20, h2: 2.5 }; // h₁, k/Δr and h₂ in the drawing's units
const films: Picture = {
  entries: ["overall-heat-transfer-coefficient", "convection-resistance", "newtons-law-of-cooling"], title: "Two films hold back more than the wall", w: 360, h: 216, still: 0,
  alt: "The temperature from a hot fluid through a thin wall into a cooler fluid. It drops in a thin layer of fluid at each face of the wall, and only a little in the wall itself. The larger drop is on the side where h is smaller.",
  caption: "The heat meets three resistances: a thin film of fluid, the wall, and a second film. Each takes a share of the temperature difference in proportion to its resistance. Here the wall conducts well, so the two films take most of it. Where h is half as large, the drop is twice as large. Real films have no sharp edge, so this is a simple picture of them.",
  draw() {
    const x = [98, 134, 162, 234], r = [1 / FILMS.h1, 1 / FILMS.wall, 1 / FILMS.h2], all = r[0]! + r[1]! + r[2]!, top = 40, u = 110 / all, y = [top, top + r[0]! * u, top + (r[0]! + r[1]!) * u, top + 110], g = 174;
    return rect(8, 14, x[0]! - 8, g - 14, "pp-area-b") + rect(x[0]!, 14, x[1]! - x[0]!, g - 14, "pp-glass") + rect(x[1]!, 14, x[2]! - x[1]!, g - 14, "pp-block") + rect(x[2]!, 14, x[3]! - x[2]!, g - 14, "pp-glass") + rect(x[3]!, 14, 352 - x[3]!, g - 14, "pp-area") + line(x[0]!, 14, x[0]!, g, "pp-thin pp-dash") + line(x[3]!, 14, x[3]!, g, "pp-thin pp-dash")
      + path([[8, y[0]!], ...x.map((a, i): Pt => [a, y[i]!]), [352, y[3]!]], "pp-b") + text((x[0]! + x[1]!) / 2 - 3, g + 20, `1/${sym("h", "1")}`) + text((x[1]! + x[2]!) / 2, g + 36, `${D}${sym("r")}/${sym("k")}`) + text((x[2]! + x[3]!) / 2, g + 20, `1/${sym("h", "2")}`) + text(50, g + 20, "hot fluid", "middle", "pp-small") + text(296, g + 20, "cooler fluid", "middle", "pp-small")
      + text(x[2]! + 7, y[2]! - 9, sym("T", "w"), "start") + text(330, y[3]! - 9, sym("T", INF)) + arrow(248, 74, 298, 74, "pp-a") + text(306, 79, `${Qd}/${sym("A")}`, "start") + line(x[2]!, y[2]!, x[3]! + 14, y[2]!, "pp-thin pp-dash") + upright(x[3]! + 12, y[2]!, y[3]!, "", 9);
  },
};
export const PIPE = { ri: 22, ro: 88 };
/** Radius at which a share f of the temperature drop has been used up. */
export const ringAt = (f: number): number => PIPE.ri * (PIPE.ro / PIPE.ri) ** f;
const lagging: Picture = {
  entries: ["conduction-cylinder"], title: "The first layers round a pipe count most", w: 360, h: 208, still: 0,
  alt: "Left, the end of a pipe with thick insulation. Rings of equal steps in temperature lie close together near the pipe and far apart further out. Right, the temperature against the radius falls steeply at first and then less and less.",
  caption: "Each ring on the left is one equal step cooler than the one inside it. Near the pipe the heat has to squeeze through a small area, so the temperature falls fast. Further out it spreads over a larger area, and the rings lie further apart. In a flat wall the fall would be even, like the dashed line. One material is used throughout, and the temperatures no longer change with time.",
  draw() {
    const cx = 98, cy = 104, gx = 226, gy = 176, px = 1.28, X = (r: number): number => gx + 18 + (r - PIPE.ri) * px, Y = (f: number): number => gy - 126 * (1 - f) - 10, fs = [0.25, 0.5, 0.75];
    return dot(cx, cy, PIPE.ro, "pp-block") + fs.map((f) => dot(cx, cy, ringAt(f), "pp-ring")).join("") + dot(cx, cy, PIPE.ri, "pp-nut") + arrow(cx, cy, cx + PIPE.ri * Math.cos(2.2), cy - PIPE.ri * Math.sin(2.2), "pp-line", 7) + arrow(cx, cy, cx + PIPE.ro * Math.cos(-0.7), cy - PIPE.ro * Math.sin(-0.7), "pp-line", 7) + text(cx - 5, cy + 16, sym("r", "i")) + text(cx + 44, cy + 64, sym("r", "o"), "middle", "pp-on")
      + [0.1, 1.67, 3.24].map((a) => arrow(cx + 28 * Math.cos(a), cy - 28 * Math.sin(a), cx + 58 * Math.cos(a), cy - 58 * Math.sin(a), "pp-b", 8)).join("") + axes(gx, gy, 126, 160, "", sym("T")) + path(range(0, 1, 40).map((f) => [X(ringAt(f)), Y(f)]), "pp-b") + line(X(PIPE.ri), Y(0), X(PIPE.ro), Y(1), "pp-line pp-dash") + [0, ...fs, 1].map((f) => dot(X(ringAt(f)), Y(f), 3, "pp-a pp-full")).join("")
      + [PIPE.ri, PIPE.ro].map((r) => line(X(r), gy, X(r), gy + 5, "pp-line")).join("") + text(X(PIPE.ri), gy + 20, sym("r", "i")) + text(X(PIPE.ro), gy + 20, sym("r", "o")) + text(X(PIPE.ri) + 46, gy + 20, "radius", "middle", "pp-small");
  },
};
const heated: Picture = {
  entries: ["wall-with-heat-source", "fourier-law"], title: "The steeper the fall, the more heat flows", w: 360, h: 218, still: 0,
  alt: "The temperature across a wall that is warmed evenly inside. It is highest in the middle and falls along a curve to the same value at both faces. Below it, arrows for the heat flow point outwards both ways and grow longer towards the faces.",
  caption: "Heat is produced evenly in the whole wall and leaves through the two faces. In the middle the temperature line is level, so no heat flows there. Towards each face more and more heat has to pass, and the line gets steeper in proportion: that is Fourier's law. Each face lets out half of the heat. Both faces are kept at the temperature T_W, and nothing changes with time.",
  draw() {
    const x0 = 70, L = 220, y = 108, peak = 78, T = (u: number): number => y - 4 * peak * u * (1 - u), row = 160, q = (u: number): number => 90 * (u - 0.5);
    return rect(x0, 14, L, 172, "pp-block") + line(24, y, 336, y, "pp-thin pp-dash") + path(range(0, 1, 50).map((u) => [x0 + u * L, T(u)]), "pp-b") + upright(x0 + L / 2, y, T(0.5), `${sym("α")}${sym("L")}²/8${sym("k")}`) + text(x0 - 10, y - 8, sym("T", "W"), "end") + text(x0 + L + 10, y - 8, sym("T", "W"), "start")
      + [0.08, 0.27, 0.73, 0.92].map((u) => arrow(x0 + u * L, row, x0 + u * L + q(u), row, "pp-a")).join("") + dot(x0 + L / 2, row, 3.5, "pp-a pp-full") + [0.27, 0.73].map((u) => { const s = 4 * peak * (1 - 2 * u) / L, d = 20; return line(x0 + u * L - d, T(u) + s * d, x0 + u * L + d, T(u) - s * d, "pp-line"); }).join("") + text(x0 + L / 2, row - 18, sym("q&#775;")) + span(x0, 198, x0 + L, 198, "") + text(x0 + L + 10, 203, sym("L"), "start") + text(34, 24, sym("T"));
  },
};
/** Temperature above the fluid, as a share of its first value, at x from the middle (1 at the face) of a wide slab that starts out equally warm all through. Fo is kt/(ρcL²), with L half the thickness. */
export function cooling(Bi: number, x: number, Fo: number): number {
  let s = 0;
  for (let k = 0; k < 40; k++) { let a = k * Math.PI, b = a + Math.PI / 2; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (m * Math.sin(m) > Bi * Math.cos(m) === (k % 2 === 0)) b = m; else a = m; } const z = (a + b) / 2; s += ((4 * Math.sin(z)) / (2 * z + Math.sin(2 * z))) * Math.exp(-z * z * Fo) * Math.cos(z * x); }
  return s;
}
export const BLOCKS = [0.1, 10]; // Biot numbers
/** When the middle has come down to a share m of its first temperature. */
const whenAt = (Bi: number, m: number): number => { let a = 0, b = 100; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (cooling(Bi, 0, c) > m) a = c; else b = c; } return a; };
const biot: Picture = {
  entries: ["biot-number"], title: "Cooling all at once, or from the outside in", w: 360, h: 214, still: 0,
  alt: "Temperature across two slabs that cool in a fluid, each at two later moments. With a Biot number of 0.1 the lines are almost level. With a Biot number of 10 the faces are already nearly as cool as the fluid while the middle is still hot.",
  caption: "Both slabs start equally hot all through and are then cooled on both faces. The lines show the temperature inside when the middle has lost a quarter and a half of its lead over the fluid. With a small Biot number heat gets to the faces more easily than it leaves them, so the slab has nearly one temperature. With a large one the faces cool first. Here L is half the thickness.",
  draw() {
    const g = 168, H = 124, a = 56;
    return BLOCKS.map((Bi, i) => { const cx = 94 + i * 176; return rect(cx - a, 26, 2 * a, g - 26, "pp-block") + line(cx - a - 22, g, cx + a + 22, g, "pp-a pp-dash") + line(cx - a, g - H, cx + a, g - H, "pp-line pp-dash") + [0.75, 0.5].map((m, j) => { const Fo = whenAt(Bi, m); return path(range(-1, 1, 40).map((x) => [cx + x * a, g - H * cooling(Bi, x, Fo)]), j ? "pp-a" : "pp-b"); }).join("") + text(cx, 17, `${sym("Bi")} = ${Bi}`) + line(cx, g - 6, cx, g + 6, "pp-line") + span(cx, g + 14, cx + a, g + 14, sym("L")) + (i ? "" : text(cx, g - H - 5, "at the start", "middle", "pp-small") + text(cx, g - H * 0.75 + 16, "earlier", "middle", "pp-small") + text(cx, g - H * 0.5 + 16, "later", "middle", "pp-small")); }).join("") + text(14, g + 20, sym("T", INF), "start");
  },
};

// ---------- fins and cooling ----------
export const FIN = { mL: [2, 0.5] }; // √(hP/(kA)) L for a poor conductor and for one that conducts 16 times as well
export const finAt = (mL: number, u: number): number => Math.cosh(mL * (1 - u)) / Math.cosh(mL);
const fin: Picture = {
  entries: ["fin-temperature", "fin-equation"], title: "Heat leaks out all along a fin", w: 360, h: 232, still: 0,
  alt: "A thin fin sticks out of a hot wall. Arrows of heat leave its sides, long near the wall and short near the end. Above it the temperature falls along the fin, steeply at first. A second line, for a fin that conducts better, falls much less.",
  caption: "Heat runs along the fin and leaks out through its sides on the way. Each arrow is as long as the fin is warmer than the fluid at that place. Less and less heat is left to run on, so the temperature line gets flatter towards the end. The dashed line is for the same fin made of a material that conducts 16 times as well. The heat through the end of the fin is left out, which is only rough for a fin as short as this. Nothing changes with time.",
  draw() {
    const x0 = 58, L = 260, g = 122, H = 92, y = 188, w = 8, m = FIN.mL[0]!, curve = (k: number): Pt[] => range(0, 1, 40).map((u) => [x0 + u * L, g - H * finAt(k, u)]);
    return rect(8, 14, x0 - 8, 204, "pp-block") + axes(x0, g, L + 34, 110, sym("x"), "") + text(x0 + 9, 21, sym("T"), "start") + path(curve(FIN.mL[1]!), "pp-c pp-dash") + path(curve(m), "pp-b") + text(x0 - 8, g - H + 5, sym("T", "0"), "end") + text(x0 - 8, g + 5, sym("T", INF), "end")
      + rect(x0, y - w, L, 2 * w, "pp-block") + range(0.04, 0.96, 9).map((u) => { const d = 30 * finAt(m, u), x = x0 + u * L; return arrow(x, y - w - 1, x, y - w - 1 - d, "pp-b", 7) + arrow(x, y + w + 1, x, y + w + 1 + d, "pp-b", 7); }).join("") + arrow(26, y, x0 + 24, y, "pp-a pp-thick", 11) + text(x0 + L - 4, g - H * finAt(FIN.mL[1]!, 1) + 21, `16${sym("k")}`, "end") + text(x0 + L - 4, g - H * finAt(m, 1) - 8, sym("k"), "end") + line(x0 + L, y + w + 4, x0 + L, y + w + 14, "pp-thin") + text(x0 + L, 226, sym("L"));
  },
};
export const FINS = [0.5, 1, 2, 4]; // √(hP/(kA)) L
const longer: Picture = {
  entries: ["fin-heat-flow"], title: "When a longer fin stops helping", w: 360, h: 206, still: 0,
  alt: "Four fins on a wall, each twice as long as the one above. Bars show the heat that each removes. The second removes much more than the first, but the longest hardly more than the one half its length.",
  caption: "Each fin is twice as long as the one above it and otherwise the same. The bars show the heat it draws from the wall, as a share of what an endless fin would draw. Doubling the shortest fin helps a lot. Doubling the third adds less than 4%, because its outer half is already much cooler than the wall and gives off little. The heat through the end of each fin is left out, so the values for the short fins are only rough.",
  draw() {
    const x0 = 30, k = 46, b = 246, W = 92;
    return rect(8, 28, x0 - 8, 168, "pp-block") + line(b + W, 28, b + W, 196, "pp-line pp-dash") + text(b + W / 2, 18, `heat ${Qd}`) + text(x0 + 92, 18, "fin of length " + sym("L")) + FINS.map((m, i) => { const y = 52 + i * 40; return rect(x0, y - 5, m * k, 10, "pp-block") + rect(b, y - 11, W * Math.tanh(m), 22, "pp-area-b") + box(b, y - 11, W * Math.tanh(m), 22, "pp-frame") + text(b + 8, y + 5, `${(100 * Math.tanh(m)).toFixed(m > 3 ? 1 : 0)}%`, "start"); }).join("");
  },
};
export const TAU = [1.2, 2.4]; // seconds, for a ball and for one twice as wide
const lumps: Picture = {
  entries: ["lumped-cooling", "lumped-cooling-time-constant"], title: "A ball twice as wide takes twice as long", w: 360, h: 222, still: 1.2, loop: 6,
  alt: "Two hot balls of the same material, one twice as wide as the other, cool in the same fluid. Two curves fall towards the temperature of the fluid. The large ball needs twice the time to come equally close.",
  caption: "The solid curve is the small ball and the dashed curve the large one, and the bar beside each ball shows how much warmer than the fluid it still is. Each curve is steep while the ball is much hotter than the fluid, and then flattens. After the time constant τ, 37% of the first difference is left. The large ball has 8 times the volume but only 4 times the surface, so its τ is twice as long. This is for the same material and the same h, and for balls so small or so well conducting that each has one temperature all through.",
  draw(t) {
    const gx = 122, gy = 186, H = 136, px = 34, at = (s: number, k: number): Pt => [gx + s * px, gy - H * Math.exp(-s / TAU[k]!)], cls = ["pp-b", "pp-a pp-dash"], y = gy - H / Math.E, T = (k: number): number => 60 * Math.exp(-t / TAU[k]!);
    const ball = (cy: number, r: number, k: number, x: number): string => dot(44, cy, r, "pp-block") + box(x, cy - 30, 9, 60, "pp-frame") + rect(x, cy + 30 - T(k), 9, T(k), "pp-area-b") + line(x - 3, cy + 30 - T(k), x + 12, cy + 30 - T(k), "pp-line");
    return ball(58, 15, 0, 81) + ball(150, 30, 1, 81) + text(44, 30, "small") + text(44, 108, "large") + axes(gx, gy, 230, 166, sym("t"), "") + text(gx + 9, 26, sym("T"), "start") + text(gx - 6, gy + 5, sym("T", INF), "end") + line(gx, y, gx + TAU[1]! * px, y, "pp-thin pp-dash") + text(gx + TAU[1]! * px + 12, y - 4, "37% left", "start", "pp-small")
      + TAU.map((s) => line(gx + s * px, y, gx + s * px, gy + 5, "pp-thin pp-dash")).join("") + text(gx + TAU[0]! * px, gy + 20, sym("τ")) + text(gx + TAU[1]! * px, gy + 20, `2${sym("τ")}`) + [1, 0].map((k) => path(range(0, 6, 50).map((s) => at(s, k)), cls[k]!) + dot(...at(t, k), 5.5, `${cls[k]!.split(" ")[0]} pp-full`)).join("");
  },
};

// ---------- heat exchangers ----------
/** Counterflow: inlet temperatures of streams a and b in the drawing's degrees, W_a/W_b, and N = h₀πDL/W_a. */
export const EXCHANGE = { a: 100, b: 10, ratio: 0.5, N: 1.6 };
export const effectiveness = (N: number, w = EXCHANGE.ratio): number => { const e = Math.exp(-N * (1 - w)); return (1 - e) / (1 - w * e); };
/** Both temperatures at a share u of the length, from the end where a comes in. */
export function streams(u: number, N = EXCHANGE.N): Pt {
  const { a, b, ratio } = EXCHANGE, d1 = a - b - ratio * effectiveness(N) * (a - b), Ta = a - (d1 * (1 - Math.exp(-N * (1 - ratio) * u))) / (1 - ratio);
  return [Ta, Ta - d1 * Math.exp(-N * (1 - ratio) * u)];
}
export const ENDS = [0, 1].map((u) => { const [p, q] = streams(u); return p - q; }) as Pt; // ΔT₁ and ΔT₂
export const LMTD = (ENDS[0] - ENDS[1]) / Math.log(ENDS[0] / ENDS[1]);
const mean: Picture = {
  entries: ["log-mean-temperature-difference", "heat-exchanger-heat-flow", "heat-exchanger-energy-balance"], title: "One difference that stands for them all", w: 360, h: 246, still: 0,
  alt: "Above, the temperatures of a hot stream and a cold stream that flow in opposite directions along a tube. The gap between them shrinks from one end to the other. Below, that gap is drawn on its own, with a level line at its mean.",
  caption: "Above, the hot stream cools on its way to the right, and the cold one warms on its way to the left. It carries twice the heat for each degree, so it warms only half as much as the other cools. Below is the gap ΔT between them. The level line at ΔT_LM has the same area under it as the curve, so it gives the same heat flow. The coefficient h₀ is the same all along the tube.",
  draw() {
    const x0 = 62, L = 236, g = 142, k = 1.22, X = (u: number): number => x0 + u * L, Y = (T: number): number => g - T * k, us = range(0, 1, 40), g2 = 222, k2 = 1, m = (u: number): Pt => { const [a, b] = streams(u); return [a, b]; }, a5 = m(0.5), gap = (u: number): number => m(u)[0] - m(u)[1];
    return line(x0, g, X(1), g, "pp-thin") + line(x0, 12, x0, g, "pp-thin") + line(X(1), 12, X(1), g, "pp-thin") + path(us.map((u) => [X(u), Y(m(u)[0])]), "pp-b") + path(us.map((u) => [X(u), Y(m(u)[1])]), "pp-a") + arrow(X(0.44), Y(m(0.44)[0]) - 1, X(0.5), Y(a5[0]), "pp-b", 11) + arrow(X(0.56), Y(m(0.56)[1]), X(0.5), Y(a5[1]), "pp-a", 11)
      + upright(x0 - 8, Y(m(0)[0]), Y(m(0)[1]), `${D}${sym("T", "1")}`, -8) + upright(X(1) + 8, Y(m(1)[0]), Y(m(1)[1]), `${D}${sym("T", "2")}`, 8) + text(X(0.62), Y(m(0.62)[0]) - 16, "hot stream", "start") + text(X(0.24), Y(m(0.24)[1]) + 20, "cold stream", "middle")
      + area([[x0, g2], ...us.map((u): Pt => [X(u), g2 - gap(u) * k2]), [X(1), g2]]) + path(us.map((u) => [X(u), g2 - gap(u) * k2]), "pp-line") + line(x0, g2, X(1), g2, "pp-line") + line(x0, g2 - LMTD * k2, X(1), g2 - LMTD * k2, "pp-c pp-dash") + text(X(1) + 6, g2 - LMTD * k2 + 5, `${D}${sym("T", "LM")}`, "start") + text(x0 - 8, g2 - 20, `${D}${sym("T")}`, "end") + text(X(0.5), 240, "along the tube", "middle", "pp-small");
  },
};
export const TUBES = [0.5, 1, 2]; // N for tubes of one, two and four units of length
const reach: Picture = {
  entries: ["heat-exchanger-efficiency-counterflow"], title: "A longer tube cools further", w: 360, h: 212, still: 0,
  alt: "The temperatures of two streams in opposite directions along three tubes, each twice as long as the one before. The hot stream leaves cooler from each longer tube. Its drop is marked as a share of the whole gap between the two inlets.",
  caption: "Stream a comes in at T_a1 on the left, stream b at T_b1 on the right. The efficiency η is how far a cools (the thick bar), as a share of the whole way down to T_b1. Each tube is twice as long as the one before, but η does not double, because the streams get closer and less heat passes between them. Here stream b carries twice as much heat for each degree as stream a.",
  draw() {
    const top = 30, g = 168, k = (g - top) / (EXCHANGE.a - EXCHANGE.b), Y = (T: number): number => g - (T - EXCHANGE.b) * k, xs = [50, 112, 204], ls = [32, 64, 128];
    return line(46, Y(EXCHANGE.a), 344, Y(EXCHANGE.a), "pp-thin pp-dash") + line(46, g, 344, g, "pp-thin pp-dash") + text(40, top + 5, sym("T", "a1"), "end") + text(40, g + 5, sym("T", "b1"), "end")
      + TUBES.map((N, i) => { const x = xs[i]!, L = ls[i]!, us = range(0, 1, 30), end = streams(1, N)[0], at = (u: number, j: 0 | 1): Pt => [x + u * L, Y(streams(u, N)[j])]; return line(x, top, x, g, "pp-line") + line(x + L, top, x + L, g, "pp-line") + path(us.map((u) => at(u, 0)), "pp-b") + path(us.map((u) => at(u, 1)), "pp-a") + arrow(...at(0.45, 0), ...at(0.62, 0), "pp-b", 9) + arrow(...at(0.55, 1), ...at(0.38, 1), "pp-a", 9) + line(x + L + 9, top, x + L + 9, Y(end), "pp-c pp-thick") + line(x + L, Y(end), x + L + 13, Y(end), "pp-line") + text(x + L / 2 + 4, g + 22, `${sym("η")} = ${Math.round(100 * effectiveness(N))}%`) + text(x + L / 2 + 4, 18, [sym("L"), `2${sym("L")}`, `4${sym("L")}`][i]!); }).join("");
  },
};

// ---------- radiation ----------
export const GREY = [0.5, 0.5]; // emissivities of the two plates
/** What plate 2 takes up of the heat that plate 1 gives off, as a share: the first hit and all later ones. */
export const taken = GREY[1]! / (1 - (1 - GREY[0]!) * (1 - GREY[1]!));
const bounce: Picture = {
  entries: ["radiation-between-plates"], title: "Heat that bounces between two plates", w: 360, h: 214, still: 0,
  alt: "A beam leaves plate 1 and bounces between two parallel plates. At each hit half of it goes into the plate and half is thrown back, so the beam gets half as wide each time.",
  caption: "Follow the heat that plate 1 gives off. Both plates are grey and have the emissivity ½ here, so at each hit half is taken up and half is thrown back. Plate 2 takes up ½, then ⅛, then 1/32 and so on, two thirds in all. The rest goes back into plate 1. Plate 2 sends heat the other way by the same rule, and the net flow is the difference. The shinier the plates, the more is thrown back.",
  draw() {
    const y1 = 48, y2 = 158, w = 40, x0 = 52, d = 58; let s = "", b = 1;
    for (let i = 0; i < 5; i++) { const x = x0 + i * d, down = i % 2 === 0, [p, q] = down ? [y1, y2] : [y2, y1], h = (w * b) / 2; s += area([[x - h, p], [x + h, p], [x + d + h, q], [x + d - h, q]], down ? "pp-area-b" : "pp-area") + line(x, p, x + d, q, "pp-thin"); if (i < 4) { b /= 2; const e = q + (down ? 24 : -24); s += area([[x + d - w * b / 2, q], [x + d + w * b / 2, q], [x + d + w * b / 2, e], [x + d - w * b / 2, e]], "pp-area-b") + arrow(x + d, q, x + d, e, "pp-b", 8) + text(x + d + 13 + w * b / 2, down ? q + 20 : q - 9, ["½", "¼", "⅛", "1/16"][i]!, i === 3 ? "start" : "middle"); } }
    return rect(8, y1 - 30, 344, 30, "pp-block") + rect(8, y2, 344, 30, "pp-block") + s + line(8, y1, 352, y1, "pp-line") + line(8, y2, 352, y2, "pp-line") + text(44, y1 - 10, "given off", "start") + text(16, y1 - 10, sym("T", "1"), "start") + text(16, y2 + 21, sym("T", "2"), "start") + text(180, 206, "plate 2 takes up ½ + ⅛ + … = ⅔");
  },
};
export const ROOM = { r1: 25, r2: 75, rays: 9 };
/** Directions of rays from a point of a black surface seen end-on, as sines, spaced so that each stands for the same share of the energy. */
export const SINES = range(0, ROOM.rays - 1, ROOM.rays - 1).map((i) => (2 * i + 1 - ROOM.rays) / ROOM.rays);
const views: Picture = {
  entries: ["view-factor-reciprocity", "radiation-between-black-surfaces"], title: "All of mine reaches you, a third of yours reaches me", w: 360, h: 204, still: 0,
  alt: "A thin tube inside one three times as wide, seen from the end, twice. On the left nine rays leave a point of the inner tube and all reach the outer one. On the right nine rays leave a point of the outer tube, and three of them hit the inner one.",
  caption: "Two long black tubes, one inside the other, seen from the end. Each ray stands for the same share of the energy that leaves the point. All rays from the inner tube reach the outer one, so F₁₂ is 1. Only 3 of the 9 from the outer tube hit the inner one, so F₂₁ is ⅓. The outer tube has three times the area, so A₁F₁₂ and A₂F₂₁ are equal.",
  draw() {
    const { r1, r2 } = ROOM, cy = 94, one = (cx: number): string => dot(cx, cy, r2, "pp-nut") + dot(cx, cy, r1, "pp-block"), A = 92, B = 268;
    const out = SINES.map((s) => { const c = Math.sqrt(1 - s * s), far = -r1 * c + Math.sqrt(r1 * r1 * c * c + r2 * r2 - r1 * r1); return arrow(A, cy - r1, A + far * s, cy - r1 - far * c, "pp-b", 7); }).join("");
    const back = SINES.map((s) => { const c = Math.sqrt(1 - s * s), hit = Math.abs(r2 * s) < r1, far = hit ? r2 * c - Math.sqrt(r1 * r1 - r2 * r2 * s * s) : 2 * r2 * c; return arrow(B + 0, cy - r2, B + far * s, cy - r2 + far * c, hit ? "pp-b" : "pp-thin", 7); }).join("");
    return one(A) + one(B) + out + back + dot(A, cy - r1, 3.5, "pp-b pp-full") + dot(B, cy - r2, 3.5, "pp-b pp-full") + text(A, cy + 5, "1") + text(B, cy + 7, "1") + text(A - 56, cy + 69, "2", "end") + text(B - 56, cy + 69, "2", "end") + text(A, 194, `${sym("F", "12")} = 1`) + text(B, 194, `${sym("F", "21")} = ⅓`);
  },
};

// ---------- pull and heat that spread ----------
export const FLUIDS = [0.71, 4]; // Prandtl numbers: air at room temperature, and one with a round ratio
/** 1 − erf(x), by adding up the bell curve. */
export function erfc(x: number): number { const k = 60, h = x / k; let s = 1 + Math.exp(-x * x); for (let i = 1; i < k; i++) s += (i % 2 ? 4 : 2) * Math.exp(-((i * h) ** 2)); return 1 - (2 / Math.sqrt(Math.PI)) * (h / 3) * s; }
const HEAT_DEPTH = 15; // 2√(αt) after one second, in px
const spreading: Picture = {
  entries: ["prandtl-number", "thermal-diffusivity", "kinematic-viscosity"], title: "Which spreads faster, the pull or the heat?", w: 360, h: 226, still: 4, loop: 5,
  alt: "Two fluids above a floor that has just been set moving and warmed. The layer that is dragged along and the layer that is warmed both grow upwards. In the first fluid they are almost equally thick. In the second the dragged layer is twice as thick as the warm one.",
  caption: "The floor starts to slide and is made a little warmer at the same moment. The solid line shows how much of its speed the fluid has taken on at each height, the dashed line how much of its warmth. The pull spreads by the kinematic viscosity ν and the heat by the thermal diffusivity α, and the Prandtl number Pr is ν divided by α. With Pr = 4 the pull gets √4, or 2, times as far. Both slow down as they spread. The flow is smooth, and the rising of warm fluid is left out.",
  draw(t) {
    const g = 184, W = 108, s = Math.sqrt(Math.max(t, 0.01)), top = 26;
    return FLUIDS.map((Pr, i) => { const x = 34 + i * 176, d = HEAT_DEPTH * s, at = (y: number, k: number): Pt => [x + W * erfc(y / (d * k)), g - y], ys = range(0, g - top, 60), v = Math.sqrt(Pr); return line(x, g, x, top - 8, "pp-thin") + line(x - 14, g, x + W + 28, g, "pp-ground") + range(6, 126, 10).map((y) => { const [a] = at(y, v); return a - x > 9 ? arrow(x, g - y, a, g - y, "pp-thin", 6) : ""; }).join("") + path(ys.map((y) => at(y, v)), "pp-a") + path(ys.map((y) => at(y, 1)), "pp-b pp-dash") + text(x + 70, 22, `${sym("Pr")} = ${Pr}`) + arrow(x + 22, g + 12, x + 78, g + 12, "pp-a"); }).join("") + text(180, 217, "the floor moves and is warm", "middle", "pp-small") + line(94, 50, 122, 50, "pp-a") + text(128, 55, "speed", "start") + line(94, 72, 122, 72, "pp-b pp-dash") + text(128, 77, "warmth", "start");
  },
};

// ---------- engines ----------
const GAMMA = 1.4;
/** An ideal Otto cycle: compression ratio, and how many times hotter the burning makes the gas. Volumes and pressures start from 1 at the smallest volume and at corner 1. */
export const OTTO = { r: 3, burn: 2 };
const corners = (() => { const { r, burn } = OTTO, p2 = r ** GAMMA; return [{ V: r, p: 1 }, { V: 1, p: p2 }, { V: 1, p: p2 * burn }, { V: r, p: burn }]; })();
export const ottoEfficiency = 1 - 1 / OTTO.r ** (GAMMA - 1);
export const OTTO_CORNERS = corners;
/** Along a side of an adiabatic step: pressure at V from the corner c. */
const adiabat = (c: { V: number; p: number }, V: number): number => c.p * (c.V / V) ** GAMMA;
const PHASES = ["1 to 2: the gas is squeezed", "2 to 3: burning heats it", "3 to 4: it pushes the piston", "4 to 1: heat is given off"];
const otto: Picture = {
  entries: ["otto-efficiency"], title: "One round of an ideal petrol engine", w: 360, h: 240, still: 4.6, loop: 8,
  alt: "A closed loop of pressure against volume with two steep curved sides joined by two upright lines. A dot goes round it clockwise while a piston above moves in and out.",
  caption: "The gas is squeezed, heated while the piston stands still, and then pushes the piston out at a higher pressure. It gives more work on the way out than the squeezing took, and the shaded area is the gain. Here the largest volume is 3 times the smallest, so for air, with γ = 1.4, the efficiency is 1 − 1/3^0.4, about 36%. Real petrol engines squeeze more. Friction and other losses are left out, and heat from outside stands in for the burning.",
  draw(t) {
    const gx = 40, gy = 206, X = 84, P = 14, at = (V: number, p: number): Pt => [gx + V * X, gy - p * P], i = Math.floor(t / 2) % 4, f = (t / 2) % 1, [c1, c2, c3, c4] = corners as [typeof corners[0], typeof corners[0], typeof corners[0], typeof corners[0]], ease = (1 - Math.cos(Math.PI * f)) / 2;
    const V = [OTTO.r + (1 - OTTO.r) * ease, 1, 1 + (OTTO.r - 1) * ease, OTTO.r][i]!, p = [adiabat(c1, V), c2.p + (c3.p - c2.p) * f, adiabat(c3, V), c4.p + (c1.p - c4.p) * f][i]!, low = range(1, OTTO.r, 40).map((v): Pt => at(v, adiabat(c1, v))), high = range(1, OTTO.r, 40).map((v): Pt => at(v, adiabat(c3, v)));
    return path([[gx + 270, 8], [gx, 8], [gx, 38], [gx + 270, 38]], "pp-line") + rect(gx, 8, V * X, 30, i === 1 || i === 2 ? "pp-area-b" : "pp-area") + box(gx + V * X, 8, 9, 30) + line(gx + V * X + 9, 23, gx + V * X + 38, 23, "pp-ground") + axes(gx, gy, 300, 152, sym("V"), sym("p")) + area([...low, ...[...high].reverse()], "pp-area-b") + path(low, "pp-a") + path(high, "pp-b") + line(...at(1, c2.p), ...at(1, c3.p), "pp-b pp-thick") + line(...at(OTTO.r, c4.p), ...at(OTTO.r, c1.p), "pp-a pp-thick")
      + text(at(1, 0)[0], gy + 18, sym("V", "2")) + text(at(OTTO.r, 0)[0], gy + 18, sym("V", "1")) + text(...([at(OTTO.r, 1)[0] + 14, at(OTTO.r, 1)[1] + 8] as Pt), "1") + text(at(1, c2.p)[0] - 12, at(1, c2.p)[1] + 5, "2") + text(at(1, c3.p)[0] + 12, at(1, c3.p)[1] + 1, "3") + text(at(OTTO.r, c4.p)[0] + 14, at(OTTO.r, c4.p)[1] + 2, "4") + dot(...at(V, p), 6, "pp-c pp-full") + text(350, 78, PHASES[i]!, "end");
  },
};
/** An ideal Diesel cycle: compression ratio, and how many times the volume grows while the fuel burns. */
export const DIESEL = { r: 5, cut: 2 };
export const DIESEL_T = [1, DIESEL.r ** (GAMMA - 1), DIESEL.cut * DIESEL.r ** (GAMMA - 1), DIESEL.cut ** GAMMA];
export const dieselEfficiency = 1 - (DIESEL_T[3]! - 1) / (GAMMA * (DIESEL_T[2]! - DIESEL_T[1]!));
const diesel: Picture = {
  entries: ["diesel-efficiency"], title: "Burning while the piston moves", w: 360, h: 220, still: 0,
  alt: "A closed loop of pressure against volume with a flat top. Heat comes in along the top from 2 to 3, and goes out along the upright right side from 4 to 1. The area inside is shaded.",
  caption: "In a Diesel cycle the fuel burns while the piston already moves out, so the pressure stays level from 2 to 3. After that the gas expands without heat, and it gives off heat from 4 to 1 at a fixed volume. The shaded area is the work gained. The numbers mark the corners where the temperatures T_1 to T_4 of the formula are taken: the heat in grows with T_3 − T_2, and the heat out with T_4 − T_1. Here the air is squeezed to a fifth of its volume, and the burning doubles the volume. In this ideal cycle with γ = 1.4 nothing is lost to friction, and about 38.5% of the heat becomes work.",
  draw() {
    const gx = 44, gy = 180, X = 48, P = 13.6, { r, cut } = DIESEL, top = r ** GAMMA, at = (V: number, p: number): Pt => [gx + V * X, gy - p * P], low = range(1, r, 40).map((v): Pt => at(v, (r / v) ** GAMMA)), high = range(cut, r, 40).map((v): Pt => at(v, top * (cut / v) ** GAMMA)), end = cut ** GAMMA, [hx, hy] = at(1.5, top), [cx, cy] = at(r, (end + 1) / 2);
    return axes(gx, gy, 304, 168, sym("V"), sym("p")) + area([...low, ...[...high].reverse(), at(1, top)], "pp-area-b") + path(low, "pp-a") + path(high, "pp-b") + line(...at(1, top), ...at(cut, top), "pp-b pp-thick") + line(...at(r, end), ...at(r, 1), "pp-a pp-thick") + arrow(hx, hy - 28, hx, hy - 3, "pp-b") + text(hx + 12, hy - 14, "heat in", "start") + arrow(cx + 3, cy, cx + 30, cy, "pp-a") + text(cx + 8, cy - 9, "heat out", "start")
      + text(at(1, top)[0] - 12, hy + 5, "2") + text(at(cut, top)[0] + 12, hy + 6, "3") + text(at(r, end)[0] - 2, at(r, end)[1] - 9, "4") + text(at(r, 1)[0] + 12, at(r, 1)[1] + 5, "1") + text(...at(2.1, 5.4), "work");
  },
};
export const stagnation = (M: number): number => 1 + ((GAMMA - 1) / 2) * M * M;
const nose: Picture = {
  entries: ["stagnation-temperature"], title: "How hot fast air gets when it is stopped", w: 360, h: 216, still: 0,
  alt: "Four columns for air at Mach 0.5, 1, 2 and 3. The lower part, the temperature of the moving air, is the same in all. The part added when the air is stopped grows from very small to nearly twice the lower part.",
  caption: "The lower part of each column is the absolute temperature T of the moving air. The upper part is what is added when the air is brought to rest, for example at the nose of an aircraft: its kinetic energy goes into heating the air. The extra grows with the square of the Mach number M. No heat is lost, γ is 1.4, and the specific heats are taken as constant.",
  draw() {
    const g = 178, k = 54, w = 44;
    return line(40, g, 344, g, "pp-ground") + line(40, g - k, 344, g - k, "pp-line pp-dash") + text(34, g - k / 2 + 5, sym("T"), "end") + [0.5, 1, 2, 3].map((M, i) => { const x = 52 + i * 74, h = k * stagnation(M); return rect(x, g - k, w, k, "pp-area") + rect(x, g - h, w, h - k, "pp-area-b") + box(x, g - h, w, h, "pp-frame") + text(x + w / 2, g - h - 8, `${stagnation(M).toFixed(2).replace(/0$/, "")} ${sym("T")}`) + text(x + w / 2, g + 20, `${sym("M")} = ${M}`); }).join("") + upright(329, g, g - k * stagnation(3), sym("T", "t"));
  },
};
/** Two engines with one thrust at the flight speed 1: air per second, in equal parcels, and the speed of the jet. */
export const JETS = [{ m: 4, c: 1.25 }, { m: 1, c: 2 }];
export const thrust = ({ m, c }: { m: number; c: number }): number => m * (c - 1);
export const gained = ({ m, c }: { m: number; c: number }): number => (m * (c * c - 1)) / 2; // kinetic energy that the air gains each second
const jets: Picture = {
  entries: ["jet-thrust", "propulsive-efficiency"], title: "Much air a little faster, or little air much faster", w: 360, h: 236, still: 0.3, loop: 4,
  alt: "Two engines at the same flight speed. The first passes four rows of dots and speeds them up by a quarter. The second passes one row and doubles its speed. Bars show that both have the same useful power, but the second leaves four times as much energy in the jet.",
  caption: "Each dot is the same mass of air. The air comes in at the flight speed c₀, seen from the engine. The upper engine takes four times the air and speeds it up by a quarter. The lower one doubles the speed of its air. Both have the same thrust F. The bars show the energy that the air gains: the useful part is the same, but the fast jet wastes four times as much. The fuel is left out, and the jet leaves at the pressure of the air outside.",
  draw(t) {
    const e0 = 104, e1 = 164, v = 44, T = 0.5, bx = 286, U = 62;
    return JETS.map((j, i) => {
      const cy = i ? 182 : 66, h = j.m * 7 + 5, g = i ? 220 : 106, waste = gained(j) - thrust(j), rows = range(0, j.m, j.m).slice(0, j.m).map((q) => cy + (q - (j.m - 1) / 2) * 14), at = t % T, xs = [...range(0, 5, 5).map((q) => e0 - (q * T + (T - at)) * v + 2).filter((x) => x > 8), ...range(0, 8, 8).map((q) => e1 + (q * T + at) * v * j.c).filter((x) => x < 262)];
      return rows.map((y) => xs.map((x) => dot(x, y, 3, "pp-a pp-full")).join("")).join("") + rect(e0, cy - h - 4, e1 - e0, 2 * h + 8, "pp-block") + arrow(e0 + 41, cy, e0 + 8, cy, "pp-b") + text(e1 - 10, cy + 5, sym("F")) + arrow(30, cy - h - 12, 30 + v * 0.8, cy - h - 12, "pp-a") + text(22, cy - h - 7, sym("c", "0"), "end") + arrow(e1 + 14, cy - h - 12, e1 + 14 + v * 0.8 * j.c, cy - h - 12, "pp-a") + text(e1 + 22 + v * 0.8 * j.c, cy - h - 7, i ? `2${sym("c", "0")}` : `1.25${sym("c", "0")}`, "start")
        + rect(bx, g - U, 26, U, "pp-area") + rect(bx, g - U - waste * U, 26, waste * U, "pp-area-b") + box(bx, g - U - waste * U, 26, U + waste * U, "pp-frame") + line(bx, g - U, bx + 26, g - U, "pp-line") + text(bx + 31, g - U / 2 + 5, "useful", "start", "pp-small") + text(bx + 31, g - U - (waste * U) / 2 + 3, "waste", "start", "pp-small");
    }).join("") + line(8, 119, 352, 119, "pp-thin");
  },
};
/** Energy each second through a turbine that is also heated, in the drawing's units: in with the flow, heat in, out by the shaft, out with the flow. */
export const TURBINE = { in: 70, heat: 14, shaft: 34, out: 50 };
const machine: Picture = {
  entries: ["steady-flow-energy-equation"], title: "Energy in, energy out", w: 360, h: 232, still: 0,
  alt: "A machine drawn as a box. A broad band of energy flows in from the left with the fluid, and a narrow band of heat from below. A narrower band leaves with the fluid on the right, and another goes up to the shaft.",
  caption: "The width of each band is an amount of energy per second. The fluid carries energy in and out: its enthalpy and its kinetic energy together. This machine is a turbine that is heated a little. The shaft takes out more than the heat puts in, so the fluid leaves with less energy than it brought. What goes in equals what comes out, because the flow is steady. Differences in height are left out.",
  draw() {
    const x0 = 126, x1 = 234, cy = 122, band = (x: number, y: number, L: number, w: number, cls: string, up = false): string => { const h = 12, d = Math.sign(L), k = L - d * h, at = (u: number, v: number): Pt => (up ? [x + v, y + u] : [x + u, y + v]), pts = [at(0, -w / 2), at(k, -w / 2), at(L, 0), at(k, w / 2), at(0, w / 2)]; return area(pts, cls) + path([...pts, pts[0]!], "pp-line"); };
    return band(14, cy, x0 - 14, TURBINE.in, "pp-area") + band(x1, cy, 108, TURBINE.out, "pp-area") + band(180, 74, -62, TURBINE.shaft, "pp-area-b", true) + band(180, 226, -56, TURBINE.heat, "pp-area-b", true) + rect(x0, 74, x1 - x0, 96, "pp-block") + text(180, 127, "machine") + text(66, cy + 5, `${md}${sym("h", "ti")}`) + text(282, cy + 5, `${md}${sym("h", "te")}`) + text(206, 38, sym("W&#775;", "shaft"), "start") + text(196, 212, sym("Q&#775;", "CV"), "start");
  },
};

// Added 26 December 2026.
export const INLET = { suction: 60, saturation: [2.3, 47.3] }; // kPa: the inlet of the pump, and water at 20 °C and at 80 °C
export const margin = INLET.saturation.map((p) => INLET.suction - p);
const boilMargin: Picture = {
  entries: ["net-positive-suction-head"], title: "How far from boiling", w: 360, h: 234, still: 0,
  alt: "Two columns on a scale of absolute pressure, both up to 60 kilopascals. In the column for cold water the boiling pressure lies almost at the bottom, so the margin is large. In the column for hot water it lies near the top, and the margin is small.",
  caption: "A liquid boils when the pressure on it falls to its saturation pressure, the dashed line. For water this is 2.3 kPa at 20 °C but 47 kPa at 80 °C. NPSH is the margin between the pressure at the inlet of the pump and that line. Inside the pump the pressure first dips a little further. If the dip uses up the margin, vapour bubbles form and collapse again, which can damage the pump. So the margin must stay above the value that the maker requires. Both pressures here are absolute.",
  draw() {
    const gy = 204, Y = (p: number): number => gy - p * 2.7, top = Y(INLET.suction);
    return arrow(46, gy, 46, 14, "pp-thin", 7) + line(46, gy, 352, gy, "pp-line") + [0, 20, 40, 60].map((p) => line(42, Y(p), 46, Y(p), "pp-line") + text(38, Y(p) + 5, String(p), "end")).join("") + text(54, 19, "absolute pressure, kPa", "start", "pp-small")
      + INLET.saturation.map((ps, i) => { const x = 62 + i * 150; return rect(x, top, 50, gy - top, "pp-water") + rect(x, Y(ps), 50, gy - Y(ps), "pp-area-b") + path([[x, gy], [x, top], [x + 50, top], [x + 50, gy]], "pp-line") + line(x - 6, Y(ps), x + 134, Y(ps), "pp-b pp-dash") + upright(x + 64, Y(ps), top, `NPSH ${margin[i]!.toFixed(1)}`) + text(x + 72, i ? Y(ps) + 18 : Y(ps) - 8, sym("P", "saturation"), "start") + text(x + 40, gy + 20, `water at ${i ? 80 : 20} °C`); }).join("") + line(46, top, 352, top, "pp-line pp-dots") + text(352, top - 8, sym("P", "suction"), "end");
  },
};
export const turbulent = (y: number): number => y ** (1 / 7); // speed at y/δ over that of the free stream: a common sketch of the mean
const swirls: Picture = {
  entries: ["stanton-number", "skin-friction-coefficient", "reynolds-analogy"], title: "The same swirls carry drag and heat", w: 360, h: 236, still: 0,
  alt: "A stream over a level wall. Its arrows are long far from the wall and get shorter in a layer near it. A dashed curve for the temperature has the same shape as the solid curve for the speed. Curled arrows in the layer reach down to the wall, where one arrow shows the drag along it and another the heat that passes into it.",
  caption: "ρ_∞, c_∞ and T_∞ are the density, speed and temperature of the free stream. Near the wall, swirls bring fast fluid down, which drags the wall along with the shear stress τ_w. The stream here is warmer than the wall, so the swirls also bring heat: each square metre of the wall takes in h(T_∞ − T_w) every second, where h is the heat transfer coefficient. The dashed curve shows the rise in temperature from T_w. C_f compares the drag with ½ρ_∞c_∞², and St compares the heat that passes with the heat that the stream carries along. If both are carried in the same way, the two curves, drawn side by side, have one shape and St is half of C_f. That is an assumption, useful for a turbulent layer at constant pressure with a Prandtl number near 1, as in air. The shape of the curves is a sketch.",
  draw() {
    const g = 170, d = 92, x0 = 22, U = 104, ys = [0.12, 0.35, 0.65], swirl = (cx: number, cy: number, r: number): string => { const at = (a: number): Pt => [cx + r * Math.cos(a), cy + r * Math.sin(a) * 1.1]; return path(range(-2.6, 2.2, 30).map(at), "pp-line") + arrow(...at(2.2), ...at(2.4), "pp-line", 7); };
    return rect(0, 8, 360, g - 8, "pp-water") + rect(0, g, 360, 12, "pp-block") + line(0, g, 360, g, "pp-ground") + line(8, g - d, 352, g - d, "pp-thin pp-dash") + [22, 50].map((y) => arrow(x0, y, x0 + U, y, "pp-a")).join("") + text(x0 + U + 12, 41, `${sym("c", INF)}, ${sym("T", INF)}, ${sym("ρ", INF)}`, "start") + text(352, g - d - 7, "free stream above this line", "end", "pp-small")
      + ys.map((q) => arrow(x0, g - q * d, x0 + U * turbulent(q), g - q * d, "pp-a", 8)).join("") + path(range(0, 1, 60).map((q) => [x0 + U * turbulent(q ** 3), g - d * q ** 3]), "pp-a") + path(range(0, 1, 60).map((q) => [x0 + 7 + U * turbulent(q ** 3), g - d * q ** 3]), "pp-b pp-dash") + line(x0, 14, x0, g, "pp-thin")
      + text(x0 + U + 14, g - 52, "speed (solid)", "start", "pp-small") + text(x0 + U + 14, g - 34, "temperature", "start", "pp-small") + text(x0 + U + 14, g - 18, "(dashed)", "start", "pp-small") + swirl(262, g - 44, 32) + swirl(326, g - 38, 24)
      + arrow(26, g + 24, 96, g + 24, "pp-a pp-thick", 11) + text(104, g + 29, sym("τ", "w"), "start") + arrow(180, g - 8, 180, g + 38, "pp-b pp-thick", 11) + text(192, g + 32, `heat: ${sym("h")}(${sym("T", INF)} − ${sym("T", "w")})`, "start") + text(61, g + 48, "drag on the wall", "middle", "pp-small") + text(348, g + 54, `wall at ${sym("T", "w")}`, "end");
  },
};
export const HOLLOW = { r1: 29, r2: 87, rings: [1.2, 1.5, 2] }; // the rings in units of r₁
/** Share of the whole fall in temperature that lies inside the radius q r₁. */
export const shellFall = (q: number): number => (1 - 1 / q) / (1 - HOLLOW.r1 / HOLLOW.r2);
const hollow: Picture = {
  entries: ["conduction-sphere"], title: "The first layers of a hollow ball count most", w: 360, h: 208, still: 0,
  alt: "Left, a cut through a thick hollow ball. Rings of equal steps in temperature crowd near the inner surface. Right, the temperature against the radius falls steeply at first and then less and less, below a dashed straight line.",
  caption: "Each circle on the left is one equal step cooler than the one inside it. The same heat passes through every shell, but the area of a shell grows with the square of its radius. So near the inner surface the heat is crowded and the temperature falls fastest: half of the fall lies in the first quarter of the wall. In a flat wall the fall would be even, like the dashed line. The ball is made of one material with the same conductivity everywhere, no heat is produced in it, and its temperatures no longer change. Here r₂ is three times r₁.",
  draw() {
    const { r1, r2, rings } = HOLLOW, cx = 98, cy = 104, gx = 232, gy = 176, X = (q: number): number => gx + 14 + (q - 1) * 46, Y = (q: number): number => gy - 14 - 122 * (1 - shellFall(q)), all = [1, ...rings, 3];
    return dot(cx, cy, r2, "pp-block") + rings.map((q) => dot(cx, cy, q * r1, "pp-ring")).join("") + dot(cx, cy, r1, "pp-nut") + arrow(cx, cy, cx + r1 * Math.cos(2.2), cy - r1 * Math.sin(2.2), "pp-line", 7) + arrow(cx, cy, cx + r2 * Math.cos(-0.75), cy - r2 * Math.sin(-0.75), "pp-line", 7) + text(cx - 4, cy + 17, sym("r", "1")) + text(cx + 40, cy + 66, sym("r", "2"), "middle", "pp-on")
      + [0.15, 1.57, 2.99].map((a) => arrow(cx + 34 * Math.cos(a), cy - 34 * Math.sin(a), cx + 72 * Math.cos(a), cy - 72 * Math.sin(a), "pp-b", 8)).join("") + axes(gx, gy, 122, 160, "", sym("T")) + line(X(1), Y(1), X(3), Y(3), "pp-line pp-dash") + all.map((q) => line(gx, Y(q), X(q), Y(q), "pp-thin pp-dots")).join("") + path(range(1, 3, 50).map((q) => [X(q), Y(q)]), "pp-b") + all.map((q) => dot(X(q), Y(q), 3.5, "pp-a pp-full")).join("")
      + text(gx - 6, Y(1) + 9, sym("T", "1"), "end") + text(gx - 6, Y(3) + 5, sym("T", "2"), "end") + [1, 3].map((q) => line(X(q), gy, X(q), gy + 5, "pp-line")).join("") + text(X(1), gy + 21, sym("r", "1")) + text(X(3), gy + 21, sym("r", "2")) + text(X(2), gy + 21, sym("r"));
  },
};
export const LUMP = { L: 58, U: 75, PV: 30 }; // length of the lump in px, and an example of its two energies
const pushedIn: Picture = {
  entries: ["enthalpy"], title: "Energy brought along, and energy to get in", w: 360, h: 206, still: 2, loop: 4,
  alt: "A lump of fluid in a pipe is pushed across a dashed line into a machine by the fluid behind it. Beside it a column in two parts grows with the lump: a tall part U and a shorter part P V on top. At the end the column is H high.",
  caption: "The shaded lump of fluid has the volume V and brings its internal energy U into the machine. It also has to be pushed in. The fluid behind presses with the force P times the area A of the pipe and moves the lump by its own length, which takes the work P times V. For fluids that flow, engineers count both together as the enthalpy H. At the outlet the fluid takes its own U and P times V away with it. The lump has one pressure throughout, and the sizes of the two parts are an example.",
  draw(t) {
    const { L, U, PV } = LUMP, y = 78, h = 48, X = 172, k = Math.min(1, t / 3.8), a = X - L + L * k, g = 176, u = U * k, w = PV * k, yU = g - Math.max(u, 20) / 2 + 5;
    const ends = [a - 2 * L, a - L, a, a + L].filter((x) => x > 8 && x < X + 74);
    return box(X, 48, 92, 108, "pp-block") + rect(8, y, X + 74 - 8, h, "pp-water") + rect(a, y, L, h, "pp-area") + ends.map((x) => line(x, y, x, y + h, "pp-ring")).join("") + line(8, y, X, y, "pp-ground") + line(8, y + h, X, y + h, "pp-ground") + line(X, 40, X, y + h + 6, "pp-line pp-dash") + text(X + 46, 66, "machine") + arrow(a - 50, y + h / 2, a, y + h / 2, "pp-b pp-thick", 11) + text(a - 28, y - 9, `${sym("P")}${sym("A")}`) + text(a + L / 2, y + h / 2 + 5, sym("V"), "middle", "pp-on") + span(a, y + h + 14, a + L, y + h + 14, "")
      + line(292, g, 354, g, "pp-line") + rect(300, g - u, 28, u, "pp-area") + rect(300, g - u - w, 28, w, "pp-area-b") + box(300, g - U - PV, 28, U + PV, "pp-dashed") + (u > 1 ? box(300, g - u, 28, u, "pp-frame") + box(300, g - u - w, 28, w, "pp-frame") : "") + text(294, yU, sym("U"), "end") + text(294, Math.min(g - u - w / 2 + 5, yU - 17), `${sym("P")}${sym("V")}`, "end") + upright(336, g, g - U - PV, sym("H")) + text(314, 196, "energy", "middle", "pp-small");
  },
};
/** Steps in specific enthalpy: the work of the real and of the perfect machine. */
export const LADDER = { turbine: { real: 9, ideal: 10 }, compressor: { real: 10, ideal: 8 } };
export const etaTurb = LADDER.turbine.real / LADDER.turbine.ideal, etaComp = LADDER.compressor.ideal / LADDER.compressor.real;
const ladders: Picture = {
  entries: ["turbine-adiabatic-efficiency", "compressor-adiabatic-efficiency"], title: "Real work and ideal work", w: 360, h: 240, still: 0,
  alt: "Two ladders of enthalpy. For the turbine two arrows go down from the inlet: the one for the real machine is a little shorter than the one for the perfect machine. For the compressor two arrows go up from the inlet: the one for the real machine is longer. The differences are tinted.",
  caption: "Height is the enthalpy h of each kilogram of gas. No heat passes through the walls and the kinetic energy is left out, so in steady flow the work for each kilogram is the change in h. A real turbine gives less work than a perfect one between the same pressures, because losses leave the gas hotter. A real compressor needs more work for the same reason. The efficiency is the smaller step divided by the larger. The numbers name places along an engine, and s marks a perfect machine, whose entropy does not change. The lengths are examples.",
  draw() {
    const k = 13.5, step = (x: number, from: number, dir: number, real: number, ideal: number, names: [string, string, string]): string => {
      const Y = (q: number): number => from - dir * q * k, a = Y(real), b = Y(ideal);
      return rect(x + 6, Math.min(a, b), 116, Math.abs(a - b), "pp-area-b") + line(x + 6, from, x + 122, from, "pp-line") + line(x + 6, a, x + 122, a, "pp-line") + line(x + 6, b, x + 122, b, "pp-line pp-dash") + arrow(x + 32, from, x + 32, a, "pp-a pp-thick", 11) + arrow(x + 92, from, x + 92, b, "pp-b pp-dash") + text(x + 32, (from + a) / 2 + 5, "real", "middle", "pp-on") + text(x + 92, (from + a) / 2 + 5, "perfect", "middle", "pp-on")
        + text(x + 128, from + 5, sym("h", names[0]), "start") + text(x + 128, a + (a < b ? 0 : 10), sym("h", names[1]), "start") + text(x + 128, b + (b < a ? 0 : 10), sym("h", names[2]), "start");
    };
    return text(76, 20, "turbine") + text(258, 20, "compressor") + step(12, 42, -1, LADDER.turbine.real, LADDER.turbine.ideal, ["4", "5", "5s"]) + step(194, 177, 1, LADDER.compressor.real, LADDER.compressor.ideal, ["0", "3", "3s"]) + line(180, 10, 180, 232, "pp-thin") + arrow(10, 178, 10, 30, "pp-thin", 7) + text(7, 24, sym("h"), "start")
      + text(84, 200, "tinted: the losses", "middle", "pp-small") + text(266, 200, "tinted: the losses", "middle", "pp-small") + text(84, 226, `${sym("η", "turb")} = 9/10 = ${etaTurb}`) + text(266, 226, `${sym("η", "comp")} = 8/10 = ${etaComp}`);
  },
};
export const FLIGHT = { Wf: 0.6, lift: 44, LD: 4 }; // W_f/W_i, and the arrows of the drawing
/** Weight over the weight at the start after the share u of the range, and the share flown when that weight is left. */
export const weightAt = (u: number): number => FLIGHT.Wf ** u, flown = (w: number): number => Math.log(w) / Math.log(FLIGHT.Wf);
const cruise: Picture = {
  entries: ["breguet-range-equation"], title: "A lighter aircraft flies further on the same fuel", w: 360, h: 240, still: 0,
  alt: "An aircraft in level flight with equal lift and weight, and a much shorter, equal thrust and drag. Below, its weight falls along the flight, faster at the start than at the end. When half of the fuel is used, it has flown 44 percent of the way.",
  caption: "In level flight the lift L carries the weight W, and the thrust equals the drag D, so the thrust needed is W divided by L/D. As fuel burns, the aircraft gets lighter and needs less thrust. So the weight falls by the same share over each equal distance, and that gives the logarithm. Here 40% of the starting weight is fuel. The first half of it lasts for 44% of the way, the second half for 56%. L/D, the speed and the specific impulse stay the same all the way. The aircraft and L/D are a sketch.",
  draw() {
    const cx = 170, cy = 56, { lift, LD } = FLIGHT, d = lift / LD + 5, gx = 60, gy = 212, W = 262, H = 92, X = (u: number): number => gx + W * u, Y = (w: number): number => gy - H * w, h = flown(0.8);
    return `<path d="M${cx - 50} ${cy - 5}L${cx - 60} ${cy - 20}L${cx - 50} ${cy - 20}L${cx - 36} ${cy - 7}H${cx + 40}Q${cx + 56} ${cy - 4} ${cx + 56} ${cy + 1}Q${cx + 50} ${cy + 7} ${cx + 36} ${cy + 7}H${cx - 34}Z" class="pp-block"/>` + area([[cx + 10, cy + 1], [cx - 6, cy + 1], [cx - 24, cy + 9], [cx - 16, cy + 9]], "pp-nut")
      + arrow(cx, cy - 7, cx, cy - 7 - lift, "pp-a") + arrow(cx, cy + 9, cx, cy + 9 + lift, "pp-b") + text(cx + 10, cy - 36, sym("L"), "start") + text(cx + 10, cy + 44, sym("W"), "start") + arrow(cx + 58, cy + 1, cx + 58 + d, cy + 1, "pp-c", 8) + arrow(cx - 60, cy + 1, cx - 60 - d, cy + 1, "pp-c", 8) + text(cx + 64 + d, cy + 6, "thrust", "start") + text(cx - 66 - d, cy + 6, sym("D"), "end")
      + axes(gx, gy, 290, 106, "", "") + text(gx - 8, Y(1) + 5, sym("W", "i"), "end") + text(gx - 8, Y(0.6) + 5, sym("W", "f"), "end") + text(gx - 8, Y(0.8) + 5, `0.8 ${sym("W", "i")}`, "end") + line(gx, Y(0.6), X(1), Y(0.6), "pp-thin pp-dash") + line(gx, Y(0.8), X(h), Y(0.8), "pp-thin pp-dash") + line(X(h), Y(0.8), X(h), gy, "pp-thin pp-dash") + line(X(1), Y(0.6), X(1), gy, "pp-thin pp-dash") + path(range(0, 1, 50).map((u) => [X(u), Y(weightAt(u))]), "pp-a") + dot(X(h), Y(0.8), 5, "pp-a pp-full")
      + text(X(h) + 10, Y(0.8) - 4, "half the fuel used", "start") + text(X(h), gy + 18, `${Math.round(100 * h)}%`) + text(X(1), gy + 18, "Range", "middle") + text(gx, gy + 18, "0") + text(X(h / 2), gy - 20, "1st half of fuel", "middle", "pp-small") + text(X((1 + h) / 2), gy - 20, "2nd half of fuel", "middle", "pp-small");
  },
};

export const FLOW_HEAT: Picture[] = [
  grade, pump, fitting, moody, affinity, vane, ripples, gate, energyCurve, wetted, channel, sand, confined, unconfined, cone,
  layers, films, lagging, heated, biot, fin, longer, lumps, mean, reach, bounce, views, spreading, otto, diesel, nose, jets, machine,
  boilMargin, swirls, hollow, pushedIn, ladders, cruise,
];
