# Milestone Age Finder

Shows the ages that public health and professional bodies publish for children's developmental milestones, side by
side: one row per body, each with what that body means by its age, how it describes the skill, and its own line on
when to speak to a professional. It collates what bodies have published and adds no advice of its own. Ages are never
averaged or merged, and the tool asks nothing about a child.

## Status and next (7 Dec 2026)

- **Live (alpha) since PR 15 merged on 6 Dec 2026.** First set (the pilot): sitting, crawling, standing and walking,
  from birth to 2 years. 42 rows from 14 bodies, 26 references.
- **By age page live since PR 19 merged on 6 Dec 2026** (owner's request and merge): the same rows in six age bands.
  Rows render through `components/MRow.astro` on both pages.
- **Speech and language live since PR 22 merged on 7 Dec 2026** (owner's merge): six milestones, birth to 2 years,
  40 rows from 10 bodies, first pass and independent check (findings applied, not re-checked). Working table and
  check: `milestones/speech-first-pass-working-table.md` and `milestones/speech-independent-check.md` in the owner's
  project files.
- **Social, hand skills and thinking live since PR 24 merged on 7 Dec 2026** (owner's merge): six milestones, birth
  to 2 years, first pass and independent check (findings K1–K15 applied, not re-checked). Check:
  `milestones/social-independent-check.md` in the owner's project files. K16 (Health New Zealand's speech table
  for live speech rows) live since PR 25 merged on 7 Dec 2026 (owner's merge).
- **2 to 5 years live since PR 26 merged on 7 Dec 2026** (owner's merge; first pass and independent check, T1–T8
  applied, not re-checked; owner chose
  "all 18 skills at once", 7 Dec 2026): pages `2-to-5` and `2-to-5-by-age`, data in `web/older.ts` (scale 24 to 60
  months), 18 milestones that 3 or more bodies give ages for). Count: `milestones/skills-2-5y-count.md` in the owner's
  project files. 9 new owner's copies saved 7 Dec (HSE 3–5 y and communication 2–5 y, 1177 2–3/3–4/4–5 år, UNICEF
  2 y, AAP 2 y, 3–4 y, 4–5 y), checksums matched on download.
- **Checked:** a first pass and one independent check by a separate session (no wrong age; 25 findings applied). The
  changes made after that check, and the rows' short descriptions, have not been read against the copies a second
  time. Details: `VERIFICATION.md`.
- **Next, in the plan's order** (each step waits for the owner's word):
  1. Save and read the sources still missing (through the owner's Chrome): the French child health record, 1177's
     table page on when children learn different movements, WHO's own page or the 2006 paper, HSE's page on babies
     born early. To settle whether UNICEF's lists are independent of CDC's: an archived CDC 1 year checklist from
     before February 2022.
  2. Read the bodies not yet read: Raising Children Network (Australia), the Spanish Association of Paediatrics, the
     handbooks of Brazil, Taiwan and Japan, the American Academy of Pediatrics' milestone list pages, other NHS pages.
  3. A second reading of the rows as they now stand against the copies.
  4. Birth to 5 years: done for the skills 3 or more bodies give (birth to 2: movement, speech, social, hands,
     thinking; 2 to 5: 18 skills). Skills given by fewer bodies are not covered.
  5. Decide whether to cover later childhood and puberty timing, which the bodies publish in a different form.
- **Proposed, outside this folder (a site change, not made):** a row for this tool in the table in the repository's
  root `README.md`.
- Re-check every row against the sources by 6 Dec 2027, or sooner if an error is reported.

The plan, the source survey, the working table with the place of every row in its source, and the independent
check's findings are in the owner's plan doc: https://claude.ai/artifact/CJzSAq3BvQ8euTbHncKAve

## How it works

- `web/milestones.ts` holds everything the page shows: the kinds of age (`KINDS`), and for each milestone its rows
  (`SECTIONS`). A row has the body, the age as text, its kind, a short description, its reference ids, and the
  numbers to draw on the 0 to 24 months scale (`range`, `points`, `ticks`, `seekAt`). It is written by hand from the
  checked working table. Nothing is calculated.
- `pages/index.astro` renders the rows by milestone and `pages/by-age.astro` by age band (`BANDS`, `byAge`), both at
  build time through `components/MRow.astro`. The pages have no script.
- `pages/methods.astro` reads its counts and lists from the same file.
- `web/milestones.test.ts` checks the file's shape, that every number drawn is in the row's own text, and that
  `references.json` starts in order of first citation.

## Adding a row or a milestone

1. Save the body's page as an owner's copy (AGENTS.md, "Sources") and add it to `references.json`. If a row cites a
   new reference, put the reference where its first citation falls, so the numbers stay in citation order.
2. Read the age, what the body says its ages mean, its description of the skill and any seek-advice line from the
   copy. Pick the kind from what the body says, never from the number. If the body does not say, use "Typical" for
   prose and "Not defined" for a bare list.
3. Add the row to `web/milestones.ts`; a body that gives no age is named in the section's `none` text instead.
4. Log the check in `VERIFICATION.md`, update the methods page in the same commit, and have a separate session check
   the rows against the copies before the owner sees a preview.

## Files

- `tool.json`: name, summary, tagline, order, topic, status, health and pages
- `pages/`: the Milestones page, the By age page and the methods page
- `components/`: one row (`MRow.astro`) and the legend and axis (`Scale.astro`)
- `web/`: the data file and its tests
- `references.json`: references, in citation order, each with the owner's copy's file name and checksum
- `DECISIONS.md`: intent and decisions
- `VERIFICATION.md`: verification log
