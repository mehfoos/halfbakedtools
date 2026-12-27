# Verification log

Four checks run on every entry at each build and in `npm test` (dimensions, the source's worked example, round trip,
limit); each page shows them. This log holds the checks made by reading. Both readers so far are AI models; no person
has read the entries line by line.

| Item | Status | Checked against | Date |
|---|---|---|---|
| 18 entries, mechanics and gravitation (`records/mechanics.ts`) | Read twice; corrections below made and compared with the source's words by the first reader | OpenStax *University Physics Volume 1*, sections 3.2 to 3.4, 5.3, 5.4, 7.1 to 7.3, 13.1 to 13.3, in the book's source files (openstax/osbooks-university-physics-bundle, commit 12ebc76) | 2026-12-21 |
| 2 entries, special relativity (`records/relativity.ts`) | Read twice, as above | *University Physics Volume 3*, sections 5.3 and 5.9, same commit | 2026-12-21 |
| Equation numbers | 19 of 19 agree with a count of the numbered equations in each chapter; the source files do not print the numbers. 13.2, 13.3 and volume 3's 5.8 to 5.11 also seen on openstax.org through a page reader that summarises | as above | 2026-12-21 |
| Common values of quantities (`records/quantities.ts`) | Read twice | Volume 1, sections 5.4, 13.2, 13.3 and Appendix D; CODATA 2022 | 2026-12-21 |
| Constants G and c, electron mass, standard gravity | Read twice, both times through a page reader, not the raw file | NIST, CODATA 2022 `allascii.txt` | 2026-12-21 |
| 85 entries of the second batch: motion, forces, orbits, energy, collisions, rotation, elasticity, fluids, relativity | Read twice; corrections below made | Volume 1, chapters 3 to 14, and volume 3, sections 5.3 to 5.9, same commit. Figures are not in the text read, except that for the solid sphere's moment of inertia, which the first reader looked at | 2026-12-22 |
| Common values added with them (`quantities-*.ts`) | Read twice | Volume 1, tables and examples named beside each value | 2026-12-22 |
| 57 entries of the third batch: oscillations, waves, sound, with their common values and the gas constant R | Read twice; corrections below made | Volume 1, chapters 15 to 17, same commit; R: CODATA 2022 `allascii.txt` | 2026-12-22 |
| 200 entries of the fourth batch: heat, gases, thermodynamics, electric fields, potential, capacitors, circuits, alternating current, magnetism, induction, electromagnetic waves, with their common values | Read twice; corrections below made | *University Physics Volume 2*, chapters 1 to 16, same commit. Figures are not in the text read | 2026-12-22 |
| 138 entries of the fifth batch: light, photons, quantum mechanics, atoms, molecules, solids, nuclei, particles, cosmology, five more on relativity, with their common values | Read twice; corrections below made | Volume 3, chapters 1 to 11, same commit. Figures are not in the text read | 2026-12-22 |
| 46 entries of the sixth batch, from the gaps in the books' lists of key equations; 13 older entries whose links changed | Read twice (the older ones: links and explanations); corrections below made | Volumes 1 to 3, same commit | 2026-12-22 |
| Coverage: every key equation the three volumes list, from volume 1 chapter 3 on | 542 compared by an AI model; 488 were in the set, 46 pages were added for the other 54, and what is left out is in `README.md` | The "Key Equations" lists | 2026-12-22 |
| Constants added with the fourth batch: k_B, N_A, σ, e, ε₀, μ₀, h, ħ, the masses of electron, proton and neutron, a₀, μ_B, R∞ | Typed from the file, then compared with it again, value by value | CODATA 2022 `allascii.txt` | 2026-12-22 |
| Web addresses of the sections cited | All of volume 1 from chapter 3, volume 2 and volume 3 agree with the chapter outlines on openstax.org, read through a page reader; one was wrong (volume 2, 12.5) and is corrected | openstax.org | 2026-12-22 |
| Every entry against a second, independent source (`second-source.ts`) | 255 agree, 136 only in part, 155 not found; no slip in a formula here. Where the two books define or describe something differently, the entry counts as "in part" and its page says how | B. Crowell, *Simple Nature*, LaTeX source of 5 May 2025 | 2026-12-22 |
| The 291 entries that *Simple Nature* has only in part or not at all, against other sources (`further-sources.ts`) | All 291 are stated in one of 42 further sources. 68 pages have a note on how the source puts it. See "Second sources" | The sources in `references.json` marked "Second source" | 2026-12-22 |
| Graph line colours (Okabe-Ito) | All six values agree | R's `colorstuff.R`, commit 03fb944 | 2026-12-21 |
| Subject colours (ColorBrewer Set3, 12 classes) | All twelve values agree | axismaps/colorbrewer `export/colorbrewer.js` | 2026-12-21 |

## Corrections from the second reading (21 Dec 2026)

No formula, sign, power, equation number, section or example value was wrong. Corrected:

- **Acceleration due to gravity from Earth's mass**: a missing condition. The source says the equation is not valid
  inside Earth (distances smaller than Earth's radius). Added, with a warning in the calculator, and carried to
  gravitational potential energy and energy conservation, which use the same force.
- **Newton's second law for constant mass**: tagged Derived; the source states it as the law itself. Now Law, with the
  link from the momentum form explained.
- **Newton's second law**: "net force" is now "net external force", the source's words.
- **Work-energy theorem**: link to velocity added; the source substitutes it.
- **The two constant-acceleration equations for position**: the source starts from average velocity, which has no entry
  yet; said so. The statement about distance and time now says it holds from rest. The reason for the positive root is
  now the source's.
- **Momentum**: the form for high speeds is in volume 3, section 5.8, not in the section cited; said so.
- **Relativistic kinetic energy**: the source works it out along a line and from rest; added. Its answer in MeV is noted.
- **Conservation of energy under gravity**: its first condition now says what the source says about conservative forces.
- **G** is shown with the final zero CODATA prints. The Moon's g has a note: the source uses 1.62 and, later, 1.67 m/s².

The gaps in the links listed here on 21 December (average velocity, relativistic momentum, potential energy and
conservation of energy) were closed on 22 December, when those entries were added.

## Second batch (22 Dec 2026)

**Second reading.** No formula, sign, factor, equation number or example value was wrong. Corrected: centripetal
acceleration from angular velocity was limited to constant speed, which the source does not require; average power said
"only if" where the source says "if"; the rod's moment of inertia grows fourfold with length only for the same mass; the
places named for two common values and the wording on elastic springs. Left as they are, as judgement calls: conservation of
mechanical energy and of angular momentum are tagged Derived because the source derives them, though it also calls them
laws; the parallel-axis theorem and the solid sphere's moment of inertia are tagged Derived though the source only states
them; the Schwarzschild radius is tagged Definition, and its page says the source gives it without a derivation.

**Second source.** "Agrees" means the book states the same relation between the same quantities, as an equation or in plain
words, or in a form that becomes the entry's by renaming or one line of algebra, with no conflicting condition. Text its
source switches off for this edition does not count. An AI model made the comparison; a second one looked over all 60
agreements, checked that the quoted formulas stand at the lines given, and moved two (constant angular acceleration, which the book leaves
to an analogy) to "in part".

**Slips the first readers noticed in the sources**, none of them copied: volume 1, 9.6 prints 4.64 × 10⁶ m for the Earth-Moon centre of mass
where its numbers give 4.65; 9.2 prints 3.33 × 10¹² N where they give 3.34; 14.5 prints 25.5 m/s where they give 25.4;
6.3 prints tan 31.0° as 0.6009 and then 0.609; 4.4 prints 134.0 cm/s where its inputs give 134.2; volume 3, 5.6 has "+ u" for "+ v" in the
Galilean formula. *Simple Nature*'s summary prints U = −dF/dx for F = −dU/dx.

## Third batch (22 Dec 2026)

**Second reading.** No formula, sign, factor, equation number or example value was wrong. Corrected: where the source
places ω = 2π/T; which of its sections names the natural angular frequency; the largest amplitude of a driven oscillation,
which the source puts exactly at ω₀, though its own formula peaks slightly below; the example for beats, now two close
frequencies (the source's worked example uses 256 and 512 Hz); a note on a power that the source works out with π as 3.14.
Left as they are: the speed of sound in a fluid and in a solid are tagged Derived though the source only states them, and
their pages say so.

**The two sources differ on one meaning.** The quality of an oscillator is Q = ω₀/Δω in both. OpenStax (15.6) takes the
width Δω at half the largest *amplitude*, *Simple Nature* (chapter 3) at half the largest *energy*. OpenStax's other
formula, Q ≈ mω₀/b, agrees only with half the energy: from its equation 15.29 the width at half the amplitude is about
√3 b/m for small damping. The entry uses half the energy and says why. It counts as "in part" above.

**Second source.** Of the 57 entries 23 agree, 17 are there only in part and 17 were not found. A second model read the lines quoted for
all 23 agreements, and moved one (intensity and distance, which the book gives only for light) to "in part".

**Slips noticed in volume 1**, none of them copied: 15.4, the skyscraper example loses a 2π and prints (L/4)² for (L/2)²; the
torsion example prints 4.73 where its numbers give 4.74; 15.4 says θ and sin θ differ by less than 1% below 15° (at 15° it
is about 1.1%); 15.6 gives the quality upside down in a figure caption, and the steady motion as a cosine in equation 15.28
and as a sine in the text; 16.2 puts crests at nπ + π/2 for every n, which includes the troughs; 16.4 says the 1/r fall of a circular wave
also holds for a spherical one, against its own equation 16.12; 16.6 gives antinodes of ±A in a caption where the text has
±2A, and 42.87 Hz where its numbers give 42.86; 17.8 prints a largest displacement of 104.39 μm that should be about 104 nm,
and angles of 30.02° and 56.47° where they give 30.00° and 56.44°.

## Fourth batch (22 Dec 2026)

**Second reading.** Four readers. No formula, sign, factor, equation number or example value was wrong. Two sentences could
mislead and were corrected: squeezing a gas into half the space doubles its pressure only at the same temperature; and
Coulomb's law credited the source with a remark on the surroundings of the charges that it does not make. Also corrected: the
heat of vaporisation of water is about 8 % larger at body temperature than at 100 °C (the source says 10 %, against its own numbers);
thermal expansion of a volume is now tagged Law; what pulls a dielectric into a capacitor; how the source proves the
energy density of a field; which end of a solenoid each angle belongs to; what the minus sign in Faraday's law opposes; the
address of section 12.5; the labels of four common values. Left as it is: the source prints the change of resistivity with
temperature with "≈"; the entry has "=" and its page says so.

**Second source.** Of the 200 entries 108 agree, 41 are there only in part and 51 were not found. The book writes Coulomb's k and k/c²
where these entries have 1/(4πε₀) and μ₀/4π; that counts as renaming. The first reader's list of agreements was looked over by a second
model, which opened the book at the lines of the doubtful ones.

**Slips noticed in volume 2**, none of them copied. Chapter 1: 1.3 has a garbled answer on the pressure of ice; 1.5 gives the
latent heat of melting ice as 333, 334 and 335 kJ/kg, and the heat of vaporisation at body temperature as 2428 and 2430;
1.6 prints 86.400 s for 86,400 s and A_final for A_initial. Chapter 2: 2.1 uses 1.00 × 10⁵ Pa for 1.00 atm; 2.4 has 31.4 for
34.1 g/mol for hydrogen sulphide. Chapter 3: an answer in 3.6 gives γ = 0.713. Chapter 4: 4.5 has Q_h = eW for W/e; 4.6 has the sign of the first
law reversed for the Stirling engine. Electricity: 6.3 prints Rσ₀ for 2πRσ₀; 9.2 says charge density for current density; 10.1 prints
11.90 and 11.88 V, and 10.2 prints 5.10 and 5.11 Ω, for the same thing; 10.3 loses a factor R in the text on batteries in parallel, and has a
wrong sign in a loop equation; 15.4 gives the phase angles of a capacitor and an inductor with the opposite sign to the one 15.3 works with. Magnetism: 11.7 has the mass of an
alpha-particle as 6.64 and 6.65 × 10⁻²⁷ kg, and an energy above the limit it states for that machine; 12.2 and 13.2 give μ₀ in T·m/s;
12.4 says N loops per length for N loops; 13.6 calls 131 V the average, though it is the peak (the average is about 84 V); 16.1 leaves out
1/ε₀ in a sentence on Gauss's law; 16.4 says energy intensity for energy density.

## Fifth batch (22 Dec 2026)

**Second reading.** Three readers. No formula, sign, factor, equation number or example value was wrong, and nothing was found that
could mislead. Small corrections: which lines give the mirror equation; "proper time" is not another name for the space-time interval;
Bohr's rule for angular momentum differs from the later one, not "slightly"; the sign of a stopping potential; Fermi temperatures of
some metals are above 100,000 K; a rounded value in the example for silver; one problem does write a formula for the dose. Left as they are:
four optics entries, the orbital angular momentum and a few others are tagged Derived though the source only states them, and their pages say so.

**How the examples are compared.** An answer is now rounded in the unit the source prints. Before, it was rounded after changing it to SI
units, which could fail a right answer in electronvolts or degrees.

**Where the formula differs from the print, on purpose.** Momentum from a track is written p = eBr; the source's p = 0.3Br holds only in its own
units. In the Friedmann equation the source leaves out c², so p there is the pressure divided by c², and the page says so. The range of an
exchanged particle keeps the source's h, though the source works out its number with ħ; the page says so. The half-life uses ln 2 for 0.693.

**Second source.** Of the 138 entries 56 agree, 37 are there only in part and 45 were not found. The model that made the comparison marked five as
"differs"; the lines were read again and none is a slip here: *Simple Nature* defines the strength of a lens as 1/d_i, not 1/f;
gives the spin of the electron as ħ/2 (its largest component) and not the size of the whole vector; gives (n + ½)hf where this entry is
Planck's earlier nhf; gives the average energy of a gas particle as (3/2)kT where OpenStax uses kT as a rough size; and defines the g factor
in its own way. Two agreements were moved to "in part" (the space-time interval, which it defines with the opposite sign, and the number of electrons in a subshell).

**Slips noticed in volume 3**, none of them copied. Light: 1.5 has 0.3° for 0.6°; 2.2 has a wrong unit of specific heat; 2.4 has |m| > 0 for |m| > 1; equation 2.36
lacks a minus sign; 4.2 uses β with two meanings; 4.4 calls the 656.3 nm line H-beta (it is H-alpha). Relativity: 5.5 prints 26 m/s for 26 m; 5.7 says in words that the
wavelength gets shorter where its equation makes it longer. Quantum physics: 6.6 has 7.124 × 10¹⁶ W/m³ where equation 6.11 gives 7.14 × 10¹⁴;
7.4 prints 1.700 for 3.400 × 10⁻⁶⁸ J; 7.6 has wrong or mislabelled tunnelling probabilities; equation 7.49 lacks L². Atoms: 8.1 has E₀ = −13.6 eV beside
a formula that has the minus sign already, and h for ħ in a table; 8.2 has 10⁻²⁴ for 10⁻²³ J/T; equation 8.31 lacks a minus sign. Solids: 9.4 prints h for ħ in
equation 9.26, and 5.56 for 5.86 × 10²⁸; 9.7 divides by 19 where the logarithm is 16.8. Nuclei: 10.2 mixes the mass of a helium atom with that of bare protons (27.3 MeV; about
28.3 is right); 10.3 has 693 million seconds called years; 10.4 has 0.0005631 for 0.005631 u, and a half-life of uranium-238 that does not fit
its own decay constant. Particles: 11.4 has 0.543 for 0.540; 11.7 prints Boltzmann's constant with the minus sign of the power missing.

## Sixth batch (22 Dec 2026)

**Second reading.** One reader. No formula, sign, factor, equation number or example value was wrong. Corrected: the place of the example on tyre pressure, a
sentence too close to the book's own words, one tag (flow resistance is now Derived; relative position stays a Definition, though the source reads the sum off a drawing, because it rests on no other entry), and the solved cases listed for
Schrödinger's equation. The selection rules are tagged Law because the source quotes them without deriving them.

**Second source.** Of the 46 entries 8 agree, 18 are there only in part and 20 were not found.

**A fault in the calculator, found by a writer and fixed.** When the numbers entered make the unknown drop out (a time of zero in a decay, say), the numeric
search listed thousands of values. It now says that every value fits. A test covers it.

**Slips noticed in the sources**, none of them copied: volume 1, 14.7 misprints Q = (p₂ − p₁)/R in its summary; 10.2 has (5.0 rad/s)² for 5.0 s; volume 3,
the summary of 6.5 gives the speed of a matter wave as that of the particle, against its own equation 6.57.

## Second sources (22 Dec 2026)

**What counts.** The source is written independently of OpenStax and states the same relation: the same formula once symbols are renamed
and units are the same. Also counted, with a note on the page: the relation in words or inside a worked example; a more general
formula of which this is a case; and two steps that combine into it by plain algebra. A source that only mentions the subject does not count.

**How it was done.** AI models searched the sources and gave the place of each match. For
the matches in PDF files a script looked for the quoted equation number on the quoted page. 17 were not found that way and were
looked at one by one: the numbers are on the page as pictures, or belong to another page of the same section. Rendered pages of
Garrett, MIT 5.61, 8.06 and 8.02 were looked at too. The books on LibreTexts were read as the TeX in their pages. No person has checked
the matches.

**What it changed.** No formula was wrong. Three conditions were added or made clearer: the speed of sound in a solid is that of a
thin bar (Garrett, equation 5.8); the angle in the formula for an orbit is measured from the closest point; the optical power 1/f is
for a lens in air (TU Delft, section 3.4.4). Differences between sources that a reader should know:

- Mean free time: OpenStax divides by the rms speed. Dividing by the mean speed gives a time about 9% longer.
- Range and lifetime of an exchange particle: OpenStax's formula has h. Many books have ħ, about six times smaller.
- Single-slit diffraction: OpenStax's phase is half of the one in MIT 8.02.
- Planck's quanta: MIT STS.042J says that historians disagree on whether Planck himself meant them for each oscillator.

**Terms.** Read on 22 December 2026 and recorded with each source in `references.json`. 216 of the second sources' entries come from works with a
non-commercial licence (MIT OpenCourseWare 185, books on LibreTexts and Stull 31). The owner approved this on 22 December 2026. Only
facts, formulas and places are used; no text or picture is copied. The Particle Data Group states CC BY 4.0 for its data; no licence was found on its
review articles.

## Empirical laws (22 Dec 2026)

The word "empirical" and phrases such as "experiments show" were searched for in the OpenStax sections that state the laws and in part of the second sources. A law has the tag
when a source says it about that law: 17 so far, in `empirical.ts` with the source's place. Not tagged, because nothing found in that search says it:
drag, Stokes' law, resistivity and temperature, radioactive decay. Moseley's law is called empirical in MIT 3.091SC, but here it is derived from
Bohr's model, as in OpenStax, so it keeps its own tag. Kirchhoff's rules are not tagged either: OpenStax bases them on the conservation of
charge and energy.

## Dimensions and drawings (22 Dec 2026)

A test works out the dimensions of both sides and of every added part of all 546 equations: they agree in each. That the base dimensions and
the two rules are as described was read in *University Physics* volume 1, section 1.4.

The six first drawings were looked at as stills at phone width, and Play and Pause were tried in headless Chrome. Tests compare the range in
the projectile drawing with v₀² sin 2θ / g and the angles in the refraction drawing with Snell's law. No physics teacher has reviewed them.

**Second batch (23 Dec 2026), 36 drawings for mechanics.** All were looked at as stills and at four moments of their movement. Tests compare
the collisions, the orbits and the race with their formulas. An AI model that had not made them checked every drawing, alt text and caption
against the records. It found no error in the computed movements, and 19 points in 21 drawings: two wrong statements (the pistons of the
hydraulic press were drawn with 16 times the area instead of 4; "easiest to turn about the centre of mass" holds only among parallel axes),
missing conditions, and labels that did not match the records. All were corrected.

**Third batch (23 Dec 2026), 175 drawings: waves 24, optics 27, heat 28, electricity 28, magnetism 35, modern physics 33.** Made by AI models, and
checked by others that had not made them: directions from the cross products, lengths and motion by computing from the code, every
caption and alt text against the records, and measured values against the text of *University Physics*. They raised about 80 points,
and all were corrected. Most were missing conditions and labels. The drawings that were wrong: the light in the interferometer
swapped its two paths; a ring of a sonic boom slid along instead of growing; the near point of a magnifying glass was measured
from the lens; the potential in the loop circuit fell along bare wire; field lines between two coils spread far too little; the
electron cloud of hydrogen was thinnest at the nucleus, where it is densest; the energy of motion fell in a fusion that sets
energy free; and arrows in the salt crystal suggested that the pushes and pulls do not cancel. Values used: specific and latent heats of water (volume 2, sections 1.4 and 1.5), expansion
(1.3), vapour pressure (2.2), and the masses of light nuclei (volume 3, 10.2 and 10.6). Tests compare the
main numbers of each set with their formulas. No person has checked these drawings.

## Engineering, first part (23 Dec 2026)

**Typing and second reading.** 141 entries were typed by AI models from four sources: Lord and others, *Strength of Materials* (its chapter
files), Maurer, *Hydraulics and Water Resources* (its files), DOE-HDBK-1012 and the notes of MIT 16.050 (PDF). Other AI models, which had not
made them, then read all 141 against the sources. They found no wrong formula, example or number. They did find 6 remarks that could mislead
and about 25 small points: missing conditions (far from the loads; one material across a shaft; a confined layer for the Theis equation;
closed ends of a vessel), section names, and two places where the source prints a difference the other way round. All were corrected.

**Second sources.** An entry goes live only when its second source was read in that source's own files: 111 of the 141. "States the same" is
judged as for the other subjects. Looser cases, each with a note on its page: the source has the general formula and ours is a special case
(inclined planes, plates that face each other, critical depth of a rectangular channel); it uses the relation in an example (pump head); it is
computer code (three equations on wells; the series for the well function was compared with the exponential integral and is within 0.7 % up
to u = 1); it says it in words (mass flow rate).

**Slips found in the sources,** none copied: *Aircraft Structural Analysis and Design* prints M in place of σ in its boxed bending formula;
the rivr vignette leaves out the depth in the second form of the specific energy and once calls R the hydraulic depth; the fluids library
names the Haaland factor f_f although its formula gives the Darcy factor; MIT 16.050 names an equation 9.7 that is printed as 9.8.

**Held back, 30.** Second source seen only as a summary made by another model, so not yet relied on: stress concentration, the three gear
equations, safety factor, buckling load with an effective length, cantilever with an even load, greatest in-plane shear stress, absolute
greatest shear stress, the three stresses in pressure vessels, least specific energy, depth after a hydraulic jump, compressor efficiency,
Brayton efficiency, Breguet range. No source, or only part of the equation: bearing stress, bars in series, required section modulus, force and
centre of pressure on a plane surface, power of a pump at another speed, energy lost in a hydraulic jump, system curve, conduction
through a sphere, Reynolds analogy, Brayton net work. The sources differ: net positive suction head (MIT 16.512 calls the pressure NPSP and keeps NPSH for the head), overall
propulsion efficiency (Weber divides by the heat added to the air, not by the energy of the fuel).

**Empirical laws.** Seven more, each where a source says so: Hooke's law for stress and for shear, Fourier's, Darcy's and Manning's equations,
and the Haaland and Swamee-Jain formulas, so 24.

**Drawings, 62** (29 on structures, 33 on flow, heat and engines; 17 of them moving), on 102 of the 111 equations. Made by AI models and checked by others that
had not made them, who worked every one out again from its code. They found one wrong sentence (the end of a fin was called nearly as cool as the
fluid when it keeps 27 % of the difference) and 17 missing conditions or poor labels. All were corrected. Tests compare the main numbers with
the formulas. No person has checked these entries or drawings.

**Terms.** Read before use. All new sources state an open licence: Creative Commons (some non-commercial, which the owner allows for teaching
material), the MIT licence for software, or, for the rivr package, the GPL. Only facts, formulas and places are used; no text, code or picture is copied.

## Advanced mechanics (23 Dec 2026)

**Typing and second reading.** 79 entries were typed by AI models from the files of Cline's *Variational Principles in Classical Mechanics* (web
edition, version 81ff9e4), and every formula was worked out again. Other AI models, which had not made them, read them against the
source and worked the formulas out once more. They found no wrong formula and about 20 small points: a missing condition (Hamilton's principle in this form needs
every force to be in the potential energy), the route of a derivation, and places. All were corrected or answered.

**Second sources.** 75 entries go live. Their second sources, each read in its own files: Tatum's *Classical Mechanics*, Hjorth-Jensen's
course PHY321 and Pratt's notes in the same place, Seri's *Hamiltonian Mechanics*, MIT 8.01, Garrett, and *University Physics*. Looser cases, each with a
note on its page: the second source has only a special case (Lagrange's equation with a condition, for ordinary positions; the energy
theorem and the rate of change with a Poisson bracket, when time does not appear; rotating frames without a moving origin; the
circular orbit for one kind of pull); it writes other units (Gaussian) for a charge in a magnetic field; it solves for another symbol (Rutherford); it gives the
same ratio for the power of a sound wave (differential cross section).

**Held back, 4:** the Lagrangian density and the field equation of a rod (no second source), Liouville's theorem (Seri states it for volumes only), and
effective gravity at a latitude (Hjorth-Jensen gives only the potential, and a vector form with a wrong sign).

**Slips found in the sources,** none copied. Cline: the energy of a circular orbit lacks its ½ (section 11.8); a minus is missing or a sign swapped in 11.66,
11.67, 11.125, 11.128, 11.149, 12.82, 12.86, 6.12 and 15.55; the greatest deflection of a plumb line is about 0.1°, not 0.0088° (12.10); the energy of the
spin of a top lacks a ½ (13.20, 13.23). Hjorth-Jensen: a mass is missing in an accelerating frame, and the sign in g_eff. Tatum: one difference is
printed as I₂ − I₂ (4.5.6). These were found by AI models and not reported to the authors.

**Drawings, 37** (22 on orbits, scattering, frames and rigid bodies, 15 on Lagrangian and Hamiltonian mechanics; 30 of them moving). Made by AI models and
checked by others that had not made them, who worked every one out again from its code. One was wrong: five particles that should come in side by side did not. Ten
more points on captions and labels. All were corrected. Tests compare the main numbers with the formulas. No person has checked these entries or drawings.

**Prose.** Letters such as E_cm were shown with an underscore in the text of about 200 entries. They now have a small lowered part, as in the formulas.

**Terms.** Cline and Seri: CC BY-NC-SA 4.0. Hjorth-Jensen's course files: CC0. Read before use. No text, code or picture is copied.

## Physical chemistry (23 Dec 2026)

**Typing and second reading.** 129 entries were typed by AI models from the files of OpenStax *Chemistry 2e* (78b742a) and Wexler's lecture notes for Chem
4020/5020 (2f02334), a few from Peverati and Rizzello. Other AI models, which had not made them, read them against the sources and worked every formula and
example out again. They found no wrong formula or number, and about 50 smaller points: conditions to add (Henry's law only for a dilute solution; the
Clausius-Clapeyron equation not near the critical point; the phase rule for substances that do not react), places, notes on the second sources, and two values with
the same label. All were corrected.

**Second sources.** 125 entries go live. Their second sources, each read in its own files: Peverati's *Live Textbook of Physical Chemistry 1* (43 entries), Rizzello's
*Cours de chimie générale* in French (26), Koizumi and Koizumi (19), Wexler (10), Schneider's course CHE 30324 at Notre Dame (8), Tatum (9), and MIT, DOE,
OpenStax, Pagano and Keren (10). Looser cases, each with a note on its page: the second source gives only words and a worked number (per cent by mass,
per cent ionization, weak acid, charge and mass in electrolysis); the proportion but not the ratio (Graham's law); another form of the same constant (Henry's
law, the two constants for boiling and freezing); the two parts but not the whole (greatest electrical work, share of two levels); the density of atoms, not of a
crystal cell. The osmotic pressure in this form stands only in the newer edition of Peverati, which was revised with an AI helper; its earlier edition has the
form with the molality, and Koizumi derives it up to the last step.

**Held back, 4:** parts per million and the Born-Haber cycle (no second source), the heat capacity of a two-level system (only in notes that seem to be made by an
AI model, which were not accepted), and the change in entropy from the number of microstates (only a middle step in that newer edition).

**Standard values.** Sources often write ln K or rate = k[A]^m with bare numbers. Here each concentration is divided by 1 mol/L and each pressure by 1 bar,
so that the units agree. The entries say so.

**Slips found in the sources,** none copied. OpenStax: the enthalpy of liquid water printed as −286.83 instead of −285.83 kJ/mol (16.4), "~1.2 mol/L" where the
calculation has 1.2 × 10⁻³ (11.3), 50³ as 1.2 × 10⁵ (13.2), and the activation energy of hydrogen iodide given as 180 where its numbers give about 186 kJ/mol (12.5).
Tatum: a slope without its factor 10³ (heat, chapter 14), and the compression factor upside down (6.2). Peverati's earlier edition: K at 500 K in a problem of chapter 10. Koizumi: the
boiling point constant upside down in its last line, and a missing square for hydrogen iodide. These were found by AI models and not reported to the authors.

**Empirical laws.** Two more: the Arrhenius equation and Graham's law, so 26.

**Drawings, 49** (16 on reactions, 20 on solutions and phases, 13 on energy levels; 16 of them moving), on 89 of the 125 equations. Made by AI models and checked by others
that had not made them, who worked every one out again from its code. Two were wrong: the counted molecules of nitrogen dioxide gave K = 64 beside a label of
47, and a caption called tubes "much too wide" that are to scale. About 20 more points on captions and labels. All were corrected. Tests compare the main numbers with
the formulas. No person has checked these entries or drawings.

**Terms.** Read before use. OpenStax, Peverati, Rizzello: CC BY-NC-SA 4.0. Koizumi: CC BY-NC 4.0. Wexler: MIT licence. Schneider: GPL 3.0. Pagano: Apache 2.0. Keren: CC BY-SA 4.0. No
text, code or picture is copied.

## Physics of living things (23 Dec 2026)

**Typing and second reading.** 144 entries were typed by AI models from OpenStax *College Physics 2e* and *Anatomy and Physiology 2e* (files of the books on GitHub),
Messina's *BiophysicsBioImaging*, Barlow's *Part One*, O'Reilly's *Computational Cognitive Neuroscience* (chapter 2), the Neuromatch course, Duarte's notebooks (their state of 2022,
91e8bed; the later ones look edited by an AI model and were not used), Larson's MRI course and a few others. Other AI models, which had not made them, read the 125 that go
live against the sources and worked every formula and example out again. They found no wrong formula or number, and about 45 smaller points. The main ones: the formula for the
detail of a microscope needs the wavelength inside the oil or water; the signals of MRI are set equal to the magnetisation, where the source writes "proportional to", which
now stands among the conditions; the spin echo and the gradient echo need a first pulse of 90°; an air sac of the lungs has one surface, not two as a soap bubble; "normal" lung
volumes now say that the source does not say for whom. All were corrected.

**Equation numbers of *College Physics*.** The book's files have no numbers, and counting them went wrong, as the web pages do not number the equations in the section summaries.
The numbers of 17 entries and four second sources were set again from the web pages, read through a tool that summarises them; the order of the equations there agrees with the files.

**Second sources.** 125 entries, 51 sources, each read in its own files: Part One (7), Messina (9), OpenStax (18), chiarella's medical physics (5), manning's course on nerve cells (5),
and others. About a third of the second sources are program code or notebooks of open scientific software and courses (BioGears, Pulse, OpenSim, Brian 2, BART, Pulseq and others): the formula stands in
the code or its comments. Looser cases, each with a note on its page: tension in a hollow sphere (the source gives the stress), the pull of the biceps (without the weight of
the forearm), a jump and a landing, both models of a swinging leg (a full swing), the power of accommodation (whole eye), the distance for visual acuity, both microscope
formulas, the polarisation of spins, the scan time of MRI, filtering in a capillary, light taken in by a chain of atoms.

**Held back, 19** (no second source that states the relation was found): helium dilution, venous return, oxygen delivery, the Fick principle, dead space (Bohr), shunt fraction, efficiency of the body,
power of the heart, time constant of the lungs, threshold conductance, speed of a signal in a nerve fibre, forces at the elbow and in the back, standing sway (3), the middle ear, dose from an activity,
velocity from Doppler ultrasound.

**Units.** mmHg (133.322 Pa), cmH2O (98.0665 Pa), the calorie (4.184 J) and the siemens were added, and checked with the worked examples: all 41 match.

**Slips found in the sources,** none copied. *College Physics 2e*: an air sac treated as a soap bubble with two surfaces (11.8). Messina: the resistance of a fibre with myelin printed as 1.3 × 10⁷ instead of
10⁹ Ω (Topic 11), and the denominator of equation 8.4 printed with V_out. Part One: a stray thickness T in Laplace's law for the lungs, and 149 mmHg where the numbers give 149.7. O'Reilly: a factor −1/A
dropped in one step of the appendix. Larson: a 1 where e^(−t/T₁) belongs in the matrix form of relaxation. Found by AI models and not reported to the authors.

**Empirical laws.** Two more: the force of a muscle against its length, and Hill's force and velocity, so 28.

**Drawings, 83** (25 on the body, 27 on nerves, cells and muscles, 31 on the senses and imaging; 26 of them moving), on 115 of the 125 equations. Made by AI models and checked by others that had not made
them. Four real errors: the two activities of tracers were labelled twice too large; a caption on enzymes said "less and less" for equal steps; a caption said the ground takes up the energy of a landing; a
reason given for the quick step of a real leg was not true. About 20 more points on conditions, labels and long captions. All were corrected. Tests compare the main numbers with the formulas.

**Printing.** Names of several letters now have a thin space between them, so that HR SV does not read as one word (3 older pages changed: Moseley's law, dose equivalent, Colebrook's equation), and T₂* prints with its star.

**Not medical advice.** The methods page says so. No doctor, biologist or other person has checked these entries or drawings.

**Terms.** Read before use. OpenStax, Part One, Bois: CC BY-NC-SA 4.0. Messina: CC0. O'Reilly, Neuromatch, Duarte: CC BY 4.0. Larson, qMRLab and most software: MIT, BSD or Apache 2.0; some GPL, AGPL or CeCILL. No
text, code or picture is copied.

## Stars, space and plasmas (23 Dec 2026)

**Typing and second reading.** 180 entries were typed by AI models from Weber's *Orbital Mechanics & Astrodynamics* (its state of July 2024, 8d7bb83; later versions were edited with
AI agents and were not used), OpenStax *Astronomy 2e* (files of the book on GitHub), three sets of notes by E. Brown, Krumholz's *Notes on Star Formation*, the Particle Data Group's
review and the documentation of PlasmaPy. Other AI models, which had not made them, read all of them against the sources and worked the formulas and examples out again.

**One wrong formula, a mistake in the source.** PlasmaPy's `ion_sound_speed` (version 2024.10.0) divides the pressure of the electrons and of the ions by 1 + k²λ_D². Worked out by hand
from the motion of the ions and Poisson's equation, only the part of the electrons is divided by it. Both agree for long waves, which is the form that a second source gives, so the
entry now holds for long waves only and says why. Found by an AI model, checked by hand here, and not reported to PlasmaPy.

**Other corrections, about 40.** The main ones: a pure tilt of an orbit needs a burn where the spacecraft moves neither towards nor away from the planet; the tide-raising lift is tiny, and the
sideways part of the tidal force moves the water; the temperature behind a shock takes the mass per particle as unchanged; the virial theorem needs slow particles; the colour index uses
fluxes compared with Vega; the Toomre mass is about twenty million solar masses near the Sun, not ten (this entry is held back).

**Gaussian units.** Brown's graduate notes and Krumholz use them for electric and magnetic formulas. The entries are in SI, from a source that prints SI, and the note of the second source says so.

**Second sources.** 175 entries, 57 sources, each read in its own files: Quarles's *Modern Astrophysics* (25), Krumholz (23), hapsira (21), MIT 8.01 (9), Brown's graduate notes (9), the *Magnetic Fusion Energy
Formulary* (8), Astropy (8), and others. More than half of the sources are program code or its documentation. The 72 that were found last were checked once more by another AI model:
every equation holds; 11 notes or places and 7 author names, titles or licences were corrected. Looser cases, each with a note on its page: the Jeans mass (a cube of a full Jeans length), the
collision frequency, the critical density of a line (with an extra chance of escape), the escape time of light, the speed of a star from its planet, the relativistic Fermi energy (the last step
is not printed), the surface temperature of a planet, the temperature behind a strong shock (single atoms only), the Toomre parameter.

**Programs with recent AI help.** The current versions of galpy, EXOFASTv2 and some others carry commits by AI agents. The cited lines look long-standing, but their dates could not be checked in the copies used. For
ExoJAX and pyRFU, versions from 2021 and 2023, before such commits, are cited.

**Held back, 5** (no second source with open terms that states the relation was found): stability of the triangular Lagrange points, Bohm diffusion, accretion rate c_s³/G, level populations in a thin gas, the Toomre mass.

**Units.** Solar mass (from GM☉ and the CODATA value of G), solar radius and solar luminosity (nominal values, IAU 2015 Resolution B3), arcsecond, arcminute and gauss were added; all 39 worked examples match.

**Slips found in the sources,** none copied. Weber: the height of a geostationary orbit as 35,768 km where his numbers give 35,786; μ/h³ for μ²/h³ in the time on an ellipse; the equation for the
points on the line called cubic. Brown: 3/(32π) for 3π/32 in the free-fall time; Ω = GM/a³ for Ω². Krumholz: a missing √2 in the Toomre parameter in chapter 10. PlasmaPy: the text of `plasma_frequency` lacks the
square on the charge. Particle Data Group: λ_p = c/ω_p with a number, 33 µm, that belongs to 2πc/ω_p. Quarles: a stray ρ in the radius of a white dwarf.

**Empirical laws.** Two more: the mass-luminosity relation and the power law for the masses of new stars, so 30.

**Drawings, 97** (32 on spaceflight and planets, 27 on starlight and stars, 38 on gas clouds, galaxies and plasmas; 35 of them moving), on 150 of the 175 equations. Made by AI models and checked by others that had not
made them. Two errors: the angle of flight on an orbit was marked for a quarter of the time only; "more than 46 per cent" should have been "almost". About 20 more points on conditions, labels and values. All were
corrected. The curve of white dwarf sizes is our own numerical solution of Chandrasekhar's equation; two independent solutions agree to 0.1 per cent. Tests compare the main numbers with the formulas.

**Not checked.** No astronomer, plasma physicist or other person has checked these entries or drawings.

**Terms.** Read before use. OpenStax, Brown, Zingale: CC BY-NC-SA 4.0. Weber: CC BY-SA 4.0. Krumholz: CC0. Quarles, Rose: CC BY 4.0. Software: MIT, BSD, Apache 2.0, GPL or LGPL. Merino's notes name CC BY-SA in words and
CC BY-NC-SA in the link; the stricter one is taken. Particle Data Group: CC BY 4.0, as its 2024 edition says; the articles of the 2026 edition print no statement of their own. No text, code or picture is copied.

## General relativity (23 Dec 2026)

**Typing and second reading.** 72 entries were typed by an AI model from Rubilar's *Relatividad General* (Universidad de Concepción, in Spanish), Gourgoulhon's *Lectures on Black Hole Theory* (Observatoire de
Paris), Quarles's *Cosmology*, Tissino's notes, a paper on the program LEGWORK, Blanton's notes on lenses and one function of PyCBC. Two other AI models, which had not made them, read the 70 that are live
against the sources and worked the formulas and examples out again. No wrong formula or example value was found; about 30 points of wording, missing conditions and places in sources were corrected.

**Units.** Many of the sources set c = G = 1. Both were put back here by hand, and each such page says so. Checked by dimensions and by numbers in SI.

**Second sources.** 70 entries, 17 sources, each read in its own files. The largest shares: Tissino's five sets of notes (26 together), Rubilar (9), the LEGWORK paper (6), Quarles (5), Brodskiy (4), PyCBC (4). Tissino's and Brodskiy's
are notes that a student took in lectures. They have slips, so each formula was worked out again before it was counted. Looser cases, each with a note on its page: the distance between two radii (only the metric
is printed), the radar delay (without a term of about 8 per cent), the drag on a gyroscope (without the average over a round), the time to fall from rest (Newton's theory of a collapsing cloud, where the formula is
the same), the area of a horizon (without the number in front), the lifetime of a black hole (a square is missing in print), the strain from the chirp mass (averaged over directions).

**Held back, 2** (no second source with open terms was found): the entropy of a black hole and the acceleration felt at rest near a mass. A set of notes that has the entropy states no licence and was not used.

**Slips found in the sources,** none copied. Rubilar: a missing e² in the power at each multiple of the orbital frequency; δL/L ≃ h in a box after deriving h/2. Quarles: z ≃ 2GM/(rc²) for GM/(rc²); a missing square in the lifetime of a
black hole. Tissino: 1 − cos²θ for 1 + cos²θ in the strain; a cube root of the time where its square belongs; J printed twice in the drag on a gyroscope. Rubilar's value for the drag on Gravity Probe B, 0.049 seconds of arc a year, differs
from the published 0.039; he says that he cannot explain it. Our page gives a likely reason (the Earth is not an even ball) and says that it is ours.

**Empirical laws.** None more: these all follow from the theory.

**Drawings, 38** (17 moving), on 68 of the 70 equations. Made by an AI model and checked by another that had not made them. One wrong number: the fusion of hydrogen gives 0.7 per cent of the rest energy, not 0.8. Ten more points on
conditions, labels and scales; all were corrected. Orbits, light paths, falls and the pressure in a star are computed from the entries' own equations. Tests compare the main numbers with the formulas. A few everyday values in captions
are standard ones that were not looked up in a source: the radius of a white dwarf (5600 km) and of a neutron star (12 km), the distance of Venus, and the usual strength of a wave (10⁻²¹).

**Programs with recent AI help.** PyCBC now carries instructions for AI agents. Version 2.3.0 of October 2023 is cited instead; its formulas are the same.

**Not checked.** No specialist in relativity or other person has checked these entries or drawings. The history of the other programs was not read, only their current files.

**Terms.** Read before use. Gourgoulhon: CC BY-NC-SA 4.0. Rubilar, PyCBC: GPL-3.0. Quarles: CC BY 4.0. Tissino: Apache 2.0. Blanton: BSD-3-Clause. LEGWORK, KerrGeodesics, COSMIC, PeTar, ULYSSES, EinsteinPy, Brodskiy, Ruf and Rottler: MIT. SWIFT: LGPL-3.0.
No text, code or picture is copied.

**Pages.** All 70 new pages and the quantity pages, among 200 looked at by a script at 390 and 1280 px in headless Chromium: no error, nothing wider than the screen, 47 of 47 examples load and match. The build
found three faults that the tests had missed, now mended, with tests for them: a star beside a power, as in a⋆², and two entries without a list of other names.

## Electromagnetism, optics, quantum physics and solids, second part (23 Dec 2026)

**Typing and second reading.** 165 entries were typed by three AI models from Ellingson's *Electromagnetics* 1 and 2 (Virginia Tech), Jonsson's lectures, Lippitz's notes on optics, molecules and solids (Bayreuth, in
German), TU Delft's *BSc Optics*, MIT 8.06, 5.61 and 8.04, and notes by Seago, Tatum, Pagano, Zheltonozhskii and Tissino. Three other AI models, which had not made them, read all of them against the sources and worked the formulas and
examples out again. No wrong formula or example value was found. One common value was wrong, copied from a misprint: the coherence time of white light is 3 × 10⁻¹⁵ s, not 3 × 10⁻¹⁴ s as TU Delft's Table 5.1 prints it (its own coherence
length in the same row, 900 nm, shows it). About 45 points of wording, conditions, kinds and places in sources were corrected.

**Changed because of the second source.** Curie's law is now χ = C/T, which both sources state. The value of C from the atoms' moments stands in the text as what one source gives.

**Units.** Seago's, Zheltonozhskii's and MIT's formulas for atoms are in Gaussian units, as is the Larmor formula. They were changed to SI by hand, and the pages say so. The rounded 60 Ω and 120 Ω of cable formulas are written with μ₀ and ε₀.

**Signs.** The page on p-polarised light counts the reflected field as Seago does; the page on light straight on counts it as TU Delft does. The signs are opposite at that angle, and both pages say so.

**Second sources.** 160 entries, 37 sources, each read in its own files. The largest shares: Seago's six sets of notes (68 together), GeoSci (7), Wilson's course on cables (7), the program tmm (7), Lippitz (7), pypolar (6). Seago's notes were taken
by a student in lectures; they have slips, so each formula was worked out again before it was counted. Looser cases, each with a note on its page: the shorted stub (from the general formula), the half-wave dipole (straight ahead only), the
cut-off of two plates (from that of a pipe), the loss tangent (only the ratio, without the name), the visibility of two beams and the coefficient of finesse (after some algebra), the evanescent wave, the resistance steps of the
quantum Hall effect (the first step only).

**Held back, 5:** power given to a load, radiation resistance of a short dipole and directivity (no second source with open terms was found), and the phase and group velocity in a waveguide (the programs named give only a step towards them).

**Slips found in the sources,** none copied. Ellingson 1: a sign in the wave on a lossy line; "open" for "short". Ellingson 2: two names swapped in radiation efficiency; ">" for "<" in the condition for a wave to pass, and a wrong
statement on how its speed changes; k_z for k_x; 98.5 for 98.6 µW. GeoSci: exponent of the skin depth, a missing 2π. Jonsson: a stray λω. Seago: 1/r³ for 1/r; a missing square on Zα; the power 3/2 for 3/4 of the masses; 2π in the magnetic moment. TU
Delft: equations 1.146, 5.76, 5.93, 7.22. Lippitz: the sign of a mirror's radius, S₁² + S₂² + S₃² = 1, a factor ½ in the voltage of a junction, a mass ratio upside down, R_K = e²/h. MIT 5.61: ℓ + ½ printed beside the
fraction for the average of 1/r². Beddard and the program optcom: a condition and a square.

**Empirical laws.** One more, 31 in all: the Sellmeier equation.

**Drawings, 80** (32 moving), on 138 of the 160 equations, and on two older ones. Made by three AI models and checked by two others that had not made them. One false sentence (how the new waist behind a lens moves), four missing conditions (the
direction one looks in for a polarisation ellipse, the shape of the band, the Lamb shift, the range of the Curie-Weiss law), eight points on labels and wording; all were corrected. Tests compare the main numbers with the
formulas. The directivity of a half-wave wire, about 1.64, is not printed in the source; it agrees with the area of 0.131 λ² that Ellingson gives. The size of the Lamb shift is not given, only that it is small.

**Not checked.** No engineer, optician, solid-state physicist or other person has checked these entries or drawings. The history of the programs was not read, only the files at the versions named.

**Terms.** Read before use. Ellingson, Lippitz, Zheltonozhskii: CC BY-SA 4.0. GeoSci, Sharma, Raja and Barron: CC BY 4.0. Wilson: CC BY 1.0. Flint: CC BY 3.0. TU Delft: CC BY 4.0. MIT, PySDR, Beddard: CC BY-NC-SA 4.0. Raymond: CC BY-NC-SA 3.0. Particle Data Group: CC BY 4.0, as its 2024 edition says. Tatum: CC BY-NC 4.0. Jonsson, Seago, Kirian, pycraf:
GPL-3.0. Qucs: GPL-2.0 or later. Tissino, Kolatan, optcom: Apache 2.0. scikit-rf, QuTiP, SciPy: BSD-3-Clause. tmm, ofiber, pypolar, laserbeamsize, prysm: MIT. No text, code or picture is copied.

**Pages.** All 160 new pages and the quantity pages, among 278 looked at by a script at 390 and 1280 px in headless Chromium: no error, nothing wider than the screen, 59 of 59 examples load and match. The names of people in the
names of quantities now keep their capital letter ("Curie constant").

## Statistical physics, the flow of fluids and gases, and entries that had been held (23 Dec 2026)

**Typing and second reading.** 110 new entries were typed by AI models from Hjorth-Jensen's *Computational Physics* (Oslo), Seago's notes, MacMillan's *Introduction to Fluid Dynamics*, Tilton's *Incompressible Fluid Mechanics*, Niemeyer's
notes on gas dynamics, Klymak's *Introduction to Physical Oceanography*, Hetland's notes on coasts, and others. Other AI models, which had not made them, read all of them against the sources, worked the formulas and examples out again, and read the second
sources of the 29 entries that had been held. No wrong formula was found. Four notes or meanings would have misled (the buoyancy frequency in air, the way a current turns round a hump of water, Kelvin's theorem, the
heat flow through a sphere) and about 25 points of wording, conditions and places in sources were corrected.

**Entries that had been held.** 29 of 69 now have a second source that was read in its own files: 23 on engineering, 3 on mechanics, 2 on chemistry, 1 on living things. All had been read against their first source twice, the Fick principle on this day. Suction head and overall propulsion efficiency are worded to say how the second
source defines them. A source for the force at the elbow was set aside: it has only numbers, leaves out the weight of the forearm, and its history gave no confidence.

**Still held, 40.** Engineering 7: stress concentration, safety factor, cantilever with an even load, axial stress in a cylinder, required section modulus, system curve, Brayton net work. Mechanics: effective gravity at a latitude. Chemistry: parts
per million, the Born-Haber cycle. Living things 18 (those listed above without the Fick principle), astronomy 5, relativity 2. Electromagnetism 5, not searched for again.

**Second sources that match only in part**, each with a note on its page: spin susceptibility of a metal (stops one step earlier), Bond number, temperature behind a shock, speed of a geostrophic current, buoyancy frequency (the form for air), bars in series,
centre of pressure (upright surface only), conduction through a sphere, the three gear equations, the Fick principle (for a tracer in the brain), Lagrangian density, bearing stress. About a third of the second sources are program code or its documentation.

**Slips found in the sources,** none copied. Hjorth-Jensen: D = l²/Δt (put right later in the same chapter), v₀²/ξ for v₀²/ξ², the density of states without the power 3/2 and with h for ħ. Seago: v₀/γ² for v₀²/γ², k_B missing in a critical temperature, π² for
π⁵ in a heat capacity. Bedaque: ħ for h in the thermal wavelength, a missing 2π. Beddard: a stray factor 2. Pagano: 2.264 for 2.269. Niemeyer: a stray square, cos μ for cot μ. Tilton: ω = Ω for 2Ω. MacMillan: a missing minus in 4.35, a sign in 4.2.1, and Kelvin's
theorem said to hold in a viscous fluid. Klymak: β at 30° is 2.0 × 10⁻¹¹, not 2.3 × 10⁻¹¹; the speed of deep-water waves said to depend on the depth. Hetland: (u_z)² printed as (u_zz)², the Ekman depth upside down. Tschanz: m for Γ. Ebtehaj: the sign of the
energy lost. Schneider: a missing N k_B.

**Empirical laws.** Two more, 33 in all: the virial expansion and Fick's law of diffusion.

**Drawings, 54** (32 moving), on 93 of the 139 equations. Made by two AI models and checked by others that had not made them. Corrected: jump rates nine times too large for the picture (1 and 3 a second for 1/9 and 1/3), eddies in a hydraulic jump that turned
the wrong way, a kink where two laws for the speed near a wall meet, and 14 smaller points on labels and wording. The samples of a magnet and the random walks are computed with fixed random numbers, and those shown were chosen to be typical. The oxygen numbers in
the drawing of the Fick principle (20 and 15 mL in 100 mL of blood, 250 mL a minute) are usual resting values, not taken from a source on file; its caption calls them ordinary. Tests compare the main numbers with the formulas.

**Not checked.** No engineer, oceanographer, statistical physicist or other person has checked these entries or drawings.

**Terms.** Read before use. MacMillan, Martin: CC BY-SA 4.0. Klymak, Niemeyer, van Woudenberg, Ruijgrok, AeroPython's text: CC BY 4.0. Hirasaki: CC BY 3.0. Tilton: CC BY-NC-SA 4.0. Häfner: CC BY-NC-SA 3.0. Hetland: CC BY-NC 3.0. Hjorth-Jensen, NOAA's wave_utils: CC0 1.0.
NIST's Fire Dynamics Simulator: free to use if its notice is kept. The rest: MIT, BSD, GPL or LGPL. No text, code or picture is copied.

**Pages.** All 139 new pages and the new quantity pages, among 312 looked at by a script at 390 and 1280 px in headless Chromium: no error, nothing wider than the screen, 62 of 62 examples load and match.

## The last gaps: reactors, chaos, vibration and control (23 Dec 2026)

**Typing and second reading.** 137 new entries were typed by three AI models from Elter, Branger and Preston's course on reactor physics (Uppsala, in Swedish), MIT 22.101, the DOE handbook on nuclear physics, Loiseau's *Nonlinear Physics*, Stewart's *Introduction to
Physical Oceanography*, Downey and Micheli's *Vibration Mechanics*, Morărescu's Cambridge notes, Ankarali's *Feedback Systems* and others. Three other AI models, which had not made them, read all of them and 8 restored entries against both sources and worked the
formulas and examples out again. No wrong formula was found. Seven conditions or notes would have misled, and about 45 smaller points were made; all were corrected.

**Entries that had been held.** 8 more now have a second source: safety factor, stress concentration, required section modulus, axial stress in a cylinder, power given to a load, directivity, and the phase and group velocity in a waveguide. A test in AeroSandbox for the
cantilever with an even load was set aside, because it looks written by an AI model. **Still held, 34:** engineering 3 (cantilever with an even load, system curve, Brayton net work), mechanics 1, chemistry 2, living things 18, astronomy 5, relativity 2, electromagnetism 1
(radiation resistance of a short dipole), and 2 of this batch (stiffness across the fibres of a composite, Friis' formula for noise).

**Second sources that match only in part**, each with a note on its page: secular equilibrium and inertial period (in words), Yukawa potential (without its strength), threshold energy of a reaction, pair production, Mandelstam variables (equal masses), fuel burn-up, tuned
absorber (a special case, with a misprint), Weibull, Archard's law, stress concentration, added mass of a sphere (the coefficient), the Korteweg-de Vries pair (program code), power given to a load, thermal wind (the other direction), Duffing.

**Slips found in the sources,** none copied. Elter: a sign in (k∞ − 1)/L² and in one exp(−t/T), "84.4 cm" for cm⁻¹. Slaybaugh: ω₂ without its minus, ρ₀Λ for ρ₀λ. Li: ρ₀Λ for ρ₀λ, γ for λ in the xenon equation. Englebert: the Klein-Nishina formula lacks a square. Baldini:
1/π for π in the oscillation length. Seago: ħ for ħ², 109.9 for 109.8, "6m² + 2m² = 4m²". Tissino: the radiation length in g/m², an equation of the running coupling. MIT 22.101, lecture 19: "α → 1" should be 0. DOE: ξ of water as 0.948 and 0.927. Loiseau: decay said to
need f′ > 0, a sign in |z|²z, the van der Pol frequency. Beddard: 4.669301 for the Feigenbaum number. Cline: c for v. Hetland: the Ekman depth upside down. Klymak: indices in the Sverdrup balance, a sign in the thermal wind. Downey: 0.0879 for 0.0878. Morărescu: ζ = 0
called critically damped. Vaughan: k₁/m₂ for k₁/m₁. Jobling: a wrong form of the steady error. Cheung: the Hall-Petch law without its root. Sharma: a step of 3.9 × 10⁻⁷. vibration_toolbox: r for r². OpenHertz: R/2 for crossed cylinders. pyroomacoustics 0.7.3: the sign
of the air term. NEML: the stress called a time. Leoni: 87 for 86 in k_B/e.

**Empirical laws.** Four more, 37 in all: the semi-empirical mass formula, the short formula for the radiation length, Hollomon's equation, the Larson-Miller parameter.

**Drawings, 67** (31 moving). Made by three AI models and checked by three others that had not made them. No picture showed wrong physics; the dashed line beside the Lorenz curves, three labels and the wording of about 45 captions and descriptions were corrected. These values in
drawings are not in a source on file: Δm² = 0.0025 eV² for the neutrino, the densities of lead (11.35 g/cm³) and iron (7.87 g/cm³), 2.65 million barns for xenon-135 (the source says 2 to 3 million), the exponent 0.906 of the Lorenz equations, and the drift of eddies at
0.86 of the stream. The numbers of the six factors are an example. The proton's range is drawn with a round value for the mean energy of excitation and comes out about 4 % short. Tests compare the main numbers with the formulas.

**Not checked.** No reactor physicist, control engineer, oceanographer or other person has checked these entries or drawings. The entries on reactors are for learning and must not be used to design or run anything.

**Terms.** Read before use; each is in `references.json`. All are open: CC0, CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA, MIT, BSD, ISC, Apache, GPL, LGPL, or US government releases. Sources without a licence, with other restrictions, or with signs of AI-written text or code were set
aside. No text, code or picture is copied.

**Pages.** All 145 new pages and the new quantity pages, among 369 looked at by a script at 390 and 1280 px in headless Chromium: no error, nothing wider than the screen, 66 of 66 examples load and match.

## Map on short windows (23 Dec 2026)

**Fault.** Earlier page checks set the width of the window but not a laptop's height. With the browser's own bars taken off, a MacBook window is about 600 to 800 px high. At 1440 x 700 the map ran from 437 to 962 px,
and the bar with "Details" from 885 to 951 px, below the window; the wheel over the map zoomed instead of scrolling to it. Seen in the Atlas and "From the key equations"; "From one equation" could leave "Details" below the window too.

**Check after the fix.** A script chose an entry in the four views in headless Chromium at 1440 x 700, 1280 x 600, 1512 x 800, 1024 x 560, 390 x 664 and 844 x 390 px, with the page part-scrolled and with the window filled; and turned the wheel
from the top of the page. Not checked: Safari, Firefox, a real trackpad.

## Tables of measured values and shapes (24 Dec 2026)

**How the values were read.** By `pipeline/build_tables.py` from the source files of OpenStax *University Physics* (three volumes), *College Physics 2e*, *Chemistry 2e* and *Astronomy 2e*, *Strength of Materials* (Virginia Tech), the EPANET 2.2
manual and the program hapsira, each at a fixed commit. No number was typed, except from the three scanned reports below.

**Second reading.** Two AI readers (Claude Sonnet), who were told not to open the program, wrote their own and compared all sheets, about 3,000 values and the empty cells: no number, unit, row or column differed. They corrected the condition of
steam's specific heat, the reasons given for cadmium, bone and plutonium-239, the symbol of thallium, six charges in the names of half-reactions, the citation of hapsira, and asked for notes on what was left out. They also re-derived the shapes: no fault.

**Compared with a second book.** *University Physics* and *College Physics 2e* share 16 of the tables used here (the five taken from the second book itself are not counted). Nearly all values agree. In *University Physics*, Young's modulus of silk, spider thread and polystyrene is ten times too high; marble's thermal expansion
is almost three times smaller than in the other book (noted, not decided). Dielectric strength and constant differ for polystyrene, neoprene, Teflon and strontium titanate, and the temperature coefficients of iron and constantan.

**Fit of the thermochemistry.** For 285 neutral substances and ions the Gibbs energy was worked out from enthalpy and entropy. Beside the ions, which follow another convention, five rows are out by more than 40 kJ/mol (Al₂S₃, Al₂(SO₄)₃, calcite,
CaSO₃·H₂O, IF) and HgSO₄ has an entropy of zero: marked. Smaller misfits, not marked: H₃PO₄(l) 18, KF 9, CH₂Cl₂(l) 7, CCl₄ 5, FeO 4 kJ/mol.

**Atomic weights** were compared with the program periodictable 2.1.0: all within 0.03 % but boron (10.821 printed, 10.81 there).

**Not marked, but doubtful:** Young's modulus of human hair (10 GPa, the same in both books). *Strength of Materials* names no origin for its material table, and its table in US units differs in five places.

**Shapes.** Tests compare every formula with a sum over many small parts, and six with entries of this tool typed separately from other sources. The drawings were checked by eye only.

**Three scanned reports** (NASA RP-1121, NASA Memorandum 1-20-59L, USGS Water-Supply Paper 1839-D, table 12) were copied from the page images into `pipeline/scans/`. The 185 rows of RP-1121 were compared by a script with the text layer of its PDF: they agree wherever
that text can be read (two values and one leading digit are garbled in it). A second AI reader (Claude Sonnet) wrote its own copy from the images before opening these: 370, 24 and 186 cells, no difference. It corrected five statements in the notes. The report's list of metals (its page 11) heads the emittance column with a worn letter that
looks like r; it is taken as n, normal, as in the other tables. Ebanol C Black is in two of its tables, with 0.73 and 0.77; both are kept. Not checked: the values against any other source.

**Two handbooks** (the US Forest Service's *Wood Handbook*, chapters 4 and 5, and MIL-HDBK-5J) were read from their PDFs by `pipeline/copy_handbooks.py`. A second AI reader (Claude Sonnet) compared the 529 rows for wood (528 are shown: one has none of the values shown) with its own extraction by
another method: no difference. It read all 101 alloy rows from pictures of the pages and found two wrong densities (17-4PH H1025, not printed; René 41, missed) and four wrong sizes. All are corrected, with the footnotes that change what a value means. The
*Wood Handbook* prints its table of US woods in US units too: a script compared them, and 5 of the values used here differ by 1 to 4 %, as the page says. The alloys' two moduli and Poisson's ratio fit together within 6 %, but for MP159, whose ratio is for another
condition and is marked. Not checked: the values against any other source. That MIL-HDBK-5J was cancelled in 2006 is from the listings of its Notice 2 by EverySpec and a standards shop, not from the notice itself.

**Not checked.** No person has compared the tables with the sources, and no engineer has reviewed them.

## New equation pages and contents page (24 Dec 2026)

**Data unchanged.** No record was changed. All 1,814 tests pass, 7 of them new (`contents.test.ts`): every equation is found first by its own name, by its other names and by its symbols; every subject and topic has a text; the count of
what rests on an equation agrees with a separate count; a topic's page never lists an equation before one it rests on.

**Pages.** 361 built pages (every subject and topic, every seventh equation, every 25th quantity, contents, search, map, methods) were opened by a script in headless Chromium at 1280 x 700 and 390 x 844 px: no error, nothing wider than the screen.
The source's example loads and matches on all 77 of the equation pages looked at that have one in sight.

**Sizes, before and after.** Contents page: 9.7 MB to 1.1 MB (188 KB compressed); about 189,000 elements to about 2,800 when it opens; about 258,000 px tall to 3,700 px at 390 px width. Where the calculator starts at 390 px width: 6,860 to 1,183 px on
"Kinetic energy", 9,369 to 977 px on "Newton's second law for constant mass"; half of the equation pages looked at have it above 960 px, and the lowest is at 1,838 px.

**Not checked.** A real phone, Safari, Firefox, a screen reader. The one-line texts on subjects and topics were written by an AI model and read by no one else yet.

## Foundations and special cases (24 Dec 2026)

- The first list had 34 links. Each was read in its source's own files (or, for OpenStax, in the book's text) by the model that wrote it, and then a second time by another AI model that had not
  written them. The second reading found no wrong formula: 16 held as written, 7 held with a note on wording, 9 needed a correction (a condition the passage does not state, a wrong place, or a
  step the named source does not make) and 2 were not supported. The corrections and notes were applied and the 2 were dropped, so 32 remain. The second reader then read the corrected wording once more, two of the links against the source again, and found nothing wrong.
- Dropped: the Biot-Savart law from Maxwell's fourth equation (the source calls it empirical and derives Maxwell's equations from it), and the metric of the universe from Einstein's equation (the
  source gets the metric from symmetry before it uses the equation).
- The three new entries were read a second time too: formulas and second sources hold. One assumption of the geodesic equation and one of conservation of charge were in neither source and were removed.
- The second reader did not open PDF files and did not check the numbers of OpenStax equations.
- Three candidates got no link, because no source that was read makes the step: the de Broglie wavelength and Hamilton's principle from Schrödinger's equation, and the Larmor frequency from the
  torque on a magnet.
- For reflection and refraction the source names Maxwell's equations as a set. The link goes to Faraday's law, which fixes the electric field along the boundary.
- `web/foundations.test.ts` checks that every link and theory names existing entries and a source, that the links have no loop, that each path is made of real links and is the shortest, and that key laws
  follow the stated rule. Read from the foundations down, 1,008 of 1,674 entries rest on a foundation; the other 666 rest on definitions, mathematics or measured laws.
- Pages and map, in headless Chrome on the built site: 117 pages at 1280 by 700 and 390 by 844, with their folds open (contents page, theories, methods, every equation with a new link, every 45th
  other page, all four map views at all three amounts): none wider than the window, no error in the console. The switch, the details, the address, the tick boxes of the foundations view, the unfolding
  list and the search were operated. Without JavaScript the contents page shows the foundations. Not checked: a real phone, Safari, Firefox, a screen reader.
- Worth knowing when reading the map: Newton's second law stands under quantum mechanics, because Schrödinger's equation gives it for averages (Ehrenfest's theorem), and with it most of mechanics.

## Equations of the same form (24 Dec 2026)

- 417 of 1,674 equations share a form with at least one other: 110 forms, 77 of them across subjects. The forms are calculated, so they have no source, and the pages say so.
- `web/forms.test.ts` checks the rules on made-up formulas that must match and that must not, and then every pair in the records: they list each other and print the same pattern. Pairs whose formulas only
  multiply, divide and take powers (more than 200) are also checked by numbers: with equal values for matched quantities, the two formulas stay in one fixed ratio. That test does not cover forms with sums,
  exponentials or sines.
- The numbers found two faults while this was built, both mended: a − b·c had been taken for b·c − a, and two equations of one form could list their quantities in a different order.

## Links from other sources, and how each entry stands (24 Dec 2026)

- **How it was done.** All 666 entries without a way to a foundation were looked at. One AI model (Claude Fable) wrote down what each might follow from, helpers (Claude Opus) looked for the passage in open sources, and the first model read
  each passage again in the source. 67 links came out of it, and all hold. The last 12, on web pages, were read in full in the owner's browser; five of them were reworded or got a better reference after it. The Friis equation was read in the LibreTexts copy of the same book.
  Not read in full: the sources of the notes on 3 models (`partRead` in `web/records/standings.ts`), whose pages say "Not yet checked". The reading corrected many conditions; the corrected ones are in the records.
- **Added while building:** a source that says the parts of a body at rest are in balance, for five formulas of stress (OpenStax, section 12.1), because their own book says "by equilibrium" and names no law; a second source for some others.
- The counts of that day (1,112 entries back to a foundation) took one chain of links as enough. The next section replaces them.
- **Doubt.** The one derivation of flux freezing that was found carries its author's own doubt, so it got no source. Where a page says an equation "should" follow from something, that is this tool's expectation, not a source's.

## The foundations, every link and its role (24 and 25 Dec 2026)

- **Who.** Claude Fable judged what follows from what. Claude Opus built it, looked for sources and compared quotes. **No physicist has read any of it.**
- **The foundations.** Three separate readings looked at the 12 foundations, the links near them and the hierarchy. All 12 stay and none was added. They found 48 corrections, 15 of them equations linked to the wrong thing, and that one chain of links is too loose a test.
- **Every link.** The other links, on about 1,470 entries, were then read in five parts by separate readings, and the doubtful ones settled in one more. Each link has a role: 1,758 premises, 823 quantities, 123 context.
- **Added premises.** 221 links were added where a derivation uses something that the book does not name. For 204 a passage was found in an open source, and a script compared each quote with the source's file. For 17 no source has been read.
- **Counts** by the weakest-link rule: 731 of 1,676 from the foundations (12 + 719), 121 with a starting principle (4 + 117), 242 with a measured law (43 + 199), 71 with a model (40 + 31), 473 definitions and mathematics, 38 not connected yet
  (27 looked into, 11 that rest on one). A script compared the site's standings with those of the reading's own program: they differ only for the three entries that the next point changed.
- **Second reading** of the two new entries and of the texts for visitors, with 24 built pages, by a fresh reading that had not seen the reasons: 36 points, applied. It moved the line element to the definitions, and with it the metric of the universe, and took the estimate
  E = k<sub>B</sub>T out of them. It also found a sentence that was broken on 12 pages before this change ("When The Reynolds number …").
- **Spin as a starting principle** (the owner's choice, 25 Dec): the same reader wrote its text from three opened sources and foretold which entries would change. The build changed the same ones: spin itself and seven that rest on it moved out of the measured laws.
  The five that need the magnet of the spin did not move.
- **Newton's second law and quantum mechanics** (25 Dec): the first source showed the step for one particle only. Two papers show it for the centre of mass of many particles, for forces from distant things. Konishi was read in full, as version 5 on arXiv, which was not compared with the journal's text. Of Oriols and Benseny, section 2 was read, in the journal's text as well.
  Neither works it through for bodies that touch, for friction or for fluids. The 333 equations that rest on the law, directly or through others, were not read again one by one for this.
- **Limits.** Roles are judgements: another reader may call a premise a quantity. Where a model or a measured law has no source on its page, that is this tool's own judgement.
- **Tests:** `web/standing.test.ts` and `web/foundations.test.ts`: the rule on small sets worked out by hand; the links have no loop and name entries, reasons and sources; every role belongs to a link; no entry is in two lists; none stands better than what it rests on;
  only foundations and principles are on the inmost ring of the map.

## Sources for the links that had none, and two more starting principles (25 Dec 2026)

- **Who.** Four helpers (Claude Opus) looked for passages. Claude Fable read the main ones again in the source, judged what follows from what and wrote the wording. Claude Opus built it and compared a sample with the source files: the rate of collisions (3.75), ideal Ohm's law and the frozen flux (4.151 to 4.157),
  the speed of ion sound (5.125 to 5.127), the turning of an orbit, the wall of the heart and shot noise (2.1.36). **No physicist has read any of it.**
- **Counts.** The build gives the same standings as the reading's own program: 739 from the foundations (12 + 727), 132 with a starting principle (6 + 126), 245 with a measured law, 71 with a model, 474 definitions and mathematics, 15 not connected yet. 23 entries moved and no other.
- **How read.** All in the downloaded files, except Tatum's two sections, which were read in the owner's browser. Lecture 4 of MIT 2.24 is handwritten and was read from the images of its pages by a helper only.
- **Algebra done here, not in the source.** The turning of an orbit by a planet's bulge: MIT 16.346 sets the last differentiation as a problem. Done by hand twice, it gives this set's two formulas, sign included. Ion sound: the source's last line is for ions with one charge; the factor Z follows from the line before.
  The clamped bar: the source's roots 1.875, 4.694, 7.855 and 10.996 were turned into this set's 1.1937, 2.9884, 5.0005 and 7. The source has a rectangular bar only.
- **Slips in sources.** Tatum's equation 20.3.3 prints η³ for ηr³; its result is right. Englebert's chapter 4 has wrong signs in the middle lines on the reflected wave; the printed result is right. The solutions of MIT HST.542J print "O2" where the oxygen uptake is meant; the numbers confirm the reading.
- **Weak spots.** Two of the links (the hollow sphere, Fick's principle) rest on answer keys of a course, not on a textbook. MIT 6.661 works out one shape of pulse and says, without showing it, that any shape gives the same. The author of the source on detailed balance says that equal rates are "often the case but not always". For detailed balance, the collision frequency and the reflection of sound
  no second source was read.
- **Two texts changed with the links:** the collision frequency in a plasma holds as written only for hitting much heavier particles, and the note on the Dirac equation now says that reading |ψ|² as the chance for one particle does not hold up in the end.
- **Shot noise stands under definitions and mathematics.** That charge comes in separate lumps and that they cross independently are facts about nature. They stand on the page as conditions, because the formula is a result about any current that meets them (Claude Fable). An entry that says "charge comes in lumps of e" would put it under the measured laws; there is none.
- **Owner's copies:** all 17 files are filed. The SHA-256 of the 15 from MIT, taken in the owner's browser, begins as that of a separate download of the same address.
- **Fick's principle** also needs the oxygen in the lungs and the blood to stay the same while it is measured. The source does not say so; it is this tool's reading of its balance.

## Three corrections found on the way (25 Dec 2026)

Found while looking for the sources above. Read and changed by Claude Opus; no physicist has read them. No formula, example or standing changed.

- **Impact parameter, not closest approach** (`coulomb-cross-section`, `coulomb-logarithm`). PlasmaPy calls ρ⊥ "the distance of the closest approach for a 90° Coulomb collision", and its formula is q₁q₂/(4πε₀mv²). MIT 22.611J, chapter 3, equations 3.15 and 3.16, has the same formula and calls it the 90° impact parameter.
  The closest approach is another distance. Worked out here from the conservation of energy and angular momentum: r = b₉₀ + √(b₉₀² + b²), which for b = b₉₀ is (1 + √2) b₉₀, about 2.41 b₉₀.
- **Critical temperature of the square lattice.** The link cited Pagano, who quotes the partition function. MIT 8.334 (Kardar), lectures 18 and 19, works it out and finds K = ½ ln(√2 + 1) for K = J/(k_B T), which is this entry's formula. What the link rests on is unchanged.
- **Hawking radiation has not been observed.** The four pages on it now say so. Eslamzadeh and Soroushfar (December 2025), abstract: no direct detection so far. Carlip (2008), section 1: not yet directly observed; section 2.4: some eight orders of magnitude colder than the cosmic microwave background for a black hole as heavy as a star.
  Both were read in the files from arXiv.
- **Owner's copies** of the four sources used here are filed. The SHA-256 taken in the owner's browser matches a separate download of each.

## Drawings with sliders (26 Dec 2026)

524 drawings on the pages of 586 equations. **No person, and no physicist, has checked them.**

- **Who.** Claude Opus made them, in 19 sets. Readers that had not made them checked every drawing at its start, after each question and at the ends of its sliders, with every sentence, against the code and the record of the equation. For the first ten drawings and for forces, turning, waves, heat, electricity, optics, magnetism, flow, spacetime, quantum physics, structures and space the reader was Claude Fable.
  For chemistry, the body, imaging and heat transfer (`transfer`) and the left-over ones (`further`) it was Claude Opus in a fresh reading, because the limit for Fable was used up. That is a weaker check: the same model made them. Claude Fable read these four sets on 27 Dec 2026 (last point of this list).
- **What was found.** About 280 points in the sets that Fable read and 190 in the other four, all dealt with. Most were missing conditions, labels that touched and sentences that failed at the end of a slider. Some were errors in the physics or the numbers, among them the current of a coil that was drawn the wrong way as it died away, a question on flux whose answer said half where the picture showed a third, and the reflected wave in a coated lens that was drawn ahead where it lags.
  Everything changed because of these was read again by fresh Opus readers: 40 smaller points, corrected. The last corrections, one line each, were not read a third time.
- **Tests.** Each drawing carries its own calculation. The tests set the sliders of every drawing all over their range and compare it with the page's calculator; they also check that every value can be drawn, that no name leaves the frame, that each question starts and ends on the sliders, and the main claims of the sentences. They do not show that a picture is a fair one: that rests on the readers.
- **In the browser** (headless Chrome, 390 and 1280 px wide): every one of the 586 pages was opened, a slider moved, each question pressed and Play tried. No error in a page, no sideways scrolling, and the calculator followed the sliders. No real phone, Safari, Firefox or screen reader.
- **The body.** The 35 drawings on it show what a formula says about round numbers. The readers looked for sentences that read as advice; one was changed.
- **The four sets that only Opus had read, read by Claude Fable (27 Dec 2026):** chemistry, the body, `transfer` and `further`, 115 drawings, each at its start, after every question and at the ends of its sliders, with every sentence. Six errors: a weak acid in a quarter of the water was called four times as crowded with ions where it is twice; an equilibrium constant given as 6.74 at 298 K where the page prints 6.82 (6.74 belongs to 298.15 K); busy enzymes of which the wrong number were drawn full; a swinging leg whose hop marks ran on a different clock from the legs; a "before" frequency that showed the new value; and a wave group said to move "at twice the group's speed" where the crests do.
  About 90 smaller points: missing conditions, labels that touched or left the frame, a planet drawn under one pixel, and statements about the world that no record holds (a "dark wall" of emissivity 0.9, copper named for a molar mass in no record, what a scanner in a hurry does). Those statements were taken out or called examples. Nothing in the 35 drawings on the body read as advice; one sentence about a normal heart was reworded. No drawing was dropped.
  Corrected by Claude Opus; every change read by four further Claude Opus agents that had not made it: five more points (a caption that called the true ring of a heart wall "drawn", a test switched off by a comment, an arrow through the floor of a tank, one sentence that was not English, beads that overlap before Play on the Moon), all corrected. The 50 tests of the four sets pass. Still in the drawings as slider settings, not as claims: fields of 0.5 to 7 T, T₁ of 400 to 1000 ms, a full magnetisation "taken as 10 mA/m", films of 8 and 40 W/m²/K, green light of 550 nm.

## Faults in the tool found while making the drawings (26 Dec 2026)

Found by the makers and the readers of the drawings, corrected by Claude Opus.

- **The calculator missed answers of equations with 0 on one side** (`stability-two-dimensions`): for a trace of −0.8 and a determinant of −2 it rejected a true growth rate, because it measured the rounding error against 0. It now measures it against the largest term that is added up. Tests: `solve.test.ts`.
- **The page could hang on a graph that is flat but for rounding** (`stress-transformation-normal` at an angle of 90°): the steps of the axis were smaller than a number that size can hold, so counting them never ended. A range that narrow now counts as one value. Test: `plot.test.ts`.
- **A velocity added to the speed of light** (`velocity-addition-relativistic`) gave no answer when rounding put the result a hair above c. An answer that lies past the edge of its range by rounding alone is now that edge.
- **Two-atom chain** (`two-atom-chain-acoustic`): for a wave number of 0 the calculator gave 262,144 rad/s where the answer is 0, the leftover of two equal large terms. It now solves the same equation without that difference.
- **The Moon's tidal pull** (`tidal-acceleration-radial`): the page gave the lift as 6 parts in 100 million of Earth's gravity. Its own formula and example give 11 for the lift; about 6 is the press halfway between. Two readers worked it out separately.

## Review of the still and moving drawings, first ten sets (25 and 26 Dec 2026)

- **What was asked:** of each drawing, does it help someone who does not know the equation yet, and is it right? Read by Claude Fable: mechanics, waves, heat, electricity, pipes and heat transfer, magnetism, optics, modern physics, structures, frames; 301 drawings. 235 were kept as they were, 66 had something to correct or to look up.
- **Corrected** (Claude Opus): mostly captions that did not say what a mark means or left out a condition; labels on lines; three still frames that showed a poor moment. Wrong before: two electric field lines without an arrowhead, a flat surface that still had one line through it when it lay along the field, and a hot body whose arrows in
  the still frame did not have the ratio in the caption.
- **Four pages lost a drawing that did not suit them:** `cyclotron-radius`, `newton-third-law`, `instantaneous-speed`, `mass-number`; `orbit-conic-section` lost one of two. **23 pages gained one** that already existed, some with a sentence added to its caption.
- **Second reading** of every changed drawing by two Claude Opus agents that had not made the changes: 17 more points, all corrected (two pages missing from a list, conditions such as a rectangular channel or a black hole that does not turn, three labels on a line).
- **A subscript ∞ in a caption** (`v_∞`) was shown with the underscore; now lowered.
- **Not yet:** the other 19 sets, and 17 measured values in drawings that are in no record (to be looked up in the source books).

## Review of the still and moving drawings, four more sets (26 and 27 Dec 2026)

- **Read by Claude Fable**, with the same question as the first ten sets: analytical mechanics, the body, nerves, medical imaging; 98 drawings. 80 were kept as they were, 18 had something to correct, none had to be redrawn.
- **Corrected** (Claude Opus): captions that left out a condition (a steady state, a long repetition time) or did not say what a mark means, labels that lay on a line or under a moving one, a still frame of two gamma rays that showed only one of them, because the other had already arrived, and a sinking ball whose arrow began above the liquid.
- **Second reading** by a Claude Opus agent that had not made the changes, with every image opened and the numbers worked out again: all 18 as the findings ask, nothing else changed, no label cut off or on a line.
- **The other 15 sets:** next section.

## Review of the still and moving drawings, the last 15 sets (27 Dec 2026)

- **Read by Claude Fable**, with the same question as before: plasmas, stars, space, gravity, reactions, solutions, statistical physics, guided waves, beams of light, solids, random motion, flow, reactors, chaos, machines; the 385 drawings in them that existed before 26 Dec (the newer ones were checked when they were made, above). 305 were kept as they were, 80 had something to correct, none had to be redrawn. With this all 784 drawings of 25 Dec are read: 620 kept, 164 corrected.
- **What was wrong, among others.** The waves of a particle faster than light in water rode along with it, where each must stay where it was sent out and grow (`reactors` 7, the motion is redrawn by one changed line). A shock in air whose slices of gas did not join at the shock, with bars in the colour of the wrong side (`flow` 17). A caption that said the propellant of a rocket grows much faster than the change of speed, where the drawing shows that its share of the start mass does not; the ratio to what remains does (`space` 12). Bars of a stress swing that reached below the line said to bound them (`machines` 14). "Much deeper" for a lower layer drawn only 1.6 times as deep (`chaos` 15). Rates of a reaction that were changes not yet divided by the time (`reactions` 2). A title, "most of the mass is far out", that holds for the even ball drawn and not for a real star (`stars` 15). Most of the rest: captions that did not say what a mark is or left out a condition, symbols that differ from the record, labels on a line, six still frames at a poor moment.
- **Two pages lost a drawing that did not suit them:** `fixed-point-stability` (the drawing showed none of its symbols) and `halpin-tsai-efficiency` (the drawn stiffness rises while this page's quantity falls). `fixed-point-stability` has a new one, drawn by Claude Opus to the reviewer's design: the curve x − x³ with its three resting points and two dots that move by the exact solution, one leaving 0 and one returning to 1. Claude Fable, which had not drawn it, checked the image, the directions of the arrows and the motion against a step-by-step calculation; a test holds the motion to the equation. For `halpin-tsai-efficiency`, a factor on the way to another equation, no drawing is planned.
- **Fusion of hydrogen, 0.7 % or 0.8 %.** The drawing on the page of `accretion-efficiency` said 0.7 %, the page's own text 0.8 %. The source of the record was opened again (Gourgoulhon, *Geometry and physics of black holes*, `Notes/gek.tex`: "it releases only 0.8% of the rest mass"), so the drawing now says 0.8 %. The masses of four hydrogen atoms and one helium atom give 0.71 %; they are in no record of this tool.
- **Corrected** by Claude Opus, then compared with the findings, with every changed image opened, by three further Claude Opus agents that had not made the changes: all 80 carried out as asked; 14 more points found and corrected, some in the findings' own wording: a bar over r² that broke in two and read as the square of the average, a label that still sat on an arrow, arrows of a falling shell that were capped and so grew shorter while the shell sped up, the volume b of a real gas called the molecules' own volume (now, as in the record, the volume they take away from one another), "any solution" where the sum of 14 needs a dilute one, two still frames. Of these 14, the six that change a picture were looked at once more in the rendered image (Claude Fable); none was read by a further model.
- **Subscripts with Greek letters** in captions (`S_ν`, `u_φ`, `u_τ`, `p_ψ`) were shown with the underscore; `lowered` in `web/render.ts` now lowers them.
- **Measured values in drawings that no record holds**, noted by the readers and looked up the same day ("Measured values in drawings, looked up", below): the wavelengths of the hydrogen lines (plasmas 28, stars 6) and of two filters, and Vega's temperature (stars 4); the ionisation energy of hydrogen behind a curve (stars 12); radii, masses and distances of the Sun, the planets and the Moon behind eight drawings on space and five on gravity, among them Earth's flattening, which the code's radii give as one part in 299.4 where the caption says 298; the data of the Hulse-Taylor pulsar and of the first gravitational wave measured; the molar masses of copper and aluminium (reactions 15); the triple point of water (solutions 11); the surface tension and density of water (flow 15); values of oxygen in blood called ordinary at rest (flow 33); densities and atomic masses of lead, iron and aluminium, the index of water, and a cross-section of xenon-135 of 2.65 million barns where the record says 2 to 3 million (reactors 5, 6, 7, 17); the drift of eddies behind a cylinder (chaos 13); the wavelength of visible light behind "about a million" (beams 7).
- **For the owner** (settled on 27 Dec 2026, see "The fusion figure and the values without a source"). Two graphs have logarithmic axes that the visitor did not choose (`gravity` 24, the temperature of black holes against mass, labelled; `machines` 12, a Bode diagram whose alt text says so but whose axis does not). The readers kept both because they are sketches of a shape, not charts of data. And the level of a donor in silicon is drawn at 10 meV, the source's rough figure (`solids` 16); the reader recalled measured levels several times deeper and could not check that here.

## Measured values in drawings, looked up (27 Dec 2026)

The readers of the drawings had noted 57 drawings that use measured values found in no record of their own equation. Two Claude Opus agents opened each drawing's code, listed every such value (160) and searched for it in the tool's own records, constants and tables and in five OpenStax books, from their sources on GitHub (`openstax/osbooks-university-physics-bundle` at 12ebc76, `osbooks-college-physics-bundle` at 66fcef2, `osbooks-astronomy` at dff6acf, `osbooks-chemistry-bundle` at 78b742a, `osbooks-anatomy-physiology` at f273762). One of them checked each quote against the file by script. No person has read the result.

- **69 are in the tool after all**, in another record, a worked example or a table (among them the data of the Hulse-Taylor pulsar, Mercury's advance in one round, the Moon's share of the mass, the solar constant and Earth's albedo, the hydrogen line at 656.3 nm).
- **58 are printed the same in a book, 11 with fewer or more digits** that agree after rounding and change no label (masses and radii of the Sun, Earth and Moon, the orbit of Venus, the triple point of water, the molar masses, an immersion oil of index 1.51 where the drawing says 1.5).
- **4 differ.** Iron's density was 7.87 g/cm³ in one drawing and is 7.86 in *University Physics* and in the tool's own table: now 7.86 (the label, 1.8 cm, does not change). Lead's is 11.35 in the drawing and 11.3 in the books; the record of the radiation length rests on 11.35, so it stays. A neutron star is drawn with 1.4 solar masses in 12 km, where *Astronomy* gives 10 km as typical; the caption now calls it an example. The eye is drawn 24.7 mm long; the books say "about 2.0 cm" in the text and use 2.5 cm in an exercise. The drawing is unchanged, and its caption gives no length.
- **18 were not found** in the books or the tool. Reworded: a launch site "like the one in Florida" is now "an example". Already said to be examples or choices in their captions: the breathing pressures, the settings of a scan, Hill's constant "here", the spacing of drawn lines, the width of two filter bands, the count of states of a bare nucleus. Still in drawings without a source: a white dwarf of one solar mass with a radius of 5,600 km; Saturn's polar radius, and with it f = 0.098; the drift (0.86 of the stream) and spacing of the eddies behind a cylinder, which the caption gives only as "a little more slowly than the stream"; 15 mL of oxygen in a decilitre of venous blood, which follows from values that are in the tool; sodium of 140 and 15 mmol/L, which the caption calls example values and which lie in the range and ratio that *Anatomy and Physiology* gives; a cross-section of xenon-135 of 2.65 million barns, inside the record's "2 to 3 million".
- **Two places where the sources disagree with each other:** the tool's record has the filters B and V at 445 and 551 nm, *Astronomy* prints 420 and 540 nm; and "a thousandth of the width of a proton" fits the 1.75 fm of *Chemistry*, while sizes in the other books give a four-hundredth to a six-hundredth.
- The list of every value, its source and the quoted words is kept outside the repository with the review's working files.

## The fusion figure and the values without a source (27 Dec 2026)

The owner agreed to all of this on 27 Dec 2026. Claude Opus opened each source below and read the value there. A second model (Claude Sonnet) compared every number, source place and sum with the source texts and found two slips, both corrected (a missing author and the name of a table column). No person has checked it.

- **Fusion, 0.8% to 0.7%** (`accretion-efficiency`, text and drawing). *College Physics 2e*, Appendix A: hydrogen-1 1.007825 u, helium-4 4.002603 u. 4 × 1.007825 − 4.002603 = 0.028697 u, which is 0.712% of 4.0313 u. *Astronomy 2e*, section 16.2, prints 0.71% (with 4.00268 u for helium, which gives the same after rounding). Gourgoulhon's notes print 0.8% without a working; the page says so. The figure is nowhere else in the tool; the 0.75% in the drawing of the mass defect is another quantity (free protons and neutrons against the helium nucleus).
- **White dwarf:** 5,600 km had no source. Now 6,400 km, the radius of the Earth, as in the worked example of *Astronomy 2e*, section 23.2. The label goes from +0.13 to +0.12 nm.
- **Saturn:** 60,268 and 54,364 km are in hapsira's `constants/general.py`, which cites the IAU working group's report of 2015 for the radius at the poles. Unchanged.
- **Eddies:** the drift was 0.86 of the stream, now 0.85. Kasten et al. compute that value far behind a round cylinder and say it agrees with the literature; Kim and Wu measured 0.81 ± 0.04 behind round rods in a soap film. Their 0.86 belongs to square rods.
- **Venous oxygen:** Molnar and Nemeth estimate about 200 mL and 150 mL in a litre of arterial and central venous blood, 5 L a minute and 250 mL used a minute. Unchanged.
- **Ions of a nerve cell:** 140 mmol/L outside (sodium) and inside (potassium) were examples. The drawing now has one table's values, from Hoang-Trong's notes: sodium 145 outside and 15 inside, potassium 5 and 150. The mark for potassium moves from −89 to −91 mV, that for sodium from +60 to +61 mV.
- **Xenon-135:** Pritychenko and Mughabghab, Table IV, the column of the Atlas of Neutron Resonances: (2.65 ± 0.11) million barns for thermal neutrons. Unchanged.
- **Donor in silicon:** Smith et al. give 45.59 meV as the accepted value for phosphorus, a measurement with a theoretical correction. The record's 10 meV is what its formula gives with its source's rough mass, so it stays in the record; the drawing now shows both levels and no longer says that the thermal energy is larger. Its neighbour on the size of the orbit (62 Å) now adds the 18 Å that Smith et al. compute.
- **Owner's copies** of the five new sources were filed on 27 Dec 2026, each with its SHA-256. The four arXiv files are byte for byte the ones that were read; the article on oxygen was read as text from PubMed Central and filed as its PDF.

## New still and moving drawings (27 Dec 2026)

- **Which equations.** Each of the 345 equations that had no drawing was read by Claude Fable with one question: would a drawing help someone who does not know the equation yet? 23 took a drawing that already existed (above), 238 were to get a new one, and for 84 none helps (a plain definition, a rearrangement of an equation that has one, or the graph says it). 20 drawings judged marginal were not made.
- **Made** by Claude Opus from the formula and the record, never from a source's figure: 163 drawings on 186 pages, 41 of them moving. A measured value was allowed only if a record, a constant or one of the tool's tables holds it; other numbers are made up and the caption says so where a reader could take them for real.
- **Checked** by Claude Fable, which had not made them, in eight groups: every caption and alt sentence, the geometry and motion worked out from the code (directions, ratios, signs), the symbols against the records, and each image at its still frame and four moments. 106 passed as they were, 57 were corrected and none was held back. What was wrong, among others: field lines that crossed the patch facing the field less often than its tilted neighbours; "the average strength" for what is the root of the mean square; a Lorenz curve whose last two changes of sign depended on the step of the calculation; "twice the bandwidth doubles the capacity" without the condition of an equal signal-to-noise ratio; a heat of evaporation at 0 °C worked out with a specific heat for the wrong temperature (now with the 25 °C values of the tool's table: 45.1 and 51.1 kJ); a sentence on the decay constant that holds only while the share that decays is small; labels that a moving part ran over.
- **A dot was removed** from the drawing of the binding energy of each nucleon (hydrogen-3), because its mass is in no record; four measured dots remain, each from a record.
- **Corrections** were made by Claude Opus and then compared with the findings, one by one, by two further Claude Opus agents that had made neither: two leftovers were found and mended (a grip that merged with a wall, one word in an alt text).
- **A record was reworded** (`ionic-bond-energy`, derivation): 4.26 eV takes the unit of salt apart into neutral atoms, not ions, as 1.52 eV counts from neutral atoms. The reader confirmed it from the record's own numbers; the source's wording was not opened again.
- **Tests, build and pages:** `pictures-added.test.ts` checks numbers of the new drawings against their formulas; all 186 pages were opened at 390 and 1280 px in headless Chrome, with no sideways scrolling, and every Play moved its drawing.
- **Measured values in drawings that no record holds**, noted by the readers and still to be looked up in the source books: the 17 above; the masses of hydrogen-2, hydrogen-3 and helium-4 behind `reactors` drawing 18 (the drawing code names OpenStax *University Physics 3*, sections 10.2 and 10.6); the sodium concentrations and the muscle constant in two drawings on nerves; the length of the eye and the index of immersion oil in two on imaging. The patterns of light in a fibre (`beams` drawing 27) follow from the standard theory of a step-index fibre, which the reader worked out again; the repository holds no source for it.
- **Not checked:** a person, a physicist, a real phone, Safari, Firefox, a screen reader.
