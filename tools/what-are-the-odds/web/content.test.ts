import { test } from "node:test";
import assert from "node:assert/strict";
import { atLeastOnce, convertChance, fromOddsAgainst, normalBetween, normalInv, normalUpper, probAHigher, several, shared, streak } from "./calc.ts";
import { CALCULATORS, ENDINGS, EXAMPLES, GROUPS, TRAPS, TREE, direct, type Question } from "./content.ts";
import { FIELDS } from "./fields.ts";
import { withPatch } from "./state.ts";

const IDS = ["clue", "causes", "rate", "period", "compare", "luck", "repeat", "streak", "several", "count", "draw", "match", "dice", "set", "choice", "risk", "convert", "unusual", "overlap"];
const unique = (xs: string[], what: string) => assert.equal(new Set(xs).size, xs.length, `duplicate ${what}`);

test("every calculator, in order, with every text filled in", () => {
  assert.deepEqual(CALCULATORS.map((c) => c.id), IDS);
  for (const c of CALCULATORS) {
    for (const t of [c.name, c.also, c.what, c.lede, c.assumption, c.method.formula, c.method.symbols, ...c.assumes, ...c.misleads]) assert.ok(t.trim(), c.id);
    assert.ok(c.assumes.length && c.misleads.length >= 2 && c.related.length && c.method.cite.length, c.id);
    for (const r of c.related) { assert.ok(r.label); for (const id of r.ids) assert.ok(IDS.includes(id) && id !== c.id, `${c.id} -> ${id}`); }
    if (c.guess) assert.ok(c.guess.ask && Object.values(c.guess.traps).every(Boolean), c.id);
    for (const t of [c.method.formula, ...c.method.more]) assert.equal(t.split("$").length % 2, 1, `${c.id}: unpaired $`);
  }
});

test("every answer in the finder leads to a calculator, an ending or another question, and everything is reachable", () => {
  const reached = new Set<string>();
  const walk = (q: Question, depth: number) => {
    assert.ok(q.ask && q.options.length > 1 && depth < 5);
    unique(q.options.map((o) => o.label), q.ask);
    for (const o of q.options) {
      assert.ok(!!o.to !== !!o.next, `${o.label}: needs one of "to" and "next"`);
      if (o.next) walk(o.next, depth + 1);
      else {
        assert.ok(IDS.includes(o.to!) || ENDINGS[o.to!], `${o.label} -> ${o.to}`);
        reached.add(o.to!);
        if (o.state) withPatch(FIELDS[o.to!], o.state);
      }
    }
  };
  walk(TREE, 0);
  assert.deepEqual([...reached].sort(), [...IDS, ...Object.keys(ENDINGS)].sort());
  for (const e of Object.values(ENDINGS)) { assert.ok(e.heading && e.text); if (e.button) withPatch(FIELDS[e.button.to], e.button.state); }
});

test("the finder reaches the questions that work backwards", () => {
  const asks = new Set<string>();
  const collect = (q: Question) => { for (const o of q.options) { if (o.next) collect(o.next); else if (o.state?.ask) asks.add(`${o.to} ${o.state.ask}`); } };
  collect(TREE);
  for (const x of ["luck rare", "count allow", "count long", "draw draws", "streak tries", "repeat tries", "repeat needed", "repeat allow", "rate plan", "period plan"]) assert.ok(asks.has(x), x);
});

test("an answer that only leads to one calculator is listed as leading there", () => {
  const known = TREE.options[2].next!.options, to = (start: string) => direct(known.find((o) => o.label.startsWith(start))!).to;
  assert.equal(to("The average number"), "count"); assert.equal(to("Things picked"), "draw"); assert.equal(to("The chance each time"), undefined);
});

test("examples, groups and traps point at things that exist", () => {
  unique(EXAMPLES.map((e) => e.id), "example ids"); unique(EXAMPLES.map((e) => e.title), "example titles"); unique(TRAPS.map((t) => t.title), "trap titles");
  assert.equal(EXAMPLES.length, 111); assert.equal(TRAPS.length, 15);
  for (const e of EXAMPLES) assert.ok(IDS.includes(e.calculator) && e.id.startsWith(`${e.calculator}-`), e.id);
  for (const id of IDS) assert.ok(EXAMPLES.filter((e) => e.calculator === id).length >= 3, id);
  assert.deepEqual(GROUPS.flatMap((g) => g.calculators), IDS);
  for (const t of TRAPS) assert.ok(t.text && EXAMPLES.some((e) => e.id === t.example), t.title);
});

test("visitor text has no em dashes, markers for later or stray markdown", () => {
  for (const [what, x] of Object.entries({ TREE, ENDINGS, CALCULATORS: CALCULATORS.map((c) => ({ ...c, method: "" })), EXAMPLES, TRAPS, FIELDS })) assert.doesNotMatch(JSON.stringify(x), /—|TODO|\*\*|`/, what);
});

// Statements made in words in content.ts, checked against the sums.
test("what the texts claim is true", () => {
  const six = streak(100, 6, 0.5, "success");
  assert.ok(six > 0.45 && six < 0.6, "trap 6: six heads in a hundred tosses is about as likely as not");
  assert.ok(shared(23, 365) > 0.5 && shared(22, 365) < 0.5, "match: 23 people share a birthday more often than not");
  assert.ok(atLeastOnce(0.05, 20) > 0.5, "trap 9: twenty checks, a false alarm more likely than not");
  assert.equal(probAHigher(1, 1, 0, 1).toFixed(2), "0.83", "compare: 1 of 1 against 0 of 1");   // 5/6
  assert.ok(several(Array(6).fill(0.95)).all < 0.95, "trap 10");
  const c = convertChance(0.2);
  for (const [got, want] of [[c.oneIn, 5], [c.oddsAgainst, 4], [c.decimal, 5]]) assert.ok(Math.abs(got - want) < 1e-12, "convert's opening line");
  assert.equal(fromOddsAgainst(5, 1), 1 / 6, "trap 14");
  assert.deepEqual([1, 2, 3].map((z) => Math.round(1 / normalUpper(z))), [6, 44, 741], "unusual: one value in so many above 1, 2 and 3 standard deviations");   // the text says "1 in 740", rounded as the calculator's own table rounds it
  assert.ok(Math.abs(normalBetween(-1, 1) - 2 / 3) < 0.02 && Math.abs(normalBetween(-2, 2) - 19 / 20) < 0.005, "unusual: the help under the spread");
  const million = -normalInv(1e-6), off = normalUpper(million / 1.05) / 1e-6;
  assert.ok(off > 2.5 && off < 3.5, "unusual: a spread out by a twentieth");
});
