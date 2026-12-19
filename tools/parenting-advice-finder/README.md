# Parenting Advice Finder

Collates what public health bodies and professional bodies publish for parents, by child age and topic, side by side,
with every point linked to the bodies that say it. It reports what bodies say and adds no advice of its own. It is a
parenting tool, not a health tool (`"health": false`, owner, 28 Nov 2026): medical detail (warning signs, fever
thresholds, medicines, remedies) is never restated, only linked to the bodies' own pages.

First topic: crying, 0 to 3 months.

## Status and next (19 Dec 2026)

- **Teenagers, 13 to 17 years, round 3: live since 19 Dec 2026 (PR 47, merged 21:54 UTC on the owner's card tap; owner's ask of 19:36 UTC):** 9 pages saved through the owner's Chrome (ledger `parenting/13-18y/saved-F.tsv`) and read into behaviour (family rules), school (part-time jobs, exam stress, pressure to perform), friends (frenemies), safety (teen driving, bike helmets) and being active (sports injuries). New points on bike helmets, night driving, warming up, recovering from injuries and chores at exam time; independent check applied. `.FILED` markers made for the 9 copies. Round 4 (PR 48, merged 22:20 UTC on the owner's card tap; its deploy failed one test, references.json order, fixed in PR 49): the owner saved 3 Singapore HPB pages by hand (healthhub.sg blocks Claude's tabs): teen sex talk (sex and relationships box), dental check-ups (teeth V1) and a healthy habits guide for teens (eating, being active; EN4 to Widely agreed). Independent check applied; `.FILED` markers made for the 3 copies.
- **Teenagers, 13 to 17 years, round 2: live since 19 Dec 2026 (PR 45, merged 14:05 UTC on the owner's card tap; owner's
  ask of 12:11 UTC; on substances, "I think you can keep it", 12:51 UTC):** two new topics, eating and body image
  (`web/eating-13-17y.ts`, 38 points) and teeth (`web/teeth-13-17y.ts`, 27 points), from 18 pages saved 19 Dec 2026
  (ledger `parenting/13-18y/saved-E.tsv`; 3 Singapore HPB pages blocked) and copies filed for 5–12 years; independent
  checks applied. Signposts under When to get help for sex, relationships and consent, and for puberty, each saying it
  is outside this page's scope (the puberty box links the Milestone Age Finder's puberty page). Alcohol, smoking, vaping and drugs stays a topic. `.FILED` markers made for the 18
  new copies (19 Dec 2026).
- **Footnotes (19 Dec 2026, site change, pushed on the owner's card tap of 12:35 UTC):** on age pages, `†` after a
  translated body's name and `*` after "The same advice is given for" replace two lines repeated under hundreds of
  points; each note is written once under "About this page and its sources" and a tap shows it in place.
- **Teenagers, 13 to 17 years: live since 19 Dec 2026 (PR 43, merged 03:22 UTC on the owner's card tap; calls by Claude under the owner's
  delegation of 18 Dec 2026, "proceed without my involvement and make a judgement call yourself"; DECISIONS.md rows of
  19 Dec 2026):** `pages/13-17-years.astro` through `web/age-13-17y.ts`, eight topics: behaviour, feelings and family
  life (`web/behaviour-13-17y.ts`, with the band's mental health signpost), friends, peer pressure and bullying
  (`web/friends-13-17y.ts`), school and exams (`web/school-13-17y.ts`), sleep (`web/sleep-13-17y.ts`), screens and
  online safety (`web/screens-13-17y.ts`), alcohol, smoking, vaping and drugs (`web/substances-13-17y.ts`, new theme
  "substances"), being active (`web/active-13-17y.ts`) and safety (`web/safety-13-17y.ts`); 439 points, each topic
  with an independent check applied. The modules are generated: change the scripts in the project files
  (`parenting/13-18y/scripts/`), not the `.ts` files. `.FILED` markers made for the 165 cited copies (19 Dec 2026).
  Singapore's 8 large HPB copies read 19 Dec 2026 (owner's ask): six MindSG pages now count on the lines of their
  teen age panels, its eating disorders page is in the mental health signpost, and its screen-use hub (teaser cards
  only) is not used; independent check applied (sleep "breakfast and regular meals" split in two). Live since
  19 Dec 2026 (PR 44, merged 11:41 UTC on the owner's card tap); `.FILED` markers made for the 7 cited HPB copies. Single-author pages and expert interviews
  on a body's site count as the body's (owner, 19 Dec 2026 14:29 UTC). Open, owner's call: KidsHealth NZ's "if you choose to supply" alcohol guidance at 15 to 17 (a note on R9, not
  "Bodies differ"); the Ireland HSE exam page (counted on its own lines only); pages worth saving (Raising Children Network on part-time work and friendships, AAP driving,
  AEP bike helmets and sport, NJi performance pressure).
- **5 to 12 years, two more topics: live since 18 Dec 2026 (PR 42, merged on the owner's card tap; owner's card
  "Both, eating first"):** eating and mealtimes (`web/eating-5-12y.ts`, 29 points, independent check applied) and
  puberty and growing up for 8 to 12 years (`web/puberty-5-12y.ts`, new theme, 67 points, independent check applied;
  its body-safety point S1 went live with the owner's merge tap, on a card that offered leaving it out). `.FILED`
  markers made for the 28 cited copies saved 18 Dec. Open, owner's call: the puberty scope (no sex, relationships,
  online images or gender identity).
- **School-age children, 5 to 12 years: live since 18 Dec 2026 (PR 41, merged on the owner's card tap; built 13 Dec
  2026, owner: "Go ahead with 5-12"; calls under the owner's delegation):** `pages/5-12-years.astro`
  through `web/age-5-12y.ts`, eight topics: behaviour and feelings (`web/behaviour-5-12y.ts`), friends and bullying
  (`web/friends-5-12y.ts`, new theme), school (`web/school-5-12y.ts`), sleep (`web/sleep-5-12y.ts`), screens and online
  safety (`web/screens-5-12y.ts`), being active (`web/active-5-12y.ts`), teeth (`web/teeth-5-12y.ts`) and safety
  (`web/safety-5-12y.ts`); 455 points, each topic with an independent check applied. 150 new copies saved through the
  owner's Chrome (ledger `parenting/5-12y/saved-2026-12-13.tsv`). The modules are generated: change the scripts in the
  project files (`parenting/5-12y/scripts/`), not the `.ts` files. `.FILED` markers made for its 126 cited copies (18 Dec 2026).
  Next (owner's call): the pages listed under "Open for the owner" in each quotes file, and the teenage band.
- **0 to 12 months, source dates rechecked (12 Dec 2026, owner: "Pursue if you recommend"):** the 36 references flagged
  "no date shown" in the 0–3, 3–6 and 6–12 months topics were searched in the owner's copies; none shows a page date, so
  no flag or reference changed (`VERIFICATION.md`).
- **Preschoolers, 3 to 5 years: live since 11 Dec 2026 (PR 35, merged on the owner's card tap).** `pages/3-5-years.astro`
  through `web/age-3-5y.ts`. Five topics live: behaviour and emotions (`web/behaviour-3-5y.ts`), eating and mealtimes
  (`web/eating-3-5y.ts`), sleep (`web/sleep-3-5y.ts`), starting preschool or school (`web/preschool-3-5y.ts`) and play,
  talking and screens (`web/play-3-5y.ts`), each with an independent check applied. KidsHealth NZ counted by its own
  sentences (owner, 10 Dec 2026). `.FILED` markers made for its 57 copies. The modules are generated: change the
  scripts in the project files (`parenting/3-5y/scripts/`), not the `.ts` files.
  **Round 2 live since 12 Dec 2026 (PR 36, merged on the owner's card tap):** toilet training and wet nights
  (`web/toilet-3-5y.ts`) and safety at play (`web/safety-3-5y.ts`); NHS night terrors and AAP sleep hours pages in
  sleep; the AAP "Growing Independence" page read as 4 to 6 years. `.FILED` markers made for its cited copies.
  **Round 3 (owner, 12 Dec 2026 22:44 UTC), live since 12 Dec 2026 (PR 38, merged on the owner's card tap):** new topics teeth (`web/teeth-3-5y.ts`, 50 points, 9 bodies, new theme Teeth) and safety at
  home and in the car (`web/homesafety-3-5y.ts`, 116 points, 9 bodies, under "Keeping your child safe"), each with an
  independent check applied; a "conditions" signpost under When to get help linking bodies' own pages on autism, ADHD
  and children's mental health (signpost only, owner); eating M11 (sitting down to eat) shows the same bodies as home
  safety C3; at 1–3 years, Singapore's dinner-table page counts as "no age given" (owner). 41 new copies saved through
  the owner's Chrome on 12 Dec 2026 (ledger `parenting/3-5y/round3/saved-2026-12-12.tsv`). `.FILED` markers made
  for its cited copies. Skipped (owner): sexual behaviour.
  Open: sun safety; first aid; NHS fussy-eating pages for under-fives.
- **Readability round 3, live 7 Dec 2026 (PR 33):** first page lists ages only; "Overview";
  space around the red box.
- **Readability round 2, live since 7 Dec 2026 (owner: "go ahead"):** "Start here"
  themes first, page layout on Methods. Round 1 (option D) live since PR 31, 7 Dec 2026.
- **Stopping breastfeeding, 6 to 12 months and 1 to 3 years: live since 7 Dec 2026 (PR 30, merged on the owner's card
  tap).** `web/weaning-6-12m.ts` (16 points) and `web/weaning-1-3y.ts` (22 points), 14 bodies, generated from
  `parenting/stopping-breastfeeding/scripts/` in the project files (change the scripts, not the `.ts` files); first
  pass and independent check applied. Breast problems, medicines and milk amounts and kinds are signposted only
  (`weaning` signpost). `.FILED` markers made for the 9 copies. Not added (see DECISIONS): a bedtime routine that
  carries on; medicines while breastfeeding.
- **Feeding behaviour, 0 to 3 months, aligned with 3 to 6 months (6 Dec 2026): live since 6 Dec 2026
  (the owner approved the preview and chose "Merge PR 17 into main").** UNICEF's burping page is no
  longer counted (off W1 and W2, both still widely agreed; W7 on trapped wind, NHS and UNICEF only, removed), on the
  owner's choice "Merge PR 16, then align 0 to 3 months"; the reference leaves `references.json`.
- **Babies, 6 to 12 months: live since 6 Dec 2026 (PR 18, merged on the owner's card tap).** Four topics, each with a
  first pass and an independent check applied: crying (`web/crying-6-12m.ts`), feeding behaviour and mealtimes
  (`web/feeding-6-12m.ts`), sleep (`web/sleep-6-12m.ts`) and play (`web/play-6-12m.ts`). `.FILED` markers made for
  its copies.
  **Additions (PR 21, merged 7 Dec 2026):** Brazil's handbook
  (feeding and play), two Spanish Paediatric Association feeding pages, WHO's complementary feeding guideline
  and Taiwan's full handbook p. 43 (6 months to 1 year; read in Drive's viewer); Singapore's sleep quotes re-checked
  on its live page (`DECISIONS.md`, `VERIFICATION.md`, methods). `.FILED` markers made for the three new copies.
- **Toddlers, 1 to 3 years: live since 7 Dec 2026 (PR 23, merged on the owner's card tap).** `pages/1-3-years.astro` through `web/age-1-3y.ts`, with five topics, each with a first pass and an
  independent check applied: behaviour and emotions (`web/behaviour-1-3y.ts`, 70 points), eating and mealtimes
  (`web/eating-1-3y.ts`, 39), sleep (`web/sleep-1-3y.ts`, 46), toilet training (`web/toilet-1-3y.ts`, 58) and play,
  talking and screens (`web/play-1-3y.ts`, 30). Two new themes (Behaviour and limits; Toilet training); 126 new
  references; the safeguard for wide bands is tested on every point. The modules are generated: change the scripts in
  the project files (`parenting/1-3y/scripts/`), not the `.ts` files. `.FILED` markers made for the copies.
  **Additions (PR 27, merged 7 Dec 2026 on the owner's card tap; independent check applied):** three Spanish Paediatric Association sleep pages (from 1 year, normal sleep, melatonin) and Germany's
  NZFH mealtimes page, saved through the owner's Chrome on 7 Dec, are read and counted. Effects: H3 (melatonin only
  on a doctor's advice) and M10b (expect mess) now hold for the whole band, so their age tags go; AEP's two room
  temperatures are both shown on B10a; on B3 Denmark is now counted and Health New Zealand (2 to 3 years) not, by the
  shared-age rule. Santé publique France's sleep page was already counted. The Spanish toilet training page was not found.
- **Feeding behaviour, 3 to 6 months: live since 6 Dec 2026 (PR 16 merged on the owner's approval).** `web/feeding-3-6m.ts` (31 points, 14 bodies, 142 ticks; 21 points carried from 0 to 3
  months with their bodies counted again, 10 new, among them distracted feeds, growth spurts and what bodies say
  about a baby who seems hungrier or wakes more), on the 3 to 6 months page through `web/age-3-6m.ts`; 7 more
  references (144). First pass from the owner's copies, then an independent check by a separate session the same
  day (all 312 quotes confirmed; findings R1–R11, M1–M6, Q1–Q2 in the project file
  `parenting/feeding-3-6m/feeding-3-6m-independent-check.md`), applied; `DECISIONS.md` has each call. Scope:
  behaviour only; when to start solid foods stays links, through a new signpost.
  UNICEF's burping page is not counted, because it shares wording with NHS's (0 to 3 months follows, above). Germany's
  different view on who gives bottle feeds is shown in a note, as on the 0 to 3 months page. Still the owner's to ask
  for: a point showing that bodies differ on when to start solid foods.
  Next round: Ireland's "When to start weaning" and cluster-feeding pages, NHS "Bottle feeding advice" and Raising
  Children Network on breast refusal were saved through the owner's Chrome on 6 Dec 2026 and are in the tool folder;
  Santé publique France's page for 4 to 6 months is still to save; then add their ticks (S2 would become widely agreed). Not re-checked: the points as changed after the check.
- **Safe-sleep entries carried to 3 to 6 months: re-read one by one (6 Dec 2026)** by a session that wrote none of
  the pages: 38 points, 233 ticks, 20 of 22 copies downloaded and checksummed (Singapore's page not read: too large).
  230 of the 232 ticks checked hold. Six fixes, approved by the owner on 6 Dec 2026 ("Merge PR 13 into main", on a card posted with the
  preview link; the other options were "Take Taiwan off first, then merge" and "Changes first"): 1177 off the point on when never to share a bed (X25) and NJi off the cot in
  your room (X6), both kept in the notes; the tummy-time note (X4) gives the American Academy of Pediatrics' amount as
  well as WHO's; Health New Zealand's book is cited on X6 and X19; and the methods page says which bodies' safe-sleep
  text gives no age. Findings C1–C6 and the reading of Taiwan's checklists are in `VERIFICATION.md` and
  `DECISIONS.md`. Not done: the same citation on the 0 to 3 months page (X19), and a re-check of these fixes.
- **Live: babies, 3 to 6 months**, since 5 Dec 2026 (the owner approved the preview and the merge of PR 10). Re-check
  against the sources by 5 Dec 2027, or sooner if an error is reported. `pages/3-6-months.astro` with `web/age-3-6m.ts` (crying 50 points, sleep 68, play and development 49),
  `live: true` in `web/bands.ts`, 29 more references (137 in all), and a 3 to 6 months section on the methods page.
  Age rule: the owner's decision of 5 Dec 2026 plus two additions (a band wholly inside 3 to 6 months counts; a band
  from birth that ends before 6 months does not). The owner delegated the open review decisions for all three topics
  on 5 Dec 2026 ("make a judgement call, for all parenting reviews"): they are in `DECISIONS.md` with reasons, and
  every change is in `VERIFICATION.md`. Each topic had a first pass and an independent check by a separate session;
  a third session then checked everything changed after those checks (findings L1–L12), and its three corrections
  (sleep N1 and S6, crying N19) are applied.
  Put to the owner at the approval: night feeds (sleep N1: Sweden's 1177 is in the note as one body's view, which
  rests on reading the owner's lone-dissent rule as covering it; the owner chose to merge with that sentence kept)
  and the second exception to "medical detail is signpost only" (crying H3). Also on the page: sharing a bed (sleep
  X23: eight bodies, with 1177 in the note as one body's view), four "Bodies differ" points for sleep and one for
  crying, and a Feeding theme that at this age holds only night feeds.
  Open-items check for sleep (6 Dec 2026, a fourth session; findings in the project file
  `parenting/sleep-3-6m-open-items-check.md`): the two sleep corrections (N1, S6), the three sleep entries added
  after the sleep check (the Danish Health Authority on S4, 1177 in X23's note, NHS's sleep page on X6), Brazil's
  handbook and Germany's sleep-hours chart were read again in the copies. All hold. Changes from it, approved by the
  owner on 6 Dec 2026 ("Merge PR 14 into main", on a card posted with the preview link): Brazil added to X10 and X38 (accident list for birth to 6 months, printed p. 61), and
  one sentence on Santé publique France in N1's note. Germany's chart is read and stays unused.
  Not checked by a second session: the changes to crying and play made in answer to the third session's findings,
  and points that did not change after the topic checks (read twice, not three times). Read on screen or through Drive's text reader and not from a checksum-verified download:
  Singapore's two pages (the sleep page could not be opened by the open-items check) and Brazil's handbook (its
  falls line is on printed p. 61). Taiwan's handbook was searched by keyword for play.
  Later round: name the page in the list of flagged sources. (Short body codes in point notes are now spelled out, 5 Dec
  2026; text only.)
- **Live:** crying, 0–3 months, since 29 Nov 2026: 18 bodies, 48 points (H3 added 5 Dec 2026). Re-check against the sources by
  29 Nov 2027, or sooner if an error is reported. Scope, rules and working tables: the owner's scope doc
  (https://claude.ai/artifact/VawQTPFuezZUzqoZbBPfxA); the rules are also in `DECISIONS.md`.
- **Layout (5 Dec 2026):** one page per age band ("Babies, 0 to 3 months"), grouped by theme with a contents
  section; points open on a tap to show bodies and references. New topics file their sections under the themes in
  `web/themes.ts` and add their `TOPIC` to the page.
- **Live: sleep and settling, 0–3 months**, since 5 Dec 2026 (owner approved the preview): 19 bodies, 69 points
  (`web/sleep-0-3m.ts`; P6 and X37 added on 5 Dec 2026 by the independent misreading check), with the owner's decisions on both checks applied (VERIFICATION.md). Re-check against the
  sources by 5 Dec 2027.
- **Live: play, bonding and development, 0–3 months**, since 5 Dec 2026 (`web/play-0-3m.ts`): 18 bodies, 48 points
  in 6 sections, filed under 5 new themes (Closeness and bonding; Talking, singing and reading; Play and toys; Tummy
  time and moving; Screens) plus "What's normal". The owner accepted the independent check (R1–R38) and the themes
  after a second model's re-check broadly agreed; its six corrections are applied (VERIFICATION.md). Only advice for
  an age band starting at birth counts; milestones and warning signs stay signpost only. Re-check against the sources
  by 5 Dec 2027.
  Outdoors point (Y10) reworded on 5 Dec 2026 after the owner read "walks" as the baby walking: it now says "for a
  walk in the pram or a baby carrier" and shows each body's own words; the six entries were read again and all
  hold. "Walks" in the everyday-care point (Y2) reworded the same way on both age pages. Not checked by a second
  session.
- **Live: feeding behaviour, 0–3 months**, since 5 Dec 2026 (`web/feeding-0-3m.ts`; owner confirmed the merge of
  PR 2): 16 bodies, 33 points in 7 sections under the "Feeding" theme (hunger and fullness signs, how often, night
  feeds and rest, bottle feeding, closeness, wind, safety), plus links to each body's own feeding pages for latch,
  supply, amounts, formula and medical questions. The owner accepted the independent check (R1–R23); 9 later ticks
  and the point on waking a sleepy newborn (O5) were confirmed by the independent misreading check, which also added
  HPB to O5 (VERIFICATION.md). No Dutch or Japanese source; WHO not counted. Owner's copies: 29, ledger in the
  project file `parenting/owner-copies-feeding-0-3m.tsv`. Re-check against the sources by 5 Dec 2027.
- **Live: misreading review and its independent check (5 Dec 2026).** After the owner found "feed on demand" shown
  without the bodies' floor, all 195 points were re-read for what a tired parent could wrongly take from them (25
  changes; findings: https://claude.ai/artifact/PgPeC4rM5vBdGHHSFmfWY9). A separate session then read the copies
  first (all 81 for sleep, crying and play, 13 for feeding): the 25 changes hold, and it made 24 recommendations
  (https://claude.ai/artifact/WFEgz9QVNfRkUz5Mqd4LfJ; evidence log in the project file
  `parenting/independent-check-0-3m-notes.md`). The owner accepted all 24 and confirmed the merge. Applied: two new
  points (sleep P6, a newborn who is unusually sleepy, hard to wake or not feeding, also shown under Feeding; sleep
  X37, back sleeping for babies who spit up a lot), sleep X27 and X28 reworded (swings, prams, sling rules), HPB
  added to feeding O5, and notes on 24 more points. VERIFICATION.md lists each with the bodies' words. Limits: HPB's
  sleep page and SPF's crying page (too large to download) rest on the check's read plus the live pages; play M1's
  note rests on the check alone; no professional review. A further source check of the 2 new and 2 reworded points (C1–C7,
  https://claude.ai/artifact/UnPzvzkzVDp812iyJfLprP) found that P6 understated the Danish Health Authority; P6 now
  says "straight away" (4 bodies, 3 more quoted in its note), with small note fixes to X27, X28 and X37 (live since
  5 Dec 2026; the owner chose to merge). HPB's line on feeding O5 was then re-read in
  the saved copy (Drive's file viewer in the owner's Chrome, 5 Dec 2026) and matches; nothing is open from that check.
- **Rule for first passes (owner, 5 Dec 2026, in `DECISIONS.md`):** read each point for what a tired parent would take
  from it alone. For each "do this rather than that" or reassuring claim, record the limits the same bodies attach,
  and don't leave a limit to the bodies' own pages if leaving it out changes what a parent would do.
- **In-place reference pop-up:** live since 5 Dec 2026 (owner approved both previews). A tap on a citation shows that
  reference beside it, with a link to the full entry in the reference list. It began in this tool's folder and now
  lives in the shared site code (`site/src/components/RefPopup.astro`), on every tool (`docs/DECISIONS.md`).
- **Age chooser:** live since 5 Dec 2026 (owner approved the preview). The first
  page lists each age band with its themes, linking straight into that age's page; 0 to 3 months moves to
  `/tools/parenting-advice-finder/0-3-months/` (old links to a theme or point on the first page are sent on). The page
  body is a shared component (`components/AgePage.astro`), so a new band is a short page file, `web/age-<band>.ts`
  and its topic modules, listed in `web/bands.ts` and `web/ages.ts`. A point can show each body's own age range
  (`range`) and link back to the point it repeats from an earlier band (`carriedFrom`); the reference order is
  worked out across all age pages. No advice changed.
- **Crying H3, 0 to 3 months:** live since 5 Dec 2026 (the owner chose to merge after the preview). A new point under When
  to get help, also shown under What's normal: a baby who cries constantly and can't be comforted, or whose cry
  doesn't sound like their usual cry (NHS, Ireland's HSE, 1177, Uruguay), with pointers from the colic and "rarely
  caused by illness" points. Offered by the 3 to 6 months crying check (R18); the judgement to show it was made by
  Claude at the owner's request (`DECISIONS.md`). Source check by the session that added it, then an independent
  check (sound; its R1 to R5 applied: HSE's and 1177's general crying pages cited too, 1177's line on crying at
  intervals in the text; `VERIFICATION.md`). The 3 to 6 months H3 on branch
  `parenting-3-6m` uses the same wording and links back to this point (`carriedFrom`).
- **Open:** most sources' licences "Not yet checked" (matters only for public copies, of which there are none);
  re-checking Find A Helpline (scope doc).

## Files

- `tool.json`: name, summary, tagline, order, topic, status and pages
- `pages/index.astro`: the first page: each age band with its themes (and the worried box)
- `pages/0-3-months.astro`: the 0 to 3 months page (passes its topics and flags to `components/AgePage.astro`)
- `components/AgePage.astro`: an age page's body (worried box, contents, themes, tap-to-open points, About section)
- `components/Worried.astro`: the "If you're worried right now" box, the same on every page
- `pages/methods.astro`: bodies, how points were chosen and labelled, what is left out, what was checked
- `web/bands.ts`: the age bands and whether each is live
- `web/ages.ts`: every live age page, and the order references are first cited across them
- `web/age-0-3m.ts`: the 0–3 months page's topics
- `web/points.ts`: shared types and the label rules
- `web/sleep-0-3m.ts`: sleep and settling's points, bodies and flags
- `web/play-0-3m.ts`: play, bonding and development's points, bodies, signposts and flags
- `web/feeding-0-3m.ts`: feeding behaviour's points, bodies, signposts and flags
- `web/crying-0-3m.ts`: the crying topic's points, which bodies say each, notes and per-body figures; labels are worked out
  from the bodies by `labelFor()`
- `web/themes.ts`: the themes of the age page and how topics' sections and points are filed under them (many-to-many)
- `references.json`: references in order of first citation across the age pages (a test checks this)
- `DECISIONS.md`, `VERIFICATION.md`

## How the content was made

The working table (one row per point, one tick per body) lives in the owner's scope doc. The module is copied from
it by hand after both checks; any change to a point starts from an issue, is checked against the owner's copy of the
body's page, and is recorded in `VERIFICATION.md`.

## Upkeep

Re-check each topic against its sources at least every 12 months and whenever an error is reported. If a source page
changes or disappears, flag the affected points until they are re-checked. No automatic updates.
