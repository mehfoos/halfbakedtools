// Quantities of light and optics.
import type { Quantity } from "./types.ts";

export const QUANTITIES_LIGHT: Quantity[] = [
  {
    id: "refractive-index", name: "Refractive index", symbol: "n", si: "", units: [""],
    plain: "How many times slower light is in a material than in a vacuum. It is 1 for a vacuum and larger for everything else. It changes slightly with the colour of the light.",
    aka: ["index of refraction"],
    otherSymbols: ["n₁ and n₂ for the materials on the two sides of a surface"],
    refValues: [
      { label: "Air at 0 °C", value: 1.000293, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Ice at 0 °C", value: 1.309, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Water, fresh, at 20 °C", value: 1.333, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Crown glass", value: 1.52, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Flint glass", value: 1.66, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Diamond", value: 2.419, unit: "", ref: "openstax-up3", where: "Section 1.1, table \"Index of Refraction in Various Media\"" },
      { label: "Core of an optical fibre, typical", value: 1.52, unit: "", ref: "ellingson-em2", where: "Chapter \"Optical Fiber\", section \"Acceptance Angle\", worked example" },
      { label: "Cladding of an optical fibre, typical", value: 1.49, unit: "", ref: "ellingson-em2", where: "Chapter \"Optical Fiber\", section \"Acceptance Angle\", worked example" },
    ],
  },
  {
    id: "focal-length", name: "Focal length", symbol: "f", si: "m", units: ["m", "cm", "mm"],
    plain: "The distance from a lens or mirror to its focal point, where rays that arrive parallel to its axis meet. It is negative for a diverging lens and for a convex mirror, where the rays only seem to come from that point.",
    aka: [],
    otherSymbols: ["f_obj and f_eye for the two lenses of a microscope or telescope"],
    refValues: [
      { label: "Front of the eye (cornea)", value: 2.3, unit: "cm", ref: "openstax-up3", where: "Section 2.5, worked example \"Effective Focal Length of the Eye\"" },
      { label: "Lens inside the eye", value: 6.4, unit: "cm", ref: "openstax-up3", where: "Section 2.5, worked example \"Effective Focal Length of the Eye\"" },
      { label: "Eyepiece of a telescope, a typical one", value: 2.5, unit: "cm", ref: "openstax-up3", where: "Section 2.8, under \"Telescopes\"" },
    ],
  },
  {
    id: "image-distance", name: "Distance of an object or image", symbol: "d_i", si: "m", units: ["m", "cm", "mm"],
    plain: "How far an object or its image is from a lens or a mirror. By the sign rules of optics, it is negative for an image that light only seems to come from (a virtual image).",
    aka: ["object distance", "near point, for the closest that the eye can see clearly"],
    otherSymbols: ["d_o for the object", "d_i for the image"],
    refValues: [
      { label: "Near point of a person with normal vision", value: 25, unit: "cm", ref: "openstax-up3", where: "Section 2.5, under \"Physics of the Eye\"" },
      { label: "Tube length of many microscopes", value: 16, unit: "cm", ref: "openstax-up3", where: "Section 2.8, text before equation 2.36" },
    ],
  },
  {
    id: "object-height", name: "Height of an object or image", symbol: "h_o", si: "m", units: ["m", "cm", "mm"],
    plain: "The height of something seen in a mirror or through a lens, or of its image. It is negative for an image that is upside down.",
    aka: ["depth, for something under water"],
    otherSymbols: ["h_i for the image"],
    refValues: [],
  },
  {
    id: "magnification", name: "Magnification", symbol: "m", si: "", units: [""],
    plain: "How many times larger something looks, or its image is, than the thing itself. It is negative if the image is upside down.",
    aka: ["linear magnification, for the ratio of two heights", "angular magnification, for the ratio of two angles"],
    otherSymbols: ["M for the angular magnification of a magnifying glass, microscope or telescope"],
    refValues: [
      { label: "Simple magnifying glass, at most about", value: 10, unit: "", ref: "openstax-up3", where: "Section 2.7, Summary" },
      { label: "Telescope with a 1 m objective and a 2.5 cm eyepiece (size only)", value: 40, unit: "", ref: "openstax-up3", where: "Section 2.8, text after equation 2.40" },
    ],
  },
  {
    id: "optical-power", name: "Optical power", symbol: "P", si: "D", units: ["D"],
    plain: "How strongly a lens bends light: 1 divided by its focal length in metres. It is measured in dioptres (D).",
    aka: ["power of a lens, in dioptres"],
    otherSymbols: [],
    refValues: [
      { label: "Human eye", value: 59, unit: "D", ref: "openstax-up3", where: "Section 2.5, worked example \"Effective Focal Length of the Eye\"" },
      { label: "Glasses for a short-sighted person who sees clearly only up to 30.0 cm", value: -3.51, unit: "D", ref: "openstax-up3", where: "Section 2.5, worked example \"Correcting Nearsightedness\"" },
      { label: "Glasses for a long-sighted person who sees clearly only from 1.00 m", value: 3.24, unit: "D", ref: "openstax-up3", where: "Section 2.5, worked example \"Correcting Farsightedness\"" },
      { label: "Eye looking far away, retina 2.00 cm from the lens", value: 50.0, unit: "D", ref: "openstax-cp", where: "Section 26.1, equation 26.7" },
      { label: "The same eye looking at something 25.0 cm away", value: 54.0, unit: "D", ref: "openstax-cp", where: "Section 26.1, equation 26.8" },
      { label: "Cornea with a radius of 8 mm", value: 41.25, unit: "D", ref: "messina-biophysics", where: "Topic 5, \"Refractive Power of the Eye\"" },
    ],
  },
  {
    id: "slit-separation", name: "Distance between slits", symbol: "d", si: "m", units: ["m", "mm", "um", "nm"],
    plain: "How far apart neighbouring slits are, or neighbouring lines of a diffraction grating.",
    aka: ["line spacing, for a diffraction grating"],
    otherSymbols: [],
    refValues: [
      { label: "Diffraction grating with 10 000 lines per centimetre", value: 1.00e-6, unit: "m", ref: "openstax-up3", where: "Section 4.4, worked example \"Calculating Typical Diffraction Grating Effects\"" },
    ],
  },
  {
    id: "radius-of-curvature", name: "Radius of curvature", symbol: "R", si: "m", units: ["m", "cm", "mm"],
    plain: "The radius of the circle or sphere that a curved line or surface is a part of, such as a mirror, the face of a lens or a bent beam. A flatter curve has a larger radius. By sign rules it can be negative, for a curve that bends the other way.",
    aka: [],
    otherSymbols: ["R₁ and R₂ for the two faces of a lens"],
    refValues: [],
  },
  {
    id: "interference-order", name: "Order of a fringe", symbol: "m", si: "", units: [""],
    plain: "A whole number that counts the bright or dark lines of an interference pattern, starting from the centre.",
    aka: ["order of interference", "number of fringes"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "interval-squared", name: "Squared space-time interval", symbol: "s_sq", si: "m^2", units: ["m^2", "km^2"],
    plain: "The square of the space-time interval between two events. Everyone in steady motion agrees on it. It is positive when light could not get from one event to the other in time, and negative when something slower than light could.",
    aka: [],
    otherSymbols: ["Δs²"],
    refValues: [],
  },
  {
    id: "number-of-wavelets", name: "Number of wavelet sources", symbol: "N", si: "", units: [""],
    plain: "How many equal strips a slit is divided into, in thought. Each strip sends out a small wave of its own, called a Huygens wavelet.",
    aka: ["number of Huygens sources"],
    otherSymbols: [],
    refValues: [],
  },
];
