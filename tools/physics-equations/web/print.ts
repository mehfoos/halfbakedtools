// Typesetting: one parsed formula becomes both TeX (for KaTeX) and Presentation MathML. Both strings are built
// together, node by node, in one pass, so they cannot disagree about structure or symbol order.
//
// Conventions:
//  - TeX product factors are separated by a plain space (TeX ignores it, so letters sit side by side), or by
//    "\times" next to a number; MathML uses invisible times or "×" in the same places.
//  - TeX writes a minus as "-" (maths mode draws a true minus); MathML and plain text use U+2212.
//  - Every piece of MathML built here is a single element, so pieces compose without surprises.
import type { Node, Equation } from "./types.ts";

export type PrintOpts = {
  values?: Record<string, number>;
  sig?: number;
  names?: Record<string, { tex: string; mml: string }>;
};

type Piece = { tex: string; mml: string };
type Kind = "atom" | "sum" | "neg" | "prod" | "frac" | "pow" | "func";
type R = Piece & {
  k: Kind;
  num?: "lit" | "val"; // printed as a number: written in the formula, or substituted from opts.values
  sci?: boolean; // a number in scientific notation
  sym?: boolean; // a plain symbol (possibly with "Δ" or a subscript)
  simple?: boolean; // one letter or one plain number: a function needs no brackets round it
  body?: Piece; // for k "neg": what follows the minus sign
  items?: string[]; // for k "sum": MathML children, so a long sum stays one flat row
};

// ---------- numbers ----------

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const superscript = (n: number) =>
  String(Math.abs(n)).replace(/\d/g, (d) => SUP[Number(d)]);

type NumParts =
  | { kind: "special"; neg: boolean; tex: string; mml: string; text: string }
  | { kind: "plain"; neg: boolean; digits: string }
  | { kind: "sci"; neg: boolean; mant: string; exp: number };

const trimZeros = (s: string) => (s.includes(".") ? s.replace(/\.?0+$/, "") : s);

function numParts(x: number, sig = 4): NumParts {
  if (Number.isNaN(x)) return { kind: "special", neg: false, tex: "\\text{no value}", mml: "<mtext>no value</mtext>", text: "no value" };
  const neg = x < 0;
  if (!Number.isFinite(x)) return { kind: "special", neg, tex: "\\infty", mml: "<mi>∞</mi>", text: "∞" };
  if (x === 0) return { kind: "plain", neg: false, digits: "0" };
  const s = Math.min(21, Math.max(1, Math.round(sig)));
  // toExponential rounds correctly and carries into the exponent (9.9996e5 -> 1.000e+6).
  const [m, e] = Math.abs(x).toExponential(s - 1).split("e");
  const exp = Number(e);
  if (exp >= -3 && exp <= 5) return { kind: "plain", neg, digits: String(Number(`${m}e${exp}`)) };
  return { kind: "sci", neg, mant: trimZeros(m), exp };
}

export function formatNumber(x: number, sig = 4): string {
  const p = numParts(x, sig);
  const sign = p.neg ? "−" : "";
  if (p.kind === "special") return sign + p.text;
  if (p.kind === "plain") return sign + p.digits;
  return `${sign}${p.mant} × 10${p.exp < 0 ? "⁻" : ""}${superscript(p.exp)}`;
}

const sciTeX = (mant: string, exp: number) => `${mant} \\times 10^{${exp}}`;
const sciMml = (mant: string, exp: number) =>
  `<mn>${mant}</mn><mo>×</mo><msup><mn>10</mn>${exp < 0 ? `<mrow><mo>−</mo><mn>${-exp}</mn></mrow>` : `<mn>${exp}</mn>`}</msup>`;

const partsTeX = (p: NumParts) =>
  (p.neg ? "-" : "") + (p.kind === "special" ? p.tex : p.kind === "plain" ? p.digits : sciTeX(p.mant, p.exp));
const partsMml = (p: NumParts) =>
  (p.neg ? "<mo>−</mo>" : "") + (p.kind === "special" ? p.mml : p.kind === "plain" ? `<mn>${p.digits}</mn>` : sciMml(p.mant, p.exp));

export const numberTeX = (x: number, sig = 4): string => partsTeX(numParts(x, sig));
export const numberMathML = (x: number, sig = 4): string => partsMml(numParts(x, sig));

// ---------- symbols ----------

const GREEK = new Set(
  ("alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau phi chi psi omega " +
    "Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega").split(" "),
);
const GLYPH: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", iota: "ι",
  kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ",
  chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
  Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};

const isLetter = (s: string) => /^[A-Za-z]$/.test(s);

// Names that stand for one special sign: the electromotive force, and Planck's constant over 2π.
const SPECIAL: Record<string, Piece> = {
  emf: { tex: "\\mathcal{E}", mml: "<mi>ℰ</mi>" },
  hbar: { tex: "\\hbar", mml: "<mi>ℏ</mi>" },
};

function atomPiece(s: string, base: boolean): Piece {
  if (base && Object.prototype.hasOwnProperty.call(SPECIAL, s)) return SPECIAL[s];
  if (GREEK.has(s)) return { tex: `\\${s}`, mml: `<mi>${GLYPH[s]}</mi>` };
  if (isLetter(s)) return { tex: s, mml: `<mi>${s}</mi>` };
  if (!base && s === "half") return { tex: "1/2", mml: "<mn>1/2</mn>" }; // a half-life, T_half
  if (!base && s === "star") return { tex: "\\star", mml: "<mo>⋆</mo>" }; // of a star, or the spin of a black hole
  if (!base && s === "inf") return { tex: "\\infty", mml: "<mi>∞</mi>" };
  if (!base && /^\d+$/.test(s)) return { tex: s, mml: `<mn>${s}</mn>` };
  return base
    ? { tex: `\\mathrm{${s}}`, mml: `<mi mathvariant="normal">${s}</mi>` }
    : { tex: `\\mathrm{${s}}`, mml: `<mtext>${s}</mtext>` };
}

/** A symbol whose name, before any subscript, is a word of several letters and not a Greek letter. */
const WORD = new RegExp(`^(?!(${[...GREEK].join("|")})(_|$))[A-Za-z]{2,}(_|$)`);

type Wrap = (p: Piece) => Piece;

function buildSymbol(name: string, wrap?: Wrap): Piece & { delta: boolean } {
  let rest = name;
  const delta = /^Delta_./.test(rest);
  if (delta) rest = rest.slice(6);
  const [base, ...subs] = rest.split("_").filter((s, i) => i === 0 || s !== "");
  const prime = subs.at(-1) === "prime"; // u_prime is u′, the same quantity in another frame of reference
  if (prime) subs.pop();
  const star = subs.length > 1 && subs.at(-1) === "star"; // T_2_star is T₂*, a relaxation time that includes the uneven field; R_star is R with a star below
  if (star) subs.pop();
  const mark = prime ? { tex: "'", mml: "<mo>′</mo>" } : star ? { tex: "^{*}", mml: "<mo>*</mo>" } : undefined;
  const dot = subs.at(-1) === "dot"; // m_f_dot is ṁ with the subscript f, a rate
  if (dot) subs.pop();
  let b = atomPiece(base, true);
  if (delta) b = { tex: `\\Delta ${b.tex}`, mml: `<mrow><mi>Δ</mi>${b.mml}</mrow>` };
  if (dot) b = { tex: `\\dot{${b.tex}}`, mml: `<mover accent="true">${b.mml}<mo>˙</mo></mover>` };
  if (wrap) b = wrap(b);
  if (subs.length === 0) return mark ? { tex: `${b.tex}${mark.tex}`, mml: `<msup>${b.mml}${mark.mml}</msup>`, delta } : { ...b, delta };
  const parts = subs.map((s) => atomPiece(s, false));
  const subMml = parts.length === 1 ? parts[0].mml : `<mrow>${parts.map((p) => p.mml).join("<mo>,</mo>")}</mrow>`;
  const tex = `${b.tex}_{${parts.map((p) => p.tex).join(",")}}`;
  return mark ? { tex: `${tex}${mark.tex}`, mml: `<msubsup>${b.mml}${subMml}${mark.mml}</msubsup>`, delta } : { tex, mml: `<msub>${b.mml}${subMml}</msub>`, delta };
}

export const symbolTeX = (name: string): string => buildSymbol(name).tex;
export const symbolMathML = (name: string): string => buildSymbol(name).mml;

// ---------- layout ----------

const INVISIBLE_TIMES = "<mo>&#x2062;</mo>";
const APPLY = "<mo>&#x2061;</mo>";
const DIFF_D: Piece = { tex: "\\mathrm{d}", mml: '<mi mathvariant="normal">d</mi>' };
const DIFF_PARTIAL: Piece = { tex: "\\partial", mml: "<mo>∂</mo>" };

const tall = (s: string) => /\\(frac|o?int|sqrt)/.test(s);
const paren = (r: Piece): Piece => ({
  tex: tall(r.tex) ? `\\left(${r.tex}\\right)` : `(${r.tex})`,
  mml: `<mrow><mo>(</mo>${r.mml}<mo>)</mo></mrow>`,
});
const row = (...ps: string[]) => `<mrow>${ps.join("")}</mrow>`;
const hasOwn = (o: object | undefined, k: string) => !!o && Object.prototype.hasOwnProperty.call(o, k);

// The node with its leftmost unary minus removed, or null when there is none (so "-a*b/c" prints as "-(a b / c)").
function strip(n: Node): Node | null {
  if (n.t === "neg") return n.x;
  if (n.t === "bin" && (n.op === "*" || n.op === "/")) {
    const l = strip(n.l);
    return l ? { t: "bin", op: n.op, l, r: n.r } : null;
  }
  return null;
}

function flattenProduct(n: Node, out: Node[]): void {
  if (n.t === "bin" && n.op === "*") { flattenProduct(n.l, out); flattenProduct(n.r, out); } else out.push(n);
}

const PLAIN_FN: Record<string, { tex: string; mml: string }> = {
  sin: { tex: "\\sin", mml: "<mi>sin</mi>" }, cos: { tex: "\\cos", mml: "<mi>cos</mi>" },
  tan: { tex: "\\tan", mml: "<mi>tan</mi>" }, asin: { tex: "\\arcsin", mml: "<mi>arcsin</mi>" },
  acos: { tex: "\\arccos", mml: "<mi>arccos</mi>" }, atan: { tex: "\\arctan", mml: "<mi>arctan</mi>" },
  ln: { tex: "\\ln", mml: "<mi>ln</mi>" },
  sinh: { tex: "\\sinh", mml: "<mi>sinh</mi>" }, cosh: { tex: "\\cosh", mml: "<mi>cosh</mi>" },
  log10: { tex: "\\log_{10}", mml: "<msub><mi>log</mi><mn>10</mn></msub>" },
};

class Printer {
  opts: PrintOpts;
  constructor(opts: PrintOpts) { this.opts = opts; }

  go(n: Node): R {
    switch (n.t) {
      case "num": return this.literal(n.text);
      case "sym": return this.symbol(n.name);
      case "neg": return this.negate(this.go(n.x));
      case "bin": return this.binary(n);
      case "call": return this.call(n);
    }
  }

  literal(text: string): R {
    const m = /^([^eE]*)[eE]([+-]?\d+)$/.exec(text);
    const mant = (m ? m[1] : text).replace(/^\./, "0.").replace(/\.$/, "");
    if (m) {
      const exp = Number(m[2]);
      return { tex: sciTeX(mant, exp), mml: row(sciMml(mant, exp)), k: "atom", num: "lit", sci: true };
    }
    return { tex: mant, mml: `<mn>${mant}</mn>`, k: "atom", num: "lit", simple: true };
  }

  numberR(x: number): R {
    const p = numParts(x, this.opts.sig ?? 4);
    const pos: NumParts = { ...p, neg: false };
    const sci = p.kind === "sci";
    const one = (q: NumParts): Piece => {
      const mml = partsMml(q);
      return { tex: partsTeX(q), mml: sci ? row(mml) : mml };
    };
    if (!p.neg) return { ...one(pos), k: "atom", num: "val", sci, simple: !sci && p.kind === "plain" };
    const body = one(pos);
    return { tex: `-${body.tex}`, mml: row(`<mo>−</mo>${body.mml}`), k: "neg", num: "val", sci, body };
  }

  symbol(name: string, wrap?: Wrap): R {
    const v = this.opts.values;
    if (hasOwn(v, name)) return this.numberR(v![name]);
    const over = this.opts.names?.[name];
    if (over) {
      const p = wrap ? wrap(over) : over;
      return { ...p, k: "atom", sym: true, simple: !wrap };
    }
    const s = buildSymbol(name, wrap);
    return { tex: s.tex, mml: s.mml, k: s.delta ? "prod" : "atom", sym: true, simple: !s.delta && !wrap };
  }

  negate(x: R): R {
    const body = x.k === "sum" || x.k === "neg" ? paren(x) : x;
    return { tex: `-${body.tex}`, mml: row(`<mo>−</mo>${body.mml}`), k: "neg", body };
  }

  binary(n: Extract<Node, { t: "bin" }>): R {
    if (n.op === "*" || n.op === "/") {
      const s = strip(n);
      if (s) return this.negate(this.go(s));
    }
    if (n.op === "+" || n.op === "-") return this.sum(n);
    if (n.op === "*") return this.product(n);
    if (n.op === "/") {
      const a = this.go(n.l), b = this.go(n.r);
      return { tex: `\\frac{${a.tex}}{${b.tex}}`, mml: `<mfrac>${a.mml}${b.mml}</mfrac>`, k: "frac" };
    }
    const base = this.go(n.l), e = this.go(n.r);
    const wrapBase = ["sum", "prod", "frac", "neg", "pow", "func"].includes(base.k) || base.sci || base.tex === "10" && base.num === "val"; // 80 × (10)², not 80 × 10²
    const b = wrapBase ? paren(base) : base;
    return { tex: `${b.tex}^{${e.tex}}`, mml: `<msup>${b.mml}${e.mml}</msup>`, k: "pow" };
  }

  sum(n: Extract<Node, { t: "bin" }>): R {
    const l = this.go(n.l), r = this.go(n.r);
    let op = n.op as "+" | "-";
    let right: Piece;
    if (op === "+" && r.k === "neg" && r.body) { op = "-"; right = r.body; }
    else if (r.k === "sum" || (op === "-" && (r.k === "neg" || r.sci))) right = paren(r);
    else right = r;
    const items = [...(l.k === "sum" && l.items ? l.items : [l.mml]), `<mo>${op === "+" ? "+" : "−"}</mo>`, right.mml];
    return { tex: `${l.tex} ${op} ${right.tex}`, mml: row(...items), k: "sum", items };
  }

  product(n: Node): R {
    const nodes: Node[] = [];
    flattenProduct(n, nodes);
    const rs = nodes.map((x) => this.go(x));
    let tex = "";
    const items: string[] = [];
    rs.forEach((r, i) => {
      const wrap = r.k === "sum" || r.k === "neg" || r.sci || (r.k === "func" && i < rs.length - 1 && !r.tex.endsWith("\\right)"));
      const p = wrap ? paren(r) : r;
      if (i > 0) {
        const times = r.num || rs[i - 1].num === "val";
        // A name of several letters (HR SV, a heart rate times a volume) needs a gap, or the two read as one word.
        const gap = !times && [nodes[i - 1], nodes[i]].some((x) => x.t === "sym" && WORD.test(x.name) && !(x.name in SPECIAL));
        tex += times ? " \\times " : gap ? " \\, " : " ";
        items.push(times ? "<mo>×</mo>" : gap ? `${INVISIBLE_TIMES}<mspace width="0.17em"/>` : INVISIBLE_TIMES);
      }
      tex += p.tex;
      items.push(p.mml);
    });
    return { tex, mml: row(...items), k: "prod" };
  }

  // An operand that is not a single symbol or bracketed unit gets brackets after a prefix such as "d" or "|".
  operand(r: R): Piece {
    return r.k === "atom" || r.sym ? r : paren(r);
  }

  differential(x: R, d: Piece = DIFF_D): Piece {
    const o = this.operand(x);
    const gap = d === DIFF_PARTIAL ? " " : "";
    return { tex: `${d.tex}${gap}${o.tex}`, mml: row(d.mml, o.mml) };
  }

  accent(arg: Node, tex: (s: string) => string, mml: (s: string) => string): R {
    const wrap: Wrap = (p) => ({ tex: tex(p.tex), mml: mml(p.mml) });
    if (arg.t === "sym") return { ...this.symbol(arg.name, wrap), k: "atom" };
    const p = wrap(this.go(arg));
    return { ...p, k: "atom" };
  }

  apply(fn: Piece, arg: R): R {
    const mml = row(fn.mml, APPLY, arg.simple ? arg.mml : paren(arg).mml);
    const tex = arg.simple
      ? `${fn.tex}${arg.tex.startsWith("\\") ? "" : " "}${arg.tex}`
      : `${fn.tex}\\left(${arg.tex}\\right)`;
    return { tex, mml, k: "func" };
  }

  call(n: Extract<Node, { t: "call" }>): R {
    const a = n.args;
    const one = a.length === 1;
    switch (n.fn) {
      case "sqrt": if (one) { const x = this.go(a[0]); return { tex: `\\sqrt{${x.tex}}`, mml: `<msqrt>${x.mml}</msqrt>`, k: "atom" }; } break;
      case "abs":
      case "mag": if (one) { const x = this.go(a[0]); return { tex: `\\left|${x.tex}\\right|`, mml: row("<mo>|</mo>", x.mml, "<mo>|</mo>"), k: "atom" }; } break;
      case "exp": if (one) { const x = this.go(a[0]); return { tex: `e^{${x.tex}}`, mml: `<msup><mi>e</mi>${x.mml}</msup>`, k: "pow" }; } break;
      case "vec": if (one) return this.accent(a[0], (s) => `\\vec{${s}}`, (s) => `<mover>${s}<mo>→</mo></mover>`); break;
      case "unit": if (one) return this.accent(a[0], (s) => `\\hat{${s}}`, (s) => `<mover>${s}<mo>^</mo></mover>`); break;
      case "mean": if (one) return this.accent(a[0], (s) => `\\overline{${s}}`, (s) => `<mover>${s}<mo>¯</mo></mover>`); break;
      case "diff": if (one) return { ...this.differential(this.go(a[0])), k: "prod" }; break;
      case "dot":
      case "cross":
        if (a.length === 2) {
          const [x, y] = a.map((m) => { const r = this.go(m); return r.k === "sum" || r.k === "neg" || (m.t === "call" && m.fn === "cross") ? paren(r) : r; });
          const [tex, mo] = n.fn === "dot" ? ["\\cdot", "·"] : ["\\times", "×"];
          return { tex: `${x.tex} ${tex} ${y.tex}`, mml: row(x.mml, `<mo>${mo}</mo>`, y.mml), k: "prod" };
        }
        break;
      case "deriv":
      case "pderiv": if (a.length === 2) return this.deriv(a[0], a[1], n.fn === "pderiv" ? DIFF_PARTIAL : DIFF_D); break;
      case "deriv2":
      case "pderiv2": if (a.length === 2) return this.second(a[0], a[1], n.fn === "pderiv2" ? DIFF_PARTIAL : DIFF_D); break;
      case "limit":
        if (a.length === 3) {
          const [y, x, to] = a.map((m) => this.go(m)), body = y.k === "sum" || y.k === "neg" ? paren(y) : y;
          return { tex: `\\lim_{${x.tex} \\to ${to.tex}} ${body.tex}`, mml: row(`<munder><mo>lim</mo>${row(x.mml, "<mo>→</mo>", to.mml)}</munder>`, body.mml), k: "prod" };
        }
        break;
      case "integral": if (a.length === 2 || a.length === 4) return this.integral(a); break;
      case "oint": if (a.length === 2) return this.integral(a, true); break;
      default:
        if (one && PLAIN_FN[n.fn]) return this.apply(PLAIN_FN[n.fn], this.go(a[0]));
    }
    // Unknown function, or a known one with the wrong number of arguments: print it as written.
    const rs = a.map((m) => this.go(m));
    return {
      tex: `\\mathrm{${n.fn}}\\left(${rs.map((r) => r.tex).join(", ")}\\right)`,
      mml: row(`<mi mathvariant="normal">${n.fn}</mi>`, APPLY, "<mo>(</mo>", rs.map((r) => r.mml).join("<mo>,</mo>"), "<mo>)</mo>"),
      k: "func",
    };
  }

  deriv(y: Node, x: Node, d: Piece = DIFF_D): R {
    const dx = this.differential(this.go(x), d);
    const single = y.t === "sym" || (y.t === "call" && y.fn === "vec" && y.args.length === 1 && y.args[0].t === "sym");
    const yr = this.go(y);
    if (single) {
      return {
        tex: `\\frac{${d.tex}${d === DIFF_PARTIAL ? " " : ""}${yr.tex}}{${dx.tex}}`,
        mml: `<mfrac>${row(d.mml, yr.mml)}${dx.mml}</mfrac>`,
        k: "frac",
      };
    }
    return {
      tex: `\\frac{${d.tex}}{${dx.tex}}\\left(${yr.tex}\\right)`,
      mml: row(`<mfrac>${d.mml}${dx.mml}</mfrac>`, paren(yr).mml),
      k: "prod",
    };
  }

  second(y: Node, x: Node, d: Piece): R {
    const yr = this.operand(this.go(y)), xr = this.operand(this.go(x));
    return {
      tex: `\\frac{${d.tex.trim()}^{2} ${yr.tex}}{${d.tex} ${xr.tex}^{2}}`,
      mml: `<mfrac>${row(`<msup>${d.mml}<mn>2</mn></msup>`, yr.mml)}${row(d.mml, `<msup>${xr.mml}<mn>2</mn></msup>`)}</mfrac>`,
      k: "frac",
    };
  }

  integral(a: Node[], closed = false): R {
    const f = this.go(a[0]);
    const fp = f.k === "sum" ? paren(f) : f;
    const dx = this.differential(this.go(a[1]));
    let head: Piece = closed ? { tex: "\\oint", mml: "<mo>∮</mo>" } : { tex: "\\int", mml: "<mo>∫</mo>" };
    if (a.length === 4) {
      const lo = this.go(a[2]), hi = this.go(a[3]);
      head = { tex: `\\int_{${lo.tex}}^{${hi.tex}}`, mml: `<msubsup><mo>∫</mo>${lo.mml}${hi.mml}</msubsup>` };
    }
    // A vector along a vector element, as in the work done along a path: a dot between the two.
    const along = a[1].t === "call" && a[1].fn === "vec";
    return {
      tex: `${head.tex} ${fp.tex} ${along ? "\\cdot " : "\\,"}${dx.tex}`,
      mml: row(head.mml, fp.mml, along ? "<mo>·</mo>" : '<mspace width="0.1667em"/>', dx.mml),
      k: "prod",
    };
  }
}

function render(x: Node | Equation, opts: PrintOpts): Piece {
  const p = new Printer(opts);
  if ("lhs" in x) {
    const l = p.go(x.lhs), r = p.go(x.rhs);
    const [tex, mo] = x.rel === ">=" ? ["\\ge", "≥"] : x.rel === "<=" ? ["\\le", "≤"] : ["=", "="];
    return { tex: `${l.tex} ${tex} ${r.tex}`, mml: row(l.mml, `<mo>${mo}</mo>`, r.mml) };
  }
  return p.go(x);
}

export function toTeX(x: Node | Equation, opts: PrintOpts = {}): string {
  return render(x, opts).tex;
}

const MATHML_NS = "http://www.w3.org/1998/Math/MathML";

export function toMathML(x: Node | Equation, opts: PrintOpts = {}): string {
  return `<math display="block" xmlns="${MATHML_NS}">${render(x, opts).mml}</math>`;
}

export function toMathMLInline(x: Node | Equation, opts: PrintOpts = {}): string {
  return `<math display="inline" xmlns="${MATHML_NS}">${render(x, opts).mml}</math>`;
}
