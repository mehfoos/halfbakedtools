// How many in a period: the Poisson method, from an average rate.
import { likeliestPois, poisAtLeast, poisAtMost, poisMean, poisPmf } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, pct1, stretch as stretchOf, whole } from "../format.ts";
import { frac, rangeOf, type Chance, type Problems, type State } from "../state.ts";
import { unsureInput, unsureReport } from "../unsure.ts";
import type { Answer, Calculator, UnsureReport } from "./types.ts";

interface S { name: string; rate: Chance; per: number; unit: string; t: number; ask: "any" | "none" | "number"; k: number; which: "exactly" | "least" | "most" }

const text = calculatorText("count");
const WHICH = { exactly: "exactly", least: "at least", most: "at most" };
const MOST = 1e6;   // the largest average the sums are tested for

export interface CountValues { mu: number; value: number; unsure?: UnsureReport }

function answer(s: S, mu: number): number {
  if (s.ask === "none") return poisPmf(0, mu);
  if (s.ask === "any") return poisAtLeast(1, mu);
  return s.which === "exactly" ? poisPmf(s.k, mu) : s.which === "least" ? poisAtLeast(s.k, mu) : poisAtMost(s.k, mu);
}
/** Whether a chance of 0 or 100% is really that, not a value too close to it for the computer to tell apart. */
const isExact = (s: S, mu: number) => mu === 0 || (s.ask === "number" && s.which === "least" && s.k === 0);
const muOf = (s: S, rate: number) => poisMean(rate, s.per, s.t);

function compute(state: State): CountValues {
  const s = state as S, mu = muOf(s, frac(s.rate)), certain = new Set<number>();
  // "Exactly k" is likeliest when the average is k: at a rate of k in every t, taken over `per`.
  const turn = s.ask === "number" && s.which === "exactly" ? poisMean(s.k, s.t, s.per) : undefined;
  const input = unsureInput(FIELDS.count.rate.label!, s.rate, { turn });
  return {
    mu, value: answer(s, mu),
    unsure: input ? unsureReport([input], ([rate]) => { const at = muOf(s, rate), x = answer(s, at); if (isExact(s, at)) certain.add(x); return x; }, (x) => chance(x, certain.has(x)), 1) : undefined,
  };
}

function results(state: State): Answer {
  const s = state as S, { mu, value, unsure } = compute(state), exact = isExact(s, mu), name = `“${s.name.trim() || "Events"}”`, k = whole(s.k);
  const stretch = stretchOf(s.t, s.unit), MU = num(mu, 6), shown = pct1(value, exact);
  const line = `Chance of ${s.ask === "any" ? "at least one" : s.ask === "none" ? "none" : `${WHICH[s.which]} ${k}`} in ${stretch}.`;
  const single = s.ask === "number" && s.which === "exactly", none = s.ask === "none" || (single && s.k === 0);
  const ask: [number, number] = s.ask === "none" ? [0, 0] : s.ask === "any" ? [1, Infinity] : single ? [s.k, s.k] : s.which === "least" ? [s.k, Infinity] : [0, s.k];
  return {
    say: name, big: chance(value, exact), unsure, lines: [line, `The average for ${stretch} is ${num(mu)}.`],
    blocks: [distribution({ pmf: (j) => poisPmf(j, mu), likeliest: likeliestPois(mu), ask, own: s.ask === "none" ? 0 : s.ask === "any" ? 1 : s.k, xLabel: `how many in ${stretch}`, exact: () => mu === 0 })],
    working: [
      `The average for ${stretch} is ${given(s.rate.v!)} × ${given(s.t)} ÷ ${given(s.per)} = ${MU}.`,
      `The chance of exactly j is e^(−${MU}) × ${MU}^j ÷ j!, where j! is 1 × 2 × … × j and e is about 2.718.`,
      none ? `For none that is e^(−${MU}) = ${shown}.` : single ? `For j = ${k}: ${shown}.` : `Adding that up for the counts asked for gives ${shown}.`,
    ],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
  };
}

const count: Calculator<CountValues> = {
  id: "count", fields: FIELDS.count, compute, results,
  check(state): Problems {
    const s = state as S;
    return s.per > 0 && muOf(s, rangeOf(s.rate)[1]) > MOST ? { rate: `This makes the average for the whole period more than ${whole(MOST)}. Try a smaller number or a shorter period.` } : {};
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.chance("rate"), kit.pair(kit.number("per"), kit.text("unit")), kit.number("t"), kit.choice("ask"),
      ...(s.ask === "number" ? [kit.number("k"), kit.choice("which")] : []),
    ];
  },
};
export default count;
