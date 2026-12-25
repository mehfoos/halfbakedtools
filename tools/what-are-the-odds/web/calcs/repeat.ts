// A chance, repeated: at least once, a number of times, or how many tries it takes.
import { atLeastOnce, binomAtLeast, binomAtMost, binomMean, binomPmf, complement, convertChance, likeliestBinom, triesFor, triesForAtLeast } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution, wholeSteps } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, num, pct, pct1, pctApart, plural, whole } from "../format.ts";
import { frac, rangeOf, typed, type Chance, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import type { Answer, Block, Calculator, UnsureReport } from "./types.ts";

interface S { name: string; p: Chance; n: number; ask: "once" | "number" | "tries"; k: number; which: "exactly" | "least" | "most"; target: Chance; need: number }

const text = calculatorText("repeat");
const WHICH = { exactly: "exactly", least: "at least", most: "at most" };

export interface RepeatValues {
  p: number; value: number; mean?: number; never?: number;
  /** Tries: the chance one try earlier and at the answer, the average wait, and the tries for an even chance. */
  below?: number; at?: number; wait?: number; half?: number;
  unsure?: UnsureReport;
}

/** The answer for one value of the chance. */
function answer(s: S, p: number): number {
  if (s.ask === "once") return atLeastOnce(p, s.n);
  if (s.ask === "tries") return s.need === 1 ? triesFor(frac(s.target), p) : triesForAtLeast(s.need, frac(s.target), p);
  return s.which === "exactly" ? binomPmf(s.k, s.n, p) : s.which === "least" ? binomAtLeast(s.k, s.n, p) : binomAtMost(s.k, s.n, p);
}
/** Whether a chance of 0 or 100% is really that, not a value too close to it for the computer to tell apart. */
const isExact = (s: S, p: number) => p === 0 || p === 1 || (s.ask === "number" && ((s.which === "least" && s.k === 0) || (s.which === "most" && s.k === s.n)));

function compute(state: State): RepeatValues {
  const s = state as S, p = frac(s.p), value = answer(s, p), v: RepeatValues = { p, value };
  if (s.ask !== "tries") v.mean = binomMean(s.n, p);
  if (s.ask === "once") v.never = binomPmf(0, s.n, p);
  if (s.ask === "tries") {
    v.below = binomAtLeast(s.need, value - 1, p); v.at = binomAtLeast(s.need, value, p);
    if (s.need === 1) { v.wait = convertChance(p).oneIn; v.half = triesFor(0.5, p); }
  }
  const turn = s.ask === "number" && s.which === "exactly" ? s.k / s.n : undefined, input = unsureInput(FIELDS.repeat.p.label!, s.p, { turn });
  v.unsure = input ? unsureReport([input], ([x]) => answer(s, x), s.ask === "tries" ? tries : (x) => chance(x, rangeOf(s.p).some((q) => isExact(s, q) && answer(s, q) === x)), s.ask === "tries" ? undefined : 1) : undefined;
  return v;
}

const tries = (n: number) => plural(whole(n), "try", "tries");
const times = (text: string) => plural(text, "time", "times");

function results(state: State): Answer {
  const s = state as S, v = compute(state), { p, value } = v, name = `“${s.name.trim() || "It happens"}”`, exact = isExact(s, p), N = tries(s.n);
  if (s.ask === "tries") {
    const target = typed(s.target), after = value - 1, goal = frac(s.target);
    return {
      big: tries(value), unsure: v.unsure, guess: null, blocks: [
        ...(s.need === 1 ? [{ kind: "p" as const, text: `The average wait for the first one is ${tries2(v.wait!)}, but at least half the time it comes within ${whole(v.half!)}.` }] : []),
        { kind: "p", text: `However long you've waited, the chance on the next try is still ${typed(s.p)}. Past misses don't make it due.` }],
      lines: [`For ${article(target)} ${target} chance that ${name} happens at least ${times(whole(s.need))}.`],
      working: [
        `The chance of at least ${whole(s.need)} in n tries rises as n grows.`,
        `${whole(value)} is the first n where it reaches ${target}: with ${tries(after)} it is ${pctApart(v.below!, goal)}, with ${whole(value)} it is ${pctApart(v.at!, goal)}.`,
      ],
    };
  }
  const mean = `On average it would happen ${times(num(v.mean!))}.`, big = chance(value, exact), notP = pct1(complement(p));
  if (s.ask === "once") {
    const xMax = Math.max(2, 2 * s.n), never = pct1(v.never!, exact), [lo, hi] = rangeOf(s.p), xs = wholeSteps(0, xMax), line = `Chance that ${name} happens at least once in ${N}.`;
    return {
      big, unsure: v.unsure, lines: [line, `Chance it never happens: ${chance(v.never!, exact)}.`, mean], guess: { ask: text.guess!.ask, trap: text.guess!.traps.once, lead: line },
      blocks: [{ kind: "line", points: xs.map((x): [number, number] => [x, atLeastOnce(p, x)]), xMax, axis: "num", xLabel: "number of tries", yLabel: "chance of at least once",
        band: s.p.unsure ? xs.map((x): [number, number, number] => [x, atLeastOnce(lo, x), atLeastOnce(hi, x)]) : undefined,
        mark: { x: s.n, y: value, text: `${pct(value, exact)} at ${whole(s.n)}` },
        text: `Line chart: the chance of at least once rises with the number of tries. It is ${pct(value, exact)} at ${N} and ${pct(atLeastOnce(p, xMax), exact)} at ${whole(xMax)}.`,
        tip: (x) => `${tries(Math.round(x))}: ${pct(atLeastOnce(p, Math.round(x)), exact || x < 0.5)}` }],
      working: [
        `The chance it doesn't happen on one try is 100% − ${pct1(p)} = ${notP}.`,
        `The chance it doesn't happen on any of ${N} is ${notP} multiplied together ${times(whole(s.n))}: ${never}.`,
        `So the chance it happens at least once is 100% − ${never} = ${pct1(value, exact)}.`,
      ],
    };
  }
  const line = `Chance that ${name} happens ${WHICH[s.which]} ${times(whole(s.k))} in ${N}.`;
  const ask: [number, number] = s.which === "exactly" ? [s.k, s.k] : s.which === "least" ? [s.k, Infinity] : [0, s.k];
  const blocks: Block[] = [distribution({ pmf: (j) => binomPmf(j, s.n, p), likeliest: likeliestBinom(s.n, p), max: s.n, ask, own: s.k, xLabel: `how many times in ${N}`, exact: () => p === 0 || p === 1 })];
  return {
    big, unsure: v.unsure, lines: [line, mean], blocks, guess: { ask: text.guess!.ask, trap: text.guess!.traps.number, lead: line },
    working: [
      `The chance of exactly j times in ${N} is (the number of ways to place j among ${whole(s.n)}) × ${pct1(p)}^j × ${notP}^(${whole(s.n)} − j).`,
      s.which === "exactly" ? `For j = ${whole(s.k)}: ${pct1(value, exact)}.` : `Adding that up for the counts asked for gives ${pct1(value, exact)}.`,
    ],
  };
}
const tries2 = (x: number) => plural(num(x), "try", "tries");

const repeat: Calculator<RepeatValues> = {
  id: "repeat", fields: FIELDS.repeat, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.ask === "number" && s.k > s.n) out.k = `This can't be more than the number of tries, ${given(s.n)}.`;
    if (s.ask === "tries" && (frac(s.p) === 0 || rangeOf(s.p)[0] === 0)) out.p = "Enter a number above 0.";
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.chance("p"), s.ask === "tries" ? null : kit.number("n"), kit.choice("ask"),
      ...(s.ask === "number" ? [kit.number("k"), kit.choice("which")] : s.ask === "tries" ? [kit.chance("target"), kit.number("need")] : []),
    ];
  },
};
export default repeat;
