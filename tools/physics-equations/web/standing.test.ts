import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEEPER_LINKS, ENTRIES, FROM_DEFINITIONS, MEASURED, MODELS, NOT_CONNECTED, PRINCIPLES, SPECIAL_CASES, THEORIES, byId } from "./records.ts";
import { REST, STANDING, mapFile } from "./mapdata.ts";
import { homesOf, linkUp, onlyRank } from "./maplinks.ts";
import { partOf, partsOf } from "./map-shared.ts";
import { buildTree } from "./map-key.ts";
import { SHAPES_OF, bandOf, isStart } from "./standing.ts";
import type { Band } from "./standing.ts";

const R = byId(JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string }[]);
const E = byId(ENTRIES), founds = THEORIES.flatMap((t) => t.equations), principles = PRINCIPLES.equations.map((p) => p.id), data = linkUp(mapFile(undefined, "foundations"));

test("every deeper link names entries, a condition, a reason and a source, once, and is not also a special case", () => {
  assert.equal(new Set(DEEPER_LINKS.map((l) => l.id)).size, DEEPER_LINKS.length);
  for (const l of DEEPER_LINKS) {
    assert.ok(E[l.id] && l.of.length && l.of.every((p) => E[p] && p !== l.id) && new Set(l.of).size === l.of.length, l.id);
    assert.ok(R[l.ref] && l.where && (!l.second || (R[l.second.ref] && l.second.where && l.second.says)), `${l.id}: source`);
    assert.match(l.when, /[^.]$/, `${l.id}: the condition is part of a sentence`);
    assert.match(l.how, /^\S.*\.$/, `${l.id}: the reason is a sentence`);
    assert.ok(!SPECIAL_CASES.some((c) => c.id === l.id), l.id);
    assert.ok(!founds.includes(l.id) && !principles.includes(l.id), `${l.id} starts on its own`);
  }
});

test("the lists say each thing once, each with its text", () => {
  const lists = [Object.keys(MODELS), Object.keys(NOT_CONNECTED), Object.keys(MEASURED), FROM_DEFINITIONS], all = lists.flat();
  for (const id of all) assert.ok(E[id] && !founds.includes(id) && !principles.includes(id), id);
  assert.equal(new Set(all).size, all.length);
  // Without a source it is this tool's own judgement, which the methods page says.
  for (const [id, m] of Object.entries({ ...MODELS, ...MEASURED })) assert.ok(!!m.ref === !!m.where && (!m.ref || R[m.ref]) && /\.$/.test(m.text), id);
  for (const [id, text] of Object.entries(NOT_CONNECTED)) assert.match(text, /^[A-Z].*\.$/, id);
  for (const p of PRINCIPLES.equations) assert.ok(E[p.id]?.kind === "law" && !founds.includes(p.id) && p.sources.every((s) => R[s.ref] && s.where), p.id);
});

test("no entry stands better than anything it rests on", () => {
  const order: Band[] = ["definition", "foundation", "principle", "measured", "model", "gap"], rank = (id: string): number => order.indexOf(bandOf(STANDING.get(id)!));
  const said = new Set([...Object.keys(MODELS), ...Object.keys(NOT_CONNECTED), ...Object.keys(MEASURED), ...FROM_DEFINITIONS]);
  for (const e of ENTRIES) {
    const s = STANDING.get(e.id)!, ps = REST.parents(e.id);
    assert.equal(s === "foundation", founds.includes(e.id), e.id);
    assert.equal(s === "principle", principles.includes(e.id), e.id);
    if (!said.has(e.id) && ps.length && s !== "gap") assert.equal(rank(e.id), Math.max(...ps.map(rank)), e.id);
  }
  const n = (s: string): number => [...STANDING.values()].filter((x) => x === s).length;
  assert.equal(n("foundation"), 12);
  assert.equal(n("principle"), 4);
});

test("on the map each entry stands under one of its own kind, and each kind has a mark of its own", () => {
  const homes = homesOf(data), parts = partsOf(data).map((p) => p.id);
  for (const e of data.entries) {
    assert.equal(homes[e.id].sort, bandOf(e.standing), e.id);
    assert.equal(bandOf(data.byId[homes[e.id].root].standing), bandOf(e.standing), e.id);
    assert.ok(parts.includes(partOf(data, homes[e.id])), e.id);
  }
  assert.equal(new Set(Object.values(SHAPES_OF)).size, Object.keys(SHAPES_OF).length);
});

test("in the picture from the foundations only foundations and principles are on the inmost ring, and the rest stands apart", () => {
  for (const shown of ["foundations", "laws", "all"] as const) {
    const d = linkUp(onlyRank(data, shown)), t = buildTree(d), inner = t.nodes.filter((n) => n.ring === t.rings[0]).map((n) => n.e.id);
    assert.deepEqual(inner.sort(), [...founds, ...principles].sort(), shown);
    for (const n of t.nodes) if (n.out) { assert.ok(n.ring > t.rings[0] + 100, n.e.id); assert.ok(!isStart(n.e.standing) || !n.main || n.band !== "foundation", n.e.id); }
    t.wedges.forEach((w, i) => { const next = t.wedges[i + 1]; assert.ok(w.to > w.from && (!next || next.from - w.to >= (next.out && !w.out ? 0.19 : 0.01)), `${shown}: ${w.name}`); });
    assert.ok(t.wedges.at(-1)!.to < 2 * Math.PI - 0.18, shown);
  }
});
