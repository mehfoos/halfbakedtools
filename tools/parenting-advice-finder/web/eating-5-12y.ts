// Eating and mealtimes, 5–12 years (fifth to 13th birthday): what public health and professional bodies advise parents
// about fussy eating, who decides what, family meals, trying new foods and lunch boxes. Which foods to give is not
// covered here.
// First pass, 18 Dec 2026, by Claude (Opus 5.5, high effort), on the owner's choice of 18 Dec 2026 ("Both, eating
// first"). Independent check by a separate session (Opus 5.5, 18 Dec 2026; project file
// parenting/5-12y/checks/eating-5-12y-independent-check.md), F1-F13 applied the same day; F7 (a new point, C1) on the
// owner's yes, 18 Dec 2026 23:18 UTC. Every tick was matched by program to the owner's copy; the exact words are in
// the project file parenting/5-12y/eating-5-12y-first-pass-quotes.md. This file is generated: change
// parenting/5-12y/scripts/build_eating.py and eating_ev.py (project files), not this file.
// The 3–5 years evidence is reused for lines whose own age covers 5–12 years under the band's age rule (lead's call 12):
// the HSE's fussy eating page, the AAP's picky-eater page, the AEP's "Comer en familia educa", KidsHealth NZ's fussy
// eating page (its own sentences only), Singapore's dinner-table and mealtime habits pages. Raising Children Network's
// "Family mealtimes" (2–18 years) is cited from its school-age copy.
// Age rule for this band (brief, 13 Dec 2026): a page counts if its range covers all of 5–12, starts inside the band
// and runs to the 13th birthday or later, or lies wholly inside it; not if it starts before the fifth birthday and
// ends inside the band. A page with no age counts as "no age given". Safeguard for wide bands (owner's decision, 6 Dec
// 2026): SPANS, NOT_COUNTED and AGE_STATED, checked by the test.
// Calls (for ../DECISIONS.md; detail in the quotes file): Raising Children Network's lunch box page (1–8) does not count;
// its cooking page's school-age section is read as the band's school years; KidsHealth NZ's eating-together page is
// in its baby series and does not count; the NHS's weight-gain page is for underweight children and is not counted;
// the AAP's 5 to 12 book page (2004) is flagged as older than 10 years. R6y (praise when they eat well) shows Raising
// Children Network's contrary view in its note (one body against: lead's call 3). No safety-related point.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "1177"
  | "HPB" | "UNICEF" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-healthy-weight-children", "nhs-lunchboxes", "nhs-gain-weight"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-fussy-eating"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-picky-eater-try", "aap-family-meals", "aap-monitoring-eats", "aap-chores"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-healthy-eating", "cps-screen-use-school-age"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-family-meals-school-age", "rcn-cooking-kids-teens", "rcn-school-canteen"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-comer-en-familia", "aep-alimentacion-6-11"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["1177-barn-och-skarmar", "se-1177-friska-tander"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-dinner-table", "hpb-mealtime-habits", "hpb-junk-food", "hpb-always-hungry", "hpb-abcs-screen-time"] },
  { code: "UNICEF", name: "UNICEF", country: "International", refs: ["unicef-healthy-eater"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-fussy-eating", "kidshealth-healthy-eating", "kidshealth-snack-meal-ideas"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "1177"];

export type Section = "expect" | "roles" | "meals" | "new" | "lunch" | "learn" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/5-12y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "E1", "section": "expect", "text": "Fussy eating is common in children, and most children grow out of it.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"HSE": "no age given", "AAP": "no age given"}},
  {"id": "E2a", "section": "expect", "text": "How much a child eats can change a lot from day to day.", "says": {"AAP": ["aap-monitoring-eats"], "CPS": ["cps-healthy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"CPS": "no age given", "KH": "no age given"}, "detail": {"AAP": "It depends on things like how active they have been.", "CPS": "Or even from meal to meal."}},
  {"id": "E3", "section": "expect", "text": "Refusing food or choosing what to eat can be part of a child showing their independence.", "says": {"HSE": ["hse-fussy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "R1", "section": "roles", "text": "You decide which healthy foods to offer; let your child decide how much to eat.", "says": {"AAP": ["aap-picky-eater-try", "aap-monitoring-eats"], "CPS": ["cps-healthy-eating"], "AEP": ["aep-comer-en-familia"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"CPS": "no age given"}},
  {"id": "R9", "section": "roles", "text": "Help your child notice when they are hungry and when they are full.", "says": {"HPB": ["hpb-always-hungry"], "KH": ["kidshealth-healthy-eating"]}, "range": {"HPB": "no age given"}},
  {"id": "R2", "section": "roles", "text": "Don't pressure your child to eat, or make them clear their plate.", "says": {"NHS": ["nhs-healthy-weight-children"], "HSE": ["hse-fussy-eating"], "RCN": ["rcn-family-meals-school-age"], "HPB": ["hpb-dinner-table"], "UNICEF": ["unicef-healthy-eater"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "HSE": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "R3", "section": "roles", "text": "Don't use food as a reward, bribe or punishment.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-healthy-eating"], "RCN": ["rcn-family-meals-school-age"], "AEP": ["aep-comer-en-familia"]}, "range": {"HSE": "no age given", "CPS": "no age given"}, "detail": {"CPS": "Avoid using dessert as a bribe."}},
  {"id": "R5", "section": "roles", "text": "Stay calm when your child fusses or refuses food.", "says": {"CPS": ["cps-healthy-eating"], "HPB": ["hpb-dinner-table", "hpb-junk-food"], "KH": ["kidshealth-fussy-eating"]}, "range": {"CPS": "no age given", "HPB": "no age given", "KH": "no age given"}},
  {"id": "R4a", "section": "roles", "text": "If your child doesn't eat, take the food away calmly, without comment.", "says": {"HSE": ["hse-fussy-eating"], "HPB": ["hpb-dinner-table"]}, "range": {"HSE": "no age given", "HPB": "no age given"}},
  {"id": "R4b", "section": "roles", "text": "Don't make your child something else instead: wait until the next meal or snack.", "says": {"AAP": ["aap-picky-eater-try"], "CPS": ["cps-healthy-eating"], "HPB": ["hpb-dinner-table"]}, "range": {"AAP": "no age given", "CPS": "no age given", "HPB": "no age given"}},
  {"id": "R7", "section": "roles", "text": "Start with small portions, and offer more if your child is still hungry.", "says": {"NHS": ["nhs-healthy-weight-children"], "HSE": ["hse-fussy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"NHS": "no age given", "HSE": "no age given", "KH": "no age given"}},
  {"id": "R6a", "section": "roles", "text": "Praise your child for trying a new food, even a first bite.", "says": {"HSE": ["hse-fussy-eating"], "HPB": ["hpb-junk-food"]}, "range": {"HSE": "no age given", "HPB": "no age given"}},
  {"id": "R6y", "section": "roles", "text": "Praise your child when they eat well.", "says": {"HSE": ["hse-fussy-eating"], "HPB": ["hpb-dinner-table"]}, "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"HPB": "And don't scold them when they don't finish."}, "note": "Raising Children Network says to avoid praise like 'Wow, well done, you're eating so much', and to praise good manners instead."},
  {"id": "M1", "section": "meals", "text": "Eat together as a family as often as you can.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try", "aap-family-meals"], "CPS": ["cps-healthy-eating"], "RCN": ["rcn-family-meals-school-age"], "AEP": ["aep-comer-en-familia", "aep-alimentacion-6-11"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given"}, "detail": {"AAP": "Even 3 meals together a week helps."}},
  {"id": "M12", "section": "meals", "text": "Use family meals as a time to talk and catch up with each other.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-family-meals"], "RCN": ["rcn-family-meals-school-age"], "AEP": ["aep-alimentacion-6-11"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "6 to 11 years"}},
  {"id": "M2", "section": "meals", "text": "Children learn by copying: let them see you eat and enjoy healthy food.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-picky-eater-try"], "AEP": ["aep-alimentacion-6-11"], "HPB": ["hpb-dinner-table", "hpb-mealtime-habits", "hpb-junk-food"], "UNICEF": ["unicef-healthy-eater"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "AAP": "no age given", "AEP": "6 to 11 years", "UNICEF": "no age given"}},
  {"id": "M5", "section": "meals", "text": "Keep mealtimes relaxed and enjoyable.", "says": {"AAP": ["aap-family-meals"], "RCN": ["rcn-family-meals-school-age"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "M4", "section": "meals", "text": "Turn off the TV and put phones and tablets away at mealtimes.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try", "aap-family-meals"], "CPS": ["cps-screen-use-school-age"], "RCN": ["rcn-family-meals-school-age"], "AEP": ["aep-alimentacion-6-11", "aep-comer-en-familia"], "1177": ["1177-barn-och-skarmar"], "HPB": ["hpb-abcs-screen-time"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"HSE": "no age given", "AAP": "no age given", "AEP": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "M7", "section": "meals", "text": "Have meals and snacks at regular times.", "says": {"NHS": ["nhs-healthy-weight-children"], "AAP": ["aap-picky-eater-try"], "CPS": ["cps-healthy-eating"], "AEP": ["aep-comer-en-familia"], "1177": ["se-1177-friska-tander"], "HPB": ["hpb-junk-food"], "KH": ["kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "AAP": "no age given", "CPS": "no age given", "1177": "no age given", "HPB": "no age given"}},
  {"id": "M8", "section": "meals", "text": "Avoid snacks close to mealtimes, so your child comes to the table hungry.", "says": {"HSE": ["hse-fussy-eating"], "HPB": ["hpb-dinner-table", "hpb-always-hungry"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}},
  {"id": "M8b", "section": "meals", "text": "Too much to drink can fill your child up and leave less room for food.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-healthy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "CPS": "no age given", "KH": "no age given"}},
  {"id": "M6", "section": "meals", "text": "Allow about 20 to 30 minutes for a meal.", "says": {"HSE": ["hse-fussy-eating"], "RCN": ["rcn-family-meals-school-age"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}, "detail": {"HSE": "Finish after about 30 minutes, and accept that is all your child will eat.", "RCN": "This gives children plenty of time to eat.", "HPB": "No more than 30 minutes.", "KH": "Finish within 20 to 30 minutes."}},
  {"id": "M13", "section": "meals", "text": "Give your child jobs at mealtimes, such as setting or clearing the table.", "says": {"AAP": ["aap-chores"], "CPS": ["cps-healthy-eating"], "RCN": ["rcn-family-meals-school-age", "rcn-cooking-kids-teens"], "AEP": ["aep-alimentacion-6-11"], "KH": ["kidshealth-fussy-eating"]}, "range": {"CPS": "no age given", "AEP": "6 to 11 years", "KH": "no age given"}},
  {"id": "E6", "section": "new", "text": "Keep offering foods your child has refused: it can take many tries before a child accepts a new food.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try"], "HPB": ["hpb-junk-food"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "AAP": "no age given", "HPB": "no age given", "KH": "no age given"}, "detail": {"HSE": "Up to 10 to 15 tries.", "AAP": "15 to 20 tries.", "HPB": "Perhaps more than 15 times.", "KH": "10 to 15 times."}},
  {"id": "N2", "section": "new", "text": "Include at least one food your child likes at each meal.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try"], "UNICEF": ["unicef-healthy-eater"]}, "range": {"HSE": "no age given", "AAP": "no age given", "UNICEF": "no age given"}},
  {"id": "N3", "section": "new", "text": "Involve your child in shopping for and preparing food: children are more likely to eat what they helped make.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try"], "CPS": ["cps-healthy-eating"], "RCN": ["rcn-family-meals-school-age", "rcn-cooking-kids-teens"], "AEP": ["aep-comer-en-familia", "aep-alimentacion-6-11"], "HPB": ["hpb-dinner-table", "hpb-junk-food"], "UNICEF": ["unicef-healthy-eater"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"HSE": "no age given", "AAP": "no age given", "CPS": "no age given", "HPB": "no age given", "UNICEF": "no age given"}},
  {"id": "L1", "section": "lunch", "text": "Involve your child in choosing and packing their lunch box.", "says": {"NHS": ["nhs-lunchboxes"], "AAP": ["aap-chores"], "RCN": ["rcn-cooking-kids-teens"], "KH": ["kidshealth-snack-meal-ideas"]}, "range": {"NHS": "no age given"}, "detail": {"NHS": "More likely to eat it if they helped.", "RCN": "More likely to eat it if they helped."}},
  {"id": "C1", "section": "learn", "text": "Talk with your child about which foods are healthier choices, and why.", "says": {"NHS": ["nhs-healthy-weight-children"], "CPS": ["cps-healthy-eating"], "RCN": ["rcn-school-canteen"], "AEP": ["aep-alimentacion-6-11"], "HPB": ["hpb-mealtime-habits"], "UNICEF": ["unicef-healthy-eater"]}, "range": {"NHS": "no age given", "CPS": "no age given", "AEP": "6 to 11 years", "UNICEF": "no age given"}},
  {"id": "H1", "section": "help", "text": "Talk to a doctor or other health professional if you are worried about your child's eating.", "says": {"NHS": ["nhs-gain-weight"], "HSE": ["hse-fussy-eating"], "KH": ["kidshealth-fussy-eating", "kidshealth-healthy-eating"]}, "range": {"NHS": "no age given", "HSE": "no age given"}, "detail": {"HSE": "If the fussy eating continues: your public health nurse, doctor, practice nurse or pharmacist."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Children and food", intro: "What bodies describe as usual between the fifth and 13th birthdays. Ages are given where bodies agree for only part of that time." },
  { id: "roles", theme: "feeding", title: "Who decides what" },
  { id: "meals", theme: "feeding", title: "Family meals" },
  { id: "new", theme: "feeding", title: "Trying new foods" },
  { id: "lunch", theme: "feeding", title: "Lunch boxes" },
  { id: "learn", theme: "feeding", title: "Learning about food" },
  { id: "help", theme: "help", title: "Eating" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 5–12 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "eating", title: "Eating and mealtimes", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [60, 156];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "E1": {"HSE": [null], "AAP": [null], "KH": [[24, 216], null]},
  "E2a": {"AAP": [[60, 156]], "CPS": [null], "KH": [null]},
  "E3": {"HSE": [null], "KH": [null]},
  "R1": {"AAP": [[60, 156], null], "CPS": [null], "AEP": [[0, 216]], "KH": [[24, 216], null]},
  "R9": {"HPB": [null], "KH": [[24, 216]]},
  "R2": {"NHS": [null], "HSE": [null], "RCN": [[24, 216]], "HPB": [null], "UNICEF": [null], "KH": [[24, 216]]},
  "R3": {"HSE": [null], "CPS": [null], "RCN": [[24, 216]], "AEP": [[0, 216]]},
  "R5": {"CPS": [null], "HPB": [null], "KH": [null]},
  "R4a": {"HSE": [null], "HPB": [null]},
  "R4b": {"AAP": [null], "CPS": [null], "HPB": [null]},
  "R7": {"NHS": [null], "HSE": [null], "KH": [null]},
  "R6a": {"HSE": [null], "HPB": [null]},
  "R6y": {"HSE": [null], "HPB": [null]},
  "M1": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[24, 216]], "AEP": [[0, 216], [72, 144]], "KH": [[24, 216], null]},
  "M12": {"NHS": [null], "AAP": [null], "RCN": [[24, 216]], "AEP": [[72, 144]], "KH": [[24, 216]]},
  "M2": {"NHS": [null], "AAP": [null], "AEP": [[72, 144]], "HPB": [[36, 156], null], "UNICEF": [null], "KH": [[24, 216], null]},
  "M5": {"AAP": [null], "RCN": [[24, 216]], "HPB": [null], "KH": [[24, 216], null]},
  "M4": {"HSE": [null], "AAP": [null], "CPS": [[60, 228]], "RCN": [[24, 216]], "AEP": [[72, 144], null], "1177": [null], "HPB": [null], "KH": [[24, 216], null]},
  "M7": {"NHS": [null], "AAP": [null], "CPS": [null], "AEP": [[0, 216]], "1177": [null], "HPB": [null], "KH": [[24, 216]]},
  "M8": {"HSE": [null], "HPB": [null], "KH": [null]},
  "M8b": {"HSE": [null], "CPS": [null], "KH": [null]},
  "M6": {"HSE": [null], "RCN": [[24, 216]], "HPB": [null], "KH": [null]},
  "M13": {"AAP": [[60, 156]], "CPS": [null], "RCN": [[24, 216], [60, 156]], "AEP": [[72, 144]], "KH": [null]},
  "E6": {"HSE": [null], "AAP": [null], "HPB": [null], "KH": [null]},
  "N2": {"HSE": [null], "AAP": [null], "UNICEF": [null]},
  "N3": {"HSE": [null], "AAP": [null], "CPS": [null], "RCN": [[12, 216], [24, 216], [60, 156]], "AEP": [[0, 216], [72, 144]], "HPB": [null], "UNICEF": [null], "KH": [[24, 216], null]},
  "L1": {"NHS": [null], "AAP": [[60, 156]], "RCN": [[60, 156]], "KH": [[24, 216]]},
  "C1": {"NHS": [null], "CPS": [null], "RCN": [[60, 216]], "AEP": [[72, 144]], "HPB": [[36, 156]], "UNICEF": [null]},
  "H1": {"NHS": [null], "HSE": [null], "KH": [[24, 216], null]},
};
// Bodies with a page that makes the claim, but for an age the counted bodies don't share: not counted on that point.
export const NOT_COUNTED: { point: string; body: BodyCode; why: string }[] = [

];
// Sides a body would be on if it were counted (for the test of "Bodies differ" points at each age).
export const NOT_COUNTED_SPANS: Record<string, Partial<Record<BodyCode, { spans: ([number, number] | null)[]; side?: number }>>> = {

};
// Points whose agreement holds for only part of 3 to 5 years (or of the topic's own age): the months it holds for,
// and the words in the text that state the age.
export const AGE_STATED: Record<string, { from: number; to: number; words: string }> = {};

// Freshness rule (scope doc): pages with no date, or older than 10 years, are flagged on the site.
export const FRESHNESS_FLAGS: { ref: string; body: BodyCode; flag: string }[] = [
  { ref: "aep-comer-en-familia", body: "AEP", flag: "no date shown" },
  { ref: "nhs-lunchboxes", body: "NHS", flag: "no date shown" },
  { ref: "unicef-healthy-eater", body: "UNICEF", flag: "no date shown" },
  { ref: "aep-alimentacion-6-11", body: "AEP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 18 Dec 2026; ledger: project file parenting/5-12y/eating/saved-eating.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
