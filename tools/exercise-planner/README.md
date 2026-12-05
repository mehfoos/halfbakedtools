# Exercise planner

Suggests a few short lists of exercises that cover the muscle groups (and heart and lung fitness) a visitor chooses,
using only the equipment they have, with charts of what each list works. Live at
https://halfbakedtools.com/tools/exercise-planner/.

## Status and next (5 Dec 2026)

- **In review (5 Dec 2026, branch `exercise-planner-export`, not live):** "Export plan as HTML" in a "More" menu on each
  suggestion, a self-contained offline file with animations, muscle maps, charts and sources (`web/export.ts`; decision in
  `DECISIONS.md`). Waiting for the owner to approve the preview; then merge to `main`.
- **Latest (5 Dec 2026, owner approved the preview):** defaults are up to 7 exercises and 2 suggestions (were 10 and 3);
  later suggestions share as few exercises as possible among equally good lists; front and back muscle maps beside each
  exercise's animation (solid = direct, hatched = indirect, dashed = steadied).
- **Status:** alpha. "Show how" animations finished 23 Nov 2026: every exercise version has a how-to link and a
  drawing, all "Partly checked: text only" in `VERIFICATION.md`. Source order for how-to links: `DECISIONS.md`.
- **Open:** Crawford et al. 2025 unread (paywalled); Kikuchi 2017 is CC BY-NC-ND (revisit if the site goes
  commercial); not yet tried in the real Safari and Firefox apps or on real phones (engine checks passed 23 Nov);
  muscle-map shapes not yet checked against an anatomy figure. Possible next: a combined muscle map per option.

## Files

```
tool.json             name, summary, status, pages
pages/index.astro     the planner
pages/methods.astro   methods, sources, what has been checked, limitations (exercise tables are generated from the catalogue)
web/catalogue.ts      muscle groups, equipment, presets and every exercise: muscles (direct / indirect / steadied),
                      equipment needed, Compendium MET rows; edit exercises here
web/pelland-table-1a.ts  Pelland et al. Table 1A, transcribed exactly: which exercises the study counted as direct or
                      indirect for each muscle it covers
web/planner.ts        pure planning code: equipment filter, fractional-set counting, search, varied suggestions
web/chart.ts          SVG radar and bar charts (pure)
web/ui.ts             page behaviour; settings live in the page address
web/export.ts         "Export plan as HTML": wraps one option in a self-contained, script-free file (pure)
web/planner.test.ts   tests (run with npm test from the repository root)
references.json       references, in citation order
DECISIONS.md          intent and design decisions
VERIFICATION.md       what was checked against which archived document, and when
```

## Adding or changing an exercise

1. Add it to `EXERCISES` in `web/catalogue.ts` with the joint movements it loads (`moves`).
2. For each muscle, check `web/pelland-table-1a.ts` (Pelland et al. 2026, Table 1A). If the table classifies this
   exercise for that muscle, follow it exactly and add `sources: { muscle: "Name exactly as printed" }`. Never adapt or
   invent a table name (e.g. "dumbbell variant"): if the exact exercise isn't in the table, it isn't sourced.
3. Every other muscle is the planner's own assumption: assign it from the movements, using the OpenStax muscle
   tables, and leave it out of `sources`. The site then marks it ◇ with an "Assumption" caveat. The tests check
   every `sources` entry against the table.
4. For aerobic activities, copy the Compendium row(s) exactly (code, MET, description). Don't adjust MET values.
5. Record the check in `VERIFICATION.md`, then run `npm test`.
