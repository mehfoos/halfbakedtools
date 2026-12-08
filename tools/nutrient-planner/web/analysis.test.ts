// Missing food data is never turned into zero (AGENTS.md, principle 2): a day's totals count the
// foods that have no value, targets that can't be confirmed say so, and a nutrient with no data at all is "NA".
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyse, dayBounds, gapsOf, gapWords, tally, totals, useRangeEnergy } from "./analysis.ts";
import { barRows, type StandardDay } from "./chart-axes.ts";
import type { Food, ResolvedTarget } from "./solver.ts";

const food = (id: string, per100g: Record<string, number>) => ({ id, name: id, per100g }) as unknown as Food;
const meta = new Map([["iron", { label: "Iron", unit: "mg" }], ["sodium", { label: "Sodium", unit: "mg" }], ["zinc", { label: "Zinc", unit: "mg" }], ["energy", { label: "Energy", unit: "kcal" }]]);
const target = (key: string, b: { min?: number; max?: number }) => ({ key, label: key, unit: "", ...b }) as unknown as ResolvedTarget;
const day = (items: { food: Food; grams: number }[], targets: ResolvedTarget[]) =>
  analyse(totals(items, ["energy", "iron", "sodium", "zinc"]), targets, new Set(), meta, new Set(), gapsOf(items, ["energy", "iron", "sodium", "zinc"]));

const withData = { food: food("a", { energy: 100, iron: 2, sodium: 400 }), grams: 100 };
const noIron = { food: food("b", { energy: 100, sodium: 300 }), grams: 100 };
const noData = { food: food("c", { energy: 100 }), grams: 100 };

test("gaps: foods with no value are counted, and foods eaten in zero grams are ignored", () => {
  const g = gapsOf([withData, noIron, { ...noData, grams: 0 }], ["iron", "sodium"]);
  assert.deepEqual(g.iron, { missing: 1, of: 2 });
  assert.deepEqual(g.sodium, { missing: 0, of: 2 });
});

test("a minimum already reached by the known amounts is met, whatever the missing foods hold", () => {
  const r = day([withData, noIron], [target("iron", { min: 2 })]).byKey.get("iron")!;
  assert.equal(r.status, "met");
  assert.equal(r.missing, 1);
});

test("a minimum not reached is 'unclear', not 'short', when some foods have no data", () => {
  const rep = day([withData, noIron], [target("iron", { min: 10 })]);
  const r = rep.byKey.get("iron")!;
  assert.equal(r.status, "unclear");
  assert.equal(r.value, 2);                 // the known amount, not an estimate
  assert.equal(rep.shortfalls.length, 0);
  assert.deepEqual(rep.unclear.map((x) => x.key), ["iron"]);
  // with complete data the same amount is a real shortfall
  assert.equal(day([withData], [target("iron", { min: 10 })]).byKey.get("iron")!.status, "low");
});

test("a row with both a minimum and a limit stays 'met' for the minimum; only 'over' overrides it", () => {
  const both = (max: number) => day([withData, noData], [target("sodium", { min: 100, max })]).byKey.get("sodium")!;
  assert.equal(both(2000).status, "met");
  assert.equal(both(300).status, "over");
});

test("a limit is never 'within' when some foods have no data, but 'over' is certain once the known amounts pass it", () => {
  const limit = (max: number) => day([withData, noData], [target("sodium", { max })]).byKey.get("sodium")!;   // one food has no sodium value
  assert.equal(limit(2000).status, "unclear");
  assert.equal(limit(300).status, "over");   // the known 400 already exceeds it
  assert.equal(day([withData], [target("sodium", { max: 2000 })]).byKey.get("sodium")!.status, "within");
});

test("a nutrient no food in the day has data for is NA: no percentage, not counted as met or short", () => {
  const rep = day([withData, noData], [target("zinc", { min: 8 })]);
  const r = rep.byKey.get("zinc")!;
  assert.equal(r.status, "na");
  assert.equal(r.pctOfMin, undefined);
  assert.equal(rep.minCount, 0);
  assert.deepEqual(rep.noData.map((x) => x.key), ["zinc"]);
});

const only = (rep: ReturnType<typeof day>): StandardDay => ({ id: "uk", label: "UK", rep, sources: new Map() });
const rowsOf = (rep: ReturnType<typeof day>, keys: string[]) => barRows(keys, only(rep), [], { showOthers: false, adult: true, fmt: (v) => String(v), cite: () => "" });

test("charts: a lower bound is drawn as 'at least' and can't confirm a shortfall", () => {
  const rep = day([withData, noIron], [target("iron", { min: 10 }), target("sodium", { min: 100 })]);
  const rows = rowsOf(rep, ["iron", "sodium"]);
  assert.deepEqual(rows.map((r) => r.key), ["iron", "sodium"]);
  assert.equal(rows[0].atLeast, true);
  assert.equal(rows[0].status, "unk");
  assert.match(rows[0].detail.join(" "), /UK: at least 2 mg; target at least 10 mg: at least 20% \? can't confirm/);
  assert.equal(rows[1].status, "met");
});

// The pipeline only works out a derived value when every part is known (build_foods.py, derive).
test("food data: derived values exist only where all their parts do", () => {
  const d = JSON.parse(readFileSync(new URL("../data/foods/foods.json", import.meta.url), "utf8"));
  const at = (k: string) => d.keys.indexOf(k);
  const has = (f: { v: (number | null)[] }, k: string) => f.v[at(k)] !== null;
  const parts: Record<string, string[]> = { epaDha: ["epa", "dha"], niacinNE: ["niacinPreformed", "tryptophan"], metCys: ["methionine", "cystine"], pheTyr: ["phenylalanine", "tyrosine"], salt: ["sodium"] };
  for (const [derived, needs] of Object.entries(parts)) {
    for (const f of d.foods) {
      assert.equal(has(f, derived), needs.every((k) => has(f, k)), `${f.name}: ${derived}`);
    }
  }
});

test("a nutrient with no data in the day is an NA row, never a bar at zero", () => {
  const rep = day([noData], [target("iron", { min: 8 }), target("sodium", { max: 2300 })]);
  const rows = rowsOf(rep, ["iron", "sodium"]);
  assert.deepEqual(rows.map((r) => [r.key, r.status, r.kind]), [["iron", "na", "min"], ["sodium", "na", "max"]]);
  assert.match(rows[0].detail[0], /NA, not zero/);
});

test("counts say how many minimums are met, how many can't be confirmed and how many are NA", () => {
  const rep = day([withData, noIron, noData], [target("iron", { min: 5 }), target("sodium", { min: 100 }), target("zinc", { min: 1 })]);
  const t = tally(["iron", "sodium", "zinc"].map((k) => rep.byKey.get(k)!));
  assert.deepEqual(t, { met: 1, of: 2, unclear: 1, na: 1 }); // sodium met; iron unclear (some foods lack it); zinc NA
  assert.equal(gapWords(t), "1 unclear · 1 NA");
  assert.equal(rep.minUnclear, 1);
  assert.equal(rep.minNa, 1);
});

test("day bounds: foods with a published range widen the day's total, others stay fixed, and missing adds nothing", () => {
  const blended = { food: food("blended", { iron: 2, energy: 100 }), grams: 200 };
  const single = { food: food("single", { iron: 1, energy: 50 }), grams: 100 };
  const gap = { food: food("gap", { energy: 10 }), grams: 100 };             // no iron value: adds nothing
  const range = (f: Food, k: string): [number, number] | null => (f.id === "blended" && k === "iron" ? [1, 3] : null);
  const b = dayBounds([blended, single, gap], ["iron", "energy"], range);
  assert.deepEqual(b.iron, { low: 1 * 2 + 1, high: 3 * 2 + 1 });              // (1 g x 2) + 1 and (3 x 2) + 1 per 100 g amounts
  assert.equal(b.energy, undefined);                                           // no range for energy: nothing to show
  assert.deepEqual(dayBounds([single], ["iron"], range), {});
});

test("share-of-energy targets: which calories they are worked out for", () => {
  // Food Finder: always the middle of the range; suggestions: always the day's own calories.
  assert.equal(useRangeEnergy("range", 2500, 1800), true);
  assert.equal(useRangeEnergy("day", 155, 1800), false);
  // "Build my own": the range while the day is below it, then the day's own calories.
  assert.equal(useRangeEnergy("hybrid", 155, 1800), true);
  assert.equal(useRangeEnergy("hybrid", 1799, 1800), true);
  assert.equal(useRangeEnergy("hybrid", 1800, 1800), false);
  assert.equal(useRangeEnergy("hybrid", 2600, 1800), false);
});
