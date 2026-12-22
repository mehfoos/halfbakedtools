// Reflection, refraction and polarisation of light. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S11 = { ref: "openstax-up3", section: "1.1 The Propagation of Light", url: UP3 + "1-1-the-propagation-of-light" };
const S12 = { ref: "openstax-up3", section: "1.2 The Law of Reflection", url: UP3 + "1-2-the-law-of-reflection" };
const S13 = { ref: "openstax-up3", section: "1.3 Refraction", url: UP3 + "1-3-refraction" };
const S14 = { ref: "openstax-up3", section: "1.4 Total Internal Reflection", url: UP3 + "1-4-total-internal-reflection" };
const S17 = { ref: "openstax-up3", section: "1.7 Polarization", url: UP3 + "1-7-polarization" };

const RIGHT_ANGLE = Math.PI / 2;
const NORMAL = "Both angles are measured from the perpendicular to the surface at the point where the ray meets it, not from the surface itself.";
const RAYS = "Light behaves as rays here: the objects it meets are much larger than its wavelength.";
const COLOUR = "The refractive indices are those for the wavelength of light in use. They change slightly with wavelength, which is why a prism spreads white light into colours.";

export const REFLECTION_REFRACTION: Entry[] = [
  {
    id: "refractive-index", name: "Refractive index", aka: ["index of refraction"], kind: "definition", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "n = c/v",
    statement: "Light is slower in water, glass or air than in empty space. The refractive index says how many times slower. A material in which light has half its speed has a refractive index of 2.",
    symbols: {
      n: { q: "refractive-index", meaning: "refractive index of the material", min: 1 },
      v: { q: "velocity", meaning: "speed of light in the material", min: 0, exclusiveMin: true, max: 299792458 },
    },
    constants: ["c"],
    assumptions: [
      "Light is never faster in a material than in a vacuum, so n is at least 1. In a vacuum it is exactly 1.",
      "The value of n for a material changes slightly with the wavelength of the light.",
    ],
    from: [],
    derivation: "The source adds that n is so close to 1 for gases that it is usually taken as 1, unless great precision is needed.",
    example: {
      title: "Speed of light in zircon", where: "Section 1.1, worked example \"Speed of Light in Jewelry\"",
      given: { n: [1.923, ""] }, constants: { c: 3.00e8 }, find: "v", answer: [1.56e8, "m/s"], sig: 3,
      note: "The source rounds the speed of light to 3.00 × 10⁸ m/s.",
    },
    source: { ...S11, eq: "1.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "law-of-reflection", name: "Law of reflection", aka: [], kind: "law", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "theta_r = theta_i",
    statement: "Light leaves a mirror at the same angle at which it arrived, on the other side of the perpendicular.",
    symbols: {
      theta_r: { q: "angle", meaning: "angle of reflection: between the reflected ray and the perpendicular to the surface", unit: "deg", min: 0, max: RIGHT_ANGLE },
      theta_i: { q: "angle", meaning: "angle of incidence: between the arriving ray and the perpendicular to the surface", unit: "deg", min: 0, max: RIGHT_ANGLE },
    },
    constants: [],
    assumptions: [
      NORMAL,
      "The surface is smooth compared with the wavelength of the light. A rough surface sends light in many directions, because the light meets its parts at different angles.",
      RAYS,
    ],
    from: [],
    derivation: "The source states this as a law. In section 1.6 it shows that the law fits Huygens's principle, which treats every point of a wave front as the source of a small new wave. That principle does not have an entry in this set.",
    source: { ...S12, eq: "1.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "snells-law", name: "Snell's law", aka: ["law of refraction"], kind: "law", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "n_1*sin(theta_1) = n_2*sin(theta_2)",
    statement: "Light changes direction when it passes from one material into another. Going into a material with a larger refractive index, it bends towards the perpendicular. Going the other way, it bends away from it.",
    symbols: {
      n_1: { q: "refractive-index", meaning: "refractive index of the first material", min: 1 },
      theta_1: { q: "angle", meaning: "incident angle: between the ray in the first material and the perpendicular to the surface", unit: "deg", min: 0, max: RIGHT_ANGLE },
      n_2: { q: "refractive-index", meaning: "refractive index of the second material", min: 1 },
      theta_2: { q: "angle", meaning: "refracted angle: between the ray in the second material and the perpendicular to the surface", unit: "deg", min: 0, max: RIGHT_ANGLE },
    },
    constants: [],
    assumptions: [
      NORMAL,
      COLOUR,
      "Part of the light is also reflected at the surface. The law describes the part that passes through.",
      "If the calculator finds no refracted angle, the light is all reflected: see the critical angle.",
    ],
    from: [{ id: "refractive-index", how: "Section 1.6 derives the law from the speed of light in each material, c/n₁ and c/n₂. The part of a wave front that is already in the slower material covers less distance in the same time, so the wave front turns." }],
    derivation: "Snell found the law by experiment. The derivation in section 1.6 (\"Deriving the Law of Refraction\") also needs Huygens's principle, which does not have an entry in this set.",
    example: {
      title: "Refractive index of water from the bending of a ray", where: "Section 1.3, worked example \"Determining the Index of Refraction\"",
      given: { n_1: [1.00, ""], theta_1: [30.0, "deg"], theta_2: [22.0, "deg"] }, find: "n_2", answer: [1.33, ""], sig: 3,
    },
    source: { ...S13, eq: "1.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "critical-angle", name: "Critical angle", aka: ["total internal reflection"], kind: "derived", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "theta_c = asin(n_2/n_1)",
    statement: "Light inside glass or water cannot always get out. If it meets the surface at more than the critical angle, all of it is reflected back inside. Optical fibres guide light in this way.",
    symbols: {
      theta_c: { q: "angle", meaning: "critical angle: the incident angle for which the refracted ray just runs along the surface", unit: "deg", min: 0, max: RIGHT_ANGLE },
      n_2: { q: "refractive-index", meaning: "refractive index of the material on the far side of the surface. It must be less than n₁", min: 1 },
      n_1: { q: "refractive-index", meaning: "refractive index of the material that the light is in", min: 1 },
    },
    constants: [],
    assumptions: [
      "The light is in the material with the larger refractive index: n₁ is greater than n₂. The other way round, total internal reflection cannot happen.",
      "The angle is measured from the perpendicular to the surface.",
    ],
    from: [{ id: "snells-law", how: "At the critical angle the refracted angle is 90°, and the sine of 90° is 1. Snell's law then reads n₁ sin θ_c = n₂." }],
    example: {
      title: "Critical angle for light going from water to air", where: "Section 1.4, worked example \"Determining a Critical Angle\", under \"Significance\"",
      given: { n_2: [1.00, ""], n_1: [1.333, ""] }, find: "theta_c", answer: [48.6, "deg"], sig: 3,
      note: "The refractive index of water is the one in the source's table in section 1.1.",
    },
    source: { ...S14, eq: "1.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "malus-law", name: "Malus's law", aka: ["intensity through a polarising filter"], kind: "derived", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "I = I_0*cos(theta)^2",
    statement: "A polarising filter lets through only the part of a light wave that swings along the filter's axis. Turning the filter dims polarised light, and at a right angle none gets through.",
    symbols: {
      I: { q: "intensity", meaning: "intensity of the light after the filter", min: 0 },
      I_0: { q: "intensity", meaning: "intensity of the polarised light before the filter", min: 0 },
      theta: { q: "angle", meaning: "angle between the direction of polarisation of the light and the axis of the filter", unit: "deg", min: 0, max: RIGHT_ANGLE },
    },
    constants: [],
    assumptions: [
      "The light that reaches the filter is already polarised: its electric field swings along one direction. A first filter does this to ordinary light, and halves its intensity.",
      "The filter passes all of the light that is polarised along its axis.",
      "Turning the filter the other way by the same angle gives the same intensity, so enter the angle without a sign.",
    ],
    from: [{ id: "intensity-electric-field", how: "The filter passes only the part of the electric field along its axis, whose size is E cos θ. The intensity grows with the square of the field, so it is multiplied by cos² θ." }],
    example: {
      title: "Angle that cuts the intensity by 90.0 %", where: "Section 1.7, worked example \"Calculating Intensity Reduction by a Polarizing Filter\"",
      given: { I: [0.100, "W/m^2"], I_0: [1, "W/m^2"] }, find: "theta", answer: [71.6, "deg"], sig: 3,
      note: "The source gives only the ratio of the two intensities, 0.100. Any two intensities with this ratio give the same angle.",
    },
    source: { ...S17, eq: "1.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "brewsters-angle", name: "Brewster's angle", aka: ["Brewster's law", "polarisation by reflection"], kind: "law", form: "calculable",
    subject: "optics", topic: "reflection-refraction", level: 1,
    formula: "tan(theta_b) = n_2/n_1",
    statement: "Light that reflects from water or glass at one special angle is completely polarised. Polarising sunglasses can then block the glare entirely.",
    symbols: {
      theta_b: { q: "angle", meaning: "Brewster's angle: the angle of reflection at which the reflected light is completely polarised", unit: "deg", min: 0, max: RIGHT_ANGLE, exclusiveMax: true },
      n_2: { q: "refractive-index", meaning: "refractive index of the material that reflects the light", min: 1 },
      n_1: { q: "refractive-index", meaning: "refractive index of the material in which the light arrives and is reflected", min: 1 },
    },
    constants: [],
    assumptions: ["The angle is measured from the perpendicular to the surface.", "Close to this angle the reflected light is strongly polarised, but not completely."],
    from: [{ id: "refractive-index", how: "The two materials come into the law only through their refractive indices." }],
    derivation: "The source says that the law can be shown to hold, but it does not derive it.",
    example: {
      title: "Light in air reflected from water", where: "Section 1.7, worked example \"Calculating Polarization by Reflection\", part (a)",
      given: { n_2: [1.333, ""], n_1: [1.00, ""] }, find: "theta_b", answer: [53.1, "deg"], sig: 3,
    },
    source: { ...S17, eq: "1.7" },
    checks: { reread: REREAD_2 },
  },
];
