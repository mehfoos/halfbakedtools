// Adjustable drawings of physics in living things: blood, breath, nerves, cells, muscles and eyes. Organs are only simple shapes.
import { area, arrow, box, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Control, type Live, type Values } from "./core.ts";
import { colour } from "./light.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

/** The constants of the records (a test compares them). */
export const K = { R: 8.314462618, F: 96485.3321233, h: 6.62607015e-34, c: 299792458, m_e: 9.1093837139e-31 };
export const MMHG = 133.322387415; // pascals in a millimetre of mercury
export const MMH2O = 9.80665; // pascals in a millimetre of water
const small = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => text(x, y, s, anchor, `pp-small${cls && ` ${cls}`}`);
/** A plain rectangle, never of negative size. */
const rect = (x: number, y: number, w: number, h: number, cls: string): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" class="${cls}"/>`;
/** A level scale with its numbers below. */
const scale = (x: number, y: number, k: number, at: number[], unit = ""): string => line(x + at[0] * k, y, x + at[at.length - 1] * k, y, "pp-line") + at.map((q, i) => line(x + q * k, y, x + q * k, y + 5, "pp-line") + small(x + q * k, y + 18, `${say(q)}${i === at.length - 1 && unit ? ` ${unit}` : ""}`)).join("");
/** A length to compare with. */
const ruler = (x: number, y: number, w: number, label: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + small(x + w / 2, y - 7, label, "middle", "pp-on");
/** How many times as much, with a further digit where it would else read "1 times". */
const times = (x: number): string => say(x, "", x < 1.01 ? 4 : 3);
const pct = (x: number, sig = 2): string => `${say(x * 100, "", sig)}%`;
const GS: [string, number][] = [["Earth", 9.8], ["Moon", 1.62]];
const same = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-9);

// ---------- the heart as a pump ----------
/** Litres in one minute (beats a minute, millilitres). */
export const pumped = ({ HR, SV }: Values): number => (HR * SV) / 1000;
const HB = { rest: 50, eject: 0.35, x: 158, y: 146, sx: 30, sy: 36, span: 6 };
/** Millilitres pumped out after t seconds, beat by beat. */
export const pumpedBy = ({ HR, SV }: Values, t: number): number => { const b = (t * HR) / 60 + 1e-9; return SV * (Math.floor(b) + Math.min(1, (b % 1) / HB.eject)); };
const beats: Live = {
  id: "heart-beats", entries: ["cardiac-output"], title: "Beat faster, or pump more with each beat", w: 360, h: 238, unit: "L/min", moves: true, keeps: true,
  caption: "Left: one chamber of the heart as a ball, with its volume to scale. It beats at the true rate; how the time of a beat is shared between squeezing and filling is only sketched. The 50 mL that stay behind are an example. The dashed ring is the full chamber. Right: what it has pumped, beat by beat, in six seconds; then the count starts again. Below: what it pumps in one minute.",
  controls: [
    { s: "HR", name: "beats in a minute", unit: "1/min", min: 40, max: 200, step: 1, start: 75, marks: [["At rest", 75], ["Exercise, the source's example", 150]] },
    { s: "SV", name: "blood pumped by one beat", unit: "mL", min: 40, max: 150, step: 1, start: 70, marks: [["At rest", 70]] },
  ],
  still: 3.9,
  finds: { "cardiac-output": pumped },
  draw(v, t, kept) {
    const T = t % HB.span, b = ((T * v.HR) / 60) % 1, out = b < HB.eject ? b / HB.eject : 1 - (b - HB.eject) / (1 - HB.eject), rad = (V: number): number => 9.4 * Math.cbrt(V), X = (s: number): number => HB.x + s * HB.sx, Y = (mL: number): number => HB.y - (mL / 1000) * HB.sy;
    const steps = (w: Values, cls: string): string => { const pts: P[] = [], each = 60 / w.HR; for (let k = 0; k * each < HB.span; k++) for (const s of [k * each, (k + HB.eject) * each]) if (s < HB.span) pts.push([X(s), Y(pumpedBy(w, s))]); pts.push([X(HB.span), Y(pumpedBy(w, HB.span - 1e-6))]); return path(pts, cls); };
    let s = dot(66, 74, rad(HB.rest + v.SV), "pp-thin pp-dash") + dot(66, 74, rad(HB.rest + v.SV * (1 - out)), "pp-area-b") + dot(66, 74, rad(HB.rest + v.SV * (1 - out)), "pp-b") + small(66, 150, b < HB.eject ? "squeezing" : "filling");
    s += line(X(0), Y(0), X(6), Y(0), "pp-thin") + line(X(0), Y(0), X(0), Y(3.2e3), "pp-thin") + [1, 2, 3].map((q) => line(X(0) - 4, Y(q * 1000), X(0), Y(q * 1000), "pp-line") + small(X(0) - 7, Y(q * 1000) + 5, `${q}${q === 3 ? " L" : ""}`, "end")).join("") + [2, 4, 6].map((q) => line(X(q), Y(0), X(q), Y(0) + 4, "pp-line") + small(X(q), Y(0) + 17, `${q}${q === 6 ? " s" : ""}`)).join("");
    if (kept) s += steps(kept, "pp-kept");
    s += steps(v, "pp-a") + dot(X(T), Y(pumpedBy(v, T)), 5, "pp-a pp-full");
    s += rect(20, 190, pumped(v) * 10.4, 18, "pp-area") + rect(20, 190, 30 * 10.4, 18, "pp-frame") + line(20 + pumped(v) * 10.4, 190, 20 + pumped(v) * 10.4, 208, "pp-a pp-thick") + scale(20, 208, 10.4, [0, 10, 20, 30], "L");
    if (kept) s += line(20 + pumped(kept) * 10.4, 184, 20 + pumped(kept) * 10.4, 213, "pp-line pp-kept");
    return s + small(20, 184, "in one minute", "start");
  },
  says(v) { return `A beat comes every ${say(60 / v.HR, "s")}. At this pace, ${say(pumped(v) * 60, "L")} pass in an hour. The other side of the heart pumps as much again.`; },
  guesses: [
    { ask: "Halve the beats, but let each beat pump twice as much. Does more blood flow, or less?", from: { HR: 150, SV: 60 }, to: { HR: 75, SV: 120 }, tell: "Just as much: 9 litres a minute. The steps are twice as high and twice as wide, so the staircase climbs equally fast." },
    { ask: "In the source's example of exercise, a healthy young heart beats 150 times a minute, twice the average at rest. Does it pump twice as much?", from: { HR: 75, SV: 70 }, to: { HR: 150, SV: 130 }, tell: "More than that: 3.7 times as much in this example, 19.5 instead of 5.25 litres a minute. Each beat also pumps more, and the two increases multiply." },
  ],
};

// ---------- a vessel that carries less ----------
/** Radius after the change, in millimetres, for the flow that is left. */
export const narrowedTo = ({ Q_1, Q_2, r_1 }: Values): number => r_1 * (Q_2 / Q_1) ** 0.25;
const narrowed: Live = {
  id: "narrowed-vessel", entries: ["stenosed-vessel-flow"], title: "Half the flow is gone. How narrow is it?", w: 360, h: 236, unit: "mm", moves: false, keeps: true,
  caption: "Two tubes cut along the middle, with their widths to one scale, and the flow that each carries. You choose the flow that is left; the drawing works out the radius. The flow is smooth, and the pressure difference, the length and the fluid stay the same. Each tube has one radius along its whole length: a short narrow place in a longer vessel is not this case. Real vessels are elastic, not rigid. The values at the start are examples.",
  controls: [
    { s: "Q_2", name: "flow that is left", unit: "cm^3/s", min: 0.05, max: 4, step: 0.05, start: 1 },
    { s: "Q_1", name: "flow before", unit: "cm^3/s", min: 1, max: 4, step: 0.05, start: 2 },
    { s: "r_1", name: "radius before", unit: "mm", min: 1.5, max: 2.5, step: 0.05, start: 2 },
  ],
  finds: { "stenosed-vessel-flow": narrowedTo },
  draw(v, _t, kept) {
    const k = 14, q = 28, tube = (y: number, r: number, Q: number, name: string, i: string): string => rect(14, y - r * k, 196, 2 * r * k, "pp-water") + line(14, y - r * k, 210, y - r * k, "pp-ground") + line(14, y + r * k, 210, y + r * k, "pp-ground") + line(14, y, 210, y, "pp-thin pp-dash")
      + rect(232, y - 9, Q * q, 18, "pp-area-b") + line(232, y - 14, 232, y + 14, "pp-line") + line(232 + Q * q, y - 9, 232 + Q * q, y + 9, "pp-b pp-thick") + small(232, y - 20, `${name}: ${say(Q, "cm^3/s")}`, "start") + (r * k > 12 ? arrow(60, y, 60, y - r * k, "pp-line", 7) + small(68, y - (r * k) / 2 + 5, `${sym("r", i)} = ${say(r, "mm")}`, "start", "pp-on") : small(68, y - r * k - 7, `${sym("r", i)} = ${say(r, "mm")}`, "start"));
    const r2 = narrowedTo(v);
    let s = tube(46, v.r_1, v.Q_1, "before", "1") + tube(148, r2, v.Q_2, "after", "2");
    if (kept) s += [-1, 1].map((w) => line(14, 148 + w * narrowedTo(kept) * k, 210, 148 + w * narrowedTo(kept) * k, "pp-line pp-kept")).join("");
    return s + scale(232, 196, q, [0, 2, 4]) + ruler(14, 222, 5 * k, "5 mm");
  },
  says(v) {
    const f = narrowedTo(v) / v.r_1, left = v.Q_2 / v.Q_1;
    if (same(f, 1)) return "The flow is the same, so the radius is the same.";
    if (Math.abs(f - 1) < 0.004) return "The flow has hardly changed, and the radius even less.";
    return f < 1 ? `${pct(left, 3)} of the flow is left, but the tube still has ${pct(f, 3)} of its radius and ${pct(f * f, 3)} of its opening.` : `${say(left, "", 3)} times the flow needs only ${times(f)} times the radius.`;
  },
  guesses: [
    { ask: "Half the flow is lost. Has the radius halved too?", from: { Q_2: 2, Q_1: 2, r_1: 2 }, to: { Q_2: 1, Q_1: 2, r_1: 2 }, tell: "Far from it: the radius has shrunk by only 16%. The flow goes with the radius taken four times, r × r × r × r, so a small change counts for much." },
    { ask: "A vessel has become half as wide. How much of the flow is left?", from: { Q_2: 4, Q_1: 4, r_1: 2 }, to: { Q_2: 0.25, Q_1: 4, r_1: 2 }, tell: "Only a sixteenth. Half of a half of a half of a half is 1/16." },
  ],
};

// ---------- one tube into many ----------
/** Speed in the branches, in cm/s, and their area together, as a multiple of the first part's. */
export const branched = ({ n_1, A_1, v_1, n_2, A_2 }: Values): { v: number; wide: number } => { const wide = (n_2 * A_2) / (n_1 * A_1); return { v: v_1 / wide, wide }; };
const branches: Live = {
  id: "branches", entries: ["branching-continuity"], title: "Split a vessel into branches", w: 360, h: 236, unit: "cm/s", moves: true,
  caption: "Round tubes cut along the middle, with their widths to scale; the area goes with the width squared. The place where they split is only sketched. Dots move at the average speed of the fluid, six times slower than real; the arrows show the same speeds. The dots do not show the amount of blood. Nothing is lost on the way. The values at the start are examples.",
  controls: [
    { s: "n_2", name: "number of branches", unit: "", min: 2, max: 8, step: 1, start: 4, whole: true },
    { s: "A_2", name: "area of each branch", unit: "mm^2", min: 40, max: 100, step: 1, start: 80 },
    { s: "A_1", name: "area of the first vessel", unit: "mm^2", min: 100, max: 300, step: 1, start: 160 },
    { s: "v_1", name: "speed in the first vessel", unit: "cm/s", min: 10, max: 30, step: 1, start: 24 },
    { s: "n_1", name: "number of vessels before", unit: "", min: 1, max: 1, step: 1, start: 1, more: true, whole: true },
  ],
  still: 0.4,
  finds: { "branching-continuity": (v) => branched(v).v },
  draw(v, t) {
    const k = 1.75, R = (A: number): number => Math.sqrt(A / Math.PI) * k, r1 = R(v.A_1), r2 = R(v.A_2), cy = 104, m = Math.round(v.n_2), gap = 200 / m, Y = (i: number): number => cy + (i - (m - 1) / 2) * gap, { v: v2 } = branched(v), a = 104, b = 150, px = 10 / 6 * 1.75; // 1.75 units a millimetre, six times slower than real
    let s = "";
    for (let i = 0; i < m; i++) s += area([[a, cy - r1 + (2 * r1 * i) / m], [b, Y(i) - r2], [b, Y(i) + r2], [a, cy - r1 + (2 * r1 * (i + 1)) / m]], "pp-water") + rect(b, Y(i) - r2, 210, 2 * r2, "pp-water") + line(b, Y(i) - r2, 360, Y(i) - r2, "pp-line") + line(b, Y(i) + r2, 360, Y(i) + r2, "pp-line") + path([[a, cy - r1 + (2 * r1 * i) / m], [b, Y(i) - r2]], "pp-line") + path([[a, cy - r1 + (2 * r1 * (i + 1)) / m], [b, Y(i) + r2]], i === m - 1 ? "pp-line" : "pp-thin");
    s += rect(0, cy - r1, a, 2 * r1, "pp-water") + line(0, cy - r1, a, cy - r1, "pp-line") + line(0, cy + r1, a, cy + r1, "pp-line");
    for (const [j, w] of [-0.5, 0, 0.5].entries()) for (let i = 0; i < 3; i++) s += dot((i * 35 + j * 12 + v.v_1 * px * t) % 104, cy + w * r1, 2.4, "pp-a pp-full");
    for (let j = 0; j < m; j++) for (let i = 0; i < 6; i++) s += dot(b + ((i * 35 + j * 13 + v2 * px * t) % 210), Y(j), 2.4, "pp-a pp-full");
    const w = 1.2; // units for a cm/s
    return s + ruler(20, 200, 10 * k, "10 mm") + arrow(8, 226, 8 + v.v_1 * w, 226, "pp-b") + small(14 + v.v_1 * w, 231, `${say(v.v_1, "cm/s")} before`, "start") + arrow(160, 226, 160 + v2 * w, 226, "pp-b", Math.min(9, 3 + v2 * w * 0.4)) + (166 + v2 * w > 262 ? small(352, 214, say(v2, "cm/s") + " after", "end") : small(166 + v2 * w, 231, say(v2, "cm/s") + " after", "start"));
  },
  says(v) {
    const { wide } = branched(v);
    if (!same(wide, 1) && Math.abs(wide - 1) < 0.004) return "Together, the branches have almost exactly the area of the first vessel, so the blood nearly keeps its speed.";
    if (same(wide, 1)) return "Together, the branches have the same area as the first vessel, so the blood keeps its speed.";
    return wide > 1 ? `Together, the branches have ${times(wide)} times the area of the first vessel, so the blood has more room and slows down.` : `Together, the branches have only ${pct(wide, 3)} of the area of the first vessel, so the blood has to speed up.`;
  },
  guesses: [
    { ask: "Split it into twice as many branches of the same size. Does the blood speed up in them?", from: { n_1: 1, A_1: 160, v_1: 24, n_2: 4, A_2: 80 }, to: { n_1: 1, A_1: 160, v_1: 24, n_2: 8, A_2: 80 }, tell: "It slows down to half the speed. Each branch now carries half as much. What counts is the area of all the branches together, not how narrow one of them is." },
    { ask: "Twice as many branches, but each with half the area. Faster or slower?", from: { n_1: 1, A_1: 160, v_1: 24, n_2: 4, A_2: 80 }, to: { n_1: 1, A_1: 160, v_1: 24, n_2: 8, A_2: 40 }, tell: "Neither. The area of all the branches together has not changed, so the average speed has not either." },
  ],
};

// ---------- blood pressure and height ----------
/** Extra pressure in mmHg at a depth below the heart, in metres. */
export const below = ({ Delta_h, rho, g }: Values): number => (Delta_h * rho * g) / MMHG;
const SU = { top: 14, heart: 0.5, k: 105, x: 58, gx: 176, p: 1.45 };
const stand: Live = {
  id: "stand-up", entries: ["blood-pressure-height"], title: "How much does the blood itself press?", w: 360, h: 240, unit: "mmHg", moves: false, keeps: true,
  caption: "A standing person, as a column of blood. Its 1.9 m, and the place of the heart in it, are examples. Drag the ring up or down. Heights are counted downwards from the heart. The slanted line shows what the weight of the blood adds to the pressure below the heart, and takes from it above. The flow through the vessels adds differences of its own, which are not drawn.",
  controls: [
    { s: "Delta_h", name: "how far below the heart", unit: "m", min: -0.5, max: 1.4, step: 0.05, start: 0.9 },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 9.8, step: 0.01, start: 9.8, marks: GS },
    { s: "rho", name: "density of the blood", unit: "kg/m^3", min: 1000, max: 1100, step: 5, start: 1050, more: true },
  ],
  finds: { "blood-pressure-height": below },
  draw(v, _t, kept) {
    const { top, heart, k, x, gx, p } = SU, Y = (d: number): number => top + (d + heart) * k, X = (w: Values, d: number): number => gx + below({ ...w, Delta_h: d }) * p, y = Y(v.Delta_h), end = X(v, v.Delta_h);
    let s = dot(x, Y(-0.38), 13, "pp-block") + path([[x - 30, Y(0.42)], [x - 20, Y(-0.2)], [x + 20, Y(-0.2)], [x + 30, Y(0.42)]], "pp-thin") + path([[x - 14, Y(1.4)], [x - 12, Y(0.45)], [x - 20, Y(-0.2)]], "pp-thin") + path([[x + 14, Y(1.4)], [x + 12, Y(0.45)], [x + 20, Y(-0.2)]], "pp-thin");
    s += rect(x - 5, Y(-0.5), 10, 1.9 * k, "pp-water") + rect(x - 5, Y(-0.5), 10, 1.9 * k, "pp-frame") + line(12, Y(0), 352, Y(0), "pp-thin pp-dash") + dot(x, Y(0), 6, "pp-b pp-full") + small(352, Y(0) - 6, "level of the heart", "end");
    if (v.Delta_h) s += rect(x - 5, Math.min(Y(0), y), 10, Math.abs(y - Y(0)), "pp-area") + line(x + 5, y, gx, y, "pp-thin pp-dots");
    s += line(gx, top - 4, gx, Y(1.4) + 4, "pp-line") + scale(gx, Y(1.4) + 4, p, [-50, 0, 50, 100], "mmHg") + (kept ? line(X(kept, -0.5), Y(-0.5), X(kept, 1.4), Y(1.4), "pp-line pp-kept") : "") + line(X(v, -0.5), Y(-0.5), X(v, 1.4), Y(1.4), "pp-a");
    if (Math.abs(end - gx) > 3) s += arrow(gx, y, end, y, "pp-b pp-thick", Math.min(9, Math.abs(end - gx) * 0.6));
    return s + text(352, 26, `here: ${v.Delta_h > 1e-9 ? "+" : ""}${say(Math.abs(v.Delta_h) < 1e-9 ? 0 : below(v), "mmHg")}`, "end", "pp-on");
  },
  says(v) {
    if (Math.abs(v.Delta_h) < 1e-9) return "At the height of the heart, the weight of the blood adds nothing. Lying flat, all of the body is near this height.";
    const g = v.rho * Math.abs(v.Delta_h) * 0.1;
    return v.Delta_h > 0 ? `From here up to the heart stands a column of ${say(g, "g")} of blood on every square centimetre. Its weight is what is added.` : `Between the heart and this place stand ${say(g, "g")} of blood on every square centimetre. Up here, their weight is missing from the pressure.`;
  },
  handle: { at: (v) => [SU.x, SU.top + (v.Delta_h + SU.heart) * SU.k], drag: (_x, y, v) => ({ ...v, Delta_h: (y - SU.top) / SU.k - SU.heart }) },
  guesses: [
    { ask: "Someone who stood now lies down, with the feet level with the heart. What becomes of the extra 108 mmHg in the feet?", from: { Delta_h: 1.4, g: 9.8, rho: 1050 }, to: { Delta_h: 0, g: 9.8, rho: 1050 }, tell: "It is gone. The body is as long as before, but only the difference in height counts." },
    { ask: "Stand on the Moon. Is there still extra pressure in the feet?", from: { Delta_h: 1.4, g: 9.8, rho: 1050 }, to: { Delta_h: 1.4, g: 1.62, rho: 1050 }, tell: "Yes, but only a sixth of it, 18 mmHg. The same blood weighs less there." },
    { ask: "Raise a hand from half a metre below the heart to half a metre above it. What happens to the part that comes from the weight?", from: { Delta_h: 0.5, g: 9.8, rho: 1050 }, to: { Delta_h: -0.5, g: 9.8, rho: 1050 }, tell: "It changes sign: from 39 mmHg more than at the heart to 39 mmHg less." },
  ],
};

// ---------- hollow balls under pressure ----------
/** The push on the cut through the middle of a ball (N), the edge of the cut (cm), what each centimetre holds (N), the cut through the wall (cm²) and the stress in it (kPa). */
export const halved = ({ P: p, r, h = 1 }: Values): { push: number; edge: number; each: number; cut: number; stress: number } => {
  const push = p * MMHG * Math.PI * (r / 100) ** 2, edge = TAU * r;
  return { push, edge, each: push / edge, cut: edge * h, stress: ((push / (edge * h)) * 1e4) / 1000 };
};
const ball = (wall: boolean, l: Pick<Live, "id" | "title" | "caption" | "guesses" | "says">): Live => ({
  ...l, entries: [wall ? "ventricular-wall-stress" : "wall-tension-sphere"], w: 360, h: 226, moves: false, keeps: true, ...(wall ? { unit: "kPa" } : {}),
  controls: [
    { s: "r", name: wall ? "radius of the chamber" : "radius of the ball", unit: "cm", min: wall ? 2 : 1, max: 5, step: 0.1, start: 3 },
    { s: "P", name: "pressure inside, above that outside", unit: "mmHg", min: 20, max: 140, step: 1, start: 100 },
    ...(wall ? [{ s: "h", name: "thickness of the wall", unit: "cm", min: 0.3, max: 1.2, step: 0.05, start: 0.6 }] : []),
  ],
  finds: wall ? { "ventricular-wall-stress": (v): number => halved(v).stress } : { "wall-tension-sphere": (v): number => halved(v).each * 100 },
  draw(v, _t, kept) {
    const k = 13.5, cx = 88, cy = 106, r = v.r * k, h = wall ? v.h * k : 3, q = halved(v), dome = (R: number): P[] => range(0, Math.PI, 48).map((a) => [cx + R * Math.cos(a), cy - R * Math.sin(a)]);
    let s = area(dome(r), "pp-water") + area([...dome(r + h), ...dome(r).reverse()], "pp-a pp-full") + line(cx - r - h, cy, cx + r + h, cy, "pp-thin pp-dash");
    const up = v.P * 0.3, cols = Math.max(2, Math.round(v.r * 1.3));
    for (let i = 0; i < cols; i++) { const x = cx + r * (((i + 0.5) / cols) * 2 - 1) * 0.94; s += arrow(x, cy + up, x, cy, "pp-a", 7); }
    const pull = wall ? q.stress * 0.45 : q.each * 15;
    if (pull > 2) for (const w of [-1, 1]) for (const d of wall ? (h > 9 ? [0.25, 0.75] : [0.5]) : [0.5]) s += arrow(cx + w * (r + h * d), cy + 1, cx + w * (r + h * d), cy + pull, "pp-b pp-thick", Math.min(8, pull * 0.6));
    if (kept) s += path(dome(kept.r * k), "pp-kept");
    s += ruler(10, 212, 5 * k, "5 cm") + small(cx, cy + up + 15, "pressure", "middle", "pp-on");
    // what the wall has to do, as bars
    const old = kept && halved(kept), row = (y: number, name: string, x: number, most: number, unit: string, cls: string, was?: number): string => small(200, y, `${name}: ${say(x, unit)}`, "start") + rect(200, y + 7, (x / most) * 148, 14, `${cls} pp-full`) + rect(200, y + 7, 148, 14, "pp-frame") + (was !== undefined ? line(200 + (was / most) * 148, y + 3, 200 + (was / most) * 148, y + 26, "pp-line pp-kept") : "");
    return s + row(28, "push on the half", q.push, 150, "N", "pp-a", old?.push) + (wall ? row(96, "area of cut wall", q.cut, 40, "cm^2", "pp-c", old?.cut) + row(164, "stress", q.stress, 160, "kPa", "pp-b", old?.stress) : row(96, "edge of the cut", q.edge, 32, "cm", "pp-c", old?.edge) + row(164, "pull on each cm", q.each, 5, "N", "pp-b", old?.each));
  },
});
const hollow = ball(false, {
  id: "hollow-ball", title: "Blow up a ball. Is its wall pulled harder?",
  caption: "Picture the ball cut in half. The pressure (navy arrows) pushes the upper half up, and the pull of the wall along the cut (brown arrows) holds it down. The two kinds of arrow have scales of their own, so compare the bars. Their frames end at 150 N, 32 cm and 5 N. The ball is at rest, and its wall is thin. The values are examples.",
  says: (v) => { const q = halved(v); return `The pressure pushes the two halves apart with ${say(q.push, "N")}. The edge of the cut is ${say(q.edge, "cm")} long and holds all of it.`; },
  guesses: [
    { ask: "Twice the radius, the same pressure. Does each centimetre of the wall pull as hard as before?", from: { r: 2, P: 100 }, to: { r: 4, P: 100 }, tell: "Twice as hard. The push on the half ball is 4 times as large, but the edge that holds it is only twice as long." },
    { ask: "Halve the radius and double the pressure. What does the wall feel?", from: { r: 4, P: 60 }, to: { r: 2, P: 120 }, tell: "The same pull as before. With the same wall, a ball of half the radius can hold twice the pressure." },
  ],
});
const heartWall = ball(true, {
  id: "heart-wall", title: "Swell the chamber, thin the wall",
  caption: "A chamber of the heart, as a hollow ball cut in half. All values are examples, not those of a healthy or a sick heart. The pressure (navy arrows) pushes the upper half up; the stress in the wall (brown, on another scale) holds it down. The bars' frames end at 150 N, 40 cm² and 160 kPa. The formula is for a thin wall, so it is only rough here: the cut is counted as its inner edge times its thickness, and the true ring is larger.",
  says: (v) => { const q = halved(v); return `The push of ${say(q.push, "N")} is shared by ${say(q.cut, "cm^2")} of wall, so each square centimetre holds ${say(q.stress / 10, "N")}.`; },
  guesses: [
    { ask: "The chamber grows to twice its radius, and its wall becomes half as thick. The pressure stays. What happens to the stress?", from: { r: 2.5, P: 100, h: 0.8 }, to: { r: 5, P: 100, h: 0.4 }, tell: "It becomes 4 times as large. The push is 4 times as large, and the cut through the wall has the same area as before: the edge is twice as long but half as thick." },
    { ask: "Twice the pressure, with twice the thickness. More stress or less?", from: { r: 3, P: 60, h: 0.5 }, to: { r: 3, P: 120, h: 1 }, tell: "The same. Twice the push is shared by twice as much wall." },
  ],
});

// ---------- water through the walls of the smallest vessels ----------
type Push = { s: string; name: string; now: (v: Values) => number }; // a pressure in mmHg, and the way it counts
/** The pushes out of the vessel and back into it, and what is left over, in mmHg. A negative pressure works the other way. */
export const pushes = (o: Push[], i: Push[], v: Values): { out: [string, number][]; back: [string, number][]; net: number } => {
  const all = [...o.map((p) => [p.name, p.now(v)] as [string, number]), ...i.map((p) => [p.now(v) < 0 ? `−${p.name}` : p.name, -p.now(v)] as [string, number])];
  return { out: all.filter(([, x]) => x > 0), back: all.filter(([, x]) => x < 0).map(([a, x]) => [a, -x]), net: all.reduce((a, [, x]) => a + x, 0) };
};
const filter = (o: { out: Push[]; back: Push[]; vessel: string; outside: string; flow?: (v: Values, net: number) => number }, l: Pick<Live, "id" | "entries" | "title" | "caption" | "controls" | "guesses" | "finds" | "says" | "unit">): Live => ({
  ...l, w: 360, h: 232, moves: true, still: 0.9,
  draw(v, t) {
    const { out, back, net } = pushes(o.out, o.back, v), speed = o.flow ? o.flow(v, net) * 1.3 : net * 2.6, k = 3.8, x0 = 74, tot = (q: [string, number][]): number => q.reduce((a, [, x]) => a + x, 0) * k;
    let s = rect(0, 76, 360, 30, "pp-water") + line(0, 106, 360, 106, "pp-ground") + range(0, 17, 17).map((i) => line(4 + i * 20, 76, 16 + i * 20, 76, "pp-ground")).join("") + small(8, 96, o.vessel, "start") + small(8, 18, o.outside, "start");
    if (Math.abs(net) > 1e-9) for (let i = 0; i < 16; i++) { const y = 88 - ((((i * 0.618) % 1) * 84 + speed * t) % 84 + 84) % 84; if (i > 5 || y > 24 && y < 74) s += line(20 + i * 20, y, 20 + i * 20, y + Math.max(-14, Math.min(14, speed * (o.flow ? 0.8 : 0.4))), "pp-a pp-faint") + dot(20 + i * 20, y, 3, "pp-a pp-full"); }
    const row = (y: number, q: [string, number][], cls: string): string => { let x = x0; return q.map(([a, p], i) => { const w = p * k, aside = !!o.flow && q.length > 1 && i === q.length - 1, r = rect(x, y, w, 20, cls) + rect(x, y, w, 20, "pp-frame") + (aside ? small(x + w + 5, y + 15, `${a} ${say(p)}`, "start") : w > 7 ? small(x + w / 2, y - 5, a, "middle", "pp-on") : "") + (w > 25 && !aside ? small(x + w / 2, y + 15, say(p), "middle", "pp-on") : ""); x += w; return r; }).join(""); };
    const a = x0 + tot(back), b = x0 + tot(out);
    s += line(a, 190, a, 214, "pp-thin pp-dots") + line(b, 149, b, 214, "pp-thin pp-dots"); // under the words of the lower bar
    s += small(66, 144, "out", "end") + row(129, out, "pp-area-b") + small(66, 185, "back in", "end") + row(170, back, "pp-area");
    s += small(66, 214, "left over", "end");
    if (Math.abs(b - a) > 3) s += arrow(a, 210, b, 210, net > 0 ? "pp-b pp-thick" : "pp-a pp-thick", Math.min(9, Math.abs(b - a) * 0.6));
    const right = Math.max(a, b) + 8, words = Math.abs(net) < 1e-9 ? "nothing" : `${say(Math.abs(net), "mmHg")} ${net > 0 ? "out" : "in"}`;
    return s + (right < 264 ? small(right, 215, words, "start") : Math.min(a, b) > 170 ? small(Math.min(a, b) - 8, 215, words, "end") : small((a + b) / 2, 204, words, "middle", "pp-on"));
  },
});
const mm = (s: string, name: string, min: number, max: number, start: number, more = false): Control => ({ s, name, unit: "mmHg", min, max, step: 0.5, start, ...(more ? { more } : {}) });
const only = (s: string, name = sym(s)): Push => ({ s, name, now: (v) => v[s] });
const drift = "Dots show which way water passes on balance through the gaps in the upper wall. More water moves them faster, but not to scale; their tails have a longest length. Below, on one scale: the pressures out, back in, and left over.";
const capParts = [[only("CHP")], [only("BCOP")]] as const, kidneyParts = [[only("GBHP")], [only("BCOP"), only("CHP")]] as const;
const sig = (v: Values): number => v.sigma;
const starParts: [Push[], Push[]] = [[only("P_c", sym("P", "c")), { s: "pi_i", name: `${sym("σπ", "i")}`, now: (v) => sig(v) * v.pi_i }], [{ s: "pi_c", name: `${sym("σπ", "c")}`, now: (v) => sig(v) * v.pi_c }, only("P_i", sym("P", "i"))]];
export const capNet = (v: Values): number => pushes(...(capParts as unknown as [Push[], Push[]]), v).net;
export const kidneyNet = (v: Values): number => pushes(...(kidneyParts as unknown as [Push[], Push[]]), v).net;
export const starFlow = (v: Values): number => v.K * pushes(...starParts, v).net;
const capillary = filter({ out: [...capParts[0]], back: [...capParts[1]], vessel: "blood in a capillary", outside: "tissue" }, {
  id: "leaky-capillary", entries: ["capillary-filtration-pressure"], title: "Which way does the water go?", unit: "mmHg",
  caption: `The smallest vessel, cut along the middle, at one place on its way. ${drift} The two pressures of the tissue outside are left out. The source calls them negligible in healthy tissue, but another source gives values that push out with 11 mmHg more.`,
  controls: [mm("CHP", "fluid pressure of the blood", 10, 50, 35), mm("BCOP", "pull of the proteins in the blood", 10, 40, 25)],
  finds: { "capillary-filtration-pressure": capNet },
  says(v) { const q = capNet(v); return Math.abs(q) < 1e-9 ? "The two cancel, so as much water goes in as comes out." : q > 0 ? "The fluid pressure wins, so water leaves the blood here." : "The pull of the proteins wins, so water goes back into the blood here."; },
  guesses: [
    { ask: "Suppose that further along the vessel the fluid pressure is 20 instead of 35 mmHg. Does less water leave?", from: { CHP: 35, BCOP: 25 }, to: { CHP: 20, BCOP: 25 }, tell: "On balance none leaves: water goes back in. The pressure is still 20 mmHg, but the proteins now pull harder than that. The pressures outside are left out here." },
    { ask: "Fewer proteins: their pull drops from 25 to 15 mmHg. How much larger is the push that is left over?", from: { CHP: 35, BCOP: 25 }, to: { CHP: 35, BCOP: 15 }, tell: "Twice as large, 20 instead of 10 mmHg. What counts is the difference between two larger numbers." },
  ],
});
const kidney = filter({ out: [...kidneyParts[0]], back: [...kidneyParts[1]], vessel: "blood in the filter", outside: "capsule" }, {
  id: "kidney-filter", entries: ["glomerular-net-filtration-pressure"], title: "A small push left over from large ones", unit: "mmHg",
  caption: `A vessel in the filter of the kidney, cut along the middle. ${drift} The three pressures are set one by one here. The fluid in the capsule is taken to hold no proteins.`,
  controls: [mm("GBHP", "blood pressure in the filter", 40, 70, 55), mm("BCOP", "pull of the proteins in the blood", 20, 40, 30), mm("CHP", "pressure in the capsule around it", 5, 25, 15)],
  finds: { "glomerular-net-filtration-pressure": kidneyNet },
  says(v) { const q = kidneyNet(v); return Math.abs(q) < 1e-9 ? "The pressures cancel, so nothing is filtered." : q < 0 ? "The two that push back are stronger. Nothing is filtered: by this formula, water would go back into the blood." : q / v.GBHP < 0.005 ? "The pressures almost cancel, so hardly anything is filtered." : `Of the blood pressure in the filter, ${pct(q / v.GBHP)} is left to push water through.`; },
  guesses: [
    { ask: "The blood pressure in the filter rises by a tenth, from 50 to 55 mmHg. Does the push left over grow by a tenth?", from: { GBHP: 50, CHP: 15, BCOP: 30 }, to: { GBHP: 55, CHP: 15, BCOP: 30 }, tell: "It doubles, from 5 to 10 mmHg. The other two pressures take off 45 mmHg both times, so all of the rise is left over." },
    { ask: "The pressure in the capsule rises by 10 mmHg. How much is left?", from: { GBHP: 55, CHP: 15, BCOP: 30 }, to: { GBHP: 55, CHP: 25, BCOP: 30 }, tell: "Nothing. The two that push back now add up to 55 mmHg, exactly as much as the blood pressure in the filter." },
  ],
});
const starling = filter({ out: starParts[0], back: starParts[1], vessel: "blood in a capillary", outside: "tissue", flow: (v, net) => v.K * net }, {
  id: "leaky-wall", entries: ["starling-filtration"], title: "Make the wall leaky for proteins", unit: "mL/min",
  caption: `The smallest vessel, cut open, at one place; along it the pressure falls. ${drift} The proteins' pull counts times σ: 1 if the wall holds them all back, 0 if it lets them pass. The flow is for all the wall that K counts, not the piece drawn. Values are examples.`,
  controls: [
    { s: "sigma", name: "how well the wall holds proteins back", unit: "", min: 0, max: 1, step: 0.05, start: 1, marks: [["Kidney filter", 1], ["Lungs", 0.5], ["Liver", 0]] },
    mm("P_c", "fluid pressure in the vessel", 10, 45, 30),
    { s: "K", name: "leakiness and area of the wall", unit: "mL/min/mmHg", min: 0.2, max: 2, step: 0.1, start: 1 },
    mm("pi_c", "pull of the proteins in the blood", 10, 35, 28, true), mm("pi_i", "pull of the proteins outside", 0, 10, 5, true), mm("P_i", "fluid pressure outside", -6, 6, -3, true),
  ],
  finds: { "starling-filtration": starFlow },
  says(v) {
    const q = starFlow(v) / v.K, way = Math.abs(q) < 1e-9 ? "Out and in cancel, so no water passes on balance." : q > 0 ? "Water leaves the vessel." : "Water goes back into the vessel.";
    return `${way} ${v.sigma === 0 ? "The proteins do not count at all, because the wall does not hold them back." : v.sigma === 1 ? "The wall holds the proteins back, so their pull counts in full." : v.sigma > 0.995 ? "The wall holds the proteins back almost fully, so their pull counts almost in full." : `The pull of the proteins counts only ${pct(v.sigma)}.`}`;
  },
  guesses: [
    { ask: "Let the wall hold the proteins back only half as well (σ = 0.5). How does the flow of water change?", from: { sigma: 1, P_c: 30, K: 1, pi_c: 28, pi_i: 5, P_i: -3 }, to: { sigma: 0.5, P_c: 30, K: 1, pi_c: 28, pi_i: 5, P_i: -3 }, tell: "It more than doubles, from 10 to 21.5 mL a minute. The proteins now pull only half as hard on both sides, and the pull that holds the water back was the larger one." },
    { ask: "Make the wall twice as leaky for water. Does more water always leave?", from: { sigma: 1, P_c: 15, K: 1, pi_c: 28, pi_i: 5, P_i: -3 }, to: { sigma: 1, P_c: 15, K: 2, pi_c: 28, pi_i: 5, P_i: -3 }, tell: "Not here: twice as much goes back in. The leakiness sets how fast the water moves, and the pressures set which way." },
  ],
});

// ---------- plasma that is cleaned ----------
/** Millilitres of plasma cleaned in a minute, and the micromoles that leave. */
export const cleaned = ({ U_C, U_Q, P_C }: Values): { Cl: number; gone: number } => ({ Cl: (U_C * U_Q) / P_C, gone: U_C * U_Q });
const clean: Live = {
  id: "clean-plasma", entries: ["renal-clearance"], title: "How much plasma held that?", w: 360, h: 220, unit: "mL/min", moves: false, keeps: true,
  caption: "Small box: the urine made in one minute. Large box: the plasma that holds just as much of the substance. That is the clearance. Both areas are to one scale. Each dot stands for about 10 µmol of the substance, so crowded dots mean a high concentration. Only what leaves with the urine is counted. The values are examples, for no substance in particular.",
  controls: [
    { s: "U_Q", name: "urine made in a minute", unit: "mL/min", min: 1, max: 4, step: 0.1, start: 2 },
    { s: "U_C", name: "concentration in the urine", unit: "mmol/L", min: 20, max: 100, step: 1, start: 80 },
    { s: "P_C", name: "concentration in the plasma", unit: "mmol/L", min: 4, max: 10, step: 0.1, start: 5 },
  ],
  finds: { "renal-clearance": (v) => cleaned(v).Cl },
  draw(v, _t, kept) {
    const { Cl, gone } = cleaned(v), per = 380, count = Math.round(gone / 10), side = (mL: number): P => { const w = Math.sqrt(mL * per * 1.35); return [w, (mL * per) / w]; }, base = 182;
    const load = (x: number, w: number, h: number): string => range(0, count - 1, Math.max(1, count - 1)).slice(0, count).map((i) => dot(x + w * (0.06 + 0.88 * ((0.5 + i * 0.7549) % 1)), base - h * (0.07 + 0.86 * ((0.5 + i * 0.5698) % 1)), 1.6, "pp-a pp-full")).join("");
    const [uw, uh] = side(v.U_Q), [w, h] = side(Cl), old = kept && side(cleaned(kept).Cl);
    return rect(20, base - uh, uw, uh, "pp-area-b") + rect(20, base - uh, uw, uh, "pp-frame") + load(20, uw, uh) + rect(116, base - h, w, h, "pp-water") + rect(116, base - h, w, h, "pp-frame") + load(116, w, h)
      + (old ? rect(116, base - old[1], old[0], old[1], "pp-line pp-kept") : "") + small(20, base + 17, `urine: ${say(v.U_Q, "mL")}`, "start") + small(116, base + 17, `plasma: ${say(Cl, "mL")}`, "start") + small(20, base + 34, `${count} dots in each box`, "start");
  },
  says(v) { const { Cl, gone } = cleaned(v); return `In one minute, ${say(gone, "umol")} leave. In the plasma, that much is spread over ${say(Cl / v.U_Q, "", 3)} times as much liquid as in the urine.`; },
  guesses: [
    { ask: "Twice as much urine, with half the concentration. Is more plasma cleaned?", from: { U_Q: 1.5, U_C: 80, P_C: 5 }, to: { U_Q: 3, U_C: 40, P_C: 5 }, tell: "No, the same 24 mL a minute. As much of the substance leaves as before, only in more water." },
    { ask: "The plasma holds twice as much of the substance, and as much leaves as before. What does that say about the clearance?", from: { U_Q: 2, U_C: 80, P_C: 5 }, to: { U_Q: 2, U_C: 80, P_C: 10 }, tell: "It is half as large. The same amount now comes from half as much plasma." },
  ],
};

// ---------- breathing ----------
/** Litres a minute that reach the air sacs, and litres a minute breathed in. */
export const fresh = ({ RR, V_T, V_D }: Values): { useful: number; all: number } => ({ useful: (RR * (V_T - V_D)) / 1000, all: (RR * V_T) / 1000 });
const breaths: Live = {
  id: "deep-breaths", entries: ["alveolar-ventilation"], title: "Breathe deep, or breathe fast", w: 360, h: 236, unit: "L/min", moves: true, keeps: true,
  caption: "Left, at the true rate but in a sketched rhythm: air drawn in (blue) passes the airways, drawn here as all of the dead space, and then reaches the air sacs. Heights show volumes, not areas; mixing is not drawn. Right: the breaths of one minute, all alike. The upper, brown part stays in the airways; the lower, blue part reaches the air sacs. Below: the same added up, blue first. The dead space does not grow with the breath, and its 150 mL at the start is an example.",
  controls: [
    { s: "RR", name: "breaths in a minute", unit: "1/min", min: 5, max: 40, step: 1, start: 15, marks: [["Adult, normal, low end", 12], ["Adult, normal, high end", 18]] },
    { s: "V_T", name: "air of one breath", unit: "mL", min: 300, max: 1000, step: 10, start: 500, marks: [["Quiet breath", 500]] },
    { s: "V_D", name: "dead space", unit: "mL", min: 50, max: 300, step: 10, start: 150 },
  ],
  still: 1.4,
  finds: { "alveolar-ventilation": (v) => fresh(v).useful },
  draw(v, t, kept) {
    const top = 22, k = 0.115, x0 = 128, W = 224, part = (t * v.RR) / 60 % 1, front = v.V_T * (1 - Math.cos(TAU * part)) / 2, dead = v.V_D * k, q = fresh(v), L = 7.8;
    let s = rect(38, top, 14, dead, "pp-glass") + rect(38, top, 14, Math.min(front, v.V_D) * k, "pp-dense") + rect(10, top + dead, 70, Math.max(0, front - v.V_D) * k, "pp-dense") + path([[38, top], [38, top + dead], [10, top + dead], [10, top + 1000 * k + 6]], "pp-ground") + path([[52, top], [52, top + dead], [80, top + dead], [80, top + 1000 * k + 6]], "pp-ground") + line(10, top + Math.max(front, v.V_D) * k + 3, 80, top + Math.max(front, v.V_D) * k + 3, "pp-line");
    s += small(45, 14, "airways") + small(45, 156, "air sacs");
    const w = W / v.RR;
    s += line(x0, top, x0 + W, top, "pp-line") + (kept ? line(x0, top + kept.V_T * k, x0 + W, top + kept.V_T * k, "pp-line pp-kept") : "");
    for (let i = 0; i < v.RR - 1e-9; i++) { const b = w * 0.74 * Math.min(1, v.RR - i); s += rect(x0 + i * w, top, b, dead, "pp-area-b") + rect(x0 + i * w, top + dead, b, (v.V_T - v.V_D) * k, "pp-dense"); } // a part of a breath is drawn narrower
    s += small(x0 + W, 14, `${say(v.RR)} breaths in one minute`, "end") + [500, 1000].map((m) => line(x0 - 5, top + m * k, x0, top + m * k, "pp-line") + small(x0 - 8, top + m * k + 5, say(m), "end")).join("") + small(x0 - 8, top + 13, "mL", "end");
    s += rect(20, 180, q.useful * L, 18, "pp-dense") + rect(20 + q.useful * L, 180, (q.all - q.useful) * L, 18, "pp-area-b") + rect(20, 180, 40 * L, 18, "pp-frame") + scale(20, 198, L, [0, 10, 20, 30, 40], "L") + small(20, 174, "in one minute", "start");
    if (kept) s += line(20 + fresh(kept).useful * L, 173, 20 + fresh(kept).useful * L, 204, "pp-line pp-kept");
    return s;
  },
  says(v) { const q = fresh(v); return q.useful < 1e-9 ? "Each breath only fills the airways, so no fresh air reaches the air sacs." : `${say(q.all, "L")} are breathed in each minute, but ${v.V_D / v.V_T > 0.995 ? "nearly all" : pct(v.V_D / v.V_T)} of it gets no further than the airways.`; },
  guesses: [
    { ask: "Breathe twice as often, but only half as deep. Does as much fresh air arrive?", from: { RR: 12, V_T: 600, V_D: 150 }, to: { RR: 24, V_T: 300, V_D: 150 }, tell: "No, a third less: 3.6 instead of 5.4 litres a minute. The same 7.2 litres are breathed in, but the airways have to be filled twice as often." },
    { ask: "Keep the rate, and breathe twice as deep. Does twice as much fresh air arrive?", from: { RR: 15, V_T: 400, V_D: 150 }, to: { RR: 15, V_T: 800, V_D: 150 }, tell: "More than that: 2.6 times as much. The airways take the same 150 mL of each breath, so all the extra air goes to the air sacs." },
  ],
};

// ---------- moist air ----------
/** The shares of the pressure in moist air, in mmHg. */
export const moist = ({ P_B, P_H2O, F_iO2 }: Values): { oxygen: number; dry: number } => ({ oxygen: (P_B - P_H2O) * F_iO2, dry: P_B * F_iO2 });
const air: Live = {
  id: "moist-air", entries: ["inspired-oxygen-pressure"], title: "Climb, and watch the water take its share", w: 360, h: 236, unit: "mmHg", moves: false, keeps: true,
  caption: "The height of each column is the pressure of the air, and its parts are the shares of the gases. Left: dry air outside. Right: the same air in the windpipe, warm and soaked with water vapour. The vapour always takes the same 47 mmHg at 37 °C. Oxygen gets its fraction of what is left. The pale part is all the other gases.",
  controls: [
    { s: "P_B", name: "pressure of the atmosphere", unit: "mmHg", min: 250, max: 760, step: 5, start: 760 },
    { s: "F_iO2", name: "part of the dry air that is oxygen", unit: "", min: 0.1, max: 1, step: 0.01, start: 0.21 },
    { s: "P_H2O", name: "pressure of the water vapour", unit: "mmHg", min: 47, max: 47, step: 1, start: 47, more: true },
  ],
  finds: { "inspired-oxygen-pressure": (v) => moist(v).oxygen },
  draw(v, _t, kept) {
    const base = 206, k = 0.245, q = moist(v), col = (x: number, water: number, o: number, name: string): string => {
      const all = v.P_B * k, hw = water * k, ho = o * k;
      return rect(x, base - all, 56, all, "pp-glass") + rect(x, base - ho, 56, ho, "pp-area-b") + rect(x, base - all, 56, hw, "pp-dense") + rect(x, base - all, 56, all, "pp-frame") + line(x, base - ho, x + 56, base - ho, "pp-b pp-thick") + small(x + 28, base + 18, name)
        + small(x + 63, Math.min(base - 7, base - ho / 2 + 5), `oxygen ${say(o)}`, "start") + (water ? small(x + 63, base - all + 11, `water ${say(water)}`, "start") : "");
    };
    let s = line(44, base, 44, base - 780 * k, "pp-line") + [0, 200, 400, 600].map((m) => line(39, base - m * k, 44, base - m * k, "pp-line") + small(35, base - m * k + 5, say(m), "end")).join("") + small(6, 11, "mmHg", "start");
    s += col(58, 0, q.dry, "outside") + col(198, v.P_H2O, q.oxygen, "in the windpipe") + line(44, base, 260, base, "pp-ground");
    if (kept) s += line(196, base - moist(kept).oxygen * k, 258, base - moist(kept).oxygen * k, "pp-line pp-kept");
    return s;
  },
  says(v) { return `The water vapour takes ${pct(v.P_H2O / v.P_B)} of the whole pressure here. The lower the air pressure, the larger that share.`; },
  guesses: [
    { ask: "Climb until the air pressure is half of what it was. Is the oxygen pressure in the windpipe halved too?", from: { P_B: 760, F_iO2: 0.21, P_H2O: 47 }, to: { P_B: 380, F_iO2: 0.21, P_H2O: 47 }, tell: "It falls to less than half: from 150 to 70 mmHg. The water vapour takes the same 47 mmHg as before." },
    { ask: "At a third of the first pressure, breathe pure oxygen. Is the oxygen pressure in the windpipe now lower or higher than with ordinary air at 760 mmHg?", from: { P_B: 760, F_iO2: 0.21, P_H2O: 47 }, to: { P_B: 255, F_iO2: 1, P_H2O: 47 }, tell: "Higher: 208 instead of 150 mmHg. After the water has taken its part, all of the rest is oxygen. This says nothing about how the body copes up there." },
  ],
};

// ---------- oxygen in the blood ----------
/** Millilitres of oxygen gas in a decilitre of blood: held by haemoglobin, and dissolved. */
export const oxygen = ({ k_Hb, Hb, S, s, P_aO2 }: Values): { bound: number; loose: number; all: number } => { const bound = (k_Hb * Hb * S) / 10, loose = (s * P_aO2) / 10; return { bound, loose, all: bound + loose }; };
const carry: Live = {
  id: "blood-oxygen", entries: ["oxygen-content"], title: "Two ways to carry oxygen", w: 360, h: 236, unit: "mL/dL", moves: false, keeps: true,
  caption: "Left: 100 mL of blood, and the oxygen gas that it carries, taken out and drawn to the same scale. Right: that gas magnified 7 times. The brown part was held by haemoglobin, and the blue part was dissolved in the liquid. In real blood the saturation depends on the oxygen pressure. Here you set the two one by one. The values at the start are examples.",
  controls: [
    { s: "Hb", name: "haemoglobin in a litre of blood", unit: "g/L", min: 50, max: 170, step: 1, start: 150 },
    { s: "S", name: "part of it that carries oxygen", unit: "", min: 0.5, max: 1, step: 0.01, start: 0.97, marks: [["Healthy, low end", 0.95], ["Healthy, high end", 0.99]] },
    { s: "P_aO2", name: "oxygen pressure in the blood", unit: "mmHg", min: 40, max: 600, step: 5, start: 100 },
    { s: "k_Hb", name: "oxygen that a gram can hold", unit: "mL/g", min: 1.34, max: 1.39, step: 0.01, start: 1.34, more: true, marks: [["In the body", 1.34], ["In theory", 1.39]] },
    { s: "s", name: "solubility of oxygen", unit: "mL/L/mmHg", min: 0.03, max: 0.03, step: 0.01, start: 0.03, more: true },
  ],
  finds: { "oxygen-content": (v) => oxygen(v).all },
  draw(v, _t, kept) {
    const base = 208, q = oxygen(v), one = 1.1, big = 7 * one, w = 50, top = base - q.all * big, both = (x: number, k: number): string => rect(x, base - q.bound * k, w, q.bound * k, "pp-area-b") + rect(x, base - q.all * k, w, q.loose * k, "pp-dense") + rect(x, base - q.all * k, w, q.all * k, "pp-frame");
    let s = rect(14, base - 100 * one, w, 100 * one, "pp-b pp-full") + small(39, base + 18, "blood") + both(84, one) + small(109, base + 18, "its oxygen") + small(39, base - 100 * one - 8, "100 mL");
    s += line(134, base - q.all * one, 180, top, "pp-thin") + both(180, big) + small(205, base + 18, "magnified") + line(6, base, 300, base, "pp-ground");
    if (kept) s += line(174, base - oxygen(kept).all * big, 236, base - oxygen(kept).all * big, "pp-line pp-kept");
    return s + small(237, base - (q.bound * big) / 2 + 5, `held ${say(q.bound, "mL")}`, "start") + small(237, top + 2, `dissolved ${say(q.loose, "mL")}`, "start");
  },
  says(v) { const q = oxygen(v); return `Haemoglobin holds ${say(q.bound / q.loose, "", 2)} times as much oxygen as is dissolved. Without it, the liquid alone would carry ${say(q.loose, "mL")} in each 100 mL.`; },
  guesses: [
    { ask: "Raise the oxygen pressure in the blood to 6 times as much, with the saturation as it was. How much more oxygen does the blood carry?", from: { Hb: 150, S: 0.97, P_aO2: 100, k_Hb: 1.34, s: 0.03 }, to: { Hb: 150, S: 0.97, P_aO2: 600, k_Hb: 1.34, s: 0.03 }, tell: "Only 8% more. The dissolved part does grow to 6 times as much, but it was tiny, and the haemoglobin has hardly any room left." },
    { ask: "Halve the haemoglobin, with all else the same. How much oxygen is left?", from: { Hb: 150, S: 0.97, P_aO2: 100, k_Hb: 1.34, s: 0.03 }, to: { Hb: 75, S: 0.97, P_aO2: 100, k_Hb: 1.34, s: 0.03 }, tell: "Very nearly half: 10 instead of 20 mL. Almost all the oxygen travels on haemoglobin." },
  ],
};

// ---------- bubbles ----------
/** Pressure inside above that outside, in pascals; r in millimetres, one surface or two. */
export const squeezed = (faces: number, gamma: number, r: number): number => (2 * faces * gamma) / (r / 1000);
const bubble = (soap: boolean, l: Pick<Live, "id" | "title" | "caption" | "guesses">): Live => {
  const q = soap ? "r" : "a", f = (v: Values): number => squeezed(soap ? 2 : 1, v.gamma, v[q]), k = 38, cx = 92, cy = 112;
  return {
    ...l, entries: [soap ? "bubble-pressure" : "alveolus-pressure"], w: 360, h: 236, moves: false, keeps: true,
    controls: [
      { s: q, name: "radius of the bubble", unit: "mm", min: 0.2, max: 2, step: 0.05, start: soap ? 0.8 : 0.6 },
      { s: "gamma", name: soap ? "surface tension of the soapy water" : "surface tension of the liquid", unit: "N/m", min: 0.02, max: 0.08, step: 0.001, start: soap ? 0.037 : 0.058, ...(soap ? {} : { marks: [["Blood", 0.058]] as [string, number][] }) },
    ],
    finds: { [soap ? "bubble-pressure" : "alveolus-pressure"]: f },
    draw(v, _t, kept) {
      const R = v[q] * k, p = f(v), H = p / MMH2O, mid = 114, lo = mid + H / 2, hi = mid - H / 2, ax = 246, bx = 306;
      let s = (soap ? "" : rect(4, 24, 184, 176, "pp-water")) + dot(cx, cy, R, soap ? "pp-water" : "pp-nut");
      // a thin tube leads from inside the bubble to the water level
      s += path([[cx, cy], [cx, 12], [ax, 12], [ax, 16]], "pp-line") + dot(cx, cy, R, "pp-a pp-thick") + (soap ? dot(cx, cy, Math.max(1, R - 5), "pp-a") : "");
      if (kept) s += dot(cx, cy, kept[q] * k, "pp-line pp-kept");
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.39, L = p * 0.035; if (L > 3) s += arrow(cx + (R + 4) * Math.cos(a), cy + (R + 4) * Math.sin(a), cx + (R + 4 + L) * Math.cos(a), cy + (R + 4 + L) * Math.sin(a), "pp-b", Math.min(7, L * 0.6)); }
      s += rect(ax - 8, lo, 16, 214 - lo, "pp-water") + rect(bx - 8, hi, 16, 214 - hi, "pp-water") + rect(ax - 8, 198, bx - ax + 16, 16, "pp-water") + path([[ax - 8, 16], [ax - 8, 214], [bx + 8, 214], [bx + 8, 16]], "pp-line") + path([[ax + 8, 16], [ax + 8, 198], [bx - 8, 198], [bx - 8, 16]], "pp-line") + line(ax - 8, 16, ax + 8, 16, "pp-line");
      s += line(ax - 8, lo, ax + 8, lo, "pp-a pp-thick") + line(bx - 8, hi, bx + 8, hi, "pp-a pp-thick") + line(ax + 8, lo, 330, lo, "pp-thin pp-dash") + line(bx + 8, hi, 330, hi, "pp-thin pp-dash") + (H > 16 ? line(326, lo, 326, hi, "pp-b") : "");
      if (kept) { const h = f(kept) / MMH2O / 2; s += line(ax - 14, mid + h, ax - 8, mid + h, "pp-line pp-kept") + line(bx + 8, mid - h, bx + 14, mid - h, "pp-line pp-kept"); }
      return s + ruler(10, 226, k, "1 mm") + small(276, 230, `${say(p / MMH2O, "mm")} of water`, "middle", "pp-on") + small(cx, 226, `${soap ? "two surfaces" : "one surface"}`, "start");
    },
    says(v) { return `The air inside is squeezed hard enough to lift water by ${say(f(v) / MMH2O, "mm")}. A bubble ${soap ? "of" : "in"} the same liquid with half this radius would lift it twice as far.`; },
    handle: { at: (v) => [cx + v[q] * k, cy], drag: (x, _y, v) => ({ ...v, [q]: Math.max(0, x - cx) / k }) },
  };
};
const soap = bubble(true, {
  id: "soap-bubble", title: "Which bubble presses harder?",
  caption: "Left: a soap bubble, enlarged, with the scale below it. Its film has an inner and an outer surface; its thickness is not to scale. The brown arrows show the push of the air on the film, to one scale; a very small push is left out. Right: the bubble is joined to a tube of water. The higher the pressure inside, the further apart the two water levels. The tube has a scale of its own.",
  guesses: [
    { ask: "Make the bubble twice as wide. Does the air inside press harder?", from: { r: 0.5, gamma: 0.037 }, to: { r: 1, gamma: 0.037 }, tell: "No, only half as hard. The more gently a film is curved, the less its pull points inwards." },
    { ask: "Shrink it to a quarter of its radius. What happens to the pressure?", from: { r: 1.2, gamma: 0.037 }, to: { r: 0.3, gamma: 0.037 }, tell: "It becomes 4 times as high. So when a small and a large bubble of the same soapy water are joined by a tube, air flows from the small one into the large one." },
  ],
});
const sac = bubble(false, {
  id: "air-sac", title: "A tiny bubble of air in a liquid",
  caption: "Left: a bubble of air inside a liquid, enlarged, with the scale below it. There is one surface between air and liquid. The brown arrows show the push of the air on it, to one scale; a very small push is left out. Right: the bubble is joined to a tube of water. The higher the pressure inside, the further apart the two water levels. The tube has a scale of its own. The extra pressure at that depth in the liquid is left out.",
  guesses: [
    { ask: "The bubble shrinks to half its radius. Is the pressure needed to keep it open lower or higher?", from: { a: 0.6, gamma: 0.058 }, to: { a: 0.3, gamma: 0.058 }, tell: "Higher: twice as high. The smaller the bubble, the more strongly its surface is curved." },
    { ask: "It shrinks to half its radius again, but now the surface tension is halved as well. What does that do?", from: { a: 0.6, gamma: 0.058 }, to: { a: 0.3, gamma: 0.029 }, tell: "The pressure stays the same. A weaker surface makes up for the stronger curve." },
  ],
});

// ---------- an ion in balance across a membrane ----------
/** Potential inside minus outside, in millivolts, at which one kind of ion is in balance. */
export const nernst = ({ T, z, C_out, C_in }: Values): number => ((K.R * T) / (z * K.F)) * Math.log(C_out / C_in) * 1000;
const conc = (s: string, name: string, start: number, min = 1, max = 150, more = false): Control => ({ s, name, unit: "mmol/L", min, max, step: 1, start, ...(more ? { more } : {}) });
/** k places spread over a box without a visible pattern. */
const crowd = (k: number, x: number, y: number, w: number, h: number, r: number, cls: string): string => { let s = ""; for (let i = 0; i < k; i++) s += dot(x + w * ((0.13 + i * 0.7549) % 1) + 2.5 * Math.sin(i * 2.4), y + h * ((0.31 + i * 0.5698) % 1) + 2.5 * Math.cos(i * 1.9), r, cls); return s; };
const ion: Live = {
  id: "ion-balance", entries: ["nernst-potential"], title: "Hold the ions back with a voltage", w: 360, h: 236, unit: "mV", moves: false,
  caption: "One kind of ion on both sides of a cell membrane, which lets only this ion through. Each dot stands for about 2.5 mmol/L, and at least one is drawn. Upper, brown arrow: ions spread towards the side with the lower concentration. Lower, navy arrow: the electric pull on them. In balance the two are equal. The + and − signs along the membrane, and the scale on the right, show the voltage that does it. The concentrations at the start are examples.",
  controls: [
    conc("C_out", "concentration outside the cell", 5), conc("C_in", "concentration inside the cell", 140),
    { s: "z", name: "charge of the ion", unit: "", min: -2, max: 2, step: 1, start: 1, gap: 1, whole: true, marks: [["Chloride", -1], ["Magnesium", 2]] },
    { s: "T", name: "temperature", unit: "degC", min: 5, max: 45, step: 1, start: 37, more: true, marks: [["Human body", 37]] },
  ],
  finds: { "nernst-potential": (v) => nernst({ ...v, T: v.T + 273.15 }) },
  draw(v) {
    const E = nernst({ ...v, T: v.T + 273.15 }), m = 128, top = 26, bot = 206, mid = 116, push = Math.log(v.C_out / v.C_in), L = push * 15, name = v.z > 0 ? (v.z > 1.5 ? "2+" : "+") : v.z < -1.5 ? "2−" : "−"; // outside lies on the left
    let s = rect(4, top, m - 8, bot - top, "pp-water") + rect(m + 4, top, 120, bot - top, "pp-area-b") + crowd(Math.max(1, Math.round(v.C_out / 2.5)), 12, top + 8, m - 34, bot - top - 16, 3, "pp-a pp-full") + crowd(Math.max(1, Math.round(v.C_in / 2.5)), m + 22, top + 8, 94, bot - top - 16, 3, "pp-a pp-full");
    for (const [a, b] of [[top, mid - 26], [mid + 26, bot]]) s += rect(m - 4, a, 8, b - a, "pp-block");
    s += small(62, 18, "outside") + small(192, 18, "inside") + small(m, 225, `each ion carries ${name}`);
    const signs = Math.round(Math.abs(E) / 16);
    for (let i = 0; i < signs; i++) { const y = i % 2 ? mid + 36 + ((i - 1) / 2) * 13 : mid - 28 - (i / 2) * 13; s += small(m + 11, y, E > 0 ? "+" : "−", "middle", "pp-on") + small(m - 11, y, E > 0 ? "−" : "+", "middle", "pp-on"); }
    if (Math.abs(L) > 4) { const h = Math.min(9, Math.abs(L) * 0.6); s += arrow(m - L / 2, mid - 10, m + L / 2, mid - 10, "pp-b pp-thick", h) + arrow(m + L / 2, mid + 10, m - L / 2, mid + 10, "pp-a pp-thick", h); }
    // the voltage, on a scale that stands still
    const x = 300, Y = (mV: number): number => mid - mV * 0.6;
    s += line(x, Y(150), x, Y(-150), "pp-line") + [-100, -50, 0, 50, 100].map((q) => line(x, Y(q), x + 5, Y(q), "pp-line") + small(x + 9, Y(q) + 5, `${q > 0 ? "+" : ""}${say(q)}`, "start")).join("") + small(x, 18, "mV inside", "middle");
    return s + arrow(x - 24, Y(E), x - 1, Y(E), "pp-a pp-thick");
  },
  says(v) {
    const E = nernst({ ...v, T: v.T + 273.15 });
    if (same(v.C_out, v.C_in)) return "The concentration is the same on both sides, so no voltage is needed to hold the ions.";
    const inward = v.C_out > v.C_in;
    return `The ions would spread ${inward ? "into" : "out of"} the cell. ${E > 0 ? "A positive" : "A negative"} inside ${inward ? "pushes them back" : "holds them in"}, because the ions are ${v.z > 0 ? "positive" : "negative"}.`;
  },
  guesses: [
    { ask: "Swap the two concentrations. What happens to the voltage?", from: { C_out: 5, C_in: 140, z: 1, T: 37 }, to: { C_out: 140, C_in: 5, z: 1, T: 37 }, tell: "It keeps its size and changes its sign, from −89 to +89 mV. Now the ions have to be kept out instead of in." },
    { ask: "Give each ion a double charge. Does it take a larger voltage to hold them?", from: { C_out: 5, C_in: 140, z: 1, T: 37 }, to: { C_out: 5, C_in: 140, z: 2, T: 37 }, tell: "Half the voltage is enough. The same voltage pulls twice as hard on a double charge." },
    { ask: "The concentration outside is a tenth of that inside. Make it a hundredth. Is the voltage 10 times as large?", from: { C_out: 10, C_in: 100, z: 1, T: 37 }, to: { C_out: 1, C_in: 100, z: 1, T: 37 }, tell: "Only twice as large: −123 instead of −62 mV. Each further factor of ten adds the same 62 mV." },
  ],
};

// ---------- three kinds of gates ----------
/** Membrane potential in millivolts from three kinds of ions. */
export const ghk = (v: Values): number => ((K.R * (v.T + 273.15)) / K.F) * Math.log((v.P_K * v.K_o + v.P_Na * v.Na_o + v.P_Cl * v.Cl_i) / (v.P_K * v.K_i + v.P_Na * v.Na_i + v.P_Cl * v.Cl_o)) * 1000;
const perm = (s: string, name: string, min: number, start: number): Control => ({ s, name, unit: "nm/s", min, max: 1000, step: 10, start });
const held = (s: string, name: string, x: number): Control => ({ s, name, unit: "mmol/L", min: x, max: x, step: 1, start: x, more: true });
const gates: Live = {
  id: "three-gates", entries: ["goldman-hodgkin-katz"], title: "Open the gates of a nerve cell", w: 360, h: 236, unit: "mV", moves: false, keeps: true,
  caption: "Above: three kinds of gates in the membrane of a cell. The width of each opening shows how easily that ion gets through; only the ratios matter. Below: the voltage of the inside. The three marks are the voltages at which each ion alone would be in balance, for the concentrations given with the sliders. These, and the openings at the start, are examples. The arrow is the voltage of the cell.",
  controls: [
    perm("P_K", "how easily potassium gets through", 50, 1000), perm("P_Na", "how easily sodium gets through", 0, 40), perm("P_Cl", "how easily chloride gets through", 0, 0),
    conc("K_o", "potassium outside", 5, 2, 50),
    held("K_i", "potassium inside", 140), held("Na_o", "sodium outside", 145), held("Na_i", "sodium inside", 12), held("Cl_o", "chloride outside", 110), held("Cl_i", "chloride inside", 10),
    { s: "T", name: "temperature", unit: "degC", min: 37, max: 37, step: 1, start: 37, more: true, marks: [["Human body", 37]] },
  ],
  finds: { "goldman-hodgkin-katz": ghk },
  draw(v, _t, kept) {
    const X = (mV: number): number => 22 + (mV + 120) * 1.62, y = 176, T = v.T + 273.15, E = ghk(v), kinds: [string, number, number, string, number, number][] = [["potassium", v.P_K, nernst({ T, z: 1, C_out: v.K_o, C_in: v.K_i }), "pp-a", v.K_o, v.K_i], ["sodium", v.P_Na, nernst({ T, z: 1, C_out: v.Na_o, C_in: v.Na_i }), "pp-b", v.Na_o, v.Na_i], ["chloride", v.P_Cl, nernst({ T, z: -1, C_out: v.Cl_o, C_in: v.Cl_i }), "pp-c", v.Cl_o, v.Cl_i]];
    let s = rect(0, 0, 360, 56, "pp-water") + rect(0, 66, 360, 46, "pp-area-b") + small(6, 16, "outside", "start") + small(6, 104, "inside", "start") + small(6, 46, "mmol/L", "start") + small(6, 86, "mmol/L", "start"), x = 0;
    const at = [120, 212, 304];
    kinds.forEach(([name, p, , cls, o, i], j) => { const w = p * 0.064; s += rect(x, 56, at[j] - w / 2 - x, 10, "pp-block"); x = at[j] + w / 2; if (w > 0) s += line(at[j] - w / 2, 53, at[j] - w / 2, 69, `${cls} pp-thick`) + line(at[j] + w / 2, 53, at[j] + w / 2, 69, `${cls} pp-thick`); s += small(at[j], 30, name) + small(at[j], 46, say(o)) + small(at[j], 86, say(i)); });
    s += rect(x, 56, 360 - x, 10, "pp-block") + line(X(-120), y, X(80), y, "pp-line") + [-100, -50, 0, 50].map((q) => line(X(q), y, X(q), y + 5, "pp-line") + small(X(q), y + 18, `${q > 0 ? "+" : ""}${say(q)}`)).join("") + small(X(80), y + 18, "mV", "end");
    // A name stands beside the arrow of the cell, never under it.
    const clear = (c: number): number => (Math.abs(X(E) - c) >= 38 ? Math.max(34, c) : X(E) >= 72 && X(E) >= c ? X(E) - 38 : X(E) + 38 > 334 ? X(E) - 38 : X(E) + 38);
    kinds.forEach(([name, , e, cls], j) => { const low = j === 2; s += line(X(e), y - (low ? 0 : 14), X(e), y + (low ? 28 : 0), cls + " pp-thick") + small(low ? X(e) + 5 : clear(X(e)), low ? y + 37 : y - 19, name, low ? "start" : "middle", "pp-on"); });
    if (kept) s += line(X(ghk(kept)), y - 38, X(ghk(kept)), y, "pp-line pp-kept");
    return s + arrow(X(E), y - 46, X(E), y - 1, "pp-line pp-thick", 10) + small(Math.min(X(E) + 8, 300), y - 38, say(E, "mV"), "start", "pp-on");
  },
  says(v) {
    const T = v.T + 273.15, E = ghk(v), alone: [string, number][] = [["potassium", nernst({ T, z: 1, C_out: v.K_o, C_in: v.K_i })], ...(v.P_Na ? [["sodium", nernst({ T, z: 1, C_out: v.Na_o, C_in: v.Na_i })] as [string, number]] : []), ...(v.P_Cl ? [["chloride", nernst({ T, z: -1, C_out: v.Cl_o, C_in: v.Cl_i })] as [string, number]] : [])];
    if (alone.length === 1) return "Only potassium gets through, so the cell sits at the voltage at which potassium is in balance.";
    return `Each ion that gets through pulls the cell towards its own mark. Of these, the nearest mark here is that of ${alone.sort((a, b) => Math.abs(a[1] - E) - Math.abs(b[1] - E))[0][0]}.`;
  },
  guesses: [
    { ask: "Open the sodium gates as wide as the potassium gates. Which way does the voltage move?", from: { P_K: 1000, P_Na: 40, P_Cl: 0, K_o: 5, K_i: 140, Na_o: 145, Na_i: 12, Cl_o: 110, Cl_i: 10, T: 37 }, to: { P_K: 1000, P_Na: 1000, P_Cl: 0, K_o: 5, K_i: 140, Na_o: 145, Na_i: 12, Cl_o: 110, Cl_i: 10, T: 37 }, tell: "It rises, from −69 mV to almost zero. The two ions pull towards opposite ends, and now neither has the upper hand." },
    { ask: "Raise the potassium outside to 10 times as much. The gates stay as they are. Does the voltage change much?", from: { P_K: 1000, P_Na: 40, P_Cl: 0, K_o: 5, K_i: 140, Na_o: 145, Na_i: 12, Cl_o: 110, Cl_i: 10, T: 37 }, to: { P_K: 1000, P_Na: 40, P_Cl: 0, K_o: 50, K_i: 140, Na_o: 145, Na_i: 12, Cl_o: 110, Cl_i: 10, T: 37 }, tell: "Yes, it rises to −25 mV. Most of the openings are for potassium, so the voltage follows the balance of potassium, which has moved up." },
  ],
};

// ---------- the pulls on a cell as weights ----------
/** The membrane potential at which the currents of three kinds of channels cancel, in millivolts. */
export const settles = (v: Values): number => (v.g_e * v.E_e + v.g_i * v.E_i + v.g_l * v.E_l) / (v.g_e + v.g_i + v.g_l);
const G = (s: string, name: string, min: number, max: number, start: number): Control => ({ s, name, unit: "nS", min, max, step: 1, start });
const EV = (s: string, name: string, min: number, max: number, start: number, marks?: [string, number][]): Control => ({ s, name, unit: "mV", min, max, step: 1, start, more: true, ...(marks ? { marks } : {}) });
const pulls: Live = {
  id: "pulls-on-cell", entries: ["equilibrium-membrane-potential"], title: "Where does the cell settle?", w: 360, h: 236, unit: "mV", moves: false, keeps: true,
  caption: "The scale is a beam. Each kind of channel is a weight on it. It sits at its own driving potential, and its area shows how easily current passes through the open channels (their conductance). The triangle stands where the beam balances: that is the voltage at which the cell settles. The leak hangs below the beam so that all three can be seen. The inputs are steady, and the cell sends out no spike. The conductances at the start are examples.",
  controls: [
    G("g_e", "conductance of the open excitatory channels", 0, 100, 2), G("g_i", "conductance of the open inhibitory channels", 0, 100, 10), G("g_l", "conductance of the leak, always open", 1, 40, 10),
    EV("E_e", "driving potential of excitation", 0, 55, 55, [["Sodium", 55]]), EV("E_i", "driving potential of inhibition", -90, -70, -75, [["Inhibition", -75]]), EV("E_l", "driving potential of the leak", -90, -60, -70, [["At rest", -70]]),
  ],
  finds: { "equilibrium-membrane-potential": settles },
  draw(v, _t, kept) {
    const X = (mV: number): number => 34 + (mV + 100) * 1.85, y = 92, V = settles(v), sq = (g: number): number => Math.sqrt(g * 22), base = 196;
    let s = line(X(-55), 22, X(-55), base - 26, "pp-c pp-dash") + line(X(-55), base - 5, X(-55), base, "pp-c") + small(X(-55), 14, "typical threshold", "middle", "pp-on");
    s += rect(X(-100), y, 306, 5, "pp-block") + line(X(v.E_l), y + 5, X(v.E_l), y + 44, "pp-line");
    const a = sq(v.g_e), b = sq(v.g_i), c = sq(v.g_l);
    s += rect(X(v.E_e) - a / 2, y - a, a, a, "pp-area-b") + (a ? rect(X(v.E_e) - a / 2, y - a, a, a, "pp-frame") : "") + small(X(v.E_e), y - a - 8, "excitation", "middle", "pp-on") + rect(X(v.E_i) - b / 2, y - b, b, b, "pp-area") + (b ? rect(X(v.E_i) - b / 2, y - b, b, b, "pp-frame") : "") + small(X(v.E_i), y - b - 8, "inhibition", "middle", "pp-on") + rect(X(v.E_l) - c / 2, y + 44, c, c, "pp-block") + small(X(v.E_l) - c / 2 - 5, y + 49 + c / 2, "leak", "end", "pp-on");
    if (kept) s += line(X(settles(kept)), y + 8, X(settles(kept)), base, "pp-line pp-kept");
    s += area([[X(V), y + 5], [X(V) - 9, y + 26], [X(V) + 9, y + 26]], "pp-a pp-full") + line(X(V), y + 26, X(V), base, "pp-a");
    return s + line(X(-100), base, X(65), base, "pp-line") + [-100, -50, 0, 50].map((q) => line(X(q), base, X(q), base + 5, "pp-line") + small(X(q), base + 18, `${q > 0 ? "+" : ""}${say(q)}${q === 50 ? " mV" : ""}`)).join("") + (X(V) > 296 ? small(X(V) - 7, base - 8, say(V, "mV"), "end", "pp-on") : small(X(V) + 7, base - 8, say(V, "mV"), "start", "pp-on"));
  },
  says(v) {
    const V = settles(v), all = v.g_e + v.g_i + v.g_l;
    return V >= -55 ? "This is not below the typical threshold of a nerve cell, so a real cell would send out a spike instead of settling here." : `${v.g_e ? `Excitation has only ${pct(v.g_e / all)} of the whole conductance` : "Excitation is shut off"}, so the cell stays below the typical threshold.`;
  },
  guesses: [
    { ask: "Excitation is at work, without inhibition. Now open inhibitory channels with the same conductance. What do they do?", from: { g_e: 30, g_i: 0, g_l: 10, E_e: 55, E_i: -75, E_l: -70 }, to: { g_e: 30, g_i: 30, g_l: 10, E_e: 55, E_i: -75, E_l: -70 }, tell: "They pull the voltage down by 42 mV, from +24 to −19 mV. This is what the formula gives for a cell that is kept from sending out spikes." },
    { ask: "Take the excitation away. Now open the same inhibitory channels. How far do they pull this time?", from: { g_e: 0, g_i: 0, g_l: 10, E_e: 55, E_i: -75, E_l: -70 }, to: { g_e: 0, g_i: 30, g_l: 10, E_e: 55, E_i: -75, E_l: -70 }, tell: "Less than 4 mV. The cell was already close to where inhibition pulls it. Inhibition mostly shows when something else pulls the other way." },
    { ask: "Double all three conductances. Where does the cell settle now?", from: { g_e: 2, g_i: 10, g_l: 10, E_e: 55, E_i: -75, E_l: -70 }, to: { g_e: 4, g_i: 20, g_l: 20, E_e: 55, E_i: -75, E_l: -70 }, tell: "At the same voltage. Only the shares of the three count, as long as there is no spike. It would get there faster, though." },
  ],
};

// ---------- climb, fire, start again ----------
/** Milliseconds from the reset to the threshold; NaN if the inputs do not pull the cell that far. */
export const climb = ({ A, V_r, V_eq, Theta }: Values): number => (V_eq > Theta ? (Math.log((V_r - V_eq) / (Theta - V_eq)) / A) * 1000 : NaN);
const fires: Live = {
  id: "nerve-fires", entries: ["time-to-threshold"], title: "How hard must you push before it fires?", w: 360, h: 232, unit: "ms", moves: true, keeps: true,
  caption: "The voltage of a model nerve cell with steady inputs, over 200 ms. It climbs towards the level to which the inputs pull it (dotted, navy). When it meets the threshold (dashed, green), it fires and is set back at once. The tall lines only mark the spikes. The dot moves 20 times slower than real. The level and the speed at the start are examples.",
  controls: [
    { s: "V_eq", name: "level to which the inputs pull", unit: "mV", min: -80, max: -40, step: 0.5, start: -50 },
    { s: "A", name: "how fast it settles", unit: "1/s", min: 20, max: 100, step: 1, start: 40 },
    { s: "Theta", name: "threshold", unit: "mV", min: -60, max: -50, step: 0.5, start: -55, marks: [["Typical", -55]] },
    { s: "V_r", name: "level after each spike", unit: "mV", min: -90, max: -70, step: 1, start: -70, more: true, marks: [["At rest", -70]] },
  ],
  still: 1.3,
  finds: { "time-to-threshold": climb },
  draw(v, t, kept) {
    const X = (ms: number): number => 46 + ms * 1.5, Y = (mV: number): number => 34 + (20 - mV) * 1.42, at = (w: Values, ms: number): number => (w.V_r - w.V_eq) * Math.exp((-w.A * ms) / 1000) + w.V_eq;
    const trace = (w: Values, cls: string): string => { const T = climb(w), pts: P[] = []; if (Number.isNaN(T)) for (const ms of range(0, 200, 100)) pts.push([X(ms), Y(at(w, ms))]); else for (let a = 0; a < 200; a += T) { const end = Math.min(T, 200 - a); for (const ms of range(0, end, T > 12 ? 24 : 6)) pts.push([X(a + ms), Y(at(w, ms))]); if (a + T <= 200) pts.push([X(a + T), Y(20)], [X(a + T), Y(w.V_r)]); } return path(pts, cls); };
    let s = line(46, 14, 46, 198, "pp-line") + line(46, 198, 350, 198, "pp-line") + [0, -50, -90].map((q) => line(41, Y(q), 46, Y(q), "pp-line") + small(38, Y(q) + 5, say(q), "end")).join("") + small(6, 16, "mV", "start") + [0, 100, 200].map((q) => line(X(q), 198, X(q), 203, "pp-line") + small(q === 200 ? 354 : X(q), 217, `${q}${q === 200 ? " ms" : ""}`, q === 200 ? "end" : "middle")).join("");
    s += line(46, Y(v.V_eq), 346, Y(v.V_eq), "pp-a pp-dots") + line(46, Y(v.Theta), 346, Y(v.Theta), "pp-c pp-dash");
    if (kept) s += trace(kept, "pp-kept");
    const T = climb(v), now = (t * 50) % 200;
    return s + trace(v, "pp-a") + dot(X(now), Y(at(v, Number.isNaN(T) ? now : now % T)), 5, "pp-b pp-full");
  },
  says(v) { const T = climb(v); return Number.isNaN(T) ? `The inputs pull the cell only to ${say(v.V_eq, "mV")}, which is not above the threshold. It never fires.` : T > 200 ? `The climb takes ${say(T, "ms")}, longer than this drawing shows. The cell would fire ${say(1000 / T, "", 3)} times a second.` : `It fires ${say(1000 / T, "", 3)} times a second. The climb is slowest just below the threshold, because the pull weakens on the way up.`; },
  guesses: [
    { ask: "The inputs pull the cell to −57 mV, just below the threshold of −55. Raise that by 4 mV. How often does it fire now?", from: { V_eq: -57, A: 40, Theta: -55, V_r: -70 }, to: { V_eq: -53, A: 40, Theta: -55, V_r: -70 }, tell: "About 19 times a second, where it did not fire at all before. Below the threshold, waiting longer does not help. Above it, the cell fires again and again." },
    { ask: "The inputs pull 5 mV above the threshold. Make that 15 mV. Does the cell fire three times as often?", from: { V_eq: -50, A: 40, Theta: -55, V_r: -70 }, to: { V_eq: -40, A: 40, Theta: -55, V_r: -70 }, tell: "Only twice as often in this case. Close to the threshold the pull is three times as strong, but at the start of the climb it has only grown from 20 to 30 mV." },
  ],
};
/** Spikes a second, with the climb and the pause in milliseconds. */
export const spikes = ({ T, T_r }: Values): number => 1000 / (T + T_r);
const paused: Live = {
  id: "nerve-rate", entries: ["firing-rate-refractory"], title: "A limit to how fast a nerve can fire", w: 360, h: 214, unit: "Hz", moves: false, keeps: true,
  caption: "Above: 50 ms in the life of a nerve cell. The input is steady, and the spike itself takes no time. The cell climbs to the threshold (navy), fires (tall line), and then has to pause (brown). The shape of the climb is only sketched; the times are to scale. Below: the spikes in one second. The dashed green line is the limit that the pause sets. The times at the start are examples.",
  controls: [
    { s: "T", name: "time of the climb", unit: "ms", min: 0, max: 20, step: 0.5, start: 8 },
    { s: "T_r", name: "pause after each spike", unit: "ms", min: 1, max: 5, step: 0.5, start: 2, marks: [["Typical, about 1 ms", 1]] },
  ],
  finds: { "firing-rate-refractory": spikes },
  draw(v, _t, kept) {
    const X = (ms: number): number => 28 + ms * 6.2, f = spikes(v), k = 0.31, all = v.T + v.T_r;
    let s = "", tops = "";
    for (let a = 0; a < 50 - 1e-9; a += all) {
      s += line(X(a), 104, X(Math.min(50, a + v.T_r)), 104, "pp-b pp-thick");
      const from = a + v.T_r, to = Math.min(50, from + v.T);
      if (from < 50 && v.T > 0) s += path(range(from, to, 14).map((ms): P => [X(ms), 104 - 34 * (1 - Math.exp((-2 * (ms - from)) / v.T))]), "pp-a");
      if (from + v.T <= 50) tops += line(X(from + v.T), 104, X(from + v.T), 24, "pp-a");
    }
    s += tops + line(X(0), 112, X(50), 112, "pp-line") + [0, 10, 20, 30, 40, 50].map((q) => line(X(q), 112, X(q), 117, "pp-line") + small(X(q), 130, `${q}${q === 50 ? " ms" : ""}`)).join("");
    s += rect(28, 162, f * k, 16, "pp-area") + rect(28, 162, 1000 * k, 16, "pp-frame") + line(28 + f * k, 162, 28 + f * k, 178, "pp-a pp-thick") + line(28 + (1000 / v.T_r) * k, 152, 28 + (1000 / v.T_r) * k, 184, "pp-c pp-dash") + scale(28, 178, k, [0, 250, 500, 750, 1000]);
    if (kept) s += line(28 + spikes(kept) * k, 156, 28 + spikes(kept) * k, 183, "pp-line pp-kept");
    return s + small(28, 155, "spikes in one second", "start", "pp-on");
  },
  says(v) { return v.T === 0 ? `The cell fires as soon as each pause is over. With this pause it cannot fire more often than ${say(1000 / v.T_r, "", 3)} times a second.` : `The pause takes up ${v.T_r / (v.T + v.T_r) > 0.995 ? "nearly all" : pct(v.T_r / (v.T + v.T_r))} of the time. Even with the strongest input, it would allow no more than ${say(1000 / v.T_r, "", 3)} spikes a second.`; },
  guesses: [
    { ask: "A stronger input makes the climb 8 times as short. Does the cell fire 8 times as often?", from: { T: 8, T_r: 2 }, to: { T: 1, T_r: 2 }, tell: "Only 3.3 times as often, 333 instead of 100 spikes a second. The pause has stayed as long as it was." },
    { ask: "Halve the pause instead. Which matters more when the climb is long: the climb or the pause?", from: { T: 18, T_r: 2 }, to: { T: 18, T_r: 1 }, tell: "The climb. The cell fires only 5% more often. The pause counts mainly when the input is strong and the climb is short." },
  ],
};

// ---------- a signal that fades along a fibre ----------
export const faded = ({ v_0, x, lambda }: Values): number => v_0 * Math.exp(-x / lambda);
const fading: Live = {
  id: "fading-signal", entries: ["axon-signal-attenuation"], title: "How far does it get without help?", w: 360, h: 224, unit: "mV", moves: false, keeps: true,
  caption: "Below: a stretch of nerve fibre; its length is to scale, its thickness is not. The brown arrows compare the leak through the wall at different places of this one fibre, not of one fibre with another. The smallest are left out. Above: the voltage that is left. It is held steady at the left end, and nothing boosts it on the way, as a living fibre would do. The starting value of 100 mV is an example.",
  controls: [
    { s: "x", name: "distance along the fibre", unit: "cm", min: 0, max: 3, step: 0.05, start: 0.7 },
    { s: "lambda", name: "distance over which it falls to 37%", unit: "cm", min: 0.05, max: 1, step: 0.01, start: 0.7 },
    { s: "v_0", name: "voltage at the start", unit: "mV", min: 20, max: 110, step: 1, start: 100 },
  ],
  finds: { "axon-signal-attenuation": faded },
  draw(v, _t, kept) {
    const X = (cm: number): number => 44 + cm * 100, Y = (mV: number): number => 136 - mV * 1.05, now = faded(v);
    let s = line(44, 14, 44, 136, "pp-line") + line(44, 136, 350, 136, "pp-line") + [0, 50, 100].map((q) => line(39, Y(q), 44, Y(q), "pp-line") + small(36, Y(q) + 5, say(q), "end")).join("") + small(8, 13, "mV", "start") + rect(44, 158, 300, 14, "pp-area") + line(44, 158, 344, 158, "pp-ground") + line(44, 172, 344, 172, "pp-ground");
    for (let c = 0.1; c < 3; c += 0.2) { const h = faded({ ...v, x: c }) * 0.24; if (h > 1) s += arrow(X(c), 173, X(c), 173 + h, "pp-b", Math.min(7, h * 0.7)); }
    s += [0, 1, 2, 3].map((q) => small(X(q), 220, `${q}${q === 3 ? " cm" : ""}`) + line(X(q), 200, X(q), 206, "pp-line")).join("") + line(44, 203, 344, 203, "pp-thin");
    const all = (w: Values, cls: string): string => curve(44, 344, (x) => Y(faded({ ...w, x: (x - 44) / 100 })), cls, 240);
    if (kept) s += all(kept, "pp-kept");
    s += all(v, "pp-a") + line(X(v.x), Y(now), X(v.x), 158, "pp-thin pp-dots") + dot(X(v.x), Y(now), 5.5, "pp-a pp-full");
    return s + small(Math.min(X(v.x) + 10, 262), Math.max(20, Y(now) - 8), now < 0.01 ? "under 0.01 mV" : say(now, "mV"), "start", "pp-on");
  },
  says(v) { return `The voltage halves over each ${say(v.lambda * Math.LN2 * 10, "mm", 2)} of the fibre. ${v.x === 0 ? "Here, at the start, nothing is lost yet." : v.x / v.lambda > 9 ? "At this place, hardly anything of it is left." : v.x / v.lambda < 0.01 ? "At this place, almost nothing is lost yet." : `At this place, ${pct(Math.exp(-v.x / v.lambda))} of it is left.`}`; },
  guesses: [
    { ask: "After 0.7 cm, 37% is left. Go as far again. Is nothing left?", from: { x: 0.7, lambda: 0.7, v_0: 100 }, to: { x: 1.4, lambda: 0.7, v_0: 100 }, tell: "14% is left: 37% of the 37%. Equal stretches take equal shares, not equal amounts." },
    { ask: "In a bare fibre the signal falls to 37% over 0.05 cm. With a layer of myelin, it takes 0.7 cm. What does that change after 0.35 cm?", from: { x: 0.35, lambda: 0.05, v_0: 100 }, to: { x: 0.35, lambda: 0.7, v_0: 100 }, tell: "Everything: 61 mV instead of a tenth of a millivolt. The distance stands in the exponent, so 14 times the reach makes hundreds of times the voltage here. (The two lengths are for a fibre with a radius of 5 µm.)" },
  ],
};

// ---------- spreading by chance ----------
/** Typical distance along one direction, in millimetres (square metres a second, hours). */
export const spreadTo = ({ D, t }: Values): number => Math.sqrt(2 * D * t * 3600) * 1000;
/** Places of 200 molecules round the start, in typical distances: spread as chance would spread them. */
export const CLOUD: P[] = range(0, 199, 199).map((i) => { const r = Math.sqrt(-2 * Math.log(1 - (i + 0.5) / 200)), a = i * 2.39996323; return [r * Math.cos(a), r * Math.sin(a)]; });
const cloud: Live = {
  id: "spreading-drop", entries: ["diffusion-rms-distance"], title: "Let a drop spread through still water", w: 360, h: 236, unit: "mm", moves: false, keeps: true,
  caption: "Molecules that all started in the middle, seen from above. The liquid is at rest, and there are no walls. Their places are one typical spread, drawn to scale. The green lines lie one typical distance to each side of the start. About two thirds of the molecules lie between them. Some have left the frame when the cloud is large. The dots themselves are not to scale.",
  controls: [
    { s: "t", name: "time", unit: "h", min: 0, max: 48, step: 0.5, start: 12 },
    { s: "D", name: "how easily it spreads", unit: "m^2/s", min: 1e-12, max: 1e-9, step: 1e-12, start: 6.7e-10, marks: [["Oxygen", 1e-9], ["Glucose", 6.7e-10], ["Haemoglobin", 6.9e-11], ["DNA", 1.3e-12]] },
  ],
  finds: { "diffusion-rms-distance": spreadTo },
  draw(v, _t, kept) {
    const cx = 180, cy = 100, k = 6.4, x = spreadTo(v), side = (d: number, cls: string): string => line(cx - d * k, 4, cx - d * k, 196, cls) + line(cx + d * k, 4, cx + d * k, 196, cls);
    let s = rect(0, 0, 360, 200, "pp-water") + clip("dish", 0, 0, 360, 200, CLOUD.map(([a, b]) => dot(cx + a * x * k, cy + b * x * k, 2, "pp-a pp-full")).join(""));
    if (kept) s += side(spreadTo(kept), "pp-line pp-kept");
    return s + side(x, "pp-c pp-dash") + ruler(8, 226, 10 * k, "10 mm") + (x * k > 12 ? arrow(cx, 210, cx + x * k, 210, "pp-c", 8) : "") + small(cx, 230, `typical distance ${say(x, "mm")}`, "start");
  },
  says(v) { const x = spreadTo(v); return v.t === 0 ? "All the molecules are still where they started." : `To get twice as far, ${say(2 * x, "mm")}, this substance would need ${say(4 * v.t, "h")} in all.`; },
  guesses: [
    { ask: "Wait four times as long. How much further has it spread?", from: { t: 6, D: 6.7e-10 }, to: { t: 24, D: 6.7e-10 }, tell: "Only twice as far. Each molecule keeps turning back by chance, so the distance grows with the square root of the time." },
    { ask: "Glucose needs 5 hours or so to cover 5 mm. How long does it need for 10 mm?", from: { t: 5, D: 6.7e-10 }, to: { t: 20, D: 6.7e-10 }, tell: "About 20 hours, not 10. Spreading is quick over the width of a cell and very slow over the width of a hand." },
    { ask: "Take DNA instead, whose molecules are huge. How far has it come after a day?", from: { t: 24, D: 6.7e-10 }, to: { t: 24, D: 1.3e-12 }, tell: "Less than half a millimetre, where glucose has covered more than 10. Large molecules are far slower to spread in water." },
  ],
};

// ---------- small balls that settle ----------
/** Steady speed downwards in micrometres a second (µm, mPa·s, kg/m³). */
export const sinking = ({ R, g, eta, rho_s, rho_l }: Values): number => ((2 * (R * 1e-6) ** 2 * g) / (9 * eta * 1e-3)) * (rho_s - rho_l) * 1e6;
const settling: Live = {
  id: "settling", entries: ["sedimentation-speed"], title: "Let small balls settle", w: 360, h: 236, unit: "um/s", moves: true,
  caption: "Three balls of one material in a liquid at rest: yours, one half as wide and one twice as wide. Sizes, distances and speeds are to scale. A ball that leaves the column comes in again at the other end. Each arrow is the way that a ball goes in one second; one too short to see is left out. The formula is for something very small or very slow, and each ball sinks as if it were alone. The random jiggling by heat is not drawn.",
  controls: [
    { s: "R", name: "radius of the middle ball", unit: "um", min: 2, max: 7, step: 0.1, start: 5 },
    { s: "rho_s", name: "density of the balls", unit: "kg/m^3", min: 950, max: 1200, step: 5, start: 1100 },
    { s: "eta", name: "viscosity of the liquid", unit: "mPa*s", min: 1, max: 4, step: 0.002, start: 1.002, marks: [["Water at 20 °C", 1.002], ["Blood at 37 °C", 2.084]] },
    { s: "rho_l", name: "density of the liquid", unit: "kg/m^3", min: 1000, max: 1060, step: 5, start: 1000, more: true, marks: [["Water", 1000], ["Sea water", 1030]] },
    { s: "g", name: "gravity", unit: "m/s^2", min: 9.8, max: 9.8, step: 0.1, start: 9.8, more: true },
  ],
  still: 0.8,
  finds: { "sedimentation-speed": sinking },
  draw(v, t) {
    const k = 2, top = 6, H = 200, xs = [60, 140, 236];
    let s = rect(20, top, 270, H, "pp-water"), balls = "", more = "";
    [0.5, 1, 2].forEach((f, i) => {
      const u = sinking({ ...v, R: v.R * f }), r = v.R * f * k, y = top + ((((u * k * t + 40) % H) + H) % H), L = u * k;
      balls += [y - H, y, y + H].map((q) => dot(xs[i], q, r, i === 1 ? "pp-a pp-full" : "pp-block")).join("");
      if (Math.abs(L) > 5) more += arrow(xs[i] + r + 9, 110 - L / 2, xs[i] + r + 9, 110 + L / 2, "pp-b", Math.min(9, Math.abs(L) * 0.6));
      s += small(xs[i], 222, ["half", "yours", "double"][i]);
    });
    s += clip("column", 20, top, 270, H, balls) + rect(20, top, 270, H, "pp-frame") + more;
    return s + line(304, top, 304, top + H, "pp-line") + line(299, top, 309, top, "pp-line") + line(299, top + H, 309, top + H, "pp-line") + small(310, top + H / 2 + 5, "0.1 mm", "start");
  },
  says(v) {
    const u = sinking(v), h = 10000 / Math.abs(u) / 3600, time = h >= 1 ? say(h, "h", 2) : say(h * 60, "min", 2);
    return Math.abs(u) < 1e-9 ? "The balls are as dense as the liquid, so they neither sink nor rise, whatever their size." : u > 0 ? `Your ball needs ${time} to sink by 1 cm. The one twice as wide needs a quarter of that.` : `The balls are less dense than the liquid, so they rise: yours by 1 cm in ${time}.`;
  },
  guesses: [
    { ask: "Make your ball twice as wide. How much sooner does it reach the bottom?", from: { R: 3, rho_s: 1100, eta: 1.002, rho_l: 1000, g: 9.8 }, to: { R: 6, rho_s: 1100, eta: 1.002, rho_l: 1000, g: 9.8 }, tell: "In a quarter of the time. It has 8 times the weight but only twice the drag at the same speed, so it sinks 4 times as fast." },
    { ask: "Make the balls a little less dense: 1050 instead of 1100, in water of 1000. That is hardly 5% less. How much slower do they sink?", from: { R: 4, rho_s: 1100, eta: 1.002, rho_l: 1000, g: 9.8 }, to: { R: 4, rho_s: 1050, eta: 1.002, rho_l: 1000, g: 9.8 }, tell: "At half the speed. Most of the weight is held up by the liquid, and only the difference of the two densities makes them sink." },
  ],
};

// ---------- enzymes at work ----------
/** The part of the enzymes that is busy, and the rate in the unit of v_max. */
export const busy = ({ k_M, S_0 }: Values): number => S_0 / (S_0 + k_M);
const enzymes: Live = {
  id: "busy-enzymes", entries: ["michaelis-menten"], title: "Give the enzymes more to do", w: 360, h: 236, unit: "mmol/L/min", moves: false, keeps: true,
  caption: "A drop of liquid with enzymes (large, with a mouth) and the substance they work on (small dots, 2 for each mmol/L). An enzyme that holds a molecule is filled. The number of filled ones is the average, rounded. All the enzymes are equally fast, so a larger top rate is drawn as more of them. Far too many are drawn: the formula is for much more substance than enzyme. Below: the rate of the reaction. The values at the start are examples.",
  controls: [
    { s: "S_0", name: "concentration of the substance", unit: "mmol/L", min: 0.5, max: 40, step: 0.5, start: 5 },
    { s: "k_M", name: "concentration for half the top rate", unit: "mmol/L", min: 1, max: 20, step: 0.5, start: 5 },
    { s: "v_max", name: "top rate", unit: "mmol/L/min", min: 2, max: 10, step: 0.5, start: 5 },
  ],
  finds: { "michaelis-menten": (v) => v.v_max * busy(v) },
  draw(v, _t, kept) {
    const m = Math.round(v.v_max * 4), on = Math.round(m * busy(v)), X = (r: number): number => 20 + r * 31;
    let s = rect(4, 4, 352, 166, "pp-water") + crowd(Math.round(v.S_0 * 2), 12, 12, 336, 150, 2.2, "pp-b pp-full");
    for (let i = 0; i < m; i++) { // a step that shares no factor with m, so that just as many are filled as are busy
      const x = 22 + (i % 10) * 35 + 4 * Math.sin(i * 2.1), y = 24 + Math.floor(i / 10) * 41 + 4 * Math.cos(i * 1.7), a = i * 1.9, full = (i * (m === 8 ? 3 : m % 7 ? 7 : 11)) % m < on, body: P[] = [[x, y], ...range(0.45, TAU - 0.45, 20).map((q): P => [x + 9.5 * Math.cos(a + q), y + 9.5 * Math.sin(a + q)]), [x, y]];
      s += area(body, full ? "pp-a pp-full" : "pp-nut") + (full ? dot(x + 6.5 * Math.cos(a), y + 6.5 * Math.sin(a), 2.6, "pp-b pp-full") : "");
    }
    const r = v.v_max * busy(v);
    s += rect(X(0), 192, r * 31, 16, "pp-area") + rect(X(0), 192, v.v_max * 31, 16, "pp-frame") + line(X(r), 192, X(r), 208, "pp-a pp-thick") + scale(X(0), 212, 31, [0, 2, 4, 6, 8, 10]);
    if (kept) s += line(X(kept.v_max * busy(kept)), 187, X(kept.v_max * busy(kept)), 213, "pp-line pp-kept");
    return s + small(20, 186, "rate, mmol/L in a minute; the frame ends at the top rate", "start");
  },
  says(v) { return `On average, ${pct(busy(v))} of the enzymes are busy. The rate reaches 90% of the top rate at a concentration of ${say(9 * v.k_M, "mmol/L")}.`; },
  guesses: [
    { ask: "There is little of the substance. Double it. Does the reaction run twice as fast?", from: { S_0: 1, k_M: 20, v_max: 8 }, to: { S_0: 2, k_M: 20, v_max: 8 }, tell: "Almost: 1.9 times as fast. Most enzymes were waiting for something to do." },
    { ask: "Now there is plenty of it. Double it again. What happens?", from: { S_0: 20, k_M: 2, v_max: 8 }, to: { S_0: 40, k_M: 2, v_max: 8 }, tell: "Very little: the rate grows by 5%. Nine out of ten enzymes were busy already." },
    { ask: "With plenty of the substance, double the enzymes instead. What does that do?", from: { S_0: 20, k_M: 2, v_max: 4 }, to: { S_0: 20, k_M: 2, v_max: 8 }, tell: "It doubles the rate. When all hands are busy, only more hands help." },
  ],
};

// ---------- energy handed to a neighbour ----------
/** Nanoseconds for the energy to pass over, and the part of the molecules that pass it on before they shine. */
export const handed = ({ tau_fluor, R, R_0 }: Values): { tau: number; part: number } => { const q = (R / R_0) ** 6; return { tau: tau_fluor * q, part: 1 / (1 + q) }; };
const hand: Live = {
  id: "hand-over", entries: ["forster-transfer-time"], title: "Move the neighbour away", w: 360, h: 236, unit: "ns", moves: false, keeps: true,
  caption: "Above: a molecule that has taken in light, and a neighbour that can take over its energy. The ring is the Förster radius. Distances are to scale; the molecules are only dots. Below: what 50 such molecules do on average, rounded. Filled ones hand their energy over; open ones with rays send out light first. No other way to lose the energy is counted. Both happen by chance, each at a steady rate, and the two times are the averages. The values at the start are examples.",
  controls: [
    { s: "R", name: "distance between the two", unit: "nm", min: 2, max: 10, step: 0.1, start: 4.5 },
    { s: "R_0", name: "Förster radius of the pair", unit: "nm", min: 3, max: 7, step: 0.1, start: 5 },
    { s: "tau_fluor", name: "time until it would send out light", unit: "ns", min: 1, max: 10, step: 0.5, start: 4 },
  ],
  finds: { "forster-transfer-time": (v) => handed(v).tau },
  draw(v, _t, kept) {
    const k = 24, x = 84, y = 62, { part } = handed(v), on = Math.round(50 * part), xn = x + v.R * k;
    let s = clip("near", 0, 0, 360, 116, dot(x, y, v.R_0 * k, "pp-area") + dot(x, y, v.R_0 * k, "pp-c pp-dash")) + line(x, y, xn, y, "pp-thin pp-dots") + dot(x, y, 8, "pp-b pp-full") + dot(xn, y, 8, "pp-a pp-full") + (kept ? dot(x + kept.R * k, y, 8, "pp-line pp-kept") : "") + arrow(x + 12, y, xn - 11, y, "pp-b", 8);
    s += ruler(272, 108, 2 * k, "2 nm") + small(x, y + 24, "has the energy", "middle", "pp-on") + small(Math.min(xn, 322), y - 14, "neighbour", "middle", "pp-on") + line(0, 122, 360, 122, "pp-thin");
    for (let i = 0; i < 50; i++) { const a = 16 + (i % 17) * 20.5, b = 142 + Math.floor(i / 17) * 26; s += i < on ? dot(a, b, 6, "pp-a pp-full") : dot(a, b, 4, "pp-b") + [0, 1, 2, 3].map((q) => { const u = (q * TAU) / 4 + 0.785; return line(a + 6 * Math.cos(u), b + 6 * Math.sin(u), a + 10 * Math.cos(u), b + 10 * Math.sin(u), "pp-b"); }).join(""); }
    return s + small(8, 226, `${on} of 50 hand it over`, "start") + small(352, 226, `hand-over ${say(handed(v).tau, "ns")}, light ${say(v.tau_fluor, "ns")}`, "end");
  },
  says(v) { const { part } = handed(v); return same(v.R, v.R_0) ? "At exactly the Förster radius, half of the molecules hand their energy over and half send out light." : `${v.R < v.R_0 ? "Inside the ring, handing over is the quicker way" : "Outside the ring, sending out light is the quicker way"}: ${part > 0.995 ? "nearly all" : part < 0.005 ? "almost none" : pct(part)} of the molecules pass their energy on.`; },
  guesses: [
    { ask: "Double the distance. How much longer does the hand-over take?", from: { R: 3, R_0: 5, tau_fluor: 4 }, to: { R: 6, R_0: 5, tau_fluor: 4 }, tell: "64 times as long, because the distance counts six times: 2 × 2 × 2 × 2 × 2 × 2. Before, 96% handed their energy over; now it is 25%." },
    { ask: "Move the neighbour from the ring to a fifth further out. Do most still hand over their energy?", from: { R: 5, R_0: 5, tau_fluor: 4 }, to: { R: 6, R_0: 5, tau_fluor: 4 }, tell: "No, the share drops from 50% to 25%. Near the ring, a small step in distance changes the share a great deal." },
  ],
};

// ---------- a chain that takes in light ----------
/** Wavelength in nanometres that a chain of p atoms takes in; l in ångströms. */
export const takenIn = ({ p, l }: Values): number => ((((p - 1) ** 2 / (p + 1)) * 8 * K.m_e * K.c * (l * 1e-10) ** 2) / K.h) * 1e9;
/** Energy of level k in electronvolts, for a free electron in a box as long as the chain. */
export const level = ({ p, l }: Values, k: number): number => (k * K.h) ** 2 / (8 * K.m_e * ((p - 1) * l * 1e-10) ** 2) / 1.602176634e-19;
const chain: Live = {
  id: "pigment-chain", entries: ["conjugated-chain-absorption"], title: "Make a pigment chain longer", w: 360, h: 238, unit: "nm", moves: false, keeps: true,
  caption: "Top: the chain of atoms, with its length to scale. Middle: the energy levels of the electrons that can run along it, two electrons (dots) to a level. In a long chain the lowest levels lie too close to tell apart. The arrow is the jump that the light causes. Below: the longest wavelength taken in, on a strip with roughly the colours of light; grey is light we cannot see. The model is simple: it shows the trend, not exact values. The values at the start are examples.",
  controls: [
    { s: "p", name: "atoms in the chain (even)", unit: "", min: 4, max: 14, step: 2, start: 8, whole: true },
    { s: "l", name: "distance between neighbours", unit: "angstrom", min: 1.2, max: 1.5, step: 0.01, start: 1.4 },
  ],
  finds: { "conjugated-chain-absorption": takenIn },
  draw(v, _t, kept) {
    const p = Math.round(v.p), k = 15.5, x0 = 24, lam = takenIn(v), X = (nm: number): number => 20 + (nm - 50) * 0.39, y0 = 164, e = (q: number): number => y0 - level(v, q) * 4.1, half = Math.floor(p / 2);
    let s = path(range(0, p - 1, p - 1).map((i): P => [x0 + i * v.l * k, i % 2 ? 14 : 26]), "pp-line") + range(0, p - 1, p - 1).map((i) => dot(x0 + i * v.l * k, i % 2 ? 14 : 26, 5, "pp-a pp-full")).join("") + ruler(290, 58, 2 * k, "2 Å");
    for (let q = 1; q <= half + 1; q++) s += line(70, e(q), 170, e(q), "pp-line") + (q <= half ? dot(105, e(q), 2.6, "pp-a pp-full") + dot(120, e(q), 2.6, "pp-a pp-full") : "");
    s += arrow(150, e(half), 150, e(half + 1), "pp-b pp-thick", Math.min(9, (e(half) - e(half + 1)) * 0.7)) + small(182, (e(half) + e(half + 1)) / 2 + 5, `${say(level(v, half + 1) - level(v, half), "eV")}`, "start", "pp-on") + small(62, 164, "0", "end") + line(66, 164, 66, 164 - 20 * 4.1, "pp-thin") + small(62, 164 - 20 * 4.1 + 5, "20 eV", "end");
    for (let nm = 50; nm < 850; nm += 10) s += rect(X(nm), 186, 4.1, 18, "pp-light").replace("/>", ` ${nm >= 400 && nm < 700 ? `style="color:${colour(nm + 5)}"` : `style="color:#ddd"`}/>`);
    s += rect(X(50), 186, X(850) - X(50), 18, "pp-frame") + scale(X(0), 204, 0.39, [100, 300, 500, 700]) + small(352, 222, "nm", "end");
    if (kept) s += line(X(takenIn(kept)), 176, X(takenIn(kept)), 210, "pp-line pp-kept");
    return s + arrow(X(lam), 170, X(lam), 187, "pp-b pp-thick", 9);
  },
  says(v) { const w = takenIn(v); return `The jump between the two levels fits light of ${say(w, "nm")}: ${w < 400 ? "ultraviolet light, which we cannot see. By this model the chain would look colourless" : w > 700 ? "infrared light, which we cannot see" : "visible light, so the chain would look coloured"}.`; },
  guesses: [
    { ask: "Make the chain longer. Is the jump of the electron larger or smaller?", from: { p: 8, l: 1.4 }, to: { p: 10, l: 1.4 }, tell: "Smaller. In a longer box the levels lie closer together, so light with less energy is enough. Its wavelength grows from 352 to 476 nm, and the chain now takes in blue light." },
    { ask: "Go from 10 atoms to 12. Which colour is taken in now?", from: { p: 10, l: 1.4 }, to: { p: 12, l: 1.4 }, tell: "Orange light, about 600 nm, by this simple model. A few atoms more or less decide the colour of such a pigment." },
  ],
};

// ---------- the forearm as a lever ----------
export const biceps = ({ r_1, r_2, r_3, w_a, w_b }: Values): number => (r_2 * w_a + r_3 * w_b) / r_1;
const FA = { x: 40, y: 172, k: 6.6, f: 0.09 };
const forearm: Live = {
  id: "forearm", entries: ["biceps-force"], title: "Hold a book in your hand", w: 360, h: 236, unit: "N", moves: false, keeps: true,
  caption: "The forearm lies level and turns about the elbow (white dot). The muscle pulls up close to the elbow; the weights of the forearm and of the load pull down. Distances are to scale. All three forces are to one scale, so the two weights are only the short navy marks under the arm. The arm is at rest, and only this muscle holds it. The area of the box grows with the load.",
  controls: [
    { s: "w_b", name: "weight of the load", unit: "N", min: 0, max: 80, step: 0.1, start: 39.2 },
    { s: "r_3", name: "from the elbow to the load", unit: "cm", min: 20, max: 45, step: 0.5, start: 38 },
    { s: "r_1", name: "from the elbow to the muscle", unit: "cm", min: 3, max: 6, step: 0.1, start: 4 },
    { s: "w_a", name: "weight of the forearm", unit: "N", min: 15, max: 35, step: 0.1, start: 24.5, more: true },
    { s: "r_2", name: "from the elbow to the middle of the forearm's weight", unit: "cm", min: 12, max: 18, step: 0.5, start: 16, more: true },
  ],
  finds: { "biceps-force": biceps },
  draw(v, _t, kept) {
    const { x, y, k, f } = FA, F = biceps(v), at = x + v.r_1 * k, load = x + v.r_3 * k, mid = x + v.r_2 * k, side = Math.sqrt(v.w_b * 9);
    let s = rect(x - 11, 14, 22, y - 14, "pp-block") + rect(x - 6, y - 8, 45 * k + 18, 16, "pp-block") + dot(x, y, 5, "pp-wheel") + line(at, y, at, 20, "pp-thin pp-dash") + small(at + 8, 24, "muscle", "start");
    s += rect(load - side / 2, y - 8 - side, side, side, "pp-area") + rect(load - side / 2, y - 8 - side, side, side, "pp-frame") + small(Math.min(load, 318), y - 16 - Math.max(side, 12), `load ${say(v.w_b, "N")}`);
    if (kept) s += line(at - 9, y - biceps(kept) * f, at + 9, y - biceps(kept) * f, "pp-line pp-kept");
    s += arrow(at, y, at, y - F * f, "pp-b pp-thick", 11) + text(at + 12, Math.min(y - 14, y - F * f + 14), say(F, "N"), "start", "pp-on");
    const down = (X: number, w: number): string => (w > 0 ? line(X, y, X, y + 8 + w * f, "pp-thin") + line(X, y + 8, X, y + 8 + w * f, "pp-a pp-thick") : "");
    return s + down(mid, v.w_a) + down(load, v.w_b) + small(mid, 200, `forearm ${say(v.w_a, "N")}`) + line(8, 222, 8 + 500 * f, 222, "pp-b") + small(16 + 500 * f, 227, "500 N", "start") + ruler(130, 226, 10 * k, "10 cm");
  },
  says(v) { const F = biceps(v), w = v.w_a + v.w_b; return `The muscle pulls ${say(F / w, "", 2)} times as hard as the two weights together. The upper arm presses down on the elbow with the rest, ${say(F - w, "N")}.`; },
  handle: { at: (v) => [FA.x + v.r_3 * FA.k, FA.y - 8 - Math.sqrt(v.w_b * 9) / 2], drag: (X, _y, v) => ({ ...v, r_3: (X - FA.x) / FA.k }) },
  guesses: [
    { ask: "Move the load to half its distance from the elbow. Does the muscle need half the force?", from: { w_b: 39.2, r_3: 40, r_1: 4, w_a: 24.5, r_2: 16 }, to: { w_b: 39.2, r_3: 20, r_1: 4, w_a: 24.5, r_2: 16 }, tell: "Not quite: 294 instead of 490 N, or 60%. The share of the load is halved, but the forearm has to be held up as before." },
    { ask: "Put the load down. How hard does the muscle still pull?", from: { w_b: 39.2, r_3: 38, r_1: 4, w_a: 24.5, r_2: 16 }, to: { w_b: 0, r_3: 38, r_1: 4, w_a: 24.5, r_2: 16 }, tell: "98 N, for a forearm that weighs only 24.5 N. The weight acts four times as far from the elbow as the muscle does." },
    { ask: "Suppose the muscle were fixed twice as far from the elbow. What would change?", from: { w_b: 39.2, r_3: 38, r_1: 3, w_a: 24.5, r_2: 16 }, to: { w_b: 39.2, r_3: 38, r_1: 6, w_a: 24.5, r_2: 16 }, tell: "Half the force would do. In return, the muscle would have to shorten twice as much to lift the hand as high." },
  ],
};

// ---------- a jump ----------
/** Height in metres, time in the air and speed at take-off. */
export const leap = ({ v_0, t_flight, g }: Values): { h: number; T: number; u: number } => { const u = v_0 ?? (g * t_flight) / 2; return { h: (u * u) / (2 * g), T: (2 * u) / g, u }; };
const leaping = (o: { first: Control; k: number; long: number; ticks: number[]; at: number; dot: number }, l: Pick<Live, "id" | "entries" | "title" | "guesses" | "says">): Live => ({
  ...l, w: 360, h: 236, unit: "cm", moves: true, keeps: true, still: o.at,
  caption: `A jump straight up, at true speed, with a short stop before the next one. The dot is the centre of gravity. The graph on the right shows its height above the place it had at take-off, on the same scale as the figure, which is 1.7 m tall. The body has the same posture at landing as at take-off. Air resistance is left out.`,
  controls: [o.first, { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 9.8, step: 0.01, start: 9.8, marks: GS }],
  finds: { [l.entries[0]]: (v) => leap(v).h * 100 },
  draw(v, t, kept) {
    const { h, T } = leap(v), k = o.k, ground = 200, x = 62, now = Math.min(T, t % (T + 0.8)), up = (q: number, w = v): number => Math.max(0, leap(w).u * q - (w.g * q * q) / 2), z = up(now), Y = (m: number): number => ground - m * k, x0 = 150, W = 190 / o.long, cg = 0.95;
    const f = (m: number): number => Y(z + m);
    let s = line(20, ground, 350, ground, "pp-ground") + dot(x, f(1.58), 0.12 * k, "pp-a pp-full") + line(x, f(1.46), x, f(0.85), "pp-a pp-thick") + path([[x - 0.14 * k, f(0)], [x, f(0.85)], [x + 0.14 * k, f(0)]], "pp-a pp-thick") + path([[x - 0.3 * k, f(1.75)], [x, f(1.35)], [x + 0.3 * k, f(1.75)]], "pp-a") + dot(x, f(cg), 4, "pp-b pp-full");
    const graph = (w: Values, cls: string): string => { const q = leap(w).T; return path(range(0, q, 60).map((a): P => [x0 + a * W, Y(cg + up(a, w))]), cls); };
    s += line(x0, Y(cg), 350, Y(cg), "pp-thin") + o.ticks.map((q) => line(x0 + q * W, Y(cg), x0 + q * W, Y(cg) + 5, "pp-line") + small(x0 + q * W, Y(cg) + 18, `${say(q)} s`)).join("") + line(x, Y(cg + h), x0 + (T / 2) * W, Y(cg + h), "pp-c pp-dash") + line(x + 0.4 * k, Y(cg), x0, Y(cg), "pp-thin pp-dash");
    if (h * k > 5) s += arrow(x0 - 22, Y(cg), x0 - 22, Y(cg + h), "pp-c", Math.min(9, h * k * 0.5));
    if (kept) s += graph(kept, "pp-kept");
    return s + graph(v, "pp-b") + dot(x0 + now * W, Y(cg + z), o.dot, "pp-b pp-full") + text(x0 + 6, Y(cg + h) - 8, say(h * 100, "cm"), "start", "pp-on");
  },
});
const leapSpeed = leaping({ first: { s: "v_0", name: "speed at take-off", unit: "m/s", min: 1, max: 3, step: 0.05, start: 2.5 }, k: 42, long: 3.8, ticks: [1, 2, 3], at: 0.25, dot: 3.5 }, {
  id: "jump-speed", entries: ["jump-height-takeoff-speed"], title: "Leave the ground twice as fast",
  says: (v) => `The jump lasts ${say(leap(v).T, "s")}. A person twice as heavy who leaves the ground at this speed rises just as high.`,
  guesses: [
    { ask: "Leave the ground at twice the speed. Do you rise twice as high?", from: { v_0: 1.5, g: 9.8 }, to: { v_0: 3, g: 9.8 }, tell: "Four times as high: 46 instead of 11.5 cm. You rise for twice as long, and you are also twice as fast on average." },
    { ask: "Jump on the Moon with the same take-off speed. How high do you get?", from: { v_0: 3, g: 9.8 }, to: { v_0: 3, g: 1.62 }, tell: "Six times as high, 2.8 m. Gravity there needs six times as long to take the speed away." },
  ],
});
const leapTime = leaping({ first: { s: "t_flight", name: "time in the air", unit: "s", min: 0.2, max: 1, step: 0.01, start: 0.6 }, k: 64, long: 1.05, ticks: [0.5, 1], at: 0.25, dot: 5 }, {
  id: "jump-time", entries: ["jump-height-flight-time"], title: "Measure a jump with a stopwatch",
  says: (v) => `Half of the time goes up and half comes down. The jumper left the ground at ${say(leap(v).u, "m/s")}, and lands at the same speed.`,
  guesses: [
    { ask: "One jumper stays in the air for 0.4 s and another for 0.8 s. How much higher does the second one rise?", from: { t_flight: 0.4, g: 9.8 }, to: { t_flight: 0.8, g: 9.8 }, tell: "Four times as high: 78 instead of 20 cm. In twice the time a body falls four times as far." },
    { ask: "Someone on the Moon is also in the air for 0.8 s. Was that jump just as high?", from: { t_flight: 0.8, g: 9.8 }, to: { t_flight: 0.8, g: 1.62 }, tell: "No, only a sixth as high, 13 cm. Things fall more slowly there, so in the same time they cover less height." },
  ],
});

// ---------- a swinging leg ----------
/** Seconds for one step: with all the mass at the foot, and with the mass spread along the leg. */
export const steps = ({ l, g }: Values): { point: number; rod: number } => ({ point: Math.PI * Math.sqrt(l / g), rod: Math.PI * Math.sqrt((2 * l) / (3 * g)) });
const legs: Live = {
  id: "swinging-leg", entries: ["stepping-time-simple-pendulum", "stepping-time-rod"], title: "Why do long legs walk at a slower beat?", w: 360, h: 238, unit: "s", moves: true, keeps: true,
  caption: "Two models of a leg swinging freely from the hip, to scale and at true speed. Left: all the mass is at the foot. Right: it is spread evenly along a stiff rod. Both swing 20° to each side. Below: each hop is one step, half of a swing to and fro, over five seconds; then both start again. Muscles do no work, and the swings count as small. Both models are rough: the left gives about 1.5 times the measured time of a step, the right comes closer.",
  controls: [
    { s: "l", name: "length of the leg", unit: "m", min: 0.4, max: 1.2, step: 0.01, start: 0.9, marks: [["Adult", 0.9]] },
    { s: "g", name: "gravity", unit: "m/s^2", min: 1.6, max: 9.8, step: 0.01, start: 9.8, marks: GS },
  ],
  still: 0,
  finds: { "stepping-time-simple-pendulum": (v) => steps(v).point, "stepping-time-rod": (v) => steps(v).rod },
  draw(v, t, kept) {
    const k = 118, q = steps(v), T = (n: number): number => 74 + n * 54; let s = line(40, 12, 320, 12, "pp-ground");
    for (const [x, tau, rod] of [[110, q.point, false], [250, q.rod, true]] as [number, number, boolean][]) {
      const a = 0.349 * Math.cos((Math.PI * (t % 5)) / tau), end: P = [x + v.l * k * Math.sin(a), 12 + v.l * k * Math.cos(a)], w = 6;
      s += line(x, 12, x, 12 + v.l * k + 6, "pp-thin pp-dash") + (rod ? area([[x - w * Math.cos(a), 12 + w * Math.sin(a)], [x + w * Math.cos(a), 12 - w * Math.sin(a)], [end[0] + w * Math.cos(a), end[1] - w * Math.sin(a)], [end[0] - w * Math.cos(a), end[1] + w * Math.sin(a)]], "pp-b pp-full") : line(x, 12, ...end, "pp-line") + dot(...end, 9, "pp-a pp-full")) + dot(x, 12, 4, "pp-wheel");
    }
    const hops = (y: number, tau: number, cls: string): string => { let r = ""; for (let a = 0; a < 5; a += tau) r += path(range(0, 1, 12).filter((u) => a + u * tau <= 5).map((u): P => [T(a + u * tau), y - 15 * Math.sin(Math.PI * u)]), cls); return r; };
    [["at the foot", q.point, 184, "pp-a", kept && steps(kept).point], ["spread", q.rod, 210, "pp-b", kept && steps(kept).rod]].forEach(([name, tau, y, cls, was]) => { s += small(66, Number(y), String(name), "end") + line(T(0), Number(y), T(5), Number(y), "pp-thin") + (was ? hops(Number(y), Number(was), "pp-kept") : "") + hops(Number(y), Number(tau), String(cls)) + dot(T(t % 5), Number(y) - 15 * Math.sin(Math.PI * (((t % 5) / Number(tau)) % 1)), 4, `${cls} pp-full`); });
    return s + [0, 1, 2, 3, 4, 5].map((q) => line(T(q), 212, T(q), 217, "pp-line") + small(T(q), 230, `${q}${q === 5 ? " s" : ""}`)).join("");
  },
  says(v) { const q = steps(v); return `A step takes ${say(q.point, "s")} with the mass at the foot, and ${say(q.rod, "s")} with the mass spread out, which is 18% less. How heavy the leg is makes no difference.`; },
  guesses: [
    { ask: "Twice the length of leg. Does a step take twice as long?", from: { l: 0.5, g: 9.8 }, to: { l: 1, g: 9.8 }, tell: "No, only 1.41 times as long, in both models. The time grows with the square root of the length." },
    { ask: "Walk like this on the Moon. What happens to the beat?", from: { l: 0.9, g: 9.8 }, to: { l: 0.9, g: 1.62 }, tell: "Each step takes 2.5 times as long. Gravity is six times weaker, and the square root of six is about 2.5." },
  ],
};

// ---------- a muscle that lifts ----------
/** Speed of shortening in cm/s, and the power in watts. */
export const lifting = ({ F, F_0, a, b }: Values): { V: number; power: number } => { const V = (b * (F_0 - F)) / (F + a); return { V, power: (F * V) / 100 }; };
/** The load with the most power. */
export const bestLoad = ({ F_0, a }: Values): number => a * (Math.sqrt(1 + F_0 / a) - 1);
const lift: Live = {
  id: "lift-load", entries: ["hill-force-velocity"], title: "Which load gives the most power?", w: 360, h: 236, unit: "cm/s", moves: true, keeps: true,
  caption: "Left: a muscle shortens and lifts a load, five times slower than real; then it starts again. The area of the box grows with the load. Right: the force of the muscle against its speed. The shape of the curve was chosen to match measurements on muscles; the numbers here are examples. The shaded area is force times speed, which is the power. It is for a muscle that shortens and does not tire.",
  controls: [
    { s: "F", name: "force that the load needs", unit: "N", min: 0, max: 500, step: 5, start: 100 },
    { s: "F_0", name: "force without moving", unit: "N", min: 500, max: 1000, step: 10, start: 800 },
    { s: "a", name: "constant with the unit of a force", unit: "N", min: 150, max: 300, step: 5, start: 200, more: true },
    { s: "b", name: "constant with the unit of a speed", unit: "cm/s", min: 10, max: 30, step: 1, start: 25, more: true },
  ],
  still: 0.9,
  finds: { "hill-force-velocity": (v) => lifting(v).V },
  draw(v, t, kept) {
    const { V } = lifting(v), x = 56, up = ((V * t) / 5 * 2) % 40, end = 132 - up, side = Math.sqrt(v.F * 3.4), X = (q: number): number => 156 + q * 0.95, Y = (F: number): number => 196 - F * 0.172;
    const w = 2100 / (end - 12), belly = range(0, 1, 24).map((u): P => [x + w * Math.sin(Math.PI * u) * 0.9 + 3, 12 + (end - 12) * u]);
    let s = line(24, 12, 90, 12, "pp-ground") + area([...belly, ...belly.map(([p, q]): P => [2 * x - p, q]).reverse()], "pp-b pp-full") + line(x, end, x, end + 14, "pp-line") + rect(x - side / 2, end + 14, side, side, "pp-area") + (side > 1 ? rect(x - side / 2, end + 14, side, side, "pp-frame") : "") + line(16, 226, 100, 226, "pp-ground");
    s += rect(X(0), Y(v.F), V * 0.95, v.F * 0.172, "pp-area") + line(X(0), 196, 352, 196, "pp-line") + line(X(0), 196, X(0), 16, "pp-line") + [0, 500, 1000].map((q) => line(X(0) - 5, Y(q), X(0), Y(q), "pp-line") + small(X(0) - 8, Y(q) + 5, say(q), "end")).join("") + small(X(0) + 6, 20, "N", "start") + [0, 100, 200].map((q) => line(X(q), 196, X(q), 201, "pp-line") + small(q === 200 ? 356 : X(q), 215, `${q}${q === 200 ? " cm/s" : ""}`, q === 200 ? "end" : "middle")).join("");
    const all = (q: Values, cls: string): string => path(range(0, q.F_0, 60).map((F): P => [X(lifting({ ...q, F }).V), Y(F)]), cls);
    if (kept) s += all(kept, "pp-kept") + dot(X(lifting(kept).V), Y(kept.F), 5, "pp-line pp-kept");
    return s + ruler(46, 216, 20, "10 cm") + all(v, "pp-a") + dot(X(V), Y(v.F), 5.5, "pp-a pp-full");
  },
  says(v) {
    const { power } = lifting(v), F = bestLoad(v), top = lifting({ ...v, F }).power;
    if (v.F === 0) return `With nothing to lift, the muscle is at its fastest but gives no power. ${say(F, "N", 2)} would bring out the most, ${say(top, "W")}.`;
    if (same(v.F, v.F_0)) return "The muscle can hold this load but not move it, so it gives no power.";
    if (power > 0.95 * top) return `The muscle gives ${say(power, "W")}, close to the most that it can give at any load.`;
    return `The muscle gives ${say(power, "W")}. Its best is ${say(top, "W")}, with a load that needs about ${say(F, "N", 2)}.`;
  },
  guesses: [
    { ask: "Halve the load. Does the muscle lift it twice as fast?", from: { F: 400, F_0: 800, a: 200, b: 25 }, to: { F: 200, F_0: 800, a: 200, b: 25 }, tell: "Even faster: 2.25 times as fast, 37.5 instead of 16.7 cm/s. So with the lighter load it gives a little more power." },
    { ask: "With 50 N the muscle gives 38 W, and with 500 N it gives 54 W. Try 250 N. More, less or in between?", from: { F: 50, F_0: 800, a: 200, b: 25 }, to: { F: 250, F_0: 800, a: 200, b: 25 }, tell: "More than either: 76 W. A light load needs little force, and a heavy one goes slowly. The product is largest somewhere in between, here near 250 N." },
  ],
};

// ---------- eyes ----------
/** Dioptres, with the distances in centimetres: what far things need, and what nearness adds. */
export const focus = ({ d_o, d_i }: Values): { far: number; near: number; all: number } => ({ far: 100 / d_i, near: 100 / d_o, all: 100 / d_i + 100 / d_o });
/** The outline of a thin lens; a negative bulge is a hollow lens. */
const glass = (x: number, y: number, half: number, bulge: number): string => { const edge = bulge < 0 ? 3 - bulge : 1.5, mid = bulge < 0 ? 3 : 1.5 + bulge, ys = range(-half, half, 20), w = (q: number): number => mid + (edge - mid) * (q / half) ** 2, all: P[] = [...ys.map((q): P => [x + w(q), y + q]), ...[...ys].reverse().map((q): P => [x - w(q), y + q])]; return area(all, "pp-glass") + path([...all, all[0]], "pp-line"); };
const EY = { x: 214, y: 84, cm: 0.98, eye: 50 };
const eyeFocus: Live = {
  id: "eye-focus", entries: ["eye-power"], title: "Bring a book towards your eye", w: 360, h: 236, unit: "D", moves: false, keeps: true,
  caption: "Light from one point meets the eye, which is treated as one thin lens, and has to come together on the retina at the back. The eye is drawn 51 times larger than the distance in front of it, and the lens is only sketched. Below: the power of the eye in dioptres. The long blue part is what far things need, and the short brown part at its end is added because the thing is near. The drawing does not show how much a real eye can add.",
  controls: [
    { s: "d_o", name: "distance of what you look at", unit: "cm", min: 12, max: 200, step: 1, start: 60, marks: [["Near point", 25]] },
    { s: "d_i", name: "distance from the lens to the retina", unit: "cm", min: 1.8, max: 2.4, step: 0.05, start: 2 },
  ],
  finds: { "eye-power": (v) => focus(v).all },
  draw(v, _t, kept) {
    const { x, y, cm, eye } = EY, q = focus(v), back = x + v.d_i * eye, ox = x - v.d_o * cm, r = (v.d_i * eye) / 2 + 4, k = 4.6, bar = (y0: number): string => rect(20, y0, q.far * k, 18, "pp-dense") + rect(20 + q.far * k, y0, q.near * k, 18, "pp-b pp-full") + rect(20, y0, 70 * k, 18, "pp-frame");
    let s = line(0, y, 360, y, "pp-thin pp-dash") + dot(back - r + 1, y, r, "pp-glass") + dot(back - r + 1, y, r, "pp-line");
    for (const h of [-24, -12, 12, 24]) s += line(ox, y, x, y + h, "pp-b") + line(x, y + h, back, y, "pp-b");
    s += glass(x, y, 30, 1 + (q.all - 40) * 0.15) + dot(ox, y, 4, "pp-a pp-full") + dot(back, y, 4, "pp-a pp-full") + small(Math.max(34, Math.min(ox, 170)), y - 32, say(v.d_o, "cm"), "middle", "pp-on") + line(back, y + 6, back, 144, "pp-thin") + small(Math.min(back, 330), 158, "retina");
    s += bar(188) + scale(20, 206, k, [0, 20, 40, 60], "D") + small(20, 181, "power of the eye", "start");
    if (kept) s += line(20 + focus(kept).all * k, 182, 20 + focus(kept).all * k, 211, "pp-line pp-kept");
    return s;
  },
  says(v) { const q = focus(v); return `Of the power, ${say(q.far, "D")} would be enough for things very far away. At this distance the eye must add ${say(q.near, "D")}, which is ${pct(q.near / q.far)} more.`; },
  handle: { at: (v) => [EY.x - v.d_o * EY.cm, EY.y], drag: (X, _y, v) => ({ ...v, d_o: (EY.x - X) / EY.cm }) },
  guesses: [
    { ask: "Look from something 200 cm away to a book at 25 cm. How much stronger must the eye become: by a tenth, twice or 8 times as strong?", from: { d_o: 200, d_i: 2 }, to: { d_o: 25, d_i: 2 }, tell: "Not even a tenth: 7%, from 50.5 to 54 D. The short distance to the retina asks for most of the power, wherever you look." },
    { ask: "From 25 cm, bring the book 12.5 cm closer. Is that as easy as the last step?", from: { d_o: 25, d_i: 2 }, to: { d_o: 12.5, d_i: 2 }, tell: "It takes another 4 D, more than the whole way from 200 to 25 cm. The closer the book, the more each centimetre costs. Whether an eye can add that much is another matter: the near point of a person with normal vision is given as 25 cm." },
  ],
};
/** Dioptres of the front of the eye (R in mm), and millimetres to where it brings level light together. */
export const front = ({ n_h, n_a, R }: Values): { P: number; f: number } => { const P = ((n_h - n_a) * 1000) / R; return { P, f: P === 0 ? Infinity : (n_h * 1000) / P }; };
const cornea: Live = {
  id: "cornea", entries: ["cornea-power"], title: "What the eye loses under water", w: 360, h: 232, unit: "D", moves: false, keeps: true,
  caption: "Level rays from something far away meet the curved front of the eye. Only this one surface is drawn, to scale: the thin cornea itself and the lens behind it are left out. A darker blue means a higher refractive index. The rays are drawn as if they all passed close to the axis (dashed).",
  controls: [
    { s: "n_a", name: "index of what is in front of the eye", unit: "", min: 1, max: 1.333, step: 0.001, start: 1, marks: [["Water", 1.333]] },
    { s: "R", name: "radius of the curved front", unit: "mm", min: 6, max: 10, step: 0.1, start: 8 },
    { s: "n_h", name: "index of the fluid behind it", unit: "", min: 1.33, max: 1.4, step: 0.001, start: 1.33, more: true },
  ],
  finds: { "cornea-power": (v) => front(v).P },
  draw(v, _t, kept) {
    const k = 6, x = 100, y = 104, { f } = front(v), R = v.R * k, top = Math.min(R * 0.98, 96), sag = (h: number): number => R - Math.sqrt(R * R - h * h), shade = (n0: number): string => ((n0 - 1) * 0.75 + 0.02).toFixed(3), hs = [-26, -13, 0, 13, 26];
    const edge = range(-top, top, 40).map((h): P => [x + sag(h), y + h]);
    let s = `<rect x="0" y="0" width="360" height="208" class="pp-dense" fill-opacity="${shade(v.n_a)}"/>` + area([...edge, [360, y + top], [360, y - top]], "pp-nut") + area([...edge, [360, y + top], [360, y - top]], "pp-dense").replace("/>", ` fill-opacity="${shade(v.n_h)}"/>`) + line(0, y, 360, y, "pp-thin pp-dash") + path(edge, "pp-a pp-thick");
    const go = (h: number, F: number, cls: string): string => { const a = x + sag(h), slope = Number.isFinite(F) ? -h / (F * k - sag(h)) : 0; return line(a, y + h, 360, y + h + slope * (360 - a), cls); };
    if (kept) for (const h of [-26, 26]) { const q = front(kept).f; s += clip(`was${h > 0 ? "a" : "b"}`, 0, y - top, 360, 2 * top, go(h, q, "pp-line pp-kept")); }
    s += clip("eye", 0, y - top, 360, 2 * top, hs.map((h) => line(0, y + h, x + sag(h), y + h, "pp-b") + go(h, f, "pp-b")).join(""));
    if (f > 0 && x + f * k < 356) s += dot(x + f * k, y, 5, "pp-c pp-full");
    return s + ruler(10, 226, 10 * k, "10 mm") + small(352, y + top + 16, "inside of the eye ↑", "end") + small(8, 20, v.n_a < 1.0005 ? "air" : `index ${say(v.n_a, "", 4)}`, "start");
  },
  says(v) {
    const { P, f } = front(v);
    if (Math.abs(P) < 1) return "The two indices are almost the same, so the curved front hardly bends the light at all.";
    return `This surface alone would bring the light together ${f < 100 ? say(f, "mm") : say(f / 10, "cm")} behind the front of the eye${100 + f * 6 < 356 ? " (green dot)" : ", beyond the edge of the drawing"}.`;
  },
  guesses: [
    { ask: "Suppose there is water in front of the open eye, with no goggles. What does the front of the eye still do?", from: { n_a: 1, R: 8, n_h: 1.33 }, to: { n_a: 1.333, R: 8, n_h: 1.33 }, tell: "Next to nothing. Its power falls from 41 D to about zero, because the water in front has nearly the same index as the fluid behind. The curve is still there, but there is no step in the index." },
    { ask: "Back in air, make the front flatter, with a radius of 10 instead of 8 mm. Does it bend light more?", from: { n_a: 1, R: 8, n_h: 1.33 }, to: { n_a: 1, R: 10, n_h: 1.33 }, tell: "Less: 33 instead of 41 D. The rays meet further back." },
  ],
};
/** Dioptres of glasses that make a thing at one distance look as if it were at another, in centimetres (Infinity for very far). */
export const lensFor = (thing: number, looks: number): number => 100 / thing - 100 / looks;
const glasses = (far: boolean, l: Pick<Live, "id" | "title" | "caption" | "controls" | "guesses" | "says">): Live => {
  const q = (v: Values): [number, number] => (far ? [Infinity, v.s * 100] : [v.d_o, v.d_near]), P = (v: Values): number => lensFor(...q(v)), x = 246, y = 92, k = 1.15;
  return {
    ...l, entries: [far ? "nearsighted-correction" : "farsighted-correction"], w: 360, h: 200, unit: "D", moves: false, keeps: true,
    finds: { [far ? "nearsighted-correction" : "farsighted-correction"]: P },
    draw(v, _t, kept) {
      const [d, look] = q(v), at = x - look * k, D = P(v);
      let s = line(0, y, 360, y, "pp-thin pp-dash") + dot(334, y, 24, "pp-glass") + dot(334, y, 24, "pp-line") + arc3(334, y);
      let rays = "";
      for (const h of [-22, -9, 9, 22]) rays += (Number.isFinite(d) ? line(x - d * k, y, x, y + h, "pp-b") : line(0, y + h, x, y + h, "pp-b")) + line(x, y + h, 312, y + h * (1 + (312 - x) / (look * k)), "pp-b") + line(at, y, x, y + h, "pp-c pp-dash");
      s += clip("rays", 0, 0, 360, 200, rays) + glass(x, y, 42, D * (far ? 0.9 : 1.6)) + dot(at, y, 5, "pp-c pp-full") + small(Math.max(56, Math.min(at, 170)), 150, "seems to be here", "middle", "pp-on") + line(at, y + 8, at, 136, "pp-c");
      if (Number.isFinite(d)) s += dot(x - d * k, y, 5, "pp-a pp-full") + small(x - d * k, 36, "the thing itself", "middle", "pp-on") + line(x - d * k, 42, x - d * k, y - 8, "pp-a");
      else s += small(6, 48, "from far away", "start", "pp-on") + arrow(94, 43, 122, 43, "pp-b", 8);
      if (kept) s += line(x - q(kept)[1] * k, y - 16, x - q(kept)[1] * k, y + 16, "pp-line pp-kept");
      return s + small(x, 166, "glasses") + small(334, 60, "eye") + ruler(8, 188, 50 * k, "50 cm");
    },
  };
};
const arc3 = (x: number, y: number): string => path(range(-0.6, 0.6, 12).map((a): P => [x - 24 * Math.cos(a), y - 24 * Math.sin(a)]), "pp-a pp-thick");
const farGlasses = glasses(true, {
  id: "far-glasses", title: "Make far things seem near",
  caption: "The rays come from something very far away, so they arrive level. The hollow lens spreads them, and for the eye they now seem to come from the green point (dashed lines). This is the far point, the greatest distance at which this eye sees sharply. Distances in front of the glasses are to scale; the rest is drawn larger. The gap before the eye is far too wide here, and the sum leaves it out. This is the sum for one thin lens, not a prescription.",
  controls: [{ s: "s", name: "far point: as far as the eye sees sharply", unit: "m", min: 0.15, max: 2, step: 0.01, start: 0.8 }],
  says: (v) => `The further away the far point lies, the weaker the glasses in this sum. An eye with a far point twice as far out, at ${say(2 * v.s, "m")}, needs half the power.`,
  guesses: [
    { ask: "One eye sees sharply up to 100 cm, another only up to 50 cm. Does the second need stronger or weaker glasses?", from: { s: 1 }, to: { s: 0.5 }, tell: "Stronger: −2 D instead of −1 D. The light has to be spread more, so that it seems to come from the nearer point." },
    { ask: "And if the far point lies at 20 cm?", from: { s: 0.5 }, to: { s: 0.2 }, tell: "It takes −5 D. The power is one over the distance in metres, so it grows faster and faster as the far point comes closer." },
  ],
});
const nearGlasses = glasses(false, {
  id: "near-glasses", title: "Make near things seem further away",
  caption: "Light from a near thing (navy) passes a lens that is thicker in the middle. Then the rays spread less, and seem to come from the green point (dashed lines). This is the near point, the smallest distance at which this eye sees sharply. Distances in front of the glasses are to scale; the rest is drawn larger. The gap before the eye is far too wide here, and the sum leaves it out. This is the sum for one thin lens, not a prescription.",
  controls: [
    { s: "d_near", name: "near point: as close as the eye sees sharply", unit: "cm", min: 50, max: 200, step: 1, start: 125 },
    { s: "d_o", name: "distance at which you want to see", unit: "cm", min: 20, max: 50, step: 1, start: 25 },
  ],
  says: (v) => (same(v.d_near, v.d_o) ? "The eye sees sharply at this distance by itself, so the lens has nothing to do." : v.d_near / v.d_o < 1.005 ? "The eye very nearly sees sharply at this distance by itself, so the glasses have hardly anything to do." : `Something at ${say(v.d_o, "cm")} seems to be at ${say(v.d_near, "cm")}. A power of ${say(100 / v.d_o, "D")} would make it seem infinitely far away.`),
  guesses: [
    { ask: "The near point moves from 50 to 200 cm, four times as far. Must the glasses be four times as strong?", from: { d_near: 50, d_o: 25 }, to: { d_near: 200, d_o: 25 }, tell: "No, 3.5 instead of 2 D. For a thing at 25 cm, 4 D is the most that is ever needed: that would do even for an eye that sees only far things sharply." },
    { ask: "With a near point at 100 cm, hold the page at 50 cm instead of 25 cm. How strong must the glasses be now?", from: { d_near: 100, d_o: 25 }, to: { d_near: 100, d_o: 50 }, tell: "Only 1 D instead of 3 D. Light from further away spreads less when it arrives." },
  ],
});
export const BODY = [beats, narrowed, branches, stand, hollow, heartWall, capillary, kidney, starling, clean, breaths, air, carry, soap, sac, ion, gates, pulls, fires, paused, fading, cloud, settling, enzymes, hand, chain, forearm, leapSpeed, leapTime, legs, lift, eyeFocus, cornea, farGlasses, nearGlasses];
