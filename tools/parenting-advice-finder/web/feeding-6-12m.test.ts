// Checks the feeding 6–12 months first pass on its own, until an age page imports it (then topics.test.ts covers it).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPIC, POINTS, BODIES, SIGNPOSTS, FRESHNESS_FLAGS, NEW_REFERENCES, labelFor, bodiesOf, refsOf, BODY } from "./feeding-6-12m.ts";

const ids = (JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]).map((r) => r.id);
const fresh = NEW_REFERENCES.map((r) => r.id);

test("feeding 6–12m: every reference is in references.json or listed as new, and none is both", () => {
  for (const r of BODIES.flatMap((b) => b.refs)) assert.ok(ids.includes(r) !== fresh.includes(r), `${r}: in neither list, or in both`);
  for (const r of fresh) assert.ok(BODIES.some((b) => b.refs.includes(r)), `${r}: listed as new but no body uses it`);
  for (const f of FRESHNESS_FLAGS) assert.ok(BODY[f.body].refs.includes(f.ref), `${f.ref}: flagged for the wrong body`);
});

test("feeding 6–12m: every point names its bodies and only their own references", () => {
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
    // A page can be cited by the signpost alone (HSE "How to start weaning", which counts on no point: see DECISIONS.md).
    const cites = (says: Record<string, string[] | true>) => b.code in says && refsOf(says as never, b.code).includes(r);
    assert.ok(POINTS.some((p) => cites(p.says)) || SIGNPOSTS.some((s) => cites(s.says)), `${r} is never cited`);
  }
});

test("feeding 6–12m: every point is shown, and detail and ranges are only for bodies that say it", () => {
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

test("feeding 6–12m: safety points are marked and also filed under the safety theme", () => {
  for (const p of POINTS.filter((x) => x.section === "safety")) {
    assert.ok(p.safety, `${p.id}: safety section but not marked safety`);
    assert.ok(p.alsoIn?.includes("safety"), `${p.id}: not filed under the safety theme`);
  }
});
