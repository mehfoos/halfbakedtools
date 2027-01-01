// The 1–3 years page (first to third birthday): its topics, in the order they appear within each theme. The order
// references are first cited (IEEE numbering) is worked out across all age pages in ages.ts.
// The topic modules are generated from evidence files in the project files (parenting/1-3y/scripts/; stopping
// breastfeeding: parenting/stopping-breastfeeding/scripts/; safety at home: parenting/homesafety-1-3y/scripts/); each
// applies the safeguard for wide age bands (owner's decision, 6 Dec 2026; see DECISIONS.md).
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as BEHAVIOUR } from "./behaviour-1-3y.ts";
import { TOPIC as EATING } from "./eating-1-3y.ts";
import { TOPIC as SLEEP } from "./sleep-1-3y.ts";
import { TOPIC as TOILET } from "./toilet-1-3y.ts";
import { TOPIC as PLAY } from "./play-1-3y.ts";
import { TOPIC as WEANING } from "./weaning-1-3y.ts";
import { TOPIC as HOMESAFETY } from "./homesafety-1-3y.ts";
import { TOPIC as SUN } from "./sun-1-3y.ts";
import { TOPIC as FIRSTAID } from "./firstaid-1-3y.ts";

export const TOPICS: TopicModule[] = [
  BEHAVIOUR as unknown as TopicModule, EATING as unknown as TopicModule, WEANING as unknown as TopicModule, SLEEP as unknown as TopicModule,
  TOILET as unknown as TopicModule, PLAY as unknown as TopicModule,
  HOMESAFETY as unknown as TopicModule, SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme titles that differ at this age (the shared title speaks of a baby).
const TITLES: Partial<Record<ThemeId, string>> = {
  safety: "Keeping your child safe",
};

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  normal: "What to expect between the first and third birthdays",
  feeding: "Fussy eating, who decides what, mealtimes and new foods",
  calming: "Bedtime routines, settling, night waking and night-time fears",
  daynight: "Light, noise and the bedroom",
  safesleep: "Moving to a bed, and sleeping safely",
  bonding: "Being apart, and new people",
  talking: "Talking together, books, songs and your home language",
  play: "Free play, pretend play, being active and outdoors",
  screens: "Screens under 2, from age 2, and your own screen use",
  safety: "Safety at home, around water and in the car, sun safety and first aid",
};

export const PAGE = buildPage(TOPICS).map((x) => ({
  ...x,
  theme: { ...x.theme, title: TITLES[x.theme.id] ?? x.theme.title, blurb: BLURBS[x.theme.id] ?? x.theme.blurb },
}));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
