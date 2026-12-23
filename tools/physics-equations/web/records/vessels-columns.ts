// Engineering: combined stress, pressure vessels and columns. Typed from the source in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://engineeringmechanicsoer.github.io/StrengthBook/";
const S122 = { ref: "vt-strength", section: "12.2 Stress Transformation Equations", url: BOOK + "Chapter%2012.html" };
const S123 = { ref: "vt-strength", section: "12.3 Principal Stresses and Max/Min Shear Stress", url: BOOK + "Chapter%2012.html" };
const S125 = { ref: "vt-strength", section: "12.5 Mohr’s Circle in 3D and Absolute Maximum Shear Stress", url: BOOK + "Chapter%2012.html" };
const S131 = { ref: "vt-strength", section: "13.1 Cylindrical Pressure Vessels", url: BOOK + "Chapter%2013.html" };
const S132 = { ref: "vt-strength", section: "13.2 Spherical Pressure Vessels", url: BOOK + "Chapter%2013.html" };
const S142 = { ref: "vt-strength", section: "14.2.3 Eccentric Loading", url: BOOK + "Chapter%2014.html" };
const S151 = { ref: "vt-strength", section: "15.1 Euler’s Formula for Buckling", url: BOOK + "Chapter%2015.html" };
const S152 = { ref: "vt-strength", section: "15.2 Effect of Supports", url: BOOK + "Chapter%2015.html" };

const SIGN_STRESS = "Tensile stress counts as positive and compressive stress as negative.";
const SIGN_TAU = "The shear stress counts as positive when, on the face that looks in the positive x-direction, it points in the positive y-direction.";
const SIGN_THETA = "The angle θ goes from the x-axis to the line at right angles to the chosen plane. Anticlockwise counts as positive and clockwise as negative.";
const FLAT = "All the stresses lie in one plane, the x-y plane. The x-axis points to the right and the y-axis upwards.";
const REST = "The small piece of material is at rest, so the forces on it balance.";
const MANY_ANGLES = "Several angles can fit the same stresses, so the angle has no single answer.";
const SX = "normal stress in the x-direction, before the turn";
const SY = "normal stress in the y-direction, before the turn";
const TXY = "shear stress on the faces along the x-direction and the y-direction, before the turn";
const THIN = "The wall is thin: the inner radius is more than 10 times the wall thickness.";
const EVEN_WALL = "The stress is the same through the whole thickness of the wall, and the stress at right angles to the wall is left out.";
const GAUGE = "The pressure is the gauge pressure: the pressure inside minus the pressure of the atmosphere.";
const RI = "inner radius of the vessel";
const WALL = "thickness of the wall";
const PRESSURE = "gauge pressure of the fluid inside the vessel";
const COLUMN = "The column is long, slender and made of one uniform material, and the load pushes along its length. Before loading it is perfectly straight, and the load acts exactly along the line through the centroids of its cross-sections.";
const PINNED = "Both ends are held by pins: they cannot move sideways, but they can turn.";
const NOT_YIELD = "The stress at this load must be below the yield stress of the material. Otherwise the column yields before it buckles.";
const WEAK_AXIS = "If the second moment of area is not the same about all axes, the smallest value is used, because the column buckles that way first.";

export const VESSELS_COLUMNS: Entry[] = [
  {
    id: "stress-transformation-normal", name: "Normal stress on a turned plane", aka: ["stress transformation equation for normal stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "sigma_n = (sigma_x + sigma_y)/2 + (sigma_x - sigma_y)/2*cos(2*theta) + tau_xy*sin(2*theta)",
    statement: "The stress at one point depends on the direction of the plane you look at. This formula gives the stress that pulls or pushes at right angles on a plane turned by any angle, from the stresses in the x-direction and the y-direction.",
    symbols: {
      sigma_n: { q: "stress", meaning: "normal stress on the turned plane, at right angles to it", unit: "MPa" },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
      theta: { q: "angle", meaning: "angle from the x-axis to the line at right angles to the plane", unit: "deg", noSolve: MANY_ANGLES },
      tau_xy: { q: "stress", meaning: TXY, unit: "MPa" },
    },
    constants: [],
    assumptions: [FLAT, REST, SIGN_STRESS, SIGN_TAU, SIGN_THETA, "With θ + 90° in place of θ, the formula gives the normal stress on the plane at right angles to the first one."],
    from: [
      { id: "tensile-stress", how: "Each normal stress on the faces of a small wedge of material is multiplied by the area of its face to give a force." },
      { id: "average-shear-stress", how: "Each shear stress is multiplied by the area of its face in the same way." },
      { id: "newton-second-law-constant-mass", how: "The wedge is at rest, so these forces add up to zero in the x-direction and in the y-direction. The two equations are solved for the stresses on the sloping face." },
    ],
    derivation: "The balance of forces first gives σₙ = σₓ cos²θ + σᵧ sin²θ + 2τₓᵧ sin θ cos θ. The identities for the double angle turn this into the form shown here.",
    example: {
      title: "Plane of a weld in a pipe", where: "Section 12.2, Example 12.1",
      given: { sigma_x: [128, "MPa"], sigma_y: [80, "MPa"], tau_xy: [-75.45, "MPa"], theta: [-48, "deg"] }, find: "sigma_n", answer: [176.5, "MPa"], sig: 4,
      note: "The angle is negative because it is measured clockwise. The example works with the equal form of the formula that has cos θ and sin θ in place of the double angle.",
    },
    source: { ...S122, eq: "12.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "stress-transformation-shear", name: "Shear stress on a turned plane", aka: ["stress transformation equation for shear stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "tau_nt = -(sigma_x - sigma_y)/2*sin(2*theta) + tau_xy*cos(2*theta)",
    statement: "This formula gives the shear stress along a plane turned by any angle, from the stresses in the x-direction and the y-direction. Even a simple pull in one direction causes shear stress on a sloping plane.",
    symbols: {
      tau_nt: { q: "stress", meaning: "shear stress along the turned plane", unit: "MPa" },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
      theta: { q: "angle", meaning: "angle from the x-axis to the line at right angles to the plane", unit: "deg", noSolve: MANY_ANGLES },
      tau_xy: { q: "stress", meaning: TXY, unit: "MPa" },
    },
    constants: [],
    assumptions: [FLAT, REST, SIGN_STRESS, SIGN_TAU, "The sign of the result follows the same rule, with the turned axes in place of the x-axis and the y-axis.", SIGN_THETA],
    from: [
      { id: "tensile-stress", how: "Each normal stress on the faces of a small wedge of material is multiplied by the area of its face to give a force." },
      { id: "average-shear-stress", how: "Each shear stress is multiplied by the area of its face in the same way." },
      { id: "newton-second-law-constant-mass", how: "The wedge is at rest, so these forces add up to zero in the x-direction and in the y-direction. The two equations are solved for the stresses on the sloping face." },
    ],
    derivation: "The balance of forces first gives τₙₜ = −(σₓ − σᵧ) cos θ sin θ + τₓᵧ (cos²θ − sin²θ). The identities for the double angle turn this into the form shown here.",
    example: {
      title: "Plane of a weld in a pipe", where: "Section 12.2, Example 12.1",
      given: { sigma_x: [128, "MPa"], sigma_y: [80, "MPa"], tau_xy: [-75.45, "MPa"], theta: [-48, "deg"] }, find: "tau_nt", answer: [31.76, "MPa"], sig: 4,
      note: "The angle is negative because it is measured clockwise. The example works with the equal form of the formula that has cos θ and sin θ in place of the double angle.",
    },
    source: { ...S122, eq: "12.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "stress-sum-invariant", name: "Sum of the normal stresses", aka: ["stress invariance"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 1,
    formula: "sigma_x_prime + sigma_y_prime = sigma_x + sigma_y",
    statement: "However you turn the axes, the two normal stresses at a point always add up to the same total. If one of them grows, the other gets smaller by the same amount.",
    symbols: {
      sigma_x_prime: { q: "stress", meaning: "normal stress in the direction of the turned x-axis", unit: "MPa" },
      sigma_y_prime: { q: "stress", meaning: "normal stress in the direction of the turned y-axis", unit: "MPa" },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
    },
    constants: [],
    assumptions: [FLAT, "The turned axes are at right angles to each other, like the first pair.", SIGN_STRESS],
    from: [
      { id: "stress-transformation-normal", how: "The formula is used for the angle θ and for θ + 90°. When the two results are added, the terms with the angle cancel." },
    ],
    derivation: "The source states the rule without printing the addition.",
    source: { ...S122, eq: "12.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "principal-angle", name: "Direction of the principal planes", aka: ["principal angle"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "tan(2*theta_p) = 2*tau_xy/(sigma_x - sigma_y)",
    statement: "This gives the angle at which the normal stress at a point is greatest or smallest. On these planes, called principal planes, there is no shear stress.",
    symbols: {
      theta_p: { q: "angle", meaning: "angle from the x-axis to the line at right angles to a principal plane", unit: "deg", min: -Math.PI / 2, max: Math.PI / 2 },
      tau_xy: { q: "stress", meaning: TXY, unit: "MPa" },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
    },
    constants: [],
    assumptions: [
      FLAT, SIGN_STRESS, SIGN_TAU, SIGN_THETA,
      "There are two principal planes, 90° apart. Add 90° to one angle, or subtract 90° from it, to find the other. By custom, angles from −90° to 90° are given.",
      "The formula does not say which angle belongs to the greater stress. Put the angle into the formula for the normal stress to find out.",
      "The in-plane shear stress is greatest or smallest at 45° from the principal planes.",
    ],
    from: [
      { id: "stress-transformation-normal", how: "At the greatest and the smallest normal stress, the rate of change of σₙ with the angle is zero. This condition is solved for tan 2θ." },
    ],
    example: {
      title: "One of the two principal planes at a point", where: "Section 12.3, Example 12.3",
      given: { sigma_x: [-80, "MPa"], sigma_y: [50, "MPa"], tau_xy: [-25, "MPa"] }, find: "theta_p", answer: [10.52, "deg"], sig: 4,
      note: "This angle belongs to the smaller principal stress, σ₂ = −84.7 MPa. The plane of the greater one, σ₁ = 54.7 MPa, is 90° further round. The example gives its angle as 100.52°.",
    },
    source: { ...S123, eq: "12.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "principal-stresses", name: "Principal stresses", aka: ["greatest and smallest normal stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "sigma_1 = (sigma_x + sigma_y)/2 + sqrt(((sigma_x - sigma_y)/2)^2 + tau_xy^2)",
    calc: {
      formula: "(sigma_1 - (sigma_x + sigma_y)/2)^2 = ((sigma_x - sigma_y)/2)^2 + tau_xy^2",
      note: "The calculator uses the squared form, which has no square root. Solved for the principal stress, it has two answers: the greater one is σ₁ and the smaller one is σ₂.",
    },
    statement: "This is the greatest normal stress at a point, over all directions in the plane. The smallest one has the same formula, with a minus sign in front of the square root.",
    symbols: {
      sigma_1: { q: "stress", meaning: "first principal stress: the greatest normal stress", unit: "MPa" },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
      tau_xy: { q: "stress", meaning: TXY, unit: "MPa" },
    },
    constants: [],
    assumptions: [
      FLAT, SIGN_STRESS,
      "The source prints ± in front of the square root. Plus gives the first principal stress σ₁, the greater one. Minus gives the second principal stress σ₂.",
      "On the planes where the principal stresses act, the shear stress is zero.",
    ],
    from: [
      { id: "stress-transformation-normal", how: "The principal stresses are the greatest and the smallest value that this formula can give as the angle changes." },
      { id: "principal-angle", how: "These values occur at the principal angles, which are put into the formula for the normal stress." },
    ],
    derivation: "The source leaves out the algebra between the principal angles and this formula, and says so.",
    example: {
      title: "First principal stress at a point P of a loaded body", where: "Section 14.4, Example 14.7",
      given: { sigma_x: [0, "MPa"], sigma_y: [36.77, "MPa"], tau_xy: [6.094, "MPa"] }, find: "sigma_1", answer: [37.75, "MPa"], sig: 4,
      note: "In the example the two directions are called y and z. With a minus sign in front of the square root, the example finds σ₂ = −0.984 MPa.",
    },
    source: { ...S123, eq: "12.5" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "eccentric-load-stress", name: "Stress from an off-centre load", aka: ["eccentric loading", "combined axial and bending stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "sigma_L = F_L/A + M_V*d_H/I_V + M_H*d_V/I_H",
    statement: "A load that does not pass through the centre of a column both pushes or pulls it and bends it. The stress along the column at a point is the sum of the stress from the force and the stresses from bending in two directions.",
    symbols: {
      sigma_L: { q: "stress", meaning: "total normal stress at the point, along the length of the member", unit: "MPa" },
      F_L: { q: "force", meaning: "normal force inside the member, along its length (positive when it pulls)", unit: "kN" },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true },
      M_V: { q: "torque", meaning: "bending moment about the vertical axis of the cross-section (positive if it stretches the material at the point, negative if it squeezes it)", unit: "kN*m" },
      d_H: { q: "distance", meaning: "horizontal distance from the vertical axis to the point", min: 0, unit: "mm" },
      I_V: { q: "second-moment-of-area", meaning: "second moment of area about the vertical axis", min: 0, exclusiveMin: true },
      M_H: { q: "torque", meaning: "bending moment about the horizontal axis of the cross-section (positive if it stretches the material at the point, negative if it squeezes it)", unit: "kN*m" },
      d_V: { q: "distance", meaning: "vertical distance from the horizontal axis to the point", min: 0, unit: "mm" },
      I_H: { q: "second-moment-of-area", meaning: "second moment of area about the horizontal axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      SIGN_STRESS,
      "The source prints each term as a size with ± in front, and you choose the sign: plus if the term stretches the material at the point, minus if it squeezes it. Here the sign goes with the force or the moment instead.",
      "The two axes are the axes through the centroid of the cross-section.",
      "There is no pressure inside the member. For a thin pressure vessel, the axial stress from the pressure is one more term.",
      "The flexure formula holds for the bending, with its conditions.",
    ],
    from: [
      { id: "tensile-stress", how: "The first term is the normal force divided by the area of the cross-section." },
      { id: "unsymmetric-bending-stress", how: "The other two terms are the bending stresses about the two axes, written for a vertical and a horizontal axis of any name." },
    ],
    example: {
      title: "Post pulled upwards by an off-centre force of 180 kN", where: "Section 14.2, Example 14.3",
      given: { F_L: [180000, "N"], A: [0.03, "m^2"], M_V: [-7200, "N*m"], d_H: [0.085, "m"], I_V: [1e-4, "m^4"], M_H: [9000, "N*m"], d_V: [0.075, "m"], I_H: [5.625e-5, "m^4"] },
      find: "sigma_L", answer: [11.9, "MPa"], sig: 3,
      note: "The area and the second moments of area are the products (0.2 m)(0.15 m), (1/12)(0.15 m)(0.2 m)³ and (1/12)(0.2 m)(0.15 m)³, which the example prints without working them out. The moment about the vertical axis squeezes point A, so it is negative here. The example puts the minus sign in front of the term.",
    },
    source: { ...S142, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "radius-of-gyration-area", name: "Radius of gyration of an area", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 1,
    formula: "I = A*r^2",
    statement: "The radius of gyration is the distance from an axis at which the whole area could be placed and still have the same second moment of area. It shows how far a cross-section spreads out from the axis.",
    symbols: {
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the axis", min: 0 },
      A: { q: "area", meaning: "area of the cross-section", min: 0, exclusiveMin: true, unit: "mm^2" },
      r: { q: "length", meaning: "radius of gyration of the cross-section about the same axis", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The second moment of area and the radius of gyration belong to the same axis.",
      "For a column, the smallest radius of gyration of the cross-section is used.",
    ],
    from: [
      { id: "second-moment-of-area", how: "The second moment of area is written as the area times the square of a single distance, and that distance is the radius of gyration." },
    ],
    source: { ...S151, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "euler-buckling-load", name: "Euler's buckling load", aka: ["critical load of a column", "Euler's formula for columns"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 3,
    formula: "P_cr = pi^2*E*I/L^2",
    statement: "A long, thin column suddenly bends sideways when the load along it reaches this value. A column twice as long can carry only a quarter of the load.",
    symbols: {
      P_cr: { q: "force", meaning: "critical load: the load along the column at which it buckles", min: 0, unit: "kN" },
      E: { q: "elastic-modulus", meaning: "elastic modulus (Young's modulus) of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "smallest second moment of area of the cross-section", min: 0, exclusiveMin: true },
      L: { q: "length", meaning: "length of the column between its two pinned ends", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [COLUMN, PINNED, WEAK_AXIS, NOT_YIELD],
    from: [
      { id: "beam-deflection-equation", how: "A column that is bent sideways by y has the bending moment −Py. Put into the equation of the bent beam, this gives an equation for the shape of the column." },
    ],
    derivation: "The shape that solves the equation is a sine curve. It is zero at both ends only if √(P/(EI)) L is a whole number times π. The smallest load belongs to the number 1, a single half-wave.",
    source: { ...S151, eq: "15.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "euler-buckling-stress", name: "Euler's buckling stress", aka: ["critical stress of a column"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "sigma_cr = pi^2*E/(L/r)^2",
    statement: "This is the stress in a column at the moment it buckles. It depends only on the stiffness of the material and on how slender the column is.",
    symbols: {
      sigma_cr: { q: "stress", meaning: "critical stress: the compressive stress in the column at which it buckles", min: 0, unit: "MPa" },
      E: { q: "elastic-modulus", meaning: "elastic modulus (Young's modulus) of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      L: { q: "length", meaning: "length of the column between its two pinned ends", min: 0, exclusiveMin: true },
      r: { q: "length", meaning: "smallest radius of gyration of the cross-section", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [
      COLUMN, PINNED, NOT_YIELD,
      "The ratio L/r is called the slenderness ratio. The smallest radius of gyration is used.",
    ],
    from: [
      { id: "euler-buckling-load", how: "The critical load is divided by the area of the cross-section." },
      { id: "tensile-stress", how: "Stress is force divided by area, here for a column that is squeezed." },
      { id: "radius-of-gyration-area", how: "The second moment of area is replaced by Ar², and the area cancels." },
    ],
    source: { ...S151, eq: "15.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "maximum-in-plane-shear-stress", name: "Greatest in-plane shear stress", aka: ["maximum in-plane shear stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "tau_max = sqrt(((sigma_x - sigma_y)/2)^2 + tau_xy^2)",
    statement: "This is the greatest shear stress at a point, over all directions in the plane of the stresses. It occurs on planes at 45° to the principal planes.",
    symbols: {
      tau_max: { q: "stress", meaning: "size of the greatest shear stress in the plane", unit: "MPa", min: 0 },
      sigma_x: { q: "stress", meaning: SX, unit: "MPa" },
      sigma_y: { q: "stress", meaning: SY, unit: "MPa" },
      tau_xy: { q: "stress", meaning: TXY, unit: "MPa" },
    },
    constants: [],
    assumptions: [
      FLAT, SIGN_STRESS,
      "The source prints ± in front of the square root: the smallest shear stress has the same size and the opposite sign.",
      "Only turns within the plane of the stresses are considered. A greater shear stress can occur on a plane that is tilted out of it.",
      "On these planes the normal stress is the average of the stresses in the x-direction and the y-direction.",
      "The source writes the left side as τ with the subscript x′y′.",
    ],
    from: [
      { id: "stress-transformation-shear", how: "The rate of change of the shear stress with the angle is set to zero, which gives the angles of the greatest and the smallest shear stress. These are put back into the formula." },
    ],
    derivation: "The source leaves out the algebra between the angles and this formula, and says so.",
    example: {
      title: "Greatest shear stress at a point P of a loaded body", where: "Section 14.4, Example 14.7",
      given: { sigma_x: [0, "MPa"], sigma_y: [36.77, "MPa"], tau_xy: [6.094, "MPa"] }, find: "tau_max", answer: [19.37, "MPa"], sig: 4,
      note: "In the example the two directions are called y and z.",
    },
    checks: { reread: REREAD_3 },
    source: { ...S123, eq: "12.5" },
  },
  {
    id: "absolute-maximum-shear-stress", name: "Absolute maximum shear stress", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 2,
    formula: "tau_abs = abs((sigma_max - sigma_min)/2)",
    statement: "This is the greatest shear stress at a point over all directions, also those tilted out of the plane of the stresses. It is half the difference between the greatest and the smallest of the three principal stresses.",
    symbols: {
      tau_abs: { q: "stress", meaning: "greatest shear stress over all directions", unit: "MPa", min: 0 },
      sigma_max: { q: "stress", meaning: "greatest of the three principal stresses, with its sign", unit: "MPa" },
      sigma_min: { q: "stress", meaning: "smallest of the three principal stresses, with its sign", unit: "MPa" },
    },
    constants: [],
    assumptions: [
      "The stresses act in one plane only, so the third principal stress, at right angles to that plane, is zero. It counts as one of the three.",
      SIGN_STRESS,
      "If both principal stresses in the plane are positive, the smallest of the three is zero. If both are negative, the greatest is zero.",
      "If they have opposite signs, they are themselves the greatest and the smallest, and the result is the same as the greatest in-plane shear stress.",
      "The greatest stress is never below the smallest one. If you solve for one of them and get two answers, only the one that respects this fits.",
    ],
    from: [
      { id: "principal-stresses", how: "The two principal stresses in the plane and the third one, which is zero, are compared to find the greatest and the smallest." },
      { id: "maximum-in-plane-shear-stress", how: "The same relation is used in each of the three planes between two principal directions, and the greatest result is kept." },
    ],
    derivation: "The source finds the result from Mohr's circles, a drawing in which the radius of each circle is the greatest shear stress for one plane.",
    checks: { reread: REREAD_3 },
    source: { ...S125, eq: "12.6" },
  },
  {
    id: "hoop-stress-cylinder", name: "Hoop stress in a cylindrical vessel", aka: ["circumferential stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 1,
    formula: "sigma_H = P*r_i/t",
    statement: "The pressure inside a cylinder stretches its wall around the circumference, like a hoop. This stress is twice as large as the stress along the cylinder.",
    symbols: {
      sigma_H: { q: "stress", meaning: "hoop stress: the stress in the wall around the circumference", min: 0, unit: "MPa" },
      P: { q: "pressure", meaning: PRESSURE, min: 0, unit: "MPa" },
      r_i: { q: "length", meaning: RI, min: 0, exclusiveMin: true },
      t: { q: "length", meaning: WALL, min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [THIN, EVEN_WALL, GAUGE],
    from: [
      { id: "pressure", how: "On a cut along the length L of the cylinder, the fluid pushes on an area 2rᵢL with a force equal to pressure times area." },
      { id: "tensile-stress", how: "The two cut walls, with a total area 2tL, hold this force with the stress σ_H. Setting the two forces equal lets L cancel." },
    ],
    example: {
      title: "Welded vessel with a pressure of 5 MPa", where: "Section 13.1, Example 13.2",
      given: { P: [5, "MPa"], r_i: [0.71, "m"], t: [0.04, "m"] }, find: "sigma_H", answer: [88.8, "MPa"], sig: 3,
    },
    checks: { reread: REREAD_3 },
    source: { ...S131, eq: "13.2" },
  },
  {
    id: "wall-stress-sphere", name: "Stress in the wall of a spherical vessel", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 1,
    formula: "sigma_A = P*r_i/(2*t)",
    statement: "The pressure inside a sphere stretches its wall equally in all directions along the wall. The stress is only half the hoop stress in a cylinder with the same radius, wall and pressure.",
    symbols: {
      sigma_A: { q: "stress", meaning: "stress in the wall, the same in every direction along the wall", min: 0, unit: "MPa" },
      P: { q: "pressure", meaning: PRESSURE, min: 0, unit: "MPa" },
      r_i: { q: "length", meaning: RI, min: 0, exclusiveMin: true },
      t: { q: "length", meaning: WALL, min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [THIN, EVEN_WALL, GAUGE],
    from: [
      { id: "pressure", how: "On a cut through the centre of the sphere, the fluid pushes on a circle of area πrᵢ² with a force equal to pressure times area." },
      { id: "tensile-stress", how: "The cut wall, a ring with the area 2πrᵢt, holds this force with the stress σ_A. Setting the two forces equal gives the formula." },
    ],
    example: {
      title: "Greatest pressure for a steel sphere", where: "Section 13.2, Example 13.3",
      given: { sigma_A: [100, "MPa"], t: [0.025, "m"], r_i: [1.975, "m"] }, find: "P", answer: [2.53, "MPa"], sig: 3,
      note: "The stress is the allowed stress: the yield strength of 250 MPa divided by a safety factor of 2.5.",
    },
    checks: { reread: REREAD_3 },
    source: { ...S132, eq: "13.3" },
  },
  {
    id: "buckling-load-effective-length", name: "Buckling load for other end supports", aka: ["Euler's formula with the effective length"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 3,
    formula: "P_cr = pi^2*E*I/(K*L)^2",
    statement: "How the ends of a column are held changes the load at which it buckles. The factor K takes this into account by replacing the real length with an effective length.",
    symbols: {
      P_cr: { q: "force", meaning: "critical load: the load along the column at which it buckles", min: 0, unit: "kN" },
      E: { q: "elastic-modulus", meaning: "elastic modulus (Young's modulus) of the material", min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "smallest second moment of area of the cross-section", min: 0, exclusiveMin: true },
      K: { q: "effective-length-factor", meaning: "effective length factor, which depends on how the two ends are held", min: 0, exclusiveMin: true },
      L: { q: "length", meaning: "real length of the column", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      COLUMN, WEAK_AXIS, NOT_YIELD,
      "The effective length KL is the distance between the points of the bent column where the bending moment is zero.",
      "K is 1 for two pinned ends, 0.5 for two fixed ends, 0.7 for one fixed and one pinned end, and 2 for one fixed and one free end.",
    ],
    from: [
      { id: "euler-buckling-load", how: "The length in the formula for pinned ends is replaced by the effective length KL." },
      { id: "beam-deflection-equation", how: "For a column with one fixed and one free end, the source solves the equation of the bent beam again. The result has 2L in place of L." },
    ],
    derivation: "The source derives the case with one fixed and one free end, and says that the other cases follow in a similar way.",
    simplifications: [
      {
        title: "Both ends pinned", text: "With pins at both ends the effective length is the real length, so K = 1 and the formula becomes Euler's formula.",
        set: { K: [1, ""] }, result: "P_cr = pi^2*E*I/L^2", ref: "vt-strength", where: "Section 15.2, Figure 15.9",
      },
    ],
    checks: { reread: REREAD_3 },
    source: { ...S152, eq: "15.3" },
  },
  {
    id: "axial-stress-cylinder", name: "Axial stress in a cylindrical vessel", aka: ["longitudinal stress in a pressure vessel"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "vessels-columns", level: 1,
    formula: "sigma_A = P*r_i/(2*t)",
    statement: "The pressure on the ends of a closed cylinder stretches its wall along its length. This stress is half as large as the hoop stress around the cylinder.",
    symbols: {
      sigma_A: { q: "stress", meaning: "axial stress: the stress in the wall along the length of the cylinder", min: 0, unit: "MPa" },
      P: { q: "pressure", meaning: PRESSURE, min: 0, unit: "MPa" },
      r_i: { q: "length", meaning: RI, min: 0, exclusiveMin: true },
      t: { q: "length", meaning: WALL, min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [THIN, EVEN_WALL, GAUGE, "The cylinder has closed ends, so the pressure pushes on them along its length."],
    from: [
      { id: "pressure", how: "On a cut straight across the cylinder, the fluid pushes on a circle of area πrᵢ² with a force equal to pressure times area." },
      { id: "tensile-stress", how: "The cut wall, a ring with the area 2πrᵢt, holds this force with the stress σ_A. Setting the two forces equal gives the formula." },
    ],
    example: {
      title: "Welded vessel with a pressure of 5 MPa", where: "Section 13.1, Example 13.2",
      given: { P: [5, "MPa"], r_i: [0.71, "m"], t: [0.04, "m"] }, find: "sigma_A", answer: [44.4, "MPa"], sig: 3,
    },
    checks: { reread: REREAD_3 },
    source: { ...S131, eq: "13.1" },
  },
];
