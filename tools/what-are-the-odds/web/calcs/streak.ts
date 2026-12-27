// A run in a row: the chance of a streak turning up somewhere in a series of tries, or how long a series makes one likely.
import { complement, power, streak as streakChance, streakSearch, streakWait, type StreakTries } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, num, pct1, pctNear, plural, whole } from "../format.ts";
import { frac, typed, type Chance, type State } from "../state.ts";
import type { Answer, Calculator } from "./types.ts";

interface S { name: string; p: Chance; r: number; n: number; kind: "success" | "either"; ask: "chance" | "tries"; target: Chance }

const text = calculatorText("streak");
const MOST_STEPS = 2e7;      // tries × streak length that "either" can step through without a long wait
const LONGEST_WAIT = 1e15;   // above this an average wait is only bounded, not written out

export interface StreakValues {
  /** For "tries": the fewest tries, with the chance at that many and at one fewer. The two chances below are then left out. */
  search?: StreakTries;
  /** NaN when the series is too long to work out. */
  value?: number; never?: number;
  /** Chance that any r tries in a row are all hits, and all misses. */
  run: number; missRun: number;
  /** Average tries until the first run; only for runs of hits. */
  wait?: number;
  /** The same chance for streaks up to two shorter and two longer. */
  others?: { r: number; value: number }[];
}

const tooLong = (s: S) => s.kind === "either" && s.n * s.r > MOST_STEPS;

function compute(state: State): StreakValues {
  const s = state as S, p = frac(s.p), run = power(p, s.r), missRun = power(complement(p), s.r);
  const wait = s.kind === "success" ? { wait: Math.min(Number.MAX_VALUE, streakWait(s.r, p)) } : {};
  if (s.ask === "tries") return { search: streakSearch(frac(s.target), s.r, p, s.kind), run, missRun, ...wait };
  if (tooLong(s)) return { value: NaN, never: NaN, run, missRun, others: [] };
  const others = [-2, -1, 0, 1, 2].map((d) => s.r + d).filter((r) => r >= 1).map((r) => ({ r, value: streakChance(s.n, r, p, s.kind) }));
  const value = others.find((x) => x.r === s.r)!.value;
  return { value, never: complement(value), run, missRun, others, ...wait };
}

/** The chance of a hit as a percentage. */
const hitChance = (s: S) => (s.p.unit === "%" ? typed(s.p) : pct1(frac(s.p)));
/** The average wait for the first run, as a sentence; only for runs of hits. */
const waitLine = (s: S, v: StreakValues): string[] => (v.wait === undefined ? []
  : [`On average, the first run of ${whole(s.r)} takes ${v.wait > LONGEST_WAIT ? `more than ${whole(LONGEST_WAIT)} tries` : plural(num(v.wait), "try", "tries")} to turn up.`]);
/** The first step of the working: the chance of a streak starting at one given place. */
function firstStep(s: S, v: StreakValues): string {
  const R = whole(s.r), p = hitChance(s);
  if (s.r === 1) return s.kind === "success" ? `Any one try is a hit with a chance of ${p}.` : "Any one try is a hit or a miss, so a streak of 1 is certain.";
  return s.kind === "success" ? `Any ${R} tries in a row are all hits with a chance of ${p}^${R} = ${pct1(v.run, false)}.`
    : `Any ${R} tries in a row are all hits with a chance of ${pct1(v.run, false)}, and all misses with a chance of ${pct1(v.missRun, false)}.`;
}

/** "How many tries until a streak is likely". */
function triesAnswer(s: S, v: StreakValues): Answer {
  const { tries, at, below } = v.search!, target = typed(s.target), goal = frac(s.target), R = whole(s.r), sure = s.kind === "either" && s.r === 1;
  if (tries === Infinity) return { none: s.kind === "success" && frac(s.p) === 0 ? "With a chance of 0% each time there is never a hit, so a streak of hits can never happen." : "That would take more than 1,000,000 tries. Try a shorter streak or a lower target.", lines: [], blocks: [], working: [], guess: null };
  const N = plural(whole(tries), "try", "tries");
  return {
    big: N, blocks: [], guess: null,
    lines: [
      s.kind === "success" ? `For ${article(target)} ${target} chance of ${R} or more “${s.name.trim() || "Hits"}” in a row somewhere in the series.`
        : `For ${article(target)} ${target} chance of the same result ${R} or more times in a row, hit or miss, somewhere in the series.`,
      `With ${N} the chance is ${pctNear(at, goal, sure)}.${tries > s.r ? ` With ${whole(tries - 1)} it is ${pctNear(below, goal)}.` : ""}`,
      ...waitLine(s, v),
    ],
    working: [firstStep(s, v),
      ...(sure ? [] : [`The calculator steps through the series one try at a time, keeping track of the chance that no streak has happened yet, and stops at the first length where the chance of a streak reaches ${target}.`])],
  };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state);
  if (s.ask === "tries") return triesAnswer(s, v);
  if (tooLong(s)) return { none: "That is too long a series for this calculator. Try fewer tries or a shorter streak.", lines: [], blocks: [], working: [], guess: null };
  // Certain only when any one try is a streak, impossible only when the streak is longer than the series.
  const exact = (r: number) => r > s.n || (s.kind === "either" && r === 1);
  const R = whole(s.r), N = plural(whole(s.n), "try", "tries"), value = v.value!, others = v.others!;
  const line = s.kind === "success" ? `Chance of ${R} or more “${s.name.trim() || "Hits"}” in a row somewhere in ${N}.`
    : `Chance of the same result ${R} or more times in a row, hit or miss, somewhere in ${N}.`;
  return {
    big: chance(value, exact(s.r)),
    lines: [line, ...waitLine(s, v)],
    blocks: [
      { kind: "h", text: `Other streak lengths in ${N}` },
      { kind: "table", head: ["Streak length", "Chance"], own: others.findIndex((x) => x.r === s.r),
        rows: others.map((x) => [`${whole(x.r)} or more`, { text: chance(x.value, exact(x.r)), bar: x.value }]) },
    ],
    working: [
      firstStep(s, v),
      // A streak of 1 of either kind is certain from the first try: there is nothing more to work out.
      ...(s.r === 1 && s.kind === "either" ? [] : [
        "But streaks can start at any of many places, and those places overlap, so the chances can't simply be added. The calculator steps through the series one try at a time, keeping track of the chance that no streak has happened yet.",
        `After ${N} that chance is ${pct1(v.never!, exact(s.r))}, so the chance of at least one streak is ${pct1(value, exact(s.r))}.`,
      ]),
    ],
    guess: { ask: text.guess!.ask, trap: value < 0.2 ? text.guess!.traps.rare : text.guess!.traps.any, lead: line },
  };
}

const streak: Calculator<StreakValues> = {
  id: "streak", fields: FIELDS.streak, compute, results,
  form(state, kit) {
    const tries = (state as S).ask === "tries";
    return [kit.text("name"), kit.chance("p"), kit.number("r"), tries ? null : kit.number("n"), kit.choice("kind"), kit.choice("ask"), tries ? kit.chance("target") : null];
  },
};
export default streak;
