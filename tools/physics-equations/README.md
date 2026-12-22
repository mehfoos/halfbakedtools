# Physics equations

Physics equations with the meaning of every symbol, the conditions each holds under, what it follows from, its source,
a calculator that finds any symbol, and a graph; and a map of how they connect. Built from the fundamentals outward.
Pure mathematics is left out.

## Status and next (22 Dec 2026)

- **First version live since 21 Dec 2026, on the owner's OK of a rendered preview** (20 entries). **Second batch, 22 Dec 2026:**
  85 more, so 105 in all: the rest of mechanics (average and circular motion, projectiles, Newton's third law, friction,
  springs, drag, energy, momentum and collisions, rotation, solids, fluids, orbits) and more of special relativity.
- **Third batch, 22 Dec 2026:** 57 entries on oscillations, waves and sound, so 162 in all.
- **Fourth batch, 22 Dec 2026:** 200 entries on heat, gases, thermodynamics, electric fields, circuits, alternating current,
  magnetism, induction and electromagnetic waves, so 362 in all.
- **Going live (owner, 22 Dec 2026):** each batch of equations goes live by itself once its checks pass, without a preview to
  approve, until the set is comprehensive. A change to the pages' or the map's design still needs a preview.
- **Checks:** each entry read against its source twice, the second time by an AI model that had not made the records, and
  compared with a second textbook, Crowell's *Simple Nature*: 191 agree, 81 are there only in part, 90 are not there, and no
  formula differs (`VERIFICATION.md`, `web/records/second-source.ts`). Browser checks were in headless Chrome only; no real phone,
  Safari, Firefox or screen reader.
- **Sources:** the owner's copies of all sources in `references.json` are filed.
- **Next steps:**
  1. Grow by subject: light and optics, then quantum, atomic, solid state, nuclear and particle physics (volume 3, already
     filed). Each batch: a second reading, and the second source.
  2. A second source for the 171 entries *Simple Nature* does not confirm (elasticity, viscosity, pendulums, decibels, sound
     waves, heat transfer, alternating-current circuits, generators).
  3. Decide the map: which views stay, and how starting points are ringed (D14). It opens grouped by topic while there are
     fewer than four subjects.
  4. Later: material and engineering data tables (D12), numerical solving of simple time-dependent cases (D4).

## Files

- `tool.json`: name, summary, order, topic, status label and pages. `pages/[id].astro` makes a page for every entry,
  `pages/quantity-[id].astro` one for every quantity.
- `references.json`: the sources, in citation order. Records cite them by id.
- `web/records/`: the records. `types.ts` (their shape), the entries (`mechanics.ts`, `motion.ts`, `forces.ts`, `orbits.ts`,
  `energy.ts`, `collisions.ts`, `rotation.ts`, `elasticity.ts`, `fluids.ts`, `oscillations.ts`, `waves.ts`, `sound.ts`, `heat.ts`, `gases.ts`,
  `thermodynamics.ts`, `electric-field.ts`, `electric-potential.ts`, `capacitors.ts`, `circuits.ts`, `alternating-current.ts`,
  `magnetism.ts`, `induction.ts`, `em-waves.ts`, `relativity.ts`), `quantities*.ts`,
  `second-source.ts` (the comparison with the second source), `constants.ts`, `families.ts` (simple and fuller versions compared), `subjects.ts`,
  `readings.ts` (who read a batch a second time). `web/records.ts` gathers them.
- Engine, all pure: `expr.ts` (formula language), `units.ts`, `dim.ts` (dimensions), `solve.ts` (rearranging and numeric
  search), `print.ts` (TeX, MathML, numbers), `plot.ts` (graph as SVG), `model.ts` (links, tags, calculator form),
  `checks.ts` (the six checks), `format.ts`.
- Pages: `render.ts` (HTML made at build time), `calculator.ts` (calculator and graph in the browser), `style.css`.
- Map: `mapdata.ts` (what the map needs, made at build time), `maplinks.ts`, `map-page.ts` (view switch, details,
  address), `map-atlas.ts`, `map-steps.ts`, `map-one.ts` (also draws the path on an equation's page), `map-key.ts`,
  `map-layout.ts`, `map-shared.ts`, `map.css`.
- `public/licenses/`: KaTeX's licence. KaTeX itself comes from the site's `package.json`.

## Adding an equation

1. Read the source itself. Add the entry to its subject's file: the formula once, in the formula language described at
   the top of `expr.ts`; every symbol with its quantity and meaning; the conditions the source states; `from`, with a line
   on how the source gets there; `approxOf` if it is an approximation; a worked example that uses it in one step.
2. Add any new quantity, constant or topic, and the source to `references.json` if it is new.
3. Run `npm test`: it checks links, symbols, dimensions, the worked example, the round trip and loops.
4. Leave out `checks` until a second reader has read the entry against the source; then record it in `readings.ts` and
   `VERIFICATION.md`.
