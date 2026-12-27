// A chance, repeated: at least once, a number of times, how many tries it takes, what chance is needed, or how many to allow for.
import { atLeastOnce, binomAllow, binomAtLeast, binomAtMost, binomBetween, binomBetweenPeak, binomMean, binomPmf, chanceForAtLeast, complement, convertChance, likeliestBinom, triesFor, triesForAtLeast } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution, wholeSteps } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, atLeast, chance, given, num, ordinal, pct, pct1, pctApart, pctNear, plural, whole } from "../format.ts";
import { asPercent, frac, rangeOf, typed, type Chance, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import { askedFor, bothIncluded, countInputs, countProblems, inWords, plain, type Counts } from "./_between.ts";
import type { Answer, Block, Calculator, UnsureReport } from "./types.ts";

interface S extends Counts { name: string; p: Chance; n: number; ask: "once" | "number" | "tries" | "needed" | "allow"; target: Chance; need: number }

const text = calculatorText("repeat");

export interface RepeatValues {
  /** The chance each time: the visitor's, or for "needed" the answer. */
  p: number; value: number; mean?: number; never?: number;
  /** Tries: the chance one try earlier and at the answer, the average wait, and the tries for an even chance. Allow: the chance that one fewer covers it (when there is one fewer), and that the answer does. Needed: `at` only. */
  below?: number; at?: number; wait?: number; half?: number;
  unsure?: UnsureReport;
}

/** The answer for one value of the chance. */
function answer(s: S, p: number): number {
  if (s.ask === "once") return atLeastOnce(p, s.n);
  if (s.ask === "tries") return s.need === 1 ? triesFor(frac(s.target), p) : triesForAtLeast(s.need, frac(s.target), p);
  if (s.ask === "allow") return binomAllow(frac(s.target), s.n, p);
  if (s.which === "between") return binomBetween(s.lo, s.hi, s.n, p);
  return s.which === "exactly" ? binomPmf(s.k, s.n, p) : s.which === "least" ? binomAtLeast(s.k, s.n, p) : binomAtMost(s.k, s.n, p);
}
/** Whether a chance of 0 or 100% is really that, not a value too close to it for the computer to tell apart. */
const isExact = (s: S, p: number) => p === 0 || p === 1 || (s.ask === "number" && ((s.which === "least" && s.k === 0) || (s.which === "most" && s.k === s.n) || (s.which === "between" && s.lo === 0 && s.hi === s.n)));

function compute(state: State): RepeatValues {
  const s = plain(state as S);
  if (s.ask === "needed") { const x = chanceForAtLeast(s.need, s.n, frac(s.target)); return { p: x, value: x, at: binomAtLeast(s.need, s.n, x) }; }
  const p = frac(s.p), value = answer(s, p), v: RepeatValues = { p, value }, wholes = s.ask === "tries" || s.ask === "allow";
  if (s.ask !== "tries") v.mean = binomMean(s.n, p);
  if (s.ask === "once") v.never = binomPmf(0, s.n, p);
  if (s.ask === "tries") {
    v.below = binomAtLeast(s.need, value - 1, p); v.at = binomAtLeast(s.need, value, p);
    if (s.need === 1) { v.wait = convertChance(p).oneIn; v.half = triesFor(0.5, p); }
  }
  if (s.ask === "allow") { v.at = binomAtMost(value, s.n, p); if (value > 0) v.below = binomAtMost(value - 1, s.n, p); }
  const turn = s.ask !== "number" ? undefined : s.which === "exactly" ? s.k / s.n : s.which === "between" ? binomBetweenPeak(s.lo, s.hi, s.n) : undefined, input = unsureInput(FIELDS.repeat.p.label!, s.p, { turn });
  v.unsure = input ? unsureReport([input], ([x]) => answer(s, x), s.ask === "tries" ? tries : s.ask === "allow" ? whole : (x) => chance(x, rangeOf(s.p).some((q) => isExact(s, q) && answer(s, q) === x)), wholes ? undefined : 1) : undefined;
  return v;
}

const tries = (n: number) => plural(whole(n), "try", "tries");
const times = (text: string) => plural(text, "time", "times");

function results(state: State): Answer {
  const s = plain(state as S), v = compute(state), { p, value } = v, name = `“${s.name.trim() || "It happens"}”`, exact = isExact(s, p), N = tries(s.n);
  const target = typed(s.target), goal = frac(s.target);
  if (s.ask === "needed") return neededAnswer(s, v, name);
  if (s.ask === "tries") {
    const after = value - 1;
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
  const line = `Chance that ${name} happens ${inWords(s)} ${s.which !== "between" && s.k === 1 ? "time" : "times"} in ${N}.`;
  const chart = (ask: [number, number], own: number | number[]): Block => distribution({ pmf: (j) => binomPmf(j, s.n, p), likeliest: likeliestBinom(s.n, p), max: s.n, ask, own, xLabel: `how many times in ${N}`, exact: () => p === 0 || p === 1 });
  const each = `The chance of exactly j times in ${N} is (the number of ways to place j among ${whole(s.n)}) × ${pct1(p)}^j × ${notP}^(${whole(s.n)} − j).`;
  if (s.ask === "allow") {
    const m = whole(value), covered = pctNear(v.at!, goal, exact || value === s.n), often = asPercent(s.target);
    return {
      big: `Allow for ${m}`, unsure: v.unsure, guess: null, blocks: [chart([0, value], value)],
      lines: [
        value === 0 ? `${name} doesn't happen at all in ${N} with a chance of ${covered}.` : `${name} happens no more than ${times(m)} in ${N} with a chance of ${covered}.`,
        value === 0 ? `So allowing for none already covers you at least ${often} of the time.` : `That is the smallest number that covers you at least ${often} of the time.`,
        ...(value > 0 ? [`Allowing for one fewer, ${whole(value - 1)}, would cover ${pctNear(v.below!, goal, exact)}.`] : []),
        mean,
        ...(s.n > 1 && p > 0 && p < 1 ? ["This treats every try as separate. If tries go together, as when guests come in pairs or families, the count swings more than this, so allow for more."] : []),
      ],
      working: [each, `Adding these up from j = 0, the running total first reaches ${often} at j = ${m}, where it is ${covered}.`],
    };
  }
  return {
    big, unsure: v.unsure, lines: [line, ...bothIncluded(s), mean], blocks: [chart(askedFor(s), s.which === "between" ? [s.lo, s.hi] : s.k)], guess: { ask: text.guess!.ask, trap: text.guess!.traps.number, lead: line },
    working: [
      each,
      s.which === "exactly" ? `For j = ${whole(s.k)}: ${pct1(value, exact)}.` : s.which === "between" ? `Adding that up for j from ${whole(s.lo)} to ${whole(s.hi)} gives ${pct1(value, exact)}.` : `Adding that up for the counts asked for gives ${pct1(value, exact)}.`,
    ],
  };
}
/** "What chance each time is needed": never certain, because the target is above 0% and below 100%. */
function neededAnswer(s: S, v: RepeatValues, name: string): Answer {
  const target = typed(s.target), often = asPercent(s.target), n = s.n, N = tries(n), need = whole(s.need), x = pct1(v.value, false);
  // The answer is a chance that is needed, so it is stepped up in its last place when rounding took it down: it must still reach the target.
  const big = atLeast(v.value, (p) => chance(p, false));
  return {
    big, blocks: [], guess: null,
    lines: [
      `The chance each time has to be at least this, for ${article(target)} ${target} chance that ${name} happens at least ${times(need)} in ${N}.`,
      ...(s.need === n && n > 1 ? [`That is every one of the ${N}.`] : []),
    ],
    working: [
      `The chance of at least ${need} in ${N} rises as the chance each time rises.`,
      n === 1 ? `With only one try it is the chance each time itself, so the chance each time must be ${often}.`
        : s.need === n ? `For all ${N} it is the chance each time multiplied by itself ${whole(n)} times, so the chance each time must be the ${ordinal(n)} root of ${often}: ${x}.`
        : s.need === 1 ? `The chance of none in ${N} must be no more than 100% − ${often}, so the chance of a miss each time must be no more than the ${ordinal(n)} root of that: ${pct1(complement(v.value), false)}. The chance each time is 100% minus that.`
        : `The calculator searches for the chance each time at which it is exactly ${target}: ${x}.`,
      `Check: with ${x} each time, the chance of at least ${need} in ${N} is ${pct1(v.at!, false)}.`,
      ...(big === chance(v.value, false) ? [] : [`The answer above is rounded up in its last figure, to ${big.replace(/ \(.*$/, "")}, so that the printed chance is still enough.`]),
    ],
  };
}
const tries2 = (x: number) => plural(num(x), "try", "tries");

const repeat: Calculator<RepeatValues> = {
  id: "repeat", fields: FIELDS.repeat, compute, results,
  check(state) {
    const s = state as S, tooMany = `This can't be more than the number of tries, ${given(s.n)}.`, out = s.ask === "number" ? countProblems(s, s.n, tooMany) : {};
    if (s.ask === "needed" && s.need > s.n) out.need = tooMany;
    if (s.ask === "tries" && (frac(s.p) === 0 || rangeOf(s.p)[0] === 0)) out.p = "Enter a number above 0.";
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), s.ask === "needed" ? null : kit.chance("p"), s.ask === "tries" ? null : kit.number("n"), kit.choice("ask"),
      ...(s.ask === "number" ? countInputs(kit, s.which) : s.ask === "tries" ? [kit.chance("target"), kit.number("need")]
        : s.ask === "needed" ? [kit.number("need"), kit.chance("target")] : s.ask === "allow" ? [kit.chance("target")] : []),
    ];
  },
};
export default repeat;
