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
- **Next:** not decided by the owner. Candidates: a next topic for 0–3 months, or the next age band (which would
  bring the age and other inputs the owner suggested).
- **Open:** most sources' licences "Not yet checked" (matters only for public copies, of which there are none);
  re-checking Find A Helpline (scope doc).

## Files

- `tool.json`: name, summary, tagline, order, topic, status and pages
- `pages/index.astro`: the age page, 0 to 3 months (worried box, contents, themes, tap-to-open points, About section)
- `pages/methods.astro`: bodies, how points were chosen and labelled, what is left out, what was checked
- `web/age-0-3m.ts`: the 0–3 months page's topics and its reference order
- `web/points.ts`: shared types and the label rules
- `web/sleep-0-3m.ts`: sleep and settling's points, bodies and flags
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
