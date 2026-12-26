// Adjustable drawings of electricity: charges and their fields, potential, capacitors and circuits.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Control, type Guess, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

export const EPS0 = 8.8541878188e-12; // F/m, as in the tool's records (tested)
const KE = 1 / (4 * Math.PI * EPS0);
/** A plus or a minus sign. */
const mark = (x: number, y: number, q: number, r = 4, cls = "pp-line"): string => line(x - r, y, x + r, y, cls) + (q > 0 ? line(x, y - r, x, y + r, cls) : "");
/** A charge: beige with a plus, pale blue with a minus. */
const charge = (x: number, y: number, q: number, r = 12): string => dot(x, y, r, q > 0 ? "pp-block" : "pp-glass") + dot(x, y, r, "pp-frame") + (q ? mark(x, y, q, r * 0.5) : "");
/** A bar from a zero line, to the right for a positive value; a dot where it is too short to see. */
const bar = (x: number, y: number, len: number, cls: string, h = 12): string => (Math.abs(len) < 1.5 ? dot(x, y, 2.5, `${cls} pp-full`) : `<rect x="${n(Math.min(x, x + len))}" y="${n(y - h / 2)}" width="${n(Math.abs(len))}" height="${h}" class="${cls} pp-full"/>`);
const tick = (x: number, y: number, h = 9): string => line(x, y - h, x, y + h, "pp-line pp-kept");
const small = (x: number, y: number, s: string, anchor = "start"): string => text(x, y, s, anchor, "pp-small pp-on");
/** A length that stands for so much, with its name above it. */
const scale = (x: number, y: number, len: number, name: string): string => line(x, y, x + len, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + len, y - 4, x + len, y + 4, "pp-line") + small(x + len / 2, y - 7, name, "middle");
const only = (s: string, name: string, unit: string, x: number): Control => ({ s, name, unit, min: x, max: x, step: 1, start: x });
/** A share in percent: never "100%" for what is a little less, and tiny shares without powers of ten. */
export const share = (p: number, sig = 2): string => { const s = say(p, "", sig); return p > 100 - 1e-7 ? "100%" : p < 1e-9 ? "0%" : s === "100" ? "nearly 100%" : p < 0.1 ? "less than 0.1%" : `${s}%`; };
const first = (s: string): string => s[0].toUpperCase() + s.slice(1);
/** The sign for an emf, as the page prints it. */
const emfSign = (i = ""): string => sym("ℰ", i).replace("pp-i", "pp-g");
const signed = (x: number, unit: string, sig = 3): string => (x > 0 ? "+" : "") + say(x, unit, sig);

// ---------- two charges ----------
/** Force in micronewtons between charges in nanocoulombs, at a distance in centimetres; positive when they push apart. */
export const push = ({ q_1, q_2, r_12 }: Values): number => (KE * q_1 * q_2 * 1e-18 * 1e6) / (r_12 / 100) ** 2;
const APART = 9, UN = 2; // drawing units for a centimetre, and for a micronewton
const coulomb: Live = {
  id: "coulomb", entries: ["coulombs-law"], title: "Pull two charges apart", w: 360, h: 206, unit: "uN", keeps: true, beyond: ["coulombs-law"],
  caption: "Two small charged objects in a vacuum. The arrows are the electric forces on them, drawn below the charges they act on and on one scale. Distances are to scale as well; the size of the circles means nothing.",
  controls: [
    { s: "q_1", name: "first charge", unit: "nC", min: -8, max: 8, step: 0.5, start: 6, gap: 1 },
    { s: "q_2", name: "second charge", unit: "nC", min: -8, max: 8, step: 0.5, start: 4, gap: 1 },
    { s: "r_12", name: "distance between them", unit: "cm", min: 10, max: 20, step: 0.5, start: 14 },
  ],
  finds: { "coulombs-law": (v) => Math.abs(push(v)) },
  draw(v, _t, kept) {
    const at = (q: Values): P => [180 - (q.r_12 * APART) / 2, 180 + (q.r_12 * APART) / 2], [a, b] = at(v), y = 62;
    const forces = (q: Values, c1: string, c2: string): string => { const f = push(q) * UN, [x1, x2] = at(q); return vector(x1, 118, -f, 0, c1) + vector(x2, 158, f, 0, c2); };
    let s = span(a, 26, b, 26, "") + text(173, 17, `${sym("r", "12")} = ${say(v.r_12, "cm")}`, "middle", "pp-on") + line(a, y, b, y, "pp-thin pp-dash") + line(a, y, a, 118, "pp-thin pp-dots") + line(b, y, b, 158, "pp-thin pp-dots");
    if (kept) s += forces(kept, "pp-thin pp-kept", "pp-thin pp-kept");
    s += forces(v, "pp-b pp-thick", "pp-a pp-thick") + dot(a, 118, 3, "pp-b pp-full") + dot(b, 158, 3, "pp-a pp-full") + charge(a, y, v.q_1) + charge(b, y, v.q_2);
    s += small(a, y + 28, signed(v.q_1, "nC"), "middle") + small(b, y + 28, signed(v.q_2, "nC"), "middle");
    return s + small(a, 138, `force on ${sym("q", "1")}`, "middle") + small(b, 178, `force on ${sym("q", "2")}`, "middle") + scale(12, 198, 20 * UN, "20 µN");
  },
  says(v) {
    const f = push(v), way = f > 0 ? "Charges of the same sign push each other apart." : "Charges of opposite signs pull each other together.";
    return `${way} ${Math.abs(v.q_1) === Math.abs(v.q_2) ? "The two forces are equally strong." : "The two forces are equally strong, although the charges are not."}${Math.abs(f) * UN < 3 ? " Here they are too small to draw on this scale." : ""}`;
  },
  handle: { at: (v) => [180 + (v.r_12 * APART) / 2, 26], drag: (x, _y, v) => ({ ...v, r_12: ((x - 180) * 2) / APART }) },
  guesses: [
    { ask: "Make only the first charge four times as large. Which of the two forces grows?", from: { q_1: 2, q_2: 6, r_12: 14 }, to: { q_1: 8, q_2: 6, r_12: 14 }, tell: "Both, and both to four times the size. The formula holds the product of the charges, and the two forces of a pair are always equal and opposite." },
    { ask: "Bring them to half the distance. How much stronger is the force?", from: { q_1: 6, q_2: 6, r_12: 20 }, to: { q_1: 6, q_2: 6, r_12: 10 }, tell: "Four times as strong. The distance is squared in the bottom line of the formula." },
    { ask: "Turn one positive charge into an equal negative one. Is the force weaker?", from: { q_1: 6, q_2: 6, r_12: 12 }, to: { q_1: 6, q_2: -6, r_12: 12 }, tell: "No, it is exactly as strong. Only the directions turn round: the push becomes a pull." },
  ],
};

// ---------- around one charge ----------
/** Field in N/C and potential in volts, for a charge in nanocoulombs and a distance in centimetres. */
export const fieldAt = (q: number, r: number): number => (KE * q * 1e-9) / (r / 100) ** 2;
export const potentialAt = (q: number, r: number): number => (KE * q * 1e-9) / (r / 100);
const CM = 13, NC = 0.008, OVER = 26; // drawing units for a centimetre, and for a newton per coulomb; how far above its point the arrow is drawn, clear of the charge
const around: Live = {
  id: "around-charge", entries: ["electric-field-point-charge", "potential-point-charge"], title: "Walk away from a charge", w: 360, h: 240, keeps: true, beyond: ["electric-field-point-charge"],
  caption: "A small charge and a point near it. The brown arrow is the electric field at that point, drawn a little above it. Along each ring the potential is the same, and from one ring to the next it changes by 100 volts; the innermost rings are left out. The bars show both values on fixed scales, positive to the right.",
  controls: [
    { s: "q", name: "charge", unit: "nC", min: -4, max: 4, step: 0.25, start: 3, gap: 0.5 },
    { s: "r", name: "distance from the charge", unit: "cm", min: 5, max: 20, step: 0.5, start: 10 },
  ],
  finds: { "electric-field-point-charge": (v) => fieldAt(v.q, v.r), "potential-point-charge": (v) => potentialAt(v.q, v.r) },
  draw(v, _t, kept) {
    const cx = 72, cy = 92, x = cx + v.r * CM, E = fieldAt(v.q, v.r), V = potentialAt(v.q, v.r), z = 214, kE = 128 / fieldAt(4, 5), kV = 128 / potentialAt(4, 5);
    let s = "";
    for (let k = 1; k < 20; k++) { const r = ((KE * Math.abs(v.q) * 1e-9) / (100 * k)) * 100; if (r * CM < 26) break; s += dot(cx, cy, r * CM, "pp-front"); }
    s = clip("rings", 0, 0, 360, 184, s) + line(cx, cy, x, cy, "pp-thin pp-dash");
    if (kept) s += dot(cx + kept.r * CM, cy, 5, "pp-line pp-kept") + vector(cx + kept.r * CM, cy - OVER, fieldAt(kept.q, kept.r) * NC, 0, "pp-thin pp-kept") + tick(z + kE * fieldAt(kept.q, kept.r), 202) + tick(z + kV * potentialAt(kept.q, kept.r), 224);
    s += line(x, cy, x, cy - OVER, "pp-thin pp-dots") + vector(x, cy - OVER, E * NC, 0, "pp-b pp-thick") + charge(cx, cy, v.q, 14) + dot(x, cy, 4, "pp-line pp-full") + text((cx + x) / 2, cy + 20, sym("r"), "middle", "pp-on") + text(x, cy - OVER - 9, sym("E"), "middle", "pp-on");
    s += line(0, 184, 360, 184, "pp-line") + line(z, 190, z, 236, "pp-line") + text(8, 207, `field ${sym("E")}`, "start", "pp-small") + text(8, 229, `potential ${sym("V")}`, "start", "pp-small");
    return s + bar(z, 202, kE * E, "pp-b") + bar(z, 224, kV * V, "pp-a");
  },
  says: (v) => `The field points ${v.q > 0 ? "away from the positive" : "towards the negative"} charge, and the potential is ${v.q > 0 ? "above" : "below"} zero. Twice as far out, the field would be a quarter of this, but the potential would still be half.${Math.abs(fieldAt(v.q, v.r)) * NC < 3 ? " Here the field is too weak to draw as an arrow." : ""}`,
  handle: { at: (v) => [72 + v.r * CM, 92], drag: (x, _y, v) => ({ ...v, r: (x - 72) / CM }) },
  guesses: [
    { ask: "Go to half the distance. Do the field and the potential grow alike?", from: { q: 2, r: 20 }, to: { q: 2, r: 10 }, tell: "No. The potential doubles, but the field becomes four times as strong. One goes with 1/r, the other with 1/r²." },
    { ask: "Double the charge and stand twice as far away. What stays the same?", from: { q: 1.5, r: 9 }, to: { q: 3, r: 18 }, tell: "The potential. The field drops to half, because the distance counts twice there." },
    { ask: "Change the sign of the charge. What happens at the point?", from: { q: 3, r: 8 }, to: { q: -3, r: 8 }, tell: "The field turns round, and the potential goes from above zero to equally far below it. The sizes stay the same." },
  ],
};

// ---------- two charges and a point ----------
type Pair = "field" | "force";
/** Fields at P in N/C (positive: away from the charges) and potentials in volts: of the first charge, of the second, and together. */
export function pair({ q_1, r_1, q_2, r_2 }: Values): { E: number[]; V: number[] } {
  const e = [fieldAt(q_1, r_1), fieldAt(q_2, r_2)], u = [potentialAt(q_1, r_1), potentialAt(q_2, r_2)];
  return { E: [...e, e[0] + e[1]], V: [...u, u[0] + u[1]] };
}
export const forceOn = (v: Values): number[] => pair(v).E.map((E) => E * v.Q * 1e-9 * 1e6); // in micronewtons
const twoCharges = (kind: Pair): Live => {
  const force = kind === "force", px = 270, k = 12, eMax = pair({ q_1: 8, r_1: 6, q_2: 8, r_2: 12 }), kE = 76 / eMax.E[2], kV = 76 / eMax.V[2], kF = 140 / forceOn({ q_1: 8, r_1: 6, q_2: 8, r_2: 12, Q: 4 })[2];
  const guesses: Guess[] = force ? [
    { ask: "The two forces on Q just cancel. Turn Q from positive to negative: is there now a force on it?", from: { Q: 3, q_1: 2, r_1: 6, q_2: -8, r_2: 12 }, to: { Q: -3, q_1: 2, r_1: 6, q_2: -8, r_2: 12 }, tell: "No. Both forces turn round, so they still cancel. Whether the total is zero depends only on the source charges and their distances." },
    { ask: "Make the weak second charge strong and negative. Does the push of the first one change?", from: { Q: 3, q_1: 6, r_1: 8, q_2: 0.5, r_2: 12 }, to: { Q: 3, q_1: 6, r_1: 8, q_2: -8, r_2: 12 }, tell: "No, it stays as it was. Each charge acts as if the other were not there, and the total is the sum." },
  ] : [
    { ask: "Turn the second charge from +8 to −8 nC, so that the potential at P becomes zero. Is the field zero too?", from: { q_1: 4, r_1: 6, q_2: 8, r_2: 12 }, to: { q_1: 4, r_1: 6, q_2: -8, r_2: 12 }, tell: "No, about 5000 N/C is left. The more distant charge makes up for its distance in the potential, but not in the field, where the distance is squared." },
    { ask: "Do the same with a first charge of only 2 nC. What cancels now?", from: { q_1: 2, r_1: 6, q_2: 8, r_2: 12 }, to: { q_1: 2, r_1: 6, q_2: -8, r_2: 12 }, tell: "The field does, but not the potential, which is −300 V. No field at a point does not mean no potential there." },
  ];
  return {
    id: force ? "two-forces" : "two-fields", entries: force ? ["electric-force-superposition"] : ["electric-field-superposition", "potential-several-charges"], title: force ? "Balance the forces on a charge" : "Make them cancel at one point", w: 360, h: 206,
    ...(force ? { unit: "uN" } : { beyond: ["potential-several-charges"] }),
    caption: force ? "Two source charges on one line with a charge Q; all three are held in place. The brown arrow is the total electric force on Q (left out where it is too weak to draw). Below: the force of each source charge and their sum, on one scale, positive to the right." : "Two charges and a point P, all on one line. The brown arrow at P is the total electric field there (left out where it is too weak to draw). Below: what each charge adds at P, and the sum. Fields point left or right; potentials have no direction, only a sign (positive to the right). Each side has its own fixed scale.",
    controls: [
      ...(force ? [{ s: "Q", name: "charge that feels the force", unit: "nC", min: -4, max: 4, step: 0.5, start: 3, gap: 0.5 }] : []),
      { s: "q_1", name: "first charge", unit: "nC", min: -8, max: 8, step: 0.5, start: 4, gap: 0.5 },
      { s: "q_2", name: "second charge", unit: "nC", min: -8, max: 8, step: 0.5, start: force ? -6 : 6, gap: 0.5 },
      { s: "r_1", name: "distance of the first charge", unit: "cm", min: 6, max: 10, step: 0.5, start: 7, more: force },
      { s: "r_2", name: "distance of the second charge", unit: "cm", min: 12, max: 20, step: 0.5, start: 14, more: force },
    ],
    finds: force ? { "electric-force-superposition": (v) => forceOn(v)[2] } : { "electric-field-superposition": (v) => pair(v).E[2], "potential-several-charges": (v) => pair(v).V[2] },
    draw(v) {
      const y = 40, x1 = px - v.r_1 * k, x2 = px - v.r_2 * k, { E, V } = pair(v), F = force ? forceOn(v) : [], top = force ? F[2] * kF * (76 / 140) : E[2] * kE;
      let s = line(x2, y, px, y, "pp-thin pp-dash") + charge(x1, y, v.q_1) + charge(x2, y, v.q_2) + (force ? charge(px, y, v.Q) : dot(px, y, 4, "pp-line pp-full"));
      s += text(x1 - 22, y + 18, sym("q", "1"), "middle", "pp-on") + text(x2 - 22, y + 18, sym("q", "2"), "middle", "pp-on") + text(px + 22, y + 5, force ? sym("Q") : "P", "middle", "pp-on") + vector(px, y - 22, top, 0, "pp-b pp-thick");
      const row = (x: number, d: number, label: string): string => line(x, d, px, d, "pp-line") + line(x, d - 4, x, d + 4, "pp-line") + line(px, d - 4, px, d + 4, "pp-line") + small((x + px) / 2, d + 5, label, "middle");
      s += row(x1, 64, sym("r", "1")) + row(x2, 84, sym("r", "2")) + line(0, 98, 360, 98, "pp-line");
      const col = (z: number, name: string, xs: number[], kk: number, c: string): string => text(z, 115, name, "middle", "pp-small") + line(z, 122, z, 200, "pp-line") + xs.map((q, i) => bar(z, [134, 156, 184][i], q * kk, i < 2 ? "pp-thin" : c, 11)).join("");
      s += [sym("q", "1"), sym("q", "2"), "sum"].map((q, i) => text(6, [139, 161, 189][i], q, "start", "pp-small")).join("") + line(6, 170, 354, 170, "pp-thin");
      return s + (force ? col(200, "force on Q", F, kF, "pp-b") : col(112, "field at P", E, kE, "pp-b") + col(280, "potential at P", V, kV, "pp-a"));
    },
    says(v) {
      const { E, V } = pair(v), big = Math.max(...E.slice(0, 2).map(Math.abs));
      const none = Math.abs(E[2]) < 1e-9 * big, few = Math.abs(E[2]) < 0.01 * big, even = Math.abs(Math.abs(E[0] / E[1]) - 1), dV = Math.abs(V[2]) / Math.max(Math.abs(V[0]), Math.abs(V[1]));
      if (force) return none ? "The two forces cancel, so nothing pushes Q here, whatever its own charge is." : few ? "The two forces almost cancel, so hardly anything pushes Q here, whatever its own charge is." : `${even < 0.005 ? `Both charges act on Q ${even < 1e-9 ? "" : "almost "}equally hard.` : `The ${Math.abs(E[0]) > Math.abs(E[1]) ? "nearer" : "more distant"} charge acts on Q more strongly.`} The total pushes Q ${E[2] * v.Q > 0 ? "away from" : "towards"} the source charges.`;
      if (few) return `The two fields ${none ? "" : "almost "}cancel, but the two potentials do not: distance counts once in a potential and twice in a field.`;
      if (dV < 0.01) return `The two potentials ${dV < 1e-9 ? "" : "almost "}cancel, but the two fields do not: distance counts once in a potential and twice in a field.`;
      return `The field at P points ${E[2] > 0 ? "away from" : "towards"} the charges. The second charge is ${say(v.r_2 / v.r_1, "", 2)} times as far away, which cuts its potential at P by that factor, but its field by ${say((v.r_2 / v.r_1) ** 2, "", 2)}.`;
    },
    guesses,
  };
};

// ---------- near to a charged shape and far from it ----------
type Shape = "disk" | "segment";
/** The field in N/C at a distance z in cm, of the shape itself, of an endless one, and of a point with the same charge. */
export function shapeField(kind: Shape, v: Values, z = v.z): { E: number; endless: number; point: number } {
  const m = z / 100;
  if (kind === "disk") { const s = v.sigma * 1e-9, R = v.R / 100; return { E: (s / (2 * EPS0)) * (1 - m / Math.hypot(R, m)), endless: s / (2 * EPS0), point: (KE * s * Math.PI * R * R) / (m * m) }; }
  const q = v.lambda * 1e-9, L = v.L / 100;
  return { E: (KE * q * L) / (m * Math.hypot(m, L / 2)), endless: (2 * KE * q) / m, point: (KE * q * L) / (m * m) };
}
const nearFar = (kind: Shape): Live => {
  const disk = kind === "disk", x0 = 30, k = 5, base = 222, most = disk ? 50e-9 / (2 * EPS0) : 9000, up = 84 / most, size = (v: Values): number => (disk ? v.R : v.L / 2), what = disk ? "sheet" : "wire", start: Values = disk ? { sigma: 40, R: 8, z: 6 } : { lambda: 15, L: 16, z: 10 };
  return {
    id: disk ? "charged-disk" : "charged-segment", entries: [disk ? "electric-field-disk" : "electric-field-finite-line"], title: disk ? "Step back from a charged disk" : "Step back from a charged rod", w: 360, h: 240,
    caption: `Above: ${disk ? "a thin, evenly charged disk seen from the side" : "a thin, evenly charged straight rod"}, and a point straight out from its middle, both to one scale. The arrow is the field there; a weak one is too short to draw. Below: the size of the field at every distance, on the same scale from left to right. Dashed: the field of an endless ${what} with ${disk ? "this charge on each square metre" : "this charge on each metre"}. Dotted: the field if the whole charge sat at one point. Very near the ${disk ? "disk" : "rod"}, curves may leave the graph.`,
    controls: [
      { s: "z", name: `distance from the ${disk ? "disk" : "rod"}`, unit: "cm", min: disk ? 0 : 4, max: 50, step: 0.5, start: start.z },
      disk ? { s: "R", name: "radius of the disk", unit: "cm", min: 1, max: 12, step: 0.5, start: start.R } : { s: "L", name: "length of the rod", unit: "cm", min: 2, max: 24, step: 1, start: start.L },
      disk ? { s: "sigma", name: "charge on each square metre", unit: "nC/m^2", min: 5, max: 50, step: 1, start: start.sigma } : { s: "lambda", name: "charge on each metre", unit: "nC/m", min: 2, max: 20, step: 1, start: start.lambda },
    ],
    finds: { [disk ? "electric-field-disk" : "electric-field-finite-line"]: (v) => shapeField(kind, v).E },
    draw(v) {
      const cy = 68, x = x0 + v.z * k, h = size(v) * k, { E } = shapeField(kind, v), at = (f: "E" | "endless" | "point") => (q: number): number => base - up * Math.min(1e6, shapeField(kind, v, Math.max(0.05, (q - x0) / k))[f]);
      let s = line(x0, cy, x, cy, "pp-thin pp-dash") + line(x0, cy - h, x0, cy + h, "pp-ground");
      for (const y of range(-1, 1, Math.max(2, 2 * Math.round(h / 13)))) s += mark(x0 - 10, cy + y * (h - 2), 1, 3);
      s += vector(x, cy, E * up * 0.8, 0, "pp-b pp-thick") + dot(x, cy, 4, "pp-line pp-full") + (v.z * k > 26 ? text((x0 + x) / 2, cy + 18, sym("z"), "middle", "pp-on") : "") + line(x, cy + 6, x, base, "pp-thin pp-dots");
      s += axes(x0, base, 322, 88, "", "") + text(8, base - 78, sym("E")) + small(350, base + 14, "distance", "end");
      s += clip("graph", x0, base - 88, 322, 88, curve(x0, x0 + 310, at("point"), "pp-line pp-dots", 300) + curve(x0, x0 + 310, at("endless"), "pp-c pp-dash", 300) + curve(x0, x0 + 310, at("E"), "pp-a", 300));
      return s + dot(x, base - E * up, 5, "pp-a pp-full") + small(350, 18, `dashed: endless ${what}`, "end") + small(350, 34, "dotted: all at one point", "end");
    },
    says(v) {
      const { E, endless, point } = shapeField(kind, v), near = E / endless;
      const a = `The field is ${share(near * 100, 3)} of that of an endless ${what}`;
      return v.z > 3 * size(v) ? `${a}. From this far away it looks almost like a point: a point with the same charge would give only ${say((point / E - 1) * 100, "", 2)}% more.` : near > 0.9 ? `${a}. From this close, the ${disk ? "edge matters" : "ends matter"} little.` : `${a}. This is in between: too far to look endless, too near to look like a point.`;
    },
    handle: { at: (v) => [x0 + v.z * k, 68], drag: (x, _y, v) => ({ ...v, z: (x - x0) / k }) },
    guesses: disk ? [
      { ask: "Stand close to the disk and double its radius. Is the field much stronger?", from: { sigma: 40, R: 6, z: 1 }, to: { sigma: 40, R: 12, z: 1 }, tell: "No, only a tenth stronger, although the disk holds four times the charge. The new charge lies far out to the side, where most of its field points sideways, and that cancels." },
      { ask: "Now do the same from far away. How much stronger does the field get?", from: { sigma: 50, R: 6, z: 50 }, to: { sigma: 50, R: 12, z: 50 }, tell: "Nearly four times. From far away only the total charge counts, and twice the radius means four times the area." },
      { ask: "Close to a large disk, go to twice the distance. Does the field fall to a quarter?", from: { sigma: 40, R: 12, z: 1 }, to: { sigma: 40, R: 12, z: 2 }, tell: "No, it falls by less than a tenth. Close to a wide sheet the field hardly depends on the distance." },
    ] : [
      { ask: "Stand close to the rod and make it twice as long. Is the field twice as strong?", from: { lambda: 15, L: 12, z: 4 }, to: { lambda: 15, L: 24, z: 4 }, tell: "No, only 14% stronger. The new charge is far away at the ends, and most of its field points along the rod, where the two ends cancel." },
      { ask: "Now do the same from far away. What happens to the field?", from: { lambda: 20, L: 12, z: 50 }, to: { lambda: 20, L: 24, z: 50 }, tell: "It almost doubles. From far away the rod looks like a point, and only its total charge counts." },
    ],
  };
};

// ---------- inside a charged ball ----------
/** Field in N/C inside a ball with rho_0 in µC/m³, at r in centimetres. */
export const inside = ({ rho_0, r }: Values): number => (((rho_0 * 1e-6 * 4) / 3) * Math.PI * (r / 100) ** 3 * KE) / Math.max(1e-9, r / 100) ** 2;
const BALL = 10; // its radius in centimetres
const ball: Live = {
  id: "inside-ball", entries: ["electric-field-inside-sphere"], title: "Go down to the middle of a charged ball", w: 360, h: 240, keeps: true,
  caption: "A ball with a radius of 10 cm, cut through the middle. It is evenly filled with positive charge. The brown arrow is the field at your point, which stays inside the ball; near the centre it is too short to draw. Darker: the charge that is nearer to the centre than you are. The lower bars are shares of the values at the surface.",
  controls: [
    { s: "r", name: "distance from the centre", unit: "cm", min: 0, max: BALL, step: 0.1, start: 6 },
    { s: "rho_0", name: "charge in each cubic metre", unit: "uC/m^3", min: 0.2, max: 2, step: 0.1, start: 1 },
  ],
  finds: { "electric-field-inside-sphere": inside },
  draw(v, _t, kept) {
    const cx = 100, cy = 92, k = 8.4, x = cx + v.r * k, E = inside(v), z = 176, w = 176, share = v.r / BALL, gap = 27 / Math.cbrt(v.rho_0 / 0.6);
    let s = dot(cx, cy, BALL * k, "pp-block"), marks = "";
    s += `<circle cx="${cx}" cy="${cy}" r="${n(v.r * k)}" class="pp-area"/>`;
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) if (Math.hypot(i * gap, j * gap) < BALL * k - 10) marks += mark(cx + i * gap, cy + j * gap, 1, 3);
    s += marks;
    if (kept) s += vector(cx + kept.r * k, cy, inside(kept) * 0.017, 0, "pp-thin pp-kept") + tick(z + w * (kept.r / BALL) ** 3, 200) + tick(z + w * (kept.r / BALL), 224);
    s += dot(cx, cy, v.r * k, "pp-a") + vector(x, cy, E * 0.017, 0, "pp-b pp-thick") + dot(cx, cy, 2.5, "pp-line pp-full") + dot(x, cy, 4, "pp-line pp-full") + (E * 0.017 > 14 ? text(x + E * 0.017 + 14, cy + 5, sym("E", "in"), "middle", "pp-on") : "");
    const row = (y: number, name: string, q: number, c: string): string => text(8, y + 5, name, "start", "pp-small") + bar(z, y, w * q, c) + line(z + w, y - 9, z + w, y + 9, "pp-line");
    return s + line(z, 190, z, 234, "pp-line") + row(200, "charge nearer the centre", share ** 3, "pp-a") + row(224, "field", share, "pp-b") + small(z + w, 184, "at the surface", "end");
  },
  says(v) {
    if (v.r < 1e-9) return "At the centre the field is zero: the fields of the charge on all sides cancel.";
    if (v.r > BALL - 1e-9) return "At the surface all the charge is nearer to the centre than you are. Here the field is at its largest; further out it falls again.";
    return `${first(share((v.r / BALL) ** 3 * 100))} of the charge is nearer to the centre than this point, and only that part counts. The fields of the shell outside cancel.`;
  },
  handle: { at: (v) => [100 + v.r * 8.4, 92], drag: (x, _y, v) => ({ ...v, r: (x - 100) / 8.4 }) },
  guesses: [
    { ask: "Go from the surface halfway to the centre. Does the field get stronger, as it would near a point charge?", from: { r: 10, rho_0: 1 }, to: { r: 5, rho_0: 1 }, tell: "No, it falls to half. You are twice as close, which alone would make it four times as strong, but only an eighth of the charge still counts." },
    { ask: "How strong is the field right at the centre?", from: { r: 5, rho_0: 1.5 }, to: { r: 0, rho_0: 1.5 }, tell: "Zero, however much charge the ball holds. All directions are alike there, so there is no way for the field to point." },
  ],
};

// ---------- a dipole that is turned ----------
/** Torque in µN·m for a dipole moment in nC·m and a field in kV/m. */
export const torque = ({ p, E, theta }: Values): number => p * E * Math.sin(theta * DEG);
const ROD = 62;
const turning: Live = {
  id: "turning-dipole", entries: ["dipole-torque-electric"], title: "Hold a dipole in a field", w: 360, h: 236, unit: "uN*m", keeps: true,
  caption: "A plus and a minus charge of the same size, joined by a rod (blue arrow: the dipole moment p, from minus to plus), in a field E that is the same everywhere. The brown arrows are the electric forces on the two charges; the distance between the charges stays the same here. The green line is the lever: the distance between the lines along which the forces act. The torque is one force times this lever.",
  controls: [
    { s: "theta", name: "angle between the dipole and the field", unit: "deg", min: 0, max: 180, step: 1, start: 50 },
    { s: "E", name: "electric field", unit: "kV/m", min: 4, max: 20, step: 0.5, start: 12 },
    { s: "p", name: "dipole moment", unit: "nC*m", min: 2, max: 10, step: 0.5, start: 7 },
  ],
  finds: { "dipole-torque-electric": torque },
  draw(v, _t, kept) {
    const cx = 180, cy = 98, a = v.theta * DEG, x = ROD * Math.cos(a), y = -ROD * Math.sin(a), F = v.p * v.E * 0.46, z = 90, w = 250 / 200, pSide = a < Math.PI / 2 ? 13 : -13; // the name p keeps clear of the forces and of the angle
    let s = "";
    for (const q of [14, 182]) s += arrow(8, q, 326, q, "pp-thin", 8);
    s += text(341, 187, sym("E")) + line(20, cy + y, 340, cy + y, "pp-thin pp-dots") + line(20, cy - y, 340, cy - y, "pp-thin pp-dots");
    if (Math.abs(y) > 2) s += line(26, cy + y, 26, cy - y, "pp-c pp-thick") + small(34, cy + 5, "lever");
    if (kept) { const b = kept.theta * DEG; s += line(cx - ROD * Math.cos(b), cy + ROD * Math.sin(b), cx + ROD * Math.cos(b), cy - ROD * Math.sin(b), "pp-thin pp-kept") + tick(z + w * torque(kept), 214); }
    s += arrow(cx - x, cy - y, cx + x * 0.8, cy + y * 0.8, "pp-a pp-thick", 11) + (a > 0.04 ? arc(cx, cy, 24, 0, a, "pp-line") + line(cx, cy, cx + 34, cy, "pp-thin") : "") + (a > 0.5 ? text(cx + 38 * Math.cos(a / 2), cy - 38 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") : "") + text(cx - x * (a < Math.PI / 2 ? 0.3 : 0.6) - pSide * Math.sin(a), cy - y * (a < Math.PI / 2 ? 0.3 : 0.6) - pSide * Math.cos(a) + 5, sym("p"), "middle", "pp-on");
    s += vector(cx + x, cy + y, F + 12, 0, "pp-b pp-thick") + vector(cx - x, cy - y, -F - 12, 0, "pp-b pp-thick") + charge(cx + x, cy + y, 1) + charge(cx - x, cy - y, -1);
    return s + text(8, 219, "torque", "start", "pp-small") + line(z, 204, z, 224, "pp-line") + bar(z, 214, w * torque(v), "pp-a") + line(z + 250, 204, z + 250, 224, "pp-line") + small(z + 250, 234, say(200, "uN*m"), "end");
  },
  says(v) {
    if (v.theta < 1e-9) return "It is lined up with the field. The two forces pull straight apart, so nothing turns it.";
    if (v.theta > 180 - 1e-9) return "It points against the field. The forces have no lever, so nothing turns it, but any small tilt would make it swing right round.";
    return `The two forces are equal and opposite, so they do not move the dipole along. They turn it towards the field, with ${share(Math.sin(v.theta * DEG) * 100)} of the largest torque that this field can give this dipole.`;
  },
  handle: { at: (v) => [180 + 34 * Math.cos(v.theta * DEG), 98 - 34 * Math.sin(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: Math.min(180, Math.max(0, y > 98 ? (x > 180 ? 0 : 180) : Math.atan2(98 - y, x - 180) / DEG)) }) },
  guesses: [
    { ask: "Turn it from 90° to 180°, straight against the field. Is the torque now at its largest?", from: { theta: 90, E: 12, p: 7 }, to: { theta: 180, E: 12, p: 7 }, tell: "No, it is gone. The forces are as strong as before, but they act along one line, so they have no lever." },
    { ask: "Which is turned harder: a dipole at 30° or one at 150° to the field?", from: { theta: 30, E: 12, p: 7 }, to: { theta: 150, E: 12, p: 7 }, tell: "They are turned equally hard. The lever has the same length at both angles, so the torque is the same." },
  ],
};

// ---------- flux through a surface ----------
export const flux = ({ E, A, theta }: Values): number => E * A * Math.cos(theta * DEG); // N·m²/C
const METRE = 34;
const fluxes: Live = {
  id: "flux", entries: ["electric-flux"], title: "Catch the field", w: 360, h: 206,
  caption: "The same square surface twice. Left: seen from its edge, with field lines passing it. A is the direction at right angles to the surface. Right: what the field sees, looking along the lines, which now show as dots. A stronger field is drawn with more lines, so the number of dots inside the outline stands for the flux: roughly one for every 2 N·m²/C; for a small surface the count is coarse.",
  controls: [
    { s: "theta", name: "angle between the field and A", unit: "deg", min: 0, max: 180, step: 1, start: 30 },
    { s: "E", name: "electric field", unit: "N/C", min: 4, max: 20, step: 0.5, start: 10 },
    { s: "A", name: "area of the surface", unit: "m^2", min: 1, max: 8, step: 0.1, start: 6 },
  ],
  finds: { "electric-flux": flux },
  draw(v) {
    const cy = 96, half = (Math.sqrt(v.A) * METRE) / 2, a = v.theta * DEG, c = Math.cos(a), hx = half * Math.sin(a), hy = half * c, L = 88, R = 268, gap = METRE / Math.sqrt(v.E / 2), rows = range(-9, 9, 18).map((i) => i + 0.5);
    let lines = "", dots = "";
    for (const i of rows) {
      const y = cy + i * gap, inside = Math.abs(i * gap) < Math.abs(hy);
      if (Math.abs(i * gap) > 78) continue;
      lines += arrow(4, y, 162, y, inside ? "pp-b" : "pp-thin", 7);
      for (const j of rows) if (Math.abs(j * gap) < 78) dots += inside && Math.abs(j * gap) < half ? dot(R + j * gap, y, 2.6, "pp-b pp-full") : dot(R + j * gap, y, 1.6, "pp-thin pp-full");
    }
    let s = lines + line(L - hx, cy - hy, L + hx, cy + hy, "pp-ground") + arrow(L, cy, L + 60 * c, cy - 60 * Math.sin(a), "pp-a pp-thick", 11) + (a > 0.04 ? arc(L, cy, 24, 0, a, "pp-line") : "") + (a > 0.5 ? text(L + 36 * Math.cos(a / 2), cy - 36 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") : "");
    s += text(L + 78 * c, cy - 78 * Math.sin(a) + 5, sym("A"), "middle", "pp-on") + text(173, 20, sym("E"), "middle", "pp-on") + dots + line(184, 8, 184, 198, "pp-thin");
    s += `<rect x="${n(R - half)}" y="${n(cy - Math.abs(hy))}" width="${n(2 * half)}" height="${n(2 * Math.abs(hy))}" class="pp-area-b"/><rect x="${n(R - half)}" y="${n(cy - Math.abs(hy))}" width="${n(2 * half)}" height="${n(2 * Math.abs(hy))}" class="pp-frame"/>`;
    return s + small(L, 198, "from the side", "middle") + small(R, 198, "along the field", "middle");
  },
  says(v) {
    const c = Math.cos(v.theta * DEG);
    if (Math.abs(c) < 1e-9) return "The field runs along the surface, so none of it goes through.";
    return `The field sees ${say(Math.abs(c) * v.A, "m^2", 2)} of surface. ` + (c > 0 ? "It comes out on the side that A points to, so the flux is positive." : "It goes in on the side that A points to, so the flux is negative.");
  },
  handle: { at: (v) => [88 + 60 * Math.cos(v.theta * DEG), 96 - 60 * Math.sin(v.theta * DEG)], drag: (x, y, v) => ({ ...v, theta: y > 96 ? (x > 88 ? 0 : 180) : Math.atan2(96 - y, x - 88) / DEG }) },
  guesses: [
    { ask: "Tilt the surface from facing the field to 60°. How much of the flux is left?", from: { theta: 0, E: 8, A: 4 }, to: { theta: 60, E: 8, A: 4 }, tell: "Half. At 30° it would still be 87%: a small tilt costs little, a large one a lot, as the cosine does." },
    { ask: "Turn it from 60° to 120°. What changes?", from: { theta: 60, E: 10, A: 6 }, to: { theta: 120, E: 10, A: 6 }, tell: "Only the sign. Equally many lines go through, but they now go in on the side that A points to." },
    { ask: "Double the area in a field half as strong. What happens to the flux?", from: { theta: 30, E: 16, A: 4 }, to: { theta: 30, E: 8, A: 8 }, tell: "Nothing. The lines are half as dense, but the surface catches them over twice the area." },
  ],
};

// ---------- voltage across a gap ----------
/** Kilovolts for a field in MV/m across a gap in centimetres. */
export const across = ({ E, d }: Values): number => E * 10 * d;
const gap: Live = {
  id: "voltage-gap", entries: ["potential-uniform-field"], title: "Pull two charged plates apart", w: 360, h: 240, unit: "kV", keeps: true,
  caption: "Two charged plates seen from the side. The brown arrows are the field, drawn closer together where it is stronger. Along each dashed line the potential is the same, and from one to the next it falls by 10 kV. Below: how the potential falls on the way across. The plates must be much wider than the gap, so only a piece of them is drawn.",
  controls: [
    { s: "d", name: "distance between the plates", unit: "cm", min: 0.5, max: 5, step: 0.1, start: 2.5 },
    { s: "E", name: "electric field", unit: "MV/m", min: 0.5, max: 3, step: 0.1, start: 1.5 },
  ],
  finds: { "potential-uniform-field": across },
  draw(v, _t, kept) {
    const a = 40, k = 58, b = a + v.d * k, V = across(v), base = 222, up = 84 / 150, sep = 32 / v.E;
    let s = box(a - 9, 8, 9, 112) + box(b, 8, 9, 112);
    for (let y = 0; y < 52; y += sep) for (const q of y ? [64 - y, 64 + y] : [64]) s += arrow(a + 1, q, b - 1, q, "pp-b", 7);
    for (const y of [20, 42, 86, 108]) s += mark(a - 17, y, 1) + mark(b + 17, y, -1);
    for (let q = V - 10; q > 0.5; q -= 10) { const x = b - (q / V) * v.d * k; s += line(x, 6, x, 122, "pp-a pp-dash") + dot(x, base - q * up, 2.5, "pp-a pp-full"); }
    if (kept) s += line(a, base - across(kept) * up, a + kept.d * k, base, "pp-thin pp-kept") + line(a + kept.d * k, 8, a + kept.d * k, 120, "pp-thin pp-kept");
    s += axes(a, base, 312, 92, "", "") + line(a, base - V * up, b, base, "pp-a") + dot(a, base - V * up, 4, "pp-a pp-full");
    return s + small(a - 6, base - 150 * up + 5, "150", "end") + line(a - 4, base - 150 * up, a, base - 150 * up, "pp-line") + small(a - 6, base - 50 * up + 5, "50", "end") + line(a - 4, base - 50 * up, a, base - 50 * up, "pp-line") + small(a + 8, base - 88, "potential in kV") + small(a - 6, base + 5, "0", "end");
  },
  says: (v) => `Every centimetre of the gap adds ${say(v.E * 10, "kV")}. ` + (v.E > 2.85 ? "This is about the strongest field that dry air can stand before it sparks." : `Dry air could stand up to about ${say(3 / v.E, "", 2)} times this field, whatever the voltage is.`),
  handle: { at: (v) => [44.5 + v.d * 58, 64], drag: (x, _y, v) => ({ ...v, d: (x - 44.5) / 58 }) },
  guesses: [
    { ask: "Pull the charged plates apart without adding any charge. What happens to the voltage?", from: { d: 1.5, E: 2 }, to: { d: 3, E: 2 }, tell: "It doubles with the distance. The field of wide plates depends only on their charge, so it stays the same, and it now acts over twice the distance." },
    { ask: "Dry air sparks at about 3 MV/m. Is 15 kV safe across half a centimetre?", from: { d: 2.5, E: 0.6 }, to: { d: 0.5, E: 3 }, tell: "No, it is right at the limit. The voltage is the same 15 kV as across 2.5 cm, but the field is five times as strong." },
  ],
};

// ---------- the energy of two charges, as a slope ----------
/** Microjoules, for charges in nanocoulombs and a distance in centimetres. */
export const pairEnergy = ({ q, Q, r }: Values, at = r): number => (KE * q * Q * 1e-18 * 1e6) / (at / 100);
const HX = 26, HK = 8, HU = 20, HY = 116;
const slope: Live = {
  id: "energy-slope", entries: ["electric-potential-energy"], title: "Uphill or into a pit", w: 360, h: 232, unit: "uJ", keeps: true,
  caption: "The charge q stays at the left. The height of the curve is the potential energy that the pair has with Q at that distance; the grey level is zero, which it would reach very far away. The arrow is the electric force on Q: it always points down the slope, and it is strong where the slope is steep; a weak one is too short to draw. Close to q the curve leaves the drawing.",
  controls: [
    { s: "r", name: "distance between the charges", unit: "cm", min: 8, max: 40, step: 0.5, start: 15 },
    { s: "q", name: "charge that stays", unit: "nC", min: -6, max: 6, step: 0.5, start: 5, gap: 1 },
    { s: "Q", name: "charge that is moved", unit: "nC", min: -6, max: 6, step: 0.5, start: 3, gap: 1 },
  ],
  finds: { "electric-potential-energy": (v) => pairEnergy(v) },
  draw(v, _t, kept) {
    const x = HX + v.r * HK, U = pairEnergy(v), y = HY - U * HU, F = U / (v.r / 100), hill = (q: Values, c: string): string => clip(c === "pp-a" ? "hill" : "hill2", 0, 4, 360, 224, curve(HX + 12, 356, (p) => HY - Math.max(-50, Math.min(50, pairEnergy(q, (p - HX) / HK))) * HU, c, 260));
    let s = line(8, HY, 352, HY, "pp-thin");
    if (kept) s += hill(kept, "pp-thin pp-kept") + dot(HX + kept.r * HK, HY - pairEnergy(kept) * HU, 7, "pp-line pp-kept");
    s += hill(v, "pp-a") + line(x, HY, x, y, "pp-c pp-thick") + vector(x + Math.sign(F) * 10, y, F * 1.6, 0, "pp-b pp-thick") + charge(HX, HY, v.q, 13) + charge(x, y, v.Q, 10);
    s += text(HX, HY + 32, sym("q"), "middle", "pp-on") + text(x, U > 0 ? y - 16 : y + 26, sym("Q"), "middle", "pp-on") + (Math.abs(y - HY) > 18 ? text(x - 14, (y + HY) / 2 + 5, sym("U"), "middle", "pp-on") : "");
    return s + scale(312, 222, 5 * HK, "5 cm") + small(8, U > 0 ? 226 : 18, U > 0 ? "same signs: a hill" : "opposite signs: a pit");
  },
  says(v) {
    const U = say(Math.abs(pairEnergy(v)), "uJ", 2);
    return v.q * v.Q > 0 ? `Let go from rest, Q would slide away down the hill and in the end turn all ${U} into energy of motion.` : `The energy is below zero: it would take ${U} of work to pull Q out of the pit, very far away from q.`;
  },
  handle: { at: (v) => [HX + v.r * HK, HY], drag: (x, _y, v) => ({ ...v, r: (x - HX) / HK }) },
  guesses: [
    { ask: "Push the charges to half the distance. The force becomes four times as strong. And the energy?", from: { r: 24, q: 5, Q: 4 }, to: { r: 12, q: 5, Q: 4 }, tell: "Only twice as large. The energy goes with 1/r, not 1/r²." },
    { ask: "Change the sign of Q. How does the landscape change?", from: { r: 12, q: 5, Q: 4 }, to: { r: 12, q: 5, Q: -4 }, tell: "The hill turns into a pit of the same depth, and the force turns round. Now Q falls towards q." },
    { ask: "Change the signs of both charges. What happens?", from: { r: 12, q: 5, Q: 4 }, to: { r: 12, q: -5, Q: -4 }, tell: "Nothing changes. Only the product of the charges counts, and two minus signs make a plus." },
  ],
};

// ---------- the potential round a dipole ----------
/** Volts, for a dipole moment in nC·m and a distance in centimetres, far from the dipole. */
export const dipoleV = ({ p, theta, r }: Values): number => (KE * p * 1e-9 * Math.cos(theta * DEG)) / (r / 100) ** 2;
const DX = 180, DY = 192, DK = 4.1, LEVELS = [25, 50, 100, 200, 400];
const dipoleMap: Live = {
  id: "dipole-map", entries: ["potential-dipole"], title: "Walk round a dipole", w: 360, h: 236,
  caption: "A tiny dipole, a plus and a minus charge very close together, at the bottom in the middle. Its moment p points right, towards the plus. Along each line the potential is the same: 25, 50, 100, 200 and 400 volts from the outside in, positive on the right (brown) and negative on the left (blue, dashed); very small loops are left out. The dipole is drawn larger than it is; the formula holds only far away from it.",
  controls: [
    { s: "theta", name: "direction of the point, from p", unit: "deg", min: 0, max: 180, step: 1, start: 40 },
    { s: "r", name: "distance from the dipole", unit: "cm", min: 10, max: 40, step: 0.5, start: 24 },
    { s: "p", name: "dipole moment", unit: "nC*m", min: 0.1, max: 1, step: 0.05, start: 0.6 },
  ],
  finds: { "potential-dipole": dipoleV },
  draw(v) {
    const a = v.theta * DEG, x = DX + v.r * DK * Math.cos(a), y = DY - v.r * DK * Math.sin(a), far = (V: number, u: number): number => Math.sqrt((KE * v.p * 1e-9 * Math.cos(u)) / V) * 100 * DK;
    const spots: P[] = a > 0.5 ? [[DX + 38 * Math.cos(a / 2), DY - 38 * Math.sin(a / 2)]] : []; // where other names stand
    let s = "", names = "";
    for (const V of LEVELS) {
      if (far(V, 0) < 30) continue;
      for (const q of [1, -1]) s += path(range(0, 90 * DEG, 60).map((u): P => { const d = far(V, Math.min(u, 89.999 * DEG)); return [DX + q * d * Math.cos(u), DY - d * Math.sin(u)]; }), q > 0 ? "pp-b" : "pp-a pp-dash");
      if (V === 25 || V === 100) { const u = 52 * DEG, d = far(V, u); if (d > 44 && d < 180) for (const q of [1, -1]) { spots.push([DX + q * d * Math.cos(u), DY - d * Math.sin(u)]); names += small(DX + q * d * Math.cos(u), DY - d * Math.sin(u) + 5, `${q < 0 ? "−" : ""}${V} V`, "middle"); } }
    }
    const places = ([[0.72, -12], [0.72, 12], [0.5, -12], [0.5, 12], [0.86, -12], [0.86, 12]] as P[]).map(([f, q]): P => [DX + (x - DX) * f + q * Math.sin(a), DY + (y - DY) * f + q * Math.cos(a)]);
    const [rx, ry] = places.find(([c, e]) => spots.every(([g, h]) => Math.abs(c - g) >= 24 || Math.abs(e - h) >= 13)) ?? places[0]; // beside the line, clear of the other names
    s = clip("map", 0, 0, 360, DY, s) + names + line(DX, 4, DX, DY - 18, "pp-line pp-dots") + line(0, DY, 360, DY, "pp-thin") + small(DX, 16, "0 V", "middle");
    s += line(DX, DY, x, y, "pp-thin pp-dash") + (a > 0.12 ? arc(DX, DY, 26, 0, a, "pp-c") : "") + (a > 0.5 ? text(DX + 38 * Math.cos(a / 2), DY - 38 * Math.sin(a / 2) + 5, sym("θ"), "middle", "pp-on") : "") + text(rx, ry + 5, sym("r"), "middle", "pp-on") + charge(DX - 9, DY, -1, 8) + charge(DX + 9, DY, 1, 8);
    s += arrow(DX - 20, DY + 20, DX + 24, DY + 20, "pp-a pp-thick") + text(DX + 36, DY + 26, sym("p"), "middle", "pp-on") + dot(x, y, 5, "pp-line pp-full");
    return s + scale(300, 224, 10 * DK, "10 cm");
  },
  says(v) {
    const V = dipoleV(v);
    if (Math.abs(v.theta - 90) < 1e-9) return "Straight out to the side, the plus and the minus are equally far away, so their potentials cancel at every distance.";
    return `${V > 0 ? "The plus is a little nearer, so it wins" : "The minus is a little nearer, so it wins"}. Twice as far away in the same direction, a quarter of this potential would be left.`;
  },
  handle: { at: (v) => [DX + v.r * DK * Math.cos(v.theta * DEG), DY - v.r * DK * Math.sin(v.theta * DEG)], drag: (x, y, v) => ({ ...v, r: Math.hypot(x - DX, DY - y) / DK, theta: y > DY ? (x > DX ? 0 : 180) : Math.atan2(DY - y, x - DX) / DEG }) },
  guesses: [
    { ask: "Walk round to the side of the dipole at the same distance. What is the potential there?", from: { theta: 30, r: 20, p: 0.6 }, to: { theta: 90, r: 20, p: 0.6 }, tell: "Zero. There the two charges are equally far away and cancel, however close you stand." },
    { ask: "Go twice as far away. Near a single charge half the potential would be left. And here?", from: { theta: 30, r: 18, p: 0.8 }, to: { theta: 30, r: 36, p: 0.8 }, tell: "Only a quarter. From further away the two charges also look closer together, so they cancel better." },
    { ask: "Go on from 40° to 140°. What changes?", from: { theta: 40, r: 20, p: 0.6 }, to: { theta: 140, r: 20, p: 0.6 }, tell: "Only the sign. You are now as much nearer to the minus as you were to the plus." },
  ],
};

// ---------- two plates ----------
/** Capacitance in nanofarads for plates of A square metres, d millimetres apart. */
export const plateC = ({ A, d }: Values): number => ((EPS0 * A) / (d / 1000)) * 1e9;
const SQ = 90, NQ = 5; // drawing units for a metre of plate; nanocoulombs for each sign
/** Signs on each plate at 10 volts. */
export const signs = (v: Values): number => Math.max(1, Math.round((plateC(v) * 10) / NQ));
const plates: Live = {
  id: "plates", entries: ["capacitance-parallel-plates"], title: "Change the plates and the gap", w: 360, h: 232, unit: "nF", keeps: true,
  caption: "Two square metal plates with empty space between them, connected to 10 volts. Each sign stands for 5 nC of charge (rounded); the lower plate is partly hidden. The plates are to scale with each other, but the gap is drawn 190 times too wide. The bar shows the capacitance on a fixed scale. The weaker field at the edges is ignored.",
  controls: [
    { s: "A", name: "area of each plate", unit: "m^2", min: 0.2, max: 2, step: 0.05, start: 1 },
    { s: "d", name: "distance between the plates", unit: "mm", min: 0.5, max: 4, step: 0.1, start: 2 },
  ],
  finds: { "capacitance-parallel-plates": plateC },
  draw(v, _t, kept) {
    const m = Math.sqrt(v.A), g = v.d * 17, low = 154, N = signs(v), rows = Math.round(Math.sqrt(N)), side = m - 0.08, z = 100, k = 236 / 36;
    // a plate as seen from the front and a little above: u to the right and w to the back, in metres from its middle
    const at = (u: number, w: number, y: number): P => [158 + (u + 0.5 * w) * SQ, y - w * 0.45 * SQ];
    const plate = (y: number, q: number): string => {
      let s = area([[-m / 2, -m / 2], [m / 2, -m / 2], [m / 2, m / 2], [-m / 2, m / 2]].map(([u, w]) => at(u, w, y)), q > 0 ? "pp-block" : "pp-glass") + (q > 0 ? "" : path([[-m / 2, -m / 2], [m / 2, -m / 2], [m / 2, m / 2], [-m / 2, m / 2], [-m / 2, -m / 2]].map(([u, w]) => at(u, w, y)), "pp-line"));
      for (let j = 0, k = 0; j < rows; j++) { const end = Math.floor(((j + 1) * N) / rows), c = end - k; for (let i = 0; i < c; i++, k++) s += mark(...at(((i + 0.5) / c - 0.5) * side, ((j + 0.5) / rows - 0.5) * side, y), q, 3); }
      return s;
    };
    const [rx, ry] = at(m / 2, m / 2, low);
    let s = plate(low, -1) + plate(low - g, 1) + line(rx + 14, ry - g, rx + 14, ry, "pp-line") + line(rx + 9, ry - g, rx + 19, ry - g, "pp-line") + line(rx + 9, ry, rx + 19, ry, "pp-line") + text(rx + 24, ry - g / 2 + 5, sym("d"), "start", "pp-on");
    s += text(8, 211, "capacitance", "start", "pp-small") + line(z, 196, z, 216, "pp-line") + bar(z, 206, plateC(v) * k, "pp-a") + (kept ? tick(z + plateC(kept) * k, 206) : "");
    for (const c of [10, 20, 30]) s += line(z + c * k, 216, z + c * k, 220, "pp-line") + small(z + c * k, 231, `${c}`, "middle");
    return s + small(z, 231, "0", "middle") + small(352, 231, "nF", "end");
  },
  says: (v) => `At 10 V each plate holds ${say(plateC(v) * 10, "nC")}. Every square metre holds ${say((plateC(v) * 10) / v.A, "nC")} of it, and that depends only on the gap.`,
  guesses: [
    { ask: "Halve the gap. Is there more or less charge at the same voltage?", from: { A: 1, d: 2 }, to: { A: 1, d: 1 }, tell: "Twice as much. The same voltage across half the distance makes twice the field, and that takes twice the charge on the plates." },
    { ask: "Double the area and double the gap. What happens?", from: { A: 0.8, d: 1.5 }, to: { A: 1.6, d: 3 }, tell: "The capacitance stays the same. The charge is spread half as densely over twice the area." },
  ],
};

// ---------- one conductor inside another ----------
type Round = "sphere" | "cylinder";
/** Picofarads, for radii in centimetres and a length in metres. */
export const roundC = (kind: Round, v: Values): number => 1e12 * (kind === "sphere" ? (4 * Math.PI * EPS0 * ((v.R_1 * v.R_2) / (v.R_2 - v.R_1))) / 100 : (2 * Math.PI * EPS0 * v.l) / Math.log(v.R_2 / v.R_1));
const round = (kind: Round): Live => {
  const ball = kind === "sphere", cx = 104, cy = 98, k = 4.55, most = ball ? 40 : 640, z = 100, kC = 236 / most, each = ball ? 0.7 : 5;
  const count = (v: Values): number => Math.max(2, Math.round(roundC(kind, v) / (ball ? 1 : v.l) / each));
  return {
    id: ball ? "nested-spheres" : "nested-cylinders", entries: [ball ? "capacitance-spherical" : "capacitance-cylindrical"], title: ball ? "One sphere inside another" : "One tube inside another", w: 360, h: 236, unit: "pF", keeps: true,
    caption: `${ball ? "Two metal spheres with the same centre, cut through the middle" : "A metal cylinder inside a metal tube, with empty space between them: left the cross-section, right a view from the side, with the length on a smaller scale"}. They are connected to a fixed voltage. The brown lines are the field between them; more lines mean more charge${ball ? "" : " on each metre"}. The bar shows the capacitance on a fixed scale.`,
    controls: [
      { s: "R_1", name: `radius of the inner ${ball ? "sphere" : "cylinder"}`, unit: "cm", min: 1, max: 5, step: 0.1, start: 4 },
      { s: "R_2", name: `radius of the outer ${ball ? "sphere" : "cylinder"}`, unit: "cm", min: 6, max: 20, step: 0.2, start: 10 },
      ...(ball ? [] : [{ s: "l", name: "length", unit: "m", min: 0.2, max: 2, step: 0.1, start: 1 }]),
    ],
    finds: { [ball ? "capacitance-spherical" : "capacitance-cylindrical"]: (v) => roundC(kind, v) },
    draw(v, _t, kept) {
      const a = v.R_1 * k, b = v.R_2 * k, N = count(v), C = roundC(kind, v);
      let s = kept ? dot(cx, cy, kept.R_1 * k, "pp-thin pp-kept") + dot(cx, cy, kept.R_2 * k, "pp-thin pp-kept") : "";
      for (let i = 0; i < N; i++) { const u = (TAU * (i + 0.5)) / N, c = Math.cos(u), d = Math.sin(u); s += b - a > 14 ? arrow(cx + a * c, cy + a * d, cx + b * c, cy + b * d, "pp-b", 6) : line(cx + a * c, cy + a * d, cx + b * c, cy + b * d, "pp-b"); }
      s += dot(cx, cy, a, "pp-block") + dot(cx, cy, b, "pp-ground") + (kept ? dot(cx, cy, kept.R_1 * k, "pp-line pp-kept") : "");
      s += line(cx, cy, cx, cy - a, "pp-line") + line(cx, cy, cx + b * 0.8, cy + b * 0.6, "pp-line pp-dots");
      if (ball) s += text(214, 40, `${sym("R", "1")} = ${say(v.R_1, "cm")}`, "start") + text(214, 64, `${sym("R", "2")} = ${say(v.R_2, "cm")}`, "start");
      else {
        const L = v.l * 62, x = 218, h = 1.9;
        s += box(x, 64 - v.R_2 * h, L, 2 * v.R_2 * h, "pp-glass") + box(x, 64 - v.R_2 * h, L, 2 * v.R_2 * h, "pp-frame") + box(x - 5, 64 - v.R_1 * h, L + 10, 2 * v.R_1 * h) + line(x, 116, x + L, 116, "pp-line") + line(x, 111, x, 121, "pp-line") + line(x + L, 111, x + L, 121, "pp-line") + text(x + L / 2, 136, `${sym("l")} = ${say(v.l, "m")}`, "middle", "pp-on");
        s += text(218, 162, `${sym("R", "2")}/${sym("R", "1")} = ${say(v.R_2 / v.R_1, "", 3)}`, "start");
      }
      s += text(8, 215, "capacitance", "start", "pp-small") + line(z, 200, z, 220, "pp-line") + bar(z, 210, C * kC, "pp-a") + (kept ? tick(z + roundC(kind, kept) * kC, 210) : "");
      if (ball) { const q = 4 * Math.PI * EPS0 * (v.R_1 / 100) * 1e12; s += line(z + q * kC, 198, z + q * kC, 222, "pp-c pp-thick") + small(214, 90, "green: with the") + small(214, 106, "outer one very far away"); }
      for (const c of ball ? [10, 20, 30] : [200, 400, 600]) s += line(z + c * kC, 220, z + c * kC, 224, "pp-line") + small(z + c * kC, 235, `${c}`, "middle");
      return s + small(z, 235, "0", "middle") + small(352, 235, "pF", "end");
    },
    says(v) {
      const C = roundC(kind, v);
      if (ball) { const q = 4 * Math.PI * EPS0 * (v.R_1 / 100) * 1e12; return `Even with the outer sphere very far away, the inner one alone would keep ${say(q, "pF")}, which is ${share((q / C) * 100)} of this.`; }
      return `This is ${say(C / v.l, "pF", 3)} for each metre of length. The outer radius is ${say(v.R_2 / v.R_1, "", 3)} times the inner one, and only this ratio counts, not the size.`;
    },
    guesses: ball ? [
      { ask: "Move the outer sphere out, so that the gap is three times as wide. Does the capacitance fall to a third?", from: { R_1: 5, R_2: 10 }, to: { R_1: 5, R_2: 20 }, tell: "No, only to two thirds. And however far out it goes, half of what it was at first would still be left. A single sphere far from everything can still hold charge." },
      { ask: "Make both spheres twice as large. What happens?", from: { R_1: 2.5, R_2: 8 }, to: { R_1: 5, R_2: 16 }, tell: "The capacitance doubles. It has four times the area, but also twice the gap." },
      { ask: "The gap is 3 cm. Close it to 1 cm with the same inner sphere. Three times the capacitance?", from: { R_1: 5, R_2: 8 }, to: { R_1: 5, R_2: 6 }, tell: "Not quite: 2.25 times. The outer sphere has become smaller too, which takes some of it back." },
    ] : [
      { ask: "Make both cylinders twice as wide. What happens to the capacitance?", from: { R_1: 2, R_2: 10, l: 1 }, to: { R_1: 4, R_2: 20, l: 1 }, tell: "Nothing at all. Twice the area would double it, but twice the gap halves it again. Only the ratio of the radii is in the formula." },
      { ask: "Now make only the outer one twice as wide. Is half of the capacitance left?", from: { R_1: 2, R_2: 10, l: 1 }, to: { R_1: 2, R_2: 20, l: 1 }, tell: "More: 70% of it. The ratio sits inside a logarithm, which grows very slowly." },
    ],
  };
};

// ---------- three capacitors ----------
/** Capacitance in microfarads of three in a row and of three side by side. */
export const three = ({ C_1, C_2, C_3 }: Values): { row: number; side: number } => ({ row: 1 / (1 / C_1 + 1 / C_2 + 1 / C_3), side: C_1 + C_2 + C_3 });
const threeC: Live = {
  id: "three-capacitors", entries: ["capacitors-in-series", "capacitors-in-parallel"], title: "Three capacitors, joined in two ways", w: 360, h: 236, unit: "uF",
  caption: "Each block is a capacitor connected to the same battery of 12 volts. Its width is its capacitance and its height the voltage across it, so its area is the charge it holds. Left: in a row they share the voltage, and all three hold the same charge. The outlined block is the one capacitor that could replace them; it holds that charge too. Right: side by side each gets the full voltage. All widths are on one scale.",
  controls: [
    { s: "C_1", name: "first capacitor", unit: "uF", min: 1, max: 10, step: 0.5, start: 4 },
    { s: "C_2", name: "second capacitor", unit: "uF", min: 1, max: 10, step: 0.5, start: 6 },
    { s: "C_3", name: "third capacitor", unit: "uF", min: 1, max: 10, step: 0.5, start: 3 },
  ],
  finds: { "capacitors-in-series": (v) => three(v).row, "capacitors-in-parallel": (v) => three(v).side },
  draw(v) {
    const Cs = [v.C_1, v.C_2, v.C_3], { row, side } = three(v), H = 156, base = 204, k = 5.4, fill = ["pp-area", "pp-area-b", "pp-glass"], cell = (x: number, y: number, w: number, h: number, c: string): string => box(x, y, w, h, c) + box(x, y, w, h, "pp-frame");
    let s = small(8, 18, "in a row") + small(186, 18, "side by side") + line(174, 6, 174, 230, "pp-thin"), y = base, x = 188;
    s += line(24, base - H, 24, base, "pp-line") + line(20, base - H, 28, base - H, "pp-line") + line(20, base, 28, base, "pp-line") + small(12, base - H - 8, "12 V");
    Cs.forEach((C, i) => { const h = (H * row) / C, name = sym("C", String(i + 1)); y -= h; s += cell(38, y, C * k, h, fill[i]) + (h > 15 ? text(38 + C * k + 6, y + h / 2 + 5, name, "start", "pp-on") : ""); });
    s += box(130, base - H, row * k, H, "pp-frame") + `<rect x="130" y="${base - H}" width="${n(row * k)}" height="${H}" class="pp-c"/>` + text(130 + (row * k) / 2, base + 20, sym("C", "S"), "middle", "pp-on");
    Cs.forEach((C, i) => { s += cell(x, base - H, C * k, H, fill[i]) + (C * k > 15 ? text(x + (C * k) / 2, base - H / 2, sym("C", String(i + 1)), "middle", "pp-on") : ""); x += C * k; });
    return s + line(188, base + 8, 188 + side * k, base + 8, "pp-c pp-thick") + text(188 + (side * k) / 2, base + 27, sym("C", "P"), "middle", "pp-on") + scale(38, base + 25, 5 * k, "5 µF");
  },
  says(v) {
    const { row, side } = three(v), sorted = [v.C_1, v.C_2, v.C_3].sort((a, b) => a - b), low = sorted[0];
    return `In a row they make ${say(row, "uF", 3)}, less than the smallest one (${say(low, "uF")})${sorted[1] - low > 1e-9 ? ", which takes the largest share of the voltage" : ""}. Side by side they make ${say(side, "uF", 3)} and hold ${say(side / row, "", 2)} times as much charge.`;
  },
  guesses: [
    { ask: "Three equal capacitors in a row. How does the whole compare with one of them?", from: { C_1: 6, C_2: 3, C_3: 9 }, to: { C_1: 6, C_2: 6, C_3: 6 }, tell: "It is a third of one: 2 µF from three of 6 µF. Each gets only a third of the voltage, so it holds a third of the charge." },
    { ask: "One capacitor in the row is very small. Does it help to make another one larger?", from: { C_1: 1, C_2: 5, C_3: 5 }, to: { C_1: 1, C_2: 10, C_3: 5 }, tell: "Hardly: the row goes from 0.71 to 0.77 µF. The smallest one sets the limit. Side by side, the whole 5 µF would count." },
  ],
};

// ---------- a slab of insulator ----------
type Slab = "field" | "C" | "U";
const MATERIALS: [string, number][] = [["Vacuum", 1], ["Teflon", 2.1], ["Paper", 3.7], ["Mica", 6.0]];
/** Share of what there was without the slab that is left of the field, the voltage and the energy; and the share that the induced charge cancels. */
export const left = (kappa: number): number => 1 / kappa;
export const induced = ({ kappa, E_0 }: Values): number => -(E_0 - E_0 * left(kappa));
const slab = (kind: Slab): Live => {
  const guesses: Record<Slab, Guess[]> = {
    field: [
      { ask: "Slide in paper, with κ = 3.7. How much of the field is left inside it?", from: { kappa: 1, E_0: 30 }, to: { kappa: 3.7, E_0: 30 }, tell: "27%. Charges appear on the faces of the paper, and their field cancels the other 73%." },
      { ask: "Double κ from 5 to 10. Does the opposing field double too?", from: { kappa: 5, E_0: 30 }, to: { kappa: 10, E_0: 30 }, tell: "No. It grows only from 80% to 90% of the field of the plates. It can come close to cancelling it all, but it never does." },
    ],
    C: [
      { ask: "Slide in mica, with κ = 6. No charge is added. How can the capacitance grow?", from: { kappa: 1, C_0: 20 }, to: { kappa: 6, C_0: 20 }, tell: "The voltage falls to a sixth. The same charge now needs only a sixth of the voltage, and capacitance is charge for each volt: six times as large." },
      { ask: "Take a capacitor with half the capacitance when empty, but a material with twice the κ. What do you get?", from: { kappa: 2, C_0: 40 }, to: { kappa: 4, C_0: 20 }, tell: "The same capacitance, 80 pF. This is how a good insulator helps to make capacitors smaller." },
    ],
    U: [
      { ask: "Slide in a slab with κ = 2. No charge leaves. Is the energy still there?", from: { kappa: 1, U_0: 16 }, to: { kappa: 2, U_0: 16 }, tell: "Only half of it is still stored. The charged plates pulled the slab in, and that work was paid for by the other half." },
      { ask: "Double κ once more, from 2 to 4. Is all the energy gone now?", from: { kappa: 2, U_0: 16 }, to: { kappa: 4, U_0: 16 }, tell: "No, a quarter is left. Each doubling of κ halves what there was, so it never reaches zero." },
    ],
  };
  const second: Control = kind === "field" ? { s: "E_0", name: "field of the charge on the plates", unit: "kV/m", min: 10, max: 50, step: 1, start: 30 } : kind === "C" ? { s: "C_0", name: "capacitance when empty", unit: "pF", min: 5, max: 40, step: 1, start: 20 } : { s: "U_0", name: "energy stored when empty", unit: "nJ", min: 4, max: 20, step: 0.5, start: 16 };
  return {
    id: `slab-${kind.toLowerCase()}`, entries: kind === "field" ? ["dielectric-field", "dielectric-induced-field"] : [kind === "C" ? "capacitance-with-dielectric" : "capacitor-energy-with-dielectric"], title: { field: "Put an insulator in the field", C: "Fill a capacitor", U: "Where does the energy go?" }[kind], w: 360, h: 206,
    ...(kind === "field" ? { unit: "kV/m" } : { unit: kind === "C" ? "pF" : "nJ" }),
    caption: `A capacitor that was charged and then cut off from its battery, so the charge on its plates stays the same. The slab really fills the gap; the slits only make room for the charges on its faces. Brown lines: the field. Those that end on a charge of the slab do not go through it (their number is rounded). ${{ field: "Right: the field of the plates, the field of the charges on the slab, which points the other way, and the sum of the two, on one scale.", C: "Right: the voltage across the capacitor, as a share of the voltage when empty (dashed), and its capacitance, compared with when it was empty (dashed).", U: "Right: the energy, all on one scale. The dashed part is no longer stored: it became work done on the slab as the plates pulled it in." }[kind]}`,
    controls: [{ s: "kappa", name: "dielectric constant", unit: "", min: 1, max: 10, step: 0.1, start: 3, marks: MATERIALS }, second],
    finds: kind === "field" ? { "dielectric-field": (v) => v.E_0 * left(v.kappa), "dielectric-induced-field": induced } : kind === "C" ? { "capacitance-with-dielectric": (v) => v.C_0 / left(v.kappa) } : { "capacitor-energy-with-dielectric": (v) => v.U_0 * left(v.kappa) },
    draw(v) {
      const x = 14, w = 192, t = 32, b = 166, slit = 17, N = kind === "field" ? Math.max(2, Math.round(v.E_0 / 2.5)) : 12, on = v.kappa > 1 + 1e-9, u = w / N, pass = Math.round(N * left(v.kappa));
      let s = on ? box(x, t + slit, w, b - t - 2 * slit, "pp-glass") + box(x, t + slit, w, b - t - 2 * slit, "pp-frame") : "";
      s += box(x, t - 7, w, 7) + box(x, b, w, 7);
      for (let i = 0; i < N; i++) {
        const c = x + (i + 0.5) * u, r = Math.min(3.5, u * 0.32), through = !on || Math.floor(((i + 0.5) * pass) / N + 0.5) > Math.floor(((i - 0.5) * pass) / N + 0.5);
        s += mark(c, t - 14, 1, r) + mark(c, b + 14, -1, r);
        s += through ? arrow(c, t, c, b, "pp-b", 7) : arrow(c, t, c, t + slit, "pp-b", 6) + arrow(c, b - slit, c, b, "pp-b", 6) + mark(c, t + slit + 7, -1, r) + mark(c, b - slit - 7, 1, r);
      }
      s += text(x + w / 2, 202, on ? `${sym("κ")} = ${say(v.kappa, "", 3)}` : "empty", "middle") + line(218, 8, 218, 198, "pp-thin");
      const base = 172, H = 150, post = (c: number, h: number, cls: string): string => `<rect x="${c - 15}" y="${n(base - h)}" width="30" height="${n(Math.max(0.5, h))}" class="${cls}"/>`, name = (c: number, q: string): string => text(c, base + 20, q, "middle", "pp-small");
      if (kind === "field") { const k = 140 / 50, top = 20, E = v.E_0 * left(v.kappa); return s + vector(244, top, 0, v.E_0 * k, "pp-a pp-thick") + vector(288, top + v.E_0 * k, 0, induced(v) * k, "pp-c pp-thick") + (E * k < 3 ? dot(332, top + 2, 2.5, "pp-b pp-full") : vector(332, top, 0, E * k, "pp-b pp-thick")) + text(244, 188, sym("E", "0")) + text(288, 188, sym("E", "i")) + text(332, 188, sym("E")); }
      s += line(226, base, 354, base, "pp-line");
      if (kind === "U") { const h = (v.U_0 / 20) * H, q = h * left(v.kappa); return s + post(290, h, "pp-line pp-dash") + post(290, q, "pp-a pp-full") + name(290, "energy") + (h - q > 34 ? small(310, base - (h + q) / 2 - 3, "work") + small(310, base - (h + q) / 2 + 12, "on slab") : ""); }
      return s + post(256, H, "pp-line pp-dash") + post(256, H * left(v.kappa), "pp-b pp-full") + name(256, "voltage") + post(322, (H * v.C_0 * v.kappa) / 400, "pp-a pp-full") + line(300, base - (H * v.C_0) / 400, 346, base - (H * v.C_0) / 400, "pp-line pp-dash") + name(322, sym("C"));
    },
    says(v) {
      const p = share(left(v.kappa) * 100);
      if (v.kappa < 1 + 1e-9) return "There is nothing between the plates. Slide in a material and watch what changes.";
      if (kind === "field") return `The charges on the slab cancel ${share((1 - left(v.kappa)) * 100)} of the field of the plates. ${first(p)} of it is left inside.`;
      return kind === "C" ? `The charge on the plates is the same as before, but the voltage has fallen to ${p} of what it was.` : `${first(p)} of the energy is still stored. The rest went into the work of pulling the slab between the plates.`;
    },
    guesses: guesses[kind],
  };
};

// ---------- energy in a capacitor ----------
/** Joules for kilovolts and microfarads: the area of the triangle under the line from zero to the full charge. */
export const stored = ({ V, C }: Values): number => (C * V * 1e-3 * V * 1e3) / 2;
const TRI = { x: 46, y: 196, w: 296, h: 160 }; // for 0.2 C and 10 kV
const store: Live = {
  id: "store", entries: ["capacitor-energy"], title: "Fill it with energy", w: 360, h: 236, keeps: true,
  caption: "The voltage across a capacitor while charge is moved onto it. Each small bit of charge has to be moved across the voltage that is already there, so it costs a narrow strip of energy (green, for one of 20 equal bits). All strips together make the triangle, and its area is the energy stored. Both axes stay the same.",
  controls: [
    { s: "V", name: "voltage in the end", unit: "kV", min: 0, max: 10, step: 0.1, start: 5 },
    { s: "C", name: "capacitance", unit: "uF", min: 2, max: 20, step: 0.5, start: 12 },
  ],
  finds: { "capacitor-energy": stored },
  draw(v, _t, kept) {
    const { x, y, w, h } = TRI, tri = (q: Values): P => [x + ((q.C * q.V) / 200) * w, y - (q.V / 10) * h], [a, b] = tri(v), at = (f: number): P => [x + (a - x) * f, y + (b - y) * f];
    let s = area([[x, y], [a, y], [a, b]]) + (v.V > 0.2 ? `<polygon points="${[[at(0.7)[0], y], [at(0.75)[0], y], at(0.75), at(0.7)].map(([p, q]) => `${n(p)},${n(q)}`).join(" ")}" class="pp-c pp-full"/>` : "");
    s += axes(x, y, w + 12, h + 14, "", "") + small(x + 8, 24, "voltage") + small(x + w + 4, y + 32, "charge", "end");
    for (const q of [5, 10]) s += line(x - 4, y - (q / 10) * h, x, y - (q / 10) * h, "pp-line") + small(x - 7, y - (q / 10) * h + 5, `${q} kV`, "end");
    for (const q of [0.1, 0.2]) s += line(x + (q / 0.2) * w, y, x + (q / 0.2) * w, y + 4, "pp-line") + small(x + (q / 0.2) * w, y + 18, `${q} C`, "middle");
    if (kept) { const [p, q] = tri(kept); s += path([[x, y], [p, q], [p, y]], "pp-thin pp-kept"); }
    return s + line(x, y, a, b, "pp-a pp-thick") + line(a, b, a, y, "pp-line") + dot(a, b, 5, "pp-a pp-full");
  },
  says: (v) => (v.V < 1e-9 ? "Without a voltage there is no charge on the plates and no energy in the capacitor." : `It holds ${say((v.C * v.V) / 1000, "C")}. The first bits of charge cost almost nothing, the last ones the full voltage, so on average they cost half of it: that is the ½ in the formula.`),
  guesses: [
    { ask: "Double the voltage. How much more energy is stored?", from: { V: 5, C: 10 }, to: { V: 10, C: 10 }, tell: "Four times as much. There is twice the charge, and on average it was moved across twice the voltage." },
    { ask: "Take half the voltage and four times the capacitance. Is there more energy?", from: { V: 8, C: 5 }, to: { V: 4, C: 20 }, tell: "No, the same 160 J. The voltage is squared in the formula, so halving it costs as much as four times the capacitance brings." },
  ],
};

// ---------- electrons in a wire ----------
/** Drift velocity in mm/s, for A in mm²; negative because electrons go against the current. */
export const drift = ({ I, n, q, A }: Values): number => (I / (n * q * A * 1e-6)) * 1e3;
const MM = 40;
const drifting: Live = {
  id: "drift", entries: ["drift-speed"], title: "Watch the electrons drift", w: 360, h: 208, unit: "mm/s", moves: true, still: 0.5,
  caption: "A short piece of round copper wire, enlarged: its thickness and the movement are on the same scale, at true speed. Each circle stands for a huge number of free electrons. Left out: the electrons also zigzag in all directions, much faster than they drift. The arrow for the current points the way positive charge would move.",
  controls: [
    { s: "I", name: "current", unit: "A", min: 0, max: 20, step: 0.5, start: 10, marks: [["Limit for household wire", 20]] },
    { s: "A", name: "cross-section of the wire", unit: "mm^2", min: 1, max: 10, step: 0.1, start: 3.3 },
    only("n", "free electrons in each cubic metre", "1/m^3", 8.34e28), only("q", "charge of an electron", "C", -1.6e-19),
  ],
  finds: { "drift-speed": drift },
  draw(v, t) {
    const cy = 100, R = Math.sqrt(v.A / Math.PI) * MM, move = drift(v) * MM * t, gap = 30;
    let s = `<rect x="-2" y="${n(cy - R)}" width="364" height="${n(2 * R)}" class="pp-water"/>`, e = "";
    for (let i = -4; i <= 4; i++) { const y = cy + i * 17; if (Math.abs(i * 17) > R - 6) continue; for (let x = ((((move + (i & 1) * 15) % gap) + gap) % gap) - gap; x < 380; x += gap) e += dot(x, y, 5, "pp-frame") + mark(x, y, -1, 2.5); }
    s = clip("wire", 0, 0, 360, 190, s + e) + line(0, cy - R, 360, cy - R, "pp-line") + line(0, cy + R, 360, cy + R, "pp-line");
    if (v.I > 0) s += arrow(20, 13, 24 + v.I * 6, 13, "pp-b pp-thick") + text(36 + v.I * 6, 18, sym("I"), "middle", "pp-on");
    return s + scale(304, 200, MM, "1 mm") + small(8, 203, "copper wire");
  },
  says(v) {
    if (v.I < 1e-9) return "Without a current the electrons still zigzag about, but on average they get nowhere.";
    const m = 1000 / Math.abs(drift(v)) / 60;
    return `At this pace an electron needs ${m > 120 ? say(m / 60, "h", 2) : say(m, "min", 2)} to get one metre further along the wire.`;
  },
  guesses: [
    { ask: "This wire carries the most that a household wire usually may. How far does an electron get in an hour?", from: { I: 2, A: 3.3, n: 8.34e28, q: -1.6e-19 }, to: { I: 20, A: 3.3, n: 8.34e28, q: -1.6e-19 }, tell: "About 1.6 metres. The current is large because so many electrons move, not because they are fast." },
    { ask: "Send the same current through a wire half as wide. How much faster must they drift?", from: { I: 10, A: 4, n: 8.34e28, q: -1.6e-19 }, to: { I: 10, A: 1, n: 8.34e28, q: -1.6e-19 }, tell: "Four times as fast. Half the width means a quarter of the area, so a quarter as many electrons in each piece of wire have to carry the same current." },
  ],
};

// ---------- the resistance of a wire ----------
export const wireR = ({ rho, L, A }: Values): number => (rho * L) / (A * 1e-6);
const METALS: [string, number][] = [["Copper", 1.68e-8], ["Aluminium", 2.65e-8], ["Iron", 9.71e-8]];
const wire: Live = {
  id: "wire-resistance", entries: ["resistance-wire"], title: "Stretch the wire", w: 360, h: 236, unit: "ohm", keeps: true,
  caption: "Below: a round wire. Its length is to scale, but its thickness is drawn about 330 times too large. Above: the voltage along the wire while one ampere flows through it from left to right. The whole drop, in volts, is the resistance in ohms.",
  controls: [
    { s: "L", name: "length", unit: "m", min: 1, max: 10, step: 0.1, start: 5 },
    { s: "A", name: "cross-section", unit: "mm^2", min: 1, max: 5, step: 0.1, start: 2 },
    { s: "rho", name: "resistivity of the metal", unit: "ohm*m", min: 1.5e-8, max: 1e-7, step: 1e-10, start: 9.71e-8, marks: METALS },
  ],
  finds: { "resistance-wire": wireR },
  draw(v, _t, kept) {
    const x = 42, k = 30, b = 146, H = 122, y = 196, R = wireR(v), r = Math.sqrt(v.A / Math.PI) * 10, e = x + v.L * k;
    let s = axes(x, b, 312, 136, "", "") + small(x + 8, 18, "voltage at 1 A");
    for (const q of [0.5, 1]) s += line(x - 4, b - q * H, x, b - q * H, "pp-line") + small(x - 7, b - q * H + 5, `${q} V`, "end");
    if (kept) { const f = x + kept.L * k, q = Math.sqrt(kept.A / Math.PI) * 10; s += line(x, b - wireR(kept) * H, f, b, "pp-thin pp-kept") + path([[x, y - q], [f, y - q], [f, y + q], [x, y + q], [x, y - q]], "pp-thin pp-kept"); }
    s += area([[x, b], [x, b - R * H], [e, b]]) + line(x, b - R * H, e, b, "pp-a pp-thick") + dot(x, b - R * H, 4, "pp-a pp-full");
    const end = (c: number): string => `<ellipse cx="${n(c)}" cy="${y}" rx="${n(r * 0.4)}" ry="${n(r)}" class="pp-block"/>`;
    s += end(x) + box(x, y - r, v.L * k, 2 * r, "pp-area-b") + line(x, y - r, e, y - r, "pp-line") + line(x, y + r, e, y + r, "pp-line") + end(e);
    return s + arrow(6, y, x - 10, y, "pp-b") + small(x + (v.L * k) / 2, 231, `${sym("L")} = ${say(v.L, "m")}`, "middle");
  },
  says: (v) => `Every metre of this wire adds ${say((wireR(v) / v.L) * 1000, "mohm")}. It is ${say(2 * Math.sqrt(v.A / Math.PI), "mm", 3)} thick; at twice that thickness a quarter of the resistance would be left.`,
  guesses: [
    { ask: "Draw the same metal out into a wire twice as long. Does the resistance double?", from: { L: 4, A: 4, rho: 9.71e-8 }, to: { L: 8, A: 2, rho: 9.71e-8 }, tell: "It becomes four times as large. The wire is twice as long and, with the same amount of metal, only half the cross-section." },
    { ask: "Swap iron for copper. How much of the resistance is left?", from: { L: 8, A: 1, rho: 9.71e-8 }, to: { L: 8, A: 1, rho: 1.68e-8 }, tell: "About a sixth. Copper has a far lower resistivity, which belongs to the material and not to the shape." },
  ],
};

// ---------- current and heat in a resistor ----------
/** Dots every `gap` along a line, moved on by s. */
function flow(pts: P[], s: number, gap: number, hide: P[] = []): string {
  let out = "", from = 0;
  const first = ((s % gap) + gap) % gap;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [p, q] = pts[i], L = Math.hypot(p - x, q - y);
    for (let u = first + Math.ceil((from - first) / gap) * gap; u < from + L; u += gap) if (!hide.some(([a, b]) => u > a && u < b)) out += dot(x + ((p - x) * (u - from)) / L, y + ((q - y) * (u - from)) / L, 3.4, "pp-b pp-full");
    from += L;
  }
  return out;
}
/** Current, voltage and heat, whichever of current and voltage is set. */
export const heat = (v: Values): { I: number; V: number; P: number } => { const I = v.I ?? v.V / v.R, V = v.V ?? v.I * v.R; return { I, V, P: I * V }; };
const heater = (set: "V" | "I"): Live => {
  const byV = set === "V";
  return {
    id: byV ? "heater-voltage" : "heater-current", entries: byV ? ["ohms-law", "resistance", "resistor-power-voltage"] : ["resistor-power"], title: byV ? "Turn up the voltage" : "Set the current, watch the heat", w: 360, h: 232, moves: true, still: 0.4, ...(byV ? { beyond: ["ohms-law"] } : {}),
    caption: `A resistor R connected to a ${byV ? "source with the voltage that you set" : "source that adjusts its voltage until the current is what you set"}. The dots show the current, not at its true speed, in the direction positive charge would move; twice the speed is twice the current. The arrows above the resistor are the heat it gives off each second. The bars have fixed scales. The resistance is taken to stay the same when the resistor gets hot.`,
    controls: byV ? [
      { s: "V", name: "voltage", unit: "V", min: 0.5, max: 12, step: 0.1, start: 6 },
      { s: "R", name: "resistance", unit: "ohm", min: 1, max: 12, step: 0.1, start: 2 },
    ] : [
      { s: "I", name: "current", unit: "A", min: 0, max: 12, step: 0.1, start: 6 },
      { s: "R", name: "resistance", unit: "ohm", min: 0.1, max: 1, step: 0.05, start: 0.5 },
    ],
    finds: byV ? { "ohms-law": (v) => heat(v).I, resistance: (v) => heat(v).I, "resistor-power-voltage": (v) => heat(v).P } : { "resistor-power": (v) => heat(v).P },
    draw(v, t) {
      const x = 26, e = 196, a = 116, b = 212, m = (a + b) / 2, { I, V, P } = heat(v), c = (x + e) / 2, base = 200, H = 160;
      const loop: P[] = [[x, m - 5], [x, a], [e, a], [e, b], [x, b], [x, m + 5]], round = 2 * (e - x) + 2 * (b - a) - 10, up = m - 5 - a + c - x;
      let s = path(loop, "pp-line") + flow(loop, I * 8 * t, 26, [[-1, 6], [up - 32, up + 32], [round - 6, 1e4]]) + line(x - 13, m - 5, x + 13, m - 5, "pp-line") + line(x - 7, m + 5, x + 7, m + 5, "pp-ground");
      s += box(c - 30, a - 14, 60, 28) + text(c, a + 5, sym("R")) + text(x + 22, m + 5, byV ? sym("V") : "", "start");
      for (const q of [-20, 0, 20]) s += vector(c + q, a - 18, 0, -P * 0.62, "pp-b pp-thick");
      const post = (z: number, share: number, cls: string, name: string, top: string): string => line(z - 24, base, z + 24, base, "pp-line") + line(z - 24, base - H, z + 24, base - H, "pp-thin pp-dots") + `<rect x="${z - 14}" y="${n(base - H * share)}" width="28" height="${n(H * share)}" class="${cls} pp-full"/>` + text(z, base + 19, name, "middle", "pp-small") + small(z, base - H - 7, top, "middle");
      return s + post(256, byV ? I / 12 : V / 12, "pp-a", byV ? "current" : "voltage", byV ? "12 A" : "12 V") + post(322, P / 144, "pp-b", "heat", "144 W");
    },
    says(v) {
      const { I, V, P } = heat(v);
      if (I < 1e-9) return "Nothing flows, so no heat is given off.";
      return `${byV ? `${say(I, "A")} flows` : `It takes ${say(V, "V")} to drive this current`}. ${byV ? `Each coulomb gives up ${say(V, "J")} on its way through the resistor` : `Each coulomb gives up ${say(V, "J")} on its way through`}, and ${say(I, "", 3)} of them ${say(I, "", 3) === "1" ? "passes" : "pass"} every second.`;
    },
    guesses: byV ? [
      { ask: "Double the voltage. How much more heat?", from: { V: 6, R: 3 }, to: { V: 12, R: 3 }, tell: "Four times as much. Twice the current flows, and each bit of charge brings twice the energy." },
      { ask: "Double the resistance at the same voltage. More heat or less?", from: { V: 9, R: 2 }, to: { V: 9, R: 4 }, tell: "Half as much. The larger resistance lets only half the current through, while the voltage stays the same." },
      { ask: "Double both the voltage and the resistance. What stays the same?", from: { V: 5, R: 2 }, to: { V: 10, R: 4 }, tell: "The current. But the heat doubles, because each bit of charge now brings twice the energy." },
    ] : [
      { ask: "Double the current. How much more heat?", from: { I: 5, R: 0.8 }, to: { I: 10, R: 0.8 }, tell: "Four times as much. The current is squared in the formula: more charge flows, and it also takes more voltage to drive it." },
      { ask: "Double the resistance at the same current. More heat or less?", from: { I: 10, R: 0.4 }, to: { I: 10, R: 0.8 }, tell: "Twice as much. With a set current, more resistance means more heat. With a set voltage it is the other way round, because then the current drops." },
    ],
  };
};

// ---------- three resistors ----------
export const threeRes = ({ R_1, R_2, R_3 }: Values): { row: number; side: number } => ({ row: R_1 + R_2 + R_3, side: 1 / (1 / R_1 + 1 / R_2 + 1 / R_3) });
const OHM = 9, STRIP = 5, SPAN = 72; // units of length for an ohm of the standard strip, its width, and the length of the strips side by side
const threeR: Live = {
  id: "three-resistors", entries: ["resistors-in-series", "resistors-in-parallel"], title: "Three resistors, joined in two ways", w: 360, h: 236, unit: "ohm", moves: true, still: 0.3,
  caption: "The resistors are drawn as strips of one material with the same thickness, seen from above. Top: one after another, a longer strip has more resistance. Bottom: side by side, all strips are equally long, and a wider strip has less resistance. Green: the single strip, as narrow as those at the top, that could replace all three. The dots show the current when both are connected to the same voltage, not at its true speed.",
  controls: [
    { s: "R_1", name: "first resistor", unit: "ohm", min: 1, max: 10, step: 0.5, start: 3 },
    { s: "R_2", name: "second resistor", unit: "ohm", min: 1, max: 10, step: 0.5, start: 6 },
    { s: "R_3", name: "third resistor", unit: "ohm", min: 1, max: 10, step: 0.5, start: 2 },
  ],
  finds: { "resistors-in-series": (v) => threeRes(v).row, "resistors-in-parallel": (v) => threeRes(v).side },
  draw(v, t) {
    const Rs = [v.R_1, v.R_2, v.R_3], fill = ["pp-area", "pp-area-b", "pp-glass"], x0 = 44, y0 = 46, { row, side } = threeRes(v), speed = 40;
    const strip = (x: number, y: number, w: number, h: number, i: number, sp: number, id: string): string => {
      let d = "";
      const g = 15, lanes = Math.max(1, Math.round(h / 5));
      for (let j = 0; j < lanes; j++) for (let u = ((sp * t + j * 6) % g) - g; u < w + 5; u += g) d += dot(x + u, y + ((j + 0.5) * h) / lanes, 1.9, "pp-b pp-full");
      return box(x, y, w, h, fill[i]) + clip(id + i, x, y, w, h, d) + box(x, y, w, h, "pp-frame");
    };
    let s = small(8, 18, "one after another") + line(8, y0, x0, y0, "pp-line"), x = x0;
    Rs.forEach((R, i) => { s += strip(x, y0 - STRIP / 2, R * OHM, STRIP, i, (speed * SPAN) / (row * OHM), "row") + (R > 1.9 ? text(x + (R * OHM) / 2, y0 - 9, sym("R", String(i + 1)), "middle", "pp-on") : ""); x += R * OHM; });
    s += line(x, y0, 354, y0, "pp-line") + line(x0, y0 + 14, x, y0 + 14, "pp-c pp-thick") + text((x0 + x) / 2, y0 + 33, sym("R", "S"), "middle", "pp-on") + line(0, 90, 360, 90, "pp-thin");
    const wide = Rs.map((R) => (STRIP * SPAN) / OHM / R), gaps = [0, 1].map((i) => Math.max(4, 16 - (wide[i] + wide[i + 1]) / 2)), all = wide[0] + wide[1] + wide[2] + gaps[0] + gaps[1], top = 162 - all / 2, a = 68, bus = 34; // narrow strips stand further apart, to leave room for their names
    let y = top;
    s += small(352, 108, "side by side", "end");
    Rs.forEach((_R, i) => { const m = y + wide[i] / 2; s += line(bus, m, a, m, "pp-line") + line(a + SPAN, m, a + SPAN + 12, m, "pp-line") + strip(a, y, SPAN, wide[i], i, speed, "side") + small(a - 7, m + 5, sym("R", String(i + 1)), "end"); y += wide[i] + (gaps[i] ?? 0); });
    const first = top + wide[0] / 2, last = top + all - wide[2] / 2;
    s += line(bus, first, bus, last, "pp-line") + line(a + SPAN + 12, first, a + SPAN + 12, last, "pp-line") + line(8, 162, bus, 162, "pp-line") + line(a + SPAN + 12, 162, 176, 162, "pp-line") + small(208, 167, "acts like", "middle") + line(240, 162, 354, 162, "pp-line");
    const w = side * OHM;
    s += `<rect x="256" y="${162 - STRIP / 2}" width="${n(w)}" height="${STRIP}" class="pp-c pp-full"/>` + text(256 + w / 2, 148, sym("R", "P"), "middle", "pp-on");
    return s + scale(290, 226, 5 * OHM, "5 Ω");
  },
  says(v) {
    const { row, side } = threeRes(v), low = Math.min(v.R_1, v.R_2, v.R_3);
    return `One after another they make ${say(row, "ohm", 3)}. Side by side they make ${say(side, "ohm", 3)}, less than the smallest one (${say(low, "ohm")}): every extra way through lets more current pass, here ${say(row / side, "", 2)} times as much as in the row.`;
  },
  guesses: [
    { ask: "Three equal resistors side by side. How does the whole compare with one of them?", from: { R_1: 6, R_2: 3, R_3: 9 }, to: { R_1: 6, R_2: 6, R_3: 6 }, tell: "It is a third of one: 2 Ω from three of 6 Ω. The current has three equal ways to go." },
    { ask: "One of them is only 1 Ω. Make another one twice as large: which way of joining notices it more?", from: { R_1: 1, R_2: 5, R_3: 5 }, to: { R_1: 1, R_2: 10, R_3: 5 }, tell: "The row: it goes from 11 to 16 Ω. Side by side the whole goes only from 0.71 to 0.77 Ω, because most of the current takes the 1 Ω way." },
  ],
};

// ---------- batteries ----------
type Cells = "one" | "row" | "side";
/** Terminal voltage, what is lost inside, and in the parallel case the currents of the two batteries. */
export function battery(kind: Cells, v: Values): { V: number; lost: number; shares: number[] } {
  if (kind === "one") return { V: v.emf - v.I * v.r, lost: v.I * v.r, shares: [v.I] };
  if (kind === "row") return { V: v.emf_1 + v.emf_2 - v.I * v.r_1 - v.I * v.r_2, lost: v.I * (v.r_1 + v.r_2), shares: [v.I, v.I] };
  const a = (v.I * v.r_2) / (v.r_1 + v.r_2); // both lose the same voltage: I₁r₁ = I₂r₂
  return { V: v.emf - a * v.r_1, lost: a * v.r_1, shares: [a, v.I - a] };
}
const batteries = (kind: Cells): Live => {
  const one = kind === "one", row = kind === "row", k = one ? 10 : row ? 36 : 78, base = row ? 168 : 218, end = one ? 330 : 340;
  const cell = (c: number, y: number, emf: number): string => { const q = emf < 0 ? -1 : 1; return line(c - q * 4, y - 7, c - q * 4, y + 7, "pp-ground") + line(c + q * 4, y - 13, c + q * 4, y + 13, "pp-line"); };
  const inside = (a: number, b: number, y: number, name: string): string => box(a, y - 9, b - a, 18) + text((a + b) / 2, y + 5, name);
  return {
    id: { one: "battery", row: "batteries-row", side: "batteries-side" }[kind], entries: [{ one: "terminal-voltage", row: "batteries-in-series", side: "batteries-in-parallel" }[kind]], title: { one: "Load a battery", row: "Two batteries in a row", side: "Two batteries side by side" }[kind], w: 360, h: 238, keeps: one,
    caption: `${one ? "Above: a battery (dashed box) drawn as a perfect source and a resistance r inside it" : `Above: two batteries ${row ? "one after another" : "with the same emf, joined at both ends"}. Each is drawn as a perfect source with a resistance inside`}. Below: the potential on the way through from left to right, on a fixed scale. The source${one ? " lifts" : "s lift"} it by the emf (brown), and the current through the resistance takes some of it away. Green: what is left between the two terminals.${kind === "side" ? " Dashed: what the first battery would give if it had to deliver the whole current alone." : ""}`,
    controls: one ? [
      { s: "I", name: "current drawn from the battery", unit: "A", min: -20, max: 60, step: 1, start: 20 },
      { s: "r", name: "resistance inside the battery", unit: "ohm", min: 0.01, max: 0.1, step: 0.005, start: 0.1 },
      { s: "emf", name: "emf of the battery", unit: "V", min: 6, max: 14, step: 0.1, start: 12, marks: [["Car battery", 12]] },
    ] : row ? [
      { s: "I", name: "current", unit: "A", min: 0, max: 1, step: 0.05, start: 0.5 },
      { s: "emf_1", name: "emf of the first battery", unit: "V", min: 1, max: 1.6, step: 0.01, start: 1.5, marks: [["Nickel-cadmium", 1.25], ["Alkaline", 1.58]] },
      { s: "emf_2", name: "emf of the second battery (below zero: put in the wrong way round)", unit: "V", min: -1.6, max: 1.6, step: 0.01, start: 1.5 },
      { s: "r_1", name: "resistance inside the first", unit: "ohm", min: 0.05, max: 0.5, step: 0.05, start: 0.3, more: true },
      { s: "r_2", name: "resistance inside the second", unit: "ohm", min: 0.05, max: 0.5, step: 0.05, start: 0.3, more: true },
    ] : [
      { s: "I", name: "current drawn from both together", unit: "A", min: 0, max: 2, step: 0.05, start: 1.5 },
      { s: "r_1", name: "resistance inside the first", unit: "ohm", min: 0.1, max: 0.5, step: 0.05, start: 0.4 },
      { s: "r_2", name: "resistance inside the second", unit: "ohm", min: 0.1, max: 0.5, step: 0.05, start: 0.4 },
      { s: "emf", name: "emf of each battery", unit: "V", min: 1, max: 1.6, step: 0.01, start: 1.5, more: true, marks: [["Nickel-cadmium", 1.25], ["Alkaline", 1.58]] },
    ],
    finds: { [one ? "terminal-voltage" : row ? "batteries-in-series" : "batteries-in-parallel"]: (v) => battery(kind, v).V },
    draw(v, _t, kept) {
      const { V, shares } = battery(kind, v), y = one ? 34 : 24, h = (q: number): number => base - q * k;
      // the potential on the way: a source at x lifts it, a resistance from a to b lowers it
      const way = (w: Values): P[] => {
        const pts: P[] = [[14, h(0)]];
        let u = 0;
        for (const [x, a, b, emf, drop] of one ? [[120, 180, 236, w.emf, w.I * w.r]] : row ? [[72, 100, 142, w.emf_1, w.I * w.r_1], [208, 236, 278, w.emf_2, w.I * w.r_2]] : [[120, 170, 226, w.emf, battery("side", w).lost]]) { pts.push([x, h(u)], [x, h(u + emf)], [a, h(u + emf)], [b, h(u + emf - drop)]); u += emf - drop; }
        return [...pts, [end, h(u)]];
      };
      let s = "";
      if (kind === "side") {
        for (const [i, q] of [18, 56].entries()) s += line(50, q, 116, q, "pp-line") + line(124, q, 290, q, "pp-line") + cell(120, q, 1) + inside(170, 226, q, sym("r", String(i + 1))) + (shares[i] > 0.05 ? arrow(238, q - 9, 246 + shares[i] * 18, q - 9, "pp-b") : "") + small(296, q - (i ? -14 : 1), say(shares[i], "A", 3));
        s += line(50, 18, 50, 56, "pp-line") + line(290, 18, 290, 56, "pp-line") + line(14, 37, 50, 37, "pp-line") + line(290, 37, end, 37, "pp-line") + small(22, 32, "−", "middle") + small(end - 8, 31, "+", "middle");
      } else {
        s += one ? `<rect x="84" y="12" width="172" height="44" class="pp-frame pp-dash"/>` + line(14, y, 116, y, "pp-line") + line(124, y, end, y, "pp-line") + cell(120, y, 1) + inside(180, 236, y, sym("r")) : line(14, y, 68, y, "pp-line") + line(76, y, 204, y, "pp-line") + line(212, y, end, y, "pp-line") + cell(72, y, 1) + cell(208, y, v.emf_2) + inside(100, 142, y, sym("r", "1")) + inside(236, 278, y, sym("r", "2"));
        const L = one ? v.I * 0.9 : v.I * 36;
        if (Math.abs(L) > 4) s += arrow(L > 0 ? 268 + (one ? 0 : 20) : 268 - L, y + 16, (L > 0 ? 268 + (one ? 0 : 20) : 268 - L) + L, y + 16, "pp-b", Math.min(9, Math.abs(L) * 0.7)) + text(268 + (one || L < 0 ? 0 : 20) + Math.abs(L) + 10, y + 21, sym("I"), "middle", "pp-on");
      }
      const pts = way(v), emfs: [number, number, number][] = one || kind === "side" ? [[104, 0, v.emf]] : [[58, 0, v.emf_1], [194, v.emf_1 - v.I * v.r_1, v.emf_1 - v.I * v.r_1 + v.emf_2]];
      s += line(8, h(0), end + 4, h(0), "pp-thin") + small(8, h(0) - 5, "0 V");
      if (kept) s += path(way(kept), "pp-thin pp-kept");
      if (kind === "side") { const alone = v.emf - v.I * v.r_1; s += path([[170, h(v.emf)], [226, h(alone)], [300, h(alone)]], "pp-line pp-dash"); }
      s += path(pts, "pp-a pp-thick");
      for (const [x, a, b] of emfs) s += vector(x, h(a), 0, h(b) - h(a), "pp-b");
      s += emfs.map(([x, a, b], i) => (Math.abs(h(b) - h(a)) > 24 ? text(x - 7, (h(a) + h(b)) / 2 + 5, emfSign(emfs.length > 1 ? String(i + 1) : ""), "end", "pp-on") : "")).join("");
      s += vector(end - 14, h(0), 0, h(V) - h(0), "pp-c pp-thick");
      if (!row && Math.abs(battery(kind, v).lost) * k > 16) s += small(one ? 244 : 176, one ? (h(v.emf) + h(V)) / 2 + 5 : h(v.emf) - 6, v.I < 0 ? "added" : one ? "lost inside" : "lost inside", "start");
      return s;
    },
    says(v) {
      const { V, lost, shares } = battery(kind, v);
      if (one) return v.I < 0 ? `The current is pushed in at the plus side: the battery is being charged. That takes ${say(-lost, "V", 2)} more than its emf.` : v.I === 0 ? "No current flows, so nothing is lost inside, and the terminals show the full emf." : `Inside the battery ${say(lost, "V", 2)} is lost, which heats it with ${say(v.I * lost, "W", 2)}. The terminals show ${share((V / v.emf) * 100, 3)} of the emf.`;
      if (row) return V < 0 && v.I > 0 ? "Turned round, the second battery works against the first. The voltage is below zero, so something else in the circuit must be driving this current." : v.emf_2 < 0 ? "Turned round, the second battery works against the first and takes voltage away." : v.I === 0 ? "No current flows, so the two emfs add up in full." : `The two emfs add up, but the same current goes through both batteries, so both losses count: ${say(lost, "V", 2)} in all.`;
      if (v.I === 0) return "No current flows, so nothing is lost. Two batteries side by side give no more voltage than one.";
      return `The two share the current: ${say(shares[0], "A", 3)} and ${say(shares[1], "A", 3)}. Together they lose ${say(lost, "V", 2)}; the first one alone would lose ${say(v.I * v.r_1, "V", 2)}.`;
    },
    guesses: one ? [
      { ask: "No current is drawn. Can the voltage show that the battery has a high resistance inside?", from: { I: 0, r: 0.01, emf: 12 }, to: { I: 0, r: 0.1, emf: 12 }, tell: "No, both show 12 V. The resistance inside only shows when a current flows." },
      { ask: "Draw three times the current. Does the voltage fall to a third?", from: { I: 20, r: 0.1, emf: 12 }, to: { I: 60, r: 0.1, emf: 12 }, tell: "No, from 10 V to 6 V. What is lost becomes three times as large, 6 V instead of 2 V, and the rest is left." },
      { ask: "Now charge the battery with 20 A. Is the voltage at the terminals still below 12 V?", from: { I: 20, r: 0.1, emf: 12 }, to: { I: -20, r: 0.1, emf: 12 }, tell: "No, it is 14 V. The current now runs the other way, so the charger has to supply the emf and the loss on top." },
    ] : row ? [
      { ask: "Put the second battery in the wrong way round. What is left, with no current?", from: { I: 0, emf_1: 1.5, emf_2: 1.5, r_1: 0.3, r_2: 0.3 }, to: { I: 0, emf_1: 1.5, emf_2: -1.5, r_1: 0.3, r_2: 0.3 }, tell: "Nothing: 0 V instead of 3 V. The second one takes down what the first one lifts." },
      { ask: "One of the two gets ten times its resistance. Does the good one make up for it?", from: { I: 1, emf_1: 1.5, emf_2: 1.5, r_1: 0.05, r_2: 0.05 }, to: { I: 1, emf_1: 1.5, emf_2: 1.5, r_1: 0.05, r_2: 0.5 }, tell: "No. The whole current has to go through the bad one as well, so the voltage falls from 2.9 V to 2.45 V." },
    ] : [
      { ask: "Draw 2 A instead of nothing. Two equal batteries: how does the loss compare with that of one alone?", from: { I: 0, r_1: 0.4, r_2: 0.4, emf: 1.5 }, to: { I: 2, r_1: 0.4, r_2: 0.4, emf: 1.5 }, tell: "It is half as large, 0.4 V instead of 0.8 V. Each battery carries only half of the current." },
      { ask: "The second battery gets a higher resistance. Who delivers the current now?", from: { I: 1.5, r_1: 0.1, r_2: 0.1, emf: 1.5 }, to: { I: 1.5, r_1: 0.1, r_2: 0.5, emf: 1.5 }, tell: "Mostly the first one: 1.25 A, against 0.25 A. The currents share out so that both lose the same voltage." },
    ],
  };
};

// ---------- a junction ----------
export const rest = ({ I_1, I_3 }: Values): number => I_1 - I_3;
const junction: Live = {
  id: "junction", entries: ["kirchhoff-junction-rule"], title: "Split the current", w: 360, h: 196, unit: "A", moves: true, still: 0.4,
  caption: "Three wires meet at one point. The dots show the current, not at its true speed, in the direction positive charge would move; twice the speed is twice the current. The arrows show the same currents. The signs belong to directions agreed on beforehand: I₁ counts towards the junction, I₂ and I₃ away from it.",
  controls: [
    { s: "I_1", name: "current in", unit: "A", min: 0, max: 6, step: 0.1, start: 3 },
    { s: "I_3", name: "one current out", unit: "A", min: -4, max: 6, step: 0.1, start: 1 },
  ],
  finds: { "kirchhoff-junction-rule": rest },
  draw(v, t) {
    const J: P = [168, 98], ends: [P, number, string, number][] = [[[8, 98], v.I_1, "1", -1], [[348, 26], rest(v), "2", 1], [[348, 170], v.I_3, "3", 1]];
    let s = "";
    for (const [e, I, i, out] of ends) {
      const [a, b] = out > 0 ? [J, e] : [e, J], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, side = i === "3" ? -1 : 1, nx = uy * side, ny = -ux * side;
      s += line(...a, ...b, "pp-line") + flow([a, b], I * 8 * t, 24, out > 0 ? [[-1, 9]] : [[L - 9, 1e4]]);
      const mx = (a[0] + b[0]) / 2 + nx * 17, my = (a[1] + b[1]) / 2 + ny * 17, half = (I * 11) / 2;
      s += Math.abs(I) < 0.35 ? "" : arrow(mx - ux * half, my - uy * half, mx + ux * half, my + uy * half, "pp-a pp-thick", Math.min(9, Math.abs(I) * 5));
      s += text(mx + nx * 20, my + ny * 20 + (i === "3" ? 12 : 4), `${sym("I", i)} = ${say(I, "A", 3)}`, "middle", "pp-on");
    }
    return s + dot(...J, 5, "pp-line pp-full");
  },
  says(v) {
    const I = rest(v);
    if (Math.abs(I) < 1e-9 && v.I_1 < 1e-9) return "No current flows in any of the three wires.";
    if (Math.abs(I) < 1e-9) return "All of the current leaves through the lower wire. Nothing is left for the upper one.";
    if (I < 0) return "More leaves through the lower wire than comes in on the left. The rest has to come in through the upper wire: the minus sign says that this current runs towards the junction.";
    if (v.I_3 < -1e-9) return "The lower current is below zero, so it really runs towards the junction. All that arrives leaves through the upper wire.";
    return v.I_3 < 1e-9 ? "Nothing flows in the lower wire, so the upper one carries it all." : "Charge does not pile up at the junction: in every second, as much leaves as arrives.";
  },
  guesses: [
    { ask: "Let more flow out below than comes in: 5 A out, 3 A in. Is that possible?", from: { I_1: 3, I_3: 1 }, to: { I_1: 3, I_3: 5 }, tell: "Yes. The missing 2 A come in through the upper wire. The formula gives −2 A: the current runs against the agreed direction." },
    { ask: "Turn the lower current round, so that 2 A come in there. What does the upper wire carry?", from: { I_1: 3, I_3: 2 }, to: { I_1: 3, I_3: -2 }, tell: "5 A, more than comes in on the left. Now two currents flow in, and only one wire leads out." },
  ],
};

// ---------- fading charge and current ----------
const G = { x: 160, y: 200, w: 180, h: 160, t: 10 }; // the graph: ten seconds across
/** A loop with a resistor on top and a capacitor on the right; a source on the left if there is one. `full` is the share of the plates that is filled; k: length of the arrow for a milliampere. */
function loop(full: number, source: boolean, I: number, k: number): string {
  const [l, r, a, b] = [22, 108, 56, 188], my = (a + b) / 2;
  let s = path([[l + 26, a], ...range(0, 6, 6).slice(1).map((i): P => [l + 26 + (i - 0.5) * 6.6, a + (i % 2 ? -8 : 8)]), [l + 66, a]], "pp-line") + path([[l + 66, a], [r, a], [r, my - 8]], "pp-line") + path([[r, my + 8], [r, b], [l, b], ...(source ? [[l, my + 5] as P] : [[l, a] as P, [l + 26, a] as P])], "pp-line");
  if (source) s += path([[l, my - 5], [l, a], [l + 26, a]], "pp-line") + line(l - 13, my - 5, l + 13, my - 5, "pp-line") + line(l - 7, my + 5, l + 7, my + 5, "pp-ground");
  s += line(r - 24, my - 8, r + 24, my - 8, "pp-ground") + line(r - 24, my + 8, r + 24, my + 8, "pp-ground");
  const c = Math.round(full * 14);
  for (let i = 0; i < c; i++) s += mark(r - 18 + (i % 7) * 6.6, my - 15 - (i > 6 ? 9 : 0), 1, 2.6) + mark(r - 18 + (i % 7) * 6.6, my + 15 + (i > 6 ? 9 : 0), -1, 2.6);
  const L = Math.abs(I) * k;
  return s + (L > 2 ? arrow(I > 0 ? l + 10 : l + 10 + L, a + 19, I > 0 ? l + 10 + L : l + 10, a + 19, "pp-b pp-thick", Math.min(9, L * 0.6)) : "") + (L > 0.2 ? small(l + 8, a + 36, say(Math.abs(I), "mA", 2)) + small(l + 8, a + 50, "current") : "");
}
export const fade = (v: Values, start: number, t = v.t): number => start * Math.exp(-t / v.tau);
const fading = (kind: "q" | "I"): Live => {
  const q = kind === "q", s0 = q ? "Q" : "I_0", top = 10;
  const big = (v: Values): number => (q ? v.Q / 1000 : v.I_0); // in millicoulombs or milliamperes
  return {
    id: q ? "emptying" : "dying-current", entries: [q ? "rc-discharging" : "rc-charging-current"], title: q ? "Empty it yourself" : "Follow the current as it dies away", w: 360, h: 238, unit: q ? "uC" : "mA", moves: true, keeps: true, runs: "t",
    caption: `Left: ${q ? "a charged capacitor empties through a resistor. The brown arrow is the current (not drawn when very weak)" : "a capacitor fills up through a resistor. The brown arrow is the current (not drawn when very weak), and the plates fill with charge (14 signs are full)"}. Right: the ${q ? "charge" : "current"} against time, always on the same axes. The dotted lines are one time constant apart${q ? "" : ", and the shaded area is the charge that has flowed so far"}. Press Play to let the time run, at true speed.`,
    controls: [
      { s: "t", name: `time since the ${q ? "discharge" : "charging"} began`, unit: "s", min: 0, max: G.t, step: 0.1, start: 2 },
      { s: "tau", name: "time constant", unit: "s", min: 0.5, max: 5, step: 0.1, start: 2 },
      q ? { s: s0, name: "charge at the start", unit: "uC", min: 1000, max: 10000, step: 100, start: 8000 } : { s: s0, name: "current at the start", unit: "mA", min: 1, max: 10, step: 0.1, start: 8 },
    ],
    finds: { [q ? "rc-discharging" : "rc-charging-current"]: (v) => fade(v, v[s0]) },
    draw(v, _t, kept) {
      const px = (t: number): number => G.x + (t / G.t) * G.w, py = (c: number): number => G.y - (c / top) * G.h, now = fade(v, big(v)), at = (w: Values) => (x: number): number => py(fade(w, big(w), ((x - G.x) / G.w) * G.t));
      let s = loop(q ? now / 10 : 1 - now / big(v), !q, q ? -now / v.tau : now, q ? 3.6 : 6);
      if (!q) s += area([[G.x, G.y], ...range(0, v.t, 40).map((t): P => [px(t), py(fade(v, big(v), t))]), [px(v.t), G.y]], "pp-area-b");
      for (let k = 1; k * v.tau <= G.t + 1e-9 && k < 6; k++) s += line(px(k * v.tau), G.y, px(k * v.tau), py(fade(v, big(v), k * v.tau)), "pp-line pp-dots");
      s += axes(G.x, G.y, G.w + 14, G.h + 14, "", q ? sym("q") : sym("I")) + small(px(5), G.y + 18, "5 s", "middle") + small(px(10), G.y + 18, "10 s", "middle") + line(px(5), G.y, px(5), G.y + 4, "pp-line") + line(px(10), G.y, px(10), G.y + 4, "pp-line") + small(G.x - 6, py(10) + 12, "10", "end") + line(G.x - 4, py(10), G.x, py(10), "pp-line") + small(G.x + 10, 20, q ? "in thousands of µC" : "in mA");
      if (kept) s += curve(px(0), px(10), at(kept), "pp-thin pp-kept");
      s += curve(px(0), px(10), at(v), "pp-a", 160) + small(px(v.tau), G.y + 33, sym("τ"), "middle");
      return s + dot(px(v.t), py(now), 5.5, "pp-a pp-full");
    },
    says(v) {
      const p = Math.exp(-v.t / v.tau) * 100, half = v.tau * Math.LN2;
      if (!q && v.t < 1e-9) return "The capacitor is still empty and does not push back yet, so the current is at its largest: only the resistor limits it.";
const all = say(big(v) * v.tau, "mC", 3);
      return q ? `${first(share(p, 3))} of the charge is left. It halves every ${say(half, "s", 2)}, however much there is.` : `The current is down to ${share(p, 3)} of what it was at the start. ${p < 0.5 ? `Nearly all of the ${all} that will ever flow has flowed.` : `So far ${say(big(v) * v.tau * (1 - p / 100), "mC", 3)} has flowed, and in the end it will be ${all}.`}`;
    },
    guesses: q ? [
      { ask: "After one time constant, 37% is left. Is it empty after two?", from: { t: 2, tau: 2, Q: 8000 }, to: { t: 4, tau: 2, Q: 8000 }, tell: "No, 14% is left: 37% of 37%. In equal times it loses equal shares, so it gets slower as it empties." },
      { ask: "Start with twice the charge. Does it take twice as long to lose half?", from: { t: 2, tau: 2.5, Q: 4000 }, to: { t: 2, tau: 2.5, Q: 8000 }, tell: "No, just as long. There is twice the charge, but it also flows out twice as fast." },
    ] : [
      { ask: "The current now starts just as high but has twice the time constant. How much more charge flows in all?", from: { t: 3, tau: 1.5, I_0: 8 }, to: { t: 3, tau: 3, I_0: 8 }, tell: "Twice as much. The area under the whole curve is I₀ times τ, here 24 mC instead of 12 mC." },
      { ask: "Wait from 2 to 4 seconds. Does the current fall by the same amount again?", from: { t: 2, tau: 2, I_0: 8 }, to: { t: 4, tau: 2, I_0: 8 }, tell: "No. It lost 5.1 mA in the first two seconds and only 1.9 mA in the next two. It falls by the same share, to 37% each time." },
    ],
  };
};

/** Current in milliamperes while a capacitor empties: Q in µC, R in kΩ, C in µF. */
export const outflow = ({ Q, R, C, t }: Values, at = t): number => -(Q / (R * C)) * Math.exp((-at * 1000) / (R * C));
export const passed = (v: Values): number => v.Q * (1 - Math.exp((-v.t * 1000) / (v.R * v.C))); // µC
const outflowing: Live = {
  id: "emptying-current", entries: ["rc-discharging-current"], title: "The same charge, fast or slowly", w: 360, h: 238, unit: "mA", moves: true, keeps: true, runs: "t",
  caption: "Left: a charged capacitor empties through a resistor. The brown arrow is the current (not drawn when very weak). Right: that current against time, always on the same axes. It is drawn below zero, because it flows the opposite way to the current that charged the capacitor. The brown area is the charge that has left, the blue area what is still to come. Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the discharge began", unit: "s", min: 0, max: G.t, step: 0.1, start: 1.5 },
    { s: "R", name: "resistance", unit: "kohm", min: 2, max: 10, step: 0.1, start: 4 },
    { s: "C", name: "capacitance", unit: "uF", min: 400, max: 1000, step: 10, start: 600 },
    { s: "Q", name: "charge at the start", unit: "uC", min: 1000, max: 9000, step: 100, start: 9000 },
  ],
  finds: { "rc-discharging-current": (v) => outflow(v) },
  draw(v, _t, kept) {
    const y0 = 40, k = 172 / 12, px = (t: number): number => G.x + (t / G.t) * G.w, py = (I: number): number => y0 - I * k, at = (w: Values) => (x: number): number => py(outflow(w, ((x - G.x) / G.w) * G.t)), I = outflow(v);
    let s = loop((v.Q - passed(v)) / 9000, false, I, 5.5);
    s += area([[G.x, y0], ...range(0, v.t, 40).map((t): P => [px(t), py(outflow(v, t))]), [px(v.t), y0]], "pp-area-b") + area([[px(v.t), y0], ...range(v.t, G.t, 40).map((t): P => [px(t), py(outflow(v, t))]), [px(G.t), y0]]);
    s += arrow(G.x, y0, G.x + G.w + 14, y0, "pp-thin", 7) + arrow(G.x, y0, G.x, 224, "pp-thin", 7) + small(px(5), y0 - 8, "5 s", "middle") + small(px(10), y0 - 8, "10 s", "middle") + line(px(5), y0 - 4, px(5), y0, "pp-line") + line(px(10), y0 - 4, px(10), y0, "pp-line");
    for (const q of [-5, -10]) s += line(G.x - 4, py(q), G.x, py(q), "pp-line") + small(G.x - 6, py(q) + 5, `−${-q}`, "end");
    s += small(G.x + 10, 224, `${sym("I")} in mA`);
    if (kept) s += curve(px(0), px(10), at(kept), "pp-thin pp-kept");
    return s + curve(px(0), px(10), at(v), "pp-a", 160) + dot(px(v.t), py(I), 5.5, "pp-a pp-full");
  },
  says(v) {
    const T = (v.R * v.C) / 1000;
    return `${v.t < 1e-9 ? "None" : first(share((passed(v) / v.Q) * 100, 3))} of the charge has left. The time constant is ${say(T, "s")}: if the current stayed as it was at the start, the capacitor would be empty after just that time.`;
  },
  guesses: [
    { ask: "Halve the resistance. Does more charge flow in the end?", from: { t: 1.5, R: 6, C: 600, Q: 9000 }, to: { t: 1.5, R: 3, C: 600, Q: 9000 }, tell: "No, the whole area stays the same: it is the charge that was there. The current starts twice as strong and lasts half as long." },
    { ask: "Put the same charge on a capacitor with twice the capacitance. How does it flow out?", from: { t: 1.5, R: 4, C: 500, Q: 9000 }, to: { t: 1.5, R: 4, C: 1000, Q: 9000 }, tell: "More slowly. The larger capacitor holds this charge at half the voltage, so the current starts half as strong and lasts twice as long." },
  ],
};

// ---------- a coil switched on and off ----------
/** Amperes: after the source is switched on, and after it is taken out of the circuit. */
export const coilOn = ({ emf, R, L, t }: Values, at = t): number => (emf / R) * (1 - Math.exp((-R * at) / L));
export const coilOff = ({ emf, R, L, t }: Values, at = t): number => (emf / R) * Math.exp((-R * at) / L);
const coils: Live = {
  id: "coil-switch", entries: ["rl-current-growth", "rl-current-decay"], title: "Switch a coil on and off", w: 360, h: 238, moves: true, keeps: true, runs: "t",
  caption: "Left: a battery, a resistor and a coil in one loop. Right: the current against time, always on the same axes. Solid: the battery is switched on at time zero. Dashed: the current was flowing steadily, and at time zero the battery is taken out while the loop stays closed. The arrows on the left are these two currents (none below 0.08 A). Press Play to let the time run, at true speed.",
  controls: [
    { s: "t", name: "time since the switching", unit: "s", min: 0, max: 5, step: 0.05, start: 1 },
    { s: "R", name: "resistance", unit: "ohm", min: 2, max: 10, step: 0.1, start: 3 },
    { s: "L", name: "self-inductance of the coil", unit: "H", min: 1, max: 10, step: 0.1, start: 4 },
    { s: "emf", name: "emf of the battery", unit: "V", min: 1, max: 4, step: 0.1, start: 4 },
  ],
  finds: { "rl-current-growth": (v) => coilOn(v), "rl-current-decay": (v) => coilOff(v) },
  draw(v, _t, kept) {
    const [l, r, a, b] = [22, 116, 56, 196], my = (a + b) / 2, px = (t: number): number => G.x + (t / 5) * G.w, py = (I: number): number => G.y - (I / 2) * G.h, at = (f: typeof coilOn, w: Values) => (x: number): number => py(f(w, ((x - G.x) / G.w) * 5));
    let s = path([[l, my - 5], [l, a], [l + 26, a], ...range(0, 6, 6).slice(1).map((i): P => [l + 26 + (i - 0.5) * 6.6, a + (i % 2 ? -8 : 8)]), [l + 66, a], [r, a], [r, my - 32]], "pp-line") + path([[r, my + 32], [r, b], [l, b], [l, my + 5]], "pp-line") + line(l - 13, my - 5, l + 13, my - 5, "pp-line") + line(l - 7, my + 5, l + 7, my + 5, "pp-ground");
    s += path(range(0, 4, 96).map((q): P => [r + 9 * Math.abs(Math.sin(q * Math.PI)), my - 32 + q * 16]), "pp-line") + text(l + 46, a - 14, sym("R"), "middle") + text(r - 8, my + 5, sym("L"), "end") + text(l + 18, my + 5, emfSign(), "start");
    const on = coilOn(v), off = coilOff(v), arr = (y: number, I: number, c: string): string => (I * 36 < 3 ? "" : arrow(l + 10, y, l + 10 + I * 36, y, c, Math.min(9, I * 22)));
    s += arr(a + 20, on, "pp-a pp-thick") + arr(a + 34, off, "pp-b pp-dash");
    s += axes(G.x, G.y, G.w + 14, G.h + 14, "", sym("I")) + line(G.x, py(v.emf / v.R), G.x + G.w, py(v.emf / v.R), "pp-c pp-dots");
    for (const q of [1, 2]) s += line(G.x - 4, py(q), G.x, py(q), "pp-line") + small(G.x - 6, py(q) + (q > 1 ? 11 : 5), `${q} A`, "end");
    for (const q of [1, 2, 3, 4, 5]) s += line(px(q), G.y, px(q), G.y + 4, "pp-line") + (q % 2 ? small(px(q), G.y + 18, `${q} s`, "middle") : "");
    if (kept) s += curve(px(0), px(5), at(coilOn, kept), "pp-thin pp-kept") + curve(px(0), px(5), at(coilOff, kept), "pp-thin pp-kept");
    s += curve(px(0), px(5), at(coilOff, v), "pp-b pp-dash", 160) + curve(px(0), px(5), at(coilOn, v), "pp-a", 160);
    return s + dot(px(v.t), py(off), 4.5, "pp-b pp-full") + dot(px(v.t), py(on), 5.5, "pp-a pp-full") + small(G.x + 10, G.y + 34, "solid: on, dashed: off");
  },
  says(v) {
    const p = Math.max(1e-6, Math.exp((-v.R * v.t) / v.L) * 100); // it never quite ends
    return `The time constant L/R is ${say(v.L / v.R, "s")}. Switched on, the current has reached ${share(100 - p, 3)} of its final ${say(v.emf / v.R, "A")}. Switched off, ${share(p, 3)} of that is still flowing.`;
  },
  guesses: [
    { ask: "Take a coil with twice the self-inductance. Is the final current smaller?", from: { t: 1, R: 3, L: 3, emf: 4 }, to: { t: 1, R: 3, L: 6, emf: 4 }, tell: "No, it is the same, but it takes twice as long to come near it. A coil only resists changes of the current." },
    { ask: "Double the resistance. Does the current settle sooner or later?", from: { t: 1, R: 3, L: 6, emf: 4 }, to: { t: 1, R: 6, L: 6, emf: 4 }, tell: "Sooner, in half the time, but at half the current. A capacitor behaves the other way: there, more resistance makes it slower." },
    { ask: "Double the voltage. Does the current reach half of its final value sooner?", from: { t: 1, R: 3, L: 4, emf: 2 }, to: { t: 1, R: 3, L: 4, emf: 4 }, tell: "No, at the same moment. Every point of both curves is twice as high, but the pace depends only on L and R." },
  ],
};

// ---------- sampling ----------
const RATE = 44.1; // samples in a millisecond
/** The tone in kHz that comes back from the samples; below zero where its curve runs the other way. */
export const heardAs = (W: number): number => W - RATE * Math.round(W / RATE);
const sampling: Live = {
  id: "sampling", entries: ["sampling-theorem"], title: "Hide a tone from the samples", w: 360, h: 232, unit: "us",
  caption: "Above: a pure tone, and the moments at which it is measured (dots), always 44 100 times a second, or every 22.7 µs. Below: the same dots, with the slowest tone that fits them all. This is what a player that lets nothing through above 22.05 kHz makes of them. The strip shows 0.4 thousandths of a second.",
  controls: [{ s: "W", name: "frequency of the tone", unit: "kHz", min: 2, max: 40, step: 0.5, start: 10 }],
  finds: { "sampling-theorem": (v) => 1000 / (2 * v.W) },
  draw(v) {
    const x0 = 10, k = 340 / 0.4, amp = 34, tone = (f: number, y: number) => (x: number): number => y - amp * Math.sin((TAU * f * (x - x0)) / k), wrong = v.W > RATE / 2, f = wrong ? heardAs(v.W) : v.W;
    let s = "";
    for (const y of [68, 178]) s += line(x0, y, 350, y, "pp-thin");
    s += curve(x0, 350, tone(v.W, 68), "pp-a", 500) + curve(x0, 350, tone(f, 178), wrong ? "pp-b" : "pp-a", 500);
    for (let i = 0; i / RATE <= 0.4; i++) { const x = x0 + (i / RATE) * k, q = amp * Math.sin((TAU * v.W * i) / RATE); s += line(x, 68, x, 68 - q, "pp-thin pp-dots") + line(x, 178, x, 178 - q, "pp-thin pp-dots") + dot(x, 68 - q, 3.6, "pp-line pp-full") + dot(x, 178 - q, 3.6, "pp-line pp-full"); }
    return s + small(8, 20, `the tone: ${say(v.W, "kHz", 3)}`) + line(0, 116, 360, 116, "pp-line") + small(8, 134, `out of the samples: ${say(Math.abs(f), "kHz", 3)}${wrong ? " (wrong)" : ""}`);
  },
  says(v) {
    const per = RATE / v.W, near = Math.abs(per - 2) < 0.05 ? 4 : 3, need = `This tone needs samples less than ${say(1000 / (2 * v.W), "us", near)} apart`, are = say(1000 / RATE, "us", near), count = say(per, "", near);
    if (Math.abs(per - 2) < 0.001) return "This is the limit: two samples in each cycle, to within a thousandth. Nothing is certain here.";
    return per > 2 ? `${need}; here they are ${are} apart, which is close enough. There are ${count} samples in each cycle, more than two, so no other tone below 22.05 kHz fits the dots, and nothing is lost.` : `${need}, but here they are ${are} apart. There are only ${count} samples in each cycle, fewer than two. A lower tone fits the same dots, and nobody can tell the two apart afterwards.`;
  },
  guesses: [
    { ask: "At 20 kHz the dots look like a jumble. Is the tone lost?", from: { W: 5 }, to: { W: 20 }, tell: "No. There are still 2.2 samples in each cycle, and only one tone below 22.05 kHz goes through all of them." },
    { ask: "Double the tone to 40 kHz. What comes out of the samples?", from: { W: 20 }, to: { W: 40 }, tell: "A tone of 4.1 kHz, which was never there. This is called aliasing, and it is why everything above the limit has to be filtered out first." },
    { ask: "Raise the tone from 30 to 40 kHz. Does the false tone rise too?", from: { W: 30 }, to: { W: 40 }, tell: "No, it falls, from 14.1 to 4.1 kHz. Beyond the limit, the false tone runs backwards." },
  ],
};

// ---------- amplifiers with an op-amp ----------
/** The output in volts, read off the straight line of the potential along the two resistors. */
export const leverOut = (invert: boolean, v: Values): number => (invert ? 0 + ((0 - v.V_in) / v.R_in) * v.R_f : v.V_in + (v.V_in / v.R_0) * v.R_f);
const amplifier = (invert: boolean): Live => {
  const Ra = invert ? "R_in" : "R_0", x0 = 22, k = 4, y0 = 100, V = 7.2;
  return {
    id: invert ? "amplifier-inverting" : "amplifier-same-sign", entries: [invert ? "inverting-amplifier" : "non-inverting-amplifier"], title: invert ? "A lever for voltages" : "Lift a voltage by its end", w: 360, h: 238, unit: "V", keeps: true,
    caption: `Bottom: the two resistors of the circuit, as long as their resistance is large. The same current flows through both, so the potential along them (top) is one straight line. The op-amp sets the output at the right-hand end so that the point between the resistors ${invert ? "stays at 0 V, like the pivot of a lever" : "is at the input voltage, while the left-hand end is connected to earth"}. The op-amp itself is not drawn. It needs supply voltages beyond the output, here more than ${invert ? 12 : 11} V each way.`,
    controls: [
      { s: "V_in", name: "input voltage", unit: "V", min: invert ? -2 : -1, max: invert ? 2 : 1, step: invert ? 0.1 : 0.05, start: invert ? 1 : 0.5 },
      { s: "R_f", name: "feedback resistor", unit: "kohm", min: invert ? 5 : 0, max: invert ? 60 : 50, step: 1, start: 40 },
      { s: Ra, name: invert ? "input resistor" : "resistor to earth", unit: "kohm", min: invert ? 10 : 5, max: 20, step: 0.5, start: invert ? 10 : 8 },
    ],
    finds: { [invert ? "inverting-amplifier" : "non-inverting-amplifier"]: (v) => leverOut(invert, v) },
    draw(v, _t, kept) {
      const a = x0 + v[Ra] * k, e = a + v.R_f * k, out = leverOut(invert, v), y = (q: number): number => y0 - q * V, yb = 214;
      const lever = (w: Values, c: string): string => { const p = x0 + w[Ra] * k; return path([[x0, y(invert ? w.V_in : 0)], [p, y(invert ? 0 : w.V_in)], [p + w.R_f * k, y(leverOut(invert, w))]], c); };
      let s = line(8, y0, 352, y0, "pp-thin") + small(354, y0 - 5, "0 V", "end");
      for (const q of [10, -10]) s += line(348, y(q), 354, y(q), "pp-line") + small(344, y(q) + 5, `${q < 0 ? "−" : ""}10 V`, "end");
      if (kept) s += lever(kept, "pp-thin pp-kept");
      for (const [x, q] of [[x0, invert ? v.V_in : 0], [a, invert ? 0 : v.V_in], [e, out]]) s += line(x, y(q), x, yb, "pp-thin pp-dots");
      s += lever(v, "pp-a pp-thick") + vector(invert ? x0 : a, y0, 0, y(v.V_in) - y0, "pp-b pp-thick") + vector(e, y0, 0, y(out) - y0, "pp-c pp-thick") + (invert ? area([[a, y0], [a - 7, y0 + 13], [a + 7, y0 + 13]], "pp-block") : dot(x0, y0, 4, "pp-line pp-full"));
      s += line(8, yb, Math.min(352, e + 14), yb, "pp-line") + box(x0 + 3, yb - 9, a - x0 - 6, 18) + (e - a > 8 ? box(a + 3, yb - 9, e - a - 6, 18) : "") + (a - x0 > 30 ? text((x0 + a) / 2, yb + 5, sym("R", invert ? "in" : "0")) : "") + (e - a > 26 ? text((a + e) / 2, yb + 5, sym("R", "f")) : "");
      return s + small(invert ? x0 : a, 235, "in", "middle") + (e - a > 26 || invert ? small(e, 235, "out", "middle") : "") + (invert ? "" : small(6, v.V_in < 0 ? y0 - 10 : y0 + 20, "earth"));
    },
    says(v) {
      const g = v.R_f / v[Ra];
      if (Math.abs(v.V_in) < 1e-9) return "With no input there is no output, whatever the resistors are.";
      if (invert && Math.abs(g - 1) < 0.005) { const w = Math.abs(g - 1) < 1e-9 ? "" : "almost "; return `The two arms are ${w}equally long, so the output is ${w}as large as the input, with the opposite sign.`; }
      if (invert) return `The right-hand arm is ${say(g, "", 3)} times as long as the left-hand one, so the output is ${g < 1 ? "smaller than the input" : "that many times the input"}, with the opposite sign.`;
      return v.R_f === 0 ? "With a plain wire in place of the feedback resistor (0 Ω), the output copies the input." : g < 0.005 ? "The feedback resistor is so small that the output is almost a copy of the input." : `The whole line is ${say(1 + g, "", 3)} times as long as the piece up to the input, so the output is that many times the input, with the same sign.`;
    },
    guesses: invert ? [
      { ask: "Make both resistors twice as large. How does the output change?", from: { V_in: 1.5, R_f: 30, R_in: 10 }, to: { V_in: 1.5, R_f: 60, R_in: 20 }, tell: "Not at all: −4.5 V both times. Only the ratio of the two resistors counts, as with the arms of a lever." },
      { ask: "Can this circuit also make a voltage smaller?", from: { V_in: 2, R_f: 40, R_in: 20 }, to: { V_in: 2, R_f: 5, R_in: 20 }, tell: "Yes. With a feedback resistor smaller than the input resistor, only a quarter of the input comes out here, with its sign changed." },
    ] : [
      { ask: "Take the feedback resistor down to zero. Is the output zero as well?", from: { V_in: 1, R_f: 30, R_0: 10 }, to: { V_in: 1, R_f: 0, R_0: 10 }, tell: "No, it is equal to the input. The gain is 1 plus the ratio of the resistors, so it never falls below 1." },
      { ask: "Make the feedback resistor twice as large. Does the output double?", from: { V_in: 1, R_f: 20, R_0: 10 }, to: { V_in: 1, R_f: 40, R_0: 10 }, tell: "Not quite: from 3 V to 5 V. Only the part above the input doubles, from 2 V to 4 V." },
    ],
  };
};

export const ELECTRIC = [coulomb, around, twoCharges("field"), twoCharges("force"), nearFar("disk"), nearFar("segment"), ball, turning, fluxes, gap, slope, dipoleMap, plates, round("sphere"), round("cylinder"), threeC, slab("field"), slab("C"), slab("U"), store,
  drifting, wire, heater("V"), heater("I"), threeR, batteries("one"), batteries("row"), batteries("side"), junction, fading("q"), fading("I"), outflowing, coils, sampling, amplifier(true), amplifier(false)];
