// Tests of calculated signals: the parser (calc-parse.ts), the evaluator (calc-eval.ts) and the definitions,
// references, circles and part file (calc.ts). Expected values are worked out by hand in the comments, or by the
// brute-force reference below, which follows the rules as the methods page states them, one sample at a time.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFormula, FormulaError, refsOf, refText, errorText } from "./calc-parse.ts";
import type { Node } from "./calc-parse.ts";
import {
  compile, evaluate, NA_NOSAMPLE, NA_INPUT, NA_DIV0, NA_DOMAIN, NA_OVERFLOW, NA_BITS, NA_DERIV, NA_HISTORY, NA_INTEGRAL, NA_WINDOW,
} from "./calc-eval.ts";
import type { EvalInput } from "./calc-eval.ts";
import {
  Resolver, compileAll, evaluateCalcs, decodedNeeds, calcMessage, calcRef, isCalcRef, nameProblem, serialiseCalcFile, parseCalcFile, triggerText,
} from "./calc.ts";
import type { CalcDef, Decoded } from "./calc.ts";
import type { CatMessage, SigRef } from "./signals.ts";
import { refKey } from "./signals.ts";
import { serialiseProject, parseProject, PROJECT_KIND, PROJECT_VERSION } from "./project.ts";
import type { Project } from "./project.ts";
import { defaultFilter } from "./trace.ts";

const show = (n: Node): string => n.k === "num" ? String(n.v) : n.k === "ref" ? `[${n.text}]` : n.k === "un" ? `(${n.op} ${show(n.a)})`
  : n.k === "bin" ? `(${show(n.a)} ${n.op} ${show(n.b)})` : `${n.fn}(${n.args.map(show).join(", ")})`;
const P = (s: string) => show(parseFormula(s));
const err = (s: string): FormulaError => { try { parseFormula(s); } catch (e) { return e as FormulaError; } throw new Error(`no error for ${s}`); };

// ---------------------------------------------------------------- parser

test("parser: precedence of the operators", () => {
  assert.equal(P("1+2*3"), "(1 + (2 * 3))");
  assert.equal(P("1-2-3"), "((1 - 2) - 3)"); // left to right
  assert.equal(P("8/4/2"), "((8 / 4) / 2)");
  assert.equal(P("7%4*2"), "((7 % 4) * 2)");
  assert.equal(P("1+2<3*4"), "((1 + 2) < (3 * 4))");
  assert.equal(P("[a]<1 and [b]>2 or [c]==3"), "((([a] < 1) and ([b] > 2)) or ([c] == 3))");
  assert.equal(P("[a] || [b] && [c]"), "([a] or ([b] and [c]))");
  assert.equal(P("not [a] < 1"), "(not ([a] < 1))");
  assert.equal(P("!([a]) and [b]"), "((not [a]) and [b])");
  assert.equal(P("-[a]*[b]"), "((- [a]) * [b])");
  assert.equal(P("(1+2)*3"), "((1 + 2) * 3)");
  assert.equal(P("1 != 2"), "(1 != 2)");
});

test("parser: ^ and ** are right to left and bind tighter than a leading minus", () => {
  assert.equal(P("2^3^2"), "(2 ^ (3 ^ 2))");
  assert.equal(P("2**3**2"), "(2 ^ (3 ^ 2))");
  assert.equal(P("-2^2"), "(- (2 ^ 2))");
  assert.equal(P("2^-1"), "(2 ^ (- 1))");
  assert.equal(P("2*3^2"), "(2 * (3 ^ 2))");
  assert.equal(P("(-2)^2"), "((- 2) ^ 2)");
});

test("parser: numbers, references, functions", () => {
  assert.equal(P("0x1F + 0b101 + .5 + 1e-3 + 2.5E+2"), "((((31 + 5) + 0.5) + 0.001) + 250)");
  assert.equal(P("pi"), String(Math.PI));
  assert.equal(P("[EEC1 SA 0x00.Engine Speed] * 2"), "([EEC1 SA 0x00.Engine Speed] * 2)");
  // the tree keeps a reference as written (escapes and all); calc.ts undoes them once the "@" is found
  assert.equal(P("[a\\]b\\\\c]"), "[a\\]b\\\\c]");
  assert.equal(P("if([a]>0, max([b], 1, 2), -1)"), "if(([a] > 0), max([b], 1, 2), (- 1))");
  assert.equal(P("movavg([a], 0.5 * 2)"), "movavg([a], (0.5 * 2))");
  assert.deepEqual(refsOf(parseFormula("[b] + [a] * [b]")).map((r) => [r.text, r.pos, r.end]), [["b", 0, 3], ["a", 6, 9]]);
  assert.equal(refText("x]y\\z"), "[x\\]y\\\\z]");
  assert.equal(P(refText("x]y\\z")), "[x\\]y\\\\z]");
});

test("parser: errors give the position of the problem", () => {
  const cases: [string, number, RegExp][] = [
    ["", 0, /empty/],
    ["1 +", 3, /ends too soon/],
    ["(1 + 2", 6, /Expected "\)"/],
    ["1 + 2)", 5, /no "\("/],
    ["1 < 2 < 3", 6, /do not chain/],
    ["[abc", 0, /not closed/],
    ["[]", 0, /Empty signal name/],
    ["abc + 1", 0, /square brackets/],
    ["foo(1)", 0, /Unknown function "foo"/],
    ["Max(1, 2)", 0, /lower case \(max\)/],
    ["sqrt(1, 2)", 0, /sqrt takes 1 argument/],
    ["if(1, 2)", 0, /if takes 3 arguments/],
    ["1 = 2", 2, /==/],
    ["1 & 2", 2, /band/],
    ["2 # 3", 2, /character "#"/],
    ["1 2", 2, /operator was expected/],
    ["1.2.3", 3, /second point/],
    ["1e", 1, /exponent/],
    ["0x", 0, /hexadecimal digits/],
    ["0x1G", 3, /hexadecimal digit/],
    ["movavg([a], [b])", 12, /fixed number of seconds/],
    ["delay([a])", 0, /delay takes 2/],
    ["sqrt", 0, /is a function/],
    ["\"a\"", 0, /square brackets/],
    ["max(1,)", 6, /value was expected|"\)"/],
    ["pi()", 0, /pi is a number/],
  ];
  for (const [src, pos, re] of cases) {
    const e = err(src);
    assert.ok(e instanceof FormulaError, src);
    assert.equal(e.pos, pos, `${src}: ${e.message}`);
    assert.match(e.message, re, src);
  }
  assert.equal(errorText("1 +", err("1 +")), "1 +\n   ^\nColumn 4: The formula ends too soon: a value is missing here.");
});

// ---------------------------------------------------------------- evaluator, one formula at a time

const ns = (s: number) => s * 1e9;
/** Evaluates a formula whose references are a, b, c ... (inputs in that order), triggered by `trig` (an input name or times). */
function ev(src: string, ins: Record<string, [number[], number[]]>, trig: string | number[]): { v: number[]; r: number[] } {
  const names = Object.keys(ins);
  const p = compile(parseFormula(src), (t) => { const k = names.indexOf(t); if (k < 0) throw new Error(t); return k; });
  const inputs: EvalInput[] = names.map((n) => ({ t: Float64Array.from(ins[n][0].map(ns)), v: Float64Array.from(ins[n][1]) }));
  const T = typeof trig === "string" ? inputs[names.indexOf(trig)].t : Float64Array.from(trig.map(ns));
  const res = evaluate(p, T, inputs, typeof trig === "string" ? names.indexOf(trig) : -1, 3);
  return { v: [...res.v], r: [...res.r] };
}
const one = (src: string) => { const x = ev(src, {}, [0]); return { v: x.v[0], r: x.r[0] }; };
const NAv = (r: number) => ({ v: NaN, r });

test("evaluator: arithmetic and its NA rules", () => {
  assert.deepEqual(one("1 + 2 * 3"), { v: 7, r: 0 });
  assert.deepEqual(one("-2^2"), { v: -4, r: 0 });
  assert.deepEqual(one("2^3^2"), { v: 512, r: 0 });
  assert.deepEqual(one("2**-1"), { v: 0.5, r: 0 });
  assert.deepEqual(one("7 % 3"), { v: 1, r: 0 });
  assert.deepEqual(one("-7 % 3"), { v: -1, r: 0 }); // the sign of the dividend
  assert.deepEqual(one("7.5 % 2"), { v: 1.5, r: 0 });
  assert.deepEqual(one("1 / 0"), NAv(NA_DIV0));
  assert.deepEqual(one("0 / 0"), NAv(NA_DIV0));
  assert.deepEqual(one("5 % 0"), NAv(NA_DIV0));
  assert.deepEqual(one("0 ^ -1"), NAv(NA_DIV0));
  assert.deepEqual(one("0 ^ 0"), { v: 1, r: 0 });
  // an NA input gives NA even where IEEE 754 pow would give 1 (NaN^0, 1^NaN): the rule has no exceptions for ^
  assert.deepEqual(one("(1/0) ^ 0"), NAv(NA_DIV0));
  assert.deepEqual(one("1 ^ sqrt(-1)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("(1/0) * 0"), NAv(NA_DIV0));
  assert.deepEqual(one("(-8) ^ (1/3)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("10 ^ 400"), NAv(NA_OVERFLOW));
  assert.deepEqual(one("1e308 * 10"), NAv(NA_OVERFLOW));
  assert.deepEqual(one("1e308 + 1e308"), NAv(NA_OVERFLOW));
  assert.deepEqual(one("-0 * 1"), { v: 0, r: 0 });
  assert.ok(!Object.is(one("-0").v, -0)); // never −0
  // NA carries the reason of the first NA operand, left to right
  assert.deepEqual(one("1/0 + sqrt(-1)"), NAv(NA_DIV0));
  assert.deepEqual(one("sqrt(-1) + 1/0"), NAv(NA_DOMAIN));
});

test("evaluator: comparisons and logic (an NA that cannot change the result is not passed on)", () => {
  assert.deepEqual([one("1 < 2"), one("2 <= 2"), one("1 > 2"), one("2 >= 3"), one("0.1 + 0.2 == 0.3"), one("1 != 1")].map((x) => x.v), [1, 1, 0, 0, 0, 0]);
  assert.deepEqual(one("1/0 < 1"), NAv(NA_DIV0));
  assert.deepEqual(one("0 and 1/0"), { v: 0, r: 0 });
  assert.deepEqual(one("1/0 and 0"), { v: 0, r: 0 });
  assert.deepEqual(one("1 and 1/0"), NAv(NA_DIV0));
  assert.deepEqual(one("2 and -1"), { v: 1, r: 0 });
  assert.deepEqual(one("1 or 1/0"), { v: 1, r: 0 });
  assert.deepEqual(one("1/0 or 5"), { v: 1, r: 0 });
  assert.deepEqual(one("0 or 1/0"), NAv(NA_DIV0));
  assert.deepEqual(one("0 or 0"), { v: 0, r: 0 });
  assert.deepEqual(one("not 0"), { v: 1, r: 0 });
  assert.deepEqual(one("not 3"), { v: 0, r: 0 });
  assert.deepEqual(one("not (1/0)"), NAv(NA_DIV0));
  assert.deepEqual(one("if(1, 5, 1/0)"), { v: 5, r: 0 });
  assert.deepEqual(one("if(0, 1/0, 6)"), { v: 6, r: 0 });
  assert.deepEqual(one("if(0, 5, 1/0)"), NAv(NA_DIV0));
  assert.deepEqual(one("if(1/0, 5, 6)"), NAv(NA_DIV0));
  assert.deepEqual(one("isna(1/0)"), { v: 1, r: 0 });
  assert.deepEqual(one("isna(3)"), { v: 0, r: 0 });
});

test("evaluator: min, max and the maths functions", () => {
  assert.deepEqual(one("min(3, -1, 2)"), { v: -1, r: 0 });
  assert.deepEqual(one("max(3, -1, 2)"), { v: 3, r: 0 });
  assert.deepEqual(one("max(4)"), { v: 4, r: 0 });
  assert.deepEqual(one("min(1, 1/0)"), NAv(NA_DIV0)); // one NA: NA, whatever the others
  assert.deepEqual(one("max(sqrt(-1), 1/0)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("abs(-2.5)"), { v: 2.5, r: 0 });
  assert.deepEqual(one("sqrt(16)"), { v: 4, r: 0 });
  assert.deepEqual(one("sqrt(-0.0001)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("sqrt(0)"), { v: 0, r: 0 });
  assert.deepEqual(one("ln(0)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("log10(1000)"), { v: 3, r: 0 });
  assert.deepEqual(one("log10(-1)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("exp(0)"), { v: 1, r: 0 });
  assert.deepEqual(one("exp(1000)"), NAv(NA_OVERFLOW));
  assert.deepEqual(one("asin(1.0001)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("acos(1)"), { v: 0, r: 0 });
  assert.deepEqual(one("atan2(1, 0)"), { v: Math.PI / 2, r: 0 });
  assert.deepEqual(one("atan2(0, 0)"), NAv(NA_DOMAIN));
  assert.deepEqual(one("sin(pi/2)"), { v: 1, r: 0 });
  assert.deepEqual([one("round(2.5)"), one("round(-2.5)"), one("round(2.4)"), one("round(-0.4)"), one("floor(-1.5)"), one("ceil(-1.5)")].map((x) => x.v), [3, -3, 2, 0, -2, -1]);
});

test("evaluator: bit operations on whole numbers from 0 to 2^53 − 1", () => {
  assert.deepEqual(one("band(0xF0F0, 0xFF00)"), { v: 0xf000, r: 0 });
  assert.deepEqual(one("bor(0xF0, 0x0F)"), { v: 0xff, r: 0 });
  assert.deepEqual(one("bxor(0xFF, 0x0F)"), { v: 0xf0, r: 0 });
  // above 32 bits: 0x1_0000_0001 and 0x1_0000_0003 = 0x1_0000_0001
  assert.deepEqual(one("band(0x100000001, 0x100000003)"), { v: 0x100000001, r: 0 });
  assert.deepEqual(one("bor(0x100000000, 1)"), { v: 0x100000001, r: 0 });
  assert.deepEqual(one("bxor(0x1FFFFFFFFFFFFF, 1)"), { v: 2 ** 53 - 2, r: 0 });
  assert.deepEqual(one("shl(1, 52)"), { v: 2 ** 52, r: 0 });
  assert.deepEqual(one("shl(2, 52)"), NAv(NA_BITS)); // 2^53 is past the limit
  assert.deepEqual(one("shr(0xFF, 4)"), { v: 0xf, r: 0 });
  assert.deepEqual(one("shr(0x1FFFFFFFFFFFFF, 53)"), { v: 0, r: 0 });
  assert.deepEqual(one("bit(5, 0)"), { v: 1, r: 0 });
  assert.deepEqual(one("bit(5, 1)"), { v: 0, r: 0 });
  assert.deepEqual(one("bit(2^52, 52)"), { v: 1, r: 0 });
  assert.deepEqual(one("bits(0xABCD, 4, 8)"), { v: 0xbc, r: 0 });
  assert.deepEqual(one("bits(0xABCD, 0, 53)"), { v: 0xabcd, r: 0 });
  for (const bad of ["band(1.5, 1)", "band(-1, 1)", "bor(2^53, 0)", "shl(1, 54)", "shl(1, 0.5)", "shr(1, -1)", "bit(1, 53)", "bits(1, 0, 0)", "bits(1, 0, 54)", "bits(1, 53, 1)"]) {
    assert.deepEqual(one(bad), NAv(NA_BITS), bad);
  }
  assert.deepEqual(one("band(1/0, 1)"), NAv(NA_DIV0));
});

test("trigger and previous value: other inputs at their latest sample at or before, never later, NA before the first", () => {
  // a at 1, 2, 3 s; b at 1.5 s (10), 2 s (20), 2 s (30: same time, the last one counts), 4 s (NA)
  const ins: Record<string, [number[], number[]]> = { a: [[1, 2, 3, 4.5], [1, 2, 3, 4]], b: [[1.5, 2, 2, 4], [10, 20, 30, NaN]] };
  const x = ev("[a] + [b]", ins, "a");
  assert.deepEqual(x.v, [NaN, 32, 33, NaN]);
  assert.deepEqual(x.r, [NA_NOSAMPLE, 0, 0, NA_INPUT]);
  // triggered by b: a is held; at b's NA sample the result is NA
  const y = ev("[a] + [b]", ins, "b");
  assert.deepEqual(y.v, [11, 22, 32, NaN]);
  assert.deepEqual(y.r, [0, 0, 0, NA_INPUT]);
  // the trigger's own value is that sample's, even where samples share a time (b's two samples at 2 s)
  assert.deepEqual(ev("[b]", ins, "b").v, [10, 20, 30, NaN]);
  // trigger times that are not an input (a trigger the formula does not use)
  assert.deepEqual(ev("[b] * 2", { b: ins.b }, [0, 2, 3]).v, [NaN, 60, 60]);
});

test("deriv: backward difference per second; NA at the first sample, at equal times and around an NA", () => {
  // x = 0, 2, 6, 6, NA, 8, 10 at t = 0, 1, 2, 2, 3, 4, 4.5
  const t = [0, 1, 2, 2, 3, 4, 4.5], v = [0, 2, 6, 6, NaN, 8, 10];
  const x = ev("deriv([x])", { x: [t, v] }, "x");
  assert.deepEqual(x.v, [NaN, 2, 4, NaN, NaN, NaN, 4]);
  assert.deepEqual(x.r, [NA_DERIV, 0, 0, NA_DERIV, NA_INPUT, NA_INPUT, 0]);
});

test("integral: previous-value rectangles from the first known sample; NA from an NA on", () => {
  // trigger at 0..5 s; x unknown at 0 s (no sample yet), 2 at 1 s, 4 at 2 s, 4 at 3.5 s, NA at 4 s, 1 at 5 s
  const x = ev("integral([x])", { x: [[0.5, 1, 2, 3.5, 4, 5], [7, 2, 4, 4, NaN, 1]] }, [0, 1, 2, 3.5, 4, 5]);
  // 0 s: NA (no sample); 1 s: start, 0; 2 s: 0 + 2*1 = 2; 3.5 s: 2 + 4*1.5 = 8; 4 s: 8 + 4*0.5 = 10 (x is NA at 4 s, but
  // the rectangle up to 4 s uses the value before it); 5 s: NA (the rectangle from 4 s would need the NA value)
  assert.deepEqual(x.v, [NaN, 0, 2, 8, 10, NaN]);
  assert.deepEqual(x.r, [NA_NOSAMPLE, 0, 0, 0, 0, NA_INTEGRAL]);
  // the rectangle uses the value before the step, not after: 0 to 1 s at value 10 gives 10, whatever the value at 1 s
  assert.deepEqual(ev("integral([x])", { x: [[0, 1, 3], [10, 1000, 0]] }, "x").v, [0, 10, 2010]);
});

test("movavg: mean over (t − w, t] of the formula's samples; NA until a whole window, or with an NA in it", () => {
  // window 2 s; t = 0, 1, 2, 3, 3.5, 5, 6, 7; x = 1, 2, 3, 4, 5, NA, 7, 9
  const t = [0, 1, 2, 3, 3.5, 5, 6, 7], v = [1, 2, 3, 4, 5, NaN, 7, 9];
  const x = ev("movavg([x], 2)", { x: [t, v] }, "x");
  // 0 s, 1 s: window reaches before 0 s -> NA; 2 s: (0, 2] = 2, 3 -> 2.5; 3 s: (1, 3] = 3, 4 -> 3.5; 3.5 s: (1.5, 3.5] = 3, 4, 5 -> 4;
  // 5 s: (3, 5] = 5, NA -> NA; 6 s: (4, 6] = NA, 7 -> NA; 7 s: (5, 7] = 7, 9 -> 8 (the sample at exactly 5 s is out)
  assert.deepEqual(x.v, [NaN, NaN, 2.5, 3.5, 4, NaN, NaN, 8]);
  assert.deepEqual(x.r, [NA_HISTORY, NA_HISTORY, 0, 0, 0, NA_WINDOW, NA_WINDOW, 0]);
});

test("delay: the value at the formula's last sample at or before t − d", () => {
  const t = [0, 0.5, 1, 1.7, 2, 3], v = [10, 11, NaN, 13, 14, 15];
  const x = ev("delay([x], 1)", { x: [t, v] }, "x");
  // 0 s, 0.5 s: before the first sample -> NA; 1 s: at 0 s -> 10; 1.7 s: at 0.5 s -> 11; 2 s: at 1 s -> NA (the value then);
  // 3 s: at 2 s -> 14
  assert.deepEqual(x.v, [NaN, NaN, 10, 11, NaN, 14]);
  assert.deepEqual(x.r, [NA_HISTORY, NA_HISTORY, 0, 0, NA_INPUT, 0]);
  assert.deepEqual(ev("delay([x], 0)", { x: [t, v] }, "x").v, v);
  // [x] − delay([x], 1): the change over the last second
  assert.deepEqual(ev("[x] - delay([x], 1)", { x: [[0, 1, 2], [1, 4, 9]] }, "x").v, [NaN, 3, 5]);
});

test("movavg and delay need a fixed number of seconds", () => {
  assert.throws(() => compile(parseFormula("movavg([a], 0)"), () => 0), /above 0/);
  assert.throws(() => compile(parseFormula("movavg([a], -1)"), () => 0), /above 0/);
  assert.throws(() => compile(parseFormula("delay([a], -0.5)"), () => 0), /0 seconds or more/);
  assert.throws(() => compile(parseFormula("delay([a], 1/0)"), () => 0), /gives NA/);
  compile(parseFormula("delay([a], 0)"), () => 0);
});

// ---------------------------------------------------------------- against a brute-force reference

/** Deterministic random numbers (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** A random series: times in ns (some equal), values (some NA, some whole numbers). */
function randSeries(r: () => number, n: number): EvalInput {
  const t = new Float64Array(n), v = new Float64Array(n);
  let x = r() * 1e9;
  for (let i = 0; i < n; i++) {
    x += r() < 0.1 ? 0 : Math.floor(r() * 3e8);
    t[i] = x;
    const u = r();
    v[i] = u < 0.08 ? NaN : u < 0.3 ? Math.floor(r() * 16) : u < 0.35 ? 0 : (r() - 0.4) * 20;
  }
  return { t, v };
}

/** A random formula over references a, b, c. */
function randFormula(r: () => number, depth: number): string {
  const leaf = () => { const u = r(); return u < 0.6 ? `[${"abc"[Math.floor(r() * 3)]}]` : u < 0.8 ? String(Math.floor(r() * 5)) : (r() * 4 - 2).toFixed(2); };
  if (depth <= 0 || r() < 0.25) return leaf();
  const f = () => randFormula(r, depth - 1);
  const ops = ["+", "-", "*", "/", "%", "^", "<", "<=", ">", ">=", "==", "!=", "and", "or"];
  const u = r();
  if (u < 0.45) return `(${f()} ${ops[Math.floor(r() * ops.length)]} ${f()})`;
  if (u < 0.5) return `(-${f()})`;
  if (u < 0.55) return `(not ${f()})`;
  const fns: [string, number][] = [["if", 3], ["min", 2], ["max", 3], ["abs", 1], ["sqrt", 1], ["ln", 1], ["round", 1], ["floor", 1], ["isna", 1], ["band", 2], ["bor", 2], ["bxor", 2], ["shl", 2], ["shr", 2], ["bit", 2], ["bits", 3], ["deriv", 1], ["integral", 1], ["atan2", 2], ["asin", 1]];
  if (u < 0.9) { const [n, k] = fns[Math.floor(r() * fns.length)]; return `${n}(${Array.from({ length: k }, f).join(", ")})`; }
  const w = [0.2, 0.5, 1, 3][Math.floor(r() * 4)];
  return r() < 0.5 ? `movavg(${f()}, ${w})` : `delay(${f()}, ${w})`;
}

/** The reference: each node's value at every trigger sample k, worked out with no shortcuts. */
function brute(n: Node, T: number[], ins: Record<string, EvalInput>, trig: string | null): { v: number; r: number }[] {
  const N = T.length;
  const NA = (r: number) => ({ v: NaN, r });
  const ok = (v: number) => (Number.isFinite(v) ? { v: v + 0, r: 0 } : NA(NA_OVERFLOW));
  const sub = (m: Node) => brute(m, T, ins, trig);
  const whole = (x: number) => Number.isInteger(x) && x >= 0 && x <= 2 ** 53 - 1;
  switch (n.k) {
    case "num": return T.map(() => ({ v: n.v, r: 0 }));
    case "ref": {
      const s = ins[n.text];
      return T.map((tk, k) => {
        let x: number;
        if (n.text === trig) x = s.v[k];
        else {
          let j = -1;
          for (let i = 0; i < s.t.length; i++) if (s.t[i] <= tk) j = i; // the latest at or before
          if (j < 0) return NA(NA_NOSAMPLE);
          x = s.v[j];
        }
        return Number.isFinite(x) ? { v: x, r: 0 } : NA(NA_INPUT);
      });
    }
    case "un": {
      const a = sub(n.a);
      if (n.op === "+") return a;
      return a.map((x) => (x.r ? x : n.op === "-" ? { v: -x.v, r: 0 } : { v: x.v === 0 ? 1 : 0, r: 0 }));
    }
    case "bin": {
      const a = sub(n.a), b = sub(n.b);
      return a.map((x, k) => {
        const y = b[k];
        if (n.op === "and") return (!x.r && x.v === 0) || (!y.r && y.v === 0) ? { v: 0, r: 0 } : x.r || y.r ? NA(x.r || y.r) : { v: 1, r: 0 };
        if (n.op === "or") return (!x.r && x.v !== 0) || (!y.r && y.v !== 0) ? { v: 1, r: 0 } : x.r || y.r ? NA(x.r || y.r) : { v: 0, r: 0 };
        if (x.r || y.r) return NA(x.r || y.r);
        switch (n.op) {
          case "+": return ok(x.v + y.v);
          case "-": return ok(x.v - y.v);
          case "*": return ok(x.v * y.v);
          case "/": return y.v === 0 ? NA(NA_DIV0) : ok(x.v / y.v);
          case "%": return y.v === 0 ? NA(NA_DIV0) : ok(x.v % y.v);
          case "^": { const z = Math.pow(x.v, y.v); return Number.isFinite(z) ? ok(z) : NA(x.v === 0 && y.v < 0 ? NA_DIV0 : Number.isNaN(z) ? NA_DOMAIN : NA_OVERFLOW); }
          case "<": return { v: +(x.v < y.v), r: 0 };
          case "<=": return { v: +(x.v <= y.v), r: 0 };
          case ">": return { v: +(x.v > y.v), r: 0 };
          case ">=": return { v: +(x.v >= y.v), r: 0 };
          case "==": return { v: +(x.v === y.v), r: 0 };
          default: return { v: +(x.v !== y.v), r: 0 };
        }
      });
    }
    case "call": {
      const A = n.args.map(sub);
      const at = (k: number) => A.map((a) => a[k]);
      const out: { v: number; r: number }[] = [];
      for (let k = 0; k < N; k++) {
        const xs = at(k);
        const firstNa = xs.find((x) => x.r);
        switch (n.fn) {
          case "if": out.push(xs[0].r ? xs[0] : xs[0].v !== 0 ? xs[1] : xs[2]); continue;
          case "isna": out.push({ v: xs[0].r ? 1 : 0, r: 0 }); continue;
          case "deriv": {
            if (k === 0) { out.push(NA(NA_DERIV)); continue; }
            const p = A[0][k - 1], c = A[0][k];
            out.push(c.r ? c : p.r ? p : T[k] === T[k - 1] ? NA(NA_DERIV) : ok((c.v - p.v) / ((T[k] - T[k - 1]) / 1e9)));
            continue;
          }
          case "integral": {
            const s = A[0].findIndex((x) => !x.r);
            if (s < 0 || k < s) { out.push(A[0][k]); continue; }
            let bad = -1;
            for (let j = s; j <= k; j++) if (A[0][j].r) { bad = j; break; }
            if (bad >= 0 && bad < k) { out.push(NA(NA_INTEGRAL)); continue; } // the total at the NA sample itself is known
            let tot = 0;
            for (let j = s + 1; j <= k; j++) tot += A[0][j - 1].v * ((T[j] - T[j - 1]) / 1e9);
            out.push(ok(tot));
            continue;
          }
          case "movavg": {
            const W = Math.round((n.args[1] as { v: number }).v * 1e9);
            if (T[k] - W < T[0]) { out.push(NA(NA_HISTORY)); continue; }
            const win: number[] = [];
            let na = false;
            for (let j = 0; j <= k; j++) if (T[j] > T[k] - W) { if (A[0][j].r) na = true; else win.push(A[0][j].v); }
            out.push(na ? NA(NA_WINDOW) : ok(win.reduce((p, q) => p + q, 0) / win.length));
            continue;
          }
          case "delay": {
            const D = Math.round((n.args[1] as { v: number }).v * 1e9);
            let j = -1;
            for (let i = 0; i <= k; i++) if (T[i] <= T[k] - D) j = i;
            out.push(j < 0 ? NA(NA_HISTORY) : A[0][j]);
            continue;
          }
          case "min": case "max": out.push(firstNa ?? { v: (n.fn === "min" ? Math.min : Math.max)(...xs.map((x) => x.v)), r: 0 }); continue;
        }
        if (firstNa) { out.push(firstNa); continue; }
        const [x, y, z] = xs.map((q) => q.v);
        switch (n.fn) {
          case "abs": out.push(ok(Math.abs(x))); break;
          case "sqrt": out.push(x < 0 ? NA(NA_DOMAIN) : ok(Math.sqrt(x))); break;
          case "ln": out.push(x <= 0 ? NA(NA_DOMAIN) : ok(Math.log(x))); break;
          case "asin": out.push(x < -1 || x > 1 ? NA(NA_DOMAIN) : ok(Math.asin(x))); break;
          case "round": out.push(ok(Math.sign(x) * Math.round(Math.abs(x)))); break;
          case "floor": out.push(ok(Math.floor(x))); break;
          case "atan2": out.push(x === 0 && y === 0 ? NA(NA_DOMAIN) : ok(Math.atan2(x, y))); break;
          case "band": case "bor": case "bxor": {
            if (!whole(x) || !whole(y)) { out.push(NA(NA_BITS)); break; }
            const X = BigInt(x), Y = BigInt(y);
            out.push({ v: Number(n.fn === "band" ? X & Y : n.fn === "bor" ? X | Y : X ^ Y), r: 0 });
            break;
          }
          case "shl": case "shr": case "bit": {
            if (!whole(x) || !whole(y) || y > (n.fn === "bit" ? 52 : 53)) { out.push(NA(NA_BITS)); break; }
            const X = BigInt(x), S = BigInt(y);
            const res = n.fn === "shl" ? X << S : n.fn === "shr" ? X >> S : (X >> S) & 1n;
            out.push(res > 2n ** 53n - 1n ? NA(NA_BITS) : { v: Number(res), r: 0 });
            break;
          }
          case "bits": {
            if (!whole(x) || !whole(y) || !whole(z) || y > 52 || z < 1 || z > 53) { out.push(NA(NA_BITS)); break; }
            out.push({ v: Number((BigInt(x) >> BigInt(y)) & ((1n << BigInt(z)) - 1n)), r: 0 });
            break;
          }
          default: throw new Error(n.fn);
        }
      }
      return out;
    }
  }
}

test("random formulas on random series agree with the brute-force reference (values and NA reasons)", () => {
  const r = rng(20261222);
  let compared = 0, nas = 0;
  for (let round = 0; round < 300; round++) {
    const ins: Record<string, EvalInput> = { a: randSeries(r, 1 + Math.floor(r() * 60)), b: randSeries(r, Math.floor(r() * 60)), c: randSeries(r, 1 + Math.floor(r() * 30)) };
    let src = randFormula(r, 4);
    let ast: Node;
    try { ast = parseFormula(src); } catch { src = "[a]"; ast = parseFormula(src); }
    const trig = ["a", "c", null][round % 3];
    const T = trig ? ins[trig].t : randSeries(r, 1 + Math.floor(r() * 50)).t;
    const names = ["a", "b", "c"];
    const p = compile(ast, (t) => names.indexOf(t));
    const res = evaluate(p, T, names.map((x) => ins[x]), trig ? names.indexOf(trig) : -1, 1 + Math.floor(r() * 7));
    const want = brute(ast, [...T], ins, trig);
    want.forEach((w, k) => {
      const ctx = `${src} (trigger ${trig ?? "times"}), sample ${k}`;
      assert.equal(res.r[k], w.r, `${ctx}: reason`);
      if (w.r) { assert.ok(Number.isNaN(res.v[k]), ctx); nas++; }
      else {
        const tol = 1e-9 * Math.max(1, Math.abs(w.v));
        assert.ok(Math.abs(res.v[k] - w.v) <= tol, `${ctx}: ${res.v[k]} vs ${w.v}`);
      }
      compared++;
    });
  }
  assert.ok(compared > 5000 && nas > 500, `${compared} compared, ${nas} NA`);
});

// ---------------------------------------------------------------- definitions, references, circles

function msg(o: Partial<CatMessage> & { msgName: string; signals: string[] }): CatMessage {
  const { signals, ...rest } = o;
  const base: CatMessage = { key: "", file: 1, fileName: "log.asc", ch: 1, pid: "db|1", dbName: "x.dbc", sa: null, id: 0x100, ext: false, frames: 1, sessions: 0, signals: [], ...rest } as CatMessage;
  base.signals = signals.map((s) => ({ name: s, unit: "", bits: 8, states: false, mux: false }));
  base.key = `${base.file}|${base.ch}|${base.pid}|${base.sa ?? ""}|${base.id ?? ""}`;
  return base;
}

const MSGS: CatMessage[] = [
  msg({ msgName: "Engine", signals: ["Speed", "Torque"] }),
  msg({ msgName: "Electronic Engine Controller 1", msgShort: "EEC1", pid: "db|2", sa: 0, id: null, ext: true, signals: ["EngineSpeed"] }),
  msg({ msgName: "Electronic Engine Controller 1", msgShort: "EEC1", pid: "db|2", sa: 3, id: null, ext: true, signals: ["EngineSpeed"] }),
  msg({ msgName: "Engine", ch: 2, signals: ["Speed"] }),
  msg({ msgName: "Wheel", file: 2, fileName: "other.asc", ch: 1, signals: ["Speed"] }),
  msg({ msgName: "Wheel", file: 1, ch: 1, id: 0x200, pid: "db|3", signals: ["Speed"] }),
];

test("references: short forms, J1939 senders, channel and file qualifiers, ambiguity", () => {
  const res = new Resolver(MSGS, ["Fuel used"]);
  const ref = (t: string) => { const x = res.resolve(t); return x.ok ? (x.target.kind === "calc" ? `calc ${x.target.name}` : x.target.key) : `error: ${x.message}`; };
  assert.equal(ref("Fuel used"), "calc Fuel used");
  assert.equal(ref("Engine.Torque"), "log.asc:1/Engine 0x100/Torque");
  assert.match(ref("Engine.Speed"), /names 2 signals.*\[Engine\.Speed@1\], \[Engine\.Speed@2\]/);
  assert.equal(ref("Engine.Speed@2"), "log.asc:2/Engine 0x100/Speed");
  assert.equal(ref("Engine 0x100.Speed@1"), "log.asc:1/Engine 0x100/Speed");
  assert.match(ref("EEC1.EngineSpeed"), /names 2 signals.*\[EEC1 SA 0x00\.EngineSpeed\]/);
  assert.equal(ref("EEC1 SA 0x03.EngineSpeed"), "log.asc:1/Electronic Engine Controller 1 SA 0x03/EngineSpeed");
  assert.equal(ref("Electronic Engine Controller 1 SA 0x00.EngineSpeed"), "log.asc:1/Electronic Engine Controller 1 SA 0x00/EngineSpeed");
  assert.match(ref("Wheel.Speed"), /names 2/);
  assert.equal(ref("Wheel.Speed@other.asc:1"), "other.asc:1/Wheel 0x100/Speed");
  assert.equal(ref("Wheel.Speed@other.asc"), "other.asc:1/Wheel 0x100/Speed");
  assert.equal(ref("Wheel 0x200.Speed"), "log.asc:1/Wheel 0x200/Speed");
  assert.match(ref("engine.torque"), /No signal .* same case/);
  assert.match(ref("Fuel"), /No calculated signal is called "Fuel"/);
  // the shortest text that names exactly one signal, for the picker
  assert.deepEqual(MSGS.map((m) => res.shortest(m, m.signals[0].name)), [
    "Engine.Speed@1", "EEC1 SA 0x00.EngineSpeed", "EEC1 SA 0x03.EngineSpeed", "Engine.Speed@2", "Wheel 0x100.Speed", "Wheel 0x200.Speed",
  ]);
  for (const m of MSGS) for (const g of m.signals) {
    const x = res.resolve(res.shortest(m, g.name));
    assert.ok(x.ok && x.target.kind === "sig" && x.target.ref.signal === g.name && x.target.ref.ch === m.ch && x.target.ref.file === m.file);
  }
});

test("names of calculated signals", () => {
  assert.equal(nameProblem("Fuel used", []), null);
  assert.match(nameProblem("  ", [])!, /name/);
  assert.match(nameProblem("a.b", [])!, /may not hold/);
  assert.match(nameProblem("a[1]", [])!, /may not hold/);
  assert.match(nameProblem("x@y", [])!, /may not hold/);
  assert.match(nameProblem("dup", ["dup"])!, /already/);
  assert.ok(isCalcRef(calcRef("x")) && !isCalcRef({ ...calcRef("x"), file: 0 }));
  assert.deepEqual(calcMessage([{ name: "n", unit: "u", formula: "1", trigger: "" }]).signals.map((s) => [s.name, s.unit, s.comment]), [["n", "u", "1"]]);
  assert.equal(triggerText(" [a\\]b] "), "a\\]b"); // as written, as in a formula
  assert.equal(triggerText("Engine.Speed@1"), "Engine.Speed@1");
});

const def = (name: string, formula: string, trigger = "", unit = ""): CalcDef => ({ name, unit, formula, trigger });

test("compiling definitions: errors with positions, triggers, circles and their users", () => {
  const defs = [
    def("A", "[Engine.Torque] * 2"),
    def("B", "[A] + [C]"),
    def("C", "[B] - 1"),
    def("D", "[C] * 3"),
    def("E", "[Engine.Torque] +"),
    def("F", "[Nope.X] + 1"),
    def("G", "1 + 2"),
    def("H", "1 + 2", "[Engine.Torque]"),
    def("I", "[H] + [A]", "A"),
    def("J", "[J] + 1"),
    def("A", "1"),
    def("K", "movavg([A], 0)"),
    def("L", "[Engine.Torque]", "Nope.Y"),
  ];
  const c = compileAll(defs, new Resolver(MSGS, defs.map((d) => d.name)));
  const e = (n: string) => c.get(n)!.error;
  assert.equal(e("A"), null);
  assert.match(e("B")!.message, /circle: B → C → B/);
  assert.match(e("C")!.message, /circle: B → C → B/);
  assert.match(e("D")!.message, /uses \[C\], which has an error/);
  assert.deepEqual([e("E")!.where, e("E")!.pos], ["formula", 17]);
  assert.deepEqual([e("F")!.pos, e("F")!.end], [0, 8]);
  assert.match(e("G")!.message, /name a trigger/);
  assert.equal(e("H"), null);
  assert.equal(e("I"), null);
  assert.equal(c.get("I")!.trigSlot, 1);
  assert.equal(c.get("I")!.triggerRef, "A");
  assert.deepEqual(c.get("I")!.deps.sort(), ["A", "H"]);
  assert.match(e("J")!.message, /cannot use itself/);
  assert.match(e("K")!.message, /above 0/);
  assert.equal(e("L")!.where, "trigger");
  // the duplicate name: the first definition is kept, the second is not compiled
  assert.equal(c.get("A")!.def.formula, "[Engine.Torque] * 2");
  // a longer circle, and one through a trigger
  const d2 = [def("P", "[Q]"), def("Q", "[R]"), def("R", "1", "P")];
  const c2 = compileAll(d2, new Resolver(MSGS, ["P", "Q", "R"]));
  for (const n of ["P", "Q", "R"]) assert.match(c2.get(n)!.error!.message, /P → Q → R → P/);
});

test("working out calculated signals that use each other, with decoded inputs", () => {
  const torqueRef: SigRef = { file: 1, ch: 1, pid: "db|1", sa: null, id: 0x100, ext: false, signal: "Torque" };
  const speedRef: SigRef = { ...torqueRef, ch: 2, signal: "Speed" };
  const defs = [
    def("Power", "[Torque2] * [Engine.Speed@2] / 9549", "", "kW"),
    def("Torque2", "[Engine.Torque] * 2", "", "N m"),
    def("Energy", "integral([Power])", "", "kJ"),
  ];
  const c = compileAll(defs, new Resolver(MSGS, defs.map((d) => d.name)));
  assert.deepEqual(decodedNeeds(["Energy"], c).map(refKey).sort(), [refKey(torqueRef), refKey(speedRef)].sort());
  const decoded = new Map<string, Decoded>([
    [refKey(torqueRef), { series: { key: "t", name: "Torque", unit: "N m", t: Float64Array.from([0, 1e9, 2e9, 3e9]), v: Float64Array.from([10, 20, NaN, 40]) } }],
    [refKey(speedRef), { series: { key: "s", name: "Speed", unit: "rpm", t: Float64Array.from([0.5e9, 2.5e9]), v: Float64Array.from([9549, 2 * 9549]) } }],
  ]);
  const out = evaluateCalcs(["Energy"], c, decoded);
  assert.deepEqual([...out.keys()], ["Torque2", "Power", "Energy"]);
  assert.deepEqual([...out.get("Torque2")!.series!.v], [20, 40, NaN, 80]);
  // Power at 0 s: speed has no sample yet; at 1 s: 40 * 9549 / 9549 = 40; 2 s: NA (torque NA); 3 s: 80 * 2 = 160
  assert.deepEqual([...out.get("Power")!.series!.v], [NaN, 40, NaN, 160]);
  assert.deepEqual(out.get("Power")!.na, [[NA_NOSAMPLE, 1], [NA_INPUT, 1]]);
  // Energy: starts at 1 s (0); 2 s: 0 + 40 * 1 = 40 (Power is NA at 2 s, but the step up to 2 s uses 40); 3 s: NA
  assert.deepEqual([...out.get("Energy")!.series!.v], [NaN, 0, 40, NaN]);
  assert.deepEqual([...out.get("Energy")!.reasons!], [NA_NOSAMPLE, 0, 0, NA_INTEGRAL]);
  const s = out.get("Power")!.series!;
  assert.equal(s.unit, "kW");
  assert.equal(s.formula, "[Torque2] * [Engine.Speed@2] / 9549");
  assert.equal(s.key, "calculated: Power/Power");
  assert.notEqual(s.t.buffer, out.get("Torque2")!.series!.t.buffer); // each its own buffer (they are transferred)
  // a trigger with no samples gives no series, with the reason
  const none = evaluateCalcs(["Torque2"], c, new Map([[refKey(torqueRef), { series: null, note: "no frame" }]]));
  assert.equal(none.get("Torque2")!.series, null);
  assert.match(none.get("Torque2")!.note!, /trigger gives no samples.*no frame/);
});

test("part file and project file keep the calculated signals", () => {
  const defs = [def("Fuel used", "integral([LFE1 SA 0x00.Fuel Rate]) / 3600", "", "l"), def("x2", "[Fuel used] * 2", "[Fuel used]")];
  const text = serialiseCalcFile(defs, "2026-12-22T10:00:00Z");
  const back = parseCalcFile(text);
  assert.deepEqual(back, { defs, errors: [] });
  assert.equal(parseCalcFile("{}").defs, null);
  assert.match(parseCalcFile("nope").errors[0], /Not a JSON/);
  const bad = parseCalcFile(JSON.stringify({ kind: "halfbakedtools.com/can-data-analysis calculated signals", version: 1, signals: [{ name: "a" }, { name: "b", formula: "1" }] }));
  assert.deepEqual(bad.defs, [{ name: "b", unit: "", formula: "1", trigger: "" }]);
  assert.match(bad.errors[0], /Calculated signal 1/);
  const p: Project = {
    kind: PROJECT_KIND, version: PROJECT_VERSION, saved: "s", files: [], databases: [], channels: [], choices: { messages: {}, priority: {} },
    filter: defaultFilter(), view: { mode: "chrono", timeMode: "start", show: "all", j1939: false, hideTp: true }, calculated: defs,
  };
  const q = parseProject(serialiseProject(p));
  assert.deepEqual(q.errors, []);
  assert.deepEqual(q.project!.calculated, defs);
  // a project without the field (older files) has none
  const { calculated: _, ...old } = p;
  assert.equal(parseProject(serialiseProject(old as Project)).project!.calculated, undefined);
});

test("speed: a formula over 10 million trigger samples and a second input", () => {
  const N = 10_000_000;
  const t = new Float64Array(N), v = new Float64Array(N), t2 = new Float64Array(N / 10), v2 = new Float64Array(N / 10);
  for (let i = 0; i < N; i++) { t[i] = i * 1e6; v[i] = (i % 1000) * 0.5; }
  for (let i = 0; i < N / 10; i++) { t2[i] = i * 1e7 + 3e5; v2[i] = i % 7; }
  const p = compile(parseFormula("if([b] > 3, [a] * 2 + sqrt([a]), movavg([a], 0.01)) - deriv([a])"), (x) => (x === "a" ? 0 : 1));
  const t0 = Date.now();
  const res = evaluate(p, t, [{ t, v }, { t: t2, v: v2 }], 0);
  const ms = Date.now() - t0;
  assert.equal(res.v.length, N);
  assert.ok(ms < 20000, `${ms} ms`);
  console.log(`# 10 million samples, 2 inputs, 9 steps: ${ms} ms`);
});
