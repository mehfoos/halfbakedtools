// Drawing without putting back: the hypergeometric method.
import { binomAtLeast, binomAtMost, binomPmf, hyperAtLeast, hyperAtMost, hyperMean, hyperPmf, likeliestHyper, share } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, pct1, whole } from "../format.ts";
import type { State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { name: string; N: number; K: number; n: number; ask: "any" | "none" | "number"; k: number; which: "exactly" | "least" | "most" }

const text = calculatorText("draw");
const WHICH = { exactly: "exactly", least: "at least", most: "at most" };

export interface DrawValues {
  value: number; mean: number;
  /** The same question if each one were put back before the next draw. */
  putBack: number;
  /** Whether a value of 0 or 100% is really that, not one too close to it for the computer to tell apart. */
  exact: boolean; putBackExact: boolean;
}

/** The question as one of three kinds and a count. */
const asked = (s: S): { which: S["which"]; k: number } => (s.ask === "any" ? { which: "least", k: 1 } : s.ask === "none" ? { which: "exactly", k: 0 } : { which: s.which, k: s.k });
const rangeOf = ({ which, k }: ReturnType<typeof asked>): [number, number] => (which === "exactly" ? [k, k] : which === "least" ? [k, Infinity] : [0, k]);
/** Whether every count that can happen (from `min` to `max`), or none that can, is one asked for. */
const settled = ([lo, hi]: [number, number], min: number, max: number) => (lo <= min && max <= hi) || max < lo || hi < min;

function compute(state: State): DrawValues {
  const s = state as S, { N, K, n } = s, q = asked(s), { which, k } = q, p = share(K, N), range = rangeOf(q);
  return {
    value: which === "exactly" ? hyperPmf(k, N, K, n) : which === "least" ? hyperAtLeast(k, N, K, n) : hyperAtMost(k, N, K, n),
    mean: hyperMean(N, K, n),
    putBack: which === "exactly" ? binomPmf(k, n, p) : which === "least" ? binomAtLeast(k, n, p) : binomAtMost(k, n, p),
    exact: settled(range, Math.max(0, n - (N - K)), Math.min(n, K)),
    putBackExact: settled(range, K === N ? n : 0, K === 0 ? 0 : n),
  };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), q = asked(s), [N, K, n, k] = [s.N, s.K, s.n, q.k].map(whole), name = s.name.trim();
  const among = `among the ${K}${name ? ` “${name}”` : ""}`;
  const line = s.ask === "any" ? `Chance that at least one of the ${n} drawn is ${among}.` : s.ask === "none" ? `Chance that none of the ${n} drawn is ${among}.`
    : `Chance that ${WHICH[s.which]} ${k} of the ${n} drawn ${s.k === 1 ? "is" : "are"} ${among}.`;
  const value = pct1(v.value, v.exact);
  return {
    big: chance(v.value, v.exact),
    lines: [line, `On average ${num(v.mean)} of the ${n} would be.`, `If each one were put back before the next draw, the answer would be ${chance(v.putBack, v.putBackExact)}.`],
    blocks: [distribution({ pmf: (j) => hyperPmf(j, s.N, s.K, s.n), likeliest: likeliestHyper(s.N, s.K, s.n), max: Math.min(s.n, s.K), ask: rangeOf(q), own: Math.min(q.k, s.n, s.K), xLabel: `how many of the ${n} drawn`, exact: (j) => settled([j, j], Math.max(0, s.n - (s.N - s.K)), Math.min(s.n, s.K)) })],
    working: [
      `There are C(${N}, ${n}) equally likely ways to draw ${n} from ${N}, where C(a, b) is the number of ways to choose b things from a.`,
      `The ways that include exactly j of the ${K}: C(${K}, j) × C(${whole(s.N - s.K)}, ${n} − j).`,
      q.which === "exactly" ? `For j = ${k}: ${value}.` : `Dividing gives the chance for each j; adding the ones asked for gives ${value}.`,
    ],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
  };
}

const draw: Calculator<DrawValues> = {
  id: "draw", fields: FIELDS.draw, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.K > s.N) out.K = `This can't be more than the number in the pool, ${given(s.N)}.`;
    if (s.n > s.N) out.n = `This can't be more than the number in the pool, ${given(s.N)}.`;
    if (s.ask === "number" && s.k > s.n) out.k = `This can't be more than the number drawn, ${given(s.n)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.number("N"), kit.number("K"), kit.number("n"), kit.choice("ask"),
      ...(s.ask === "number" ? [kit.number("k"), kit.choice("which")] : []),
    ];
  },
};
export default draw;
