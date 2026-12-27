import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BANDS, CONDITIONS, CONDITION_IDS, HEALTH, LISTS, MATERIAL_IDS, MIN_DATA, MISSED, PASSES, SUBSTANCES, TOGETHER, USES, WISH_IDS, citationOrder, covered, inList, passes, passesFor, wishesFor } from "./data.ts";

const refs = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];

test("references are all used, and in the order the tool first cites them", () => {
  assert.deepEqual(refs.map((r) => r.id), citationOrder());
});

test("every statement has words and at least one reference, with none repeated", () => {
  const all = [...USES.flatMap((u) => Object.values(u.cells)), ...Object.values(PASSES).flatMap((p) => Object.values(p!)), ...TOGETHER.map((t) => t.cell), ...Object.values(MISSED), ...Object.values(HEALTH), ...SUBSTANCES];
  for (const s of all) {
    assert.ok(s!.text && s!.refs.length, s!.text);
    assert.equal(new Set(s!.refs).size, s!.refs.length, s!.text);
  }
});

test("a statement is only made about a material in a list that shows it", () => {
  for (const u of USES) for (const m of Object.keys(u.cells)) assert.ok(u.lists.some((l) => (inList(l) as string[]).includes(m)), `${u.id}, ${m}`);
});

test("what gets into food: each band has its rating", () => {
  for (const m of MATERIAL_IDS) for (const c of Object.values(PASSES[m] ?? {})) assert.equal(c!.rating, BANDS[c!.band!].rating);
});

test("gaps stay gaps: what no source covers has no entry", () => {
  const gaps: Record<string, string[]> = {};
  const note = (key: string, missing: string[]) => { if (missing.length) gaps[key] = missing; };
  for (const { id: l } of LISTS) {
    for (const u of USES) if (u.lists.includes(l)) note(`${l}: ${u.id}`, inList(l).filter((m) => !u.cells[m]));
    for (const x of CONDITION_IDS) note(`${l}: ${x}`, inList(l).filter((m) => !PASSES[m]?.[x]));
  }
  assert.deepEqual(gaps, {
    "pan: nonstick": ["aluminium", "anodised", "copper"], "pan: oven": ["aluminium", "anodised", "copper"],
    "pan: even": ["ceramic-coating"], "pan: light": ["copper", "ptfe", "ceramic-coating"], "pan: searing": ["anodised", "copper"],
    "pan: acid": ["carbon-steel"], "pan: hot": ["anodised", "carbon-steel"], "pan: fatty": inList("pan"),
    "pan: long": ["anodised", "cast-iron", "carbon-steel", "ptfe", "ceramic-coating"], "pan: worn": ["cast-iron", "carbon-steel", "enamel"],
    "box: oven": ["aluminium"], "box: dishwasher": ["melamine"], "box: microwave": ["silicone"],
    "box: freezer": ["enamel", "melamine", "silicone"], "box: fridge": ["enamel", "melamine", "silicone"],
    "box: thermal": ["aluminium", "stainless", "enamel", "silicone"], "box: acid": ["silicone"],
    "box: fatty": ["aluminium", "stainless", "enamel", "glass", "glazed-ceramic", "melamine"],
    "box: long": ["glazed-ceramic", "melamine", "silicone"], "box: worn": ["enamel", "glass"],
  });
});

test("a condition is a wish only where enough materials have data, so fatty food isn't one", () => {
  for (const { id: l } of LISTS) {
    for (const w of passesFor(l)) assert.ok(covered(l, w.condition!) >= MIN_DATA);
    assert.ok(!passesFor(l).some((w) => w.condition === "fatty"));
  }
});

test("advice for two conditions together applies only when both are chosen", () => {
  assert.equal(passes("polypropylene", "long", ["long"])!.band, "care");
  assert.equal(passes("polypropylene", "long", ["long", "fatty"])!.band, "against");
  assert.equal(passes("cast-iron", "long", ["long"]), undefined);
  assert.equal(passes("cast-iron", "long", ["acid", "long"])!.band, "against");
});

test("wish ids are unique and don't clash with the other address settings", () => {
  const all = [...USES.map((u) => u.id), ...CONDITIONS.map((x) => x.id), "list", "tab", "materials", "touch"];
  assert.equal(new Set(all).size, all.length);
  for (const { id: l } of LISTS) for (const w of wishesFor(l)) assert.ok(WISH_IDS.includes(w.id));
});
