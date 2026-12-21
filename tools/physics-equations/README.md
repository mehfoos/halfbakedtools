# Physics equations

Physics equations with the meaning of every symbol, the conditions each holds under, what it follows from, its source,
a calculator that finds any symbol, and a graph; and a map of how they connect. Built from the fundamentals outward.
Pure mathematics is left out.

## Status and next (21 Dec 2026)

- **First version live since 21 Dec 2026, on the owner's OK of a rendered preview:** 20 entries (mechanics, gravitation, special
  relativity), contents in four orders, a page per equation and per quantity, the map with four views, methods page.
- **Checks:** each entry read against its source twice, the second time by an AI model that had not made the records
  (findings and corrections in `VERIFICATION.md`). No entry compared with a second source yet. Browser checks were in
  headless Chrome only; no real phone, Safari, Firefox or screen reader.
- **Next steps:**
  1. Save the owner's copies of the sources (`references.json`, all `"pending": true`), through the owner's Chrome.
  2. Grow by subject, fundamentals first: finish mechanics (average velocity, circular motion, Newton's other laws,
     potential energy and energy conservation, momentum conservation, relativistic momentum, rotation), then
     oscillations and waves, thermodynamics, electricity and magnetism. Each batch: a second reading, and a second source.
  3. Decide the map once real links show their shape: which views stay, and how starting points are ringed (D14).
  4. Widen the numeric search beyond 10^12 before adding an equation that needs it for large numbers (`solve.ts`).
  5. Later: material and engineering data tables (D12), numerical solving of simple time-dependent cases (D4).

## Files

- `tool.json`: name, summary, order, topic, status label and pages. `pages/[id].astro` makes a page for every entry,
  `pages/quantity-[id].astro` one for every quantity.
- `references.json`: the sources, in citation order. Records cite them by id.
- `web/records/`: the records. `types.ts` (their shape), `mechanics.ts` and `relativity.ts` (entries, one file per
  subject), `quantities.ts`, `constants.ts`, `families.ts` (simple and fuller versions compared), `subjects.ts`,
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
