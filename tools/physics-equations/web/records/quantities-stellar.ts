// Quantities for starlight and stars.
import type { Quantity } from "./types.ts";

const ASTRO_17_1 = "Section 17.1, \"The Brightness of Stars\"";

export const QUANTITIES_STELLAR: Quantity[] = [
  {
    id: "magnitude", name: "Magnitude", symbol: "m", si: "", units: [""],
    plain: "The brightness of a star on the scale that astronomers use. The scale runs backwards: a brighter star has a smaller number, and the brightest objects have negative ones. A step of 5 stands for 100 times the light.",
    aka: ["apparent magnitude (how bright the star looks from Earth)", "absolute magnitude (how bright it would look from 10 parsecs away)"],
    otherSymbols: ["M for the absolute magnitude", "V or B for the magnitude seen through one coloured filter"],
    refValues: [
      { label: "The Sun, apparent magnitude", value: -26.8, unit: "", ref: "openstax-astro", where: ASTRO_17_1 },
      { label: "Venus at its brightest, apparent magnitude", value: -4.4, unit: "", ref: "openstax-astro", where: ASTRO_17_1 },
      { label: "Sirius, the brightest star in the sky, apparent magnitude", value: -1.5, unit: "", ref: "openstax-astro", where: ASTRO_17_1 },
      { label: "Polaris, apparent magnitude", value: 2.0, unit: "", ref: "openstax-astro", where: `${ASTRO_17_1}, worked example "The Magnitude Equation"` },
    ],
  },
  {
    id: "spectral-radiance-wavelength", name: "Specific intensity per wavelength", symbol: "I_lambda", si: "W/m^3/sr", units: ["W/m^3/sr"],
    plain: "How much power light carries through each square metre, for each metre of wavelength range and each unit of solid angle that the light comes from. It describes the light of one colour travelling in one direction.",
    aka: ["spectral radiance"],
    otherSymbols: ["B_λ for the light of a black body"],
    refValues: [],
  },
  {
    id: "spectral-radiance-frequency", name: "Specific intensity per frequency", symbol: "I_nu", si: "W/m^2/Hz/sr", units: ["W/m^2/Hz/sr"],
    plain: "How much power light carries through each square metre, for each hertz of frequency range and each unit of solid angle that the light comes from. It describes the light of one frequency travelling in one direction.",
    aka: ["spectral radiance"],
    otherSymbols: ["B_ν for the light of a black body"],
    refValues: [],
  },
  {
    id: "opacity", name: "Opacity", symbol: "kappa", si: "m^2/kg", units: ["m^2/kg", "cm^2/g"],
    plain: "How strongly a material blocks light: the total area that one kilogram of it puts in the way of the light.",
    aka: [],
    otherSymbols: ["κ_ν for the opacity at one frequency", "κ_R for the Rosseland mean, an average over all frequencies"],
    refValues: [
      { label: "Gas and dust between the stars, for light with wavelengths just under a millimetre, about", value: 0.01, unit: "cm^2/g", ref: "krumholz-star-formation", where: "Chapter \"Observing the Cold Interstellar Medium\", \"Dust Emission\"" },
    ],
  },
  {
    id: "optical-depth", name: "Optical depth", symbol: "tau", si: "", units: [""],
    plain: "How much light-blocking material lies along a path, counted in mean free paths of the light. Far below 1 the material is nearly clear. Far above 1 it is opaque.",
    aka: ["optical thickness"],
    otherSymbols: ["τ_ν for the optical depth at one frequency"],
    refValues: [],
  },
  {
    id: "event-count", name: "Number of counts", symbol: "N", si: "", units: [""],
    plain: "How many separate events, such as photons reaching a detector, are counted in a fixed time. An average of many such counts need not be a whole number.",
    aka: ["photon count"],
    otherSymbols: ["λ for the average number of counts"],
    refValues: [],
  },
  {
    id: "mean-molecular-weight", name: "Mean molecular weight", symbol: "mu", si: "", units: [""],
    plain: "The average mass of the particles in a gas, in atomic mass units. Some sources count it in masses of a hydrogen atom, which is almost the same. Free electrons count as particles, so taking atoms apart makes it smaller.",
    aka: ["mean particle mass in atomic mass units"],
    otherSymbols: ["μ_e for the mass per electron, in atomic mass units"],
    refValues: [
      { label: "Hydrogen molecules", value: 2, unit: "", ref: "brown-stars", where: "Chapter \"Under Pressure\", \"Mass density and the mean molecular weight\"" },
      { label: "Hydrogen split into protons and electrons", value: 0.5, unit: "", ref: "brown-stars", where: "Chapter \"Under Pressure\", \"Mass density and the mean molecular weight\"; printed as 1/2" },
      { label: "Fully ionised gas of a young star", value: 0.61, unit: "", ref: "krumholz-star-formation", where: "Chapter \"Protostellar Evolution\", \"Evolution Equations\"" },
      { label: "Molecular cloud: hydrogen molecules and helium", value: 2.33, unit: "", ref: "krumholz-star-formation", where: "chapter Gas Flows and Turbulence, section Characteristic Numbers for Fluid Flow, text after the sound speed" },
    ],
  },
  {
    id: "heating-rate-per-mass", name: "Heating rate per mass", symbol: "epsilon", si: "W/kg", units: ["W/kg"],
    plain: "How much heat nuclear reactions release each second in one kilogram of a star's gas.",
    aka: ["specific heating rate", "energy generation rate"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "volumetric-reaction-rate", name: "Reactions per volume and time", symbol: "r_12", si: "1/m^3/s", units: ["1/m^3/s", "1/cm^3/s"],
    plain: "How many nuclear reactions take place in each cubic metre every second.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "reaction-rate-coefficient", name: "Averaged cross-section times speed", symbol: "k", si: "m^3/s", units: ["m^3/s", "cm^3/s"],
    plain: "The cross-section of a reaction multiplied by the speed at which two particles approach each other, averaged over all pairs in the gas. It says how readily the particles react at the temperature of the gas.",
    aka: ["thermally averaged cross-section"],
    otherSymbols: ["⟨σv⟩"],
    refValues: [],
  },
  {
    id: "temperature-exponent", name: "Temperature exponent of a rate", symbol: "n", si: "", units: [""],
    plain: "The power of the temperature that a reaction rate follows. With an exponent of 4, a gas that is 1% hotter reacts about 4% faster.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Two protons, at 10⁷ K", value: 4.6, unit: "", ref: "brown-stars", where: "Chapter \"Burn\", table \"Parameters for non-resonant reactions\"" },
      { label: "A proton and a carbon-12 nucleus, at 10⁷ K", value: 20.5, unit: "", ref: "brown-stars", where: "Chapter \"Burn\", table \"Parameters for non-resonant reactions\"" },
    ],
  },
  {
    id: "polytropic-index", name: "Polytropic index", symbol: "n", si: "", units: [""],
    plain: "A number that says how stiff the gas of a simple model star is. The larger it is, the more the mass is packed towards the centre.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Star with convection all through it, or a white dwarf whose electrons are slow", value: 1.5, unit: "", ref: "brown-stellar", where: "Chapter \"Radiation Transport\", \"Eddington Standard Model\"; printed as 3/2" },
      { label: "Rough model of a star like the Sun or heavier", value: 3, unit: "", ref: "brown-stellar", where: "Chapter \"Radiation Transport\", \"Eddington Standard Model\"" },
    ],
  },
  {
    id: "lane-emden-radius", name: "Scaled radius in a polytrope", symbol: "xi", si: "", units: [""],
    plain: "The distance from the centre of a model star, divided by a length that belongs to the model. It is a pure number, so one curve serves stars of every size.",
    aka: ["dimensionless radius"],
    otherSymbols: ["ξ₁ for its value at the surface"],
    refValues: [
      { label: "At the surface, for the index n = 1.5", value: 3.654, unit: "", ref: "brown-stellar", where: "Chapter \"Polytropes and the Lane-Emden Equation\", table \"Properties of the Lane-Emden solutions\"" },
      { label: "At the surface, for the index n = 3", value: 6.897, unit: "", ref: "brown-stellar", where: "Chapter \"Polytropes and the Lane-Emden Equation\", table \"Properties of the Lane-Emden solutions\"" },
    ],
  },
  {
    id: "lane-emden-theta", name: "Scaled temperature in a polytrope", symbol: "theta", si: "", units: [""],
    plain: "A pure number that falls from 1 at the centre of a model star to 0 at its surface. For an ideal gas it is the temperature divided by the temperature at the centre.",
    aka: ["Lane-Emden function"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "lane-emden-slope", name: "Slope of the scaled temperature", symbol: "theta_1_prime", si: "", units: [""],
    plain: "How steeply the scaled temperature of a model star falls with the scaled radius. It is negative, because the temperature drops on the way out.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "At the surface, for the index n = 1.5", value: -0.2033, unit: "", ref: "brown-stellar", where: "Chapter \"Polytropes and the Lane-Emden Equation\", table \"Properties of the Lane-Emden solutions\"; the table lists it without the minus sign" },
      { label: "At the surface, for the index n = 3", value: -0.04243, unit: "", ref: "brown-stellar", where: "Chapter \"Polytropes and the Lane-Emden Equation\", table \"Properties of the Lane-Emden solutions\"; the table lists it without the minus sign" },
    ],
  },
];
