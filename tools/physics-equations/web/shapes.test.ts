import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES, byId } from "./records.ts";
import { evaluate, parseEquation, parseExpr, symbolsOf } from "./expr.ts";
import references from "../references.json" with { type: "json" };
import { SHAPES, problem, shapesFor, work } from "./tables/shapes.ts";
import type { Shape } from "./tables/shapes.ts";

const all = SHAPES.flatMap((g) => g.shapes);
const get = (id: string): Shape => all.find((s) => s.id === id)!;
const refs = new Set(references.sources.map((r) => r.id));
const close = (a: number, b: number, share: number, what: string): void => assert.ok(Math.abs(a - b) <= share * Math.abs(b), `${what}: ${a} is not ${b}`);
const at = (id: string, v: Record<string, number>): number[] => work(get(id), v);

test("shapes: each has a source, and its formulas use exactly its sizes", () => {
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  for (const s of all) {
    assert.ok(refs.has(s.ref), s.id);
    const used = new Set(s.results.flatMap((r) => symbolsOf(parseExpr(r.f))).filter((x) => x !== "pi"));
    assert.deepEqual([...used].sort(), s.sizes.map((z) => z.s).sort(), s.id);
  }
});

// The formulas against sums over many small parts: an independent way to the same numbers.
const N = 400;
/** Area and the second moments about the centroid of a face that fills `inside` within a box. */
function sum(inside: (x: number, y: number) => boolean, w: number, h: number): [number, number, number] {
  let A = 0, X = 0, Y = 0, XX = 0, YY = 0;
  const dx = w / N, dy = h / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (i + 0.5) * dx, y = (j + 0.5) * dy;
    if (inside(x, y)) { A++; X += x; Y += y; XX += x * x; YY += y * y; }
  }
  const d = dx * dy;
  return [A * d, (YY - Y * Y / A) * d, (XX - X * X / A) * d];
}
test("shapes: the formulas of the cross-sections agree with adding up small parts", () => {
  const faces: [string, Record<string, number>, (x: number, y: number) => boolean, number, number][] = [
    ["rectangle", { b: 2, h: 3 }, () => true, 2, 3],
    ["circle", { r: 1 }, (x, y) => Math.hypot(x - 1, y - 1) < 1, 2, 2],
    ["tube", { r_o: 1, r_i: 0.6 }, (x, y) => { const q = Math.hypot(x - 1, y - 1); return q < 1 && q > 0.6; }, 2, 2],
    ["box", { B: 2, H: 3, b: 1.5, h: 2 }, (x, y) => !(Math.abs(x - 1) < 0.75 && Math.abs(y - 1.5) < 1), 2, 3],
    ["i-section", { B: 2, H: 3, t_f: 0.3, t_w: 0.2 }, (x, y) => y < 0.3 || y > 2.7 || Math.abs(x - 1) < 0.1, 2, 3],
    ["triangle", { b: 2, h: 3 }, (x, y) => x / 2 + y / 3 < 1, 2, 3],
    ["semicircle", { r: 1 }, (x, y) => Math.hypot(x - 1, y) < 1, 2, 1],
    ["quarter-circle", { r: 1 }, (x, y) => Math.hypot(x, y) < 1, 1, 1],
  ];
  assert.deepEqual(faces.map((f) => f[0]).sort(), SHAPES[1].shapes.map((s) => s.id).sort());
  for (const [id, v, inside, w, h] of faces) {
    const [A, ix, iy] = sum(inside, w, h), got = at(id, v);
    close(got[0], A, 0.006, `${id} area`); close(got[1], ix, 0.012, `${id} about x`); close(got[2], iy, 0.012, `${id} about y`);
    const s = get(id);
    if (s.results.some((r) => r.kind === "section-modulus")) { close(got[3], ix / (h / 2), 0.012, `${id} modulus x`); close(got[4], iy / (w / 2), 0.012, `${id} modulus y`); }
    const polar = s.results.findIndex((r) => r.kind === "polar");
    if (polar >= 0) close(got[polar], ix + iy, 0.012, `${id} polar`);
  }
});

test("shapes: the moments of inertia agree with adding up small parts of the body", () => {
  /** M times the average of the squared distance from the axis. */
  const mean = (points: [number, number][]): number => points.reduce((a, [d2, m]) => a + d2 * m, 0) / points.reduce((a, [, m]) => a + m, 0);
  const steps = (n: number, a: number, b: number): number[] => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
  const turn = steps(360, 0, 2 * Math.PI);
  const cases: Record<string, [Record<string, number>, [number, number][]]> = {
    hoop: [{ M: 3, R: 2 }, turn.map(() => [4, 1])],
    disc: [{ M: 3, R: 2 }, steps(N, 0, 2).map((r) => [r * r, r])],
    "ring-cylinder": [{ M: 3, R_1: 1, R_2: 2 }, steps(N, 1, 2).map((r) => [r * r, r])],
    "cylinder-across": [{ M: 3, R: 1, L: 5 }, steps(60, 0, 1).flatMap((r) => steps(24, 0, 2 * Math.PI).flatMap((a) => steps(60, -2.5, 2.5).map((z): [number, number] => [z * z + (r * Math.cos(a)) ** 2, r])))],
    "rod-middle": [{ M: 3, L: 5 }, steps(N, -2.5, 2.5).map((z) => [z * z, 1])],
    "rod-end": [{ M: 3, L: 5 }, steps(N, 0, 5).map((z) => [z * z, 1])],
    sphere: [{ M: 3, R: 2 }, steps(N, 0, 2).flatMap((r) => steps(60, 0, Math.PI).map((a): [number, number] => [(r * Math.sin(a)) ** 2, r * r * Math.sin(a)]))],
    shell: [{ M: 3, R: 2 }, steps(N, 0, Math.PI).map((a) => [(2 * Math.sin(a)) ** 2, Math.sin(a)])],
    "hoop-diameter": [{ M: 3, R: 2 }, turn.map((a) => [(2 * Math.cos(a)) ** 2, 1])],
    slab: [{ M: 3, a: 2, b: 4 }, steps(200, -1, 1).flatMap((x) => steps(200, -2, 2).map((y): [number, number] => [x * x + y * y, 1]))],
  };
  assert.deepEqual(Object.keys(cases).sort(), SHAPES[0].shapes.map((s) => s.id).sort());
  for (const [id, [v, points]] of Object.entries(cases)) close(at(id, v)[0], v.M * mean(points), 0.001, id);
});

test("shapes: they agree with the entries of this tool that give the same thing, typed separately from their own sources", () => {
  const E = byId(ENTRIES), entry = (id: string, v: Record<string, number>): number => evaluate(parseEquation(E[id].formula).rhs, v);
  const own = (id: string): string[] => symbolsOf(parseEquation(E[id].formula).rhs);
  assert.deepEqual(own("polar-second-moment-hollow-shaft").filter((s) => s !== "pi").sort(), ["r_i", "r_o"]);
  close(at("tube", { r_o: 0.05, r_i: 0.03 })[5], entry("polar-second-moment-hollow-shaft", { r_o: 0.05, r_i: 0.03 }), 1e-12, "tube");
  const same: [string, number, string, Record<string, number>][] = [["rod-middle", 0, "inertia-rod-centre", { M: 3, L: 5 }], ["disc", 0, "inertia-disk", { M: 3, R: 2 }], ["sphere", 0, "inertia-solid-sphere", { M: 3, R: 2 }], ["rectangle", 1, "second-moment-rectangle", { b: 2, h: 3 }], ["circle", 1, "second-moment-circle", { r: 2 }]];
  for (const [shape, i, id, v] of same) {
    const vals = Object.values(v), env = { ...v, ...Object.fromEntries(own(id).filter((s) => !(s in v) && s !== "pi").map((s) => [s, v[Object.keys(v).find((k) => k.toLowerCase() === s[0].toLowerCase())!] ?? vals[0]])) };
    close(at(shape, v)[i], entry(id, env), 1e-12, `${shape} and ${id}`);
  }
});

test("shapes: sizes that make no shape are refused, and each kind of result has shapes", () => {
  assert.equal(problem(get("disc"), { M: 1, R: 1 }), "");
  assert.equal(problem(get("disc"), { M: 1, R: 0 }), "The radius must be a number above 0.");
  assert.equal(problem(get("tube"), { r_o: 1, r_i: 2 }), "The outer radius must be larger than the inner radius.");
  assert.equal(problem(get("i-section"), { B: 2, H: 3, t_f: 1.6, t_w: 0.2 }), "Half the whole height must be larger than the thickness of each flange.");
  for (const [use, n] of [["shape:inertia", 10], ["shape:second-moment", 8], ["shape:polar", 2]] as const) assert.equal(shapesFor(use).length, n);
});
