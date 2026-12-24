// The five theories that the contents page and the map start from, and their foundation equations. Which equations count as
// foundations is this tool's own choice, explained on the methods page; each theory has a source that shows its equations at or
// near the start of the theory, and `says` tells how. Data only: pages and maps read it through web/foundations.ts.

export type Theory = {
  id: string;
  name: string;
  summary: string; // two sentences
  equations: string[]; // entry ids, in reading order
  basis: { ref: string; where: string; says: string }; // how a source treats these equations
};

export const THEORIES: Theory[] = [
  {
    id: "general-relativity", name: "General relativity",
    summary: "Mass and energy bend space and time, and everything that falls freely follows the bends. Where gravity is weak and things move slowly, this becomes Newton's gravity.",
    equations: ["einstein-field-equation", "geodesic-equation"],
    basis: {
      ref: "rubilar-rg", where: "chapter \"La teoría de Einstein de la gravitación\", \"Ecuaciones de campo de Einstein\" and \"Límite Newtoniano\"",
      says: "The theory takes the field equations as a postulate, which only observations can test. Bodies that no other force acts on follow geodesics.",
    },
  },
  {
    id: "electromagnetism", name: "Electromagnetism",
    summary: "Charges and currents make electric and magnetic fields, and the fields push on charges. Electricity, magnetism, light and radio all follow from these five equations.",
    equations: ["maxwell-gauss-electric", "maxwell-gauss-magnetic", "maxwell-faraday", "maxwell-ampere", "lorentz-force"],
    basis: {
      ref: "openstax-up2", where: "Section 16.1, under \"Maxwell's Equations\"",
      says: "Maxwell's equations and the Lorentz force law together hold all the laws of electricity and magnetism.",
    },
  },
  {
    id: "quantum-mechanics", name: "Quantum mechanics",
    summary: "Small things such as electrons are described by a wave function. One equation says how it changes with time, and another turns it into the chance of finding the particle at a place.",
    equations: ["schrodinger-equation-time-dependent", "probability-from-wave-function"],
    basis: {
      ref: "seago-pqm", where: "part \"Recap\", the postulates, and part \"Dynamics\", \"The Schrödinger Equation\"",
      says: "Both are postulates: the theory starts from them and does not derive them.",
    },
  },
  {
    id: "statistical-mechanics", name: "Statistical mechanics",
    summary: "Large numbers of particles behave predictably, because some arrangements are far more common than others. Counting the arrangements gives entropy, and entropy leads to temperature, pressure and heat.",
    equations: ["boltzmann-entropy"],
    basis: {
      ref: "bedaque-statmech", where: "part \"Thermodynamics\", first paragraph",
      says: "If the entropy is known as a function of energy, volume and number of particles, everything else about the thermodynamics of a system can be found from it.",
    },
  },
  {
    id: "special-relativity", name: "Special relativity",
    summary: "The speed of light is the same for everyone, so people who move past each other measure different lengths and times. These two equations turn one person's measurements into the other's.",
    equations: ["lorentz-transformation-position", "lorentz-transformation-time"],
    basis: {
      ref: "openstax-up3", where: "Section 5.5, first paragraph and \"The Lorentz Transformation Equations\"",
      says: "The source starts from the two postulates of relativity and derives the transformation from them, using the length contraction found earlier. It then shows that the transformation gives slow clocks and shortened lengths back. Taking the transformation as the start is this tool's choice.",
    },
  },
];
