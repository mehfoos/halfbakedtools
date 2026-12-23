// Quantities first used by the beam, pressure vessel and column records.
import type { Quantity } from "./types.ts";

export const QUANTITIES_BEAMS: Quantity[] = [
  {
    id: "second-moment-of-area", name: "Second moment of area", symbol: "I", si: "m^4", units: ["m^4", "cm^4", "mm^4"],
    plain: "How the area of a cross-section is spread out around an axis. Area far from the axis counts much more than area close to it. A larger value makes a beam or column harder to bend about that axis.",
    aka: ["area moment of inertia", "moment of inertia of an area"],
    otherSymbols: ["I_x and I_y for the values about the x-axis and the y-axis", "Ī, with a bar, for the value about an axis through the centroid"],
    refValues: [
      { label: "Timber beam, 80 mm wide and 300 mm deep", value: 1.8e-4, unit: "m^4", ref: "vt-strength", where: "Example 9.1" },
      { label: "I-shaped section 220 mm deep, about its horizontal axis", value: 90862095, unit: "mm^4", ref: "vt-strength", where: "Example 8.5" },
      { label: "The same I-shaped section, about its vertical axis", value: 22866667, unit: "mm^4", ref: "vt-strength", where: "Example 8.5" },
      { label: "Round bar of radius 0.02 m", value: 1.257e-7, unit: "m^4", ref: "vt-strength", where: "Example 10.3" },
      { label: "Solid steel rod, 32 mm in diameter", value: 51.47e3, unit: "mm^4", ref: "vt-strength", where: "Example 14.1" },
    ],
  },
  {
    id: "first-moment-of-area", name: "First moment of area", symbol: "Q", si: "m^3", units: ["m^3", "cm^3", "mm^3"],
    plain: "An area multiplied by the distance from an axis to the centroid of that area. It is zero for a whole shape about any axis through its own centroid.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Half of a round bar of radius 0.02 m, about the middle", value: 5.33e-6, unit: "m^3", ref: "vt-strength", where: "Example 10.3" },
      { label: "Top board, 140 mm × 60 mm, of a beam 320 mm deep", value: 1092e-6, unit: "m^3", ref: "vt-strength", where: "Example 10.5" },
      { label: "Half of a post 160 mm × 120 mm, cut across the longer side", value: 384e-6, unit: "m^3", ref: "vt-strength", where: "Example 14.6" },
    ],
  },
  {
    id: "section-modulus", name: "Section modulus", symbol: "S", si: "m^3", units: ["m^3", "cm^3", "mm^3"],
    plain: "One number for how well the shape of a cross-section resists bending. For the same bending moment, a beam with a larger section modulus has a smaller greatest stress.",
    aka: [],
    otherSymbols: ["S_min for the smallest value that is enough for a given load"],
    refValues: [
      { label: "Least value for a timber beam that spans 10 m and carries 15 kN/m", value: 0.015625, unit: "m^3", ref: "vt-strength", where: "Example 9.5" },
      { label: "Least value for a steel beam that spans 10 m and carries 5 kN/m and 100 kN", value: 2083e3, unit: "mm^3", ref: "vt-strength", where: "Example 11.9" },
    ],
  },
  {
    id: "distributed-load", name: "Distributed load", symbol: "w", si: "N/m", units: ["N/m", "kN/m", "N/mm"],
    plain: "A load that is spread along a beam: the force on each metre of its length.",
    aka: ["load per unit length"],
    otherSymbols: ["w₀ for the largest value of a load that changes along the beam"],
    refValues: [
      { label: "Load on a simply supported beam 10 m long", value: 20, unit: "kN/m", ref: "vt-strength", where: "Example 11.1" },
      { label: "Load on a timber beam that spans 10 m", value: 15, unit: "kN/m", ref: "vt-strength", where: "Example 9.5" },
    ],
  },
  {
    id: "shear-flow", name: "Shear flow", symbol: "q", si: "N/m", units: ["N/m", "kN/m", "N/mm"],
    plain: "The shear force on each metre along a beam at the seam between two of its parts. It shows how many nails or bolts are needed to hold the parts together.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Seam of a beam nailed from three boards, with a shear force of 4,500 N", value: 15247, unit: "N/m", ref: "vt-strength", where: "Example 10.5" },
    ],
  },
  {
    id: "effective-length-factor", name: "Effective length factor", symbol: "K", si: "", units: [""],
    plain: "The number that turns the real length of a column into its effective length, the distance between the points where the bending moment is zero. It depends on how the two ends are held.",
    aka: [],
    otherSymbols: [],
    refValues: [
      { label: "Both ends pinned", value: 1, unit: "", ref: "vt-strength", where: "Figure 15.9" },
      { label: "Both ends fixed", value: 0.5, unit: "", ref: "vt-strength", where: "Figure 15.9" },
      { label: "One end pinned, the other fixed", value: 0.7, unit: "", ref: "vt-strength", where: "Figure 15.9" },
      { label: "One end fixed, the other free", value: 2, unit: "", ref: "vt-strength", where: "Figure 15.9" },
    ],
  },
];
