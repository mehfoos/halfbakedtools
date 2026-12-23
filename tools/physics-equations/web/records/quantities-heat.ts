// Quantities of heat, gases and thermodynamics.
import type { Quantity } from "./types.ts";

const EXPANSION = "Section 1.3, table \"Thermal Expansion Coefficients\"";
const SPECIFIC = "Section 1.4, table \"Specific Heats of Various Substances\"";
const LATENT = "Section 1.5, table \"Heats of Fusion and Vaporization\"";
const CONDUCTIVITY = "Section 1.6, table \"Thermal Conductivities of Common Substances\"";
const MOLAR = "Section 3.5, table \"Molar Heat Capacities of Dilute Ideal Gases at Room Temperature\"";

export const QUANTITIES_HEAT: Quantity[] = [
  {
    id: "temperature-difference", name: "Temperature difference", symbol: "Delta_T", si: "K", units: ["K", { label: "°C", factor: 1, note: "a difference of 1 °C equals a difference of 1 K" }],
    plain: "How much warmer or colder something gets, or how much warmer one thing is than another. A difference is the same number in kelvins as in degrees Celsius.",
    aka: ["change in temperature"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "heat", name: "Heat", symbol: "Q", si: "J", units: ["J", "kJ", "MJ"],
    plain: "Energy that moves from a hotter thing to a colder one because of the difference in temperature. An object does not contain heat: once the energy has arrived, it is part of the object's internal energy.",
    aka: ["quantity of heat", "heat transfer"],
    otherSymbols: ["Q_h for the heat exchanged with the hot reservoir of an engine", "Q_c for the heat exchanged with the cold one"],
    refValues: [
      { label: "Warming 1.00 kg of water by 1.00 °C (one kilocalorie, or one food calorie)", value: 4186, unit: "J", ref: "openstax-up2", where: "Section 1.4 (\"1.000 kcal = 4186 J\")" },
      { label: "Warming a 0.500 kg aluminium pan with 0.250 L of water from 20.0 °C to 80.0 °C", value: 89.8, unit: "kJ", ref: "openstax-up2", where: "Section 1.4, worked example \"Calculating the Required Heat\"" },
      { label: "Burning one litre of crude oil", value: 28.0, unit: "MJ", ref: "openstax-up2", where: "Section 1.5, problem on fires on oil tankers (printed as 2.80 × 10⁷ J)" },
    ],
  },
  {
    id: "specific-heat", name: "Specific heat", symbol: "c", si: "J/kg/K", units: ["J/kg/K", "kJ/kg/K"],
    plain: "The heat needed to warm one kilogram of a substance by one degree. Water has one of the largest values of any material.",
    aka: ["specific heat capacity"],
    otherSymbols: [],
    refValues: [
      { label: "Water at 15.0 °C", value: 4186, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
      { label: "Human body, average at 37 °C", value: 3500, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
      { label: "Ice, average from −50 °C to 0 °C", value: 2090, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
      { label: "Dry air at a constant pressure of 1.00 atm", value: 1015, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
      { label: "Aluminium", value: 900, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
      { label: "Iron or steel", value: 452, unit: "J/kg/K", ref: "openstax-up2", where: SPECIFIC },
    ],
  },
  {
    id: "latent-heat", name: "Latent heat", symbol: "L", si: "J/kg", units: ["J/kg", "kJ/kg"],
    plain: "The heat needed to melt or to vaporise one kilogram of a substance while its temperature stays the same. \"Latent\" means hidden: the thermometer does not show this heat.",
    aka: ["latent heat coefficient", "heat of transformation"],
    otherSymbols: ["L_f for melting and freezing (fusion)", "L_v for vaporising and condensing", "Lₛ for sublimation, straight from solid to vapour"],
    refValues: [
      { label: "Water, melting at 0 °C", value: 334, unit: "kJ/kg", ref: "openstax-up2", where: LATENT },
      { label: "Water, boiling at 100 °C", value: 2256, unit: "kJ/kg", ref: "openstax-up2", where: LATENT },
      { label: "Water, evaporating at body temperature (37.0 °C)", value: 2430, unit: "kJ/kg", ref: "openstax-up2", where: LATENT + ", note 4" },
      { label: "Ethanol, boiling at 78.3 °C", value: 854, unit: "kJ/kg", ref: "openstax-up2", where: LATENT },
      { label: "Nitrogen, boiling at −195.8 °C", value: 201, unit: "kJ/kg", ref: "openstax-up2", where: LATENT },
      { label: "Lead, melting at 327 °C", value: 24.5, unit: "kJ/kg", ref: "openstax-up2", where: LATENT },
    ],
  },
  {
    id: "linear-expansion-coefficient", name: "Coefficient of linear expansion", symbol: "alpha", si: "1/K", units: ["1/K"],
    plain: "The fraction by which the length of a material grows for each degree of warming. It changes a little with temperature.",
    aka: ["coefficient of thermal expansion"],
    otherSymbols: [],
    refValues: [
      { label: "Aluminium", value: 25e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Copper", value: 17e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Iron or steel", value: 12e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Concrete or brick, approximate", value: 12e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Ordinary glass", value: 9e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Pyrex glass", value: 3e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
    ],
  },
  {
    id: "volume-expansion-coefficient", name: "Coefficient of volume expansion", symbol: "beta", si: "1/K", units: ["1/K"],
    plain: "The fraction by which the volume of a material grows for each degree of warming. For a solid it is three times the coefficient of linear expansion.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air and most other gases at atmospheric pressure", value: 3400e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Petrol (gasoline)", value: 950e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Water", value: 210e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Mercury", value: 180e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Iron or steel", value: 35e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
      { label: "Ordinary glass", value: 27e-6, unit: "1/K", ref: "openstax-up2", where: EXPANSION },
    ],
  },
  {
    id: "thermal-conductivity", name: "Thermal conductivity", symbol: "k", si: "W/m/K", units: ["W/m/K"],
    plain: "How easily heat passes through a material. Metals have large values. Materials with many small pockets of air have low ones and keep heat in.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Copper", value: 390, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY },
      { label: "Steel", value: 80, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY + ", line \"Steel iron\"" },
      { label: "Glass, average", value: 0.84, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY },
      { label: "Water", value: 0.6, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY },
      { label: "Polystyrene foam", value: 0.035, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY },
      { label: "Air", value: 0.023, unit: "W/m/K", ref: "openstax-up2", where: CONDUCTIVITY },
    ],
  },
  {
    id: "emissivity", name: "Emissivity", symbol: "e", si: "", units: [""],
    plain: "A pure number from 0 to 1 that says how well a surface gives off and takes in radiation. A perfectly black surface has 1, and a perfect mirror has 0.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Perfectly black object (blackbody)", value: 1, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
      { label: "Human skin, for infrared radiation", value: 0.97, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
      { label: "Carbon black (used in printer toner), approximate", value: 0.95, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
      { label: "Earth, average, approximate", value: 0.65, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
      { label: "Tungsten filament of a light bulb, approximate", value: 0.5, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
      { label: "Perfect mirror", value: 0, unit: "", ref: "openstax-up2", where: "Section 1.6, under \"Radiation\"" },
    ],
  },
  {
    id: "amount-of-substance", name: "Amount of substance", symbol: "n", si: "mol", units: ["mol", "kmol", "mmol"],
    plain: "How much of a substance there is, counted in moles. One mole is about 6.02 × 10²³ atoms or molecules, whatever the substance.",
    aka: ["number of moles"],
    otherSymbols: [],
    refValues: [
      { label: "Gas in 1 m³ at 273 K and 1.00 × 10⁵ Pa", value: 44.1, unit: "mol", ref: "openstax-up2", where: "Section 2.1, worked example \"Density of Air at STP and in a Hot Air Balloon\"" },
      { label: "Air in the lungs, 2.00 L at 37.0 °C", value: 0.0784, unit: "mol", ref: "openstax-up2", where: "Section 2.1, problem on the air in the lungs" },
    ],
  },
  {
    id: "number-of-molecules", name: "Number of molecules", symbol: "N", si: "", units: [""],
    plain: "How many molecules there are. Even a small volume of gas holds a huge number of them.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "One breath of 500 mL at 0 °C and atmospheric pressure", value: 1.34e22, unit: "", ref: "openstax-up2", where: "Section 2.1, worked example \"Calculating the Number of Molecules in a Cubic Meter of Gas\"" },
      { label: "1 cm³ of gas at 0 °C and atmospheric pressure", value: 2.68e19, unit: "", ref: "openstax-up2", where: "Section 2.1, worked example \"Calculating the Number of Molecules in a Cubic Meter of Gas\", under \"Significance\"" },
    ],
  },
  {
    id: "molar-heat-capacity", name: "Molar heat capacity", symbol: "C_V", si: "J/mol/K", units: ["J/mol/K"],
    plain: "The heat needed to warm one mole of a substance by one degree. For a gas it is larger when the gas may expand than when its volume is held constant.",
    aka: ["molar specific heat"],
    otherSymbols: ["C_V at constant volume", "C_p at constant pressure"],
    refValues: [
      { label: "Ideal gas of single atoms, constant volume", value: 12.47, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
      { label: "Ideal gas of single atoms, constant pressure", value: 20.79, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
      { label: "Ideal gas with two atoms in each molecule, constant volume", value: 20.79, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
      { label: "Ideal gas with two atoms in each molecule, constant pressure", value: 29.10, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
      { label: "Ideal gas with more atoms in each molecule, constant volume", value: 24.94, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
      { label: "Ideal gas with more atoms in each molecule, constant pressure", value: 33.26, unit: "J/mol/K", ref: "openstax-up2", where: MOLAR },
    ],
  },
  {
    id: "degrees-of-freedom", name: "Degrees of freedom", symbol: "d", si: "", units: [""],
    plain: "The number of independent ways in which a molecule can move and hold energy: along three directions, by turning, and by vibrating.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Molecule of a single atom", value: 3, unit: "", ref: "openstax-up2", where: "Section 2.3, summary" },
      { label: "Molecule of two atoms, at ordinary temperatures", value: 5, unit: "", ref: "openstax-up2", where: "Section 2.3, summary" },
      { label: "Molecule of more atoms, at ordinary temperatures (approximate)", value: 6, unit: "", ref: "openstax-up2", where: "Section 2.3, summary" },
    ],
  },
  {
    id: "speed-distribution", name: "Distribution of speeds", symbol: "f", si: "s/m", units: ["s/m"],
    plain: "How the speeds of the molecules in a gas are spread out. Multiplied by a small range of speeds, it gives the fraction of the molecules whose speed lies in that range.",
    aka: ["distribution function of molecular speeds"],
    otherSymbols: ["f(v) in the source"],
    refValues: [],
  },
  {
    id: "van-der-waals-a", name: "Van der Waals constant a", symbol: "a", si: "Pa*m^6/mol^2", units: ["Pa*m^6/mol^2"],
    plain: "A constant of each real gas that says how strongly its molecules attract each other. It is found by experiment.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Water", value: 0.5537, unit: "Pa*m^6/mol^2", ref: "openstax-up2", where: "Chapter 2, Additional Problems (temperature of steam)" },
      { label: "Carbon dioxide", value: 0.3658, unit: "Pa*m^6/mol^2", ref: "openstax-up2", where: "Chapter 2, Additional Problems (decaffeinating coffee)" },
    ],
  },
  {
    id: "molar-volume", name: "Molar volume", symbol: "b", si: "m^3/mol", units: ["m^3/mol", "L/mol"],
    plain: "The volume that belongs to one mole. The constant b of the van der Waals equation is roughly the volume of the molecules themselves, without the empty space between them.",
    aka: ["van der Waals constant b, for the volume of the molecules themselves"],
    otherSymbols: [],
    refValues: [
      { label: "Water, constant b", value: 3.049e-5, unit: "m^3/mol", ref: "openstax-up2", where: "Chapter 2, Additional Problems (temperature of steam)" },
      { label: "Carbon dioxide, constant b", value: 4.286e-5, unit: "m^3/mol", ref: "openstax-up2", where: "Chapter 2, Additional Problems (decaffeinating coffee)" },
      { label: "Any ideal gas at 0 °C and atmospheric pressure, with the space between the molecules", value: 22.4, unit: "L/mol", ref: "openstax-up2", where: "Section 2.1, worked example \"Density of Air at STP and in a Hot Air Balloon\", under \"Significance\"" },
    ],
  },
  {
    id: "entropy", name: "Entropy", symbol: "S", si: "J/K", units: ["J/K", "kJ/K"],
    plain: "A property of a system that depends only on its state. It says how disordered the system is: the more ways its molecules can be arranged, the higher it is. Only changes in entropy appear in these formulas.",
    aka: [],
    otherSymbols: ["ΔS for a change in entropy"],
    refValues: [
      { label: "Change when 50 g of ice melts at 0 °C", value: 61.5, unit: "J/K", ref: "openstax-up2", where: "Section 4.6, worked example \"Entropy Change of Melting Ice\"" },
    ],
  },
  {
    id: "efficiency", name: "Efficiency", symbol: "e", si: "", units: [""],
    plain: "The part of the heat taken in that an engine turns into work: what comes out divided by what goes in. It lies between 0 and 1 and is often given in per cent.",
    aka: ["thermal efficiency"],
    otherSymbols: [],
    refValues: [
      { label: "Lawn mower engine", value: 0.25, unit: "", ref: "openstax-up2", where: "Section 4.2, worked example \"A Lawn Mower\"" },
      { label: "Best possible (Carnot) engine between 400 °C and 30 °C", value: 0.55, unit: "", ref: "openstax-up2", where: "Section 4.5, Check Your Understanding (Carnot engine)" },
      { label: "Person cycling or climbing (20 per cent)", value: 0.2, unit: "", ref: "openstax-cp", where: "Section 7.6, table \"Efficiency of the Human Body and Mechanical Devices\"" },
      { label: "Person lifting weights (9 per cent)", value: 0.09, unit: "", ref: "openstax-cp", where: "Section 7.6, table \"Efficiency of the Human Body and Mechanical Devices\"" },
      { label: "Person shovelling (3 per cent)", value: 0.03, unit: "", ref: "openstax-cp", where: "Section 7.6, table \"Efficiency of the Human Body and Mechanical Devices\"" },
    ],
  },
  {
    id: "coefficient-of-performance", name: "Coefficient of performance", symbol: "K_R", si: "", units: [""],
    plain: "How many joules of heat a refrigerator or a heat pump moves for each joule of work put into it. It can be larger than 1, because the heat is moved, not made.",
    aka: ["effectiveness of a refrigerator or heat pump", "performance coefficient"],
    otherSymbols: ["K_R for a refrigerator", "K_P for a heat pump"],
    refValues: [
      { label: "Refrigerator in a problem of the source", value: 3.0, unit: "", ref: "openstax-up2", where: "Section 4.3, first problem on a refrigerator" },
      { label: "Best possible (Carnot) refrigerator between 0 °C and 25 °C", value: 10.9, unit: "", ref: "openstax-up2", where: "Section 4.5, Check Your Understanding (Carnot refrigerator)" },
    ],
  },
  {
    id: "r-factor", name: "R factor", symbol: "R", si: "m^2*K/W", units: ["m^2*K/W"],
    plain: "How well a layer of a material keeps heat from passing through: the larger, the better it insulates. It depends on the material and on the thickness of the layer. In the United States it is given in ft²·°F·h/Btu, usually without naming the unit.",
    aka: ["R value", "thermal resistance"],
    otherSymbols: [],
    refValues: [
      { label: "Steel rod 25.0 cm long", value: 3.13e-3, unit: "m^2*K/W", ref: "openstax-up2", where: "Section 1.6, worked example \"Two Conductors End to End\"" },
      { label: "Aluminium rod 25.0 cm long", value: 1.14e-3, unit: "m^2*K/W", ref: "openstax-up2", where: "Section 1.6, worked example \"Two Conductors End to End\"" },
    ],
  },
  {
    id: "relative-humidity", name: "Relative humidity", symbol: "RH", si: "", units: [""],
    plain: "How close the air is to holding as much water vapour as it can at its temperature. It lies between 0 and 1 and is usually given in per cent: 0.5 is 50%.",
    aka: [],
    otherSymbols: ["R.H. in the source"],
    refValues: [
      { label: "Recommended for comfort indoors, lower end", value: 0.40, unit: "", ref: "openstax-up2", where: "Section 2.2, worked example \"Calculating Relative Humidity\", under \"Significance\" (printed as 40%)" },
      { label: "Recommended for comfort indoors, upper end", value: 0.60, unit: "", ref: "openstax-up2", where: "Section 2.2, worked example \"Calculating Relative Humidity\", under \"Significance\" (printed as 60%)" },
      { label: "Air saturated with water vapour", value: 1, unit: "", ref: "openstax-up2", where: "Section 2.2, text after the definition of relative humidity (printed as 100%)" },
    ],
  },
];
