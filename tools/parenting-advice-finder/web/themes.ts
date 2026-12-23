// The age page: themes that cut across topics, so a parent can find advice without knowing which topic it sits in.
// Each topic module groups its points into sections; each section belongs to one theme, and a point can also be shown
// in other themes (alsoIn). Pure, so the page and the tests share one model. A typed module is enough at this size;
// see DECISIONS.md (5 Dec 2026) for why there is no database.

export type ThemeId =
  | "normal" | "behaviour" | "friends" | "feeding" | "calming" | "daynight" | "safesleep" | "toilet" | "teeth" | "puberty" | "substances" | "bonding" | "preschool" | "talking"
  | "play" | "moving" | "screens" | "safety" | "yourself" | "help";

export const THEMES: { id: ThemeId; title: string; blurb: string }[] = [
  { id: "normal", title: "What's normal", blurb: "What to expect at this age" },
  // Shown first with What's normal, as "Overview", apart from the everyday advice (owner, 7 Dec 2026).
  { id: "help", title: "When to get help", blurb: "When to see a professional, with links to bodies' own pages" },
  // Added with the 1–3 years page (7 Dec 2026); no earlier page has points in them.
  { id: "behaviour", title: "Behaviour and limits", blurb: "Tantrums, biting and hitting, limits, and helping with big feelings" },
  // Added with the 5–12 years page (13 Dec 2026); no earlier page has points in it.
  { id: "friends", title: "Friends and bullying", blurb: "Making friends, falling out, and what to do about bullying" },
  { id: "feeding", title: "Feeding", blurb: "Hunger signs, how often, bottle feeds, closeness and wind" },
  { id: "calming", title: "Calming and settling", blurb: "Ways to soothe and settle your baby" },
  { id: "daynight", title: "Day and night", blurb: "Light, noise and learning night from day" },
  { id: "safesleep", title: "Safe sleep", blurb: "How and where your baby sleeps safely" },
  { id: "toilet", title: "Toilet training", blurb: "When to start, getting ready, day to day, nights and setbacks" },
  // Added with the 3–5 years teeth topic (12 Dec 2026, round 3); no earlier page has points in it.
  { id: "teeth", title: "Teeth", blurb: "Brushing, toothpaste, food and drinks, and the dentist" },
  // Added with the 5–12 years puberty topic (18 Dec 2026); no other page has points in it.
  { id: "puberty", title: "Puberty and growing up", blurb: "Body changes, periods, hygiene, feelings, and talking with your child" },
  // Added with the 13–17 years page (19 Dec 2026); no other page has points in it.
  { id: "substances", title: "Alcohol, smoking, vaping and drugs", blurb: "Talking about them, family rules, parties, and what to do if you're worried" },
  { id: "bonding", title: "Closeness and bonding", blurb: "Cuddles, responding to your baby, and building a bond" },
  // Added with the 3–5 years page (10 Dec 2026); no earlier page has points in it.
  { id: "preschool", title: "Starting preschool or school", blurb: "Getting ready, saying goodbye and settling in" },
  { id: "talking", title: "Talking, singing and reading", blurb: "Your voice, faces, songs and books" },
  { id: "play", title: "Play and toys", blurb: "Simple play, safe toys and getting outdoors" },
  { id: "moving", title: "Tummy time and moving", blurb: "Tummy time, floor play and time in seats" },
  { id: "screens", title: "Screens", blurb: "Screens for babies, and your own phone" },
  { id: "safety", title: "Keeping your baby safe", blurb: "Never shaking, getting help if you might lose control, safe toys and handling, sun safety and first aid" },
  { id: "yourself", title: "Looking after yourself", blurb: "Rest, help from others, and how you are feeling" },
];
/** The themes shown first on every age page, under "Overview"; the rest are under "Everyday advice". */
export const START_HERE: ThemeId[] = ["normal", "help"];

export interface TopicPoint { id: string; section: string; alsoIn?: ThemeId[] }
export interface Topic<P extends TopicPoint = TopicPoint> {
  id: string;
  title: string;
  sections: { id: string; theme: ThemeId; title: string; intro?: string }[];
  points: P[];
}

export interface Shown<P> { point: P; anchor: string; primary: boolean }
export interface Group<P> { topic: string; section: string; title: string; intro?: string; items: Shown<P>[] }

/** For each theme, its groups of points in order: a section's own points, then points from other sections of the
 *  same topic that are also filed under this theme (after all the theme's own sections). A point's first (primary) appearance is anchored by its id; a
 *  repeat elsewhere gets "<id>-<theme>". Themes with no points are left out. */
export function buildPage<P extends TopicPoint>(topics: Topic<P>[]): { theme: (typeof THEMES)[number]; groups: Group<P>[] }[] {
  return THEMES.map((theme) => {
    const groups: Group<P>[] = [];
    // Sections filed under this theme first, then points from other sections that are also filed here.
    for (const own of [true, false]) {
      for (const t of topics) {
        const pre = topics.length > 1 ? `${t.id}-` : "";
        for (const s of t.sections) {
          if ((s.theme === theme.id) !== own) continue;
          const pts = t.points.filter((p) => p.section === s.id && (own || p.alsoIn?.includes(theme.id)));
          const items = pts.map((p) => ({ point: p, anchor: own ? pre + p.id : `${pre}${p.id}-${theme.id}`, primary: own }));
          if (items.length) groups.push({ topic: t.title, section: s.id, title: s.title, intro: s.intro, items });
        }
      }
    }
    return { theme, groups };
  }).filter((x) => x.groups.length > 0);
}
