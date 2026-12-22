// The 0–3 months page: its topics, in the order they appear within each theme. The order references are first cited
// (IEEE numbering) is worked out across all age pages in ages.ts.
import { buildPage } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as CRYING } from "./crying-0-3m.ts";
import { TOPIC as SLEEP } from "./sleep-0-3m.ts";
import { TOPIC as PLAY } from "./play-0-3m.ts";
import { TOPIC as FEEDING } from "./feeding-0-3m.ts";
import { TOPIC as SUN } from "./sun-0-3m.ts";
import { TOPIC as FIRSTAID } from "./firstaid-0-3m.ts";

export const TOPICS: TopicModule[] = [
  CRYING as unknown as TopicModule, SLEEP as unknown as TopicModule, PLAY as unknown as TopicModule,
  FEEDING as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

export const PAGE = buildPage(TOPICS);

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
