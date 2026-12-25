// All the records, gathered from web/records/. Everything the tool shows is generated from these and from
// ../references.json (cited by id). See README.md, "Adding an equation".
import type { Checks, Entry } from "./records/types.ts";
import { MECHANICS } from "./records/mechanics.ts";
import { RELATIVITY } from "./records/relativity.ts";
import { MOTION } from "./records/motion.ts";
import { FORCES } from "./records/forces.ts";
import { ORBITS } from "./records/orbits.ts";
import { ENERGY } from "./records/energy.ts";
import { COLLISIONS } from "./records/collisions.ts";
import { ROTATION } from "./records/rotation.ts";
import { ELASTICITY } from "./records/elasticity.ts";
import { FLUIDS } from "./records/fluids.ts";
import { OSCILLATIONS } from "./records/oscillations.ts";
import { WAVES } from "./records/waves.ts";
import { SOUND } from "./records/sound.ts";
import { HEAT } from "./records/heat.ts";
import { GASES } from "./records/gases.ts";
import { THERMODYNAMICS } from "./records/thermodynamics.ts";
import { ELECTRIC_FIELD } from "./records/electric-field.ts";
import { ELECTRIC_POTENTIAL } from "./records/electric-potential.ts";
import { CAPACITORS } from "./records/capacitors.ts";
import { CIRCUITS } from "./records/circuits.ts";
import { ALTERNATING_CURRENT } from "./records/alternating-current.ts";
import { MAGNETISM } from "./records/magnetism.ts";
import { INDUCTION } from "./records/induction.ts";
import { EM_WAVES } from "./records/em-waves.ts";
import { REFLECTION_REFRACTION } from "./records/reflection-refraction.ts";
import { LENSES } from "./records/lenses.ts";
import { INTERFERENCE } from "./records/interference.ts";
import { PHOTONS } from "./records/photons.ts";
import { QUANTUM_MECHANICS } from "./records/quantum-mechanics.ts";
import { ATOMS } from "./records/atoms.ts";
import { MOLECULES_SOLIDS } from "./records/molecules-solids.ts";
import { NUCLEI } from "./records/nuclei.ts";
import { PARTICLES } from "./records/particles.ts";
import { MATERIALS } from "./records/materials.ts";
import { SHAFTS } from "./records/shafts.ts";
import { BEAMS } from "./records/beams.ts";
import { VESSELS_COLUMNS } from "./records/vessels-columns.ts";
import { PIPES } from "./records/pipes.ts";
import { CHANNELS } from "./records/channels.ts";
import { HEAT_TRANSFER } from "./records/heat-transfer.ts";
import { ENGINES } from "./records/engines.ts";
import { QUANTITIES as QUANTITIES_BASIC } from "./records/quantities.ts";
import { QUANTITIES_FORCES } from "./records/quantities-forces.ts";
import { QUANTITIES_ENERGY } from "./records/quantities-energy.ts";
import { QUANTITIES_ROTATION } from "./records/quantities-rotation.ts";
import { SECOND_AGREES, SECOND_DATE, SECOND_PARTLY, SECOND_REF } from "./records/second-source.ts";
import { EMPIRICAL_LAWS } from "./records/empirical.ts";
import { FURTHER, FURTHER_DATE, FURTHER_NAMES, type Further } from "./records/further-sources.ts";
import { FURTHER_ENGINEERING, FURTHER_ENGINEERING_DATE } from "./records/further-sources-engineering.ts";
import { FURTHER_BIOLOGY, FURTHER_BIOLOGY_DATE } from "./records/further-sources-biology.ts";
import { FURTHER_RELATIVITY, FURTHER_RELATIVITY_DATE } from "./records/further-sources-relativity.ts";
import { FURTHER_GAPS, FURTHER_GAPS_DATE } from "./records/further-sources-gaps.ts";
import { FURTHER_FLOW, FURTHER_FLOW_DATE } from "./records/further-sources-flow.ts";
import { FURTHER_MODERN, FURTHER_MODERN_DATE } from "./records/further-sources-modern.ts";
import { FURTHER_ASTRONOMY, FURTHER_ASTRONOMY_DATE } from "./records/further-sources-astronomy.ts";
import { FURTHER_CHEMISTRY, FURTHER_CHEMISTRY_DATE } from "./records/further-sources-chemistry.ts";
import { FURTHER_MECHANICS, FURTHER_MECHANICS_DATE } from "./records/further-sources-mechanics.ts";
import { FURTHER_FOUNDATIONS, FURTHER_FOUNDATIONS_DATE } from "./records/further-sources-foundations.ts";
import { QUANTITIES_WAVES } from "./records/quantities-waves.ts";
import { QUANTITIES_HEAT } from "./records/quantities-heat.ts";
import { QUANTITIES_ELECTRIC } from "./records/quantities-electric.ts";
import { QUANTITIES_MAGNETIC } from "./records/quantities-magnetic.ts";
import { QUANTITIES_LIGHT } from "./records/quantities-light.ts";
import { QUANTITIES_QUANTUM } from "./records/quantities-quantum.ts";
import { QUANTITIES_STRUCTURES } from "./records/quantities-structures.ts";
import { QUANTITIES_BEAMS } from "./records/quantities-beams.ts";
import { QUANTITIES_HYDRAULICS } from "./records/quantities-hydraulics.ts";
import { QUANTITIES_HEAT_TRANSFER } from "./records/quantities-heat-transfer.ts";
import { ANALYTICAL_MECHANICS } from "./records/analytical-mechanics.ts";
import { CENTRAL_FORCES } from "./records/central-forces.ts";
import { MOVING_FRAMES } from "./records/moving-frames.ts";
import { QUANTITIES_ANALYTICAL } from "./records/quantities-analytical.ts";
import { QUANTITIES_FRAMES } from "./records/quantities-frames.ts";
import { KINETICS } from "./records/kinetics.ts";
import { EQUILIBRIUM } from "./records/equilibrium.ts";
import { ELECTROCHEMISTRY } from "./records/electrochemistry.ts";
import { SOLUTIONS } from "./records/solutions.ts";
import { THERMOCHEMISTRY } from "./records/thermochemistry.ts";
import { STATISTICAL_THERMO } from "./records/statistical-thermo.ts";
import { QUANTITIES_CHEMISTRY } from "./records/quantities-chemistry.ts";
import { QUANTITIES_THERMO } from "./records/quantities-thermo.ts";
import { QUANTITIES_REACTIONS } from "./records/quantities-reactions.ts";
import { QUANTITIES_SOLUTIONS } from "./records/quantities-solutions.ts";
import { BODY } from "./records/body.ts";
import { NERVES } from "./records/nerves.ts";
import { CELLS } from "./records/cells.ts";
import { MUSCLES } from "./records/muscles.ts";
import { SENSES } from "./records/senses.ts";
import { IMAGING } from "./records/imaging.ts";
import { QUANTITIES_BODY } from "./records/quantities-body.ts";
import { QUANTITIES_NERVES } from "./records/quantities-nerves.ts";
import { QUANTITIES_IMAGING } from "./records/quantities-imaging.ts";
import { SPACEFLIGHT } from "./records/spaceflight.ts";
import { PLANETS } from "./records/planets.ts";
import { STARLIGHT } from "./records/starlight.ts";
import { STELLAR } from "./records/stellar.ts";
import { INTERSTELLAR } from "./records/interstellar.ts";
import { GALAXIES } from "./records/galaxies.ts";
import { PLASMA } from "./records/plasma.ts";
import { CURVED_SPACETIME } from "./records/curved-spacetime.ts";
import { QUANTUM_SOLIDS } from "./records/quantum-solids.ts";
import { QUANTITIES_QUANTUM_SOLIDS } from "./records/quantities-quantum-solids.ts";
import { WAVE_OPTICS } from "./records/wave-optics.ts";
import { QUANTITIES_WAVE_OPTICS } from "./records/quantities-wave-optics.ts";
import { GUIDED_WAVES } from "./records/guided-waves.ts";
import { FLUID_DYNAMICS } from "./records/fluid-dynamics.ts";
import { NUCLEAR_REACTORS } from "./records/nuclear-reactors.ts";
import { QUANTITIES_NUCLEAR_REACTORS } from "./records/quantities-nuclear-reactors.ts";
import { NONLINEAR } from "./records/nonlinear.ts";
import { QUANTITIES_NONLINEAR } from "./records/quantities-nonlinear.ts";
import { VIBRATION_CONTROL } from "./records/vibration-control.ts";
import { QUANTITIES_VIBRATION_CONTROL } from "./records/quantities-vibration-control.ts";
import { QUANTITIES_FLUID_DYNAMICS } from "./records/quantities-fluid-dynamics.ts";
import { RANDOM_MOTION } from "./records/random-motion.ts";
import { QUANTITIES_RANDOM_MOTION } from "./records/quantities-random-motion.ts";
import { QUANTITIES_GUIDED_WAVES } from "./records/quantities-guided-waves.ts";
import { QUANTITIES_GRAVITY } from "./records/quantities-gravity.ts";
import { QUANTITIES_SPACEFLIGHT } from "./records/quantities-spaceflight.ts";
import { QUANTITIES_STELLAR } from "./records/quantities-stellar.ts";
import { QUANTITIES_INTERSTELLAR } from "./records/quantities-interstellar.ts";
import type { Quantity } from "./records/types.ts";

export type * from "./records/types.ts";
export { CONSTANTS } from "./records/constants.ts";
export { FAMILIES } from "./records/families.ts";
export { SUBJECTS, LEVELS } from "./records/subjects.ts";
export { PRINCIPLES, THEORIES } from "./records/theories.ts";
export type { Principle, Theory } from "./records/theories.ts";
export { SPECIAL_CASES } from "./records/special-cases.ts";
export { DEEPER_LINKS } from "./records/deeper-links.ts";
export type { DeeperLink } from "./records/deeper-links.ts";
export { FURTHER_LINKS } from "./records/further-links.ts";
export type { FurtherLink } from "./records/further-links.ts";
export { LINK_ROLES, ROUTES } from "./records/link-roles.ts";
export { FROM_DEFINITIONS, MEASURED, MODELS, NOT_CONNECTED } from "./records/standings.ts";
export type { SpecialCase } from "./records/special-cases.ts";
export type { Subject, Topic } from "./records/subjects.ts";

/** The lists of further second sources, one for each batch, with the day they were read. */
const FURTHER_LISTS: [Record<string, Further>, string][] = [
  [FURTHER, FURTHER_DATE], [FURTHER_ENGINEERING, FURTHER_ENGINEERING_DATE], [FURTHER_MECHANICS, FURTHER_MECHANICS_DATE],
  [FURTHER_CHEMISTRY, FURTHER_CHEMISTRY_DATE], [FURTHER_BIOLOGY, FURTHER_BIOLOGY_DATE], [FURTHER_ASTRONOMY, FURTHER_ASTRONOMY_DATE],
  [FURTHER_RELATIVITY, FURTHER_RELATIVITY_DATE], [FURTHER_MODERN, FURTHER_MODERN_DATE], [FURTHER_FLOW, FURTHER_FLOW_DATE], [FURTHER_GAPS, FURTHER_GAPS_DATE],
  [FURTHER_FOUNDATIONS, FURTHER_FOUNDATIONS_DATE],
];

/** This entry's second source: Simple Nature (records/second-source.ts) or, where that has it only in part or not at all, another
 *  one (records/further-sources.ts, records/further-sources-engineering.ts, -mechanics.ts, -chemistry.ts, -biology.ts, -astronomy.ts, -relativity.ts, -modern.ts, -flow.ts, -gaps.ts, -foundations.ts). */
function secondSource(id: string): Checks {
  const simpleNature = { ref: SECOND_REF, name: "Simple Nature" };
  if (SECOND_AGREES[id]) return { second: { ...simpleNature, where: SECOND_AGREES[id], date: SECOND_DATE } };
  const list = FURTHER_LISTS.find(([l]) => l[id]);
  if (!list) return {};
  const f = list[0][id], date = list[1];
  const also = f.also ? { also: f.also } : SECOND_PARTLY[id] ? { also: { ...simpleNature, text: SECOND_PARTLY[id] } } : {};
  return { second: { ref: f.ref, name: FURTHER_NAMES[f.ref], where: f.where, date, ...(f.note ? { note: f.note } : {}), ...also } };
}

export const ENTRIES: Entry[] = [
  ...MECHANICS, ...MOTION, ...FORCES, ...ENERGY, ...COLLISIONS, ...ROTATION, ...ELASTICITY, ...FLUIDS, ...ORBITS, ...CENTRAL_FORCES, ...MOVING_FRAMES, ...ANALYTICAL_MECHANICS, ...OSCILLATIONS, ...WAVES, ...SOUND,
  ...HEAT, ...GASES, ...THERMODYNAMICS, ...ELECTRIC_FIELD, ...ELECTRIC_POTENTIAL, ...CAPACITORS, ...CIRCUITS, ...ALTERNATING_CURRENT, ...MAGNETISM, ...INDUCTION, ...EM_WAVES,
  ...REFLECTION_REFRACTION, ...LENSES, ...INTERFERENCE, ...RELATIVITY,
  ...PHOTONS, ...QUANTUM_MECHANICS, ...ATOMS, ...MOLECULES_SOLIDS, ...NUCLEI, ...PARTICLES,
  ...KINETICS, ...EQUILIBRIUM, ...ELECTROCHEMISTRY, ...SOLUTIONS, ...THERMOCHEMISTRY, ...STATISTICAL_THERMO,
  ...BODY, ...NERVES, ...CELLS, ...MUSCLES, ...SENSES, ...IMAGING,
  ...SPACEFLIGHT, ...PLANETS, ...STARLIGHT, ...STELLAR, ...INTERSTELLAR, ...GALAXIES, ...PLASMA, ...CURVED_SPACETIME, ...QUANTUM_SOLIDS, ...WAVE_OPTICS, ...GUIDED_WAVES, ...FLUID_DYNAMICS, ...NUCLEAR_REACTORS, ...NONLINEAR, ...VIBRATION_CONTROL, ...RANDOM_MOTION,
  ...MATERIALS, ...SHAFTS, ...BEAMS, ...VESSELS_COLUMNS, ...PIPES, ...CHANNELS, ...HEAT_TRANSFER, ...ENGINES,
].map((e) => ({ ...e, ...(EMPIRICAL_LAWS[e.id] ? { empirical: EMPIRICAL_LAWS[e.id] } : {}), checks: { ...e.checks, ...secondSource(e.id) } }));
export const QUANTITIES: Quantity[] = [...QUANTITIES_BASIC, ...QUANTITIES_FORCES, ...QUANTITIES_ENERGY, ...QUANTITIES_ROTATION, ...QUANTITIES_WAVES, ...QUANTITIES_HEAT, ...QUANTITIES_ELECTRIC, ...QUANTITIES_MAGNETIC, ...QUANTITIES_LIGHT, ...QUANTITIES_QUANTUM, ...QUANTITIES_STRUCTURES, ...QUANTITIES_BEAMS, ...QUANTITIES_HYDRAULICS, ...QUANTITIES_HEAT_TRANSFER, ...QUANTITIES_ANALYTICAL, ...QUANTITIES_FRAMES, ...QUANTITIES_CHEMISTRY, ...QUANTITIES_THERMO, ...QUANTITIES_REACTIONS, ...QUANTITIES_SOLUTIONS, ...QUANTITIES_BODY, ...QUANTITIES_NERVES, ...QUANTITIES_IMAGING, ...QUANTITIES_SPACEFLIGHT, ...QUANTITIES_STELLAR, ...QUANTITIES_INTERSTELLAR, ...QUANTITIES_GRAVITY, ...QUANTITIES_QUANTUM_SOLIDS, ...QUANTITIES_WAVE_OPTICS, ...QUANTITIES_GUIDED_WAVES, ...QUANTITIES_FLUID_DYNAMICS, ...QUANTITIES_NUCLEAR_REACTORS, ...QUANTITIES_NONLINEAR, ...QUANTITIES_VIBRATION_CONTROL, ...QUANTITIES_RANDOM_MOTION];

export const byId = <T extends { id: string }>(list: T[]): Record<string, T> => Object.fromEntries(list.map((x) => [x.id, x]));
