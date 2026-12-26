import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEquation, evaluate, toSource, symbolsOf, FormulaError } from "./expr.ts";
import { isolate, solveFor, findRoots } from "./solve.ts";
import type { Isolation } from "./solve.ts";

const close = (a: number, b: number, rel = 1e-9): boolean => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-300);
const closed = (iso: Isolation) => {
  assert.equal(iso.kind, "closed", iso.kind === "none" ? iso.reason : "");
  return iso as Extract<Isolation, { kind: "closed" }>;
};
const values = (src: string, u: string, env: Record<string, number>, opts = {}) => solveFor(parseEquation(src), u, env, opts).roots.map((r) => r.value);

const VAT = "v = v_0 + a*t";
const XT = "x = x_0 + v_0*t + (1/2)*a*t^2";
const V2 = "v^2 = v_0^2 + 2*a*(x - x_0)";
const REL = "K = (1/sqrt(1 - v^2/c^2) - 1)*m*c^2";

test("v = v_0 + a*t for each variable", () => {
  const eq = parseEquation(VAT);
  assert.equal(toSource(closed(isolate(eq, "a")).branches[0].expr), "(v - v_0)/t");
  assert.equal(toSource(closed(isolate(eq, "t")).branches[0].expr), "(v - v_0)/a");
  assert.equal(toSource(closed(isolate(eq, "v_0")).branches[0].expr), "v - a*t");
  const forV = closed(isolate(eq, "v"));
  assert.equal(toSource(forV.branches[0].expr), "v_0 + a*t");
  assert.deepEqual(forV.steps, []);
  assert.ok(closed(isolate(eq, "t")).steps.length >= 2);
  const r = solveFor(eq, "v", { v_0: 70.0, a: -1.5, t: 40.0 });
  assert.equal(r.method, "closed");
  assert.ok(close(r.roots[0].value, 10.0));
  assert.equal(isolate(eq, "q").kind, "none");
});

test("x = x_0 + v_0*t + a*t^2/2 for t: quadratic", () => {
  const eq = parseEquation(XT);
  const iso = closed(isolate(eq, "t"));
  assert.equal(iso.branches.length, 2);
  assert.ok(iso.branches.every((b) => b.note));
  const both = solveFor(eq, "t", { x: 402, x_0: 0, v_0: 0, a: 26.0 });
  assert.equal(both.roots.length, 2);
  assert.ok(close(both.roots[0].value, -Math.sqrt(402 / 13)) && close(both.roots[1].value, Math.sqrt(402 / 13)));
  assert.ok(Math.abs(both.roots[1].value - 5.5609) < 1e-4);
  const pos = solveFor(eq, "t", { x: 402, x_0: 0, v_0: 0, a: 26.0 }, { min: 0 });
  assert.equal(pos.roots.length, 1);
  assert.ok(pos.roots[0].value > 0);
  assert.ok(pos.rejected.some((r) => r.value! < 0 && r.reason === "Outside the allowed range for this quantity."));

  const env = { x: 100, x_0: 10, v_0: 20, a: 4 };
  const ts = values(XT, "t", env);
  assert.equal(ts.length, 2);
  assert.ok(ts[0] < 0 && ts[1] > 0 && !close(-ts[0], ts[1]));
  for (const t of ts) assert.ok(close(evaluate(eq.rhs, { ...env, t }), 100));

  const none = solveFor(eq, "t", { x: -100, x_0: 0, v_0: 1, a: 2 });
  assert.equal(none.roots.length, 0);
  assert.ok(none.message && none.rejected.length > 0);

  for (const u of ["a", "v_0", "x_0", "x"]) assert.equal(closed(isolate(eq, u)).branches.length, 1, u);
});

test("degenerate quadratic (a = 0) still finds the answer", () => {
  const ts = values(XT, "t", { x: 100, x_0: 0, v_0: 20, a: 0 });
  assert.equal(ts.length, 1);
  assert.ok(close(ts[0], 5, 1e-6));
});

test("v^2 = v_0^2 + 2a(x - x_0)", () => {
  const eq = parseEquation(V2);
  const forV = closed(isolate(eq, "v"));
  assert.equal(forV.branches.length, 2);
  assert.match(forV.branches[1].note!, /negative/);
  assert.equal(closed(isolate(eq, "x")).branches.length, 1);
  const vs = values(V2, "v", { v_0: 0, a: 26.0, x: 402, x_0: 0 });
  assert.equal(vs.length, 2);
  assert.ok(Math.abs(vs[1] - 144.58) < 0.01 && close(vs[0], -vs[1]));
});

test("energy, gravitation, escape speed, work", () => {
  assert.ok(close(values("K = (1/2)*m*v^2", "v", { K: 50, m: 4 }, { min: 0 })[0], 5));
  const g = parseEquation("F = G*m_1*m_2/r^2");
  assert.equal(closed(isolate(g, "r")).branches.length, 2);
  const r = solveFor(g, "r", { F: 6.674e-11 * 4 / 4, G: 6.674e-11, m_1: 2, m_2: 2 }, { min: 0 });
  assert.equal(r.roots.length, 1);
  assert.ok(close(r.roots[0].value, 2));
  const esc = parseEquation("v_esc = sqrt(2*G*M/R)");
  const M = 5.972e24, R = 6.371e6, G = 6.674e-11, v = Math.sqrt(2 * G * M / R);
  assert.ok(close(values("v_esc = sqrt(2*G*M/R)", "M", { v_esc: v, G, R })[0], M));
  assert.ok(close(values("v_esc = sqrt(2*G*M/R)", "R", { v_esc: v, G, M })[0], R));
  assert.equal(closed(isolate(esc, "M")).branches.length, 1);
  // A negative escape speed cannot come from a square root: squaring would give a false answer.
  const bad = solveFor(esc, "M", { v_esc: -v, G, R });
  assert.equal(bad.roots.length, 0);
  const w = parseEquation("W = F*d*cos(theta)");
  assert.equal(closed(isolate(w, "theta")).branches.length, 2);
  const th = values("W = F*d*cos(theta)", "theta", { W: 5, F: 2, d: 5 });
  assert.deepEqual(th.map((x) => Number(x.toFixed(12))), [-Math.PI / 3, Math.PI / 3].map((x) => Number(x.toFixed(12))));
});

test("relativistic kinetic energy for v and m", () => {
  const eq = parseEquation(REL);
  const c = 299792458, v = 0.99 * c, m = 1.5;
  const K = evaluate(eq.rhs, { v, c, m });
  const iso = closed(isolate(eq, "v"));
  assert.equal(iso.branches.length, 2);
  const vs = values(REL, "v", { K, c, m }, { min: 0 });
  assert.equal(vs.length, 1);
  assert.ok(close(vs[0], v));
  assert.ok(close(values(REL, "m", { K, c, v })[0], m));
});

test("decay and exponentials", () => {
  const N = "N = N_0*exp(-lambda*t)";
  assert.equal(toSource(closed(isolate(parseEquation(N), "t")).branches[0].expr), "-ln(N/N_0)/lambda");
  assert.ok(close(values(N, "t", { N: 250, N_0: 1000, lambda: Math.LN2 / 10 })[0], 20));
  assert.ok(close(values(N, "lambda", { N: 250, N_0: 1000, t: 20 })[0], Math.LN2 / 10));
  assert.equal(toSource(closed(isolate(parseEquation("y = a^x"), "x")).branches[0].expr), "ln(y)/ln(a)");
  assert.ok(close(values("y = a^x", "x", { y: 8, a: 2 })[0], 3));
  assert.ok(close(values("y = a^x", "a", { y: 8, x: 3 })[0], 2));
  assert.ok(close(values("y = log10(x)", "x", { y: 3 })[0], 1000));
  assert.deepEqual(values("y = abs(x - 1)", "x", { y: 2 }), [-1, 3]);
});

test("no closed form: numeric search", () => {
  const kep = solveFor(parseEquation("M = E - e*sin(E)"), "E", { M: 1, e: 0.5 });
  assert.equal(kep.method, "numeric");
  assert.equal(kep.isolation.kind, "none");
  assert.equal(kep.roots.length, 1);
  assert.ok(Math.abs(kep.roots[0].value - 1.49870113) < 1e-8);
  const xe = solveFor(parseEquation("y = x*exp(x)"), "x", { y: 1 });
  assert.equal(xe.method, "numeric");
  assert.ok(close(xe.roots[0].value, 0.5671432904097838, 1e-12));
  const two = values("y = x*exp(x)", "x", { y: -0.2 });
  assert.equal(two.length, 2);
  const range = values("M = E - e*sin(E)", "E", { M: 1, e: 0.5 }, { numericRange: [0, 2] });
  assert.equal(range.length, 1);
});

test("display-only equations and bad input", () => {
  const d = parseEquation("F = deriv(p, t)");
  assert.equal(isolate(d, "F").kind, "none");
  const r = solveFor(d, "F", { p: 1, t: 1 });
  assert.equal(r.roots.length, 0);
  assert.ok(r.message);
  assert.throws(() => solveFor(parseEquation(VAT), "v", { v_0: 1, a: 1 }), FormulaError);
  const z = solveFor(parseEquation(VAT), "a", { v: 1, v_0: 0, t: 0 });
  assert.equal(z.roots.length, 0);
  assert.ok(z.rejected.some((x) => /divides by zero/.test(x.reason)));
  assert.ok(z.message);
  const sq = solveFor(parseEquation("y = x^2"), "x", { y: -4 });
  assert.ok(sq.rejected.some((x) => /square root of a negative number/.test(x.reason)));
  assert.equal(isolate(parseEquation("y = x - x"), "x").kind, "none");
});

test("limits are applied last", () => {
  const r = solveFor(parseEquation("y = x^2"), "x", { y: 4 }, { min: -2, exclusiveMin: true });
  assert.deepEqual(r.roots.map((x) => x.value), [2]);
  const out = solveFor(parseEquation("y = x^2"), "x", { y: 4 }, { min: 3 });
  assert.equal(out.roots.length, 0);
  assert.match(out.message!, /outside the allowed range/);
});

// ---- property test ----

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

type Case = { src: string; dep: string; compute: (e: Record<string, number>) => number; ranges?: Record<string, [number, number]> };
const CASES: Case[] = [
  { src: VAT, dep: "v", compute: (e) => e.v_0 + e.a * e.t },
  { src: XT, dep: "x", compute: (e) => e.x_0 + e.v_0 * e.t + 0.5 * e.a * e.t ** 2 },
  { src: V2, dep: "v", compute: (e) => Math.sqrt(e.v_0 ** 2 + 2 * e.a * (e.x - e.x_0)), ranges: { x: [6, 10] } },
  { src: "K = (1/2)*m*v^2", dep: "K", compute: (e) => 0.5 * e.m * e.v ** 2 },
  { src: "F = G*m_1*m_2/r^2", dep: "F", compute: (e) => e.G * e.m_1 * e.m_2 / e.r ** 2 },
  { src: "v_esc = sqrt(2*G*M/R)", dep: "v_esc", compute: (e) => Math.sqrt(2 * e.G * e.M / e.R) },
  { src: "W = F*d*cos(theta)", dep: "W", compute: (e) => e.F * e.d * Math.cos(e.theta), ranges: { theta: [0.1, 1.5] } },
  { src: REL, dep: "K", compute: (e) => (1 / Math.sqrt(1 - e.v ** 2 / e.c ** 2) - 1) * e.m * e.c ** 2, ranges: { c: [2, 3], v: [0.3, 1.9] } },
  { src: "N = N_0*exp(-lambda*t)", dep: "N", compute: (e) => e.N_0 * Math.exp(-e.lambda * e.t) },
  { src: "y = a^x", dep: "y", compute: (e) => e.a ** e.x, ranges: { a: [1.5, 3] } },
  { src: "M = E - e*sin(E)", dep: "M", compute: (e) => e.E - e.e * Math.sin(e.E), ranges: { e: [0.1, 0.9] } },
  { src: "y = x*exp(x)", dep: "y", compute: (e) => e.x * Math.exp(e.x) },
];

test("property: every variable of every formula is recovered", () => {
  const rand = rng(12345);
  let checked = 0;
  for (const c of CASES) {
    const eq = parseEquation(c.src);
    for (let trial = 0; trial < 6; trial++) {
      const env: Record<string, number> = {};
      for (const s of symbolsOf(eq)) {
        if (s === c.dep) continue;
        const [lo, hi] = c.ranges?.[s] ?? [0.5, 5];
        env[s] = lo + (hi - lo) * rand();
      }
      env[c.dep] = c.compute(env);
      for (const u of symbolsOf(eq)) {
        const given = { ...env };
        delete given[u];
        const r = solveFor(eq, u, given);
        const rel = r.method === "numeric" ? 1e-6 : 1e-9;
        assert.ok(r.roots.some((x) => close(x.value, env[u], rel)),
          `${c.src} for ${u}: wanted ${env[u]}, got [${r.roots.map((x) => x.value).join(", ")}] (${r.message ?? ""})`);
        checked++;
      }
    }
  }
  assert.ok(checked > 200);
});

test("findRoots", () => {
  const s = findRoots(Math.sin, 1, 10);
  assert.equal(s.length, 3);
  [Math.PI, 2 * Math.PI, 3 * Math.PI].forEach((p, i) => assert.ok(close(s[i], p, 1e-14)));
  assert.deepEqual(findRoots((x) => 1 / x, -1, 1), []);
  assert.deepEqual(findRoots((x) => 1 / x, -1, 1, { samples: 3 }), []);
  const two = findRoots((x) => (x - 2) ** 2 - 1e-6, 0, 3.7);
  assert.equal(two.length, 2);
  assert.ok(close(two[0], 1.999, 1e-9) && close(two[1], 2.001, 1e-9));
  const lg = findRoots((x) => Math.log10(x) - 5, 1e-12, 1e12, { log: true });
  assert.equal(lg.length, 1);
  assert.ok(close(lg[0], 1e5, 1e-12));
  assert.deepEqual(findRoots((x) => x, -1, 1, { samples: 3 }), [0]);
  assert.deepEqual(findRoots((x) => Math.tan(x), 1, 2), []);
});

test("hyperbolic functions are evaluated, and undone by the numeric search", () => {
  const eq = parseEquation("T = 1/(cosh(x)^2 + sinh(x)^2)");
  const T = 1 / (Math.cosh(1.5) ** 2 + Math.sinh(1.5) ** 2);
  assert.ok(Math.abs(solveFor(eq, "T", { x: 1.5 }).roots[0].value - T) < 1e-15);
  assert.ok(solveFor(eq, "x", { T }, { min: 0 }).roots.some((r) => Math.abs(r.value - 1.5) < 1e-6));
});

test("an unknown that drops out is reported, not answered with thousands of values", () => {
  const eq = parseEquation("q = Q*exp(-t/tau)");
  const none = solveFor(eq, "tau", { q: 2, Q: 2, t: 0 }, { min: 0, exclusiveMin: true });
  assert.equal(none.roots.length, 0);
  assert.match(none.message ?? "", /drops out/);
  assert.equal(solveFor(eq, "tau", { q: 1, Q: 2, t: 3 }, { min: 0, exclusiveMin: true }).roots.length, 1);
});

test("both roots are kept when one side of the equation is 0", () => {
  for (const tr of [-3, -0.8, 0.4, 1, 2.7]) for (const det of [-2, -1.7, -0.3, 0.02]) {
    if (tr * tr < 4 * det) continue;
    const r = values("lambda^2 - tr*lambda + det = 0", "lambda", { tr, det }), root = Math.sqrt(tr * tr - 4 * det);
    assert.equal(r.length, 2, `${tr} ${det}: ${r}`);
    assert.ok(close(r[0], (tr - root) / 2, 1e-7) && close(r[1], (tr + root) / 2, 1e-7), `${tr} ${det}: ${r}`);
  }
  // a false root of a squared equation is still set aside
  assert.deepEqual(values("sqrt(x + 6) - x = 0", "x", {}, { numericRange: [-10, 10] }).map((x) => Math.round(x * 1e6) / 1e6), [3]);
});

test("an answer at the very edge of its range is kept, in spite of rounding", () => {
  const c = 299792458;
  for (const v of [0.1, 0.37, 0.6, 0.83, 0.95]) assert.deepEqual(values("u*(1 + v*w/c^2) = v + w", "u", { v: v * c, w: c, c }, { min: -c, max: c }).map(Math.round), [c]);
});
