// Eyes and ears. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_3 } from "./readings.ts";

const CP = "https://openstax.org/books/college-physics-2e/pages/";
const S173 = { ref: "openstax-cp", section: "17.3 Sound Intensity and Sound Level", url: CP + "17-3-sound-intensity-and-sound-level" };
const S261 = { ref: "openstax-cp", section: "26.1 Physics of the Eye", url: CP + "26-1-physics-of-the-eye" };
const BIOPHYSICS = "https://github.com/troymessina/BiophysicsBioImaging";
const M3 = { ref: "messina-biophysics", section: "Topic 3, Wave Phenomenon in Hearing", url: BIOPHYSICS };
const M5 = { ref: "messina-biophysics", section: "Topic 5, Optics in Vision and Eyesight Correction", url: BIOPHYSICS };
const D34 = { ref: "tudelft-optics", section: "3.4.5 Eyeglasses", url: "https://books.open.tudelft.nl/home/catalog/book/174" };

const ONE_LENS = "The cornea and the lens of the eye are treated as one thin lens. The source calls this a good approximation.";
const SHARP = "The object is seen sharply, so its image falls on the retina.";
const LENS_AT_EYE = "The distance between the glasses and the eye is left out. If it matters, measure all distances from the lens of the glasses.";
const D_RETINA = "distance from the lens to the retina. The source calls 2.00 cm a typical value";

export const SENSES: Entry[] = [
  {
    id: "eye-power", name: "Power of the eye", aka: ["optical power of the eye", "dioptric power of the eye"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "P = 1/d_o + 1/d_i",
    statement: "This is how strongly the eye must bend light to see an object sharply. The retina stays where it is, so a nearer object needs a stronger eye.",
    symbols: {
      P: { q: "optical-power", meaning: "power of the whole eye, cornea and lens together" },
      d_o: { q: "image-distance", meaning: "distance from the eye to the object", unit: "cm", min: 0, exclusiveMin: true },
      d_i: { q: "image-distance", meaning: D_RETINA, unit: "cm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_LENS, SHARP],
    from: [
      { id: "thin-lens-equation", how: "The equation of a thin lens gives 1/f from the two distances. The image distance is the distance to the retina." },
      { id: "optical-power", how: "The power is 1/f, so P takes its place." },
    ],
    derivation: "For an object very far away 1/d_o is zero, and the power is 1/d_i alone. With the retina 2.00 cm from the lens the source finds 50.0 D for far objects.",
    example: {
      title: "Looking at something 25.0 cm away", where: "Section 26.1, worked example on the power of the eye, equation 26.8",
      given: { d_o: [25.0, "cm"], d_i: [2.00, "cm"] }, find: "P", answer: [54.0, "D"], sig: 3,
    },
    source: { ...S261, eq: "26.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "retinal-image-height", name: "Size of the image on the retina", aka: ["height of the retinal image"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "h_i = -h_o*(d_i/d_o)",
    statement: "The picture on the retina is far smaller than the object, and it is upside down. An object twice as far away makes a picture half as high.",
    symbols: {
      h_i: { q: "object-height", meaning: "height of the image on the retina. The minus sign means that it is upside down", unit: "mm" },
      h_o: { q: "object-height", meaning: "height of the object", unit: "cm" },
      d_i: { q: "image-distance", meaning: D_RETINA, unit: "cm", min: 0, exclusiveMin: true },
      d_o: { q: "image-distance", meaning: "distance from the eye to the object", unit: "cm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_LENS, SHARP],
    from: [
      { id: "linear-magnification", how: "The magnification is the height of the image divided by the height of the object." },
      { id: "lens-magnification", how: "For a thin lens the same magnification is −d_i/d_o. Set the two equal and solve for h_i." },
    ],
    example: {
      title: "A hair at arm's length", where: "Section 26.1, worked example on the size of an image on the retina, equation 26.5",
      given: { h_o: [1.20e-2, "cm"], d_i: [2.00, "cm"], d_o: [60.0, "cm"] }, find: "h_i", answer: [-4.00e-4, "cm"], sig: 3,
    },
    source: { ...S261, eq: "26.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "accommodation-power", name: "Accommodation of the eye", aka: ["accommodation power", "amplitude of accommodation"], kind: "definition", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "A = P_near - P_far",
    statement: "To look at something close, the lens of the eye becomes rounder and stronger. The accommodation is the extra power that it can add, and it becomes smaller with age.",
    symbols: {
      A: { q: "optical-power", meaning: "accommodation: the extra power that the lens can add" },
      P_near: { q: "optical-power", meaning: "power of the lens when it looks at the closest object that it can see sharply" },
      P_far: { q: "optical-power", meaning: "power of the relaxed lens, looking far away" },
    },
    constants: [],
    assumptions: ["Only the lens changes its power. The power of the cornea stays the same, so it drops out of the difference."],
    from: [{ id: "optical-power", how: "Both are powers in dioptres, so the difference is one too." }],
    derivation: "The source gives this in words, as the increase in power, with no formula. Its table of averages for age groups gives 14 D for children, 11 to 12 D at 18 to 22 years, 2 to 4 D at 45 to 50 years, and 0 to 1 D at 60 to 70 years.",
    example: {
      title: "The lens of an eye that looks from far to near", where: "Topic 5, \"Accomodation\"",
      given: { P_near: [31, "D"], P_far: [17, "D"] }, find: "A", answer: [14, "D"], sig: 2,
    },
    source: { ...M5, eq: "not numbered (in words, under \"Accomodation\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "cornea-power", name: "Power of the cornea", aka: ["refractive power of the cornea"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "P = (n_h - n_a)*(1/R)",
    statement: "Most of the bending of light in the eye happens where it enters, at the curved front of the cornea. A more strongly curved cornea, with a smaller radius, bends light more.",
    symbols: {
      P: { q: "optical-power", meaning: "power of the front surface of the eye" },
      n_h: { q: "refractive-index", meaning: "refractive index of the clear fluid behind the cornea. The source takes 1.33", min: 1 },
      n_a: { q: "refractive-index", meaning: "refractive index of what is in front of the eye. For air it is about 1.00", min: 1 },
      R: { q: "radius-of-curvature", meaning: "radius of curvature of the cornea, about 8 mm", unit: "mm", exclusiveMin: true, min: 0 },
    },
    constants: [],
    assumptions: [
      "Light is bent at one curved surface only, between the air and the fluid. The thin cornea itself is left out.",
      "The rays pass close to the axis of the eye, as in the equation for lenses.",
    ],
    from: [{ id: "lens-makers-equation", how: "The cornea has only one surface that counts, so the second radius is infinite and 1/R₂ is zero." }],
    derivation: "The source writes the equation for lenses as P = (n_lens − n_medium)(1/R₁ − 1/R₂), and prints this case with its numbers put in. It adds about 17 D for the lens of the eye, which makes about 58 D for the whole eye.",
    example: {
      title: "A cornea with a radius of 8 mm", where: "Topic 5, \"Refractive Power of the Eye\"",
      given: { n_h: [1.33, ""], n_a: [1.00, ""], R: [0.008, "m"] }, find: "P", answer: [41.25, "D"], sig: 4,
    },
    source: { ...M5, eq: "not numbered (under \"Refractive Power of the Eye\", from equation 5.6)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "nearsighted-correction", name: "Glasses for a nearsighted eye", aka: ["correction of myopia", "far point correction"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "Delta_P = -1/s",
    statement: "A nearsighted eye sees sharply only up to a certain distance, its far point. A lens with this power makes far things look as if they were at the far point. The power is negative, so the lens spreads the light.",
    symbols: {
      Delta_P: { q: "optical-power", meaning: "power that the glasses must have. It is negative", max: 0 },
      s: { q: "image-distance", meaning: "far point: the greatest distance at which the eye sees sharply without glasses", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The lens is meant for looking at objects very far away.", LENS_AT_EYE],
    from: [{ id: "eye-power", how: "The eye alone has the power 1/s + 1/s′ when it looks at its far point, with s′ the distance to the retina. For far objects the power should be 1/s′. The difference between the two is −1/s." }],
    example: {
      title: "An eye that sees sharply up to 20 cm", where: "Topic 5, \"Eyesight Problems and Correction\"",
      given: { s: [0.20, "m"] }, find: "Delta_P", answer: [-5, "D"], sig: 1,
    },
    source: { ...M5, eq: "not numbered (under \"Eyesight Problems and Correction\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "farsighted-correction", name: "Glasses for a farsighted eye", aka: ["correction of hyperopia", "near point correction", "reading glasses"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "P = 1/d_o - 1/d_near",
    statement: "A farsighted eye cannot see close things sharply. A lens with this power makes something that is held close look as if it were at the nearest distance that the eye can manage.",
    symbols: {
      P: { q: "optical-power", meaning: "power that the glasses must have" },
      d_o: { q: "image-distance", meaning: "distance at which the person wants to see sharply. The source takes 25 cm", unit: "cm", min: 0, exclusiveMin: true },
      d_near: { q: "image-distance", meaning: "near point: the smallest distance at which the eye sees sharply without glasses", unit: "cm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The eye and the glasses are each treated as a single thin lens.", LENS_AT_EYE],
    from: [
      { id: "thin-lens-equation", how: "The lens must turn an object at d_o into an image at the near point, on the same side as the object. Such an image distance is negative, which gives the minus sign." },
      { id: "optical-power", how: "The power is 1/f." },
    ],
    derivation: "The source counts distances in front of the eye as negative, so it puts in −25 cm and −125 cm. Here both distances are positive.",
    example: {
      title: "Glasses for a near point of 125 cm", where: "Section 3.4.5, part b, equation 3.6",
      given: { d_o: [25, "cm"], d_near: [125, "cm"] }, find: "P", answer: [3.2, "D"], sig: 2,
    },
    source: { ...D34, eq: "3.6" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "visual-acuity-distance", name: "Smallest detail that the eye can separate", aka: ["visual acuity", "resolving angle of the eye"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "tan(theta) = x/L",
    statement: "Two points look like one when the angle between them, seen from the eye, is too small. An eye that reads the 20/20 line of an eye chart separates points one sixtieth of a degree apart. This formula turns the angle into a distance.",
    symbols: {
      theta: { q: "angle", meaning: "angle between the two points, seen from the eye. At the limit of an eye with 20/20 vision it is 2.9 × 10⁻⁴ rad", min: 0, max: Math.PI / 2, exclusiveMin: true, exclusiveMax: true },
      x: { q: "distance", meaning: "distance between the two points", unit: "cm", min: 0 },
      L: { q: "distance", meaning: "distance from the eye to the points", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The line between the two points is at right angles to the line of sight.", "The limit of one sixtieth of a degree is that of an eye with 20/20 vision. Other eyes have other limits."],
    from: [],
    derivation: "This is a result of mathematics: x and L are the two short sides of a right-angled triangle, and θ is the angle at the eye.",
    example: {
      title: "Two lights 1 cm apart", where: "Topic 5, \"Visual Acuity\"",
      given: { theta: [2.9e-4, "rad"], x: [1, "cm"] }, find: "L", answer: [34, "m"], sig: 2,
    },
    source: { ...M5, eq: "not numbered (under \"Visual Acuity\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "retinal-spot-size", name: "Smallest spot of light on the retina", aka: ["diffraction limit of the eye"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 2,
    formula: "D = 1.22*lambda/theta",
    statement: "Even a perfect eye cannot bring light to a point, because light spreads when it passes the pupil. The spot is smaller when the light comes in as a wider cone or has a shorter wavelength.",
    symbols: {
      D: { q: "distance", meaning: "size of the spot into which the light comes together", unit: "um", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0 },
      theta: { q: "angle", meaning: "half of the angle of the cone of light behind the pupil, in radians. It is about the diameter of the pupil divided by twice its distance to the retina", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The angle is small, so that it is about equal to its tangent.", "The eye brings the light together perfectly. Only the spreading of light at the pupil is counted."],
    from: [{ id: "rayleigh-criterion", how: "Light that leaves an opening of size D spreads by the angle θ = 1.22λ/D. Run backwards, light that comes together in a cone of half angle θ makes a spot of size D." }],
    derivation: "Two spots can just be told apart when the edge of one lies on the middle of the other, so the smallest separation is D/2. For a pupil of 1.5 mm and light of 500 nm the numbers of the source give a spot of about 12 µm, and so a smallest separation of 6 µm.",
    source: { ...M5, eq: "5.7" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "sound-level-difference", name: "Difference between two sound levels", aka: ["decibel change", "relative sound level"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "beta_2 - beta_1 = 10*log10(I_2/I_1)",
    statement: "The difference in decibels depends only on how many times as intense one sound is as the other. Ten times the intensity is always 10 dB more, and twice the intensity is about 3 dB more.",
    symbols: {
      beta_2: { q: "sound-level", meaning: "level of the second sound" },
      beta_1: { q: "sound-level", meaning: "level of the first sound" },
      I_2: { q: "intensity", meaning: "intensity of the second sound", min: 0, exclusiveMin: true },
      I_1: { q: "intensity", meaning: "intensity of the first sound", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["Both levels are measured from the same reference intensity."],
    from: [{ id: "sound-intensity-level", how: "Write the level of each sound and subtract. The reference intensity I₀ drops out, because log b − log a = log(b/a)." }],
    derivation: "For an intensity ratio of 2.00 the source finds a difference of 3.01 dB (its equation 17.19).",
    source: { ...S173, eq: "17.18" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "ear-canal-resonance", name: "Resonance of the ear canal", aka: ["most sensitive frequency of the ear"], kind: "derived", form: "calculable",
    subject: "biology", topic: "senses", level: 1,
    formula: "f = v/(4*L)",
    statement: "The ear canal is a short tube that is closed at the eardrum. Like an organ pipe, it makes sounds of certain pitches stronger. This formula gives the lowest of them, which is close to the pitch that people hear best.",
    symbols: {
      f: { q: "frequency", meaning: "lowest frequency at which the ear canal resonates", min: 0 },
      v: { q: "velocity", meaning: "speed of sound in the air of the ear canal. The source writes c and takes 350 m/s", min: 0 },
      L: { q: "length", meaning: "length of the ear canal, about 2.5 cm", unit: "cm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The ear canal is treated as an even tube, open at one end and closed at the eardrum. Its real shape is not even."],
    from: [
      { id: "tube-closed-wavelength", how: "At the lowest resonance one quarter of a wavelength fits in the tube, so λ = 4L." },
      { id: "wave-speed", how: "The frequency is the speed of sound divided by the wavelength." },
    ],
    derivation: "The next resonance has three times this frequency.",
    example: {
      title: "An ear canal 2.5 cm long", where: "Topic 3, text after equation 3.8",
      given: { v: [350, "m/s"], L: [0.025, "m"] }, find: "f", answer: [3500, "Hz"], sig: 2,
    },
    source: { ...M3, eq: "not numbered (in the text after equation 3.8)" },
    checks: { reread: REREAD_3 },
  },
];
