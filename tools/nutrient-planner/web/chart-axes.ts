// Builds the rows of the bar charts from a day's reports, one report per standard (each counts the day its own
// way, as the planner does: for example vitamin A as retinol equivalents for the UK and EU, retinol activity
// equivalents for the US). Pure; no page access.
import { MET_SHARE } from "./solver.ts";
import type { Report, Row } from "./analysis.ts";
import type { BarKind, BarRow, Status } from "./bars.ts";

type Fmt = (v: number | undefined) => string;

/** A day measured against one standard. */
export type StandardDay = {
  id: string;
  label: string;                                       // "UK", "US", "EU"
  rep: Report;                                         // the day counted this standard's way, against its targets
  band?: { low: number; high: number };                // its recommended calorie range
  sources: Map<string, { min?: string; max?: string }>;  // the reference behind each target and limit
};

/** Letter and chemical name of each vitamin, as the food data defines it (pipeline/blend/definitions.csv); short names of the rest. */
export const NAMES: Record<string, [string, string]> = {
  vitaminA: ["A", "retinol + carotenoids"], vitaminD: ["D", "calciferols (D2 + D3)"], vitaminE: ["E", "alpha-tocopherol"],
  vitaminK: ["K", "phylloquinone (K1)"], vitaminC: ["C", "ascorbic acid (total)"], thiamin: ["B1", "thiamin"],
  riboflavin: ["B2", "riboflavin"], niacinNE: ["B3", "niacin equivalents"], pantothenic: ["B5", "pantothenic acid"], biotin: ["B7", "biotin"],
  vitaminB6: ["B6", "pyridoxine forms"], folate: ["B9", "folate"], vitaminB12: ["B12", "cobalamin"],
  retinol: ["", "Retinol (preformed vitamin A)"], choline: ["", "Choline"],
  energy: ["", "Energy"], fat: ["", "Fat"], satfat: ["", "Saturated fat"], carbohydrate: ["", "Carbohydrate"], sugars: ["", "Sugars"],
  fibre: ["", "Fibre"], protein: ["", "Protein"], salt: ["", "Salt"],
  metCys: ["", "Methionine + cysteine"], pheTyr: ["", "Phenylalanine + tyrosine"],
  la: ["", "Omega-6 linoleic acid"], ala: ["", "Omega-3 ALA"], epaDha: ["", "Omega-3 EPA + DHA"], dha: ["", "Omega-3 DHA"],
};

// The label's adult reference intakes, g a day (Regulation (EU) No 1169/2011, Annex XIII Part B), for nutrients no standard sets.
const ADULT_RI: Record<string, number> = { fat: 70, satfat: 20, carbohydrate: 260, sugars: 90, protein: 50, salt: 6 };

/** One standard's view of a nutrient. Salt and sodium are one nutrient: salt (g) = sodium (mg) × 2.5 ÷ 1,000, as on food labels. */
type View = { value: number; missing?: number; of?: number; min?: number; max?: number; unit: string; status: Row["status"]; key: string; sodium?: number };
function view(rep: Report, key: string): View | null {
  const r = rep.byKey.get(key);
  if (key === "salt") {
    const so = rep.byKey.get("sodium");
    if (r?.max === undefined && so?.max !== undefined) {
      return { value: (so.value * 2.5) / 1000, missing: so.missing, of: so.of, max: (so.max * 2.5) / 1000, unit: "g", status: so.status, key: "sodium", sodium: so.value };
    }
  }
  if (!r) return null;
  return { value: r.value, missing: r.missing, of: r.of, min: r.min && r.min > 0 ? r.min : undefined, max: r.max && r.max > 0 ? r.max : undefined, unit: r.unit, status: r.status, key };
}
const has = (v: View | null | undefined): v is View => !!v && (v.min !== undefined || v.max !== undefined);

/** The planner's own rule (analysis.ts): a minimum is met at 99.5%; a limit is passed above 100.1%; a lower bound settles neither "short" nor "within". */
function judge(v: View) {
  const out: { pMin?: number; min?: Status; pMax?: number; max?: Status } = {};
  if (v.min) { out.pMin = (v.value / v.min) * 100; out.min = v.value / v.min >= MET_SHARE ? "met" : v.missing ? "unk" : "bad"; }
  if (v.max) { out.pMax = (v.value / v.max) * 100; out.max = v.value > v.max * 1.001 ? "over" : v.missing ? "unk" : "met"; }
  return out;
}
const WORD_MIN: Record<string, string> = { met: "✓ met", bad: "↓ short", unk: "? can't confirm" };
const WORD_MAX: Record<string, string> = { met: "✓ within the limit", over: "▲ over the limit", unk: "? can't confirm" };

/** The rows for one chart. With `showOthers`, nutrients only another standard sets are included, measured against it. */
export function barRows(keys: string[], main: StandardDay, others: StandardDay[], opts: { showOthers: boolean; adult: boolean; fmt: Fmt; cite: (id: string) => string }): BarRow[] {
  const { fmt, cite } = opts;
  const all = [main, ...(opts.showOthers ? others : [])];
  const rows: BarRow[] = [];
  for (const key of keys) {
    const [code, name] = NAMES[key] ?? ["", main.rep.byKey.get(key)?.label ?? key];
    if (key === "energy") { const r = energyRow(main, all, fmt); if (r) rows.push(r); continue; }
    const mainRow = main.rep.byKey.get(key === "salt" && !main.rep.byKey.get("salt") ? "sodium" : key);
    if (!mainRow || mainRow.status === "unassessed") continue;
    const views = new Map(all.map((d) => [d.id, view(d.rep, key)]));
    const base = all.find((d) => has(views.get(d.id)!));
    if (!base) {
      const v = views.get(main.id);
      if (v && opts.adult && ADULT_RI[key] && v.status !== "na") {
        rows.push({ key, code, name, kind: "ref", pct: (v.value / ADULT_RI[key]) * 100, status: "ref", atLeast: !!v.missing, base: main.id, baseLabel: main.label, ownTarget: true, tags: [],
          detail: [`${v.missing ? "At least " : ""}${fmt(v.value)} g in the day. No standard here sets a target, so the bar is against the food label's adult reference intake of ${ADULT_RI[key]} g ${cite("eu-1169")}, for reference only.`] });
      }
      continue;
    }
    const v = views.get(base.id)! as View;
    const j = judge(v);
    const kind: BarKind = v.min !== undefined && v.max !== undefined ? "both" : v.min !== undefined ? "min" : "max";
    const ref = (v.min ?? v.max)!;
    const pct = (v.value / ref) * 100;
    const status: Status = v.status === "na" ? "na" : kind === "max" ? j.max! : j.max === "over" ? "over" : j.min!;
    const row: BarRow = { key, code, name, kind, pct, status, atLeast: !!v.missing, base: base.id, baseLabel: base.label, ownTarget: base.id === main.id, tags: [], detail: [] };
    if (kind === "both") row.limit = (v.max! / v.min!) * 100;
    if (opts.showOthers && status !== "na") {
      for (const d of all) {
        if (d.id === base.id) continue;
        const w = views.get(d.id);
        const b = w && (kind === "max" ? w.max : w.min);
        if (!w || !b || w.status === "na") continue;
        const own = (w.value / b) * 100;
        // Placed so that the bar reaches the tag exactly when that standard's target is reached, counting the day its way.
        const pos = own > 0 ? (pct / own) * 100 : w.unit === v.unit ? (b / ref) * 100 : NaN;
        if (Number.isFinite(pos) && Math.abs(pos - 100) >= 0.5) row.tags.push({ label: d.label, pos });
      }
    }
    row.detail = detailLines(key, all, views, fmt, cite);
    rows.push(row);
  }
  return rows;
}

function detailLines(key: string, all: StandardDay[], views: Map<string, View | null>, fmt: Fmt, cite: (id: string) => string) {
  const out: string[] = [];
  const first = views.get(all[0].id);
  if (first?.status === "na") out.push("No food in this day has data for it (NA, not zero).");
  for (const d of all) {
    const v = views.get(d.id);
    if (!has(v)) { out.push(`${d.label}: no target or limit.`); continue; }
    const j = judge(v), u = v.unit, src = d.sources.get(v.key) ?? {};
    const amount = `${v.missing ? "at least " : ""}${fmt(v.value)} ${u}${v.sodium !== undefined ? ` (sodium ${fmt(v.sodium)} mg × 2.5)` : ""}`;
    const parts: string[] = [];
    if (v.min) parts.push(`target at least ${fmt(v.min)} ${u}${src.min ? ` ${cite(src.min)}` : ""}: ${v.missing && j.min !== "met" ? "at least " : ""}${Math.round(j.pMin!)}% ${WORD_MIN[j.min!]}`);
    if (v.max) parts.push(`limit at most ${fmt(v.max)} ${u}${src.max ? ` ${cite(src.max)}` : ""}: ${v.missing ? "at least " : ""}${Math.round(j.pMax!)}% ${WORD_MAX[j.max!]}`);
    out.push(`${d.label}: ${amount}; ${parts.join("; ")}.`);
  }
  if (first?.missing) out.push(`${first.missing} of ${first.of} foods have no data for it, so the amounts are "at least".`);
  if (key === "vitaminA") out.push("The safety limit is set on retinol (preformed vitamin A) only, so it has its own row.");
  if (key === "retinol") out.push("This limit applies to retinol (preformed vitamin A) only; the vitamin A target counts every form.");
  if (key === "salt") out.push(`Salt = sodium × 2.5, as on food labels ${cite("eu-1169")}; standards that limit sodium are shown here as salt.`);
  return out;
}

function energyRow(main: StandardDay, all: StandardDay[], fmt: Fmt): BarRow | null {
  const days = all.filter((d) => d.band);
  const at = (d: StandardDay) => { const mid = (d.band!.low + d.band!.high) / 2; return { mid, pct: (d.rep.energy / mid) * 100, ok: d.rep.energy >= d.band!.low && d.rep.energy <= d.band!.high }; };
  if (!main.band) return null;
  const m = at(main);
  const row: BarRow = { key: "energy", name: "Energy", kind: "range", pct: m.pct, status: m.ok ? "met" : "bad", atLeast: false, base: main.id, baseLabel: main.label, ownTarget: true,
    lo: (main.band.low / m.mid) * 100, hi: (main.band.high / m.mid) * 100, tags: [], detail: [] };
  for (const d of days) {
    if (d.id === main.id) continue;
    const o = at(d);
    const pos = (m.pct / o.pct) * 100;
    if (Number.isFinite(pos) && Math.abs(pos - 100) >= 0.5) row.tags.push({ label: d.label, pos });
  }
  row.detail = days.map((d) => {
    const o = at(d), e = d.rep.energy;
    return `${d.label}: ${fmt(e)} kcal counted the ${d.label} way; recommended range ${fmt(d.band!.low)}–${fmt(d.band!.high)} kcal: ${o.ok ? "✓ within range" : e < d.band!.low ? "↓ below range" : "▲ above range"}.`;
  });
  return row;
}
