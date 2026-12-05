// Checks every topic module follows the agreement and writing rules in ../DECISIONS.md, and that references.json
// matches the age page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AGE_PAGES, citationOrder } from "./ages.ts";
import { BANDS } from "./bands.ts";
import { existsSync } from "node:fs";

const TOPICS = AGE_PAGES.flatMap((a) => a.topics);
const tool = JSON.parse(readFileSync(new URL("../tool.json", import.meta.url), "utf8")) as { pages: { page: string }[] };

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const ids = refs.map((r) => r.id);

test("every body's references exist, and every reference belongs to a body of some topic", () => {
  const used = new Set(TOPICS.flatMap((t) => t.bodies.flatMap((b) => b.refs)));
  for (const r of used) assert.ok(ids.includes(r), `unknown reference ${r}`);
  assert.deepEqual([...used].sort(), [...ids].sort());
});

for (const t of TOPICS) {
  test(`${t.id}: every point names its bodies and only their own references`, () => {
    const seen = new Set<string>();
    for (const p of t.points) {
      assert.ok(!seen.has(p.id), `duplicate point ${p.id}`); seen.add(p.id);
      assert.ok(t.sections.some((s) => s.id === p.section), `${p.id}: unknown section ${p.section}`);
    }
    for (const p of [...t.points, ...t.signposts]) {
      const id = "id" in p ? p.id : `signpost ${p.kind}`;
      assert.ok(t.bodiesOf(p.says).length > 0, `${id}: no bodies`);
      for (const c of t.bodiesOf(p.says)) {
        const own = t.BODY[c].refs;
        for (const r of t.refsOf(p.says, c)) assert.ok(own.includes(r), `${id}: ${r} isn't one of ${c}'s references`);
      }
    }
  });

  test(`${t.id}: labels follow the agreement rules`, () => {
    for (const p of t.points) {
      const n = t.bodiesOf(p.says).length;
      const label = t.labelFor(p);
      if (p.differ) {
        assert.equal(p.differ.length, 2, `${p.id}: two sides`);
        for (const s of p.differ) assert.ok(s.bodies.length >= 2, `${p.id}: a side has fewer than 2 bodies`);
        const all = p.differ.flatMap((s) => s.bodies);
        assert.equal(new Set(all).size, all.length, `${p.id}: a body is on both sides`);
        assert.deepEqual([...all].sort(), [...t.bodiesOf(p.says)].sort(), `${p.id}: sides don't match the bodies`);
        assert.match(label!, /^Bodies differ · .+ vs .+$/);
      } else if (n >= 3) assert.match(label!, /^Widely agreed · \d+ independent bodies$/);
      else if (n === 2) assert.equal(label, "Agreed by 2 independent bodies");
      else assert.ok(p.safety ? /^Only .+ addresses this$/.test(label!) : label === null);
      // One body only and not safety-related: left out, so it must not be in the list at all.
      assert.ok(label !== null, `${p.id}: one body only and not safety-related, so it can't be shown`);
    }
  });

  test(`${t.id}: a point's per-body detail is only for bodies that say it`, () => {
    for (const p of t.points) for (const c of Object.keys(p.detail ?? {}))
      assert.ok(c in p.says, `${p.id}: detail for ${c}, which isn't listed as saying it`);
  });
}

test("references.json is in the order the pages first cite them (IEEE numbering)", () => {
  assert.deepEqual(ids, citationOrder());
});

test("every live age band has a page, a tool.json entry and its topics; other bands have none yet", () => {
  assert.equal(new Set(BANDS.map((b) => b.id)).size, BANDS.length, "band ids are unique");
  for (const b of BANDS) {
    const file = existsSync(new URL(`../pages/${b.page}.astro`, import.meta.url));
    const listed = tool.pages.some((p) => p.page === b.page);
    const built = AGE_PAGES.some((a) => a.band.id === b.id);
    assert.equal(file, b.live, `${b.id}: page file`);
    assert.equal(listed, b.live, `${b.id}: tool.json entry`);
    assert.equal(built, b.live, `${b.id}: entry in AGE_PAGES`);
  }
  assert.deepEqual(AGE_PAGES.map((a) => a.band.id), BANDS.filter((b) => b.live).map((b) => b.id), "age pages are in band order");
});

test("a point's age ranges are only for bodies that say it, and a carried-over point names a real earlier point", () => {
  for (const [i, a] of AGE_PAGES.entries()) for (const t of a.topics) for (const p of t.points) {
    for (const c of Object.keys(p.range ?? {})) assert.ok(c in p.says, `${a.band.id} ${t.id} ${p.id}: range for ${c}, which isn't listed as saying it`);
    if (p.carriedFrom) {
      const from = AGE_PAGES.slice(0, i).find((x) => x.band.id === p.carriedFrom!.band);
      assert.ok(from, `${a.band.id} ${t.id} ${p.id}: carried from a band that isn't an earlier live band`);
      assert.ok(from!.topics.find((x) => x.id === p.carriedFrom!.topic)?.points.some((x) => x.id === p.carriedFrom!.id), `${a.band.id} ${t.id} ${p.id}: carried from an unknown point`);
    }
  }
});
