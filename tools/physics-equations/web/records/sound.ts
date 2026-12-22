// Sound: speed, intensity, resonance in tubes, beats, the Doppler effect. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP1 = "https://openstax.org/books/university-physics-volume-1/pages/";
const S171 = { ref: "openstax-up1", section: "17.1 Sound Waves", url: UP1 + "17-1-sound-waves" };
const S172 = { ref: "openstax-up1", section: "17.2 Speed of Sound", url: UP1 + "17-2-speed-of-sound" };
const S173 = { ref: "openstax-up1", section: "17.3 Sound Intensity", url: UP1 + "17-3-sound-intensity" };
const S174 = { ref: "openstax-up1", section: "17.4 Normal Modes of a Standing Sound Wave", url: UP1 + "17-4-normal-modes-of-a-standing-sound-wave" };
const S176 = { ref: "openstax-up1", section: "17.6 Beats", url: UP1 + "17-6-beats" };
const S177 = { ref: "openstax-up1", section: "17.7 The Doppler Effect", url: UP1 + "17-7-the-doppler-effect" };
const S178 = { ref: "openstax-up1", section: "17.8 Shock Waves", url: UP1 + "17-8-shock-waves" };
const RIGHT_ANGLE = Math.PI / 2;
const SINE = "The sound is a single steady tone, so the wave is sinusoidal.";
const SIGN = "The source prints kx ∓ ωt + φ: minus for a wave that moves towards positive x, plus for one that moves towards negative x. This entry writes the minus sign.";
const NO_X = "The wave repeats along its length, so endless positions x fit.";
const NO_T = "The wave repeats in time, so endless times t fit.";
const NO_PHI = "A shift by one more full turn changes nothing, so endless values of φ fit.";
const NO_K = "The curve keeps repeating, so endless wave numbers k fit.";
const NO_OMEGA = "The curve keeps repeating, so endless angular frequencies ω fit.";
const OMEGA = "angular frequency, 2π times the frequency. Positive for a wave that moves towards positive x; type it with a minus sign for a wave that moves towards negative x";
const GENERAL_SPEED = "The source states this formula without deriving it. It is one case of a general rule in the source: the speed of a wave in a medium is the square root of an elastic property divided by an inertial property. That rule does not have an entry of its own in this set.";
const CLOSED = "The tube is closed at one end and open at the other. The air cannot move at the closed end (a node) and moves most at the open end (an antinode).";
const OPEN = "The tube is open at both ends. The air moves most at each end (an antinode).";
const END = "The antinode is taken to be exactly at the open end. Section 17.5 says that for a thin-walled tube a correction of about 0.6 times the radius should be added to the length.";
const LINE = "The motion is along the line that joins the source and the observer, or very nearly so.";
const AIR = "The speeds are measured relative to the air, or whatever medium carries the sound.";

export const SOUND: Entry[] = [
  {
    id: "sound-displacement-wave", name: "Sound wave as displacement", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 2,
    formula: "s = s_max*cos(k*x - omega*t + phi)",
    statement: "In a sound wave the molecules of the air swing to and fro about their usual places. This gives how far they are from there, at any position and any moment.",
    symbols: {
      s: { q: "position", meaning: "displacement of the air molecules from their usual place, along the direction in which the sound travels" },
      s_max: { q: "amplitude", meaning: "largest displacement of the molecules", min: 0 },
      k: { q: "wave-number", meaning: "wave number", min: 0, noSolve: NO_K },
      x: { q: "position", meaning: "position along the direction in which the sound travels", noSolve: NO_X },
      omega: { q: "angular-velocity", meaning: OMEGA, noSolve: NO_OMEGA },
      t: { q: "time", meaning: "time", noSolve: NO_T },
      phi: { q: "phase", meaning: "phase shift: it sets where in its cycle the wave is at x = 0 and t = 0", noSolve: NO_PHI },
    },
    constants: [],
    assumptions: [SINE, "The amplitude is treated as constant. In reality it falls with distance, because the energy spreads out and some of it turns into heat."],
    from: [{ id: "wave-function", how: "Sound is modelled with the same kind of function as a wave on a string. Here y becomes the displacement s of the molecules, and a cosine is used in place of the sine." }],
    derivation: SIGN,
    source: { ...S171, eq: "17.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-pressure-wave", name: "Sound wave as pressure", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 2,
    formula: "Delta_P = Delta_P_max*sin(k*x - omega*t + phi)",
    statement: "Sound is a travelling pattern of slightly higher and slightly lower pressure. This gives how far the pressure is above or below its average, at any position and any moment.",
    symbols: {
      Delta_P: { q: "pressure", meaning: "change in pressure from the average: positive where the air is squeezed together, negative where it is thinned out" },
      Delta_P_max: { q: "pressure", meaning: "largest change in pressure, also called the pressure amplitude", min: 0 },
      k: { q: "wave-number", meaning: "wave number", min: 0, noSolve: NO_K },
      x: { q: "position", meaning: "position along the direction in which the sound travels", noSolve: NO_X },
      omega: { q: "angular-velocity", meaning: OMEGA, noSolve: NO_OMEGA },
      t: { q: "time", meaning: "time", noSolve: NO_T },
      phi: { q: "phase", meaning: "phase shift: it sets where in its cycle the wave is at x = 0 and t = 0", noSolve: NO_PHI },
    },
    constants: [],
    assumptions: [SINE, "The amplitude is treated as constant. In reality it falls with distance, because the energy spreads out and some of it turns into heat."],
    from: [
      { id: "wave-function", how: "Sound is modelled with the same kind of function as a wave on a string, with the change in pressure in the place of the height." },
      { id: "sound-displacement-wave", how: "Section 17.3 also derives it: the way the displacement changes with position gives the fraction by which a small volume of air grows or shrinks." },
      { id: "bulk-modulus", how: "Multiplying that fraction by minus the bulk modulus gives the change in pressure." },
    ],
    derivation: "The derivation in section 17.3 shows that the largest pressure change is the bulk modulus times k times the largest displacement. " + SIGN,
    source: { ...S171, eq: "17.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-speed-fluid", name: "Speed of sound in a fluid", aka: ["speed of a compression wave in a fluid"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "v = sqrt(B/rho)",
    statement: "Sound travels faster through a liquid or gas that is hard to squeeze, and slower through one that is dense.",
    symbols: {
      v: { q: "velocity", meaning: "speed of sound in the fluid", min: 0 },
      B: { q: "elastic-modulus", meaning: "bulk modulus of the fluid: how hard it is to squeeze", min: 0 },
      rho: { q: "density", meaning: "density of the fluid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The medium is a liquid or a gas, in which sound is a longitudinal wave: the fluid moves to and fro along the direction of travel."],
    from: [
      { id: "bulk-modulus", how: "This is the elastic property of the fluid." },
      { id: "density", how: "This is its inertial property: mass per unit volume." },
      { id: "wave-speed-string", how: "The formula has the same pattern as the one for a string, where the tension is the elastic property and the linear density the inertial one." },
    ],
    derivation: GENERAL_SPEED,
    source: { ...S172, eq: "17.4 (also 16.9)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-speed-solid", name: "Speed of sound in a solid", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "v = sqrt(Y/rho)",
    statement: "Sound travels faster through a stiff solid and slower through a dense one. Most solids are so stiff that sound moves through them much faster than through air.",
    symbols: {
      v: { q: "velocity", meaning: "speed of sound in the solid", min: 0 },
      Y: { q: "elastic-modulus", meaning: "Young's modulus of the solid: how stiff it is", min: 0, unit: "GPa" },
      rho: { q: "density", meaning: "density of the solid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The solid is a bar or wire that is thin compared with the wavelength. The second source adds this condition: in a wide block, sound along it is faster.", "The medium is a solid. The source adds that a solid carries both longitudinal and transverse sound waves, and that in earthquakes the two travel at different speeds."],
    from: [
      { id: "youngs-modulus", how: "This is the elastic property of the solid." },
      { id: "density", how: "This is its inertial property: mass per unit volume." },
      { id: "wave-speed-string", how: "The formula has the same pattern as the one for a string, where the tension is the elastic property and the linear density the inertial one." },
    ],
    derivation: GENERAL_SPEED,
    source: { ...S172, eq: "17.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-speed-gas", name: "Speed of sound in an ideal gas", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 2,
    formula: "v = sqrt(gamma*R*T/M)",
    statement: "Sound travels faster in a hot gas than in a cold one, and faster in a light gas than in a heavy one.",
    symbols: {
      v: { q: "velocity", meaning: "speed of sound in the gas", min: 0 },
      gamma: { q: "adiabatic-index", meaning: "adiabatic index: a constant that depends on the gas", min: 0, exclusiveMin: true },
      T: { q: "temperature", meaning: "temperature of the gas, on the absolute scale (kelvin). The calculator also takes °C", min: 0 },
      M: { q: "molar-mass", meaning: "molar mass of the gas", min: 0, exclusiveMin: true },
    },
    constants: ["R"],
    assumptions: ["The gas behaves as an ideal gas.", "No heat flows into or out of the gas while the sound squeezes and thins it (an adiabatic process)."],
    from: [
      { id: "continuity-equation", how: "As much gas flows into a small volume as flows out. The source uses the form with the density, ρAv, because the density changes a little." },
      { id: "newton-second-law-constant-mass", how: "The difference in pressure between the two sides of the volume gives the net force on the gas in it, which equals its mass times its acceleration." },
      { id: "pressure", how: "The force on each side of the volume is pressure times area." },
      { id: "density", how: "The mass of the gas in the volume is its density times the volume." },
      { id: "adiabatic-pressure-volume", how: "With no flow of heat, pV^γ stays constant. This gives how the pressure changes with the density: dp/dρ = γp/ρ." },
      { id: "ideal-gas-law", how: "It replaces p/ρ by RT/M." },
    ],
    derivation: "These steps give v = √(dp/dρ). With no flow of heat, pressure × volume to the power γ stays constant, so dp/dρ = γp/ρ. The ideal gas law then replaces p/ρ by RT/M.",
    example: {
      title: "Speed of sound in air at 20 °C (293 K)", where: "Section 17.2, text under \"Derivation of the Speed of Sound in Air\"",
      given: { gamma: [1.4, ""], T: [293, "K"], M: [0.02897, "kg/mol"] }, constants: { R: 8.31 }, find: "v", answer: [343, "m/s"], sig: 3,
    },
    source: { ...S172, eq: "17.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-speed-air", name: "Speed of sound in air", aka: ["speed of sound from the temperature"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "v = v_0*sqrt(T/T_0)",
    statement: "Sound travels a little faster in warm air than in cold air. It moves at 331 m/s at 0 °C and at about 343 m/s at 20 °C.",
    symbols: {
      v: { q: "velocity", meaning: "speed of sound in air", min: 0 },
      v_0: { q: "velocity", meaning: "speed of sound in air at 0 °C. The source uses 331 m/s", min: 0, exclusiveMin: true, noSolve: "v₀ is a fixed number, 331 m/s, so it is not something to find." },
      T: { q: "temperature", meaning: "temperature of the air, on the absolute scale (kelvin). The calculator also takes °C", min: 0 },
      T_0: { q: "temperature", meaning: "0 °C on the absolute scale. The source uses 273 K", min: 0, exclusiveMin: true, noSolve: "T₀ is a fixed number, 273 K, so it is not something to find." },
    },
    constants: [],
    assumptions: ["The air is at sea level.", "The air behaves as an ideal gas, and no heat flows into or out of it while the sound squeezes and thins it.", "The speed is nearly the same for all frequencies. The source says this is certainly true in open air for sounds that people can hear."],
    from: [{ id: "sound-speed-gas", how: "Put in the values for air at 273 K, which gives 331 m/s. The rest of the temperature stays as the factor √(T/273 K)." }],
    derivation: "The source prints 331 m/s and 273 K as numbers in the formula; here they are v₀ and T₀. It also prints the same formula with the temperature in degrees Celsius: v = (331 m/s) √(1 + T_C/273 °C).",
    example: {
      title: "Speed of sound in air at 30.0 °C (303 K)", where: "Section 17.2, worked example \"Calculating Wavelengths\"",
      given: { v_0: [331, "m/s"], T: [303, "K"], T_0: [273, "K"] }, find: "v", answer: [348.7, "m/s"], sig: 4,
    },
    source: { ...S172, eq: "17.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "intensity-distance", name: "Intensity and distance", aka: ["inverse square relationship for intensity"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "I_2 = I_1*(r_1/r_2)^2",
    statement: "Sound that spreads out in all directions fades with the square of the distance. Twice as far from the source, the intensity is one quarter.",
    symbols: {
      I_2: { q: "intensity", meaning: "intensity at the second distance", min: 0 },
      I_1: { q: "intensity", meaning: "intensity at the first distance", min: 0 },
      r_1: { q: "distance", meaning: "first distance from the source", min: 0, exclusiveMin: true },
      r_2: { q: "distance", meaning: "second distance from the source", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The sound spreads out as a sphere around its source.", "No energy is lost as heat on the way."],
    from: [{ id: "intensity-spherical", how: "The same power P passes through both spheres, so the intensity times 4πr² is the same at both distances." }],
    source: { ...S173, eq: "17.9" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-intensity-pressure", name: "Sound intensity from pressure", aka: ["intensity from the pressure amplitude"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 2,
    formula: "I = Delta_p_max^2/(2*rho*v)",
    statement: "The more strongly a sound squeezes the air, the more intense it is: twice the pressure change gives four times the intensity.",
    symbols: {
      I: { q: "intensity", meaning: "intensity of the sound, averaged over time", min: 0 },
      Delta_p_max: { q: "pressure", meaning: "pressure amplitude: the largest change in pressure, the same quantity as ΔP_max in the pressure of a sound wave. The source writes a small p here, to keep it apart from power", min: 0 },
      rho: { q: "density", meaning: "density of the material that the sound travels through", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "speed of sound in that material", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SINE, "The intensity is the average over one period."],
    from: [
      { id: "intensity", how: "Intensity is power divided by area." },
      { id: "power-force-velocity", how: "The power is force times velocity, so the intensity is the change in pressure times the velocity of the moving air." },
      { id: "sound-displacement-wave", how: "Its rate of change with time gives the velocity of the air." },
      { id: "sound-pressure-wave", how: "It gives the change in pressure. The product of the two, averaged over one period, brings in the factor ½." },
      { id: "sound-speed-fluid", how: "Replace the bulk modulus by ρv²." },
      { id: "wave-speed-angular", how: "Replace ω/k by the speed of sound v." },
    ],
    example: {
      title: "Intensity of a sound with a pressure amplitude of 0.656 Pa, in air at 0 °C", where: "Section 17.3, worked example \"Calculating Sound Intensity Levels\"",
      given: { Delta_p_max: [0.656, "Pa"], rho: [1.29, "kg/m^3"], v: [331, "m/s"] }, find: "I", answer: [5.04e-4, "W/m^2"], sig: 3,
    },
    source: { ...S173, eq: "17.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "sound-intensity-level", name: "Sound intensity level", aka: ["decibel level"], kind: "definition", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "beta = 10*log10(I/I_0)",
    statement: "The level in decibels compares a sound with the faintest one that people can hear. Every 10 dB more means ten times the intensity.",
    symbols: {
      beta: { q: "sound-level", meaning: "sound intensity level, in decibels" },
      I: { q: "intensity", meaning: "intensity of the sound", min: 0, exclusiveMin: true },
      I_0: { q: "intensity", meaning: "reference intensity: always 10⁻¹² W/m², about the faintest sound of 1000 Hz that a person with normal hearing can hear", min: 0, exclusiveMin: true, noSolve: "I₀ is a fixed number, 10⁻¹² W/m², so it is not something to find." },
    },
    constants: [],
    assumptions: ["The reference intensity is 10⁻¹² W/m².", "It is a level of intensity. The sound pressure level is a different decibel scale and can give quite different numbers."],
    from: [{ id: "intensity", how: "The level is defined from the ratio of two intensities." }],
    example: {
      title: "Level of a sound of 5.04 × 10⁻⁴ W/m²", where: "Section 17.3, worked example \"Calculating Sound Intensity Levels\"",
      given: { I: [5.04e-4, "W/m^2"], I_0: [1e-12, "W/m^2"] }, find: "beta", answer: [87, "dB"], sig: 2,
    },
    source: { ...S173, eq: "17.12" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tube-closed-wavelength", name: "Resonant wavelengths of a tube closed at one end", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "lambda_n = (4/n)*L",
    statement: "Air in a tube with one closed end resonates only with waves that fit: an odd number of quarter wavelengths must fill the tube. The longest such wave is four times as long as the tube.",
    symbols: {
      lambda_n: { q: "wavelength", meaning: "wavelength of the resonance with number n", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "number of the resonance: how many quarter wavelengths fit in the tube. Only odd numbers are possible (1, 3, 5, …)", min: 1, whole: "odd" },
      L: { q: "length", meaning: "length of the tube", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [CLOSED, END],
    from: [{ id: "standing-wave", how: "The sound going in and the sound reflected from the closed end make a standing wave. The distance from a node to the next antinode is a quarter of a wavelength, and the tube must start with one and end with the other." }],
    source: { ...S174, eq: "17.13" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tube-closed-frequency", name: "Resonant frequencies of a tube closed at one end", aka: ["harmonics of a closed tube"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_n = n*(v/(4*L))",
    statement: "A tube with one closed end sounds at one lowest frequency and at odd multiples of it. The frequencies rise with the temperature, because sound is then faster.",
    symbols: {
      f_n: { q: "frequency", meaning: "resonant frequency with number n. For n = 1 it is the fundamental", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "number of the harmonic. Only odd numbers are possible (1, 3, 5, …)", min: 1, whole: "odd" },
      v: { q: "velocity", meaning: "speed of sound in the air in the tube", min: 0, exclusiveMin: true },
      L: { q: "length", meaning: "length of the tube", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [CLOSED, END],
    from: [
      { id: "tube-closed-wavelength", how: "Take the resonant wavelength, 4L/n." },
      { id: "wave-speed", how: "The frequency is the speed of sound divided by that wavelength." },
    ],
    example: {
      title: "Length of a tube, closed at one end, with a fundamental of 128 Hz", where: "Section 17.5, worked example \"Finding the Length of a Tube with a 128-Hz Fundamental\", part (a)",
      given: { f_n: [128, "Hz"], n: [1, ""], v: [344, "m/s"] }, find: "L", answer: [0.672, "m"], sig: 3,
    },
    source: { ...S174, eq: "17.14" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tube-open-wavelength", name: "Resonant wavelengths of a tube open at both ends", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "lambda_n = (2/n)*L",
    statement: "Air in a tube that is open at both ends resonates only with waves that fit: a whole number of half wavelengths must fill the tube.",
    symbols: {
      lambda_n: { q: "wavelength", meaning: "wavelength of the resonance with number n", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "number of the resonance: how many half wavelengths fit in the tube (1, 2, 3, …)", min: 1, whole: "any" },
      L: { q: "length", meaning: "length of the tube", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [OPEN, END],
    from: [
      { id: "standing-wave", how: "Sound going both ways along the tube makes a standing wave, with an antinode at each open end." },
      { id: "standing-wave-wavelength", how: "Both ends behave alike, as they do on a string held at both ends, so the same relation holds. Section 16.6 shows that it also works with an antinode at each end." },
    ],
    source: { ...S174, eq: "17.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "tube-open-frequency", name: "Resonant frequencies of a tube open at both ends", aka: ["harmonics of an open tube"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_n = n*(v/(2*L))",
    statement: "A tube that is open at both ends sounds at one lowest frequency and at every whole-number multiple of it. Its lowest frequency is twice that of a tube of the same length with one end closed.",
    symbols: {
      f_n: { q: "frequency", meaning: "resonant frequency with number n. For n = 1 it is the fundamental", min: 0, exclusiveMin: true },
      n: { q: "mode-number", meaning: "number of the harmonic (1, 2, 3, …)", min: 1, whole: "any" },
      v: { q: "velocity", meaning: "speed of sound in the air in the tube", min: 0, exclusiveMin: true },
      L: { q: "length", meaning: "length of the tube", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [OPEN, END],
    from: [
      { id: "tube-open-wavelength", how: "Take the resonant wavelength, 2L/n." },
      { id: "wave-speed", how: "The frequency is the speed of sound divided by that wavelength." },
    ],
    source: { ...S174, eq: "17.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "beat-frequency", name: "Beat frequency", aka: ["beats"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_beat = abs(f_2 - f_1)",
    statement: "Two tones with slightly different frequencies add up to a sound that swells and fades again and again. It does so as many times each second as the difference between the two frequencies. Piano tuners listen for it.",
    symbols: {
      f_beat: { q: "frequency", meaning: "beat frequency", min: 0 },
      f_1: { q: "frequency", meaning: "frequency of the first sound", min: 0 },
      f_2: { q: "frequency", meaning: "frequency of the second sound", min: 0 },
    },
    constants: [],
    assumptions: ["Both sounds are single steady tones with the same amplitude, heard at the same place."],
    from: [{ id: "wave-function", how: "Write each sound as a cosine wave with its own frequency, add the two, and look at one place, x = 0." }],
    derivation: "A trigonometric identity turns the sum into a tone at the average frequency, multiplied by a slower cosine that contains half the difference, |f₂ − f₁|/2. The source then gives the beat frequency as the full difference, without explaining that last step.",
    example: {
      title: "Beats between two car horns of 263.8 Hz and 264.5 Hz", where: "Section 17.6, conceptual question about a car with two brass horns, with its printed answer",
      given: { f_1: [263.8, "Hz"], f_2: [264.5, "Hz"] }, find: "f_beat", answer: [0.7, "Hz"], sig: 1,
    },
    source: { ...S176, eq: "17.17" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "doppler-moving-source", name: "Doppler effect for a moving source", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_o = f_s*(v/(v - v_s))",
    statement: "A siren that comes towards you sounds higher than it really is, and lower once it moves away. Its motion squeezes the waves together in front of it and stretches them out behind it.",
    symbols: {
      f_o: { q: "frequency", meaning: "frequency that the observer hears", min: 0, exclusiveMin: true },
      f_s: { q: "frequency", meaning: "frequency that the source sends out", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "speed of sound", min: 0, exclusiveMin: true },
      v_s: { q: "velocity", meaning: "speed of the source: positive when it approaches the observer, negative when it moves away. It must be less than the speed of sound" },
    },
    constants: [],
    assumptions: ["The observer does not move.", "The source moves at a constant speed that is less than the speed of sound.", LINE, AIR],
    from: [
      { id: "wave-speed", how: "During one period of the source, the source itself moves on by its speed times that period. The observer receives a wavelength that is shorter or longer by this distance." },
      { id: "period-frequency", how: "Write the wavelengths as speed × period and replace each period by 1/frequency." },
    ],
    derivation: "The source prints v ∓ v_s, with the minus sign for a source that approaches and the plus sign for one that departs. This entry writes the minus sign and lets v_s carry the direction.",
    example: {
      title: "A 150 Hz train horn that approaches at 35.0 m/s", where: "Section 17.7, worked example \"Calculating a Doppler Shift\", part (a)",
      given: { f_s: [150, "Hz"], v: [340, "m/s"], v_s: [35.0, "m/s"] }, find: "f_o", answer: [167, "Hz"], sig: 3,
      note: "After the train has passed, its speed counts as −35.0 m/s and the answer is 136 Hz, as in the source.",
    },
    source: { ...S177, eq: "17.18" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "doppler-moving-observer", name: "Doppler effect for a moving observer", aka: [], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_o = f_s*((v + v_o)/v)",
    statement: "Move towards a sound and you meet its waves more often, so it sounds higher. Move away from it and it sounds lower.",
    symbols: {
      f_o: { q: "frequency", meaning: "frequency that the observer hears", min: 0, exclusiveMin: true },
      f_s: { q: "frequency", meaning: "frequency that the source sends out", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "speed of sound", min: 0, exclusiveMin: true },
      v_o: { q: "velocity", meaning: "speed of the observer: positive when moving towards the source, negative when moving away" },
    },
    constants: [],
    assumptions: ["The source of the sound does not move.", "The observer moves at a constant speed.", LINE, AIR],
    from: [
      { id: "wave-speed", how: "One wavelength is the distance that the sound and the observer cover together between two waves. For an observer who moves away, it is the difference of the two distances." },
      { id: "period-frequency", how: "Write the wavelength as speed × period and replace each period by 1/frequency." },
    ],
    derivation: "The source prints v ± v_o, with the plus sign for an observer who approaches and the minus sign for one who departs. This entry writes the plus sign and lets v_o carry the direction.",
    source: { ...S177, eq: "17.19" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "doppler-effect", name: "Doppler effect", aka: ["Doppler shift"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "f_o = f_s*((v + v_o)/(v - v_s))",
    statement: "The pitch you hear changes when you or the source of the sound is moving. Coming closer together makes it higher, and moving apart makes it lower.",
    symbols: {
      f_o: { q: "frequency", meaning: "frequency that the observer hears", min: 0, exclusiveMin: true },
      f_s: { q: "frequency", meaning: "frequency that the source sends out", min: 0, exclusiveMin: true },
      v: { q: "velocity", meaning: "speed of sound", min: 0, exclusiveMin: true },
      v_o: { q: "velocity", meaning: "speed of the observer: positive when moving towards the source, negative when moving away, 0 when at rest" },
      v_s: { q: "velocity", meaning: "speed of the source: positive when moving towards the observer, negative when moving away, 0 when at rest. It must be less than the speed of sound" },
    },
    constants: [],
    assumptions: ["The source and the observer each move at a constant speed, and the source is slower than sound.", LINE, AIR],
    from: [
      { id: "doppler-moving-observer", how: "It gives the frequency that a moving observer would hear if the source were at rest." },
      { id: "doppler-moving-source", how: "Multiply by its factor for the motion of the source, v/(v − v_s)." },
    ],
    derivation: "The source prints (v ± v_o)/(v ∓ v_s), with the top sign for approaching and the bottom sign for departing. This entry writes the top signs and lets v_o and v_s carry the directions.",
    source: { ...S177, eq: "17.20" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "mach-number", name: "Mach number", aka: [], kind: "definition", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "M = v_s/v",
    statement: "The Mach number says how many times as fast as sound something moves. At Mach 1 it moves exactly at the speed of sound.",
    symbols: {
      M: { q: "mach-number", meaning: "Mach number", min: 0 },
      v_s: { q: "velocity", meaning: "speed of the moving source, such as an aeroplane", min: 0 },
      v: { q: "velocity", meaning: "speed of sound in the surrounding medium", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The speed of sound depends on the temperature, so the same speed can be a different Mach number in warmer or colder air."],
    from: [],
    source: { ...S178, eq: "17.21" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "shock-wave-angle", name: "Angle of a shock wave", aka: ["angle of a sonic boom"], kind: "derived", form: "calculable",
    subject: "waves", topic: "sound", level: 1,
    formula: "sin(theta) = v/v_s",
    statement: "Something that flies faster than sound drags a cone of strong sound behind it, the shock wave. The faster it flies, the narrower the cone.",
    symbols: {
      theta: { q: "angle", meaning: "angle between the shock wave and the path of the source", unit: "deg", min: 0, max: RIGHT_ANGLE, exclusiveMin: true },
      v: { q: "velocity", meaning: "speed of sound", min: 0, exclusiveMin: true },
      v_s: { q: "velocity", meaning: "speed of the source. It must be more than the speed of sound", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The source moves faster than sound.", "The source moves in a straight line at a constant speed."],
    from: [
      { id: "velocity", how: "In the same time t the source and the sound each move a distance equal to their own speed times t. In the triangle that these form, the sine of the angle is the distance of the sound divided by that of the source." },
      { id: "mach-number", how: "The ratio v/v_s is 1/M, so the source also writes sin θ = 1/M." },
    ],
    source: { ...S178, eq: "17.22" },
    checks: { reread: REREAD_2 },
  },
];
