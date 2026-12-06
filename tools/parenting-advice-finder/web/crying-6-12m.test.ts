// Checks the crying 6–12 months first pass on its own, until an age page imports it (then topics.test.ts covers it).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPIC, POINTS, BODIES, FRESHNESS_FLAGS, NEW_REFERENCES, labelFor, bodiesOf, refsOf, BODY } from "./crying-6-12m.ts";
import { POINTS as POINTS_3_6M } from "./crying-3-6m.ts";

const ids = (JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]).map((r) => r.id);
const fresh = NEW_REFERENCES.map((r) => r.id);

test("crying 6–12m: every reference is in references.json or listed as new, and none is both", () => {
  for (const r of BODIES.flatMap((b) => b.refs)) assert.ok(ids.includes(r) !== fresh.includes(r), `${r}: in neither list, or in both`);
  for (const r of fresh) assert.ok(BODIES.some((b) => b.refs.includes(r)), `${r}: listed as new but no body uses it`);
  for (const f of FRESHNESS_FLAGS) assert.ok(BODY[f.body].refs.includes(f.ref), `${f.ref}: flagged for the wrong body`);
});

test("crying 6–12m: every point names its bodies and only their own references", () => {
  const seen = new Set<string>();
  for (const p of POINTS) {
    assert.ok(!seen.has(p.id), `duplicate point ${p.id}`); seen.add(p.id);
    assert.ok(TOPIC.sections.some((s) => s.id === p.section), `${p.id}: unknown section`);
  }
  for (const p of POINTS) {
    const id = "id" in p ? p.id : "signpost";
    assert.ok(bodiesOf(p.says).length > 0, `${id}: no bodies`);
    for (const c of bodiesOf(p.says)) {
      const r = refsOf(p.says, c);
      assert.ok(r.length > 0, `${id}: ${c} has no reference`);
      for (const x of r) assert.ok(BODY[c].refs.includes(x), `${id}: ${x} isn't one of ${c}'s references`);
    }
  }
  for (const b of BODIES) for (const r of b.refs) {
    assert.ok(POINTS.some((p) => b.code in p.says && refsOf(p.says, b.code).includes(r)), `${r} is never cited`);
  }
});

test("crying 6–12m: every point is shown, and detail and ranges are only for bodies that say it", () => {
  for (const p of POINTS) {
    assert.ok(labelFor(p) !== null, `${p.id}: one body and not safety-related, so it wouldn't be shown`);
    for (const c of Object.keys(p.detail ?? {})) assert.ok(c in p.says, `${p.id}: detail for ${c}`);
    for (const c of Object.keys(p.range ?? {})) assert.ok(c in p.says, `${p.id}: range for ${c}`);
    if (p.differ) {
      assert.equal(p.differ.length, 2, `${p.id}: a "Bodies differ" point has exactly two sides`);
      for (const d of p.differ) assert.ok(d.bodies.length >= 2, `${p.id}: each side needs at least two bodies`);
      assert.deepEqual([...p.differ.flatMap((d) => d.bodies)].sort(), [...bodiesOf(p.says)].sort(), `${p.id}: the sides list exactly the bodies that say it`);
    }
    assert.ok(!/\s{2,}|—/.test(p.text + (p.note ?? "")), `${p.id}: double space or em dash`);
  }
});

test("crying 6–12m: a carried-over point names a real 3–6 months crying point", () => {
  for (const p of POINTS) if (p.carriedFrom) {
    assert.deepEqual([p.carriedFrom.band, p.carriedFrom.topic], ["3-6m", "crying"]);
    assert.ok(POINTS_3_6M.some((x) => x.id === p.carriedFrom!.id), `${p.id}: carried from unknown ${p.carriedFrom.id}`);
  }
});
