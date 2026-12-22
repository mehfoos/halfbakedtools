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
| Every entry against a second, independent source (`second-source.ts`) | 83 agree, 40 only in part, 39 not found; no formula differs, one meaning does (quality of an oscillator) | B. Crowell, *Simple Nature*, LaTeX source of 5 May 2025 | 2026-12-22 |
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
