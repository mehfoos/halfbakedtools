// The adjustable drawings of sound and light.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startOf, type Values } from "./live/core.ts";
import * as li from "./live/light.ts";
import { asked, checkSet, near, ratio } from "./live/testing.ts";

const g = (id: string, i: number): [Values, Values] => asked(li.LIGHT, id, i);
checkSet(li.LIGHT);

test("the answers to the questions about sound and light are true", () => {
  const f = (v: Values): number => li.heard(v)[0];
  assert.ok(li.refracted(g("snell", 0)[0]) < 35 && li.refracted(g("snell", 0)[1]) > 35); assert.ok(Number.isNaN(li.refracted(g("snell", 1)[1])));
  { const [a, b] = g("doppler", 1); near(f(g("doppler", 0)[1]), 800); near(f(a) - 400, 400); near(400 - f(b), 133, 0.01); near(f(b), 267, 0.01); }
  near(li.refracted(g("snell", 2)[0]) - li.refracted(g("snell", 2)[1]), 14, 0.03);
  near(li.refracted(g("snell", 2)[0]), 35, 0.01); near(li.refracted(g("snell", 2)[1]), 21, 0.01);
  { const near6 = li.image(g("lens", 0)[1]), [a, b] = g("lens", 1), hollow = li.image(g("lens", 2)[1]); assert.ok(near6.d < 0 && near6.m > 1); near(li.image(a).d, 20); near(li.image(b).d, 12); assert.ok(hollow.d < 0 && hollow.m > 0 && hollow.m < 1); }
  near(ratio(li.spacing, g("slits", 0)), 2); assert.ok(ratio(li.spacing, g("slits", 1)) > 1.4);
});

const says = (id: string, v: Values): string => { const l = li.LIGHT.find((x) => x.id === id)!; return l.says({ ...startOf(l), ...v }); };
const draw = (id: string, v: Values): string => { const l = li.LIGHT.find((x) => x.id === id)!; return l.draw({ ...startOf(l), ...v }, 0); };
test("the lines under the drawings of sound and light hold at the ends and between the steps", () => {
  for (const v_s of [-250, -5, -1, -0.2, 0.2, 1, 5, 250]) { const s = says("doppler", { v_s }); assert.doesNotMatch(s, /: 1 times|at rest/); assert.equal(/less than 1%/.test(s), v_s > 0 && 340 / (340 - v_s) < 1.005, s); }
  assert.match(says("doppler", { v_s: 0 }), /at rest/);
  assert.match(says("snell", { n_1: 1.3, n_2: 1.3 }), /are equal/); assert.doesNotMatch(draw("snell", { n_1: 1.3, n_2: 1.3 }), /pp-faint/); assert.match(draw("snell", { n_1: 1, n_2: 1.52 }), /pp-faint/);
  assert.match(says("snell", { n_1: 1, n_2: 1.000293 }), /almost equal/); assert.match(says("snell", { n_1: 1.000293, n_2: 1, theta_1: 89 }), /No light gets through/);
  assert.match(says("lens", { d_o: 20, f: 10 }), /upside down, the same height as the object\./); assert.match(says("lens", { d_o: 20.02, f: 10 }), /about the same height/);
  assert.match(says("lens", { d_o: 10 + 1e-14, f: 10 }), /never meet/); assert.match(says("lens", { d_o: 5, f: 4 }), /Its tip lies beyond/); assert.match(says("lens", { d_o: 10.5, f: 10 }), /It lies beyond/);
  assert.match(says("slits", { m: 3, d: 0.15 }), /three whole wavelengths.*It lies beyond/); assert.doesNotMatch(says("slits", { m: 3 }), /beyond/); assert.match(says("slits", { m: 2 + 1e-12 }), /two whole/);
  assert.equal(li.LIGHT.find((l) => l.id === "slits")!.controls.find((c) => c.s === "m")!.whole, true);
});
