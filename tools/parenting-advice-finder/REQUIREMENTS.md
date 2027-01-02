# Parenting Advice Finder: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show parents what official and professional bodies advise, by age and topic, side by side, with how far
they agree.

**Not in scope.** Advice of the site's own, summaries of research, diagnosis or triage, and medical detail (warning
signs, fever thresholds, medicines, remedies), which is linked to but not repeated.

Which sources count, the agreement labels, the writing rules and the age rule for each age are in `DECISIONS.md`, and
are requirements too. They aren't repeated here.

## 1. Finding advice

- **PAR-101** The visitor shall choose only their child's age: 0 to 3 months, 3 to 6 months, 6 to 12 months, 1 to 3
  years, 3 to 5 years, 5 to 12 years or 13 to 17 years. Nothing else shall be asked.
- **PAR-102** Each age shall have one page, with its points grouped under themes and a contents list at the top.
  "What's normal" and "When to get help" shall come first.
- **PAR-103** A point that fits more than one theme shall be shown in full under each.
- **PAR-104** Groups shall start folded, with the number of points in each and buttons to open one or all. A link to a
  point shall open its group.
- **PAR-105** Old links to the tool shall still lead to the right place.
- **PAR-106** The whole tool shall also be downloadable as one file that works offline.

## 2. Points

- **PAR-201** Each point shall make one claim and list every body that makes it, with links to that body's pages. ✓
- **PAR-202** Its label (Widely agreed, Agreed, Bodies differ, Said by) shall be worked out from the list of bodies,
  never typed. ✓
- **PAR-203** Where bodies differ, the label shall name the countries on each side. ✓
- **PAR-204** In a wide age band, bodies shall count together only if the ages they write for overlap. A point that
  holds for part of the band shall start with that age. ✓
- **PAR-205** Figures that differ between bodies shall be shown body by body, never as one figure.
- **PAR-206** Bodies shall be shown by name or country, not initials or codes. ✓ (birth to 3 years)
- **PAR-207** A body whose pages this site translated shall be marked.
- **PAR-208** A page with no date, or older than 10 years, shall be flagged.

## 3. Medical and urgent matters

- **PAR-301** Medical detail shall be a link to the bodies' own pages. Exceptions are the owner's decisions, listed in
  `DECISIONS.md`.
- **PAR-302** Every age page shall have a "Worried?" box near the top, for parents who are worried right now.
- **PAR-303** No telephone numbers shall be shown. General words, such as "your country's emergency number", shall keep
  the source's urgency.

## 4. Adding to it

- **PAR-401** An age or topic shall be shown only once it has been checked, with at least three independent bodies from
  at least two countries.
- **PAR-402** Little more shall be added from the American Academy of Pediatrics or Singapore's Health Promotion Board.
  A new point resting only on either shall go to the owner first.

## Known gaps

- Open points from the latest reviews are in `README.md`.
