// What the foundations turn into under a stated condition: Coulomb's law is what Gauss's law gives for charges at rest. These links
// run from the deeper law outwards. They are kept apart from an entry's `from`, which follows the order in which its book
// builds it up, because the two often run opposite ways: a book may build Gauss's law from Coulomb's. A link stands here
// only if a source was read that makes the step. Laws found by measurement get no link just to fill a gap.

export type SpecialCase = {
  id: string; // the entry that is the special case
  of: string; // the deeper entry it follows from
  when: string; // the condition
  how: string; // what happens to the deeper equation then
  ref: string;
  where: string;
};

const EINSTEIN_GRAVITY = "chapter \"La teoría de Einstein de la gravitación\"";

export const SPECIAL_CASES_DATE = "2026-12-24";

export const SPECIAL_CASES: SpecialCase[] = [
  // Electromagnetism
  { id: "gauss-law", of: "maxwell-gauss-electric", when: "always: it is the same law", how: "Gauss's law is the first of Maxwell's four equations.", ref: "openstax-up2", where: "Section 16.1, under \"Maxwell's Equations\"" },
  { id: "coulombs-law", of: "maxwell-gauss-electric", when: "the charges are points and stay at rest", how: "The field of a point charge is the same in all directions. Gauss's law for a sphere round it gives E = q/(4πε₀r²), and a second charge feels this field.", ref: "jonsson-em2", where: "lecture 1, \"Från Gauss lag till Coulombs lag\"" },
  { id: "electric-field", of: "lorentz-force", when: "the charge is at rest, or there is no magnetic field", how: "The magnetic part of the force is zero, and F = qE is left.", ref: "openstax-up2", where: "Section 16.1, under \"Maxwell's Equations\", on the Lorentz force" },
  { id: "magnetic-force-charge", of: "lorentz-force", when: "there is no electric field", how: "The electric part of the force is zero, and F = qv × B is left.", ref: "openstax-up2", where: "Section 16.1, under \"Maxwell's Equations\", on the Lorentz force" },
  { id: "amperes-law", of: "maxwell-ampere", when: "the electric field does not change with time", how: "The displacement current is zero, so only the real current makes a magnetic field.", ref: "seago-em", where: "part \"Electromagnetism\", \"Displacement Current\"" },
  { id: "faradays-law", of: "maxwell-faraday", when: "always: it is the same law, written for the emf round a circuit", how: "The left side of Maxwell's equation is the work done on each unit of charge that goes round once, which is the emf. A coil of N turns has N times this emf.", ref: "openstax-up2", where: "Section 13.4, Induced Electric Fields, and for the N turns Section 13.1" },
  { id: "field-from-potential", of: "maxwell-faraday", when: "the magnetic field does not change with time", how: "The electric field does no net work round a closed path, so it is the slope of a potential.", ref: "seago-em", where: "part \"Electromagnetism\", \"Connection to the Magnetic Vector Potential\"" },
  { id: "potential-from-field", of: "maxwell-faraday", when: "the magnetic field does not change with time", how: "The electric field then does no net work round a closed path, so each point can be given a potential.", ref: "openstax-up2", where: "Section 13.4, Induced Electric Fields" },
  { id: "law-of-reflection", of: "maxwell-faraday", when: "light meets a smooth boundary", how: "Faraday's law makes the part of the electric field along the boundary the same on both sides. This must hold at every point and time, which fixes the angle of the reflected wave.", ref: "seago-em", where: "part \"Light at Boundaries: Reflection and Refraction\", \"Snell's Law\", and part \"Electromagnetism\", \"Boundary Conditions\"" },
  { id: "snells-law", of: "maxwell-faraday", when: "light passes a smooth boundary between two clear materials", how: "Faraday's law makes the part of the electric field along the boundary the same on both sides. This must hold at every point and time, which fixes the angle of the wave that goes through.", ref: "seago-em", where: "part \"Light at Boundaries: Reflection and Refraction\", \"Snell's Law\", and part \"Electromagnetism\", \"Boundary Conditions\"" },
  { id: "conservation-of-charge", of: "maxwell-ampere", when: "always: Maxwell's equations allow nothing else", how: "The divergence of a curl is always zero. Applied to the Ampère-Maxwell law, with Gauss's law for the charge, this says that charge is neither made nor lost.", ref: "seago-em", where: "part \"Electromagnetism\", \"Displacement Current\", \"Maxwell's Equations\"" },
  { id: "kirchhoff-junction-rule", of: "conservation-of-charge", when: "no charge piles up where the wires meet", how: "Whatever charge flows into the junction must flow out of it.", ref: "openstax-up2", where: "Section 10.3, \"Kirchhoff's First Rule\"" },
  { id: "thomson-cross-section", of: "lorentz-force", when: "light shakes a free electron that stays slow", how: "Only the electric part of the force matters. The electron swings in step with the light and radiates. With the formula for the power that a shaken charge sends out, this power divided by the intensity of the light is an area.", ref: "tissino-radiative", where: "notes of 26 March and 1 April, \"Thomson scattering\"" },

  // General relativity
  { id: "gravitation", of: "einstein-field-equation", when: "gravity is weak and steady, and matter moves slowly", how: "The field equation turns into Poisson's equation, the one that Newton's gravity obeys.", ref: "rubilar-rg", where: `${EINSTEIN_GRAVITY}, "Ecuaciones de campo de Einstein"` },
  { id: "gravitation", of: "geodesic-equation", when: "gravity is weak and steady, and the body moves slowly", how: "The path through bent space-time becomes the motion that Newton's force gives.", ref: "rubilar-rg", where: `${EINSTEIN_GRAVITY}, "Límite Newtoniano"` },
  { id: "schwarzschild-radius", of: "schwarzschild-metric", when: "the metric is followed inwards to the distance where its time part reaches zero", how: "This happens at 2GM/c² from the centre, where the metric in this form breaks down.", ref: "rubilar-rg", where: `${EINSTEIN_GRAVITY}, "Solución de Schwarzschild Exterior"` },
  { id: "friedmann-acceleration-equation", of: "einstein-field-equation", when: "matter is spread evenly, with no special place or direction", how: "The field equation shrinks to a few equations for the scale factor. The one for the time part gives this one.", ref: "rubilar-rg", where: "chapter \"Elementos de Cosmología\", \"Ecuaciones de Einstein\" (LaTeX label a1)" },
  { id: "hubble-law", of: "redshift-scale-factor", when: "the galaxy is near enough for its light to have travelled only a short time", how: "The scale factor then grows in proportion to the time, so the redshift grows in proportion to the distance.", ref: "tissino-astro", where: "notes of 10 October, \"A derivation of the Hubble law\"" },

  // Special relativity
  { id: "time-dilation", of: "lorentz-transformation-time", when: "the clock stays at one place in its own frame", how: "The term with the position drops out, and only the Lorentz factor is left.", ref: "openstax-up3", where: "Section 5.5, worked example \"Using the Lorentz Transformation for Time\"" },
  { id: "length-contraction", of: "lorentz-transformation-position", when: "an observer who sees the object move notes where both ends are at the same time", how: "The term with the time drops out, and only the Lorentz factor is left.", ref: "openstax-up3", where: "Section 5.5, worked example \"Using the Lorentz Transformation for Length\"" },

  // Quantum mechanics
  { id: "schrodinger-equation-time-dependent", of: "dirac-equation", when: "the particle is much slower than light and its spin does not matter", how: "Two of the four parts of the wave become very small. The other two obey the Pauli equation, which without a magnetic field is Schrödinger's equation.", ref: "tissino-tp", where: "file apr06, \"Nonrelativistic limit of the Dirac equation\"" },
  { id: "newton-second-law", of: "ehrenfest-momentum", when: "the position is spread over a region so small that the force hardly changes across it", how: "The average momentum changes at the rate given by the average force. With so small a spread, the average force is the force at the average position.", ref: "zheltonozhskii-qm1", where: "lecture 11, \"Ehrenfest theorem and classical limit\"" },
  { id: "de-broglie-frequency", of: "schrodinger-equation-time-dependent", when: "the particle has one definite energy", how: "The wave function then has the factor exp(−iEt/ħ), which turns at the steady rate E/ħ. That is the frequency E/h.", ref: "seago-pqm", where: "part \"Dynamics\", \"Time Evolution of the Energy Eigenstates\"" },
  { id: "uncertainty-position-momentum", of: "probability-from-wave-function", when: "always: it holds for every wave function", how: "The spread of a quantity is worked out from the wave function. Position and momentum do not commute (XP − PX = iħ), and with this rule the product of the two spreads can never be smaller than ħ/2.", ref: "zheltonozhskii-qm1", where: "lecture 12, \"Uncertainty principle\"" },
  { id: "hydrogen-energy-levels", of: "schrodinger-equation-time-independent", when: "one electron is held by the electric pull of a proton", how: "Only certain energies give a wave function that fits. They are the same as in Bohr's older model.", ref: "openstax-up3", where: "Section 8.1, equation 8.3" },
  { id: "energy-quanta-oscillator", of: "quantum-oscillator-energy", when: "only the energy taken in or given out counts", how: "The levels are evenly spaced, hf apart, so energy comes and goes in whole steps of hf, as Planck had assumed.", ref: "openstax-up3", where: "Section 7.5, after equation 7.58" },
  { id: "spin-angular-momentum", of: "dirac-equation", when: "the particle obeys the Dirac equation, as an electron does", how: "The equation has the spin built in: its solutions carry an angular momentum of their own with s = ½.", ref: "seago-qt", where: "chapter \"Dirac Equation\", \"Rest Frame Solutions\", \"Spin\"" },

  // Statistical mechanics
  { id: "second-law-entropy", of: "boltzmann-entropy", when: "always: it says what is overwhelmingly likely", how: "Systems change towards the states with the most arrangements. States that go the other way are so rare that they have probably never happened.", ref: "seago-stat", where: "chapter \"Non Equilibrium Processes\", \"The Reversibility Paradox\"" },
  { id: "third-law-of-thermodynamics", of: "boltzmann-entropy", when: "a perfect crystal is at absolute zero", how: "It has only one arrangement, and the logarithm of 1 is zero. A small change cannot supply the fixed amount of energy needed to leave that state, so the entropy does not change there.", ref: "seago-thermal", where: "section \"The Third Law of Thermodynamics\", \"Planck's Statement of the Third Law\" and \"Quantum Statement of the Third Law\"" },
  { id: "maxwell-boltzmann-distribution", of: "boltzmann-distribution-levels", when: "the particles form an ideal gas and move freely", how: "All the energy is kinetic energy, ½mv². Counting the directions a speed can have adds the factor v².", ref: "seago-thermal", where: "\"Classical Ideal Gas\", \"Maxwell-Boltzmann Distribution\"" },
  { id: "average-molecular-kinetic-energy", of: "equipartition", when: "the particles move freely in three directions", how: "Each direction holds ½k_B T on average, which makes 3⁄2 k_B T.", ref: "seago-thermal", where: "\"Classical Ideal Gas\", \"Equipartition\"" },
  { id: "ideal-gas-law-molecules", of: "pressure-partition-function", when: "the particles do not act on each other", how: "The partition function then grows as the volume to the power N, and its logarithm gives P = Nk_B T/V.", ref: "seago-stat", where: "chapter \"Interactions in Classical Fluids\", \"Recovery of Ideal Gas\"" },
];
