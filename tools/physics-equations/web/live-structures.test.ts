// The adjustable drawings of beams, shafts, vessels, columns, materials, vibrations and crystals.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import { toSIValue } from "./model.ts";
import { startOf, type Values } from "./live/core.ts";
import * as st from "./live/structures.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(st.STRUCTURES, id, i);
checkSet(st.STRUCTURES);

/** A value before and after a question, each within half of the last figure that the text gives. */
const both = (f: (v: Values) => number, id: string, i: number, a: number, b: number, tol: number): void => { const [p, q] = g(id, i).map(f); assert.ok(Math.abs(p - a) <= tol && Math.abs(q - b) <= tol, `${id} ${i}: ${p} ${q}`); };
const grows = (f: (v: Values) => number, id: string, i: number, want: number, tol = 1e-9): void => near(ratio(f, g(id, i)), want, tol);

test("the constants are those of the records", () => {
  for (const [k, id] of [["e", "e"], ["h", "h"], ["m_e", "m_e"], ["eps0", "epsilon_0"]] as const) assert.equal(st.C[k], CONSTANTS.find((c) => c.id === id)!.value);
  near(st.C.u, toSIValue(1, "u"), 1e-9);
});

test("the answers to the questions about beams, shafts and columns are true", () => {
  const I = (v: Values): number => st.layers(v);
  grows(I, "plank-edge", 0, 0.07, 0.02); grows(I, "plank-edge", 1, 8); grows(I, "plank-edge", 2, 2); grows((v) => v.b * v.h, "plank-edge", 0, 1);
  const J = (v: Values): number => st.rings(v.r); grows(J, "round-bar", 0, 16); grows((v) => v.r ** 2, "round-bar", 0, 4); grows(J, "round-bar", 1, 1.46, 0.004); near(st.rings(st.HALF * 10), st.rings(10) / 2);
  grows(st.about, "far-axis", 0, 3.85, 0.005); grows(st.about, "far-axis", 1, 1.013, 2e-4); near(st.about(g("far-axis", 2)[1]), 530000); { const [a, b] = g("far-axis", 1).map(st.sides); assert.ok(b.h > a.h); near(b.h * b.b, a.h * a.b); }
  near(Math.abs(st.layerStress(g("bend-layers", 0)[1])), 0); grows(st.layerStress, "bend-layers", 1, 0.5); grows((v) => st.depthOf(v.I), "bend-layers", 1, 1.26, 0.001); grows(st.layerStress, "bend-layers", 2, -1); assert.ok(st.layerStress(g("bend-layers", 2)[0]) < 0);
  grows(st.bentTo, "bend-strip", 0, 0.5); both(st.bentTo, "bend-strip", 1, 2, 0.7, 1e-9); grows(st.bentTo, "bend-strip", 2, -1); assert.ok(st.bentTo(g("bend-strip", 2)[1]) < 0);
  grows((v) => st.droop(v), "diving-board", 0, 8); grows((v) => st.droop(v), "diving-board", 1, 0.5); grows((v) => st.thick(v.I, 300), "diving-board", 1, 1.26, 0.001);
  grows((v) => st.sagMid(v), "load-middle", 0, 1 / 8); { const v = g("load-middle", 1)[1]; near(st.sagEven({ ...v, w: v.P / v.L }), (5 / 8) * st.sagMid(v)); }
  grows((v) => st.sagEven(v), "load-even", 0, 16); grows((v) => v.w * v.L, "load-even", 0, 2); grows((v) => st.sagEven(v), "load-even", 1, 3.2);
  const share = (v: Values): number => st.tube(v) / st.rings(v.r_o); both(share, "hollow-shaft", 0, 1, 15 / 16, 1e-9); both(share, "hollow-shaft", 1, 15 / 16, 0.65, 0.005); grows(st.tube, "hollow-shaft", 1, 1 / 8, 0.02);
  grows(st.turned, "twist-rod", 0, 0.68, 0.005); grows((v) => st.rodOf(v.J), "twist-rod", 0, 1.1, 0.001); grows((v) => v.J, "twist-rod", 0, 1.46, 0.006); grows(st.turned, "twist-rod", 1, 0.5); grows((v) => st.turned(v) / v.L, "twist-rod", 1, 1);
  grows(st.speedA, "gear-speed", 0, 2); grows(st.speedA, "gear-speed", 1, 1); grows((v) => v.r_B * v.omega_B, "gear-speed", 1, 2);
  grows(st.torqueA, "gear-torque", 0, 0.5); near(st.torqueA(g("gear-torque", 0)[1]) / g("gear-torque", 0)[1].T_B, 0.5); grows(st.torqueA, "gear-torque", 1, 3); grows((v) => v.r_B / v.r_A, "gear-torque", 1, 1 / 3);
  for (const k of ["hoop", "axial", "sphere"] as const) { grows((v) => st.wall(v)[k], "vessel", 0, 2); grows((v) => st.wall(v)[k], "vessel", 1, 1); } { const w = st.wall(g("vessel", 2)[1]); near(w.hoop, 2 * w.axial); }
  grows(st.gives, "column", 0, 0.25); grows(st.gives, "column", 1, 2); grows((v) => st.roundOf(v.I), "column", 1, 1.19, 0.001); grows(st.gives, "column", 2, 0.5);
  for (const L of [1.5, 4]) for (const I of [10000, 100000]) assert.ok(st.crushing({ L, I, E: 200 }) < 90); for (const I of [20000, 50000]) assert.ok(st.crushing({ L: 2, I, E: 200, K: 0.5 }) < 130); // far from crushing
  grows(st.gives, "column-ends", 0, 4); grows(st.gives, "column-ends", 1, 1 / 16);
  { const f = (u: number): number => st.buckled(0.5, u) - 0.5, half = (u: number): number => st.buckled(1, u) / 2; for (const u of [0, 0.2, 0.5, 0.9]) near(f(0.25 + u / 2), half(u)); } // with firm ends, the middle half has the shape of a column whose ends can turn
  for (const K of [0.5, 0.7, 1]) for (const u of [0, 1]) assert.ok(Math.abs(st.buckled(K, u)) < 1e-6); near(st.buckled(2, 1), 1);
  { const bend = (K: number, u: number): number => (st.buckled(K, u + 1e-3) - 2 * st.buckled(K, u) + st.buckled(K, u - 1e-3)) * 1e6; for (const [K, u] of [[0.5, 0.25], [0.5, 0.75], [0.7, 0.3007]]) assert.ok(Math.abs(bend(K, u)) < 0.05, `${K} ${bend(K, u)}`); } // no bending moment at the dots
});

test("the answers to the questions about stress and materials are true", () => {
  const out = (v: Values): number => st.onCut(v).out, along = (v: Values): number => st.onCut(v).along;
  { const [a, b] = g("slanted-cut", 0); near(along(a), 0); near(along(b), out(a) / 2); near(out(b), out(a) / 2); } grows(along, "slanted-cut", 1, 0.64, 0.005);
  const face = (v: Values): { n: number; t: number } => st.facing(v, (v.theta * Math.PI) / 180);
  near(face(g("turned-square", 0)[1]).t, -50); { const v = g("turned-square", 1)[1]; near(face(v).n, 60); near(face({ ...v, theta: 135 }).n, -60); near(face(v).t, 0); } { const [a, b] = g("turned-square", 2); near(face(b).n, 20); near(face(b).t, -face(a).t); }
  { const c = st.circle(g("no-shear", 0)[1]); near(c.m + c.r, 128, 0.002); near(c.m - c.r, -28, 0.01); } near(st.circle(g("no-shear", 1)[1]).r, 0); near(st.circle(g("no-shear", 2)[1]).r, 80);
  { const [x, y] = st.strains(g("press-cube", 0)[1]); assert.ok(x > 0); near(-x / y, 0.38); } for (const q of st.strains(g("press-cube", 1)[1])) near(q, 0); grows((v) => st.strains(v)[0], "press-cube", 2, 0.62);
  const all = (v: Values): number => st.twoWays(v).pull + st.twoWays(v).warm; near(all(g("warm-bar", 0)[1]), 0); near(60000 / 9.8 / 1000, 6, 0.03); near(Math.sqrt(500), 22, 0.02); for (const v of g("warm-bar", 1)) near(all(v), 0); grows((v) => st.twoWays(v).warm, "warm-bar", 1, 0.5);
  const s = (v: Values): number => st.parts(v).fibres / (st.parts(v).fibres + st.parts(v).matrix); near(s(g("fibres", 0)[1]), 0.85, 0.005); grows((v) => st.parts(v).fibres + st.parts(v).matrix, "fibres", 1, 1.02, 0.001);
  grows(st.spot, "ball-spot", 0, 2); grows(st.pressIn, "ball-spot", 0, 2); grows((v) => v.F, "ball-spot", 0, 8); grows(st.spot, "ball-spot", 1, 0.79, 0.005); grows(st.pressIn, "ball-spot", 1, 1.59, 0.002);
  const pieces = (v: Values): number => 100 * st.whole(v); both(pieces, "brittle-pieces", 0, 90, 42, 0.5); both(pieces, "brittle-pieces", 1, 90, 37, 0.5); both(pieces, "brittle-pieces", 2, 72, 99, 0.5); assert.equal(new Set(st.ORDER).size, 100);
});

test("the answers to the questions about vibrations and crystals are true", () => {
  const X = (v: Values): number => 100 * st.passedOn(v).X; both(X, "shaking-floor", 0, 269, 19, 0.5); both(X, "shaking-floor", 1, 17, 61, 0.5); both(X, "shaking-floor", 2, 100, 100, 1.1);
  for (const z of [0.15, 1]) { assert.ok(st.passedOn({ zeta: z, r: 1.3 }).X > 1); } assert.ok(st.passedOn({ zeta: 1, r: 1.3 }).X < st.passedOn({ zeta: 0.15, r: 1.3 }).X && st.passedOn({ zeta: 1, r: 1.6 }).X > st.passedOn({ zeta: 0.15, r: 1.6 }).X);
  { const v = { zeta: 0.3, r: 1.7 }, { X: A, lag } = st.passedOn(v); for (const p of [0, 1, 2]) { const w = v.r, x = A * Math.sin(p - lag), dx = A * w * Math.cos(p - lag); near(-w * w * x + 2 * v.zeta * (dx - w * Math.cos(p)) + (x - Math.sin(p)), 0); } } // it obeys the equation of motion
  grows(st.hum, "ruler", 0, 4); grows(st.hum, "ruler", 1, 2); near(st.bowed(1), 1); near(st.bowed(0), 0); near(st.bowed(0.5), 0.3395, 0.002);
  grows(st.chainOf, "atom-chain", 0, 1.46, 0.004); { const [a, b] = g("atom-chain", 1); assert.ok(st.chainOf(b) < 0.02 * st.chainOf(a)); } grows(st.chainOf, "atom-chain", 2, 0.5);
  { const [a, b] = g("two-atoms", 0).map(st.pairs); assert.ok(b[1].w < a[1].w / 20 && b[0].w > a[0].w && b[0].u[0] * b[0].u[1] < 0); } { const b = st.pairs(g("two-atoms", 1)[1]); assert.ok(Math.abs(b[0].u[1]) < 0.02 && Math.abs(b[1].u[0]) < 0.02); } { const [a, b] = g("two-atoms", 2).map(st.pairs); assert.ok(a[0].w / a[1].w > 1.4 && b[0].w / b[1].w < 1.01); }
  for (const v of [{ c_1: 20, M_1: 20, M_2: 40, k: 3, a: 0.5 }, { c_1: 9, M_1: 50, M_2: 11, k: 8, a: 0.44 }]) for (const { w, u } of st.pairs(v)) for (const [m, p, q] of [[v.M_1, u[0], u[1]], [v.M_2, u[1], u[0]]]) near(m * st.C.u * w * w * p, 2 * v.c_1 * (p - q * Math.cos((v.k * v.a) / 2)), 1e-6); // Newton's second law for both atoms
  { const [a, b] = g("ion-well", 0), low = st.ionEnergy({ ...a, r: 0.28 }); near(st.ionEnergy(b) - low, 0.58, 0.01); near(st.ionEnergy(a) - low, 0.24, 0.02); } grows(st.ionEnergy, "ion-well", 1, 0.57, 0.005);
  grows(st.seaLevel, "electron-sea", 0, 1); grows(st.seaLevel, "electron-sea", 1, 1.59, 0.002);
  { const f = (E: number, V: number): number => (V * E ** 1.5), v = { N: 1e23, V: 2 }, w = { N: 5e22, V: 3 }; near(f(st.seaLevel(v), 2) / f(st.seaLevel(w), 3), 2); } // the filled area is the number of electrons
  grows((v) => st.zone(v).n, "empty-zone", 0, 1.29, 0.002); grows((v) => st.zone(v).p, "empty-zone", 0, 0.26, 0.01); grows((v) => st.zone(v).n, "empty-zone", 1, 1.41, 0.003);
});

test("the lines under the drawings hold between the steps of the sliders", () => {
  const says = (id: string, v: Values): string => { const l = st.STRUCTURES.find((q) => q.id === id)!; return l.says({ ...startOf(l), ...v }); }, draws = (id: string, v: Values): string => { const l = st.STRUCTURES.find((q) => q.id === id)!; return l.draw({ ...startOf(l), ...v }, 0); };
  assert.match(says("gear-speed", { r_A: 30.2, r_B: 30.4 }), /A is smaller/); assert.match(says("gear-speed", { r_A: 30.4, r_B: 30.2 }), /B is smaller/); assert.match(says("gear-speed", { r_A: 30, r_B: 30 }), /Equal gears/);
  for (const [id, v] of [["slanted-cut", { theta: 88 }], ["plank-edge", { b: 100, h: 100.1 }], ["gear-torque", { r_A: 40, r_B: 40.1 }], ["column-ends", { K: 0.9985 }], ["far-axis", { d_y: 0.5 }], ["ruler", { L: 0.275, kappa: 0.473, c_B: 3000 }]] as [string, Values][]) assert.doesNotMatch(says(id, v), /(?<![\d.])1 times/, id);
  assert.match(draws("round-bar", { r: 25 }), />the same</); assert.match(draws("round-bar", { r: 25.01 }), />almost the same</);
  assert.match(draws("hollow-shaft", { r_i: 3 }), /almost 100% is left/); assert.match(draws("hollow-shaft", { r_i: 0 }), />100% is left/); assert.doesNotMatch(says("hollow-shaft", { r_i: 0.5 }), /100%/);
  for (let M_1 = 10; M_1 <= 60; M_1 += 2) for (let M_2 = 10; M_2 <= 60; M_2 += 2) for (const u of [0.971, 1, 1.029]) { // only one kind of atom moves, where the line says so
    const v = { M_1, M_2, k: (Math.PI / 0.5) * u, a: 0.5, c_1: 20 };
    if (/almost only one/.test(says("two-atoms", v))) for (const { u: [p, q] } of st.pairs(v)) assert.ok(Math.min(Math.abs(p), Math.abs(q)) <= 0.25);
  }
  { const v = { k: 10.4, a: 0.6 }, [o, s] = st.pairs({ ...v, M_1: 20, M_2: 40, c_1: 20 }); assert.match(says("two-atoms", v), /as a very long one would/); assert.ok(o.u[0] * o.u[1] < 0 !== s.u[0] * s.u[1] < 0); }
  near(st.passedOn({ zeta: 0, r: 0.5 }).X, 1 / (1 - 0.25)); // without the damper, the mass has its own rhythm at r = 1
  assert.ok(100 * Math.exp(-1) > 36.5 && 100 * Math.exp(-1) < 37.5); near(st.whole({ sigma: 100, sigma_0: 100, m: 7, V: 1, V_0: 1 }), 0.37, 0.006); // the reference stress
});
