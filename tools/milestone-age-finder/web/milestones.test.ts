// Checks that the data file is well formed and agrees with references.json. The ages themselves are checked
// against the owner's copies of the bodies' pages (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS, AREAS, KINDS, MAX_MONTHS, citationOrder, pct, BANDS, byAge, rowInBand, undated } from "./milestones.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string }[] };
const ids = references.sources.map((s) => s.id);
const rows = SECTIONS.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("each milestone has an area, rows, an introduction and a list of bodies with no age", () => {
  assert.deepEqual(SECTIONS.map((s) => s.id), ["head", "rolling", "sitting", "crawling", "standing", "walking", "babbling", "name", "waving", "pointing", "words", "instructions", "two-words", "smile", "strangers", "hand-to-hand", "pincer", "scribble", "hidden", "eyes-follow", "sounds", "first-tooth-in"]);
  for (const s of SECTIONS) assert.ok(s.area in AREAS, `${s.id}: unknown area`);
  for (const s of SECTIONS) {
    assert.ok(s.rows.length > 0, `${s.id}: no rows`);
    for (const k of ["short", "title", "intro", "none"] as const) assert.ok(s[k].trim(), `${s.id}: missing ${k}`);
  }
});

test("every row names a body, an age, a known kind, a description and at least one source", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    for (const k of ["body", "age", "what"] as const) assert.ok(r[k].trim(), `${where}: missing ${k}`);
    assert.ok(r.kind in KINDS, `${where}: unknown kind ${r.kind}`);
    assert.ok(r.refs.length > 0, `${where}: no source`);
  }
});

test("a body appears once in each milestone's list", () => {
  for (const s of SECTIONS) {
    const bodies = s.rows.map((r) => r.body);
    assert.equal(new Set(bodies).size, bodies.length, `${s.id}: a body is listed twice`);
  }
});

test("every age drawn on the scale lies between birth and the end of the scale", () => {
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    const all = [...(r.range ?? []), ...(r.points ?? []), ...(r.ticks ?? []), ...(r.seekAt ?? [])];
    for (const m of all) assert.ok(m >= 0 && m <= MAX_MONTHS, `${where}: ${m} months is off the scale`);
    if (r.range) assert.ok(r.range[0] < r.range[1], `${where}: range is not low to high`);
    if (r.ticks) assert.ok(r.range, `${where}: percentile ticks need a range`);
    if (r.seekAt) assert.ok(r.seek, `${where}: a seek-advice age needs its line`);
  }
});

test("every number drawn on the scale is in the row's own text, so the drawing adds nothing", () => {
  const said = (text: string, m: number) => new RegExp(`(^|[^0-9.])${String(m).replace(".", "\\.")}(\\.0)?([^0-9.]|\\.?$|\\. )`).test(text);
  // Ages the text gives in words.
  const WORDS: Record<string, number[]> = { "Around the first birthday": [12], "1 year; 18 months": [12], "1 year": [12], "2 years": [24], "By 2 years": [24], "1 year; 18 months; 2 years": [12, 24], "Around 2 years": [24], "Around 1 year; about 15 months": [12], "9 months; 1 year": [12], "9 months; 1 year; 18 months": [12], "8 to 10 months; 1 year": [12], "Birth to 3 months; 4 to 7 months": [0], "Newborn; birth to 3 months": [0], "After birth; 2 to 3 months": [0], "From birth; about 3 months": [0] };
  for (const { s, r } of rows) {
    const where = `${s}: ${r.body}`;
    const text = `${r.age} ${r.what}`;
    for (const m of [...(r.range ?? []), ...(r.points ?? []), ...(r.ticks ?? [])])
      assert.ok(said(text, m) || (WORDS[r.age] ?? []).includes(m), `${where}: ${m} is drawn but not in the row's text`);
    for (const m of r.seekAt ?? []) assert.ok(said(r.seek!, m), `${where}: seek-advice age ${m} is not in its line`);
  }
});

test("WHO's bounds and percentiles are in order: lower bound, 50th, 90th, upper bound", () => {
  const who = rows.filter(({ r }) => r.kind === "bounds");
  assert.equal(who.length, 4);
  for (const { s, r } of who) {
    const [lo, hi] = r.range!;
    const [p50, p90] = r.ticks!;
    assert.ok(lo < p50 && p50 < p90 && p90 < hi, `${s}: WHO values out of order`);
  }
});

test("every source cited is in references.json, and the list starts in order of first citation", () => {
  const order = citationOrder();
  for (const id of order) assert.ok(ids.includes(id), `unknown reference ${id}`);
  assert.deepEqual(ids.slice(0, order.length), order);
});

test("positions on the scale", () => {
  assert.equal(pct(0), "0%");
  assert.equal(pct(12), "50%");
  assert.equal(pct(24), "100%");
  assert.equal(pct(7.5), "31.25%");
});

test("age bands cover birth to the end of the scale without gaps or overlaps", () => {
  assert.equal(BANDS[0].from, 0);
  assert.equal(BANDS[BANDS.length - 1].to, MAX_MONTHS);
  for (let i = 1; i < BANDS.length; i++) assert.equal(BANDS[i].from, BANDS[i - 1].to);
});

test("a row is in a band only when one of its own ages falls in it", () => {
  const row = (o: object) => ({ body: "x", age: "x", kind: "typ" as const, what: "x", refs: ["x"], ...o });
  const b = (id: string) => BANDS.find((x) => x.id === id)!;
  assert.equal(rowInBand(row({ range: [6, 8] }), b("m0-6")), false);
  assert.equal(rowInBand(row({ range: [6, 8] }), b("m6-9")), true);
  assert.equal(rowInBand(row({ range: [9, 12] }), b("m12-15")), false);
  assert.equal(rowInBand(row({ range: [12, 14] }), b("m12-15")), true);
  assert.equal(rowInBand(row({ range: [3.8, 13.5] }), b("m9-12")), true);
  assert.equal(rowInBand(row({ points: [9] }), b("m6-9")), false);
  assert.equal(rowInBand(row({ points: [24] }), b("m18-24")), true);
  assert.equal(rowInBand(row({ seekAt: [8] }), b("m6-9")), false);
});

test("every row with an age is in at least one band, and every other row is listed as having no single age", () => {
  const views = byAge();
  const placed = new Set(views.flatMap((v) => v.groups.flatMap((g) => g.rows)));
  const none = new Set(undated().map((u) => u.row));
  for (const { s, r } of rows) assert.ok(placed.has(r) !== none.has(r), `${s}: ${r.body} must be in a band or in the no-single-age list, not both`);
  const seekCount = views.reduce((n, v) => n + v.seek.length, 0);
  assert.ok(seekCount >= rows.filter(({ r }) => r.seekAt).length);
});

test("each band keeps the seek-advice lines for younger ages, apart from its own", () => {
  for (const v of byAge()) {
    const own = new Set(v.seek.map((x) => x.row));
    for (const { row } of v.seekEarlier) {
      assert.ok(!own.has(row), `${v.band.id}, ${row.body}: listed twice`);
      assert.ok(row.seekAt!.some((m) => m < v.band.from), `${v.band.id}, ${row.body}: no age before this band`);
    }
    // Nothing drops out: every line with an age up to the end of the band is in one of the two lists.
    for (const { r } of rows) if (r.seekAt?.some((m) => m < v.band.to)) assert.ok(own.has(r) || v.seekEarlier.some((x) => x.row === r), `${v.band.id}, ${r.body}`);
  }
});

test("HSE's and CDC's general lines name losing a skill, and birth to 2 shows both", async () => {
  const { GENERAL, generalLines } = await import("./milestones.ts");
  assert.match(GENERAL.hse.text, /loses skills/);
  assert.match(GENERAL.cdc.text, /has lost skills/);
  const shown = generalLines(rows.map(({ r }) => r)).map((l) => l.id);
  assert.ok(shown.includes("hse") && shown.includes("cdc"));
});

test("general seek-advice lines are kept once, apart from the rows", async () => {
  const { GENERAL } = await import("./milestones.ts");
  const { SECTIONS_2_5 } = await import("./older.ts");
  for (const s of [...SECTIONS, ...SECTIONS_2_5]) for (const r of s.rows) {
    const where = `${s.id}, ${r.body}`;
    if (r.general) assert.equal(GENERAL[r.general].body, r.body, `${where}: general line is another body's`);
    for (const g of Object.values(GENERAL)) assert.ok(!(r.seek ?? "").includes(g.text), `${where}: a general line is repeated on the row`);
  }
});

test("rows given in weeks are placed in a band only when far from its edges", async () => {
  const { WEEKS_PER_MONTH } = await import("./milestones.ts");
  for (const { r } of rows) if (r.weeks) {
    assert.ok(/week/.test(r.age), `${r.body}: weeks given but the age text has none`);
    for (const b of BANDS) for (const edge of [b.from, b.to]) for (const w of r.weeks)
      assert.ok(Math.abs(w - edge * WEEKS_PER_MONTH) >= 2, `${r.body}: ${w} weeks is too near a band edge to place without converting`);
    assert.ok(BANDS.some((b) => rowInBand(r, b)), `${r.body}: weeks row in no band`);
  }
});
