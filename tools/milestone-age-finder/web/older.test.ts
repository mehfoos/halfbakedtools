// Checks that the 2 to 5 years data is well formed and agrees with references.json. The ages themselves are checked
// against the owner's copies (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS_2_5, AREAS_2_5, KINDS_2_5, SPAN_2_5, BANDS_2_5, byAge2, undated2, citationOrder2 } from "./older.ts";
import { SECTIONS } from "./milestones.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string; ownerCopy?: { sha256?: string }[] }[] };
const ids = references.sources.map((s) => s.id);
const rows = SECTIONS_2_5.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("18 milestones, each in a known area, with rows, an introduction, and ids not used on the birth to 2 pages", () => {
  assert.equal(SECTIONS_2_5.length, 18);
  const first = new Set(SECTIONS.map((s) => s.id));
  for (const s of SECTIONS_2_5) {
    assert.ok(s.area in AREAS_2_5, `${s.id}: unknown area`);
    assert.ok(!first.has(s.id), `${s.id}: id also used on the birth to 2 pages`);
    assert.ok(s.rows.length >= 3, `${s.id}: fewer than 3 bodies`);
    for (const k of ["short", "title", "intro"] as const) assert.ok(s[k].trim(), `${s.id}: missing ${k}`);
  }
});

test("every row names a body, an age, a known kind, a description and sources that are in references.json with a checksum", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    for (const k of ["body", "age", "what"] as const) assert.ok(r[k].trim(), `${where}: missing ${k}`);
    assert.ok(r.kind in KINDS_2_5, `${where}: unknown kind`);
    assert.ok(r.refs.length > 0, `${where}: no source`);
  }
  for (const id of citationOrder2()) {
    const ref = references.sources.find((x) => x.id === id);
    assert.ok(ref, `${id}: not in references.json`);
    assert.ok(ref!.ownerCopy?.every((c) => /^[0-9a-f]{64}$/.test(c.sha256 ?? "")), `${id}: owner's copy has no checksum`);
  }
});

test("a body appears once in each milestone's list", () => {
  for (const s of SECTIONS_2_5) assert.equal(new Set(s.rows.map((r) => r.body)).size, s.rows.length, s.id);
});

test("every number drawn is on the 2 to 5 years scale and in the row's own text", () => {
  // Ages the text gives in years, as months.
  const months = (text: string): number[] => {
    const out = new Set<number>();
    for (const m of text.matchAll(/(\d+(?:\.\d+)?) months?/g)) out.add(Number(m[1]));
    for (const m of text.matchAll(/(\d+)(?: to (\d+))? years?/g)) { out.add(Number(m[1]) * 12); if (m[2]) out.add(Number(m[2]) * 12); }
    for (const m of text.matchAll(/(\d+) to (\d+(?:\.\d+)?) months/g)) { out.add(Number(m[1])); out.add(Number(m[2])); }
    for (const m of text.matchAll(/(\d+), (\d+) and (\d+) years/g)) for (const g of [1, 2, 3]) out.add(Number(m[g]) * 12);
    for (const m of text.matchAll(/(\d+) and (\d+) years/g)) for (const g of [1, 2]) out.add(Number(m[g]) * 12);
    return [...out];
  };
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    const said = months(`${r.age} ${r.what}`);
    for (const m of [...(r.range ?? []), ...(r.points ?? [])]) {
      assert.ok(m >= SPAN_2_5.from && m <= SPAN_2_5.to, `${where}: ${m} is off the scale`);
      assert.ok(said.includes(m), `${where}: ${m} is drawn but not in the row's text`);
    }
    if (r.range) assert.ok(r.range[0] < r.range[1], `${where}: empty range`);
    for (const m of r.seekAt ?? []) assert.ok(months(r.seek ?? "").includes(m), `${where}: seek-advice age ${m} is not in its line`);
    if (!r.range && !r.points?.length) assert.ok(r.undrawn, `${where}: no marks and no reason given`);
  }
});

test("bands cover 2 to 5 years and every row is in a band or listed as having no age on the scale", () => {
  assert.equal(BANDS_2_5[0].from, 24);
  assert.equal(BANDS_2_5.at(-1)!.to, 60);
  for (let i = 1; i < BANDS_2_5.length; i++) assert.equal(BANDS_2_5[i].from, BANDS_2_5[i - 1].to);
  const placed = new Set(byAge2().flatMap((v) => v.groups.flatMap((g) => g.rows)));
  for (const r of undated2().map((u) => u.row)) placed.add(r);
  for (const { s, r } of rows) assert.ok(placed.has(r), `${s}: ${r.body} is in no band`);
  const atFive = byAge2().at(-1)!.groups.flatMap((g) => g.rows).filter((r) => r.points?.includes(60));
  assert.ok(atFive.length > 0, "5 year points are in the 4 to 5 years band");
  assert.ok(byAge2().at(-1)!.seek.length > 0, "5 year seek ages are in the 4 to 5 years band");
});
