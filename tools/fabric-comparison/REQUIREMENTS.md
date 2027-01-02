# Compare fabrics: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Help someone choosing clothes or bedding see what a fibre is like, from sources, without a sales pitch.

**Not in scope.** Brands, garments, an overall "best" fabric, a score for environmental impact, and recycling.

The shared requirements for everyday-choice tools and for tools that put choices in order apply here
(`docs/REQUIREMENTS.md`, section 5).

## 1. What it covers

- **FAB-101** The tool shall cover nine fibres: cotton, linen, wool, silk, viscose, lyocell, polyester, nylon and
  acrylic.
- **FAB-102** Blends shall be explained in notes, not offered as choices.
- **FAB-103** Wishes shall be grouped as weather and comfort, wearing it, looking after it, how it lasts, and where it
  comes from and goes.
- **FAB-104** Where people could misread a wish, it shall carry a hint ("Doesn't get weaker when wet: about washing,
  not keeping rain out").

## 2. Ratings

- **FAB-201** Each rating shall have five steps: Very good, Good, Mixed, Poor, Very poor.
- **FAB-202** "Mixed" shall be used when sources disagree, or when the answer depends on the type or finish.
- **FAB-203** "Not a plastic fibre" and "Not from an animal" shall be shown as Yes or No, because they are facts, not
  degrees.
- **FAB-204** Moisture, weight and wet strength shall be rated from measured figures by the limits on the methods page.
  ✓
- **FAB-205** No plain fibre shall be rated above Mixed at keeping water out. ✓
- **FAB-206** Where a measured figure and an older guide's wording disagree, the figure shall win.

## 3. Find a fabric

- **FAB-301** This tab shall be the one that opens, with nothing chosen.
- **FAB-302** Fibres with equal points shall be separated by a measured figure for something the visitor chose, the
  most important first, but only if every tied fibre has one and the gap is big enough to matter. ✓
- **FAB-303** Known concerns, and concerns that are less clear cut, shall be shown for every fibre but never change the
  order.
- **FAB-304** "Waterproof fabrics and Gore-Tex" shall be offered whatever is chosen. If "Keeps water out" is chosen,
  the page shall also say that no plain fibre keeps rain out.
- **FAB-305** If "Not a plastic fibre" or "Breaks down in soil or compost" is chosen, the page shall explain why it
  doesn't say which fibre is best for the environment overall.

## 4. Compare

- **FAB-401** The tab shall start with cotton, wool and polyester: one plant, one animal and one synthetic fibre.
- **FAB-402** It shall show every measure, including ironing temperature, which can't be chosen as a wish.
- **FAB-403** Bars shall be used only for figures that all come from one source, with the scale stated.

## Known gaps

- Measures with no source for some fibres, and papers read only as abstracts, are listed in `README.md` and on the
  methods page.
