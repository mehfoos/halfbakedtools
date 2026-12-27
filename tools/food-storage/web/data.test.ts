import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BODIES, FOODS, PLACES, food, inOrder, span } from "./data.ts";
import { read, start, write } from "./state.ts";

const ids = (JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]).map((r) => r.id);

test("references: the bodies in order, then the second pages of three of them, and nothing unused", () => {
  assert.deepEqual(ids, [...BODIES.map((b) => b.ref), "fsa-facts", "csiro-handling", "hk-store"]);
});
test("every time is a sensible range from a known source, with one time per body", () => {
  for (const f of FOODS) for (const p of PLACES) {
    assert.equal(new Set(f[p].map((t) => t.body)).size, f[p].length, `${f.id}, ${p}`);
    for (const t of f[p]) assert.ok(t.from > 0 && t.to >= t.from && ids.includes(t.ref), `${f.id}, ${p}, ${t.body}`);
    assert.ok(p === "freezer" || f[p].length > 1, `${f.id} needs two bodies to compare`);
  }
});
test("every body is used", () => {
  for (const b of BODIES) assert.ok(FOODS.some((f) => PLACES.some((p) => f[p].some((t) => t.body === b.id))), b.id);
});
test("the wording matches the numbers", () => {
  const per: Record<string, number> = { hour: 1 / 24, day: 1, week: 7, month: 1, year: 12 };
  for (const f of FOODS) for (const p of PLACES) for (const t of f[p]) {
    const [, a, b, unit] = t.text.match(/^(\d+)(?: to (\d+))? (hour|day|week|month|year)s?$/)!;
    assert.equal(Number(a) * per[unit], t.from); assert.equal(Number(b ?? a) * per[unit], t.to);
    assert.equal(p === "freezer", unit === "month" || unit === "year");
  }
});
test("headings and order", () => {
  assert.equal(span(food("leftovers")!.fridge, "fridge"), "2 to 5 days");
  assert.equal(span(food("eggs")!.fridge, "fridge"), "3 to 6 weeks");
  assert.equal(span(food("bacon")!.freezer, "freezer"), "1 month");
  assert.deepEqual(inOrder(food("mince")!.fridge).map((t) => t.body), ["fi", "it", "us", "ca", "au"]);
});
test("the address keeps every choice and ignores nonsense", () => {
  const s = { tab: "all", food: "mince", place: "freezer", country: "uk" } as const;
  assert.deepEqual(read(write(s)), s);
  assert.equal(write(start()), "");
  assert.deepEqual(read("?food=x&country=x&in=x&tab=x"), start());
});
