// Collecting a full set (the coupon collector's problem): how many picks it takes, or the chance after a number of picks.
import { distBetween, distinctDist, distinctMean, likeliestIn, rareChances, setCurve, setCurveRare, setMean, setMeanRare, type SetCurve } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { distribution, roundUp, wholeSteps } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, num, pct, pct1, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator, LineBlock, TableBlock } from "./types.ts";

interface S { thing: string; m: number; rare: "equal" | "rare"; m2: number; times: number; want: number | null; ask: "picks" | "chance"; target: Chance; n: number }

const text = calculatorText("set");
const MOST_KINDS = 60, MOST_COMMON = 30;   // with rarer kinds
const SURE = [0.5, 0.9, 0.95, 0.99];

export interface SetValues {
  k: number; mean: number;
  /** The chance after the visitor's number of picks, or after the picks in the answer. */
  value: number;
  /** Fewest picks for the target, for an even chance (and the chance they give), and for each row of the table. */
  picks?: number; median?: number; atMedian?: number; rows?: { sure: number; picks: number }[];
  /** All kinds equal, after n picks: the chance of holding 0, 1, 2, ... kinds, and the average. */
  dist?: number[]; held?: number;
  /** With rarer kinds: the chance per pick of one particular kind of each sort. */
  each?: { common: number; rare: number };
  line?: { points: [number, number][]; xMax: number };
}

const kOf = (s: S) => (s.rare === "equal" ? s.want ?? s.m : s.m);

function compute(state: State): SetValues {
  const s = state as S, { m } = s, k = kOf(s), isRare = s.rare === "rare", m1 = m - s.m2, ratio = 1 / s.times;
  const mean = isRare ? setMeanRare(m1, s.m2, ratio) : setMean(m, k), each = isRare ? { each: rareChances(m1, s.m2, ratio) } : {};
  if (s.ask === "chance" && !isRare) {
    const dist = distinctDist(s.n, m);
    return { k, mean, value: distBetween({ min: 0, dist }, k, m), dist, held: distinctMean(dist) };
  }
  const curve: SetCurve = isRare ? setCurveRare(m1, s.m2, ratio) : setCurve(m, k), most = curve.picks(0.99);
  const drawn = (n: number) => {
    const xMax = Math.max(4, roundUp(Math.max(n, most)));
    // Extra points where the curve climbs, which can be a sliver at the left.
    const xs = [...new Set([...wholeSteps(0, xMax), ...wholeSteps(0, Math.min(xMax, most)), n])].sort((a, b) => a - b);
    return { xMax, points: xs.map((x): [number, number] => [x, curve.at(x)]) };
  };
  if (s.ask === "chance") return { k, mean, value: curve.at(s.n), ...each, line: drawn(s.n) };
  const goal = frac(s.target), picks = curve.picks(goal), median = curve.picks(0.5);
  if (!Number.isFinite(picks)) return { k, mean, value: NaN, picks };
  const sure = SURE.includes(goal) ? SURE : [...SURE, goal].sort((a, b) => a - b);
  return { k, mean, value: curve.at(picks), picks, median, atMedian: curve.at(median), rows: sure.map((x) => ({ sure: x, picks: curve.picks(x) })), ...each, line: drawn(picks) };
}

const picksText = (n: number) => plural(whole(n), "pick", "picks");
/** "1 time in {this}": a whole number, or one decimal. */
const oneInText = (p: number) => given(Number((1 / p).toFixed(1)));

function results(state: State): Answer {
  const s = state as S, v = compute(state), { k, value } = v, { m } = s, [M, K] = [m, k].map(whole), thing = s.thing.trim() || "kinds", isRare = s.rare === "rare";
  const say = m === 1 ? "The only kind" : k === m ? `All ${M} ${thing}` : `${K} of the ${M} ${thing}`;
  const having = m === 1 ? "the only kind" : k === m ? `all ${M} kinds` : `at least ${K} of the ${M} kinds`;
  const mean = plural(num(v.mean), "pick", "picks");
  const exactAt = (n: number) => n < k || k === 1;   // 0% and 100% are exact only here
  const at = (n: number, x: number) => pct(x, exactAt(n));
  const curve = (n: number): LineBlock => {
    const { points, xMax } = v.line!, near = (x: number) => points.reduce((a, q) => (Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a)), end = points.at(-1)!;
    return {
      kind: "line", points, xMax, axis: "num", xLabel: "number of picks", yLabel: "chance of having them",
      mark: { x: n, y: value, text: `${at(n, value)} at ${whole(n)}` },
      text: `Line chart: the chance of having ${having} rises with the number of picks. It is ${at(n, value)} at ${picksText(n)} and ${at(...end)} at ${whole(xMax)}.`,
      tip: (x) => { const [n, y] = near(x); return `${picksText(n)}: ${at(n, y)}`; },
    };
  };
  /** The steps before the last sentence, which is `end`. */
  const working = (end: string): string[] => {
    const track = (kinds: string) => `the calculator steps through the picks one at a time, keeping track of the chance of holding each number of ${kinds}. ${end}`;
    if (isRare) {
      const { common, rare } = v.each!, some = s.m2 < m;
      return [`Each pick is ${some ? `one particular common kind with a chance of ${pct1(common)} and ` : ""}one particular rare kind with a chance of ${pct1(rare)}.`, `T${track(some ? "common and rare kinds" : "kinds").slice(1)}`];
    }
    const waits = Array.from({ length: Math.min(k, 6) }, (_, i) => `${M}/${whole(m - i)}`);
    const sum = k <= 6 ? waits.join(" + ") : `${waits[0]} + ${waits[1]} + … + ${M}/${whole(m - k + 1)}`;
    return [
      `With j kinds in hand, the chance that the next pick is a new kind is (${M} − j) ÷ ${M}.`,
      `So the wait for the next new kind averages ${M} ÷ (${M} − j) picks. Adding the waits: ${sum} = ${num(v.mean, 5)}.`,
      `For the chance, ${track("kinds")}`,
    ];
  };

  if (s.ask === "chance") {
    const exact = exactAt(s.n), N = picksText(s.n), line = `Chance of having ${having} after ${N}.`;
    // An average that rounds to every kind without being there isn't written as every kind.
    const held = v.held !== undefined && (m > 1 && num(v.held) === num(m) ? `just under ${M}` : num(v.held));
    return {
      say, big: chance(value, exact),
      lines: [
        line,
        ...(held ? [`On average you'd hold ${plural(held, "different kind", "different kinds")} by then.`] : []),
        k === m ? `On average the whole set takes ${mean}.` : `On average ${plural(K, "kind takes", "kinds take")} ${mean}.`,
      ],
      blocks: [v.dist ? distribution({ pmf: (j) => v.dist![j] ?? 0, likeliest: likeliestIn(v.dist), max: m, ask: [k, m], own: k, xLabel: `different kinds after ${N}`,
        exact: (j) => j > s.n || (j === 0 && s.n > 0) || s.n <= 1 || m === 1 }) : curve(s.n)],
      working: working(`After ${N} that chance is ${pct1(value, exact)}.`),
      guess: { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: line },
    };
  }

  const picks = v.picks!, target = typed(s.target), goal = frac(s.target);
  if (!Number.isFinite(picks)) return { none: "That would take more than 2,000,000 picks.", lines: [], blocks: [], working: [], guess: null };
  const table: TableBlock = { kind: "table", head: ["How sure", "Picks"], numeric: [1], rows: v.rows!.map((r) => [SURE.includes(r.sure) ? pct(r.sure) : target, whole(r.picks)]), own: v.rows!.findIndex((r) => r.sure === goal) };
  return {
    say, big: picksText(picks), guess: null,
    lines: [
      `For ${article(target)} ${target} chance of having ${having}.`,
      // With few kinds the median number of picks can give far more than an even chance, so "half the time" would be wrong.
      k === 1 ? "The first pick is always enough." : `On average it takes ${mean}. ${v.atMedian! < 0.55 ? "Half" : "At least half"} the time it takes ${whole(v.median!)} or fewer.`,
      ...(isRare ? [`A pick is one particular rare kind 1 time in ${oneInText(v.each!.rare)}${s.m2 >= m ? "" : oneInText(v.each!.common) === "1" ? ", while almost every pick is the common kind" : `, against 1 in ${oneInText(v.each!.common)} for a common kind`}.`]
        : k === m && m > 2 ? [`The last kind alone takes ${M} picks on average, because by then most picks are kinds you already have.`] : []),
    ],
    blocks: [curve(picks), table],
    working: working(`${whole(picks)} is the first number of picks at which the chance of ${isRare ? "the whole set" : m === 1 ? "the only kind" : k === m ? `all ${M}` : `at least ${K}`} reaches ${target}.`),
  };
}

const set: Calculator<SetValues> = {
  id: "set", fields: FIELDS.set, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {}, over = `This can't be more than the number of kinds, ${given(s.m)}.`;
    if (s.rare === "equal") { if (s.want !== null && s.want > s.m) out.want = over; }
    else if (s.m > MOST_KINDS) out.m = `With rarer kinds, this handles up to ${MOST_KINDS} kinds.`;
    else if (s.m2 > s.m) out.m2 = over;
    else if (s.m - s.m2 > MOST_COMMON) out.m2 = `With rarer kinds, this handles up to ${MOST_COMMON} common kinds.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("thing"), kit.number("m"), kit.choice("rare"), ...(s.rare === "rare" ? [kit.number("m2"), kit.number("times")] : [kit.number("want")]),
      kit.choice("ask"), s.ask === "picks" ? kit.chance("target") : kit.number("n"),
    ];
  },
};
export default set;
