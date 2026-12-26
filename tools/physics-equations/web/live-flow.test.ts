// The adjustable drawings of fluids: at rest, in pipes, as waves, past bodies, in shocks and in open channels.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Values } from "./live/core.ts";
import * as fl from "./live/flow.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(fl.FLOW, id, i);
/** Both answers of a question against the numbers that its text gives, within half of the last figure. */
const both = (f: (v: Values) => number, id: string, i: number, a: number, b: number, tol: number): void => { const [p, q] = g(id, i).map(f); assert.ok(Math.abs(p - a) <= tol && Math.abs(q - b) <= tol, `${id} ${i}: ${p} ${q}`); };
checkSet(fl.FLOW);

test("the answers to the questions about fluids at rest and in pipes are true", () => {
  const p = (v: Values): number => fl.under(v).p;
  both(p, "under-water", 0, 199, 297, 0.5); near(ratio((v) => fl.under(v).fluid, g("under-water", 0)), 2); { const [a, b] = g("under-water", 1); near(p(a) - p(b), 101.3); near(fl.under(a).fluid, fl.under(b).fluid); } both(p, "under-water", 2, 493, 166, 0.5); near(9.8 / 1.62, 6, 0.01);
  both(fl.pressed, "press", 0, 2000, 4000, 1e-9); near(ratio(fl.pressed, g("press", 1)), 0.5);
  const weight = (v: Values): number => fl.BLOCK.kg * v.g;
  { const [a, b] = g("float", 0); near(fl.lifted(a), weight(a)); near(fl.lifted(b) - weight(b), 19.6); near(fl.lifted(b) - weight(b), 2 * 9.8); const [, moon] = g("float", 1); near(fl.lifted(moon), weight(moon)); const [, thin] = g("float", 2); near(fl.lifted(thin), 68.6); near(weight(thin), 78.4); }
  near(ratio(fl.poured, g("hose", 0)), 4); near(ratio((v) => fl.across(v.A), g("hose", 0)), 2); near(ratio(fl.poured, g("hose", 1)), 1);
  near(ratio(fl.second, g("narrow", 0)), 4); near(ratio((v) => fl.across(v.A_2), g("narrow", 0)), 0.5); near(ratio(fl.second, g("narrow", 1)), 0.5);
  const p2 = (v: Values): number => fl.parts(v).p2;
  both(p2, "bernoulli", 0, 200, 170, 1e-9); { const [a, b] = g("bernoulli", 1); near(p2(a) - p2(b), 49); } both((v) => v.p_1 - p2(v), "bernoulli", 2, 16, 70, 1e-9);
  { const v = g("bernoulli", 2)[1], q = fl.parts(v); near(q.one.reduce((a, b) => a + b), q.two.reduce((a, b) => a + b)); }
  near(ratio(fl.through, g("tube", 0)), 1 / 16); near(ratio(fl.middle, g("tube", 0)), 1 / 4); near(ratio(fl.through, g("tube", 1)), 0.66, 0.01); near(ratio(fl.through, g("tube", 2)), 1);
  { const v = g("tube", 0)[0]; near(fl.through(v), (fl.middle(v) / 2) * Math.PI * 1e-6 * 6e7); } // twice the average in the middle
  { let worst = 0; for (const r of [0.2, 1]) worst = Math.max(worst, fl.reynolds({ rho: 1000, v: fl.middle({ r, p_2: 1000, p_1: 0, eta: 1, l: 0.2 }) / 2, r: r / 10, eta: 1 })); assert.ok(worst < 2000); } // smooth at every setting, for water
  both(fl.instead, "many-tubes", 0, 1, 16, 1e-9); both(fl.instead, "many-tubes", 1, 16, 256, 1e-9); both(fl.instead, "many-tubes", 2, 16, 16, 1e-9); near(ratio(fl.resist, g("many-tubes", 1)), 16); near(ratio(fl.resist, g("many-tubes", 2)), 2);
  both(fl.reynolds, "dye", 0, 1600, 3200, 10); both(fl.reynolds, "dye", 1, 4000, 800, 1e-6); both(fl.reynolds, "dye", 2, 3200, 3200, 1e-6);
  near(ratio(fl.drag, g("sliding-plate", 0)), 2); near(ratio(fl.drag, g("sliding-plate", 1)), 2);
  both(fl.lost, "pipe-friction", 0, 4.59, 1.15, 0.005); both(fl.lost, "pipe-friction", 1, 0.12, 4.0, 0.05); near(ratio(fl.lost, g("pipe-friction", 1)), 32); near(ratio((v) => v.V * v.D ** 2, g("pipe-friction", 1)), 1);
});

test("the answers to the questions about streams past bodies are true", () => {
  both(fl.waterOf, "pitot", 0, 3.86, 15.4, 0.05); near(ratio(fl.waterOf, g("pitot", 0)), 4); near(ratio(fl.waterOf, g("pitot", 1)), 1);
  const fast = (v: Values): number => Math.hypot(...fl.past(v.U, v.a, v.s, (v.phi * Math.PI) / 180)) / v.U;
  near(fast(g("past-cylinder", 0)[1]), 2); assert.ok(fast(g("past-cylinder", 1)[1]) < 1e-9); both(fast, "past-cylinder", 2, 1.17, 1.04, 0.005); near(ratio((v) => fast(v) - 1, g("past-cylinder", 2)), 0.25);
  { const [u, w] = fl.past(1, 1, 1.5, 0.7); assert.ok(u > 0 && w < 0); } // above the axis and behind: outwards, and clockwise
  { const [, above] = fl.past(1, 1, 1, Math.PI / 2, -3), [, under] = fl.past(1, 1, 1, -Math.PI / 2, -3); assert.ok(Math.abs(above) > Math.abs(under)); assert.ok(fl.lifts({ rho: 1, U: 1, Gamma: -3 }) > 0); } // clockwise: faster above, and pushed up
  { let sum = 0; const G = -3, k = 720; for (let i = 0; i < k; i++) { const f = ((i + 0.5) * 2 * Math.PI) / k, w = Math.hypot(...fl.past(1, 1, 1, f, G)); sum += (0.5 * w * w * Math.sin(f) * 2 * Math.PI) / k; } near(sum, fl.lifts({ rho: 1, U: 1, Gamma: G }), 1e-6); } // the pressure round the drawn bar adds up to the formula
  { const line = fl.trace((x, y) => [y, -x], 0, 5, 0.05, 4.9); near(Math.hypot(...line[line.length - 1]), 5, 1e-4); }
  near(ratio(fl.lifts, g("circulating-air", 1)), -1); near(ratio(fl.lifts, g("circulating-air", 2)), 4); assert.equal(Math.abs(fl.lifts(g("circulating-air", 0)[1])), 0);
  both(fl.shed, "eddies", 0, 250, 500, 1e-9); both((v) => v.L / v.St, "eddies", 0, 40, 40, 1e-9); both(fl.shed, "eddies", 1, 250, 500, 1e-9);
});

test("the answers to the questions about waves and drops are true", () => {
  near(ratio(fl.deepSpeed, g("wave-race", 0)), 2); near(ratio(fl.deepSpeed, g("wave-race", 1)), 0.4, 0.02);
  near(ratio(fl.beat, g("wave-orbits", 0)), 1, 1e-4); near((2 * Math.PI) / 0.63, 10, 0.01); both((v) => fl.beat(v) / v.k, "wave-orbits", 1, 9.7, 4.4, 0.05); near((2 * Math.PI) / 0.1, 63, 0.01); near(ratio(fl.beat, g("wave-orbits", 2)), 2, 0.01); near(ratio((v) => fl.beat(v) / v.k, g("wave-orbits", 2)), 0.5, 0.01);
  { const v = g("wave-orbits", 1)[1], [a, b] = fl.orbit(v, v.h), [c, d] = fl.orbit(v, 0); near(b, 1); assert.ok(a > 4 && c / a > 0.95 && d === 0); }
  both((v) => fl.longSpeed(v) * 3.6, "long-wave", 0, 713, 356, 0.5); near(fl.longSpeed(g("long-wave", 1)[1]) * 3.6, 36, 0.02); near(ratio(fl.longSpeed, g("long-wave", 1)), 1 / 20);
  both((v) => fl.rippleSpeed(v) * 100, "ripples", 0, 30, 37, 0.5); { const [l, c] = fl.slowest(g("ripples", 0)[0]), v = { ...g("ripples", 0)[0], k: (2 * Math.PI) / l }; near(l, 1.7, 0.02); near(c, 23, 0.01); near(fl.rippleSpeed(v) * 100, c, 1e-9); near((2 * Math.PI) / 18.5, 1 / 3, 0.03); }
  near(1 - ratio(fl.rippleSpeed, g("ripples", 1)), 0.024, 0.02);
  near(ratio(fl.bond, g("drop", 0)), 1 / 9); near(ratio(fl.bond, g("drop", 1)), 1 / 6, 0.01); assert.ok(ratio(fl.bond, g("drop", 2)) > 1); assert.ok(458.48 / 71.99 > 6);
  const flat = (b: number): number => { const o = fl.lying(b); return o[o.length - 1][1] / Math.max(...o.map((q) => q[0])) / 2; }; // height over width
  { let last = 1; for (const b of [0.004, 0.05, 0.136, 1, 3, 20, 250]) { const f = flat(b); assert.ok(f < last, `${b} ${f}`); last = f; } } near(fl.lying(250)[fl.lying(250).length - 1][1], 2 * Math.sin((75 * Math.PI) / 180) / Math.sqrt(250), 0.12); // a puddle's height
  for (const b of [0.004, 1, 20, 100, 140, 175]) { const p = fl.lying(b); let sum = 0; for (let i = 1; i < p.length; i++) sum += Math.PI * ((p[i][0] + p[i - 1][0]) / 2) ** 2 * (p[i][1] - p[i - 1][1]); near(sum, (4 / 3) * Math.PI, 0.03); } // as much liquid as the ball
  { const o = fl.lying(0.004); near(o[o.length - 1][1], 1 - Math.cos((150 * Math.PI) / 180), 0.03); } // nearly a ball, cut off at the table
});

test("the answers to the questions about shocks, pumps, jets and channels are true", () => {
  const j = (k: "rho" | "p" | "M") => (v: Values): number => fl.jump(v)[k];
  both(j("rho"), "shock-density", 0, 3.86, 5, 0.005); assert.ok(ratio(j("p"), g("shock-density", 0)) > 2.7); near(2.4 / 0.4, 6); near(ratio(j("rho"), g("shock-density", 1)), 1);
  both(j("p"), "shock-pressure", 0, 4.5, 18.5, 1e-9); near(j("p")(g("shock-pressure", 1)[1]), 1.25, 0.01); both(j("M"), "shock-speed", 0, 0.7, 0.43, 0.006); near(j("M")(g("shock-speed", 1)[1]), 0.95, 0.01);
  const at = (i: number) => (v: Values): number => fl.pumped(v)[i];
  near(at(0)(g("pump-flow", 0)[1]), 0.5); near(at(2)(g("pump-flow", 0)[1]), 1 / 8); near(at(0)(g("pump-flow", 1)[1]), 1.5); near(at(2)(g("pump-flow", 1)[1]), 3.38, 0.002);
  near(20 * at(1)(g("pump-head", 0)[1]), 80); near(20 * at(1)(g("pump-head", 1)[1]), 12.8); near(45 * at(2)(g("pump-power", 0)[1]), 360); near(at(2)(g("pump-power", 1)[1]), 0.729);
  both(fl.turned, "turned-jet", 0, -200, -400, 1e-9); both(fl.turned, "turned-jet", 1, -150, -600, 1e-9);
  near(ratio(fl.onGate, g("gate", 0)), 2); near(ratio(fl.onGate, g("gate", 1)), 4); { const v = { h_c: 3, A: 2 }, d = Math.sqrt(2); near(fl.below(v), d ** 4 / 12 / (3 * 2)); } // I_c/(y_c A) of a square
  both(fl.froudeOf, "upstream", 0, 0.65, 1.46, 0.005); near(Math.sqrt(9.8 * 0.3), 1.7, 0.01); both(fl.froudeOf, "upstream", 1, 0.71, 1.01, 0.005);
  const share = (v: Values): number => { const [a, b] = fl.jumpLoss(v); return a / b; };
  both(share, "water-jump", 0, 0.09, 0.39, 0.005); both((v) => fl.after(v) / v.y_1, "water-jump", 0, 2.4, 5.2, 0.05); near(ratio(fl.after, g("water-jump", 1)), 0.5);
  { const v = { y_1: 0.5, Fr_1: 3 }, V = 3 * Math.sqrt(9.8 * 0.5), b = fl.after(v), W = (V * 0.5) / b; near(0.5 + V ** 2 / 19.6 - b - W ** 2 / 19.6, fl.jumpLoss(v)[0]); } // the loss is the difference of the two energies
  both(fl.energyOf, "two-depths", 0, 2.25, 2.25, 0.005); near(fl.otherDepth(g("two-depths", 0)[0]), 0.837, 0.002); both(fl.energyOf, "two-depths", 1, 2.25, 1.88, 0.005); near(fl.criticalOf(g("two-depths", 1)[1]), 1.254, 0.001); near(fl.criticalOf(g("two-depths", 1)[1]) / fl.energyOf(g("two-depths", 1)[1]), 2 / 3, 1e-5);
});

test("the sentences stay true where a value is close to a special one", () => {
  const says = (id: string, v: Values): string => { const l = fl.FLOW.find((q) => q.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  for (const l of fl.FLOW) for (const c of l.controls) for (let i = 0; i <= 200; i++) for (const off of [0, 1e-4, -1e-4]) { // no "1 times" and no "100%" anywhere along any slider, nor just beside its steps
    const x = c.min + Math.round(((i / 200) * (c.max - c.min)) / c.step) * c.step + off * c.step; if (x < c.min || x > c.max) continue;
    assert.doesNotMatch(says(l.id, { [c.s]: x }), /(^|\s)(1 times|100%)/, `${l.id} ${c.s} ${x}`);
  }
  assert.match(says("under-water", { h: 0.5, rho: 700, g: 1, p_0: 150 }), /nearly all of the pressure/); assert.match(says("under-water", { h: 0, p_0: 0 }), /nothing presses/);
  assert.match(says("past-cylinder", { phi: 30, s: 4, a: 4 }), /another direction/); assert.match(says("past-cylinder", { phi: 45, s: 12, a: 1 }), /hardly any difference/);
  assert.match(says("many-tubes", { r: 3.6 }), /The 2 tubes drawn take up 1\.62 times/); assert.match(says("many-tubes", { r: 3.95 }), /lets 95\.1% as much/); near(100 / fl.instead({ r: 3.95 }), 95.1, 0.001);
  assert.match(says("wave-orbits", { k: 0.1, h: 1 }), /almost as far as at the surface/); assert.match(says("upstream", { V: 3.15, D: 1 }), /almost exactly as fast/); assert.match(says("pump-flow", { n_1: 3000, n_2: 3010 }), /less than 2%/); assert.ok(1.005 ** 3 < 1.02 && 0.995 ** 3 > 0.98);
  assert.match(says("water-jump", { Fr_1: 2.5 }), /slows to 32\.6% of its speed/); near(0.5 / fl.after({ y_1: 0.5, Fr_1: 2.5 }), 0.326, 0.002); assert.match(says("water-jump", { Fr_1: 1.01 }), /less than 0\.1%/);
});
