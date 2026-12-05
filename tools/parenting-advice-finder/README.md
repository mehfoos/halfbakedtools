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
- **Live: sleep and settling, 0–3 months**, since 5 Dec 2026 (owner approved the preview): 19 bodies, 67 points (69 on branch `parenting-feeding-0-3m`: P6 and X37 from the
  independent misreading check)
  (`web/sleep-0-3m.ts`), with the owner's decisions on both checks applied (VERIFICATION.md). Re-check against the
  sources by 5 Dec 2027.
- **Live: play, bonding and development, 0–3 months**, since 5 Dec 2026 (`web/play-0-3m.ts`): 18 bodies, 48 points
  in 6 sections, filed under 5 new themes (Closeness and bonding; Talking, singing and reading; Play and toys; Tummy
  time and moving; Screens) plus "What's normal". The owner accepted the independent check (R1–R38) and the themes
  after a second model's re-check broadly agreed; its six corrections are applied (VERIFICATION.md). Only advice for
  an age band starting at birth counts; milestones and warning signs stay signpost only. Re-check against the sources
  by 5 Dec 2027.
- **Built, awaiting the owner's OK on the preview: feeding behaviour, 0–3 months** (`web/feeding-0-3m.ts`, branch
  `parenting-feeding-0-3m`): 16 bodies, 33 points in 7 sections under a new "Feeding" theme (hunger and fullness
  signs, how often, night feeds and rest, bottle feeding, closeness, wind, safety), plus links to each body's own
  feeding pages for latch, supply, amounts, formula and medical questions. The owner accepted the independent check
  (R1–R23) on 5 Dec 2026; the two pages it asked for (1177 bottle feeding, NHS cluster feeding) were saved and add 9
  ticks, and a point on waking a sleepy newborn (O5) was added after the owner asked whether "on demand" also means
  not waiting too long; the independent misreading check later confirmed both and added HPB to O5 (VERIFICATION.md). No Dutch or Japanese source; WHO not counted. Owner's
  copies: 29, ledger in the project file `parenting/owner-copies-feeding-0-3m.tsv`. Next: owner reviews the preview,
  then merge. Re-check against the sources by 5 Dec 2027 once live.
- **Misreading review and its independent check (5 Dec 2026): applied on branch `parenting-feeding-0-3m`, awaiting
  the owner's OK on the preview.** After the owner found "feed on demand" shown without the bodies' floor, all 195
  points were re-read for what a tired parent could wrongly take from them (25 changes; findings:
  https://claude.ai/artifact/PgPeC4rM5vBdGHHSFmfWY9). The owner asked for an independent check before anything went
  live. A separate session then read the copies first (all 81 for sleep, crying and play, 13 for feeding): the 25
  changes hold, O5 and the 9 late feeding ticks are confirmed, and it made 24 recommendations
  (https://claude.ai/artifact/WFEgz9QVNfRkUz5Mqd4LfJ; evidence log in the project file
  `parenting/independent-check-0-3m-notes.md`). The owner accepted all 24, including a new point under When to get
  help. Applied: two new points (sleep P6, a newborn who is unusually sleepy, hard to wake or not feeding, also shown
  under Feeding; sleep X37, back sleeping for babies who spit up a lot), sleep X27 and X28 reworded (swings, prams,
  sling rules), HPB added to feeding O5, and notes on 24 more points. VERIFICATION.md lists each with the bodies'
  words. Limits: the 24 changes have had no further independent check; HPB's sleep page and SPF's crying page (too
  large to download) rest on the check's read plus the live pages; play M1's note rests on the check alone; no
  professional review. **Next:** the owner reviews the preview, then confirms merging PR 2; after the merge, tell the
  thread gathering 3–6 months sources (it waits for PR 2), and update the "Live" lines above.
- **Rule for first passes (owner, 5 Dec 2026, in `DECISIONS.md`):** read each point for what a tired parent would take
  from it alone. For each "do this rather than that" or reassuring claim, record the limits the same bodies attach,
  and don't leave a limit to the bodies' own pages if leaving it out changes what a parent would do.
- **In-place reference pop-up:** live since 5 Dec 2026 (owner approved both previews). A tap on a citation shows that
  reference beside it, with a link to the full entry in the reference list. It began in this tool's folder and now
  lives in the shared site code (`site/src/components/RefPopup.astro`), on every tool (`docs/DECISIONS.md`).
- **After that:** an age chooser on the tool page, each age page with its own themes, and an age range on each
  point so points that hold at several ages (such as safe sleep) are reused after a check for each age. Next band
  per the scope doc: 3–6 months, once the bodies' own age splits are checked.
- **Open:** most sources' licences "Not yet checked" (matters only for public copies, of which there are none);
  re-checking Find A Helpline (scope doc).

## Files

- `tool.json`: name, summary, tagline, order, topic, status and pages
- `pages/index.astro`: the age page, 0 to 3 months (worried box, contents, themes, tap-to-open points, About section)
- `pages/methods.astro`: bodies, how points were chosen and labelled, what is left out, what was checked
- `web/age-0-3m.ts`: the 0–3 months page's topics and its reference order
- `web/points.ts`: shared types and the label rules
- `web/sleep-0-3m.ts`: sleep and settling's points, bodies and flags
- `web/play-0-3m.ts`: play, bonding and development's points, bodies, signposts and flags
- `web/crying-0-3m.ts`: the crying topic's points, which bodies say each, notes and per-body figures; labels are worked out
  from the bodies by `labelFor()`
- `web/themes.ts`: the themes of the age page and how topics' sections and points are filed under them (many-to-many)
- `references.json`: references in order of first citation on the topic page (a test checks this)
- `DECISIONS.md`, `VERIFICATION.md`

## How the content was made

The working table (one row per point, one tick per body) lives in the owner's scope doc. The module is copied from
it by hand after both checks; any change to a point starts from an issue, is checked against the owner's copy of the
body's page, and is recorded in `VERIFICATION.md`.

## Upkeep

Re-check each topic against its sources at least every 12 months and whenever an error is reported. If a source page
changes or disappears, flag the affected points until they are re-checked. No automatic updates.
