import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { byId, CONDITIONS, saysNothingFound, PAIRS, pairOf, NO_STUDY, PRESETS, SUPPLEMENT_IDS, SUPPLEMENTS, type Fact } from "./data.ts";
import { MEDICINES } from "./medicines.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const ids = new Set(refs.map((r) => r.id));
const facts: { where: string; f: Fact }[] = [
  ...SUPPLEMENTS.flatMap((s) => [s.foodWhy, s.amount, ...(s.avoid ? [s.avoid] : []), ...(s.tip ? [s.tip] : []), ...s.warnings, ...s.forms].map((f) => ({ where: s.id, f }))),
  ...PAIRS.flatMap((p) => [...p.facts, ...Object.values(p.add ?? {})].map((f) => ({ where: `${p.a} + ${p.b}`, f }))),
  ...MEDICINES.flatMap((m) => m.notes.map((f) => ({ where: m.id, f }))),
];

test("every statement has a reference, unless it only says that nothing was found", () => {
  for (const { where, f } of facts) {
    if (!f.refs.length) assert.ok(saysNothingFound(f), `${where}: "${f.text}" has no reference`);
    for (const r of f.refs) assert.ok(ids.has(r), `${where}: unknown reference ${r}`);
  }
});

test("every reference is used", () => {
  const used = new Set(facts.flatMap(({ f }) => f.refs));
  assert.deepEqual([...ids].filter((r) => !used.has(r)), []);
});

test("supplements and pairs are listed once each, and pairs are found in either order", () => {
  assert.deepEqual(SUPPLEMENTS.map((s) => s.id), [...SUPPLEMENT_IDS]);
  assert.equal(new Set(PAIRS.map((p) => [p.a, p.b].sort().join())).size, PAIRS.length);
  for (const p of PAIRS) { assert.notEqual(p.a, p.b); assert.equal(pairOf(p.b, p.a), p); assert.ok(byId.has(p.a) && byId.has(p.b)); }
});

test("every possible pair is accounted for once: either something was found, or it was searched for and nothing was", () => {
  const key = (a: string, b: string) => [a, b].sort().join("+");
  const listed = [...PAIRS.map((p) => key(p.a, p.b)), ...NO_STUDY.map(([a, b]) => key(a, b))];
  const all = SUPPLEMENT_IDS.flatMap((a, i) => SUPPLEMENT_IDS.slice(i + 1).map((b) => key(a, b)));
  assert.deepEqual(listed.sort(), all.sort());
});

test("pairs always kept apart rest on an official source", () => {
  const apart = PAIRS.filter((p) => p.verdict === "apart");
  assert.deepEqual(apart.map((p) => `${p.a}+${p.b}`), ["calcium+iron", "iron+zinc", "iron+magnesium"]);
  for (const p of apart) { assert.equal(p.evidence, "official"); assert.ok(p.facts[0].refs.every((r) => /^(ods|nhs)-/.test(r))); }
});

test("medicine notes rest on official sources, and no note calls a combination safe", () => {
  assert.equal(new Set(MEDICINES.map((m) => m.id)).size, MEDICINES.length);
  for (const m of MEDICINES) for (const n of m.notes) {
    assert.ok((n.with.length || n.other) && n.refs.every((r) => /^(ods|nhs)-/.test(r)), m.id);
    assert.doesNotMatch(`${n.text} ${n.gap ?? ""}`, /\bsafe\b|\bfine\b|no problem/i, m.id);
  }
});

test("the safety points an independent check asked for stay in", () => {
  const warned = (id: string, who: string) => SUPPLEMENTS.find((s) => s.id === id)!.warnings.find((w) => w.who?.some((c) => c === who));
  for (const [id, who] of [["vitamin-a", "pregnant"], ["iron", "iron"], ["vitamin-c", "iron"], ["vitamin-k", "warfarin"], ["vitamin-a", "smoke"], ["vitamin-a", "bones"]])
    assert.ok(warned(id, who)?.never, `${id}: ${who}`);
  for (const [id, who] of [["omega-3", "pregnant"], ["vitamin-d", "kidney"], ["vitamin-d", "calcium"], ["calcium", "kidney"], ["folate", "b12"], ["folate", "cancer"], ["copper", "wilson"]])
    assert.ok(warned(id, who), `${id}: ${who}`);
  assert.match(warned("vitamin-k", "warfarin")!.also!, /don't stop suddenly/);
  const used = new Set(SUPPLEMENTS.flatMap((s) => s.warnings.flatMap((w) => w.who ?? [])));
  assert.deepEqual(Object.keys(CONDITIONS).filter((c) => !used.has(c as never)), []);
  assert.equal(pairOf("calcium", "vitamin-d")!.verdict, "dose");
  assert.equal(pairOf("folate", "vitamin-b12")!.verdict, "dose");
});

test("ready-made tablets hold known supplements", () => {
  for (const p of PRESETS) for (const id of p.parts) assert.ok(byId.has(id), `${p.id}: ${id}`);
});
