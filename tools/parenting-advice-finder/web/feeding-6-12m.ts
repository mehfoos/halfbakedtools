// Feeding behaviour and mealtimes, 6–12 months: what public health and professional bodies advise parents.
// FIRST PASS, 6 Dec 2026, by Claude (Opus 5.5) under the owner's delegation of parenting review calls (5 Dec 2026).
// Not on any page, and not yet checked by a separate session. Every tick was matched by program to the owner's copy;
// the exact words are in the project file parenting/6-12m/feeding-6-12m-first-pass-quotes.md.
// Scope (DECISIONS.md, 6 Dec 2026): how a parent feeds (hunger and fullness signs, no pressure, self-feeding, eating
// together, staying with the baby, cups). Not restated: when to start solid foods, what to offer, how much, textures,
// allergens, readiness signs; these are signposted to each body's own page.
// Age rule (DECISIONS.md, 6 Dec 2026): advice counts if its band covers all of 6–12 months, starts inside the band and
// runs to 12 months or later, or lies wholly inside it. Pages written for starting solid foods count, as at this age.
// Not counted: the Danish Health Authority's "4 to 8 months" food chapter (it starts before 6 months and ends inside
// the band), except its choking box, whose advice runs to 3 years; Health New Zealand's "6 weeks to 6 months" pages.
// Independence: several sentences on HSE's "How to start" page are word for word the NHS page's. HSE is not counted
// on those sentences (spoon and open mouth, finger foods at each meal, baby-led weaning or a combination).
// Not read for this band: Brazil's handbook (over the download limit), the Spanish Paediatric Association (its
// feeding page is still to be saved), Taiwan (its 6 months to 1 year record is about teeth), Singapore, Japan,
// Germany and the Netherlands (no owner's copy on solid foods).
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "SST" | "SPF" | "1177" | "HNZ" | "UY" | "UNICEF";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-first-solid-foods"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-weaning-start", "hse-weaning-stages", "hse-weaning-baby-led", "hse-weaning-gagging"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-responsive-feeding", "aap-starting-solids"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-feeding-first-year"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-introducing-solids", "rcn-learning-to-feed-themselves"] },
  { code: "SST", name: "Danish Health Authority (Sundhedsstyrelsen)", country: "Denmark", refs: ["sst-sunde-boern-2019"] },
  { code: "SPF", name: "Santé publique France", country: "France", refs: ["spf-alimentation-6-12m"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-barnets-mat"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "UY", name: "Uruguay Crece Contigo and the Ministry of Public Health", country: "Uruguay", refs: ["ucc-hola-bebe"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-feeding-6-12m"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["SST", "SPF", "1177", "UY"];

export type Section = "cues" | "learning" | "meals" | "cups" | "safety";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence: one point per line.
export const POINTS: Point[] = [
  {"id": "R1", "section": "cues", "text": "Follow your baby's signs of hunger and fullness, and stop when they show they've had enough, for example by turning their head away or closing their mouth.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-stages"], "AAP": ["aap-responsive-feeding", "aap-starting-solids"], "CPS": ["cps-feeding-first-year"], "RCN": ["rcn-introducing-solids"], "SPF": ["spf-alimentation-6-12m"], "HNZ": ["healthnz-he7012"], "UNICEF": ["unicef-feeding-6-12m"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months; 6 to 12 months", "AAP": "no age given; when starting solid foods", "CPS": "from about 6 months", "RCN": "4 to 12 months", "SPF": "6 months to 1 year", "HNZ": "6 to 12 months", "UNICEF": "6 to 12 months"}, "note": "Health New Zealand: your role is to decide what food to offer; your baby decides how much to eat. NHS: if you use a spoon, wait for your baby to open their mouth before you offer the food."},
  {"id": "R2", "section": "cues", "text": "Don't force, pressure or rush your baby to eat.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-stages"], "AAP": ["aap-starting-solids"], "CPS": ["cps-feeding-first-year"], "SPF": ["spf-alimentation-6-12m"], "HNZ": ["healthnz-he7012"], "UY": ["ucc-hola-bebe"], "UNICEF": ["unicef-feeding-6-12m"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months; at about 6 months", "AAP": "when starting solid foods", "CPS": "from about 6 months", "SPF": "6 months to 1 year", "HNZ": "6 to 12 months", "UY": "8 to 12 months", "UNICEF": "6 to 12 months"}, "detail": {"NHS": "If they're not interested, wait until next time.", "CPS": "Never trick or coax your baby to eat more by playing games or offering sweet foods.", "HNZ": "Stop when your baby shows they are full, even if they have eaten less than usual or less than you would like. Getting upset about them refusing food makes it worse.", "UY": "For 8 to 12 months: don't hurry your baby to eat with threats."}},
  {"id": "R4", "section": "cues", "text": "How much your baby eats can vary a lot from day to day.", "says": {"NHS": ["nhs-first-solid-foods"], "RCN": ["rcn-introducing-solids"], "SST": ["sst-sunde-boern-2019"]}, "range": {"NHS": "from around 6 months", "RCN": "4 to 12 months", "SST": "9 to 12 months"}, "detail": {"NHS": "There will be days when they eat more, some when they eat less, and days when they reject everything. This is perfectly normal."}, "note": "NHS: at the beginning, how much your baby eats is less important than getting used to the idea of eating."},
  {"id": "R5", "section": "cues", "text": "If your baby refuses a food, offer it again another time. Some babies need to try a food many times before they accept it.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-stages"], "CPS": ["cps-feeding-first-year"], "SST": ["sst-sunde-boern-2019"], "UNICEF": ["unicef-feeding-6-12m"]}, "range": {"NHS": "from around 6 months", "HSE": "at about 6 months", "CPS": "from about 6 months", "SST": "9 to 12 months", "UNICEF": "6 to 12 months"}, "detail": {"NHS": "It may take 10 tries or more for your baby to get used to new foods, flavours and textures.", "HSE": "Offer a familiar food instead and wait 5 to 7 days before offering the refused food again. A food may need to be offered up to 15 times.", "SST": "For 9 to 12 months: accept that there are things your baby doesn't like, but keep offering them now and then to see if their taste changes.", "UNICEF": "Try again a few days later."}, "note": "HSE: your baby may spit food out at first; this doesn't mean they don't like it."},
  {"id": "R8", "section": "cues", "text": "Offer food because your baby is hungry, not as a reward or to stop them crying.", "says": {"HNZ": ["healthnz-he7012"], "UY": ["ucc-hola-bebe"]}, "range": {"HNZ": "6 to 12 months", "UY": "8 to 12 months"}, "detail": {"HNZ": "Only offer food because a child is hungry, not for other reasons such as entertainment, reward or to control behaviour.", "UY": "For 8 to 12 months: don't give food in response to every cry, offer rewards for eating, or use food as a reward."}},
  {"id": "E1", "section": "learning", "text": "Let your baby touch and hold their food, and feed themselves with their fingers when they show an interest.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-stages"], "AAP": ["aap-starting-solids"], "RCN": ["rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"], "1177": ["se-1177-barnets-mat"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months; 6 to 9 months", "AAP": "when starting solid foods", "RCN": "4 to 18 months", "SST": "9 to 12 months", "SPF": "6 months to 1 year", "1177": "up to 1 year", "HNZ": "6 to 12 months"}},
  {"id": "E2", "section": "learning", "text": "Let your baby hold a spoon and try to use it, even while you feed them with another.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start"], "RCN": ["rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months", "RCN": "4 to 18 months", "SST": "9 to 12 months", "SPF": "6 months to 1 year"}, "note": "Raising Children Network: most babies can't use a spoon or fork well until about 18 months, but it is good to let them practise much earlier."},
  {"id": "E3", "section": "learning", "text": "Eating is messy at first. That is part of learning.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start"], "AAP": ["aap-starting-solids"], "RCN": ["rcn-learning-to-feed-themselves"], "1177": ["se-1177-barnets-mat"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months", "AAP": "when starting solid foods", "RCN": "4 to 18 months", "1177": "up to 1 year"}, "note": "Raising Children Network: if your baby drops or throws food, reacting can turn it into a game; you can calmly pick it up, or leave it until the end of the meal. 1177: try not to wipe around your baby's mouth too often, as licking is also something they practise."},
  {"id": "E4", "section": "learning", "text": "You can use finger foods, a spoon, or a mix of both.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-baby-led"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months"}, "note": "NHS: there's no more risk of choking when a baby feeds themselves than when they're fed with a spoon. HSE: if a food contains allergens such as peanuts or eggs, feed it with a spoon, to avoid it getting on their skin."},
  {"id": "M1", "section": "meals", "text": "Eat together as a family when you can. Babies learn by watching and copying you.", "says": {"NHS": ["nhs-first-solid-foods"], "AAP": ["aap-starting-solids"], "RCN": ["rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"], "1177": ["se-1177-barnets-mat"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "from around 6 months", "AAP": "when starting solid foods", "RCN": "4 to 18 months", "SST": "9 to 12 months", "SPF": "6 months to 1 year", "1177": "up to 1 year", "HNZ": "6 to 12 months"}},
  {"id": "M2", "section": "meals", "text": "Keep mealtimes free of distractions: turn off the TV and put phones and tablets away.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start"], "SPF": ["spf-alimentation-6-12m"], "UY": ["ucc-hola-bebe"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months", "SPF": "6 months to 1 year", "UY": "8 to 12 months"}, "note": "Santé publique France: without screens or toys at the table, a baby can better notice their own hunger and enjoy eating."},
  {"id": "M3", "section": "meals", "text": "Pick a time when you are both relaxed and not rushed, and allow plenty of time.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start"], "CPS": ["cps-feeding-first-year"], "RCN": ["rcn-introducing-solids"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months", "CPS": "from about 6 months", "RCN": "4 to 12 months"}, "note": "On whether to give milk or food first, see each body's own page: NHS suggests food before the usual milk feed, but not when your baby is very hungry; Raising Children Network and the American Academy of Pediatrics suggest milk first at the start, and Raising Children Network food first from around 9 months."},
  {"id": "M4", "section": "meals", "text": "Encourage your baby and praise them at mealtimes.", "says": {"NHS": ["nhs-first-solid-foods"], "SPF": ["spf-alimentation-6-12m"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "from around 6 months", "SPF": "6 months to 1 year", "HNZ": "6 to 12 months"}},
  {"id": "M5", "section": "meals", "text": "Mealtimes are a good time to talk with your baby and enjoy being together.", "says": {"AAP": ["aap-starting-solids"], "SPF": ["spf-alimentation-6-12m"], "UY": ["ucc-hola-bebe"]}, "range": {"AAP": "when starting solid foods", "SPF": "6 months to 1 year", "UY": "from around 6 months; 8 to 12 months"}, "detail": {"AAP": "When starting solid foods: talk to your baby through the process ('Mmm, see how good this is?').", "SPF": "Mealtimes are a time of exchange and connection with your baby. When they enjoy a new taste, encourage them and talk about what they are eating: its colour, smell and texture.", "UY": "Mealtimes are a chance for stimulation, communication and enjoyment with your baby."}},
  {"id": "M6", "section": "meals", "text": "Regular mealtimes, at about the same times each day, help your baby.", "says": {"1177": ["se-1177-barnets-mat"], "HNZ": ["healthnz-he7012"], "UY": ["ucc-hola-bebe"]}, "range": {"1177": "up to 1 year", "HNZ": "6 to 12 months", "UY": "8 to 12 months"}, "detail": {"1177": "Regular meals at fixed times make it easier for a baby to get enough energy and food, and recognising the routine gives them a sense of security.", "HNZ": "A mealtime routine gives your baby regular chances to eat.", "UY": "For 8 to 12 months: meals should preferably be at the same times."}},
  {"id": "C1", "section": "cups", "text": "From about 6 months, start offering drinks in a cup, for example sips of water with meals.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-stages"], "AAP": ["aap-starting-solids"], "CPS": ["cps-feeding-first-year"], "RCN": ["rcn-introducing-solids", "rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"]}, "range": {"NHS": "from around 6 months", "HSE": "6 to 9 months; 9 to 12 months", "AAP": "when starting solid foods", "CPS": "from about 6 months", "RCN": "4 to 12 months; 4 to 18 months", "SST": "9 to 12 months", "SPF": "6 months to 1 year"}, "note": "NHS: an open cup or a free-flow cup without a valve helps your baby learn to sip and is better for their teeth."},
  {"id": "S1", "section": "safety", "safety": true, "alsoIn": ["safety"], "text": "Always stay with your baby while they eat, in case they choke.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-baby-led", "hse-weaning-gagging"], "RCN": ["rcn-introducing-solids", "rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"], "HNZ": ["healthnz-he7012"]}, "range": {"NHS": "from around 6 months", "HSE": "from around 6 months; no age given", "RCN": "4 to 12 months; 4 to 18 months", "SST": "under 3 years", "SPF": "6 months to 1 year", "HNZ": "6 to 12 months"}},
  {"id": "S2", "section": "safety", "safety": true, "alsoIn": ["safety"], "text": "Your baby should sit upright to eat, for example in a high chair, and not while moving around or playing.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-gagging"], "AAP": ["aap-starting-solids"], "RCN": ["rcn-introducing-solids", "rcn-learning-to-feed-themselves"], "SPF": ["spf-alimentation-6-12m"], "1177": ["se-1177-barnets-mat"], "HNZ": ["healthnz-he7012"], "UY": ["ucc-hola-bebe"]}, "range": {"NHS": "from around 6 months", "HSE": "no age given; from around 6 months", "AAP": "when starting solid foods", "RCN": "4 to 12 months; 4 to 18 months", "SPF": "6 months to 1 year", "1177": "up to 1 year", "HNZ": "6 to 12 months", "UY": "8 to 12 months"}, "detail": {"NHS": "Always use a securely fitted safety harness in a high chair, and never leave babies alone on raised surfaces."}, "note": "Danish Health Authority, for 6 to 8 months: put your baby in a high chair only once they can sit steadily with a straight back for as long as a meal lasts."},
  {"id": "S3", "section": "safety", "safety": true, "alsoIn": ["safety"], "text": "Gagging is normal while babies learn to eat, and is not the same as choking.", "says": {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-gagging"]}, "range": {"NHS": "from around 6 months", "HSE": "no age given"}, "note": "HSE: gagging usually makes a noise, while choking can be silent; your baby will gag less over time as they get used to new textures. What to do if your baby chokes is on each body's own page."},
];

// Sections are this topic's own groups. Each belongs to one theme of the age page (themes.ts).
export const SECTIONS: { id: Section; theme: "feeding"; title: string; intro?: string }[] = [
  { id: "cues", theme: "feeding", title: "Following your baby's lead" },
  { id: "learning", theme: "feeding", title: "Learning to eat" },
  { id: "meals", theme: "feeding", title: "Mealtimes" },
  { id: "cups", theme: "feeding", title: "Cups" },
  { id: "safety", theme: "feeding", title: "Safety when eating" },
];

// Signposts: each body's own pages on starting solid foods (when to start, what to offer, choking), not restated here.
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [
  { section: "safety", kind: "feeding", says: {"NHS": ["nhs-first-solid-foods"], "HSE": ["hse-weaning-start", "hse-weaning-stages", "hse-weaning-baby-led", "hse-weaning-gagging"], "AAP": ["aap-responsive-feeding", "aap-starting-solids"], "CPS": ["cps-feeding-first-year"], "RCN": ["rcn-introducing-solids", "rcn-learning-to-feed-themselves"], "SST": ["sst-sunde-boern-2019"], "SPF": ["spf-alimentation-6-12m"], "1177": ["se-1177-barnets-mat"], "HNZ": ["healthnz-he7012"], "UY": ["ucc-hola-bebe"], "UNICEF": ["unicef-feeding-6-12m"]} },
];

/** This topic, for the age page (themes.ts, age-6-12m.ts). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "feeding", title: "Feeding and mealtimes", sections: SECTIONS, points: POINTS, bodies: BODIES, translated: TRANSLATED,
  BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site. The dates of the
// new references still have to be read from their copies when they go into references.json.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aap-responsive-feeding", body: "AAP", flag: "no date shown" },
  { ref: "ucc-hola-bebe", body: "UY", flag: "no date shown; the PDF was made in October 2019" },
  { ref: "unicef-feeding-6-12m", body: "UNICEF", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed 5 and
// 6 Dec 2026; ledger: project file parenting/6-12m/owner-copies-6-12m.tsv). They move into references.json with the
// band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [
  { id: "rcn-introducing-solids", file: "rcn_introducing-solids.html" },
  { id: "rcn-learning-to-feed-themselves", file: "rcn_learning-to-feed-themselves.html" },
  { id: "spf-alimentation-6-12m", file: "spf_alimentation-6-mois-1-an.html" },
  { id: "unicef-feeding-6-12m", file: "unicef_feeding-your-baby-6-12-months.html" },
  { id: "se-1177-barnets-mat", file: "1177_barnets-mat-upp-till-ett-ar.html" },
  { id: "nhs-first-solid-foods", file: "nhs_babys-first-solid-foods.html" },
  { id: "hse-weaning-start", file: "hse_weaning-how-to-start.html" },
  { id: "hse-weaning-stages", file: "hse_weaning-stages.html" },
  { id: "hse-weaning-baby-led", file: "hse_weaning-baby-led.html" },
  { id: "hse-weaning-gagging", file: "hse_weaning-gagging.html" },
  { id: "aap-responsive-feeding", file: "aap_responsive-feeding.html" },
  { id: "aap-starting-solids", file: "aap_starting-solid-foods.html" },
  { id: "cps-feeding-first-year", file: "cps_feeding-your-baby-first-year.html" },
];
