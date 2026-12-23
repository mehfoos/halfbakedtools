import assert from "node:assert/strict";
import { test } from "node:test";
import { ENTRIES } from "./records.ts";
import { PICTURES } from "./pictures/index.ts";
import { HIT, KEPLER, ORBITS, RACE, REACH, planet, thrown } from "./pictures/mechanics.ts";
import * as el from "./pictures/electricity.ts";
import * as an from "./pictures/analytical.ts";
import * as re from "./pictures/reactions.ts";
import * as so from "./pictures/solutions.ts";
import * as st from "./pictures/statistical.ts";
import * as bo from "./pictures/body.ts";
import * as ne from "./pictures/nerves.ts";
import * as sp from "./pictures/space.ts";
import * as sa from "./pictures/stars.ts";
import * as pl from "./pictures/plasmas.ts";
import * as im from "./pictures/imaging.ts";
import * as gr from "./pictures/gravity.ts";
import * as fl from "./pictures/flow.ts";
import * as rn from "./pictures/random.ts";
import * as gw from "./pictures/guided.ts";
import * as bm from "./pictures/beams.ts";
import * as sl from "./pictures/solids.ts";
import * as flow from "./pictures/flow-heat.ts";
import * as fr from "./pictures/frames.ts";
import * as heat from "./pictures/heat.ts";
import * as str from "./pictures/structures.ts";
import * as mag from "./pictures/magnetism.ts";
import * as mod from "./pictures/modern.ts";
import * as opt from "./pictures/optics.ts";
import * as wav from "./pictures/waves.ts";
const { GLASS, bent } = opt;

const near = (a: number, b: number, tol = 1e-6): void => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const entry = (id: string) => ENTRIES.find((e) => e.id === id);

test("every drawing belongs to an entry, draws without gaps and has a text description", () => {
  for (const p of PICTURES) {
    for (const id of p.entries) assert.ok(entry(id), id);
    assert.ok(p.alt.length > 40 && p.caption.length > 40);
    assert.ok(!/_/.test(p.alt) && p.still <= (p.loop ?? 0), p.title);
    for (const t of p.loop ? [0, p.still, ...Array.from({ length: 24 }, (_, i) => (p.loop! * i) / 24)] : [0]) assert.ok(!/NaN|undefined|Infinity/.test(p.draw(t)), `${p.title} at ${t}`);
  }
});
test("the drawings follow their formulas", () => {
  for (const deg of [30, 45, 60]) {
    const [x, y] = thrown(deg, 1e6);
    assert.ok(Math.abs(x - REACH * Math.sin((2 * deg * Math.PI) / 180)) < 1e-9 && Math.abs(y) < 1e-9);
  }
  assert.ok(Math.abs(GLASS.n1 * Math.sin(GLASS.in) - GLASS.n2 * Math.sin(bent)) < 1e-12);
});
test("the mechanics drawings follow their formulas", () => {
  // collisions of 2m at speed v with m at rest: momentum, and kinetic energy where it is elastic
  near(3 * HIT.together, 2 * HIT.v);
  near(2 * HIT.first + HIT.second, 2 * HIT.v);
  near(2 * HIT.first ** 2 + HIT.second ** 2, 2 * HIT.v ** 2);
  // Kepler's third law for the two circles, and equal areas in equal times on the ellipse
  near((ORBITS.far / ORBITS.near) ** 3, 9);
  const sun = KEPLER.a * KEPLER.e, swept = (f: number) => { let s = 0; for (let i = 0; i < 400; i++) { const [a, b] = planet(f + i / 8000), [c, d] = planet(f + (i + 1) / 8000); s += ((a - sun) * d - (c - sun) * b) / 2; } return s; };
  near(swept(0) / swept(0.475), 1, 1e-3);
  assert.deepEqual(RACE.map((r) => r.c), [0.4, 0.5, 1]);
});
test("the drawings of waves and optics follow their formulas", () => {
  near(wav.ROD.bob, (2 / 3) * wav.ROD.rod); // a rod swinging about its end keeps time with a bob at two thirds of its length
  for (const x of wav.STRINGS) near(x.v ** 2 * x.mu, x.F);
  near(Math.sin(wav.JET.theta), wav.JET.v / wav.JET.vs);
  near(Math.sin(opt.EDGE), GLASS.n1 / GLASS.n2);
  near(Math.tan(opt.BREWSTER), GLASS.n2 / GLASS.n1);
  near(1 / opt.DISH.o + 1 / opt.DISH.i, 1 / opt.DISH.f);
  near(opt.ROUND.n1 / opt.ROUND.o + opt.ROUND.n2 / opt.ROUND.i, (opt.ROUND.n2 - opt.ROUND.n1) / opt.ROUND.R);
  near(opt.RIM / Math.PI, 1.22, 1e-3);
  near(opt.J1(opt.RIM), 0, 1e-4);
});
test("the drawings of heat follow their formulas", () => {
  near(heat.MIX.cold.mc * (heat.shared - heat.MIX.cold.T) + heat.MIX.hot.mc * (heat.shared - heat.MIX.hot.T), 0);
  near(heat.SPEEDS.mean / heat.SPEEDS.p, Math.sqrt(4 / Math.PI));
  near(heat.SPEEDS.rms / heat.SPEEDS.p, Math.sqrt(3 / 2));
  near(heat.ENGINE.h, heat.ENGINE.c + heat.ENGINE.w);
  near(heat.FRIDGE.h, heat.FRIDGE.c + heat.FRIDGE.w);
  const { V, gamma, Th, Tc } = heat.CARNOT;
  near((V[2] / V[1]) ** (gamma - 1), Th / Tc);
  near(V[1] / V[0], V[2] / V[3]);
  near(heat.saturated(20) / heat.saturated(30), 2338 / 4243);
});
test("the engineering drawings follow their formulas", () => {
  near(str.centreLoad(0.5), 1);
  near(str.evenLoad(0.5), 1);
  near(str.LENGTHS[1]!.y / str.LENGTHS[0]!.y, 2 ** 3);
  near(str.COLUMNS[0]!.P / str.COLUMNS[1]!.P, 4);
  near(str.RINGS.reduce((s, r) => s + r.J, 0), 1);
  near(str.STATE.first + str.STATE.second, str.STATE.x + str.STATE.y);
  near(str.onPlane(str.STATE.angle).n, str.STATE.first);
  near(str.onPlane(str.STATE.angle).t, 0);
  near(str.TUBE.J, 15 / 16);
  near(flow.velocityHead * (1 + flow.GRADE.fLD), flow.GRADE.H);
  near(flow.headOf(flow.critical), flow.critical / 2);
  near(flow.FLOW.deep + flow.headOf(flow.FLOW.deep), flow.FLOW.shallow + flow.headOf(flow.FLOW.shallow), 2e-3); // the same specific energy
  near(flow.taken, 2 / 3);
  near(flow.thrust(flow.JETS[0]!), flow.thrust(flow.JETS[1]!));
  near(flow.TURBINE.in + flow.TURBINE.heat, flow.TURBINE.shaft + flow.TURBINE.out);
  near(flow.effectiveness(1, 0.5), (1 - Math.exp(-0.5)) / (1 - 0.5 * Math.exp(-0.5)));
  near(flow.ottoEfficiency, 1 - 3 ** -0.4);
});
test("the drawings of electricity and magnetism follow their formulas", () => {
  near(el.ballField(1 - 1e-9), el.ballField(1 + 1e-9), 1e-6);
  near(el.KAPPA.induced, el.KAPPA.charges * (1 - 1 / el.KAPPA.k));
  near(el.SHARES[0] * 1, el.SHARES[1] * 2);
  near(el.SHARES[0] * 1, el.SHARES[2] * 3);
  near(el.charged(el.TAU, true), 1 - 1 / Math.E);
  for (const [x, y] of el.level(1)) near(el.pairV(x, y), 1, 1e-3);
  near(mag.CIRCLES.fast, 2 * mag.CIRCLES.slow);
  near(mag.SPEC.heavy, 2 * mag.SPEC.light);
  near(mag.walk(1, 1).sum, 1, 1e-2);
  near(mag.walk(2, 1).sum, 0, 1e-2);
  near(mag.answer(5, 1), 5);
});
test("the drawings of modern physics follow their formulas", () => {
  near(mod.gamma(mod.CLOCK.beta), mod.CLOCK.rest / mod.CLOCK.moving);
  near(mod.ADD.u, (mod.ADD.v + mod.ADD.w) / (1 + mod.ADD.v * mod.ADD.w));
  near(mod.seen.t ** 2 - mod.seen.x ** 2, mod.EVENT.t1 ** 2 - mod.EVENT.x1 ** 2);
  near((mod.HELIUM.parts - mod.HELIUM.whole) * 931.494, 28.3, 0.05); // MeV
  near((mod.FUSION.before - mod.FUSION.after) * 931.494, 17.6, 0.05); // MeV
  near(mod.left(mod.DECAY.half), mod.DECAY.start / 2);
});
test("the drawings of orbits, frames and coupled masses follow their formulas", () => {
  const { WELL, TOP } = fr, near1 = WELL.a * (1 - WELL.e), far = WELL.a * (1 + WELL.e);
  for (const r of [near1, far]) near(WELL.U(r) + WELL.turn(r), WELL.E); // the energy line meets the curve at the nearest and furthest distance
  near(fr.missBy(Math.PI / 2), 1);
  near(fr.topV(TOP.from), Math.cos(TOP.from));
  near(fr.eulerRate([0, 1, 0])[0] ** 2 + fr.eulerRate([0, 1, 0])[2] ** 2, 0);
  near(fr.MODES.fast / fr.MODES.slow, Math.sqrt(1 + 2 * fr.MODES.join));
  near(fr.BEATS.fast / fr.BEATS.slow, Math.sqrt(1 + 2 * fr.BEATS.join));
});
test("the drawings of analytical mechanics follow their formulas", () => {
  near(an.FLIGHT.T(0.3) + an.FLIGHT.U(0.3), 1);
  near(3 * Math.cos(an.LEAVE) - 2, 0);
  near(an.GROW, 2 ** (3 / 4));
  near(an.ATWOOD.share, 1 / 3);
  for (const w of [0, 1, 4]) near(an.CHARGE.state(w).mv + an.CHARGE.state(w).qA, an.CHARGE.d);
  for (const o of an.LOOPS) near(o.q * o.p, o.I);
});
test("the drawings of reactions follow their formulas", () => {
  re.LEFT.forEach((left, i) => re.HALVINGS[i].forEach((t, j) => near(left(t), 2 ** -(j + 1))));
  for (const { k, B, top } of re.CHAIN) near(B(Math.log(k) / (k - 1)), top); // the highest level of the middle substance
  near(re.SETTLE.Q(23, 20), re.SETTLE.K, 1e-6);
  for (const { X, M } of re.SALT) near(X * M, 1);
  near(re.FLAT.E(re.FLAT.Q(re.lastShare)), 0, 1e-6);
  near(re.BUFFER.pH(0), re.BUFFER.pKa);
});
test("the drawings of solutions and phases follow their formulas", () => {
  near(so.vdw(1, 1), 1); // the critical point in units of itself
  near(so.vdw(so.BOIL.T, so.BOIL.liquid), so.BOIL.P, 1e-3);
  near(so.vdw(so.BOIL.T, so.BOIL.vapour), so.BOIL.P, 1e-3);
  near(so.coexist(278.15), 872.3, 0.1);
  near(so.steam(so.boilsAt(so.HILL.denver)), so.HILL.denver);
  for (const { r, h } of so.TUBES) near(r * h, so.TUBES[0].r * so.TUBES[0].h);
  near(so.pull(so.settle), 0);
  for (const { T, pairs, single } of so.BROWN) near((pairs * (pairs + single)) / single ** 2 / so.vantHoff(T), 1, 0.04); // whole molecules
  assert.deepEqual(so.CELLS.map(so.inCell), [1, 2, 4]);
});
test("the drawings of energy levels follow their formulas", () => {
  assert.deepEqual(st.WAYS.map((w) => w.length), [1, 4, 6, 4, 1]);
  near(st.average(50) / 50, 1, 1e-3);
  near([...Array(400).keys()].reduce((sum, k) => sum + st.share(k, 3), 0), 1);
  near(st.einstein(50), 1, 1e-3);
  near(st.below(2) / st.below(1), 2);
  near(st.swing(100) / st.swing(10000), 10);
});
test("the drawings of the heart, the blood and breathing follow their formulas", () => {
  near(bo.BEAT.EDV - bo.BEAT.ESV, bo.BEAT.SV);
  near([...Array(4000).keys()].reduce((sum, i) => sum + bo.pulse((i + 0.5) / 4000), 0) / 4000, 1 / 3, 2e-3); // the mean lies one third of the way up
  near(bo.NARROW[1].Q, 0.5);
  near(bo.BRANCH.n * bo.BRANCH.A * bo.BRANCH.v2, bo.BRANCH.v1);
  near(bo.RENAL.RBF * (1 - bo.RENAL.Hct), bo.RENAL.RPF, 0.5);
  near(bo.RENAL.RPF * bo.RENAL.FF, bo.RENAL.GFR, 0.5);
  near(bo.SAC.in - bo.SAC.CO2 / bo.SAC.R, bo.SAC.O2);
  assert.deepEqual(bo.BUBBLES.map((b) => b.P), [4, 2, 2]);
  for (const { P, t } of bo.MEAL.rates) near((P * t) / 1000, bo.MEAL.kJ);
});
test("the drawings of nerves, cells and muscles follow their formulas", () => {
  near(ne.outMinusIn(5 / 140), 88, 0.5);
  near(ne.TWO_IONS.E(0), ne.THERMAL * Math.log(5 / 140));
  for (const r of ne.CLIMBS.runs.slice(1)) near(ne.CLIMBS.V(r, ne.CLIMBS.T(r)), ne.CLIMBS.threshold);
  near(ne.DONNAN.A.Na * ne.DONNAN.A.Cl, ne.DONNAN.B.Na * ne.DONNAN.B.Cl);
  near(ne.SWITCH.at(0.9, 1) / ne.SWITCH.at(0.1, 1), 81);
  near(ne.handed(1), 50);
  near(ne.ARM.F, 470.4);
  for (const { N, d, h0 } of ne.STOPS) near((N - 1) * d, h0); // the push above the weight, over d, undoes the fall
  for (const F of ne.HILL.loads) near((F + ne.HILL.a) * (ne.HILL.V(F) + 1), 1 + ne.HILL.a); // Hill's curve
  near(ne.HILL.V(1), 0);
});
test("the drawings of the senses and of medical imaging follow their formulas", () => {
  near(im.SIGHT.power(im.SIGHT.near) - 50, 14);
  near(im.CORNEA.power(1), 41.25);
  for (const { a, T } of im.WALLS) near(a + T, 1);
  near((im.PING.v * im.PING.back) / 2, im.PING.d);
  near(im.STAR.star, 100 / 3);
  near(im.INVERT.Mz(im.INVERT.nil(1), 1), 0);
  for (const { x, best } of im.ERNST) for (const off of [-0.05, 0.05]) assert.ok(im.gre(x, best) > im.gre(x, best + off));
  // With the field along z, dM/dt = γM × B turns the magnetisation clockwise as seen with the field pointing at you.
  assert.ok(im.turning(0.1, 4, 1)[1] < 0);
  near(im.surplus(1.5), 9.9, 0.05);
});
test("the drawings of spaceflight and planets follow their formulas", () => {
  const D = Math.PI / 180;
  near(sp.ENDS.rp * sp.ENDS.vp, sp.ENDS.ra * sp.ENDS.va); // the same angular momentum at both ends
  near(sp.eccentric(1, 0.6) - 0.6 * Math.sin(sp.eccentric(1, 0.6)), 1, 1e-6); // Kepler's equation
  near(1.6 * Math.sinh(sp.hyperbolic(1, 1.6)) - sp.hyperbolic(1, 1.6), 1, 1e-6);
  near(sp.GEO.ratio, 6.611, 1e-3);
  for (const { v, e } of sp.FAST) near(e, 1 + 0.2 * v * v);
  near(sp.SPARE, 0.458, 1e-3);
  near(sp.coast(1e9, sp.SPARE), sp.SPARE, 1e-6);
  near(sp.BURNS[1]!.burnt, 0.5);
  near(Math.cos(sp.LAUNCH.tilt[1]! * D), Math.cos(sp.LAUNCH.lat * D) * Math.sin(45 * D));
  near(1 / sp.LAPS.syn, 1 / sp.LAPS.Ti - 1 / sp.LAPS.Tf);
  near(sp.APSE[1]!.rate, 0);
  near(sp.lift(Math.PI / 2), 2);
  near(sp.lift(0), -1);
});
test("the drawings of starlight and stars follow their formulas", () => {
  near(sa.fainter(5), 0.01);
  for (const { d, mod } of sa.FAR) near(10 ** ((mod + 5) / 5), d);
  for (const { M, L, life } of sa.BURNERS) near(life, (10 * M) / L);
  near(sa.depth(sa.placeOf(1)), 1);
  near(sa.passed(0, 1), 1 - Math.exp(-1));
  near(sa.peak ** 3, (sa.PROTONS.EG * sa.PROTONS.kT ** 2) / 4);
  for (const off of [-0.5, 0.5]) assert.ok(sa.common(sa.peak) * sa.tunnel(sa.peak) > sa.common(sa.peak + off) * sa.tunnel(sa.peak + off));
  near(sa.laneEmden(3).edge, 6.897, 0.01);
  near(sa.laneEmden(1).edge, Math.PI, 0.01);
  near(sa.dwarf(2).M, 0.817, 0.002); // solar masses, for two mass units per electron
  near(sa.dwarf(2).R, 7068, 15); // km
  // Saha: the share x of ionised hydrogen obeys x/(1 − x) = (1/n_e)(2πm_e kT/h²)^(3/2) e^(−E/kT).
  const T = 9000, k = 1.380649e-23, x = sa.ionised(T, 1e19);
  near(Math.log(x / (1 - x)) / Math.log(((2 * Math.PI * 9.1093837e-31 * k * T) / 6.62607015e-34 ** 2) ** 1.5 * Math.exp((-13.6 * 1.602176634e-19) / (k * T)) / 1e19), 1, 0.01);
});
test("the drawings of gas clouds, galaxies and plasmas follow their formulas", () => {
  near(pl.SWING[1]!.w / pl.SWING[0]!.w, Math.sqrt(pl.SWING[1]!.n / pl.SWING[0]!.n));
  near((4 / 3) * Math.PI * pl.SPACING ** 3, 1);
  for (const { gas, field } of pl.SIDES) near(gas + field, 1);
  for (const { count, turn2 } of pl.RINGS) near(count * turn2, 3);
  for (const { l, w2 } of pl.RIPPLES) near(w2, 1 / l ** 2 - 1);
  near(pl.SQUEEZED, 4);
  near((pl.BUBBLES[0]!.r / pl.BUBBLES[1]!.r) ** 3 * pl.BUBBLES[0]!.d ** 2, pl.BUBBLES[1]!.d ** 2);
  near(pl.bandWidth(1000, 1) / pl.TRIP.start, 1.33, 0.01);
  near(pl.discRipple(1, 1), 0);
  near(pl.comoving(0.01), 0.01, 1e-4);
  // E up the page and B out of it: E × B points to the right, for both signs of the charge.
  for (const side of [1, -1]) assert.ok(pl.cycloid(100, 3, side)[0] > 0);
});
test("the drawings of black holes and strong gravity follow their formulas", () => {
  let steps = 0; // the ruler distance is the sum of the small steps dr/√(1 − 2/r)
  for (let i = 0; i < 4000; i++) steps += 2 / 4000 / gr.rate(3 + (2 * (i + 0.5)) / 4000);
  near(gr.ruler(5) - gr.ruler(3), steps, 1e-6);
  const arc = [...Array(4000).keys()].reduce((sum, i) => sum + Math.hypot(1 / 2000, gr.bowl(3 + (i + 1) / 2000) - gr.bowl(3 + i / 2000)), 0);
  near(arc, steps, 1e-6); // and the length along the drawn surface is the same
  for (const { r, turns } of gr.CLOCKS) near(gr.rate(r), turns / 4);
  near(gr.orbitRate(gr.ORBITER.r), gr.ORBITER.turns / 4);
  near(gr.TOWER.shift, 2.47e-15, 1e-17);
  near(gr.SHIFTS[2]!.z, 1 / Math.sqrt(1 - (2 * 6.6743e-11 * 1.4 * 1.98841e30) / (12000 * 299792458 ** 2)) - 1, 1e-4);
  near((gr.climb(3, 5 + 1e-5) - gr.climb(3, 5)) / 1e-5, 1 / (1 - 2 / 5), 1e-4);
  const slope = (f: (r: number) => number, r: number): number => 2e-5 / (f(r + 1e-5) - f(r - 1e-5));
  near(slope(gr.FALL.own, 2), -1, 1e-6); // the speed of light at the horizon, by the falling clock
  near(slope(gr.FALL.far, 5), -(1 - 2 / 5) * Math.sqrt(2 / 5), 1e-6);
  near(gr.FALL.own(0), (2 / (3 * Math.SQRT2)) * 8 ** 1.5);
  near(gr.dustRadius(0), 8);
  near(gr.dustRadius(gr.DUST.end), 0, 1e-6);
  near((gr.dustRadius(10.001) - gr.dustRadius(9.999)) / 0.002, -Math.sqrt(2 / gr.dustRadius(10) - 2 / 8), 1e-5);
});
test("the drawings of orbits and light near a mass follow their formulas", () => {
  const { p, e, l, E2 } = gr.VALLEY;
  for (const r of [p / (1 + e), p / (1 - e)]) near(gr.potential(r, l), E2); // the path turns where V meets the energy
  near(gr.apsis(p, e), 3 * Math.PI, 1e-6);
  near(gr.apsis(gr.ROSETTE.p, gr.ROSETTE.e), 2 * Math.PI + gr.ROSETTE.step, 1e-6);
  near((gr.apsis(1e5, 0.6) - 2 * Math.PI) / ((6 * Math.PI) / 1e5), 1, 1e-3); // weak gravity: 6πGM/(a(1 − e²)c²)
  for (const { l: spin, r } of gr.CIRCLES) for (const q of r) near((gr.potential(q + 1e-4, spin) - gr.potential(q - 1e-4, spin)) / 2e-4, 0, 1e-6);
  near(gr.CIRCLES[1]!.r[0]!, 6, 1e-3);
  near(gr.DISCS[1]!.share, 1 - Math.sqrt(8 / 9));
  assert.ok(gr.ray(gr.CRITICAL * 0.999, 30).in && !gr.ray(gr.CRITICAL * 1.001, 30).in);
  near(gr.graze(2000).delta / (4 / 2000), 1, 2e-3);
  near(gr.graze(gr.GRAZE.D).delta * (180 / Math.PI), 10.4, 0.05);
  for (const beta of [0.3, 2]) for (const theta of gr.images(beta)) near(theta - 1 / theta, beta);
  near(gr.echo(1), 252, 0.5);
  near(gr.GYRO.geo, 6.6, 0.05); // seconds of arc in a year
});
test("the drawings of black holes that turn, glow or are charged follow their formulas", () => {
  assert.deepEqual(gr.SPINS.map((a) => Number(gr.horizon(a).toFixed(9))), [2, 1.8, 1.6, 1]);
  near(gr.ERGO.edge(0), gr.horizon(gr.ERGO.a));
  near(gr.ERGO.edge(Math.PI / 2), 2);
  const [a, b] = [gr.DRAG.rows.at(-51)!, gr.DRAG.rows.at(-1)!];
  near((b[1]! - a[1]!) / (b[0]! - a[0]!), gr.DRAG.omega, 1e-4); // at the end the bodies go round with the horizon
  near(b[2]!, gr.horizon(gr.DRAG.a), 1e-3);
  for (const [spin, ph, mb, isco] of [[-1, 4, 3 + 2 * Math.SQRT2, 9], [0, 3, 4, 6], [1, 1, 1, 1]] as const) { near(gr.lightCircle(spin), ph); near(gr.boundCircle(spin), mb); near(gr.stableCircle(spin), isco); }
  for (const spin of [-gr.SPIN3, gr.SPIN3]) { const r = gr.stableCircle(spin); near((Math.sqrt(r) * (4 - Math.sqrt(3 * r - 2))) / 3, spin); }
  for (const spin of gr.SPINS) near(gr.masses(spin) ** 2, gr.areaShare(spin));
  near(gr.hawking(1.9885e30) * 1e8, 6.17, 0.01);
  near(gr.remains(7 / 8), 0.5);
});
test("the drawings of stars with strong gravity follow their formulas", () => {
  const { pts, R } = gr.tov(gr.CORE.P0), q = (8 / 3) * Math.PI * R * R;
  near(gr.evenPressure(0, q), gr.CORE.P0, 1e-5);
  for (const i of [100, 300, 450]) near(gr.evenPressure(pts[i]![0] / R, q), pts[i]![1], 1e-5); // step by step, and the exact solution
  near(gr.CORE.P0 - (2 / 3) * Math.PI * gr.CORE.newton ** 2, 0);
  near(gr.SQUEEZE[2]!.P, (1 - Math.sqrt(0.2)) / (3 * Math.sqrt(0.2) - 1));
  assert.ok(gr.SQUEEZE[3]!.P > 1e9);
});
test("the drawings of gravitational waves follow their formulas", () => {
  const moment = (phi: number): number => 2 * Math.cos(phi) ** 2, h = 1e-3;
  for (const phi of [0.4, 1.7]) near((moment(phi + h) - 2 * moment(phi) + moment(phi - h)) / h ** 2 / 4, gr.strainX(phi), 1e-5);
  const { f0, f1, Mc } = gr.CHIRP, T = gr.left(f0, Mc);
  near(gr.left(f1, Mc) / T, (f1 / f0) ** (-8 / 3));
  near((gr.waves(T * 0.5 - 1e-6) - gr.waves(T * 0.5 + 1e-6)) / 2e-6, f0 * 0.5 ** -0.375, 1e-4); // waves in each second: the frequency
  near(gr.strength(T * 0.5), (0.5 ** -0.375) ** (2 / 3));
  for (const { m1, m2 } of gr.PAIRS) near(gr.chirpMass(m1, m2), 10);
  near(gr.morePower(0.5), 4.884, 1e-3);
  near(gr.closing(15 / 16), 0.5);
  for (const { a, e } of gr.ROUNDER) near(gr.peters(e) / gr.peters(0.7), a);
  // Peters: da/de from the two rates, −(64/5)f/a³ and −(304/15)e(1 + 121e²/304)/((1 − e²)^(5/2)a⁴)
  const e = 0.4, a = gr.peters(e), slope = (gr.peters(e + 1e-5) - gr.peters(e - 1e-5)) / 2e-5;
  near(slope, ((64 / 5) * gr.morePower(e) * a) / (((304 / 15) * e * (1 + (121 / 304) * e * e)) / (1 - e * e) ** 2.5), 1e-6);
  near(gr.periodRate() * 1e12, -2.40, 0.005);
  near(gr.early(30), 38.6, 0.1);
});
test("the drawings of cables, waveguides and antennas follow their formulas", () => {
  for (const { z } of gw.ENDS) if (z !== Infinity) near(gw.gamma(z), (z - 1) / (z + 1));
  near((1 + gw.SWR.gamma) / (1 - gw.SWR.gamma), gw.SWR.ratio);
  for (const u of [0, 0.1, 0.25, 0.4]) { // Z_in = Z₀(Z_L + jZ₀ tan)/(Z₀ + jZ_L tan) for Z_L = ½Z₀, as a size
    const { v, i } = gw.onLine(u), T = Math.tan(2 * Math.PI * u);
    near(v / i, Math.hypot(0.5, T) / Math.hypot(1, 0.5 * T), 1e-9);
  }
  near(gw.coaxZ(gw.COAX[0]!.a, gw.COAX[0]!.b), 73.9, 0.05);
  near(gw.coaxZ(gw.COAX[2]!.a, gw.COAX[2]!.b), 50, 0.05);
  near(gw.twinZ(gw.TWIN[0]!), 298, 0.05);
  near(gw.STRIP.free / gw.STRIP.on, Math.sqrt(gw.STRIP.eff));
  for (const tan of gw.TANS) { const { a, b } = gw.lossy(tan); near(b * b - a * a, 1); near(2 * a * b, tan); } // γ² = −ω²µε(1 − j tan δ)
  near(gw.SKINS[0]!.d / gw.SKINS[1]!.d, Math.sqrt(gw.SKINS[1]!.f / gw.SKINS[0]!.f));
  near(gw.wireR(0), 0.16, 0.005); // the source's RG-59 example, in ohms per metre
  near(gw.wireR(13e6), 0.82, 0.005);
  near(gw.SHEET.H1 - gw.SHEET.H2, gw.SHEET.Js);
  near(gw.SLAB.bound / (gw.SLAB.free - gw.SLAB.bound), gw.SLAB.chi);
  near(gw.cut(1, 0), 6.557, 0.001); // GHz, WR-90
  near(gw.cut(0, 1), 14.754, 0.001);
  near(gw.along(1), 0);
  near(gw.halfWave(Math.PI / 2), 1);
  near(gw.aperture(gw.NET.D, 1), 0.131, 0.001); // the source: about 0.131λ²
  near(gw.aperture(1, 2) / gw.aperture(1, 1), 4);
  const { h, x } = gw.DRAWN[0]!;
  near(gw.drawnCharge(h, x + 1) / gw.drawnCharge(h, x), ((x * x + h * h) / ((x + 1) ** 2 + h * h)) ** 1.5);
  for (const t of [0.5, 0.9, 3.5]) near((gw.hop(t + 1e-5).s - gw.hop(t - 1e-5).s) / 2e-5, gw.hop(t).v, 1e-3);
});
test("the drawings of reflection, interference and polarisation follow their formulas", () => {
  for (const a of [0, 0.4, 0.9, 1.3]) {
    const f = bm.fresnel(a, 1, 1.5), b = Math.asin(Math.sin(a) / 1.5), share = (1.5 * Math.cos(b)) / Math.cos(a);
    near(1 + f.rs, f.ts); // the field along the boundary is the same on both sides
    near((1 - f.rp) * Math.cos(a), f.tp * Math.cos(b));
    near(f.rs ** 2 + share * f.ts ** 2, 1);
    near(f.rp ** 2 + share * f.tp ** 2, 1);
  }
  near(bm.fresnel(Math.atan(1.5), 1, 1.5).rp, 0);
  near(bm.fresnel(0, 1, 1.5).rp, 0.2);
  for (const { n1, n2, r, t } of bm.HEAD_ON) { near(r, (n1 - n2) / (n1 + n2)); near(t, 1 + r); }
  near(bm.LEAK.kx ** 2 - bm.LEAK.decay ** 2, 1);
  for (const { I1, I2, V } of bm.BEAMS_OF) near((2 * Math.sqrt(I1 * I2)) / (I1 + I2), V);
  near(bm.COAT.n2 ** 2, bm.COAT.n1 * bm.COAT.n3);
  const h = 0.9, F = bm.finesse(h), half = 2 * Math.asin(Math.PI / (2 * F));
  near(bm.passes(half, F), 0.5);
  near(bm.passes(1, F), (1 - h) ** 2 / (1 + h * h - 2 * h * Math.cos(1))); // the endless sum of round trips
  let re = 0, im = 0;
  for (let j = 0; j < 5; j++) { re += Math.cos(2 * Math.PI * 0.13 * j); im += Math.sin(2 * Math.PI * 0.13 * j); }
  near(bm.slits(5, 0.13), re * re + im * im);
  near(bm.TRAINS[0]!.band * bm.TRAINS[0]!.tau, bm.TRAINS[1]!.band * bm.TRAINS[1]!.tau);
  const { ax, ay, delta, psi } = bm.TILT; // the furthest point of the ellipse lies at the angle ψ
  let far = [0, 0];
  for (let t = 0; t < Math.PI; t += 1e-4) { const p = [ax * Math.cos(t), ay * Math.cos(t + delta)]; if (Math.hypot(p[0]!, p[1]!) > Math.hypot(far[0]!, far[1]!)) far = p; }
  near(Math.atan(far[1]! / far[0]!), psi, 1e-3);
  for (const { S } of bm.STATES) near(S.reduce((s: number, q: number) => s + q * q, 0), 1);
});
test("the drawings of laser beams, lenses and resonators follow their formulas", () => {
  near(bm.WAISTS[0]!.z0 / bm.WAISTS[1]!.z0, (bm.WAISTS[0]!.W0 / bm.WAISTS[1]!.W0) ** 2);
  near(bm.width(100, 20, 100), 20 * Math.SQRT2);
  const { f, z0 } = bm.REFOCUS;
  for (const z of [75, 100, 175]) { // 1/q₂ = 1/q₁ − 1/f with q₁ = z + iz₀
    const m = z * z + z0 * z0, re = z / m - 1 / f, im = -z0 / m, s = re * re + im * im, after = -re / s, z2 = -im / s, r = bm.refocused(z);
    near(r.after, after, 1e-6); near(r.M ** 2, z2 / z0, 1e-6);
  }
  for (const { R, g } of bm.MIRRORS) near((1 + 1 / R) ** 2, g);
  near(1 / bm.PAIR.f, 1 / bm.PAIR.f1 + 1 / bm.PAIR.f2 - bm.PAIR.D / (bm.PAIR.f1 * bm.PAIR.f2));
  const { R, n } = bm.BALL, power = (n - 1) * (2 / R - ((n - 1) * 2 * R) / (n * R * R));
  near(1 / bm.BALL.ball, power); near(1 / bm.BALL.thin, ((n - 1) * 2) / R);
  near((bm.PLATE.ne - bm.PLATE.no) * bm.PLATE.d, bm.PLATE.lambda / 2);
  const { A, g } = bm.LORENTZ; // 1 + A/(1 − x² − igx)
  for (const x of [0.5, 1, 1.4]) { const d = (1 - x * x) ** 2 + (g * x) ** 2, e = bm.permittivity(x); near(e.real, 1 + (A * (1 - x * x)) / d); near(e.imag, (A * g * x) / d); }
});
test("the drawings of electrons and vibrations in solids follow their formulas", () => {
  near(sl.fermi(0), 0.5); near(1 / sl.bose(2) + 2, 1 / sl.fermi(2));
  near(sl.count(sl.seaLevel, sl.SEA.T), 2 / 3, 1e-4);
  for (const { n: many, v, E } of sl.STRIPS) { near(many * v, 48); near(E / v, 44 / 48); }
  near(sl.chainRate(Math.PI) / sl.chainRate(sl.CHAIN.slow), 2);
  const { M1, M2, q } = sl.DUO;
  for (const sign of [1, -1]) { // both atoms' equations of motion, with springs of strength 1
    const w = sl.duoSquare(q, sign), r = sl.duoShare(q, sign);
    near(r * (2 - M1 * w), 2 * Math.cos(q / 2), 1e-9); near(2 - M2 * w, 2 * r * Math.cos(q / 2), 1e-9);
  }
  near(sl.debye(5), 1, 0.003);
  near(sl.debye(0.02) / sl.cube(0.02), 1, 1e-3);
  near(sl.split(1, 1) - sl.split(1, -1), 2 * sl.GAP.V);
  near(sl.donorRadius, 61.9, 0.05); near(sl.DONOR.E1 * 1000, -9.94, 0.01);
  const j = sl.JUNCTION; near(j.nA * j.dp, j.nD * j.dn); near(sl.across(-j.dp), 0); near(sl.across(0), j.share); near(sl.across(j.dn), 1);
  for (const f of [0, 0.3, 0.5]) near(sl.squidTop(f), Math.abs(Math.cos(Math.PI * f)));
  for (const b of [0.31, 0.5, 0.9]) near(sl.levels(b).reduce((s, x) => s + x, 0), 1); // every electron has a place
  near(sl.hallStep(0.5), 0.5); near(sl.hallStep(1), 1);
  const m = sl.magnetised(0.7); near(Math.tanh(m / 0.7), m, 1e-6);
  for (const { J, S, L, g } of sl.LEVELS) { const [a, b = 1] = g.split("/").map(Number); near(sl.lande(J, S, L), a! / b); }
  for (const z of sl.FITS) near(z * Math.tan(z), Math.sqrt(sl.WELL.z0 ** 2 - z * z), 1e-5);
  let sum = 0;
  for (let i = 0; i < 4000; i++) { const u = 0.4 + (0.2 * (i + 0.5)) / 4000; sum += (2 * Math.sin(Math.PI * u) ** 2 * 0.2) / 4000; }
  near(sl.shift(0.4), sum, 1e-6);
  const { rel, so, darwin, all } = sl.FINE;
  near(rel(2, 0) + darwin(2), all(2, 0.5)); near(rel(2, 1) + so(2, 1, 0.5), all(2, 0.5)); near(rel(2, 1) + so(2, 1, 1.5), all(2, 1.5));
});
test("the drawings of chance and of many particles follow their formulas", () => {
  const { p, N } = rn.COINS;
  for (const many of N) { let s = 0, m = 0; for (let k = 0; k <= many; k++) { s += rn.binomial(many, p, k); m += k * rn.binomial(many, p, k); } near(s, 1); near(m, many * p); }
  let s = 0; for (let k = 0; k < 60; k++) s += rn.poisson(9, k); near(s, 1);
  near(rn.within(1), 0.6827, 1e-4); near(rn.within(2), 0.9545, 1e-4); near(rn.within(3), 0.9973, 1e-4);
  near(rn.logFactorial(10), Math.log(3628800));
  for (const x of [0.02, 0.5, 3]) near(rn.msd(x), 2 * x - 3 + 4 * Math.exp(-x) - Math.exp(-2 * x), 1e-4);
  near(rn.msd(1e4) / 2e4, 1, 1e-3); near(rn.meanV2(50), 1); near(rn.meanV2(0), rn.FAST ** 2);
  near(rn.kick(4) / rn.kick(1), 2); near(rn.reach(1) / rn.reach(4), 2); near(rn.vrms(4) / rn.vrms(1), 2); near(rn.jitterWidth(1) / rn.jitterWidth(4), 2);
  near(rn.condensed(0.5), 1 - 0.5 ** 1.5); near(rn.condensed(1.2), 0);
  for (const T of rn.CHAIN.T) { near(1 - 2 * rn.flipped(T), Math.tanh(1 / T)); near(Math.exp(-1 / rn.corr(T)), Math.tanh(1 / T)); }
  near(Math.sinh(2 / rn.CRITICAL), 1); near(rn.CRITICAL, 2.269, 1e-3);
  const m0 = Math.sqrt(-rn.LANDAU.below); near(rn.landau(rn.LANDAU.below, m0), -(rn.LANDAU.below ** 2) / 4); // lowest where a + m² = 0
  near(rn.reduced(1, 1), 1);
  let b = 0; const q = 0.7; for (let i = 0; i < 200000; i++) { const r = 1 + ((i + 0.5) / 200000) * 60; b += (1 - Math.exp(q / r ** 6)) * r * r * (60 / 200000); } near(rn.virial(q), 1 + 3 * b, 1e-3); // B₂/b from the integral over r
  const { p: [pi, pj], nu: [up, down] } = rn.BALANCE; near(pi! * up!, pj! * down!); near(rn.BALANCE.dots * pi! * up!, 1);
});
test("the drawings of flow, waves, machines and vessels follow their formulas", () => {
  near(fl.SHAKEN[0]!.delta / fl.SHAKEN[1]!.delta, Math.sqrt(fl.SHAKEN[1]!.omega / fl.SHAKEN[0]!.omega));
  for (const x of [0, 150, 300]) near(fl.narrowSpeed(x) * fl.halfHeight(x), fl.NARROW.slow * fl.NARROW.wide);
  near(Object.values(fl.LOOP.sums).reduce((a, x) => a + x, 0), fl.LOOP.cells * fl.LOOP.cell); near((fl.TUBE.r1 / fl.TUBE.r2) ** 2, fl.TUBE.turns2 / fl.TUBE.turns1);
  near(fl.stream(fl.POST.a, 0), 0); near(fl.stream(0, fl.POST.a), 0); near(fl.postPressure(Math.PI / 2), 1 - fl.postSpeed(fl.POST.a, Math.PI / 2).phi ** 2);
  near(fl.lift, -fl.wingCirculation);
  near(fl.wallSpeed(200) - fl.wallSpeed(100), Math.log(2) / fl.LOG.kappa); near(fl.wallSpeed(400) - fl.wallSpeed(200), fl.wallSpeed(100) - fl.wallSpeed(50));
  near(Math.tanh((2 * Math.PI * fl.SEA.shallow) / fl.SEA.lambda), 4 / 9); near(fl.GROUP.group / fl.GROUP.crest, 0.5);
  near(fl.rippleSpeed(fl.RIPPLE.slowest), (4 * fl.RIPPLE.g * fl.RIPPLE.Tr) ** 0.25);
  near(fl.areaRatio(1), 1); near(fl.areaRatio(2), 1.6875); near(fl.pressureRatio(1), 0.5283, 1e-4);
  near(fl.shockMach(2), 0.57735, 1e-5); near(fl.shockPressure(2), 4.5); near(fl.shockDensity(2), 8 / 3); near(fl.shockTemperature(2), 4.5 / (8 / 3));
  near(fl.deflection(3, Math.asin(1 / 3)), 0, 1e-9); near(fl.prandtlMeyer(fl.fanMach), fl.FAN.turn); near(fl.coriolis(30), 0.5);
  for (const u of [0, 0.4, 1]) near((fl.relativeSpin(u) + 1) / fl.columnHeight(u), 1 / fl.COLUMN.H0);
  near((fl.BOB[1]!.N / fl.BOB[0]!.N) ** 2, fl.BOB[0]!.gap / fl.BOB[1]!.gap);
  for (const w of fl.INNER.omega) { const a = fl.innerAngle(w); near(w * w, Math.cos(a) ** 2 + (fl.INNER.f * Math.sin(a)) ** 2); }
  const { y1, Fr1 } = fl.JUMP, y2 = fl.jumpDepth; near(2 * Fr1 ** 2 * y1 ** 3, y1 * y2 * (y1 + y2)); near(fl.jumpLoss, (y2 - y1) ** 3 / (4 * y1 * y2));
  near(fl.GEARS.teethB / fl.GEARS.teethA, fl.GEARS.rB / fl.GEARS.rA); near(fl.VESSEL.hoop / fl.VESSEL.sphere, 2);
  let f = 0, moment = 0; for (let i = 0; i < 3000; i++) { const y = 50 + (i + 0.5) / 20; f += y; moment += y * y; } near(fl.gatePress, moment / f, 1e-5);
  near(1 - fl.braytonHeat.out / fl.braytonHeat.in, 1 - fl.BRAYTON.PR ** (-0.4 / 1.4)); near(fl.bloodFlow, 5);
});
