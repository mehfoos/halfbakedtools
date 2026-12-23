// Quantities of physical chemistry. Ids are used by the records; `symbol` is the usual one.
import type { Quantity } from "./types.ts";

const T_BOIL_FREEZE = "Section 11.4, table \"Boiling Point Elevation and Freezing Point Depression Constants for Several Solvents\" (printed in °C per molal)";
const T_VANT_HOFF = "Section 11.4, table \"Predicated and Measured van't Hoff Factors for Several 0.050 m Aqueous Solutions\"";
const T_SURFACE = "Section 10.2, table \"Surface Tensions of Common Substances at 25 °C\"";

export const QUANTITIES_SOLUTIONS: Quantity[] = [
  {
    id: "mass-fraction", name: "Mass fraction", symbol: "w", si: "", units: [""],
    plain: "The share of one substance in a mixture, counted by mass: 0 when there is none of it and 1 when there is nothing else. It is usually given in per cent: 0.05 is 5%.",
    aka: ["mass percentage", "percent by mass", "weight percent"],
    otherSymbols: ["%mass, %weight or (w/w)% in the source"],
    refValues: [
      { label: "Sodium hypochlorite in a brand of liquid bleach", value: 0.074, unit: "", ref: "openstax-chem", where: "Section 3.4, under \"Mass Percentage\" (printed as 7.4%)" },
      { label: "Hydrogen chloride in concentrated hydrochloric acid", value: 0.372, unit: "", ref: "openstax-chem", where: "Section 3.4, worked example \"Calculations using Mass Percentage\" (printed as 37.2%)" },
      { label: "Glucose in a sample of spinal fluid", value: 0.00075, unit: "", ref: "openstax-chem", where: "Section 3.4, worked example \"Calculation of Percent by Mass\" (printed as 0.075%)" },
    ],
  },
  {
    id: "reaction-yield", name: "Percent yield", symbol: "Y", si: "", units: [""],
    plain: "How much of a product a reaction really gave, compared with the most that it could have given. It is usually given in per cent: 0.77 is 77%.",
    aka: ["yield of a reaction"],
    otherSymbols: ["percent yield, in words, in the source"],
    refValues: [],
  },
  {
    id: "effusion-rate", name: "Rate of effusion", symbol: "r", si: "mol/s", units: ["mol/s", "mmol/s"],
    plain: "How much gas, counted in moles, escapes through a tiny hole in each second.",
    aka: [],
    otherSymbols: ["\"rate of effusion\", in words, in the source"],
    refValues: [],
  },
  {
    id: "compressibility-factor", name: "Compressibility factor", symbol: "Z", si: "", units: [""],
    plain: "How the volume of a real gas compares with the volume that an ideal gas would have at the same temperature and pressure. It is 1 for an ideal gas.",
    aka: ["compression factor"],
    otherSymbols: ["z"],
    refValues: [
      { label: "Any ideal gas", value: 1, unit: "", ref: "peverati-pchem1", where: "Section 11.3.1, text after equation 11.23" },
      { label: "Van der Waals gas at its critical point", value: 0.375, unit: "", ref: "wexler-pchem", where: "Section 1.4, worked example \"van der Waals critical constants and Z_c for CO₂\"" },
      { label: "Carbon dioxide at its critical point, measured", value: 0.27, unit: "", ref: "wexler-pchem", where: "Section 1.4, worked example \"van der Waals critical constants and Z_c for CO₂\", step 5 (approximate)" },
    ],
  },
  {
    id: "henrys-law-constant", name: "Henry's law constant", symbol: "k", si: "mol/m^3/Pa", units: ["mol/L/kPa", "mol/L/atm", "mol/m^3/Pa"],
    plain: "How much of a gas dissolves in each litre of a liquid for each unit of pressure of that gas. It depends on the gas, on the liquid and on the temperature.",
    aka: [],
    otherSymbols: ["k_H, often with the pressure divided by a mole fraction instead"],
    refValues: [
      { label: "Oxygen in water at 20 °C", value: 1.36e-5, unit: "mol/L/kPa", ref: "openstax-chem", where: "Section 11.3, worked example \"Application of Henry's Law\"" },
      { label: "Oxygen in water at 30 °C, estimated from a graph", value: 1.2e-3, unit: "mol/L/atm", ref: "openstax-chem", where: "Section 11.3, worked example \"Thermal Pollution and Oxygen Solubility\"" },
    ],
  },
  {
    id: "molal-temperature-constant", name: "Boiling point or freezing point constant", symbol: "K_b", si: "K*kg/mol", units: ["K*kg/mol"],
    plain: "How many degrees the boiling point rises, or the freezing point falls, when one mole of dissolved particles is added to each kilogram of a solvent. Each solvent has its own two values.",
    aka: ["ebullioscopic constant, for boiling", "cryoscopic constant, for freezing", "molal boiling point or freezing point constant"],
    otherSymbols: ["K_f or K_m for freezing and melting"],
    refValues: [
      { label: "Water, boiling", value: 0.512, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
      { label: "Water, freezing", value: 1.86, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
      { label: "Benzene, boiling", value: 2.53, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
      { label: "Benzene, freezing", value: 5.12, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
      { label: "Chloroform, boiling", value: 3.63, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
      { label: "Chloroform, freezing", value: 4.68, unit: "K*kg/mol", ref: "openstax-chem", where: T_BOIL_FREEZE },
    ],
  },
  {
    id: "vant-hoff-factor", name: "Van 't Hoff factor", symbol: "i", si: "", units: [""],
    plain: "How many separate particles each dissolved unit of a substance gives in a solution. It is 1 for sugar, whose molecules stay whole, and close to 2 for table salt, which splits into two ions.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Sucrose, 0.050 molal in water, measured", value: 1.0, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
      { label: "Sodium chloride, 0.050 molal in water, measured", value: 1.9, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
      { label: "Hydrogen chloride, 0.050 molal in water, measured", value: 1.9, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
      { label: "Magnesium sulfate, 0.050 molal in water, measured", value: 1.3, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
      { label: "Magnesium chloride, 0.050 molal in water, measured", value: 2.7, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
      { label: "Iron(III) chloride, 0.050 molal in water, measured", value: 3.4, unit: "", ref: "openstax-chem", where: T_VANT_HOFF },
    ],
  },
  {
    id: "phase-boundary-slope", name: "Slope of a phase boundary", symbol: "s", si: "Pa/K", units: ["Pa/K", "kPa/K", "bar/K"],
    plain: "How much the pressure has to change for each kelvin so that two phases of a substance, such as ice and water, stay in balance. It is the steepness of a line in a phase diagram.",
    aka: ["slope of a coexistence curve"],
    otherSymbols: ["dP/dT"],
    refValues: [
      { label: "Ice and water at 273.15 K", value: -1.35e7, unit: "Pa/K", ref: "wexler-pchem", where: "Section 6.2, worked example \"Melting of Ice and the Negative-Slope Coexistence Curve\"" },
    ],
  },
  {
    id: "surface-tension", name: "Surface tension", symbol: "gamma", si: "N/m", units: ["mN/m", "N/m"],
    plain: "How strongly the surface of a liquid pulls itself together: the energy needed to make the surface larger, for each unit of new area. Water has a high value, which is why it forms drops.",
    aka: [],
    otherSymbols: ["T in the source", "σ"],
    refValues: [
      { label: "Water at 25 °C", value: 71.99, unit: "mN/m", ref: "openstax-chem", where: T_SURFACE },
      { label: "Mercury at 25 °C", value: 458.48, unit: "mN/m", ref: "openstax-chem", where: T_SURFACE },
      { label: "Ethanol at 25 °C", value: 21.97, unit: "mN/m", ref: "openstax-chem", where: T_SURFACE },
      { label: "Octane at 25 °C", value: 21.14, unit: "mN/m", ref: "openstax-chem", where: T_SURFACE },
      { label: "Ethylene glycol at 25 °C", value: 47.99, unit: "mN/m", ref: "openstax-chem", where: T_SURFACE },
      { label: "Whole blood at 37 °C", value: 0.058, unit: "N/m", ref: "openstax-cp", where: "Section 11.8, table \"Surface Tension of Some Liquids\"" },
    ],
  },
  {
    id: "number-of-components", name: "Number of components", symbol: "c", si: "", units: [""],
    plain: "How many chemical substances are needed to say what every phase of a mixture is made of. Pure water has one, salt water has two.",
    aka: [],
    otherSymbols: ["C"],
    refValues: [],
  },
  {
    id: "number-of-phases", name: "Number of phases", symbol: "p", si: "", units: [""],
    plain: "How many different uniform parts, such as solid, liquid and gas, are present side by side. Ice floating in water makes two.",
    aka: [],
    otherSymbols: ["P"],
    refValues: [],
  },
  {
    id: "phase-degrees-of-freedom", name: "Degrees of freedom of phases in equilibrium", symbol: "f", si: "", units: [""],
    plain: "How many conditions, such as temperature and pressure, can be chosen freely while the same phases stay side by side in balance.",
    aka: ["number of independent variables"],
    otherSymbols: ["F"],
    refValues: [
      { label: "One pure substance in one phase", value: 2, unit: "", ref: "peverati-pchem1", where: "Section 12.2, text after equation 12.9" },
      { label: "One pure substance in two phases", value: 1, unit: "", ref: "peverati-pchem1", where: "Section 12.2, text after equation 12.9" },
      { label: "One pure substance in three phases (triple point)", value: 0, unit: "", ref: "peverati-pchem1", where: "Section 12.2, text after equation 12.9" },
    ],
  },
  {
    id: "atoms-per-cell", name: "Number of atoms in a unit cell", symbol: "N_cell", si: "", units: [""],
    plain: "How many whole atoms belong to one of the small equal blocks from which a crystal is built. An atom on a corner or a face is shared, so only a part of it counts.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Simple cubic structure (polonium)", value: 1, unit: "", ref: "openstax-chem", where: "Section 10.6, worked example \"Calculation of Atomic Radius and Density for Metals, Part 1\"" },
      { label: "Body-centred cubic structure", value: 2, unit: "", ref: "openstax-chem", where: "Section 10.6, text on body-centered cubic solids" },
      { label: "Face-centred cubic structure (calcium)", value: 4, unit: "", ref: "openstax-chem", where: "Section 10.6, worked example \"Calculation of Atomic Radius and Density for Metals, Part 2\"" },
    ],
  },
  {
    id: "unit-cell-edge", name: "Edge length of a unit cell", symbol: "a", si: "m", units: ["pm", "nm", "m"],
    plain: "How long one side is of the small block that is repeated over and over to build a crystal. It is a few hundred picometres: a millionth of a millimetre holds two or three such blocks.",
    aka: ["lattice constant", "lattice parameter"],
    otherSymbols: ["l"],
    refValues: [
      { label: "Polonium in its alpha form, simple cubic", value: 336, unit: "pm", ref: "openstax-chem", where: "Section 10.6, worked example \"Calculation of Atomic Radius and Density for Metals, Part 1\"" },
      { label: "Calcium, face-centred cubic", value: 558.8, unit: "pm", ref: "openstax-chem", where: "Section 10.6, worked example \"Calculation of Atomic Radius and Density for Metals, Part 2\"" },
      { label: "Silver, face-centred cubic", value: 409, unit: "pm", ref: "openstax-chem", where: "Section 10.6, \"Check Your Learning\" after the example on calcium" },
      { label: "Lithium chloride, face-centred cubic", value: 0.514, unit: "nm", ref: "openstax-chem", where: "Section 10.6, worked example \"Calculation of Ionic Radii\"" },
      { label: "Nickel", value: 0.3524, unit: "nm", ref: "openstax-chem", where: "Section 10.6, \"Check Your Learning\" after the example on polonium" },
    ],
  },
];
