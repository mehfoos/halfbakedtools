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
];
