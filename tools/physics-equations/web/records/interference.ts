// Interference and diffraction. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S31 = { ref: "openstax-up3", section: "3.1 Young's Double-Slit Interference", url: UP3 + "3-1-youngs-double-slit-interference" };
const S32 = { ref: "openstax-up3", section: "3.2 Mathematics of Interference", url: UP3 + "3-2-mathematics-of-interference" };
const S34 = { ref: "openstax-up3", section: "3.4 Interference in Thin Films", url: UP3 + "3-4-interference-in-thin-films" };
const S35 = { ref: "openstax-up3", section: "3.5 The Michelson Interferometer", url: UP3 + "3-5-the-michelson-interferometer" };
const S41 = { ref: "openstax-up3", section: "4.1 Single-Slit Diffraction", url: UP3 + "4-1-single-slit-diffraction" };
const S42 = { ref: "openstax-up3", section: "4.2 Intensity in Single-Slit Diffraction", url: UP3 + "4-2-intensity-in-single-slit-diffraction" };
const S44 = { ref: "openstax-up3", section: "4.4 Diffraction Gratings", url: UP3 + "4-4-diffraction-gratings" };
const S45 = { ref: "openstax-up3", section: "4.5 Circular Apertures and Resolution", url: UP3 + "4-5-circular-apertures-and-resolution" };
const S46 = { ref: "openstax-up3", section: "4.6 X-Ray Diffraction", url: UP3 + "4-6-x-ray-diffraction" };

const RIGHT_ANGLE = Math.PI / 2;
const COHERENT = "The two waves are coherent: they have the same wavelength and start out in step.";
const ONE_COLOUR = "The light has a single wavelength.";
const FAR_SCREEN = "The screen is much further away than the slits are apart, so that the two paths to a point on it are nearly parallel.";
const NARROW = "The slits are very narrow. Wider slits keep the bright and dark lines in the same places, but change how bright they are.";
const SIDES = "Positive and negative values of m and θ stand for the two sides of the centre.";
const ANGLE = "angle from the original direction of the beam";
const LARGEST = "A sine cannot be more than 1, so there is a highest order: the largest whole number that is not more than d/λ.";
const HEAD_ON = "The light falls on the film at right angles to its surface.";
const FLIP = "A reflection turns the wave over (a shift of half a wavelength) when the material behind the surface has a larger refractive index than the one in front. Otherwise it does not.";
const IN_FILM = "wavelength of the light inside the film, λ divided by n";
const SEVERAL_WIDTHS = "The light level rises and falls through several maxima and minima, so more than one value can fit the same numbers.";

export const INTERFERENCE: Entry[] = [
  {
    id: "constructive-interference", name: "Constructive interference", aka: ["path difference for a bright place"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "Delta_l = m*lambda",
    statement: "Two waves that start in step strengthen each other where one has travelled a whole number of wavelengths further than the other. Crest then meets crest.",
    symbols: {
      Delta_l: { q: "position", meaning: "path difference: how much further one wave has travelled than the other", unit: "nm" },
      m: { q: "interference-order", meaning: "order: any whole number (0, ±1, ±2, …)", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of both waves", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [COHERENT, "The wavelength is the one in the material that the waves travel through."],
    from: [{ id: "interference-amplitude", how: "The two waves add up. A path longer by whole wavelengths leaves them in step, and two equal waves in step make one that is twice as high." }],
    derivation: "The source argues in words and pictures: the amplitudes of the waves add, and the waves arrive crest to crest. It does not write out the sum here.",
    source: { ...S31, eq: "3.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "destructive-interference", name: "Destructive interference", aka: ["path difference for a dark place"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "Delta_l = (m + 1/2)*lambda",
    statement: "Two waves that start in step cancel each other where one has travelled half a wavelength further than the other, or one and a half, and so on. Crest then meets trough.",
    symbols: {
      Delta_l: { q: "position", meaning: "path difference: how much further one wave has travelled than the other", unit: "nm" },
      m: { q: "interference-order", meaning: "order: any whole number (0, ±1, ±2, …)", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of both waves", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [COHERENT, "The two waves are equally strong. Otherwise they do not cancel completely.", "The wavelength is the one in the material that the waves travel through."],
    from: [{ id: "interference-amplitude", how: "The two waves add up. A path longer by half a wavelength puts them half a cycle out of step, and two equal waves then add up to nothing." }],
    derivation: "The source argues in words and pictures: the amplitudes of the waves add, and the waves arrive crest to trough. It does not write out the sum here.",
    source: { ...S31, eq: "3.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "double-slit-maxima", name: "Bright lines of a double slit", aka: ["Young's double-slit experiment", "double-slit interference"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "d*sin(theta) = m*lambda",
    statement: "Light that passes through two narrow slits makes a row of bright and dark lines on a screen. This gives the directions of the bright lines. The closer the slits are, the further apart the lines.",
    symbols: {
      d: { q: "slit-separation", meaning: "distance between the two slits", unit: "mm", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: `${ANGLE} to the bright line`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE },
      m: { q: "interference-order", meaning: "order of the bright line: 0 for the one in the centre, then ±1, ±2, …", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The light in the two slits is in step.", FAR_SCREEN, NARROW, SIDES],
    from: [{ id: "constructive-interference", how: "The light from one slit has to travel d sin θ further than that from the other. The line is bright where this is a whole number of wavelengths." }],
    derivation: `The extra distance d sin θ (equation 3.3) comes from simple trigonometry. ${LARGEST}`,
    example: {
      title: "Wavelength of a red laser from its third bright line", where: "Section 3.2, worked example \"Finding a Wavelength from an Interference Pattern\"",
      given: { d: [0.0100, "mm"], theta: [10.95, "deg"], m: [3, ""] }, find: "lambda", answer: [633, "nm"], sig: 3,
    },
    source: { ...S32, eq: "3.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "double-slit-minima", name: "Dark lines of a double slit", aka: [], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "d*sin(theta) = (m + 1/2)*lambda",
    statement: "This gives the directions in which the light from two narrow slits cancels and the screen stays dark.",
    symbols: {
      d: { q: "slit-separation", meaning: "distance between the two slits", unit: "mm", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: `${ANGLE} to the dark line`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE },
      m: { q: "interference-order", meaning: "order: a whole number. The first dark line on one side has m = 0, and the first on the other side m = −1", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The light in the two slits is in step.", FAR_SCREEN, NARROW, SIDES],
    from: [{ id: "destructive-interference", how: "The light from one slit has to travel d sin θ further than that from the other. The two cancel where this is a half wavelength more than a whole number of them." }],
    derivation: "The extra distance d sin θ (equation 3.3) comes from simple trigonometry.",
    source: { ...S32, eq: "3.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "double-slit-fringe-position", name: "Position of the bright lines on a screen", aka: ["fringe spacing"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "y_m = m*lambda*D/d",
    statement: "This gives the places of the bright lines of a double slit on the screen. They are evenly spaced. A screen further away spreads them out, and slits further apart bring them closer together.",
    symbols: {
      y_m: { q: "position", meaning: "distance on the screen from the central bright line to bright line number m", unit: "cm" },
      m: { q: "interference-order", meaning: "order of the bright line: 0 for the one in the centre, then ±1, ±2, …", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
      D: { q: "distance", meaning: "distance from the slits to the screen", min: 0, exclusiveMin: true },
      d: { q: "slit-separation", meaning: "distance between the two slits", unit: "mm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The angle is small, so that its sine and its tangent are nearly equal.", ONE_COLOUR, "The light in the two slits is in step.", NARROW],
    from: [{ id: "double-slit-maxima", how: "For a small angle, sin θ is close to tan θ, which is y_m/D. Putting that into d sin θ = mλ gives this formula." }],
    approxOf: {
      id: "double-slit-maxima", when: "the angle is small, so that sin θ is close to tan θ",
      ref: "openstax-up3", where: "Section 3.2, text before equation 3.6",
    },
    source: { ...S32, eq: "3.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "wavelength-in-medium", name: "Wavelength inside a material", aka: ["wavelength in a medium"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "lambda_n = lambda/n",
    statement: "Light has a shorter wavelength in glass or water than in empty space. In a material with a refractive index of 1.5, it is shorter by that factor.",
    symbols: {
      lambda_n: { q: "wavelength", meaning: "wavelength of the light inside the material", unit: "nm", min: 0, exclusiveMin: true },
      lambda: { q: "wavelength", meaning: "wavelength of the same light in a vacuum", unit: "nm", min: 0, exclusiveMin: true },
      n: { q: "refractive-index", meaning: "refractive index of the material", min: 1 },
    },
    constants: [],
    assumptions: ["In air the wavelength is almost the same as in a vacuum, because the refractive index of air is very close to 1."],
    from: [{ id: "refractive-index", how: "The refractive index n says how many times slower the light is in the material. The source shortens the wavelength by the same factor." }],
    derivation: "The source states this without deriving it.",
    example: {
      title: "Red light in a soap film", where: "Section 3.4, worked example \"Soap Bubbles\", part (b), third thickness",
      given: { lambda: [650, "nm"], n: [1.333, ""] }, find: "lambda_n", answer: [488, "nm"], sig: 3,
    },
    source: { ...S34, eq: "not numbered (in the text before the first worked example)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "thin-film-whole-wavelengths", name: "Thin film: extra path of whole wavelengths", aka: ["thin-film interference"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "2*t = m*lambda_n",
    expand: { lambda_n: { entry: "wavelength-in-medium", rename: {} } },
    statement: "Light reflects from the front and from the back of a soap film or an oil slick, and the two reflections interfere. Here the light from the back has gone a whole number of wavelengths further. For a soap bubble this gives the thicknesses that look dark.",
    symbols: {
      t: { q: "distance", meaning: "thickness of the film", unit: "nm", min: 0 },
      m: { q: "interference-order", meaning: "how many wavelengths fit in the extra path: a whole number (0, 1, 2, …)", min: 0, whole: "any" },
      lambda_n: { q: "wavelength", meaning: IN_FILM, min: 0, exclusiveMin: true },
      lambda: { q: "wavelength", meaning: "wavelength of the light in a vacuum", unit: "nm", min: 0, exclusiveMin: true },
      n: { q: "refractive-index", meaning: "refractive index of the film", min: 1 },
    },
    constants: [],
    assumptions: [
      HEAD_ON,
      FLIP,
      "If exactly one of the two reflections is turned over, as for a soap film in air, the light cancels and the film looks dark. If both or neither are, the film looks bright.",
    ],
    from: [
      { id: "constructive-interference", how: "The light from the back crosses the film twice, so its extra path is 2t. If this is a whole number of wavelengths, the two reflections are in step, unless one of them was turned over." },
      { id: "destructive-interference", how: "If one of them was turned over, that adds half a wavelength, and the two cancel." },
      { id: "wavelength-in-medium", how: "The wavelength that counts is the one inside the film." },
    ],
    derivation: "The source writes the condition as a list: 2t = λₙ, 2λₙ, 3λₙ, … This entry writes it with a whole number m. A film much thinner than a wavelength is the case m = 0.",
    example: {
      title: "Thinnest soap film, apart from zero, that looks dark in red light", where: "Section 3.4, worked example \"Soap Bubbles\", part (b)",
      given: { m: [1, ""], lambda: [650, "nm"], n: [1.333, ""] }, find: "t", answer: [244, "nm"], sig: 3,
    },
    source: { ...S34, eq: "not numbered (under \"Combining Path Length Difference with Phase Change\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "thin-film-half-wavelengths", name: "Thin film: extra path of half wavelengths", aka: ["non-reflecting coating", "thin-film interference"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "2*t = (m + 1/2)*lambda_n",
    expand: { lambda_n: { entry: "wavelength-in-medium", rename: {} } },
    statement: "Here the light reflected from the back of a thin film has gone half a wavelength further than the light from the front, or one and a half, and so on. For a soap bubble this gives the brightest colours. For a coating on a lens it gives the thickness that stops reflections.",
    symbols: {
      t: { q: "distance", meaning: "thickness of the film", unit: "nm", min: 0 },
      m: { q: "interference-order", meaning: "a whole number (0, 1, 2, …): 0 for the thinnest film", min: 0, whole: "any" },
      lambda_n: { q: "wavelength", meaning: IN_FILM, min: 0, exclusiveMin: true },
      lambda: { q: "wavelength", meaning: "wavelength of the light in a vacuum", unit: "nm", min: 0, exclusiveMin: true },
      n: { q: "refractive-index", meaning: "refractive index of the film", min: 1 },
    },
    constants: [],
    assumptions: [
      HEAD_ON,
      FLIP,
      "If exactly one of the two reflections is turned over, as for a soap film in air, the film looks bright. If both or neither are, as for a coating on glass with a refractive index between those of air and the glass, the light cancels.",
    ],
    from: [
      { id: "destructive-interference", how: "The light from the back crosses the film twice, so its extra path is 2t. If this is half a wavelength more than a whole number of them, the two reflections cancel, unless one of them was turned over." },
      { id: "constructive-interference", how: "If one of them was turned over, that adds another half wavelength, and the two strengthen each other." },
      { id: "wavelength-in-medium", how: "The wavelength that counts is the one inside the film." },
    ],
    derivation: "The source writes the condition as a list: 2t = λₙ/2, 3λₙ/2, 5λₙ/2, … This entry writes it with a whole number m.",
    example: {
      title: "Thinnest coating that stops a camera lens reflecting 500 nm light", where: "Section 3.4, worked example \"Calculating the Thickness of a Nonreflective Lens Coating\"",
      given: { m: [0, ""], lambda: [500, "nm"], n: [1.38, ""] }, find: "t", answer: [90.6, "nm"], sig: 3,
    },
    source: { ...S34, eq: "not numbered (under \"Combining Path Length Difference with Phase Change\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "michelson-interferometer", name: "Michelson interferometer", aka: [], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "Delta_d = m*lambda_0/2",
    statement: "This instrument splits a beam of light in two and brings the halves together again. Each time one mirror moves by half a wavelength, one bright line passes by. Counting lines measures very small distances.",
    symbols: {
      Delta_d: { q: "distance", meaning: "distance that the mirror moves", unit: "nm", min: 0 },
      m: { q: "interference-order", meaning: "number of bright lines (fringes) that move past a fixed point", min: 0, whole: "any" },
      lambda_0: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "Only one of the two mirrors moves.", "Both beams pass through the same thickness of glass."],
    from: [{ id: "constructive-interference", how: "The light goes to the mirror and back, so moving the mirror by Δd changes the path by 2Δd. One bright line is replaced by the next for each whole wavelength of change." }],
    example: {
      title: "Movement for one fringe of 630 nm light", where: "Section 3.5, worked example \"Precise Distance Measurements by Michelson Interferometer\"",
      given: { m: [1, ""], lambda_0: [630, "nm"] }, find: "Delta_d", answer: [315, "nm"], sig: 3,
    },
    source: { ...S35, eq: "3.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "single-slit-minima", name: "Dark places behind a single slit", aka: ["single-slit diffraction"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "a*sin(theta) = m*lambda",
    statement: "Light spreads out after a narrow slit and makes a wide bright band with dimmer ones on both sides. This gives the directions of the dark places between them. The narrower the slit, the more the light spreads.",
    symbols: {
      a: { q: "distance", meaning: "width of the slit", unit: "um", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: `${ANGLE} to the dark place`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE },
      m: { q: "interference-order", meaning: "order of the minimum: ±1, ±2, … It cannot be 0, because the centre is bright", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The light arrives in step across the whole width of the slit.", "The screen is very far away compared with the size of the slit.", SIDES],
    from: [{ id: "destructive-interference", how: "When the paths from the two edges of the slit differ by one wavelength, each ray has a partner half a wavelength behind it, half a slit away, and each pair cancels. The same happens at every whole number of wavelengths." }],
    derivation: "The source treats every part of the slit as a source of small waves, by Huygens's principle, which does not have an entry in this set.",
    example: {
      title: "Width of a slit from its second dark place", where: "Section 4.1, worked example \"Calculating Single-Slit Diffraction\", part (a)",
      given: { m: [2, ""], lambda: [550, "nm"], theta: [45.0, "deg"] }, find: "a", answer: [1.56, "um"], sig: 3,
    },
    source: { ...S41, eq: "4.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "single-slit-half-phase", name: "Half phase angle of a single slit", aka: ["half phase angle"], kind: "definition", form: "calculable",
    subject: "optics", topic: "interference", level: 2,
    formula: "beta = pi*a*sin(theta)/lambda",
    statement: "It says how far out of step the light from the two edges of a slit is, in a given direction. The full phase difference is twice this angle. It is used to find how bright the light is there.",
    symbols: {
      beta: { q: "phase", meaning: "half the phase difference between the light from the two edges of the slit" },
      a: { q: "distance", meaning: "width of the slit", unit: "um", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: ANGLE, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The screen is very far away compared with the size of the slit."],
    from: [{ id: "wave-number", how: "The path difference between the two edges is a sin θ. Multiplied by 2π/λ, which is the wave number, it becomes the phase difference φ. This angle is half of φ." }],
    derivation: "Equation 4.2 of the source gives the letter β to the full phase difference φ. Its worked examples, summary and list of key equations all use β for half of it, as here.",
    example: {
      title: "Half phase angle at 24.7° behind a slit 2.00 μm wide", where: "Section 4.2, worked example \"Intensity in Single-Slit Diffraction\"",
      given: { a: [2.00, "um"], theta: [24.7, "deg"], lambda: [550, "nm"] }, find: "beta", answer: [4.77, "rad"], sig: 3,
    },
    source: { ...S42, eq: "not numbered (in the section's summary; equation 4.2 defines twice this value)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "single-slit-intensity", name: "Intensity behind a single slit", aka: ["single-slit diffraction pattern"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 2,
    // The spaces keep the site's check for a hand-written "beta" label (caveats.test.ts) from taking the angle for one.
    formula: "I = I_0*(sin( beta )/beta)^2",
    expand: { beta: { entry: "single-slit-half-phase", rename: {} } },
    statement: "It gives the brightness of the light in each direction after a narrow slit. The centre is by far the brightest. The next bright band on each side has less than a twentieth of its intensity.",
    symbols: {
      I: { q: "intensity", meaning: "intensity in the direction θ", min: 0 },
      I_0: { q: "intensity", meaning: "intensity at the centre of the pattern", min: 0 },
      beta: { q: "phase", meaning: "half the phase difference between the light from the two edges of the slit, πa sin θ/λ" },
      a: { q: "distance", meaning: "width of the slit", unit: "um", min: 0, exclusiveMin: true, noSolve: SEVERAL_WIDTHS },
      theta: { q: "angle", meaning: `${ANGLE}. At exactly 0 the formula reads 0/0 and the calculator gives no answer: the intensity there is I₀`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE, noSolve: SEVERAL_WIDTHS },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true, noSolve: SEVERAL_WIDTHS },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The light arrives in step across the whole width of the slit.", "The screen is very far away compared with the size of the slit.", "The angle β is in radians."],
    from: [
      { id: "single-slit-half-phase", how: "The source draws the waves from all parts of the slit as many small arrows, each turned a little from the last. Together they bend into an arc of angle φ = 2β, and the straight line across the arc is the resulting electric field: smaller than at the centre by the factor sin β/β." },
      { id: "single-slit-amplitude", how: "This is the size of that resulting electric field." },
      { id: "intensity-electric-field", how: "The intensity grows with the square of the electric field." },
    ],
    derivation: "Where sin β is zero, but β is not, the light cancels. This gives back a sin θ = mλ for the dark places. The source's equation 4.4 writes β/2 in place of β, because equation 4.2 defines β as the full phase difference.",
    example: {
      title: "Halfway between the first two dark places of a slit 2.00 μm wide", where: "Section 4.2, worked example \"Intensity in Single-Slit Diffraction\", part (b)",
      given: { I_0: [1, "W/m^2"], a: [2.00, "um"], theta: [24.7, "deg"], lambda: [550, "nm"] }, find: "I", answer: [0.044, "W/m^2"], sig: 2,
      note: "The source gives only the ratio of the two intensities, I/I₀ = 0.044. With I₀ = 1 W/m² the answer has the same figures.",
    },
    source: { ...S42, eq: "4.4 (in the form printed in the section's summary)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "diffraction-grating", name: "Diffraction grating", aka: ["grating equation"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "d*sin(theta) = m*lambda",
    statement: "A grating has thousands of fine, evenly spaced lines. It sends each colour of light in its own sharp directions, so it can split light into its colours and measure their wavelengths.",
    symbols: {
      d: { q: "slit-separation", meaning: "distance between neighbouring lines of the grating", unit: "um", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: `${ANGLE} to the bright line`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE },
      m: { q: "interference-order", meaning: "order of the bright line: 0 for the one in the centre, then ±1, ±2, …", whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The lines are parallel and evenly spaced, and there are very many of them.", "The light in all the slits is in step.", "The screen is far away compared with the size of the grating.", SIDES],
    from: [{ id: "double-slit-maxima", how: "Neighbouring slits have the same path difference, d sin θ, as a double slit. When it is a whole number of wavelengths, the light from every slit is in step." }],
    derivation: `With very many slits, the weaker lines between the main ones fade away and the main lines become very narrow and bright. A grating with 10 000 lines in each centimetre has d = (1 cm)/10 000. ${LARGEST}`,
    example: {
      title: "Line spacing of a grating, from light of 656.3 nm", where: "Section 4.4, check-your-understanding question on the line spacing of a grating",
      given: { theta: [11.36, "deg"], m: [1, ""], lambda: [656.3, "nm"] }, find: "d", answer: [3.332, "um"], sig: 4,
    },
    source: { ...S44, eq: "not numbered (in the section's worked example and summary)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "rayleigh-criterion", name: "Rayleigh criterion", aka: ["diffraction limit", "resolution of a telescope"], kind: "definition", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "theta = 1.22*lambda/D",
    statement: "Two stars that are too close together look like one, however good the telescope is. This is the smallest angle between them at which they can just be told apart. A wider telescope sees finer detail.",
    symbols: {
      theta: { q: "angle", meaning: "smallest angle between two points that can just be seen as two", min: 0, exclusiveMin: true },
      lambda: { q: "wavelength", meaning: "wavelength of the light, or of other electromagnetic waves", unit: "nm", min: 0, exclusiveMin: true },
      D: { q: "distance", meaning: "diameter of the opening, lens or mirror that collects the light", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The opening is round, and large compared with the wavelength.",
      "The angle is in radians.",
      "It is the best that can be done. Flaws in lenses and mirrors, and the air, can make things worse.",
    ],
    from: [],
    derivation: "Light that passes through a round opening makes a bright spot with rings around it. The source says that it can be shown that the first dark ring lies at the angle 1.22λ/D, and does not derive it. By the accepted rule, two points can just be told apart when the centre of one spot falls on the first dark ring of the other. A beam of light of diameter D also spreads out by this angle.",
    example: {
      title: "Smallest angle for the Hubble Space Telescope", where: "Section 4.5, worked example \"Calculating Diffraction Limits of the Hubble Space Telescope\", part (a)",
      given: { lambda: [550, "nm"], D: [2.40, "m"] }, find: "theta", answer: [2.80e-7, "rad"], sig: 3,
    },
    source: { ...S45, eq: "4.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "bragg-law", name: "Bragg's law", aka: ["Bragg equation", "X-ray diffraction"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 1,
    formula: "m*lambda = 2*d*sin(theta)",
    statement: "X-rays bounce off the layers of atoms in a crystal, and only at certain angles do the reflections strengthen each other. Measuring these angles shows how far apart the layers of atoms are.",
    symbols: {
      m: { q: "interference-order", meaning: "order of the maximum: 1, 2, 3, …", min: 1, whole: "any" },
      lambda: { q: "wavelength", meaning: "wavelength of the X-rays", unit: "nm", min: 0, exclusiveMin: true },
      d: { q: "distance", meaning: "distance between neighbouring planes of atoms", unit: "nm", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: "angle between the X-rays and the planes of atoms themselves, not the perpendicular to them", unit: "deg", min: 0, max: RIGHT_ANGLE, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The X-rays have a single wavelength.", "The angle is measured from the planes, unlike the angles in the laws of reflection and refraction.", "A crystal has many sets of planes, each with its own spacing, and each set has its own angles."],
    from: [
      { id: "law-of-reflection", how: "The X-rays leave each plane at the angle at which they arrived, so one angle describes both." },
      { id: "constructive-interference", how: "The ray from the next plane travels 2d sin θ further. The reflections strengthen each other when this is a whole number of wavelengths." },
    ],
    example: {
      title: "Wavelength of X-rays scattered by a salt crystal", where: "Section 4.6, worked example \"X-Ray Diffraction with Salt Crystals\"",
      given: { m: [1, ""], d: [0.252, "nm"], theta: [18.1, "deg"] }, find: "lambda", answer: [0.157, "nm"], sig: 3,
    },
    source: { ...S46, eq: "4.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "single-slit-amplitude", name: "Field amplitude behind a single slit", aka: ["amplitude in the diffraction pattern"], kind: "derived", form: "calculable",
    subject: "optics", topic: "interference", level: 2,
    formula: "E = N*Delta_E_0*(sin( beta )/beta)",
    expand: { beta: { entry: "single-slit-half-phase", rename: {} } },
    statement: "It gives the strength of the electric field of the light in each direction behind a narrow slit. At the centre all the wavelets from the slit are in step and the field is strongest. To the sides they partly cancel.",
    symbols: {
      E: { q: "electric-field", meaning: "amplitude of the total electric field in the direction θ. Where it comes out negative, only its size matters for the brightness" },
      N: { q: "number-of-wavelets", meaning: "number of equal strips into which the slit is divided, each the source of one wavelet", min: 1, whole: "any" },
      Delta_E_0: { q: "electric-field", meaning: "amplitude of the electric field of one wavelet", min: 0 },
      beta: { q: "phase", meaning: "half the phase difference between the light from the two edges of the slit, πa sin θ/λ" },
      a: { q: "distance", meaning: "width of the slit", unit: "um", min: 0, exclusiveMin: true, noSolve: SEVERAL_WIDTHS },
      theta: { q: "angle", meaning: `${ANGLE}. At exactly 0 the formula reads 0/0 and the calculator gives no answer: the amplitude there is NΔE₀`, unit: "deg", min: -RIGHT_ANGLE, max: RIGHT_ANGLE, noSolve: SEVERAL_WIDTHS },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true, noSolve: SEVERAL_WIDTHS },
    },
    constants: [],
    assumptions: [ONE_COLOUR, "The light arrives in step across the whole width of the slit.", "The slit is divided into a very large number of strips.", "The screen is very far away compared with the size of the slit.", "The angle β is in radians."],
    from: [
      { id: "single-slit-half-phase", how: "The source draws each wavelet as a small arrow, turned a little from the one before. Together they form an arc of length NΔE₀ and angle φ = 2β. The total field is the straight line from one end of the arc to the other, 2r sin(φ/2), where the radius is r = NΔE₀/φ." },
    ],
    derivation: "NΔE₀ is the amplitude at the centre of the pattern. The brightness goes with the square of the amplitude, which gives the formula for the intensity behind a single slit. The source's equation 4.3 writes β/2 in place of β, because equation 4.2 defines β as the full phase difference. Its list of key equations has the form used here.",
    source: { ...S42, eq: "4.3 (in the form printed in the chapter's list of key equations)" },
    checks: { reread: REREAD_2 },
  },
];
