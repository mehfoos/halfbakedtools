// Every live age page, in band order, and the order references are first cited across all of them (IEEE numbering),
// which references.json must follow. A reference can be cited from more than one band: it keeps the number of its
// first citation.
import { BANDS, type Band } from "./bands.ts";
import type { Point, TopicModule } from "./points.ts";
import type { Group, THEMES } from "./themes.ts";
import { PAGE as PAGE_0_3M, TOPICS as TOPICS_0_3M } from "./age-0-3m.ts";
import { PAGE as PAGE_3_6M, TOPICS as TOPICS_3_6M } from "./age-3-6m.ts";
import { PAGE as PAGE_6_12M, TOPICS as TOPICS_6_12M } from "./age-6-12m.ts";
import { PAGE as PAGE_1_3Y, TOPICS as TOPICS_1_3Y } from "./age-1-3y.ts";
import { PAGE as PAGE_3_5Y, TOPICS as TOPICS_3_5Y } from "./age-3-5y.ts";
import { PAGE as PAGE_5_12Y, TOPICS as TOPICS_5_12Y } from "./age-5-12y.ts";
import { PAGE as PAGE_13_17Y, TOPICS as TOPICS_13_17Y } from "./age-13-17y.ts";

export interface AgePage { band: Band; topics: TopicModule[]; page: { theme: (typeof THEMES)[number]; groups: Group<Point>[] }[] }

export const AGE_PAGES: AgePage[] = [
  { band: BANDS[0], topics: TOPICS_0_3M, page: PAGE_0_3M as unknown as AgePage["page"] },
  { band: BANDS[1], topics: TOPICS_3_6M, page: PAGE_3_6M as unknown as AgePage["page"] },
  { band: BANDS[2], topics: TOPICS_6_12M, page: PAGE_6_12M as unknown as AgePage["page"] },
  { band: BANDS[3], topics: TOPICS_1_3Y, page: PAGE_1_3Y as unknown as AgePage["page"] },
  { band: BANDS[4], topics: TOPICS_3_5Y, page: PAGE_3_5Y as unknown as AgePage["page"] },
  { band: BANDS[5], topics: TOPICS_5_12Y, page: PAGE_5_12Y as unknown as AgePage["page"] },
  { band: BANDS[6], topics: TOPICS_13_17Y, page: PAGE_13_17Y as unknown as AgePage["page"] },
];

/** All reference ids in the order the pages first cite them: bands in order; within a band, themes in order, each
 *  point where it is shown (its bodies in order), and signposts after their section. */
export function citationOrder(pages: AgePage[] = AGE_PAGES): string[] {
  const seen: string[] = [];
  const add = (t: TopicModule, says: Record<string, string[] | true>) => {
    for (const c of t.bodiesOf(says)) for (const r of t.refsOf(says, c)) if (!seen.includes(r)) seen.push(r);
  };
  for (const { topics, page } of pages) for (const { groups } of page) for (const g of groups) {
    const t = topics.find((x) => x.title === g.topic)!;
    for (const { point } of g.items) add(t, point.says as Record<string, string[] | true>);
    if (g.items.some((i) => i.primary)) {
      for (const s of t.signposts.filter((s) => s.section === g.section)) add(t, s.says as Record<string, string[] | true>);
    }
  }
  return seen;
}
