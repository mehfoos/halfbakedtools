// The adjustable drawings of turning, solids, gravity and moving places.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, QUANTITIES } from "./records.ts";
import type { Values } from "./live/core.ts";
import * as tu from "./live/turning.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(tu.TURNING, id, i);
checkSet(tu.TURNING);

test("the answers to the questions about turning are true", () => {
  near(ratio((v) => tu.spun(v).th, g("spin-angle", 0)), 4); near(ratio((v) => tu.spun(v).w, g("spin-angle", 0)), 2);
  for (const id of ["spin-angle", "spin-speed"]) { const [a, b] = g(id, 1); near(tu.spun(a).w, 0); near(tu.spun(b).th, 0); near(tu.spun(b).w, -6); near(a.omega_0, 6); }
  { const [a, b] = g("spin-speed", 0); near(tu.spun(a).w, 8); near(tu.spun(b).w, 12); }
  const V = (v: Values): number => tu.rim(v).v, A = (v: Values): number => tu.rim(v).a;
  near(ratio(V, g("turntable", 0)), 2); near(ratio(A, g("turntable", 0)), 2); near(ratio(V, g("turntable", 1)), 2); near(ratio(A, g("turntable", 1)), 4); near(ratio(V, g("turntable", 2)), 1); near(ratio(A, g("turntable", 2)), 2);
  near(ratio(tu.twist, g("spanner", 0)), 1); near(ratio((v) => v.F, g("spanner", 0)), 2); near(ratio(tu.twist, g("spanner", 1)), 0.866, 1e-3); assert.ok(Math.abs(tu.twist(g("spanner", 2)[1])) < 1e-10);
  near(ratio((v) => tu.pulled(v).w, g("pull-in", 0)), 4); near(ratio((v) => tu.armOf(v.I_f), g("pull-in", 0)), 0.5); near(ratio((v) => tu.pulled(v).Kf, g("pull-in", 1)), 2);
  near(ratio(tu.gain, g("push", 0)), 0.25); near(ratio((v) => tu.armOf(v.I), g("push", 0)), 2); near(ratio(tu.gain, g("push", 1)), 1); near(ratio((v) => v.tau_net, g("push", 1)), 4); near(ratio((v) => tu.armOf(v.I), g("push", 1)), 2);
  near(ratio((v) => v.R * v.omega, g("roll-speed", 0)), 2); near(ratio((v) => v.R * v.omega, g("roll-speed", 1)), 1); near(ratio((v) => v.omega, g("roll-speed", 1)), 2); near(ratio((v) => v.R, g("roll-speed", 1)), 0.5); near(ratio(tu.topSpeed, g("roll-speed", 1)), 1);
  const far = (v: Values): number => v.R * 2 * Math.PI * v.theta; near(ratio(far, g("roll-distance", 0)), 2); near(ratio((v) => far(v) / (2 * v.R), g("roll-distance", 0)), 1); near(far(g("roll-distance", 0)[1]) / 1, 3.14, 1e-3); near(ratio(far, g("roll-distance", 1)), 1);
  for (const i of [0, 1]) { near(ratio(tu.down, g("slope-race", i)), 1); for (const v of g("slope-race", i)) near(tu.shapeOf(v), 1); } near(ratio((v) => v.m, g("slope-race", 0)), 2); near(ratio((v) => v.r, g("slope-race", 1)), 2); near(ratio((v) => v.I_CM, g("slope-race", 1)), 4);
  near(ratio(tu.down, g("slope-race", 2)), 4 / 3); near(tu.shapeOf(g("slope-race", 2)[1]), 0.5);
  near(ratio(tu.precess, g("gyroscope", 0)), 0.5); near(ratio(tu.precess, g("gyroscope", 1)), 1); near(ratio(tu.discOf, g("gyroscope", 1)), 1); near(ratio((v) => v.M, g("gyroscope", 1)), 2); near(1 / ratio(tu.precess, g("gyroscope", 2)), 6, 0.01);
  near(ratio(tu.longer, g("stretch", 0)), 2); near(ratio(tu.stressOf, g("stretch", 0)), 1); near(ratio(tu.stressOf, g("stretch", 1)), 1); near(ratio(tu.longer, g("stretch", 1)), 200 / 70); near(ratio(tu.longer, g("stretch", 2)), 1); near(ratio((v) => v.A, g("stretch", 2)), 2); near(ratio((v) => v.F_perp, g("stretch", 2)), 2);
  assert.ok(QUANTITIES.find((q) => q.id === "stress")!.refValues.some((r) => /^Aluminium breaks/.test(r.label) && r.value === 220e6) && QUANTITIES.find((q) => q.id === "stress")!.refValues.some((r) => /^Steel breaks, strongest/.test(r.label) && r.value === 2e9));
  for (const [l, y] of [["Steel", 200e9], ["Aluminium", 70e9]] as const) assert.ok(QUANTITIES.find((q) => q.id === "elastic-modulus")!.refValues.some((r) => r.label === `${l}, Young's modulus` && r.value === y));
  near(tu.stressOf(g("load-bar", 0)[1]), 225); assert.ok(tu.stressOf(g("load-bar", 0)[0]) < 220); near(ratio(tu.stressOf, g("load-bar", 1)), 1);
  near(ratio(tu.shift, g("bookcase", 0)), 0.5); near(ratio((v) => tu.shift(v) / v.L_0, g("bookcase", 0)), 1); near(ratio(tu.shift, g("bookcase", 1)), 0.5);
  assert.equal(CONSTANTS.find((c) => c.id === "G")!.value, tu.BIG_G);
  near(ratio(tu.pullOf, g("attract", 0)), 0.25); near(ratio(tu.pullOf, g("attract", 1)), 1 / 9); near(ratio(tu.pullOf, g("attract", 2)), 1);
  near(ratio((v) => tu.circling(v).g, g("satellite", 0)), 0.885, 1e-3); near(ratio((v) => tu.circling(v).T, g("satellite", 1)), 8); near(ratio((v) => tu.circling(v).v, g("satellite", 1)), 0.5); near(tu.circling(g("satellite", 2)[1]).T, 24, 1e-3);
  { const [a, b] = g("orbit-energy", 0).map(tu.held); assert.ok(b.K < a.K && b.E > a.E); near(b.U - a.U, 2 * (a.K - b.K)); near(b.K + b.U, b.E); }
  for (const k of ["K", "U", "E"] as const) near(ratio((v) => tu.held(v)[k], g("orbit-energy", 1)), 1 / 3); near(ratio((v) => tu.circling(v).v, g("orbit-energy", 1)), 1);
  { const [a, b] = g("climb", 0); near(tu.turnsAtR(a), 32000, 0.01); near(tu.turnsAtR(b), 190000, 0.03); } near(ratio((v) => tu.speedAt(v), g("climb", 1)), 1); near(ratio((v) => v.m, g("climb", 1)), 10);
  { const [a, b] = g("climb", 2), far = (v: Values): number => tu.speedAt(v, 1e12); near(tu.leaving(a.M, a.r_1), 11.2, 2e-3); near(far(b), 4.3, 0.012); assert.ok(tu.speedAt(b) > 4.4 && tu.turnsAtR(b) === Infinity); }
  const out = (v: Values): number => tu.leaving(v.M, v.R); near(ratio(out, g("escape", 0)), 2); near(ratio((v) => v.M / v.R ** 3, g("escape", 0)), 1); near(ratio(out, g("escape", 1)), 2); near(ratio(out, g("escape", 2)), 1);
  near(ratio((v) => tu.yearOf(v.a, v.M), g("planet-year", 0)), 8); near(ratio((v) => tu.yearOf(v.a, v.M), g("planet-year", 1)), 0.5); near(tu.yearOf(1, 1), 1, 1e-3);
  for (const e of [0, 0.6]) { const [x, y] = tu.onEllipse(e, 0.5), [p, q] = tu.onEllipse(e, 1); near(x, -1 - e, 1e-6); near(p, 1 - e, 1e-6); assert.ok(Math.abs(y) < 1e-6 && Math.abs(q) < 1e-6); }
  near(ratio(tu.pairTime, g("two-stars", 0)), 1); near(ratio(tu.pairTime, g("two-stars", 1)), 2.83, 1e-3);
  { const [, b] = g("orbit-shape", 0); near(tu.reach(b) / tu.reach({ ...b, theta: 0 }), 1.5, 0.03); } near(ratio(tu.reach, g("orbit-shape", 1)), 5); near(tu.reach(g("orbit-shape", 1)[0]), 2); assert.ok(Number.isNaN(tu.reach({ ...g("orbit-shape", 2)[1], theta: 180 })));
  near(ratio(tu.passing, g("pass-by", 0)), 1); near(ratio((v) => v.r, g("pass-by", 0)), 2); assert.ok(Math.abs(tu.passing(g("pass-by", 1)[1])) < 1e-9);
  const hit = (k: "b" | "near" | "sigma") => (v: Values): number => tu.scatter(v)[k]; near(1 / ratio(hit("b"), g("nucleus", 0)), 2.4, 0.01); near(1 / ratio(hit("sigma"), g("nucleus", 1)), 14, 0.01); near(ratio(hit("b"), g("nucleus", 2)), 0.5); near(ratio(hit("near"), g("nucleus", 2)), 0.5);
  { const v = g("nucleus", 0)[1]; near(tu.scatter({ ...v, theta: 180 }).near, v.k / v.E_cm); }
  near(ratio(tu.sideways, g("coriolis", 0)), 2); near(ratio(tu.drift, g("coriolis", 0)), 0.5); near(ratio(tu.sideways, g("coriolis", 1)), 2); near(ratio(tu.drift, g("coriolis", 1)), 1); near(ratio(tu.sideways, g("coriolis", 2)), 2); near(ratio(tu.drift, g("coriolis", 2)), 2);
  near(ratio(tu.flung, g("ride", 0)), 4); near(ratio(tu.flung, g("ride", 1)), 0.5); near(ratio(tu.trailing, g("ride-start", 0)), 1 / 3); near(tu.trailing(g("ride-start", 1)[1]), 0);
  near(ratio(tu.eastward, g("tower", 0)), 8); near(ratio(tu.fallTime, g("tower", 0)), 2); near(tu.eastward(g("tower", 0)[1]), 12, 0.04); assert.ok(ratio(tu.eastward, g("tower", 1)) > 1.4); assert.ok(tu.eastward(g("tower", 2)[1]) < 1e-12); near((5 / 0.4) * 100, 1250);
  near(ratio(tu.swings, g("pendulum-day", 0)), 0.5); near(tu.swings(g("pendulum-day", 0)[1]), 180); near(ratio(tu.swings, g("pendulum-day", 1)), 1.7, 0.02); near(tu.swings(g("pendulum-day", 2)[1]), 0);
  const inStep = (v: Values): number => tu.rates(v).step, against = (v: Values): number => tu.rates(v).opposite;
  near(ratio(inStep, g("swing-opposite", 0)), 1); assert.ok(ratio(against, g("swing-opposite", 0)) > 1.6); { const b = g("swing-opposite", 1)[1]; near(against(b), inStep(b)); }
  near(ratio(inStep, g("swing-together", 0)), 1.41, 0.003); assert.ok(ratio(against, g("swing-together", 0)) < 1.41 && ratio(against, g("swing-together", 0)) > 1); near(ratio(inStep, g("swing-together", 1)), 0.5); near(ratio(against, g("swing-together", 1)), 0.5);
  near(ratio(tu.seenOn, g("trolley", 0)), 1); near(ratio((v) => v.m, g("trolley", 0)), 2); near(tu.seenOn(g("trolley", 1)[1]), 0); near(tu.seenOn(g("trolley", 2)[1]), 0);
});

test("the sentences hold between the steps of the sliders, and bars and arrows stay in the frame", () => {
  const live = (id: string) => tu.TURNING.find((q) => q.id === id)!, full = (id: string, v: Values): Values => ({ ...Object.fromEntries(live(id).controls.map((c) => [c.s, c.start])), ...v }), says = (id: string, v: Values): string => live(id).says(full(id, v));
  assert.match(says("spanner", { theta: 90 }), /the whole length counts/); for (const theta of [88.5, 89, 91]) assert.match(says("spanner", { theta }), /almost the whole length/); assert.match(says("spanner", { theta: 88 }), /Only 99\.9%/);
  assert.match(says("spin-speed", { alpha: 0, omega_0: 2 * Math.PI, t: 1 }), /1 turn so far/); assert.match(says("roll-distance", { theta: 1 / Math.PI }), /about its own width/);
  assert.match(says("pull-in", { I_i: 21.6, I_f: 21.5 }), /very nearly as far out/); assert.match(says("two-stars", { m_1: 1, m_2: 1.004 }), /a little heavier/); assert.match(says("load-bar", { F_perp: 10000, A: 46 }), /only a little above/);
  assert.match(says("satellite", { r: 42160 }), /stay very nearly over one place/); assert.doesNotMatch(says("satellite", { r: 42600 }), /over one place/);
  { const r = 42240 * (86164 / 86400) ** (2 / 3); near(tu.circling({ r, M_E: 5.97e24 }).T * 3600, 86164, 1e-3); assert.ok(r < 42240); } // one turn of Earth, 2π / 7.292115e-5 s
  near(2 * Math.PI / 7.292115e-5, 86164, 1e-5);
  // the strip shows the angle turned, without the angle at the start
  const strip = (v: Values): string => live("spin-angle").draw(full("spin-angle", v), 0).split("whole turns")[1]; assert.equal(strip({ theta_0: 0 }), strip({ theta_0: 6 }));
  // energy for leaving, four times closer in
  { const [a, b] = g("escape", 1); near((b.M / b.R) / (a.M / a.R), 4); }
  for (const [id, v] of [["orbit-energy", { r: 6600, m: 9000, M_E: 9e24 }], ["escape", { R: 3000, M: 3e25 }]] as [string, Values][]) for (const m of live(id).draw(full(id, v), 0).matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="[\d.]+" height="([\d.]+)"|x2="([\d.]+)"/g)) assert.ok(m[3] ? Number(m[3]) <= 356 : Number(m[1]) + Number(m[2]) <= 218, m[0]);
});
