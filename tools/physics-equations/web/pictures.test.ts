import assert from "node:assert/strict";
import { test } from "node:test";
import { ENTRIES } from "./records.ts";
import { GLASS, PICTURES, REACH, bent, thrown } from "./pictures.ts";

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
