// The map's own small copy of the records: what each view needs to draw every entry, and nothing else.
// Built when the site is built (pages/map.astro, pages/[id].astro) and carried in the page as JSON.
import { DEEPER_LINKS, ENTRIES, FROM_DEFINITIONS, FURTHER_LINKS, LINK_ROLES, MEASURED, MODELS, NOT_CONNECTED, PRINCIPLES, ROUTES, QUANTITIES, SPECIAL_CASES, SUBJECTS, LEVELS, THEORIES, byId } from "./records.ts";
import type { Entry } from "./records.ts";
import { foundationsOf } from "./foundations.ts";
import { parentsOf, tagOf } from "./model.ts";
import type { Tag } from "./model.ts";
import type { StandingId } from "./standing.ts";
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
  links?: { of: string[]; when: string }; // the equations another source derives it from, and the condition
  standing: StandingId;
  under?: string;          // in a map that shows only the most important: the shown entry it hangs under, as in the whole map
  rank: 0 | 1 | 2;         // 0 = foundation or starting principle, 1 = key law, 2 = everything else
  depth: number;           // steps from the starting points (0 = starting point), the longest way
};
export type MapFile = {
  entries: MapEntry[];
  subjects: { id: string; name: string; short: string; topics: { id: string; name: string }[] }[];
  levels: { id: number; name: string }[];
  quantities: { id: string; name: string }[];
  theories: { id: string; name: string; equations: string[]; also?: string[]; joint?: true }[];
  principles: { id: string; name: string; equations: string[] };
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
const principles = PRINCIPLES.equations.map((p) => p.id);
const given = new Set(FROM_DEFINITIONS);
export const REST = foundationsOf({
  entries: ENTRIES, theories: THEORIES, principles, cases: SPECIAL_CASES, links: DEEPER_LINKS, further: FURTHER_LINKS, roles: LINK_ROLES, routes: ROUTES,
  own: (id) => (MODELS[id] ? "model" : NOT_CONNECTED[id] ? "gap" : MEASURED[id] ? "measured" : given.has(id) ? "definition" : undefined),
});
/** How each entry stands in the set: from the foundations, a definition, a measured law and so on. */
export const STANDING = new Map(ENTRIES.map((e) => [e.id, REST.standing(e.id)]));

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

/** Whether a link is a premise, and not a name or a comparison. */
const counts = (id: string, p: string): boolean => REST.links(id).some((l) => l.id === p && l.role === "premise");

/** The whole map or, with `only`, a part of it (links to entries left out are dropped; depths stay those of the whole). */
export function mapFile(only?: Set<string>, order: LinkOrder = "books"): MapFile {
  const entries = ENTRIES.filter((e) => !only || only.has(e.id)).map((e): MapEntry => {
    const cases = SPECIAL_CASES.filter((c) => c.id === e.id && counts(e.id, c.of) && (!only || only.has(c.of))).map(({ of, when }) => ({ of, when }));
    const link = DEEPER_LINKS.find((l) => l.id === e.id), of = link?.of.filter((p) => counts(e.id, p) && (!only || only.has(p))) ?? [];
    return {
      id: e.id, name: e.name, tex: toTeX(parseEquation(e.formula)), kind: e.kind, tag: tagOf(e, ENTRIES),
      subject: e.subject, topic: `${e.subject}--${e.topic}`, level: e.level,
      quantities: [...new Set(Object.values(e.symbols).map((s) => s.q))],
      from: parentsIn[order](e.id).filter((id) => !only || only.has(id)), approxOf: e.approxOf?.id, ...(cases.length ? { cases } : {}),
      ...(link && of.length ? { links: { of, when: link.when } } : {}), standing: STANDING.get(e.id)!,
      rank: REST.level(e.id), depth: depthIn(order, e.id),
    };
  });
  return {
    entries,
    subjects: SUBJECTS.map((s) => ({ ...s, topics: s.topics.map((t) => ({ id: `${s.id}--${t.id}`, name: t.name })).filter((t) => entries.some((e) => e.topic === t.id)) })).filter((s) => s.topics.length),
    levels: Object.entries(LEVELS).map(([id, l]) => ({ id: Number(id), name: l.name })).filter((l) => entries.some((e) => e.level === l.id)),
    quantities: QUANTITIES.filter((q) => entries.some((e) => e.quantities.includes(q.id))).map((q) => ({ id: q.id, name: q.name })),
    theories: THEORIES.map(({ id, name, equations, also, joint }) => ({ id, name, equations, ...(also ? { also } : {}), ...(joint ? { joint } : {}) })),
    principles: { id: PRINCIPLES.id, name: PRINCIPLES.name, equations: principles },
  };
}
