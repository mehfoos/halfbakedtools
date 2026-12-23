import type { Dim } from "./types.ts";
import { DIMLESS, dimDiv, dimMul, dimPow } from "./dim.ts";

export type UnitInfo = { expr: string; dim: Dim; factor: number; offset: number; label: string };

export class UnitError extends Error {}

type Def = { dim: Dim; factor: number; label: string; prefixes: boolean };

const base = (i: number): Dim => DIMLESS.map((_, j) => (i === j ? 1 : 0)) as unknown as Dim;
const [LEN, MASS, TIME, CUR, TEMP, AMT, LUM] = [0, 1, 2, 3, 4, 5, 6].map(base);

const mk = (dim: Dim, factor: number, label: string, prefixes: boolean): Def => ({ dim, factor, label, prefixes });
const si = (dim: Dim, label: string): Def => mk(dim, 1, label, true);
const mulD = (...ds: Dim[]) => ds.reduce(dimMul);

const NEWTON = mulD(MASS, LEN, dimPow(TIME, -2));
const JOULE = dimMul(NEWTON, LEN);
const WATT = dimDiv(JOULE, TIME);
const COULOMB = dimMul(CUR, TIME);
const VOLT = dimDiv(WATT, CUR);
const WEBER = dimMul(VOLT, TIME);

const UNITS: Record<string, Def> = {
  m: si(LEN, "m"), kg: mk(MASS, 1, "kg", false), s: si(TIME, "s"), A: si(CUR, "A"), K: si(TEMP, "K"),
  mol: si(AMT, "mol"), cd: si(LUM, "cd"), g: mk(MASS, 1e-3, "g", true),
  N: si(NEWTON, "N"), J: si(JOULE, "J"), W: si(WATT, "W"), Pa: si(dimDiv(NEWTON, dimPow(LEN, 2)), "Pa"),
  Hz: si(dimPow(TIME, -1), "Hz"), C: si(COULOMB, "C"), V: si(VOLT, "V"), ohm: si(dimDiv(VOLT, CUR), "Ω"),
  S: si(dimDiv(CUR, VOLT), "S"), F: si(dimDiv(COULOMB, VOLT), "F"), T: si(dimDiv(WEBER, dimPow(LEN, 2)), "T"), Wb: si(WEBER, "Wb"),
  H: si(dimDiv(WEBER, CUR), "H"), rad: mk(DIMLESS, 1, "rad", false), sr: mk(DIMLESS, 1, "sr", false),
  min: mk(TIME, 60, "min", false), h: mk(TIME, 3600, "h", false), d: mk(TIME, 86400, "d", false),
  deg: mk(DIMLESS, Math.PI / 180, "°", false), rev: mk(DIMLESS, 2 * Math.PI, "rev", false), L: mk(dimPow(LEN, 3), 1e-3, "L", true),
  angstrom: mk(LEN, 1e-10, "Å", false), dB: mk(DIMLESS, 1, "dB", false), D: mk(dimPow(LEN, -1), 1, "D", false),
  u: mk(MASS, 1.66053906892e-27, "u", false), // CODATA 2022, atomic mass constant
  Bq: si(dimPow(TIME, -1), "Bq"), Gy: si(dimPow(dimDiv(LEN, TIME), 2), "Gy"), Sv: si(dimPow(dimDiv(LEN, TIME), 2), "Sv"),
  y: mk(TIME, 365.25 * 86400, "y", false), t: mk(MASS, 1000, "t", false), eV: mk(JOULE, 1.602176634e-19, "eV", true),
  bar: mk(dimDiv(NEWTON, dimPow(LEN, 2)), 1e5, "bar", true),
  // 1 parsec is 648000/π astronomical units (IAU 2015 Resolution B2); 1 light-year is the distance light travels in a year of 365.25 days.
  pc: mk(LEN, (648000 / Math.PI) * 149597870700, "pc", true), ly: mk(LEN, 299792458 * 365.25 * 86400, "ly", false),
  psi: mk(dimDiv(NEWTON, dimPow(LEN, 2)), (0.45359237 * 9.80665) / 0.0254 ** 2, "psi", false), // pound-force per square inch, from the exact pound, inch and standard gravity
  // Conventional millimetre of mercury and centimetre of water, and the thermochemical calorie (exact by definition).
  mmHg: mk(dimDiv(NEWTON, dimPow(LEN, 2)), 13.5951 * 9.80665, "mmHg", false), cmH2O: mk(dimDiv(NEWTON, dimPow(LEN, 2)), 98.0665, "cmH₂O", false), cal: mk(JOULE, 4.184, "cal", true),
  atm: mk(dimDiv(NEWTON, dimPow(LEN, 2)), 101325, "atm", false), au: mk(LEN, 149597870700, "au", false),
  // Sun: the nominal radius and luminosity of IAU 2015 Resolution B3 (exact); its mass is the nominal GM of that resolution divided by the CODATA 2022 value of G.
  Rsun: mk(LEN, 6.957e8, "R☉", false), Lsun: mk(WATT, 3.828e26, "L☉", false), Msun: mk(MASS, 1.3271244e20 / 6.6743e-11, "M☉", false),
  arcsec: mk(DIMLESS, Math.PI / 648000, "″", true), arcmin: mk(DIMLESS, Math.PI / 10800, "′", false), gauss: mk(dimDiv(WEBER, dimPow(LEN, 2)), 1e-4, "G", false),
};

const PREFIXES: Record<string, [number, string]> = {
  Q: [1e30, "Q"], R: [1e27, "R"], Y: [1e24, "Y"], Z: [1e21, "Z"], E: [1e18, "E"], P: [1e15, "P"], T: [1e12, "T"],
  G: [1e9, "G"], M: [1e6, "M"], k: [1e3, "k"], h: [1e2, "h"], da: [1e1, "da"], d: [1e-1, "d"], c: [1e-2, "c"],
  m: [1e-3, "m"], u: [1e-6, "µ"], "µ": [1e-6, "µ"], n: [1e-9, "n"], p: [1e-12, "p"], f: [1e-15, "f"],
  a: [1e-18, "a"], z: [1e-21, "z"], y: [1e-24, "y"], r: [1e-27, "r"], q: [1e-30, "q"],
};

type Sym = { dim: Dim; factor: number; label: string };

function lookup(sym: string): Sym {
  const own = Object.prototype.hasOwnProperty;
  if (own.call(UNITS, sym)) return UNITS[sym];
  for (const len of [2, 1]) {
    const pre = sym.slice(0, len), rest = sym.slice(len);
    if (rest && pre.length === len && own.call(PREFIXES, pre) && own.call(UNITS, rest) && UNITS[rest].prefixes) {
      const [f, lab] = PREFIXES[pre];
      const u = UNITS[rest];
      return { dim: u.dim, factor: f * u.factor, label: lab + u.label };
    }
  }
  throw new UnitError(`The unit "${sym}" is not one this tool knows.`);
}

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};
const sup = (p: number) => (p === 1 ? "" : String(p).split("").map((c) => SUP[c]).join(""));

type Term = { label: string; power: number };

function parseTerms(expr: string): { dim: Dim; factor: number; terms: Term[] } {
  const src = expr.trim();
  if (src === "") throw new UnitError("No unit was given.");
  let dim = DIMLESS, factor = 1;
  const terms: Term[] = [];
  const re = /([*/]?)\s*([^*/\s^]+)\s*(?:\^\s*(-?\d+(?:\.5)?|\(-?\d+\/3\)))?\s*/y;
  let pos = 0, inDenom = false, first = true;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m || (first ? m[1] !== "" : m[1] === "")) throw new UnitError(`The unit "${expr}" is not written in a form this tool understands.`);
    pos = re.lastIndex;
    first = false;
    if (m[1] === "/") inDenom = true;
    else if (m[1] === "*") inDenom = false;
    if (m[2] === "1" && m[3] === undefined) continue;
    const u = lookup(m[2]);
    const p = (m[3] === undefined ? 1 : m[3][0] === "(" ? Number(m[3].slice(1, -3)) / 3 : Number(m[3])) * (inDenom ? -1 : 1);
    dim = dimMul(dim, dimPow(u.dim, p));
    factor *= Math.pow(u.factor, p);
    terms.push({ label: u.label, power: p });
  }
  return { dim, factor, terms };
}

function labelOf(terms: Term[]): string {
  // A wave function is measured in one over the root of a length: half powers print as a root.
  const fmt = (t: Term) => { const p = Math.abs(t.power), k = Math.round(3 * p); if (!Number.isInteger(2 * p) && Math.abs(3 * p - k) < 1e-9) return `∛${k === 1 ? t.label : `(${t.label}${sup(k)})`}`; return Number.isInteger(p) ? t.label + sup(p) : `√${p === 0.5 ? t.label : `(${t.label}${sup(2 * p)})`}`; };
  const top = terms.filter((t) => t.power > 0).map(fmt);
  const bottom = terms.filter((t) => t.power < 0).map(fmt);
  const num = top.length ? top.join("·") : bottom.length ? "1" : "";
  if (!bottom.length) return num;
  return bottom.length === 1 ? `${num}/${bottom[0]}` : `${num}/(${bottom.join("·")})`;
}

export function parseUnit(expr: string): UnitInfo {
  if (/degC/.test(expr)) {
    if (expr.trim() !== "degC") throw new UnitError("Degrees Celsius cannot be combined with other units; use kelvin for that.");
    return { expr, dim: TEMP, factor: 1, offset: 273.15, label: "°C" };
  }
  const { dim, factor, terms } = parseTerms(expr);
  return { expr, dim, factor, offset: 0, label: labelOf(terms) };
}

export function toSI(value: number, unit: string): number {
  const u = parseUnit(unit);
  return value * u.factor + u.offset;
}

export function fromSI(valueSI: number, unit: string): number {
  const u = parseUnit(unit);
  return (valueSI - u.offset) / u.factor;
}

export function unitLabel(expr: string): string {
  return parseUnit(expr).label;
}
