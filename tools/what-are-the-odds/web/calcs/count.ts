// How many in a period: the Poisson method, from an average rate. Also how many to allow for, and how long until it's likely.
import { likeliestPois, meanForAtLeast, poisAllow, poisAtLeast, poisAtMost, poisBetween, poisBetweenPeak, poisMean, poisPmf, timeForMean } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, lengthOf, num, numEnds, pct1, pctNear, roundedUp, stretch as stretchOf, whole } from "../format.ts";
import { asPercent, frac, rangeOf, typed, type Chance, type Problems, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import { askedFor, bothIncluded, countInputs, countProblems, inWords, plain, type Counts } from "./_between.ts";
import type { Answer, Calculator, UnsureReport } from "./types.ts";

interface S extends Counts { name: string; rate: Chance; per: number; unit: string; t: number; ask: "any" | "none" | "number" | "allow" | "long"; target: Chance; need: number }

const text = calculatorText("count");
const MOST = 1e6;   // the largest average the sums are tested for
const LONGEST = 1e15;   // a time above this is only bounded, not written out

export interface CountValues {
  /** The average in the period: the visitor's own, or for "long" the one that is needed. */
  mu: number;
  /** A chance; for "allow" a count, for "long" a length of time. */
  value: number;
  /** Allow: the chance that the answer covers it, and that one fewer does (when there is one fewer). */
  covered?: number; oneFewer?: number; unsure?: UnsureReport;
}

function answer(s: S, mu: number): number {
  if (s.ask === "none") return poisPmf(0, mu);
  if (s.ask === "any") return poisAtLeast(1, mu);
  if (s.ask === "allow") return poisAllow(frac(s.target), mu);
  if (s.which === "between") return poisBetween(s.lo, s.hi, mu);
  return s.which === "exactly" ? poisPmf(s.k, mu) : s.which === "least" ? poisAtLeast(s.k, mu) : poisAtMost(s.k, mu);
}
/** Whether a chance of 0 or 100% is really that, not a value too close to it for the computer to tell apart. */
const isExact = (s: S, mu: number) => mu === 0 || (s.ask === "number" && s.which === "least" && s.k === 0);
const muOf = (s: S, rate: number) => poisMean(rate, s.per, s.t);

function compute(state: State): CountValues {
  const s = plain(state as S), rateLabel = FIELDS.count.rate.label!;
  if (s.ask === "long") {
    const need = meanForAtLeast(s.need, frac(s.target)), time = (rate: number) => Math.min(Number.MAX_VALUE, timeForMean(need, rate, s.per)), input = unsureInput(rateLabel, s.rate, { rises: false });
    return { mu: need, value: time(frac(s.rate)), unsure: input ? unsureReport([input], ([rate]) => time(rate), (x, other) => timeText(s, x, other)) : undefined };
  }
  const mu = muOf(s, frac(s.rate)), certain = new Set<number>();
  if (s.ask === "allow") {
    const m = answer(s, mu), input = unsureInput(rateLabel, s.rate, { rises: true });
    return { mu, value: m, covered: poisAtMost(m, mu), ...(m > 0 ? { oneFewer: poisAtMost(m - 1, mu) } : {}), unsure: input ? unsureReport([input], ([rate]) => answer(s, muOf(s, rate)), whole) : undefined };
  }
  // "Exactly k" is likeliest when the average is k, and "between" at an average of its own: at a rate of that many in every t, taken over `per`.
  const peak = s.ask !== "number" ? undefined : s.which === "exactly" ? s.k : s.which === "between" ? poisBetweenPeak(s.lo, s.hi) : undefined;
  const turn = peak === undefined ? undefined : poisMean(peak, s.t, s.per);
  const input = unsureInput(rateLabel, s.rate, { turn });
  return {
    mu, value: answer(s, mu),
    unsure: input ? unsureReport([input], ([rate]) => { const at = muOf(s, rate), x = answer(s, at); if (isExact(s, at)) certain.add(x); return x; }, (x) => chance(x, certain.has(x)), 1) : undefined,
  };
}

function results(state: State): Answer {
  const s = plain(state as S), v = compute(state), { mu, value, unsure } = v, exact = isExact(s, mu), name = `“${s.name.trim() || "Events"}”`, k = whole(s.k);
  if (s.ask === "long") return longAnswer(s, v, name);
  const stretch = stretchOf(s.t, s.unit), MU = num(mu, 6), shown = pct1(value, exact);
  const line = `Chance of ${s.ask === "any" ? "at least one" : s.ask === "none" ? "none" : inWords(s)} in ${stretch}.`;
  const single = s.ask === "number" && s.which === "exactly", none = s.ask === "none" || (single && s.k === 0);
  const ask: [number, number] = s.ask === "none" ? [0, 0] : s.ask === "any" ? [1, Infinity] : askedFor(s);
  const chart = (ask: [number, number], own: number | number[]) => distribution({ pmf: (j) => poisPmf(j, mu), likeliest: likeliestPois(mu), ask, own, xLabel: `how many in ${stretch}`, exact: () => mu === 0 });
  const steps = [
    `The average for ${stretch} is ${given(s.rate.v!)} × ${given(s.t)} ÷ ${given(s.per)} = ${MU}.`,
    `The chance of exactly j is e^(−${MU}) × ${MU}^j ÷ j!, where j! is 1 × 2 × … × j and e is about 2.718.`,
  ];
  if (s.ask === "allow") {
    const m = whole(value), goal = frac(s.target), often = asPercent(s.target), covered = pctNear(v.covered!, goal, mu === 0);
    return {
      say: name, big: `Allow for ${m}`, unsure, guess: null, blocks: [chart([0, value], value)],
      lines: [
        value === 0 ? `None in ${stretch} with a chance of ${covered}.` : `No more than ${m} in ${stretch} with a chance of ${covered}.`,
        value === 0 ? `So allowing for none already covers you at least ${often} of the time.` : `That is the smallest number that covers you at least ${often} of the time.`,
        ...(value > 0 ? [`Allowing for one fewer, ${whole(value - 1)}, would cover ${pctNear(v.oneFewer!, goal)}.`] : []),
        `The average for ${stretch} is ${num(mu)}.`,
      ],
      working: [...steps, `Adding these up from j = 0, the running total first reaches ${often} at j = ${m}, where it is ${covered}.`],
    };
  }
  return {
    say: name, big: chance(value, exact), unsure, lines: [line, ...bothIncluded(s), `The average for ${stretch} is ${num(mu)}.`],
    blocks: [chart(ask, s.ask === "none" ? 0 : s.ask === "any" ? 1 : s.which === "between" ? ask : s.k)],
    working: [
      ...steps,
      none ? `For none that is e^(−${MU}) = ${shown}.` : single ? `For j = ${k}: ${shown}.` : s.ask === "number" && s.which === "between" ? `Adding that up for j from ${whole(s.lo)} to ${whole(s.hi)} gives ${shown}.` : `Adding that up for the counts asked for gives ${shown}.`,
    ],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
  };
}

/** A length of time with its unit; `other` is the other end of a range, to tell the two apart. */
function timeText(s: S, x: number, other = x): string {
  if (x > LONGEST) return `more than ${lengthOf(whole(LONGEST), s.unit)}`;
  // The answer on its own is a time that is needed, so it is rounded up at its last shown figure.
  return lengthOf(x === other ? num(roundedUp(x)) : x < other ? numEnds(x, other)[0] : numEnds(other, x)[1], s.unit);
}

/** "How long until it's likely". */
function longAnswer(s: S, v: CountValues, name: string): Answer {
  const target = typed(s.target), need = whole(s.need), average = num(v.mu, 6), time = timeText(s, v.value), per = s.per === 1 ? s.unit.trim() || "unit" : lengthOf(given(s.per), s.unit);
  return {
    say: name, big: time, unsure: v.unsure, guess: null, blocks: [],
    lines: [
      `The length of time that gives ${article(target)} ${target} chance of at least ${need}.`,
      `At ${given(s.rate.v!)} per ${per}, the average in that time is ${num(v.mu)}.`,
      ...(s.need === 1 ? ["However long it has been since the last one, the chance in the next stretch is the same."] : []),
    ],
    working: [
      `At an average of μ in the period, the chance of at least ${need} rises as the period grows.`,
      s.need === 1 ? `The chance of none is e^(−μ). For that to be 100% − ${asPercent(s.target)}, μ must be ${average}.` : `The calculator searches for the average at which it is exactly ${target}: ${average}.`,
      `A period with that average is ${average} ÷ ${given(s.rate.v!)} × ${given(s.per)} = ${time}${roundedUp(v.value) > v.value ? ", rounded up in its last figure so that it is long enough" : ""}.`,
    ],
  };
}

const count: Calculator<CountValues> = {
  id: "count", fields: FIELDS.count, compute, results,
  check(state): Problems {
    const s = state as S, out = s.ask === "number" ? countProblems(s) : {};
    if (s.ask === "long") return frac(s.rate) === 0 || rangeOf(s.rate)[0] === 0 ? { rate: "Enter a number above 0." } : {};
    return s.per > 0 && muOf(s, rangeOf(s.rate)[1]) > MOST ? { ...out, rate: `This makes the average for the whole period more than ${whole(MOST)}. Try a smaller number or a shorter period.` } : out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.chance("rate"), kit.pair(kit.number("per"), kit.text("unit")), s.ask === "long" ? null : kit.number("t"), kit.choice("ask"),
      ...(s.ask === "number" ? countInputs(kit, s.which) : s.ask === "allow" ? [kit.chance("target")] : s.ask === "long" ? [kit.number("need"), kit.chance("target")] : []),
    ];
  },
};
export default count;
