# Milestone Age Finder: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show parents the ages that official bodies publish for a child's milestones, and what kind of age each one
is.

**Not in scope.** Saying whether a child is on track, advice or ages of the site's own, ticks and scores, and how to
teach a skill.

The source rules (which bodies count) are in `DECISIONS.md`. How each row was chosen is on the methods page.

## 1. Pages

- **MILE-101** There shall be pages for 0 to 2 years and 2 to 5 years, each arranged both by age and by milestone, and
  pages for school age, puberty, and height and weight. The first page is 0 to 2 by age.
- **MILE-102** The milestone pages shall ask nothing about the child.
- **MILE-103** Milestones shall start folded under their headings, with buttons to open one or all. A link to a
  milestone shall open it.
- **MILE-104** The whole tool shall also be downloadable as one file that works offline.

## 2. Rows

- **MILE-201** Each body shall have at most one row for each milestone, never merged, averaged or counted as agreeing
  with another. ✓ (one row each)
- **MILE-202** A milestone shall be added only if at least three bodies give an age for it. ✓ (school age)
- **MILE-203** Each row shall show the body, the age in its words, what the skill means to that body, and its source. ✓
- **MILE-204** Each age shall be labelled with its kind (for example average, most children, checklist age, normal
  range, not before), taken from what the body itself says. ✓ (the label is there)
- **MILE-205** Ages shall be drawn on a scale: a bar for a range, a dot for one age, a diamond for an age to seek
  advice. Every age drawn shall also be in the row's text. ✓ (ages in weeks are converted to draw them)
- **MILE-206** Rows shall rest on saved copies of the body's own page or booklet, each with a checksum. ✓ (the
  checksum)

## 3. By age

- **MILE-301** A row shall be listed in every age band one of its ages falls in. A row with no single age shall be
  listed apart. ✓
- **MILE-302** The page shall say first that the ages are not a checklist, and that babies born early go by corrected
  age.

## 4. When to seek advice

- **MILE-401** The tool shall show a body's own line on when to speak to a professional, and never add one of its own.
- **MILE-402** Each age band shall list the dated lines for that age, and keep the lines for younger ages in a closed
  list. ✓
- **MILE-403** A line about a body's whole list, including losing a skill, shall be shown once at the top of the page.
  ✓

## 5. Height and weight

- **MILE-501** The visitor shall be able to enter a child's sex, date of birth or age, height, weight and head size,
  and see where the child falls in published references.
- **MILE-502** Nothing entered shall be sent, stored or put in the page address.
- **MILE-503** Under 2 years, only a date of birth shall be accepted, because years and months are too rough at that
  age. ✓ (the reason)
- **MILE-504** The World Health Organization's figures shall come first. Each other country's shall be shown by itself,
  never averaged. Where a country uses WHO's figures at an age, WHO's shall be shown and marked. ✓ (which table is
  used)
- **MILE-505** References shall come from health agencies, ministries or a national paediatric body, not single
  studies.
- **MILE-506** Values shall be those printed for the nearest or current age, and that age shall be shown. Nothing shall
  be worked out between printed ages. ✓
- **MILE-507** A source that prints only lines shall give a place between two lines, not an exact percentile. ✓
- **MILE-508** Results shall use the source's own terms and give no verdict of the site's own. ✓ (India's terms)
- **MILE-509** Likely typing slips in a measurement shall be pointed out. ✓ (weight)
- **MILE-510** Where a country's table changes at an age, the change shall be explained, never smoothed. ✓ (the figures
  given)
- **MILE-511** England's shares of underweight and obesity by ethnic group shall be a table to read, never used to
  place a child.

## Known gaps

- Milestones considered and left out, and figures not found, are listed in `README.md` and on the methods page.
- South Korea's new growth charts are due and will need adding.
