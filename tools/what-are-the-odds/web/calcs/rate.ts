// A rate from a count: the range the true rate could be in, and what to expect next.
import { binomPmf, complement, likeliestNextTries, nextTriesAtLeast, nextTriesPmf, noneLimit, rateAbove, rateFromCount, wilson, type RateFromCount } from "../calc.ts";
import { distribution, sample } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, pct, pct1, pctEnds, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Block, Calculator } from "./types.ts";

const FLAT_START = "These figures start from every rate being equally plausible before you counted.";

interface S { name: string; k: number; n: number; more: boolean; k2: number; n2: number; limit: Chance; m: number | null; level: string }

export interface RateValues extends RateFromCount { k: number; n: number; level: number; /** With 0 < k < n. */ wilson?: [number, number]; /** The classical one-sided limit, with none or every one. */ classical?: number; above?: number; atLeastOne?: number }

function compute(state: State): RateValues {
  const s = state as S, k = s.k + (s.more ? s.k2 : 0), n = s.n + (s.more ? s.n2 : 0), level = Number(s.level);
  return {
    k, n, level, ...rateFromCount(k, n, level), ...(k === 0 ? { classical: noneLimit(n, level) } : k === n ? { classical: complement(noneLimit(n, level)) } : { wilson: wilson(k, n, level) }),
    ...(s.limit.v !== null ? { above: rateAbove(k, n, frac(s.limit)) } : {}),
    ...(s.m !== null ? { atLeastOne: nextTriesAtLeast(1, s.m, k, n) } : {}),
  };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), { k, n, level } = v, [K, N] = [whole(k), whole(n)], [lo, hi] = pctEnds(v.lo, v.hi), observed = pct1(v.observed);
  const blocks: Block[] = [
    // The curve's height at x is the chance of k in n if the rate were x, which has the same shape as the beta curve.
    { kind: "density", points: sample(1, v.lo, v.hi).map((x): [number, number] => [x, binomPmf(k, n, x)]), xMax: 1, axis: "pct", xLabel: "true rate", range: [v.lo, v.hi],
      seen: { x: v.observed, text: `you saw ${observed}` }, text: `Curve of how plausible each true rate is, from 0% to 100%. You saw ${observed}. The shaded ${level}% range runs from ${lo} to ${hi}.`,
      tip: (x) => `Chance that the true rate is above ${pct1(x)}: ${pct(rateAbove(k, n, x))}` }];
  if (s.m !== null) {
    const m = s.m, some = chance(v.atLeastOne!, false);
    blocks.push({ kind: "h", text: "What to expect next" }, { kind: "p", text: `${FLAT_START} ${pct1(v.mean) === observed ? `With a count this size it makes almost no difference: the chance on the next try rounds to the ${observed} you saw.` : `That puts the chance on the next try at ${pct1(v.mean)}, where you saw ${observed}. The smaller the count, the more this starting point matters.`}` },
      { kind: "p", text: `In the next ${plural(whole(m), "try", "tries")}: ${article(some)} ${some} chance of at least one.` },
      distribution({ pmf: (j) => nextTriesPmf(j, m, k, n), likeliest: likeliestNextTries(m, k, n), max: m, ask: null, xLabel: `how many times in the next ${plural(whole(m), "try", "tries")}` }));
  }
  const wilsonEnds = v.wilson && pctEnds(...v.wilson), limit = v.classical === undefined ? "" : k === 0 ? pctEnds(0, v.classical)[1] : pctEnds(v.classical, 1)[0];
  const tail = given((100 - level) / 2), end = k === 0 || k === n;
  return {
    say: `“${s.name.trim() || "It happens"}”`, big: `${lo} to ${hi}`,
    lines: [
      k === 0 ? `You saw none in ${N}. That doesn't make it impossible: the true rate is ${level}% likely to be below ${hi}.`
        : k === n ? `You saw it every time in ${N}. That doesn't make it certain: the true rate is ${level}% likely to be above ${lo}.`
        : `You saw ${K} in ${N}, which is ${observed}. Allowing for luck in a count this size, the true rate is ${level}% likely to be between ${lo} and ${hi}.`,
      wilsonEnds ? `A standard method that doesn't need a starting view of the rate (Wilson's interval) gives ${wilsonEnds[0]} to ${wilsonEnds[1]}.`
        : `The classical exact method, which doesn't need a starting view of the rate, puts the limit at ${limit}.`,
      ...(v.above !== undefined ? [`Chance that the true rate is above ${typed(s.limit)}: ${chance(v.above, frac(s.limit) === 0 || frac(s.limit) === 1)}.`] : []),
    ],
    blocks, guess: null,
    working: [
      `You saw ${K} in ${N}: ${observed}.`,
      `Start with every rate from 0% to 100% equally plausible. After ${K} in ${N}, the plausible rates follow a beta curve with the two numbers ${K} + 1 = ${whole(v.a)} and ${N} − ${K} + 1 = ${whole(v.b)}.`,
      end ? `The range runs from the end you saw and leaves out the least plausible ${100 - level}% at the other end.` : `The range leaves out the least plausible ${tail}% at each end of that curve.`,
      `The chance on the next try is the curve's average: (${K} + 1) / (${N} + 2) = ${pct1(v.mean)}.`,
    ],
  };
}

const rate: Calculator<RateValues> = {
  id: "rate", fields: FIELDS.rate, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.k > s.n) out.k = `This can't be more than the total, ${given(s.n)}.`;
    if (s.more && s.k2 > s.n2) out.k2 = `This can't be more than the total, ${given(s.n2)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.number("k"), kit.number("n"),
      s.more ? kit.group(kit.number("k2"), kit.number("n2"), kit.button("Remove", () => { s.more = false; }, "k", true))
        : kit.button("New information: add more counts", () => { s.more = true; }, "k2"),
      kit.chance("limit"), kit.number("m"), kit.more("More options", kit.choice("level", "select")),
    ];
  },
};
export default rate;
