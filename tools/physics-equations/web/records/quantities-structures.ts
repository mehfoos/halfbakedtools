// Quantities first used by the materials, shaft and beam records.
import type { Quantity } from "./types.ts";

const PROPERTIES = "Appendix C, Material Properties, table in SI units";

export const QUANTITIES_STRUCTURES: Quantity[] = [
  {
    id: "poissons-ratio", name: "Poisson's ratio", symbol: "nu", si: "", units: [""],
    plain: "A pure number that says how much a material gets thinner when it is stretched, compared with how much it gets longer. For most metals it lies between 0.2 and 0.35, and for rubber-like materials it is almost 0.5.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Aluminium (2014-T6)", value: 0.35, unit: "", ref: "vt-strength", where: PROPERTIES },
      { label: "Steel (A-36)", value: 0.32, unit: "", ref: "vt-strength", where: PROPERTIES },
      { label: "Stainless steel (304)", value: 0.27, unit: "", ref: "vt-strength", where: PROPERTIES },
      { label: "Cast iron (grey, ASTM 20)", value: 0.28, unit: "", ref: "vt-strength", where: PROPERTIES },
      { label: "Concrete", value: 0.15, unit: "", ref: "vt-strength", where: PROPERTIES + " (the same for low and high strength)" },
      { label: "Wood (Douglas fir)", value: 0.29, unit: "", ref: "vt-strength", where: PROPERTIES },
    ],
  },
  {
    id: "polar-second-moment-of-area", name: "Polar second moment of area", symbol: "J", si: "m^4", units: ["m^4", "cm^4", "mm^4"],
    plain: "How the area of a cross-section is spread around its centre. The larger it is, the better a round shaft of that cross-section resists twisting.",
    aka: ["polar moment of inertia"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "safety-factor", name: "Factor of safety", symbol: "FS", si: "", units: [""],
    plain: "A pure number, more than 1, by which the stress at which a part fails is divided to get the stress that is allowed. The source says that values from just over 1 to more than 10 are common.",
    aka: ["safety factor"],
    otherSymbols: [],
    refValues: [
      { label: "Timber column under a deck, in a worked example", value: 2.5, unit: "", ref: "vt-strength", where: "Section 4.8, Example 4.7" },
    ],
  },
  {
    id: "stress-concentration-factor", name: "Stress concentration factor", symbol: "K", si: "", units: [""],
    plain: "A pure number that says how many times higher the stress is at its highest point, for example beside a hole, than the average stress there. It depends on the shape.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Hole one fifth as wide as the bar", value: 2.525, unit: "", ref: "vt-strength", where: "Section 5.2, Example 5.1 (read from the source's curve)" },
      { label: "Hole half as wide as the bar", value: 2.15, unit: "", ref: "vt-strength", where: "Section 5.2, Example 5.2 (read from the source's curve)" },
      { label: "Hole three quarters as wide as the bar", value: 2.05, unit: "", ref: "vt-strength", where: "Section 5.2, Example 5.2 (read from the source's curve)" },
      { label: "Bar that halves in width, with a corner radius of a quarter of the smaller width", value: 1.82, unit: "", ref: "vt-strength", where: "Section 5.2, Example 5.2 (read from the source's curve)" },
    ],
  },
];
