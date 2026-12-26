// The adjustable drawings of electricity.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, QUANTITIES, byId } from "./records.ts";
import type { Values } from "./live/core.ts";
import * as el from "./live/electric.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(el.ELECTRIC, id, i), both = (f: (v: Values) => number, id: string, i: number): [number, number] => g(id, i).map(f) as [number, number];
const ok = assert.ok, E = byId(ENTRIES), Q = byId(QUANTITIES);

checkSet(el.ELECTRIC);

test("the constants and values that the texts mention are those of the records", () => {
  assert.equal(el.EPS0, CONSTANTS.find((c) => c.id === "epsilon_0")!.value);
  ok(Q["electric-field"].refValues.some((r) => r.value === 3e6 && /dry air/.test(r.label)));
  ok(/44\.1 kHz it is 22\.05 kHz/.test(E["sampling-theorem"].derivation!));
});

test("the answers about charges and fields are true", () => {
  near(ratio(el.push, g("coulomb", 0)), 4); near(ratio(el.push, g("coulomb", 1)), 4); near(ratio(el.push, g("coulomb", 2)), -1);
  const f = (v: Values): number => el.fieldAt(v.q, v.r), u = (v: Values): number => el.potentialAt(v.q, v.r);
  near(ratio(f, g("around-charge", 0)), 4); near(ratio(u, g("around-charge", 0)), 2); near(ratio(u, g("around-charge", 1)), 1); near(ratio(f, g("around-charge", 1)), 0.5); near(ratio(f, g("around-charge", 2)), -1); near(ratio(u, g("around-charge", 2)), -1);
  const at = (i: number): ReturnType<typeof el.pair> => el.pair(g("two-fields", i)[1]);
  ok(Math.abs(at(0).V[2]) < 1e-9 && at(0).E[2] > 0); near(at(0).E[2], 5000, 0.01); ok(Math.abs(at(1).E[2]) < 1e-9); near(at(1).V[2], -300, 0.002);
  const F = (v: Values): number[] => el.forceOn(v), [a, b] = g("two-forces", 0); ok(Math.abs(F(a)[2]) < 1e-9 && Math.abs(F(b)[2]) < 1e-9); near(F(b)[0], -F(a)[0]); near(F(b)[1], -F(a)[1]);
  near(F(g("two-forces", 1)[0])[0], F(g("two-forces", 1)[1])[0]);
});

test("the answers about charged shapes are true", () => {
  const D = (v: Values): number => el.shapeField("disk", v).E, S = (v: Values): number => el.shapeField("segment", v).E;
  near(ratio(D, g("charged-disk", 0)), 1.1, 0.005); near(ratio(D, g("charged-disk", 1)), 3.87, 0.01); { const q = ratio(D, g("charged-disk", 2)); ok(q > 0.9 && q < 1); }
  near(ratio(S, g("charged-segment", 0)), 1.14, 0.005); { const q = ratio(S, g("charged-segment", 1)); ok(q > 1.9 && q < 2); }
  // each of the two limits is reached, and never passed
  for (const k of ["disk", "segment"] as const) { const v = { sigma: 40, R: 10, lambda: 15, L: 20, z: 1 }, close = el.shapeField(k, v, 0.01), far = el.shapeField(k, v, 5000); near(close.E, close.endless, 0.002); near(far.E, far.point, 0.001); ok(close.E < close.endless && far.E < far.point); }
  near(ratio(el.inside, g("inside-ball", 0)), 0.5); near((g("inside-ball", 0)[1].r / 10) ** 3, 1 / 8); near(el.inside(g("inside-ball", 1)[1]), 0);
  near(ratio(el.torque, g("turning-dipole", 0)), 0); near(ratio(el.torque, g("turning-dipole", 1)), 1);
  near(ratio(el.flux, g("flux", 0)), 0.5); near(Math.cos(Math.PI / 6), 0.87, 0.005); near(ratio(el.flux, g("flux", 1)), -1); near(ratio(el.flux, g("flux", 2)), 1);
});

test("the answers about potential are true", () => {
  near(ratio(el.across, g("voltage-gap", 0)), 2); assert.deepEqual(both(el.across, "voltage-gap", 1).map((x) => x.toFixed(6)), ["15.000000", "15.000000"]); near(ratio((v) => v.E, g("voltage-gap", 1)), 5);
  const U = (v: Values): number => el.pairEnergy(v); near(ratio(U, g("energy-slope", 0)), 2); near(ratio((v) => U(v) / v.r, g("energy-slope", 0)), 4); near(ratio(U, g("energy-slope", 1)), -1); near(ratio(U, g("energy-slope", 2)), 1);
  near(ratio(el.dipoleV, g("dipole-map", 0)), 0); near(ratio(el.dipoleV, g("dipole-map", 1)), 0.25); near(ratio(el.dipoleV, g("dipole-map", 2)), -1);
});

test("the answers about capacitors are true", () => {
  near(ratio(el.plateC, g("plates", 0)), 2); near(ratio(el.plateC, g("plates", 1)), 1);
  const S = (v: Values): number => el.roundC("sphere", v), C = (v: Values): number => el.roundC("cylinder", v);
  near(ratio(S, g("nested-spheres", 0)), 2 / 3); near(S({ R_1: 5, R_2: 1e9 }) / S(g("nested-spheres", 0)[0]), 0.5, 1e-6); near(ratio((v) => v.R_2 - v.R_1, g("nested-spheres", 0)), 3); near(ratio(S, g("nested-spheres", 1)), 2); near(ratio(S, g("nested-spheres", 2)), 2.25);
  near(ratio(C, g("nested-cylinders", 0)), 1); near(ratio(C, g("nested-cylinders", 1)), 0.7, 0.005);
  near(el.three(g("three-capacitors", 0)[1]).row, 2); { const [a, b] = g("three-capacitors", 1).map((v) => el.three(v)); near(a.row, 0.71, 0.01); near(b.row, 0.77, 0.01); near(b.side - a.side, 5); }
  near(el.left(3.7), 0.27, 0.005); near(1 - el.left(3.7), 0.73, 0.005); near(1 - el.left(5), 0.8); near(1 - el.left(10), 0.9); near(el.left(6), 1 / 6);
  for (const v of g("slab-c", 1)) near(v.C_0 / el.left(v.kappa), 80);
  near(ratio((v) => el.left(v.kappa), g("slab-u", 0)), 0.5); near(el.left(g("slab-u", 1)[1].kappa), 0.25);
  near(ratio(el.stored, g("store", 0)), 4); for (const v of g("store", 1)) near(el.stored(v), 160);
});

test("the answers about wires and resistors are true", () => {
  near((Math.abs(el.drift(g("drift", 0)[1])) * 3600) / 1000, 1.6, 0.03); near(ratio(el.drift, g("drift", 1)), 4); near(ratio((v) => Math.sqrt(v.A), g("drift", 1)), 0.5);
  near(ratio(el.wireR, g("wire-resistance", 0)), 4); near(ratio((v) => v.L * v.A, g("wire-resistance", 0)), 1); near(ratio(el.wireR, g("wire-resistance", 1)), 1 / 6, 0.05);
  const P = (v: Values): number => el.heat(v).P, I = (v: Values): number => el.heat(v).I;
  near(ratio(P, g("heater-voltage", 0)), 4); near(ratio(I, g("heater-voltage", 0)), 2); near(ratio(P, g("heater-voltage", 1)), 0.5); near(ratio(I, g("heater-voltage", 1)), 0.5); near(ratio(I, g("heater-voltage", 2)), 1); near(ratio(P, g("heater-voltage", 2)), 2);
  near(ratio(P, g("heater-current", 0)), 4); near(ratio(P, g("heater-current", 1)), 2);
  near(el.threeRes(g("three-resistors", 0)[1]).side, 2); { const [a, b] = g("three-resistors", 1).map((v) => el.threeRes(v)); near(a.row, 11); near(b.row, 16); near(a.side, 0.71, 0.01); near(b.side, 0.77, 0.01); }
});

test("the answers about batteries and junctions are true", () => {
  const V = (k: "one" | "row" | "side", id: string, i: number): [number, number] => both((v) => el.battery(k, v).V, id, i);
  near(V("one", "battery", 0)[0], 12); near(V("one", "battery", 0)[1], 12); near(V("one", "battery", 1)[0], 10); near(V("one", "battery", 1)[1], 6); near(V("one", "battery", 2)[1], 14);
  near(V("row", "batteries-row", 0)[0], 3); near(V("row", "batteries-row", 0)[1], 0); near(V("row", "batteries-row", 1)[0], 2.9); near(V("row", "batteries-row", 1)[1], 2.45);
  { const v = g("batteries-side", 0)[1]; near(el.battery("side", v).lost, 0.4); near(v.I * v.r_1, 0.8); }
  { const v = g("batteries-side", 1)[1], [a, b] = el.battery("side", v).shares; near(a, 1.25); near(b, 0.25); near(a * v.r_1, b * v.r_2); }
  near(el.rest(g("junction", 0)[1]), -2); near(el.rest(g("junction", 1)[1]), 5);
});

test("the answers about fading charge and current are true", () => {
  const share = (v: Values): number => Math.exp(-v.t / v.tau);
  near(share(g("emptying", 0)[0]), 0.37, 0.01); near(share(g("emptying", 0)[1]), 0.14, 0.04); near(ratio(share, g("emptying", 1)), 1); near(ratio((v) => el.fade(v, v.Q) / v.tau, g("emptying", 1)), 2);
  assert.deepEqual(both((v) => v.I_0 * v.tau, "dying-current", 0), [12, 24]);
  { const [a, b] = both((v) => el.fade(v, v.I_0), "dying-current", 1); near(8 - a, 5.1, 0.01); near(a - b, 1.9, 0.025); near(b / a, 0.37, 0.01); }
  // the area under the current is the charge that has left
  const area = (v: Values): number => { let s = 0; for (let i = 0; i < 4000; i++) s -= el.outflow(v, ((i + 0.5) / 4000) * v.t) * (v.t / 4000) * 1000; return s; };
  for (const i of [0, 1]) for (const v of g("emptying-current", i)) { near(area(v), el.passed(v), 1e-5); near(el.passed({ ...v, t: 1000 }), v.Q); }
  near(ratio((v) => el.outflow(v, 0), g("emptying-current", 0)), 2); near(ratio((v) => v.R * v.C, g("emptying-current", 0)), 0.5); near(ratio((v) => el.outflow(v, 0), g("emptying-current", 1)), 0.5); near(ratio((v) => v.R * v.C, g("emptying-current", 1)), 2);
  const end = (v: Values): number => el.coilOn(v, 1e4), T = (v: Values): number => v.L / v.R;
  near(ratio(end, g("coil-switch", 0)), 1); near(ratio(T, g("coil-switch", 0)), 2); near(ratio(end, g("coil-switch", 1)), 0.5); near(ratio(T, g("coil-switch", 1)), 0.5); near(ratio(T, g("coil-switch", 2)), 1); near(ratio((v) => el.coilOn(v), g("coil-switch", 2)), 2); near(ratio((v) => el.coilOff(v), g("coil-switch", 2)), 2);
});

test("the answers about samples and amplifiers are true", () => {
  near(44.1 / 20, 2.2, 0.01); assert.equal(el.heardAs(20), 20); near(Math.abs(el.heardAs(40)), 4.1); near(Math.abs(el.heardAs(30)), 14.1);
  for (const W of [5, 20, 30, 40]) for (let i = 0; i < 20; i++) near(Math.sin((2 * Math.PI * W * i) / 44.1), Math.sin((2 * Math.PI * el.heardAs(W) * i) / 44.1), 1e-9); // the false tone goes through every sample
  const inv = (v: Values): number => el.leverOut(true, v), same = (v: Values): number => el.leverOut(false, v);
  for (const v of g("amplifier-inverting", 0)) near(inv(v), -4.5); near(inv(g("amplifier-inverting", 1)[1]) / 2, -0.25);
  { const v = g("amplifier-same-sign", 0)[1]; near(same(v), v.V_in); const [a, b] = both(same, "amplifier-same-sign", 1); near(a, 3); near(b, 5); }
  for (const l of el.ELECTRIC.filter((x) => x.id.startsWith("amplifier"))) for (const c of [0, 1]) for (const d of [0, 1]) for (const e of [0, 1]) { const v = Object.fromEntries(l.controls.map((q, i) => [q.s, [c, d, e][i] ? q.max : q.min])); ok(Math.abs(Object.values(l.finds)[0](v)) <= 12 + 1e-9); }
});

const live = (id: string) => el.ELECTRIC.find((l) => l.id === id)!, start = (id: string): Values => Object.fromEntries(live(id).controls.map((c) => [c.s, c.start]));
const count = (s: string, what: RegExp): number => [...s.matchAll(what)].length;

test("the numbers of signs and of dots stand for what the captions say", () => {
  // a plus is two lines and a minus one, so nine more signs on each plate are 27 more lines
  const plus = (v: Values): number => count(live("plates").draw({ ...v }, 0), /class="pp-line"/g);
  const [a, b] = g("plates", 0); assert.deepEqual([el.signs(a), el.signs(b)], [9, 18]); assert.equal(plus(b) - plus(a), 3 * 9);
  for (const v of g("plates", 1)) assert.equal(el.signs(v), 9);
  const dots = (v: Values): number => count(live("flux").draw(v, 0), /r="2\.6"/g);
  assert.deepEqual(g("flux", 0).map(dots), [16, 8]); assert.equal(dots(g("flux", 1)[0]), dots(g("flux", 1)[1])); assert.equal(dots(g("flux", 2)[0]), dots(g("flux", 2)[1]));
});

test("the sentences hold between the steps of the sliders and near their limits", () => {
  assert.deepEqual([100, 99.97, 99, 0.004, 0].map((p) => el.share(p)), ["100%", "nearly 100%", "99%", "less than 0.1%", "0%"]);
  const says = (id: string, v: Values): string => live(id).says({ ...start(id), ...v });
  ok(/2\.005 samples/.test(says("sampling", { W: 22 })) && /22\.73 µs apart; here they are 22\.68 µs/.test(says("sampling", { W: 22 })) && /This is the limit/.test(says("sampling", { W: 22.05 })) && /only 1\.96 samples/.test(says("sampling", { W: 22.5 })));
  near(1000 / 44.1, 22.68, 0.0002);
  ok(/almost cancel/.test(says("two-fields", { q_1: 2, r_1: 6, q_2: -8.02, r_2: 12 })) && /^The two fields cancel/.test(says("two-fields", { q_1: 2, r_1: 6, q_2: -8, r_2: 12 })));
  ok(!/zero/.test(says("inside-ball", { r: 0.04 })) && /^Less than 0\.1%/.test(says("inside-ball", { r: 0.1 })) && /strongest/.test(says("voltage-gap", { E: 2.9 })) && !/ 1 times/.test(says("voltage-gap", { E: 2.84 })));
  ok(/almost equally long/.test(says("amplifier-inverting", { R_f: 10.01, R_in: 10 })) && /are equally long/.test(says("amplifier-inverting", { R_f: 10, R_in: 10 })) && /almost a copy/.test(says("amplifier-same-sign", { R_f: 0.01 })));
  ok(/Nearly all of the 4 mC that will ever flow/.test(says("dying-current", { t: 10, tau: 0.5 })));
  for (const l of el.ELECTRIC) for (const c of l.controls) for (let i = 0; i <= 400; i++) { const t = l.says({ ...start(l.id), [c.s]: c.gap && Math.abs(c.min + ((c.max - c.min) * i) / 400) < c.gap ? c.start : c.min + ((c.max - c.min) * i) / 400 }); ok(!/[^\d.]1 times/.test(t), `${l.id}: ${t}`); }
});

test("the longest arrows and the supply voltages are as the drawings and captions say", () => {
  const top = (id: string, f: (v: Values) => number): number => { const l = live(id); let m = 0; for (let k = 0; k < 1 << l.controls.length; k++) m = Math.max(m, Math.abs(f(Object.fromEntries(l.controls.map((c, i) => [c.s, k & (1 << i) ? c.max : c.min]))))); return m; };
  ok(top("emptying", (v) => v.Q / 1000 / v.tau) * 3.6 <= 76 && top("dying-current", (v) => v.I_0) * 6 <= 62 && top("emptying-current", (v) => el.outflow(v, 0)) * 5.5 <= 62); // units of length for a milliampere
  near(top("amplifier-inverting", (v) => el.leverOut(true, v)), 12); near(top("amplifier-same-sign", (v) => el.leverOut(false, v)), 11);
  ok(26 > 14 + 5 && 72 + 5 * 13 - el.fieldAt(4, 5) * 0.008 > 0); // the longest arrow passes above the charge and stays in the frame
});
