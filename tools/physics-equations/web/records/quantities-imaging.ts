// Quantities for sound, light and magnetic resonance in medicine.
import type { Quantity } from "./types.ts";

const CP177 = "Section 17.7, table \"The Ultrasound Properties of Various Media, Including Soft Tissue Found in the Body\"";
const CONTRAST = "Chapter \"Basic Contrast Mechanisms\", \"Typical T1 and T2 values\", ";

export const QUANTITIES_IMAGING: Quantity[] = [
  {
    id: "specific-acoustic-impedance", name: "Acoustic impedance", symbol: "Z", si: "kg/m^2/s", units: ["kg/m^2/s"],
    plain: "How hard a material is to set moving with sound: its density times the speed of sound in it. Sound is reflected where the acoustic impedance changes.",
    aka: ["specific acoustic impedance", "characteristic impedance", "rayl (its unit)"],
    otherSymbols: ["z (in books on acoustics)"],
    refValues: [
      { label: "Air", value: 429, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
      { label: "Water", value: 1.5e6, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
      { label: "Blood", value: 1.66e6, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
      { label: "Fat", value: 1.34e6, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
      { label: "Muscle (average)", value: 1.70e6, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
      { label: "Bone, lowest value (it varies, up to 7.8 × 10⁶)", value: 5.7e6, unit: "kg/m^2/s", ref: "openstax-cp", where: CP177 },
    ],
  },
  {
    id: "intensity-reflection-coefficient", name: "Intensity reflection coefficient", symbol: "a", si: "", units: [""],
    plain: "The share of the intensity of a wave that is thrown back at a boundary, as a number from 0 to 1.",
    aka: ["reflected share"], otherSymbols: ["R"],
    refValues: [
      { label: "Ultrasound going from fat into muscle", value: 0.014, unit: "", ref: "openstax-cp", where: "Section 17.7, equation 17.42" },
      { label: "Ultrasound going from water into bone", value: 0.42, unit: "", ref: "messina-biophysics", where: "Topic 10, \"Ultrasound Imaging\"" },
      { label: "Air to glass, light straight on", value: 0.04, unit: "", ref: "tudelft-optics", where: "Section 1.9.4, below equation 1.148 (printed as 4%)" },
    ],
  },
  {
    id: "energy-transmission", name: "Transmitted share of the energy", symbol: "T", si: "", units: [""],
    plain: "The share of the energy of a wave that passes a boundary, as a number from 0 to 1.",
    aka: ["transmission", "energy transmission"], otherSymbols: [],
    refValues: [
      { label: "Sound going from air straight into water", value: 0.001, unit: "", ref: "messina-biophysics", where: "Topic 3, \"The Middle Ear\", text after equation 3.15" },
    ],
  },
  {
    id: "numerical-aperture", name: "Numerical aperture", symbol: "NA", si: "", units: [""],
    plain: "A number that says how wide a cone of light a lens can take in. A larger number means more light and finer detail.",
    aka: ["NA"], otherSymbols: [],
    refValues: [
      { label: "Low-power microscope objective (lowest of the range)", value: 0.07, unit: "", ref: "tudelft-optics", where: "Section 3.7, text after equation 3.14" },
      { label: "High-power microscope objective (highest of the range)", value: 1.4, unit: "", ref: "tudelft-optics", where: "Section 3.7, text after equation 3.14" },
      { label: "Optical fibre with typical core and cladding", value: 0.3, unit: "", ref: "ellingson-em2", where: "Chapter \"Optical Fiber\", section \"Acceptance Angle\", worked example" },
    ],
  },
  {
    id: "attenuation-coefficient", name: "Linear attenuation coefficient", symbol: "mu", si: "1/m", units: ["1/m", "1/cm", "1/mm"],
    plain: "The chance, for each unit of distance, that a photon of a beam is absorbed or scattered away. It depends on the material and on the energy of the photons.",
    aka: ["attenuation coefficient"], otherSymbols: [], refValues: [],
  },
  {
    id: "gyromagnetic-ratio", name: "Gyromagnetic ratio, as a frequency", symbol: "gamma", si: "Hz/T", units: ["Hz/T", "MHz/T"],
    plain: "How many turns per second a nucleus makes for each tesla of magnetic field. In MRI it is written as gamma with a bar, to tell it from the ratio in radians per second.",
    aka: ["gamma bar", "reduced gyromagnetic ratio"], otherSymbols: [],
    refValues: [
      { label: "Hydrogen nucleus (¹H, the proton)", value: 42.58, unit: "MHz/T", ref: "larson-mri", where: "Chapter \"Spin Physics\", \"Equilibrium Magnetization\"" },
    ],
  },
  {
    id: "gyromagnetic-ratio-angular", name: "Gyromagnetic ratio, in radians", symbol: "gamma", si: "rad/s/T", units: ["rad/s/T"],
    plain: "The angle, in radians, through which a nucleus turns in each second for each tesla of magnetic field.",
    aka: ["magnetogyric ratio"], otherSymbols: [],
    refValues: [
      { label: "Hydrogen nucleus (¹H, the proton)", value: 2.68e8, unit: "rad/s/T", ref: "messina-biophysics", where: "Topic 10, problem 6" },
    ],
  },
  {
    id: "magnetisation", name: "Net magnetisation", symbol: "M", si: "A/m", units: ["A/m", "mA/m"],
    plain: "The sum of the small magnets of all the nuclei in a volume, for each unit of volume. The signal of an MRI scan comes from the part of it that lies across the main field.",
    aka: ["magnetization", "magnetic moment per volume"], otherSymbols: ["S (for a signal, which is proportional to it)"], refValues: [],
  },
  {
    id: "longitudinal-relaxation-time", name: "Longitudinal relaxation time", symbol: "T_1", si: "s", units: ["s", "ms"],
    plain: "The time constant with which the magnetisation along the main field of an MRI scanner grows back. Each tissue has its own value, and it depends on the strength of the field.",
    aka: ["T1", "spin-lattice relaxation time"], otherSymbols: [],
    refValues: [
      { label: "Brain, white matter, at 1.5 T", value: 790, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Brain, grey matter, at 1.5 T", value: 920, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Blood in arteries, at 1.5 T", value: 1200, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Liver, at 1.5 T", value: 490, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Lipids, at 1.5 T", value: 260, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Fluid of the brain and spine (CSF), at 3 T", value: 3700, unit: "ms", ref: "larson-mri", where: CONTRAST + "3 T" },
    ],
  },
  {
    id: "transverse-relaxation-time", name: "Transverse relaxation time", symbol: "T_2", si: "s", units: ["s", "ms"],
    plain: "The time constant with which the magnetisation across the main field of an MRI scanner dies away. Each tissue has its own value.",
    aka: ["T2", "spin-spin relaxation time"], otherSymbols: ["T2* (when the uneven field is included)"],
    refValues: [
      { label: "Brain, white matter, at 1.5 T", value: 90, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Brain, grey matter, at 1.5 T", value: 100, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Blood in arteries, at 1.5 T", value: 50, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Liver, at 1.5 T", value: 40, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Lipids, at 1.5 T", value: 80, unit: "ms", ref: "larson-mri", where: CONTRAST + "1.5 T" },
      { label: "Fluid of the brain and spine (CSF), at 3 T", value: 1700, unit: "ms", ref: "larson-mri", where: CONTRAST + "3 T" },
    ],
  },
  {
    id: "chemical-shift", name: "Chemical shift", symbol: "delta_cs", si: "", units: [""],
    plain: "How far the resonance frequency of a nucleus is moved by the molecule that it sits in, as a share of the whole frequency. One part per million is 10⁻⁶.",
    aka: ["parts per million, ppm"], otherSymbols: [],
    refValues: [
      { label: "Fat, compared with water (−3.5 parts per million)", value: -3.5e-6, unit: "", ref: "larson-mri", where: "Chapter \"In Vivo Contrast Mechanisms\", \"Fat/Water Imaging\"" },
    ],
  },
  {
    id: "magnetic-field-gradient", name: "Magnetic field gradient", symbol: "G", si: "T/m", units: ["T/m", "mT/m"],
    plain: "How much the magnetic field grows for each metre along a direction.",
    aka: ["gradient"], otherSymbols: [], refValues: [],
  },
  {
    id: "spatial-frequency", name: "Spatial frequency", symbol: "k", si: "1/m", units: ["1/m", "1/cm", "1/mm"],
    plain: "How many times a pattern repeats in each unit of length. An MRI scanner measures the picture as amounts of such patterns, in what is called k-space.",
    aka: ["k-space position"], otherSymbols: [], refValues: [],
  },
  {
    id: "relaxivity", name: "Relaxivity", symbol: "r_1", si: "m^3/mol/s", units: ["m^3/mol/s", "L/mmol/s"],
    plain: "How strongly a contrast agent speeds up relaxation: the rise in the relaxation rate for each unit of its concentration.",
    aka: [], otherSymbols: ["r₂ (for the transverse relaxation)"], refValues: [],
  },
  {
    id: "spin-polarisation", name: "Polarisation of nuclear spins", symbol: "P", si: "", units: [""],
    plain: "The surplus of spins along the magnetic field over spins against it, as a share of all spins.",
    aka: ["fractional polarization"], otherSymbols: [], refValues: [],
  },
  {
    id: "repetition-count", name: "Number of repetitions", symbol: "N", si: "", units: [""],
    plain: "How many times a step of a measurement is carried out.",
    aka: ["number of steps", "number of averages"], otherSymbols: [], refValues: [],
  },
];
