// Is A really better than B? Two counts, each out of a total: which true rate is higher, and by how much.
import { compareGroups, complement, rateFromCount, type Comparison, type RateFromCount } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { FIELDS } from "../fields.ts";
import { fill, given, num, pct, pct1, pctEnds, whole } from "../format.ts";
import type { State } from "../state.ts";
import type { Answer, BarRow, Calculator } from "./types.ts";

interface S { what: string; nameA: string; kA: number; nA: number; nameB: string; kB: number; nB: number; level: string }

const text = calculatorText("compare");

export interface CompareValues extends Comparison {
  level: number; A: RateFromCount; B: RateFromCount;
  /** The group the headline names, and the chance that its rate is the higher one. */
  higher: "A" | "B"; chance: number;
}

function compute(state: State): CompareValues {
  const s = state as S, level = Number(s.level), c = compareGroups(s.kA, s.nA, s.kB, s.nB, level);
  const higher = c.pAHigher >= 0.5 - 1e-9 ? "A" : "B";   // the allowance keeps two equal counts at A
  return { ...c, level, A: rateFromCount(s.kA, s.nA, level), B: rateFromCount(s.kB, s.nB, level), higher, chance: higher === "A" ? c.pAHigher : complement(c.pAHigher) };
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
  const s = state as S, v = compute(state), { level } = v, nameA = s.nameA.trim() || "First group", nameB = s.nameB.trim() || "Second group";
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

const compare: Calculator<CompareValues> = {
  id: "compare", fields: FIELDS.compare, compute, results,
  check(state) {
    const s = state as S, out: Record<string, string> = {};
    if (s.kA > s.nA) out.kA = `This can't be more than the total, ${given(s.nA)}.`;
    if (s.kB > s.nB) out.kB = `This can't be more than the total, ${given(s.nB)}.`;
    return out;
  },
  form(_, kit) {
    return [
      kit.text("what"),
      kit.group(kit.text("nameA"), kit.pair(kit.number("kA"), kit.number("nA"))),
      kit.group(kit.text("nameB"), kit.pair(kit.number("kB"), kit.number("nB"))),
      kit.more("More options", kit.choice("level", "select")),
    ];
  },
};
export default compare;
