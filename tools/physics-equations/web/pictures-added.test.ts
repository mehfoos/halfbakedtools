// The drawings of 26 December 2026, made for equations that had none, against their formulas.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as analytical from "./pictures/analytical.ts";
import * as beams from "./pictures/beams.ts";
import * as body from "./pictures/body.ts";
import * as chaos from "./pictures/chaos.ts";
import * as electricity from "./pictures/electricity.ts";
import * as flowHeat from "./pictures/flow-heat.ts";
import * as flow from "./pictures/flow.ts";
import * as frames from "./pictures/frames.ts";
import * as gravity from "./pictures/gravity.ts";
import * as guided from "./pictures/guided.ts";
import * as heat from "./pictures/heat.ts";
import * as imaging from "./pictures/imaging.ts";
import * as machines from "./pictures/machines.ts";
import * as magnetism from "./pictures/magnetism.ts";
import * as mechanics from "./pictures/mechanics.ts";
import * as modern from "./pictures/modern.ts";
import * as nerves from "./pictures/nerves.ts";
import * as optics from "./pictures/optics.ts";
import * as plasmas from "./pictures/plasmas.ts";
import * as random from "./pictures/random.ts";
import * as reactions from "./pictures/reactions.ts";
import * as reactors from "./pictures/reactors.ts";
import * as solids from "./pictures/solids.ts";
import * as solutions from "./pictures/solutions.ts";
import * as space from "./pictures/space.ts";
import * as stars from "./pictures/stars.ts";
import * as structures from "./pictures/structures.ts";
import * as waves from "./pictures/waves.ts";

const near = (a: number, b: number, tol = 1e-6): void => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test("the drawings added for mechanics follow their formulas", () => {
  near((mechanics.BUMP.v(3 + 1e-4) - mechanics.BUMP.v(3 - 1e-4)) / 2e-4, mechanics.BUMP.a(3)); // the slope of v is a
  near((mechanics.BUMP.v(mechanics.BUMP.to) - mechanics.BUMP.v(mechanics.BUMP.from)) / (mechanics.BUMP.to - mechanics.BUMP.from), 2);
  near(Math.cos((mechanics.HOOK[0].deg * Math.PI) / 180), -Math.cos((mechanics.HOOK[2].deg * Math.PI) / 180));
  for (const t of [1, 2]) near(mechanics.PUSHED.F * mechanics.PUSHED.x(t), (mechanics.PUSHED.m * mechanics.PUSHED.v(t) ** 2) / 2); // W_net = K
  for (const r of [2, 4]) near(mechanics.DEPTH.E(r), mechanics.DEPTH.U(r) / 2);
  near(mechanics.WALK.x(mechanics.WALK.time), mechanics.WALK.to);
  near(mechanics.WALK.path(7), 2 * mechanics.WALK.turn - mechanics.WALK.from - mechanics.WALK.to);
  near(mechanics.TRAIN.PE, mechanics.TRAIN.PT + mechanics.TRAIN.TE);
  near(mechanics.creeping(1.2, 2), mechanics.creeping(1.2, -2)); // the same in front and behind
  near(mechanics.creeping(1.2, 1e5), 1.2, 1e-4);
  near(mechanics.SINK[1].F / mechanics.SINK[0].F, mechanics.SINK[1].v / mechanics.SINK[0].v);
  for (const { T, P } of mechanics.LIFTS) near(P * T, mechanics.LIFT.F * mechanics.LIFT.h);
  near(mechanics.CLIMB.W, -mechanics.CLIMB.w * mechanics.CLIMB.h);
  for (const l of mechanics.HILL.at) near(-(mechanics.HILL.U(l + 1e-4) - mechanics.HILL.U(l - 1e-4)) / 2e-4, mechanics.HILL.F(l), 1e-6);
  near(mechanics.slid(1, mechanics.ROUGH.lost) / mechanics.slid(1, 0), 0.6);
  assert.deepEqual(mechanics.FIELDS.map(({ F }) => mechanics.ROUTES.map((w) => Math.round(mechanics.workAlong(F, w) * 1e6) / 1e6)), [[2, 2], [0, 2]]);
  near(mechanics.balanceAt, 2 / 3, 1e-3);
  near(mechanics.WIND.angle(3), ((mechanics.WIND.w0 + mechanics.WIND.w(3)) / 2) * 3);
  near(mechanics.WHEELS.ring / mechanics.WHEELS.disc, 2);
  near(1 - mechanics.rodShare(0.5), 7 / 8);
  near(mechanics.CRANK.tau, mechanics.CRANK.r * mechanics.CRANK.F);
  near(mechanics.CRANK.tau * mechanics.CRANK.angle(2), 4);
  near(mechanics.GYRO[0].L / mechanics.GYRO[0].T, mechanics.GYRO[1].L / mechanics.GYRO[1].T); // L ω_P = τ, the same for both
  near(mechanics.BRICK.F / mechanics.BRICK.end.A, (4 * mechanics.BRICK.F) / mechanics.BRICK.flat.A);
  for (const b of [mechanics.BRICK.flat, mechanics.BRICK.end]) near((b.w / 100) * 0.1, b.A);
  near(mechanics.GAUGE.atm, 1.013e5 / 1000, 0.5);
  near(mechanics.GAUGE.tyre, (34 * 6894.757) / 1000, 1);
  near((mechanics.drift(8.1) - mechanics.drift(8)) / 0.1, mechanics.COOLED.v2);
  near(mechanics.drift(mechanics.COOLED.in / mechanics.COOLED.v1), mechanics.COOLED.in);
});
test("the drawings added for modern physics follow their formulas", () => {
  near(modern.quantum(1, 2), 2 * modern.quantum(1, 1));
  near(modern.crossing(1.5, 1.5, Math.sqrt(3) / 1.5).x, 1); near(modern.crossing(1.5, 1.5, Math.sqrt(3) / 1.5).v, 0); near(modern.crossing(0.5, 0.75, 1 / 0.75).x, 2 / 3); // K_max = e ΔV_s
  near((modern.matterCrest(3) - modern.matterCrest(2)) / modern.MATTER.c, 1 / modern.MATTER.beta);
  near(modern.sharp(1, 1), 0.5); near(modern.sharp(1 / 3, 3), 0.5);
  { const h = 1e-3, x = 160, q = 0.8, T = 2 * modern.FREE.s0 ** 2, f = modern.freePacket, k = 1 / (h * h); near((f(x, q + h).re - f(x, q - h).re) / (2 * h * T), (-(f(x + h, q).im - 2 * f(x, q).im + f(x - h, q).im) * k) / 2, 1e-4); near((f(x, q + h).im - f(x, q - h).im) / (2 * h * T), ((f(x + h, q).re - 2 * f(x, q).re + f(x - h, q).re) * k) / 2, 1e-4); } // Schrödinger's equation with ħ = m = 1 and U = 0
  near(modern.pairWave(0.2, 0.7, -1), -modern.pairWave(0.7, 0.2, -1)); near(modern.pairWave(0.2, 0.7, 1), modern.pairWave(0.7, 0.2, 1)); near(modern.pairWave(0.3, 0.3, -1), 0);
  near(modern.ION(2, 2), modern.ION(1, 1)); near(modern.ION(2, 1), 54.4);
  near(modern.zeeman(1, 1) - modern.zeeman(0, 1), modern.zeeman(0, 1) - modern.zeeman(-1, 1));
  near(modern.kAlpha(29), 8.0, 0.01); near(modern.kAlpha(42), 17.1, 0.05);
  assert.ok(modern.JUMPS.every(({ a, b }, i) => (Math.abs(a[1]! - b[1]!) === 1) === i < 5));
  near(modern.SALT.E_transfer + modern.SALT.U_coul + modern.SALT.U_ex, -4.26);
  near(modern.reduced(1, 35.4), 0.97, 0.005); near(modern.reduced(1, 1), 0.5);
  near(modern.saltWell(1), -(1 - 1 / 8)); assert.ok(modern.saltWell(1) < modern.saltWell(0.99) && modern.saltWell(1) < modern.saltWell(1.01));
  assert.deepEqual(modern.CUBE.map((q) => [q.E, q.sets.length]), [[3, 1], [6, 3], [9, 3], [11, 3], [12, 1], [14, 6]]);
  near(modern.vibLine(0, 1), 2); near(modern.vibLine(1, 2), 4); near(modern.vibLine(1, 0), -2); near(modern.vibLine(2, 1), -4);
  near(modern.fitted(120), reactors.costs(120).left); near(modern.BOUND[1][1], 7.07, 0.01);
  assert.equal(modern.LIVED.filter((t) => t > Math.LN2).length, 8); assert.equal(modern.LIVED.filter((t) => t > 1).length, 6);
  assert.deepEqual(modern.SAMPLES.map(({ N, rate }) => N * rate), [4, 8, 8]);
});
test("the drawings added for flow, pipes and heat, and light in fibres follow their formulas", () => {
  // flow
  near(flow.boxDot(flow.BOXES[1]!, 16 - 5 * 3, 3) , (1 + 9) / (16 - 6)); // after 3 s, 5 dots a second have left at the right-hand end
  near(flow.boxDot(flow.BOXES[1]!, -9, 3), 0); // and 3 a second have come in at the left
  near((flow.PARCEL.far - flow.PARCEL.near) * flow.PARCEL.drag, flow.PARCEL.before - flow.PARCEL.behind);
  near(flow.layerSpeed(5), 0.9915, 1e-3); // Blasius: 99% of the speed at the edge that is drawn
  near(flow.layerSpeed(0.1) / 0.1, 0.332, 1e-3);
  near(flow.plateDrag(1 / 4), 2 * flow.plateDrag(1));
  near(flow.layerEdge(1 / 4), flow.layerEdge(1) / 2);
  near((4 * flow.plateCD(4e5)) / flow.plateCD(1e5), 2);
  // the circulation round the dye: the flow round the drain (strength 2π) added up along the loop is the same at both ends of the run
  for (const u of [0, 1]) near(flow.dyeLoop(u, 2000).slice(1).reduce((s, [x, y], i) => { const [a, b] = flow.dyeLoop(u, 2000)[i]!, p = (x + a) / 2, q = (y + b) / 2; return s + (p * (y - b) - q * (x - a)) / (p * p + q * q); }, 0), 2 * Math.PI, 1e-4);
  near(flow.EDDIES[1]!.w.at(-1)! / flow.EDDIES[0]!.w.at(-1)!, (flow.EDDIES[0]!.eps / flow.EDDIES[1]!.eps) ** (1 / 4));
  near(flow.weber(30) / flow.weber(5), 36);
  assert.ok(flow.weber(5) < 1 && flow.weber(30) > 30);
  near((flow.crestArea(34) * flow.crestCentre(34)) / (flow.crestArea(17) * flow.crestCentre(17)), 4);
  near(flow.TANK.crit, 264.14, 5e-3);
  near(flow.chokedFlow(400), 0.82, 5e-3);
  near(flow.exitMach(100), 1);
  near(flow.turnRadius(flow.TURNED[0]!) / flow.TURNED[0]!.px, flow.rossby(flow.TURNED[0]!));
  near(flow.rossby(flow.TURNED[1]!), 1000);
  near(flow.richardson(flow.SHEARED[1]!.S), 0.1);
  near(flow.squeezed(1000), 304.75, 0.01);
  near(flow.blob(flow.squeezed(1000), 1000) ** 3 / flow.ALOFT.r ** 3, flow.squeezed(1000) / 250 / 2);
  // flow-heat
  near(flowHeat.margin[1]!, 12.7);
  flowHeat.HOLLOW.rings.forEach((q, i) => near(flowHeat.shellFall(q), (i + 1) / 4));
  near(flowHeat.shellFall(3), 1);
  near(flowHeat.etaTurb, 0.9);
  near(flowHeat.etaComp, 0.8);
  near(flowHeat.weightAt(flowHeat.flown(0.8)), 0.8);
  near(flowHeat.flown(0.8), 0.437, 1e-3);
  // beams
  near(beams.fresnelNumber(beams.OPENING), 1);
  near((Math.hypot(60, 120) - 120) / 15, 1, 0.06); // the extra length is about half a wavelength
  near(beams.ringEdge(1, 0.25), 2);
  near(beams.vNumber(beams.CORES[1]!.a), 4.5, 2e-3);
  for (const { a, modes } of beams.CORES) for (const { l, u } of modes) near(beams.misfit(l, u, beams.vNumber(a)), 0, 0.02);
  near(beams.polarised, 0.7);
});
test("the drawings added for chaos, reactors and random motion follow their formulas", () => {
  near(chaos.rollLimit(10, 8 / 3), 24.7368, 1e-3);
  chaos.nudged().forEach((run, i) => { const s = chaos.steadyRoll(chaos.NUDGED.rho[i]!).x; near(run[0]!, s + 2); if (!i) near(run.at(-1)!, s, 0.1); else near(run.findIndex((x) => x < 0) * chaos.NUDGED.dt, 10.8, 0.1); });
  near(chaos.aside(1, 0)[0], 1); near(chaos.aside(1, Math.PI / 2)[0], -0.5); near(chaos.aside(2, 0)[0], 1 / 8);
  near(chaos.answersAs, 6);
  near(chaos.inducedDrag(5) / chaos.inducedDrag(20), 4); near(chaos.inducedDrag(5), 0.0229, 1e-4);
  for (const A of [5, 20]) { const { span, chord } = chaos.planform(A); near(span / chord, A); near(span * chord, 2000); }
  near(chaos.ekman(1000), 0.0005); near(chaos.ekman(30), 0.5556, 1e-4); near(chaos.frictionReach, 31.62, 0.01);
  near(chaos.dragged(30, 30), 0); near(chaos.dragged(500, 1000), 1, 1e-3);
  near((chaos.westWind(100) - chaos.westWind(50)) / 50, -chaos.SLANT.by / chaos.SLANT.f0);
  near(chaos.munkWidth(400, 1e-11) / 1000, 124, 0.5); near(chaos.coastal(1), 0); assert.ok(chaos.coastal(1 / 3) > chaos.coastal(0.32) && chaos.coastal(1 / 3) > chaos.coastal(0.35));
  assert.deepEqual(chaos.THERMO.S.map(chaos.seebeck), [-10, 10]);
  for (const u of [0.1, 0.5, 0.9]) { const q = chaos.leaning(u, 0.55); near(0.45 * q + 0.55 * q * q, u); }
  near(chaos.atJoint, 2);
  for (const f of [chaos.still0, chaos.pushedOut]) { let s = 0; for (let i = 0; i < 2000; i++) s += f(-5 + (i + 0.5) / 200) / 200; near(s, 1, 1e-4); }
  near(chaos.healed(1), 0.3707, 1e-4); near(chaos.healingAt(4), 0.5);
  near(chaos.ripple(0.01) / chaos.soundLine(0.01), 1, 1e-4); near(chaos.ripple(2.5), 2.5 ** 2 + 1, 0.08); for (const q of [0.1, 1, 2.5]) assert.ok(chaos.ripple(q) > chaos.soundLine(q));
  near(reactors.released, 17.6, 0.05); near(reactors.BOUND.F, 28.296, 0.01);
  near(reactors.needed(reactors.STARTS[0]!), 8 / 7); near(reactors.needed(reactors.STARTS[1]!), 18 / 14);
  [0.368, 0.135, 0.0498].forEach((s, i) => near(reactors.kept0(1.4 * (i + 1)), s, 1e-3));
  reactors.FLUX.tracks.forEach((k, i) => { const s = reactors.crossing(k, reactors.FLUX.seed[i]!); near(s.reduce((a, t) => a + t.L, 0), reactors.FLUX.total[i]!, 0.1); near(reactors.reacted(s).length, reactors.FLUX.total[i]! / reactors.FLUX.free); });
  near(reactors.periodIn, 20); near(reactors.generation(20), Math.E, 0.07);
  near(random.gain(random.ENTROPY.Ec) / random.gain(random.ENTROPY.Eh), 2);
  near(Math.sqrt(random.meanSquare(0)), 10); near(Math.sqrt(random.meanSquare(random.SPINS.J)), 20);
  near(random.hitsNow.reduce((a, b) => a + b, 0), 0); near(random.particle(5.999999).x, random.particle(0).x, 1e-3); near(random.particle(5.999999).v, random.particle(0).v, 1e-3);
  for (const t of [0.2, 2.6, 5.5]) { const h = 1e-5, a = (random.particle(t + h).v - random.particle(t - h).v) / (2 * h), { v, f } = random.particle(t); near(a / random.DRIVEN.rate, f - v, 1e-3); }
  random.CROSSED.forEach((c, i) => { near(random.mean(c), [4, 16][i]!); near(random.scatter(c), [2, 4][i]!, 0.25); });
});
test("the drawings added for heat, reactions and solutions follow their formulas", () => {
  near(heat.WARMING.gained(0, 1), Math.log(2)); near(heat.WARMING.gained(1, 3), Math.log(2)); near(heat.WARMING.inverse(3), 1 / 4);
  near(heat.TS.Th / heat.TS.Tc, 1.5); near(heat.around(0.5)[1], heat.TS.Th); near(heat.around(2.5)[1], heat.TS.Tc); near(heat.around(3.999999)[0], heat.around(0)[0], 1e-4);
  for (const T of heat.STAIRS.T) near(heat.STAIRS.weak(T / 2), heat.STAIRS.strong(T));
  assert.equal(heat.WALLED.flatMap((m) => m.hits).length, heat.WALLED.filter((m) => m.out < heat.WALL.loop).length); near(heat.PARTS[1]!.part, 0.5); near(heat.WALL.patch[1] - heat.WALL.patch[0], heat.WALL.hole[1] - heat.WALL.hole[0]);
  for (const k of [0, 2]) { near(heat.crosser(k, 0).x, heat.crosser(k, heat.LAYERS.loop).x, 1e-6); near(heat.crosser(k, 4).y, heat.LAYERS.y[1]!); near(Math.abs(heat.LAYERS.y[k]! - heat.LAYERS.y[1]!), heat.LAYERS.l); }
  for (const u of [0, 1, 3]) { const { A, B, A0, B0 } = reactions.SURPLUS; near(A(u) - B(u), A0 - B0); near(A(u) / B(u), (A0 / B0) * Math.exp(u), 1e-9); }
  for (const s of [0.1, 0.5, 1.5]) { const [a, b, c] = reactions.FORK.levels(s); near(b / c, reactions.FORK.k1 / reactions.FORK.k2); near(a + b + c, 1); }
  for (const p of reactions.PARTNERS) near(-Math.log10(p.Ka) - Math.log10(p.Kb), 14, 1e-9); near(-Math.log10(reactions.PARTNERS[0]!.Ka), 3.745, 1e-3);
  near(reactions.DANIELL.E, 1.1018); near(reactions.DANIELL.charge, 192970); near(reactions.DANIELL.work, 212.267, 1e-3);
  for (const p of solutions.PANS) near(p.m / p.n, p.M); near((solutions.PANS[2]!.r / solutions.PANS[1]!.r) ** 2, 63.55 / 18, 1e-9);
  near(solutions.SYRUP.sugar, solutions.SYRUP.waters * solutions.SYRUP.water); near(solutions.syrupShares.count, 0.05); near(solutions.syrupShares.mass, 0.5);
  near(solutions.SUBLIME.vap, 45.05, 0.01); near(solutions.SUBLIME.fus + solutions.SUBLIME.vap, 51.06, 0.01);
  near(solutions.CUPS[0]!.q, -2.887, 1e-3); near(solutions.CUPS[1]!.q, 1.024, 1e-3);
  near(solutions.BOMB.water, 38.26, 0.01); near(solutions.BOMB.steel, 10.54, 0.01); near(solutions.BOMB.water + solutions.BOMB.steel, 48.8, 0.01);
  near(solutions.STEAM.H, 40.7); near(solutions.STEAM.PV, 3.102, 1e-3);
  { const { T1, T2, start, products } = solutions.SLOPES; near(solutions.gapAt(T2) - solutions.gapAt(T1), (products.C - start.C) * (T2 - T1)); assert.ok(solutions.gapAt(T2) < solutions.gapAt(T1) && solutions.gapAt(T1) < 0); }
  near(solutions.MELTING[0]!.total, -0.7, 0.01); near(solutions.MELTING[1]!.total, 0.91, 0.01); near(solutions.MELTING[0]!.around, -22.8, 0.01);
  near(solutions.MAXWELL.V, 24.942, 1e-3); near(solutions.MAXWELL.dS, 0.33, 0.005); near(solutions.MAXWELL.dP, solutions.MAXWELL.slope, 1e-9); near(solutions.MAXWELL.slope, 1 / 3, 1e-9);
  near(solutions.BULBS.mu(4), 2 * solutions.BULBS.mu(2)); near(solutions.BULBS.mu(2), 1.718, 1e-3); near(solutions.BULBS.left(1.25), 3.5, 0.01); near(solutions.BULBS.left(solutions.BULBS.loop), 2.5, 0.02);
  near((solutions.PLUG.speed * solutions.PLUG.loop) % solutions.PLUG.gap, 0);
});
test("the drawings added for electricity, magnetism, antennas, optics and waves follow their formulas", () => {
  for (const p of waves.PERIODS) near(p.f, 1 / p.T);
  for (const p of waves.PACKED) near(p.k, (2 * Math.PI) / p.lambda);
  near(electricity.FOLDS.angles.reduce((s, d) => s + electricity.bandOf(d), 0), 40 * (2 + Math.sqrt(3))); // the bands add up to the height of the bent surface
  electricity.PAIRS.forEach((k, i) => near(k, ((i + 1) * i) / 2));
  for (const q of electricity.CARRIED.q) near((q * electricity.CARRIED.V) / q, 12);
  near(electricity.leftIn(0), 12);
  near(electricity.leftIn(2.5), 7);
  near(electricity.leftIn(5.9), 0);
  near(electricity.DEVICES[1]!.I * electricity.DEVICES[1]!.V, electricity.DEVICES[2]!.I * electricity.DEVICES[2]!.V);
  near(Math.cos((electricity.CUT.tilt * Math.PI) / 180), 1 / 2); // twice the area, half of J
  near(magnetism.CORE.lines * (1 + magnetism.CORE.chi), 6);
  near(magnetism.HOOP.at[4]! / magnetism.HOOP.at[0]!, 1.25 ** 4);
  near(magnetism.BUILD.high, 4 * magnetism.BUILD.low);
  near(magnetism.perMetre(2), 0.1386, 1e-4);
  near(magnetism.perMetre(4), 2 * magnetism.perMetre(2));
  near(magnetism.humps(35), 1);
  near(magnetism.humps(35 + 35, 1), 1); // a quarter of a wavelength further on after a quarter of the loop
  near(1 / (1 / optics.TUBE.obj - 1 / (optics.TUBE.obj + optics.TUBE.L)) * (optics.TUBE.L / optics.TUBE.obj), optics.TUBE.obj + optics.TUBE.L); // the first image is L/f_obj times as large
  near(optics.HALF.arrow ** 2, optics.HALF.share);
  near(guided.stubX(1 / 8), 1);
  near(guided.stubX(3 / 8), -1);
  near(guided.stubX(1 / 2), 0);
  for (const p of guided.PATCHES) near(p.long / p.wide, p.long === 3 ? 3 : 1);
});
test("the drawings added for space, stars, plasmas and solids follow their formulas", () => {
  near(frames.swingU(0) / frames.swingU(Math.PI), 3);
  { const h = 1e-4, u = frames.swingU; near((u(1 + h) - 2 * u(1) + u(1 - h)) / (h * h) + u(1), 1, 1e-6); } // d²u/dψ² + u is the constant level
  near(space.barker(Math.PI / 2), 2 / 3); near(space.barker((2 * Math.PI) / 3), Math.sqrt(3)); near(space.barker((5 * Math.PI) / 6), 10.529, 1e-3);
  near(space.barker(2 * Math.atan(space.halfTan(1.3))), 1.3);
  near(gravity.straightest(Math.PI / 3), Math.PI / 4); near(gravity.straightest(Math.PI / 6), Math.PI / 3);
  near(gravity.onGlobe(-Math.PI / 3, Math.PI / 6)[0] / gravity.onGlobe(0, Math.PI / 6)[0], 0.5);
  near(solids.statesAt(solids.PAULI.E / 4) / solids.statesAt(solids.PAULI.E), 0.5);
  near(solids.lawK(6), 429.5, 0.5); for (const m of solids.METALS) assert.ok(Math.abs(m.K / solids.lawK(m.s) - 1) < 0.2);
  near(solids.midShift(300, 4), 0.0269, 1e-4); near(solids.midShift(300, 0.25), -solids.midShift(300, 4));
  near(solids.QUANTUM * 1e6, 77.48, 0.01);
  near(solids.CROWDS[1]!.rate / solids.CROWDS[0]!.rate, solids.CROWDS[1]!.rho / solids.CROWDS[0]!.rho);
  near(stars.powerInside(0.125), 1 / 8); near(stars.powerInside(0.7), 1);
  near(stars.HOTBOX.twice, 16); near(stars.HOTBOX.share, 1 / 3);
  near(stars.BLOCKING[1]!.fall / stars.BLOCKING[0]!.fall, stars.BLOCKING[1]!.block / stars.BLOCKING[0]!.block);
  for (const k of [0, 1]) { const all = stars.struck(k), T = stars.TUBE; near(all.filter((o) => o.hit).length, T.hits[k]!); near(all.filter((o) => o.x > 16 && o.x < 16 + T.len && Math.abs(o.y - T.h / 2) < T.r).length, T.hits[k]!); }
  { const { kT, up, pairs: [a, b] } = stars.HEATED; near(stars.power(a!, kT), 3.9, 0.05); near(stars.power(b!, kT), 19.9, 0.05); near(stars.fusionRate(a!, kT * up) / stars.fusionRate(a!, kT), 1.44, 0.01); near(stars.fusionRate(b!, kT * up) / stars.fusionRate(b!, kT), 6.45, 0.05); near(Math.log(stars.fusionRate(a!, kT * 1.0001) / stars.fusionRate(a!, kT)) / Math.log(1.0001), stars.power(a!, kT), 1e-3); }
  near(plasmas.turned(plasmas.AIMS.rho), Math.PI / 2); near((plasmas.turned(2 * plasmas.AIMS.rho) * 180) / Math.PI, 53.13, 0.01); for (const b of plasmas.AIMS.b) near(plasmas.inverseR(b, Math.PI - plasmas.turned(b)), 0);
  near(plasmas.GRID[1]!.step / plasmas.GRID[0]!.step, plasmas.GRID[1]!.a / plasmas.GRID[0]!.a);
  for (const { w, a } of plasmas.BENDING) { const h = 1e-3; near((a(h) - a(-h)) / (2 * h), 1, 1e-5); near((a(h) - 2 * a(0) + a(-h)) / (h * h), -(1 + 3 * w) / 2, 1e-5); }
  near(plasmas.limitBE(1, 4), 0.5); near(plasmas.limitBE(Math.sqrt(2), 1), 4);
  for (const c of plasmas.CLOUDS) near(c.speed ** 2, c.alpha);
  for (const d of plasmas.DENSITIES) near(d.light / 8, plasmas.shining(d.x));
});
test("the drawings added for the body, machines, structures and analytical mechanics follow their formulas", () => {
  assert.deepEqual(analytical.STRETCHES.map((s) => s.bracket), [1, 1, 2]);
  near(analytical.BAR.kin(0, 1), 1); near(analytical.BAR.el(145, 0), 1); near(analytical.BAR.q(145, 0.3), 0);
  near((analytical.PATCH.lossy(0, 1, 6)[1] - analytical.PATCH.lossy(0, 0, 6)[1]), 0.4); // the area left at the end of the loop
  near((analytical.PATCH.lossy(0, 50, 1e-5)[0]) / 1e-5, analytical.PATCH.k * 50, 1e-4); // q changes at the speed p/m
  assert.deepEqual(body.SKULL.map((s) => s.CPP), [80, 60]);
  near(body.EFFORT[0].W, 0.245, 1e-3); near(body.EFFORT[1].W, 2 * body.EFFORT[0].W);
  near(nerves.COATS[0].pairs * nerves.COATS[0].d, nerves.COATS[1].pairs * nerves.COATS[1].d);
  for (const k of [1, 2, 3]) near(nerves.ROUND.r(k, 0), nerves.ROUND.r(k, 2 * Math.PI));
  near(nerves.ROUND.r(2.5, 0) - nerves.ROUND.r(2.5, 2 * Math.PI), 2 * nerves.ROUND.a);
  near(nerves.LENGTH.f(0.6), 0.7, 2e-3); near(nerves.LENGTH.f(0.6), nerves.LENGTH.f(1.4));
  for (const a of imaging.AGENT) near(1000 / a.T, 1 + 4 * a.C);
  near(imaging.SCAN.done(0), 1); near(imaging.SCAN.done(7.9), imaging.SCAN.lines * imaging.SCAN.passes);
  for (const { h, T } of machines.CREEP.at) near(T * (machines.CREEP.C + Math.log10(h)), machines.CREEP.LMP);
  for (const { load, spots } of machines.TOUCH) near(spots.length, 3 * load);
  near(machines.LINKS[0].C, 29901.7, 0.1); near(machines.LINKS[1].C, 2 * machines.LINKS[0].C); near(machines.LINKS[2].C / machines.LINKS[0].C, 2, 1e-3);
  near(structures.LEANT.gamma, 2 * structures.LEANT.stretch);
  near(structures.STEPPED[1].d, 2 * structures.STEPPED[0].d);
  assert.deepEqual(structures.THREE.map((c) => c.tau), [50, 50]);
  near(mechanics.THERE.v(1.5), -mechanics.THERE.v(4.5)); near((mechanics.THERE.x(1.5 + 1e-4) - mechanics.THERE.x(1.5 - 1e-4)) / 2e-4, mechanics.THERE.v(1.5));
  for (const c of modern.COUNTED) near(c.rows.reduce((s, r) => s + r, 0), c.Z + c.N);
});

test("the drawing added on 27 December follows its equation of motion", () => {
  // chaos, near a resting point: f(x) = x − x³, f′ = −2 at ±1 and 1 at 0; both dots obey ẋ = f(x) and end at 1
  near(chaos.slopeAt(1), -2); near(chaos.slopeAt(-1), -2); near(chaos.slopeAt(0), 1);
  for (const i of [0, 1]) {
    const { x, at } = chaos.LET_GO[i]!; near(chaos.place(i, at), x); near(chaos.place(i, at + 30), 1, 1e-6);
    for (const t of [at + 0.5, at + 1.5, at + 3]) near((chaos.place(i, t + 1e-5) - chaos.place(i, t - 1e-5)) / 2e-5, chaos.rate(chaos.place(i, t)), 1e-6);
  }
  // while the distance from 0 is small it grows as exp(f′t) with f′ = 1
  near(chaos.place(0, chaos.LET_GO[0]!.at + 0.5) / chaos.LET_GO[0]!.x, Math.exp(0.5), 0.01);
});
