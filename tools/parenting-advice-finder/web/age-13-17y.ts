// The 13–17 years page (13th to 18th birthday): its topics, in the order they appear within each theme. The order
// references are first cited (IEEE numbering) is worked out across all age pages in ages.ts.
// The topic modules are generated from evidence files in the project files (parenting/13-18y/scripts/); each applies
// the safeguard for wide age bands (owner's decision, 6 Dec 2026; see DECISIONS.md).
import { buildPage, type ThemeId } from "./themes.ts";
import type { TopicModule } from "./points.ts";
import { TOPIC as BEHAVIOUR } from "./behaviour-13-17y.ts";
import { TOPIC as FRIENDS } from "./friends-13-17y.ts";
import { TOPIC as SCHOOL } from "./school-13-17y.ts";
import { TOPIC as SLEEP } from "./sleep-13-17y.ts";
import { TOPIC as SCREENS } from "./screens-13-17y.ts";
import { TOPIC as SUBSTANCES } from "./substances-13-17y.ts";
import { TOPIC as ACTIVE } from "./active-13-17y.ts";
import { TOPIC as EATING } from "./eating-13-17y.ts";
import { TOPIC as TEETH } from "./teeth-13-17y.ts";
import { TOPIC as SAFETY } from "./safety-13-17y.ts";
import { TOPIC as SUN } from "./sun-13-17y.ts";
import { TOPIC as FIRSTAID } from "./firstaid-13-17y.ts";

export const TOPICS: TopicModule[] = [
  BEHAVIOUR as unknown as TopicModule, FRIENDS as unknown as TopicModule, SCHOOL as unknown as TopicModule,
  SLEEP as unknown as TopicModule, SCREENS as unknown as TopicModule, SUBSTANCES as unknown as TopicModule,
  ACTIVE as unknown as TopicModule, EATING as unknown as TopicModule, TEETH as unknown as TopicModule,
  SAFETY as unknown as TopicModule,
  SUN as unknown as TopicModule, FIRSTAID as unknown as TopicModule,
];

// Theme titles that differ at this age (the shared title speaks of a baby or a preschooler).
const TITLES: Partial<Record<ThemeId, string>> = {
  behaviour: "Behaviour, feelings and family life",
  friends: "Friends, peer pressure and bullying",
  preschool: "School and exams",
  moving: "Being active",
  feeding: "Eating and body image",
  screens: "Screens and online safety",
  calming: "Winding down and sleep",
  daynight: "How much sleep, the bedroom and late nights",
  safety: "Keeping your teenager safe",
};

// Theme blurbs that differ at this age.
const BLURBS: Partial<Record<ThemeId, string>> = {
  normal: "What to expect between the 13th and 18th birthdays",
  behaviour: "Talking and listening, staying close, rules and consequences, arguments, privacy, independence and feelings",
  friends: "Friendships, peer pressure, and what to do about bullying, in person and online",
  preschool: "Staying involved, homework, exams and exam stress, motivation, school problems and what comes next",
  calming: "Winding down and worries at bedtime",
  daynight: "How much sleep teenagers need, regular times, screens in the bedroom, and busy schedules and curfews",
  screens: "How much screen time, family rules, phones at night, social media, gaming and staying safe online",
  substances: "Talking about them, family rules, parties, and what to do if you're worried",
  feeding: "Healthy eating habits, family meals, body image, talking about weight, and dieting",
  teeth: "Brushing and flossing, toothpaste, sugary drinks, the dentist, mouthguards and injuries",
  moving: "How much activity, strength, sitting less, staying active and sport",
  safety: "Going out, parties, risk-taking, bikes and e-scooters, learning to drive, sun safety and first aid",
  yourself: "Looking after yourself and getting support",
};

export const PAGE = buildPage(TOPICS).map((x) => ({
  ...x,
  theme: { ...x.theme, title: TITLES[x.theme.id] ?? x.theme.title, blurb: BLURBS[x.theme.id] ?? x.theme.blurb },
}));

/** Topic of a group, by its title. */
export const topicOf = (title: string) => TOPICS.find((t) => t.title === title)!;
