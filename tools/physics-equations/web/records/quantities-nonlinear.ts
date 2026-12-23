// Quantities for nonlinear.ts.
import type { Quantity } from "./types.ts";

const LOISEAU = "loiseau-nonlinear";

export const QUANTITIES_NONLINEAR: Quantity[] = [
  {
    id: "scaled-state", name: "State of a system (pure number)", symbol: "x", si: "", units: [""],
    plain: "A number that tells what a system is doing at one moment, such as how far something has swung or how large a population is. It is counted in a unit that fits the system, so that it has no unit itself.",
    aka: ["state variable", "scaled variable"], otherSymbols: ["y, z", "r for the size of an oscillation"], refValues: [],
  },
  {
    id: "scaled-rate", name: "Rate of change of a state (pure number)", symbol: "x_dot", si: "", units: [""],
    plain: "How fast the state of a system changes, with the time also counted in a unit that fits the system. It is positive while the state grows, negative while it falls and zero at rest.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "scaled-time", name: "Time (pure number)", symbol: "t", si: "", units: [""],
    plain: "Time that is counted in a unit that fits the system, such as the time of one small swing, so that it is a pure number.",
    aka: ["non-dimensional time"], otherSymbols: ["τ"], refValues: [],
  },
  {
    id: "control-parameter", name: "Control parameter", symbol: "mu", si: "", units: [""],
    plain: "A number that belongs to a system and that you can set from outside, like a knob, such as how strongly a layer of air is heated from below. When it passes certain values, the system starts to behave in a new way.",
    aka: ["bifurcation parameter"], otherSymbols: ["r, a or λ for the logistic map", "ρ, σ and β in the Lorenz equations"],
    refValues: [
      { label: "Logistic map: the steady value gives way to two alternating ones", value: 3, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 7, table of the period doublings" },
      { label: "Logistic map: two alternating values give way to four (1 + √6)", value: 3.449, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 7, slide \"Stability of a 2-cycle\"" },
      { label: "Logistic map: chaos begins", value: 3.5699, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 7, on μ∞" },
    ],
  },
  {
    id: "growth-rate", name: "Growth rate", symbol: "lambda", si: "1/s", units: ["1/s", "1/min", "1/h", "1/d"],
    plain: "How quickly a small disturbance grows, as a share of its own size, in each second. If it is negative, the disturbance dies away.",
    aka: ["rate of decay, when negative", "Lyapunov exponent, in a chaotic motion"], otherSymbols: ["σ"], refValues: [],
  },
  {
    id: "rate-product", name: "Product of two growth rates", symbol: "det", si: "1/s^2", units: ["1/s^2"],
    plain: "Two growth rates multiplied together. For motion in two dimensions its sign tells whether small disturbances grow along one line and shrink along another.",
    aka: ["determinant of the matrix of slopes"], otherSymbols: ["Δ"], refValues: [],
  },
  {
    id: "map-multiplier", name: "Multiplier of a small error in one step", symbol: "f_prime", si: "", units: [""],
    plain: "The number by which a small error is multiplied each time a rule is applied once more. Between −1 and 1 the error dies away. Outside that range it grows.",
    aka: ["slope of the map"], otherSymbols: ["λ"], refValues: [],
  },
  {
    id: "feigenbaum-ratio", name: "Ratio of the steps between period doublings", symbol: "delta", si: "", units: [""],
    plain: "How many times longer one step from period doubling to period doubling is than the next step. It tends to the same number for very many systems.",
    aka: ["Feigenbaum's constant, for its limit"], otherSymbols: [],
    refValues: [{ label: "Feigenbaum's constant, the limit after many doublings", value: 4.669201609, unit: "", ref: "bienstman-math", where: "Dynamical systems, section \"Family of logistic maps\", exercise" }],
  },
  {
    id: "fractal-dimension", name: "Fractal dimension", symbol: "D", si: "", units: [""],
    plain: "A number that tells how fully a shape fills the space round it. A smooth line has 1 and a filled square has 2. A shape that stays rough however closely you look has a value in between.",
    aka: ["box-counting dimension", "capacity dimension"], otherSymbols: ["Δ₀"],
    refValues: [
      { label: "Curve made of four copies of itself at one third of the size", value: 1.26, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 8" },
      { label: "Triangle made of three copies of itself at half the size", value: 1.585, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 8" },
      { label: "Lorenz attractor (± 0.01)", value: 2.06, unit: "", ref: LOISEAU, where: "Nonlinear physics, lecture 6, slide \"Strange attractor\"" },
    ],
  },
  {
    id: "box-count", name: "Number of boxes", symbol: "N", si: "", units: [""],
    plain: "How many equal boxes of a given size are needed to cover a shape completely.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "relative-size", name: "Size as a share of the whole", symbol: "epsilon", si: "", units: [""],
    plain: "The length of the side of a small box or piece, divided by the length of the whole.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "strouhal-number", name: "Strouhal number", symbol: "St", si: "", units: [""],
    plain: "A pure number that compares how often eddies break away from a body with how fast the fluid streams past it.",
    aka: [], otherSymbols: ["S", "Sr"],
    refValues: [{ label: "Eddies behind a cylinder (approximate)", value: 0.2, unit: "", ref: "seago-fluids", where: "Section on drag, vortex shedding" }],
  },
  {
    id: "rayleigh-number", name: "Rayleigh number", symbol: "Ra", si: "", units: [""],
    plain: "A pure number that tells how strongly warmth makes a fluid rise, compared with how strongly friction and the spreading of heat hold it back. In a layer heated from below the fluid stays at rest when it is small, and turns over when it is large.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "ekman-number", name: "Ekman number", symbol: "E", si: "", units: [""],
    plain: "A pure number that compares friction with the turning effect of the Earth's spin. In the open sea it is small.",
    aka: [], otherSymbols: ["Ek", "E_z"], refValues: [],
  },
  {
    id: "lift-coefficient", name: "Lift coefficient", symbol: "C_L", si: "", units: [""],
    plain: "A pure number for how much lift a wing gives: the lift divided by the area of the wing and by the dynamic pressure, half the density times the square of the speed.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "aspect-ratio", name: "Aspect ratio of a wing", symbol: "A", si: "", units: [""],
    plain: "How long and narrow a wing is: the square of its span divided by its area. A glider has a large value.",
    aka: [], otherSymbols: ["AR"], refValues: [],
  },
  {
    id: "span-efficiency", name: "Span efficiency factor", symbol: "phi", si: "", units: [""],
    plain: "How close the lift along a wing comes to the best possible spread. It is 1 for the best spread and smaller for all others.",
    aka: [], otherSymbols: ["e"], refValues: [],
  },
  {
    id: "mass-transport-per-width", name: "Mass transport per unit width", symbol: "M", si: "kg/m/s", units: ["kg/m/s"],
    plain: "The mass of water that crosses each metre of a line in each second, added up from the surface to the depth where the current ends.",
    aka: ["mass transport"], otherSymbols: [], refValues: [],
  },
  {
    id: "wind-stress-gradient", name: "Change of the wind stress with distance", symbol: "C_tau", si: "Pa/m", units: ["Pa/m", "N/m^3"],
    plain: "How much the push of the wind on each square metre of the sea changes from one place to another, for each metre between them.",
    aka: ["curl of the wind stress"], otherSymbols: [], refValues: [],
  },
  {
    id: "buoyancy-acceleration", name: "Buoyancy", symbol: "b", si: "m/s^2", units: ["m/s^2", "cm/s^2"],
    plain: "The upward pull on each kilogram of a fluid that is a little lighter than what is round it. Lighter or warmer fluid has more of it.",
    aka: ["reduced gravity, for the step between two layers"], otherSymbols: ["g′"], refValues: [],
  },
  {
    id: "buoyancy-gradient", name: "Change of buoyancy with distance", symbol: "b_y", si: "1/s^2", units: ["1/s^2"],
    plain: "How much the buoyancy of a fluid changes for each metre along the ground or the sea floor.",
    aka: [], otherSymbols: ["M²"], refValues: [],
  },
  {
    id: "thermoelectric-power", name: "Seebeck coefficient", symbol: "S", si: "V/K", units: ["V/K", "mV/K", "uV/K"],
    plain: "How much voltage a material gives between its two ends for each kelvin of difference in their temperatures. Its sign tells whether negative or positive charge carriers do most of the work.",
    aka: ["thermopower", "thermoelectric power"], otherSymbols: [],
    refValues: [
      { label: "Copper at room temperature", value: 2, unit: "uV/K", ref: "menke-thesis", where: "Section \"Definition and Measurement of the Seebeck Coefficient\"" },
      { label: "Size that metals and semiconductors are compared with, k_B/e (the source rounds it to 87)", value: 86, unit: "uV/K", ref: "leoni-kinetics", where: "Chapter 2, Thermoelectric materials" },
    ],
  },
  {
    id: "peltier-coefficient", name: "Peltier coefficient", symbol: "Pi", si: "V", units: ["V", "mV"],
    plain: "How much heat each coulomb of charge carries with it when a current flows through a material. One volt is one joule for each coulomb.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "thermoelectric-merit", name: "Thermoelectric figure of merit", symbol: "ZT", si: "", units: [""],
    plain: "A pure number that tells how good a material is for turning heat into electricity or for cooling with a current. The larger it is, the closer the device can come to the best possible heat engine.",
    aka: [], otherSymbols: ["zT"], refValues: [],
  },
  {
    id: "piezoelectric-coefficient", name: "Piezoelectric stress coefficient", symbol: "e_p", si: "C/m^2", units: ["C/m^2"],
    plain: "How much electric polarisation a crystal gets for each unit of strain. The same number says how much stress each unit of electric field causes in it.",
    aka: [], otherSymbols: ["e"], refValues: [],
  },
  {
    id: "condensate-wave-function", name: "Wave function of a condensate", symbol: "Phi", si: "m^-1.5", units: ["m^-1.5"],
    plain: "The one wave function that very many atoms share when they gather in the same state at very low temperature. The square of its size is the number of atoms in each cubic metre.",
    aka: ["order parameter"], otherSymbols: ["φ", "Ψ"], refValues: [],
  },
  {
    id: "contact-coupling", name: "Strength of the contact between atoms", symbol: "g", si: "J*m^3", units: ["J*m^3"],
    plain: "How much energy it costs to have atoms at the same place. Multiplied by the number of atoms in each cubic metre, it gives the energy that each atom gets from its neighbours. It is positive if the atoms push each other away.",
    aka: ["interaction coupling constant"], otherSymbols: ["U₀"], refValues: [],
  },
  {
    id: "winding-number", name: "Winding number", symbol: "ell", si: "", units: [""],
    plain: "How many full turns the phase of a wave function makes on the way once round a closed curve. It is a whole number and can be negative.",
    aka: ["charge of a vortex"], otherSymbols: ["n_w"], refValues: [],
  },
];
