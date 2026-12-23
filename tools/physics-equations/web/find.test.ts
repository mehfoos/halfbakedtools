// The search by quantities: what it finds, what it says is still needed, and that it never promises what the calculator cannot give.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, FAMILIES, QUANTITIES, byId } from "./records.ts";
import { readState, solvableOf, variablesOf, type CalcData } from "./calculator.ts";
import { findData } from "./finddata.ts";
import { COMMON, QUANTITY_FAMILIES, TAKES, finder, termKey, termOf } from "./find.ts";
import type { Hit, Pair } from "./find.ts";

const d = findData(), f = finder(d);
const data: CalcData = { ids: [], entries: byId(ENTRIES), quantities: byId(QUANTITIES), constants: byId(CONSTANTS), families: byId(FAMILIES), cites: {} };
const place = (id: string): number => ENTRIES.findIndex((e) => e.id === id);
const search = (want: string, have: string[] = []): Hit[] =>
  f.find({ want: want ? termOf(want, d) : undefined, have: have.map((h) => termOf(h, d)!) });
const get = (hits: Hit[], id: string): Hit | undefined => hits.find((h) => h.n === place(id));
const names = (h: Hit, list: number[]): string[] => list.map((i) => d.entries[h.n].symbols[i][4]).sort();

test("families: every member is in the records, in one family only, and all of a family have one unit", () => {
  const known = byId(QUANTITIES), seen = new Set<string>();
  for (const [k, family] of Object.entries(QUANTITY_FAMILIES)) {
    assert.ok(family.of.length > 1, k);
    for (const id of family.of) {
      assert.ok(known[id], id);
      assert.ok(!seen.has(id), `${id} is in two families`);
      seen.add(id);
      assert.equal(known[id].si, known[family.of[0]].si, `${k}: ${id}`);
    }
    assert.ok(!known[`any-${k}`], k);
    assert.deepEqual(termOf(`any-${k}`, d), { any: k });
  }
  for (const [a, list] of Object.entries(TAKES)) for (const id of [a, ...list]) assert.ok(known[id], id);
});

test("the side of the equals sign does not matter", () => {
  // a is alone on the right in F = ma, and v, v₀, a and t are spread over v = v₀ + at.
  assert.equal(get(search("mass", ["force", "acceleration"]), "newton-second-law-constant-mass")?.group, "ready");
  for (const [want, have] of [["velocity", ["velocity", "acceleration", "time"]], ["time", ["velocity", "velocity", "acceleration"]], ["acceleration", ["velocity", "velocity", "time"]]] as const)
    assert.equal(get(search(want, [...have]), "velocity-constant-acceleration")?.group, "ready", want);
});

test("the same quantity twice needs two values", () => {
  const h = get(search("time", ["velocity", "acceleration"]), "velocity-constant-acceleration")!;
  assert.equal(h.group, "more");
  assert.equal(h.needs.length, 1);
});

test("time from a starting temperature: the cooling equation comes first and says what is missing", () => {
  const [first] = search("time", ["~starting temperature"]);
  assert.equal(first.n, place("lumped-cooling"));
  assert.deepEqual(names(first, first.used.map((u) => u.symbol)), ["T_i"]);
  assert.deepEqual(names(first, first.needs), ["A", "T", "T_inf", "V", "c", "h", "rho"]);
});

test("with nothing at hand, every equation with the quantity is listed", () => {
  const list = search("time");
  assert.equal(list.length, ENTRIES.filter((e) => Object.values(e.symbols).some((s) => s.q === "time")).length);
  assert.ok(list.every((h) => h.group === "more" || h.group === "ready" || h.group === "novalue"));
});

test("a family finds every member, the first as the closer match; one quantity finds only itself", () => {
  const quantityOf = (x: Hit, i: number): string => d.quantities[d.entries[x.n].symbols[i][1]].id;
  // P = W/t has work, not heat.
  assert.equal(get(search("time", ["heat"]), "average-power")!.used.length, 0);
  assert.equal(get(search("time", ["any-energy"]), "average-power")!.used[0].near, true);
  assert.ok(search("time").every((x) => x.exact && quantityOf(x, x.finds[0]) === "time"));
  const any = search("any-time"), found = new Set(any.map((x) => quantityOf(x, x.finds[0])));
  for (const id of ["time", "period", "half-life"]) assert.ok(found.has(id), id);
  assert.ok(any.every((x) => QUANTITY_FAMILIES.time.of.includes(quantityOf(x, x.finds[0]))));
  assert.equal(any.length, ENTRIES.filter((e) => Object.values(e.symbols).some((s) => QUANTITY_FAMILIES.time.of.includes(s.q))).length);
  // Temperature and temperature difference in one equation: both are taken for two temperatures at hand.
  assert.equal(get(search("heat", ["any-temperature", "any-temperature"]), "heat-conduction")?.used.length ?? 2, 2);
});

test("words look at what a symbol means, not at other names of its quantity", () => {
  const list = search("~kinetic energy");
  assert.ok(get(list, "kinetic-energy"));
  assert.ok(!get(list, "rest-energy"));
});

test("a value is promised only where the calculator can give it, and nothing it asks for is left out", () => {
  for (const q of QUANTITIES) for (const h of search(q.id)) {
    const e = ENTRIES[h.n];
    if (h.group === "novalue") { assert.ok(h.why, e.id); continue; }
    const finds = names(h, h.finds), can = solvableOf(data, e);
    for (const s of finds) assert.ok(can.includes(s), `${e.id}: ${s}`);
    const first = d.entries[h.n].symbols[h.finds[0]][4];
    assert.equal(readState(data, e, new URLSearchParams({ find: first })).unknown, first);
    const fixed = d.entries[h.n].symbols.filter((s) => s[3] === "fixed").map((s) => s[4]);
    assert.deepEqual(names(h, h.needs), variablesOf(data, e).filter((v) => v !== first && !fixed.includes(v)).sort(), e.id);
  }
});

test("fixed values are few and known", () => {
  assert.ok(d.entries.flatMap((e) => e.symbols).filter((s) => s[3] === "fixed").length < 40);
  const i0 = d.entries.flatMap((e) => e.symbols).find((s) => s[4] === "I_0" && s[2].startsWith("reference intensity"));
  assert.equal(i0?.[3], "fixed");
});

test("suggestions: names, other names, and words from the meanings", () => {
  const first = (field: "want" | "have", text: string, want?: string) => f.suggest(field, text, { want: want ? termOf(want, d) : undefined, have: [] })[0];
  assert.equal(termKey(first("want", "tim").term), "any-time");
  assert.equal(termKey(first("have", "temp").term), "any-temperature");
  assert.equal(termKey(first("want", "dist").term), "any-length");
  // A member's own name puts that member first and its family next; a word that is no family's name puts no family first.
  assert.deepEqual(f.suggest("want", "period", { have: [] }).slice(0, 2).map((s) => termKey(s.term)), ["period", "any-time"]);
  assert.ok("q" in first("want", "rate").term);
  const temp = f.suggest("want", "temp", { have: [] });
  assert.deepEqual(temp.slice(1, 4).map((s) => [termKey(s.term), s.under]), [["temperature", true], ["temperature-difference", true], ["characteristic-temperature", true]]);
  assert.ok(temp[0].count >= temp[1].count && temp[0].also?.includes("Temperature difference"));
  assert.ok(f.suggest("want", "", { have: [] }).some((s) => "any" in s.term));
  assert.equal(termKey(first("want", "speed").term), "velocity");
  assert.equal(termKey(first("want", "voltage").term), "any-voltage");
  assert.equal(termKey(first("have", "starting temperature", "time").term), "~starting temperature");
  assert.deepEqual(f.suggest("want", "xyzzy", { have: [] }), []);
  assert.equal(termOf("nonsense", d), undefined);
});

const pairsFor = (want: string, have: string[]): Pair[] => {
  const query = { want: termOf(want, d), have: have.map((h) => termOf(h, d)!) };
  return f.pairs(query, f.find(query));
};
const ids = (p: Pair): string => `${ENTRIES[p.first.n].id} > ${ENTRIES[p.then.n].id}`;

test("the everyday equations are in the records, once each", () => {
  assert.equal(new Set(COMMON).size, COMMON.length);
  for (const id of COMMON) assert.ok(place(id) >= 0, id);
});

test("two equations: the useful pair comes first", () => {
  for (const [want, have, pair, needs] of [
    ["time", ["any-temperature", "mass", "specific-heat", "power"], "heat-temperature-change > average-power", 0],
    ["velocity", ["force", "mass", "time"], "newton-second-law-constant-mass > velocity-constant-acceleration", 1],
    ["acceleration", ["pressure", "area", "mass"], "pressure > newton-second-law-constant-mass", 0],
    ["current", ["power", "length", "area", "resistivity"], "resistance-wire > resistor-power", 0],
    ["power", ["resistance", "charge", "time"], "average-current > resistor-power", 0],
    ["velocity", ["power", "time", "mass"], "average-power > kinetic-energy", 0],
    ["any-energy", ["current", "resistance", "time"], "resistor-power > average-power", 0],
  ] as const) {
    const [first] = pairsFor(want, [...have]);
    assert.equal(first && ids(first), pair, want);
    assert.equal(first.needs, needs, pair);
  }
});

test("two equations are not offered where one does it all, or with nothing at hand", () => {
  assert.deepEqual(pairsFor("velocity", ["energy", "mass"]), []);
  assert.deepEqual(pairsFor("force", ["mass", "acceleration"]), []);
  assert.deepEqual(pairsFor("time", []), []);
  const query = { have: [termOf("mass", d)!] };
  assert.deepEqual(f.pairs(query, f.find(query)), []);
});

test("every pair holds together: the calculator gives both answers, and it beats the single equations", () => {
  let seen = 0;
  const common = ["time", "velocity", "force", "energy", "power", "pressure", "temperature", "mass", "current"];
  for (const want of common) for (const a of common) for (const b of ["heat", "any-energy", "distance", "any-length", "density", "electric-potential", "area"]) {
    if (a === want) continue;
    const query = { want: termOf(want, d), have: [termOf(a, d)!, termOf(b, d)!] }, hits = f.find(query), list = f.pairs(query, hits);
    const singles = hits.filter((h) => h.group !== "novalue" && h.exact), used = Math.max(0, ...singles.map((h) => h.used.length));
    assert.ok(list.length <= 6);
    for (const p of list) {
      seen++;
      const label = `${want} from ${a}, ${b}: ${ids(p)}`;
      const A = d.entries[p.then.n].symbols, B = d.entries[p.first.n].symbols;
      for (const h of [p.first, p.then]) {
        const e = ENTRIES[h.n], name = d.entries[h.n].symbols[h.finds[0]][4];
        assert.equal(e.form, "calculable", label);
        assert.ok(solvableOf(data, e).includes(name), `${label}: ${name}`);
      }
      // What is handed on is the same quantity, or the same thing under another name.
      const [made, taken] = [B[p.first.finds[0]][1], A[p.then.from!][1]].map((i) => d.quantities[i].id);
      assert.ok(made === taken || TAKES[taken]?.includes(made), `${label}: ${made} for ${taken}`);
      assert.ok(!p.then.needs.includes(p.then.from!) && !p.then.used.some((u) => u.symbol === p.then.from), label);
      assert.ok(p.needs <= 2 && p.needs <= p.first.needs.length + p.then.needs.length, label);
      assert.ok(new Set([...p.first.used, ...p.then.used].map((u) => u.have)).size >= used, label);
    }
  }
  assert.ok(seen > 100, `${seen} pairs looked at`);
});
