// Subjects and topics as places of their own: their entries in order, and the topics they build on and lead to. Made at build time.
import { ENTRIES, SUBJECTS, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { parentsOf } from "./model.ts";
import { descendants, linkUp } from "./maplinks.ts";
import { mapFile } from "./mapdata.ts";

const E = byId(ENTRIES), whole = linkUp(mapFile());
const rest = new Map(ENTRIES.map((e) => [e.id, descendants(whole, e.id).size]));
export type Place = { id: string; subject: string; subjectName: string; name: string; entries: Entry[] };

const topicOf = (e: Entry): string => `${e.subject}--${e.topic}`;
/** How many equations rest on an entry, directly or not. */
export const restingOn = (id: string): number => rest.get(id)!;
export const TOPICS: Place[] = SUBJECTS.flatMap((s) => s.topics.map((t) => ({ id: `${s.id}--${t.id}`, subject: s.id, subjectName: s.name, name: t.name, entries: ENTRIES.filter((e) => e.subject === s.id && e.topic === t.id) }))).filter((t) => t.entries.length);
/** The entries that most others rest on, first. */
export const mostUsed = (list: Entry[], n: number): Entry[] => [...list].sort((a, b) => restingOn(b.id) - restingOn(a.id)).slice(0, n).filter((e) => restingOn(e.id));

/** Steps inside one list of entries: 0 for those that rest on nothing else in the list. */
export function stepsWithin(list: Entry[]): Map<string, number> {
  const inside = new Set(list.map((e) => e.id)), steps = new Map<string, number>();
  const step = (id: string): number => {
    const known = steps.get(id);
    if (known !== undefined) return known;
    const s = Math.max(-1, ...parentsOf(E[id]).filter((p) => inside.has(p)).map(step)) + 1;
    steps.set(id, s);
    return s;
  };
  for (const e of list) step(e.id);
  return steps;
}

export type Near = { id: string; name: string; n: number; via: string[] };
/** The other groups that direct links join to this one, the most linked first; `via` names the equations it takes, or gives, most often. */
export function neighbours(list: Entry[], groupOf: (e: Entry) => string, nameOf: (id: string) => string): { from: Near[]; to: Near[] } {
  const inside = new Set(list.map((e) => e.id)), from = new Map<string, Map<string, number>>(), to = new Map<string, Map<string, number>>();
  const add = (m: Map<string, Map<string, number>>, group: string, by: string): void => {
    const g = m.get(group) ?? m.set(group, new Map()).get(group)!;
    g.set(by, (g.get(by) ?? 0) + 1);
  };
  for (const e of ENTRIES) for (const p of parentsOf(e)) {
    if (inside.has(e.id) && !inside.has(p)) add(from, groupOf(E[p]), p);
    if (inside.has(p) && !inside.has(e.id)) add(to, groupOf(e), p);
  }
  const rank = (m: Map<string, Map<string, number>>): Near[] => [...m].map(([id, by]) => ({ id, name: nameOf(id), n: [...by.values()].reduce((a, b) => a + b), via: [...by].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([x]) => x) })).sort((a, b) => b.n - a.n);
  return { from: rank(from), to: rank(to) };
}
export const topicNeighbours = (t: Place) => neighbours(t.entries, topicOf, (id) => TOPICS.find((x) => x.id === id)!.name);
export const subjectNeighbours = (id: string) => neighbours(ENTRIES.filter((e) => e.subject === id), (e) => e.subject, (s) => SUBJECTS.find((x) => x.id === s)!.name);
