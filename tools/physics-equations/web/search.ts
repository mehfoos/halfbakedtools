// The one search box of the contents page: a name, a quantity or a symbol. Pure: no page and no records here.
import type { ContentsFile } from "./contents-data.ts";
import { GREEK } from "./format.ts";

/** Lower case without accents, so that "schrodinger" finds Schrödinger; an apostrophe is dropped, so "ohms law" finds Ohm's law. */
export const plain = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[-–]/g, " ");

export type Found = {
  entries: number[];                                                   // places in the list of entries, the closest first
  quantities: ContentsFile["quantities"];                              // those whose own name or symbol was typed
  topics: { id: string; name: string; subject?: string }[];            // subjects and topics whose name has the words
};

export function searcher(d: ContentsFile): (text: string) => Found {
  const names = new Map(d.quantities.map((q) => [q.id, plain(q.name)]));
  const hay = d.entries.map((e) => ({ name: plain(e.name), aka: plain((e.aka ?? []).join(" · ")), rest: plain([e.empirical ? "empirical law" : "", ...e.quantities.map((q) => names.get(q) ?? "")].join(" · ")) }));
  const greek = Object.fromEntries(Object.entries(GREEK).map(([k, v]) => [v, k]));
  const starts = (text: string, word: string): boolean => ` ${text}`.includes(` ${word}`);

  return (text) => {
    const raw = text.trim(), q = plain(raw), words = q.split(/\s+/).filter(Boolean);
    if (!words.length) return { entries: [], quantities: [], topics: [] };
    // One letter, or the name of a Greek one, is a symbol. Capitals count: E is not e.
    const one = [...raw].length === 1 ? (greek[raw] ?? raw) : Object.hasOwn(GREEK, raw) ? raw : "";
    const order = (n: number[], score: (n: number) => number): number[] => n.map((i) => [i, score(i)]).filter(([, s]) => s < 9).sort((a, b) => a[1] - b[1] || d.entries[b[0]].rest - d.entries[a[0]].rest || a[0] - b[0]).map(([i]) => i);
    const all = d.entries.map((_, i) => i);
    const symbol = (i: number): boolean => !!one && d.entries[i].symbols.includes(one);
    const entries = order(all, (i) => {
      const h = hay[i];
      if ([...raw].length > 1) {
        if (h.name === q) return 0;
        if (words.every((w) => starts(h.name, w))) return h.name.startsWith(q) ? 1 : 2;
        if (words.every((w) => h.name.includes(w))) return 3;
        if (words.every((w) => h.aka.includes(w))) return 4;
      }
      if (symbol(i)) return 5;
      if ([...raw].length === 1) return 9;
      return words.every((w) => h.name.includes(w) || h.aka.includes(w) || h.rest.includes(w)) ? 6 : 9;
    });
    const near = (name: string): number => (plain(name) === q ? 2 : words.every((w) => starts(plain(name), w)) ? 1 : 0);
    const quantities = d.quantities.filter((x) => (one ? x.symbol === (GREEK[one] ?? one) : [x.name, ...x.aka].some((n) => words.every((w) => starts(plain(n), w)))))
      .sort((a, b) => near(b.name) - near(a.name) || a.name.length - b.name.length);
    const topics = one ? [] : d.subjects.flatMap((s) => [{ id: s.id, name: s.name }, ...s.topics.map((t) => ({ id: t.id, name: t.name, subject: s.name }))]).filter((t) => words.every((w) => starts(plain(t.name), w)));
    return { entries, quantities, topics };
  };
}
