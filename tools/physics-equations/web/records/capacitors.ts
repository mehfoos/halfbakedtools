// Capacitors. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP2 = "https://openstax.org/books/university-physics-volume-2/pages/";
const S81 = { ref: "openstax-up2", section: "8.1 Capacitors and Capacitance", url: UP2 + "8-1-capacitors-and-capacitance" };
const S82 = { ref: "openstax-up2", section: "8.2 Capacitors in Series and in Parallel", url: UP2 + "8-2-capacitors-in-series-and-in-parallel" };
const S83 = { ref: "openstax-up2", section: "8.3 Energy Stored in a Capacitor", url: UP2 + "8-3-energy-stored-in-a-capacitor" };
const S84 = { ref: "openstax-up2", section: "8.4 Capacitor with a Dielectric", url: UP2 + "8-4-capacitor-with-a-dielectric" };
const S85 = { ref: "openstax-up2", section: "8.5 Molecular Model of a Dielectric", url: UP2 + "8-5-molecular-model-of-a-dielectric" };

const VACUUM = "The space between the conductors is a vacuum. A material in that space raises the capacitance.";
const EQUAL_OPPOSITE = "The two conductors carry equal and opposite charges.";
const FILLS = "The dielectric completely fills the space between the plates.";
const DISCONNECTED = "The capacitor is charged and then disconnected from the battery, so its charge cannot change.";
const EPS = { epsilon_0: 8.85e-12 };

export const CAPACITORS: Entry[] = [
  {
    id: "capacitance", name: "Capacitance", aka: [], kind: "definition", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "C = Q/V",
    statement: "Capacitance says how much charge a capacitor holds for each volt across it. A larger capacitance stores more charge at the same voltage.",
    symbols: {
      C: { q: "capacitance", meaning: "capacitance", min: 0, exclusiveMin: true },
      Q: { q: "charge", meaning: "size of the charge on each plate: +Q on one and −Q on the other", min: 0 },
      V: { q: "electric-potential", meaning: "size of the potential difference between the plates", min: 0 },
    },
    constants: [],
    assumptions: [
      "The two plates carry equal and opposite charges, so the capacitor as a whole is neutral.",
      "V is the voltage between the plates, not the potential at one point.",
      "The capacitance does not change with the charge or the voltage: if one doubles, so does the other.",
    ],
    from: [{ id: "potential-energy-difference-electric", how: "The voltage in the definition is the potential difference between the two plates." }],
    example: {
      title: "Capacitance of a cylindrical capacitor charged to 20.0 V", where: "Section 8.1, Check Your Understanding on the cylindrical capacitor, part (a)",
      given: { Q: [0.500, "nC"], V: [20.0, "V"] }, find: "C", answer: [25.0, "pF"], sig: 3,
    },
    source: { ...S81, eq: "8.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitance-parallel-plates", name: "Capacitance of a parallel-plate capacitor", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "C = epsilon_0*(A/d)",
    statement: "Two flat plates that face each other store more charge per volt when they are larger, and when they are closer together.",
    symbols: {
      C: { q: "capacitance", meaning: "capacitance", min: 0 },
      A: { q: "area", meaning: "area of each plate", min: 0, exclusiveMin: true },
      d: { q: "distance", meaning: "distance between the plates", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      "The two plates are the same, and parallel to each other.",
      "The plates are close together, so the field between them is almost uniform. The weaker field at the edges is ignored.",
      VACUUM,
    ],
    from: [
      { id: "electric-field-conductor-surface", how: "The field between the plates is σ/ε₀. The charge density σ is the charge Q divided by the area A." },
      { id: "potential-uniform-field", how: "The field is uniform, so the voltage is V = Ed = Qd/(ε₀A)." },
      { id: "capacitance", how: "Divide the charge Q by this voltage. The charge cancels." },
    ],
    example: {
      title: "Plates of 1.00 m² that are 1.00 mm apart", where: "Section 8.1, worked example \"Capacitance and Charge Stored in a Parallel-Plate Capacitor\", part (a)",
      given: { A: [1.00, "m^2"], d: [1.00, "mm"] }, constants: EPS, find: "C", answer: [8.85, "nF"], sig: 3,
    },
    source: { ...S81, eq: "8.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitance-spherical", name: "Capacitance of a spherical capacitor", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 2,
    formula: "C = 4*pi*epsilon_0*(R_1*R_2/(R_2 - R_1))",
    statement: "This is the capacitance of two metal spheres, one inside the other with the same centre. It grows when the spheres are larger or the gap between them is narrower.",
    symbols: {
      C: { q: "capacitance", meaning: "capacitance", min: 0, exclusiveMin: true },
      R_1: { q: "distance", meaning: "radius of the inner sphere", min: 0, exclusiveMin: true },
      R_2: { q: "distance", meaning: "radius of the outer sphere, larger than R₁", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      "The two conducting spheres have the same centre.",
      EQUAL_OPPOSITE,
      VACUUM,
    ],
    from: [
      { id: "gauss-law", how: "A sphere of radius r between the two conductors holds the charge Q, so the field there is Q/(4πε₀r²)." },
      { id: "potential-from-field", how: "Integrating this field from one sphere to the other gives the voltage (Q/4πε₀)(1/R₁ − 1/R₂)." },
      { id: "capacitance", how: "Divide the charge Q by this voltage. The charge cancels." },
    ],
    derivation: "When the outer sphere grows without limit, the formula becomes that of a single isolated sphere, C = 4πε₀R₁.",
    source: { ...S81, eq: "8.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitance-cylindrical", name: "Capacitance of a cylindrical capacitor", aka: ["capacitance of a coaxial cable"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 2,
    formula: "C = 2*pi*epsilon_0*l/ln(R_2/R_1)",
    statement: "This is the capacitance of a metal cylinder inside a wider one, as in a coaxial cable. It grows with the length, and depends on the two radii only through their ratio.",
    symbols: {
      C: { q: "capacitance", meaning: "capacitance", min: 0, exclusiveMin: true },
      l: { q: "length", meaning: "length of each cylinder", min: 0, exclusiveMin: true },
      R_1: { q: "distance", meaning: "radius of the inner cylinder", min: 0, exclusiveMin: true },
      R_2: { q: "distance", meaning: "inner radius of the outer cylinder, larger than R₁", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      "The two conducting cylinders have the same axis.",
      "The different field near the ends is ignored.",
      EQUAL_OPPOSITE,
      VACUUM,
    ],
    from: [
      { id: "gauss-law", how: "A cylinder of radius r between the two conductors holds the charge Q, so the field there is Q/(2πε₀rl)." },
      { id: "potential-from-field", how: "Integrating this field from the inner to the outer cylinder gives the voltage (Q/2πε₀l) ln(R₂/R₁)." },
      { id: "capacitance", how: "Divide the charge Q by this voltage. The charge cancels." },
    ],
    derivation: "The source also divides by the length l, to get the capacitance of each metre of a coaxial cable.",
    source: { ...S81, eq: "8.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitors-in-series", name: "Capacitors in series", aka: ["equivalent capacitance of a series combination"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "1/C_S = 1/C_1 + 1/C_2 + 1/C_3",
    statement: "Capacitors connected one after the other act like a single, smaller capacitor. Its capacitance is always less than the smallest one in the row.",
    symbols: {
      C_S: { q: "capacitance", meaning: "equivalent capacitance: that of the single capacitor that could replace the whole row", min: 0, exclusiveMin: true },
      C_1: { q: "capacitance", meaning: "capacitance of the first capacitor", min: 0, exclusiveMin: true },
      C_2: { q: "capacitance", meaning: "capacitance of the second capacitor", min: 0, exclusiveMin: true },
      C_3: { q: "capacitance", meaning: "capacitance of the third capacitor", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The capacitors are connected in a row, so each holds the same charge.",
      "The formula is written here for three capacitors. For more, add one term of the same form for each. For two, leave out the last term.",
    ],
    from: [{ id: "capacitance", how: "Each capacitor holds the same charge Q, so its voltage is Q divided by its capacitance. The voltages add up to the voltage of the battery, and Q cancels." }],
    simplifications: [
      {
        title: "Only two capacitors", text: "Leave out the last term. In the calculator, a third capacitance that is far larger than the others does the same.",
        set: { C_3: [1e12, "F"] }, result: "1/C_S = 1/C_1 + 1/C_2",
        ref: "openstax-up2", where: "Section 8.2, worked example \"Equivalent Capacitance of a Network\"",
      },
    ],
    example: {
      title: "Capacitors of 1.000, 5.000 and 8.000 μF in a row", where: "Section 8.2, worked example \"Equivalent Capacitance of a Series Network\"",
      given: { C_1: [1.000, "uF"], C_2: [5.000, "uF"], C_3: [8.000, "uF"] }, find: "C_S", answer: [0.755, "uF"], sig: 3,
    },
    source: { ...S82, eq: "8.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitors-in-parallel", name: "Capacitors in parallel", aka: ["equivalent capacitance of a parallel combination"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "C_P = C_1 + C_2 + C_3",
    statement: "Capacitors connected side by side, across the same two points, act like one larger capacitor. Their capacitances simply add up.",
    symbols: {
      C_P: { q: "capacitance", meaning: "equivalent capacitance: that of the single capacitor that could replace them all", min: 0 },
      C_1: { q: "capacitance", meaning: "capacitance of the first capacitor", min: 0 },
      C_2: { q: "capacitance", meaning: "capacitance of the second capacitor", min: 0 },
      C_3: { q: "capacitance", meaning: "capacitance of the third capacitor", min: 0 },
    },
    constants: [],
    assumptions: [
      "Each capacitor has one plate connected to one side of the circuit and the other plate to the other side, so all have the same voltage.",
      "The formula is written here for three capacitors. For more, add the capacitance of each. For two, leave out the last term.",
    ],
    from: [{ id: "capacitance", how: "The total charge is the sum of the charges on the capacitors, each its capacitance times the same voltage V. The voltage cancels." }],
    simplifications: [
      {
        title: "Only two capacitors", text: "Take the third capacitance as zero.",
        set: { C_3: [0, "F"] }, result: "C_P = C_1 + C_2",
        ref: "openstax-up2", where: "Section 8.2, worked example \"Network of Capacitors\"",
      },
    ],
    example: {
      title: "Capacitors of 1.0, 5.0 and 8.0 μF side by side", where: "Section 8.2, worked example \"Equivalent Capacitance of a Parallel Network\"",
      given: { C_1: [1.0, "uF"], C_2: [5.0, "uF"], C_3: [8.0, "uF"] }, find: "C_P", answer: [14.0, "uF"], sig: 3,
    },
    source: { ...S82, eq: "8.8" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitor-energy", name: "Energy stored in a capacitor", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "U_C = (1/2)*V^2*C",
    statement: "A charged capacitor stores energy in the electric field between its plates. Doubling the voltage stores four times as much energy.",
    symbols: {
      U_C: { q: "energy", meaning: "energy stored in the capacitor", min: 0 },
      V: { q: "electric-potential", meaning: "size of the potential difference between the plates", min: 0 },
      C: { q: "capacitance", meaning: "capacitance", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The capacitor starts with no charge. The energy is the work done to charge it.", "The formula holds for a capacitor of any shape."],
    from: [
      { id: "potential-energy-difference-electric", how: "Moving a very small charge dq from one plate to the other takes the work V dq." },
      { id: "capacitance", how: "While the capacitor charges up, the voltage is q/C. Adding up the work from zero to the full charge gives ½Q²/C, and Q = CV turns that into ½V²C." },
    ],
    derivation: "The source prints three equal forms: ½V²C = ½Q²/C = ½QV, with Q the charge on the plates. It first finds them for a parallel-plate capacitor, from the energy density of the field, and then for any capacitor from the work done to charge it. The second way is the one given here.",
    example: {
      title: "Capacitance of a heart defibrillator", where: "Section 8.3, worked example \"Capacitance of a Heart Defibrillator\"",
      given: { U_C: [4.00e2, "J"], V: [1.00e4, "V"] }, find: "C", answer: [8.00, "uF"], sig: 3,
    },
    source: { ...S83, eq: "8.10" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "energy-density-electric", name: "Energy density of an electric field", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 2,
    formula: "u_E = (1/2)*epsilon_0*E^2",
    statement: "An electric field holds energy in the space it fills. The energy in each cubic metre grows with the square of the field strength.",
    symbols: {
      u_E: { q: "energy-density", meaning: "energy of the electric field in each cubic metre", min: 0 },
      E: { q: "electric-field", meaning: "size of the electric field", min: 0 },
    },
    constants: ["epsilon_0"],
    assumptions: ["The field is in empty space, with no material in it."],
    from: [
      { id: "capacitor-energy", how: "Divide the energy ½Q²/C by the volume Ad between the plates of a parallel-plate capacitor." },
      { id: "capacitance-parallel-plates", how: "Put C = ε₀A/d into it. This leaves σ²/(2ε₀), with σ = Q/A." },
      { id: "electric-field-conductor-surface", how: "The field between the plates is σ/ε₀, so σ = ε₀E." },
    ],
    derivation: "The source first states this as a general result that it proves later, in its chapter on electromagnetic waves. It then checks it for a parallel-plate capacitor, and says that capacitors of other shapes give the same formula.",
    source: { ...S83, eq: "8.9" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitance-with-dielectric", name: "Capacitance with a dielectric", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "C = kappa*C_0",
    statement: "Filling the gap of a capacitor with an insulating material, called a dielectric, raises its capacitance. The dielectric constant of the material says how many times larger it becomes.",
    symbols: {
      C: { q: "capacitance", meaning: "capacitance with the dielectric in place", min: 0, exclusiveMin: true },
      kappa: { q: "dielectric-constant", meaning: "dielectric constant of the material between the plates", min: 1 },
      C_0: { q: "capacitance", meaning: "capacitance of the empty capacitor", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [FILLS, "The empty capacitor has a vacuum between its plates. Air gives almost the same capacitance, because its dielectric constant is very close to 1."],
    from: [{ id: "capacitance", how: "Slide the dielectric into a charged capacitor that is cut off from its battery. The charge stays the same and the voltage falls to V₀/κ, so the charge divided by the voltage becomes κ times larger." }],
    derivation: "The source introduces κ with an experiment: the voltage of the isolated capacitor is found to fall from V₀ to V₀/κ when the dielectric goes in. That relation does not have an entry of its own in this set.",
    example: {
      title: "A 20.0 pF capacitor filled with Teflon", where: "Section 8.4, worked example \"Inserting a Dielectric into an Isolated Capacitor\", part (a)",
      given: { kappa: [2.1, ""], C_0: [20.0, "pF"] }, find: "C", answer: [42.0, "pF"], sig: 3,
    },
    source: { ...S84, eq: "8.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "capacitor-energy-with-dielectric", name: "Energy of an isolated capacitor with a dielectric", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "U = 1/kappa*U_0",
    statement: "Sliding a dielectric into a charged capacitor that is cut off from its battery lowers the stored energy. The charges on the plates pull the material into the gap, and the work that takes comes out of the stored energy.",
    symbols: {
      U: { q: "energy", meaning: "energy stored with the dielectric in place", min: 0 },
      kappa: { q: "dielectric-constant", meaning: "dielectric constant of the material between the plates", min: 1 },
      U_0: { q: "energy", meaning: "energy stored in the empty capacitor, before the dielectric goes in", min: 0 },
    },
    constants: [],
    assumptions: [
      DISCONNECTED + " If the battery stays connected, the voltage stays the same instead, and the stored energy rises to κU₀ (section 8.5 of the source).",
      FILLS,
    ],
    from: [
      { id: "capacitor-energy", how: "Use the form with the charge, ½Q²/C, because the charge stays the same." },
      { id: "capacitance-with-dielectric", how: "The capacitance becomes κ times larger, so the energy becomes κ times smaller." },
    ],
    example: {
      title: "Energy left after Teflon is slid into a charged capacitor", where: "Section 8.4, worked example \"Inserting a Dielectric into an Isolated Capacitor\", part (d)",
      given: { kappa: [2.1, ""], U_0: [16.0e-9, "J"] }, find: "U", answer: [7.6e-9, "J"], sig: 2,
      note: "The source prints both energies in nanojoules: 16.0 nJ and 7.6 nJ.",
    },
    source: { ...S84, eq: "8.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "dielectric-field", name: "Dielectric constant and electric field", aka: ["definition of the dielectric constant"], kind: "definition", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 1,
    formula: "kappa = E_0/E",
    statement: "The dielectric constant of a material says how many times weaker it makes the electric field of the charges on the plates.",
    symbols: {
      kappa: { q: "dielectric-constant", meaning: "dielectric constant of the material", min: 1 },
      E_0: { q: "electric-field", meaning: "size of the field that the charge on the plates makes with nothing between them", min: 0 },
      E: { q: "electric-field", meaning: "size of the net field inside the dielectric", min: 0 },
    },
    constants: [],
    assumptions: [
      "The field inside the material is proportional to the field of the charge on the plates. The source says this is so in most dielectrics.",
      "The charge on the plates is the same with and without the dielectric.",
      "The field is weaker than the dielectric strength of the material. In a stronger field the material breaks down and conducts.",
    ],
    from: [],
    derivation: "The net field is weaker because the dielectric gets charges on its two faces, and their field opposes that of the plates.",
    example: {
      title: "Field in a gap filled with Teflon", where: "Section 8.5, worked example \"Electrical Field and Induced Surface Charge\", part (a)",
      given: { kappa: [2.1, ""], E_0: [2.0e4, "V/m"] }, find: "E", answer: [9.5e3, "V/m"], sig: 2,
    },
    source: { ...S85, eq: "8.14" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "dielectric-induced-field", name: "Induced electric field in a dielectric", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "capacitors", level: 2,
    formula: "vec(E_i) = (1/kappa - 1)*vec(E_0)",
    calc: { formula: "E_i = (1/kappa - 1)*E_0", note: "The calculator works along the line of the field. The induced field comes out negative, because it points against E₀." },
    statement: "The charges that appear on the faces of a dielectric make a field of their own. It points against the field of the plates and cancels part of it.",
    symbols: {
      E_i: { q: "electric-field", meaning: "induced field: the field of the charges on the faces of the dielectric", show: "vec(E_i)", max: 0 },
      kappa: { q: "dielectric-constant", meaning: "dielectric constant of the material", min: 1 },
      E_0: { q: "electric-field", meaning: "field of the charge on the plates", show: "vec(E_0)", min: 0 },
    },
    constants: [],
    assumptions: [
      "The dielectric fills the region between the parallel plates of a charged capacitor.",
      "The net field is proportional to the field of the charge on the plates. The source says this is so in most dielectrics.",
    ],
    from: [
      { id: "electric-field-superposition", how: "The net field inside the dielectric is the vector sum E₀ + E_i (the source's equation 8.13)." },
      { id: "dielectric-field", how: "The net field is E₀/κ. Subtracting E₀ from it leaves the induced field." },
    ],
    source: { ...S85, eq: "8.15" },
    checks: { reread: REREAD_2 },
  },
];
