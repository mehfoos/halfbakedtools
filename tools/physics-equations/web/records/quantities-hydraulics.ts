// Quantities first used by the pipe, channel and groundwater records.
import type { Quantity } from "./types.ts";

const M = "maurer-hydraulics";
const WATER = "Table 2.1, \"Water properties in SI units\"";
const SOIL = "Figure 9.3, \"Green-Ampt Parameter Estimates and Ranges based on Soil Texture\"";

export const QUANTITIES_HYDRAULICS: Quantity[] = [
  {
    id: "specific-weight", name: "Specific weight", symbol: "gamma", si: "N/m^3", units: ["N/m^3", "kN/m^3"],
    plain: "The weight of each unit of volume of a substance. It is the density times the acceleration due to gravity.",
    aka: ["weight density"],
    otherSymbols: [],
    refValues: [
      { label: "Water at 0 °C", value: 9809, unit: "N/m^3", ref: M, where: WATER },
      { label: "Water at 20 °C", value: 9793, unit: "N/m^3", ref: M, where: WATER },
      { label: "Water at 40 °C", value: 9734, unit: "N/m^3", ref: M, where: WATER },
      { label: "Water at 60 °C", value: 9645, unit: "N/m^3", ref: M, where: WATER },
      { label: "Water at 80 °C", value: 9533, unit: "N/m^3", ref: M, where: WATER },
      { label: "Water at 100 °C", value: 9399, unit: "N/m^3", ref: M, where: WATER },
    ],
  },
  {
    id: "kinematic-viscosity", name: "Kinematic viscosity", symbol: "nu", si: "m^2/s", units: ["m^2/s", "mm^2/s", "cm^2/s"],
    plain: "The viscosity of a fluid divided by its density. It is the form of viscosity that the Reynolds number needs when the density is not given separately.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Water at 0 °C", value: 1.734e-6, unit: "m^2/s", ref: M, where: WATER },
      { label: "Water at 10 °C", value: 1.311e-6, unit: "m^2/s", ref: M, where: WATER },
      { label: "Water at 20 °C", value: 1.023e-6, unit: "m^2/s", ref: M, where: WATER },
      { label: "Water at 40 °C", value: 6.751e-7, unit: "m^2/s", ref: M, where: WATER },
      { label: "Water at 60 °C", value: 4.857e-7, unit: "m^2/s", ref: M, where: WATER },
      { label: "Water at 100 °C", value: 3.029e-7, unit: "m^2/s", ref: M, where: WATER },
    ],
  },
  {
    id: "mass-flow-rate", name: "Mass flow rate", symbol: "m_dot", si: "kg/s", units: ["kg/s", "g/s", "kg/h", "t/h"],
    plain: "The mass of fluid that passes a point in each unit of time.",
    aka: ["mass flux through a system"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "head", name: "Head", symbol: "h", si: "m", units: ["m", "cm", "mm"],
    plain: "Energy of a fluid for each unit of its weight. It is measured as a length: the height to which that energy could lift the fluid.",
    aka: ["energy head"],
    otherSymbols: ["E for the total head and for the specific energy", "s for a drawdown, a fall in head"],
    refValues: [],
  },
  {
    id: "friction-factor", name: "Friction factor", symbol: "f", si: "", units: [""],
    plain: "A pure number that says how strongly the wall of a pipe slows the flow. It depends on the Reynolds number and on how rough the wall is compared with the width of the pipe.",
    aka: ["Darcy-Weisbach friction factor"],
    otherSymbols: [],
    refValues: [
      { label: "Pipe 0.5 m wide with a roughness of 0.046 mm, at a Reynolds number of 1.036 × 10⁶", value: 0.0133, unit: "", ref: M, where: "Section 4.4.3, Example 4.2" },
      { label: "Pipe with a relative roughness of 0.01, at a Reynolds number of 40 000 (read from a chart)", value: 0.04, unit: "", ref: "doe-1012", where: "Volume 3, \"Head Loss\", subsection \"Friction Factor\", example (page 32)" },
    ],
  },
  {
    id: "absolute-roughness", name: "Absolute roughness", symbol: "k_s", si: "m", units: ["m", "mm", "um"],
    plain: "The average height of the bumps on the inside wall of a pipe.",
    aka: [],
    otherSymbols: ["ε in the DOE handbook"],
    refValues: [],
  },
  {
    id: "kinetic-energy-factor", name: "Kinetic energy adjustment factor", symbol: "alpha", si: "", units: [""],
    plain: "A pure number that corrects the kinetic energy of a flow when the fluid does not move at the same speed all over the cross-section.",
    aka: [],
    otherSymbols: [],
    refValues: [{ label: "Turbulent flow in circular pipes, the value usually taken", value: 1.0, unit: "", ref: M, where: "Section 4.2, text after equation 4.2" }],
  },
  {
    id: "loss-coefficient", name: "Loss coefficient", symbol: "k", si: "", units: [""],
    plain: "A pure number for one bend, valve or other fitting: the head lost there as a multiple of the velocity head.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "froude-number", name: "Froude number", symbol: "Fr", si: "", units: [""],
    plain: "A pure number that compares the speed of the flow in an open channel with the root of g times its depth. Below 1 the flow is slow and deep, above 1 it is fast and shallow.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "manning-roughness", name: "Manning roughness coefficient", symbol: "n", si: "", units: [""],
    plain: "A number that says how strongly the bed and sides of a channel slow the water. A rougher channel has a larger value.",
    aka: ["Manning's n"],
    otherSymbols: [],
    refValues: [{ label: "Concrete channel in a worked example", value: 0.013, unit: "", ref: M, where: "Section 5.8.2, Example 5.10" }],
  },
  {
    id: "manning-unit-constant", name: "Unit constant in the Manning equation", symbol: "C", si: "m^(1/3)/s", units: ["m^(1/3)/s"],
    plain: "The number that fits the Manning equation to the units in use. It is 1 in SI units.",
    aka: [],
    otherSymbols: [],
    refValues: [{ label: "SI units", value: 1.0, unit: "m^(1/3)/s", ref: M, where: "Section 5.2, text after equation 5.2" }],
  },
  {
    id: "channel-slope", name: "Slope of a channel", symbol: "S", si: "", units: [""],
    plain: "How far the bed of a channel drops for each unit of length along it. It is a pure number.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "flow-per-width", name: "Flow per unit width", symbol: "q", si: "m^2/s", units: ["m^2/s"],
    plain: "The volume flow rate in a rectangular channel divided by the width of the channel.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "flow-per-area", name: "Flow per unit area through the ground", symbol: "q", si: "m/s", units: ["m/s", "m/d", "cm/h"],
    plain: "The volume of water that crosses each unit of area of soil or rock in each unit of time. It has the unit of a speed.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "hydraulic-conductivity", name: "Hydraulic conductivity", symbol: "K", si: "m/s", units: ["m/s", "m/d", "cm/h"],
    plain: "How easily water moves through a soil or rock. Water passes easily through sand and very slowly through clay.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Sand in the source's drawing of a confined aquifer", value: 50, unit: "m/d", ref: M, where: "Figure 13.5" },
      { label: "Loam, saturated", value: 1.32, unit: "cm/h", ref: M, where: SOIL },
      { label: "Silt loam, saturated", value: 0.68, unit: "cm/h", ref: M, where: SOIL },
      { label: "Sandy clay, saturated", value: 0.12, unit: "cm/h", ref: M, where: SOIL },
      { label: "Clay, saturated", value: 0.06, unit: "cm/h", ref: M, where: SOIL },
    ],
  },
  {
    id: "transmissivity", name: "Transmissivity", symbol: "T", si: "m^2/s", units: ["m^2/s", "m^2/d"],
    plain: "How easily water moves through the whole thickness of a water-bearing layer: its hydraulic conductivity times its thickness.",
    aka: [],
    otherSymbols: [],
    refValues: [{ label: "Aquifer in a worked calculation of drawdown", value: 1.1e3, unit: "m^2/d", ref: M, where: "Section 13.4.2, R code after equation 13.10" }],
  },
  {
    id: "storativity", name: "Storativity", symbol: "S", si: "", units: [""],
    plain: "A pure number that says how much water a water-bearing layer gives out, or takes in, when its head changes.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Aquifer in a worked calculation of drawdown", value: 1.8e-4, unit: "", ref: M, where: "Section 13.4.2, R code after equation 13.10" },
      { label: "Aquifer in Example 13.2", value: 0.001, unit: "", ref: M, where: "Section 13.4.2, Example 13.2" },
    ],
  },
  {
    id: "well-function-variable", name: "Variable of the well function", symbol: "u", si: "", units: [""],
    plain: "A pure number that combines the distance from a well, the time since pumping began and the properties of the ground.",
    aka: ["Boltzmann variable"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "well-function", name: "Well function", symbol: "W", si: "", units: [""],
    plain: "A pure number, worked out from the variable u, that says how far the drawdown around a pumped well has grown.",
    aka: ["exponential integral"],
    otherSymbols: [],
    refValues: [],
  },
];
