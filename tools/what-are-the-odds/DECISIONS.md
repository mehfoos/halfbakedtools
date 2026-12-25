# What are the odds?: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in
[`AGENTS.md`](../../AGENTS.md).

## Intent

For someone with a real question about a chance who doesn't know which calculation fits it: a test result, a run of bad
luck, a count that looks high, a risk that "doubles". The tool asks plain questions until one method fits, does the sum,
and says in words what the answer assumes and when it would mislead. It is meant to teach as it goes: guess first, then
see the answer and why intuition was off.

It does not cover averages of measurements, trends, or anything that needs data the visitor doesn't have, and it says so
instead of forcing a method. It gives information, not advice: it never says what to do with an answer.

## Decisions

Owner's decisions are marked. The rest are Claude's, made while building, and are open to change.

| Date | Decision | Reason |
|---|---|---|
| 2026-12-25 | Owner: the tool sits in "Science and engineering" for now | A section of its own would hold one tool. To be looked at again when there is a second tool of the kind |
| 2026-12-25 | Owner: accuracy comes first; an independent review by a separate session before the preview is offered, as for the health tools | The tool claims to help with calculations people get wrong |
| 2026-12-25 | Questions come before the list of methods; each calculator names the questions that would have led elsewhere | The owner asked (24 Dec) for help choosing the method when you don't know which calculation to use |
| 2026-12-25 | 15 calculators (`web/content.ts`); a rough estimate builder and combining measurements are left for a later round, and the finder says they are not built | Each of the 15 is a yes-or-no chance or a count, with one well-known method. The two left out need a different kind of input |
| 2026-12-25 | A rate from a count starts from "every rate equally plausible" (a flat start), and the page says so in the assumption line under the answer and on the methods page | It gives a usable answer from small counts, including none and all, where the usual textbook interval fails. It is a choice, not a fact, so it is stated wherever the answer is |
| 2026-12-25 | Next to it, a classical figure as a second opinion: Wilson's interval for a rate, the chi-square limits for a count over time | The two schools answer slightly different questions. Showing both lets a visitor see how much the starting choice matters |
| 2026-12-25 | With none seen (or all), the range is one-sided: "up to" a limit at the chosen level | A two-sided range would leave out 0, the value best supported by the count |
| 2026-12-25 | With none seen, the classical second opinion is the exact binomial limit `1 − (1 − L)^(1/n)`, not Wilson's | Wilson's interval is an approximation; with none seen the exact limit is a one-line formula |
| 2026-12-25 | "Could it just be luck?" gives the chance of a result at least this far in the direction seen, and beside it the both-directions figure | A visitor who noticed a lopsided result after the fact would have noticed the other direction too |
| 2026-12-25 | "I'm not sure" on an input takes a low and a high value and carries the range to the answer, by working the answer out at the ends and at any turning point between them | Carried over from the sketch of 24 Dec, where it replaced labels such as "guessed". A visitor rarely knows an input exactly |
| 2026-12-25 | Guess first, then the answer; it can be switched off and the choice is kept in the page address | Guessing first is what makes the surprise stick. Some visitors only want the number |
| 2026-12-25 | Percentages keep two figures at both ends (2.7%, 99.73%) and never round to 0% or 100%; "1 in N" beside anything under 1% | A chance of 99.97% and one of 99.9997% differ by a factor of 100 in what can go wrong |
| 2026-12-25 | "One extra case for about every N people" is written to two figures (a whole number from 100 up), and the working keeps the exact figure. Changed after the independent review; it was unrounded before | The sentence says "about", and "every 3.02 people" reads oddly. The Cochrane Handbook rounds numbers needed to treat up by convention; here the figure is rounded to the nearest so that it agrees with its working (1 ÷ the change) |
| 2026-12-25 | The number shown for betting odds is the chance the odds imply, with a line that bookmakers' odds include a margin | Without the line a visitor would read an implied chance as a true one. The line has no source yet and is labelled so on the methods page |
| 2026-12-25 | No data file: every result is worked out in the browser from what is typed | Nothing to fetch, nothing to go out of date |
| 2026-12-25 | Formulas on the methods page are drawn with KaTeX when the site is built | Same as Physics equations (site decision D8). Its licence is in `public/licenses/` |
| 2026-12-25 | OpenStax *Introductory Statistics 2e* is cited as a second source | Under the owner's decision D1 for Physics equations (20 Dec 2026). No text or image from it is reproduced |
| 2026-12-25 | The calculators (`web/calc.ts`) and the reference answers (`pipeline/reference.py`) were written separately, from the definitions only | So that a mistake in one is not copied into the other |
| 2026-12-25 | After the independent review: a rate given as counts in "A clue that can be wrong" is (count + 1)/(total + 2), and the page says so under the fields | The raw share turns "none seen in 3" into "never", and the answer into 0% or 100%. This is the average of the same flat-start curve the rate calculator uses, and it is the exact chance of seeing the clue next time under that start. Using it inside Bayes' rule was not read in a source and is labelled so |
| 2026-12-25 | After the independent review: "What to expect next" (rate from a count, events over time) and the comparison of two groups say in the answer that they start from every rate being equally plausible, and how far that moves the figure | With small counts the starting point decides much of the answer (1 of 1 against 0 of 1 gives 83%). It was stated only on the methods page for these parts |
| 2026-12-25 | After the independent review: the Monty Hall example states that the host must open another door, must show a goat and picks at random when he has a choice; the one-in-a-million example states that a million people could have left the sample and nothing else singles this one out | The answers (2 in 3, and 50%) hold only under these conditions |
| 2026-12-25 | After the independent review: a new first question, "Was that just chance?", leads to luck, streaks, coincidences and busy spells; "Counts for two groups" is offered under "Is something true?" | Visitors arrive with a surprise as often as with a forecast, and the reviewer could not find these routes |
| 2026-12-25 | After the independent review: the risk calculator counts people in whole numbers, moving to ten or a hundred times the group when that makes every count whole, and otherwise writing "about" | "66.7 people" is not a count of people |
| 2026-12-25 | After the independent review: five everyday examples added (a weekly lottery ticket for 50 years, a best-of-seven, passing a quiz by guessing, a poll of 1,000, rain on one of three days) and five abstract ones renamed | The owner asked for relatable examples; the reviewer found five titles that named a method instead of a situation |
| 2026-12-25 | The other gaps the reviewer named (more situations, running calculators backwards, other starting views) are listed in `README.md` and not built | They widen the scope; the owner has not yet seen the first version |
