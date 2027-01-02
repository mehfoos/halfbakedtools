# Site-wide requirements

What every tool, or every tool of a kind, shall do. Each tool's own requirements are in its `REQUIREMENTS.md`, which
doesn't repeat these.

- **The rules in [`AGENTS.md`](../AGENTS.md) come first** and apply to every tool: accurate, honest, traceable,
  private, clear, self-contained. They are requirements too, but are not copied here. This file holds only what they
  don't say.
- **IDs** stay with a requirement for good: a new one takes the next free number in its section, and the number of a
  removed one isn't used again.
- **✓** means an automated test or the build fails if the requirement is broken. Without it, check by hand.
- Reasons are in the `DECISIONS.md` files, checks of data in `VERIFICATION.md`, and work in progress in each
  `README.md`.

## 1. Every page

- **SITE-101** Every page shall have the same header (logo, name, "Evolving. Open. Cited. Private."), the links Tools,
  About and Privacy, and a footer with a link to the code.
- **SITE-102** Every footer shall say that there are no cookies or tracking, and that the site is information only, not
  medical, financial or legal advice.
- **SITE-103** Every tool page shall show the tool's topic, name and status label (Early version, Beta or Stable), and
  tabs for its main pages.
- **SITE-104** Every tool shall have a methods page. ✓
- **SITE-105** A page that needs JavaScript shall say so when JavaScript is off.
- **SITE-106** Pages shall use the site's light colours only. There is no dark theme.
- **SITE-107** Pages shall work at phone width (about 390 px), at desktop width, and in short laptop windows (about 600
  to 800 px high).
- **SITE-108** Pages shall work with a keyboard: a "Skip to content" link first, and a visible outline on whatever has
  the focus.
- **SITE-109** Animations shall not start by themselves for visitors whose device asks for reduced motion.
- **SITE-110** Pages shall tell the browser not to pass the page address, which can hold the visitor's settings, to
  sites they link to.

## 2. Sources and notes

- **SITE-201** A tap on a citation such as [3] shall show that reference beside it, with its links opening in a new
  tab, without losing the reader's place.
- **SITE-202** Every tool with references shall list them all at the foot of each of its pages, in a closed section,
  with the same numbers on every page.
- **SITE-203** Each listed reference shall show a link to the original, the date it was last read (or that the date
  wasn't recorded), what it is used for, and its licence.
- **SITE-204** Every citation shall point to a listed reference, and every reference shall have an `https` link, an
  access date entry and an owner's copy entry. ✓
- **SITE-205** A tap on a footnote mark (`*`, `†` and so on) shall show the note in place. Marks are never numbers, so
  they can't be mistaken for citations.
- **SITE-206** Links to originals and further reading shall be checked every three months, with broken ones reported as
  a GitHub issue.

## 3. Settings and the visitor's work

- **SITE-301** Where a result depends on choices, those choices shall be kept in the page address, so a link or
  bookmark brings the same result back. Exceptions: private details (a child's measurements, medicines) are never put
  there, and tools that open visitors' files keep settings in a file to download, if at all.
- **SITE-302** A tool holding work that would be lost shall warn before the page is left, with "Stay" and "Discard
  changes and leave", and shall not warn once the work is saved or downloaded.
- **SITE-303** A file a tool saves for reading later (a plan, a report) shall open without internet and load nothing
  from other sites.
- **SITE-304** A tool offered as an offline copy shall be one HTML file that blocks connections to other sites and says
  when it was made. Where the site builds it from the tool's pages, the build stops if a link or file is missing. ✓

## 4. Tools that open visitors' files

3D CAD, CAN data analysis, File privacy cleaner, Image editor, Passport and ID photos, PDF tools.

- **SITE-401** The tool's code shall have no way to send data over the network. ✓
- **SITE-402** Each page that opens files shall carry a security policy blocking connections to other sites, which also
  covers any background workers. ✓
- **SITE-403** Scripts shall be served as files from this site, never written into the page, unless the policy allows
  that exact script by its hash. ✓
- **SITE-404** The visitor's own file shall never be changed: results are new files to download.

## 5. Tools for everyday choices

Compare fabrics; Compare pots, pans and containers; How long does food keep?; What should I wash with?

- **SITE-501** Each statement shall have its references beside it. The few without one shall be common sense or the
  site's own reasoning, and say so where it is reasoning. ✓
- **SITE-502** Every listed reference shall be used. ✓
- **SITE-503** Where no source covers something, the tool shall say so ("No data", "NA", "No time found") and never
  fill the gap from something similar. ✓
- **SITE-504** Sources that disagree shall be shown as disagreeing, not averaged or hidden.
- **SITE-505** The tools shall compare types, not brands.
- **SITE-506** Results shall change at once when a choice changes, with no button to press.

Tools that put choices in order (fabrics; pots, pans and containers):

- **SITE-511** Each wish shall have four levels, Doesn't matter, Nice to have, Important and Must have, all starting at
  Doesn't matter. One button shall fill in an example and another shall clear everything.
- **SITE-512** The order shall come from each rating multiplied by how much it matters (1, 2 or 3), worked through in
  full on the methods page. ✓
- **SITE-513** Anything rated poor on a Must have shall be listed apart as "Ruled out". ✓
- **SITE-514** Anything with no data on a Must have, or on more than half the total weight, shall be listed apart as
  "Not enough data to place". ✓
- **SITE-515** Missing data shall never add or take away points, and each result shall say when it rests on only some
  of the visitor's choices. ✓ (the points)
- **SITE-516** Equal results shall share one place, listed by name, so that none looks ahead of the others. ✓
- **SITE-517** Each result shall show its rating for every wish chosen, and the reason and source behind each.
- **SITE-518** Up to three shall be comparable side by side, with one button to compare the best matches.
- **SITE-519** Ratings shall be tested against statements from sources not used to set them, and against everyday cases
  with an obvious answer. ✓

## 6. Home, About and publishing

- **SITE-601** The home page shall list every tool by topic with its name, status label and one line on what it does.
  Topics come in this order: Science and engineering, Health, Documents, then the rest A to Z.
- **SITE-602** The About page shall explain the status labels, link to every methods page, and say how to ask for
  something to be taken down.
- **SITE-603** Every change to the site on `main` shall run all tests, and a failing test shall stop it going live. ✓

## 7. Owner's preferences

- **SITE-701** Pages shall not name an AI model. They say "checked automatically" or similar, and make clear that no
  person or expert has checked (27 Dec 2026).
- **SITE-702** Notes and warnings on pages shall be kept to those that are needed: the site has many already.
- **SITE-703** Tools shall serve visitors in any country, not only the UK, and compare bodies from several countries
  where the subject allows.
- **SITE-704** Pages shall describe the site modestly and not market it (17 Nov 2026).
- **SITE-705** Anything that looks like a licensing problem shall be raised with the owner (22 Dec 2026).
- **SITE-706** Trying tools in the real Safari and Firefox apps and on real phones is low priority: fix what people
  report (22 Dec 2026).

## Known gaps

Where the site doesn't yet meet its own rules or requirements, found while writing this (2 Jan 2027).

- **Two sets of status words.** The labels are Early version, Beta and Stable, but the notice on many pages says
  "Alpha". Exercise planner and PDF tools are labelled Beta and still show "Alpha". The "Beta" notice also says
  "without manual human verification" while the Beta label says "data and results checked".
- **About page out of date.** It says a copy of each source is kept in the site's repository. Since 4 Dec 2026 new
  copies are kept privately by the owner only.
- **Nutrient planner** can open a saved settings file but has no security policy. AGENTS.md (principle 4) asks for one
  on any tool that opens visitors' files; it isn't settled whether a settings file counts.
