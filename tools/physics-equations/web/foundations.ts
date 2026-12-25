// The equations seen from the foundations outwards: what each entry rests on, how it stands in the set, and which entries are key laws.
// The data are records/theories.ts, special-cases.ts, deeper-links.ts, further-links.ts, link-roles.ts and standings.ts.
//
// The rule. Only premises count: a link that names a quantity or gives context decides nothing. An entry is as good as the weakest of its
// premises, so it is "from the foundations" only if all of them go back to foundations, by definitions and mathematics that cost nothing.
// Where a source gives a second way to it, the better way counts. What is said of an entry itself (a measured law, a model, a gap) comes
// before what it rests on. An added premise without a source can weaken an entry but cannot connect it.
import type { DeeperLink, Entry, FurtherLink, SpecialCase, Theory } from "./records.ts";
import { parentsOf } from "./model.ts";
import type { Band, StandingId } from "./standing.ts";

/** A law counts as a key law if at least this many equations rest on it. */
export const KEY_LAW_REACH = 10;

export type Role = "premise" | "quantity" | "context";
export type Link = { id: string; role: Role; sourced: boolean };
/** What the records say of an entry itself, whatever it rests on. */
export type Own = "measured" | "model" | "gap" | "definition";

export type Data = {
  entries: Entry[];
  theories: Theory[];
  principles: string[];
  cases?: SpecialCase[];
  links?: DeeperLink[];
  further?: FurtherLink[];
  roles?: Record<string, { quantity?: string[]; context?: string[] }>;
  routes?: Record<string, string[][]>;
  own?: (id: string) => Own | undefined;
};

export type Foundations = {
  /** All links of an entry, with their roles. A special case or a deeper link takes the place of the book's links; further links are added. */
  links: (id: string) => Link[];
  /** What an entry rests on: the premises of its best derivation. For a definition or a piece of mathematics without premises, the
   *  definitions that it uses. A foundation or a starting principle rests on nothing. */
  parents: (id: string) => string[];
  standing: (id: string) => StandingId;
  /** Theories that an entry rests on, in the order of the list. */
  theories: (id: string) => string[];
  /** 0 for a foundation or a starting principle, 1 for a key law, 2 for everything else. */
  level: (id: string) => 0 | 1 | 2;
  /** The shortest way to the entry from a foundation or from a starting principle, both ends included, through what stands as it does;
   *  empty for an entry that goes back to neither. */
  path: (id: string) => string[];
  /** Number of entries that rest on this one, directly or through others. */
  reach: (id: string) => number;
};

/** From the strongest to the weakest. Definitions and mathematics are neutral. */
const ORDER: Band[] = ["definition", "foundation", "principle", "measured", "model", "gap"];
const FROM: StandingId[] = ["from-definition", "from-foundation", "from-principle", "from-measured", "from-model", "gap"];

export function foundationsOf({ entries, theories, principles, cases = [], links = [], further = [], roles = {}, routes = {}, own = () => undefined }: Data): Foundations {
  const all = new Map(entries.map((e) => [e.id, e]));
  const theoryOf = new Map(theories.flatMap((t) => t.equations.map((id) => [id, t.id] as const)));
  const given = new Set(principles), starts = (id: string): boolean => theoryOf.has(id) || given.has(id);
  const deeper = new Map<string, string[]>(), added = new Map<string, FurtherLink[]>();
  for (const c of cases) deeper.set(c.id, [...(deeper.get(c.id) ?? []), c.of]);
  // A link that names only equations the entry's own book names too confirms them and replaces nothing.
  for (const l of links) if (!l.of.every((p) => parentsOf(all.get(l.id)!).includes(p))) deeper.set(l.id, [...(deeper.get(l.id) ?? []), ...l.of]);
  for (const f of further) added.set(f.id, [...(added.get(f.id) ?? []), f]);
  const roleOf = (id: string, p: string): Role => (roles[id]?.quantity?.includes(p) ? "quantity" : roles[id]?.context?.includes(p) ? "context" : "premise");
  const linksOf = new Map(entries.map((e): [string, Link[]] => [e.id, [
    ...(deeper.get(e.id) ?? parentsOf(e)).map((id) => ({ id, role: roleOf(e.id, id), sourced: true })),
    ...(added.get(e.id) ?? []).map((f) => ({ id: f.of, role: f.role ?? "premise" as const, sourced: !!f.ref })),
  ]]));

  // ---------- how each entry stands ----------
  const named = (id: string, role: Role): string[] => linksOf.get(id)!.filter((l) => l.role === role).map((l) => l.id);
  const rank = new Map<string, number>(), standing = new Map<string, StandingId>(), best = new Map<string, string[]>();
  const set = (id: string, s: StandingId, r: number): void => { standing.set(id, s); rank.set(id, r); };
  const open: { id: string; ways: string[][] }[] = [];
  for (const e of entries) {
    const premises = named(e.id, "premise"), says = own(e.id), ways = routes[e.id] ?? (premises.length ? [premises] : []);
    if (!starts(e.id)) best.set(e.id, ways[0] ?? []);
    if (starts(e.id)) { best.set(e.id, []); set(e.id, given.has(e.id) ? "principle" : "foundation", given.has(e.id) ? 2 : 1); }
    else if (says) set(e.id, says === "definition" ? "from-definition" : says, ORDER.indexOf(says));
    else if (!ways.length) {
      if (e.kind === "definition") set(e.id, "definition", 0);
      else if (e.empirical) set(e.id, "measured", 3);
      else if (e.kind === "derived" && named(e.id, "quantity").length) set(e.id, "from-definition", 0);
      else set(e.id, "gap", 5);
    } else {
      // A way whose premises were all added without a source connects nothing.
      const sourced = new Set(linksOf.get(e.id)!.filter((l) => l.sourced).map((l) => l.id)), sound = ways.filter((w) => w.some((p) => sourced.has(p)));
      if (sound.length) open.push({ id: e.id, ways: sound });
      else set(e.id, "gap", 5);
    }
  }
  for (let changed = true; changed;) {
    changed = false;
    for (const { id, ways } of open) for (const w of ways) {
      const r = Math.max(...w.map((p) => rank.get(p) ?? Infinity));
      if (r < (rank.get(id) ?? Infinity)) { set(id, FROM[r], r); best.set(id, w); changed = true; }
    }
  }
  const stuck = open.filter((x) => !rank.has(x.id)).map((x) => x.id);
  if (stuck.length) throw new Error(`Loop in the links from the foundations among: ${stuck.join(", ")}`);
  for (const e of entries) if (rank.get(e.id) === 0 && !best.get(e.id)!.length) best.set(e.id, named(e.id, "quantity").filter((p) => rank.get(p) === 0));
  const parents = (id: string): string[] => best.get(id)!;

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

  // ---------- ways, theories and reach ----------
  const under = new Map<string, Set<string>>(), way = new Map<string, string[]>(), below = new Map(entries.map((e) => [e.id, new Set<string>()]));
  for (const id of order) {
    const ps = parents(id), known = new Set(linksOf.get(id)!.filter((l) => l.sourced).map((l) => l.id)), s = standing.get(id)!;
    under.set(id, new Set([...(theoryOf.has(id) ? [theoryOf.get(id)!] : []), ...theories.filter((t) => t.also?.includes(id)).map((t) => t.id), ...ps.filter((p) => known.has(p)).flatMap((p) => [...under.get(p)!])]));
    const ways = s === "from-foundation" || s === "from-principle" ? ps.filter((p) => rank.get(p) === rank.get(id)).map((p) => way.get(p)!) : [];
    way.set(id, starts(id) ? [id] : ways.length ? [...ways.reduce((a, b) => (b.length < a.length ? b : a)), id] : []);
  }
  for (const id of [...order].reverse()) for (const p of parents(id)) {
    const s = below.get(p)!;
    s.add(id);
    for (const x of below.get(id)!) s.add(x);
  }
  // Straight from a foundation or a principle, as a special case or by another source's derivation.
  const direct = new Set([...cases.map((c) => [c.id, c.of]), ...links.flatMap((l) => l.of.map((p) => [l.id, p]))].filter(([id, p]) => starts(p) && parents(id).includes(p)).map(([id]) => id));
  const isKey = (e: Entry): boolean => e.kind === "law" && (direct.has(e.id) || below.get(e.id)!.size >= KEY_LAW_REACH);
  return {
    links: (id) => linksOf.get(id)!,
    parents,
    standing: (id) => standing.get(id)!,
    theories: (id) => theories.map((t) => t.id).filter((t) => under.get(id)!.has(t)),
    level: (id) => (starts(id) ? 0 : isKey(all.get(id)!) ? 1 : 2),
    path: (id) => way.get(id)!,
    reach: (id) => below.get(id)!.size,
  };
}
