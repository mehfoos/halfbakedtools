// Drawings: quantum mechanics, statistics of particles, and electrons and vibrations in solids.
import { area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const TAU = 2 * Math.PI;
const kT = `${sym("k", "B")}${sym("T")}`, half = (x: string): string => `½${x}`;
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
const frac = (x: number): number => x - Math.floor(x);
const hash = (i: number): number => frac(Math.sin((i + 1) * 12.9898) * 43758.5453); // looks random, but is the same every time
/** Many small marks as one path: rings or discs, or squares when they are tiny. */
const specks = (pts: Pt[], r: number, cls: string): string => r < 2 ? `<path d="${pts.map(([x, y]) => `M${n(x - r)} ${n(y - r)}h${2 * r}v${2 * r}h${-2 * r}z`).join("")}" class="${cls}"/>` : `<path d="${pts.map(([x, y]) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join("")}" class="${cls}"/>`;
/** Points of a square lattice around (cx, cy), out to k steps of size d to every side. */
const lattice = (cx: number, cy: number, d: number, k: number): Pt[] => range(-k, k, 2 * k).flatMap((i) => range(-k, k, 2 * k).map((j): Pt => [cx + i * d, cy + j * d]));
const sway = (a: number, b: number, t: number, loop: number): number => a + ((b - a) * (1 - Math.cos((TAU * t) / loop))) / 2; // from a to b and back
const bisect = (f: (x: number) => number, a: number, b: number): number => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };
const integral = (f: (x: number) => number, a: number, b: number, k = 400): number => { const h = (b - a) / k; let s = 0; for (let i = 0; i < k; i++) s += f(a + (i + 0.5) * h); return s * h; };

// ---------- how full the states are ----------
/** Average number in a state, when x is (E − μ)/(k_B T). */
export const fermi = (x: number): number => 1 / (Math.exp(x) + 1);
export const bose = (x: number): number => 1 / (Math.exp(x) - 1);
export const WARMTH = [0.04, 0.15]; // k_B T as a share of μ
const step: Picture = {
  entries: ["fermi-dirac-distribution"], title: "A step that softens with heat", w: 360, h: 220, still: 0,
  alt: "The probability f that a state is taken, against its energy E. At absolute zero it is a sharp step from 1 to 0 at E = mu. At a higher temperature the step is slightly rounded, and at a still higher one, a dashed line, it is a long slope. All three lines pass through one half at mu.",
  caption: "At absolute zero every state below the chemical potential μ is full and every state above it is empty. Heat rounds off the step, but only within a few k_B T of μ, which is the same for all three lines. At E = μ the probability is ½ at any temperature. In silver at room temperature k_B T is only about 0.5 % of μ, so the step is far sharper than here.",
  draw() {
    const x = 48, y = 184, u = 142, H = 140, curve = (T: number, cls: string): string => path(range(0, 2, 120).map((e): Pt => [x + u * e, y - H * fermi((e - 1) / T)]), cls);
    return axes(x, y, 304, 172, sym("E"), sym("f")) + line(x - 4, y - H, x, y - H, "pp-line") + text(x - 8, y - H + 5, "1", "end") + line(x, y - H / 2, x + u, y - H / 2, "pp-thin pp-dash") + text(x - 8, y - H / 2 + 5, "½", "end") + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 20, sym("μ"))
      + path([[x, y - H], [x + u, y - H], [x + u, y], [x + 2 * u, y]], "pp-line pp-dots") + curve(WARMTH[0]!, "pp-a") + curve(WARMTH[1]!, "pp-b pp-dash") + dot(x + u, y - H / 2, 4.5, "pp-line pp-full")
      + text(x + u + 10, 40, `${sym("T")} = 0 (dotted)`, "start") + text(x + u + 18, 90, `${kT} = 0.04 ${sym("μ")}`, "start", "pp-on") + text(x + u + 52, 140, `${kT} = 0.15 ${sym("μ")}`, "start", "pp-on");
  },
};
const three: Picture = {
  entries: ["bose-einstein-distribution", "fermi-dirac-distribution", "mean-phonon-number"], title: "Three ways to share out particles", w: 360, h: 236, still: 0,
  alt: "Three curves of the average number of particles in a state against its energy above the chemical potential. The one for bosons shoots up as the energy comes down to mu. The one for fermions never goes above 1. A dashed curve between them is Boltzmann's. Far to the right all three run together.",
  caption: "Bosons can crowd into one state, so their number grows without limit just above μ. Fermions cannot share a state, so theirs never passes 1. When the energy is several k_B T above μ, the states are almost empty, sharing hardly matters, and both come close to the simple Boltzmann curve between them. Here ε is the energy of a state, written E in the formula for fermions. For the vibrations of a crystal, read the curve for bosons with ħω in place of ε − μ.",
  draw() {
    const x = 34, y = 196, u = 38, H = 62, o = x + 2.4 * u, at = (f: (v: number) => number) => (v: number): Pt => [o + u * v, y - H * f(v)], top = 2.75;
    return arrow(x, y, 352, y, "pp-thin", 7) + arrow(o, y, o, 14, "pp-thin", 7) + small(o - 8, 22, "average number", "end") + line(x, y - H, 340, y - H, "pp-thin pp-dash") + text(x - 8, y - H + 5, "1") + text(o, y + 18, sym("μ")) + range(1, 5, 4).map((i) => line(o + u * i, y, o + u * i, y + 5, "pp-line") + small(o + u * i, y + 18, String(i))).join("") + text(346, y + 36, `(${sym("ε")} − ${sym("μ")})/(${kT})`, "end", "pp-small")
      + path(range(Math.log(1 + 1 / top), 5.6, 80).map(at(bose)), "pp-b") + path(range(-Math.log(top), 5.6, 80).map(at((v) => Math.exp(-v))), "pp-line pp-dash") + path(range(-2.4, 5.6, 80).map(at(fermi)), "pp-a") + text(o + 27, 44, "bosons", "start") + text(o - 48, y - 14, "fermions", "middle", "pp-on") + text(o - 42, 58, "Boltzmann", "end", "pp-on");
  },
};

// ---------- electrons in a cold metal ----------
export const BALLS = [{ k: 3.5, n: 1 }, { k: 7, n: 8 }]; // radius in steps of the lattice, density of electrons
const ball: Picture = {
  entries: ["fermi-wave-number"], title: "Eight times the electrons, twice the radius", w: 360, h: 236, still: 0,
  alt: "Two square patterns of points, each point a possible wave of an electron. In both, the points inside a circle are filled and those outside are empty. The right circle, for a metal with eight times as many electrons per volume, has twice the radius.",
  caption: "Each point stands for one wave that an electron can have in a block of metal, and holds two electrons. At absolute zero they fill all points up to the distance k_F from the centre. The drawing is a flat slice through the middle of a ball of points. A ball of twice the radius holds eight times as many points, though this slice shows only four times as many. So eight times as many electrons in the same volume need only twice the radius. The electrons are treated as free, and a real block has vastly more points.",
  draw() {
    const d = 12, side = (cx: number, cy: number, k: number, r: number, label: string): string => {
      const all = lattice(cx, cy, d, k), inside = (p: Pt): boolean => Math.hypot(p[0] - cx, p[1] - cy) < r * d;
      return specks(all.filter((p) => !inside(p)), 1, "pp-thin") + specks(all.filter(inside), 2.8, "pp-a pp-full") + dot(cx, cy, r * d, "pp-b") + arrow(cx, cy, cx + r * d * Math.cos(0.5), cy - r * d * Math.sin(0.5), "pp-b") + text(cx + r * d + 13, cy - r * d * 0.48 - 3, sym("k", "F"), "middle", "pp-on") + text(cx, 228, label);
    };
    return side(74, 110, 5, BALLS[0]!.k, `density ${sym("n")}`) + side(250, 106, 8, BALLS[1]!.k, `density 8${sym("n")}`);
  },
};
/** Electrons with room for √E at the energy E, in units of the Fermi energy: μ for a given k_B T, so that their number stays the same. */
export const SEA = { T: 0.05, mean: 0.6 };
export const count = (mu: number, T: number): number => integral((e) => Math.sqrt(e) * fermi((e - mu) / T), 0, 1 + 30 * T, 2000);
export const seaLevel = bisect((mu) => count(mu, SEA.T) - 2 / 3, 0.5, 1.5);
const sea: Picture = {
  entries: ["fermi-gas-energy-density", "electron-gas-heat-capacity", "density-of-states-electrons", "fermi-energy"], title: "A sea of electrons, cold and warm", w: 360, h: 236, still: 0,
  alt: "Two graphs with energy upwards and the number of states across, which grows with the square root of the energy. Left, at absolute zero, all states up to the Fermi energy are filled, and a dashed line at three fifths marks the average. Right, in a warm metal, only a few electrons just below the top have moved to states just above it.",
  caption: "The black outline shows how many states there are at each energy: their number grows with the square root of the energy. The shaded area shows the electrons. Left, at absolute zero, they fill all states up to the Fermi energy E_F, which is k_B T_F, and their average energy is three fifths of it. Right, in a warm metal, only electrons near the top find empty places to move to, so the electrons take up little heat. They are treated as free. Here k_B T is 5 % of E_F. In copper at room temperature it is about 0.4 %, so even fewer take part.",
  draw() {
    const y = 206, H = 160, w = 116, top = 1.17, edge = (x: number): string => path(range(0, top, 60).map((e): Pt => [x + w * Math.sqrt(e), y - H * e]), "pp-line"), base = (x: number): string => arrow(x, y, x + 140, y, "pp-thin", 7) + arrow(x, y, x, 10, "pp-thin", 7) + text(x + 138, y + 18, "states", "end") + text(x - 6, 20, sym("E"), "end");
    const fill = (e: number): number => w * Math.sqrt(e) * fermi((e - seaLevel) / SEA.T), a = 44, b = 214, es = range(0.68, 1.2, 80), full = (e: number): number => (e < 1 ? w * Math.sqrt(e) : 0);
    const gone = es.filter((e) => e < 1), come = es.filter((e) => e > 1);
    let s = base(a) + area([[a, y], ...range(0, 1, 50).map((e): Pt => [a + w * Math.sqrt(e), y - H * e]), [a, y - H]]) + edge(a) + line(a - 5, y - H, a + w, y - H, "pp-a") + text(a - 8, y - H + 5, sym("E", "F"), "end") + line(a, y - H * SEA.mean, a + w * Math.sqrt(SEA.mean), y - H * SEA.mean, "pp-b pp-dash") + small(a + 40, y - H * SEA.mean + 17, "average:") + text(a + 40, y - H * SEA.mean + 35, `0.6 ${sym("E", "F")}`, "middle", "pp-on");
    s += base(b) + area([[b, y], ...range(0, 1.2, 140).map((e): Pt => [b + fill(e), y - H * e]), [b, y - H * 1.2]]) + edge(b) + line(b - 5, y - H, b + w, y - H, "pp-thin pp-dash") + text(b - 8, y - H + 5, sym("E", "F"), "end") + path(range(0, 1.2, 140).map((e): Pt => [b + fill(e), y - H * e]), "pp-a");
    s += area([...gone.map((e): Pt => [b + full(e), y - H * e]), ...[...gone].reverse().map((e): Pt => [b + fill(e), y - H * e])], "pp-area-b") + area([[b, y - H], ...come.map((e): Pt => [b + fill(e), y - H * e]), [b, y - H * 1.2]], "pp-area-b");
    return s + small(b + 58, 26, "arrived", "start") + small(356, 94, "gone", "end") + text(a + 58, 232, `${sym("T")} = 0`) + text(b + 58, 232, "warm");
  },
};

// ---------- electrons that are pushed ----------
/** Times between collisions, in units of τ of the upper metal. Their average is τ, and they are spread as chance collisions are: the average square is 2τ². */
export const FREE_TIMES = [{ tau: 1, times: [0.8, 0.3, 1.7, 0.1, 3.3, 0.5, 1.1, 0.2] }, { tau: 2, times: [1.4, 0.8, 5.4, 0.4] }];
/** Speed gained since the last collision, and distance drifted, when eE/m is 1. */
export function drifted(times: number[], t: number): { v: number; x: number } {
  let x = 0;
  for (const u of times) { if (t < u) return { v: t, x: x + (t * t) / 2 }; x += (u * u) / 2; t -= u; }
  return { v: 0, x };
}
const drude: Picture = {
  entries: ["electron-mobility", "drude-conductivity"], title: "Speeding up, and starting again", w: 360, h: 240, still: 6, loop: 8,
  alt: "Two graphs of the velocity of an electron. It rises along straight lines and drops to zero at each collision. In the lower graph the collisions are half as frequent, the rises go higher and the average velocity is twice as large. Above each graph an electron moves to the right, the lower one twice as far.",
  caption: "The field pushes both electrons to the right with the same force eE, and each collision wipes out the velocity it gave them. In the lower metal the average time τ between collisions is twice as long. So the average velocity, the dashed line eτE/m, is twice as large. The fast random motion that electrons also have is left out.",
  draw(t) {
    const x0 = 40, px = 38, vy = 11;
    return FREE_TIMES.map(({ tau, times }, i) => {
      const lane = i ? 134 : 20, y = i ? 224 : 98, now = drifted(times, t), X = (u: number): number => x0 + 17 * u, pts: Pt[] = [[x0, y]];
      let s = "", at = 0, far = 0;
      for (const u of times) { pts.push([x0 + px * (at + u), y - vy * u], [x0 + px * (at + u), y]); at += u; far += (u * u) / 2; if (at <= t) s += line(X(far), lane - 8, X(far), lane + 8, "pp-thin"); }
      return s + line(x0, lane, 352, lane, "pp-thin pp-dots") + arrow(x0, y, 354, y, "pp-thin", 7) + arrow(x0, y, x0, y - (i ? 66 : 54), "pp-thin", 7) + text(x0 - 8, y - (i ? 56 : 44), sym("v"), "end") + text(352, y + 14, sym("t"), "end") + path(pts, "pp-a") + line(x0, y - vy * tau, x0 + 8 * px, y - vy * tau, "pp-b pp-dash")
        + dot(x0 + px * t, y - vy * now.v, 4.5, "pp-a pp-full") + arrow(X(now.x), lane, X(now.x) + 28, lane, "pp-c", 8) + dot(X(now.x), lane, 6, "pp-nut") + line(X(now.x) - 3, lane, X(now.x) + 3, lane, "pp-line") + text(18, lane + 5, i ? `2${sym("τ")}` : sym("τ"));
    }).join("") + text(300, 25, `push ${sym("e")}${sym("E")}`, "middle", "pp-on");
  },
};
export const STRIPS = [{ n: 1, v: 48, E: 44 }, { n: 2, v: 24, E: 22 }]; // the same current, n v, in the same field B; the sideways field is B v
const hall: Picture = {
  entries: ["hall-coefficient"], title: "Fewer electrons, a stronger sideways field", w: 360, h: 236, still: 0,
  alt: "Two strips of metal with the same current to the right and the same magnetic field towards the reader. The lower strip has twice as many electrons, which drift half as fast. The sideways electric field, from the upper to the lower edge, is only half as strong there.",
  caption: "Both strips carry the same current density in the same magnetic field, which points at you. With fewer electrons per volume, each has to drift faster (arrows in the strips), and the magnetic field pushes it harder to the lower edge. The charges that gather at the edges set up a sideways electric field E that balances this push. It is twice as strong in the upper strip, so it tells how densely the electrons are packed.",
  draw() {
    return STRIPS.map(({ n: N, v, E }, i) => {
      const y = 34 + i * 110, H = 70, xs = N === 1 ? [70, 146, 222] : [58, 96, 134, 172, 210, 248];
      let s = box(14, y, 252, H, "pp-glass") + line(14, y, 266, y, "pp-line") + line(14, y + H, 266, y + H, "pp-line");
      for (let k = 0; k < 12; k++) if (N === 1 || k % 2 === 0) s += text(26 + k * 20.5, y + 13, "+", "middle", "pp-small") + text(26 + k * 20.5, y + H - 3, "−", "middle", "pp-small");
      xs.forEach((x, k) => { const q = y + (N === 1 ? 35 : 26 + 18 * (k % 2)); s += arrow(x, q, x - v, q, "pp-a", 7) + dot(x, q, 5, "pp-nut") + line(x - 2.5, q, x + 2.5, q, "pp-line"); });
      return s + vector(290, y + H / 2 - E / 2, 0, E, "pp-b") + text(302, y + H / 2 + 5, i ? sym("E") : `2${sym("E")}`, "start") + small(14, y + H + 18, i ? `2${sym("n")}: twice as many electrons, half the drift velocity` : `${sym("n")}: fewer electrons, larger drift velocity`, "start");
    }).join("") + arrow(14, 18, 70, 18, "pp-line") + text(78, 23, "current", "start") + dot(174, 18, 7, "pp-line") + dot(174, 18, 2, "pp-line pp-full") + text(187, 23, `${sym("B")}, towards you`, "start");
  },
};
export const RINGS = range(1, 4, 3).map((i) => 45 * Math.sqrt(i)); // equal steps of energy, because E grows with k²
const flat: Picture = {
  entries: ["density-of-states-2d"], title: "Every ring holds the same number of states", w: 360, h: 232, still: 0,
  alt: "Left, a pattern of points with four rings around the centre. The outer rings are longer but thinner. Right, a graph of the number of states against energy: a level line for a thin layer, and a dashed curve that grows with the square root for a solid block.",
  caption: "Each point is a wave that an electron can have in a thin layer. Its energy grows with the square of the distance k from the centre, and the circles are equal steps of energy apart. The outer rings are longer but thinner, so all have the same area and hold about the same number of points. That is why the density of states D is a level line. For free electrons in a solid block it grows like the dashed curve.",
  draw() {
    const cx = 102, cy = 106, x = 232, y = 176, R = RINGS;
    const pts = lattice(cx + 2, cy + 3, 9, 11).filter(([a, b]) => Math.hypot(a - cx, b - cy) < R[3]!), ring = (i: number): string => `<path d="M${n(cx - R[i]!)} ${cy}a${n(R[i]!)} ${n(R[i]!)} 0 1 0 ${n(2 * R[i]!)} 0a${n(R[i]!)} ${n(R[i]!)} 0 1 0 ${n(-2 * R[i]!)} 0M${n(cx - R[i - 1]!)} ${cy}a${n(R[i - 1]!)} ${n(R[i - 1]!)} 0 1 1 ${n(2 * R[i - 1]!)} 0a${n(R[i - 1]!)} ${n(R[i - 1]!)} 0 1 1 ${n(-2 * R[i - 1]!)} 0" class="pp-area"/>`;
    return ring(1) + ring(3) + specks(pts, 1.4, "pp-thin") + R.map((r) => dot(cx, cy, r, "pp-ring")).join("") + arrow(cx, cy, cx, cy - R[3]!, "pp-b", 8) + text(cx + 11, cy - 24, sym("k"), "middle", "pp-on") + text(cx, 218, "states in a thin layer")
      + axes(x, y, 122, 152, sym("E"), sym("D")) + range(1, 4, 3).map((i) => line(x + 24 * i, y, x + 24 * i, y + 5, "pp-line")).join("") + area([[x + 24, y], [x + 24, y - 62], [x + 48, y - 62], [x + 48, y]]) + area([[x + 72, y], [x + 72, y - 62], [x + 96, y - 62], [x + 96, y]]) + line(x, y - 62, x + 106, y - 62, "pp-a") + path(range(0, 108, 50).map((u): Pt => [x + u, y - 11 * Math.sqrt(u)]), "pp-b pp-dash") + small(x + 78, y - 46, "layer") + small(x + 58, y - 118, "block");
  },
};

// ---------- vibrations ----------
export const CHAIN = { slow: Math.PI / 3, fast: Math.PI }; // k a for the two rows: six atoms and two atoms to a wavelength
/** Frequency of a one-atom chain as a share of its highest one, for q = k a. */
export const chainRate = (q: number): number => Math.abs(Math.sin(q / 2));
const link = (x1: number, x2: number, y: number): string => coil(x1, x2, y, 3, 4);
const chain: Picture = {
  entries: ["atom-chain-frequency", "atom-chain-sound-speed"], title: "The shorter the wave, the faster the swing, up to a limit", w: 360, h: 240, still: 0.25, loop: 4,
  alt: "Two rows of equal atoms joined by springs. In the upper row a long wave runs along. In the lower row neighbours move against each other, twice as often. Below, the frequency against the wave number is a curve that starts along a straight dashed line and bends over to a level top. Points 1 and 2 on it belong to the two rows.",
  caption: "Row 1 carries a wave six atoms long. In row 2 neighbours move against each other: no wave can be shorter and none swings faster, here twice as fast as row 1. For very long waves the curve follows the dashed line ω = vk, and its slope is the speed of sound v. All atoms and springs are alike, and only neighbours are joined. The movements are enlarged.",
  draw(t) {
    const d = 43, A = 6, x = 78, y = 214, W = 236, H = 92, gx = (q: number): number => x + (W * q) / Math.PI;
    const row = (y0: number, q: number, w: number): string => { const X = range(0, 7, 7).map((i) => 38 + d * i + A * Math.cos(q * i - w)); return X.map((u, i) => line(38 + d * i, y0 + 11, 38 + d * i, y0 + 17, "pp-thin") + (i ? link(X[i - 1]! + 8, u - 8, y0) : "") + dot(u, y0, 8, "pp-block")).join(""); };
    return text(10, 27, "1") + row(22, CHAIN.slow, (TAU * t) / 4) + text(10, 75, "2") + row(70, CHAIN.fast, (TAU * t) / 2) + axes(x, y, 274, 114, sym("k"), sym("ω")) + path(range(0, Math.PI, 60).map((q): Pt => [gx(q), y - H * chainRate(q)]), "pp-a") + line(x, y, gx(2.2), y - H * 1.1, "pp-b pp-dash") + text(gx(2) - 14, y - H - 4, `${sym("v")}${sym("k")}`, "end", "pp-on")
      + [CHAIN.slow, CHAIN.fast].map((q, i) => dot(gx(q), y - H * chainRate(q), 5, "pp-a pp-full") + text(gx(q) + (i ? 0 : 10), y - H * chainRate(q) + (i ? 21 : 14), String(i + 1), "middle", "pp-on")).join("") + line(gx(Math.PI), y, gx(Math.PI), y + 5, "pp-line") + text(gx(Math.PI) - 14, y + 20, `π/${sym("a")}`) + line(x - 4, y - H, x, y - H, "pp-line") + text(x - 9, y - H + 5, `√(4${sym("c", "1")}/${sym("M")})`, "end");
  },
};
/** A chain of two kinds of atoms. With this ratio of the masses the two swings at k a = π/2 are in the ratio 3 : 1. */
export const DUO = { M1: 3.25, M2: 1, q: Math.PI / 2 };
/** ω² for spring 1, on the optical (+1) and the acoustic (−1) branch. */
export const duoSquare = (q: number, sign: number, { M1, M2 } = DUO): number => { const m = 1 / M1 + 1 / M2; return m + sign * Math.sqrt(m * m - (4 / (M1 * M2)) * Math.sin(q / 2) ** 2); };
/** Swing of the first kind of atom for a swing 1 of the second kind. */
export const duoShare = (q: number, sign: number): number => (2 * Math.cos(q / 2)) / (2 - DUO.M1 * duoSquare(q, sign));
const duo: Picture = {
  entries: ["two-atom-chain-optical", "two-atom-chain-acoustic"], title: "Two kinds of atoms, two ways to swing", w: 360, h: 240, still: 0.05, loop: 6,
  alt: "Two rows of large and small atoms that take turns, joined by springs. In the upper row neighbours move against each other, fast. In the lower row they move together, slowly. Below, frequency against wave number has two branches with a shaded range between them. Points 1 and 2 belong to the rows.",
  caption: "In row 1, the optical vibration, the large and the small atoms move against each other. In row 2, the acoustic one, neighbours move together, as in sound. Both waves have the same length, 4a, but the first swings three times as fast. In the shaded range no wave can run along the chain. The large atoms have 3.25 times the mass of the small ones, all springs are alike, and the movements are enlarged.",
  draw(t) {
    const d = 41, x = 60, y = 214, W = 250, H = 62, gx = (q: number): number => x + (W * q) / Math.PI, gy = (w2: number): number => y - H * Math.sqrt(w2), edge = [2 / DUO.M1, 2 / DUO.M2];
    const row = (y0: number, sign: number, w: number): string => {
      const s = duoShare(DUO.q, sign), A = 8 / Math.max(1, Math.abs(s)), r = (i: number): number => (i % 2 ? 6 : 10), X = range(0, 7, 7).map((i) => 38 + d * i + A * (i % 2 ? 1 : s) * Math.cos((DUO.q * i) / 2 - w));
      return X.map((u, i) => line(38 + d * i, y0 + 12, 38 + d * i, y0 + 18, "pp-thin") + (i ? link(X[i - 1]! + r(i - 1), u - r(i), y0) : "") + dot(u, y0, r(i), i % 2 ? "pp-b pp-full" : "pp-block")).join("");
    };
    const curve = (sign: number, cls: string): string => path(range(0, Math.PI, 60).map((q): Pt => [gx(q), gy(Math.max(0, duoSquare(q, sign)))]), cls);
    return text(10, 25, "1") + row(20, 1, (TAU * t) / 2) + text(10, 71, "2") + row(66, -1, (TAU * t) / 6) + area([[x, gy(edge[0]!)], [gx(Math.PI), gy(edge[0]!)], [gx(Math.PI), gy(edge[1]!)], [x, gy(edge[1]!)]], "pp-area-b") + axes(x, y, 290, 116, sym("k"), sym("ω")) + curve(1, "pp-a") + curve(-1, "pp-c") + small(x + 60, gy(1) + 4, "no waves")
      + dot(gx(DUO.q), gy(duoSquare(DUO.q, 1)), 5, "pp-a pp-full") + text(gx(DUO.q), gy(duoSquare(DUO.q, 1)) + 20, "1", "middle", "pp-on") + dot(gx(DUO.q), gy(duoSquare(DUO.q, -1)), 5, "pp-c pp-full") + text(gx(DUO.q), gy(duoSquare(DUO.q, -1)) + 20, "2", "middle", "pp-on") + small(gx(Math.PI) - 4, gy(edge[1]!) - 9, "optical", "end") + small(gx(Math.PI) - 4, gy(edge[0]!) + 18, "acoustic", "end") + line(gx(Math.PI), y, gx(Math.PI), y + 5, "pp-line") + text(gx(Math.PI) - 14, y + 20, `π/${sym("a")}`);
  },
};
/** Debye's heat capacity as a share of 3 N k_B, for u = T/Θ, and its cold limit. */
export const debye = (u: number): number => 3 * u ** 3 * integral((x) => (x ** 4 * Math.exp(-x)) / (1 - Math.exp(-x)) ** 2, 0, Math.min(1 / u, 60), 500);
export const cube = (u: number): number => ((4 * Math.PI ** 4) / 5) * u ** 3;
const debyeCurve: Picture = {
  entries: ["debye-heat-capacity", "debye-heat-capacity-low-temperature"], title: "From the third power to a level line", w: 360, h: 222, still: 0,
  alt: "The heat capacity of a crystal against temperature. It starts almost level, rises steeply and flattens towards 3 N k B. A dashed curve for the third power of the temperature runs along it at first, then shoots up away from it. The Debye temperature is marked, where the curve has nearly reached its limit.",
  caption: "In the cold the heat capacity grows with the third power of the temperature, the dashed curve. This rule is good to a few per cent up to about a tenth of the Debye temperature Θ. Further up, more and more of the vibrations already take their full share, and the curve levels off at 3Nk_B. At Θ it has reached 95 % of that. Only vibrations count here, not free electrons.",
  draw() {
    const x = 60, y = 184, u = 236, H = 136, at = (f: (v: number) => number) => (v: number): Pt => [x + u * v, y - H * f(v)];
    return axes(x, y, 292, 172, sym("T"), sym("C", "V")) + line(x, y - H, 344, y - H, "pp-line pp-dots") + text(x - 6, y - H + 5, `3${sym("N")}${sym("k", "B")}`, "end") + path([[x, y], ...range(0.01, 1.18, 90).map(at(debye))], "pp-a") + path(range(0, Math.cbrt(1.14 / cube(1)), 40).map(at(cube)), "pp-b pp-dash") + text(x + 0.2 * u - 10, y - H * 0.72, `~ ${sym("T")}³`, "end", "pp-on")
      + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 20, sym("Θ")) + line(x + 0.1 * u, y, x + 0.1 * u, y + 5, "pp-line") + text(x + 0.1 * u, y + 20, `0.1 ${sym("Θ")}`) + dot(x + u, y - H * debye(1), 5, "pp-a pp-full") + text(x + u, y - H * debye(1) + 23, "95 %");
  },
};
/** Heat capacity of one vibration as a share of k_B, for x = ħω/(k_B T). */
export const wake = (x: number): number => (x < 1e-6 ? 1 : (x * x * Math.exp(-x)) / (1 - Math.exp(-x)) ** 2);
export const COLD_WARM = [0.15, 1]; // T/Θ
const awake: Picture = {
  entries: ["debye-frequency", "debye-temperature", "debye-heat-capacity"], title: "Which vibrations take part?", w: 360, h: 224, still: 0,
  alt: "Two graphs of the number of vibrations against frequency, which grows with the square of the frequency and ends sharply at the Debye frequency. In the cold crystal only a small part near the slow end is shaded. In the warm crystal nearly all is shaded.",
  caption: "The outline counts the vibrations of a crystal in Debye's model: there are more fast ones than slow ones, and none above the Debye frequency ω_D. The shaded part shows how much of its full share of heat each kind takes up. Left, at 0.15 of the Debye temperature Θ, only slow vibrations join in, 21 % of the full heat capacity in all. Right, at Θ, where k_B T equals ħω_D, it is 95 %.",
  draw() {
    return COLD_WARM.map((T, i) => {
      const x = 26 + i * 174, y = 164, W = 118, H = 122, at = (f: (u: number) => number): Pt[] => range(0, 1, 60).map((u): Pt => [x + W * u, y - H * u * u * f(u)]);
      return axes(x, y, 148, 146, sym("ω"), "") + area([...at((u) => wake(u / T)), [x + W, y]]) + path([...at(() => 1), [x + W, y]], "pp-line") + path(at((u) => wake(u / T)), "pp-a") + text(x + W, y + 20, sym("ω", "D")) + small(x + 6, 14, "vibrations", "start") + text(x + W / 2, y + 48, `${sym("T")} = ${i ? "" : "0.15 "}${sym("Θ")}`);
    }).join("");
  },
};

// ---------- bands ----------
const bloch: Picture = {
  entries: ["band-group-velocity"], title: "Pushed one way, yet swinging to and fro", w: 360, h: 240, still: 5.4, loop: 8,
  alt: "Above, the energy of an electron in a band against its wave number k, a valley with rounded tops at both sides. Below it the velocity, which is the slope of the energy curve. A point moves steadily to the right on both. At the bottom an electron in a crystal swings to and fro, although the force on it always points to the right.",
  caption: "A steady force F makes the wave number k grow evenly. The velocity v is the slope of the energy curve. In the simplest band, the cosine drawn here, it is nothing at the bottom, largest halfway up, and nothing again at the top. Past the edge π/a the electron is in the same state as at −π/a, so everything repeats, and it swings to and fro. In ordinary crystals collisions put an end to this long before one swing is over.",
  draw(t) {
    const cx = 192, W = 124, q = -Math.PI + (TAU * t) / 8, X = (k: number): number => cx + (W * k) / Math.PI, E = (k: number): number => 54 - 34 * -Math.cos(k), V = (k: number): number => 144 - 30 * Math.sin(k), m = (-34 * Math.sin(q) * Math.PI) / W, L = 30 / Math.hypot(1, m), ks = range(-Math.PI, Math.PI, 80), e = cx - 62 * Math.cos(q);
    return line(X(-Math.PI), 10, X(-Math.PI), 180, "pp-thin pp-dash") + line(X(Math.PI), 10, X(Math.PI), 180, "pp-thin pp-dash") + arrow(X(-Math.PI) - 8, 144, X(Math.PI) + 30, 144, "pp-thin", 7) + text(X(Math.PI) + 26, 161, sym("k")) + text(X(-Math.PI) - 14, 60, sym("E"), "end") + text(X(-Math.PI) - 14, 149, sym("v"), "end") + text(X(-Math.PI), 194, `−π/${sym("a")}`) + text(X(Math.PI), 194, `π/${sym("a")}`)
      + path(ks.map((k): Pt => [X(k), E(k)]), "pp-a") + path(ks.map((k): Pt => [X(k), V(k)]), "pp-c") + line(X(q) - L, E(q) - m * L, X(q) + L, E(q) + m * L, "pp-b") + line(X(q), E(q), X(q), V(q), "pp-thin pp-dots") + dot(X(q), E(q), 5, "pp-a pp-full") + dot(X(q), V(q), 5, "pp-c pp-full")
      + specks(range(0, 17, 17).map((i): Pt => [22 + i * 19, 222]), 2.2, "pp-thin") + arrow(e, 222, e + 36, 222, "pp-b", 8) + dot(e, 222, 7, "pp-nut") + line(e - 3.5, 222, e + 3.5, 222, "pp-line") + text(e + 46, 215, sym("F"), "middle", "pp-on");
  },
};
export const BENDS = [{ m: 1, label: "", push: 88 }, { m: 4, label: "4", push: 22 }, { m: -1, label: "−", push: -88 }]; // effective mass, and the acceleration for the same push
const bends: Picture = {
  entries: ["effective-mass"], title: "The sharper the bend, the lighter the electron", w: 360, h: 238, still: 0,
  alt: "Three curves of energy against wave number, each with an arrow for the acceleration under the same push to the right. A sharply bent valley gives a long arrow, a valley with a quarter of the bend an arrow a quarter as long. An arched top gives a long arrow in the opposite direction.",
  caption: "Each electron gets the same push to the right. How strongly the energy curve is bent decides how much it speeds up. In the labels, m stands for the effective mass in the first, sharply bent valley. In the wide valley the bend is a quarter as strong, so the effective mass is four times as large and the acceleration a quarter. At the top of a band the curve bends downwards, the effective mass is negative, and the electron speeds up against the push.",
  draw() {
    return line(170, 8, 170, 226, "pp-thin") + small(82, 14, "energy curve") + small(268, 14, "acceleration, same push") + BENDS.map(({ m, label, push }, i) => {
      const y = m > 0 ? 76 + i * 66 : 176, cx = 82, w = 44, my = [52, 120, 190][i]!, h = 48 / m;
      return line(cx - w - 16, y, cx + w + 16, y, "pp-thin") + path(range(-1, 1, 40).map((k): Pt => [cx + w * k, y - h * k * k]), "pp-a") + dot(cx, y, 4.5, "pp-b pp-full") + arrow(262, my, 262 + push, my, "pp-b") + dot(262, my, 6, "pp-nut") + line(259, my, 265, my, "pp-line") + text(262, my + 24, `${sym("m", "e")}* = ${label}${sym("m")}`);
    }).join("") + text(150, 80, sym("k"), "end");
  },
};
export const GAP = { V: 0.16 }; // V_g as a share of the free energy at the edge of the zone
/** The two energies near the edge at 1, for the wave number q in units of π/a. */
export const split = (q: number, sign: number): number => { const a = q * q, b = (2 - Math.abs(q)) ** 2; return (a + b) / 2 + sign * Math.sqrt(((a - b) / 2) ** 2 + GAP.V ** 2); };
const gap: Picture = {
  entries: ["nearly-free-electron-gap"], title: "A break where the wave fits the crystal", w: 360, h: 236, still: 0,
  alt: "The energy of an electron against its wave number. A dashed bowl is for free electrons. The solid curve follows it, but flattens and breaks off at the edges plus and minus pi over a, and goes on at a higher energy. The range between is shaded and marked as the gap, twice V g wide.",
  caption: "Free electrons would follow the dashed bowl. In a crystal with the distance a between its atoms, the curve breaks at k = π/a, where half a wavelength fits between two atoms. There the ions either lower or raise the energy by V_g, depending on whether the wave piles up at them or between them. No state has an energy in the shaded gap. The effect of the ions is taken as weak.",
  draw() {
    const cx = 176, y = 204, u = 100, H = 92, at = (q: number, e: number): Pt => [cx + u * q, y - H * e], lo = 1 - GAP.V, hi = 1 + GAP.V;
    return area([at(-1.6, lo), at(1.6, lo), at(1.6, hi), at(-1.6, hi)], "pp-area-b") + arrow(12, y, 352, y, "pp-thin", 7) + arrow(cx, y, cx, 10, "pp-thin", 7) + text(cx - 8, 20, sym("E"), "end") + text(346, y + 18, sym("k")) + [-1, 1].map((s) => line(cx + u * s, y + 5, cx + u * s, y - H * 1.7, "pp-thin pp-dash") + text(cx + u * s, y + 21, `${s < 0 ? "−" : ""}π/${sym("a")}`)).join("")
      + path(range(-1.42, 1.42, 80).map((q) => at(q, q * q)), "pp-line pp-dash") + path(range(-1, 1, 100).map((q) => at(q, split(q, -1))), "pp-a") + [-1, 1].map((s) => path(range(1, 1.42, 40).map((q) => at(s * q, split(q, 1))), "pp-a")).join("") + span(cx - 64, y - H * lo, cx - 64, y - H * hi, "") + text(cx - 54, y - H + 5, `${sym("E", "g")} = 2${sym("V", "g")}`, "start", "pp-on") + small(cx + 58, y - H + 5, "no states");
  },
};

// ---------- semiconductors ----------
export const DOPING = { kT: 0.02585, gap: 1.12, decades: 6 }; // eV: room temperature, the gap of silicon
/** Shift of the Fermi level that makes n 10^d times the density of the pure crystal. */
export const lift = (d: number): number => d * Math.LN10 * DOPING.kT;
const doping: Picture = {
  entries: ["semiconductor-mass-action", "intrinsic-carrier-density", "conduction-electron-density", "hole-density"], title: "More electrons, fewer holes", w: 360, h: 236, still: 1.7, loop: 8,
  alt: "Left, the gap between two bands with the Fermi level as a dashed line that moves up and down. Right, two arrows start from a line for the pure crystal. When the Fermi level rises, the arrow for the electrons n goes up and the one for the holes p goes down by the same length.",
  caption: "The scale on the right counts powers of ten. In the pure crystal there are as many conduction electrons as holes, n_i of each. Doping moves the Fermi level E_F. When it rises towards the upper band, n is multiplied and p divided by the same factor, so n times p stays the same. This holds as long as E_F stays well away from both bands. The numbers are for silicon at room temperature, with both bands treated as alike.",
  draw(t) {
    const d = DOPING.decades * Math.sin((TAU * t) / 8), mid = 112, k = 130, yc = mid - (k * DOPING.gap) / 2, yv = mid + (k * DOPING.gap) / 2, yF = mid - k * lift(d), u = 13, x = 236;
    return box(40, yc - 24, 110, 24, "pp-water") + line(40, yc, 150, yc, "pp-ground") + box(40, yv, 110, 24, "pp-water") + line(40, yv, 150, yv, "pp-ground") + text(34, yc + 5, sym("E", "c"), "end") + text(34, yv + 5, sym("E", "v"), "end") + line(40, mid, 150, mid, "pp-thin pp-dots") + line(40, yF, 150, yF, "pp-b pp-dash") + text(156, yF + 5, sym("E", "F"), "start", "pp-on")
      + line(x - 14, mid, 344, mid, "pp-line") + text(x - 18, mid + 5, sym("n", "i"), "end", "pp-on") + [-6, -4, -2, 2, 4, 6].map((i) => line(x + 76, mid - u * i, x + 82, mid - u * i, "pp-line") + text(x + 88, mid - u * i + 5, `10${i < 0 ? "⁻" : ""}${"⁰¹²³⁴⁵⁶"[Math.abs(i)]}`, "start", "pp-small")).join("") + line(x + 79, mid - 6 * u, x + 79, mid + 6 * u, "pp-line")
      + vector(x + 8, mid, 0, -u * d, "pp-a") + vector(x + 44, mid, 0, u * d, "pp-c") + dot(x + 8, mid, 3, "pp-a pp-full") + dot(x + 44, mid, 3, "pp-c pp-full") + text(x + 8, 222, sym("n")) + text(x + 44, 222, sym("p")) + small(95, 222, "bands and gap");
  },
};
export const DONOR = { eps: 11.7, m: 0.1, cell: 5.43, a0: 0.529, E1: (-13.606 * 0.1) / 11.7 ** 2, P: 45.59 }; // P in meV, phosphorus, accepted value; silicon with the source's rough mass; ångström and eV
export const donorRadius = (DONOR.eps / DONOR.m) * DONOR.a0;
const wide: Picture = {
  entries: ["donor-orbit-radius"], title: "One electron round thousands of cells", w: 360, h: 236, still: 0,
  alt: "A fine square grid, each square one unit cell of a silicon crystal. A circle around a donor atom in the middle is about 23 squares wide. Beside it, at the same scale, the orbit in a hydrogen atom is only a tiny dot.",
  caption: "Each small square is one unit cell of silicon, 5.4 Å wide, drawn to scale. The crystal weakens the pull of the donor atom 11.7 times, and the electron moves as if it had a tenth of its mass. So its lowest orbit has a radius of 62 Å, 117 times that of hydrogen. The ball of this radius holds about 6,000 cells, of which the drawing shows one flat slice. As the orbit covers so many cells, the crystal can be treated as an even material. These are rough values: a full calculation for phosphorus in silicon finds 18 Å. The electron has no sharp path: the circle marks its most likely distance.",
  sources: [{ ref: "smith-donors", where: "abstract, effective Bohr radius of 1.8 nm" }],
  draw() {
    const k = 98 / donorRadius, c = DONOR.cell * k, cx = 120, cy = 118, N = 13, L = N * c;
    let grid = "";
    for (let i = -N; i <= N; i++) grid += `M${n(cx + i * c)} ${n(cy - L)}V${n(cy + L)}M${n(cx - L)} ${n(cy + i * c)}H${n(cx + L)}`;
    const e: Pt = [cx + 98 * Math.cos(2.3), cy - 98 * Math.sin(2.3)];
    return `<path d="${grid}" class="pp-thin"/>` + dot(cx, cy, 98, "pp-a") + arrow(cx, cy, cx + 98 * Math.cos(0.6), cy - 98 * Math.sin(0.6), "pp-b") + text(cx + 34, cy - 46, sym("r", "Bohr"), "middle", "pp-on") + dot(cx, cy, 8, "pp-nut") + text(cx, cy + 5, "+") + dot(...e, 6, "pp-nut") + line(e[0] - 3, e[1], e[0] + 3, e[1], "pp-line") + text(cx, cy + 27, "donor", "middle", "pp-on")
      + text(240, 40, "62 Å", "start") + small(240, 58, "in the crystal", "start") + dot(248, 130, Math.max(DONOR.a0 * k, 0.8), "pp-a pp-full") + arrow(276, 130, 254, 130, "pp-line", 7) + text(282, 135, "0.53 Å", "start") + small(240, 156, "hydrogen,", "start") + small(240, 172, "same scale", "start");
  },
};
const shallow: Picture = {
  entries: ["donor-energy-levels"], title: "A level just below the band", w: 360, h: 232, still: 0,
  alt: "Left, the band gap of silicon to scale, with the donor level, a dashed line, so close below the upper band that the two touch. Right, the same place enlarged: levels n = 1, 2 and 3, 10 millielectronvolts and less below the band, beside an arrow for the thermal energy at room temperature, which is two and a half times as long. Far below them, a line marks the measured level of phosphorus, 46 millielectronvolts below the band.",
  caption: "Left, the gap of silicon is drawn to scale, and the donor level all but touches the upper band. Right, the same place is enlarged about 25 times. The levels follow 1/n², as in hydrogen, but the lowest is only 10 meV deep. That uses rough values for silicon: an effective mass of 0.1 electron masses and ε_r = 11.7. The accepted value for a phosphorus atom, which rests on measurement, is 46 meV, so the simple model shows only that the level is shallow. Both are small beside the gap, and not far from the thermal energy k_B T at room temperature.",
  sources: [{ ref: "smith-donors", where: "introduction and Table II, 45.59 meV for phosphorus in silicon" }],
  draw() {
    const yc = 44, k = 140, K = 3.4, y = (N: number): number => yc - (DONOR.E1 * 1000 * K) / (N * N), x = 190;
    return box(44, yc - 26, 90, 26, "pp-water") + line(44, yc, 134, yc, "pp-thin") + box(44, yc + k * DOPING.gap, 90, 24, "pp-water") + line(44, yc + k * DOPING.gap, 134, yc + k * DOPING.gap, "pp-ground") + line(44, yc - DONOR.E1 * k, 134, yc - DONOR.E1 * k, "pp-b pp-dash") + text(38, yc + 5, sym("E", "c"), "end") + text(38, yc + k * DOPING.gap + 5, sym("E", "v"), "end") + span(90, yc + k * DOPING.gap, 90, yc, "") + text(98, 130, "1.12 eV", "start")
      + line(134, yc, x, yc, "pp-thin pp-dots") + line(134, yc - DONOR.E1 * k, x, y(1), "pp-thin pp-dots") + box(x, yc - 26, 160, 26, "pp-water") + line(x, yc, 350, yc, "pp-ground") + [1, 2, 3].map((N) => line(x, y(N), x + 66, y(N), "pp-b pp-dash")).join("") + text(x + 72, y(1) + 5, `${sym("n")} = 1`, "start") + text(x + 72, y(2) + 9, `${sym("n")} = 2, 3`, "start") + small(x, y(1) + 18, "−10 meV", "start") + line(x, yc + DONOR.P * K, 350, yc + DONOR.P * K, "pp-a pp-dash") + small(x, yc + DONOR.P * K + 18, "phosphorus: −46 meV", "start") + arrow(334, yc, 334, yc + DOPING.kT * 1000 * K, "pp-c") + text(326, yc + 66, kT, "end") + small(326, yc + 84, "26 meV", "end") + small(x + 80, yc - 9, "conduction band");
  },
};
export const JUNCTION = { nA: 3, nD: 1, dp: 34, dn: 102, share: 0.25 }; // three times as many acceptors; share of V_D on the p side
/** Voltage across the zone at u px from the border, as a share of V_D. */
export const across = (u: number): number => { const { nA, nD, dp, dn } = JUNCTION, all = nA * dp * dp + nD * dn * dn, v = Math.max(-dp, Math.min(dn, u)); return v < 0 ? (nA * (v + dp) ** 2) / all : 1 - (nD * (dn - v) ** 2) / all; };
const junction: Picture = {
  entries: ["depletion-width-n-side", "built-in-voltage"], title: "The zone where nothing moves", w: 360, h: 240, still: 0,
  alt: "A block, p-type on the left and n-type on the right. Around the border is a zone without moving charges, with minus signs on the left and as many plus signs on the right. It reaches three times as far into the n-type side, which has a third of the doping. Below, the voltage rises across the zone in a smooth step of height V D.",
  caption: "Near the border, electrons (dots) and holes (rings) have met and cancelled. The charged atoms they leave behind cannot move. In this model there are equally many of both signs, so with a third of the doping the zone reaches three times as far: d_n is three times d_p. Their charges make the voltage rise by V_D, which stops the flow. The doping changes suddenly at the border, and no outside voltage is applied.",
  draw() {
    const x = 128, { dp, dn } = JUNCTION, y1 = 24, H = 72, L = 10, R = 350, base = 222, h = 68;
    let s = box(L, y1, x - L, H, "pp-glass") + box(L, y1, R - L, H, "pp-frame") + line(x, y1 - 6, x, base, "pp-line") + line(x - dp, y1, x - dp, base, "pp-thin pp-dash") + line(x + dn, y1, x + dn, base, "pp-thin pp-dash");
    const spots = (a: number, b: number, nx: number, ny: number, f: (u: number, v: number) => string): string => range(0, nx - 1, nx - 1).flatMap((i) => range(0, ny - 1, ny - 1).map((j) => f(a + ((b - a) * (i + 0.5)) / nx, y1 + (H * (j + 0.5)) / ny))).join("");
    // twelve charged atoms on each side of the border
    s += spots(x - dp, x, 3, 4, (u, v) => line(u - 3, v, u + 3, v, "pp-line")) + spots(x, x + dn, 6, 2, (u, v) => line(u - 4, v, u + 4, v, "pp-line") + line(u, v - 4, u, v + 4, "pp-line")) + spots(L, x - dp, 7, 4, (u, v) => dot(u + (hash(u + v) - 0.5) * 5, v + (hash(u * v) - 0.5) * 7, 3, "pp-b")) + spots(x + dn, R, 7, 2, (u, v) => dot(u + (hash(u + v) - 0.5) * 9, v + (hash(u * v) - 0.5) * 16, 3, "pp-a pp-full"));
    s += text(10, 16, `p-type: ${sym("n", "A")} = 3${sym("n", "D")}`, "start") + text(350, 16, `n-type: ${sym("n", "D")}`, "end") + span(x - dp, 110, x, 110, "") + text(x - dp / 2, 131, sym("d", "p"), "middle", "pp-on") + span(x, 110, x + dn, 110, "") + text(x + dn / 2, 131, sym("d", "n"), "middle", "pp-on");
    return s + line(L, base, R, base, "pp-thin") + path(range(L - x, R - x, 120).map((u): Pt => [x + u, base - h * across(u)]), "pp-a") + span(284, base, 284, base - h, "") + text(294, base - h / 2 + 5, sym("V", "D"), "start") + small(L, base - 10, "voltage", "start");
  },
};

// ---------- superconductors and thin layers ----------
export const FLUXES = [4, 4.5, 5];
const flux: Picture = {
  entries: ["magnetic-flux-quantum"], title: "Only a whole number of waves closes the ring", w: 360, h: 196, still: 0,
  alt: "Three superconducting rings, each with a wave drawn round it. With 4 flux quanta exactly four waves fit, and with 5 exactly five, and the line closes. In the middle one, with four and a half, the ends of the wave do not meet. That place is circled.",
  caption: "All pairs of electrons in the ring share one wave. Each flux quantum Φ₀ of magnetic flux through the ring puts one more wavelength around it. The wave must join up with itself, so only whole numbers of Φ₀ are possible. Four and a half, as in the middle, would leave a break. The ring must be thick enough for the middle of its material, along the dashed circle, to be free of field and current.",
  draw() {
    return FLUXES.map((k, i) => {
      const cx = 62 + i * 118, cy = 74, R = 40, whole = Number.isInteger(k), pts = range(0, TAU, 160).map((a): Pt => { const r = R + 9 * Math.cos(k * a); return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; });
      return dot(cx, cy, R + 14, "pp-thin") + dot(cx, cy, R - 14, "pp-thin") + dot(cx, cy, R, "pp-thin pp-dash") + path(pts, whole ? "pp-a" : "pp-b") + (whole ? "" : dot(cx, cy - R, 14, "pp-line pp-dots")) + text(cx, cy + 5, sym("Φ")) + text(cx, 156, `${whole ? k : "4½"} ${sym("Φ", "0")}`) + text(cx, 178, whole ? "closes" : "does not close", "middle", "pp-small");
    }).join("");
  },
};
/** The largest current through both weak points, as a share of 2 J_c, for a flux in units of Φ₀. */
export const squidTop = (f: number): number => Math.abs(Math.cos(Math.PI * f));
const squid: Picture = {
  entries: ["squid-current", "magnetic-flux-quantum"], title: "Counting flux quanta with a ring", w: 360, h: 196, still: 0.5, loop: 6,
  alt: "Left, a ring with two weak points marked by crosses. A current comes in from the left, splits and leaves on the right. Right, a graph of the largest current against the flux through the ring: a row of arches that touch zero at a half, one and a half and so on. A point runs along it, and the arrows for the current grow and shrink with it.",
  caption: "The current splits, passes the two weak points (crosses) and joins again. The magnetic flux Φ through the ring shifts the waves of the two halves against each other. The graph shows the largest current the ring can carry without resistance. It is back at its full value 2J_c each time the flux has grown by one flux quantum Φ₀, and zero halfway between. Because of the weak points, the flux through this ring is not held to whole numbers of Φ₀ and can take any value. The two weak points are alike.",
  draw(t) {
    const f = t / 3, I = squidTop(f), cx = 76, cy = 98, R = 32, x = 196, y = 160, u = 64, H = 108, cross = (q: number): string => line(cx - 5, q - 5, cx + 5, q + 5, "pp-b") + line(cx - 5, q + 5, cx + 5, q - 5, "pp-b");
    return line(8, cy, cx - R, cy, "pp-ground") + line(cx + R, cy, 144, cy, "pp-ground") + dot(cx, cy, R, "pp-ground") + cross(cy - R) + cross(cy + R) + text(cx, cy + 5, sym("Φ")) + vector(8, cy - 14, 34 * I, 0, "pp-a") + vector(110, cy - 14, 34 * I, 0, "pp-a") + text(24, cy - 26, sym("I"))
      + axes(x, y, 158, 136, "", "") + text(350, y - 8, sym("Φ")) + small(x + 10, 26, "largest current", "start") + line(x, y - H, 344, y - H, "pp-thin pp-dash") + text(x - 6, y - H + 5, `2${sym("J", "c")}`, "end") + path(range(0, 2.1, 210).map((v): Pt => [x + u * v, y - H * squidTop(v)]), "pp-a") + [1, 2].map((k) => line(x + u * k, y, x + u * k, y + 5, "pp-line") + text(x + u * k - (k > 1 ? 6 : 0), y + 21, k > 1 ? `2${sym("Φ", "0")}` : sym("Φ", "0"))).join("") + dot(x + u * f, y - H * I, 5.5, "pp-b pp-full");
  },
};
export const LAYER = { from: 0.3, to: 1.15 }; // magnetic field, in units of the one that fits all electrons into one level
/** Hall resistance in units of h/e²: a level that is less than half full does not count, one more than half full counts as full. */
export const hallStep = (b: number): number => 1 / Math.max(1, Math.round(1 / b));
/** How full the levels are, each as a share of all electrons. */
export const levels = (b: number): number[] => range(0, 5, 5).map((i) => Math.max(0, Math.min(b, 1 - i * b)));
const steps: Picture = {
  entries: ["quantum-hall-resistance"], title: "Resistance in steps", w: 360, h: 240, still: 1.36, loop: 8,
  alt: "Left, energy levels as bars. When the magnetic field grows, the levels move apart and become longer, so that fewer of them are filled. Right, the Hall resistance against the field goes up in flat steps at one third, one half and one times h over e squared. A dashed line shows the straight rise without steps.",
  caption: "In a magnetic field, electrons in a thin layer can only have the energies of the Landau levels, on the left. A stronger field moves the levels apart and gives each more room, so the same electrons fill fewer of them. With p levels full, the resistance is h/e² divided by p. In a very cold sample it keeps that value over a range of fields. How wide each step is depends on the sample: here it ends when a level is half full.",
  draw(t) {
    const b = sway(LAYER.from, LAYER.to, t, 8), x0 = 26, yb = 196, W = 104, x = 200, y = 196, u = 118, H = 142, top = 22, jumps = [2 / 5, 2 / 3], full = levels(b), stairs: Pt[] = [];
    let at = 2 / 7;
    for (const j of [...jumps, 1.2]) { const r = hallStep((at + j) / 2); stairs.push([x + u * at, y - H * r], [x + u * j, y - H * r]); at = j; }
    let s = arrow(x0 - 8, yb, x0 - 8, 14, "pp-thin", 7) + text(x0 - 14, 26, sym("E"), "end");
    full.forEach((f, i) => { const e = yb - 118 * b * (i + 0.5); if (e > top + 6) s += box(x0, e - 5, W * b, 10, "pp-frame") + (f > 0.004 ? box(x0, e - 5, W * f, 10, "pp-a pp-full") : ""); });
    return s + small(74, 218, "levels and how") + small(74, 233, "full they are") + axes(x, y, 152, 180, sym("B"), "") + text(x - 6, 26, sym("ρ", "xy"), "end") + line(x, y, x + u * 1.15, y - H * 1.15, "pp-thin pp-dash") + [1, 2, 3].map((p) => line(x - 4, y - H / p, x, y - H / p, "pp-line") + text(x - 7, y - H / p + 5, p > 1 ? `${p === 2 ? "½" : "⅓"}` : `${sym("h")}/${sym("e")}²`, "end")).join("") + path(stairs, "pp-a") + dot(x + u * b, y - H * hallStep(b), 5.5, "pp-b pp-full");
  },
};

// ---------- magnets ----------
export const MAGNETS = { C: 1, TC: 1 };
const curie: Picture = {
  entries: ["curie-law", "curie-weiss-law"], title: "Two kinds of magnetic materials as they cool", w: 360, h: 222, still: 0,
  alt: "Left, the susceptibility chi against temperature for two materials. One rises towards absolute zero, the other shoots up already at its Curie temperature. Right, one over chi for the same two is a pair of parallel straight lines, one towards zero and one towards the Curie temperature.",
  caption: "Left: both materials answer more strongly to a magnetic field when they are colder. In the first (solid) the atomic magnets do not act on each other. In the second (dashed) they help each other, and χ grows without limit already at the Curie temperature T_C. Right: one divided by χ gives straight lines, and the dashed one points at T_C. That is how T_C can be read off. The dashed rule holds only above T_C. Both have the same Curie constant here, and the field is weak.",
  draw() {
    const y = 180, u = 33, H = 34, panel = (x: number, up: string, f: (T: number) => number, from: [number, number]): string => axes(x, y, 146, 166, sym("T"), up) + path(range(from[0], 4, 80).map((T): Pt => [x + u * T, y - H * f(T)]), "pp-a") + path(range(MAGNETS.TC + from[1], 4, 80).map((T): Pt => [x + u * T, y - H * f(T - MAGNETS.TC)]), "pp-b pp-dash") + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 21, sym("T", "C"));
    const top = 1 / 4.1;
    return panel(30, sym("χ"), (T) => MAGNETS.C / T, [top, top]) + line(30 + u, y, 30 + u, y - 140, "pp-thin pp-dots") + panel(208, `1/${sym("χ")}`, (T) => T / MAGNETS.C, [0, 0]) + small(222, 72, "on their own", "start") + small(290, 150, "help each", "start") + small(290, 166, "other", "start");
  },
};
/** Average spin without a field, for u = T/T_c: the solution of m = tanh(m/u). */
export const magnetised = (u: number): number => (u >= 1 ? 0 : bisect((m) => Math.tanh(m / u) - m, 1e-6 + (1 - u) * 0.5, 1));
const order = range(0, 99, 99).sort((a, b) => hash(a) - hash(b)); // the order in which the spins turn over
const ordering: Picture = {
  entries: ["mean-field-magnetisation", "mean-field-critical-temperature"], title: "Spins that agree by themselves", w: 360, h: 226, still: 2.3, loop: 8,
  alt: "Left, a hundred small arrows that point up or down. When it is cold, almost all point up. As it warms, more and more point down, until half do. Right, the average spin m against temperature starts at 1, falls ever more steeply and reaches zero at the critical temperature.",
  caption: "Each arrow is a spin that wants to agree with its neighbours. Below the critical temperature T_c most point the same way without any outside field, here up, though down is just as possible. Heat turns more and more of them over. At T_c the order is gone, and the average spin m is zero. In this model each spin feels only the average of its neighbours. The numbers of arrows follow the curve, but where they stand is chosen at random.",
  draw(t) {
    const T = sway(0.3, 1.25, t, 8), m = magnetised(T), down = Math.round((100 * (1 - m)) / 2), low = new Set(order.slice(0, down)), x = 200, y = 172, u = 104, H = 132;
    const glyph = (up: boolean): string => range(0, 99, 99).filter((i) => low.has(i) !== up).map((i) => { const X = 20 + 14 * (i % 10), Y = 40 + 14 * Math.floor(i / 10), s = up ? 1 : -1; return `M${X} ${Y + 5 * s}v${-10 * s}m-3 ${4 * s}l3 ${-4 * s}l3 ${4 * s}`; }).join("");
    return `<path d="${glyph(true)}" class="pp-ring"/>` + (down ? `<path d="${glyph(false)}" class="pp-b"/>` : "") + text(83, 198, `${100 - down} up, ${down} down`) + axes(x, y, 150, 158, sym("T"), sym("m")) + text(x - 7, y - H + 5, "1", "end") + line(x - 4, y - H, x, y - H, "pp-line") + path([[x, y - H], ...range(0.05, 0.97, 60).map((v): Pt => [x + u * v, y - H * magnetised(v)]), ...range(0.972, 1, 14).map((v): Pt => [x + u * v, y - H * magnetised(v)]), [x + u * 1.3, y]], "pp-a") + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 21, sym("T", "c")) + dot(x + u * T, y - H * m, 5.5, "pp-b pp-full");
  },
};

// ---------- atoms ----------
export const lande = (J: number, S: number, L: number): number => 1 + (J * (J + 1) + S * (S + 1) - L * (L + 1)) / (2 * J * (J + 1));
export const LEVELS = [{ J: 1.5, S: 0.5, L: 1, g: "4/3" }, { J: 0.5, S: 0.5, L: 1, g: "2/3" }, { J: 0.5, S: 0.5, L: 0, g: "2" }];
const zeeman: Picture = {
  entries: ["zeeman-energy-weak-field", "lande-g-factor"], title: "One field, three different fans", w: 360, h: 226, still: 0,
  alt: "Three levels of hydrogen, each spreading out into evenly spaced lines as the magnetic field grows from left to right. The first splits into four lines, the second into two that stay close together, and the third into two that are three times as far apart.",
  caption: "Each level splits into 2J + 1 lines, and in a weak field they move apart in step with the field B. How far depends on the Landé factor g_J, which says how spin and orbit combine. The third level has only spin, so its factor is 2. In the first, spin and orbit point more or less the same way, in the second against each other. All three are to the same scale. Hydrogen has one electron, so J is the same as j.",
  draw() {
    const y = 90, k = 32, mark = (m: number): string => `${m > 0 ? "+" : "−"}${Math.abs(m) > 1 ? "3/2" : "½"}`;
    return text(8, 14, "energy", "start", "pp-small") + LEVELS.map(({ J, S, L, g }, i) => {
      const x = 12 + i * 118, w = 62, G = lande(J, S, L);
      return line(x, y, x + 14, y, "pp-ground") + line(x + 14, y, x + 14 + w, y, "pp-thin pp-dots") + range(-J, J, 2 * J).map((m) => line(x + 14, y, x + 14 + w, y - k * G * m, m > 0 ? "pp-a" : "pp-b pp-dash") + text(x + 18 + w, y - k * G * m + 5, mark(m), "start", "pp-small")).join("") + arrow(x + 14, 168, x + 14 + w, 168, "pp-thin", 7) + text(x + 24 + w, 173, sym("B")) + text(x + 42, 194, `${sym("L")} = ${L}, ${sym("J")} = ${J > 1 ? "3/2" : "½"}`) + text(x + 42, 216, `${sym("g", "J")} = ${g}`);
    }).join("") + small(352, 14, `numbers: ${sym("m", "j")}`, "end");
  },
};
/** Shifts of the levels of hydrogen in units of E_n²/(m_e c²). */
export const FINE = {
  rel: (N: number, l: number): number => -((4 * N) / (l + 0.5) - 3) / 2,
  so: (N: number, l: number, j: number): number => (N * (j * (j + 1) - l * (l + 1) - 0.75)) / (l * (l + 0.5) * (l + 1)),
  darwin: (N: number): number => 2 * N, // α⁴ m_e c²/(2n³), with E_n = −α² m_e c²/(2n²)
  all: (N: number, j: number): number => -((4 * N) / (j + 0.5) - 3) / 2,
  unit: 13.6057 ** 2 / 16 / 510999 * 1e6, // µeV, for n = 2
};
const fine: Picture = {
  entries: ["fine-structure-shift-hydrogen", "relativistic-shift-hydrogen", "spin-orbit-shift-hydrogen", "darwin-shift-hydrogen"], title: "Three small shifts that add up", w: 360, h: 240, still: 0,
  alt: "Energy levels of hydrogen for n = 2. Left, the state 2s first drops far down because of relativity and then rises part of the way back. Right, 2p first drops a little and then splits in two. The lower of these ends at the same height as 2s.",
  caption: "All levels with n = 2 would have the same energy without these effects (dashed). Relativity lowers them, 2s most of all. Then the Darwin shift lifts 2s, and the coupling of spin and orbit splits 2p in two. In the end only the total angular momentum j counts: both levels with j = ½ meet at the same height. A still smaller effect, the Lamb shift, parts them slightly and is left out. The shifts are to scale among themselves, but tiny beside the energy of the level, −3.4 eV.",
  draw() {
    const y0 = 40, k = 25.5, y = (e: number): number => y0 - k * e, r0 = FINE.rel(2, 0), r1 = FINE.rel(2, 1), lo = FINE.all(2, 0.5), hi = FINE.all(2, 1.5);
    const lvl = (x: number, e: number, w = 36, cls = "pp-a"): string => line(x, y(e), x + w, y(e), cls), join = (x: number, a: number, b: number, w = 14): string => line(x, y(a), x + w, y(b), "pp-thin pp-dots");
    return line(8, y0, 352, y0, "pp-line pp-dash") + small(8, y0 - 8, `${sym("n")} = 2`, "start") + text(74, 20, "2s") + text(214, 20, "2p")
      + arrow(38, y0, 38, y(r0) - 2, "pp-b") + lvl(20, r0) + join(56, r0, r0, 22) + arrow(94, y(r0), 94, y(lo) + 2, "pp-c") + lvl(78, lo) + small(38, y(r0) + 18, "relativity") + small(100, y(r0) + 18, "Darwin", "start")
      + arrow(188, y0, 188, y(r1) - 2, "pp-b") + lvl(170, r1) + join(206, r1, hi, 26) + join(206, r1, lo, 26) + lvl(232, hi) + lvl(232, lo) + small(176, y(r1) + 18, "relativity") + small(250, y(lo) + 24, "spin and orbit") + line(114, y(lo), 232, y(lo), "pp-thin pp-dash") + text(274, y(hi) + 5, `${sym("j")} = 3/2`, "start", "pp-on") + text(274, y(lo) + 5, `${sym("j")} = ½`, "start", "pp-on") + span(332, y(lo), 332, y(hi), "") + small(326, y((lo + hi) / 2) + 5, "45 µeV", "end") + text(96, y(lo) - 8, `${sym("j")} = ½`);
  },
};

// ---------- quantum mechanics ----------
export const BUMP = { w: 0.2, at: [0.4, 0] }; // width and left end, as shares of the box
/** First-order shift, as a share of the height of the bump, in the lowest state of a box: the average over 2 sin²(πu). */
export const shift = (a: number, w = BUMP.w): number => w - (Math.sin(TAU * (a + w)) - Math.sin(TAU * a)) / TAU;
const bump: Picture = {
  entries: ["perturbation-first-order"], title: "A disturbance counts where the particle is", w: 360, h: 230, still: 0,
  alt: "Two boxes with the same humped curve for the probability of finding the particle. Left, a small bump in the potential sits in the middle, right, it sits at the wall. The shaded part of the curve above the bump is eight times as large on the left, and so is the shift of the energy level drawn below.",
  caption: "The curve is |ψ|² for the lowest state of a particle between two walls. A small extra potential V, the brown block (drawn under the floor to keep the curve clear), is added in a narrow strip. The level rises by V times the shaded share of |ψ|². In the middle, where the particle is likely to be, the shift E₁ is about eight times as large as at the wall. This holds as long as V is small.",
  draw() {
    return BUMP.at.map((a, i) => {
      const x = 34 + i * 176, W = 124, y = 116, H = 84, at = (u: number): Pt => [x + W * u, y - H * Math.sin(Math.PI * u) ** 2], e = 214, up = 100 * shift(a);
      return line(x, 14, x, y, "pp-ground") + line(x + W, 14, x + W, y, "pp-ground") + line(x, y, x + W, y, "pp-line") + area([[x + W * a, y], ...range(a, a + BUMP.w, 20).map(at), [x + W * (a + BUMP.w), y]]) + path(range(0, 1, 60).map(at), "pp-a") + box(x + W * a, y, W * BUMP.w, 14, "pp-b pp-full") + text(x + W * (a + BUMP.w) + 8, y + 16, sym("V"), "start")
        + line(x, e, x + 88, e, "pp-line pp-dash") + line(x, e - up, x + 88, e - up, "pp-b") + (up > 20 ? arrow(x + 44, e, x + 44, e - up + 1, "pp-b", 8) : "") + text(x + 95, e - up / 2 + 5, sym("E", "1"), "start");
    }).join("") + text(28, 40, `|${sym("ψ")}|²`, "end");
  },
};
export const PACKET = { q0: 2.6 }; // the furthest point, in units of √(ħ/(mω))
const packet: Picture = {
  entries: ["ehrenfest-position", "ehrenfest-momentum"], title: "The average moves like a ball", w: 360, h: 232, still: 0.6, loop: 4,
  alt: "Above, a bell-shaped curve of probability slides from side to side without changing its shape. Below, an ordinary ball swings to and fro on the energy curve of the spring. The middle of the bell is always right above the ball. Arrows at the ball show its momentum, and the force that points back to the middle.",
  caption: "Above is where a quantum particle on an ideal spring may be found, in a special state that keeps its shape. It has no exact position, but the average moves exactly like an ordinary ball on the same spring, shown below on the energy curve of the spring. The average momentum p (solid arrow) sets how fast the average position changes, and the average force F (dashed arrow) sets how fast p changes. In other potentials the averages follow a ball's path only while the bell is narrow.",
  draw(t) {
    const cx = 180, k = 39, a = (TAU * t) / 4, q = PACKET.q0 * Math.cos(a), X = cx + k * q, y = 92, H = 74, yb = 212, bowl = (u: number): number => yb - 8 * u * u, r = 8;
    return area([[4, y], ...range(4, 356, 176).map((x): Pt => [x, y - H * Math.exp(-(((x - X) / k) ** 2))]), [356, y]]) + path(range(4, 356, 176).map((x): Pt => [x, y - H * Math.exp(-(((x - X) / k) ** 2))]), "pp-a") + line(4, y, 356, y, "pp-line") + text(8, 22, `|${sym("ψ")}|²`, "start", "pp-on") + line(X, y - H, X, bowl(q) - 2 * r, "pp-thin pp-dash")
      + path(range(-3.7, 3.7, 60).map((u): Pt => [cx + k * u, bowl(u) + 1]), "pp-ground") + vector(X, bowl(q) - 25, -52 * Math.sin(a), 0, "pp-a", sym("p")) + vector(X, bowl(q) - r, -52 * Math.cos(a), 0, "pp-b pp-dash", sym("F")) + dot(X, bowl(q) - r, r, "pp-block") + line(cx, y, cx, y + 6, "pp-line");
  },
};
export const WELL = { z0: 4, wrong: 2 }; // k² + κ² = (z₀/a)², and a value of k a that does not fit
export const FITS = [bisect((z) => z * Math.tan(z) - Math.sqrt(WELL.z0 ** 2 - z * z), 0.1, 1.5), bisect((z) => z * Math.tan(z) - Math.sqrt(WELL.z0 ** 2 - z * z), Math.PI, 3.99)];
const well: Picture = {
  entries: ["finite-well-even-states", "schrodinger-equation-time-independent"], title: "Waves that join smoothly, and one that does not", w: 360, h: 232, still: 0,
  alt: "Two copies of a well with upright walls of limited height. Left, two waves swing inside the well and die away smoothly outside. Right, a wave with an energy in between has a sharp corner at each wall.",
  caption: "The thick line is the potential energy U of a well of width 2a, the dashed lines are energies E, and the curves are ψ. Inside the well the wave swings, and outside it dies away. Left, the two parts join without a corner. This happens only at certain energies, the two dashed lines, and these are the even states of this well. Right, the energy lies in between, and the two parts meet at a corner, which is not allowed. This well also has an odd state between the two, not drawn. The height of a wave above its line is not energy.",
  draw() {
    const a = 38, base = 206, U = 150, panel = (cx: number, zs: number[], cls: string): string => line(cx - 84, base - U, cx - a, base - U, "pp-ground") + line(cx - a, base - U, cx - a, base, "pp-ground") + line(cx - a, base, cx + a, base, "pp-ground") + line(cx + a, base, cx + a, base - U, "pp-ground") + line(cx + a, base - U, cx + 84, base - U, "pp-ground") + zs.map((z) => {
      const y = base - U * (z / WELL.z0) ** 2, K = Math.sqrt(WELL.z0 ** 2 - z * z), f = (u: number): number => (Math.abs(u) < 1 ? Math.cos(z * u) : Math.cos(z) * Math.exp(-K * (Math.abs(u) - 1)));
      return line(cx - 84, y, cx + 84, y, "pp-thin pp-dash") + path(range(-84, 84, 168).map((x): Pt => [cx + x, y - 26 * f(x / a)]), cls);
    }).join("");
    const zy = base - U * (WELL.wrong / WELL.z0) ** 2 - 26 * Math.cos(WELL.wrong);
    return panel(92, FITS, "pp-a") + panel(268, [WELL.wrong], "pp-b") + dot(268 - a, zy, 10, "pp-line pp-dots") + dot(268 + a, zy, 10, "pp-line pp-dots") + small(314, zy + 26, "corner", "start") + text(92, 226, "fits") + text(268, 226, "does not fit") + span(92 - a, 24, 92, 24, "") + text(100, 29, sym("a"), "start");
  },
};

// Added 26 December 2026.
/** Free electrons in a field: energy from the bottom of the band to E_F, the width there, and the shift by μ_B B, all in the drawing's units. */
export const PAULI = { E: 124, w: 64, up: 15 };
export const statesAt = (E: number): number => PAULI.w * Math.sqrt(Math.max(0, E) / PAULI.E);
const twoHalves: Picture = {
  entries: ["pauli-paramagnetism"], title: "Only the top layer can turn round", w: 360, h: 240, still: 0,
  alt: "Two panels with electrons filled up to the same dashed level E F. Without a field the left and right halves are alike. In a field B the left half is lowered and the right half raised. A thin strip missing at the top of the right half has moved to the top of the left half.",
  caption: "The width of each half shows how many states there are at each energy: on the left for electrons whose magnetic moment points along the field, on the right for the others. The field B lowers the left half by μ_B B and raises the right half by as much. Both fill up to the same level E_F, so only the few electrons in the top strip change sides, and the metal is only weakly magnetic. The electrons are free and far below the Fermi temperature T_F, and the shift is drawn far too large.",
  draw() {
    const { E, up } = PAULI, y = 72, half = (cx: number, side: number, d: number, top = y): string => {
      const base = y + E + d, edge = (a: number, b: number): Pt[] => range(0, 1, 60).map((q): Pt => { const v = a + (b - a) * (a > b ? q * q : 1 - (1 - q) ** 2); return [cx + side * statesAt(base - v), v]; });
      return area([[cx, base], ...edge(base, top), [cx, top]]) + path(edge(base, 46), "pp-a");
    };
    const strip = (cx: number, side: number, d: number, a: number, b: number, cls: string): string => area([[cx, a], ...range(a, b, 12).map((v): Pt => [cx + side * statesAt(y + E + d - v), v]), [cx, b]], cls);
    let s = "";
    for (const cx of [98, 270]) s += line(cx, 40, cx, 222, "pp-thin");
    s += half(98, -1, 0) + half(98, 1, 0) + half(270, -1, up) + half(270, 1, -up) + strip(270, -1, up, y + up, y, "pp-area-b") + strip(270, -1, up, y + up, y, "pp-area-b") + strip(270, -1, up, y + up, y, "pp-area-b") + strip(270, 1, -up, y - 1, y - up, "pp-dashed") + line(26, y, 348, y, "pp-line pp-dash");
    s += arrow(302, y - 8, 238, y + 8, "pp-b") + arrow(16, 214, 16, 40, "pp-thin", 7) + small(8, 30, "energy", "start") + text(184, y + 5, sym("E", "F"), "middle", "pp-on") + text(98, 20, "no field") + text(270, 20, `field ${sym("B")}`) + arrow(306, 26, 306, 6, "pp-line", 8);
    for (const cx of [98, 270]) s += arrow(cx - 18, 236, cx - 18, 218, "pp-line", 7) + arrow(cx + 18, 218, cx + 18, 236, "pp-line", 7);
    return s + line(206, y + E, 270, y + E, "pp-thin pp-dots") + span(226, y + E, 226, y + E + up, "") + text(218, y + E + 14, `${sym("μ", "B")}${sym("B")}`, "end");
  },
};
/** Metals: electrical conductivity in 10⁷ S/m at 20 °C and thermal conductivity in W/(m·K) near 0 °C (tables electrical and heat of this tool). */
export const METALS = [{ name: "silver", s: 6.29, K: 420 }, { name: "copper", s: 5.95, K: 390 }, { name: "gold", s: 4.1, K: 318 }, { name: "aluminium", s: 3.77, K: 220 }];
/** The law: K_el in W/(m·K) at 293 K for a conductivity in 10⁷ S/m. */
export const lawK = (s: number): number => ((Math.PI ** 2) / 3) * (1.380649e-23 / 1.602176634e-19) ** 2 * 293 * s * 1e7;
const metals: Picture = {
  entries: ["wiedemann-franz-law"], title: "Good with charge, good with heat", w: 360, h: 240, still: 0,
  alt: "Thermal conductivity against electrical conductivity. A straight line rises from the origin. The dots for aluminium, gold, copper and silver lie close to it, gold a little above and the others a little below.",
  caption: "Each dot is a metal: its electrical conductivity at 20 °C against its thermal conductivity near 0 °C, both from the tables of this tool. The line is the law at 293 K, and its slope holds only constants of nature and the temperature T. All four dots lie within a fifth of the line, which is what the law expects if the free electrons that carry the charge carry the heat too. They do not lie exactly on it, and need not: the law treats the electrons as free and as held up by the same collisions for heat and charge, the dots show all the heat that a metal conducts and not only the electrons' part K_el, and the two conductivities were not measured at the same temperature.",
  draw() {
    const gx = 48, gy = 188, X = (s: number): number => gx + 42 * s, Y = (K: number): number => gy - 0.31 * K;
    let s = axes(gx, gy, 304, 172, "", "");
    for (const v of [2, 4, 6]) s += line(X(v), gy, X(v), gy + 5, "pp-line") + small(X(v), gy + 20, String(v));
    for (const v of [100, 200, 300, 400]) s += line(gx - 5, Y(v), gx, Y(v), "pp-line") + small(gx - 9, Y(v) + 5, String(v), "end");
    s += line(gx, gy, X(6.9), Y(lawK(6.9)), "pp-b") + METALS.map((m) => dot(X(m.s), Y(m.K), 5, "pp-a pp-full")).join("");
    s += text(X(6.29) + 9, Y(420) + 5, "silver", "start") + text(X(5.95) + 9, Y(390) + 14, "copper", "start") + text(X(4.1) - 9, Y(318) - 2, "gold", "end") + text(X(3.77) + 10, Y(220) + 9, "aluminium", "start");
    return s + small(gx + 8, 20, "thermal conductivity, W/(m·K)", "start") + small(352, gy + 41, `electrical conductivity ${sym("σ")}, 10⁷ S/m`, "end") + small(X(1.6) + 6, Y(lawK(1.6)) + 20, "the law at 293 K", "start");
  },
};
/** Shift of the Fermi level from the middle of the gap, in eV, for a ratio of the masses of holes and electrons. */
export const midShift = (T: number, ratio: number): number => 0.75 * 8.617333e-5 * T * Math.log(ratio);
export const ZOOM = { k: 130, times: 8 };
const drifting: Picture = {
  entries: ["intrinsic-fermi-level"], title: "Almost in the middle of the gap", w: 360, h: 240, still: 0,
  alt: "Left: two bands with a gap between them and the Fermi level as a nearly level line in the middle. Right: the middle of the gap enlarged. Against temperature, three lines leave the middle: one rises, one stays level and a dashed one falls.",
  caption: "In a pure semiconductor the Fermi level E_F starts in the middle of the gap. As the crystal warms, it moves in a straight line towards the band with the lighter carriers. The move is small: with holes four times as heavy as the electrons it is 27 meV at 300 K, in a gap of 1.12 eV. The gap is that of silicon, the masses are made up, and E_F stays many k_B T away from both bands.",
  draw() {
    const { k, times } = ZOOM, mid = 108, yc = mid - (k * DOPING.gap) / 2, yv = mid + (k * DOPING.gap) / 2, x = 34, w = 100, x2 = 194, w2 = 146, big = k * times;
    let s = box(x, yc - 22, w, 22, "pp-water") + line(x, yc, x + w, yc, "pp-ground") + box(x, yv, w, 22, "pp-water") + line(x, yv, x + w, yv, "pp-ground") + text(x - 6, yc + 5, sym("E", "c"), "end") + text(x - 6, yv + 5, sym("E", "v"), "end") + text(x + w / 2, yc - 6, "conduction band", "middle", "pp-small") + text(x + w / 2, yv + 16, "valence band", "middle", "pp-small") + line(x, mid, x + w, mid, "pp-thin pp-dash") + line(x, mid, x + w, mid - k * midShift(600, 4), "pp-a") + text(x - 6, mid + 5, sym("E", "F"), "end");
    s += box(x, mid - 76 / times, w, 152 / times, "pp-dashed") + line(x + w, mid - 76 / times, x2, mid - 76, "pp-thin") + line(x + w, mid + 76 / times, x2, mid + 76, "pp-thin") + box(x2, mid - 76, w2, 152, "pp-frame");
    s += line(x2, mid, x2 + w2, mid, "pp-c") + line(x2, mid, x2 + w2, mid - big * midShift(600, 4), "pp-a") + line(x2, mid, x2 + w2, mid - big * midShift(600, 0.25), "pp-b pp-dash") + line(x2 + w2 / 2, mid, x2 + w2 / 2, mid - big * midShift(300, 4), "pp-line") + small(x2 + w2 / 2 + 6, mid - 7, "27 meV", "start");
    s += small(x2 + 8, mid - 58, "holes 4 times", "start") + small(x2 + 8, mid - 43, "as heavy", "start") + small(x2 + 8, mid + 47, "holes ¼", "start") + small(x2 + 8, mid + 62, "as heavy", "start") + small(x2 + w2 - 4, mid + 17, "equal masses", "end");
    for (const [a, b] of [[x, w], [x2, w2]] as const) s += [0, 300, 600].map((T) => line(a + (b * T) / 600, 206, a + (b * T) / 600, 211, "pp-line") + small(a + (b * T) / 600, 224, T === 600 ? "600 K" : String(T))).join("") + line(a, 206, a + b, 206, "pp-line");
    return s + small(x2 + w2 / 2, 22, `the middle, ${times} times as large`);
  },
};
/** Conductance 2e²/h of one channel, in siemens. */
export const QUANTUM = (2 * 1.602176634e-19 ** 2) / 6.62607015e-34;
const channel: Picture = {
  entries: ["quantised-conductance"], title: "Single file between two contacts", w: 360, h: 240, still: 0,
  alt: "Above, two wide blocks are joined by a thin channel with electrons in single file. Below, the left contact is filled to a higher level than the right one, by e U. In the channel, low levels hold arrows both ways. The strip between the two levels holds only arrows to the right.",
  caption: "Each contact sends electrons into the thin wire, up to its own filling level. Below the lower level, equal numbers run both ways and cancel. Only the electrons in the strip eU, the charge e times the voltage U, carry current, and this gives 77.5 μA for each volt, whatever the wire is made of. The wire must be so thin that only its lowest level across is filled, and so short and clean that no electron is thrown back, and there is no magnetic field.",
  draw() {
    const a = 112, b = 248, hi = 118, lo = 164, base = 230;
    let s = box(10, 12, a - 10, 52) + box(b, 12, 102, 52) + box(a - 2, 34, b - a + 4, 9) + line(a - 1, 35, a - 1, 42, "pp-thin") + small(61, 43, "contact") + small(299, 43, "contact");
    for (let i = 0; i < 6; i++) s += dot(a + 12 + i * 22.4, 38.5, 3, "pp-a pp-full");
    s += span(a, 22, b, 22, sym("U"), 1).replace(/<text.*<\/text>/, "") + text(180, 17, sym("U"), "middle", "pp-on") + arrow(134, 58, 226, 58, "pp-a", 8) + small(180, 76, "electrons") + arrow(226, 92, 134, 92, "pp-c", 8) + text(124, 97, sym("I"));
    s += box(10, hi, a - 10, base - hi, "pp-area") + line(10, hi, a, hi, "pp-ground") + box(b, lo, 102, base - lo, "pp-area") + line(b, lo, 350, lo, "pp-ground") + box(a, hi, b - a, lo - hi, "pp-area-b") + line(a, lo, b, lo, "pp-thin pp-dash") + line(b, hi, 350, hi, "pp-thin pp-dash") + line(a, hi, a, base, "pp-thin") + line(b, hi, b, base, "pp-thin");
    for (const y of [126, 156]) s += arrow(a + 14, y, b - 14, y, "pp-a", 8);
    for (const y of [178, 197, 216]) s += arrow(a + 8, y, 174, y, "pp-a", 8) + arrow(b - 8, y, 186, y, "pp-b", 8);
    return s + small(180, 146, "carry the current") + span(300, hi, 300, lo, "") + text(308, 146, `${sym("e")}${sym("U")}`, "start") + arrow(24, 222, 24, 88, "pp-thin", 7) + small(30, 98, "energy", "start") + small(68, 178, "filled") + small(299, 202, "filled");
  },
};
/** Final states within one unit of energy, and the rate, for the coupling 1. */
export const CROWDS = [{ rho: 4, rate: 1 }, { rho: 8, rate: 2 }];
const crowd: Picture = {
  entries: ["fermis-golden-rule"], title: "Twice as many places to go, twice the rate", w: 360, h: 240, still: 0,
  alt: "Two cases. In each, a level a on the left faces a column of levels b on the right, and an arrow leads across at the same height. The second column has eight levels for one unit of energy instead of four. The bar for its rate is twice as long.",
  caption: "Height is energy. A weak, steady disturbance lets a system leave its first state a for other states b of the same energy. The rate R grows in step with ρ_E, the number of these states for each unit of energy, and with the square of the coupling V_ba between a and b. This holds when the disturbance has acted for a long time, and when V_ba and ρ_E hardly change over the small range of final states.",
  draw() {
    const mid = 98, u = 64;
    let s = "";
    CROWDS.forEach(({ rho, rate }, i) => {
      const x = 4 + i * 188, d = u / rho, name = `${i ? "2" : ""}${sym("ρ", "E")}`;
      for (let y = mid - 64; y <= mid + 65; y += d) s += line(x + 86, y, x + 124, y, y > mid - 36 && y < mid + 28 ? "pp-a" : "pp-ring");
      s += line(x, mid, x + 34, mid, "pp-ground") + text(x + 17, mid - 9, sym("a")) + arrow(x + 39, mid, x + 83, mid, "pp-b") + text(x + 59, mid - 12, sym("V", "ba")) + text(x + 105, 24, sym("b")) + path([[x + 128, mid - 36], [x + 134, mid - 36], [x + 134, mid + 28], [x + 128, mid + 28]], "pp-line") + text(x + 140, i ? mid + 1 : mid - 20, name, "start");
      s += box(x + 60, 180, 34 * rate, 16, "pp-area-b") + box(x + 60, 180, 34 * rate, 16, "pp-frame") + text(x + 52, 193, `${i ? "2" : ""}${sym("R")}`, "end") + small(x + 2, 193, "rate", "start");
    });
    return s + small(144, mid - 2, "in one", "start") + small(144, mid + 13, "unit of", "start") + small(144, mid + 28, "energy", "start") + text(180, 227, `twice the coupling ${sym("V", "ba")}: four times the rate`);
  },
};

export const SOLIDS: Picture[] = [step, three, ball, sea, drude, hall, flat, chain, duo, debyeCurve, awake, bloch, bends, gap, doping, wide, shallow, junction, flux, squid, steps, curie, ordering, zeeman, fine, bump, packet, well, twoHalves, metals, drifting, channel, crowd];
