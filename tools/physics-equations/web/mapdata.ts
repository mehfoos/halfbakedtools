// The map's own small copy of the records: what each view needs to draw every entry, and nothing else.
// Built when the site is built (pages/map.astro, pages/[id].astro) and carried in the page as JSON.
import { ENTRIES, QUANTITIES, SUBJECTS, LEVELS, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { depthOf, parentsOf, tagOf } from "./model.ts";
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
  from: string[];          // what it rests on; an approximation's general form first
  approxOf?: string;
  depth: number;           // steps from the starting points (0 = starting point)
};
export type MapFile = {
  entries: MapEntry[];
  subjects: { id: string; name: string; short: string; topics: { id: string; name: string }[] }[];
  levels: { id: number; name: string }[];
  quantities: { id: string; name: string }[];
};
/** A MapFile with the look-ups every view uses. */
export type MapData = MapFile & {
  byId: Record<string, MapEntry>;
  children: Record<string, string[]>;
  topics: Record<string, { id: string; name: string; subject: string }>;
};

/** The whole map or, with `only`, a part of it (links to entries left out are dropped; depths stay those of the whole). */
export function mapFile(only?: Set<string>): MapFile {
  const E = byId(ENTRIES);
  const entries = ENTRIES.filter((e) => !only || only.has(e.id)).map((e): MapEntry => ({
    id: e.id, name: e.name, tex: toTeX(parseEquation(e.formula)), kind: e.kind, tag: tagOf(e, ENTRIES),
    subject: e.subject, topic: `${e.subject}--${e.topic}`, level: e.level,
    quantities: [...new Set(Object.values(e.symbols).map((s) => s.q))],
    from: parentsOf(e).filter((id) => !only || only.has(id)), approxOf: e.approxOf?.id, depth: depthOf(e.id, E),
  }));
  return {
    entries,
    subjects: SUBJECTS.map((s) => ({ ...s, topics: s.topics.map((t) => ({ id: `${s.id}--${t.id}`, name: t.name })).filter((t) => entries.some((e) => e.topic === t.id)) })).filter((s) => s.topics.length),
    levels: Object.entries(LEVELS).map(([id, l]) => ({ id: Number(id), name: l.name })).filter((l) => entries.some((e) => e.level === l.id)),
    quantities: QUANTITIES.filter((q) => entries.some((e) => e.quantities.includes(q.id))).map((q) => ({ id: q.id, name: q.name })),
  };
}
