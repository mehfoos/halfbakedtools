// The 3–6 months page: its topics, in the order they appear within each theme. The order references are first cited
// (IEEE numbering) is worked out across all age pages in ages.ts.
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as CRYING } from "./crying-3-6m.ts";
import { TOPIC as SLEEP } from "./sleep-3-6m.ts";
import { TOPIC as PLAY } from "./play-3-6m.ts";
import { TOPIC as FEEDING } from "./feeding-3-6m.ts";
import { TOPIC as SUN } from "./sun-3-6m.ts";
import { TOPIC as FIRSTAID } from "./firstaid-3-6m.ts";

// Feeding comes before sleep so that, under the Feeding theme, the feeding topic's sections are read before the sleep
// topic's night feeds.
export const TOPICS: TopicModule[] = [
  CRYING as unknown as TopicModule, FEEDING as unknown as TopicModule, SLEEP as unknown as TopicModule,
  PLAY as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  feeding: "Hunger signs, how often, distracted feeds, bottle feeds, wind and night feeds",
  moving: "Tummy time, floor play, rolling and time in seats",
  safety: "Never shaking, getting help if you might lose control, safe toys and handling, sun safety and first aid",
};

export const PAGE = buildPage(TOPICS).map((x) => (BLURBS[x.theme.id] ? { ...x, theme: { ...x.theme, blurb: BLURBS[x.theme.id]! } } : x));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
