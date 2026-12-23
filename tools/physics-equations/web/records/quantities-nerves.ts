// Quantities for nerves, membranes, cells and muscles.
import type { Quantity } from "./types.ts";

const CCN_TABLE = "Chapter 2, table of parameters under \"Summary of Neuron Equations and Normalized Parameters\"";
const BARLOW = "Cellular, Excitable Cells";
const MES11 = "Chapter 11, Neural Conduction";

export const QUANTITIES_NERVES: Quantity[] = [
  {
    id: "membrane-potential", name: "Membrane potential", symbol: "V_m", si: "V", units: ["mV", "V"],
    plain: "The voltage across the thin wall of a living cell: the electric potential inside minus the potential outside. In a nerve cell at rest it is negative, because the inside is negative compared with the outside.",
    aka: ["transmembrane voltage", "resting potential, for a cell at rest"],
    otherSymbols: ["E for the potential at which an ion is in balance"],
    refValues: [
      { label: "Nerve cell at rest", value: -90, unit: "mV", ref: "messina-biophysics", where: `${MES11}, "Electrical Properties of Neurons" ("about")` },
      { label: "Nerve cell at rest, in another source", value: -70, unit: "mV", ref: "oreilly-ccn", where: "Chapter 2, \"Neuron Electrophysiology\" (\"about\")" },
      { label: "Typical threshold for a nerve impulse", value: -55, unit: "mV", ref: "barlow-part-one", where: `${BARLOW}, "Generating an Action Potential" ("typically")` },
      { label: "Peak of a nerve impulse", value: 30, unit: "mV", ref: "barlow-part-one", where: `${BARLOW}, "Phases of the Action Potential"` },
      { label: "Driving potential of inhibitory inputs", value: -75, unit: "mV", ref: "oreilly-ccn", where: CCN_TABLE },
      { label: "Driving potential of sodium ions", value: 55, unit: "mV", ref: "oreilly-ccn", where: "Chapter 2, \"Neuron Electrophysiology\" (\"or so\")" },
    ],
  },
  {
    id: "electrical-conductance", name: "Electrical conductance", symbol: "g", si: "1/ohm",
    units: ["nS", "uS", "mS", "S"],
    plain: "How easily electric current passes. It is one divided by the resistance. For a cell membrane, it is larger when more ion channels are open. The unit, one over an ohm, is also called the siemens (S), so one over a gigaohm is one nanosiemens (nS).",
    aka: ["conductance"],
    otherSymbols: ["G"],
    refValues: [
      { label: "Leak of a nerve cell in a computer model", value: 10, unit: "nS", ref: "oreilly-ccn", where: `${CCN_TABLE} (printed as 10 nS)` },
      { label: "Largest excitatory input in the same model", value: 100, unit: "nS", ref: "oreilly-ccn", where: `${CCN_TABLE} (printed as 100 nS)` },
      { label: "Largest inhibitory input in the same model", value: 100, unit: "nS", ref: "oreilly-ccn", where: `${CCN_TABLE} (printed as 100 nS)` },
    ],
  },
  {
    id: "ion-valence", name: "Valence of an ion", symbol: "z", si: "", units: [""],
    plain: "How many elementary charges an ion carries, with their sign. It is +1 for a potassium or sodium ion, +2 for a magnesium ion and −1 for a chloride ion.",
    aka: ["valency", "charge number"],
    otherSymbols: [],
    refValues: [
      { label: "Magnesium ion", value: 2, unit: "", ref: "barlow-part-one", where: `${BARLOW}, "Nernst Equation"` },
      { label: "Chloride ion", value: -1, unit: "", ref: "barlow-part-one", where: `${BARLOW}, "Nernst Equation"` },
    ],
  },
  {
    id: "membrane-permeability", name: "Permeability of a membrane", symbol: "P", si: "m/s", units: ["m/s", "cm/s"],
    plain: "How easily one kind of ion or molecule gets through a membrane. It is zero for something that cannot pass at all.",
    aka: ["permeability constant"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "membrane-rate", name: "Rate at which a membrane settles", symbol: "A", si: "1/s", units: ["1/s", "1/ms"],
    plain: "How quickly the voltage across a cell membrane moves to its final value. It is one divided by the time constant.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "membrane-wall-resistivity", name: "Resistance of one square metre of membrane", symbol: "rho", si: "ohm*m^2", units: ["ohm*m^2", "ohm*cm^2"],
    plain: "The resistance of a piece of membrane, for current that passes through it, multiplied by the area of the piece. A larger piece has a smaller resistance, because the current has more places to pass.",
    aka: ["wall resistivity"],
    otherSymbols: [],
    refValues: [
      { label: "Wall of a nerve fibre without myelin", value: 0.20, unit: "ohm*m^2", ref: "messina-biophysics", where: `${MES11}, table 11.1` },
      { label: "Wall of a nerve fibre with myelin", value: 40.0, unit: "ohm*m^2", ref: "messina-biophysics", where: `${MES11}, table 11.1` },
    ],
  },
  {
    id: "capacitance-per-area", name: "Capacitance per area", symbol: "c", si: "F/m^2", units: ["F/m^2", "uF/cm^2"],
    plain: "How much charge each square metre of a thin insulating layer, such as a cell membrane, holds apart for each volt across it.",
    aka: ["specific capacitance"],
    otherSymbols: ["C/A"],
    refValues: [
      { label: "Nerve fibre without myelin", value: 1e-2, unit: "F/m^2", ref: "messina-biophysics", where: `${MES11}, table 11.1` },
      { label: "Nerve fibre with myelin", value: 5e-5, unit: "F/m^2", ref: "messina-biophysics", where: `${MES11}, table 11.1` },
    ],
  },
  {
    id: "permittivity", name: "Permittivity", symbol: "epsilon", si: "F/m", units: ["F/m", "pF/m"],
    plain: "A property of an insulating material that says how much charge a capacitor filled with it can store. It is the dielectric constant of the material times the permittivity of free space.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Double layer of fat molecules in a cell membrane", value: 5e-11, unit: "F/m", ref: "messina-biophysics", where: `${MES11}, under "Capacitance"` },
    ],
  },
  {
    id: "diffusion-coefficient", name: "Diffusion constant", symbol: "D", si: "m^2/s", units: ["m^2/s", "cm^2/s", "um^2/s"],
    plain: "How fast a kind of molecule spreads by its own random motion in a given material. It is larger for small molecules, and far larger in air than in water.",
    aka: ["diffusion coefficient", "diffusivity"],
    otherSymbols: [],
    refValues: [
      { label: "Oxygen in air at 20 °C", value: 1.8e-5, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
      { label: "Hydrogen in air at 20 °C", value: 6.4e-5, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
      { label: "Oxygen in water at 20 °C", value: 1.0e-9, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
      { label: "Glucose in water at 20 °C", value: 6.7e-10, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
      { label: "Haemoglobin in water at 20 °C", value: 6.9e-11, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
      { label: "DNA in water at 20 °C", value: 1.3e-12, unit: "m^2/s", ref: "openstax-cp", where: "Section 12.7, table \"Diffusion Constants for Various Molecules\"" },
    ],
  },
  {
    id: "relative-concentration", name: "Relative concentration", symbol: "x", si: "", units: [""],
    plain: "A concentration given as a multiple of a chosen reference concentration, so that it is a pure number.",
    aka: ["dimensionless concentration"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "hill-coefficient", name: "Hill coefficient", symbol: "n", si: "", units: [""],
    plain: "A number that says how sharply a response switches from low to high as a concentration rises. The larger it is, the more the response behaves like a switch.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "response-fraction", name: "Fraction of the full response", symbol: "f", si: "", units: [""],
    plain: "How strong a response is, as a number from 0 (none) to 1 (as strong as it can be).",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "relative-muscle-length", name: "Relative length of a muscle fibre", symbol: "L_rel", si: "", units: [""],
    plain: "The length of a muscle fibre divided by the length at which it can pull hardest. It is 1 at that best length.",
    aka: ["normalised muscle fibre length"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "force-length-shape-factor", name: "Shape factor of the force-length curve", symbol: "gamma", si: "", units: [""],
    plain: "A number that says how wide the curve of muscle force against muscle length is. A larger number means that the force falls more slowly away from the best length.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Thelen's muscle model of 2003", value: 0.45, unit: "", ref: "duarte-bmc", where: "Notebook \"MuscleModeling\", \"Force-length relationship of the contractile element\"" },
    ],
  },
  {
    id: "muscle-activation", name: "Activation of a muscle", symbol: "a", si: "", units: [""],
    plain: "How strongly a muscle is switched on, as a number from 0 (not at all) to 1 (fully).",
    aka: ["activation level"],
    otherSymbols: ["u for the excitation, the signal that arrives from the nerves"],
    refValues: [],
  },
];
