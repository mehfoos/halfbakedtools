// Quantities for the heart, the blood, breathing and the energy of the body.
import type { Quantity } from "./types.ts";

export const QUANTITIES_BODY: Quantity[] = [
  {
    id: "heart-rate", name: "Heart rate", symbol: "HR", si: "1/s", units: ["1/s", "1/min"],
    plain: "How many times the heart beats in each second or minute. Doctors count beats per minute.",
    aka: ["pulse rate"],
    otherSymbols: [],
    refValues: [
      { label: "Adult at rest, average", value: 75, unit: "1/min", ref: "openstax-ap", where: "Section 19.4, \"Resting Cardiac Output\"" },
      { label: "Healthy young person during exercise, the source's example", value: 150, unit: "1/min", ref: "openstax-ap", where: "Section 19.4, \"Exercise and Maximum Cardiac Output\"" },
    ],
  },
  {
    id: "breathing-rate", name: "Breathing rate", symbol: "RR", si: "1/s", units: ["1/s", "1/min"],
    plain: "How many breaths there are in each second or minute. One breath is one breath in and one breath out.",
    aka: ["respiratory rate"],
    otherSymbols: [],
    refValues: [
      { label: "Adult, lower end of the normal range", value: 12, unit: "1/min", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Rate and Control of Ventilation\"" },
      { label: "Adult, upper end of the normal range", value: 18, unit: "1/min", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Rate and Control of Ventilation\"" },
      { label: "Child under 1 year, lower end of the normal range", value: 30, unit: "1/min", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Rate and Control of Ventilation\"" },
      { label: "Child under 1 year, upper end of the normal range", value: 60, unit: "1/min", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Rate and Control of Ventilation\"" },
    ],
  },
  {
    id: "ejection-fraction", name: "Ejection fraction", symbol: "EF", si: "", units: [""],
    plain: "The part of the blood in a filled heart chamber that one beat pumps out. It is a number from 0 to 1 and is usually given in per cent.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Mean (58 per cent)", value: 0.58, unit: "", ref: "openstax-ap", where: "Section 19.4, \"Resting Cardiac Output\"" },
      { label: "Lower end of the usual range (55 per cent)", value: 0.55, unit: "", ref: "openstax-ap", where: "Section 19.4, \"Resting Cardiac Output\"" },
      { label: "Upper end of the usual range (70 per cent)", value: 0.70, unit: "", ref: "openstax-ap", where: "Section 19.4, \"Resting Cardiac Output\"" },
    ],
  },
  {
    id: "haematocrit", name: "Haematocrit", symbol: "Hct", si: "", units: [""],
    plain: "The part of the volume of blood that is red blood cells. The rest is nearly all plasma, the liquid of the blood.",
    aka: ["hematocrit", "packed cell volume"],
    otherSymbols: [],
    refValues: [
      { label: "Normal blood (about 45 per cent)", value: 0.45, unit: "", ref: "openstax-ap", where: "Section 18.1, \"Composition of Blood\"" },
      { label: "Women, mean (41 per cent)", value: 0.41, unit: "", ref: "openstax-ap", where: "Section 18.1, \"Composition of Blood\"" },
      { label: "Men, mean (47 per cent)", value: 0.47, unit: "", ref: "openstax-ap", where: "Section 18.1, \"Composition of Blood\"" },
    ],
  },
  {
    id: "filtration-fraction", name: "Filtration fraction", symbol: "FF", si: "", units: [""],
    plain: "The part of the plasma flowing through the kidneys that is filtered out of the blood.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Kidneys, example (19 per cent)", value: 0.19, unit: "", ref: "openstax-ap", where: "Section 25.5, table \"Calculating Urine Formation per Day\"" },
      { label: "Kidneys, normal (about 20 per cent)", value: 0.20, unit: "", ref: "barlow-part-one", where: "Glomerular Filtration and Tubular Function, \"Glomerular Filtration Rate\"" },
    ],
  },
  {
    id: "filtration-coefficient", name: "Filtration coefficient", symbol: "K_f", si: "m^3/s/Pa", units: ["m^3/s/Pa", "mL/min/mmHg"],
    plain: "How easily water passes through the walls of small blood vessels: the flow for each unit of pressure. It counts both how leaky the wall is and how large its area is.",
    aka: [],
    otherSymbols: ["K"],
    refValues: [],
  },
  {
    id: "reflection-coefficient", name: "Reflection coefficient of a vessel wall", symbol: "sigma", si: "", units: [""],
    plain: "How well the wall of a small blood vessel holds proteins back. It is 1 when no protein gets through and 0 when protein passes freely.",
    aka: [],
    otherSymbols: ["θ in one of the source's formulas"],
    refValues: [
      { label: "Filter of the kidney (close to 1)", value: 1, unit: "", ref: "barlow-part-one", where: "Starling Forces, \"Organ-Specific Values\"" },
      { label: "Lungs (about 0.5)", value: 0.5, unit: "", ref: "barlow-part-one", where: "Starling Forces, \"Organ-Specific Values\"" },
      { label: "Smallest vessels of the liver (close to 0)", value: 0, unit: "", ref: "barlow-part-one", where: "Starling Forces, \"Organ-Specific Values\"" },
    ],
  },
  {
    id: "wall-tension", name: "Wall tension", symbol: "T", si: "N/m", units: ["N/m", "mN/m"],
    plain: "The pull in a thin curved wall, for each metre of an imaginary cut across it.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "vessel-count", name: "Number of vessels side by side", symbol: "n", si: "", units: [""],
    plain: "How many branches share the flow at one place along the circulation.",
    aka: ["number of branches"],
    otherSymbols: [],
    refValues: [
      { label: "The aorta, the large artery that leaves the heart", value: 1, unit: "", ref: "openstax-cp", where: "Section 12.1, worked example on the aorta and the capillaries" },
      { label: "Capillaries in the body, worked out in the source", value: 5.0e9, unit: "", ref: "openstax-cp", where: "Section 12.1, worked example on the aorta and the capillaries" },
    ],
  },
  {
    id: "gas-content", name: "Gas content of blood", symbol: "C", si: "", units: ["", "mL/dL", "mL/L"],
    plain: "The volume of a gas, such as oxygen, that a volume of blood carries. It is often given in millilitres of gas per decilitre (100 mL) of blood.",
    aka: ["oxygen content"],
    otherSymbols: [],
    refValues: [
      { label: "Oxygen in blood, total, standard man of 70 kg", value: 20.4, unit: "mL/dL", ref: "barlow-part-one", where: "Oxygen Storage, in the list at the start" },
      { label: "Oxygen in blood, bound to haemoglobin, standard man of 70 kg", value: 20.1, unit: "mL/dL", ref: "barlow-part-one", where: "Oxygen Storage, in the list at the start" },
      { label: "Oxygen in blood, dissolved, standard man of 70 kg", value: 0.3, unit: "mL/dL", ref: "barlow-part-one", where: "Oxygen Storage, in the list at the start" },
    ],
  },
  {
    id: "haemoglobin-concentration", name: "Mass concentration of haemoglobin", symbol: "Hb", si: "kg/m^3", units: ["kg/m^3", "g/L", "g/dL"],
    plain: "The mass of haemoglobin, the red substance that carries oxygen, in each unit of volume of blood.",
    aka: ["hemoglobin concentration"],
    otherSymbols: ["[Hb]"],
    refValues: [],
  },
  {
    id: "oxygen-capacity", name: "Oxygen capacity of haemoglobin", symbol: "k_Hb", si: "m^3/kg", units: ["m^3/kg", "mL/g"],
    plain: "The volume of oxygen that each gram of haemoglobin can carry when it is full.",
    aka: ["Hüfner's constant"],
    otherSymbols: [],
    refValues: [
      { label: "In the living body", value: 1.34, unit: "mL/g", ref: "barlow-part-one", where: "Hypoxia, under the equation for oxygen delivery" },
      { label: "Largest value in theory", value: 1.39, unit: "mL/g", ref: "barlow-part-one", where: "Hypoxia, under the equation for oxygen delivery" },
    ],
  },
  {
    id: "gas-volume-solubility", name: "Solubility of a gas by volume", symbol: "s", si: "1/Pa", units: ["1/Pa", "mL/L/mmHg", "mL/dL/mmHg"],
    plain: "The volume of a gas that dissolves in each unit of volume of a liquid, for each unit of the pressure of that gas.",
    aka: ["solubility coefficient"],
    otherSymbols: [],
    refValues: [
      { label: "Oxygen in water at 37 °C", value: 0.03, unit: "mL/L/mmHg", ref: "barlow-part-one", where: "Hypoxia, under the equation for oxygen delivery" },
    ],
  },
  {
    id: "oxygen-saturation", name: "Oxygen saturation", symbol: "S", si: "", units: [""],
    plain: "The part of the haemoglobin that carries oxygen: 1 means that all the places for oxygen are taken. It is usually given in per cent.",
    aka: ["haemoglobin saturation"],
    otherSymbols: ["SpO₂", "SaO₂"],
    refValues: [
      { label: "Healthy person, lower end of the general range (95 per cent)", value: 0.95, unit: "", ref: "openstax-ap", where: "Section 22.5, \"Function of Hemoglobin\"" },
      { label: "Healthy person, upper end of the general range (99 per cent)", value: 0.99, unit: "", ref: "openstax-ap", where: "Section 22.5, \"Function of Hemoglobin\"" },
    ],
  },
  {
    id: "lung-compliance", name: "Compliance", symbol: "C", si: "m^3/Pa", units: ["m^3/Pa", "mL/cmH2O", "L/cmH2O"],
    plain: "How easily the lungs or the chest stretch: the extra volume for each unit of extra pressure. Stiff lungs have a low compliance.",
    aka: ["distensibility"],
    otherSymbols: ["1/elastance"],
    refValues: [
      { label: "Lungs alone, at pressures from −5 to −10 cmH₂O (about)", value: 200, unit: "mL/cmH2O", ref: "barlow-part-one", where: "Compliance, \"Compliance of the Respiratory System\"" },
      { label: "Chest wall alone, at pressures from −5 to −10 cmH₂O (about)", value: 200, unit: "mL/cmH2O", ref: "barlow-part-one", where: "Compliance, \"Compliance of the Respiratory System\"" },
      { label: "Lungs and chest wall together (about)", value: 100, unit: "mL/cmH2O", ref: "barlow-part-one", where: "Compliance, \"Compliance of the Respiratory System\"" },
    ],
  },
  {
    id: "membrane-gas-diffusivity", name: "Diffusion constant of a gas through a membrane", symbol: "D", si: "m^2/s/Pa", units: ["m^2/s/Pa"],
    plain: "How easily a gas crosses a membrane when the push is given as a difference of pressure. It is larger for a gas that dissolves well and smaller for heavy molecules.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "respiratory-quotient", name: "Respiratory quotient", symbol: "RQ", si: "", units: [""],
    plain: "How much carbon dioxide the body makes for each unit of oxygen it uses, both counted by volume. It depends on the food that is being used.",
    aka: [],
    otherSymbols: ["R"],
    refValues: [
      { label: "Carbohydrate alone", value: 1, unit: "", ref: "barlow-part-one", where: "Basal Metabolic Rate, \"Measurement of BMR using Indirect Calorimetry\"" },
      { label: "Protein alone (about; another page of the source gives 0.9)", value: 0.8, unit: "", ref: "barlow-part-one", where: "Basal Metabolic Rate, \"Measurement of BMR using Indirect Calorimetry\"" },
      { label: "Fat alone (about)", value: 0.7, unit: "", ref: "barlow-part-one", where: "Basal Metabolic Rate, \"Measurement of BMR using Indirect Calorimetry\"" },
      { label: "Western diet, usual value", value: 0.8, unit: "", ref: "barlow-part-one", where: "Oxygen Cascade, \"Alveolar Gas\"" },
    ],
  },
  {
    id: "oxygen-energy-equivalent", name: "Energy released per volume of oxygen", symbol: "e_O2", si: "J/m^3", units: ["J/m^3", "kJ/L"],
    plain: "The energy that the body sets free for each litre of oxygen it uses.",
    aka: ["energy equivalent of oxygen"],
    otherSymbols: [],
    refValues: [
      { label: "Any type of food (approximately)", value: 20, unit: "kJ/L", ref: "openstax-cp", where: "Section 7.8, \"Power Consumed at Rest\"" },
    ],
  },
];
