import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEEPER_LINKS, ENTRIES, FURTHER_LINKS, LINK_ROLES, PRINCIPLES, ROUTES, SPECIAL_CASES, THEORIES, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { KEY_LAW_REACH, foundationsOf } from "./foundations.ts";
import type { Data } from "./foundations.ts";
import { REST as F } from "./mapdata.ts";

const REFERENCES = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const E = byId(ENTRIES), R = byId(REFERENCES), principles = PRINCIPLES.equations.map((p) => p.id);

test("every theory names existing entries that are not definitions, each once, its place among the others, and a source", () => {
  const ids = THEORIES.flatMap((t) => t.equations);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(THEORIES.map((t) => t.id)).size, THEORIES.length);
  for (const id of ids) assert.ok(E[id] && E[id].kind !== "definition", id);
  for (const t of THEORIES) assert.ok(R[t.basis.ref] && t.basis.where && t.basis.says && t.place && t.summary.split(/[.!?](?= |$)/).filter(Boolean).length === 2, t.id);
  for (const t of THEORIES) for (const id of t.also ?? []) assert.ok(E[id] && F.theories(id).includes(t.id), id);
});

test("every special case names two entries, a condition, a reason and a source that was read", () => {
  assert.equal(new Set(SPECIAL_CASES.map((c) => `${c.id} ${c.of}`)).size, SPECIAL_CASES.length);
  for (const c of SPECIAL_CASES) {
    const name = `${c.id} from ${c.of}`;
    assert.ok(E[c.id] && E[c.of] && c.id !== c.of, name);
    assert.ok(R[c.ref] && c.where && (!c.second || (R[c.second.ref] && c.second.where)), `${name}: source`);
    assert.match(c.when, /^[^A-Z].*[^.]$/, `${name}: the condition is part of a sentence`);
    assert.match(c.how, /^[A-Z½].*\.$/, `${name}: the reason is a sentence`);
  }
});

test("every further link names two entries and a reason, once, says where it was read or that it was not, and repeats no other link", () => {
  assert.equal(new Set(FURTHER_LINKS.map((l) => `${l.id} ${l.of}`)).size, FURTHER_LINKS.length);
  for (const l of FURTHER_LINKS) {
    const name = `${l.id} from ${l.of}`;
    assert.ok(E[l.id] && E[l.of] && l.id !== l.of, name);
    assert.match(l.how, /^\S.*\.$/, `${name}: the reason is a sentence`);
    assert.equal(!!l.ref, !!l.where, `${name}: a source and a place, or neither`);
    if (l.ref) assert.ok(R[l.ref] && (!l.second || (R[l.second.ref] && l.second.where && /\.$/.test(l.second.says))), `${name}: source`);
    assert.equal(F.links(l.id).filter((x) => x.id === l.of).length, 1, `${name}: named twice`);
  }
});

test("every role is given to a link that exists, once, and every other way uses premises", () => {
  const all = (id: string): string[] => [...E[id].from.map((f) => f.id), ...(E[id].approxOf ? [E[id].approxOf!.id] : []), ...F.links(id).map((l) => l.id)];
  for (const [id, r] of Object.entries(LINK_ROLES)) {
    const named = [...(r.quantity ?? []), ...(r.context ?? [])];
    assert.ok(E[id] && named.length && new Set(named).size === named.length, id);
    for (const p of named) assert.ok(all(id).includes(p), `${id}: no link to ${p}`);
  }
  for (const [id, ways] of Object.entries(ROUTES)) {
    assert.ok(ways.length > 1, id);
    for (const p of ways.flat()) assert.equal(F.links(id).find((l) => l.id === p)?.role, "premise", `${id}: ${p}`);
  }
});

test("read from the foundations down, the links have no loop, and a foundation rests on nothing", () => {
  for (const id of [...THEORIES.flatMap((t) => t.equations), ...principles]) {
    assert.deepEqual(F.parents(id), []);
    assert.equal(F.level(id), 0);
    assert.deepEqual(F.path(id), [id]);
  }
});

test("the path is made of links between entries that stand alike, and is the shortest", () => {
  assert.deepEqual(F.path("gravitation"), ["einstein-field-equation", "gravitation"]);
  const roots = [...THEORIES.flatMap((t) => t.equations), ...principles];
  for (const e of ENTRIES) {
    const way = F.path(e.id), s = F.standing(e.id);
    assert.equal(way.length > 0, roots.includes(e.id) || s === "from-foundation" || s === "from-principle", e.id);
    if (!way.length) continue;
    assert.equal(F.level(way[0]), 0, e.id);
    assert.equal(principles.includes(way[0]), s.endsWith("principle"), e.id);
    assert.equal(way.at(-1), e.id);
    for (let i = 1; i < way.length; i++) assert.ok(F.parents(way[i]).includes(way[i - 1]), `${e.id}: ${way[i - 1]} to ${way[i]}`);
    for (const p of F.parents(e.id)) if (F.path(p).length && principles.includes(F.path(p)[0]) === principles.includes(way[0])) assert.ok(way.length <= F.path(p).length + 1, e.id);
  }
});

test("key laws follow the stated rule", () => {
  const roots = new Set([...THEORIES.flatMap((t) => t.equations), ...principles]);
  const straight = (id: string, p: string): boolean => roots.has(p) && F.parents(id).includes(p);
  const rule = (e: Entry): boolean => e.kind === "law" && !roots.has(e.id)
    && (SPECIAL_CASES.some((c) => c.id === e.id && straight(e.id, c.of)) || DEEPER_LINKS.some((l) => l.id === e.id && l.of.some((p) => straight(e.id, p))) || F.reach(e.id) >= KEY_LAW_REACH);
  assert.deepEqual(ENTRIES.filter((e) => F.level(e.id) === 1).map((e) => e.id), ENTRIES.filter(rule).map((e) => e.id));
  assert.equal(F.level("newton-second-law"), 1);
  assert.equal(F.level("coulombs-law"), 1);
});

// ---------- the rule on a small set, worked out by hand ----------

/** Entries written as "id: kind < premise premise", where the kind is d(efinition), l(aw), r(esult) or e(mpirical law). */
const small = (lines: string[], more: Partial<Data> = {}): Data => ({
  entries: lines.map((l) => { const [, id, kind, , from] = /^(\w+): (\w)( < (.*))?$/.exec(l)!; return { id, kind: { d: "definition", l: "law", r: "derived", e: "law" }[kind], ...(kind === "e" ? { empirical: {} } : {}), from: (from ?? "").split(" ").filter(Boolean).map((p) => ({ id: p, how: "" })) } as unknown as Entry; }),
  theories: [{ id: "T", equations: ["f"] }, { id: "U", equations: ["g"] }] as Data["theories"], principles: ["p"], ...more,
});
const base = ["f: l", "g: l", "p: l", "d: d", "m: e", "o: l", "x: l"];
const standings = (d: Data): Record<string, string> => { const s = foundationsOf(d); return Object.fromEntries(d.entries.map((e) => [e.id, s.standing(e.id)])); };

test("an entry is as good as its weakest premise, and definitions cost nothing", () => {
  const s = standings(small([...base, "a: r < f d", "b: r < f p", "c: r < f p m", "h: r < m x", "i: r < x o", "j: r < a", "k: r < d", "n: r < k", "q: r < c f"], { own: (id) => (id === "x" ? "model" : undefined) }));
  assert.deepEqual(s, { f: "foundation", g: "foundation", p: "principle", d: "definition", m: "measured", o: "gap", x: "model",
    a: "from-foundation", b: "from-principle", c: "from-measured", h: "from-model", i: "gap", j: "from-foundation", k: "from-definition", n: "from-definition", q: "from-measured" });
});

test("only premises count, what is said of an entry comes first, and a sound derivation wins over the tag Empirical law", () => {
  const s = standings(small([...base, "a: r < f m", "b: r < f o", "c: r < d", "h: r < f", "i: e < f", "j: r < m"], {
    roles: { a: { quantity: ["m"] }, b: { context: ["o"] }, c: { quantity: ["d"] }, j: { context: ["m"] } }, own: (id) => (id === "h" ? "gap" : undefined),
  }));
  assert.deepEqual([s.a, s.b, s.c, s.h, s.i, s.j], ["from-foundation", "from-foundation", "from-definition", "gap", "from-foundation", "gap"]);
});

test("the better of two ways counts, and its premises are what the entry rests on", () => {
  const f = foundationsOf(small([...base, "a: r < m f g"], { routes: { a: [["m"], ["f", "g"]] } }));
  assert.equal(f.standing("a"), "from-foundation");
  assert.deepEqual(f.parents("a"), ["f", "g"]);
  assert.deepEqual(f.theories("a"), ["T", "U"]);
});

test("a premise without a source can weaken an entry but not connect it", () => {
  const link = (id: string, of: string, ref?: string) => ({ id, of, how: "", ...(ref ? { ref, where: "x" } : {}) });
  const s = standings(small([...base, "a: r", "b: r < f", "c: r", "h: r < f"], { further: [link("a", "f"), link("b", "m"), link("c", "f", "s"), link("h", "g")] }));
  assert.deepEqual([s.a, s.b, s.c, s.h], ["gap", "from-measured", "from-foundation", "from-foundation"]);
});

test("a link from another source takes the book's place unless both name the same, and a loop is an error", () => {
  const link = (id: string, of: string[]) => ({ id, of, when: "x", how: "X.", ref: "s", where: "x" });
  const f = foundationsOf(small([...base, "a: r < m", "b: r < m f"], { links: [link("a", ["f"]), link("b", ["m"])] }));
  assert.deepEqual([f.parents("a"), f.parents("b")], [["f"], ["m", "f"]]);
  assert.throws(() => foundationsOf(small([...base, "a: r < b", "b: r < a"])), /Loop/);
});
