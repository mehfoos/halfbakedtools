// Engineering: twisted shafts, gears and power. Typed from the sources in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://engineeringmechanicsoer.github.io/StrengthBook/";
const S63 = { ref: "vt-strength", section: "6.3 Calculation of Shear Stress Due to Pure Torsion", url: BOOK + "Chapter%206.html" };
const S64 = { ref: "vt-strength", section: "6.4 Calculation of Angle of Twist", url: BOOK + "Chapter%206.html" };
const S663 = { ref: "vt-strength", section: "6.6.3 Torque Transfer Between Connected Gears (Gear Ratio)", url: BOOK + "Chapter%206.html" };
const S664 = { ref: "vt-strength", section: "6.6.4 Angular Velocity Ratio of Connected Shafts", url: BOOK + "Chapter%206.html" };
const S665 = { ref: "vt-strength", section: "6.6.5 Angle of Twist", url: BOOK + "Chapter%206.html" };
const S82 = { ref: "vt-strength", section: "8.2 Second Moment of Area", url: BOOK + "Chapter%208.html" };

const ROUND = "The shaft has a circular cross-section, solid or hollow, which keeps its shape when the shaft twists.";
const PURE = "The shaft is only twisted. It is not also bent, stretched or pressed.";
const LINEAR = "The material stays in its linear elastic region: the stress is low enough for strain to grow in direct proportion to it.";
const SMALL = "The deformation is small.";
const ONE_MATERIAL = "The cross-section is made of one material. Where two materials are bonded, as a core in a tube, each carries its own share of the torque and the formula is used for each separately.";
const RADII = "The ratio of the diameters, or of the numbers of teeth, can take the place of the ratio of the radii.";

export const SHAFTS: Entry[] = [
  {
    id: "torsional-shear-strain", name: "Shear strain in a twisted shaft", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "gamma = rho*Delta_phi/Delta_x",
    statement: "When a round shaft is twisted, straight lines along its surface tilt a little. The tilt is the shear strain. It is zero at the centre of the shaft and grows in step with the distance from the centre, so it is largest at the surface.",
    symbols: {
      gamma: { q: "strain", meaning: "shear strain at the distance ρ from the centre, in radians" },
      rho: { q: "distance", meaning: "distance from the centre of the cross-section to the point of interest", min: 0, unit: "mm" },
      Delta_phi: { q: "angle", meaning: "angle by which one end of the short piece of shaft turns compared with the other end" },
      Delta_x: { q: "length", meaning: "length of the short piece of shaft", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [
      ROUND,
      PURE,
      "The piece of shaft is so short that the line on it stays straight and tilts by a small angle.",
    ],
    from: [
      { id: "shear-strain", how: "The strain is the change of a right angle on the surface: a line of length Δx along the shaft tilts by γ." },
      { id: "angle-arc-length", how: "The end of the line moves sideways by the arc ρ Δφ. For a small angle the tilt is this arc divided by Δx." },
    ],
    derivation: "At the surface, where ρ is the outer radius c, the strain has its largest value, c Δφ/Δx.",
    source: { ...S63, eq: "not numbered (in the derivation of equation 6.1)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "torsional-shear-stress", name: "Shear stress in a twisted shaft", aka: ["torsion formula", "torsional stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "tau = T*rho/J",
    statement: "Twisting a round shaft makes its material slide in shear. The stress is zero at the centre and largest at the outer surface. A thicker shaft has much less stress for the same torque.",
    symbols: {
      tau: { q: "stress", meaning: "size of the shear stress at the distance ρ from the centre", unit: "MPa" },
      T: { q: "torque", meaning: "size of the internal torque in the shaft at this cross-section" },
      rho: { q: "distance", meaning: "distance from the centre of the cross-section to the point of interest. The outer radius gives the largest stress", min: 0, unit: "mm" },
      J: { q: "polar-second-moment-of-area", meaning: "polar second moment of area of the cross-section", min: 0, exclusiveMin: true, unit: "mm^4" },
    },
    constants: [],
    assumptions: [
      ROUND,
      PURE,
      LINEAR,
      SMALL,
      "The formula gives only the size of the stress. The source points out that its sign does not follow from the sign of the torque alone.",
      ONE_MATERIAL,
    ],
    from: [
      { id: "torsional-shear-strain", how: "The strain grows in step with the distance from the centre." },
      { id: "hookes-law-shear", how: "So does the stress, which is τ_max ρ/c, with c the outer radius." },
      { id: "torque", how: "The force on each small piece of area is stress × area, and its torque about the centre is that force times ρ. Together these torques make up the internal torque T." },
      { id: "polar-second-moment-of-area", how: "The sum that is left, of ρ² times each small area, is the polar second moment of area J. This gives T = τ_max J/c." },
    ],
    derivation: "At the outer surface the formula becomes τ_max = Tc/J, which is the form for the largest stress in the shaft.",
    example: {
      title: "Brass shaft 25 mm thick with a torque of 300 N·m", where: "Section 6.5, Example 6.6, section AB of the shaft",
      given: { T: [300, "N*m"], rho: [0.0125, "m"], J: [3.83495197e-8, "m^4"] }, find: "tau", answer: [97.8, "MPa"], sig: 3,
      note: "The source writes the polar second moment of area as (π/32)(0.025 m)⁴, multiplied out here.",
    },
    source: { ...S63, eq: "6.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "polar-second-moment-of-area", name: "Polar second moment of area", aka: ["polar moment of inertia", "polar moment of inertia of an area"], kind: "definition", form: "statement",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "J = integral(r^2, A)",
    statement: "This number says how the area of a cross-section is spread around its centre, which decides how well a round shaft resists twisting. Every small piece of area counts with the square of its distance from the centre, so material far from the centre counts most.",
    symbols: {
      J: { q: "polar-second-moment-of-area", meaning: "polar second moment of area of the cross-section, about the axis through its centre and at right angles to it" },
      r: { q: "distance", meaning: "distance of each small piece of area from the centre" },
      A: { q: "area", meaning: "area of the cross-section, added up piece by piece" },
    },
    constants: [],
    assumptions: ["The distances are measured from the point where the axis passes through the area. For a shaft this is the centre of its cross-section."],
    from: [],
    derivation: "The source meets this integral in the derivation of the stress in a twisted shaft (section 6.3), with ρ for the distance. It gives it again with the second moments of area about the x and y axes (equation 8.2). It also calls it a moment of inertia, but it is made of area, not of mass.",
    solved: [
      { entry: "polar-second-moment-solid-shaft", when: "the cross-section is a full circle" },
      { entry: "polar-second-moment-hollow-shaft", when: "the cross-section is a ring" },
    ],
    source: { ...S82, eq: "8.2 (third line)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "polar-second-moment-solid-shaft", name: "Polar second moment of area of a solid shaft", aka: ["polar moment of inertia of a circle"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "J = (pi/2)*r^4",
    statement: "For a solid round shaft, this measure of the resistance to twisting grows with the fourth power of the radius: doubling the radius makes it sixteen times as large.",
    symbols: {
      J: { q: "polar-second-moment-of-area", meaning: "polar second moment of area of the circular cross-section, about its centre", min: 0, unit: "mm^4" },
      r: { q: "distance", meaning: "outer radius of the shaft", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: ["The cross-section is a full circle, and the axis passes through its centre."],
    from: [{ id: "polar-second-moment-of-area", how: "It is the value of that integral for a circle. The source states the result and does not show the steps." }],
    derivation: "With the diameter d = 2r, the source also writes it as J = (π/32)d⁴.",
    source: { ...S63, eq: "not numbered (in the derivation of equation 6.1)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "polar-second-moment-hollow-shaft", name: "Polar second moment of area of a hollow shaft", aka: ["polar moment of inertia of a ring or tube"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "J = (pi/2)*(r_o^4 - r_i^4)",
    statement: "For a round tube, it is the value for a solid shaft of the outer size minus the value for the hole. The material near the centre adds little: a hole with half the outer radius takes away only one sixteenth of the value.",
    symbols: {
      J: { q: "polar-second-moment-of-area", meaning: "polar second moment of area of the ring-shaped cross-section, about its centre", min: 0, unit: "mm^4" },
      r_o: { q: "distance", meaning: "outer radius of the shaft", min: 0, unit: "mm" },
      r_i: { q: "distance", meaning: "inner radius of the shaft, the radius of the hole. It is smaller than the outer radius", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: ["The cross-section is a ring: the hole is round and has the same centre as the shaft."],
    from: [{ id: "polar-second-moment-of-area", how: "It is the value of that integral for a ring. The source states the result and does not show the steps." }],
    derivation: "With the outer and inner diameters, the source also writes it as J = (π/32)(d_o⁴ − d_i⁴).",
    source: { ...S63, eq: "not numbered (in the derivation of equation 6.1)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "angle-of-twist", name: "Angle of twist of a shaft", aka: ["torque-twist equation"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 2,
    formula: "phi = T*L/(J*G)",
    statement: "A torque turns one end of a shaft a little compared with the other end. The angle grows with the torque and with the length of the shaft, and is smaller for a thick shaft or a stiff material.",
    symbols: {
      phi: { q: "angle", meaning: "angle of twist: how far one end of the shaft turns compared with the other end" },
      T: { q: "torque", meaning: "internal torque in the shaft, with its sign" },
      L: { q: "length", meaning: "length of the shaft", min: 0 },
      J: { q: "polar-second-moment-of-area", meaning: "polar second moment of area of the cross-section", min: 0, exclusiveMin: true, unit: "mm^4" },
      G: { q: "elastic-modulus", meaning: "shear modulus of the material", min: 0, exclusiveMin: true, unit: "GPa" },
    },
    constants: [],
    assumptions: [
      ROUND,
      PURE,
      LINEAR,
      "The torque, the cross-section and the material are the same all along the shaft. Otherwise the shaft is divided into sections in which they are, and the angles of the sections are added, each with its sign.",
      "A torque and a twist that look anticlockwise from the positive end of the shaft's axis count as positive, clockwise ones as negative.",
      SMALL,
      ONE_MATERIAL,
    ],
    from: [
      { id: "torsional-shear-strain", how: "For a very short piece of the shaft, the strain is ρ dφ/dx." },
      { id: "hookes-law-shear", how: "The strain is also the stress divided by the shear modulus, τ/G." },
      { id: "torsional-shear-stress", how: "With τ = Tρ/J, the distance ρ cancels and dφ = T dx/(JG). Adding this up along the length L gives the formula." },
    ],
    derivation: "The source boxes the formula as a sum over sections, φ = Σ TL/(JG), its equation 6.2. This is one term of the sum.",
    example: {
      title: "Steel shaft 700 mm long and 30 mm thick, driven with 60 kW", where: "Section 6.6, Example 6.7, step 5 (shaft CD)",
      given: { T: [289.4, "N*m"], L: [0.700, "m"], J: [7.95215640e-8, "m^4"], G: [80, "GPa"] }, find: "phi", answer: [0.03184, "rad"], sig: 4,
      note: "The source writes the polar second moment of area as (π/32)(0.03 m)⁴, multiplied out here.",
    },
    source: { ...S64, eq: "not numbered (in the text before equation 6.2, which adds up this formula over the sections of a shaft)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "gear-torque-ratio", name: "Torques of two connected gears", aka: ["gear ratio for torque"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 1,
    formula: "T_A = (r_A/r_B)*T_B",
    statement: "Where the teeth of two gears meet, they push on each other equally hard. The larger gear has the longer lever arm, so the torque on it is larger, in the ratio of the radii.",
    symbols: {
      T_A: { q: "torque", meaning: "torque on gear A" },
      r_A: { q: "distance", meaning: "radius of gear A", min: 0, exclusiveMin: true, unit: "mm" },
      r_B: { q: "distance", meaning: "radius of gear B", min: 0, exclusiveMin: true, unit: "mm" },
      T_B: { q: "torque", meaning: "torque on gear B" },
    },
    constants: [],
    assumptions: [
      "The gears turn at constant angular velocity, so everything is in equilibrium.",
      "The torques that the gears exert on each other are in the same direction of turning.",
      RADII,
    ],
    from: [{ id: "torque", how: "The force F at the teeth acts at the radius, so T = Fr for each gear. The force is equally large on both, so T_A/r_A = T_B/r_B." }],
    checks: { reread: REREAD_3 },
    source: { ...S663, eq: "6.4" },
  },
  {
    id: "gear-speed-ratio", name: "Angular velocities of two connected gears", aka: ["gear ratio for speed"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 1,
    formula: "omega_A = (r_B/r_A)*omega_B",
    statement: "When a large gear drives a small one, the small one turns faster, in the ratio of the radii. What a shaft gains in speed through a pair of gears it loses in torque.",
    symbols: {
      omega_A: { q: "angular-velocity", meaning: "size of the angular velocity of gear A", min: 0, unit: "rev/min" },
      r_B: { q: "distance", meaning: "radius of gear B", min: 0, exclusiveMin: true, unit: "mm" },
      r_A: { q: "distance", meaning: "radius of gear A", min: 0, exclusiveMin: true, unit: "mm" },
      omega_B: { q: "angular-velocity", meaning: "size of the angular velocity of gear B", min: 0, unit: "rev/min" },
    },
    constants: [],
    assumptions: [
      "The power that goes into one shaft comes out of the other: losses are small enough to be left out.",
      "The formula gives sizes only. The two gears turn in opposite directions.",
      RADII,
    ],
    from: [
      { id: "rotational-power", how: "The power of each shaft is torque × angular velocity. Equal powers give ω_A = (T_B/T_A)ω_B." },
      { id: "gear-torque-ratio", how: "It gives the ratio of the torques, T_B/T_A = r_B/r_A." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...S664, eq: "6.5" },
  },
  {
    id: "gear-twist-ratio", name: "Angles of twist of two connected gears", aka: ["gear ratio for the angle of twist"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "shafts", level: 1,
    formula: "phi_A = -(r_B/r_A)*phi_B",
    statement: "When a shaft twists and its gear turns by a small angle, the gear that meshes with it turns too, the other way round. Both rims move by the same distance, so the smaller gear turns by the larger angle.",
    symbols: {
      phi_A: { q: "angle", meaning: "angle by which gear A turns, the angle of twist of shaft A" },
      r_B: { q: "distance", meaning: "radius of gear B", min: 0, exclusiveMin: true, unit: "mm" },
      r_A: { q: "distance", meaning: "radius of gear A", min: 0, exclusiveMin: true, unit: "mm" },
      phi_B: { q: "angle", meaning: "angle by which gear B turns, the angle of twist of shaft B" },
    },
    constants: [],
    assumptions: [
      "The gears stay in contact, so their rims move by the same distance.",
      "The two angles have opposite signs, because the gears turn in opposite directions.",
      RADII,
    ],
    from: [{ id: "angle-arc-length", how: "The rim of each gear moves by the arc rφ. The arcs are equally long and in opposite directions of turning, so r_A φ_A = −r_B φ_B." }],
    derivation: "The source uses it for shafts joined by gears: the twist of the first shaft turns the gear at the end of the second one, and this is added to the twist of the second shaft itself.",
    checks: { reread: REREAD_3 },
    source: { ...S665, eq: "6.6" },
  },
];
