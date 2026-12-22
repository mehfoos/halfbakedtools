// Families: a simple and a fuller version of the same equation, compared on both their pages.
import type { Family } from "./types.ts";

export const FAMILIES: Family[] = [
  {
    id: "kinetic-energy",
    name: "Kinetic energy",
    versions: [
      { entry: "kinetic-energy", label: "Simple (Newtonian)" },
      { entry: "kinetic-energy-relativistic", label: "Fuller (relativistic)" },
    ],
    map: { "kinetic-energy-relativistic": { K: "K_rel", m: "m", v: "u" } },
    compare: { x: "v", y: "K", fixed: { m: [1, "kg"] }, xUnit: "c", xValues: [0.001, 0.01, 0.1, 0.3, 0.5, 0.9, 0.99] },
    ignores: [
      "The simple version ignores special relativity. It keeps growing as the square of the speed and puts no limit on speed.",
      "The fuller version agrees with it at low speeds and rises above it as the speed approaches that of light.",
    ],
    limit: "The source shows, with a binomial expansion, that the fuller version becomes ½mu² when the speed is small compared with the speed of light.",
    approach: { values: [3e6, 3e5, 3e4, 3e3, 30], within: 1e-13 },
    ref: "openstax-up3",
    where: "Section 5.9, \"Kinetic Energy and the Ultimate Speed Limit\"",
  },
  {
    id: "momentum",
    name: "Momentum",
    versions: [
      { entry: "momentum", label: "Simple (Newtonian)" },
      { entry: "momentum-relativistic", label: "Fuller (relativistic)" },
    ],
    map: { "momentum-relativistic": { p: "p", m: "m", v: "u" } },
    compare: { x: "v", y: "p", fixed: { m: [1, "kg"] }, xUnit: "c", xValues: [0.001, 0.01, 0.1, 0.3, 0.5, 0.9, 0.99] },
    ignores: [
      "The simple version ignores special relativity. It grows in step with the speed and puts no limit on speed.",
      "The fuller version agrees with it at low speeds and rises above it as the speed approaches that of light.",
    ],
    limit: "The source says that the two are virtually the same at low speeds, where u is small compared with the speed of light and γ is very nearly 1.",
    approach: { values: [3e6, 3e5, 3e4, 3e3, 30], within: 1e-13 },
    ref: "openstax-up3",
    where: "Section 5.8, \"Relativistic Momentum\"",
  },
];
