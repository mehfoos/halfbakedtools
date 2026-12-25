// Odds, chances and "1 in N": one chance written every way.
import { convertChance, fromDecimal, fromFractional, fromMoneyline, fromOddsAgainst, fromOddsFor, fromOneIn, type ConvertedChance } from "../calc.ts";
import { FIELDS } from "../fields.ts";
import { given, num, pct1 } from "../format.ts";
import type { Problems, State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

type From = "percent" | "onein" | "against" | "for" | "decimal" | "fractional" | "moneyline";
interface S { from: From; a: number; b: number }

const TOO_CLOSE = 1e-12;   // nearer to 0 or 100% than this and format.ts no longer writes the percentage out
const signed = (m: number, text: (x: number) => string) => `${m < 0 ? "−" : "+"}${text(Math.abs(m))}`;

/** A number that can be very close to 1 ("1 in 1.005"), with enough figures to show how far from 1 it is. */
export function nearOne(x: number): string {
  for (let sf = 3; sf < 15 && x < 2; sf++) if (Math.abs(Number(x.toPrecision(sf)) - x) <= 0.03 * Math.abs(x - 1)) return num(x, sf);
  return num(x);
}

/** x as a ratio of whole numbers with the second one `most` or less (2.75 is 11 and 4), or null when there is none. */
function ratio(x: number, most: number): [number, number] | null {
  for (let b = 1; b <= most; b++) {
    const a = Math.round(x * b);
    if (a >= 1 && Math.abs(x * b - a) <= Math.min(1e-4, 1e-9 * a)) return [a, b];
  }
  return null;
}
/** Odds in whole numbers where they exist, else against 1: "11 to 4", "7.13 to 1", or with "/" between them. */
const odds = (x: number, between: string) => (ratio(x, 100) ?? [x, 1]).map((n) => num(n)).join(between);
/** "1 in 5", or "2 in 3" where 1 in N has no whole N but a small ratio fits exactly. */
function inWords(p: number, oneIn: number): string {
  const r = ratio(p, 20);
  return r && r[0] > 1 ? `${r[0]} in ${r[1]}` : `1 in ${nearOne(oneIn)}`;
}

function chanceOf({ from, a, b }: S): number {
  switch (from) {
    case "percent": return a / 100;
    case "onein": return fromOneIn(a);
    case "against": return fromOddsAgainst(a, b);
    case "for": return fromOddsFor(a, b);
    case "decimal": return fromDecimal(a);
    case "fractional": return fromFractional(a, b);
    case "moneyline": return fromMoneyline(a);
  }
}

export interface ConvertValues extends ConvertedChance { p: number }
function compute(state: State): ConvertValues {
  const p = chanceOf(state as S);
  return { p, ...convertChance(p) };
}

function workingOf({ from, a, b }: S, v: ConvertValues): string {
  const [A, B, is] = [given(Math.abs(a)), given(b), pct1(v.p, false)];
  switch (from) {
    case "percent": return `${A}%: 100 ÷ ${A} = ${nearOne(v.oneIn)}, so 1 in ${nearOne(v.oneIn)}.`;
    case "onein": return `1 in ${A}: 1 ÷ ${A} = ${is}.`;
    case "against": return `${A} to ${B} against: ${B} ÷ (${A} + ${B}) = ${is}.`;
    case "for": return `${A} to ${B} in favour: ${A} ÷ (${A} + ${B}) = ${is}.`;
    case "decimal": return `Decimal odds of ${A}: 1 ÷ ${A} = ${is}.`;
    case "fractional": return `${A}/${B}: ${B} ÷ (${A} + ${B}) = ${is}.`;
    case "moneyline": return `${signed(a, given)}: ${a < 0 ? A : 100} ÷ (${A} + 100) = ${is}.`;
  }
}

function results(state: State): Answer {
  const s = state as S, v = compute(state);
  // The visitor's own form is shown as typed.
  const own = (from: From, typed: string, worked: string) => (s.from === from ? typed : worked);
  const rows: [From, string, string][] = [
    ["percent", "Percentage", own("percent", `${given(s.a)}%`, pct1(v.p, false))],
    ["onein", "1 in N", own("onein", `1 in ${given(s.a)}`, inWords(v.p, v.oneIn))],
    ["against", "Odds against", own("against", `${given(s.a)} to ${given(s.b)}`, v.p > 0.5 ? `${odds(v.oddsFor, " to ")} on` : odds(v.oddsAgainst, " to "))],
    ["for", "Odds in favour", own("for", `${given(s.a)} to ${given(s.b)}`, odds(v.oddsFor, " to "))],
    ["decimal", "Decimal betting odds", own("decimal", given(s.a), nearOne(v.decimal))],
    ["fractional", "Fractional betting odds", own("fractional", `${given(s.a)}/${given(s.b)}`, odds(v.fractional, "/"))],
    ["moneyline", "Moneyline", own("moneyline", signed(s.a, given), signed(v.moneyline, num))],
  ];
  const betting = s.from === "decimal" || s.from === "fractional" || s.from === "moneyline";
  return {
    lines: [], guess: null, working: [workingOf(s, v)],
    blocks: [
      { kind: "table", numeric: [1], head: ["Way of writing it", "This chance"], rows: rows.map(([, label, text]) => [label, text]), own: rows.findIndex(([from]) => from === s.from) },
      { kind: "p", text: "Odds compare the ways it doesn't happen with the ways it does. “4 to 1 against” is 1 chance in 5, not 1 in 4. “2 to 1 on” is the betting way to say 2 to 1 in favour." },
      ...(betting ? [{ kind: "p" as const, text: "Betting odds are prices. The chance shown is the one the price implies, which is not the same as the true chance: a bookmaker's prices for all the outcomes usually imply chances that add up to more than 100%." }] : []),
    ],
  };
}

/** What is wrong with the first number for the form chosen, or "". */
function wrong(s: S): string {
  const { from, a, b } = s, certain = "A chance of exactly 0% or 100% can't be written as odds.";
  if (typeof a !== "number" || Number.isNaN(a)) return "";   // fields.ts reports these
  if (from === "percent" && (a === 0 || a === 100)) return certain;
  if (from === "percent" && !(a > 0 && a < 100)) return "Enter a number above 0 and below 100.";
  if (from === "onein" && a === 1) return certain;
  if ((from === "onein" || from === "decimal") && !(a > 1)) return "Enter a number above 1.";
  if (from === "moneyline" && !(Math.abs(a) >= 100)) return "Enter +100 or more, or −100 or less.";
  if (!(a > 0) && from !== "moneyline") return "Enter a number above 0.";
  if ((from === "against" || from === "for" || from === "fractional") && !(b > 0)) return "";
  const p = chanceOf(s);
  return p > TOO_CLOSE && 1 - p > TOO_CLOSE ? "" : "That is too close to 0% or 100% to convert here.";
}

/** The example in each form's own name, for when the number left over from another form can't be used. */
const START: Record<From, number> = { percent: 20, onein: 5, against: 4, for: 4, decimal: 5, fractional: 4, moneyline: 400 };
const NAMES: Partial<Record<From, string>> = { percent: "Percentage", onein: "1 in how many", decimal: "Decimal betting odds", moneyline: "Moneyline odds" };
const SENTENCES: Record<From, string> = { percent: "{a} %", onein: "1 in {a}", against: "{a} to {b} against", for: "{a} to {b} in favour", decimal: "{a}", fractional: "{a} / {b}", moneyline: "{a}" };

const convert: Calculator<ConvertValues> = {
  id: "convert", fields: FIELDS.convert, compute, results,
  // Runs when the form is built, so after a change of form but never while a number is being typed.
  fix(state) { const s = state as S; if (wrong(s)) s.a = START[s.from]; },
  check(state): Problems { const a = wrong(state as S); return a ? { a } : {}; },
  form(state, kit) {
    const { from } = state as S, numbers = kit.sentence(SENTENCES[from]), name = NAMES[from];
    if (name) numbers.querySelector("input")!.setAttribute("aria-label", name);
    return [kit.choice("from", "select"), numbers];
  },
};
export default convert;
