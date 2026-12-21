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
| Every entry against a second, independent source | Not yet checked | – | – |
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

Known gaps in the links, for when their entries exist: average velocity (volume 1, 3.3); relativistic momentum (volume
3, 5.8); potential energy and conservation of energy (volume 1, chapter 8), which the two energy entries of gravitation
rest on in the source.
