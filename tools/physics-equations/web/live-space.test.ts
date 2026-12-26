// The adjustable drawings of orbits, spaceflight, planets and stars.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startOf, type Values } from "./live/core.ts";
import * as s from "./live/space.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(s.SPACE, id, i);
checkSet(s.SPACE);

test("the answers to the questions about orbits are true", () => {
  const o = (v: Values): ReturnType<typeof s.oval> => s.oval(v.a, v.e ?? v.epsilon);
  near(1 - ratio((v) => o(v).b, g("near-end", 0)), 0.13, 0.04); near(ratio((v) => o(v).rp, g("near-end", 0)), 0.5);
  near(ratio((v) => o(v).rp, g("near-end", 1)), 0.2); near(ratio((v) => o(v).b, g("near-end", 1)), 0.5, 0.01); near(ratio((v) => o(v).p, g("near-end", 2)), 0.51);
  near(ratio((v) => o(v).ra, g("far-end", 0)), 1.5); { const [a, b] = g("far-end", 1); near(s.outside(a.epsilon), 0.56, 0.01); near(s.outside(b.epsilon), 0.79, 0.01); let far = 0; for (let i = 0; i < 4000; i++) if (Math.hypot(...s.place((i + 0.5) / 4000, 0.9)) > 1) far++; near(far / 4000, s.outside(0.9), 1e-3); }
  near(s.eccentricity(g("two-ends", 0)[0]), 0); near(s.eccentricity(g("two-ends", 0)[1]), 1 / 3); for (const v of g("two-ends", 1)) near(s.eccentricity(v), 1 / 3);
  const p = (v: Values): number => s.endSpeeds(v)[0], a = (v: Values): number => s.endSpeeds(v)[1];
  { const [x, y] = g("end-speeds", 0); near(p(x), 7.7, 0.01); near(p(y), 8.9, 0.01); near(p(y) - p(x), 1.1, 0.05); assert.ok(a(y) < a(x) / 2); }
  near(ratio(a, g("end-speeds", 1)), 1.23, 0.005); near(ratio(p, g("end-speeds", 2)), Math.sqrt(3)); near(ratio(a, g("end-speeds", 2)), 1.73, 0.002);
  const q = (v: Values): ReturnType<typeof s.split> => s.split(v.h ?? 66000, v.e, v.nu);
  { const v = g("velocity-parts", 0)[1]; for (let nu = -180; nu <= 180; nu++) assert.ok(q({ ...v, nu }).along <= q(v).along); }
  near(ratio((v) => q(v).across, g("velocity-parts", 1)), 0.8); near(ratio((v) => q(v).along, g("velocity-parts", 1)), 0.8); near(ratio((v) => q(v).across, g("velocity-parts", 2)), 1); near(ratio((v) => q(v).along, g("velocity-parts", 2)), 3);
  { const [x, y] = g("climb-angle", 0); near(q(x).phi, 26.6, 0.002); near(q(y).phi, 30); for (let nu = -180; nu <= 180; nu++) assert.ok(q({ ...y, nu }).phi <= q(y).phi + 1e-9); assert.ok(q(y).along < q(x).along); near(q(g("climb-angle", 1)[1]).phi, -30); const [b, c] = g("climb-angle", 2); near(q(b).phi, 16.7, 0.002); near(q(c).phi, 31, 0.002); }
  near(ratio(s.hoverAt, g("hover", 0)), 0.25); near(ratio(s.hoverAt, g("hover", 1)), 1.26, 0.001);
});

test("the answers to the questions about spaceflight are true", () => {
  const turn = (v: Values): number => s.turned(v.e ?? s.passShape(v)), both = (id: string, i: number, a: number, b: number, rel: number, f: (v: Values) => number): void => { const [x, y] = g(id, i); near(f(x), a, rel); near(f(y), b, rel); };
  both("bend", 0, 131, 60, 0.002, turn); near(90 + turn(g("bend", 1)[1]) / 2, 162, 0.002); near(turn(g("bend", 2)[1]), 8.2, 0.003); near(turn({ e: 14 }) / turn({ e: 7 }), 0.5, 0.01);
  both("flyby", 0, 67, 27, 0.02, turn); { const [x, y] = g("flyby", 0); near((s.passShape(y) - 1) / (s.passShape(x) - 1), 4); } both("flyby", 1, 34, 91, 0.01, turn); both("flyby", 2, 20, 103, 0.011, turn); near(6836530 / 398600, 17, 0.01);
  const extra = (v: Values): number => s.together(v) - v.v_esc; near(extra(g("speed-to-spare", 0)[1]), 0.4, 0.02); near(extra(g("speed-to-spare", 1)[1]), 1.5, 0.01); near(ratio(extra, g("speed-to-spare", 1)), 3.8, 0.02); both("speed-to-spare", 2, 1.5, 4.3, 0.01, extra);
  both("transfer", 0, 255, 423, 0.002, s.flight); assert.ok(s.covered(g("transfer", 1)[1].a_t) > 180 && s.covered(g("transfer", 0)[1].a_t) < 180); near(ratio(s.flight, g("transfer", 2)), 0.5);
  both("line-up", 0, 587, 3440, 0.001, s.meet); near(s.meet(g("line-up", 1)[1]), 313, 0.001);
  const cost = (v: Values): number => s.change(v.v_1 ?? v.v, v.v_2 ?? v.v, v.delta);
  near(cost(g("tilt-orbit", 0)[1]), 6); near(ratio(cost, g("tilt-orbit", 1)), 0.5); near(ratio(cost, g("tilt-orbit", 2)), 1.73, 0.002);
  both("tilt-and-speed", 0, 1.5, 1.86, 0.002, cost); near(s.change(3.1, 3.1, 28.5), 1.53, 0.003); both("tilt-and-speed", 1, 4, 3.5, 0.011, cost); { const v = g("tilt-and-speed", 1)[1]; for (let q = 1; q <= 5; q += 0.1) assert.ok(cost({ ...v, v_2: q }) >= cost(v) - 1e-9); }
  near(s.inclination(g("launch", 0)[1]), 45); both("launch", 1, 45, 60, 1e-9, s.inclination); near(s.inclination(g("launch", 2)[1]), 45);
  { const [x, y] = g("bulge", 0); near(s.drift(y).plane, 0); assert.ok(s.drift(x).near > 0 && s.drift(y).near < 0); const z = g("bulge", 1)[1]; assert.ok(Math.abs(s.drift(z).near) < 0.005 * Math.abs(s.drift(x).near)); near(1 / ratio((v) => s.drift(v).plane, g("bulge", 2)), 4.13, 0.002); }
});

test("the answers to the questions about planets are true", () => {
  const both = (id: string, i: number, a: number, b: number, rel: number, f: (v: Values) => number): void => { const [x, y] = g(id, i); near(f(x), a, rel); near(f(y), b, rel); }, left = (v: Values): number => Math.exp(-v.z / s.climb(v));
  near(ratio(s.climb, g("stack-air", 0)), 2); near(ratio(s.climb, g("stack-air", 1)), 1.5); near(ratio(s.climb, g("stack-air", 2)), 0.5);
  both("climb-air", 0, 0.49, 0.24, 0.01, left); both("climb-air", 1, 0.26, 0.35, 0.02, left);
  const T = (v: Values): number => s.warmth(v).T; both("blanket", 0, 288, 255, 0.001, T); near(T(g("blanket", 0)[0]) - T(g("blanket", 0)[1]), 33, 0.01); near(273.15 - T(g("blanket", 0)[1]), 18, 0.02); near(ratio(T, g("blanket", 1)), 1.19, 0.001); near(T(g("blanket", 2)[1]), 303, 0.002);
  { const w = s.warmth(g("blanket", 2)[1]); near(w.ground, 2 * (w.sun - w.back)); near(w.half, w.sun - w.back); }
  near(ratio(s.lift, g("tides", 0)), 1); near(ratio(s.lift, g("tides", 1)), 3.4, 0.01); near(ratio(s.lift, g("tides", 2)), -0.5); assert.ok(Math.abs(s.lift({ ...g("tides", 2)[1], theta: 35.264 })) < 1e-4);
  near(ratio((v) => s.wobble(v).v, g("reflex", 0)), 2); near(ratio((v) => s.wobble(v).T, g("reflex", 0)), 1 / 8); near(ratio((v) => s.wobble(v).v, g("reflex", 1)), 0.5, 0.002); near(ratio((v) => s.wobble(v).T, g("reflex", 1)), 1, 0.002); near(ratio((v) => s.wobble(v).v, g("reflex", 2)), 0.5, 0.01);
  near(ratio((v) => s.hidden(v), g("transit", 0)), 4); near(ratio((v) => s.hidden(v), g("transit", 1)), 0.25);
  { let sum = 0; for (let i = 0; i < 400; i++) for (let j = 0; j < 400; j++) { const x = (i - 199.5) / 40, y = (j - 199.5) / 40; if (Math.hypot(x, y) < 3 && Math.hypot(x - 2.6, y) < 1) sum += 1 / 1600; } near(s.shared(3, 1, 2.6), sum, 0.01); }
});

test("the answers to the questions about stars and gas are true", () => {
  const both = (id: string, i: number, a: number, b: number, rel: number, f: (v: Values) => number): void => { const [x, y] = g(id, i); near(f(x), a, rel); near(f(y), b, rel); };
  near(ratio(s.shines, g("shine", 0)), 16); near(ratio(s.shines, g("shine", 1)), 4); near(ratio(s.shines, g("shine", 2)), 1, 0.002); near((4100 / 5800) ** 4, 0.25, 0.002);
  near(ratio(s.falls, g("sunlight", 0)), 0.25); near(ratio(s.falls, g("sunlight", 1)), 4); near(s.falls(g("sunlight", 1)[1]), s.falls({ L: 1, d: 1 }));
  both("shift", 0, 2.5, 5, 1e-9, s.parsecs); both("shift", 1, 5, 10, 1e-9, s.parsecs); near(s.parsecs({ a: 1, p: 0.6 }) - s.parsecs({ a: 1, p: 0.7 }), 0.24, 0.01); near(ratio(s.parsecs, g("shift", 2)), 1.5);
  both("redshift", 0, 18, -18, 0.001, s.moved); near(ratio(s.moved, g("redshift", 1)), 2 / 3); near(s.moved(g("redshift", 2)[1]), 0.06, 0.001); near(30 / 299792.458, 1e-4, 0.001);
  near(ratio(s.depth, g("fog", 0)), 1); both("fog", 1, 0.37, 0.14, 0.04, (v) => Math.exp(-s.depth(v)));
  near(s.lasts(g("fuel", 0)[1]), 1.25e9); near(s.lasts(g("fuel", 1)[1]), 8e10);
  near(ratio(s.dwarf, g("dwarfs", 0)), 0.79, 0.006); near(ratio(s.dwarf, g("dwarfs", 1)), 0.5); near(8 / 0.5 ** 3, 64);
  { const [x, y] = g("ripple", 0), [p, q] = g("ripple", 1); assert.ok(s.beat(x, x.k) > 0 && s.beat(y, y.k) < 0 && s.beat(p, p.k) < 0 && s.beat(q, q.k) > 0); near(s.beat(y, 2 * Math.PI / s.jeans(y)) / s.beat(y, 0), 0, 1e-9); }
  near(ratio(s.jeans, g("clump", 0)), 0.5); near(ratio(s.jeans, g("clump", 1)), 0.5); assert.ok(s.jeans(g("clump", 0)[0]) > 0.4 && s.jeans(g("clump", 0)[1]) < 0.4);
  both("shock", 0, 3.8, 5.7, 0.006, s.squeeze); near(s.squeeze(g("shock", 1)[1]), 3.9, 0.012); near(s.most(5 / 3), 4); near(s.most(1.4), 6); assert.ok(s.squeeze(g("shock", 1)[1]) < 4);
});

test("the lines under the drawings and the curves hold between the steps of the sliders", () => {
  const says = (id: string, v: Values): string => { const l = s.SPACE.find((q) => q.id === id)!; return l.says({ ...startOf(l), ...v }); }, draws = (id: string, v: Values): string => { const l = s.SPACE.find((q) => q.id === id)!; return l.draw({ ...startOf(l), ...v }, 0); };
  for (const u of [0.6, 2, 4]) near(s.recedes(1, u), (Math.sin(u + 1e-5 + Math.PI) - Math.sin(u - 1e-5 + Math.PI)) / 2e-5, 1e-6); // the star is opposite the planet, and up the picture is away from us
  for (const [id, v] of [["near-end", { e: 0.02 }], ["near-end", { e: 0.05 }], ["two-ends", { r_a: 10000, r_p: 9970 }], ["two-ends", { r_a: 10000, r_p: 9700 }], ["end-speeds", { r_a: 12000, r_p: 11970 }], ["dwarfs", { M_1: 0.5, M_2: 0.502 }], ["sunlight", { d: 1.0015, L: 1 }], ["ripple", {}]] as [string, Values][]) assert.doesNotMatch(says(id, v), /(?<![\d.])(1 times|100%)/, id);
  assert.ok(1 - s.oval(1, 0.05).b < 0.002); assert.match(says("fuel", { M: 1.001, L: 2 }), /as strongly as the Sun/); assert.match(says("speed-to-spare", { v_inf: 0.01 }), /beyond the escape speed/);
  { const v = { ...startOf(s.SPACE.find((l) => l.id === "bulge")!) }, k = 63.4349; assert.ok(Math.abs(s.drift({ ...v, i: k }).near) < 1e-4 && Math.abs(s.drift({ ...v, i: 180 - k }).near) < 1e-4); for (const i of [0, 180]) { const d = s.drift({ ...v, i }); near(Math.abs(d.near), 2 * Math.abs(d.plane)); assert.match(says("bulge", { i }), /3\.24/); } assert.match(says("bulge", { i: 63.4 }), /hardly moves/); }
  const dots = (v: Values): number => (draws("climb-air", { T: 200, m: 0.044, ...v }).match(/r="1\.4"/g) ?? []).length; near(dots({ P_0: 100, g: 10 }), 2 * dots({ P_0: 50, g: 10 }), 0.02); near(dots({ g: 7 }), 2 * dots({ g: 14 }), 0.02); // the weight of the column is the pressure at the ground
});
