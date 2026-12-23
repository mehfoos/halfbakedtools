// The 3–5 years page (third to fifth birthday): its topics, in the order they appear within each theme. The order
// references are first cited (IEEE numbering) is worked out across all age pages in ages.ts.
// The topic modules are generated from evidence files in the project files (parenting/3-5y/scripts/); each applies
// the safeguard for wide age bands (owner's decision, 6 Dec 2026; see DECISIONS.md).
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as BEHAVIOUR } from "./behaviour-3-5y.ts";
import { TOPIC as EATING } from "./eating-3-5y.ts";
import { TOPIC as SLEEP } from "./sleep-3-5y.ts";
import { TOPIC as PRESCHOOL } from "./preschool-3-5y.ts";
import { TOPIC as PLAY } from "./play-3-5y.ts";
import { TOPIC as TOILET } from "./toilet-3-5y.ts";
import { TOPIC as TEETH } from "./teeth-3-5y.ts";
import { TOPIC as SAFETY } from "./safety-3-5y.ts";
import { TOPIC as HOMESAFETY } from "./homesafety-3-5y.ts";
import { TOPIC as SUN } from "./sun-3-5y.ts";
import { TOPIC as FIRSTAID } from "./firstaid-3-5y.ts";

export const TOPICS: TopicModule[] = [
  BEHAVIOUR as unknown as TopicModule, EATING as unknown as TopicModule, SLEEP as unknown as TopicModule,
  PRESCHOOL as unknown as TopicModule, PLAY as unknown as TopicModule, TOILET as unknown as TopicModule,
  TEETH as unknown as TopicModule, SAFETY as unknown as TopicModule,
  HOMESAFETY as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme titles that differ at this age (the shared title speaks of a baby).
const TITLES: Partial<Record<ThemeId, string>> = {
  safety: "Keeping your child safe",
};

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  normal: "What to expect between the third and fifth birthdays",
  behaviour: "Tantrums, hitting and sharing, limits, and helping with feelings",
  feeding: "Fussy eating, who decides what, mealtimes and new foods",
  calming: "Bedtime routines, resisting bed, nightmares, and fears and worries",
  daynight: "Daytime naps, the bedroom and screens before bed",
  talking: "Talking together, reading, stories and songs",
  play: "Free play, pretend play, playing with others and being active",
  screens: "How much screen time, what to watch, and your own screen use",
  toilet: "Finishing toilet training, accidents, wet nights and bedwetting",
  teeth: "Brushing, toothpaste, food and drinks, thumb-sucking and dummies, and the dentist",
  safety: "Playgrounds, bikes and roads, safety at home, around water and in the car, sun safety and first aid",
};

export const PAGE = buildPage(TOPICS).map((x) => ({
  ...x,
  theme: { ...x.theme, title: TITLES[x.theme.id] ?? x.theme.title, blurb: BLURBS[x.theme.id] ?? x.theme.blurb },
}));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
