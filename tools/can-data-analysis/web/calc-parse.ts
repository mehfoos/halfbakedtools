// Formulas of calculated signals: the tokens, the grammar and the syntax tree. Pure. The page's security policy
// forbids turning text into code (no eval, no new Function), so a formula is parsed here into a tree and run by the
// tool's own evaluator (calc-eval.ts); nothing in a formula can reach anything but the functions listed in FUNCS.
//
// Grammar, loosest binding first (the methods page gives the same table):
//   or      := and ( ("or" | "||") and )*
//   and     := not ( ("and" | "&&") not )*
//   not     := "not" not | compare                                      (the word: looser than comparisons, not a < b = not (a < b))
//   compare := sum [ ("<" | "<=" | ">" | ">=" | "==" | "!=") sum ]      (comparisons do not chain: a < b < c is an error)
//   sum     := product ( ("+" | "-") product )*
//   product := unary ( ("*" | "/" | "%") unary )*
//   unary   := ("-" | "+" | "!") unary | power                        ("!" binds as tightly as a leading minus, as in C: !a == b = (!a) == b)
//   power   := primary [ ("^" | "**") unary ]                         (right to left: 2^3^2 = 2^9; -2^2 = -4; 2^-1 = 0.5)
//   primary := number | "[" reference "]" | name "(" arguments ")" | "pi" | "(" or ")"
// Numbers: 12, 1.5, .5, 1e-3, 0x1F (hexadecimal), 0b101 (binary). A reference is any text between square brackets;
// inside it, "\]" stands for "]", "\[" for "[", "\@" for an "@" that is part of a name and "\\" for "\". The tree keeps a
// reference's text as written (escapes included): the first "@" not written "\@" starts its qualifier (channel or file,
// calc.ts), so the text cannot be unescaped before that is known. "−" (U+2212, the minus sign) is read as "-", and every
// Unicode space as white space.
//
// Limits: at most NEST_MAX brackets, function calls and signs inside one another, and a tree at most HEIGHT_MAX deep
// (a long chain of + or * counts once per operator), so that no walk over the tree can overflow the stack.

export interface Pos { pos: number; end: number }

export type Node =
  | ({ k: "num"; v: number } & Pos)
  | ({ k: "ref"; text: string } & Pos)
  | ({ k: "un"; op: "-" | "+" | "not"; a: Node } & Pos)
  | ({ k: "bin"; op: BinOp; a: Node; b: Node; opPos: number } & Pos)
  | ({ k: "call"; fn: string; args: Node[] } & Pos);

export type BinOp = "or" | "and" | "<" | "<=" | ">" | ">=" | "==" | "!=" | "+" | "-" | "*" | "/" | "%" | "^";

/** A parse error: `pos` and `end` are 0-based character positions in the formula text. */
export class FormulaError extends Error {
  pos: number;
  end: number;
  constructor(message: string, pos: number, end: number) {
    super(message);
    this.pos = pos;
    this.end = Math.max(end, pos + 1);
  }
}

/**
 * The functions, each with its number of arguments (min, max; max -1 = any) and, for some, which arguments must be
 * a constant (a number, or arithmetic on numbers only), and its one-line description for the page.
 */
export interface FuncInfo { min: number; max: number; constArgs?: number[]; stateful?: boolean; args: string; text: string }

export const FUNCS: Record<string, FuncInfo> = {
  if: { min: 3, max: 3, args: "cond, a, b", text: "a where cond is not 0, otherwise b; NA when cond is NA (the branch not taken may be NA)" },
  min: { min: 1, max: -1, args: "a, b, ...", text: "the smallest; NA if any is NA" },
  max: { min: 1, max: -1, args: "a, b, ...", text: "the largest; NA if any is NA" },
  abs: { min: 1, max: 1, args: "x", text: "absolute value" },
  sqrt: { min: 1, max: 1, args: "x", text: "square root; NA below 0" },
  exp: { min: 1, max: 1, args: "x", text: "e to the power x" },
  ln: { min: 1, max: 1, args: "x", text: "natural logarithm; NA at 0 or below" },
  log10: { min: 1, max: 1, args: "x", text: "logarithm to base 10; NA at 0 or below" },
  sin: { min: 1, max: 1, args: "x", text: "sine (x in radians)" },
  cos: { min: 1, max: 1, args: "x", text: "cosine (x in radians)" },
  tan: { min: 1, max: 1, args: "x", text: "tangent (x in radians)" },
  asin: { min: 1, max: 1, args: "x", text: "arc sine in radians; NA outside −1 to 1" },
  acos: { min: 1, max: 1, args: "x", text: "arc cosine in radians; NA outside −1 to 1" },
  atan: { min: 1, max: 1, args: "x", text: "arc tangent in radians" },
  atan2: { min: 2, max: 2, args: "y, x", text: "angle of the point (x, y) in radians, −π to π; NA at (0, 0)" },
  floor: { min: 1, max: 1, args: "x", text: "the whole number at or below x" },
  ceil: { min: 1, max: 1, args: "x", text: "the whole number at or above x" },
  round: { min: 1, max: 1, args: "x", text: "the nearest whole number; halves away from zero (2.5 → 3, −2.5 → −3)" },
  isna: { min: 1, max: 1, args: "x", text: "1 where x is NA, otherwise 0 (never NA)" },
  band: { min: 2, max: 2, args: "a, b", text: "bitwise and" },
  bor: { min: 2, max: 2, args: "a, b", text: "bitwise or" },
  bxor: { min: 2, max: 2, args: "a, b", text: "bitwise exclusive or" },
  shl: { min: 2, max: 2, args: "a, n", text: "a shifted left by n bits (a × 2^n); NA past 2^53 − 1" },
  shr: { min: 2, max: 2, args: "a, n", text: "a shifted right by n bits (bits shifted out are dropped)" },
  bit: { min: 2, max: 2, args: "a, n", text: "bit n of a (0 = least significant), 0 or 1" },
  bits: { min: 3, max: 3, args: "a, start, length", text: "the whole number held in 'length' bits of a, from bit 'start' up" },
  deriv: { min: 1, max: 1, stateful: true, args: "x", text: "change per second since the formula's previous sample: (x − x before) ÷ (t − t before)" },
  integral: { min: 1, max: 1, stateful: true, args: "x", text: "running total of x × seconds from the first sample where x is known, each step using the value before it" },
  movavg: { min: 2, max: 2, constArgs: [1], stateful: true, args: "x, seconds", text: "mean of x at the formula's samples in the last 'seconds' (after t − seconds, up to t)" },
  delay: { min: 2, max: 2, constArgs: [1], stateful: true, args: "x, seconds", text: "x as it was at the formula's last sample at or before t − seconds" },
};

/** The function of that name, or undefined (own entries only: "constructor" or "toString" are not functions). */
export function funcOf(name: string): FuncInfo | undefined { return Object.hasOwn(FUNCS, name) ? FUNCS[name] : undefined; }

/** Names that cannot be used as a function name (operators written as words, constants). */
const WORDS = new Set(["and", "or", "not", "pi"]);

/** Brackets, calls and signs inside one another, at most. */
export const NEST_MAX = 100;
/** Depth of the tree, at most (each operator of a chain such as a + b + c ... adds one). */
export const HEIGHT_MAX = 1000;

type Tok =
  | { t: "num"; v: number; pos: number; end: number }
  | { t: "ref"; text: string; pos: number; end: number }
  | { t: "name"; text: string; pos: number; end: number }
  | { t: "op"; text: string; pos: number; end: number }
  | { t: "eof"; pos: number; end: number };

const OPS3: string[] = [];
const OPS2 = ["**", "<=", ">=", "==", "!=", "&&", "||"];
const OPS1 = "+-*/%^()<>,!";

function isDigit(c: string): boolean { return c >= "0" && c <= "9"; }
function isNameStart(c: string): boolean { return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_"; }
function isNameChar(c: string): boolean { return isNameStart(c) || isDigit(c); }
const isSpace = (c: string) => /^\s$/u.test(c);
/** The characters a reference escapes with "\". */
const ESCAPED = "[]@\\";

/** Splits a formula into tokens; throws FormulaError at the first character it cannot use. */
export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (isSpace(c)) { i++; continue; }
    const start = i;
    if (c === "[") {
      i++;
      for (;;) {
        if (i >= n) throw new FormulaError("This signal name is not closed: a \"]\" is missing.", start, n);
        const d = src[i];
        if (d === "\\" && i + 1 < n && ESCAPED.includes(src[i + 1])) { i += 2; continue; }
        if (d === "]") { i++; break; }
        if (d === "[") throw new FormulaError("A \"[\" inside a signal name: close the name first with \"]\" (write \\[ and \\] for brackets that are part of the name).", i, i + 1);
        i++;
      }
      const raw = src.slice(start + 1, i - 1).trim();
      if (!raw) throw new FormulaError("Empty signal name: write the name between the brackets.", start, i);
      out.push({ t: "ref", text: raw, pos: start, end: i });
      continue;
    }
    if (c === "]") throw new FormulaError("A \"]\" with no \"[\" before it.", i, i + 1);
    if (isDigit(c) || (c === "." && i + 1 < n && isDigit(src[i + 1]))) {
      if (c === "0" && (src[i + 1] === "x" || src[i + 1] === "X" || src[i + 1] === "b" || src[i + 1] === "B")) {
        const hex = src[i + 1] === "x" || src[i + 1] === "X";
        i += 2;
        const ds = i;
        while (i < n && (hex ? /[0-9a-fA-F]/.test(src[i]) : src[i] === "0" || src[i] === "1")) i++;
        if (i === ds) throw new FormulaError(hex ? "\"0x\" needs hexadecimal digits after it." : "\"0b\" needs binary digits (0 or 1) after it.", start, i);
        if (i < n && isNameChar(src[i])) throw new FormulaError(hex ? "Not a hexadecimal digit." : "Not a binary digit (0 or 1).", i, i + 1);
        const v = parseInt(src.slice(ds, i), hex ? 16 : 2);
        if (!Number.isSafeInteger(v)) throw new FormulaError("This number is above 2^53 − 1, the largest whole number held exactly.", start, i);
        out.push({ t: "num", v, pos: start, end: i });
        continue;
      }
      while (i < n && isDigit(src[i])) i++;
      if (src[i] === ".") { i++; while (i < n && isDigit(src[i])) i++; }
      if (src[i] === "e" || src[i] === "E") {
        let j = i + 1;
        if (src[j] === "+" || src[j] === "-") j++;
        if (isDigit(src[j] ?? "")) { i = j; while (i < n && isDigit(src[i])) i++; }
        else throw new FormulaError("An exponent needs digits after the \"e\" (as in 1e-3).", i, j + 1);
      }
      if (i < n && (isNameStart(src[i]) || src[i] === ".")) throw new FormulaError("A number runs straight into a letter or a second point here.", i, i + 1);
      const v = Number(src.slice(start, i));
      if (!Number.isFinite(v)) throw new FormulaError("This number is too large.", start, i);
      out.push({ t: "num", v, pos: start, end: i });
      continue;
    }
    if (isNameStart(c)) {
      while (i < n && isNameChar(src[i])) i++;
      out.push({ t: "name", text: src.slice(start, i), pos: start, end: i });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (OPS3.includes(src.slice(i, i + 3))) { out.push({ t: "op", text: src.slice(i, i + 3), pos: i, end: i + 3 }); i += 3; continue; }
    if (OPS2.includes(two)) { out.push({ t: "op", text: two, pos: i, end: i + 2 }); i += 2; continue; }
    if (OPS1.includes(c)) { out.push({ t: "op", text: c, pos: i, end: i + 1 }); i++; continue; }
    if (c === "\u2212") { out.push({ t: "op", text: "-", pos: i, end: i + 1 }); i++; continue; }
    if (c === "=") throw new FormulaError("A single \"=\": write \"==\" to compare.", i, i + 1);
    if (c === "&" || c === "|") throw new FormulaError(`A single "${c}": write "${c}${c}" (or "${c === "&" ? "and" : "or"}") for the logical ${c === "&" ? "and" : "or"}, or ${c === "&" ? "band" : "bor"}(a, b) for the bitwise one.`, i, i + 1);
    if (c === "\"" || c === "'" || c === "`") throw new FormulaError("Quotes are not used: put a signal's name in square brackets, as in [Message.Signal].", i, i + 1);
    const cp = src.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    throw new FormulaError(`The character "${ch}" (U+${cp.toString(16).toUpperCase().padStart(4, "0")}) is not used in formulas.`, i, i + ch.length);
  }
  out.push({ t: "eof", pos: n, end: n });
  return out;
}

const CMP = new Set(["<", "<=", ">", ">=", "==", "!="]);

/** Parses a formula into a tree; throws FormulaError with the position of the first problem. */
export function parseFormula(src: string): Node {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (s: string) => { const t = toks[p]; return t.t === "op" && t.text === s; };
  const isWord = (s: string) => { const t = toks[p]; return t.t === "name" && t.text === s; };
  const what = (t: Tok) => (t.t === "eof" ? "the end of the formula" : t.t === "num" ? "a number" : t.t === "ref" ? `the signal [${t.text}]` : `"${t.text}"`);

  if (toks.length === 1) throw new FormulaError("The formula is empty.", 0, 1);
  let nest = 0;
  /** Counts one more level of nesting at token t; the caller lowers `nest` again when the level is done. */
  const deeper = (t: Tok) => {
    if (++nest > NEST_MAX) throw new FormulaError(`The formula is nested too deeply: at most ${NEST_MAX} brackets, functions and signs inside one another.`, t.pos, t.end);
  };

  function or(): Node {
    let a = and();
    while (isOp("||") || isWord("or")) { const o = toks[p++]; const b = and(); a = { k: "bin", op: "or", a, b, opPos: o.pos, pos: a.pos, end: b.end }; }
    return a;
  }
  function and(): Node {
    let a = not();
    while (isOp("&&") || isWord("and")) { const o = toks[p++]; const b = not(); a = { k: "bin", op: "and", a, b, opPos: o.pos, pos: a.pos, end: b.end }; }
    return a;
  }
  function not(): Node {
    if (isWord("not")) { const o = toks[p++]; deeper(o); const a = not(); nest--; return { k: "un", op: "not", a, pos: o.pos, end: a.end }; }
    return compare();
  }
  function compare(): Node {
    const a = sum();
    const t = peek();
    if (t.t === "op" && CMP.has(t.text)) {
      p++;
      const b = sum();
      const u = peek();
      if (u.t === "op" && CMP.has(u.text)) throw new FormulaError(`Comparisons do not chain: write (a ${t.text} b) and (b ${u.text} c).`, u.pos, u.end);
      return { k: "bin", op: t.text as BinOp, a, b, opPos: t.pos, pos: a.pos, end: b.end };
    }
    return a;
  }
  function sum(): Node {
    let a = product();
    for (;;) {
      const t = peek();
      if (t.t !== "op" || (t.text !== "+" && t.text !== "-")) return a;
      p++;
      const b = product();
      a = { k: "bin", op: t.text as BinOp, a, b, opPos: t.pos, pos: a.pos, end: b.end };
    }
  }
  function product(): Node {
    let a = unary();
    for (;;) {
      const t = peek();
      if (t.t !== "op" || (t.text !== "*" && t.text !== "/" && t.text !== "%")) return a;
      p++;
      const b = unary();
      a = { k: "bin", op: t.text as BinOp, a, b, opPos: t.pos, pos: a.pos, end: b.end };
    }
  }
  function unary(): Node {
    const t = peek();
    if (t.t === "op" && (t.text === "-" || t.text === "+" || t.text === "!")) {
      p++;
      deeper(t);
      const a = unary();
      nest--;
      return { k: "un", op: t.text === "!" ? "not" : t.text, a, pos: t.pos, end: a.end };
    }
    return power();
  }
  function power(): Node {
    const a = primary();
    const t = peek();
    if (t.t === "op" && (t.text === "^" || t.text === "**")) {
      p++;
      deeper(t);
      const b = unary();
      nest--;
      return { k: "bin", op: "^", a, b, opPos: t.pos, pos: a.pos, end: b.end };
    }
    return a;
  }
  function primary(): Node {
    const t = toks[p];
    if (t.t === "num") { p++; return { k: "num", v: t.v, pos: t.pos, end: t.end }; }
    if (t.t === "ref") { p++; return { k: "ref", text: t.text, pos: t.pos, end: t.end }; }
    if (t.t === "op" && t.text === "(") {
      p++;
      deeper(t);
      const a = or();
      nest--;
      const c = peek();
      if (!(c.t === "op" && c.text === ")")) throw new FormulaError(`Expected ")" to close the "(" at column ${t.pos + 1}, found ${what(c)}.`, c.pos, c.end);
      p++;
      return { ...a, pos: t.pos, end: c.end } as Node;
    }
    if (t.t === "name") {
      p++;
      if (t.text === "pi") {
        if (isOp("(")) throw new FormulaError("pi is a number, not a function: write pi, not pi().", t.pos, t.end);
        return { k: "num", v: Math.PI, pos: t.pos, end: t.end };
      }
      if (WORDS.has(t.text)) throw new FormulaError(`"${t.text}" needs something before it.`, t.pos, t.end);
      const f = funcOf(t.text);
      if (!isOp("(")) {
        if (f) throw new FormulaError(`${t.text} is a function: write ${t.text}(${f.args}).`, t.pos, t.end);
        const lower = funcOf(t.text.toLowerCase());
        if (lower) throw new FormulaError(`Unknown name "${t.text}": function names are lower case (${t.text.toLowerCase()}).`, t.pos, t.end);
        throw new FormulaError(`Unknown name "${t.text}": signal names go in square brackets, as in [${t.text}].`, t.pos, t.end);
      }
      if (!f) {
        const lower = funcOf(t.text.toLowerCase());
        throw new FormulaError(lower ? `Unknown function "${t.text}": function names are lower case (${t.text.toLowerCase()}).` : `Unknown function "${t.text}".`, t.pos, t.end);
      }
      const open = toks[p++];
      const args: Node[] = [];
      deeper(t);
      if (!isOp(")")) {
        for (;;) {
          args.push(or());
          if (isOp(",")) { p++; continue; }
          break;
        }
      }
      nest--;
      const c = peek();
      if (!(c.t === "op" && c.text === ")")) throw new FormulaError(`Expected "," or ")" in the arguments of ${t.text}( at column ${open.pos + 1}, found ${what(c)}.`, c.pos, c.end);
      p++;
      if (args.length < f.min || (f.max >= 0 && args.length > f.max)) {
        const want = f.max < 0 ? `at least ${f.min}` : f.min === f.max ? String(f.min) : `${f.min} to ${f.max}`;
        throw new FormulaError(`${t.text} takes ${want} argument${want === "1" ? "" : "s"} (${t.text}(${f.args})), not ${args.length}.`, t.pos, c.end);
      }
      for (const k of f.constArgs ?? []) {
        if (!isConst(args[k])) throw new FormulaError(`The ${k === 1 ? "second" : "third"} argument of ${t.text} must be a fixed number of seconds, not one that depends on a signal.`, args[k].pos, args[k].end);
      }
      return { k: "call", fn: t.text, args, pos: t.pos, end: c.end };
    }
    if (t.t === "eof") throw new FormulaError("The formula ends too soon: a value is missing here.", t.pos, t.end);
    if (t.t === "op" && t.text === ")") throw new FormulaError("A \")\" with no \"(\" before it, or a value is missing before it.", t.pos, t.end);
    throw new FormulaError(`A value was expected here, found ${what(t)}.`, t.pos, t.end);
  }

  const root = or();
  const t = peek();
  if (t.t !== "eof") {
    if (t.t === "op" && t.text === ")") throw new FormulaError("A \")\" with no \"(\" before it.", t.pos, t.end);
    throw new FormulaError(`An operator was expected here, found ${what(t)}.`, t.pos, t.end);
  }
  // The tree's depth, without recursion: chains such as a + b + c ... are loops in the parser but deep trees.
  const stack: [Node, number][] = [[root, 1]];
  while (stack.length) {
    const [m, d] = stack.pop()!;
    if (d > HEIGHT_MAX) throw new FormulaError(`The formula is too long: at most ${HEIGHT_MAX} operators and functions inside one another (each + of a long sum counts). Split it into calculated signals that use each other.`, m.pos, m.end);
    if (m.k === "un") stack.push([m.a, d + 1]);
    else if (m.k === "bin") stack.push([m.a, d + 1], [m.b, d + 1]);
    else if (m.k === "call") for (const a of m.args) stack.push([a, d + 1]);
  }
  return root;
}

/** True when the tree uses no signal and no function that keeps state (it is the same at every sample). */
export function isConst(n: Node): boolean {
  switch (n.k) {
    case "num": return true;
    case "ref": return false;
    case "un": return isConst(n.a);
    case "bin": return isConst(n.a) && isConst(n.b);
    case "call": return !funcOf(n.fn)?.stateful && n.fn !== "isna" && n.args.every(isConst);
  }
}

/** Every signal reference in the tree, in the order they are written (each text once). */
export function refsOf(n: Node, out: { text: string; pos: number; end: number }[] = []): { text: string; pos: number; end: number }[] {
  switch (n.k) {
    case "ref": if (!out.some((r) => r.text === n.text)) out.push({ text: n.text, pos: n.pos, end: n.end }); break;
    case "un": refsOf(n.a, out); break;
    case "bin": refsOf(n.a, out); refsOf(n.b, out); break;
    case "call": for (const a of n.args) refsOf(a, out); break;
  }
  return out;
}

/** A name as written inside a reference's brackets: "\", "[", "]" and "@" escaped with "\". */
export function escRef(name: string): string { return name.replace(/[\\[\]@]/g, (c) => `\\${c}`); }

/** A reference written for a formula: the name in square brackets, escaped (escRef). */
export function refText(name: string): string { return `[${escRef(name)}]`; }

/** A reference's text as written, with its escapes undone. */
export function unescRef(raw: string): string { return raw.replace(/\\([\\[\]@])/g, "$1"); }

/**
 * A reference's text as written, split at its first "@" not written "\@": the name before it and the qualifier after
 * it (null: no qualifier), each with its escapes undone and trimmed.
 */
export function splitRef(raw: string): { body: string; qual: string | null } {
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "\\" && i + 1 < raw.length && ESCAPED.includes(raw[i + 1])) { i++; continue; }
    if (raw[i] === "@") return { body: unescRef(raw.slice(0, i)).trim(), qual: unescRef(raw.slice(i + 1)).trim() };
  }
  return { body: unescRef(raw).trim(), qual: null };
}

/** Where a reference that is not closed yet starts before position `at` (its "["), or null. */
export function openRefAt(src: string, at: number): number | null {
  let open: number | null = null;
  for (let i = 0; i < at; i++) {
    const c = src[i];
    if (open === null) { if (c === "[") open = i; continue; }
    if (c === "\\" && i + 1 < at && ESCAPED.includes(src[i + 1])) { i++; continue; }
    if (c === "]") open = null;
  }
  return open;
}

/** The column (1-based) of a position, counting characters as people see them (not UTF-16 units). */
export function columnOf(src: string, pos: number): number { return [...src.slice(0, pos)].length + 1; }

/** The error as two lines of text: the formula and a caret line under the problem, then the message. */
export function errorText(src: string, e: { pos: number; end: number; message: string }): string {
  const line = src.replace(/[\r\n\t]/g, " ");
  const len = [...line].length;
  const a = Math.min(columnOf(line, e.pos) - 1, len), b = Math.min(columnOf(line, e.end) - 1, len + 1);
  const caret = " ".repeat(a) + "^".repeat(Math.max(1, b - a));
  return `${line}\n${caret}\nColumn ${a + 1}: ${e.message}`;
}
