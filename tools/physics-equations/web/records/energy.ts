// Mechanics: power, potential energy and conservation of energy. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const S74 = { ref: "openstax-up1", section: "7.4 Power", url: UP1 + "7-4-power" };
const S81 = { ref: "openstax-up1", section: "8.1 Potential Energy of a System", url: UP1 + "8-1-potential-energy-of-a-system" };
const S83 = { ref: "openstax-up1", section: "8.3 Conservation of Energy", url: UP1 + "8-3-conservation-of-energy" };
const ZERO_IS_A_CHOICE = "Only differences in potential energy matter. The place where it is zero is a choice, which must stay the same throughout a problem.";

export const ENERGY: Entry[] = [
  {
    id: "average-power", name: "Average power", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 1,
    formula: "P_ave = Delta_W/Delta_t",
    statement: "Average power is the work done during a stretch of time, divided by the length of that time.",
    symbols: {
      P_ave: { q: "power", meaning: "average power over the time interval" },
      Delta_W: { q: "work", meaning: "work done during the time interval" },
      Delta_t: { q: "time", meaning: "length of the time interval", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["It gives the average over the whole interval. It is the average over the whole interval. If the power is constant, the power at every moment equals it."],
    from: [{ id: "work", how: "The work done during the interval is divided by the length of the interval." }],
    source: { ...S74, eq: "7.10" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "power", name: "Power", aka: ["instantaneous power"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "work-and-energy", level: 2,
    formula: "P = deriv(W, t)",
    statement: "Power is the rate at which work is done at a given moment. It can also be defined as the rate at which energy is transferred.",
    symbols: {
      P: { q: "power", meaning: "power at the moment t" },
      W: { q: "work", meaning: "work done, as a function of time" },
      t: { q: "time", meaning: "time" },
    },
    constants: [],
    assumptions: ["The work done may change with time in any way. If the power varies, the work done is its integral over time."],
    from: [
      { id: "average-power", how: "Take the average power over shorter and shorter time intervals: power is the limit as the interval approaches zero." },
      { id: "work", how: "Power is the rate of change of the work done." },
    ],
    solved: [
      { entry: "average-power", when: "Constant power: work done over a time interval" },
      { entry: "power-force-velocity", when: "A force acting on a moving body" },
    ],
    source: { ...S74, eq: "7.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "power-force-velocity", name: "Power from force and velocity", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 2,
    formula: "P = dot(vec(F), vec(v))",
    calc: { formula: "P = F*v*cos(theta)", note: "The calculator uses the sizes of the force and the velocity, and the angle between them." },
    statement: "The power of a force that acts on a moving body is the part of the force along the motion, times the speed. It is negative when the force acts against the motion.",
    symbols: {
      P: { q: "power", meaning: "power expended by the force" },
      F: { q: "force", meaning: "the force", show: "vec(F)", min: 0 },
      v: { q: "velocity", meaning: "velocity of the body on which the force acts", show: "vec(v)", min: 0 },
      theta: { q: "angle", meaning: "angle between the force and the velocity", unit: "deg" },
    },
    constants: [],
    assumptions: [
      "It gives the power of this one force. Other forces on the body have their own power.",
      "Force and velocity are taken at the same moment, so the power is the power at that moment.",
    ],
    from: [
      { id: "power", how: "Start from power as the rate at which work is done." },
      { id: "work", how: "Write the small amount of work as the force times the very small displacement along it." },
      { id: "velocity", how: "The very small displacement divided by the very small time is the velocity." },
    ],
    source: { ...S74, eq: "7.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-energy-difference", name: "Potential energy difference", aka: ["change in potential energy"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 2,
    formula: "U_B - U_A = -W_AB",
    statement: "When a force such as gravity does work on an object, the potential energy falls by the amount of that work. When the object moves against the force, the potential energy rises.",
    symbols: {
      U_B: { q: "energy", meaning: "potential energy at the end, B" },
      U_A: { q: "energy", meaning: "potential energy at the start, A" },
      W_AB: { q: "work", meaning: "work done by the force that the potential energy belongs to, from A to B" },
    },
    constants: [],
    assumptions: [
      "The force is conservative: the work it does depends only on the start and the end, not on the path. Forces such as friction have no potential energy (section 8.2 of the source).",
      ZERO_IS_A_CHOICE,
      "Potential energy belongs to a system of objects that act on each other, not to one object alone.",
    ],
    from: [{ id: "work", how: "The change in potential energy is defined as minus the work done by the force between the two points." }],
    derivation: "The source also writes the difference as ΔU_AB. It introduces it with a kicked football: the kinetic energy lost while the ball rises is gained as potential energy.",
    source: { ...S81, eq: "8.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-energy-near-earth", name: "Gravitational potential energy near Earth's surface", aka: ["U = mgy"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 1,
    formula: "U = m*g*y + const",
    statement: "Close to the ground, the potential energy of an object rises in step with its height: mass times the acceleration due to gravity times height, plus a constant set by where you choose zero.",
    symbols: {
      U: { q: "energy", meaning: "gravitational potential energy of the object and Earth together" },
      m: { q: "mass", meaning: "mass of the object", min: 0 },
      g: { q: "free-fall-acceleration", meaning: "acceleration due to gravity near the surface", min: 0 },
      y: { q: "height", meaning: "height of the object, measured upwards from the chosen origin" },
      const: { q: "energy", meaning: "constant that you choose: the potential energy at y = 0" },
    },
    constants: [],
    assumptions: [
      "The object stays near Earth's surface, where its weight mg can be treated as constant.",
      "The object's mass is tiny compared with Earth's, so Earth's own motion is ignored.",
      ZERO_IS_A_CHOICE,
    ],
    from: [
      { id: "potential-energy-difference", how: "The difference in potential energy is minus the work done by gravity, which gives mg(y_B − y_A)." },
      { id: "work", how: "Near the surface the force of gravity is constant, so its work depends only on the weight and the difference in height." },
      { id: "weight", how: "The force that does the work is the object's weight, mg." },
    ],
    approxOf: {
      id: "gravitational-potential-energy", when: "the height changes so little that g stays almost the same",
      ref: "openstax-up1", where: "Section 13.3, \"Gravitational Potential Energy beyond Earth\"",
    },
    derivation: "The source finds the work done by gravity in its section 7.1 (equation 7.4) and turns it into a difference in potential energy (equation 8.4). The formula with a constant follows from that.",
    simplifications: [
      {
        title: "Zero at y = 0", text: "Take the constant as zero, so that the potential energy is zero at the origin of y. The source calls this the most convenient choice for most problems.",
        set: { const: [0, "J"] }, result: "U = m*g*y",
        ref: "openstax-up1", where: "Section 8.1, text after equation 8.5",
      },
    ],
    example: {
      title: "Potential energy of a hiker at the summit of Great Blue Hill", where: "Section 8.1, worked example \"Gravitational Potential Energy of a Hiker\", part (b)",
      given: { m: [75, "kg"], g: [9.8, "m/s^2"], y: [147, "m"], const: [0, "J"] }, find: "U", answer: [108, "kJ"], sig: 3,
      note: "Height and potential energy are both zero at the base of the hill.",
    },
    source: { ...S81, eq: "8.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "elastic-potential-energy", name: "Elastic potential energy", aka: ["energy stored in a spring"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 1,
    formula: "U = (1/2)*k*x^2 + const",
    statement: "A stretched or squeezed spring stores energy that grows with the square of how far it is from its natural length. Stretching and squeezing by the same amount store the same energy.",
    symbols: {
      U: { q: "energy", meaning: "elastic potential energy of the spring" },
      k: { q: "spring-constant", meaning: "spring constant", min: 0, exclusiveMin: true },
      x: { q: "position", meaning: "displacement of the spring's end from its unstretched position: positive for a stretch, negative for a squeeze" },
      const: { q: "energy", meaning: "constant that you choose: the potential energy of the unstretched spring" },
    },
    constants: [],
    assumptions: [
      "The spring is perfectly elastic and obeys Hooke's law.",
      "The motion is along the length of the spring.",
      ZERO_IS_A_CHOICE,
    ],
    from: [
      { id: "potential-energy-difference", how: "The difference in elastic potential energy is minus the work done by the spring force, which gives ½k(x_B² − x_A²)." },
      { id: "work", how: "The work done by the spring force is added up along the movement, because the force changes with x." },
      { id: "hookes-law", how: "The force in that work is the spring force, −kx." },
    ],
    derivation: "The source integrates the spring force in its section 7.1 (equation 7.5) and turns the result into a difference in potential energy (equation 8.6). The formula with a constant follows from that.",
    simplifications: [
      {
        title: "Zero for the unstretched spring", text: "Take the constant as zero. The source calls this simplest when the spring force is the only force acting.",
        set: { const: [0, "J"] }, result: "U = (1/2)*k*x^2",
        ref: "openstax-up1", where: "Section 8.1, text after equation 8.7",
      },
    ],
    example: {
      title: "Energy in a spring stretched by 3 cm", where: "Section 8.1, worked example \"Spring Potential Energy\", part (a)",
      given: { k: [4, "N/cm"], x: [3, "cm"], const: [0, "J"] }, find: "U", answer: [0.18, "J"], sig: 2,
      note: "x is the length minus the unstretched length: 23 cm − 20 cm.",
    },
    source: { ...S81, eq: "8.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "force-from-potential-energy", name: "Force from potential energy", aka: [], kind: "derived", form: "statement",
    subject: "mechanics", topic: "work-and-energy", level: 2,
    formula: "F_l = -deriv(U, l)",
    statement: "The force in a given direction is minus the rate at which the potential energy changes along that direction. The force therefore points towards lower potential energy.",
    symbols: {
      F_l: { q: "force", meaning: "part of the conservative force along the direction of l" },
      U: { q: "energy", meaning: "potential energy that belongs to this force, as a function of position" },
      l: { q: "position", meaning: "position along the chosen direction" },
    },
    constants: [],
    assumptions: [
      "The force is conservative. A non-conservative force, such as friction, has no potential energy.",
      "In two or three dimensions each part of the force needs its own derivative, with the other coordinates held constant.",
    ],
    from: [
      { id: "potential-energy-difference", how: "A very small change in potential energy is minus the work done by the force over a very small displacement. Dividing by that displacement gives the force." },
      { id: "work", how: "That work is the part of the force along the displacement, times the displacement." },
    ],
    source: { ref: "openstax-up1", section: "8.2 Conservative and Non-Conservative Forces", eq: "8.11", url: UP1 + "8-2-conservative-and-non-conservative-forces" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "energy-with-non-conservative-work", name: "Change in mechanical energy", aka: ["conservation of energy with non-conservative forces"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 2,
    formula: "W_nc_AB = (K_B + U_B) - (K_A + U_A)",
    statement: "Mechanical energy is kinetic plus potential energy. It changes only by the work done by forces that have no potential energy, such as friction or air resistance.",
    symbols: {
      W_nc_AB: { q: "work", meaning: "work done by all the non-conservative forces, from A to B" },
      K_B: { q: "energy", meaning: "kinetic energy at the end, B", min: 0 },
      U_B: { q: "energy", meaning: "potential energy at the end, B" },
      K_A: { q: "energy", meaning: "kinetic energy at the start, A", min: 0 },
      U_A: { q: "energy", meaning: "potential energy at the start, A" },
    },
    constants: [],
    assumptions: [
      "Each force that does work is counted once: a conservative force through its potential energy, any other force in the work on the left.",
      "The object is a classical particle: a point mass that obeys Newton's laws and moves much more slowly than light. For several objects, the energies and the work of all of them are added up.",
    ],
    from: [
      { id: "work-energy-theorem", how: "Split the net work into the work of the conservative forces and the work of the others." },
      { id: "potential-energy-difference", how: "Replace the work of the conservative forces by minus the change in potential energy, and move it to the side of the kinetic energy." },
    ],
    derivation: "The source writes the right-hand side as Δ(K + U)_AB, and calls K + U the mechanical energy E.",
    source: { ...S83, eq: "8.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "mechanical-energy-conservation", name: "Conservation of mechanical energy", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "work-and-energy", level: 1,
    formula: "K_i + U_i = K_f + U_f",
    statement: "When only forces such as gravity or a spring do work, kinetic energy plus potential energy keeps the same total. One can turn into the other, but none is lost.",
    symbols: {
      K_i: { q: "energy", meaning: "kinetic energy at the first moment", min: 0 },
      U_i: { q: "energy", meaning: "potential energy at the first moment" },
      K_f: { q: "energy", meaning: "kinetic energy at the later moment", min: 0 },
      U_f: { q: "energy", meaning: "potential energy at the later moment" },
    },
    constants: [],
    assumptions: [
      "Non-conservative forces, such as friction and air resistance, do no work. They may act, as long as their work is zero.",
      "No force from outside the system does work on it.",
      "All potential energies are counted, each with the same zero at both moments.",
    ],
    from: [{ id: "energy-with-non-conservative-work", how: "Set the work of the non-conservative forces to zero. Kinetic plus potential energy then does not change." }],
    derivation: "The source derives it for a single particle. It adds that the conservation of mechanical energy is a fundamental law of physics that applies to any system, once the energies of all its particles are included.",
    example: {
      title: "Kinetic energy of a block on a spring, halfway through its fall", where: "Section 8.1, worked example \"Potential Energy of a Vertical Mass-Spring System\", part (c)",
      given: { K_i: [0, "J"], U_i: [0, "J"], U_f: [-0.12, "J"] }, find: "K_f", answer: [0.12, "J"], sig: 2,
      note: "The block starts at rest, where the source sets both kinds of potential energy to zero, so the total energy is zero.",
    },
    source: { ...S83, eq: "not numbered (in the worked example \"Simple Pendulum\"); equation 8.13 says the same as 0 = Δ(K + U)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "conservative-force-condition", name: "Test for a conservative force", aka: ["condition for a conservative force in two dimensions"], kind: "derived", form: "statement",
    subject: "mechanics", topic: "work-and-energy", level: 3,
    formula: "pderiv(F_x, y) = pderiv(F_y, x)",
    statement: "This tests whether the work done by a force depends on the path taken. If the x part of the force changes with y at the same rate as the y part changes with x, the force is conservative, and only the start and the end matter.",
    symbols: {
      F_x: { q: "force", meaning: "part of the force along the x-direction, as a function of x and y" },
      F_y: { q: "force", meaning: "part of the force along the y-direction, as a function of x and y" },
      x: { q: "position", meaning: "position along the x-direction" },
      y: { q: "position", meaning: "position along the y-direction" },
    },
    constants: [],
    assumptions: ["The force acts in two dimensions. In three dimensions there are similar conditions with more derivatives.", "Each derivative is taken with the other coordinate held constant."],
    from: [
      { id: "work", how: "The work over a very small movement is F_x dx + F_y dy. It does not depend on the path if this is an exact differential, the small change of one function of position, and this equation is the condition for that." },
      { id: "force-from-potential-energy", how: "The source adds that the condition can be understood from the two parts of the force being minus the derivatives of the same potential energy." },
    ],
    derivation: "The source states the condition without proving it. It prints the derivatives with an ordinary d (equation 8.10) and explains later in the section that they are partial derivatives. For a force with F_x = (5 N/m)y and F_y = (10 N/m)x the two sides are 5 N/m and 10 N/m, so that force is not conservative.",
    source: { ref: "openstax-up1", section: "8.2 Conservative and Non-Conservative Forces", eq: "8.10", url: UP1 + "8-2-conservative-and-non-conservative-forces" },
    checks: { reread: REREAD_2 },
  },
];
