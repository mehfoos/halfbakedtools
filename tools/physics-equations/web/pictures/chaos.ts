// Drawings: non-linear motion and chaos, waves in the spinning ocean, piezoelectric crystals, superfluids, and two on guided waves.
import { arc, area, arrow, axes, box, DEG, dot, line, n, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const TAU = 2 * Math.PI;
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
const minus = (x: number | string): string => String(x).replace("-", "−");
/** Worked out once, when the drawing is first shown. */
const once = <T>(f: () => T): (() => T) => { let v: T | undefined; return () => (v ??= f()); };
/** The states of a system v̇ = f(v, t) after 0, 1, 2 … steps (Runge-Kutta). */
export function follow(f: (v: number[], t: number) => number[], v0: number[], dt: number, steps: number): number[][] {
  const add = (a: number[], b: number[], k: number): number[] => a.map((x, i) => x + k * b[i]!), out = [v0];
  for (let i = 0; i < steps; i++) {
    const v = out[i]!, t = i * dt, a = f(v, t), b = f(add(v, a, dt / 2), t + dt / 2), c = f(add(v, b, dt / 2), t + dt / 2), d = f(add(v, c, dt), t + dt);
    out.push(v.map((x, j) => x + (dt / 6) * (a[j]! + 2 * b[j]! + 2 * c[j]! + d[j]!)));
  }
  return out;
}
/** The state between two steps. */
const between = (run: number[][], j: number): number[] => { const i = Math.min(run.length - 2, Math.max(0, Math.floor(j))), u = Math.min(1, j - i); return run[i]!.map((x, k) => x + (run[i + 1]![k]! - x) * u); };
/** A round arrow about (x, y): counter-clockwise for turn = 1, clockwise for turn = −1. */
const curl = (x: number, y: number, r: number, turn: number, cls: string): string => { const a = turn > 0 ? 0.6 : Math.PI - 0.6, b = a + turn * 4.3, e = b + turn * 0.55; return arc(x, y, r, a, b, cls) + arrow(x + r * Math.cos(b), y - r * Math.sin(b), x + r * Math.cos(e), y - r * Math.sin(e), cls, 7); };
/** An arrow seen end on: a dot when it points at you, a cross when it points away. */
const endOn = (x: number, y: number, r: number, towards: boolean, cls: string): string => dot(x, y, r, cls) + (towards ? dot(x, y, r * 0.3, `${cls} pp-full`) : line(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, cls) + line(x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7, cls));

// ---------- resting points ----------
export const saddleNode = (mu: number, x: number): number => mu - x * x;
export const pitchfork = (mu: number, x: number): number => mu * x - x ** 3;
const RELEASED = { saddle: [[-0.7, 1.1], [0.3, 1.1], [0.3, -0.48], [0.3, -0.62], [0.75, 1.1], [0.75, -0.79], [0.75, -0.94]], fork: [[-0.7, 1.1], [-0.7, -1.1], [0.35, 0.07], [0.35, -0.07], [0.8, 1.1], [0.8, -1.1], [0.8, 0.05], [0.8, -0.05]] };
const released = once(() => ([[saddleNode, RELEASED.saddle], [pitchfork, RELEASED.fork]] as const).map(([f, starts]) => starts.map(([mu, x0]) => { const run = [x0!]; while (run.length < 600 && Math.abs(run[run.length - 1]!) < 1.15) run.push(follow(([x]) => [f(mu!, x!)], [run[run.length - 1]!], 0.02, 1)[1]![0]!); return { mu: mu!, run }; })));
const forks: Picture = {
  entries: ["saddle-node-bifurcation", "pitchfork-bifurcation"], title: "Where can it come to rest?", w: 360, h: 236, still: 2.6, loop: 6,
  alt: "Two graphs of the resting points x against the parameter mu. On the left there are none for negative mu, and a stable and an unstable branch for positive mu. On the right one stable line splits like a fork into two stable branches with an unstable line between them. Dots move up or down, away from the unstable lines and towards the stable ones.",
  caption: "Each dot is a system released at one value of the parameter μ. It moves up or down until it rests on a solid line, or leaves the picture. From a dashed line even a tiny push takes it away. On the left there is no resting place for negative μ; on the right one resting place splits in two, and the side of the first push decides.",
  draw(t) {
    const u = 66, v = 74, cy = 112, k = Math.min(599, (t / 6) * 640);
    return [96, 272].map((cx, i) => {
      const at = (mu: number, x: number): Pt => [cx + u * mu, cy - v * x], root = (s: number, cls: string): string => path(range(0, 1, 40).map((q) => at(q * q * 1.1, s * q * Math.sqrt(1.1))), cls);
      return rect(cx - 76, cy - 86, 152, 172, "pp-frame") + line(cx, cy - 86, cx, cy + 86, "pp-thin") + (i ? line(...at(-1.15, 0), cx, cy, "pp-a") + line(cx, cy, ...at(1.15, 0), "pp-b pp-dash") + root(1, "pp-a") + root(-1, "pp-a") : line(cx - 76, cy, cx + 76, cy, "pp-thin") + root(1, "pp-a") + root(-1, "pp-b pp-dash"))
        + released()[i]!.map(({ mu, run }) => { const gone = Math.abs(run[run.length - 1]!) >= 1.15, j = Math.min(run.length - 1, Math.floor(k)); return line(...at(mu, run[0]!), ...at(mu, run[j]!), "pp-line") + (gone && j === run.length - 1 ? "" : dot(...at(mu, run[j]!), 4, "pp-line pp-full")); }).join("")
        + text(cx, 18, i ? "pitchfork" : "saddle-node") + text(cx, cy + 103, "0", "middle", "pp-small") + text(cx + 70, cy + 103, sym("μ")) + text(cx - 82, cy - 74, sym("x"), "end");
    }).join("") + line(66, 229, 92, 229, "pp-a") + text(98, 233, "stable", "start", "pp-small") + line(196, 229, 222, 229, "pp-b pp-dash") + text(228, 233, "unstable", "start", "pp-small");
  },
};

/** Four systems ẋ = ax + by, ẏ = cx + dy: a, b, c, d. */
export const PLANES = [{ A: [-1.5, 0.5, 0.5, -1.5], T: 4 }, { A: [-0.2, -1, 1, -0.2], T: 12 }, { A: [0.2, -1, 1, 0.2], T: 9.2 }, { A: [0, 1, 1, 0], T: 4 }];
export const trace = ([a, , , d]: number[]): number => a! + d!;
export const det = ([a, b, c, d]: number[]): number => a! * d! - b! * c!;
const planeRuns = once(() => PLANES.map(({ A, T }, i) => {
  const starts: number[][] = i === 0 ? range(0, 7, 7).map((k) => [Math.cos((k + 0.5) * 45 * DEG), Math.sin((k + 0.5) * 45 * DEG)]) : i === 1 ? [[1, 0], [-1, 0]] : i === 2 ? [[0.16, 0], [-0.16, 0]] : [-1, 1].flatMap((s) => [-12, 12].map((d) => [s * Math.cos((135 + d) * DEG), s * Math.sin((135 + d) * DEG)]));
  return starts.map((s) => follow(([x, y]) => [A[0]! * x! + A[1]! * y!, A[2]! * x! + A[3]! * y!], s, T / 200, 200).filter(([x, y]) => Math.hypot(x!, y!) < 1.03));
}));
const portraits: Picture = {
  entries: ["stability-two-dimensions"], title: "Four ways to behave near a resting point", w: 360, h: 196, still: 1, loop: 6,
  alt: "Four round windows with paths near a resting point in the middle. In the first all paths run in without going round. In the second they spiral in. In the third they spiral out. In the fourth they come close and then turn away. Below each are the trace, the determinant and the growth rates.",
  caption: "The state of each system is a point in a plane, with x to the right and y upwards, and the resting point is in the middle. Two growth rates below zero bring every path home. One above zero is enough to lead almost every path away. If the growth rates are not ordinary numbers, the paths go round, and the sign of the trace tells whether they go in or out.",
  draw(t) {
    return planeRuns().map((runs, i) => {
      const cx = 46 + i * 89.3, cy = 48, R = 40, { A } = PLANES[i]!, tr = trace(A), d = det(A), root = Math.sqrt(tr * tr / 4 - d), at = ([x, y]: number[]): Pt => [cx + R * x!, cy - R * y!];
      return dot(cx, cy, R, "pp-nut") + runs.map((r) => path(r.filter((_, k) => k % 4 === 0).map(at), "pp-front") + [0, 0.5].map((o) => dot(...at(between(r, (((t / 6) * 2 + o) % 1) * (r.length - 1))), 2.6, "pp-a pp-full")).join("")).join("") + dot(cx, cy, 3, "pp-b pp-full")
        + text(cx, 110, i < 2 ? "stable" : "unstable") + text(cx, 134, `tr = ${minus(Math.round(tr * 10) / 10)}`, "middle", "pp-small") + text(cx, 154, `det = ${minus(d.toFixed(d % 1 ? 2 : 0))}`, "middle", "pp-small") + text(cx, 178, root >= 0 ? `${sym("λ")} = ${minus(tr / 2 + root)}, ${minus(tr / 2 - root)}` : `${sym("λ")} not real`, "middle", "pp-small");
    }).join("");
  },
};

/** Size of the swing after the time τ, for ṙ = μr − r³. It goes round by one radian in each unit of time. */
export const HOPF = { mu: 0.15, T: 6 * Math.PI };
export const swing = (mu: number, r0: number, tau: number): number => { const g = Math.exp(2 * mu * tau); return r0 * Math.sqrt((mu * g) / (mu + r0 * r0 * (g - 1))); };
const hopf: Picture = {
  entries: ["hopf-bifurcation"], title: "A swing that starts by itself", w: 360, h: 208, still: 7.9, loop: 8,
  alt: "Two planes seen from above. On the left, for a negative mu, a path spirals into the middle. On the right, for a positive mu, one path spirals outwards from near the middle and another inwards from far away, and both end on the same circle of radius root mu.",
  caption: "The two numbers that describe the system are a point in a plane, and r is its distance from the resting point in the middle. For negative μ every swing dies away. For positive μ a tiny swing grows and a wide one shrinks, until both go round on the same circle of radius √μ. Here μ is −0.15 and +0.15.",
  draw(t) {
    const cy = 92, k = 122, end = (t / 8) * HOPF.T;
    const run = (cx: number, mu: number, r0: number, a0: number, cls: string): string => { const at = (q: number): Pt => { const r = k * swing(mu, r0, q); return [cx + r * Math.cos(a0 + q), cy - r * Math.sin(a0 + q)]; }; return (end > 0.05 ? path(range(0, end, 2 + Math.floor(end * 9)).map(at), cls) : "") + dot(...at(end), 4.5, `${cls.split(" ")[0]} pp-full`); };
    const R = k * Math.sqrt(HOPF.mu), c2 = 268;
    return [92, c2].map((cx) => line(cx - 84, cy, cx + 84, cy, "pp-thin") + line(cx, cy - 84, cx, cy + 84, "pp-thin")).join("") + run(92, -HOPF.mu, 0.64, 0, "pp-a") + dot(c2, cy, R, "pp-c") + run(c2, HOPF.mu, 0.1, Math.PI, "pp-a") + run(c2, HOPF.mu, 0.64, 0, "pp-b pp-dash")
      + line(c2, cy, c2 - R * Math.cos(50 * DEG), cy + R * Math.sin(50 * DEG), "pp-line") + text(c2 - 68, cy + 78, `√${sym("μ")}`, "middle", "pp-on") + line(c2 - 56, cy + 67, c2 - R * Math.cos(50 * DEG) - 2, cy + R * Math.sin(50 * DEG) + 2, "pp-thin")
      + text(92, 200, `${sym("μ")} below 0`) + text(c2, 200, `${sym("μ")} above 0`);
  },
};

export const POL = { mu: 0.4, starts: [0.1, 4], T: 34 };
export const pol = (x0: number, steps = 1700): number[][] => follow(([x, v]) => [v!, -POL.mu * (x! * x! - 1) * v! - x!], [x0, 0], POL.T / steps, steps);
const polRuns = once(() => POL.starts.map((x0) => pol(x0).filter((_, i) => i % 5 === 0)));
const vanDerPol: Picture = {
  entries: ["van-der-pol-oscillator"], title: "Two starts, one swing", w: 360, h: 224, still: 0,
  alt: "Two graphs of the displacement x against time. The upper one starts with a tiny swing that grows. The lower one starts with a wide swing that shrinks. Both end between the same two dashed lines at about plus and minus 2. A band between minus 1 and 1 is shaded.",
  caption: "The same oscillator is started twice, once almost at rest and once pulled far out. Inside the shaded band, x between −1 and 1, it is fed with energy. Outside it loses energy. Both starts end in the same steady swing, which for weak damping (here μ is 0.4 times ω₀) reaches out to about 2.",
  draw() {
    const x0 = 40, W = 304, k = 11.5;
    return polRuns().map((run, i) => {
      const y = [44, 158][i]!;
      return rect(x0, y - k, W, 2 * k, "pp-area-b") + [2, -2].map((q) => line(x0, y - q * k, x0 + W, y - q * k, "pp-line pp-dash")).join("") + line(x0, y - 48 + (i ? 0 : 12), x0, y + (i ? 48 : 36), "pp-thin") + path(run.map(([x], j) => [x0 + (W * j) / (run.length - 1), y - k * x!]), "pp-a")
        + [2, -2].map((q) => text(x0 - 6, y - q * k + 5, minus(q), "end", "pp-small")).join("");
    }).join("") + arrow(x0, 212, x0 + W, 212, "pp-thin", 7) + small(x0 + W / 2, 217, `time ${sym("t")}`) + text(14, 14, sym("x")) + text(14, 124, sym("x"));
  },
};

/** Duffing oscillator: friction δ, stiffening ε, driving force γ, and the frequency ω of the two swings that are shown. */
export const DUFF = { delta: 0.1, eps: 0.2, gamma: 0.25, omega: 1.2 };
/** The two frequencies at which the steady swing has the size A, if the swing is taken as a pure cosine. */
export const swingAt = (A: number): number[] => { const { delta: d, eps, gamma: g } = DUFF, a = 1 + 0.75 * eps * A * A, p = a - (d * d) / 2, q = Math.sqrt(Math.max(0, p * p - a * a + (g / A) ** 2)); return [p - q, p + q].map((w) => Math.sqrt(Math.max(0, w))); };
export const duffPeak = ((): number => { let lo = 0.5, hi = 10; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = 1 + 0.75 * DUFF.eps * m * m, p = a - DUFF.delta ** 2 / 2; if (p * p - a * a + (DUFF.gamma / m) ** 2 > 0) lo = m; else hi = m; } return lo; })();
/** The last three rounds of the force, after 60 rounds, for a start in a low and in a high swing. */
export const duffRuns = once(() => [[0, 0], [2.2, 0]].map((v0) => { const P = TAU / DUFF.omega; return follow(([x, v], t) => [v!, DUFF.gamma * Math.cos(DUFF.omega * t) - DUFF.delta * v! - x! - DUFF.eps * x! ** 3], v0, P / 60, 60 * 63).slice(60 * 60).map(([x]) => x!); }));
const duffing: Picture = {
  entries: ["duffing-oscillator"], title: "One push, two possible swings", w: 360, h: 226, still: 0,
  alt: "Left: the size of the swing against the frequency of the force. The peak leans to the right so far that a line at one frequency meets the curve in a high and a low point. Right: the two swings at that frequency against time, one about three times as high as the other.",
  caption: "Here the spring gets stiffer as it is stretched, so a wide swing keeps time with a faster force and the peak leans over. At the marked frequency the same force can keep up a wide swing or a small one, and the start decides which. On the dashed part no swing stays: it is unstable. The curve takes the swing as a pure cosine, which is very nearly true here.",
  draw() {
    const x0 = 34, y0 = 178, X = (w: number): number => x0 + ((w - 0.7) / 0.7) * 166, k = 62, Y = (A: number): number => y0 - k * A, As = range(0.12, duffPeak, 300), hi = As.map((A) => swingAt(A)[1]!), fold = hi.indexOf(Math.min(...hi)), top = hi.indexOf(Math.max(...hi.slice(fold)));
    const low = As.map((A): Pt => [X(swingAt(A)[0]!), Y(A)]), high = As.map((A, i): Pt => [X(hi[i]!), Y(A)]), inside = (p: Pt[]): Pt[] => p.filter(([x]) => x >= x0 && x <= x0 + 166), w = DUFF.omega;
    const runs = duffRuns(), x1 = 232, y1 = 92, sizes = runs.map((r) => (Math.max(...r) - Math.min(...r)) / 2);
    return axes(x0, y0, 178, 166, "", "") + text(x0 + 8, 22, "size of the swing", "start", "pp-small") + [0.8, 1, 1.2].map((q) => line(X(q), y0, X(q), y0 + 5, "pp-line") + text(X(q), y0 + 19, String(q), "middle", "pp-small")).join("") + [1, 2].map((q) => line(x0 - 4, Y(q), x0, Y(q), "pp-line") + text(x0 - 8, Y(q) + 5, String(q), "end", "pp-small")).join("") + text(x0 + 84, y0 + 39, `frequency ${sym("ω")} of the force`, "middle", "pp-small")
      + path(inside(low), "pp-a") + path(high.slice(top), "pp-a") + path(high.slice(fold, top + 1), "pp-b pp-dash") + path(inside(high.slice(0, fold + 1)), "pp-a") + line(X(w), y0, X(w), 34, "pp-thin") + sizes.map((A, i) => dot(X(w), Y(A), 4.5, `${i ? "pp-a" : "pp-c"} pp-full`)).join("")
      + arrow(x1, y1, 352, y1, "pp-thin", 7) + line(x1, y1 - 66, x1, y1 + 66, "pp-thin") + text(x1 - 6, 34, sym("x"), "end") + runs.map((r, i) => path(r.filter((_, j) => j % 3 === 0 && j <= 162).map((q, j): Pt => [x1 + (j * 3 * 114) / 162, y1 - 28 * q]), i ? "pp-a" : "pp-c")).join("") + small(296, 176, "both keep time") + small(296, 194, "with the same force");
  },
};

/** How many times longer the wide swing takes than a tiny one: exact, by the arithmetic-geometric mean. */
export const stretched = (th: number): number => { let a = 1, b = Math.cos(th / 2); for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return 1 / a; };
/** The angle at which the true period is 8/7 of that of a tiny swing. */
export const WIDE = ((): number => { let lo = 0.1, hi = 3; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (stretched(m) < 8 / 7) lo = m; else hi = m; } return lo; })();
const wideRun = once(() => follow(([a, v]) => [v!, -TAU * TAU * Math.sin(a!)], [WIDE, 0], 0.005, 1600));
const pendulums: Picture = {
  entries: ["pendulum-period-large-swing"], title: "The wide swing falls behind", w: 360, h: 236, still: 3.5, loop: 8,
  alt: "Two pendulums of the same length. One swings only a little, the other out to about 81 degrees. Below, two curves show their angles in time. They start together, and the wide swing drops further and further back, until it has made 7 swings while the other has made 8.",
  caption: "Both pendulums have the same length l and are let go together, without air or friction. Below, each angle is drawn as a share of its largest value. The wide one starts from 81° and makes 7 swings while the other makes 8: its period is 14 % longer. The formula, the first step beyond small angles, gives 13 %.",
  draw(t) {
    const L = 84, a1 = 7 * DEG * Math.cos(TAU * t), a2 = between(wideRun(), t / 0.005)[0]!, bob = (x: number, a: number, cls: string): string => line(x, 16, x + L * Math.sin(a), 16 + L * Math.cos(a), "pp-line") + dot(x + L * Math.sin(a), 16 + L * Math.cos(a), 9, `${cls} pp-full`), x0 = 26, u = 40, y = 178, k = 32;
    return [70, 236].map((x) => line(x - 26, 16, x + 26, 16, "pp-ground") + line(x, 16, x, 16 + L, "pp-thin pp-dash")).join("") + line(236, 16, 236 + L * Math.sin(WIDE), 16 + L * Math.cos(WIDE), "pp-thin pp-dash") + arc(236, 16, 40, -90 * DEG, WIDE - 90 * DEG, "pp-thin") + bob(70, a1, "pp-a") + bob(236, a2, "pp-b") + text(270, 58, sym("θ", "i"), "start", "pp-on")
      + line(x0, y, x0 + 8 * u + 6, y, "pp-thin") + line(x0, y - k - 4, x0, y + k + 4, "pp-thin") + path(range(0, 8, 320).map((q) => [x0 + u * q, y - k * Math.cos(TAU * q)]), "pp-a") + path(range(0, 8, 320).map((q) => [x0 + u * q, y - (k * between(wideRun(), q / 0.005)[0]!) / WIDE]), "pp-b pp-dash")
      + dot(x0 + u * t, y - (k * a1) / (7 * DEG), 4, "pp-a pp-full") + dot(x0 + u * t, y - (k * a2) / WIDE, 4, "pp-b pp-full") + small(x0 + 4 * u, 231, "time") + small(x0 - 8, y - k + 5, "1", "end") + small(x0 - 8, y + 5, "0", "end");
  },
};

// ---------- the Lorenz equations ----------
export const LORENZ = { sigma: 10, rho: 28, beta: 8 / 3, off: 1e-4, lambda: 0.906, T: 24 };
export const lorenz = ([x, y, z]: number[]): number[] => [LORENZ.sigma * (y! - x!), x! * (LORENZ.rho - z!) - y!, x! * y! - LORENZ.beta * z!];
export const twins = once(() => { const s = follow(lorenz, [1, 1, 20], 0.01, 3993)[3993]!, run = (d: number): number[][] => follow(lorenz, [s[0]! + d, s[1]!, s[2]!], 0.01, LORENZ.T * 100); return [run(0), run(LORENZ.off)]; });
export const apart = (i: number): number => { const [a, b] = twins(); return Math.hypot(...a![i]!.map((x, k) => x - b![i]![k]!)); };
const wings = (v: number[]): Pt => [102 + 4.4 * v[0]!, 200 - 3.7 * v[2]!];
const butterfly = once(() => twins().map((r) => path(r.filter((_, i) => i % 3 === 0).map(wings), "pp-thin")).join(""));
const gapCurve = once(() => range(0, LORENZ.T * 100, 240).map((i): Pt => [246 + (i / 100) * 4.2, 70 - 22 * Math.log10(apart(i))]));
const lorenzTwins: Picture = {
  entries: ["lorenz-equation-x", "lorenz-equation-y", "lorenz-equation-z", "lyapunov-exponent"], title: "Almost the same start", w: 360, h: 236, still: 5.6, loop: 8,
  alt: "Left: the path of the Lorenz system, drawn as z against x, looks like the two wings of a butterfly. Two dots start together and end up on different wings. Right: their distance on a scale in powers of ten climbs along a straight line from one ten-thousandth to about twenty, and then levels off.",
  caption: "The thin line is where the three Lorenz equations lead, seen as z against x, with σ = 10, ρ = 28 and β = 8/3. Two dots start only 0.0001 apart. Their distance δ, on a scale in powers of ten, climbs in jumps beside the dashed line, whose steepness is the Lyapunov exponent λ, about 0.9: that is the average over many starts, and this start was picked because it stays close to it. Growth ends when δ is as large as the wings.",
  draw(t) {
    const j = (t / 8) * LORENZ.T * 100, [a, b] = twins(), tail = (r: number[][], cls: string): string => (j > 4 ? path(range(Math.max(0, j - 45), j, 30).map((q) => wings(between(r, q))), cls) : "") + dot(...wings(between(r, j)), 5, `${cls} pp-full`), x0 = 246, y = (e: number): number => 70 - 22 * e, g = gapCurve(), m = Math.max(1, Math.floor(j / 10));
    return butterfly() + tail(b!, "pp-b") + tail(a!, "pp-a") + arrow(6, 212, 196, 212, "pp-thin", 7) + text(190, 230, sym("x")) + arrow(10, 216, 10, 16, "pp-thin", 7) + text(18, 24, sym("z"), "start")
      + line(x0, y(-5), x0, 28, "pp-thin") + arrow(x0, y(-5), 354, y(-5), "pp-thin", 7) + [[1, "10"], [0, "1"], [-2, "0.01"], [-4, "10⁻⁴"]].map(([e, s]) => line(x0 - 4, y(e as number), x0, y(e as number), "pp-line") + text(x0 - 7, y(e as number) + 5, s as string, "end", "pp-small")).join("")
      + [10, 20].map((q) => line(x0 + 4.2 * q, y(-5), x0 + 4.2 * q, y(-5) + 4, "pp-line") + text(x0 + 4.2 * q, y(-5) + 18, String(q), "middle", "pp-small")).join("") + text(x0 + 50, 215, `time ${sym("t")}`, "middle", "pp-small") + line(x0 + 4.2 * 2.54, y(-4), x0 + 4.2 * 13.54, y(-4 + (LORENZ.lambda * 11) / Math.LN10), "pp-b pp-dash") + path(g.slice(0, m + 1), "pp-a") + text(x0 - 6, 16, `distance ${sym("δ")}`, "start", "pp-small") + text(x0 + 52, 132, `slope ${sym("λ")}`, "start", "pp-small");
  },
};

/** A layer heated from below, as the Lorenz equations keep it: a roll is √2 times as wide as the layer is high. */
export const LAYER = { rho: [0.7, 2], beta: 8 / 3 };
export const steadyRoll = (rho: number): { x: number; y: number; z: number } => { const x = rho > 1 ? Math.sqrt(LAYER.beta * (rho - 1)) : 0; return { x, y: x, z: Math.max(0, rho - 1) }; };
/** Temperature between 1 at the bottom and 0 at the top, at a place in units of a roll across and of the layer upwards. */
export const warmth = (rho: number, s: number, h: number): number => { const { y, z } = steadyRoll(rho); return 1 - h + (Math.SQRT2 * y * Math.cos(Math.PI * s) * Math.sin(Math.PI * h) - z * Math.sin(TAU * h)) / (Math.PI * rho); };
/** The line on which f has the value c, in small pieces over a grid. */
function contour(f: (a: number, b: number) => number, c: number, A: number, na: number, nb: number, at: (a: number, b: number) => Pt): string {
  let d = "";
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
    const p: Pt[] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => [(A * u!) / na, v! / nb]), q = p.map(([a, b]) => f(a, b) - c), cut: Pt[] = [];
    for (let e = 0; e < 4; e++) { const u = q[e]!, v = q[(e + 1) % 4]!; if (u > 0 !== v > 0) { const w = u / (u - v), a = p[e]!, b = p[(e + 1) % 4]!; cut.push(at(a[0] + w * (b[0] - a[0]), a[1] + w * (b[1] - a[1]))); } }
    if (cut.length > 1) d += `M${n(cut[0]![0])} ${n(cut[0]![1])}L${n(cut[1]![0])} ${n(cut[1]![1])}`;
  }
  return d;
}
const ROLL = { w: 104, h: 104 / Math.SQRT2, x0: 24, top: [26, 142] };
const layerLines = once(() => LAYER.rho.map((rho, i) => `<path d="${[0.2, 0.4, 0.6, 0.8].map((c) => contour((s, h) => warmth(rho, s, h), c, 3, 60, 16, (s, h) => [ROLL.x0 + ROLL.w * s, ROLL.top[i]! + ROLL.h * (1 - h)])).join("")}" class="pp-b"/>`));
/** Two paths round a roll, and the time of a round in the same units. */
const rollPaths = once(() => { const go = (s0: number): { run: number[][]; T: number } => { const r = follow(([s, h]) => [-Math.sin(Math.PI * s!) * Math.cos(Math.PI * h!), Math.cos(Math.PI * s!) * Math.sin(Math.PI * h!)], [s0, 0.5], 0.005, 2400), k = r.findIndex(([, h], j) => j > 20 && h! >= 0.5 && r[j - 1]![1]! < 0.5); return { run: r.slice(0, k + 1), T: k * 0.005 }; }; const near = go(0.68 - 0.36); let lo = 0.01, hi = 0.3; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (go(m).T / near.T > 1.25) lo = m; else hi = m; } return [near, go(lo)]; });
const rolls: Picture = {
  entries: ["rayleigh-number", "lorenz-equation-x", "lorenz-equation-y", "lorenz-equation-z"], title: "Heated from below: at rest, or rolling", w: 360, h: 240, still: 0.6, loop: 6,
  alt: "Two layers of water between a hot plate below and a cold plate above. In the upper one, heated gently, the dots stand still and the lines of equal temperature are level. In the lower one the water turns in three rolls, and the lines of equal temperature bend up where it rises and down where it sinks.",
  caption: "ρ is the Rayleigh number divided by the value at which the layer starts to move. Below 1 heat only creeps through water at rest; above 1 the water turns in rolls and carries heat up. In the Lorenz equations x is the strength of the rolling, y how much warmer the rising water is than the sinking water, and z how far the temperature is from falling evenly. Brown lines join places of equal temperature in this simplified model.",
  draw(t) {
    const { w, h, x0, top } = ROLL;
    return LAYER.rho.map((rho, i) => {
      const y = top[i]!, at = (s: number, q: number): Pt => [x0 + w * s, y + h * (1 - q)], dots = rollPaths().flatMap(({ run }, k) => { const m = [4, 5][k]!; return range(0, m - 1, m - 1).flatMap((j) => { const f = (j / m + (i ? t / 6 : 0) * (4 / m)) % 1, [s, q] = between(run, f * (run.length - 1)); return [0, 1, 2].map((r) => dot(...at(r % 2 ? r + 1 - s! : r + s!, q!), 2.8, "pp-a pp-full")); }); }).join("");
      return rect(x0, y, 3 * w, h, "pp-water") + layerLines()[i] + dots + line(x0, y, x0 + 3 * w, y, "pp-ground") + line(x0, y + h, x0 + 3 * w, y + h, "pp-ground") + text(x0, y - 8, i ? `${sym("ρ")} = 2: rolls` : `${sym("ρ")} = 0.7: at rest`, "start") + text(x0 + 3 * w, y - 8, "cold plate", "end", "pp-small") + text(x0 + 3 * w, y + h + 16, "hot plate", "end", "pp-small");
    }).join("");
  },
};

// ---------- steps ----------
export const MAPS = [2.8, 3.2], MAP_START = [0.12, 0.15];
export const logistic = (r: number, x: number): number => r * x * (1 - x);
export const steady = (r: number): number => (r - 1) / r;
const webs = once(() => MAPS.map((r, k) => { let x = MAP_START[k]!; const p: Pt[] = [[x, 0]]; for (let i = 0; i < 10; i++) { const y = logistic(r, x); p.push([x, y], [y, y]); x = y; } return p; }));
const cobweb: Picture = {
  entries: ["logistic-map", "logistic-map-steady-value", "map-error-step"], title: "Each result goes back in", w: 360, h: 228, still: 8, loop: 8,
  alt: "Two graphs of the next value against the value now. A zigzag line runs between the hump-shaped curve and the slanted line on which both values are equal. On the left it closes in on the point where they cross. On the right it ends in a square round that point.",
  caption: "From a value x go up to the curve to find the next value, then across to the slanted line, where it becomes the new x. The growth number r (μ on the page of the steady value) is 2.8 on the left and 3.2 on the right. At the crossing x* nothing changes any more. On the left the slope of the curve there is −0.8, so each step makes the error smaller. On the right it is −1.2: the error grows until the value jumps to and fro between two numbers.",
  draw(t) {
    const S = 136, y0 = 168, web = webs();
    return MAPS.map((r, i) => {
      const x0 = 28 + i * 176, at = ([x, y]: Pt): Pt => [x0 + S * x, y0 - S * y], q = Math.min(20, (t / 7) * 20), k = Math.floor(q), p = web[i]!, a = p[k]!, b = p[Math.min(20, k + 1)]!, here: Pt = [a[0] + (q - k) * (b[0] - a[0]), a[1] + (q - k) * (b[1] - a[1])], s = steady(r);
      return axes(x0, y0, S + 14, S + 12, "", "") + path(range(0, 1, 50).map((x) => at([x, logistic(r, x)])), "pp-a") + line(...at([0, 0]), ...at([1, 1]), "pp-line") + path([...p.slice(0, k + 1), here].map(at), "pp-b") + dot(...at(here), 3.6, "pp-b pp-full") + line(...at([s, 0]), ...at([s, s]), "pp-thin pp-dash") + text(at([s, 0])[0], y0 + 19, `${sym("x")}*`) + text(at([MAP_START[i]!, 0])[0], y0 + 19, "start", "middle", "pp-small") + text(x0 + S + 10, y0 + 19, sym("x"), "end")
        + text(x0 + 8, 24, `next ${sym("x")}`, "start", "pp-small") + text(x0 + S / 2, y0 + 45, `${sym("r")} = ${r}: ${i ? "to and fro" : "settles"}`);
    }).join("");
  },
};

export const DOUBLINGS = [3, 1 + Math.sqrt(6), 3.54409];
/** The values that the logistic map ends up visiting. */
export function visited(r: number, keep = 128): number[] { let x = 0.4; for (let i = 0; i < 6000; i++) x = logistic(r, x); const out: number[] = []; for (let i = 0; i < keep; i++) out.push((x = logistic(r, x))); return out; }
const tree = once(() => {
  const X = (r: number): number => 32 + ((r - 2.9) / 0.7) * 312, Y = (x: number): number => 172 - ((x - 0.3) / 0.62) * 150;
  const cuts = [2.9, ...DOUBLINGS, 3.5644], branches = cuts.slice(0, 4).flatMap((a, i) => { const m = 2 ** i, rs = range(0, 1, i < 2 ? 40 : 10).map((u) => a + 1e-5 + (cuts[i + 1]! - a - 2e-5) * u * u * (i ? 1 : 0) + (i ? 0 : (cuts[1]! - a - 2e-3) * u)), sets = rs.map((r) => { return visited(r, m).sort((p, q) => p - q); }); return range(0, m - 1, Math.max(1, m - 1)).slice(0, m).map((j) => path(sets.map((v, k): Pt => [X(rs[k]!), Y(v[j]!)]), "pp-ring")); }).join("");
  let d = "";
  for (let px = X(3.5648); px <= 344; px += 0.8) { const ys = [...new Set(visited(2.9 + ((px - 32) / 312) * 0.7, 300).map((x) => Math.round(Y(x))))].sort((a, b) => a - b); for (let i = 0; i < ys.length; i++) { const s = ys[i]!; while (ys[i + 1] === ys[i]! + 1) i++; d += `M${n(px)} ${s - 0.5}V${ys[i]! + 0.5}`; } }
  return { X, svg: branches + `<path d="${d}" class="pp-front"/>` };
});
const doubling: Picture = {
  entries: ["feigenbaum-ratio", "logistic-map"], title: "Each doubling comes sooner than the last", w: 360, h: 236, still: 0,
  alt: "The values that the logistic map ends up visiting, against its growth number mu from 2.9 to 3.6. One line splits into two at 3, each of these into two at 3.449, and again at 3.544. At the right edge the lines blur into bands. Brackets below show that the second gap is almost five times as short as the first.",
  caption: "For each growth number μ (called r in the map itself) the lines show the values that x ends up visiting: one, then 2, 4 and 8 in turn. The first gap between two doublings is 0.449 and the next 0.095, so δ = 4.75. Further on the ratio tends to 4.669. Beyond about 3.57 the values are chaotic for most μ, with no rhythm at all.",
  draw() {
    const { X, svg } = tree(), y = 188, [a, b, c] = DOUBLINGS.map(X) as [number, number, number];
    return svg + line(32, 176, 348, 176, "pp-line") + line(32, 14, 32, 176, "pp-line") + text(22, 28, sym("x"), "end") + DOUBLINGS.map((r) => line(X(r), 18, X(r), y, "pp-thin pp-dash")).join("") + span(a, y + 6, b, y + 6, "") + span(b, y + 6, c, y + 6, "")
      + text((a + b) / 2, y + 22, "0.449", "middle", "pp-small") + text((b + c) / 2 - 3, y + 22, "0.095", "middle", "pp-small") + text(a, y + 41, "3", "middle", "pp-small") + text(b - 6, y + 41, "3.449", "middle", "pp-small") + text(c + 12, y + 41, "3.544", "middle", "pp-small") + text(346, y + 22, sym("μ"), "end") + text(54, 78, "1", "middle", "pp-small pp-on") + text(150, 100, "2 values", "middle", "pp-small pp-on") + text(298, 100, "4", "middle", "pp-small pp-on");
  },
};

/** Which small boxes out of m by m does each shape touch? A line, a triangle made of three copies of itself, and a full square. */
export const SHAPES = [{ name: "line", D: 1, in: (_: number, j: number): boolean => j === 1 }, { name: "gasket", D: Math.log(3) / Math.log(2), in: (i: number, j: number): boolean => (i & j) === 0 }, { name: "square", D: 2, in: (): boolean => true }];
export const boxes = (s: number, m: number): Pt[] => range(0, m - 1, m - 1).flatMap((i) => range(0, m - 1, m - 1).map((j): Pt => [i, j])).filter(([i, j]) => SHAPES[s]!.in(i, j));
const counting: Picture = {
  entries: ["box-counting-dimension"], title: "Halve the boxes and count again", w: 360, h: 236, still: 0,
  alt: "Three shapes covered with boxes of a quarter and an eighth of their size. A straight line needs 4 and then 8 boxes. A triangle with holes at every scale needs 9 and then 27. A full square needs 16 and then 64.",
  caption: "Only boxes that touch the shape count. With boxes half as wide, the line needs 2 times as many, the square 4 times and the triangle with holes 3 times, so its dimension is ln 3/ln 2 = 1.585. The triangle is made of three half-size copies of itself, again and again; only the larger holes are drawn.",
  draw() {
    const S = 80;
    return SHAPES.map((shape, s) => {
      const x0 = 22 + s * 118;
      return [4, 8].map((m, row) => {
        const y0 = 6 + row * 104, u = S / m, k = S / 16, all = boxes(s, m);
        const fill = s === 0 ? line(x0, y0 + S - S / 4 - S / (2 * m), x0 + S, y0 + S - S / 4 - S / (2 * m), "pp-a") : s === 2 ? rect(x0, y0, S, S, "pp-area") : boxes(1, 16).map(([i, j]) => area([[x0 + i * k, y0 + S - j * k], [x0 + (i + 1) * k, y0 + S - j * k], [x0 + i * k, y0 + S - (j + 1) * k]], "pp-a pp-head")).join("");
        return fill + (s === 0 ? range(0, m - 1, m - 1).map((i) => rect(x0 + i * u, y0 + S - S / 4 - u, u, u, "pp-frame")).join("") : all.map(([i, j]) => rect(x0 + i * u, y0 + S - (j + 1) * u, u, u, "pp-frame")).join("")) + text(x0 + S / 2, y0 + S + 16, `${all.length} boxes`, "middle", "pp-small");
      }).join("") + text(x0 + S / 2, 230, `${sym("D")} = ${s === 1 ? shape.D.toFixed(3) : shape.D}`);
    }).join("") + ["1/4", "1/8"].map((e, i) => text(8, 22 + 104 * i, `${sym("ε")} = ${e}`, "start")).join("");
  },
};

/** Three oscillators, their own speeds in radians per second, and the two strengths of the pull. */
export const FLIES = { omega: [1.9, 2.3, 2.75], start: [0, 1.4, 2.8], K: [0.15, 1.1], T: 8 };
export const flies = once(() => FLIES.K.map((K) => follow((th) => th.map((a, i) => FLIES.omega[i]! + (K / 3) * th.reduce((s, b) => s + Math.sin(b - a), 0)), FLIES.start, 0.02, FLIES.T * 50)));
const kuramoto: Picture = {
  entries: ["kuramoto-model"], title: "Falling into step", w: 360, h: 240, still: 6.6, loop: 8,
  alt: "Two clock faces with three numbered dots going round. With a weak pull the dots go round at their own speeds and spread out. With a strong pull they gather and go round together. Below, their lead or lag against their average keeps changing on the left and becomes steady on the right.",
  caption: "Each dot goes round its cycle, and 3 would by itself be the fastest. The curves show how far each one is ahead of the average of the three. With a weak pull K they keep drifting apart. With a strong pull they fall into step and move at one speed, the faster ones a little ahead.",
  draw(t) {
    const R = 44, cy = 54, y = 170, x = (i: number): number => 20 + i * 178, cls = ["pp-a", "pp-b", "pp-c"], dash = ["", " pp-dash", " pp-dots"];
    return flies().map((run, i) => {
      const cx = x(i) + 72, th = between(run, t * 50), j = Math.max(2, Math.floor(t * 50)), lead = (v: number[], k: number): number => v[k]! - (v[0]! + v[1]! + v[2]!) / 3;
      return dot(cx, cy, R, "pp-thin") + th.map((a, k) => { const px = cx + R * Math.cos(a), py = cy - R * Math.sin(a); return line(cx, cy, px, py, "pp-thin") + dot(px, py, 6, `${cls[k]} pp-full`) + text(cx + (R - 17) * Math.cos(a), cy - (R - 17) * Math.sin(a) + 5, String(k + 1), "middle", "pp-small pp-on"); }).join("")
        + arrow(x(i), y, x(i) + 158, y, "pp-thin", 7) + line(x(i), y - 46, x(i), y + 46, "pp-thin") + [0, 1, 2].map((k) => path(run.slice(0, j + 1).filter((_, q) => q % 8 === 0 || q === j).map((v, q): Pt => [x(i) + Math.min(q * 8, j) * 0.36, y - 10 * lead(v, k)]), cls[k]! + dash[k]!) + text(x(i) - 9, y - 10 * lead(run[0]!, k) + 5, String(k + 1), "middle", "pp-small pp-on")).join("")
        + text(cx, 234, i ? "strong pull" : "weak pull");
    }).join("");
  },
};

// ---------- waves ----------
export const HUMPS = [{ v: 4, y: 104 }, { v: 1, y: 186 }];
export const soliton = (v: number, s: number): number => v / 2 / Math.cosh((Math.sqrt(v) / 2) * s) ** 2;
const solitons: Picture = {
  entries: ["korteweg-de-vries-soliton", "korteweg-de-vries-equation"], title: "The higher, the narrower and the faster", w: 360, h: 220, still: 4, loop: 6,
  alt: "Two channels of water, each with a single hump. The upper hump is four times as high and half as wide as the lower one. Both start at the left. The high one runs four times as fast. Neither changes its shape.",
  caption: "Each hump travels without changing its shape, because the steepening of high parts and the spreading of the wave just balance. The upper one is 4 times as high, half as wide and 4 times as fast as the lower one; the arrows show the speeds. The water is shallow and without friction, seen by someone who moves along at the speed of long low waves. Real humps are far lower and longer than drawn.",
  draw(t) {
    const u = 13.5, k = 38, s = (t / 6) * 4.6, x0 = 34;
    return HUMPS.map(({ v, y }) => {
      const at = (a: number): Pt[] => range(0, 360, 180).map((x) => [x, y - k * soliton(v, (x - x0) / u - a)]), c = x0 + u * v * s, top = y - (k * v) / 2;
      return area([[0, y + 16], ...at(v * s), [360, y + 16]], "pp-water") + path(at(0), "pp-thin pp-dash") + path(at(v * s), "pp-a") + (c < 330 ? arrow(c - 5 * v, y + 26, c + 5 * v, y + 26, "pp-b", 8) : "") + line(c, y, c, top, "pp-line") + text(c + 13 + 22 / v, y - (k * v) / 4 + (v > 1 ? -8 : -6), `${sym("v")}/2`, "start", "pp-on");
    }).join("") + small(352, 134, `${sym("v")} = 4`, "end") + small(352, 216, `${sym("v")} = 1`, "end");
  },
};

/** Two round posts in the same stream. The eddies drift at 0.85 of its speed: the value far behind a round post in kasten-wakes; kim-streets measured 0.81 ± 0.04. */
export const STREET = { St: 0.2, V: 72, drift: 0.85, L: [24, 12], y: [52, 156] };
export const shedding = (L: number): number => (STREET.St * STREET.V) / L; // pairs of eddies in each second
const street: Picture = {
  entries: ["strouhal-number"], title: "Half as thick, twice as often", w: 360, h: 212, still: 1, loop: 5,
  alt: "Two round posts, seen from above, in the same stream from the left. Eddies leave each post by turns from its two sides and drift away. Behind the post that is half as thick they follow each other twice as closely and twice as often.",
  caption: "Two round posts seen from above, in streams of the same speed V. Eddies break away by turns on one side and on the other, turning opposite ways, and drift off a little more slowly than the stream. With St = 0.2, one pair leaves in the time in which the stream moves 5 times the width L, so behind the thin post it happens twice as often. St stays close to 0.2 for round posts over a wide range of speeds.",
  sources: [{ ref: "kasten-wakes", where: "section on the cylinder wake: eddies far behind a round post drift at about 0.85 of the speed of the stream, as drawn" }, { ref: "kim-streets", where: "Table I: 0.81 ± 0.04, measured behind round rods in a soap film" }],
  draw(t) {
    return STREET.L.map((L, i) => {
      const y = STREET.y[i]!, f = shedding(L), u = STREET.drift * STREET.V, gap = u / f, cx = 58, off = 0.14 * gap;
      return rect(0, y - 44, 360, 88, "pp-water") + [-28, 0, 28].map((d) => arrow(6, y + d, 34, y + d, "pp-b", 8)).join("") + range(0, 14, 28).map((h) => { const x = cx + L * 0.9 + (h + ((t * f) % 1) - 1) * gap, side = Math.round(h * 2) % 2 ? 1 : -1, grow = Math.min(1, Math.max(0, (x - cx) / (1.5 * L))); return x < cx + L * 0.6 || x > 346 ? "" : curl(x, y + side * off * (0.6 + 0.4 * grow), 0.42 * L * grow + 1, side, "pp-a"); }).join("")
        + dot(cx, y, L / 2, "pp-block") + text(cx, y + (i ? 27 : 33), i ? `½${sym("L")}` : sym("L"));
    }).join("") + text(20, 108, sym("V")) + text(352, 110, `eddies: ${sym("f")} above, 2${sym("f")} below`, "end", "pp-small");
  },
};

/** A step in the surface of a spinning sea, after it has settled: height over the first height, at s = x/R_D. */
export const settled = (s: number): number => -Math.sign(s) * (1 - Math.exp(-Math.abs(s)));
export const jet = (s: number): number => Math.exp(-Math.abs(s)); // the current over its greatest value
const adjust: Picture = {
  entries: ["rossby-deformation-radius"], title: "Why a step in a spinning sea does not flatten", w: 360, h: 236, still: 0,
  alt: "Two side views of a sea that starts with a step in its surface. Without spin the surface ends level. With spin the step only becomes a smooth slope as wide as the deformation radius on each side, and a current flows along the slope, towards the viewer.",
  caption: "The dashed line is the surface at the start, higher on the left. Without spin the water runs down until the surface is level. On the spinning Earth, here in the northern hemisphere, the flow is turned until it runs along the step, towards you, and then the slope stays. The change dies away over the distance R_D on each side; the step is drawn far too high.",
  draw() {
    const c = 180, R = 52, A = 20, y1 = 44, y2 = 132, floor = [78, 190], step = (y: number): string => path([[8, y - A], [c, y - A], [c, y + A], [352, y + A]], "pp-line pp-dash"), top = range(-172, 172, 86).map((x): Pt => [c + x, y2 - A * settled(x / R)]);
    return area([[8, y1], [352, y1], [352, floor[0]!], [8, floor[0]!]], "pp-water") + line(8, y1, 352, y1, "pp-a") + step(y1) + line(8, floor[0]!, 352, floor[0]!, "pp-ground") + text(344, 36, "without spin: level", "end") + text(16, 17, "at the start", "start", "pp-small")
      + area([[8, floor[1]!], ...top, [352, floor[1]!]], "pp-water") + path(top, "pp-a") + step(y2) + line(8, floor[1]!, 352, floor[1]!, "pp-ground") + [-1.6, -0.8, 0, 0.8, 1.6].map((s) => endOn(c + s * R, 170, 9 * Math.sqrt(jet(s)), true, "pp-b")).join("") + text(344, 122, "with spin: a slope stays", "end", "pp-on") + small(8, 226, "current towards you", "start")
      + span(c - R, 204, c, 204, "") + span(c, 204, c + R, 204, "") + text(c - R / 2, 224, sym("R", "D")) + text(c + R / 2, 224, sym("R", "D"));
  },
};

/** The lower layer is 4 % denser than the upper one, so g′ = g/25. */
export const TWO_LAYERS = { excess: 0.04, H: 40 };
export const slower = Math.sqrt(TWO_LAYERS.excess); // speed on the hidden border over the speed on the surface, for the same depth
const hidden: Picture = {
  entries: ["internal-wave-speed", "reduced-gravity"], title: "A slow wave on a hidden border", w: 360, h: 228, still: 1.8, loop: 8,
  alt: "Above, a hump runs fast along the surface of shallow water. Below, a hump runs along the border between a light upper layer and a dense lower layer, while the surface above it stays level. It moves only a fifth as fast.",
  caption: "Above, a long wave on water of the depth H. Below, a long wave on the border between two layers: the upper one also has the depth H, and the lower one is 4 % denser and much deeper than drawn. The pull back to the level is then only g′ = 0.04g, so the wave runs √0.04 = 1/5 as fast; in the ocean it is slower still. The humps are drawn too high and too short.",
  draw(t) {
    const { H } = TWO_LAYERS, hump = (x: number): number => 11 * Math.exp(6 * (Math.cos((TAU * x) / 360) - 1)), go = (360 * t) / 8, xs = range(0, 360, 90), top = 26, y1 = top + H, s2 = 112, b = s2 + H, c1 = (70 + go / slower) % 360, c2 = (70 + go) % 360;
    const mark = (c: number, y: number, L: number): string => (c + L < 350 ? arrow(c, y, c + L, y, "pp-b", 9) : "");
    return area([[0, y1], ...xs.map((x): Pt => [x, top - hump(x - c1)]), [360, y1]], "pp-water") + path(xs.map((x) => [x, top - hump(x - c1)]), "pp-a") + line(0, y1, 360, y1, "pp-ground") + mark(c1, y1 - 7, 90) + span(24, top, 24, y1, "") + text(38, top + 25, sym("H"), "start", "pp-on") + text(352, y1 + 18, `speed √(${sym("g")}${sym("H")})`, "end")
      + rect(0, s2, 360, 104, "pp-water") + area([[0, 216], ...xs.map((x): Pt => [x, b - hump(x - c2)]), [360, 216]], "pp-area") + line(0, s2, 360, s2, "pp-line") + path(xs.map((x) => [x, b - hump(x - c2)]), "pp-a") + mark(c2, b + 14, 90 * slower) + span(24, s2, 24, b, "") + text(38, s2 + 25, sym("H"), "start", "pp-on") + line(0, 216, 360, 216, "pp-ground") + small(352, s2 + 18, "light", "end") + small(352, 208, "dense", "end") + text(180, 206, `speed √(${sym("g′")}${sym("H")})`, "middle", "pp-on");
  },
};

/** Two Rossby waves that run due west: wave numbers in units of 1/R_D, and how often each repeats in the loop. */
export const PLANET = [{ k: 1, turns: 2, A: 24, y: 66 }, { k: 2 + Math.sqrt(3), turns: 1, A: 8, y: 178 }];
export const rossby = (k: number): number => -k / (k * k + 1); // ω over βR_D
const rossbyWaves: Picture = {
  entries: ["rossby-wave-dispersion"], title: "Crests that always move west", w: 360, h: 228, still: 0.35, loop: 8,
  alt: "Two wavy lines of water parcels on a map with north at the top. The parcels move only north and south, but the waves move west. Over the northern bends the water spins clockwise, over the southern bends counter-clockwise. The short wave below creeps, while the long one is more than seven times as fast.",
  caption: "Each line joins parcels of water that began on one circle of latitude. Water carried north starts to turn clockwise, and water carried south counter-clockwise, because the turning effect of the Earth changes with latitude. This moves water north just west of each northern bend, so the bends drift west, long waves faster than short ones. Apart from the waves the sea is at rest.",
  draw(t) {
    const R = 168 / TAU, x = (q: number): string => PLANET.map(({ k, turns, A, y }, i) => {
      const phase = (TAU * turns * t) / 8, K = k / R, eta = (s: number): number => A * Math.cos(K * s + phase), lam = TAU / K; let s = line(8, y, 352, y, "pp-thin pp-dash") + path(range(8, 352, 172).map((p) => [p, y - eta(p)]), "pp-ring") + range(16, 344, i ? 41 : 27).map((p) => dot(p, y - eta(p), 2.8, "pp-a pp-full")).join("");
      if (!i) for (let c = -((phase / TAU) % 1) * lam; c < 400; c += lam / 2) { const crest = Math.round((K * c + phase) / Math.PI) % 2 === 0; if (c > 24 && c < 336) s += curl(c, y + (crest ? -1 : 1) * (A + 1), 13, crest ? -1 : 1, "pp-b"); const z = c + lam / 4; if (z > 12 && z < 348) s += arrow(z, y - (crest ? 13 : -13), z, y + (crest ? 13 : -13), "pp-c", 8); }
      return s;
    }).join("");
    const L = 30; return x(0) + arrow(200, 126, 200 - L * (rossby(1) / -0.5), 126, "pp-line", 8) + text(208, 131, "speed of the crests", "start") + arrow(200, 214, 200 - (L * rossby(PLANET[1]!.k)) / PLANET[1]!.k / (rossby(1) / 1), 214, "pp-line", 4) + text(208, 219, "7 times slower", "start") + span(20, 214, 20 + R, 214, "") + text(28 + R, 219, sym("R", "D"), "start") + text(14, 131, "← west", "start", "pp-small") + text(352, 16, "north ↑", "end", "pp-small");
  },
};

/** The push of the wind towards the east between a trade wind belt (y = 0) and a west wind belt (y = 1). */
export const windPush = (y: number): number => -Math.cos(Math.PI * y);
export const windSlope = (y: number): number => Math.PI * Math.sin(Math.PI * y); // ∂τ_x/∂y: w and the drift M_y have the opposite sign
const pumping: Picture = {
  entries: ["ekman-pumping", "sverdrup-balance"], title: "How the wind sinks the sea", w: 360, h: 238, still: 0,
  alt: "Left: a map. The wind blows west in the south and east in the north, and arrows in the middle show water that drifts south. Right: a side view from south to north. The top layer moves together from both sides, and arrows point down below it, longest in the middle.",
  caption: "Trade winds blow west in the south of this northern ocean, and west winds blow east in the north (in the side view a cross is wind blowing away from you, a dot wind blowing towards you). The top layer moves to the right of each wind, so it gathers in the middle and presses water down (w is negative). In all, water then drifts south (M_y), most where the wind changes fastest from south to north. The narrow, strong currents at the western coast are left out.",
  draw() {
    const x0 = 12, W = 132, y0 = 196, H = 168, cx = x0 + 54, sx = 184, SW = 164, top = 48, L = 24, ys = [0.04, 0.2, 0.35, 0.5, 0.65, 0.8, 0.96], X = (q: number): number => sx + SW * q;
    return rect(x0, y0 - H, W, H, "pp-water") + ys.map((q) => { const d = windPush(q) * 40; return Math.abs(d) < 4 ? dot(cx, y0 - H * q, 2.5, "pp-b pp-full") : arrow(cx - d / 2, y0 - H * q, cx + d / 2, y0 - H * q, "pp-b", 8); }).join("") + line(cx, y0, cx, y0 - H, "pp-thin") + [0.25, 0.5, 0.75].map((q) => { const d = windSlope(q) * 12; return arrow(x0 + 108, y0 - H * q - d / 2, x0 + 108, y0 - H * q + d / 2, "pp-a", 9); }).join("")
      + text(x0 + W / 2, 232, "from above") + text(cx, 19, "wind", "middle", "pp-small") + text(x0 + 108, 19, sym("M", "y")) + text(x0 + W + 4, 42, "N", "start", "pp-small") + text(x0 + W + 4, y0 - 4, "S", "start", "pp-small") + text(x0 + W / 2, 213, "west to east", "middle", "pp-small")
      + rect(sx, top, SW, y0 - top, "pp-water") + rect(sx, top, SW, L, "pp-area") + line(sx, top, sx + SW, top, "pp-line") + line(sx, top + L, sx + SW, top + L, "pp-thin pp-dash") + [0.06, 0.24, 0.76, 0.94].map((q) => { const d = -windPush(q) * 24; return endOn(X(q), 36, 8 * Math.sqrt(Math.abs(windPush(q))), windPush(q) > 0, "pp-b") + arrow(X(q) - d / 2, top + L / 2, X(q) + d / 2, top + L / 2, "pp-c", 8); }).join("")
      + [0.15, 0.32, 0.5, 0.68, 0.85].map((q) => arrow(X(q), top + L + 6, X(q), top + L + 6 + windSlope(q) * 17, "pp-a", 9)).join("") + text(X(0.5) + 10, top + L + 48, sym("w"), "start", "pp-on") + text(X(0.5), 150, "pressed down", "middle", "pp-small") + text(X(0.5), 19, "wind", "middle", "pp-small") + text(sx, 213, "S", "start", "pp-small") + text(sx + SW, 213, "N", "end", "pp-small") + text(sx + SW / 2, 232, "from the side");
  },
};

/** Two places in the northern hemisphere: sin φ = 1/3 and 2/3. Half a sidereal day is 11.97 h. */
export const SPIN = [1 / 3, 2 / 3].map((s) => ({ lat: Math.asin(s) / DEG, hours: 11.967 / s, r: 21 / s }));
const inertial: Picture = {
  entries: ["inertial-period"], title: "Water that runs in circles after the storm", w: 360, h: 206, still: 0.7, loop: 8,
  alt: "Two circular paths of water, seen from above. At 19.5 degrees north the circle is large and takes 36 hours. At 41.8 degrees north it is half as wide and takes 18 hours. Navy arrows show the same speed on both, and brown arrows a Coriolis force towards the middle, twice as large on the smaller circle.",
  caption: "The wind has stopped, but the water runs on. Without friction, and with a level surface, the only force left is the Coriolis force (brown arrow), in the northern hemisphere always to the right of the velocity (navy arrow), so the path is a circle. The speed is the same in both places, but further north the force is stronger, the circle smaller and the round shorter.",
  draw(t) {
    const cy = 78;
    return SPIN.map(({ lat, hours, r }, i) => {
      const cx = [92, 268][i]!, a = Math.PI / 2 - (TAU * (i + 1) * t) / 8, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a), F = 17 * (i + 1), v = 34;
      return rect(cx - 86, 4, 172, 164, "pp-water") + dot(cx, cy, r, "pp-ring") + arrow(x, y, x + v * Math.sin(a), y + v * Math.cos(a), "pp-a", 9) + arrow(x, y, x - F * Math.cos(a), y + F * Math.sin(a), "pp-b", 9) + dot(x, y, 5, "pp-line pp-full") + dot(cx, cy, 1.5, "pp-line pp-full") + text(cx, 198, `${lat.toFixed(1)}° north: ${Math.round(hours)} hours`) + (i ? "" : text(cx - 78, 162, "seen from above", "start", "pp-small"));
    }).join("");
  },
};

// ---------- crystals and superfluids ----------
/** Six ions joined by rods of length 1: places when the side ions stand x apart from the middle. x = √3/2 is the crystal at rest. */
export const ions = (x: number): { q: number; at: Pt }[] => { const h = 0.5 + Math.sqrt(1 - x * x); return [[0, h], [x, 0.5], [x, -0.5], [0, -h], [-x, -0.5], [-x, 0.5]].map((at, i) => ({ q: i % 2 ? -1 : 1, at: at as Pt })); };
/** Height of the middle of the ions of one sign. */
export const middle = (x: number, q: number): number => ions(x).filter((i) => i.q === q).reduce((s, i) => s + i.at[1], 0) / 3;
const crystal: Picture = {
  entries: ["piezoelectric-displacement", "piezoelectric-stress"], title: "Push in, charge out, and the other way round", w: 360, h: 238, still: 2.5, loop: 5,
  alt: "Two copies of a ring of six ions, three plus and three minus, between two plates. On the left a push flattens the ring. The middle of the plus ions moves down and the middle of the minus ions moves up, so charge shows on the faces, minus at the top and plus at the bottom. On the right a voltage on the plates flattens the ring in the same way.",
  caption: "A simple model of a crystal like quartz: six ions joined by stiff rods. The two bars mark the middle of the plus ions (+) and of the minus ions (−), which coincide at rest. Left, a push flattens the ring, the middles move apart, and with no field in the crystal charge shows on its faces: D = eS. Right, a field in this direction moves the ions and the crystal gets shorter; real changes of shape are far smaller than drawn.",
  draw(t) {
    const s = (1 - Math.cos((TAU * t) / 5)) / 2, x = Math.sqrt(3) / 2 + s * 0.12, R = 44, cy = 104, h = 0.5 + Math.sqrt(1 - x * x), face = cy - h * R - 14, foot = cy + h * R + 14;
    return [92, 268].map((cx, i) => {
      const p = ions(x).map(({ q, at }) => ({ q, x: cx + R * at[0], y: cy - R * at[1] })), rest = 14 + R, signs = (y: number, c: string): string => range(-1, 1, 2).map((k) => text(cx + k * 34, y, c)).join("");
      return [cy - rest - 10, cy + rest + 10].map((y) => line(cx - 62, y, cx + 62, y, "pp-thin pp-dash")).join("") + area([...p.map((q): Pt => [q.x, q.y])], "pp-frame") + p.map((q) => dot(q.x, q.y, 9, "pp-nut") + text(q.x, q.y + 5, q.q > 0 ? "+" : "−")).join("") + box(cx - 56, face - 10, 112, 10) + box(cx - 56, foot, 112, 10)
        + [1, -1].map((q) => { const y = cy - R * middle(x, q); return line(cx - 13, y, cx + 13, y, q > 0 ? "pp-b" : "pp-a") + (s > 0.35 ? text(cx + 21, y + (q > 0 ? 9 : 1), q > 0 ? "+" : "−", "middle", "pp-on") : ""); }).join("")
        + (i ? (s > 0.25 ? signs(face, "+") + signs(foot + 10, "−") + arrow(cx + 74, cy - 30 * s, cx + 74, cy + 30 * s, "pp-c", 9) + text(cx + 82, cy - 34, sym("E"), "middle", "pp-on") : "") : (s > 0.12 ? arrow(cx, face - 14 - 26 * s, cx, face - 13, "pp-b", 9) + arrow(cx, foot + 24 + 26 * s, cx, foot + 13, "pp-b", 9) : "") + (s > 0.35 ? [-1, 1].map((k) => text(cx + k * 32, face + 14, "−") + text(cx + k * 32, foot - 5, "+")).join("") : ""))
        + text(cx, 232, i ? "voltage in, movement out" : "push in, charge out");
    }).join("");
  },
};

/** A whirl in a superfluid with ℓ turns of the phase: phase at the angle φ, and speed in units of h/(2πm·R). */
export const WHIRL = { ell: [1, 2], R: 34 };
export const phaseAt = (ell: number, phi: number): number => ell * phi;
const whirls: Picture = {
  entries: ["quantised-circulation", "superfluid-velocity"], title: "Only whole turns fit", w: 360, h: 226, still: 0.5, loop: 8,
  alt: "Two whirls in a superfluid. Small dials round each show the phase of the shared wave. On the left the hand makes one full turn on the way round, on the right two. The dots on the right go round twice as fast.",
  caption: "Each small dial shows the phase of the wave that all atoms share. Once round the whirl the hand must come back to where it was, so it makes a whole number ℓ of turns. The superfluid flows towards growing phase, faster where the phase changes faster from place to place, so at the same distance from the middle two turns give twice the speed. The core in the middle holds no superfluid.",
  draw(t) {
    const cy = 98, D = 74;
    return WHIRL.ell.map((ell, i) => {
      const cx = 92 + i * 176;
      return rect(cx - 86, 6, 172, 186, "pp-water") + dot(cx, cy, 9, "pp-nut") + dot(cx, cy, WHIRL.R, "pp-front") + dot(cx, cy, D, "pp-thin") + range(0, 11, 11).map((k) => { const p = k * 30 * DEG, x = cx + D * Math.cos(p), y = cy - D * Math.sin(p), a = phaseAt(ell, p); return dot(x, y, 10.5, "pp-nut") + line(x, y, x + 9 * Math.cos(a), y - 9 * Math.sin(a), "pp-b") + dot(x, y, 1.6, "pp-b pp-full"); }).join("")
        + range(0, 5, 5).map((k) => { const p = k * 60 * DEG + (TAU * ell * t) / 8; return dot(cx + WHIRL.R * Math.cos(p), cy - WHIRL.R * Math.sin(p), 3, "pp-a pp-full"); }).join("") + arrow(cx + WHIRL.R, cy + 9 * ell, cx + WHIRL.R, cy - 9 * ell, "pp-a", 9) + text(cx, 216, `${sym("ℓ")} = ${ell}: ${i ? "two turns" : "one turn"}`);
    }).join("");
  },
};

// ---------- guided waves ----------
/** A short signal in a metal pipe at 1.25 times the cutoff frequency. Speeds in px each second. */
export const PIPE = { ratio: 1.25, v: 52, lam: 44 };
export const pipeRoot = Math.sqrt(1 - 1 / PIPE.ratio ** 2);
const packet: Picture = {
  entries: ["waveguide-phase-velocity", "waveguide-group-velocity"], title: "Crests that overtake their own signal", w: 360, h: 236, still: 1.2, loop: 4,
  alt: "Above, a short burst of waves travels through open space. Below, the same burst travels through a metal pipe and falls behind. A marked crest inside it runs faster than the burst and moves from its back to its front. Three arrows compare the speeds: 0.6 for the signal, 1 in the open and 1.67 for the crests.",
  caption: "A short signal is sent at the same moment through the open and through a metal pipe, at 1.25 times the cutoff frequency of the pipe. In the pipe the signal moves at v_g, only 0.6 times as fast. The marked crest moves at v_p, 1.67 times as fast as in the open. It starts at the back of the signal and fades away at its front, so nothing arrives early. The spreading of so short a signal is left out.",
  draw(t) {
    const { v, lam } = PIPE, vg = v * pipeRoot, vp = v / pipeRoot, x0 = 62, S = 24, L = lam / pipeRoot, burst = (y: number, c: number, crest: number, l: number): string => path(range(0, 360, 240).map((x) => [x, y - 22 * Math.exp(-(((x - c) / S) ** 2) / 2) * Math.cos((TAU * (x - crest)) / l)]), "pp-a"), c = x0 + vg * t, crest = x0 - 0.65 * L + vp * t, h = 22 * Math.exp(-(((crest - c) / S) ** 2) / 2);
    const bar = (y: number, f: number, label: string, cls: string): string => arrow(150, y, 150 + 60 * f, y, cls, 8) + text(142, y + 5, label, "end", "pp-small");
    return line(0, 40, 360, 40, "pp-thin") + burst(40, x0 + v * t, x0 + v * t, lam) + text(352, 14, "in the open", "end") + line(0, 86, 360, 86, "pp-ground") + line(0, 142, 360, 142, "pp-ground") + line(0, 114, 360, 114, "pp-thin") + burst(114, c, crest, L) + (h > 2 ? line(crest, 114, crest, 114 - h, "pp-b") + dot(crest, 114 - h, 4, "pp-b pp-full") : "") + text(352, 106, "in the pipe", "end")
      + line(c, 142, c, 150, "pp-line") + bar(170, pipeRoot, `signal ${sym("v", "g")}`, "pp-a") + bar(194, 1, `in the open ${sym("v", "pu")}`, "pp-line") + bar(218, 1 / pipeRoot, `crests ${sym("v", "p")}`, "pp-b") + [[170, pipeRoot], [194, 1], [218, 1 / pipeRoot]].map(([y, f]) => text(158 + 60 * f!, y! + 5, String(Math.round(f! * 100) / 100), "start", "pp-small")).join("");
  },
};
export const directivity = (th: number): number => 1.5 * Math.sin(th) ** 2; // of a wire much shorter than the wavelength
const lobes: Picture = {
  entries: ["antenna-directivity"], title: "Stronger than average, weaker than average", w: 360, h: 218, still: 0,
  alt: "An upright wire with a curve like a figure eight on its side, and a dashed circle round the same middle. Straight out to the sides the curve reaches one and a half times as far as the circle. Near the direction of the wire it lies well inside the circle.",
  caption: "The distance from the middle to the solid curve shows how much power a very short upright wire sends in each direction, far from it. The dashed circle is the same total power spread evenly: the average, D = 1. To the sides the wire sends 1.5 times the average and along itself nothing: what it gains in one direction it loses in another. In space the pattern goes all the way round the wire.",
  draw() {
    const cx = 180, cy = 108, R = 92, at = (th: number, s: number): Pt => [cx + s * R * directivity(th) * Math.sin(th), cy - R * directivity(th) * Math.cos(th)];
    return line(cx - 150, cy, cx + 150, cy, "pp-thin") + line(cx, 8, cx, 208, "pp-thin") + [1, -1].map((s) => area(range(0, Math.PI, 90).map((th) => at(th, s))) + path(range(0, Math.PI, 90).map((th) => at(th, s)), "pp-a")).join("") + dot(cx, cy, R, "pp-dashed") + line(cx, cy - 16, cx, cy + 16, "pp-ground")
      + arrow(cx, cy, cx + 1.5 * R, cy, "pp-b", 10) + text(cx + 1.5 * R + 8, cy + 5, "1.5", "start") + text(cx + R * 0.7 + 8, cy - R * 0.7 - 6, `average: ${sym("D")} = 1`, "start") + text(cx - 8, 42, `${sym("D")} = 0`, "end", "pp-on") + text(cx - 118, cy - 52, sym("S"), "middle", "pp-on");
  },
};

// Added 26 December 2026.
export const rollLimit = (sigma: number, beta: number): number => (sigma * (sigma + beta + 3)) / (sigma - beta - 1);
export const NUDGED = { rho: [20, 28], off: 2, T: 30, dt: 0.0005 };
/** x of the Lorenz equations after a small push away from the steady roll. */
export const nudged = once(() => NUDGED.rho.map((rho) => { const { x, y, z } = steadyRoll(rho), o = NUDGED.off; return follow(([a, b, c]) => [LORENZ.sigma * (b! - a!), a! * (rho - c!) - b!, a! * b! - LORENZ.beta * c!], [x + o, y + o, z], NUDGED.dt, NUDGED.T / NUDGED.dt).map((v) => v[0]!); }));
const steadyOrNot: Picture = {
  entries: ["lorenz-steady-rolls-limit"], title: "A steady roll that recovers, and one that does not", w: 360, h: 240, still: 0,
  alt: "Two graphs of the rolling x against time. In the upper one, below the limit, small swings about a steady level die away. In the lower one, above the limit, the swings grow until x jumps to negative values, and then it flips between two levels at irregular times.",
  caption: "x is the strength of the rolling, and its sign tells which way the rolls turn. Both runs start with the same small push away from a steady roll (dashed). When the heating ρ is below the limit ρ_H, the swings after a small enough push die away; above it they grow, the rolls turn over again and again, and no steady rolling is stable. The limit is 24.74 for σ = 10 and β = 8/3; there is such a limit only if σ is larger than β + 1.",
  draw() {
    const x0 = 44, u = 9.9, v = 3.2;
    return NUDGED.rho.map((rho, i) => {
      const y = i ? 158 : 58, s = steadyRoll(rho).x, H = sym("ρ", "H");
      return line(x0, i ? y - 56 : y - 34, x0, i ? y + 56 : y + 6, "pp-thin") + arrow(x0, y, x0 + 308, y, "pp-thin", 7) + (i ? [s, -s] : [s]).map((q) => line(x0, y - v * q, x0 + u * 30, y - v * q, "pp-b pp-dash") + small(x0 - 5, y - v * q + 5, minus(q.toFixed(1)), "end")).join("") + small(x0 - 5, y + 5, "0", "end")
        + path(nudged()[i]!.filter((_, j) => j % 60 === 0).map((q, j): Pt => [x0 + u * j * 60 * NUDGED.dt, y - v * q]), "pp-a pp-front") + text(x0, i ? y - 62 : y - 42, `${sym("ρ")} = ${rho}: ${i ? "above" : "below"} ${H} = ${rollLimit(LORENZ.sigma, LORENZ.beta).toFixed(2)}`, "start") + text(14, i ? y - 40 : y - 36, sym("x")) + text(346, y + 17, sym("t"), "middle", "pp-on");
    }).join("");
  },
};

/** Velocity of the fluid round a moving ball, over the speed of the ball, at r radii from its centre: along the motion and across it. */
export const aside = (r: number, th: number): Pt => { const k = r ** -3, out = k * Math.cos(th), round = (k * Math.sin(th)) / 2; return [out * Math.cos(th) - round * Math.sin(th), out * Math.sin(th) + round * Math.cos(th)]; };
export const LIGHT_BALL = { ball: 1, fluid: 10 }; // made-up masses in g: the ball, and the fluid whose place it takes
export const answersAs = LIGHT_BALL.ball + LIGHT_BALL.fluid / 2;
const pushedBall: Picture = {
  entries: ["added-mass-sphere"], title: "The fluid that has to move too", w: 360, h: 214, still: 0,
  alt: "Left, a ball moves to the right through a fluid. Small arrows show the fluid pushed forwards in front, flowing backwards at the sides and closing in behind. Right, the ball plus half a ball of fluid, with an example: a ball of 1 gram that takes the place of 10 grams of fluid answers a push like 6 grams.",
  caption: "The arrows show velocities at one moment. To speed the ball up, you must also speed up the fluid that makes way in front, runs back at the sides and closes in behind. This acts like extra mass m_eff: half the mass of the fluid whose place the ball takes. It matters most for a light ball in a dense fluid (the masses here are made up). It holds for a rigid ball that moves to and fro by much less than its own size and is small beside the wavelength of the sound it makes, far from walls and without friction in the fluid.",
  draw() {
    const cx = 104, cy = 104, a = 37, U = 60, ring = (r: number, k: number, off: number): string => range(0, k - 1, k - 1).map((j) => { const th = (TAU * (j + off)) / k, [p, q] = aside(r, th), x = cx + a * r * Math.cos(th), y = cy - a * r * Math.sin(th), f = U / 2; return arrow(x - p * f, y + q * f, x + p * f, y - q * f, "pp-a", Math.min(7, 0.55 * U * Math.hypot(p, q))); }).join("");
    const half = area(range(Math.PI, TAU, 30).map((b): Pt => [316 + 24 * Math.cos(b), 48 - 24 * Math.sin(b)]), "pp-dense");
    return rect(8, 10, 192, 188, "pp-water") + dot(cx, cy, a, "pp-block") + arrow(cx - U / 2, cy, cx + U / 2, cy, "pp-b pp-thick", 12) + ring(1.42, 8, 0) + ring(1.85, 12, 0.5) + small(cx, 192, "fluid, at rest far away")
      + dot(240, 48, 24, "pp-block") + text(278, 54, "+") + half + dot(316, 48, 24, "pp-dashed") + line(316, 48, 340, 48, "pp-line") + text(328, 43, sym("a")) + text(240, 91, "ball") + text(316, 91, sym("m", "eff")) + text(280, 118, `${sym("m", "eff")} = ½ ${sym("ρ", "m")} · (4/3)π${sym("a")}³`)
      + text(212, 148, "ball: 1 g", "start", "pp-small") + text(212, 167, "fluid in its place: 10 g", "start", "pp-small") + text(212, 186, `answers like 1 + 5 = ${answersAs} g`, "start", "pp-small");
  },
};

export const WINGS = { CL: 0.6, phi: 1, A: [5, 20], S: 2000 };
export const inducedDrag = (A: number): number => WINGS.CL ** 2 / (Math.PI * A * WINGS.phi);
export const planform = (A: number): { span: number; chord: number } => ({ span: Math.sqrt(A * WINGS.S), chord: Math.sqrt(WINGS.S / A) });
const wingTips: Picture = {
  entries: ["induced-drag-coefficient"], title: "Why lift costs drag, and long wings pay less", w: 360, h: 240, still: 0,
  alt: "Top left, a wing from behind, with air curling up round both tips and sinking between them. Top right, a slice of the wing in air that comes down at a slant, so the force on it leans back and has a small backward part. Below, two wings of equal area from above: the one with four times the aspect ratio has a quarter of the induced drag.",
  caption: "The pressure is higher below a wing (+) than above it (−), so air slips round the tips, and the air behind the wing sinks. The wing meets sinking air, its force leans back, and the backward part is the induced drag; the tilt is drawn far too large. Below, both wings have the same area and lift coefficient (C_L = 0.6, φ = 1): four times the aspect ratio A gives a quarter of this drag. It is only one part of the drag, for flight slower than sound and well below the stall.",
  draw() {
    const e = 15 * DEG, fx = 262, fy = 100, F = 74, tip = (x: number, s: number): string => { const p = (b: number): Pt => [x + s * 15 * Math.cos(b), 62 - 15 * Math.sin(b)]; return path(range(-2.1, 1.75, 30).map(p), "pp-b") + arrow(...p(1.75), ...p(2.25), "pp-b", 8); };
    const [lx, ly] = [fx + F * Math.sin(e), fy - F * Math.cos(e)], wing = (cx: number, A: number): string => { const { span: b, chord: c } = planform(A); return box(cx - b / 2, 186 - c / 2, b, c) + text(cx, 215, `${sym("A")} = ${A}`) + text(cx, 233, `${sym("C", "Di")} = ${A === 5 ? inducedDrag(A).toFixed(3) : inducedDrag(A).toFixed(4)}`); };
    const slice = (p: number, q: number): Pt => [fx - 26 + p, fy + q];
    return small(92, 16, "from behind") + box(34, 59, 116, 7) + tip(150, 1) + tip(34, -1) + text(92, 50, "−") + text(92, 84, "+") + [56, 74, 110, 128].map((x) => arrow(x, 76, x, 104, "pp-a", 8)).join("") + small(92, 124, "air sinks")
      + small(236, 16, "from the side") + area([slice(0, 0), slice(6, -7), slice(20, -9), slice(38, -5), slice(60, 5), slice(30, 4), slice(6, 4)], "pp-block") + [0, 1].map((j) => arrow(192, fy - 24 + j * 17, 192 + 38, fy - 24 + j * 17 + 38 * Math.tan(e), "pp-a", 8)).join("") + small(206, 112, "air")
      + line(lx, ly, lx, fy, "pp-thin pp-dash") + line(fx, ly, lx, ly, "pp-thin pp-dash") + arrow(fx, fy, fx, ly, "pp-c") + arrow(fx, fy, lx, ly, "pp-b") + arrow(fx, fy, lx, fy, "pp-b pp-thick", 9) + text(fx - 6, ly + 14, "lift", "end", "pp-on") + text(lx + 6, ly + 14, "force", "start") + small(fx + 22, 124, "induced drag") + line(8, 136, 352, 136, "pp-thin") + small(8, 154, "from above, the same area", "start") + wing(66, 5) + wing(244, 20);
  },
};

export const CHURN = { Az: 0.05, f: 1e-4, d: [1000, 30] };
export const ekman = (d: number): number => CHURN.Az / (CHURN.f * d * d);
export const frictionReach = Math.sqrt((2 * CHURN.Az) / CHURN.f); // m
/** Speed over its value without friction, at s below the surface, for a steady current over a bottom that holds the water still, with no wind. */
export const dragged = (s: number, d: number): number => {
  const p = s / frictionReach, q = d / frictionReach, c = (a: number): Pt => [Math.cosh(a) * Math.cos(a), Math.sinh(a) * Math.sin(a)], [a, b] = c(p), [g, h] = c(q), m = g * g + h * h;
  return Math.hypot(1 - (a * g + b * h) / m, (b * g - a * h) / m);
};
const skins: Picture = {
  entries: ["ekman-number"], title: "Thin skins in deep water, all of it in shallow water", w: 360, h: 236, still: 0,
  alt: "Two side views of the sea. In water 1000 metres deep friction reaches only a thin band at the surface and another at the bottom, and the current between them has the same speed throughout. In water 30 metres deep the bands fill the whole depth, and the speed changes all the way down.",
  caption: "The number E_z compares the friction between layers of water with the Coriolis force. Shaded: where friction matters, up to about 32 m from the surface and from the bottom, in this made-up example with equal churning A_z in both. In deep water these are two thin skins, in shallow water they fill the whole depth (the views have different scales). The arrows show only the speed of a steady current on a day without wind: then the bottom alone holds the water back, and the skin at the surface comes into play only when a wind drags on the water.",
  draw() {
    const top = 34, H = 156;
    return CHURN.d.map((d, i) => {
      const x = 46 + i * 178, W = 126, b = H * Math.min(1, frictionReach / d), Y = (s: number): number => top + (H * s) / d;
      return rect(x, top, W, H, "pp-water") + rect(x, top, W, b, "pp-area-b") + rect(x, top + H - b, W, b, "pp-area-b") + line(x, top, x + W, top, "pp-a") + line(x, top + H, x + W, top + H, "pp-ground") + range(0.08, 0.98, 8).map((q) => arrow(x + 10, Y(q * d), x + 10 + 104 * dragged(q * d, d), Y(q * d), "pp-a", Math.min(7, 60 * dragged(q * d, d)))).join("")
        + line(x - 10, top, x - 10, top + H, "pp-line") + line(x - 15, top, x - 5, top, "pp-line") + line(x - 15, top + H, x - 5, top + H, "pp-line") + text(x - 24, top + H / 2 + 5, sym("d")) + text(x + W / 2, 20, `${sym("d")} = ${d} m`) + text(x + W / 2, top + H + 24, `${sym("E", "z")} = ${i ? ekman(d).toFixed(2) : ekman(d).toFixed(4)}`);
    }).join("");
  },
};

export const SLANT = { by: -0.0018, f0: 1, h: [0, 33, 66, 99, 132], at: [49.5, 82.5, 115.5] }; // the fall of the buoyancy to the north, and heights, in the drawing's own units
/** Height of a surface of equal pressure at y north of the middle: the layer of air below it is thicker where it is warmer. */
export const lifted = (h: number, y: number): number => h * (1 + SLANT.by * y);
export const westWind = (z: number): number => (-SLANT.by / SLANT.f0) * z;
const tilted: Picture = {
  entries: ["thermal-wind"], title: "Warm beside cold: the west wind grows with height", w: 360, h: 228, still: 0,
  alt: "A cut through the air, warm in the south on the left and cold in the north on the right. Lines of equal pressure slope down towards the cold side, more steeply the higher they are. Three circles with dots show a wind out of the page, small near the ground and largest at the top. Arrows beside them grow with height.",
  caption: "Warm air takes more room than cold air, so surfaces of equal pressure (lines) stand higher over the warm side, and tilt more the higher they are. In balance with the Coriolis force, the wind u_g blows along the border of warm and cold: here towards you, which is towards the east. The arrows on the right show its speed, which grows with height. This is for wide, slow flow in the northern half of the world; the slopes are far too steep.",
  draw() {
    const cx = 158, W = 126, g = 184, Y = (h: number, y: number): number => g - lifted(h, y), k = 170;
    return [40, 84, 126].map((w) => rect(cx - W, 14, w - 14, g - 14, "pp-area-b") + rect(cx + W - w + 14, 14, w - 14, g - 14, "pp-area")).join("") + SLANT.h.map((h) => line(cx - W, Y(h, -W), cx + W, Y(h, W), h ? "pp-line" : "pp-ground")).join("")
      + arrow(cx - W, g, cx - W, 8, "pp-thin", 7) + text(cx - W - 11, 18, sym("z")) + arrow(cx + W - 24, g + 11, cx + W, g + 11, "pp-thin", 7) + text(cx + W + 10, g + 15, sym("y"))
      + SLANT.at.map((z) => { const r = westWind(z) * 52; return dot(cx, g - z, r, "pp-nut") + endOn(cx, g - z, r, true, "pp-a") + arrow(304, g - z, 304 + westWind(z) * k, g - z, "pp-a", 8); }).join("") + line(304, 40, 304, g, "pp-thin") + text(cx + 18, g - 115.5 + 6, sym("u", "g"), "start", "pp-on") + text(328, 50, sym("u", "g")) + text(cx - W, 218, "warm, south", "start") + text(cx + W, 218, "cold, north", "end");
  },
};

export const GYRE = { Ah: 400, beta: 1e-11, M: 96 }; // the record's example, and the width M in the drawing
export const munkWidth = (Ah: number, beta: number): number => (TAU / Math.sqrt(3)) * Math.cbrt(Ah / beta); // m
/** Speed towards the north at x widths M from the coast, over its greatest value. */
export const coastal = (x: number): number => { const f = (q: number): number => Math.exp((-Math.PI * q) / Math.sqrt(3)) * Math.sin(Math.PI * q); return f(x) / f(1 / 3); };
const westernEdge: Picture = {
  entries: ["munk-layer-width"], title: "A narrow, fast current at the western coast", w: 360, h: 238, still: 0,
  alt: "Above, an ocean basin seen from above: thin arrows show a slow drift to the south, and thick arrows along the western coast a strong current to the north. Below, a graph of the speed against the distance from the coast: zero at the coast, greatest a third of the way to M, zero at M, and slightly negative beyond.",
  caption: "In this simple ocean the water drifts slowly south almost everywhere and returns north in a narrow current at the western coast. Friction between waters side by side sets its width: the water at the coast stands still, and M is where the northward speed v first falls back to zero. Eight times the eddy viscosity A_h doubles the width. The current is steady, the depth is even, and the band is drawn far too wide for an ocean.",
  draw() {
    const x0 = 46, { M } = GYRE, g = 190, v = 62, X = (q: number): number => x0 + M * q, up = (q: number, cls: string): string => { const L = 62 * coastal(q); return arrow(X(q), 57 + L / 2, X(q), 57 - L / 2, cls, Math.abs(L) < 16 ? 6 : 10); };
    return rect(x0, 10, 300, 94, "pp-water") + box(8, 10, x0 - 8, 94, "pp-block") + small(27, 62, "land") + line(x0, 10, x0, 104, "pp-ground") + box(x0, 10, 300, 94, "pp-frame") + [0.11, 0.33, 0.62].map((q) => up(q, "pp-b pp-thick")).join("") + up(1.3, "pp-b") + [1.75, 2.1, 2.45, 2.8].map((q) => arrow(X(q), 40, X(q), 56, "pp-a", 6) + arrow(X(q), 72, X(q), 88, "pp-a", 6)).join("") + line(X(1), 10, X(1), g + 26, "pp-thin pp-dash")
      + axes(x0, g, 302, 74, sym("x"), sym("v")) + area([[x0, g], ...range(0, 1, 40).map((q): Pt => [X(q), g - v * coastal(q)])], "pp-area-b") + path(range(0, 2.9, 120).map((q): Pt => [X(q), g - v * coastal(q)]), "pp-b") + span(x0, g + 24, X(1), g + 24, "") + text(X(0.5), g + 42, `${sym("M")} = ${Math.round(munkWidth(GYRE.Ah, GYRE.beta) / 1000)} km`)
      + text(X(1.15), g - 45, `${sym("A", "h")} = 400 m²/s`, "start", "pp-small") + text(X(1.15), g - 25, `${sym("β")} = 10⁻¹¹ per metre and second`, "start", "pp-small");
  },
};

export const THERMO = { S: [-200, 200], dT: 50, loop: 6, tau: 0.95, lean: 0.55, count: 26 }; // μV/K, K, s
export const seebeck = (S: number): number => (S * THERMO.dT) / 1000; // mV
/** How far the pile at the cold end has built up, from 0 to 1. */
const piled = (t: number): number => (t >= 5 ? 1 : (1 - Math.exp(-t / THERMO.tau)) / (1 - Math.exp(-5 / THERMO.tau)));
/** Place of a carrier, from 0 (hot) to 1 (cold), when the share u lies to the left of it and the density leans by a. */
export const leaning = (u: number, a: number): number => (a < 1e-6 ? u : (a - 1 + Math.sqrt((1 - a) ** 2 + 4 * a * u)) / (2 * a));
const hotEnd: Picture = {
  entries: ["seebeck-voltage"], title: "Carriers crowd to the cold end", w: 360, h: 240, still: 5.5, loop: THERMO.loop,
  alt: "Two bars, each hot on the left and cold on the right. In the upper one electrons drift to the cold end, which becomes negative. In the lower one positive holes drift to the cold end, which becomes positive. An arrow for the electric field grows until the drift stops, and the voltages are minus and plus 10 millivolts.",
  caption: "Carriers from the hot end spread towards the cold end until the voltage they build up holds the others back; then no current flows. V_s is the voltage of the cold end, at T_1, measured against the hot end, at T_2. As a rule it is negative where electrons carry the charge, and positive where holes do: here S = −200 or +200 μV/K (made-up round values), taken as the same all along, and T_2 − T_1 = 50 K. The crowding is drawn far too strong.",
  draw(t) {
    const x0 = 52, W = 256, p = piled(t), done = p > 0.97;
    return THERMO.S.map((S, i) => {
      const y = 30 + i * 120, e = i === 0, signs = (x: number, s: string): string => [0, 1, 2].filter((j) => p > 0.3 * (j + 1)).map((j) => text(x, y + 13 + j * 14, s)).join("");
      const dots = range(0, THERMO.count - 1, THERMO.count - 1).map((j) => { const q = leaning((j + 0.5) / THERMO.count, THERMO.lean * p), hot = 1 - q, x = x0 + 9 + (W - 18) * q + (1.5 + 3 * hot) * Math.sin(TAU * (j % 2 ? 1 : 1 + Math.round(hot)) * t / 1.5 + j * 2.4), yy = y + 21 + 13 * Math.sin(j * 2.4) + (1 + 2 * hot) * Math.cos(TAU * t / 1.5 + j); return e ? dot(x, yy, 3.4, "pp-a pp-full") : dot(x, yy, 3.4, "pp-b pp-nut"); }).join("");
      return text(x0, y - 9, e ? "electrons (−) carry the charge" : "holes (+) carry the charge", "start") + [60, 120, 180].map((w) => rect(x0, y, w, 42, "pp-area-b")).join("") + box(x0, y, W, 42, "pp-frame") + dots + text(22, y + 27, sym("T", "2")) + text(338, y + 27, sym("T", "1")) + text(22, y + 58, "hot", "middle", "pp-small") + text(338, y + 58, "cold", "middle", "pp-small") + signs(x0 - 9, e ? "+" : "−") + signs(x0 + W + 9, e ? "−" : "+")
        + (e ? arrow(x0, y + 54, x0 + 4 + 80 * p, y + 54, "pp-c", 8) : arrow(x0 + 84, y + 54, x0 + 80 - 80 * p, y + 54, "pp-c", 8)) + text(x0 + 92, y + 59, "field", "start") + text(x0 + W, y + 60, done ? `${sym("V", "s")} = ${S < 0 ? "−" : "+"}${Math.abs(seebeck(S))} mV` : "still drifting", "end");
    }).join("");
  },
};

export const JOINT = { left: 1, right: 3 }; // Peltier coefficients in units of Π
export const atJoint = JOINT.right - JOINT.left;
/** A broad arrow along a line at y, from x1 to x2, w wide. */
const broad = (x1: number, x2: number, y: number, w: number): string => { const s = Math.sign(x2 - x1), h = w / 2, b = x2 - s * (h + 7); return area([[x1, y - h], [b, y - h], [b, y - h - 4], [x2, y], [b, y + h + 4], [b, y + h], [x1, y + h]], "pp-b pp-full"); };
const joints: Picture = {
  entries: ["peltier-effect"], title: "Heat taken in or given off at a joint", w: 360, h: 240, still: 0,
  alt: "Two bars made of two materials joined in the middle. The same electric current runs through both materials, but it carries three times as much heat in the right one. With the current to the right, heat has to flow into the joint, which gets cold. With the current to the left, heat comes out of the joint, which gets warm.",
  caption: "The electric current J_q is the same all along, but it carries heat J_Q = ΠJ_q (brown), three times as much in the material on the right. Where it passes from one material into the other, the difference has to come from somewhere or go somewhere: one direction of the current cools the joint, the other warms it. Small fridges without moving parts use this. The temperature is the same all through; otherwise ordinary conduction of heat is added.",
  draw() {
    const P = "Π", J = sym("J", "q");
    return [1, -1].map((s, i) => {
      const y = 52 + i * 120, run = (a: number, b: number): Pt => (s > 0 ? [a, b] : [b, a]), at = (x1: number, x2: number): string => { const [p, q] = run(x1, x2); return arrow(p, y + 14, q, y + 14, "pp-a", 9); };
      return rect(24, y, 156, 28, "pp-water") + rect(180, y, 156, 28, "pp-block") + box(24, y, 312, 28, "pp-frame") + line(180, y, 180, y + 28, "pp-ground") + at(60, 140) + at(220, 300) + text(42, y + 19, J) + text(318, y + 19, J) + broad(...run(50, 154), y - 15, 4) + broad(...run(206, 310), y - 15, 12) + text(102, y - 29, `${P}${J}`) + text(258, y - 29, `3${P}${J}`)
        + (s > 0 ? arrow(180, y + 60, 180, y + 30, "pp-b pp-thick", 11) : arrow(180, y + 30, 180, y + 60, "pp-b pp-thick", 11)) + text(168, y + 50, s > 0 ? `takes in ${atJoint}${P}${J}` : `gives off ${atJoint}${P}${J}`, "end") + text(192, y + 50, s > 0 ? "the joint gets cold" : "the joint gets warm", "start");
    }).join("");
  },
};

export const TRAP = { R: 4, view: 5 }; // half the width of the pushing cloud, and of the view, in units of a = √(ħ/mω)
/** Number of atoms per length, for one atom in all: without a push, and in the limit of a strong push. */
export const still0 = (x: number): number => Math.exp(-x * x) / Math.sqrt(Math.PI);
export const pushedOut = (x: number): number => Math.max(0, (3 / (4 * TRAP.R)) * (1 - (x / TRAP.R) ** 2));
const trapped: Picture = {
  entries: ["gross-pitaevskii-equation"], title: "What the extra term does to a cloud in a trap", w: 360, h: 232, still: 0,
  alt: "The same bowl-shaped trap twice. On the left, for atoms that do not feel each other, the cloud is a tall, narrow bell. On the right, for atoms that push each other away, it is a low, wide, upside-down bowl. The shaded areas are equal.",
  caption: "The last term of the equation is the push of the other atoms, larger where the cloud is denser. Without it (g = 0) all atoms sit in the narrow lowest state of the trap. With it the cloud spreads until trap and push balance, and its shape is the trap turned upside down. Both clouds hold the same number of atoms, in a thin, very cold gas. The right-hand shape is the limit of a strong push; its true edge is slightly rounded. V_0 and |Φ|² have scales of their own.",
  draw() {
    const g = 196, u = 15, d = 200, v = 136 / TRAP.view ** 2;
    return [still0, pushedOut].map((f, i) => {
      const cx = 92 + i * 176, X = (x: number): number => cx + u * x, c = range(-TRAP.view, TRAP.view, 200).map((x): Pt => [X(x), g - d * f(x)]);
      return area([[X(-5), g], ...c, [X(5), g]]) + path(c, "pp-a") + path(range(-TRAP.view, TRAP.view, 60).map((x): Pt => [X(x), g - v * x * x]), "pp-b") + line(cx - 82, g, cx + 82, g, "pp-line") + text(X(5) - 2, g + 18, sym("x"), "end") + text(cx, 18, `${sym("g")} ${i ? "&gt;" : "="} 0`) + text(cx, 36, i ? "atoms push each other" : "atoms ignore each other", "middle", "pp-small")
        + text(X(-3.6), g - v * 4.4 ** 2 - 6, sym("V", "0"), "middle", "pp-on") + (i ? line(X(-4), g - v * 16, X(4), g - v * 16, "pp-dashed") + [-4, 4].map((x) => line(X(x), g - v * 16, X(x), g, "pp-thin pp-dots")).join("") + text(cx, g - 46, `|${sym("Φ")}|²`) : text(X(1) + 6, g - 80, `|${sym("Φ")}|²`, "start", "pp-on"));
    }).join("") + text(180, 226, "equal shaded areas", "middle", "pp-small");
  },
};

/** Density at x healing lengths from a hard wall, over the density far away. */
export const healed = (x: number): number => Math.tanh(x / Math.SQRT2) ** 2;
export const healingAt = (dense: number): number => 1 / Math.sqrt(dense); // over ξ, for a density of n times `dense`
const healing: Picture = {
  entries: ["healing-length"], title: "How soon a cloud recovers from a wall", w: 360, h: 240, still: 0,
  alt: "Two graphs of the density of a condensate beside a wall, one above the other. Both start from nothing at the wall and rise to a dashed level. In the lower one the density is four times as high, and it recovers in half the distance.",
  caption: "The condensate vanishes at a wall and cannot return at once to its full density (dashed), because a sharp bend in its wave function costs energy. It recovers over a few healing lengths ξ; at the distance ξ, marked by the dot, it has 37 % of its full density. At four times the density, the lower curve, the healing length is half as long. This is for a thin, very cold gas whose atoms push each other away.",
  draw() {
    const x0 = 46, u = 64;
    return [1, 4].map((k, i) => {
      const y = i ? 208 : 54, H = 32 * k, xi = u * healingAt(k), c = range(0, 290, 145).map((x): Pt => [x0 + x, y - H * healed(x / xi)]);
      return area([[x0, y], ...c, [x0 + 290, y]]) + line(x0, y - H, x0 + 290, y - H, "pp-b pp-dash") + path(c, "pp-a") + arrow(x0, y, x0 + 306, y, "pp-thin", 7) + rect(x0 - 10, y - H - 8, 10, H + 8, "pp-block") + text(x0 - 15, y - H + 6, `${i ? 4 : ""}${sym("n")}`, "end") + line(x0 + xi, y - H * healed(1), x0 + xi, y + 14, "pp-thin pp-dash") + dot(x0 + xi, y - H * healed(1), 4.5, "pp-a pp-full") + span(x0, y + 14, x0 + xi, y + 14, "") + text(x0 + xi + 10, y + 19, i ? `${sym("ξ")}/2` : sym("ξ"), "start") + text(346, y + 19, sym("x"));
    }).join("") + small(29, 226, "wall");
  },
};

/** Energy of a ripple in units of gρ₀, with its wave number q in units of 1/ξ. */
export const ripple = (q: number): number => Math.sqrt(q * q * (q * q + 2));
export const soundLine = (q: number): number => Math.SQRT2 * q;
export const SLOWER = 0.6; // speed of the obstacle over c_s
const ripples: Picture = {
  entries: ["bogoliubov-spectrum", "condensate-sound-speed"], title: "Sound for long ripples, single atoms for short ones", w: 360, h: 240, still: 0,
  alt: "A graph of the energy of a ripple against its wave number. The curve starts along a dashed straight line for sound, bends upwards near one over the healing length, and comes close to a dotted curve for a free atom. A thinner straight line, for an obstacle slower than sound, stays below the curve everywhere.",
  caption: "The thick curve is the energy E of a ripple with the wave number k. Long ripples (small k) lie on the dashed line: they are sound, and all travel at the speed c_s, with m c_s² = gρ_0. Ripples much shorter than the healing length ξ = ħ/√(2mgρ_0) behave like single atoms knocked out of the cloud. The thin line is the most energy, ħvk, that an obstacle moving at the speed v = 0.6 c_s can give a ripple. The curve never dips below the line of sound, so a small obstacle slower than c_s cannot raise a ripple and feels no friction. This is for small ripples in an even, thin, very cold cloud whose atoms push each other away.",
  draw() {
    const x0 = 46, y0 = 212, u = 112, v = 26, at = (f: (q: number) => number, a = 0, b = 2.5): Pt[] => range(a, b, 80).map((q) => [x0 + u * q, y0 - v * f(q)]), h = sym("ħ"), c = sym("c", "s");
    return axes(x0, y0, 304, 200, "", sym("E")) + text(344, y0 + 18, sym("k")) + path(at((q) => q * q + 1), "pp-c pp-dots") + path(at(soundLine), "pp-b pp-dash") + path(at((q) => SLOWER * soundLine(q)), "pp-thin") + path(at(ripple), "pp-a pp-thick") + line(x0 + u, y0 - 5, x0 + u, y0 + 5, "pp-line") + text(x0 + u, y0 + 22, `1/${sym("ξ")}`) + line(x0 - 5, y0 - v, x0 + 5, y0 - v, "pp-line") + text(x0 - 8, y0 - v + 5, `${sym("g")}${sym("ρ", "0")}`, "end")
      + text(236, 88, `a free atom, plus ${sym("g")}${sym("ρ", "0")}`, "end", "pp-on") + text(342, y0 - 62, `sound: ${h}${c}${sym("k")}`, "end") + small(342, y0 - 10, `obstacle slower than ${c}`, "end") + text(276, 66, sym("E"), "end", "pp-on");
  },
};

// Added 27 December 2026.
export const rate = (x: number): number => x - x ** 3;
export const slopeAt = (x: number): number => 1 - 3 * x * x; // f′
/** Two places of release, and when: seconds in the drawing, which are also the units of t. */
export const LET_GO = [{ x: 0.05, at: 0.4 }, { x: 1.3, at: 2.4 }];
/** Exact: this is the growth of the swing ṙ = μr − r³ with μ = 1. */
export const place = (i: number, t: number): number => swing(1, LET_GO[i]!.x, Math.max(0, t - LET_GO[i]!.at));
const nearRest: Picture = {
  entries: ["fixed-point-stability"], title: "Pushed a little: back again, or away", w: 360, h: 212, still: 2.75, loop: 7,
  alt: "A curve of the rate of change against x crosses the axis at minus 1, 0 and 1. Arrows along the axis point towards the filled dots at minus 1 and 1, which are stable, and away from the open dot at 0, which is unstable. One moving dot runs from close to 0 to 1, and another returns to 1 from the right, with its distance eta marked.",
  caption: "The curve is an example, f(x) = x − x³. Where it is above the axis x grows, and where it is below x shrinks; the arrows show this. Where the curve crosses the axis going down (f′ below 0), a small distance η from the resting point shrinks, so the point is stable. Where it crosses going up (f′ above 0), η grows and the system leaves. The brown dot is released at 0.05, the green one a little later at 1.3, and both end up at 1. The formula holds only while η is small.",
  draw(t) {
    const cy = 106, X = (x: number): number => 188 + 108 * x, at = (x: number): Pt => [X(x), cy - 66 * rate(x)], f = sym("f′"), [p, q] = [place(0, t), place(1, t)], L = X(q) - X(1), show = (o: number, s: string): string => `<g opacity="${Math.max(0, Math.min(1, o)).toFixed(2)}">${s}</g>`, seen = Math.min(t / 0.3, (7 - t) / 0.5);
    const label = (x: number, r: number, y: number, anchor: string): string => text(X(x) + r, cy + y, `${slopeAt(x) < 0 ? "stable" : "unstable"}: ${f} = ${minus(slopeAt(x))}`, anchor);
    // the axis and the curve leave a gap for the open dot
    return arrow(20, 200, 20, 6, "pp-thin", 7) + text(13, 16, sym("ẋ"), "end") + line(20, cy, X(0) - 5, cy, "pp-thin") + arrow(X(0) + 5, cy, 354, cy, "pp-thin", 7) + text(350, cy + 18, sym("x")) + path(range(-1.4, -0.04, 60).map(at), "pp-a") + path(range(0.04, 1.4, 60).map(at), "pp-a") + text(X(0.62), cy - 42, `${sym("ẋ")} = ${sym("x")} − ${sym("x")}³`)
      + [-1.28, -0.68, 0.68, 1.28].map((x) => { const d = 10 * Math.sign(rate(x)); return arrow(X(x) - d, cy, X(x) + d, cy, "pp-line", 9); }).join("") + dot(X(0), cy, 5, "pp-ring") + [-1, 1].map((x) => dot(X(x), cy, 5, "pp-a pp-full")).join("") + text(X(-1) - 8, cy + 20, "−1", "middle", "pp-small") + text(X(0) + 8, cy + 20, "0", "middle", "pp-small") + text(X(1) - 3, cy + 20, "1", "middle", "pp-small")
      + label(-1, 0, 48, "middle") + label(0, 4, -14, "end") + label(1, 6, 48, "end") + show(Math.min(seen, (L - 6) / 4), L > 6 ? span(X(1), cy - 16, X(q), cy - 16, sym("η"), -1) : "") + show(seen, dot(X(q), cy, 5.5, "pp-c pp-full") + dot(X(p), cy, 5.5, "pp-b pp-full"));
  },
};

export const CHAOS: Picture[] = [forks, portraits, hopf, vanDerPol, duffing, pendulums, lorenzTwins, rolls, cobweb, doubling, counting, kuramoto, solitons, street, adjust, hidden, rossbyWaves, pumping, inertial, crystal, whirls, packet, lobes, steadyOrNot, pushedBall, wingTips, skins, tilted, westernEdge, hotEnd, joints, trapped, healing, ripples, nearRest];
