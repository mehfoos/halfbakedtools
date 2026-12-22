// The 6–12 months page: its topics, in the order they appear within each theme. The order references are first cited
// (IEEE numbering) is worked out across all age pages in ages.ts.
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as CRYING } from "./crying-6-12m.ts";
import { TOPIC as SLEEP } from "./sleep-6-12m.ts";
import { TOPIC as PLAY } from "./play-6-12m.ts";
import { TOPIC as FEEDING } from "./feeding-6-12m.ts";
import { TOPIC as WEANING } from "./weaning-6-12m.ts";
import { TOPIC as SUN } from "./sun-6-12m.ts";
import { TOPIC as FIRSTAID } from "./firstaid-6-12m.ts";

// As at 3–6 months: feeding comes before sleep so that, under the Feeding theme, the feeding topic's sections are read
// before the sleep topic's night feeds.
export const TOPICS: TopicModule[] = [
  CRYING as unknown as TopicModule, FEEDING as unknown as TopicModule, WEANING as unknown as TopicModule, SLEEP as unknown as TopicModule,
  PLAY as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  normal: "What to expect at this age, and first limits",
  feeding: "Following your baby's lead, learning to eat, mealtimes, cups and night feeds",
  bonding: "Responding to your baby, being apart, and new faces",
  moving: "Floor time, crawling, standing and first steps",
  safety: "Never shaking, water, safe toys, a safe home for a moving baby, choking, sun safety and first aid",
};

export const PAGE = buildPage(TOPICS).map((x) => (BLURBS[x.theme.id] ? { ...x, theme: { ...x.theme, blurb: BLURBS[x.theme.id]! } } : x));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
