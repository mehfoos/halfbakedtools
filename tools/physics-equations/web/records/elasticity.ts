// Mechanics: stretching and squeezing solids. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const S123 = { ref: "openstax-up1", section: "12.3 Stress, Strain, and Elastic Modulus", url: "https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus" };
const LINEAR = "The stress is low enough for strain to grow in direct proportion to it.";
const SIZES = "The same formula is used for squeezing (compression), with sizes only: all values are taken as positive.";

export const ELASTICITY: Entry[] = [
  {
    id: "tensile-stress", name: "Tensile stress", aka: ["compressive stress, when the forces squeeze"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "elasticity", level: 1,
    formula: "stress = F_perp/A",
    statement: "Stress is the force that stretches an object, divided by the area of the cross-section it acts on. The same force causes more stress in a thin wire than in a thick one.",
    symbols: {
      stress: { q: "stress", meaning: "tensile stress (or compressive stress, when the object is squeezed)", min: 0 },
      F_perp: { q: "force", meaning: "size of the force that stretches or squeezes the object, acting at right angles to its cross-section", min: 0 },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true, unit: "cm^2" },
    },
    constants: [],
    assumptions: [
      "Two forces of equal size pull (or push) in opposite directions along the length of the object, so that it does not move.",
      "The force acts at right angles to the cross-section.",
      SIZES,
    ],
    from: [],
    example: {
      title: "Stress in a granite pillar that carries a sculpture", where: "Section 12.3, worked example \"Compressive Stress in a Pillar\"",
      given: { F_perp: [2.568e4, "N"], A: [0.2, "m^2"] }, find: "stress", answer: [128.4, "kPa"], sig: 4,
      note: "This is a compressive stress, 3.0 m below the top of the pillar. The force is the weight of the sculpture and of the pillar above that level.",
    },
    source: { ...S123, eq: "12.34" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tensile-strain", name: "Tensile strain", aka: ["compressive strain, when the object is squeezed"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "elasticity", level: 1,
    formula: "strain = Delta_L/L_0",
    statement: "Strain is the change in length as a fraction of the original length. It is a pure number, with no unit.",
    symbols: {
      strain: { q: "strain", meaning: "tensile strain (or compressive strain, when the object is squeezed)", min: 0 },
      Delta_L: { q: "length", meaning: "size of the change in length, L − L₀, where L is the length under the force", min: 0, unit: "mm" },
      L_0: { q: "length", meaning: "original length, before the force acts", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The object changes its length because of forces along that length.", SIZES],
    from: [],
    example: {
      title: "Strain in a wire that stretches by 1.0 mm", where: "Section 12.3, Check Your Understanding (the 2.0 m wire)",
      given: { Delta_L: [1.0, "mm"], L_0: [2.0, "m"] }, find: "strain", answer: [5.0e-4, ""], sig: 2,
    },
    source: { ...S123, eq: "12.35" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "youngs-modulus", name: "Young's modulus", aka: ["elastic modulus for stretching"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "elasticity", level: 1,
    formula: "Y = (F_perp/A)*(L_0/Delta_L)",
    statement: "Young's modulus says how stiff a material is when it is stretched or squeezed along its length: the stress divided by the strain. A larger value means less stretch for the same stress.",
    symbols: {
      Y: { q: "elastic-modulus", meaning: "Young's modulus of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      F_perp: { q: "force", meaning: "size of the force that stretches or squeezes the object, acting at right angles to its cross-section", min: 0 },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true, unit: "cm^2" },
      L_0: { q: "length", meaning: "original length, before the force acts", min: 0, exclusiveMin: true },
      Delta_L: { q: "length", meaning: "size of the change in length", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [LINEAR, "The force acts along the length of the object, at right angles to its cross-section.", SIZES],
    from: [
      { id: "tensile-stress", how: "The top of the ratio is the tensile stress, F/A." },
      { id: "tensile-strain", how: "The bottom of the ratio is the tensile strain, ΔL/L₀." },
    ],
    derivation: "The source starts from stress = elastic modulus × strain (its equation 12.33), a relation observed in the laboratory at low stress, and divides by the strain. That relation does not have an entry of its own in this set.",
    example: {
      title: "Stretch of a steel rod that holds a 550 kg platform", where: "Section 12.3, worked example \"Stretching a Rod\"",
      given: { Y: [2.0e11, "Pa"], F_perp: [5390, "N"], A: [0.3, "cm^2"], L_0: [2.0, "m"] }, find: "Delta_L", answer: [1.8, "mm"], sig: 2,
      note: "The source writes the force as (550 kg)(9.8 m/s²), multiplied out here.",
    },
    source: { ...S123, eq: "12.36" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "bulk-modulus", name: "Bulk modulus", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "elasticity", level: 1,
    formula: "B = -Delta_p*(V_0/Delta_V)",
    statement: "The bulk modulus says how hard it is to make something smaller by squeezing it from all sides: the rise in pressure divided by the fraction of the volume lost.",
    symbols: {
      B: { q: "elastic-modulus", meaning: "bulk modulus of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      Delta_p: { q: "pressure", meaning: "bulk stress: the increase in pressure above the normal pressure" },
      V_0: { q: "volume", meaning: "original volume, before the pressure increased", min: 0, exclusiveMin: true },
      Delta_V: { q: "volume", meaning: "change in volume. It is negative when the volume gets smaller" },
    },
    constants: [],
    assumptions: [
      LINEAR,
      "The object is pressed equally from all directions, at right angles to its surface.",
      "An increase in pressure always makes the volume smaller, so Δp and ΔV have opposite signs. The minus sign makes B positive.",
    ],
    from: [{ id: "pressure", how: "The bulk stress in the top of the ratio is an increase in pressure, and pressure is force per unit area." }],
    derivation: "The source divides the bulk stress, Δp, by the bulk strain, ΔV/V₀ (its equation 12.37), in line with its general relation stress = elastic modulus × strain (12.33). Neither of those two has an entry of its own in this set.",
    source: { ...S123, eq: "12.39" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "shear-modulus", name: "Shear modulus", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "elasticity", level: 1,
    formula: "S = (F_parallel/A)*(L_0/Delta_x)",
    statement: "The shear modulus says how hard it is to push the top of an object sideways while its bottom stays in place: the shear stress divided by the shear strain.",
    symbols: {
      S: { q: "elastic-modulus", meaning: "shear modulus of the material or object", min: 0, exclusiveMin: true },
      F_parallel: { q: "force", meaning: "size of the force that acts along the surface", min: 0 },
      A: { q: "area", meaning: "area of the surface along which the force acts", min: 0, exclusiveMin: true, unit: "cm^2" },
      L_0: { q: "length", meaning: "distance between the two opposite surfaces, across the direction of the force", min: 0, exclusiveMin: true },
      Delta_x: { q: "length", meaning: "largest sideways shift of one surface compared with the other", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [
      LINEAR,
      "Two forces of equal size act in opposite directions along two opposite surfaces of the object.",
      "The object is solid. The source says that these ideas do not in general apply to fluids.",
    ],
    from: [],
    derivation: "The source divides the shear stress, the force along the surface per unit area (its equation 12.42), by the shear strain, Δx/L₀ (12.41), in line with its general relation stress = elastic modulus × strain (12.33). None of these three has an entry of its own in this set.",
    example: {
      title: "Shear modulus of a loaded bookcase", where: "Section 12.3, worked example \"An Old Bookshelf\"",
      given: { F_parallel: [50.0, "N"], A: [2700.0, "cm^2"], L_0: [180.0, "cm"], Delta_x: [15.0, "cm"] }, find: "S", answer: [2.222, "kPa"], sig: 4,
    },
    source: { ...S123, eq: "12.43" },
    checks: { reread: REREAD_2 },
  },
];
