// The equations seen from the foundations outwards: which entries are foundations, which are key laws, and what each entry rests on
// when it is read from the deeper law down. The data are records/theories.ts and records/special-cases.ts.
import type { Entry, SpecialCase, Theory } from "./records.ts";
import { parentsOf } from "./model.ts";

/** A law counts as a key law if at least this many equations rest on it. */
export const KEY_LAW_REACH = 10;

export type Foundations = {
  /** What an entry rests on in this order. A foundation rests on nothing; a special case rests on its deeper law only. */
  parents: (id: string) => string[];
  /** Theories that an entry rests on, in the order of the list. */
  theories: (id: string) => string[];
  /** 0 for a foundation, 1 for a key law, 2 for everything else. */
  level: (id: string) => 0 | 1 | 2;
  /** The shortest way from a foundation to the entry, both included, or an empty list if no foundation leads to it. */
  path: (id: string) => string[];
  /** Number of entries that rest on this one, directly or through others. */
  reach: (id: string) => number;
};

export function foundationsOf(entries: Entry[], theories: Theory[], cases: SpecialCase[]): Foundations {
  const all = new Map(entries.map((e) => [e.id, e]));
  const theoryOf = new Map(theories.flatMap((t) => t.equations.map((id) => [id, t.id] as const)));
  const deeper = new Map<string, string[]>();
  for (const c of cases) deeper.set(c.id, [...(deeper.get(c.id) ?? []), c.of]);
  const parents = (id: string): string[] => theoryOf.has(id) ? [] : deeper.get(id) ?? parentsOf(all.get(id)!);

  // Every entry after all of its parents. A loop would leave some out, which is an error in the data.
  const order: string[] = [], state = new Map<string, "open" | "done">();
  const visit = (id: string, trail: string[]): void => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "open") throw new Error(`Loop in the links from the foundations: ${[...trail, id].join(" -> ")}`);
    state.set(id, "open");
    for (const p of parents(id)) visit(p, [...trail, id]);
    state.set(id, "done");
    order.push(id);
  };
  for (const e of entries) visit(e.id, []);

  const under = new Map<string, Set<string>>(), way = new Map<string, string[]>(), below = new Map<string, Set<string>>();
  for (const id of order) {
    const ps = parents(id);
    under.set(id, new Set([...(theoryOf.has(id) ? [theoryOf.get(id)!] : []), ...ps.flatMap((p) => [...under.get(p)!])]));
    const ways = ps.map((p) => way.get(p)!).filter((w) => w.length);
    way.set(id, theoryOf.has(id) ? [id] : ways.length ? [...ways.reduce((a, b) => (b.length < a.length ? b : a)), id] : []);
    below.set(id, new Set());
  }
  for (const id of [...order].reverse()) for (const p of parents(id)) {
    const s = below.get(p)!;
    s.add(id);
    for (const x of below.get(id)!) s.add(x);
  }
  const fromFoundation = new Set(cases.filter((c) => theoryOf.has(c.of)).map((c) => c.id));
  const isKey = (e: Entry): boolean => e.kind === "law" && (fromFoundation.has(e.id) || below.get(e.id)!.size >= KEY_LAW_REACH);
  return {
    parents,
    theories: (id) => theories.map((t) => t.id).filter((t) => under.get(id)!.has(t)),
    level: (id) => (theoryOf.has(id) ? 0 : isKey(all.get(id)!) ? 1 : 2),
    path: (id) => way.get(id)!,
    reach: (id) => below.get(id)!.size,
  };
}
