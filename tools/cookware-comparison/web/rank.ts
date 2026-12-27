// Puts the materials in order for what someone asked for. The rule is this site's own and is described on the methods page.
import { cellFor, inList, nameOf, wishesFor, type Cell, type ConditionId, type ListId, type MaterialId, type Wish } from "./data.ts";

export const LEVELS = [
  { id: 0, label: "Doesn't matter", weight: 0 },
  { id: 1, label: "Nice to have", weight: 1 },
  { id: 2, label: "Important", weight: 2 },
  { id: 3, label: "Must have", weight: 3 },
] as const;
export type Level = 0 | 1 | 2 | 3;
export type Levels = Record<string, Level>;

export interface Reason { wish: Wish; level: Level; cell?: Cell }
export interface Ranked { material: MaterialId; points: number; known: number; place: number; joint: boolean; reasons: Reason[] }
export interface Ranking { ranked: Ranked[]; unplaced: Ranked[]; ruledOut: Ranked[] }

/** The conditions chosen as wishes: some advice only applies when two of them meet. */
export const conditionsIn = (list: ListId, levels: Levels) => wishesFor(list).filter((w) => w.condition && levels[w.id]).map((w) => w.condition!) as ConditionId[];

export function rank(list: ListId, levels: Levels): Ranking {
  const chosen = wishesFor(list).filter((w) => levels[w.id]), conditions = conditionsIn(list, levels);
  const total = chosen.reduce((sum, w) => sum + LEVELS[levels[w.id]].weight, 0);
  const out: Ranking = { ranked: [], unplaced: [], ruledOut: [] };
  if (!chosen.length) return out;
  for (const material of inList(list)) {
    let points = 0, known = 0, failsMust = false, blocked = false;
    const reasons = chosen.map((wish): Reason => {
      const level = levels[wish.id], cell = cellFor(wish, material, conditions);
      // No data on what passes into food must never look safe, so it blocks a place from "Important" up.
      if (!cell) blocked ||= level === 3 || (!!wish.condition && level === 2);
      else {
        points += cell.rating * LEVELS[level].weight;
        known += LEVELS[level].weight;
        failsMust ||= level === 3 && cell.rating < 0;
      }
      return { wish, level, cell };
    });
    const item: Ranked = { material, points, known, place: 0, joint: false, reasons };
    (failsMust ? out.ruledOut : blocked || known * 2 < total ? out.unplaced : out.ranked).push(item);
  }
  out.ranked.sort((a, b) => b.points - a.points || nameOf(a.material).localeCompare(nameOf(b.material)));
  for (const r of out.ranked) {
    r.place = 1 + out.ranked.filter((x) => x.points > r.points).length;
    r.joint = out.ranked.some((x) => x !== r && x.points === r.points);
  }
  return out;
}
