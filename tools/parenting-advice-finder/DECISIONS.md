# Parenting Advice Finder: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in [`AGENTS.md`](../../AGENTS.md). The
full discussion is in the owner's scope doc ("Parenting Advice Finder: scope and evidence standards").

## Intent

For parents who want to know what official bodies advise, rather than rely on one book or one government page. It
answers "what do the bodies say about this, at this age, and how far do they agree?". It is not a diagnosis, triage or
medical tool, doesn't summarise research, and is not reviewed or endorsed by any expert (and never claims to be).
Coverage is birth to age 3, one age band and topic at a time; topics are behavioural and developmental.

## Source rules

- Eligible: national or regional public health bodies writing for parents; professional bodies' parent materials;
  government-funded parenting services run with research or clinical partners. WHO: formal guidelines only.
- Excluded as sources of advice: single-author books (further reading only, recognised experts only, with a
  one-person-view note), magazines, blogs, forums, product or brand pages, primary studies and reviews.
- Independence: bodies count separately only if they wrote their own advice; repackaged pages count as one.
- Freshness: record each page's own date; pages with no date or older than 10 years are flagged on the site.

## Agreement rules (thresholds agreed 27 Nov 2026)

| Label shown | When used |
|---|---|
| Widely agreed · [n] independent bodies | 3 or more independent bodies say it; none contradicts it |
| Agreed by [n] independent bodies | 2 independent bodies say it; none contradicts it |
| Bodies differ · [A, B] vs [C, D] | At least 2 independent bodies on each side; the reason is given where a body states it |
| Only [body] addresses this | One body only, safety-related, and no body contradicts it |
| (not shown) | One body only, not safety-related |
| (not shown) | One body disagrees with the rest, not safety-related; the majority point shows as agreed |

A lone dissent on a safety point is shown, labelled as one body's view. A module goes live only with at least 3
independent bodies from at least 2 countries.

## Writing rules

1. One point, one claim, linked to every body that says it.
2. Never merge two bodies into a claim neither makes.
3. Paraphrase in plain words; short quotes only where exact wording matters, such as safety lines.
4. Keep each body's conditions and limits (ages, "talk to a professional first").
5. Where bodies differ, give both sides at equal length.
6. No numbers, durations or thresholds unless a body states them (then shown per body).
7. Every point records the source page and the date it was checked.
8. Plain English, short sentences, no jargon.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 5 Dec 2026 | Play, bonding and development, 3–6 months: the independent check's recommendations R1–R26 and its answers D1–D10 accepted, with three stricter choices by the deciding session: Germany's "Nach den ersten Monaten" section is not counted (the check itself gave its reading only moderate confidence, and it changes no label); Singapore's Health Promotion Board was left off the screens points until its "Under 18 months" line was re-read in the copy (done the same day, in Drive's file viewer, and then added); Uruguay is left off the daily tummy-time point for the same reason the check removed Germany and Sweden. Pages with no age count sentence by sentence, shown as "no age given", and not where the page is written for newborns (the NHS page "Understanding your baby" is not counted; Ireland's attachment page is treated like Canada's and UNICEF's). Sitting practice (M15) and baby swimming (Y17) are dropped, the hidden-toy game is merged into peekaboo, baby walkers and falls from furniture are points of their own, video calls stay a note on the screens point, and the daily-rhythm point is worded so it cannot read as feeding by the clock. | Owner, 5 Dec 2026: "I'm not an expert, so use Fable in high effort, be thorough, and make a judgement call, for all parenting reviews." Reasoning: where the check and the first pass disagreed the check had the copies' words on its side, each of which was found again before applying; where a tick was uncertain it was left out, because a missing body misleads less than a wrong one. Nothing goes live without the owner's approval of a preview. |
| 5 Dec 2026 | Age rule for the 3–6 months band: a body's advice counts if the age band it is given for covers the whole of 3 to 6 months (such as 3–6, 0–6 or 1–6 months, or the first year where the text doesn't narrow it), or starts at 4 months and runs to 6 months or later (such as 4–6, 4–7 or 4–11 months). Bands that end before 6 months or only overlap (such as 2–4 months or birth to 4 months) don't count. Each body's own age range is shown on the point. | Owner chose this option. Bodies don't share one boundary: NHS and HSE split at 3 months; AAP, CPS, 1177, Singapore, Denmark, Uruguay and Santé publique France start their next band at 4 months. A rule needing the whole of 3–6 months would drop those bodies; showing each body's range keeps the difference visible. Survey: scope doc tab "3–6 months: age splits". |
| 5 Dec 2026 | Age chooser: the first page lists each age band with its themes, linking straight into that age's page, and each age has its own address (0 to 3 months at `0-3-months/`; old links to the first page with a theme or point are sent on). Bands not yet checked are listed as "being prepared" and show nothing. A point can show each body's own age range in the body's words (`range`) and link back to the point it repeats from an earlier band (`carriedFrom`); each band keeps its own bodies and references, because they are checked again for each age. Still a typed module per band, no database. | Owner (5 Dec 2026): choose your age, then a set of categories, then the advice, if it helps; and the owner's age rule for 3 to 6 months asks for each body's own range on the point. Listing the themes on the first page keeps it to one tap from age to theme. |
| 5 Dec 2026 | The point on a very sleepy newborn (sleep P6) says "get medical advice straight away" and lists the four bodies that say so (NHS, the Danish Health Authority, 1177, Brazil); Ireland's HSE, the Canadian Paediatric Society and Raising Children Network, which name a sleepy baby without that urgency, are quoted in its note. | The source check of the new points found the Danish handbook's p. 114 ("kontakt lægen med det samme"), so four of seven bodies treat these signs as urgent, and "get medical advice" alone could read as "book an appointment". The check recommended this option. Owner: "I'll go with the consensus recommendations" (5 Dec 2026), and the owner's confirmation on this change's merge card. |
| 5 Dec 2026 | Misreading review and its independent check, 0–3 months: the review's 25 changes and the independent check's recommendations R1–R24 accepted as a whole ("Accept all, with the new help point"). Each point is read for what a tired parent would take from it alone, so a limit the same bodies attach goes on the point (in its text or note) when leaving it to the bodies' pages could change what a parent does. VERIFICATION.md lists each change. | Owner, after finding "feed on demand" shown without the bodies' minimum. The owner chose an independent check before anything from the review went live, then accepted all its findings. |
| 5 Dec 2026 | One exception to "medical detail is signpost only" (28 Nov 2026): a newborn who is unusually sleepy, hard to wake or not feeding has its own point under When to get help (sleep P6, also shown under Feeding). It shows each body's own words and urgency under "What each body says", adds no thresholds, and says in its note that other signs are on the bodies' pages. `"health": false` is unchanged. | Owner chose it on the independent check's R2. The page says newborns sleep a lot and that some need waking for feeds; seven bodies give these signs as a reason to get medical advice, so a link alone could be missed. |
| 5 Dec 2026 | A tap on a citation ([n]) shows that reference in a small pop-up beside it, with its link opening in a new tab, instead of jumping to the reference list. The list at the foot of the page stays, and the pop-up links to the full entry there. Built in this tool's folder first; the owner chose the same day to have it on every tool, so it lives in the shared site code (`docs/DECISIONS.md`, 5 Dec 2026). | Owner: checking a source should not mean scrolling to the foot of the page and back, losing your place. |
| 5 Dec 2026 | Feeding behaviour, 0–3 months: the independent check's recommendations R1–R23 accepted as a whole. WHO's fact sheet doesn't count (16 bodies); no Dutch source (NJi has no milk-feeding page for this age and only points elsewhere); swapping sides during bottle feeds (R13) left out; a new "Feeding" theme; sleep's point on feeding in your own bed (X26) is also filed under Feeding rather than repeated. | Owner chose "Accept all, as recommended" on the decision card. |
| 5 Dec 2026 | Play, bonding and development, 0–3 months: the independent check's recommendations R1–R38 and the five new themes (Closeness and bonding; Talking, singing and reading; Play and toys; Tummy time and moving; Screens) accepted as a whole, after a second model's re-check broadly agreed; its six smaller corrections applied too (VERIFICATION.md). | Owner: "if it also broadly agrees, then I'd like to go ahead with implementing it". |
| 5 Dec 2026 | Feeding becomes a topic, limited to feeding behaviour: hunger cues, how often babies feed, night feeds, winding, feeding and sleep. Nutrition, amounts, making up formula and medical feeding problems stay as links to the bodies' own pages. Replaces the 27 Nov decision. Order: after play, bonding and development, 0–3 months. | Owner chose this option. Feeding is a main question for parents at 0–3 months, and its behavioural side fits a parenting tool. Keeping nutrition and medical detail as links keeps `"health": false` valid. |
| 5 Dec 2026 | Sleep and settling, 0–3 months: the 14 recommendations on the first pass and the independent check accepted as a whole (VERIFICATION.md lists each change). Blankets shown as "Bodies differ" (5 v 6), with Taiwan and Germany on neither side. "If you're worried about your baby's sleep, talk to a professional" shown as a point, as crying's H1 is. | Owner. |
| 5 Dec 2026 | One page per age band, grouped by theme (`web/themes.ts`) with a contents section; topics keep their own sections, each filed under one theme, and a point can also be filed under other themes (`alsoIn`), where it is shown in full. Each point shows its claim and label; bodies, references, notes and figures open on a tap. Dates, flags, the translation caveat and the limits sit in one closed "About" section. "Narrow it down" removed. Age bands and themes are typed fields in the modules, checked by tests, not a database. | Owner approved the preview: easier for a stressed parent to read; citations one tap away still meet the "every fact cites a source" rule. Many-to-many filing so advice that fits several themes isn't missed (owner). A database is only worth it if points run to hundreds or visitors filter by many attributes. |
| 29 Nov 2026 | Brazil (Ministry of Health), Health New Zealand, Taiwan (Health Promotion Administration) and Uruguay (Uruguay Crece Contigo with the Ministry of Public Health) counted: 18 independent bodies. Borderline ticks settled as the independent check recommended; 7 new points (N10–N12, P8, P9, X8, X9), each checked in all 18 copies. Uruguay is flagged as undated. | Owner chose the four bodies to fill gaps in South America and Asia, and accepted the check's recommendations. |
| 29 Nov 2026 | Published without the private expert read-through; the site makes no claim of one, done or pending. | Owner: it will be done later and changes requested then. |
| 29 Nov 2026 | Internet Archive snapshot linked where one already exists; otherwise the owner's copy is enough and isn't linked. | Owner. |
| 29 Nov 2026 | Sweden's 1177 counted, from its owner's copy. Its remedy advice that differs from HSE's (rectal tube, gas drops) is noted on the methods page, not restated. | Owner, after the independent check. |
| 28 Nov 2026 | Medical detail is signpost only: remedies and medical warning signs link to the bodies' pages. A body is listed only for what it says for the age band. | Owner ("strict"); keeps the tool a parenting tool, not a health tool. |
| 28 Nov 2026 | A parenting tool, not a health tool (`"health": false`), its own home-page topic. Owner's copies and line-by-line checks as for any tool; no public copies in the release. | Owner. Holds only while medical detail stays signposting. |
| 27 Nov 2026 | Feeding is not a topic; link to the bodies' feeding pages. | It mixes behaviour with nutrition and medical issues. |
| 27 Nov 2026 | One "If you're worried right now" box on every page, the same for every visitor, with no country selector: emergency number, the safe step-away message, and one link to Find A Helpline. | It must not depend on reading anything else first. |
