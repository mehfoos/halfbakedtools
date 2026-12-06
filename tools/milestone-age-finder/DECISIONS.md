# Milestone Age Finder: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in [`AGENTS.md`](../../AGENTS.md). The
plan, the source survey and the working table are in the owner's plan doc
(https://claude.ai/artifact/CJzSAq3BvQ8euTbHncKAve).

## Intent

For parents who want to know when official bodies say children reach a milestone, and who have met different ages in
different places. It answers "what ages do the bodies publish for this skill, and what does each age mean?". It
deliberately does not take a child's age or details, keep ticks or scores, say whether a child is on track, merge the
bodies' ages into one range, or add any age or threshold of its own. It is not a screening or diagnostic tool and is
not reviewed or endorsed by any expert.

## Source rules

- Eligible: national or regional public health bodies writing for parents; professional paediatric bodies' parent
  pages; WHO's tables of motor milestones; UNICEF's parenting pages (labelled for what they do not state).
- Not used: single-author books, magazines, apps, product pages, primary studies and reviews.
- Every figure is read from an owner's copy, never from a search result or a summary.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 6 Dec 2026 | A second page, "By age", shows the same rows arranged in six age bands from birth to 2 years. A row is listed in every band one of its ages falls in (a range counts in each band it runs into, not one it only touches at its end); seek-advice ages for a skill are listed in a box per band; rows with no single age are listed apart. The page opens with a notice that it is not a checklist. The Milestones page stays arranged by milestone. | Owner, 6 Dec 2026: "I also want a view that allows seeing milestones by age." This reverses the 5 Dec rule "looked up by milestone, not by the child's age"; the notice, the unchanged labels and the absence of ticks or inputs keep the reason for that rule (a list by age would work as a checklist) in view. Placing by overlap uses only the bodies' own numbers, so nothing is added. |
| 6 Dec 2026 | `"health": true` in `tool.json`, with the home-page topic still "Parenting". | Judgement made by Claude while building; for the owner to confirm or reverse at the merge. The Parenting Advice Finder is `"health": false` on the condition that medical detail stays as links (its decision of 28 Nov 2026). This tool shows bodies' own "speak to a professional if not by" ages on its rows, so that condition does not hold here. The flag changes nothing on the site today. |
| 6 Dec 2026 | The tool is built in `tools/milestone-age-finder/` on a branch with a pull request, as an alpha tool listed under Parenting; merging is the owner's. | Owner, on a decision card posted with the preview link (option chosen: "Build it on a branch with a PR"). |
| 6 Dec 2026 | UNICEF's lists of reasons to speak to a paediatrician are not shown in the rows; its pages are linked in the reference list. Its ages are shown, labelled "Not defined". | Owner: "Linking is fine for milestones check." The independent check (R4 to R6) found that two of UNICEF's five movement lines do not fit with the other bodies (at 1 year, not standing without support, on a page that itself says a 1-year-old may stand alone; and not crawling, where seven bodies say some children never crawl), and that the pages show no date or source. One body's lines are treated alike. |
| 6 Dec 2026 | Labels after the independent check: CDC's ages are "Checklist age" (not "75% age"); WHO's are "WHO bounds"; HSE's "Average"; Canada's "Most can at this age"; Germany's 10 months for sitting and 20 months for walking are "All by"; the French ages are given as quoted by Santé publique France from the child health record; the Netherlands Youth Institute's sitting age is named as not comparable and has no row. | Judgement made by Claude at the owner's request (owner, 5 Dec 2026: "I'm not an expert, so use Fable in high effort, be thorough, and make a judgement call, for all parenting reviews"), on the check's findings R1 to R25. Each label follows what the body itself says its ages mean. CDC places skills at check-up ages using a literature review and expert judgement, so its age is not a measured 75% age. |
| 6 Dec 2026 | A body's general line ("talk to the doctor about any milestone not met") is shown on its rows and marked as applying to every item on its list (CDC, Singapore, Canada). | The check's R1 and R3: leaving it off would make those bodies look as if they give no seek-advice line, beside bodies that give one for the skill. |
| 5 Dec 2026 | A body's own "seek advice if not by" line is shown on its row, in the body's sense and marked as the body's. WHO's motor tables count as a source. Working name "Milestone Age Finder", slug `milestone-age-finder`. | Claude's reading of the owner's "Okay, I agree and proceed" (5 Dec 2026), told to the owner at the time and shown in the preview the owner approved on 6 Dec 2026; not separately confirmed in words. The seek-advice ages are among the most useful things the bodies publish on this, and a parent comparing ages needs to see that they are different from typical ages. |
| 5 Dec 2026 | Each body's figure is its own row, with its kind and the body's own definition of the skill. Never a merged range, an average or a count of bodies that agree. No child inputs, ticks or verdicts. Looked up by milestone, not by the child's age. | The first pass found that the bodies publish different kinds of age (bounds, a 90% age, a check-up age, an average, typical ages) and define the skills differently (first steps or walking well), so bare numbers side by side would look like disagreements. A list by age would work as a checklist, which CDC says its own lists are not. |
| 5 Dec 2026 | The pilot is movement only: sitting, crawling, standing and walking, from birth to 2 years. Later steps (birth to 5 by area; puberty timing) each wait for the owner. | Owner chose the pilot on a decision card ("Pilot: movement, birth to 2"). Movement has the most sources with ages, including WHO's. |
| 5 Dec 2026 | A separate tool under the Parenting home-page topic, not a section of the Parenting Advice Finder. | Owner ("Okay, I agree and proceed", after asking which was better). The Parenting tool compares advice and labels agreement; milestone ages are a different kind of content and need their own rules (no agreement labels, kinds of age). |
