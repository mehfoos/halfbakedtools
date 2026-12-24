// What the contents page and the search by quantities need to draw any card: the map's copy of the records with a little more.
// Built when the site is built and carried in the page as JSON.
import { CONSTANTS, ENTRIES, LEVELS, QUANTITIES, byId } from "./records.ts";
import { labelOfUnit } from "./model.ts";
import { REST, mapFile } from "./mapdata.ts";
import type { MapEntry, MapFile } from "./mapdata.ts";
import { descendants, linkUp } from "./maplinks.ts";
import { analyse, dimKey, dimText, isPlain, sameDimension } from "./dimensions.ts";
import { plainSym } from "./format.ts";

export type ContentsEntry = MapEntry & {
  aka?: string[];
  symbols: string[];       // the letters it uses, without indices: "v", "lambda"
  dim: number;             // place in `dims`
  rest: number;            // how many entries rest on it, directly or not, by the links of the books
  up?: string[];           // what it rests on when read from the foundations outwards, where that differs from `from`
  statement?: 1;
  empirical?: 1;
};
export type ContentsFile = Omit<MapFile, "entries" | "quantities" | "levels"> & {
  entries: ContentsEntry[];
  levels: { id: number; name: string; text: string }[];
  quantities: { id: string; name: string; symbol: string; unit: string; aka: string[] }[];
  dims: { text: string; of: string }[]; // as HTML, each with the names of the quantities that have it
};

/** "v_1" and "v_max" are both the letter v; "Delta_x" is x. */
const letter = (name: string): string => name.replace(/^Delta_(?=.)/, "").split("_")[0];

export function contentsFile(): ContentsFile {
  const map = mapFile(), whole = linkUp(map), all = byId(ENTRIES), Q = byId(QUANTITIES), C = byId(CONSTANTS);
  const keys: string[] = [], dims: ContentsFile["dims"] = [];
  const entries = map.entries.map((m): ContentsEntry => {
    const e = all[m.id], up = REST.parents(m.id), { both } = analyse(e, Q, C), key = dimKey(both);
    if (!keys.includes(key)) {
      keys.push(key);
      dims.push(isPlain(both) ? { text: "Pure numbers", of: "" } : { text: dimText(both), of: sameDimension(both, QUANTITIES).map((q) => q.name).join(", ") });
    }
    return {
      ...m, ...(e.aka.length ? { aka: e.aka } : {}), symbols: [...new Set([...Object.keys(e.symbols), ...e.constants].map(letter))], dim: keys.indexOf(key), ...(up.join() === m.from.join() ? {} : { up }),
      rest: descendants(whole, m.id).size, ...(e.form === "statement" ? { statement: 1 as const } : {}), ...(e.empirical ? { empirical: 1 as const } : {}),
    };
  });
  return {
    ...map, entries, dims, levels: map.levels.map((l) => ({ ...l, text: LEVELS[l.id].text })),
    quantities: map.quantities.map(({ id, name }) => ({ id, name, symbol: plainSym(Q[id].symbol), unit: labelOfUnit(Q[id].si), aka: Q[id].aka })),
  };
}
