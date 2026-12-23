// Subjects and their topics, and the levels. Both are this tool's own grouping, not a source's.
// Only subjects that hold entries are shown.
export type Topic = { id: string; name: string };
export type Subject = { id: string; name: string; short: string; topics: Topic[] };

export const SUBJECTS: Subject[] = [
  {
    id: "mechanics", name: "Mechanics", short: "Mechanics",
    topics: [
      { id: "motion-along-a-line", name: "Motion along a line" },
      { id: "motion-in-a-plane", name: "Projectiles and circular motion" },
      { id: "forces-and-momentum", name: "Forces and momentum" },
      { id: "common-forces", name: "Friction, springs and drag" },
      { id: "work-and-energy", name: "Work and energy" },
      { id: "collisions", name: "Impulse and collisions" },
      { id: "rotation", name: "Rotation" },
      { id: "elasticity", name: "Stretching and squeezing solids" },
      { id: "fluids", name: "Fluids" },
      { id: "fluid-dynamics", name: "Flow of fluids and gases" },
      { id: "gravitation", name: "Gravitation" },
      { id: "central-forces", name: "Central forces and scattering" },
      { id: "moving-frames", name: "Rotating frames, rigid bodies and coupled oscillators" },
      { id: "analytical-mechanics", name: "Lagrangian and Hamiltonian mechanics" },
      { id: "chaos", name: "Non-linear motion and chaos" },
    ],
  },
  {
    id: "waves", name: "Oscillations and waves", short: "Waves",
    topics: [
      { id: "oscillations", name: "Oscillations" },
      { id: "waves", name: "Waves" },
      { id: "sound", name: "Sound" },
    ],
  },
  {
    id: "thermodynamics", name: "Heat and thermodynamics", short: "Heat",
    topics: [
      { id: "heat", name: "Temperature and heat" },
      { id: "gases", name: "Gases and moving molecules" },
      { id: "laws-of-thermodynamics", name: "Laws of thermodynamics" },
      { id: "statistical-physics", name: "Statistical physics" },
    ],
  },
  {
    id: "electromagnetism", name: "Electricity and magnetism", short: "Electricity",
    topics: [
      { id: "electric-field", name: "Electric charge and field" },
      { id: "electric-potential", name: "Electric potential" },
      { id: "capacitors", name: "Capacitors" },
      { id: "circuits", name: "Currents and circuits" },
      { id: "magnetism", name: "Magnetic fields and forces" },
      { id: "induction", name: "Induction" },
      { id: "alternating-current", name: "Oscillating and alternating currents" },
      { id: "electromagnetic-waves", name: "Maxwell's equations and electromagnetic waves" },
      { id: "guided-waves", name: "Transmission lines and waveguides" },
      { id: "antennas", name: "Antennas and radiation" },
      { id: "plasmas", name: "Plasmas" },
    ],
  },
  {
    id: "optics", name: "Light and optics", short: "Light",
    topics: [
      { id: "reflection-refraction", name: "Reflection, refraction and polarisation" },
      { id: "lenses", name: "Mirrors, lenses and instruments" },
      { id: "interference", name: "Interference and diffraction" },
      { id: "beams-coherence", name: "Beams, resonators and coherence" },
    ],
  },
  {
    id: "relativity", name: "Relativity", short: "Relativity",
    topics: [{ id: "special-relativity", name: "Special relativity" }, { id: "general-relativity", name: "General relativity and black holes" }, { id: "gravitational-waves", name: "Gravitational waves" }],
  },
  {
    id: "quantum", name: "Quantum and atomic physics", short: "Quantum",
    topics: [
      { id: "photons", name: "Photons and matter waves" },
      { id: "quantum-mechanics", name: "Quantum mechanics" },
      { id: "atoms", name: "Atoms" },
      { id: "relativistic-quantum", name: "Relativistic quantum mechanics" },
    ],
  },
  {
    id: "matter", name: "Molecules and solids", short: "Solids",
    topics: [
      { id: "molecules", name: "Molecules" },
      { id: "solids", name: "Crystals, metals and semiconductors" },
    ],
  },
  {
    id: "nuclear", name: "Nuclear and particle physics", short: "Nuclear",
    topics: [
      { id: "nuclei", name: "Nuclei and radioactivity" },
      { id: "particles", name: "Particles and accelerators" },
      { id: "radiation-matter", name: "Radiation passing through matter" },
      { id: "reactors", name: "Neutrons and nuclear reactors" },
    ],
  },
  {
    id: "chemistry", name: "Physical chemistry", short: "Chemistry",
    topics: [
      { id: "mixtures", name: "Gases, solutions and concentrations" },
      { id: "phases", name: "Phase changes" },
      { id: "thermochemistry", name: "Heat and free energy of reactions" },
      { id: "chemical-equilibrium", name: "Chemical equilibrium" },
      { id: "acids-bases", name: "Acids and bases" },
      { id: "electrochemistry", name: "Electrochemistry" },
      { id: "kinetics", name: "Reaction rates" },
      { id: "statistical-thermodynamics", name: "Energy levels and heat" },
    ],
  },
  {
    id: "biology", name: "Physics of living things", short: "Living things",
    topics: [
      { id: "circulation", name: "Blood and the heart" },
      { id: "breathing", name: "Breathing" },
      { id: "body-energy", name: "Body heat and energy" },
      { id: "nerves", name: "Nerves and membranes" },
      { id: "muscles", name: "Muscles and movement" },
      { id: "cells-molecules", name: "Cells and molecules" },
      { id: "senses", name: "Eyes and ears" },
      { id: "medical-imaging", name: "Medical imaging" },
      { id: "radiation-body", name: "Radiation and the body" },
    ],
  },
  {
    id: "astronomy", name: "Astronomy and space", short: "Astronomy",
    topics: [
      { id: "spaceflight", name: "Orbits and spaceflight" },
      { id: "planets", name: "Planets and their air" },
      { id: "starlight", name: "Starlight and telescopes" },
      { id: "stellar-interiors", name: "Inside stars" },
      { id: "stellar-remnants", name: "Dead stars" },
      { id: "star-formation", name: "Gas clouds and the birth of stars" },
      { id: "cosmology", name: "The expanding universe" },
    ],
  },
  {
    id: "engineering", name: "Engineering", short: "Engineering",
    topics: [
      { id: "materials", name: "Stress and strain in materials" },
      { id: "shafts", name: "Shafts" },
      { id: "beams", name: "Beams" },
      { id: "vessels-columns", name: "Combined stress and columns" },
      { id: "pipes", name: "Pipes and pumps" },
      { id: "channels", name: "Open channels and groundwater" },
      { id: "heat-transfer", name: "Heat transfer" },
      { id: "engines", name: "Engines and turbines" },
      { id: "vibration-control", name: "Vibration, sound in rooms and control" },
    ],
  },
];

export const LEVELS: Record<number, { name: string; text: string }> = {
  1: { name: "Introductory", text: "Needs algebra only." },
  2: { name: "Intermediate", text: "Needs derivatives, vectors or a longer chain of ideas." },
  3: { name: "Advanced", text: "Needs more advanced mathematics." },
  4: { name: "Specialist", text: "Belongs to one specialist field." },
};
