// Mechanics: impulse, collisions, centre of mass and rockets. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const S92 = { ref: "openstax-up1", section: "9.2 Impulse and Collisions", url: UP1 + "9-2-impulse-and-collisions" };
const S93 = { ref: "openstax-up1", section: "9.3 Conservation of Linear Momentum", url: UP1 + "9-3-conservation-of-linear-momentum" };
const S94 = { ref: "openstax-up1", section: "9.4 Types of Collisions", url: UP1 + "9-4-types-of-collisions" };
const CLOSED = "The objects form a closed system: no mass enters or leaves, and the net external force is zero.";
const ONE_LINE = "All the motion is along one line. Velocities in one direction are positive, in the other negative.";
const ELASTIC = "The collision is elastic: the total kinetic energy is the same before and after.";
const CLASSICAL = "It uses the classical kinetic energy, so the limits of that definition apply here too.";
const MULTIPLIED_OUT = "The calculator uses the same equation with the division multiplied out, so that it can also find a mass of any size.";
const ELASTIC_FROM = [
  { id: "momentum-conservation", how: "The total momentum before the collision equals the total momentum after it. This is the first of two equations for the two unknown final velocities." },
  { id: "kinetic-energy", how: "In an elastic collision the total of ½mv² is also the same before and after. This is the second equation." },
];
const ELASTIC_DERIVATION = "The source sets up the two equations for a second object that hits a first one at rest, leaves the algebra to the reader, and gives the solution for any two starting velocities. A second mathematical solution, in which the objects miss each other, is set aside.";

export const COLLISIONS: Entry[] = [
  {
    id: "impulse", name: "Impulse", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "collisions", level: 2,
    formula: "vec(J) = integral(vec(F), t, t_i, t_f)",
    calc: { formula: "J = F_ave*Delta_t", note: "The calculator uses the average force over the time interval (equation 9.5 of the source) and works along one line." },
    statement: "Impulse adds up a force over the time for which it acts. A small force acting for a long time can give the same impulse as a large force acting for a short time.",
    symbols: {
      J: { q: "impulse", meaning: "impulse given to the object", show: "vec(J)" },
      F: { q: "force", meaning: "force on the object, as a function of time", show: "vec(F)" },
      t: { q: "time", meaning: "time" },
      t_i: { q: "time", meaning: "time at which the interval starts" },
      t_f: { q: "time", meaning: "time at which the interval ends" },
      F_ave: { q: "force", meaning: "average force over the interval", show: "vec(F_ave)" },
      Delta_t: { q: "time", meaning: "length of the interval, t_f − t_i", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The force may change during the interval. Only its average over the interval is needed to find the impulse."],
    from: [],
    source: { ...S92, eq: "9.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "impulse-momentum-theorem", name: "Impulse-momentum theorem", aka: ["impulse-momentum relation"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "collisions", level: 1,
    formula: "vec(J) = vec(Delta_p)",
    calc: { formula: "J = m*(v_f - v_i)", note: "The calculator works along one line and writes the change in momentum as mass times change in velocity, for an object whose mass stays the same." },
    statement: "The impulse given to an object equals the change in its momentum. An impulse does not create a momentum; it changes the one that is there.",
    symbols: {
      J: { q: "impulse", meaning: "impulse given to the object", show: "vec(J)" },
      Delta_p: { q: "momentum", meaning: "change in the object's momentum: final minus initial", show: "vec(Delta_p)" },
      m: { q: "mass", meaning: "mass of the object", min: 0, exclusiveMin: true },
      v_f: { q: "velocity", meaning: "velocity at the end", show: "vec(v_f)" },
      v_i: { q: "velocity", meaning: "velocity at the start", show: "vec(v_i)" },
    },
    constants: [],
    assumptions: [
      "Impulse and momentum have direction. Along a line, the signs of the velocities must be kept.",
      "The mass stays the same while the force acts. The source's derivation and the calculator both use this.",
    ],
    from: [
      { id: "impulse", how: "Start from the impulse as the force added up over time." },
      { id: "newton-second-law-constant-mass", how: "Write the force as mass × acceleration." },
      { id: "acceleration", how: "Adding up the acceleration over time gives the change in velocity, so the impulse is mass × change in velocity." },
      { id: "momentum", how: "Mass × change in velocity is the change in momentum." },
    ],
    source: { ...S92, eq: "9.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "momentum-conservation", name: "Conservation of momentum", aka: ["law of conservation of momentum"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "forces-and-momentum", level: 1,
    formula: "vec(p_1) + vec(p_2) = constant",
    calc: { formula: "m_1*v_1_i + m_2*v_2_i = m_1*v_1_f + m_2*v_2_f", note: "The calculator compares the total momentum before and after two objects act on each other. It works along one line, for objects whose masses do not change." },
    statement: "When objects act only on each other, what one gains in momentum another loses, so the total stays the same. This holds in collisions and in explosions alike.",
    symbols: {
      p_1: { q: "momentum", meaning: "momentum of object 1", show: "vec(p_1)" },
      p_2: { q: "momentum", meaning: "momentum of object 2", show: "vec(p_2)" },
      constant: { q: "momentum", meaning: "a value that does not change with time: the total momentum" },
      m_1: { q: "mass", meaning: "mass of object 1", min: 0, exclusiveMin: true },
      v_1_i: { q: "velocity", meaning: "velocity of object 1 before" },
      m_2: { q: "mass", meaning: "mass of object 2", min: 0, exclusiveMin: true },
      v_2_i: { q: "velocity", meaning: "velocity of object 2 before" },
      v_1_f: { q: "velocity", meaning: "velocity of object 1 after" },
      v_2_f: { q: "velocity", meaning: "velocity of object 2 after" },
    },
    constants: [],
    assumptions: [
      "The total mass of the system stays the same.",
      "The net external force on the system is zero. External forces may act if they cancel, as weight and support do for balls on a level table.",
      "The source says that all our experimental evidence supports this law.",
    ],
    from: [
      { id: "newton-third-law", how: "The forces that two objects exert on each other are equal in size and opposite in direction." },
      { id: "newton-second-law-constant-mass", how: "Write each force as mass × acceleration." },
      { id: "acceleration", how: "Each acceleration is the rate of change of a velocity." },
      { id: "momentum", how: "With the masses constant, mass × rate of change of velocity is the rate of change of momentum. The two rates add up to zero, so the total does not change." },
    ],
    derivation: "The source works it out for two objects, extends it to any number, and then states it as a law that holds at every scale, from galaxy clusters to quarks.",
    example: {
      title: "Speed of a car that stopped dead when it hit a truck", where: "Section 9.4, worked example \"Analyzing a Car Crash\", last step",
      given: { m_1: [1200, "kg"], m_2: [3000, "kg"], v_2_i: [0, "m/s"], v_1_f: [0, "m/s"], v_2_f: [11.0, "m/s"] }, find: "v_1_i", answer: [27.5, "m/s"], sig: 3,
      note: "Object 1 is the car and object 2 the truck. The source first finds the truck's speed just after the impact, 11.0 m/s, from how far it slid.",
    },
    source: { ...S93, eq: "9.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "perfectly-inelastic-collision", name: "Velocity after a perfectly inelastic collision", aka: ["objects that stick together"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "collisions", level: 1,
    formula: "v_f = (m_1*v_1 + m_2*v_2)/(m_1 + m_2)",
    calc: { formula: "v_f*(m_1 + m_2) = m_1*v_1 + m_2*v_2", note: MULTIPLIED_OUT },
    statement: "When two objects collide and stick together, they move on with one shared velocity: the total momentum divided by the total mass.",
    symbols: {
      v_f: { q: "velocity", meaning: "velocity of the joined objects after the collision" },
      m_1: { q: "mass", meaning: "mass of object 1", min: 0, exclusiveMin: true },
      v_1: { q: "velocity", meaning: "velocity of object 1 before the collision" },
      m_2: { q: "mass", meaning: "mass of object 2", min: 0, exclusiveMin: true },
      v_2: { q: "velocity", meaning: "velocity of object 2 before the collision" },
    },
    constants: [],
    assumptions: ["The objects stick together and move as one after the collision.", CLOSED, ONE_LINE],
    from: [
      { id: "momentum-conservation", how: "The total momentum is the same before and after the collision." },
      { id: "momentum", how: "After the collision the momentum is the joined mass, m₁ + m₂, times the shared velocity. Solving for that velocity gives this equation." },
    ],
    derivation: "The source works this out for two carts in section 9.3. The name comes from its section 9.4, which calls a collision perfectly inelastic when the objects stick together. As much kinetic energy as possible is then lost.",
    example: {
      title: "Two carts that stick together", where: "Section 9.3, worked example \"Colliding Carts\"",
      given: { m_1: [0.675, "kg"], v_1: [0.75, "m/s"], m_2: [0.5, "kg"], v_2: [1.33, "m/s"] }, find: "v_f", answer: [0.997, "m/s"], sig: 3,
    },
    source: { ...S93, eq: "not numbered (in the worked example \"Colliding Carts\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "elastic-collision-first-object", name: "Elastic collision: velocity of the first object", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "collisions", level: 2,
    formula: "v_1_f = ((m_1 - m_2)*v_1_i + 2*m_2*v_2_i)/(m_1 + m_2)",
    calc: { formula: "v_1_f*(m_1 + m_2) = (m_1 - m_2)*v_1_i + 2*m_2*v_2_i", note: MULTIPLIED_OUT },
    statement: "Gives the velocity of the first object after two objects collide and bounce apart with no loss of kinetic energy.",
    symbols: {
      v_1_f: { q: "velocity", meaning: "velocity of object 1 after the collision" },
      m_1: { q: "mass", meaning: "mass of object 1", min: 0, exclusiveMin: true },
      m_2: { q: "mass", meaning: "mass of object 2", min: 0, exclusiveMin: true },
      v_1_i: { q: "velocity", meaning: "velocity of object 1 before the collision" },
      v_2_i: { q: "velocity", meaning: "velocity of object 2 before the collision" },
    },
    constants: [],
    assumptions: [ELASTIC, CLOSED, ONE_LINE, CLASSICAL],
    from: ELASTIC_FROM,
    derivation: ELASTIC_DERIVATION,
    example: {
      title: "Red hockey puck, hit while at rest", where: "Section 9.4, worked example \"Ice Hockey 2\"",
      given: { m_1: [15, "g"], m_2: [12, "g"], v_1_i: [0, "m/s"], v_2_i: [2.5, "m/s"] }, find: "v_1_f", answer: [2.22, "m/s"], sig: 3,
      note: "Object 1 is the red puck and object 2 the blue one. The source takes velocities to the left as positive here.",
    },
    source: { ...S94, eq: "not numbered (in the worked example \"Ice Hockey 2\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "elastic-collision-second-object", name: "Elastic collision: velocity of the second object", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "collisions", level: 2,
    formula: "v_2_f = ((m_2 - m_1)*v_2_i + 2*m_1*v_1_i)/(m_1 + m_2)",
    calc: { formula: "v_2_f*(m_1 + m_2) = (m_2 - m_1)*v_2_i + 2*m_1*v_1_i", note: MULTIPLIED_OUT },
    statement: "Gives the velocity of the second object after two objects collide and bounce apart with no loss of kinetic energy. It is the formula for the first object with the two objects swapped.",
    symbols: {
      v_2_f: { q: "velocity", meaning: "velocity of object 2 after the collision" },
      m_2: { q: "mass", meaning: "mass of object 2", min: 0, exclusiveMin: true },
      m_1: { q: "mass", meaning: "mass of object 1", min: 0, exclusiveMin: true },
      v_2_i: { q: "velocity", meaning: "velocity of object 2 before the collision" },
      v_1_i: { q: "velocity", meaning: "velocity of object 1 before the collision" },
    },
    constants: [],
    assumptions: [ELASTIC, CLOSED, ONE_LINE, CLASSICAL],
    from: ELASTIC_FROM,
    derivation: ELASTIC_DERIVATION,
    example: {
      title: "Blue hockey puck, which hits one at rest", where: "Section 9.4, worked example \"Ice Hockey 2\"",
      given: { m_1: [15, "g"], m_2: [12, "g"], v_1_i: [0, "m/s"], v_2_i: [2.5, "m/s"] }, find: "v_2_f", answer: [-0.28, "m/s"], sig: 2,
      note: "Object 1 is the red puck and object 2 the blue one. The source takes velocities to the left as positive here, so the blue puck ends up moving to the right.",
    },
    source: { ...S94, eq: "not numbered (in the worked example \"Ice Hockey 2\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "center-of-mass", name: "Centre of mass of two objects", aka: ["center of mass"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "forces-and-momentum", level: 1,
    formula: "r_CM = (m_1*r_1 + m_2*r_2)/(m_1 + m_2)",
    calc: { formula: "r_CM*(m_1 + m_2) = m_1*r_1 + m_2*r_2", note: MULTIPLIED_OUT },
    statement: "The centre of mass is the average position of the mass, with heavier objects counting for more. A net external force makes this point move as if all the mass were there.",
    symbols: {
      r_CM: { q: "position", meaning: "position of the centre of mass" },
      m_1: { q: "mass", meaning: "mass of object 1", min: 0, exclusiveMin: true },
      r_1: { q: "position", meaning: "position of object 1" },
      m_2: { q: "mass", meaning: "mass of object 2", min: 0, exclusiveMin: true },
      r_2: { q: "position", meaning: "position of object 2" },
    },
    constants: [],
    assumptions: [
      "There are two objects on one line, and both positions are measured from the same origin. An object at the origin still counts in the total mass.",
      "Each object is treated as a particle at one point.",
    ],
    from: [
      { id: "newton-second-law", how: "The source asks which point of a system of particles moves as this law says when an external force acts on the whole." },
      { id: "newton-third-law", how: "The forces between the particles cancel in pairs, so only the external forces change the total momentum." },
      { id: "momentum", how: "Each particle's momentum is its mass times the rate of change of its position. Adding these up leaves the average position weighted by mass." },
    ],
    derivation: "The source defines the centre of mass for any number of particles, as a sum over all of them in three dimensions. The formula here is that sum for two objects on a line, which the source writes out for Earth and the Moon.",
    source: { ref: "openstax-up1", section: "9.6 Center of Mass", eq: "9.29, for two objects on a line", url: UP1 + "9-6-center-of-mass" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "rocket-equation", name: "Rocket equation", aka: ["Tsiolkovsky's rocket equation"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "forces-and-momentum", level: 2,
    formula: "Delta_v = u*ln(m_0/m)",
    statement: "The speed a rocket gains depends on how fast it throws out its exhaust and on the ratio of its mass before and after the burn. Without gravity, it makes no difference how long the burn takes.",
    symbols: {
      Delta_v: { q: "velocity", meaning: "change in the rocket's velocity" },
      u: { q: "velocity", meaning: "speed of the exhaust gas relative to the rocket", min: 0, exclusiveMin: true },
      m_0: { q: "mass", meaning: "total mass at the start: rocket and all its fuel", min: 0, exclusiveMin: true },
      m: { q: "mass", meaning: "total mass left: rocket and unburned fuel", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "No external force acts, as in deep space. Near Earth the source subtracts the acceleration due to gravity times the burn time (its equation 9.39).",
      "The exhaust leaves at a constant speed relative to the rocket, and the fuel burns at a constant rate.",
      "The rocket moves along a straight line and throws the gas out backwards.",
    ],
    from: [
      { id: "momentum-conservation", how: "Rocket and fuel form a closed system, so their total momentum stays the same while a little gas is thrown out." },
      { id: "momentum", how: "Write the momentum of the lighter rocket and of the gas after a very short time, and compare it with the momentum before." },
    ],
    derivation: "The source drops the product of two very small changes, which leaves dv = −u dm/m, and integrates from the initial mass to the remaining mass.",
    source: { ref: "openstax-up1", section: "9.7 Rocket Propulsion", eq: "9.38", url: UP1 + "9-7-rocket-propulsion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "center-of-mass-continuous", name: "Centre of mass of a continuous object", aka: ["center of mass of a continuous object"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "forces-and-momentum", level: 2,
    formula: "vec(r_CM) = (1/M)*integral(vec(r), m)",
    statement: "To find the centre of mass of a whole object, multiply the position of each tiny piece by its mass, add up all the pieces, and divide by the total mass. The point found can lie where there is no material, as in the middle of a ring.",
    symbols: {
      r_CM: { q: "position", meaning: "position of the centre of mass", show: "vec(r_CM)" },
      M: { q: "mass", meaning: "total mass of the object" },
      r: { q: "position", meaning: "position of each small piece of mass", show: "vec(r)" },
      m: { q: "mass", meaning: "mass; dm is a very small piece of it" },
    },
    constants: [],
    assumptions: ["The mass is treated as spread continuously through the object, not as separate particles. The source introduces the formula for mass that is spread uniformly.", "All positions are measured from the same origin."],
    from: [{ id: "center-of-mass", how: "It is the same average of positions weighted by mass. The separate masses become very small pieces dm, and the sum becomes an integral." }],
    derivation: "To work out the integral, the source writes dm with the density of the object. For a uniform thin ring with the origin at its middle, the result is zero: the centre of mass is at the middle of the ring.",
    source: { ref: "openstax-up1", section: "9.6 Center of Mass", eq: "9.34", url: UP1 + "9-6-center-of-mass" },
    checks: { reread: REREAD_2 },
  },
];
