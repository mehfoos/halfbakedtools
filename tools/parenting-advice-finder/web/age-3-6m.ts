// The 3–6 months page: its topics, in the order they appear within each theme. The order references are first cited
// (IEEE numbering) is worked out across all age pages in ages.ts.
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as CRYING } from "./crying-3-6m.ts";
import { TOPIC as SLEEP } from "./sleep-3-6m.ts";
import { TOPIC as PLAY } from "./play-3-6m.ts";

export const TOPICS: TopicModule[] = [
  CRYING as unknown as TopicModule, SLEEP as unknown as TopicModule, PLAY as unknown as TopicModule,
];

// Theme blurbs that differ at this age: there is no feeding topic for 3–6 months yet, so Feeding holds only the
// sleep topic's night feeds and its points on feeding safely at night.
const BLURBS: Partial<Record<ThemeId, string>> = {
  feeding: "Night feeds, and feeding safely at night",
  moving: "Tummy time, floor play, rolling and time in seats",
};

export const PAGE = buildPage(TOPICS).map((x) => (BLURBS[x.theme.id] ? { ...x, theme: { ...x.theme, blurb: BLURBS[x.theme.id]! } } : x));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
