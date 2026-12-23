import type { Node, Equation, Dim } from "./types.ts";
import { evaluate } from "./expr.ts";

export const DIMLESS: Dim = [0, 0, 0, 0, 0, 0, 0];

export function dimMul(a: Dim, b: Dim): Dim {
  return a.map((x, i) => x + b[i]) as unknown as Dim;
}
export function dimDiv(a: Dim, b: Dim): Dim {
  return a.map((x, i) => x - b[i]) as unknown as Dim;
}
export function dimPow(a: Dim, p: number): Dim {
  return a.map((x) => x * p) as unknown as Dim;
}
export function dimEq(a: Dim, b: Dim): boolean {
  return a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
}

// Printed with mass first (M L² T⁻²), the usual way; the stored order is L, M, T, I, Θ, N, J.
const PRINT_ORDER = [1, 0, 2, 3, 4, 5, 6];
const LETTERS = ["L", "M", "T", "I", "Θ", "N", "J"];
const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};

function powerText(p: number): string {
  if (Math.abs(p - 1) < 1e-9) return "";
  if (Math.abs(p - Math.round(p)) < 1e-9) {
    return String(Math.round(p)).split("").map((c) => SUP[c]).join("");
  }
  if (Math.abs(p * 2 - Math.round(p * 2)) < 1e-9) return `^(${Math.round(p * 2)}/2)`;
  if (Math.abs(p * 3 - Math.round(p * 3)) < 1e-9) return `^(${Math.round(p * 3)}/3)`;
  return `^(${Number(p.toFixed(6))})`;
}

export function dimToString(d: Dim): string {
  const parts: string[] = [];
  for (const i of PRINT_ORDER) {
    if (Math.abs(d[i]) > 1e-9) parts.push(LETTERS[i] + powerText(d[i]));
  }
  return parts.length ? parts.join(" ") : "dimensionless";
}

export class DimError extends Error {}

const NEEDS_DIMLESS_ARG = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "exp", "ln", "log10"];

// Zero has every dimension: "… = 0" and "0 + x" make sense for any quantity.
const isZero = (n: Node): boolean => n.t === "num" && n.v === 0;

export function dimOf(n: Node, dims: Record<string, Dim>): Dim {
  switch (n.t) {
    case "num": return DIMLESS;
    case "sym": {
      if (Object.prototype.hasOwnProperty.call(dims, n.name)) return dims[n.name];
      if (n.name === "pi") return DIMLESS;
      throw new DimError(`The dimension of "${n.name}" is not known.`);
    }
    case "neg": return dimOf(n.x, dims);
    case "bin": {
      const a = dimOf(n.l, dims);
      if (n.op === "^") return powDim(n, a, dims);
      const b = dimOf(n.r, dims);
      switch (n.op) {
        case "*": return dimMul(a, b);
        case "/": return dimDiv(a, b);
        default:
          if (isZero(n.l)) return b;
          if (!isZero(n.r) && !dimEq(a, b)) {
            const verb = n.op === "+" ? "added together" : "subtracted";
            throw new DimError(
              `Two quantities with different dimensions cannot be ${verb}: one is ${dimToString(a)} and the other is ${dimToString(b)}.`,
            );
          }
          return a;
      }
    }
    case "call": return callDim(n, dims);
  }
}

function powDim(n: Extract<Node, { t: "bin" }>, base: Dim, dims: Record<string, Dim>): Dim {
  const e = dimOf(n.r, dims);
  if (!dimEq(e, DIMLESS)) {
    throw new DimError(`An exponent must have no dimension, but this one is ${dimToString(e)}.`);
  }
  if (dimEq(base, DIMLESS)) return DIMLESS;
  let p: number;
  try {
    p = evaluate(n.r, {});
  } catch {
    p = NaN;
  }
  if (!Number.isFinite(p)) {
    throw new DimError(
      `A quantity with dimension ${dimToString(base)} is raised to a power that is not a plain number, so the dimension of the result cannot be worked out.`,
    );
  }
  return dimPow(base, p);
}

function callDim(n: Extract<Node, { t: "call" }>, dims: Record<string, Dim>): Dim {
  const a = n.args.map((x) => dimOf(x, dims));
  const first = a[0] ?? DIMLESS;
  if (NEEDS_DIMLESS_ARG.includes(n.fn)) {
    if (!dimEq(first, DIMLESS)) {
      throw new DimError(`The function ${n.fn} needs a quantity with no dimension, but its input is ${dimToString(first)}.`);
    }
    return DIMLESS;
  }
  switch (n.fn) {
    case "sqrt": return dimPow(first, 0.5);
    case "deriv2":
    case "pderiv2": return dimDiv(first, dimPow(a[1] ?? DIMLESS, 2));
    case "pderiv":
    case "deriv": return dimDiv(first, a[1] ?? DIMLESS);
    case "unit": return DIMLESS;
    case "dot":
    case "cross":
    case "oint": return dimMul(first, a[1] ?? DIMLESS);
    case "integral": {
      if (a.length === 4) {
        for (const lim of [a[2], a[3]]) {
          if (!dimEq(lim, a[1])) {
            throw new DimError(
              `The limits of an integral must have the same dimension as the variable of integration: the variable is ${dimToString(a[1])} and a limit is ${dimToString(lim)}.`,
            );
          }
        }
      }
      return dimMul(first, a[1] ?? DIMLESS);
    }
    default: return first; // abs, diff, vec, mag, mean, limit
  }
}

export function checkEquation(
  eq: Equation,
  dims: Record<string, Dim>,
): { ok: true; dim: Dim } | { ok: false; message: string } {
  try {
    const l = dimOf(eq.lhs, dims);
    const r = dimOf(eq.rhs, dims);
    if (isZero(eq.lhs)) return { ok: true, dim: r };
    if (!isZero(eq.rhs) && !dimEq(l, r)) {
      return {
        ok: false,
        message: `The two sides have different dimensions: the left is ${dimToString(l)}, the right is ${dimToString(r)}.`,
      };
    }
    return { ok: true, dim: l };
  } catch (e) {
    if (e instanceof DimError) return { ok: false, message: e.message };
    throw e;
  }
}
