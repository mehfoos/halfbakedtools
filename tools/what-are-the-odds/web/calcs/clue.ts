// A clue that can be wrong: Bayes' rule with one to four clues.
import { bayes, breakEvenFalseAlarm, complement, rateFromCount } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { sample } from "../dist.ts";
import { FIELDS } from "../fields.ts";
import { chance, count, fill, given, num, pct, pct1, pctBeside, pctEnds, whole } from "../format.ts";
import { asPercent, frac, typed, type Chance, type State } from "../state.ts";
import { unsureInput, unsureReport, type UnsureInput } from "../unsure.ts";
import type { Answer, Block, Calculator, DotShape, UnsureReport } from "./types.ts";

interface Clue { label: string; seen: "yes" | "no"; know: "rates" | "counts" | "ratio" | "unknown"; hit: Chance; wrong: Chance; nT: number; cT: number; nF: number; cF: number; ratio: number; target: Chance }
interface S { name: string; common: Chance; clues: Clue[] }
/** How often what was seen turns up: when it's true, and when it isn't. */
type Pair = [ifTrue: number, ifNot: number];

const text = calculatorText("clue");
const FALSE_ALARMS = [0.001, 0.01, 0.05, 0.1, 0.2, 0.5];
const isUnknown = (s: S) => s.clues.length === 1 && s.clues[0].know === "unknown";

/** The clue's own two rates: how often it shows up when it's true, and when it isn't. From a count, the average of the curve in "A rate from a count". */
const ratesOf = (c: Clue): Pair => (c.know === "counts" ? [rateFromCount(c.cT, c.nT, 95).mean, rateFromCount(c.cF, c.nF, 95).mean] : [frac(c.hit), frac(c.wrong)]);
/** What the clue contributes, given its two rates. */
function pairOf(c: Clue, [hit, wrong]: Pair = ratesOf(c)): Pair {
  if (c.know === "ratio") return c.ratio >= 1 ? [1, 1 / c.ratio] : [c.ratio, 1];
  return c.seen === "no" ? [1 - hit, 1 - wrong] : [hit, wrong];
}
const nameOf = (c: Clue, i: number, s: S) => c.label.trim() || (s.clues.length > 1 ? `Clue ${i + 1}` : "The clue");

/** The unsure inputs, each with the place its value goes. */
function unsureOf(s: S): { input: UnsureInput; put: (v: number, x: { prior: number; rates: Pair[] }) => void }[] {
  const out: ReturnType<typeof unsureOf> = [], F = FIELDS.clue, clueFields = (F.clues as { item: { fields: Record<string, { label?: string }> } }).item.fields;
  const add = (input: UnsureInput | null, put: (typeof out)[number]["put"]) => { if (input) out.push({ input, put }); };
  add(unsureInput(F.common.label!, s.common, { rises: true }), (v, x) => { x.prior = v; });
  s.clues.forEach((c, i) => {
    const up = c.seen === "yes", tag = s.clues.length > 1 ? `“${nameOf(c, i, s)}”: ` : "";
    const hit = tag + clueFields.hit.label, wrong = tag + clueFields.wrong.label;
    const putHit = (v: number, x: { rates: Pair[] }) => { x.rates[i][0] = v; }, putWrong = (v: number, x: { rates: Pair[] }) => { x.rates[i][1] = v; };
    if (c.know === "rates") { add(unsureInput(hit, c.hit, { rises: up }), putHit); add(unsureInput(wrong, c.wrong, { rises: !up }), putWrong); }
    if (c.know === "counts") {
      // Rates from counts are never exact: the 95% range of rateFromCount, which always holds its average.
      const from = (k: number, n: number, label: string, rises: boolean): UnsureInput => { const r = rateFromCount(k, n, 95); return { label, rises, best: r.mean, range: [r.lo, r.hi] }; };
      add(from(c.cT, c.nT, hit, up), putHit); add(from(c.cF, c.nF, wrong, !up), putWrong);
    }
  });
  return out;
}

interface Picture { N: number; seen: number; trueSeen: number; groups: { shape: DotShape; n: number }[]; dots: boolean; /** Some group is not a whole number of cases, so the dots are rounded. */ rounded: boolean }
/** The four groups out of N cases. Dots at N = 1,000 when every group that isn't empty gets one; otherwise a larger N, as a table. */
function pictureOf(prior: number, t: number, f: number): Picture {
  const at = (N: number): Picture => {
    const exact = [N * t, N * f, N * (prior - t), N * (1 - prior - f)].map((x) => (x < N * 1e-15 ? 0 : x));
    const isTrue = Math.round(N * prior), tc = Math.min(isTrue, Math.round(exact[0])), fc = Math.min(N - isTrue, Math.round(exact[1]));
    const n = [tc, fc, isTrue - tc, N - isTrue - fc], dots = N === 1000 && exact.every((x, i) => (x > 0) === (n[i] > 0));
    // Outside the dot picture a group too small to round to one case keeps its exact size, shown as "fewer than 1".
    const size = dots ? n : n.map((x, i) => (x === 0 && exact[i] > 0 ? exact[i] : x));
    const shapes: DotShape[] = ["yes-seen", "no-seen", "yes-missed", "no-missed"];
    return { N, seen: size[0] + size[1], trueSeen: size[0], groups: shapes.map((shape, i) => ({ shape, n: size[i] })), dots, rounded: exact.some((x) => Math.abs(x - Math.round(x)) > 0.05) };
  };
  const first = at(1000);
  if (first.dots) return first;
  return at([1e4, 1e5, 1e6].find((N) => t === 0 || N * t >= 1 - 1e-9) ?? 1e6);
}

export interface ClueValues {
  prior: number; pairs: Pair[]; t: number; f: number; post: number;
  /** Two or more clues: the answer from the one clue that moves it furthest from the start. */
  single?: number;
  unsure?: UnsureReport; picture?: Picture;
  unknown?: { hit: number; /** How sure the visitor wants to be, and the false-alarm rate that gives it. */ target: number; rows: { wrong: number; post: number; lo?: number; hi?: number }[]; breakEven: number; line: [number, number][] };
}

function compute(state: State): ClueValues {
  const s = state as S, prior = frac(s.common);
  if (isUnknown(s)) {
    const c = s.clues[0], hit = frac(c.hit), at = (wrong: number, p = prior, h = hit) => bayes(p, [[h, wrong]]).post;
    const inputs = [unsureInput("", s.common, { rises: true }), unsureInput("", c.hit, { rises: true })];
    const ends = (i: number) => [inputs[0]?.range[i] ?? prior, inputs[1]?.range[i] ?? hit] as const;
    const target = frac(c.target), breakEven = breakEvenFalseAlarm(prior, hit, target), { t, f, post } = bayes(prior, [[hit, 1]]);
    return {
      prior, pairs: [[hit, 1]], t, f, post,
      unknown: {
        hit, target, breakEven,
        rows: FALSE_ALARMS.map((wrong) => ({ wrong, post: at(wrong), ...(inputs.some(Boolean) ? { lo: at(wrong, ...ends(0)), hi: at(wrong, ...ends(1)) } : {}) })),
        line: sample(1, 0, Math.min(1, breakEven)).map((x): [number, number] => [x, at(x)]).filter(([, y]) => !Number.isNaN(y)),
      },
    };
  }
  const pairs = s.clues.map((c) => pairOf(c)), { t, f, post } = bayes(prior, pairs), out: ClueValues = { prior, pairs, t, f, post };
  if (Number.isNaN(post)) return out;
  if (pairs.length > 1) {
    const alone = pairs.map((p) => bayes(prior, [p]).post).filter((x) => !Number.isNaN(x));
    out.single = alone.reduce((a, b) => (Math.abs(b - prior) > Math.abs(a - prior) ? b : a), prior);
  }
  const unsure = unsureOf(s), certain = new Set<number>();   // answers of exactly 0 or 100%, not merely too close to tell apart
  out.unsure = unsureReport(unsure.map((u) => u.input), (values) => {
    const x = { prior, rates: s.clues.map(ratesOf) };
    unsure.forEach((u, i) => u.put(values[i], x));
    const r = bayes(x.prior, s.clues.map((c, i) => pairOf(c, x.rates[i])));
    if (r.t === 0 || r.f === 0) certain.add(r.post);
    return r.post;
  }, (x, other) => pctBeside(x, other, certain.has(x), chance), 1);
  if (s.clues.every((c) => c.know === "rates" || c.know === "counts")) out.picture = pictureOf(prior, t, f);
  return out;
}

const cases = (x: number) => (x >= 1000 ? whole(x) : num(x, 4));

function workingOf(s: S, v: ClueValues): string[] {
  const N = v.picture?.N ?? 1000, many = s.clues.length > 1;
  const steps = [`Take ${whole(N)} cases like this. It's true in ${typed(s.common)} of them: ${cases(N * v.prior)}. It isn't in the other ${cases(N * (1 - v.prior))}.`];
  let t = N * v.prior, f = N * (1 - v.prior);
  // Clues known by rates first, then those known only by a ratio: the order doesn't change the answer.
  const order = s.clues.map((c, i) => ({ c, i })).sort((a, b) => Number(a.c.know === "ratio") - Number(b.c.know === "ratio"));
  for (const { c, i } of order) {
    const tag = many ? `“${nameOf(c, i, s)}”: ` : "", [a, b] = v.pairs[i];
    if (c.know === "ratio") {
      steps.push(`${tag}Odds before: ${cases(t)} to ${cases(f)}. What you saw is ${given(c.ratio)} times as likely when it's true, so multiply the first number by ${given(c.ratio)}: ${cases(t * c.ratio)} to ${cases(f)}.`);
      t *= c.ratio;
    } else {
      if (c.know === "counts") for (const [k, n, rate] of [[c.cT, c.nT, ratesOf(c)[0]], [c.cF, c.nF, ratesOf(c)[1]]]) steps.push(`${tag}${whole(k)} of ${whole(n)}: rate used (${whole(k)} + 1) ÷ (${whole(n)} + 2) = ${pct1(rate)}.`);
      steps.push(`${tag}What you saw shows up in ${pct1(a)} of the ${cases(t)}: ${cases(t * a)}.`, `${tag}It also shows up in ${pct1(b)} of the ${cases(f)}: ${cases(f * b)}.`);
      t *= a; f *= b;
    }
  }
  steps.push(s.clues.some((c) => c.know === "ratio") ? `${cases(t)} ÷ (${cases(t)} + ${cases(f)}) = ${pct1(v.post)}.` : `So it's true in ${cases(t)} out of ${cases(t + f)} cases that look like yours: ${pct1(v.post)}.`);
  return steps;
}

function unknownAnswer(s: S, say: string, v: ClueValues): Answer {
  const u = v.unknown!, ranged = u.rows[0].lo !== undefined, always = u.breakEven >= 1, even = u.target === 0.5, target = asPercent(s.clues[0].target);
  // The working for one row of the table, so that every figure in it can be reproduced.
  const [tenth, at] = [FALSE_ALARMS[3], u.rows[3].post], N = 1000;
  return {
    say, lines: [], guess: null,
    blocks: [
      { kind: "h", text: "It depends on how often the clue shows up by mistake" },
      { kind: "table", numeric: ranged ? [0, 1, 2] : [0, 1], head: ["Shows up by mistake", "How likely it's true", ...(ranged ? ["Range"] : [])],
        rows: u.rows.map((r) => [pct(r.wrong), pct(r.post), ...(ranged ? [pctEnds(r.lo!, r.hi!).join(" to ")] : [])]) },
      { kind: "line", points: u.line, xMax: 1, axis: "pct", xLabel: "how often the clue shows up by mistake", yLabel: "how likely it's true",
        mark: always ? undefined : { x: u.breakEven, y: u.target, text: `${target} at ${pct(u.breakEven)}` },
        text: `Line chart of how likely it's true against how often the clue shows up by mistake. ${u.rows.map((r) => `${pct(r.wrong)}: ${pct(r.post)}`).join("; ")}.`,
        tip: (x) => `Shows up by mistake ${pct1(x)} of the time: ${pct(bayes(v.prior, [[u.hit, x]]).post)} likely` },
      { kind: "p", text: always ? (even ? "With these numbers it stays more likely true than not, however often the clue shows up by mistake." : `With these numbers you can be at least ${target} sure it's true, however often the clue shows up by mistake.`)
        : `${even ? "It's more likely true than not" : `You can be at least ${target} sure it's true`} only if the clue shows up by mistake less than ${pct(u.breakEven)} of the time.` },
    ],
    working: [
      `Take ${whole(N)} cases like this. It's true in ${typed(s.common)} of them: ${cases(N * v.prior)}. It isn't in the other ${cases(N * (1 - v.prior))}.`,
      `What you saw shows up in ${pct1(u.hit)} of the ${cases(N * v.prior)}: ${cases(N * v.prior * u.hit)}.`,
      `Take the ${pct1(tenth)} row of the table. Then it also shows up in ${pct1(tenth)} of the ${cases(N * (1 - v.prior))}: ${cases(N * (1 - v.prior) * tenth)}.`,
      `So it's true in ${cases(N * v.prior * u.hit)} out of ${cases(N * v.prior * u.hit + N * (1 - v.prior) * tenth)} cases that look like yours: ${pct1(at)}. The other rows are worked out the same way.`,
      // How the break-even rate is found: the same sum, solved for the number of false alarms.
      ...(always ? [] : [
        `To be exactly ${target} sure, the ${cases(N * v.prior * u.hit)} true cases must be ${target} of all the cases that look like yours: ${cases(N * v.prior * u.hit)} ÷ ${target} = ${cases(N * v.prior * u.hit / u.target)}. That leaves room for ${cases(N * v.prior * u.hit / u.target - N * v.prior * u.hit)} false alarms.`,
        `${cases(N * v.prior * u.hit / u.target - N * v.prior * u.hit)} out of the ${cases(N * (1 - v.prior))} where it isn't true is ${pct1(u.breakEven)}. With more false alarms than that, it falls below ${target}.`,
      ]),
    ],
  };
}

function results(state: State): Answer {
  const s = state as S, v = compute(state), many = s.clues.length, say = `“${s.name.trim() || "It's true"}”`;
  if (v.unknown) {
    if (v.unknown.rows.some((r) => Number.isNaN(r.post))) return impossible;
    return unknownAnswer(s, say, v);
  }
  if (Number.isNaN(v.post)) return impossible;
  const exact = v.t === 0 || v.f === 0, blocks: Block[] = [];
  if (v.single !== undefined) blocks.push({ kind: "p", text: `This treats each clue as a separate check. If two of them could be wrong for the same reason, such as the same test repeated or two reports from one source, together they count for less than this. With only the most telling clue, the answer is ${chance(v.single)}.` });
  if (v.picture) {
    const p = v.picture, there = many === 1 && s.clues[0].seen === "yes";
    const labels = there ? ["clue, and it's true", "clue, but it isn't true", "no clue, but it's true", "no clue, and it isn't true"]
      : ["what you saw, and it's true", "what you saw, but it isn't true", "something else, but it's true", "something else, and it isn't true"];
    blocks.push({ kind: "h", text: `${whole(p.N)} cases like this` }, { kind: "p", text: `What you saw shows up in ${count(p.seen)} of them. It's true in ${count(p.trueSeen)} of those.` },
      p.dots ? { kind: "dots", groups: p.groups.map((g, i) => ({ ...g, label: labels[i] })) }
        : { kind: "table", numeric: [1, 2], head: ["", "It's true", "It isn't true"], rows: [[there ? "Clue" : "What you saw", count(p.groups[0].n), count(p.groups[1].n)], [there ? "No clue" : "Something else", count(p.groups[2].n), count(p.groups[3].n)]] });
    if (p.dots && p.rounded) blocks.push({ kind: "p", small: true, text: "Each dot is one case, so the groups are rounded to whole cases." });
  }
  const moves = `it from ${typed(s.common)} to ${pct(v.post, exact)}`;
  const first = s.clues[0], label = first.label.trim(), wrong = ratesOf(first)[1], traps = text.guess!.traps;
  // The range from counts is a 95% one, not a hard limit, and it may also hold the visitor's own "not sure" ranges.
  const fromCounts = s.clues.some((c) => c.know === "counts"), own = unsureOf(s).length > 2 * s.clues.filter((c) => c.know === "counts").length;
  const unsure = v.unsure && fromCounts ? { ...v.unsure, sentence: `Allowing for luck in counts this size${own ? " and for the numbers you're not sure of" : ""}, it could plausibly be anywhere from ${v.unsure.lo} to ${v.unsure.hi}.` } : v.unsure;
  const trap = many > 1 ? traps.several : first.know === "ratio" ? traps.ratio : first.seen === "no" ? traps.missing
    // A very small false-alarm rate tempts people to read it the wrong way round.
    : first.know === "rates" && wrong <= 0.001 && v.post < 0.99 ? fill(traps.backwards, { almost: pct(complement(wrong)), wrong: typed(first.wrong) })
    // From counts, the tempting figure is the share the visitor typed, not the adjusted rate; a share of none tempts nobody.
    : first.know === "counts" ? (first.cT > 0 ? fill(traps.one, { hit: pct(first.cT / first.nT) }) : traps.ratio)
    : fill(traps.one, { hit: pct(ratesOf(first)[0]) });
  return {
    say, big: `${chance(v.post, exact)} likely`,
    lines: [many > 1 ? `The ${whole(many)} clues together move ${moves}.` : `${label ? `“${label}”` : "The clue"} moves ${moves}.`],
    unsure, blocks, working: workingOf(s, v),
    // The one-clue trap names the clue's own rate, which there isn't one of when only a ratio is known.
    guess: { ask: text.guess!.ask, trap },
  };
}
const impossible: Answer = { none: "With these numbers what you saw could never happen, so there's nothing to work out. Check the percentages.", lines: [], blocks: [], working: [], guess: null };

const clue: Calculator<ClueValues> = {
  id: "clue", fields: FIELDS.clue, compute, results,
  fix(state) {
    const s = state as S;
    // "Not how often it shows up by mistake" only works on its own, and only for a clue that is there.
    for (const c of s.clues) if (c.know === "unknown") { if (s.clues.length > 1) c.know = "rates"; else c.seen = "yes"; }
  },
  check(state) {
    const out: Record<string, string> = {};
    (state as S).clues.forEach((c, i) => {
      if (c.know !== "counts") return;
      if (c.cT > c.nT) out[`clues.${i}.cT`] = `This can't be more than ${given(c.nT)}.`;
      if (c.cF > c.nF) out[`clues.${i}.cF`] = `This can't be more than ${given(c.nF)}.`;
    });
    return out;
  },
  form(state, kit) {
    const s = state as S, many = s.clues.length > 1;
    const options = (FIELDS.clue.clues as unknown as { item: { fields: { know: { options: [string, string][] } } } }).item.fields.know.options;
    return [
      kit.text("name"), kit.chance("common"),
      kit.list("clues", {
        title: (i) => `Clue ${i + 1}`, add: "New information: add another clue", remove: "Remove this clue", canAdd: !isUnknown(s), focus: "label",
        item: (p, i) => {
          const c = s.clues[i];
          return [
            kit.text(`${p}.label`),
            c.know === "rates" || c.know === "counts" ? kit.choice(`${p}.seen`) : null,
            kit.choice(`${p}.know`, "select", { options: many ? options.filter(([v]) => v !== "unknown") : options }),
            ...(c.know === "rates" ? [kit.chance(`${p}.hit`), kit.chance(`${p}.wrong`)]
              : c.know === "counts" ? [kit.sentence("Of {nT} cases where it was true, the clue showed up in {cT}.", p), kit.sentence("Of {nF} cases where it wasn't true, the clue showed up in {cF}.", p),
                kit.help("Rates worked out from counts are uncertain, more so when the counts are small. The answer's range allows for that."),
                kit.help("From a count, the rate used is (count + 1) out of (total + 2), not the raw share. That keeps a count of none from reading as never. It assumes that, before the counts, any rate was as plausible as any other.")]
              : c.know === "ratio" ? [kit.sentence("What you saw is {ratio} times as likely when it's true as when it isn't.", p)]
              : [kit.chance(`${p}.hit`), kit.chance(`${p}.target`)]),
          ];
        },
      }),
    ];
  },
};
export default clue;
