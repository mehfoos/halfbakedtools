// Checks the safety at play 3–5y first pass on its own, until an age page imports it (then topics.test.ts covers it).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  TOPIC, POINTS, BODIES, FRESHNESS_FLAGS, NEW_REFERENCES, labelFor, bodiesOf, refsOf, BODY,
  SPANS, NOT_COUNTED, NOT_COUNTED_SPANS, AGE_STATED, BAND_MONTHS, TOPIC_AGE,
} from "./safety-3-5y.ts";

const ids = (JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]).map((r) => r.id);
const fresh = NEW_REFERENCES.map((r) => r.id);

test("safety at play 3–5y: every reference is in references.json or listed as new, and none is both", () => {
  for (const r of BODIES.flatMap((b) => b.refs)) assert.ok(ids.includes(r) !== fresh.includes(r), `${r}: in neither list, or in both`);
  for (const r of fresh) assert.ok(BODIES.some((b) => b.refs.includes(r)), `${r}: listed as new but no body uses it`);
  for (const f of FRESHNESS_FLAGS) assert.ok(BODY[f.body].refs.includes(f.ref), `${f.ref}: flagged for the wrong body`);
});

test("safety at play 3–5y: every point names its bodies and only their own references", () => {
  const seen = new Set<string>();
  for (const p of POINTS) {
    assert.ok(!seen.has(p.id), `duplicate point ${p.id}`); seen.add(p.id);
    assert.ok(TOPIC.sections.some((s) => s.id === p.section), `${p.id}: unknown section`);
    assert.ok(bodiesOf(p.says).length > 0, `${p.id}: no bodies`);
    for (const c of bodiesOf(p.says)) {
      const r = refsOf(p.says, c);
      assert.ok(r.length > 0, `${p.id}: ${c} has no reference`);
      for (const x of r) assert.ok(BODY[c].refs.includes(x), `${p.id}: ${x} isn't one of ${c}'s references`);
    }
  }
  for (const b of BODIES) for (const r of b.refs) {
    assert.ok([...POINTS, ...TOPIC.signposts].some((p) => b.code in p.says && refsOf(p.says, b.code).includes(r)), `${r} is never cited`);
  }
});

test("safety at play 3–5y: every point is shown, and detail and ranges are only for bodies that say it", () => {
  for (const p of POINTS) {
    assert.ok(labelFor(p) !== null, `${p.id}: one body and not safety-related, so it wouldn't be shown`);
    for (const c of Object.keys(p.detail ?? {})) assert.ok(c in p.says, `${p.id}: detail for ${c}`);
    for (const c of Object.keys(p.range ?? {})) assert.ok(c in p.says, `${p.id}: range for ${c}`);
    if (p.differ) {
      assert.equal(p.differ.length, 2, `${p.id}: a "Bodies differ" point has exactly two sides`);
      for (const d of p.differ) assert.ok(d.bodies.length >= 2, `${p.id}: each side needs at least two bodies`);
      assert.deepEqual([...p.differ.flatMap((d) => d.bodies)].sort(), [...bodiesOf(p.says)].sort(), `${p.id}: the sides list exactly the bodies that say it`);
    }
    assert.ok(!/\s{2,}|—/.test(p.text + (p.note ?? "") + Object.values(p.detail ?? {}).join("")), `${p.id}: double space or em dash`);
  }
});

// The safeguard for wide age bands (owner's decision, 6 Dec 2026).
type Span = [number, number] | null;
const [FROM, TO] = BAND_MONTHS;
const MONTHS = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
const covers = (spans: Span[], m: number) => spans.some((s) => s === null || (s[0] <= m && m < s[1]));

test("safety at play 3–5y safeguard: the bodies counted on a point share an age", () => {
  for (const p of POINTS) {
    const sp = SPANS[p.id];
    assert.ok(sp, `${p.id}: no age spans`);
    assert.deepEqual(Object.keys(sp).sort(), [...bodiesOf(p.says)].sort(), `${p.id}: spans are for exactly the counted bodies`);
    for (const c of bodiesOf(p.says)) assert.ok(MONTHS.some((m) => covers(sp[c]!, m)), `${p.id}: ${c}'s pages are outside 3–5 years`);
    assert.ok(MONTHS.some((m) => bodiesOf(p.says).every((c) => covers(sp[c]!, m))), `${p.id}: the counted bodies' pages share no age`);
  }
  for (const n of NOT_COUNTED) {
    const p = POINTS.find((x) => x.id === n.point);
    assert.ok(p, `${n.point}: unknown point`);
    assert.ok(!(n.body in p!.says), `${n.point}: ${n.body} is listed as not counted but is counted`);
    assert.ok(NOT_COUNTED_SPANS[n.point]?.[n.body], `${n.point}: no spans for ${n.body}`);
  }
});

test("safety at play 3–5y safeguard: a point states the age when its agreement holds for only part of 3–5 years", () => {
  for (const p of POINTS) {
    const all: { spans: Span[]; side?: number }[] = [
      ...bodiesOf(p.says).map((c) => ({ spans: SPANS[p.id][c]!, side: p.differ?.findIndex((d) => d.bodies.includes(c)) })),
      ...Object.values(NOT_COUNTED_SPANS[p.id] ?? {}) as { spans: Span[]; side?: number }[],
    ];
    const NEED = TOPIC_AGE ? MONTHS.filter((m) => m >= TOPIC_AGE.from && m < TOPIC_AGE.to) : MONTHS;
    const holds = MONTHS.filter((m) => {
      const here = all.filter((b) => covers(b.spans, m));
      if (p.differ) return p.differ.every((_, i) => here.filter((b) => b.side === i).length >= 2);
      return here.length >= (p.safety ? 1 : 2);
    });
    assert.ok(holds.length > 0, `${p.id}: holds at no age`);
    const stated = AGE_STATED[p.id];
    if (NEED.every((m) => holds.includes(m))) { assert.equal(stated, undefined, `${p.id}: states an age but holds for the whole band or topic age`); continue; }
    assert.ok(stated, `${p.id}: holds only for months ${holds[0]} to ${holds.at(-1)! + 1}, so its text must state the age`);
    assert.equal(holds.at(-1)! - holds[0] + 1, holds.length, `${p.id}: the months it holds for have a gap`);
    assert.deepEqual([stated.from, stated.to], [holds[0], holds.at(-1)! + 1], `${p.id}: stated months`);
    assert.ok(p.text.includes(stated.words), `${p.id}: the text doesn't contain "${stated.words}"`);
  }
  for (const id of Object.keys(AGE_STATED)) assert.ok(POINTS.some((p) => p.id === id), `${id}: unknown point in AGE_STATED`);
  if (TOPIC_AGE) assert.ok(TOPIC.sections.some((s) => (s.intro ?? "").includes(TOPIC_AGE.words)), "no section intro states the age the topic is for");
});
