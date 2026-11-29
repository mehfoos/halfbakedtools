// Checks the module follows the agreement and writing rules in ../DECISIONS.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BODIES, POINTS, SIGNPOST, bodiesOf, refsOf, labelFor, citationOrder } from "./crying-0-3m.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const ids = refs.map((r) => r.id);

test("every body's references exist, and every reference belongs to a body", () => {
  const used = BODIES.flatMap((b) => b.refs);
  for (const r of used) assert.ok(ids.includes(r), `unknown reference ${r}`);
  assert.deepEqual([...used].sort(), [...ids].sort());
});

test("every point names its bodies and only their own references", () => {
  const seen = new Set<string>();
  for (const p of [...POINTS, ...Object.values(SIGNPOST)]) {
    const id = "id" in p ? (p as { id: string }).id : "signpost";
    if ("id" in p) { assert.ok(!seen.has(id), `duplicate point ${id}`); seen.add(id); }
    assert.ok(bodiesOf(p.says).length > 0, `${id}: no bodies`);
    for (const c of bodiesOf(p.says)) {
      const own = BODIES.find((b) => b.code === c)!.refs;
      for (const r of refsOf(p.says, c)) assert.ok(own.includes(r), `${id}: ${r} isn't one of ${c}'s references`);
    }
  }
});

test("labels follow the agreement rules", () => {
  for (const p of POINTS) {
    const n = bodiesOf(p.says).length;
    const label = labelFor(p);
    if (n >= 3) assert.match(label!, /^Widely agreed · \d+ independent bodies$/);
    else if (n === 2) assert.equal(label, "Agreed by 2 independent bodies");
    else assert.ok(p.safety ? /^Only .+ addresses this$/.test(label!) : label === null);
    // One body only and not safety-related: left out, so it must not be in the list at all.
    assert.ok(label !== null, `${p.id}: one body only and not safety-related, so it can't be shown`);
  }
});

test("a point's per-body detail is only for bodies that say it", () => {
  for (const p of POINTS) for (const c of Object.keys(p.detail ?? {}))
    assert.ok(c in p.says, `${p.id}: detail for ${c}, which isn't listed as saying it`);
});

test("references.json is in the order the page first cites them (IEEE numbering)", () => {
  assert.deepEqual(ids, citationOrder());
});
