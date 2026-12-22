import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEquation, parseExpr } from "./expr.ts";
import { DIMLESS, DimError, checkEquation, dimDiv, dimEq, dimMul, dimOf, dimPow, dimToString } from "./dim.ts";
import type { Dim } from "./types.ts";

const L: Dim = [1, 0, 0, 0, 0, 0, 0];
const M: Dim = [0, 1, 0, 0, 0, 0, 0];
const T: Dim = [0, 0, 1, 0, 0, 0, 0];
const V = dimDiv(L, T);
const A = dimDiv(V, T);
const F = dimMul(M, A);
const E = dimMul(F, L);
const G = dimDiv(dimPow(L, 3), dimMul(M, dimPow(T, 2)));
const dims: Record<string, Dim> = {
  m: M, m_1: M, m_2: M, M: M, v: V, v_0: V, c: V, x: L, x_0: L, r: L, R: L, t: T, a: A, K: E, W: E, G,
  F: F, F_net: F, p: dimMul(M, V), v_esc: V, N: DIMLESS, N_0: DIMLESS, lambda: dimDiv(DIMLESS, T),
};
const check = (src: string, d = dims) => checkEquation(parseEquation(src), d);

test("helpers and printing", () => {
  assert.equal(dimToString(V), "L T⁻¹");
  assert.equal(dimToString(E), "M L² T⁻²");
  assert.equal(dimToString(DIMLESS), "dimensionless");
  assert.equal(dimToString(dimPow(L, 0.5)), "L^(1/2)");
  assert.equal(dimToString([0, 0, 0, 1, 1, 1, 1]), "I Θ N J");
  assert.ok(dimEq(L, [1 + 1e-12, 0, 0, 0, 0, 0, 0]));
  assert.ok(!dimEq(L, M));
});

test("kinetic energy is sound, the wrong one is caught", () => {
  const ok = check("K = (1/2)*m*v^2");
  assert.ok(ok.ok && dimEq(ok.dim, E));
  const bad = check("K = (1/2)*m*v");
  assert.ok(!bad.ok);
  if (!bad.ok) assert.equal(bad.message, "The two sides have different dimensions: the left is M L² T⁻², the right is M L T⁻¹.");
});

test("sound formulas", () => {
  assert.ok(check("x = x_0 + v_0*t + (1/2)*a*t^2").ok);
  assert.ok(check("v_esc = sqrt(2*G*M/R)").ok);
  assert.ok(check("F = G*m_1*m_2/r^2").ok);
  assert.ok(check("K = (1/sqrt(1 - v^2/c^2) - 1)*m*c^2").ok);
  assert.ok(check("N = N_0*exp(-lambda*t)").ok);
  assert.ok(check("x = -x_0 + abs(x_0) + x_0^(1/2)*x_0^(1/2)").ok);
});

test("display functions", () => {
  assert.ok(check("vec(F_net) = deriv(vec(p), t)").ok);
  assert.ok(check("diff(W) = dot(vec(F), diff(vec(r)))").ok);
  assert.ok(check("W = integral(F, x, x_0, x)").ok);
  assert.ok(check("W = integral(F, x)").ok);
  assert.ok(!check("W = integral(F, x, t, x)").ok);
  assert.ok(check("mag(vec(v)) = v*mag(unit(vec(v)))").ok);
  assert.ok(check("a = deriv2(x, t)").ok && check("a = pderiv2(x, t)").ok && !check("a = deriv2(x, x)").ok);
});

test("unsound formulas", () => {
  const s = check("y = sin(x)");
  assert.ok(!s.ok);
  assert.ok(!check("y = a^t", { ...dims, y: A }).ok);
  assert.ok(!check("x = x_0 + t").ok);
  assert.ok(!check("x = exp(t)").ok);
  const missing = check("x = q*t");
  assert.ok(!missing.ok);
  if (!missing.ok) assert.match(missing.message, /"q"/);
});

test("dimOf throws DimError and handles pi and dimensionless bases", () => {
  assert.throws(() => dimOf(parseExpr("x + t"), dims), DimError);
  assert.ok(dimEq(dimOf(parseExpr("2*pi*sqrt(x/a)"), dims), T));
  assert.ok(dimEq(dimOf(parseExpr("2^t"), { t: DIMLESS }), DIMLESS));
  assert.throws(() => dimOf(parseExpr("x^v"), dims), DimError);
});

test("a written zero fits any dimension, another number does not", () => {
  assert.ok(check("F = 0").ok && check("0 = F + 0").ok);
  assert.ok(!check("F = 1").ok && !check("F + m = 0").ok);
});
