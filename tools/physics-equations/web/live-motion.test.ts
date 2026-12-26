// The adjustable drawings of motion.
import { test } from "node:test";
import assert from "node:assert/strict";
import { QUANTITIES, byId } from "./records.ts";
import { startOf, type Values } from "./live/core.ts";
import * as mo from "./live/motion.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const Q = byId(QUANTITIES), g = (id: string, i: number): [Values, Values] => asked(mo.MOTION, id, i);
checkSet(mo.MOTION);

test("an orbit worked out in steps keeps its energy and closes where the formula says", () => {
  for (const [v, r] of [[6.3, 10000], [7.3, 10000], [8.3, 10000], [6.2, 12000]]) {
    const o = mo.orbit(v, r), a = 1 / (2 / r - (v * v) / mo.EARTH.mu), dist = o.pts.map(([x, y]) => Math.hypot(x, y));
    near(o.far, 2 * a - r, 1e-9);
    if (o.end !== "round") { assert.equal(o.end, "ground"); continue; }
    near(Math.max(...dist), Math.max(r, o.far), 1e-3); near(Math.min(...dist), Math.min(r, o.far), 1e-3); near(o.ts.at(-1)!, o.period, 0.01);
  }
  assert.equal(mo.orbit(3, 10000).end, "ground");
  for (const [v, r] of [[8.92, 10000], [8.93, 10000], [6.7, 18000]]) assert.equal(!Number.isFinite(mo.orbit(v, r).far), v * v / 2 >= mo.EARTH.mu / r, `${v} ${r}`);
  assert.ok(Q["gravitational-parameter"].refValues.some((x) => x.value === mo.EARTH.mu) && Q.distance.refValues.some((x) => x.value === mo.EARTH.R * 1000));
});

test("the answers to the questions about motion are true", () => {
  const R = (v: Values): number => mo.flight(v).R, A = (v: Values): number => mo.swing(v).A;
  near(ratio(R, g("throw", 0)), 4); near(ratio((v) => mo.flight(v).T, g("throw", 0)), 2); near(ratio(R, g("throw", 1)), 1); near(ratio(R, g("throw", 2)), 6, 0.02);
  const hit = (i: number): [number, number] => mo.bounced(g("collision", i)[1]);
  near(hit(0)[0], 0); near(hit(0)[1], 3); assert.ok(hit(1)[1] > 5.7 && hit(1)[1] < 6); assert.ok(hit(2)[0] < -2.7 && hit(2)[0] > -3 && hit(2)[1] > 0 && hit(2)[1] < 0.3);
  const orb = (i: number, k: 0 | 1): ReturnType<typeof mo.orbit> => { const v = g("orbit", i)[k]; return mo.orbit(v.v, v.r); };
  assert.ok(orb(0, 0).e < 0.02 && orb(0, 1).end === "round" && orb(0, 1).far > 2e4); assert.ok(orb(1, 0).far < 7e4 && orb(1, 1).far === Infinity);
  assert.ok(orb(2, 0).e < 0.02 && orb(2, 1).far === Infinity); near(6.7 / Math.sqrt((2 * mo.EARTH.mu) / 18000), 1, 0.01);
  near(ratio(A, g("driven", 0)), 4.5, 0.01); assert.ok(ratio(A, g("driven", 1)) < 0.07); assert.ok(ratio(A, g("driven", 2)) > 0.98); { const [a, b] = g("driven", 2); near(mo.swing(b, 3).A / mo.swing(a, 3).A, 0.5); }
});

const says = (id: string, v: Values): string => { const l = mo.MOTION.find((x) => x.id === id)!; return l.says({ ...startOf(l), ...v }); };
test("the lines under the drawings of motion hold at every setting, also between the steps", () => {
  assert.match(says("throw", { v_0: 5, theta_0: 1, g: 25 }), /An angle of 89° would/); assert.match(says("throw", { v_0: 5, theta_0: 89, g: 25 }), /An angle of 1° would/);
  assert.match(says("throw", { theta_0: 0 }), /Thrown level/); assert.match(says("throw", { theta_0: 90 }), /Straight up/);
  for (let v = 3; v <= 11.001; v += 0.1) for (let r = 7000; r <= 20000; r += 500) {
    const o = mo.orbit(v, r), s = says("orbit", { v, r }), low = Math.min(r, o.far) - mo.EARTH.R;
    assert.equal(/never comes back/.test(s), v * v / 2 >= mo.EARTH.mu / r, s); assert.equal(/falls to the ground/.test(s), low < 0, s);
    if (o.far > 3e5 && o.far < Infinity) assert.match(s, /only just below zero.*other bodies/); else assert.doesNotMatch(s, /other bodies/);
    if (low >= 0 && o.end !== "away" && o.e >= 0.02) assert.equal(/slow a real satellite/.test(s), low < 150, s);
  }
  assert.match(says("orbit", { v: 3.6, r: 16900 }), /only 32 km above/);
});

test("the lines about the pushed weight follow its lag, its peak and its damping", () => {
  const start = startOf(mo.MOTION.find((l) => l.id === "driven")!), size = (v: Values, w: number): number => mo.swing(v, w).A;
  for (const m of [0.5, 0.73, 1, 2, 4]) for (const b of [0.4, 0.9, 1.7, 2.5, 3]) for (const omega_0 of [2.5, 3, 4.1, 5]) {
    const v = { ...start, m, b, omega_0 }, ws = Array.from({ length: 600 }, (_, i) => 0.01 * (i + 1)), best = ws.reduce((a, w) => (size(v, w) > size(v, a) ? w : a));
    for (const omega of ws.filter((_, i) => i % 7 === 3)) {
      const s = says("driven", { ...v, omega }), { lag } = mo.swing({ ...v, omega }), peak = /natural rhythm, at ([\d.]+)/.exec(s);
      assert.doesNotMatch(s, / 1 times/);
      if (/no peak|no rhythm/.test(s)) { assert.equal(best, ws[0], s); assert.equal(/no rhythm/.test(s), b >= 2 * m * omega_0); continue; }
      if (peak) assert.ok(Math.abs(Number(peak[1]) - best) < 0.011, `${s} ${best}`); else assert.ok(best > 0.94 * omega_0, s);
      assert.equal(/damping that limits/.test(s), lag >= Math.PI / 3 && lag <= (2 * Math.PI) / 3, s);
      if (/damping that limits/.test(s)) assert.ok(b * omega >= 1.73 * m * Math.abs(omega_0 ** 2 - omega ** 2));
      if (/before the weight has got going/.test(s)) assert.ok(size(v, omega) < v.F_0 / (m * omega_0 ** 2));
    }
  }
});
