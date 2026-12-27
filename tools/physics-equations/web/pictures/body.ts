// The body: circulation, breathing and energy. Organs are only simple shapes: a tube, a ball, a box.
import { area, arrow, axes, box, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
const framed = (x: number, y: number, w: number, h: number, cls: string): string => rect(x, y, w, h, cls) + box(x, y, w, h, "pp-frame");
/** A level tube from x1 to x2 about y, with inner radius r, open at both ends. */
const tube = (x1: number, x2: number, y: number, r: number): string => rect(x1, y - r, x2 - x1, 2 * r, "pp-water") + line(x1, y - r, x2, y - r, "pp-ground") + line(x1, y + r, x2, y + r, "pp-ground");
/** An upright length, with its label to the right. */
const mark = (x: number, y1: number, y2: number, label: string, cls = ""): string => line(x, y1, x, y2, "pp-line") + line(x - 4, y1, x + 4, y1, "pp-line") + line(x - 4, y2, x + 4, y2, "pp-line") + text(x + 7, (y1 + y2) / 2 + 5, label, "start", cls);
/** k places spread evenly over a rectangle, without a visible pattern. */
const spread = (k: number, x: number, y: number, w: number, h: number): Pt[] => range(0, k - 1, k - 1).map((i) => [x + ((0.2 + i * 0.7549) % 1) * w, y + ((0.3 + i * 0.5698) % 1) * h]);
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small");
const half = "½", D = "Δ", P = sym("P");

// ---------- the heart as a pump ----------
export const BEAT = { EDV: 5, ESV: 2, SV: 3, EF: 0.6 };
/** Volume in the chamber after t of the 4 seconds of the drawing: it fills, waits, squeezes and waits. */
export function chamber(t: number): number {
  const ease = (u: number): number => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
  return BEAT.ESV + BEAT.SV * (ease(t / 1.9) - ease((t - 2.4) / 1.1));
}
const beat: Picture = {
  entries: ["stroke-volume", "ejection-fraction"], title: "What one beat pumps out", w: 360, h: 206, still: 3.1, loop: 4,
  alt: "A chamber drawn as a box with a movable end wall. The wall moves out while the chamber fills to EDV and moves in until only ESV is left. The difference between the two lengths is marked SV.",
  caption: "The chamber of the heart is drawn as a box with one wall that moves, and its length shows the volume inside. The beat does not empty it: ESV stays behind, and the difference SV is pumped out. Here SV is 3 of the 5 parts of EDV, so the ejection fraction is 3/5, or 0.6, which is only an example.",
  draw(t) {
    const x0 = 40, u = 52, y = 58, h = 62, V = chamber(t), x = x0 + V * u, fill = t > 0.1 && t < 1.8, out = t > 2.5 && t < 3.4;
    let s = rect(x0, y, V * u, h, "pp-water") + path([[x0 + 5 * u + 22, y], [x0, y], [x0, y + h], [x0 + 5 * u + 22, y + h]], "pp-ground") + box(x, y + 2, 10, h - 4) + line(x + 10, y + h / 2, 348, y + h / 2, "pp-line");
    for (let i = 1; i < 5; i++) if (i < V) s += line(x0 + i * u, y + h - 12, x0 + i * u, y + h, "pp-thin");
    s += rect(x0 + 14, 26, 18, 32, "pp-water") + rect(x0 + 60, 26, 18, 32, "pp-water") + [14, 32, 60, 78].map((d) => line(x0 + d, 26, x0 + d, y, "pp-line")).join("");
    s += line(x0 + 14, y, x0 + 32, y, fill ? "pp-thin pp-dots" : "pp-ground") + line(x0 + 60, y, x0 + 78, y, out ? "pp-thin pp-dots" : "pp-ground");
    if (fill) s += arrow(x0 + 23, 16, x0 + 23, 50, "pp-a") + text(x0 + 96, 38, "filling", "start");
    if (out) s += arrow(x0 + 69, 52, x0 + 69, 14, "pp-b") + text(x0 + 96, 38, "pumping out", "start");
    return s + [2, 5].map((k) => line(x0 + k * u, y + h, x0 + k * u, k > 2 ? 188 : 148, "pp-thin pp-dash")).join("") + span(x0, 138, x0 + 2 * u, 138, sym("ESV")) + span(x0 + 2 * u, 138, x0 + 5 * u, 138, sym("SV")) + span(x0, 176, x0 + 5 * u, 176, sym("EDV"));
  },
};
export const OUTPUT = [{ HR: 1, SV: 2 }, { HR: 2, SV: 1 }]; // two ways to the same product
const output: Picture = {
  entries: ["cardiac-output"], title: "Few large beats, or many small ones", w: 360, h: 226, still: 0,
  alt: "Two graphs of the volume pumped so far against time, both shaped like stairs. The first has four high steps. The second has eight steps, half as high and half as wide. Both reach the same height, and the dashed lines through them have the same slope.",
  caption: "Each step is one beat, and its height is the stroke volume SV. On the right each beat pumps half as much, but there are twice as many in the same time. Both stairs climb to the same height, so the cardiac output CO, the slope of the dashed line, is the same. The size of the steps is only an example.",
  draw() {
    const g = 176, u = 15;
    return OUTPUT.map(({ HR, SV }, i) => {
      const x0 = 34 + i * 174, dt = 8 / (4 * HR), k = 4 * HR, pts: Pt[] = [[x0, g]];
      for (let j = 1; j <= k; j++) pts.push([x0 + j * dt * u, g - (j - 1) * SV * u], [x0 + j * dt * u, g - j * SV * u]);
      return axes(x0, g, 144, 142, "", "") + text(x0 + 138, g + 17, "time", "end") + line(x0, g, x0 + 8 * u, g - 8 * u, "pp-thin pp-dash") + path(pts, "pp-a") + text(x0 + 56, g - 100, sym("CO"), "middle", "pp-on")
        + (i ? "" : small(x0 + 6, 24, "volume pumped", "start")) + mark(x0 + 2 * dt * u + 8, g - SV * u, g - 2 * SV * u, sym("SV")) + small(x0 + 64, g + 38, i ? `twice ${sym("HR")}, half ${sym("SV")}` : "4 beats");
    }).join("");
  },
};

// ---------- pressures ----------
/** Shape of the pressure during a beat, from 0 to 1 and back. The power is set so that the average is one third. */
const shape = (u: number, q: number): number => (u * (1 - u) ** q * (1 + q) ** (1 + q)) / q ** q;
const power = ((): number => { let a = 3, b = 9; for (let i = 0; i < 50; i++) { const q = (a + b) / 2; if ((1 + q) ** q / (q ** q * (q + 2)) > 1 / 3) a = q; else b = q; } return a; })();
export const pulse = (u: number): number => shape(u - Math.floor(u), power);
const pulses: Picture = {
  entries: ["pulse-pressure", "mean-arterial-pressure"], title: "Why the average is not halfway", w: 360, h: 224, still: 0,
  alt: "The pressure in an artery during two beats rises quickly to its highest value and falls slowly to its lowest. The height between the two is PP. A dashed line at one third of that height is marked MAP, with equal shaded areas above and below it.",
  caption: "The pressure is high only for a short part of each beat, so the average lies nearer to the lower value. The rule puts it one third of the way up from P_dia, and this curve was drawn so that the rule is exact: the shaded areas above and below the line are equal. Real curves have other shapes, so MAP is only an estimate. The pressure axis does not start at zero.",
  draw() {
    const x0 = 58, W = 122, lo = 168, hi = 36, y = (f: number): number => lo - f * (lo - hi), mean = y(1 / 3), at = (u: number): Pt => [x0 + u * W, y(pulse(u))];
    const us = range(0, 2, 240), part = (keep: (v: number) => number): Pt[] => [[x0, mean], ...us.map((u): Pt => { const [x, q] = at(u); return [x, keep(q)]; }), [x0 + 2 * W, mean]];
    return area(part((q) => Math.min(q, mean))) + area(part((q) => Math.max(q, mean)), "pp-area-b") + axes(x0, 196, 274, 188, "", "") + text(328, 214, "time", "end")
      + [hi, lo].map((q) => line(x0, q, x0 + 2 * W + 34, q, "pp-thin pp-dash")).join("") + path(us.map(at), "pp-a") + line(x0, mean, x0 + 2 * W + 34, mean, "pp-b pp-dash")
      + text(x0 - 6, hi + 5, sym("P", "sys"), "end") + text(x0 - 6, mean + 5, sym("MAP"), "end") + text(x0 - 6, lo + 5, sym("P", "dia"), "end") + mark(x0 + 2 * W + 12, hi, lo, "") + text(x0 + 2 * W + 20, 86, sym("PP"), "start") + small(x0 + 2 * W + 18, (mean + lo) / 2 + 5, `⅓ ${sym("PP")}`, "start");
  },
};
export const PUSH = [{ P2: 4, P1: 3 }, { P2: 2, P1: 1 }, { P2: 4, P1: 2 }].map((r) => ({ ...r, Q: r.P2 - r.P1 })); // the same resistance in all three
const difference: Picture = {
  entries: ["vascular-flow-resistance"], title: "Only the difference in pressure counts", w: 360, h: 234, still: 0.6, loop: 2,
  alt: "Three equal tubes, each with an open upright tube at both ends whose level shows the pressure. The first two have the same difference between the levels, one pair high and one pair low, and carry the same flow. In the third the difference is twice as large, and so is the flow.",
  caption: "The level in each open tube shows the pressure there. The first two tubes have the same difference, so they carry the same flow Q, although all the pressures in the second are lower. Twice the difference gives twice the flow. The dots move at the average speed, and all three tubes lie level and have the same resistance R.",
  draw(t) {
    return PUSH.map(({ P2, P1, Q }, i) => {
      const y = 66 + i * 76, r = 7, k = 10.5, a = 58, b = 236, up = (x: number, p: number): string => rect(x - 6, y - r - p * k, 12, p * k + 1, "pp-water") + line(x - 6, y - r - 48, x - 6, y - r, "pp-line") + line(x + 6, y - r - 48, x + 6, y - r, "pp-line") + line(x - 6, y - r - p * k, x + 6, y - r - p * k, "pp-line");
      let s = tube(24, 270, y, r) + up(a, P2) + up(b, P1) + line(a + 8, y - r - P2 * k, b - 8, y - r - P1 * k, "pp-b pp-dash") + text(a - 11, y - 30, sym("P", "2"), "end") + text(b + 12, y - 30, sym("P", "1"), "start");
      for (let j = 0; j < 6; j++) s += dot(29 + ((j * 40 + 40 * Q * t) % 240), y + (j % 2 ? 2.5 : -2.5), 2.5, "pp-a pp-full");
      return s + arrow(278, y, 278 + 24 * Q, y, "pp-a") + text(286 + 24 * Q, y + 5, `${Q > 1 ? "2" : ""}${sym("Q")}`, "start");
    }).join("");
  },
};
export const HEIGHT = { len: 160, heart: 46, k: 0.5 }; // drawing units of pressure for each unit of height
const standing: Picture = {
  entries: ["blood-pressure-height"], title: "Upright, the lower end carries the weight", w: 360, h: 240, still: 0,
  alt: "An upright tube of blood with one level marked as the heart. The graph beside it shows the extra pressure from the weight: none at the heart, growing evenly downwards, and negative above. Below, the same tube lies flat, and the extra pressure is zero all along it.",
  caption: "A long tube of blood stands for the body. The slanted line shows how much the weight of the blood adds to the pressure, counted from the level of the heart: more below, less above. Lying down, all of the tube is at one height, and the weight makes no difference along it. The flow through the vessels adds pressure differences of its own, which are not drawn.",
  draw() {
    const { len, heart, k } = HEIGHT, x = 60, top = 14, h0 = top + heart, end = top + len, gx = 206, Y = 206, X = (y: number): number => gx + (y - h0) * k, foot = end;
    return rect(x - 9, top, 18, len, "pp-water") + box(x - 9, top, 18, len, "pp-frame") + line(20, h0, 340, h0, "pp-thin pp-dash") + dot(x, h0, 6, "pp-b pp-full") + small(x + 16, h0 - 6, "level of the heart", "start")
      + line(gx, top - 4, gx, foot + 4, "pp-thin") + line(X(top), top, X(foot), foot, "pp-a") + [0.25, 0.5, 0.75, 1].map((f) => { const y = h0 + f * (foot - h0); return arrow(gx, y, X(y), y, "pp-b", 6); }).join("") + arrow(gx, top + 3, X(top + 3), top + 3, "pp-b", 6)
      + mark(108, h0, foot, `${D}${sym("h")}`) + text(X(foot) + 8, foot + 5, `${D}${P}`, "start") + text(X(top) - 6, top + 9, "less", "end") + text(X(118) + 10, 118, "more", "start")
      + rect(x - 9, Y, len, 18, "pp-water") + box(x - 9, Y, len, 18, "pp-frame") + dot(x - 9 + heart, Y + 9, 6, "pp-b pp-full") + text(x + len + 4, Y + 14, `lying: ${D}${sym("h")} = 0`, "start");
  },
};

// ---------- flow in the vessels ----------
export const NARROW = [1, 0.5 ** 0.25, 0.5].map((r) => ({ r, Q: r ** 4 }));
const narrower: Picture = {
  entries: ["stenosed-vessel-flow"], title: "A little narrower, half the flow", w: 360, h: 206, still: 0,
  alt: "Three tubes cut lengthwise, with bars for the flow in each. With 0.84 of the first radius the flow is one half. With half the radius it is one sixteenth.",
  caption: "The tubes are drawn to scale, and the bars show how much each carries. With a radius only 16% smaller the flow is already half, and with half the radius one sixteenth is left. This is for smooth (laminar) flow of the same liquid, with the same pressure difference and the same length, in tubes that are equally wide all along. Real vessels are elastic, so they follow the rule less exactly.",
  draw() {
    const R = 26;
    return small(60, 14, "radius") + small(270, 14, "flow") + NARROW.map(({ r, Q }, i) => {
      const y = 50 + i * 62;
      return tube(68, 200, y, r * R) + line(68, y, 200, y, "pp-thin pp-dash") + line(60, y, 60, y - r * R, "pp-line") + line(56, y, 64, y, "pp-line") + line(56, y - r * R, 64, y - r * R, "pp-line") + text(52, y - (r * R) / 2 + 5, ["", "0.84", half][i] + sym("r", "1"), "end")
        + rect(214, y - 9, 106 * Q, 18, "pp-area") + box(214, y - 9, 106 * Q, 18, "pp-frame") + text(220 + 106 * Q, y + 5, ["", half, "1/16 "][i] + sym("Q", "1"), "start");
    }).join("");
  },
};
export const BRANCH = { n: 8, A: 3 / 8, v1: 120, v2: 40 };
const branching: Picture = {
  entries: ["branching-continuity"], title: "Narrow branches, but slower blood", w: 360, h: 226, still: 0.4, loop: 2,
  alt: "One wide tube splits into eight narrower ones. Dots move quickly in the single tube and at a third of the speed in the branches. Two arrows for the speeds have lengths of three to one.",
  caption: "Each branch has 3/8 of the area of the first tube. Eight of them add up to 3 times the area, so the blood moves at a third of the speed. All the tubes are round and their widths are to scale, but the place where they split is only sketched. The speeds are averages, and nothing leaks out on the way.",
  draw(t) {
    const R = 15, r = R * Math.sqrt(BRANCH.A), yc = 113, a = 106, b = 166, gap = 26, Y = (i: number): number => yc + (i - 3.5) * gap, d = b - a, slow = (BRANCH.v1 + BRANCH.v2) / 2, T1 = a / BRANCH.v1, T2 = d / slow;
    let s = rect(0, yc - R, a + 1, 2 * R, "pp-water");
    const from = (i: number): number => yc + (i - 3.5) * 3; // where the dots for branch i lie in the wide tube
    s += area([[a, yc - R], [b, Y(0) - r], [361, Y(0) - r], [361, Y(7) + r], [b, Y(7) + r], [a, yc + R]], "pp-water") + line(b, Y(0) - r, 360, Y(0) - r, "pp-line") + line(b, Y(7) + r, 360, Y(7) + r, "pp-line");
    for (let i = 0; i < 7; i++) s += area([[361, Y(i) + r], [b, Y(i) + r], [a + d / 2, (from(i) + from(i + 1) + Y(i) + Y(i + 1)) / 4], [b, Y(i + 1) - r], [361, Y(i + 1) - r]], "pp-nut");
    s += path([[0, yc - R], [a, yc - R], [b, Y(0) - r]], "pp-line") + path([[0, yc + R], [a, yc + R], [b, Y(7) + r]], "pp-line");
    // one dot enters each branch every second, so eight a second pass through the wide tube
    for (let k = 0; k < 64; k++) {
      const u = (t + k / 8) % 8, i = (k * 3) % 8, y0 = from(i);
      if (u < T1) s += dot(u * BRANCH.v1, y0, 2.6, "pp-a pp-full");
      else if (u < T1 + T2) { const q = u - T1, x = BRANCH.v1 * q - ((BRANCH.v1 - BRANCH.v2) * q * q) / (2 * T2); s += dot(a + x, y0 + (Y(i) - y0) * (x / d), 2.6, "pp-a pp-full"); }
      else { const x = b + (u - T1 - T2) * BRANCH.v2; if (x < 358) s += dot(x, Y(i), 2.6, "pp-a pp-full"); }
    }
    return s + text(8, 24, `${sym("n", "1")} = 1`, "start") + text(8, 46, `${sym("n", "2")} = 8`, "start") + text(8, 68, `${sym("A", "2")} = ⅜${sym("A", "1")}`, "start") + arrow(30, 172, 90, 172, "pp-b") + text(24, 177, sym("v", "1"), "end") + arrow(30, 200, 50, 200, "pp-b") + text(24, 205, sym("v", "2"), "end");
  },
};
const profile: Picture = {
  entries: ["blood-velocity-profile"], title: "Halfway to the wall, still three quarters of the speed", w: 360, h: 220, still: 0,
  alt: "A tube cut lengthwise, with arrows for the speed of the fluid. The longest is in the middle, and there is none at the wall. The tips lie on a parabola. The arrow at half the radius is three quarters as long as the longest.",
  caption: "Each arrow is the speed v at one distance r from the middle. At the wall, where r = R, the fluid stands still. Halfway out it has lost only a quarter of the top speed, because r is squared in the formula. This is for smooth (laminar) flow in a round tube of even width, with the same viscosity everywhere; blood is only roughly like that.",
  draw() {
    const x = 96, y = 110, R = 88, L = 208, v = (f: number): number => L * (1 - f * f);
    return tube(20, 350, y, R) + line(20, y, 350, y, "pp-thin pp-dash") + line(x, y - R, x, y + R, "pp-thin") + path(range(-1, 1, 60).map((f): Pt => [x + v(f), y - f * R]), "pp-a pp-dash") + [-0.75, -0.5, -0.25, 0, 0.5].map((f) => arrow(x, y - f * R, x + v(f), y - f * R, "pp-b", 8)).join("")
      + mark(40, y, y + R, sym("R")) + mark(74, y - R / 2, y, "") + text(66, y - R / 4 + 5, sym("r"), "end") + text(x + L / 2 - 20, y - 8, "top speed", "middle", "pp-on") + text(x + 49, y - R / 2 - 8, "¾ of top speed", "middle", "pp-on");
  },
};

// ---------- walls under pressure ----------
export const BALLS = [{ r: 34, T: 26 }, { r: 68, T: 52 }];
const balls: Picture = {
  entries: ["wall-tension-sphere"], title: "A larger ball needs a stronger wall", w: 360, h: 200, still: 0,
  alt: "Two hollow balls cut in half, the second twice as wide. Equal arrows for the pressure push up on both halves. At the rim the pull of the wall points down, and its arrows are twice as long on the large ball.",
  caption: "Picture each ball cut in half. The pressure P pushes the halves apart, and the pull T of the wall along the cut holds them together. With twice the radius, the pressure acts on 4 times the area, but the edge of the cut is only twice as long, so each centimetre of the edge has to hold twice as much. The ball is round, and its wall is thin.",
  draw() {
    const y = 100;
    return BALLS.map(({ r, T }, i) => {
      const cx = [72, 246][i], k = i ? 4 : 2, c = sym("r");
      return area([...range(0, Math.PI, 40).map((a): Pt => [cx + r * Math.cos(a), y - r * Math.sin(a)])], "pp-water") + path(range(0, Math.PI, 40).map((a): Pt => [cx + r * Math.cos(a), y - r * Math.sin(a)]), "pp-ground") + line(cx - r, y, cx + r, y, "pp-thin pp-dash")
        + range(-1, 1, k).map((f) => arrow(cx + f * r * 0.7, y + 40, cx + f * r * 0.7, y + 4, "pp-a", 8)).join("") + text(cx + (i ? 12 : 0), y + 57, P)
        + arrow(cx - r, y, cx - r, y + T, "pp-b") + arrow(cx + r, y, cx + r, y + T, "pp-b") + text(cx + r + 7, y + T, `${i ? "2" : ""}${sym("T")}`, "start") + dot(cx, y, 2.5, "pp-line pp-full") + line(cx, y, cx + r * Math.cos(0.9), y - r * Math.sin(0.9), "pp-line") + text(cx + (r / 2) * Math.cos(0.9) - 9, y - (r / 2) * Math.sin(0.9), `${i ? "2" : ""}${c}`, "end", "pp-on");
    }).join("") + small(72, 190, "small ball") + small(246, 190, "twice the radius, the same pressure");
  },
};
export const WALLS = [{ r: 30, h: 3 }, { r: 60, h: 3 }, { r: 30, h: 6 }].map((w) => ({ ...w, stress: (w.r / w.h) * 0.1 })); // in units of the first
const walls: Picture = {
  entries: ["ventricular-wall-stress"], title: "Size raises the stress, thickness lowers it", w: 360, h: 226, still: 0,
  alt: "Three round chambers cut through the middle. The second has twice the radius of the first, and the third has a wall twice as thick. Bars below show the stress in the wall: the second has twice the stress of the first, and the third half of it.",
  caption: "The pressure P is the same in all three. With twice the radius r, the wall has to pull twice as hard. With twice the thickness h, the pull is shared by twice as much wall, so the stress is half. The chamber of the heart is treated as a hollow ball with a thin wall, which is only a simple model of it.",
  draw() {
    const cy = 76, g = 206, xs = [52, 170, 302], ring = (x: number, r: number, h: number): string => area([...range(0, 2 * Math.PI, 60).map((a): Pt => [x + (r + h) * Math.cos(a), cy + (r + h) * Math.sin(a)]), ...range(2 * Math.PI, 0, 60).map((a): Pt => [x + r * Math.cos(a), cy + r * Math.sin(a)])], "pp-a pp-full");
    return WALLS.map(({ r, h, stress }, i) => { const x = xs[i], w = 46 * stress; return dot(x, cy, r, "pp-water") + ring(x, r, h) + line(x, cy, x + r, cy, "pp-line") + dot(x, cy, 2.5, "pp-line pp-full") + text(x + r / 2, cy - 5, `${i === 1 ? "2" : ""}${sym("r")}`) + text(x - 8, cy + 20, P)
      + text(x, i === 1 ? 156 : 130, `wall ${i === 2 ? "2" : ""}${sym("h")}`) + rect(x - 46, g - 32, w, 16, "pp-area-b") + box(x - 46, g - 32, w, 16, "pp-frame") + text(x - 40 + w, g - 19, `${["", "2", half][i]}${sym("σ")}`, "start"); }).join("") + small(180, 222, "stress in the wall");
  },
};

// ---------- water through the walls ----------
export const along = (u: number): { CHP: number; BCOP: number } => ({ CHP: 48 - 80 * u, BCOP: 0 }); // counted from BCOP, for the place u along the capillary
const capillary: Picture = {
  entries: ["capillary-filtration-pressure"], title: "Out at the start, back in at the end", w: 360, h: 236, still: 0,
  alt: "A thin tube with arrows through its wall. They point out at the start, shrink along the way and point in near the end. The graph below shows the pressure CHP falling along the tube and crossing the level line BCOP where the arrows vanish.",
  caption: "The blood pressure CHP falls along the capillary, while the pull of the proteins, BCOP, stays about the same. Where CHP is larger, water is pushed out; past the crossing the pull wins, and water goes back in. Each arrow is as long as the difference NFP at that place. The straight lines are a simple sketch, and the pressures in the tissue outside are left out.",
  draw() {
    const x0 = 46, W = 270, y = 74, r = 12, base = 168, X = (u: number): number => x0 + u * W, zero = 48 / 80;
    let s = tube(x0 - 26, x0 + W + 26, y, r) + arrow(x0 - 20, y, x0 + 24, y, "pp-a") + small(x0 + 34, y + 5, "blood", "start");
    for (const u of range(0.02, 0.98, 12)) { const d = along(u).CHP - along(u).BCOP; if (d > 5) s += arrow(X(u), y - r - 2, X(u), y - r - 2 - d, "pp-b", 7); else if (d < -5) s += arrow(X(u), y - r - 2 + d, X(u), y - r - 2, "pp-c", 7); }
    s += text(X(0.32) + 18, 34, "water out", "start") + text(X(0.8), 20, "water in");
    s += area([[X(0), base - 48], [X(zero), base], [X(0), base]], "pp-area-b") + area([[X(zero), base], [X(1), base], [X(1), base + 32]]) + axes(x0, 214, W + 34, 112, "", "") + small(x0 + W + 30, 231, "distance along the capillary", "end");
    return s + line(X(zero), y + r + 2, X(zero), base, "pp-thin pp-dash") + line(X(0), base, X(1), base, "pp-c pp-dash") + line(X(0), base - 48, X(1), base + 32, "pp-a") + text(X(0.24), base - 40, sym("CHP"), "start", "pp-on") + text(X(1) + 2, base - 8, sym("BCOP"), "end", "pp-on") + mark(X(0) + 12, base - 38 - 5, base, sym("NFP"));
  },
};
export const STARLING = { Pc: 230, Pi: 30, pull: 140 }; // pull: the difference of the two oncotic pressures
const starling: Picture = {
  entries: ["net-filtration-pressure", "starling-filtration"], title: "A wall that lets proteins through pulls less", w: 360, h: 232, still: 0,
  alt: "Two sets of arrows. In each, one long arrow for the pressure in the vessel points out, and two shorter ones point back: the pressure outside and the pull of the proteins. In the lower set the pull is halved, and the push left over is about twice as large.",
  caption: "The fluid pressure P_c pushes water out; the pressure outside, P_i, and the extra proteins in the blood work against it. Above, the wall holds all proteins back, so σ is 1 and what is left over is NFP. Below, σ is ½ and the pull of the proteins counts only half, so more water leaves: the flow J is K times the net push. All lengths are examples.",
  draw() {
    const x0 = 34, { Pc, Pi, pull } = STARLING, all = `(${sym("π", "c")} − ${sym("π", "i")})`;
    let s = text(x0 + 4, 16, "out of the vessel", "start", "pp-small") + arrow(x0 + 114, 12, x0 + 144, 12, "pp-thin", 7) + line(x0, 24, x0, 222, "pp-thin");
    [1, 0.5].forEach((k, i) => {
      const y = 50 + i * 106, a = x0 + Pc - Pi, b = a - k * pull;
      s += line(x0 + Pc, y, x0 + Pc, y + 26, "pp-thin pp-dots") + arrow(x0, y, x0 + Pc, y, "pp-a") + text(x0 + 116, y - 8, sym("P", "c")) + arrow(x0 + Pc, y + 26, a, y + 26, "pp-c") + text(x0 + Pc + 8, y + 31, sym("P", "i"), "start") + arrow(a, y + 26, b, y + 26, "pp-c") + text((a + b) / 2 + (i ? 0 : 6), y + 18, i ? `${half}${all}` : all)
        + line(b, y + 26, b, y + 48, "pp-thin pp-dots") + arrow(x0, y + 48, b, y + 48, "pp-b pp-thick") + text(b + 8, y + 53, i ? `net push = ${sym("J")}/${sym("K")}` : sym("NFP"), "start") + text(352, y + 5, `${sym("σ")} = ${i ? half : 1}`, "end");
    });
    return s;
  },
};
export const KIDNEY = [{ GBHP: 55, CHP: 15, BCOP: 30 }, { GBHP: 60, CHP: 15, BCOP: 30 }].map((k) => ({ ...k, NFP: k.GBHP - k.CHP - k.BCOP }));
const kidney: Picture = {
  entries: ["glomerular-net-filtration-pressure", "glomerular-filtration-rate"], title: "A small difference between large pressures", w: 360, h: 236, still: 0,
  alt: "Two pairs of columns. In the first pair, 55 is matched by 30, 15 and a rest of 10. In the second pair, 60 is matched by 30, 15 and a rest of 15.",
  caption: "The blood pressure GBHP in the filter has to beat two others, BCOP and CHP, and the small rest, NFP, is what filters. On the left are the average numbers of the example on this site, in mmHg. On the right GBHP is 5 mmHg higher and nothing else changes, so NFP is half as large again, and with the same K_f so is GFR. That is only the sum: in a living kidney BCOP rises when more is filtered.",
  draw() {
    const g = 196, k = 2.9;
    return KIDNEY.map(({ GBHP, CHP, BCOP, NFP }, i) => {
      const x = 58 + i * 160, w = 44, X = x + w + 6; let y = g, s = framed(x, g - GBHP * k, w, GBHP * k, "pp-area") + text(x + w / 2, g - (GBHP * k) / 2 + 5, String(GBHP));
      for (const [v, cls] of [[BCOP, "pp-water"], [CHP, "pp-glass"], [NFP, "pp-area-b"]] as const) { y -= v * k; s += framed(X, y, w, v * k, cls) + text(X + w / 2, y + (v * k) / 2 + 5, String(v)); if (!i) s += text(X + w + 5, y + (v * k) / 2 + 5, sym(v === BCOP ? "BCOP" : v === CHP ? "CHP" : "NFP"), "start"); }
      return s + (i ? "" : text(x - 5, g - (GBHP * k) / 2 + 5, sym("GBHP"), "end")) + text(x + w + 3, 221, i ? `1.5 × ${sym("GFR")}` : sym("GFR"));
    }).join("") + line(48, g, 330, g, "pp-ground");
  },
};
export const RENAL = { RBF: 1050, Hct: 0.45, RPF: 578, FF: 0.19, GFR: 110 };
const bands: Picture = {
  entries: ["renal-plasma-flow", "filtration-fraction"], title: "How much of the blood is filtered", w: 360, h: 208, still: 0,
  alt: "A wide band for the blood flow splits into red cells and plasma. The plasma band then splits again: a thin band is filtered, and the rest stays in the blood.",
  caption: "The width of each band is a flow. Of the blood that enters the kidneys, the red cells take the share Hct, and of the plasma that is left only the share FF passes the filter. The numbers are those of the examples on this site: 1050 mL of blood per minute, Hct 0.45 and FF 0.19. In the blood itself, cells and plasma are mixed.",
  draw() {
    const k = 0.12, { RBF, Hct, FF } = RENAL, W = RBF * k, c = W * Hct, p = W - c, f = p * FF, y = 36, x1 = 70, x2 = 120, x3 = 214, x4 = 258, py = y + c + 20, fy = py + p - f + 18;
    return framed(8, y, x1 - 8, W, "pp-area") + area([[x1, y], [x2, y - 14], [x2, y - 14 + c], [x1, y + c]], "pp-area-b") + framed(x2, y - 14, 232, c, "pp-area-b") + area([[x1, y + c], [x2, py], [x2, py + p], [x1, y + W]], "pp-water") + framed(x2, py, x3 - x2, p, "pp-water")
      + area([[x3, py], [x4, py], [x4, py + p - f], [x3, py + p - f]], "pp-water") + framed(x4, py, 352 - x4, p - f, "pp-water") + area([[x3, py + p - f], [x4, fy], [x4, fy + f], [x3, py + p]], "pp-a pp-full") + rect(x4, fy, 352 - x4, f, "pp-a pp-full")
      + text(39, y + W / 2 - 3, sym("RBF")) + small(39, y + W / 2 + 15, "1050") + text(236, y - 14 + c / 2 + 5, `red cells: ${sym("RBF")} × ${sym("Hct")}`) + text(167, py + p / 2 - 3, sym("RPF")) + small(167, py + p / 2 + 15, "578") + small(305, py + (p - f) / 2 + 5, "not filtered") + text(x3 - 6, fy + f + 2, `${sym("GFR")} = ${sym("FF")} × ${sym("RPF")}: 110`, "end") + small(12, 22, "mL/min", "start");
  },
};
export const CLEAR = { dots: 24, ratio: 8 }; // the urine is 8 times as concentrated as the plasma
const clearance: Picture = {
  entries: ["renal-clearance"], title: "The same amount in more liquid", w: 360, h: 206, still: 0,
  alt: "A small box of urine and a box of plasma eight times as large. Both hold 24 dots, crowded in the small box and far apart in the large one.",
  caption: "The small box is the urine made in one minute, and its 24 dots are the amount of a substance that leaves with it. In the plasma the same substance is thinner, here 8 times, which is just an example. The large box is the plasma that holds the same 24 dots: that volume per minute is the clearance Cl. It counts only what leaves with the urine.",
  draw() {
    const w = 54, h = 54, W = 216, H = 108, y = 150;
    const load = (x: number, w: number, h: number, j = 0.22): string => range(0, 23, 23).map((i) => dot(x + (w * ((i % 6) + 0.5 + j * Math.sin(i * 5))) / 6, y - h + (h * (Math.floor(i / 6) + 0.5 + j * Math.cos(i * 7))) / 4, 2.4, "pp-a pp-full")).join("");
    return framed(20, y - h, w, h, "pp-area-b") + load(20, w, h, 0.1) + framed(136, y - H, W, H, "pp-water") + load(136, W, H)
      + text(47, y - h - 12, sym("U", "Q")) + text(47, y + 20, "urine") + small(62, y + 40, `concentration ${sym("U", "C")}`) + text(244, y - H - 12, sym("Cl")) + text(244, y + 20, "plasma") + small(244, y + 40, `concentration ${sym("P", "C")}`) + text(105, y - 26, "24 dots", "middle", "pp-small") + arrow(84, y - 14, 126, y - 14, "pp-line", 8) + arrow(126, y - 14, 84, y - 14, "pp-line", 8);
  },
};

// ---------- breathing ----------
export const LUNG = { RV: 1500, ERV: 1500, VT: 500, IRV: 2500 };
/** Air in the lungs, in mL, after t of the 8 seconds of the drawing. */
export function lungs(t: number): number {
  const FRC = LUNG.RV + LUNG.ERV, TLC = FRC + LUNG.VT + LUNG.IRV, go = (a: number, b: number, u: number): number => a + ((b - a) * (1 - Math.cos(Math.PI * u))) / 2;
  if (t < 3.2 || t > 6.4) return FRC + (LUNG.VT * (1 - Math.cos((2 * Math.PI * t) / 1.6))) / 2;
  return t < 4.4 ? go(FRC, TLC, (t - 3.2) / 1.2) : t < 5.8 ? go(TLC, LUNG.RV, (t - 4.4) / 1.4) : go(LUNG.RV, FRC, (t - 5.8) / 0.6);
}
const spiro: Picture = {
  entries: ["total-lung-capacity", "vital-capacity", "inspiratory-capacity", "functional-residual-capacity"], title: "Quiet breaths and one deep breath", w: 360, h: 232, still: 5.8, loop: 8,
  alt: "A curve of the air in the lungs against time: two small waves, then one deep breath in and out as far as possible, then a small wave. Brackets beside it mark the four volumes RV, ERV, V T and IRV and the four capacities IC, FRC, VC and TLC that they add up to.",
  caption: "The curve shows how much air is in the lungs during two quiet breaths, then the deepest breath in and the farthest breath out. Even then the residual volume RV stays behind. The brackets show which volumes each capacity adds up. The heights are to scale for the example on this site, 6000 mL in all; other people have other volumes, and time is shortened.",
  draw(t) {
    const g = 212, x0 = 14, s = 21, Y = (v: number): number => g - v * 0.0315, { RV, ERV, VT, IRV } = LUNG, FRC = RV + ERV, TLC = FRC + VT + IRV, at = (u: number): Pt => [x0 + u * s, Y(lungs(u))];
    return rect(x0, Y(RV), 8 * s, g - Y(RV), "pp-area") + axes(x0, g, 178, 206, "", "") + small(x0 + 172, g + 16, "time", "end") + small(x0 + 7, 16, "air in the lungs", "start") + [RV, FRC, FRC + VT, TLC].map((v) => line(x0, Y(v), 318, Y(v), "pp-thin pp-dash")).join("") + path(range(0, 8, 160).map(at), "pp-line") + path(range(0, Math.max(t, 0.02), 160).map(at), "pp-a pp-thick") + dot(...at(t), 5, "pp-a pp-full")
      + mark(194, g, Y(RV), sym("RV"), "pp-on") + mark(194, Y(RV), Y(FRC), sym("ERV"), "pp-on") + mark(194, Y(FRC), Y(FRC + VT), sym("V", "T"), "pp-on") + mark(194, Y(FRC + VT), Y(TLC), sym("IRV"), "pp-on") + mark(238, g, Y(FRC), "") + text(245, (g + Y(RV)) / 2 + 5, sym("FRC"), "start", "pp-on") + mark(238, Y(FRC), Y(TLC), sym("IC"), "pp-on") + mark(282, Y(RV), Y(TLC), sym("VC"), "pp-on") + mark(318, g, Y(TLC), sym("TLC"), "pp-on");
  },
};
export const BREATHS = [{ RR: 2, VT: 4, VD: 1 }, { RR: 4, VT: 2, VD: 1 }].map((b) => ({ ...b, VA: b.RR * (b.VT - b.VD) }));
const breaths: Picture = {
  entries: ["alveolar-ventilation"], title: "Few deep breaths against many shallow ones", w: 360, h: 218, still: 0,
  alt: "Columns for the breaths taken in the same time. On the left are two tall ones, on the right four of half the height. The bottom part of every column, equally high in all, is dead space. The parts above it add up to 6 on the left and 4 on the right.",
  caption: "Each column is one breath, and both sides move the same air in the same time. But every breath first has to fill the dead space V_D again, the part that takes no part in the exchange of gas. So 6 of the 8 parts are of use on the left, and only 4 on the right. The dead space is taken as the same for deep and shallow breaths, and all the sizes are examples.",
  draw() {
    const g = 158, u = 30, w = 30;
    return BREATHS.map(({ RR, VT, VD, VA }, i) => {
      const x0 = [58, 202][i], gap = 36;
      return range(0, RR - 1, RR - 1).map((j) => framed(x0 + j * gap, g - VT * u, w, (VT - VD) * u, "pp-water") + range(1, VT - 1, VT - 2 || 1).map((k) => (k < VT ? line(x0 + j * gap, g - k * u, x0 + j * gap + w, g - k * u, "pp-thin") : "")).join("") + framed(x0 + j * gap, g - VD * u, w, VD * u, "pp-area-b") + text(x0 + j * gap + w / 2, g - 10, sym("V", "D"))).join("")
        + mark(x0 - 9, g, g - VT * u, "") + text(x0 - 16, g - (VT * u) / 2 + 5, sym("V", "T"), "end") + text(x0 + (RR * gap) / 2 - 3, g + 21, i ? "4 breaths" : "2 breaths") + text(x0 + (RR * gap) / 2 - 3, g + 44, `of use: ${VA} parts`);
    }).join("") + line(20, g, 352, g, "pp-ground");
  },
};
const WET = 47, O2 = 0.21;
export const AIR = [760, 380].map((PB) => ({ PB, moist: (PB - WET) * O2 }));
const moist: Picture = {
  entries: ["inspired-oxygen-pressure"], title: "Water vapour takes its part first", w: 360, h: 236, still: 0,
  alt: "Two columns of moist air, one for 760 mmHg and one for 380 mmHg. The strip of water vapour is equally high in both. Of the rest, 21 per cent is oxygen: about 150 mmHg in the first column and 70 in the second.",
  caption: "In the airways the air becomes warm and moist, and at 37 °C the water vapour always takes 47 mmHg, however low the pressure outside. Oxygen gets 21% of what is left. At half the pressure of sea level, far up a mountain, that is a little less than half as much oxygen pressure. The numbers are for ordinary air, fully moist.",
  draw() {
    const g = 206, k = 0.25;
    return AIR.map(({ PB, moist: o }, i) => {
      const x = 74 + i * 150, w = 56, top = g - PB * k;
      return framed(x, top, w, WET * k, "pp-water") + framed(x, top + WET * k, w, (PB - WET) * k - o * k, "pp-nut") + framed(x, g - o * k, w, o * k, "pp-area") + mark(x - 9, g, top, "") + text(x - 16, (g + top) / 2 + 5, sym("P", "B"), "end")
        + text(x + w + 6, top + 10, i ? "47" : `${sym("P", "H₂O")} 47`, "start") + text(x + w + 6, g - (o * k) / 2 + 5, `${i ? "" : `${sym("P", "iO₂")} `}${Math.round(o)}`, "start") + small(x + w / 2, (top + WET * k + g - o * k) / 2 - 3, "other") + small(x + w / 2, (top + WET * k + g - o * k) / 2 + 12, "gases") + text(x + w / 2, g + 21, `${PB} mmHg`);
    }).join("") + line(16, g, 344, g, "pp-ground");
  },
};
export const SAC = { in: 12, R: 0.8, CO2: 4, O2: 7 };
const sac: Picture = {
  entries: ["alveolar-gas-equation", "respiratory-quotient"], title: "Five oxygen out, four carbon dioxide in", w: 360, h: 232, still: 0,
  alt: "Two balls of air above a tube of blood. The first, the air breathed in, holds 12 full dots for oxygen. The second, the air in an air sac, holds 7 full dots and 4 open ones for carbon dioxide. Arrows show 5 oxygen going into the blood and 4 carbon dioxide coming out of it.",
  caption: "Each dot is an equal share of pressure. On the left is the moist air that comes in. On the right the blood has taken 5 parts of oxygen and given back 4 of carbon dioxide, so R (the respiratory quotient, RQ) = 4/5 = 0.8, and 12 − 4/0.8 = 7 parts are left. This is an ideal lung in a body in a steady state: a small correction and the nitrogen are left out, and the 12 and the 4 are only examples.",
  draw() {
    const cy = 82, R = 56, by = 176, at = (cx: number, k: number, from = 0): Pt[] => range(from, from + k - 1, k - 1).map((i) => { const q = R * 0.84 * Math.sqrt((i + 0.6) / 12), a = i * 2.39996; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
    return [84, 252].map((cx) => dot(cx, cy, R, "pp-line")).join("") + at(84, 12).map(([x, y]) => dot(x, y, 5, "pp-a pp-full")).join("") + at(252, 7, 4).map(([x, y]) => dot(x, y, 5, "pp-a pp-full")).join("") + at(252, 4).map(([x, y]) => dot(x, y, 5, "pp-b")).join("")
      + arrow(150, cy, 186, cy, "pp-line") + rect(8, by - 14, 344, 28, "pp-water") + line(8, by - 14, 352, by - 14, "pp-ground") + line(8, by + 14, 352, by + 14, "pp-ground") + text(60, by + 5, "blood")
      + arrow(232, cy + R + 2, 232, by + 4, "pp-a") + arrow(272, by + 4, 272, cy + R + 2, "pp-b") + text(224, 157, "5 O₂", "end") + text(281, 157, "4 CO₂", "start") + text(84, 17, `${sym("P", "iO₂")}: 12`) + text(252, 17, `${sym("P", "AO₂")}: 7, ${sym("P", "ACO₂")}: 4`)
      + dot(76, 217, 5, "pp-a pp-full") + small(87, 222, "oxygen", "start") + dot(180, 217, 5, "pp-b") + small(191, 222, "carbon dioxide", "start");
  },
};
export const BAGS = [1, 0.5].map((C) => ({ C, r: (p: number): number => 46 * (1 + C * p) ** (1 / 3) }));
const bags: Picture = {
  entries: ["lung-compliance"], title: "The same push, twice the extra air", w: 360, h: 216, still: 2, loop: 4,
  alt: "Two balls of the same size are filled from one pipe at the same pressure. The soft one gains twice as much volume as the stiff one, as two bars below them show.",
  caption: "Both balls start at the same size, the dashed circles, and get the same extra pressure ΔP. The soft one gains twice the volume, so its compliance is twice as large. The balls are drawn to scale by volume, which is why the difference in width looks so small. Real lungs are not equally stretchy at every size.",
  draw(t) {
    const p = (1 - Math.cos((Math.PI * t) / 2)) / 2, cy = 76, y = 152;
    return path([[84, y - 14], [84, y], [276, y], [276, y - 14]], "pp-ground") + line(180, y, 180, y + 16, "pp-ground") + BAGS.map(({ C, r }, i) => { const cx = 84 + i * 192, R = r(p), top = cy + 58 - R; return line(cx, top + R, cx, y, "pp-ground") + dot(cx, top, R, "pp-glass") + dot(cx, top, R, "pp-ring") + dot(cx, cy + 58 - 46, 46, "pp-dashed") + text(cx, top + 5, i ? "stiff" : "soft", "middle", "pp-on")
      + text(cx - 50, 194, `${D}${sym("V")}`, "end") + box(cx - 44, 181, 96 * C, 16, "pp-dashed") + rect(cx - 44, 181, 96 * C * p, 16, "pp-area-b"); }).join("") + (p > 0.08 ? arrow(180, y + 46, 180, y + 46 - 34 * p, "pp-b", Math.min(9, 25 * p)) : "") + text(180, 212, `${D}${P}`);
  },
};
export const SERIES = { V: 100, L: 80, W: 120 }; // the pressures that the lungs and the chest wall need for the same extra volume
const series: Picture = {
  entries: ["compliance-lung-chest-wall"], title: "Two things to stretch at once", w: 360, h: 232, still: 0,
  alt: "Three straight lines of extra volume against extra pressure. At one volume, marked by a level line, the lungs need a shorter push and the chest wall a longer one. The line for both together needs the two pushes added, and is the least steep.",
  caption: "The slope of each line is a compliance: C_L for the lungs, C_W for the chest wall and C_T for both together. For the same extra volume ΔV, the lungs need one push and the chest wall another, each equal to ΔV divided by its compliance. Both have to stretch, so the two pushes add up: that is why the formula adds 1/C_L and 1/C_W, and why the line for both is the least steep. The slopes are examples, and they belong to one volume of the lungs, because compliance changes as they fill.",
  draw() {
    const x0 = 44, g = 196, { V, L, W } = SERIES, y = g - V, end = 168, ray = (p: number, cls: string): string => { const f = Math.min(end / V, 300 / p); return line(x0, g, x0 + p * f, g - V * f, cls); };
    return axes(x0, g, 306, 188, `${D}${P}`, `${D}${sym("V")}`) + line(x0, y, x0 + L + W, y, "pp-thin pp-dash") + ray(L, "pp-a") + ray(W, "pp-c pp-dash") + ray(L + W, "pp-b") + text(x0 + 132, 24, "lungs", "end", "pp-on") + text(x0 + 206, 24, "chest wall", "start", "pp-on") + text(x0 + 294, 74, "both", "middle", "pp-on")
      + dot(x0 + L, y, 4.5, "pp-a pp-full") + dot(x0 + W, y, 4.5, "pp-c pp-full") + dot(x0 + L + W, y, 4.5, "pp-b pp-full") + [L, L + W].map((d) => line(x0 + d, y, x0 + d, g + 18, "pp-thin pp-dots")).join("")
      + arrow(x0, g + 13, x0 + L, g + 13, "pp-a", 8) + arrow(x0 + L, g + 13, x0 + L + W, g + 13, "pp-c", 8) + small(x0 + L / 2, g + 30, "lungs") + small(x0 + L + W / 2, g + 30, "chest wall");
  },
};
export const FICK = [{ A: 1, T: 1 }, { A: 2, T: 1 }, { A: 1, T: 0.5 }].map((f) => ({ ...f, flow: f.A / f.T }));
const fick: Picture = {
  entries: ["diffusion-flux-membrane"], title: "Twice the area, or half the thickness", w: 360, h: 214, still: 0,
  alt: "Three pieces of membrane with gas above them. Three arrows pass through the first. The second is twice as wide and lets six through. The third is as wide as the first but half as thick, and also lets six through.",
  caption: "The number of arrows shows how much gas passes per second. Twice the area A gives twice the flow, and so does half the thickness T. The wall between air and blood in the lungs has a very large area and is very thin, so it lets gas through quickly. The gas, the membrane material and the difference in pressure ΔP are the same in all three.",
  draw() {
    const top = 78, xs = [14, 114, 262], w = 58, V = sym("V̇");
    return FICK.map(({ A, T, flow }, i) => {
      const x = xs[i], W = w * A, h = 36 * T, y = top, k = flow * 3;
      return spread(14 * A, x, y - 46, W, 38).map(([a, b]) => dot(a, b, 2.4, "pp-a pp-full")).join("") + spread(4 * A, x, y + h + 34, W, 26).map(([a, b]) => dot(a, b, 2.4, "pp-a pp-full")).join("") + framed(x, y, W, h, "pp-block") + range(0, k - 1, k - 1).map((j) => { const X = x + (W * (j + 0.5)) / k; return arrow(X, y - 4, X, y + h + 26, "pp-b", 7); }).join("")
        + text(x + W / 2, 18, `${A > 1 ? "2" : ""}${sym("A")}`) + (i === 1 ? "" : mark(x + W + 8, y, y + h, `${T < 1 ? half : ""}${sym("T")}`)) + text(x + W / 2, 204, `${flow > 1 ? "2" : ""}${V}`);
    }).join("");
  },
};
export const BUBBLES = [{ r: 24, skins: 2 }, { r: 48, skins: 2 }, { r: 24, skins: 1 }].map((b) => ({ ...b, P: (2 * b.skins * 24) / b.r }));
const bubbles: Picture = {
  entries: ["bubble-pressure", "alveolus-pressure"], title: "Small bubbles press harder", w: 360, h: 218, still: 0,
  alt: "Three bubbles with bars for the extra pressure inside. A small soap bubble has the longest bar. A soap bubble twice as wide has half of that. A small bubble of air in water has only one surface and also half.",
  caption: "The surface of a liquid pulls itself together and squeezes the air inside: the smaller the bubble, the higher the extra pressure P. A soap bubble is a thin film with two surfaces, one inside and one outside. A bubble of air in a liquid has one, and so half the pressure at the same radius. The surface tension γ is the same in all three, and the film is drawn far too thick.",
  draw() {
    const cy = 64, g = 172, xs = [56, 176, 300], F = [["4", "r"], ["4", "2r"], ["2", "a"]];
    return rect(252, cy - 48, 96, 96, "pp-water") + BUBBLES.map(({ r, skins, P: p }, i) => {
      const x = xs[i], label = (s: string): string => s.replace(/[a-z]/, (c) => sym(c));
      return (skins > 1 ? dot(x, cy, r + 5, "pp-water") : "") + dot(x, cy, r, "pp-nut") + (skins > 1 ? dot(x, cy, r + 5, "pp-ring") : "") + dot(x, cy, r, "pp-ring") + line(x, cy, x + r, cy, "pp-line") + dot(x, cy, 2, "pp-line pp-full") + text(x + r / 2 - 1, cy - 5, label(["r", "2r", "a"][i]), "middle", i === 1 ? "pp-on" : "")
        + small(x, 134, ["soap bubble", "twice as wide", "air in water"][i]) + rect(x - 40, g - 24, 20 * p, 14, "pp-area-b") + box(x - 40, g - 24, 20 * p, 14, "pp-frame") + text(x, g + 14, `${P} = ${F[i][0]}${sym("γ")}/${label(F[i][1]).replace(/^2(.*)$/, "(2$1)")}`);
    }).join("") + small(180, 210, "extra pressure inside");
  },
};

// ---------- energy of the body ----------
export const MEAL = { kJ: 1000, perLitre: 20, rates: [{ P: 400, t: 2500 }, { P: 200, t: 5000 }] };
const meal: Picture = {
  entries: ["metabolic-rate-food", "metabolic-rate-oxygen"], title: "The same food, used fast or slowly", w: 360, h: 220, still: 0,
  alt: "A graph of power against time with two rectangles of equal area. One is 400 watts high and 2500 seconds long. The other is half as high and twice as long. Each is made of ten squares.",
  caption: "The area of each block is the energy, 1000 kJ of food in both. At a steady 400 watts it lasts 2500 seconds, and at half that rate twice as long. Each square is 100 kJ, and to release that the body uses about 5 litres of oxygen, whatever the food. The upper block is two squares high, so it uses oxygen twice as fast as the lower one: the oxygen used each second tells the metabolic rate P.",
  draw() {
    const x0 = 50, u = 28, one = (g: number, rows: number, cols: number, P: string, t: string): string => axes(x0, g, 300, rows * u + 18, "", "") + range(0, rows - 1, Math.max(1, rows - 1)).filter((r, i) => i < rows).map((r) => range(0, cols - 1, cols - 1).map((c) => framed(x0 + c * u, g - (r + 1) * u, u, u, rows > 1 ? "pp-area" : "pp-area-b")).join("")).join("") + text(x0 - 6, g - rows * u + 6, P, "end") + text(x0 + cols * u, g + 18, t);
    return one(90, 2, 5, "400 W", "2500 s") + one(182, 1, 10, "200 W", "5000 s") + text(x0 + 8, 24, sym("P"), "start") + text(346, 72, sym("t")) + text(x0 + 5 * u + 16, 40, `${sym("E")} = 1000 kJ`, "start") + text(x0 + 5 * u + 16, 62, "both times", "start", "pp-small") + rect(66, 200, 14, 14, "pp-area") + box(66, 200, 14, 14, "pp-frame") + small(88, 212, "100 kJ, about 5 litres of oxygen", "start");
  },
};
const DRY = 3.4; // seconds until the drop is gone
/** Radius of a drop that loses the same mass each second. */
export const drop = (t: number): number => 17 * Math.max(0, 1 - t / DRY) ** (1 / 3);
const sweat: Picture = {
  entries: ["evaporative-cooling"], title: "Only the sweat that dries cools the skin", w: 360, h: 222, still: 1.3, loop: 4.5,
  alt: "Two drops on a warm wall that stands for the skin. The upper one shrinks as vapour leaves it, and an arrow shows heat flowing from the skin into it. The lower one runs down and falls to the floor, with no such arrow.",
  caption: "The upper drop turns into vapour, and the heat for that, 2430 kJ for each kilogram, comes out of the skin. It loses the same mass each second, so the cooling power P stays the same until it is gone. The lower drop falls off as liquid and does not cool in this way. All the heat is taken to come from the skin, and the air must be able to take up the vapour.",
  draw(t) {
    const sx = 74, y1 = 58, r = drop(t), y2 = Math.min(118 + 9 * t * t, 204);
    let s = rect(12, 14, sx - 12, 160, "pp-area-b") + path([[12, 14], [sx, 14], [sx, 174], [12, 174]], "pp-line") + text(42, 126, "skin") + line(12, 212, 348, 212, "pp-ground");
    if (r > 0) s += area([[sx, y1 - r], ...range(-Math.PI / 2, Math.PI / 2, 20).map((a): Pt => [sx + r * Math.cos(a), y1 + r * Math.sin(a)])], "pp-a pp-full") + arrow(26, y1, sx - 4, y1, "pp-b pp-thick", 11) + text(44, y1 - 12, P) + small(88, 24, "vapour", "start");
    for (let k = 0; k < 12; k++) { const born = 0.1 + k * 0.28, q = (t - born) / 1.1; if (born < DRY && q > 0 && q < 1) s += dot(sx + 8 + 70 * q, y1 - 6 + ((k * 7) % 13) - 26 * q, 2.4 * (1 - q * 0.7), "pp-c pp-full"); }
    s += y2 < 204 ? dot(sx + 8, y2, 8, "pp-a pp-full") : area(range(0, Math.PI, 16).map((a): Pt => [sx + 8 + 18 * Math.cos(a), 211 - 6 * Math.sin(a)]), "pp-a pp-full");
    return s + text(172, 46, "dries: takes heat", "start") + text(172, 65, "from the skin", "start") + text(172, 126, "drips off: does not", "start") + text(172, 145, "cool in this way", "start");
  },
};

// Added 26 December 2026.
export const SKULL = [{ MAP: 90, ICP: 10 }, { MAP: 90, ICP: 30 }].map((s) => ({ ...s, CPP: s.MAP - s.ICP }));
const skull: Picture = {
  entries: ["cerebral-perfusion-pressure"], title: "What is left to push blood through the brain", w: 360, h: 226, still: 0,
  alt: "Left: a closed box, the skull. A blood vessel enters from below, splits into thin branches and leaves again, with arrows pressing on it. Right: two columns 90 high. In the first the lower 10 are ICP and 80 are left as CPP. In the second ICP is 30 and 60 are left.",
  caption: "The arteries push blood into the head with their average pressure, MAP. The skull is a closed box, and the pressure inside it, ICP, presses on the vessels and works against the inflow. What is left to drive the blood is the difference, CPP. In this example the pressure in the skull rises from 10 to 30 mmHg while MAP stays at 90, so CPP falls from 80 to 60 mmHg.",
  draw() {
    const way = (y: number): Pt[] => [[46, 138], [46, y + 12], [58, y], [118, y], [130, y + 12], [130, 138]];
    let s = `<rect x="12" y="26" width="152" height="124" rx="34" class="pp-block"/><rect x="19" y="33" width="138" height="110" rx="28" class="pp-nut"/>` + text(88, 18, "skull");
    for (const y of [66, 88, 110]) s += path(way(y), "pp-b");
    s += arrow(46, 196, 46, 138, "pp-b pp-thick", 11) + arrow(130, 138, 130, 196, "pp-b", 9) + text(38, 190, "MAP", "end") + text(88, 214, "blood in and out", "middle", "pp-small");
    for (const x of [72, 104]) s += arrow(x, 43, x, 62, "pp-a", 7) + arrow(x, 135, x, 114, "pp-a", 7);
    for (const y of [94, 116]) s += arrow(24, y, 42, y, "pp-a", 7) + arrow(152, y, 134, y, "pp-a", 7);
    s += text(88, 54, "ICP", "middle", "pp-on");
    const g = 186, k = 1.6;
    SKULL.forEach(({ MAP, ICP, CPP }, i) => { const x = 216 + 74 * i; s += framed(x, g - k * MAP, 62, k * CPP, "pp-area-b") + framed(x, g - k * ICP, 62, k * ICP, "pp-area") + text(x + 31, g - k * (ICP + CPP / 2) - 4, "CPP") + text(x + 31, g - k * (ICP + CPP / 2) + 14, String(CPP)) + text(x + 31, g - (k * ICP) / 2 + 5, `ICP ${ICP}`, "middle", "pp-small"); });
    return s + line(206, g - k * 90, 356, g - k * 90, "pp-line pp-dash") + text(282, g - k * 90 - 9, "MAP 90") + small(282, 214, "pressures in mmHg");
  },
};
const pipe = (x1: number, y1: number, x2: number, y2: number, w: number, cls: string): string => { const L = Math.hypot(x2 - x1, y2 - y1), a = ((y1 - y2) / L) * (w / 2), b = ((x2 - x1) / L) * (w / 2); return area([[x1 + a, y1 + b], [x2 + a, y2 + b], [x2 - a, y2 - b], [x1 - a, y1 - b]], cls) + dot(x2, y2, w / 2, cls); };
const deadAir: Picture = {
  entries: ["total-dead-space"], title: "Air that never meets the blood", w: 360, h: 236, still: 0,
  alt: "A windpipe branches twice into four tubes, each ending in a round air sac. All tubes are tinted. Blood flows past three of the sacs. The vessel of the fourth is closed and empty, and that sac has a second tint.",
  caption: "The air that fills the tubes never reaches an air sac, so it exchanges no gas: this is the anatomical dead space V_anat. A sac that no blood flows past exchanges none either: this is the alveolar dead space V_alv. In healthy lungs nearly every sac works, so V_alv is close to zero. Tubes of breathing equipment do not count, and the sketch is not to scale: a real lung has far more branches and sacs.",
  draw() {
    const xs = [36, 94, 152, 210], tubes: [number, number, number, number, number][] = [[123, 8, 123, 54, 18], [123, 54, 65, 88, 14], [123, 54, 181, 88, 14], ...xs.map((x, i): [number, number, number, number, number] => [i < 2 ? 65 : 181, 88, x, 128, 10])];
    let s = tubes.map(([a, b, c, d, w]) => pipe(a, b, c, d, w + 3, "pp-dark")).join("");
    xs.forEach((x, i) => {
      s += dot(x, 146, 22, "pp-nut") + (i === 3 ? dot(x, 146, 22, "pp-area-b") : "") + rect(x - 26, 173, 52, 14, i === 3 ? "pp-nut" : "pp-area") + line(x - 26, 173, x + 26, 173, "pp-line") + line(x - 26, 187, x + 26, 187, "pp-line");
      s += i === 3 ? line(x - 26, 168, x - 26, 192, "pp-ground") : [-18, -6, 6, 18].map((d) => dot(x + d, 180, 3.5, "pp-b pp-full")).join("");
    });
    s += tubes.map(([a, b, c, d, w]) => pipe(a, b, c, d, w, "pp-water")).join("");
    return s + text(146, 28, `${sym("V", "anat")}: air in the tubes`, "start") + text(242, 138, `${sym("V", "alv")}: air in a`, "start") + text(242, 156, "sac without", "start") + text(242, 174, "blood flow", "start") + small(94, 207, "blood flows past these sacs") + text(180, 229, `${sym("V", "D")} = ${sym("V", "anat")} + ${sym("V", "alv")}`);
  },
};
export const EFFORT = [5, 10].map((P) => ({ P, V: 500, W: P * 98.0665 * 500e-6 })); // cmH₂O, mL and joules
const effort: Picture = {
  entries: ["work-of-breathing"], title: "Pressure times volume is work", w: 360, h: 226, still: 0,
  alt: "Left: a piston of area A pushed by a force F moves a distance d and drives air through a tube into a balloon. Right: a graph of pressure against volume with two rectangles of the same width, one 5 high marked 0.25 joules and one 10 high marked 0.5 joules.",
  caption: "Here a piston stands in for the breathing muscles. Its force F is the pressure times its area A, and A times the distance d is the volume moved, so force times distance is P times V: the area of the rectangle. If stiff lungs or narrow airways need twice the pressure for the same breath, the work is the whole dashed rectangle, twice as large. This is for one breath, with the pressure taken as constant, and the numbers are only an example.",
  draw() {
    const y = 70, gx = 226, g = 172, k = 11, W = 112;
    let s = rect(36, y - 24, 46, 48, "pp-area") + rect(82, y - 24, 22, 48, "pp-water") + path([[28, y - 24], [104, y - 24], [104, y - 5], [118, y - 5]], "pp-ground") + path([[28, y + 24], [104, y + 24], [104, y + 5], [118, y + 5]], "pp-ground") + dot(140, y, 23, "pp-water") + dot(140, y, 23, "pp-line") + rect(101, y - 4, 20, 8, "pp-water");
    s += line(36, y - 24, 36, y + 24, "pp-thin pp-dash") + rect(80, y - 23, 7, 46, "pp-nut") + arrow(44, y, 79, y, "pp-b") + text(56, y - 8, sym("F")) + span(36, y + 34, 82, y + 34, sym("d")) + text(142, y + 5, "lung") + text(84, y - 34, `piston of area ${sym("A")}`);
    s += text(12, 152, `${sym("F")} = ${P}${sym("A")}`, "start") + text(12, 174, `${sym("V")} = ${sym("A")}${sym("d")}`, "start") + text(12, 196, `${sym("W")} = ${sym("F")}${sym("d")} = ${P}${sym("V")}`, "start");
    s += rect(gx, g - 10 * k, W, 5 * k, "pp-area-b") + rect(gx, g - 5 * k, W, 5 * k, "pp-area") + path([[gx, g - 10 * k], [gx + W, g - 10 * k], [gx + W, g]], "pp-b pp-dash") + path([[gx, g - 5 * k], [gx + W, g - 5 * k]], "pp-a") + axes(gx, g, 130, 134, "", P) + text(gx + 8, g - 10 * k - 12, "cmH₂O", "start", "pp-small");
    return s + text(gx - 6, g - 5 * k + 5, "5", "end") + text(gx - 6, g - 10 * k + 5, "10", "end") + text(gx + W - 6, g + 18, "500 mL") + text(gx + 20, g + 18, sym("V")) + text(gx + W / 2, g - 22, `${sym("W")} ≈ 0.25 J`) + text(gx + W / 2, g - 88, "stiff or narrow:", "middle", "pp-small") + text(gx + W / 2, g - 68, `${sym("W")} ≈ 0.5 J`);
  },
};

export const BODY: Picture[] = [beat, output, pulses, difference, standing, narrower, branching, profile, balls, walls, capillary, starling, kidney, bands, clearance, spiro, breaths, moist, sac, bags, series, fick, bubbles, meal, sweat, skull, deadAir, effort];
