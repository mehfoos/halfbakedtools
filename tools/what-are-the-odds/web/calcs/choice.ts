// Weighing up a choice: the average of each option, and the worst and best cases the average hides.
import { breakEvenChance, complement, expected } from "../calc.ts";
import { el } from "../charts.ts";
import { blankItem, fieldAt, frac, typed, type Chance, type ListField, type State } from "../state.ts";
import { FIELDS } from "../fields.ts";
import { article, chance, given, money, pct, pct1 } from "../format.ts";
import type { FormKit } from "../ui.ts";
import type { Answer, Block, Calculator } from "./types.ts";

interface Outcome { label: string; value: number; chance: Chance }
interface Option { name: string; outcomes: Outcome[] }
interface S { unit: string; options: Option[] }

const LAST = "Otherwise", ONLY = "For certain", TINY = 1e-12, LIMIT = 1e12;

/** The chance that one of several outcomes happens, when no two can happen together: the average of "1 if it happens". */
const total = (ps: number[]) => expected(ps.map((p) => [1, p])).mean;
/** The chance left for "Otherwise". Below 0 when the chances typed pass 100%; NaN while one of them isn't a number. */
function leftOver(o: Option): number {
  const left = complement(total(o.outcomes.slice(0, -1).map((x) => frac(x.chance))));
  return Math.abs(left) < TINY ? 0 : left;   // 10% + 20% + 70% is 100%, whatever the computer's last decimal says
}

interface Case { value: number; chance: number }
interface OptionValues { mean: number; worst: Case; best: Case; /** The chance of each outcome, "Otherwise" included. */ chances: number[] }
export interface ChoiceValues {
  options: OptionValues[];
  /** Options with the highest average: more than one when they are level. */
  top: number[];
  /** How far the best average is ahead of the next one down. */
  ahead: number;
  /** Options that could turn out worse than the safest option can, with a chance under 50%: a loss the average hides. */
  risky: number[];
  /** For a two-outcome option: the chance of its first outcome at which it draws level with another option. */
  breakEvens: { option: number; other: number; chance: number }[];
}

function compute(state: State): ChoiceValues {
  const s = state as S;
  const options = s.options.map((o): OptionValues => {
    const chances = [...o.outcomes.slice(0, -1).map((x) => frac(x.chance)), leftOver(o)];
    // An outcome with no chance at all can't be anyone's worst or best case.
    const real = o.outcomes.map((x, i): [number, number] => [x.value, chances[i]]).filter(([, p]) => p > 0), { mean, min, max } = expected(real);
    const at = (value: number): Case => ({ value, chance: total(real.filter(([v]) => v === value).map(([, p]) => p)) });
    return { mean, worst: at(min), best: at(max), chances };
  });
  const means = options.map((o) => o.mean), high = Math.max(...means), scale = Math.max(...s.options.flatMap((o) => o.outcomes.map((x) => Math.abs(x.value))));
  const level = (a: number, b: number) => Math.abs(a - b) <= TINY * scale;
  const top = means.flatMap((m, i) => (level(m, high) ? [i] : [])), rest = means.filter((_, i) => !top.includes(i)), safest = Math.max(...options.map((o) => o.worst.value));
  return {
    options, top, ahead: rest.length ? high - Math.max(...rest) : 0,
    risky: options.flatMap((o, i) => (o.worst.value < safest && o.worst.value < o.best.value && o.worst.chance < 0.5 - TINY ? [i] : [])),
    breakEvens: s.options.flatMap((o, i) => {
      if (o.outcomes.length !== 2 || o.outcomes[0].value === o.outcomes[1].value) return [];
      return means.flatMap((m, j) => {
        const x = j === i ? NaN : breakEvenChance(o.outcomes[0].value, o.outcomes[1].value, m);
        return x > 0 && x < 1 ? [{ option: i, other: j, chance: x }] : [];
      });
    }),
  };
}

const quoted = (names: string[]) => (names.length < 3 ? names : [names.slice(0, -1).join(", "), names.at(-1)!]).join(" and ");
const aChance = (p: string) => `${article(p)} ${p} chance`;

function results(state: State): Answer {
  const s = state as S, v = compute(state), amount = (x: number) => money(x, s.unit);
  const name = (i: number) => `“${s.options[i].name.trim() || `Option ${i + 1}`}”`, label = (o: Option, j: number) => (o.outcomes.length === 1 ? ONLY : o.outcomes[j].label.trim() || `Outcome ${j + 1}`);
  const ahead = amount(v.ahead) === amount(0) ? `less than ${amount(0.01)}` : amount(v.ahead), pair = (c: Case) => `${amount(c.value)}, ${chance(c.chance)}`;
  /** An option's outcomes that can happen, in the order typed. */
  const real = (i: number) => s.options[i].outcomes.map((x, j) => ({ value: x.value, label: label(s.options[i], j), p: v.options[i].chances[j], typed: j < s.options[i].outcomes.length - 1 && x.chance.unit === "%" ? typed(x.chance) : pct1(v.options[i].chances[j]) })).filter((x) => x.p > 0);
  const blocks: Block[] = [
    { kind: "table", head: ["Option", "Average", "Worst case", "Best case"], numeric: [1, 2, 3], rows: v.options.map((o, i) => [name(i).slice(1, -1), amount(o.mean), pair(o.worst), pair(o.best)]) },
    ...v.risky.map((i): Block => ({ kind: "p", text: `With ${name(i)} there is ${aChance(chance(v.options[i].worst.chance))} of ${amount(v.options[i].worst.value)}. The average doesn't show that.` })),
    ...v.breakEvens.map((b): Block => ({ kind: "p", text: `${name(b.option)} and ${name(b.other)} come out level when the chance of “${label(s.options[b.option], 0)}” is ${chance(b.chance)}. You entered ${typed(s.options[b.option].outcomes[0].chance)}.` })),
    ...s.options.flatMap((_, i): Block[] => [{ kind: "h", text: name(i).slice(1, -1) },
      { kind: "bars", max: 1, axis: "pct", rows: real(i).sort((a, b) => a.value - b.value).map((x) => ({ label: `${x.label}: ${amount(x.value)}`, text: chance(x.p), to: x.p })) }]),
  ];
  return {
    big: v.top.length === s.options.length ? "The options come out the same on average"
      : v.top.length > 1 ? `${quoted(v.top.map(name))} come out the same on average, ahead by ${ahead}` : `${name(v.top[0])} comes out ahead by ${ahead} on average`,
    lines: [], blocks, guess: null,
    working: s.options.map((_, i) => `${name(i)}: ${real(i).map((x) => `${amount(x.value)} × ${x.typed}`).join(" + ")} = ${amount(v.options[i].mean)}.`),
  };
}

const choice: Calculator<ChoiceValues> = {
  id: "choice", fields: FIELDS.choice, compute, results,
  fix(state) { for (const o of (state as S).options) o.outcomes.at(-1)!.label = LAST; },
  check(state) {
    const out: Record<string, string> = {};
    (state as S).options.forEach((o, i) => {
      if (leftOver(o) < 0) out[`options.${i}.outcomes.${o.outcomes.length - 2}.chance`] = "These chances add up to more than 100%.";
      o.outcomes.forEach((x, j) => { if (Math.abs(x.value) > LIMIT) out[`options.${i}.outcomes.${j}.value`] = `Enter a number from −${given(LIMIT)} to ${given(LIMIT)}.`; });
    });
    return out;
  },
  form(state, kit) {
    const s = state as S, value = fieldAt(FIELDS.choice, "options.0.outcomes.0.value");
    return [
      kit.text("unit"),
      kit.list("options", { help: `${value.label} ${value.help}`, title: (i) => `Option ${i + 1}`, add: "Add an option", remove: "Remove this option", focus: "name", item: (p, i) => [kit.text(`${p}.name`, "Name"), ...outcomesForm(s.options[i], p, kit)] }),
    ];
  },
};

/** One option's outcomes. New ones go in above "Otherwise", which always stays last and can't be removed. */
function outcomesForm(o: Option, path: string, kit: FormKit): Node[] {
  const field = fieldAt(FIELDS.choice, "options.0.outcomes") as ListField, last = o.outcomes.length - 1;
  const value = (p: string) => kit.number(`${p}.value`, undefined, { help: false });   // said once, above the options
  const items = o.outcomes.map((x, j) => {
    const p = `${path}.outcomes.${j}`;
    if (j === last) return kit.group(
      last === 0 ? el("p", { class: "sans" }, el("b", {}, ONLY)) : el("p", { class: "sans" }, el("b", {}, LAST), " ", kit.live(() => { const left = leftOver(o); return left >= 0 ? `(${pct(left)}, whatever chance is left)` : ""; })), value(p));
    const remove = kit.button("Remove this outcome", () => { o.outcomes.splice(j, 1); }, `${path}.outcomes.${j}.${j === last - 1 ? "value" : "label"}`, true);
    remove.querySelector("button")!.setAttribute("aria-label", `Remove this outcome (${j + 1} of ${last})`);
    return kit.group(kit.text(`${p}.label`), value(p), kit.chance(`${p}.chance`), remove);
  });
  if (o.outcomes.length < field.max) items.splice(last, 0, kit.button("Add an outcome", () => { o.outcomes.splice(last, 0, blankItem(field) as Outcome); }, `${path}.outcomes.${last}.label`));
  return items;
}
export default choice;
