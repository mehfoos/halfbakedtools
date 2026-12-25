// Checks that every record is complete, consistent and reproduces its source's worked example.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES, QUANTITIES, CONSTANTS, FAMILIES, SUBJECTS, byId } from "./records.ts";
import { calcEquation, arithmeticEquation, symbolDims, fromSIValue, matchesPrinted, toSIValue, depthOf, unitDim, unitKey } from "./model.ts";
import { readFileSync } from "node:fs";
import { EMPIRICAL_LAWS } from "./records/empirical.ts";
import { FURTHER } from "./records/further-sources.ts";
import { FURTHER_ENGINEERING } from "./records/further-sources-engineering.ts";
import { FURTHER_BIOLOGY } from "./records/further-sources-biology.ts";
import { FURTHER_ASTRONOMY } from "./records/further-sources-astronomy.ts";
import { FURTHER_RELATIVITY } from "./records/further-sources-relativity.ts";
import { FURTHER_GAPS } from "./records/further-sources-gaps.ts";
import { FURTHER_FLOW } from "./records/further-sources-flow.ts";
import { FURTHER_MODERN } from "./records/further-sources-modern.ts";
import { FURTHER_CHEMISTRY } from "./records/further-sources-chemistry.ts";
import { FURTHER_MECHANICS } from "./records/further-sources-mechanics.ts";
import { SECOND_AGREES, SECOND_PARTLY } from "./records/second-source.ts";
import { parseEquation, evaluate, symbolsOf, isEvaluable } from "./expr.ts";
import { checkEquation } from "./dim.ts";
import { solveFor } from "./solve.ts";
import { formatNumber } from "./print.ts";
import { checksOf, versionDifference } from "./checks.ts";

const REFERENCES = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")).sources as { id: string; usedFor: string }[];
const PAGES = JSON.parse(readFileSync(new URL("../tool.json", import.meta.url), "utf8")).pages.map((p: { page: string }) => p.page) as string[];
const Q = byId(QUANTITIES), C = byId(CONSTANTS), R = byId(REFERENCES), E = byId(ENTRIES);

test("ids are unique and every link resolves", () => {
  assert.equal(new Set(ENTRIES.map((e) => e.id)).size, ENTRIES.length);
  for (const e of ENTRIES) {
    assert.match(e.id, /^[a-z0-9-]+$/);
    assert.ok(!PAGES.includes(e.id) && !e.id.startsWith("quantity-"), `${e.id}: the address is taken by another page`);
    assert.ok(R[e.source.ref], `${e.id}: source`);
    assert.ok(Array.isArray(e.aka), `${e.id}: other names`);
    assert.ok(SUBJECTS.find((s) => s.id === e.subject)?.topics.some((t) => t.id === e.topic), `${e.id}: subject and topic`);
    if (e.approxOf) assert.ok(E[e.approxOf.id] && R[e.approxOf.ref], `${e.id}: general form and its source`);
    const second = e.checks?.second;
    assert.ok(second && R[second.ref] && second.name && second.where, `${e.id}: every equation has a second source`);
    assert.notEqual(second.ref, e.source.ref, `${e.id}: the second source is another one`);
    for (const s of e.simplifications ?? []) assert.ok(R[s.ref], `${e.id}: ${s.title}`);
    for (const f of e.from) assert.ok(E[f.id], `${e.id}: from ${f.id}`);
    for (const s of e.solved ?? []) assert.ok(E[s.entry], `${e.id}: solved ${s.entry}`);
    for (const c of e.constants) assert.ok(C[c], `${e.id}: constant ${c}`);
    for (const [name, u] of Object.entries(e.symbols)) assert.ok(Q[u.q], `${e.id}: quantity of ${name}`);
    if (e.family) assert.ok(FAMILIES.some((f) => f.id === e.family && f.versions.some((v) => v.entry === e.id)));
    if (e.kind === "derived") assert.ok(e.from.length > 0 || e.derivation?.startsWith("This is a result of mathematics"), `${e.id}: a derived entry names what it follows from`);
    if (e.kind !== "derived") assert.ok(e.kind === "definition" || e.kind === "law");
  }
  for (const q of QUANTITIES) for (const v of q.refValues) assert.ok(R[v.ref], `${q.id}: ${v.label}`);
  for (const c of CONSTANTS) assert.ok(R[c.ref], c.id);
  for (const f of FAMILIES) assert.ok(R[f.ref], f.id);
  for (const list of [QUANTITIES, CONSTANTS, FAMILIES, SUBJECTS] as { id: string }[][]) assert.equal(new Set(list.map((x) => x.id)).size, list.length);
});

test("the lists of second sources name existing entries, each once", () => {
  for (const id of [...Object.keys(SECOND_AGREES), ...Object.keys(SECOND_PARTLY), ...Object.keys(FURTHER), ...Object.keys(FURTHER_ENGINEERING), ...Object.keys(FURTHER_MECHANICS), ...Object.keys(FURTHER_CHEMISTRY), ...Object.keys(FURTHER_BIOLOGY), ...Object.keys(FURTHER_ASTRONOMY), ...Object.keys(FURTHER_RELATIVITY), ...Object.keys(FURTHER_MODERN), ...Object.keys(FURTHER_FLOW), ...Object.keys(FURTHER_GAPS)]) assert.ok(E[id], id);
  for (const id of Object.keys(FURTHER)) assert.ok(!SECOND_AGREES[id], `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_ENGINEERING)) assert.ok(!SECOND_AGREES[id] && !FURTHER[id], `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_MECHANICS)) assert.ok(!SECOND_AGREES[id] && !FURTHER[id] && !FURTHER_ENGINEERING[id], `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_CHEMISTRY)) assert.ok(!SECOND_AGREES[id] && !FURTHER[id] && !FURTHER_ENGINEERING[id] && !FURTHER_MECHANICS[id], `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_BIOLOGY)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY].some((list) => list[id]), `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_ASTRONOMY)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY, FURTHER_BIOLOGY].some((list) => list[id]), `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_RELATIVITY)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY, FURTHER_BIOLOGY, FURTHER_ASTRONOMY].some((list) => list[id]), `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_MODERN)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY, FURTHER_BIOLOGY, FURTHER_ASTRONOMY, FURTHER_RELATIVITY].some((list) => list[id]), `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_FLOW)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY, FURTHER_BIOLOGY, FURTHER_ASTRONOMY, FURTHER_RELATIVITY, FURTHER_MODERN].some((list) => list[id]), `${id}: already has its second source`);
  for (const id of Object.keys(FURTHER_GAPS)) assert.ok(!SECOND_AGREES[id] && ![FURTHER, FURTHER_ENGINEERING, FURTHER_MECHANICS, FURTHER_CHEMISTRY, FURTHER_BIOLOGY, FURTHER_ASTRONOMY, FURTHER_RELATIVITY, FURTHER_MODERN, FURTHER_FLOW].some((list) => list[id]), `${id}: already has its second source`);
});

test("every second source in the reference list is used", () => {
  const used = new Set(ENTRIES.map((e) => e.checks!.second!.ref));
  for (const r of REFERENCES) if (r.usedFor.startsWith("Second source")) assert.ok(used.has(r.id), r.id);
});

test("every empirical law is no definition and names the source that says so", () => {
  for (const [id, x] of Object.entries(EMPIRICAL_LAWS)) assert.ok(E[id] && E[id].kind !== "definition" && R[x.ref] && x.where && x.text, id);
});

test("every symbol in every formula is explained, and nothing unused is listed", () => {
  for (const e of ENTRIES) {
    const used = new Set<string>();
    for (const src of [e.formula, e.calc?.formula, e.stable].filter(Boolean) as string[]) for (const s of symbolsOf(parseEquation(src))) used.add(s);
    for (const s of symbolsOf(calcEquation(e, E))) used.add(s);
    for (const s of used) assert.ok(e.symbols[s] || e.constants.includes(s), `${e.id}: ${s} is not explained`);
    for (const s of [...Object.keys(e.symbols), ...e.constants]) assert.ok(used.has(s), `${e.id}: ${s} is listed but not used`);
  }
});

test("the links from fundamentals outward have no loops", () => {
  for (const e of ENTRIES) assert.ok(depthOf(e.id, E) >= 0);
  assert.equal(depthOf("average-velocity", E), 0);
  assert.equal(depthOf("velocity", E), 1, "velocity is the limit of the average velocity");
  assert.equal(depthOf("kinetic-energy", E), depthOf("kinetic-energy-relativistic", E) + 1, "an approximation is one step after its general form");
});

test("both sides of every equation have the same dimensions", () => {
  for (const e of ENTRIES) {
    const dims = symbolDims(e, Q, C);
    for (const src of [e.formula, e.calc?.formula, e.stable].filter(Boolean) as string[]) {
      const r = checkEquation(parseEquation(src), dims);
      assert.ok(r.ok, `${e.id}: ${src}: ${r.ok ? "" : r.message}`);
    }
    const r = checkEquation(calcEquation(e, E), dims);
    assert.ok(r.ok, `${e.id} (calculator form): ${r.ok ? "" : r.message}`);
  }
});

test("calculable entries can be calculated; statement entries cannot", () => {
  for (const e of ENTRIES) {
    const eq = calcEquation(e, E);
    const imaginary = Object.values(e.symbols).some((s) => s.q === "imaginary-unit"); // no plain number can stand for it
    assert.equal(isEvaluable(eq.lhs) && isEvaluable(eq.rhs) && !imaginary, e.form === "calculable", e.id);
  }
});

test("each source's worked example is reproduced to the figures the source prints", () => {
  let n = 0;
  for (const e of ENTRIES) {
    const ex = e.example;
    if (!ex) continue;
    n++;
    const env: Record<string, number> = {};
    for (const c of e.constants) env[c] = ex.constants?.[c] ?? C[c].value;
    for (const [s, [v, u]] of Object.entries(ex.given)) env[s] = toSIValue(v, u);
    const res = solveFor(arithmeticEquation(e, E), ex.find, env);
    const got = res.roots.map((r) => formatNumber(fromSIValue(r.value, ex.answer[1]), ex.sig));
    assert.ok(res.roots.some((r) => matchesPrinted(r.value, ex.answer, ex.sig)), `${e.id}: wanted ${ex.answer.join(" ")}, got ${got.join(" or ")}`);
  }
  assert.ok(n >= 11);
});

test("round trip: solve for each symbol in turn and get the starting number back", () => {
  for (const e of ENTRIES) {
    const ex = e.example;
    if (!ex || e.form !== "calculable") continue;
    const eq = arithmeticEquation(e, E);
    const env: Record<string, number> = {};
    for (const c of e.constants) env[c] = ex.constants?.[c] ?? C[c].value;
    for (const [s, [v, u]] of Object.entries(ex.given)) env[s] = toSIValue(v, u);
    env[ex.find] = solveFor(eq, ex.find, env).roots.find((r) => matchesPrinted(r.value, ex.answer, ex.sig))!.value;
    for (const s of Object.keys(ex.given)) {
      if (e.symbols[s]?.noSolve) continue;
      const rest = { ...env };
      delete rest[s];
      const u = e.symbols[s];
      const res = solveFor(eq, s, rest, { min: u.min, max: u.max, exclusiveMin: u.exclusiveMin, exclusiveMax: u.exclusiveMax });
      const target = env[s];
      // A value that the equation does not pin down (for example x₀ multiplied by nothing) is skipped by the solver's own message.
      assert.ok(res.roots.some((r) => Math.abs(r.value - target) <= 1e-6 * Math.max(Math.abs(target), 1e-12)) || (target === 0 && res.roots.some((r) => Math.abs(r.value) < 1e-9)),
        `${e.id}: solving for ${s} gave ${res.roots.map((r) => r.value).join(", ") || res.message}, wanted ${target}`);
    }
  }
});

test("the stable form of a formula equals the printed form", () => {
  for (const e of ENTRIES) {
    if (!e.stable) continue;
    const a = calcEquation(e, E), b = parseEquation(e.stable);
    for (const beta of [0.3, 0.6, 0.9, 0.99]) {
      const env = { m: 2.5, u: beta * 299792458, c: 299792458 };
      const x = evaluate(a.rhs, env), y = evaluate(b.rhs, env);
      assert.ok(Math.abs(x - y) <= 1e-10 * Math.abs(y), `${e.id} at ${beta}c: ${x} against ${y}`);
    }
  }
});

test("limit: the fuller version of a family approaches the simple one", () => {
  for (const f of FAMILIES) for (const v of f.versions.slice(1)) {
    assert.equal(E[f.versions[0].entry].approxOf?.id, v.entry, `${f.id}: the simple version names its general form`);
    let last = Infinity;
    for (const x of f.approach.values) {
      const d = versionDifference(f, v.entry, x, E, C);
      assert.ok(d < last, `${f.id}: difference should shrink (${d} at ${x})`);
      last = d;
    }
    assert.ok(last < f.approach.within);
  }
});

test("every check a computer can make passes, and the rest say plainly whether they were made", () => {
  for (const e of ENTRIES) {
    const checks = checksOf(e, { E, Q, C, families: FAMILIES });
    assert.equal(checks.length, 6);
    for (const c of checks) assert.notEqual(c.state, "fail", `${e.id}: ${c.name}: ${c.text}`);
  }
});

test("a suggested simpler formula is what the full formula gives with those values", () => {
  for (const e of ENTRIES) for (const s of e.simplifications ?? []) {
    if (!s.result) continue;
    const full = parseEquation(e.formula), simple = parseEquation(s.result);
    const names = symbolsOf(full);
    for (let k = 1; k <= 4; k++) {
      const env: Record<string, number> = {};
      names.forEach((n, i) => { env[n] = 0.7 * k + 1.3 * i + 0.5; });
      for (const [n, [v, u]] of Object.entries(s.set)) env[n] = toSIValue(v, u);
      const d1 = evaluate(full.lhs, env) - evaluate(full.rhs, env), d2 = evaluate(simple.lhs, env) - evaluate(simple.rhs, env);
      assert.ok(Math.abs(d1 - d2) < 1e-9, `${e.id}: ${s.title}`);
    }
  }
});

test("reference values and unit choices are in units of the right kind", () => {
  for (const q of QUANTITIES) {
    const d = unitDim(q.si);
    for (const u of q.units) if (typeof u === "string") assert.deepEqual(unitDim(u), d, `${q.id}: ${u}`);
    for (const v of q.refValues) assert.deepEqual(unitDim(v.unit), d, `${q.id}: ${v.label}`);
  }
  for (const c of CONSTANTS) assert.ok(unitDim(c.unit));
});

test("every unit offered for a quantity can be converted and has the quantity's dimension", () => {
  for (const q of QUANTITIES) for (const u of q.units) {
    const k = unitKey(u);
    assert.deepEqual([...unitDim(k)], [...unitDim(q.si)], `${q.id}: ${k}`);
    if (typeof u !== "string") assert.ok(Math.abs(toSIValue(1, k) / u.factor - 1) < 1e-12, `${q.id}: ${k}`);
  }
});
