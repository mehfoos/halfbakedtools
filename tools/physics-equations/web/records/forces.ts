// Mechanics: common forces (springs, friction, drag). Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const RIGHT_ANGLE = Math.PI / 2;
const EMPIRICAL = "This is an approximate rule found by experiment, not a general principle of physics. The source says that in some cases it is not even a good approximation.";
const NOT_OILED = "It is not accurate for lubricated surfaces, or for surfaces that slide across each other at high speed.";
const SIZE_ONLY = "It gives only the size of the force, which acts along the surfaces.";

export const FORCES: Entry[] = [
  {
    id: "newton-third-law", name: "Newton's third law", aka: ["action and reaction"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "forces-and-momentum", level: 1,
    formula: "vec(F_AB) = -vec(F_BA)",
    calc: { formula: "F_AB = -F_BA", note: "The calculator works along one line: a force is positive in one direction and negative in the other." },
    statement: "When one body pushes or pulls on a second body, the second pushes or pulls back just as strongly in the opposite direction.",
    symbols: {
      F_AB: { q: "force", meaning: "force that body A exerts on body B", show: "vec(F_AB)" },
      F_BA: { q: "force", meaning: "force that body B exerts on body A", show: "vec(F_BA)" },
    },
    constants: [],
    assumptions: ["The two forces act on different bodies, so they do not cancel each other.", "The two forces act at the same time."],
    from: [],
    derivation: "In this set's entry for Newton's law of gravitation the letters are the other way round: F₁₂ there is the force on body 1 exerted by body 2. Each entry follows the source's own section.",
    example: {
      title: "The floor's push on a professor who pushes backward on it with 150 N", where: "Section 5.5, worked example \"Getting Up to Speed: Choosing the Correct System\"",
      given: { F_BA: [-150, "N"] }, find: "F_AB", answer: [150, "N"], sig: 3,
      note: "A is the floor and B is the professor. The source gives the sizes and says which way each force points; here forward is positive, so the backward push is negative.",
    },
    source: { ref: "openstax-up1", section: "5.5 Newton's Third Law", eq: "5.10", url: UP1 + "5-5-newtons-third-law" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "hookes-law", name: "Hooke's law", aka: ["spring force", "F = −kx"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 1,
    formula: "vec(F) = -k*vec(x)",
    calc: { formula: "F = -k*x", note: "The calculator works along the length of the spring: F and x are positive in one direction and negative in the other." },
    statement: "A stretched or squeezed spring pulls or pushes back towards its relaxed length. The force grows in step with the stretch: twice the stretch gives twice the force.",
    symbols: {
      F: { q: "force", meaning: "force that the spring exerts", show: "vec(F)" },
      k: { q: "spring-constant", meaning: "spring constant: how stiff the spring is", min: 0 },
      x: { q: "position", meaning: "displacement of the end of the spring from where it is when the spring is relaxed", show: "vec(x)" },
    },
    constants: [],
    assumptions: ["The displacement is measured from the relaxed position of the spring, where x = 0.", "The spring is perfectly elastic: that is what sections 7.1 and 8.1 of the source call a spring that obeys this law. Section 12.4 says that such a proportion holds only up to a limit."],
    from: [],
    source: { ref: "openstax-up1", section: "5.6 Common Forces", eq: "5.11", url: UP1 + "5-6-common-forces" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "static-friction-maximum", name: "Maximum static friction", aka: [], kind: "law", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 1,
    formula: "f_s_max = mu_s*N",
    statement: "The strongest grip friction can give before two surfaces start to slide. Below this limit, static friction is only as large as the push it resists.",
    symbols: {
      f_s_max: { q: "force", meaning: "largest possible size of the static friction force", min: 0 },
      mu_s: { q: "friction-coefficient", meaning: "coefficient of static friction for the two surfaces", min: 0 },
      N: { q: "force", meaning: "size of the normal force: the force pressing the two surfaces together, at right angles to them", min: 0 },
    },
    constants: [],
    assumptions: ["The two surfaces are not moving relative to each other.", EMPIRICAL, NOT_OILED, SIZE_ONLY],
    from: [],
    derivation: "The source's numbered equation says that the static friction force is less than or equal to μₛN. This entry gives the limit itself, which the source states just after it.",
    example: {
      title: "Largest static friction on a 20.0 kg crate on a floor", where: "Section 6.2, worked example \"Static and Kinetic Friction\"",
      given: { mu_s: [0.7, ""], N: [196, "N"] }, find: "f_s_max", answer: [137, "N"], sig: 3,
    },
    source: { ref: "openstax-up1", section: "6.2 Friction", eq: "not numbered (it follows equation 6.1, which gives the same limit as an inequality)", url: UP1 + "6-2-friction" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "kinetic-friction", name: "Kinetic friction", aka: ["sliding friction"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 1,
    formula: "f_k = mu_k*N",
    statement: "The friction force on something that is already sliding. It depends on the two materials and on how hard they are pressed together, but not on the area in contact.",
    symbols: {
      f_k: { q: "force", meaning: "size of the kinetic friction force", min: 0 },
      mu_k: { q: "friction-coefficient", meaning: "coefficient of kinetic friction for the two surfaces", min: 0 },
      N: { q: "force", meaning: "size of the normal force: the force pressing the two surfaces together, at right angles to them", min: 0 },
    },
    constants: [],
    assumptions: ["The two surfaces are in contact and sliding across each other.", EMPIRICAL, NOT_OILED, SIZE_ONLY + " Its direction is opposite to the motion."],
    from: [],
    example: {
      title: "Friction on a 20.0 kg crate sliding on a floor", where: "Section 6.2, worked example \"Static and Kinetic Friction\", part (d)",
      given: { mu_k: [0.6, ""], N: [196, "N"] }, find: "f_k", answer: [118, "N"], sig: 3,
    },
    source: { ref: "openstax-up1", section: "6.2 Friction", eq: "6.2", url: UP1 + "6-2-friction" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "centripetal-force", name: "Centripetal force", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 2,
    formula: "F_c = m*v^2/r",
    statement: "The net force towards the centre that keeps an object moving in a circle. It is not a new kind of force: friction, gravity, the tension in a rope or a mixture of forces can supply it.",
    symbols: {
      F_c: { q: "force", meaning: "size of the net force towards the centre of the circle", min: 0 },
      m: { q: "mass", meaning: "mass of the object", min: 0 },
      v: { q: "velocity", meaning: "speed of the object along the circle", min: 0 },
      r: { q: "distance", meaning: "radius of the circle, or of the curve at that point", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The object moves in a circle at a constant speed.", "F_c is the net force on the object, whatever supplies it."],
    from: [
      { id: "newton-second-law-constant-mass", how: "The net force is mass times acceleration." },
      { id: "centripetal-acceleration", how: "For uniform circular motion, that acceleration is v²/r." },
    ],
    derivation: "The source prints a second form beside this one, F_c = mrω², which uses the angular velocity ω instead of the speed.",
    example: {
      title: "Force on a 900.0 kg car rounding a 500.0 m curve at 25.00 m/s", where: "Section 6.3, worked example \"What Coefficient of Friction Do Cars Need on a Flat Curve?\", part (a)",
      given: { m: [900.0, "kg"], v: [25.0, "m/s"], r: [500.0, "m"] }, find: "F_c", answer: [1125, "N"], sig: 4,
    },
    source: { ref: "openstax-up1", section: "6.3 Centripetal Force", eq: "6.3", url: UP1 + "6-3-centripetal-force" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "banked-curve-angle", name: "Ideal angle of a banked curve", aka: ["ideal banking angle"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "motion-in-a-plane", level: 2,
    formula: "theta = atan(v^2/(r*g))",
    statement: "The slope at which a road lets a vehicle take a curve at a given speed with no help from friction. Faster traffic or a tighter curve needs a steeper slope, and the mass of the vehicle makes no difference.",
    symbols: {
      theta: { q: "angle", meaning: "angle of the road surface above the horizontal", unit: "deg", min: 0, max: RIGHT_ANGLE, exclusiveMax: true },
      v: { q: "velocity", meaning: "speed of the vehicle", min: 0 },
      r: { q: "distance", meaning: "radius of the curve", min: 0, exclusiveMin: true },
      g: { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "There is no friction between the tyres and the road. The only forces on the vehicle are its weight and the push of the road at right angles to its surface.",
      "The vehicle moves at a constant speed and does not leave the road surface.",
    ],
    from: [
      { id: "centripetal-force", how: "The horizontal part of the road's push is the whole centripetal force: N sin θ = mv²/r." },
      { id: "weight", how: "The vertical part of the road's push balances the weight: N cos θ = mg." },
    ],
    derivation: "Putting N = mg/cos θ into the horizontal equation gives tan θ = v²/(rg); the mass cancels. N is the normal force, the push of the road at right angles to its surface, which does not have an entry of its own in this set.",
    example: {
      title: "Ideal speed on a 100.0 m curve banked at 31.0°", where: "Section 6.3, worked example \"What Is the Ideal Speed to Take a Steeply Banked Tight Curve?\"",
      given: { theta: [31.0, "deg"], r: [100.0, "m"], g: [9.8, "m/s^2"] }, find: "v", answer: [24.3, "m/s"], sig: 3,
      note: "The source gives tan 31.0° as 0.6009 but prints 0.609 in its last line. Its answer matches 0.6009.",
    },
    source: { ref: "openstax-up1", section: "6.3 Centripetal Force", eq: "6.4", url: UP1 + "6-3-centripetal-force" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "drag-force", name: "Drag force", aka: ["air drag"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 1,
    formula: "F_D = (1/2)*C*rho*A*v^2",
    statement: "The force with which air or another fluid resists an object moving through it. It grows with the square of the speed, so twice the speed means four times the drag.",
    symbols: {
      F_D: { q: "force", meaning: "size of the drag force, which acts against the motion", min: 0 },
      C: { q: "drag-coefficient", meaning: "drag coefficient of the object", min: 0 },
      rho: { q: "density", meaning: "density of the fluid", min: 0 },
      A: { q: "area", meaning: "area of the object that faces the fluid", min: 0 },
      v: { q: "velocity", meaning: "speed of the object in the fluid", min: 0 },
    },
    constants: [],
    assumptions: [
      "The object is fairly large and not moving too slowly, like a cyclist, a car or a baseball.",
      "It does not hold for an object that is very small or very slow, or that is in a medium denser than air. The source then uses Stokes' law.",
      "The drag coefficient is treated as constant, although it can depend on the speed. Its value is found by experiment.",
    ],
    from: [],
    source: { ref: "openstax-up1", section: "6.4 Drag Force and Terminal Speed", eq: "6.5", url: UP1 + "6-4-drag-force-and-terminal-speed" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "terminal-speed", name: "Terminal speed", aka: ["terminal velocity"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 2,
    formula: "v_T = sqrt(2*m*g/(rho*C*A))",
    statement: "The steady speed a falling object reaches when the drag on it has grown as large as its weight. From then on it falls without speeding up.",
    symbols: {
      v_T: { q: "velocity", meaning: "terminal speed", min: 0 },
      m: { q: "mass", meaning: "mass of the falling object", min: 0 },
      g: { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0 },
      rho: { q: "density", meaning: "density of the fluid the object falls through", min: 0, exclusiveMin: true },
      C: { q: "drag-coefficient", meaning: "drag coefficient of the object", min: 0, exclusiveMin: true },
      A: { q: "area", meaning: "area of the object that faces the fluid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The drag force grows with the square of the speed, so the limits of the drag formula apply here too.",
      "Gravity and drag are the only forces. The small upward push of the air (the buoyant force) is ignored.",
      "The object has been falling long enough for its speed to have become steady.",
    ],
    from: [
      { id: "newton-second-law-constant-mass", how: "At a steady speed there is no acceleration, so the net force is zero." },
      { id: "weight", how: "The downward force is the weight, mg." },
      { id: "drag-force", how: "Set the drag, ½CρAv², equal to the weight and solve for the speed." },
    ],
    example: {
      title: "Terminal speed of an 85 kg skydiver falling spread out", where: "Section 6.4, worked example \"Terminal Velocity of a Skydiver\"",
      given: { m: [85, "kg"], g: [9.8, "m/s^2"], rho: [1.21, "kg/m^3"], C: [1.0, ""], A: [0.7, "m^2"] }, find: "v_T", answer: [44, "m/s"], sig: 2,
    },
    source: { ref: "openstax-up1", section: "6.4 Drag Force and Terminal Speed", eq: "not numbered (in the text under \"Terminal Velocity\")", url: UP1 + "6-4-drag-force-and-terminal-speed" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "stokes-law", name: "Stokes' law", aka: [], kind: "law", form: "calculable",
    subject: "mechanics", topic: "common-forces", level: 1,
    formula: "F_s = 6*pi*r*eta*v",
    statement: "The drag on a small ball moving slowly through a fluid. It grows in step with the speed, not with the square of the speed.",
    symbols: {
      F_s: { q: "force", meaning: "size of the drag force on the ball", min: 0 },
      r: { q: "distance", meaning: "radius of the ball", min: 0 },
      eta: { q: "viscosity", meaning: "viscosity of the fluid", min: 0 },
      v: { q: "velocity", meaning: "speed of the ball in the fluid", min: 0 },
    },
    constants: [],
    assumptions: [
      "The object is a sphere.",
      "The object is very small, or moves very slowly, or is in a medium denser than air. The source gives microorganisms, pollen and dust as examples.",
    ],
    from: [],
    source: { ref: "openstax-up1", section: "6.4 Drag Force and Terminal Speed", eq: "6.6", url: UP1 + "6-4-drag-force-and-terminal-speed" },
    checks: { reread: REREAD_2 },
  },
];
