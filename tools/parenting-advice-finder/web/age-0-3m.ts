// The 0–3 months page: its topics, in the order they appear within each theme, and the order its references are
// first cited (IEEE numbering), which references.json must follow.
import { buildPage } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as CRYING } from "./crying-0-3m.ts";
import { TOPIC as SLEEP } from "./sleep-0-3m.ts";
import { TOPIC as PLAY } from "./play-0-3m.ts";
import { TOPIC as FEEDING } from "./feeding-0-3m.ts";

export const TOPICS: TopicModule[] = [
  CRYING as unknown as TopicModule, SLEEP as unknown as TopicModule, PLAY as unknown as TopicModule,
  FEEDING as unknown as TopicModule,
];

export const PAGE = buildPage(TOPICS);

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;

/** All reference ids in the order the page first cites them: themes in order, each point where it is shown (its
 *  bodies in order, then a "Bodies differ" point's sides), and signposts after their section. */
export function citationOrder(): string[] {
  const seen: string[] = [];
  const add = (t: TopicModule, says: Record<string, string[] | true>) => {
    for (const c of t.bodiesOf(says)) for (const r of t.refsOf(says, c)) if (!seen.includes(r)) seen.push(r);
  };
  for (const { groups } of PAGE) for (const g of groups) {
    const t = topicOf(g.topic);
    for (const { point } of g.items) add(t, point.says as Record<string, string[] | true>);
    if (g.items.some((i) => i.primary)) {
      for (const s of t.signposts.filter((s) => s.section === g.section)) add(t, s.says as Record<string, string[] | true>);
    }
  }
  return seen;
}
