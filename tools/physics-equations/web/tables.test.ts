import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { ENTRIES, QUANTITIES, byId } from "./records.ts";
import { calcEquation, unitDim, unitKey } from "./model.ts";
import { symbolsOf } from "./expr.ts";
import references from "../references.json" with { type: "json" };
import { PROPERTIES } from "./tables/properties.ts";
import { GROUPS } from "./tables/groups.ts";
import { USES } from "./tables/uses.ts";
import { conditionOf, digits, fills, find, fit, isShape, matches, partner, readValue, unitOf, valueText, wanted } from "./tables/tables.ts";
import type { Sheet, Table, TableInfo } from "./tables/tables.ts";

const dir = new URL("../data/tables/", import.meta.url);
const files = readdirSync(dir).filter((f) => f !== "index.json");
const tables = files.map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")) as Table);
const index = JSON.parse(readFileSync(new URL("index.json", dir), "utf8")) as TableInfo[];
const sheets = index.flatMap((t) => tables.find((x) => x.id === t.id)!.sheets);
const Q = byId(QUANTITIES), E = byId(ENTRIES);
const sheet = (id: string): Sheet => sheets.find((s) => s.id === id)!;

test("tables: the index lists exactly the files, and every table has a source, columns that are known, and one value per column", () => {
  assert.deepEqual(index.map((t) => `${t.id}.json`).sort(), files.sort());
  const refs = new Set(references.sources.map((r) => r.id));
  for (const s of sheets) {
    assert.ok(refs.has(s.ref), `${s.id}: unknown source ${s.ref}`);
    assert.ok(s.where && s.title && s.rows.length, s.id);
    for (const c of s.cols) assert.ok(PROPERTIES[c.p], `${s.id}: unknown property ${c.p}`);
    for (const r of s.rows) {
      assert.equal(r.v.length, s.cols.length, `${s.id}: ${r.l}`);
      assert.ok(r.l && r.k, `${s.id}: a row without a name`);
      for (const v of r.v) if (v !== null) for (const x of [readValue(v).lo, readValue(v).hi]) if (x !== undefined) assert.ok(Number.isFinite(Number(x)), `${s.id}: ${r.l}: ${v}`);
      for (const c of Object.keys(r.f ?? {})) assert.ok(r.v[Number(c)], `${s.id}: ${r.l}: a note on an empty value`);
    }
  }
});

test("tables: every unit has the dimensions of the quantity that its property is a kind of", () => {
  for (const p of Object.values(PROPERTIES)) if (p.q) assert.ok(Q[p.q], p.q);
  for (const s of sheets) s.cols.forEach((c, i) => {
    const q = PROPERTIES[c.p].q;
    for (const r of s.rows) assert.deepEqual(unitDim(unitOf(s, r, i)), unitDim(q ? Q[q].si : ""), `${s.id}: ${c.p}`);
  });
});

test("tables: every use names a symbol of a calculable equation, of the property's own quantity, and finds rows", () => {
  for (const [id, bodies] of Object.entries(USES)) {
    const e = E[id];
    assert.ok(e && e.form === "calculable", `${id} is not a calculable equation`);
    const inputs = symbolsOf(calcEquation(e, E)), seen = new Set<string>();
    for (const body of bodies) for (const [sym, use] of Object.entries(body)) {
      assert.ok(e.symbols[sym] && inputs.includes(sym), `${id} has no input ${sym}`);
      assert.ok(!seen.has(sym), `${id}: ${sym} is in two bodies`);
      seen.add(sym);
      if (isShape(use)) continue;
      for (const p of wanted(use).props) assert.equal(PROPERTIES[p]?.q, e.symbols[sym].q, `${id}.${sym}: ${p}`);
      assert.ok(find(sheets, use).length > 0, `${id}.${sym}: nothing in the tables for ${use}`);
    }
  }
});

test("tables: values keep the digits that the source prints", () => {
  assert.equal(digits("2.70e3"), "2.70 × 10³");
  assert.equal(digits("0.001002"), "1.002 × 10⁻³");
  assert.equal(digits("0.0230"), "0.0230");
  assert.equal(digits("-9.7e-6"), "−9.7 × 10⁻⁶");
  assert.equal(digits("19300"), "19\u202f300");
  assert.equal(valueText("0.5..0.7"), "0.5 to 0.7");
  assert.equal(valueText("~2.000..10.000"), "about 2.000 to 10.000");
  assert.equal(valueText(">1e13"), "> 1 × 10¹³");
  assert.deepEqual(readValue("1e-14..1e-9"), { mark: "", lo: "1e-14", hi: "1e-9" });
  assert.throws(() => readValue("4 to 6"));
});

test("look-up: one material fills the other inputs of the same body, from its own row or the nearest temperature", () => {
  const all = (use: string) => find(sheets, use);
  const inSheet = (use: string, id: string, k: string, c?: string) => all(use).find((f) => f.sheet.id === id && f.row.k.split(" ").includes(k) && (!c || f.row.c === c))!;
  const al = inSheet("density:s", "density-1", "aluminium");
  const got = fills(sheets, USES["lumped-cooling"][0], "rho", al, "2700", { rho: Q.density, c: Q["specific-heat"] }, ["rho", "c"]);
  assert.deepEqual(got.map((f) => [f.symbol, f.value, f.unit]), [["rho", "2700", "kg/m^3"], ["c", "900", "J/kg/K"]]);
  const water = inSheet("viscosity", "liquids-1", "water", "20 °C");
  assert.equal(partner(sheets, water, "density:lg")!.row.v[0], "998.2");
  const alloy = inSheet("youngs-modulus", "strength-2", "vt-steel-a-36");
  assert.equal(partner(sheets, alloy, "poissons-ratio")!.row, alloy.row);
  assert.equal(partner(sheets, alloy, "linear-expansion")!.row, alloy.row);
  // A range is never turned into one number.
  const oak = inSheet("density", "density-3", "oak");
  assert.equal(readValue(oak.row.v[0]!).hi, "900");
  assert.ok(!all("density").some((f) => f.row.k === "steam" && f.row.v[f.col] === "167.0"), "a value set aside is offered");
  assert.ok(all("density:l").every((f) => f.row.s !== "s" && f.row.s !== "g"));
});

test("look-up: a value goes in as printed where the calculator has the unit, and is converted to SI where it has not", () => {
  assert.deepEqual(fit("70", "GPa", Q["elastic-modulus"]), { value: "70", unit: "GPa" });
  const a = fit("1.39", "L^2*atm/mol^2", Q["van-der-waals-a"]);
  assert.equal(a.unit, "Pa*m^6/mol^2");
  assert.ok(Math.abs(Number(a.value) - 0.1408) < 1e-4);
  for (const s of sheets) s.cols.forEach((c, i) => { const q = PROPERTIES[c.p].q; if (q) assert.ok(Q[q].units.map(unitKey).includes(fit("1", unitOf(s, s.rows[0], i), Q[q]).unit), `${s.id} ${c.p}`); });
});

test("look-up: search and conditions", () => {
  const f = find(sheets, "density").find((x) => x.sheet.id === "density-1" && x.row.k === "aluminium")!;
  assert.ok(matches(f, "Alum") && matches(f, "solid alu") && !matches(f, "copper"));
  assert.equal(conditionOf(f.sheet, f.row), "0 °C; gases at 101.3 kPa");
  assert.equal(conditionOf(sheet("water-1"), sheet("water-1").rows[0]), "");
});

// ---------- the values against each other and against what must hold ----------

const near = (a: string | null, b: string | null, share: number, what: string): void => {
  if (a === null || b === null || readValue(a).hi || readValue(b).hi) return;
  assert.ok(Math.abs(Number(readValue(a).lo) - Number(readValue(b).lo)) <= share * Math.abs(Number(readValue(b).lo)), `${what}: ${a} against ${b}`);
};

test("values: conductivity is one over resistivity, except where a note says it is not", () => {
  for (const r of sheet("electrical-1").rows) {
    const [rho, sigma] = r.v;
    if (!rho || !sigma || readValue(rho).hi) continue;
    const x = Number(readValue(rho).lo) * Number(readValue(sigma).lo);
    assert.ok(Math.abs(x - 1) < 0.03, `${r.l}: ${x}`);
  }
});

test("values: two sources for one property of one material agree within a tenth", () => {
  const differ: string[] = [];
  for (const p of ["density", "specific-heat", "specific-heat-cp", "viscosity", "surface-tension", "resistivity", "refractive-index", "critical-temperature-sc", "vapour-pressure", "half-life", "thermal-conductivity", "youngs-modulus", "sound-speed"]) {
    const all = find(sheets, p);
    for (const a of all) for (const b of all) {
      if (a.sheet === b.sheet || a.sheet.id > b.sheet.id || a.row.k !== b.row.k || (a.row.c ?? "") !== (b.row.c ?? "") || unitOf(a.sheet, a.row, a.col) !== unitOf(b.sheet, b.row, b.col)) continue;
      const x = readValue(a.row.v[a.col]!), y = readValue(b.row.v[b.col]!);
      if (x.hi || y.hi) continue;
      if (a.row.l !== b.row.l && b.sheet.rows.some((r) => r.l === a.row.l)) continue; // bone in tension with bone in tension
      if (Math.abs(Number(x.lo) / Number(y.lo) - 1) > 0.1) differ.push(`${p} ${a.row.k} ${a.sheet.id} ${x.lo} / ${b.sheet.id} ${y.lo}`);
    }
  }
  assert.deepEqual(differ, []);
});

test("values: volume expansion is three times linear expansion for the solids, to the figures printed", () => {
  for (const r of sheet("heat-4").rows) if (r.v[0]) near(r.v[1], String(3 * Number(r.v[0])), 0.18, r.l);
});

test("tables: every table is in one group of the contents page", () => {
  assert.deepEqual(GROUPS.flatMap((g) => g.of).sort(), index.map((t) => t.id).sort());
});

test("values: an emissivity or absorptance is between 0 and 1, and so is a porosity", () => {
  for (const s of sheets) s.cols.forEach((c, i) => {
    if (!["emissivity", "solar-absorptance", "porosity"].includes(c.p)) return;
    for (const r of s.rows) if (r.v[i]) for (const x of [readValue(r.v[i]!).lo, readValue(r.v[i]!).hi ?? "0"]) assert.ok(Number(x) >= 0 && Number(x) <= 1, `${s.id}: ${r.l}: ${r.v[i]}`);
  });
});

test("values: an undisturbed soil or rock weighs about as much as its solid part, 2.5 to 3.1 g/cm³ (peat 1.5)", () => {
  for (const r of sheet("ground-1").rows) {
    const [, , , density, porosity] = r.v;
    if (!density || !porosity) continue;
    const solid = Number(density) / (1 - Number(porosity)) / 1000;
    assert.ok(r.l === "Peat" ? solid > 1.4 && solid < 1.8 : solid > 2.4 && solid < 3.2, `${r.l}: ${solid}`);
  }
});

test("values: an alloy yields before it breaks, and its moduli and Poisson's ratio fit together", () => {
  for (const r of sheet("alloys-1").rows) {
    const [, E, G, nu, yields, , breaks] = r.v.map((v) => (v === null ? 0 : Number(v)));
    assert.ok(yields < breaks, r.l);
    if (E && G && nu && !r.f) assert.ok(Math.abs(E / (2 * (1 + nu)) / G - 1) < 0.06, `${r.l}: ${E}, ${G}, ${nu}`);
  }
});

test("values: a wood gets stiffer and stronger along the grain as it dries", () => {
  const rows = sheet("wood-1").rows;
  for (let i = 0; i < rows.length; i += 2) {
    const [green, dry] = [rows[i], rows[i + 1]];
    assert.ok(green.l === dry.l && green.c === "green" && dry.c === "12 % moisture", green.l);
    for (const j of [0, 1, 2, 3, 4]) if (green.v[j] && dry.v[j]) assert.ok(Number(dry.v[j]) > Number(green.v[j]), `${green.l}: ${green.v[j]}, ${dry.v[j]}`);
  }
});
