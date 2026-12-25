// Several different chances: all of them, at least one, none, or a number of them.
import { complement, expected, likeliestIn, several as combine, type Several } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, pct, pct1, whole } from "../format.ts";
import { frac, typed, type Chance, type Problems, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import type { Answer, Block, Calculator, UnsureReport } from "./types.ts";

interface Item { name: string; p: Chance }
interface S { items: Item[]; ask: "all" | "any" | "none" | "number"; k: number; which: "exactly" | "least" | "most" }

const text = calculatorText("several");
const WHICH = { exactly: "exactly", least: "at least", most: "at most" };

export interface SeveralValues extends Several {
  value: number;
  /** Whether a value of 0 or 100% is really that, not one too close to it for the computer to tell apart. */
  exact: boolean;
  /** The limits for this question whatever the link between the items; not for "a number of them". */
  limits?: [number, number];
  unsure?: UnsureReport;
}

/** The counts asked for, both ends included. */
function asked(s: S): [number, number] {
  const m = s.items.length;
  if (s.ask !== "number") return s.ask === "all" ? [m, m] : s.ask === "any" ? [1, m] : [0, 0];
  return s.which === "exactly" ? [s.k, s.k] : s.which === "least" ? [s.k, m] : [0, s.k];
}
/** 1 or 0 when every count that can happen, or none that can, is one asked for; null when it is open. */
function settled(ps: number[], [lo, hi]: [number, number]): 0 | 1 | null {
  const from = ps.filter((p) => p === 1).length, to = ps.filter((p) => p > 0).length;
  return lo <= from && to <= hi ? 1 : to < lo || hi < from ? 0 : null;
}
function answer(s: S, v: Several): number {
  if (s.ask !== "number") return v[s.ask];
  // Adding up the counts asked for is the average of 1 for those and 0 for the rest.
  const [lo, hi] = asked(s);
  return expected(v.dist.map((p, j) => [j >= lo && j <= hi ? 1 : 0, p])).mean;
}
/** Adding up chances can leave a limit a hair away from 0 or 1 when it is exactly that. */
const tidy = (x: number) => (Math.abs(x) < 1e-12 ? 0 : Math.abs(x - 1) < 1e-12 ? 1 : x);
const nameOf = (x: Item, i: number) => x.name.trim() || `Item ${i + 1}`;

function compute(state: State): SeveralValues {
  const s = state as S, ps = s.items.map((x) => frac(x.p)), v = combine(ps), sure = settled(ps, asked(s));
  const out: SeveralValues = { ...v, value: sure ?? answer(s, v), exact: sure !== null };
  const allLo = tidy(v.allLo), anyHi = tidy(v.anyHi), certain = new Set<number>();
  if (s.ask !== "number") out.limits = s.ask === "all" ? [allLo, v.allHi] : s.ask === "any" ? [v.anyLo, anyHi] : [complement(anyHi), complement(v.anyLo)];
  // "Exactly" can rise and then fall as a chance grows, with no simple turning point: no range is worked out for it.
  if (s.ask === "number" && s.which === "exactly") return out;
  const rises = !(s.ask === "none" || (s.ask === "number" && s.which === "most"));
  const unsure = s.items.flatMap((x, i) => { const input = unsureInput(nameOf(x, i), x.p, { rises }); return input ? [{ input, i }] : []; });
  out.unsure = unsureReport(unsure.map((u) => u.input), (values) => {
    const at = [...ps]; unsure.forEach((u, j) => { at[u.i] = values[j]; });
    const fixed = settled(at, asked(s)); if (fixed !== null) certain.add(fixed);
    return fixed ?? answer(s, combine(at));
  }, (x) => chance(x, certain.has(x)), 1);
  return out;
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), m = whole(s.items.length), k = whole(s.k), limits = v.limits?.map((x) => chance(x)), mean = num(v.mean), unsure = s.items.some((x) => x.p.unsure), ps = s.items.map((x) => frac(x.p));
  const line = s.ask === "all" ? `Chance that all ${m} happen.` : s.ask === "any" ? `Chance that at least one of the ${m} happens.` : s.ask === "none" ? `Chance that none of the ${m} happens.`
    : `Chance that ${WHICH[s.which]} ${k} of the ${m} ${s.k === 1 ? "happens" : "happen"}.`;
  const [from, to] = asked(s), times = (list: string[]) => list.join(" × ");
  const factors = s.items.map((x) => (x.p.unit === "%" ? typed(x.p) : pct1(frac(x.p)))), value = pct1(v.value, v.exact);
  const none = pct1(v.none, settled(ps, [0, 0]) !== null);
  const blocks: Block[] = [distribution({ pmf: (j) => v.dist[j] ?? 0, likeliest: likeliestIn(v.dist), max: s.items.length, ask: [from, to], xLabel: "how many happen", exact: (j) => settled(ps, [j, j]) !== null })];
  return {
    big: chance(v.value, v.exact), unsure: v.unsure, blocks,
    lines: [line,
      // When the limits are the same the link makes no difference, so there is no range to give.
      ...(!limits ? ["This figure needs the items to be independent."] : limits[0] === limits[1] ? [] : [`If they aren't independent, it could be anywhere from ${limits[0]} to ${limits[1]}${unsure ? " (using your best guesses)" : ""}.`]),
      `On average ${mean} of the ${m} ${mean === "1" ? "happens" : "happen"}.`,
      ...(unsure && s.ask === "number" && s.which === "exactly" ? ["A range isn't worked out for “exactly”. Choose “at least” or “at most” to see one."] : [])],
    working: [
      ...(s.ask === "all" ? [`Multiply the chances: ${times(factors)} = ${value}.`]
        : s.ask === "number" ? ["The calculator adds the items one at a time, keeping the chance of each possible count so far."]
        : [`The chance that none happens is the chances of each not happening, multiplied: ${times(s.items.map((x) => pct1(complement(frac(x.p)))))} = ${none}.`,
          ...(s.ask === "any" ? [`At least one is everything else: 100% − ${none} = ${value}.`] : [])]),
      { kind: "p", text: `Multiplying is only right for independent items. Whatever the link between them, “all happen” can't be more likely than the least likely item (${pct(v.allHi)}), and “at least one” can't be less likely than the most likely item (${pct(v.anyLo)}).` },
    ],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps[s.ask === "none" ? "any" : s.ask], lead: line },
  };
}

const several: Calculator<SeveralValues> = {
  id: "several", fields: FIELDS.several, compute, results,
  check(state): Problems {
    const s = state as S;
    return s.ask === "number" && s.k > s.items.length ? { k: `This can't be more than the number of items, ${given(s.items.length)}.` } : {};
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.list("items", { item: (p) => [kit.text(`${p}.name`), kit.chance(`${p}.p`)], add: "Add another", remove: "Remove", focus: "name" }),
      kit.choice("ask"), ...(s.ask === "number" ? [kit.number("k"), kit.choice("which")] : []),
    ];
  },
};
export default several;
