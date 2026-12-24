// Which equations have the same mathematical form: one becomes the other when its quantities are renamed. Found by calculation
// from the formulas; it says nothing about the physics. Pure.
//
// The rules (the methods page states them):
//   1. Number factors, a minus sign in front of a product and constants of nature are left out where they multiply. In a sum,
//      a term without any quantity stays, as "1", and so do the signs: a - b*c is not b*c - a. An exponential that grows is
//      not one that fades.
//   2. The two sides, the order of factors and the order of terms do not matter. A root is a power of one half, and a power
//      of a whole side is moved over: c = sqrt(a^2 + b^2) is c^2 = a^2 + b^2.
//   3. Inside an exponential, a logarithm or a sine, quantities that occur nowhere else and are only multiplied or divided
//      count as one: exp(-t/tau) and exp(-k*x) are the same form.
//   4. A form that only multiplies and divides, or only adds and subtracts single quantities, is too common to tell anything.
import type { Node, Equation } from "./types.ts";
import { bin, call, neg, num, occurrences, sym } from "./expr.ts";

type Tree =
  | { t: "one" }
  | { t: "var"; name: string }
  | { t: "prod"; parts: [Tree, number][] }
  | { t: "sum"; parts: [Tree, 1 | -1][] }
  | { t: "pow"; base: Tree; exp: Tree }
  | { t: "fn"; name: string; args: Tree[]; minus?: true };

const ONE: Tree = { t: "one" };
const ROOTS: Record<string, number> = { sqrt: 1 / 2, cbrt: 1 / 3 };
const SAME = new Set(["abs", "vec", "hat", "mag"]);

/** The value of a node that holds no symbol, or null. */
function number(n: Node): number | null {
  if (n.t === "num") return n.v;
  if (n.t === "neg") { const x = number(n.x); return x === null ? null : -x; }
  if (n.t === "bin") {
    const l = number(n.l), r = number(n.r); if (l === null || r === null) return null;
    return n.op === "+" ? l + r : n.op === "-" ? l - r : n.op === "*" ? l * r : n.op === "/" ? l / r : l ** r;
  }
  return null;
}

const isSum = ([x, p]: [Tree, number]): boolean => x.t === "sum" && Math.abs(p) === 1;
/** The same with a minus in front: a sum in it changes its signs; without one, rule 1 drops the minus. */
function minus(x: Tree): Tree {
  if (x.t === "sum") return { ...x, parts: x.parts.map(([y, s]) => [y, -s as 1 | -1]) };
  const at = x.t === "prod" ? x.parts.findIndex(isSum) : -1;
  return x.t === "prod" && at >= 0 ? { ...x, parts: x.parts.map(([y, p], i) => (i === at ? [minus(y), p] : [y, p])) } : x;
}

/** Whether a product carries a minus sign. */
function isMinus(n: Node): boolean {
  if (n.t === "num") return n.v < 0;
  if (n.t === "neg") return !isMinus(n.x);
  return n.t === "bin" && (n.op === "*" || n.op === "/") && isMinus(n.l) !== isMinus(n.r);
}
const exponential = (arg: Tree, n: Node): Tree => ({ t: "fn", name: "exp", args: [arg], ...(isMinus(n) && arg.t !== "sum" && !(arg.t === "prod" && arg.parts.some(isSum)) ? { minus: true } : {}) });

/** A product from factors: nested products are opened, equal single quantities joined, constants dropped. */
function product(parts: [Tree, number][]): Tree {
  const vars = new Map<string, number>(), rest: [Tree, number][] = [];
  const add = (x: Tree, p: number): void => {
    if (x.t === "one") return;
    if (x.t === "var") vars.set(x.name, (vars.get(x.name) ?? 0) + p);
    else if (x.t === "prod") x.parts.forEach(([y, q]) => add(y, p * q));
    else rest.push([x, p]);
  };
  parts.forEach(([x, p]) => add(x, p));
  const all: [Tree, number][] = [...[...vars].filter(([, p]) => p !== 0).map(([name, p]): [Tree, number] => [{ t: "var", name }, p]), ...rest];
  return !all.length ? ONE : all.length === 1 && all[0][1] === 1 ? all[0][0] : { t: "prod", parts: all };
}

function tree(n: Node, constant: (name: string) => boolean): Tree {
  const go = (x: Node): Tree => tree(x, constant);
  switch (n.t) {
    case "num": return ONE;
    case "sym": return constant(n.name) ? ONE : { t: "var", name: n.name };
    case "neg": return minus(go(n.x));
    case "call": {
      if (SAME.has(n.fn)) return go(n.args[0]);
      if (ROOTS[n.fn]) return product([[go(n.args[0]), ROOTS[n.fn]]]);
      const args = n.args.map(go);
      return args.every((a) => a.t === "one") ? ONE : n.fn === "exp" ? exponential(args[0], n.args[0]) : { t: "fn", name: n.fn, args };
    }
    case "bin": {
      if (n.op === "*") return product([[go(n.l), 1], [go(n.r), 1]]);
      if (n.op === "/") return product([[go(n.l), 1], [go(n.r), -1]]);
      if (n.op === "^") {
        const p = number(n.r); if (p !== null) return product([[go(n.l), p]]);
        const base = go(n.l), exp = go(n.r);
        return base.t === "one" && exp.t === "one" ? ONE : base.t === "one" ? exponential(exp, n.r) : { t: "pow", base, exp };
      }
      const parts: [Tree, 1 | -1][] = [];
      const walk = (x: Node, s: 1 | -1): void => {
        if (x.t === "bin" && (x.op === "+" || x.op === "-")) { walk(x.l, s); walk(x.r, x.op === "-" ? (-s as 1 | -1) : s); }
        else if (x.t === "neg") walk(x.x, -s as 1 | -1);
        else parts.push([go(x), s]);
      };
      walk(n, 1);
      return parts.every(([x]) => x.t === "one") ? ONE : { t: "sum", parts };
    }
  }
}

/** Rule 2: when one side is a power of a single quantity and the other a power of one sum or function, the power moves over. */
function levelled([l, r]: Tree[]): Tree[] {
  const lone = (x: Tree): boolean => x.t === "var" || (x.t === "prod" && x.parts.length === 1 && x.parts[0][0].t === "var");
  for (const [a, b] of [[l, r], [r, l]]) {
    if (lone(a) && b.t === "prod" && b.parts.length === 1 && b.parts[0][0].t !== "var") return [product([[a, 1 / b.parts[0][1]]]), b.parts[0][0]];
  }
  return [l, r];
}

/** Rule 3: inside a function, quantities found nowhere else become one, named after the first; `groups` keeps what it holds.
 *  `once` tells which occur once in the equation. */
function grouped(x: Tree, once: (name: string) => boolean, groups: Record<string, [string, number][]>, inside = false): Tree {
  const go = (y: Tree, i = inside): Tree => grouped(y, once, groups, i);
  switch (x.t) {
    case "fn": return { ...x, args: x.args.map((a) => go(a, true)) };
    case "pow": return { ...x, base: go(x.base), exp: go(x.exp, true) };
    case "sum": return { ...x, parts: x.parts.map(([y, s]) => [go(y), s]) };
    case "prod": {
      const lone = inside ? x.parts.filter(([y, p]) => y.t === "var" && Math.abs(p) === 1 && once(y.name)) : [];
      const rest = x.parts.filter((p) => !lone.includes(p)).map(([y, p]): [Tree, number] => [go(y), p]);
      if (!lone.length) return product(rest);
      const first = lone[0][0] as { t: "var"; name: string };
      groups[first.name] = lone.map(([y, p]) => [(y as { name: string }).name, p]);
      return product([[first, 1], ...rest]);
    }
    default: return x;
  }
}

const power = (p: number): string => String(Math.round(p * 1e6) / 1e6);
function write(x: Tree, name: (n: string) => string): string {
  const go = (y: Tree): string => write(y, name);
  switch (x.t) {
    case "one": return "1";
    case "var": return name(x.name);
    case "prod": return `[${x.parts.map(([y, p]) => go(y) + (p === 1 ? "" : `^${power(p)}`)).sort().join(" ")}]`;
    case "sum": return `(${x.parts.map(([y, s]) => (s > 0 ? "+" : "-") + go(y)).sort().join("")})`;
    case "pow": return `{${go(x.base)}^${go(x.exp)}}`;
    case "fn": return `${x.name}(${x.minus ? "-" : ""}${x.args.map(go).join(",")})`;
  }
}

const varsOf = (x: Tree, out = new Set<string>()): Set<string> => {
  if (x.t === "var") out.add(x.name);
  else if (x.t === "prod" || x.t === "sum") x.parts.forEach(([y]) => varsOf(y, out));
  else if (x.t === "pow") { varsOf(x.base, out); varsOf(x.exp, out); }
  else if (x.t === "fn") x.args.forEach((y) => varsOf(y, out));
  return out;
};

export const LETTERS = ["y", "a", "b", "c", "d", "f", "g", "h", "j", "k", "m", "n", "p", "q", "r", "s", "t", "u", "v", "w", "x", "z"];
/** The form written out in neutral letters: y for the quantity that stands alone on a side, if one does, then a, b, c as they
 *  appear. `names` is put in the order of the letters. `place` writes a part with its names by their place in the form, so that
 *  the order here is the same for every equation of the form. */
function patternOf(sides: Tree[], names: string[], place: (x: Tree) => string): Equation {
  const byPlace = (a: Tree, b: Tree): number => (place(a) < place(b) ? -1 : place(a) > place(b) ? 1 : 0);
  const lone = (x: Tree): number => (x.t === "var" ? 0 : x.t === "prod" && x.parts.length === 1 && x.parts[0][0].t === "var" ? 1 : 2);
  const [l, r] = [...sides].sort((a, b) => lone(a) - lone(b) || byPlace(a, b));
  const order: string[] = [];
  const letter = (n: string): Node => { if (!order.includes(n)) order.push(n); return sym(LETTERS[order.indexOf(n)]); };
  const times = (list: Node[]): Node => (list.length ? list.reduce((a, b) => bin("*", a, b)) : num(1));
  const over = (up: Node[], down: Node[]): Node => (down.length ? bin("/", times(up), times(down)) : times(up));
  const go = (x: Tree): Node => {
    switch (x.t) {
      case "one": return num(1);
      case "var": return letter(x.name);
      case "prod": {
        const size = ([y, p]: [Tree, number]): number => Math.abs(p) + (y.t === "var" ? 0 : 100);
        const parts = [...x.parts].sort((a, b) => size(a) - size(b) || byPlace(a[0], b[0]));
        const some = (up: boolean, root: boolean): Node[] => parts.filter(([, p]) => p > 0 === up && (Math.abs(p) === 1 / 2) === root)
          .map(([y, p]) => (root || Math.abs(p) === 1 ? go(y) : bin("^", go(y), num(Math.round(Math.abs(p) * 1000) / 1000))));
        const up = some(true, false), rootUp = some(true, true), down = some(false, false), rootDown = some(false, true);
        return over(rootUp.length || rootDown.length ? [...up, call("sqrt", over(rootUp, rootDown))] : up, down);
      }
      case "sum": {
        const [first, ...rest] = [...x.parts].sort((a, b) => b[1] - a[1] || (a[0].t === "one" ? 1 : 0) - (b[0].t === "one" ? 1 : 0) || lone(a[0]) - lone(b[0]) || byPlace(a[0], b[0]));
        return rest.reduce((a, [y, s]) => bin(s > 0 ? "+" : "-", a, go(y)), first[1] > 0 ? go(first[0]) : neg(go(first[0])));
      }
      case "pow": return bin("^", go(x.base), go(x.exp));
      case "fn": return call(x.name, ...x.args.map((a) => (x.minus ? neg(go(a)) : go(a))));
    }
  };
  const pattern = { lhs: go(l), rhs: go(r) };
  names.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return pattern;
}

const plain = (x: Tree): boolean => x.t === "one" || x.t === "var" || (x.t === "prod" && x.parts.every(([y, p]) => y.t === "var" && Math.abs(p) === 1));
const single = (x: Tree): boolean => x.t === "one" || x.t === "var" || (x.t === "sum" && x.parts.every(([y]) => single(y)));

/** `key` is equal for equations of the same form. `names` are the quantities in the key's order, so that two equations of one
 *  form can be laid side by side; one that stands for several (rule 3) has them, with their powers, in `groups`. `pattern` is
 *  the form as an equation in neutral letters. */
export type Form = { key: string; common: boolean; names: string[]; groups: Record<string, [string, number][]>; pattern: Equation };

/** The form of an equation; `constant` tells which symbols are constants of nature. */
export function formOf(eq: Equation, constant: (name: string) => boolean): Form {
  const once = (name: string): boolean => occurrences(eq.lhs, name) + occurrences(eq.rhs, name) === 1;
  const groups: Form["groups"] = {};
  const sides = levelled([eq.lhs, eq.rhs].map((s) => grouped(tree(s, constant), once, groups)));
  const text = (f: (n: string) => string): string => sides.map((s) => write(s, f)).sort().join(" = ");
  const names = [...new Set(sides.flatMap((s) => [...varsOf(s)]))];
  // Names are told apart by where they stand: each round marks one name and reads the whole equation.
  let colour: Record<string, number> = Object.fromEntries(names.map((n) => [n, 0]));
  const refine = (): void => {
    for (let round = 0; round <= names.length; round++) {
      const seen = Object.fromEntries(names.map((n) => [n, `${String(colour[n]).padStart(3, "0")} ${text((m) => (m === n ? "@" : `v${colour[m]}`))}`]));
      const order = [...new Set(Object.values(seen))].sort(), next = Object.fromEntries(names.map((n) => [n, order.indexOf(seen[n])]));
      const same = new Set(Object.values(colour)).size === order.length; colour = next; if (same) return;
    }
  };
  refine();
  while (new Set(Object.values(colour)).size < names.length) {
    const twin = names.find((n) => names.some((m) => m !== n && colour[m] === colour[n]))!;
    colour = Object.fromEntries(names.map((n) => [n, colour[n] * 2 + (n !== twin && colour[n] >= colour[twin] ? 1 : 0)])); refine();
  }
  names.sort((a, b) => colour[a] - colour[b]);
  const key = text((n) => `v${colour[n]}`), pattern = patternOf(sides, names, (x) => write(x, (n) => `v${colour[n]}`));
  return {
    key, names, groups, pattern,
    common: sides.every(plain) || sides.every(single) || names.length < 2,
  };
}
