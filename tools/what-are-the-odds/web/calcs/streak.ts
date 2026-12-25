// A run in a row: the chance of a streak turning up somewhere in a series of tries.
import { complement, power, streak as streakChance, streakWait } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { FIELDS } from "../fields.ts";
import { chance, num, pct1, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { name: string; p: Chance; r: number; n: number; kind: "success" | "either" }

const text = calculatorText("streak");
const MOST_STEPS = 2e7;      // tries × streak length that "either" can step through without a long wait
const LONGEST_WAIT = 1e15;   // above this an average wait is only bounded, not written out

export interface StreakValues {
  /** NaN when the series is too long to work out. */
  value: number; never: number;
  /** Chance that any r tries in a row are all hits, and all misses. */
  run: number; missRun: number;
  /** Average tries until the first run; only for runs of hits. */
  wait?: number;
  /** The same chance for streaks up to two shorter and two longer. */
  others: { r: number; value: number }[];
}

const tooLong = (s: S) => s.kind === "either" && s.n * s.r > MOST_STEPS;

function compute(state: State): StreakValues {
  const s = state as S, p = frac(s.p), run = power(p, s.r), missRun = power(complement(p), s.r);
  if (tooLong(s)) return { value: NaN, never: NaN, run, missRun, others: [] };
  const others = [-2, -1, 0, 1, 2].map((d) => s.r + d).filter((r) => r >= 1).map((r) => ({ r, value: streakChance(s.n, r, p, s.kind) }));
  const value = others.find((x) => x.r === s.r)!.value;
  return { value, never: complement(value), run, missRun, others, ...(s.kind === "success" ? { wait: Math.min(Number.MAX_VALUE, streakWait(s.r, p)) } : {}) };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state);
  if (tooLong(s)) return { none: "That is too long a series for this calculator. Try fewer tries or a shorter streak.", lines: [], blocks: [], working: [], guess: null };
  // Certain only when any one try is a streak, impossible only when the streak is longer than the series.
  const exact = (r: number) => r > s.n || (s.kind === "either" && r === 1);
  const R = whole(s.r), N = plural(whole(s.n), "try", "tries"), p = s.p.unit === "%" ? typed(s.p) : pct1(frac(s.p));
  const line = s.kind === "success" ? `Chance of ${R} or more “${s.name.trim() || "Hits"}” in a row somewhere in ${N}.`
    : `Chance of the same result ${R} or more times in a row, hit or miss, somewhere in ${N}.`;
  const wait = v.wait === undefined ? null : v.wait > LONGEST_WAIT ? `more than ${whole(LONGEST_WAIT)} tries` : plural(num(v.wait), "try", "tries");
  return {
    big: chance(v.value, exact(s.r)),
    lines: [line, ...(wait ? [`On average, the first run of ${R} takes ${wait} to turn up.`] : [])],
    blocks: [
      { kind: "h", text: `Other streak lengths in ${N}` },
      { kind: "table", head: ["Streak length", "Chance"], own: v.others.findIndex((x) => x.r === s.r),
        rows: v.others.map((x) => [`${whole(x.r)} or more`, { text: chance(x.value, exact(x.r)), bar: x.value }]) },
    ],
    working: [
      s.r === 1 ? (s.kind === "success" ? `Any one try is a hit with a chance of ${p}.` : "Any one try is a hit or a miss, so a streak of 1 is certain.")
        : s.kind === "success" ? `Any ${R} tries in a row are all hits with a chance of ${p}^${R} = ${pct1(v.run, false)}.`
        : `Any ${R} tries in a row are all hits with a chance of ${pct1(v.run, false)}, and all misses with a chance of ${pct1(v.missRun, false)}.`,
      // A streak of 1 of either kind is certain from the first try: there is nothing more to work out.
      ...(s.r === 1 && s.kind === "either" ? [] : [
        "But streaks can start at any of many places, and those places overlap, so the chances can't simply be added. The calculator steps through the series one try at a time, keeping track of the chance that no streak has happened yet.",
        `After ${N} that chance is ${pct1(v.never, exact(s.r))}, so the chance of at least one streak is ${pct1(v.value, exact(s.r))}.`,
      ]),
    ],
    guess: { ask: text.guess!.ask, trap: v.value < 0.2 ? text.guess!.traps.rare : text.guess!.traps.any, lead: line },
  };
}

const streak: Calculator<StreakValues> = {
  id: "streak", fields: FIELDS.streak, compute, results,
  form: (_, kit) => [kit.text("name"), kit.chance("p"), kit.number("r"), kit.number("n"), kit.choice("kind")],
};
export default streak;
