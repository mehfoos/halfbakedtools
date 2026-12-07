// Stopping breastfeeding, 1–3 years: what public health and professional bodies say about when and how to stop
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
// years) and WHO's guideline (6 to 23 months). The safeguard for wide bands applies (DECISIONS.md, 6 Dec 2026), checked by the test.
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
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-weaning", "rcn-weaning-older"] },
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
  {"id": "W1", "section": "when", "text": "There is no set age to stop breastfeeding: you can carry on for as long as you and your child want.", "says": {"NHS": ["nhs-how-to-stop", "nhs-bf-questions"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "AEP": ["aep-destete"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"], "HPB": ["hpb-breastfeeding"]}, "range": {"RCN": "3 months to 2 years"}},
  {"id": "W2", "section": "when", "text": "Breastfeeding alongside other foods is recommended until at least the first birthday, and many bodies say to 2 years or beyond.", "says": {"NHS": ["nhs-bf-questions"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning"], "SST": ["sst-sunde-boern-2019"], "HNZ": ["healthnz-he7012"], "HPB": ["hpb-breastfeeding"], "TWN": ["hpa-child-health-handbook-2026"], "BR": ["br-caderneta-crianca-7ed"], "WHO": ["who-complementary-feeding-2023"]}, "detail": {"NHS": "Into the second year or beyond is ideal.", "AAP": "Up to 2 years or beyond, as long as you both want.", "WHO": "Up to 2 years or beyond.", "HNZ": "Until 2 years or beyond, if you can.", "BR": "Until 2 years or more.", "TWN": "To 2 years or beyond.", "HPB": "Can go on to 2 years and beyond.", "RCN": "Until at least 12 months.", "SST": "Partly breastfeeding until 12 months or longer.", "CPS": "As long as it is comfortable for you both, even well into the toddler years."}, "range": {"RCN": "3 months to 2 years", "WHO": "6 to 23 months"}},
  {"id": "W3", "section": "when", "text": "Some children stop breastfeeding on their own, in their own time.", "says": {"AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "detail": {"AAP": "The simplest, most natural time to stop is when your child starts it.", "CPS": "Children weaned this way usually stop completely between 2 and 4 years.", "AEP": "When the child chooses the time, it is usually quick and without many difficulties."}, "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "W4", "section": "when", "text": "Going back to work doesn't mean you have to stop breastfeeding.", "says": {"NHS": ["nhs-how-to-stop"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"]}},
  {"id": "G1", "section": "how", "text": "If you decide to stop, do it gradually, over weeks or months, rather than suddenly.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"], "AEP": ["aep-destete"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}, "range": {"AEP": "for children breastfed past 2 years"}},
  {"id": "G2", "section": "how", "text": "Drop one feed at a time, and wait a few days before dropping the next.", "says": {"NHS": ["nhs-how-to-stop"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}, "detail": {"NHS": "Drop the next once you are both used to one less feed.", "CPS": "Replace the next when one replaced feed is going well.", "RCN": "Wait a few days or a week.", "AAP": "Drop a feed every two or three days, or even once a week.", "1177": "Wait a few days.", "SPF": "Replace one more feed every three days."}},
  {"id": "G3", "section": "how", "text": "Stopping suddenly can leave your breasts overfull and uncomfortable; stopping gradually gives them time to adjust.", "says": {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G4b", "section": "how", "text": "From the first birthday, a child who stops breastfeeding doesn't need formula in its place.", "says": {"NHS": ["nhs-how-to-stop"], "RCN": ["rcn-weaning", "rcn-weaning-older"]}, "detail": {"NHS": "If they are having a variety of foods and drinks."}},
  {"id": "G13", "section": "how", "text": "You don't have to stop completely: you can keep some breastfeeds and drop others.", "says": {"AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "SPF": ["spf-sevrage"]}, "detail": {"SPF": "For example, keep only the morning and evening feeds.", "AAP": "For example, keep the early morning and bedtime feeds at first."}},
  {"id": "G14", "section": "how", "text": "Bedtime, night and early-morning feeds are often the last to go.", "says": {"AAP": ["aap-weaning"], "RCN": ["rcn-weaning-older"], "SPF": ["spf-sevrage"], "1177": ["se-1177-sluta-amma"]}, "range": {"RCN": "2 to 4 years"}},
  {"id": "G12", "section": "how", "text": "If stopping is hard for you or your child, you can wait a while before going on.", "says": {"HSE": ["hse-stopping-bf"], "1177": ["se-1177-sluta-amma"]}},
  {"id": "G16", "section": "how", "text": "Shorten feeds before you drop them.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "G5", "section": "child", "text": "Give your child extra cuddles and closeness while you stop.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"], "AEP": ["aep-destete"]}, "alsoIn": ["bonding"], "range": {"AEP": "for children breastfed past 2 years"}},
  {"id": "G6", "section": "child", "text": "Offer other things in place of a feed, such as a snack, an activity or an outing.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "G7", "section": "child", "text": "Change the routines, places and cues that go with breastfeeding, such as your usual feeding chair.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning-older"]}, "range": {"RCN": "2 to 4 years"}},
  {"id": "G8", "section": "child", "text": "Someone else, such as a partner, can give a feed or settle your child.", "says": {"HSE": ["hse-stopping-bf"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning-older"], "SPF": ["spf-sevrage"]}, "range": {"RCN": "2 to 4 years"}},
  {"id": "G9", "section": "child", "text": "Stop offering breastfeeds, but at first don't refuse one if your child asks.", "says": {"HSE": ["hse-stopping-bf"], "AAP": ["aap-weaning"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "note": "Sweden's 1177 says that once you have chosen to stop, it is good to stick to it, because it is hard for a child to understand if they may breastfeed sometimes and not at other times.", "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "G10", "section": "child", "text": "Talk with your child about what will change, in words they understand (agreed for 2-year-olds).", "says": {"HSE": ["hse-stopping-bf"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "G11", "section": "child", "text": "If you can, avoid stopping at a time of other big changes, such as starting childcare or moving house (agreed for 2-year-olds).", "says": {"RCN": ["rcn-weaning-older"], "1177": ["se-1177-sluta-amma"]}, "range": {"RCN": "2 to 4 years"}},
  {"id": "G17", "section": "child", "text": "Agree with your child when feeds will happen, or set a few simple limits (agreed for 2-year-olds).", "says": {"AAP": ["aap-weaning"], "RCN": ["rcn-weaning-older"], "AEP": ["aep-destete"]}, "range": {"RCN": "2 to 4 years", "AEP": "for children breastfed past 2 years"}},
  {"id": "G15", "section": "feelings", "text": "It's common to feel sad when breastfeeding ends, even if you wanted to stop.", "says": {"HSE": ["hse-stopping-bf"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"]}},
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
  { section: "help", kind: "weaning", says: {"NHS": ["nhs-how-to-stop"], "HSE": ["hse-stopping-bf"], "CPS": ["cps-weaning"], "RCN": ["rcn-weaning", "rcn-weaning-older"], "1177": ["se-1177-sluta-amma"]} },
];

/** This topic, for the age page (themes.ts, age-1-3y.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "weaning", title: "Stopping breastfeeding", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Age check (see the header). SPANS: for each point and counted body, the ages in months [from, to) of the pages or
// sections that make the claim; null = no age given. Checked by the test.
export const BAND_MONTHS: [number, number] = [12, 36];
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "W1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "AEP": [null], "SPF": [null], "1177": [null], "HPB": [null]},
  "W2": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24]], "SST": [null], "HNZ": [null], "HPB": [null], "TWN": [null], "BR": [null], "WHO": [[6, 24]]},
  "W3": {"AAP": [null], "CPS": [null], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "W4": {"NHS": [null], "AAP": [null], "CPS": [null]},
  "G1": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24], [24, 48]], "AEP": [[24, 216]], "SPF": [null], "1177": [null]},
  "G2": {"NHS": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24], [24, 48]], "SPF": [null], "1177": [null]},
  "G3": {"NHS": [null], "HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24], [24, 48]], "1177": [null]},
  "G4b": {"NHS": [[12, 216]], "RCN": [[12, 24], [24, 48]]},
  "G13": {"AAP": [null], "CPS": [null], "SPF": [null]},
  "G14": {"AAP": [[12, 216]], "RCN": [[24, 48]], "SPF": [null], "1177": [null]},
  "G12": {"HSE": [null], "1177": [null]},
  "G16": {"HSE": [[12, 216]], "AAP": [null], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "G5": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[3, 24], [24, 48]], "AEP": [[24, 216]]},
  "G6": {"HSE": [[12, 216]], "AAP": [[12, 216]], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "G7": {"HSE": [[12, 216]], "AAP": [null], "CPS": [null], "RCN": [[24, 48]]},
  "G8": {"HSE": [[12, 216]], "CPS": [null], "RCN": [[24, 48]], "SPF": [null]},
  "G9": {"HSE": [[12, 216]], "AAP": [[12, 216]], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "G10": {"HSE": [[12, 216]], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "G11": {"RCN": [[24, 48]], "1177": [null]},
  "G17": {"AAP": [null], "RCN": [[24, 48]], "AEP": [[24, 216]]},
  "G15": {"HSE": [null], "CPS": [null], "RCN": [[3, 24], [24, 48]]},
  "H1": {"NHS": [null], "HSE": [null], "SPF": [null], "1177": [null]},
};
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [];
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {};
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {"G10": {"from": 24, "to": 36, "words": "2-year-olds"}, "G11": {"from": 24, "to": 36, "words": "2-year-olds"}, "G17": {"from": 24, "to": 36, "words": "2-year-olds"}};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-destete", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet: none (added with this topic).
export const NEW_REFERENCES: { id: string; file: string }[] = [];
