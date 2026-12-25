# Adding a calculator

Write `web/calcs/<id>.ts` and `web/calcs/<id>.test.ts`. Nothing else needs an edit: `registry.ts` finds every file here
except `types.ts`, tests and names starting `_`, and `calcs.test.ts` runs every test here from `npm test`. The page, title,
opening line, assumptions, related links, examples and the methods page come from `content.ts` by id. The texts, inputs
(`fields.ts`) and examples of all fifteen calculators are already in place. `repeat.ts` and `rate.ts` are the simplest patterns to
copy; `clue.ts` has lists, modes and many unsure inputs.

## The module (types in `types.ts`)

```ts
const luck: Calculator<LuckValues> = {
  id: "luck", fields: FIELDS.luck,
  fix(state) {},          // optional: put a state right (keep two lists the same length). May change state
  check(state) { return {}; },  // optional: problems between fields, by path: { k: "This can't be more than the total, 10." }
  compute(state) {},      // every number, straight from calc.ts. No DOM, no text
  results(state) {},      // the answer as plain data (Answer). No DOM
  form(state, kit) {},    // the form: an array of kit.* pieces (null is skipped)
};
export default luck;
```

`compute` and `results` are only called with a valid state. The module is also loaded when the site is built, so nothing outside
`form` may touch `document`. No probability arithmetic here: use calc.ts. `frac(chance)` and `Number(state.level)` are fine.

**State** is plain: text, numbers (`null` when an optional one is empty), booleans, lists. A chance is
`{ v, unit: "%" | "in", unsure, lo, hi }`: read it with `frac(c)` (0 to 1), `rangeOf(c)` and `typed(c)` (as the visitor typed it,
"1 in 6"). An `amount` field (`count`'s rate) has the same shape with no unit. A path names one value: `"k"`, `"clues.0.hit"`.
The page address is made from `fields`; there is nothing to write for it. In an address, lists count from 1 (`clues.2.hit=95`),
chances are `2`, `1in200` or with a range `2~1~5`, and `g=0` means guessing is skipped.

**Answer** (`results`): `say` (line above), `big`, `lines` (sentences; the "Because you're not sure" sentence is added after them),
`unsure`, `blocks` (everything after), `working` (strings become numbered steps, blocks go between), `guess`. Do not add the
assumption line, the guess, the "most worth finding out" bars or the related links: ui.ts does. Set `none` to a sentence when there
is no answer (`{ none, lines: [], blocks: [], working: [], guess: null }`).

**Guess first:** return `guess: { ask, trap, lead? }`, with the text from `calculatorText(id).guess` (`traps.any`, or by the kind of
question) and `fill(text, { hit: "90%" })` for its markers. Return `null` for a mode that skips it. `lead` says what is being guessed when there is no `say`.

**Unsure inputs:** `unsureReport(inputs, fn, format, max)` from `unsure.ts`, where `inputs` are the non-null results of
`unsureInput(label, chance, { rises?, turn? })` and `fn(values)` is the answer for those values in that order. Give `turn` where the answer peaks inside
the range (k/n for "exactly k of n"; `k × per / t` for a Poisson rate). `sentence` in the report replaces the "Because you're not sure" one (`risk`). Give `rises` for all of them if there can be more than 6 (`several`). `max` is 1 for a chance.

**Blocks:** `{ kind: "p", text }`, `{ kind: "h", text }`, `table` (a cell may be `{ text, bar }` with bar 0 to 1; `numeric` columns; `own` row),
`bars` (from, to, `mark`, `own`, `axis`), `line` (chance 0 to 100% against x, with `band` and `mark`), `density` (a curve, shaded range and what was seen),
`dots`. Make a count chart with `distribution({ pmf, likeliest, max, ask, own, xLabel, exact })` from `dist.ts`: it picks the visible stretch and writes the
caption; `likeliest` comes from the `likeliest...` functions in calc.ts; `exact(j)` says that a chance of 0 at j is really 0, so it reads "0%". Also there: `sample` and `wholeSteps` for curve points, `roundUp` for the end of an axis. For the height of a rate's curve use
`binomPmf(k, n, x)` (beta) or `poisPmf(k, x * T)` (gamma): the same shape as the density. Every `line` and `density` needs `text`, saying its numbers.

**Form pieces** (`FormKit` in ui.ts), labelled from `fields.ts` unless given a label: `kit.text`, `kit.number`, `kit.chance` (and amounts; third
argument is a unit after the box), `kit.choice(path, "radio" | "select", { options })`, `kit.sentence("Of {nT} cases, {cT}.", base)`, `kit.list(path, { item, add, remove, title, focus, onAdd, onRemove, help })` (`help` is said once, above the items; leave it out of each with `kit.number(path, undefined, { help: false })`),
`kit.group`, `kit.pair`, `kit.button(text, act, focusPath)`, `kit.more("More options", ...)`, `kit.help`, and `kit.live(() => text)` for text that follows what is typed
(labels can be functions too). A choice, tick box or button rebuilds the form, so `form` just returns what suits the state now.
Only inputs on the page can block the answer.

**Numbers as text** (`format.ts`): `chance` for headlines (adds "1 in N" under 1%), `pct` for charts, `pctEnds` (or `numEnds`) for the two ends of a range, `pct1` in the working, `num` for averages,
`whole` for counts, `given` for a number as typed, `money`, `stretch(5, "year")` ("a 5-year stretch"), `article` ("a" or "an" before a number), `plural(text, "time", "times")`. Pass `exact = false` to `pct`, `pct1` or `chance` when the true answer
isn't exactly 0 or 1, so that rounding in the computer can't show "100%".

## The test

`checkExamples(calc, (example, state, answer) => ...)` from `_check.ts` runs the defaults and every example: no exceptions, finite
numbers, no "NaN", "undefined" or unfilled `{markers}`, charts within their scales. In the callback compare `compute(state)` with
direct calls to calc.ts, written out from the example's numbers. Add the edge cases: smallest and largest inputs, each mode, 0% and 100%.
`stateOf(calc, { p: "5%", n: 20 })` makes a state.

Then build the site and look at the page at 390 px and 1280 px wide, with every example.
