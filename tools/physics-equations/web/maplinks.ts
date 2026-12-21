// Look-ups and lineage over the map's data. No records here, so pages that show a map stay small.
import type { MapData, MapFile } from "./mapdata.ts";

export function linkUp(f: MapFile): MapData {
  const byId = Object.fromEntries(f.entries.map((e) => [e.id, e]));
  const children: Record<string, string[]> = Object.fromEntries(f.entries.map((e) => [e.id, [] as string[]]));
  for (const e of f.entries) for (const p of e.from) children[p].push(e.id);
  const topics = Object.fromEntries(f.subjects.flatMap((s) => s.topics.map((t) => [t.id, { ...t, subject: s.id }])));
  return { ...f, byId, children, topics };
}
const reach = (id: string, next: (id: string) => string[]): Set<string> => {
  const out = new Set<string>(), todo = [...next(id)];
  while (todo.length) { const x = todo.pop()!; if (!out.has(x)) { out.add(x); todo.push(...next(x)); } }
  return out;
};
/** Everything an entry rests on, directly or through other entries (not including itself). */
export const ancestors = (d: MapData, id: string): Set<string> => reach(id, (x) => d.byId[x].from);
/** Everything that rests on an entry, directly or through other entries (not including itself). */
export const descendants = (d: MapData, id: string): Set<string> => reach(id, (x) => d.children[x]);
