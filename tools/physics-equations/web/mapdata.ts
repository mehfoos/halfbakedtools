// The map's own small copy of the records: what each view needs to draw every entry, and nothing else.
// Built when the site is built (pages/map.astro, pages/[id].astro) and carried in the page as JSON.
import { ENTRIES, QUANTITIES, SPECIAL_CASES, SUBJECTS, LEVELS, THEORIES, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { foundationsOf } from "./foundations.ts";
import { parentsOf, tagOf } from "./model.ts";
import type { Tag } from "./model.ts";
import { parseEquation } from "./expr.ts";
import { toTeX } from "./print.ts";

export type MapEntry = {
  id: string;
  name: string;
  tex: string;
  kind: Entry["kind"];
  tag: Tag;
  subject: string;
  topic: string;           // "<subject>--<topic>", unique across subjects
  level: number;
  quantities: string[];    // quantity ids, in the order the symbols are listed
  from: string[];          // what it rests on, in the order asked for; an approximation's general form first
  approxOf?: string;
  cases?: { of: string; when: string }[]; // the deeper equations it is a special case of, and the condition
  under?: string;          // in a map that shows only the most important: the shown entry it hangs under, as in the whole map
  rank: 0 | 1 | 2;         // 0 = foundation, 1 = key law, 2 = everything else
  depth: number;           // steps from the starting points (0 = starting point), the longest way
};
export type MapFile = {
  entries: MapEntry[];
  subjects: { id: string; name: string; short: string; topics: { id: string; name: string }[] }[];
  levels: { id: number; name: string }[];
  quantities: { id: string; name: string }[];
  theories: { id: string; name: string; equations: string[] }[];
};
/** Which links lead back: those of the books (`from`), or those from the foundations outwards, where a special case rests on
 *  its deeper law and on nothing else. The two run opposite ways in places, so one drawing never mixes them. */
export type LinkOrder = "books" | "foundations";
/** A MapFile with the look-ups every view uses. */
export type MapData = MapFile & {
  byId: Record<string, MapEntry>;
  children: Record<string, string[]>;
  topics: Record<string, { id: string; name: string; subject: string }>;
};

/** The set as it hangs from the foundations: parents, theories and ranks. Worked out once. */
export const REST = foundationsOf(ENTRIES, THEORIES, SPECIAL_CASES);

const depths: Record<LinkOrder, Map<string, number>> = { books: new Map(), foundations: new Map() };
const all = byId(ENTRIES);
const parentsIn: Record<LinkOrder, (id: string) => string[]> = { books: (id) => parentsOf(all[id]), foundations: REST.parents };
/** Steps from a starting point by the longest way. Loops are found by foundationsOf() and by the tests of the records. */
function depthIn(order: LinkOrder, id: string): number {
  const known = depths[order].get(id);
  if (known !== undefined) return known;
  const d = Math.max(-1, ...parentsIn[order](id).map((p) => depthIn(order, p))) + 1;
  depths[order].set(id, d);
  return d;
}

/** The whole map or, with `only`, a part of it (links to entries left out are dropped; depths stay those of the whole). */
export function mapFile(only?: Set<string>, order: LinkOrder = "books"): MapFile {
  const entries = ENTRIES.filter((e) => !only || only.has(e.id)).map((e): MapEntry => {
    const cases = SPECIAL_CASES.filter((c) => c.id === e.id && (!only || only.has(c.of))).map(({ of, when }) => ({ of, when }));
    return {
      id: e.id, name: e.name, tex: toTeX(parseEquation(e.formula)), kind: e.kind, tag: tagOf(e, ENTRIES),
      subject: e.subject, topic: `${e.subject}--${e.topic}`, level: e.level,
      quantities: [...new Set(Object.values(e.symbols).map((s) => s.q))],
      from: parentsIn[order](e.id).filter((id) => !only || only.has(id)), approxOf: e.approxOf?.id, ...(cases.length ? { cases } : {}),
      rank: REST.level(e.id), depth: depthIn(order, e.id),
    };
  });
  return {
    entries,
    subjects: SUBJECTS.map((s) => ({ ...s, topics: s.topics.map((t) => ({ id: `${s.id}--${t.id}`, name: t.name })).filter((t) => entries.some((e) => e.topic === t.id)) })).filter((s) => s.topics.length),
    levels: Object.entries(LEVELS).map(([id, l]) => ({ id: Number(id), name: l.name })).filter((l) => entries.some((e) => e.level === l.id)),
    quantities: QUANTITIES.filter((q) => entries.some((e) => e.quantities.includes(q.id))).map((q) => ({ id: q.id, name: q.name })),
    theories: THEORIES.map(({ id, name, equations }) => ({ id, name, equations })),
  };
}
