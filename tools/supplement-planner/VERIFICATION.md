# Verification log

What each statement was checked against, and when. Nothing here was checked by a pharmacist or doctor.

| Item | Status | Checked against | Date |
|---|---|---|---|
| NIH fact sheets (16) | Read for the statements used | The live pages, opened in a browser | 2026-12-25 |
| NHS pages (26) | Read for the statements used | The live pages | 2026-12-25 |
| NHS pages added after the independent check (7) | Read for the statements used | The live pages | 2026-12-26 |
| Medicine notes | Each source sentence matched to the page text by script, then put in our own words | NIH and NHS pages | 2026-12-25 |
| Studies: figures checked in the full paper (13) | Checked | `iron-coffee-c`, `iron-c-trial`, `iron-alternate`, `k2-d3-valve`, `d-magnesium-status`, `d-calcium-older`, `folate-b12`, `magnesium-24-weeks`, `iron-bisglycinate`, `iron-side-effects`, `omega3-forms-same`, `d2-d3`, `zinc-forms` | 2026-12-25 |
| Studies: abstract only (45) | Full paper not yet checked | `iron-calcium-review`, `iron-calcium-forms`, `iron-calcium-trial`, `iron-zinc-water`, `iron-zinc-copper`, `iron-zinc-trial`, `iron-zinc-review`, `prenatal-tablets`, `iron-magnesium`, `iron-magnesium-aspartate`, `coffee-meal`, `zinc-calcium-meal`, `zinc-calcium-forms`, `zinc-calcium-longer`, `zinc-copper-six-weeks`, `zinc-copper-cases`, `zinc-magnesium`, `calcium-magnesium-none`, `calcium-magnesium-lower`, `b12-c-lab`, `b12-c-children`, `copper-c-absorption`, `copper-c-activity`, `selenium-c`, `selenate-c`, `k2-bone`, `k2-d3-artery`, `d-magnesium-trial`, `d-calcium-young`, `fat-soluble-cells`, `e-k-trial`, `d-fat-meal`, `omega3-fat-meal`, `omega3-low-fat`, `iron-copper`, `folate-zinc-dose`, `folate-zinc-crossover`, `folate-zinc-months`, `iron-a-cereal`, `iron-a-none`, `magnesium-forms`, `magnesium-oxide`, `omega3-forms-differ`, `calcium-forms-citrate`, `calcium-forms-same` | 2026-12-25 |
| Studies added with the 82 further pairs (46) | Abstract only. Full paper not yet checked | `a-c-levels`, `a-calcium`, `a-zinc-children`, `a-zinc-review`, `b-complex`, `b6-c`, `b6-magnesium`, `b-omega3`, `folate-omega3`, `b12-calcium`, `b12-zinc-women`, `b12-zinc-children`, `c-e-levels`, `c-e-vessels`, `c-calcium`, `c-zinc`, `d-folate`, `d-iron-older`, `d-iron-children`, `d-zinc`, `d-omega3-form`, `d-omega3-children`, `e-iron`, `e-selenium`, `e-omega3-men`, `e-omega3-women`, `folate-iron`, `folate-minerals`, `copper-minerals`, `calcium-selenium`, `calcium-omega3`, `iron-selenium`, `iron-omega3-absorption`, `iron-omega3-levels`, `selenium-zinc`, `d-iron-adults`, `e-copper-zinc`, `e-calcium`, `a-zinc-trial`, `iron-folate-minerals`, `c-folate`, `b6-e`, `b12-athletes`, `a-folate`, `a-copper`, `a-c-cervix` | 2026-12-27 |
| Pairs with no study found | Two PubMed searches for each, titles all read. The planner lists them as “No study found” | PubMed | 2026-12-27 |
| Independent review of the 82 further pairs | Done by a second AI reader: every new statement against its abstract, every title for the pairs with no study found. 18 findings, then 5 on the fixes, all changed the same day | PubMed abstracts | 2026-12-27 |
| Independent review of the wording | Done by a second AI reader: all statements against NIH and NHS pages and abstracts, 8 full papers, 147,454 plans. 49 findings, then 13 more on the fixes. Changes made the same day | The sources, read again | 2026-12-26 |

## Notes

- PubMed was the only study database searched (25 questions, then two searches for each of 82 pairs; the terms are on the methods page). Book chapters and trials against a dummy pill only were not used.
- Several full papers could not be opened: a bot check, a paywall or a site error. None was worked around.
- NHS vitamin pages show "last reviewed 3 August 2020" and a review date that has passed.
- The sorting is tested against every mix of nine supplements in eight combinations of settings (`web/plan.test.ts`).
