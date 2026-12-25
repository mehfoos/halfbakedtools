// The five theories that the contents page and the map start from, and their foundation equations. Which equations count as
// foundations is this tool's own choice, explained on the methods page; each theory has a source that shows its equations at or
// near the start of the theory, and `says` tells how. Data only: pages and maps read it through web/foundations.ts.
//
// PRINCIPLES holds six laws that whole fields take as given although deeper physics limits or explains them. They are starting points
// too, but not foundations: they are named, drawn and counted apart.

export type Theory = {
  id: string;
  name: string;
  summary: string; // two sentences
  place: string; // how it stands to the other theories
  equations: string[]; // entry ids, in reading order
  also?: string[]; // entries that belong to it because of what it is built on, though no foundation of it leads to them
  joint?: true; // its equations are parts of one statement, so what rests on one is counted for all
  basis: { ref: string; where: string; says: string }; // how a source treats these equations
};

export const THEORIES: Theory[] = [
  {
    id: "general-relativity", name: "General relativity",
    summary: "Mass and energy bend space and time, and everything that falls freely follows the bends. Where gravity is weak and things move slowly, this becomes Newton's gravity.",
    place: "General relativity is built on special relativity: in a small room that falls freely, everything happens as special relativity says. Where gravity is weak and things move slowly, it gives Newton's gravity.",
    equations: ["einstein-field-equation", "geodesic-equation"],
    also: ["line-element", "gravitational-redshift-height"], // the metric is what the theory is written in; the second rests on the equivalence principle
    basis: {
      ref: "rubilar-rg", where: "chapter \"Motivaciones para RG: Relatividad Especial y Gravitación newtoniana\" on the equivalence principle, and chapter \"La teoría de Einstein de la gravitación\", \"Ecuaciones de campo de Einstein\" and \"Límite Newtoniano\"",
      says: "The source builds the theory on the equivalence principle: gravity makes all bodies fall alike, so in a small room that falls freely it cannot be felt. It then takes the field equations as a postulate, which only observations can test. Bodies that no other force acts on follow geodesics.",
    },
  },
  {
    id: "electromagnetism", name: "Electromagnetism",
    summary: "Charges and currents make electric and magnetic fields, and the fields push on charges. Electricity, magnetism, light and radio all follow from these five equations.",
    place: "Its equations already obey special relativity and need no change for fast motion. They describe light as a wave. That light also comes in packets of energy lies outside them, and is taken here from measurement.",
    equations: ["maxwell-gauss-electric", "maxwell-gauss-magnetic", "maxwell-faraday", "maxwell-ampere", "lorentz-force"],
    basis: {
      ref: "openstax-up2", where: "Section 16.1, under \"Maxwell's Equations\"",
      says: "Maxwell's equations and the Lorentz force law together hold all the laws of electricity and magnetism.",
    },
  },
  {
    id: "quantum-mechanics", name: "Quantum mechanics",
    summary: "Small things such as electrons are described by a wave function. One equation says how it changes with time, and another turns it into the chance of finding the particle at a place.",
    place: "For large things quantum mechanics gives the mechanics of Newton. In the form used here it holds for particles far slower than light. It has no spin in it: spin is added as a starting principle. Quantum field theory, which joins it to special relativity and electromagnetism, is not in this set.",
    equations: ["schrodinger-equation-time-dependent", "probability-from-wave-function"],
    basis: {
      ref: "seago-pqm", where: "part \"Recap\", the postulates and \"Time Development\", and part \"Dynamics\", \"The Schrödinger Equation\"",
      says: "Both are postulates: the theory starts from them and does not derive them. The source writes the first in its general form, iħ ∂Ψ/∂t = HΨ, where H stands for the total energy of the system. The entry here is the case of one slow particle on a line. The second gives, in the source, the chance of each result for any quantity that can be measured. The entry here is the case of position.",
    },
  },
  {
    id: "statistical-mechanics", name: "Statistical mechanics",
    summary: "Large numbers of particles behave predictably, because nearly all the ways of arranging them look the same from outside. Counting the arrangements gives entropy, and entropy leads to temperature, pressure and heat.",
    place: "Statistical mechanics is not a theory of motion. It counts the states that mechanics allows, classical or quantum, and for very many particles this gives thermodynamics.",
    equations: ["boltzmann-entropy"],
    basis: {
      ref: "bedaque-statmech", where: "part \"Foundations of Statistical Mechanics\", \"Introduction to Thermodynamics\", and part \"Thermodynamics\", first paragraph and the properties of the entropy",
      says: "The source takes every microstate of a system to be equally likely. This is the real starting assumption, and the entropy counts the microstates. If the entropy is known as a function of energy, volume and number of particles, everything else about the thermodynamics of a system can be found from it.",
    },
  },
  {
    id: "special-relativity", name: "Special relativity",
    summary: "The speed of light is the same for everyone, so people who move past each other measure different lengths and times. These two equations turn one person's measurements into the other's.",
    place: "Special relativity is general relativity without gravity, and general relativity is built on it. Electromagnetism already obeys it, and for things far slower than light it agrees with the mechanics of Newton.",
    equations: ["lorentz-transformation-position", "lorentz-transformation-time"],
    joint: true,
    basis: {
      ref: "openstax-up3", where: "Section 5.5, first paragraph and \"The Lorentz Transformation Equations\"",
      says: "The source starts from the two postulates of relativity and derives the transformation from them, using the length contraction found earlier. It then shows that the transformation gives slow clocks and shortened lengths back. Taking the transformation as the start is this tool's choice.",
    },
  },
];

export type Principle = { id: string; short: string; text: string; sources: { ref: string; where: string }[] };
export const PRINCIPLES: { id: string; name: string; summary: string; equations: Principle[] } = {
  id: "starting-principles", name: "Starting principles",
  summary: "Conservation of energy, conservation of mass, the rule for identical particles, the spin of a particle, de Broglie's relations for matter waves and the Dirac equation. The sources take them as given, and much of the physics of heat, of flow, of atoms and of fast particles starts from them. They are not foundations here, because deeper physics explains or limits them, and shows that conservation of mass is not exact.",
  equations: [
    {
      id: "first-law-of-thermodynamics", short: "conservation of energy",
      text: "Every source that was read takes this law as given. Deeper theory gives a reason why energy is conserved in mechanics: the laws are the same at every moment (Noether's theorem). No source that was read derives the law with heat in it from there.",
      sources: [{ ref: "seago-lagrangian", where: "\"The Energy Function\"" }],
    },
    {
      id: "mass-conservation-flow", short: "conservation of mass",
      text: "One source calls the conservation of mass an assumption that cannot be proven. It is not exact: in relativity, mass can turn into other forms of energy. For flows at everyday speeds the difference is far too small to notice.",
      sources: [{ ref: "tilton-fluids", where: "PDF page 79" }, { ref: "openstax-up3", where: "section 5.9" }],
    },
    {
      id: "identical-particles", short: "identical particles",
      text: "Two particles of the same kind cannot be told apart, so swapping them may change the wave function only by its sign. One source calls the change of sign for electrons a postulate of its own, which does not follow from Schrödinger's equation. Deeper theory decides the sign: it changes for particles with half-integer spin and stays for those with whole-number spin. One source names this theorem and does not prove it. Its proof needs quantum theory joined with relativity, which none of the sources read for this carries out.",
      sources: [{ ref: "beddard-maths", where: "chapter 7, section 3.2 \"Slater Determinants\"" }, { ref: "seago-pqm", where: "part \"Angular Momentum and Spin\", \"Identical Particles\"" }, { ref: "openstax-up3", where: "section 11.1, \"Classification by spin\"" }],
    },
    {
      id: "spin-angular-momentum", short: "spin",
      text: "A particle has an angular momentum of its own, with a size fixed by its kind: half a unit for an electron. It was found in the fine lines of spectra, and the sources take it as given: one states the rule as something that has been found, another takes spin as a property that obeys the rules of angular momentum. Schrödinger's equation as used here has no spin in it. Dirac's equation, which joins quantum mechanics to special relativity, has the spin of the electron built in and explains it. That equation is a starting principle of this set too.",
      sources: [{ ref: "openstax-up3", where: "section 8.3, first two paragraphs" }, { ref: "seago-pqm", where: "part \"Angular Momentum and Spin\", \"Spin\"" }, { ref: "seago-qt", where: "chapter \"Dirac Equation\", \"Rest Frame Solutions\", \"Spin\"" }],
    },
    {
      id: "de-broglie-frequency", short: "de Broglie's relations",
      text: "De Broglie proposed that every particle has a wave, with a frequency set by its energy, E = hf, and a wavelength set by its momentum, λ = h/p. Here E is the full energy of relativity, and the relations are meant for a particle at any speed. The sources call this a hypothesis or a postulate. One shows that special relativity suggests it: energy and momentum change together from one observer to another in the same way as frequency and wave number do, so if the relations hold for one observer they hold for all. That makes them consistent, not proven. They are not a foundation here. For a slow particle Schrödinger's equation already gives λ = h/p, and that entry stays under the foundations. The relations for any speed belong to relativistic quantum theory, which is not in this set.",
      sources: [{ ref: "openstax-up3", where: "section 6.5, \"De Broglie's Matter Waves\"" }, { ref: "mit-8-04", where: "lecture notes 4, equations 1.14 to 1.21" }],
    },
    {
      id: "dirac-equation", short: "the Dirac equation",
      text: "Dirac looked for an equation for the electron that is of first order in time, like Schrödinger's, and whose solutions all obey the relation between energy and momentum of special relativity. The sources say that he posited the equation to meet these demands. None derives it from the foundations of this set. For a slow particle it gives Schrödinger's equation back, and it has the spin of the electron built in. It is not a foundation here, because read as the equation of one particle it does not hold up: it has solutions of negative energy, and one source concludes from them that quantum field theory is needed. That theory is not in this set.",
      sources: [{ ref: "seago-qt", where: "chapter \"Dirac Equation\", sections \"The Form of the Equation\" and \"Interpretation of Negative Energy Solutions\"" }, { ref: "mit-8-06", where: "chapter 2, section 2.3" }, { ref: "tissino-tp", where: "file mar23, \"Historical derivation of the Dirac equation\"" }],
    },
  ],
};
