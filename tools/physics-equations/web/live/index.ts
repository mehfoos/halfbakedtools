// All adjustable drawings by set, and those of one equation. A page loads only the set it needs (live-page.ts).
import type { Live } from "./core.ts";
import { BODY } from "./body.ts";
import { CHEMISTRY } from "./chemistry.ts";
import { ELECTRIC } from "./electric.ts";
import { FLOW } from "./flow.ts";
import { FORCES } from "./forces.ts";
import { FURTHER } from "./further.ts";
import { HEAT } from "./heat.ts";
import { LIGHT } from "./light.ts";
import { MAGNET } from "./magnet.ts";
import { MOTION } from "./motion.ts";
import { OPTICS } from "./optics.ts";
import { OTHER } from "./other.ts";
import { QUANTUM } from "./quantum.ts";
import { SPACE } from "./space.ts";
import { SPACETIME } from "./spacetime.ts";
import { STRUCTURES } from "./structures.ts";
import { TRANSFER } from "./transfer.ts";
import { TURNING } from "./turning.ts";
import { WAVES } from "./waves.ts";

export const SETS: Record<string, Live[]> = {
  motion: MOTION, forces: FORCES, turning: TURNING, waves: WAVES, flow: FLOW, heat: HEAT, electric: ELECTRIC, magnet: MAGNET, light: LIGHT, optics: OPTICS, spacetime: SPACETIME, quantum: QUANTUM, structures: STRUCTURES, space: SPACE, chemistry: CHEMISTRY, body: BODY, transfer: TRANSFER, further: FURTHER, other: OTHER,
};
export const LIVES: Live[] = Object.values(SETS).flat();
export const liveOf = (id: string): Live | undefined => LIVES.find((l) => l.entries.includes(id));
export const setOf = (l: Live): string => Object.keys(SETS).find((s) => SETS[s].includes(l))!;
