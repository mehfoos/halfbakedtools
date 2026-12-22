// Mechanics: projectiles, circular motion, average velocity and relative motion. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const RIGHT_ANGLE = Math.PI / 2;
const NO_AIR = "Gravity is the only thing that accelerates the projectile. Air resistance is ignored.";
const STEADY_G = "The acceleration due to gravity is the same, in size and direction, all along the path.";
const SAME_LEVEL = "The projectile lands at the same height as it was launched from.";
const UNIFORM = "The object moves in a circle at a constant speed.";

export const MOTION: Entry[] = [
  {
    id: "average-velocity", name: "Average velocity", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "motion-along-a-line", level: 1,
    formula: "v_avg = (x_2 - x_1)/(t_2 - t_1)",
    statement: "Average velocity is the change in position divided by the time the change took. Only the start and the end count: a trip that ends where it began has an average velocity of zero.",
    symbols: {
      v_avg: { q: "velocity", meaning: "average velocity between the two moments. The source writes it here as a v with a bar over it" },
      x_2: { q: "position", meaning: "position at the later time t₂" },
      x_1: { q: "position", meaning: "position at the earlier time t₁" },
      t_2: { q: "time", meaning: "later time" },
      t_1: { q: "time", meaning: "earlier time" },
    },
    constants: [],
    assumptions: ["The motion is along a straight line.", "It uses the displacement, which is the change in position, and not the total distance travelled."],
    from: [],
    example: {
      title: "Average velocity over a 58-minute walk that ends 0.75 km west of its start", where: "Section 3.1, worked example \"Delivering Flyers\"",
      given: { x_2: [-0.75, "km"], x_1: [0, "km"], t_2: [58, "min"], t_1: [0, "min"] }, find: "v_avg", answer: [-0.013, "km/min"], sig: 2,
      note: "East is taken as the positive direction, so the minus sign means west.",
    },
    source: { ref: "openstax-up1", section: "3.1 Position, Displacement, and Average Velocity", eq: "3.3", url: UP1 + "3-1-position-displacement-and-average-velocity" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "average-acceleration", name: "Average acceleration", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "motion-along-a-line", level: 1,
    formula: "a_avg = (v_f - v_0)/(t_f - t_0)",
    statement: "Average acceleration is the change in velocity divided by the time the change took. A negative value means that the change is towards the negative direction, which is not always the same as slowing down.",
    symbols: {
      a_avg: { q: "acceleration", meaning: "average acceleration between the two moments. The source writes it as an a with a bar over it" },
      v_f: { q: "velocity", meaning: "velocity at the end" },
      v_0: { q: "velocity", meaning: "velocity at the start" },
      t_f: { q: "time", meaning: "time at the end" },
      t_0: { q: "time", meaning: "time at the start" },
    },
    constants: [],
    assumptions: ["The motion is along a straight line, so that a sign is enough to show direction."],
    from: [{ id: "velocity", how: "It is defined as the change in velocity divided by the time the change took." }],
    example: {
      title: "Protons in a linear accelerator, from rest to 2.0 × 10⁷ m/s in 10⁻⁴ s", where: "Section 3.3, check-your-understanding question on protons",
      given: { v_f: [2.0e7, "m/s"], v_0: [0, "m/s"], t_f: [1e-4, "s"], t_0: [0, "s"] }, find: "a_avg", answer: [2.0e11, "m/s^2"], sig: 2,
    },
    source: { ref: "openstax-up1", section: "3.3 Average and Instantaneous Acceleration", eq: "3.8", url: UP1 + "3-3-average-and-instantaneous-acceleration" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "projectile-time-of-flight", name: "Time of flight of a projectile", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 1,
    formula: "T_tof = 2*(v_0*sin(theta_0))/g",
    statement: "How long a projectile stays in the air over level ground. Only the upward part of its launch velocity matters: twice that part means twice the time.",
    symbols: {
      T_tof: { q: "time", meaning: "time of flight, from launch to landing", min: 0 },
      v_0: { q: "velocity", meaning: "launch speed", min: 0 },
      theta_0: { q: "angle", meaning: "launch angle above the horizontal", unit: "deg", min: 0, max: RIGHT_ANGLE },
      g: { q: "free-fall-acceleration", meaning: "size of the acceleration due to gravity", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SAME_LEVEL, NO_AIR, STEADY_G],
    from: [{ id: "position-constant-acceleration", how: "Use it for the vertical motion, with acceleration −g and starting velocity v₀ sin θ₀. Set the change in height to zero and solve for the time." }],
    derivation: "Setting the change in height to zero gives two times. One is zero, the moment of launch; the other is the time of flight.",
    source: { ref: "openstax-up1", section: "4.3 Projectile Motion", eq: "4.24", url: UP1 + "4-3-projectile-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "projectile-trajectory", name: "Trajectory of a projectile", aka: ["path of a projectile"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 2,
    formula: "y = tan(theta_0)*x - g/(2*(v_0*cos(theta_0))^2)*x^2",
    statement: "The height of a projectile at each horizontal distance from its launch point. The path is a parabola.",
    symbols: {
      y: { q: "height", meaning: "height above the launch point. It is negative below that point" },
      theta_0: { q: "angle", meaning: "launch angle above the horizontal. A negative angle points below it", unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE, exclusiveMin: true, exclusiveMax: true },
      x: { q: "position", meaning: "horizontal distance from the launch point, in the direction of travel", min: 0 },
      g: { q: "free-fall-acceleration", meaning: "size of the acceleration due to gravity", min: 0 },
      v_0: { q: "velocity", meaning: "launch speed", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The projectile is launched from the point where x and y are both zero.", NO_AIR, STEADY_G],
    from: [{ id: "position-constant-acceleration", how: "Use it twice: for the horizontal motion, with no acceleration, and for the vertical motion, with acceleration −g. Solve the first for the time and put that time into the second." }],
    derivation: "The horizontal and vertical motions are treated separately. The only thing they share is the time.",
    source: { ref: "openstax-up1", section: "4.3 Projectile Motion", eq: "4.25", url: UP1 + "4-3-projectile-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "projectile-range", name: "Range of a projectile", aka: ["range equation"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 2,
    formula: "R = v_0^2*sin(2*theta_0)/g",
    statement: "How far a projectile travels over level ground. The range is greatest for a launch at 45°, and two launch angles that add up to 90° give the same range.",
    symbols: {
      R: { q: "distance", meaning: "range: the horizontal distance from launch to landing", min: 0 },
      v_0: { q: "velocity", meaning: "launch speed", min: 0 },
      theta_0: { q: "angle", meaning: "launch angle above the horizontal", unit: "deg", min: 0, max: RIGHT_ANGLE },
      g: { q: "free-fall-acceleration", meaning: "size of the acceleration due to gravity", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SAME_LEVEL, NO_AIR, STEADY_G, "The range is very small compared with the distance around Earth, so the ground can be treated as flat."],
    from: [{ id: "projectile-trajectory", how: "Set the height y to zero. One answer is the launch point; the other is the landing point, and its distance is the range." }],
    derivation: "The source shortens the result with the trigonometric identity 2 sin θ cos θ = sin 2θ.",
    example: {
      title: "Launch speed of a golf ball hit at 30° that lands 90.0 m away", where: "Section 4.3, worked example \"Comparing Golf Shots\", part (a)",
      given: { R: [90.0, "m"], theta_0: [30, "deg"], g: [9.8, "m/s^2"] }, find: "v_0", answer: [31.9, "m/s"], sig: 3,
    },
    source: { ref: "openstax-up1", section: "4.3 Projectile Motion", eq: "4.26", url: UP1 + "4-3-projectile-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "centripetal-acceleration", name: "Centripetal acceleration", aka: ["radial acceleration"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 2,
    formula: "a_c = v^2/r",
    statement: "An object going round a circle at a steady speed is still accelerating, because its direction keeps changing. The acceleration points towards the centre of the circle.",
    symbols: {
      a_c: { q: "acceleration", meaning: "size of the acceleration towards the centre of the circle", min: 0 },
      v: { q: "velocity", meaning: "speed of the object along the circle", min: 0 },
      r: { q: "distance", meaning: "radius of the circle", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [UNIFORM, "If the speed changes as well, this is only the part of the acceleration that points to the centre. The source then adds a second part along the circle."],
    from: [
      { id: "acceleration", how: "The acceleration is the change in velocity divided by the time taken, as that time shrinks to zero." },
      { id: "velocity", how: "The change in position divided by the time taken, as that time shrinks to zero, is the speed v along the circle." },
    ],
    derivation: "The source compares two similar triangles, one made of positions and one made of velocities. They show that the change in velocity divided by v equals the change in position divided by r.",
    example: {
      title: "Radius of a jet's turn at 134.1 m/s that gives an acceleration equal to that of gravity", where: "Section 4.4, worked example \"Creating an Acceleration of 1 g\"",
      given: { a_c: [9.8, "m/s^2"], v: [134.1, "m/s"] }, find: "r", answer: [1835, "m"], sig: 4,
    },
    source: { ref: "openstax-up1", section: "4.4 Uniform and Nonuniform Circular Motion", eq: "4.27", url: UP1 + "4-4-uniform-and-nonuniform-circular-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "circular-motion-speed", name: "Speed in uniform circular motion", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 1,
    formula: "v = 2*pi*r/T",
    statement: "An object going round a circle at a steady speed covers the distance around the circle once in every period.",
    symbols: {
      v: { q: "velocity", meaning: "speed of the object along the circle", min: 0 },
      r: { q: "distance", meaning: "radius of the circle", min: 0 },
      T: { q: "period", meaning: "period: the time for one trip around the circle", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [UNIFORM],
    from: [{ id: "velocity", how: "Speed is the size of the velocity. Here it is constant, so it equals the average speed: distance covered divided by time taken." }],
    derivation: "The source uses its definition of average speed, total distance divided by elapsed time (its equation 3.5), with the distance around the circle, 2πr, and one period T. Average speed does not have an entry of its own in this set.",
    example: {
      title: "Period of a proton circling at 5.0 × 10⁶ m/s", where: "Section 4.4, worked example \"Circular Motion of a Proton\"",
      given: { r: [0.175, "m"], v: [5.0e6, "m/s"] }, find: "T", answer: [2.20e-7, "s"], sig: 3,
    },
    source: { ref: "openstax-up1", section: "4.4 Uniform and Nonuniform Circular Motion", eq: "not numbered (in the worked example \"Circular Motion of a Proton\")", url: UP1 + "4-4-uniform-and-nonuniform-circular-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "relative-velocity", name: "Relative velocity", aka: ["velocity addition rule"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-along-a-line", level: 1,
    formula: "vec(v_PE) = vec(v_PT) + vec(v_TE)",
    calc: { formula: "v_PE = v_PT + v_TE", note: "The calculator works along one line: each velocity is positive in one direction and negative in the other. For velocities in different directions, use it for each component separately." },
    statement: "The velocity of an object depends on what it is measured against. A person walking in a train has, relative to the ground, their velocity relative to the train plus the velocity of the train.",
    symbols: {
      v_PE: { q: "velocity", meaning: "velocity of the object P (a person, in the source) relative to E (Earth)", show: "vec(v_PE)" },
      v_PT: { q: "velocity", meaning: "velocity of P relative to T (the train P is in)", show: "vec(v_PT)" },
      v_TE: { q: "velocity", meaning: "velocity of T relative to E", show: "vec(v_TE)" },
    },
    constants: [],
    assumptions: ["All the speeds are small compared with the speed of light. The source calls this an approximation that breaks down near that speed."],
    approxOf: {
      id: "velocity-addition-relativistic", when: "the speed of one frame of reference relative to the other is small compared with the speed of light",
      ref: "openstax-up3", where: "Section 5.6, \"Relativistic Transformation of Velocity\"",
    },
    from: [{ id: "velocity", how: "The position of P relative to E is its position relative to T plus the position of T relative to E. Taking the rate of change of each with time gives the velocities." }],
    derivation: "The source first adds the velocities for this train. It then derives the same rule for any particle and any two frames of reference (equation 4.35) from the sum of the positions (equation 4.34), which does not have an entry in this set.",
    example: {
      title: "A person walking at 2 m/s towards the back of a train that moves east at 10 m/s", where: "Section 4.5, text on either side of equation 4.33",
      given: { v_PT: [-2, "m/s"], v_TE: [10, "m/s"] }, find: "v_PE", answer: [8, "m/s"], sig: 1,
      note: "East is taken as the positive direction, so the walk towards the back of the train is negative.",
    },
    source: { ref: "openstax-up1", section: "4.5 Relative Motion in One and Two Dimensions", eq: "4.33", url: UP1 + "4-5-relative-motion-in-one-and-two-dimensions" },
    checks: { reread: REREAD_2 },
  },
];
