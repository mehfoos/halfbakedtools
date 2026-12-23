// Quantities for guided-waves.ts.
import type { Quantity } from "./types.ts";

export const QUANTITIES_GUIDED_WAVES: Quantity[] = [
  {
    id: "resistance-per-length", name: "Resistance per unit length", symbol: "R_prime", si: "ohm/m", units: ["ohm/m", "mohm/m", "ohm/km"],
    plain: "How much electrical resistance each metre of a cable has. It counts all the conductors of the cable.",
    aka: ["distributed resistance"], otherSymbols: ["R for the resistance of a whole wire"],
    refValues: [
      { label: "Inner conductor of RG-59 coaxial cable, at 13 MHz", value: 0.82, unit: "ohm/m", ref: "ellingson-em2", where: "Impedance of a Wire, example on the inner conductor of RG-59" },
      { label: "RG-59 coaxial cable, for a slowly changing current (typical)", value: 0.1, unit: "ohm/m", ref: "ellingson-em1", where: "Coaxial Line, example on RG-59 (\"on the order of\")" },
    ],
  },
  {
    id: "conductance-per-length", name: "Conductance per unit length", symbol: "G_prime", si: "S/m", units: ["S/m", "mS/m", "uS/m"],
    plain: "How easily current leaks through the insulation from one conductor of a cable to the other, for each metre of cable. It is zero for a perfect insulator.",
    aka: ["distributed conductance"], otherSymbols: [],
    refValues: [
      { label: "RG-59 coaxial cable", value: 200, unit: "uS/m", ref: "ellingson-em1", where: "Coaxial Line, example on RG-59" },
    ],
  },
  {
    id: "inductance-per-length", name: "Inductance per unit length", symbol: "L_prime", si: "H/m", units: ["H/m", "uH/m", "nH/m"],
    plain: "How much inductance each metre of a cable has. It tells how much voltage each metre needs while the current is changing.",
    aka: ["distributed inductance"], otherSymbols: [],
    refValues: [
      { label: "RG-59 coaxial cable", value: 370, unit: "nH/m", ref: "ellingson-em1", where: "Coaxial Line, example on RG-59" },
    ],
  },
  {
    id: "capacitance-per-length", name: "Capacitance per unit length", symbol: "C_prime", si: "F/m", units: ["F/m", "nF/m", "pF/m"],
    plain: "How much capacitance there is between the two conductors of a cable, for each metre of cable.",
    aka: ["distributed capacitance"], otherSymbols: [],
    refValues: [
      { label: "RG-59 coaxial cable", value: 67.7, unit: "pF/m", ref: "ellingson-em1", where: "Coaxial Line, example on RG-59" },
    ],
  },
  {
    id: "voltage-reflection-coefficient", name: "Voltage reflection coefficient", symbol: "Gamma", si: "", units: [""],
    plain: "How large the voltage wave is that comes back from the end of a cable, as a fraction of the wave that arrived. It is negative when the reflected wave is turned upside down.",
    aka: ["reflection coefficient"], otherSymbols: ["|Γ| for its size alone"],
    refValues: [
      { label: "A 75 Ω device at the end of a 50 Ω cable", value: 0.2, unit: "", ref: "ellingson-em1", where: "Power Flow on Transmission Lines, example on 50 Ω and 75 Ω" },
      { label: "A load that matches the cable", value: 0, unit: "", ref: "ellingson-em1", where: "Voltage Reflection Coefficient" },
    ],
  },
  {
    id: "standing-wave-ratio", name: "Standing wave ratio", symbol: "SWR", si: "", units: [""],
    plain: "The largest voltage found along a cable, divided by the smallest. It is 1 when nothing is reflected, and it grows as more of the wave comes back.",
    aka: ["SWR", "voltage standing wave ratio", "VSWR"], otherSymbols: ["VSWR"],
    refValues: [
      { label: "A load that matches the cable", value: 1, unit: "", ref: "ellingson-em1", where: "Standing Wave Ratio" },
      { label: "A 75 Ω device on a 50 Ω cable", value: 1.5, unit: "", ref: "ellingson-em1", where: "Power Flow on Transmission Lines, example on 50 Ω and 75 Ω" },
    ],
  },
  {
    id: "decibel-ratio", name: "Power ratio in decibels", symbol: "G", si: "dB", units: ["dB"],
    plain: "How many times larger one power is than another, on a scale of powers of ten. Each 10 dB means ten times more power, and a negative number means less power.",
    aka: ["gain in decibels", "loss in decibels", "level"], otherSymbols: ["L for a loss"],
    refValues: [
      { label: "Loss in 100 m of a certain coaxial cable", value: 7.4, unit: "dB", ref: "ellingson-em2", where: "Attenuation Rate, example on a long cable" },
    ],
  },
  {
    id: "attenuation-constant", name: "Attenuation constant", symbol: "alpha", si: "1/m", units: ["1/m", "1/cm", "1/km"],
    plain: "How quickly the electric and magnetic fields of a wave, or the voltage on a cable, shrink with distance. After a distance of one divided by this number, 37% is left.",
    aka: ["real part of the propagation constant"], otherSymbols: ["κ in some lecture notes"],
    refValues: [
      { label: "A certain coaxial cable", value: 8.5e-3, unit: "1/m", ref: "ellingson-em2", where: "Attenuation Rate, example on a long cable" },
    ],
  },
  {
    id: "skin-depth", name: "Skin depth", symbol: "delta_s", si: "m", units: ["m", "mm", "um", "nm"],
    plain: "How far a wave gets into a material before its fields have dropped to about 37% of their value at the surface. In a metal it is also about how deep a rapidly alternating current flows.",
    aka: ["penetration depth"], otherSymbols: ["δ"],
    refValues: [
      { label: "Aluminium at 10 MHz", value: 26, unit: "um", ref: "ellingson-em2", where: "Skin Depth, example on aluminium" },
      { label: "Aluminium at 1 kHz", value: 2.6, unit: "mm", ref: "ellingson-em2", where: "Skin Depth, example on aluminium" },
    ],
  },
  {
    id: "electric-displacement", name: "Electric displacement", symbol: "D", si: "C/m^2", units: ["C/m^2", "uC/m^2", "nC/m^2"],
    plain: "A field whose total through a closed surface counts only the charges that are free to be put somewhere, and not the charges that belong to the molecules of a material. In empty space it is the electric field times a constant.",
    aka: ["electric flux density", "D-field"], otherSymbols: [], refValues: [],
  },
  {
    id: "polarisation-density", name: "Polarisation of a material", symbol: "P", si: "C/m^2", units: ["C/m^2", "uC/m^2", "nC/m^2"],
    plain: "How strongly the molecules of an insulator have become electric dipoles: the dipole moment in each cubic metre of the material.",
    aka: ["polarisation density", "electric polarisation"], otherSymbols: [], refValues: [],
  },
  {
    id: "electric-susceptibility", name: "Electric susceptibility", symbol: "chi_e", si: "", units: [""],
    plain: "How easily an electric field turns the molecules of a material into dipoles. It is zero for empty space.",
    aka: [], otherSymbols: ["χ_E"], refValues: [],
  },
  {
    id: "magnetic-field-intensity", name: "Magnetic field intensity", symbol: "H", si: "A/m", units: ["A/m", "mA/m", "uA/m"],
    plain: "The magnetic field B divided by the magnetic permeability of the material. It follows the currents in wires, and leaves out the magnetism of the material itself.",
    aka: ["H-field", "magnetic field strength"], otherSymbols: [],
    refValues: [
      { label: "In a radio wave whose electric field is 1 mV/m, in free space", value: 2.65, unit: "uA/m", ref: "ellingson-em1", where: "Uniform Plane Waves: Characteristics, example" },
    ],
  },
  {
    id: "surface-current-density", name: "Surface current density", symbol: "J_s", si: "A/m", units: ["A/m", "mA/m"],
    plain: "How much electric current flows along a surface, for each metre measured across the flow.",
    aka: ["surface current"], otherSymbols: ["K"], refValues: [],
  },
  {
    id: "dipole-moment-acceleration", name: "Second rate of change of a dipole moment", symbol: "p_2", si: "C*m/s^2", units: ["C*m/s^2"],
    plain: "How quickly the rate of change of an electric dipole moment itself changes. For one moving charge it is the charge times its acceleration.",
    aka: [], otherSymbols: ["p̈ (a p with two dots)"], refValues: [],
  },
  {
    id: "directivity", name: "Directivity", symbol: "D", si: "", units: [""],
    plain: "How much stronger an antenna radiates in one direction than on average over all directions, at the same distance. It is 1 for an antenna that radiates equally in all directions.",
    aka: ["directive gain"], otherSymbols: [],
    refValues: [
      { label: "Dipole antenna much shorter than the wavelength, in its strongest direction", value: 1.5, unit: "", ref: "ellingson-em2", where: "Directivity and Gain, example on the electrically-short dipole" },
    ],
  },
  {
    id: "antenna-gain", name: "Antenna gain", symbol: "G", si: "", units: [""],
    plain: "The directivity of an antenna, made smaller to allow for the power that the antenna itself turns into heat. It tells how well the antenna sends its input power in one direction.",
    aka: ["gain"], otherSymbols: ["G_T for the antenna that sends", "G_R for the antenna that receives"],
    refValues: [
      { label: "Dish antenna of a 6 GHz radio link (27 dB)", value: 501, unit: "", ref: "ellingson-em2", where: "Friis Transmission Equation, example on a 6 GHz point-to-point link" },
    ],
  },
];
