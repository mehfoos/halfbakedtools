// The adjustable drawings of the further set.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import { startOf, type Values } from "./live/core.ts";
import * as fu from "./live/further.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(fu.FURTHER, id, i);
checkSet(fu.FURTHER);
/** A value before and after a question, each within half of the last figure that the text gives. */
const both = (f: (v: Values) => number, id: string, i: number, a: number, b: number, tol: number): void => { const [p, q] = g(id, i).map(f); assert.ok(Math.abs(p - a) <= tol && Math.abs(q - b) <= tol, `${id} ${i}: ${p} ${q}`); };
const grows = (f: (v: Values) => number, id: string, i: number, want: number, tol = 1e-9): void => near(ratio(f, g(id, i)), want, tol);

test("the answers to the questions about light are true", () => {
  both(fu.behind, "round-surface", 0, 25, 45, 1e-9); assert.ok(fu.behind(g("round-surface", 1)[1]) < 0); grows((v) => (v.n_2 - v.n_1) / v.R, "round-surface", 2, 1 / 3, 0.003); assert.ok(fu.behind(g("round-surface", 2)[0]) > 0 && fu.behind(g("round-surface", 2)[1]) < 0);
  const share = (v: Values): number => fu.slitLight(v) / v.M ** 2;
  both(share, "many-slits", 0, 0.85, 0, 0.005); near(share({ ...g("many-slits", 0)[1], theta: 550 / 5000 * (180 / Math.PI) }), 1); grows(fu.slitLight, "many-slits", 1, 16, 0.02); grows((v) => v.lambda / v.p, "many-slits", 2, 2);
  both(fu.pairLength, "two-lenses", 0, 5, 8.33, 0.005); both(fu.pairLength, "two-lenses", 1, 100 / 13, 16, 1e-9);
  { const v = g("two-lenses", 1)[1], w = fu.pair(v), e = g("two-lenses", 2)[1]; near(v.D - w.h / w.slope, 11.8); near(fu.pair(e).slope, 0); near(fu.pair(e).h, 0.6); near(e.D, e.f_1 + e.f_2); assert.ok(Math.abs(fu.pair(g("two-lenses", 2)[0]).slope) > 0.01); }
  both(fu.quiet, "coating", 0, 468, 650, 1e-9); both(fu.quiet, "coating", 1, 500, 600, 1e-9);
  { const v = g("coating", 2)[1]; assert.ok(fu.glare(v, 550) < 1e-3); assert.ok(fu.glare(v, 650) > 0.03 && fu.glare(v, 450) > fu.glare(v, 650)); }
});

const said = (id: string, v: Values = {}): string => { const l = fu.FURTHER.find((q) => q.id === id)!; return l.says({ ...startOf(l), ...v }); };
const drawn = (id: string, v: Values = {}, t = 0): string => { const l = fu.FURTHER.find((q) => q.id === id)!; return l.draw({ ...startOf(l), ...v }, t); };

test("the lines under the drawings hold between the steps of the sliders and at their ends", () => {
  // a point on the axis: rays that run level have no image, whatever the rounding
  assert.match(said("round-surface", { d_o: 5, R: 3, n_2: 1.6, n_1: 1 }), /run level/); assert.match(said("round-surface", { d_o: 5, R: 3, n_2: 1.59, n_1: 1 }), /virtual/);
  assert.match(said("two-lenses", { D: 0, f_1: 10, f_2: -10 }), /beam as wide as before/); assert.match(said("two-lenses", { D: 0.5, f_1: -11.5, f_2: 12 }), /1\.04 times/); assert.match(said("two-lenses", { D: 8, f_1: 20, f_2: -12 }), /0\.6 times/);
  for (const e of [0.0004, 0.0045]) assert.match(said("orbit-clock", { e }), /almost a circle/); assert.match(said("orbit-clock", { e: 0 }), /On a circle/);
  assert.match(said("open-channel", { A: 2, R: 0.497 }), /very nearly/); assert.match(said("open-channel", { A: 2, R: 0.5 }), /rubs less/); assert.match(said("open-channel", { A: 2, R: 0.49 }), /1\.01 times/);
  for (const V_b of [0.05, -0.05, 0.15, -0.15]) assert.match(said("one-way-hill", { V_b }), /almost equal/); for (const V_b of [0.16, 1, -0.16, -1]) assert.doesNotMatch(said("one-way-hill", { V_b }), / 1 times|100%/);
  assert.match(said("coax", { epsilon_r: 1 }), /vacuum/); assert.match(said("coax", { epsilon_r: 1.0006 }), /almost/); for (const epsilon_r of [1.02, 1.05]) assert.match(said("coax", { epsilon_r }), /9\d% of/);
  assert.match(said("stopped-air", { M: 0.005 }), /less than a tenth/); assert.match(said("stopped-air", { M: 0.3 }), /3\.96 K/);
});

test("the line about the slanted shock fits every shock that can be set", () => {
  let steep = 0, weak = 0;
  for (let theta = 30; theta <= 90; theta += 0.25) for (const M_1 of [2.1, 2.2, 2.5, 3, 4, 5]) for (const gamma of [1.1, 1.4, 1.67]) {
    const v = { theta, M_1, gamma }, q = fu.slanted(v), s = said("slanted-shock", v);
    if (/not turned/.test(s)) near(q.delta, 0, 1e-9);
    if (/hardly turned/.test(s)) { steep++; assert.ok(q.delta < 3 && q.r > 2 && q.M < 1, s); }
    if (/shock is weak/.test(s)) { weak++; assert.ok(q.delta < 4.5 && q.r < 1.25, JSON.stringify([v, q])); }
  }
  assert.ok(steep && weak); assert.match(said("slanted-shock", { theta: 89.85 }), /almost square/);
  // below the largest turn, two shock angles give the same wedge
  const turn = (theta: number): number => fu.slanted({ theta, M_1: 3, gamma: 1.4 }).delta; for (const d of [25, 30, 34]) { let c = 0; for (let q = 20; q < 90; q += 0.1) if ((turn(q) - d) * (turn(q + 0.1) - d) < 0) c++; assert.equal(c, 2); }
});

test("the drawings themselves are right where a check found them wrong", () => {
  // the rays, drawn on, all pass through the image
  for (const v of [{ d_o: 5, R: -3, n_2: 1.7, n_1: 1 }, { d_o: 25, R: 5, n_2: 1.5, n_1: 1 }, { d_o: 5, R: 3, n_2: 1.3, n_1: 1.3 }]) {
    const ix = 146 + fu.behind(v) * 3.4, rays = [...drawn("round-surface", v).matchAll(/x1="([-\d.]+)" y1="([-\d.]+)" x2="400" y2="([-\d.]+)" class="pp-b"/g)].map((m) => m.slice(1).map(Number));
    assert.equal(rays.length, 4); for (const [x, y, end] of rays) assert.ok(Math.abs(y + ((end - y) / (400 - x)) * (ix - x) - 100) < 0.6, JSON.stringify([v, x, y, end]));
  }
  // the ball and the dot on the graph stay at one height, also after 20 seconds
  for (const t of [0, 7, 27, 45.5]) { const s = drawn("layered-water", {}, t), ys = [...s.matchAll(/cy="([\d.]+)" r="[59]" class="pp-b pp-full"/g)].map((m) => m[1]); assert.equal(ys.length, 2); assert.equal(ys[0], ys[1]); }
  // half a free wave at the cutoff is as long as the pipe is wide
  for (const a of [15, 30]) { const m = drawn("pipe-patterns", { a }).match(/x1="24" y1="142" x2="([\d.]+)"/)!; assert.ok(Math.abs(Number(m[1]) - 24 - a * 5.4) < 0.06); }
  // no ray is bent outside the second lens (64 px each way), also when the first one spreads the light
  for (const f_1 of [-8, -14, 10]) for (const D of [0, 4, 8]) { const x2 = 112 + D * 9, ys = [...drawn("two-lenses", { f_1, D }).matchAll(/x1="([-\d.]+)" y1="([-\d.]+)" x2="[-\d.]+" y2="[-\d.]+" class="pp-b"/g)].filter((m) => Math.abs(Number(m[1]) - x2) < 0.06).map((m) => Number(m[2])); assert.ok(ys.length >= 4); for (const y of ys) assert.ok(Math.abs(y - 96) <= 56.1, `${f_1} ${D} ${y}`); }
  // the label at the crack stays inside the frame, and the length is always there
  for (let a = 1; a <= 20; a += 0.1) for (const sigma of [20, 100, 120]) { const m = drawn("crack-tip", { a, sigma }).match(/<text x="([\d.]+)"([^>]*)>above 300 MPa:/)!; assert.ok(m && (/end/.test(m[2]) ? Number(m[1]) > 150 : Number(m[1]) < 208), `${a} ${sigma}`); }
  // the force arrow stays inside the frame in the strongest layering
  for (const t of [0, 0.35, 0.7, 1.05]) for (const m of drawn("layered-water", { rho_1: 1050, rho_2: 995, Delta_z: 0.4, rho_0: 1000 }, t).matchAll(/y[12]="([-\d.]+)"/g)) assert.ok(Number(m[1]) >= 0 && Number(m[1]) <= 224);
  // the smallest Hill circle still shows round the planet's dot
  assert.ok(fu.hold({ a: 2, M_2: 1e27, M_1: 4e30 }) * 52 > 4);
});

test("the answers to the questions about orbits and stars are true", () => {
  const deg = (v: Values): number => (fu.roundBy(v) * 180) / Math.PI;
  both(deg, "orbit-clock", 0, 90, 148, 0.5); both(deg, "orbit-clock", 1, 180, 180, 0.6); assert.ok(deg(g("orbit-clock", 2)[1]) < (4.71 * 180) / Math.PI - 10);
  grows(fu.hold, "hold-a-moon", 0, 2, 0.01); grows(fu.hold, "hold-a-moon", 1, 0.5); grows(fu.hold, "hold-a-moon", 2, 0.79, 0.005);
  both(fu.looks, "star-far-away", 0, 2, 7, 1e-9); near(fu.looks(g("star-far-away", 1)[1]) - fu.looks(g("star-far-away", 1)[0]), 1.505, 0.001); both(fu.looks, "star-far-away", 2, 5, 5, 1e-9);
  grows(fu.inFront, "transit-time", 0, 0.5); near(2 ** 1.5, 2.8, 0.011); near(2 ** 1.5 * 0.5, 1.4, 0.011); grows(fu.inFront, "transit-time", 1, 1.09, 0.002); grows(fu.inFront, "transit-time", 2, 0.55, 0.009);
});

test("the answers to the questions about flow are true", () => {
  grows(fu.lap, "vortex-laps", 0, 4); grows(fu.swirlSpeed, "vortex-laps", 0, 0.5); grows(fu.lap, "vortex-laps", 1, 0.25); grows(fu.swirlSpeed, "vortex-laps", 2, -1);
  const part = (v: Values): number => fu.groupSpeed(v) / v.c_p;
  for (const i of [0, 1, 2]) for (const v of g("wave-group", i)) near(v.c_p, Math.sqrt((9.8 / v.k) * Math.tanh(v.k * v.h)), 0.02); // waves that real water allows
  near(ratio((v) => v.c_p, g("wave-group", 0)), 0.71, 0.01); both(part, "wave-group", 0, 0.5, 0.5, 0.005); both(part, "wave-group", 1, 0.5, 0.97, 0.005); both(part, "wave-group", 2, 0.9, 0.57, 0.005);
  const turn = (v: Values): number => fu.slanted(v).delta;
  both(turn, "slanted-shock", 0, 25.62, 0, 0.005); assert.ok(fu.slanted(g("slanted-shock", 0)[1]).M < 1); both(turn, "slanted-shock", 1, 26, 34, 0.5); both(turn, "slanted-shock", 2, 34, 24, 0.5);
  { const v = g("slanted-shock", 1)[1], most = Math.max(...Array.from({ length: 60 }, (_, i) => turn({ ...v, theta: 30 + i }))); assert.ok(most - turn(v) < 0.2); }
  near(fu.slanted({ theta: 90, M_1: 3, gamma: 1.4 }).M, 0.4752, 1e-3);
  grows(fu.roundHump, "sea-hump", 0, -1); grows(fu.roundHump, "sea-hump", 1, -1); grows(fu.roundHump, "sea-hump", 2, 2);
  for (const Delta_x of [80, 190]) assert.ok(Math.abs(fu.roundHump({ g: 9.8, f: 7e-5, eta_C: 20, eta_E: 0, Delta_x })) / (7e-5 * Delta_x * 1000) < 0.07); // the Rossby number stays small
});

test("the answers to the questions about layers, channels, ground and shaking are true", () => {
  grows(fu.bobs, "layered-water", 0, 2); grows(fu.bobs, "layered-water", 1, Math.SQRT2); both((v) => (2 * Math.PI) / fu.bobs(v), "layered-water", 2, 9, 33, 0.5);
  grows(fu.runs, "open-channel", 0, 2); grows(fu.runs, "open-channel", 1, 0.711, 0.001); both((v) => fu.trough(v).P, "open-channel", 1, 4, 6.7, 0.04); grows(fu.runs, "open-channel", 2, 0.5);
  for (const A of [2, 3, 4]) for (const R of [0.3, 0.5]) { const q = fu.trough({ A, R }); near(q.b * q.y, A); near(A / (q.b + 2 * q.y), R); assert.ok(q.b >= 2 * q.y - 1e-6 && q.b < 13); }
  grows(fu.seeps, "seeping-water", 0, 2); grows(fu.seeps, "seeping-water", 1, 1); grows(fu.seeps, "seeping-water", 2, 1 / 22); assert.ok(1 / 22 < 1 / 20);
  const swing = (v: Values): { machine: number; small: number } => fu.shaken(v.m_2, fu.tuned(v), v.omega);
  grows(fu.tuned, "absorber", 0, 2, 1e-6); grows((v) => swing(v).small, "absorber", 0, 0.5, 1e-6); grows(fu.tuned, "absorber", 1, 4, 1e-6); grows((v) => swing(v).small, "absorber", 2, 4, 1e-6);
  for (const omega of [20, 30, 45]) for (const m_2 of [5, 20]) { const s = swing({ omega, m_2 }); near(s.machine, 0, 1e-6); near(s.small, -1e5 / (m_2 * omega * omega), 1e-6); }
  // the peaks are where the swing changes sign without passing zero
  const peaks = (m2: number): number[] => { const k2 = m2 * 900, out: number[] = []; for (let w = 20; w < 45; w += 0.01) if (Math.abs(fu.shaken(m2, k2, w).machine) > 5 && fu.shaken(m2, k2, w).machine * fu.shaken(m2, k2, w + 0.01).machine < 0) out.push(w); return out; };
  const [a, b, c] = [5, 10, 20].map(peaks); for (const q of [a, b, c]) assert.equal(q.length, 2); assert.ok(c[0] < b[0] && b[0] < a[0] && a[0] < 30 && a[1] > 30 && a[1] < b[1] && b[1] < c[1]);
});

test("the answers to the questions about materials are true", () => {
  assert.equal(CONSTANTS.find((c) => c.id === "e")!.value, 1.602176634e-19); assert.equal(CONSTANTS.find((c) => c.id === "k_B")!.value, 1.380649e-23);
  const e = (v: Values): number => fu.steps(v);
  both(e, "stretch-again", 0, Math.LN2, 2 * Math.LN2, 1e-6); both(e, "stretch-again", 1, 0.69, -0.69, 0.005); both(e, "stretch-again", 2, 0.69, 0.0488, 0.005);
  grows(fu.tip, "crack-tip", 0, 2); grows(fu.tip, "crack-tip", 1, 2); near(fu.tip({ a: 20, sigma: 50, Y: 1.12 }), fu.tip({ a: 5, sigma: 100, Y: 1.12 }));
  grows(fu.net, "one-way-hill", 0, 5.8, 0.02); both(fu.net, "one-way-hill", 1, 18.4, -1.8, 0.05); near(fu.over(g("one-way-hill", 1)[1]), 0.1, 0.02); both(fu.net, "one-way-hill", 2, -1.8, -1.96, 0.05);
  both(fu.rise, "thermometer", 0, 47.5, 9, 1e-9); grows(fu.rise, "thermometer", 0, 0.2, 0.06); grows(fu.rise, "thermometer", 1, 0.5); near(27 / 180, 0.15); assert.ok(27 / 950 < 0.03); // what growing glass takes off with mercury and with petrol
});

test("the answers to the questions about fields, waves and fast air are true", () => {
  for (const [k, id] of [["eps0", "epsilon_0"], ["mu0", "mu_0"]] as const) assert.equal(fu.KS[k], CONSTANTS.find((c) => c.id === id)!.value);
  grows(fu.cloud, "hidden-charge", 0, 2); grows(fu.cloud, "hidden-charge", 1, 0.5); grows(fu.cloud, "hidden-charge", 2, 1); near(fu.inside(fu.holds(0.5)), 0.5, 1e-6); near(Math.exp(-3), 0.05, 0.005); near(Math.exp(-1), 0.37, 0.006);
  grows(fu.coaxial, "coax", 0, 1); both(fu.coaxial, "coax", 1, 74, 46, 0.5); grows(fu.coaxial, "coax", 2, 1.5);
  both(fu.cutoff, "pipe-patterns", 0, 6.56, 6.56, 0.005); both(fu.cutoff, "pipe-patterns", 1, 5, 10, 0.01); both(fu.cutoff, "pipe-patterns", 2, 6.56, 16.1, 0.05);
  for (const a of [15, 30]) for (const b of [8, 14]) assert.equal(fu.below({ v_pu: 1, a, b, m: 1, n: 0 }), 0); near(fu.cutoff({ v_pu: 1, a: 15, b: 8, m: 4, n: 2 }), 54.8, 0.002);
  grows(fu.gathered, "plate-charge", 0, 4); grows(fu.gathered, "plate-charge", 1, 0.64, 0.005); grows(fu.gathered, "plate-charge", 2, -1);
  { let sum = 0; const v = { h: 3, x: 0, y: 0, q: 2 }; for (let r = 0.005; r < 6; r += 0.01) sum += fu.gathered({ ...v, x: r }) * 2 * Math.PI * r * 0.01 * 1e-4; near(sum / -2, fu.nearer({ ...v, x: 6 }), 1e-3); } // the share that lies closer
  const more = (v: Values): number => fu.stopped(v) - v.T;
  both(more, "stopped-air", 0, 44, 176, 1e-9); both(more, "stopped-air", 1, 176, 4, 0.05); assert.ok(more(g("stopped-air", 1)[1]) / 220 < 0.02); both(more, "stopped-air", 2, 160, 240, 1e-9);
});
