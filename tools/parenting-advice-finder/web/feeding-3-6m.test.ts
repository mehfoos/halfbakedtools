// Checks the feeding 3–6 months draft on its own, until an age page imports it (then topics.test.ts covers it).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPIC, POINTS, BODIES, SIGNPOSTS, FRESHNESS_FLAGS, NEW_REFERENCES, labelFor, bodiesOf, refsOf, BODY } from "./feeding-3-6m.ts";
import { POINTS as POINTS_0_3M } from "./feeding-0-3m.ts";

const ids = (JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]).map((r) => r.id);
const fresh = NEW_REFERENCES.map((r) => r.id);
const cited = [...POINTS, ...SIGNPOSTS];

test("feeding 3–6m: every reference is in references.json or listed as new, and none is both", () => {
  for (const r of BODIES.flatMap((b) => b.refs)) assert.ok(ids.includes(r) !== fresh.includes(r), `${r}: in neither list, or in both`);
  for (const r of fresh) assert.ok(BODIES.some((b) => b.refs.includes(r)), `${r}: listed as new but no body uses it`);
  for (const f of FRESHNESS_FLAGS) assert.ok(BODY[f.body].refs.includes(f.ref), `${f.ref}: flagged for the wrong body`);
});

test("feeding 3–6m: every point and signpost names its bodies and only their own references", () => {
  const seen = new Set<string>();
  for (const p of POINTS) {
    assert.ok(!seen.has(p.id), `duplicate point ${p.id}`); seen.add(p.id);
    assert.ok(TOPIC.sections.some((s) => s.id === p.section), `${p.id}: unknown section`);
  }
  for (const p of cited) {
    const id = "id" in p ? p.id : `signpost ${p.kind}`;
    assert.ok(bodiesOf(p.says).length > 0, `${id}: no bodies`);
    for (const c of bodiesOf(p.says)) {
      const r = refsOf(p.says, c);
      assert.ok(r.length > 0, `${id}: ${c} has no reference`);
      for (const x of r) assert.ok(BODY[c].refs.includes(x), `${id}: ${x} isn't one of ${c}'s references`);
    }
  }
  for (const b of BODIES) for (const r of b.refs) {
    assert.ok(cited.some((p) => b.code in p.says && refsOf(p.says, b.code).includes(r)), `${r} is never cited`);
  }
  for (const s of SIGNPOSTS) assert.ok(TOPIC.sections.some((x) => x.id === s.section), `signpost ${s.kind}: unknown section`);
  assert.equal(new Set(SIGNPOSTS.map((s) => s.section)).size, SIGNPOSTS.length, "the page shows one signpost per section");
});

test("feeding 3–6m: every point is shown, and detail and ranges are only for bodies that say it", () => {
  for (const p of POINTS) {
    assert.ok(labelFor(p) !== null, `${p.id}: one body and not safety-related, so it wouldn't be shown`);
    for (const c of Object.keys(p.detail ?? {})) assert.ok(c in p.says, `${p.id}: detail for ${c}`);
    for (const c of bodiesOf(p.says)) assert.ok(p.range?.[c], `${p.id}: no age range for ${c}`);
    for (const c of Object.keys(p.range ?? {})) assert.ok(c in p.says, `${p.id}: range for ${c}`);
    assert.ok(!/\s{2,}|—/.test(p.text + (p.note ?? "") + Object.values(p.detail ?? {}).join(" ")), `${p.id}: double space or em dash`);
  }
});

test("feeding 3–6m: a carried-over point repeats a real 0–3 months feeding point, word for word", () => {
  for (const p of POINTS) if (p.carriedFrom) {
    assert.deepEqual([p.carriedFrom.band, p.carriedFrom.topic], ["0-3m", "feeding"]);
    const from = POINTS_0_3M.find((x) => x.id === p.carriedFrom!.id);
    assert.ok(from, `${p.id}: carried from unknown ${p.carriedFrom.id}`);
    assert.equal(p.text, from.text, `${p.id}: wording differs from the 0–3 months point`);
  }
});

test("feeding 3–6m: the solid-foods signpost and the points that mention solid foods give no starting age", () => {
  const solids = POINTS.filter((p) => /solid/i.test(p.text));
  assert.deepEqual(solids.map((p) => p.id).sort(), ["S2", "S3"]);
  for (const p of solids) assert.ok(!/\d\s*months|\bat (around|about) \d/.test(p.text), `${p.id}: gives an age in the claim`);
});
