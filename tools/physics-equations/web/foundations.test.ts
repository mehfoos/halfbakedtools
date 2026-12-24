import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ENTRIES, SPECIAL_CASES, THEORIES, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { KEY_LAW_REACH, foundationsOf } from "./foundations.ts";

const REFERENCES = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[];
const E = byId(ENTRIES), R = byId(REFERENCES), F = foundationsOf(ENTRIES, THEORIES, SPECIAL_CASES);

test("every theory names existing entries that are not definitions, each once, and a source that starts from them", () => {
  const ids = THEORIES.flatMap((t) => t.equations);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(THEORIES.map((t) => t.id)).size, THEORIES.length);
  for (const id of ids) assert.ok(E[id] && E[id].kind !== "definition", id);
  for (const t of THEORIES) assert.ok(R[t.basis.ref] && t.basis.where && t.basis.says && t.summary.split(/[.!?](?= |$)/).filter(Boolean).length === 2, t.id);
});

test("every special case names two entries, a condition, a reason and a source that was read", () => {
  assert.equal(new Set(SPECIAL_CASES.map((c) => `${c.id} ${c.of}`)).size, SPECIAL_CASES.length);
  for (const c of SPECIAL_CASES) {
    const name = `${c.id} from ${c.of}`;
    assert.ok(E[c.id] && E[c.of] && c.id !== c.of, name);
    assert.ok(R[c.ref] && c.where, `${name}: source`);
    assert.match(c.when, /^[^A-Z].*[^.]$/, `${name}: the condition is part of a sentence`);
    assert.match(c.how, /^[A-Z½].*\.$/, `${name}: the reason is a sentence`);
  }
});

test("read from the foundations down, the links have no loop, and a foundation rests on nothing", () => {
  for (const id of THEORIES.flatMap((t) => t.equations)) {
    assert.deepEqual(F.parents(id), []);
    assert.equal(F.level(id), 0);
    assert.deepEqual(F.path(id), [id]);
  }
  const loop = [...SPECIAL_CASES, { id: "schwarzschild-metric", of: "schwarzschild-radius", when: "x", how: "X.", ref: "rubilar-rg", where: "x" }];
  assert.throws(() => foundationsOf(ENTRIES, THEORIES, loop), /Loop/);
});

test("the path from a foundation is made of links and is the shortest", () => {
  assert.deepEqual(F.path("coulombs-law"), ["maxwell-gauss-electric", "coulombs-law"]);
  assert.deepEqual(F.path("gravitation"), ["einstein-field-equation", "gravitation"]);
  for (const e of ENTRIES) {
    const way = F.path(e.id);
    assert.equal(way.length > 0, F.theories(e.id).length > 0, e.id);
    if (!way.length) continue;
    assert.equal(F.level(way[0]), 0, e.id);
    assert.equal(way.at(-1), e.id);
    for (let i = 1; i < way.length; i++) assert.ok(F.parents(way[i]).includes(way[i - 1]), `${e.id}: ${way[i - 1]} to ${way[i]}`);
    for (const p of F.parents(e.id)) if (F.path(p).length) assert.ok(way.length <= F.path(p).length + 1, e.id);
  }
});

test("key laws follow the stated rule", () => {
  const roots = new Set(THEORIES.flatMap((t) => t.equations));
  const rule = (e: Entry): boolean => e.kind === "law" && !roots.has(e.id)
    && (SPECIAL_CASES.some((c) => c.id === e.id && roots.has(c.of)) || F.reach(e.id) >= KEY_LAW_REACH);
  assert.deepEqual(ENTRIES.filter((e) => F.level(e.id) === 1).map((e) => e.id), ENTRIES.filter(rule).map((e) => e.id));
  assert.equal(F.level("newton-second-law"), 1);
  assert.equal(F.level("coulombs-law"), 1);
});
