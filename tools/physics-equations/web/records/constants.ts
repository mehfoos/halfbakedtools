// Physical constants, typed from the source named in each (CODATA 2022). Nothing here is rounded by us.
import type { Constant } from "./types.ts";

export const CONSTANTS: Constant[] = [
  {
    id: "G", name: "Newtonian constant of gravitation", value: 6.6743e-11, unit: "m^3/kg/s^2", exact: false,
    printed: "6.674 30 × 10⁻¹¹", uncertainty: "0.000 15 × 10⁻¹¹", ref: "codata-2022", where: "Line \"Newtonian constant of gravitation\"",
  },
  {
    id: "c", name: "Speed of light in vacuum", value: 299792458, unit: "m/s", exact: true,
    ref: "codata-2022", where: "Line \"speed of light in vacuum\"",
  },
  {
    id: "R", name: "Molar gas constant", value: 8.314462618, unit: "J/mol/K", exact: true,
    printed: "8.314 462 618...", ref: "codata-2022", where: "Line \"molar gas constant\"",
  },
  {
    id: "k_B", name: "Boltzmann constant", value: 1.380649e-23, unit: "J/K", exact: true,
    printed: "1.380 649 × 10⁻²³", ref: "codata-2022", where: "Line \"Boltzmann constant\"",
  },
  {
    id: "N_A", name: "Avogadro constant", value: 6.02214076e23, unit: "1/mol", exact: true,
    printed: "6.022 140 76 × 10²³", ref: "codata-2022", where: "Line \"Avogadro constant\"",
  },
  {
    id: "F", name: "Faraday constant", value: 96485.3321233, unit: "C/mol", exact: true,
    printed: "96 485.332 12...", ref: "codata-2022", where: "Line \"Faraday constant\"",
  },
  {
    id: "sigma", name: "Stefan-Boltzmann constant", value: 5.670374419e-8, unit: "W/m^2/K^4", exact: true,
    printed: "5.670 374 419... × 10⁻⁸", ref: "codata-2022", where: "Line \"Stefan-Boltzmann constant\"",
  },
  {
    id: "e", name: "Elementary charge", value: 1.602176634e-19, unit: "C", exact: true,
    printed: "1.602 176 634 × 10⁻¹⁹", ref: "codata-2022", where: "Line \"elementary charge\"",
  },
  {
    id: "epsilon_0", name: "Permittivity of free space", value: 8.8541878188e-12, unit: "F/m", exact: false,
    printed: "8.854 187 8188 × 10⁻¹²", uncertainty: "0.000 000 0014 × 10⁻¹²", ref: "codata-2022", where: "Line \"vacuum electric permittivity\"",
  },
  {
    id: "mu_0", name: "Permeability of free space", value: 1.25663706127e-6, unit: "N/A^2", exact: false,
    printed: "1.256 637 061 27 × 10⁻⁶", uncertainty: "0.000 000 000 20 × 10⁻⁶", ref: "codata-2022", where: "Line \"vacuum mag. permeability\"",
  },
  {
    id: "h", name: "Planck constant", value: 6.62607015e-34, unit: "J*s", exact: true,
    printed: "6.626 070 15 × 10⁻³⁴", ref: "codata-2022", where: "Line \"Planck constant\"",
  },
  {
    id: "hbar", name: "Reduced Planck constant", value: 1.054571817e-34, unit: "J*s", exact: true,
    printed: "1.054 571 817... × 10⁻³⁴", ref: "codata-2022", where: "Line \"reduced Planck constant\"",
  },
  {
    id: "m_e", name: "Mass of the electron", value: 9.1093837139e-31, unit: "kg", exact: false,
    printed: "9.109 383 7139 × 10⁻³¹", uncertainty: "0.000 000 0028 × 10⁻³¹", ref: "codata-2022", where: "Line \"electron mass\"",
  },
  {
    id: "m_p", name: "Mass of the proton", value: 1.67262192595e-27, unit: "kg", exact: false,
    printed: "1.672 621 925 95 × 10⁻²⁷", uncertainty: "0.000 000 000 52 × 10⁻²⁷", ref: "codata-2022", where: "Line \"proton mass\"",
  },
  {
    id: "m_n", name: "Mass of the neutron", value: 1.67492750056e-27, unit: "kg", exact: false,
    printed: "1.674 927 500 56 × 10⁻²⁷", uncertainty: "0.000 000 000 85 × 10⁻²⁷", ref: "codata-2022", where: "Line \"neutron mass\"",
  },
  {
    id: "a_0", name: "Bohr radius", value: 5.29177210544e-11, unit: "m", exact: false,
    printed: "5.291 772 105 44 × 10⁻¹¹", uncertainty: "0.000 000 000 82 × 10⁻¹¹", ref: "codata-2022", where: "Line \"Bohr radius\"",
  },
  {
    id: "mu_B", name: "Bohr magneton", value: 9.2740100657e-24, unit: "J/T", exact: false,
    printed: "9.274 010 0657 × 10⁻²⁴", uncertainty: "0.000 000 0029 × 10⁻²⁴", ref: "codata-2022", where: "Line \"Bohr magneton\"",
  },
  {
    id: "R_H", name: "Rydberg constant", value: 10973731.568157, unit: "1/m", exact: false,
    printed: "10 973 731.568 157", uncertainty: "0.000 012", ref: "codata-2022", where: "Line \"Rydberg constant\"",
  },
];
