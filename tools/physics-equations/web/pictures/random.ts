// Drawings: random motion, noise and statistical physics.
import { area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const TAU = 2 * Math.PI;
const kT = `${sym("k", "B")}${sym("T")}`;
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
const sway = (a: number, b: number, t: number, loop: number): number => a + ((b - a) * (1 - Math.cos((TAU * t) / loop))) / 2; // from a to b and back
const sum = (xs: number[]): number => xs.reduce((s, x) => s + x, 0);
/** Numbers between 0 and 1 that look random but come out the same every time (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/** A wavering signal with the average 0 and the root-mean-square value 1 over the range 0 to 1. */
const waver = (u: number, seed: number): number => sum([7, 11, 16, 23, 31, 41, 53].map((f, i) => Math.sin(TAU * f * u + (i + 1) * (2.4 + seed)))) / Math.sqrt(3.5);

// ---------- counting ----------
export const binomial = (N: number, p: number, k: number): number => { let w = 1; for (let i = 1; i <= k; i++) w *= (N - k + i) / i; return w * p ** k * (1 - p) ** (N - k); };
export const COINS = { p: 0.3, N: [20, 80] };
const shares: Picture = {
  entries: ["binomial-distribution", "binomial-variance"], title: "More trials, a narrower peak", w: 360, h: 240, still: 0,
  alt: "Two bar charts of the probability of each number of successes, drawn against the share of trials that succeed. With 20 trials the peak is broad. With 80 trials it is half as wide and half as tall, centred on the same share.",
  caption: "Each bar is the probability P of n successes, here with a chance p = 0.3 in every trial. The bars stand at the share n/N, and the bracket reaches one σ to each side of the average Np. Four times as many trials make σ twice as large, but compared with the average it is only half as large. The trials must not influence each other.",
  draw() {
    const x = 34, W = 310, k = 420;
    return COINS.N.map((N, i) => {
      const y = 84 + i * 98, mean = N * COINS.p, s = Math.sqrt(N * COINS.p * (1 - COINS.p)), at = (m: number): number => x + (W * m) / N, bw = (W / N) * 0.75;
      return range(0, N, N).map((m) => { const h = k * binomial(N, COINS.p, m); return h > 0.5 ? box(at(m) - bw / 2, y - h, bw, h, i ? "pp-area-b" : "pp-area") + line(at(m) - bw / 2, y - h, at(m) + bw / 2, y - h, i ? "pp-b" : "pp-a") : ""; }).join("") + line(x - 6, y, x + W + 6, y, "pp-line")
        + span(at(mean - s), y + 9, at(mean + s), y + 9, "") + text(at(mean + s) + 8, y + 15, `${sym("σ")} = ${s.toFixed(1)}`, "start") + text(x + W, y - 60, `${sym("N")} = ${N}`, "end") + text(x + W, y - 42, `${sym("N")}${sym("p")} = ${mean}`, "end");
    }).join("") + [0, 0.5, 1].map((q) => line(x + W * q, 212, x + W * q, 217, "pp-line") + text(x + W * q, 232, String(q), "middle", "pp-small")).join("") + text(x + W * 0.75, 232, `share ${sym("n")}/${sym("N")}`, "middle", "pp-small");
  },
};

export const poisson = (lambda: number, x: number): number => { let p = Math.exp(-lambda); for (let i = 1; i <= x; i++) p *= lambda / i; return p; };
export const AVERAGES = [1, 4, 9];
const counts: Picture = {
  entries: ["poisson-distribution"], title: "Counts of random events", w: 360, h: 240, still: 0,
  alt: "Three bar charts of the probability of counting 0, 1, 2 and more events, for averages of 1, 4 and 9. As the average grows the peak moves right, becomes wider and lower, and looks more like a bell.",
  caption: "Each bar is the probability P of counting exactly x events when λ are expected on average. The events must happen independently, at a steady average rate. The bracket reaches √λ to each side of the average: nine times as many events spread only three times as far.",
  draw() {
    const x = 30, u = 17, k = 150, at = (m: number): number => x + u * m;
    return AVERAGES.map((l, i) => {
      const y = 62 + i * 68;
      return range(0, 17, 17).map((m) => { const h = k * poisson(l, m); return h > 0.4 ? box(at(m) - 6, y - h, 12, h, "pp-area") + line(at(m) - 6, y - h, at(m) + 6, y - h, "pp-a") : ""; }).join("") + line(x - 10, y, at(17) + 8, y, "pp-line") + span(at(l - Math.sqrt(l)), y + 8, at(l + Math.sqrt(l)), y + 8, "") + text(346, y - 30, `${sym("λ")} = ${l}`, "end");
    }).join("") + [0, 5, 10, 15].map((m) => text(at(m), 232, String(m), "middle", "pp-small")).join("") + text(346, 232, sym("x"), "end");
  },
};

/** Share of a normal distribution within k standard deviations of the average. */
export const within = (k: number): number => { const h = (2 * k) / 6000; let s = 0; for (let i = 0; i < 6000; i++) s += Math.exp(-((-k + (i + 0.5) * h) ** 2) / 2); return (s * h) / Math.sqrt(TAU); };
const bell: Picture = {
  entries: ["normal-distribution"], title: "How much lies near the average", w: 360, h: 236, still: 0,
  alt: "A bell-shaped curve with its highest point at the average mu. The area within one standard deviation is shaded darkest. Brackets show that 68.3 per cent lies within one standard deviation, 95.4 per cent within two and 99.7 per cent within three.",
  caption: "The area under the curve between two values is the probability of a value between them. About 68 % lies within one standard deviation σ of the average μ, and very little lies beyond three. These shares hold for the normal distribution, not for every spread of values.",
  draw() {
    const c = 180, s = 46, y = 140, H = 120, at = (z: number): Pt => [c + s * z, y - H * Math.exp((-z * z) / 2)];
    const under = (k: number): string => area([[c - s * k, y], ...range(-k, k, 60).map(at), [c + s * k, y]]);
    return [3, 2, 1].map(under).join("") + path(range(-3.5, 3.5, 100).map(at), "pp-a") + line(12, y, 348, y, "pp-line") + line(c, y, c, y - H, "pp-thin pp-dash")
      + [-3, -2, -1, 0, 1, 2, 3].map((k) => line(c + s * k, y, c + s * k, y + 5, "pp-line") + text(c + s * k, y + 20, k ? `${k > 0 ? "+" : "−"}${Math.abs(k) > 1 ? Math.abs(k) : ""}${sym("σ")}` : sym("μ"), "middle", "pp-small")).join("")
      + [1, 2, 3].map((k) => { const v = y + 18 + k * 24; return line(c - s * k, v, c - 30, v, "pp-line") + line(c + 30, v, c + s * k, v, "pp-line") + line(c - s * k, v - 5, c - s * k, v + 5, "pp-line") + line(c + s * k, v - 5, c + s * k, v + 5, "pp-line") + small(c, v + 5, `${(100 * within(k)).toFixed(1)} %`); }).join("") + text(c + 40, 32, sym("p"), "start");
  },
};

export const STIRLING_N = 10;
export const logFactorial = (N: number): number => sum(range(1, N, N - 1).map(Math.log));
const stirling: Picture = {
  entries: ["stirling-approximation"], title: "A sum replaced by an area", w: 360, h: 230, still: 0,
  alt: "Columns of width one and heights ln 2 to ln 10 form a staircase. A smooth curve of ln x runs just below their tops. The area under the curve is shaded, and small corners of the columns stick out above it.",
  caption: "The columns have the heights ln 1 (which is zero) to ln 10, so together their area is ln(10!) = 15.10. The shaded area under the curve ln x, from 1 to 10, is N ln N − N + 1 = 14.03. Stirling's formula leaves out the 1 and gives 13.03, which is 14 % too low here. The error falls below 1 % from N = 90.",
  draw() {
    const x = 52, y = 194, u = 28, v = 68, at = (q: number): Pt => [x + u * q, y - v * Math.log(q)];
    return area([[x + u, y], ...range(1, STIRLING_N, 90).map(at), [x + u * STIRLING_N, y]]) + range(2, STIRLING_N, STIRLING_N - 2).map((k) => box(x + u * (k - 1), y - v * Math.log(k), u, v * Math.log(k), "pp-frame")).join("") + path(range(1, STIRLING_N, 90).map(at), "pp-b")
      + axes(x, y, 300, 182, sym("x"), "") + [1, 5, 10].map((k) => line(x + u * k, y, x + u * k, y + 5, "pp-line") + text(x + u * k, y + 20, String(k), "middle", "pp-small")).join("") + [1, 2].map((k) => line(x - 5, y - v * k, x, y - v * k, "pp-line") + text(x - 9, y - v * k + 5, String(k), "end", "pp-small")).join("")
      + text(x + 30, 30, "columns: ln 2, ln 3, … ln 10", "start") + text(x + 30, 50, "curve: ln " + sym("x"), "start");
  },
};

// ---------- random walk and diffusion ----------
export const WALK = { steps: 100, walkers: 30, unit: 3.6 };
export const walks: number[][] = range(1, WALK.walkers, WALK.walkers - 1).map((s) => { const r = seeded(s * 1009); let x = 0; return [0, ...range(1, WALK.steps, WALK.steps - 1).map(() => (x += r() < 0.5 ? -1 : 1))]; });
const walker: Picture = {
  entries: ["random-walk-mean-square", "random-walk-diffusion-coefficient"], title: "Thirty random walks", w: 360, h: 236, still: 7, loop: 8,
  alt: "Thirty jagged lines start at one point and wander up and down as the number of steps grows. Two smooth curves, plus and minus l times the square root of n, open out like a trumpet and hold most of the lines. One walk is drawn darker.",
  caption: "Each line is a walk along a line: every step has the length l and goes up or down with equal chance, whatever the earlier steps were. The smooth curves are ±l√n, the typical distance from the start, so four times as many steps take you only twice as far. With one step each time Δt, this distance is √(2Dt), where D = l²/(2Δt).",
  draw(t) {
    const x = 42, y = 118, u = 2.8, v = WALK.unit, k = Math.max(1, Math.min(WALK.steps, Math.round(t * 16))), at = (i: number, q: number): Pt => [x + u * i, y - v * q];
    const route = (w: number[], cls: string): string => path(w.slice(0, k + 1).map((q, i) => at(i, q)), cls);
    return walks.slice(1).map((w) => route(w, "pp-thin")).join("") + route(walks[0]!, "pp-a") + [1, -1].map((s) => path(range(0, WALK.steps, 100).map((i) => at(i, s * Math.sqrt(i))), "pp-b pp-dash")).join("") + dot(...at(k, walks[0]![k]!), 4, "pp-a pp-full")
      + line(x, y, 340, y, "pp-thin") + line(x, 14, x, 222, "pp-line") + [0, 50, 100].map((i) => line(x + u * i, 222, x + u * i, 217, "pp-line") + small(x + u * i, 232, String(i))).join("") + line(x, 222, x + u * 100, 222, "pp-line") + small(x + u * 75, 232, `steps ${sym("n")}`)
      + text(x - 8, 26, sym("x"), "end") + text(x + u * 100 + 6, y - v * 10 + 5, `+${sym("l")}√${sym("n")}`, "start", "pp-on") + text(x + u * 100 + 6, y + v * 10 + 5, `−${sym("l")}√${sym("n")}`, "start", "pp-on");
  },
};

/** The spreading cloud: width √(2Dt) in drawing units at the first moment, and w at x for t times that moment. */
export const CLOUD = { s1: 30, last: 9 };
export const spread = (x: number, tau: number): number => { const v = CLOUD.s1 ** 2 * tau; return Math.exp(-(x * x) / (2 * v)) / Math.sqrt(TAU * v); };
const cloud: Picture = {
  entries: ["diffusion-spreading"], title: "A cloud that spreads", w: 360, h: 220, still: 1.9, loop: 6,
  alt: "A narrow tall bell curve widens and flattens as time passes, while its first shape stays as a dashed line. A bracket under it marks the width, two times the square root of 2 D t.",
  caption: "All the particles start at x = 0 and do not act on each other, moving along one line. The curve is w, the probability per length of finding one at x. The bracket reaches √(2Dt) to each side, so after nine times as long the cloud is three times as wide and a third as high. The area under the curve stays 1.",
  draw(t) {
    const tau = 1 + (CLOUD.last - 1) * Math.min(1, t / 5), c = 180, y = 176, k = 150 / spread(0, 1), s = CLOUD.s1 * Math.sqrt(tau), curve = (q: number): Pt[] => range(-168, 168, 168).map((x) => [c + x, y - k * spread(x, q)]);
    return area([[c - 168, y], ...curve(tau), [c + 168, y]]) + path(curve(1), "pp-line pp-dash") + path(curve(tau), "pp-a") + line(8, y, 352, y, "pp-line") + line(c, y, c, y + 5, "pp-line") + text(c, y + 19, "0") + text(346, y + 19, sym("x"), "end")
      + span(c - s, y + 28, c + s, y + 28, "") + text(c + s + 10, y + 33, `2√(2${sym("D")}${sym("t")})`, "start") + text(14, 30, `${sym("t")} = ${tau.toFixed(1)} ${sym("t", "1")}`, "start") + text(c + 38, 34, `dashed: ${sym("t", "1")}`, "start", "pp-small") + text(c - 30, 30, sym("w"), "end");
  },
};

/** Two heaps of particles that spread by diffusion: places, shares and the starting width, in drawing units. */
export const HEAPS = [{ at: 112, share: 0.65 }, { at: 250, share: 0.35 }];
export const heap = (x: number, v: number): number => sum(HEAPS.map((h) => (h.share * Math.exp(-((x - h.at) ** 2) / (2 * v))) / Math.sqrt(TAU * v)));
/** −dw/dx, which is the flux divided by D. */
export const downhill = (x: number, v: number): number => sum(HEAPS.map((h) => ((x - h.at) / v) * ((h.share * Math.exp(-((x - h.at) ** 2) / (2 * v))) / Math.sqrt(TAU * v))));
const fick: Picture = {
  entries: ["ficks-law", "diffusion-equation"], title: "From crowded to empty", w: 360, h: 226, still: 0.8, loop: 7,
  alt: "A curve with two humps, one higher than the other. Arrows below it point away from each hump, longest where the curve is steepest. As time passes the humps sink, the dip between them fills and the arrows shrink.",
  caption: "The curve is w, the probability per length of finding a particle. Each arrow is the flux j, the flow of particles past that point: it points downhill and is longest where the curve is steepest. So the humps sink and the dip fills. This holds for particles on a line that do not act on each other, with the same D everywhere and none lost.",
  draw(t) {
    const v = 22 ** 2 + (44 ** 2 - 22 ** 2) * Math.min(1, t / 6), y = 160, k = 150 / heap(HEAPS[0]!.at, 22 ** 2), pts = range(14, 346, 166).map((x): Pt => [x, y - k * heap(x, v)]);
    return area([[14, y], ...pts, [346, y]]) + path(pts, "pp-a") + line(8, y, 352, y, "pp-line") + text(346, y - 8, sym("x"), "end") + text(20, 30, sym("w"), "start")
      + [62, 96, 128, 164, 222, 278, 312].map((x) => { const d = downhill(x, v) * 7 * k; return Math.abs(d) < 3 ? dot(x, 190, 2.5, "pp-b pp-full") : arrow(x - d / 2, 190, x + d / 2, 190, "pp-b", Math.min(8, Math.abs(d) * 0.6)); }).join("") + text(180, 216, `flux ${sym("j")} = −${sym("D")} × slope of ${sym("w")}`);
  },
};

// ---------- Brownian motion ----------
/** ⟨r²⟩ of a particle that starts at rest, in units of 3k_B T/(mξ²), when ξt = x. */
export const msd = (x: number): number => (x < 0.02 ? (2 / 3) * x ** 3 - 0.5 * x ** 4 : 2 * x - 3 + 4 * Math.exp(-x) - Math.exp(-2 * x));
const twoTimes: Picture = {
  entries: ["brownian-mean-square-displacement", "diffusion-mean-square-3d"], title: "Short times and long times", w: 360, h: 236, still: 0,
  alt: "A graph on scales that go in powers of ten. The mean square distance rises steeply at first, as the cube of the time, then bends and rises more gently, in step with the time. Two straight dashed lines show the two limits.",
  caption: "Both scales go in powers of ten. A particle in a liquid that starts at rest is at first still picking up speed, and ⟨r²⟩ grows as t³. Long after the time 1/ξ, in which friction stops it, the pushes have become a random walk and ⟨r²⟩ = 6Dt, with D = k_B T/(mξ). The motion is in three dimensions.",
  draw() {
    const x = 62, y = 196, u = 90, v = 29, lo = -3.5, at = (q: number, m: number): Pt => [x + u * (Math.log10(q) + 1), y - v * (Math.log10(m) - lo)];
    const curve = (f: (q: number) => number, a: number, b: number, cls: string): string => path(range(Math.log10(a), Math.log10(b), 80).map((e) => at(10 ** e, f(10 ** e))), cls);
    return axes(x, y, 290, 188, "", "") + curve((q) => (2 / 3) * q ** 3, 0.1, 4, "pp-b pp-dash") + curve((q) => 2 * q, 0.3, 100, "pp-c pp-dots") + curve(msd, 0.1, 100, "pp-a")
      + [0.1, 1, 10, 100].map((q) => { const a = at(q, 1)[0]; return line(a, y, a, y + 5, "pp-line") + small(a, y + 19, String(q)); }).join("") + small(x + 135, y + 36, `time × friction rate, ${sym("ξ")}${sym("t")}`)
      + line(at(1, 1)[0], y, at(1, 1)[0], 40, "pp-thin") + text(x + 8, 22, `⟨${sym("r")}²⟩`, "start") + text(at(1.9, 1)[0], at(1, 14)[1], `∝ ${sym("t")}³`, "end", "pp-on") + text(at(18, 1)[0], at(1, 90)[1] - 4, `6${sym("D")}${sym("t")} ∝ ${sym("t")}`, "end", "pp-on");
  },
};

/** Averages at ξt = x for particles that start with twice the thermal root-mean-square speed. */
export const FAST = 2;
export const meanV = (x: number): number => Math.exp(-x);
export const meanV2 = (x: number): number => FAST ** 2 * Math.exp(-2 * x) + (1 - Math.exp(-2 * x));
const forget: Picture = {
  entries: ["brownian-mean-velocity", "brownian-mean-square-velocity"], title: "How a push is forgotten", w: 360, h: 240, still: 0,
  alt: "Two graphs against time. The average velocity falls from its starting value towards zero. The average of the squared speed falls from four times its final value and levels off at 3 k B T over m, not at zero.",
  caption: "Many particles start with the same velocity v₀, here twice the thermal speed √(3k_B T/m). Friction makes their average velocity die away to zero. The average of v² does not: the random hits keep it up at 3k_B T/m, for motion in three dimensions. Here ξ = γ/m is the friction rate.",
  draw() {
    const x = 70, u = 62, curve = (y: number, k: number, f: (q: number) => number, cls: string): string => path(range(0, 4, 80).map((q) => [x + u * q, y - k * f(q)]), cls);
    const frame = (y: number, h: number, up: string): string => axes(x, y, 272, h, "", "") + text(x + 10, y - h + 8, up, "start") + [1, 2, 3, 4].map((q) => line(x + u * q, y, x + u * q, y + 4, "pp-line")).join("");
    return frame(92, 82, `⟨${sym("v")}⟩`) + curve(92, 66, meanV, "pp-a") + text(x - 8, 31, sym("v", "0"), "end") + text(x - 8, 97, "0", "end")
      + frame(208, 94, `⟨${sym("v")}²⟩`) + curve(208, 18, meanV2, "pp-b") + line(x, 190, x + 4 * u, 190, "pp-line pp-dash") + text(x - 8, 195, "3" + kT + `/${sym("m")}`, "end") + text(x - 8, 141, `${sym("v", "0")}²`, "end") + line(x - 4, 136, x, 136, "pp-line")
      + [0, 1, 2, 3, 4].map((q) => small(x + u * q, 224, String(q))).join("") + small(346, 237, `${sym("ξ")}${sym("t")}`, "end");
  },
};

/** Two liquids at one temperature, the second with four times the friction: sizes of the random force and of the cloud. */
export const FRICTION = [1, 4];
export const kick = (g: number): number => 7 * Math.sqrt(g);
export const reach = (g: number): number => 30 / Math.sqrt(g);
/** Places of 60 particles in units of their root-mean-square distance, seen from above. */
export const SCATTER: Pt[] = (() => {
  const r = seeded(11), pts = range(1, 60, 59).map((): Pt => { const a = TAU * r(), q = Math.sqrt(-Math.log(1 - r())); return [q * Math.cos(a), q * Math.sin(a)]; });
  const s = Math.sqrt(sum(pts.map(([a, b]) => a * a + b * b)) / pts.length);
  return pts.map(([a, b]) => [a / s, b / s]);
})();
const noise: Picture = {
  entries: ["noise-strength-friction", "einstein-relation"], title: "More friction: harder hits, less spreading", w: 360, h: 236, still: 0,
  alt: "Two columns for a small friction and one four times as large. Above, the jagged trace of the random force is twice as tall with the larger friction. Below, a cloud of particles that started at the centre is only half as wide with the larger friction.",
  caption: "Both sides are at the same temperature, but on the right the friction constant γ is 4 times as large. The random force is then typically twice as strong (Γ = 2γk_B T), as measured over the same short time. Yet after the same long time the particles, which started at the centre, are typically only half as far away, because D = k_B T/γ.",
  draw() {
    return FRICTION.map((g, i) => {
      const c = 92 + i * 176, y = 64, s = reach(g);
      return text(c, 18, i ? `friction 4${sym("γ")}` : `friction ${sym("γ")}`) + line(c - 76, y, c + 76, y, "pp-thin") + path(range(0, 1, 150).map((u) => [c - 76 + 152 * u, y - kick(g) * waver(u, 1 + i)]), i ? "pp-b" : "pp-a")
        + SCATTER.map(([a, b]) => dot(c + s * a, 168 + s * b, 2.4, `${i ? "pp-b" : "pp-a"} pp-full`)).join("") + dot(c, 168, s, "pp-dashed") + line(c - 4, 168, c + 4, 168, "pp-line") + line(c, 164, c, 172, "pp-line");
    }).join("") + line(180, 26, 180, 228, "pp-thin") + small(14, 37, "force", "start") + small(8, 230, "places", "start");
  },
};

// ---------- the condensate ----------
export const condensed = (t: number): number => (t < 1 ? 1 - t ** 1.5 : 0); // N₀/N at t = T/T_B
export const BOSONS = 40;
const condensate: Picture = {
  entries: ["condensate-share", "bose-einstein-temperature"], title: "Gathering in the lowest state", w: 360, h: 230, still: 2.2, loop: 8,
  alt: "A curve of the share of particles in the lowest state against temperature: it starts at one, falls, and reaches zero at the Bose temperature. Beside it forty dots are either heaped on the lowest energy level or spread over higher levels, and they move between the two as the temperature changes.",
  caption: "Below the Bose temperature T_B, a share 1 − (T/T_B)^(3/2) of the particles sits in the single lowest state. At T_B and above that share is practically nil. This holds for very many bosons that do not act on each other in a box; 40 dots stand for them, and the upper levels are only a sketch.",
  draw(t) {
    const q = sway(1.3, 0.1, t, 8), x = 44, y = 170, u = 118, H = 130, at = (a: number): Pt => [x + u * a, y - H * condensed(a)], low = Math.round(BOSONS * condensed(q)), r = seeded(5);
    const high = range(1, BOSONS, BOSONS - 1).map((i) => { const level = Math.floor(r() * 5), a = r(); return i > low ? dot(232 + a * 108, 140 - level * 26 - 4, 2.5, "pp-b pp-full") : ""; }).join("");
    return axes(x, y, 160, 158, "", "") + path(range(0, 1.35, 90).map(at), "pp-a") + line(at(q)[0], y, ...at(q), "pp-b pp-dots") + dot(...at(q), 5, "pp-b pp-full") + line(x + u, y, x + u, y + 5, "pp-line") + text(x + u, y + 20, sym("T", "B")) + small(x + 8, y + 20, "0") + text(x + 60, y + 20, sym("T")) + text(x + 8, 24, `${sym("N", "0")}/${sym("N")}`, "start") + text(x - 7, y - H + 5, "1", "end")
      + range(0, 5, 5).map((i) => line(228, 166 - i * 26 - (i ? 0 : 0), 344, 166 - i * 26, i ? "pp-thin" : "pp-ground")).join("") + range(0, low - 1, Math.max(1, low - 1)).slice(0, low).map((_, i) => dot(233 + (i % 20) * 5.6, 162 - Math.floor(i / 20) * 6, 2.5, "pp-a pp-full")).join("") + high + text(286, 188, `lowest: ${low} of ${BOSONS}`) + text(286, 222, `${sym("T")} = ${q.toFixed(2)} ${sym("T", "B")}`);
  },
};

// ---------- spins ----------
export const CHAIN = { N: 24, T: [0.6, 1, 4] }; // k_B T in units of J
/** Share of neighbouring pairs that point opposite ways, and the correlation length in steps. */
export const flipped = (T: number): number => 1 / (1 + Math.exp(2 / T));
export const corr = (T: number): number => 1 / Math.log(1 / Math.tanh(1 / T));
export const chains: number[][] = CHAIN.T.map((T, k) => {
  const r = seeded(31 + k), bonds = range(1, CHAIN.N - 1, CHAIN.N - 2).map((i) => ({ i, key: r() })).sort((a, b) => a.key - b.key), broken = new Set(bonds.slice(0, Math.round((CHAIN.N - 1) * flipped(T))).map((b) => b.i));
  let s = 1;
  return range(0, CHAIN.N - 1, CHAIN.N - 1).map((i) => (broken.has(i) ? (s = -s) : s));
});
const chain: Picture = {
  entries: ["ising-chain-energy", "ising-correlation-length"], title: "A chain of spins, cold to hot", w: 360, h: 232, still: 0,
  alt: "Three rows of 24 small arrows that point up or down. In the cold row almost all point the same way, in the warmer row there are a few blocks, and in the hot row the direction changes often. Dotted marks show where neighbours disagree.",
  caption: "Each row is a typical state of a chain of spins with free ends, no outside field and positive coupling J. A dotted mark is a pair of opposite neighbours, which costs energy 2J. The correlation length ξ, the number of steps over which one spin still sways another, shrinks as the chain gets hotter. E is the average energy, for N = 24 spins.",
  draw() {
    return CHAIN.T.map((T, k) => {
      const y = 46 + k * 74, s = chains[k]!, at = (i: number): number => 18 + i * 14;
      return s.map((q, i) => vector(at(i), y + 12 * q, 0, -24 * q, q > 0 ? "pp-a" : "pp-b") + (i && q !== s[i - 1] ? line(at(i) - 7, y - 16, at(i) - 7, y + 16, "pp-line pp-dots") : "")).join("")
        + text(12, y - 22, `${kT} = ${T} ${sym("J")}`, "start") + text(348, y - 22, `${sym("E")} = −${(23 * Math.tanh(1 / T)).toFixed(1)} ${sym("J")},  ${sym("ξ")} = ${corr(T).toFixed(1)}`, "end");
    }).join("");
  },
};

export const SQUARE = { L: 20, T: [1.8, 2 / Math.log(1 + Math.SQRT2), 3.5] };
export const CRITICAL = 2 / Math.log(1 + Math.SQRT2);
export const onsager = (T: number): number => (T < CRITICAL ? (1 - Math.sinh(2 / T) ** -4) ** 0.125 : 0);
/** A sample of the square lattice at k_B T = T J, by the Metropolis method, starting with all spins up. */
export function sample(T: number, seed: number, sweeps = 300): number[] {
  const L = SQUARE.L, r = seeded(seed), s: number[] = new Array(L * L).fill(1);
  for (let k = 0; k < sweeps * L * L; k++) {
    const i = Math.floor(r() * L * L), a = i % L, b = Math.floor(i / L);
    const near = s[b * L + ((a + 1) % L)]! + s[b * L + ((a + L - 1) % L)]! + s[((b + 1) % L) * L + a]! + s[((b + L - 1) % L) * L + a]!;
    if (r() < Math.exp((-2 * s[i]! * near) / T)) s[i] = -s[i]!;
  }
  return s;
}
let lattices: number[][] | undefined;
const square: Picture = {
  entries: ["ising-square-magnetisation", "ising-square-critical-temperature"], title: "Order on a square lattice", w: 360, h: 240, still: 0,
  alt: "Three squares of small cells, light for spin up and dark for spin down. The cold one is nearly all light, the one at the critical temperature has large patches, and the hot one is finely mixed. Below, a curve of the magnetisation falls steeply to zero at the critical temperature, with the three temperatures marked.",
  caption: "Above are computer samples of 20 by 20 spins (dark means down) with positive coupling J and no outside field. The curve is the exact average spin M of a very large square lattice. It drops steeply to zero at k_B T_C = 2.269 J, marked 2, and small samples like these follow it only roughly: at T_C a sample of this size is still mostly one way, and only a very large lattice has M = 0.",
  draw() {
    lattices ??= SQUARE.T.map((T, i) => sample(T, [3, 4, 30][i]!));
    const d = 5, x = 56, y = 216, u = 68, H = 64;
    return lattices.map((s, k) => {
      const X = 17 + k * 113, dark = s.map((q, i) => (q < 0 ? `M${X + (i % 20) * d} ${24 + Math.floor(i / 20) * d}h${d}v${d}h${-d}z` : "")).join("");
      return (dark ? `<path d="${dark}" class="pp-a pp-full" style="stroke:none"/>` : "") + box(X, 24, 100, 100, "pp-frame") + text(X + 50, 17, `${k + 1}: ${SQUARE.T[k]!.toFixed(k === 1 ? 2 : 1)} ${sym("J")}/${sym("k", "B")}`, "middle", "pp-small");
    }).join("") + axes(x, y, 290, 80, "", sym("M")) + text(x - 6, y - H + 5, "1", "end") + line(x - 4, y - H, x, y - H, "pp-line") + path([...range(0.05, CRITICAL, 120).map((T): Pt => [x + u * T, y - H * onsager(T)]), [x + u * CRITICAL, y], [x + u * 3.9, y]], "pp-a")
      + SQUARE.T.map((T, k) => line(x + u * T, y, x + u * T, y + 4, "pp-line") + dot(x + u * T, y - H * onsager(T), 4.5, "pp-b pp-full") + small(x + u * T + 7, y - H * onsager(T) - 6, String(k + 1))).join("") + small(x + u * CRITICAL, y + 17, sym("T", "C")) + small(346, y + 17, sym("T"), "end");
  },
};

/** F − F₀ with b = 1 and a = α(T − T_C). */
export const landau = (a: number, m: number): number => (a * m * m) / 2 + m ** 4 / 4;
export const LANDAU = { above: 0.8, below: -1 };
const valleys: Picture = {
  entries: ["landau-free-energy", "landau-order-parameter"], title: "One valley becomes two", w: 360, h: 230, still: 0,
  alt: "Free energy against the order parameter m. Above the critical temperature the curve is a single valley with its bottom at zero. Below it the curve has a small hump at zero and two valleys, one on each side, each marked with a dot.",
  caption: "The system settles where the free energy F is lowest. Above the critical temperature T_C that is at m = 0, without order. Below it there are two equal valleys, at m = ±√(α(T_C − T)/b), and the system takes one of them. This simple theory holds near T_C, without an outside field, and neglects fluctuations.",
  draw() {
    const c = 180, y = 150, u = 100, v = 105, at = (a: number) => (m: number): Pt => [c + u * m, y - v * landau(a, m)], m0 = Math.sqrt(-LANDAU.below);
    return line(c, 14, c, 196, "pp-thin") + arrow(20, y, 344, y, "pp-thin", 7) + text(340, y + 18, sym("m")) + text(c + 8, 22, `${sym("F")} − ${sym("F", "0")}`, "start")
      + path(range(-1.1, 1.1, 80).map(at(LANDAU.above)), "pp-b pp-dash") + path(range(-1.55, 1.55, 100).map(at(LANDAU.below)), "pp-a") + dot(c, y, 5, "pp-b pp-full") + [-m0, m0].map((m) => dot(...at(LANDAU.below)(m), 5.5, "pp-a pp-full") + line(c + u * m, y, c + u * m, at(LANDAU.below)(m)[1] - 6, "pp-thin pp-dots")).join("")
      + text(c - m0 * u, y - 8, `−${sym("m")}`, "middle", "pp-on") + text(c + m0 * u, y - 8, `+${sym("m")}`, "middle", "pp-on") + text(70, 34, `above ${sym("T", "C")} (dashed)`) + text(c, 216, `below ${sym("T", "C")} (solid): two valleys`);
  },
};

// ---------- real gases ----------
export const reduced = (V: number, T: number): number => (8 * T) / (3 * V - 1) - 3 / V ** 2;
const isotherms: Picture = {
  entries: ["van-der-waals-reduced"], title: "One set of curves for every such gas", w: 360, h: 230, still: 0,
  alt: "Three curves of reduced pressure against reduced volume. The upper one falls steadily, and the middle one has a level spot at pressure 1 and volume 1, the critical point. The lower one dips and rises again before it falls.",
  caption: "Each curve is at one reduced temperature T_r. At T_r = 1 the curve is level for a moment at the critical point, P_r = 1 and V_r = 1. Below that temperature the equation gives a dip and a rise, but a real fluid does not follow them: it turns partly into liquid at a steady pressure. All van der Waals gases share these curves.",
  draw() {
    const x = 50, y = 192, u = 90, v = 80;
    const curve = (T: number, cls: string): string => path(range(0.5, 3.05, 260).map((V): Pt => [x + u * V, y - v * reduced(V, T)]).filter(([, b]) => b >= 20), cls);
    return axes(x, y, 302, 184, sym("V", "r"), sym("P", "r")) + [1, 2, 3].map((q) => line(x + u * q, y, x + u * q, y + 4, "pp-line") + small(x + u * q, y + 18, String(q))).join("") + [1, 2].map((q) => line(x - 4, y - v * q, x, y - v * q, "pp-line") + small(x - 9, y - v * q + 5, String(q), "end")).join("")
      + line(x, y - v, x + u, y - v, "pp-thin pp-dots") + line(x + u, y, x + u, y - v, "pp-thin pp-dots") + curve(1.15, "pp-b pp-dash") + curve(1, "pp-a") + curve(0.9, "pp-c pp-dots") + dot(x + u, y - v, 5, "pp-a pp-full")
      + text(236, 40, `dashed: ${sym("T", "r")} = 1.15`, "start") + text(236, 60, `solid: ${sym("T", "r")} = 1`, "start") + text(236, 80, `dotted: ${sym("T", "r")} = 0.9`, "start");
  },
};

/** Hard balls of diameter d with a weak pull −ε(d/r)⁶ outside: B₂ divided by b = 2πd³/3, when ε/(k_B T) = q. */
export const virial = (q: number): number => { let s = 0; const k = 2000; for (let i = 0; i < k; i++) { const z = (i + 0.5) / k; s += (Math.exp(q * z * z) - 1) / (3 * z * z) / k; } return 1 - 3 * s; }; // with z = d³/r³, r² dr = d³ dz/(3z²)
const second: Picture = {
  entries: ["second-virial-coefficient", "second-virial-van-der-waals"], title: "Size against attraction", w: 360, h: 240, still: 1.5, loop: 8,
  alt: "Above, the energy of two molecules against their distance: a wall at the distance d and a shallow dip beyond it. Below, the share of each distance in the second virial coefficient: a positive area inside d and a negative area outside. As the gas cools the negative area grows and the total changes sign.",
  caption: "The area under the lower curve, counted with its sign, is proportional to B₂: distances closer than d add to it, and distances where the molecules attract take away, so B₂ is positive in a hot gas and negative in a cool one. Here the molecules are hard balls with a weak pull, moving classically in a thin gas, and b is the part of B₂ due to their size. When k_B T is much larger than the depth ε, B₂ is close to the van der Waals form b − a/(k_B T).",
  draw(t) {
    const q = sway(0.25, 1.2, t, 8), x = 46, u = 120, d = x + u, y = 66, z = 170, v = 26, out = range(1, 2.4, 80), dip = out.map((r): Pt => [x + u * r, z + v * (Math.exp(q / r ** 6) - 1) * r * r]), core = range(0, 1, 40).map((r): Pt => [x + u * r, z - v * r * r]);
    return line(x, y, 344, y, "pp-thin") + line(d, 14, d, y + 30, "pp-a") + path(out.map((r) => [x + u * r, y + 30 / r ** 6]), "pp-a") + text((x + d) / 2, y - 10, "cannot overlap", "middle", "pp-small") + text(x - 6, 20, sym("φ"), "end") + line(x, 12, x, 232, "pp-line") + text(x - 8, y + 34, `−${sym("ε")}`, "end")
      + area([[x, z], ...core, [d, z]]) + area([[d, z], ...dip, [x + u * 2.4, z]], "pp-area-b") + path(core, "pp-a") + path(dip, "pp-b") + line(x, z, 344, z, "pp-line") + text(d - 26, z - 6, "+", "middle", "pp-on") + text(d + 14, z + 16, "−", "middle", "pp-on") + line(d, z - v, d, z + v * (Math.exp(q) - 1), "pp-thin pp-dots") + small(d, y - 58 + 100, sym("d")) + text(340, y - 8, sym("r"), "end")
      + text(204, z - 40, `${kT} = ${(1 / q).toFixed(1)} ${sym("ε")}`, "start") + text(204, z - 18, `${sym("B", "2")} = ${virial(q) >= 0 ? "+" : "−"}${Math.abs(virial(q)).toFixed(2)} ${sym("b")}`, "start") + text(x + 5, z - 34, `(1 − e<tspan dy="-5" font-size="10">−${sym("φ")}/${kT}</tspan><tspan dy="5">)</tspan> ${sym("r")}²`, "start", "pp-small");
  },
};

// ---------- jumps between two states ----------
export const BALANCE = { p: [0.75, 0.25], nu: [1 / 9, 1 / 3], dots: 12, loop: 6 };
const balance: Picture = {
  entries: ["detailed-balance"], title: "As many jumps up as down", w: 360, h: 226, still: 0.5, loop: BALANCE.loop,
  alt: "Two levels, a lower one with nine dots and an upper one with three. Every so often one dot jumps up while another jumps down, so the numbers stay the same.",
  caption: "In equilibrium, state i holds 9 of 12 systems and state j only 3. A system in j must therefore jump back 3 times as readily for as many to go down as up: p_i ν_ij = p_j ν_ji. Among the 12 that makes one jump each way per second. Real jumps come at random times and balance only on average, not in pairs as drawn.",
  draw(t) {
    const hi = 62, lo = 172, k = Math.floor(t), f = Math.min(1, Math.max(0, (t - k - 0.2) / 0.6)), s = f * f * (3 - 2 * f), at = (i: number): number => 70 + i * 24;
    // one pair changes places in each second: the dot at place a of the lower level goes up as the dot at place b of the upper one comes down
    const a = (k * 4) % 9, b = k % 3, row = (m: number, y: number, skip: number, cls: string): string => range(0, m - 1, m - 1).map((i) => (i === skip ? "" : dot(at(i), y - 9, 8, cls))).join("");
    return line(50, hi, 310, hi, "pp-ground") + line(50, lo, 310, lo, "pp-ground") + row(3, hi, b, "pp-b pp-full") + row(9, lo, a, "pp-a pp-full") + dot(at(a) + (at(b) - at(a)) * s - 18 * Math.sin(Math.PI * s), lo - 9 + (hi - lo) * s, 8, `${s < 0.5 ? "pp-a" : "pp-b"} pp-full`) + dot(at(b) + (at(a) - at(b)) * s + 18 * Math.sin(Math.PI * s), hi - 9 + (lo - hi) * s, 8, `${s < 0.5 ? "pp-b" : "pp-a"} pp-full`)
      + text(316, hi + 5, sym("j"), "start") + text(316, lo + 5, sym("i"), "start") + text(316, lo + 24, "¾", "start") + text(316, hi + 24, "¼", "start") + text(180, 22, `down: ${sym("ν", "ji")} = ⅓ per second`) + text(180, 200, `up: ${sym("ν", "ij")} = 1/9 per second`) + small(180, 219, "¾ × 1/9 = ¼ × ⅓: one jump each way per second");
  },
};

// ---------- noise ----------
export const RESIST = [1, 4];
export const vrms = (R: number): number => 12.5 * Math.sqrt(R);
const johnson: Picture = {
  entries: ["johnson-noise-voltage"], title: "The hiss of a resistor", w: 360, h: 236, still: 0,
  alt: "Two jagged traces of noise voltage against time, one for a resistance R and one for four times that. The second swings twice as far. Dashed lines mark the root-mean-square value of each.",
  caption: "Each trace is the random voltage across a warm resistor, and the dashed lines lie one V_rms to each side of zero. Four times the resistance gives only twice the noise, and the same is true of four times the temperature in kelvin or the bandwidth. The resistor must be in equilibrium with its surroundings; the traces are made up, but their sizes are to scale.",
  draw() {
    const x = 78, w = 266;
    return RESIST.map((R, i) => {
      const y = 46 + i * 112, V = vrms(R);
      return line(x, y, x + w, y, "pp-thin") + [1, -1].map((s) => line(x, y - s * V, x + w, y - s * V, "pp-line pp-dash")).join("") + path(range(0, 1, 260).map((u) => [x + w * u, y - V * waver(u, 2 + i)]), i ? "pp-b" : "pp-a") + text(14, y - 4, `${i ? "4" : ""}${sym("R", "el")}`, "start") + text(14, y + 20, `${i ? "2 × " : ""}${sym("V", "rms")}`, "start", "pp-small");
    }).join("") + small(x + w, 232, "time", "end");
  },
};

// ---------- collisions ----------
/** Diameter of a molecule in drawing units, and molecules at rest as [along, across] from the line of flight. */
export const HIT = { d: 18, others: [[78, 12], [118, -40], [150, -14], [190, 36], [214, 6], [258, -30], [288, 15], [60, -34], [170, -48], [238, 46]] as Pt[] };
export const inTube = ([, b]: Pt): boolean => Math.abs(b) < HIT.d;
const tube: Picture = {
  entries: ["collision-frequency-gas", "mean-relative-speed"], title: "The tube a molecule sweeps out", w: 360, h: 236, still: 4, loop: 6,
  alt: "A molecule flies to the right and sweeps out a shaded band twice as wide as itself. The molecules whose centres lie in the band are marked as hits, the others are missed. Below, two velocity arrows at right angles with a longer arrow for their difference.",
  caption: "Two molecules of diameter d collide when their centres come within d, so the moving one sweeps out a tube of cross-section πd². Every centre inside it is a hit; here the others are held still and the path is kept straight. In a real gas they move too: at right angles two equal speeds v give a relative speed √2 v, and the average for a thin gas of one kind of molecule in equilibrium is also √2 times the average speed.",
  draw(t) {
    const x0 = 24, y = 72, R = HIT.d / 2, far = x0 + 310 * Math.min(1, t / 5);
    return box(x0, y - HIT.d, far - x0, 2 * HIT.d, "pp-area") + line(x0, y - HIT.d, far, y - HIT.d, "pp-dashed") + line(x0, y + HIT.d, far, y + HIT.d, "pp-dashed") + line(x0, y, far, y, "pp-thin pp-dash")
      + HIT.others.map((m) => { const X = x0 + m[0], Y = y + m[1], hit = inTube(m) && m[0] <= far - x0; return dot(X, Y, R, hit ? "pp-b pp-full" : "pp-nut") + (hit ? dot(X, Y, R + 4, "pp-b") : ""); }).join("") + dot(far, y, R, "pp-a pp-full")
      + span(16, y - HIT.d, 16, y, "") + small(16, y - HIT.d - 9, sym("d")) + text(350, 18, "hits are ringed", "end", "pp-small")
      + vector(60, 212, 62, 0, "pp-a") + vector(60, 212, 0, -62, "pp-c") + arrow(122, 212, 62, 152, "pp-b") + small(94, 229, `velocity ${sym("v")}`) + small(52, 184, sym("v"), "end") + text(112, 170, `relative velocity, √2 ${sym("v")}`, "start");
  },
};

// ---------- a mass on a spring ----------
/** x_rms in drawing units for a stiffness K, and four times K. */
export const jitterWidth = (K: number): number => 62 / Math.sqrt(K);
const jitter: Picture = {
  entries: ["thermal-position-spread", "equipartition"], title: "A mass that never quite rests", w: 360, h: 226, still: 0,
  alt: "Two parabolas of spring energy, a wide one for a soft spring and a narrow one for a spring four times as stiff. A level dashed line marks half k B T. It cuts the wide one twice as far from the middle as the narrow one.",
  caption: "The energy ½Kx² of a spring is, on average, ½k_B T in equilibrium, for classical motion. So the typical distance x_rms from rest is where the curve reaches that height. A spring 4 times as stiff jitters half as far, with the same average energy. The temperature is the same on both sides, and the sizes are enormously enlarged.",
  draw() {
    const y = 150, e = 56;
    return [1, 4].map((K, i) => {
      const c = 92 + i * 176, s = jitterWidth(K);
      return path(range(-1.45, 1.45, 60).map((q) => [c + s * q, y - e * q * q]).filter(([a]) => Math.abs(a! - c) <= 80) as Pt[], i ? "pp-b" : "pp-a") + line(c - 80, y - e, c + 80, y - e, "pp-line pp-dash") + line(c - 80, y, c + 80, y, "pp-thin") + [-1, 1].map((k) => line(c + k * s, y - e, c + k * s, y + 6, "pp-thin pp-dots")).join("")
        + span(c, y + 14, c + s, y + 14, "") + small(c + s / 2, y + 36, sym("x", "rms")) + text(c, 22, i ? `stiffness 4${sym("K")}` : `stiffness ${sym("K")}`)
        + line(c - 74, 196, c - 74, 220, "pp-ground") + coil(c - 74, c - 12, 208, 8, 7) + box(c - 12, 196, 24, 24);
    }).join("") + text(348, y - e - 8, `½${kT}`, "end", "pp-on");
  },
};

export const RANDOM: Picture[] = [shares, counts, bell, stirling, walker, cloud, fick, twoTimes, forget, noise, condensate, chain, square, valleys, isotherms, second, balance, johnson, tube, jitter];
