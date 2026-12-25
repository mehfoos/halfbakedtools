// What an entry that no foundation leads to stands on instead. Definitions and empirical laws (empirical.ts) are known from the records
// themselves; this file adds the entries for which someone had to read and decide. An entry in none of these lists takes its standing from
// the entries it rests on (web/standing.ts). Read on 24 December 2026; pages/methods.astro says how.

/** An invented picture or a working rule with fitted numbers, whose error does not go away under any condition that the real thing comes
 *  close to: what the source says about it. Without `ref` it is this tool's own judgement from the entry's source. A law that only holds in a
 *  limit is no model, and a law of a material with a measured constant is a measured one. */
export type Model = { ref?: string; where?: string; text: string; partRead?: true };
export const MODELS: Record<string, Model> = {
  "mean-arterial-pressure": { ref: "openstax-ap", where: "section 20.2", text: "The source calls it an approximation: the true average is hard to measure and to calculate." },
  "starling-filtration": { ref: "pulse", where: "renal methodology, \"Fluid Permeability\"", text: "Another source treats the wall as a resistance, so that the flow grows in step with the net push. No source that was read derives it." },
  "synaptic-conductance-decay": { ref: "neuromatch", where: "Tutorial 3, section 1.1", text: "The source says that this change of the conductance is typically modelled as an exponential." },
  "muscle-activation-dynamics": { ref: "duarte-bmc", where: "notebook \"MuscleModeling\", activation dynamics", text: "The source gives it as the simplest form in which this delay is usually written." },
  "ultrasound-depth-resolution": { ref: "messina-biophysics", where: "Topic 10, Bioimaging", text: "It rests on an assumption of the source: that the shortest pulse lasts about one vibration." },
  "bloch-equation": { ref: "mit-hst-584j", where: "chapter 2, page 7", text: "The first part follows from the torque on a magnet. The source adds the two parts that die away because they fit what is seen, not because a theory gives them.", partRead: true },
  "main-sequence-lifetime": { ref: "openstax-astro", where: "section 22.5, exercises", text: "It is an estimate: the fuel divided by the rate at which it is used, as if every star burned the same share of its mass." },
  "log-law-of-the-wall": { ref: "stewart-ocean", where: "section \"Calculation of Reynolds Stress\"", text: "It follows from a form that von Kármán assumed for the mixing in a turbulent flow. The numbers in it come from measurements." },
  "piezoelectric-displacement": { ref: "mitofsky-energy", where: "section 2.3", text: "The source takes the effect to grow in step with the stress, and says that this describes many materials well and others poorly.", partRead: true },
  "piezoelectric-stress": { ref: "mit-emd", where: "section 11.5.2c", text: "The source writes it as the straight-line relation between stress and strain, with a term for the electric field added.", partRead: true },
  "basquin-law": { ref: "morarescu-cambridge", where: "Fracture mechanics, Fatigue", text: "The source gives it as an approximation for parts that last for many cycles." },
  "goodman-rule": { ref: "mit-3-11", where: "Fatigue module, page 4", text: "Another source calls it one of several ways round the difficulty that a steady load makes. It is a working rule for design." },
  "miners-rule": { ref: "mit-3-11", where: "Fatigue module, on Miner's law", text: "It assumes that damage simply adds up. Another source says that this assumption should be viewed sceptically." },
  "weibull-survival": { ref: "mit-3-11", where: "module on the statistics of fracture", text: "Another source says that Weibull chose this form because it is convenient to work with, not from a basic understanding." },
  "halpin-tsai-equation": { ref: "tucker-fiber-tools", where: "README", text: "The source lists it among its simplified models of a material with fibres, in which each fibre feels only an average of its surroundings." },
  "archard-wear": { ref: "morarescu-cambridge", where: "Tribology, definition of wear", text: "The source argues that wear grows with the true area of contact, and puts everything else into one coefficient." },
  "pump-affinity-flow": { ref: "modelica-standard-library", where: "Modelica.Fluid.Machines, description of the pump model", text: "It rests on the idea that the flow in the pump keeps its shape when the speed changes. The first source says that pumps generally obey it." },
  "pump-affinity-head": { ref: "modelica-standard-library", where: "Modelica.Fluid.Machines, description of the pump model", text: "It rests on the idea that the flow in the pump keeps its shape when the speed changes. The first source says that pumps generally obey it." },
  "pump-affinity-power": { ref: "modelica-standard-library", where: "Modelica.Fluid.Machines, description of the pump model", text: "It rests on the idea that the flow in the pump keeps its shape when the speed changes. The first source says that pumps generally obey it." },
  "bohr-quantization": { ref: "openstax-up3", where: "section 6.4", text: "Bohr put this rule in by hand, to explain the measured lines of hydrogen. It gives the right energies, but quantum mechanics has replaced its picture of orbits." },
  "leaky-integrate-and-fire": { text: "The whole cell is replaced by one capacitor with a leak. The moment at which it fires is put in by hand." },
  "van-der-waals-equation": { text: "Hard spheres and an average pull stand in for the real forces between molecules. The two constants are fitted, and the error does not vanish under any condition that a real gas meets, except where the equation turns into the ideal gas law." },
  "mean-free-path": { text: "Molecules are taken as hard spheres of a fitted radius. Real molecules are not, and the error does not vanish under any condition." },
  "k-alpha-energy": { text: "One electron left in the K shell is taken to hide exactly one unit of the charge of the nucleus, and all other electrons are left out. This picture is put in by hand." },
  "goldman-hodgkin-katz": { text: "A constant electric field across the membrane is assumed, and the permeabilities are fitted." },
  "ionic-crystal-energy": { text: "The repulsion A/rⁿ is a fitted form: A and n are chosen to match measurements. Only the electric attraction is derived." },
  "planet-surface-temperature": { text: "The atmosphere is replaced by one layer whose emissivity was chosen to fit the Earth." },
  "electron-mobility": { text: "The steady friction mv/τ on each electron is the invented mechanism of the Drude model, with a fitted time τ." },
  "electron-thermal-conductivity": { text: "It starts from the estimate K = ⅓Cvℓ of kinetic theory, with the collision time of the Drude picture." },
  "debye-frequency": { text: "Debye's model gives every vibration the same speed and cuts the list off at this frequency so that the count is right. A real crystal has no such cut-off." },
  "curie-weiss-law": { text: "The pull of the neighbours is replaced by an average field. No real magnet meets a condition under which this becomes exact." },
  "mean-field-magnetisation": { text: "Each spin feels only the average of its neighbours. No real magnet meets a condition under which this becomes exact." },
  "lorentz-permittivity-real": { text: "The electron held by a spring and slowed by a drag is an invented mechanism, with fitted constants." },
  "lorentz-permittivity-imaginary": { text: "The electron held by a spring and slowed by a drag is an invented mechanism, with fitted constants." },
  "lorenz-equation-x": { text: "Only one pattern of the flow and two of the temperature are kept. Real convection does not meet a condition under which this is exact." },
  "lorenz-equation-y": { text: "Only one pattern of the flow and two of the temperature are kept. Real convection does not meet a condition under which this is exact." },
  "lorenz-equation-z": { text: "Only one pattern of the flow and two of the temperature are kept. Real convection does not meet a condition under which this is exact." },
  "munk-layer-width": { text: "The friction is given the form of viscous friction with an eddy viscosity that is chosen to suit. It is not a property of water." },
  "gas-viscosity": { text: "An estimate from the hard-sphere picture: one speed for all molecules and one sixth of them moving each way." },
  "reynolds-analogy": { text: "It assumes that lumps of turbulent fluid carry heat and momentum alike." },
};

/** Laws found by measurement that no source calls empirical in so many words (those are in empirical.ts): why they count as measured. */
export const MEASURED: Record<string, { ref?: string; where?: string; text: string }> = {
  "capacitance-with-dielectric": { text: "That the voltage falls by one fixed factor κ for a given material, whatever the charge, is found by measurement. It is a law of the material, like Ohm's law." },
  "photon-energy": { text: "That light of frequency f gives and takes energy only in packets of hf was found by measurement, in the light of hot bodies and in the photoelectric effect. The five theories of this set describe light as a wave and do not give the packets. Quantum field theory, which is not in this set, explains them: there each wave of one frequency behaves as a quantum oscillator, with energies hf apart. The equations under \"Follows from\" give the packets only with that added step." },
  "magnetic-field-solenoid-with-core": { text: "That the core answers in proportion to the field, with one fixed number for the material, is found by measurement and fails for iron. It is a law of the material." },
  "polarisation-linear": { text: "That a material is polarised in proportion to the field, with one fixed number, is found by measurement. It is a law of the material." },
  "colebrook-equation": { text: "It is a fit to the measured friction in commercial pipes." },
  "spin-magnetic-moment-z": { text: "The magnet of the spin is twice as strong as an orbit with the same angular momentum would make it. The starting principle of spin gives the angular momentum, but not this factor. Without relativity it has to be put in by hand, and it agrees with measurement. Dirac's equation gives the factor 2, and quantum field theory makes it larger by about one part in a thousand. Neither is connected to the foundations of this set.", ref: "seago-qt", where: "chapter \"Dirac Equation in an EM Field\", \"Spin Term\"" },
  "resistivity-temperature": { text: "It is a straight line drawn through measured values, with one measured number for each material." },
};

/** Entries that probably rest on something deeper, but for which no usable source was found: what is missing. */
export const NOT_CONNECTED: Record<string, string> = {
  "running-strong-coupling": "It follows from quantum chromodynamics, the theory of the force between quarks. That theory has no entry in this set.",
  "detailed-balance": "Its source derives it from two assumptions: that all states of a closed system are equally likely, and that each jump is as fast as its reverse. Neither has an entry in this set.",
  "wall-tension-sphere": "It should follow from the balance of forces on half of the sphere, as the stress in the wall of a spherical vessel does. No source that was read makes the step.",
  "diffusion-flux-membrane": "It should follow from Fick's law for a thin sheet. No source that was read makes the step from concentrations to the pressures used here.",
  "fick-principle": "It should follow from conservation of mass: the oxygen taken up is what the blood brings in less what it carries away. No source with open terms that says so was found.",
  "korteweg-de-vries-equation": "It should follow from the equations of flow for long, low waves. No open source that makes the step was found.",
  "eyring-reverberation-time": "It should follow from sound that loses the same share at every reflection. No open source that makes the step was found.",
  "hertz-contact-radius": "It should follow from Hooke's law for two curved bodies. The sources that were read state the formula without deriving it.",
  "ising-square-magnetisation": "It is an exact result for this model. The sources that were read quote it without showing how it is found.",
  "ultrasound-reflection": "It should follow from the wave equation, with pressure and velocity matched at the boundary. The source found says so in a footnote and does not show the step.",
  "flux-freezing": "It should follow from Faraday's law in a fluid that conducts very well. The one derivation found carries its author's own doubt.",
  "bethe-formula": "It should follow from Coulomb's law and quantum mechanics. The source found names the method and does not carry it out.",
  "kelvin-thermoelectric-relation": "Its source derives it from Onsager's relations, which have no entry in this set.",
  "mass-law-transmission-loss": "It should follow from the equations of sound at a heavy wall. The source found could be read only in part.",
  "shot-noise-current": "It should follow from the statistics of charges that arrive one by one. The source found could be read only in part.",
  "de-broglie-frequency": "For a slow particle, Schrödinger's equation gives a wave that swings at a rate set by its energy, counted without the rest energy. The relation as stated here counts the full energy, and that belongs to relativistic quantum theory, which is not in this set.",
  "de-broglie-wavelength-kinetic-energy": "It needs λ = h/p for a particle at any speed. This set derives that relation only for slow particles. For fast ones it belongs to relativistic quantum theory, which is not in this set.",
  "nodal-precession": "It should follow from Newton's gravity for a flattened planet and from the law of motion, averaged over one round of the orbit. The source names the cause and states the rate without deriving it.",
  "periapsis-precession-oblateness": "It should follow from Newton's gravity for a flattened planet and from the law of motion, averaged over one round of the orbit. The source names the cause and states the rate without deriving it.",
  "ion-sound-speed": "It should follow from the motion of the ions under the pressure of the ions and the electrons, much as the speed of sound in a gas does. No open source that derives it was found.",
  "plasma-collision-frequency": "It should follow from Coulomb's law, added up over the many small turns that a charged particle makes. The source states the formula without deriving it.",
  "hawking-temperature-rotating": "It follows from quantum theory in the curved space and time round a black hole. That theory joins general relativity to quantum field theory and is not in this set.",
  "squid-current": "It needs the rule for the current through a weak point between two superconductors, I = J_c sin δ. That rule has no entry in this set.",
  "breit-wigner-capture": "It should follow from quantum mechanics for a nucleus that holds the neutron for a short time. The source states the formula without deriving it.",
  "klein-gordon-equation": "It joins quantum mechanics to special relativity for a particle without spin. Neither theory gives it alone. Its home is quantum field theory, which has no foundation in this set.",
  "dirac-equation": "It joins quantum mechanics to special relativity for an electron. Neither theory gives it alone: it was built to satisfy both. Its home is quantum field theory, which has no foundation in this set.",
  "cantilever-bar-frequencies": "It should follow from the bending of a bar and from the law of motion for each short piece of it. The one source that derives it could not be read.",
};

/** Read one by one: each follows from definitions, geometry or mathematics alone, and says nothing new about nature. */
export const FROM_DEFINITIONS: string[] = [
  "velocity-constant-acceleration", "work-constant-force", "centripetal-acceleration", "average-velocity-constant-acceleration",
  "power-force-velocity", "force-from-potential-energy", "angular-velocity-constant-acceleration", "parallel-axis-theorem",
  "rotational-work", "average-angular-velocity-constant-acceleration", "volume-flow-rate", "rotating-frame-derivative",
  "euler-equation-variational", "wave-speed", "intensity-spherical", "shock-wave-angle", "work-by-gas", "wavelength-in-medium",
  "maximum-electrical-work", "electrolysis-charge", "dilution", "gibbs-energy-of-reaction", "compliance-lung-chest-wall",
  "evaporative-cooling", "visual-acuity-distance", "sound-level-difference", "ultrasound-echo-depth", "microscope-total-magnification",
  "gamma-attenuation", "mri-field-of-view", "mri-spatial-resolution", "mri-scan-time", "launch-azimuth", "synodic-period",
  "mean-density-planet", "transit-depth", "parallax-distance", "telescope-collecting-area", "photon-counting-noise",
  "photon-mean-free-path", "radiative-transfer-equation", "mass-inside-radius-star", "nuclear-reaction-rate-density", "coherence-time",
  "fixed-point-stability", "stability-two-dimensions", "map-error-step", "closed-loop-gain", "sampling-theorem", "shannon-capacity",
  "binomial-variance", "poisson-distribution", "stirling-approximation", "random-walk-mean-square", "torsional-shear-strain",
  "mass-flow-rate", "view-factor-reciprocity", "polarisation-degree",
];
