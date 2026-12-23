// What the search by quantities needs from the records, made when the site is built and carried in the contents page.
import { ENTRIES, QUANTITIES, byId } from "./records.ts";
import { calcEquation, parentsOf } from "./model.ts";
import { symbolsOf } from "./expr.ts";
import { esc, plainSym } from "./format.ts";
import { COMMON, NEAR } from "./find.ts";
import type { FindData, FindSymbol } from "./find.ts";

/** Symbols that stand for one known value: the record says so in its reason for not solving for them. */
const FIXED = /is a fixed number|always stands for|is a constant of nature/;
export const symbolText = (name: string): string => esc(plainSym(name)).replace(/_(.+)$/, "<sub>$1</sub>");

export function findData(): FindData {
  const E = byId(ENTRIES), place = new Map(QUANTITIES.map((q, i) => [q.id, i])), at = new Map(ENTRIES.map((e, i) => [e.id, i]));
  return {
    quantities: QUANTITIES.map((q) => ({ id: q.id, name: q.name, symbol: plainSym(q.symbol), aka: q.aka })),
    entries: ENTRIES.map((e) => {
      const statement = e.form === "statement", calc = statement ? [] : symbolsOf(calcEquation(e, E));
      return {
        ...(statement ? { statement: 1 as const } : {}), level: e.level, topic: `${e.subject}/${e.topic}`, ...(COMMON.includes(e.id) ? { common: 1 as const } : {}),
        from: parentsOf(e).map((id) => at.get(id)!),
        versions: ENTRIES.flatMap((x, i) => (x !== e && ((x.family && x.family === e.family) || x.approxOf?.id === e.id || e.approxOf?.id === x.id) ? [i] : [])),
        symbols: Object.entries(e.symbols).map(([name, s]): FindSymbol => [
          symbolText(name), place.get(s.q)!, s.meaning,
          s.noSolve && FIXED.test(s.noSolve) ? "fixed" : !statement && !calc.includes(name) ? "printed" : s.noSolve ?? "", name,
        ]),
      };
    }),
    near: NEAR,
  };
}
