// Quantities first used by the forces records.
import type { Quantity } from "./types.ts";

export const QUANTITIES_FORCES: Quantity[] = [
  {
    id: "period", name: "Period", symbol: "T", si: "s", units: ["s", "ms", "min", "h", "d"],
    plain: "The time for one complete cycle, such as one trip around a circle.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "International Space Station, one orbit", value: 5.55e3, unit: "s", ref: "openstax-up1", where: "Section 13.4, worked example \"The International Space Station\"" },
      { label: "Satellite that stays above one place on Earth (geosynchronous)", value: 1, unit: "d", ref: "openstax-up1", where: "Section 13.4, worked example \"The International Space Station\", under \"Significance\"" },
      { label: "Moon, one orbit of Earth", value: 27.3, unit: "d", ref: "openstax-up1", where: "Section 13.4, worked example \"Determining the Mass of Earth\"" },
    ],
  },
  {
    id: "frequency", name: "Frequency", symbol: "f", si: "Hz", units: ["Hz", "kHz", "MHz", "GHz", "THz"],
    plain: "How many complete cycles happen each second.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "angular-velocity", name: "Angular velocity", symbol: "omega", si: "rad/s", units: ["rad/s", "rev/s", "rev/min", "deg/s"],
    plain: "How fast something turns: the angle it turns through each second. The formulas use radians.",
    aka: ["angular speed (its size)", "angular frequency, in the source's section 4.4"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "friction-coefficient", name: "Coefficient of friction", symbol: "mu", si: "", units: [""],
    plain: "A pure number that says how strongly two surfaces grip each other. It depends on both materials and on the state of the surfaces.",
    aka: [],
    otherSymbols: ["μₛ for static friction (surfaces not sliding)", "μₖ for kinetic friction (surfaces sliding)"],
    refValues: [
      { label: "Rubber on dry concrete, static", value: 1.0, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
      { label: "Rubber on dry concrete, kinetic", value: 0.7, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
      { label: "Wood on wood, static", value: 0.5, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
      { label: "Wood on wood, kinetic", value: 0.3, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
      { label: "Shoes on ice, static", value: 0.1, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
      { label: "Shoes on ice, kinetic", value: 0.05, unit: "", ref: "openstax-up1", where: "Section 6.2, table \"Approximate Coefficients of Static and Kinetic Friction\"" },
    ],
  },
  {
    id: "spring-constant", name: "Spring constant", symbol: "k", si: "N/m", units: ["N/m", "kN/m", "N/cm"],
    plain: "How stiff a spring is: the force needed for each metre of stretch.",
    aka: ["force constant"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "drag-coefficient", name: "Drag coefficient", symbol: "C", si: "", units: [""],
    plain: "A pure number for how a body's shape resists moving through a fluid. It is found by experiment.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Airfoil (the shape of a wing)", value: 0.05, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
      { label: "Toyota Camry (a car)", value: 0.28, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
      { label: "Sphere", value: 0.45, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
      { label: "Skydiver, feet first", value: 0.70, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
      { label: "Bicycle", value: 0.90, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
      { label: "Skydiver, horizontal", value: 1.0, unit: "", ref: "openstax-up1", where: "Section 6.4, table \"Typical Values of Drag Coefficient C\"" },
    ],
  },
  {
    id: "area", name: "Area", symbol: "A", si: "m^2", units: ["m^2", "cm^2", "mm^2"],
    plain: "The size of a surface.",
    aka: ["cross-sectional area, for the area of an object that faces a fluid"],
    otherSymbols: [],
    refValues: [
      { label: "Skydiver falling head first", value: 0.18, unit: "m^2", ref: "openstax-up1", where: "Section 6.4, under \"Terminal Velocity\" (\"approximately\")" },
      { label: "Skydiver falling spread out", value: 0.70, unit: "m^2", ref: "openstax-up1", where: "Section 6.4, worked example \"Terminal Velocity of a Skydiver\"" },
    ],
  },
  {
    id: "density", name: "Density", symbol: "rho", si: "kg/m^3", units: ["kg/m^3", "g/cm^3"],
    plain: "How much mass there is in each unit of volume.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air at 0 °C and 101.3 kPa", value: 1.29, unit: "kg/m^3", ref: "openstax-up1", where: "Section 14.1, table \"Densities of Some Common Substances\"" },
      { label: "Air, as used for falling skydivers", value: 1.21, unit: "kg/m^3", ref: "openstax-up1", where: "Section 6.4, under \"Terminal Velocity\"" },
      { label: "Water at 4 °C", value: 1.000e3, unit: "kg/m^3", ref: "openstax-up1", where: "Section 14.1, table \"Densities of Water\"" },
      { label: "Sea water at 0 °C", value: 1.030e3, unit: "kg/m^3", ref: "openstax-up1", where: "Section 14.1, table \"Densities of Water\"" },
      { label: "Iron at 0 °C", value: 7.86e3, unit: "kg/m^3", ref: "openstax-up1", where: "Section 14.1, table \"Densities of Some Common Substances\"" },
      { label: "Mercury at 0 °C", value: 1.36e4, unit: "kg/m^3", ref: "openstax-up1", where: "Section 14.1, table \"Densities of Some Common Substances\"" },
    ],
  },
  {
    id: "viscosity", name: "Viscosity", symbol: "eta", si: "Pa*s", units: ["Pa*s", "mPa*s"],
    plain: "How strongly a fluid resists flowing. Honey has a high viscosity, water a low one.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air at 20 °C", value: 0.0181, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
      { label: "Water at 20 °C", value: 1.002, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
      { label: "Whole blood at 37 °C", value: 2.084, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
      { label: "Olive oil at 20 °C", value: 138, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
      { label: "Motor oil (SAE 10) at 30 °C", value: 200, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
      { label: "Glycerin at 20 °C", value: 1500, unit: "mPa*s", ref: "openstax-up1", where: "Section 14.7, table \"Coefficients of Viscosity of Various Fluids\"" },
    ],
  },
];
