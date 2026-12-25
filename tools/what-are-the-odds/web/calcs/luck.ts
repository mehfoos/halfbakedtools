// Could it just be luck? How often chance alone gives a count at least as far out as the one seen, in that direction and in both.
import { binomAsFar, binomAtLeast, binomAtMost, binomMean, binomPmf, complement, likeliestBinom } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, fill, given, num, pct, pct1, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { name: string; k: number; n: number; p0: Chance }

const text = calculatorText("luck");
/** Before a share of runs: "about", unless the share is a bound or exactly 100%. */
const about = (share: string) => (/^(less|more) than|^100%$/.test(share) ? share : `about ${share}`);

export interface LuckValues {
  p0: number; mean: number; exactly: number; orMore: number; orFewer: number;
  /** Which tail the headline is about, and its chance. */
  tail: "more" | "fewer"; value: number;
  /** Chance of a count this far or further from the average, either way. */
  asFar: number;
}

function compute(state: State): LuckValues {
  const { k, n, p0: c } = state as S, p0 = frac(c), mean = binomMean(n, p0);
  // 55 hits against an average of 100 × 55% = 55.00000000000001 is not "fewer than average".
  const tail = k >= mean * (1 - 1e-12) ? "more" : "fewer", orMore = binomAtLeast(k, n, p0), orFewer = binomAtMost(k, n, p0);
  return { p0, mean, exactly: binomPmf(k, n, p0), orMore, orFewer, tail, value: tail === "more" ? orMore : orFewer, asFar: binomAsFar(k, n, p0) };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), { k, n } = s, [K, N, p] = [whole(k), whole(n), typed(s.p0)], more = v.tail === "more", name = s.name.trim() || "hits";
  // "0 or more" and "n or fewer" are certain; nothing else is, however close.
  const sure = { more: k === 0, fewer: k === n }, often = pct(v.value, sure[v.tail]);
  // Every count there is lies this far from the average only when binomAsFar gives exactly 1.
  const both = v.asFar === 1, all = more && k === n, none = !more && k === 0, seen = all ? `all ${N}` : none ? `none out of ${N}` : `${K} or ${v.tail} out of ${N}`;
  return {
    say: `“${name}”: ${K} out of ${N}`, big: chance(v.value, sure[v.tail]),
    lines: [
      `If the chance each time really were ${p}, you'd see ${seen} in ${about(often)} of runs.`,
      `Counting both directions, a count this far or further from the average turns up in ${about(pct(v.asFar, both))} of runs. Use this figure if a result just as far the other way would have struck you too.`,
      `With nothing special going on, the average would be ${num(v.mean)} out of ${N}.`,
      "This is not the chance that it was luck. It is how often luck alone would do this. Whether to believe that something special is going on also depends on how plausible that was beforehand, and on how many other results you could have noticed instead.",
    ],
    blocks: [
      { kind: "table", numeric: [1], own: more ? 1 : 2, head: [`Out of ${N}`, "Chance"],
        rows: [[`Exactly ${K}`, chance(v.exactly, false)], [`${K} or more`, chance(v.orMore, sure.more)], [`${K} or fewer`, chance(v.orFewer, sure.fewer)], ["This far from the average, either way", chance(v.asFar, both)]] },
      distribution({ pmf: (j) => binomPmf(j, n, v.p0), likeliest: likeliestBinom(n, v.p0), max: n, ask: more ? [k, n] : [0, k], own: k, xLabel: `how many out of ${N}` }),
    ],
    guess: { ask: fill(all ? text.guess!.askAll! : none ? text.guess!.askNone! : more ? text.guess!.ask : text.guess!.askFewer!, { k: K, n: N }), trap: text.guess!.traps.any },
    working: [
      `If the chance of a hit is ${p} each time, the chance of exactly j hits in ${N} tries is (the number of ways to place j hits among ${N} tries) × ${pct1(v.p0)}^j × ${pct1(complement(v.p0))}^(${N} − j).`,
      `Adding that up for j = ${more ? `${K} to ${N}` : `0 to ${K}`} gives ${pct1(v.value, sure[v.tail])}.`,
    ],
  };
}

const luck: Calculator<LuckValues> = {
  id: "luck", fields: FIELDS.luck, compute, results,
  check(state): Record<string, string> {
    const s = state as S;
    return s.k > s.n ? { k: `This can't be more than the number of tries, ${given(s.n)}.` } : {};
  },
  form(_, kit) {
    return [kit.text("name"), kit.number("k"), kit.number("n"), kit.chance("p0")];
  },
};
export default luck;
