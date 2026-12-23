// Quantities of quantum mechanics, statistical physics and electrons in solids.
import type { Quantity } from "./types.ts";

export const QUANTITIES_QUANTUM_SOLIDS: Quantity[] = [
  {
    id: "mean-occupation-number", name: "Mean number of particles in a state", symbol: "n", si: "", units: [""],
    plain: "How many particles are in one quantum state on average. For electrons it lies between 0 and 1. For photons and vibrations of a crystal it can be any number from 0 upwards.",
    aka: ["occupation number", "occupancy"],
    otherSymbols: ["f, for electrons", "⟨n⟩, to show that it is an average"],
    refValues: [],
  },
  {
    id: "carrier-mobility", name: "Mobility of charge carriers", symbol: "mu", si: "m^2/V/s", units: ["m^2/V/s", "cm^2/V/s"],
    plain: "How fast electrons or other charge carriers drift through a material for each unit of electric field.",
    aka: ["electron mobility", "hole mobility"],
    otherSymbols: ["μ_n for electrons", "μ_p for holes"],
    refValues: [],
  },
  {
    id: "heat-capacity-per-volume", name: "Heat capacity per volume", symbol: "c", si: "J/m^3/K", units: ["J/m^3/K", "J/cm^3/K"],
    plain: "How much heat one cubic metre of a material takes up for each degree that it warms.",
    aka: ["volumetric heat capacity"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "hall-coefficient", name: "Hall coefficient", symbol: "R_H", si: "m^3/C", units: ["m^3/C", "cm^3/C"],
    plain: "How strong the Hall effect of a material is: the sideways electric field for each unit of current density and of magnetic field. Its sign tells whether negative or positive charges carry the current.",
    aka: ["Hall constant"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "lande-g-factor", name: "Landé g-factor", symbol: "g_J", si: "", units: [""],
    plain: "A pure number that links the angular momentum of an atom, counted in units of ħ, to its magnetic moment, counted in Bohr magnetons.",
    aka: ["g-factor"],
    otherSymbols: [],
    refValues: [
      { label: "Orbit of an electron", value: 1, unit: "", ref: "lippitz-solids", where: "Chapter 7, section \"Magnetisches Dipol-Moment\"" },
      { label: "Spin of an electron (about)", value: 2, unit: "", ref: "lippitz-solids", where: "Chapter 7, section \"Magnetisches Dipol-Moment\"" },
    ],
  },
  {
    id: "fine-structure-constant", name: "Fine-structure constant", symbol: "alpha", si: "", units: [""],
    plain: "A pure number of nature, close to 1/137, that measures how strong the electric force is between elementary charges.",
    aka: ["Sommerfeld's constant"],
    otherSymbols: [],
    refValues: [
      { label: "CODATA 2022 value", value: 7.2973525643e-3, unit: "", ref: "codata-2022", where: "Line \"fine-structure constant\"" },
    ],
  },
  {
    id: "thermal-energy-ratio", name: "Energy compared with the thermal energy", symbol: "x", si: "", units: [""],
    plain: "The energy of one quantum divided by the thermal energy k_B T. Far above 1, the heat is too small to set the vibration going.",
    aka: ["reduced energy"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "curie-constant", name: "Curie constant", symbol: "C", si: "K", units: ["K"],
    plain: "A property of a magnetic material: its susceptibility multiplied by the temperature, or by how far the temperature is above the Curie temperature.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "coordination-number", name: "Number of nearest neighbours", symbol: "z", si: "", units: [""],
    plain: "How many other atoms or spins are directly next to one of them in a regular pattern.",
    aka: ["coordination number"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "mean-spin", name: "Average spin", symbol: "m", si: "", units: [""],
    plain: "The average of many spins, each of which counts +1 when it points up and −1 when it points down. At 0 as many point up as down, at 1 all point up.",
    aka: ["magnetisation per spin", "order parameter"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "inverse-square-distance", name: "Average of one over the distance squared", symbol: "w_2", si: "1/m^2", units: ["1/m^2", "1/nm^2"],
    plain: "The average of 1/r² over all the places where an electron can be found, where r is its distance from the nucleus.",
    aka: [],
    otherSymbols: ["⟨1/r²⟩, or ⟨r⁻²⟩"],
    refValues: [],
  },
  {
    id: "inverse-cube-distance", name: "Average of one over the distance cubed", symbol: "w_3", si: "1/m^3", units: ["1/m^3", "1/nm^3"],
    plain: "The average of 1/r³ over all the places where an electron can be found, where r is its distance from the nucleus. Places near the nucleus count most.",
    aka: [],
    otherSymbols: ["⟨1/r³⟩, or ⟨r⁻³⟩"],
    refValues: [],
  },
];
