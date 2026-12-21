// Relativity. Every formula is typed once, in the formula language of ../expr.ts; pages, calculators, graphs and
// checks are all generated from it. Transcribed from the source by hand.
import type { Entry } from "./types.ts";
import { REREAD_1 } from "./readings.ts";

const C_LIGHT = 299792458; // m/s, exact (constants.ts)
const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";

export const RELATIVITY: Entry[] = [
  {
    id: "lorentz-factor", name: "Relativistic factor", aka: ["Lorentz factor"], kind: "definition", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "gamma = 1/sqrt(1 - v^2/c^2)",
    statement: "A number that grows from 1 at rest towards infinity as the speed approaches the speed of light. It appears throughout special relativity.",
    symbols: {
      gamma: { q: "lorentz-factor", meaning: "relativistic factor", min: 1 },
      v: { q: "velocity", meaning: "speed of the moving observer or object", min: 0, max: C_LIGHT, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: ["The speed is less than the speed of light."],
    from: [],
    example: {
      title: "The factor at 0.650 of the speed of light", where: "Section 5.3, check-your-understanding question on γ",
      given: { v: [0.65, "c"] }, find: "gamma", answer: [1.32, ""], sig: 3,
    },
    source: { ref: "openstax-up3", section: "5.3 Time Dilation", eq: "5.2", url: UP3 + "5-3-time-dilation" },
    checks: { reread: REREAD_1 },
  },
  {
    id: "kinetic-energy-relativistic", name: "Relativistic kinetic energy", aka: [], kind: "derived", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2, family: "kinetic-energy",
    formula: "K_rel = (gamma - 1)*m*c^2",
    expand: { gamma: { entry: "lorentz-factor", rename: { v: "u" } } },
    stable: "K_rel = m*u^2/(sqrt(1 - u^2/c^2)*(1 + sqrt(1 - u^2/c^2)))",
    statement: "The energy of motion at any speed below that of light. It grows without limit as the speed approaches the speed of light.",
    symbols: {
      K_rel: { q: "energy", meaning: "kinetic energy of the particle", min: 0 },
      gamma: { q: "lorentz-factor", meaning: "relativistic factor for the particle's speed u" },
      m: { q: "mass", meaning: "mass of the particle", min: 0, exclusiveMin: true },
      u: { q: "velocity", meaning: "speed of the particle relative to the observer", min: 0, max: C_LIGHT, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: ["The particle has mass and moves more slowly than light.", "The source works it out for motion along a line, starting from rest."],
    from: [
      { id: "work", how: "The kinetic energy is found as the work done on the particle in bringing it from rest to speed u. The source calls this use of net work the work-energy theorem; it does not use ½mv²." },
      { id: "newton-second-law", how: "The force in that work is written as the rate of change of momentum." },
      { id: "lorentz-factor", how: "The momentum is the relativistic one, mass × γ × velocity, which brings γ in. That form of momentum is not yet in this set." },
    ],
    derivation: "The source integrates the force over distance, by parts (section 5.9, \"Kinetic Energy and the Ultimate Speed Limit\").",
    example: {
      title: "Kinetic energy of an electron at 0.990 of the speed of light", where: "Section 5.9, worked example \"Comparing Kinetic Energy\", part (a)",
      given: { m: [9.11e-31, "kg"], u: [2.97e8, "m/s"] }, constants: { c: 3.0e8 }, find: "K_rel", answer: [4.9922e-13, "J"], sig: 5,
      note: "The source rounds the speed of light to 3.00 × 10⁸ m/s, so 0.990 of it is 2.97 × 10⁸ m/s. It then converts this answer to 3.12 MeV.",
    },
    source: { ref: "openstax-up3", section: "5.9 Relativistic Energy", eq: "5.8", url: UP3 + "5-9-relativistic-energy" },
    checks: { reread: REREAD_1 },
  },
];
