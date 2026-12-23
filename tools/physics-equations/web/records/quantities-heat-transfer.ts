// Quantities first used by the heat transfer and engine records.
import type { Quantity } from "./types.ts";

const CONDENSER = "Volume 1, First Law of Thermodynamics, Example 6 \"Secondary Side of Heat Exchanger\"";

export const QUANTITIES_HEAT_TRANSFER: Quantity[] = [
  {
    id: "heat-flux", name: "Heat flux", symbol: "q_dot", si: "W/m^2", units: ["W/m^2", "kW/m^2", "MW/m^2"],
    plain: "How much heat passes through each square metre of a surface in each second. It is the rate of heat flow divided by the area.",
    aka: ["heat transfer rate per unit area"],
    otherSymbols: ["Q̇″ (a Q with a dot and two small strokes) in some books", "E for the radiation that a surface gives off"],
    refValues: [
      { label: "Between the silvered walls of a thermos bottle, 100 °C inside and 20 °C outside", value: 6.9, unit: "W/m^2", ref: "mit-16-050", where: "Part 3, section 9.3, Example 1" },
    ],
  },
  {
    id: "heat-transfer-coefficient", name: "Heat transfer coefficient", symbol: "h", si: "W/m^2/K", units: ["W/m^2/K", "kW/m^2/K"],
    plain: "How easily heat passes between a surface and the fluid that flows past it: the heat flux for each degree of temperature difference. It is not a property of the fluid alone, because it also depends on the flow and on the surface.",
    aka: ["convective heat transfer coefficient", "film coefficient"],
    otherSymbols: ["U_o or h₀ for an overall heat transfer coefficient, which counts a wall and the fluid on both of its sides"],
    refValues: [
      { label: "Air round a thermocouple, value assumed in an example", value: 15, unit: "W/m^2/K", ref: "mit-16-050", where: "Part 3, section 9.3, Example 2" },
    ],
  },
  {
    id: "thermal-resistance", name: "Thermal resistance", symbol: "R", si: "K/W", units: ["K/W", "K/kW"],
    plain: "How strongly a wall, a layer or a film of fluid holds back heat: the temperature difference needed for each watt of heat flow. It plays the part that electrical resistance plays for a current.",
    aka: ["thermal resistance of a whole wall"],
    otherSymbols: ["R_th"],
    refValues: [],
  },
  {
    id: "heat-source-density", name: "Heat produced per unit volume", symbol: "alpha", si: "W/m^3", units: ["W/m^3", "kW/m^3", "MW/m^3"],
    plain: "How much heat is produced in each cubic metre of a material in each second, for example by an electric current or by nuclear reactions.",
    aka: ["volumetric thermal source strength"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "thermal-diffusivity", name: "Thermal diffusivity", symbol: "alpha", si: "m^2/s", units: ["m^2/s", "mm^2/s"],
    plain: "How well a material conducts heat compared with how much heat it takes to warm it.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "stanton-number", name: "Stanton number", symbol: "St", si: "", units: [""],
    plain: "A pure number that compares the heat that passes between a surface and a flowing fluid with the heat that the flow carries along.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "skin-friction-coefficient", name: "Skin friction coefficient", symbol: "C_f", si: "", units: [""],
    plain: "A pure number for the friction between a surface and the fluid that flows along it: the shear stress at the surface divided by ½ρc².",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "prandtl-number", name: "Prandtl number", symbol: "Pr", si: "", units: [""],
    plain: "A pure number that belongs to a fluid. It compares how easily momentum spreads through the fluid with how easily heat does. For gases it is close to 1.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air at room temperature", value: 0.71, unit: "", ref: "mit-16-050", where: "Part 3, section 3.1" },
    ],
  },
  {
    id: "biot-number", name: "Biot number", symbol: "Bi", si: "", units: [""],
    plain: "A pure number that compares how easily heat leaves the surface of a solid with how easily it moves inside the solid. When it is small, the solid has nearly the same temperature all the way through.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "heat-capacity-rate", name: "Heat capacity rate", symbol: "W", si: "W/K", units: ["W/K", "kW/K"],
    plain: "The mass flow rate of a stream multiplied by its specific heat: how much heat each second warms the whole stream by one degree.",
    aka: [],
    otherSymbols: ["ṁc_p, the product written out"],
    refValues: [],
  },
  {
    id: "view-factor", name: "View factor", symbol: "F_12", si: "", units: [""],
    plain: "The part of the radiation leaving one surface that reaches another. It lies between 0 and 1 and depends only on the shape and position of the two surfaces.",
    aka: ["shape factor", "radiation shape factor"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "enthalpy", name: "Enthalpy", symbol: "H", si: "J", units: ["J", "kJ", "MJ"],
    plain: "The internal energy of something plus its pressure multiplied by its volume. It is useful when a fluid flows, because a flowing fluid carries both parts along.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "specific-enthalpy", name: "Specific enthalpy", symbol: "h", si: "J/kg", units: ["J/kg", "kJ/kg", "MJ/kg"],
    plain: "The enthalpy of one kilogram of a substance. Tables count it from a chosen zero, for water at 0.01 °C, so in most problems only changes of enthalpy matter.",
    aka: ["enthalpy per unit mass"],
    otherSymbols: ["hₜ for stagnation enthalpy, which also counts the kinetic energy of the flow"],
    refValues: [
      { label: "Saturated steam at 40 °C", value: 2574, unit: "kJ/kg", ref: "doe-1012", where: CONDENSER },
      { label: "Liquid water at 30 °C, just condensed from steam", value: 125.8, unit: "kJ/kg", ref: "doe-1012", where: CONDENSER },
      { label: "Cooling water at 25 °C", value: 104.9, unit: "kJ/kg", ref: "doe-1012", where: CONDENSER },
      { label: "Cooling water at 18 °C", value: 75.6, unit: "kJ/kg", ref: "doe-1012", where: CONDENSER },
    ],
  },
  {
    id: "compression-ratio", name: "Compression ratio", symbol: "r", si: "", units: [""],
    plain: "The largest volume of the gas in a cylinder divided by its smallest volume: how many times smaller the gas becomes when the piston squeezes it.",
    aka: [],
    otherSymbols: ["rᵥ"],
    refValues: [],
  },
  {
    id: "specific-impulse", name: "Specific impulse", symbol: "I_sp", si: "s", units: ["s"],
    plain: "How well an engine uses its fuel to make thrust: the thrust divided by the weight of fuel used each second. It is measured in seconds.",
    aka: [],
    otherSymbols: ["Some books leave out g and give it as a speed, in m/s"],
    refValues: [
      { label: "Chemical rocket, typical", value: 250, unit: "s", ref: "weber-orbital", where: "Single Impulse Orbital Change, last paragraph" },
      { label: "Centaur rocket stage", value: 450.5, unit: "s", ref: "weber-orbital", where: "Example: Hohmann Transfer" },
    ],
  },
  {
    id: "heating-value", name: "Heating value of a fuel", symbol: "Delta_h_fuel", si: "J/kg", units: ["J/kg", "kJ/kg", "MJ/kg"],
    plain: "The chemical energy set free when one kilogram of a fuel burns.",
    aka: ["heat of combustion", "heat of reaction"],
    otherSymbols: [],
    refValues: [
      { label: "Petrol, rounded value used for an ideal engine", value: 4e7, unit: "J/kg", ref: "mit-16-050", where: "Part 2A, section 2.A.1 (the number put in for the heat of reaction of the fuel)" },
    ],
  },
];
