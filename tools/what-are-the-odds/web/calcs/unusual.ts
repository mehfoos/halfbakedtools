// How unusual is a measurement? One value, a range or a cut-off on a bell curve with a known average and spread.
import { atScore, complement, normalBetween, normalBeyond, normalCdf, normalDensity, normalInv, normalUpper, plusSteps, standardScore } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { sample } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, given, num, pct, pct1 } from "../format.ts";
import { frac, type Chance, type Problems, type State } from "../state.ts";
import type { Answer, Block, Calculator } from "./types.ts";

interface S { name: string; unit: string; mean: number; sd: number; ask: "value" | "between" | "cut"; x: number; lo: number; hi: number; share: Chance }

const text = calculatorText("unusual");
const LIMIT = 1e12, SMALLEST = 1e-12;   // beyond these the figures a computer holds start to run out
const FAR = 4;           // standard deviations: further out the tail depends too much on the exact shape
const CHART_END = 12;    // a value further out than this would squeeze the curve into a spike, so it isn't drawn

export interface UnusualValues {
  /** One value: its standard score, the tail on its side, both tails, and the share below it. */
  z?: number; tail?: number; beyond?: number; below?: number;
  /** Between: the two standard scores, the share between, below and above. For a cut-off, `value` is the value. */
  zLo?: number; zHi?: number; value?: number; above?: number;
}

function compute(state: State): UnusualValues {
  const s = state as S, score = (x: number) => standardScore(x, s.mean, s.sd);
  if (s.ask === "between") {
    const zLo = score(s.lo), zHi = score(s.hi);
    return { zLo, zHi, value: normalBetween(zLo, zHi), below: normalCdf(zLo), above: normalUpper(zHi) };
  }
  if (s.ask === "cut") { const z = normalInv(frac(s.share)); return { z, value: atScore(s.mean, s.sd, z) }; }
  const z = score(s.x);
  return { z, tail: normalUpper(Math.abs(z)), beyond: normalBeyond(z), below: normalCdf(z) };
}

const minus = (t: string) => t.replace("-", "−");
/** A typed number, or one worked out from two typed ones, in full. */
const full = (x: number) => minus(given(x));
/** The same after a sign such as "−" or "+". */
const bracketed = (x: number) => (x < 0 ? `(${full(x)})` : full(x));
/** A worked-out value: four figures, or more when the spread is so small that four would move the answer. */
function worked(x: number, sd: number): string {
  const places = Math.ceil(-Math.log10(sd / 100)), before = x === 0 ? 1 : Math.floor(Math.log10(Math.abs(x))) + 1;
  return minus(num(x, Math.min(15, Math.max(4, before + places))));
}
/** A distance in standard deviations: two decimals, or two figures when those would read "0". */
const distance = (z: number) => { const a = Math.abs(z), t = Number(a.toFixed(2)); return t === 0 && a > 0 ? num(a, 2) : given(t); };
const deviations = (z: number) => `${distance(z)} standard ${distance(z) === "1" ? "deviation" : "deviations"}`;
const side = (z: number) => (z < 0 ? "below" : "above");
const from = (z: number) => `${deviations(z)} ${side(z)} the average`;
const capital = (t: string) => t[0].toUpperCase() + t.slice(1);

/** The bell curve with the value's tail shaded; nothing when the value is too far out, or the spread too small, to draw. */
function curve(s: S, z: number, withUnit: (t: string) => string): Block[] {
  const a = Math.min(-4, z - 0.5), b = Math.max(4, z + 0.5), at = (t: number) => atScore(s.mean, s.sd, t), xMin = at(a), xMax = at(b);
  if (Math.abs(z) > CHART_END || !(xMax - xMin > 1e-9 * Math.max(Math.abs(xMin), Math.abs(xMax)))) return [];
  const up = z >= 0, range: [number, number] = up ? [at(z), xMax] : [xMin, at(z)], long = withUnit(full(s.x)), tail = pct(normalUpper(Math.abs(z)), false);
  const steps = [...new Set([...sample(b - a).map((t) => a + t), z, b])].sort((p, q) => p - q);
  return [{
    kind: "density", points: steps.map((t): [number, number] => [at(t), normalDensity(t)]), xMin, xMax, axis: "num", xLabel: s.unit.trim() ? `value (${s.unit.trim()})` : "value", range,
    seen: { x: at(z), text: long.length <= 20 ? long : full(s.x) },
    text: `Bell curve centred on the average, ${withUnit(full(s.mean))}, drawn from ${worked(xMin, s.sd)} to ${withUnit(worked(xMax, s.sd))}. The part ${up ? "above" : "below"} ${long} is shaded: ${tail} of values.`,
    tip: (x) => `Above ${withUnit(worked(x, s.sd))}: ${pct(normalUpper(standardScore(x, s.mean, s.sd)), false)} of values`,
  }];
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), unit = s.unit.trim(), withUnit = (t: string) => (unit ? `${t} ${unit}` : t);
  const name = `“${s.name.trim() || "The measurement"}”`, mean = full(s.mean), sd = full(s.sd);
  if (s.ask === "between") {
    const { zLo, zHi } = v as { zLo: number; zHi: number }, [lo, hi] = [full(s.lo), full(s.hi)], same = s.lo === s.hi;
    const where = (x: string, z: number, short: boolean) => (z === 0 ? `${x} is the average` : short ? `${x} is ${distance(z)} ${side(z)}` : `${x} is ${from(z)}`);
    return {
      say: `${name}: ${lo} to ${withUnit(hi)}`, big: chance(v.value!, same),
      lines: [`Share of values between ${withUnit(lo)} and ${withUnit(hi)}.`, capital(`${pct(v.below!, false)} are below ${withUnit(lo)} and ${pct(v.above!, false)} are above ${withUnit(hi)}.`)],
      blocks: [], guess: null,
      working: [`${where(lo, zLo, false)} and ${where(hi, zHi, zLo !== 0)}.`, `Taking the share below ${lo} and the share above ${hi} from 100% leaves ${pct1(v.value!, same)}.`],
    };
  }
  const z = v.z!;
  if (s.ask === "cut") {
    // A percentage is written as typed; "1 in 20" would not read as a share of values.
    const typedPc = s.share.unit === "%", share = typedPc ? `${given(s.share.v!)}%` : pct1(frac(s.share), false), rest = typedPc ? `${given(plusSteps(100, s.share.v!, -1))}%` : pct1(complement(frac(s.share)), false), value = worked(v.value!, s.sd);
    return {
      say: name, big: withUnit(value), blocks: [], guess: null,
      lines: [capital(`${share} of values are below this and ${rest} are above.`), z === 0 ? "It is the average." : `It is ${from(z)}.`,
        ...(Math.abs(z) > FAR + 1e-9 ? ["This far from the average the value is very sensitive to the exact shape of the curve. Read it as “a long way out”, not as an exact figure."] : [])],
      working: z === 0 ? ["On a bell curve, half of values lie below the average.", `So the value is the average, ${mean}.`]
        : [`On a bell curve, ${share} of values lie below ${from(z)}.`, `${mean} ${z < 0 ? "−" : "+"} ${num(Math.abs(z), 5)} × ${sd} = ${value}.`],
    };
  }
  const x = withUnit(full(s.x)), gap = plusSteps(s.x, s.mean, -1), tail = v.tail!;
  const steps = `${full(s.x)} − ${bracketed(s.mean)} = ${full(gap)}, and ${full(gap)} ÷ ${sd} = ${z < 0 ? "−" : ""}${distance(z)}`;
  return {
    say: `${name}: ${x}`, big: chance(tail, false),
    lines: [
      z === 0 ? `${x} is the average: half of values are higher and half are lower.` : `${x} is ${from(z)}. This share of values is that ${z > 0 ? "high or higher" : "low or lower"}.`,
      ...(z === 0 ? [] : [`Counting both directions, ${pct(v.beyond!, false)} of values are at least this far from the average.`]),
      capital(`${pct(v.below!, false)} of values are below ${x}.`),
      // A hair over, so that a value typed as exactly four away doesn't count.
      ...(Math.abs(z) > FAR + 1e-9 ? ["This far from the average the answer is very sensitive to the exact shape of the curve. Read it as “very rare”, not as an exact figure."] : []),
    ],
    blocks: [
      ...curve(s, z, withUnit),
      { kind: "table", numeric: [2], head: ["Distance from the average", "Values", "Share further out, on one side"],
        rows: [1, 2, 3].map((k) => [`${k} standard ${k === 1 ? "deviation" : "deviations"}`, `${full(plusSteps(s.mean, s.sd, -k))} to ${full(plusSteps(s.mean, s.sd, k))}`, chance(normalUpper(k))]) },
    ],
    guess: z === 0 ? null : { ask: text.guess!.ask, trap: text.guess!.traps.any, lead: `Share of values that are ${x} or ${z > 0 ? "higher" : "lower"}.` },
    working: z === 0 ? [`${steps}: the value is the average.`, "A bell curve is the same on both sides, so half of values are above the average and half are below."]
      : [`${steps}: the value is ${from(z)}.`, `On a bell curve, the share of values more than ${from(z)} is ${pct1(tail, false)}. It depends only on that number, whatever is being measured.`],
  };
}

const unusual: Calculator<UnusualValues> = {
  id: "unusual", fields: FIELDS.unusual, compute, results,
  check(state): Problems {
    const s = state as S, out: Problems = {};
    if (s.ask === "between" && s.lo !== null && s.hi !== null && s.hi < s.lo) out.hi = `This can't be less than the "from" figure, ${full(s.lo)}.`;
    if (s.ask === "cut" && s.share.v !== null && Number.isNaN(normalInv(frac(s.share)))) out.share = "Enter a number above 0 and below 100.";
    for (const k of ["mean", ...(s.ask === "value" ? ["x"] : s.ask === "between" ? ["lo", "hi"] : [])]) if (Math.abs((state as Record<string, number>)[k]) > LIMIT) out[k] = `Enter a number from ${full(-LIMIT)} to ${full(LIMIT)}.`;
    if (s.sd < SMALLEST || s.sd > LIMIT) out.sd = `Enter a number from ${full(SMALLEST)} to ${full(LIMIT)}.`;
    return out;
  },
  form(state, kit) {
    const s = state as S;
    return [
      kit.text("name"), kit.text("unit"), kit.number("mean"), kit.number("sd"), kit.choice("ask"),
      ...(s.ask === "value" ? [kit.number("x")] : s.ask === "between" ? [kit.pair(kit.number("lo"), kit.number("hi"))] : [kit.chance("share")]),
    ];
  },
};
export default unusual;
