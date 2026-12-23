// Finding equations by the quantity wanted and the quantities at hand. Pure: no page and no records here.
// Only which quantities an equation links counts, never which side of the "=" they stand on.

/** How a symbol can be used: "" can be worked out; "fixed" always has the same value; "printed" stands in the printed
 *  formula but not in the calculator's form; any other text says why the calculator cannot give it. */
export type FindSymbol = [html: string, quantity: number, meaning: string, use: string, name: string];
/** `topic` is "subject/topic", `from` the entries it follows from, `versions` other versions of the same equation, `common` an everyday
 *  equation that may be combined with one from another subject. The last three are places in the list of entries. */
export type FindEntry = { statement?: 1; level: number; symbols: FindSymbol[]; topic: string; from: number[]; versions: number[]; common?: 1 };
export type FindQuantity = { id: string; name: string; symbol: string; aka: string[] };
export type FindData = { quantities: FindQuantity[]; entries: FindEntry[] };

/** What the visitor names: a quantity, a whole family of related ones, or words to look for in what a symbol means ("starting temperature"). */
export type Term = { q: string } | { any: string } | { words: string };
export const termKey = (t: Term): string => ("q" in t ? t.q : "any" in t ? `any-${t.any}` : `~${t.words}`);
export const termOf = (key: string, d: FindData): Term | undefined => {
  if (key.startsWith("~")) return key.trim().length > 1 ? { words: key.slice(1).trim() } : undefined;
  if (key.startsWith("any-") && Object.hasOwn(QUANTITY_FAMILIES, key.slice(4))) return { any: key.slice(4) };
  return d.quantities.some((q) => q.id === key) ? { q: key } : undefined;
};

const LENGTHS = ["distance", "length", "height", "position"];
const ENERGIES = ["energy", "work", "heat"];
const VOLTAGES = ["electric-potential", "emf", "membrane-potential", "electrode-potential"];
/** Families of related quantities, for a loose search: what a visitor could call by one name. The first is what the name usually means, and counts
 *  as the closer match. All of a family have the same unit, so that a value at hand can be entered as it is; that is why frequency and angular
 *  velocity, a factor 2π apart, are not one family. A choice of this tool, listed on the methods page. */
export const QUANTITY_FAMILIES: Record<string, { name: string; of: string[] }> = {
  time: { name: "time", of: ["time", "period", "time-constant", "half-life", "reaction-half-life", "lifetime", "longitudinal-relaxation-time", "transverse-relaxation-time", "coherence-time"] },
  temperature: { name: "temperature", of: ["temperature", "temperature-difference", "characteristic-temperature"] },
  length: { name: "length or distance", of: [...LENGTHS, "image-distance", "object-height", "slit-separation", "radius-of-curvature", "focal-length", "unit-cell-edge", "beam-radius", "coherence-length"] },
  energy: { name: "energy", of: [...ENERGIES, "work-function", "enthalpy", "gibbs-energy", "helmholtz-energy", "grand-potential", "hamiltonian"] },
  acceleration: { name: "acceleration", of: ["acceleration", "free-fall-acceleration", "buoyancy-acceleration"] },
  pressure: { name: "pressure or stress", of: ["pressure", "stress"] },
  "power-per-area": { name: "intensity or heat flux", of: ["intensity", "heat-flux"] },
  voltage: { name: "voltage", of: VOLTAGES },
  resistance: { name: "resistance or impedance", of: ["resistance", "impedance", "reactance"] },
  angle: { name: "angle", of: ["angle", "phase"] },
  diffusivity: { name: "diffusivity", of: ["diffusion-coefficient", "thermal-diffusivity", "magnetic-diffusivity"] },
  "decay-rate": { name: "decay constant or first-order rate constant", of: ["decay-constant", "rate-constant-first-order", "transition-rate", "einstein-a-coefficient"] },
};
const familyOf = (id: string): string | undefined => Object.keys(QUANTITY_FAMILIES).find((k) => QUANTITY_FAMILIES[k].of.includes(id));

/** Everyday equations, which may link two subjects when two equations are combined. A choice of this tool. */
export const COMMON = [
  "average-speed", "velocity-constant-acceleration", "position-constant-acceleration", "velocity-position-constant-acceleration", "circular-motion-speed",
  "newton-second-law-constant-mass", "weight", "centripetal-force", "centripetal-acceleration", "momentum",
  "work-constant-force", "kinetic-energy", "potential-energy-near-earth", "average-power", "density", "pressure", "volume-flow-rate",
  "average-current", "resistance", "ohms-law", "electric-power", "resistor-power", "resistor-power-voltage", "resistance-wire", "electric-potential", "capacitance",
  "heat-temperature-change", "heat-of-fusion", "heat-of-vaporization", "heat-conduction", "stefan-boltzmann-law", "ideal-gas-law", "amount-of-substance", "molar-mass-definition", "molarity",
  "period-frequency", "angular-frequency", "wave-speed", "intensity", "refractive-index", "photon-energy", "photon-energy-wavelength", "de-broglie-wavelength",
];
/** Near quantities that one equation may take from the other: the same thing under two names. The left side accepts the right. Free fall is an
 *  acceleration, but not every acceleration is that of free fall; and a temperature is not a temperature difference. */
const each = (group: string[]): Record<string, string[]> => Object.fromEntries(group.map((a) => [a, group.filter((b) => b !== a)]));
export const TAKES: Record<string, string[]> = { ...each(ENERGIES), ...each(VOLTAGES), acceleration: ["free-fall-acceleration"] };
/** Quantities that are rarely the same one in two unrelated equations: there are many lengths, angles and times about. */
const LOOSE = [...LENGTHS, "angle", "phase", "time", "quantum-number", "unit-vector"];
/** Kinds of energy, speed and so on. Where both meanings name a kind, it must be the same. */
const KINDS = ["kinetic", "photon", "photons", "potential", "binding", "rest", "thermal", "internal", "ionisation", "sound", "light", "wave", "fermi"];
const EMPTY_WORDS = ["that", "from", "with", "this", "which", "when", "each", "energy", "speed", "total", "object", "quantity"];

// ---------- words ----------

const tokens = (s: string): string[] => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const SAME_WORDS = [["start", "starting", "initial", "initially", "original", "beginning"], ["final", "finally", "end", "ending"], ["speed", "velocity"]];
/** The part of a meaning that names the thing: "diameter" in "diameter of the pipe". */
const headOf = (s: string): string => s.split(/[,.;:(]| (?:of|at|in|on|for|from|to|between|that|when|with|per|by|as|which) /)[0];
const fits = (word: string, list: string[]): boolean => {
  const same = SAME_WORDS.find((g) => g.includes(word)) ?? [];
  const single = word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word;
  return list.some((t) => t.startsWith(word) || t === single || same.includes(t));
};
/** Another name of a quantity without its remark: "voltage" in "voltage, for the difference between two points". */
const plainName = (s: string): string => s.split(/[,;:(]/)[0].trim();
type Words = { all: string[]; head: string[] };
/** Every word must be in the quantity's name or the meaning, and the last one must name the thing itself. A quantity's other
 *  names do not count: energy is also called kinetic energy, but not every energy is one. */
const wordsFit = (typed: string[], w: Words): boolean => typed.length > 0 && typed.every((t) => fits(t, w.all)) && fits(typed.at(-1)!, w.head);

// ---------- matching ----------

export type Hit = {
  n: number; // place of the entry in the data
  group: "ready" | "more" | "some" | "none" | "novalue";
  finds: number[]; // symbols that can be the one wanted, the one used first
  exact: boolean; // whether it finds the quantity named, or the first of the family named, not a related one
  used: { have: number; symbol: number; near: boolean }[]; // near: another of the family named than its first
  needs: number[]; // symbols still without a value
  why?: string; // for "novalue"
  from?: number; // the symbol that the first of two equations gives, on the second
  gives?: true; // on the first of two equations
};
/** `also`: the other name that fits what was typed, or the members of a family. `under`: shown as part of the family above it. */
export type Suggestion = { term: Term; label: string; count: number; also?: string; under?: true };
/** Two equations worked one after the other: `first` gives a quantity that `then` needs to find the one wanted. `needs` counts what both still need. */
export type Pair = { first: Hit; then: Hit; needs: number };
export type Query = { want?: Term; have: Term[] };

export function finder(d: FindData) {
  const nameWords = d.quantities.map((q) => tokens(q.name)), otherNames = d.quantities.map((q) => q.aka.map((a) => tokens(plainName(a))));
  const place = new Map(d.quantities.map((q, i) => [q.id, i]));
  let symbolWords: Words[][] | undefined;
  const wordsOfSymbols = (): Words[][] => symbolWords ??= d.entries.map((e) => e.symbols.map(([, q, meaning]) => ({
    all: [...nameWords[q], ...tokens(meaning)], head: [...nameWords[q], ...tokens(headOf(meaning))],
  })));

  const cache = new Map<string, Uint8Array[]>();
  /** For every symbol of every entry: 2 = what the term names, 1 = another of the family it names, 0 = something else. */
  function scores(t: Term): Uint8Array[] {
    const key = termKey(t), old = cache.get(key);
    if (old) return old;
    if (cache.size > 200) cache.clear();
    let made: Uint8Array[];
    if (!("words" in t)) {
      const ids = "q" in t ? [t.q] : QUANTITY_FAMILIES[t.any].of, kind = d.quantities.map((q) => (q.id === ids[0] ? 2 : ids.includes(q.id) ? 1 : 0));
      made = d.entries.map((e) => Uint8Array.from(e.symbols, (s) => kind[s[1]]));
    } else {
      const typed = tokens(t.words);
      made = wordsOfSymbols().map((list) => Uint8Array.from(list, (w) => (wordsFit(typed, w) ? 2 : 0)));
    }
    cache.set(key, made);
    return made;
  }

  /** Gives each quantity at hand a symbol of its own: as many as possible, then the closest in kind, then those the calculator uses. */
  function assign(e: FindEntry, have: Uint8Array[], taken: number): Hit["used"] {
    let best: Hit["used"] = [], bestValue = 0;
    const now: Hit["used"] = [], busy = e.symbols.map((_, i) => i === taken);
    const go = (h: number, value: number): void => {
      if (value > bestValue) { bestValue = value; best = [...now]; }
      if (h === have.length || value + (have.length - h) * 111 <= bestValue) return;
      for (let i = 0; i < busy.length; i++) {
        const s = have[h][i];
        if (!s || busy[i]) continue;
        busy[i] = true;
        now.push({ have: h, symbol: i, near: s === 1 });
        go(h + 1, value + 100 + (s === 2 ? 10 : 0) + (e.symbols[i][3] === "printed" ? 0 : 1));
        now.pop();
        busy[i] = false;
      }
      go(h + 1, value);
    };
    go(0, 0);
    return best;
  }

  function hit(n: number, query: Query, want: Uint8Array | undefined, have: Uint8Array[]): Hit | undefined {
    const e = d.entries[n], use = (i: number): string => e.symbols[i][3];
    const all = e.symbols.map((_, i) => i);
    const givable = (i: number): boolean => !e.statement && use(i) === "";
    const candidates = want ? all.filter((i) => want[i]) : [-1];
    let best: Hit | undefined, bestValue = -1;
    for (const w of candidates) {
      const used = assign(e, have, w), mine = new Set(used.map((u) => u.symbol));
      const value = w < 0 || givable(w);
      // Symbols that stand only in the printed form are not asked for, unless the printed form is all there is.
      const needs = all.filter((i) => i !== w && !mine.has(i) && use(i) !== "fixed" && (use(i) !== "printed" || !value));
      const enough = needs.length === 0 || (w < 0 && needs.length === 1 && givable(needs[0]));
      const group: Hit["group"] = have.length && !used.length ? "none" : !value || (w < 0 && e.statement) ? "novalue"
        : enough ? "ready" : used.length === have.length ? "more" : "some";
      const exact = w < 0 || want![w] === 2;
      const rank = (value ? 1e6 : 0) + used.length * 1e4 + (exact ? 1e3 : 0) + used.filter((u) => !u.near).length * 100 - needs.length;
      if (rank <= bestValue) continue;
      bestValue = rank;
      const finds = w >= 0 ? [w, ...candidates.filter((i) => i !== w && want![i] === want![w] && givable(i) === givable(w) && !mine.has(i))] : enough ? needs : [];
      const why = group !== "novalue" ? undefined : e.statement ? "It is a statement about rates of change or sums, not one to work with plain numbers. Its page may have solved cases."
        : use(w) === "fixed" ? "Here it always has the same value." : use(w) === "printed" ? "The calculator uses a form of this equation without it." : use(w);
      best = { n, group, finds, exact, used, needs, ...(why ? { why } : {}) };
    }
    return best;
  }

  /** Every entry that has the wanted quantity (all entries, if none is named), best first. */
  function find(query: Query): Hit[] {
    const want = query.want && scores(query.want), have = query.have.map(scores);
    const out: Hit[] = [];
    for (let n = 0; n < d.entries.length; n++) {
      const h = hit(n, query, want?.[n], have.map((s) => s[n]));
      if (h) out.push(h);
    }
    const nearUsed = (h: Hit): number => h.used.filter((u) => u.near).length;
    return out.sort((a, b) => b.used.length - a.used.length || Number(b.exact) - Number(a.exact) || nearUsed(a) - nearUsed(b)
      // Where only a related quantity is used, the simpler equation is the likelier one.
      || (nearUsed(a) ? d.entries[a.n].level - d.entries[b.n].level : 0) || a.needs.length - b.needs.length || d.entries[a.n].level - d.entries[b.n].level || a.n - b.n);
  }

  let makers: Map<number, [entry: number, symbol: number][]> | undefined;
  /** For each quantity, the symbols the calculator can give it as. */
  const makersOf = (): NonNullable<typeof makers> => {
    if (makers) return makers;
    makers = new Map();
    d.entries.forEach((e, n) => { if (!e.statement) e.symbols.forEach((s, i) => { if (s[3] === "") makers!.set(s[1], [...(makers!.get(s[1]) ?? []), [n, i]]); }); });
    return makers;
  };
  const meaningWords = (n: number, i: number): Set<string> => new Set(tokens(d.entries[n].symbols[i][2]).filter((x) => x.length > 3 && !EMPTY_WORDS.includes(x)));

  /** Pairs of equations that use more of what is at hand than any single one, or as much and need less. `hits` are the single ones.
   *  Any two equations that share a quantity could be combined, mostly without sense, so a pair must also be related: see the methods page. */
  function pairs(query: Query, hits: Hit[], most = 6): Pair[] {
    const gives = (h: Hit): boolean => !d.entries[h.n].statement && d.entries[h.n].symbols[h.finds[0]]?.[3] === "";
    const singles = hits.filter(gives);
    if (!query.want || !query.have.length || !singles.length) return [];
    const used = Math.max(...singles.map((h) => h.used.length)), needed = Math.min(...singles.filter((h) => h.used.length === used).map((h) => h.needs.length));
    if (used === query.have.length && !needed) return [];
    const want = scores(query.want), helpers = new Map(find({ ...query, want: undefined }).filter((h) => h.used.length && !d.entries[h.n].statement).map((h) => [h.n, h]));
    const ids = d.quantities.map((q) => q.id), handed = (q: number): number[] => [q, ...(TAKES[ids[q]] ?? []).map((id) => place.get(id)!)];
    const found: (Pair & { cost: number })[] = [];
    for (const a of singles) for (const x of a.needs) {
      const A = d.entries[a.n];
      if (A.symbols[x][3] === "printed") continue;
      for (const q of handed(A.symbols[x][1])) for (const [n, i] of makersOf().get(q) ?? []) {
        const b = helpers.get(n), B = d.entries[n];
        if (!b || n === a.n || A.versions.includes(n) || b.used.some((u) => u.symbol === i)) continue;
        // The wanted quantity must not be needed for the first step, unless the visitor has a value of it.
        if (B.symbols.some((_, k) => k !== i && want[n][k] === 2 && !b.used.some((u) => u.symbol === k))) continue;
        // One length for two different lengths would be a guess.
        if (b.used.some((u) => LENGTHS.includes(ids[B.symbols[u.symbol][1]]) && a.used.some((v) => v.have === u.have))) continue;
        const related = A.from.includes(n) || B.from.includes(a.n) ? 3 : A.topic === B.topic ? 2 : A.topic.split("/")[0] === B.topic.split("/")[0] ? 1 : 0;
        const common = (A.common ?? 0) + (B.common ?? 0);
        if (related + common < 2 || (related < 2 && LOOSE.includes(ids[q]))) continue;
        const words = [meaningWords(a.n, x), meaningWords(n, i)], kinds = words.map((w) => KINDS.filter((k) => w.has(k)));
        if (kinds[0].length && kinds[1].length && !kinds[0].some((k) => kinds[1].includes(k))) continue;
        const count = new Set([...a.used, ...b.used].map((u) => u.have)).size;
        const aNeeds = a.needs.filter((k) => k !== x), bNeeds = b.needs.filter((k) => k !== i);
        // The same symbol for the same quantity in both is taken as one value.
        const needs = new Set([...aNeeds.map((k) => A.symbols[k]), ...bNeeds.map((k) => B.symbols[k])].map((s) => `${s[1]} ${s[4]}`)).size;
        if (needs > 2 || count < used || (count === used && needs >= needed)) continue;
        const nearUsed = [...a.used, ...b.used].filter((u) => u.near).length + (q === A.symbols[x][1] ? 0 : 1);
        const cost = 2 * (query.have.length - count) + 2 * needs + nearUsed + A.level + B.level - related - 1.5 * common - Math.min(2, [...words[0]].filter((w) => words[1].has(w)).length);
        found.push({ first: { ...b, finds: [i], needs: bNeeds, group: "more", gives: true }, then: { ...a, needs: aNeeds, from: x }, needs, cost });
      }
    }
    found.sort((p, q) => p.cost - q.cost || p.then.n - q.then.n || p.first.n - q.first.n);
    const out: Pair[] = [], times = (n: number, part: "first" | "then"): number => out.filter((p) => p[part].n === n).length;
    // V = IR and R = V/I say the same, so only the first of them is kept.
    const links = (n: number): string => d.entries[n].symbols.map((s) => s[1]).sort((x, y) => x - y).join(" ");
    for (const { first, then, needs, cost } of found) {
      if (out.length === most || cost > found[0].cost + 3) break;
      if (times(first.n, "first") < 2 && times(then.n, "then") < 2 && !out.some((o) => o.then.n === then.n && links(o.first.n) === links(first.n))) out.push({ first, then, needs });
    }
    return out;
  }

  /** The present results, each with the symbols that naming one more thing in this field could answer to. */
  const open = (field: "want" | "have", query: Query): { n: number; symbols: number[] }[] =>
    find(field === "want" ? { ...query, want: undefined } : query)
      .filter((h) => h.group !== "none" && h.used.length === query.have.length)
      .map((h) => ({ n: h.n, symbols: field === "want" && h.finds.length ? h.finds : h.needs }));

  /** What to offer for the text typed so far: families, quantities, and the words themselves where symbols are described so. */
  function suggest(field: "want" | "have", text: string, query: Query, most = 40): Suggestion[] {
    const results = open(field, query), counts = d.quantities.map(() => 0), families = new Map<string, number>();
    for (const r of results) {
      const here = new Set(r.symbols.map((i) => d.entries[r.n].symbols[i][1]));
      for (const q of here) counts[q]++;
      for (const k of new Set([...here].flatMap((q) => familyOf(d.quantities[q].id) ?? []))) families.set(k, (families.get(k) ?? 0) + 1);
    }
    const typed = tokens(text), raw = text.trim();
    const item = (i: number, also?: string, under?: true): Suggestion => ({ term: { q: d.quantities[i].id }, label: d.quantities[i].name, count: counts[i], ...(also ? { also } : {}), ...(under ? { under } : {}) });
    const family = (k: string): Suggestion => ({ term: { any: k }, label: `Any ${QUANTITY_FAMILIES[k].name}`, count: families.get(k)!, also: QUANTITY_FAMILIES[k].of.map((id) => d.quantities[place.get(id)!].name).join(", ") });
    const order = d.quantities.map((_, i) => i).sort((a, b) => counts[b] - counts[a] || a - b);
    // With nothing typed, each family stands for its members.
    if (!typed.length)
      return [...[...families.keys()].map(family), ...order.filter((i) => counts[i] && !familyOf(d.quantities[i].id)).map((i) => item(i))].sort((a, b) => b.count - a.count).slice(0, most);

    const same = (list: string[]): boolean => list.join(" ") === typed.join(" ");
    const begins = (list: string[]): boolean => typed.every((t) => list.some((x) => x.startsWith(t)));
    const rank = (i: number): number =>
      same(nameWords[i]) || d.quantities[i].symbol === raw ? 0 : otherNames[i].some(same) ? 1
        : begins(nameWords[i]) ? (nameWords[i][0].startsWith(typed[0]) ? 2 : 3) : otherNames[i].some(begins) ? 4 : 9;
    const ranks = d.quantities.map((_, i) => rank(i));
    const good = order.filter((i) => ranks[i] < 9).sort((a, b) => ranks[a] - ranks[b]).slice(0, 8);
    // Where another name is what fits, it is shown beside the quantity's own.
    const named = (i: number, under?: true): Suggestion => {
      const a = ranks[i] === 1 ? otherNames[i].findIndex(same) : ranks[i] === 4 ? otherNames[i].findIndex(begins) : -1;
      return item(i, a < 0 ? undefined : plainName(d.quantities[i].aka[a]), under);
    };
    if (!good.length && typed.length > 1) good.push(...order.filter((i) => counts[i] && fits(typed.at(-1)!, nameWords[i])).slice(0, 5));

    const list: Suggestion[] = [], done = new Set<number>(), shown = new Set<string>();
    const whole = (k: string): void => {
      shown.add(k);
      list.push(family(k));
      for (const i of order) if (counts[i] && familyOf(d.quantities[i].id) === k && !done.has(i)) { done.add(i); list.push(named(i, true)); }
    };
    // Typing the family's own name offers it first with its members below; typing a member's name offers that one first, then the family.
    // The name counts from its first word, or the first after "or": "rate" is not a name for decay constants.
    const leads = (k: string): boolean => QUANTITY_FAMILIES[k].name.split(" or ").some((part) => tokens(part)[0].startsWith(typed[0])) && begins(tokens(QUANTITY_FAMILIES[k].name));
    const called = [...families.keys()].filter(leads).sort((a, b) => families.get(b)! - families.get(a)!);
    const symbol = good.find((i) => ranks[i] === 0 && !called.includes(familyOf(d.quantities[i].id) ?? ""));
    if (symbol === undefined) called.forEach(whole);
    for (const i of good) {
      if (done.has(i)) continue;
      done.add(i);
      list.push(named(i));
      const k = familyOf(d.quantities[i].id);
      if (k && families.has(k) && !shown.has(k) && ranks[i] < 9) { shown.add(k); list.push(family(k)); }
    }
    if (symbol !== undefined) called.filter((k) => !shown.has(k)).forEach(whole);

    const fit = typed.join("").length > 2 ? scores({ words: raw }) : [];
    const described = fit.length ? results.filter((r) => r.symbols.some((i) => fit[r.n][i])).length : 0;
    const known = called.length || ranks.includes(0);
    if (described && !known) list.splice(ranks.includes(1) ? list.findIndex((x) => !("q" in x.term) || ranks[place.get(x.term.q)!] !== 1) : ranks.some((r) => r < 9) ? list.length : 0, 0, { term: { words: raw }, label: raw, count: described });
    return list;
  }
  return { find, pairs, suggest };
}
export type Finder = ReturnType<typeof finder>;
