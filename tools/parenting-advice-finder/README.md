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
- **In progress: feeding behaviour, 0–3 months** (owner, 5 Dec 2026; DECISIONS.md): hunger cues, how often, night feeds,
  winding, feeding and sleep. Nutrition, amounts, formula making and medical issues stay as links.
  Step 1 started 5 Dec 2026: candidate pages and the proposed scope in the scope doc's "Feeding behaviour 0–3m:
  sources" tab. Owner's copies: 27 saved and filed on 5 Dec (ledger in the project file
  `parenting/owner-copies-feeding-0-3m.tsv`; several pages had moved: AEP, CPS, RCN, HPB, Health NZ). Still open:
  NJi has no 0–3 months milk-feeding page (owner to choose a Dutch substitute or none); no Japan page found.
  First pass done 5 Dec 2026: 33 draft points from 17 bodies (scope doc tab "Feeding behaviour 0–3m: working
  table"; exact words in the project file `parenting/feeding-0-3m-first-pass-quotes.md`). Next: an independent
  check in a separate thread, then the owner's decisions (Dutch substitute, whether WHO's fact sheet counts,
  overlaps with crying and sleep, a new "Feeding" theme), then a module and preview.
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
