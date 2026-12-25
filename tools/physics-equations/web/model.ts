// Glue between the records and the engine: which equation the calculator uses, dimensions of symbols,
// unit conversion including the few units the unit parser does not know, and the order from fundamentals outward.
import type { Entry, Quantity, Constant, UnitChoice } from "./records.ts";
import type { Dim, Equation } from "./types.ts";
import { parseEquation, parseExpr, substitute } from "./expr.ts";
import { parseUnit, toSI, fromSI, unitLabel } from "./units.ts";
import { formatNumber } from "./print.ts";
import { DIMLESS } from "./dim.ts";
import { STANDINGS, standingHtml } from "./standing.ts";
import type { StandingId } from "./standing.ts";

const C_LIGHT = 299792458;
const VELOCITY: Dim = [1, 0, -1, 0, 0, 0, 0];

/** Whether x, in SI units, gives the answer a source prints, to as many figures as it prints. Compared in the source's own unit. */
export const matchesPrinted = (x: number, [value, unit]: [number, string], sig: number): boolean =>
  formatNumber(fromSIValue(x, unit), sig) === formatNumber(value, sig);

/** Units the unit parser does not hold: fractions of a constant, and a few names. A quantity offers them as
 *  { label, factor, note } with the label used here. */
const SPECIAL: Record<string, { factor: number; dim: Dim; label: string }> = {
  c: { factor: C_LIGHT, dim: VELOCITY, label: "c" },
  "°C": { factor: 1, dim: [0, 0, 0, 0, 1, 0, 0], label: "°C" }, // a difference of temperature
  e: { factor: 1.602176634e-19, dim: [0, 0, 1, 1, 0, 0, 0], label: "e" },
  "G (gauss)": { factor: 1e-4, dim: [0, 1, -2, -1, 0, 0, 0], label: "G" },
  "MeV/c²": { factor: 1.602176634e-13 / C_LIGHT ** 2, dim: [0, 1, 0, 0, 0, 0, 0], label: "MeV/c²" },
  "GeV/c": { factor: 1.602176634e-10 / C_LIGHT, dim: [1, 1, -1, 0, 0, 0, 0], label: "GeV/c" },
  "MeV/c": { factor: 1.602176634e-13 / C_LIGHT, dim: [1, 1, -1, 0, 0, 0, 0], label: "MeV/c" },
  Ci: { factor: 3.7e10, dim: [0, 0, -1, 0, 0, 0, 0], label: "Ci" },
};

export const unitDim = (u: string): Dim => (u === "" ? DIMLESS : SPECIAL[u] ? SPECIAL[u].dim : parseUnit(u).dim);
export const toSIValue = (v: number, u: string): number => (u === "" ? v : SPECIAL[u] ? v * SPECIAL[u].factor : toSI(v, u));
export const fromSIValue = (v: number, u: string): number => (u === "" ? v : SPECIAL[u] ? v / SPECIAL[u].factor : fromSI(v, u));
export const labelOfUnit = (u: string): string => (u === "" ? "" : SPECIAL[u] ? SPECIAL[u].label : unitLabel(u));
export const unitKey = (u: UnitChoice): string => (typeof u === "string" ? u : u.label);

/** The equation the calculator shows and rearranges: the scalar form if one is given, with symbols that
 *  another entry defines written out. */
export function calcEquation(e: Entry, all: Record<string, Entry>): Equation {
  let eq = parseEquation(e.calc?.formula ?? e.formula);
  for (const [name, x] of Object.entries(e.expand ?? {})) {
    let def = parseEquation(all[x.entry].formula).rhs;
    for (const [a, b] of Object.entries(x.rename)) def = substitute(def, a, parseExpr(b));
    eq = { lhs: substitute(eq.lhs, name, def), rhs: substitute(eq.rhs, name, def) };
  }
  return eq;
}

/** The equation used for the arithmetic: an equal form that keeps precision, where the record gives one. */
export const arithmeticEquation = (e: Entry, all: Record<string, Entry>): Equation =>
  e.stable ? parseEquation(e.stable) : calcEquation(e, all);

export function symbolDims(e: Entry, Q: Record<string, Quantity>, C: Record<string, Constant>): Record<string, Dim> {
  const dims: Record<string, Dim> = {};
  for (const [name, u] of Object.entries(e.symbols)) dims[name] = unitDim(Q[u.q].si);
  for (const c of e.constants) dims[c] = unitDim(C[c].unit);
  return dims;
}

/** What an entry rests on: the entries its source derives it from and, for an approximation, its general form (first). */
export const parentsOf = (e: Entry): string[] => [...(e.approxOf ? [e.approxOf.id] : []), ...e.from.map((f) => f.id).filter((id) => id !== e.approxOf?.id)];

/** Entries that rest directly on this one. */
export const childrenOf = (id: string, list: Entry[]): Entry[] => list.filter((e) => parentsOf(e).includes(id));

/** Approximations of this entry, if it is a general form. */
export const approximationsOf = (id: string, list: Entry[]): Entry[] => list.filter((e) => e.approxOf?.id === id);

/** Number of steps from a starting point (an entry that rests on nothing in the set). Throws on a loop. */
export function depthOf(id: string, all: Record<string, Entry>, seen: string[] = []): number {
  if (seen.includes(id)) throw new Error(`Loop in the links: ${[...seen, id].join(" -> ")}`);
  const ps = parentsOf(all[id]);
  return ps.length === 0 ? 0 : 1 + Math.max(...ps.map((p) => depthOf(p, all, [...seen, id])));
}

export type Tag = { id: "approximation" | "general" | "definition" | "law" | "derived"; label: string };
/** The one-word kind shown on cards: how an entry stands to its other versions if it has any, otherwise its own kind. */
export function tagOf(e: Entry, list: Entry[]): Tag {
  if (e.approxOf) return { id: "approximation", label: "Approximation" };
  if (approximationsOf(e.id, list).length) return { id: "general", label: "General form" };
  return { id: e.kind, label: { definition: "Definition", law: e.empirical ? "Empirical law" : "Law", derived: "Derived" }[e.kind] };
}

/** The tags on cards and page heads: the kind, "Empirical law" where the kind does not say so already, "Statement", and how it stands in the set. */
export const tagsHtml = (t: Tag, empirical: boolean, statement: boolean, standing: StandingId): string =>
  `<span class="tag pe-tag-${t.id}">${t.label}</span>` + (empirical && t.id !== "law" ? ` <span class="tag pe-tag-law">Empirical law</span>` : "") + (statement ? ` <span class="tag pe-tag-plain">Statement</span>` : "") + ` ${standingHtml(standing, empirical && standing === "measured" ? STANDINGS.measured.name : t.label)}`;

const STEP_NAMES = ["Starting points", "One step on", "Two steps on", "Three steps on", "Four steps on", "Five steps on"];
export const stepName = (i: number): string => STEP_NAMES[i] ?? `${i} steps on`;
