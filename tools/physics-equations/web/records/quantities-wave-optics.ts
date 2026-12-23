// Quantities for wave-optics.ts.
import type { Quantity } from "./types.ts";

export const QUANTITIES_WAVE_OPTICS: Quantity[] = [
  {
    id: "reflected-field-ratio", name: "Reflection coefficient of the electric field", symbol: "r", si: "", units: [""],
    plain: "The strength of the electric field of a reflected wave divided by that of the arriving wave. A negative value means that the reflection turns the wave over.",
    aka: ["amplitude reflection coefficient", "Fresnel reflection coefficient"], otherSymbols: ["r_s and r_p for the two polarisations", "Γ in books on radio waves"],
    refValues: [
      { label: "Light going from air into glass, straight on (refractive indices 1.0 and 1.5)", value: -0.2, unit: "", ref: "tudelft-optics", where: "Section 1.9.4, equation 1.148" },
    ],
  },
  {
    id: "transmitted-field-ratio", name: "Transmission coefficient of the electric field", symbol: "t", si: "", units: [""],
    plain: "The strength of the electric field of a wave that has passed a boundary divided by that of the arriving wave. It can be larger than 1, because it compares fields and not powers.",
    aka: ["amplitude transmission coefficient", "Fresnel transmission coefficient"], otherSymbols: ["t_s and t_p for the two polarisations"],
    refValues: [
      { label: "Light going from air into glass, straight on (refractive indices 1.0 and 1.5)", value: 0.8, unit: "", ref: "tudelft-optics", where: "Section 1.9.4, below equation 1.149" },
    ],
  },
  {
    id: "extinction-coefficient", name: "Extinction coefficient", symbol: "kappa", si: "", units: [""],
    plain: "The imaginary part of the refractive index. It says how strongly a material takes in light. It is 0 for a material that is perfectly clear.",
    aka: ["imaginary part of the refractive index", "absorption index"], otherSymbols: ["k", "n″"], refValues: [],
  },
  {
    id: "dielectric-loss-part", name: "Imaginary part of the relative permittivity", symbol: "epsilon_i", si: "", units: [""],
    plain: "The part of a material's relative permittivity that stands for taking in energy from a wave. It is 0 for a material that is perfectly clear.",
    aka: ["imaginary part of the dielectric function"], otherSymbols: ["ε″"], refValues: [],
  },
  {
    id: "fringe-visibility", name: "Fringe visibility", symbol: "V", si: "", units: [""],
    plain: "How clearly the bright and dark lines of an interference pattern stand out, from 0 (no lines) to 1 (the dark lines are completely dark).",
    aka: ["fringe contrast", "contrast"], otherSymbols: ["C"], refValues: [],
  },
  {
    id: "finesse", name: "Finesse", symbol: "F", si: "", units: [""],
    plain: "How many times narrower the bright peaks of a pair of facing mirrors are than the distance between them. Better mirrors give a larger value.",
    aka: ["reflective finesse"], otherSymbols: ["𝓕"], refValues: [],
  },
  {
    id: "coefficient-of-finesse", name: "Coefficient of finesse", symbol: "F", si: "", units: [""],
    plain: "A number that grows quickly as the mirrors of a Fabry-Perot resonator get better. It fixes how dark the resonator is between its bright peaks. It is not the same number as the finesse.",
    aka: ["finesse coefficient"], otherSymbols: [],
    refValues: [
      { label: "Two mirrors that each reflect 0.9 of the light", value: 360, unit: "", ref: "tudelft-optics", where: "Section 5.9, example below equation 5.107" },
    ],
  },
  {
    id: "coherence-time", name: "Coherence time", symbol: "tau_c", si: "s", units: ["s", "ms", "us", "ns", "ps", "fs"],
    plain: "How long a light wave stays regular enough to interfere with a delayed copy of itself.",
    aka: ["temporal coherence"], otherSymbols: ["Δτ_c"],
    refValues: [
      { label: "Mid-infrared light, 3 to 5 μm", value: 2.66e-14, unit: "s", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "White light (roughly)", value: 3.0e-15, unit: "s", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1 (printed there as 3.0 × 10⁻¹⁴ s, which does not fit the coherence length of 900 nm in the same row)" },
      { label: "Mercury arc (roughly)", value: 1.0e-12, unit: "s", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "Krypton-86 discharge lamp", value: 1.0e-9, unit: "s", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "Stabilised helium-neon laser", value: 1.33e-6, unit: "s", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
    ],
  },
  {
    id: "coherence-length", name: "Coherence length", symbol: "l_c", si: "m", units: ["m", "km", "cm", "mm", "um", "nm"],
    plain: "The largest difference in path over which light can still interfere with itself: how far light travels in one coherence time.",
    aka: ["longitudinal coherence length"], otherSymbols: ["Δℓ_c"],
    refValues: [
      { label: "Mid-infrared light, 3 to 5 μm", value: 8.0, unit: "um", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "White light (roughly)", value: 900, unit: "nm", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "Mercury arc (roughly)", value: 0.3, unit: "mm", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "Krypton-86 discharge lamp", value: 0.3, unit: "m", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
      { label: "Stabilised helium-neon laser", value: 400, unit: "m", ref: "tudelft-optics", where: "Section 5.3.1, Table 5.1" },
    ],
  },
  {
    id: "fresnel-number", name: "Fresnel number", symbol: "N_F", si: "", units: [""],
    plain: "A number that says which kind of diffraction pattern to expect behind an opening. Far below 1 the pattern has its simple, far-away form.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "beam-radius", name: "Radius of a light beam", symbol: "W", si: "m", units: ["m", "cm", "mm", "um"],
    plain: "How far from the centre of a laser beam its intensity has dropped to 1/e², about 14%, of the value in the centre. A laser beam has no sharp edge, so this is taken as its radius.",
    aka: ["spot size", "beam width"], otherSymbols: ["W₀ for the narrowest place, the beam waist", "w"], refValues: [],
  },
  {
    id: "rayleigh-range", name: "Rayleigh range", symbol: "z_0", si: "m", units: ["m", "km", "cm", "mm", "um"],
    plain: "How far from its narrowest place a laser beam stays narrow. At this distance its radius has grown by a factor of √2.",
    aka: ["Rayleigh length", "confocal beam length"], otherSymbols: ["z_R"], refValues: [],
  },
  {
    id: "fibre-parameter", name: "V number of a fibre", symbol: "V", si: "", units: [""],
    plain: "A number that combines the size of the core of an optical fibre, its numerical aperture and the colour of the light. The larger it is, the more patterns of light the fibre can carry.",
    aka: ["V parameter", "normalised frequency"], otherSymbols: [], refValues: [],
  },
  {
    id: "stokes-parameter", name: "Stokes parameter", symbol: "S_0", si: "V^2/m^2", units: ["V^2/m^2"],
    plain: "One of four numbers that together describe how strong light is and how it is polarised. Here they are made from the squares of the electric fields.",
    aka: [], otherSymbols: ["S₀, S₁, S₂ and S₃ for the four parameters", "I, Q, U and V in astronomy"], refValues: [],
  },
  {
    id: "degree-of-polarisation", name: "Degree of polarisation", symbol: "p", si: "", units: [""],
    plain: "The share of the intensity of light that is polarised, from 0 (not polarised at all) to 1 (fully polarised).",
    aka: ["polarisation degree", "polarization fraction"], otherSymbols: ["Π"], refValues: [],
  },
  {
    id: "field-amplitude-ratio", name: "Ratio of the two field amplitudes", symbol: "R", si: "", units: [""],
    plain: "How large the up-and-down part of the electric field of a light wave is, compared with its sideways part.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "sellmeier-strength", name: "Sellmeier coefficient B", symbol: "B", si: "", units: [""],
    plain: "A pure number that belongs to a kind of glass. It is found by fitting a curve to measured refractive indices.",
    aka: [], otherSymbols: ["A"],
    refValues: [
      { label: "Pure silica glass (SiO₂), first term", value: 6.96166300e-1, unit: "", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
      { label: "Pure silica glass (SiO₂), second term", value: 4.07942600e-1, unit: "", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
      { label: "Pure silica glass (SiO₂), third term", value: 8.97479400e-1, unit: "", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
    ],
  },
  {
    id: "sellmeier-squared-wavelength", name: "Sellmeier coefficient C", symbol: "C", si: "m^2", units: ["m^2", "um^2", "nm^2"],
    plain: "A squared length that belongs to a kind of glass. It is found by fitting a curve to measured refractive indices.",
    aka: ["squared resonance wavelength of a glass"], otherSymbols: ["λ₁² for the first resonance"],
    refValues: [
      { label: "Pure silica glass (SiO₂), first term", value: 4.67914826e-3, unit: "um^2", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
      { label: "Pure silica glass (SiO₂), second term", value: 1.35120631e-2, unit: "um^2", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
      { label: "Pure silica glass (SiO₂), third term", value: 9.79340025e1, unit: "um^2", ref: "ofiber", where: "File ofiber/refraction.py, line 41, table of glasses, entry 0" },
    ],
  },
  {
    id: "photon-count", name: "Number of photons", symbol: "n", si: "", units: [""],
    plain: "How many photons there are in a pulse, or how many are counted in one stretch of time.",
    aka: [], otherSymbols: ["n̄ for the average number"], refValues: [],
  },
  {
    id: "number-of-slits", name: "Number of slits", symbol: "M", si: "", units: [""],
    plain: "How many equal, evenly spaced slits the light passes through, as in a diffraction grating.",
    aka: ["number of lines of a grating that are lit"], otherSymbols: ["N", "n"], refValues: [],
  },
  {
    id: "many-slit-factor", name: "Brightness factor of many slits", symbol: "J", si: "", units: [""],
    plain: "How many times brighter many slits make one direction than a single one of them would.",
    aka: ["array factor", "grating factor"], otherSymbols: [], refValues: [],
  },
  {
    id: "resonator-stability-product", name: "Stability product of a resonator", symbol: "g", si: "", units: [""],
    plain: "A number made from the distance between two mirrors and their curvatures. Light stays trapped between the mirrors when it lies between 0 and 1.",
    aka: ["g₁g₂"], otherSymbols: [], refValues: [],
  },
];
