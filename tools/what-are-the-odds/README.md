# What are the odds?

Finds the probability calculation that fits a question, does it, and says what it assumes and when it would mislead.

## Status and next (27 Dec 2026)

- **Live from 25 Dec 2026** (first version; the owner approved its rendered preview on 25 Dec 2026, 16:15 UTC).
- **Round 2 live from 27 Dec 2026.** Built, checked and independently reviewed; the review's findings are applied. The
  owner approved the rendered preview on 27 Dec 2026, 02:16 UTC, to go live once the reviewer's re-read was clean.
  The re-read asked for one rule to be made stricter (when two counts over time get no figure), which was done first.
- After round 2: the finder also reaches the questions that work backwards in "Could it just be luck?", "How many in a
  period" (two of them), "Drawing without putting back" and streaks (the review's finding F16).
  Put live on 27 Dec 2026 while the owner slept, on their word to decide and go ahead; they have not yet seen the preview.
- Round 2 adds: four calculators (dice totals, collecting a full set, how unusual a measurement is, two things that
  overlap); new questions in the others (between two figures; working backwards; a starting view from earlier
  experience; planning how many to check or how long to watch; two counts over time; a target other than 50% when the
  false-alarm rate is unknown); and sources for the eleven points that said "Not yet checked".
- Built in all: the finder (plain questions that lead to a method, with "nothing fits" endings), 19 calculators, 111
  worked examples in seven groups, 15 common traps, and a methods page drawn from the same code the calculators run on.
- Checked: every formula read in a source, or stated to be this site's own step, on the methods page; the arithmetic
  done by three separately written programs (1,233 reference answers) with no mismatch; 852 page states opened at phone
  and laptop widths; both rounds had an independent review by a separate session, which found no wrong number
  (`VERIFICATION.md`).
- Owner's copies: every source is filed (41 files), saved through the owner's Chrome on 25 and 27 Dec 2026. Only the two
  textbook zips stay `pending` in `references.json`, because no checksum was taken of them (`VERIFICATION.md`).
- **Next:**
  1. The owner has not yet seen the stricter rule for two counts over time on a page; it was described to them.
  2. Not yet tested: a screen reader, a real phone, browsers other than Chrome.
  3. For the owner to decide: whether the both-directions figure in "Could it just be luck?" should follow another
     convention; whether a starting view should stay "earlier results added to the flat start" or become a curve that
     averages exactly the rate typed (both in `DECISIONS.md`); that one source (BDA3) is an electronic edition "for
     non-commercial purposes only", which is read and cited but not copied.
  4. Left for later rounds: typing a chance as "3 in 1,000"; naming what a "try" is; a rough estimate builder (adding
     up guessed parts); combining measurements. The finder says the last two are not built.
- The name, the address `what-are-the-odds` and the choice of calculators are Claude's proposals; the owner chose the
  section ("Science and engineering", for now) and asked for round 2's direction (flexible calculators, then more
  situations).

## Files

- `tool.json`: name, summary, tagline (short line for the home-page card), order, topic, status label (only set here) and pages
- `pages/`: the tool's pages: `index.astro` (finder, examples, traps), `[id].astro` (one calculator), `methods.astro`
- `web/`: browser code and tests: `calc.ts` (the sums), `content.ts` (all the text), `fields.ts` (every input), `state.ts` (page
  address), `format.ts`, `ui.ts`, `charts.ts`, and one file per calculator in `web/calcs/` (see its `README.md`)
- `pipeline/reference.py`: a separate calculation of the reference answers in `web/reference-vectors.json`, in exact
  fractions and 60-digit decimals. Run `python3 pipeline/reference.py > web/reference-vectors.json` to write them again (it takes
  about 12 minutes)
- `public/licenses/`: the licence of KaTeX, which draws the formulas on the methods page
- `references.json`: references, in citation order
- `VERIFICATION.md`: verification log
