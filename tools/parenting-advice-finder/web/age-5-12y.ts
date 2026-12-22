// The 5–12 years page (fifth to 13th birthday): its topics, in the order they appear within each theme. The order
// references are first cited (IEEE numbering) is worked out across all age pages in ages.ts.
// The topic modules are generated from evidence files in the project files (parenting/5-12y/scripts/); each applies
// the safeguard for wide age bands (owner's decision, 6 Dec 2026; see DECISIONS.md).
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as BEHAVIOUR } from "./behaviour-5-12y.ts";
import { TOPIC as EATING } from "./eating-5-12y.ts";
import { TOPIC as FRIENDS } from "./friends-5-12y.ts";
import { TOPIC as SCHOOL } from "./school-5-12y.ts";
import { TOPIC as SLEEP } from "./sleep-5-12y.ts";
import { TOPIC as SCREENS } from "./screens-5-12y.ts";
import { TOPIC as ACTIVE } from "./active-5-12y.ts";
import { TOPIC as TEETH } from "./teeth-5-12y.ts";
import { TOPIC as SAFETY } from "./safety-5-12y.ts";
import { TOPIC as PUBERTY } from "./puberty-5-12y.ts";
import { TOPIC as SUN } from "./sun-5-12y.ts";
import { TOPIC as FIRSTAID } from "./firstaid-5-12y.ts";

export const TOPICS: TopicModule[] = [
  BEHAVIOUR as unknown as TopicModule, EATING as unknown as TopicModule, FRIENDS as unknown as TopicModule, SCHOOL as unknown as TopicModule,
  SLEEP as unknown as TopicModule, SCREENS as unknown as TopicModule, ACTIVE as unknown as TopicModule,
  TEETH as unknown as TopicModule, SAFETY as unknown as TopicModule, PUBERTY as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme titles that differ at this age (the shared title speaks of a baby or a preschooler).
const TITLES: Partial<Record<ThemeId, string>> = {
  feeding: "Eating and mealtimes",
  preschool: "School",
  moving: "Being active",
  screens: "Screens and online safety",
  calming: "Bedtime and sleep problems",
  daynight: "How much sleep, and the bedroom",
  safety: "Keeping your child safe",
};

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  normal: "What to expect between the fifth and 13th birthdays",
  behaviour: "Praise, rules and consequences, feelings, worries, confidence and independence",
  feeding: "Fussy eating, who decides what, family meals, new foods and lunch boxes",
  friends: "Making friends, falling out, and what to do about bullying",
  preschool: "Starting school, mornings, homework, reading, working with teachers, and not wanting to go",
  calming: "Bedtime routines, worries at night, nightmares, night terrors and sleepwalking",
  daynight: "How much sleep children need, the bedroom and screens at night",
  screens: "How much screen time, family rules, what to watch, phones and staying safe online",
  moving: "How much activity, sitting less, sport and free play",
  play: "Free play and time outdoors",
  teeth: "Losing baby teeth, brushing, toothpaste, food and drinks, the dentist and tooth injuries",
  safety: "Roads, bikes and scooters, water, staying home alone, the car, medicines and chemicals at home, sun safety and first aid",
};

export const PAGE = buildPage(TOPICS).map((x) => ({
  ...x,
  theme: { ...x.theme, title: TITLES[x.theme.id] ?? x.theme.title, blurb: BLURBS[x.theme.id] ?? x.theme.blurb },
}));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
