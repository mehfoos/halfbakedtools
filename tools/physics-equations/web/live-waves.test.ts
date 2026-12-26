// The adjustable drawings of oscillations, waves and sound.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Values } from "./live/core.ts";
import * as wa from "./live/waves.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(wa.WAVES, id, i);
checkSet(wa.WAVES);

test("the answers to the questions about oscillations are true", () => {
  near(ratio(wa.springT, g("spring", 0)), 2); near(ratio(wa.springT, g("spring", 1)), 1 / 1.73, 0.002); near(ratio(wa.springT, g("spring", 2)), 1);
  near(ratio(wa.bobT, g("pendulum", 0)), 1.41, 0.004); near(ratio(wa.bobT, g("pendulum", 1)), 2.46, 0.002);
  near(ratio(wa.bodyT, g("hanging-body", 0)), 1.73, 0.002); near(ratio(wa.bodyT, g("hanging-body", 1)), 1);
  for (const v of g("hanging-body", 1)) near(wa.apart(v), wa.apart(g("hanging-body", 1)[0])); // the same shape
  { const [a, b] = g("turning", 1); near(wa.shadow(a), 8); near(wa.shadow(b), 0); assert.ok(wa.shadow(b, 0.1) < 0); }
  { const m = g("maxima", 0), h = g("maxima", 1); near(ratio(wa.fastest, m), 2); near(ratio(wa.hardest, m), 4); near(ratio(wa.fastest, h), 1); near(ratio(wa.hardest, h), 2); }
  { const E = (v: Values): number => wa.stored(v.k, v.A); near(ratio(E, g("spring-energy", 0)), 4); near(ratio(E, g("spring-energy", 1)), 0.5); near(wa.stored(60, 5) / wa.stored(60, 10), 0.25); }
  near(ratio(wa.speedAt, g("spring-speed", 0)), 0.87, 0.01); near(ratio(wa.speedAt, g("spring-speed", 1)), 0.5);
  { const [a, b] = g("swing-velocity", 0), w = g("swing-velocity", 1); near(wa.pulse(1, 1, a.omega, a.t, a.phi), 0); near(wa.pulse(1, 1, b.omega, b.t, b.phi), -1, 0.001); near(ratio((v) => wa.reach(1, v.v_max, v.omega), w), 0.5); }
  { const [a, b] = g("swing-acceleration", 0), w = g("swing-acceleration", 1); near(wa.pulse(2, 1, a.omega, a.t, a.phi), -1); near(wa.pulse(2, 1, b.omega, b.t, b.phi), 1, 0.001); near(ratio((v) => wa.reach(2, v.a_max, v.omega), w), 0.25); }
  { const [a, b] = g("damped", 0); near(wa.halving(a), 5.55, 0.001); near(wa.halving(b), 2.77, 0.001); near(ratio(wa.halving, g("damped", 1)), 4); near(wa.envelope(a, wa.halving(a)) / a.A_0, 0.5); }
  { const [a, b] = g("damped-rhythm", 0), c = g("damped-rhythm", 1)[1], T = (2 * Math.PI) / wa.slowed(b); near(1 - wa.slowed(b) / wa.slowed(a), 0.02, 0.02); assert.ok(wa.released(b, T) < 1 / 3 && wa.released(b, T) > 0.25); near(c.b / b.b, 5); near(wa.slowed(c), 0); }
  near(ratio(wa.ringing, g("quality", 0)), 4, 0.01); near(ratio(wa.quality, g("quality", 1)), 1); near(ratio(wa.ringing, g("quality", 1)), 1);
  near(ratio(wa.twistT, g("twisting", 0)), 2); near(ratio((v) => Math.sqrt(v.I), g("twisting", 0)), 2); near(ratio(wa.twistT, g("twisting", 1)), 0.71, 0.005);
});

test("a weight let go from rest follows its equation of motion, with little damping and with much", () => {
  for (const v of [{ omega_0: 4, b: 1.6, m: 1 }, { omega_0: 4, b: 8, m: 1 }, { omega_0: 3, b: 9, m: 1 }]) for (const t of [0.2, 0.9, 2]) {
    const h = 1e-3, x = (u: number): number => wa.released(v, u), speed = (x(t + h) - x(t - h)) / (2 * h), acc = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h);
    assert.ok(Math.abs(acc + (v.b / v.m) * speed + v.omega_0 ** 2 * x(t)) < 1e-3); near(wa.released(v, 0), 1);
  }
});

test("the answers to the questions about waves are true", () => {
  { const [a, b] = g("wave-run", 0); near(wa.lambdaF(a), 32); near(wa.lambdaF(b), 32); near(b.f / a.f, 2); near(b.lambda / a.lambda, 0.5); near(ratio(wa.lambdaF, g("wave-run", 1)), 2); }
  { const [a, b] = g("wave-function", 1); for (const t of [0, 0.4, 1.3]) assert.ok(Math.abs(wa.heightAt(a, a.x, t) + wa.heightAt(b, b.x, t)) < 0.05); }
  { const [a, b] = g("wave-function", 0), top = (v: Values, t: number): number => { let m = 1.3; for (let x = 1.3; x < 1.9; x += 0.001) if (wa.heightAt(v, x, t) > wa.heightAt(v, m, t)) m = x; return m; }; near(top(a, 0.1) - top(a, 0), 0.04, 0.05); near(top(b, 0.1) - top(b, 0), -0.04, 0.05); }
  near(ratio(wa.omegaK, g("wave-wheel", 0)), 0.5); near(ratio(wa.omegaK, g("wave-wheel", 1)), 1);
  near(ratio(wa.stringV, g("string-pulse", 0)), 1.41, 0.005); near(ratio(wa.stringV, g("string-pulse", 1)), 1 / 3);
  { const P = (v: Values): number => wa.perMetre(v) * v.v, E = (v: Values): number => wa.perMetre(v) * v.lambda; near(ratio(P, g("wave-power", 0)), 4); near(ratio(P, g("wave-power", 1)), 1); near(ratio(E, g("wave-energy", 0)), 2); near(ratio(E, g("wave-energy", 1)), 1); }
  near(ratio(wa.sphere, g("sphere", 0)), 0.25); near(ratio(wa.sphere, g("sphere", 1)), 1);
  { const [a, b] = g("two-distances", 0), [c, d] = g("two-distances", 1); near(wa.further(a) / a.I_1, 0.25); near(wa.further(b) / b.I_1, 0.69, 0.01); near(wa.further(c) / c.I_1, 1); near(wa.further(d) / d.I_1, 4); }
  { const [a, b] = g("two-waves", 0), h = g("two-waves", 1)[1], e = g("two-waves", 2)[1]; near(wa.together(a), 2 * a.A); near(wa.together(b), b.A); near(wa.together(h), 0); near(wa.together(e), -2 * e.A); }
  { const [a, b] = g("standing", 0), n = g("standing", 1)[1]; near(wa.standsAt(a), 2 * a.A * Math.sin(a.k * a.x)); assert.ok(Math.abs(wa.standsAt(b)) < 0.03 * Math.abs(wa.standsAt(a))); for (const t of [0, 1, 2]) assert.ok(Math.abs(wa.standsAt({ ...n, t })) < 0.04 * n.A); }
  const f = (v: Values): number => (v.n * v.v) / wa.whole("string", { ...v, n: 1 }), fc = (v: Values): number => v.v / wa.whole("closed", v), fo = (v: Values): number => v.v / wa.whole("open", v);
  near(ratio(f, g("string-notes", 0)), 2); near(ratio(f, g("string-notes", 1)), 1); near(ratio(fo, g("open-notes", 0)), 2); near(ratio(fo, g("open-notes", 1)), 1.054, 0.001); near(ratio(fc, g("closed-notes", 0)), 3); near(ratio(fc, g("closed-notes", 1)), 0.5);
  { const [a, b] = g("closed-notes", 1); assert.ok(b.L === 2 * a.L); near(v2(a), 2 * fc(a)); }
  { const [a, b] = g("string-fits", 0); near(wa.whole("string", a), a.L); near(wa.whole("string", b), 2 * b.L); near(ratio((v) => wa.whole("string", v), g("string-fits", 1)), 1); }
  { const [a, b] = g("open-fits", 0), h = g("open-fits", 1)[1]; assert.ok(Math.abs(wa.swingAt("open", a, 0.5)) < 1e-9); near(Math.abs(wa.swingAt("open", b, 0.5)), 1); near(ratio((v) => wa.whole("open", v), g("open-fits", 0)), 0.5); near(wa.whole("open", h), 4 * h.L / 2); }
  { const a = g("closed-fits", 0)[1], [c, d] = g("closed-fits", 1); near(wa.whole("closed", a), 4 * a.L); near(wa.whole("closed", d) / wa.whole("closed", c), 1 / 3); }
  { const [a, b] = g("soliton", 0), half = (v: Values): number => wa.hump(v, v.v * v.t + v.a + wa.halfWidth(v) / 2) / (v.v / 2); near(half(a), 0.5); near(half(b), 0.5); near(ratio(wa.halfWidth, [a, b]), 0.5); near(wa.hump(b, b.v * b.t + b.a) / wa.hump(a, a.v * a.t + a.a), 4); const [c, d] = g("soliton", 1); near(ratio((v) => wa.hump(v, v.v * v.t + v.a), [c, d]), 1); near((d.t - c.t) * d.v, 6); }
});
/** What a tube open at both ends sounds at lowest. */
const v2 = (v: Values): number => v.v / wa.whole("open", v);

test("the answers to the questions about sound are true", () => {
  { const [a, b] = g("air-moved", 0), [c, d] = g("air-moved", 1); near(wa.cycle(a)[0], 1); assert.ok(Math.abs(wa.cycle(b)[0]) < 0.01); near(wa.cycle(b)[1], 1, 1e-3); near(wa.cycle(d)[0], wa.cycle(c)[0], 1e-3); near(wa.patternV(a), 341, 1e-3); }
  { const [a, b] = g("air-pressure", 0), h = g("air-pressure", 1); near(wa.cycle(a)[1], 1, 1e-3); near(wa.cycle(b)[1], -1, 1e-3); near(ratio(wa.patternV, h), 1); }
  near(ratio(wa.fluidV, g("sound-fluid", 0)), 0.5); near(ratio(wa.fluidV, g("sound-fluid", 1)), 1); near(ratio(wa.solidV, g("sound-solid", 0)), 2); near(ratio(wa.solidV, g("sound-solid", 1)), 0.5);
  near(ratio(wa.gasV, g("sound-gas", 0)), 1.034, 1e-3); near(ratio(wa.gasV, g("sound-gas", 1)), 2.65, 2e-3); near(ratio(wa.gasV, g("sound-gas", 2)), 1.41, 3e-3);
  near(ratio(wa.airV, g("sound-air", 0)), 1.018, 1e-3); { const [a, b] = g("sound-air", 1); near(wa.airV(a), 331, 1e-3); near(wa.airV(b), 349, 1e-3); }
  { const [a, b] = g("decibels", 0), [c, d] = g("decibels", 1); near(wa.level(a), 70); near(wa.level(b), 80); near(wa.level(d) - wa.level(c), 3, 0.004); }
  { const [a, b] = g("adding-levels", 0), c = g("adding-levels", 1)[1], [d, e] = g("adding-levels", 2); near(wa.sumLevel(a), 63, 1e-3); near(wa.sumLevel(b), 70.4, 1e-3); near(wa.sumLevel(c), 73, 1e-3); assert.ok(wa.sumLevel(d) - wa.sumLevel(e) < 0.1 && wa.sumLevel(d) > wa.sumLevel(e)); }
});

test("the answers to the questions about beats, moving sources and rooms are true", () => {
  { const [a, b] = g("beats", 0), [c, d] = g("beats", 1); near(wa.beat(a), 2); near(wa.beat(b), 2); assert.ok(a.f_1 < a.f_2 && b.f_1 > b.f_2); near(wa.beat(c), 4); near(wa.beat(d), 1); }
  near(ratio(wa.meets, g("listener", 0)), 1.5); near(wa.meets(g("listener", 1)[0]), 600); near(wa.meets(g("listener", 1)[1]), 200);
  { const [a, b] = g("both-moving", 0), [c, d] = g("both-moving", 1); near(wa.meets(a), 567, 1e-3); near(wa.meets(b), 400); near(wa.meets(c), 971, 1e-3); near(wa.meets(d), 635, 1e-3); near(wa.meets(c), 400 / (1 - 200 / 340)); }
  near(wa.coneAngle(g("mach", 0)[1]), 30); assert.ok(Number.isNaN(wa.coneAngle(g("mach", 0)[0]))); near(wa.coneAngle(g("mach", 1)[1]), 76, 0.005); assert.ok(wa.mach(g("mach", 2)[0]) < 1 && wa.mach(g("mach", 2)[1]) > 1);
  { const h = g("echoes", 0), [, e] = g("echoes", 1), w = g("echoes", 2); near(ratio(wa.sabine, h), 0.5); near(ratio(wa.eyring, h), 0.47, 0.01); near(wa.sabine(e) / wa.eyring(e), 2.56, 0.002); near(ratio(wa.eyring, w), 2); near(ratio(wa.sabine, w), 2); }
  near(wa.fading2(wa.eyring({ c: 343, V: 64, S: 100, alpha: 0.3 }), { c: 343, V: 64, S: 100, alpha: 0.3 }), 1e-6, 1e-9);
  near(ratio(wa.critic, g("critical", 0)), 0.5); near(ratio(wa.critic, g("critical", 1)), 3.16, 0.001);
  { const T = (i: number): [number, number] => g("wall", i).map(wa.loss) as [number, number], [a, b] = T(0), [c, d] = T(1), [e, f] = T(2); near(a, 24.8, 2e-3); near(b, 30.8, 2e-3); near(d, b); near(c, a); assert.ok(e - f > 19.5 && e - f < 20.1); }
});

test("the sentences hold between the steps of the sliders, too", () => {
  const says = (id: string, v: Values): string => { const l = wa.WAVES.find((x) => x.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  assert.deepEqual([wa.pc(1), wa.pc(0.9999), wa.pc(0.994), wa.pc(4e-11), wa.pc(0)], ["100%", "more than 99.9%", "99.4%", "less than 0.1%", "0%"]);
  assert.deepEqual([wa.times(1.0004), wa.times(1.003), wa.times(0.9996), wa.times(1.5), wa.times(12.34)], ["1.0004", "1.003", "0.9996", "1.5", "12.3"]);
  for (let phi = 0; phi <= 360; phi += 2.5) { const s = says("two-waves", { phi }); assert.equal(/^(In step|One whole wave)/.test(s), phi % 360 === 0, s); assert.equal(/nothing is left/.test(s), phi === 180, s); assert.equal(/^Not quite in step/.test(s), phi % 360 > 0 && Math.min(phi, 360 - phi) < 8, s); }
  for (const id of ["closed-notes", "closed-fits"]) for (const n of [1, 2, 3, 4, 7]) assert.equal(/does not fit/.test(says(id, { n })), n % 2 === 0);
  assert.ok(Math.abs(wa.swingAt("closed", { n: 2 }, 1)) < 1e-9 && Math.abs(wa.swingAt("closed", { n: 4 }, 1)) < 1e-9); // still at the open end
  assert.match(says("damped", { t: 12, b: 2, m: 0.5 }), /have less than 0\.1% of/); assert.match(says("damped-rhythm", { b: 0.1, m: 2, omega_0: 6 }), /by less than 0\.1%/);
  assert.match(says("listener", { v_o: 0.3 }), /1\.0009 times/);
});
