// Numbers, units and symbols as text, for pages, calculators and graphs.
import { formatNumber } from "./print.ts";
import { labelOfUnit } from "./model.ts";

export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Reads a number as people type it: 1200, 0.05, 6.37e6, 6.37 × 10^6, or with a true minus sign. NaN if it isn't one. */
export function parseNum(s: string): number {
  const t = s.trim().replace(/\u2212/g, "-").replace(/\s+/g, "").replace(/[×x*]10\^?\(?(-?\d+)\)?/i, "e$1");
  if (t === "" || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}
export const numText = (x: number, sig = 4): string => formatNumber(x, sig);
/** A number as text that the input fields accept back. */
export const plainNum = (x: number): string => {
  if (x === 0) return "0";
  const a = Math.abs(x);
  return a >= 1e6 || a < 1e-4 ? x.toExponential().replace("e+", "e") : String(x);
};
/** A number to exactly sig figures, keeping end zeros, as a source prints it (4.0, 9.80, 1.12 × 10⁴). */
export function printedNum(x: number, sig: number): string {
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e4 && !/e/.test(x.toPrecision(sig))) return x.toPrecision(sig).replace("-", "\u2212");
  const [m, ex] = x.toExponential(sig - 1).split("e");
  const sup = String(Number(ex)).replace(/[-\d]/g, (ch) => (ch === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(ch)]));
  return `${m.replace("-", "\u2212")} × 10${sup}`;
}
const addUnit = (text: string, unit: string): string => {
  const l = labelOfUnit(unit);
  return text + (l ? (l === "°" ? "" : " ") + l : "");
};
export const printedWithUnit = (x: number, unit: string, sig: number): string => addUnit(printedNum(x, sig), unit);
export const withUnit = (x: number, unit: string, sig = 4): string => addUnit(numText(x, sig), unit);

export const GREEK: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν",
  xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
/** A symbol as plain text, for sentences and option lists. */
export function plainSym(name: string): string {
  if (/^Delta_./.test(name)) return "Δ" + plainSym(name.slice(6));
  if (name.endsWith("_prime")) return plainSym(name.slice(0, -6)) + "′";
  if (name.endsWith("_star")) return plainSym(name.slice(0, -5)) + "*";
  if (name.endsWith("_dot")) { const [h, ...t] = name.slice(0, -4).split("_"); return plainSym([`${h}\u0307`, ...t].join("_")); }
  const [head, ...rest] = name.split("_");
  if (rest.length > 1 && /^\d+$/.test(rest[0])) return `${plainSym(`${head}_${rest[0]}`)}_${rest.slice(1).join("_")}`; // v₁_f
  const sub = rest.join("_");
  const h = GREEK[head] ?? head;
  if (!sub) return h;
  if (sub === "half") return `${h}_½`;
  if (sub === "inf") return `${h}_∞`;
  return /^\d+$/.test(sub) ? h + sub.replace(/\d/g, (d) => SUBS[Number(d)]) : `${h}_${sub}`;
}
