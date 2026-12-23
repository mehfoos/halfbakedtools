// All drawings, by set. A page's player loads only the set it needs (pictures-play.ts).
import type { Picture } from "./draw.ts";
import { MECHANICS } from "./mechanics.ts";
import { OPTICS } from "./optics.ts";
import { WAVES } from "./waves.ts";

export const SETS: Record<string, Picture[]> = { mechanics: MECHANICS, waves: WAVES, optics: OPTICS };
export const PICTURES: Picture[] = Object.values(SETS).flat();
/** The drawings of an entry, each with its place: "set:number". */
export const picturesOf = (id: string): { place: string; p: Picture }[] =>
  Object.entries(SETS).flatMap(([set, list]) => list.map((p, i) => ({ place: `${set}:${i}`, p })).filter(({ p }) => p.entries.includes(id)));
