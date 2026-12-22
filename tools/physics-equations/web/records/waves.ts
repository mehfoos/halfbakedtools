// Waves: travelling, on a string, superposed and standing. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const S161 = { ref: "openstax-up1", section: "16.1 Traveling Waves", url: UP1 + "16-1-traveling-waves" };
const S162 = { ref: "openstax-up1", section: "16.2 Mathematics of Waves", url: UP1 + "16-2-mathematics-of-waves" };
const S163 = { ref: "openstax-up1", section: "16.3 Wave Speed on a Stretched String", url: UP1 + "16-3-wave-speed-on-a-stretched-string" };
const S164 = { ref: "openstax-up1", section: "16.4 Energy and Power of a Wave", url: UP1 + "16-4-energy-and-power-of-a-wave" };
const S165 = { ref: "openstax-up1", section: "16.5 Interference of Waves", url: UP1 + "16-5-interference-of-waves" };
const S166 = { ref: "openstax-up1", section: "16.6 Standing Waves and Resonance", url: UP1 + "16-6-standing-waves-and-resonance" };
const SINE = "The wave is sinusoidal: its shape is a sine curve that keeps repeating.";
const STEADY = "The wave moves at a constant speed.";
const EVEN_STRING = "The linear density of the string is the same all along it.";
const SMALL = "Each wave is small compared with its wavelength, so that the disturbances simply add where waves overlap (the principle of superposition).";
const SAME_ENDS = "Both ends of the string behave in the same way: a node at each end (held fixed), or an antinode at each end (free to move).";
const NO_X = "The wave repeats along its length, so endless positions x fit.";
const NO_T = "The wave repeats in time, so endless times t fit.";
const NO_PHI = "A shift by one more full turn changes nothing, so endless values of φ fit.";
const NO_K = "The sine keeps repeating, so endless wave numbers k fit.";
const NO_OMEGA = "The curve keeps repeating, so endless angular frequencies ω fit.";

export const WAVES: Entry[] = [
  {
    id: "wave-speed", name: "Wave speed", aka: ["v = fλ", "v = λ/T"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "v = lambda*f",
    statement: "In the time of one full cycle a wave moves on by one wavelength. So its speed is the length of one wave times the number of waves that pass each second.",
    symbols: {
      v: { q: "velocity", meaning: "speed of the wave (not of the particles it passes through)", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength: the distance between neighbouring identical points of the wave, such as two crests", min: 0, exclusiveMin: true },
      f: { q: "frequency", meaning: "frequency: the number of waves that pass a point each second", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The wave repeats itself regularly.", STEADY, "It holds for all types of waves, such as water waves, sound and light."],
    from: [
      { id: "average-velocity", how: "Speed is distance divided by time. The wave covers one wavelength in one period, which gives v = λ/T." },
      { id: "period-frequency", how: "Replace 1/T by the frequency f." },
    ],
    derivation: "The source prints both forms in one line, v = λ/T = λf. It gives the second form again for sound, as equation 17.3.",
    example: {
      title: "Lowest frequency of a standing wave on a 2.00 m string", where: "Section 16.6, worked example \"Standing Waves on a String\", part (c)",
      given: { v: [57.15, "m/s"], lambda: [4.00, "m"] }, find: "f", answer: [14.29, "Hz"], sig: 4,
    },
    source: { ...S161, eq: "16.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-number", name: "Wave number", aka: [], kind: "definition", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "k = 2*pi/lambda",
    statement: "The wave number says how tightly packed a wave is: how many radians of its cycle fit into each metre. A short wavelength gives a large wave number.",
    symbols: {
      k: { q: "wave-number", meaning: "wave number", min: 0, exclusiveMin: true },
      lambda: { q: "wavelength", meaning: "wavelength", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SINE],
    from: [],
    derivation: "The source meets this ratio when it writes a wave as a sine: one wavelength along the wave must match one full turn, 2π, of the angle. It gives the unit as 1/m, which is the same as rad/m because a radian is a pure number.",
    example: {
      title: "Wavelength of a wave on a string with wave number 6.28 m⁻¹", where: "Section 16.2, worked example \"Characteristics of a Traveling Wave on a String\"",
      given: { k: [6.28, "rad/m"] }, find: "lambda", answer: [1.0, "m"], sig: 2,
    },
    source: { ...S162, eq: "16.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-function", name: "Wave function of a sinusoidal wave", aka: ["simple harmonic wave function", "equation of a travelling wave"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "y = A*sin(k*x - omega*t + phi)",
    statement: "It gives the height of a travelling wave at any place and any moment. At one place it goes up and down as time passes; at one moment it is a sine curve along the string.",
    symbols: {
      y: { q: "height", meaning: "displacement of the medium (such as a string) from its rest position, at position x and time t" },
      A: { q: "amplitude", meaning: "amplitude: the largest displacement", min: 0 },
      k: { q: "wave-number", meaning: "wave number, 2π divided by the wavelength", min: 0, noSolve: NO_K },
      x: { q: "position", meaning: "position along the wave", noSolve: NO_X },
      omega: { q: "angular-velocity", meaning: "angular frequency, 2π divided by the period. Positive for a wave that moves towards positive x; type it with a minus sign for a wave that moves towards negative x", noSolve: NO_OMEGA },
      t: { q: "time", meaning: "time", noSolve: NO_T },
      phi: { q: "phase", meaning: "phase shift: it sets where in its cycle the wave is at x = 0 and t = 0", noSolve: NO_PHI },
    },
    constants: [],
    assumptions: [SINE, STEADY, "The wave travels along one line, the x-axis, and its amplitude stays the same."],
    from: [
      { id: "wave-number", how: "At time zero the height is A sin(2πx/λ), so that it repeats every wavelength. The factor 2π/λ is the wave number k." },
      { id: "wave-speed", how: "In time t the whole curve moves on by vt, so x becomes x − vt. With v = λ/T, the term kvt becomes 2πt/T, which is ωt." },
      { id: "angular-frequency", how: "2π/T is the angular frequency ω." },
      { id: "shm-position", how: "The phase shift φ is added for the same reason as in simple harmonic motion: the wave need not start at height zero." },
    ],
    derivation: "The source prints kx ∓ ωt + φ, where the minus sign is for a wave that moves towards positive x and the plus sign for one that moves towards negative x. This entry writes the minus sign. A cosine works equally well, with a different phase shift.",
    source: { ...S162, eq: "16.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-speed-angular", name: "Wave speed from angular frequency and wave number", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "v = omega/k",
    statement: "The speed of a wave can be read straight from its wave function: divide the number in front of the time by the number in front of the position.",
    symbols: {
      v: { q: "velocity", meaning: "speed of the wave", min: 0 },
      omega: { q: "angular-velocity", meaning: "angular frequency of the wave", min: 0 },
      k: { q: "wave-number", meaning: "wave number", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SINE, STEADY, "It gives the speed only. The sign between kx and ωt in the wave function gives the direction."],
    from: [
      { id: "wave-speed", how: "Start from v = λ/T and multiply it by 2π/2π." },
      { id: "wave-number", how: "2π/λ is the wave number k." },
      { id: "angular-frequency", how: "2π/T is the angular frequency ω." },
    ],
    example: {
      title: "Speed of a wave read from its wave function", where: "Section 16.2, worked example \"Characteristics of a Traveling Wave on a String\"",
      given: { omega: [1.57, "rad/s"], k: [6.28, "rad/m"] }, find: "v", answer: [0.25, "m/s"], sig: 2,
    },
    source: { ...S162, eq: "16.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-equation", name: "Linear wave equation", aka: ["wave equation", "equation of a vibrating string"], kind: "derived", form: "statement",
    subject: "waves", topic: "waves", level: 3,
    formula: "pderiv2(y, x) = (1/v^2)*pderiv2(y, t)",
    statement: "It links the shape of a wave to its motion: where the wave is sharply curved, the medium accelerates strongly. A disturbance that obeys it can travel along the x-axis as a wave with speed v.",
    symbols: {
      y: { q: "height", meaning: "displacement of the medium from its rest position, which depends on both x and t" },
      x: { q: "position", meaning: "position along the wave" },
      v: { q: "velocity", meaning: "speed of the wave" },
      t: { q: "time", meaning: "time" },
    },
    constants: [],
    assumptions: [
      "The force that brings the medium back is linear: it grows in step with the displacement. This gives the equation its name.",
      "The wave moves along one line at a constant speed.",
      "The source derives it for a sinusoidal transverse wave. It says that it describes any wave or pulse of the form f(x ∓ vt), including longitudinal waves.",
    ],
    from: [
      { id: "wave-function", how: "Differentiate it twice with respect to time, which gives −Aω² sin(kx − ωt + φ), and twice with respect to position, which gives −Ak² sin(kx − ωt + φ)." },
      { id: "wave-speed-angular", how: "The ratio of the two is ω²/k², which is v²." },
    ],
    derivation: "Section 16.3 reaches an equation of the same form from the forces on a short piece of string, and compares the two to find the wave speed. If two waves each obey the equation, their sum obeys it too.",
    solved: [
      { entry: "wave-function", when: "One sinusoidal wave travelling along a line" },
      { entry: "standing-wave", when: "Two identical sinusoidal waves travelling in opposite directions" },
    ],
    source: { ...S162, eq: "16.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "linear-density", name: "Linear density", aka: ["linear mass density", "mass per length"], kind: "definition", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "mu = m/l",
    statement: "Linear density is the mass of a string divided by its length: how heavy each metre of it is. Waves travel more slowly on a heavier string if the tension is the same.",
    symbols: {
      mu: { q: "linear-density", meaning: "linear density of the string", min: 0 },
      m: { q: "mass", meaning: "mass of the string", min: 0, unit: "g" },
      l: { q: "length", meaning: "length of the string", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The mass is spread evenly, so that every piece of the string has the same linear density."],
    from: [],
    example: {
      title: "Linear density of a 2.00 m string with a mass of 70 g", where: "Section 16.4, worked example \"Power Supplied by a String Vibrator\"",
      given: { m: [0.070, "kg"], l: [2.00, "m"] }, find: "mu", answer: [0.035, "kg/m"], sig: 2,
    },
    source: { ...S163, eq: "16.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-speed-string", name: "Speed of a wave on a string", aka: ["speed of a pulse on a string under tension"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "v = sqrt(F_T/mu)",
    statement: "Waves run faster along a tighter string and slower along a heavier one. To double the speed, the tension has to be four times as large.",
    symbols: {
      v: { q: "velocity", meaning: "speed of the wave or pulse along the string", min: 0 },
      F_T: { q: "force", meaning: "tension: the force with which the string is pulled tight", min: 0 },
      mu: { q: "linear-density", meaning: "linear density: mass per length of the string", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [EVEN_STRING, "The tension is very nearly the same everywhere in the string and at all times.", "The displaced string is only slightly tilted from its rest position."],
    from: [
      { id: "newton-second-law-constant-mass", how: "Apply it to a very short piece of string. The net force on it comes from the difference in slope between its two ends, times the tension." },
      { id: "linear-density", how: "The mass of that piece is μ times its length." },
      { id: "wave-equation", how: "The result has the same form as the linear wave equation, with μ/F_T in the place of 1/v²." },
    ],
    derivation: "The source writes |v|, because the formula gives the speed and not the direction.",
    example: {
      title: "Wave speed on the high E string of a guitar", where: "Section 16.3, worked example \"The Wave Speed of a Guitar String\", part (a)",
      given: { F_T: [56.40, "N"], mu: [3.09e-4, "kg/m"] }, find: "v", answer: [427.23, "m/s"], sig: 5,
    },
    source: { ...S163, eq: "16.8" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-energy-per-wavelength", name: "Energy in one wavelength of a wave on a string", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "E_lambda = (1/2)*mu*A^2*omega^2*lambda",
    statement: "The energy held in one wavelength of a wave on a string. It grows with the square of the amplitude and with the square of the angular frequency. Half of it is kinetic energy and half is potential energy.",
    symbols: {
      E_lambda: { q: "energy", meaning: "total energy in one wavelength of the wave", min: 0 },
      mu: { q: "linear-density", meaning: "linear density of the string", min: 0 },
      A: { q: "amplitude", meaning: "amplitude of the wave", min: 0 },
      omega: { q: "angular-velocity", meaning: "angular frequency of the wave", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength", min: 0 },
    },
    constants: [],
    assumptions: [SINE, EVEN_STRING, "Each small piece of the string moves up and down in simple harmonic motion."],
    from: [
      { id: "wave-function", how: "Its rate of change with time gives the speed at which each small piece of the string moves up and down." },
      { id: "kinetic-energy", how: "Add up ½ × mass × speed² over one wavelength. The result is ¼μA²ω²λ." },
      { id: "linear-density", how: "The mass of each small piece is μ times its length." },
      { id: "elastic-potential-energy", how: "Treat each small piece like a mass on a spring, which stores ½ × spring constant × displacement²." },
      { id: "spring-angular-frequency", how: "It gives the spring constant for a small piece as its mass times ω². Added up over one wavelength, the potential energy is also ¼μA²ω²λ." },
    ],
    source: { ...S164, eq: "not numbered (in the text just before equation 16.10)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wave-power-string", name: "Average power of a wave on a string", aka: ["time-averaged power of a sinusoidal wave"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "P_ave = (1/2)*mu*A^2*omega^2*v",
    statement: "How much energy a wave carries past a point each second, on average. Twice the amplitude, or twice the frequency, means four times the power.",
    symbols: {
      P_ave: { q: "power", meaning: "power carried by the wave, averaged over time", min: 0 },
      mu: { q: "linear-density", meaning: "linear density of the string", min: 0 },
      A: { q: "amplitude", meaning: "amplitude of the wave", min: 0, unit: "cm" },
      omega: { q: "angular-velocity", meaning: "angular frequency of the wave", min: 0 },
      v: { q: "velocity", meaning: "speed of the wave along the string. It depends on μ too", min: 0 },
    },
    constants: [],
    assumptions: [SINE, STEADY, EVEN_STRING],
    from: [
      { id: "wave-energy-per-wavelength", how: "This is the energy that passes a point while one wavelength goes by." },
      { id: "average-power", how: "Divide that energy by the time it takes to pass, which is one period T." },
      { id: "wave-speed", how: "Replace λ/T by the wave speed v." },
    ],
    example: {
      title: "Power that a string vibrator gives to a wave", where: "Section 16.4, worked example \"Power Supplied by a String Vibrator\"",
      given: { mu: [0.035, "kg/m"], A: [0.040, "m"], omega: [376.80, "rad/s"], v: [50.71, "m/s"] }, find: "P_ave", answer: [201.59, "W"], sig: 5,
      note: "The angular frequency and the wave speed are the values that the source works out first. Its 376.80 rad/s takes π as 3.14; 2π × 60 Hz is 376.99 rad/s, which would give 201.79 W.",
    },
    source: { ...S164, eq: "16.10" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "intensity", name: "Intensity", aka: [], kind: "definition", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "I = P/A",
    statement: "Intensity is the power that arrives on each square metre. The same power spread over a larger area is less intense.",
    symbols: {
      I: { q: "intensity", meaning: "intensity of the wave", min: 0 },
      P: { q: "power", meaning: "power that the wave carries through the area", min: 0 },
      A: { q: "area", meaning: "area that the wave passes through", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["It is valid for any energy on the move, not only for waves.", "For a sound wave the source takes the average of the power over time (equation 17.10)."],
    from: [{ id: "power", how: "Intensity is defined from power, the rate at which the wave transfers energy." }],
    source: { ...S164, eq: "16.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "intensity-spherical", name: "Intensity of a spherical wave", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "I = P/(4*pi*r^2)",
    statement: "A wave that spreads out in all directions from its source gets weaker with distance, because the same power covers a larger and larger sphere.",
    symbols: {
      I: { q: "intensity", meaning: "intensity at distance r from the source", min: 0 },
      P: { q: "power", meaning: "power carried outwards by the whole wave", min: 0 },
      r: { q: "distance", meaning: "distance from the source: the radius of the sphere that the wave has reached", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The wave moves out from its source as a sphere, with its power spread evenly over it.", "No energy is lost on the way, for example to friction."],
    from: [{ id: "intensity", how: "Divide the power by the area of a sphere of radius r, which is 4πr²." }],
    source: { ...S164, eq: "16.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "interference-amplitude", name: "Amplitude of two waves that interfere", aka: ["superposition of two waves with a phase shift"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "A_R = 2*A*cos(phi/2)",
    statement: "Two identical waves that overlap make one wave, whose size depends on how far out of step they are. In step, they make a wave twice as high. Half a cycle out of step, they cancel.",
    symbols: {
      A_R: { q: "amplitude", meaning: "amplitude of the combined wave. For a phase difference between π and 2π the formula gives a negative value: the amplitude is then its size" },
      A: { q: "amplitude", meaning: "amplitude of each of the two waves", min: 0 },
      phi: { q: "phase", meaning: "phase difference between the two waves. One full turn, from 0 to 2π, covers every case", min: 0, max: 2 * Math.PI },
    },
    constants: [],
    assumptions: [
      "The two waves are sinusoidal and differ only in phase. They have the same amplitude, wavelength and frequency, and move in the same direction in the same medium.",
      SMALL,
    ],
    from: [{ id: "wave-function", how: "Add the wave functions A sin(kx − ωt + φ) and A sin(kx − ωt)." }],
    derivation: "The source adds the two sines with a trigonometric identity. The full result is [2A cos(φ/2)] sin(kx − ωt + φ/2). The part in square brackets does not depend on place or time, so it is the amplitude. The principle of superposition does not have an entry of its own in this set.",
    source: { ...S165, eq: "16.13 (the factor in square brackets)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "standing-wave", name: "Standing wave", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 2,
    formula: "y = 2*A*sin(k*x)*cos(omega*t)",
    statement: "Two identical waves that move in opposite directions add up to a wave that swings in place and does not travel. Some points, the nodes, never move. Halfway between them the swing is largest: up to 2A.",
    symbols: {
      y: { q: "height", meaning: "displacement of the medium from its rest position, at position x and time t" },
      A: { q: "amplitude", meaning: "amplitude of each of the two travelling waves", min: 0 },
      k: { q: "wave-number", meaning: "wave number of each wave", min: 0, noSolve: NO_K },
      x: { q: "position", meaning: "position along the wave, measured from a node", noSolve: NO_X },
      omega: { q: "angular-velocity", meaning: "angular frequency of each wave", min: 0, noSolve: NO_OMEGA },
      t: { q: "time", meaning: "time, measured from a moment when the two waves are in step", noSolve: NO_T },
    },
    constants: [],
    assumptions: ["The two waves are sinusoidal, with the same amplitude, wavelength and frequency, and they move in opposite directions.", SMALL],
    from: [{ id: "wave-function", how: "Add the wave functions A sin(kx − ωt) and A sin(kx + ωt), one for each direction." }],
    derivation: "A trigonometric identity turns the sum into one part that depends only on place and one that depends only on time. Nodes lie where sin kx = 0, which is every half wavelength. The points of largest swing, the antinodes, lie halfway between them. The principle of superposition does not have an entry of its own in this set.",
    source: { ...S166, eq: "16.14" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "standing-wave-wavelength", name: "Wavelengths of standing waves on a string", aka: ["wavelengths of the normal modes"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "lambda_n = (2/n)*L",
    statement: "Only certain waves fit on a string that is held at both ends: a whole number of half wavelengths must fill its length exactly.",
    symbols: {
      lambda_n: { q: "wavelength", meaning: "wavelength of mode n", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "mode number: how many half wavelengths fit on the string (1, 2, 3, …)", min: 1, whole: "any" },
      L: { q: "length", meaning: "length of the string between its two ends", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SAME_ENDS],
    from: [{ id: "standing-wave", how: "Its nodes are half a wavelength apart, and there must be a node at each end of the string. So the length is n half wavelengths." }],
    example: {
      title: "Wavelength of the third mode of a 2.00 m string", where: "Section 16.6, worked example \"Standing Waves on a String\" (the wavelength used for f₃)",
      given: { n: [3, ""], L: [2.00, "m"] }, find: "lambda_n", answer: [1.333, "m"], sig: 4,
    },
    source: { ...S166, eq: "16.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "standing-wave-frequency", name: "Frequencies of standing waves on a string", aka: ["normal frequencies", "harmonics of a string"], kind: "derived", form: "calculable",
    subject: "waves", topic: "waves", level: 1,
    formula: "f_n = n*(v/(2*L))",
    statement: "A string that is held at both ends rings at one lowest frequency, the fundamental, and at whole-number multiples of it. A shorter string, or one with faster waves, gives higher notes.",
    symbols: {
      f_n: { q: "frequency", meaning: "frequency of mode n. For n = 1 it is the fundamental frequency", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "mode number (1, 2, 3, …)", min: 1, whole: "any" },
      v: { q: "velocity", meaning: "speed of waves on the string", min: 0, exclusiveMin: true },
      L: { q: "length", meaning: "length of the string between its two ends", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SAME_ENDS, "The wave speed is the same for every mode, because the tension and the linear density stay the same."],
    from: [
      { id: "standing-wave-wavelength", how: "Take the wavelength of mode n, which is 2L/n." },
      { id: "wave-speed", how: "The frequency is the wave speed divided by that wavelength." },
    ],
    example: {
      title: "Lowest frequency of a 2.00 m string", where: "Section 16.6, worked example \"Standing Waves on a String\", part (c)",
      given: { n: [1, ""], v: [57.15, "m/s"], L: [2.00, "m"] }, find: "f_n", answer: [14.29, "Hz"], sig: 4,
    },
    source: { ...S166, eq: "16.16" },
    checks: { reread: REREAD_2 },
  },
];
