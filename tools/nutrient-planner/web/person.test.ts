// Tests for the steps between the settings and the optimiser or charts:
// who the person is (person.ts), what the optimiser is given (plan-input.ts), and the chart rows (chart-axes.ts, bars.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Standard } from "./profiles.ts";
import type { NutrientDef } from "./solver.ts";
import { avoidReasons, type PlannerFood } from "./foods.ts";
import { analyse } from "./analysis.ts";
import { fresh } from "./state.ts";
import { comparisonTargets, otherStandards, personFrom, targetsFor } from "./person.ts";
import { planInput } from "./plan-input.ts";
import { barRows, type StandardDay } from "./chart-axes.ts";
import { barChartHtml, scaleTop } from "./bars.ts";

const load = (id: string) => JSON.parse(readFileSync(new URL(`../data/targets/${id}.json`, import.meta.url), "utf8")) as Standard;
const standards = [load("uk"), load("us"), load("eu")];
const nutrients: NutrientDef[] = JSON.parse(readFileSync(new URL("../data/foods/foods.json", import.meta.url), "utf8")).nutrients;
const fmt = (v: number | undefined) => String(v === undefined ? "–" : Math.round(v));

const food = (id: string, srcName: string, extra: Partial<PlannerFood> = {}) => ({
  id, name: id, srcName, label: id, cat: "c", group: "g", diet: "vegan", common: true,
  maxGrams: 300, step: 10, unit: "g", unitGrams: 1, per100g: { energy: 100, protein: 5, vitaminD: 1 }, ...extra,
}) as unknown as PlannerFood;

test("person: the recommended calorie range is used until the person sets their own", () => {
  const p = personFrom(fresh(), standards);
  assert.equal(p.standard.id, "uk");
  assert.deepEqual(p.band, { low: p.energy.low, high: p.energy.high });
  assert.equal(p.customEnergy, false);
  assert.equal(p.weight, p.defaultWeight);

  const mine = personFrom({ ...fresh(), energyLow: 1500, weight: 80 }, standards);
  assert.deepEqual(mine.band, { low: 1500, high: p.energy.high });
  assert.equal(mine.midKcal, (1500 + p.energy.high) / 2);
  assert.equal(mine.customEnergy, true);
  assert.equal(mine.weight, 80);
});

test("person: pregnancy is ignored for males, and an unknown standard falls back to the first", () => {
  assert.equal(personFrom({ ...fresh(), sex: "male", life: "pregnancy" }, standards).life, "none");
  assert.equal(personFrom({ ...fresh(), sex: "female", life: "pregnancy" }, standards).life, "pregnancy");
  assert.equal(personFrom({ ...fresh(), standard: "nowhere" }, standards).standard.id, "uk");
});

test("targets: custom values apply only when asked for, and the official ones stay available", () => {
  const s = { ...fresh(), overrides: { protein: { min: 90 } } };
  const p = personFrom(s, standards);
  const protein = (withOverrides: boolean) => targetsFor(p, s, nutrients, withOverrides).find((t) => t.key === "protein")!;
  assert.equal(protein(true).min, 90);
  assert.equal(protein(true).custom, true);
  assert.notEqual(protein(false).min, 90);
  assert.ok(!protein(false).custom);
});

test("comparison: the other two standards, with energy-tied targets worked out for the day's calories", () => {
  const s = { ...fresh(), standard: "us" };
  const p = personFrom(s, standards);
  assert.deepEqual(otherStandards(p, standards).map((x) => x.id), ["uk", "eu"]);
  const at = (kcal: number) => comparisonTargets(p, s, standards, nutrients, kcal).find((c) => c.id === "uk")!.targets.get("fat")!.max!;
  assert.ok(Math.abs(at(3000) / at(1500) - 2) < 1e-9);      // UK fat limit is a share of energy
  assert.equal(comparisonTargets(p, s, standards, nutrients)[0].targets.get("fat")!.max, at(p.midKcal));
});

test("plan input: foods to avoid are left out and reported once each", () => {
  const s = { ...fresh(), life: "pregnancy" as const };
  const p = personFrom(s, standards);
  const foods = [food("oats", "Oats"), food("liver", "Beef, liver, cooked"), food("pate", "Pate, chicken liver, canned")];
  const { input, avoided } = planInput(foods, targetsFor(p, s, nutrients, true), s, p);
  assert.deepEqual(input.foods.map((f) => f.id), ["oats"]);
  assert.equal(avoided.length, 1);
  assert.equal(avoided[0].ref, "nhs-meat");
  assert.deepEqual(avoidReasons(foods, { age: 30, life: "none" }), []);
});

test("plan input: vitamin D is planned for only when asked; calorie range and options come from the settings", () => {
  const foods = [food("a", "A"), food("b", "B", { common: false })];
  const build = (vitaminD: boolean) => {
    const s = { ...fresh(), vitaminD, n: 4, options: 2 };
    const p = personFrom(s, standards);
    return { p, ...planInput(foods, targetsFor(p, s, nutrients, true), s, p) };
  };
  const off = build(false), on = build(true);
  assert.ok(!off.input.targets.some((t) => t.key === "vitaminD"));
  assert.ok(on.input.targets.some((t) => t.key === "vitaminD"));
  assert.equal(off.input.energyLow, off.p.band.low);
  assert.equal(off.input.energyHigh, off.p.band.high);
  assert.equal(off.input.maxIngredients, 4);
  assert.equal(off.input.options, 2);
  assert.deepEqual(off.input.quickFoods!.map((f) => f.id), ["a"]);          // the fallback search uses common foods only
  assert.equal(off.input.foods[0].penalty, 0);                               // common foods carry no penalty
  assert.ok(off.input.foods[1].penalty! > 0);
});

test("plan input: biotin, molybdenum and chloride have targets and are planned for, under every standard", () => {
  // Real data: US sets all three as minimums, the EU biotin and molybdenum minimums and a chloride limit, the UK a chloride minimum.
  const foods = [food("a", "A", { per100g: { energy: 100, protein: 5, biotin: 10, molybdenum: 20, chloride: 300 } })];
  for (const standard of ["us", "eu", "uk"]) {
    const s = { ...fresh(), standard };
    const p = personFrom(s, standards);
    const all = targetsFor(p, s, nutrients, true);
    const keys = new Set(all.map((t) => t.key));
    assert.ok(keys.has("chloride"), standard);
    if (standard !== "uk") assert.ok(keys.has("biotin") && keys.has("molybdenum"), standard);
    const { input } = planInput(foods, all, s, p);
    assert.ok(input.targets.some((t) => t.key === "chloride"), standard);
    if (standard !== "uk") assert.ok(input.targets.some((t) => t.key === "biotin") && input.targets.some((t) => t.key === "molybdenum"), standard);
  }
});

test("targets: fat and carbohydrate ranges have both ends where the source gives them (US, EU), one end for the UK", () => {
  const range = (standard: string, age: number, key: string) => {
    const s = { ...fresh(), standard, age };
    const t = targetsFor(personFrom(s, standards), s, nutrients, true).find((x) => x.key === key)!;
    return [t.minPerKcal, t.maxPerKcal, t.minFloor];
  };
  // share of energy -> g per kcal: fat 9 kcal/g, carbohydrate 4 (UK 3.75)
  const close = (a: (number | undefined)[], b: (number | undefined)[]) => a.forEach((x, i) => assert.ok(x === b[i] || Math.abs(x! - b[i]!) < 1e-9, `${a} vs ${b}`));
  close(range("us", 35, "fat"), [0.20 / 9, 0.35 / 9, undefined]);
  close(range("us", 2, "fat"), [0.30 / 9, 0.40 / 9, undefined]);
  close(range("us", 10, "fat"), [0.25 / 9, 0.35 / 9, undefined]);
  close(range("us", 35, "carbohydrate"), [0.45 / 4, 0.65 / 4, 130]);
  close(range("eu", 35, "fat"), [0.20 / 9, 0.35 / 9, undefined]);
  close(range("eu", 2, "fat"), [0.35 / 9, 0.40 / 9, undefined]);
  close(range("eu", 35, "carbohydrate"), [0.45 / 4, 0.60 / 4, undefined]);
  close(range("uk", 35, "fat"), [undefined, 0.35 / 9, undefined]);
  close(range("uk", 35, "carbohydrate"), [0.50 / 3.75, undefined, undefined]);
});

test("plan input: a child's portion limits and the oily fish cap are scaled down; an adult's are not", () => {
  const foods = [food("a", "A")];
  const build = (age: number) => {
    const s = { ...fresh(), age };
    const p = personFrom(s, standards);
    return { p, ...planInput(foods, targetsFor(p, s, nutrients, true), s, p) };
  };
  const adult = build(35), child = build(4);
  assert.equal(adult.input.foods[0].maxGrams, 300);
  assert.equal(adult.input.groupCaps!["oily-fish"], 140);
  assert.ok(child.p.midKcal < 2000);
  assert.ok(child.input.foods[0].maxGrams < 300);
  assert.ok(child.input.groupCaps!["oily-fish"] < 140 && child.input.groupCaps!["oily-fish"] >= 10);
});

test("bar rows: each standard's target is placed so the bar reaches it exactly when that target is met", () => {
  const s = fresh();
  const p = personFrom(s, standards);
  const targets = targetsFor(p, s, nutrients, true);
  const meta = new Map(nutrients.map((n) => [n.key, { label: n.label, unit: n.unit }]));
  const iron = targets.find((t) => t.key === "iron")!;
  const sums = { energy: p.midKcal, iron: iron.min! / 2, fat: 10, salt: 3, sodium: 1200, sugars: 30, vitaminE: 5, manganese: 10 };
  const rep = analyse(sums, targets, new Set(), meta);
  const cmp = comparisonTargets(p, s, standards, nutrients, rep.energy);
  const days: StandardDay[] = cmp.map((c) => ({ id: c.id, label: c.id.toUpperCase(), rep: analyse(sums, [...c.targets.values()], new Set(), meta), band: c.band, sources: new Map() }));
  const main: StandardDay = { id: "uk", label: "UK", rep, band: p.band, sources: new Map() };
  const rows = (keys: string[], showOthers = true, adult = true) => barRows(keys, main, days, { showOthers, adult, fmt, cite: () => "" });

  const [ironRow] = rows(["iron"]);
  assert.equal(Math.round(ironRow.pct), 50);
  assert.equal(ironRow.status, "bad");
  assert.equal(ironRow.kind, "both");                       // a target and a safety limit
  assert.ok(Math.abs(ironRow.limit! - (iron.max! / iron.min!) * 100) < 1e-9);
  const usIron = cmp.find((c) => c.id === "us")!.targets.get("iron")!.min!;
  const tag = ironRow.tags.find((t) => t.label === "US")!;
  assert.ok(Math.abs(tag.pos - (usIron / iron.min!) * 100) < 1e-9);   // same amount, so the tag sits at the ratio of the targets

  const [energy] = rows(["energy"]);
  assert.equal(energy.kind, "range");
  assert.equal(Math.round(energy.pct), 100);
  assert.equal(energy.status, "met");

  // Salt and sodium are one row: the US and EU sodium limits are shown as salt (× 2.5 ÷ 1,000).
  const [salt] = rows(["salt"]);
  assert.equal(salt.kind, "max");
  assert.ok(salt.tags.some((t) => t.label === "US"));
  assert.match(salt.detail.join(" "), /sodium 1200 mg × 2.5/);

  // The UK sets no vitamin E target: shown against the next standard that does, only when other standards are shown.
  const [e] = rows(["vitaminE"]);
  assert.equal(e.ownTarget, false);
  assert.equal(e.base, "us");
  assert.equal(rows(["vitaminE"], false).length, 0);

  // Where no standard sets one, adults see the label's reference intake; children see nothing.
  assert.equal(rows(["sugars"])[0].kind, "ref");
  assert.equal(rows(["sugars"], true, false).length, 0);

  // Every row is a native <details>, so the amounts open without scripts (as in an exported plan).
  const html = barChartHtml(rows(["iron", "salt", "manganese"]), { title: "t" });
  assert.equal((html.match(/<details class="b-row">/g) ?? []).length, 3);
  assert.ok(scaleTop(rows(["iron"]), true) === 150);
});
