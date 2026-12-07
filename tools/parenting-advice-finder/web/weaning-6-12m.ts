// Stopping breastfeeding, 6–12 months: what public health and professional bodies say about when and how to stop
// breastfeeding (weaning off the breast). Night feeds on their own are in the sleep topic.
// 7 Dec 2026: FIRST PASS by Claude (Opus 5.5) on the owner's go-ahead ("Proceed with it, as it's an important topic").
// Not yet checked by a separate session. Every tick was matched by program to the owner's copy; the exact words are in
// the project file parenting/stopping-breastfeeding/quotes.md. This file is generated: change
// parenting/stopping-breastfeeding/scripts/ (project files), not this file.
// Scope: how long, stopping gradually, helping the child, feelings, getting help. Not restated (signposted to bodies'
// own pages): full or painful breasts, mastitis, medicines to stop milk, how much milk or which milk to give.
// Ages: the bodies' stopping pages give no age, except Raising Children Network (3 months to 2 years; 2 to 4 years),
// HSE's sections (under 6 months, 6 months to 1 year, toddlers and older children), the American Academy of Pediatrics'
// advice on skipping feeds (a child of 1 or older), the Spanish Paediatric Association's tips (breastfeeding past 2
// years) and WHO's guideline (6 to 23 months). The 6–12 months age rule (DECISIONS.md, 6 Dec 2026) applies.
// Not counted: HSE's "phase out 1 breastfeed every 2 to 3 days" (for babies under 6 months only).
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode = "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "SST" | "AEP" | "SPF" | "1177" | "HNZ" | "HPB" | "TWN" | "BR" | "WHO";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-how-to-stop", "nhs-bf-questions"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-stopping-bf"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-weaning"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-weaning"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-weaning"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-destete"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-sevrage"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-sluta-amma"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-breastfeeding"] },
  { code: "TWN", name: "Health Promotion Administration", country: "Taiwan", refs: ["hpa-child-health-handbook-2026"] },
  { code: "BR", name: "Ministry of Health (Ministério da Saúde)", country: "Brazil", refs: ["br-caderneta-crianca-7ed"] },
  { code: "WHO", name: "World Health Organization", country: "International", refs: ["who-complementary-feeding-2023"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "AEP", "SPF", "1177", "TWN", "BR"];

export type Section = "when" | "how" | "child" | "feelings" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence: one point per line.
export const POINTS: Point[] = [
  {"id": "W1", "section": "when", "text": "There is no set age to stop breastfeeding: you can carry on for as long as you and your child want.", "says": {"NHS": ["nhs-how-to-stop", "nhs-bf-questions"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "AEP": ["aep-destete"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"], "HPB": ["hpb-breastfeeding"]}},
  {"id": "W2", "section": "when", "text": "Breastfeeding alongside other foods is recommended until at least the first birthday, and many bodies say to 2 years or beyond.", "says": {"NHS": ["nhs-bf-questions"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "SST": ["sst-sunde-boern-2019"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-breastfeeding"], "TWN": ["hpa-child-health-handbook-2026"], "BR": ["br-caderneta-crianca-7ed"], "WHO": ["who-complementary-feeding-2023"]}, "detail": {"NHS": "Into the second year or beyond is ideal.", "AAP": "Up to 2 years or beyond, as long as you both want.", "WHO": "Up to 2 years or beyond.", "HNZ": "Until 2 years or beyond, if you can.", "BR": "Until 2 years or more.", "TWN": "To 2 years or beyond.", "HPB": "Can go on to 2 years and beyond.", "RCN": "Until at least 12 months.", "SST": "Partly breastfeeding until 12 months or longer.", "CPS": "As long as it is comfortable for you both, even well into the toddler years."}},
  {"id": "W3", "section": "when", "text": "Some children stop breastfeeding on their own, in their own time.", "says": {"AAP": ["aap-weaning"], "CPS": ["cps-weaning"]}, "detail": {"AAP": "The simplest, most natural time to stop is when your child starts it.", "CPS": "Children weaned this way usually stop completely between 2 and 4 years."}},
  {"id": "W4", "section": "when", "text": "Going back to work doesn't mean you have to stop breastfeeding.", "says": {"NHS": ["nhs-how-to-stop"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"]}},
  {"id": "G1", "section": "how", "text": "If you decide to stop, do it gradually, over weeks or months, rather than suddenly.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G2", "section": "how", "text": "Drop one feed at a time, and wait a few days before dropping the next.", "says": {"NHS": ["nhs-how-to-stop"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}, "detail": {"NHS": "Drop the next once you are both used to one less feed.", "CPS": "Replace the next when one replaced feed is going well.", "RCN": "Wait a few days or a week.", "AAP": "Drop a feed every two or three days, or even once a week.", "1177": "Wait a few days.", "SPF": "Replace one more feed every three days."}},
  {"id": "G3", "section": "how", "text": "Stopping suddenly can leave your breasts overfull and uncomfortable; stopping gradually gives them time to adjust.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G4", "section": "how", "text": "Before your baby's first birthday, replace the breastfeeds you drop with formula. Cows' milk is not suitable as their main drink before 1 year.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "RCN": ["rcn-weaning"]}, "detail": {"HSE": "Formula instead.", "RCN": "Cow's milk only as part of their solid food."}},
  {"id": "G13", "section": "how", "text": "You don't have to stop completely: you can keep some breastfeeds and drop others.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "SPF": ["spf-sevrage"]}, "detail": {"NHS": "Or combine breast milk and formula.", "HSE": "Or combine breast milk and formula.", "SPF": "For example, keep only the morning and evening feeds.", "AAP": "For example, keep the early morning and bedtime feeds at first."}},
  {"id": "G14", "section": "how", "text": "Bedtime, night and early-morning feeds are often the last to go.", "says": {"SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G12", "section": "how", "text": "If stopping is hard for you or your child, you can wait a while before going on.", "says": {"HSE": ["hse-stopping-bf"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G5", "section": "child", "text": "Give your child extra cuddles and closeness while you stop.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"]}, "alsoIn": ["bonding"]},
  {"id": "G7", "section": "child", "text": "Change the routines, places and cues that go with breastfeeding, such as your usual feeding chair.", "says": {"AAP": ["aap-weaning"], "CPS": ["cps-weaning"]}},
  {"id": "G8", "section": "child", "text": "Someone else, such as a partner, can give a feed or settle your child.", "says": {"CPS": ["cps-weaning"], "SPF": ["spf-sevrage"]}},
  {"id": "G15", "section": "feelings", "text": "It's common to feel sad when breastfeeding ends, even if you wanted to stop.", "says": {"HSE": ["hse-stopping-bf"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"]}},
  {"id": "H1", "section": "help", "text": "If stopping is hard, you can get help from your health visitor or child health nurse, or a breastfeeding specialist.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "when", theme: "feeding", title: "When to stop", intro: "Night feeds on their own are under Sleep." },
  { id: "how", theme: "feeding", title: "Stopping gradually" },
  { id: "child", theme: "feeding", title: "Helping your child" },
  { id: "feelings", theme: "yourself", title: "Your feelings" },
  { id: "help", theme: "help", title: "Getting help" },
];

// Signpost: each body's own stopping page, for breast fullness, mastitis and medicines, not restated here.
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  { section: "help", kind: "weaning", says: {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "1177": ["se-1177-sluta-amma"]} },
];

/** This topic, for the age page (themes.ts, age-6-12m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "weaning", title: "Stopping breastfeeding", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Age check (see the header). SPANS: for each point and counted body, the ages in months [from, to) of the pages or
// sections that make the claim; null = no age given. Checked by the test.
export const BAND_MONTHS: [number, number] = [6, 12];
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "W1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "AEP": [null], "SPF": [null], "1177": [null], "HPB": [null]},
  "W2": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "SST": [null], "HNZ": [null], "HPB": [null], "TWN": [null], "BR": [null], "WHO": [[6, 24]]},
  "W3": {"AAP": [null], "CPS": [null]},
  "W4": {"NHS": [null], "AAP": [null], "CPS": [null]},
  "G1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "SPF": [null], "1177": [null]},
  "G2": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "SPF": [null], "1177": [null]},
  "G3": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "1177": [null]},
  "G4": {"NHS": [[0, 12]], "HSE": [[6, 12]], "RCN": [[3, 12]]},
  "G13": {"NHS": [[0, 12]], "HSE": [null], "AAP": [null], "CPS": [null], "SPF": [null]},
  "G14": {"SPF": [null], "1177": [null]},
  "G12": {"HSE": [null], "1177": [null]},
  "G5": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]]},
  "G7": {"AAP": [null], "CPS": [null]},
  "G8": {"CPS": [null], "SPF": [null]},
  "G15": {"HSE": [null], "CPS": [null], "RCN": [[3, 24]]},
  "H1": {"NHS": [null], "HSE": [null], "SPF": [null], "1177": [null]},
};
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [];
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {};
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-destete", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet: none (added with this topic).
export const NEW_REFERENCES: { id: string; file: string }[] = [];
