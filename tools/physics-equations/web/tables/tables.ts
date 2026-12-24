// The property tables: their shape, the values in them, and the look-up. Pure functions; the pages and the dialog use them.
// The data is data/tables/*.json, built from the sources by pipeline/build_tables.py and never edited by hand.
import { labelOfUnit, toSIValue, fromSIValue, unitKey } from "../model.ts";
import { esc } from "../format.ts";
import type { Quantity } from "../records/types.ts";
import { PROPERTIES } from "./properties.ts";
import type { Body } from "./uses.ts";

export type Column = { p: string; u: string; n?: string }; // property, unit, and a name of its own where the property appears twice
export type Row = {
  k: string; // the material: rows with the same key, in any table, are the same material. A few rows have two keys ("steel iron")
  l: string; // its name
  g?: string; // group in the source
  c?: string; // condition, such as "20 °C"
  s?: "s" | "l" | "g"; // solid, liquid or gas, where known
  v: (string | null)[]; // one value per column; null: the source gives none
  u?: string[]; // units of this row, where they differ from the column's
  f?: Record<string, string>; // column number: why this printed value is not offered to the calculators
};
export type Sheet = { id: string; ref: string; where: string; title: string; first: string; cond?: string; cols: Column[]; rows: Row[]; notes?: string[] };
export type Table = { id: string; title: string; plain: string; sheets: Sheet[] };
export type TableInfo = { id: string; title: string; plain: string; rows: number; props: string[] };

// ---------- values ----------

/** "2.70e3" one number, "0.5..0.7" a range, with < > or ~ in front where the source prints it. */
export type Value = { mark: "" | "<" | ">" | "~"; lo: string; hi?: string };
export function readValue(s: string): Value {
  const m = /^([<>~]?)(-?\d[\d.]*?(?:e-?\d+)?)(?:\.\.(-?\d[\d.]*(?:e-?\d+)?))?$/.exec(s);
  if (!m) throw new Error(`"${s}" is not a value of a table`);
  return { mark: m[1] as Value["mark"], lo: m[2], ...(m[3] ? { hi: m[3] } : {}) };
}

const SUP = (n: string): string => n.replace(/[-\d]/g, (c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]));
/** One number with the digits the source prints: 0.001002 and 8.92e3 as 1.002 × 10⁻³ and 8920. */
export function digits(s: string): string {
  let [m, e] = s.split("e");
  if (e === undefined) {
    const small = /^(-?)0\.00(0*)([1-9])(\d*)$/.exec(m); // below 0.01, as a power of ten
    if (small) { e = String(-3 - small[2].length); m = small[1] + small[3] + (small[4] ? "." + small[4] : ""); }
  }
  const [whole, part] = m.replace("-", "").split(".");
  const spaced = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, "\u202f") : whole;
  const sign = m.startsWith("-") ? "\u2212" : "";
  return sign + spaced + (part ? "." + part : "") + (e === undefined ? "" : ` × 10${SUP(e)}`);
}
export function valueText(s: string): string {
  const v = readValue(s);
  return (v.mark === "~" ? "about " : v.mark ? `${v.mark} ` : "") + digits(v.lo) + (v.hi ? ` to ${digits(v.hi)}` : "");
}
export const unitText = (u: string): string => labelOfUnit(u);
export const withUnitText = (s: string, u: string): string => { const l = unitText(u); return digits(s) + (l ? (l === "°" ? "" : " ") + l : ""); };

/** Names carry ^{…} and _{…} for raised and lowered letters. */
export const nameHtml = (s: string): string => esc(s).replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>");
export const nameText = (s: string): string => s.replace(/[\^_]\{([^}]*)\}/g, "$1");
/** For searching: small letters without accents, marks and raised or lowered positions. */
export const plain = (s: string): string => nameText(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const unitOf = (s: Sheet, r: Row, col: number): string => r.u?.[col] ?? s.cols[col].u;
export const columnName = (c: Column): string => (c.n ? `${PROPERTIES[c.p].name}, ${c.n}` : PROPERTIES[c.p].name);
/** The conditions a value holds under, as one phrase: the row's own, else the table's. A group such as "Liquids at 20 °C" is one too. */
export function conditionOf(s: Sheet, r: Row): string {
  const group = r.g && /\d/.test(r.g) && !r.c ? r.g : "";
  const own = r.c && !r.l.includes(r.c) ? r.c : "";
  return [own || (r.c ? "" : group || s.cond || "")].filter(Boolean).join(", ");
}

// ---------- the look-up ----------

export type Wanted = { props: string[]; states: string };
/** "specific-heat|specific-heat-cp" or "density:lg", as uses.ts writes it. */
export function wanted(use: string): Wanted {
  const [props, states = ""] = use.split(":");
  return { props: props.split("|"), states };
}
export const isShape = (use: string): boolean => use.startsWith("shape:");

export type Found = { sheet: Sheet; row: Row; col: number };
/** Every row that has a value for the property, table by table. Values that the tables set aside are left out. */
export function find(sheets: Sheet[], use: string): Found[] {
  const w = wanted(use), out: Found[] = [];
  for (const sheet of sheets) for (const p of w.props) {
    sheet.cols.forEach((c, col) => {
      if (c.p !== p || (c.p === sheet.cols[col - 1]?.p && !c.n)) return; // the same property in a second unit
      for (const row of sheet.rows) if (row.v[col] !== null && !row.f?.[col] && (!w.states || !row.s || w.states.includes(row.s))) out.push({ sheet, row, col });
    });
  }
  return out;
}

const keys = (r: Row): string[] => r.k.split(" ");
const same = (a: Row, b: Row): boolean => a.k !== "" && keys(a).some((k) => keys(b).includes(k));
const degrees = (f: Found): number => { const m = /(-?\d+(?:\.\d+)?) (°C|K)/.exec(`${f.row.c ?? ""} ${f.row.g ?? ""} ${f.sheet.cond ?? ""}`.replace(/[−–]/g, "-")); return m ? Number(m[1]) - (m[2] === "K" ? 273.15 : 0) : NaN; };

/** The value that goes with `chosen` for another symbol of the same body: the same row, else the same material at the nearest temperature. */
export function partner(sheets: Sheet[], chosen: Found, use: string): Found | undefined {
  const all = find(sheets, use).filter((f) => same(f.row, chosen.row) && readValue(f.row.v[f.col]!).hi === undefined && !/[<>]/.test(f.row.v[f.col]!));
  const at = degrees(chosen);
  const rank = (f: Found): number[] => [f.row === chosen.row ? 0 : 1, f.sheet === chosen.sheet ? 0 : 1, Number.isNaN(at) || Number.isNaN(degrees(f)) ? 0 : Math.abs(degrees(f) - at)];
  return all.map((f, i) => ({ f, r: [...rank(f), i] })).sort((a, b) => a.r.map((x, i) => x - b.r[i]).find((x) => x !== 0) ?? 0)[0]?.f;
}

export type Fill = { symbol: string; value: string; unit: string; from: Found };
/** The value in a unit that the calculator offers for this quantity: the table's own where it can, else the SI unit. */
export function fit(value: string, unit: string, q: Quantity): { value: string; unit: string } {
  if (q.units.some((u) => unitKey(u) === unit)) return { value, unit };
  const x = Number(fromSIValue(toSIValue(Number(value), unit), q.si).toPrecision(12));
  return { value: x !== 0 && (Math.abs(x) >= 1e6 || Math.abs(x) < 1e-4) ? x.toExponential().replace("e+", "e") : String(x), unit: q.si };
}
/** Everything one choice fills in: the symbol asked for, then the others of its body that are inputs and have a value. */
export function fills(sheets: Sheet[], body: Body, symbol: string, chosen: Found, value: string, quantities: Record<string, Quantity>, inputs: string[]): Fill[] {
  const out: Fill[] = [{ symbol, ...fit(value, unitOf(chosen.sheet, chosen.row, chosen.col), quantities[symbol]), from: chosen }];
  for (const [s, use] of Object.entries(body)) {
    if (s === symbol || !inputs.includes(s) || isShape(use)) continue;
    const p = partner(sheets, chosen, use);
    if (p) out.push({ symbol: s, ...fit(readValue(p.row.v[p.col]!).lo, unitOf(p.sheet, p.row, p.col), quantities[s]), from: p });
  }
  return out;
}
/** The words typed must each start a word of the name, its group or its condition. */
export function matches(f: { sheet: Sheet; row: Row }, words: string): boolean {
  const hay = ` ${plain([f.row.l, f.row.g ?? "", f.row.c ?? "", f.row.k.replace(/-/g, " ")].join(" "))}`;
  return plain(words).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
