// Puts the fibres in order for what someone asked for. The rule is this site's own and is described on the methods page.
import { FIBRE_IDS, FIGURES, WISHES, type FibreId, type Rating, type Wish } from "./data.ts";

export const LEVELS = [
  { id: 0, label: "Doesn't matter", weight: 0 },
  { id: 1, label: "Nice to have", weight: 1 },
  { id: 2, label: "Important", weight: 2 },
  { id: 3, label: "Must have", weight: 3 },
] as const;
export type Level = 0 | 1 | 2 | 3;
export type Levels = Record<string, Level>;

export interface Reason { wish: Wish; level: Level; rating: Rating | null }
export interface Ranked { fibre: FibreId; points: number; known: number; place: number; joint: boolean; reasons: Reason[] }
export interface Ranking { ranked: Ranked[]; unplaced: Ranked[]; ruledOut: Ranked[] }

/** Splits fibres with equal points by the measured figures for what was asked, the most important wish first. A figure is
 *  only used if every fibre in the tie has one. */
function split(tied: Ranked[], ids: string[]): Ranked[][] {
  if (tied.length < 2 || !ids.length) return [tied];
  const [id, ...rest] = ids, { best, gap, values } = FIGURES[id];
  if (tied.some((r) => values[r.fibre] === undefined)) return split(tied, rest);
  const value = (r: Ranked) => values[r.fibre]!;
  const sorted = [...tied].sort((a, b) => (best === "high" ? value(b) - value(a) : value(a) - value(b)));
  const groups: Ranked[][] = [];
  for (const [i, r] of sorted.entries()) {
    if (i && Math.abs(value(r) - value(sorted[i - 1])) < gap) groups.at(-1)!.push(r);
    else groups.push([r]);
  }
  return groups.flatMap((g) => split(g, rest));
}

export function rank(levels: Levels): Ranking {
  const chosen = WISHES.filter((w) => levels[w.id]);
  const total = chosen.reduce((sum, w) => sum + LEVELS[levels[w.id]].weight, 0);
  const out: Ranking = { ranked: [], unplaced: [], ruledOut: [] };
  if (!chosen.length) return out;
  for (const fibre of FIBRE_IDS) {
    let points = 0, known = 0, failsMust = false, unknownMust = false;
    const reasons = chosen.map((wish): Reason => {
      const level = levels[wish.id], rating = wish.rating(fibre);
      if (rating === null) unknownMust ||= level === 3;
      else {
        points += rating * LEVELS[level].weight;
        known += LEVELS[level].weight;
        failsMust ||= level === 3 && rating < 0;
      }
      return { wish, level, rating };
    });
    const item: Ranked = { fibre, points, known, place: 0, joint: false, reasons };
    (failsMust ? out.ruledOut : unknownMust || known * 2 < total ? out.unplaced : out.ranked).push(item);
  }
  const figures = chosen.filter((w) => FIGURES[w.id]).sort((a, b) => levels[b.id] - levels[a.id]).map((w) => w.id);
  const points = [...new Set(out.ranked.map((r) => r.points))].sort((a, b) => b - a);
  const groups = points.flatMap((p) => split(out.ranked.filter((r) => r.points === p), figures));
  // What still ties shares a place, listed with the most data first, then by name.
  out.ranked = [];
  for (const g of groups) {
    const place = out.ranked.length + 1;
    g.sort((a, b) => b.known - a.known || a.fibre.localeCompare(b.fibre));
    out.ranked.push(...g.map((r) => ({ ...r, place, joint: g.length > 1 })));
  }
  return out;
}
