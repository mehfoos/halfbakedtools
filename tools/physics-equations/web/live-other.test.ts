// The adjustable drawings of a charging capacitor and a moving clock.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startOf, type Values } from "./live/core.ts";
import * as ot from "./live/other.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(ot.OTHER, id, i);
checkSet(ot.OTHER);

test("the answers to the questions about charging and clocks are true", () => {
  const part = (v: Values): number => ot.charge(v) / (v.C * v.emf), full = (v: Values): number => v.C * v.emf;
  near(ratio(full, g("charging", 0)), 1); near(ratio(ot.tau, g("charging", 0)), 2);
  near(ratio((v) => ot.charge(v), g("charging", 1)), 2); for (const v of g("charging", 1)) near(part(v), 0.57, 0.01);
  near(ratio(full, g("charging", 2)), 2); near(ratio(ot.tau, g("charging", 2)), 2); near(ratio((v) => ot.charge(v, 1e-4), g("charging", 2)), 1, 1e-3);
  near(ot.gamma(0.1) - 1, 0.005, 0.01); near(ot.gamma(0.9), 2.3, 0.01); near(ot.gamma(0.98), 5, 0.01);
});

const says = (id: string, v: Values): string => { const l = ot.OTHER.find((x) => x.id === id)!; return l.says({ ...startOf(l), ...v }); };
test("the lines about charging and clocks hold at the ends and between the steps", () => {
  assert.match(says("charging", { t: 0 }), /still empty/); assert.match(says("charging", { t: 5, R: 1 }), /more than 99.9% full, but never quite/);
  for (let t = 0; t <= 10; t += 0.037) assert.doesNotMatch(says("charging", { t, R: 1 }), /100%/);
  near(ot.longer(0.1), 0.504, 1e-3); near(ot.longer(0.6), 25); assert.ok(ot.longer(1e-9) > 0);
  assert.match(says("clock", { v: 0.1 }), /0\.5% longer than/); assert.match(says("clock", { v: 0.01 }), /0\.005% longer/); assert.match(says("clock", { v: 0.6 }), /1\.25 times as long as/);
  const drawn = ot.OTHER[1].draw({ v: 0.1, Delta_tau: 10 }, 0); assert.match(drawn, />10\.0504 ns</); assert.match(ot.OTHER[1].draw({ v: 1e-6, Delta_tau: 10 }, 0), />just over 10 ns</);
});
