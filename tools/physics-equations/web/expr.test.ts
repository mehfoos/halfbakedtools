import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExpr, parseEquation, evaluate, symbolsOf, occurrences, substitute, tidy, toSource, isEvaluable, FormulaError, num, sym, bin } from "./expr.ts";

test("precedence and associativity", () => {
  assert.equal(evaluate(parseExpr("1 + 2*3"), {}), 7);
  assert.equal(evaluate(parseExpr("-2^2"), {}), -4);
  assert.equal(evaluate(parseExpr("2^3^2"), {}), 512);
  assert.equal(evaluate(parseExpr("2^-1"), {}), 0.5);
  assert.equal(evaluate(parseExpr("8/4/2"), {}), 1);
  assert.equal(evaluate(parseExpr("1 - 2 - 3"), {}), -4);
  assert.equal(evaluate(parseExpr("(1/2)*4*3^2"), {}), 18);
  assert.equal(evaluate(parseExpr("6.67e-11*2"), {}), 1.334e-10);
});
test("symbols, functions, pi", () => {
  const eq = parseEquation("x = x_0 + v_0*t + (1/2)*a*t^2");
  assert.deepEqual(symbolsOf(eq), ["x", "x_0", "v_0", "t", "a"]);
  assert.equal(evaluate(eq.rhs, { x_0: 0, v_0: 0, a: 26.0, t: 5.56 }), 0 + 0 * 5.56 + 0.5 * 26.0 * Math.pow(5.56, 2));
  assert.equal(evaluate(parseExpr("cos(pi)"), {}), -1);
  assert.ok(Number.isNaN(evaluate(parseExpr("sqrt(-1)"), {})));
  assert.throws(() => evaluate(parseExpr("a + 1"), {}), FormulaError);
  assert.equal(occurrences(eq.rhs, "t"), 2);
});
test("errors name the place", () => {
  assert.throws(() => parseExpr("2 +"), /stops too early/);
  assert.throws(() => parseExpr("2 $ 3"), /Unexpected character/);
  assert.throws(() => parseExpr("foo(2)"), /Unknown function/);
  assert.throws(() => parseEquation("a + b"), /Expected "="/);
  assert.throws(() => parseExpr("(1 + 2"), /Expected "\)"/);
});
test("display-only functions parse but do not evaluate", () => {
  const e = parseEquation("vec(F_net) = deriv(vec(p), t)");
  assert.equal(isEvaluable(e.rhs), false);
  assert.throws(() => evaluate(e.rhs, { p: 1, t: 1 }), /shown but not calculated/);
  assert.deepEqual(symbolsOf(e), ["F_net", "p", "t"]);
});
test("substitute, tidy and toSource round trip", () => {
  const e = parseExpr("G*M/r^2");
  const s = substitute(e, "r", parseExpr("R_E + h"));
  assert.equal(toSource(s), "G*M/(R_E + h)^2");
  assert.equal(toSource(tidy(parseExpr("x_0 + 0 + 1*v*t^1 - -a"))), "x_0 + v*t + a");
  assert.equal(toSource(tidy(bin("-", num(0), sym("x")))), "-x");
  for (const src of ["a - (b - c)", "a/(b*c)", "-(a + b)^2", "(a^b)^c", "a^(b^c)", "sqrt(2*G*M/R)", "(g - 1)*m*c^2", "a*-b", "2^-x", "-a^2", "(-a)^2"]) {
    const once = toSource(parseExpr(src));
    const env = { a: 1.7, b: 2.3, c: 0.6, G: 2, M: 3, R: 5, g: 1.4, m: 2, x: 1.1 };
    assert.equal(evaluate(parseExpr(once), env), evaluate(parseExpr(src), env), src);
    assert.equal(toSource(parseExpr(once)), once, src);
  }
});
