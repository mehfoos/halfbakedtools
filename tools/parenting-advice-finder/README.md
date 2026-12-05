# Parenting Advice Finder

Collates what public health bodies and professional bodies publish for parents, by child age and topic, side by side,
with every point linked to the bodies that say it. It reports what bodies say and adds no advice of its own. It is a
parenting tool, not a health tool (`"health": false`, owner, 28 Nov 2026): medical detail (warning signs, fever
thresholds, medicines, remedies) is never restated, only linked to the bodies' own pages.

First topic: crying, 0 to 3 months.

## Status and next (5 Dec 2026)

- **Live:** crying, 0–3 months, since 29 Nov 2026: 18 bodies, 47 points. Re-check against the sources by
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
  5 Dec 2026; the owner chose to merge). **Open:** HPB's line on feeding O5 is still to be re-read
  in the saved copy (too large to download; needs the owner's Chrome).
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
- **Next band: 3 to 6 months** (thread "Gather Parenting sources for 3–6 months"): owner's copies are being saved
  and read; its age rule is the owner's decision of 5 Dec 2026 (count bands covering all of 3–6 months, or starting
  at 4 months and running to 6 months or later; each body's own range shown on the point). The first page lists it
  as "being prepared" until its page exists (`live: true` in `web/bands.ts`). Sleep: first pass and independent
  check done 5 Dec 2026 (scope doc tab "Sleep 3–6m: working table"; findings R1–R25 and S1–S7 await the owner's
  answer). `web/sleep-3-6m.ts` is a DRAFT with the findings applied on the recommended option (Denmark's "4-5
  months" band counted; Health NZ lines counted only where they state their own age): 68 points, 18 bodies, four
  "Bodies differ" points (night feeds, feeding or rocking to sleep, how soon to go to a crying baby, staying while
  the baby falls asleep). No page imports it and nothing is on the site. Its five new references are listed in its
  `NEW_REFERENCES` and are not yet in `references.json`. Crying is in its own thread (branch `parenting-crying-3-6m`).
  Play: first pass and independent check done 5 Dec 2026 (scope doc tab "Play and development 3–6m: working table";
  findings R1–R26, D1–D10), decided by the building session on the owner's instruction to make the judgement call
  (DECISIONS.md). `web/play-3-6m.ts` on branch `parenting-play-3-6m` is a DRAFT: 49 points, 17 bodies, 18 new
  references in its `NEW_REFERENCES`. No page imports it and nothing is on the site. Still open for play: Singapore's
  screens line needs a re-read in the copy (11.4 MB) before that body is shown; the Brazil handbook was read in the
  Drive text view, not from a checksummed download.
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
