import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExpr, parseEquation, call, sym } from "./expr.ts";
import {
  symbolTeX, symbolMathML, toTeX, toMathML, toMathMLInline, formatNumber, numberTeX, numberMathML,
} from "./print.ts";

const eq = (s: string, o = {}) => toTeX(parseEquation(s), o);
const ex = (s: string, o = {}) => toTeX(parseExpr(s), o);

// Every opening tag is closed in order; void-like tags are written self-closed.
function wellFormed(xml: string): boolean {
  const stack: string[] = [];
  for (const m of xml.matchAll(/<(\/?)([A-Za-z0-9]+)([^>]*?)(\/?)>/g)) {
    if (m[4]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0;
}

test("symbol naming", () => {
  assert.equal(symbolTeX("v_0"), "v_{0}");
  assert.equal(symbolTeX("K_rel"), "K_{\\mathrm{rel}}");
  assert.equal(symbolTeX("theta"), "\\theta");
  assert.equal(symbolTeX("Delta_x"), "\\Delta x");
  assert.equal(symbolTeX("Delta_theta"), "\\Delta \\theta");
  assert.equal(symbolTeX("Re"), "\\mathrm{Re}");
  assert.equal(symbolTeX("v_x_0"), "v_{x,0}");
  assert.equal(symbolTeX("M_E"), "M_{E}");
  assert.equal(symbolTeX("pi"), "\\pi");
  assert.equal(symbolTeX("Omega_m"), "\\Omega_{m}");
  assert.equal(symbolTeX("x_alpha"), "x_{\\alpha}");
  assert.equal(symbolMathML("v_0"), "<msub><mi>v</mi><mn>0</mn></msub>");
  assert.equal(symbolMathML("K_rel"), "<msub><mi>K</mi><mtext>rel</mtext></msub>");
  assert.equal(symbolMathML("theta"), "<mi>θ</mi>");
  assert.equal(symbolMathML("Re"), '<mi mathvariant="normal">Re</mi>');
  assert.equal(symbolMathML("Delta_x"), "<mrow><mi>Δ</mi><mi>x</mi></mrow>");
  assert.equal(symbolMathML("v_x_0"), "<msub><mi>v</mi><mrow><mi>x</mi><mo>,</mo><mn>0</mn></mrow></msub>");
});

test("TeX of standard formulas (products are separated by a plain space)", () => {
  assert.equal(eq("K = (1/2)*m*v^2"), "K = \\frac{1}{2} m v^{2}");
  assert.equal(eq("x = x_0 + v_0*t + (1/2)*a*t^2"), "x = x_{0} + v_{0} t + \\frac{1}{2} a t^{2}");
  assert.equal(eq("v^2 = v_0^2 + 2*a*(x - x_0)"), "v^{2} = v_{0}^{2} + 2 a (x - x_{0})");
  assert.equal(eq("F = G*m_1*m_2/r^2"), "F = \\frac{G m_{1} m_{2}}{r^{2}}");
  assert.equal(eq("v_esc = sqrt(2*G*M/R)"), "v_{\\mathrm{esc}} = \\sqrt{\\frac{2 G M}{R}}");
  assert.equal(eq("K_rel = (gamma - 1)*m*c^2"), "K_{\\mathrm{rel}} = (\\gamma - 1) m c^{2}");
  assert.equal(eq("gamma = 1/sqrt(1 - v^2/c^2)"), "\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^{2}}{c^{2}}}}");
  assert.equal(eq("W = F*d*cos(theta)"), "W = F d \\cos\\theta");
  assert.equal(eq("U = -G*M_E*m/r"), "U = -\\frac{G M_{E} m}{r}");
  assert.equal(eq("N = N_0*exp(-lambda*t)"), "N = N_{0} e^{-\\lambda t}");
});

test("display functions", () => {
  assert.equal(eq("vec(F_net) = deriv(vec(p), t)"), "\\vec{F}_{\\mathrm{net}} = \\frac{\\mathrm{d}\\vec{p}}{\\mathrm{d}t}");
  assert.equal(eq("diff(W) = dot(vec(F), diff(vec(r)))"), "\\mathrm{d}W = \\vec{F} \\cdot \\mathrm{d}\\vec{r}");
  assert.equal(eq("v = deriv(x, t)"), "v = \\frac{\\mathrm{d}x}{\\mathrm{d}t}");
  assert.equal(ex("deriv(x^2, t)"), "\\frac{\\mathrm{d}}{\\mathrm{d}t}\\left(x^{2}\\right)");
  assert.equal(ex("unit(r_0)"), "\\hat{r}_{0}");
  assert.equal(ex("mag(vec(v))"), "\\left|\\vec{v}\\right|");
  assert.equal(ex("integral(F, x)"), "\\int F \\,\\mathrm{d}x");
  assert.equal(ex("integral(F, x, a, b)"), "\\int_{a}^{b} F \\,\\mathrm{d}x");
});

test("parentheses only where precedence needs them", () => {
  assert.equal(ex("a - (b - c)"), "a - (b - c)");
  assert.equal(ex("a - b - c"), "a - b - c");
  assert.equal(ex("a*(b + c)"), "a (b + c)");
  assert.equal(ex("(a + b)/c"), "\\frac{a + b}{c}");
  assert.equal(ex("(a + b)^2"), "(a + b)^{2}");
  assert.equal(ex("-(a + b)"), "-(a + b)");
  assert.equal(ex("(a*b)^2"), "(a b)^{2}");
  assert.equal(ex("(a^b)^c"), "(a^{b})^{c}");
  assert.equal(ex("a^b^c"), "a^{b^{c}}");
  assert.equal(ex("x^(1/2)"), "x^{\\frac{1}{2}}");
  assert.equal(ex("a + -b"), "a - b");
  assert.equal(ex("a*(-b)"), "a (-b)");
  assert.equal(ex("a*(b/c)"), "a \\frac{b}{c}");
  assert.equal(ex("2*3"), "2 \\times 3");
  assert.equal(ex("sin(2*x)"), "\\sin\\left(2 x\\right)");
  assert.equal(ex("sin(x)*y"), "(\\sin x) y");
  assert.equal(ex("ln(x)"), "\\ln x");
  assert.equal(ex("log10(x)"), "\\log_{10} x");
  assert.equal(ex("atan(x)"), "\\arctan x");
  assert.equal(ex("abs(x)"), "\\left|x\\right|");
  assert.equal(ex("Delta_x^2"), "(\\Delta x)^{2}");
});

test("substituted values", () => {
  assert.equal(eq("v = v_0 + a*t", { values: { v_0: 70, a: -1.5, t: 40 } }), "v = 70 + (-1.5) \\times 40");
  assert.equal(ex("a - b", { values: { b: -2 } }), "a - (-2)");
  assert.equal(ex("a + b", { values: { b: -2 } }), "a - 2");
  assert.equal(ex("G*m", { values: { G: 6.6743e-11 } }), "(6.674 \\times 10^{-11}) \\times m");
  assert.equal(ex("m*G", { values: { G: 6.6743e-11, m: 2 } }), "2 \\times (6.674 \\times 10^{-11})");
  assert.equal(ex("x^2", { values: { x: -3 } }), "(-3)^{2}");
  assert.equal(ex("x^2", { values: { x: 12345678 } }), "(1.235 \\times 10^{7})^{2}");
  assert.equal(ex("m*x", { values: { x: 3 } }), "m \\times 3");
  assert.equal(ex("x", { values: { x: 1.23456 }, sig: 2 }), "1.2");
  assert.equal(ex("x + y", { values: { x: 1 } }), "1 + y");
  assert.equal(ex("sin(x)", { values: { x: 0.5 } }), "\\sin 0.5");
});

test("name overrides", () => {
  const names = { mu_0: { tex: "\\mu_{0}", mml: "<msub><mi>μ</mi><mn>0</mn></msub>" } };
  assert.equal(ex("mu_0*I", { names }), "\\mu_{0} I");
});

test("literal numbers", () => {
  assert.equal(ex("x*6.67e-11"), "x \\times (6.67 \\times 10^{-11})");
  assert.equal(ex("0.5*x"), "0.5 x");
  assert.equal(ex(".5*x"), "0.5 x");
});

test("unknown function is still printed", () => {
  assert.equal(toTeX(call("f", sym("x"), sym("y"))), "\\mathrm{f}\\left(x, y\\right)");
});

test("MathML is well formed and shaped like the formula", () => {
  const cases = [
    "K = (1/2)*m*v^2", "v_esc = sqrt(2*G*M/R)", "F = G*m_1*m_2/r^2", "vec(F_net) = deriv(vec(p), t)",
    "diff(W) = dot(vec(F), diff(vec(r)))", "N = N_0*exp(-lambda*t)", "W = integral(F, x, a, b)", "y = sin(2*x) - ln(x)^2",
    "U = -G*M_E*m/r", "a = (b - c)*d", "z = deriv(x^2, t)",
  ];
  for (const c of cases) {
    const m = toMathML(parseEquation(c));
    assert.ok(wellFormed(m), c);
    assert.ok(m.startsWith('<math display="block" xmlns="http://www.w3.org/1998/Math/MathML">'), c);
    assert.ok(m.endsWith("</math>"));
  }
  const m = toMathML(parseEquation("v_esc = sqrt(2*G*M/R)"));
  assert.ok(m.includes("<msqrt>") && m.includes("<mfrac>") && m.includes("<msub>"));
  assert.ok(toMathML(parseEquation("K = (1/2)*m*v^2")).includes("<msup>"));
  assert.ok(toMathML(parseEquation("K = (1/2)*m*v^2")).includes("<mo>&#x2062;</mo>"));
  assert.ok(toMathML(parseEquation("vec(F) = m*a")).includes("<mover><mi>F</mi><mo>→</mo></mover>"));
  assert.ok(toMathML(parseExpr("a - b")).includes("<mo>−</mo>"));
  assert.ok(toMathML(parseExpr("a*3"), {}).includes("<mo>×</mo>"));
  assert.ok(toMathMLInline(parseExpr("a")).startsWith('<math display="inline"'));
  assert.ok(wellFormed(toMathML(parseEquation("v = v_0 + a*t"), { values: { v_0: 70, a: -1.5, t: 4e9 } })));
});

test("TeX and MathML list the same symbols in the same order", () => {
  const texTokens = (t: string) =>
    (t.replace(/\\(frac|sqrt|left|right|times|cdot)/g, "").match(/[A-Za-z]|\d+/g) ?? []).join(" ");
  const mmlTokens = (m: string) =>
    [...m.matchAll(/<(mi|mn)[^>]*>([^<]*)</g)].map((x) => x[2]).join(" ");
  for (const c of ["v = v_0 + a*t", "F = G*m_1*m_2/r^2", "K = (1/2)*m*v^2", "v = sqrt(2*G*M/R)", "x = x_0 + v_0*t + (1/2)*a*t^2"]) {
    const e = parseEquation(c);
    assert.equal(texTokens(toTeX(e)), mmlTokens(toMathML(e)), c);
  }
});

test("number formatting", () => {
  assert.equal(formatNumber(402), "402");
  assert.equal(formatNumber(402.0001), "402");
  assert.equal(formatNumber(10), "10");
  assert.equal(formatNumber(0.5), "0.5");
  assert.equal(formatNumber(0.0123456), "0.01235");
  assert.equal(formatNumber(11190), "11190");
  assert.equal(formatNumber(1.12e7), "1.12 × 10⁷");
  assert.equal(formatNumber(6.6743e-11), "6.674 × 10⁻¹¹");
  assert.equal(formatNumber(-1.5), "−1.5");
  assert.equal(formatNumber(999960), "1 × 10⁶");
  assert.equal(formatNumber(999940), "999900");
  assert.equal(formatNumber(0), "0");
  assert.equal(formatNumber(0.001), "0.001");
  assert.equal(formatNumber(0.00099996), "0.001");
  assert.equal(formatNumber(0.0009), "9 × 10⁻⁴");
  assert.equal(formatNumber(-2.5e-7), "−2.5 × 10⁻⁷");
  assert.equal(formatNumber(Infinity), "∞");
  assert.equal(formatNumber(-Infinity), "−∞");
  assert.equal(formatNumber(NaN), "no value");
  assert.equal(formatNumber(123456, 2), "120000");
  assert.equal(formatNumber(3.14159, 3), "3.14");
});

test("number TeX and MathML", () => {
  assert.equal(numberTeX(1.12e4 * 1000), "1.12 \\times 10^{7}");
  assert.equal(numberTeX(6.6743e-11), "6.674 \\times 10^{-11}");
  assert.equal(numberTeX(-1.5), "-1.5");
  assert.equal(numberMathML(402), "<mn>402</mn>");
  assert.equal(numberMathML(1.12e7), "<mn>1.12</mn><mo>×</mo><msup><mn>10</mn><mn>7</mn></msup>");
  assert.equal(numberMathML(-1.5), "<mo>−</mo><mn>1.5</mn>");
  assert.equal(numberMathML(6.6743e-11), "<mn>6.674</mn><mo>×</mo><msup><mn>10</mn><mrow><mo>−</mo><mn>11</mn></mrow></msup>");
});

test("second derivatives, ordinary and partial, and primes", () => {
  assert.equal(ex("deriv2(x, t)"), "\\frac{\\mathrm{d}^{2} x}{\\mathrm{d} t^{2}}");
  assert.equal(ex("pderiv2(y, x)"), "\\frac{\\partial^{2} y}{\\partial x^{2}}");
  assert.equal(symbolTeX("u_prime"), "u'");
  for (const s of ["deriv2(x, t)", "pderiv2(y, t)", "u_prime + v_a_prime"]) assert.ok(wellFormed(toMathML(parseExpr(s))), s);
});

test("signs for fields, circuits and averages", () => {
  assert.equal(symbolTeX("emf_0"), "\\mathcal{E}_{0}");
  assert.equal(symbolTeX("hbar"), "\\hbar");
  assert.equal(ex("oint(vec(E), vec(A))"), "\\oint \\vec{E} \\cdot \\mathrm{d}\\vec{A}");
  assert.equal(ex("mean(v^2)"), "\\overline{v^{2}}");
  assert.equal(ex("pderiv(V, x)"), "\\frac{\\partial V}{\\partial x}");
  assert.equal(ex("limit(Delta_S, T, 0)"), "\\lim_{T \\to 0} \\Delta S");
  assert.ok(wellFormed(toMathML(parseExpr("limit(Delta_S, T, 0)"))));
  assert.equal(ex("cosh(beta*L)"), "\\cosh\\left(\\beta L\\right)");
  assert.equal(eq("Delta_S >= 0"), "\\Delta S \\ge 0");
});

test("a star is a subscript, so that a power fits beside it", () => {
  assert.equal(symbolTeX("a_star"), "a_{\\star}");
  assert.equal(symbolTeX("T_2_star"), "T_{2}^{*}");
});
