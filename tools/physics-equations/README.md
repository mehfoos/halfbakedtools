# Physics equations

Physics equations with the meaning of every symbol, the conditions each holds under, what it follows from, its source,
a calculator that finds any symbol, and a graph; and a map of how they connect. Built from the fundamentals outward.
Pure mathematics is left out.

## Status and next (27 Dec 2026)

- **Adjustable drawings, 26 Dec 2026** (owner, 25 Dec: a trial of ten, then on every equation they suit, right under the formula and above the calculator). 524 drawings with sliders on 586 equations, in 19 sets (`web/live/`); 237 of them move, and each has questions to guess first.
  They share their values with the page's calculator. Of the other 1,090 equations, 991 have a still or moving drawing (`web/pictures/`) and 99 have none.
  Four sets (chemistry, the body, `transfer`, `further`: 115 drawings) had been read only by the model that made them; Claude Fable read them on 27 Dec 2026: 6 errors and about 90 smaller points, all corrected (`VERIFICATION.md`).
  **Next:** the owner's look at them on the live pages. (Still and moving drawings: next point.) Two gaps seen on the way: `oxygen-content` does not say at which temperature and pressure the volume of gas is counted;
  no check on a real phone, in Safari or Firefox, or with a screen reader.
- **Review of the still and moving drawings, from 25 Dec 2026** (owner, 25 Dec: does each one help a reader, and where is one missing?). All 29 sets are read (the 784 drawings that existed on 25 Dec): 164 got a small correction, none had to be redrawn. 23 more pages show a drawing that already existed; six pages lost
  one that did not suit them. **New drawings, 27 Dec 2026:** each of the 345 equations without a drawing was looked at (Claude Fable): 23 took an existing one, 163 new drawings were made for 186 pages (Claude Opus), checked by a model that had not made them (Claude Fable: 106 passed, 57 were corrected, none held back) and are live. 20 that would have been marginal were left out, and for 84 equations no drawing helps.
  The 160 measured values in drawings that their own record does not hold were looked up in the tool and in five OpenStax books: 138 are there, 4 differ (one corrected, one now called an example, two explained), 18 were not found (`VERIFICATION.md`).
  The two open points and the six values without a source were settled on 27 Dec 2026, on the owner's OK: all six have a source now, fusion is 0.7%, and the drawing of a donor in silicon shows the accepted level too (`VERIFICATION.md`). **Next:** owner's copies of five new sources (`smith-donors`, `pritychenko-thermal`, `kim-streets`, `kasten-wakes`, `molnar-oxygenation`).
- **Tables of measured values, 24 Dec 2026:** a "Tables" section (23 pages, 2,420 rows), 18 shapes as small calculators, and "Look up in a table…" in the calculators' list of common values.
  How they were made and checked: the methods page, `DECISIONS.md` and `VERIFICATION.md`. **Next:** an open source for the
  emissivity of building materials.
- **Links, roles and labels, live since 25 Dec 2026, on the owner's OK of the fourth preview.** Newton's second law stays under quantum mechanics: two papers show the step for a body of many particles, within limits that its page gives. Owner's questions: are the equations that no foundation leads to really independent, and are the 12 foundations, the
  links and the hierarchy right? Every link was read (Claude Fable) and has a role; an equation counts as "from the foundations" only if everything it rests on is. 731 of 1,676 are (12 + 719); 121 are or rest on a starting principle, 242 on a measured
  law, 71 on a model, 473 are definitions or mathematics, 38 are not connected yet. The rule: `web/foundations.ts`. The numbers of 24 Dec (1,008, then 1,112) counted one chain of links as enough.
  Those are the numbers of that day; the next point has today's.
- **Sources for the links that had none, and two more starting principles, 25 Dec 2026** (owner's choice; live since that day, on the owner's OK of the preview). 14 links got the source they lacked, 14 were added, and two of flux freezing were replaced. De Broglie's relations (under `de-broglie-frequency`) and the Dirac equation
  are starting principles, so there are six. 23 equations are connected that were not: 739 from the foundations (12 + 727), 132 on a starting principle (6 + 126), 245 on a measured law, 71 on a model, 474 definitions and mathematics, 15 not connected.
  Three corrections found on the way (live since 25 Dec 2026, on the owner's OK of the preview): the impact parameter in two entries on plasmas, a fuller source for the critical temperature of the square lattice, and a line on the four Hawking pages that the radiation has not been observed.
  **Next:** the 15 (what each lacks is in `NOT_CONNECTED`, `records/standings.ts`): three have a source with one named hole (Breit-Wigner, Bethe, Thomson's relation), six need a source read word for word (Hertz contact, whose link is the one still without `ref`, the Korteweg-de Vries equation and its soliton,
  Eyring, the mass law, the flux through a membrane), one has none (the magnetisation of the square lattice), five are outside the set (Hawking radiation, the strong coupling). Also: the sources of the 3 models marked `partRead`.
  The saved copy of Mitofsky lacks its five figures, which the site did not let the browser copy. Seen on the way: `internal-wave-dispersion` says the same as `internal-inertia-gravity-waves`, and `vis-viva-equation` is really the orbital energy.
- **Redesign, agreed by the owner on 24 Dec 2026** (`DECISIONS.md`), in five steps, each shown as a rendered preview before it goes live:
  1. Equation page: conditions, then the calculator with one row per symbol, graph, drawing, connections (five first, the rest grouped by topic), then dimensions, sources and
     checks folded. Built.
  2. Light contents page with one search box, a page for every subject and topic, and the search by quantities on a page of its own. Built.
  3. Twelve foundation equations in five theories (`web/records/theories.ts`) and 32 links of a second kind, from a deeper law to what it becomes under a stated condition
     (`web/records/special-cases.ts`), each with a source. Three new entries: the Dirac equation, the geodesic equation and conservation of charge, so 1,674 in all. Built, read a second time and
     corrected; two links were dropped for want of a source (`VERIFICATION.md`).
  4. The contents page and the map open on the foundations, then the key laws, then everything; a page for each theory; the way from the foundations on each equation's page. Built.
  5. "The same mathematical form": 417 equations share their form with at least one other. It is found from the formulas (`web/forms.ts`), and each of their pages has a table of which quantity plays
     which part. Built.

  All five live since 24 Dec 2026, on the owner's OK of the previews.
- **Map on short windows, 23 Dec 2026:** on a laptop the foot of the map lay below the window, and so did the bar with the "Details" button. The bar now stays inside the window, and scrolling
  over a map that is partly hidden first brings it into view and only then zooms (`DECISIONS.md`, `VERIFICATION.md`). Each equation's page links to all four map views.
- **Source copies, 24 Dec 2026:** nearly all sources are saved in the owner's private store; each is recorded here with its SHA-256 where it could be checked. A file over 10 MB is saved but still marked `pending` here unless it was hashed in the browser, because the tools available could not hash it (the owner chose not to download large GitHub zips a second time). Not yet saved: one record that shares another's zip (`cheung-skulenotes`). Tatum's Geometric Optics was saved by the owner from the LibreTexts full-book export of 9 June 2026, so it may differ from the page version the record cites.
- **First version live since 21 Dec 2026, on the owner's OK of a rendered preview** (20 entries). **Second batch, 22 Dec 2026:**
  85 more, so 105 in all: the rest of mechanics (average and circular motion, projectiles, Newton's third law, friction,
  springs, drag, energy, momentum and collisions, rotation, solids, fluids, orbits) and more of special relativity.
- **Third batch, 22 Dec 2026:** 57 entries on oscillations, waves and sound, so 162 in all.
- **Fourth batch, 22 Dec 2026:** 200 entries on heat, gases, thermodynamics, electric fields, circuits, alternating current,
  magnetism, induction and electromagnetic waves, so 362 in all.
- **Fifth batch, 22 Dec 2026:** 138 entries on light, quantum physics, atoms, molecules, solids, nuclei, particles, cosmology and
  the Lorentz transformation, so 500 in all.
- **Sixth batch, 22 Dec 2026:** 46 entries, so 546 in all. They fill the gaps found by comparing the set with the books' own lists
  of key equations (542 outside pure mathematics; 54 were missing). Left out on purpose: the reactions of alpha, beta and gamma
  decay and positron emission (notation, not formulas), f(p, V, T) = 0, the definition of a square barrier, and the general oscillator wave functions (only
  the lowest state is in). This completes a first pass through the three volumes of *University Physics*.
- **Engineering, first part, 23 Dec 2026:** 111 entries, so 657 in all: stress, shafts, beams, columns, pipes and pumps, open channels,
  groundwater, heat transfer, engines; with 62 drawings on 102 of them. Main sources: *Strength of Materials* (Virginia Tech),
  Maurer's *Hydraulics and Water Resources*, the DOE handbook on heat and flow, and the notes of MIT 16.050. 30 more were written and held back for
  want of a second source; 27 of them joined later (below), 3 still wait (`VERIFICATION.md` lists them).
- **Advanced mechanics, 23 Dec 2026:** 75 entries, so 732 in all: central forces and scattering (18), rotating frames, rigid bodies and
  coupled oscillators (25), Lagrangian and Hamiltonian mechanics (32), with 37 drawings. Main source: Cline's *Variational Principles in
  Classical Mechanics*. One more is written but held back for want of a second source: effective gravity at a latitude.
- **Physical chemistry, 23 Dec 2026:** 125 entries, so 857 in all: mixtures and solutions (23), phase changes (13), heat and free energy of
  reactions (24), chemical equilibrium (7), acids and bases (11), electrochemistry (7), reaction rates (15), partition functions and energy
  levels (25), with 49 drawings. Main sources: OpenStax *Chemistry 2e* and Wexler's course at Washington University. Two more are written but held back,
  as their second source is missing or weak: parts per million and the Born-Haber cycle.
- **Physics of living things, 23 Dec 2026:** 125 entries, so 982 in all: circulation (21), breathing (16), energy of the body (4), nerves (16),
  muscles and movement (11), cells and molecules (9), eyes and ears (10), medical imaging (36), radiation in the body (2), with 83 drawings. Main
  sources: OpenStax *College Physics 2e* and *Anatomy and Physiology 2e*, Messina's *BiophysicsBioImaging*, Barlow's *Part One*, Larson's MRI
  course. **18 more are written but held back**, as no second source that states them was found: oxygen delivery, dead
  space, shunt, the elbow and back joints, standing sway, the middle ear, Doppler ultrasound and others (`VERIFICATION.md` lists them).
- **Stars, space and plasmas, 23 Dec 2026:** 175 entries, so 1,157 in all: spaceflight (45), planets (14), starlight (22), the inside of stars (28), white
  dwarfs (6), gas clouds (19), the growth of the universe (16), plasmas (25), with 97 drawings. New subject "Astronomy and space"; four older entries on cosmology
  moved there from nuclear physics. Main sources: Weber's *Orbital Mechanics & Astrodynamics*, Brown's notes on planets and stars, Krumholz's *Notes on Star
  Formation*, OpenStax *Astronomy 2e*, the Particle Data Group, PlasmaPy. **5 more are written but held back** for want of a second source: stability of the triangular
  Lagrange points, Bohm diffusion, the rate at which a cloud core feeds a star, excited molecules in a thin gas, the Toomre mass. Thirteen subjects now share the
  map's twelve colours, so Engineering has the colour of Mechanics; the names are always shown, so nothing rests on colour alone.
- **General relativity, 23 Dec 2026:** 70 entries, so 1,227 in all: curved space-time, clocks, light, orbits, black holes and stars with strong gravity (51), gravitational
  waves (19), with 38 drawings. New topics "General relativity and black holes" and "Gravitational waves" under Relativity. Main sources: Rubilar's *Relatividad General*
  (in Spanish) and Gourgoulhon's *Lectures on Black Hole Theory*. **2 more are written but held back** for want of a second source with open terms: the entropy of a black
  hole, and the acceleration felt at rest near a mass.
- **Electromagnetism, optics, quantum physics and solids, second part, 23 Dec 2026:** 160 entries, so 1,387 in all: cables, waveguides, antennas, boundaries between materials
  (50); polarisation, reflection, resonators, laser beams, fibres (55); electrons and vibrations in solids, superconductors, magnetism, fine structure, perturbation (55), with 80 drawings.
  New topics "Transmission lines and waveguides", "Antennas and radiation", "Beams, resonators and coherence" and "Statistical physics". Main sources: Ellingson's *Electromagnetics*,
  Lippitz's notes (in German), TU Delft's *BSc Optics*, MIT 8.06. Five more were held back for want of a second source; four of them joined later (below), and the radiation resistance of a
  short dipole still waits.
- **Statistical physics, and the flow of fluids and gases, 23 Dec 2026:** 139 entries, so 1,526 in all: random walks, diffusion, Brownian motion, magnets, phase changes, quantum gases (50); stress and
  rotation in fluids, potential flow, water waves, shock waves, winds and ocean currents (60); and 29 of the 69 held entries, now with a second source; with 54 drawings on 93 of them. New topic "Flow of fluids and
  gases" under Mechanics. Main sources: Hjorth-Jensen's *Computational Physics*, Seago's notes, MacMillan's *Introduction to Fluid Dynamics*, Tilton's *Incompressible Fluid Mechanics*, Niemeyer's gas dynamics notes,
  Klymak's *Introduction to Physical Oceanography*. 40 written entries were still held back after it.
- **The last gaps, 23 Dec 2026:** 145 entries, so 1,671 in all: nuclei, radiation, reactors and relativistic wave equations (45); chaos, waves on the scale of an ocean or a planet, thermoelectric and piezoelectric
  effects, superfluids (49); vibration, control, sound in rooms, stress, fatigue, fracture, signals (43); and 8 entries that had been held; with 67 drawings. New topics "Non-linear motion and chaos", "Relativistic
  quantum mechanics", "Radiation passing through matter", "Neutrons and nuclear reactors" and "Vibration, sound in rooms and control". Main sources: Elter, Branger and Preston's *Reaktorfysik med python* (in Swedish), Loiseau's *Nonlinear Physics*, Morărescu's Cambridge notes, Stewart's
  *Introduction to Physical Oceanography*, Downey and Micheli's *Vibration Mechanics*. **34 written entries are still held back** (3 engineering, 1 mechanics, 2 chemistry, 18 living things, 5 astronomy, 2 relativity, 1 electromagnetism,
  and 2 of this batch: stiffness across the fibres of a composite, Friis' formula for noise).
- **How complete it is, 23 Dec 2026:** every main area of physics now has its basic equations and many of its advanced ones, so this is a reasonable place to stop adding in batches. It is this tool's own judgement, made by comparing with the contents
  of the sources, not by a specialist. Thin spots are listed under "Next steps".
- **Search by quantities (owner's request, 23 Dec 2026):** "I want to find" and "I have", on a page of its own since 24 Dec 2026 (`find.ts`). It counts quantities,
  not sides of the equation. Where two equations use more of what is at hand than any single one, up to six pairs are shown (`pairs`), each related by
  descent, by topic or through an everyday equation (`COMMON`); three or more are not combined. A quantity finds only itself; a loose search goes through
  families of related quantities with one unit ("Any temperature", `QUANTITY_FAMILIES`, owner's request of 23 Dec 2026), which replaced the "Count near matches" tick box.
  A new quantity that is close to an older one (as length is to distance) belongs in its family there, and a new everyday equation in `COMMON`.
- **Going live (owner, 22 Dec 2026):** each batch of equations goes live by itself once its checks pass, without a preview to
  approve, until the set is comprehensive. A change to the pages' or the map's design still needs a preview.
- **Two sources for every equation (owner, 22 Dec 2026; also for every future batch).** Crowell's *Simple Nature* confirms 255
  entries (`second-source.ts`), 42 other sources another 291 (`further-sources.ts`), and 21 sources the engineering ones
  (`further-sources-engineering.ts`), 7 those of advanced mechanics (`further-sources-mechanics.ts`), 14 those of
  physical chemistry (`further-sources-chemistry.ts`), 51 those of living things (`further-sources-biology.ts`; about a third of these are
  program code or notebooks of open scientific software and courses, not a book), 57 those of stars, space and plasmas
  (`further-sources-astronomy.ts`; more than half of these are program code or its documentation), 17 those of general relativity (`further-sources-relativity.ts`),
  37 those of the second part of electromagnetism, optics, quantum physics and solids (`further-sources-modern.ts`), 50 those of statistical physics, flow and the entries that had been held (`further-sources-flow.ts`), and 80 those of the last gaps (`further-sources-gaps.ts`): MIT OpenCourseWare notes, Garrett's
  *Understanding Acoustics*, TU Delft's *BSc Optics*, US Department of Energy handbooks, the Particle Data Group's review, NIST,
  and books on LibreTexts. A page names both sources and says where they put it differently.
- **Licences (owner, 22 Dec 2026):** using OpenStax is fine, and non-commercial teaching notes such as MIT's may be used as second
  sources. This does not cover other restrictions: read the terms of any new source first and tell the owner about them. NCERT's
  textbooks (all rights reserved) and NASA's pages (its terms do not let AI output be credited to NASA) may be used as extra sources
  by link only: no copied text or pictures, no saved NCERT copy, and NASA cited as a source that was checked, never as the author of
  our words. None is used yet. Lecture notes that state no licence were set aside.
- **"Empirical law" tag (owner, 22 Dec 2026):** on the laws that a source calls empirical or says were found from measurements
  (`empirical.ts`, 37 so far).
- **Dimensions and drawings (owner, 22 Dec 2026, on a rendered preview):** each equation page has a Dimensions section, quantity pages
  list the quantities with the same dimensions, and the contents can be grouped by dimensions; all say that equal dimensions do not make
  two quantities the same. 948 original drawings on the pages of 1,536 equations, 381 of them moving
  (`pictures/`; the briefs and what the checks found are in `VERIFICATION.md`). Later batches of drawings in this style go live by
  themselves once their checks pass: 0 to 3 for each equation, usually 1, inspired by the sources but never copied.
- **Checks:** each entry read against its source twice, the second time by an AI model that had not made the records, and compared
  with a second source (`VERIFICATION.md`). Browser checks were in headless Chrome only; no real phone, Safari, Firefox or screen
  reader (low priority, owner, 22 Dec 2026).
- **Sources:** 122 of the 124 owner's copies named in `references.json` are filed, with their checksums. The two marked `pending`
  (the MIT 8.02 course textbook, 17 MB, and TU Delft's *BSc Optics*, 42 MB) reached `_inbox` only in parts, `*_reading-part-N.bin`;
  joined in order the parts are the complete books (SHA-256 `30fbb236…0d9f2b` and `28d9e8dc…0412efa`). The connector can't upload
  files that large, so each whole book still has to be saved through the owner's Chrome.
  The new engineering sources are `pending` too: 14 chapters of *Strength of Materials*, Maurer's PDF, three MIT PDFs, and one zip file
  for each source kept on GitHub (Code, Download ZIP, at the version named in `references.json`), now also Cline, Hjorth-Jensen, Seri
  and the chemistry, biology, astronomy, relativity, electromagnetism, optics, solids, statistical physics, fluids, nuclear, nonlinear, vibration and control sources. The OpenStax books are PDFs from openstax.org.
- **Next steps:**
  0. Second sources for the 34 held entries; 18 of them are on living things. Most have been searched for twice.
  1. Drawings: 140 equations have no still or moving drawing; they are plain definitions, variants, or have a graph or a drawing with sliders that
     says it. Check a new one twice before it goes live: by its maker, and by a reader who did not make it.
  2. Gaps seen, none of them large: decay heat, spherical reactors and delayed neutrons one group at a time; the Dirac equation as an operator; instabilities, films and lubrication in fluids; shafts that whirl and unbalance;
     room modes; plates; viscoelastic materials; the plastic zone at a crack.
  3. The map keeps all four views for now (owner, 22 Dec 2026). It opens on the key laws, grouped by theory.
  4. A source that derives the Biot-Savart law from Maxwell's equations, and one that derives the metric of the universe from Einstein's equation. Until then both stand among the other laws.
  5. Later: material and engineering data tables (D12), numerical solving of simple time-dependent cases (D4).

## Files

- `tool.json`: name, summary, order, topic, status label and pages. `pages/[id].astro` makes a page for every entry,
  `pages/quantity-[id].astro` one for every quantity, `pages/subject-[id].astro` and `pages/topic-[id].astro` one for every subject and topic, and `pages/theory-[id].astro` one for every theory; `pages/principles.astro` is that of the starting principles.
- `references.json`: the sources, in citation order. Records cite them by id.
- `web/records/`: the records. `types.ts` (their shape), the entries (`mechanics.ts`, `motion.ts`, `forces.ts`, `orbits.ts`,
  `energy.ts`, `collisions.ts`, `rotation.ts`, `elasticity.ts`, `fluids.ts`, `oscillations.ts`, `waves.ts`, `sound.ts`, `heat.ts`, `gases.ts`,
  `thermodynamics.ts`, `electric-field.ts`, `electric-potential.ts`, `capacitors.ts`, `circuits.ts`, `alternating-current.ts`,
  `magnetism.ts`, `induction.ts`, `em-waves.ts`, `reflection-refraction.ts`, `lenses.ts`, `interference.ts`, `relativity.ts`,
  `photons.ts`, `quantum-mechanics.ts`, `atoms.ts`, `molecules-solids.ts`, `nuclei.ts`, `particles.ts`, those of engineering and advanced mechanics, and for chemistry `kinetics.ts`,
  `equilibrium.ts`, `electrochemistry.ts`, `solutions.ts`, `thermochemistry.ts`, `statistical-thermo.ts`, and for living things `body.ts`, `nerves.ts`, `cells.ts`, `muscles.ts`, `senses.ts`, `imaging.ts`, and for astronomy and plasmas `spaceflight.ts`, `planets.ts`, `starlight.ts`, `stellar.ts`, `interstellar.ts`, `galaxies.ts`, `plasma.ts`, for general relativity `curved-spacetime.ts`, `guided-waves.ts`, `wave-optics.ts`, `quantum-solids.ts`, `random-motion.ts`, `fluid-dynamics.ts`, `nuclear-reactors.ts`, `nonlinear.ts` and `vibration-control.ts`), `quantities*.ts`,
  `second-source.ts` and `further-sources.ts` (the second source of each entry), `empirical.ts` (which laws are empirical), `constants.ts`, `families.ts` (simple and fuller versions compared), `subjects.ts`,
  `readings.ts` (who read a batch a second time). `web/records.ts` gathers them.
- Engine, all pure: `expr.ts` (formula language), `units.ts`, `dim.ts` and `dimensions.ts` (dimensions), `solve.ts` (rearranging and numeric
  search), `print.ts` (TeX, MathML, numbers), `plot.ts` (graph as SVG), `model.ts` (links, tags, calculator form),
  `checks.ts` (the six checks), `format.ts`.
- Adjustable drawings: `live/` (one file a set; each has its controls, a `draw(values, t, kept)`, a line under it, questions and `finds`, its own calculation, which the tests compare with the calculator). `live/core.ts` is the type and the
  small helpers, `live/parts.ts` shared pieces, `live/html.ts` what is made at build time, `live/index.ts` the list, `live-page.ts` what runs in the browser: it loads only the set that the page needs. `live/testing.ts` holds the checks each set must pass.
- Drawings: `pictures/` (one file a set; each drawing is a function of time, for the page and for Play; `draw.ts` holds the parts), `pictures-play.ts` (Play and Pause).
- Pages: `render.ts` (HTML made at build time), `calculator.ts` (calculator and graph in the browser), `style.css`.
- Contents: `contents-data.ts` (the compact copy of the records it carries), `contents-page.ts` (search box and orders in the browser), `contents-tree.ts` (the foundations, unfolding step by step), `search.ts` (matching, pure),
  `cards.ts` (a card and a grid of them, whose formulas are drawn as they come into view). Subject and topic pages: `topics.ts` (order, most used, neighbours), `topic-texts.ts` (their one-line texts).
- Search by quantities: `find.ts` (matching and suggestions, pure), `finddata.ts` (what it needs, made at build time), `find-page.ts` (the two boxes and
  the lines on the cards).
- Links to deeper equations: `records/special-cases.ts` (what a deeper law becomes under a condition) `records/deeper-links.ts` (what another source derives an entry from; both take the place of the book's links) and `records/further-links.ts` (what is added to them). What each link does: `records/link-roles.ts`, with second ways to an entry in `ROUTES`.
- Foundations: `foundations.ts` (the rule: which links count, how each entry stands, the shortest ways, key laws; pure). What is said of single entries: `records/standings.ts`. Names and marks: `standing.ts`, `standing.css`.
- Same mathematical form: `forms.ts` (the form of a formula, pure; its rules are at the top), `same-form.ts` (which equations share one, and their order).
- Map: `mapdata.ts` (what the map needs, made at build time), `maplinks.ts` (each entry's one place, and the three amounts shown), `map-page.ts` (view switch, details,
  address), `map-atlas.ts`, `map-steps.ts`, `map-one.ts` (also draws the path on an equation's page), `map-key.ts`,
  `map-layout.ts`, `map-shared.ts`, `map.css`.
- Tables: `data/tables/` (built by `pipeline/build_tables.py` from the sources' own files, never edited by hand), `web/tables/`: `tables.ts` (values, matching, what one choice fills in), `properties.ts`,
  `uses.ts` (which symbol of which equation can use which property), `lookup.ts` (the window), `build.ts` (HTML made at build time), `pages.ts` (search and sorting), `groups.ts`, `shapes.ts` (formulas and drawings),
  `shapes-ui.ts`, `tables.css`. Pages: `tables.astro`, `table-[id].astro`, `shapes.astro`.
- `public/licenses/`: KaTeX's licence. KaTeX itself comes from the site's `package.json`.

## Adding an equation

1. Read the source itself. Add the entry to its subject's file: the formula once, in the formula language described at
   the top of `expr.ts`; every symbol with its quantity and meaning; the conditions the source states; `from`, with a line
   on how the source gets there; `approxOf` if it is an approximation; a worked example that uses it in one step.
2. Add any new quantity, constant or topic, and the source to `references.json` if it is new.
3. Find a second, independent source that states the same relation, read its terms, and add it to `further-sources.ts` with the place
   and a note on any difference.
4. Run `npm test`: it checks links, that there is a second source, symbols, dimensions, the worked example, the round trip and loops.
5. If a table holds the property that one of its symbols stands for, add it to `web/tables/uses.ts`.
6. Leave out `checks` until a second reader has read the entry against the source; then record it in `readings.ts` and
   `VERIFICATION.md`.

## Rebuilding the tables

Clone the source repositories at the versions named in `SOURCES` at the top of `pipeline/build_tables.py` into one folder, then run `python3 -I pipeline/build_tables.py <folder>`. It stops if a version differs, a
number cannot be read or a marked misprint is no longer there. Three reports that exist only as scans are read from hand-made copies in `pipeline/scans/`.
The copies of the *Wood Handbook* and MIL-HDBK-5J there are made by `pipeline/copy_handbooks.py` from the PDFs. Then run `npm test`.
