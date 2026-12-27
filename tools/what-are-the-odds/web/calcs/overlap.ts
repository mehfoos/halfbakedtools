// Two things that overlap: the chance of either, of both, and of one when the other happens.
import { bothFromGiven, leastBoth, overlap as combine, overlapCounts, sameChance, type Overlap } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, pct, pct1, pctBeside, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type Problems, type State } from "../state.ts";
import type { Answer, Calculator, Cell } from "./types.ts";

interface S { nameA: string; nameB: string; how: "both" | "given" | "indep" | "counts"; pA: Chance; pB: Chance; pBoth: Chance; pBA: Chance; nBoth: number; nA: number; nB: number; nNone: number }

const text = calculatorText("overlap");

export interface OverlapValues { pA: number; pB: number; pBoth: number; o: Partial<Overlap>; total?: number; timesA?: number; timesB?: number }

/** The three chances everything follows from. */
function inputs(s: S): Omit<OverlapValues, "o"> {
  if (s.how === "counts") return overlapCounts(s.nBoth, s.nA, s.nB, s.nNone);
  const pA = frac(s.pA), pB = frac(s.pB);
  return { pA, pB, pBoth: s.how === "both" ? frac(s.pBoth) : bothFromGiven(pA, s.how === "given" ? frac(s.pBA) : pB) };
}
function compute(state: State): OverlapValues {
  const v = inputs(state as S), o: Partial<Overlap> = combine(v.pA, v.pB, v.pBoth);
  // A chance "when it happens" of something that never happens is left out.
  for (const k of Object.keys(o) as (keyof Overlap)[]) if (Number.isNaN(o[k])) delete o[k];
  return { ...v, o };
}
/** A chance as typed, or worked out when it was typed as "1 in so many". */
const share = (c: Chance) => (c.unit === "%" ? typed(c) : pct1(frac(c)));

function results(state: State): Answer {
  const s = state as S, v = compute(state), { pA, pB, pBoth } = v, o = v.o as Overlap, counts = s.how === "counts";
  const A = `“${s.nameA.trim() || "The first thing"}”`, B = `“${s.nameB.trim() || "The second thing"}”`;
  // A chance of 100% is only really that when nothing is left over; otherwise it is too close for the computer to tell.
  const sure = { either: o.neither === 0 || o.either === 0, neither: o.neither === 0 || o.either === 0, bGivenA: pBoth === 0 || o.onlyA === 0, bGivenNotA: o.onlyB === 0 || o.neither === 0 };
  const apart = s.how === "indep" || sameChance(pBoth, o.ifIndependent), open = pA > 0 && pA < 1, both = pct(pBoth);
  const beside = (p: number, other: number, exact: boolean) => (apart ? pct(p, exact) : pctBeside(p, other, exact));
  const [a, b] = counts ? [pct1(pA), pct1(pB)] : [share(s.pA), share(s.pB)], c = s.how === "both" ? share(s.pBoth) : pct1(pBoth);
  const alone = `both would then happen ${pctBeside(o.ifIndependent, pBoth)} of the time, not ${pctBeside(pBoth, o.ifIndependent)}.`;
  // The same tally as two groups: the times the first thing happened, and the times it didn't.
  const tally = counts && s.nBoth + s.nA > 0 && s.nB + s.nNone > 0 ? ` To see how sure the difference is, put ${whole(s.nBoth)} of ${whole(s.nBoth + s.nA)} and ${whole(s.nB)} of ${whole(s.nB + s.nNone)} into “${calculatorText("compare").name}”.` : "";
  const row = (label: string, p: number, exact: boolean, n: number): Cell[] => [label, { text: chance(p, exact), bar: p }, ...(counts ? [whole(n)] : [])];
  // A tally is what was counted, not a chance: its figures are shares of the tally, and "never" only means "not in this tally".
  if (counts) {
    const total = whole(v.total!), withA = s.nBoth + s.nA, without = s.nB + s.nNone;
    return {
      say: `${A} or ${B}`, big: chance(o.either),
      lines: [
        `In your tally, at least one of them happened ${times(s.nBoth + s.nA + s.nB)} out of ${total}.`,
        `${pBoth === 0 ? `In your tally they never happened together (0 of ${total}).` : `Both happened ${times(s.nBoth)} out of ${total} (${chance(pBoth)}).`} Neither happened ${times(s.nNone)} (${chance(o.neither)}).`,
        ...(!open ? [] : [`In your tally, ${B} happened ${times(s.nBoth)} out of ${whole(withA)} when ${A} did (${beside(o.bGivenA, o.bGivenNotA, true)}), and ${times(s.nB)} out of ${whole(without)} when it didn't (${beside(o.bGivenNotA, o.bGivenA, true)}).`]),
        ...(!open || pB === 0 || pB === 1 || pBoth === 0 ? []
          : apart ? ["In your tally the two went together as often as they would if they didn't affect each other."]
          : [`In your tally they went together ${pBoth > o.ifIndependent ? "more" : "less"} often than they would if they didn't affect each other: both would then have happened ${pctBeside(o.ifIndependent, pBoth)} of the time, not ${pctBeside(pBoth, o.ifIndependent)}.`]),
        `These shares come straight from your counts, and small counts give rough shares. They are what happened, not the chance of it happening again.${tally}`,
      ],
      blocks: [{ kind: "table", numeric: [1, 2], head: ["What happened", "Share", "Times"], rows: [
        row("Both", pBoth, true, s.nBoth), row(`Only ${A}`, o.onlyA, true, s.nA), row(`Only ${B}`, o.onlyB, true, s.nB), row("Neither", o.neither, true, s.nNone)] }],
      guess: null,
      working: [
        `Out of ${total}: ${A} happened ${times(v.timesA!)} (${a}), ${B} ${times(v.timesB!)} (${b}), and both ${times(s.nBoth)} (${c}).`,
        `Adding the two shares counts the times both happened twice, so take that off once: ${a} + ${b} − ${c} = ${pct1(o.either)}.`,
        ...(pA > 0 ? [`Share of the times ${A} happened in which ${B} did too = ${c} ÷ ${a} = ${pct1(o.bGivenA)}.`] : []),
      ],
    };
  }
  return {
    say: `${A} or ${B}`, big: chance(o.either, sure.either),
    lines: [
      "Chance that at least one of them happens.",
      `Chance of both: ${chance(pBoth)}. Chance of neither: ${chance(o.neither, sure.neither)}.`,
      ...(!open ? [] : apart ? [`Whether or not ${A} happens, the chance of ${B} is ${pct(o.bGivenA, sure.bGivenA)}.`]
        : [`When ${A} happens, the chance of ${B} is ${beside(o.bGivenA, o.bGivenNotA, sure.bGivenA)}. When it doesn't, it is ${beside(o.bGivenNotA, o.bGivenA, sure.bGivenNotA)}.`]),
      ...(!open || pB === 0 || pB === 1 ? []
        : apart ? ["In these figures the two don't affect each other: knowing one tells you nothing about the other."]
        : pBoth === 0 ? ["They never happen together."]
        : [`They go together ${pBoth > o.ifIndependent ? "more" : "less"} often than they would if they didn't affect each other: ${alone}`]),
    ],
    blocks: [{ kind: "table", numeric: [1], head: ["What happens", "Chance"], rows: [
      row("Both", pBoth, true, s.nBoth), row(`Only ${A}`, o.onlyA, true, s.nA), row(`Only ${B}`, o.onlyB, true, s.nB), row("Neither", o.neither, sure.neither, s.nNone)] }],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: "Chance that at least one of them happens." },
    working: [
      ...(s.how === "given" ? [`Chance of both = ${a} × ${share(s.pBA)} = ${c}.`]
        : s.how === "indep" ? [`Because they don't affect each other, the chance of both is ${a} × ${b} = ${c}.`] : []),
      `Adding the two chances counts the times both happen twice, so take that off once: ${a} + ${b} − ${c} = ${pct1(o.either, sure.either)}.`,
      ...(pA > 0 ? [`Chance of ${B} when ${A} happens = ${c} ÷ ${a} = ${pct1(o.bGivenA, sure.bGivenA)}.`] : []),
    ],
  };
}
const times = (n: number) => plural(whole(n), "time", "times");

const overlap: Calculator<OverlapValues> = {
  id: "overlap", fields: FIELDS.overlap, compute, results,
  check(state): Problems {
    const s = state as S;
    if (s.how === "counts") return s.nBoth === 0 && s.nA === 0 && s.nB === 0 && s.nNone === 0 ? { nNone: "Enter at least one count." } : {};
    if (s.how === "indep") return {};
    const { pA, pB, pBoth } = inputs(s), at = s.how === "both" ? "pBoth" : "pBA", least = leastBoth(pA, pB);
    if (![pA, pB].every((p) => p >= 0 && p <= 1)) return {};   // each says so for itself
    const over = (p: number, q: number) => p > q && !sameChance(p, q);
    if (s.how === "both" && (over(pBoth, pA) || over(pBoth, pB))) return { pBoth: "Both together can't be more likely than either one alone." };
    if (s.how === "given" && over(pBoth, pB)) return { pBA: `That would make the second happen more often than ${typed(s.pB)}.` };
    // Rounded up, so that the figure given is always enough.
    if (pBoth < least - 1e-12) return { [at]: `With chances this high, both together must happen at least ${given(Math.ceil(1e6 * least - 1e-6) / 1e4)}% of the time.` };
    return {};
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("nameA"), kit.text("nameB"), kit.choice("how"),
      ...(s.how === "counts" ? [kit.number("nBoth"), kit.number("nA"), kit.number("nB"), kit.number("nNone")]
        : [kit.chance("pA"), kit.chance("pB"), s.how === "both" ? kit.chance("pBoth") : s.how === "given" ? kit.chance("pBA") : null]),
    ];
  },
};
export default overlap;
