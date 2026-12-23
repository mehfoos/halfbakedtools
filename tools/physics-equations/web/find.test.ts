// The search by quantities: what it finds, what it says is still needed, and that it never promises what the calculator cannot give.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, FAMILIES, QUANTITIES, byId } from "./records.ts";
import { readState, solvableOf, variablesOf, type CalcData } from "./calculator.ts";
import { findData } from "./finddata.ts";
import { NEAR, finder, termKey, termOf } from "./find.ts";
import type { Hit } from "./find.ts";

const d = findData(), f = finder(d);
const data: CalcData = { ids: [], entries: byId(ENTRIES), quantities: byId(QUANTITIES), constants: byId(CONSTANTS), families: byId(FAMILIES), cites: {} };
const place = (id: string): number => ENTRIES.findIndex((e) => e.id === id);
const search = (want: string, have: string[] = [], near = true): Hit[] =>
  f.find({ want: want ? termOf(want, d) : undefined, have: have.map((h) => termOf(h, d)!), near });
const get = (hits: Hit[], id: string): Hit | undefined => hits.find((h) => h.n === place(id));
const names = (h: Hit, list: number[]): string[] => list.map((i) => d.entries[h.n].symbols[i][4]).sort();

test("every quantity named as near is in the records", () => {
  const known = new Set(QUANTITIES.map((q) => q.id));
  for (const [a, list] of Object.entries(NEAR)) for (const id of [a, ...list]) assert.ok(known.has(id), id);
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
  const list = search("time", [], false);
  assert.equal(list.length, ENTRIES.filter((e) => Object.values(e.symbols).some((s) => s.q === "time")).length);
  assert.ok(list.every((h) => h.group === "more" || h.group === "ready" || h.group === "novalue"));
});

test("near matches are marked, and can be turned off", () => {
  const h = get(search("time", ["heat"]), "average-power")!;
  assert.equal(h.used[0].near, true);
  assert.equal(search("time", ["heat"], false).filter((x) => x.used.length).length, 0);
  assert.ok(search("time").some((x) => !x.exact && ENTRIES[x.n].symbols[d.entries[x.n].symbols[x.finds[0]][4]].q === "period"));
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
  const first = (field: "want" | "have", text: string, want?: string) => f.suggest(field, text, { want: want ? termOf(want, d) : undefined, have: [], near: true })[0];
  assert.equal(termKey(first("want", "tim").term), "time");
  assert.equal(termKey(first("want", "speed").term), "velocity");
  assert.equal(termKey(first("want", "voltage").term), "electric-potential");
  assert.equal(termKey(first("have", "starting temperature", "time").term), "~starting temperature");
  assert.deepEqual(f.suggest("want", "xyzzy", { have: [], near: true }), []);
  assert.equal(termOf("nonsense", d), undefined);
});
