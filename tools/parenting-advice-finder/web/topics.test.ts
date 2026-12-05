// Checks every topic module follows the agreement and writing rules in ../DECISIONS.md, and that references.json
// matches the age page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPICS, citationOrder } from "./age-0-3m.ts";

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

test("references.json is in the order the page first cites them (IEEE numbering)", () => {
  assert.deepEqual(ids, citationOrder());
});
