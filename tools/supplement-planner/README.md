# Supplement planner

Someone ticks the vitamins, minerals and omega-3 they take. The planner sorts them into sittings, shows why each pair is
kept apart or not, which forms are better, food, amounts and warnings, and lists medicines to ask a pharmacist about.

## Status and next steps

- **Status:** first version live (26 December 2026), after an independent review and the owner's OK on the preview.
- **Owner's copies:** 101 of 107 saved. Six full papers are still `pending`, tried 26 December 2026: `iron-alternate` and
  `omega3-forms-same` (the publisher's site answered 503, so try again later), `d-magnesium-status`, `d2-d3` and
  `zinc-forms` (a human check), `d-calcium-older` (the publisher shows only the abstract). PubMed Central has all six,
  but shows a browser check that the owner would have to pass in Chrome.
- **Later round:** full papers for the studies read only as abstracts (list in `VERIFICATION.md`), the pairs not yet
  searched, more supplements (iodine, biotin, potassium, probiotics), doses.

## Files

- `tool.json`: name, summary, tagline, order, topic, status label and pages
- `pages/index.astro`: the planner. `pages/methods.astro`: the method, with its tables built from the data
- `web/data.ts`: every statement about supplements, pairs, forms and amounts, with its references
- `web/medicines.ts`: what the NIH and NHS say about medicines
- `web/plan.ts`: sorts products into sittings (pure). `web/state.ts`: the page address. `web/main.ts`: the page
- `web/*.test.ts`: tests. `web/supplements.css`: styles, all inside `.supp`
- `references.json`, `VERIFICATION.md`, `DECISIONS.md`

## Changing it

- A new pair goes in `PAIRS`. `apart` is only for a pair an official body says to separate or names as not mixing well;
  a pair that only studies suggest is `study`. A test holds the list of `apart` pairs.
- A medicine note may only repeat what an NIH or NHS page says, and never says a combination is safe.
