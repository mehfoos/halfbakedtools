// Quantities first used by the rotation records.
import type { Quantity } from "./types.ts";

export const QUANTITIES_ROTATION: Quantity[] = [
  {
    id: "angular-acceleration", name: "Angular acceleration", symbol: "alpha", si: "rad/s^2", units: ["rad/s^2", "rev/s^2", "deg/s^2"],
    plain: "How fast the angular velocity changes. A sign opposite to that of the angular velocity means the turning slows down.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Bicycle wheel spun up on a repair stand (average)", value: 5.24, unit: "rad/s^2", ref: "openstax-up1", where: "Section 10.1, worked example \"A Spinning Bicycle Wheel\"" },
      { label: "Fishing reel, line pulled out by a big fish", value: 110, unit: "rad/s^2", ref: "openstax-up1", where: "Section 10.2, worked example \"Calculating the Acceleration of a Fishing Reel\"" },
    ],
  },
  {
    id: "moment-of-inertia", name: "Moment of inertia", symbol: "I", si: "kg*m^2", units: ["kg*m^2", "g*cm^2"],
    plain: "How hard it is to change how fast an object turns. It depends on the mass, on how far that mass is from the axis, and so on which axis is chosen.",
    aka: ["rotational inertia", "rotational mass"],
    otherSymbols: ["I_CM for the value about an axis through the centre of mass"],
    refValues: [
      { label: "Gymnast stretched out (as a 1.8 m rod)", value: 21.6, unit: "kg*m^2", ref: "openstax-up1", where: "Section 11.3, worked example \"Dismount from a High Bar\"" },
      { label: "Gymnast tucked in", value: 5.4, unit: "kg*m^2", ref: "openstax-up1", where: "Section 11.3, worked example \"Dismount from a High Bar\"" },
      { label: "Four blades of a small helicopter", value: 1067, unit: "kg*m^2", ref: "openstax-up1", where: "Section 10.4, worked example \"Calculating Helicopter Energies\"" },
      { label: "Submarine propeller", value: 800, unit: "kg*m^2", ref: "openstax-up1", where: "Section 10.4, Check Your Understanding (the nuclear submarine)" },
    ],
  },
  {
    id: "torque", name: "Torque", symbol: "tau", si: "N*m", units: ["N*m", "kN*m"],
    plain: "How strongly a force turns something about an axis. Pushing harder, or further from the axis, gives more torque.",
    aka: ["moment", "bending moment, for the turning effect inside a loaded beam"],
    otherSymbols: ["M for a bending moment", "T for the torque in a shaft", "τ_net for the sum of all the torques on an object"],
    refValues: [
      { label: "Tightening the cylinder head bolts of a car", value: 62, unit: "N*m", ref: "openstax-up1", where: "Section 10.6, problem on cylinder head bolts" },
      { label: "Car engine", value: 200, unit: "N*m", ref: "openstax-up1", where: "Chapter 10, Additional Problems (the automobile engine)" },
      { label: "Keeping a wind turbine turning at 6 rad/s", value: 500e3, unit: "N*m", ref: "openstax-up1", where: "Section 10.8, Check Your Understanding (the wind turbine)" },
    ],
  },
  {
    id: "angular-momentum", name: "Angular momentum", symbol: "L", si: "kg*m^2/s", units: ["kg*m^2/s"],
    plain: "The counterpart of momentum for turning. It stays the same as long as there is no net torque from outside.",
    aka: [],
    otherSymbols: ["l for the angular momentum of a single particle"],
    refValues: [
      { label: "Sun, turning", value: 1.63e+41, unit: "kg*m^2/s", ref: "quarles-cosmology", where: "chapter 17, exercise in \"Black Holes Have No Hair!\"" },
    ],
  },
  {
    id: "length", name: "Length", symbol: "L", si: "m", units: ["m", "km", "cm", "mm"],
    plain: "The size of an object along one direction.",
    aka: [],
    otherSymbols: ["l for the length of a tube", "L₀ for the length before stretching, ΔL for the change in length"],
    refValues: [
      { label: "Thickness of a nerve cell membrane", value: 8, unit: "nm", ref: "openstax-cp", where: "Section 20.7, text" },
      { label: "Leg of an average adult", value: 0.9, unit: "m", ref: "messina-biophysics", where: "Topic 1, text after equation 1.12 (\"approximately\")" },
      { label: "Longest nerve fibres in the limbs, up to", value: 1.0, unit: "m", ref: "messina-biophysics", where: "Topic 11, Neural Conduction, \"Neurobiology Review\"" },
    ],
  },
  {
    id: "volume", name: "Volume", symbol: "V", si: "m^3", units: ["m^3", "L", "mL", "cm^3"],
    plain: "The amount of space something takes up. One litre (L) is one thousandth of a cubic metre.",
    aka: [],
    otherSymbols: ["V₀ for the volume before squeezing, ΔV for the change in volume"],
    refValues: [
      { label: "Blood pumped by one ventricle in one beat, adult of 70 kg at rest, mean", value: 70, unit: "mL", ref: "openstax-ap", where: "Section 19.4, \"Resting Cardiac Output\"" },
      { label: "Air of one quiet breath", value: 500, unit: "mL", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Volumes and Capacities\"" },
      { label: "Total air in the lungs, man", value: 6000, unit: "mL", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Volumes and Capacities\"" },
      { label: "Total air in the lungs, woman", value: 4200, unit: "mL", ref: "openstax-ap", where: "Section 22.3, \"Respiratory Volumes and Capacities\"" },
    ],
  },
  {
    id: "pressure", name: "Pressure", symbol: "p", si: "Pa", units: ["Pa", "kPa", "MPa", "bar", "atm", "psi", "mmHg", "cmH2O"],
    plain: "Force spread over an area: the force on each square metre. Absolute pressure counts from zero; gauge pressure counts from the pressure of the atmosphere.",
    aka: ["bulk stress, for an increase in pressure"],
    otherSymbols: ["p₀ for the pressure of the atmosphere", "Δp for a change in pressure"],
    refValues: [
      { label: "Atmosphere at sea level, average", value: 1.013e5, unit: "Pa", ref: "openstax-up1", where: "Section 14.2, \"Units of pressure\"" },
      { label: "Car tyre (absolute; its gauge reads 34 psi)", value: 336e3, unit: "Pa", ref: "openstax-up1", where: "Section 14.2, \"Absolute Pressure\"" },
      { label: "Bicycle tyre (gauge pressure)", value: 3.5e5, unit: "Pa", ref: "openstax-up1", where: "Section 14.2, problem on bicycle tyres" },
      { label: "Normal blood pressure, higher reading (120 mm Hg)", value: 1.6e4, unit: "Pa", ref: "openstax-up1", where: "Chapter 14, Additional Problems (blood pressure)" },
      { label: "Water on a dam, 40.0 m deep (without the atmosphere)", value: 392e3, unit: "Pa", ref: "openstax-up1", where: "Section 14.1, worked example \"What Force Must a Dam Withstand?\"" },
      { label: "Blood in large arteries, at rest, highest during a beat (systolic), upper end of the range", value: 140, unit: "mmHg", ref: "openstax-cp", where: "Section 11.9, table \"Typical Pressures in Humans\"" },
    ],
  },
  {
    id: "stress", name: "Stress", symbol: "sigma", si: "Pa", units: ["Pa", "kPa", "MPa", "GPa", "psi"],
    plain: "The force on each square metre of a cross-section of a material when it is stretched, squeezed, or pushed sideways.",
    aka: ["tensile stress, for stretching", "compressive stress, for squeezing", "shear stress, for a force along the surface"],
    otherSymbols: ["τ for shear stress", "The physics source writes the word \"stress\" and gives it no letter"],
    refValues: [
      { label: "Aluminium breaks", value: 2.2e8, unit: "Pa", ref: "openstax-up1", where: "Section 12.4 (\"ultimate stress for aluminum\")" },
      { label: "Steel breaks, strongest kinds", value: 20.0e8, unit: "Pa", ref: "openstax-up1", where: "Section 12.4 (\"may be as high as\", depending on the kind of steel)" },
      { label: "Steel rod holding a 550 kg platform", value: 1.8e8, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, worked example \"Stretching a Rod\"" },
    ],
  },
  {
    id: "strain", name: "Strain", symbol: "epsilon", si: "", units: [""],
    plain: "How much a material changes in size or shape, as a fraction of its original size. It is a pure number.",
    aka: ["fractional change in length, for stretching"],
    otherSymbols: ["The source writes the word \"strain\" and gives it no letter"],
    refValues: [
      { label: "2.0 m wire stretched by 1.0 mm", value: 5.0e-4, unit: "", ref: "openstax-up1", where: "Section 12.3, Check Your Understanding (the 2.0 m wire)" },
    ],
  },
  {
    id: "elastic-modulus", name: "Elastic modulus", symbol: "Y", si: "Pa", units: ["Pa", "kPa", "MPa", "GPa"],
    plain: "How stiff a material is: the stress divided by the strain it causes. A large value means the material hardly changes shape.",
    aka: ["Young's modulus, for stretching", "bulk modulus, for squeezing from all sides", "shear modulus, for pushing sideways"],
    otherSymbols: ["E for Young's modulus in engineering", "B for the bulk modulus", "S or G for the shear modulus"],
    refValues: [
      { label: "Steel, Young's modulus", value: 20.0e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
      { label: "Aluminium, Young's modulus", value: 7.0e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
      { label: "Concrete, Young's modulus", value: 2.0e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
      { label: "Human hair, Young's modulus", value: 1.0e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
      { label: "Steel, bulk modulus", value: 16.0e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
      { label: "Water, bulk modulus", value: 0.22e10, unit: "Pa", ref: "openstax-up1", where: "Section 12.3, table \"Approximate Elastic Moduli for Selected Materials\"" },
    ],
  },
  {
    id: "volume-flow-rate", name: "Volume flow rate", symbol: "Q", si: "m^3/s", units: ["m^3/s", "L/s", "L/min", "mL/min", "cm^3/s"],
    plain: "The volume of fluid passing a point each second.",
    aka: ["flow rate"],
    otherSymbols: [],
    refValues: [
      { label: "Heart of a resting adult", value: 5.0, unit: "L/min", ref: "openstax-up1", where: "Section 14.5, problem on the heart of a resting adult" },
      { label: "Garden hose filling a swimming pool", value: 60, unit: "L/min", ref: "openstax-up1", where: "Section 14.5, problem on filling a swimming pool" },
      { label: "Huka Falls, New Zealand (average)", value: 300000, unit: "L/s", ref: "openstax-up1", where: "Section 14.5, problem on the Huka Falls" },
      { label: "Blood through the kidneys", value: 1050, unit: "mL/min", ref: "openstax-ap", where: "Section 25.5, table \"Calculating Urine Formation per Day\"" },
      { label: "Liquid filtered by the kidneys, man, average", value: 125, unit: "mL/min", ref: "openstax-ap", where: "Section 25.5, \"Glomerular Filtration Rate (GFR)\"" },
      { label: "Oxygen used by the body at rest", value: 250, unit: "mL/min", ref: "openstax-cp", where: "Section 7.8, table \"Basal Metabolic Rates (BMR)\"" },
    ],
  },
  {
    id: "reynolds-number", name: "Reynolds number", symbol: "N_R", si: "", units: [""],
    plain: "A pure number that helps to tell smooth flow from turbulent flow.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Flow in a tube is smooth (laminar) below about", value: 2000, unit: "", ref: "openstax-up1", where: "Section 14.7, \"Measuring Turbulence\"" },
      { label: "Flow in a tube is turbulent above about", value: 3000, unit: "", ref: "openstax-up1", where: "Section 14.7, \"Measuring Turbulence\"" },
    ],
  },
  {
    id: "flow-resistance", name: "Resistance to flow", symbol: "R", si: "Pa*s/m^3", units: ["Pa*s/m^3", "mmHg*min/L"],
    plain: "How strongly a tube holds back a fluid: the pressure difference needed for each unit of flow rate.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Concrete in a hose 50.0 m long and 8.00 cm wide", value: 2.40e9, unit: "Pa*s/m^3", ref: "openstax-up1", where: "Section 14.7, problem on pumping concrete (printed as 2.40 × 10⁹ N·s/m⁵, which is the same unit)" },
    ],
  },
  {
    id: "eccentricity", name: "Eccentricity", symbol: "e", si: "", units: [""],
    plain: "A pure number that gives the shape of an orbit. It is 0 for a circle, and close to 1 for a very long, thin ellipse.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Circle", value: 0, unit: "", ref: "openstax-up1", where: "Section 13.5, text after equation 13.10" },
      { label: "Parabola", value: 1, unit: "", ref: "openstax-up1", where: "Section 13.5, text after equation 13.10" },
      { label: "Orbit of Venus", value: 0.01, unit: "", ref: "openstax-astro", where: "Section 3.4, table \"Orbital Data for the Planets\"" },
      { label: "Orbit of Earth", value: 0.02, unit: "", ref: "openstax-astro", where: "Section 3.4, table \"Orbital Data for the Planets\"" },
      { label: "Orbit of Mars", value: 0.09, unit: "", ref: "openstax-astro", where: "Section 3.4, table \"Orbital Data for the Planets\"" },
      { label: "Orbit of Mercury", value: 0.21, unit: "", ref: "openstax-astro", where: "Section 3.4, table \"Orbital Data for the Planets\"" },
      { label: "Orbit of the Hulse-Taylor pulsar", value: 0.6171338, unit: "", ref: "tissino-gp", where: "notes of 3 April, \"Pulsar signal measurement\"" },
    ],
  },
];
