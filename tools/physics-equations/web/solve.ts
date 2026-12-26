// Solving an equation for one of its symbols: by algebra where simple rules allow, otherwise by a numeric
// search for sign changes. Every answer is checked by putting it back into the original equation.
import { evaluate, isEvaluable, occurrences, symbolsOf, tidy, toSource, num, sym, neg, bin, call, FormulaError } from "./expr.ts";
import type { Node, Equation } from "./types.ts";

export type Branch = { expr: Node; note?: string };
export type Isolation =
  | { kind: "closed"; branches: Branch[]; steps: string[] }
  | { kind: "none"; reason: string };

export type Root = { value: number; method: "closed" | "numeric"; branch?: number };
export type SolveResult = {
  roots: Root[];
  method: "closed" | "numeric";
  isolation: Isolation;
  rejected: { value?: number; reason: string }[];
  message?: string;
};
export type SolveOpts = { min?: number; max?: number; exclusiveMin?: boolean; exclusiveMax?: boolean; numericRange?: [number, number] };

// ---- small builders that keep results readable ----

const negate = (n: Node): Node => {
  if (n.t === "neg") return n.x;
  if (n.t === "bin" && n.op === "-") return bin("-", n.r, n.l);
  if (n.t === "bin" && (n.op === "/" || n.op === "*") && n.l.t === "neg") return bin(n.op, n.l.x, n.r);
  if (n.t === "num" && n.v === 0) return n;
  return neg(n);
};
const add = (a: Node, b: Node): Node => tidy(bin("+", a, b));
const sub = (a: Node, b: Node): Node => tidy(bin("-", a, b));
const mul = (a: Node, b: Node): Node => tidy(bin("*", a, b));
const div = (a: Node, b: Node): Node => (b.t === "neg" ? tidy(bin("/", negate(a), b.x)) : tidy(bin("/", a, b)));
const pow = (a: Node, b: Node): Node => tidy(bin("^", a, b));
const src = (n: Node): string => (n.t === "neg" || (n.t === "bin" && (n.op === "+" || n.op === "-")) ? `(${toSource(n)})` : toSource(n));
const rootName = (p: Node, v: number): string => {
  if (v === 2) return "square root";
  if (v === 3) return "cube root";
  const suffix = v % 100 >= 11 && v % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[v % 10] ?? "th";
  return Number.isInteger(v) && v > 0 ? `${v}${suffix} root` : `root of order ${toSource(p)}`;
};

// ---- folding plain numbers in products, so that 2*(1/2)*a reads as a and K/((1/2)*m) as 2*K/m ----

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Splits a product or quotient into its sign, top factors and bottom factors. */
function factors(n: Node, top: Node[], bottom: Node[]): number {
  if (n.t === "neg") return -factors(n.x, top, bottom);
  if (n.t === "bin" && n.op === "*") return factors(n.l, top, bottom) * factors(n.r, top, bottom);
  if (n.t === "bin" && n.op === "/") return factors(n.l, top, bottom) * factors(n.r, bottom, top);
  top.push(n);
  return 1;
}

/** Rewrites every product so that its whole-number factors are multiplied out and cancelled. Values are unchanged. */
export function foldNumbers(n: Node): Node {
  if (n.t === "num" || n.t === "sym") return n;
  if (n.t === "call") return call(n.fn, ...n.args.map(foldNumbers));
  if (n.t === "bin" && (n.op === "+" || n.op === "-" || n.op === "^")) return bin(n.op, foldNumbers(n.l), foldNumbers(n.r));
  if (n.t === "neg" && !(n.x.t === "bin" && (n.x.op === "*" || n.x.op === "/"))) return neg(foldNumbers(n.x));
  const top: Node[] = [], bottom: Node[] = [];
  let sign = factors(n, top, bottom);
  const split = (list: Node[]): [number, Node[]] => {
    let k = 1;
    const rest: Node[] = [];
    for (const f of list.map(foldNumbers)) {
      if (f.t === "num" && Number.isInteger(f.v) && Math.abs(f.v) < 1e15) k *= f.v;
      else rest.push(f);
    }
    return [k, rest];
  };
  let [p, tops] = split(top);
  let [q, bottoms] = split(bottom);
  if (q === 0 || !Number.isSafeInteger(p) || !Number.isSafeInteger(q)) return n;
  if (p < 0) { p = -p; sign = -sign; }
  if (q < 0) { q = -q; sign = -sign; }
  if (p === 0) return num(0);
  const g = gcd(p, q);
  p /= g; q /= g;
  if (p !== 1 || tops.length === 0) tops = [num(p), ...tops];
  if (q !== 1) bottoms = [num(q), ...bottoms];
  const product = (list: Node[]): Node => list.reduce((a, b) => bin("*", a, b));
  const head = sign < 0 ? neg(product(tops)) : product(tops);
  return bottoms.length ? bin("/", head, product(bottoms)) : head;
}

/** The value of a formula with no symbols, or undefined. */
const constValue = (n: Node): number | undefined =>
  symbolsOf(n).length === 0 && isEvaluable(n) ? evaluate(n, {}) : undefined;

// ---- isolate ----

type Partial = { y: Node; notes: string[] };

export function isolate(eq: Equation, unknown: string): Isolation {
  if (!isEvaluable(eq.lhs) || !isEvaluable(eq.rhs)) {
    return { kind: "none", reason: "This equation uses derivatives, vectors or similar notation, so it can be shown but not rearranged." };
  }
  const inL = occurrences(eq.lhs, unknown), inR = occurrences(eq.rhs, unknown);
  if (inL + inR === 0) return { kind: "none", reason: `${unknown} does not appear in this equation.` };
  const closed = (ys: Partial[], steps: string[]): Isolation => ({
    kind: "closed",
    steps,
    branches: ys.map((b) => (b.notes.length ? { expr: tidy(foldNumbers(tidy(b.y))), note: b.notes.join("; ") } : { expr: tidy(foldNumbers(tidy(b.y))) })),
  });
  if (inL + inR === 1) return isolateOnce(inL ? eq.lhs : eq.rhs, inL ? eq.rhs : eq.lhs, unknown, inL ? [] : [`Swap the two sides so that ${unknown} is on the left.`], closed);
  return isolatePolynomial(eq, unknown, closed);
}

function isolateOnce(start: Node, other: Node, u: string, steps: string[], closed: (ys: Partial[], steps: string[]) => Isolation): Isolation {
  let e = start;
  let ys: Partial[] = [{ y: other, notes: [] }];
  const map = (f: (y: Node) => Node): void => { ys = ys.map((b) => ({ y: f(b.y), notes: b.notes })); };
  const fork = (fs: [(y: Node) => Node, string][]): void => {
    ys = ys.flatMap((b) => fs.map(([f, note]) => ({ y: f(b.y), notes: [...b.notes, note] })));
  };
  while (!(e.t === "sym" && e.name === u)) {
    if (e.t === "neg") {
      map(negate);
      steps.push("Change the sign of both sides.");
      e = e.x;
    } else if (e.t === "bin") {
      const left = occurrences(e.l, u) > 0;
      const rest = left ? e.r : e.l;
      const part = left ? e.l : e.r;
      switch (e.op) {
        case "+":
          map((y) => sub(y, rest));
          steps.push(`Subtract ${src(rest)} from both sides.`);
          break;
        case "-":
          if (left) {
            map((y) => add(y, rest));
            steps.push(`Add ${src(rest)} to both sides.`);
          } else {
            map((y) => sub(rest, y));
            steps.push(`Rearrange so that ${src(part)} equals ${src(rest)} minus the other side.`);
          }
          break;
        case "*":
          map((y) => div(y, rest));
          steps.push(`Divide both sides by ${src(rest)}.`);
          break;
        case "/":
          if (left) {
            map((y) => mul(y, rest));
            steps.push(`Multiply both sides by ${src(rest)}.`);
          } else {
            map((y) => div(rest, y));
            steps.push(`Rearrange so that ${src(part)} equals ${src(rest)} divided by the other side.`);
          }
          break;
        case "^":
          if (left) undoPower(e.r, map, fork, steps);
          else {
            const base = e.l;
            map((y) => div(call("ln", y), call("ln", base)));
            steps.push(`Take the natural logarithm of both sides and divide by ln(${toSource(base)}).`);
          }
          break;
      }
      e = part;
    } else if (e.t === "call") {
      const fn = e.fn;
      switch (fn) {
        case "sqrt": map((y) => pow(y, num(2))); steps.push("Square both sides."); break;
        case "exp": map((y) => call("ln", y)); steps.push("Take the natural logarithm of both sides."); break;
        case "ln": map((y) => call("exp", y)); steps.push("Raise e to the power of each side."); break;
        case "log10": map((y) => pow(num(10), y)); steps.push("Raise 10 to the power of each side."); break;
        case "abs":
          fork([[(y) => y, "the positive case"], [(y) => negate(y), "the negative case"]]);
          steps.push("Remove the absolute value; the quantity inside may be positive or negative.");
          break;
        case "sin":
          fork([
            [(y) => call("asin", y), "the principal angle, between −π/2 and π/2"],
            [(y) => sub(sym("pi"), call("asin", y)), "the second angle within one turn, π minus the principal angle"],
          ]);
          steps.push("Take the inverse sine of both sides; within one turn there are two angles with the same sine.");
          break;
        case "cos":
          fork([
            [(y) => call("acos", y), "the principal angle, between 0 and π"],
            [(y) => negate(call("acos", y)), "the second angle within one turn, minus the principal angle"],
          ]);
          steps.push("Take the inverse cosine of both sides; within one turn there are two angles with the same cosine.");
          break;
        case "tan":
          fork([[(y) => call("atan", y), "the principal angle, between −π/2 and π/2; adding whole multiples of π gives the others"]]);
          steps.push("Take the inverse tangent of both sides.");
          break;
        case "asin": map((y) => call("sin", y)); steps.push("Take the sine of both sides."); break;
        case "acos": map((y) => call("cos", y)); steps.push("Take the cosine of both sides."); break;
        case "atan": map((y) => call("tan", y)); steps.push("Take the tangent of both sides."); break;
        default:
          return { kind: "none", reason: `There is no rule here for undoing ${fn}.` };
      }
      e = e.args[0];
    } else {
      return { kind: "none", reason: `${u} could not be separated from the rest of the equation.` };
    }
  }
  return closed(ys, steps);
}

function undoPower(p: Node, map: (f: (y: Node) => Node) => void, fork: (fs: [(y: Node) => Node, string][]) => void, steps: string[]): void {
  const pv = constValue(p);
  const inverse = bin("/", num(1), p);
  if (pv !== undefined && Number.isInteger(pv) && pv % 2 === 0 && pv !== 0) {
    const root = (y: Node): Node => (pv === 2 ? call("sqrt", y) : pow(y, inverse));
    const name = pv === 2 ? "square root" : "root";
    fork([[root, `the positive ${name}`], [(y) => negate(root(y)), `the negative ${name}`]]);
    steps.push(`Take the ${rootName(p, pv)} of both sides; the answer may be the positive or the negative root.`);
  } else if (pv !== undefined && Number.isInteger(pv) && pv !== 0) {
    map((y) => pow(y, inverse));
    steps.push(`Take the ${rootName(p, pv)} of both sides.`);
  } else {
    fork([[(y) => pow(y, inverse), "the positive real root"]]);
    steps.push(`Raise both sides to the power 1/${src(p)}, which gives the positive real root.`);
  }
}

// ---- polynomials of degree 1 or 2 ----

type Poly = (Node | undefined)[];

const addC = (a: Node | undefined, b: Node | undefined): Node | undefined => (a === undefined ? b : b === undefined ? a : add(a, b));
const subC = (a: Node | undefined, b: Node | undefined): Node | undefined => (b === undefined ? a : a === undefined ? negate(b) : sub(a, b));
const combine = (a: Poly, b: Poly, f: (x: Node | undefined, y: Node | undefined) => Node | undefined): Poly =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => f(a[i], b[i]));

function polyMul(a: Poly, b: Poly): Poly | null {
  const out: Poly = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const ai = a[i], bj = b[j];
      if (ai === undefined || bj === undefined) continue;
      if (i + j > 2) return null;
      out[i + j] = addC(out[i + j], mul(ai, bj));
    }
  }
  return out;
}

/** Coefficients of n as a polynomial in u (index = power), or null when it is not one of degree 2 or less. */
function poly(n: Node, u: string): Poly | null {
  if (occurrences(n, u) === 0) return [n];
  switch (n.t) {
    case "sym": return [undefined, num(1)];
    case "neg": { const p = poly(n.x, u); return p && p.map((c) => c && negate(c)); }
    case "bin": {
      if (n.op === "+" || n.op === "-" || n.op === "*") {
        const a = poly(n.l, u), b = poly(n.r, u);
        if (!a || !b) return null;
        return n.op === "*" ? polyMul(a, b) : combine(a, b, n.op === "+" ? addC : subC);
      }
      if (n.op === "/") {
        if (occurrences(n.r, u) > 0) return null;
        const a = poly(n.l, u);
        return a && a.map((c) => c && div(c, n.r));
      }
      if (occurrences(n.r, u) > 0) return null;
      const k = constValue(n.r);
      if (k === undefined || !Number.isInteger(k) || k < 0 || k > 2) return null;
      const base = poly(n.l, u);
      if (!base) return null;
      let out: Poly | null = [num(1)];
      for (let i = 0; i < k && out; i++) out = polyMul(out, base);
      return out;
    }
    default: return null;
  }
}

function isolatePolynomial(eq: Equation, u: string, closed: (ys: Partial[], steps: string[]) => Isolation): Isolation {
  const a = poly(eq.lhs, u), b = poly(eq.rhs, u);
  const none: Isolation = { kind: "none", reason: `${u} appears more than once in a way these algebra rules cannot untangle, so it is found by a numeric search instead.` };
  if (!a || !b) return none;
  // A coefficient that is a plain zero (such as 1 - 1) means that power is absent.
  let c = combine(a, b, subC).map((x) => (x !== undefined && constValue(x) === 0 ? undefined : x));
  while (c.length && c[c.length - 1] === undefined) c.pop();
  const degree = c.length - 1;
  if (degree < 1) return { kind: "none", reason: `${u} cancels out of this equation, so its value cannot be found from it.` };
  const lead = c[degree]!;
  if (lead.t === "neg") c = c.map((x) => x && negate(x));
  const [c0, c1, c2] = c;
  const show = (x: Node | undefined): string => (x === undefined ? "0" : toSource(foldNumbers(x)));
  if (degree === 1) {
    return closed([{ y: negate(div(c0 ?? num(0), c1!)), notes: [] }], [
      `Move everything to one side and collect the terms in ${u}: A*${u} + B = 0 with A = ${show(c1)} and B = ${show(c0)}.`,
      `Divide: ${u} = −B/A.`,
    ]);
  }
  const steps = [`Move everything to one side and collect powers of ${u}: A*${u}^2 + B*${u} + C = 0 with A = ${show(c2)}, B = ${show(c1)} and C = ${show(c0)}.`];
  if (c1 === undefined) {
    const r = call("sqrt", div(negate(c0 ?? num(0)), c2!));
    steps.push(`There is no term in ${u} alone, so ${u}^2 = −C/A; take the square root, which may be positive or negative.`);
    return closed([{ y: r, notes: ["the positive square root"] }, { y: negate(r), notes: ["the negative square root"] }], steps);
  }
  if (c0 === undefined) {
    steps.push(`There is no constant term, so factor out ${u}: either ${u} = 0 or ${u} = −B/A.`);
    return closed([{ y: num(0), notes: ["the zero answer"] }, { y: negate(div(c1, c2!)), notes: ["the non-zero answer"] }], steps);
  }
  const disc = call("sqrt", sub(pow(c1, num(2)), mul(mul(num(4), c2!), c0)));
  const den = mul(num(2), c2!);
  steps.push("Apply the quadratic formula; it gives two answers, one for each sign in front of the square root.");
  return closed([
    { y: div(add(negate(c1), disc), den), notes: ["with + before the square root"] },
    { y: div(sub(negate(c1), disc), den), notes: ["with − before the square root"] },
  ], steps);
}

// ---- numeric roots ----

const sgn = (v: number): number => (v > 0 ? 1 : v < 0 ? -1 : 0);

function bisect(f: (x: number) => number, a: number, b: number, fa: number): number | null {
  for (let i = 0; i < 2000; i++) {
    const m = a + (b - a) / 2;
    if (m <= a || m >= b) break;
    const fm = f(m);
    if (!Number.isFinite(fm)) return null;
    if (fm === 0) return m;
    if (sgn(fm) === sgn(fa)) { a = m; fa = fm; } else b = m;
  }
  return Math.abs(f(a)) <= Math.abs(f(b)) ? a : b;
}

function dedupe(xs: number[]): number[] {
  const out: number[] = [];
  for (const x of [...xs].sort((p, q) => p - q)) {
    const last = out[out.length - 1];
    if (out.length && Math.abs(x - last) <= 1e-9 * Math.max(Math.abs(x), Math.abs(last))) continue;
    out.push(x);
  }
  return out;
}

export function findRoots(f: (x: number) => number, lo: number, hi: number, opts: { samples?: number; log?: boolean } = {}): number[] {
  if (lo > hi) [lo, hi] = [hi, lo];
  if (lo === hi) return f(lo) === 0 ? [lo] : [];
  const n = Math.max(3, Math.floor(opts.samples ?? 2000));
  const useLog = !!opts.log && lo * hi > 0;
  const s = lo < 0 ? -1 : 1, la = Math.log(Math.abs(lo)), lb = Math.log(Math.abs(hi));
  const xs = Array.from({ length: n }, (_, i) => {
    if (i === 0) return lo;
    if (i === n - 1) return hi;
    const t = i / (n - 1);
    return useLog ? s * Math.exp(la + (lb - la) * t) : lo + (hi - lo) * t;
  });
  // Where f runs off to infinity at an end (a speed limit, say), a crossing can hide between the last two samples:
  // sample ever closer to that end.
  const towards = (end: number, from: number): number[] =>
    Number.isFinite(f(end)) || !Number.isFinite(f(from)) ? [] : Array.from({ length: 44 }, (_, j) => end - (end - from) / 2 ** (j + 1)).filter((x) => x !== end);
  const atEnd = towards(hi, xs[n - 2]), atStart = towards(lo, xs[1]).reverse();
  xs.splice(n - 1, 0, ...atEnd);
  xs.splice(1, 0, ...atStart);
  const ys = xs.map(f);
  const roots: number[] = [];
  // A refined point counts only if f there is smaller than at both neighbouring samples; across a pole it is not.
  const refine = (a: number, b: number, fa: number, fb: number): void => {
    const r = bisect(f, a, b, fa);
    if (r !== null && Math.abs(f(r)) <= Math.min(Math.abs(fa), Math.abs(fb))) roots.push(r);
  };
  for (let i = 0; i < xs.length; i++) {
    const ya = ys[i];
    if (ya === 0) { roots.push(xs[i]); continue; }
    if (i + 1 < xs.length) {
      const yb = ys[i + 1];
      if (Number.isFinite(ya) && Number.isFinite(yb) && ya * yb < 0) refine(xs[i], xs[i + 1], ya, yb);
    }
    // Two roots closer than the sample spacing show as a dip that does not cross zero; look inside it.
    if (i > 0 && i + 1 < xs.length) {
      const yl = ys[i - 1], yr = ys[i + 1];
      if (![yl, ya, yr].every(Number.isFinite) || sgn(yl) !== sgn(ya) || sgn(yr) !== sgn(ya)) continue;
      if (!(Math.abs(ya) < Math.abs(yl) && Math.abs(ya) <= Math.abs(yr))) continue;
      const m = probeDip(f, xs[i - 1], xs[i + 1], sgn(ya));
      if (m === null) continue;
      const fm = f(m);
      if (fm === 0) roots.push(m);
      else { refine(xs[i - 1], m, yl, fm); refine(m, xs[i + 1], fm, yr); }
    }
  }
  return dedupe(roots);
}

/** Golden-section search for a point inside a dip where f has crossed to the other sign (or is zero). */
function probeDip(f: (x: number) => number, a: number, b: number, s: number): number | null {
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a), d = a + g * (b - a);
  let fc = s * f(c), fd = s * f(d);
  for (let i = 0; i < 200; i++) {
    if (!(fc > 0)) return Number.isFinite(fc) ? c : null;
    if (!(fd > 0)) return Number.isFinite(fd) ? d : null;
    if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = s * f(c); }
    else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = s * f(d); }
    if (c >= d) break;
  }
  return null;
}

// ---- solveFor ----

/** Why a branch has no real value, in plain words. */
function whyNotReal(n: Node, env: Record<string, number>): string {
  const find = (x: Node): string | null => {
    const kids = x.t === "neg" ? [x.x] : x.t === "bin" ? [x.l, x.r] : x.t === "call" ? x.args : [];
    for (const k of kids) { const r = find(k); if (r) return r; }
    if (Number.isFinite(evaluate(x, env))) return null;
    const v = kids.map((k) => evaluate(k, env));
    if (!v.every(Number.isFinite)) return null;
    if (x.t === "call") {
      if (x.fn === "sqrt") return "This branch needs the square root of a negative number, so it has no real value.";
      if (x.fn === "ln" || x.fn === "log10") return "This branch needs the logarithm of zero or a negative number, so it has no real value.";
      if (x.fn === "asin" || x.fn === "acos") return "This branch needs an angle whose sine or cosine lies outside −1 to 1, so it has no real value.";
    }
    if (x.t === "bin" && x.op === "/" && v[1] === 0) return "This branch divides by zero, so it has no value here.";
    if (x.t === "bin" && x.op === "^" && v[0] === 0 && v[1] < 0) return "This branch divides by zero, so it has no value here.";
    if (x.t === "bin" && x.op === "^" && v[0] < 0) return "This branch needs a fractional power of a negative number, so it has no real value.";
    return "This branch gives a number too large to work with.";
  };
  return find(n) ?? "This branch has no real value for these numbers.";
}

const DEFAULT_RANGES: [number, number][] = [[-1e12, -1e-12], [1e-12, 1e12]];
// Atoms and galaxies lie outside those. Searched only when the first ranges hold no answer.
const WIDE_RANGES: [number, number][] = [[-1e45, -1e12], [-1e-12, -1e-45], [1e-45, 1e-12], [1e12, 1e45]];

/** The size of the largest terms that a side adds up: what its rounding errors are measured against. */
function termSize(e: Node, scope: Record<string, number>): number {
  if (e.t === "neg") return termSize(e.x, scope);
  if (e.t === "bin" && (e.op === "+" || e.op === "-")) return Math.max(termSize(e.l, scope), termSize(e.r, scope));
  return Math.abs(evaluate(e, scope));
}

export function solveFor(eq: Equation, unknown: string, env: Record<string, number>, opts: SolveOpts = {}): SolveResult {
  for (const s of symbolsOf(eq)) {
    if (s !== unknown && !Object.prototype.hasOwnProperty.call(env, s)) throw new FormulaError(`No value given for "${s}"`);
  }
  const isolation = isolate(eq, unknown);
  const scope: Record<string, number> = { ...env };
  const sides = (x: number): [number, number] => {
    scope[unknown] = x;
    return [evaluate(eq.lhs, scope), evaluate(eq.rhs, scope)];
  };
  const balances = (x: number): boolean => {
    const [l, r] = sides(x);
    return Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) <= 1e-9 * Math.max(Math.abs(l), Math.abs(r), 1e-300);
  };
  const f = (x: number): number => { const [l, r] = sides(x); return l - r; };
  // A closed form can lose digits to cancellation; accept it if a true root lies right beside it.
  // Where a side is 0, or a small difference of large terms, the leftover can only be as small as the rounding of those terms.
  const holds = (x: number): boolean => {
    if (balances(x)) return true;
    const [l, r] = sides(x);
    return Math.abs(l - r) <= 1e-14 * Math.max(termSize(eq.lhs, scope), termSize(eq.rhs, scope));
  };
  const polish = (x: number): number | null => {
    if (holds(x)) return x;
    for (const w of [1e-12, 1e-10, 1e-8]) {
      const h = w * Math.max(Math.abs(x), 1e-300);
      const fa = f(x - h), fb = f(x + h);
      if (Number.isFinite(fa) && Number.isFinite(fb) && fa * fb <= 0) {
        const r = fa === 0 ? x - h : fb === 0 ? x + h : bisect(f, x - h, x + h, fa);
        if (r !== null && holds(r)) return r;
      }
    }
    return null;
  };

  const rejected: { value?: number; reason: string }[] = [];
  let found: Root[] = [];
  let method: "closed" | "numeric" = "closed";
  if (isolation.kind === "closed") {
    isolation.branches.forEach((b, i) => {
      const v = evaluate(b.expr, scope);
      if (!Number.isFinite(v)) { rejected.push({ reason: whyNotReal(b.expr, scope) }); return; }
      const ok = polish(v);
      if (ok === null) rejected.push({ value: v, reason: "Putting this value back into the equation does not balance it, so it is not a true answer." });
      else found.push({ value: ok, method: "closed", branch: i });
    });
  }
  const evaluable = isEvaluable(eq.lhs) && isEvaluable(eq.rhs);
  // When algebra gives nothing usable (no closed form, or a degenerate case such as a zero coefficient), search.
  let searched: [number, number][] = [], undetermined = false;
  if (found.length === 0 && evaluable) {
    method = "numeric";
    const lo = opts.min ?? -Infinity, hi = opts.max ?? Infinity;
    const within = (ranges: [number, number][]) => ranges.map(([a, b]): [number, number] => [Math.max(a, lo), Math.min(b, hi)]).filter(([a, b]) => a <= b);
    const search = (ranges: [number, number][]): number[] => ranges.flatMap(([a, b]) => {
      const log = a * b > 0 && Math.max(Math.abs(a), Math.abs(b)) / Math.min(Math.abs(a), Math.abs(b)) >= 1e3;
      return findRoots(f, a, b, { log });
    });
    searched = opts.numericRange ? [opts.numericRange] : within(DEFAULT_RANGES);
    let xs = search(searched);
    // More answers than any formula here can have: the numbers make the unknown drop out (a time of zero in a decay, say).
    if (xs.length > 200 && xs.every(balances)) { undetermined = true; xs = []; }
    if (xs.length === 0 && !undetermined && !opts.numericRange) {
      const wide = search(within(WIDE_RANGES)).filter(balances);
      if (wide.length <= 3) xs.push(...wide); // more than that is rounding, not answers
    }
    if (!undetermined && !opts.numericRange && lo <= 0 && hi >= 0 && balances(0)) xs.push(0);
    found = xs.map((value) => ({ value, method: "numeric" as const }));
  }

  const inRange = (x: number): boolean =>
    !(opts.min !== undefined && (opts.exclusiveMin ? x <= opts.min : x < opts.min)) &&
    !(opts.max !== undefined && (opts.exclusiveMax ? x >= opts.max : x > opts.max));
  // A rounding error past the edge is the edge: a speed of exactly c.
  const edge = (x: number): number => { for (const m of [opts.exclusiveMin ? undefined : opts.min, opts.exclusiveMax ? undefined : opts.max]) if (m && Math.abs(x - m) <= 4e-16 * Math.abs(m)) return m; return x; };
  const kept: Root[] = [];
  for (const r of found.map((q) => ({ ...q, value: edge(q.value) })).sort((p, q) => p.value - q.value)) {
    if (!inRange(r.value)) { rejected.push({ value: r.value, reason: "Outside the allowed range for this quantity." }); continue; }
    const last = kept[kept.length - 1];
    if (last && Math.abs(r.value - last.value) <= 1e-9 * Math.max(Math.abs(r.value), Math.abs(last.value))) continue;
    kept.push(r);
  }

  const result: SolveResult = { roots: kept, method, isolation, rejected };
  if (kept.length === 0) {
    if (!evaluable) result.message = "This equation can be shown but not calculated with numbers.";
    else if (undetermined) result.message = `With these numbers ${unknown} drops out of the equation: every value fits, so it cannot be found.`;
    else if (found.length > 0) result.message = `Every value of ${unknown} that satisfies the equation lies outside the allowed range for this quantity.`;
    else if (isolation.kind === "closed") result.message = `No real value of ${unknown} satisfies the equation with these numbers.`;
    else result.message = `No value of ${unknown} that satisfies the equation was found in the range searched.`;
  }
  return result;
}
