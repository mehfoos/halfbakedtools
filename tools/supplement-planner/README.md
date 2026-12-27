# Supplement planner

Someone ticks the vitamins, minerals and omega-3 they take. The planner sorts them into sittings, shows why each pair is
kept apart or not, which forms are better, food, amounts and warnings, and lists medicines to ask a pharmacist about.

## Status and next steps

- **Status:** first version live 26 December 2026. All 105 pairs searched for, and the headline reworded, on 27 December 2026.
- **Owner's copies:** 107 saved (26 December 2026); 46 abstracts added on 27 December are pending until `references.json` has their checksums. The six from PubMed Central are saved web pages; pictures that
  couldn't be embedded stay as links to the live site.
- **Later round:** full papers for the studies read only as abstracts (list in `VERIFICATION.md`), more supplements (iodine, biotin, potassium, probiotics), doses.

## Files

- `tool.json`: name, summary, tagline, order, topic, status label and pages
- `pages/index.astro`: the planner. `pages/methods.astro`: the method, with its tables built from the data
- `web/data.ts`: every statement about supplements, pairs, forms and amounts, with its references
- `web/medicines.ts`: what the NIH and NHS say about medicines
- `web/plan.ts`: sorts products into sittings (pure). `web/state.ts`: the page address. `web/basis.ts`: the line under the headline.
  `web/main.ts`: the page
- `web/*.test.ts`: tests. `web/supplements.css`: styles, all inside `.supp`
- `references.json`, `VERIFICATION.md`, `DECISIONS.md`

## Changing it

- Every pair is in `PAIRS` or, if a search found no study, in `NO_STUDY`; a test checks that none is missing. `apart` is only for a pair an official body says to separate or names as not mixing well;
  a pair that only studies suggest is `study`. A test holds the list of `apart` pairs.
- A medicine note may only repeat what an NIH or NHS page says, and never says a combination is safe.
