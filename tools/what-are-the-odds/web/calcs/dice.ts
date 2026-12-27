// Dice: the total, or the highest or lowest single roll.
import { diceDist, diceHighDist, diceLowDist, diceMean, diceWays, distBetween, likeliestIn, waysWith, type DiceGroup, type WholeDist } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, pct1, whole } from "../format.ts";
import type { State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { dice: { count: number; sides: number }[]; look: "total" | "high" | "low"; which: "exactly" | "least" | "most" | "between"; k: number; lo: number; hi: number }

const text = calculatorText("dice");
const MOST_DICE = 50, MOST_WAYS = 1e9;
const DIST = { total: diceDist, high: diceHighDist, low: diceLowDist };
const LABEL = { total: "the total", high: "the highest single roll", low: "the lowest single roll" };

export interface DiceValues extends WholeDist {
  max: number; value: number;
  /** Whether a value of 0 or 100% is really that, not one too close to it for the computer to tell apart. */
  exact: boolean;
  /** Every number that ties as the likeliest. */
  likeliest: number[];
  /** For the total: the average, and how many equally likely ways there are and how many fit, unless there are too many to say. */
  mean?: number; ways?: number; hits?: number;
}

const asked = (s: S): [number, number] => (s.which === "exactly" ? [s.k, s.k] : s.which === "least" ? [s.k, Infinity] : s.which === "most" ? [0, s.k] : [s.lo, s.hi]);

function compute(state: State): DiceValues {
  const s = state as S, groups = s.dice.map((d): DiceGroup => [d.count, d.sides]), d = DIST[s.look](groups), max = d.min + d.dist.length - 1;
  const [lo, hi] = asked(s), value = distBetween(d, lo, hi), ways = diceWays(groups);
  return {
    ...d, max, value, exact: (lo <= d.min && max <= hi) || max < lo || hi < d.min, likeliest: likeliestIn(d.dist).map((i) => d.min + i),
    ...(s.look === "total" ? { mean: diceMean(groups), ...(ways <= MOST_WAYS ? { ways, hits: waysWith(value, ways) } : {}) } : {}),
  };
}

const listed = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** "the likeliest is 7", "the likeliest are 10 and 11", and so on: one dice, or dice of different kinds, can tie more than two. */
function likeliestText(v: DiceValues, noun: string): string {
  const { likeliest: xs } = v, a = xs[0], b = xs.at(-1)!;
  if (xs.length === 1) return `the likeliest is ${whole(a)}`;
  if (xs.length === v.dist.length) return `every ${noun} is equally likely`;
  return `the likeliest are ${xs.length > 2 && b - a === xs.length - 1 ? `${whole(a)} to ${whole(b)}, all equally likely` : listed(xs.map(whole))}`;
}
const capital = (t: string) => t[0].toUpperCase() + t.slice(1);

function results(state: State): Answer {
  const s = state as S, v = compute(state), { min, max, value, exact } = v, [K, LO, HI] = [s.k, s.lo, s.hi].map(whole), shown = pct1(value, exact), ask = asked(s);
  const which = { exactly: `exactly ${K}`, least: `at least ${K}`, most: `at most ${K}`, between: s.lo === s.hi ? `exactly ${LO}` : `between ${LO} and ${HI}` }[s.which];
  const line = `Chance that ${LABEL[s.look]} is ${which}.`, peak = v.likeliest[0];
  // What to keep in view on a wide chart: the number asked about, or the nearer end of a stretch that lies off to one side.
  const own = s.which !== "between" ? s.k : s.lo > peak ? s.lo : s.hi < peak ? s.hi : peak;
  const each = s.look === "high"
    ? { rule: "The highest roll is x or less only if every dice shows x or less. For one dice with s sides that has a chance of x ÷ s, and for several dice the chances multiply.", step: "The chance that the highest is exactly x is the chance of “x or less” minus the chance of “x − 1 or less”." }
    : { rule: "The lowest roll is x or more only if every dice shows x or more. For one dice with s sides that has a chance of (s − x + 1) ÷ s, and for several dice the chances multiply.", step: "The chance that the lowest is exactly x is the chance of “x or more” minus the chance of “x + 1 or more”." };
  return {
    say: listed(s.dice.map((d) => `${whole(d.count)} dice with ${whole(d.sides)} sides`)), big: chance(value, exact),
    lines: [
      line,
      ...(s.which === "between" && s.lo !== s.hi ? [`Both ${LO} and ${HI} are included.`] : []),
      s.look === "total" ? `The total can be anything from ${whole(min)} to ${whole(max)}. The average is ${given(v.mean!)} and ${likeliestText(v, "total")}.` : `${capital(likeliestText(v, "value"))}.`,
      ...(v.ways !== undefined ? [`Of the ${whole(v.ways)} equally likely ways the dice can land, ${whole(v.hits!)} ${v.hits === 1 ? "gives" : "give"} this.`] : []),
    ],
    blocks: [distribution({
      pmf: (j) => v.dist[j - min] ?? 0, likeliest: v.likeliest, min, max, ask, all: s.look !== "total", own: Math.min(max, Math.max(min, own)), xLabel: LABEL[s.look], what: s.look === "total" ? "total" : "value", exact: (j) => j < min || j > max,
    })],
    working: s.look === "total" ? [
      "Each dice is equally likely to show any of its faces, and the dice don't affect each other.",
      "The calculator adds one dice at a time. The chance of each new total is the sum, over the faces of the dice just added, of the chance of the total that face would complete, divided by its number of sides.",
      `Adding up the totals asked for gives ${shown}.`,
    ] : [each.rule, each.step, `Adding up the values asked for gives ${shown}.`],
    guess: { ask: text.guess!.ask, trap: text.guess!.traps[s.look], lead: line },
  };
}

const dice: Calculator<DiceValues> = {
  id: "dice", fields: FIELDS.dice, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.dice.reduce((n, d) => n + d.count, 0) > MOST_DICE) out[`dice.${s.dice.length - 1}.count`] = `No more than ${MOST_DICE} dice in all.`;
    if (s.which === "between" && s.hi < s.lo) out.hi = `This can't be less than the "from" figure, ${given(s.lo)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.list("dice", { item: (p) => [kit.pair(kit.number(`${p}.count`), kit.number(`${p}.sides`))], add: "Add another kind of dice", remove: "Remove this kind", focus: "count" }),
      kit.choice("look"), kit.choice("which"),
      ...(s.which === "between" ? [kit.pair(kit.number("lo"), kit.number("hi"))] : [kit.number("k")]),
    ];
  },
};
export default dice;
