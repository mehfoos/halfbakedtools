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
- **Live: sleep and settling, 0–3 months**, since 5 Dec 2026 (owner approved the preview): 19 bodies, 67 points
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
  ticks not yet seen by a second session, and a point on waking a sleepy newborn (O5) was added after the owner
  asked whether "on demand" also means not waiting too long (VERIFICATION.md). No Dutch or Japanese source; WHO not counted. Owner's
  copies: 29, ledger in the project file `parenting/owner-copies-feeding-0-3m.tsv`. Next: owner reviews the preview,
  then merge. Re-check against the sources by 5 Dec 2027 once live.
- **Misreading review (5 Dec 2026), awaiting the owner:** after the owner found "feed on demand" shown without the
  bodies' floor, all 195 points on the four topics were re-read for what a parent could wrongly take from them. The
  proposed changes are on the same branch (feeding F1, O5, F4, F5, W2 and notes; sleep S10, X3, X12, X22, X26, W1, S5;
  crying N5, N7, S1–S3, S9, A1; play B4): VERIFICATION.md lists each with the bodies' words. Findings, with what
  was and was not checked: https://claude.ai/artifact/PgPeC4rM5vBdGHHSFmfWY9. Still to do: an independent re-read of
  the sleep, crying and play copies for limits that never reached a point (the review opened only the copies behind
  flagged points, and no play copy). Working rule for later first passes (from this review, not yet an owner
  decision): for each "do this rather than that" or reassuring claim, record the limits the same bodies attach, and
  don't leave a limit to the bodies' own pages if leaving it out changes what a parent would do.
- **Independent check of the review (5 Dec 2026), done; its findings await the owner:** a separate session read the
  sources itself. Findings R1–R24: https://claude.ai/artifact/WFEgz9QVNfRkUz5Mqd4LfJ; evidence log in the project
  file `parenting/independent-check-0-3m-notes.md`. It reports that the 25 review changes hold and that O5 and the 9
  late feeding ticks are verified, and recommends R1–R7 before feeding goes live. **Next:** put R1–R24 to the owner,
  apply what the owner accepts on this branch, republish the preview, then ask the owner to confirm merging PR 2.
  Nothing from the check is applied yet.
- **Live: in-place reference pop-up**, since 5 Dec 2026 (owner approved the preview): a tap on a citation shows that
  reference beside it (body, title, dates, link; links open in a new tab), with a link to the full entry in the
  reference list, which stays as it is. Both pages. Tested in Chromium at desktop and phone sizes (all 78 references
  open, text matches the list); not tested in Safari, Firefox or with a screen reader. Only this tool for now;
  site-wide would be a site change for the owner to decide.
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
- `components/RefPopup.astro`: the in-place reference pop-up (script and styles), used by both pages
- `web/ref-popup.ts`: where the pop-up is placed (under or above the citation, inside the window), with tests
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
