// Checks that the puberty data is well formed and agrees with references.json. The ages themselves are checked against
// the owner's copies (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS_PUB, KINDS_PUB, SPAN_PUB, citationOrderPub } from "./puberty.ts";
import { SECTIONS } from "./milestones.ts";
import { SECTIONS_2_5 } from "./older.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string; ownerCopy?: { sha256?: string }[] }[] };
const rows = SECTIONS_PUB.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("3 topics with rows, an introduction, and ids not used on the other pages", () => {
  assert.equal(SECTIONS_PUB.length, 3);
  const other = new Set([...SECTIONS, ...SECTIONS_2_5].map((s) => s.id));
  for (const s of SECTIONS_PUB) {
    assert.ok(!other.has(s.id), `${s.id}: id also used on another page`);
    assert.ok(s.rows.length >= 2, `${s.id}: fewer than 2 bodies`);
    for (const k of ["short", "title", "intro"] as const) assert.ok(s[k].trim(), `${s.id}: missing ${k}`);
  }
});

test("every row names a body, an age, a known kind, a description and sources that are in references.json with a checksum", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    for (const k of ["body", "age", "what"] as const) assert.ok(r[k].trim(), `${where}: missing ${k}`);
    assert.ok(r.kind in KINDS_PUB, `${where}: unknown kind`);
    assert.ok(r.refs.length > 0, `${where}: no source`);
  }
  for (const id of citationOrderPub()) {
    const ref = references.sources.find((x) => x.id === id);
    assert.ok(ref, `${id}: not in references.json`);
    assert.ok(ref!.ownerCopy?.length && ref!.ownerCopy.every((c) => /^[0-9a-f]{64}$/.test(c.sha256 ?? "")), `${id}: owner's copy has no checksum`);
  }
});

test("a body appears once in each topic's list", () => {
  for (const s of SECTIONS_PUB) assert.equal(new Set(s.rows.map((r) => r.body)).size, s.rows.length, s.id);
});

test("every number drawn is on the 6 to 18 years scale and in the row's own text", () => {
  // Ages the text gives in years, as months.
  const months = (text: string): number[] => {
    const out = new Set<number>();
    for (const m of text.matchAll(/(\d+)(?: to (\d+))? years?/g)) { out.add(Number(m[1]) * 12); if (m[2]) out.add(Number(m[2]) * 12); }
    for (const m of text.matchAll(/(\d+) and (\d+) years/g)) for (const g of [1, 2]) out.add(Number(m[g]) * 12);
    return [...out];
  };
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    const said = months(`${r.age} ${r.what}`);
    for (const m of [...(r.range ?? []), ...(r.points ?? [])]) {
      assert.ok(m >= SPAN_PUB.from && m <= SPAN_PUB.to, `${where}: ${m} is off the scale`);
      assert.ok(said.includes(m), `${where}: ${m} is drawn but not in the row's text`);
    }
    if (r.range) assert.ok(r.range[0] < r.range[1], `${where}: empty range`);
    for (const m of r.seekAt ?? []) {
      assert.ok(m >= SPAN_PUB.from && m <= SPAN_PUB.to, `${where}: seek age ${m} is off the scale`);
      assert.ok(months(r.seek ?? "").includes(m), `${where}: seek-advice age ${m} is not in its line`);
    }
    if (!r.range && !r.points?.length) assert.ok(r.undrawn, `${where}: no marks and no reason given`);
  }
});
