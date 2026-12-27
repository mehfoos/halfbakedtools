// The adjustable drawings of heat transfer, medical imaging, analytical mechanics and chaos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, byId } from "./records.ts";
import { startOf, type Values } from "./live/core.ts";
import * as tr from "./live/transfer.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(tr.TRANSFER, id, i);
/** Both answers of a question against the numbers that its text gives, within half of the last figure. */
const both = (f: (v: Values) => number, id: string, i: number, a: number, b: number, tol: number): void => { const [p, q] = g(id, i).map(f); assert.ok(Math.abs(p - a) <= tol && Math.abs(q - b) <= tol, `${id} ${i}: ${p} ${q}`); };
checkSet(tr.TRANSFER);

test("the constants are those of the records", () => { const C = byId(CONSTANTS); for (const c of ["sigma", "h", "k_B"] as const) assert.equal(tr.K[c], C[c].value); });

test("the answers to the questions about heat transfer are true", () => {
  both(tr.pipeLoss, "wrap-pipe", 0, 19, 12, 0.05); near(ratio(tr.pipeLoss, g("wrap-pipe", 0)), 0.63, 0.005); near(ratio(tr.pipeLoss, g("wrap-pipe", 1)), 1);
  { const [a] = g("weakest-link", 0), R = tr.threeR(a); near(R[1] * tr.overall(a), 0.03, 0.03); }
  near(ratio(tr.overall, g("weakest-link", 0)), 0.97, 0.002); near(ratio(tr.overall, g("weakest-link", 1)), 1.09, 0.004); near(ratio(tr.overall, g("weakest-link", 2)), 1.68, 0.003);
  const Q = (v: Values): number => tr.finned(v).Q;
  near(ratio(Q, g("long-fin", 0)), 1.12, 0.004); near(390 / 80, 4.9, 0.01); near(ratio(Q, g("long-fin", 1)), 1.9, 0.01); near(ratio(Q, g("long-fin", 2)), 1.53, 0.004);
  { const [a, b] = g("long-fin", 0); near((tr.finT(b, a.L) - b.T_inf) / (b.T_0 - b.T_inf), 0.25, 0.03); }
  both(tr.between, "silver-walls", 0, 556, 14, 0.5); near(ratio(tr.between, g("silver-walls", 0)), 1 / 40, 0.03); both(tr.between, "silver-walls", 1, 14, 6.9, 0.5); near(tr.between(g("silver-walls", 1)[1]), 6.9, 0.005); near(ratio(tr.between, g("silver-walls", 2)), 1);
});

test("the answers to the questions about cooling, ultrasound and shields are true", () => {
  for (const V of [50, 100, 200]) for (const A of [210, 333, 600]) { const [a, b] = tr.plateOf({ V, A }); near(a * a * b, V); near(2 * a * a + 4 * a * b, A, 1e-6); assert.ok(b <= a + 1e-6); }
  both((v) => tr.cooled(v), "iron-plate", 0, 53, 36, 0.5); near(ratio(tr.slow, g("iron-plate", 0)), 0.5); near(ratio(tr.slow, g("iron-plate", 2)), 2);
  { const [a, b] = g("iron-plate", 1).map((v) => tr.cooled(v) - v.T_inf); near(a / 40, 0.5, 0.02); near(b / 80, 0.5, 0.02); near(a, 20, 0.025); near(b, 39, 0.012); }
  both(tr.echoed, "ultrasound-gel", 0, 0.29, 0.29, 0.005); near(ratio(tr.echoed, g("ultrasound-gel", 0)), 1); near(tr.echoed(g("ultrasound-gel", 1)[1]), 0.999, 0.0005); near(tr.echoed(g("ultrasound-gel", 2)[1]), 0.014, 0.01);
  near((1500 * 100) / 1000, 150); near(tr.deep(g("echo-depth", 0)[1]), 75); both(tr.deep, "echo-depth", 1, 126, 114, 0.5);
  { const [a, b] = g("two-echoes", 0); assert.ok(tr.finest(a) > tr.GAP && tr.finest(b) < tr.GAP); both(tr.finest, "two-echoes", 0, 0.38, 0.19, 0.0051); both(tr.finest, "two-echoes", 1, 0.28, 0.32, 1e-9); }
  { const part = (v: Values): number => tr.passed(v) / v.I_0, [a, b] = g("shield", 0); near(part(a), 0.5, 0.01); near(part(b), 0.25, 0.02); near(ratio(tr.passed, g("shield", 1)), 1, 0.01); }
});

test("the answers to the questions about nuclei in a scanner are true", () => {
  both(tr.larmorF, "turning-nuclei", 0, 64, 128, 0.5); both(tr.larmorF, "turning-nuclei", 1, 128, 32, 0.5); near(ratio(tr.larmorF, g("turning-nuclei", 1)), 0.25, 0.001);
  near(tr.surplus(g("few-nuclei", 0)[1]) * 1e6, 10, 0.02); near(ratio(tr.surplus, g("few-nuclei", 1)), 2);
  both(tr.flipped, "flip", 0, 61, 61, 0.5); both(tr.flipped, "flip", 1, 90, 180, 0.5); assert.ok(Math.abs(Math.sin((tr.flipped(g("flip", 1)[1]) * Math.PI) / 180)) < 0.01);
  { const [a, b] = g("dark-tissue", 0); assert.equal(tr.risen(a), -a.C); assert.ok(Math.abs(tr.risen(b)) < 0.002 * b.C); const c = g("dark-tissue", 1)[1]; near(tr.risen(c) / c.C, 0.5, 0.002); near(c.T_1 * Math.LN2, 277, 0.002); }
  { const S = (v: Values): number => tr.signal(v), [a, b] = g("small-pulses", 0); near(S(b) / S(a), 2.1, 0.02); near(tr.ready(a), 0.12, 0.03); assert.ok(tr.ready(b) > 0.5); near(tr.ernst(b), 28, 0.01); near(tr.ernst(g("small-pulses", 1)[1]), 62, 0.01); for (const q of [-1, 1]) assert.ok(tr.signal(b, tr.ernst(b) + q) < tr.signal(b, tr.ernst(b))); }
  both(tr.ernst, "best-angle", 0, 53, 28, 0.5); both(tr.ernst, "best-angle", 1, 48, 48, 0.5); { const [a, b] = g("best-angle", 1).map((v) => tr.signal({ M_0: 10, theta: 0, ...v }, tr.ernst(v))); near(a, b); }
  both(tr.offset, "place-by-frequency", 0, 0, 0, 1e-12); both(tr.offset, "place-by-frequency", 1, 85, -85, 0.5);
});

test("the answers to the questions about motion are true", () => {
  near(ratio(tr.tug, g("two-on-a-rope", 0)), 1); both(tr.tug, "two-on-a-rope", 1, 3.27, 1.96, 0.005); near(tr.tug(g("two-on-a-rope", 2)[1]) / 9.8, 0.05, 0.06);
  const t = (v: Values): number => tr.slides(v)[0];
  for (const v of g("quickest-slide", 0)) { const [a, b, c] = tr.slides(v); near(b / a, 1.19, 0.005); assert.ok(a < c && c < b); }
  near(ratio(t, g("quickest-slide", 1)), 2); for (const i of [0, 1, 2]) near(ratio((v) => tr.slides(v)[i], g("quickest-slide", 2)), 2.46, 0.001);
  { // the time along the straight slope and along the cycloid, added up in small steps from the speed that the drop gives
    const v = { a: 1, g: 9.8 }, sum = (x: (u: number) => number, y: (u: number) => number): number => { let s = 0; for (let i = 0; i < 20000; i++) { const p = (i / 20000) ** 2, q = ((i + 1) / 20000) ** 2; s += (2 * Math.hypot(x(q) - x(p), y(q) - y(p))) / (Math.sqrt(2 * 9.8 * y(p)) + Math.sqrt(2 * 9.8 * y(q))); } return s; };
    near(sum((u) => Math.PI * u, (u) => 2 * u), tr.slides(v)[1], 1e-3); near(sum((u) => Math.PI * u - Math.sin(Math.PI * u), (u) => 2 * Math.sin((Math.PI * u) / 2) ** 2), tr.slides(v)[0], 1e-3);
  }
  const push = (v: Values): number => { const [a, b] = tr.inward(v); return (a - b) / (v.m * v.g); };
  near(tr.LEAVES, 48.2, 0.001); near(push(g("off-the-dome", 0)[1]), 0.12, 0.02); near(Math.cos(Math.PI / 4), 0.71, 0.005); for (const i of [1, 2]) near(ratio(push, g("off-the-dome", i)), 1); assert.ok(push({ theta: tr.LEAVES, m: 1, g: 9.8 }) < 1e-9);
  const spare = (v: Values): number => tr.pendulumH(v) - v.m * v.g * v.l, [a, b] = g("over-the-top", 0), [, c] = g("over-the-top", 1);
  assert.ok(spare(a) < 0 && spare(b) > 0 && spare(c) < 0); near((Math.acos(-tr.pendulumH(c) / (c.m * c.g * c.l)) * 180) / Math.PI, 104, 0.005); assert.ok((Math.acos(-tr.pendulumH(a) / 9.8) * 180) / Math.PI > 146.5 && (Math.acos(-tr.pendulumH(a) / 9.8) * 180) / Math.PI < 147.5);
  for (const v of [a, b, c]) for (const s of [0.3, 2, 9.9]) { const [q, p] = tr.swing(v, s); near(tr.pendulumH({ ...v, theta: (q * 180) / Math.PI, p_theta: p }), tr.pendulumH(v), 1e-5); }
  assert.ok(Math.max(...Array.from({ length: 80 }, (_, i) => Math.abs(tr.swing(c, i / 20)[0]))) < (104.5 * Math.PI) / 180 && tr.swing(b, 9.9)[0] > 2 * Math.PI);
  both(tr.wider, "shorten-string", 0, 5, 8.4, 0.05); near(ratio(tr.wider, g("shorten-string", 0)), 1.68, 0.002); near(ratio(tr.wider, g("shorten-string", 1)), 2.83, 0.001);
  both((v) => 200 * v.L_2 * Math.sin((tr.wider(v) * Math.PI) / 180), "shorten-string", 1, 35, 24, 0.5);
});

test("the answers to the questions about chaos are true", () => {
  const late = (v: Values): number[] => tr.steps(v, 2000).slice(-2).sort();
  { const [a, b] = g("put-it-back", 0); near(late(a)[0], late(a)[1], 1e-6); near(late(b)[0], 0.48, 0.005); near(late(b)[1], 0.82, 0.005); near(tr.next(b, late(b)[1]), late(b)[0], 1e-6); }
  { const [a, b] = g("put-it-back", 1).map((v) => tr.steps(v, 60)), d = a.map((x, i) => Math.abs(x - b[i])), first = d.findIndex((x) => x > 0.1); assert.ok(first === 8 || first === 9, String(first)); assert.ok(Math.max(...d.slice(first)) > 0.5); }
  { const [a, b] = g("put-it-back", 2); near(late(a)[0], 0.5, 1e-6); near(late(b)[0], 0.5, 1e-6); near(tr.next(a), 0.18); near(tr.next(b), 0.18); }
  for (const r of [3.45, 3.5, 3.56]) { const s = tr.steps({ r, x: 0.2 }, 60000).slice(-64); assert.ok(Math.abs(s[63] - s[61]) > 1e-4 && [4, 8, 16, 32].some((k) => Math.abs(s[63] - s[63 - k]) < 1e-5), String(r)); }
  { const [a, b] = g("resting-place", 0), [c, d] = g("resting-place", 1); near(tr.drifted(a, 8), Math.sqrt(0.6), 1e-3); assert.equal(tr.drifted(b, 20), -3); near(tr.drifted(c, 12), Math.sqrt(0.6), 1e-3); assert.equal(tr.drifted(d, 12), -3); near(Math.sqrt(0.6), 0.77, 0.01); }
  { const size = (v: Values, t: number): number => Math.hypot(...tr.carried([1, 0], v, t)), [a, b] = g("four-ways", 0), [, c] = g("four-ways", 1), [, d] = g("four-ways", 2); assert.ok(size(a, 6) < 0.3 && size(b, 6) > 3); near(tr.rates(c)[1], 0.62, 0.005); near(tr.rates(c)[0], -1.62, 0.002); assert.ok(size(c, 6) > 3); assert.ok(tr.rates(d)[1] < 0 && d.tr ** 2 > 4 * d.det && Number.isNaN(tr.rates(a)[0])); near(tr.carried([1, 0], { tr: 0, det: 1 }, 2)[0], Math.cos(2), 1e-6); }
  { const e = (v: Values): number => tr.wideT(v) / tr.smallT(v) - 1; near(ratio(e, g("wide-swing", 0)), 4); both(e, "wide-swing", 0, 0.008, 0.03, 0.0006); const x = e(g("wide-swing", 1)[1]); near(x, 0.017, 0.01); near(3600 - 3600 / (1 + x), 60, 0.03); }
  { // the true period of a pendulum from 90 degrees, from its motion: about 2% above the formula
    const v = { p_theta: 0, theta: 90, m: 1, l: 1, g: 9.8 }; let t = 0; while (tr.swing(v, t)[0] > 0) t += 0.001; near((4 * t) / tr.wideT({ l: 1, g: 9.8, theta_i: 90 }), 1.02, 0.004);
  }
  { const sum = (v: Values): number => tr.pulls(v)[0] + tr.pulls(v)[1], [a, b] = g("fall-in-step", 0), [, c] = g("fall-in-step", 1); near(sum(a), 1); assert.ok(Math.abs(sum(b)) < 1e-9 && Math.abs(sum(c)) < 1e-9); assert.ok([60, 80, 100, 130].every((q) => tr.pulls({ ...a, theta_2: q })[0] < tr.pulls(a)[0])); }
});

const live = (id: string) => tr.TRANSFER.find((l) => l.id === id)!;
const says = (id: string, v: Values = {}): string => live(id).says({ ...startOf(live(id)), ...v });
const upTo = (a: number, b: number, k: number): number[] => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
const num = (s: string, re: RegExp): number => Number(re.exec(s)![1].replace("\u2212", "-"));

test("the sentences about heat are true between the steps too", () => {
  for (const r_o of upTo(3, 12, 90)) for (const r_i of [1, 1.55, 2]) if (r_o - r_i > 1.001) { const s = says("wrap-pipe", { r_o, r_i }); assert.equal(s.includes("outermost"), r_o - r_i >= 2 - 1e-9, s); }
  const same = { h_1: 20, h_2: 20, Delta_r: 10, k: 0.2 };
  assert.match(says("weakest-link", same), /^All three parts/); assert.match(says("weakest-link", { ...same, k: 1 }), /^Two parts/); assert.match(says("weakest-link", { ...same, h_1: 19.9 }), /^The film on the warm side/);
  for (const k of [20, 80, 390]) for (const L of upTo(2, 30, 57)) {
    const v = { ...startOf(live("long-fin")), k, L }, { most, Q } = tr.finned(v), s = says("long-fin", v), m = /at most ([\d.]+)% more/.exec(s), n = /remove ([\d.]+) times/.exec(s);
    if (m) near(Number(m[1]) / 100, most / Q - 1, 0.06); else if (n) near(Number(n[1]), most / Q, 0.06); else assert.ok(most / Q < 1.001, s);
  }
});

test("the sentences about echoes and signals agree with their own numbers", () => {
  for (const f of upTo(1.5, 10, 170)) for (const v of upTo(1400, 1600, 80)) {
    const s = says("two-echoes", { f, v }), one = num(s, /at least ([\d.]+)/), late = num(s, /starts ([\d.]+)/);
    if (s.includes("run into")) assert.ok(one > late, s); else if (s.includes("over in time")) assert.ok(one < late, s); else near(one, late, 0.015);
  }
  assert.match(says("dark-tissue", { TI: 0 }), /555 ms/); assert.match(says("dark-tissue", { TI: 555, T_1: 400 }), /278 ms ago/);
  assert.match(says("ultrasound-gel", { Z_1: 1e6, Z_2: 1.0051e6 }), /1\.005 times/);
  { // the counts over the two bars differ by the number beside the dots; each is rounded from the true value
    const l = live("few-nuclei"); for (const B_0 of upTo(0.5, 7, 65)) for (const T of [100, 310]) { const s = l.draw({ ...startOf(l), B_0, T }, 0), h = num(s, />\+ ([\d.]+)</), all = num(s, /about ([\d.]+)/); const N = tr.surplus({ ...startOf(l), B_0, T }) * 1e6; near(h, N / 2, 0.0051); near(all, N, 0.0051); assert.equal(s.match(/r="4.2"/g)!.length, Math.round(tr.surplus({ ...startOf(l), B_0, T }) * 1e6)); }
  }
  for (const T_rf of upTo(0.2, 1.6, 140)) for (const b_1 of [2, 7, 12]) { const s = says("flip", { T_rf, b_1 }), a = tr.flipped({ gamma: 2.68e8, b_1, T_rf }); if (s.includes("up to 90")) assert.ok(a < 90, s); if (s.includes("goes past")) assert.ok(a > 90, s); }
});

test("the sentences about motion and chaos are true at every setting", () => {
  assert.match(says("off-the-dome", { theta: 0 }), /still at rest/);
  for (const theta of upTo(0.05, 48.1, 200)) { const s = says("off-the-dome", { theta }), [a, b] = tr.inward({ theta, m: 1, g: 9.8 }), share = (a - b) / 9.8; if (s.includes("nearly its whole")) assert.ok(share > 0.98); else assert.ok(!s.includes("at rest")); }
  { const l = live("resting-place"); for (const mu of upTo(-1, 1, 20)) for (const x of upTo(-1.2, 1.2, 24)) { const y = num(l.draw({ mu, x }, 0), /<circle cx="[-\d.]+" cy="([-\d.]+)" r="8" class="pp-b/); assert.ok(y > 8 && y < 152, `${mu} ${x} ${y}`); } }
  { const l = live("fall-in-step"), v = { ...startOf(l), K: 6, theta_2: -90, theta_3: -90, omega_1: 1 }; near(l.finds["kuramoto-model"](v), -3); assert.match(l.says(v), /backwards at 3 rad/); assert.doesNotMatch(l.says({ ...v, omega_1: 4 }), /backwards/); }
  { const l = live("four-ways"), text = (tr: number, det: number): string => l.draw({ tr, det }, 0); assert.match(text(-0.6, 1), /none; circles shrink at 0\.3</); assert.match(text(0, 1), /circles stay the same/); assert.match(text(-3, -1.7), /−3\.49 and 0\.487/); assert.match(l.says({ tr: 0, det: 0 }), /^Both growth rates are zero/); assert.deepEqual(tr.carried([1, 0], { tr: 0, det: 0 }, 3), [1, 0]); near(tr.carried([0, 1], { tr: 0, det: 0 }, 3)[0], 3); }
  { const l = live("two-on-a-rope"), end = Math.sqrt((2 * 0.65) / tr.tug({ m_1: 5, m_2: 4.95, g: 1.6 })); assert.ok(end > 9); assert.equal(l.draw({ m_1: 5, m_2: 4.95, g: 1.6 }, 19.2), l.draw({ m_1: 5, m_2: 4.95, g: 1.6 }, 0)); }
  assert.match(says("wide-swing", { theta_i: 5 }), /takes 0\.96 ms/);
  for (const r of [1.01, 2.99, 3]) near(tr.steps({ r, x: 0.5 }, 200000).at(-1)!, 1 - 1 / r, r === 3 ? 0.01 : 1e-3);
});

test("what an independent check put right stays right", () => {
  { const l = live("turning-nuclei"), [a, b] = g("turning-nuclei", 0), s = l.draw(b, 0.3, a); assert.match(s, />before: 63\.9 MHz</); assert.match(s, />128 MHz</); }
  { const at = (r: number, back: number): number => { const s = tr.steps({ r, x: 0.2 }, 5000); return Math.abs(s[5000] - s[5000 - back]); }; assert.ok(at(3.83, 3) < 1e-9 && at(3.83, 1) > 0.1); assert.match(says("put-it-back", { r: 3.83 }), /at 3\.83, for example, after every three steps/); }
  for (const TR of [50, 100, 430, 800]) for (const T_1 of [200, 790, 1500]) { // towards the best angle the signal grows all the way
    const v = { TR, T_1, M_0: 10 }, best = tr.ernst({ ...v, theta: 0 });
    for (const theta of upTo(1, 90, 89)) if (Math.abs(theta - best) >= 1) { assert.match(says("small-pulses", { ...v, theta }), theta > best ? /Smaller pulses, down to the best/ : /Larger pulses, up to the best/); assert.ok(tr.signal({ ...v, theta: theta + 0.5 * Math.sign(best - theta) }) > tr.signal({ ...v, theta })); }
  }
  assert.match(live("ultrasound-gel").draw(g("ultrasound-gel", 0)[0], 0), /bone \(lowest\)/);
  { // the three beads are apart on Earth in the picture before Play is pressed
    const l = live("quickest-slide"); for (const a of upTo(0.35, 1.5, 23)) for (const G of [9.8, 12]) { const c = [...l.draw({ a, g: G }, l.still!).matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="5"/g)].map((m) => [Number(m[1]), Number(m[2])]); assert.equal(c.length, 3); for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) assert.ok(Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) > 10, `${a} ${G} ${c}`); }
  }
});
