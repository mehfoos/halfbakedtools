// Quantities first used by the records of oscillations, waves and sound.
import type { Quantity } from "./types.ts";

export const QUANTITIES_WAVES: Quantity[] = [
  {
    id: "amplitude", name: "Amplitude", symbol: "A", si: "m", units: ["m", "cm", "mm"],
    plain: "The largest distance that something oscillating gets from its equilibrium position, the middle of its swing. It is half the distance from one end of the swing to the other.",
    aka: ["maximum displacement"],
    otherSymbols: ["A₀ for the amplitude at the start of a damped oscillation", "s_max for the largest displacement of the air in a sound wave"],
    refValues: [],
  },
  {
    id: "phase", name: "Phase shift", symbol: "phi", si: "rad", units: ["rad", "deg"],
    plain: "An angle that shifts an oscillation or a wave along its curve. In the formula for an oscillation it fixes where in its cycle the motion is at time zero.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "damping-constant", name: "Damping constant", symbol: "b", si: "kg/s", units: ["kg/s"],
    plain: "How strongly a fluid or friction resists an oscillation: the size of the damping force for each metre per second of speed. A larger value makes the oscillation die away sooner.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "torsion-constant", name: "Torsion constant", symbol: "kappa", si: "N*m", units: ["N*m"],
    plain: "How strongly a wire or string resists being twisted: the torque with which it twists back, for each radian of twist.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "quality-factor", name: "Quality factor", symbol: "Q", si: "", units: [""],
    plain: "A pure number for how sharply a driven system picks out its own natural frequency. A higher value means a narrower resonance peak.",
    aka: ["quality"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "wavelength", name: "Wavelength", symbol: "lambda", si: "m", units: ["m", "cm", "mm", "um", "nm", "angstrom", "pm", "fm", "km"],
    plain: "The length of one complete wave: the distance between neighbouring identical points, such as two crests.",
    aka: [],
    otherSymbols: ["λₙ for the wavelength of a standing wave with mode number n"],
    refValues: [
      { label: "Lowest sound that people can hear (20 Hz), in air at 30.0 °C", value: 17, unit: "m", ref: "openstax-up1", where: "Section 17.2, worked example \"Calculating Wavelengths\"" },
      { label: "Highest sound that people can hear (20 000 Hz), in air at 30.0 °C", value: 1.7, unit: "cm", ref: "openstax-up1", where: "Section 17.2, worked example \"Calculating Wavelengths\"" },
      { label: "Red laser light, in air", value: 633.00, unit: "nm", ref: "openstax-up1", where: "Chapter 16, Additional Problems (light entering glass)" },
    ],
  },
  {
    id: "wave-number", name: "Wave number", symbol: "k", si: "rad/m", units: ["rad/m", "rad/cm"],
    plain: "How tightly packed a wave is: how many radians of its cycle fit into each metre. One full cycle is 2π radians.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "linear-density", name: "Linear mass density", symbol: "mu", si: "kg/m", units: ["kg/m", "g/m", "g/cm"],
    plain: "The mass of each metre of a string, wire or cable.",
    aka: ["mass per length"],
    otherSymbols: [],
    refValues: [
      { label: "High E string of a guitar", value: 3.09e-4, unit: "kg/m", ref: "openstax-up1", where: "Section 16.3, worked example \"The Wave Speed of a Guitar String\"" },
      { label: "Low E string of a guitar", value: 5.78e-3, unit: "kg/m", ref: "openstax-up1", where: "Section 16.3, worked example \"The Wave Speed of a Guitar String\"" },
      { label: "Piano wire", value: 4.95e-3, unit: "kg/m", ref: "openstax-up1", where: "Section 16.3, problem on a piano wire" },
    ],
  },
  {
    id: "intensity", name: "Intensity", symbol: "I", si: "W/m^2", units: ["W/m^2", "mW/m^2", "W/cm^2"],
    plain: "How much power a wave brings to each square metre.",
    aka: ["power per unit area"],
    otherSymbols: ["I₀ for the reference intensity of 10⁻¹² W/m², used for decibels"],
    refValues: [
      { label: "Threshold of hearing at 1000 Hz (the reference for decibels)", value: 1e-12, unit: "W/m^2", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Normal conversation", value: 1e-6, unit: "W/m^2", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Noisy office, busy traffic", value: 1e-5, unit: "W/m^2", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Loud rock concert; threshold of pain", value: 1, unit: "W/m^2", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Jet aeroplane at 30 m", value: 1e2, unit: "W/m^2", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Sunlight at the top of Earth's atmosphere", value: 1400, unit: "W/m^2", ref: "openstax-up1", where: "Section 16.4, problem on energy from the Sun" },
    ],
  },
  {
    id: "sound-level", name: "Sound intensity level", symbol: "beta", si: "dB", units: ["dB"],
    plain: "How intense a sound is compared with the faintest one that people can hear, in decibels (dB). Every 10 dB more means ten times the intensity.",
    aka: ["decibel level"],
    otherSymbols: [],
    refValues: [
      { label: "Threshold of hearing at 1000 Hz", value: 0, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Whisper at 1 m", value: 20, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Normal conversation", value: 60, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Noisy office, busy traffic", value: 70, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Loud rock concert; threshold of pain", value: 120, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
      { label: "Jet aeroplane at 30 m; severe pain", value: 140, unit: "dB", ref: "openstax-up1", where: "Section 17.3, table \"Sound Intensity Levels and Intensities\"" },
    ],
  },
  {
    id: "mode-number", name: "Mode number", symbol: "n", si: "", units: [""],
    plain: "A whole number that counts the standing waves that fit on a string or in a tube. The simplest one, with the lowest frequency, has number 1. In a tube closed at one end, only odd numbers occur.",
    aka: ["number of the harmonic"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "temperature", name: "Temperature", symbol: "T", si: "K", units: ["K", "degC"],
    plain: "How hot or cold something is. The formulas use the absolute scale, in kelvins (K). It has the same size of step as the Celsius scale, and 0 °C is about 273 K.",
    aka: ["absolute temperature, when measured in kelvins"],
    otherSymbols: ["T_K for a temperature in kelvins", "T_C for a temperature in degrees Celsius"],
    refValues: [
      { label: "0 °C, as the source rounds it", value: 273, unit: "K", ref: "openstax-up1", where: "Section 17.2, equation 17.7" },
      { label: "Air for the usual speed of sound, 343 m/s", value: 20.0, unit: "degC", ref: "openstax-up1", where: "Section 17.2, text after equation 17.7" },
      { label: "Human body", value: 37.0, unit: "degC", ref: "openstax-up1", where: "Section 17.4, problem on ear canals" },
      { label: "Hottest air in the Sahara Desert", value: 56.0, unit: "degC", ref: "openstax-up1", where: "Section 17.2, problem on the Sahara Desert" },
    ],
  },
  {
    id: "mach-number", name: "Mach number", symbol: "M", si: "", units: [""],
    plain: "How many times as fast as sound something moves.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Lockheed SR-71 Blackbird in 1976", value: 2.85, unit: "", ref: "openstax-up1", where: "Section 17.8, text before equation 17.21" },
    ],
  },
  {
    id: "adiabatic-index", name: "Adiabatic index", symbol: "gamma", si: "", units: [""],
    plain: "A pure number that depends on the kind of gas. It says how the pressure of the gas changes when it is squeezed with no heat flowing in or out.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air", value: 1.40, unit: "", ref: "openstax-up1", where: "Section 17.2, \"Derivation of the Speed of Sound in Air\"" },
    ],
  },
  {
    id: "molar-mass", name: "Molar mass", symbol: "M", si: "kg/mol", units: ["kg/mol", "g/mol"],
    plain: "The mass of one mole of a substance. A mole is a fixed, very large number of molecules.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Air", value: 0.02897, unit: "kg/mol", ref: "openstax-up1", where: "Section 17.2, \"Derivation of the Speed of Sound in Air\"" },
    ],
  },
];
