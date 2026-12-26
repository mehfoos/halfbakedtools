// The adjustable drawings of optics.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Values } from "./live/core.ts";
import * as op from "./live/optics.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(op.OPTICS, id, i);
const deg = (x: number): number => (x * Math.PI) / 180;
checkSet(op.OPTICS);

test("the answers to the questions about light at a surface are true", () => {
  const n = (id: string, i: number): [number, number] => { const [a, b] = g(id, i), l = op.OPTICS.find((x) => x.id === id)!; return [l.finds[l.entries[0]](a), l.finds[l.entries[0]](b)]; };
  const both = (id: string, i: number, a: number, b: number, rel = 0.01): void => { const [x, y] = n(id, i); near(x, a, rel); near(y, b, rel); };
  near(100 / g("race", 0)[1].n, 75, 0.001); both("race", 1, 225000, 124000, 0.001); near(1 / 2.419, 0.41, 0.01);
  both("slab", 0, 650, 488, 0.002); both("slab", 1, 480, 240);
  { const [a, b] = g("bounce", 0); near(2 * a.theta_i, 60); near(2 * b.theta_i, 80); near(180 - 2 * g("bounce", 1)[1].theta_i, 30); }
  both("trapped", 0, 48.6, 24.4, 0.002); both("trapped", 1, 41, 61); assert.ok(Number.isNaN(n("trapped", 2)[1])); near(1.52 / 1.333, 1.14, 0.001);
  near(op.passed(g("malus", 0)[1]), 0.75); near(op.passed(g("malus", 1)[1]), 0.25); near(op.passed(g("malus", 2)[1]), 0.5); near(Math.cos(deg(45)), 0.71, 0.01);
  both("brewster", 0, 56.7, 33.3, 0.002); near(n("brewster", 0)[0] + n("brewster", 0)[1], 90); both("brewster", 1, 56.7, 53.1, 0.002); near(op.glare(g("brewster", 1)[0]), 0.16, 0.03); near(op.glare(g("brewster", 1)[1]), 0.08, 0.03);
  both("pulse", 0, -0.206, 0.206, 0.003); { const [r, t] = op.split(g("pulse", 1)[1]); near(t, 1.21, 0.004); near(r * r, 0.043, 0.01); near((1 / 1.52) * t * t, 0.957, 0.001); }
  near(op.split(g("pulse", 2)[1])[0] ** 2, 0.0043, 0.01);
  both("fibre", 0, 17.5, 35.7, 0.002); near((1.6 ** 2 - 1.49 ** 2) / (1.52 ** 2 - 1.49 ** 2), 3.8, 0.03); both("fibre", 1, 17.5, 13, 0.003); assert.ok(Number.isNaN(n("fibre", 2)[1])); near(op.aperture(g("fibre", 2)[1]), 1.14, 0.01);
  both("fibre-na", 0, 0.3, 0.43); near(n("fibre-na", 0)[1] / n("fibre-na", 0)[0], 1.42, 0.005); both("fibre-na", 1, 0.67, 0.69);
  near(op.turns(g("plate", 0)[1]), 0.25); near(op.turns(g("plate", 1)[1]), 0.5); near(op.turns(g("plate", 2)[0]), 1); near(op.turns(g("plate", 2)[1]), 4 / 3);
});

test("the answers to the questions about mirrors and lenses are true", () => {
  near(op.crosses(80, 1e-6), 40); near(op.crosses(40, 1e-6), 20); near(op.crosses(-60, 1e-6), -30);
  { const b = op.mirrored(g("mirror", 0)[1]); assert.ok(b.d < 0); near(b.m, 2.4); const q = op.mirrored(g("mirror", 1)[1]); near(q.d, 24); near(q.m, -1); const [u, v] = g("mirror", 2).map(op.mirrored); near(u.d, -5.5, 0.01); near(v.d, -10); }
  { const [a, b] = g("enlarge", 0); near(op.enlarged(b), -0.5); near(op.enlarged(a), -1); near(op.enlarged(g("enlarge", 1)[0]), -2); near(op.enlarged(g("enlarge", 1)[1]), 2); }
  near(op.enlarged(g("enlarge-mirror", 0)[1]), 1); assert.equal(op.needs(g("enlarge-mirror", 0)[1]), Infinity); near(ratio(op.enlarged, g("enlarge-mirror", 1)), 0.5);
  { const [a, b] = g("depth", 0); near(a.h_o - op.seen(a), 10, 0.002); near(b.h_o - op.seen(b), 20, 0.002); near(op.seen(g("depth", 1)[1]), 33, 0.005); near(op.seen(g("depth", 2)[1]), 107, 0.005); }
  { const [a, b] = g("grind", 0); near(op.ground(a), 14, 0.04); near(op.ground(b), 53, 0.01); near(op.ground(b) / op.ground(a), 3.7, 0.005); assert.equal(op.ground(g("grind", 1)[1]), Infinity); near(op.ground(g("grind", 2)[1]), -71, 0.005); }
  { const [a, b] = g("magnifier", 0); near(op.magnified(a)[1], 2.5); near(op.magnified(b)[1], 5); near(op.magnified(a)[0], 3.5); near(op.magnified(b)[0], 6); const [c, d] = g("magnifier", 1); near(op.magnified(c)[1], 5); near(op.magnified(d)[1], 10); near(op.magnified(c)[1] / c.d_near, op.magnified(d)[1] / d.d_near); }
  { const [a, b] = g("telescope", 0); near(op.telescoped(a), -6); near(op.telescoped(b), -12); const [c, d] = g("telescope", 1); near(op.telescoped(d), -op.telescoped(c)); assert.ok(op.telescoped(d) > 0); near(c.f_eye - d.f_eye, 10); }
});

test("the answers to the questions about interference and beams are true", () => {
  const q = (v: Values): number => v.Delta_l / v.lambda;
  near(q(g("step", 0)[1]), 2); near(q(g("step", 1)[1]), 2.5); near(q(g("step", 2)[0]), 2.5); near(q(g("step", 2)[1]), 3);
  near(op.ahead(g("direction", 0)[1]), 0.5, 0.005); { const [a, b] = g("direction", 1); assert.deepEqual([a, b].map((v) => [op.linesUpTo(v.d, v.lambda), Math.floor((v.d * 1000) / v.lambda)]), [[16, 16], [8, 8]]); }
  near(op.shine(g("film", 0)[0]), 1, 1e-3); assert.ok(op.shine(g("film", 0)[1]) < 0.01); assert.ok(op.shine(g("film", 1)[1]) < 0.001); near(op.twice(g("film", 1)[0]), 0.5, 0.01); near(op.shine(g("film", 2)[1]), 0.97, 0.005); assert.ok(Math.abs(op.twice(g("film", 2)[1]) - 1.5) < 0.07);
  near(op.fringes(g("michelson", 0)[1]), 1); near(op.fringes(g("michelson", 1)[1]), 1.5, 0.01); near(630 / 4, 160, 0.02);
  const first = (v: Values): number => Math.asin(v.lambda / v.a / 1000) / deg(1);
  { const [a, b] = g("slit", 0); near(first(a), 8, 0.02); near(first(b), 33, 0.02); assert.ok(Number.isNaN(first(g("slit", 1)[1]))); near(550 / 500, 1.1); const [c, d] = g("slit", 2); near(first(c), 13, 0.01); near(first(d), 19, 0.01); }
  { const [a, b] = g("slit-light", 1), s = (v: Values): number => op.sinc(Math.PI * op.edges(v)); near(op.edges(a), 0.5, 0.01); near(s(a) ** 2, 0.41, 0.012); near(s(a), 0.64, 0.01); near(s(b) ** 2, 0.047, 0.01); for (const theta of [22, 24.5]) assert.ok(s({ ...b, theta }) ** 2 < s(b) ** 2); }
  { const [a, b] = g("grating", 0); near(op.order(a), 16, 0.01); near(op.order(b), 33, 0.02); assert.ok(Number.isNaN(op.order(g("grating", 1)[1]))); const [c, d] = g("grating", 2); near(op.order(c), 13, 0.01); near(op.order(d), 19, 0.01); }
  near(ratio(op.limit, g("stars", 0)), 1 / 3); assert.ok(op.limit(g("stars", 0)[0]) > 0.5 && op.limit(g("stars", 0)[1]) < 0.5); near(op.limit(g("stars", 1)[0]), 0.7, 0.01); near(op.limit(g("stars", 1)[1]), 0.4, 0.01); near(op.limit(g("stars", 2)[0]), 0.58, 0.01); near(op.limit(g("stars", 2)[1]), 0.058, 0.01);
  assert.ok(op.airy(3.8317) < 1e-4); near(op.airy(5.136), 0.0175, 0.01); // the first dark ring and the ring after it
  { const [a, b] = g("crystal", 0); near(op.bragg(a), 11, 0.02); near(op.bragg(b), 22, 0.01); assert.ok(Number.isNaN(op.bragg(g("crystal", 1)[1]))); assert.ok(op.bragg(g("crystal", 1)[0]) > 0); const [c, d] = g("crystal", 2); near(op.bragg(c), 22, 0.01); near(op.bragg(d), 49, 0.01); }
  { const [a, b] = g("clear-lines", 0); near(op.clear(a), 1); near(op.clear(b), 0.8); const [, d] = g("clear-lines", 1), [hi, lo] = op.extremes(d); near(op.clear(d), 0.2, 0.02); near(lo, 8.1); near(hi, 12.1); }
  { const [, b] = g("two-beams", 0); near(op.overlap(b), 20); assert.ok(op.overlap(g("two-beams", 1)[1]) < 1e-9); const [c, d] = g("two-beams", 2); near(op.overlap(c), op.overlap(d)); }
  { const [a, b] = g("in-step", 0); near(op.inStep(a.Delta_nu), 20); near(op.inStep(b.Delta_nu), 10); const w = op.inStep(g("in-step", 1)[1].Delta_nu); near(w, 3.3, 0.02); assert.ok(w * 0.55 < 2); }
  { const f = op.OPTICS.find((l) => l.id === "in-step-length")!.finds["coherence-length"], [, b] = g("in-step-length", 0), [c, d] = g("in-step-length", 1); near(f(b), 8, 0.01); near(f(c), 12, 0.01); near(f(d), 3, 0.01); }
  near(ratio(op.spreads, g("laser", 0)), 2); near(ratio((v) => op.radius(v, 1e6), g("laser", 0)), 2, 1e-4); near(op.spreads(g("laser", 1)[0]), 0.99, 0.01); near(op.spreads(g("laser", 1)[1]), 0.62, 0.01); near(Math.exp(-2), 0.14, 0.04);
  { const [a, b] = g("resonator", 0); near(op.stable(a), 0.25); near(op.stable(b), 1.5625); const [c, d] = g("resonator", 1); near(op.stable(c), 0.0625); near(op.stable(d), -0.125); assert.ok(op.stable({ ...d, R_1: -40 }) > 0); const [e, f] = g("resonator", 2); assert.ok(op.stable(e) > 1); near(op.stable(f), 0.56); }
});

const live = (id: string) => op.OPTICS.find((l) => l.id === id)!;
const says = (id: string, v: Values): string => live(id).says({ ...Object.fromEntries(live(id).controls.map((c) => [c.s, c.start])), ...v });

test("the sentences hold at the limits and between the steps of the sliders", () => {
  assert.deepEqual([100, 99.97, 99, 0.004, 0].map((p) => op.share(p)), ["100%", "nearly 100%", "99%", "less than 0.1%", "0%"]);
  // a line at exactly 90 degrees reaches no screen
  assert.deepEqual([op.linesUpTo(2, 500), op.linesUpTo(1, 500), op.linesUpTo(2, 550), op.linesUpTo(1, 700)], [3, 1, 3, 1]);
  assert.match(says("grating", { d: 1, lambda: 500, m: 2 }), /has 1 bright line .* at 90°, along the grating/); assert.match(says("grating", { d: 1, lambda: 550, m: 2 }), /sine above 1/);
  // a slit narrower than the wavelength never has a dark direction
  for (const id of ["slit", "slit-light"]) for (let theta = 79; theta <= 80; theta += 0.05) { const t = says(id, { a: 0.5, lambda: 501, theta }); assert.match(t, /no dark direction/); assert.doesNotMatch(t, /cancels|is dark/); }
  assert.match(says("slit-light", { a: 2, lambda: 500, theta: Math.asin(0.25) * (180 / Math.PI) }), /direction is dark/);
  assert.match(says("film", { t: 0, lambda: 650 }), /looks black/); assert.match(says("film", { t: 250, lambda: 500, n: 1.5 }), /1\.5 wavelengths long, .* arrive in step/);
  assert.match(says("mirror", { d_o: 24, f: 12 }), /just as tall as the object/); assert.match(says("mirror", { d_o: 24.02, f: 12 }), /about as tall as the object/);
  assert.match(says("step", { Delta_l: 1206, lambda: 600 }), /very nearly in step/); assert.match(says("step", { Delta_l: 1200, lambda: 600 }), /arrive in step/);
  assert.match(says("depth", { h_o: 20, n_1: 1.000293, n_2: 1 }), /nearer to the surface/);
  for (const l of op.OPTICS) for (const c of l.controls) for (let i = 0; i <= 400; i++) { const x = c.min + ((c.max - c.min) * i) / 400; if (c.whole ? x % 1 : c.gap && Math.abs(x) < c.gap) continue; const t = says(l.id, { [c.s]: x }); assert.doesNotMatch(t, /(^|[^\d.])1 (times|wavelengths)/, l.id); }
});

test("lengths beside each other are on one scale", () => {
  // the slab of 1400 nm is 140 wide, and the bar for 600 nm is 60 long
  const s = live("slab").draw({ n: 1.5, lambda: 600 }, 0); assert.match(s, /x1="110" y1="148" x2="170"/); assert.match(s, /x1="110" y1="176" x2="150"/);
  // the bar of the aperture is as long as its scale says, and in air the aperture is the sine of the angle
  const v = { n_f: 1.52, n_c: 1.49 }, f = live("fibre-na").draw(v, 0), w = Number(/<rect x="140" y="200" width="([\d.]+)"/.exec(f)![1]); near(w / 150, op.aperture(v), 0.002);
  near(Math.sin(deg(op.accepted({ ...v, n_0: 1 }))), op.aperture(v)); near(op.aperture(v), 0.3, 0.005);
});
