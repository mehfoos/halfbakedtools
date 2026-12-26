// The adjustable drawings of forces, energy and collisions.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Values } from "./live/core.ts";
import * as fo from "./live/forces.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(fo.FORCES, id, i);
checkSet(fo.FORCES);

const about = (x: number, y: number, by = 0.005): void => near(x, y, by);
const both = (id: string, i: number, f: (v: Values) => number): [number, number] => { const [a, b] = g(id, i); return [f(a), f(b)]; };
const are = (got: number[], want: number[], by = 0.005): void => { assert.equal(got.length, want.length); got.forEach((x, i) => (want[i] ? about(x, want[i], by) : assert.ok(Math.abs(x) < 1e-9, `${x}`))); };

test("the answers to the questions about motion are true", () => {
  const now = (v: Values): number => fo.speedAt(v, v.t), way = (v: Values): number => v.x_0 + fo.parts(v, v.t)[0] + fo.parts(v, v.t)[1];
  are(both("steady-change", 0, now), [3, -3]); about(fo.speedAt(g("steady-change", 0)[1], 4) + 1, 1); are(both("steady-change", 1, (v) => v.v_0), [4, -4]); about(now(g("steady-change", 1)[1]), -7);
  for (const v of g("steady-change", 2)) about(fo.speedAt(v, 3) - fo.speedAt(v, 2), 1);
  are(both("two-lanes", 0, way), [8, 32]); are(both("two-lanes", 1, way), [28, 72]); about(ratio(way, g("two-lanes", 1)), 2.6, 0.02); are(both("two-lanes", 2, way), [50, 100]);
  for (const i of [0, 1]) near(ratio((v) => fo.parts(v, v.t)[1], g("two-lanes", i)), 4); near(ratio((v) => fo.parts(v, v.t)[0], g("two-lanes", 1)), 2);
  are(both("braking", 0, fo.stopsAfter), [19.6, 78.4]); near(ratio(fo.stopsAfter, g("braking", 0)), 4); near(ratio((v) => v.v_0 / -v.a, g("braking", 0)), 2);
  are(both("braking", 1, (v) => fo.speedThere(v, v.x)), [0, 19.6]); assert.equal(28 ** 2 - 20 ** 2, 384); near(fo.stopsAfter(g("braking", 1)[0]), 40);
  are(both("braking", 2, fo.stopsAfter), [33, 67], 0.02); { const v = g("braking", 2)[1]; about(fo.speedThere(v, v.x) / v.v_0, 0.63, 0.01); about(v.x - fo.stopsAfter(g("braking", 2)[0]), 6.7, 0.01); }
  { const v = { v_0: 23, a: -4, x_0: 0 }; about(fo.speedThere(v, fo.stopsAfter(v) / 2) / 23, 0.71, 0.01); }
  near(both("train-walk", 0, fo.overGround)[1] + 1, 1); are(both("train-walk", 1, fo.overGround), [7, -3]);
});

test("the answers to the questions about throws, bends and turning are true", () => {
  const T = (v: Values): number => fo.launch(v).T, drop = (v: Values): number => fo.aimed(v).drop;
  near(ratio(T, g("same-height", 0)), 1); for (const v of g("same-height", 0)) near(fo.launch(v).up, 15); { const l = fo.launch(g("same-height", 0)[1]); about(l.along * l.T, 80, 0.01); }
  near(ratio(T, g("same-height", 1)), 0.5);
  are(both("line-of-aim", 0, drop), [3.1, 12.5], 0.01); near(ratio(drop, g("line-of-aim", 0)), 4); are(both("line-of-aim", 1, drop), [11, 2.8], 0.02); near(ratio(drop, g("line-of-aim", 1)), 0.25); near(ratio(drop, g("line-of-aim", 2)), 4 / 3);
  near(ratio(fo.inward, g("bend-acceleration", 0)), 4); near(ratio(fo.inward, g("bend-acceleration", 1)), 0.5); near(ratio(fo.inward, g("bend-acceleration", 2)), 2); near(ratio((v) => v.r / v.v, g("bend-acceleration", 2)), 1);
  are(both("bend-force", 0, fo.holdForce), [6000, 1500]); about(ratio(fo.holdForce, g("bend-force", 1)), 1, 0.021); assert.ok(ratio(fo.holdForce, g("bend-force", 1)) <= 1); near(ratio(fo.holdForce, g("bend-force", 2)), 2);
  near(ratio(fo.rim, g("roundabout", 0)), 2); assert.equal(fo.rim(g("roundabout", 1)[1]), 0); near(ratio(fo.rim, g("roundabout", 2)), 1);
  are(both("banked-road", 0, fo.bankAngle), [8, 30], 0.05); near(ratio(fo.inward, g("banked-road", 0)), 4); are(both("banked-road", 1, fo.bankAngle), [22, 12], 0.05); are(both("banked-road", 2, fo.bankAngle), [22, 68], 0.02);
});

test("the answers to the questions about forces and momentum are true", () => {
  near(ratio(fo.gained, g("push-trolley", 0)), 1); near(ratio(fo.gained, g("push-trolley", 1)), 0.5);
  are(both("two-scales", 0, fo.heavy), [98, 16.2]); are(both("two-scales", 1, fo.heavy), [29.4, 29.2]); near(ratio((v) => v.m, g("two-scales", 1)), 6);
  { const [a, b] = g("tilt-block", 0); about(fo.onSlope(b)[0] / fo.onSlope(a)[0], 0.87, 0.01); near(fo.onSlope(b)[1], (b.m * b.g) / 2); }
  { const [a, b] = g("tilt-block", 1); about(fo.onSlope(a)[0] / (a.m * a.g), 0.71, 0.01); near(fo.onSlope(b)[0], (b.m * b.g) / 2); }
  { const [a, b] = g("push-off", 0); near(b.m_2 * fo.recoil(b), 120); near(b.m_1 * b.v_1_f, -120); near(fo.recoil(b) / fo.recoil(a), 2); near(fo.recoil(b), -2 * b.v_1_f); }
  { const [, b] = g("push-off", 1); near(ratio(fo.recoil, g("push-off", 1)), 2); about(1 + b.m_1 * b.v_1_f + b.m_2 * fo.recoil(b), 1); }
  are(both("balance-plank", 0, fo.middle), [2, 1]); near(ratio(fo.middle, g("balance-plank", 1)), 1); are(both("balance-plank", 2, fo.middle), [1, 0.75]);
  are(both("burn-fuel", 0, (v) => fo.boost(v)), [4.2, 6.2], 0.015); near(ratio((v) => fo.boost(v), g("burn-fuel", 0)), 1.5); about(fo.boost(g("burn-fuel", 0)[1], 40), 2.1, 0.02); { const [a, b] = both("burn-fuel", 1, (v) => fo.boost(v)); assert.ok(a < 3); about(b / 3, 2, 0.05); } near(ratio((v) => fo.boost(v), g("burn-fuel", 2)), 2);
});

test("the answers to the questions about springs, friction and drag are true", () => {
  are(both("spring-pull", 0, fo.pullBack), [-48, 48]); are(both("spring-pull", 1, fo.pullBack), [-64, -64]);
  are(both("spring-store", 0, fo.stored), [2, 8]); are(both("spring-store", 1, fo.stored), [4.5, 4.5]); are(both("spring-store", 2, fo.stored), [5.1, 2.6], 0.02); near(ratio(fo.pullBack, g("spring-store", 2)), 1);
  are(both("grip-limit", 0, fo.grip), [60, 120]); are(both("grip-limit", 1, fo.grip), [50, 50]);
  near(ratio(fo.rub, g("slide-to-stop", 0)), 3); near(ratio(fo.slideOf, g("slide-to-stop", 0)), 1); are(both("slide-to-stop", 1, fo.slideOf), [0.66, 9.2], 0.01); near(ratio(fo.slideOf, g("slide-to-stop", 1)), 14);
  near(ratio(fo.dragOf, g("air-in-front", 0)), 4); about(ratio(fo.dragOf, g("air-in-front", 1)), 1.56, 0.002); about(ratio(fo.dragOf, g("air-in-front", 2)), 1, 0.002);
  about(ratio(fo.steadyFall, g("steady-fall", 0)), 1.41); near(ratio(fo.steadyFall, g("steady-fall", 1)), 2);
  // the fall, worked out in small steps, follows the curve that is drawn
  { const v = { m: 85, A: 0.7, C: 1, rho: 1.21, g: 9.8 }, vT = fo.steadyFall(v); let q = 0; const dt = 1e-3; for (let i = 0; i < 5000; i++) q += (v.g - (v.rho * v.C * v.A * q * q) / (2 * v.m)) * dt; about(q, fo.fallen(v, 5), 1e-3); near(fo.fallen(v, (vT / v.g) * Math.atanh(0.5)), vT / 2); }
});

test("the answers to the questions about energy and collisions are true", () => {
  const [t, d] = [(v: Values): number => fo.halted(v)[0], (v: Values): number => fo.halted(v)[1]];
  near(ratio(t, g("stop-the-sledge", 0)), 2); near(ratio(d, g("stop-the-sledge", 0)), 4); near(ratio(t, g("stop-the-sledge", 1)), 2); near(ratio(d, g("stop-the-sledge", 1)), 2); are(both("stop-the-sledge", 2, t), [1.6, 1.6]); are(both("stop-the-sledge", 2, d), [3.2, 8]);
  near(ratio(fo.workOf, g("pull-at-an-angle", 0)), 0.5); assert.equal(fo.workOf(g("pull-at-an-angle", 1)[1]), 0); are(both("pull-at-an-angle", 2, fo.workOf), [1000, -1000]);
  near(ratio(fo.powerOf, g("power-at-an-angle", 0)), 2); about(ratio(fo.powerOf, g("power-at-an-angle", 1)), 0.71);
  assert.ok(Number.isNaN(fo.arrives(g("over-the-hill", 0)[1])) && fo.journey(g("over-the-hill", 0)[1]).back && !fo.journey(g("over-the-hill", 0)[0]).back); { const v = g("over-the-hill", 0)[1], { xs } = fo.journey(v); about(fo.ground(v, xs.at(-1)!), v.U_i, 0.03); }
  near(fo.arrives(g("over-the-hill", 1)[1]), g("over-the-hill", 1)[1].K_i);
  // a level track: the time over the ground is length / speed
  { const { xs, ts } = fo.journey({ K_i: 8, U_i: 0, U_f: 0 }); about(ts.at(-1)!, (xs.at(-1)! - xs[0]) / (1.1 * 9.8) / 4, 1e-6); }
  near(ratio((v) => fo.highEnergy(v), g("drop-a-box", 0)), 2); are(both("drop-a-box", 0, fo.landing), [9.9, 9.9]); { const [a, b] = g("drop-a-box", 1); near(fo.highEnergy(b) - fo.highEnergy(a), 100); for (const v of [a, b]) near(fo.highEnergy(v) - fo.highEnergy(v, -2), 245); near(fo.landing(a), fo.landing(b)); } about(fo.highEnergy(g("drop-a-box", 2)[1]), -78, 0.01);
  near(ratio(fo.kick, g("stop-or-return", 0)), 2); are(both("stop-or-return", 1, fo.kick), [-6.4, -6.4]); near(ratio((v) => v.m * v.v_i ** 2, g("stop-or-return", 1)), 2);
  are(both("soft-stop", 0, fo.steadyForce), [200, 50]); near(ratio(fo.dent, g("soft-stop", 0)), 4); near(ratio(fo.steadyForce, g("soft-stop", 1)), 1); near(ratio(fo.dent, g("soft-stop", 1)), 0.25);
  { const v = g("stick-together", 0)[1]; near(fo.joined(v), v.v_1 / 2); near(fo.left(v), 0.5); } { const v = g("stick-together", 1)[1]; near(1 + fo.joined(v), 1); near(1 + fo.left(v), 1); } { const v = g("stick-together", 2)[1]; about(fo.joined(v), 2.9, 0.02); near(v.m_2 / v.m_1, 1 / 20); }
});

test("the sentences hold between the steps of the sliders and at their ends", () => {
  const says = (id: string, v: Values): string => { const l = fo.FORCES.find((q) => q.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  assert.match(says("tilt-block", { theta: 0 }), /carries the whole weight/); assert.match(says("tilt-block", { theta: 0.3 }), /nearly 100% of the weight/); assert.match(says("tilt-block", { theta: 89.9 }), /0\.175% of the weight/); assert.match(says("tilt-block", { theta: 90 }), /none of the weight/);
  assert.match(says("banked-road", { v: 22.2, r: 50 }), /just over 100% of the weight/); assert.match(says("grip-limit", { mu_s: 0.9999 }), /nearly 100% of the weight/); assert.match(says("grip-limit", { mu_s: 1 }), /is 100% of the weight/);
  assert.match(says("push-off", { m_1: 80, m_2: 79.9 }), /a little faster/); assert.match(says("push-off", { m_1: 80, m_2: 40 }), /2 times as fast/);
  assert.match(says("burn-fuel", {}), /^87\.5% of the starting mass is burned/); assert.match(says("burn-fuel", { m_0: 20, m: 19.99 }), /not even halve/);
  assert.match(says("pull-at-an-angle", { theta: 1 }), /nearly 100% of its size/); assert.match(says("pull-at-an-angle", { theta: 0 }), /whole force/); assert.match(says("pull-at-an-angle", { theta: 89.7 }), /0\.524% of its size/);
  assert.match(says("stick-together", { m_1: 2, m_2: 2, v_1: 2, v_2: -1.99 }), /Nearly 100% of the kinetic energy has turned/);
  assert.match(says("line-of-aim", { theta_0: 28, x: 40, v_0: 28 }), /target is above/); assert.match(says("line-of-aim", { theta_0: 45, x: 30, v_0: 40 }), /This is outside/);
});
