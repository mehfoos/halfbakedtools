// What someone chose, kept in the page address so it can be bookmarked or shared.
import { FIBRE_IDS, WISHES, type FibreId } from "./data.ts";
import type { Level, Levels } from "./rank.ts";

export type Tab = "find" | "compare";
export interface State { tab: Tab; levels: Levels; compare: FibreId[] }

/** The most fibres shown side by side, and the ones it starts with. */
export const MAX_COMPARE = 3;
export const DEFAULT_COMPARE: FibreId[] = ["cotton", "wool", "polyester"];
export const emptyState = (): State => ({ tab: "find", levels: {}, compare: [...DEFAULT_COMPARE] });

export function read(query: string): State {
  const q = new URLSearchParams(query), s = emptyState();
  if (q.get("tab") === "compare") s.tab = "compare";
  for (const w of WISHES) if (/^[123]$/.test(q.get(w.id) ?? "")) s.levels[w.id] = Number(q.get(w.id)) as Level;
  const asked = (q.get("fibres") ?? "").split(","), fibres = FIBRE_IDS.filter((f) => asked.includes(f)).slice(0, MAX_COMPARE);
  if (fibres.length) s.compare = fibres;
  return s;
}

export function write(s: State): string {
  const parts: string[] = [];
  if (s.tab === "compare") parts.push("tab=compare");
  for (const w of WISHES) if (s.levels[w.id]) parts.push(`${w.id}=${s.levels[w.id]}`);
  if (s.compare.join() !== DEFAULT_COMPARE.join()) parts.push(`fibres=${s.compare.join(",")}`);
  return parts.length ? `?${parts.join("&")}` : "";
}
