// The adjustable drawings of heat, gases, the laws of thermodynamics, statistical physics and engines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, byId } from "./records.ts";
import { toSIValue } from "./model.ts";
import type { Values } from "./live/core.ts";
import * as he from "./live/heat.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(he.HEAT, id, i);
/** Both answers of a question against the numbers that its text gives, within half of the last figure. */
const both = (f: (v: Values) => number, id: string, i: number, a: number, b: number, tol: number): void => { const [p, q] = g(id, i).map(f); assert.ok(Math.abs(p - a) <= tol && Math.abs(q - b) <= tol, `${id} ${i}: ${p} ${q}`); };
checkSet(he.HEAT);

test("the constants are those of the records", () => {
  const C = byId(CONSTANTS);
  for (const c of ["R", "k_B", "sigma"] as const) assert.equal(he.K[c], C[c].value);
  near(he.K.u, toSIValue(1, "u"), 1e-9);
});

test("the few molecules and walkers that are drawn stand for the many", () => {
  assert.equal(new Set(he.FORTY).size, 40);
  near(Math.sqrt(he.FORTY.reduce((a, s) => a + s * s, 0) / 40), Math.sqrt(1.5), 0.02); near(he.FORTY.reduce((a, s) => a + s, 0) / 40, 2 / Math.sqrt(Math.PI), 0.01);
  let sum = 0; for (let v = 0.5; v < 4000; v++) sum += he.share(v, 422); near(sum, 1, 1e-6); // the area under the curve
  near(he.FLIGHTS.reduce((a, b) => a + b) / 40, 1); assert.ok(he.FLIGHTS.filter((x) => x < 1).length > 23 && he.FLIGHTS.filter((x) => x < 1).length < 28); // 63% of exponential distances are below their average
  for (let k = 1; k <= 100; k++) { const r = Math.sqrt(he.WALKS.reduce((a, w) => a + w[k] ** 2, 0) / 40); if (k >= 4) near(r / Math.sqrt(k), 1, 0.12); near(he.WALKS.reduce((a, w) => a + w[k], 0), 0); }
});

test("the answers to the questions about heat are true", () => {
  const each = (v: Values): number => v.alpha * v.Delta_T * 1000;
  both(he.grown, "bridge-stretch", 0, 0, 0.84, 0.005); near(each(g("bridge-stretch", 0)[1]), 0.66); both(he.grown, "bridge-stretch", 1, 0.36, 0.75, 1e-9); near(ratio(he.grown, g("bridge-stretch", 2)), -1);
  assert.ok(he.widened(g("plate-hole", 0)[1]) > 0); both(he.widened, "plate-hole", 1, 1.4, 2.8, 1e-9);
  both(he.rise, "warming-up", 0, 88, 9.6, 0.5); near(4186 / 452, 9, 0.04); both(he.rise, "warming-up", 1, 30, 30, 0.5);
  both((v) => he.flux(v) * v.A, "heat-wall", 0, 240, 120, 1e-9); both(he.flux, "heat-wall", 1, 60, 60, 1e-9); both((v) => he.flux(v) * v.A, "heat-wall", 2, 336, 28, 0.5); near(0.84 / 0.035, 24);
  const gives = (v: Values): number => v.A * he.glow(v.e, v.T_1), gets = (v: Values): number => v.A * he.glow(v.e, v.T_2), hot = (v: Values): number => v.A * he.glow(v.e, v.T);
  { const w = g("warm-body", 0)[1]; near(gives(w), 723, 0.001); near(gets(w), 625, 0.001); near(gives(w) - gets(w), 99, 0.006); const s = g("warm-body", 1)[1]; near(gives(s), 625, 0.001); assert.equal(gives(s), gets(s)); }
  for (const f of [gives, gets]) near(ratio(f, g("warm-body", 2)), 0.1, 0.04);
  near(ratio(hot, g("hot-body", 0)), 16); near(ratio(hot, g("hot-body", 1)), 2); near(ratio(hot, g("hot-body", 2)), 2, 0.005); near(476 / 400, 1.19);
});

test("the answers to the questions about gases are true", () => {
  both(he.pressed, "gas-piston", 0, 91, 183, 0.5); near(ratio(he.pressed, g("gas-piston", 0)), 2); near(ratio(he.pressed, g("gas-piston", 1)), 1.07, 0.002); near(ratio(he.pressed, g("gas-piston", 2)), 1);
  both(he.pressed, "breath", 0, 60, 121, 0.5); near(ratio(he.pressed, g("breath", 1)), 1);
  { const [a, b] = g("two-gases", 0), [c, d] = g("two-gases", 1); assert.deepEqual([a.p_1, b.p_1, b.p_2], [60, 60, 80]); assert.deepEqual([c.p_1 + c.p_2, d.p_1 + d.p_2], [100, 100]); }
  for (const id of ["speeds", "speeds-molar"]) for (const k of [0, 1, 2]) { near(ratio((v) => he.speeds(v)[k], g(id, 0)), 2); near(ratio((v) => he.speeds(v)[k], g(id, 1)), 2.6, 0.02); }
  near(28 / 4, 7);
  near(ratio(he.free, g("molecule-hits", 0)), 0.5); near(ratio(he.free, g("molecule-hits", 1)), 0.25); near(ratio(he.free, g("molecule-hits", 2)), 2);
});

test("the answers to the questions about work and engines are true", () => {
  assert.equal(he.stored(g("energy-store", 0)[1]), 1500); assert.equal(he.stored(g("energy-store", 1)[1]), 0); assert.equal(he.stored(g("energy-store", 2)[1]), -1500);
  both(he.work, "steady-push", 0, 450, 450, 1e-9); both(he.work, "steady-push", 1, 300, 300, 1e-9); both(he.work, "steady-push", 2, 600, -600, 1e-9);
  both(he.work, "even-heat", 0, 173, 173, 0.5); near(ratio(he.work, g("even-heat", 1)), 2);
  near(ratio(he.squeezed, g("squeeze-pressure", 0)), 12, 0.03); { const [a, b] = g("squeeze-pressure", 1); near(he.squeezed(a) / a.p_1, 12, 0.03); near(he.squeezed(b) / b.p_1, 20, 0.01); }
  both((v) => he.squeezed(v) - 273.15, "squeeze-heat", 0, 20, 327, 0.5); both((v) => he.squeezed(v) - 273.15, "squeeze-heat", 1, 20, -84, 0.5);
  { const [a, b] = g("pressure-heat", 0), hotter = ratio(he.squeezed, [a, b]); assert.ok(b.p_2 === 10 * b.p_1 && hotter < 2 && 10 / hotter > hotter); } both((v) => he.squeezed(v) - 273.15, "pressure-heat", 1, 20, -33, 0.5);
  both(he.best, "best-engine", 0, 0.5, 0.67, 0.005); near(he.best({ T_h: 700, T_c: 300 }), 0.57, 0.005); both(he.best, "best-engine", 1, 0.6, 0.6, 1e-9); near(he.best(g("best-engine", 2)[1]), 0);
  both((v) => he.lifted(v) + 1, "uphill", 0, 14.7, 7.8, 0.05); both((v) => he.lifted(v) + 1, "uphill", 1, 10.1, 10.4, 0.05);
  both(he.otto, "otto-piston", 0, 0.51, 0.63, 0.005); both(he.otto, "otto-piston", 1, 0.56, 0.75, 0.005);
  both(he.thrust, "jet-push", 0, 24, 24, 1e-9); both((v) => he.useful(v.c_0, v.c_5), "jet-push", 0, 0.5, 0.67, 0.005); both(he.thrust, "jet-push", 1, 20, 40, 1e-9); assert.equal(he.thrust(g("jet-push", 2)[1]), 0);
  both((v) => he.useful(v.c_0, v.c_exit), "jet-share", 0, 0.5, 0.8, 1e-9); both((v) => he.useful(v.c_0, v.c_exit), "jet-share", 1, 0.67, 0.4, 0.005);
  // the share is the power of the thrust over the energy that the air gains each second
  near(he.useful(200, 400), (100 * 200 * 200) / (0.5 * 100 * (400 ** 2 - 200 ** 2)));
});

test("the answers to the questions about chance and order are true", () => {
  both(he.spreadOf, "walkers", 0, 4, 8, 1e-9); both(he.spreadOf, "walkers", 1, 5, 5, 1e-9);
  both(he.filled, "fermi-ladder", 0, 0.5, 0.5, 1e-9); both(he.filled, "fermi-ladder", 1, 0.02, 0.4, 0.005);
  const over = (v: Values): number => ((v.E - v.mu) * 1.602176634e-19) / (he.K.k_B * v.T); both(over, "fermi-ladder", 1, 3.9, 0.4, 0.05);
  assert.ok(Number.isNaN(he.order(g("two-valleys", 0)[0])) && he.order(g("two-valleys", 0)[1]) > 0); near(ratio(he.order, g("two-valleys", 1)), 2);
  // the ball lies at the lowest point of the curve that is drawn
  for (const v of [g("two-valleys", 0)[1], ...g("two-valleys", 1)]) { const m = he.order(v); for (const d of [-0.02, 0.02]) assert.ok(he.energyAt(v, m) < he.energyAt(v, m + d)); }
});

test("hot metal in cold water gives off what the water takes in", () => {
  for (const v of g("mixing", 0).concat(g("mixing", 1))) { const T = he.settled(v); near(v.m_hot * v.c_hot * (v.T_hot - T), v.m_cold * v.c_cold * (T - v.T_cold), 1e-9); } // the two shaded areas
  near(he.settled(g("mixing", 0)[1]), 59, 0.005); near(he.settled(g("mixing", 1)[1]), 43, 0.005); near((0.25 * 4186) / (0.5 * 900), 2.3, 0.02);
});

test("the marks of the molecule's hits stay close to the average, and its path in the frame", () => {
  const count = (v: Values): number => he.pathOf(v, 1000).at.length - 2;
  for (let p = 75; p <= 200; p += 12.5) for (let r = 0.12; r <= 0.2501; r += 0.01) for (const T of [200, 250, 300, 350, 400]) {
    const v = { p, r, T }, { pts } = he.pathOf(v, 1000);
    assert.ok(Math.abs(count(v) - 1000 / he.free(v)) < 2.5, `${p} ${r} ${T}: ${count(v)} ${1000 / he.free(v)}`); // one or two
    for (const [x, y] of pts) assert.ok(Math.abs(x * 0.34) < 175 && 84 + y * 0.34 > 5 && 84 + y * 0.34 < 163);
  }
  for (const i of [0, 1, 2]) for (const v of g("molecule-hits", i)) assert.equal(count(v), Math.round(1000 / he.free(v)));
});

test("the sentences hold at the ends of the sliders and between their steps", () => {
  const says = (id: string, v: Values): string => { const l = he.HEAT.find((x) => x.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  const store = (Q: number, W: number): string => says("energy-store", { Q, W });
  assert.match(store(1000, -1000), /^Heat and work both come in and/); assert.match(store(-1000, 1000), /^Heat and work both go out and/);
  assert.match(store(0, -1), /^Work comes in and/); assert.match(store(5, 0), /^Heat comes in and/); assert.match(store(0, 5), /^Work goes out and/); assert.match(store(-5, 0), /^Heat goes out and/);
  assert.match(store(5, 1), /^More comes in/); assert.match(store(-5, -1), /^More goes out/); assert.match(store(5, 5), /same as before/); assert.match(store(0, 0), /No heat and no work/);
  assert.match(says("two-gases", { p_1: 0 }), /^Only one/); assert.match(says("two-gases", { p_2: 0 }), /^Only one/);
  for (const [T, rough] of [[260, true], [269.9, true], [270, false], [300, false]] as [number, boolean][]) assert.equal(/rough guide/.test(says("two-valleys", { T, T_C: 310 })), rough);
  assert.match(says("squeeze-heat", { V_1: 240, V_2: 40 }), /from 20 °C to 327 °C/); assert.match(says("squeeze-heat", { V_1: 240, V_2: 239.9 }), /by less than 1 °C/);
  const thrusts = (c_5: number): string => he.HEAT.find((l) => l.id === "jet-push")!.draw({ m_dot: 20, c_5, c_0: 200 }, 0);
  assert.ok(/thrust: none/.test(thrusts(200)) && !/thrust: none/.test(thrusts(210)));
});
