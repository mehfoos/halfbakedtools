// Several possible explanations: Bayes' rule shared out over 2 to 8 of them, with one to three things seen.
import { bayes, causes as shareOut, expected } from "../calc.ts";
import { calculatorText } from "../content.ts";
import { FIELDS } from "../fields.ts";
import { chance, fill, pct, pct1 } from "../format.ts";
import { fieldAt, frac, type Chance, type State } from "../state.ts";
import type { Answer, Block, Calculator } from "./types.ts";

interface Cause { name: string; common: number | null; fit: Chance[] }
interface S { saw: string[]; causes: Cause[] }

const text = calculatorText("causes");
/** A chance still to be typed: it stops the answer until the visitor fills it in, so no figure is made up for them. */
const blank = (): Chance => ({ v: null, unit: "%", unsure: false, lo: null, hi: null });
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(a, b);

export interface CausesValues {
  /** Each explanation's share before and after what was seen, in the visitor's order. */
  before: number[]; after: number[];
  /** Before × every fit, and what those add up to. */
  products: number[]; total: number;
}

function compute(state: State): CausesValues {
  const s = state as S, weights = s.causes.map((c) => c.common!), fits = s.causes.map((c) => c.fit.map(frac));
  const before = shareOut(weights, []), after = shareOut(weights, s.saw.map((_, c) => fits.map((f) => f[c])));
  const products = before.map((b, i) => bayes(b, fits[i].map((x): [number, number] => [x, 1])).t);
  // The total is the average fit, each explanation counted by its share before.
  const total = expected(before.map((b, i): [number, number] => [bayes(1, fits[i].map((x): [number, number] => [x, 1])).t, b])).mean;
  return { before, after, products, total };
}

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

function results(state: State): Answer {
  const s = state as S, v = compute(state), name = (i: number) => s.causes[i].name.trim() || `Explanation ${i + 1}`;
  if (v.after.some(Number.isNaN)) return { none: "None of the explanations could produce what you saw. Check the figures, or add an explanation.", lines: [], blocks: [], working: [], guess: null };
  const possible = v.products.filter((x) => x > 0).length;
  // 0% and 100% are written only when they are exact: nothing left for this explanation, or for any other.
  const isExact = (i: number) => v.products[i] === 0 || possible === 1;
  const share = (i: number) => pct(v.after[i], isExact(i));
  const order = v.after.map((_, i) => i).sort((a, b) => (same(v.after[a], v.after[b]) ? a - b : v.after[b] - v.after[a]));
  const top = order[0], ties = order.filter((i) => same(v.after[i], v.after[top]));
  const most = Math.max(...v.before), front = v.before.flatMap((b, i) => (same(b, most) ? [i] : []));
  const blocks: Block[] = [{ kind: "table", numeric: [1, 2], head: ["Explanation", "Before", "After"],
    rows: order.map((i) => [name(i), pct(v.before[i]), { text: share(i), bar: v.after[i] }]) }];
  if (front.length === 1 && !ties.includes(front[0])) blocks.push({ kind: "p", text: `Before what you saw, “${name(front[0])}” was the front runner at ${pct(v.before[front[0]])}.` });
  return {
    big: ties.length > 1 ? `Equally likely: ${list(ties.map((i) => `“${name(i)}”`))}, ${share(top)} each` : `Most likely: ${name(top)}, ${chance(v.after[top], isExact(top))}`,
    lines: [], blocks,
    working: [
      { kind: "table", numeric: [1, 2, 3, 4], head: ["Explanation", "How common (shared out to 100%)", "× how well it fits", "= product", "Share of the total"],
        rows: s.causes.map((c, i) => [name(i), pct1(v.before[i]), c.fit.map((f) => pct1(frac(f))).join(" × "), pct1(v.products[i]), pct1(v.after[i], isExact(i))]) },
      `Each product is divided by the total of the products, ${pct1(v.total)}.`,
    ],
    guess: { ask: fill(text.guess!.ask, { "first explanation": name(0) }), trap: text.guess!.traps.any, lead: list(s.saw.filter((x) => x.trim()).map((x) => `“${x.trim()}”`)) || undefined },
  };
}

const causes: Calculator<CausesValues> = {
  id: "causes", fields: FIELDS.causes, compute, results,
  fix(state) {
    const s = state as S;
    for (const c of s.causes) { c.fit.length = Math.min(c.fit.length, s.saw.length); while (c.fit.length < s.saw.length) c.fit.push(blank()); }
  },
  check(state): Record<string, string> {
    return (state as S).causes.every((c) => c.common === 0) ? { "causes.0.common": "At least one explanation needs a number above 0 here." } : {};
  },
  form(state, kit) {
    const s = state as S, fitLabel = "If this is the explanation, how often would you see “{saw}”?", common = fieldAt(FIELDS.causes, "causes.0.common");
    return [
      kit.list("saw", {
        add: "Add something else you saw", remove: "Remove", item: (p, c) => [kit.text(p, c ? "Something else you saw" : FIELDS.causes.saw.label)],
        // Its figures go with it, so that the others stay beside the right thing seen.
        onRemove: (c) => { for (const x of s.causes) x.fit.splice(c, 1); },
      }),
      kit.list("causes", {
        help: `${common.label} ${common.help}`,
        title: (i) => `Explanation ${i + 1}`, add: "Add an explanation", remove: "Remove", focus: "name",
        onAdd: (item) => { const c = item as Cause; c.common = null; c.fit = s.saw.map(blank); },
        item: (p) => [kit.text(`${p}.name`), kit.number(`${p}.common`, undefined, { help: false }),
          ...s.saw.map((_, c) => kit.chance(`${p}.fit.${c}`, () => (s.saw[c]?.trim() ? fill(fitLabel, { saw: s.saw[c].trim() }) : fitLabel.replace("“{saw}”", "what you saw"))))],
      }),
    ];
  },
};
export default causes;
