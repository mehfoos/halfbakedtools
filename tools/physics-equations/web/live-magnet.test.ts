// The adjustable drawings of magnetism, induction, alternating currents, guided waves, antennas and plasmas.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import type { Values } from "./live/core.ts";
import * as m from "./live/magnet.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(m.MAGNET, id, i), ok = assert.ok;
const constant = (id: string): number => CONSTANTS.find((c) => c.id === id)!.value;
checkSet(m.MAGNET);

test("the constants are those of the records", () => {
  assert.deepEqual([m.MU0, m.QE, m.C0], [constant("mu_0"), constant("e"), constant("c")]);
});

test("the answers about charges, wires and loops in a field are true", () => {
  near(ratio(m.radius, g("half-turn", 0)), 2); near(ratio(m.turnTime, g("half-turn", 0)), 1); near(ratio(m.radius, g("half-turn", 1)), 4); near(ratio(m.radius, g("half-turn", 2)), 1);
  near(ratio(m.turnTime, g("two-turns", 0)), 0.5); near(ratio((v) => m.radius({ ...v, v: 40 }), g("two-turns", 0)), 0.5); near(ratio(m.turnTime, g("two-turns", 1)), 1);
  near(ratio(m.wireForce, g("wire-push", 0)), 0.5); near(m.wireForce(g("wire-push", 1)[1]), 0); near(ratio(m.wireForce, g("wire-push", 2)), 1);
  const [a, b] = g("loop-hill", 0).map(m.loopTurn), c = m.loopTurn(g("loop-hill", 1)[1]); ok(Math.abs(b.tau) < 1e-9 && b.U > a.U); near(a.tau, 3.2); near(b.U, 3.2); ok(Math.abs(c.U) < 1e-9); near(c.tau, 3.2);
  near(ratio((v) => m.loopTurn(v).tau, g("loop-hill", 2)), 1); near(ratio((v) => m.loopTurn(v).U, g("loop-hill", 2)), 1);
});

test("the answers about sorting particles are true", () => {
  const V = (v: Values): number => v.B * v.l * m.driftOf(v); near(ratio(V, g("hall-strip", 0)), 2); near(ratio(V, g("hall-strip", 1)), 1); near(ratio(m.driftOf, g("hall-strip", 1)), 0.5);
  const D = (v: Values): number => v.B * v.l * v.v_d, push = (v: Values): number => v.B * v.v_d; near(ratio(D, g("hall-drift", 0)), 2); near(ratio(push, g("hall-drift", 0)), 2); near(ratio(D, g("hall-drift", 1)), 0.5); near(ratio(push, g("hall-drift", 1)), 1);
  const gets = (v: Values): number[] => [2, 3, 4].filter((q) => m.through(v, q).gets), [a, b] = g("speed-gate", 0), c = g("speed-gate", 1)[1];
  assert.deepEqual([gets(a), gets(b), gets(c)], [[3], [4], [3]]); near(b.E / a.E, 4 / 3); near(c.E / a.E, 1.5); near(c.B / a.B, 1.5);
  // slower ones go up, to the plus plate; faster ones down. The path obeys the two forces.
  ok(m.crossed(a, 2, 2)[1] > 0 && m.crossed(a, 4, 2)[1] < 0);
  { const h = 1e-4, at = (t: number): [number, number] => m.crossed(a, 4, t) as [number, number], [p, q, r] = [at(1 - h), at(1), at(1 + h)], vx = (r[0] - p[0]) / (2 * h), ay = (r[1] - 2 * q[1] + p[1]) / h ** 2, k = m.QE / constant("m_e"); near(ay, k * (a.E - vx * 1e6 * a.B * 1e-3) * 1e3 * 1e-18, 1e-4); near(m.crossed(a, 4, 1e-6)[0] / 1e-6, 4, 1e-6); }
  const R = (v: Values): number => m.sorted(v).R, apart = (v: Values): number => R({ ...v, m: v.m + 2 }) - R(v); near(ratio(R, g("mass-sorter", 0)), 2); near(ratio(apart, g("mass-sorter", 0)), 2); near(ratio(R, g("mass-sorter", 1)), 1); ok(ratio(apart, g("mass-sorter", 1)) > 1);
});

test("the answers about the fields of currents are true", () => {
  near(ratio(m.wireField, g("wire-field", 0)), 0.5); near(ratio(m.wireField, g("wire-field", 1)), 1);
  near(ratio(m.pullOf, g("two-wires", 0)), 0.25); near(ratio(m.pullOf, g("two-wires", 1)), 4); near(ratio(m.pullOf, g("two-wires", 2)), 4);
  const c = (v: Values): number => m.loopField({ ...v, y: 0 }); near(ratio(m.loopField, g("loop-axis", 0)), 4.2, 0.01); near(ratio(c, g("loop-axis", 0)), 1 / 3); near(ratio(m.loopField, g("loop-axis", 1)), 0.35, 0.02); near(ratio(m.loopField, g("loop-axis", 2)), 0.16, 0.01);
  near(ratio(m.loopField, g("loop-centre", 0)), 0.5); near(ratio(m.loopField, g("loop-centre", 1)), 1); ok(ratio((v) => m.loopField({ ...v, y: 10 }), g("loop-centre", 1)) < 0.5);
  near(m.wireField({ I: 5, R: 4 }) / m.loopField({ I: 5, R: 4 }), 1 / Math.PI); { const v = { I: 5, R: 3 }; const q = m.loopField({ ...v, y: 18.1 }) / m.loopField({ ...v, y: 9.05 }); ok(q > 0.12 && q < 0.15); }
  near(ratio(m.coilField, g("long-coil", 0)), 1); near(ratio(m.coilField, g("long-coil", 1)), 1 / 3);
});

test("the answers about rods, magnets and generators are true", () => {
  const e = (v: Values): number => m.railed(v).emf, P = (v: Values): number => m.railed(v).P, F = (v: Values): number => m.railed(v).F;
  near(ratio(e, g("rod-voltage", 0)), 2); near(ratio(e, g("rod-voltage", 1)), 1); near(ratio(P, g("rod-power", 0)), 4); near(ratio(F, g("rod-power", 0)), 2); near(ratio(P, g("rod-power", 1)), 0.5); near(ratio(F, g("rod-power", 1)), 0.5); near(ratio(e, g("rod-power", 1)), 1);
  const v = g("rod-power", 0)[1]; near(F(v) * v.v, P(v)); // the work of the pull is the heat
  near(ratio(m.induced, g("magnet-coil", 0)), 2); near(ratio((q) => m.induced(q) * q.Delta_t, g("magnet-coil", 0)), 1); near(ratio(m.induced, g("magnet-coil", 1)), -1); ok(m.induced(g("magnet-coil", 0)[0]) < 0 && m.induced(g("magnet-coil", 2)[1]) === 0);
  const [a, b] = g("generator", 0); ok(m.spinning(a) > 0.99 * m.peak(a) && Math.abs(m.spinning(b)) < 0.01 * m.peak(b) && Math.abs(Math.cos(b.omega * b.t)) > 0.99);
  near(ratio(m.peak, g("generator", 1)), 2); near(ratio(m.peak, g("generator-peak", 0)), 1); near(ratio((v) => v.omega, g("generator-peak", 0)), 0.5); near(ratio(m.peak, g("generator-peak", 1)), 1);
});

test("the answers about circuits that swing are true", () => {
  const [a, b] = g("charge-swing", 0).map((v) => m.swinging(v)); near(a.q, 8); near(a.i, 0); ok(Math.abs(b.q) < 0.2 && Math.abs(b.i) > 0.999 * 1.55 * 8);
  near(ratio((v) => (v.omega * v.q_0) / 1000, g("charge-swing", 1)), 2);
  { const v = { q_0: 6, omega: 1700, phi: 35, t: 1.3 }, h = 1e-4; near(m.swinging(v).i, (m.swinging(v, 1.3 + h).q - m.swinging(v, 1.3 - h).q) / (2 * h), 1e-6); } // µC in a ms are mA
  near(ratio(m.rhythm, g("tuned-circuit", 0)), 0.5); near(ratio(m.rhythm, g("tuned-circuit", 1)), 1);
  const [c, d] = g("fading-circuit", 0); near(1 - m.rhythm(d) / m.rhythm(c), 0.02, 0.02); ok(Math.exp((-d.R / (2 * d.L * 1e-3)) * (2 * Math.PI / m.rhythm(d))) < 1 / 3); near(m.limitR(d), 100); ok(Number.isNaN(m.rhythm(g("fading-circuit", 1)[1])));
  // the curve obeys L q'' + R q' + q/C = 0, with and without a swing, and starts with no current
  for (const v of [{ R: 12, L: 20, C: 8 }, { R: 110, L: 20, C: 8 }]) { const h = 1e-4, f = (t: number): number => m.leftOn(v, t), q2 = ((f(1 + h) - 2 * f(1) + f(1 - h)) / h ** 2) * 1e6, q1 = ((f(1 + h) - f(1 - h)) / (2 * h)) * 1e3; ok(Math.abs(v.L * 1e-3 * q2 + v.R * q1 + f(1) / (v.C * 1e-6)) < 1e-3 / (v.C * 1e-6)); near(f(0), 1); ok(Math.abs((f(1e-5) - 1) / 1e-5) < 1e-3); }
});

test("the answers about alternating currents are true", () => {
  near(1 / ratio(m.reactC, g("capacitor-ac", 0)), 2); near(ratio((v) => v.C, g("capacitor-ac", 0)), 1); near(1 / ratio(m.reactC, g("capacitor-ac", 1)), 2);
  near(1 / ratio(m.reactL, g("coil-ac", 0)), 0.5); near(ratio(m.reactL, g("coil-ac", 1)), 1);
  const Z = (v: Values): number => m.together(v).Z, phi = (v: Values): number => m.together(v).phi;
  near(1 / ratio(Z, g("impedance-triangle", 0)), 2, 0.01); near(Z(g("impedance-triangle", 1)[1]), 10); near(ratio(Z, g("impedance-triangle", 2)), 1); near(ratio(phi, g("impedance-triangle", 2)), -1); ok(phi(g("impedance-triangle", 2)[0]) > 0);
  near(m.meanPower(g("ac-power", 0)[0]), 80); near(m.meanPower(g("ac-power", 0)[1]), 40); near(m.meanPower(g("ac-power", 1)[1]), 0); near(ratio(m.meanPower, g("ac-power", 2)), 1);
  { const v = { I_0: 3, V_0: 20, phi: 35 }; let sum = 0; for (let k = 0; k < 360; k++) sum += m.powerAt(v, (k * Math.PI) / 180) / 360; near(sum, m.meanPower(v)); }
  const V = (v: Values): number => m.stepped(v).V, I = (v: Values): number => m.stepped(v).I; near(ratio(V, g("transformer-volts", 0)), 0.5); for (const v of g("transformer-volts", 1)) near(V(v), 24); near(ratio(I, g("transformer-amps", 0)), 0.5); near(I(g("transformer-amps", 1)[0]) / 4, 4); near(I(g("transformer-amps", 1)[1]) / 4, 0.25);
});

test("the answers about waves in metals, cables, pipes and from antennas are true", () => {
  near(ratio(m.skin, g("skin", 0)), 0.5); near(ratio(m.skin, g("skin", 1)), 0.2); near(ratio((v) => v.f, g("skin", 1)), 25); near(Math.exp(-1), 0.37, 0.01); near(Math.exp(-3), 0.05, 0.01);
  near(ratio(m.shortField, g("short-antenna", 0)), 0); near(ratio(m.shortField, g("short-antenna", 1)), 0.5); near(ratio(m.shortField, g("short-antenna", 2)), 1); { const [a, b] = g("short-antenna", 2); near(a.beta / b.beta, 1.5); near(b.l / a.l, 1.5); }
  near(ratio(m.halfField, g("half-antenna", 0)), 0.42, 0.01); { const left = (theta: number): number => m.halfField({ eta: 376.7, I_0: 0.4, r: 4, theta }) / m.halfField({ eta: 376.7, I_0: 0.4, r: 4, theta: 90 }), drop = [60, 45, 30, 15].map((a) => left(a) - left(a - 14.9)); near(left(60), 0.82, 0.01); ok(1 - left(80) < 0.03 && left(1) < 0.02 && Math.max(...drop) < 1.2 * Math.min(...drop)); } // flat at the side, then an even fall near(ratio(m.halfField, g("half-antenna", 1)), 1);
  near(m.echo(g("cable-echo", 0)[1]), -1); near(m.echo(g("cable-echo", 1)[1]), 0); { const [a, b] = g("cable-echo", 2).map(m.echo); near(a, -1 / 3); near(b, 1 / 3); }
  near(m.swr(g("cable-ripple", 0)[1]), 3); near(m.swr(g("cable-ripple", 1)[0]), 9); near(m.swr(g("cable-ripple", 1)[1]), 19);
  const p = m.inPipe(g("pipe-race", 0)[1]); near(p.crest, 2.96, 0.01); near(p.signal, 0.338, 0.01); const [a, b] = g("pipe-race", 1).map(m.inPipe); ok(b.crest < 1.1 && b.signal > 0.9 && a.crest > 1.3 && a.signal < 0.75); near(a.crest * a.signal, 1);
});

test("the answers about drifting charges are true", () => {
  near(ratio(m.drifted, g("field-drift", 0)), 2); near(ratio(m.drifted, g("field-drift", 1)), 1); near(ratio((v) => v.B, g("field-drift", 1)), 2); near(ratio(m.pushed, g("force-drift", 0)), 0.5); near(ratio(m.pushed, g("force-drift", 1)), 0.5);
});

test("the sentences stay true where a value is close to a special one", () => {
  const says = (id: string, v: Values): string => { const l = m.MAGNET.find((q) => q.id === id)!; return l.says({ ...Object.fromEntries(l.controls.map((c) => [c.s, c.start])), ...v }); };
  for (const l of m.MAGNET) for (const c of l.controls) for (let i = 0; i <= 200; i++) for (const off of c.whole ? [0] : [0, 1e-4, -1e-4]) { // no "1 times", "1 turns" or false "100%" anywhere along any slider, nor just beside its steps
    const x = c.min + Math.round(((i / 200) * (c.max - c.min)) / c.step) * c.step + off * c.step; if (x < c.min || x > c.max) continue;
    assert.doesNotMatch(says(l.id, { [c.s]: x }).replace(/just under 100%/g, ""), /(^|\s)(1 times|1 turns|100%)|power factor is 1\. /, `${l.id} ${c.s} ${x}`);
  }
  assert.equal(m.pc(0.997, 2), "just under 100%"); assert.equal(m.pc(1), "100%"); assert.equal(m.pc(0.42, 2), "42%");
  assert.match(says("ac-power", { phi: 3 }), /just under 1\./); assert.match(says("wire-field", { R: 6, I: 15 }), /as strong as the Earth/); assert.match(says("generator", { omega: 6.3, t: 1 }), /^One turn so far/); assert.match(says("generator", { t: 0 }), /not turned yet/); assert.match(says("generator-peak", { omega: 6.3 }), /makes one turn in/); assert.match(says("two-wires", { I_1: 100, I_2: 80 }), /1\.25 times/);
  assert.match(says("fading-circuit", { R: 100, L: 20, C: 8 }), /^Too much/); assert.match(says("fading-circuit", { R: 99.9, L: 20, C: 8 }), /^Almost at the limit/);
  for (let E = 4000; E <= 10000; E += 100) for (let B = 1.5; B < 3.001; B += 0.05) ok([2, 3, 4].filter((q) => m.through({ E, B }, q).gets).length <= 1); // never two at once
});

test("no arrow of the drawings with long ones leaves the frame, but with an ion that drifts out of it", () => {
  for (const id of ["half-turn", "rod-power", "force-drift", "wire-push"]) {
    const l = m.MAGNET.find((q) => q.id === id)!; let all: Values[] = [{}];
    for (const c of l.controls) all = all.flatMap((v) => [...new Set([c.min, c.max])].map((x) => ({ ...v, [c.s]: x })));
    for (const v of all) for (let t = 0; t < 6; t += 0.25) for (const p of l.draw(v, t).matchAll(/<polygon points="([-\d.]+),([-\d.]+)/g)) ok((id === "force-drift" || (Number(p[1]) >= 0 && Number(p[1]) <= l.w)) && Number(p[2]) >= 0 && Number(p[2]) <= l.h, `${id} ${JSON.stringify(v)} ${t} ${p[0]}`);
  }
});
