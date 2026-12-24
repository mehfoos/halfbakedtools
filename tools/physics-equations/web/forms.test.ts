import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES, byId } from "./records.ts";
import { evaluate, parseEquation, symbolsOf, toSource } from "./expr.ts";
import { formOf } from "./forms.ts";
import { sameForms } from "./same-form.ts";
import { calcEquation, parentsOf } from "./model.ts";
import type { Node } from "./types.ts";

const E = byId(ENTRIES), forms = sameForms(ENTRIES, () => 0);
const form = (s: string, constants: string[] = []) => formOf(parseEquation(s), (n) => constants.includes(n));
const same = (a: string, b: string, constants: string[] = []): boolean => form(a, constants).key === form(b, constants).key;
const reads = (s: string): string => { const { lhs, rhs } = form(s).pattern; return `${toSource(lhs)} = ${toSource(rhs)}`; };

test("names, order, number factors and constants do not change a form", () => {
  assert.ok(same("K = (1/2)*m*v^2", "U = I^2*L/2"));
  assert.ok(same("F = G*m*M/r^2", "F = q*Q/(4*pi*eps*r^2)", ["G", "pi", "eps"]));
  assert.ok(same("a = b + c*d", "v*w + u = x"));
  assert.ok(same("c = sqrt(a^2 + b^2)", "p^2 + q^2 = r^2"));
  assert.ok(same("1/R = 1/A + 1/B", "R = (1/A + 1/B)^(-1)"));
  assert.ok(same("y = -(a - b)/a", "q = (s - t)/t"));
  assert.ok(same("y = a*exp(-(b - c)/d)", "p = q*exp((r - s)/t)"));
  assert.ok(same("y = (a - b)/(a + b)", "q = (s - t)/(t + s)"));
});

test("different forms stay apart", () => {
  assert.ok(!same("y = a*b^2", "y = a/b^2"));
  assert.ok(!same("y = a*b^2", "y = a*b^3"));
  assert.ok(!same("y = a + b*c", "y = a - b*c"));
  assert.ok(!same("y = a - b*c", "y = b*c - a"));
  assert.ok(!same("y = a/(b - a)", "y = b/(b - a)"));
  assert.ok(!same("y = a*exp(b)", "y = a*exp(-b)"));
  assert.ok(!same("y = a*sin(b)", "y = a*cos(b)"));
  assert.ok(!same("y = (a - b)/a", "y = (a - b)/c"));
  assert.ok(!same("y = a*b*(a + c)", "y = a*b*(d + c)"));
});

test("inside a function, quantities that are only multiplied count as one, unless they occur elsewhere", () => {
  assert.ok(same("q = Q*exp(-t/tau)", "N = N_0*exp(-k*t)"));
  assert.ok(same("q = Q*exp(-t/(R*C))", "N = N_0*exp(-k*t)"));
  assert.ok(!same("y = a*b*exp(-b)", "y = a*c*exp(-b)"));
  assert.deepEqual(form("q = Q*exp(-t/(R*C))").groups, { t: [["t", 1], ["R", -1], ["C", -1]] });
});

test("the form is written in neutral letters, y for the quantity on its own", () => {
  assert.equal(reads("K = (1/2)*m*v^2"), "y = a*b^2");
  assert.equal(reads("omega = sqrt(k/m)"), "y = sqrt(a/b)");
  assert.equal(reads("N = N_0*exp(-k*t)"), "y = a*exp(-b)");
});

test("forms that only multiply, or only add, are too common", () => {
  for (const s of ["F = m*a", "V = I*R", "rho = m/V", "R = A + B", "E = m*c^2"]) assert.ok(formOf(parseEquation(s), (n) => n === "c").common, s);
  for (const s of ["K = m*v^2", "y = a + b*c", "y = ln(a)"]) assert.ok(!form(s).common, s);
});

test("the records: equations of one form print the same pattern, and list each other", () => {
  assert.ok(forms.size > 300);
  const of = (id: string): string[] => forms.get(id)!.others.map((o) => o.e.id);
  assert.ok(of("kinetic-energy").includes("inductor-energy") || forms.get("kinetic-energy")!.others.some((o) => o.e.name === "Energy stored in an inductor"));
  assert.ok(of("coulombs-law").includes("gravitation"));
  assert.ok(of("rc-discharging").includes("radioactive-decay-law"));
  for (const [id, { form: f, others }] of forms) for (const o of others) {
    assert.deepEqual(o.form.pattern, f.pattern, `${id}, ${o.e.id}`);
    assert.equal(o.form.names.length, f.names.length);
    assert.ok(of(o.e.id).includes(id), `${o.e.id} lists ${id}`);
  }
});

test("the first one shown is from another subject where there is one, and not already linked", () => {
  for (const [id, { others }] of forms) {
    const e = E[id], far = others.filter((o) => o.e.subject !== e.subject && !parentsOf(o.e).includes(id) && !parentsOf(e).includes(o.e.id));
    if (far.length > 1 && others[0].e.subject === e.subject) assert.fail(id);
  }
});

test("the records, by numbers: matched quantities given the same values, two products of one form differ only by a constant factor", () => {
  const simple = (n: Node): boolean => n.t === "bin" ? n.op !== "+" && n.op !== "-" && (n.op !== "^" || !symbolsOf(n.r).length) && simple(n.l) && simple(n.r) : n.t === "call" ? ["sqrt", "abs"].includes(n.fn) && n.args.every(simple) : n.t === "neg" ? simple(n.x) : true;
  let pairs = 0;
  for (const [id, { form: f, others }] of forms) {
    const a = calcEquation(E[id], E);
    if (!simple(a.lhs) || !simple(a.rhs)) continue;
    for (const o of others) {
      const b = calcEquation(o.e, E);
      if (o.e.id < id || !simple(b.lhs) || !simple(b.rhs)) continue;
      // Either side may hold the quantity y, so the two are compared as left over right, or its inverse.
      const at = (eq: typeof a, e: typeof o.e, names: string[], values: number[]): number => {
        const env = Object.fromEntries([...e.constants.map((c): [string, number] => [c, 2]), ["pi", Math.PI], ...names.map((n, i): [string, number] => [n, values[i]])]);
        return Math.log(Math.abs(evaluate(eq.lhs, env) / evaluate(eq.rhs, env)));
      };
      const points = [1, 2, 3].map((k) => f.names.map((_, i) => 1 + ((k * 7 + i * 5) % 11) / 4));
      const da = points.map((v) => at(a, E[id], f.names, v)), db = points.map((v) => at(b, o.e, o.form.names, v));
      const steps = [1, 2].map((i) => [da[i] - da[0], db[i] - db[0]]), ratio = steps[0][0] / steps[0][1];
      assert.ok(Number.isFinite(ratio) && Math.abs(steps[1][0] - ratio * steps[1][1]) < 1e-9 * (1 + Math.abs(steps[1][0])), `${id}, ${o.e.id}`);
      pairs++;
    }
  }
  assert.ok(pairs > 200, String(pairs));
});
