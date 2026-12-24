# Physics equations: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in
[`AGENTS.md`](../../AGENTS.md).

## Intent

For anyone who wants to know what an equation means, when it holds, where it comes from and what it gives for their
numbers. Simple and fuller versions of the same equation sit side by side with what the simple one ignores. It is not a
textbook: it does not repeat derivations, and it leaves out pure mathematics.

## Decisions

"D" numbers are those of the plan the owner reviewed on 20 Dec 2026.

| Date | Decision | Reason |
|---|---|---|
| 2026-12-21 | D14: all four map views of the trial are kept (Atlas, Step by step, From one equation, From the key equations), on a Map page of their own. Which stay, and what sits in the middle, is decided once real equations show how they link | Owner. A page of its own lets a phone scroll past the map |
| 2026-12-21 | Several starting points, not one. A handful of theories underlie most tested physics in principle, but there is no confirmed single one, and many formulas rest on experiment | Asked by the owner. The map shows only links a source supports |
| 2026-12-21 | The count of what follows from chosen laws treats definitions as given | A definition names a quantity and claims nothing about nature. Told to the owner; open to change |
| 2026-12-21 | Versions of one equation are tagged General form and Approximation, linked from the first to the second; other entries stay Definition, Law or Derived | Owner. "Derived" on the fuller version read as if it came from the simple one |
| 2026-12-21 | Newton's second law for constant mass is tagged Law, though it is linked from the momentum form | Second reading: the source states it first, as the law itself, and later shows the momentum form reduces to it |
| 2026-12-21 | D8: formulas drawn with KaTeX, an npm package served from this site; drawn at build time wherever possible | Owner: consistent drawing, and no limit when harder notation comes. MathML's look depends on the visitor's fonts |
| 2026-12-21 | Records are typed by hand in `web/records/`, with no pipeline | Each is a reading of a book section, not a dataset. Tests check every one |
| 2026-12-21 | Pages are static, one per equation and quantity; each carries only the records it needs | Works without JavaScript, stays quick with thousands of equations |
| 2026-12-20 | D1: OpenStax books may be used and cited | Owner's reading of their terms: the use is educational and non-commercial |
| 2026-12-20 | D4: equations about rates of change (statements) get pages too, with calculators for their standard solved cases. Solving differential equations in general is out | Owner |
| 2026-12-20 | D5: simple and fuller versions on linked pages with a switch, and suggested simplifications | Owner |
| 2026-12-20 | D6: SI units in the equations; other units for input and output | Agreed |
| 2026-12-20 | D7: a log axis if the visitor chooses it | Owner; a site rule since 21 Dec (`docs/DECISIONS.md`) |
| 2026-12-20 | D9: inputs start empty but offer cited common values; constants are filled in; "Load the source's example" | Owner |
| 2026-12-20 | D10: built from the fundamentals outward; contents can be switched between orders | Owner |
| 2026-12-20 | D11: plain-word explanations, with other names, symbols and common values folded away; a page per quantity | Owner |
| 2026-12-20 | D12: constants from the start; tables of material and engineering data later | Owner |
| 2026-12-22 | Second source for mechanics and relativity: B. Crowell, *Simple Nature* (independent author, calculus-based, CC BY-SA, one book for most of physics). An entry it has only in part or not at all says so | Claude |
| 2026-12-22 | The map opens grouped by topic while there are fewer than four subjects | Claude |
| 2026-12-22 | Quality of an oscillator: the width is measured at half the largest energy, where the two sources differ; the page says so (`VERIFICATION.md`) | Claude |
| 2026-12-22 | Batches of equations go live once their checks pass, without a preview to approve, until the set is comprehensive. The records stay separate from the pages and the map, so that those can change later | Owner |
| 2026-12-22 | Every equation has at least two sources, mixed and matched; also in every future batch | Owner |
| 2026-12-22 | Non-commercial teaching notes, such as MIT's, may be second sources, cited with their licence. Any other restriction is raised with the owner first | Owner |
| 2026-12-22 | NCERT's textbooks and NASA's pages may be extra sources by link only, with no copied text or pictures and no saved NCERT copy; NASA is cited as a source that was checked, not as the author of our words | Owner |
| 2026-12-22 | An "Empirical law" tag. A law has it when a source calls it empirical or says it was found from measurements | Owner; the rule: Claude |
| 2026-12-22 | All four map views stay for now | Owner |
| 2026-12-22 | A Dimensions section on every equation page, and an order of the contents by dimensions, always with the note that equal dimensions do not make two quantities the same | Owner, on a rendered preview |
| 2026-12-22 | Original drawings on equation pages, drawn from the formula, still until the reader presses Play. Later batches in this style go live once their checks pass | Owner, on a rendered preview |
| 2026-12-22 | The label "First-pass illustration" is on the methods page, linked from every caption, and not repeated on each page | Claude |
| 2026-12-23 | Contents can be searched by the quantity wanted and those at hand. The first filters; the second only sorts, so that equations needing less, or more, than the visitor has still show | Owner's request; sorting instead of filtering: Claude |
| 2026-12-23 | Near quantities (length for distance) count unless turned off, and each card says so. The groups are this tool's own choice, in `NEAR` (`web/find.ts`) and on the methods page | Claude. The records rightly keep them apart, but a visitor cannot know which name an equation uses. Replaced the same day by families of quantities (two rows down) |
| 2026-12-23 | The search also shows two equations together, the first giving a quantity the second needs, but only where that beats any single one and the two are related: one follows from the other, same topic, or linked by an everyday equation (`COMMON` in `web/find.ts`). At most six pairs, with at most two values missing | Two-step answers: owner. The rules: Claude. Without them one search gave hundreds of pairs, such as Kepler's law with centripetal force, joined only by a shared name |
| 2026-12-23 | A loose search goes through families of related quantities, offered as "Any temperature" and the like (`QUANTITY_FAMILIES` in `web/find.ts`, listed on the methods page). A single quantity now finds only itself, and the "Count near matches" tick box is gone. Every family has one unit, so frequency and angular velocity stay apart. Left out of "Any length or distance": wavelength, amplitude, head, roughness, skin depth and Rayleigh range, which are lengths by unit but not what a visitor with "a length" means | Loose search and families: owner (a keyword search was the owner's first idea; families were proposed because keywords miss half-life under time, and units alone mix torque with energy). Which quantities go in which family: Claude |
| 2026-12-23 | In the Atlas and "From the key equations", the bar for the chosen entry sticks to the foot of the window while the foot of the map is below it. Scrolling over a map that is partly out of the window first scrolls the page until that edge shows, and zooms only from the next turn on; a pinch always zooms | Owner's report: on a MacBook the "Details" button was barely visible, and scrolling down to it zoomed the map instead. The remedy: Claude. A map that always shows whole would need a much smaller map or no heading above it |
| 2026-12-23 | A link to one entry on the map scrolls the page down to the map | Claude. The entry was otherwise below a laptop's window |
| 2026-12-23 | Each equation's page links to all four map views at that equation, at the top of the section on its connections, which is now called "How it connects to other equations" (it was "Where it sits") | Links and a clearer name: owner. The wording: Claude |
| 2026-12-24 | Tables of measured values have pages of their own, linked from the menu, and one window opens from every calculator. Not one list per quantity: a material belongs to many quantities | The tables: owner's request, form left open. The form: Claude |
| 2026-12-24 | The window opens from the last line of "Common values", not from a second button | Claude. Every field would otherwise carry two controls side by side |
| 2026-12-24 | One choice also fills in the equation's other properties of the same material, says so before and after, and can be undone | Claude. Taking stiffness and density from different materials is the likeliest mistake |
| 2026-12-24 | Which symbol may use which property is a list made by hand (`web/tables/uses.ts`) | Claude. The quantity alone does not say it: "elastic modulus" is Young's, shear or bulk, and "density" can be that of a star |
| 2026-12-24 | A printed value that contradicts another source, its own row or sense stays on the page, marked with the reason, and is not offered to the calculators. It is never replaced by a corrected number. Plain slips in a name (a lost charge) are put right, with a note | Claude, from "never invent a value" |
| 2026-12-24 | A range is offered as its two ends, never as a middle value | Claude, from "never interpolate" |
| 2026-12-24 | Three reports of US agencies that exist only as scans are copied by hand into `pipeline/scans/`, and read a second time from the page images. Their text layers are not used as the source: they hold errors | Claude, to fill the gap in emissivity and add soils |
| 2026-12-24 | Emissivity is shown with its kind (normal or hemispherical) and never converted from one to the other | Claude, from "never invent a value": the report does not print its factors |
| 2026-12-24 | Left out: NIST's reference databases and the steel sections of AISC (terms); Lienhard's *A Heat Transfer Textbook* until its terms are confirmed; Engineering ToolBox (not a primary source) | Owner's rules on sources |
| 2026-12-24 | Wood from the US Forest Service's *Wood Handbook* (2021) and aircraft alloys from MIL-HDBK-5J (2003). Neither has a copyright notice on its text or tables, and MIL-HDBK-5J is marked "Approved for public release; distribution is unlimited". Its successor, MMPDS, is sold and is not used | Adding them: owner. Reading of the terms: Claude |
| 2026-12-24 | MIL-HDBK-5J is copied in part: one size for each alloy, form and heat treatment (101 rows). The page says first that the values are not for designing aircraft or any structure and that the handbook was cancelled in 2006 | Claude |
| 2026-12-24 | The calculators offer the stiffness of wood along the grain, but not its Poisson's ratios or its stiffness across the grain: their equations are for materials alike in all directions | Claude |
| 2026-12-24 | The tool opens on a small set of foundation equations in five theories (general relativity, electromagnetism, quantum mechanics, statistical mechanics, special relativity), then key laws, then everything. Which equations count as foundations is this tool's convention, stated with a source on the methods page (12 equations) | Owner's ask: "the theory of everything, but one or two steps out", expanding to cover everything |
| 2026-12-24 | A second kind of link, "a special case of", with its condition and a source, kept apart from `from`. No source, no link. Measured laws and models get no forced link and form their own group (32 links). Read this way, a foundation rests on nothing, and an entry with such a link rests on its deeper law only | Owner, on the plan. `from` follows the books, which build Gauss's law from Coulomb's; the structure of physics runs the other way, and one set of links cannot hold both without a loop |
| 2026-12-24 | Key laws are found by a stated rule: laws linked directly to a foundation, and every law on which at least ten equations rest (45 laws on 24 Dec 2026; the number may change after the preview) | Owner, on the plan |
| 2026-12-24 | Links between equations of the same mathematical form, labelled as found by calculation, with a note that this does not mean the physics is related | Owner, on the plan |
| 2026-12-24 | An equation's page runs: formula, conditions, calculator, graph, drawing, connections, then dimensions, sources and checks folded. The table of symbols and the calculator's fields are one: a row for each symbol | Owner, on the plan. On a phone the calculator was 4,000 to 9,000 px down |
| 2026-12-24 | "Leads to" shows five equations first and folds the rest, grouped by topic. Six are shown whole | Owner, on the plan. Newton's second law leads straight to 33 equations. The count of five: Claude |
| 2026-12-24 | The contents page carries a compact copy of the records and draws cards when a group is opened. Every subject and topic has a page, made at build time, which also works without JavaScript | Owner, on the plan. The page had all 1,671 cards: 9.7 MB and 189,000 elements |
| 2026-12-24 | The search by quantities has a page of its own, "Find by quantities", instead of a fold under the search box. Old addresses still work | Claude. It needs 125 KB of its own data, and a second search inside a fold was easy to miss |
| 2026-12-24 | "By quantity" lists the quantities from A to Z, each a link to its page, instead of every equation under every quantity | Claude. The quantity pages already list the equations; repeated, they ran to 30,000 px |
| 2026-12-24 | Solved cases, more graph settings and "More about" a quantity are folded; a link that uses them opens them | Claude |
| 2026-12-24 | A link that a second reader finds the source does not make is dropped, not reworded into place: the Biot-Savart law and the metric of the universe have none | Claude, by the owner's rule "no source, no link" |
| 2026-12-24 | The map, the theories' pages and "The way here" all use one order, from the foundations outwards. On an equation's page "Follows from" still shows the order of the books | Owner, on the plan. The two orders run opposite ways and would loop if mixed |
| 2026-12-24 | The map's views are now called "From the foundations" (first, was "From the key equations"), "The whole picture" (was "Atlas"), "Step by step" and "Around one equation" (was "From one equation"). Old addresses still work | The opening view: owner, on the plan. The names: Claude |
| 2026-12-24 | The map opens on the key laws, with the foundations in the middle; the contents page opens on the foundations alone. A link to one entry opens the map on everything, so that the entry is there | Claude. Twelve equations alone make an empty map |
| 2026-12-24 | On the map, theories have seven colours of ColorBrewer's Set2, with "Other laws" and "Definitions and mathematics" as groups of their own | Claude |
| 2026-12-24 | An entry that rests on several others is drawn once, under the next entry on its shortest way back to a foundation | Claude. Drawn under each, the map would repeat most entries |
| 2026-12-24 | Same form means: equal after renaming the quantities, without number factors and constants of nature. Inside an exponential, a logarithm or a sine, quantities that are only multiplied count as one, so that a capacitor's exp(−t/τ) meets the exp(−λt) of radioactive decay. Signs in a sum count | Claude. Without the rule on exponentials the best-known likeness was split in two |
| 2026-12-24 | Forms that only multiply and divide, or only add single quantities, are left out (546 of the 1,517 formulas looked at). Einstein's field equation takes no part, as it stands for a whole set of equations | The rule: owner, on the plan. Where the line is: Claude |
| 2026-12-24 | On the page, the first five of the same form come from different subjects, side by side with a column for each part; the rest are folded | Claude |
