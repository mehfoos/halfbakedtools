// The adjustable drawings of chemistry.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS } from "./records.ts";
import { startOf, type Live, type Values } from "./live/core.ts";
import * as ch from "./live/chemistry.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(ch.CHEMISTRY, id, i);
checkSet(ch.CHEMISTRY);

test("the constants are those of the records", () => {
  for (const [k, x] of Object.entries(ch.K)) { const c = CONSTANTS.find((q) => q.id === k); if (c) near(x, c.value, 1e-9); else assert.equal(k, "u"); }
});

test("the answers to the questions about reaction rates are true", () => {
  const at = (o: 0 | 1 | 2) => (v: Values): number => ch.leftOf(o, v, v.t);
  { const [a, b] = g("steady-loss", 0); near(a.A_0 - at(0)(a), 0.2); near(b.A_0 - at(0)(b), 0.2); const [c, d] = g("steady-loss", 1); near(at(0)(c), c.A_0 / 2); assert.ok(at(0)(d) === 0); }
  { const [a, b] = g("equal-shares", 0); near(at(1)(a) / a.A_0, 0.5, 0.01); near(at(1)(b) / b.A_0, at(1)(a) / a.A_0); near(at(1)(g("equal-shares", 1)[1]) / 0.8, 0.25, 0.02); const [c, d] = g("equal-shares", 2); near(at(1)(c), 0.29, 0.02); near(at(1)(c), at(1)(d)); }
  { const [a, b] = g("slow-tail", 0); near(at(2)(a), 0.2); near(at(2)(b), 0.27, 0.02); near(at(2)(b) / at(2)(a), 4 / 3); const [c, d] = g("slow-tail", 1); near(at(2)(c), 0.4); near(at(2)(d), 0.8 / 3); }
  { const [a, b] = g("half-zero", 0); near(ch.halfLife(0, a), 10); near(ch.halfLife(0, b), 20); near(ch.halfLife(0, g("half-zero", 1)[1]), 10); }
  { const [a, b] = g("half-second", 0); near(ch.halfLife(2, a), 10); near(ch.halfLife(2, b), 5); const [c, d] = g("half-second", 1); near(ch.halfLife(2, c), 5); near(ch.halfLife(2, d), 5); }
  near(ratio(ch.meets, g("meet", 0)), 4); near(ratio(ch.meets, g("meet", 1)), 25 / 16);
});
test("the answers to the questions about hills, balances and salts are true", () => {
  const rate = (v: Values): number => v.A * ch.enough(v), [a, b] = g("over-hill", 0);
  assert.ok(ratio(rate, [a, b]) > 7 && ratio(rate, [a, b]) < 7.6); near(ch.enough(a), 0.018, 0.02); near(ch.enough(b), 0.13, 0.05); near(ratio(rate, g("over-hill", 1)), ratio(rate, [a, b])); near(ratio(rate, g("over-hill", 2)), 2);
  const q = (i: number, k: number): number => ch.quicker(g("ten-degrees", i)[k]);
  near(q(0, 1), 1.9, 0.01); near(q(1, 0), 1.9, 0.01); near(q(1, 1), 3.6, 0.02); near(q(2, 1), 0.5, 0.01);
  { const end = (v: Values): number => ch.stays(v.k_f, v.k_r); near(end(g("busy-balance", 0)[1]), 0.2); for (const v of g("busy-balance", 1)) near(end(v), 1 / 3); near(ratio((v) => end(v) * v.k_f, g("busy-balance", 1)), 2); }
  { const v = g("both-ways", 0)[1], [c, d] = g("both-ways", 1), way = (u: Values): number => 1 - Math.exp(-(u.k_1 + u.k_r) * u.t); near(100 * ch.stays(0.3, 0.1, v.t) * 0.3, 7.5, 0.002); near(100 * (1 - ch.stays(0.3, 0.1, v.t)) * 0.1, 7.5, 0.002); near(way(c), 0.8, 0.01); near(way(d), 0.91, 0.01); near(ch.stays(0.3, 0.3), 0.5); near(ch.stays(0.3, 0.1), 0.25); }
  near(ch.canStay(g("common-ion", 0)[0]), 80); near(ch.canStay(g("common-ion", 0)[1]), 20); near(ratio(ch.canStay, g("common-ion", 1)), 4);
});
test("the answers to the questions about acids and cells are true", () => {
  near(ratio(ch.inCube, g("ph-cube", 0)), 10); near(ratio(ch.inCube, g("ph-cube", 1)), 1e-3); near(ch.inCube({ pH: 7 }), 0.1, 0.05);
  { const [a, b] = g("weak-acid", 0), ions = (v: Values): number => ch.splitShare(v) * v.C_0; near(ch.splitShare(a), 0.011, 0.02); near(ch.splitShare(b), 0.022, 0.02); near(ratio(ions, [a, b]), 0.5); near(ratio(ions, g("weak-acid", 1)), 2); for (const v of [{ K_a: 1e-4, C_0: 0.1 }, { K_a: 1e-5, C_0: 1 }]) { near(ions({ ...v, C_0: 4 * v.C_0 }) / ions(v), 2); near(ions({ ...v, C_0: v.C_0 / 4 }) / ions(v), 0.5); } assert.ok(ch.splitShare({ K_a: 2e-4, C_0: 0.1 }) < 0.05); }
  { const move = (i: number): number => { const [a, b] = g("buffer", i); return ch.bufferPH(b) - ch.bufferPH(a); }; near(move(0), 1); near(move(1), 0); near(move(2), -0.3, 0.01); near(ch.bufferPH(g("buffer", 0)[0]), 4.75); }
  { const E = (v: Values): number => v.E_cathode_std - v.E_anode_std; near(E(g("two-electrodes", 0)[0]), 0.46, 0.002); near(E(g("two-electrodes", 0)[1]), 1.56, 0.002); near(E(g("two-electrodes", 1)[1]), -0.46, 0.002); for (const v of g("two-electrodes", 2)) near(E(v), 0.7); }
  near(ch.moved(g("nernst", 0)[1]), -0.059, 0.01); near(ch.moved(g("nernst", 1)[1]), -0.03, 0.02); near(ch.moved(g("nernst", 2)[1]), 0.059, 0.01); near(1.1 + ch.moved(g("nernst", 2)[1]), 1.16, 0.002);
  near(ratio(ch.laidDown, g("plating", 0)), 1 / 3); near(ratio(ch.laidDown, g("plating", 1)), 1); near(ch.laidDown(g("plating", 2)[0]), 2.32, 0.002); near(ch.laidDown(g("plating", 2)[1]), 0.68, 0.01);
});
test("the answers to the questions about solutions, gases and liquids are true", () => {
  { const C = (v: Values): number => (v.C_1 * v.V_1) / v.V_2, [a, b] = g("dilute", 0); near(C(a), 2.5); near(C(b), 1.67, 0.003); near(C(g("dilute", 1)[0]), 1); near(C(g("dilute", 1)[1]), 2); }
  near(ratio(ch.leaks, g("leaks", 0)), 0.5); near(ch.leaks(g("leaks", 1)[1]), 1.66, 0.002); near(44 / 16, 2.75); near(1.66 ** 2, 2.75, 0.003);
  { const D = (v: Values): number => v.m * (v.K_f ?? v.K_b); near(D(g("freeze-lower", 0)[0]), 1.5, 0.01); near(D(g("freeze-lower", 0)[1]), 3, 0.01); near(ratio(D, g("freeze-lower", 1)), 2.75, 0.01); near(D(g("boil-higher", 0)[1]), 0.5, 0.03); near(ratio(D, g("boil-higher", 1)), 5, 0.02); }
  { const v = g("osmosis", 0)[1]; near(ch.pushedUp(v), 79, 0.002); near((ch.pushedUp(v) * 9800) / 101325, 7.6, 0.005); near(ratio(ch.pushedUp, g("osmosis", 1)), 2); near(ratio(ch.pushedUp, g("osmosis", 2)), 1.1); }
  near(ratio((v) => 1.21 - ch.heft(v), g("balloon", 0)), 1.08, 0.002); near(ch.heft(g("balloon", 1)[0]), 1.21, 0.004); near(ch.heft(g("balloon", 1)[1]), 0.95, 0.004); assert.ok(ch.heft(g("balloon", 1)[1]) < 1.21);
  near(ch.boilsAt(g("boil-lower", 0)[1]), 81, 0.01); near(ch.boilsAt(g("boil-lower", 1)[1]), 120, 0.01); near(ch.boilsAt(g("boil-lower", 1)[1]) - 100, 20, 0.03); near(100 - ch.boilsAt(g("boil-lower", 0)[1]), 19, 0.03); assert.ok(200 / 101.3 > 1.9 && 200 / 101.3 < 2); { const [a, b] = g("boil-lower", 2); near(80 - ch.boilsAt(a), 12, 0.04); near(80 - ch.boilsAt(b), 17, 0.04); }
  near(ratio(ch.climbs, g("narrow-tube", 0)), 2); near(ratio(ch.climbs, g("narrow-tube", 1)), 0.5); near(ratio(ch.climbs, g("narrow-tube", 2)), -1);
});
test("the answers to the questions about energy and entropy are true", () => {
  const G = (i: number, k: number): number => ch.gibbsOf(g("tug", i)[k]);
  near(G(0, 0), 8.6, 0.002); near(G(0, 1), -3.5, 0.005); near(G(1, 0), -10); near(G(1, 1), 5);
  near(ch.settledAt(g("bonds", 0)[0]), -185); near(ch.settledAt(g("bonds", 0)[1]), 58); near(ch.settledAt(g("bonds", 1)[1]) - ch.settledAt(g("bonds", 1)[0]), -100);
  { const [a, b] = g("pairs-apart", 0), [c, d] = g("pairs-apart", 1); near(ch.heldK(a), 6.8, 0.01); near(ch.heldK(b), 0.22, 0.02); assert.ok(ch.paired(b) < 0.5 * ch.paired(a) && ch.paired(d) > ch.paired(c)); near(ratio(ch.heldK, [c, d]), 11, 0.02); const k = ch.heldK(a), p = 1 - ch.paired(a), q = (2 * p) / (1 + p); near((1 - q) / q ** 2, k, 1e-9); }
  { const up = (v: Values): number => 1 - ch.below(v), [a, b] = g("two-levels", 0), c = g("two-levels", 1)[1], [d, e] = g("two-levels", 2); near(up(a), 0.18, 0.03); near(up(b), 0.32, 0.02); assert.ok(up(c) < 0.5 && up(c) > 0.48); near(up(d), up(e)); }
});
test("the sentences and dots hold between the steps of the sliders, and at their ends", () => {
  const L = (id: string): Live => ch.CHEMISTRY.find((l) => l.id === id)!, at = (id: string, v: Values): [string, string] => { const l = L(id), u = { ...startOf(l), ...v }; return [l.says(u), l.draw(u, 0)]; }, count = (s: string, cls: string): number => s.split(`class="${cls}"`).length - 1;
  // every sentence of the set, on a fine and uneven grid of each slider
  for (const l of ch.CHEMISTRY) for (const c of l.controls) for (let i = 0; i <= 400; i++) {
    const x = c.min + ((c.max - c.min) * i) / 400, v = { ...startOf(l), [c.s]: c.whole ? Math.round(x) : x };
    assert.ok(!/(^|[^.\d])1 times|100%|only 99/.test(l.says(v)), `${l.id} ${JSON.stringify(v)}: ${l.says(v)}`);
  }
  { const [, few] = at("common-ion", { K_sp: 1e-9, C_X: 400 }); assert.equal(count(few, "pp-b pp-full"), 2); assert.match(few, />1 of M, 40 of X</); assert.match(at("common-ion", { K_sp: 6.3e-9, C_X: 80 })[0], /nearly as much/); }
  for (const M of [28.8, 29, 29.05, 29.2, 29.3]) { const [s, d] = at("balloon", { M }); assert.equal(/floats/.test(d), /next to nothing/.test(s)); assert.equal(/sinks/.test(d), /sinks/.test(s)); }
  assert.match(at("boil-lower", { P_2: 101.5 })[0], /0\.2 kPa above/); assert.match(at("boil-lower", { P_2: 101.2 })[0], /0\.1 kPa below/); assert.match(at("boil-lower", { P_2: 101.3 })[0], /nothing has changed/);
  assert.match(at("tug", { T: 370 })[0], /does not run by itself, but.*370\.5 K/); assert.match(at("tug", { T: 371 })[0], /^This can run/); assert.match(at("tug", { T: 375, Delta_H: 1.85, Delta_S: 5 })[0], /^This can run/);
  assert.match(at("pairs-apart", { Delta_H_std: 1, T_2: 300 })[0], /nearly the same/); assert.match(at("two-levels", { T: 600, Delta_E: 15 })[0], /However hot/);
  assert.match(at("slow-tail", { t: 0.1, k: 0.05, A_0: 0.2 })[0], /^0\.1% of A is gone, and the reaction is 0\.2% slower/); assert.match(at("equal-shares", { t: 20, k: 0.3 })[1], /fewer than 1 of 80 left/);
  assert.match(at("nernst", { Q: 1 })[0], /^At Q = 1 the voltage is the standard one/); assert.match(at("both-ways", { t: 8.4, k_1: 0.5, k_r: 0.05 })[0], /99% of the way/);
  assert.match(at("leaks", { M_A: 44, M_B: 44.3 })[0], /nearly the same/); assert.match(at("ten-degrees", { T_1: 300, T_2: 300.02 })[0], /almost equally fast/);
  assert.ok(200 * Math.exp(-110e3 / (ch.K.R * 600)) < 0.5); // the high hill: not one dot in 200
  { const n = (v: Values): number => count(at("osmosis", v)[1], "pp-b pp-full") / (ch.pushedUp({ T: 293, ...v }) * 1.88 + 22); near(n({ M: 0.3 }) / n({ M: 0.1 }), 3, 0.05); near(n({ M: 0.3, T: 320 }), n({ M: 0.3, T: 280 }), 0.05); }
  assert.match(at("weak-acid", { C_0: 0.1, K_a: 1e-4 })[0], /quarter of the room, so each litre would hold twice as many/); assert.match(at("weak-acid", { C_0: 0.4, K_a: 1e-4 })[0], /four times the room, so each litre would hold half as many/);
  for (const [r, theta] of [[0.125, 0], [0.125, 140]]) { const h = ch.climbs({ ...startOf(L("narrow-tube")), r, theta, T: 75 }); assert.ok(h < 124 && h > -100); } // on the scale
  for (const [A_0, k] of [[0.4, 0.06], [1, 0.02]]) { const all = 2 * ch.halfLife(0, { A_0, k }); assert.ok(all > 6 && all < 50 + 1e-9); } // every band can be seen
  { const e = (id: string): Values => startOf(L(id)); near(ch.meets({ ...e("meet"), C_A: 1, C_B: 1 }), 4 * ch.meets({ ...e("meet"), C_A: 0.5, C_B: 0.5 })); }
});
