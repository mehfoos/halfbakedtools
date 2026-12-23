// All drawings, by set. A page's player loads only the set it needs (pictures-play.ts).
import type { Picture } from "./draw.ts";
import { ANALYTICAL } from "./analytical.ts";
import { ELECTRICITY } from "./electricity.ts";
import { FLOW_HEAT } from "./flow-heat.ts";
import { FRAMES } from "./frames.ts";
import { HEAT } from "./heat.ts";
import { MAGNETISM } from "./magnetism.ts";
import { MECHANICS } from "./mechanics.ts";
import { MODERN } from "./modern.ts";
import { OPTICS } from "./optics.ts";
import { REACTIONS } from "./reactions.ts";
import { SOLUTIONS } from "./solutions.ts";
import { STATISTICAL } from "./statistical.ts";
import { STRUCTURES } from "./structures.ts";
import { BODY } from "./body.ts";
import { NERVES } from "./nerves.ts";
import { IMAGING } from "./imaging.ts";
import { PLASMAS } from "./plasmas.ts";
import { STARS } from "./stars.ts";
import { GRAVITY } from "./gravity.ts";
import { SPACE } from "./space.ts";
import { GUIDED } from "./guided.ts";
import { BEAMS } from "./beams.ts";
import { SOLIDS } from "./solids.ts";
import { RANDOM } from "./random.ts";
import { FLOW } from "./flow.ts";
import { REACTORS } from "./reactors.ts";
import { CHAOS } from "./chaos.ts";
import { MACHINES } from "./machines.ts";
import { WAVES } from "./waves.ts";

export const SETS: Record<string, Picture[]> = {
  mechanics: MECHANICS, waves: WAVES, heat: HEAT, electricity: ELECTRICITY, magnetism: MAGNETISM, optics: OPTICS, modern: MODERN,
  structures: STRUCTURES, "flow-heat": FLOW_HEAT, frames: FRAMES, analytical: ANALYTICAL,
  body: BODY, nerves: NERVES, imaging: IMAGING, plasmas: PLASMAS, stars: STARS, space: SPACE, gravity: GRAVITY,
  reactions: REACTIONS, solutions: SOLUTIONS, statistical: STATISTICAL,
  guided: GUIDED, beams: BEAMS, solids: SOLIDS, random: RANDOM, flow: FLOW,
  reactors: REACTORS, chaos: CHAOS, machines: MACHINES,
};
export const PICTURES: Picture[] = Object.values(SETS).flat();
/** The drawings of an entry, each with its place: "set:number". */
export const picturesOf = (id: string): { place: string; p: Picture }[] =>
  Object.entries(SETS).flatMap(([set, list]) => list.map((p, i) => ({ place: `${set}:${i}`, p })).filter(({ p }) => p.entries.includes(id)));
