import assert from "node:assert/strict";
import { test } from "node:test";
import { ENTRIES } from "./records.ts";
import { PICTURES } from "./pictures/index.ts";
import { HIT, KEPLER, ORBITS, RACE, REACH, planet, thrown } from "./pictures/mechanics.ts";
import { GLASS, bent } from "./pictures/optics.ts";

const entry = (id: string) => ENTRIES.find((e) => e.id === id);

test("every drawing belongs to an entry, draws without gaps and has a text description", () => {
  for (const p of PICTURES) {
    for (const id of p.entries) assert.ok(entry(id), id);
    assert.ok(p.alt.length > 40 && p.caption.length > 40);
    for (const t of [0, p.still, (p.loop ?? 1) / 2]) assert.ok(!/NaN|undefined|Infinity/.test(p.draw(t)), p.title);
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
  const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} is not ${b}`);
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
