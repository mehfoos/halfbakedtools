// Dimensional analysis for the pages: the dimensions of an equation's two sides, of each symbol and of each term.
import type { Constant, Entry, Quantity } from "./records.ts";
import type { Dim, Node } from "./types.ts";
import { checkEquation, dimEq, dimOf } from "./dim.ts";
import { parseEquation } from "./expr.ts";
import { symbolDims, unitDim } from "./model.ts";

// Mass first (M L² T⁻²), the usual way; a Dim is stored in the order L, M, T, I, Θ, N, J.
const ORDER = [1, 0, 2, 3, 4, 5, 6], LETTER = ["L", "M", "T", "I", "\\Theta", "N", "J"];
const power = (p: number): string => {
  if (Math.abs(p - 1) < 1e-9) return "";
  return `^{${Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : `${Math.round(p * 2)}/2`}}`;
};
export const dimTeX = (d: Dim): string => ORDER.filter((i) => Math.abs(d[i]) > 1e-9).map((i) => `\\mathrm{${LETTER[i]}}${power(d[i])}`).join("\\,") || "1";
/** The same as HTML without KaTeX: M L<sup>2</sup> T<sup>−2</sup>. */
export const dimText = (d: Dim): string => ORDER.filter((i) => Math.abs(d[i]) > 1e-9).map((i) => {
  const p = power(d[i]).slice(2, -1).replace("-", "−");
  return `${LETTER[i].replace("\\Theta", "Θ")}${p ? `<sup>${p}</sup>` : ""}`;
}).join(" ") || "1";
/** An address-safe key, the same for equal dimensions. */
export const dimKey = (d: Dim): string => ORDER.map((i) => Number(d[i].toFixed(3))).join("_").replace(/-/g, "m").replace(/\./g, "p");
export const isPlain = (d: Dim): boolean => d.every((x) => Math.abs(x) < 1e-9);

/** The parts of a side that are added or subtracted. */
export function terms(n: Node): Node[] {
  if (n.t === "bin" && (n.op === "+" || n.op === "-")) return [...terms(n.l), ...terms(n.r)];
  return n.t === "neg" ? terms(n.x) : [n];
}

export type Analysis = { both: Dim; symbols: { name: string; dim: Dim }[]; terms: { node: Node; dim: Dim }[] };
export function analyse(e: Entry, Q: Record<string, Quantity>, C: Record<string, Constant>): Analysis {
  const eq = parseEquation(e.formula), dims = symbolDims(e, Q, C), r = checkEquation(eq, dims);
  if (!r.ok) throw new Error(`${e.id}: ${r.message}`);
  const zero = (n: Node): boolean => n.t === "num" && n.v === 0;
  const parts = [...terms(eq.lhs), ...terms(eq.rhs)].filter((n) => !zero(n));
  return { both: r.dim, symbols: Object.keys(dims).map((name) => ({ name, dim: dims[name] })), terms: parts.map((node) => ({ node, dim: dimOf(node, dims) })) };
}
/** Quantities that share a dimension. */
export const sameDimension = (d: Dim, list: Quantity[]): Quantity[] => list.filter((q) => dimEq(unitDim(q.si), d));
