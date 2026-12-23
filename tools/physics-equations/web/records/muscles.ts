// Muscles, joints and movement. Typed from the sources in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_3 } from "./readings.ts";

const CP = "https://openstax.org/books/college-physics-2e/pages/";
const CP96 = { ref: "openstax-cp", section: "9.6 Forces and Torques in Muscles and Joints", url: CP + "9-6-forces-and-torques-in-muscles-and-joints" };
const BMC = "https://github.com/BMClab/BMC/tree/91e8bed767018f30694efa5c3d878d7f0fe6ac00/notebooks";
const JUMP = { ref: "duarte-bmc", section: "Notebook \"VerticalJump\", Biomechanical analysis of vertical jumps", url: BMC };
const MUSCLE = { ref: "duarte-bmc", section: "Notebook \"MuscleModeling\", Hill-type muscle model", url: BMC };
const WALK = { ref: "messina-biophysics", section: "Topic 1, Animal Locomotion", url: "https://github.com/troymessina/BiophysicsBioImaging" };

const G = "acceleration due to gravity";
const NO_AIR = "Air resistance is left out.";
const HILL_LIMITS = "The model leaves out tiredness, the change of force after a quick stretch or shortening, and slow creeping of the tissue.";
const STEP_SMALL = "The leg swings freely from the hip under gravity alone, with no work done by muscles.";
const STEP_ANGLE = "The swing is small: the leg stays within about 20° of straight down.";
const G_NOTE = "The source does not print the value of g next to this result. With 9.8 m/s² the formula gives the printed time.";

export const MUSCLES: Entry[] = [
  {
    id: "biceps-force", name: "Force of the biceps when holding a load", aka: ["forearm as a lever"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "F_B = (r_2*w_a + r_3*w_b)/r_1",
    statement: "The biceps pulls on the forearm very close to the elbow, while the load sits far out in the hand. To balance the turning effects, the muscle must pull several times harder than the weight it holds.",
    symbols: {
      F_B: { q: "force", meaning: "upward pull of the biceps on the forearm", min: 0 },
      r_1: { q: "length", meaning: "distance from the elbow joint to the place where the biceps pulls", unit: "cm", min: 0, exclusiveMin: true },
      r_2: { q: "length", meaning: "distance from the elbow joint to the centre of gravity of the forearm", unit: "cm", min: 0 },
      r_3: { q: "length", meaning: "distance from the elbow joint to the load", unit: "cm", min: 0 },
      w_a: { q: "force", meaning: "weight of the forearm", min: 0 },
      w_b: { q: "force", meaning: "weight of the load in the hand", min: 0 },
    },
    constants: [],
    assumptions: [
      "The arm is at rest, with the forearm level and at 90° to the upper arm.",
      "All the forces act at right angles to the forearm.",
      "Only the biceps holds the forearm up. The triceps, on the back of the arm, is relaxed.",
      "The turning effects are taken about the elbow joint, so the force of the joint itself does not count.",
    ],
    from: [
      { id: "newton-second-law-rotation", how: "Nothing turns, so the torques about the elbow add up to zero." },
      { id: "torque", how: "Each force acts at a right angle, so its torque is the force times its distance from the elbow." },
    ],
    example: {
      title: "Holding a 4.00 kg book", where: "Section 9.6, worked example \"Muscles Exert Bigger Forces Than You Might Think\"",
      given: { r_1: [0.0400, "m"], r_2: [0.160, "m"], r_3: [0.380, "m"], w_a: [24.5, "N"], w_b: [39.2, "N"] }, find: "F_B", answer: [470, "N"], sig: 3,
      note: "The source puts the two weights in as mass times 9.80 m/s²: 2.50 kg for the forearm and 4.00 kg for the book.",
    },
    source: { ...CP96, eq: "9.36" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "jump-height-flight-time", name: "Jump height from the time in the air", aka: ["flight time method"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "h = g*t_flight^2/8",
    statement: "The height of a jump can be worked out from the time that the feet are off the ground. Twice the time in the air means four times the height.",
    symbols: {
      h: { q: "height", meaning: "height by which the body's centre of gravity rises after take-off", unit: "cm", min: 0 },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
      t_flight: { q: "time", meaning: "time in the air, from take-off to landing", min: 0 },
    },
    constants: [],
    assumptions: [NO_AIR, "The body has the same posture at landing as at take-off. If the knees and hips are bent at landing, the time is longer and the height comes out too large."],
    from: [{ id: "position-constant-acceleration", how: "The body falls from the highest point for half of the time in the air, so the height is ½g(t/2)²." }],
    source: { ...JUMP, eq: "not numbered (under \"Measurement of the jump height from flight time\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "jump-height-takeoff-speed", name: "Jump height from the take-off speed", aka: [], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "h = v_0^2/(2*g)",
    statement: "Once the feet leave the ground, only gravity acts, so the take-off speed alone sets how high the body rises. Twice the speed means four times the height, whatever the mass of the jumper.",
    symbols: {
      h: { q: "height", meaning: "height by which the body's centre of gravity rises after take-off", unit: "cm", min: 0 },
      v_0: { q: "velocity", meaning: "upward speed of the centre of gravity at take-off", min: 0 },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [NO_AIR, "The jump goes straight up."],
    from: [
      { id: "velocity-position-constant-acceleration", how: "The speed is zero at the highest point: 0 = v₀² − 2gh." },
      { id: "mechanical-energy-conservation", how: "The source also gets it this way: the energy of motion at take-off becomes energy of height." },
    ],
    source: { ...JUMP, eq: "not numbered (under \"Jump height from the impulse measurement\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "jump-takeoff-speed-impulse", name: "Take-off speed from force and time", aka: ["impulse method for a jump"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 2,
    formula: "v_f = (F_1*Delta_t + F_2*Delta_t + F_3*Delta_t)/m",
    statement: "A plate in the floor can measure the push of the ground during a jump, moment by moment. Adding up the net force times each short step of time, and dividing by the mass, gives the speed at which the jumper leaves the ground.",
    symbols: {
      v_f: { q: "velocity", meaning: "upward speed of the centre of gravity at take-off" },
      F_1: { q: "force", meaning: "net upward force in the first step of time: the push of the ground minus the weight" },
      F_2: { q: "force", meaning: "net upward force in the second step" },
      F_3: { q: "force", meaning: "net upward force in the third step" },
      Delta_t: { q: "time", meaning: "length of each step of time", unit: "ms", min: 0, exclusiveMin: true },
      m: { q: "mass", meaning: "mass of the jumper", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The jumper starts from rest.",
      "Three steps of time are written here. A real measurement has many short steps, and the sum goes on in the same way over all of them.",
      "In each step the net force is the push of the ground minus the weight.",
    ],
    from: [
      { id: "impulse-momentum-theorem", how: "The impulse, force times time added up, equals the change in momentum, which is mv because the jumper starts from rest." },
      { id: "ground-reaction-force", how: "The net force is the push of the ground minus the weight." },
    ],
    source: { ...JUMP, eq: "not numbered (under \"Jump height from the impulse measurement\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "ground-reaction-force", name: "Push of the ground during a jump", aka: ["ground reaction force"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "F = m*(a + g)",
    statement: "To speed up upwards, a jumper must push down on the ground with more than their weight, and the ground pushes back just as hard. Standing still, the push is equal to the weight.",
    symbols: {
      F: { q: "force", meaning: "upward push of the ground on the person, equal in size to the push of the feet on the ground" },
      m: { q: "mass", meaning: "mass of the person", min: 0, exclusiveMin: true },
      a: { q: "acceleration", meaning: "upward acceleration of the person" },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The motion is straight up or down.", "Only the push of the ground and the weight act on the person."],
    from: [
      { id: "newton-second-law-constant-mass", how: "The net upward force, F − w, equals mass times acceleration." },
      { id: "weight", how: "The weight is mg." },
    ],
    example: {
      title: "A 70.0 kg high jumper who accelerates at four times g", where: "Section 4.6, end-of-section problem on the high jumper",
      given: { m: [70.0, "kg"], a: [39.2, "m/s^2"], g: [9.80, "m/s^2"] }, find: "F", answer: [3.43e3, "N"], sig: 3,
    },
    source: { ref: "openstax-cp", section: "4.6 Problem-Solving Strategies", eq: "not numbered (solution of an end-of-section problem)", url: CP + "4-6-problem-solving-strategies" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "landing-force", name: "Average force on landing after a fall", aka: ["stopping force"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "N_ave = m*g*(1 + h_0/d)",
    statement: "When someone lands after a fall, the ground must stop the body within the short distance that the knees bend. The shorter this distance is, the larger the force.",
    symbols: {
      N_ave: { q: "force", meaning: "average push of the ground on the person while the body is being stopped", min: 0 },
      m: { q: "mass", meaning: "mass of the person", min: 0, exclusiveMin: true },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
      h_0: { q: "height", meaning: "height of the fall before the feet touch the ground", min: 0 },
      d: { q: "length", meaning: "distance that the body's centre of mass goes down while it is being stopped", unit: "cm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [NO_AIR, "The body slows down evenly from first contact to rest.", "It is an average. The largest force during a real landing is not given by this formula."],
    from: [
      { id: "mechanical-energy-conservation", how: "It gives the speed at first contact, √(2gh₀)." },
      { id: "velocity-position-constant-acceleration", how: "Stopping from that speed within the distance d takes the acceleration gh₀/d. The source gets it from the equations for position and velocity with constant acceleration." },
      { id: "newton-second-law-constant-mass", how: "The push of the ground minus the weight equals mass times this acceleration." },
    ],
    example: {
      title: "A 60 kg person who jumps down 2.0 m and stops within 1.0 cm", where: "Chapter 26, Example 26.2, part (b)",
      given: { m: [60, "kg"], g: [9.8, "m/s^2"], h_0: [2.0, "m"], d: [1.0e-2, "m"] }, find: "N_ave", answer: [1.2e5, "N"], sig: 2,
    },
    source: { ref: "mit-8-01", section: "Chapter 26, Elastic Properties of Materials, Example 26.2", eq: "26.4.12", url: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "muscle-force-length", name: "Force of a muscle at different lengths", aka: ["force-length relationship", "active force-length curve"], kind: "law", form: "calculable",
    subject: "biology", topic: "muscles", level: 2,
    formula: "f_l = exp(-(L_rel - 1)^2/gamma)",
    statement: "A muscle fibre pulls hardest at one best length and more weakly when it is shorter or longer. This bell-shaped curve was chosen because it fits measurements on muscles. The source explains why there is a best length (that is where the filaments in the fibre can grip each other in the most places), but not the exact shape of the curve.",
    symbols: {
      f_l: { q: "response-fraction", meaning: "largest force at this length, as a fraction of the largest force at the best length", min: 0, max: 1, exclusiveMin: true },
      L_rel: { q: "relative-muscle-length", meaning: "length of the muscle fibre divided by its best length", min: 0 },
      gamma: { q: "force-length-shape-factor", meaning: "shape factor, which sets how wide the curve is", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "This is the active force only. The pull of a stretched muscle that is not switched on is left out.",
      "The muscle keeps its length while it pulls and is fully switched on. The force in newtons is this fraction times the largest force at the best length.",
      HILL_LIMITS,
    ],
    from: [],
    derivation: "The source takes this curve from a model published by Thelen in 2003, which uses γ = 0.45. It says that models of this type use arbitrary mathematical functions to reproduce what is seen in experiments. A second model that it describes uses a parabola instead.",
    source: { ...MUSCLE, eq: "not numbered (under \"Force-length relationship of the contractile element\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "hill-force-velocity", name: "Hill's equation for muscle force and speed", aka: ["force-velocity relationship"], kind: "law", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "(F + a)*(V + b) = (F_0 + a)*b",
    statement: "The faster a muscle shortens, the less force it can give: a light object can be lifted quickly, but a heavy one only slowly. The curve is a hyperbola chosen to match measurements on muscles.",
    symbols: {
      F: { q: "force", meaning: "force of the muscle while it shortens", min: 0 },
      V: { q: "velocity", meaning: "speed at which the muscle shortens", unit: "cm/s", min: 0 },
      F_0: { q: "force", meaning: "force of the muscle when it pulls without shortening, which is the largest force on this curve", min: 0, exclusiveMin: true },
      a: { q: "force", meaning: "constant of the muscle with the unit of a force", min: 0, exclusiveMin: true },
      b: { q: "velocity", meaning: "constant of the muscle with the unit of a speed", unit: "cm/s", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["It holds only while the muscle shortens. For a muscle that is being stretched, the source gives another curve.", HILL_LIMITS],
    from: [],
    derivation: "The source writes a′ and b′ for the two constants. It calls models of this kind phenomenological: they copy what is measured and do not explain it.",
    source: { ...MUSCLE, eq: "not numbered (under \"Force-velocity relationship of the contractile element\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "muscle-activation-dynamics", name: "Switching a muscle on and off", aka: ["activation dynamics", "excitation-activation delay"], kind: "law", form: "statement",
    subject: "biology", topic: "muscles", level: 2,
    formula: "deriv(a, t) = (u - a)/tau",
    statement: "A muscle does not reach full force the moment a nerve signal arrives. Its activation follows the signal with a delay of some hundredths of a second, and it switches off more slowly than it switches on. The equation is a simple model of this.",
    symbols: {
      a: { q: "muscle-activation", meaning: "activation of the muscle, from 0 to 1, as a function of time" },
      t: { q: "time", meaning: "time" },
      u: { q: "muscle-activation", meaning: "excitation: the strength of the signal that arrives from the nerves, from 0 to 1" },
      tau: { q: "time-constant", meaning: "time constant, which is different for switching on and switching off" },
    },
    constants: [],
    assumptions: [
      "The time constant is not a fixed number. In the model that the source describes it depends on the activation: t_act(0.5 + 1.5a) when the muscle is being switched on, and t_deact/(0.5 + 1.5a) when it is being switched off.",
      "For young adults that model uses 15 ms for t_act and 50 ms for t_deact. These are typical values, not those of one person.",
      "The many electrical and chemical steps between the nerve signal and the force are replaced by this single equation.",
    ],
    from: [],
    derivation: "The source calls this the simplest form of the model and takes it from Thelen's work of 2003.",
    source: { ...MUSCLE, eq: "not numbered (under \"Activation dynamics\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "stepping-time-simple-pendulum", name: "Time of a step, with the leg as a simple pendulum", aka: ["walking pace"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 1,
    formula: "tau = pi*sqrt(l/g)",
    statement: "In relaxed walking, the leg swings forward much like a pendulum. This rough model says that a longer leg needs more time for a step, and that the mass of the leg makes no difference. It gives a time about half as long again as the measured one.",
    symbols: {
      tau: { q: "time", meaning: "time for the leg to swing forward once", min: 0, exclusiveMin: true },
      l: { q: "length", meaning: "length of the leg", min: 0, exclusiveMin: true },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["All the mass of the leg is treated as one point at the foot. A real leg has its mass spread along its length.", STEP_SMALL, STEP_ANGLE, "One step is half of a full swing to and fro."],
    from: [{ id: "simple-pendulum-equation-of-motion", how: "Its solution is a sine or cosine wave with the angular frequency √(g/l). A step takes the time in which this wave goes through half a cycle, π." }],
    example: {
      title: "Leg of an average adult, 0.9 m long", where: "Topic 1, text after equation 1.12",
      given: { l: [0.9, "m"], g: [9.8, "m/s^2"] }, find: "tau", answer: [0.95, "s"], sig: 2, note: G_NOTE,
    },
    source: { ...WALK, eq: "1.12" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "stepping-time-rod", name: "Time of a step, with the leg as a swinging rod", aka: ["leg as a physical pendulum"], kind: "derived", form: "calculable",
    subject: "biology", topic: "muscles", level: 2,
    formula: "tau = pi*sqrt(2*l/(3*g))",
    statement: "This model of a step spreads the mass of the leg evenly from hip to foot. It gives a shorter time than a simple pendulum of the same length, and comes closer to the time measured for real steps.",
    symbols: {
      tau: { q: "time", meaning: "time for the leg to swing forward once", min: 0, exclusiveMin: true },
      l: { q: "length", meaning: "length of the leg", min: 0, exclusiveMin: true },
      g: { q: "free-fall-acceleration", meaning: G, min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The leg is a thin, stiff rod with its mass spread evenly, hanging from the hip. The knee does not bend.", STEP_SMALL, STEP_ANGLE, "One step is half of a full swing to and fro."],
    from: [{ id: "physical-pendulum-period", how: "A step is half of the period of a stiff body that swings about the hip, π√(I/(Rmg)). The source works this out from the torque of gravity." }],
    derivation: "For a thin rod with the pivot at one end, the source takes the moment of inertia I = ml²/3, and the centre of mass lies at R = l/2. The mass then cancels.",
    example: {
      title: "Leg of an average adult, 0.9 m long", where: "Topic 1, text after equation 1.22",
      given: { l: [0.9, "m"], g: [9.8, "m/s^2"] }, find: "tau", answer: [0.78, "s"], sig: 2, note: `${G_NOTE} Measured times are between 0.6 s and 0.7 s.`,
    },
    source: { ...WALK, eq: "1.22" },
    checks: { reread: REREAD_3 },
  },
];
