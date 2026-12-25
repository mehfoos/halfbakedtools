# What are the odds?

Finds the probability calculation that fits a question, does it, and says what it assumes and when it would mislead.

## Status and next (25 Dec 2026)

- **Live from 25 Dec 2026.** The owner approved the rendered preview on 25 Dec 2026 (16:15 UTC).
- Built: the finder (plain questions that lead to a method, with "nothing fits" endings), 15 calculators, 73 worked
  examples in five groups, 14 common traps, and a methods page drawn from the same code the calculators run on.
- Checked: every formula read in a source or labelled "Not yet checked" on the methods page; the arithmetic done by three
  separately written programs with no mismatch; 681 page states opened at phone and laptop widths; an independent review by a separate session, which
  found no wrong answer and made 14 findings on wording, examples and display, all acted on (`VERIFICATION.md`).
- Owner's copies of the seven sources: all 15 files filed on 25 Dec 2026 (`VERIFICATION.md`). The two textbook zips stay `pending` in
  `references.json` only because they have no checksum.
- **Next:**
  1. Not yet tested: a screen reader, a real phone, browsers other than Chrome.
  2. Later rounds, not started: a rough estimate builder (adding up guessed parts), combining measurements. The finder
     already says these are not built.
  3. Gaps the independent review named, for the owner to choose from (none built):
     - Situations: collecting a full set; how unusual one measurement is; the total of several dice; two events that
       overlap, from a table of counts; comparing two counts over time.
     - Flexibility: a chance of "between a and b" times; running more calculators backwards (how long for a 90% chance,
       how many must I test, how many clean results do I need); a starting view other than "every rate equally
       plausible"; naming what a "try" is; typing "3 in 1,000"; a break-even target other than 50% when the
       false-alarm rate is unknown.
- The name, the address `what-are-the-odds` and the 15 calculators are Claude's proposals; the owner chose the section
  ("Science and engineering", for now).

## Files

- `tool.json`: name, summary, tagline (short line for the home-page card), order, topic, status label (only set here) and pages
- `pages/`: the tool's pages: `index.astro` (finder, examples, traps), `[id].astro` (one calculator), `methods.astro`
- `web/`: browser code and tests: `calc.ts` (the sums), `content.ts` (all the text), `fields.ts` (every input), `state.ts` (page
  address), `format.ts`, `ui.ts`, `charts.ts`, and one file per calculator in `web/calcs/` (see its `README.md`)
- `pipeline/reference.py`: a separate calculation of the reference answers in `web/reference-vectors.json`, in exact
  fractions and 60-digit decimals. Run `python3 pipeline/reference.py > web/reference-vectors.json` to write them again
- `public/licenses/`: the licence of KaTeX, which draws the formulas on the methods page
- `references.json`: references, in citation order
- `VERIFICATION.md`: verification log
