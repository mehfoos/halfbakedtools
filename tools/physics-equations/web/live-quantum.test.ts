// The adjustable drawings of quanta, atoms, molecules, nuclei, particles and reactors.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import type { Values } from "./live/core.ts";
import * as q from "./live/quantum.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(q.QUANTUM, id, i);
checkSet(q.QUANTUM);

test("the constants of the drawings are those of the records", () => {
  for (const [k, x] of Object.entries(q.Q)) if (k !== "u") assert.equal(x, CONSTANTS.find((c) => c.id === k)!.value, k);
});

test("the answers to the questions about photons and matter waves are true", () => {
  { const [a, b] = g("photoelectric", 0); near(q.quantum(b.f), 2.69, 2e-3); assert.ok(q.leftOver(a) > 0 && Number.isNaN(q.leftOver(b))); }
  { const [a, b] = g("photoelectric", 1); near(q.leftOver(a), 0.85, 5e-3); near(q.leftOver(b), 4.16, 2e-3); assert.ok(q.leftOver(b) / q.leftOver(a) > 4.8 && q.leftOver(b) / q.leftOver(a) < 5); }
  const E = (nm: number): number => q.quantum(299792.458 / nm), many = (nm: number): number => Math.floor(q.photonsIn(E(nm)));
  assert.deepEqual([many(g("flash", 0)[0].lambda), many(g("flash", 0)[1].lambda)], [64, 32]); near(E(400) / E(800), 2); assert.equal(many(g("flash", 1)[0].lambda), 5 * many(g("flash", 1)[1].lambda));
  near(ratio((v) => q.quantum(v.f), g("flash-frequency", 0)), 2); near(ratio((v) => q.photonsIn(q.quantum(v.f)), g("flash-frequency", 0)), 0.5); near(q.quantum(g("flash-frequency", 1)[1].f), 10.3, 5e-3); near(q.quantum(g("flash-frequency", 1)[0].f), 2.07, 2e-3); near(ratio((v) => q.quantum(v.f), g("flash-frequency", 1)), 5);
  { const [a, b] = g("glow", 0); near(q.peakAt(a.T), 500, 2e-3); near(q.peakAt(b.T), 1000, 2e-3); near(q.visible(a.T), 0.37, 0.01); near(q.visible(b.T), 0.07, 0.01); } near(q.visible(8000), 0.38, 0.01); assert.ok(q.peakAt(8000) < 400);
  // the curve really is highest where the equation says, and the share is that of the area under it
  for (const T of [2000, 5800]) { const p = q.peakAt(T); assert.ok(q.planck(p, T) > q.planck(p * 1.01, T) && q.planck(p, T) > q.planck(p * 0.99, T)); let sum = 0; for (let x = 400.5; x < 700; x++) sum += q.planck(x, T) * 1e-9; near(sum / (5.670374419e-8 * T ** 4), q.visible(T), 1e-3); }
  const I = (v: Values): number => q.planck(v.lambda, v.T); near(ratio(I, g("glow-colour", 0)), 120, 0.02); near(ratio(I, g("glow-colour", 1)), 6, 0.01); near(g("glow-colour", 1)[0].lambda / g("glow-colour", 0)[0].lambda, 3);
  near(ratio((v) => q.bands(v.p), g("electron-slits", 0)), 0.5); near(ratio((v) => q.bands(v.p), g("electron-slits", 1)), 0.2); near(q.matterWave(6.5) * 1e-12, 1.02e-34, 5e-3); near(q.chance(q.bands(1e-23) / 2, 1e-23), 0); assert.ok(q.chance(q.bands(1e-23), 1e-23) > 0.7);
  near(ratio(q.shift, g("compton", 0)), 0.293, 1e-3); near(q.shift(g("compton", 0)[1]), 0.71, 5e-3); near(q.shift(g("compton", 0)[0]), 2.43); near(q.shift(g("compton", 1)[1]), 4.86);
  { const [a, b] = g("photon-bounce", 0); near(q.bounce(a).left / a.E, 0.72, 2e-3); near(q.bounce(b).left, 218, 2e-3); near(q.bounce(b).left / b.E, 0.15, 0.04); near(q.bounce({ E: 1e9, theta: 180 }).left, 255.5, 1e-3); }
  { const [a, b] = g("photon-bounce", 1); near(q.bounce(a).left, 253, 2e-3); near(q.bounce(b).left, 338, 2e-3); const m = 510.99895, o = q.bounce(a); near(Math.hypot(a.E - o.left * Math.cos(Math.PI / 2), o.left) ** 2, o.K * (o.K + 2 * m), 1e-6); assert.ok(q.bounce(b).K - o.K > 0.5 * (b.E - a.E)); }
  near(ratio((v) => q.spreadP(v.Delta_x), g("packet", 0)), 5); { const [a, b] = g("packet", 1); near(q.widthAfter(b.Delta_x, 1), 0.59, 0.01); near(q.widthAfter(a.Delta_x, 1), 0.43, 0.02); }
});

test("the answers to the questions about particles in wells and at barriers are true", () => {
  near(ratio(q.boxLevel, g("box", 0)), 4); near(ratio(q.boxLevel, g("box", 1)), 9); near(q.boxLevel(g("box", 2)[1]), 0.376, 1e-3);
  { const [a, b] = g("box-find", 0); near(q.foundNear(a), 0.198, 0.01); assert.ok(Math.abs(q.boxWave(b)) < 1e-6 && q.foundNear(b) < 0.007); const [c, d] = g("box-find", 1); near(q.foundNear(c), q.foundNear(d)); assert.ok(q.boxWave(d) < 0); }
  near(ratio(q.rung, g("oscillator", 0)), 5 / 3); near(q.rung(g("oscillator", 1)[1]), 0.165, 3e-3); near(ratio(q.rung, g("oscillator", 2)), 2); near(ratio((v) => q.oscLength(v.omega), g("oscillator", 2)), 0.71, 5e-3);
  near(q.BEYOND[0], 0.157, 5e-3); for (const k of [0, 3, 6]) { let sum = 0; for (let x = -9; x <= 9; x += 0.01) sum += q.oscShare(k, x) * 0.01; near(sum, 1, 1e-6); }
  { const [a, b] = g("barrier", 0), c = g("barrier", 1)[1]; near(1 / q.thinFull(a), 5, 0.05); near(1 / q.thinFull(b), 86, 5e-3); near(1 / q.thinFull(c), 27, 0.02); }
  for (const v of [g("barrier", 0)[0], g("barrier", 0)[1]]) { const f = q.through(v), size = Math.hypot(...f(v.L + 0.3)); near(size * size, q.thinFull(v), 1e-9); for (const x of [0, v.L]) for (const i of [0, 1]) { near(f(x - 1e-7)[i], f(x + 1e-7)[i], 1e-4); near((f(x - 1e-7)[i] - f(x - 2e-5)[i]), (f(x + 2e-5)[i] - f(x + 1e-7)[i]), 0.02); } } // the wave is smooth at both edges
});

test("the answers to the questions about atoms are true", () => {
  const nm = (v: Values): number => q.lineAt(v.n_f, v.n_i);
  { const [a, b] = g("jump", 0); near(nm(a), 656, 1e-3); assert.ok(nm(b) / nm(a) < 0.2); } near(1 - ratio(nm, g("jump", 1)), 0.23, 0.02); near(nm(g("jump", 1)[1]), 93, 2e-3); near(nm(g("jump", 1)[0]), 122, 5e-3); near(nm(g("jump", 2)[1]), 1005, 1e-3); near(q.lineAt(3, 1e9), 820, 1e-3);
  for (const [k, x] of [[3, 656], [4, 486], [5, 434], [6, 410], [7, 397], [1e9, 365]]) near(q.lineAt(2, k), x, 2e-3);
  near(q.pitch(1, 3), 2924, 2e-4); near(q.pitch(1, 2), 2467, 2e-4); near(q.pitch(2, 3), 457, 1e-3); near(q.pitch(1, 2) + q.pitch(2, 3), q.pitch(1, 3)); near(q.pitch(1, 4), 3084, 2e-4); near(q.pitch(2, 4), 617, 1e-3); near(q.pitch(2, 4) / q.pitch(1, 4), 0.2, 1e-3); assert.ok(q.pitch(1, 2) > q.pitch(2, 1e9));
  near(q.FREE, 13.6, 1e-3); near(-q.levelOf(2), 3.4, 1e-3); near(q.levelOf(2) - q.levelOf(1), 10.2, 1e-3); near(q.levelOf(6) - q.levelOf(2), 3.02, 2e-3); near(-q.levelOf(1, 2), 54.4, 1e-3); near(q.levelOf(1, 2) / q.levelOf(1), 4); near(q.levelOf(3, 3), q.levelOf(1));
  near(ratio(q.orbitOf, g("atom-orbit", 0)), 9); for (const [k, x] of [[1, 0.529], [2, 2.12], [3, 4.76]]) near(q.orbitOf({ n: k }), x, 2e-3); near(ratio(q.orbitOf, g("ion-orbit", 0)), 0.5); near(q.orbitOf(g("ion-orbit", 1)[1]), 1.59, 2e-3); near(q.orbitOf(g("ion-orbit", 1)[0]), 2.12, 2e-3);
  near(q.ringWave(3) / q.ringWave(1), 3); near(q.bohrV(3) / q.bohrV(1), 1 / 3); near(q.bohrV(2) / q.bohrV(1), 0.5); near(q.bohrL(2) / q.bohrL(1), 2); for (const k of [1, 2, 3]) near(k * q.ringWave(k), 2 * Math.PI * k * k, 1e-6); // whole waves fit
  assert.equal(q.atDistance(0), 0); near(q.nearer(2), 0.76, 5e-3); assert.ok(q.atDistance(0.529) > q.atDistance(0.52) && q.atDistance(0.529) > q.atDistance(0.54));
  near(q.tilted(g("cones", 0)[0]), 45); near(q.tilted(g("cones", 0)[1]), 27, 0.02); assert.ok(Number.isNaN(q.tilted(g("cones", 1)[1])));
});

test("the answers to the questions about molecules, nuclei and particles are true", () => {
  near(ratio(q.spinLevel, g("rotor", 0)), 3); for (const l of [0, 1, 2]) near(q.spinStep({ l: l + 1, E_0r: 1.33 }) - q.spinStep({ l, E_0r: 1.33 }), 2.66); near(ratio(q.spinLevel, g("rotor", 2)), 2); near(ratio((v) => q.apart(v.E_0r), g("rotor", 2)), 0.71, 5e-3);
  near(q.reduced(g("vibrating", 0)[0]), 0.952, 1e-3); near(q.reduced(g("vibrating", 0)[1]), 0.976, 1e-3); near(q.reduced(g("vibrating", 1)[1]), 10);
  near(ratio(q.ballR, g("nucleus-size", 0)), 2); near(ratio((v) => v.A, g("nucleus-size", 0)), 8); near(ratio(q.ballR, g("nucleus-size", 1)), 1.26, 1e-3);
  const share = (v: Values): number => q.remaining(v) / v.N_0;
  near(share(g("decay", 0)[0]), 0.5, 0.01); near(share(g("decay", 0)[1]), 0.25, 0.02); near(ratio(share, g("decay", 1)), 1); near(share(g("decay", 2)[1]), 0.25, 0.02);
  { const [a, b] = g("two-step", 0), c = g("two-step", 1)[1], most = (v: Values): number => q.chain(v, q.mostAt(v)).D / v.N_P0; near(q.mostAt(a), 4.6, 0.01); near(q.mostAt(b), 1.7, 0.02); near(most(a), 0.5, 1e-3); near(most(b), 0.17, 0.02); near(most(c), 0.85, 0.01); assert.ok(most(a) > q.chain(a, q.mostAt(a) + 0.1).D / 400 && most(a) > q.chain(a, q.mostAt(a) - 0.1).D / 400); }
  { const [a, b] = g("neutrino", 0), c = g("neutrino", 1)[1], d = g("neutrino", 2); assert.ok(q.swapped(a) > 0.999 && q.swapped(b) < 0.001 && q.swapped(c) > 0.999); near(ratio(q.roundTrip, g("neutrino", 1)), 2); near(ratio(q.roundTrip, d), 1); near(q.swapped(d[1]), 0.25, 1e-3); }
  { const [a, b] = g("cherenkov", 0); assert.ok(q.coneAngle(a) > 0 && Number.isNaN(q.coneAngle(b))); near(1 / a.n, 0.7502, 1e-4); const [c, d] = g("cherenkov", 1); near(q.coneAngle(c), 38, 0.01); near(q.coneAngle(d), 46, 0.01); const e = g("cherenkov", 2)[1]; assert.ok(Number.isNaN(q.coneAngle(e))); near(1 / e.n, 0.9997, 1e-4); }
});

test("the answers to the questions about neutrons and reactors are true", () => {
  const pass = (S: number): number => Math.exp(-20 * S), S = (v: Values): number => v.N * v.sigma;
  near(1 / g("free-path", 0)[1].Sigma, 5); near(pass(0.2), 0.02, 0.1); near(pass(0.05), 0.37, 0.01); near(pass(0.1), 0.14, 0.04); near(pass(0.05) / pass(0.1), 2.72, 1e-3);
  near(ratio(S, g("cross-section", 0)), 1); near(1 / S(g("cross-section", 1)[0]), 10); near(1 / S(g("cross-section", 1)[1]), 5);
  near(q.keeps(g("neutron-bounce", 0)[0]), 0.72, 0.01); near(q.keeps(g("neutron-bounce", 0)[1]), 0.93, 2e-3); assert.equal(q.keeps(g("neutron-bounce", 1)[1]), 0); { const [a, b] = g("neutron-bounce", 2); near((1 - q.keeps(b)) / (1 - q.keeps(a)), 0.5); near(1 - q.keeps(a), 0.28, 0.02); near(1 - q.keeps(b), 0.14, 0.02); }
  for (const A of [1, 12, 56]) for (const theta_C of [30, 120, 180]) { const { neutron: [a, b], nucleus: [c, d] } = q.scattered({ A, theta_C }); near(a + A * c, 1); near(b + A * d, 0); near(a * a + b * b + A * (c * c + d * d), 1); } // momentum and energy are conserved
  near(1000 * q.roundOf(g("four-factors", 0)[1]), 2060); near(1000 * q.roundOf(g("four-factors", 0)[0]), 1236); near(g("four-factors", 0)[0].p * g("four-factors", 0)[0].f, 0.6); near(1000 * q.roundOf(g("four-factors", 1)[1]), 989, 1e-3); near(ratio((v) => v.f, g("four-factors", 1)), 0.8);
  { const [a, b] = g("six-factors", 0); near(q.roundOf(a), 1, 2e-3); near(q.roundOf(b), 0.98, 2e-3); near(q.roundOf(b) ** 100, 0.12, 0.02); } near(ratio(q.roundOf, g("six-factors", 1)), 1);
});

test("the line under a drawing stays true between the steps of the sliders and where two things are equal", () => {
  const of = (id: string) => q.QUANTUM.find((l) => l.id === id)!, start = (id: string): Values => Object.fromEntries(of(id).controls.map((c) => [c.s, c.start]));
  const say = (id: string, v: Values): string => of(id).says({ ...start(id), ...v }), words = (id: string, v: Values): string => of(id).draw({ ...start(id), ...v }, 0).replace(/<[^>]*>/g, "");
  assert.ok((q.shift({ theta: 180, lambda_c: 2.43 }) / 1000 / 400) * 100 < 0.00125); // a thousandth of a per cent at most, for visible light
  assert.match(say("neutrino", { theta: 44 }), /nearly all are/); assert.match(say("neutrino", { theta: 45 }), /where all are/); assert.match(say("neutrino", { theta: 15 }), /25% are/);
  assert.match(say("glow-colour", { lambda: 500, T: 6000 }), /within 1% of/); assert.ok(q.planck(500, 6000) / q.planck(q.peakAt(6000), 6000) > 0.99);
  assert.match(say("photoelectric", { f: 1000, phi: 2.46 }), /at least 59% stays/); assert.match(say("box-find", { x: 0.5 }), /exactly at this place none/); assert.match(say("box-find", { x: 0.503 }), /almost zero/);
  assert.match(say("vibrating", { m_1: 40, m_2: 39.9 }), /almost equally/); assert.match(say("six-factors", {}), /./); assert.match(say("photon-jump", { n: 5, m: 1 }), /frequencies below 3290 THz/); near(q.pitch(1, 1e9), 3290, 1e-3);
  assert.match(words("flash-frequency", {}), /540 THz/); assert.match(words("photon-jump", {}), /2924 THz.*103 nm/);
  // one dot in 20 of the third orbit lies outside its drawing, and none of the others is far out
  { const out = (n: number): number => { const xs = [...of("atom-orbit").draw({ n }, 0).matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="1.2"/g)].slice(0, 600); assert.equal(xs.length, 600); return xs.filter(([, x, y]) => Number(x) < 0 || Number(x) > 252 || Number(y) < 0 || Number(y) > 240).length / 600; }; near(out(3), 0.05, 0.15); assert.ok(out(2) < 0.005); }
  for (const l of q.QUANTUM) for (const c of l.controls) {
    if (/^(number of the|proton|orbital quantum|height along|higher level|lower level|level where|mass number)/.test(c.name)) assert.ok(c.whole, `${l.id} ${c.s}`);
    for (let i = 0; i <= 200; i++) {
      const x = c.min + ((c.max - c.min) * i) / 200, v = { ...start(l.id), [c.s]: c.whole ? Math.round(x) : x }, all = l.says(v) + l.draw(v, 0.3).replace(/<[^>]*>/g, "|");
      const bad = all.match(/(^|[^\d.,\u202f])1 times|(^|[^\d.])100%/); assert.ok(!bad, `${l.id} ${JSON.stringify(v)} ${bad?.[0]} in ${all.slice(0, 200)}`);
    }
  }
});
