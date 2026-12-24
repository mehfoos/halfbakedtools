// Quantities for general relativity.
import type { Quantity } from "./types.ts";

export const QUANTITIES_GRAVITY: Quantity[] = [
  {
    id: "space-time-curvature", name: "Curvature of space-time", symbol: "R_ab", si: "1/m^2", units: ["1/m^2"],
    plain: "The part of the bending of space-time that the matter at that very place causes, as one entry of a table of numbers. It is zero wherever space is empty, even near a mass, where space-time is still bent.",
    aka: ["Ricci curvature"], otherSymbols: [], refValues: [],
  },
  {
    id: "connection-coefficient", name: "Christoffel symbol", symbol: "Gamma_abc", si: "1/m", units: ["1/m"],
    plain: "How the metric changes from one place to the next, as one entry of a table of numbers. In the equation of free fall it plays the part that the pull of gravity plays in Newton's theory.",
    aka: ["connection coefficient"], otherSymbols: ["Γ with one raised and two lowered Greek letters"], refValues: [],
  },
  {
    id: "metric-component", name: "Component of the metric", symbol: "g_ab", si: "", units: [""],
    plain: "One entry of the table of numbers that turns small steps in the coordinates into true lengths and times.",
    aka: ["metric tensor", "metric coefficient"], otherSymbols: [], refValues: [],
  },
  {
    id: "spin-parameter", name: "Spin parameter of a black hole", symbol: "a_star", si: "", units: [""],
    plain: "How much angular momentum a black hole has, as a share of the most that a hole of its mass can have. It is 0 for a black hole that does not turn and 1 at the limit.",
    aka: ["dimensionless spin", "Kerr parameter"],
    otherSymbols: ["ā in Gourgoulhon's lectures on black holes", "χ in papers on gravitational waves"], refValues: [],
  },
  {
    id: "scaled-energy", name: "Energy compared with the rest energy", symbol: "epsilon", si: "", units: [""],
    plain: "The energy of a body on its orbit, counted with its rest energy, divided by its rest energy. Below 1 the body is bound: it cannot get away without help.",
    aka: ["specific conserved energy"], otherSymbols: ["k in Rubilar's notes"], refValues: [],
  },
  {
    id: "clock-rate", name: "Ratio of two clock rates", symbol: "t_dot", si: "", units: [""],
    plain: "How much time passes on one clock while another clock advances by one second.",
    aka: ["time dilation factor"], otherSymbols: [], refValues: [],
  },
  {
    id: "effective-potential", name: "Effective potential, as a pure number", symbol: "V", si: "", units: [""],
    plain: "A number that shows where a body can go on its way round a mass. It can only be where this number is not larger than the square of its energy, measured in rest energies.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "effective-potential-light", name: "Effective potential for light", symbol: "U", si: "1/m^2", units: ["1/m^2", "1/km^2"],
    plain: "Shows how close a ray of light can come to a mass. The ray can only be where this is not larger than 1 divided by the square of the distance by which it was aimed past the centre.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "accretion-efficiency", name: "Efficiency of accretion", symbol: "eta", si: "", units: [""],
    plain: "The share of the rest energy of infalling matter that is set free as radiation on the way in.",
    aka: ["radiative efficiency"], otherSymbols: ["ε in the SWIFT documentation"], refValues: [],
  },
  {
    id: "evaporation-number", name: "Number in the law of black hole evaporation", symbol: "C", si: "", units: [""],
    plain: "A pure number that says how strongly a black hole radiates. It depends on which kinds of particles are light enough to be sent out.",
    aka: [], otherSymbols: [],
    refValues: [
      { label: "photons, neutrinos and gravitons, for masses far above 2 × 10¹³ kg", value: 2.83e-4, unit: "", ref: "gourgoulhon-bh", where: "file evo.tex, \"Black hole evaporation\", LaTeX label e:evo:Hawking_rad_power_alpha" },
      { label: "rough estimate from the Stefan-Boltzmann law", value: 1.40e-4, unit: "", ref: "gourgoulhon-bh", where: "file evo.tex, \"Black hole evaporation\", below LaTeX label e:evo:Hawking_rad_power" },
    ],
  },
  {
    id: "gravitational-wave-strain", name: "Strain of a gravitational wave", symbol: "h", si: "", units: [""],
    plain: "How strongly a gravitational wave stretches and squeezes distances. A strain of 10⁻²¹ changes a length of one kilometre by about half a billionth of a billionth of a metre.",
    aka: ["amplitude of a gravitational wave"], otherSymbols: ["A in Tissino's notes"],
    refValues: [
      { label: "Hulse-Taylor pulsar, at Earth (rough)", value: 1e-23, unit: "", ref: "rubilar-rg", where: "chapter \"Campos gravitacionales débiles y ondas gravitacionales\", section \"Generación de ondas gravitacionales\", \"Ejemplo\"" },
    ],
  },
  {
    id: "frequency-rate", name: "Rate of change of a frequency", symbol: "f_dot", si: "Hz/s", units: ["Hz/s"],
    plain: "How much a frequency rises or falls in each second.",
    aka: ["chirp rate"], otherSymbols: [], refValues: [],
  },
  {
    id: "period-rate", name: "Rate of change of a period", symbol: "P_dot", si: "", units: [""],
    plain: "By how many seconds a period becomes longer in each second. A negative value means that it becomes shorter.",
    aka: ["period derivative"], otherSymbols: [],
    refValues: [
      { label: "Hulse-Taylor pulsar, measured", value: -2.4056e-12, unit: "", ref: "tissino-gp", where: "notes of 6 April, \"Putting all the parameters together\"" },
      { label: "Hulse-Taylor pulsar, calculated from general relativity", value: -2.40242e-12, unit: "", ref: "tissino-gp", where: "notes of 6 April, \"Putting all the parameters together\"" },
    ],
  },
  {
    id: "eccentricity-rate", name: "Rate of change of the eccentricity", symbol: "e_dot", si: "1/s", units: ["1/s", "1/y"],
    plain: "How fast the shape of an orbit changes. A negative value means that the orbit becomes rounder.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "eccentricity-enhancement", name: "Enhancement by eccentricity", symbol: "f_e", si: "", units: [""],
    plain: "How many times more power a pair of bodies sends out as gravitational waves on a stretched orbit than on a circle of the same size.",
    aka: ["Peters-Mathews factor"], otherSymbols: ["f(e) in Rubilar's and Tissino's notes", "F(e) in the LEGWORK paper"], refValues: [],
  },
];
