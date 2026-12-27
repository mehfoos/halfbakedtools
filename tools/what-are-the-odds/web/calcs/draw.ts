// Drawing without putting back: the hypergeometric method. Also how many to draw for a target chance.
import { binomAtLeast, binomAtMost, binomBetween, binomPmf, drawsForAtLeast, hyperAtLeast, hyperAtMost, hyperBetween, hyperMean, hyperPmf, likeliestHyper, share } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, num, pct1, pctNear, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import { askedFor, bothIncluded, countInputs, countProblems, inWords, plain, type Counts } from "./_between.ts";
import type { Answer, Calculator } from "./types.ts";

interface S extends Counts { name: string; N: number; K: number; n: number; ask: "any" | "none" | "number" | "draws"; target: Chance; need: number }

const text = calculatorText("draw");

export interface DrawValues {
  /** The chance; for "draws" the number of draws. */
  value: number;
  /** "Draws" only: the chance with that many draws, and with one fewer. */
  draws?: { at: number; below: number };
  /** The average number of the kind among those drawn. */
  mean: number;
  /** The same question if each one were put back before the next draw. Not for "draws". */
  putBack?: number;
  /** Whether a value of 0 or 100% is really that, not one too close to it for the computer to tell apart. */
  exact?: boolean; putBackExact?: boolean;
}

/** The question as one of the four kinds, with its counts. */
const asked = (s: S): Counts => (s.ask === "any" ? { ...s, which: "least", k: 1 } : s.ask === "none" ? { ...s, which: "exactly", k: 0 } : s);
/** Whether every count that can happen (from `min` to `max`), or none that can, is one asked for. */
const settled = ([lo, hi]: [number, number], min: number, max: number) => (lo <= min && max <= hi) || max < lo || hi < min;

function compute(state: State): DrawValues {
  const s = plain(state as S), { N, K } = s;
  if (s.ask === "draws") {
    const m = drawsForAtLeast(s.need, frac(s.target), N, K);
    return { value: m, draws: { at: hyperAtLeast(s.need, N, K, m), below: hyperAtLeast(s.need, N, K, m - 1) }, mean: hyperMean(N, K, m) };
  }
  const { n } = s, q = asked(s), { which, k, lo, hi } = q, p = share(K, N), range = askedFor(q);
  return {
    value: which === "exactly" ? hyperPmf(k, N, K, n) : which === "least" ? hyperAtLeast(k, N, K, n) : which === "most" ? hyperAtMost(k, N, K, n) : hyperBetween(lo, hi, N, K, n),
    mean: hyperMean(N, K, n),
    putBack: which === "exactly" ? binomPmf(k, n, p) : which === "least" ? binomAtLeast(k, n, p) : which === "most" ? binomAtMost(k, n, p) : binomBetween(lo, hi, n, p),
    exact: settled(range, Math.max(0, n - (N - K)), Math.min(n, K)),
    putBackExact: settled(range, K === N ? n : 0, K === 0 ? 0 : n),
  };
}

function results(state: State): Answer {
  const s = plain(state as S), v = compute(state);
  if (s.ask === "draws") return drawsAnswer(s, v);
  const q = asked(s), [N, K, n, k] = [s.N, s.K, s.n, q.k].map(whole), name = s.name.trim();
  const among = `among the ${K}${name ? ` “${name}”` : ""}`;
  const line = s.ask === "any" ? `Chance that at least one of the ${n} drawn is ${among}.` : s.ask === "none" ? `Chance that none of the ${n} drawn is ${among}.`
    : `Chance that ${inWords(s)} of the ${n} drawn ${s.which !== "between" && s.k === 1 ? "is" : "are"} ${among}.`;
  const value = pct1(v.value, v.exact);
  return {
    big: chance(v.value, v.exact),
    lines: [line, ...(s.ask === "number" ? bothIncluded(s) : []), `On average ${num(v.mean)} of the ${n} would be.`, `If each one were put back before the next draw, the answer would be ${chance(v.putBack!, v.putBackExact)}.`],
    blocks: [distribution({ pmf: (j) => hyperPmf(j, s.N, s.K, s.n), likeliest: likeliestHyper(s.N, s.K, s.n), max: Math.min(s.n, s.K), ask: askedFor(q), own: (q.which === "between" ? [q.lo, q.hi] : [q.k]).map((x) => Math.min(x, s.n, s.K)), xLabel: `how many of the ${n} drawn`, exact: (j) => settled([j, j], Math.max(0, s.n - (s.N - s.K)), Math.min(s.n, s.K)) })],
    working: [
      `There are C(${N}, ${n}) equally likely ways to draw ${n} from ${N}, where C(a, b) is the number of ways to choose b things from a.`,
      `The ways that include exactly j of the ${K}: C(${K}, j) × C(${whole(s.N - s.K)}, ${n} − j).`,
      q.which === "exactly" ? `For j = ${k}: ${value}.` : q.which === "between" ? `Dividing gives the chance for each j; adding those for j from ${whole(q.lo)} to ${whole(q.hi)} gives ${value}.` : `Dividing gives the chance for each j; adding the ones asked for gives ${value}.`,
    ],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
  };
}

/** "How many to draw". */
function drawsAnswer(s: S, v: DrawValues): Answer {
  const target = typed(s.target), goal = frac(s.target), name = s.name.trim(), [N, K, need, m, before] = [s.N, s.K, s.need, v.value, v.value - 1].map(whole);
  // Certain only once too few are left behind to hold back what is needed; none at all while fewer are drawn than needed.
  const at = pctNear(v.draws!.at, goal, v.value >= s.N - s.K + s.need), below = pctNear(v.draws!.below, goal, v.value <= s.need);
  return {
    big: plural(m, "draw", "draws"), blocks: [], guess: null,
    lines: [
      `For ${article(target)} ${target} chance of at least ${need}${name ? ` of “${name}”` : ""} from a pool of ${N} holding ${K}.`,
      `Drawing ${m} gives ${at}.${v.value > s.need ? ` Drawing ${before} gives ${below}.` : ""}`,
      ...(v.value === s.N ? ["That is the whole pool."] : []),
    ],
    working: [
      `The chance of at least ${need} rises with every extra draw.`,
      `${m} is the first number of draws where it reaches ${target}: with ${plural(before, "draw", "draws")} it is ${below}, with ${m} it is ${at}.`,
    ],
  };
}

const draw: Calculator<DrawValues> = {
  id: "draw", fields: FIELDS.draw, compute, results,
  check(state) {
    const s = state as S, out = s.ask === "number" ? countProblems(s, s.n, `This can't be more than the number drawn, ${given(s.n)}.`) : {} as Record<string, string>;
    if (s.K > s.N) out.K = `This can't be more than the number in the pool, ${given(s.N)}.`;
    if (s.ask === "draws") { if (s.need > s.K) out.need = `The pool only holds ${given(s.K)} of them.`; }
    else if (s.n > s.N) out.n = `This can't be more than the number in the pool, ${given(s.N)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.number("N"), kit.number("K"), s.ask === "draws" ? null : kit.number("n"), kit.choice("ask"),
      ...(s.ask === "number" ? countInputs(kit, s.which) : s.ask === "draws" ? [kit.number("need"), kit.chance("target")] : []),
    ];
  },
};
export default draw;
