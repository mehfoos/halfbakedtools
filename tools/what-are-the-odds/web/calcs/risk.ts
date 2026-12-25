// Relative and absolute risk: what "doubles the risk" means in numbers of people.
import { binomMean, compareRisks, convertChance, fromOddsAgainst, riskChange, riskFromOddsRatio, type RiskComparison } from "../calc.ts";
import { roundUp } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, pct, pct1, pctApart, plural, whole } from "../format.ts";
import { frac, rangeOf, type Chance, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import { nearOne } from "./convert.ts";
import type { Answer, Calculator, UnsureReport } from "./types.ts";

interface S { name: string; r0: Chance; how: "times" | "percent" | "both" | "or"; times: number; pc: number; dir: "up" | "down"; r1: Chance; or: number }

export interface RiskValues extends Partial<RiskComparison> {
  r0: number; r1: number; difference: number; relative?: number;
  /** The new risk would pass 100% at the best guess. When only part of the range would, `unsure` says so. */
  above: boolean;
  /** People to count out of, and how many of them without the change, with it, and the gap. */
  people?: { N: number; without: number; with: number; gap: number };
  odds?: { before: number; after: number };
  unsure?: UnsureReport;
}

/** What the starting risk is multiplied by, for the two modes that say so. */
const timesOf = (s: S) => (s.how === "times" ? s.times : 1 + (s.dir === "up" ? s.pc : -s.pc) / 100);
/** The new risk and the change, for one value of the starting risk. */
function change(s: S, r0: number): { risk: number; difference: number; numberFor1: number } {
  if (s.how === "times" || s.how === "percent") return riskChange(r0, timesOf(s));
  const risk = s.how === "both" ? frac(s.r1) : riskFromOddsRatio(r0, s.or);
  return { risk, ...compareRisks(r0, risk) };
}
const finite = (x: number) => (Number.isFinite(x) ? x : undefined);

const NOT_SURE = "Because you're not sure of one number, it could be anywhere from";
const PART_ABOVE = "Part of your range would take the risk above 100%, which can't be. Check the range or the change.";
const SIZES = [1e2, 1e3, 1e4, 1e5, 1e6, 1e7];
const points = (d: number) => `${d < 0 ? "−" : d > 0 ? "+" : ""}${plural(num(100 * Math.abs(d)), "percentage point", "percentage points")}`;

function compute(state: State): RiskValues {
  const s = state as S, r0 = frac(s.r0), { risk, difference, numberFor1 } = change(s, r0), r1 = Math.min(1, risk);
  const passes = (r: number) => change(s, r).risk > 1 + 1e-12, above = passes(r0);
  const out: RiskValues = { r0, r1, difference, above };
  if (above) return out;
  const c = compareRisks(r0, r1);
  if (difference !== 0) {
    Object.assign(out, { times: finite(c.times), relative: finite(c.relative), numberFor1 });
    // Neither 0 nor 100% has odds to compare.
    if (r0 > 0 && r0 < 1 && r1 > 0 && r1 < 1) out.oddsRatio = c.oddsRatio;
    // The smallest round number of people with at least one case of difference; ten or a hundred times that if it makes every count whole.
    const gap = Math.abs(difference), least = SIZES.find((n) => binomMean(n, gap) >= 1 - 1e-9) ?? 1e7;
    const N = [least, 10 * least, 100 * least].find((n) => [r0, r1, gap].every((x) => isWhole(binomMean(n, x)))) ?? least;
    out.people = { N, without: binomMean(N, r0), with: binomMean(N, r1), gap: binomMean(N, gap) };
  }
  if (s.how === "or") out.odds = { before: convertChance(r0).oddsFor, after: convertChance(r1).oddsFor };
  // An odds ratio moves a risk furthest where the risk is 1 / (1 + the ratio's square root), so the change turns round there.
  const best = unsureInput(FIELDS.risk.r0.label!, s.r0), turn = s.how === "or" ? fromOddsAgainst(Math.sqrt(s.or), 1) : undefined;
  if (best && rangeOf(s.r0).some(passes)) out.unsure = { inputs: 1, lo: "", hi: "", bars: [], max: 1, sentence: PART_ABOVE };
  else if (best) {
    const risks = unsureReport([best], ([r]) => change(s, r).risk, (x) => chance(x), 1), gaps = unsureReport([{ ...best, turn }], ([r]) => change(s, r).difference, points);
    if (risks && gaps) out.unsure = { ...risks, sentence: `${NOT_SURE} ${risks.lo} to ${risks.hi} with the change. The absolute change could be anywhere from ${gaps.lo} to ${gaps.hi}.` };
    else if (gaps) out.unsure = { ...gaps, sentence: `${NOT_SURE} ${gaps.lo} to ${gaps.hi} in absolute terms.` };
    else out.unsure = risks;
  }
  return out;
}

/** "About every so many people": two figures, or a whole number from 100 up. The first rounding drops the computer's own last digits, so that 1.25 is 1.3. */
function roughly(x: number): string { const n = Number(x.toPrecision(12)); return n >= 100 ? whole(n) : num(n, 2); }

const isWhole = (x: number) => Math.abs(x - Math.round(x)) < 1e-6;
/** The counts of people: whole numbers, with "about" before one that had to be rounded. A count below one keeps its decimals, since "about 0" would hide it. */
function counts(xs: number[]): string[] {
  return xs.map((x) => (isWhole(x) ? whole(Math.round(x)) : x < 1 ? num(x) : `about ${whole(Math.round(x))}`));
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), { r0, r1, difference: d } = v;
  if (v.above) return { none: "That would take the risk above 100%. Check the starting risk or the change.", lines: [], blocks: [], working: [], guess: null };
  const same = d !== 0 && pct(r0) === pct(r1), show = (x: number, other: number) => (same ? pctApart(x, other) : chance(x));
  const same1 = d !== 0 && pct1(r0) === pct1(r1), show1 = (x: number, other: number) => (same1 ? pctApart(x, other) : pct1(x));
  const [R0, R1] = [show(r0, r1), show(r1, r0)], up = d > 0, extra = up ? "extra" : "fewer", lines: string[] = [], working: string[] = [];
  if (!v.people) lines.push("The risk doesn't change.");
  else {
    const { N, without, with: after, gap } = v.people, [a, b, c] = counts([without, after, gap]), every = roughly(v.numberFor1!);
    lines.push(`Out of ${whole(N)} people: ${a} without the change, ${b} with it. That is ${c} ${up ? "more" : "fewer"} in every ${whole(N)}.`,
      `Put another way: one ${extra} case for about every ${plural(every, "person", "people")}.`,
      `${v.times !== undefined ? `In relative terms: ${nearOne(v.times)} times the risk (${up ? "+" : "−"}${num(100 * Math.abs(v.relative!))}%). ` : ""}In absolute terms: ${points(d)}.`);
    if (s.how === "or") lines.push(...(v.times !== undefined ? [`An odds ratio of ${given(s.or)} here means ${nearOne(v.times)} times the risk. The two are close only when the risk is small.`] : []));
    else if (v.oddsRatio !== undefined) lines.push(`As an odds ratio this change would be ${nearOne(v.oddsRatio)}.`);
  }
  if (s.how === "times" || s.how === "percent") working.push(`New risk = starting risk × ${given(timesOf(s))} = ${show1(r1, r0)}.`);
  if (v.odds) {
    const [before, after] = [num(v.odds.before, 4), num(v.odds.after, 4)];
    working.push(`Starting odds = ${pct1(r0)} ÷ (100% − ${pct1(r0)}) = ${before}. New odds = ${before} × ${given(s.or)} = ${after}. New risk = ${after} ÷ (1 + ${after}) = ${show1(r1, r0)}.`);
  }
  working.push(`Absolute change = ${show1(r1, r0)} − ${show1(r0, r1)} = ${points(d)}.`);
  if (v.people) working.push(`People for one ${extra} case = 1 ÷ ${num(Math.abs(d), 4)} = ${num(v.numberFor1!)}.`);
  return {
    say: `Risk of ${s.name.trim() || "the condition"}`, big: `${R0} becomes ${R1}`, lines, unsure: v.unsure, working, guess: null,
    blocks: [{ kind: "bars", max: roundUp(Math.max(r0, r1)), axis: "pct", rows: [{ label: "Without", text: R0, to: r0 }, { label: "With", text: R1, to: r1 }] }],
  };
}

const risk: Calculator<RiskValues> = {
  id: "risk", fields: FIELDS.risk, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.how === "percent" && s.dir === "down" && s.pc > 100) out.pc = "Enter a number from 0 to 100.";
    if (s.how === "or" && [frac(s.r0), ...rangeOf(s.r0)].includes(1)) out.r0 = "A risk of 100% can't be written as odds.";
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.chance("r0"), kit.choice("how", "select"),
      ...(s.how === "percent" ? [kit.number("pc"), kit.choice("dir")] : [s.how === "both" ? kit.chance("r1") : kit.number(s.how)]),
    ];
  },
};
export default risk;
