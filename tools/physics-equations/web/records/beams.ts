// Engineering: beams in bending. Typed from the source in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://engineeringmechanicsoer.github.io/StrengthBook/";
const S72 = { ref: "vt-strength", section: "7.2 Relationship Between Load, Shear, and Moment", url: BOOK + "Chapter%207.html" };
const S81 = { ref: "vt-strength", section: "8.1 Centroid", url: BOOK + "Chapter%208.html" };
const S82 = { ref: "vt-strength", section: "8.2 Second Moment of Area", url: BOOK + "Chapter%208.html" };
const S91 = { ref: "vt-strength", section: "9.1 Bending Stress", url: BOOK + "Chapter%209.html" };
const S92 = { ref: "vt-strength", section: "9.2 Beam Design for Bending", url: BOOK + "Chapter%209.html" };
const S93 = { ref: "vt-strength", section: "9.3 Unsymmetric Bending—Moment Arbitrarily Applied", url: BOOK + "Chapter%209.html" };
const S101 = { ref: "vt-strength", section: "10.1 First Moment of Area", url: BOOK + "Chapter%2010.html" };
const S102 = { ref: "vt-strength", section: "10.2 Shear Stress", url: BOOK + "Chapter%2010.html" };
const S103 = { ref: "vt-strength", section: "10.3 Shear Flow", url: BOOK + "Chapter%2010.html" };
const S111 = { ref: "vt-strength", section: "11.1 Integration of the Moment Equation", url: BOOK + "Chapter%2011.html" };
const APP_B1 = { ref: "vt-strength", section: "Appendix B Slope and Deflection Tables, B.1 Simply Supported Beams", url: BOOK + "Appendix%20B.html" };
const APP_B2 = { ref: "vt-strength", section: "Appendix B Slope and Deflection Tables, B.2 Cantilever Beams", url: BOOK + "Appendix%20B.html" };
const APP_E = { ref: "vt-strength", section: "Appendix E Centroids and Second Moment of Area for Common Shapes, E.2 Second Moment of Area for Common Shapes", url: BOOK + "Appendix%20E.html" };

const SIGN_V = "The shear force counts as positive when it tends to turn a short piece of the beam clockwise.";
const SIGN_M = "The bending moment counts as positive when it bends the beam so that it opens upwards, with the top squeezed and the bottom stretched.";
const SIGN_STRESS = "Tensile stress counts as positive and compressive stress as negative.";
const SIGN_Y = "The distance y counts as positive above the neutral axis and negative below it.";
const PLANE = "Every flat cross-section stays flat, stays at right angles to the length of the beam, and keeps its shape while the beam bends.";
const STRAIGHT = "The beam is straight and made of one uniform material, and its cross-section has an axis of symmetry. The moment acts about an axis at right angles to that axis of symmetry.";
const ELASTIC = "The material is linearly elastic: stress is proportional to strain.";
const REST = "The beam is at rest, so the forces and the moments on every piece of it balance.";
const UNIFORM = "The elastic modulus E and the second moment of area I are the same along the whole beam.";
const SMALL = "The deflection is small, so the slope of the bent beam is small everywhere.";
const SIGN_DEFLECTION = "An upward deflection counts as positive. The load pushes downwards, so the result is negative.";
const TABLE_ROUTE = "The source lists the result in a table. It says that the formulas in the table come from integrating the equation of the bent beam, but it does not print the steps for this one.";
const CANTILEVER = "One end of the beam is fixed, so that it can neither move nor turn, and the other end is free.";
const SIMPLE = "The beam rests on a support at each end that stops it from moving up or down but lets it turn.";
const E_MEANING = "elastic modulus (Young's modulus) of the material";
const NEUTRAL_AXIS = "The neutral axis is the line across the section where the stress is zero. It passes through the centroid.";

export const BEAMS: Entry[] = [
  {
    id: "load-shear-relation", name: "Load and shear force in a beam", aka: ["slope of the shear force diagram"], kind: "derived", form: "statement",
    subject: "engineering", topic: "beams", level: 2,
    formula: "deriv(V, x) = w",
    statement: "Along a beam, the shear force changes at a rate equal to the load on each metre at that place. Where there is no load, the shear force stays the same.",
    symbols: {
      V: { q: "force", meaning: "shear force inside the beam, as a function of position", unit: "kN" },
      x: { q: "position", meaning: "position along the beam" },
      w: { q: "distributed-load", meaning: "distributed load at that position: the force on each metre, with its sign", unit: "kN/m" },
    },
    constants: [],
    assumptions: [
      REST,
      "The load is spread along the beam. At a concentrated load the shear force jumps, so the relation holds only between such loads.",
      SIGN_V,
      "With this sign for the shear force, a load that pushes downwards counts as negative.",
    ],
    from: [
      { id: "newton-second-law-constant-mass", how: "A short piece of the beam is at rest, so the load on it and the shear forces on its two cut faces add up to zero." },
    ],
    derivation: "The load on a short piece of length Δx is w Δx, and the balance of forces makes this the change in the shear force. Dividing by Δx and letting Δx shrink towards zero gives the rate of change. The drawing in section 7.2 shows the load pointing downwards. Section 11.2 states the sign that makes the printed relation hold: loads that act downwards are negative.",
    source: { ...S72, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "shear-moment-relation", name: "Shear force and bending moment in a beam", aka: ["slope of the bending moment diagram"], kind: "derived", form: "statement",
    subject: "engineering", topic: "beams", level: 2,
    formula: "deriv(M, x) = V",
    statement: "Along a beam, the bending moment changes at a rate equal to the shear force at that place. Where the shear force passes through zero, the bending moment has a highest or lowest value.",
    symbols: {
      M: { q: "torque", meaning: "bending moment inside the beam, as a function of position", unit: "kN*m" },
      x: { q: "position", meaning: "position along the beam" },
      V: { q: "force", meaning: "shear force inside the beam at that position", unit: "kN" },
    },
    constants: [],
    assumptions: [
      REST,
      "The relation does not hold at a point where a concentrated force or a concentrated moment acts.",
      SIGN_V,
      SIGN_M,
    ],
    from: [
      { id: "newton-second-law-rotation", how: "A short piece of the beam does not turn, so the moments on it add up to zero." },
      { id: "torque", how: "The shear force and the load on the short piece each have a moment about its cut face: force times distance." },
    ],
    derivation: "Here w is the size of the downward load, as in the source's drawing. For a short piece of length Δx the balance gives ΔM = V Δx − ½ w Δx². After dividing by Δx, the term with the load vanishes as Δx shrinks towards zero.",
    source: { ...S72, eq: "7.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "centroid-composite-area", name: "Centroid of an area made of simple parts", aka: ["centroid of a composite section"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "mean(Y) = (mean(y_1)*A_1 + mean(y_2)*A_2 + mean(y_3)*A_3)/(A_1 + A_2 + A_3)",
    calc: { formula: "Y = (y_1*A_1 + y_2*A_2 + y_3*A_3)/(A_1 + A_2 + A_3)", note: "The calculator leaves out the bars, which only mark that the distances go to centroids." },
    statement: "The centroid is the geometric centre of an area. Its height is an average of the heights of the centres of the parts, in which a part with a larger area counts for more.",
    symbols: {
      Y: { q: "position", meaning: "height of the centroid of the whole area above the chosen base line", unit: "mm" },
      y_1: { q: "position", meaning: "height of the centroid of the first part above the same line", unit: "mm" },
      A_1: { q: "area", meaning: "area of the first part (negative for a hole)", unit: "mm^2" },
      y_2: { q: "position", meaning: "height of the centroid of the second part above the same line", unit: "mm" },
      A_2: { q: "area", meaning: "area of the second part (negative for a hole)", unit: "mm^2" },
      y_3: { q: "position", meaning: "height of the centroid of the third part above the same line", unit: "mm" },
      A_3: { q: "area", meaning: "area of the third part (zero if there are only two parts, negative for a hole)", unit: "mm^2" },
    },
    constants: [],
    assumptions: [
      "The formula is written for three parts. For more parts, each further part adds its own term, distance times area, to the top and its area to the bottom.",
      "All distances are measured from the same line. Any line will do.",
      "The distance of the centroid in the x-direction follows in the same way, with x in place of y.",
      "If the shape has a line of symmetry, the centroid lies on that line.",
      "The centroid is also the centre of gravity only when the density is the same everywhere.",
    ],
    from: [],
    example: {
      title: "Centroid of an I-shaped section made of three rectangles", where: "Section 8.1, Example 8.2",
      given: { y_1: [20, "mm"], A_1: [4000, "mm^2"], y_2: [110, "mm"], A_2: [2800, "mm^2"], y_3: [200, "mm"], A_3: [7200, "mm^2"] },
      find: "Y", answer: [130.6, "mm"], sig: 4,
    },
    source: { ...S81, eq: "8.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "second-moment-of-area", name: "Second moment of area", aka: ["area moment of inertia", "moment of inertia of an area"], kind: "definition", form: "statement",
    subject: "engineering", topic: "beams", level: 2,
    formula: "I_x = integral(y^2, A)",
    statement: "The second moment of area adds up every small bit of an area, multiplied by the square of its distance from an axis. Area far from the axis therefore counts much more than area close to it.",
    symbols: {
      I_x: { q: "second-moment-of-area", meaning: "second moment of area about the x-axis" },
      y: { q: "distance", meaning: "distance of a small bit of the area from the x-axis" },
      A: { q: "area", meaning: "area, over which the sum is taken" },
    },
    constants: [],
    assumptions: [
      "The sum covers the whole area.",
      "The second moment of area about the y-axis follows in the same way, with the distance x from that axis in place of y.",
      "With the distance r from the point where the two axes cross, the same sum gives the polar second moment of area, J.",
    ],
    from: [],
    solved: [
      { entry: "second-moment-rectangle", when: "A rectangle, about the axis through its centroid" },
      { entry: "second-moment-circle", when: "A circle, about an axis through its centre" },
    ],
    source: { ...S82, eq: "8.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "second-moment-rectangle", name: "Second moment of area of a rectangle", aka: ["moment of inertia of a rectangular section"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "mean(I_x_prime) = b*h^3/12",
    calc: { formula: "I_x_prime = b*h^3/12", note: "The calculator leaves out the bar, which only marks that the axis passes through the centroid." },
    statement: "This is the second moment of area of a rectangle about the axis through its middle. The height is cubed, so a beam twice as deep has eight times the value.",
    symbols: {
      I_x_prime: { q: "second-moment-of-area", meaning: "second moment of area about the axis through the centroid, parallel to the side b", min: 0 },
      b: { q: "length", meaning: "width of the rectangle, measured along the axis", min: 0, unit: "mm" },
      h: { q: "length", meaning: "height of the rectangle, measured at right angles to the axis", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The axis passes through the centroid of the rectangle and is parallel to the side b.",
      "About the other axis through the centroid, b and h change places. About the edge of length b the value is bh³/3.",
    ],
    from: [
      { id: "second-moment-of-area", how: "This is the value of that sum for a rectangle, with the axis through its centroid." },
    ],
    derivation: "The source lists the result in its table of common shapes, without the steps.",
    example: {
      title: "Cross-section of a timber beam", where: "Section 9.1, Example 9.1",
      given: { b: [0.080, "m"], h: [0.3, "m"] }, find: "I_x_prime", answer: [1.8e-4, "m^4"], sig: 2,
    },
    source: { ...APP_E, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "second-moment-circle", name: "Second moment of area of a circle", aka: ["moment of inertia of a circular section"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "mean(I_x_prime) = pi*r^4/4",
    calc: { formula: "I_x_prime = pi*r^4/4", note: "The calculator leaves out the bar, which only marks that the axis passes through the centroid." },
    statement: "This is the second moment of area of a full circle about a line through its centre. A round bar twice as thick has sixteen times the value.",
    symbols: {
      I_x_prime: { q: "second-moment-of-area", meaning: "second moment of area about an axis through the centre, in the plane of the circle", min: 0 },
      r: { q: "length", meaning: "radius of the circle", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The circle is solid, and the axis passes through its centre and lies in its plane.",
      "The table gives the same value for the x-direction and the y-direction.",
    ],
    from: [
      { id: "second-moment-of-area", how: "This is the value of that sum for a circle, with the axis through its centre." },
    ],
    derivation: "The source lists the result in its table of common shapes, without the steps.",
    example: {
      title: "Cross-section of a round beam", where: "Section 10.2, Example 10.3",
      given: { r: [0.02, "m"] }, find: "I_x_prime", answer: [1.257e-7, "m^4"], sig: 4,
    },
    source: { ...APP_E, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "parallel-axis-theorem-area", name: "Parallel axis theorem for areas", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "I_x = mean(I_x_prime) + A*d_y^2",
    calc: { formula: "I_x = I_x_prime + A*d_y^2", note: "The calculator leaves out the bar, which only marks that the axis passes through the centroid." },
    statement: "The second moment of area about any axis is the value about the parallel axis through the centroid, plus the area times the square of the distance between the two axes.",
    symbols: {
      I_x: { q: "second-moment-of-area", meaning: "second moment of area about the chosen axis", min: 0, unit: "mm^4" },
      I_x_prime: { q: "second-moment-of-area", meaning: "second moment of area about the parallel axis through the centroid of the area", min: 0, unit: "mm^4" },
      A: { q: "area", meaning: "area of the shape", min: 0, unit: "mm^2" },
      d_y: { q: "distance", meaning: "distance between the two axes", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The two axes are parallel, and one of them passes through the centroid of the area.",
      "For a shape made of several parts, use the formula for each part and add the results. All of them must be about the same axis.",
      "The same formula holds in the y-direction, with the distance d_x between the axes.",
    ],
    from: [
      { id: "second-moment-of-area", how: "Each distance from the chosen axis is written as the distance from the axis through the centroid plus the distance between the axes, and the square is multiplied out." },
      { id: "first-moment-of-area", how: "The middle term contains the first moment of area about an axis through the centroid, which is zero." },
    ],
    example: {
      title: "Bottom rectangle of an I-shaped section", where: "Section 8.2, Example 8.5 (shape 1 in the first table)",
      given: { I_x_prime: [533333, "mm^4"], A: [4000, "mm^2"], d_y: [110.57, "mm"] }, find: "I_x", answer: [49436233, "mm^4"], sig: 8,
    },
    source: { ...S82, eq: "8.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "maximum-bending-stress", name: "Greatest bending stress in a beam", aka: ["flexure formula"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "sigma_max = M*c/I",
    statement: "In a bent beam the stress is greatest at the top or bottom, at the place that is farthest from the neutral axis. A larger second moment of area makes it smaller.",
    symbols: {
      sigma_max: { q: "stress", meaning: "size of the greatest bending stress in the cross-section", min: 0, unit: "MPa" },
      M: { q: "torque", meaning: "size of the bending moment in the cross-section, about the neutral axis", min: 0, unit: "kN*m" },
      c: { q: "distance", meaning: "distance from the neutral axis to the point of the section that is farthest from it", min: 0, exclusiveMin: true, unit: "mm" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the whole cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      STRAIGHT, PLANE, ELASTIC, NEUTRAL_AXIS,
      "The formula gives the size of the stress. Say as well whether it stretches or squeezes the material.",
    ],
    from: [
      { id: "tensile-strain", how: "The strain is the change in length of a line along the beam divided by its original length. It turns out to grow in proportion to the distance from the neutral axis." },
      { id: "hookes-law-stress-strain", how: "Because stress is proportional to strain, the stress grows with the distance from the neutral axis in the same way." },
      { id: "first-moment-of-area", how: "The stresses add up to no net force along the beam, so the first moment of area about the neutral axis is zero. The neutral axis therefore passes through the centroid." },
      { id: "second-moment-of-area", how: "Adding up the moments of the stresses about the neutral axis leaves the sum of y² dA, which is the second moment of area." },
    ],
    source: { ...S91, eq: "9.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "bending-stress", name: "Bending stress at a point of a beam", aka: ["flexure formula"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "sigma = -M*y/I",
    statement: "The stress in a bent beam grows in proportion to the distance from the neutral axis. It is zero on that axis, and it stretches the material on one side and squeezes it on the other.",
    symbols: {
      sigma: { q: "stress", meaning: "bending stress at the point, positive when it stretches the material", unit: "MPa" },
      M: { q: "torque", meaning: "bending moment in the cross-section, about the neutral axis", unit: "kN*m" },
      y: { q: "position", meaning: "height of the point above the neutral axis (negative below it)", unit: "mm" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the whole cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [STRAIGHT, PLANE, ELASTIC, NEUTRAL_AXIS, SIGN_M, SIGN_Y, SIGN_STRESS],
    from: [
      { id: "maximum-bending-stress", how: "The stress at a point is the greatest stress times −y/c, because it grows in proportion to the distance from the neutral axis. The distance c then cancels." },
    ],
    example: {
      title: "Stress at the top of a timber beam", where: "Section 9.1, Example 9.1",
      given: { M: [30, "kN*m"], y: [0.15, "m"], I: [1.8e-4, "m^4"] }, find: "sigma", answer: [-25, "MPa"], sig: 2,
      note: "The minus sign means compression. The top of this beam is squeezed.",
    },
    source: { ...S91, eq: "9.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "section-modulus", name: "Section modulus", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "S = I/c",
    statement: "The section modulus joins the two properties of a cross-section that decide the greatest bending stress: its second moment of area and the distance to its outermost point.",
    symbols: {
      S: { q: "section-modulus", meaning: "section modulus of the cross-section", min: 0, exclusiveMin: true, unit: "mm^3" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis", min: 0, exclusiveMin: true, unit: "mm^4" },
      c: { q: "distance", meaning: "distance from the neutral axis to the point of the section that is farthest from it", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: ["Both properties belong to the same axis of bending."],
    from: [
      { id: "second-moment-of-area", how: "The top of the ratio is the second moment of area about the neutral axis." },
    ],
    source: { ...S92, eq: "9.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "first-moment-of-area", name: "First moment of area", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "Q = y_1*A_1 + y_2*A_2",
    statement: "The first moment of area is each part of an area multiplied by the distance from the neutral axis to the centre of that part, all added up. It is needed to find the shear stress inside a beam.",
    symbols: {
      Q: { q: "first-moment-of-area", meaning: "first moment of area of the part of the section on one side of the point of interest", min: 0, unit: "mm^3" },
      y_1: { q: "distance", meaning: "distance from the neutral axis to the centroid of the first part", min: 0, unit: "mm" },
      A_1: { q: "area", meaning: "area of the first part", min: 0, unit: "mm^2" },
      y_2: { q: "distance", meaning: "distance from the neutral axis to the centroid of the second part", min: 0, unit: "mm" },
      A_2: { q: "area", meaning: "area of the second part (zero if there is only one)", min: 0, unit: "mm^2" },
    },
    constants: [],
    assumptions: [
      "The formula is written for two parts. For more parts, each further part adds its own term, distance times area.",
      "Draw a line across the section through the point of interest, at right angles to the shear force. The parts are those on one side of this line: either side gives the same size.",
      "The distances are measured from the centroid of the whole cross-section, where the neutral axis lies.",
      "The value is greatest when the line lies on the neutral axis.",
    ],
    from: [
      { id: "centroid-composite-area", how: "It is the top of the fraction in the formula for the centroid, with distances measured from the neutral axis." },
    ],
    derivation: "For a shape without simple parts, the sum becomes the integral of y over the area.",
    source: { ...S101, eq: "10.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "unsymmetric-bending-stress", name: "Bending stress for a moment at an angle", aka: ["unsymmetric bending"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "sigma = -M_z*y/I_z + M_y*z/I_y",
    statement: "When a beam bends about both of its main axes at once, the stress at a point is the sum of the two bending stresses.",
    symbols: {
      sigma: { q: "stress", meaning: "bending stress at the point, positive when it stretches the material", unit: "MPa" },
      M_z: { q: "torque", meaning: "part of the bending moment about the z-axis", unit: "kN*m" },
      y: { q: "position", meaning: "distance of the point from the centroid in the y-direction, with its sign", unit: "mm" },
      I_z: { q: "second-moment-of-area", meaning: "second moment of area about the z-axis through the centroid", min: 0, exclusiveMin: true },
      M_y: { q: "torque", meaning: "part of the bending moment about the y-axis", unit: "kN*m" },
      z: { q: "position", meaning: "distance of the point from the centroid in the z-direction, with its sign", unit: "mm" },
      I_y: { q: "second-moment-of-area", meaning: "second moment of area about the y-axis through the centroid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The y-axis and the z-axis are the principal axes of the cross-section, and they cross at its centroid. The z-axis is the one with the greatest second moment of area.",
      "A positive moment about the z-axis squeezes the side where y is positive. A positive moment about the y-axis stretches the side where z is positive.",
      "A moment M at an angle θ from the z-axis, measured towards the y-axis, has the parts M cos θ about the z-axis and M sin θ about the y-axis.",
      SIGN_STRESS,
      "The flexure formula holds for each part of the moment, with its conditions.",
    ],
    from: [
      { id: "bending-stress", how: "The formula is used once for each part of the moment, about its own axis, and the two stresses are added." },
    ],
    source: { ...S93, eq: "9.5" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "beam-shear-stress", name: "Shear stress in a beam", aka: ["transverse shear stress"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "tau = V*Q/(I*t)",
    statement: "The shear force in a beam is not spread evenly over the cross-section. This formula gives the shear stress at a chosen height: it is zero at the top and bottom, and for a section of even width it is greatest at the neutral axis.",
    symbols: {
      tau: { q: "stress", meaning: "shear stress at the chosen height of the cross-section", min: 0, unit: "MPa" },
      V: { q: "force", meaning: "size of the shear force in the cross-section", min: 0, unit: "kN" },
      Q: { q: "first-moment-of-area", meaning: "first moment of area of the part of the section above (or below) that height", min: 0 },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the whole cross-section about the neutral axis", min: 0, exclusiveMin: true },
      t: { q: "length", meaning: "thickness (width) of the section at that height", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [],
    assumptions: [
      "The bending stress follows the flexure formula, with its conditions.",
      "The shear force is spread evenly over the thickness t at the chosen height.",
      "The formula is used here with sizes only: all values are taken as positive.",
      "If the section is thicker at the neutral axis than elsewhere, the greatest shear stress may lie away from that axis, where the thickness becomes smaller.",
    ],
    from: [
      { id: "bending-stress", how: "The bending moment differs a little between the two ends of a short piece of the beam. The bending stresses on the part above the chosen height therefore do not balance." },
      { id: "first-moment-of-area", how: "Adding up the difference in bending stress over that part of the section leaves the sum of y dA, which is Q." },
      { id: "average-shear-stress", how: "The force that restores the balance acts on a horizontal surface of length Δx and width t. Force divided by area gives the shear stress." },
      { id: "shear-moment-relation", how: "The change in bending moment for each metre of length is replaced by the shear force V." },
    ],
    example: {
      title: "Greatest shear stress in a round beam", where: "Section 10.2, Example 10.3",
      given: { V: [120000, "N"], Q: [5.33e-6, "m^3"], I: [1.257e-7, "m^4"], t: [0.04, "m"] }, find: "tau", answer: [127, "MPa"], sig: 3,
    },
    source: { ...S102, eq: "10.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "shear-flow", name: "Shear flow in a built-up beam", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "q = V*Q/I",
    statement: "Shear flow is the force along the beam that a seam between two parts must carry, for each metre of its length. It is used to work out how close together nails or bolts must be.",
    symbols: {
      q: { q: "shear-flow", meaning: "shear flow at the seam", min: 0 },
      V: { q: "force", meaning: "size of the shear force in the cross-section", min: 0 },
      Q: { q: "first-moment-of-area", meaning: "first moment of area of the part that the seam joins to the rest", min: 0 },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the whole cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The bending stress follows the flexure formula, with its conditions.",
      "The formula is used here with sizes only: all values are taken as positive.",
    ],
    from: [
      { id: "bending-stress", how: "The bending stresses on the two ends of a short piece of the beam differ a little, and the seam must carry the difference." },
      { id: "first-moment-of-area", how: "Adding up that difference over the joined part leaves the sum of y dA, which is Q." },
      { id: "shear-moment-relation", how: "The force is divided by the length Δx, and the change in bending moment for each metre is replaced by the shear force V." },
    ],
    derivation: "The source goes on to the spacing of the fasteners. The shear flow also equals the force that one nail can resist, times the number of rows of nails, divided by the distance between nails along the beam.",
    example: {
      title: "Seam of a beam nailed together from three boards", where: "Section 10.3, Example 10.5",
      given: { V: [4500, "N"], Q: [1092e-6, "m^3"], I: [322.3e-6, "m^4"] }, find: "q", answer: [15247, "N/m"], sig: 5,
    },
    source: { ...S103, eq: "10.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "beam-curvature", name: "Bending moment and curvature of a beam", aka: ["moment-curvature relation"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "1/rho = M/(E*I)",
    statement: "A bent beam forms part of a circle at each point. The larger the bending moment, the smaller that circle. A stiffer material or a larger second moment of area keeps the beam straighter.",
    symbols: {
      rho: { q: "radius-of-curvature", meaning: "radius of the circle that the bent beam follows at this point, measured to the neutral surface (the layer that keeps its length)" },
      M: { q: "torque", meaning: "bending moment at this point of the beam", unit: "kN*m" },
      E: { q: "elastic-modulus", meaning: E_MEANING, min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      STRAIGHT.replace("The beam is straight", "Before it is loaded, the beam is straight"),
      PLANE, ELASTIC,
      SIGN_M + " A negative moment gives a negative radius: the beam then curves the other way.",
    ],
    from: [
      { id: "bending-stress", how: "The bending stress at a distance y from the neutral axis is written as −My/I." },
      { id: "hookes-law-stress-strain", how: "The same stress is also the elastic modulus times the bending strain, −y/ρ. Setting the two equal lets y cancel." },
    ],
    derivation: "The bending strain −y/ρ comes from section 9.1: a line at a height y above the neutral surface lies on a circle of radius ρ − y instead of ρ.",
    source: { ...S111, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "beam-deflection-equation", name: "Equation of the bent beam", aka: ["moment equation for beam deflection"], kind: "derived", form: "statement",
    subject: "engineering", topic: "beams", level: 2,
    formula: "M = E*I*deriv2(y, x)",
    statement: "The bending moment at each point fixes how sharply the beam curves there. Integrating the equation twice gives the slope of the beam and then its deflection.",
    symbols: {
      M: { q: "torque", meaning: "bending moment, as a function of position", unit: "kN*m" },
      E: { q: "elastic-modulus", meaning: E_MEANING, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis" },
      y: { q: "position", meaning: "deflection of the beam, as a function of position", unit: "mm" },
      x: { q: "position", meaning: "position along the beam" },
    },
    constants: [],
    assumptions: [
      SMALL + " Its square can then be left out next to 1.",
      ELASTIC,
      UNIFORM + " If they change, each stretch of the beam needs its own equation.",
      SIGN_M,
      "Each integration adds a constant. The supports fix these constants: the deflection is zero at every support, and the slope is also zero at a fixed end.",
    ],
    from: [
      { id: "beam-curvature", how: "For a small slope, the curvature 1/ρ is very nearly the second derivative of the deflection, and this replaces it in that formula." },
    ],
    solved: [
      { entry: "cantilever-deflection-end-load", when: "Beam fixed at one end, with a load at the free end" },
      { entry: "beam-deflection-centre-load", when: "Beam on two supports, with a load in the middle" },
      { entry: "beam-deflection-uniform-load", when: "Beam on two supports, with an even load along its whole length" },
    ],
    source: { ...S111, eq: "11.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "cantilever-deflection-end-load", name: "Deflection of a cantilever with a load at its end", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "y_max = -P*L^3/(3*E*I)",
    statement: "This is how far the free end of a beam that is fixed at the other end moves under a single load at the free end. A beam twice as long bends eight times as far.",
    symbols: {
      y_max: { q: "position", meaning: "greatest deflection, at the free end (negative because it is downwards)", max: 0, unit: "mm" },
      P: { q: "force", meaning: "size of the load at the free end", min: 0, unit: "kN" },
      L: { q: "length", meaning: "length of the beam", min: 0, exclusiveMin: true },
      E: { q: "elastic-modulus", meaning: E_MEANING, min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [CANTILEVER, "A single load acts at the free end, at right angles to the beam.", SMALL, ELASTIC, UNIFORM, SIGN_DEFLECTION],
    from: [
      { id: "beam-deflection-equation", how: "The equation is integrated twice, with no deflection and no slope at the fixed end." },
    ],
    derivation: TABLE_ROUTE,
    source: { ...APP_B2, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "beam-deflection-centre-load", name: "Deflection of a beam with a load in the middle", aka: ["simply supported beam with a central load"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "y_max = -P*L^3/(48*E*I)",
    statement: "This is how far the middle of a beam on two supports moves under a single load there. A beam twice as long bends eight times as far.",
    symbols: {
      y_max: { q: "position", meaning: "greatest deflection, in the middle (negative because it is downwards)", max: 0, unit: "mm" },
      P: { q: "force", meaning: "size of the load in the middle", min: 0, unit: "kN" },
      L: { q: "length", meaning: "length of the beam between the supports", min: 0, exclusiveMin: true },
      E: { q: "elastic-modulus", meaning: E_MEANING, min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SIMPLE, "A single load acts halfway between the supports, at right angles to the beam.", SMALL, ELASTIC, UNIFORM, SIGN_DEFLECTION],
    from: [
      { id: "beam-deflection-equation", how: "The equation is integrated twice, with no deflection at the two supports." },
    ],
    derivation: TABLE_ROUTE,
    source: { ...APP_B1, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "beam-deflection-uniform-load", name: "Deflection of a beam with an even load", aka: ["simply supported beam with a uniform load"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 2,
    formula: "y_max = -5*w*L^4/(384*E*I)",
    statement: "This is how far the middle of a beam on two supports moves when a load is spread evenly along its whole length. A beam twice as long bends sixteen times as far.",
    symbols: {
      y_max: { q: "position", meaning: "greatest deflection, in the middle (negative because it is downwards)", max: 0, unit: "mm" },
      w: { q: "distributed-load", meaning: "size of the load on each metre of the beam", min: 0, unit: "kN/m" },
      L: { q: "length", meaning: "length of the beam between the supports", min: 0, exclusiveMin: true },
      E: { q: "elastic-modulus", meaning: E_MEANING, min: 0, exclusiveMin: true, unit: "GPa" },
      I: { q: "second-moment-of-area", meaning: "second moment of area of the cross-section about the neutral axis", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SIMPLE, "The load is the same on every metre of the whole beam.", SMALL, ELASTIC, UNIFORM, SIGN_DEFLECTION],
    from: [
      { id: "beam-deflection-equation", how: "The equation is integrated twice, with no deflection at the two supports." },
    ],
    derivation: "The source gives this result in a table. Example 11.1 in section 11.1 carries out the two integrations for this load and gives the deflection at every point of the beam.",
    example: {
      title: "Middle of a beam 8 m long that carries 20 kN/m", where: "Section 11.3, Example 11.5",
      given: { w: [20000, "N/m"], L: [8, "m"], E: [210, "GPa"], I: [275e-6, "m^4"] }, find: "y_max", answer: [-18.47, "mm"], sig: 4,
      note: "This is the part of the deflection that comes from the even load. The beam in the example also carries a second load.",
    },
    source: { ...APP_B1, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "section-modulus-required", name: "Section modulus a beam needs", aka: ["minimum required section modulus"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "beams", level: 1,
    formula: "S_min = abs(M_max)/sigma_allow",
    statement: "This is the smallest section modulus that keeps the bending stress within the allowed stress. It is used to choose the size of a beam.",
    symbols: {
      S_min: { q: "section-modulus", meaning: "smallest section modulus that is enough for the bending moment", min: 0 },
      M_max: { q: "torque", meaning: "bending moment at the place along the beam where its size is greatest", unit: "kN*m" },
      sigma_allow: { q: "stress", meaning: "greatest stress that is allowed in the material", min: 0, exclusiveMin: true, unit: "MPa" },
    },
    constants: [],
    assumptions: [
      "The allowed stress is the same for stretching and for squeezing.",
      "Only the bending stress is considered here. The shear stress and the deflection need checks of their own.",
      "The bending stress follows the flexure formula, with its conditions.",
    ],
    from: [
      { id: "maximum-bending-stress", how: "The greatest bending stress is set equal to the allowed stress, at the place where the bending moment is greatest." },
      { id: "section-modulus", how: "The second moment of area and the distance c appear only as the ratio I/c, which is the section modulus." },
    ],
    example: {
      title: "Section modulus needed for a timber beam", where: "Section 9.2, Example 9.5",
      given: { M_max: [187.5, "kN*m"], sigma_allow: [12, "MPa"] }, find: "S_min", answer: [0.015625, "m^3"], sig: 5,
    },
    checks: { reread: REREAD_3 },
    source: { ...S92, eq: "9.4" },
  },
];
