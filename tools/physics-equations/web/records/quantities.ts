// The quantities: what each one is, its units, its other names and symbols, and common values with their sources.
import type { Quantity, UnitChoice } from "./types.ts";

const C_LIGHT = 299792458; // m/s, exact (constants.ts)
const LENGTH_UNITS: UnitChoice[] = ["m", "km", "cm", "mm", "um", "nm", "angstrom", "pm", "fm", "Rsun", "au", "ly", "pc", "Mpc"];
const SPEED_UNITS: UnitChoice[] = ["m/s", "km/s", "km/h", "km/min", { label: "c", factor: C_LIGHT, note: "as a fraction of the speed of light" }];
const ENERGY_UNITS: UnitChoice[] = ["J", "kJ", "MJ", "mJ", "uJ", "nJ", "eV", "keV", "MeV", "GeV"];

export const QUANTITIES: Quantity[] = [
  {
    id: "position", name: "Position", symbol: "x", si: "m", units: LENGTH_UNITS,
    plain: "Where something is along a line, measured from a chosen zero point. It can be negative: that means on the other side of the zero point.",
    aka: ["displacement, when measured from the starting position (x − x₀)"],
    otherSymbols: ["x₀ for the position at the start (time zero)"],
    refValues: [],
  },
  {
    id: "distance", name: "Distance", symbol: "r", si: "m", units: LENGTH_UNITS,
    plain: "How far apart two points are. It is never negative.",
    aka: ["separation", "radius, for the distance from the centre of a body"],
    otherSymbols: ["d for the distance moved", "R for the radius of a planet or other body"],
    refValues: [
      { label: "Average radius of Earth", value: 6.37e6, unit: "m", ref: "openstax-up1", where: "Section 13.2 (\"about 6370 km\"); written as 6.37 × 10⁶ m in its examples" },
      { label: "Earth to Sun", value: 1.5e11, unit: "m", ref: "openstax-up1", where: "Section 13.3, worked example \"Escape from Earth\"" },
      { label: "Average radius of Jupiter", value: 69900, unit: "km", ref: "brown-planets", where: "Constants and Units, table \"Planets of the solar system\"" },
      { label: "Jupiter to Sun (semi-major axis)", value: 5.203, unit: "au", ref: "brown-planets", where: "Constants and Units, table \"Planets of the solar system\"" },
      { label: "Radius of the Sun", value: 696000000.0, unit: "m", ref: "brown-stars", where: "Chapter \"Introduction: Our Sun\"" },
      { label: "Radius of the supergiant star Betelgeuse", value: 500000000.0, unit: "km", ref: "openstax-astro", where: "Section 22.1, table \"Comparing a Supergiant with the Sun\"" },
      { label: "Event horizon of a black hole of 15 Suns (Cygnus X-1), radius", value: 44.3, unit: "km", ref: "gourgoulhon-bh", where: "file ges.tex, chapter on Schwarzschild geodesics, table with the LaTeX label t:ges:time_free_fall" },
      { label: "Event horizon of the black hole in the centre of the Galaxy (4.3 million Suns), radius", value: 0.085, unit: "au", ref: "gourgoulhon-bh", where: "file ges.tex, chapter on Schwarzschild geodesics, table with the LaTeX label t:ges:time_free_fall" },
      { label: "Event horizon of the black hole M87* (6 billion Suns), radius", value: 118, unit: "au", ref: "gourgoulhon-bh", where: "file ges.tex, chapter on Schwarzschild geodesics, table with the LaTeX label t:ges:time_free_fall" },
      { label: "Innermost stable orbit of a black hole of 15 Suns, radius", value: 133, unit: "km", ref: "gourgoulhon-bh", where: "file ges.tex, chapter on Schwarzschild geodesics, table with the LaTeX label t:ges:freq_ISCO" },
    ],
  },
  {
    id: "time", name: "Time", symbol: "t", si: "s", units: ["s", "ms", "us", "ns", "min", "h", "d", "y"],
    plain: "How long has passed since the clock was started.",
    aka: ["elapsed time"],
    otherSymbols: ["Δt for the time between two moments"],
    refValues: [
      { label: "Time in which a nerve cell cannot fire again (absolute refractory period), about", value: 1, unit: "ms", ref: "barlow-part-one", where: "Cellular, Excitable Cells, \"Phases of the Action Potential\"" },
      { label: "Glucose spreading 1.0 cm through water", value: 75000.0, unit: "s", ref: "openstax-cp", where: "Section 12.7, worked example \"Calculating Diffusion: How Long Does Glucose Diffusion Take?\"" },
      { label: "How long the Sun could shine by shrinking alone, about", value: 30000000.0, unit: "y", ref: "brown-stars", where: "Chapter \"Under Pressure\", \"The Kelvin-Helmholtz timescale\"" },
      { label: "Lifetime of the Sun, about", value: 10000000000.0, unit: "y", ref: "openstax-astro", where: "Section 22.5, exercises" },
      { label: "Age of the universe (±20 million years)", value: 13800000000.0, unit: "y", ref: "pdg-2026", where: "chapter 22, section 22.2.3" },
      { label: "One turn of the Sun around the centre of the Galaxy (about)", value: 225000000.0, unit: "y", ref: "openstax-astro", where: "Section 25.3, The Mass of the Galaxy, Key Concepts and Summary" },
      { label: "Between two collisions of an electron in a metal (about)", value: 1e-14, unit: "s", ref: "lippitz-solids", where: "Chapter 2, section \"Drude-Modell\"" },
    ],
  },
  {
    id: "velocity", name: "Velocity", symbol: "v", si: "m/s", units: SPEED_UNITS,
    plain: "How fast position changes, and in which direction. Along a line, the direction is carried by the sign. Its size alone is called speed.",
    aka: ["speed (the size of the velocity, without its direction)"],
    otherSymbols: ["v₀ for the velocity at the start", "u in the source's chapter on relativity, for the velocity of a particle"],
    refValues: [
      { label: "Escape speed from Earth's surface", value: 1.12e4, unit: "m/s", ref: "openstax-up1", where: "Section 13.3, worked example \"Escape from Earth\"" },
      { label: "Blood in the aorta, for a flow of 5.0 L/min", value: 0.27, unit: "m/s", ref: "openstax-cp", where: "Section 12.1, worked example on the aorta and the capillaries" },
      { label: "Blood in the capillaries", value: 0.00033, unit: "m/s", ref: "openstax-cp", where: "Section 12.1, worked example on the aorta and the capillaries" },
      { label: "Signals along nerve fibres in the limbs", value: 100, unit: "m/s", ref: "messina-biophysics", where: "Topic 11, Neural Conduction, \"Neurobiology Review\"" },
      { label: "Fastest type A nerve fibres, up to", value: 120, unit: "m/s", ref: "barlow-part-one", where: "Cellular, Excitable Cells, \"Classification of Nerve Fibres\"" },
      { label: "Type B nerve fibres, at least", value: 4, unit: "m/s", ref: "barlow-part-one", where: "Cellular, Excitable Cells, \"Classification of Nerve Fibres\"" },
    ],
  },
  {
    id: "acceleration", name: "Acceleration", symbol: "a", si: "m/s^2", units: ["m/s^2", "cm/s^2", "km/s^2"],
    plain: "How fast velocity changes. A negative value along a line means the velocity is changing towards the negative direction.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Free fall on Earth", value: 9.8, unit: "m/s^2", ref: "openstax-up1", where: "Section 5.4 (\"g = 9.80 m/s² on Earth\")" },
    ],
  },
  {
    id: "free-fall-acceleration", name: "Acceleration due to gravity", symbol: "g", si: "m/s^2", units: ["m/s^2", "cm/s^2"],
    plain: "The acceleration of an object that is falling freely, with gravity as the only force on it. It depends on where you are.",
    aka: ["free-fall acceleration"],
    otherSymbols: [],
    refValues: [
      { label: "On Earth's surface", value: 9.8, unit: "m/s^2", ref: "openstax-up1", where: "Section 5.4 (\"g = 9.80 m/s² on Earth\"); the source adds that it varies slightly over the surface" },
      { label: "On the Moon's surface", value: 1.62, unit: "m/s^2", ref: "openstax-up1", where: "Section 5.4; a later example in the same section uses 1.67 m/s²" },
      { label: "400 km above Earth's surface", value: 8.67, unit: "m/s^2", ref: "openstax-up1", where: "Section 13.2, worked example \"Gravity above Earth's Surface\"" },
      { label: "Standard acceleration of gravity (a fixed conventional value)", value: 9.80665, unit: "m/s^2", ref: "codata-2022", where: "Line \"standard acceleration of gravity\" (exact)" },
    ],
  },
  {
    id: "mass", name: "Mass", symbol: "m", si: "kg", units: ["kg", "g", "t", "Msun", "u", { label: "MeV/c²", factor: 1.602176634e-13 / C_LIGHT ** 2, note: "the mass whose rest energy is 1 MeV" }],
    plain: "How much matter an object has. It measures how hard the object is to speed up or slow down, and it is the same wherever the object is.",
    aka: ["inertia (what mass measures)"],
    otherSymbols: ["M for the mass of a large body such as a planet", "M_E for the mass of Earth"],
    refValues: [
      { label: "Earth", value: 5.97e24, unit: "kg", ref: "openstax-up1", where: "Appendix D, Astronomical Data" },
      { label: "Moon", value: 7.36e22, unit: "kg", ref: "openstax-up1", where: "Appendix D, Astronomical Data" },
      { label: "Sun", value: 1.99e30, unit: "kg", ref: "openstax-up1", where: "Appendix D, Astronomical Data" },
      { label: "Electron", value: 9.1093837139e-31, unit: "kg", ref: "codata-2022", where: "Line \"electron mass\"" },
      { label: "Jupiter", value: 1.9e+27, unit: "kg", ref: "brown-planets", where: "Constants and Units, table \"Planets of the solar system\"" },
      { label: "Heavy, hot star of type B2", value: 9.8, unit: "Msun", ref: "brown-stars", where: "Chapter \"Under Pressure\", table \"Masses, radii, and luminosities for selected stellar types\"" },
      { label: "Light, cool star of type M7", value: 0.12, unit: "Msun", ref: "brown-stars", where: "Chapter \"Under Pressure\", table \"Masses, radii, and luminosities for selected stellar types\"" },
      { label: "Hulse-Taylor pulsar", value: 1.4414, unit: "Msun", ref: "tissino-gp", where: "notes of 3 April, \"Pulsar signal measurement\"" },
    ],
  },
  {
    id: "momentum", name: "Momentum", symbol: "p", si: "kg*m/s", units: ["kg*m/s", { label: "MeV/c", factor: 1.602176634e-13 / C_LIGHT, note: "1 MeV divided by the speed of light" }, { label: "GeV/c", factor: 1.602176634e-10 / C_LIGHT, note: "1 GeV divided by the speed of light" }],
    plain: "Mass times velocity. The source quotes Newton's description of it as the \"quantity of motion\".",
    aka: ["linear momentum"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "force", name: "Force", symbol: "F", si: "N", units: ["N", "kN", "MN", "mN", "uN"],
    plain: "A push or a pull. One newton is one kilogram metre per second squared.",
    aka: ["weight, for the force of gravity on an object"],
    otherSymbols: ["F_net for the sum of all forces on an object", "w for weight"],
    refValues: [
      { label: "Biceps holding a 4.00 kg book", value: 470, unit: "N", ref: "openstax-cp", where: "Section 9.6, worked example \"Muscles Exert Bigger Forces Than You Might Think\"" },
      { label: "Elbow joint while holding the same book", value: 407, unit: "N", ref: "openstax-cp", where: "Section 9.6, text after the first worked example" },
      { label: "Push of a 70.0 kg high jumper on the ground", value: 3430.0, unit: "N", ref: "openstax-cp", where: "Section 4.6, end-of-section problem on the high jumper" },
      { label: "Back muscles lifting a 30.0 kg box with a bent back", value: 4200.0, unit: "N", ref: "openstax-cp", where: "Section 9.6, worked example \"Do Not Lift with Your Back\"" },
      { label: "Spine in the same lift", value: 4660.0, unit: "N", ref: "openstax-cp", where: "Section 9.6, worked example \"Do Not Lift with Your Back\"" },
      { label: "Knee joints on a stiff landing from 3.00 m", value: 353000.0, unit: "N", ref: "openstax-cp", where: "Section 7.3, worked example \"The Force to Stop Falling\"" },
    ],
  },
  {
    id: "work", name: "Work", symbol: "W", si: "J", units: ENERGY_UNITS,
    plain: "Energy transferred to an object when a force acts on it while it moves. It can be positive, negative or zero.",
    aka: [],
    otherSymbols: ["W_net for the work done by all forces together"],
    refValues: [],
  },
  {
    id: "energy", name: "Energy", symbol: "E", si: "J", units: ENERGY_UNITS,
    plain: "Kinetic energy is the energy an object has because it is moving. Potential energy is energy stored in the position of objects that pull or push on each other.",
    aka: ["kinetic energy", "potential energy"],
    otherSymbols: ["K for kinetic energy", "U for potential energy"],
    refValues: [
      { label: "Needed to take the electron from a hydrogen atom", value: 13.6, unit: "eV", ref: "brown-stellar", where: "Chapter \"The Equation of State\", table \"Selected ionization potentials and half-ionization temperatures\"" },
      { label: "Needed to take the first electron from a helium atom", value: 24.6, unit: "eV", ref: "brown-stellar", where: "Chapter \"The Equation of State\", table \"Selected ionization potentials and half-ionization temperatures\"" },
      { label: "Gamow energy of two protons", value: 0.489, unit: "MeV", ref: "brown-stars", where: "Chapter \"Burn\", table \"Parameters for non-resonant reactions\"" },
      { label: "Gamow energy of a proton and a carbon nucleus", value: 32.5, unit: "MeV", ref: "brown-stars", where: "Chapter \"Burn\", table \"Parameters for non-resonant reactions\"" },
      { label: "Band gap of diamond", value: 5.47, unit: "eV", ref: "lippitz-solids", where: "Chapter 5, section \"Intrinsische kristalline Halbleiter\"" },
      { label: "Band gap of silicon", value: 1.12, unit: "eV", ref: "lippitz-solids", where: "Chapter 5, section \"Intrinsische kristalline Halbleiter\"" },
      { label: "Band gap of germanium", value: 0.66, unit: "eV", ref: "lippitz-solids", where: "Chapter 5, section \"Intrinsische kristalline Halbleiter\"" },
      { label: "Band gap of gallium arsenide, GaAs", value: 1.43, unit: "eV", ref: "lippitz-solids", where: "Chapter 5, section \"Intrinsische kristalline Halbleiter\"" },
      { label: "Band gap of indium antimonide, InSb", value: 0.18, unit: "eV", ref: "lippitz-solids", where: "Chapter 5, section \"Intrinsische kristalline Halbleiter\"" },
    ],
  },
  {
    id: "angle", name: "Angle", symbol: "theta", si: "rad", units: ["rad", "deg", "rev", "arcsec"],
    plain: "The opening between two directions. Formulas use radians; the calculator also takes degrees.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Bending of light at the edge of the Sun", value: 1.75, unit: "arcsec", ref: "rubilar-rg", where: "chapter \"La teoría de Einstein de la gravitación\", \"Desvío de la luz\"" },
    ],
  },
  {
    id: "lorentz-factor", name: "Relativistic factor", symbol: "gamma", si: "", units: [""],
    plain: "A pure number, 1 or more, that says how strongly the effects of special relativity show at a given speed. It is 1 at rest and grows without limit as the speed approaches that of light.",
    aka: ["Lorentz factor"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "unit-vector", name: "Unit vector", symbol: "r", si: "", units: [""],
    plain: "An arrow of length 1 that carries only a direction.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
];
