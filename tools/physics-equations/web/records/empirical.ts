// The laws that a source itself calls empirical, or says were found as a pattern in measurements: which source says so
// (references.json), where, and what it says, in this tool's own words. pages/methods.astro says how this was decided.
export type Empirical = { ref: string; where: string; text: string };

export const EMPIRICAL_LAWS: Record<string, Empirical> = {
  "ohms-law": { ref: "openstax-up2", where: "section 9.4", text: "The source calls it an empirical law: something seen in experiments, which many materials follow and many do not." },
  "static-friction-maximum": { ref: "openstax-up1", where: "section 6.2", text: "The source calls the friction formulas empirical laws. They are useful in practice but are not general principles." },
  "kinetic-friction": { ref: "openstax-up1", where: "section 6.2", text: "The source calls the friction formulas empirical laws. They are useful in practice but are not general principles." },
  "hookes-law": { ref: "mit-8-01", where: "chapter 8", text: "Another source finds it by experiment: up to a certain stretch, the force of a spring grows in step with the stretch." },
  "coulombs-law": { ref: "mit-8-01", where: "chapter 8", text: "Another source says that Coulomb found it from experiments in the late 18th century." },
  "biot-savart-law": { ref: "openstax-up2", where: "section 12.1", text: "The source calls it an empirical law, named after two scientists who studied the force between a wire carrying a current and a magnet." },
  "linear-thermal-expansion": { ref: "openstax-up2", where: "section 1.3", text: "The source gives it as a summary of experiments." },
  "heat-conduction": { ref: "openstax-up2", where: "section 1.6", text: "The source says that it is deduced from experiments and confirmed by them." },
  "heat-temperature-change": { ref: "openstax-up2", where: "section 1.4", text: "The source gives it as what experiments show, and calls it a practical approximation." },
  "keplers-third-law": { ref: "openstax-up1", where: "section 13.5", text: "The source says that Kepler found his laws from Tycho Brahe's measurements of the planets. Newton's law of gravitation explained them later." },
  "wien-displacement-law": { ref: "openstax-up3", where: "section 6.1", text: "The source gives it as one of two laws that sum up experiments on the radiation of a black body. Planck's formula explained it later." },
  "stefan-boltzmann-law": { ref: "openstax-up3", where: "section 6.1", text: "The source gives it as one of two laws that sum up experiments on the radiation of a black body. Planck's formula explained it later." },
  "balmer-formula": { ref: "openstax-up3", where: "section 6.4", text: "The source calls it an empirical formula. It described the measured lines before anyone could explain them." },
  "rydberg-formula": { ref: "openstax-up3", where: "section 6.4", text: "The source says that it sums up all the measurements of hydrogen's lines. Bohr's model explained it later." },
  "hubble-law": { ref: "openstax-up3", where: "section 11.6", text: "The source reads it off a graph of measured speeds and distances of galaxies." },
  "snells-law": { ref: "openstax-up3", where: "section 1.3", text: "The source says that Snell's experiments showed it. It can also be derived from the wave nature of light." },
  "critical-magnetic-field": { ref: "mit-6-763", where: "lecture 16", text: "The second source says that this is the form found in experiments." },
  "hookes-law-stress-strain": { ref: "mit-3-11", where: "Introduction to Elasticity", text: "The second source calls it an approximation that is seen to hold fairly well for many materials, as long as the stresses are not too large." },
  "hookes-law-shear": { ref: "mit-8-01", where: "section 26.3", text: "Another source gives it as what experiment shows for many materials when the shear stress is small enough." },
  "fourier-law": { ref: "mit-16-050", where: "Part 3, section 2.0", text: "The source says that the law is rooted in experiment, and adds a simple picture of why it is plausible." },
  "darcys-law": { ref: "tudelft-hydrology", where: "chapter 6", text: "The second source calls it an empirical formula, and describes Darcy's experiment with water flowing through a cylinder of sand." },
  "manning-equation": { ref: "rivr", where: "technical vignette, section 2", text: "The second source calls it semi-empirical: partly theory, partly fitted to measurements." },
  "haaland-equation": { ref: "maurer-hydraulics", where: "section 4.4.2", text: "The source calls it an empirical approximation to the Colebrook equation." },
  "swamee-jain-friction-factor": { ref: "maurer-hydraulics", where: "section 4.4.2", text: "The source calls it an empirical equation, one of many that stand in for the Colebrook equation." },
  "arrhenius-equation": { ref: "mit-5-62", where: "lecture 29", text: "Another source calls it the empirical Arrhenius expression, and compares it with the result of a theory of collisions." },
  "effusion-graham": { ref: "openstax-chem", where: "sections 9.4 and 9.5", text: "The source says that Graham formulated it in 1832 after studying how fast different gases escape. The kinetic theory of gases explained it later." },
  "muscle-force-length": { ref: "duarte-bmc", where: "Muscle modeling, introduction", text: "The source says that such models use freely chosen functions that reproduce experimental results. It calls them phenomenological, as opposed to models built on the mechanism inside the muscle." },
  "hill-force-velocity": { ref: "duarte-bmc", where: "Muscle modeling, introduction", text: "The source says that such models use freely chosen functions that reproduce experimental results. It calls them phenomenological, as opposed to models built on the mechanism inside the muscle." },
};
