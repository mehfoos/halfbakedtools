// All drawings, by set. A page's player loads only the set it needs (pictures-play.ts).
import type { Picture } from "./draw.ts";
import { ELECTRICITY } from "./electricity.ts";
import { HEAT } from "./heat.ts";
import { MAGNETISM } from "./magnetism.ts";
import { MECHANICS } from "./mechanics.ts";
import { MODERN } from "./modern.ts";
import { OPTICS } from "./optics.ts";
import { WAVES } from "./waves.ts";

export const SETS: Record<string, Picture[]> = {
  mechanics: MECHANICS, waves: WAVES, heat: HEAT, electricity: ELECTRICITY, magnetism: MAGNETISM, optics: OPTICS, modern: MODERN,
};
export const PICTURES: Picture[] = Object.values(SETS).flat();
/** The drawings of an entry, each with its place: "set:number". */
export const picturesOf = (id: string): { place: string; p: Picture }[] =>
  Object.entries(SETS).flatMap(([set, list]) => list.map((p, i) => ({ place: `${set}:${i}`, p })).filter(({ p }) => p.entries.includes(id)));
