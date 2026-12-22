// Relativity. Every formula is typed once, in the formula language of ../expr.ts; pages, calculators, graphs and
// checks are all generated from it. Transcribed from the source by hand.
import type { Entry } from "./types.ts";
import { REREAD_1, REREAD_2 } from "./readings.ts";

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
      { id: "momentum-relativistic", how: "The momentum is the relativistic one, mass × γ × velocity." },
      { id: "lorentz-factor", how: "That momentum brings γ in." },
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
  {
    id: "time-dilation", name: "Time dilation", aka: ["moving clocks run slow"], kind: "derived", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "Delta_t = Delta_tau/sqrt(1 - (v/c)^2)",
    statement: "An observer who sees a clock move past measures a longer time between its ticks than someone travelling with it. The difference is tiny at everyday speeds and large near the speed of light.",
    symbols: {
      Delta_t: { q: "time", meaning: "time between the two events for an observer who sees the clock moving", min: 0, exclusiveMin: true },
      Delta_tau: { q: "time", meaning: "proper time: the time between the same two events for an observer for whom both happen at the same place", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "relative speed of the two observers", min: 0, max: C_LIGHT, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: [
      "Both observers are in inertial frames: neither is accelerating.",
      "Δτ is measured where the two events happen at the same place.",
      "The relative speed is less than the speed of light.",
    ],
    from: [{ id: "lorentz-factor", how: "Δt is γ times Δτ. The source introduces the relativistic factor γ as the name for the square-root factor it finds here." }],
    derivation: "The source follows a pulse of light that bounces off a mirror in a spaceship, seen from the ship and from Earth. It uses Einstein's second postulate, that light has the same speed for both, and the Pythagorean theorem. The postulates have no entry of their own in this set.",
    example: {
      title: "Lifetime of a fast particle seen in the laboratory", where: "Section 5.3, check-your-understanding question on a particle's lifetime, part a",
      given: { Delta_tau: [2.1e-8, "s"], v: [1.9e8, "m/s"] }, constants: { c: 3.0e8 }, find: "Delta_t", answer: [2.71e-8, "s"], sig: 3,
      note: "The source rounds the speed of light to 3.00 × 10⁸ m/s.",
    },
    source: { ref: "openstax-up3", section: "5.3 Time Dilation", eq: "5.1", url: UP3 + "5-3-time-dilation" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "length-contraction", name: "Length contraction", aka: [], kind: "derived", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "L = L_0*sqrt(1 - v^2/c^2)",
    statement: "An object that moves past an observer measures shorter, along its direction of motion, than it does at rest. At everyday speeds the difference is far too small to notice.",
    symbols: {
      L: { q: "distance", meaning: "length measured by an observer who sees the object moving", min: 0, exclusiveMin: true },
      L_0: { q: "distance", meaning: "proper length: the length measured at rest relative to the object, or to both end points", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "relative speed of the object and the observer", min: 0, max: C_LIGHT, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: [
      "The length lies along the direction of motion. Lengths at right angles to it do not change.",
      "Both frames of reference are inertial: neither is accelerating.",
      "The relative speed is less than the speed of light.",
    ],
    from: [
      { id: "time-dilation", how: "Two observers agree on their relative speed, which is distance over time. Their times differ by the factor γ, so their distances must differ by the same factor." },
      { id: "lorentz-factor", how: "This gives L = L₀/γ. Writing γ out gives this equation." },
    ],
    example: {
      title: "Distance through the atmosphere seen by a fast particle", where: "Section 5.4, check-your-understanding question on a particle travelling through the atmosphere",
      given: { L_0: [2.5, "km"], v: [0.75, "c"] }, find: "L", answer: [1.65, "km"], sig: 3,
    },
    source: { ref: "openstax-up3", section: "5.4 Length Contraction", eq: "5.4", url: UP3 + "5-4-length-contraction" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "velocity-addition-relativistic", name: "Relativistic velocity addition", aka: ["relativistic velocity transformation"], kind: "derived", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "u = (v + u_prime)/(1 + v*u_prime/c^2)",
    calc: { formula: "u*(1 + v*u_prime/c^2) = v + u_prime", note: "The calculator uses the same equation with the division multiplied out, so that it can solve for any of the three velocities." },
    statement: "Velocities do not simply add up when they are close to the speed of light. This formula combines them so that the result never exceeds the speed of light.",
    symbols: {
      u: { q: "velocity", meaning: "velocity of the object relative to the first observer", min: -C_LIGHT, max: C_LIGHT, unit: "c" },
      v: { q: "velocity", meaning: "velocity of the second observer relative to the first", min: -C_LIGHT, max: C_LIGHT, exclusiveMin: true, exclusiveMax: true, unit: "c" },
      u_prime: { q: "velocity", meaning: "velocity of the object relative to the second observer, written u′ in the source", min: -C_LIGHT, max: C_LIGHT, unit: "c" },
    },
    constants: ["c"],
    assumptions: [
      "The object moves along the same line as the two observers move relative to each other. The source has further formulas for the other directions.",
      "The object moves at a constant velocity, and both observers are in inertial frames.",
      "The relative speed of the observers is less than the speed of light, and the object's speed is not more than it.",
    ],
    from: [
      { id: "velocity", how: "In each frame the velocity is a very small displacement divided by the very small time it takes." },
      { id: "length-contraction", how: "The displacement and the time are changed from one frame to the other with the Lorentz transformation, which the source derives in section 5.5 with the help of length contraction. The transformation itself has no entry in this set." },
    ],
    derivation: "The source divides the transformed displacement by the transformed time. It adds that the result becomes ordinary addition, u = v + u′, when the relative speed of the observers is much smaller than the speed of light.",
    example: {
      title: "A canister fired at 0.750 of the speed of light from a ship moving at half the speed of light", where: "Section 5.6, worked example \"Relativistic Package Delivery\", part (a)",
      given: { v: [0.5, "c"], u_prime: [0.75, "c"] }, find: "u", answer: [0.909, "c"], sig: 3,
    },
    source: { ref: "openstax-up3", section: "5.6 Relativistic Velocity Transformation", eq: "not numbered", url: UP3 + "5-6-relativistic-velocity-transformation" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "momentum-relativistic", name: "Relativistic momentum", aka: [], kind: "definition", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2, family: "momentum",
    formula: "vec(p) = gamma*m*vec(u)",
    calc: { formula: "p = gamma*m*u", note: "The calculator works along one line: p and u are the momentum and velocity in that direction." },
    expand: { gamma: { entry: "lorentz-factor", rename: { v: "u" } } },
    stable: "p = m*c*tan(asin(u/c))", // the same thing with u only once, so that u is found by algebra at any speed
    statement: "The momentum of an object at any speed below that of light: mass times velocity, multiplied by the relativistic factor. It grows without limit as the speed approaches the speed of light.",
    symbols: {
      p: { q: "momentum", meaning: "momentum of the object", show: "vec(p)" },
      gamma: { q: "lorentz-factor", meaning: "relativistic factor for the object's speed u" },
      m: { q: "mass", meaning: "mass of the object, as measured at rest relative to it (its rest mass)", min: 0, exclusiveMin: true },
      u: { q: "velocity", meaning: "velocity of the object relative to the observer", show: "vec(u)", min: -C_LIGHT, max: C_LIGHT, exclusiveMin: true, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: ["The object has mass and moves more slowly than light.", "The observer is in an inertial frame."],
    from: [
      { id: "time-dilation", how: "The rate of change of position is taken with the object's own proper time instead of the observer's time. The ratio of the two times is γ." },
      { id: "lorentz-factor", how: "The factor γ is worked out with the object's own speed u." },
    ],
    derivation: "The source says that mass × velocity alone may be conserved in one frame of reference and not in another. It defines relativistic momentum so that conservation of momentum holds in every inertial frame.",
    example: {
      title: "Momentum of an electron at 0.985 of the speed of light", where: "Section 5.8, check-your-understanding question on the momentum of an electron",
      given: { m: [9.11e-31, "kg"], u: [2.955e8, "m/s"] }, constants: { c: 3.0e8 }, find: "p", answer: [1.56e-21, "kg*m/s"], sig: 3,
      note: "The source rounds the speed of light to 3.00 × 10⁸ m/s, so 0.985 of it is 2.955 × 10⁸ m/s.",
    },
    source: { ref: "openstax-up3", section: "5.8 Relativistic Momentum", eq: "5.6", url: UP3 + "5-8-relativistic-momentum" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "rest-energy", name: "Rest energy", aka: ["E = mc²", "energy-mass equivalence"], kind: "law", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 1,
    formula: "E_0 = m*c^2",
    statement: "An object has energy simply because it has mass, even when it is at rest. Because the speed of light is so large, a small mass corresponds to an enormous energy.",
    symbols: {
      E_0: { q: "energy", meaning: "rest energy: the energy of the object when it is at rest", min: 0 },
      m: { q: "mass", meaning: "mass of the object (its rest mass)", min: 0 },
    },
    constants: ["c"],
    assumptions: [
      "The object is at rest relative to the observer.",
      "Energy stored in the object counts as part of its mass: a charged battery has very slightly more mass than an empty one.",
      "The source says that abundant experimental evidence confirms it.",
    ],
    from: [{ id: "kinetic-energy-relativistic", how: "Rearranging the kinetic energy (γ − 1)mc² gives γmc² = K + mc². The term mc², which does not depend on speed, is the energy left when the object is at rest." }],
    derivation: "The source adds Einstein's argument that a change in a particle's energy changes its mass, and gives the decay of particles as evidence.",
    example: {
      title: "Rest energy of 1.00 g", where: "Section 5.9, worked example \"Calculating Rest Energy\"",
      given: { m: [1.0e-3, "kg"] }, constants: { c: 3.0e8 }, find: "E_0", answer: [9.0e13, "J"], sig: 3,
      note: "The source rounds the speed of light to 3.00 × 10⁸ m/s.",
    },
    source: { ref: "openstax-up3", section: "5.9 Relativistic Energy", eq: "5.10", url: UP3 + "5-9-relativistic-energy" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "total-energy-relativistic", name: "Total relativistic energy", aka: ["total energy"], kind: "definition", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "E = gamma*m*c^2",
    expand: { gamma: { entry: "lorentz-factor", rename: { v: "u" } } },
    statement: "The total energy of a particle is its rest energy multiplied by the relativistic factor. It is the rest energy and the kinetic energy together.",
    symbols: {
      E: { q: "energy", meaning: "total energy of the particle", min: 0 },
      gamma: { q: "lorentz-factor", meaning: "relativistic factor for the particle's speed u" },
      m: { q: "mass", meaning: "mass of the particle (its rest mass)", min: 0, exclusiveMin: true },
      u: { q: "velocity", meaning: "speed of the particle relative to the observer", min: 0, max: C_LIGHT, exclusiveMax: true, unit: "c" },
    },
    constants: ["c"],
    assumptions: ["The particle has mass and moves more slowly than light."],
    from: [
      { id: "kinetic-energy-relativistic", how: "Rearranging the kinetic energy (γ − 1)mc² gives γmc² = K + mc²." },
      { id: "rest-energy", how: "The term mc² is the rest energy, so kinetic energy plus rest energy is the total." },
      { id: "lorentz-factor", how: "The factor γ is worked out with the particle's own speed u." },
    ],
    source: { ref: "openstax-up3", section: "5.9 Relativistic Energy", eq: "5.9", url: UP3 + "5-9-relativistic-energy" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "energy-momentum-relation", name: "Energy and momentum in relativity", aka: ["energy-momentum relation"], kind: "derived", form: "calculable",
    subject: "relativity", topic: "special-relativity", level: 2,
    formula: "E^2 = (p*c)^2 + (m*c^2)^2",
    statement: "Links a particle's total energy to its momentum and mass without using its speed. For a particle with no mass, such as a photon, the energy is simply momentum times the speed of light.",
    symbols: {
      E: { q: "energy", meaning: "total energy of the particle", min: 0 },
      p: { q: "momentum", meaning: "size of the particle's relativistic momentum", min: 0 },
      m: { q: "mass", meaning: "mass of the particle (its rest mass)", min: 0 },
    },
    constants: ["c"],
    assumptions: ["E is the total relativistic energy, including the rest energy, and p is the relativistic momentum."],
    from: [
      { id: "total-energy-relativistic", how: "Start from the total energy, γmc²." },
      { id: "momentum-relativistic", how: "Combine it with the momentum, γmu, so that the speed drops out." },
    ],
    derivation: "The source says the relation follows by algebra from the two definitions and does not write out the steps.",
    simplifications: [
      {
        title: "A particle with no mass", text: "Take m = 0. The energy is then momentum times the speed of light: E = pc.",
        set: { m: [0, "kg"] }, ref: "openstax-up3", where: "Section 5.9, \"Relativistic Energy and Momentum\"",
      },
    ],
    source: { ref: "openstax-up3", section: "5.9 Relativistic Energy", eq: "5.11", url: UP3 + "5-9-relativistic-energy" },
    checks: { reread: REREAD_2 },
  },
];
