// What someone chose, kept in the page address so it can be bookmarked or shared.
import { CONDITION_IDS, WISH_IDS, inList, type ConditionId, type ListId, type MaterialId } from "./data.ts";
import type { Level, Levels } from "./rank.ts";

export const TABS = ["find", "compare", "food"] as const;
export type Tab = (typeof TABS)[number];
/** `levels` is shared by both lists; `compare` is kept for each. */
export interface State { list: ListId; tab: Tab; levels: Levels; compare: Record<ListId, MaterialId[]>; touch: ConditionId[] }

/** The most materials shown side by side, and the ones each list starts with. */
export const MAX_COMPARE = 3;
export const DEFAULT_COMPARE: Record<ListId, MaterialId[]> = { pan: ["stainless", "cast-iron", "ptfe"], box: ["glass", "polypropylene", "melamine"] };
export const DEFAULT_TOUCH: ConditionId[] = ["acid", "hot"];
export const emptyState = (): State => ({ list: "pan", tab: "find", levels: {}, compare: { pan: [...DEFAULT_COMPARE.pan], box: [...DEFAULT_COMPARE.box] }, touch: [...DEFAULT_TOUCH] });

export function read(query: string): State {
  const q = new URLSearchParams(query), s = emptyState();
  if (q.get("list") === "box") s.list = "box";
  s.tab = TABS.find((t) => t === q.get("tab")) ?? "find";
  for (const w of WISH_IDS) if (/^[123]$/.test(q.get(w) ?? "")) s.levels[w] = Number(q.get(w)) as Level;
  const asked = (q.get("materials") ?? "").split(","), picked = inList(s.list).filter((m) => asked.includes(m)).slice(0, MAX_COMPARE);
  if (picked.length) s.compare[s.list] = picked;
  if (q.has("touch")) s.touch = CONDITION_IDS.filter((x) => q.get("touch")!.split(",").includes(x));
  return s;
}

export function write(s: State): string {
  const parts: string[] = [];
  if (s.list !== "pan") parts.push(`list=${s.list}`);
  if (s.tab !== "find") parts.push(`tab=${s.tab}`);
  for (const w of WISH_IDS) if (s.levels[w]) parts.push(`${w}=${s.levels[w]}`);
  if (s.compare[s.list].join() !== DEFAULT_COMPARE[s.list].join()) parts.push(`materials=${s.compare[s.list].join(",")}`);
  if (s.touch.join() !== DEFAULT_TOUCH.join()) parts.push(`touch=${s.touch.join(",")}`);
  return parts.length ? `?${parts.join("&")}` : "";
}
