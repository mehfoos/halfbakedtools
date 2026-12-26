// The adjustable drawings of relativity, gravitational waves and the universe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import { fromSI, toSI } from "./units.ts";
import type { Values } from "./live/core.ts";
import * as st from "./live/spacetime.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(st.SPACETIME, id, i);
const both = (id: string, i: number, f: (v: Values) => number, a: number, b: number, rel = 0.01): void => { const [p, q] = g(id, i); near(f(p), a, rel); near(f(q), b, rel); };
checkSet(st.SPACETIME);

test("the answers to the questions about fast motion are true", () => {
  const J = (k: "earth" | "ship" | "way") => (v: Values): number => st.journey(v.v)[k];
  near(J("ship")(g("trip", 0)[1]), 7.5); near(J("way")(g("trip", 0)[1]), 6); both("trip", 1, J("ship"), 13.3, 2, 0.02); both("trip", 1, J("earth"), 16.7, 10.2);
  const lost = (v: Values): number => 1 - st.shorter(v) / v.L_0, metres = (v: Values): number => v.L_0 - st.shorter(v);
  near(lost(g("passing-ship", 0)[1]), 0.13, 0.04); near(st.gam(0.87), 2, 0.02); both("passing-ship", 1, lost, 0.046, 0.2); assert.ok(ratio(lost, g("passing-ship", 1)) > 4); both("passing-ship", 2, metres, 32, 64); near(lost(g("passing-ship", 2)[1]), 0.4);
  { const v = g("fire-ahead", 0)[1]; near(st.added(v), 0.994, 1e-3); near(v.v + v.u_prime, 1.8); near(1 + v.v * v.u_prime, 1.81); } both("fire-ahead", 1, st.added, 0.95, 0.983, 1e-3); for (const v of [0, 0.3, 0.9]) near(st.added({ v, u_prime: 1 }), 1);
  { const v = g("fire-ahead", 2)[1], u = st.added(v); near(u, 0.198, 1e-3); near((0.2 - u) / u, 0.01, 0.02); }
  near(ratio((v) => st.aside(v)[1], g("sideways", 0)), 0.6); for (const v of g("sideways", 1)) near(Math.hypot(...st.aside(v)), 1); both("sideways", 1, (v) => (Math.atan2(st.aside(v)[1], st.aside(v)[0]) * 180) / Math.PI, 53, 19, 0.02);
  for (const w of [0.3, 2, 4]) { const [a, b] = st.aside({ v: 0.7, u_x_prime: 0.5 * Math.cos(w), u_y_prime: 0.5 * Math.sin(w) }), back = st.aside({ v: -0.7, u_x_prime: a, u_y_prime: b }); near(Math.hypot(...back), 0.5); }
  near(ratio((v) => st.fast(v).K, g("energy-bars", 0)), 4.7, 0.01); { const v = g("energy-bars", 1)[1], q = st.fast(v); assert.ok(q.K / q.newton < 1.01); near(v.m / q.K, 199, 0.01); }
  near(ratio(st.whole, g("energy-triangle", 0)), 1.58, 1e-2); { const v = g("energy-triangle", 1)[1]; near(st.whole(v), v.p); } both("energy-triangle", 2, (v) => v.p / st.whole(v), 0.71, 0.95);
  near(ratio((v) => st.fast(v).p, g("equal-pushes", 0)), 2.75, 2e-3); near(ratio((v) => st.fast(v).p, g("equal-pushes", 1)), 2); { const v = g("equal-pushes", 0)[1]; near(st.afterPushes(st.fast(v).p / 0.5, v.m), v.u); }
  { const e = st.first(g("event-place", 0)[1]); near(e.x, 2.25); near(e.t, 3.75); near(0.6 * 3.75, 2.25); } near(st.first(g("event-place", 1)[1]).x, 0); near(0.6 * 3, 1.8);
  near(st.first(g("event-time", 0)[1]).t, 2.25); near(st.first(g("event-time", 1)[1]).t, -2.25);
  both("interval", 0, (v) => st.between(v).sq, -3, 12); { const v = g("interval", 0)[1]; near(st.gam(0.6) * (v.Delta_t - 0.6 * v.Delta_x), -0.5); } near(st.between(g("interval", 1)[1]).sq, 0);
  near(ratio((v) => st.stretched(v.v), g("light-shift", 0)), 2); near(st.stretched(-0.6), 0.5);
  { const f = (v: Values): number => v.f_s / st.stretched(v.v), v = g("light-shift-frequency", 0)[1]; near(f(v), 594, 1e-3); near(299792.458 / f(v), 505, 1e-3); near(f(g("light-shift-frequency", 1)[1]), 920); }
});

test("the answers to the questions about gravity are true", () => {
  near(st.km(1), fromSI(toSI(1, "Msun"), "kg") * CONSTANTS.find((c) => c.id === "G")!.value / 299792458 ** 2 / 1000);
  both("deep-clocks", 0, (v) => 60 * st.pace(v), 43, 24, 0.02); near(2 * st.km(10), 29.5, 2e-3); near(ratio(st.pace, g("deep-clocks", 1)), 1);
  near(ratio(st.climb, g("squeeze-star", 0)), 2.9, 0.02); both("squeeze-star", 0, st.climb, 0.19, 0.56); assert.ok(10 / (2 * st.km(2)) < 2); near(ratio(st.climb, g("squeeze-star", 1)), 1);
  near(ratio(st.fallTime, g("fall-in", 0)), 2.8, 0.02); near(ratio(st.fallTime, g("fall-in", 1)), 0.5);
  // the rays really are lost inside the critical distance, and really get past outside it
  for (const M of [1, 6, 11]) { const m = st.km(M), b = st.aim(M); assert.ok(st.ray(m, b * 0.999).caught && !st.ray(m, b * 1.001).caught); near(b / (2 * m), 2.6, 1e-2); }
  { const { pts } = st.ray(1, 1000, 1e6), [x1, y1] = pts[pts.length - 9], [x2, y2] = pts[pts.length - 2]; near(Math.atan2(y1 - y2, x2 - x1), 4 / 1000, 0.02); } // far out: the angle 4GM/(c²b)
  { const [, v] = g("light-rays", 0); near(2 * st.km(v.M), 30, 0.01); near(st.aim(v.M), 78, 0.01); assert.ok(st.ray(st.km(v.M), 50).caught); } near(ratio((v) => st.aim(v.M) ** 2, g("light-rays", 1)), 4);
  both("last-orbit", 0, (v) => st.innermost(v.M).f, 220, 110); { const way = (v: Values): number => 2 * Math.PI * st.innermost(v.M).r * st.innermost(v.M).f * 0.001; both("last-orbit", 1, way, 122, 122); near(way(g("last-orbit", 1)[0]) / 299.792458, 0.41, 0.01); near(ratio((v) => st.innermost(v.M).f, g("last-orbit", 1)), 3); }
  near(st.kerr.light(0), 3); assert.ok(st.kerr.light(0.95) / 3 < 0.5); near(st.kerr.light(-0.95) / 3, 1.32, 0.01); near(st.kerr.horizon(0.5) / 2, 0.93, 0.01); near(st.kerr.horizon(1), 1); assert.ok(st.kerr.bound(0.95) < st.kerr.bound(0) && st.kerr.bound(-0.95) > st.kerr.bound(0));
  for (const f of [st.kerr.horizon, st.kerr.light, st.kerr.bound]) near(f(1), 1);
  near(1 - st.kept(0.5), 0.034, 0.01); near(1 - st.kept(1), 0.29, 0.01); near(ratio(st.skin, g("horizon-area", 0)), 4); near(ratio(st.skin, g("horizon-area", 1)), 0.5);
  near(ratio(st.bend, g("bent-light", 0)), 0.5); near(ratio(st.bend, g("bent-light", 1)), 2); near(st.bend({ M: 1, D: 1 }), 1.75, 2e-3);
  near(st.behind(g("lens-image", 0)[1]), 0); both("lens-image", 1, st.other, -1, -0.0625); { const v = g("lens-image", 1)[1]; near(st.behind({ ...v, theta: st.other(v) }), st.behind(v)); near(st.behind(v), 4, 0.02); }
  near(ratio(st.advance, g("slow-turn", 0)), 1.88, 0.01); { const f = (v: Values): number => (v.a ** 3 / v.M) ** -0.5; near(ratio(st.advance, g("slow-turn", 1)), 2); near(ratio(f, g("slow-turn", 1)), 2.8, 0.02); near(ratio((v) => f(v) * st.advance(v), g("slow-turn", 1)), 5.7, 0.01); }
});

test("the answers to the questions about gravitational waves are true", () => {
  const change = (v: Values): number => v.L * v.h; near(ratio(change, g("stretch-ring", 0)), 4); near(ratio(change, g("stretch-ring", 1)), 1);
  both("chirp-pairs", 0, st.chirpMass, 8.7, 8.7, 2e-3); for (const [a, b] of [[5, 5], [20, 5], [20, 20]]) assert.ok(st.pitch(st.chirpMass({ m_1: a, m_2: b }), 0.02) < 2 * st.innermost(a + b).f); near(ratio((v) => st.pitch(st.chirpMass(v), 0.1), g("chirp-pairs", 1)), 1.54, 0.01); { const [a, b] = g("chirp-pairs", 1); assert.ok((st.chirpMass(b) / st.chirpMass(a)) ** 1.25 < 0.5); }
  { const [a, b] = g("spiral-in", 0), T = st.lasts(a); near(b.t / T, 0.5, 0.01); near(st.nearer(b) / b.a_0, 0.84, 0.01); const c = g("spiral-in", 1)[1]; near(st.nearer(c) / c.a_0, 0.5, 0.01); near(1 - c.t / T, 1 / 16, 0.05); near(T - c.t, 0.6, 0.06); assert.ok(Number.isNaN(st.nearer({ ...c, t: T + 0.1 }))); }
  const T = (v: Values): number => st.lasts({ a_0: v.a_0, mu: (v.m_1 * v.m_2) / (v.m_1 + v.m_2), M: v.m_1 + v.m_2 }); near(ratio(T, g("time-to-merger", 0)), 1 / 16); near(ratio(T, g("time-to-merger", 1)), 1 / 8);
  near(st.boost(0.2), 1.3, 0.01); { const q = ratio((v) => st.boost(v.e), g("stretched-orbit", 1)); assert.ok(q > 5 && q < 6, String(q)); }
  for (const e of [0, 0.3, 0.7]) near(Array.from({ length: 24 }, (_, i) => st.portion(i, e)).reduce((a, b) => a + b, 0) / 24, st.boost(e), 1e-3); // the discs add up to the formula
});

test("the answers to the questions about the universe are true", () => {
  near(ratio((v) => v.H_0 * v.d, g("galaxy-row", 0)), 2);
  assert.equal(CONSTANTS.find((c) => c.id === "m_p")!.value, 1.67262192595e-27);
  near(ratio((v) => st.critical(v.H), g("almost-empty", 0)), 4); { const q = st.critical(70) / 1.67262192595e-27; assert.ok(q > 5 && q < 6); }
  both("stretch-light", 0, (v) => v.R_2 / v.R_1 - 1, 1, 3); both("stretch-light", 1, (v) => v.R_2 / v.R_1 - 1, 1, 1);
  const thin = (i: number): number => st.thinned(g("thin-out", i)[1]).density; near(thin(0), 1 / 8); near(thin(1), 1 / 16); near(st.thinned(g("thin-out", 1)[1]).all, 0.5); near(thin(2), 1);
  both("age", 0, st.ageOf, 9.7, 13.8); { const [a, b] = g("age", 1).map(st.ageOf); near(a - b, 1, 0.1); } for (const O of [0.01, 0.5, 0.9]) near(st.sizeAt({ H_0: 70, Omega_v: O }, st.ageOf({ H_0: 70, Omega_v: O })), 1);
  near(ratio((v) => (1 + v.z) / v.D_M, g("three-distances", 0)), 9 / 8); near(ratio((v) => (v.D_M * (1 + v.z)) ** 2, g("three-distances", 1)), 4);
});

test("the line under a drawing stays true between the steps of the sliders and where two things are equal", () => {
  const say = (id: string, v: Values): string => { const l = st.SPACETIME.find((q) => q.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  assert.match(say("equal-pushes", { u: 0.1, m: 1 }), /^Less than one push/); assert.match(say("equal-pushes", { u: 0.8, m: 1 }), /^The first push/);
  assert.match(say("thin-out", { w: 0.01, R: 1.1 }), /almost exactly/); assert.match(say("thin-out", { w: 1 / 3, R: 2 }), /lost 50%/); assert.match(say("thin-out", { w: -0.5, R: 1.2 }), /holds 31% more/);
  assert.match(say("bent-light", { D: 1 }), /grazes/); assert.doesNotMatch(say("bent-light", { D: 1.02 }), /grazes/);
  assert.match(say("event-place", { v: 0.02 }), /half a per cent/); assert.match(say("event-place", { v: 0.5, x_prime: 0, t_prime: 0 }), /pass each other/); assert.match(say("event-time", { v: 0.6, x_prime: -1 / 3, t_prime: 1 }), /nearly cancel/);
  assert.match(say("sideways", { v: 0.6, u_x_prime: -1 / 3 }), /nearly cancel/); assert.doesNotMatch(say("sideways", { v: 0.02 }), /cancel/);
  assert.match(say("energy-bars", { u: Math.sqrt(3) / 2 }), /as large as/); near(st.fast({ m: 1, u: Math.sqrt(3) / 2 }).K, 1); assert.match(say("age", { Omega_v: 0.74 }), /almost exactly/);
  assert.match(say("lens-image", { theta: 2.1 }), /one closed ring/); assert.match(say("lens-image", { theta: 2.6 }), /second image/);
  assert.match(say("interval", { Delta_x: 0, Delta_t: 0.005 }), /came first/); assert.match(say("interval", { Delta_x: 3, Delta_t: 3 }), /Only light/);
  assert.match(say("light-shift-frequency", { v: 0.6, f_s: 600 }), /0\.625.*0\.8\..*300 THz/); near(600 / st.stretched(0.6), 600 * 0.625 * 0.8);
  // nothing is "1 times" as large, and no part is "100%", anywhere near the ends and the middle of the sliders
  for (const l of st.SPACETIME) for (const c of l.controls) for (let i = 0; i <= 400; i++) {
    const v = { ...Object.fromEntries(l.controls.map((q) => [q.s, q.start])), [c.s]: c.min + ((c.max - c.min) * i) / 400 }, all = l.says(v) + l.draw(v, 0.3).replace(/<[^>]*>/g, "|");
    const bad = all.match(/(^|[^\d.,\u202f])1 times|(^|[^\d.])100%|factor of 1\.? /); assert.ok(!bad, `${l.id} ${JSON.stringify(v)} ${bad?.[0]}`);
  }
});
