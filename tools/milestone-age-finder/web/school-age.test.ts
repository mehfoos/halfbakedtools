// Checks that the school-age data is well formed and agrees with references.json. The ages themselves are checked
// against the owner's copies (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS_SA, KINDS_SA, SPAN_SA, GROUPS, citationOrderSA } from "./school-age.ts";
import { SECTIONS } from "./milestones.ts";
import { SECTIONS_2_5 } from "./older.ts";
import { SECTIONS_PUB } from "./puberty.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string; ownerCopy?: { sha256?: string }[] }[] };
const rows = SECTIONS_SA.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("15 topics in known groups, each with 3 or more bodies, and ids not used on the other pages", () => {
  assert.equal(SECTIONS_SA.length, 15);
  const other = new Set([...SECTIONS, ...SECTIONS_2_5, ...SECTIONS_PUB].map((s) => s.id));
  for (const s of SECTIONS_SA) {
    assert.ok(!other.has(s.id), `${s.id}: id also used on another page`);
    assert.ok(s.group in GROUPS, `${s.id}: unknown group`);
    assert.ok(s.rows.length >= 3, `${s.id}: fewer than 3 bodies`);
    for (const k of ["short", "title", "intro"] as const) assert.ok(s[k].trim(), `${s.id}: missing ${k}`);
  }
});

test("every row names a body, an age, a known kind, a description and sources that are in references.json with a checksum", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    for (const k of ["body", "age", "what"] as const) assert.ok(r[k].trim(), `${where}: missing ${k}`);
    assert.ok(r.kind in KINDS_SA, `${where}: unknown kind`);
    assert.ok(r.refs.length > 0, `${where}: no source`);
  }
  for (const id of citationOrderSA()) {
    const ref = references.sources.find((x) => x.id === id);
    assert.ok(ref, `${id}: not in references.json`);
    assert.ok(ref!.ownerCopy?.length && ref!.ownerCopy.every((c) => /^[0-9a-f]{64}$/.test(c.sha256 ?? "")), `${id}: owner's copy has no checksum`);
  }
});

test("a body appears once in each topic's list", () => {
  for (const s of SECTIONS_SA) assert.equal(new Set(s.rows.map((r) => r.body)).size, s.rows.length, s.id);
});

// Ages the text gives, as months: "6 years", "5 to 7 years", "5 and 6 years", "5 or 6 years", "69 months".
const months = (text: string): number[] => {
  const out = new Set<number>();
  for (const m of text.matchAll(/(\d+)(?: (?:to|and|or) (\d+))? years?/g)) { out.add(Number(m[1]) * 12); if (m[2]) out.add(Number(m[2]) * 12); }
  for (const m of text.matchAll(/(\d+(?:\.\d+)?) months/g)) out.add(Number(m[1]));
  return [...out];
};

test("every number drawn is on the 4 to 16 years scale and in the row's own text", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    const said = months(`${r.age} ${r.what}`);
    for (const m of [...(r.range ?? []), ...(r.points ?? [])]) {
      assert.ok(m >= SPAN_SA.from && m <= SPAN_SA.to, `${where}: ${m} is off the scale`);
      assert.ok(said.includes(m), `${where}: ${m} is drawn but not in the row's text`);
    }
    if (r.range) assert.ok(r.range[0] < r.range[1], `${where}: empty range`);
    for (const m of r.seekAt ?? []) {
      assert.ok(m >= SPAN_SA.from && m <= SPAN_SA.to, `${where}: seek age ${m} is off the scale`);
      assert.ok(months(r.seek ?? "").includes(m), `${where}: seek-advice age ${m} is not in its line`);
    }
    if (!r.range && !r.points?.length) assert.ok(r.undrawn, `${where}: no marks and no reason given`);
  }
});

test("no row starts before 5 years, except a body's own range that runs past 5", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    for (const m of r.points ?? []) assert.ok(m >= 60, `${where}: dot at ${m} months is before 5 years`);
    for (const m of r.seekAt ?? []) assert.ok(m >= 60, `${where}: seek-advice age ${m} is before 5 years`);
    if (r.range && r.range[0] < 60) assert.ok(r.range[1] > 60, `${where}: range ends by 5 years`);
  }
});

test("a \"Not before\" row never says children can do it by that age", () => {
  for (const { s, r } of rows) if (r.kind === "until") assert.ok(/until|under/i.test(r.what) && !r.seekAt, `${s}: ${r.body}`);
});

test("the test's reading of ages works on the forms used", () => {
  assert.deepEqual(months("Around 5 or 6 years").sort(), [60, 72]);
  assert.deepEqual(months("15% at 5 and 7 years; under 1% by 15 years").sort((a, b) => a - b), [60, 84, 180]);
  assert.deepEqual(months("69 months"), [69]);
});
