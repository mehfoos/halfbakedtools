// A count over time: the range the true rate could be in, and how many to expect in a coming stretch.
import { likeliestNextPeriod, nextPeriodAtLeast, nextPeriodMean, nextPeriodPmf, nextPeriodRange, rateOverTime, type RateOverTime } from "../calc.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, numEnds, plural, stretch, whole } from "../format.ts";
import type { State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

const FLAT_START = "These figures start from every rate being equally plausible before you counted.";

interface S { name: string; k: number; T: number; unit: string; t: number; m: number | null; level: string }

export interface PeriodValues extends RateOverTime { level: number; none: number; range: [number, number]; orMore?: number }

function compute(state: State): PeriodValues {
  const s = state as S, level = Number(s.level);
  return {
    ...rateOverTime(s.k, s.T, level), level, none: nextPeriodPmf(0, s.k, s.T, s.t), range: nextPeriodRange(s.k, s.T, s.t, level),
    ...(s.m !== null ? { orMore: nextPeriodAtLeast(s.m, s.k, s.T, s.t) } : {}),
  };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), { k, T, t, m } = s, { level } = v, unit = s.unit.trim() || "unit";
  const [lo, hi] = numEnds(v.lo, v.hi), exactEnds = numEnds(v.exactLo, v.exactHi), [K, observed] = [whole(k), num(v.observed)], counted = stretch(T, unit), coming = `${given(t)}-${unit} stretch`, [from, to] = v.range.map(whole);
  return {
    say: `“${s.name.trim() || "Events"}”`, big: `${lo} to ${hi} per ${unit}`,
    lines: [
      k === 0 ? `You saw none in ${counted}. That doesn't make it impossible: the true rate is ${level}% likely to be below ${hi} per ${unit}.`
        : `You saw ${K} in ${counted}, which is ${observed} per ${unit}. Allowing for luck, the true rate is ${level}% likely to be between ${lo} and ${hi} per ${unit}.`,
      // With none, the flat start's limit and the classical one-sided limit are the same number: -ln(1 - level) / T.
      `The classical exact method, which doesn't need a starting view of the rate, gives ${k === 0 ? "the same limit" : `${exactEnds[0]} to ${exactEnds[1]}`}.`,
    ],
    blocks: [
      { kind: "h", text: "What to expect next" },
      { kind: "p", text: `${FLAT_START} ${num(v.mean) === observed ? `With a count this size it makes almost no difference: the average rate rounds to the ${observed} per ${unit} you saw.` : `That puts the average rate at ${num(v.mean)} per ${unit}, where you saw ${observed} per ${unit}. The smaller the count, the more this starting point matters.`}` },
      { kind: "p", text: `In the coming ${coming}: ${from === to ? from : `between ${from} and ${to}`}, with a chance of at least ${level}%.` },
      { kind: "p", text: `Chance of none: ${chance(v.none, false)}.` },
      ...(m !== null ? [{ kind: "p" as const, text: `Chance of ${whole(m)} or more: ${chance(v.orMore!, m === 0)}.` }] : []),
      distribution({ pmf: (j) => nextPeriodPmf(j, k, T, t), likeliest: likeliestNextPeriod(k, T, t), ask: m === null ? null : [m, Infinity], own: m ?? undefined, xLabel: `how many in the coming ${coming}` }),
    ],
    guess: null,
    working: [
      `You saw ${K} in ${counted}: ${observed} per ${unit}.`,
      `Start with every rate equally plausible. After ${plural(K, "event", "events")} in ${counted}, the plausible rates follow a gamma curve with shape ${K} + 1 = ${whole(k + 1)} and rate ${given(T)}.`,
      k === 0 ? `The range runs from zero and leaves out the least plausible ${100 - level}% at the top.` : `The range leaves out the least plausible ${given((100 - level) / 2)}% at each end.`,
      `For the coming ${coming}, every plausible rate is tried in turn and weighted by how plausible it is. That gives a wider spread than using one rate would.`,
    ],
  };
}

const period: Calculator<PeriodValues> = {
  id: "period", fields: FIELDS.period, compute, results,
  // Lengths of time and predicted counts beyond these are too small or too large to write out.
  check(state) {
    const s = state as S, out: Record<string, string> = {}, off = (x: number) => x > 0 && (x < 1e-6 || x > 1e9);
    if (off(s.T)) out.T = "Enter a number from 0.000001 to 1,000,000,000.";
    if (off(s.t)) out.t = "Enter a number from 0.000001 to 1,000,000,000.";
    else if (s.T > 0 && !out.T && nextPeriodMean(s.k, s.T, s.t) > 1e9) out.t = "This is too long to predict from the time you counted. Enter a smaller number.";
    return out;
  },
  form(_, kit) {
    return [kit.text("name"), kit.number("k"), kit.pair(kit.number("T"), kit.text("unit")), kit.number("t"), kit.number("m"), kit.more("More options", kit.choice("level", "select"))];
  },
};
export default period;
