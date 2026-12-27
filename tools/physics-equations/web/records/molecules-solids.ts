// Molecules and solids. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S91 = { ref: "openstax-up3", section: "9.1 Types of Molecular Bonds", url: UP3 + "9-1-types-of-molecular-bonds" };
const S92 = { ref: "openstax-up3", section: "9.2 Molecular Spectra", url: UP3 + "9-2-molecular-spectra" };
const S93 = { ref: "openstax-up3", section: "9.3 Bonding in Crystalline Solids", url: UP3 + "9-3-bonding-in-crystalline-solids" };
const S94 = { ref: "openstax-up3", section: "9.4 Free Electron Model of Metals", url: UP3 + "9-4-free-electron-model-of-metals" };
const S97 = { ref: "openstax-up3", section: "9.7 Semiconductor Devices", url: UP3 + "9-7-semiconductor-devices" };
const S98 = { ref: "openstax-up3", section: "9.8 Superconductivity", url: UP3 + "9-8-superconductivity" };

const EPS = { epsilon_0: 8.85e-12 };
const DIATOMIC = "The molecule is diatomic: it has two atoms.";
const DIPOLE = "The molecule has an electric dipole moment. Symmetrical molecules such as H₂ and N₂ do not make this kind of transition.";
const L_MEANING = "rotational quantum number (0, 1, 2, 3, …). The source calls it the orbital angular quantum number";
const IONIC = "The solid is an ionic crystal, such as table salt: a regular pattern of positive and negative ions, each with one elementary charge.";
const KE2 = "The source shortens 1/(4πε₀) to k in some of its formulas. It uses ke² = 1.44 eV·nm.";
const ALPHA = "Madelung constant, a pure number that depends only on the pattern of the crystal";
const N_REP = "repulsion constant, a number found by experiment that says how sharply the ions repel each other when they come close";
const R0 = "equilibrium separation: the distance between neighbouring ions of opposite charge when the energy is lowest";
const FREE = "Free electron model: the electrons move freely inside the metal, and the forces between them are ignored. The potential energy is zero inside and infinite outside.";
const PAULI = "The electrons obey Pauli's exclusion principle: no two of them are in the same quantum state.";
const ZERO_K = "The metal is at absolute zero, T = 0 K.";

export const MOLECULES_SOLIDS: Entry[] = [
  // ---- molecules ----
  {
    id: "ionic-bond-energy", name: "Energy of an ionic bond", aka: ["energy of formation of an ionic molecule"], kind: "derived", form: "calculable",
    subject: "matter", topic: "molecules", level: 1,
    formula: "U_form = E_transfer + U_coul + U_ex",
    statement: "An ionic bond forms when one atom gives an electron to another. Moving the electron costs energy, the attraction between the two ions gives energy back, and keeping their inner electrons apart costs a little more. If the total is negative, the bond can form by itself.",
    symbols: {
      U_form: { q: "energy", meaning: "total energy needed to form the unit of two ions; negative if the bond forms by itself", unit: "eV" },
      E_transfer: { q: "energy", meaning: "energy needed to move the electron: the energy to remove it from one atom minus the energy the other atom gives up when it takes the electron in", unit: "eV" },
      U_coul: { q: "energy", meaning: "electric potential energy of the two ions; it is negative, because they attract each other", unit: "eV" },
      U_ex: { q: "energy", meaning: "energy of the repulsion between the inner electrons of the two ions, which comes from Pauli's exclusion principle", unit: "eV", min: 0 },
    },
    constants: [],
    assumptions: ["The bond is ionic: an electron has moved from one atom to the other.", "The ions are at their equilibrium separation, where the total energy is lowest."],
    from: [{ id: "electric-potential-energy", how: "The energy of the attraction is that of two elementary charges of opposite sign at the equilibrium separation r₀: −ke²/r₀." }],
    derivation: "The energy needed to separate the unit into neutral atoms, the dissociation energy, is the same amount with the opposite sign: U_diss = −U_form (the source's equation 9.3). For table salt, NaCl, removing the electron from sodium takes 5.14 eV and chlorine gives back 3.62 eV, so the transfer costs 1.52 eV.",
    example: {
      title: "Energy of one unit of table salt, NaCl", where: "Section 9.1, worked example \"The Energy of Salt\"",
      given: { E_transfer: [1.52, "eV"], U_coul: [-6.10, "eV"], U_ex: [0.32, "eV"] }, find: "U_form", answer: [-4.26, "eV"], sig: 3,
      note: "The dissociation energy of the unit is therefore 4.26 eV.",
    },
    source: { ...S91, eq: "9.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "reduced-mass", name: "Reduced mass", aka: [], kind: "definition", form: "calculable",
    subject: "matter", topic: "molecules", level: 1,
    formula: "mu = m_1*m_2/(m_1 + m_2)",
    statement: "The reduced mass lets you treat two atoms that turn about each other as if they were a single mass. It is always smaller than the lighter of the two masses, and close to it if the other one is much heavier.",
    symbols: {
      mu: { q: "mass", meaning: "reduced mass of the two atoms", unit: "u", min: 0 },
      m_1: { q: "mass", meaning: "mass of the first atom", unit: "u", min: 0, exclusiveMin: true },
      m_2: { q: "mass", meaning: "mass of the second atom", unit: "u", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["There are two bodies, here the two atoms of a molecule."],
    from: [],
    derivation: "The source uses the formula in a worked example without deriving it.",
    example: {
      title: "Reduced mass of a hydrogen chloride (HCl) molecule", where: "Section 9.2, worked example \"The Rotational Energy of HCl\"",
      given: { m_1: [1.0, "u"], m_2: [35.4, "u"] }, find: "mu", answer: [0.97, "u"], sig: 2,
    },
    source: { ...S92, eq: "not numbered (in the worked example \"The Rotational Energy of HCl\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "moment-of-inertia-diatomic", name: "Moment of inertia of a diatomic molecule", aka: [], kind: "derived", form: "calculable",
    subject: "matter", topic: "molecules", level: 1,
    formula: "I = mu*r_0^2",
    statement: "A molecule of two atoms turns like a dumb-bell. Its moment of inertia is the reduced mass times the square of the distance between the atoms.",
    symbols: {
      I: { q: "moment-of-inertia", meaning: "moment of inertia of the turning molecule", min: 0 },
      mu: { q: "mass", meaning: "reduced mass of the two atoms", unit: "u", min: 0, exclusiveMin: true },
      r_0: { q: "distance", meaning: "distance between the two atoms", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [DIATOMIC],
    from: [
      { id: "moment-of-inertia", how: "It is the moment of inertia of the two atoms. The source states the result, and asks the reader to show it in a problem at the end of the chapter." },
      { id: "reduced-mass", how: "The two masses appear only in the combination called the reduced mass." },
    ],
    source: { ...S92, eq: "9.8" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "characteristic-rotational-energy", name: "Characteristic rotational energy", aka: [], kind: "definition", form: "calculable",
    subject: "matter", topic: "molecules", level: 1,
    formula: "E_0r = hbar^2/(2*I)",
    statement: "Every molecule has its own small amount of energy that sets the scale for its rotation. All its rotational energies are whole multiples of it. The larger the moment of inertia, the smaller it is.",
    symbols: {
      E_0r: { q: "energy", meaning: "characteristic rotational energy of the molecule", unit: "eV", min: 0 },
      I: { q: "moment-of-inertia", meaning: "moment of inertia of the molecule", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: [DIATOMIC],
    from: [
      { id: "rotational-kinetic-energy", how: "The source writes the energy of rotation with the angular momentum, as L²/(2I) (its equation 9.4)." },
      { id: "orbital-angular-momentum", how: "Quantum mechanics allows only L² = l(l + 1)ħ². What multiplies l(l + 1) is ħ²/(2I), and that is given a name of its own." },
    ],
    derivation: "For hydrogen chloride (HCl), with a reduced mass of 0.97 u and 0.127 nm between the atoms, the source works out 1.33 × 10⁻³ eV. The moment of inertia comes from I = μr₀².",
    source: { ...S92, eq: "9.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "rotational-energy-molecule", name: "Rotational energy levels of a molecule", aka: ["rotational energy of a diatomic molecule"], kind: "derived", form: "calculable",
    subject: "matter", topic: "molecules", level: 2,
    formula: "E_r = l*(l + 1)*E_0r",
    statement: "A molecule cannot spin at just any rate. Its energy of rotation is 0, 2, 6, 12, … times a fixed amount that is typical of the molecule. The higher the level, the bigger the step to the next one.",
    symbols: {
      E_r: { q: "energy", meaning: "energy of rotation of the molecule", unit: "eV", min: 0 },
      l: { q: "quantum-number", meaning: L_MEANING, min: 0, whole: "any" },
      E_0r: { q: "energy", meaning: "characteristic rotational energy of the molecule, ħ²/(2I)", unit: "eV", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [DIATOMIC],
    from: [
      { id: "rotational-kinetic-energy", how: "The source starts from the energy of rotation in everyday mechanics, written with the angular momentum: L²/(2I)." },
      { id: "orbital-angular-momentum", how: "Quantum mechanics allows only the angular momenta L = √(l(l + 1)) ħ." },
      { id: "characteristic-rotational-energy", how: "Write E₀ᵣ for ħ²/(2I)." },
    ],
    derivation: "Written out in full, the energy is l(l + 1)ħ²/(2I), where I is the moment of inertia of the molecule.",
    example: {
      title: "First rotational level above zero of hydrogen chloride (HCl)", where: "Section 9.2, worked example \"The Rotational Energy of HCl\"",
      given: { l: [1, ""], E_0r: [1.33e-3, "eV"] }, find: "E_r", answer: [2.66e-3, "eV"], sig: 3,
    },
    source: { ...S92, eq: "9.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "rotational-transition-energy", name: "Energy step between rotational levels", aka: ["rotational transition"], kind: "derived", form: "calculable",
    subject: "matter", topic: "molecules", level: 1,
    formula: "Delta_E_r = 2*(l + 1)*E_0r",
    statement: "This is the energy a molecule takes in when its rotation goes up by one level, or gives out when it drops back again. The steps get larger one by one: 2, 4, 6, … times the characteristic energy.",
    symbols: {
      Delta_E_r: { q: "energy", meaning: "difference in energy between level l + 1 and level l", unit: "eV", min: 0 },
      l: { q: "quantum-number", meaning: "rotational quantum number of the lower of the two levels (0, 1, 2, 3, …)", min: 0, whole: "any" },
      E_0r: { q: "energy", meaning: "characteristic rotational energy of the molecule, ħ²/(2I)", unit: "eV", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [DIATOMIC, "The two levels are neighbours. When a molecule absorbs or gives out light, l can change only by 1; this is called a selection rule.", DIPOLE],
    from: [{ id: "rotational-energy-molecule", how: "Subtract the energy of level l from that of level l + 1: (l + 1)(l + 2) − l(l + 1) = 2(l + 1)." }],
    derivation: "In the spectrum of a molecule the lines are therefore 2E₀ᵣ apart. The source uses this spacing to find the moment of inertia, and from it the distance between the atoms.",
    source: { ...S92, eq: "9.9" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "vibrational-energy-molecule", name: "Vibrational energy levels of a molecule", aka: ["vibrational energy of a diatomic molecule"], kind: "derived", form: "calculable",
    subject: "matter", topic: "molecules", level: 2,
    formula: "E_n = (n + 1/2)*hbar*omega",
    statement: "The two atoms of a molecule swing towards and away from each other as if a spring joined them. The energy of this vibration comes in evenly spaced levels, and even the lowest one is not zero.",
    symbols: {
      E_n: { q: "energy", meaning: "energy of the vibration in level n", unit: "eV", min: 0 },
      n: { q: "quantum-number", meaning: "vibrational quantum number (0, 1, 2, 3, …)", min: 0, whole: "any" },
      omega: { q: "angular-velocity", meaning: "natural angular frequency of the vibration, 2π times its frequency", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: [DIATOMIC, "The atoms are treated as if an ideal spring joined them. The source says that the evenly spaced levels this gives are a good description at low energies."],
    from: [
      { id: "elastic-potential-energy", how: "The potential energy of the molecule is taken to be ½kΔr², where Δr is the change in its natural length." },
      { id: "schrodinger-equation-time-independent", how: "Solving this equation with that potential energy gives the levels." },
      { id: "quantum-oscillator-energy", how: "It is the quantum harmonic oscillator that the source treats in its section 7.5, now used for a molecule." },
    ],
    derivation: "The step from one level to the next is ħω. When a molecule with an electric dipole moment absorbs or gives out light, n can change only by 1 (the source's equation 9.13), and l then changes by 1 as well.",
    source: { ...S92, eq: "9.12" },
    checks: { reread: REREAD_2 },
  },
  // ---- ionic crystals ----
  {
    id: "madelung-energy", name: "Electric energy of an ion in a crystal", aka: ["Madelung energy", "Coulomb energy of an ion in a crystal"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 2,
    formula: "U_coul = -alpha*(e^2/(4*pi*epsilon_0*r))",
    statement: "In a salt crystal every ion is pulled by the ions of opposite charge around it and pushed by those of the same charge further out. Added up over the whole crystal, the pull wins. The result is the energy of a single pair of ions times a number that depends only on the pattern.",
    symbols: {
      U_coul: { q: "energy", meaning: "electric potential energy of one ion due to all the others", unit: "eV" },
      alpha: { q: "madelung-constant", meaning: ALPHA, min: 0, exclusiveMin: true },
      r: { q: "distance", meaning: "distance between neighbouring ions of opposite charge", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: ["e", "epsilon_0"],
    assumptions: [IONIC, "The charge of each ion is spread evenly around its centre."],
    from: [{ id: "electric-potential-energy", how: "Add up this energy for one ion and all the others. In table salt it has 6 neighbours of opposite charge at the distance r, 12 of the same charge at √2 r, 8 of opposite charge at √3 r, and so on." }],
    derivation: "For table salt this gives α = 6 − 12/√2 + 8/√3 + ⋯ (the source's equation 9.18). The sum settles down slowly, so many terms are needed. The source gives about 1.75 for this pattern (face-centred cubic, FCC) and about 1.76 for the body-centred cubic one (BCC). " + KE2,
    source: { ...S93, eq: "9.17" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "ionic-crystal-energy", name: "Potential energy of an ion in a crystal", aka: ["total potential energy of an ionic crystal"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 2,
    formula: "U = -(alpha*e^2/(4*pi*epsilon_0*r_0))*(r_0/r - (1/n)*(r_0/r)^n)",
    statement: "The ions of a salt crystal attract each other, but they repel strongly if they come too close. The energy therefore has a lowest point at one particular distance, and that is the distance at which the ions settle.",
    symbols: {
      U: { q: "energy", meaning: "total potential energy of one ion in the crystal", unit: "eV" },
      alpha: { q: "madelung-constant", meaning: ALPHA, min: 0, exclusiveMin: true },
      r_0: { q: "distance", meaning: R0, unit: "nm", min: 0, exclusiveMin: true },
      r: { q: "distance", meaning: "distance between neighbouring ions of opposite charge", unit: "nm", min: 0, exclusiveMin: true },
      n: { q: "repulsion-constant", meaning: N_REP, min: 1, exclusiveMin: true },
    },
    constants: ["e", "epsilon_0"],
    assumptions: [IONIC, "The repulsion between ions that are too close is described by the simple formula A/rⁿ. A and n are chosen to fit measurements."],
    from: [
      { id: "madelung-energy", how: "This is the attraction. The source adds a repulsion A/rⁿ, which comes from the exclusion principle for the inner electrons of the ions." },
      { id: "force-from-potential-energy", how: "At the equilibrium distance r₀ there is no net force, so dU/dr = 0. That fixes A in terms of r₀ and n." },
    ],
    derivation: "The source finds A = αe²r₀ⁿ⁻¹/(4πε₀n) and puts it back into the sum of attraction and repulsion. The repulsion on its own, U_ex = A/rⁿ (its equation 9.19), does not have an entry of its own in this set.",
    source: { ...S93, eq: "9.23" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "ionic-crystal-dissociation-energy", name: "Dissociation energy of an ionic crystal", aka: ["lattice energy", "dissociation energy of a solid"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 1,
    formula: "U_diss = alpha*(e^2/(4*pi*epsilon_0*r_0))*(1 - 1/n)",
    statement: "This is the energy needed to take a salt crystal apart into separate ions, counted for each pair of ions. It is larger when the ions sit closer together.",
    symbols: {
      U_diss: { q: "energy", meaning: "energy needed for each pair of ions, one positive and one negative", unit: "eV", min: 0 },
      alpha: { q: "madelung-constant", meaning: ALPHA, min: 0, exclusiveMin: true },
      r_0: { q: "distance", meaning: R0, unit: "nm", min: 0, exclusiveMin: true },
      n: { q: "repulsion-constant", meaning: N_REP, min: 1, exclusiveMin: true },
    },
    constants: ["e", "epsilon_0"],
    assumptions: [IONIC, "The ions are at their equilibrium separation."],
    from: [{ id: "ionic-crystal-energy", how: "Its lowest value, at r = r₀, is −α(e²/(4πε₀r₀))(1 − 1/n). The energy needed to separate the ions is the same amount with a plus sign." }],
    derivation: KE2 + " For a whole mole of salt, the source multiplies by 23.052 kcal/mol for each eV per ion pair, and gets 182 kcal/mol, or 760 kJ/mol. The value found by experiment is 787 kJ/mol.",
    example: {
      title: "Dissociation energy of a table salt (NaCl) crystal", where: "Section 9.3, worked example \"The Dissociation Energy of Salt\"",
      given: { alpha: [1.75, ""], r_0: [0.280, "nm"], n: [8, ""] }, constants: EPS, find: "U_diss", answer: [7.88, "eV"], sig: 3,
      note: "The source prints the energy of the ion pair, −7.88 eV, and then uses it without the minus sign as the dissociation energy.",
    },
    source: { ...S93, eq: "9.25" },
    checks: { reread: REREAD_2 },
  },
  // ---- free electrons in metals ----
  {
    id: "free-electron-energy-levels", name: "Energy levels of a free electron in a metal cube", aka: ["particle in a three-dimensional box"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 2,
    formula: "E = (pi^2*hbar^2/(2*m_e*L^2))*(n_1^2 + n_2^2 + n_3^2)",
    statement: "A free electron in a block of metal is like a particle in a box, with one whole number for each of the three directions. In a block that you can hold in your hand the levels lie extremely close together.",
    symbols: {
      E: { q: "energy", meaning: "energy of the electron", min: 0 },
      L: { q: "length", meaning: "length of the edge of the cube", min: 0, exclusiveMin: true },
      n_1: { q: "quantum-number", meaning: "quantum number for the motion along the first direction (1, 2, 3, …)", min: 1, whole: "any" },
      n_2: { q: "quantum-number", meaning: "quantum number for the motion along the second direction (1, 2, 3, …)", min: 1, whole: "any" },
      n_3: { q: "quantum-number", meaning: "quantum number for the motion along the third direction (1, 2, 3, …)", min: 1, whole: "any" },
    },
    constants: ["hbar", "m_e"],
    assumptions: [FREE, "The piece of metal is a cube, with the same length L in all three directions."],
    from: [
      { id: "schrodinger-equation-time-independent", how: "Write it for three directions, with no potential energy inside the cube. The solution is the product of three wave functions of a particle in a box." },
      { id: "box-energy-levels", how: "Each of the three directions adds the energy of a particle in a box of length L." },
    ],
    derivation: "Each set of three numbers belongs to two quantum states, one for each direction of the electron's spin.",
    example: {
      title: "Lowest energy of an electron in a metal cube with an edge of 2.0 cm", where: "Section 9.4, worked example \"Energy of a Metal Cube\"",
      given: { L: [2.00e-2, "m"], n_1: [1, ""], n_2: [1, ""], n_3: [1, ""] }, constants: { hbar: 1.05e-34, m_e: 9.11e-31 }, find: "E", answer: [4.48e-34, "J"], sig: 3,
    },
    source: { ...S94, eq: "9.28 (the electron's mass is printed there as m, and in the worked example as mₑ)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "density-of-states-electrons", name: "Density of states of free electrons", aka: ["electron density of states of a metal"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 3,
    formula: "g = (pi*V/2)*(8*m_e/h^2)^(3/2)*E^(1/2)",
    statement: "A block of metal has so many energy levels for its electrons that it is easier to count them in small ranges of energy. The density of states says how many states there are for each unit of energy. It grows with the square root of the energy, so there is more room at high energies than at low ones.",
    symbols: {
      g: { q: "density-of-states", meaning: "density of states at the energy E. Multiplied by a small range of energies, it gives the number of states in that range", unit: "1/eV", min: 0 },
      V: { q: "volume", meaning: "volume of the solid", unit: "cm^3", min: 0, exclusiveMin: true },
      E: { q: "energy", meaning: "energy of the states", unit: "eV", min: 0 },
    },
    constants: ["h", "m_e"],
    assumptions: [FREE, "The solid is three-dimensional and large enough for the levels to be counted as if they were continuous."],
    from: [{ id: "free-electron-energy-levels", how: "Each state is a point with whole-number coordinates (n₁, n₂, n₃). Count the points up to an energy E, with two directions of spin for each, and take the derivative with respect to E." }],
    derivation: "In section 9.4 the source only gives the result, and says that it follows from solving Schrödinger's equation in three dimensions. The count is in its solution to a challenge problem at the end of the chapter: N = 2 × (1/8) × (4/3)πR³, where R² = n₁² + n₂² + n₃². The formula tells how many states there are, not whether they are filled.",
    source: { ...S94, eq: "9.29" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "fermi-energy", name: "Fermi energy", aka: ["Fermi level"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 2,
    formula: "E_F = (h^2/(8*m_e))*(3*N/(pi*V))^(2/3)",
    statement: "The electrons in a metal cannot all share the lowest energy, so they fill the levels from the bottom up. The Fermi energy is the energy of the highest level that is filled at absolute zero. It depends only on how closely packed the electrons are.",
    symbols: {
      E_F: { q: "energy", meaning: "Fermi energy", unit: "eV", min: 0 },
      N: { q: "number-of-electrons", meaning: "number of conduction electrons in the metal", min: 0, exclusiveMin: true },
      V: { q: "volume", meaning: "volume of the metal", min: 0, exclusiveMin: true },
    },
    constants: ["h", "m_e"],
    assumptions: [FREE, PAULI, ZERO_K],
    from: [{ id: "density-of-states-electrons", how: "At absolute zero the electrons occupy the states with the lowest energies, one electron in each, up to E_F. The source describes this filling and then quotes the formula as the result of the theory, without the steps." }],
    derivation: "N/V is the number of conduction electrons in each unit of volume. The source's table lists it for some metals, in units of 10²⁸ per cubic metre, with the Fermi energy: aluminium 18.1 (11.7 eV), copper 8.47 (7.00 eV), gold 5.90 (5.53 eV) and silver 5.86 (5.49 eV).",
    example: {
      title: "Fermi energy of silver", where: "Section 9.4, worked example \"Fermi Energy of Silver\"",
      given: { N: [5.86e28, ""], V: [1, "m^3"] }, constants: { h: 6.626e-34, m_e: 9.11e-31 }, find: "E_F", answer: [8.81e-19, "J"], sig: 3,
      note: "The source prints 8.8133946 × 10⁻¹⁹ J and gives it as 5.49 eV; it is nearer to 5.50 eV. The answer belongs to 5.86 × 10²⁸ electrons per cubic metre, the number in its question. The 5.56 × 10²⁸ in its printed working does not give this answer.",
    },
    source: { ...S94, eq: "9.31" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "fermi-temperature", name: "Fermi temperature", aka: [], kind: "definition", form: "calculable",
    subject: "matter", topic: "solids", level: 1,
    formula: "T_F = E_F/k_B",
    statement: "The Fermi temperature turns the Fermi energy into a temperature: the one at which the thermal energy would be as large as the Fermi energy. For metals it is tens of thousands of kelvins or more, far above room temperature.",
    symbols: {
      T_F: { q: "temperature", meaning: "Fermi temperature, in kelvins", min: 0 },
      E_F: { q: "energy", meaning: "Fermi energy", unit: "eV", min: 0 },
    },
    constants: ["k_B"],
    assumptions: ["This is an effective temperature. The metal itself is not that hot."],
    from: [{ id: "fermi-energy", how: "Divide the Fermi energy by the Boltzmann constant." }],
    example: {
      title: "Fermi temperature of silver", where: "Section 9.4, worked example \"Fermi Energy of Silver\"",
      given: { E_F: [8.79e-19, "J"] }, constants: { k_B: 1.38e-23 }, find: "T_F", answer: [6.37e4, "K"], sig: 3,
      note: "The source puts in 8.79 × 10⁻¹⁹ J, which is its rounded 5.49 eV turned back into joules, not the 8.81 × 10⁻¹⁹ J it worked out just before.",
    },
    source: { ...S94, eq: "9.32" },
    checks: { reread: REREAD_2 },
  },
  // ---- semiconductor devices and superconductors ----
  {
    id: "diode-current", name: "Current through a diode", aka: ["current versus bias voltage across a p-n junction"], kind: "derived", form: "calculable",
    subject: "matter", topic: "solids", level: 2,
    formula: "I_net = I_0*(exp(e*V_b/(k_B*T)) - 1)",
    statement: "A diode is a one-way valve for electric current. In one direction, a small rise in the voltage makes the current many times larger. In the other direction, only a tiny current flows, whatever the voltage.",
    symbols: {
      I_net: { q: "current", meaning: "net current through the diode" },
      I_0: { q: "current", meaning: "reverse saturation current: the size of the tiny current that flows when the voltage is the other way round", min: 0, exclusiveMin: true },
      V_b: { q: "electric-potential", meaning: "bias voltage, the voltage applied across the diode: positive in the forward direction, negative in the reverse direction" },
      T: { q: "temperature", meaning: "temperature of the diode, on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
    },
    constants: ["e", "k_B"],
    assumptions: [
      "In the forward direction the positive side of the battery is connected to the p-type material, and in the reverse direction to the n-type material.",
      "The reverse voltage is less than the breakdown voltage. Beyond it the atoms in the material are ionised, and an avalanche of current flows.",
    ],
    from: [{ id: "maxwell-boltzmann-distribution", how: "According to this distribution, the electrons with enough energy to cross the potential barrier V of the junction are a fraction proportional to e^(−eV/(k_B T)). A forward voltage V_b lowers the barrier, which multiplies the current by e^(eV_b/(k_B T))." }],
    derivation: "With no voltage applied, the current of the majority carriers is I₀. Heat always frees a few carriers of the other kind, the minority carriers, and they carry the same current I₀ the opposite way, whatever the voltage. Subtracting it gives the −1. For a large reverse voltage the net current is close to −I₀. In the formula, the e that is raised to a power is the base of the natural logarithm, and the e beside V_b is the elementary charge.",
    source: { ...S97, eq: "9.36" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "transistor-current-gain", name: "Current gain of a transistor", aka: ["current gain"], kind: "definition", form: "calculable",
    subject: "matter", topic: "solids", level: 1,
    formula: "I_c = beta*I_B",
    statement: "In a junction transistor a small current controls a much larger one. The current gain is how many times larger it is. This is how a transistor amplifies a signal.",
    symbols: {
      I_c: { q: "current", meaning: "collector current: the large current that is controlled", min: 0 },
      beta: { q: "current-gain", meaning: "current gain of the transistor", min: 0 },
      I_B: { q: "current", meaning: "base current: the small current that controls the other one", unit: "mA", min: 0 },
    },
    constants: [],
    assumptions: ["The transistor is a junction transistor, with an emitter, a base and a collector."],
    from: [],
    source: { ...S97, eq: "9.37" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "critical-magnetic-field", name: "Critical magnetic field of a superconductor", aka: ["critical field"], kind: "law", form: "calculable",
    subject: "matter", topic: "solids", level: 1,
    formula: "B_c = B_c_0*(1 - (T/T_c)^2)",
    statement: "A magnetic field that is too strong destroys superconductivity. The strongest field that a superconductor can stand is largest at absolute zero, and falls to nothing as the material warms up to its critical temperature.",
    symbols: {
      B_c: { q: "magnetic-field", meaning: "critical magnetic field at the temperature T: the largest applied field in which the material stays superconducting", min: 0 },
      B_c_0: { q: "magnetic-field", meaning: "critical magnetic field at absolute zero, which the source writes as B_c(0)", min: 0, exclusiveMin: true },
      T: { q: "temperature", meaning: "temperature of the material, on the absolute scale (kelvin); not above T_c", min: 0 },
      T_c: { q: "temperature", meaning: "critical temperature, in kelvins: the temperature below which the material is superconducting", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The source says that this describes the change with temperature approximately.", "The temperature is not above the critical temperature. Above it the material is not superconducting."],
    from: [],
    derivation: "The source gives the formula without deriving it. Its table lists, among others, aluminium with 1.2 K and 0.011 T, lead with 7.2 K and 0.080 T, niobium with 9.3 K and 0.20 T, and the alloy niobium-titanium with 9.3 K and 15 T: first the critical temperature, then the critical field at absolute zero.",
    example: {
      title: "Critical field of niobium in liquid helium", where: "Section 9.8, worked example \"Niobium Wire\"",
      given: { B_c_0: [0.20, "T"], T: [4.2, "K"], T_c: [9.3, "K"] }, find: "B_c", answer: [0.16, "T"], sig: 2,
      note: "A current of 300 A makes a field of 0.24 T at the surface of the wire in the source's example. That is more than 0.16 T, so the wire does not stay superconducting.",
    },
    source: { ...S98, eq: "9.39" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "selection-rule-rotational", name: "Selection rule for the rotation of a molecule", aka: ["selection rule for rotational transitions"], kind: "law", form: "statement",
    subject: "matter", topic: "molecules", level: 1,
    formula: "mag(Delta_l) = 1",
    statement: "When a molecule absorbs or gives off light, its rotation can change by only one level at a time, up or down.",
    symbols: {
      Delta_l: { q: "quantum-number", meaning: "change in the rotational quantum number l of the molecule: +1 or −1" },
    },
    constants: [],
    assumptions: [DIATOMIC, DIPOLE, "The change comes from light or other electromagnetic radiation that is absorbed or given off (an electric dipole transition)."],
    from: [{ id: "rotational-energy-molecule", how: "It gives the levels, numbered by l, between which the molecule can change." }],
    derivation: "The source prints the rule as Δl = ±1 and quotes it from a more detailed study, without deriving it. Because of the rule, only the steps between neighbouring levels show up in the spectrum of the molecule.",
    source: { ...S92, eq: "9.10" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "selection-rule-vibrational", name: "Selection rule for the vibration of a molecule", aka: ["selection rule for vibrational transitions"], kind: "law", form: "statement",
    subject: "matter", topic: "molecules", level: 1,
    formula: "mag(Delta_n) = 1",
    statement: "When a molecule absorbs or gives off light, its vibration can change by only one level at a time, up or down. Its rotation changes by one level in the same step.",
    symbols: {
      Delta_n: { q: "quantum-number", meaning: "change in the vibrational quantum number n of the molecule: +1 or −1" },
    },
    constants: [],
    assumptions: [DIATOMIC, DIPOLE, "The change comes from light or other electromagnetic radiation that is absorbed or given off (an electric dipole transition)."],
    from: [
      { id: "vibrational-energy-molecule", how: "It gives the levels, numbered by n, between which the molecule can change." },
      { id: "selection-rule-rotational", how: "The source applies both rules together: when n changes by 1, l changes by 1 as well." },
    ],
    derivation: "The source prints the rule as Δn = ±1 and quotes it from a more detailed study, without deriving it. The two rules together explain the two groups of lines in the spectrum of hydrogen chloride. In both groups the vibration goes from n = 0 to n = 1. In one group the rotation goes up by one level, and in the other it goes down.",
    source: { ...S92, eq: "9.13" },
    checks: { reread: REREAD_2 },
  },
];
