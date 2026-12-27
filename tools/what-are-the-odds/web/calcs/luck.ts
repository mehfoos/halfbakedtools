// Could it just be luck? How often chance alone gives a count at least as far out as the one seen, in that direction and in both. Or, before looking, which counts would be that unusual.
import { binomAsFar, binomAtLeast, binomAtMost, binomMean, binomPmf, binomRareHigh, binomRareLow, complement, likeliestBinom } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, fill, given, num, pct, pct1, pctNear, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { name: string; k: number; n: number; p0: Chance; ask: "seen" | "rare"; cut: string }

const text = calculatorText("luck");
/** Before a share of runs: "about", unless the share is a bound or exactly 100%. */
const about = (share: string) => (/^(less|more) than|^100%$/.test(share) ? share : `about ${share}`);

export interface SeenValues {
  p0: number; mean: number; exactly: number; orMore: number; orFewer: number;
  /** Which tail the headline is about, and its chance. */
  tail: "more" | "fewer"; value: number;
  /** Chance of a count this far or further from the average, either way. */
  asFar: number;
}
export interface RareValues {
  p0: number; mean: number;
  /** The most that each direction may have, as a fraction: half of what was asked for. */
  half: number;
  /** The nearest count to the average that is that unusual, its chance ("this many or more", or "or fewer"), and the chance of the count one nearer. Null when no count is. */
  high: { count: number; chance: number; next: number } | null;
  low: { count: number; chance: number; next: number } | null;
}
export type LuckValues = SeenValues | RareValues;

function rare({ n, p0: c, cut }: S): RareValues {
  const p0 = frac(c), half = Number(cut) / 200, high = binomRareHigh(n, p0, half), low = binomRareLow(n, p0, half);
  return {
    p0, mean: binomMean(n, p0), half,
    high: high <= n ? { count: high, chance: binomAtLeast(high, n, p0), next: binomAtLeast(high - 1, n, p0) } : null,
    low: low >= 0 ? { count: low, chance: binomAtMost(low, n, p0), next: binomAtMost(low + 1, n, p0) } : null,
  };
}

function seen(s: S): SeenValues {
  const { k, n, p0: c } = s, p0 = frac(c), mean = binomMean(n, p0);
  // 55 hits against an average of 100 × 55% = 55.00000000000001 is not "fewer than average".
  const tail = k >= mean * (1 - 1e-12) ? "more" : "fewer", orMore = binomAtLeast(k, n, p0), orFewer = binomAtMost(k, n, p0);
  return { p0, mean, exactly: binomPmf(k, n, p0), orMore, orFewer, tail, value: tail === "more" ? orMore : orFewer, asFar: binomAsFar(k, n, p0) };
}

const compute = (state: State): LuckValues => ((state as S).ask === "rare" ? rare(state as S) : seen(state as S));

const NOT_THE_CHANCE = "This is not the chance that it was luck. It is how often luck alone would do this. Whether to believe that something special is going on also depends on how plausible that was beforehand, and on how many other results you could have noticed instead.";
const firstStep = (p: string, N: string, p0: number) =>
  `If the chance of a hit is ${p} each time, the chance of exactly j hits in ${N} tries is (the number of ways to place j hits among ${N} tries) × ${pct1(p0)}^j × ${pct1(complement(p0))}^(${N} − j).`;

/** "What result would be unusual?" */
function rareAnswer(s: S): Answer {
  const v = rare(s), { high, low, half } = v, { n } = s, N = whole(n), p = typed(s.p0);
  const each = `${given(Number(s.cut) / 2)}%`;
  if (!high && !low) return { none: `With so few tries, no count is that unusual: by luck alone, even all ${N} happens more often than ${each} of the time, and so does none.`, lines: [], blocks: [], working: [], guess: null };
  const near = (x: number, exact = false) => pctNear(x, half, exact);
  // A chance can equal the figure exactly (1 try at 2.5%): then it isn't under it.
  const under = [high, low].some((x) => x && x.chance >= half * (1 - 1e-12)) ? "no more than" : "under";
  const more = high && (high.count === n ? `all ${N}` : `${whole(high.count)} or more`), fewer = low && (low.count === 0 ? "none" : `${whole(low.count)} or fewer`);
  const often = [high && `${more} in ${about(near(high.chance))}${low ? " of runs" : ""}`, low && `${fewer} in ${about(near(low.chance))}`].filter(Boolean).join(" and ") + (low && high ? "." : " of runs.");
  return {
    say: `“${s.name.trim() || "hits"}” in ${plural(N, "try", "tries")}`, big: [more, fewer].filter(Boolean).join(", or "), guess: null,
    lines: [
      `If the chance each time really were ${p}, luck alone would give ${often}`,
      high && low ? `Each of those is ${under} ${each}, so together they are ${under} the ${s.cut}% you asked for.`
        : `That is ${under} ${each}, half of the ${s.cut}% you asked for. In the other direction no count is that unusual.`,
      `This splits the ${s.cut}% evenly between the two ends. “How unusual is a result I saw?” counts every result at least as far from the average instead, so for a count near the edge the two can differ.`,
      `With nothing special going on, the average would be ${num(v.mean)} out of ${N}.`,
      NOT_THE_CHANCE,
    ],
    blocks: [
      { kind: "table", numeric: [1], head: [`Out of ${N}`, "Chance"], rows: [...(high ? [[more!, near(high.chance)]] : []), ...(low ? [[fewer!, near(low.chance)]] : [])] },
      distribution({ pmf: (j) => binomPmf(j, n, v.p0), likeliest: likeliestBinom(n, v.p0), max: n, ask: null, xLabel: `how many out of ${N}` }),
    ],
    working: [
      firstStep(p, N, v.p0),
      ...(high ? [`Counting down from ${N}, ${whole(high.count)} is the last count whose “this many or more” chance is ${under} ${each}: it is ${near(high.chance)}, and for ${whole(high.count - 1)} or more it is ${near(high.next, high.count === 1)}.`] : []),
      ...(low ? [`Counting up from 0, ${whole(low.count)} is the last count whose “this many or fewer” chance is ${under} ${each}: it is ${near(low.chance)}, and for ${whole(low.count + 1)} or fewer it is ${near(low.next, low.count + 1 === n)}.`] : []),
    ],
  };
}

function results(state: State): Answer {
  const s = state as S;
  if (s.ask === "rare") return rareAnswer(s);
  const v = seen(s), { k, n } = s, [K, N, p] = [whole(k), whole(n), typed(s.p0)], more = v.tail === "more", name = s.name.trim() || "hits";
  // "0 or more" and "n or fewer" are certain; nothing else is, however close.
  const sure = { more: k === 0, fewer: k === n }, often = pct(v.value, sure[v.tail]);
  // Every count there is lies this far from the average only when binomAsFar gives exactly 1.
  const both = v.asFar === 1, all = more && k === n, none = !more && k === 0, count = all ? `all ${N}` : none ? `none out of ${N}` : `${K} or ${v.tail} out of ${N}`;
  return {
    say: `“${name}”: ${K} out of ${N}`, big: chance(v.value, sure[v.tail]),
    lines: [
      `If the chance each time really were ${p}, you'd see ${count} in ${about(often)} of runs.`,
      `Counting both directions, a count this far or further from the average turns up in ${about(pct(v.asFar, both))} of runs. Use this figure if a result just as far the other way would have struck you too.`,
      `With nothing special going on, the average would be ${num(v.mean)} out of ${N}.`,
      NOT_THE_CHANCE,
    ],
    blocks: [
      { kind: "table", numeric: [1], own: more ? 1 : 2, head: [`Out of ${N}`, "Chance"],
        rows: [[`Exactly ${K}`, chance(v.exactly, false)], [`${K} or more`, chance(v.orMore, sure.more)], [`${K} or fewer`, chance(v.orFewer, sure.fewer)], ["This far from the average, either way", chance(v.asFar, both)]] },
      distribution({ pmf: (j) => binomPmf(j, n, v.p0), likeliest: likeliestBinom(n, v.p0), max: n, ask: more ? [k, n] : [0, k], own: k, xLabel: `how many out of ${N}` }),
    ],
    guess: { ask: fill(all ? text.guess!.askAll! : none ? text.guess!.askNone! : more ? text.guess!.ask : text.guess!.askFewer!, { k: K, n: N }), trap: text.guess!.traps.any },
    working: [
      firstStep(p, N, v.p0),
      `Adding that up for j = ${more ? `${K} to ${N}` : `0 to ${K}`} gives ${pct1(v.value, sure[v.tail])}.`,
    ],
  };
}

const luck: Calculator<LuckValues> = {
  id: "luck", fields: FIELDS.luck, compute, results,
  check(state): Record<string, string> {
    const s = state as S;
    return s.ask === "seen" && s.k > s.n ? { k: `This can't be more than the number of tries, ${given(s.n)}.` } : {};
  },
  form(state, kit) {
    const rare = (state as S).ask === "rare";
    return [kit.text("name"), rare ? null : kit.number("k"), kit.number("n"), kit.chance("p0"), kit.choice("ask"), rare ? kit.choice("cut") : null];
  },
};
export default luck;
