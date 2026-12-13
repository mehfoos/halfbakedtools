import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PRESETS } from "./presets.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources.map((s: { id: string }) => s.id);

test("every preset cites a listed source and has one kind of size at most", () => {
  const ids = new Set<string>();
  for (const p of PRESETS) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.ok(refs.includes(p.source), `${p.id}: ${p.source}`);
    const kinds = [p.widthMm, p.px, p.ratio].filter(Boolean).length;
    assert.ok(kinds <= 1, p.id);
    if (p.widthMm) assert.ok(p.heightMm && p.heightMm > 0, p.id);
    if (p.headPct) assert.ok(p.headPct[0] > 0 && p.headPct[1] <= 100 && p.headPct[0] <= p.headPct[1], p.id);
    if (p.headMm) assert.ok(p.heightMm && p.headMm[1] < p.heightMm, p.id);
    // a preset either says the office takes the photo, or gives something to make or check
    assert.ok(p.officeOnly || kinds || p.noCrop, p.id);
    assert.ok(Object.keys(p.quotes).length > 0, p.id);
  }
});
