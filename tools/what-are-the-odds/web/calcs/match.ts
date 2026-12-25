// A coincidence: the chance that at least two in a group share a value (the birthday problem).
import { complement, expectedPairs, pairs, peopleFor, shared, sharedMine } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { wholeSteps } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, num, pct, pct1, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { thing: string; n: number; d: number; target: Chance }

const text = calculatorText("match");

export interface MatchValues {
  any: number; none: number; /** One particular value among the others; not for a group of one. */ mine?: number; pairs: number; matching: number;
  /** Smallest group for the target chance. */
  needed?: number;
  xMax: number; line: [number, number][];
}

function compute(state: State): MatchValues {
  const { n, d, target } = state as S, any = shared(n, d), most = peopleFor(0.99, d), xMax = Math.max(2 * n, most);
  // Extra points where the curve climbs, which can be a sliver at the left when the group is far bigger than it needs to be.
  const xs = [...new Set([...wholeSteps(0, xMax), ...wholeSteps(0, most)])].sort((a, b) => a - b);
  return {
    any, none: complement(any), ...(n >= 2 ? { mine: sharedMine(n - 1, d) } : {}), pairs: pairs(n), matching: expectedPairs(n, d), xMax,
    ...(target.v !== null ? { needed: peopleFor(frac(target), d) } : {}),
    line: xs.map((x) => [x, shared(x, d)]),
  };
}

const a = (thing: string) => `${/^[aeio]|^u(?!ni|s[ae]|k\b)/i.test(thing) ? "an" : "a"} ${thing}`;
function ordinal(n: number): string {
  const end = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return whole(n) + end;
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), { n, d } = s, [N, D] = [whole(n), whole(d)], thing = s.thing.trim() || "value";
  const known = (x: number) => x <= 1 || x > d;   // 0% and 100% are exact only here
  const exact = known(n), big = chance(v.any, exact), mine = v.mine === undefined ? "" : chance(v.mine, d === 1), line = `Chance that at least two of the ${N} share ${a(thing)}.`;
  const none = pct1(v.none, exact), P = whole(v.pairs);
  return {
    big, guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
    lines: [
      line,
      `There ${P === "1" ? "is" : "are"} ${plural(P, "different pair", "different pairs")} among ${N}, and each pair is a chance of a match. On average there would be ${plural(num(v.matching), "matching pair", "matching pairs")}.`,
      // "only" would be false for a group of two, or once both chances are nearly certain.
      ...(v.mine !== undefined ? [`The chance that ${n === 2 ? "the other one" : `any of the other ${whole(n - 1)}`} has one particular ${thing}, such as yours, is ${v.mine < v.any && mine !== big ? "only " : ""}${mine}.`] : []),
      ...(v.needed !== undefined ? [`For ${article(typed(s.target))} ${typed(s.target)} chance of a match, the group needs ${whole(v.needed)} or more.`] : []),
    ],
    blocks: [{
      kind: "line", points: v.line, xMax: v.xMax, axis: "num", xLabel: "how many in the group", yLabel: "chance of a match",
      mark: { x: n, y: v.any, text: `${pct(v.any, exact)} at ${N}` },
      text: `Line chart: the chance of a match rises with the size of the group. It is ${pct(v.any, exact)} at ${N} and ${pct(shared(v.xMax, d), known(v.xMax))} at ${whole(v.xMax)}.`,
      tip: (x) => { const g = Math.round(x); return `${whole(g)} in the group: ${pct(shared(g, d), known(g))}`; },
    }],
    working: [
      ["Work out the chance that nobody matches.",
        ...(n >= 2 ? [`The second has to miss the first: (${D} − 1) / ${D}.`] : []),
        ...(n >= 3 && d >= 2 ? [`The third has to miss both: (${D} − 2) / ${D}.`] : []),
        ...(n >= 4 && d >= 2 ? [`And so on, up to the ${ordinal(n)}.`] : [])].join(" "),
      ...(n >= 3 ? [`Multiplying those ${whole(n - 1)} fractions gives ${none}.`] : []),
      `So the chance of at least one match is 100% − ${none} = ${pct1(v.any, exact)}.`,
    ],
  };
}

const match: Calculator<MatchValues> = {
  id: "match", fields: FIELDS.match, compute, results,
  form: (_state, kit) => [kit.text("thing"), kit.number("n"), kit.number("d"), kit.chance("target")],
};
export default match;
