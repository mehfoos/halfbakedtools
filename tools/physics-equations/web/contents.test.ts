// The contents page: its one search box, the texts of the subject and topic pages, and the counts they are sorted by.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES, QUANTITIES, DEEPER_LINKS, SPECIAL_CASES, SUBJECTS, byId } from "./records.ts";
import { contentsFile } from "./contents-data.ts";
import { outward, reason, stepsFrom } from "./contents-tree.ts";
import { REST, STANDING } from "./mapdata.ts";
import { plain, searcher } from "./search.ts";
import { TOPIC_TEXTS } from "./topic-texts.ts";
import { TOPICS, mostUsed, restingOn, stepsWithin, topicNeighbours } from "./topics.ts";
import { parentsOf } from "./model.ts";

const d = contentsFile(), search = searcher(d), E = byId(ENTRIES);
const ids = (text: string): string[] => search(text).entries.map((i) => d.entries[i].id);

test("search: every equation is found first by its own name, typed without accents, capitals or apostrophes", () => {
  for (const e of ENTRIES) {
    const typed = plain(e.name), first = ids(typed)[0];
    assert.equal(plain(E[first]?.name ?? ""), typed, e.id);
  }
});

test("search: other names, quantities, symbols and topics", () => {
  for (const e of ENTRIES) for (const a of e.aka) assert.ok(ids(a).includes(e.id), `${e.id}: ${a}`);
  assert.ok(ids("schrodinger").includes("schrodinger-equation-time-dependent"));
  assert.ok(ids("ohms law").includes("ohms-law"));
  assert.equal(search("pressure").quantities[0].id, "pressure");
  assert.ok(search("optics").topics.some((t) => t.name === "Light and optics"));
  assert.deepEqual(search("  "), { entries: [], quantities: [], topics: [] });
  assert.deepEqual(ids("no such equation at all"), []);
});

test("search: one letter is a symbol, and capitals count", () => {
  for (const [typed, letter] of [["E", "E"], ["e", "e"], ["λ", "lambda"], ["lambda", "lambda"]] as const) {
    const hits = search(typed).entries.map((i) => d.entries[i]);
    assert.ok(hits.length, typed);
    if (typed.length === 1) assert.ok(hits.every((h) => h.symbols.includes(letter)), typed);
    else assert.ok(d.entries.filter((e) => e.symbols.includes(letter)).every((e) => hits.includes(e)), typed);
  }
});

test("every subject and topic has a text and a page, and holds every equation once", () => {
  const wanted = [...SUBJECTS.map((s) => s.id), ...TOPICS.map((t) => t.id)];
  assert.deepEqual(Object.keys(TOPIC_TEXTS).sort(), [...wanted].sort());
  for (const [id, text] of Object.entries(TOPIC_TEXTS)) assert.match(text, /^([A-Z]|pH).*\.$/, id);
  assert.deepEqual(TOPICS.flatMap((t) => t.entries.map((e) => e.id)).sort(), ENTRIES.map((e) => e.id).sort());
});

test("what rests on an equation is counted through every step, each once", () => {
  const children = new Map<string, string[]>();
  for (const e of ENTRIES) for (const p of parentsOf(e)) children.set(p, [...(children.get(p) ?? []), e.id]);
  const below = (id: string): number => { const seen = new Set<string>(), todo = [id]; while (todo.length) for (const c of children.get(todo.pop()!) ?? []) if (!seen.has(c)) { seen.add(c); todo.push(c); } return seen.size; };
  for (const e of d.entries) { assert.equal(e.rest, below(e.id), e.id); assert.equal(restingOn(e.id), e.rest); }
  const top = mostUsed(ENTRIES, 5).map((e) => restingOn(e.id));
  assert.deepEqual(top, [...top].sort((a, b) => b - a));
});

test("a topic page lists an equation after those of the topic it rests on, and its neighbours are other topics", () => {
  for (const t of TOPICS) {
    const steps = stepsWithin(t.entries);
    for (const e of t.entries) for (const p of parentsOf(e)) if (steps.has(p)) assert.ok(steps.get(p)! < steps.get(e.id)!, `${e.id} after ${p}`);
    const { from, to } = topicNeighbours(t);
    for (const n of [...from, ...to]) { assert.notEqual(n.id, t.id); assert.ok(n.via.length); }
  }
});

test("dimensions and quantities of the contents file fit the records", () => {
  assert.equal(d.entries.length, ENTRIES.length);
  for (const e of d.entries) assert.ok(d.dims[e.dim], e.id);
  // The file leaves out a quantity that no equation uses.
  const used = new Set(d.entries.flatMap((e) => e.quantities));
  assert.deepEqual(d.quantities.map((q) => q.id).sort(), QUANTITIES.map((q) => q.id).filter((id) => used.has(id)).sort());
});

test("the foundations and principles unfold into every equation that rests on nothing weaker, each step with its reason", () => {
  const data = outward(d), seen = new Set<string>();
  const open = (id: string): void => { if (!seen.has(id)) { seen.add(id); for (const x of stepsFrom(data, id)) open(x); } };
  for (const t of [...data.theories, data.principles]) t.equations.forEach(open);
  assert.deepEqual([...seen].sort(), ENTRIES.filter((e) => REST.path(e.id).length).map((e) => e.id).sort());
  assert.ok(stepsFrom(data, "maxwell-gauss-electric").every((id) => STANDING.get(id) === "from-foundation"));
  assert.ok(["coulombs-law", "gauss-law"].includes(stepsFrom(data, "maxwell-gauss-electric")[0]), "key laws come first");
  assert.equal(reason(data, "coulombs-law", "maxwell-gauss-electric"), "When the charges are points and stay at rest; together with Lorentz force.");
  assert.equal(reason(data, "gauss-law", "maxwell-gauss-electric"), "It is the same law.");
  for (const l of DEEPER_LINKS) for (const p of l.of) if (data.byId[l.id].from.includes(p)) assert.match(reason(data, l.id, p), /^[A-Z].*\.$/, l.id);
  for (const c of SPECIAL_CASES) assert.match(reason(data, c.id, c.of), /^(When|It|Maxwell's) .*\.$/);
});
