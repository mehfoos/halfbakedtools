# Milestone Age Finder

Shows the ages that public health and professional bodies publish for children's developmental milestones, side by
side: one row per body, each with what that body means by its age, how it describes the skill, and its own line on
when to speak to a professional. It collates what bodies have published and adds no advice of its own. Ages are never
averaged or merged, and the milestone pages ask nothing about a child. The Height and weight page does: it places a
child's height, weight, body mass index and head size in published growth references.

## Status and next (1 Jan 2027)

- **Fixes from the review of 2 to 5 years (1 Jan 2027, owner: "proceed with this"): live.** M5: each band of 2 to 5 by age takes in the dated seek-advice lines of the birth to 2 rows (24 months in the
  first band's box, the rest in a closed list; `byAge2`). M6: every dated reason on HSE's 3 to 5 years page is shown, two of
  them (`LISTED_2_5`) without a milestone; lines from its book added to seven rows. M7: Singapore's 27 months for joining two
  words, and its 24 month line; Methods corrected. G3: `stepFor` for the United States (2 years) and South Korea (3
  years). Checked by a separate reader the same day: no wrong age; F1 to F16 applied, not re-checked
  (`milestones/2-5-fixes-independent-check.md` in the owner's project files). Left for the owner: the report's smaller points (its link is in the project's
  notes); HSE's book also prints its own ages on pp. 62, 63 and 69 to 72, of which only
  stairs and catching are used; F17 (its line on wetting in the day from 5 years, p. 44); two reasons at 24 months on HSE's
  1 to 2 years page (stairs while holding on, no interest in other people).
- **Fixes from the review of birth to 2 (31 Dec 2026, owner chose "Fix all six", then "Second check first, then
  live"): live.** M1: HSE's general line (losing a skill) on its birth-to-2 rows, CDC's line completed. M2: each band's box
  keeps the lines for younger ages in a closed list (`seekEarlier`). M3: corrected age in "Read first". M4: new area
  "Seeing and hearing" with two topics, 15 rows. G1: under 2 the page takes a date of birth only (`TYPED_FROM`), and
  date of birth is the first choice. G2: a note for the first 3 weeks. The 6 new
  pages were saved on 1 Jan 2027. The 15 rows were checked by a separate reader: no wrong age, missed
  lines added (`VERIFICATION.md`). UNICEF's two lines on when to seek advice (eyes, loud
  noises) added 1 Jan 2027 on the owner's yes. Left for the owner: cooing, reaching, hands to the mouth; Singapore's line on lost language skills; the report's smaller
  points (its link is in the project's notes).
- **Offline copy (26 Dec 2026, owner's ask):** the whole tool as one HTML file, linked in the footer. `"offline": true` in
  `tool.json`; made from the built pages by `site/src/lib/offline-copy.mjs`, so new pages are included by themselves.
  Checked in headless Chrome from disk only; not in Safari, Firefox or on real phones.
- **Height and weight page, live since 24 Dec 2026 (PR 53, on the owner's word).** `pages/growth.astro`,
  `web/growth.ts` (row choice, LMS), `web/growth-charts.ts` (drawing), `web/growth-ui.ts` (page),
  `data/growth.json` built by `pipeline/build_growth.py FOLDER_OF_COPIES` (needs `pdftotext`). References: WHO, China,
  India, US, Japan (survey team's L, M, S by month to 6 years 5 months, then averages), South Korea, UK. India under 5, the UK under 4, South
  Korea under 3 and the US under 2 use WHO's standards, so `withWho()` gives them WHO's table there. Independently checked 24 Dec (no wrong figure); its points G1 to G20
  are applied. Japan's young children were read a second time (J1 to J8) and the row choice corrected; the new monthly
  tables are checked by script only. **Added 24 Dec (PR 56, on the owner's word): body mass index, head size,
  Thailand (its digits are read from their outlines, needs `pdftocairo`), and England's shares by ethnic group
  (`data/growth-england.json`); independently checked, no wrong figure, B1 to B12 answered.** CDC's head size
  chart from 2 to under 3 and a line on its 2022 charts for very high body mass index were added after (B4, B8; script
  checks only). Next: replace South Korea's charts when the 2027 ones
  come out (due end of December 2027). Not found: Indonesia's tables (the
  sites don't open), any Pakistani ministry statement on growth figures; Hong Kong has curves only.
  Terms to know: WHO's data may not be used to promote a business, South Korea's not commercially; the Chinese and
  Indian tables print no reuse terms. Saudi Arabia (CC BY-NC-ND), Brazil and Mexico (single studies) and Germany are left out. The UK data's notes allow free use with the source named, but not profit from supplying it or promoting other products.
  **United Kingdom added (24 Dec, evening):** WHO's from 2 weeks to 4 years, British 1990 from 4 to 20; "needs permission" was wrong. The notes at the 5 year step now say why it is there (WHO's paper, the Indian Academy's own chart). Read a second time: no wrong figure; U1 to U3 and U5 applied (a UK child aged 3 or 4 is told on the card that the figures change at 4). Next for India: the Indian Council of Medical Research's standards (birth to 2, then 2 to 18).
- **Two topics from the French child health record, 24 Dec 2026 (owner saw the preview and chose
  "Check first, then merge"):** holding the head up (8 rows) and following simple instructions (8 rows), birth to
  2 years. The owner asked for anything new and important in the record. Past age 8 it has nothing the tool lacks.
  First pass and independent check the same day (no wrong age; H1 to H11 applied, not re-checked;
  `milestones/french-two-topics-independent-check.md` in the owner's project files). Also new in the record, given by three or more bodies and **not
  added: running, kicking a ball, eating with a spoon** (owner can still ask for them). "Check age" now also covers
  the French doctor's questions; the pointing row for Santé publique France was corrected from the record.
  Findings: `milestones/french-record-check.md` in the owner's project files.
- **Known gap:** Singapore's booklet (printed p. 5) also asks at the 6 month visit whether the child can roll over, with
  "tell your doctor" if not; the rolling row does not show it, and its later visits' questions have not been compared
  with the rows. Kept out of this round (owner's rule: add little more from Singapore).
- **Seven missed milestones, live since PR 50 merged on 22 Dec 2026 (owner's merge)** (first pass and independent check
  the same day, no wrong age, findings applied; rows changed after the check not independently checked again). The owner asked for a search for new and important milestones the tool lacks, not for
  more bodies on topics it has. Added: rolling over, first tooth (birth to 2, new area "Body changes"); staying dry in
  the day (2 to 5); all adult teeth except wisdom teeth, all speech sounds, coping with traffic alone, understanding
  that death is permanent (school-age page). 15 new owner's copies saved 22 Dec, 12 Parenting copies reused. New label
  "Not before" (kind `until`). Left out, only one body with ages: voice breaking, growth spurt, when growth stops.
  Search notes: `milestones/missed-milestones-candidates.md` in the owner's project files.
- **School age, 3 more skills, live since PR 40 merged on 13 Dec 2026 (owner's merge; owner chose "Merge now, add
  the 3 after"):** doing up buttons, getting dressed without help, hopping on one foot (from the independent check's
  F10; copies already saved). Ages before 5 years are not drawn on this page (a test checks it); they are named under
  the rows. Independently checked (G1–G7 applied: HSE hopping seek line at 5 years, HSE skipping by 5 years on the
  live skipping topic, earlier ages named, RCN buttons line reworded). Open, owner's
  call: the RCN buttons line ("fine motor skills are improving … using zips and buttons") is weak, like its laces
  line; both are kept.
- **School-age page (about 5 to 12 years) live since PR 39 merged on 13 Dec 2026** (owner's merge; independently
  checked, F1–F9 applied, not re-checked): `pages/school-age.astro`, data in `web/school-age.ts`
  (scale 4 to 16 years, labelled in years). 8 topics the owner chose 13 Dec (each given an age by 3 or more bodies):
  losing the first baby tooth, staying dry at night, writing their own name, riding a bike, tying shoelaces, brushing
  teeth without help, skipping, catching a ball. 23 new owner's copies, 5 Parenting copies copied into the tool's
  folder. New kinds: "Should be able", "Share still wetting", "Seek-advice age only". The first pages' label lists
  now show only the kinds their rows use. Count: `milestones/skills-5-12y-count.md` in the owner's project files.
- **Puberty page live since PR 34 merged on 10 Dec 2026** (owner's merge): start of puberty in girls and in boys, and
  the first period; 12 rows from 5 bodies; first pass and independent check (F1–F3, F5 applied).

- **Readability round 3, live 7 Dec 2026 (PR 33):** week ages placed in the By age bands and drawn on the scale (converted at 52/12 weeks a month; text keeps weeks).
- **Readability round 2, live since 7 Dec 2026 (owner: "go ahead"):** page by age
  first, by-age pages folded, notes in one "Read first" section. Round 1 (option D) live since PR 31, 7 Dec 2026.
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
- **Checked:** a first pass and one independent check by a separate session for each round (no wrong age), then a
  second reading on 7 Dec 2026 of all 216 live rows, as they stand on `main`, against the 35 owner's copies (every
  SHA-256 matched on download): every age, description, kind and seek-advice line matched its copy. One label fixed
  (HSE pretend play: "By 3, 4 and 5 years"). Details: `VERIFICATION.md`.
- **Phone age scale live since PR 29 merged on 7 Dec 2026** (owner's merge): on narrow screens
  each row's scale now has its own month labels (every 6 months on birth to 2, every 12 on 2 to 5), because the
  shared axis above the rows is hidden there. The labelled grid lines are drawn darker than the in-between ones on
  every width, so they match the axis labels on desktop too. Owner reported the phone scale was hard to read.
- **Next, in the plan's order** (each step waits for the owner's word):
  1. Save and read the sources still missing (through the owner's Chrome): 1177's
     table page on when children learn different movements, WHO's own page or the 2006 paper, HSE's page on babies
     born early. To settle whether UNICEF's lists are independent of CDC's: an archived CDC 1 year checklist from
     before February 2022.
  2. Read the bodies not yet read: Raising Children Network (Australia), the Spanish Association of Paediatrics, the
     handbooks of Brazil, Taiwan and Japan, other NHS pages. The AAP 2 year page, saved 7 Dec for the 2 to 5 pages,
     also gives ages for first words, two-word phrases and walking (birth to 2), not yet added there.
  3. Later childhood (owner said to cover it, 7 Dec 2026): puberty live 10 Dec 2026; school age first pass 13 Dec
     2026 (above). Past 8 years only teeth, traffic and death are covered (22 Dec 2026, above): few
     bodies give skill ages there (1177 8-9 and 10-12 år mostly describe interests). Tasmania's Great Start 5-8 page blocked the browser; try again from its own menu.
  4. Skills given by fewer than 3 bodies, birth to 5, are not covered.
- **Root `README.md` row** for this tool: owner agreed 7 Dec 2026, added in the same PR as the second reading.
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
