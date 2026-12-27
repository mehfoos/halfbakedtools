// A rate from a count: the range the true rate could be in, and what to expect next.
import {
  alreadyBelow, betaAbove, betaBinomAtLeast, betaBinomPmf, betaHeight, betaMean, betaRange, binomPmf, chanceBelow, checksNeeded, checksNeededClassical, complement, likeliestBetaBinom, likeliestNextTries,
  nextTriesAtLeast, nextTriesPmf, noneLimit, rateAbove, rateFromCount, startingBeta, wilson, type Range, type RateFromCount,
} from "../calc.ts";
import { distribution, sample } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, pct, pct1, pctApart, pctEnds, plural, whole } from "../format.ts";
import { frac, parseChance, typed, type Chance, type State } from "../state.ts";
import { allowed, part, startAverage, VIEW_START, viewWarning } from "./_start.ts";
import type { Answer, Block, Calculator } from "./types.ts";

const FLAT_START = "These figures start from every rate being equally plausible before you counted.";

interface S { ask: "count" | "plan"; name: string; start: "none" | "earlier"; r0: Chance; w0: number; c: number; k: number; n: number; more: boolean; k2: number; n2: number; limit: Chance; m: number | null; level: string }

export interface RateValues extends RateFromCount { k: number; n: number; level: number; /** With 0 < k < n. */ wilson?: [number, number]; /** The classical one-sided limit, with none or every one. */ classical?: number; above?: number; atLeastOne?: number; /** The range from the count alone, when there is a starting view (every other figure then includes the view). */ flat?: Range }
/** How many to check. `flat`: with no starting view, when there is one. */
export interface RatePlan { a0: number; b0: number; /** 0 when the starting view is already enough. */ n: number; classical: number; flat?: number; /** The chance that the rate is below the limit after n tries, and after one fewer when that is possible and not yet enough. */ at: number; before?: number; already: boolean; rows: { c: number; n: number }[] }

function planOf(s: S): RatePlan {
  const limit = frac(s.limit), level = Number(s.level), { a: a0, b: b0 } = s.start === "earlier" ? startingBeta(frac(s.r0), s.w0) : { a: 1, b: 1 };
  // With a starting view, no checks are needed when the view alone is enough, even after c more straight away (c in c tries).
  const view = s.start === "earlier", enough = (c: number) => view && (c === 0 ? alreadyBelow(limit, level, a0, b0) : chanceBelow(limit, c, c, a0, b0) >= level / 100);
  const need = (c: number) => (enough(c) ? 0 : checksNeeded(limit, c, level, a0, b0)), n = need(s.c), after = (n: number) => chanceBelow(limit, s.c, n, a0, b0);
  return {
    a0, b0, n, classical: checksNeededClassical(limit, s.c, level), ...(view ? { flat: checksNeeded(limit, s.c, level, 1, 1) } : {}), at: after(Math.max(n, s.c)),
    ...(n > Math.max(1, s.c) ? { before: after(n - 1) } : {}), already: n === 0, rows: allowed(s.c).map((c) => ({ c, n: need(c) })),
  };
}

function countOf(s: S): RateValues {
  const k = s.k + (s.more ? s.k2 : 0), n = s.n + (s.more ? s.n2 : 0), level = Number(s.level);
  const flat = rateFromCount(k, n, level), curve = s.start === "earlier" ? startingBeta(frac(s.r0), s.w0, k, n) : null;
  return {
    k, n, level, ...flat, ...(k === 0 ? { classical: noneLimit(n, level) } : k === n ? { classical: complement(noneLimit(n, level)) } : { wilson: wilson(k, n, level) }),
    ...(s.limit.v !== null ? { above: rateAbove(k, n, frac(s.limit)) } : {}),
    ...(s.m !== null ? { atLeastOne: nextTriesAtLeast(1, s.m, k, n) } : {}),
    ...(curve ? {
      // The form of the range follows the count, whatever the view: none seen gives "below", every one seen gives "above".
      ...curve, ...betaRange(curve.a, curve.b, level, k === 0 ? "below" : k === n ? "above" : undefined), mean: betaMean(curve.a, curve.b), flat: { lo: flat.lo, hi: flat.hi },
      ...(s.limit.v !== null ? { above: betaAbove(frac(s.limit), curve.a, curve.b) } : {}), ...(s.m !== null ? { atLeastOne: betaBinomAtLeast(1, s.m, curve.a, curve.b) } : {}),
    } : {}),
  };
}
const compute = (state: State): RateValues | RatePlan => ((state as S).ask === "plan" ? planOf(state as S) : countOf(state as S));

const observations = (s: S) => plural(given(s.w0), "observation", "observations");
/** Under the answer when there is a starting view: the calculator's own line says that there is none. */
const VIEW_ASSUMPTION = "Assumes every try has the same chance and that your starting view is about the same thing as what you count.";

const checks = (n: number) => (Number.isFinite(n) ? whole(n) : "more than 1,000,000,000");

function planResults(s: S): Answer {
  const v = planOf(s), { level } = s, limit = typed(s.limit), goal = Number(level) / 100, [C, N] = [whole(s.c), whole(v.n)], view = s.start === "earlier";
  if (!Number.isFinite(v.n)) return { none: "That would take more than 1,000,000,000 checks.", lines: [], blocks: [], working: [], guess: null };
  const tries = plural(N, "try", "tries"), rows = v.rows.map((r) => [whole(r.c), r.n === 0 ? "None" : checks(r.n)]);
  const average = view ? startAverage(typed(s.r0), pct1(betaMean(v.a0, v.b0)), pct1(betaMean(v.a0, v.b0)) === pct1(frac(s.r0))) : [];
  return {
    say: `“${s.name.trim() || "It happens"}”`, big: v.already ? "No checks needed" : plural(N, "check", "checks"), assumption: view ? VIEW_ASSUMPTION : undefined,
    lines: v.already ? [
      `On your starting view alone (${typed(s.r0)}, counted as ${observations(s)}), the true rate is already ${level}% likely to be below ${limit}${s.c === 0 ? "" : `, even if it happens ${plural(C, "more time", "more times")} straight away`}.`,
      ...average,
      `With no starting view it would take ${checks(v.flat!)}. The classical method, which doesn't need a starting view, asks for ${checks(v.classical)}.`,
      "If your starting view was wrong, or came from a different setting, so is this.",
    ] : [
      s.c === 0 ? `If it doesn't happen once in ${tries}, the true rate is ${level}% likely to be below ${limit}.`
        : `If it happens no more than ${plural(C, "time", "times")} in ${tries}, the true rate is ${level}% likely to be below ${limit}.`,
      view ? `This starts from your starting view (${typed(s.r0)}, counted as ${observations(s)}). With no starting view it would take ${checks(v.flat!)}.`
        : "This starts from every rate being equally plausible before the check.",
      ...average,
      `The classical method, which doesn't need a starting view, asks for ${checks(v.classical)}: if the rate were ${limit}, so few in that many tries would happen no more than ${100 - Number(level)}% of the time.`,
      `If it happens ${s.c === 0 ? "at all" : "more often than that"} during the check, this plan gives no such assurance. Put what you saw into "The true rate, from a count" instead.`,
    ],
    blocks: [{ kind: "table", head: ["Allowed during the check", "Checks needed"], rows, numeric: [0, 1], own: v.rows.findIndex((r) => r.c === s.c) }],
    guess: null,
    working: [
      `After ${C} in n tries the plausible rates follow a beta curve with the two numbers ${part(v.a0)} + ${C} and ${part(v.b0)} + n − ${C}.`,
      v.already ? `The chance that the rate is below ${limit} rises as n grows. ${s.c === 0 ? "Before any check" : `With ${C} in ${C}, the fewest tries there can be,`} it is already ${pctApart(v.at, goal)}, so no checks are needed.`
        : v.before === undefined ? `The chance that the rate is below ${limit} rises as n grows. With ${N}, the fewest there can be, it is already ${pctApart(v.at, goal)}.`
        : `The chance that the rate is below ${limit} rises as n grows. ${N} is the first n at which it reaches ${level}%: with ${whole(v.n - 1)} it is ${pctApart(v.before, goal)}, with ${N} it is ${pctApart(v.at, goal)}.`,
      ...(s.c === 0 && !view ? [`With none seen this has a short form: the chance that the rate is at or above ${limit} is (1 − ${limit}) multiplied by itself n + 1 times.`] : []),
    ],
  };
}

function results(state: State): Answer {
  const s = state as S;
  if (s.ask === "plan") return planResults(s);
  const v = countOf(s), { k, n, level, a, b, flat } = v, [K, N] = [whole(k), whole(n)], [lo, hi] = pctEnds(v.lo, v.hi), observed = pct1(v.observed);
  const blocks: Block[] = [
    // The curve's height at x is the chance of k in n if the rate were x, which has the same shape as the beta curve.
    { kind: "density", points: sample(1, v.lo, v.hi).map((x): [number, number] => [x, flat ? betaHeight(x, a, b) : binomPmf(k, n, x)]), xMax: 1, axis: "pct", xLabel: "true rate", range: [v.lo, v.hi],
      seen: { x: v.observed, text: `you saw ${observed}` }, text: `Curve of how plausible each true rate is, from 0% to 100%. You saw ${observed}. The shaded ${level}% range runs from ${lo} to ${hi}.`,
      tip: (x) => `Chance that the true rate is above ${pct1(x)}: ${pct(flat ? betaAbove(x, a, b) : rateAbove(k, n, x))}` }];
  if (s.m !== null) {
    const m = s.m, some = chance(v.atLeastOne!, false);
    blocks.push({ kind: "h", text: "What to expect next" }, { kind: "p", text: `${flat ? VIEW_START : FLAT_START} ${pct1(v.mean) === observed ? `${flat ? "Here" : "With a count this size"} it makes almost no difference: the chance on the next try rounds to the ${observed} you saw.` : `That puts the chance on the next try at ${pct1(v.mean)}, where you saw ${observed}. The smaller the count, the more this starting point matters.`}` },
      { kind: "p", text: `In the next ${plural(whole(m), "try", "tries")}: ${article(some)} ${some} chance of at least one.` },
      distribution({ pmf: (j) => (flat ? betaBinomPmf(j, m, a, b) : nextTriesPmf(j, m, k, n)), likeliest: flat ? likeliestBetaBinom(m, a, b) : likeliestNextTries(m, k, n), max: m, ask: null, xLabel: `how many times in the next ${plural(whole(m), "try", "tries")}` }));
  }
  const wilsonEnds = v.wilson && pctEnds(...v.wilson), limit = v.classical === undefined ? "" : k === 0 ? pctEnds(0, v.classical)[1] : pctEnds(v.classical, 1)[0];
  const tail = given((100 - level) / 2), end = flat ? v.lo === 0 || v.hi === 1 : k === 0 || k === n;
  const alone = flat && pctEnds(flat.lo, flat.hi), view = flat && startingBeta(frac(s.r0), s.w0), sure = `${level}% likely to be`;
  return {
    say: `“${s.name.trim() || "It happens"}”`, big: `${lo} to ${hi}`,
    assumption: flat ? VIEW_ASSUMPTION : undefined,
    lines: [
      ...(alone ? [
        `You saw ${K} in ${N}, which is ${observed}. Together with your starting view (${typed(s.r0)}, counted as ${observations(s)}), the true rate is ${v.lo === 0 ? `${sure} below ${hi}` : v.hi === 1 ? `${sure} above ${lo}` : `${sure} between ${lo} and ${hi}`}.`,
        ...startAverage(typed(s.r0), pct1(betaMean(view!.a, view!.b)), pct1(betaMean(view!.a, view!.b)) === pct1(frac(s.r0))),
        `From the count alone, with no starting view, it would be ${k === 0 ? `below ${alone[1]}` : k === n ? `above ${alone[0]}` : `${alone[0]} to ${alone[1]}`}.`,
      ] : [k === 0 ? `You saw none in ${N}. That doesn't make it impossible: the true rate is ${level}% likely to be below ${hi}.`
        : k === n ? `You saw it every time in ${N}. That doesn't make it certain: the true rate is ${level}% likely to be above ${lo}.`
        : `You saw ${K} in ${N}, which is ${observed}. Allowing for luck in a count this size, the true rate is ${level}% likely to be between ${lo} and ${hi}.`]),
      wilsonEnds ? `A standard method that doesn't need a starting view of the rate (Wilson's interval) gives ${wilsonEnds[0]} to ${wilsonEnds[1]}.`
        : `The classical exact method, which doesn't need a starting view of the rate, puts the limit at ${limit}.`,
      ...(v.above !== undefined ? [`Chance that the true rate is above ${typed(s.limit)}: ${chance(v.above, frac(s.limit) === 0 || frac(s.limit) === 1)}.`] : []),
      ...(alone ? [viewWarning(alone[0] === lo && alone[1] === hi)] : []),
    ],
    blocks, guess: null,
    working: [
      `You saw ${K} in ${N}: ${observed}.`,
      ...(flat ? [
        `Start with every rate equally plausible, then add your starting view as if it were ${plural(given(s.w0), "earlier observation", "earlier observations")} at ${typed(s.r0)}: ${plural(part(view!.a - 1), "time", "times")} it happened and ${plural(part(view!.b - 1), "time", "times")} it didn't.`,
        `Adding what you counted, the plausible rates follow a beta curve with the two numbers 1 + ${part(view!.a - 1)} + ${K} = ${part(a)} and 1 + ${part(view!.b - 1)} + ${whole(n - k)} = ${part(b)}.`,
      ] : [`Start with every rate from 0% to 100% equally plausible. After ${K} in ${N}, the plausible rates follow a beta curve with the two numbers ${K} + 1 = ${whole(v.a)} and ${N} − ${K} + 1 = ${whole(v.b)}.`]),
      end ? `The range runs from the end you saw and leaves out the least plausible ${100 - level}% at the other end.` : `The range leaves out the least plausible ${tail}% at each end of that curve.`,
      flat ? `The chance on the next try is the curve's average: ${part(a)} / (${part(a)} + ${part(b)}) = ${pct1(v.mean)}.` : `The chance on the next try is the curve's average: (${K} + 1) / (${N} + 2) = ${pct1(v.mean)}.`,
    ],
  };
}

const rate: Calculator<RateValues | RatePlan> = {
  id: "rate", fields: FIELDS.rate, compute, results,
  // Planning needs a limit, so an empty one is filled in when the visitor turns to it.
  fix(state) { if (state.ask === "plan" && state.limit.v === null) state.limit = parseChance("1%"); },
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.ask === "plan") {
      const { v, unit } = s.limit;
      if (v === null || !(unit === "in" ? v > 1 : v > 0 && v < 100)) out.limit = unit === "in" ? "Enter a number above 1." : "Enter a number above 0 and below 100.";
      return out;
    }
    if (s.k > s.n) out.k = `This can't be more than the total, ${given(s.n)}.`;
    if (s.more && s.k2 > s.n2) out.k2 = `This can't be more than the total, ${given(s.n2)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S, start = [kit.choice("start"), ...(s.start === "earlier" ? [kit.chance("r0"), kit.number("w0")] : [])];
    if (s.ask === "plan") return [
      kit.choice("ask"), kit.text("name"), kit.chance("limit", "The rate has to be below"), kit.number("c"), ...start,
      kit.more("More options", kit.choice("level", "select", { label: "How sure do you want to be?" })),
    ];
    return [
      kit.choice("ask"), kit.text("name"), kit.number("k"), kit.number("n"),
      s.more ? kit.group(kit.number("k2"), kit.number("n2"), kit.button("Remove", () => { s.more = false; }, "k", true))
        : kit.button("New information: add more counts", () => { s.more = true; }, "k2"),
      ...start, kit.chance("limit"), kit.number("m"), kit.more("More options", kit.choice("level", "select")),
    ];
  },
};
export default rate;
