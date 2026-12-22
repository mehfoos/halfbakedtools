// Eating and mealtimes, 3–5 years (third to fifth birthday): what public health and professional bodies advise parents
// about fussy eating and mealtimes. Which foods to give is not covered here.
// 11 Dec 2026: FIRST PASS by Claude (Opus 5.5, high effort) under the owner's delegation of parenting review calls
// (5 Dec 2026); INDEPENDENT CHECK by a separate session (Opus 5.5, 11 Dec 2026; project file
// parenting/3-5y/eating-3-5y-independent-check.md), applied the same day. On the 3–5 years page since 11 Dec 2026 (PR 35). Every tick was matched by program to the owner's
// copy; the exact words are in the project file parenting/3-5y/eating-3-5y-first-pass-quotes.md. This file is
// generated: change parenting/3-5y/scripts/build_eating.py and eating_ev.py (project files), not this file.
// Bodies: the NHS (one point, M11), Ireland's HSE, the American Academy of Pediatrics, the Canadian Paediatric Society, Raising Children Network,
// the Spanish Paediatric Association, Sweden's 1177, Health New Zealand's book (3 to 5 years chapter) and Singapore's
// Health Promotion Board, and KidsHealth NZ counted by its own sentences (owner's decision, 10 Dec 2026 23:41 UTC: its
// sentences that share a run of 7 or more words with Raising Children Network or Health New Zealand's book don't count).
// The 1–3 years evidence is reused for lines whose own age covers 3–5 years under the band's
// age rule. The NHS's eating pages are for toddlers; it counts only on M11 (sitting down to eat), from its "Baby and
// toddler safety" page (under 5), as on the home safety topic's C3 (round 3, 12 Dec 2026).
// Not counted: Raising Children Network's parents' video on eating enough.
// Age rule and safeguard: as in sleep-3-5y.ts.
// Calls (for ../DECISIONS.md): one "Bodies differ" point, R6b (praise for eating: HSE, HPB v Raising Children Network,
// 1177), which at 1–3 years held only for 2-year-olds; at 3–5 years each side has two bodies for the whole band. M11
// and H3 are safety-related.
// Labels are worked out by labelFor() from the agreement rules in ../DECISIONS.md. Writing rules: one claim per point;
// never a claim no body makes; keep the limits bodies attach on the point itself.
import type { ThemeId } from "./themes.ts";
import { helpers, type Body as BodyOf, type Point as PointOf, type TopicModule } from "./points.ts";

export type BodyCode =
  | "NHS" | "HSE" | "AAP" | "CPS" | "RCN" | "AEP" | "1177"
  | "HNZ" | "HPB" | "KH";
export type Body = BodyOf<BodyCode>;

// One entry per independent body.
export const BODIES: Body[] = [
  { code: "NHS", name: "NHS", country: "UK", refs: ["nhs-what-to-feed-young-children", "nhs-baby-toddler-safety"] },
  { code: "HSE", name: "Health Service Executive", country: "Ireland", refs: ["hse-fussy-eating", "hse-my-child-2-5"] },
  { code: "AAP", name: "American Academy of Pediatrics", country: "US", refs: ["aap-food-hassles", "aap-fussy-eaters", "aap-picky-eater-try", "aap-preschool-food"] },
  { code: "CPS", name: "Canadian Paediatric Society", country: "Canada", refs: ["cps-picky-eater"] },
  { code: "RCN", name: "Raising Children Network", country: "Australia", refs: ["rcn-fussy-eating", "rcn-healthy-eating-habits", "rcn-family-meals-tips"] },
  { code: "AEP", name: "Spanish Paediatric Association", country: "Spain", refs: ["aep-mi-nino-no-come", "aep-comer-en-familia"] },
  { code: "1177", name: "1177", country: "Sweden", refs: ["se-1177-matlust", "se-1177-sakerhet"] },
  { code: "HNZ", name: "Health New Zealand (Te Whatu Ora)", country: "New Zealand", refs: ["healthnz-he7012"] },
  { code: "HPB", name: "Health Promotion Board", country: "Singapore", refs: ["hpb-dinner-table", "hpb-mealtime-habits"] },
  { code: "KH", name: "KidsHealth (Paediatric Society of New Zealand)", country: "New Zealand", refs: ["kidshealth-fussy-eating"] },
];

export const { BODY, bodiesOf, refsOf, labelFor } = helpers(BODIES);
// Bodies whose pages are not in English: their points were translated by this site (shown with a caveat).
export const TRANSLATED: BodyCode[] = ["AEP", "1177"];

export type Section = "expect" | "roles" | "meals" | "new" | "help";
export type Point = PointOf<BodyCode, Section>;

// Generated from the first-pass evidence (project files parenting/3-5y/scripts/): one point per line.
export const POINTS: Point[] = [
  {"id": "E1", "section": "expect", "text": "Fussy eating, such as refusing foods or eating very little, is common in young children and is a normal stage.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "E2a", "section": "expect", "text": "How much a young child eats can change a lot from day to day.", "says": {"CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "E2b", "section": "expect", "text": "From about age 2, children often need and eat less than you might expect, because they grow more slowly.", "says": {"CPS": ["cps-picky-eater"], "AEP": ["aep-mi-nino-no-come"]}, "detail": {"CPS": "At around 2 years, most children start eating less.", "AEP": "From 2 years, children need less food."}},
  {"id": "E3", "section": "expect", "text": "Refusing food or choosing what to eat can be part of a young child showing their independence.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "E4", "section": "expect", "text": "Look at what your child eats over a week rather than at one meal or one day.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "E5", "section": "expect", "text": "If your child is growing well, has energy and seems well, they are probably eating enough.", "says": {"AAP": ["aap-fussy-eaters"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"]}},
  {"id": "R1", "section": "roles", "text": "You decide which healthy foods to offer; let your child decide how much to eat.", "says": {"AAP": ["aap-food-hassles", "aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-healthy-eating-habits"], "AEP": ["aep-mi-nino-no-come", "aep-comer-en-familia"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "R2", "section": "roles", "text": "Don't force, pressure or nag your child to eat.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"]}, "range": {"HSE": "no age given", "HPB": "no age given"}},
  {"id": "R3", "section": "roles", "text": "Don't use food as a reward, bribe or punishment.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-comer-en-familia"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "R5", "section": "roles", "text": "Stay calm when your child fusses or refuses food.", "says": {"AAP": ["aap-preschool-food"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HPB": "no age given", "KH": "no age given"}},
  {"id": "R5b", "section": "roles", "text": "Don't give fussy eating a lot of attention: it can make it worse.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "RCN": ["rcn-fussy-eating"]}, "range": {"HSE": "no age given"}},
  {"id": "R4a", "section": "roles", "text": "If your child doesn't eat, take the food away calmly, without comment.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}},
  {"id": "R4b", "section": "roles", "text": "Don't make your child something else instead: wait until the next meal or snack.", "says": {"AAP": ["aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-healthy-eating-habits"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"]}, "range": {"AAP": "no age given", "HPB": "no age given"}},
  {"id": "R6b", "section": "roles", "text": "Bodies differ on whether to praise your child for eating.", "says": {"HSE": ["hse-fussy-eating"], "RCN": ["rcn-family-meals-tips"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"]}, "differ": [{"text": "Praise your child when they eat well.", "bodies": ["HSE", "HPB"]}, {"text": "Don't praise your child for eating or for how much they eat.", "bodies": ["RCN", "1177"]}], "range": {"HSE": "no age given", "HPB": "no age given"}, "detail": {"RCN": "Avoid saying things like 'Wow, well done, you're eating so much'; praise good manners instead.", "1177": "Show your child attention whether they eat 'well' or 'badly', and don't praise them for eating.", "HPB": "Praise your child when they finish their food, and don't scold them when they don't."}, "note": "The Canadian Paediatric Society says praise and encouragement help children develop food likes and dislikes, without saying what to praise. KidsHealth NZ says to praise at least one thing your child does at each meal, such as good sitting or exploring food."},
  {"id": "R7", "section": "roles", "text": "Give small portions, and offer more if your child wants it.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "R8", "section": "roles", "text": "Offer simple choices between two or three healthy foods.", "says": {"AAP": ["aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "M1", "section": "meals", "text": "Eat together as a family as often as you can.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-family-meals-tips"], "AEP": ["aep-comer-en-familia"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "M2", "section": "meals", "text": "Children learn by copying: let them see you eat and enjoy a variety of foods.", "says": {"AAP": ["aap-food-hassles", "aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-healthy-eating-habits"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table", "hpb-mealtime-habits"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "M5", "section": "meals", "text": "Keep mealtimes relaxed and pleasant.", "says": {"CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "M4", "section": "meals", "text": "Turn off the TV and put away phones, tablets and toys at mealtimes.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-picky-eater-try"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-family-meals-tips"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HNZ": ["healthnz-he7012"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "M7", "section": "meals", "text": "Have meals and snacks at about the same times each day.", "says": {"AAP": ["aap-food-hassles", "aap-picky-eater-try"], "RCN": ["rcn-healthy-eating-habits"], "AEP": ["aep-mi-nino-no-come", "aep-comer-en-familia"], "1177": ["se-1177-matlust"]}},
  {"id": "M8", "section": "meals", "text": "Avoid snacks and drinks close to mealtimes, so your child comes to the table hungry.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}, "detail": {"1177": "Only water between meals if your child is thirsty."}},
  {"id": "M8b", "section": "meals", "text": "Too much milk or other drinks can fill your child up and leave less room for food.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "M6", "section": "meals", "text": "Keep meals short: young children can't sit at the table for long.", "says": {"HSE": ["hse-fussy-eating"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}, "detail": {"HSE": "Finish after about 30 minutes.", "RCN": "About 20 minutes.", "1177": "15 minutes can be about right for small children.", "HPB": "No more than 30 minutes.", "KH": "Finish within 20 to 30 minutes."}},
  {"id": "M10", "section": "meals", "text": "Encourage your child to feed themselves.", "says": {"AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"]}},
  {"id": "M10b", "section": "meals", "text": "Expect some mess, and try not to worry about it.", "says": {"RCN": ["rcn-fussy-eating"], "KH": ["kidshealth-fussy-eating"]}, "range": {"KH": "no age given"}},
  {"id": "M11", "section": "meals", "text": "Have your child sit down to eat: walking around or playing while eating raises the risk of choking.", "says": {"NHS": ["nhs-baby-toddler-safety"], "HSE": ["hse-my-child-2-5"], "RCN": ["rcn-family-meals-tips"], "1177": ["se-1177-sakerhet"], "HNZ": ["healthnz-he7012"]}, "safety": true, "range": {"HNZ": "no age given"}},
  {"id": "E6", "section": "new", "text": "Keep offering foods your child has refused: it can take many tries before a child accepts a new food.", "says": {"NHS": ["nhs-what-to-feed-young-children"], "HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles", "aap-picky-eater-try", "aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"], "AEP": ["aep-mi-nino-no-come"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}, "detail": {"NHS": "Keep offering small amounts of other fruit and vegetables.", "HSE": "Up to 10 to 15 tries.", "AAP": "15 to 20 tries (one page).", "RCN": "10 to 15 tries, or even more.", "KH": "10 to 15 times."}},
  {"id": "N2", "section": "new", "text": "Offer a new or refused food alongside foods your child already likes.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-fussy-eaters", "aap-picky-eater-try", "aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating"]}, "range": {"HSE": "no age given"}},
  {"id": "N3", "section": "new", "text": "Involve your child in shopping for and preparing food: children are more likely to eat what they helped make.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-picky-eater-try", "aap-preschool-food"], "CPS": ["cps-picky-eater"], "RCN": ["rcn-fussy-eating", "rcn-family-meals-tips"], "AEP": ["aep-comer-en-familia"], "1177": ["se-1177-matlust"], "HPB": ["hpb-dinner-table"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "HPB": "no age given", "KH": "no age given"}},
  {"id": "N5", "section": "new", "text": "Eating with other children can encourage your child to try foods.", "says": {"HSE": ["hse-fussy-eating"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"]}, "range": {"HSE": "no age given"}},
  {"id": "N6", "section": "new", "text": "If your child refuses one food, offer another from the same food group.", "says": {"AAP": ["aap-fussy-eaters"], "RCN": ["rcn-fussy-eating"], "1177": ["se-1177-matlust"]}},
  {"id": "H1", "section": "help", "text": "Talk to your doctor, nurse or a dietitian if you are worried about your child's eating or growth.", "says": {"HSE": ["hse-fussy-eating"], "AAP": ["aap-food-hassles"], "RCN": ["rcn-healthy-eating-habits"], "1177": ["se-1177-matlust"], "KH": ["kidshealth-fussy-eating"]}, "range": {"HSE": "no age given", "KH": "no age given"}},
  {"id": "H3", "section": "help", "text": "If your child isn't eating and seems unwell, see a doctor.", "says": {"1177": ["se-1177-matlust"]}, "safety": true, "detail": {"1177": "If your child isn't eating or drinking enough and seems unwell or listless."}},
];

export const SECTIONS: { id: Section; theme: ThemeId; title: string; intro?: string }[] = [
  { id: "expect", theme: "normal", title: "Children and food", intro: "What bodies describe as usual between the third and fifth birthdays. Ages are given where bodies' pages are only about part of that time." },
  { id: "roles", theme: "feeding", title: "Who decides what" },
  { id: "meals", theme: "feeding", title: "Mealtimes" },
  { id: "new", theme: "feeding", title: "Trying new foods" },
  { id: "help", theme: "help", title: "Eating" },
];

// Signposts: links to each body's own pages for what this site doesn't restate (components/Signpost.astro).
export const SIGNPOSTS: TopicModule<BodyCode, Section>["signposts"] = [

];

/** This topic, for the age page (themes.ts, and the 3–5 years page when it is built). */
export const TOPIC: TopicModule<BodyCode, Section> = {
  id: "eating", title: "Eating and mealtimes", sections: SECTIONS as TopicModule<BodyCode, Section>["sections"],
  points: POINTS, bodies: BODIES, translated: TRANSLATED, BODY, bodiesOf, refsOf, labelFor, signposts: SIGNPOSTS,
};

// The safeguard for wide age bands (see the header). SPANS: for each point and counted body, the ages in months
// [from, to) of the body's pages that make the claim; null = the page gives no age. Checked by the test.
export const BAND_MONTHS: [number, number] = [36, 60];
// The months a point's agreement must hold for without stating an age in its own text: the whole band, unless the
// topic as a whole is for part of it, which a section intro then says (TOPIC_AGE).
export const TOPIC_AGE: { from: number; to: number; words: string } | null = null;
export const SPANS: Record<string, Partial<Record<BodyCode, ([number, number] | null)[]>>> = {
  "E1": {"HSE": [null], "AAP": [[12, 72], null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "E2a": {"CPS": [[12, 72]], "RCN": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "E2b": {"CPS": [[12, 72]], "AEP": [[12, 72]]},
  "E3": {"HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "KH": [null]},
  "E4": {"HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "1177": [[12, 120]]},
  "E5": {"AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]]},
  "R1": {"AAP": [[12, 72], null], "CPS": [[12, 72]], "RCN": [[12, 96]], "AEP": [[0, 216], [12, 72]], "1177": [[12, 120]], "KH": [null]},
  "R2": {"HSE": [null], "AAP": [[12, 72], [36, 60]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [null]},
  "R3": {"HSE": [null], "AAP": [[12, 72], [36, 60]], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[0, 216]], "1177": [[12, 120]]},
  "R5": {"AAP": [[36, 60]], "RCN": [[12, 72]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "R5b": {"HSE": [null], "AAP": [[12, 72]], "RCN": [[12, 72]]},
  "R4a": {"HSE": [null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "HPB": [null], "KH": [null]},
  "R4b": {"AAP": [null], "CPS": [[12, 72]], "RCN": [[12, 96]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [null]},
  "R6b": {"HSE": [null], "RCN": [[24, 216]], "1177": [[12, 120]], "HPB": [null]},
  "R7": {"HSE": [null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "R8": {"AAP": [[36, 60]], "CPS": [[12, 72]], "RCN": [[12, 72]], "KH": [null]},
  "M1": {"HSE": [null], "AAP": [[12, 72], null], "CPS": [[12, 72]], "RCN": [[24, 216]], "AEP": [[0, 216]], "1177": [[12, 120]], "HNZ": [[36, 60]], "KH": [null]},
  "M2": {"AAP": [[12, 72], null], "CPS": [[12, 72]], "RCN": [[12, 96]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [[36, 156], null], "KH": [null]},
  "M5": {"CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "M4": {"HSE": [null], "AAP": [[12, 72], null], "CPS": [[12, 72]], "RCN": [[12, 72], [24, 216]], "AEP": [[12, 72]], "1177": [[12, 120]], "HNZ": [[36, 60]], "KH": [null]},
  "M7": {"AAP": [[12, 72], null], "RCN": [[12, 96]], "AEP": [[0, 216], [12, 72]], "1177": [[12, 120]]},
  "M8": {"HSE": [null], "AAP": [[12, 72]], "CPS": [[12, 72]], "RCN": [[12, 72]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "M8b": {"HSE": [null], "CPS": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "M6": {"HSE": [null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "M10": {"AEP": [[12, 72]], "1177": [[12, 120]]},
  "M10b": {"RCN": [[12, 72]], "KH": [null]},
  "M11": {"NHS": [[0, 60]], "HSE": [[24, 60]], "RCN": [[24, 216]], "1177": [[0, 72]], "HNZ": [null]},
  "E6": {"NHS": [[12, 60]], "HSE": [null], "AAP": [[12, 72], [36, 60], null], "CPS": [[12, 72]], "RCN": [[12, 72]], "AEP": [[12, 72]], "1177": [[12, 120]], "KH": [null]},
  "N2": {"HSE": [null], "AAP": [[12, 72], [36, 60], null], "CPS": [[12, 72]], "RCN": [[12, 72]]},
  "N3": {"HSE": [null], "AAP": [[36, 60], null], "CPS": [[12, 72]], "RCN": [[12, 72], [24, 216]], "AEP": [[0, 216]], "1177": [[12, 120]], "HPB": [null], "KH": [null]},
  "N5": {"HSE": [null], "RCN": [[12, 72]], "1177": [[12, 120]]},
  "N6": {"AAP": [[12, 72]], "RCN": [[12, 72]], "1177": [[12, 120]]},
  "H1": {"HSE": [null], "AAP": [[12, 72]], "RCN": [[12, 96]], "1177": [[12, 120]], "KH": [null]},
  "H3": {"1177": [[12, 120]]},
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
  { ref: "aap-fussy-eaters", body: "AAP", flag: "copyright 2012 (from an AAP book): older than 10 years" },
  { ref: "aep-mi-nino-no-come", body: "AEP", flag: "no date shown" },
  { ref: "aep-comer-en-familia", body: "AEP", flag: "no date shown" },
  { ref: "aap-preschool-food", body: "AAP", flag: "no date shown" },
];

// References this module cites that references.json doesn't hold yet (owner's copies saved and checksummed
// 10 Dec 2026; ledger: project file parenting/3-5y/owner-copies-3-5y.tsv). They move into
// references.json with the band page.
export const NEW_REFERENCES: { id: string; file: string }[] = [

];
