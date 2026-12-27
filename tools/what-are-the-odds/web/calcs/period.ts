// A count over time: the range the true rate could be in, and how many to expect in a coming stretch.
import {
  gammaInv, gammaMean, gammaPoisAtLeast, gammaPoisMean, gammaPoisPmf, gammaPoisRange, gammaRange, likeliestGammaPois, likeliestNextPeriod, nextPeriodAtLeast, nextPeriodMean, nextPeriodPmf, nextPeriodRange,
  rateOverTime, startingGamma, watchNeeded, type GammaCurve, type Range, type RateOverTime,
} from "../calc.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, num, numEnds, plural, roundedUp, stretch, whole } from "../format.ts";
import type { State } from "../state.ts";
import { allowed, part, startAverage, VIEW_START, viewWarning } from "./_start.ts";
import type { Answer, Calculator } from "./types.ts";

const FLAT_START = "These figures start from every rate being equally plausible before you counted.";

interface S { ask: "count" | "plan"; name: string; start: "none" | "earlier"; r0: number; w0: number; limit: number; c: number; k: number; T: number; unit: string; t: number; m: number | null; level: string }

export interface PeriodValues extends RateOverTime { level: number; none: number; range: [number, number]; orMore?: number; /** With a starting view: its curve, and the range from the count alone (every figure but `observed`, `exactLo` and `exactHi` then includes the view). */ curve?: GammaCurve; flat?: Range }
/** How long to watch. `flat`: with no starting view, when there is one. */
export interface PeriodPlan { shape0: number; rate0: number; time: number; flat?: number; /** What (rate0 + T) x limit has to reach. */ reach: number; rows: { c: number; time: number }[] }

function planOf(s: S): PeriodPlan {
  const level = Number(s.level), { shape: shape0, rate: rate0 } = s.start === "earlier" ? startingGamma(s.r0, s.w0) : { shape: 1, rate: 0 };
  const need = (c: number) => watchNeeded(s.limit, c, level, shape0, rate0);
  return {
    shape0, rate0, time: need(s.c), reach: gammaInv(level / 100, shape0 + s.c, 1), rows: allowed(s.c).map((c) => ({ c, time: need(c) })),
    ...(s.start === "earlier" ? { flat: watchNeeded(s.limit, s.c, level, 1, 0) } : {}),
  };
}

function countOf(s: S): PeriodValues {
  const level = Number(s.level), known = rateOverTime(s.k, s.T, level);
  if (s.start === "earlier") {
    const curve = startingGamma(s.r0, s.w0, s.k, s.T), { shape, rate } = curve;
    return {
      // The form of the range follows the count, whatever the view: none seen gives "below".
      ...known, ...gammaRange(shape, rate, level, s.k === 0 ? "below" : undefined), mean: gammaMean(shape, rate), curve, flat: { lo: known.lo, hi: known.hi },
      level, none: gammaPoisPmf(0, shape, rate, s.t), range: gammaPoisRange(shape, rate, s.t, level), ...(s.m !== null ? { orMore: gammaPoisAtLeast(s.m, shape, rate, s.t) } : {}),
    };
  }
  return {
    ...known, level, none: nextPeriodPmf(0, s.k, s.T, s.t), range: nextPeriodRange(s.k, s.T, s.t, level),
    ...(s.m !== null ? { orMore: nextPeriodAtLeast(s.m, s.k, s.T, s.t) } : {}),
  };
}

const compute = (state: State): PeriodValues | PeriodPlan => ((state as S).ask === "plan" ? planOf(state as S) : countOf(state as S));

/** Under the answer when there is a starting view: the calculator's own line says that there is none. */
const VIEW_ASSUMPTION = "Assumes events come independently at a steady average rate and that your starting view is about the same thing as what you count.";
/** The length of the record a starting view counts as: "a 2-year record". */
const record = (s: S, unit: string) => `${article(given(s.w0))} ${given(s.w0)}-${unit} record`;
/** A unit typed in the singular, after a number: "1 year", "2.3 years". "shift of the night crew" becomes "shifts of the night crew". */
const lengthOf = (time: number, unit: string, sf = 3) => {
  const [, first, rest] = /^(.*?)( (?:of|in|per|on) .*)?$/.exec(unit)!;
  const many = /[^s]s$/.test(first) || first.length < 2 ? first : /[^aeiou]y$/.test(first) ? `${first.slice(0, -1)}ies` : /(s|x|z|ch|sh)$/.test(first) ? `${first}es` : `${first}s`;
  return plural(num(time, sf), unit, many + (rest ?? ""));
};

function planResults(s: S): Answer {
  const v = planOf(s), { level } = s, unit = s.unit.trim() || "unit", [C, limit] = [whole(s.c), given(s.limit)], view = s.start === "earlier", reach = num(v.reach, 4);
  // A time that is needed is rounded up at its last shown figure, so that the printed length still reaches the target.
  const long = (time: number, sf = 3) => lengthOf(roundedUp(time, sf), unit, sf), average = view ? startAverage(`${given(s.r0)}`, `${num(gammaMean(v.shape0, v.rate0))} per ${unit}`, num(gammaMean(v.shape0, v.rate0)) === num(s.r0)) : [];
  return {
    say: `“${s.name.trim() || "Events"}”`, big: v.time === 0 ? "No watching needed" : long(v.time), assumption: view ? VIEW_ASSUMPTION : undefined,
    lines: v.time === 0 ? [
      `On your starting view alone (${given(s.r0)} per ${unit}, counted as ${record(s, unit)}), the true rate is already ${level}% likely to be below ${limit} per ${unit}${s.c === 0 ? "" : `, even if ${C} more ${s.c === 1 ? "happens" : "happen"} straight away`}.`,
      ...average,
      `With no starting view, and by the classical method, it would take ${long(v.flat!)}.`,
      "If your starting view was wrong, or came from a different setting, so is this.",
    ] : [
      s.c === 0 ? `If none happens in that time, the true rate is ${level}% likely to be below ${limit} per ${unit}.`
        : `If no more than ${C} ${s.c === 1 ? "happens" : "happen"} in that time, the true rate is ${level}% likely to be below ${limit} per ${unit}.`,
      view ? `This starts from your starting view (${given(s.r0)} per ${unit}, counted as ${record(s, unit)}). With no starting view, and by the classical method, it would take ${long(v.flat!)}.`
        : "This starts from every rate being equally plausible before you watch. The classical method, which doesn't need a starting view, gives the same length.",
      ...average,
      `If ${s.c === 0 ? "any happens" : "more happen than that"} while you watch, this plan gives no such assurance. Put what you saw into "The true rate, from a count" instead.`,
    ],
    blocks: [{ kind: "table", head: ["Allowed while you watch", "Time needed"], rows: v.rows.map((r) => [whole(r.c), r.time === 0 ? "None" : long(r.time)]), numeric: [0, 1], own: v.rows.findIndex((r) => r.c === s.c) }],
    guess: null,
    working: [
      `After ${C} in a time T the plausible rates follow a gamma curve with shape ${part(v.shape0)} + ${C} and rate ${view ? `${given(s.w0)} + T` : "T"}.`,
      `The chance that the rate is below ${limit} rises as T grows, and reaches ${level}% when ${view ? `(${given(s.w0)} + T)` : "T"} × ${limit} = ${reach}. That number is the value which a gamma curve with that shape, and rate 1, has ${level}% of its weight below.`,
      v.time === 0 ? `${reach} ÷ ${limit} − ${given(s.w0)} is not above 0, so no watching is needed.` : `So T = ${reach} ÷ ${limit}${view ? ` − ${given(s.w0)}` : ""} = ${long(v.time, 4)}${roundedUp(v.time, 4) > v.time ? ", rounded up in its last figure so that it is long enough" : ""}.`,
    ],
  };
}

function results(state: State): Answer {
  const s = state as S;
  if (s.ask === "plan") return planResults(s);
  const v = countOf(s), { curve, flat } = v, { k, T, t, m } = s, { level } = v, unit = s.unit.trim() || "unit";
  const [lo, hi] = numEnds(v.lo, v.hi), exactEnds = numEnds(v.exactLo, v.exactHi), [K, observed] = [whole(k), num(v.observed)], counted = stretch(T, unit), coming = `${given(t)}-${unit} stretch`, [from, to] = v.range.map(whole);
  const alone = flat && numEnds(flat.lo, flat.hi), view = curve && startingGamma(s.r0, s.w0), seen = part((view?.shape ?? 1) - 1);
  return {
    say: `“${s.name.trim() || "Events"}”`, big: `${lo} to ${hi} per ${unit}`,
    assumption: curve ? VIEW_ASSUMPTION : undefined,
    lines: [
      ...(alone ? [
        `You saw ${K} in ${counted}, which is ${observed} per ${unit}. Together with your starting view (${given(s.r0)} per ${unit}, counted as ${record(s, unit)}), the true rate is ${level}% likely to be ${v.lo === 0 ? `below ${hi}` : `between ${lo} and ${hi}`} per ${unit}.`,
        ...startAverage(`${given(s.r0)}`, `${num(gammaMean(view!.shape, view!.rate))} per ${unit}`, num(gammaMean(view!.shape, view!.rate)) === num(s.r0)),
        `From the count alone, with no starting view, it would be ${k === 0 ? `below ${alone[1]}` : `${alone[0]} to ${alone[1]}`} per ${unit}.`,
      ] : [k === 0 ? `You saw none in ${counted}. That doesn't make it impossible: the true rate is ${level}% likely to be below ${hi} per ${unit}.`
        : `You saw ${K} in ${counted}, which is ${observed} per ${unit}. Allowing for luck, the true rate is ${level}% likely to be between ${lo} and ${hi} per ${unit}.`]),
      // With none, the flat start's limit and the classical one-sided limit are the same number: -ln(1 - level) / T.
      `The classical exact method, which doesn't need a starting view of the rate, gives ${k === 0 ? "the same limit" : `${exactEnds[0]} to ${exactEnds[1]}`}.`,
      ...(alone ? [viewWarning(alone[0] === lo && alone[1] === hi)] : []),
    ],
    blocks: [
      { kind: "h", text: "What to expect next" },
      { kind: "p", text: `${curve ? VIEW_START : FLAT_START} ${num(v.mean) === observed ? `${curve ? "Here" : "With a count this size"} it makes almost no difference: the average rate rounds to the ${observed} per ${unit} you saw.` : `That puts the average rate at ${num(v.mean)} per ${unit}, where you saw ${observed} per ${unit}. The smaller the count, the more this starting point matters.`}` },
      { kind: "p", text: `In the coming ${coming}: ${from === to ? from : `between ${from} and ${to}`}, with a chance of at least ${level}%.` },
      { kind: "p", text: `Chance of none: ${chance(v.none, false)}.` },
      ...(m !== null ? [{ kind: "p" as const, text: `Chance of ${whole(m)} or more: ${chance(v.orMore!, m === 0)}.` }] : []),
      distribution({ pmf: (j) => (curve ? gammaPoisPmf(j, curve.shape, curve.rate, t) : nextPeriodPmf(j, k, T, t)), likeliest: curve ? likeliestGammaPois(curve.shape, curve.rate, t) : likeliestNextPeriod(k, T, t), ask: m === null ? null : [m, Infinity], own: m ?? undefined, xLabel: `how many in the coming ${coming}` }),
    ],
    guess: null,
    working: [
      `You saw ${K} in ${counted}: ${observed} per ${unit}.`,
      ...(curve ? [
        `Start with every rate equally plausible, then add your starting view as if it were ${record(s, unit)} at ${given(s.r0)} per ${unit}: ${plural(seen, "event", "events")}.`,
        `Adding what you counted, the plausible rates follow a gamma curve with shape 1 + ${seen} + ${K} = ${part(curve.shape)} and rate ${given(s.w0)} + ${given(T)} = ${part(curve.rate)}.`,
      ] : [`Start with every rate equally plausible. After ${plural(K, "event", "events")} in ${counted}, the plausible rates follow a gamma curve with shape ${K} + 1 = ${whole(k + 1)} and rate ${given(T)}.`]),
      v.lo === 0 ? `The range runs from zero and leaves out the least plausible ${100 - level}% at the top.` : `The range leaves out the least plausible ${given((100 - level) / 2)}% at each end.`,
      `For the coming ${coming}, every plausible rate is tried in turn and weighted by how plausible it is. That gives a wider spread than using one rate would.`,
    ],
  };
}

const period: Calculator<PeriodValues | PeriodPlan> = {
  id: "period", fields: FIELDS.period, compute, results,
  // Lengths of time and predicted counts beyond these are too small or too large to write out.
  check(state) {
    const s = state as S, out: Record<string, string> = {}, off = (x: number) => x > 0 && (x < 1e-6 || x > 1e9);
    const view = s.start === "earlier" && s.r0 >= 0 && s.w0 > 0 ? startingGamma(s.r0, s.w0, s.k, s.T) : null;
    if (view && startingGamma(s.r0, s.w0).shape > 1 + 1e9) out.r0 = "This makes the earlier record more than 1,000,000,000 events. Enter a smaller number.";
    if (s.ask === "plan") return out;
    if (off(s.T)) out.T = "Enter a number from 0.000001 to 1,000,000,000.";
    if (off(s.t)) out.t = "Enter a number from 0.000001 to 1,000,000,000.";
    else if (s.T > 0 && !out.T && !out.r0 && (view ? gammaPoisMean(view.shape, view.rate, s.t) : nextPeriodMean(s.k, s.T, s.t)) > 1e9) out.t = "This is too long to predict from the time you counted. Enter a smaller number.";
    return out;
  },
  form(state, kit) {
    const s = state as S, start = [kit.choice("start"), ...(s.start === "earlier" ? [kit.number("r0"), kit.number("w0")] : [])];
    if (s.ask === "plan") return [
      kit.choice("ask"), kit.text("name"), kit.text("unit"), kit.number("limit"), kit.number("c"), ...start,
      kit.more("More options", kit.choice("level", "select", { label: "How sure do you want to be?" })),
    ];
    return [kit.choice("ask"), kit.text("name"), kit.number("k"), kit.pair(kit.number("T"), kit.text("unit")), ...start, kit.number("t"), kit.number("m"), kit.more("More options", kit.choice("level", "select"))];
  },
};
export default period;
