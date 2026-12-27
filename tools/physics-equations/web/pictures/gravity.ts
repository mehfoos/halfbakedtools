// Curved space-time, black holes, stars with strong gravity and gravitational waves.
// Lengths near a mass are in units of GM/c², and times in GM/c³. A radius r is the coordinate radius: a sphere through the place has the area 4πr².
import { DEG, arc, area, arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

const small = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => text(x, y, s, anchor, `pp-small${cls && ` ${cls}`}`);
const GMc = `${sym("G")}${sym("M")}/${sym("c")}²`, STAR = sym("a", "⋆");
const hole = (x: number, y: number, r: number): string => dot(x, y, r, "pp-line pp-full");
const TAU = 2 * Math.PI;
/** A clock whose hand has made so many turns. */
const clock = (x: number, y: number, r: number, turns: number): string => dot(x, y, r, "pp-nut") + range(0, 11, 11).map((i) => line(x + r * 0.82 * Math.sin(i * 30 * DEG), y - r * 0.82 * Math.cos(i * 30 * DEG), x + r * Math.sin(i * 30 * DEG), y - r * Math.cos(i * 30 * DEG), "pp-line")).join("") + line(x, y, x + r * 0.72 * Math.sin(TAU * turns), y - r * 0.72 * Math.cos(TAU * turns), "pp-b pp-thick") + dot(x, y, 2.2, "pp-b pp-full");
/** The x between lo and hi where the rising function f reaches the value y. */
export function solve(f: (x: number) => number, y: number, lo: number, hi: number): number {
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Place in a table of numbers that rise with the first column, read off between the rows. */
function read(table: number[][], x: number): number[] {
  let lo = 0, hi = table.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m]![0]! <= x) lo = m; else hi = m; }
  const a = table[lo]!, b = table[hi]!, u = Math.min(1, Math.max(0, (x - a[0]!) / (b[0]! - a[0]!)));
  return a.map((q, i) => q + u * (b[i]! - q));
}

// ---------- the bent space round a mass ----------
/** A star of even density with the radius R = 3GM/c², and the height of the surface that shows the distances round it. */
export const BOWL = { R: 3, from: 3, to: 5, wide: 8 };
const CAP = Math.sqrt(BOWL.R ** 3 / 2);
export const bowl = (r: number): number => (r < BOWL.R ? CAP - Math.sqrt(CAP ** 2 - r * r) : Math.sqrt(8 * (r - 2)) - Math.sqrt(8 * (BOWL.R - 2)) + CAP - Math.sqrt(CAP ** 2 - BOWL.R ** 2));
/** Distance by ruler from the horizon out to the radius r: the small steps dr/√(1 − 2/r) added up. */
export const ruler = (r: number): number => Math.sqrt(r * (r - 2)) + 2 * Math.log((Math.sqrt(r) + Math.sqrt(r - 2)) / Math.SQRT2);
const funnel: Picture = {
  entries: ["radial-distance-curved-space", "schwarzschild-metric", "einstein-field-equation"], title: "More room than the radii say", w: 360, h: 236, still: 0,
  alt: "A bowl-shaped surface with hoops around it. The bottom of the bowl is a star. Outside the star, the sloping distance Delta L between two hoops is longer than the level difference Delta r of their radii.",
  caption: "A flat slice through a very dense star and the empty space around it, drawn as a bent surface on which all distances are right. The dip itself is not a place. The radii of the two hoops differ by Δr, but a ruler between them finds ΔL, here 1.44 times as long. The star has an even density and the radius 3GM/c², which makes the bend easy to see.",
  draw() {
    const cx = 170, y0 = 184, k = 20, X = (r: number): number => cx + k * r, Y = (r: number): number => y0 - k * bowl(Math.abs(r)), side = (a: number, b: number): [number, number][] => range(a, b, 60).map((r) => [X(r), Y(r)]);
    const hoop = (r: number, cls: string): string => path(range(0, TAU, 60).map((u) => [X(r * Math.cos(u)), Y(r) + k * r * 0.17 * Math.sin(u)]), cls);
    let s = [1.5, 6.5, 8].map((r) => hoop(r, "pp-thin")).join("") + hoop(3, "pp-line") + hoop(5, "pp-line");
    s += path(side(-8, 8), "pp-a") + path(side(-3, 3), "pp-a pp-thick") + path(side(3, 5), "pp-b pp-thick");
    s += line(X(3), Y(3), X(3), 212, "pp-thin pp-dash") + line(X(5), Y(5), X(5), 212, "pp-thin pp-dash") + dot(X(3), Y(3), 4, "pp-b pp-full") + dot(X(5), Y(5), 4, "pp-b pp-full") + span(X(3), 212, X(5), 212, "");
    return s + text(X(5) + 9, 217, `Δ${sym("r")}`, "start") + text(X(5) + 9, Y(4) + 14, `Δ${sym("L")}`, "start") + text(X(0), y0 + 28, "star") + small(X(0), 22, "the empty space outside", "middle", "pp-on");
  },
};

// ---------- clocks and light near a mass ----------
export const rate = (r: number): number => Math.sqrt(1 - 2 / r);
export const CLOCKS = [{ r: 8 / 3, turns: 2 }, { r: 32 / 7, turns: 3 }];
const clocks: Picture = {
  entries: ["gravitational-time-dilation", "gravitational-time-dilation-two-clocks", "schwarzschild-metric"], title: "Three clocks at rest", w: 360, h: 204, still: 3, loop: 8,
  alt: "Half of a black disc, marked black hole, at the left edge. Clocks stand near it, further out and very far away. While the far clock makes four turns, the middle one makes three and the near one two.",
  caption: "All three clocks are of the same kind and stand still. While 4 turns pass on the clock very far away, 3 pass on the middle one and only 2 on the one close to the black hole. The radii are drawn to scale, but they are not distances by ruler: a sphere through the place has the area 4πr².",
  draw(t) {
    const y = 92, k = 32, u = t / 8;
    let s = area(range(-90, 90, 40).map((d) => [2 * k * Math.cos(d * DEG), y + 2 * k * Math.sin(d * DEG)]), "pp-line pp-full") + line(2 * k, y, 352, y, "pp-thin");
    for (const { r, turns } of CLOCKS) s += clock(k * r, y, 20, turns * u) + small(k * r, y + 56, r.toFixed(2)) + text(k * r, y - 34, `${turns === 2 ? "½" : "¾"} Δ${sym("t")}`) + line(k * r, y + 22, k * r, y + 40, "pp-thin");
    s += [236, 243].map((x) => line(x - 4, y + 8, x + 4, y - 8, "pp-line")).join("") + clock(304, y, 26, 4 * u) + text(304, y - 34, `Δ${sym("t")}`) + small(304, y + 56, "very far away") + line(304, y + 28, 304, y + 40, "pp-thin");
    return s + small(4, 18, "black hole", "start") + line(28, 22, 28, 34, "pp-thin") + text(8, y + 98, `radius ${sym("r")} in units of ${GMc}`, "start") + small(4, y + 80, `horizon: 2.00`, "start");
  },
};
export const TOWER = { h: 22.6, shift: (9.81 * 22.6) / 299792458 ** 2, stretch: 0.8 };
const tower: Picture = {
  entries: ["gravitational-redshift-height"], title: "Light that climbs a tower", w: 360, h: 232, still: 0, loop: 2,
  alt: "A light wave runs up beside a tower of height h. Its crests lie further apart at the top than at the bottom, where its frequency is nu nought.",
  caption: "The clock at the top runs a little faster than the one at the bottom. So an observer up there counts fewer waves in each second, and finds them longer. The change is drawn enormously too large: over the 22.6 metres of the tower used in 1960 it was 2.5 parts in 1,000,000,000,000,000.",
  draw(t) {
    const y0 = 204, H = 166, x = 214, lam = 17, k = TOWER.stretch, phase = (q: number): number => (H / (lam * k)) * Math.log(1 + (k * q) / H);
    let s = line(8, y0, 352, y0, "pp-ground") + area([[76, y0], [84, y0 - H], [124, y0 - H], [132, y0]], "pp-block") + box(76, y0 - H - 8, 56, 9) + range(1, 5, 4).map((i) => line(77 + i * 1.3, y0 - i * 28, 131 - i * 1.3, y0 - i * 28, "pp-thin")).join("");
    s += path(range(0, H, 240).map((q) => [x + 15 * Math.sin(TAU * (phase(q) - t / 2)), y0 - q]), "pp-a") + span(40, y0, 40, y0 - H, "") + text(26, y0 - H / 2 + 5, sym("h")) + arrow(x + 32, y0 - 62, x + 32, y0 - 104, "pp-line");
    return s + text(x + 46, y0 - 8, `frequency ${sym("ν", "0")}`, "start") + text(x + 46, y0 - H + 14, `${sym("ν", "0")} + Δ${sym("ν")}`, "start") + small(x + 46, y0 - H + 32, "a little lower", "start") + small(x + 42, y0 - 78, "light", "start");
  },
};
const KM = 1.476625; // GM/c² of the Sun, in km
/** Three stars, with masses in solar masses and radii in km, and their redshifts: exact, and by the short formula. */
export const SHIFTS = [{ name: "the Sun", M: 1, R: 695700 }, { name: "white dwarf", M: 1, R: 6400 }, { name: "neutron star", M: 1.4, R: 12 }].map((s) => ({ ...s, z: 1 / Math.sqrt(1 - (2 * KM * s.M) / s.R) - 1, weak: (KM * s.M) / s.R }));
const lines: Picture = {
  entries: ["gravitational-redshift-star", "gravitational-redshift-weak"], title: "One dark line from three stars", w: 360, h: 226, still: 0,
  alt: "Four strips of a spectrum from 400 to 700 nanometres. A dark line sent out at 500 stays at 500 for the Sun and for a white dwarf. For a neutron star it arrives at 618. A dashed line shows where the short formula puts it, at 586.",
  caption: "Atoms on each star make a dark line at 500 nm. From the Sun and the white dwarf it arrives so little shifted that you cannot see it here. The neutron star, here 1.4 solar masses within a radius of 12 km as an example, shifts it by 118 nm. The short formula GM/(Rc²) puts it at the dashed line, so it is good only for weak gravity. The white dwarf has the mass of the Sun and the radius of the Earth. No star moves towards us or away.",
  sources: [{ ref: "openstax-astro", where: "section 23.2, worked example with such a white dwarf" }],
  draw() {
    const X = (nm: number): number => 100 + (nm - 400) * 0.64, row = (i: number): number => 16 + i * 46;
    let s = "";
    for (let i = 0; i < 4; i++) {
      const y = row(i), star = SHIFTS[i - 1], at = 500 * (1 + (star?.z ?? 0));
      s += box(X(400), y, X(700) - X(400), 28, "pp-water") + box(X(400), y, X(700) - X(400), 28, "pp-frame") + line(X(at), y, X(at), y + 28, "pp-a pp-thick") + small(92, y + 19, star ? star.name : "sent out", "end") + (star ? small(302, y + 19, `${Number((500 * star.z).toPrecision(2)) > 100 ? "+118" : `+${Number((500 * star.z).toPrecision(2))}`}`, "start") : small(302, y + 19, "nm", "start"));
      if (i === 3) s += line(X(500 * (1 + star!.weak)), y, X(500 * (1 + star!.weak)), y + 28, "pp-b pp-dash");
    }
    for (const nm of [400, 500, 600, 700]) s += line(X(nm), 184, X(nm), 190, "pp-line") + small(X(nm), 205, String(nm));
    return s + small(196, 222, "wavelength in nm: red lies to the right");
  },
};
export const ORBITER = { r: 48 / 7, turns: 3 };
export const orbitRate = (r: number): number => Math.sqrt(1 - 3 / r);
const orbiter: Picture = {
  entries: ["clock-on-circular-orbit"], title: "Near the mass, and moving", w: 360, h: 236, still: 1, loop: 8,
  alt: "A clock circles a black disc, marked black hole. A second clock stands very far away. While the far clock makes four turns, the orbiting one makes three.",
  caption: "The orbiting clock makes 3 turns while the far one makes 4. Its radius is 6.86 GM/c². A clock held at rest at the same radius would make 3.37 turns: part of the delay comes from the place, the rest from the motion. Inside the dashed circle, at 3GM/c², nothing can move freely on a circle.",
  draw(t) {
    const cx = 116, cy = 118, k = 13, a = (TAU * t) / 8, R = k * ORBITER.r;
    return dot(cx, cy, R, "pp-thin") + dot(cx, cy, 3 * k, "pp-dashed") + hole(cx, cy, 2 * k) + small(cx, cy + 58, "black hole", "middle", "pp-on") + clock(cx + R * Math.cos(a), cy - R * Math.sin(a), 18, (ORBITER.turns * t) / 8) + clock(298, 92, 30, (4 * t) / 8)
      + small(298, 142, "very far away:") + small(298, 159, "4 turns") + small(298, 192, "in orbit:") + small(298, 209, "3 turns");
  },
};
/** Time that light needs to climb from r0 to r, on a clock very far away. */
export const climb = (r0: number, r: number): number => r - r0 + 2 * Math.log((r - 2) / (r0 - 2));
const climbing: Picture = {
  entries: ["light-travel-time-radial", "schwarzschild-radius"], title: "Light climbing away from a black hole", w: 360, h: 238, still: 0,
  alt: "Time upwards against radius across. Two curves of light start at the radii 2.05 and 4. The one from 2.05, next to the edge of the black hole, rises almost straight up at first. Dashed straight lines show light without any mass.",
  caption: "Each full curve is a flash of light on its way out, timed on a clock very far away. The dashed lines show the same way in empty space. The edge of a black hole that does not turn and has no charge, its event horizon, lies at r = 2GM/c², the Schwarzschild radius R_S. Light that starts just outside it hardly gets on at first. The closer it starts, the longer it needs, without any limit. The radius r is not a distance by ruler.",
  draw() {
    const gx = 34, gy = 200, X = (r: number): number => gx + 27 * r, Y = (q: number): number => gy - 9.4 * q;
    let s = area([[gx, gy], [X(2), gy], [X(2), 24], [gx, 24]], "pp-line pp-full") + axes(gx, gy, 312, 172, "", "");
    for (const [r0, cls] of [[2.05, "pp-b"], [4, "pp-a"]] as const) s += line(X(r0), Y(0), X(10), Y(10 - r0), "pp-thin pp-dash") + path(range(0, 1, 80).map((u) => { const r = r0 + (10 - r0) * u ** 3; return [X(r), Y(climb(r0, r))]; }), cls) + dot(X(r0), gy, 4, `${cls} pp-full`) + dot(X(10), Y(climb(r0, 10)), 4, `${cls} pp-full`);
    for (const r of [2, 4, 6, 8, 10]) s += line(X(r), gy, X(r), gy + 5, "pp-line") + small(X(r), gy + 19, String(r));
    return s + small(X(1), 16, "black hole") + small(220, gy + 35, `radius ${sym("r")} in ${GMc}`) + text(18, 108, sym("t")) + small(X(10) + 8, Y(climb(2.05, 10)) + 5, `Δ${sym("t")}`, "start") + small(X(10) + 8, Y(climb(4, 10)) + 5, `Δ${sym("t")}`, "start") + small(X(5.2), Y(16.5), `from ${sym("r", "0")} = 2.05`, "end", "pp-on") + small(X(7.7), Y(9.4), `${sym("r", "0")} = 4`, "end", "pp-on") + small(X(10), Y(1), "empty space", "end");
  },
};

// ---------- falling in ----------
/** Clock readings at the radius r for a fall from far away: on the falling clock, and very far away. Both start at 0 at r = 8. */
const own = (r: number): number => -(4 / 3) * (r / 2) ** 1.5, far = (r: number): number => { const x = Math.sqrt(r / 2); return -4 * (x ** 3 / 3 + x + Math.log((x - 1) / (x + 1)) / 2); };
export const FALL = { from: 8, own: (r: number): number => own(r) - own(8), far: (r: number): number => far(r) - far(8) };
const twoViews: Picture = {
  entries: ["infall-time-from-infinity", "infall-speed-from-infinity"], title: "One fall, timed by two clocks", w: 360, h: 234, still: 3, loop: 8,
  alt: "Radius against time for a body that falls into a black hole. By its own clock the radius drops faster and faster, through the event horizon at 2 down to the centre. By the clock of a far observer the curve flattens and never reaches the horizon.",
  caption: "The body was at rest very far away, and both clocks are set to 0 at r = 8GM/c². By its own clock (full curve) it reaches the centre in a finite time. The slope of that curve is dr/dτ, and at the event horizon its size is the speed of light. By a clock very far away (dashed) the body never quite reaches the horizon.",
  draw(t) {
    const gx = 38, gy = 188, X = (q: number): number => gx + 11.4 * q, Y = (r: number): number => gy - 20 * r, q = (26 * t) / 8, end = FALL.own(0);
    let s = area([[gx, gy], [350, gy], [350, Y(2)], [gx, Y(2)]], "pp-area") + line(gx, Y(2), 350, Y(2), "pp-line") + axes(gx, gy, 314, 176, "", sym("r")) + path(range(0, 8, 80).map((r) => [X(FALL.own(8 - r)), Y(8 - r)]), "pp-a");
    s += path(range(0, 1, 100).map((u) => 2 + 6 * (1 - u) ** 4).filter((r) => r > 2 && FALL.far(r) < 26.5).map((r) => [X(FALL.far(r)), Y(r)]), "pp-b pp-dash");
    s += dot(X(Math.min(q, end)), Y(8 * Math.max(0, 1 - q / end) ** (2 / 3)), 5.5, "pp-a pp-full") + dot(X(q), Y(solve((r) => -FALL.far(r), -q, 2 + 1e-12, 8)), 5.5, "pp-b pp-full");
    for (const r of [2, 4, 6, 8]) s += line(gx - 4, Y(r), gx, Y(r), "pp-line") + small(gx - 7, Y(r) + 5, r === 8 ? "" : String(r), "end");
    for (const v of [5, 10, 15, 20, 25]) s += line(X(v), gy, X(v), gy + 5, "pp-line") + small(X(v), gy + 19, String(v));
    return s + small(348, Y(2) + 17, "event horizon, and inside it", "end") + small(X(9.4), Y(6), "clock very far away", "start") + small(X(0.8), Y(2.7), "falling clock", "start") + small(190, gy + 38, `time in ${sym("G")}${sym("M")}/${sym("c")}³, radius in ${GMc}`);
  },
};
/** A ball of dust that falls together from rest at r0 = 8: radius at the time tau on its own clock. */
export const DUST = { r0: 8, end: (Math.PI / 2) * Math.sqrt(8 ** 3 / 2) };
export function dustRadius(tau: number): number {
  const eta = solve((x) => x + Math.sin(x), (Math.PI * Math.min(tau, DUST.end)) / DUST.end, 0, Math.PI);
  return (DUST.r0 / 2) * (1 + Math.cos(eta));
}
const collapse: Picture = {
  entries: ["infall-time-from-rest"], title: "A ball of dust falls together", w: 360, h: 226, still: 3, loop: 7,
  alt: "A ball of dust starts at rest and shrinks, slowly at first and then fast. A graph shows its radius against time. When its surface has passed the radius 2 the ball is inside a black hole, drawn as a black disc.",
  caption: "Nothing pushes back in this ball, so its own gravity pulls it together. By a clock on the surface it reaches the centre after the time τ_f given by the formula. A small body let go at the same radius outside a black hole of the same mass needs just as long. Once the surface has passed 2GM/c², nothing from it can reach us.",
  draw(t) {
    const cx = 86, cy = 104, k = 9.6, tau = Math.min(1, t / 6) * DUST.end, r = dustRadius(tau), gx = 224, gy = 176, X = (q: number): number => gx + (112 * q) / DUST.end, Y = (q: number): number => gy - 17.5 * q;
    let s = dot(cx, cy, 8 * k, "pp-dashed");
    if (r > 2) { s += dot(cx, cy, r * k, "pp-block"); for (let i = 0; i < 60; i++) { const q = Math.sqrt((i + 0.5) / 60) * r * k * 0.95, a = i * 2.39996; s += dot(cx + q * Math.cos(a), cy + q * Math.sin(a), 1.4, "pp-b pp-full"); } s += dot(cx, cy, 2 * k, "pp-dashed"); } else s += hole(cx, cy, 2 * k);
    s += axes(gx, gy, 130, 160, "", sym("r")) + line(gx, Y(2), 346, Y(2), "pp-dashed") + path(range(0, DUST.end, 60).map((q) => [X(q), Y(dustRadius(q))]), "pp-a") + dot(X(tau), Y(r), 5.5, "pp-a pp-full");
    return s + small(cx, 210, r > 2 ? `dashed: ${sym("r", "0")} and 2${GMc}` : "black hole") + small(gx - 6, Y(2) + 5, `2${GMc}`, "end", "pp-on") + small(gx - 6, Y(8) + 5, sym("r", "0"), "end") + text(X(DUST.end), gy + 19, sym("τ", "f")) + small(gx + 58, gy + 36, "time on the surface");
  },
};

// ---------- orbits ----------
/** One bound orbit, from its exact equation: r = p/(1 + e cos χ), dφ/dχ = √(p/(p − 6 − 2e cos χ)). */
export const sweep = (p: number, e: number, chi: number): number => Math.sqrt(p / (p - 6 - 2 * e * Math.cos(chi)));
/** Angle between one closest point and the next. */
export const apsis = (p: number, e: number): number => range(0.5, 359.5, 359).reduce((sum, i) => sum + sweep(p, e, i * DEG) * DEG, 0);
/** Rows of own time, angle and radius, from one closest point over so many rounds. */
export function orbit(p: number, e: number, rounds: number): number[][] {
  const l = p / Math.sqrt(p - 3 - e * e), rows = [[0, 0, p / (1 + e)]], h = TAU / 180;
  for (let i = 0; i < 180 * rounds; i++) { const mid = (i + 0.5) * h, r = p / (1 + e * Math.cos(mid)), dphi = sweep(p, e, mid) * h, [tau, phi] = rows.at(-1) as [number, number]; rows.push([tau + (r * r * dphi) / l, phi + dphi, p / (1 + e * Math.cos((i + 1) * h))]); }
  return rows;
}
export const potential = (r: number, l: number): number => (1 - 2 / r) * (1 + (l * l) / (r * r));
const petal = 0.5, P1 = solve((p) => -apsis(p, petal), -3 * Math.PI, 7.2, 40);
/** An orbit that closes after two rounds in and out, with its angular momentum l per kilogram and the square E2 of its energy in rest energies. */
export const VALLEY = { p: P1, e: petal, l: P1 / Math.sqrt(P1 - 3 - petal ** 2), E2: ((P1 - 2) ** 2 - 4 * petal ** 2) / (P1 * (P1 - 3 - petal ** 2)) };
const VALLEY_ROWS = orbit(VALLEY.p, VALLEY.e, 2);
const valley: Picture = {
  entries: ["effective-potential-relativistic", "conserved-energy-orbit"], title: "A path between two radii", w: 360, h: 226, still: 1.2, loop: 8,
  alt: "Left: a curve of V against radius with a peak, a dip and a slow rise. A level line for the energy squared meets it at two radii beyond the peak, and a dot moves between them. Right: the same body circles a black hole in a path of loops, between the same two radii.",
  caption: "The energy stays the same along the whole path, so it is a level line. The body can be only where V lies below that line, and it cannot get over the peak, so it moves to and fro between two radii. The right side shows the same path from above, from the same equations. In Newton's theory (dashed) V becomes a wall close in. Here it drops again.",
  draw(t) {
    const gx = 26, gy = 184, X = (r: number): number => gx + 6.1 * r, Y = (v: number): number => gy - (v - 0.88) * 1240, { l, E2 } = VALLEY, [, phi, r] = read(VALLEY_ROWS, (t / 8) * VALLEY_ROWS.at(-1)![0]!) as [number, number, number], cx = 268, cy = 104, k = 3.9, at = (f: number, q: number): [number, number] => [cx + k * q * Math.cos(f), cy - k * q * Math.sin(f)];
    const curve = (f: (r: number) => number, from: number, cls: string): string => path(range(from, 25, 200).filter((q) => f(q) > 0.882 && f(q) < 1.006).map((q) => [X(q), Y(f(q))]), cls);
    let s = curve((q) => 1 - 2 / q + (l * l) / (q * q), 3, "pp-thin pp-dash") + curve((q) => potential(q, l), 2, "pp-a") + axes(gx, gy, 160, 170, "", sym("V")) + line(gx, Y(E2), X(25), Y(E2), "pp-b") + dot(X(r), Y(E2), 5.5, "pp-b pp-full");
    s += path(VALLEY_ROWS.filter((_, i) => i % 3 === 0).map(([, f, q]) => at(f!, q!)), "pp-thin") + hole(cx, cy, 2 * k) + dot(...at(phi, r), 5.5, "pp-b pp-full");
    for (const q of [5, 10, 15, 20]) s += line(X(q), gy, X(q), gy + 5, "pp-line") + small(X(q), gy + 19, String(q));
    return s + small(188, Y(E2) - 22, "energy squared", "end") + small(X(9.8), Y(1) + 2, "Newton", "start") + small(108, gy + 36, `${sym("r")} in ${GMc}`) + small(cx, 212, "black hole in the middle");
  },
};
/** Angular momenta of the curves, and the radii of their circles: at the dip, and at the peak. */
export const CIRCLES = [4, Math.sqrt(12), 3].map((l) => ({ l, r: l * l < 12 - 1e-9 ? [] : [1, -1].map((q) => (l * l * (1 + q * Math.sqrt(Math.max(0, 1 - 12 / (l * l))))) / 2) }));
const dips: Picture = {
  entries: ["innermost-stable-circular-orbit", "circular-orbit-energy-relativistic", "circular-orbit-angular-momentum-relativistic"], title: "Where the dip disappears", w: 360, h: 236, still: 0,
  alt: "Three curves of the effective potential V against radius. The curve for the angular momentum 4 has a peak at 4 and a dip at 12. The one for 3.46 is only just flat at 6. The one for 3 slopes all the way down to the black hole.",
  caption: "A body can circle where its curve is level. In the dip (full dot) the circle is stable. On the peak (open dot) any small push sends the body in or out. With less angular momentum l the two move together, meet at 6GM/c² and are gone. The energy on a circle is √V, in units of the rest energy.",
  draw() {
    const gx = 40, gy = 184, X = (r: number): number => gx + 16.4 * r, Y = (v: number): number => gy - (v - 0.84) * 960, styles = ["pp-a", "pp-b pp-dash", "pp-c pp-dots"], up = [-10, 0, 12];
    let s = area([[gx, gy], [X(2), gy], [X(2), 20], [gx, 20]], "pp-line pp-full") + axes(gx, gy, 304, 158, "", "") + text(gx - 8, 106, sym("V"), "end") + line(X(6), Y(potential(6, CIRCLES[1]!.l)) + 8, X(6), gy, "pp-thin pp-dash") + small(X(1) - 4, 14, "black hole");
    CIRCLES.forEach(({ l, r }, i) => { s += path(range(2, 14.6, 200).filter((q) => potential(q, l) > 0.842).map((q) => [X(q), Y(potential(q, l))]), styles[i]!) + text(X(14.6) + 7, Y(potential(14.6, l)) + 5 + up[i]!, i === 0 ? "4" : i === 1 ? "3.46" : "3", "start"); });
    s += dot(X(12), Y(potential(12, 4)), 5.5, "pp-a pp-full") + dot(X(4), Y(potential(4, 4)), 5.5, "pp-nut") + dot(X(6), Y(potential(6, CIRCLES[1]!.l)), 5.5, "pp-b pp-full");
    for (const r of [2, 4, 6, 12]) s += line(X(r), gy, X(r), gy + 5, "pp-line") + small(X(r), gy + 19, String(r));
    return s + small(300, 62, `${sym("l")} in ${sym("G")}${sym("M")}/${sym("c")}:`) + small(X(12), Y(potential(12, 4)) - 13, "stable") + small(X(4) + 9, Y(1) - 4, "not stable", "start") + small(196, gy + 38, `radius ${sym("r")} in ${GMc}`);
  },
};
const rims: Picture = {
  entries: ["isco-angular-velocity", "isco-gravitational-wave-frequency", "innermost-stable-circular-orbit"], title: "Twice the mass, half as often", w: 360, h: 238, still: 0.4, loop: 4,
  alt: "Two black discs, marked black hole M and 2M. A small body circles each on the innermost stable orbit, which is three times as wide as the disc. The orbit round 2M is twice as wide, and its body goes round once while the other goes round twice.",
  caption: "Each body moves on the innermost stable orbit, at three times the radius of the event horizon. For twice the mass everything is twice as large and takes twice as long. So a heavy pair ends its spiral at a deeper pitch than a light one. The black holes do not turn, the bodies are very light, and the time is that of a clock very far away.",
  draw(t) {
    let s = "";
    for (const [cx, cy, k, T] of [[62, 104, 9, 2], [244, 118, 18, 4]] as const) { const a = (TAU * t) / T; s += dot(cx, cy, 6 * k, "pp-ring") + hole(cx, cy, 2 * k) + dot(cx + 6 * k * Math.cos(a), cy - 6 * k * Math.sin(a), 5.5, "pp-b pp-full"); }
    return s + small(62, 184, "black hole") + text(62, 202, sym("M")) + small(244, 176, "black hole") + text(244, 194, `2${sym("M")}`);
  },
};
export const DISCS = [{ spin: -1, r: 9, edge: 1 }, { spin: 0, r: 6, edge: 2 }, { spin: 1, r: 1, edge: 1 }].map((d) => ({ ...d, share: 1 - Math.sqrt(1 - 2 / (3 * d.r)) }));
/** Share of the mass lost when four hydrogen atoms become one of helium-4, from the masses in Appendix A of OpenStax College Physics. */
export const FUSED = 1 - 4.002603 / (4 * 1.007825);
const discs: Picture = {
  entries: ["accretion-efficiency", "kerr-isco"], title: "How far the gas gets, and what it gives", w: 360, h: 236, still: 0,
  alt: "Three rows show gas on one side of a black hole, down to the innermost stable orbit at the radius 9, 6 or 1. Bars show the share of the rest energy that is radiated away: 3.8, 5.7 and 42 per cent. A bar for the fusion of hydrogen into helium shows 0.7 per cent.",
  caption: "The dotted band is gas that slowly moves inwards. It shines until it reaches the innermost stable orbit, and then falls in. The closer that orbit lies, the more energy the gas has given away. At the limit of spin that orbit has the same radius r as the event horizon, although a ruler would still find a gap. For fusion, four hydrogen atoms weigh 4 × 1.007825 u and the helium-4 atom that they become 4.002603 u: 0.71% is gone.",
  sources: [{ ref: "openstax-cp", where: "Appendix A, the masses of hydrogen-1 and helium-4" }, { ref: "openstax-astro", where: "section 16.2, which finds the same 0.71%" }],
  draw() {
    const x0 = 12, k = 14, bx = 218;
    let s = small(bx, 16, "share radiated away", "start") + small(x0, 16, "centre", "start") + small(180, 16, `${sym("r")} = 12`, "end");
    DISCS.forEach(({ spin, r, edge, share }, i) => {
      const y = 50 + i * 54;
      s += area([[x0 + k * r, y - 9], [180, y - 9], [180, y + 9], [x0 + k * r, y + 9]], "pp-area-b");
      for (let j = 0, q = x0 + k * r + 4; q < 178; j++, q += 4) s += dot(q, y + 13 * ((j * 0.618) % 1) - 6.5, 1.3, "pp-b pp-full");
      s += area(range(-90, 90, 24).map((d) => [x0 + k * edge * Math.cos(d * DEG), y + k * edge * Math.sin(d * DEG)]), "pp-line pp-full") + line(x0, y, x0 + k * r, y, "pp-thin") + line(x0 + k * r, y - 13, x0 + k * r, y + 13, "pp-line");
      s += small(r === 1 ? x0 + 34 : x0 + k * r - 4, y - 16, `${sym("r", "ISCO")} = ${r}`, r === 1 ? "start" : "end") + small(190, y + 24, spin < 0 ? "largest spin, gas against it" : spin ? "largest spin, gas with it" : "no spin", "end");
      s += area([[bx, y - 9], [bx + 215 * share, y - 9], [bx + 215 * share, y + 9], [bx, y + 9]], "pp-area") + box(bx, y - 9, 215 * share, 18, "pp-frame") + text(bx + 215 * share + 7, y + 5, `${(100 * share).toFixed(share < 0.1 ? 1 : 0)}%`, "start");
    });
    return s + box(bx, 199, 215 * FUSED, 18, "pp-frame") + text(bx + 9, 213, `${(100 * FUSED).toFixed(1)}%`, "start") + small(190, 213, "hydrogen fusing into helium", "end") + small(x0, 231, `black half discs: black holes; ${sym("r")} in ${GMc}`, "start");
  },
};

// ---------- light near a mass ----------
/** Path of a light ray that comes from the left at the height b above the centre, in units of GM/c²: d²u/dφ² = 3u² − u for u = 1/r. */
export function ray(b: number, from = 16, h = 0.01): { pts: [number, number][]; in: boolean } {
  let phi = Math.PI - Math.asin(b / from), u = 1 / from, v = Math.sqrt(Math.max(0, 1 / (b * b) - u * u * (1 - 2 * u)));
  const pts: [number, number][] = [[(1 / u) * Math.cos(phi), (1 / u) * Math.sin(phi)]], f = (x: number): number => 3 * x * x - x;
  for (let i = 0; i < 4000; i++) {
    const a1 = f(u), v2 = v + (h / 2) * a1, a2 = f(u + (h / 2) * v), v3 = v + (h / 2) * a2, a3 = f(u + (h / 2) * v2), v4 = v + h * a3, a4 = f(u + h * v3);
    u += (h / 6) * (v + 2 * v2 + 2 * v3 + v4); v += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); phi -= h;
    if (u >= 0.5) return { pts, in: true };
    if (u <= 1 / 40) return { pts, in: false };
    pts.push([Math.cos(phi) / u, Math.sin(phi) / u]);
  }
  return { pts, in: false };
}
export const CRITICAL = 3 * Math.sqrt(3);
const rays: Picture = {
  entries: ["critical-impact-parameter", "photon-sphere-radius", "effective-potential-photon"], title: "Light aimed at a black hole", w: 360, h: 236, still: 0,
  alt: "Level rays come from the left towards a black disc, marked black hole. The ones near the middle end in it. The ones further out are bent and get away. One ray in between runs once round the disc, close to a dashed circle, before it leaves.",
  caption: "The rays are worked out step by step from Einstein's theory. Those aimed closer to the centre than the critical distance b_c fall in (dashed), although some of them do not point at the black disc at all. A ray aimed just outside that distance first runs round near the dashed circle of radius 3GM/c², where the potential U has its peak.",
  draw() {
    const cx = 214, cy = 118, k = 15.4, place = ([x, y]: [number, number]): [number, number] => [cx + k * x, cy - k * y], inside = ([x, y]: [number, number]): boolean => x > 2 && x < 358 && y > 2 && y < 234;
    let s = dot(cx, cy, 3 * k, "pp-dashed");
    for (const b of [1.5, 3, 4.5, 6, 7.2]) for (const q of [1, -1]) { const { pts, in: ends } = ray(b, 30), px = pts.filter((_, i) => i % 3 === 0 || i > pts.length - 3).map(([x, y]) => place([x, q * y])), a = px.findIndex(inside), rest = px.slice(a), z = rest.findIndex((p) => !inside(p)), seen = z < 0 ? rest : rest.slice(0, z); s += path(seen, ends ? "pp-b pp-dash" : "pp-a") + arrow(52, seen[2]![1], 66, seen[2]![1] - q * 0.2, ends ? "pp-b" : "pp-a", 9); }
    const near = ray(5.2, 30), px = near.pts.filter((_, i) => i % 3 === 0).map(place), a = px.findIndex(inside), rest = px.slice(a), z = rest.findIndex((p) => !inside(p));
    s += path(z < 0 ? rest : rest.slice(0, z), "pp-c") + hole(cx, cy, 2 * k) + line(8, cy, cx - 2 * k, cy, "pp-thin") + span(22, cy, 22, cy - k * CRITICAL, "") + text(30, cy - 30, sym("b", "c"), "start");
    return s + small(334, 206, "black") + small(334, 222, "hole") + line(314, 198, cx + 1.45 * k, cy + 1.45 * k, "pp-thin");
  },
};
/** A ray with its closest point at the distance D, and the whole angle by which it is bent. */
export const GRAZE = { D: 24, R: 17 };
export function graze(D: number, h = 0.002): { pts: [number, number][]; delta: number } {
  let u = 1 / D, v = 0, phi = 0;
  const pts: [number, number][] = [[0, D]], f = (x: number): number => 3 * x * x - x;
  for (;;) {
    const v2 = v + (h / 2) * f(u), u2 = u + (h / 2) * v, un = u + h * v2;
    v += h * f(u2);
    if (un <= 0) return { pts, delta: 2 * (phi + (h * u) / (u - un)) - Math.PI };
    u = un; phi += h;
    if (u > 1 / 200) pts.push([Math.sin(phi) / u, Math.cos(phi) / u]);
  }
}
const grazing: Picture = {
  entries: ["light-deflection"], title: "A ray bent by a mass", w: 360, h: 236, still: 0,
  alt: "A ray of light from a star passes above a round mass at the smallest distance D and is bent towards it by the angle delta. A dashed line shows the direction in which we see the star, a little further from the mass than it is.",
  caption: "We see the star along the last part of the ray, so it seems to stand a little further from the mass. The path is worked out for D = 24GM/c², where the angle is about 10°. At the edge of the Sun it is some 20,000 times smaller: 1.75 seconds of arc. The formula is meant for such small angles. Here it would give 9.5°.",
  draw() {
    const cx = 180, cy = 170, k = 3.7, { pts, delta } = graze(GRAZE.D), half = pts.filter((_, i) => i % 12 === 0).filter(([x]) => x * k < 172).map(([x, y]): [number, number] => [x * k, cy - k * y]), end = half.at(-1)!, prev = half.at(-4)!, m = (end[1] - prev[1]) / (end[0] - prev[0]);
    const top = end[1] - m * end[0]; // height at which the straight ends would cross
    let s = dot(cx, cy, GRAZE.R * k, "pp-block") + path([...half.map(([x, y]): [number, number] => [cx - x, y]).reverse(), ...half.map(([x, y]): [number, number] => [cx + x, y])], "pp-a") + line(cx, top, cx - 172, top - m * 172, "pp-b pp-dash") + line(cx, top, cx + 172, top - m * 172, "pp-thin pp-dash");
    s += arrow(cx + end[0] - 12, end[1] - 12 * m, cx + end[0], end[1], "pp-a") + path(range(-delta / 2, delta / 2, 12).map((a) => [cx + 112 * Math.cos(a), top + 112 * Math.sin(a)]), "pp-line") + span(cx, cy, cx, cy - k * GRAZE.D, "") + dot(cx, cy, 3, "pp-line pp-full");
    s += area(range(0, 9, 9).map((i): [number, number] => [14 + (i % 2 ? 3 : 7) * Math.sin(i * 36 * DEG), top + m * 166 - (i % 2 ? 3 : 7) * Math.cos(i * 36 * DEG)]), "pp-line pp-full") + dot(14, top - m * 166, 6, "pp-dashed");
    return s + text(cx + 128, top + 5, sym("δ"), "start") + text(cx + 11, cy - 40, sym("D"), "start") + text(cx, cy + 26, sym("M")) + small(30, top - m * 166 - 14, "where we see the star", "start") + small(8, top + m * 166 + 26, "the star", "start") + small(352, end[1] + 22, "to us", "end");
  },
};
/** Side view of a lens exactly in line: places along the axis and the height at which the rays pass the mass. */
export const LINED = { DL: 150, DLS: 140, b: 34 };
const lined: Picture = {
  entries: ["einstein-ring"], title: "Why we see a ring", w: 360, h: 240, still: 0,
  alt: "We, a mass and a source of light lie on one line. Two rays leave the source, pass the mass above and below, are bent there and meet at us. Seen back along them, the light seems to come from a ring round the mass, with the angular radius theta E.",
  caption: "Light can reach us past the mass on every side. So we see the source as a whole ring, along the dashed lines. The mass has to stand exactly in line. The angles are drawn far too large: in the sky they are seconds of arc or less.",
  draw() {
    const x0 = 30, y0 = 96, { DL, DLS, b } = LINED, xl = x0 + DL, xs = xl + DLS, far = (b * (DL + DLS)) / DL;
    let s = line(x0, y0, xs, y0, "pp-thin");
    s += path(range(0, TAU, 50).map((u) => [xs + 0.2 * far * Math.cos(u), y0 - far * Math.sin(u)]), "pp-b pp-dash");
    for (const q of [1, -1]) s += path([[xs, y0], [xl, y0 - q * b], [x0, y0]], "pp-a") + line(xl, y0 - q * b, xs, y0 - q * far, "pp-b pp-dash") + arrow(xs, y0, xs - DLS * 0.55, y0 - q * b * 0.55, "pp-a") + arrow(xl, y0 - q * b, xl - DL * 0.5, y0 - q * b * 0.5, "pp-a");
    s += dot(xl, y0, 9, "pp-block") + dot(xs, y0, 5.5, "pp-b pp-full") + dot(x0, y0, 5.5, "pp-line pp-full") + arc(x0, y0, 62, 0, Math.atan(b / DL), "pp-line") + text(x0 + 50, y0 - 24, sym("θ", "E")) + text(xl, y0 + 62, sym("M")) + small(x0 - 2, y0 + 24, "we");
    s += small(xs + 4, y0 + far + 16, "source") + line(xs + 2, y0 + far + 2, xs, y0 + 8, "pp-thin") + small(xs - 34, 20, "ring that we see", "end");
    const y1 = 196, y2 = 226;
    return s + span(x0, y1, xl, y1, "") + span(xl, y1, xs, y1, "") + span(x0, y2, xs, y2, "") + text((x0 + xl) / 2, y1 - 7, sym("D", "L")) + text((xl + xs) / 2, y1 - 7, sym("D", "LS")) + text((x0 + xs) / 2, y2 - 7, sym("D", "S"));
  },
};
/** The two images of a point source at the angle beta, both in units of the Einstein ring. */
export const images = (beta: number): [number, number] => [(beta + Math.sqrt(beta * beta + 4)) / 2, (beta - Math.sqrt(beta * beta + 4)) / 2];
const lensed: Picture = {
  entries: ["point-lens-equation", "einstein-ring"], title: "A source passes behind a mass", w: 360, h: 236, still: 2.2, loop: 8,
  alt: "The sky round a mass, with a dashed circle for the Einstein ring. While the source moves by behind, we see two bent images of it, a large one outside the ring and a small one inside on the other side. When the source is exactly behind, they join into a ring.",
  caption: "The dotted disc is where the source would be seen without the mass. Instead we see two images: a large one outside the Einstein ring and a small one inside it, on the other side. When the source is exactly behind the mass, they grow into one ring. The mass counts as a point.",
  draw(t) {
    const cx = 180, cy = 112, k = 46, size = 0.24, bx = -2.4 + (4.8 * t) / 8, edge = range(0, TAU, 90).map((a): [number, number] => [bx + size * Math.cos(a), size * Math.sin(a)]);
    const image = (i: 0 | 1): [number, number][] => edge.map(([x, y]) => { const b = Math.hypot(x, y) || 1e-9, q = images(b)[i] / b; return [cx + k * q * x, cy - k * q * y]; }), a = image(0), b = image(1);
    let s = dot(cx, cy, k, "pp-dashed") + (Math.abs(bx) < size ? area([...a, ...[...b].reverse()], "pp-area-b") : area(a, "pp-area-b") + area(b, "pp-area-b")) + path(a, "pp-b") + path(b, "pp-b");
    s += dot(cx + k * bx, cy, k * size, "pp-line pp-dots") + dot(cx, cy, 4, "pp-line pp-full");
    return s + small(cx, 186, "dashed: Einstein ring; full dot: the mass") + small(cx, 206, `dotted: true direction of the source, at the angle ${sym("β")}`) + small(cx, 226, `shaded: its images, at the angles ${sym("θ")}`);
  },
};
const AU = 149597870.7, SUN = 695700;
/** Shapiro delay there and back for Venus, in microseconds, when the signal passes the Sun at so many solar radii. */
export const echo = (R: number): number => (4e6 * KM / 299792.458) * (1 + Math.log((4 * 0.7233 * AU * AU) / (R * SUN) ** 2));
const radar: Picture = {
  entries: ["shapiro-delay"], title: "Radar past the Sun", w: 360, h: 240, still: 0,
  alt: "Above: a signal runs from Earth to Venus, which stands behind the Sun, and back, passing the Sun at the distance R. Below: the delay against R is about 110 microseconds at 40 solar radii and rises to a sharp peak of 250 at the edge of the Sun.",
  caption: "While Venus passes behind the Sun, the radar signal runs closer and closer to it, and its echo comes back later and later. The peak is about 0.25 thousandths of a second, on a whole way of some 29 minutes. The upper part is not to scale, and the bend in the path is drawn far too large: the delay comes from the slower clocks and the stretched space near the Sun, not from a detour. The gas near the Sun also slows the signal, which is not counted here.",
  draw() {
    const gx = 58, gy = 196, X = (R: number): number => 194 + 3.4 * R, Y = (q: number): number => gy - 0.42 * q;
    let s = dot(180, 46, 13, "pp-block") + line(30, 44, 167, 46, "pp-thin pp-dash") + line(193, 46, 330, 44, "pp-thin pp-dash") + path([[30, 42], [180, 12], [330, 42]], "pp-a") + arrow(270, 30, 255, 27, "pp-a") + arrow(120, 24, 105, 27, "pp-a") + dot(30, 44, 6, "pp-b pp-full") + dot(330, 44, 6, "pp-a pp-full");
    s += line(180, 46, 180, 12, "pp-line") + text(186, 29, sym("R"), "start") + small(30, 67, "Venus") + small(330, 67, "Earth") + small(180, 76, "Sun") + text(100, 61, sym("r", "1")) + text(262, 61, sym("r", "2"));
    s += axes(gx, gy, 290, 112, "", "") + area([[X(-1), gy], [X(1), gy], [X(1), Y(echo(1))], [X(-1), Y(echo(1))]], "pp-area-b");
    for (const q of [1, -1]) s += path(range(0, 1, 60).map((u) => 1 + 39 * u ** 2).map((R) => [X(q * R), Y(echo(R))]), "pp-a");
    for (const v of [0, 100, 200]) s += line(gx - 4, Y(v), gx, Y(v), "pp-line") + small(gx - 7, Y(v) + 5, String(v), "end");
    for (const R of [-40, -20, 0, 20, 40]) s += line(X(R), gy, X(R), gy + 5, "pp-line") + small(X(R), gy + 18, String(Math.abs(R)));
    return s + small(194, gy + 35, `${sym("R")} in radii of the Sun, before and after`) + small(gx + 8, 98, "delay in µs", "start") + small(X(4), Y(210), "Sun in the way", "start") + line(X(1.4), Y(215), X(3.6), Y(218), "pp-thin");
  },
};
const P2 = solve((p) => -apsis(p, 0.6), -(9 / 4) * Math.PI, 8, 200);
/** An orbit whose closest point moves on by 45° in each round, so it closes after 8 rounds. */
export const ROSETTE = { p: P2, e: 0.6, step: Math.PI / 4 };
const ROSETTE_ROWS = orbit(P2, 0.6, 8);
const rosette: Picture = {
  entries: ["perihelion-advance"], title: "An orbit that does not close", w: 360, h: 236, still: 0.75, loop: 8,
  alt: "A planet runs round a mass on a stretched path. Each round is turned a little against the last one, so the path makes a pattern of eight loops. Two dashed lines to neighbouring closest points enclose the angle Delta phi.",
  caption: "After each round the closest point has moved on by Δφ, in the direction in which the planet runs. The path is worked out from the equation of motion for gravity so strong that Δφ is 45°. For Mercury it is a tenth of a second of arc in each round, less than a millionth of this. The formula holds only for such weak gravity. No other planet pulls here.",
  draw(t) {
    const cx = 180, cy = 118, k = (108 * (1 - ROSETTE.e)) / ROSETTE.p, at = (f: number, r: number): [number, number] => [cx + k * r * Math.cos(f), cy - k * r * Math.sin(f)], [, phi, r] = read(ROSETTE_ROWS, (t / 8) * ROSETTE_ROWS.at(-1)![0]!) as [number, number, number], rp = ROSETTE.p / (1 + ROSETTE.e);
    let s = path(ROSETTE_ROWS.filter((_, i) => i % 3 === 0).map(([, f, q]) => at(f!, q!)), "pp-thin") + path(ROSETTE_ROWS.slice(0, 181).filter((_, i) => i % 3 === 0).map(([, f, q]) => at(f!, q!)), "pp-a");
    for (const f of [0, ROSETTE.step]) s += line(cx, cy, cx + 78 * Math.cos(f), cy - 78 * Math.sin(f), "pp-b pp-dash") + dot(...at(f, rp), 4, "pp-b pp-full");
    s += arc(cx, cy, 62, 0, ROSETTE.step, "pp-line") + dot(cx, cy, 7, "pp-block") + dot(...at(phi, r), 5.5, "pp-a pp-full");
    return s + text(cx + 78 * Math.cos(22 * DEG), cy - 78 * Math.sin(22 * DEG) + 5, `Δ${sym("φ")}`, "middle", "pp-on") + small(8, 20, "thick: one round", "start") + small(8, 226, "dots: closest points", "start");
  },
};
/** Turning of a gyroscope 642 km up, in seconds of arc in a year: by the bent space, and by the turning Earth taken as an even ball. */
const G = 6.6743e-11, C = 299792458, ME = 5.9722e24, RE = 6.371e6, ORB = RE + 642e3, YEAR = 31557600 / (DEG / 3600);
export const GYRO = { geo: ((1.5 / C ** 2) * (G * ME) ** 1.5) / ORB ** 2.5 * YEAR, drag: ((G * 0.4 * ME * RE ** 2 * (TAU / 86164)) / (2 * C ** 2 * ORB ** 3)) * YEAR };
const gyros: Picture = {
  entries: ["geodetic-precession", "lense-thirring-precession"], title: "Two slow turns of a gyroscope", w: 360, h: 236, still: 5, loop: 8,
  alt: "Left: seen from the side, a satellite circles the Earth over the poles, and the arrow of its gyroscope slowly turns the same way as the satellite runs. Right: seen from above the North Pole, the arrow slowly turns the same way as the Earth.",
  caption: "The arrow is the axis of a gyroscope, and the dashed line its direction at the start. Left: the space bent by the Earth's mass turns the axis the way the satellite runs. Right, another gyroscope: the turning Earth drags space-time along. On average over a round this turns the axis the way the Earth turns. Both are drawn far too large. In a year they are 6.6 and about 0.04 seconds of arc.",
  draw(t) {
    const cy = 102, Re = 50, R = (Re * ORB) / RE, a = (TAU * t) / 4, turn = 60 * DEG * (t / 8);
    const gyro = (x: number, y: number): string => { const ux = Math.cos(turn), uy = -Math.sin(turn); return dot(x, y, 7, "pp-nut") + line(x - 26, y, x + 26, y, "pp-thin pp-dash") + arrow(x - 22 * ux, y - 22 * uy, x + 24 * ux, y + 24 * uy, "pp-b"); };
    let s = dot(92, cy, Re, "pp-water") + dot(92, cy, Re, "pp-line") + line(92, cy - Re - 26, 92, cy + Re + 26, "pp-thin") + dot(92, cy, R, "pp-ring") + small(92, 20, "N") + gyro(92 + R * Math.cos(a), cy - R * Math.sin(a)) + arc(92, cy, R - 18, 100 * DEG, 160 * DEG, "pp-ring") + arrow(92 + (R - 18) * Math.cos(158 * DEG), cy - (R - 18) * Math.sin(158 * DEG), 92 + (R - 18) * Math.cos(166 * DEG), cy - (R - 18) * Math.sin(166 * DEG), "pp-a", 8);
    const x2 = 270;
    s += dot(x2, cy, Re, "pp-water") + dot(x2, cy, Re, "pp-line") + range(0, 5, 5).map((i) => line(x2, cy, x2 + Re * Math.cos(a + i * 60 * DEG), cy - Re * Math.sin(a + i * 60 * DEG), "pp-thin")).join("") + line(x2, cy - R, x2, cy + R, "pp-ring") + dot(x2, cy, 3, "pp-line pp-full") + gyro(x2, cy - R * Math.cos(a));
    s += arc(x2, cy, Re + 16, -28 * DEG, 24 * DEG, "pp-line") + arrow(x2 + (Re + 16) * Math.cos(22 * DEG), cy - (Re + 16) * Math.sin(22 * DEG), x2 + (Re + 16) * Math.cos(29 * DEG), cy - (Re + 16) * Math.sin(29 * DEG), "pp-line", 8);
    return s + small(92, 200, "from the side:") + text(92, 220, sym("Ω", "geo")) + small(x2, 200, "from above the North Pole:") + text(x2, 220, sym("Ω", "LT"));
  },
};

// ---------- black holes that turn ----------
export const horizon = (a: number): number => 1 + Math.sqrt(1 - a * a);
export const SPINS = [0, 0.6, 0.8, 1];
const shrunk: Picture = {
  entries: ["kerr-horizon-radius", "black-hole-spin-parameter", "black-hole-spin-limit", "charged-black-hole-horizon"], title: "Four black holes of the same mass", w: 360, h: 190, still: 0,
  alt: "Four black discs, each marked black hole, for the spin parameters 0, 0.6, 0.8 and 1. Their radii are 2, 1.8, 1.6 and 1. A dashed circle of radius 2 round each shows the size without spin.",
  caption: "The disc shows the radius of the event horizon, and the dashed circle its size without spin. At a⋆ = 1 the angular momentum J has reached its limit GM²/c. With more there would be no horizon. A charge without spin does the same: read the numbers as the charge Q divided by its largest value, and the radius as r_H. With charge the area of the horizon falls to a quarter at the limit, as on the drawing. With spin r is only a coordinate, and the area falls to a half.",
  draw() {
    return SPINS.map((a, i) => { const x = 46 + i * 89, r = horizon(a); return dot(x, 70, 38, "pp-dashed") + hole(x, 70, 19 * r) + text(x, 134, `${STAR} = ${a}`) + text(x, 158, `${sym("r", "+")} = ${Number(r.toFixed(2))}`); }).join("") + small(180, 18, "four black holes") + small(180, 182, `${sym("r", "+")} in ${GMc}`);
  },
};
export const ERGO = { a: 0.95, edge: (theta: number): number => 1 + Math.sqrt(1 - (0.95 * Math.cos(theta)) ** 2) };
const ergo: Picture = {
  entries: ["ergosphere-radius", "kerr-horizon-radius"], title: "Where nothing can stand still", w: 360, h: 236, still: 0,
  alt: "A side view of a turning black hole, a black disc with its spin axis upright. A wider, flattened outline round it marks the edge of the ergosphere. It touches the disc at both poles and is widest at the equator.",
  caption: "In the shaded region, the ergosphere, everything is dragged round the axis with the spin. It can still get out again. The edge touches the event horizon at the poles and lies at 2GM/c² at the equator. Here a⋆ is 0.95. The shapes are drawn with the coordinate radius r, so a ruler would find others.",
  draw() {
    const cx = 156, cy = 122, k = 50, P = (th: number): [number, number] => [cx + k * ERGO.edge(th) * Math.sin(th), cy - k * ERGO.edge(th) * Math.cos(th)], th = 58 * DEG, [px, py] = P(th), r = horizon(ERGO.a);
    let s = area(range(0, TAU, 120).map(P), "pp-area-b") + path(range(0, TAU, 120).map(P), "pp-b") + hole(cx, cy, k * r) + line(cx, 26, cx, cy - k * r, "pp-line") + line(cx, cy + k * r, cx, 218, "pp-line");
    s += path(range(200, 330, 24).map((d) => [cx + 26 * Math.cos(d * DEG), 38 - 8 * Math.sin(d * DEG)]), "pp-line") + arrow(cx + 21, 42.8, cx + 26, 38, "pp-line", 9);
    const ox = px + 26 * Math.sin(th), oy = py - 26 * Math.cos(th);
    s += line(px, py, ox, oy, "pp-thin pp-dash") + dot(px, py, 4.5, "pp-b pp-full") + text(ox + 4, oy + 2, sym("r", "E"), "start") + small(ox + 4, oy + 19, `at the angle ${sym("θ")}`, "start") + small(ox + 4, oy + 35, "from the axis", "start");
    return s + small(8, 60, "ergosphere", "start") + line(58, 66, cx - 1.6 * k, cy - 8, "pp-thin") + small(8, 206, "black hole", "start") + line(72, 198, cx - 0.8 * k, cy + 0.8 * k, "pp-thin") + small(cx + 2 * k + 8, cy + 26, `2${GMc}`, "start") + line(cx + 2 * k + 2, cy + 3, cx + 2 * k + 12, cy + 13, "pp-thin") + small(cx + 32, 36, "spin", "start");
  },
};
/** A body without angular momentum that fell from rest very far away, near a hole of spin 0.9: rows of far time, angle and radius from r = 6. */
export const DRAG = { a: 0.9, rows: [] as number[][], omega: 0.9 / (2 * horizon(0.9)) };
{
  const { a } = DRAG, f = (r: number): [number, number] => { const D = r * r - 2 * r + a * a, A = (r * r + a * a) ** 2 - a * a * D; return [(-Math.sqrt(2 * r * (r * r + a * a)) * D) / A, (2 * a * r) / A]; }, h = 0.04, end = (2 * TAU) / DRAG.omega;
  let r = 6, phi = 0;
  for (let t = 0; t < end; t += h) { DRAG.rows.push([t, phi, r]); const p = f(r), q = f(r + (h / 2) * p[0]); r += h * q[0]; phi += h * q[1]; }
}
const dragged: Picture = {
  entries: ["kerr-metric", "horizon-angular-velocity"], title: "Falling straight in, but dragged round", w: 360, h: 236, still: 3.2, loop: 8,
  alt: "Seen from above, three small bodies fall towards a black disc, marked black hole, which turns anticlockwise. Their paths are straight far out. Near the disc they bend round it, the way it turns, and end up circling with its edge.",
  caption: "The three bodies were at rest very far away, and nobody pushed them sideways. Still they are dragged round, the way the black hole turns. Seen from far away they never cross the horizon, but end up going round with it at the same angular velocity Ω_H, as the white mark does. The spin parameter is 0.9. The dashed circle is the edge of the ergosphere.",
  draw(t) {
    const cx = 180, cy = 112, k = 16.8, rp = horizon(DRAG.a), [, phi, r] = read(DRAG.rows, (t / 8) * DRAG.rows.at(-1)![0]!) as [number, number, number], at = (f: number, q: number): [number, number] => [cx + k * q * Math.cos(f), cy - k * q * Math.sin(f)], turn = 2 * TAU * (t / 8);
    let s = dot(cx, cy, 2 * k, "pp-dashed");
    for (const i of [0, 1, 2]) s += path(DRAG.rows.filter(([, f]) => f! < 5).filter((_, j) => j % 6 === 0).map(([, f, q]) => at(f! + (i * TAU) / 3 + 0.5, q!)), "pp-thin");
    s += hole(cx, cy, k * rp) + dot(...at(turn, rp - 0.36), 2.6, "pp-nut");
    for (const i of [0, 1, 2]) s += dot(...at(phi + (i * TAU) / 3 + 0.5, r), 5, "pp-b pp-full");
    return s + arc(cx, cy, 64, 74 * DEG, 104 * DEG, "pp-a") + arrow(cx + 64 * Math.cos(102 * DEG), cy - 64 * Math.sin(102 * DEG), cx + 64 * Math.cos(111 * DEG), cy - 64 * Math.sin(111 * DEG), "pp-a", 9) + text(cx - 4, cy - 74, sym("Ω", "H")) + small(300, 126, "black hole") + line(264, 121, cx + k * rp, cy + 4, "pp-thin") + small(8, 228, "seen from above the axis", "start");
  },
};
/** The three special circles in the plane of the equator. A negative spin stands for an orbit against the spin. */
export const lightCircle = (a: number): number => 4 * Math.cos(Math.acos(-a) / 3) ** 2;
export const boundCircle = (a: number): number => 2 - a + 2 * Math.sqrt(1 - a);
export function stableCircle(a: number): number {
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1);
  return 3 + z2 - Math.sign(a) * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
}
export const SPIN3 = 0.7;
const circles: Picture = {
  entries: ["kerr-photon-orbit", "marginally-bound-orbit", "kerr-isco"], title: "Three special circles, with and against the spin", w: 360, h: 236, still: 0,
  alt: "Three rows show radii from the centre of a black hole, which is a black bar. In each row three marks follow: the circle of light, the last bound orbit and the innermost stable orbit. Against the spin all lie far out, with the spin all lie close in.",
  caption: "Outwards from the black hole come the circle of light, the last bound orbit and the innermost stable orbit. Circles are stable only further out than that, on the thick line. With the spin all three lie closer in. The spin parameter is 0.7, and all orbits lie in the plane of the equator. The radius r is not a distance by ruler.",
  draw() {
    const x0 = 24, k = 37, rows = [[-SPIN3, 62, "against the spin"], [0, 118, "no spin"], [SPIN3, 174, "with the spin"]] as const, X = (r: number): number => x0 + k * r, f = [lightCircle, boundCircle, stableCircle], names = ["ph", "mb", "ISCO"];
    let s = f.map((g) => path(rows.map(([a, y]) => [X(g(a)), y]), "pp-thin pp-dash")).join("");
    for (const [a, y, label] of rows) s += line(X(0), y, 350, y, "pp-thin") + area([[X(0), y - 11], [X(horizon(a)), y - 11], [X(horizon(a)), y + 11], [X(0), y + 11]], "pp-line pp-full") + line(X(stableCircle(a)), y, 350, y, "pp-a pp-thick") + dot(X(lightCircle(a)), y, 5, "pp-nut") + area([[X(boundCircle(a)), y - 7], [X(boundCircle(a)) + 6, y + 5], [X(boundCircle(a)) - 6, y + 5]], "pp-b pp-full") + dot(X(stableCircle(a)), y, 5.5, "pp-a pp-full") + small(350, y + (a > 0 ? -12 : 22), label, "end", "pp-on");
    f.forEach((g, i) => { s += text(X(g(-SPIN3)), 44, sym("r", names[i])); });
    for (const r of [0, 2, 4, 6, 8]) s += line(X(r), 194, X(r), 200, "pp-line") + small(X(r), 214, String(r));
    return s + line(X(0), 194, 350, 194, "pp-line") + small(x0, 44, "black hole", "start") + small(200, 230, `radius ${sym("r")} in ${GMc}`);
  },
};
export const areaShare = (a: number): number => horizon(a) / 2;
export const masses = (a: number): number => Math.sqrt(horizon(a) / 2);
const kept: Picture = {
  entries: ["irreducible-mass", "black-hole-area"], title: "How much mass belongs to the spin", w: 360, h: 240, still: 0,
  alt: "Four black holes of the same mass with the spins 0, 0.6, 0.8 and 1. Discs show the areas of their horizons: 100, 90, 80 and 50 per cent. Bars split their masses: the part that belongs to the spin is 0, 5, 11 and 29 per cent.",
  caption: "All four black holes have the same mass M. The size of the black disc on the page shows the area A of the event horizon. The lower part of each bar is the irreducible mass, and the shaded part on top is energy of the spin, which could be taken out. In classical physics the area can never shrink, so neither can the lower part.",
  draw() {
    const base = 190, H = 84;
    return SPINS.map((a, i) => { const x = 102 + i * 70, m = masses(a), y = base - H * m; return hole(x, 42, 30 * Math.sqrt(areaShare(a))) + small(x, 92, `${Math.round(100 * areaShare(a))}%`) + box(x - 17, y, 34, H * m, "pp-water") + (a ? area([[x - 17, base - H], [x + 17, base - H], [x + 17, y], [x - 17, y]], "pp-area-b") : "") + box(x - 17, base - H, 34, H, "pp-frame") + line(x - 17, y, x + 17, y, "pp-line") + small(x, base + 18, a ? `${Math.round(100 * (1 - m))}%` : "0") + text(x, base + 40, a.toFixed(1)); }).join("")
      + small(4, 38, "black hole", "start") + text(4, 92, `area ${sym("A")}`, "start") + text(4, 160, sym("M", "irr"), "start") + small(4, base + 18, "spin part", "start") + text(4, base + 40, STAR, "start");
  },
};

// ---------- Hawking radiation ----------
export const hawking = (M: number): number => (1.054571817e-34 * C ** 3) / (8 * Math.PI * G * M * 1.380649e-23);
export const COLD = [{ name: "Moon", M: 7.346e22 }, { name: "Earth", M: 5.972e24 }, { name: "Sun", M: 1.9885e30 }];
const faint: Picture = {
  entries: ["hawking-temperature"], title: "Colder than empty space", w: 360, h: 238, still: 0,
  alt: "Temperature against mass, both on logarithmic scales, is a straight falling line. Black holes with the masses of the Moon, the Earth and the Sun lie at 1.7 kelvin, 0.02 kelvin and 60 billionths of a kelvin, all below the dashed line of space at 2.7 kelvin.",
  caption: "Each dot is a black hole with the mass of the body named. Both scales are logarithmic: each mark is 1000 times the one before. Ten times the mass means a tenth of the temperature. Below the dashed line a black hole takes in more radiation from space than it gives off, so it cannot shrink today. The one with the mass of the Moon is only just below it.",
  draw() {
    const gx = 58, gy = 186, X = (M: number): number => gx + (Math.log10(M) - 19) * 22.6, Y = (T: number): number => gy - (Math.log10(T) + 9) * 13.2;
    let s = axes(gx, gy, 294, 176, "", "") + line(X(1e19), Y(hawking(1e19)), X(10 ** 31.5), Y(hawking(10 ** 31.5)), "pp-a") + line(gx, Y(2.725), 350, Y(2.725), "pp-b pp-dash");
    for (const { name, M } of COLD) s += hole(X(M), Y(hawking(M)), 3.5) + (name === "Moon" ? small(X(M) + 2, Y(2.725) - 8, "mass of the Moon", "start") : small(X(M) - 10, Y(hawking(M)) + 14, `mass of the ${name}`, "end"));
    for (const e of [21, 24, 27, 30]) s += line(X(10 ** e), gy, X(10 ** e), gy + 5, "pp-line") + small(X(10 ** e), gy + 20, `10${sup(e)}`);
    for (const e of [-9, -6, -3, 0, 3]) s += line(gx - 4, Y(10 ** e), gx, Y(10 ** e), "pp-line") + small(gx - 7, Y(10 ** e) + 5, e ? `10${sup(e)}` : "1", "end");
    return s + text(196, gy + 42, `mass ${sym("M")} in kg, logarithmic scale`) + text(98, 20, `${sym("T", "H")} in K`, "start") + small(348, Y(2.725) - 8, "space, 2.7 K", "end");
  },
};
function sup(e: number): string { return `<tspan dy="-5" font-size="0.75em">${String(e).replace("-", "−")}</tspan>`; }
/** Mass that is left when the share s of the evaporation time has passed, as a part of the first mass. */
export const remains = (s: number): number => Math.cbrt(Math.max(0, 1 - s));
const vanishing: Picture = {
  entries: ["black-hole-evaporation-time", "hawking-radiation-power"], title: "Slowly at first, then all at once", w: 360, h: 234, still: 6.125, loop: 8,
  alt: "A black disc, marked black hole, shrinks slowly and then very fast until it is gone. A graph of its mass against time falls gently and then drops steeply to zero. Half the mass is left when seven eighths of the time have passed.",
  caption: "The lighter the black hole, the harder it radiates, so it shrinks faster and faster. When half of its mass is left, 7/8 of the time has gone and the power L is 4 times as high. The disc shows the radius of the event horizon, which goes with the mass. Nothing falls in here, and the number C is taken to stay the same.",
  draw(t) {
    const q = Math.min(1, t / 7), m = remains(q), cx = 80, cy = 92, gx = 190, gy = 180, X = (u: number): number => gx + 146 * u, Y = (u: number): number => gy - 146 * u, power = 1 / (m * m || 1e-9);
    let s = dot(cx, cy, 52, "pp-dashed") + (m > 0.01 ? hole(cx, cy, 52 * m) : "");
    if (m > 0.01) for (let i = 0; i < 12; i++) { const a = i * 30 * DEG, w = 52 * m + 5; s += arrow(cx + w * Math.cos(a), cy + w * Math.sin(a), cx + (w + 12) * Math.cos(a), cy + (w + 12) * Math.sin(a), "pp-b", 6); }
    s += axes(gx, gy, 160, 162, "", sym("M")) + path(range(0, 1, 80).map((u) => 1 - (1 - u) ** 3).map((u) => [X(u), Y(remains(u))]), "pp-a") + line(gx, Y(0.5), X(7 / 8), Y(0.5), "pp-thin pp-dash") + line(X(7 / 8), Y(0.5), X(7 / 8), gy, "pp-thin pp-dash") + dot(X(q), Y(m), 5.5, "pp-a pp-full");
    s += small(gx - 6, Y(1) + 16, sym("M", "0"), "end") + small(gx - 6, Y(0.5) + 5, `½${sym("M", "0")}`, "end") + small(X(7 / 8), gy + 18, "7/8", "end") + text(X(1), gy + 38, sym("t", "evap")) + line(X(1), gy, X(1), gy + 24, "pp-thin");
    return s + small(cx, 176, m > 0.01 ? "black hole" : "gone") + (m > 0.01 ? small(cx, 200, `power: ${power > 99 ? "over 100" : power.toFixed(1)} times`) + small(cx, 217, "the first one") : "") + small(238, gy + 38, "time since the start");
  },
};

// ---------- stars with strong gravity ----------
/** Pressure in a star of even density, in units of ρc², at the part x of its radius, for the compactness q = 2GM/(c²R). */
export const evenPressure = (x: number, q: number): number => (Math.sqrt(1 - q * x * x) - Math.sqrt(1 - q)) / (3 * Math.sqrt(1 - q) - Math.sqrt(1 - q * x * x));
/** The Tolman-Oppenheimer-Volkoff equation for the density 1 with G = c = 1, step by step from the centre until the pressure is gone. */
export function tov(P0: number, h = 0.0005): { pts: [number, number][]; R: number } {
  const f = (r: number, P: number): number => { const m = (4 / 3) * Math.PI * r ** 3; return r ? (-(m / r ** 2) * (1 + P) * (1 + (4 * Math.PI * r ** 3 * P) / m)) / (1 - (2 * m) / r) : 0; }, pts: [number, number][] = [[0, P0]];
  for (let r = 0, P = P0; ; r += h) { const a = f(r, P), b = f(r + h / 2, P + (h / 2) * a), Q = P + h * b; if (Q <= 0) return { pts, R: r + (h * P) / (P - Q) }; P = Q; pts.push([r + h, P]); }
}
export const CORE = { P0: 0.3, newton: Math.sqrt((3 * 0.3) / (2 * Math.PI)) };
const heavier: Picture = {
  entries: ["tolman-oppenheimer-volkoff", "uniform-star-pressure-relativistic"], title: "The same middle, two theories", w: 360, h: 236, still: 0,
  alt: "Pressure against distance from the centre in two model stars. Both curves start at the same pressure. Einstein's falls faster and reaches zero at two thirds of the distance of Newton's, which is dashed. Two discs show the stars to scale.",
  caption: "Both stars have the same even density and the same pressure in the middle, 0.3ρc². In Einstein's theory the pressure itself and the bent space add to the pull. So the pressure must fall faster, and the star that it can carry has only two thirds of the radius. Newton's star would lie inside its own event horizon, so it only serves to compare. The curve is worked out step by step from the equation.",
  draw() {
    const gx = 34, gy = 186, X = (r: number): number => gx + 460 * r, Y = (P: number): number => gy - 500 * P, { pts, R } = tov(CORE.P0), k = 132;
    let s = axes(gx, gy, 200, 176, "", sym("P")) + path(range(0, 1, 60).map((u) => [X(u * CORE.newton), Y(CORE.P0 * (1 - u * u))]), "pp-b pp-dash") + path(pts.filter((_, i) => i % 8 === 0 || i > pts.length - 2).map(([r, P]) => [X(r), Y(P)]), "pp-a") + dot(X(R), gy, 4.5, "pp-a pp-full") + dot(X(CORE.newton), gy, 4.5, "pp-b pp-full") + small(gx - 6, Y(CORE.P0) + 20, sym("P", "0"), "end");
    s += dot(302, 50, k * R, "pp-block") + small(302, 55, "Einstein") + dot(302, 158, k * CORE.newton, "pp-block") + small(302, 163, "Newton");
    return s + small(X(0.105), Y(0.05), "Einstein", "middle", "pp-on") + small(X(0.245), Y(0.2), "Newton", "start") + small(X(R), gy + 19, "surface") + small(X(CORE.newton), gy + 19, "surface") + text(130, gy + 40, `distance ${sym("r")} from the centre`);
  },
};
/** Stars of the same mass, with the radius in Schwarzschild radii, and their central pressures over ρc²: in Einstein's theory and in Newton's. */
export const SQUEEZE = [4, 2, 1.25, 9 / 8].map((R) => ({ R, P: evenPressure(0, 1 / R), newton: 1 / (4 * R) }));
const squeezed: Picture = {
  entries: ["uniform-star-central-pressure-relativistic", "smallest-star-radius"], title: "No pressure can hold it up", w: 360, h: 240, still: 0,
  alt: "Four stars of the same mass, each smaller than the one before. Bars show the pressure in the middle: 0.08, 0.26 and 1.6 times rho c squared, and without limit for the smallest one. Short dashed lines show that Newton's pressures stay below 0.23.",
  caption: "All four stars have the same mass and an even density. The bars show the pressure in the middle as a multiple of ρc², and the dashed marks what Newton's theory gives. At 9/8 of the radius 2GM/c² no finite pressure is enough, and the star collapses. The dotted circle in each star is a black hole of the same mass.",
  draw() {
    const xs = [66, 172, 254, 322], base = 196, k = 40;
    let s = line(12, base, 352, base, "pp-ground") + small(4, 118, `${sym("P", "0")}/${sym("ρ")}${sym("c")}²`, "start");
    SQUEEZE.forEach(({ R, P, newton }, i) => {
      const x = xs[i]!, last = i === 3, h = last ? 76 : k * P;
      s += dot(x, 56, 12.5 * R, "pp-block") + dot(x, 56, 12.5, "pp-line pp-dots") + area([[x - 13, base], [x + 13, base], [x + 13, base - h], [x - 13, base - h]], "pp-area") + (last ? line(x - 13, base, x - 13, base - h, "pp-line") + line(x + 13, base, x + 13, base - h, "pp-line") + arrow(x, base - h + 26, x, base - h - 8, "pp-a") : box(x - 13, base - h, 26, h, "pp-frame"));
      s += line(x - 21, base - k * newton, x + 21, base - k * newton, "pp-b pp-dash") + (last ? small(x, base - h - 14, "no limit") : small(x, base - Math.max(h, k * newton) - 7, P.toFixed(P < 1 ? 2 : 1), "middle", "pp-on")) + text(x, base + 19, last ? "1.125" : String(R));
    });
    return s + small(180, base + 38, `radius ${sym("R")} of the star in units of 2${GMc}`);
  },
};

// ---------- gravitational waves ----------
export const WAVE = { h: 0.5 };
const ringed: Picture = {
  entries: ["gravitational-wave-length-change"], title: "Free bodies in a passing wave", w: 360, h: 236, still: 0, loop: 4,
  alt: "Sixteen dots that float freely in a circle. The circle is stretched sideways and squeezed upright, then the other way round, again and again. A graph shows the strain of the wave against time.",
  caption: "The wave comes from straight above the page. It stretches lengths in one direction by up to Lh/2 while it squeezes those at a right angle to it, and then the other way round. The effect is drawn enormously too large, with h = 0.5. In the first wave ever measured h was about 10⁻²¹. That changed the 4 km arms of the detector by about a thousandth of the width of a proton.",
  draw(t) {
    const cx = 112, cy = 112, L = 72, h = WAVE.h * Math.cos((TAU * t) / 4), gx = 236, gy = 112, X = (u: number): number => gx + 26 * u;
    let s = dot(cx, cy, L, "pp-dashed") + line(cx, cy, cx + L * (1 + h / 2), cy, "pp-b") + line(cx, cy, cx, cy - L * (1 - h / 2), "pp-a");
    for (let i = 0; i < 16; i++) { const a = i * 22.5 * DEG; s += dot(cx + L * (1 + h / 2) * Math.cos(a), cy - L * (1 - h / 2) * Math.sin(a), 4.5, "pp-line pp-full"); }
    s += dot(cx, cy, 3, "pp-line pp-full") + span(cx, 218, cx + L, 218, "") + text(cx + L / 2, 212, sym("L")) + line(cx + L, 218, cx + L, cy, "pp-thin pp-dots");
    s += (Math.abs(h) > 0.12 ? line(cx + L, 204, cx + L * (1 + h / 2), 204, "pp-b pp-thick") : "") + text(cx + L + 26, 210, `δ${sym("L")}`, "start") + arrow(gx, gy, 350, gy, "pp-thin", 7) + line(gx, gy - 58, gx, gy + 58, "pp-thin") + path(range(0, 4, 60).map((u) => [X(u), gy - 88 * WAVE.h * Math.cos((TAU * u) / 4)]), "pp-c") + dot(X(t), gy - 88 * h, 5.5, "pp-c pp-full");
    return s + text(346, gy + 18, sym("t")) + small(gx - 2, 40, "strain", "start") + small(gx - 7, gy - 88 * WAVE.h + 5, sym("h"), "end") + small(gx - 7, gy + 88 * WAVE.h + 5, `−${sym("h")}`, "end");
  },
};
const passing: Picture = {
  entries: ["gravitational-wave-equation"], title: "A wave of stretching and squeezing", w: 360, h: 232, still: 0, loop: 4,
  alt: "A row of hoops along the z axis, each made of floating bodies. Some hoops are tall and narrow, others low and wide, in a pattern that moves to the right. A curve below shows the strain along z moving at the same speed.",
  caption: "Each hoop is a ring of free bodies, seen at a slant. The hoops stay at their places along z, and only change their shape. The pattern is what moves, at the speed of light c. All the stretching is across the direction in which the wave travels. The effect is drawn enormously too large.",
  draw(t) {
    const x0 = 34, lam = 168, y = 82, R = 44, wave = (x: number): number => Math.cos(TAU * ((x - x0) / lam - t / 4)), gy = 186;
    let s = line(8, y, 344, y, "pp-thin");
    for (let i = 0; i < 11; i++) { const x = x0 + i * 28, h = 0.55 * wave(x); s += path(range(0, TAU, 40).map((a) => [x + 0.24 * R * (1 + h / 2) * Math.cos(a), y - R * (1 - h / 2) * Math.sin(a)]), "pp-a") + line(x, gy, x, gy - 26 * wave(x), "pp-thin") + dot(x, gy - 26 * wave(x), 2.5, "pp-a pp-full"); }
    const crest = x0 + ((t / 4) % 1) * lam + 84;
    s += path(range(x0 - 14, 328, 120).map((x) => [x, gy - 26 * wave(x)]), "pp-b") + arrow(12, gy, 350, gy, "pp-thin", 7) + arrow(crest - 17, 146, crest + 17, 146, "pp-b") + text(crest + 27, 151, sym("c"));
    return s + text(346, gy + 19, sym("z")) + text(8, gy - 36, sym("h", "ij"), "start");
  },
};
export const PAIR = { rounds: 1, waves: 2 };
/** Change of lengths along x, over its largest value, for the wave that leaves when the pair stands at the angle phi: d²/dφ² of the sum of x² over both masses, divided by 4R². */
export const strainX = (phi: number): number => -Math.cos(2 * phi);
const pair: Picture = {
  entries: ["equal-binary-strain", "gravitational-wave-quadrupole-formula"], title: "One round, two waves", w: 360, h: 226, still: 0.5, loop: 8,
  alt: "Two equal masses circle each other, seen from above. A graph of the strain against time makes two whole waves while the pair goes round once. A dot on the graph moves in step with the pair.",
  caption: "After half a round the picture is the same again, so there are two waves in each round. The curve shows how the wave changes lengths along the dashed line, for an observer straight above the page. The part that leaves when the masses stand along that line squeezes the lengths along it. The time r/c that the wave needs to arrive is left out.",
  draw(t) {
    const cx = 84, cy = 96, R = 52, a = (TAU * t) / 8, gx = 178, gy = 96, X = (u: number): number => gx + 160 * u;
    let s = line(6, cy, 162, cy, "pp-thin pp-dash") + dot(cx, cy, R, "pp-thin") + dot(cx, cy, 2.5, "pp-line pp-full") + line(cx, cy, cx + R * Math.cos(a), cy - R * Math.sin(a), "pp-line");
    for (const q of [0, Math.PI]) s += dot(cx + R * Math.cos(a + q), cy - R * Math.sin(a + q), 12, "pp-block") + text(cx + R * Math.cos(a + q), cy - R * Math.sin(a + q) + 5, sym("M"));
    s += text(cx + (R / 2) * Math.cos(a) - 13 * Math.sin(a), cy - (R / 2) * Math.sin(a) - 13 * Math.cos(a) + 5, sym("R"), "middle", "pp-on");
    s += line(gx, gy - 62, gx, gy + 62, "pp-thin") + arrow(gx, gy, 350, gy, "pp-thin", 7) + path(range(0, 1, 100).map((u) => [X(u), gy - 46 * strainX(TAU * u)]), "pp-a") + dot(X(t / 8), gy - 46 * strainX(a), 5.5, "pp-a pp-full");
    return s + small(gx + 6, 28, "stretched", "start") + small(gx + 6, gy + 66, "squeezed", "start") + text(348, gy + 19, sym("t")) + span(X(0), 184, X(1), 184, "") + small(X(0.5), 204, "one round") + small(84, 184, `angular velocity ${sym("ω")}`);
  },
};
/** Time in seconds until two bodies merge, from the frequency of the wave and the chirp mass in solar masses. */
export const left = (f: number, Mc: number): number => (5 / 256) * (Math.PI * f) ** (-8 / 3) * ((1000 * KM * Mc) / C) ** (-5 / 3);
export const CHIRP = { Mc: 28, f0: 30, f1: 68 };
const T0 = left(CHIRP.f0, CHIRP.Mc), T1 = left(CHIRP.f1, CHIRP.Mc);
/** Waves counted from the start to the moment tau seconds before the merger, and the strength there over the first one. */
export const waves = (tau: number): number => 1.6 * CHIRP.f0 * T0 * (1 - (tau / T0) ** 0.625);
export const strength = (tau: number): number => (tau / T0) ** -0.25;
const chirp: Picture = {
  entries: ["gravitational-wave-frequency-rate", "merger-time-frequency", "binary-strain-chirp-mass"], title: "The chirp", w: 360, h: 238, still: 4, loop: 7,
  alt: "A wave against time. Its swings get taller and follow each other faster and faster until the merger. Below, its frequency climbs from 30 to 68 hertz, slowly at first and then steeply.",
  caption: "As the two bodies come closer, the wave gets stronger and its frequency rises, faster and faster. The frequency at one moment and its rise tell the chirp mass and the time τ that is left. Here the chirp mass is 28 solar masses, and the whole time shown is about 0.3 seconds. The drawing stops at 68 hertz, near the last stable orbit of two equal masses, as these formulas no longer hold after it.",
  draw(t) {
    const x0 = 44, W = 290, X = (tau: number): number => x0 + W * (1 - tau / T0), y = 66, gy = 196, F = (f: number): number => gy - 1.05 * f, tau = T0 + (T1 - T0) * Math.min(1, t / 6), f = CHIRP.f0 * (tau / T0) ** -0.375, taus = range(0, 1, 900).map((u) => T0 + (T1 - T0) * u);
    let s = path(taus.map((q) => [X(q), y - 18 * strength(q) * Math.sin(TAU * waves(q))]), "pp-a") + line(x0, y, X(0), y, "pp-thin");
    s += axes(x0, gy, 310, 86, "", "") + path(range(0, 1, 80).map((u) => T0 + (T1 - T0) * u).map((q) => [X(q), F(CHIRP.f0 * (q / T0) ** -0.375)]), "pp-b") + line(X(tau), 18, X(tau), gy, "pp-thin pp-dash") + dot(X(tau), F(f), 5.5, "pp-b pp-full") + line(X(0), 14, X(0), gy, "pp-line pp-dots");
    s += [0, 30, 60].map((v) => line(x0 - 4, F(v), x0, F(v), "pp-line") + small(x0 - 7, F(v) + 5, String(v), "end")).join("") + span(X(tau), gy + 14, X(0), gy + 14, "") + text((X(tau) + X(0)) / 2, gy + 34, sym("τ"));
    return s + text(x0 + 8, 128, `${sym("f", "GW")} in Hz`, "start") + small(x0 - 8, y + 5, sym("h"), "end") + small(X(0) + 6, 12, "merger", "end");
  },
};
export const chirpMass = (a: number, b: number): number => (a * b) ** 0.6 / (a + b) ** 0.2;
/** Pairs with the same chirp mass, 10 solar masses. */
export const PAIRS = [2 ** 0.2 * 10, 20, 35].map((m1) => ({ m1, m2: solve((m) => chirpMass(m1, m), 10, 0.1, 30) }));
const sameChirp: Picture = {
  entries: ["chirp-mass"], title: "Three pairs with one chirp mass", w: 360, h: 236, still: 0,
  alt: "Three pairs of bars for the masses of two bodies: 11.5 and 11.5, 20 and 7.0, 35 and 4.5 solar masses. Below each pair is the same rising wave.",
  caption: "The three pairs are very different, but all have the chirp mass 10 solar masses. While the two bodies are still well apart, their gravitational waves rise in pitch in the same way. So a detector learns the chirp mass first, and the two single masses only from the last, fast part of the wave.",
  draw() {
    const base = 134, k = 3, wave = (x: number): [number, number][] => range(0, 1, 200).map((u) => { const q = 1 - 0.975 * u; return [x - 44 + 88 * u, 176 - 7 * q ** -0.25 * Math.sin(TAU * 7 * (1 - q ** 0.625))]; });
    return line(8, base, 352, base, "pp-line") + PAIRS.map(({ m1, m2 }, i) => { const x = 70 + i * 114; return ([[m1, -1], [m2, 1]] as const).map(([m, q]) => box(x + (q < 0 ? -34 : 6), base - k * m, 28, k * m) + small(x + q * 20, base - k * m - 7, i === 0 ? "11.5" : m.toFixed(m === Math.round(m) ? 0 : 1))).join("") + text(x - 20, base + 18, sym("m", "1")) + text(x + 20, base + 18, sym("m", "2")) + path(wave(x), "pp-a") + text(x, 216, `${sym("M", "c")} = 10`); }).join("") + small(352, 14, "in masses of the Sun", "end").replace('y="14"', 'y="232"');
  },
};
/** Power and angular momentum loss on a stretched orbit, over those on a circle with the same half axis. */
export const morePower = (e: number): number => (1 + (73 / 24) * e ** 2 + (37 / 96) * e ** 4) / (1 - e * e) ** 3.5;
export const moreTorque = (e: number): number => (1 + (7 / 8) * e ** 2) / (1 - e * e) ** 2;
const stretched: Picture = {
  entries: ["gravitational-wave-enhancement", "gravitational-wave-power-binary", "gravitational-wave-angular-momentum-loss"], title: "Stretched orbits lose more", w: 360, h: 238, still: 0,
  alt: "Three orbits with the same long axis: a circle, one with the eccentricity 0.5 and one with 0.7. Bars below show the power of their gravitational waves, 1, 4.9 and 27, and their loss of angular momentum, 1, 2.2 and 5.5.",
  caption: "All three orbits have the same long axis, 2a, and the same two masses. On a stretched orbit the bodies pass each other closely and fast once in each round, and there they send out most of the wave. The left bars show the power P and the right ones the loss of angular momentum τ, both averaged over a round and compared with the circle.",
  draw() {
    const a = 44, base = 212;
    return line(8, base, 352, base, "pp-line") + [0, 0.5, 0.7].map((e, i) => {
      const x = 60 + i * 120, y = 48, P = 2.8 * morePower(e), Q = 2.8 * moreTorque(e), num = (v: number): string => (v > 9.95 ? v.toFixed(0) : String(Number(v.toFixed(1))));
      return path(range(0, TAU, 60).map((u) => [x + a * Math.cos(u), y - a * Math.sqrt(1 - e * e) * Math.sin(u)]), "pp-a") + dot(x + a * e, y, 5, "pp-line pp-full") + dot(x - a, y, 4, "pp-b pp-full") + box(x - 30, base - P, 26, P) + area([[x + 4, base - Q], [x + 30, base - Q], [x + 30, base], [x + 4, base]], "pp-area") + box(x + 4, base - Q, 26, Q, "pp-frame") + small(x - 17, base - P - 6, num(P / 2.8)) + small(x + 17, base - Q - 6, num(Q / 2.8)) + text(x - 17, base + 18, sym("P")) + text(x + 17, base + 18, sym("τ")) + text(x, 112, `${sym("e")} = ${e}`);
    }).join("");
  },
};
/** Distance of a pair on circles, over the first one, when the share s of the time to the merger has passed. */
export const closing = (s: number): number => Math.max(0, 1 - s) ** 0.25;
const closer: Picture = {
  entries: ["binary-orbit-size-time", "merger-time-circular", "binary-orbit-shrinking"], title: "The last half goes very fast", w: 360, h: 234, still: 3, loop: 8,
  alt: "Two bodies of masses two to one circle each other, closer and faster, until they merge. A graph of their distance against time is almost level for a long time and drops steeply at the end. Half the distance is reached when 15 sixteenths of the time have passed.",
  caption: "The waves carry energy away, so the bodies come closer. The closer they are, the more they lose. Half the distance is reached only after 15/16 of the time. The curve is to scale, but a real pair makes far more rounds. Both move on circles, and only gravitational waves take energy away.",
  draw(t) {
    const q = Math.min(1, t / 7.4), a = closing(q), cx = 92, cy = 104, k = 88, phi = TAU * 6 * (1 - Math.max(0, 1 - q) ** 0.625), gx = 212, gy = 168, X = (u: number): number => gx + 126 * u, Y = (u: number): number => gy - 138 * u;
    let s = dot(cx, cy, 3, "pp-line pp-full");
    if (a > 0.2) for (const [share, r, w, name] of [[1 / 3, 13, 0, "1"], [2 / 3, 9, Math.PI, "2"]] as const) { const R = k * a * share, x = cx + R * Math.cos(phi + w), y = cy - R * Math.sin(phi + w); s += dot(cx, cy, R, "pp-thin") + dot(x, y, r, "pp-block") + (a > 0.6 ? (name === "1" ? small(x, y + 5, sym("m", name)) : small(x + (r + 11) * Math.cos(phi + w), y - (r + 11) * Math.sin(phi + w) + 5, sym("m", name), "middle", "pp-on")) : ""); } else s += dot(cx, cy, 15, "pp-block");
    s += axes(gx, gy, 142, 162, "", sym("a")) + path(range(0, 1, 80).map((u) => 1 - (1 - u) ** 4).map((u) => [X(u), Y(closing(u))]), "pp-a") + line(gx, Y(0.5), X(15 / 16), Y(0.5), "pp-thin pp-dash") + line(X(15 / 16), Y(0.5), X(15 / 16), gy, "pp-thin pp-dash") + dot(X(q), Y(a), 5.5, "pp-a pp-full");
    return s + small(gx - 6, Y(1) + 16, sym("a", "0"), "end") + small(gx - 6, Y(0.5) + 5, `½${sym("a", "0")}`, "end") + small(X(15 / 16) - 2, gy + 18, "15/16", "end") + text(X(1) - 10, gy + 37, sym("t", "merge")) + line(X(1), gy, X(1), gy + 22, "pp-thin") + small(gx + 40, gy + 37, "time") + small(92, 214, a > 0.2 ? "masses 2 : 1" : "merged");
  },
};
/** Size of an orbit with the eccentricity e, up to the length c₀ of its pair. */
export const peters = (e: number): number => (e ** (12 / 19) / (1 - e * e)) * (1 + (121 / 304) * e * e) ** (870 / 2299);
export const ROUNDER = [1, 0.5, 0.25, 0.125].map((a) => ({ a, e: solve(peters, a * peters(0.7), 0, 0.99) }));
const rounder: Picture = {
  entries: ["binary-size-eccentricity", "binary-orbit-rounding"], title: "Smaller and rounder", w: 360, h: 236, still: 0,
  alt: "Four orbits of one pair, each half as large as the one before. The largest is a long ellipse with the eccentricity 0.70. The next two have 0.48 and 0.23. The smallest, with 0.08, looks like a circle.",
  caption: "One pair at four times of its life, each time with half the long axis of the time before. The numbers are the eccentricity e. Most energy is lost where the bodies pass closest. That pulls in the far end of the orbit and makes it rounder. Gravitational waves are the only loss here.",
  draw() {
    const xf = 284, y = 106, k = 142, styles = ["pp-a", "pp-b pp-dash", "pp-c", "pp-line pp-dots"], leftEnd = (o: { a: number; e: number }): number => xf - k * o.a * (1 + o.e);
    let s = ROUNDER.map((o, i) => path(range(0, TAU, 90).map((u) => [xf - k * o.a * o.e + k * o.a * Math.cos(u), y - k * o.a * Math.sqrt(1 - o.e ** 2) * Math.sin(u)]), styles[i]!)).join("") + dot(xf, y, 4, "pp-line pp-full");
    ROUNDER.slice(0, 2).forEach((o, i) => { s += text(leftEnd(o) + 8, y + 5, i ? o.e.toFixed(2) : `${sym("e")} = ${o.e.toFixed(2)}`, "start"); });
    const last = ROUNDER[3]!;
    return s + text(xf - 14, y - 39, ROUNDER[2]!.e.toFixed(2)) + line(xf - 3, y + 17, xf - 10, y + 40, "pp-thin") + text(xf - 12, y + 53, last.e.toFixed(2)) + small(8, 229, "one body seen from the other", "start");
  },
};
/** The pulsar of Hulse and Taylor: change of its period in each second, and by how many seconds its closest point comes early after so many years. */
export const PULSAR = { mp: 1.441, mc: 1.387, P: 27906.98, e: 0.6171 };
export const periodRate = ({ mp, mc, P, e } = PULSAR): number => ((-192 * Math.PI) / 5) * ((1000 * KM) / C) ** (5 / 3) * ((mp * mc) / (mp + mc) ** (1 / 3)) * (P / TAU) ** (-5 / 3) * morePower(e);
export const early = (years: number): number => (-periodRate() * (years * 31557600) ** 2) / (2 * PULSAR.P);
const pulsar: Picture = {
  entries: ["binary-period-decay"], title: "An orbit that gets ahead of time", w: 360, h: 234, still: 0,
  alt: "Seconds gained against years since 1974. The curve starts level and bends down like a falling ball, to about 10 seconds after 15 years and 39 seconds after 30 years. A dashed level line shows an orbit without loss.",
  caption: "The curve is worked out for the pulsar of Hulse and Taylor. Its period of 7.75 hours gets shorter by only 76 millionths of a second in a year. But each round starts a little earlier than the last, and that adds up: after 30 years the stars pass their closest point about 39 seconds early. Without gravitational waves the line would stay level.",
  draw() {
    const gx = 56, gy = 34, X = (u: number): number => gx + 9 * u, Y = (s: number): number => gy + 3.7 * s;
    let s = line(gx, gy, gx, 194, "pp-thin") + line(gx, 194, 340, 194, "pp-thin") + line(gx, gy, X(31), gy, "pp-b pp-dash") + path(range(0, 31, 60).map((u) => [X(u), Y(early(u))]), "pp-a");
    for (const v of [0, 10, 20, 30, 40]) s += line(gx - 4, Y(v), gx, Y(v), "pp-line") + small(gx - 7, Y(v) + 5, String(v), "end");
    for (const v of [0, 10, 20, 30]) s += line(X(v), 194, X(v), 199, "pp-line") + small(X(v), 213, String(v)) + dot(X(v), Y(early(v)), 4, "pp-a pp-full");
    return s + small(8, 16, "seconds early", "start") + small(334, 24, "without loss", "end") + small(200, 228, "years after the discovery in 1974") + small(X(1), Y(27), "with gravitational waves", "start");
  },
};
export const REDSHIFT = { z: 1, waves: 9 };
const redshifted: Picture = {
  entries: ["redshifted-mass"], title: "A stretched wave looks like a heavier pair", w: 360, h: 218, still: 0,
  alt: "Two rising waves with the same eight swings. The upper one is as it left the pair. The lower one, as it arrives here, is stretched to twice the length.",
  caption: "Both waves have the same swings, but the lower one arrives stretched: at the redshift z = 1 it takes twice as long. A pair of twice the mass nearby would send out a wave of just that length. So the detector shows twice the true mass, and you have to divide by 1 + z. The heights of the two waves are not compared here.",
  draw() {
    const x0 = 20, wave = (y: number, W: number): string => path(range(0, 1, 500).map((u) => { const q = 1 - 0.98 * u; return [x0 + W * u, y - 11 * q ** -0.25 * Math.sin(TAU * REDSHIFT.waves * (1 - q ** 0.625))]; }), "pp-a"), W = 156;
    return small(x0, 20, `as it left the pair: mass ${sym("M", "src")}`, "start") + wave(56, W) + span(x0, 88, x0 + W, 88, "") + small(x0 + W + 12, 93, "duration 1", "start") + small(x0, 126, `as it arrives here: looks like ${sym("M", "det")} = (1 + ${sym("z")}) ${sym("M", "src")}`, "start") + wave(160, W * (1 + REDSHIFT.z)) + span(x0, 192, x0 + W * (1 + REDSHIFT.z), 192, "") + small(x0 + W, 213, `duration 1 + ${sym("z")} = 2`);
  },
};

// Added 26 December 2026.
/** Latitude, in radians, of the great circle from 45° N, 60° W to 45° N, 60° E at a longitude; and a place on a globe of radius 1 seen from above the equator. */
export const straightest = (lon: number): number => Math.atan(2 * Math.cos(lon));
export const onGlobe = (lat: number, lon: number): [number, number] => [Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
const globe: Picture = {
  entries: ["geodesic-equation", "line-element"], title: "Degrees are not lengths, and straight can look bent", w: 360, h: 216, still: 0,
  alt: "Left: a globe with two thick steps, each 30 degrees to the east. The one at 60 degrees south is half as long as the one on the equator. A path between two dots arches over the north. Right: on a flat map the same path is a high curve, and a dashed level line joins the same two dots.",
  caption: "The two short thick steps on the globe are the same step dx in degrees, but the one at 60° south is half as long. The metric g turns steps in the coordinates into true lengths ds. The straightest path between the two dots looks bent on a map with evenly spaced degrees, and the Christoffel symbols Γ, made from the changes of the metric, account for that bend. In the same way a falling body follows the straightest path in space-time, where ds² can also be zero or negative.",
  draw() {
    const cx = 82, cy = 88, R = 74, at = (lat: number, lon: number): [number, number] => { const [a, b] = onGlobe(lat * DEG, lon * DEG); return [cx + R * a, cy - R * b]; }, mx = 266, my = 138, M = (lat: number, lon: number): [number, number] => [mx + lon * 0.96, my - lat * 0.96], route = range(-60, 60, 40).map((l): [number, number] => [straightest(l * DEG) / DEG, l]);
    let s = dot(cx, cy, R, "pp-line");
    for (const lat of [-60, -30, 0, 30, 60]) s += line(...at(lat, -90), ...at(lat, 90), "pp-thin");
    for (const lon of [-60, -30, 0, 30, 60]) s += path(range(-90, 90, 36).map((l) => at(l, lon)), "pp-thin");
    for (const lon of range(-90, 90, 6)) s += line(...M(0, lon), ...M(90, lon), "pp-thin");
    for (const lat of [0, 30, 60, 90]) s += line(...M(lat, -90), ...M(lat, 90), "pp-thin");
    for (const lat of [0, -60]) s += line(...at(lat, 0), ...at(lat, 30), "pp-b pp-thick");
    s += line(...M(45, -60), ...M(45, 60), "pp-c pp-dash") + path(route.map(([a, b]) => at(a, b)), "pp-a pp-thick") + path(route.map(([a, b]) => M(a, b)), "pp-a pp-thick");
    for (const f of [at, M]) for (const l of [-60, 60]) s += dot(...f(45, l), 5, "pp-a pp-full");
    return s + text(cx + 19, cy + 17, `d${sym("s")}`, "middle", "pp-on") + line(at(-60, 15)[0], at(-60, 15)[1] + 4, 96, 178, "pp-thin") + small(82, 190, `d${sym("s")} half as long,`) + small(82, 207, `same d${sym("x")} of 30°`) + small(mx, 36, "the straightest path") + small(mx, my - 26, "looks straight, is longer", "middle", "pp-on") + small(mx, my + 18, "a flat map of the north");
  },
};

export const GRAVITY: Picture[] = [
  funnel, clocks, tower, lines, orbiter, climbing, twoViews, collapse, valley, dips, rims, discs, rays, grazing, lined, lensed, radar, rosette, gyros,
  shrunk, ergo, dragged, circles, kept, faint, vanishing, heavier, squeezed, ringed, passing, pair, chirp, sameChirp, stretched, closer, rounder, pulsar, redshifted,
  globe,
];
