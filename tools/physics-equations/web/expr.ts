// The formula language: parse, evaluate, inspect and rewrite formulas. No dependencies; nothing is built from
// text at run time (no eval, no Function).
//
// Grammar (usual precedence; ^ binds tighter than unary minus and is right-associative):
//   equation := expr ("=" | ">=" | "<=") expr
//   expr     := term (("+" | "-") term)*
//   term     := unary (("*" | "/") unary)*
//   unary    := "-" unary | power
//   power    := atom ("^" unary)?
//   atom     := number | name | name "(" expr ("," expr)* ")" | "(" expr ")"
//   name     := letter (letter | digit | "_")*        number := 12 | 1.5 | .5 | 6.67e-11
// Multiplication is always written with "*".
import { EVAL_FUNCTIONS, DISPLAY_FUNCTIONS } from "./types.ts";
import type { Node, Equation } from "./types.ts";

export class FormulaError extends Error {}

export const num = (v: number, text?: string): Node => ({ t: "num", v, text: text ?? String(v) });
export const sym = (name: string): Node => ({ t: "sym", name });
export const neg = (x: Node): Node => ({ t: "neg", x });
export const bin = (op: "+" | "-" | "*" | "/" | "^", l: Node, r: Node): Node => ({ t: "bin", op, l, r });
export const call = (fn: string, ...args: Node[]): Node => ({ t: "call", fn, args });

type Tok = { k: "num" | "name" | "op"; s: string; at: number };

function tokens(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t" || c === "\n") { i++; continue; }
    const rest = src.slice(i);
    let m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
    if (m) { out.push({ k: "num", s: m[0], at: i }); i += m[0].length; continue; }
    m = /^[A-Za-z][A-Za-z0-9_]*/.exec(rest);
    if (m) { out.push({ k: "name", s: m[0], at: i }); i += m[0].length; continue; }
    if ((c === ">" || c === "<") && src[i + 1] === "=") { out.push({ k: "op", s: `${c}=`, at: i }); i += 2; continue; }
    if ("+-*/^(),=".includes(c)) { out.push({ k: "op", s: c, at: i }); i++; continue; }
    throw new FormulaError(`Unexpected character "${c}" at position ${i + 1} in "${src}"`);
  }
  return out;
}

class Parser {
  toks: Tok[]; p = 0; src: string;
  constructor(src: string) { this.src = src; this.toks = tokens(src); }
  peek(s?: string): boolean { const t = this.toks[this.p]; return !!t && (s === undefined || (t.k === "op" && t.s === s)); }
  take(s: string): boolean { if (this.peek(s)) { this.p++; return true; } return false; }
  need(s: string): void { if (!this.take(s)) this.fail(`Expected "${s}"`); }
  fail(msg: string): never {
    const t = this.toks[this.p];
    throw new FormulaError(`${msg} ${t ? `at position ${t.at + 1}` : "at the end"} in "${this.src}"`);
  }
  expr(): Node {
    let l = this.term();
    for (;;) {
      if (this.take("+")) l = bin("+", l, this.term());
      else if (this.take("-")) l = bin("-", l, this.term());
      else return l;
    }
  }
  term(): Node {
    let l = this.unary();
    for (;;) {
      if (this.take("*")) l = bin("*", l, this.unary());
      else if (this.take("/")) l = bin("/", l, this.unary());
      else return l;
    }
  }
  unary(): Node { return this.take("-") ? neg(this.unary()) : this.power(); }
  power(): Node {
    const base = this.atom();
    return this.take("^") ? bin("^", base, this.unary()) : base;
  }
  atom(): Node {
    const t = this.toks[this.p];
    if (!t) this.fail("The formula stops too early");
    if (t.k === "num") { this.p++; return num(Number(t.s), t.s); }
    if (t.k === "name") {
      this.p++;
      if (!this.take("(")) return sym(t.s);
      const args = [this.expr()];
      while (this.take(",")) args.push(this.expr());
      this.need(")");
      const known = (EVAL_FUNCTIONS as readonly string[]).includes(t.s) || (DISPLAY_FUNCTIONS as readonly string[]).includes(t.s);
      if (!known) throw new FormulaError(`Unknown function "${t.s}" in "${this.src}"`);
      if ((EVAL_FUNCTIONS as readonly string[]).includes(t.s) && args.length !== 1) throw new FormulaError(`"${t.s}" takes one value in "${this.src}"`);
      return call(t.s, ...args);
    }
    if (this.take("(")) { const e = this.expr(); this.need(")"); return e; }
    this.fail(`Unexpected "${t.s}"`);
  }
}

export function parseExpr(src: string): Node {
  const p = new Parser(src);
  const e = p.expr();
  if (p.p < p.toks.length) p.fail(`Unexpected "${p.toks[p.p].s}"`);
  return e;
}

export function parseEquation(src: string): Equation {
  const p = new Parser(src);
  const lhs = p.expr();
  const t = p.toks[p.p];
  const rel = t && (t.s === ">=" || t.s === "<=") ? t.s : undefined;
  if (rel) p.p++; else p.need("=");
  const rhs = p.expr();
  if (p.p < p.toks.length) p.fail(`Unexpected "${p.toks[p.p].s}"`);
  return rel ? { lhs, rhs, rel } : { lhs, rhs };
}

const FN: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, exp: Math.exp, ln: Math.log, log10: Math.log10, abs: Math.abs,
};

/** The value of a formula. Every symbol except "pi" must be in env. The result may be NaN or infinite
 *  (for example the square root of a negative number); callers decide what that means. */
export function evaluate(n: Node, env: Record<string, number>): number {
  switch (n.t) {
    case "num": return n.v;
    case "sym": {
      if (Object.prototype.hasOwnProperty.call(env, n.name)) return env[n.name];
      if (n.name === "pi") return Math.PI;
      throw new FormulaError(`No value given for "${n.name}"`);
    }
    case "neg": return -evaluate(n.x, env);
    case "bin": {
      const a = evaluate(n.l, env), b = evaluate(n.r, env);
      switch (n.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        case "^": return Math.pow(a, b);
      }
    }
    // falls through never
    case "call": {
      const f = FN[n.fn];
      if (!f) throw new FormulaError(`"${n.fn}" can be shown but not calculated`);
      return f(evaluate(n.args[0], env));
    }
  }
}

/** True when the formula uses only things the evaluator can compute. */
export function isEvaluable(n: Node): boolean {
  switch (n.t) {
    case "num": case "sym": return true;
    case "neg": return isEvaluable(n.x);
    case "bin": return isEvaluable(n.l) && isEvaluable(n.r);
    case "call": return n.fn in FN && n.args.every(isEvaluable);
  }
}

/** Names used in a formula, in order of first appearance, without "pi". */
export function symbolsOf(x: Node | Equation): string[] {
  const out: string[] = [];
  const walk = (n: Node): void => {
    if (n.t === "sym") { if (n.name !== "pi" && !out.includes(n.name)) out.push(n.name); }
    else if (n.t === "neg") walk(n.x);
    else if (n.t === "bin") { walk(n.l); walk(n.r); }
    else if (n.t === "call") n.args.forEach(walk);
  };
  if ("lhs" in x) { walk(x.lhs); walk(x.rhs); } else walk(x);
  return out;
}

/** How many times a name appears. */
export function occurrences(n: Node, name: string): number {
  switch (n.t) {
    case "num": return 0;
    case "sym": return n.name === name ? 1 : 0;
    case "neg": return occurrences(n.x, name);
    case "bin": return occurrences(n.l, name) + occurrences(n.r, name);
    case "call": return n.args.reduce((s, a) => s + occurrences(a, name), 0);
  }
}

/** A copy with every appearance of a name replaced by another formula. */
export function substitute(n: Node, name: string, by: Node): Node {
  switch (n.t) {
    case "num": return n;
    case "sym": return n.name === name ? by : n;
    case "neg": return neg(substitute(n.x, name, by));
    case "bin": return bin(n.op, substitute(n.l, name, by), substitute(n.r, name, by));
    case "call": return call(n.fn, ...n.args.map((a) => substitute(a, name, by)));
  }
}

export function sameNode(a: Node, b: Node): boolean {
  if (a.t !== b.t) return false;
  switch (a.t) {
    case "num": return a.v === (b as typeof a).v;
    case "sym": return a.name === (b as typeof a).name;
    case "neg": return sameNode(a.x, (b as typeof a).x);
    case "bin": { const c = b as typeof a; return a.op === c.op && sameNode(a.l, c.l) && sameNode(a.r, c.r); }
    case "call": { const c = b as typeof a; return a.fn === c.fn && a.args.length === c.args.length && a.args.every((x, i) => sameNode(x, c.args[i])); }
  }
}

const isNum = (n: Node, v?: number): n is { t: "num"; v: number; text: string } => n.t === "num" && (v === undefined || n.v === v);

/** Light tidying that never changes the value: removes "+ 0", "* 1", "^ 1", double negatives, and "0 - x".
 *  It does not combine numbers (so 1/2 stays a fraction) and does not reorder anything. */
export function tidy(n: Node): Node {
  switch (n.t) {
    case "num": case "sym": return n;
    case "neg": {
      const x = tidy(n.x);
      if (x.t === "neg") return x.x;
      if (isNum(x, 0)) return x;
      return neg(x);
    }
    case "call": return call(n.fn, ...n.args.map(tidy));
    case "bin": {
      const l = tidy(n.l), r = tidy(n.r);
      switch (n.op) {
        case "+":
          if (isNum(l, 0)) return r;
          if (isNum(r, 0)) return l;
          if (r.t === "neg") return bin("-", l, r.x);
          return bin("+", l, r);
        case "-":
          if (isNum(r, 0)) return l;
          if (isNum(l, 0)) return tidy(neg(r));
          if (r.t === "neg") return bin("+", l, r.x);
          return bin("-", l, r);
        case "*":
          if (isNum(l, 0) || isNum(r, 0)) return num(0);
          if (isNum(l, 1)) return r;
          if (isNum(r, 1)) return l;
          return bin("*", l, r);
        case "/":
          if (isNum(l, 0)) return num(0);
          if (isNum(r, 1)) return l;
          return bin("/", l, r);
        case "^":
          if (isNum(r, 1)) return l;
          return bin("^", l, r);
      }
    }
  }
}

/** A formula written back in the formula language (fully usable by parseExpr). */
export function toSource(n: Node): string {
  const prec = (x: Node): number => x.t === "bin" ? (x.op === "+" || x.op === "-" ? 1 : x.op === "^" ? 4 : 2) : x.t === "neg" ? 3 : 5;
  const wrap = (x: Node, min: number): string => (prec(x) < min ? `(${toSource(x)})` : toSource(x));
  switch (n.t) {
    case "num": return n.text;
    case "sym": return n.name;
    case "neg": return `-${wrap(n.x, 3)}`;
    case "call": return `${n.fn}(${n.args.map(toSource).join(", ")})`;
    case "bin":
      switch (n.op) {
        case "+": return `${wrap(n.l, 1)} + ${wrap(n.r, 2)}`;
        case "-": return `${wrap(n.l, 1)} - ${wrap(n.r, 2)}`;
        case "*": return `${wrap(n.l, 2)}*${wrap(n.r, 3)}`;
        case "/": return `${wrap(n.l, 2)}/${wrap(n.r, 3)}`;
        case "^": return `${wrap(n.l, 5)}^${wrap(n.r, 4)}`;
      }
  }
}
