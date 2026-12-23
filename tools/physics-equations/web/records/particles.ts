// Particles, accelerators and cosmology. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S114 = { ref: "openstax-up3", section: "11.4 Particle Accelerators and Detectors", url: UP3 + "11-4-particle-accelerators-and-detectors" };
const S115 = { ref: "openstax-up3", section: "11.5 The Standard Model", url: UP3 + "11-5-the-standard-model" };
const S116 = { ref: "openstax-up3", section: "11.6 The Big Bang", url: UP3 + "11-6-the-big-bang" };
const S117 = { ref: "openstax-up3", section: "11.7 Evolution of the Early Universe", url: UP3 + "11-7-evolution-of-the-early-universe" };

const SMOOTH = "On the largest scales the universe is smooth: the same in all places and in all directions.";

export const PARTICLES: Entry[] = [
  {
    id: "accelerator-momentum", name: "Momentum from the curve of a track", aka: ["momentum of a charged particle in a cyclotron", "p = 0.3Br"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "particles", level: 2,
    formula: "p = e*B*r",
    statement: "A magnetic field bends the path of a charged particle into a circle, and a wider circle means a larger momentum. Accelerators and particle detectors find the momentum of a particle from the curve of its track.",
    symbols: {
      p: { q: "momentum", meaning: "momentum of the particle", unit: "GeV/c", min: 0 },
      B: { q: "magnetic-field", meaning: "size of the magnetic field", min: 0 },
      r: { q: "distance", meaning: "radius of the circular path", min: 0 },
    },
    constants: ["e"],
    assumptions: [
      "The particle carries one elementary charge, like a proton or an electron.",
      "The magnetic field is uniform, and the particle moves in a circle in it.",
      "The particle loses no energy.",
      "It holds at any speed, also close to the speed of light.",
    ],
    from: [
      { id: "magnetic-force-charge", how: "The magnetic force bends the path into a circle. For one elementary charge moving at right angles to the field, its size is evB." },
      { id: "centripetal-acceleration", how: "The source names this as one of the two ideas that lead to the formula. On a circle the velocity, and the momentum with it, turns at the rate v/r." },
      { id: "momentum-relativistic", how: "This is the other idea. The turning of this momentum needs the force pv/r. Setting it equal to evB gives p = eBr." },
    ],
    derivation: "The source prints the formula as p = 0.3Br, with p in GeV/c, B in teslas and r in metres. The number 0.3 is the elementary charge in those units, 0.2998 (GeV/c)/(T·m), so the formula is written here with e. The source sets the derivation as a problem and does not print the steps.",
    source: { ...S114, eq: "11.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "center-of-mass-energy", name: "Centre-of-mass energy of colliding beams", aka: ["center-of-mass energy", "collision energy"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "particles", level: 2,
    formula: "W^2 = 2*(E_1*E_2 + (p_1*c)*(p_2*c)) + (m_1*c^2)^2 + (m_2*c^2)^2",
    statement: "The energy that is available to make new particles when two beams collide. The new particles cannot have more rest energy than this in total.",
    symbols: {
      W: { q: "energy", meaning: "centre-of-mass energy: the total energy of the two particles, seen from the frame in which their momenta cancel", unit: "GeV", min: 0 },
      E_1: { q: "energy", meaning: "total energy of the first particle, with its rest energy", unit: "GeV", min: 0 },
      E_2: { q: "energy", meaning: "total energy of the second particle, with its rest energy", unit: "GeV", min: 0 },
      p_1: { q: "momentum", meaning: "size of the momentum of the first particle", unit: "MeV/c", min: 0 },
      p_2: { q: "momentum", meaning: "size of the momentum of the second particle", unit: "MeV/c", min: 0 },
      m_1: { q: "mass", meaning: "mass of the first particle (its rest mass)", unit: "MeV/c²", min: 0 },
      m_2: { q: "mass", meaning: "mass of the second particle (its rest mass)", unit: "MeV/c²", min: 0 },
    },
    constants: ["c"],
    assumptions: [
      "The two beams meet head-on: the particles move in opposite directions.",
      "The energy, momentum and mass of each particle must fit together: E² = (pc)² + (mc²)².",
    ],
    from: [{ id: "energy-momentum-relation", how: "The source states the formula and sets its derivation as a problem. The same section uses this relation for the energy, momentum and mass of each particle." }],
    derivation: "In a symmetric collider the two beams have the same energy. If that energy is much larger than the rest energy of the particles, each pc is close to E, and the formula shortens to W ≈ 2E. The source uses this to find the beam energy, 5.29 GeV, that makes a meson with a rest energy of 10.58 GeV.",
    source: { ...S114, eq: "11.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "exchange-particle-range", name: "Range of a force from its exchange particle", aka: ["range of the weak nuclear force"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "particles", level: 2,
    formula: "d = h/(m*c)",
    statement: "Forces between particles act by passing another particle from one to the other. The heavier that particle is, the shorter the time it can exist and the shorter the reach of the force. This is why the weak nuclear force acts only over tiny distances.",
    symbols: {
      d: { q: "distance", meaning: "range of the force: about the largest distance that the exchange particle can travel", min: 0 },
      m: { q: "mass", meaning: "mass of the exchange particle, such as the W boson", unit: "MeV/c²", min: 0, exclusiveMin: true },
    },
    constants: ["h", "c"],
    assumptions: [
      "It is only an estimate: the source writes ≈, not =.",
      "The uncertainty in the energy is about as large as the rest energy of the exchange particle.",
      "The exchange particle moves at close to the speed of light.",
    ],
    from: [
      { id: "uncertainty-energy-time", how: "The source uses the energy-time uncertainty principle in the rough form ΔE ≈ h/Δt. A large uncertainty in energy can last only a short time." },
      { id: "rest-energy", how: "Take the energy as mc². The time is then Δt ≈ h/(mc²), and at nearly the speed of light the particle covers cΔt." },
    ],
    derivation: "For a W boson with a rest energy of 80 GeV the source prints a range of about 2 × 10⁻¹⁸ m. It gets this with 1.05 × 10⁻³⁴ J·s, which is ħ = h/(2π), although its formula has h. With h, as printed and as used by the calculator, the range comes out 2π times larger, about 1.5 × 10⁻¹⁷ m. A photon has no mass, and the source finds that the range of the electromagnetic force has no limit.",
    source: { ...S115, eq: "11.10" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "hubble-law", name: "Hubble's law", aka: [], kind: "law", form: "calculable",
    subject: "astronomy", topic: "cosmology", level: 1,
    formula: "v = H_0*d",
    statement: "Galaxies move away from us, and a galaxy twice as far away moves away twice as fast. This is a sign that space itself is expanding.",
    symbols: {
      v: { q: "velocity", meaning: "speed at which the galaxy moves away from us", unit: "km/s", min: 0 },
      H_0: { q: "hubble-constant", meaning: "Hubble's constant, as it is today. The source gives 70 km/s for each megaparsec of distance. A megaparsec (Mpc) is 3.26 million light-years", unit: "km/s/Mpc", min: 0, exclusiveMin: true },
      d: { q: "distance", meaning: "distance of the galaxy from Earth", unit: "Mpc", min: 0 },
    },
    constants: [],
    assumptions: [
      "It describes the average behaviour of all but the closest galaxies. The speed of a single galaxy can differ, because neighbouring galaxies affect it.",
      "For very distant galaxies it is approximate, because it takes the rate of expansion to have been the same when their light set out as it is now.",
    ],
    from: [],
    derivation: "Hubble found it from measurements: a graph of speed against distance is close to a straight line, and its slope is H₀. The speed is found from how far the light of a galaxy is shifted towards red.",
    example: {
      title: "A galaxy 100 Mpc away", where: "Section 11.6, in the text after equation 11.12",
      given: { H_0: [70, "km/s/Mpc"], d: [100, "Mpc"] }, find: "v", answer: [7000, "km/s"], sig: 4,
    },
    source: { ...S116, eq: "11.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "cosmological-metric", name: "Space-time metric of the universe", aka: ["cosmological space-time metric"], kind: "law", form: "statement",
    subject: "astronomy", topic: "cosmology", level: 3,
    formula: "diff(s)^2 = c^2*diff(t)^2 - a^2*diff(Sigma)^2",
    statement: "A rule for measuring how far apart two nearby events are in space and time together. The scale factor in it says how much space has stretched: when it grows, the universe expands.",
    symbols: {
      s: { q: "distance", meaning: "space-time interval. ds is the interval between two events that are very close together" },
      t: { q: "time", meaning: "time. dt is the short time between the two events" },
      a: { q: "scale-factor", meaning: "scale factor of the universe, which changes with time" },
      Sigma: { q: "distance", meaning: "length in space, before it is multiplied by the scale factor. dΣ is the short distance between the two events" },
    },
    constants: ["c"],
    assumptions: [SMOOTH],
    from: [],
    derivation: "The source takes the metric from the general theory of relativity, without the steps between. The central law of that theory is Einstein's field equation, which has its own entry here. Curved space enters through dΣ² = dr²/(1 − kr²) + r²(dθ² + sin²θ dφ²), its equation 11.14: k is zero for a flat universe, positive for a closed one and negative for an open one. A growing a means an expanding universe, and a shrinking a a shrinking one. In its section 5.5 the source writes the space-time interval with the opposite signs.",
    source: { ...S116, eq: "11.13" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "friedmann-acceleration-equation", name: "Slowing or speeding up of the expansion", aka: ["Friedmann acceleration equation", "acceleration of the scale factor"], kind: "law", form: "statement",
    subject: "astronomy", topic: "cosmology", level: 3,
    formula: "deriv2(a, t) = -(4*pi*G/3)*(rho + 3*p)*a",
    statement: "Matter and ordinary pressure slow down the expansion of the universe. Only a strongly negative pressure could make it speed up.",
    symbols: {
      a: { q: "scale-factor", meaning: "scale factor of the universe, as a function of time" },
      t: { q: "time", meaning: "time" },
      rho: { q: "density", meaning: "density of the universe, treated as a gas of galaxies" },
      p: { q: "density", meaning: "pressure of that gas, given as a density: in SI units, the pressure divided by c². The source calls it simply the pressure and leaves the c² out" },
    },
    constants: ["G"],
    assumptions: [SMOOTH, "Space is flat: k = 0.", "The universe is treated as a gas whose particles are galaxies."],
    from: [{ id: "cosmological-metric", how: "The equation says how the scale factor a in this metric changes with time." }],
    derivation: "The source states the equation as a result of Einstein's general theory of relativity. If ρ + 3p is positive, as it is for ordinary matter, the second derivative of a is negative and the expansion slows down. If ρ + 3p is negative, the expansion speeds up.",
    source: { ...S116, eq: "11.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "early-universe-temperature", name: "Temperature and particle energy in the early universe", aka: ["average thermal energy of a particle"], kind: "derived", form: "calculable",
    subject: "astronomy", topic: "cosmology", level: 1,
    formula: "E = k_B*T",
    statement: "The hotter the universe was, the more energy each particle had. This turns a temperature in the early universe into the energy of its particles, and shows how hot it was when particles of a given kind could form.",
    symbols: {
      E: { q: "energy", meaning: "average thermal energy of a particle", unit: "MeV", min: 0 },
      T: { q: "temperature", meaning: "temperature of the universe at that time, on the absolute scale (kelvin)", min: 0 },
    },
    constants: ["k_B"],
    assumptions: ["The particles act on each other and all share one temperature (thermal equilibrium)."],
    from: [{ id: "average-molecular-kinetic-energy", how: "The source recalls the link between temperature and the average energy of a particle. Here it leaves out the factor 3/2 that this entry has for the motion of gas molecules." }],
    derivation: "It is used for rough estimates. Just after the Big Bang the source takes a temperature of about 10³² K, and so about 10¹⁹ GeV for each particle.",
    example: {
      title: "Temperature at which protons and neutrons form, at about 1000 MeV", where: "Section 11.7, under \"The Early Universe\" (after the check of understanding on helium)",
      given: { E: [1000, "MeV"] }, find: "T", answer: [1.2e13, "K"], sig: 2,
      note: "The source prints the Boltzmann constant here as 8.62 × 10¹¹ MeV/K. The minus sign of the power is missing: its answer is that of 8.62 × 10⁻¹¹ MeV/K.",
    },
    source: { ...S117, eq: "11.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "exchange-particle-time", name: "Lifetime of an exchange particle", aka: ["time for the exchange of a virtual particle"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "particles", level: 1,
    formula: "Delta_t = h/E",
    statement: "Two particles can act on each other by passing a third one between them. That particle exists for so short a time that it cannot be observed. The more energy it has, the shorter this time is.",
    symbols: {
      Delta_t: { q: "time", meaning: "about how long the exchange takes", min: 0, exclusiveMin: true },
      E: { q: "energy", meaning: "energy of the exchanged particle", unit: "eV", min: 0, exclusiveMin: true },
    },
    constants: ["h"],
    assumptions: [
      "It is only an estimate. The source writes ≈ in the text and = in its list of key equations.",
      "The uncertainty in the energy is about as large as the energy of the exchanged particle itself.",
    ],
    from: [{ id: "uncertainty-energy-time", how: "The source uses the energy-time uncertainty principle in the rough form ΔE ≈ h/Δt, and puts the energy E of the exchanged particle in place of ΔE." }],
    derivation: "For a photon, E = hf, so the time is about 1/f. In that time light travels one wavelength. The energy of the photon can be as small as you like and its wavelength as long, so the electromagnetic force has no limit to its range. For a particle with mass the source takes E ≈ mc², which gives the short range of the weak nuclear force.",
    source: { ...S115, eq: "11.6 (printed there with ≈; with = in the chapter's list of key equations)" },
    checks: { reread: REREAD_2 },
  },
];
