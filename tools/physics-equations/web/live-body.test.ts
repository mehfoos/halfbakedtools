// The adjustable drawings of physics in living things.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, QUANTITIES } from "./records.ts";
import { toSIValue } from "./model.ts";
import { clear, startOf, type Values } from "./live/core.ts";
import * as bo from "./live/body.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(bo.BODY, id, i);
/** A value before and after a question. */
const both = (f: (v: Values) => number, q: [Values, Values], a: number, b: number, rel = 1e-9): void => { near(f(q[0]), a, rel); near(f(q[1]), b, rel); };
checkSet(bo.BODY);

test("the constants and units of the drawings are those of the records", () => {
  for (const [k, x] of Object.entries(bo.K)) assert.equal(CONSTANTS.find((c) => c.id === k)!.value, x, k);
  near(toSIValue(1, "mmHg"), bo.MMHG, 1e-9); near(toSIValue(1, "cmH2O"), 10 * bo.MMH2O);
  const text = (id: string): string => JSON.stringify(ENTRIES.find((e) => e.id === id));
  assert.ok(/each ventricle/i.test(text("cardiac-output")) && /0\.05 cm without myelin and 0\.7 cm with myelin/.test(text("axon-signal-attenuation")) && /radius of 5 µm/.test(text("axon-signal-attenuation")) && /−6 and 5 mmHg/.test(text("capillary-filtration-pressure")) && /Typical threshold/.test(JSON.stringify(QUANTITIES.find((q) => q.id === "membrane-potential"))));
});

test("the answers to the questions about blood are true", () => {
  both(bo.pumped, g("heart-beats", 0), 9, 9); near(ratio((v) => v.SV, g("heart-beats", 0)), 2); near(ratio((v) => v.HR, g("heart-beats", 0)), 0.5);
  both(bo.pumped, g("heart-beats", 1), 5.25, 19.5); near(ratio(bo.pumped, g("heart-beats", 1)), 3.7, 0.01); near(ratio((v) => v.HR, g("heart-beats", 1)), 2);
  near(bo.pumpedBy({ HR: 60, SV: 80 }, 10), 800); near(bo.pumpedBy({ HR: 60, SV: 80 }, 10.7), 880);
  near(ratio(bo.narrowedTo, g("narrowed-vessel", 0)), 0.84, 2e-3); near(ratio(bo.narrowedTo, g("narrowed-vessel", 1)), 0.5); near(ratio((v) => v.Q_2, g("narrowed-vessel", 1)), 1 / 16);
  const v2 = (v: Values): number => bo.branched(v).v, each = (v: Values): number => v2(v) * v.A_2;
  near(ratio(v2, g("branches", 0)), 0.5); near(ratio(each, g("branches", 0)), 0.5); near(ratio(v2, g("branches", 1)), 1); near(ratio((v) => bo.branched(v).wide, g("branches", 1)), 1); near(ratio((v) => v.A_2, g("branches", 1)), 0.5);
  both(bo.below, g("stand-up", 0), 108, 0, 2e-3); near(bo.below(g("stand-up", 1)[1]), 18, 0.01); near(ratio(bo.below, g("stand-up", 1)), 1 / 6, 0.01); both(bo.below, g("stand-up", 2), 39, -39, 0.015);
  const H = (k: "push" | "edge" | "each" | "cut" | "stress") => (v: Values): number => bo.halved(v)[k];
  near(ratio(H("each"), g("hollow-ball", 0)), 2); near(ratio(H("push"), g("hollow-ball", 0)), 4); near(ratio(H("edge"), g("hollow-ball", 0)), 2); near(ratio(H("each"), g("hollow-ball", 1)), 1); near(ratio((v) => v.P, g("hollow-ball", 1)), 2); near(ratio((v) => v.r, g("hollow-ball", 1)), 0.5);
  near(ratio(H("stress"), g("heart-wall", 0)), 4); near(ratio(H("push"), g("heart-wall", 0)), 4); near(ratio(H("cut"), g("heart-wall", 0)), 1); near(ratio(H("edge"), g("heart-wall", 0)), 2); near(ratio((v) => v.h, g("heart-wall", 0)), 0.5);
  near(ratio(H("stress"), g("heart-wall", 1)), 1); near(ratio(H("push"), g("heart-wall", 1)), 2); near(ratio(H("cut"), g("heart-wall", 1)), 2);
  both(bo.capNet, g("leaky-capillary", 0), 10, -5); assert.ok(bo.capNet(g("leaky-capillary", 0)[1]) + 11 > 0); // with the pressures outside, the answer would turn round
  both(bo.capNet, g("leaky-capillary", 1), 10, 20);
  both(bo.kidneyNet, g("kidney-filter", 0), 5, 10); near(ratio((v) => v.GBHP, g("kidney-filter", 0)), 1.1); both(bo.kidneyNet, g("kidney-filter", 1), 10, 0); near(g("kidney-filter", 1)[1].CHP + g("kidney-filter", 1)[1].BCOP, 55);
  both(bo.starFlow, g("leaky-wall", 0), 10, 21.5); { const [a, b] = g("leaky-wall", 0); assert.ok(b.sigma === a.sigma / 2 && a.pi_c > a.pi_i); } { const [a, b] = g("leaky-wall", 1).map(bo.starFlow); assert.ok(a < 0); near(b, 2 * a); }
  const Cl = (v: Values): number => bo.cleaned(v).Cl, gone = (v: Values): number => bo.cleaned(v).gone;
  both(Cl, g("clean-plasma", 0), 24, 24); near(ratio(gone, g("clean-plasma", 0)), 1); near(ratio(Cl, g("clean-plasma", 1)), 0.5); near(ratio(gone, g("clean-plasma", 1)), 1);
});

test("the answers to the questions about breath and bubbles are true", () => {
  const F = (v: Values): number => bo.fresh(v).useful, A = (v: Values): number => bo.fresh(v).all;
  both(F, g("deep-breaths", 0), 5.4, 3.6); both(A, g("deep-breaths", 0), 7.2, 7.2); near(ratio(F, g("deep-breaths", 0)), 2 / 3); near(ratio(F, g("deep-breaths", 1)), 2.6); assert.equal(g("deep-breaths", 1)[0].V_D, 150);
  const O = (v: Values): number => bo.moist(v).oxygen;
  both(O, g("moist-air", 0), 150, 70, 3e-3); assert.ok(ratio(O, g("moist-air", 0)) < 0.5); both(O, g("moist-air", 1), 150, 208, 3e-3); near(ratio((v) => v.P_B, g("moist-air", 1)), 1 / 3, 0.01);
  near(ratio((v) => bo.oxygen(v).all, g("blood-oxygen", 0)), 1.08, 0.005); near(ratio((v) => bo.oxygen(v).loose, g("blood-oxygen", 0)), 6); both((v) => bo.oxygen(v).all, g("blood-oxygen", 1), 20, 10, 0.012);
  const soap = (v: Values): number => bo.squeezed(2, v.gamma, v.r), sac = (v: Values): number => bo.squeezed(1, v.gamma, v.a);
  near(ratio(soap, g("soap-bubble", 0)), 0.5); near(ratio(soap, g("soap-bubble", 1)), 4); near(ratio((v) => v.r, g("soap-bubble", 1)), 0.25); near(ratio(sac, g("air-sac", 0)), 2); near(ratio(sac, g("air-sac", 1)), 1); near(ratio((v) => v.gamma, g("air-sac", 1)), 0.5);
});

test("the answers to the questions about nerves and cells are true", () => {
  const E = (v: Values): number => bo.nernst({ ...v, T: v.T + 273.15 });
  both(E, g("ion-balance", 0), -89, 89, 2e-3); near(ratio(E, g("ion-balance", 1)), 0.5); both(E, g("ion-balance", 2), -62, -123, 0.01); near(ratio(E, g("ion-balance", 2)), 2);
  both(bo.ghk, g("three-gates", 0), -69, -0.354, 0.01); near(bo.ghk(g("three-gates", 1)[1]), -25, 0.015); near(ratio((v) => v.K_o, g("three-gates", 1)), 10);
  both(bo.settles, g("pulls-on-cell", 0), 24, -19, 0.025); { const [a, b] = g("pulls-on-cell", 0).map(bo.settles); near(a - b, 42, 0.01); } { const [a, b] = g("pulls-on-cell", 1).map(bo.settles); assert.ok(a - b < 4 && a - b > 3.5); } near(ratio(bo.settles, g("pulls-on-cell", 2)), 1); for (const v of g("pulls-on-cell", 2)) assert.ok(bo.settles(v) < -55); /* no spike */ for (const k of ["g_e", "g_i", "g_l"]) near(ratio((v) => v[k], g("pulls-on-cell", 2)), 2);
  { const [a, b] = g("nerve-fires", 0); assert.ok(Number.isNaN(bo.climb(a))); near(1000 / bo.climb(b), 19, 0.02); } near(ratio(bo.climb, g("nerve-fires", 1)), 0.5); { const [a, b] = g("nerve-fires", 1); near(a.V_eq - a.Theta, 5); near(b.V_eq - b.Theta, 15); near(a.V_eq - a.V_r, 20); near(b.V_eq - b.V_r, 30); }
  both(bo.spikes, g("nerve-rate", 0), 100, 333, 2e-3); near(ratio((v) => v.T, g("nerve-rate", 0)), 1 / 8); near(ratio(bo.spikes, g("nerve-rate", 0)), 3.3, 0.02); near(ratio(bo.spikes, g("nerve-rate", 1)), 1.05, 5e-3);
  both(bo.faded, g("fading-signal", 0), 37, 14, 0.04); near(ratio(bo.faded, g("fading-signal", 0)), 0.37, 0.01); both(bo.faded, g("fading-signal", 1), 0.0912, 61, 0.01); assert.ok(ratio(bo.faded, g("fading-signal", 1)) > 200); near(0.7 / 0.05, 14); for (const v of g("fading-signal", 1)) near(bo.faded({ ...v, x: v.lambda }), 37, 0.01);
  near(ratio(bo.spreadTo, g("spreading-drop", 0)), 2); both(bo.spreadTo, g("spreading-drop", 1), 5, 10, 0.02); { const [a, b] = g("spreading-drop", 2).map(bo.spreadTo); assert.ok(a > 10 && b < 0.5); }
  near(bo.CLOUD.reduce((s, [x]) => s + x * x, 0) / 200, 1, 0.03); near(bo.CLOUD.filter(([x]) => Math.abs(x) < 1).length / 200, 2 / 3, 0.05); // the drawn molecules lie as far apart as they should
  near(ratio(bo.sinking, g("settling", 0)), 4); near(ratio(bo.sinking, g("settling", 1)), 0.5); near(ratio((v) => v.rho_s, g("settling", 1)), 0.955, 1e-3);
  const rate = (v: Values): number => v.v_max * bo.busy(v); near(ratio(rate, g("busy-enzymes", 0)), 1.9, 0.01); near(ratio(rate, g("busy-enzymes", 1)), 1.05, 5e-3); near(bo.busy(g("busy-enzymes", 1)[0]), 0.9, 0.012); near(ratio(rate, g("busy-enzymes", 2)), 2); near(bo.busy({ k_M: 5, S_0: 45 }), 0.9);
  near(ratio((v) => bo.handed(v).tau, g("hand-over", 0)), 64); both((v) => bo.handed(v).part, g("hand-over", 0), 0.96, 0.25, 0.01); both((v) => bo.handed(v).part, g("hand-over", 1), 0.5, 0.25, 0.01); near(ratio((v) => v.R, g("hand-over", 1)), 1.2);
  both(bo.takenIn, g("pigment-chain", 0), 352, 476, 2e-3); near(bo.takenIn(g("pigment-chain", 1)[1]), 600, 0.005); const gap = (v: Values): number => bo.level(v, v.p / 2 + 1) - bo.level(v, v.p / 2); assert.ok(ratio(gap, g("pigment-chain", 0)) < 1);
  for (const v of g("pigment-chain", 0)) near((bo.K.h * bo.K.c) / (gap(v) * 1.602176634e-19), bo.takenIn(v) * 1e-9, 1e-9); // the jump that is drawn fits the light
});

test("the answers to the questions about muscles and eyes are true", () => {
  both(bo.biceps, g("forearm", 0), 490, 294); near(ratio(bo.biceps, g("forearm", 0)), 0.6); near(ratio((v) => v.r_3, g("forearm", 0)), 0.5); near(bo.biceps(g("forearm", 1)[1]), 98); near(g("forearm", 1)[1].r_2 / g("forearm", 1)[1].r_1, 4); near(ratio(bo.biceps, g("forearm", 2)), 0.5);
  { const v = g("forearm", 1)[0]; near(bo.biceps(v) - v.w_a - v.w_b, 407, 2e-3); }
  const h = (v: Values): number => bo.leap(v).h * 100, T = (v: Values): number => bo.leap(v).T;
  both(h, g("jump-speed", 0), 11.5, 46, 3e-3); near(ratio(h, g("jump-speed", 0)), 4); near(ratio(T, g("jump-speed", 0)), 2); near(h(g("jump-speed", 1)[1]), 280, 0.01); near(ratio(h, g("jump-speed", 1)), 6, 0.01); near(ratio(T, g("jump-speed", 1)), 6, 0.01);
  both(h, g("jump-time", 0), 20, 78, 0.021); near(ratio(h, g("jump-time", 0)), 4); near(h(g("jump-time", 1)[1]), 13, 0.01); near(ratio(h, g("jump-time", 1)), 1 / 6, 0.01);
  for (const k of ["point", "rod"] as const) { near(ratio((v) => bo.steps(v)[k], g("swinging-leg", 0)), 1.41, 3e-3); near(ratio((v) => bo.steps(v)[k], g("swinging-leg", 1)), 2.5, 0.02); } near(9.8 / 1.62, 6, 0.01); near(1 - bo.steps({ l: 1, g: 9 }).rod / bo.steps({ l: 1, g: 9 }).point, 0.18, 0.03);
  const V = (v: Values): number => bo.lifting(v).V, W = (v: Values): number => bo.lifting(v).power;
  both(V, g("lift-load", 0), 16.7, 37.5, 3e-3); near(ratio(V, g("lift-load", 0)), 2.25); near(ratio(W, g("lift-load", 0)), 1.125); near(bo.bestLoad(g("lift-load", 1)[1]), 250, 0.015);
  { const [a, b] = g("lift-load", 1); near(W(a), 38, 0.02); near(W(b), 76, 0.01); near(W({ ...b, F: 500 }), 54, 0.01); const best = bo.bestLoad(b); assert.ok(W({ ...b, F: best }) > W({ ...b, F: best - 5 }) && W({ ...b, F: best }) > W({ ...b, F: best + 5 })); }
  const P = (v: Values): number => bo.focus(v).all; both(P, g("eye-focus", 0), 50.5, 54); near(ratio(P, g("eye-focus", 0)), 1.07, 1e-3); { const [a, b] = g("eye-focus", 1).map(P); near(b - a, 4); assert.ok(b - a > 54 - 50.5); }
  const C = (v: Values): number => bo.front(v).P; near(C(g("cornea", 0)[0]), 41, 0.01); assert.ok(Math.abs(C(g("cornea", 0)[1])) < 0.5); both(C, g("cornea", 1), 41, 33, 0.01); assert.ok(ratio((v) => bo.front(v).f, g("cornea", 1)) > 1);
  const far = (v: Values): number => bo.lensFor(Infinity, v.s * 100), close = (v: Values): number => bo.lensFor(v.d_o, v.d_near);
  both(far, g("far-glasses", 0), -1, -2); near(far(g("far-glasses", 1)[1]), -5); both(close, g("near-glasses", 0), 2, 3.5); near(bo.lensFor(25, Infinity), 4); both(close, g("near-glasses", 1), 3, 1);
});

test("the sentences hold between the steps of the sliders and at their ends", () => {
  const says = (id: string, v: Values): string => { const l = bo.BODY.find((q) => q.id === id)!; return l.says({ ...startOf(l), ...v }); };
  for (const l of bo.BODY) for (let i = 0; i < 4000; i++) { // anywhere on the sliders, and close to where a sentence changes
    const v = Object.fromEntries(l.controls.map((c, j) => { const u = (i * (0.7549 + 0.0618 * j) + 0.31 * j) % 1, x = c.min + u * (c.max - c.min); return [c.s, c.whole ? clear(c, Math.round(x)) : x]; })), s = l.says(v);
    assert.ok(!/(^|[^\d.])1 times|(^|\D)100%|(^|[^\d.])0%/.test(s), `${l.id} ${JSON.stringify(v)}: ${s}`);
  }
  assert.match(says("branches", { n_2: 4, A_2: 51, A_1: 203 }), /1\.005 times/); assert.match(says("branches", { n_2: 4, A_2: 57, A_1: 229 }), /only 99\.6%/);
  assert.match(says("narrowed-vessel", { Q_2: 2.95, Q_1: 2.9 }), /only 1\.004 times/);
  assert.match(says("leaky-wall", { sigma: 0.9952 }), /almost in full/); assert.match(says("deep-breaths", { V_D: 299.6, V_T: 300.3 }), /nearly all of it/); assert.match(says("nerve-rate", { T: 0.003 }), /nearly all of the time/);
  assert.match(says("kidney-filter", { GBHP: 40 }), /would go back/); assert.match(says("kidney-filter", { GBHP: 70, BCOP: 20, CHP: 5 }), /filter, 64% is left/); assert.match(says("pulls-on-cell", {}), /below the typical threshold/);
  assert.match(says("lift-load", { F: 190, F_0: 960, a: 165, b: 29 }), /^The muscle gives 120 W, close to the most/); assert.match(says("lift-load", { F: 250, F_0: 800, a: 200, b: 25 }), /close to the most/);
  assert.match(says("nerve-fires", { V_eq: -50, A: 20, Theta: -50.5, V_r: -89 }), /^The climb takes 218 ms, longer/); assert.match(says("near-glasses", { d_near: 50.02, d_o: 50 }), /very nearly/);
});

test("nothing is cut off at the ends of the sliders", () => {
  const push = (v: Values): number => bo.squeezed(2, v.gamma, v.r) / bo.MMH2O; assert.ok(114 + push({ gamma: 0.08, r: 0.2 }) / 2 < 198); // the water never sinks into the bend of the tube
  for (const l of bo.BODY) assert.ok(l.caption.split(/\s+/).length <= 92, `${l.id}: ${l.caption.split(/\s+/).length} words`);
  assert.ok(bo.leap({ v_0: 3, g: 1.6 }).T < 3.8 && 200 - (bo.leap({ v_0: 3, g: 1.6 }).h + 1.75) * 42 > 0);
});

test("the drawings show what their words say", () => {
  const live = (id: string) => bo.BODY.find((l) => l.id === id)!, draw = (id: string, v: Values, t = 0): string => live(id).draw({ ...startOf(live(id)), ...v }, t);
  for (let m = 8; m <= 40; m++) for (let S_0 = 0.5; S_0 <= 40; S_0 += 1.5) for (const k_M of [1, 5, 20]) { // as many enzymes are filled as are busy
    const v = { S_0, k_M, v_max: m / 4 }, s = draw("busy-enzymes", v);
    assert.equal(s.match(/class="pp-a pp-full"/g)?.length ?? 0, Math.round(m * bo.busy(v)), JSON.stringify(v));
  }
  for (const t of [0.4, 1.2, 4.9]) for (const l of [0.4, 0.9, 1.2]) assert.equal(draw("swinging-leg", { l }, t), draw("swinging-leg", { l }, t + 5)); // legs and hops start again together
  assert.match(draw("branches", { n_2: 2, A_2: 40, A_1: 300, v_1: 30 }), /<text x="352" y="214"[^>]*>113 cm\/s after/);
  assert.match(draw("pulls-on-cell", { g_e: 100, g_i: 0, g_l: 1 }), /text-anchor="end"[^>]*>53\.8 mV/);
  for (const v of [{ d_o: 12, d_i: 2.4 }, { d_o: 200, d_i: 1.8 }]) { const q = bo.focus({ ...v }); assert.ok(q.far > 4 * q.near); } // the long part and the short part
});
