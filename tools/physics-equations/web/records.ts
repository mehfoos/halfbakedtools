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
import { QUANTITIES as QUANTITIES_BASIC } from "./records/quantities.ts";
import { QUANTITIES_FORCES } from "./records/quantities-forces.ts";
import { QUANTITIES_ENERGY } from "./records/quantities-energy.ts";
import { QUANTITIES_ROTATION } from "./records/quantities-rotation.ts";
import { SECOND_ABSENT, SECOND_AGREES, SECOND_DATE, SECOND_PARTLY, SECOND_REF } from "./records/second-source.ts";
import { QUANTITIES_WAVES } from "./records/quantities-waves.ts";
import { QUANTITIES_HEAT } from "./records/quantities-heat.ts";
import { QUANTITIES_ELECTRIC } from "./records/quantities-electric.ts";
import { QUANTITIES_MAGNETIC } from "./records/quantities-magnetic.ts";
import { QUANTITIES_LIGHT } from "./records/quantities-light.ts";
import { QUANTITIES_QUANTUM } from "./records/quantities-quantum.ts";
import type { Quantity } from "./records/types.ts";

export type * from "./records/types.ts";
export { CONSTANTS } from "./records/constants.ts";
export { FAMILIES } from "./records/families.ts";
export { SUBJECTS, LEVELS } from "./records/subjects.ts";
export type { Subject, Topic } from "./records/subjects.ts";

/** The comparison with the second source (records/second-source.ts), as this entry's own check. */
function secondSource(id: string): Checks {
  const at = { ref: SECOND_REF, date: SECOND_DATE };
  if (SECOND_AGREES[id]) return { second: { ...at, where: `Simple Nature, ${SECOND_AGREES[id]}` } };
  if (SECOND_PARTLY[id]) return { unconfirmed: { ...at, text: `The second source, Simple Nature, has only part of this. ${SECOND_PARTLY[id]}` } };
  if (SECOND_ABSENT.includes(id)) return { unconfirmed: { ...at, text: "This equation was not found in the second source, Simple Nature." } };
  return {};
}

export const ENTRIES: Entry[] = [
  ...MECHANICS, ...MOTION, ...FORCES, ...ENERGY, ...COLLISIONS, ...ROTATION, ...ELASTICITY, ...FLUIDS, ...ORBITS, ...OSCILLATIONS, ...WAVES, ...SOUND,
  ...HEAT, ...GASES, ...THERMODYNAMICS, ...ELECTRIC_FIELD, ...ELECTRIC_POTENTIAL, ...CAPACITORS, ...CIRCUITS, ...ALTERNATING_CURRENT, ...MAGNETISM, ...INDUCTION, ...EM_WAVES,
  ...REFLECTION_REFRACTION, ...LENSES, ...INTERFERENCE, ...RELATIVITY,
  ...PHOTONS, ...QUANTUM_MECHANICS, ...ATOMS, ...MOLECULES_SOLIDS, ...NUCLEI, ...PARTICLES,
].map((e) => ({ ...e, checks: { ...e.checks, ...secondSource(e.id) } }));
export const QUANTITIES: Quantity[] = [...QUANTITIES_BASIC, ...QUANTITIES_FORCES, ...QUANTITIES_ENERGY, ...QUANTITIES_ROTATION, ...QUANTITIES_WAVES, ...QUANTITIES_HEAT, ...QUANTITIES_ELECTRIC, ...QUANTITIES_MAGNETIC, ...QUANTITIES_LIGHT, ...QUANTITIES_QUANTUM];

export const byId = <T extends { id: string }>(list: T[]): Record<string, T> => Object.fromEntries(list.map((x) => [x.id, x]));
