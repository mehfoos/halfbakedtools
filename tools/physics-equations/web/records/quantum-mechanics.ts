// Quantum mechanics. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S71 = { ref: "openstax-up3", section: "7.1 Wave Functions", url: UP3 + "7-1-wave-functions" };
const S72 = { ref: "openstax-up3", section: "7.2 The Heisenberg Uncertainty Principle", url: UP3 + "7-2-the-heisenberg-uncertainty-principle" };
const S73 = { ref: "openstax-up3", section: "7.3 The Schrödinger Equation", url: UP3 + "7-3-the-schrodinger-equation" };
const S74 = { ref: "openstax-up3", section: "7.4 The Quantum Particle in a Box", url: UP3 + "7-4-the-quantum-particle-in-a-box" };
const S75 = { ref: "openstax-up3", section: "7.5 The Quantum Harmonic Oscillator", url: UP3 + "7-5-the-quantum-harmonic-oscillator" };
const S76 = { ref: "openstax-up3", section: "7.6 The Quantum Tunneling of Particles through Potential Barriers", url: UP3 + "7-6-the-quantum-tunneling-of-particles-through-potential-barriers" };

const ONE_LINE = "The particle moves along one line. In two or three dimensions the source adds up over an area or a volume instead.";
const ALONG_X = "The particle moves along one line, the x-axis.";
const SLOW = "The particle is not relativistic: its kinetic energy is p²/(2m).";
const COMPLEX = "Wave functions are usually complex: they contain the imaginary unit i. The source therefore writes the square |Ψ|² as Ψ*Ψ, where Ψ* is Ψ with every i replaced by −i. That product is always a real number.";
const WHOLE_LINE = "The sum runs over the whole line, from minus infinity to plus infinity. The source prints these limits on the integral sign.";
const BOX = "The box is an infinite square well: the potential energy is zero from x = 0 to x = L and infinite outside, so the walls are hard and the particle never gets past them.";
const SPREAD = "An uncertainty is a spread of possible values. In its hydrogen example the source takes it to be the standard deviation.";
const NOT_THE_TOOL = "The limit has nothing to do with the quality of the measuring instruments. It would remain with perfect ones.";
const MANY = "The sine repeats, so many values fit the same numbers.";
const BARRIER = "The barrier is square: the potential energy is U₀ over the width of the barrier and zero on both sides of it.";
const LOW_ENERGY = "The energy of the particle is less than the height of the barrier, E < U₀.";

export const QUANTUM_MECHANICS: Entry[] = [
  {
    id: "probability-from-wave-function", name: "Probability from the wave function", aka: ["Born interpretation"], kind: "law", form: "statement",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "P = integral(mag(Psi)^2, x, x, x + Delta_x)",
    statement: "The wave function does not say where a particle is, only where it is likely to be found. Square its size at every place in an interval and add up the results over the interval: that is the probability of finding the particle there.",
    symbols: {
      P: { q: "probability", meaning: "probability that the particle is found between x and x + Δx at time t" },
      Psi: { q: "wave-function", meaning: "wave function of the particle, which depends on the position x and the time t" },
      x: { q: "position", meaning: "position along the line; the interval starts at x" },
      Delta_x: { q: "distance", meaning: "length of the interval" },
    },
    constants: [],
    assumptions: [ONE_LINE, "The wave function is normalised: the probabilities for the whole line add up to 1."],
    from: [],
    derivation: "The source states this as an interpretation, not as something derived. It is led to it by light: where the square of the electric field is large, more photons arrive. |Ψ|² is the probability for each unit of length, called the probability density, so for a very narrow interval P = |Ψ|² dx. If Ψ hardly changes over the interval, P is about |Ψ|² Δx. " + COMPLEX,
    source: { ...S71, eq: "7.3 (for a very narrow interval, 7.1 and 7.5)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-function-normalization", name: "Normalisation of a wave function", aka: ["normalization condition", "normalisation condition"], kind: "derived", form: "statement",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "integral(mag(Psi)^2, x) = 1",
    statement: "The particle must be somewhere. So the probabilities of finding it at all the possible places have to add up to exactly 1. This condition sets the overall size of a wave function.",
    symbols: {
      Psi: { q: "wave-function", meaning: "wave function of the particle" },
      x: { q: "position", meaning: "position along the line" },
    },
    constants: [],
    assumptions: [ONE_LINE, WHOLE_LINE],
    from: [{ id: "probability-from-wave-function", how: "Take the whole line as the interval. The probability of finding the particle somewhere is 1." }],
    derivation: "A wave function has to be normalised before it is used to make predictions. The source does this by multiplying it by a constant and choosing the constant so that the total is 1. For a constant wave function in a tube of length L the constant is √(1/L).",
    solved: [{ entry: "box-wave-function", when: "Particle in a box: the condition gives the factor √(2/L)" }],
    source: { ...S71, eq: "7.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "expectation-value-position", name: "Expectation value of the position", aka: ["average position"], kind: "definition", form: "statement",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "mean(x) = integral(x*mag(Psi)^2, x)",
    statement: "Take a large number of particles that all have the same wave function and measure where each one is. The average of the results is the expectation value. Each position counts in proportion to how likely it is.",
    symbols: {
      x: { q: "position", meaning: "position along the line. With a bar over it: its expectation value, which the source writes as ⟨x⟩" },
      Psi: { q: "wave-function", meaning: "wave function of the particle" },
    },
    constants: [],
    assumptions: ["The particle moves along one line.", WHOLE_LINE, "The wave function is normalised."],
    from: [{ id: "probability-from-wave-function", how: "The factor |Ψ|² dx is the probability of finding the particle in a very narrow interval at x. Multiply it by x and add up over all positions." }],
    derivation: COMPLEX + " The source usually prints this formula with x between the two: ⟨x⟩ = ∫ Ψ* x Ψ dx (its equation 7.7). The order matters for other quantities. For the momentum, x is replaced by the operator −iħ d/dx, which acts on the Ψ to its right (equation 7.9). For a particle in a box of length L the average position is L/2 in every state (equation 7.47).",
    source: { ...S71, eq: "7.6 (written with |Ψ|² for Ψ*Ψ, as in the worked example \"Expectation Value (Part I)\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "uncertainty-position-momentum", name: "Uncertainty principle for position and momentum", aka: ["Heisenberg's uncertainty principle", "Heisenberg uncertainty principle"], kind: "law", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 1,
    formula: "Delta_x*Delta_p >= hbar/2",
    calc: { formula: "Delta_x*Delta_p = hbar/2", note: "The calculator gives the limiting case, where the product is as small as it can be. The uncertainty it works out is the smallest possible one." },
    statement: "A particle cannot have both an exact position and an exact momentum. The better one of them is known, the less can be known about the other. Because the Planck constant is so small, this does not show in everyday objects.",
    symbols: {
      Delta_x: { q: "distance", meaning: "uncertainty in the position of the particle", min: 0, exclusiveMin: true },
      Delta_p: { q: "momentum", meaning: "uncertainty in the momentum of the particle, along the same direction", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: ["The position and the momentum are measured along the same direction, at the same time.", SPREAD, NOT_THE_TOOL],
    from: [],
    derivation: "The source states the principle and says that it can be derived in a more advanced course. It makes it plausible with waves: a wave with one exact wavelength, and so one exact momentum, is spread out over the whole line. To confine it to a short stretch, waves of many wavelengths have to be added together. A bell-shaped (Gaussian) wave function reaches the smallest possible product, ħ/2.",
    example: {
      title: "How well the position of an electron can be known if its speed is known to within 1.0 × 10⁻³ m/s", where: "Section 7.2, worked example \"The Uncertainty Principle Large and Small\"",
      given: { Delta_p: [9.1e-34, "kg*m/s"] }, find: "Delta_x", answer: [5.8, "cm"], sig: 2,
      note: "The source first works out the uncertainty in the momentum, 9.1 × 10⁻³¹ kg × 1.0 × 10⁻³ m/s. For a 6.0 kg bowling ball it finds 8.8 × 10⁻³³ m in the same way, which is far too small to measure.",
    },
    source: { ...S72, eq: "7.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "uncertainty-energy-time", name: "Uncertainty principle for energy and time", aka: ["energy-time uncertainty principle"], kind: "law", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 1,
    formula: "Delta_E*Delta_t >= hbar/2",
    calc: { formula: "Delta_E*Delta_t = hbar/2", note: "The calculator gives the limiting case, where the product is as small as it can be." },
    statement: "A state that lasts only a short time cannot have an exact energy. The shorter it lasts, the wider the spread in its energy.",
    symbols: {
      Delta_E: { q: "energy", meaning: "uncertainty in the energy of the state", unit: "eV", min: 0, exclusiveMin: true },
      Delta_t: { q: "time", meaning: "uncertainty in the lifetime of the state. The source's examples put the lifetime itself here", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: ["ΔE and Δt belong to the same quantum state."],
    from: [],
    derivation: "The source states this principle next to the one for position and momentum and says that it does not follow in the same way. Its reason is that the energy of a state goes with a frequency, and a frequency can only be measured well over many cycles. The light from atoms shows the effect: states that decay quickly give broad spectral lines, and states that last give narrow ones.",
    source: { ...S72, eq: "7.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "schrodinger-equation-time-dependent", name: "Schrödinger's time-dependent equation", aka: ["Schrödinger equation", "Schrödinger wave equation"], kind: "law", form: "statement",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "-hbar^2/(2*m)*pderiv2(Psi, x) + U*Psi = i*hbar*pderiv(Psi, t)",
    statement: "This equation says how a wave function changes from moment to moment. It plays the part in quantum mechanics that Newton's second law plays for everyday objects: once the potential energy is known, it gives the wave function, and with it the places where the particle is likely to be.",
    symbols: {
      m: { q: "mass", meaning: "mass of the particle" },
      Psi: { q: "wave-function", meaning: "wave function, which depends on the position x and the time t" },
      x: { q: "position", meaning: "position along the line" },
      U: { q: "energy", meaning: "potential energy of the particle, which may depend on x and t" },
      i: { q: "imaginary-unit", meaning: "imaginary unit, the square root of −1" },
      t: { q: "time", meaning: "time" },
    },
    constants: ["hbar"],
    assumptions: [ALONG_X, SLOW],
    from: [],
    derivation: "The source does not derive the equation. It starts from light, where the wave equation corresponds to the energy E = pc of a photon, and then asks which wave equation corresponds to the energy E = p²/(2m) + U of a slow particle. This is the one it gives. Because the equation contains i, real waves such as A sin(kx − ωt) do not solve it. For a free particle a solution is Ψ = A e^(i(kx − ωt)).",
    solved: [
      { entry: "schrodinger-equation-time-independent", when: "The potential energy does not change with time" },
    ],
    source: { ...S73, eq: "7.23" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "schrodinger-equation-time-independent", name: "Schrödinger's time-independent equation", aka: ["stationary Schrödinger equation"], kind: "derived", form: "statement",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "-hbar^2/(2*m)*deriv2(psi, x) + U*psi = E*psi",
    statement: "This is the Schrödinger equation for a state with one definite energy. For a particle that is held in place, it can only be solved for certain energies, which is why such a particle has energy levels.",
    symbols: {
      m: { q: "mass", meaning: "mass of the particle" },
      psi: { q: "wave-function", meaning: "the part of the wave function that depends only on the position x" },
      x: { q: "position", meaning: "position along the line" },
      U: { q: "energy", meaning: "potential energy of the particle at x" },
      E: { q: "energy", meaning: "total energy of the particle" },
    },
    constants: ["hbar"],
    assumptions: [
      ALONG_X, SLOW, "The potential energy depends only on the position, not on the time.",
      "ψ is continuous and does not grow without limit far away. Its slope is continuous too, except where the potential energy is infinite.",
    ],
    from: [
      { id: "schrodinger-equation-time-dependent", how: "If the potential energy does not change with time, the wave function splits into a part that depends on position and a part that depends on time: Ψ = ψ e^(−iωt). Put into the time-dependent equation, the time part cancels." },
      { id: "de-broglie-frequency", how: "The angular frequency of the time part gives the total energy, E = ħω." },
    ],
    derivation: "To get the full wave function back, multiply ψ by e^(−iEt/ħ). In such a state the probability density does not change with time, so the source calls it a stationary state.",
    solved: [
      { entry: "free-particle-energy", when: "Free particle: no force on it" },
      { entry: "box-energy-levels", when: "Particle in a box: its energies" },
      { entry: "box-wave-function", when: "Particle in a box: its wave functions" },
      { entry: "quantum-oscillator-energy", when: "Harmonic oscillator, U = ½mω²x²" },
      { entry: "tunnelling-probability", when: "Square barrier that is higher than the energy of the particle" },
    ],
    source: { ...S73, eq: "7.30" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "free-particle-energy", name: "Energy of a free particle", aka: [], kind: "derived", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 2,
    formula: "E_k = hbar^2*k^2/(2*m)",
    statement: "The energy of a particle that moves freely depends on how closely packed its matter wave is. A shorter wavelength means a larger wave number and a higher energy.",
    symbols: {
      E_k: { q: "energy", meaning: "total energy of the particle, which here is all kinetic energy", unit: "eV", min: 0 },
      k: { q: "wave-number", meaning: "wave number of the particle's matter wave, 2π divided by the wavelength", min: 0 },
      m: { q: "mass", meaning: "mass of the particle", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: ["No force acts on the particle where it moves. Its potential energy there is constant and is taken as zero.", SLOW],
    from: [{ id: "schrodinger-equation-time-independent", how: "With no potential energy, a sine wave with wave number k solves the equation. Taking its second derivative brings down k², and the equation then gives the energy." }],
    derivation: "The source finds this for the particle between the walls of a box, and checks it with de Broglie's relation p = ħk: the energy becomes p²/(2m), the kinetic energy. A problem in section 7.3 gives the same energy for a particle that is free everywhere. Such a particle can have any energy; only walls that hold it in place limit the choice.",
    source: { ...S74, eq: "7.40" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "box-energy-levels", name: "Energy levels of a particle in a box", aka: ["infinite square well", "particle in a box"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 2,
    formula: "E_n = n^2*(pi^2*hbar^2/(2*m*L^2))",
    statement: "A particle shut in between two hard walls can only have certain energies. They grow with the square of a whole number n, and the lowest one is not zero, so the particle is never at rest. The smaller the box or the lighter the particle, the further apart the levels are.",
    symbols: {
      E_n: { q: "energy", meaning: "energy of the particle in state n", unit: "eV", min: 0 },
      n: { q: "quantum-number", meaning: "energy quantum number: 1 for the ground state, 2 for the first excited state, and so on", min: 1, whole: "any" },
      m: { q: "mass", meaning: "mass of the particle", min: 0, exclusiveMin: true },
      L: { q: "distance", meaning: "width of the box, from wall to wall", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: [BOX, "The particle can move only along the line between the walls.", SLOW],
    from: [
      { id: "free-particle-energy", how: "Between the walls the particle moves freely, so its energy is ħ²k²/(2m)." },
      { id: "schrodinger-equation-time-independent", how: "The wave function that solves it must be zero at both walls. That allows only the wave numbers k = nπ/L." },
    ],
    derivation: "For a proton in a box of 1.00 × 10⁻¹⁴ m, about as wide as a nucleus, the source finds 2.05 MeV for the lowest level and 8.20 MeV for the next. The value n = 0 is left out because the wave function would then be zero everywhere. The source also writes the levels as Eₙ = n²E₁. The step from level n to the next one is (2n + 1)E₁ (its equation 7.46). For very large n the results become the same as those of everyday mechanics, which is Bohr's correspondence principle.",
    source: { ...S74, eq: "7.41" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "box-wave-function", name: "Wave function of a particle in a box", aka: ["stationary states of a particle in a box"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 3,
    formula: "psi_n = sqrt(2/L)*sin(n*pi*x/L)",
    statement: "Inside a box the matter wave is a standing wave, like that of a string held at both ends. In state n exactly n half waves fit between the walls. The square of its height shows where the particle is likely to be found.",
    symbols: {
      psi_n: { q: "wave-function", meaning: "wave function of the particle in state n, at the position x" },
      L: { q: "distance", meaning: "width of the box, from wall to wall", unit: "nm", min: 0, exclusiveMin: true, noSolve: MANY },
      n: { q: "quantum-number", meaning: "energy quantum number: how many half waves fit in the box (1, 2, 3, …)", min: 1, whole: "any", noSolve: MANY },
      x: { q: "position", meaning: "position in the box, measured from one wall: between 0 and L", unit: "nm", min: 0, noSolve: MANY },
    },
    constants: [],
    assumptions: [BOX, "x lies between 0 and L. Outside the box the wave function is zero.", "The angle inside the sine is in radians."],
    from: [
      { id: "schrodinger-equation-time-independent", how: "Inside the box, where the potential energy is zero, its solutions are sines and cosines. Being zero at x = 0 leaves only the sine, and being zero at x = L leaves only the wave numbers nπ/L." },
      { id: "wave-function-normalization", how: "The probabilities inside the box must add up to 1, which gives the factor √(2/L)." },
    ],
    derivation: "The probability density is |ψₙ|² = (2/L) sin²(nπx/L) (the source's equation 7.50). In the ground state the particle is most likely to be found near the middle of the box. In the first excited state it is never found exactly there. This is the part of the wave function that depends on position; the full one also has the factor e^(−iEₙt/ħ).",
    source: { ...S74, eq: "7.43" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "quantum-oscillator-energy", name: "Energy levels of a quantum harmonic oscillator", aka: ["quantum harmonic oscillator"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 2,
    formula: "E_n = (n + 1/2)*hbar*omega",
    statement: "Something very small that swings to and fro, such as an atom in a molecule, can only have certain energies. They are evenly spaced, and the lowest one is not zero: the oscillator can never be completely still.",
    symbols: {
      E_n: { q: "energy", meaning: "energy of the oscillator in state n", unit: "eV", min: 0 },
      n: { q: "quantum-number", meaning: "quantum number of the state: 0 for the ground state, then 1, 2, 3, …", min: 0, whole: "any" },
      omega: { q: "angular-velocity", meaning: "angular frequency of the oscillator, √(k/m), as in everyday mechanics", min: 0, exclusiveMin: true },
    },
    constants: ["hbar"],
    assumptions: ["The oscillation is harmonic: the force that pulls the particle back is proportional to its displacement, so the potential energy is ½mω²x².", ALONG_X],
    from: [
      { id: "schrodinger-equation-time-independent", how: "The source puts the potential energy ½mω²x² into this equation. It leaves the solution to a more advanced course and quotes the allowed energies." },
      { id: "elastic-potential-energy", how: "The potential energy of the oscillator is ½kx², measured from its equilibrium position." },
      { id: "spring-angular-frequency", how: "Use it to replace the force constant by k = mω²." },
    ],
    derivation: "The step from one level to the next is always ħω = hf (the source's equation 7.58), so the oscillator takes in or gives out energy in multiples of hf. The source points out that this agrees with Planck's idea of energy quanta. The energy ½ħω of the ground state fits the uncertainty principle: a particle at rest at the bottom would have an exact position and an exact momentum.",
    source: { ...S75, eq: "7.56" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "barrier-decay-constant", name: "Decay constant inside a potential barrier", aka: [], kind: "definition", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 2,
    formula: "beta = sqrt((2*m/hbar^2)*(U_0 - E))",
    statement: "Inside a barrier that is too high for a particle, its wave function does not swing up and down but dies away. β says how fast. It is larger for a heavier particle, and for one whose energy lies further below the top of the barrier.",
    symbols: {
      beta: { q: "decay-length-constant", meaning: "decay constant of the wave function inside the barrier", unit: "1/nm", min: 0 },
      m: { q: "mass", meaning: "mass of the particle", min: 0, exclusiveMin: true },
      U_0: { q: "energy", meaning: "height of the barrier: the potential energy inside it", unit: "eV", min: 0, exclusiveMin: true },
      E: { q: "energy", meaning: "total energy of the particle, less than U₀", unit: "eV", min: 0 },
    },
    constants: ["hbar"],
    assumptions: [BARRIER, LOW_ENERGY],
    from: [{ id: "schrodinger-equation-time-independent", how: "Inside the barrier it can be rearranged so that the second derivative of ψ is a positive number times ψ. That number is called β², and the solutions contain e^(−βx) and e^(+βx)." }],
    example: {
      title: "Decay constant for a 7.00 eV electron in a 10.0 eV barrier", where: "Section 7.6, worked example \"Transmission Coefficient\"",
      given: { m: [0.511, "MeV/c²"], U_0: [10.0, "eV"], E: [7.00, "eV"] }, constants: { hbar: 1.0544e-34 }, find: "beta", answer: [8.875, "1/nm"], sig: 4,
      note: "The source writes ħ as 0.1973 keV·nm/c, which is 1.0544 × 10⁻³⁴ J·s.",
    },
    source: { ...S76, eq: "7.73 (printed there for β²; in this form in the worked example \"Transmission Coefficient\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tunnelling-probability", name: "Tunnelling probability", aka: ["transmission probability", "transmission coefficient", "quantum tunnelling", "quantum tunneling"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "quantum-mechanics", level: 2,
    formula: "T = 16*(E/U_0)*(1 - E/U_0)*exp(-2*beta*L)",
    expand: { beta: { entry: "barrier-decay-constant", rename: {} } },
    statement: "A very small particle has a chance of getting through a barrier that it does not have the energy to climb over. The chance falls very steeply as the barrier gets wider. Scanning tunnelling microscopes use this to feel single atoms on a surface.",
    symbols: {
      T: { q: "probability", meaning: "probability that a particle that meets the barrier gets through it", min: 0, max: 1 },
      E: { q: "energy", meaning: "total energy of the particle, less than U₀", unit: "eV", min: 0 },
      U_0: { q: "energy", meaning: "height of the barrier: the potential energy inside it", unit: "eV", min: 0, exclusiveMin: true },
      beta: { q: "decay-length-constant", meaning: "decay constant of the wave function inside the barrier", min: 0 },
      m: { q: "mass", meaning: "mass of the particle", min: 0, exclusiveMin: true },
      L: { q: "distance", meaning: "width of the barrier", unit: "nm", min: 0 },
    },
    constants: ["hbar"],
    assumptions: [BARRIER, LOW_ENERGY, "The barrier is wide and high and lets little through. This is an approximation; for a thin or low barrier it can even give more than 1."],
    from: [
      { id: "schrodinger-equation-time-independent", how: "Solve it before, inside and after the barrier, and join the three solutions so that the wave function and its slope have no jumps. The probability is the square of the height of the wave that gets through divided by that of the wave that arrives." },
      { id: "barrier-decay-constant", how: "It gives β, which sets how fast the wave dies away inside the barrier." },
    ],
    derivation: "Joining the solutions gives an exact formula with hyperbolic functions, 1/T = cosh²(βL) + (γ/2)² sinh²(βL) with γ = β/k − k/β (the source's equation 7.80, where k is the wave number outside the barrier). The formula here is the source's approximation of it. The exact one does not have an entry of its own in this set.",
    source: { ...S76, eq: "7.81" },
    checks: { reread: REREAD_2 },
  },
];
