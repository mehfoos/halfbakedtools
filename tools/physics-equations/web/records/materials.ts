// Engineering: stress, strain and stiffness of materials and loaded bars. Typed from the sources in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://engineeringmechanicsoer.github.io/StrengthBook/";
const S22 = { ref: "vt-strength", section: "2.2 Average Shear Stress", url: BOOK + "Chapter%202.html" };
const S23 = { ref: "vt-strength", section: "2.3 Bearing Stress", url: BOOK + "Chapter%202.html" };
const S24 = { ref: "vt-strength", section: "2.4 Stress on an Inclined Plane", url: BOOK + "Chapter%202.html" };
const S32 = { ref: "vt-strength", section: "3.2 Shear Strain", url: BOOK + "Chapter%203.html" };
const S43 = { ref: "vt-strength", section: "4.3 Hooke's Law", url: BOOK + "Chapter%204.html" };
const S44 = { ref: "vt-strength", section: "4.4 Poisson's Ratio", url: BOOK + "Chapter%204.html" };
const S45 = { ref: "vt-strength", section: "4.5 Shear Stress and Strain", url: BOOK + "Chapter%204.html" };
const S47 = { ref: "vt-strength", section: "4.7 Multiaxial or Generalized Hooke's Law", url: BOOK + "Chapter%204.html" };
const S48 = { ref: "vt-strength", section: "4.8 Allowable Stress Safety Factor", url: BOOK + "Chapter%204.html" };
const S52 = { ref: "vt-strength", section: "5.2 Stress Concentrations", url: BOOK + "Chapter%205.html" };
const S53 = { ref: "vt-strength", section: "5.3 Axial Deformation", url: BOOK + "Chapter%205.html" };
const S56 = { ref: "vt-strength", section: "5.6 Thermal Deformation and Thermal Stresses", url: BOOK + "Chapter%205.html" };

const SIGNS = "Tension and lengthening count as positive, compression and shortening as negative.";
const LINEAR = "The material stays in its linear elastic region: the stress is low enough for strain to grow in direct proportion to it.";
const ISOTROPIC = "The material is isotropic: it has the same properties in all directions.";
const PLANE_ANGLE = "The angle is measured from the direction at right angles to the cross-section A, which is the length of the bar. At 90° the plane is the ordinary cross-section.";
const PLANE_AVERAGE = "The result is an average over the inclined plane.";
const FAR = "The cross-section is far enough from the loads, the supports and any change in shape for the stress to be uniform.";

export const MATERIALS: Entry[] = [
  {
    id: "average-shear-stress", name: "Average shear stress", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "tau = V/A",
    statement: "When a force tries to slide one part of an object past the next, as scissors do, the material resists along the cut. Shear stress is that force divided by the area over which it is shared.",
    symbols: {
      tau: { q: "stress", meaning: "average shear stress on the cross-section", unit: "MPa" },
      V: { q: "force", meaning: "internal shear force: the force along the cross-section that one side exerts on the other" },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true, unit: "cm^2" },
    },
    constants: [],
    assumptions: [
      "The force acts parallel to the cross-section.",
      "The result is an average over the cross-section.",
      "For a pin or bolt that is cut across at two planes (double shear), V is the force on one of them, which is half the applied force.",
    ],
    from: [],
    derivation: "The source defines it like average normal stress, as force divided by area, and gives it the letter τ to tell the two apart. The internal shear force comes from the equilibrium of the part on one side of the cut.",
    example: {
      title: "Shear stress in a 10 mm cube of material for soft contact lenses", where: "Section 4.5, Example 4.3, first step",
      given: { V: [5, "N"], A: [1e-4, "m^2"] }, find: "tau", answer: [50, "kPa"], sig: 2,
      note: "The source writes the area as (0.01 m)², multiplied out here.",
    },
    source: { ...S22, eq: "2.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "normal-stress-inclined-plane", name: "Normal stress on an inclined plane", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 2,
    formula: "sigma = P*sin(theta)^2/A",
    statement: "A bar that is pulled along its length can also be cut in thought at a slant, for example along a glued joint. This is the stress that pulls the two sides of the slanted plane apart. It is largest when the plane lies straight across the bar.",
    symbols: {
      sigma: { q: "stress", meaning: "average normal stress on the inclined plane", unit: "MPa" },
      P: { q: "force", meaning: "internal load along the bar, at right angles to the cross-section A", unit: "kN" },
      theta: { q: "angle", meaning: "angle between the inclined plane and the length of the bar", min: 0, max: Math.PI / 2, unit: "deg" },
      A: { q: "area", meaning: "area of the cross-section straight across the bar, not the area of the inclined plane", min: 0, exclusiveMin: true, unit: "mm^2" },
    },
    constants: [],
    assumptions: ["The bar carries only a load along its length.", PLANE_ANGLE, PLANE_AVERAGE, "A pull gives a positive stress, a push a negative one."],
    from: [{ id: "tensile-stress", how: "It is the part of the load at right angles to the plane, P sin θ, divided by the area of the plane, A/sin θ." }],
    example: {
      title: "Glued joint at 40° in a wooden beam pulled with 30 kN", where: "Section 2.4, Example 2.6",
      given: { P: [30, "kN"], theta: [40, "deg"], A: [0.001, "m^2"] }, find: "sigma", answer: [12.4, "MPa"], sig: 3,
      note: "The source works out the force and the area of the plane first and divides them. The formula does this in one step.",
    },
    source: { ...S24, eq: "2.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "shear-stress-inclined-plane", name: "Shear stress on an inclined plane", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 2,
    formula: "tau = P*sin(theta)*cos(theta)/A",
    statement: "When a bar is pulled along its length, the two sides of a slanted plane through it also try to slide past each other. This is the stress along the plane. It is zero for a plane straight across the bar.",
    symbols: {
      tau: { q: "stress", meaning: "average shear stress on the inclined plane", unit: "MPa" },
      P: { q: "force", meaning: "internal load along the bar, at right angles to the cross-section A", unit: "kN" },
      theta: { q: "angle", meaning: "angle between the inclined plane and the length of the bar", min: 0, max: Math.PI / 2, unit: "deg" },
      A: { q: "area", meaning: "area of the cross-section straight across the bar, not the area of the inclined plane", min: 0, exclusiveMin: true, unit: "mm^2" },
    },
    constants: [],
    assumptions: ["The bar carries only a load along its length.", PLANE_ANGLE, PLANE_AVERAGE],
    from: [{ id: "average-shear-stress", how: "It is the part of the load along the plane, P cos θ, divided by the area of the plane, A/sin θ." }],
    example: {
      title: "Glued joint at 40° in a wooden beam pulled with 30 kN", where: "Section 2.4, Example 2.6",
      given: { P: [30, "kN"], theta: [40, "deg"], A: [0.001, "m^2"] }, find: "tau", answer: [14.8, "MPa"], sig: 3,
      note: "The source works out the force and the area of the plane first and divides them. The formula does this in one step.",
    },
    source: { ...S24, eq: "2.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "shear-strain", name: "Shear strain", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "gamma = Delta_x/L",
    statement: "Shear strain says how far a small square in a material is pushed out of shape: how far its top slides sideways, as a fraction of its height. It is a pure number, and nearly the angle in radians by which the corner has changed.",
    symbols: {
      gamma: { q: "strain", meaning: "shear strain" },
      Delta_x: { q: "length", meaning: "sideways displacement of one side of the square compared with the opposite side", unit: "mm" },
      L: { q: "length", meaning: "length of the side that tilts, at right angles to the displacement", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The corner was a right angle before the deformation.",
      "The displacement is at right angles to the side of length L.",
      "The strain is positive when the angle at the corner gets smaller, and negative when it gets larger.",
    ],
    from: [],
    derivation: "For small deformations the source also writes the strain as the change of the angle at the corner, γ = π/2 − θ′, with θ′ the new angle in radians. The tilt is exactly the angle whose tangent is Δx/L, and for a small angle in radians the tangent and the angle are nearly equal.",
    example: {
      title: "Shear strain in a 10 mm cube that is pushed 0.3 mm out of shape", where: "Section 4.5, Example 4.3, second step",
      given: { Delta_x: [0.3, "mm"], L: [10, "mm"] }, find: "gamma", answer: [0.03, ""], sig: 1,
    },
    source: { ...S32, eq: "3.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "hookes-law-stress-strain", name: "Hooke's law for stress and strain", aka: ["Hooke's law", "stress-strain relation"], kind: "law", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "sigma = E*epsilon",
    statement: "Tests in which samples are pulled show that, as long as the stress is low enough, the strain of a material grows in step with the stress. How much stress goes with a given strain is set by the elastic modulus: large for a stiff material, small for a soft one.",
    symbols: {
      sigma: { q: "stress", meaning: "average normal stress", unit: "MPa" },
      E: { q: "elastic-modulus", meaning: "elastic modulus of the material, also called Young's modulus", min: 0, exclusiveMin: true, unit: "GPa" },
      epsilon: { q: "strain", meaning: "normal strain" },
    },
    constants: [],
    assumptions: [
      LINEAR,
      "The load acts in one direction only, and the strain is measured in that same direction.",
      SIGNS,
    ],
    from: [{ id: "youngs-modulus", how: "The source takes the elastic modulus as the slope of the straight part of the graph of stress against strain, E = σ/ε, and turns this round." }],
    derivation: "The stress and the strain in the graph come from a tensile test: the load divided by the area of the cross-section, and the change in length divided by the original length.",
    example: {
      title: "Elastic modulus of a bar 5 m long that stretches by 4 mm", where: "Section 4.3, Example 4.1, last step",
      given: { sigma: [152.8, "MPa"], epsilon: [0.0008, ""] }, find: "E", answer: [191, "GPa"], sig: 3,
    },
    source: { ...S43, eq: "4.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "hookes-law-shear", name: "Hooke's law for shear", aka: ["shear stress and shear strain"], kind: "law", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "tau = G*gamma",
    statement: "Shear tests show that, as long as the stress is low enough, the shear strain of a material grows in step with the shear stress. The shear modulus says how strongly the material resists being pushed out of shape.",
    symbols: {
      tau: { q: "stress", meaning: "shear stress", unit: "MPa" },
      G: { q: "elastic-modulus", meaning: "shear modulus of the material, also called the modulus of rigidity", min: 0, exclusiveMin: true, unit: "GPa" },
      gamma: { q: "strain", meaning: "shear strain, in radians" },
    },
    constants: [],
    assumptions: [
      LINEAR,
      "In an isotropic material, one with the same properties in all directions, other stresses that act at the same time do not change this relation.",
    ],
    from: [{ id: "shear-modulus", how: "The source takes the shear modulus as the slope of the graph of shear stress against shear strain, which is the ratio of the two." }],
    derivation: "The graph comes from a shear test, the counterpart of the tensile test. The source gives the same relation for each of the three planes of a small cube, for example γ = τ/G for the x-y plane (its equation 4.8).",
    example: {
      title: "Shear modulus of a material for soft contact lenses", where: "Section 4.5, Example 4.3, last step",
      given: { tau: [50, "kPa"], gamma: [0.03, ""] }, find: "G", answer: [1.667, "MPa"], sig: 4,
    },
    source: { ...S45, eq: "4.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "poissons-ratio", name: "Poisson's ratio", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "nu = -epsilon_lateral/epsilon_axial",
    statement: "A rubber band gets thinner when it is stretched. Poisson's ratio compares the two changes: the strain across the pull divided by the strain along it, with a minus sign, because one is usually a shrinking and the other a stretching.",
    symbols: {
      nu: { q: "poissons-ratio", meaning: "Poisson's ratio of the material", min: -1, max: 0.5 },
      epsilon_lateral: { q: "strain", meaning: "lateral strain: the normal strain across the direction of the load" },
      epsilon_axial: { q: "strain", meaning: "axial strain: the normal strain along the direction of the load" },
    },
    constants: [],
    assumptions: [
      "The load acts in one direction only.",
      "A strain is positive when the object gets longer in that direction, and negative when it gets shorter.",
      "The limits −1 and 0.5 are the ones the source gives for isotropic materials, which have the same properties in all directions.",
    ],
    from: [{ id: "tensile-strain", how: "Both strains are changes in size divided by the original size: of the length for one, and of the width, height or diameter for the other." }],
    example: {
      title: "Poisson's ratio of a plastic rod 10 mm thick that gets 0.02 mm thinner", where: "Section 4.4, Example 4.2",
      given: { epsilon_lateral: [-0.002, ""], epsilon_axial: [0.005, ""] }, find: "nu", answer: [0.4, ""], sig: 1,
    },
    source: { ...S44, eq: "4.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "shear-modulus-from-youngs-modulus", name: "Shear modulus from Young's modulus", aka: ["relation between E, G and Poisson's ratio"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 2,
    formula: "G = E/(2*(1 + nu))",
    statement: "How stiff a material is against stretching, how stiff it is against shearing, and how much it thins when it is stretched are linked. When two of the three are known, the third follows.",
    symbols: {
      G: { q: "elastic-modulus", meaning: "shear modulus of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      E: { q: "elastic-modulus", meaning: "elastic modulus of the material, also called Young's modulus", min: 0, exclusiveMin: true, unit: "GPa" },
      nu: { q: "poissons-ratio", meaning: "Poisson's ratio of the material", min: -1, exclusiveMin: true, max: 0.5 },
    },
    constants: [],
    assumptions: [ISOTROPIC, LINEAR],
    from: [
      { id: "hookes-law-stress-strain", how: "It defines the elastic modulus E, one of the three linked properties." },
      { id: "hookes-law-shear", how: "It defines the shear modulus G, the second of them." },
      { id: "poissons-ratio", how: "It is the third of them." },
    ],
    derivation: "The source says that this can be shown, but does not give the steps.",
    source: { ...S45, eq: "4.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "generalised-hookes-law", name: "Generalised Hooke's law", aka: ["multiaxial Hooke's law", "Hooke's law in three dimensions"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 2,
    formula: "epsilon_x = (1/E)*(sigma_x - nu*(sigma_y + sigma_z))",
    statement: "When a block is pulled or pressed from several sides at once, its strain in one direction depends on all three stresses. A pull in that direction makes it longer, while pulls across that direction usually make it shorter.",
    symbols: {
      epsilon_x: { q: "strain", meaning: "normal strain in the x direction" },
      E: { q: "elastic-modulus", meaning: "elastic modulus of the material, also called Young's modulus", min: 0, exclusiveMin: true, unit: "GPa" },
      sigma_x: { q: "stress", meaning: "normal stress in the x direction", unit: "MPa" },
      nu: { q: "poissons-ratio", meaning: "Poisson's ratio of the material", min: -1, max: 0.5 },
      sigma_y: { q: "stress", meaning: "normal stress in the y direction", unit: "MPa" },
      sigma_z: { q: "stress", meaning: "normal stress in the z direction", unit: "MPa" },
    },
    constants: [],
    assumptions: [
      ISOTROPIC,
      LINEAR,
      SIGNS,
      "The strains in the y and z directions have the same formula with the letters swapped.",
    ],
    from: [
      { id: "hookes-law-stress-strain", how: "The stress in the x direction alone gives the strain σ_x/E in that direction." },
      { id: "poissons-ratio", how: "The stresses in the y and z directions each add a strain in the x direction, −νσ_y/E and −νσ_z/E. The source adds the three parts." },
    ],
    example: {
      title: "Plastic cube pressed with 10 MPa on all sides", where: "Section 4.7, Example 4.5",
      given: { E: [3, "GPa"], sigma_x: [-10, "MPa"], nu: [0.38, ""], sigma_y: [-10, "MPa"], sigma_z: [-10, "MPa"] }, find: "epsilon_x", answer: [-0.0008, ""], sig: 1,
      note: "The stresses are negative because they press. The source first puts the three equal stresses together, as (−σ/E)(1 − 2ν).",
    },
    source: { ...S47, eq: "4.7" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "axial-deformation", name: "Change in length of a loaded bar", aka: ["axial deformation"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "Delta_L = F*L/(A*E)",
    statement: "A bar that is pulled gets longer, and one that is pressed gets shorter. The change grows with the force and with the length of the bar, and is smaller for a thick bar or a stiff material.",
    symbols: {
      Delta_L: { q: "length", meaning: "change in length of the bar. It is negative when the bar gets shorter", unit: "mm" },
      F: { q: "force", meaning: "internal force along the bar. It is positive for a pull and negative for a push", unit: "kN" },
      L: { q: "length", meaning: "original length of the bar", min: 0 },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true, unit: "mm^2" },
      E: { q: "elastic-modulus", meaning: "elastic modulus of the material, also called Young's modulus", min: 0, exclusiveMin: true, unit: "GPa" },
    },
    constants: [],
    assumptions: [LINEAR, "The force, the cross-section and the material are the same all along the bar.", SIGNS, FAR],
    from: [
      { id: "hookes-law-stress-strain", how: "Start from σ = Eε." },
      { id: "tensile-stress", how: "Put F/A in the place of the stress." },
      { id: "tensile-strain", how: "Put ΔL/L in the place of the strain, and solve for the change in length." },
    ],
    example: {
      title: "Wooden beam 6 m long pulled with 30 kN", where: "Section 5.3, Example 5.3",
      given: { F: [30000, "N"], L: [6, "m"], A: [0.004, "m^2"], E: [12, "GPa"] }, find: "Delta_L", answer: [3.75, "mm"], sig: 3,
    },
    source: { ...S53, eq: "not numbered (in the text before equation 5.2, which adds up this formula over the parts of a bar)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "axial-deformation-with-temperature", name: "Change in length from a load and a temperature change", aka: ["axial and thermal deformation together"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "Delta_L = F*L/(A*E) + alpha*Delta_T*L",
    statement: "A bar can change length because a force pulls or presses it and because its temperature changes. When both happen, the two changes in length are added.",
    symbols: {
      Delta_L: { q: "length", meaning: "total change in length of the bar. It is negative when the bar gets shorter", unit: "mm" },
      F: { q: "force", meaning: "internal force along the bar. It is positive for a pull and negative for a push", unit: "kN" },
      L: { q: "length", meaning: "original length of the bar", min: 0 },
      A: { q: "area", meaning: "original area of the cross-section", min: 0, exclusiveMin: true, unit: "mm^2" },
      E: { q: "elastic-modulus", meaning: "elastic modulus of the material, also called Young's modulus", min: 0, exclusiveMin: true, unit: "GPa" },
      alpha: { q: "linear-expansion-coefficient", meaning: "coefficient of thermal expansion of the material" },
      Delta_T: { q: "temperature-difference", meaning: "change in temperature, final minus initial. It is negative when the bar cools" },
    },
    constants: [],
    assumptions: [
      LINEAR,
      "The force, the cross-section, the material and the change in temperature are the same all along the bar.",
      "The coefficient of thermal expansion counts as constant.",
      SIGNS,
      FAR,
    ],
    from: [
      { id: "axial-deformation", how: "It gives the change in length that the force causes, FL/(AE)." },
      { id: "linear-thermal-expansion", how: "It gives the change in length that the temperature causes, α ΔT L. The source adds the two." },
    ],
    derivation: "The source also uses this when supports stop a bar from expanding. The total change in length is then zero, or the size of the gap, and the formula gives the force with which the supports push. Without a gap, the stress is the thermal stress.",
    source: { ...S56, eq: "5.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "bearing-stress", name: "Bearing stress", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "sigma = N/A",
    statement: "Bearing stress is the pressing force between two bodies divided by the area where they touch, for example where a bolt presses on the edge of its hole or a column stands on its foundation.",
    symbols: {
      sigma: { q: "stress", meaning: "average bearing stress on the surface of contact", unit: "MPa" },
      N: { q: "force", meaning: "normal force between the two bodies", unit: "kN" },
      A: { q: "area", meaning: "area of contact. For a bolt in a hole it is the projected area, the bolt's diameter times the thickness of the plate", min: 0, exclusiveMin: true, unit: "mm^2" },
    },
    constants: [],
    assumptions: [
      "The force is at right angles to the area.",
      "The result is an average over the area of contact.",
      "Where the surfaces are curved, as for a bolt in a hole, the area is the flat rectangle seen from the direction of the force: A = d t, with d the diameter of the bolt and t the thickness of the plate.",
    ],
    from: [{ id: "tensile-stress", how: "The source uses its formula for average normal stress, with the area of contact in place of the area of the cross-section." }],
    example: {
      title: "Bearing stress of an 80 mm bolt on a steel bar 30 mm thick", where: "Section 2.3, Example 2.5",
      given: { N: [50000, "N"], A: [0.0024, "m^2"] }, find: "sigma", answer: [20.8, "MPa"], sig: 3,
      note: "The area is the diameter of the bolt times the thickness of the bar, 0.08 m × 0.03 m.",
    },
    checks: { reread: REREAD_3 },
    source: { ...S23, eq: "not numbered (in the text, as equation 2.1 with the area of contact, and in the list of key equations of chapter 2)" },
  },
  {
    id: "axial-deformation-bars-in-series", name: "Change in length of a bar made of several parts", aka: ["axial deformation of a bar in sections"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "Delta_L = F_1*L_1/(A_1*E_1) + F_2*L_2/(A_2*E_2)",
    statement: "When the force, the thickness or the material changes along a bar, the bar is divided into parts in which nothing changes. Each part gets longer or shorter by its own amount, and the changes are added up.",
    symbols: {
      Delta_L: { q: "length", meaning: "change in length of the whole bar. It is negative when the bar gets shorter", unit: "mm" },
      F_1: { q: "force", meaning: "internal force along the first part, positive for a pull and negative for a push", unit: "kN" },
      L_1: { q: "length", meaning: "original length of the first part", min: 0 },
      A_1: { q: "area", meaning: "area of the cross-section of the first part", min: 0, exclusiveMin: true, unit: "mm^2" },
      E_1: { q: "elastic-modulus", meaning: "elastic modulus of the material of the first part", min: 0, exclusiveMin: true, unit: "GPa" },
      F_2: { q: "force", meaning: "internal force along the second part, positive for a pull and negative for a push", unit: "kN" },
      L_2: { q: "length", meaning: "original length of the second part", min: 0 },
      A_2: { q: "area", meaning: "area of the cross-section of the second part", min: 0, exclusiveMin: true, unit: "mm^2" },
      E_2: { q: "elastic-modulus", meaning: "elastic modulus of the material of the second part", min: 0, exclusiveMin: true, unit: "GPa" },
    },
    constants: [],
    assumptions: [
      "The formula is written here for two parts, one behind the other. With more parts there is one more term FL/(AE) for each.",
      "Within each part, the force, the cross-section and the material stay the same.",
      LINEAR,
      SIGNS,
      FAR,
    ],
    from: [{ id: "axial-deformation", how: "It gives the change in length of each part. The source adds these up." }],
    derivation: "The source prints a sum over all the parts, ΔL = Σ FL/(AE). It finds the internal force in each part from the equilibrium of the piece of bar on one side of a cut.",
    checks: { reread: REREAD_3 },
    source: { ...S53, eq: "5.2" },
  },
  {
    id: "safety-factor", name: "Factor of safety", aka: ["safety factor", "allowable stress"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "sigma_allow = sigma_fail/FS",
    statement: "Engineers do not let a part reach the stress at which it fails. They divide that stress by a factor of safety, which leaves room for unexpected loads, wear and mistakes. The result is the largest stress they allow.",
    symbols: {
      sigma_allow: { q: "stress", meaning: "allowable stress: the largest stress permitted in the part", min: 0, unit: "MPa" },
      sigma_fail: { q: "stress", meaning: "failure stress of the material: its yield stress or its ultimate stress, depending on the use", min: 0, unit: "MPa" },
      FS: { q: "safety-factor", meaning: "factor of safety", min: 1, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The factor of safety is more than 1. Its value is chosen, and depends on the use, on what a failure would cause, and on the standards of the industry.",
    ],
    from: [],
    example: {
      title: "Steel wire 2 mm thick that holds a mass of 40 kg", where: "Section 4.8, Example 4.6",
      given: { sigma_allow: [124.8, "MPa"], sigma_fail: [200, "MPa"] }, find: "FS", answer: [1.60, ""], sig: 3,
      note: "The source puts the actual stress in the wire in the place of the allowable stress, and the yield strength in the place of the failure stress.",
    },
    checks: { reread: REREAD_3 },
    source: { ...S48, eq: "4.9" },
  },
  {
    id: "stress-concentration", name: "Stress concentration", aka: ["maximum stress at a hole or fillet"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "materials", level: 1,
    formula: "sigma_max = K*sigma_avg",
    statement: "Close to a hole or a sudden change in width, the stress in a bar is higher than the average. The stress concentration factor says how many times higher the highest stress is. This is where a part can start to fail.",
    symbols: {
      sigma_max: { q: "stress", meaning: "highest normal stress, close to the hole or the change in width", unit: "MPa" },
      K: { q: "stress-concentration-factor", meaning: "stress concentration factor for this shape", min: 1 },
      sigma_avg: { q: "stress", meaning: "average normal stress on the plane where it is largest: through the centre of the hole, or through the narrower part of the bar", unit: "MPa" },
    },
    constants: [],
    assumptions: [
      "The bar is loaded along its length.",
      "The factor depends on the shape. It is read from a curve for that shape in a design handbook.",
      "The average stress is worked out with the area that is left at the hole, or with the area of the narrower part.",
    ],
    from: [{ id: "tensile-stress", how: "The average stress is the load divided by the area of the cross-section, σ = N/A." }],
    derivation: "The source says that a full model of these stresses is very complicated, and gives curves of K for holes and for fillets, which are rounded inner corners. For a hole, K depends on the diameter of the hole divided by the width of the bar. For a fillet, it depends on the radius of the corner and on the two widths.",
    example: {
      title: "Steel plate 100 mm wide with a 20 mm hole", where: "Section 5.2, Example 5.1",
      given: { K: [2.525, ""], sigma_avg: [41.7, "MPa"] }, find: "sigma_max", answer: [105, "MPa"], sig: 3,
      note: "The source reads K from its curve for a hole, at 20 mm/100 mm = 0.2.",
    },
    checks: { reread: REREAD_3 },
    source: { ...S52, eq: "5.1" },
  },
];
