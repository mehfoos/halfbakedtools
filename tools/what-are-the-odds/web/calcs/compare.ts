// Is A really better than B? Two counts, each out of a total or over a stretch of time: which true rate is higher, and by how much.
import { compareGroups, complement, rateFromCount, rateHigher, rateOverTime, rateRatio, type Comparison, type RateFromCount, type RateOverTime } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { roundUp } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { fill, given, num, numEnds, pct, pct1, pctEnds, stretch, whole } from "../format.ts";
import type { State } from "../state.ts";
import type { Answer, BarRow, Calculator } from "./types.ts";

interface S { kind: "share" | "time"; eA: number; eB: number; TA: number; TB: number; unit: string; what: string; nameA: string; kA: number; nA: number; nameB: string; kB: number; nB: number; level: string }

const text = calculatorText("compare");

export interface CompareValues extends Comparison {
  level: number; A: RateFromCount; B: RateFromCount;
  /** The group the headline names, and the chance that its rate is the higher one. */
  higher: "A" | "B"; chance: number;
}

/**
 * Two counts over time. `ratio` is A's rate divided by B's; `hi` is null when it has no upper end. `other` is the
 * chance that A's is higher from a second starting point (nothing added to either count, where the flat start adds one
 * event to each; null when neither side saw any, for then there is no second sum). `unsettled`: the two starting points disagree by more than 5 points,
 * or neither side saw any, so no chance is given as the answer.
 */
export interface CompareOverTime { level: number; A: RateOverTime; B: RateOverTime; pAHigher: number; other: number | null; unsettled: boolean; higher: "A" | "B"; chance: number; ratio: { lo: number; hi: number | null } }

/** How far apart the two starting points may put the chance before the answer is "too few events to say". */
const AGREE = 0.05;

function overTime(s: S): CompareOverTime {
  const level = Number(s.level), pAHigher = rateHigher(s.eA, s.TA, s.eB, s.TB), neither = s.eA === 0 && s.eB === 0, other = neither ? null : rateHigher(s.eA, s.TA, s.eB, s.TB, 0), { lo, hi } = rateRatio(s.eA, s.TA, s.eB, s.TB, level), higher = pAHigher >= 0.5 - 1e-9 ? "A" : "B";
  return {
    level, A: rateOverTime(s.eA, s.TA, level), B: rateOverTime(s.eB, s.TB, level), pAHigher, other, unsettled: other === null || Math.abs(pAHigher - other) > AGREE,
    higher, chance: higher === "A" ? pAHigher : rateHigher(s.eB, s.TB, s.eA, s.TA),
    ratio: { lo, hi: Number.isFinite(hi) ? hi : null },
  };
}
function shares(s: S): CompareValues {
  const level = Number(s.level), c = compareGroups(s.kA, s.nA, s.kB, s.nB, level);
  const higher = c.pAHigher >= 0.5 - 1e-9 ? "A" : "B";   // the allowance keeps two equal counts at A
  return { ...c, level, A: rateFromCount(s.kA, s.nA, level), B: rateFromCount(s.kB, s.nB, level), higher, chance: higher === "A" ? c.pAHigher : complement(c.pAHigher) };
}

const compute = (state: State): CompareValues | CompareOverTime => ((state as S).kind === "time" ? overTime(state as S) : shares(state as S));

/** An end of the range for "how many times", with enough figures to show which side of 1 it is on. */
function besideOne(x: number, text: string): string {
  for (let sf = 4; text === "1" && x !== 1 && sf <= 12; sf++) text = num(x, sf);
  return text;
}

function timeResults(s: S): Answer {
  const v = overTime(s), { level, ratio } = v, unit = s.unit.trim() || "unit", nameA = s.nameA.trim() || "First group", nameB = s.nameB.trim() || "Second group", { lo, hi } = ratio;
  const groups = [{ name: nameA, k: s.eA, T: s.TA, r: v.A }, { name: nameB, k: s.eB, T: s.TB, r: v.B }].map((g) => ({ ...g, range: numEnds(g.r.lo, g.r.hi) }));
  const neither = s.eA === 0 && s.eB === 0, A = `“${nameA}”'s true rate is ${level}% likely to be`, B = `times “${nameB}”'s.`, ends = numEnds(lo, hi ?? lo * 2), [LO, HI] = [besideOne(lo, ends[0]), besideOne(hi ?? 0, ends[1])];
  const each = groups.map(({ name, k, T, r, range }) => (k === 0
    ? `${name}: none in ${stretch(T, unit)}. Its true rate is ${level}% likely to be below ${range[1]} per ${unit}.`
    : `${name}: ${whole(k)} in ${stretch(T, unit)}, which is ${num(r.observed)} per ${unit}. Its true rate is ${level}% likely to be between ${range[0]} and ${range[1]} per ${unit}.`));
  const blocks: Answer["blocks"] = [{ kind: "bars", max: roundUp(Math.max(...groups.flatMap(({ r }) => [r.hi, r.observed]))), axis: "num", rows: groups.map(({ name, r, range }): BarRow => ({ label: name, text: `${range[0]} to ${range[1]} per ${unit}`, from: r.lo, to: r.hi, mark: r.observed, markText: `you saw ${num(r.observed)} per ${unit}` })) }];
  const curves = `Start with every rate equally plausible for each. After ${whole(s.eA)} in ${stretch(s.TA, unit)} and ${whole(s.eB)} in ${stretch(s.TB, unit)}, each rate follows its own gamma curve.`;
  const exact = (add: string) => `a beta curve with the two numbers ${whole(s.eA)} + ${add} and ${whole(s.eB)} + ${add}, read at ${given(s.TA)} ÷ (${given(s.TA)} + ${given(s.TB)})`;
  // The second sum in words: with nothing added, a side that saw none has a rate of zero.
  const bare = s.eA === 0 || s.eB === 0 ? `a side that saw none then has a rate of zero, so the chance is ${pct(v.other ?? 0)}` : `a beta curve with the two numbers ${whole(s.eA)} and ${whole(s.eB)}, read at the same place, gives ${pct1(v.other ?? 0, false)}`;
  if (v.unsettled) {
    return {
      say: s.what.trim() ? `“${s.what.trim()}”` : undefined,
      big: "Too few events to say which rate is higher",
      lines: [
        ...each,
        neither ? `With none seen in either, the counts can't say which rate is higher. Any figure would come from the two lengths of time and from what is assumed before counting, not from anything that happened.`
          : `Here the answer depends more on what is assumed before counting than on the counts. The chance that “${nameA}” has the higher rate comes out at ${pct(v.pAHigher, false)} when every rate starts out equally plausible, which counts as one extra event on each side, and at ${pct(v.other ?? 0)} with no extra event.`,
        "A short stretch with few events, or none, says little about the rate. The two ranges above are the most these counts can tell you.",
      ],
      blocks, guess: null,
      working: [
        curves,
        `The chance that “${nameA}”'s is higher is read from ${exact("1")}: ${pct1(v.pAHigher, false)}.`,
        neither ? "That start counts as one extra event on each side, however long each stretch was. With none seen on either side there is nothing else to go on."
          : `That start counts as one extra event on each side, however long each stretch was. Leaving the extra event out, ${bare}.`,
        `When the two differ by more than ${given(AGREE * 100)} percentage points, or neither side saw any, no single figure is given.`,
      ],
    };
  }
  const inside = lo < 1 && (hi === null || hi > 1);
  return {
    say: s.what.trim() ? `“${s.what.trim()}”` : undefined,
    big: `${pct(v.chance, false)} likely that “${v.higher === "A" ? nameA : nameB}” has the higher rate`,
    lines: [
      ...(v.higher === "B" ? [`So the chance that “${nameA}” has the higher rate is ${pct(v.pAHigher, false)}.`] : []),
      ...each,
      s.eA === 0 ? `${A} below ${HI} ${B}` : hi === null ? `${A} more than ${LO} ${B}` : `${A} between ${LO} and ${HI} ${B}`,
      ...(inside ? ["That range includes 1: no real difference, or one the other way, is still plausible."] : []),
    ],
    blocks,
    guess: { ask: fill(text.guess!.ask, { nameA }), trap: text.guess!.traps.time },
    working: [
      curves,
      `The chance that “${nameA}”'s is higher comes from comparing the two curves at every pair of rates. For two gamma curves this has an exact form, ${exact("1")}.`,
      "The range for how many times higher comes from the same beta curve.",
      `As a check on the starting point: it counts as one extra event on each side. Leaving the extra event out, ${bare} for “${nameA}”. The two agree to within ${given(AGREE * 100)} percentage points, so the figure is given.`,
    ],
  };
}
/** The two ends of the gap in percentage points, with a real minus sign and enough figures to tell them apart (one more from the start when they are under 2 points apart, as in pctEnds). */
function gapEnds(lo: number, hi: number): [string, string] {
  const point = (gap: number, sf: number) => {
    const size = Math.abs(100 * gap);
    return size < 1e-9 ? "0" : `${gap < 0 ? "−" : ""}${num(size, sf)}`;
  };
  for (let sf = hi - lo < 0.02 ? 3 : 2; ; sf++) if (sf === 12 || point(lo, sf) !== point(hi, sf)) return [point(lo, sf), point(hi, sf)];
}

function results(state: State): Answer {
  const s = state as S;
  if (s.kind === "time") return timeResults(s);
  const v = shares(s), { level } = v, nameA = s.nameA.trim() || "First group", nameB = s.nameB.trim() || "Second group";
  const groups = [{ name: nameA, k: s.kA, n: s.nA, r: v.A }, { name: nameB, k: s.kB, n: s.nB, r: v.B }].map((g) => ({ ...g, range: pctEnds(g.r.lo, g.r.hi) }));
  const gap = gapEnds(v.diffLo, v.diffHi), [a, b] = v.A.observed >= v.B.observed ? [s.nA, s.nB] : [s.nB, s.nA];   // tries behind the higher share seen, and behind the other
  const small = v.A.observed !== v.B.observed && a < b / 2;
  return {
    say: s.what.trim() ? `“${s.what.trim()}”` : undefined,
    big: `${pct(v.chance, false)} likely that “${v.higher === "A" ? nameA : nameB}” has the higher rate`,
    lines: [
      ...(v.higher === "B" ? [`So the chance that “${nameA}” has the higher rate is ${pct(v.pAHigher, false)}.`] : []),
      ...groups.map(({ name, k, n, r, range: [lo, hi] }) => `${name}: ${whole(k)} of ${whole(n)}, which is ${pct1(r.observed)}. Its true rate is ${level}% likely to be between ${lo} and ${hi}.`),
      `The gap (“${nameA}” minus “${nameB}”) is ${level}% likely to be between ${gap[0]} and ${gap[1]} percentage points.`,
      ...(v.diffLo < 0 && v.diffHi > 0 ? ["That range includes zero: no real difference, or one the other way, is still plausible."] : []),
    ],
    blocks: [{ kind: "bars", max: 1, axis: "pct", rows: groups.map(({ name, r, range: [lo, hi] }): BarRow => ({ label: name, text: `${lo} to ${hi}`, from: r.lo, to: r.hi, mark: r.observed, markText: `you saw ${pct1(r.observed)}` })) }],
    guess: { ask: fill(text.guess!.ask, { nameA }), trap: small ? text.guess!.traps.small : text.guess!.traps.any },
    working: [
      `Each group's rate gets a curve of plausible values, exactly as in “A rate from a count”: “${nameA}” from ${whole(s.kA)} in ${whole(s.nA)}, “${nameB}” from ${whole(s.kB)} in ${whole(s.nB)}.`,
      `The chance that “${nameA}”'s rate is higher is found by taking every possible rate for “${nameA}”, weighted by how plausible it is, and asking how likely “${nameB}”'s rate is to be below it.`,
      "The range for the gap comes from the same two curves.",
    ],
  };
}

/** The names the form starts with, for each kind of count. */
const NAMES = { share: { what: FIELDS.compare.what.default, nameA: FIELDS.compare.nameA.default, nameB: FIELDS.compare.nameB.default }, time: { what: "Breakdowns", nameA: "Machine A", nameB: "Machine B" } } as const;

const compare: Calculator<CompareValues | CompareOverTime> = {
  id: "compare", fields: FIELDS.compare, compute, results,
  // Good reviews for two sellers make no sense as counts over time, so names that were never changed follow the kind of count.
  fix(state) {
    const s = state as S, mine = NAMES[s.kind === "time" ? "time" : "share"], other = NAMES[s.kind === "time" ? "share" : "time"];
    if (s.what === other.what && s.nameA === other.nameA && s.nameB === other.nameB) Object.assign(s, mine);
  },
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.kind === "time") return out;
    if (s.kA > s.nA) out.kA = `This can't be more than the total, ${given(s.nA)}.`;
    if (s.kB > s.nB) out.kB = `This can't be more than the total, ${given(s.nB)}.`;
    return out;
  },
  form(state, kit) {
    const time = (state as S).kind === "time";
    return [
      kit.choice("kind"), kit.text("what"),
      kit.group(kit.text("nameA"), kit.pair(kit.number(time ? "eA" : "kA"), kit.number(time ? "TA" : "nA"))),
      kit.group(kit.text("nameB"), kit.pair(kit.number(time ? "eB" : "kB"), kit.number(time ? "TB" : "nB"))),
      time ? kit.text("unit") : null,
      kit.more("More options", kit.choice("level", "select")),
    ];
  },
};
export default compare;
