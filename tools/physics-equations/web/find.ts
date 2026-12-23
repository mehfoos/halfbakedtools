// Finding equations by the quantity wanted and the quantities at hand. Pure: no page and no records here.
// Only which quantities an equation links counts, never which side of the "=" they stand on.

/** How a symbol can be used: "" can be worked out; "fixed" always has the same value; "printed" stands in the printed
 *  formula but not in the calculator's form; any other text says why the calculator cannot give it. */
export type FindSymbol = [html: string, quantity: number, meaning: string, use: string, name: string];
export type FindEntry = { statement?: 1; level: number; symbols: FindSymbol[] };
export type FindQuantity = { id: string; name: string; symbol: string; aka: string[] };
export type FindData = { quantities: FindQuantity[]; entries: FindEntry[]; near: Record<string, string[]> };

/** What the visitor names: a quantity, or words to look for in what a symbol means ("starting temperature"). */
export type Term = { q: string } | { words: string };
export const termKey = (t: Term): string => ("q" in t ? t.q : `~${t.words}`);
export const termOf = (key: string, d: FindData): Term | undefined =>
  key.startsWith("~") ? (key.trim().length > 1 ? { words: key.slice(1).trim() } : undefined) : d.quantities.some((q) => q.id === key) ? { q: key } : undefined;

/** Quantities that also answer to a wider or neighbouring name. A choice of this tool, listed on the methods page. The left side accepts the right. */
const LENGTHS = ["distance", "length", "height", "position"];
const ENERGIES = ["energy", "work", "heat"];
const VOLTAGES = ["electric-potential", "emf", "membrane-potential", "electrode-potential"];
const each = (group: string[]): Record<string, string[]> => Object.fromEntries(group.map((a) => [a, group.filter((b) => b !== a)]));
export const NEAR: Record<string, string[]> = {
  ...each(LENGTHS), ...each(ENERGIES), ...each(VOLTAGES),
  ...each(["temperature", "temperature-difference"]),
  ...each(["acceleration", "free-fall-acceleration"]),
  ...each(["resistance", "impedance", "reactance"]),
  time: ["period", "time-constant", "half-life", "reaction-half-life", "lifetime"],
};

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
  exact: boolean; // whether the wanted quantity itself is there, not a near one
  used: { have: number; symbol: number; near: boolean }[];
  needs: number[]; // symbols still without a value
  why?: string; // for "novalue"
};
/** `also`: the other name that fits what was typed. For words, the label is the words. */
export type Suggestion = { term: Term; label: string; count: number; also?: string };
export type Query = { want?: Term; have: Term[]; near: boolean };

export function finder(d: FindData) {
  const nameWords = d.quantities.map((q) => tokens(q.name)), otherNames = d.quantities.map((q) => q.aka.map((a) => tokens(plainName(a))));
  /** For each quantity, those that accept it as a near match. */
  const answersTo = d.quantities.map((q) => d.quantities.flatMap((x, i) => (d.near[x.id]?.includes(q.id) ? [i] : [])));
  let symbolWords: Words[][] | undefined;
  const wordsOfSymbols = (): Words[][] => symbolWords ??= d.entries.map((e) => e.symbols.map(([, q, meaning]) => ({
    all: [...nameWords[q], ...tokens(meaning)], head: [...nameWords[q], ...tokens(headOf(meaning))],
  })));

  const cache = new Map<string, Uint8Array[]>();
  /** For every symbol of every entry: 2 = what the term names, 1 = a near quantity, 0 = something else. */
  function scores(t: Term): Uint8Array[] {
    const key = termKey(t), old = cache.get(key);
    if (old) return old;
    if (cache.size > 200) cache.clear();
    let made: Uint8Array[];
    if ("q" in t) {
      const kind = d.quantities.map((q) => (q.id === t.q ? 2 : d.near[t.q]?.includes(q.id) ? 1 : 0));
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
      // One that leaves something unused and rests on near matches only (energy for heat) is not put first.
      const solid = used.length === have.length || used.some((u) => !u.near);
      const group: Hit["group"] = have.length && !used.length ? "none" : !value || (w < 0 && e.statement) ? "novalue"
        : enough && solid ? "ready" : used.length === have.length ? "more" : "some";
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
    const cut = (list: Uint8Array[]): Uint8Array[] => (query.near ? list : list.map((l) => l.map((x) => (x === 2 ? 2 : 0))));
    const want = query.want && cut(scores(query.want)), have = query.have.map((t) => cut(scores(t)));
    const out: Hit[] = [];
    for (let n = 0; n < d.entries.length; n++) {
      const h = hit(n, query, want?.[n], have.map((s) => s[n]));
      if (h) out.push(h);
    }
    const nearUsed = (h: Hit): number => h.used.filter((u) => u.near).length;
    return out.sort((a, b) => b.used.length - a.used.length || Number(b.exact) - Number(a.exact) || nearUsed(a) - nearUsed(b)
      // Where only a near quantity is used, the simpler equation is the likelier one.
      || (nearUsed(a) ? d.entries[a.n].level - d.entries[b.n].level : 0) || a.needs.length - b.needs.length || d.entries[a.n].level - d.entries[b.n].level || a.n - b.n);
  }

  /** The present results, each with the symbols that naming one more thing in this field could answer to. */
  const open = (field: "want" | "have", query: Query): { n: number; symbols: number[] }[] =>
    find(field === "want" ? { ...query, want: undefined } : query)
      .filter((h) => h.group !== "none" && h.used.length === query.have.length)
      .map((h) => ({ n: h.n, symbols: field === "want" && h.finds.length ? h.finds : h.needs }));

  /** What to offer for the text typed so far: quantities, and the words themselves where symbols are described so. */
  function suggest(field: "want" | "have", text: string, query: Query, most = 40): Suggestion[] {
    const results = open(field, query), counts = d.quantities.map(() => 0), wide = d.quantities.map(() => 0);
    for (const r of results) {
      const here = new Set(r.symbols.map((i) => d.entries[r.n].symbols[i][1]));
      for (const q of here) counts[q]++;
      for (const q of new Set([...here].flatMap((x) => (query.near ? [x, ...answersTo[x]] : [x])))) wide[q]++;
    }
    const typed = tokens(text), raw = text.trim();
    const item = (i: number, also?: string): Suggestion => ({ term: { q: d.quantities[i].id }, label: d.quantities[i].name, count: wide[i], ...(also ? { also } : {}) });
    const order = d.quantities.map((_, i) => i).sort((a, b) => wide[b] - wide[a] || counts[b] - counts[a] || a - b);
    if (!typed.length) return order.filter((i) => counts[i]).slice(0, most).map((i) => item(i));
    const same = (list: string[]): boolean => list.join(" ") === typed.join(" ");
    const begins = (list: string[]): boolean => typed.every((t) => list.some((x) => x.startsWith(t)));
    const rank = (i: number): number =>
      same(nameWords[i]) || d.quantities[i].symbol === raw ? 0 : otherNames[i].some(same) ? 1
        : begins(nameWords[i]) ? (nameWords[i][0].startsWith(typed[0]) ? 2 : 3) : otherNames[i].some(begins) ? 4 : 9;
    const ranks = d.quantities.map((_, i) => rank(i));
    const good = order.filter((i) => ranks[i] < 9).sort((a, b) => ranks[a] - ranks[b]).slice(0, 8);
    // Where another name is what fits, it is shown beside the quantity's own.
    const list = good.map((i) => {
      const a = ranks[i] === 1 ? otherNames[i].findIndex(same) : ranks[i] === 4 ? otherNames[i].findIndex(begins) : -1;
      return item(i, a < 0 ? undefined : plainName(d.quantities[i].aka[a]));
    });
    const fit = typed.join("").length > 2 ? scores({ words: raw }) : [];
    const described = fit.length ? results.filter((r) => r.symbols.some((i) => fit[r.n][i])).length : 0;
    if (described && !ranks.includes(0)) list.splice(ranks.includes(1) ? good.filter((i) => ranks[i] === 1).length : list.length, 0, { term: { words: raw }, label: raw, count: described });
    if (!good.length && typed.length > 1) list.push(...order.filter((i) => wide[i] && fits(typed.at(-1)!, nameWords[i])).slice(0, 5).map((i) => item(i)));
    return list;
  }
  return { find, suggest };
}
export type Finder = ReturnType<typeof finder>;
