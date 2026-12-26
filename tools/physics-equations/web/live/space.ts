// Adjustable drawings of orbits, spaceflight, planets and stars.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, sym, text } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { TAU, clip, curve, type P } from "./parts.ts";

const BIG_G = 6.6743e-11, MU = 398600, EARTH = 6378, KB = 1.380649e-23, LIGHT = 299792.458;
const small = (x: number, y: number, s: string, anchor = "start", cls = ""): string => text(x, y, s, anchor, `pp-small ${cls}`.trim());
/** A length on the drawing's own scale. */
const ruler = (x: number, y: number, w: number, name: string): string => line(x, y, x + w, y, "pp-line") + line(x, y - 4, x, y + 4, "pp-line") + line(x + w, y - 4, x + w, y + 4, "pp-line") + small(x + w + 6, y + 5, name);
/** A name with a value under it, and the kept value under that. */
const row = (x: number, y: number, name: string, now: number, unit: string, old?: number): string => small(x, y, name) + text(x, y + 19, say(now, unit), "start") + (old !== undefined && Math.abs(old - now) > 1e-6 * Math.abs(now) ? small(x, y + 36, `was ${say(old, unit)}`) : "");
/** A share as a percentage. One that is not quite the whole says so. */
const pct = (x: number, sig = 3): string => { const s = say(100 * x, "", sig); return s === "100" && Math.abs(x - 1) > 1e-9 ? `${x < 1 ? "almost" : "about"} 100%` : `${s}%`; };
const at = (x: number, y: number, r: number, u: number): P => [x + r * Math.cos(u), y - r * Math.sin(u)];
/** An ellipse about the body at (x, y), with its closest point in the direction w. */
const ellipse = (x: number, y: number, a: number, e: number, cls: string, w = 0): string => path(range(0, TAU, 120).map((E): P => { const p = a * (Math.cos(E) - e), q = a * Math.sqrt(1 - e * e) * Math.sin(E); return [x + p * Math.cos(w) - q * Math.sin(w), y - p * Math.sin(w) - q * Math.cos(w)]; }), cls);
/** Place in an orbit with a = 1, from the body in it, after a share f of the period, with the closest point on the right. */
export function place(f: number, e: number): P {
  const m = TAU * (f - Math.floor(f));
  let E = e < 0.8 ? m : Math.PI;
  for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
  return [Math.cos(E) - e, Math.sqrt(1 - e * e) * Math.sin(E)];
}

// ---------- the shape of a closed orbit ----------
/** Closest and farthest distance, half of the short width, and the parameter p, in the unit of a. */
export const oval = (a: number, e: number): { rp: number; ra: number; b: number; p: number } => ({ rp: a * (1 - e), ra: a * (1 + e), b: a * Math.sqrt(1 - e * e), p: a * (1 - e * e) });
/** Share of the time that is spent farther away than a. */
export const outside = (e: number): number => 0.5 + e / Math.PI;
const shapeOf = (far: boolean): Live => {
  const s = far ? "epsilon" : "e", K = 62, cx = 104, cy = 112;
  return {
    id: far ? "far-end" : "near-end", entries: far ? ["apoapsis-distance"] : ["periapsis-distance", "ellipse-semi-minor-axis", "ellipse-orbit-parameter"], title: far ? "Where does it spend its time?" : "Stretch the orbit", w: 360, h: 230, unit: "au", moves: false, keeps: true,
    caption: far ? "The orbit of a small body round the Sun, to scale but for the size of the Sun (brown). The green line is the farthest distance. The 24 dots are the places of the body at equal steps of time, so they crowd where it is slow. The small cross is the centre of the orbit."
      : "The orbit of a small body round the Sun, to scale but for the size of the Sun (brown). The cross is the centre of the orbit. The thick brown line is the closest distance, and the green line is half of the shortest width. The dashed line p is the distance to the orbit straight to the side of the Sun.",
    controls: [
      { s, name: "eccentricity", unit: "", min: 0, max: 0.95, step: 0.01, start: 0.5, marks: [["Circle", 0], ["Orbit of Mars", 0.09], ["Orbit of Mercury", 0.21]] },
      { s: "a", name: "semi-major axis, half the length of the orbit", unit: "au", min: 0.5, max: 1.5, step: 0.05, start: 1.2 },
    ],
    finds: far ? { "apoapsis-distance": (v) => oval(v.a, v[s]).ra } : { "periapsis-distance": (v) => oval(v.a, v[s]).rp, "ellipse-semi-minor-axis": (v) => oval(v.a, v[s]).b, "ellipse-orbit-parameter": (v) => oval(v.a, v[s]).p },
    draw(v, _t, kept) {
      const e = v[s], a = v.a * K, o = oval(v.a, e), k = kept && oval(kept.a, kept[s]), fx = cx + a * e, end = cx + a;
      let g = (kept ? ellipse(cx + kept.a * K * kept[s], cy, kept.a * K, kept[s], "pp-thin pp-kept") : "") + line(cx - a, cy, end, cy, "pp-thin") + ellipse(fx, cy, a, e, "pp-a");
      if (far) g += range(0, 23 / 24, 23).map((f) => { const [x, y] = place(f, e); return dot(fx + a * x, cy - a * y, 3, "pp-a pp-full"); }).join("") + line(cx - a, cy, fx, cy, "pp-c pp-thick") + (o.b * K > 40 ? text((cx - a + fx) / 2, cy + 20, sym("r", "a"), "middle", "pp-on") : cx - a > 32 ? text(cx - a - 8, cy + 5, sym("r", "a"), "end", "pp-on") : text((cx - a + fx) / 2, cy + o.b * K + 20, sym("r", "a"), "middle", "pp-on"));
      else g += line(cx, cy, cx, cy - o.b * K, "pp-c") + text(cx - 7, cy - (o.b * K) / 2 + 5, sym("b"), "end", "pp-on") + line(fx, cy, fx, cy + o.p * K, "pp-line pp-dash") + text(fx - 6, cy + Math.max(12, o.p * K * 0.6) + 5, sym("p"), "end", "pp-on") + line(fx, cy, end, cy, "pp-b pp-thick") + text(end + 7, cy + 5, sym("r", "p"), "start", "pp-on");
      g += line(cx - 5, cy, cx + 5, cy, "pp-line") + line(cx, cy - 5, cx, cy + 5, "pp-line") + dot(fx, cy, 5, "pp-b pp-full");
      return g + (far ? row(238, 40, "farthest", o.ra, "au", k?.ra) + row(238, 116, "closest", o.rp, "au", k?.rp) : row(238, 24, `closest, ${sym("r", "p")}`, o.rp, "au", k?.rp) + row(238, 94, `half the width, ${sym("b")}`, o.b, "au", k?.b) + row(238, 164, sym("p"), o.p, "au", k?.p)) + ruler(8, 222, K / 2, "0.5 au");
    },
    says(v) {
      const e = v[s];
      if (e > 0 && e < 0.005) return far ? "The orbit is almost a circle. The body is always almost equally far away and equally fast." : "The orbit is almost a circle, with the Sun almost in the middle. The closest distance, half the width and p are all almost equal to a.";
      if (e === 0) return far ? "The orbit is a circle. The body is always equally far away and equally fast." : "The orbit is a circle with the Sun in the middle. The closest distance, half the width and p are all equal to a.";
      return far ? `The body spends ${pct(outside(e))} of its time farther from the Sun than a, because it is slow out there.`
        : `The Sun lies ${say(100 * e, "", 3)}% of the way from the centre to the end of the orbit. ${e < 0.05 ? "The orbit is narrower than it is long by less than 0.2%." : `${e > 0.8 ? "The orbit is" : "Yet the orbit is still"} ${pct(Math.sqrt(1 - e * e))} as wide as it is long.`}`;
    },
    guesses: far ? [
      { ask: "Turn a circle into an orbit with an eccentricity of 0.5, equally long. Does the farthest distance double?", from: { a: 1.2, epsilon: 0 }, to: { a: 1.2, epsilon: 0.5 }, tell: "No, it grows by half. It could never double in a closed orbit, because the eccentricity stays below 1." },
      { ask: "Stretch it to 0.9. How much of its time does the body now spend in the far half?", from: { a: 1.2, epsilon: 0.2 }, to: { a: 1.2, epsilon: 0.9 }, tell: "79% of it, up from 56%. It falls in quickly, whips round the Sun and spends most of its time far out." },
    ] : [
      { ask: "Raise the eccentricity from 0 to 0.5. Does the orbit look much flatter?", from: { a: 1.2, e: 0 }, to: { a: 1.2, e: 0.5 }, tell: "Hardly: it is only 13% narrower. But the Sun has moved halfway to one end, so the closest distance is halved." },
      { ask: "Now from 0.5 to 0.9. Which shrinks more, the width or the closest distance?", from: { a: 1.2, e: 0.5 }, to: { a: 1.2, e: 0.9 }, tell: "The closest distance: it drops to a fifth. The width only drops to about half." },
      { ask: "Stretch a circle to an eccentricity of 0.7 without making it longer. What happens to p?", from: { a: 1.2, e: 0 }, to: { a: 1.2, e: 0.7 }, tell: "It drops to about half, 51%. It falls with the square of the eccentricity, slowly at first and then fast." },
    ],
  };
};

// ---------- the two ends of an orbit round Earth ----------
export const eccentricity = ({ r_a, r_p }: Values): number => (r_a - r_p) / (r_a + r_p);
/** Speeds in km/s at the closest and the farthest point. */
export const endSpeeds = ({ m_p, r_a, r_p }: Values): [number, number] => { const v = Math.sqrt((2 * BIG_G * m_p * 1e-9 * r_a) / ((r_a + r_p) * r_p)); return [v, (v * r_p) / r_a]; };
const twoEnds = (fast: boolean): Live => {
  const K = 0.0058, fx = 262, cy = 120, S = 9;
  return {
    id: fast ? "end-speeds" : "two-ends", entries: fast ? ["periapsis-speed", "apoapsis-speed"] : ["ellipse-eccentricity-distances"], title: fast ? "Raise the far end" : "Make an orbit from two distances", w: 360, h: 240, ...(fast ? { unit: "km/s" } : {}), moves: false, keeps: true,
    caption: `${fast ? "A planet of Earth's size" : "Earth"} and the orbit of a satellite, to scale. The closest point is on the right and the farthest on the left, and both distances are counted from the centre of ${fast ? "the planet" : "Earth"}. ${fast ? "The arrows are the velocities at the two ends, on one scale. No engine runs and there is no air." : "The cross is the centre of the orbit."}`,
    controls: [
      { s: "r_a", name: "farthest distance", unit: "km", min: 12000, max: 30000, step: 100, start: 21000 },
      { s: "r_p", name: "closest distance", unit: "km", min: 7000, max: 12000, step: 100, start: fast ? 8000 : 9600 },
      ...(fast ? [{ s: "m_p", name: "mass of the planet", unit: "kg", min: 3e24, max: 9e24, step: 1e22, start: 5.97e24, more: true, marks: [["Earth", 5.97e24]] as [string, number][] }] : []),
    ],
    finds: fast ? { "periapsis-speed": (v) => endSpeeds(v)[0], "apoapsis-speed": (v) => endSpeeds(v)[1] } : { "ellipse-eccentricity-distances": eccentricity },
    draw(v, _t, kept) {
      const e = eccentricity(v), a = ((v.r_a + v.r_p) / 2) * K, x1 = fx - v.r_a * K, x2 = fx + v.r_p * K, mid = (x1 + x2) / 2;
      let g = dot(fx, cy, EARTH * K, "pp-block") + small(fx, cy + 22, fast && Math.abs(v.m_p - 5.97e24) > 1e22 ? "planet" : "Earth", "middle") + (kept ? ellipse(fx, cy, ((kept.r_a + kept.r_p) / 2) * K, eccentricity(kept), "pp-thin pp-kept") : "") + ellipse(fx, cy, a, e, "pp-a") + line(x1, cy, fx, cy, "pp-c") + line(fx, cy, x2, cy, "pp-b") + dot(fx, cy, 3, "pp-line pp-full") + text((x1 + fx - EARTH * K) / 2 - 6, cy - 8, sym("r", "a"), "middle", "pp-on") + text(fx + (v.r_p * K) / 2, cy - 8, sym("r", "p"), "middle", "pp-on");
      if (fast) {
        const [p, q] = endSpeeds(v), old = kept && endSpeeds(kept);
        if (kept && old) g += arrow(fx + kept.r_p * K, cy, fx + kept.r_p * K, cy - old[0] * S, "pp-thin pp-kept") + arrow(fx - kept.r_a * K, cy, fx - kept.r_a * K, cy + old[1] * S, "pp-thin pp-kept");
        g += arrow(x2, cy, x2, cy - p * S, "pp-b pp-thick") + arrow(x1, cy, x1, cy + q * S, "pp-c pp-thick") + dot(x2, cy, 4, "pp-line pp-full") + dot(x1, cy, 4, "pp-line pp-full") + text(x2 + 5, cy + 19, sym("v", "p"), "start", "pp-on") + text(x1 - 8, cy + 14, sym("v", "a"), "end", "pp-on");
        g += small(4, 16, `near: ${say(p, "km/s")}`) + small(4, 33, `far: ${say(q, "km/s")}`);
      } else g += line(mid - 5, cy, mid + 5, cy, "pp-line") + line(mid, cy - 5, mid, cy + 5, "pp-line");
      return g + ruler(4, 230, 10000 * K, "10 000 km");
    },
    says(v) {
      const e = eccentricity(v), f = v.r_a / v.r_p;
      if (f < 1.005) return f === 1 ? `Both distances are equal, so the orbit is a circle${fast ? " and the speed is the same everywhere" : ""}.` : `Both distances are almost equal, so the orbit is almost a circle${fast ? " and the speed hardly changes" : ""}.`;
      return fast ? `The far end is ${say(f, "", 3)} times as far away as the near end, and the satellite is exactly that many times slower there.` : `The far end is ${say(f, "", 3)} times as far away as the near end. Any other orbit with this ratio, large or small, has the same shape. This one is ${e < 0.05 ? "narrower than it is long by less than 0.2%" : `${pct(Math.sqrt(1 - e * e))} as wide as it is long`}.`;
    },
    guesses: fast ? [
      { ask: "Raise only the far end, from 12 000 to 30 000 km. How much more speed does the satellite need at the near end?", from: { r_a: 12000, r_p: 8000, m_p: 5.97e24 }, to: { r_a: 30000, r_p: 8000, m_p: 5.97e24 }, tell: "Only 1.1 km/s more: 8.9 instead of 7.7 km/s. At the far end it is now slower than before, less than half as fast." },
      { ask: "Now lift the near end instead. What happens to the speed at the far end?", from: { r_a: 30000, r_p: 7000, m_p: 5.97e24 }, to: { r_a: 30000, r_p: 12000, m_p: 5.97e24 }, tell: "It grows, by 23%. So a push at the far end is what lifts the near end." },
      { ask: "Make the planet three times as heavy, with the same orbit. Is everything three times as fast?", from: { r_a: 21000, r_p: 12000, m_p: 3e24 }, to: { r_a: 21000, r_p: 12000, m_p: 9e24 }, tell: "No, both speeds grow by the square root of three, 1.73 times. The orbit is the same, but the satellite has to go round it faster." },
    ] : [
      { ask: "Start with a circle and move the far end out to twice the distance. Is the eccentricity a half?", from: { r_a: 12000, r_p: 12000 }, to: { r_a: 24000, r_p: 12000 }, tell: "No, a third. The difference of the two distances is compared with their sum, which is three times the closest distance." },
      { ask: "Shrink both distances by the same factor. Does the eccentricity shrink too?", from: { r_a: 24000, r_p: 12000 }, to: { r_a: 14000, r_p: 7000 }, tell: "No, it stays a third. It describes the shape, not the size." },
    ],
  };
};

// ---------- the two parts of the velocity ----------
/** Speeds across the line to Earth and along it (km/s), the angle of the path in degrees, and the distance in km. */
export function split(h: number, e: number, nu: number, mu = MU): { across: number; along: number; phi: number; r: number } {
  const across = (mu / h) * (1 + e * Math.cos(nu * DEG)), along = Math.abs(Math.abs(nu) - 90) === 90 || nu === 0 ? 0 : (mu / h) * e * Math.sin(nu * DEG);
  return { across, along, phi: Math.atan2(along, across) / DEG, r: (h * h) / mu / (1 + e * Math.cos(nu * DEG)) };
}
const PLAIN = 66000; // angular momentum per kilogram of the orbit that is drawn where it has no slider
const parts = (angle: boolean): Live => {
  const K = 0.0034, fx = 146, fy = 112, ox = 212, oy = 132, S = 13, of = (v: Values): ReturnType<typeof split> => split(v.h ?? PLAIN, v.e, v.nu, v.mu ?? MU);
  return {
    id: angle ? "climb-angle" : "velocity-parts", entries: angle ? ["flight-path-angle"] : ["orbit-perpendicular-velocity", "orbit-radial-velocity"], title: angle ? "Where does it climb most steeply?" : "Follow the velocity round the orbit", w: 360, h: 226, unit: angle ? "deg" : "km/s", moves: false, keeps: true,
    caption: `Left: a satellite and Earth, to scale. It goes round anticlockwise. Drag it along its orbit. Right: its velocity (navy), turned so that Earth is straight below. Dashed green is the part across the line to Earth, and brown the part away from Earth. As the satellite goes round, the tip of the navy arrow runs along the dotted circle. The arrow on the left is drawn at about half the scale of the picture on the right.`,
    controls: [
      { s: "nu", name: "angle from the closest point, seen from Earth", unit: "deg", min: -180, max: 180, step: 1, start: 70 },
      { s: "e", name: "eccentricity", unit: "", min: 0, max: 0.6, step: 0.01, start: 0.5, marks: [["Circle", 0]] },
      ...(angle ? [] : [{ s: "h", name: "angular momentum per kilogram", unit: "km^2/s", min: 64000, max: 80000, step: 500, start: 70000 }, { s: "mu", name: "gravitational parameter of Earth", unit: "km^3/s^2", min: MU, max: MU, step: 1, start: MU, more: true }]),
    ],
    finds: angle ? { "flight-path-angle": (v) => of(v).phi } : { "orbit-perpendicular-velocity": (v) => of(v).across, "orbit-radial-velocity": (v) => of(v).along },
    draw(v, _t, kept) {
      const q = of(v), u = v.nu * DEG, [x, y] = at(fx, fy, q.r * K, u), a = ((v.h ?? PLAIN) ** 2 / MU / (1 - v.e ** 2)) * K, c = Math.cos(u), s = Math.sin(u), k = 7, vx = k * (q.along * c - q.across * s), vy = -k * (q.along * s + q.across * c), m = MU / (v.h ?? PLAIN);
      let g = "";
      if (kept) { const o = of(kept); g += ellipse(fx, fy, ((kept.h ?? PLAIN) ** 2 / MU / (1 - kept.e ** 2)) * K, kept.e, "pp-thin pp-kept") + arrow(ox, oy, ox + o.across * S, oy - o.along * S, "pp-thin pp-kept"); }
      g += ellipse(fx, fy, a, v.e, "pp-line") + dot(fx, fy, EARTH * K, "pp-block") + line(fx, fy, x, y, "pp-thin") + (Math.abs(v.nu) > 12 ? arc(fx, fy, 14, 0, u, "pp-line") : "") + arrow(x, y, x + vx, y + vy, "pp-a") + dot(x, y, 5, "pp-a pp-full");
      const X = ox + q.across * S, Y = oy - q.along * S, up = q.along >= 0 ? 1 : -1;
      g += line(ox, oy + 60, ox, oy - 60, "pp-thin") + line(ox + q.across * S, oy, 356, oy, "pp-thin") + small(ox - 2, oy - 68, "away from Earth ↑") + small(356, oy + 76, "across →", "end") + dot(ox + m * S, oy, Math.max(0.5, v.e * m * S), "pp-line pp-dots") + dot(ox + m * S, oy, 2, "pp-line pp-full");
      g += line(ox, oy, X, oy, "pp-c pp-dash pp-thick") + (Math.abs(Y - oy) > 2 ? line(X, oy, X, Y, "pp-b") : "") + arrow(ox, oy, X, Y, "pp-a pp-thick");
      if (Math.abs(q.phi) > 5) g += arc(ox, oy, 34, 0, q.phi * DEG, "pp-line") + text(ox + 44 * Math.cos((q.phi / 2) * DEG), oy - 44 * Math.sin((q.phi / 2) * DEG) + (up > 0 ? 4 : 6), sym("φ"), "middle", "pp-on");
      return g + (angle ? text(ox, 28, `${sym("φ")} = ${say(q.phi, "deg")}`, "start") : small(ox, 18, `${sym("v", "⊥")} = ${say(q.across, "km/s")}`) + small(ox, 38, `${sym("v", "r")} = ${say(q.along, "km/s")}`)) + ruler(6, 218, 10000 * K, "10 000 km");
    },
    says(v) {
      const q = of(v), best = Math.acos(-v.e) / DEG;
      if (v.e > 0 && v.e < 0.005) return "The orbit is almost a circle. The satellite hardly climbs or sinks, and its speed hardly changes.";
      if (v.e === 0) return "The orbit is a circle. The satellite never climbs or sinks, and its speed never changes.";
      if (Math.abs(q.along) < 1e-9) return `This is the ${Math.abs(v.nu) < 90 ? "closest" : "farthest"} point. Here the satellite moves straight across the line to Earth, neither up nor down.`;
      return `The satellite ${v.nu > 0 ? "climbs" : "sinks"}. ` + (angle ? `On this orbit its path is steepest at ${say(best, "deg")} on the way out and −${say(best, "deg")} on the way back.` : `It moves away from Earth fastest at 90° and comes closer fastest at −90°. There, the brown part is ${say(v.e, "", 2)} times the green one.`);
    },
    handle: { at: (v) => at(fx, fy, of(v).r * K, v.nu * DEG), drag: (x, y, v) => ({ ...v, nu: Math.atan2(fy - y, x - fx) / DEG }) },
    guesses: angle ? [
      { ask: "At 90° the satellite moves away from Earth fastest. Is its path also steepest there?", from: { nu: 90, e: 0.5 }, to: { nu: 120, e: 0.5 }, tell: "No, further on, at 120° on this orbit: 30° instead of 26.6°. It climbs a little more slowly there, but its speed across has dropped even more." },
      { ask: "What does the angle look like at the mirror place, on the way back?", from: { nu: 120, e: 0.5 }, to: { nu: -120, e: 0.5 }, tell: "It is the same size but below zero: −30°. The satellite sinks as steeply as it climbed." },
      { ask: "At 90°, double the eccentricity. Does the angle double?", from: { nu: 90, e: 0.3 }, to: { nu: 90, e: 0.6 }, tell: "Not quite: from 16.7° to 31°. At 90° it is the tangent of the angle that doubles." },
    ] : [
      { ask: "Where does the satellite move away from Earth fastest?", from: { nu: 40, e: 0.5, h: 70000, mu: MU }, to: { nu: 90, e: 0.5, h: 70000, mu: MU }, tell: "At 90°, where the sine is largest. That holds for every eccentricity above zero." },
      { ask: "Give it a quarter more angular momentum. Is it faster?", from: { nu: 90, e: 0.5, h: 64000, mu: MU }, to: { nu: 90, e: 0.5, h: 80000, mu: MU }, tell: "No, it is slower: both parts drop to 80%. The orbit is much larger, and out there everything goes more slowly." },
      { ask: "At 90°, triple the eccentricity. Which part of the velocity changes?", from: { nu: 90, e: 0.2, h: 70000, mu: MU }, to: { nu: 90, e: 0.6, h: 70000, mu: MU }, tell: "Only the part away from Earth, which triples. The part across does not depend on the eccentricity here, because the cosine of 90° is zero." },
    ],
  };
};

// ---------- hovering over one place ----------
/** Distance in km at which a satellite keeps up with a planet that makes w turns a day. */
export const hoverAt = ({ mu, omega_E }: Values): number => Math.cbrt(mu / ((omega_E * TAU) / 86400) ** 2);
const hover: Live = {
  id: "hover", entries: ["geostationary-orbit-radius"], title: "Spin the planet, keep the satellite in place", w: 360, h: 236, unit: "km", moves: true, keeps: true,
  caption: "A planet of Earth's size and two satellites, seen from above the North Pole. Orbits and planet are to scale. The navy satellite is at the one distance where it goes round in step with the planet, so it stays above the brown mark on the equator. The green one is a fifth closer. When you press Play, a day takes ten seconds.",
  controls: [
    { s: "omega_E", name: "turns of the planet in 24 hours", unit: "rev/d", min: 0.8, max: 8, step: 0.0001, start: 1.0027 },
    { s: "mu", name: "gravitational parameter of the planet", unit: "km^3/s^2", min: 200000, max: 600000, step: 100, start: MU, marks: [["Earth", 398600], ["Venus", 324859]] },
  ],
  still: 1.2,
  finds: { "geostationary-orbit-radius": hoverAt },
  draw(v, t, kept) {
    const x = 116, y = 118, K = 0.0019, r = hoverAt(v) * K, R = EARTH * K, w = (TAU * v.omega_E * t) / 10, near = 0.8 * r, quick = w / 0.8 ** 1.5;
    let g = (kept ? dot(x, y, hoverAt(kept) * K, "pp-thin pp-kept") : "") + dot(x, y, r, "pp-a") + dot(x, y, near, "pp-c pp-dash") + dot(x, y, R, "pp-block") + line(...at(x, y, R, w), ...at(x, y, r, w), "pp-thin") + line(x, y, ...at(x, y, R, w), "pp-b pp-thick");
    g += dot(...at(x, y, near, quick), 4.5, "pp-c pp-full") + dot(...at(x, y, r, w), 5.5, "pp-a pp-full");
    return g + row(244, 40, "keeps in step at", hoverAt(v), "km", kept && hoverAt(kept)) + row(244, 124, "one turn takes", 24 / v.omega_E, "h", kept && 24 / kept.omega_E) + ruler(244, 214, 20000 * K, "20 000 km");
  },
  says(v) {
    return `The satellite hovers ${say(hoverAt(v) - EARTH, "km")} above the equator. The green one runs ahead: closer in, it needs only ${say(100 * 0.8 ** 1.5, "", 3)}% of the time for a round.`;
  },
  guesses: [
    { ask: "Let the planet spin eight times as fast. How much closer must the satellite be?", from: { omega_E: 1, mu: MU }, to: { omega_E: 8, mu: MU }, tell: "Four times closer to the centre. Eight squared is 64, and the cube root of 64 is 4." },
    { ask: "Make the planet's pull twice as strong. Must the satellite move closer or further out?", from: { omega_E: 1, mu: 300000 }, to: { omega_E: 1, mu: 600000 }, tell: "Further out, by 26%. At the old distance it would now need a higher speed to stay in orbit, and it would run ahead." },
  ],
};

// ---------- past a planet ----------
/** Eccentricity of the path (km, km/s, km³/s²), and the angle in degrees by which a path with that eccentricity is turned. */
export const passShape = ({ r_p, v_inf, mu }: Values): number => 1 + (r_p * v_inf ** 2) / mu;
export const turned = (e: number): number => (2 * Math.asin(1 / e)) / DEG;
const flyby = (plain: boolean): Live => {
  const cx = 122, cy = 100, W = 244, H = 236, K = 0.001, of = (v: Values): { e: number; r: number } => (plain ? { e: v.e, r: 34 } : { e: passShape(v), r: v.r_p * K });
  const way = (v: Values, cls: string): string => { const { e, r } = of(v), lim = Math.acos(-1 / e) * 0.9995; return path(range(-lim, lim, 400).map((u): P => { const q = (r * (1 + e)) / (1 + e * Math.cos(u)); return [cx + q * Math.sin(u), cy - q * Math.cos(u)]; }).filter(([x, y]) => Math.abs(x - cx) < 400 && y < 500), cls); };
  return {
    id: plain ? "bend" : "flyby", entries: plain ? ["flyby-turn-angle", "hyperbola-asymptote-angle"] : ["flyby-eccentricity"], title: plain ? "From a sharp turn to a straight line" : "Let a planet bend your path", w: 360, h: H, ...(plain ? { unit: "deg" } : {}), moves: false, keeps: true,
    caption: plain ? "Left: a spacecraft flies past a planet from left to right, always at the same closest distance (short line). Far away, it is seen from the planet in the direction of the dashed line, at the angle ν_∞ from the closest point. Right: the direction of flight long before and long after. The path is drawn as the planet sees it, and only its pull acts."
      : "Left: a spacecraft flies past a planet from left to right, with its engine off. The path is to scale and drawn as the planet sees it, but the size of the planet is not. The short line is the closest distance. Right: the direction of flight long before and long after. Only the planet's pull acts.",
    controls: plain ? [{ s: "e", name: "eccentricity of the path", unit: "", min: 1.05, max: 14, step: 0.0001, start: 1.5 }] : [
      { s: "v_inf", name: "speed far away, seen from the planet", unit: "km/s", min: 1, max: 20, step: 0.001, start: 4 },
      { s: "r_p", name: "closest distance to the planet's centre", unit: "km", min: 10000, max: 60000, step: 500, start: 20000 },
      { s: "mu", name: "gravitational parameter of the planet", unit: "km^3/s^2", min: 300000, max: 7000000, step: 10, start: MU, marks: [["Earth", 398600], ["Neptune", 6836530]] },
    ],
    finds: plain ? { "flyby-turn-angle": (v) => turned(v.e), "hyperbola-asymptote-angle": (v) => 90 + turned(v.e) / 2 } : { "flyby-eccentricity": passShape },
    draw(v, _t, kept) {
      const { e, r } = of(v), d = turned(e), h = (d / 2) * DEG, ox = 262, oy = 104, L = 58, lim = Math.PI / 2 + h, u = 0.32 * lim, q = (r * (1 + e)) / (1 + e * Math.cos(u)), q2 = (r * (1 + e)) / (1 + e * Math.cos(u + 0.04)), tip = (a: number): P => at(ox, oy, L, a);
      let g = clip("pass", 0, 0, W, H, (kept ? way(kept, "pp-thin pp-kept") : "") + way(v, "pp-a pp-thick") + arrow(cx + q * Math.sin(u), cy - q * Math.cos(u), cx + q2 * Math.sin(u + 0.04), cy - q2 * Math.cos(u + 0.04), "pp-a", 13)) + line(cx, cy, cx, cy - r, "pp-line");
      if (plain) g += line(cx, cy, cx + 112 * Math.sin(lim), cy - 112 * Math.cos(lim), "pp-c pp-dash") + arc(cx, cy, 22, 90 * DEG - lim, 90 * DEG, "pp-c") + text(cx + 38 * Math.sin(0.8), cy - 38 * Math.cos(0.8) + 12, sym("ν", "∞"), "middle", "pp-on");
      else if (r > 25) g += text(cx - 6, cy - r / 2 + 3, sym("r", "p"), "end", "pp-on");
      g += dot(cx, cy, 5.5, "pp-block") + line(W + 4, 8, W + 4, 228, "pp-thin") + arrow(ox, oy, ...tip(h), "pp-thin pp-dash") + arrow(ox, oy, ...tip(-h), "pp-a pp-thick") + dot(ox, oy, 3, "pp-line pp-full");
      if (d > 14) g += arc(ox, oy, 24, -h, h, "pp-line") + text(ox + 36, oy + 5, sym("δ"), "middle", "pp-on");
      return g + small(tip(h)[0] + 2, tip(h)[1] - 8, "before", "middle") + small(tip(-h)[0] + 2, tip(-h)[1] + 17, "after", "middle") + small(254, 202, "turned by") + text(254, 222, say(d, "deg"), "start") + (plain ? "" : ruler(6, 226, 50000 * K, "50 000 km"));
    },
    says(v) {
      if (plain) return `The path is turned by ${say(turned(v.e), "deg")}. The part of the turn after the closest point equals the part before it, so ν∞ is a right angle and half of the turn: ${say(90 + turned(v.e) / 2, "deg")}.`;
      const w = Math.sqrt(v.v_inf ** 2 + (2 * v.mu) / v.r_p);
      return `At the closest point it does ${say(w, "km/s")}. It leaves as fast as it came, ${say(v.v_inf, "km/s")}, as the planet sees it. Only the direction has changed.`;
    },
    guesses: plain ? [
      { ask: "Raise the eccentricity from 1.1 to 2. How much of the turn is left?", from: { e: 1.1 }, to: { e: 2 }, tell: "Less than half: 60° instead of 131°. Near 1, a small change in the eccentricity makes a large difference." },
      { ask: "Can the angle ν∞ ever reach 180°, straight away from the closest point?", from: { e: 2 }, to: { e: 1.05 }, tell: "No. Even here the angle stops at 162°. It would need an eccentricity of 1, and then the path is a parabola." },
      { ask: "At an eccentricity of 14, is the path straight?", from: { e: 2 }, to: { e: 14 }, tell: "Almost, but it is still turned by 8.2°. For large eccentricities, twice the eccentricity means about half the turn." },
    ] : [
      { ask: "Come in twice as fast, just as close. Is the path turned half as much?", from: { v_inf: 4, r_p: 20000, mu: MU }, to: { v_inf: 8, r_p: 20000, mu: MU }, tell: "Less than half: 27° instead of 67°. What exceeds 1 in the eccentricity grows with the square of the speed, so here it is four times as large." },
      { ask: "Pass six times closer. How much sharper is the turn?", from: { v_inf: 4, r_p: 60000, mu: MU }, to: { v_inf: 4, r_p: 10000, mu: MU }, tell: "It turns by 91° instead of 34°. Closer in, the pull is much stronger, although the spacecraft also rushes past faster." },
      { ask: "Swap Earth for Neptune, with the same distance and speed. What changes?", from: { v_inf: 8, r_p: 30000, mu: MU }, to: { v_inf: 8, r_p: 30000, mu: 6836530 }, tell: "The path is turned by 103° instead of 20°. Neptune's pull is 17 times as strong at the same distance." },
    ],
  };
};

// ---------- speed to spare ----------
export const together = ({ v_esc, v_inf }: Values): number => Math.hypot(v_esc, v_inf);
const spare: Live = {
  id: "speed-to-spare", entries: ["excess-and-escape-speed"], title: "A little more near the planet", w: 360, h: 216, unit: "km/s", moves: false, keeps: true,
  caption: "Left: the three speeds as the sides of a triangle with a right angle, so their squares add up. Right: the same speeds as bars. Near the planet, the light part of the bar is the escape speed there and the brown part is what goes beyond it. Only the planet's pull acts, with no air and no engine.",
  controls: [
    { s: "v_inf", name: "speed very far away", unit: "km/s", min: 0, max: 12, step: 0.1, start: 4 },
    { s: "v_esc", name: "escape speed at the start", unit: "km/s", min: 2, max: 12, step: 0.1, start: 11.2 },
  ],
  finds: { "excess-and-escape-speed": together },
  draw(v, _t, kept) {
    const x = 34, y = 178, K = 10.5, S = 9, bx = 194, w = together(v), tri = (q: Values, cls: string): string => path([[x, y], [x, y - q.v_esc * K], [x + q.v_inf * K, y], [x, y]], cls);
    let g = (kept ? tri(kept, "pp-thin pp-kept") : "") + line(x, y, x, y - v.v_esc * K, "pp-line") + line(x, y, x + v.v_inf * K, y, "pp-c pp-thick") + line(x, y - v.v_esc * K, x + v.v_inf * K, y, "pp-a pp-thick");
    if (v.v_inf > 1.2) g += path([[x, y - 9], [x + 9, y - 9], [x + 9, y]], "pp-thin");
    g += text(x - 6, y - (v.v_esc * K) / 2 + 5, sym("v", "esc"), "end") + text(x + Math.max(6, (v.v_inf * K) / 2), y + 20, sym("v", "∞"), "middle") + text(x + (v.v_inf * K) / 2 + 10, y - (v.v_esc * K) / 2 - 4, sym("v"), "start", "pp-on");
    g += small(bx, 40, `near the planet: ${say(w, "km/s", 4)}`) + box(bx, 48, v.v_esc * S, 20, "pp-area") + box(bx + v.v_esc * S, 48, (w - v.v_esc) * S, 20, "pp-b pp-full") + box(bx, 48, w * S, 20, "pp-frame") + small(bx, 86, `beyond escape: ${say(w - v.v_esc, "km/s")}`);
    g += small(bx, 130, `very far away: ${say(v.v_inf, "km/s")}`) + box(bx, 138, v.v_inf * S, 20, "pp-c pp-full");
    if (kept) g += line(bx + together(kept) * S, 44, bx + together(kept) * S, 72, "pp-line pp-kept") + line(bx + kept.v_inf * S, 134, bx + kept.v_inf * S, 162, "pp-line pp-kept");
    return g + ruler(bx, 196, 5 * S, "5 km/s");
  },
  says(v) {
    const more = together(v) - v.v_esc;
    return v.v_inf === 0 ? "This is exactly the escape speed. The spacecraft gets slower and slower, and far away nothing is left." : `${say(more, "km/s")} beyond the escape speed at the start leaves ${say(v.v_inf, "km/s")} far away, ${say(v.v_inf / more, "", 2)} times as much.`;
  },
  guesses: [
    { ask: "You want 3 km/s left far away from Earth. How much faster than the escape speed, 11.2 km/s, must you start?", from: { v_inf: 0, v_esc: 11.2 }, to: { v_inf: 3, v_esc: 11.2 }, tell: "Only 0.4 km/s faster. The squares of the speeds add up, not the speeds." },
    { ask: "Double the speed far away, from 3 to 6 km/s. Does the extra at the start double too?", from: { v_inf: 3, v_esc: 11.2 }, to: { v_inf: 6, v_esc: 11.2 }, tell: "It almost quadruples, to 1.5 km/s. While the extra is small, it grows with the square of the speed far away." },
    { ask: "Start from a small body with an escape speed of only 2 km/s. Is the extra smaller?", from: { v_inf: 6, v_esc: 11.2 }, to: { v_inf: 6, v_esc: 2 }, tell: "No, larger: 4.3 instead of 1.5 km/s. The deeper the start in the planet's pull, the more the same extra is worth." },
  ],
};

// ---------- half an ellipse to another planet ----------
const AUKM = 149597870.7, DAY = 86400, SUNMU = 132712000000;
/** Flight time in days, for half the length of the transfer ellipse in au. */
export const flight = ({ a_t, mu }: Values): number => (Math.PI * Math.sqrt((a_t * AUKM) ** 3 / mu)) / DAY;
/** Angle in degrees that a planet on the circle to be reached covers during the flight. */
export const covered = (a: number): number => 180 * (a / (2 * a - 1)) ** 1.5;
const transfer: Live = {
  id: "transfer", entries: ["hohmann-transfer-time"], title: "Aim at where the planet will be", w: 360, h: 236, unit: "d", moves: true, keeps: true,
  caption: "A flight from a planet at 1 au from its star (green) to one on another circle (brown). The spacecraft follows half of an ellipse that touches both circles. Orbits are to scale, the bodies are not. The ring shows where the brown planet is at the start. The pull of the planets is left out. When you press Play, 100 days take one second.",
  controls: [
    { s: "a_t", name: "semi-major axis of the transfer ellipse", unit: "au", min: 0.75, max: 1.9, step: 0.05, start: 1.25 },
    { s: "mu", name: "gravitational parameter of the star", unit: "km^3/s^2", min: 52712000000, max: 252712000000, step: 1000000, start: SUNMU, more: true, marks: [["Sun", SUNMU]] },
  ],
  still: 1.4,
  finds: { "hohmann-transfer-time": flight },
  draw(v, t, kept) {
    const x = 116, y = 118, K = 38, a = v.a_t, r2 = 2 * a - 1, T = flight(v), e = Math.abs(r2 - 1) / (2 * a), full = T / 100, now = Math.min(1, (t % (full + 1.5)) / full), out = r2 >= 1, sweep = covered(a) * DEG, home = Math.PI * a ** 1.5 * now;
    const [px, py] = place(now / 2 + (out ? 0 : 0.5), e), sx = x + (out ? px : -px) * a * K, sy = y - (out ? py : -py) * a * K, tip = Math.PI - sweep, half = (q: number, cls: string): string => { const r = 2 * q - 1, d = Math.abs(r - 1) / (2 * q), s = r >= 1 ? 1 : -1; return path(range(0, 0.5, 60).map((f): P => { const E = TAU * f + (s > 0 ? 0 : Math.PI), X = Math.cos(E) - d, Y = Math.sqrt(1 - d * d) * Math.sin(E); return [x + s * X * q * K, y - s * Y * q * K]; }), cls); };
    let g = dot(x, y, K, "pp-c") + dot(x, y, r2 * K, "pp-b") + (kept && kept.a_t !== a ? half(kept.a_t, "pp-thin pp-kept") : "") + half(a, "pp-a pp-dash") + dot(x, y, 6, "pp-block");
    g += dot(...at(x, y, r2 * K, tip), 6, "pp-b") + dot(...at(x, y, K, home), 5, "pp-c pp-full") + dot(...at(x, y, r2 * K, tip + sweep * now), 6, "pp-b pp-full") + dot(sx, sy, 4, "pp-a pp-full");
    return g + row(254, 40, "flight time", T, "d", kept && flight(kept)) + small(254, 112, "since the start") + text(254, 131, say(Math.floor(T * now + 1e-9), "d"), "start") + ruler(254, 222, K, "1 au");
  },
  says(v) {
    const c = covered(v.a_t), r = 2 * v.a_t - 1;
    if (Math.abs(r - 1) < 1e-9) return "The ellipse is a circle here: the orbit of the green planet itself. Half a round takes half of its year.";
    return `The new circle is at ${say(r, "au")}. During the flight, the brown planet moves on by ${say(c, "deg")}. So at the start it must be ${say(Math.abs(180 - c), "deg")} ${c < 180 ? "ahead of" : "behind"} the green one.`;
  },
  guesses: [
    { ask: "Aim for a circle at 2.5 au instead of 1.5 au. How much longer does the flight take?", from: { a_t: 1.25, mu: SUNMU }, to: { a_t: 1.75, mu: SUNMU }, tell: "423 days instead of 255. The ellipse is 1.4 times as long, and the spacecraft is also slower on a larger ellipse." },
    { ask: "Fly inwards, to a circle at 0.5 au. Where must the planet be at the start?", from: { a_t: 1.25, mu: SUNMU }, to: { a_t: 0.75, mu: SUNMU }, tell: "Behind us, not ahead. The inner planet is quicker than the spacecraft and catches up during the flight." },
    { ask: "Put a star with four times the pull in the middle. Must the brown planet start somewhere else?", from: { a_t: 1.25, mu: 60712000000 }, to: { a_t: 1.25, mu: 242848000000 }, tell: "No, at the same place. The flight takes half the time, but the planet is also twice as fast." },
  ],
};

// ---------- meeting again ----------
export const meet = ({ T_i, T_f }: Values): number => (T_i * T_f) / Math.abs(T_i - T_f);
const lineUp: Live = {
  id: "line-up", entries: ["synodic-period"], title: "Wait for the planets to line up", w: 360, h: 236, unit: "d", moves: true, beyond: ["synodic-period"],
  caption: "Two planets of one star on circular orbits, both going round the same way, to scale but for the sizes of the bodies. They start in line with the star. The numbered marks show where they have met again. When you press Play, 100 days take one second.",
  controls: [
    { s: "T_i", name: "year of the inner planet", unit: "d", min: 80, max: 330, step: 0.1, start: 224.7, marks: [["Venus", 224.7]] },
    { s: "T_f", name: "year of the outer planet", unit: "d", min: 365, max: 800, step: 1, start: 365 },
  ],
  still: 3.6,
  finds: { "synodic-period": meet },
  draw(v, t) {
    const x = 118, y = 118, K = 57, now = 100 * t, T = meet(v), r1 = K * (v.T_i / 365) ** (2 / 3), r2 = K * (v.T_f / 365) ** (2 / 3), u1 = 90 * DEG + (TAU * now) / v.T_i, u2 = 90 * DEG + (TAU * now) / v.T_f, done = Math.floor(now / T + 1e-9), ahead = ((now / T) % 1) * TAU;
    let g = area([[x, y], ...range(u2, u2 + ahead, 60).map((u) => at(x, y, r1, u))], "pp-area") + dot(x, y, r1, "pp-b") + dot(x, y, r2, "pp-a");
    for (let k = Math.max(0, done - 3); k <= done; k++) { const u = 90 * DEG + (TAU * k * T) / v.T_f; g += line(...at(x, y, r2 - 4, u), ...at(x, y, r2 + 5, u), "pp-c pp-thick") + small(...((([p, q]): P => [p, q + 5])(at(x, y, r2 + 12, u))), String(k), "middle"); }
    g += line(x, y, ...at(x, y, r1, u1), "pp-thin") + line(x, y, ...at(x, y, r2, u2), "pp-thin") + dot(x, y, 6, "pp-block") + dot(...at(x, y, r1, u1), 5, "pp-b pp-full") + dot(...at(x, y, r2, u2), 5.5, "pp-a pp-full");
    return g + small(250, 40, "since the start") + text(250, 60, say(Math.floor(now + 1e-9), "d"), "start") + small(250, 100, "from one meeting") + small(250, 117, "to the next") + text(250, 137, say(T, "d"), "start") + small(250, 180, "shaded: the lead") + small(250, 197, "of the inner one");
  },
  says(v) {
    const T = meet(v);
    return `From one meeting to the next, the inner planet makes ${(T / v.T_i).toFixed(2)} rounds and the outer one ${(T / v.T_f).toFixed(2)}. The difference is always one full round.`;
  },
  guesses: [
    { ask: "Make the two years more alike, 330 and 365 days. Do the planets meet more often?", from: { T_i: 225, T_f: 365 }, to: { T_i: 330, T_f: 365 }, tell: "Far less often: every 3440 days instead of every 587. The inner one gains so little in each round that it needs years to gain a full round." },
    { ask: "Let the outer planet be much slower, 800 days for a round. Do you wait longer?", from: { T_i: 225, T_f: 365 }, to: { T_i: 225, T_f: 800 }, tell: "No, shorter: 313 days. The slower the outer planet, the nearer the wait comes to one round of the inner one." },
  ],
};

// ---------- tilting an orbit ----------
/** Size of the change of velocity between two speeds with an angle between them. */
export const change = (v1: number, v2: number, d: number): number => Math.sqrt(Math.max(0, v1 * v1 + v2 * v2 - 2 * v1 * v2 * Math.cos(d * DEG)));
const tilting = (both: boolean): Live => {
  const K = both ? 26 : 16, x = 204, y = 190, of = (v: Values): [number, number] => (both ? [v.v_1, v.v_2] : [v.v, v.v]), cost = (v: Values): number => change(...of(v), v.delta);
  return {
    id: both ? "tilt-and-speed" : "tilt-orbit", entries: [both ? "plane-change-delta-v" : "pure-plane-change-delta-v"], title: both ? "Tilt and speed up in one burn" : "Tilt an orbit", w: 360, h: 220, unit: "km/s", moves: false, keeps: true,
    caption: "Left: Earth with the plane of the orbit seen from its edge, before the burn (dashed) and after it. Right: the velocities before and after, to one scale. The green arrow is the change of velocity that the engine must give. The burn is very short, and the spacecraft moves neither towards nor away from Earth at that moment.",
    controls: [
      { s: "delta", name: "angle between the old and the new plane", unit: "deg", min: 0, max: 120, step: 0.5, start: 28.5 },
      ...(both ? [{ s: "v_1", name: "speed before the burn", unit: "km/s", min: 1, max: 5, step: 0.1, start: 1.6 }, { s: "v_2", name: "speed after the burn", unit: "km/s", min: 1, max: 5, step: 0.1, start: 3.1 }] : [{ s: "v", name: "speed of the spacecraft", unit: "km/s", min: 1, max: 8, step: 0.1, start: 6 }]),
    ],
    finds: { [both ? "plane-change-delta-v" : "pure-plane-change-delta-v"]: cost },
    draw(v, _t, kept) {
      const d = v.delta * DEG, [v1, v2] = of(v), cx = 64, cy = 120, L = 54, tip = (q: Values): [P, P] => { const [a, b] = of(q); return [[x + a * K, y], at(x, y, b * K, q.delta * DEG)]; }, [A, B] = tip(v), plane = (u: number, cls: string): string => line(...at(cx, cy, L, u), ...at(cx, cy, -L, u), cls);
      let g = plane(0, "pp-line pp-dash") + plane(d, "pp-a") + dot(cx, cy, 24, "pp-block") + (v.delta > 12 ? arc(cx, cy, 38, 0, d, "pp-line") : "") + small(cx, 206, "the orbit, edge on", "middle");
      if (kept) { const [p, q] = tip(kept); g += arrow(x, y, ...q, "pp-thin pp-kept") + arrow(...p, ...q, "pp-thin pp-kept"); }
      const w = cost(v), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      g += arrow(x, y, ...A, "pp-line pp-dash") + arrow(x, y, ...B, "pp-a pp-thick") + (w * K > 5 ? arrow(...A, ...B, "pp-c pp-thick", Math.min(9, w * K * 0.6)) : "") + dot(x, y, 3.5, "pp-line pp-full");
      if (v.delta > 24) { const r = 20; g += arc(x, y, r, 0, d, "pp-line") + text(...((([p, q]): P => [p, q + 5])(at(x, y, r + 11, d / 2))), sym("δ"), "middle", "pp-on"); }
      if (v.delta > 15 && w * K > 14) g += text(Math.min(334, mx + 18 * Math.cos(d / 2) + 4), my - 18 * Math.sin(d / 2) + 5, `${sym("Δ")}${sym("v")}`, "middle", "pp-on");
      return g + small(x + (v1 * K) / 2, y + 18, "before", "middle") + (v.delta > 15 ? small(B[0] + (v.delta > 60 ? -6 : 2), B[1] - 7, "after", v.delta > 60 ? "end" : "middle", "pp-on") : "") + small(8, 20, "change of velocity") + text(8, 40, say(w, "km/s"), "start") + (kept ? small(8, 57, `was ${say(cost(kept), "km/s")}`) : "") + ruler(262 - (both ? 24 : 0), 18, 2 * K, "2 km/s");
    },
    says(v) {
      const w = cost(v), [a, b] = of(v);
      if (!both) return v.delta === 0 ? "Without a tilt, nothing has to change." : `To turn by ${say(v.delta, "deg")} without any gain in speed, the engine must give ${pct(w / a)} of the whole speed of the spacecraft.`;
      const apart = change(b, b, v.delta) + Math.abs(b - a);
      if (v.delta === 0) return a === b ? "The two velocities are equal, so nothing has to change." : "Without a tilt, the change is the difference of the two speeds.";
      return a === b ? "The speed stays the same, so all of the change goes into the tilt." : `A burn for the speed and then another for the tilt would cost ${say(apart, "km/s")} together. One slanted burn does both for ${say(w, "km/s")}.`;
    },
    guesses: both ? [
      { ask: "Speed up from 1.6 to 3.1 km/s, first without a tilt, then with a tilt of 28.5°. How much does the tilt add?", from: { v_1: 1.6, v_2: 3.1, delta: 0 }, to: { v_1: 1.6, v_2: 3.1, delta: 28.5 }, tell: "Only 0.36 km/s: 1.86 instead of 1.5. A tilt on its own at the higher speed would cost 1.53 km/s." },
      { ask: "Turn by 60° at 4 km/s. Is it cheaper to come out slower, at 2 km/s?", from: { v_1: 4, v_2: 4, delta: 60 }, to: { v_1: 4, v_2: 2, delta: 60 }, tell: "Yes, a little: 3.5 instead of 4 km/s. For this angle and first speed it is the smallest change there is, because the green arrow meets the new velocity at a right angle." },
    ] : [
      { ask: "Tilt the orbit by 60° instead of 20°. What does it cost?", from: { v: 6, delta: 20 }, to: { v: 6, delta: 60 }, tell: "As much as the whole speed of the spacecraft: 6 km/s. The three arrows form a triangle with equal sides." },
      { ask: "Do the same tilt where the spacecraft is only half as fast. What do you save?", from: { v: 6, delta: 40 }, to: { v: 3, delta: 40 }, tell: "Half. That is why orbits are tilted far from the planet, where the speed is low." },
      { ask: "Does a tilt of 120° cost twice as much as one of 60°?", from: { v: 6, delta: 60 }, to: { v: 6, delta: 120 }, tell: "Less than that: 1.73 times. The change is the straight line between two arrow tips on a circle, and it grows more slowly than the angle." },
    ],
  };
};

// ---------- launch direction ----------
export const inclination = ({ phi, A }: Values): number => Math.acos(Math.min(1, Math.max(-1, Math.cos(phi * DEG) * Math.sin(A * DEG)))) / DEG;
type V3 = [number, number, number];
/** A globe seen from the longitude lon and the latitude lat: where a point is drawn, and whether it is on the near side. */
const globe = (cx: number, cy: number, R: number, lon: number, lat: number) => {
  const l = lon * DEG, b = lat * DEG, see = ([p, q, r]: V3): { p: P; front: boolean } => { const f = p * Math.cos(l) + q * Math.sin(l); return { p: [cx + R * (q * Math.cos(l) - p * Math.sin(l)), cy - R * (r * Math.cos(b) - f * Math.sin(b))], front: f * Math.cos(b) + r * Math.sin(b) >= 0 }; };
  /** A closed curve, in one style on the near side and another on the far side. */
  const ring = (f: (u: number) => V3, near: string, far = ""): string => { let s = "", run: P[] = [], was: boolean | undefined; for (const u of range(0, TAU, 144)) { const q = see(f(u)); if (was !== undefined && q.front !== was) { if (was || far) s += run.length > 1 ? path([...run, q.p], was ? near : far) : ""; run = []; } run.push(q.p); was = q.front; } return s + (run.length > 1 && (was || far) ? path(run, was ? near : far) : ""); };
  return { see, ring };
};
const launch: Live = {
  id: "launch", entries: ["launch-azimuth"], title: "Which orbits can you reach from here?", w: 360, h: 236, unit: "deg", moves: false, keeps: true,
  caption: "Earth with its equator, a launch site (dot) and the orbit of a spacecraft launched from there, drawn close to the ground. Dots show the part on the far side. The thin lines are the farthest places north and south that it flies over. The compass gives the direction of flight on entering the orbit. Earth's turning is left out.",
  controls: [
    { s: "A", name: "direction of flight, clockwise from north", unit: "deg", min: 0, max: 360, step: 1, start: 60 },
    { s: "phi", name: "latitude of the launch site", unit: "deg", min: 0, max: 75, step: 0.5, start: 30 },
  ],
  finds: { "launch-azimuth": inclination },
  draw(v, _t, kept) {
    const cx = 116, cy = 118, R = 92, { see, ring } = globe(cx, cy, R, 36, 15), i = inclination(v), top = Math.min(i, 180 - i) * DEG, orbit = (q: Values) => (u: number): V3 => { const f = q.phi * DEG, c = Math.cos(u), d = Math.sin(u), E = Math.sin(q.A * DEG), N = Math.cos(q.A * DEG); return [c * Math.cos(f) - d * N * Math.sin(f), d * E, c * Math.sin(f) + d * N * Math.cos(f)]; }, level = (b: number) => (u: number): V3 => [Math.cos(b) * Math.cos(u), Math.cos(b) * Math.sin(u), Math.sin(b)];
    let g = dot(cx, cy, R, "pp-block") + ring(level(0), "pp-line") + (top > 0.03 ? ring(level(top), "pp-thin") + ring(level(-top), "pp-thin") : "") + (kept ? ring(orbit(kept), "pp-thin pp-kept") : "") + ring(orbit(v), "pp-a pp-thick", "pp-a pp-dots");
    const p0 = see(orbit(v)(0.3)).p, p1 = see(orbit(v)(0.42)).p, ax = 292, ay = 164, r = 30;
    g += arrow(...p0, ...p1, "pp-a", 12) + dot(...see(orbit(v)(0)).p, 5, "pp-b pp-full");
    g += dot(ax, ay, r, "pp-line") + [["N", 0, -1], ["E", 1, 0], ["S", 0, 1], ["W", -1, 0]].map(([s, a, b]) => small(ax + Number(a) * 41, ay + Number(b) * 40 + 5, String(s), "middle")).join("") + arrow(ax, ay, ax + (r - 3) * Math.sin(v.A * DEG), ay - (r - 3) * Math.cos(v.A * DEG), "pp-b pp-thick");
    return g + row(238, 40, "tilt of the orbit", i, "deg", kept && inclination(kept));
  },
  says(v) {
    const i = inclination(v), top = Math.min(i, 180 - i), least = v.phi === 0 ? "" : ` From this place, no launch can give a tilt below ${say(v.phi, "deg")}.`;
    if (Math.abs(i - 90) < 1e-6) return `The orbit passes over both poles.${least}`;
    if (top < 1e-6) return `The spacecraft stays above the equator${i > 90 ? ", but it flies west, against the way Earth turns" : ""}.`;
    return `The spacecraft flies over places up to ${say(top, "deg")} north and south${i > 90 ? ", and it goes round against the way Earth turns" : ""}.${least}`;
  },
  guesses: [
    { ask: "Launch from 45° north straight to the east. Will the spacecraft stay at 45° north?", from: { A: 0, phi: 45 }, to: { A: 90, phi: 45 }, tell: "No, it swings from 45° north to 45° south. Every orbit goes round the centre of Earth, so it must cross the equator." },
    { ask: "From 45° north, turn from east to north-east. Can that make the tilt smaller?", from: { A: 90, phi: 45 }, to: { A: 45, phi: 45 }, tell: "No, it grows from 45° to 60°. East gives the smallest tilt, and it equals the latitude." },
    { ask: "Move the launch site to the equator and fly north-east. What is the tilt?", from: { A: 45, phi: 45 }, to: { A: 45, phi: 0 }, tell: "45°. From the equator, the tilt is the angle between the direction of flight and the equator, so any tilt can be reached." },
  ],
};

// ---------- the bulge of a planet ----------
/** Degrees a day by which the plane of the orbit turns, and by which the closest point turns in it. */
export function drift({ mu, J_2, R, e, a, i }: Values): { plane: number; near: number } {
  const k = ((1.5 * Math.sqrt(mu) * J_2 * R ** 2) / ((1 - e * e) ** 2 * a ** 3.5) / DEG) * DAY, s = Math.sin(i * DEG);
  return { plane: Math.abs(i - 90) < 1e-9 ? 0 : -k * Math.cos(i * DEG), near: -k * (2.5 * s * s - 2) };
}
const J2 = 0.00108263, SUNRATE = 0.9856, STAYS = Math.asin(Math.sqrt(0.8)) / DEG; // the tilt at which the closest point stays, in degrees
const bulge: Live = {
  id: "bulge", entries: ["nodal-precession", "periapsis-precession-oblateness"], title: "How a bulge turns an orbit", w: 360, h: 236, unit: "deg/d", moves: true,
  caption: "Earth bulges at its equator (too little to see here), and that slowly turns an orbit. Left: the plane of the orbit from the side, drawn as a circle with the radius a, with dots on the far side. Right: the same orbit seen straight on, with its closest point (dot), which is counted from the place where the orbit crosses the equator on its way north. Dashed is the start, and the arrows show the flight. Sizes are to scale. When you press Play, five days take one second.",
  controls: [
    { s: "i", name: "tilt of the orbit against the equator", unit: "deg", min: 0, max: 180, step: 0.1, start: 30 },
    { s: "a", name: "semi-major axis of the orbit", unit: "km", min: 8000, max: 14000, step: 50, start: 9000 },
    { s: "e", name: "eccentricity", unit: "", min: 0, max: 0.2, step: 0.01, start: 0.2 },
    { s: "J_2", name: "strength of the bulge", unit: "", min: 0, max: 0.002, step: 0.00000001, start: J2, more: true, marks: [["Earth", J2]] },
    { s: "R", name: "radius of Earth at the equator", unit: "km", min: EARTH, max: EARTH, step: 1, start: EARTH, more: true },
    { s: "mu", name: "gravitational parameter of Earth", unit: "km^3/s^2", min: MU, max: MU, step: 1, start: MU, more: true },
  ],
  still: 3,
  finds: { "nodal-precession": (v) => drift(v).plane, "periapsis-precession-oblateness": (v) => drift(v).near },
  draw(v, t) {
    const K = 0.0052, cx = 92, cy = 100, r = v.a * K, days = 5 * t, d = drift(v), W = d.plane * days * DEG, w = v.e > 0 ? d.near * days * DEG : 0, { see, ring } = globe(cx, cy, 1, 0, 24), i = v.i * DEG;
    const orbit = (O: number) => (u: number): V3 => { const p = r * Math.cos(u), q = r * Math.sin(u); return [p * Math.cos(O) - q * Math.cos(i) * Math.sin(O), p * Math.sin(O) + q * Math.cos(i) * Math.cos(O), q * Math.sin(i)]; }, eq = (u: number): V3 => [EARTH * K * Math.cos(u), EARTH * K * Math.sin(u), 0];
    const fx = 271, p = (u: number): P => at(fx, cy, v.a * (1 - v.e) * K, u), fly = (f: number): P => at(fx, cy, (r * (1 - v.e ** 2)) / (1 + v.e * Math.cos(f)), w + f), O0 = 1.2, tip = orbit(O0 + W);
    let g = ring(orbit(O0), "pp-thin pp-dash") + ring(orbit(O0 + W), "", "pp-a pp-dots") + dot(cx, cy, EARTH * K, "pp-block") + ring(eq, "pp-line") + ring(orbit(O0 + W), "pp-a pp-thick") + arrow(...see(tip(0.55)).p, ...see(tip(0.7)).p, "pp-a", 11);
    g += line(182, 14, 182, 190, "pp-thin") + ellipse(fx, cy, r, v.e, "pp-thin pp-dash") + ellipse(fx, cy, r, v.e, "pp-b", w) + dot(fx, cy, EARTH * K, "pp-block") + arrow(...fly(0.6), ...fly(0.72), "pp-b", 11) + (v.e > 0 ? line(fx, cy, ...p(0), "pp-thin pp-dash") + line(fx, cy, ...p(w), "pp-line") + dot(...p(w), 4.5, "pp-b pp-full") : "");
    return g + small(8, 206, `plane: ${say(d.plane, "deg/d")}`) + small(192, 206, `closest point: ${v.e > 0 ? say(d.near, "deg/d") : "none"}`) + small(8, 226, `after ${say(days, "d", 3)}`) + ruler(192, 222, 5000 * K, "5000 km");
  },
  says(v) {
    const d = drift(v), year = Math.abs(d.plane / SUNRATE - 1), still = Math.abs(v.i - STAYS) < 0.06 || Math.abs(180 - v.i - STAYS) < 0.06;
    if (v.J_2 === 0) return "Without a bulge, neither the plane nor the closest point would move.";
    if (v.i < 0.05 || v.i > 179.95) return `The orbit lies above the equator. ${v.e === 0 ? "It is a circle, so turning its plane there changes nothing that can be seen." : `Turning its plane then only moves the line from which the closest point is counted, so in space the closest point moves at ${say(Math.abs(d.near) - Math.abs(d.plane), "deg/d")}, with the direction of flight.`}`;
    const q = Math.abs(d.plane) < 1e-9 ? "The plane keeps its direction." : year < 0.003 ? "The plane turns east by one turn a year, so it keeps facing the Sun in the same way." : year < 0.02 ? "The plane turns east about once a year, so for months it faces the Sun in almost the same way." : `The plane turns to the ${d.plane > 0 ? "east" : "west"}, once round in ${say(360 / Math.abs(d.plane), "d")}.`;
    return `${q} ${v.e === 0 ? "This orbit is a circle, so it has no closest point." : still ? "At this tilt, the closest point hardly moves. It would stay in its place at 63.43° and at 116.57°." : `The closest point moves ${d.near > 0 ? "forwards, with" : "backwards, against"} the direction of flight.`}`;
  },
  guesses: [
    { ask: "Tilt the orbit until it runs over the poles. What happens to its plane?", from: { i: 30, a: 9000, e: 0.2, J_2: J2, R: EARTH, mu: MU }, to: { i: 90, a: 9000, e: 0.2, J_2: J2, R: EARTH, mu: MU }, tell: "It stops turning. The closest point now moves backwards in it." },
    { ask: "At a tilt of 30° the closest point runs forwards, at 90° backwards. Is there a tilt where it stays?", from: { i: 30, a: 9000, e: 0.2, J_2: J2, R: EARTH, mu: MU }, to: { i: 63.4, a: 9000, e: 0.2, J_2: J2, R: EARTH, mu: MU }, tell: "Yes, at 63.4°, whatever the size of the orbit. The same happens at 116.6°." },
    { ask: "Make the orbit 1.5 times as large. How much slower does it turn?", from: { i: 30, a: 9000, e: 0.2, J_2: J2, R: EARTH, mu: MU }, to: { i: 30, a: 13500, e: 0.2, J_2: J2, R: EARTH, mu: MU }, tell: "About four times slower. The size enters with the power 7/2, so satellites far out feel little of the bulge." },
  ],
};

// ---------- air above a planet ----------
/** Height in km over which the pressure falls to 37%. */
export const climb = ({ T, m, g }: Values): number => (6.02214076e23 * KB * T) / (m * g) / 1000;
export const pressure = (v: Values, z = v.z): number => v.P_0 * Math.exp(-z / climb(v));
const even = (i: number, q: number): number => ((i + 0.5) * q) % 1; // evenly scattered numbers from 0 to 1
const G1 = 0.7548776662;
const asMuch = (x: number, word: string, sig = 3): string => (Math.abs(x - 1) < 0.005 ? `${Math.abs(x - 1) < 1e-9 ? "" : "about "}as ${word}` : `${say(x, "", sig)} times as ${word}`);
/** A repeatable scattered number from 0 to 1. */
const dice = (i: number): number => { let a = Math.imul(i + 7919, 0x6d2b79f5); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
const air = (point: boolean): Live => {
  const K = 5, y0 = 210, x0 = 46, W = 120, gx = 190, S = 120;
  return {
    id: point ? "climb-air" : "stack-air", entries: [point ? "barometric-formula" : "atmosphere-scale-height"], title: point ? "Climb through the air" : "How high does the air reach?", w: 360, h: 236, unit: point ? "kPa" : "km", moves: false, keeps: true,
    caption: `Left: a column of gas above the ground, up to 40 km. ${point ? "Each dot stands for the same number of molecules. Right: the pressure at each height, on one scale." : "The dots show how the gas is spread over the heights, always with the same number of dots in the whole column. Right: the pressure at each height, as a share of the pressure at the ground."} The dashed lines are one, two and three scale heights up. The gas has the same temperature everywhere, unlike real air, and does not move.`,
    controls: [
      ...(point ? [{ s: "z", name: "height above the ground", unit: "km", min: 0, max: 38, step: 0.1, start: 6 }] : []),
      { s: "T", name: "temperature", unit: "K", min: 200, max: 350, step: 1, start: 288, marks: [["0 °C", 273]] },
      { s: "g", name: "strength of gravity", unit: "m/s^2", min: 5, max: 15, step: 0.1, start: 9.8, marks: [["On Earth", 9.8]] },
      { s: "m", name: "mass of one mole of the gas", unit: "kg/mol", min: 0.02, max: 0.044, step: 0.00001, start: 0.02897, more: point, marks: [["Air", 0.02897]] },
      ...(point ? [{ s: "P_0", name: "pressure at the ground", unit: "kPa", min: 50, max: 101.3, step: 0.1, start: 101.3, more: true }] : []),
    ],
    finds: point ? { "barometric-formula": pressure } : { "atmosphere-scale-height": climb },
    draw(v, _t, kept) {
      const H = climb(v), Y = (z: number): number => y0 - z * K, p0 = (v.P_0 ?? 101.3) / 101.3, X = (z: number, q: Values): number => gx + S * ((q.P_0 ?? 101.3) / 101.3) * Math.exp(-z / climb(q)), graph = (q: Values, cls: string): string => path(range(0, 40, 80).map((z): P => [X(z, q), Y(z)]), cls);
      const amount = Math.round(point ? 300 * p0 * (9.8 / v.g) * (0.02897 / v.m) : 340); // molecules above each square metre: the pressure at the ground, divided by g and m
      let g = "";
      for (let i = 0; i < amount; i++) { const z = -H * Math.log(1 - even(i, G1)); if (z < 40) g += dot(x0 + 3 + (W - 6) * dice(i), Y(z) - 1.5, 1.4, "pp-a pp-full"); }
      g += line(x0, 10, x0, y0, "pp-thin") + line(x0 + W, 10, x0 + W, y0, "pp-thin") + line(6, y0, 354, y0, "pp-ground") + [10, 20, 30, 40].map((z) => line(x0 - 4, Y(z), x0, Y(z), "pp-line") + small(x0 - 7, Y(z) + 5, z === 40 ? "40 km" : String(z), "end")).join("");
      g += line(gx, 10, gx, y0, "pp-thin") + (kept ? graph(kept, "pp-thin pp-kept") : "") + graph(v, "pp-b pp-thick") + (point ? small(gx + 2, y0 + 18, "pressure →") : small(354, y0 + 18, "share of the ground pressure →", "end"));
      let last = 999;
      [["37%", 1], ["14%", 2], ["5%", 3]].forEach(([name, k]) => { const y = Y(H * Number(k)); if (y > 12) { g += line(x0, y, 318, y, "pp-c pp-dash"); if (last - y > 14 && (!point || Math.abs(y - Y(v.z)) > 14)) { g += small(354, y + 5, String(name), "end"); last = y; } } });
      if (point) { const y = Y(v.z), x = X(v.z, v), free = (b: number): boolean => ![1, 2, 3].some((k) => Y(H * k) > b - 13 && Y(H * k) < b + 3), above = Math.max(18, Math.min(y0 - 12, y - (x > 285 ? 12 : 4))), spot = range(0, 24, 12).map((q) => above - q).find((b) => b >= 18 && free(b)) ?? above; // where no dashed line crosses the value
        g += line(x0, y, x, y, "pp-line") + dot(x, y, 5, "pp-b pp-full") + small(Math.min(300, x + 9), spot, say(pressure(v), "kPa"), "start", "pp-on"); }
      return g;
    },
    says(v) {
      const H = climb(v), half = H * Math.LN2;
      return point ? (v.z < 0.05 ? `At the ground, the gas carries the weight of everything above it.${half < 40 ? ` The pressure halves with every ${say(half, "km")} of climb.` : ""}` : `${say(100 * Math.exp(-v.z / H), "", 3)}% of the pressure at the ground is left, so this share of the gas is still above you. The pressure halves with every ${say(half, "km")} of climb.`)
        : `Half of the gas lies below ${say(half, "km")}. In this model there is no top: each further climb of ${say(H, "km")} leaves 37% of what was there.`;
    },
    guesses: point ? [
      { ask: "At 6 km, about half of the pressure is left. Climb twice as high. Is it all gone?", from: { z: 6, T: 288, g: 9.8, m: 0.02897, P_0: 101.3 }, to: { z: 12, T: 288, g: 9.8, m: 0.02897, P_0: 101.3 }, tell: "No, half of the half is left, about a quarter. Equal climbs always divide the pressure by the same number." },
      { ask: "Warm the whole column. Does the pressure at 10 km rise or fall?", from: { z: 10, T: 250, g: 9.8, m: 0.02897, P_0: 101.3 }, to: { z: 10, T: 325, g: 9.8, m: 0.02897, P_0: 101.3 }, tell: "It rises, from 26% to 35% of the pressure at the ground. Warm air stretches upwards, so more of it is above you." },
    ] : [
      { ask: "Halve the strength of gravity. How much higher does the air reach?", from: { T: 288, g: 10, m: 0.02897 }, to: { T: 288, g: 5, m: 0.02897 }, tell: "Twice as high. All heights stretch by the same factor of two." },
      { ask: "Warm the gas from 200 to 300 K. The amount of gas is the same. Does the pressure at the ground rise?", from: { T: 200, g: 9.8, m: 0.02897 }, to: { T: 300, g: 9.8, m: 0.02897 }, tell: "No. The ground carries the same weight as before. The gas only reaches 1.5 times as high." },
      { ask: "Take a gas with molecules twice as heavy. What happens to the column?", from: { T: 288, g: 9.8, m: 0.022 }, to: { T: 288, g: 9.8, m: 0.044 }, tell: "It shrinks to half its height. Heavier molecules need more energy for the same climb." },
    ],
  };
};

// ---------- the warmth of a planet ----------
const SIGMA = 5.670374419e-8;
/** Flows of energy in W/m², averaged over the planet, and the temperature of the ground in kelvin. */
export function warmth({ e, A, S }: Values): { sun: number; back: number; ground: number; half: number; T: number } { const sun = S / 4, ground = ((1 - A) * sun) / (1 - e / 2); return { sun, back: A * sun, ground, half: (e * ground) / 2, T: (ground / SIGMA) ** 0.25 }; }
const blanket: Live = {
  id: "blanket", entries: ["planet-surface-temperature"], title: "Give a planet a blanket of air", w: 360, h: 236, unit: "K", moves: false, keeps: true,
  caption: "The width of each arrow is a flow of energy, averaged over the planet, on one scale. Brown is sunlight, blue is heat radiation. The air is one thin layer. It lets sunlight through, catches part of the heat from the ground, and sends half of that up and half down. This is a rough model with one temperature for the whole ground.",
  controls: [
    { s: "e", name: "share of the ground's heat radiation that the air catches", unit: "", min: 0, max: 1, step: 0.01, start: 0.77 },
    { s: "A", name: "share of the sunlight that is reflected", unit: "", min: 0, max: 0.9, step: 0.01, start: 0.3, marks: [["Earth", 0.3]] },
    { s: "S", name: "sunlight at the planet's distance", unit: "W/m^2", min: 200, max: 2000, step: 10, start: 1370, marks: [["Top of Earth's air", 1400]] },
  ],
  finds: { "planet-surface-temperature": (v) => warmth(v).T },
  draw(v, _t, kept) {
    const f = warmth(v), y = 184, K = 0.09, top = 84, low = 104, flow = (x: number, q: number, a: number, b: number, cls: string): string => { const w = q * K, s = Math.sign(b - a), m = b - s * Math.min(12, w * 0.6); return w < 0.3 ? "" : area([[x, a], [x + w, a], [x + w, m], [x + w / 2, b], [x, m]], cls); };
    const tag = (x: number, q: number, Y: number): string => (q > 0.5 ? small(x + (q * K) / 2, Y, String(Math.round(q)), "middle", "pp-on") : "");
    let g = box(120, top, 232, low - top, "pp-water") + box(120, top, 232, low - top, "pp-frame") + small(346, top + 15, "air", "end") + line(4, y, 356, y, "pp-ground");
    g += flow(12, f.sun, 22, y, "pp-area-b") + flow(66, f.back, y, 22, "pp-area-b") + tag(12, f.sun, 66) + tag(66, f.back, 66);
    const thru = f.ground - 2 * f.half;
    g += flow(126, thru, y, 22, "pp-area") + (f.half > 0 ? area([[126 + thru * K, y], [126 + f.ground * K, y], [126 + f.ground * K, low], [126 + thru * K, low]], "pp-area") : "") + tag(126, f.ground, 150) + tag(126, thru, 50) + flow(226, f.half, top, 22, "pp-area") + tag(226, f.half, 66) + flow(286, f.half, low, y, "pp-area") + tag(286, f.half, 140);
    g += small(12, 14, "sunlight") + small(66, y + 18, "reflected", "middle") + small(126, 14, "heat to space");
    return g + small(8, 226, "in watts per square metre") + small(190, y + 20, "the ground") + text(190, y + 40, `${say(f.T, "K")} (${say(f.T - 273.15, "degC")})`, "start") + (kept ? small(352, y + 20, `was ${say(warmth(kept).T, "K")}`, "end") : "");
  },
  says(v) {
    const f = warmth(v), bare = warmth({ ...v, e: 0 }).T;
    return v.e === 0 ? "The air lets all the heat through, so it has no effect. The ground gives off exactly what it takes in from the Sun." : `The ground gets heat from two sources, the Sun and the air. That makes it ${say(f.T - bare, "K")} warmer than without the air. As much leaves for space as stays of the sunlight.`;
  },
  guesses: [
    { ask: "Let the air catch no heat at all. How cold does the ground get?", from: { e: 0.77, A: 0.3, S: 1370 }, to: { e: 0, A: 0.3, S: 1370 }, tell: "255 K, which is −18 °C. That is 33 degrees colder than with the air, 288 K." },
    { ask: "Double the sunlight. Does the temperature in kelvin double?", from: { e: 0.77, A: 0.3, S: 700 }, to: { e: 0.77, A: 0.3, S: 1400 }, tell: "No, it rises by only 19%. The heat given off grows with the fourth power of the temperature, so a little more warmth is enough." },
    { ask: "Let the air catch all the heat from the ground. Does the ground get hotter without end?", from: { e: 0.77, A: 0.3, S: 1370 }, to: { e: 1, A: 0.3, S: 1370 }, tell: "No, it stops at 303 K. The air sends half of what it catches to space, so the ground must give off twice what it takes in from the Sun, but no more." },
  ],
};

// ---------- tides ----------
/** Tidal acceleration away from the centre of Earth, in µm/s². */
export const lift = ({ M_M, R_E, a, theta }: Values): number => ((BIG_G * M_M * R_E * 1000) / (a * 1000) ** 3) * (3 * Math.sin(theta * DEG) ** 2 - 1) * 1e6;
const tides: Live = {
  id: "tides", entries: ["tidal-acceleration-radial"], title: "Where the Moon lifts and where it presses", w: 360, h: 236, unit: "um/s^2", moves: false, keeps: true,
  caption: "Left: Earth with the Moon above it, far outside the drawing. The arrows show the part of the tidal acceleration that points up or down, on one scale. Drag the brown place round Earth. Right: the same at every angle, upwards for a lift. The part along the ground, which moves the water, is not shown.",
  controls: [
    { s: "theta", name: "angle of the place, with the Moon at 90°", unit: "deg", min: 0, max: 360, step: 1, start: 90 },
    { s: "a", name: "distance of the Moon", unit: "km", min: 300000, max: 450000, step: 1000, start: 384000 },
    { s: "M_M", name: "mass of the Moon", unit: "kg", min: 4e22, max: 1.1e23, step: 1e20, start: 7.36e22, marks: [["Moon", 7.36e22]] },
    { s: "R_E", name: "radius of Earth", unit: "km", min: 6370, max: 6370, step: 1, start: 6370, more: true },
  ],
  finds: { "tidal-acceleration-radial": lift },
  draw(v, _t, kept) {
    const x = 92, y = 126, R = 44, K = 14, gx = 204, gy = 146, gw = 146, gk = 26, X = (d: number): number => gx + (gw * d) / 360, graph = (q: Values, cls: string): string => path(range(0, 360, 90).map((d): P => [X(d), gy - gk * lift({ ...q, theta: d })]), cls);
    const push = (d: number, cls: string): string => { const w = K * lift({ ...v, theta: d }); return Math.abs(w) < 2 ? "" : arrow(...at(x, y, R, d * DEG), ...at(x, y, R + w, d * DEG), cls, Math.min(8, Math.abs(w) * 0.6)); };
    let g = dot(x, y, R, "pp-block") + range(0, 345, 23).map((d) => push(d, "pp-line")).join("") + line(x, y, ...at(x, y, R, v.theta * DEG), "pp-thin") + line(x, y, x + 24, y, "pp-thin") + (v.theta > 8 ? arc(x, y, 13, 0, v.theta * DEG, "pp-line") : "") + push(v.theta, "pp-b pp-thick") + dot(...at(x, y, R, v.theta * DEG), 5, "pp-b pp-full");
    g += arrow(12, 38, 12, 8, "pp-c") + small(20, 18, "to the Moon");
    g += line(gx, 28, gx, 214, "pp-thin") + line(gx, gy, 356, gy, "pp-thin") + small(gx - 5, gy + 5, "0", "end") + [1, 2, 3].map((q) => line(gx - 4, gy - q * gk, gx, gy - q * gk, "pp-line") + small(gx - 7, gy - q * gk + 5, String(q), "end")).join("") + small(356, 20, "lift in µm/s²", "end") + [90, 180, 270].map((d) => line(X(d), gy - 3, X(d), gy + 3, "pp-line") + small(X(d), 208, `${d}°`, "middle")).join("");
    return g + (kept ? graph(kept, "pp-thin pp-kept") : "") + graph(v, "pp-a") + dot(X(v.theta), gy - gk * lift(v), 5, "pp-b pp-full") + small(280, 230, "angle θ of the place", "middle");
  },
  says(v) {
    const w = lift(v), top = lift({ ...v, theta: 90 });
    return `${Math.abs(w) < 0.02 * top ? "Here the Moon hardly lifts or presses at all." : w > 0 ? "Here the Moon lifts." : "Here the Moon presses down."} The lift is strongest straight below the Moon and on the opposite side of Earth, and the press halfway between is half as strong.`;
  },
  handle: { at: (v) => at(92, 126, 44, v.theta * DEG), drag: (x, y, v) => ({ ...v, theta: (Math.atan2(126 - y, x - 92) / DEG + 360) % 360 }) },
  guesses: [
    { ask: "Go to the far side of Earth, away from the Moon. Does the Moon press the ground down there?", from: { theta: 90, a: 384000, M_M: 7.36e22, R_E: 6370 }, to: { theta: 270, a: 384000, M_M: 7.36e22, R_E: 6370 }, tell: "No, it lifts there just as strongly. The Moon pulls the centre of Earth harder than the far side, so the far side is left behind a little." },
    { ask: "Bring the Moon closer, to two thirds of the distance. How much stronger is the lift?", from: { theta: 90, a: 450000, M_M: 7.36e22, R_E: 6370 }, to: { theta: 90, a: 300000, M_M: 7.36e22, R_E: 6370 }, tell: "3.4 times as strong. The tidal acceleration goes with one over the cube of the distance, not the square." },
    { ask: "Stand where the Moon is on the horizon. Is there no tidal acceleration?", from: { theta: 90, a: 384000, M_M: 7.36e22, R_E: 6370 }, to: { theta: 0, a: 384000, M_M: 7.36e22, R_E: 6370 }, tell: "There is: it presses down, half as strongly as it lifts below the Moon. It is zero in between, near 35°." },
  ],
};

// ---------- planets of other stars ----------
const SUN = 1.3271244e20 / BIG_G;
/** Speed of the star in m/s and time for one round in years (kg, au, Suns). */
export function wobble({ M_p, a, M_s }: Values): { v: number; T: number } { const M = M_s * SUN + M_p, d = a * AUKM * 1000; return { v: Math.sqrt((BIG_G * M_p * M_p) / (d * M)), T: (TAU * Math.sqrt(d ** 3 / (BIG_G * M))) / (365.25 * DAY) }; }
/** Speed in m/s with which the star moves away from us, who are below the picture, when the planet is in the direction u. */
export const recedes = (w: number, u: number): number => -w * Math.cos(u);
const reflex: Live = {
  id: "reflex", entries: ["star-speed-from-planet"], title: "Find a planet you cannot see", w: 360, h: 238, unit: "m/s", moves: true, keeps: true,
  caption: "Top: a star and its planet circle their common centre of mass (cross), seen from above. The planet's circle is to scale. The star's circle is drawn 100 times too large. Bottom: how fast the star moves away from us (upwards) or towards us, for someone who looks along the plane of the orbit. When you press Play, a year takes a second.",
  controls: [
    { s: "a", name: "distance between the star and the planet", unit: "au", min: 1, max: 4.5, step: 0.1, start: 2.5 },
    { s: "M_p", name: "mass of the planet", unit: "kg", min: 1e27, max: 5e27, step: 1e26, start: 4e27, marks: [["Jupiter", 1.9e27]] },
    { s: "M_s", name: "mass of the star", unit: "Msun", min: 0.5, max: 2, step: 0.05, start: 1 },
  ],
  still: 1.4,
  finds: { "star-speed-from-planet": (v) => wobble(v).v },
  draw(v, t, kept) {
    const cx = 130, cy = 67, K = 14, { v: w, T } = wobble(v), u = (TAU * t) / T + 0.6, r = v.a * K * (v.M_p / (v.M_s * SUN + v.M_p)) * 100, gx = 46, gy = 188, W = 300, S = 0.42, X = (y: number): number => gx + (W * y) / 12, start = Math.max(0, t - 9), graph = (q: Values, cls: string): string => { const o = wobble(q); return path(range(0, 12, 260).map((y): P => [X(y), gy - S * recedes(o.v, (TAU * (start + y)) / o.T + 0.6)]), cls); };
    const star = at(cx, cy, r, u + Math.PI);
    let g = dot(cx, cy, v.a * K, "pp-thin pp-dash") + dot(cx, cy, r, "pp-thin") + dot(...star, 7, "pp-b pp-full") + dot(...at(cx, cy, v.a * K, u), 4.5, "pp-a pp-full") + line(cx - 5, cy, cx + 5, cy, "pp-line") + line(cx, cy - 5, cx, cy + 5, "pp-line") + arrow(278, 68, 278, 104, "pp-line") + small(286, 92, "to us") + small(286, 28, "planet") + dot(276, 23, 4.5, "pp-a pp-full") + small(286, 50, "star") + dot(276, 45, 6, "pp-b pp-full");
    g += line(gx, 142, gx, 230, "pp-thin") + line(gx, gy, gx + W, gy, "pp-thin") + [50, 0, -50].map((q) => line(gx - 4, gy - q * S, gx, gy - q * S, "pp-line") + small(gx - 7, gy - q * S + 5, String(q).replace("-", "−"), "end")).join("") + small(6, 138, "speed in m/s") + small(354, 138, "12 years across", "end");
    return g + clip("sway", gx, 140, W, 96, (kept ? graph(kept, "pp-thin pp-kept") : "") + graph(v, "pp-b")) + dot(X(t - start), gy - S * recedes(w, u), 5, "pp-b pp-full");
  },
  says(v) {
    const { v: w, T } = wobble(v);
    return `The star sways to and fro once in ${say(T, "y")}, with up to ${say(w, "m/s")}. The planet is ${say((v.M_s * SUN) / v.M_p, "", 2)} times lighter than the star, and that many times faster.`;
  },
  guesses: [
    { ask: "Bring the planet four times closer. How does the star's speed change?", from: { a: 4, M_p: 4e27, M_s: 1 }, to: { a: 1, M_p: 4e27, M_s: 1 }, tell: "It doubles, and the star sways eight times as often. So heavy planets close to their stars give the strongest signal." },
    { ask: "Swap the planet for one with half the mass. What is left of the wobble?", from: { a: 2, M_p: 4e27, M_s: 1 }, to: { a: 2, M_p: 2e27, M_s: 1 }, tell: "Half the speed, but the same rhythm. The planet is so much lighter than the star that its mass hardly changes the time for a round." },
    { ask: "Put the same planet round a star four times as heavy. Is the star four times slower?", from: { a: 2, M_p: 4e27, M_s: 0.5 }, to: { a: 2, M_p: 4e27, M_s: 2 }, tell: "No, only about half as fast. The heavier star is harder to move, but at this distance it also makes the planet circle twice as fast." },
  ],
};
/** Area that two discs share, with the distance d between their centres. */
export function shared(R: number, r: number, d: number): number {
  if (d >= R + r) return 0;
  if (d <= R - r) return Math.PI * r * r;
  const a = Math.acos((d * d + r * r - R * R) / (2 * d * r)), b = Math.acos((d * d + R * R - r * r) / (2 * d * R));
  return r * r * (a - Math.sin(2 * a) / 2) + R * R * (b - Math.sin(2 * b) / 2);
}
/** Share of the star's light that is hidden when the planet's centre is x km from the star's. */
export const hidden = ({ R_planet, R_star }: Values, x = 0): number => shared(R_star, R_planet, Math.abs(x)) / (Math.PI * R_star ** 2);
const transit: Live = {
  id: "transit", entries: ["transit-depth"], title: "A planet dims its star", w: 360, h: 238, moves: true, keeps: true,
  caption: "Top: a planet passes in front of the middle of its star, to scale. Bottom: the starlight that is left when the planet is at the place straight above. The scale of the light begins at 92%, not at zero. The star's disc is drawn equally bright everywhere, although real ones are darker at the rim. How fast the planet moves is not to scale.",
  controls: [
    { s: "R_planet", name: "radius of the planet", unit: "km", min: 10000, max: 120000, step: 100, start: 71400, marks: [["Jupiter", 69900]] },
    { s: "R_star", name: "radius of the star", unit: "km", min: 450000, max: 900000, step: 100, start: 695700 },
  ],
  still: 2.3,
  finds: { "transit-depth": (v) => hidden(v) },
  draw(v, t, kept) {
    const cx = 196, cy = 62, K = 6.2e-5, x = -140 + ((t * 56) % 280), gy = 142, S = 1000, px = cx + x, curveOf = (q: Values, cls: string): string => path(range(-140, 140, 280).map((d): P => [cx + d, gy + S * hidden(q, d / K)]), cls);
    let g = dot(cx, cy, v.R_star * K, "pp-area-b") + dot(cx, cy, v.R_star * K, "pp-b") + (kept ? dot(cx, cy, kept.R_star * K, "pp-thin pp-kept") : "") + `<circle cx="${n(px)}" cy="${cy}" r="${(v.R_planet * K).toFixed(2)}" class="pp-dark"/>` + small(8, 20, "seen from Earth");
    g += line(52, gy - 8, 52, 230, "pp-thin") + [100, 98, 96, 94, 92].map((q) => line(48, gy + (100 - q) * 10, 52, gy + (100 - q) * 10, "pp-line") + small(45, gy + (100 - q) * 10 + 5, `${q}%`, "end")).join("");
    return g + (kept ? curveOf(kept, "pp-thin pp-kept") : "") + curveOf(v, "pp-a") + line(px, cy + v.R_planet * K, px, gy + S * hidden(v, x / K), "pp-thin pp-dots") + dot(px, gy + S * hidden(v, x / K), 4.5, "pp-a pp-full") + small(354, gy - 8, "light that is left", "end", "pp-on");
  },
  says(v) {
    const d = hidden(v);
    return `The star is ${say(v.R_star / v.R_planet, "", 3)} times as wide as the planet, so at most one part in ${say(1 / d, "", 2)} of its light is hidden. The dip has a flat bottom while the whole planet is in front.`;
  },
  guesses: [
    { ask: "Double the radius of the planet. Is the dip twice as deep?", from: { R_planet: 50000, R_star: 695700 }, to: { R_planet: 100000, R_star: 695700 }, tell: "Four times as deep. The area of the planet's disc counts, not its width." },
    { ask: "Put the same planet in front of a star twice as wide. Is the dip easier to see?", from: { R_planet: 100000, R_star: 450000 }, to: { R_planet: 100000, R_star: 900000 }, tell: "No, it is only a quarter as deep. So a planet of a given size is easier to find in front of a small star." },
  ],
};

// ---------- light of the stars ----------
export const shines = ({ R, T_eff }: Values): number => (4 * Math.PI * (R * 6.957e8) ** 2 * SIGMA * T_eff ** 4) / 3.828e26;
/** Roughly the colour of a glowing body, for the drawing only. */
const glow = (T: number): string => { const pts: [number, number[]][] = [[3000, [255, 170, 90]], [4500, [255, 208, 140]], [6000, [255, 236, 190]], [8000, [226, 232, 255]], [12000, [178, 204, 255]]], i = Math.min(3, Math.max(0, pts.findIndex(([q]) => q >= T) - 1)), [[a, p], [b, q]] = [pts[i], pts[i + 1]], u = Math.min(1, Math.max(0, (T - a) / (b - a))); return `rgb(${p.map((c, j) => Math.round(c + (q[j] - c) * u)).join(",")})`; };
const shine: Live = {
  id: "shine", entries: ["stellar-luminosity"], title: "Make a star larger or hotter", w: 360, h: 220, unit: "Lsun", moves: false, keeps: true,
  caption: "Left: the star, with the size of the Sun as a dashed circle. Right: the area of the square is the power of its light. The small dark square is the Sun's. The colour of the star is only roughly right. The temperature is the effective one: that of a black body that gives off as much from each square metre. The Sun is taken at 5772 K, a little less than the rounded 5800 K.",
  controls: [
    { s: "R", name: "radius of the star, in Suns", unit: "Rsun", min: 0.2, max: 3, step: 0.05, start: 1.5 },
    { s: "T_eff", name: "effective temperature of the surface", unit: "K", min: 3000, max: 12000, step: 50, start: 7000, marks: [["Sun", 5800], ["Betelgeuse", 3600]] },
  ],
  finds: { "stellar-luminosity": shines },
  draw(v, _t, kept) {
    const cx = 92, cy = 100, K = 28, x = 192, y = 176, q = 12, w = Math.sqrt(shines(v)) * q;
    let g = `<g color="${glow(v.T_eff)}"><circle cx="${cx}" cy="${cy}" r="${n(v.R * K)}" class="pp-light"/></g>` + dot(cx, cy, v.R * K, "pp-line") + dot(cx, cy, K, "pp-line pp-dash") + small(cx, 210, "dashed: the Sun", "middle");
    if (kept) { const o = Math.sqrt(shines(kept)) * q; g += dot(cx, cy, kept.R * K, "pp-thin pp-kept") + path([[x, y - o], [x + o, y - o], [x + o, y]], "pp-thin pp-kept"); }
    g += box(x, y - w, w, w, "pp-area-b") + box(x, y - w, w, w, "pp-frame") + box(x, y - q, q, q, "pp-dense") + small(x, y + 18, "power of the light:");
    return g + text(x, y + 37, `${say(shines(v), "")} ${say(shines(v)) === "1" ? "Sun" : "Suns"}`, "start");
  },
  says(v) {
    return `Its surface is ${asMuch(v.R ** 2, "large")} as the Sun's. Each square metre gives off ${asMuch(shines({ ...v, R: 1 }), "much light and heat")} as one on the Sun.`;
  },
  guesses: [
    { ask: "Double the temperature. How much more light and heat does the star give off?", from: { R: 1, T_eff: 5000 }, to: { R: 1, T_eff: 10000 }, tell: "16 times as much. Every square metre of the surface does, because the temperature enters with its fourth power." },
    { ask: "Double the radius instead.", from: { R: 1, T_eff: 7000 }, to: { R: 2, T_eff: 7000 }, tell: "Four times as much: the surface is four times as large. The temperature counts far more than the size." },
    { ask: "Make a star of the Sun's temperature twice as wide, but only 4100 K hot. Which one shines more?", from: { R: 1, T_eff: 5800 }, to: { R: 2, T_eff: 4100 }, tell: "They shine about equally. Four times the surface makes up for the lower temperature, where each square metre gives off a quarter." },
  ],
};
/** Sunlight at Earth's distance is 1; the same from another star at another distance. */
export const falls = ({ L, d }: Values): number => (L * 3.828e26) / (4 * Math.PI * (d * AUKM * 1000) ** 2);
const sunlight: Live = {
  id: "sunlight", entries: ["flux-luminosity"], title: "How much light does a planet get?", w: 360, h: 220, unit: "W/m^2", moves: false, keeps: true,
  caption: "Top: a star and a planet, seen from above. The distance is to scale, the sizes are not. On the dashed green circle, a square metre gets as much light as at Earth's distance from the Sun. Bottom: the power that falls on one square metre facing the star. The green mark is the value for Earth. Nothing on the way absorbs the light.",
  controls: [
    { s: "d", name: "distance from the star", unit: "au", min: 0.7, max: 3.2, step: 0.05, start: 2 },
    { s: "L", name: "luminosity of the star, in Suns", unit: "Lsun", min: 0.5, max: 4, step: 0.05, start: 1 },
  ],
  finds: { "flux-luminosity": falls },
  draw(v, _t, kept) {
    const x = 34, y = 76, K = 92, S = 0.027, bx = 16, by = 170, w = falls(v), one = falls({ L: 1, d: 1 }) * S;
    let g = clip("light", 0, 0, 360, 152, range(-0.2, 0.2, 4).map((u) => line(x, y, x + 400 * Math.cos(u), y - 400 * Math.sin(u), "pp-thin")).join("") + dot(x, y, Math.sqrt(v.L) * K, "pp-c pp-dash") + (kept ? dot(x, y, kept.d * K, "pp-thin pp-kept") : "")) + dot(x, y, 9 + 2 * v.L, "pp-b pp-full") + dot(x + v.d * K, y, 7, "pp-a pp-full");
    g += box(bx, by, w * S, 18, "pp-b pp-full") + line(bx + one, by - 5, bx + one, by + 23, "pp-c pp-thick") + (kept ? line(bx + falls(kept) * S, by - 5, bx + falls(kept) * S, by + 23, "pp-line pp-kept") : "");
    return g + small(bx, 212, `${say(w, "W/m^2")} on each square metre`) + ruler(256, 144, K / 2, "0.5 au");
  },
  says(v) {
    const r = Math.sqrt(v.L), q = falls(v) / falls({ L: 1, d: 1 });
    return `The planet gets ${Math.abs(q - 1) < 0.005 ? `${Math.abs(q - 1) < 1e-9 ? "" : "about "}as much light as arrives` : `${say(q, "")} times the light that arrives`} at Earth's distance from the Sun. To get exactly as much, it would have to be ${say(r, "au")} from this star.`;
  },
  guesses: [
    { ask: "Move the planet twice as far out. Does it get half the light?", from: { d: 1, L: 1 }, to: { d: 2, L: 1 }, tell: "A quarter. The same light is spread over a sphere with twice the radius and four times the area." },
    { ask: "Make the star four times as luminous. How far does the green circle move out?", from: { d: 2, L: 1 }, to: { d: 2, L: 4 }, tell: "To twice the distance, not four times. The planet at 2 au now gets as much light as Earth gets from the Sun." },
  ],
};
export const parsecs = ({ a, p }: Values): number => (a * AUKM * 1000) / (p * Math.PI / 648000) / ((648000 / Math.PI) * AUKM * 1000);
const shift: Live = {
  id: "shift", entries: ["parallax-distance"], title: "Measure a star without going there", w: 360, h: 236, unit: "pc", moves: true, keeps: true,
  caption: "Top: Earth's orbit seen from the side, and a near star. Its distance is to scale, but the orbit is drawn hundreds of thousands of times too large, and so is the angle p at the star (green arc). Bottom: how the near star moves among the distant ones in the sky, on one scale. It is taken to stand in the plane of Earth's orbit. When you press Play, a year takes six seconds.",
  controls: [
    { s: "p", name: "parallax, half of the whole shift", unit: "arcsec", min: 0.1, max: 0.75, step: 0.01, start: 0.3 },
    { s: "a", name: "radius of the orbit you measure from", unit: "au", min: 0.8, max: 1.6, step: 0.05, start: 1 },
  ],
  still: 1.1,
  finds: { "parallax-distance": parsecs },
  draw(v, t, kept) {
    const x = 30, y = 66, K = 19, r = v.a * 30, D = parsecs(v), sx = x + D * K, u = (TAU * t) / 6, ex = x + 6 * Math.cos(u), ey = y - r * Math.sin(u), cx = 180, cy = 186, S = 150;
    let g = line(x, y - r, sx, y, "pp-thin pp-dash") + line(x, y + r, sx, y, "pp-thin pp-dash") + line(x, y, sx, y, "pp-thin") + arc(sx, y, 24, Math.PI - Math.atan(r / (D * K)), Math.PI, "pp-c") + path(range(0, TAU, 60).map((q): P => [x + 6 * Math.cos(q), y - r * Math.sin(q)]), "pp-line") + dot(x, y, 5, "pp-b pp-full") + line(ex, ey, sx, y, "pp-a") + dot(ex, ey, 4.5, "pp-a pp-full") + dot(sx, y, 5.5, "pp-b pp-full") + (kept ? dot(x + parsecs(kept) * K, y, 6, "pp-line pp-kept") : "");
    g += small(Math.max(sx, 90), y + 24, say(D, "pc"), "middle", "pp-on") + ruler(256, 126, 3 * K, "3 pc");
    g += box(6, 148, 348, 72, "pp-glass") + box(6, 148, 348, 72, "pp-frame") + [[30, 166], [76, 205], [140, 160], [214, 209], [262, 163], [318, 200], [340, 158], [22, 210]].map(([p, q]) => dot(p, q, 1.8, "pp-line pp-full")).join("") + line(cx, cy - 8, cx, cy + 8, "pp-thin") + line(cx, cy + 18, cx + v.p * S, cy + 18, "pp-c pp-thick") + small(cx + (v.p * S) / 2, cy + 14, sym("p"), "middle", "pp-on") + line(cx - v.p * S, cy, cx + v.p * S, cy, "pp-thin pp-dots");
    return g + dot(cx + v.p * S * Math.sin(u), cy, 5.5, "pp-b pp-full") + small(8, 142, "in the sky");
  },
  says(v) {
    const D = parsecs(v);
    return `The light of this star is ${say(D * 3.2615638, "y")} on its way. The whole shift is ${say(2 * v.p, "arcsec")}, which is one part in ${say(Math.round(3600 / (2 * v.p)), "")} of a degree.`;
  },
  guesses: [
    { ask: "Another star shifts only half as much. How far away is it?", from: { p: 0.4, a: 1 }, to: { p: 0.2, a: 1 }, tell: "Twice as far: 5 parsecs instead of 2.5." },
    { ask: "Go from 0.2 to 0.1 arcseconds, a step of only 0.1. How far does the star move away?", from: { p: 0.2, a: 1 }, to: { p: 0.1, a: 1 }, tell: "By 5 parsecs. The same step from 0.7 to 0.6 is worth only 0.24 parsecs. So a small error matters most for distant stars." },
    { ask: "Someone on a planet at 1.5 au measures the same angle for a star. Is it as far away as our star?", from: { p: 0.3, a: 1 }, to: { p: 0.3, a: 1.5 }, tell: "No, 1.5 times as far. A wider orbit gives a larger shift, so distant stars are easier to measure from there." },
  ],
};
/** Change of the wavelength, in the unit of the wavelength. */
export const moved = ({ lambda, v }: Values): number => (lambda * v) / LIGHT;
const hue = (nm: number): string => { const up = (a: number, b: number): number => Math.min(1, Math.max(0, (nm - a) / (b - a))), r = nm < 440 ? 0.55 * (1 - up(400, 440)) : up(510, 580), g = nm < 510 ? up(440, 490) : 1 - up(580, 645), b = 1 - up(490, 510); return `rgb(${[r, g, b].map((x) => Math.round(90 + 165 * Math.sqrt(x))).join(",")})`; };
const redshift: Live = {
  id: "redshift", entries: ["doppler-shift-light"], title: "Read a star's speed from its light", w: 360, h: 232, unit: "nm", moves: false, keeps: true,
  caption: "Top: the star and its velocity along the line to us. Bottom: its light spread out by wavelength, with one dark line in it. Dashed is the place of the line for a star at rest. The colours are approximate. Below, the light waves at rest and as we get them, enlarged. The rule holds only for speeds far below that of light, here up to 5% of it.",
  controls: [
    { s: "v", name: "speed away from us", unit: "km/s", min: -15000, max: 15000, step: 10, start: 9000 },
    { s: "lambda", name: "wavelength of the line at rest", unit: "nm", min: 420, max: 700, step: 0.1, start: 656.3, marks: [["Middle of the blue filter", 445], ["Middle of the visual filter", 551]] },
  ],
  finds: { "doppler-shift-light": moved },
  draw(q, _t, kept) {
    const X = (nm: number): number => 14 + (nm - 390) * 0.93, top = 74, h = 42, d = moved(q), wave = (y: number, nm: number, cls: string): string => curve(74, 352, (x) => y - 8 * Math.sin((TAU * (x - 74)) / (nm * 0.06)), cls, 260);
    let g = dot(180, 28, 11, "pp-b pp-full") + small(8, 32, "← to us") + (Math.abs(q.v) >= 300 ? arrow(180 + Math.sign(q.v) * 14, 28, 180 + Math.sign(q.v) * (20 + Math.abs(q.v) * 0.006), 28, "pp-a pp-thick") : "");
    for (let x = 14; x < 346; x += 4) g += `<g color="${hue(390 + (x + 2 - 14) / 0.93)}"><rect x="${x}" y="${top}" width="4" height="${h}" class="pp-light"/></g>`;
    g += box(14, top, 332, h, "pp-frame") + [400, 500, 600, 700].map((k) => line(X(k), top + h, X(k), top + h + 5, "pp-line") + small(X(k), top + h + 19, k === 700 ? "700 nm" : String(k), "middle")).join("");
    if (kept) g += line(X(kept.lambda + moved(kept)), top - 4, X(kept.lambda + moved(kept)), top + h + 4, "pp-thin pp-kept");
    g += line(X(q.lambda), top - 14, X(q.lambda), top + h, "pp-line pp-dash") + line(X(q.lambda + d), top, X(q.lambda + d), top + h, "pp-ground pp-thick") + (Math.abs(d) * 0.93 > 8 ? arrow(X(q.lambda), top - 9, X(q.lambda + d), top - 9, "pp-c", 7) : "");
    return g + small(8, 172, "at rest") + wave(168, q.lambda, "pp-line") + small(8, 206, "for us") + wave(202, q.lambda + d, "pp-a");
  },
  says(q) {
    const d = moved(q), part = say(100 * Math.abs(q.v) / LIGHT, "", 2);
    if (q.v === 0) return "The star is at rest along our line of sight, so the line stays where it is. It may still move sideways, which this shift does not show.";
    return `The wave arrives ${part}% ${q.v > 0 ? "longer" : "shorter"}, ${say(q.lambda + d, "nm", 5)} instead of ${say(q.lambda, "nm", 4)}, because the star ${q.v > 0 ? "moves away" : "comes closer"} at ${part}% of the speed of light.`;
  },
  guesses: [
    { ask: "Turn the star round, so that it comes towards us just as fast. What happens to the line?", from: { v: 9000, lambda: 600 }, to: { v: -9000, lambda: 600 }, tell: "It moves just as far to the other side: 18 nm towards the shorter, bluer waves instead of the longer ones." },
    { ask: "Take a line of 420 nm instead of 630 nm in the same star. Is it shifted as far?", from: { v: 12000, lambda: 630 }, to: { v: 12000, lambda: 420 }, tell: "Only two thirds as far. Every wavelength changes by the same percentage, not by the same number of nanometres." },
    { ask: "Slow the star down to 30 km/s. Can you still see the shift?", from: { v: 9000, lambda: 600 }, to: { v: 30, lambda: 600 }, tell: "Not here. It is 0.06 nm, one part in 10 000 of the wavelength. Speeds like this take a fine measurement." },
  ],
};

// ---------- light in a gas ----------
/** Density in g/m³, opacity in m²/kg, path in m. */
export const depth = ({ rho, kappa, s }: Values): number => (rho / 1000) * kappa * s;
const RAYS = 40;
const fog: Live = {
  id: "fog", entries: ["optical-depth"], title: "How far does the light get?", w: 360, h: 226, moves: false, keeps: true,
  caption: "Forty rays of light enter a cloud from the left. Each stops where a particle takes it out of the beam (brown dot), by absorbing or scattering it. The dots in the cloud show the density. The green lines mark steps of one in optical depth. The places are chosen so that the counts fit the law. The cloud is even and gives off no light.",
  controls: [
    { s: "s", name: "thickness of the cloud", unit: "m", min: 200, max: 2000, step: 50, start: 1500 },
    { s: "rho", name: "density of the gas", unit: "g/m^3", min: 0.2, max: 2, step: 0.05, start: 1 },
    { s: "kappa", name: "opacity, the blocking area of each kilogram", unit: "m^2/kg", min: 0.2, max: 2, step: 0.05, start: 1 },
  ],
  finds: { "optical-depth": depth },
  draw(v, _t, kept) {
    const x0 = 44, K = 0.125, top = 16, h = 168, W = v.s * K, tau = depth(v), free = W / tau;
    let g = box(x0, top, W, h, "pp-water") + (kept && kept.s !== v.s ? line(x0 + kept.s * K, top - 6, x0 + kept.s * K, top + h + 6, "pp-line pp-kept") : "");
    const N = Math.round(v.rho * W * 1.1);
    for (let i = 0; i < N; i++) g += dot(x0 + W * even(i, G1), top + h * dice(i), 1.1, "pp-thin pp-full");
    for (let k = 1; k * free < W && free > 5 && k < 9; k++) g += line(x0 + k * free, top, x0 + k * free, top + h, "pp-c pp-dash");
    for (let i = 0; i < RAYS; i++) {
      const y = top + (h * (i + 0.5)) / RAYS, d = -free * Math.log((((i * 17) % RAYS) + 0.5) / RAYS); // each fortieth of the law's stops is used once
      g += line(x0 - 34, y, d < W ? x0 + d : 340, y, "pp-front") + (d < W ? dot(x0 + d, y, 2, "pp-b pp-full") : "");
    }
    const out = Array.from({ length: RAYS }, (_, i) => -free * Math.log((i + 0.5) / RAYS)).filter((d) => d >= W).length;
    return g + small(8, 214, `${out} of 40 rays get through`) + ruler(238, 210, 500 * K, "500 m");
  },
  says(v) {
    const t = depth(v);
    return `Light travels ${say(1000 / (v.rho * v.kappa), "m")} on average before it is stopped. The cloud is ${asMuch(t, "thick")} as that, so ${say(100 * Math.exp(-t), "", 2)}% of the light passes straight through.`;
  },
  guesses: [
    { ask: "Squeeze the cloud to half its thickness. The same gas is now twice as dense. Does more light get through?", from: { s: 2000, rho: 0.5, kappa: 1 }, to: { s: 1000, rho: 1, kappa: 1 }, tell: "No, exactly the same share. Each ray still meets the same amount of gas. Only density times thickness counts." },
    { ask: "At an optical depth of 1, 37% of the light gets through. Make the cloud twice as thick. Is nothing left?", from: { s: 1000, rho: 1, kappa: 1 }, to: { s: 2000, rho: 1, kappa: 1 }, tell: "14% is left. The second half lets through 37% of what the first half left over." },
  ],
};

// ---------- the life of a star ----------
/** Lifetime in years. */
export const lasts = ({ T_sun, M, M_sun, L, L_sun }: Values): number => (T_sun * (M / M_sun)) / (L / L_sun);
const years = (y: number): string => (y >= 1e9 ? `${say(y / 1e9, "")} billion years` : `${say(y / 1e6, "")} million years`);
const fuel: Live = {
  id: "fuel", entries: ["main-sequence-lifetime"], title: "More fuel, shorter life", w: 360, h: 212, unit: "y", moves: true,
  caption: "Two tanks of fuel, one for the Sun and one for another star. The width of a tank is the mass of the star. The level falls as the fuel is used up, and the rate is the star's luminosity. Every star is taken to use the same share of its mass, and to shine steadily. The Sun lasts ten billion years here. When you press Play, a billion years take a second.",
  controls: [
    { s: "M", name: "mass of the star, in Suns", unit: "Msun", min: 0.5, max: 3, step: 0.05, start: 2 },
    { s: "L", name: "luminosity of the star, in Suns", unit: "Lsun", min: 0.0625, max: 40, step: 0.0625, start: 16 },
    { s: "T_sun", name: "lifetime of the Sun", unit: "y", min: 1e10, max: 1e10, step: 1, start: 1e10, more: true, marks: [["Sun", 1e10]] },
    { s: "M_sun", name: "mass of the Sun", unit: "Msun", min: 1, max: 1, step: 1, start: 1, more: true },
    { s: "L_sun", name: "luminosity of the Sun", unit: "Lsun", min: 1, max: 1, step: 1, start: 1, more: true },
  ],
  still: 0.4,
  finds: { "main-sequence-lifetime": lasts },
  draw(v, t) {
    const y = 160, H = 108, K = 62, tank = (x: number, M: number, life: number, name: string): string => { const w = M * K, left = Math.max(0, 1 - (t * 1e9) / life), h = H * left, c = x + w / 2; return (h > 0.2 ? area([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], "pp-area-b") + line(x, y - h, x + w, y - h, "pp-b") : "") + box(x, y - H, w, H, "pp-frame") + small(c, y + 18, name, "middle") + small(c, Math.abs(h - 53) < 16 ? y - 72 : y - 48, left > 0 ? `${say(100 * left, "", 3)}%` : "empty", "middle", "pp-on"); };
    return text(180, 22, `after ${say(t, "")} billion years`) + tank(40, 1, 1e10, "the Sun") + tank(150, v.M, lasts(v), "the star") + small(70, y + 40, "10 billion years", "middle") + small(150, y + 40, `lasts ${years(lasts(v))}`);
  },
  says(v) {
    const f = v.M / v.L, usual = v.M ** 4;
    if (v.M === 1 && v.L === 1) return "This star is like the Sun, so it lasts as long.";
    return `The star has ${asMuch(v.M, "much fuel")} as the Sun and burns it ${asMuch(v.L, "fast")}, so it lasts ${Math.abs(f - 1) < 0.005 ? "about as long as the Sun" : f > 1 ? `${say(f, "")} times as long` : `${say(100 * f, "", 2)}% as long`}. On the main sequence, a star of this mass shines roughly as strongly as ${say(usual, "", 2) === "1" ? "the Sun" : `${say(usual, "", 2)} Suns`}.`;
  },
  guesses: [
    { ask: "Take a star with twice the Sun's mass and 16 times its luminosity. With twice the fuel, does it last twice as long?", from: { M: 1, L: 1, T_sun: 1e10, M_sun: 1, L_sun: 1 }, to: { M: 2, L: 16, T_sun: 1e10, M_sun: 1, L_sun: 1 }, tell: "No, only an eighth as long: 1.25 billion years. Twice the fuel does not help when it is used 16 times as fast." },
    { ask: "And a star of half the Sun's mass, with a sixteenth of its luminosity?", from: { M: 1, L: 1, T_sun: 1e10, M_sun: 1, L_sun: 1 }, to: { M: 0.5, L: 0.0625, T_sun: 1e10, M_sun: 1, L_sun: 1 }, tell: "It lasts eight times as long, 80 billion years. It has little fuel but uses it very slowly." },
  ],
};

// ---------- white dwarfs ----------
export const dwarf = ({ R_1, M_1, M_2 }: Values): number => R_1 * Math.cbrt(M_1 / M_2);
const dwarfs: Live = {
  id: "dwarfs", entries: ["white-dwarf-mass-radius"], title: "Add mass and watch it shrink", w: 360, h: 236, unit: "km", moves: false, keeps: true,
  caption: "Two white dwarfs, cut open and drawn to one scale. The darker, the denser on average. The dashed circle is Earth. Both are made of matter with the same mass for each electron. The rule fails for heavier white dwarfs, close to the Chandrasekhar mass, so the sliders stop at 0.8 solar masses.",
  controls: [
    { s: "M_2", name: "mass of star 2, in Suns", unit: "Msun", min: 0.1, max: 0.8, step: 0.01, start: 0.6 },
    { s: "M_1", name: "mass of star 1, in Suns", unit: "Msun", min: 0.1, max: 0.8, step: 0.01, start: 0.3 },
    { s: "R_1", name: "radius of star 1", unit: "km", min: 9000, max: 12000, step: 100, start: 12000 },
  ],
  finds: { "white-dwarf-mass-radius": dwarf },
  draw(v, _t, kept) {
    const K = 0.0041, y = 104, x1 = 66, x2 = 246, R2 = dwarf(v), shade = (M: number, R: number): string => Math.min(0.9, 0.17 * Math.sqrt((M / 0.3) * (12000 / R) ** 3)).toFixed(3), star = (x: number, R: number, M: number): string => `<circle cx="${x}" cy="${y}" r="${n(R * K)}" class="pp-dense" fill-opacity="${shade(M, R)}"/>` + dot(x, y, R * K, "pp-a") + dot(x, y, 6370 * K, "pp-line pp-dash");
    return star(x1, v.R_1, v.M_1) + star(x2, R2, v.M_2) + (kept ? dot(x2, y, dwarf(kept) * K, "pp-thin pp-kept") : "") + small(x1, 214, "star 1", "middle") + small(x1, 230, `${say(v.M_1, "")} Suns`, "middle") + small(x2, 214, `star 2: ${say(R2, "km")}`, "middle", "pp-on") + small(x2, 230, `${say(v.M_2, "")} Suns`, "middle") + ruler(112, 14, 5000 * K, "5000 km");
  },
  says(v) {
    const m = v.M_2 / v.M_1, r = dwarf(v) / v.R_1;
    return m === 1 ? "Equal masses give equal sizes." : Math.abs(m - 1) < 0.018 ? "The masses are almost equal, and so are the sizes." : `Star 2 has ${say(m, "")} times the mass of star 1, but ${say(r, "")} times its radius. On average its matter is ${say(m * m, "")} times as dense.`;
  },
  guesses: [
    { ask: "Double the mass of star 2. Does it get larger?", from: { M_2: 0.3, M_1: 0.3, R_1: 12000 }, to: { M_2: 0.6, M_1: 0.3, R_1: 12000 }, tell: "No, it shrinks to 79% of its radius. The stronger gravity squeezes the electrons more tightly." },
    { ask: "Give it eight times the mass it had. How much smaller is it?", from: { M_2: 0.1, M_1: 0.4, R_1: 10000 }, to: { M_2: 0.8, M_1: 0.4, R_1: 10000 }, tell: "Half as wide, because the cube root of 8 is 2. Eight times the mass in an eighth of the volume makes it 64 times as dense." },
  ],
};

// ---------- a gas cloud that falls together ----------
const PC = (648000 / Math.PI) * AUKM * 1000, AGE = 1e5 * 365.25 * DAY;
export const jeans = ({ c_s, rho_0 }: Values): number => Math.sqrt((Math.PI * (c_s * 1000) ** 2) / (BIG_G * rho_0)) / PC;
/** Square of the angular frequency of a ripple with the wave number k (1/pc). */
export const beat = ({ c_s, rho_0 }: Values, k: number): number => (c_s * 1000 * (k / PC)) ** 2 - 4 * Math.PI * BIG_G * rho_0;
const HELD = 0.4; // wavelength in parsecs where it has no slider
const ripple = (own: boolean): Live => {
  const K = 260, wave = (v: Values): number => (own ? TAU / v.k : HELD);
  return {
    id: own ? "ripple" : "clump", entries: [own ? "jeans-dispersion-relation" : "jeans-length"], title: own ? "Swing or fall together?" : "Will this cloud fall together?", w: 360, h: 226, ...(own ? {} : { unit: "pc" }), moves: true, keeps: !own,
    caption: `A gas cloud with ${own ? "a small ripple in its density" : "a ripple of 0.4 parsecs in its density"}. The darker, the denser. Below, the length of the ripple is compared with the Jeans length, at which a ripple would neither swing nor grow. When you press Play, 100 000 years take one second. The ripple is drawn stronger than the law strictly allows, and the picture starts again when it gets too strong.`,
    controls: [
      ...(own ? [{ s: "k", name: "wave number, high for short ripples", unit: "1/pc", min: 6, max: 100, step: 0.5, start: 40 }] : []),
      { s: "c_s", name: "speed of sound, higher in warmer gas", unit: "km/s", min: 0.1, max: 0.4, step: 0.005, start: 0.2 },
      { s: "rho_0", name: "density of the gas", unit: "kg/m^3", min: 1e-17, max: 6e-17, step: 1e-18, start: 3e-17 },
    ],
    still: 0,
    finds: own ? { "jeans-dispersion-relation": (v) => (beat(v, v.k) < 0 ? NaN : Math.sqrt(beat(v, v.k))) } : { "jeans-length": jeans },
    draw(v, t, kept) {
      const len = wave(v), w2 = beat(v, TAU / len), w = Math.sqrt(Math.abs(w2)) * AGE, J = jeans(v), x0 = 10, W = 340, first = 0.35, end = w2 < 0 && w > 0.02 ? Math.acosh(1 / first) / w : Infinity, A = w2 >= 0 ? first * Math.cos(w * t) : first * Math.cosh(w * (t % (end + 0.8) > end ? end : t % (end + 0.8)));
      let g = "";
      for (let x = 0; x < W; x += 4) g += `<rect x="${x0 + x}" y="28" width="4" height="96" shape-rendering="crispEdges" class="pp-dense" fill-opacity="${(0.45 * (1 + Math.min(1, A) * Math.cos((TAU * (x + 2 - W / 2)) / (len * K)))).toFixed(3)}"/>`;
      g += box(x0, 28, W, 96, "pp-frame") + small(x0, 18, w2 < 0 ? "gravity wins: the ripple grows" : "pressure wins: the ripple swings");
      const bar = (y: number, q: number, cls: string, name: string): string => line(x0, y, x0 + q * K, y, `${cls} pp-thick`) + line(x0, y - 5, x0, y + 5, cls) + line(x0 + q * K, y - 5, x0 + q * K, y + 5, cls) + small(x0, y - 10, name);
      return g + bar(160, len, "pp-a", `length of the ripple: ${say(len, "pc")}`) + bar(200, J, "pp-b", `Jeans length: ${say(J, "pc")}`) + (kept ? line(x0 + jeans(kept) * K, 192, x0 + jeans(kept) * K, 208, "pp-line pp-kept") : "") + ruler(262, 218, 0.2 * K, "0.2 pc");
    },
    says(v) {
      const w2 = beat(v, TAU / wave(v)), w = Math.sqrt(Math.abs(w2)), f = wave(v) / jeans(v), y = (s: number): string => { const k = s / (365.25 * DAY) / 1000; return k < 1000 ? `${say(Math.round(k), "")} 000 years` : `${say(k / 1000, "")} million years`; };
      return `The ripple is ${Math.abs(f - 1) < 0.006 ? "almost exactly" : `${say(f, "")} times`} as long as the Jeans length. ` + (Math.abs(f - 1) < 0.01 ? "It is right at the border, and hardly swings or grows." : w2 > 0 ? `The pressure drives the gas back before it can gather. One swing takes ${y(TAU / w)}.` : `Gravity gathers the gas faster than its pressure can push back. After a while, the ripple grows 2.7 times in every ${y(1 / w)}.`);
    },
    guesses: own ? [
      { ask: "Make the ripple four times as long. Does it still swing?", from: { k: 40, c_s: 0.2, rho_0: 3e-17 }, to: { k: 10, c_s: 0.2, rho_0: 3e-17 }, tell: "No, now it grows. Sound needs longer to cross a longer ripple, and gravity is quicker." },
      { ask: "Warm the gas, so that sound is twice as fast in it. Does the long ripple still grow?", from: { k: 20, c_s: 0.15, rho_0: 3e-17 }, to: { k: 20, c_s: 0.3, rho_0: 3e-17 }, tell: "No, it swings. The first term is now four times as large, and it wins over the gravity of the gas." },
    ] : [
      { ask: "Cool the gas until sound is half as fast. How does the Jeans length change?", from: { c_s: 0.4, rho_0: 3e-17 }, to: { c_s: 0.2, rho_0: 3e-17 }, tell: "It halves. Now the ripple of 0.4 parsecs is longer than that, so it grows. Cold gas falls together more easily." },
      { ask: "Make the gas four times as dense. Do larger or smaller clumps fall together now?", from: { c_s: 0.3, rho_0: 1e-17 }, to: { c_s: 0.3, rho_0: 4e-17 }, tell: "Smaller ones can too: the Jeans length halves. So a cloud that gets denser while it stays equally cold can break up into smaller pieces." },
    ],
  };
};

// ---------- a shock wave ----------
/** Density behind the shock divided by the density in front, and its highest value for this gas. */
export const squeeze = ({ gamma, P }: Values): number => ((gamma + 1) * P + (gamma - 1)) / ((gamma - 1) * P + (gamma + 1));
export const most = (gamma: number): number => (gamma + 1) / (gamma - 1);
const shock: Live = {
  id: "shock", entries: ["shock-density-ratio"], title: "Run into a shock wave", w: 360, h: 222, unit: "kg/m^3", moves: true, keeps: true,
  caption: "The view travels along with a flat, very thin shock wave, so the gas (dots) streams into it from the right, always at the same pace here and not to scale. Behind it, on the left, the gas is slower and denser. The gas is ideal and loses no heat as light. The bar shows how many times as dense it gets, and the green mark the most that this gas allows.",
  controls: [
    { s: "P", name: "pressure behind, divided by the pressure in front", unit: "", min: 1, max: 100, step: 0.5, start: 5 },
    { s: "gamma", name: "adiabatic index of the gas", unit: "", min: 1.3, max: 1.6667, step: 0.0001, start: 1.4, marks: [["Air", 1.4]] },
    { s: "rho_0", name: "density of the gas in front", unit: "kg/m^3", min: 0.5, max: 2, step: 0.01, start: 1.29, marks: [["Air at 0 °C", 1.29]] },
  ],
  finds: { "shock-density-ratio": (v) => squeeze(v) * v.rho_0 },
  draw(v, t, kept) {
    const X = 180, top = 26, h = 104, f = squeeze(v), gap = 17 / Math.sqrt(v.rho_0 / 1.29), rows = 8, flow = (t * 40) / gap, x0 = 10, x1 = 350, bx = 20, S = 40;
    let g = "";
    for (let j = 0; j < rows; j++) { const o = even(j, G1); for (let i = Math.floor(flow - o - ((X - x0) * f) / gap) - 1; i <= Math.ceil(flow - o + (x1 - X) / gap); i++) { const u = (i + o + 0.7 * dice(89 * i + 13 * j + 5) - flow) * gap, x = X + (u > 0 ? u : u / f); if (x > x0 + 2 && x < x1 - 2) g += dot(x, top + (h * (j + 0.5)) / rows + 9 * (dice(97 * i + j) - 0.5), 1.7, "pp-a pp-full"); } }
    g += box(x0, top, x1 - x0, h, "pp-frame") + line(X, top - 6, X, top + h + 6, "pp-b pp-thick") + small(x0, 16, "behind") + small(X, 16, "shock", "middle") + small(x1, 16, "in front", "end") + arrow(340, 146, 340 - 46, 146, "pp-line") + arrow(X - 20, 146, X - 20 - 46 / f, 146, "pp-line", Math.min(9, 30 / f)) + small(288, 150, "speed of the gas", "end");
    g += box(bx, 172, f * S, 16, "pp-area") + box(bx, 172, f * S, 16, "pp-frame") + line(bx + most(v.gamma) * S, 166, bx + most(v.gamma) * S, 194, "pp-c pp-thick") + (kept ? line(bx + squeeze(kept) * S, 166, bx + squeeze(kept) * S, 194, "pp-line pp-kept") : "") + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => line(bx + k * S, 188, bx + k * S, 193, "pp-line") + small(bx + k * S, 208, k ? `${k}` : "0", "middle")).join("");
    return g + small(352, 208, "times", "end");
  },
  says(v) {
    const f = squeeze(v);
    if (v.P < 1.03) return v.P === 1 ? "Without a jump in pressure there is no shock, and nothing changes." : "The jump in pressure is very small, and the gas hardly changes.";
    return `The gas gets ${say(f, "")} times as dense and ${say(v.P / f, "")} times as hot, counted in kelvin. However strong the shock, this gas never gets more than ${say(most(v.gamma), "")} times as dense.`;
  },
  guesses: [
    { ask: "Make the shock ten times as strong. Does the gas get ten times as dense?", from: { P: 10, gamma: 1.4, rho_0: 1.29 }, to: { P: 100, gamma: 1.4, rho_0: 1.29 }, tell: "Not even twice: it goes from 3.8 to 5.7 times. The rest of the pressure comes from heat, and hot gas resists the squeeze." },
    { ask: "Take a gas of single atoms, with an index of 5/3. Can it be squeezed more?", from: { P: 100, gamma: 1.4, rho_0: 1.29 }, to: { P: 100, gamma: 1.6667, rho_0: 1.29 }, tell: "Less: 3.9 times, and never more than 4 times. With an index of 1.4 the limit is 6 times." },
  ],
};

export const SPACE = [shapeOf(false), shapeOf(true), twoEnds(false), twoEnds(true), parts(false), parts(true), hover, flyby(false), flyby(true), spare, transfer, lineUp, tilting(false), tilting(true), launch, bulge,
  air(false), air(true), blanket, tides, reflex, transit, shine, sunlight, shift, redshift, fog, fuel, dwarfs, ripple(false), ripple(true), shock];
