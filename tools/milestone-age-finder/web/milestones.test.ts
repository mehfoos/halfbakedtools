// Checks that the data file is well formed and agrees with references.json. The ages themselves are checked
// against the owner's copies of the bodies' pages (VERIFICATION.md), not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS, KINDS, MAX_MONTHS, citationOrder, pct } from "./milestones.ts";

const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string }[] };
const ids = references.sources.map((s) => s.id);
const rows = SECTIONS.flatMap((s) => s.rows.map((r) => ({ s: s.id, r })));

test("four milestones, each with rows, an introduction and a list of bodies with no age", () => {
  assert.deepEqual(SECTIONS.map((s) => s.id), ["sitting", "crawling", "standing", "walking"]);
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
  const WORDS: Record<string, number[]> = { "Around the first birthday": [12], "1 year; 18 months": [12] };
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
