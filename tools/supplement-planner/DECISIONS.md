# Supplement planner: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in
[`AGENTS.md`](../../AGENTS.md).

## Intent

For adults who take one or more supplements and want to know what to space out, what can go together and which form to
buy. It doesn't say whether anyone needs a supplement, doesn't suggest doses, and never says a medicine is safe with one.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-27 | The headline never says a plan is "enough" or "fine": it says "as far as we checked", with the number of pairs behind it | Owner: someone who reads only the headline must not take it as settled |
| 2026-12-27 | Pairs with no study have their own section, apart from "No reason found to separate", and thin or mixed evidence is under "Not settled" | "Nothing found" must not read as "fine together" |
| 2026-12-27 | Copper with magnesium or selenium, and folic acid with calcium or magnesium, are "not settled", not separated | One small study each, with no sizes given or with iron as the likelier cause |
| 2026-12-26 | Calcium with vitamin D, and folic acid with B12, are "the amount matters", not "fine together" | Independent check: the NIH and NHS give cautions on both. Timing isn't the problem, so they still share a sitting |
| 2026-12-26 | A visible list, "Check first if any of these is you", built from the warnings | Conditions such as pregnancy or haemochromatosis were easy to miss inside folded rows |
| 2026-12-26 | Levothyroxine and bisphosphonates remove the "before breakfast" example for iron | Both must be taken alone first thing. They still don't change the plan |
| 2026-12-26 | Among plans of equal length, vitamin C goes beside iron | Matches the rule on the methods page |
| 2026-12-25 | Its own tool, under Health | Owner asked for it; it answers a different question from the nutrient planner |
| 2026-12-25 | Covers which form is better | Owner's request |
| 2026-12-25 | Medicines are warnings only: a tick list, what the source says, and "ask a pharmacist" | Owner's choice. Medicines never change the plan |
| 2026-12-25 | "Fewest sittings" is the default and separates only what the NIH or NHS says to, or names as not mixing well | A simple routine is easier to keep, and the studies behind the other rules are small or disagree |
| 2026-12-25 | Hours are shown only where a source gives them | None gives hours between two supplements; several do for medicines |
| 2026-12-25 | Iron and magnesium are always separated | The NHS names magnesium on its ferrous fumarate page |
| 2026-12-25 | Pairs we didn't search for are listed as such | "Nothing found" must not read as "fine together" |
| 2026-12-25 | Medicines stay out of the page address | A shared link should not reveal them |
| 2026-12-25 | Doses aren't asked for | Keeps it short; the iron and zinc rule may be stricter than needed below 25 mg of iron, and the methods page says so |
