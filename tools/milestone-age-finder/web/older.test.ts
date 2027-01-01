// Checks that the 2 to 5 years data is well formed and agrees with references.json. The ages themselves are checked
// against the owner's copies (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS_2_5, AREAS_2_5, KINDS_2_5, SPAN_2_5, BANDS_2_5, byAge2, undated2, citationOrder2, LISTED_2_5 } from "./older.ts";
import { SECTIONS, GENERAL } from "./milestones.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string; ownerCopy?: { sha256?: string }[] }[] };
const ids = references.sources.map((s) => s.id);
const rows = SECTIONS_2_5.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("19 milestones, each in a known area, with rows, an introduction, and ids not used on the birth to 2 pages", () => {
  assert.equal(SECTIONS_2_5.length, 19);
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
    for (const m of text.matchAll(/(\d+), (\d+) (?:and|or) (\d+) years/g)) for (const g of [1, 2, 3]) out.add(Number(m[g]) * 12);
    for (const m of text.matchAll(/(\d+) (?:and|or) (\d+) years/g)) for (const g of [1, 2]) out.add(Number(m[g]) * 12);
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

test("no dated seek-advice line drops out of a band: each one dated in it or before it is in its box, once", () => {
  const all = [...SECTIONS, ...SECTIONS_2_5].flatMap((s) => s.rows.filter((r) => r.seekAt?.length).map((r) => ({ name: s.short, body: r.body, seek: r.seek!, at: r.seekAt! })))
    .concat(LISTED_2_5.map((l) => ({ name: l.names[0], body: l.body, seek: l.seek, at: l.seekAt })));
  for (const v of byAge2()) {
    const last = v.band.to === 60;
    for (const l of all) {
      const here = (x: { names: string[]; body: string; seek: string }) => x.body === l.body && x.seek === l.seek && x.names.includes(l.name);
      const own = l.at.some((m) => m >= v.band.from && (m < v.band.to || (last && m === 60)));
      const past = l.at.every((m) => m < v.band.from);
      assert.equal(v.seek.filter(here).length, own ? 1 : 0, `${v.band.id}, ${l.name}, ${l.body}: own list`);
      assert.equal(v.seekEarlier.filter(here).length, past ? 1 : 0, `${v.band.id}, ${l.name}, ${l.body}: earlier list`);
    }
  }
  // The lines dated 24 months open the first band: they apply from the 2nd birthday.
  assert.deepEqual(byAge2()[0].seek.map((l) => `${l.names.join(", ")}: ${l.body}`), ["Walking: HSE (Ireland)", "Simple instructions: HSE (Ireland)", "Simple instructions: American Academy of Pediatrics", "Two words: HSE (Ireland)", "Two words: Health Promotion Board (Singapore)"]);
});

test("every reason on HSE's 3 to 5 years page is shown, at its age", () => {
  const hse = [...SECTIONS_2_5.flatMap((s) => s.rows), ...LISTED_2_5].filter((l) => l.body === "HSE (Ireland)" && l.seek);
  const shown = (re: RegExp, m: number) => assert.ok(hse.some((l) => re.test(l.seek!) && l.seekAt!.includes(m)), `${re} at ${m}`);
  for (const re of [/walk up and down stairs independently/, /cannot run or jump/, /communicate their needs/, /follow straightforward commands/]) shown(re, 36);
  for (const re of [/walk, run, climb, jump or use stairs confidently/, /catch, throw or kick a ball/, /communicate their needs/]) shown(re, 48);
  for (const re of [/walk, run, climb, jump or use stairs confidently/, /hop 5 times on 1 leg/, /stand on 1 leg for 5 seconds/, /communicate their needs/]) shown(re, 60);
  assert.match(GENERAL.hse.text, /loses skills/);
  // A line names its own source: the web page, or the book by name.
  for (const v of byAge2()) for (const l of v.seek) if (l.body === "HSE (Ireland)") assert.deepEqual(l.refs.includes("hse-my-child-2-5"), /its book My Child/.test(l.seek), l.seek);
  for (const l of LISTED_2_5) for (const id of l.refs) assert.ok(ids.includes(id), id);
});
