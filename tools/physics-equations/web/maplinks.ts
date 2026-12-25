// Look-ups and lineage over the map's data. No records here, so pages that show a map stay small.
import type { MapData, MapEntry, MapFile } from "./mapdata.ts";
import { bandOf, isStart } from "./standing.ts";
import type { Band } from "./standing.ts";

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

/** Whether the step from `parent` to an entry is a deeper law turning into a simpler one: a special case or an approximation. */
export const isCase = (e: MapEntry, parent: string): boolean => e.approxOf === parent || !!e.cases?.some((c) => c.of === parent);

/** A link's condition as the start of a sentence: "When the charge is at rest", or what is said to hold always. */
export const condition = (when: string): string => (when.startsWith("always: ") ? when[8].toUpperCase() + when.slice(9) : `When ${when}`);

export type Home = {
  sort: Band;         // what it goes back to
  root: string;       // the starting point of its place
  steps: number;      // the fewest steps from it
  up: string | null;  // the entry one step nearer
};
/** One place for every entry, among those of its own band: under a foundation by the shortest way if any leads to it, otherwise under a
 *  starting principle, a measured law, a model, a definition or a gap. This turns the web of links into a tree. A measured law or a model
 *  starts its own branch even if it has links: they do not give it its standing. */
export function homesOf(d: MapData): Record<string, Home> {
  const homes: Record<string, Home> = {};
  const home = (id: string): Home => {
    if (homes[id]) return homes[id];
    const e = d.byId[id], sort = bandOf(e.standing), own = isStart(e.standing) && sort !== "definition" && sort !== "gap", near = own ? [] : e.from.filter((p) => bandOf(d.byId[p].standing) === sort);
    if (!near.length) return (homes[id] = { sort, root: id, steps: 0, up: null });
    const up = e.under && near.includes(e.under) ? e.under : near.reduce((a, b) => (home(b).steps < home(a).steps ? b : a)), h = home(up);
    return (homes[id] = { ...h, steps: h.steps + 1, up });
  };
  for (const e of d.entries) home(e.id);
  return homes;
}

/** The three amounts to show. */
export const SHOWN: { id: "foundations" | "laws" | "all"; name: string }[] = [{ id: "foundations", name: "Foundations" }, { id: "laws", name: "Key laws" }, { id: "all", name: "Everything" }];
export type ShownId = (typeof SHOWN)[number]["id"];
/** The map with only the foundations, or only those and the key laws. A law then follows from the nearest shown laws before it,
 *  even if equations left out stand between them. */
export function onlyRank(f: MapFile, shown: ShownId): MapFile {
  const most = SHOWN.findIndex((s) => s.id === shown);
  if (most === 2) return f;
  const byId = new Map(f.entries.map((e) => [e.id, e])), kept = (id: string): boolean => byId.get(id)!.rank <= most;
  const near = new Map<string, string[]>(), above = new Map<string, Set<string>>(), depth = new Map<string, number>();
  const homes = homesOf(linkUp(f));
  const under = (id: string): string | undefined => { let up = homes[id].up; while (up && !kept(up)) up = homes[up].up; return up ?? undefined; };
  /** The nearest shown entries before this one, without any that another of them already rests on, unless it hangs under that one. */
  const nearest = (id: string): string[] => {
    const known = near.get(id);
    if (known) return known;
    const list = [...new Set(byId.get(id)!.from.flatMap((p) => (kept(p) ? [p] : nearest(p))))];
    const out = list.filter((a) => a === under(id) || !list.some((b) => b !== a && before(b).has(a)));
    near.set(id, out);
    return out;
  };
  const before = (id: string): Set<string> => {
    const known = above.get(id);
    if (known) return known;
    const s = new Set(nearest(id).flatMap((p) => [p, ...before(p)]));
    above.set(id, s);
    return s;
  };
  const steps = (id: string): number => { let n = depth.get(id); if (n === undefined) depth.set(id, (n = Math.max(-1, ...nearest(id).map(steps)) + 1)); return n; };
  const entries = f.entries.filter((e) => kept(e.id)).map((e): MapEntry => {
    const from = nearest(e.id), cases = e.cases?.filter((c) => e.from.includes(c.of) && from.includes(c.of)), links = e.links?.of.every((p) => from.includes(p)) ? e.links : undefined;
    return { ...e, from, under: under(e.id), approxOf: e.approxOf && from.includes(e.approxOf) ? e.approxOf : undefined, cases: cases?.length ? cases : undefined, links, depth: steps(e.id) };
  });
  const uses = (test: (e: MapEntry) => boolean): boolean => entries.some(test);
  return {
    ...f, entries,
    subjects: f.subjects.map((s) => ({ ...s, topics: s.topics.filter((t) => uses((e) => e.topic === t.id)) })).filter((s) => s.topics.length),
    levels: f.levels.filter((l) => uses((e) => e.level === l.id)),
    quantities: f.quantities.filter((q) => uses((e) => e.quantities.includes(q.id))),
  };
}
