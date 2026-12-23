// Quantities first used by the records on central forces, moving frames, rigid bodies and coupled oscillators.
import type { Quantity } from "./types.ts";

export const QUANTITIES_FRAMES: Quantity[] = [
  {
    id: "cross-section", name: "Cross section", symbol: "sigma", si: "m^2", units: ["m^2", "cm^2", "nm^2", "fm^2"],
    plain: "The area that a target seems to have for the particles fired at it. A particle that arrives within this area is scattered. The larger the cross section, the more often a particle is scattered.",
    aka: ["scattering cross section", "total cross section"],
    otherSymbols: [],
    refValues: [
      { label: "Typical in nuclear physics (called 1 barn)", value: 1e-28, unit: "m^2", ref: "cline-variational", where: "Section 11.12, text after equation 11.138 (\"typical\")" },
      { label: "Typical in atomic physics", value: 1e-20, unit: "m^2", ref: "cline-variational", where: "Section 11.12, text after equation 11.138 (\"typical\")" },
      { label: "Typical in astrophysics", value: 1e14, unit: "m^2", ref: "cline-variational", where: "Section 11.12, text after equation 11.138 (\"typical\")" },
      { label: "One free electron, for scattering light (Thomson)", value: 6.65e-29, unit: "m^2", ref: "brown-stars", where: "Chapter \"Edge of Darkness\", in the text" },
      { label: "Iron, absorbing slow neutrons", value: 2.56e-24, unit: "cm^2", ref: "doe-1019", where: "Module 2, worked example 1 on macroscopic cross-sections (page 11)" },
      { label: "Xenon-135, absorbing slow neutrons", value: 2.7e-18, unit: "cm^2", ref: "englebert-reactors", where: "Chapter 6, \"Empoisonnement au xénon\"" },
    ],
  },
  {
    id: "differential-cross-section", name: "Differential cross section", symbol: "sigma_Omega", si: "m^2/sr", units: ["m^2/sr", "cm^2/sr", "fm^2/sr"],
    plain: "The part of the cross section that sends particles off in one chosen direction, for each unit of solid angle around it. It says how the scattered particles are spread over the directions.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "solid-angle", name: "Solid angle", symbol: "Omega", si: "sr", units: ["sr"],
    plain: "How large a patch of the surroundings looks from a point, like an angle but in two directions at once. A complete sphere is 4π steradians (sr).",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "particle-rate", name: "Particle rate", symbol: "n", si: "1/s", units: ["1/s"],
    plain: "How many particles pass, arrive or leave in each second.",
    aka: ["particles per second"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "particle-flux", name: "Particle flux", symbol: "I", si: "1/m^2/s", units: ["1/m^2/s", "1/cm^2/s"],
    plain: "How many particles of a beam cross each square metre in each second.",
    aka: ["beam intensity in particles"],
    otherSymbols: [],
    refValues: [
      { label: "Neutrons in a normal power reactor, about", value: 10000000000000.0, unit: "1/cm^2/s", ref: "elter-rfp", where: "Chapter \"Time dependence in reactor physics\", \"Reactor poisoning: Xenon\"" },
    ],
  },
  {
    id: "areal-number-density", name: "Number per unit area", symbol: "eta", si: "1/m^2", units: ["1/m^2", "1/cm^2"],
    plain: "How many bodies there are behind each square metre of a thin sheet, such as the nuclei in a foil.",
    aka: ["areal density of particles"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "inverse-square-constant", name: "Inverse-square force constant", symbol: "k", si: "N*m^2", units: ["N*m^2", "eV*m"],
    plain: "The strength of a force that weakens with the square of the distance: the force is k divided by the distance squared. Gravity and the force between electric charges are both of this kind. A minus sign means attraction.",
    aka: ["force constant of an inverse-square law"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "areal-velocity", name: "Areal velocity", symbol: "A_dot", si: "m^2/s", units: ["m^2/s", "km^2/s"],
    plain: "The area that the line from the centre to a moving body sweeps over in each second.",
    aka: ["area swept out per unit time"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "inverse-distance", name: "Inverse distance", symbol: "u", si: "1/m", units: ["1/m", "1/km"],
    plain: "One divided by a distance. It is large close to the centre and becomes zero infinitely far away.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "eccentricity-vector", name: "Eccentricity vector", symbol: "A", si: "kg^2*m^3/s^2", units: ["kg^2*m^3/s^2"],
    plain: "An arrow that stays the same all along an orbit under an inverse-square force. It points from the centre of the force towards the nearest point of the orbit, and its length grows with the eccentricity.",
    aka: ["Laplace-Runge-Lenz vector", "Runge-Lenz vector", "Lenz vector"],
    otherSymbols: [],
    refValues: [],
  },
];
