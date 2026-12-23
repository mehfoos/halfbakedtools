// Quantities of physical chemistry. Ids are used by the records; `symbol` is the usual one.
import type { Quantity } from "./types.ts";

export const QUANTITIES_REACTIONS: Quantity[] = [
  {
    id: "reaction-order", name: "Reaction order", symbol: "m", si: "", units: [""],
    plain: "The power to which a concentration is raised in a rate law. Order 1 means that doubling the concentration doubles the rate, order 2 that it makes the rate four times as large, and order 0 that it changes nothing.",
    aka: ["order with respect to a reactant"],
    otherSymbols: ["n for the second reactant", "α and β"],
    refValues: [],
  },
  {
    id: "reaction-half-life", name: "Half-life of a reaction", symbol: "t_half", si: "s", units: ["s", "min", "h", "d", "y"],
    plain: "The time in which half of a reactant is used up.",
    aka: ["half-life"],
    otherSymbols: ["t with the subscript 1/2"],
    refValues: [
      { label: "Hydrogen peroxide falling apart in water at 40 °C", value: 2.16e4, unit: "s", ref: "openstax-chem", where: "Section 12.4, worked example \"Calculation of a First-order Rate Constant using Half-Life\"" },
      { label: "Radioactive decay of iodine-131", value: 5.02, unit: "d", ref: "openstax-chem", where: "Section 12.4, worked example \"Calculation of a First-order Rate Constant using Half-Life\", Check Your Learning" },
    ],
  },
  {
    id: "percent-ionization", name: "Percent ionization", symbol: "P_ion", si: "", units: [""],
    plain: "Out of every hundred molecules of a weak acid put into water, how many have given away a hydrogen ion. For a weak base it is how many have taken one up.",
    aka: ["percentage ionisation"],
    otherSymbols: ["% ionization"],
    refValues: [
      { label: "Nitrous acid, 0.125 mol/L", value: 6.5, unit: "", ref: "openstax-chem", where: "Section 14.3, worked example \"Calculation of Percent Ionization from pH\"" },
      { label: "Acetic acid, 0.10 mol/L", value: 1.3, unit: "", ref: "openstax-chem", where: "Section 14.3, worked example \"Calculation of Percent Ionization from pH\", Check Your Learning" },
    ],
  },
  {
    id: "gas-amount-change", name: "Change in the number of moles of gas", symbol: "Delta_n", si: "", units: [""],
    plain: "How many moles of gas a reaction makes, minus how many it uses, as counted in its balanced equation. It is negative when the reaction leaves less gas than there was.",
    aka: [],
    otherSymbols: ["Δν"],
    refValues: [],
  },
];
