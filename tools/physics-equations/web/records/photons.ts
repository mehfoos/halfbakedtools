// Photons and matter waves. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const C_LIGHT = 299792458; // m/s, exact (constants.ts)
const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S61 = { ref: "openstax-up3", section: "6.1 Blackbody Radiation", url: UP3 + "6-1-blackbody-radiation" };
const S62 = { ref: "openstax-up3", section: "6.2 Photoelectric Effect", url: UP3 + "6-2-photoelectric-effect" };
const S63 = { ref: "openstax-up3", section: "6.3 The Compton Effect", url: UP3 + "6-3-the-compton-effect" };
const S65 = { ref: "openstax-up3", section: "6.5 De Broglie's Matter Waves", url: UP3 + "6-5-de-broglies-matter-waves" };

const BLACKBODY = "The object is a blackbody: it takes in all the radiation that falls on it. No real object does this perfectly. The source treats stars as blackbodies, and a small hole in the wall of a closed cavity comes close to one.";
const T_ABS = "temperature of the blackbody, on the absolute scale (kelvin). The calculator also takes °C";
const ONE_PHOTON = "Each photon gives all its energy to one electron on the surface of the metal. An electron never takes only a part of it.";
const K_MAX = "largest kinetic energy that the electrons have as they leave the surface";
const PHI = "work function: the energy needed to free an electron from the surface of the metal";
const F_LIGHT = "frequency of the light";
const RELATION_C = "For light, the frequency times the wavelength is the speed of light, fλ = c.";
const ANY_PARTICLE = "It holds for any moving particle, with or without mass.";

export const PHOTONS: Entry[] = [
  {
    id: "wien-displacement-law", name: "Wien's displacement law", aka: ["Wien's law"], kind: "law", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "lambda_max*T = b",
    calc: { formula: "lambda_max*T = h*c/(4.965*k_B)", note: "The calculator works out the constant on the right from constants of nature. The number 4.965 is the source's own answer to a problem in section 6.6, and it gives 2.898 × 10⁻³ m·K." },
    statement: "The hotter an object is, the shorter the wavelength at which it glows most strongly. That is why heated iron first glows red and then yellow, and why a blue star is hotter than a red one.",
    symbols: {
      lambda_max: { q: "wavelength", meaning: "wavelength at which the blackbody radiates most strongly: the peak of its radiation curve", unit: "nm", min: 0, exclusiveMin: true },
      T: { q: "temperature", meaning: T_ABS, min: 0, exclusiveMin: true },
      b: { q: "wien-constant", meaning: "constant with the value 2.898 × 10⁻³ m·K. The source prints the number and gives it no symbol" },
    },
    constants: ["h", "c", "k_B"],
    assumptions: [BLACKBODY, "The wavelength is the peak of the intensity for each unit of wavelength."],
    from: [{ id: "planck-radiation-law", how: "The source gives Wien's law as a finding of experiments. It adds that the law also follows from Planck's formula, by finding the wavelength at which that curve is highest." }],
    derivation: "A problem in section 6.6 of the source sketches the step from Planck's formula. With x = hc/(λk_B T), the curve is highest at x = 4.965, whatever the temperature is.",
    source: { ...S61, eq: "6.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "energy-quanta-oscillator", name: "Planck's energy quanta", aka: ["Planck's hypothesis of energy quanta", "energy of Planck's oscillator"], kind: "law", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "E_n = n*h*f",
    statement: "An atom that vibrates in the wall of a hot cavity cannot have just any energy. Its energy goes up in equal steps, and the size of one step is Planck's constant times the frequency of the vibration.",
    symbols: {
      E_n: { q: "energy", meaning: "energy of the oscillator in the state with quantum number n", unit: "eV", min: 0 },
      n: { q: "quantum-number", meaning: "quantum number: 1, 2, 3 and so on", min: 1, whole: "any" },
      f: { q: "frequency", meaning: "frequency at which the oscillator vibrates", min: 0, exclusiveMin: true },
    },
    constants: ["h"],
    assumptions: ["It is Planck's model of the walls of a cavity in balance with the radiation inside it. The oscillators stand for the atoms or molecules of the wall."],
    from: [],
    derivation: "Planck put this forward in 1900 as an assumption, because it leads to the measured radiation curve. Energy passes between the wall and the radiation only in whole steps of ΔE = hf. For everyday objects the steps are far too small to notice. The later quantum theory gives the same steps, but starts them at ½hf (section 7.5 of the source).",
    source: { ...S61, eq: "6.9" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "planck-radiation-law", name: "Planck's radiation law", aka: ["Planck's blackbody radiation law"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 3,
    formula: "I = (2*pi*h*c^2/lambda^5)*(1/(exp(h*c/(lambda*k_B*T)) - 1))",
    statement: "It gives the full curve of the radiation from a hot object: how strong each wavelength is at a given temperature. The curve rises to a peak and falls again. For a hotter object the whole curve is higher, and the peak lies at a shorter wavelength.",
    symbols: {
      I: { q: "spectral-intensity", meaning: "power radiated from each unit of area, for each unit of wavelength, at the wavelength λ. The source writes it I(λ, T)", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength of the radiation", unit: "nm", min: 0, exclusiveMin: true },
      T: { q: "temperature", meaning: T_ABS, min: 0, exclusiveMin: true },
    },
    constants: ["h", "c", "k_B"],
    assumptions: [BLACKBODY, "The radiation is in balance with the walls of the cavity, at one temperature."],
    from: [
      { id: "energy-quanta-oscillator", how: "The walls and the radiation exchange energy only in steps of hf. The source says that this assumption, put into the calculation of the energy of the radiation, gives the formula." },
      { id: "wave-speed", how: RELATION_C + " It turns the step hf into hc/λ." },
    ],
    derivation: "The source gives the result and does not write out the calculation. It says that the formula agrees with the measured curve, and that both Wien's displacement law and Stefan's law follow from it: the first from the peak of the curve, the second from the whole area under it.",
    source: { ...S61, eq: "6.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "stopping-potential", name: "Stopping potential", aka: [], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "K_max = e*Delta_V_s",
    statement: "Light can knock electrons out of a metal. A reversed voltage slows them down, and at the stopping potential even the fastest ones do not get across. That voltage therefore measures the energy with which they left.",
    symbols: {
      K_max: { q: "energy", meaning: K_MAX, unit: "eV", min: 0 },
      Delta_V_s: { q: "electric-potential", meaning: "stopping potential: the size of the reversed voltage at which the current stops. The source sometimes prints it with a minus sign, to show that the voltage is reversed. Enter it without the sign", min: 0 },
    },
    constants: ["e"],
    assumptions: ["Only the electric force acts on the electron between the two electrodes. The tube is empty of air, so that the electrons lose no energy in collisions."],
    from: [
      { id: "work-energy-theorem", how: "The work done on the electron equals the change in its kinetic energy. At the stopping potential the electron loses all of the kinetic energy that it started with." },
      { id: "potential-energy-difference-electric", how: "Crossing a potential difference changes the energy of a charge by the charge times that difference. The charge of an electron has the size e." },
    ],
    example: {
      title: "Largest kinetic energy when the current stops at 0.80 V", where: "Section 6.2, worked example \"Work Function and Cut-Off Frequency\"",
      given: { Delta_V_s: [0.80, "V"] }, find: "K_max", answer: [0.80, "eV"], sig: 2,
    },
    source: { ...S62, eq: "6.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "photon-energy", name: "Energy of a photon", aka: ["Planck-Einstein relation", "E = hf"], kind: "law", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "E_f = h*f",
    statement: "Light comes in small packets called photons. The energy of one photon depends only on the frequency of the light. Brighter light has more photons, not more energetic ones.",
    symbols: {
      E_f: { q: "energy", meaning: "energy of one photon", unit: "eV", min: 0 },
      f: { q: "frequency", meaning: F_LIGHT, min: 0 },
    },
    constants: ["h"],
    assumptions: ["The light has one frequency.", "It holds for all electromagnetic radiation, such as light, microwaves and X-rays."],
    from: [{ id: "energy-quanta-oscillator", how: "Planck assumed that radiation and matter exchange energy in steps of hf. Einstein went further and postulated in 1905 that light itself is made of such packets." }],
    derivation: "This is a postulate, not something that the source derives. Measurements of the photoelectric effect support it.",
    example: {
      title: "Frequency of an X-ray photon from aluminium", where: "Section 8.5, worked example \"X-Rays from Aluminum\"",
      given: { E_f: [1.47e3, "eV"] }, find: "f", answer: [3.55e17, "Hz"], sig: 3,
    },
    source: { ...S62, eq: "6.13" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "photon-energy-wavelength", name: "Energy of a photon from its wavelength", aka: ["E = hc/λ"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "E_f = h*c/lambda",
    statement: "The shorter the wavelength of light, the more energy each of its photons has. A photon of violet light has more energy than one of red light.",
    symbols: {
      E_f: { q: "energy", meaning: "energy of one photon", unit: "eV", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: ["h", "c"],
    assumptions: ["The light has one wavelength, measured in a vacuum."],
    from: [
      { id: "photon-energy", how: "Start from E_f = hf." },
      { id: "wave-speed", how: RELATION_C + " So the frequency is c/λ." },
    ],
    derivation: "The source shortens hc to 1240 eV·nm in its calculations. Dividing that number by the wavelength in nanometres gives the energy in electronvolts.",
    example: {
      title: "Energy of a photon of violet light, 430 nm", where: "Section 6.2, worked example \"The Photon Energy and Kinetic Energy of Photoelectrons\"",
      given: { lambda: [430, "nm"] }, find: "E_f", answer: [2.88, "eV"], sig: 3,
    },
    source: { ...S63, eq: "6.19" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "photoelectric-equation", name: "Photoelectric equation", aka: ["Einstein's photoelectric equation", "kinetic energy of photoelectrons"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "K_max = h*f - phi",
    statement: "When a photon knocks an electron out of a metal, part of its energy goes into freeing the electron. What is left becomes the electron's energy of motion. A higher frequency gives faster electrons, and brighter light does not.",
    symbols: {
      K_max: { q: "energy", meaning: K_MAX, unit: "eV", min: 0 },
      f: { q: "frequency", meaning: F_LIGHT, min: 0 },
      phi: { q: "work-function", meaning: PHI, unit: "eV", min: 0 },
    },
    constants: ["h"],
    assumptions: [ONE_PHOTON, "The light has one frequency, high enough to free electrons from the metal. Otherwise hf is smaller than φ and no electrons come out."],
    from: [{ id: "photon-energy", how: "The electron receives the whole energy of one photon, hf. It spends the work function φ on leaving the metal and keeps the rest: hf = K_max + φ." }],
    derivation: "The largest kinetic energy can be measured on its own, with the stopping potential. Plotted against the frequency, it gives a straight line whose slope is Planck's constant.",
    source: { ...S62, eq: "6.14" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "cutoff-frequency", name: "Cut-off frequency", aka: ["threshold frequency"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "f_c = phi/h",
    statement: "Below a certain frequency, light frees no electrons from a metal, however bright it is. Each metal has its own cut-off frequency. The more tightly a metal holds its electrons, the higher it is.",
    symbols: {
      f_c: { q: "frequency", meaning: "cut-off frequency: the lowest frequency of light that can free electrons from the metal", min: 0 },
      phi: { q: "work-function", meaning: PHI, unit: "eV", min: 0 },
    },
    constants: ["h"],
    assumptions: [ONE_PHOTON],
    from: [{ id: "photoelectric-equation", how: "At the cut-off frequency the electrons have no kinetic energy left, so 0 = hf_c − φ." }],
    example: {
      title: "Cut-off frequency of a metal with a work function of 6.09 eV", where: "Section 6.2, worked example \"Work Function and Cut-Off Frequency\"",
      given: { phi: [6.09, "eV"] }, find: "f_c", answer: [1.47e15, "Hz"], sig: 3,
    },
    source: { ...S62, eq: "6.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "cutoff-wavelength", name: "Cut-off wavelength", aka: ["threshold wavelength"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "lambda_c = h*c/phi",
    statement: "Light with a wavelength longer than this frees no electrons from the metal. Its photons do not have enough energy.",
    symbols: {
      lambda_c: { q: "wavelength", meaning: "cut-off wavelength: the longest wavelength of light that can free electrons from the metal", unit: "nm", min: 0 },
      phi: { q: "work-function", meaning: PHI, unit: "eV", min: 0, exclusiveMin: true },
    },
    constants: ["h", "c"],
    assumptions: [ONE_PHOTON, "The wavelength is the one in a vacuum."],
    from: [
      { id: "cutoff-frequency", how: "Start from f_c = φ/h." },
      { id: "wave-speed", how: RELATION_C + " So the cut-off wavelength is c/f_c." },
    ],
    example: {
      title: "Cut-off wavelength of silver", where: "Section 6.2, worked example \"Photoelectric Effect for Silver\"",
      given: { phi: [4.73, "eV"] }, find: "lambda_c", answer: [262, "nm"], sig: 3,
      note: "Light of 300 nm has a longer wavelength than this, so it frees no electrons from silver.",
    },
    source: { ...S62, eq: "6.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "photon-momentum", name: "Momentum of a photon", aka: [], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "p_f = h/lambda",
    statement: "A photon has no mass, but it does have momentum. The shorter its wavelength, the larger its momentum.",
    symbols: {
      p_f: { q: "momentum", meaning: "size of the momentum of the photon", min: 0 },
      lambda: { q: "wavelength", meaning: "wavelength of the light", unit: "nm", min: 0, exclusiveMin: true },
    },
    constants: ["h"],
    assumptions: ["The photon travels in a vacuum.", "The formula gives the size of the momentum. Its direction is the direction in which the photon moves."],
    from: [
      { id: "energy-momentum-relation", how: "A photon has no mass. With m = 0 this relation gives the momentum as the energy divided by the speed of light, p_f = E_f/c." },
      { id: "photon-energy-wavelength", how: "Put in the energy hc/λ, and the speed of light cancels." },
    ],
    derivation: "To include the direction, the source writes the momentum as the vector ħk, where the wave vector k has the size 2π/λ and points the way the photon moves.",
    source: { ...S63, eq: "6.21" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "compton-wavelength", name: "Compton wavelength", aka: ["Compton wavelength of the electron"], kind: "definition", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "lambda_c = h/(m_0*c)",
    statement: "A very short length that belongs to a particle and depends only on its mass. It sets the size of the change in wavelength when X-rays bounce off that particle. For an electron it is 2.43 pm.",
    symbols: {
      lambda_c: { q: "wavelength", meaning: "Compton wavelength of the particle", unit: "nm", min: 0 },
      m_0: { q: "mass", meaning: "rest mass of the particle that scatters the light, usually an electron", min: 0, exclusiveMin: true },
    },
    constants: ["h", "c"],
    assumptions: ["The mass is the rest mass. For a photon that hits a tightly bound inner electron, the source says to use the mass of the whole atom."],
    from: [],
    derivation: "The source gives this name to a factor that appears in its formula for the Compton shift.",
    source: { ...S63, eq: "6.29" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "compton-shift", name: "Compton shift", aka: ["Compton effect", "Compton scattering"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 2,
    formula: "Delta_lambda = lambda_c*(1 - cos(theta))",
    statement: "X-rays that bounce off electrons come out with a longer wavelength, because each photon passes some of its energy to an electron. The change depends on the angle: it is zero straight ahead and largest straight back. It does not depend on the wavelength that went in.",
    symbols: {
      Delta_lambda: { q: "wavelength", meaning: "Compton shift: the wavelength of the scattered X-rays minus that of the incoming ones, λ′ − λ", unit: "pm", min: 0 },
      lambda_c: { q: "wavelength", meaning: "Compton wavelength of the particle that is hit. For an electron it is 2.43 pm", unit: "pm", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: "scattering angle: the angle between the scattered beam and the incoming beam", unit: "deg", min: 0, max: Math.PI },
    },
    constants: [],
    assumptions: [
      "The electron is at rest before the collision.",
      "The electron is so weakly bound that it counts as free. The photon and the electron then form an isolated system.",
      "Both the photon and the electron are treated with special relativity.",
    ],
    from: [
      { id: "momentum-conservation", how: "The momentum of the incoming photon equals the momentum of the scattered photon plus that of the electron." },
      { id: "rest-energy", how: "The total energy is the same before and after. Before the collision the electron has only its rest energy, m₀c²." },
      { id: "energy-momentum-relation", how: "It links the energy and the momentum of the electron after the collision. For the photons it gives E = pc." },
      { id: "photon-momentum", how: "Replace each photon momentum by h/λ. The difference of the two wavelengths is what remains." },
      { id: "compton-wavelength", how: "The factor h/(m₀c) in the result is called the Compton wavelength." },
    ],
    derivation: "The source combines the two conservation laws so that the energy and the momentum of the electron drop out. It first writes the result as λ′ − λ = (h/(m₀c))(1 − cos θ), its equation 6.28.",
    example: {
      title: "Largest shift, for X-rays scattered straight back", where: "Section 6.3, worked example \"Compton Scattering\"",
      given: { lambda_c: [2.43, "pm"], theta: [180, "deg"] }, find: "Delta_lambda", answer: [4.86, "pm"], sig: 3,
    },
    source: { ...S63, eq: "6.30" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "de-broglie-wavelength", name: "De Broglie wavelength", aka: ["matter wave", "wavelength of a particle"], kind: "law", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "lambda = h/p",
    statement: "Every moving particle also behaves as a wave. The more momentum it has, the shorter the wavelength. For a thrown ball the wavelength is far too short to notice, but for an electron it can be about as large as the gaps between atoms in a crystal.",
    symbols: {
      lambda: { q: "wavelength", meaning: "wavelength of the matter wave of the particle", unit: "nm", min: 0 },
      p: { q: "momentum", meaning: "size of the momentum of the particle", min: 0, exclusiveMin: true },
    },
    constants: ["h"],
    assumptions: [ANY_PARTICLE, "p is the relativistic momentum. For a particle much slower than light, mass times velocity is close enough."],
    from: [{ id: "photon-momentum", how: "For photons this relation was already known. De Broglie proposed in 1924 that it holds for all particles, those with mass as well." }],
    derivation: "In the source this is a hypothesis and is not derived. Davisson and Germer confirmed it in 1927, when electrons scattered from a nickel crystal made a diffraction pattern. The source also writes it as a vector relation, p = ħk, with the wave vector k of size 2π/λ.",
    example: {
      title: "Wavelength of a basketball thrown at 10 m/s", where: "Section 6.5, worked example \"How Long Are de Broglie Matter Waves?\", part (a)",
      given: { p: [6.5, "kg*m/s"] }, find: "lambda", answer: [1.02e-34, "m"], sig: 3,
      note: "The source first finds the momentum, 0.65 kg × 10 m/s.",
    },
    source: { ...S65, eq: "6.54" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "de-broglie-frequency", name: "De Broglie frequency", aka: ["frequency of a matter wave"], kind: "law", form: "calculable",
    subject: "quantum", topic: "photons", level: 1,
    formula: "E = h*f",
    statement: "The wave that belongs to a particle has a frequency as well as a wavelength. It is the total energy of the particle divided by Planck's constant, just as for a photon.",
    symbols: {
      E: { q: "energy", meaning: "total relativistic energy of the particle, which includes its rest energy", unit: "eV", min: 0 },
      f: { q: "frequency", meaning: "frequency of the matter wave", min: 0 },
    },
    constants: ["h"],
    assumptions: [ANY_PARTICLE, "E is the relativistic energy, not the kinetic energy alone."],
    from: [{ id: "photon-energy", how: "This relation was known for photons. De Broglie proposed that it holds for all particles, those with mass as well." }],
    derivation: "The source also writes it as E = ħω, with the angular frequency ω = 2πf. For a particle of speed u, the frequency times the wavelength is c²/u. That is not the speed of the particle: the particle moves with the group velocity of its wave.",
    source: { ...S65, eq: "6.53" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "de-broglie-wavelength-kinetic-energy", name: "De Broglie wavelength from the kinetic energy", aka: [], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 2,
    formula: "lambda = h*c/sqrt(K*(K + 2*E_0))",
    statement: "The wavelength of a particle worked out from its energy of motion, which is often what is known, for example when a voltage speeds up electrons. More kinetic energy means a shorter wavelength.",
    symbols: {
      lambda: { q: "wavelength", meaning: "wavelength of the matter wave of the particle", unit: "nm", min: 0 },
      K: { q: "energy", meaning: "kinetic energy of the particle", unit: "eV", min: 0, exclusiveMin: true },
      E_0: { q: "energy", meaning: "rest energy of the particle, mc². For an electron it is 511 keV", unit: "keV", min: 0 },
    },
    constants: ["h", "c"],
    assumptions: ["It holds at any speed, both far below the speed of light and close to it."],
    from: [
      { id: "de-broglie-wavelength", how: "This tool derives λ = h/p only for a slow particle. This entry uses it at any speed, which is de Broglie's hypothesis." },
      { id: "energy-momentum-relation", how: "Solve it for the momentum: p = √(E² − E₀²)/c, where E₀ is the rest energy." },
      { id: "kinetic-energy-relativistic", how: "The kinetic energy is the total energy minus the rest energy, so E = K + E₀. This turns the momentum into √(K(K + 2E₀))/c." },
    ],
    example: {
      title: "Wavelength of an electron with a kinetic energy of 108 keV", where: "Section 6.5, worked example \"How Long Are de Broglie Matter Waves?\", part (c)",
      given: { K: [108, "keV"], E_0: [511, "keV"] }, find: "lambda", answer: [3.55, "pm"], sig: 3,
    },
    source: { ...S65, eq: "6.58" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "matter-wave-speed", name: "Wavelength times frequency of a matter wave", aka: ["frequency-wavelength relation for matter waves"], kind: "derived", form: "calculable",
    subject: "quantum", topic: "photons", level: 2,
    formula: "lambda*f = c/beta",
    calc: { formula: "lambda*f = c^2/u", note: "The calculator uses the speed u of the particle itself, with β = u/c written out." },
    statement: "For light, wavelength times frequency is the speed of light. For the wave of a particle that is slower than light, the product is larger than the speed of light. It is not the speed at which the particle moves.",
    symbols: {
      lambda: { q: "wavelength", meaning: "wavelength of the matter wave of the particle", unit: "nm", min: 0, exclusiveMin: true },
      f: { q: "frequency", meaning: "frequency of the matter wave", min: 0, exclusiveMin: true },
      beta: { q: "speed-fraction", meaning: "speed of the particle divided by the speed of light, u/c", min: 0, max: 1, exclusiveMin: true },
      u: { q: "velocity", meaning: "speed of the particle", unit: "c", min: 0, max: C_LIGHT, exclusiveMin: true },
    },
    constants: ["c"],
    assumptions: [ANY_PARTICLE, "The energy and the momentum of the particle are the relativistic ones."],
    from: [
      { id: "de-broglie-wavelength", how: "The wavelength is λ = h/p." },
      { id: "de-broglie-frequency", how: "The frequency is f = E/h, so in the product Planck's constant drops out: λf = E/p." },
      { id: "total-energy-relativistic", how: "The energy of the particle is E = γmc²." },
      { id: "momentum-relativistic", how: "Its momentum is p = γmu. In E/p the mass and γ drop out, which leaves c²/u." },
    ],
    derivation: "The source writes the relativistic energy and momentum as mc² and mu here, with γ taken into m; the ratio is the same. The energy of the wave travels with its group velocity, and that is the speed u of the particle. For a particle without mass, u = c and the formula becomes λf = c.",
    source: { ...S65, eq: "6.57" },
    checks: { reread: REREAD_2 },
  },
];
