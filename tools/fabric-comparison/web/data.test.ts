import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BLENDS, FIBRES, FIBRE_IDS, MEASURES, OVERALL, TENACITY, UNCLEAR, WATERPROOF, WISHES, measure, moistureRating, wetRating, wetShare, weightRating } from "./data.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const ids = refs.map((r) => r.id);

test("every statement cites a known reference, and every reference is used", () => {
  const used = [...MEASURES.flatMap((m) => Object.values(m.cells).flatMap((c) => c!.refs)), ...MEASURES.flatMap((m) => (m.cloth ?? []).flatMap((r) => r.refs)), ...WATERPROOF.flatMap((r) => r.refs), ...[...Object.values(UNCLEAR).flat(), ...OVERALL, ...BLENDS].flatMap((b) => b.refs)];
  for (const r of used) assert.ok(ids.includes(r), `unknown reference ${r}`);
  for (const id of ids) assert.ok((used as string[]).includes(id), `${id} is never cited`);
  for (const m of MEASURES) for (const [f, c] of Object.entries(m.cells)) assert.ok(c!.text && c!.refs.length, `${m.id}, ${f}`);
});

test("references are in the order they are first cited on the Compare tab", () => {
  const seen: string[] = [];
  const add = (list: readonly string[] = []) => { for (const r of list) if (!seen.includes(r)) seen.push(r); };
  for (const m of MEASURES) {
    for (const r of m.cloth ?? []) add(r.refs);
    for (const f of FIBRE_IDS) {
      add(m.cells[f]?.refs);
      if (m.id === "concerns") for (const r of UNCLEAR[f]) add(r.refs);
    }
    if (m.id === "concerns") for (const r of OVERALL) add(r.refs);
    if (m.id === "waterproof") for (const r of WATERPROOF) add(r.refs);
  }
  for (const b of BLENDS) add(b.refs);
  assert.deepEqual(ids, seen);
});

test("a measure with a wish rates every fibre it covers", () => {
  for (const m of MEASURES) for (const [f, c] of Object.entries(m.cells)) assert.equal(c!.rating !== undefined, !!m.wish, `${m.id}, ${f}`);
});

test("gaps stay gaps: fibres no source covers have no entry", () => {
  const gaps = Object.fromEntries(MEASURES.map((m) => [m.id, FIBRE_IDS.filter((f) => !m.cells[f])]).filter(([, g]) => g.length));
  assert.deepEqual(gaps, {
    warm: ["silk"], light: ["lyocell"],
    skin: ["acrylic"], odour: ["linen", "silk", "lyocell", "acrylic"], fire: ["lyocell"],
    breakdown: ["silk"], concerns: ["linen", "lyocell"],
  });
});

test("moisture ratings follow the stated limits", () => {
  assert.deepEqual([15, 14.99, 8, 7.99, 3, 2.99].map(moistureRating), [2, 1, 1, -1, -1, -2]);
  assert.deepEqual(FIBRE_IDS.map((f) => measure("moisture").cells[f]!.rating), [1, 1, 2, 1, 1, 1, -2, -1, -2]);
});

test("weight ratings follow the stated limits, and no plain fibre is rated above mixed at keeping water out", () => {
  assert.deepEqual([1.24, 1.25, 1.49, 1.5].map(weightRating), [1, 0, 0, -1]);
  assert.ok(Object.values(measure("waterproof").cells).every((c) => c!.rating! < 1));
});

test("wet strength is worked out from the printed ranges", () => {
  assert.deepEqual(wetShare(TENACITY.viscose!), [0.5, 0.5]);
  assert.deepEqual([wetRating([1, 1]), wetRating([0.75, 1.2]), wetRating([0.6, 1]), wetRating([0.51, 1]), wetRating([0.5, 0.9])], [2, 1, 0, -1, -2]);
  const text = (f: keyof typeof TENACITY) => measure("wet").cells[f]!.text;
  assert.equal(text("cotton"), "Stronger wet than dry");
  assert.equal(text("wool"), "Loses about 12 to 30% of its strength when wet");
  assert.equal(text("viscose"), "Loses about 50% of its strength when wet");
  assert.equal(text("polyester"), "Just as strong wet as dry");
});

test("wish ids are unique and don't clash with the other address settings", () => {
  const all = [...WISHES.map((w) => w.id), "tab", "fibres"];
  assert.equal(new Set(all).size, all.length);
  assert.equal(FIBRES.length, 9);
});
