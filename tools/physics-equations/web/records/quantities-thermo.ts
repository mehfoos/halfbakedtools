// Quantities of physical chemistry. Ids are used by the records; `symbol` is the usual one.
import type { Quantity } from "./types.ts";

const VIB = "Section 2.6, table of vibrational temperatures";
const ROT = "Section 2.7, table of rotational temperatures";

export const QUANTITIES_THERMO: Quantity[] = [
  {
    id: "gibbs-energy", name: "Gibbs energy", symbol: "G", si: "J", units: ["J", "kJ"],
    plain: "The enthalpy of a system less its temperature multiplied by its entropy. At constant temperature and pressure it can only fall by itself, so its change tells which way a process goes.",
    aka: ["Gibbs free energy", "free energy"],
    otherSymbols: ["ΔG for a change", "ΔG° for a change between standard states"],
    refValues: [
      { label: "Change when one mole of water turns into vapour at 298 K, both in their standard states", value: 8.6, unit: "kJ", ref: "openstax-chem", where: "Section 16.4, worked example \"Using Standard Enthalpy and Entropy Changes to Calculate ΔG°\"" },
    ],
  },
  {
    id: "helmholtz-energy", name: "Helmholtz energy", symbol: "A", si: "J", units: ["J", "kJ", "eV"],
    plain: "The internal energy of a system less its temperature multiplied by its entropy. At constant temperature and volume it can only fall by itself.",
    aka: ["Helmholtz free energy"],
    otherSymbols: ["F, in physics"],
    refValues: [
      { label: "Change when one mole of an ideal gas of single atoms expands from 10.0 L to 20.0 L at 298.15 K", value: -1.72, unit: "kJ", ref: "wexler-pchem", where: "Section 5.1, worked example \"Helmholtz Free Energy and Reversible Work\"" },
    ],
  },
  {
    id: "heat-capacity", name: "Heat capacity", symbol: "C", si: "J/K", units: ["J/K", "kJ/K"],
    plain: "The heat needed to warm a whole object or system by one degree. It depends on how much material there is.",
    aka: ["heat capacity of a body"],
    otherSymbols: ["C_V at constant volume", "C_P at constant pressure"],
    refValues: [
      { label: "Bomb calorimeter of a worked example, without its water", value: 893, unit: "J/K", ref: "openstax-chem", where: "Section 5.2, worked example \"Bomb Calorimetry\" (printed as 893 J/°C)" },
    ],
  },
  {
    id: "number-of-microstates", name: "Number of microstates", symbol: "W", si: "", units: [""],
    plain: "In how many different ways the particles of a system and their energy can be arranged while the system as a whole stays the same.",
    aka: ["multiplicity"],
    otherSymbols: ["Ω, in many books"],
    refValues: [],
  },
  {
    id: "partition-function", name: "Partition function", symbol: "Q", si: "", units: [""],
    plain: "The sum of the Boltzmann factors of all the states. When energies are counted from the lowest state, it says roughly how many states the system can reach at its temperature.",
    aka: ["sum over states"],
    otherSymbols: ["q for one molecule", "Z, in physics"],
    refValues: [
      { label: "System with two states 0.010 eV apart at 300 K", value: 1.679, unit: "", ref: "wexler-pchem", where: "Section 2.2, worked example \"Two-state system probabilities\"" },
      { label: "Vibration of a bromine molecule at 298.15 K, with energies counted from the bottom of the well", value: 0.576, unit: "", ref: "wexler-pchem", where: "Chapter 2, review, problem 2" },
      { label: "Electronic levels of nitrogen monoxide, NO, at 300 K", value: 3.13, unit: "", ref: "wexler-pchem", where: "Section 2.8, \"Electronic Partition Function\"" },
      { label: "Rotation of a carbon dioxide molecule at 298.15 K", value: 265.5, unit: "", ref: "wexler-pchem", where: "Chapter 2, review, problem 3" },
      { label: "Movement of a carbon dioxide molecule through its molar volume at 298.15 K and 1 bar", value: 7.00e30, unit: "", ref: "wexler-pchem", where: "Chapter 2, review, problem 3" },
    ],
  },
  {
    id: "inverse-thermal-energy", name: "Inverse thermal energy", symbol: "beta", si: "1/J", units: ["1/J", "1/eV"],
    plain: "One divided by the thermal energy, the Boltzmann constant multiplied by the temperature. It is large when it is cold and small when it is hot.",
    aka: ["thermodynamic beta"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "characteristic-temperature", name: "Characteristic temperature", symbol: "Theta", si: "K", units: ["K"],
    plain: "The temperature at which the thermal energy is as large as the typical step between the energy levels of a movement. Well below it, that movement is frozen in its lowest level.",
    aka: ["vibrational temperature", "rotational temperature", "Einstein temperature"],
    otherSymbols: ["Θ_vib for vibration", "Θ_rot for rotation"],
    refValues: [
      { label: "Vibration of hydrogen, H₂", value: 6332, unit: "K", ref: "wexler-pchem", where: VIB },
      { label: "Vibration of nitrogen, N₂", value: 3393, unit: "K", ref: "wexler-pchem", where: VIB },
      { label: "Vibration of iodine, I₂", value: 309, unit: "K", ref: "wexler-pchem", where: VIB },
      { label: "Rotation of hydrogen, H₂", value: 87.55, unit: "K", ref: "wexler-pchem", where: ROT },
      { label: "Rotation of nitrogen, N₂", value: 2.875, unit: "K", ref: "wexler-pchem", where: ROT },
      { label: "Rotation of iodine, I₂", value: 0.05377, unit: "K", ref: "wexler-pchem", where: ROT },
      { label: "Debye temperature of copper", value: 343, unit: "K", ref: "lippitz-molecules-solids", where: "Chapter 12, section \"Debye-Modell der Wärmekapazität\"" },
      { label: "Debye temperature of silicon", value: 645, unit: "K", ref: "lippitz-molecules-solids", where: "Chapter 12, section \"Beispiel Silizium\"" },
      { label: "Debye temperature of sodium fluoride, NaF", value: 491, unit: "K", ref: "lippitz-solids", where: "Chapter 1, caption of the figure on the thermal conductivity of NaF" },
    ],
  },
  {
    id: "symmetry-number", name: "Symmetry number", symbol: "sigma", si: "", units: [""],
    plain: "In how many positions a molecule looks exactly the same when it is turned round, the starting position included.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Carbon monoxide, CO", value: 1, unit: "", ref: "wexler-pchem", where: ROT },
      { label: "Nitrogen, N₂", value: 2, unit: "", ref: "wexler-pchem", where: ROT },
      { label: "Methane, CH₄", value: 12, unit: "", ref: "wexler-pchem", where: "Section 2.8, rotation of molecules with more than two atoms" },
    ],
  },
  {
    id: "degeneracy", name: "Degeneracy", symbol: "g", si: "", units: [""],
    plain: "How many different states have the same energy.",
    aka: ["statistical weight"],
    otherSymbols: [],
    refValues: [
      { label: "Lowest electronic level of nitrogen monoxide, NO", value: 2, unit: "", ref: "wexler-pchem", where: "Section 2.8, \"Electronic Partition Function\"" },
    ],
  },
  {
    id: "joule-thomson-coefficient", name: "Joule-Thomson coefficient", symbol: "mu_JT", si: "K/Pa", units: ["K/bar", "K/atm", "K/Pa"],
    plain: "How many degrees the temperature of a gas changes for each unit of pressure when the gas is let through a valve or a porous plug without taking in heat.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "enthalpy-pressure-slope", name: "Change of molar enthalpy with pressure", symbol: "s_H", si: "J/mol/Pa", units: ["J/mol/bar", "J/mol/Pa"],
    plain: "How much the enthalpy of one mole changes for each unit of pressure while the temperature stays the same. It is zero for an ideal gas.",
    aka: [],
    otherSymbols: ["(∂H/∂P)_T, in full"],
    refValues: [],
  },
];
