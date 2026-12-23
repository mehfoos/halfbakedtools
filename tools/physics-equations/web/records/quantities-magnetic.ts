// Quantities of magnetism, induction and electromagnetic waves.
import type { Quantity } from "./types.ts";

export const QUANTITIES_MAGNETIC: Quantity[] = [
  {
    id: "magnetic-field", name: "Magnetic field", symbol: "B", si: "T", units: ["T", "mT", "uT", "nT", { label: "G (gauss)", factor: 1e-4, note: "1 G is 10⁻⁴ T" }],
    plain: "How strongly, and in which direction, moving charges and magnets are pushed at a place. A compass needle points along it.",
    aka: ["magnetic field strength", "B-field"],
    otherSymbols: ["B₀ for an applied field, or for the largest field in an electromagnetic wave"],
    refValues: [
      { label: "Earth, at its surface", value: 5e-5, unit: "T", ref: "openstax-up2", where: "Section 11.2 (\"only about\")" },
      { label: "Strongest permanent magnets", value: 2, unit: "T", ref: "openstax-up2", where: "Section 11.2 (\"near 2 T\")" },
      { label: "Superconducting electromagnets", value: 10, unit: "T", ref: "openstax-up2", where: "Section 11.2 (\"10 T or more\")" },
      { label: "1 cm from a long wire that carries 2 A", value: 4e-5, unit: "T", ref: "openstax-up2", where: "Section 12.2, worked example \"Calculating Magnetic Field Due to Three Wires\"" },
      { label: "Electromagnetic wave with an electric field of 1000 V/m", value: 3.33e-6, unit: "T", ref: "openstax-up2", where: "Section 16.2, worked example \"Calculating B-Field Strength in an Electromagnetic Wave\"" },
      { label: "Weakest fields that a SQUID detector can sense", value: 1e-14, unit: "T", ref: "openstax-up2", where: "Section 9.6 (\"as low as\")" },
      { label: "Molecular clouds, on large scales (typical)", value: 2e-09, unit: "T", ref: "krumholz-star-formation", where: "chapter Magnetic Fields and Magnetized Turbulence, section Observing Magnetic Fields (printed as 20 μG)" },
    ],
  },
  {
    id: "magnetic-flux", name: "Magnetic flux", symbol: "Phi_m", si: "Wb", units: ["Wb", "mWb", "uWb"],
    plain: "How much magnetic field passes through a surface. One weber is one tesla over one square metre.",
    aka: [],
    otherSymbols: ["Φ₂₁ for the flux through coil 2 that the current in coil 1 makes"],
    refValues: [
      { label: "Field of 1.5 T straight through a circle of radius 0.50 m", value: 1.2, unit: "Wb", ref: "openstax-up2", where: "Section 13.2, worked example \"A Circular Coil in a Changing Magnetic Field\"" },
      { label: "One turn of a 50-turn coil that carries 5.0 A", value: 4.0e-5, unit: "Wb", ref: "openstax-up2", where: "Section 14.2, worked example \"Self-Inductance of a Coil\"" },
    ],
  },
  {
    id: "magnetic-dipole-moment", name: "Magnetic dipole moment", symbol: "mu", si: "A*m^2", units: ["A*m^2"],
    plain: "How strong a magnet a current loop, a bar magnet or an atom is, and which way it points.",
    aka: ["magnetic moment"],
    otherSymbols: [],
    refValues: [
      { label: "Hydrogen atom", value: 9.27e-24, unit: "A*m^2", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Moments of Some Atoms\"" },
      { label: "Sodium atom", value: 9.27e-24, unit: "A*m^2", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Moments of Some Atoms\"" },
      { label: "Oxygen atom", value: 13.9e-24, unit: "A*m^2", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Moments of Some Atoms\"" },
      { label: "Helium atom", value: 0, unit: "A*m^2", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Moments of Some Atoms\"" },
      { label: "Loop of radius 2.0 cm that carries 2.0 mA", value: 2.5e-6, unit: "A*m^2", ref: "openstax-up2", where: "Section 11.5, worked example \"Forces and Torques on Current-Carrying Loops\"" },
    ],
  },
  {
    id: "permeability", name: "Magnetic permeability", symbol: "mu", si: "T*m/A", units: ["T*m/A"],
    plain: "How strongly a material, or empty space, takes up a magnetic field that is applied to it.",
    aka: [],
    otherSymbols: ["μ₀ for the permeability of free space"],
    refValues: [
      { label: "Free space", value: 1.25663706127e-6, unit: "T*m/A", ref: "codata-2022", where: "Line \"vacuum mag. permeability\"" },
    ],
  },
  {
    id: "magnetic-susceptibility", name: "Magnetic susceptibility", symbol: "chi", si: "", units: [""],
    plain: "How much a material adds to a magnetic field that is applied to it, as a fraction of that field. It is negative for materials that weaken the field.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Aluminium", value: 2.2e-5, unit: "", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Susceptibilities\"" },
      { label: "Air (1 atm)", value: 3.6e-7, unit: "", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Susceptibilities\"" },
      { label: "Liquid oxygen (90 K)", value: 3.5e-3, unit: "", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Susceptibilities\"" },
      { label: "Copper", value: -9.7e-6, unit: "", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Susceptibilities\"" },
      { label: "Water", value: -9.1e-6, unit: "", ref: "openstax-up2", where: "Section 12.7, table \"Magnetic Susceptibilities\"" },
      { label: "Annealed iron in an applied field of 1.0 × 10⁻⁴ T", value: 6.0e3, unit: "", ref: "openstax-up2", where: "Section 12.7, under \"Ferromagnetic Materials\"" },
    ],
  },
  {
    id: "number-of-turns", name: "Number of turns", symbol: "N", si: "", units: [""],
    plain: "How many times a wire is wound round in a coil.",
    aka: ["number of windings"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "turns-per-length", name: "Turns per unit length", symbol: "n", si: "1/m", units: ["1/m", "1/cm"],
    plain: "How closely a coil is wound: the number of turns in each metre of its length.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "inductance", name: "Inductance", symbol: "L", si: "H", units: ["H", "mH", "uH"],
    plain: "How strongly a coil resists changes in current: the voltage it makes when the current changes by one ampere each second.",
    aka: ["self-inductance", "mutual inductance, for the effect of one coil on another"],
    otherSymbols: ["M for mutual inductance"],
    refValues: [
      { label: "Coil of 50 turns, 20 mV when its current rises by 5.0 A in 0.10 s", value: 4.0e-4, unit: "H", ref: "openstax-up2", where: "Section 14.2, worked example \"Self-Inductance of a Coil\"" },
      { label: "Solenoid 40 cm long, wound with wire 0.10 cm thick, cross-section 0.90 cm²", value: 4.5e-5, unit: "H", ref: "openstax-up2", where: "Section 14.2, the exercise on this solenoid" },
      { label: "Solenoid of 500 turns with a second coil of 10 turns around it (mutual inductance)", value: 2.53e-5, unit: "H", ref: "openstax-up2", where: "Section 14.1, worked example \"Mutual Inductance\"" },
    ],
  },
];
