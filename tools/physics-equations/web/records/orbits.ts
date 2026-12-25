// Mechanics: orbits. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const S134 = { ref: "openstax-up1", section: "13.4 Satellite Orbits and Energy", url: UP1 + "13-4-satellite-orbits-and-energy" };
const INSIDE_EARTH = { value: 6.356e6, text: "This is less than Earth's radius (6356 km at the pole, where it is smallest, in a problem in the source's section 13.2). The formula does not hold inside Earth." };
const CIRCLE = "The orbit is a circle.";
const ONLY_GRAVITY = "Earth's gravity is the only force on the satellite.";
const LIGHT = "The satellite's mass is much smaller than Earth's, so it goes round the centre of Earth.";
const OTHER_BODY = "For an orbit around another body, use the mass of that body instead of Earth's.";

export const ORBITS: Entry[] = [
  {
    id: "orbital-speed", name: "Orbital speed", aka: ["orbital velocity"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 2,
    formula: "v_orbit = sqrt(G*M_E/r)",
    statement: "The speed a satellite needs to stay in a circular orbit at a given distance from the centre of Earth. The farther out it is, the slower it goes, and its own mass makes no difference.",
    symbols: {
      v_orbit: { q: "velocity", meaning: "speed of the satellite in its orbit", min: 0 },
      M_E: { q: "mass", meaning: "mass of Earth", min: 0 },
      r: { q: "distance", meaning: "radius of the orbit, measured from the centre of Earth", min: 0, exclusiveMin: true, warnBelow: INSIDE_EARTH },
    },
    constants: ["G"],
    assumptions: [CIRCLE, ONLY_GRAVITY, LIGHT, OTHER_BODY],
    from: [
      { id: "gravitation", how: "Earth pulls the satellite with the force GmM_E/r²." },
      { id: "newton-second-law-constant-mass", how: "That force equals the satellite's mass times its acceleration." },
      { id: "centripetal-acceleration", how: "In a circular orbit the acceleration is v²/r. The satellite's mass cancels." },
    ],
    example: {
      title: "Speed of the International Space Station", where: "Section 13.4, worked example \"The International Space Station\"",
      given: { M_E: [5.96e24, "kg"], r: [6.76e6, "m"] }, constants: { G: 6.67e-11 }, find: "v_orbit", answer: [7.67e3, "m/s"], sig: 3,
      note: "r is Earth's radius plus the height of the orbit, as the source writes them here: 6.36 × 10⁶ m + 4.00 × 10⁵ m.",
    },
    source: { ...S134, eq: "13.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "orbital-period", name: "Orbital period", aka: ["period of a circular orbit"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 2,
    formula: "T = 2*pi*sqrt(r^3/(G*M_E))",
    statement: "The time a satellite takes to go once around Earth in a circular orbit. Higher orbits take longer.",
    symbols: {
      T: { q: "period", meaning: "period: the time for one complete orbit", min: 0 },
      r: { q: "distance", meaning: "radius of the orbit, measured from the centre of Earth", min: 0, exclusiveMin: true, warnBelow: INSIDE_EARTH },
      M_E: { q: "mass", meaning: "mass of Earth", min: 0, exclusiveMin: true },
    },
    constants: ["G"],
    assumptions: [CIRCLE, ONLY_GRAVITY, LIGHT, OTHER_BODY],
    from: [
      { id: "circular-motion-speed", how: "The satellite covers the distance around its orbit once per period, so its speed is 2πr/T." },
      { id: "orbital-speed", how: "Set that equal to the speed the orbit needs and solve for T." },
    ],
    example: {
      title: "Period of the International Space Station", where: "Section 13.4, worked example \"The International Space Station\"",
      given: { r: [6.77e6, "m"], M_E: [5.96e24, "kg"] }, constants: { G: 6.67e-11 }, find: "T", answer: [5.55e3, "s"], sig: 3,
      note: "r is Earth's radius plus the height of the orbit, as the source writes them here: 6.37 × 10⁶ m + 4.00 × 10⁵ m. For the speed, the same example uses 6.36 × 10⁶ m.",
    },
    source: { ...S134, eq: "13.8" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "orbit-energy", name: "Energy of a circular orbit", aka: ["total energy in a circular orbit"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 2,
    formula: "E = -G*m*M_E/(2*r)",
    statement: "The kinetic energy plus the potential energy of a satellite in a circular orbit. The total is negative, which means that the satellite is bound to Earth.",
    symbols: {
      E: { q: "energy", meaning: "total energy: kinetic plus gravitational potential energy", max: 0 },
      m: { q: "mass", meaning: "mass of the satellite", min: 0 },
      M_E: { q: "mass", meaning: "mass of Earth", min: 0 },
      r: { q: "distance", meaning: "radius of the orbit, measured from the centre of Earth", min: 0, exclusiveMin: true, warnBelow: INSIDE_EARTH },
    },
    constants: ["G"],
    assumptions: [CIRCLE, ONLY_GRAVITY, "The potential energy is taken to be zero when the satellite and Earth are infinitely far apart.", "The satellite is treated as much lighter than Earth. The source adds, without proof, that the result also holds for any two masses in circular orbits around their common centre of mass, with r the distance between them."],
    from: [
      { id: "gravitation", how: "Earth pulls the satellite with the force GmM_E/r²." },
      { id: "newton-second-law-constant-mass", how: "That force equals the satellite's mass times its acceleration." },
      { id: "centripetal-acceleration", how: "The acceleration is v²/r, so mv² = GmM_E/r." },
      { id: "kinetic-energy", how: "Half of that, ½mv² = GmM_E/(2r), is the kinetic energy." },
      { id: "gravitational-potential-energy", how: "Add the potential energy, −GmM_E/r." },
    ],
    derivation: "The kinetic energy is half the size of the potential energy, so half of the negative potential energy is left.",
    example: {
      title: "Total energy of a 9000 kg Soyuz vehicle in the orbit of the International Space Station", where: "Section 13.4, worked example \"Energy Required to Orbit\"",
      given: { m: [9000, "kg"], M_E: [5.96e24, "kg"], r: [6.76e6, "m"] }, constants: { G: 6.67e-11 }, find: "E", answer: [-2.65e11, "J"], sig: 3,
      note: "r is Earth's radius plus the height of the orbit, as the source writes them here: 6.36 × 10⁶ m + 4.00 × 10⁵ m.",
    },
    source: { ...S134, eq: "13.9" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "keplers-third-law", name: "Kepler's third law", aka: [], kind: "law", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 2,
    formula: "T^2 = 4*pi^2/(G*M)*a^3",
    statement: "The square of the time an orbit takes grows with the cube of the size of the orbit. It holds for elliptical orbits as well as circular ones.",
    symbols: {
      T: { q: "period", meaning: "period: the time for one complete orbit", min: 0 },
      M: { q: "mass", meaning: "mass of the large body being orbited", min: 0, exclusiveMin: true },
      a: { q: "distance", meaning: "semi-major axis of the orbit: half the sum of its nearest and farthest distances from the large body. For a circle this is the radius", min: 0 },
    },
    constants: ["G"],
    assumptions: ["The orbit is closed: an ellipse or a circle.", "The orbiting body's mass is much smaller than that of the body it orbits."],
    from: [{ id: "orbital-period", how: "For a circular orbit the semi-major axis is the radius, and the law turns into the period of a circular orbit." }],
    derivation: "Kepler found his laws from Tycho Brahe's measurements of the planets. The source derives this one for circular orbits only and gives the form for ellipses without proof.",
    example: {
      title: "Semi-major axis of the orbit of Halley's comet, which returns every 75.3 years", where: "Section 13.5, worked example \"Orbit of Halley's Comet\"",
      given: { T: [27484.5, "d"], M: [2.0e30, "kg"] }, constants: { G: 6.67e-11 }, find: "a", answer: [2.67e12, "m"], sig: 3,
      note: "The source counts 365 days in a year, so 75.3 years is 27 484.5 days.",
    },
    source: { ref: "openstax-up1", section: "13.5 Kepler's Laws of Planetary Motion", eq: "13.11", url: UP1 + "13-5-keplers-laws-of-planetary-motion" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "schwarzschild-radius", name: "Schwarzschild radius", aka: ["event horizon of a black hole"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 3,
    formula: "R_S = 2*G*M/c^2",
    statement: "A mass squeezed into a ball of less than this radius collapses into a black hole. Nothing that passes inside this radius can escape, not even light.",
    symbols: {
      R_S: { q: "distance", meaning: "Schwarzschild radius", min: 0 },
      M: { q: "mass", meaning: "mass of the object", min: 0 },
    },
    constants: ["G", "c"],
    assumptions: ["It comes from Einstein's general theory of relativity, in the solution found by Karl Schwarzschild. Newton's law of gravitation does not hold for gravity this strong."],
    from: [],
    derivation: "The source gives the result without deriving it, because the mathematics of general relativity is beyond its scope. Setting the escape speed equal to the speed of light gives the same formula, but the source calls that a lucky accident that rests on several incorrect assumptions, so no link is drawn here.",
    example: {
      title: "Schwarzschild radius of the Sun", where: "Section 13.7, worked example \"Calculating the Schwarzschild Radius\"",
      given: { M: [1.99e30, "kg"] }, constants: { G: 6.67e-11, c: 3.0e8 }, find: "R_S", answer: [2.95e3, "m"], sig: 3,
    },
    source: { ref: "openstax-up1", section: "13.7 Einstein's Theory of Gravity", eq: "13.12", url: UP1 + "13-7-einsteins-theory-of-gravity" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "orbit-conic-section", name: "Shape of an orbit", aka: ["conic section", "orbit equation", "Kepler's first law, for an ellipse"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "gravitation", level: 3,
    formula: "alpha/r = 1 + e*cos(theta)",
    statement: "Every path under the gravity of one large mass is a circle, an ellipse, a parabola or a hyperbola. One number, the eccentricity e, says which: 0 is a circle, below 1 an ellipse, exactly 1 a parabola, and above 1 a hyperbola.",
    symbols: {
      alpha: { q: "distance", meaning: "constant of the orbit, a length. For a circle it is the radius", min: 0, exclusiveMin: true },
      r: { q: "distance", meaning: "distance between the orbiting body and the large mass, such as a planet and the Sun", min: 0, exclusiveMin: true },
      e: { q: "eccentricity", meaning: "eccentricity of the orbit", min: 0 },
      theta: { q: "angle", meaning: "angle of the orbiting body, seen from the large mass and measured from the direction of the closest point of the orbit. Both halves of the orbit are alike, so 0° to 180° is enough", unit: "deg", min: 0, max: Math.PI },
    },
    constants: [],
    assumptions: [
      "Gravity between the two bodies, which weakens with the square of the distance, is the only force.",
      "The orbiting body is much lighter than the other, which stays at rest. The source adds that for any two masses each one follows such a curve, with the centre of mass of the two at the focus.",
    ],
    from: [
      { id: "gravitation", how: "The force on the orbiting body falls off with the square of the distance." },
      { id: "newton-second-law-constant-mass", how: "The source says that this law combined with that force gives a conic section as the path of any satellite. It does not show the steps." },
    ],
    derivation: "The constants α and e follow from the total energy and the angular momentum of the orbiting body. A negative total energy gives a closed orbit, a circle or an ellipse. Zero total energy gives a parabola and positive total energy a hyperbola: on these the body passes only once. Kepler found from measurements that the planets move along ellipses with the Sun at a focus.",
    simplifications: [
      {
        title: "Circular orbit", text: "Take the eccentricity as zero. The distance r is then the same all the way round.",
        set: { e: [0, ""] }, result: "alpha/r = 1",
        ref: "openstax-up1", where: "Section 13.5, text after equation 13.10",
      },
    ],
    source: { ref: "openstax-up1", section: "13.5 Kepler's Laws of Planetary Motion", eq: "13.10", url: UP1 + "13-5-keplers-laws-of-planetary-motion" },
    checks: { reread: REREAD_2 },
  },
];
